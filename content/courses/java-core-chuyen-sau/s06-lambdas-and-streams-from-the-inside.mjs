/**
 * java-core-chuyen-sau — Chapter 6 — Lambdas and streams from the inside / Chương 6 — Lambda và Stream từ bên trong
 * Soạn: Claude Sonnet 5.5 (claude -p, gói Max) theo scratchpad agy-a-java-core-chuyen-sau/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật JDK 21, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-12-01T13:17. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 6 — Lambdas and streams from the inside|||Chương 6 — Lambda và Stream từ bên trong",
  description: "invokedynamic, Spliterator, Collector tự viết và Gatherer.",
  lessons: [
    {
      title: "6.1 — Lambdas from the inside: invokedynamic, LambdaMetafactory, capture and method references|||6.1 — Lambda từ bên trong: invokedynamic, LambdaMetafactory, bắt biến và method reference",
      slug: "jvc-6-1-lambda-ben-trong",
      type: "LESSON",
      isFreePreview: true,
      description: "Soi bytecode invokedynamic, bảng BootstrapMethods, mã nguồn JDK 21 LambdaMetafactory.java và hidden class xuất ra đĩa; chứng minh tái sử dụng singleton vs cấp phát bắt biến, bốn loại method reference và bẫy Objects.requireNonNull, rò rỉ đối tượng ngoài qua this (JDK 17 vs 21), bốn cách xử lý checked exception cùng bẫy sneaky throw phá @Transactional, và rủi ro SerializedLambda.",
      // tiêu đề Gemini đề xuất (chưa dùng): 6.1 — Lambdas inside: invokedynamic, LambdaMetafactory, capture & method references|||6.1 — Lambda bên trong: invokedynamic, LambdaMetafactory, bắt biến & method reference
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.1 · Lambdas from the inside</span>
<h2>A lambda is not syntactic sugar for an anonymous class: trace <code>invokedynamic</code>, <code>LambdaMetafactory</code>, hidden classes, method-reference null traps, <code>this</code> leaks and checked exceptions</h2>
<p class="lead">Every Java developer writes <code>x -&gt; x.trim()</code> and <code>String::length</code> every day. In a 3–4-year Java backend interview — and when chasing a subtle memory leak or a silent transaction rollback in production — surface syntax is not enough. You need to know <strong>what <code>javac</code> actually emits</strong> (a desugared method plus an <code>invokedynamic</code> call site, never a <code>$1.class</code> file), <strong>how <code>LambdaMetafactory</code> spins a hidden class at run time</strong>, <strong>why stateless lambdas reuse one singleton while capturing lambdas allocate on every call</strong>, <strong>why replacing <code>() -&gt; obj.m()</code> with <code>obj::m</code> can change when a <code>NullPointerException</code> fires</strong>, <strong>how a single <code>this.field</code> read inside a callback can pin a multi-megabyte outer object in RAM</strong>, and <strong>why "sneaky-throwing" a checked exception inside a lambda can quietly break Spring <code>@Transactional</code></strong>. Every claim in this lesson is proven on JDK 21 with runnable programs, <code>javap -c -p -v</code>, dumped hidden-class bytecode, and real OpenJDK 21 source code from <code>LambdaMetafactory.java</code>.</p>

<h3>What you will be able to do</h3>
<ul>
<li>Read <code>javap -c -p -v</code> output for lambdas: trace the desugared <code>lambda$...</code> method (<code>static</code> vs. instance), the <code>invokedynamic</code> instruction, the <code>BootstrapMethods</code> table, and dump the JVM-generated hidden class with <code>-Djdk.invoke.LambdaMetafactory.dumpProxyClassFiles</code>.</li>
<li>Explain the three phases documented in JDK 21 <code>LambdaMetafactory.java</code> (Linkage, Capture, Invocation) and prove when a lambda reuses one singleton vs. allocates a new object — including why reading a <code>static</code> field does <em>not</em> capture.</li>
<li>Distinguish all four kinds of method references in bytecode, recognize when <code>javac</code> needs no synthetic helper vs. when it generates one (e.g., <code>String[]::new</code>), and avoid the eager-evaluation and null-receiver traps of bound method references.</li>
<li>Compare <code>this</code>, lexical scoping, and outer-object capture between lambdas and anonymous classes — including the <code>--release 17</code> vs. <code>--release 21</code> change in how <code>javac</code> emits <code>this$0</code> — and fix accidental <code>this</code> memory leaks.</li>
<li>Choose among four concrete patterns for checked exceptions in lambdas, and explain why sneaky throws bypass <code>catch (RuntimeException)</code> and default Spring transaction rollback.</li>
<li>Inspect <code>LambdaMetafactory.altMetafactory</code> and <code>SerializedLambda</code> to see why serializable lambdas expose captured state and break easily across refactors.</li>
</ul>

<div class="callout ok"><p>↪ Already covered on this site: <a href="/courses/spring-boot/learn?lessonSlug=sb-1-3-generics-lambda">Spring Boot — 1.3 Generics, functional interfaces and lambdas</a> introduces functional interfaces (<code>Function</code>, <code>Predicate</code>, <code>Supplier</code>, <code>Consumer</code>), basic lambda and method-reference syntax, the <code>effectively final</code> rule, and shows at a glance that a lambda emits <code>invokedynamic</code> instead of an anonymous class. <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs1-on">PRO192 — CS.1 exercises</a> practices writing lambdas and multi-key comparators on JDK 8. This lesson <strong>does not repeat</strong> those basics or their examples; we open the class file, inspect JDK 21's <code>LambdaMetafactory.java</code>, dump generated hidden classes, and test every edge case live.</p></div>

<h3>0. Setup and step-by-step runs</h3>
<p>You only need JDK 21 (<code>java -version</code> prints 21). Create a folder, save the demo files below with the exact filenames shown, and run them in order. Files starting with digits use package-private classes so single-file launch (<code>java File.java</code>, JEP 330) works without a <code>public</code> filename mismatch; files we inspect with <code>javap</code> are compiled into <code>build/</code> first:</p>
<pre><code class="language-bash">mkdir -p build build17 build21
javac -d build 01-lambda-bytecode.java
java -Djdk.invoke.LambdaMetafactory.dumpProxyClassFiles -cp build LambdaBytecode
java -Xlog:class+load -cp build LambdaBytecode                          <span class="tok-comment"># section 1: watch $$Lambda hidden classes load</span>
javap -c -p -v -cp build LambdaBytecode                                 <span class="tok-comment"># section 1: invokedynamic &amp; BootstrapMethods</span>
javap -c -p DUMP_LAMBDA_PROXY_CLASS_FILES/LambdaBytecode*.class         <span class="tok-comment"># section 1: hidden classes generated at run time</span>
java 02-bat-bien-va-tai-dung.java                                       <span class="tok-comment"># section 2: singleton reuse vs capture</span>
java -Xms128m -Xmx128m 02b-do-cap-phat.java                             <span class="tok-comment"># section 2: measure 500,000 escaping lambdas</span>
javac -d build 03-bon-loai-method-ref.java &amp;&amp; java -cp build BonLoaiMethodRef
javap -c -p -v -cp build BonLoaiMethodRef                               <span class="tok-comment"># section 3: 4 method-ref kinds, requireNonNull &amp; varargs</span>
javac --release 17 -d build17 04-this-va-ro-ri.java &amp;&amp; java -cp build17 ThisVaRoRi
javac --release 21 -d build21 04-this-va-ro-ri.java &amp;&amp; java -cp build21 ThisVaRoRi
javac -d build 04b-shadow-sai.java                                      <span class="tok-comment"># section 4: compile error on shadowing</span>
java 05-checked-exception.java                                          <span class="tok-comment"># section 5: 4 checked-exception patterns</span>
javac -d build 05b-checked-sai.java                                     <span class="tok-comment"># section 5: compile error on checked exception</span>
javac -d build 06-serializable-lambda.java &amp;&amp; java -cp build SerializableLambdaDemo
java 07-tinh-huong-thuc-te.java                                         <span class="tok-comment"># section 8: stack trace &amp; Cleaner this-capture scenario</span></code></pre>
<p>Every output block below is copied verbatim from runs on the author's machine (<strong>JDK 21.0.9, macOS arm64, 10 cores</strong> — hex hidden-class suffixes, <code>identityHashCode</code> values, and exact heap deltas will differ on your machine, while the structure and ratios remain the same).</p>

<h3>1. What a lambda actually compiles to: desugaring, <code>invokedynamic</code>, <code>LambdaMetafactory</code> and hidden classes</h3>
<p>Everyday analogy: suppose a company needs a courier for a one-off delivery. The <strong>anonymous class</strong> way is registering a brand-new legal subsidiary on paper at compile time (<code>Outer$1.class</code>), shipping that <code>Outer$1.class</code> file inside the JAR, and having the classloader load and verify it from disk the first time that route is taken. The <strong>lambda</strong> way is writing only a short private instruction sheet inside your own office (a desugared method <code>lambda$...</code>) and placing a single <strong>on-demand dispatch order</strong> (<code>invokedynamic</code>). The very first time execution reaches that line, the JVM calls a factory (<code>LambdaMetafactory</code>) to spin up a lightweight runtime wrapper class in memory — and if the JVM upgrades its strategy five Java releases later, your old <code>.class</code> file gets the improvement without even recompiling.</p>
<p>In <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-1-bytecode-javap">lesson 1.1</a> you met the five <code>invoke</code> instructions and saw that <code>invokedynamic</code> delegates linking to a <em>bootstrap method</em>. Before we open JDK 21's <code>LambdaMetafactory.java</code> and raw <code>javap</code> output, keep five JVM terms straight — each has a simple meaning:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Operand stack</span><span class="v">The temporary LIFO scratchpad inside each JVM stack frame where bytecode pushes values (such as captured variables) right before an instruction consumes them.</span></div>
<div class="kv"><span class="k"><code>MethodHandle</code></span><span class="v">A strongly typed, directly executable JVM reference to a method, constructor, or field — much faster and lighter than <code>java.lang.reflect.Method</code>.</span></div>
<div class="kv"><span class="k"><code>ConstantCallSite</code></span><span class="v">A <code>CallSite</code> whose target <code>MethodHandle</code> is fixed forever after first linkage, allowing the JIT compiler to inline right through it.</span></div>
<div class="kv"><span class="k"><code>NameAndType</code></span><span class="v">A constant-pool entry pairing a method's name (e.g. <code>test</code>) with its JVM descriptor (e.g. <code>(I)Ljava/util/function/Predicate;</code>).</span></div>
<div class="kv"><span class="k">Nestmate (JEP 181)</span><span class="v">A class that shares the same access-control "nest" as its enclosing class, so a runtime lambda class can call <code>private</code> methods of <code>Outer</code> directly without bridge accessors.</span></div>
</div>
<p>Now open the real JDK 21 source file <code>java/lang/invoke/LambdaMetafactory.java</code>. Its class Javadoc defines three exact phases for every lambda or method reference:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Phase 1 · Linkage</span><span class="lz-t">First hit on <code>invokedynamic</code></span><span class="lz-d">The JVM calls <code>LambdaMetafactory.metafactory</code> (or <code>altMetafactory</code>) <strong>once</strong> for that call site. It spins a runtime <strong>hidden class</strong> (JEP 371, Java 15) implementing the target functional interface and returns a <code>CallSite</code> whose target is a factory handle.</span></div>
<div class="lz-step"><span class="lz-k">Phase 2 · Capture</span><span class="lz-t">Every time the lambda line runs</span><span class="lz-d">The call site receives any captured values on the operand stack. If there are <strong>0 captured parameters</strong>, the call site is a <code>ConstantCallSite</code> returning one cached singleton object. If there are <strong>K &gt; 0 captured parameters</strong>, it invokes the hidden class's constructor to pack those values into <code>private final arg$1..arg$K</code> fields.</span></div>
<div class="lz-step"><span class="lz-k">Phase 3 · Invocation</span><span class="lz-t">Calling <code>test()</code> / <code>apply()</code></span><span class="lz-d">The hidden class's interface method casts erased <code>Object</code> arguments to the exact types (<code>checkcast</code>), pushes any captured <code>arg$i</code> fields first, and calls the desugared <code>lambda$...</code> method (or directly calls the target method for a method reference).</span></div>
</div>

<p>Here is the actual JDK 21 source code of <code>metafactory</code> and the three flags in <code>ngu-canh/jdk-src/LambdaMetafactory.java</code> (lines 240–252 and 323–342):</p>
<pre><code class="language-java"><span class="tok-comment">// Excerpt from OpenJDK 21: java/lang/invoke/LambdaMetafactory.java</span>
public static final int FLAG_SERIALIZABLE = 1 &lt;&lt; 0; <span class="tok-comment">// 1: implement Serializable + writeReplace()</span>
public static final int FLAG_MARKERS      = 1 &lt;&lt; 1; <span class="tok-comment">// 2: extra marker interfaces</span>
public static final int FLAG_BRIDGES      = 1 &lt;&lt; 2; <span class="tok-comment">// 4: extra bridge method signatures</span>

public static CallSite metafactory(MethodHandles.Lookup caller,
                                   String interfaceMethodName,
                                   MethodType factoryType,
                                   MethodType interfaceMethodType,
                                   MethodHandle implementation,
                                   MethodType dynamicMethodType)
        throws LambdaConversionException {
    AbstractValidatingLambdaMetafactory mf;
    mf = new InnerClassLambdaMetafactory(Objects.requireNonNull(caller),
                                         Objects.requireNonNull(factoryType),
                                         Objects.requireNonNull(interfaceMethodName),
                                         Objects.requireNonNull(interfaceMethodType),
                                         Objects.requireNonNull(implementation),
                                         Objects.requireNonNull(dynamicMethodType),
                                         false,
                                         EMPTY_CLASS_ARRAY,
                                         EMPTY_MT_ARRAY);
    mf.validateMetafactoryArgs();
    return mf.buildCallSite();
}</code></pre>
<p>Notice the six parameters of <code>metafactory</code> — the first three are pushed automatically by the JVM, and the last three are static arguments stored in the class file's <code>BootstrapMethods</code> table:</p>
<table>
<thead><tr><th>Parameter</th><th>Who supplies it</th><th>Meaning in plain English</th></tr></thead>
<tbody>
<tr><td><code>caller</code></td><td>JVM automatically</td><td>A <code>MethodHandles.Lookup</code> with full private access inside the defining class (so the hidden class becomes a <em>nestmate</em> under JEP 181, Java 11, able to call <code>private</code> methods directly).</td></tr>
<tr><td><code>interfaceMethodName</code></td><td>JVM from <code>NameAndType</code></td><td>Name of the single abstract method to implement, e.g. <code>"test"</code> for <code>Predicate</code> or <code>"apply"</code> for <code>Function</code>.</td></tr>
<tr><td><code>factoryType</code></td><td>JVM from <code>NameAndType</code></td><td>Signature of the capture step: parameters = captured variable types <code>(D1..Dk)</code>, return type = target interface (e.g., <code>(I)Ljava/util/function/Predicate;</code>).</td></tr>
<tr><td><code>interfaceMethodType</code></td><td>Static arg #0</td><td>Erased signature of the interface method (e.g., <code>(Ljava/lang/Object;)Z</code> for <code>Predicate.test</code>).</td></tr>
<tr><td><code>implementation</code></td><td>Static arg #1</td><td>Direct <code>MethodHandle</code> to the desugared <code>lambda$...</code> method (or target method for a method reference).</td></tr>
<tr><td><code>dynamicMethodType</code></td><td>Static arg #2</td><td>Specialized runtime signature (e.g., <code>(Ljava/lang/String;)Z</code> for <code>Predicate&lt;String&gt;</code>) — tells <code>InnerClassLambdaMetafactory</code> what <code>checkcast</code> to emit.</td></tr>
</tbody>
</table>

<p>To connect that 6-parameter table to the <code>javap</code> output you are about to read, trace the four-step pipeline from source code to runtime class:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>javac</code> desugars the lambda body</div><div class="lz-nsub">Moves the lambda body into a private synthetic <code>lambda$...</code> method inside the same class and emits an <code>invokedynamic</code> instruction where the lambda was written.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>BootstrapMethods</code> table stored in <code>.class</code></div><div class="lz-nsub">Records the recipe: which factory to call (<code>metafactory</code> / <code>altMetafactory</code>) plus the 3 static arguments (<code>interfaceMethodType</code>, <code>implementation</code> handle, <code>dynamicMethodType</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">JVM calls <code>LambdaMetafactory</code> once on first hit</div><div class="lz-nsub">When execution hits <code>invokedynamic</code> the first time, the JVM resolves the bootstrap entry and invokes <code>metafactory(...)</code> to build a <code>CallSite</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Hidden class spun in RAM (<code>$$Lambda/0x...</code>)</div><div class="lz-nsub"><code>InnerClassLambdaMetafactory</code> defines a tiny JEP 371 hidden class implementing the functional interface and delegating to <code>lambda$...</code>.</div></div></div>
</div>

<p>Let's prove all four translation cases in one program — <code>01-lambda-bytecode.java</code>: (1) stateless lambda, (2) local-variable-capturing lambda, (3) <code>this</code>-capturing lambda, and (4) <code>Serializable</code> lambda:</p>
<pre><code class="language-java"><span class="tok-comment">// 01-lambda-bytecode.java — Compare 4 lambda forms in javac bytecode and runtime hidden classes</span>
import java.io.Serializable;
import java.util.function.Function;
import java.util.function.Predicate;

class LambdaBytecode {
    private final String tienTo;

    LambdaBytecode(String tienTo) {
        this.tienTo = tienTo;
    }

    Predicate&lt;String&gt; taoBoLocTheoField() {
        <span class="tok-comment">// Captures 'this' because it reads field tienTo -&gt; non-static desugared method</span>
        return s -&gt; s.startsWith(this.tienTo);
    }

    public static void main(String[] args) {
        <span class="tok-comment">// 1. Stateless / non-capturing</span>
        Predicate&lt;String&gt; khongRong = s -&gt; !s.isBlank();

        <span class="tok-comment">// 2. Captures a local variable</span>
        int doDaiToiThieu = 5;
        Predicate&lt;String&gt; duDai = s -&gt; s.length() &gt;= doDaiToiThieu;

        <span class="tok-comment">// 3. Captures 'this'</span>
        LambdaBytecode may = new LambdaBytecode("jvc-");
        Predicate&lt;String&gt; dungTienTo = may.taoBoLocTheoField();

        <span class="tok-comment">// 4. Serializable lambda -&gt; javac emits altMetafactory + $deserializeLambda$</span>
        Function&lt;String, Integer&gt; demKyTu =
                (Function&lt;String, Integer&gt; &amp; Serializable) s -&gt; s.length();

        String mau = "jvc-6-1";
        System.out.println("khongRong  = " + khongRong.test(mau) + " | class=" + khongRong.getClass().getName());
        System.out.println("duDai      = " + duDai.test(mau) + " | class=" + duDai.getClass().getName());
        System.out.println("dungTienTo = " + dungTienTo.test(mau) + " | class=" + dungTienTo.getClass().getName());
        System.out.println("demKyTu    = " + demKyTu.apply(mau) + " | class=" + demKyTu.getClass().getName());
        System.out.println("isHidden   = " + khongRong.getClass().isHidden());
    }
}</code></pre>
<p>Running with <code>-Djdk.invoke.LambdaMetafactory.dumpProxyClassFiles</code> (the JDK 21 system property that dumps generated hidden classes into <code>DUMP_LAMBDA_PROXY_CLASS_FILES/</code> — note it is a boolean switch, not a path, replacing older JDK 8's <code>jdk.internal.lambda.dumpProxyClasses</code>):</p>
<div class="out">khongRong  = true | class=LambdaBytecode$$Lambda/0x0000009801000a18
duDai      = true | class=LambdaBytecode$$Lambda/0x0000009801000c68
dungTienTo = true | class=LambdaBytecode$$Lambda/0x0000009801001800
demKyTu    = 7 | class=LambdaBytecode$$Lambda/0x0000009801001a58
isHidden   = true</div>
<p>Look at the class names: <code>LambdaBytecode$$Lambda/0x...</code> and <code>isHidden = true</code>. The slash <code>/0x...</code> is the hallmark of a <strong>Hidden Class</strong> (JEP 371, Java 15): it cannot be looked up by name via <code>Class.forName(...)</code>, lives as a nestmate of <code>LambdaBytecode</code>, and can be unloaded by GC independently if it is not strongly tied to its loader. Now inspect <code>LambdaBytecode.class</code> with <code>javap -c -p -v</code> (excerpt from <code>01b-javap-lambda.txt</code>):</p>
<div class="out">  java.util.function.Predicate&lt;java.lang.String&gt; taoBoLocTheoField();
…
         0: aload_0
         1: invokedynamic #13,  0             // InvokeDynamic #0:test:(LLambdaBytecode;)Ljava/util/function/Predicate;
         6: areturn
…
  public static void main(java.lang.String[]);
…
         0: invokedynamic #17,  0             // InvokeDynamic #1:test:()Ljava/util/function/Predicate;
         5: astore_1
         6: iconst_5
         7: istore_2
         8: iload_2
         9: invokedynamic #20,  0             // InvokeDynamic #2:test:(I)Ljava/util/function/Predicate;
        14: astore_3
…
        33: invokedynamic #31,  0             // InvokeDynamic #3:apply:()Ljava/util/function/Function;
…
  private static java.lang.Integer lambda$main$f90e5304$1(java.lang.String);
    descriptor: (Ljava/lang/String;)Ljava/lang/Integer;
    flags: (0x100a) ACC_PRIVATE, ACC_STATIC, ACC_SYNTHETIC
…
  private static boolean lambda$main$2(int, java.lang.String);
    descriptor: (ILjava/lang/String;)Z
    flags: (0x100a) ACC_PRIVATE, ACC_STATIC, ACC_SYNTHETIC
…
  private static boolean lambda$main$1(java.lang.String);
    descriptor: (Ljava/lang/String;)Z
    flags: (0x100a) ACC_PRIVATE, ACC_STATIC, ACC_SYNTHETIC
…
  private boolean lambda$taoBoLocTheoField$0(java.lang.String);
    descriptor: (Ljava/lang/String;)Z
    flags: (0x1002) ACC_PRIVATE, ACC_SYNTHETIC
…
BootstrapMethods:
  0: #199 REF_invokeStatic java/lang/invoke/LambdaMetafactory.metafactory:(Ljava/lang/invoke/MethodHandles$Lookup;Ljava/lang/String;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodHandle;Ljava/lang/invoke/MethodType;)Ljava/lang/invoke/CallSite;
    Method arguments:
      #171 (Ljava/lang/Object;)Z
      #172 REF_invokeVirtual LambdaBytecode.lambda$taoBoLocTheoField$0:(Ljava/lang/String;)Z
      #175 (Ljava/lang/String;)Z
  1: #199 REF_invokeStatic java/lang/invoke/LambdaMetafactory.metafactory:(Ljava/lang/invoke/MethodHandles$Lookup;Ljava/lang/String;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodHandle;Ljava/lang/invoke/MethodType;)Ljava/lang/invoke/CallSite;
    Method arguments:
      #171 (Ljava/lang/Object;)Z
      #176 REF_invokeStatic LambdaBytecode.lambda$main$1:(Ljava/lang/String;)Z
      #175 (Ljava/lang/String;)Z
  2: #199 REF_invokeStatic java/lang/invoke/LambdaMetafactory.metafactory:(Ljava/lang/invoke/MethodHandles$Lookup;Ljava/lang/String;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodHandle;Ljava/lang/invoke/MethodType;)Ljava/lang/invoke/CallSite;
    Method arguments:
      #171 (Ljava/lang/Object;)Z
      #179 REF_invokeStatic LambdaBytecode.lambda$main$2:(ILjava/lang/String;)Z
      #175 (Ljava/lang/String;)Z
  3: #206 REF_invokeStatic java/lang/invoke/LambdaMetafactory.altMetafactory:(Ljava/lang/invoke/MethodHandles$Lookup;Ljava/lang/String;Ljava/lang/invoke/MethodType;[Ljava/lang/Object;)Ljava/lang/invoke/CallSite;
    Method arguments:
      #182 (Ljava/lang/Object;)Ljava/lang/Object;
      #183 REF_invokeStatic LambdaBytecode.lambda$main$f90e5304$1:(Ljava/lang/String;)Ljava/lang/Integer;
      #186 (Ljava/lang/String;)Ljava/lang/Integer;
      #187 5
      #188 0</div>
<p>Read every clue in that output — this is what separates a 3–4-year engineer from someone who merely memorized "lambdas use <code>invokedynamic</code>":</p>
<ul>
<li><strong>Stateless vs. local-capturing vs. <code>this</code>-capturing desugaring</strong>: <code>lambda$main$1(String)</code> and <code>lambda$main$2(int, String)</code> are <code>ACC_PRIVATE, ACC_STATIC, ACC_SYNTHETIC</code> — captured local variables are simply prepended to the static method's parameter list (<code>K + N = M</code>, invariant line 152 of <code>LambdaMetafactory.java</code>!). In contrast, <code>lambda$taoBoLocTheoField$0(String)</code> has <strong>no <code>ACC_STATIC</code></strong>: it is a <code>private</code> instance method, invoked via <code>REF_invokeVirtual</code> (thanks to JEP 181 nestmates!), and <code>taoBoLocTheoField</code> pushes <code>aload_0</code> (<code>this</code>) right before <code>invokedynamic</code>.</li>
<li><strong><code>altMetafactory</code> flag = <code>5</code></strong>: for the <code>Serializable</code> lambda (#3), <code>javac</code> switches to <code>LambdaMetafactory.altMetafactory</code> with <code>flags = 5</code> (= <code>FLAG_SERIALIZABLE (1) | FLAG_BRIDGES (4)</code>) and <code>altMethodCount = 0</code>.</li>
</ul>
<p>Even better — open the actual <strong>dumped hidden classes</strong> that the JVM spun in RAM (excerpt from <code>01d-javap-dump.txt</code>):</p>
<div class="out">=== LambdaBytecode$$Lambda.0x0000009801000a18.class ===
final class LambdaBytecode$$Lambda implements java.util.function.Predicate {
  private LambdaBytecode$$Lambda();
…
  public boolean test(java.lang.Object);
    Code:
       0: aload_1
       1: checkcast     #14                 // class java/lang/String
       4: invokestatic  #20                 // Method LambdaBytecode.lambda$main$1:(Ljava/lang/String;)Z
       7: ireturn
}
=== LambdaBytecode$$Lambda.0x0000009801000c68.class ===
final class LambdaBytecode$$Lambda implements java.util.function.Predicate {
  private final int arg$1;

  private LambdaBytecode$$Lambda(int);
…
  public boolean test(java.lang.Object);
    Code:
       0: aload_0
       1: getfield      #15                 // Field arg$1:I
       4: aload_1
       5: checkcast     #19                 // class java/lang/String
       8: invokestatic  #25                 // Method LambdaBytecode.lambda$main$2:(ILjava/lang/String;)Z
      11: ireturn
}
=== LambdaBytecode$$Lambda.0x0000009801001800.class ===
final class LambdaBytecode$$Lambda implements java.util.function.Predicate {
  private final LambdaBytecode arg$1;
…
  public boolean test(java.lang.Object);
    Code:
       0: aload_0
       1: getfield      #15                 // Field arg$1:LLambdaBytecode;
       4: aload_1
       5: checkcast     #19                 // class java/lang/String
       8: invokevirtual #25                 // Method LambdaBytecode.lambda$taoBoLocTheoField$0:(Ljava/lang/String;)Z
      11: ireturn
}</div>
<p>Everything is now visible with your own eyes: the stateless hidden class has <strong>zero fields</strong>; the local-capturing hidden class stores <code>private final int arg$1</code>; the <code>this</code>-capturing hidden class stores <code>private final LambdaBytecode arg$1</code> and calls <code>invokevirtual</code> directly on the private method of its nestmate!</p>

<div class="callout warn">
<p><strong>What if an interviewer asks: "Is a lambda faster or slower than an anonymous class?"</strong> Split your answer into two phases (note: timing ranges below are <em>qualitative</em> unless profiled on your app with JFR/JMH):</p>
<ul>
<li><strong>Cold startup (first hit on each call site):</strong> lambdas pay a one-time linkage tax. The very first lambda in a JVM loads <code>LambdaMetafactory</code> and its supporting <code>LambdaForm</code> machinery, and each lambda call site spins a new <code>$$Lambda</code> hidden class on first execution — qualitatively adding a few milliseconds to tens of milliseconds during startup when an app touches many lambdas. You can watch every generated proxy load with <code>-Xlog:class+load</code> (excerpt from <code>01e-class-load.txt</code>):</li>
</ul>
<div class="out">[0.024s][info][class,load] java.lang.invoke.LambdaMetafactory source: shared objects file
[0.027s][info][class,load] java.lang.invoke.LambdaProxyClassArchive source: shared objects file
[0.027s][info][class,load] LambdaBytecode$$Lambda/0x0000009001000a18 source: LambdaBytecode
[0.030s][info][class,load] LambdaBytecode$$Lambda/0x0000009001000c68 source: LambdaBytecode
[0.031s][info][class,load] LambdaBytecode$$Lambda/0x0000009001001800 source: LambdaBytecode
[0.032s][info][class,load] LambdaBytecode$$Lambda/0x0000009001001a58 source: LambdaBytecode</div>
<ul>
<li><strong>Steady state (warmed up):</strong> once linked and JIT-compiled by C2, steady-state call performance of a lambda and an anonymous class is virtually identical — C2 inlines straight through both. Where stateless lambdas win in steady state is memory: reusing one cached singleton avoids repeated <code>new Outer$1()</code> allocations in loops.</li>
<li><strong>Mitigating cold startup with CDS / AppCDS:</strong> in the log above, <code>LambdaProxyClassArchive</code> is only the JDK infrastructure class loaded from the default CDS archive (<code>source: shared objects file</code>); all four <code>LambdaBytecode$$Lambda</code> classes still show <code>source: LambdaBytecode</code>, meaning they are still generated at runtime because AppCDS is not enabled yet. With AppCDS — creating an archive via <code>-XX:ArchiveClassesAtExit=app.jsa</code> and launching subsequent runs with <code>-XX:SharedArchiveFile=app.jsa</code> — modern JDKs can pre-archive these <code>$$Lambda</code> proxy classes and load them directly from the archive instead of spinning bytecode from scratch.</li>
</ul>
</div>

<h3>2. Non-capturing reuse vs. capturing allocation — and what "effectively final" really locks</h3>
<p>Everyday analogy: think of a coffee shop's printed menu board on the wall vs. a customer's personalized cup sticker. The <strong>stateless lambda</strong> (<code>x -&gt; x + 1</code>) is the menu board: it holds no per-customer data, so one single object serves a million requests. A <strong>capturing lambda</strong> (<code>x -&gt; x + buoc</code>) is the cup sticker: each customer has their own <code>buoc</code> value, so the shop prints a new sticker (allocates a new hidden-class object with <code>arg$1 = buoc</code>) each time.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Stateless (0 captures)</span><span class="lz-v">Uses only its parameters (and constants). <code>InnerClassLambdaMetafactory</code> builds a <code>ConstantCallSite</code> holding <strong>one pre-allocated singleton</strong> — zero allocation on every subsequent hit.</span></div>
<div class="lz-layer"><span class="lz-k">Static field access</span><span class="lz-v">Reads/writes a <code>static</code> or <code>static final</code> field directly via <code>getstatic</code>/<code>putstatic</code> inside the desugared method. <strong>0 captured fields</strong> — still a reused singleton!</span></div>
<div class="lz-layer"><span class="lz-k">Local capture</span><span class="lz-v">Copies each effectively final local variable into <code>private final arg$1..arg$K</code> on a <strong>new object</strong> every time the lambda expression evaluates.</span></div>
<div class="lz-layer"><span class="lz-k"><code>this</code> capture</span><span class="lz-v">Copies the enclosing reference <code>this</code> into <code>private final Outer arg$1</code> on a <strong>new object</strong> every time — even if the lambda only reads one tiny field of <code>Outer</code>.</span></div>
</div>

<p>Let's prove all four cases — including the surprising <code>static</code> field rule and the difference between locking a reference vs. mutating an object's contents — in <code>02-bat-bien-va-tai-dung.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 02-bat-bien-va-tai-dung.java — Prove singleton reuse, static non-capture, hidden-class fields, and effectively final</span>
import java.lang.reflect.Field;
import java.util.Arrays;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.IntUnaryOperator;
import java.util.function.Supplier;

class BatBienVaTaiDung {
    private static final int HANG_SO = 10;
    private static int bienTinh = 3;
    private int heSoInstance = 2;

    IntUnaryOperator taoKhongBat() { return x -&gt; x + 1; }
    IntUnaryOperator taoDocHangSoVaStatic() { return x -&gt; x * bienTinh + HANG_SO; }
    IntUnaryOperator taoBatBienCucBo(int buoc) { return x -&gt; x + buoc; }
    IntUnaryOperator taoBatThis() { return x -&gt; x * this.heSoInstance; }

    static void inTruong(String nhan, Object lambda) {
        Field[] fs = lambda.getClass().getDeclaredFields();
        String moTa = fs.length == 0
                ? "(khong co truong)"
                : Arrays.stream(fs).map(f -&gt; f.getType().getSimpleName() + " " + f.getName()).toList().toString();
        System.out.printf("%-22s | hidden=%-5s | fields=%s%n", nhan, lambda.getClass().isHidden(), moTa);
    }

    public static void main(String[] args) {
        BatBienVaTaiDung demo = new BatBienVaTaiDung();
        IntUnaryOperator a1 = demo.taoKhongBat(),            a2 = demo.taoKhongBat();
        IntUnaryOperator s1 = demo.taoDocHangSoVaStatic(),   s2 = demo.taoDocHangSoVaStatic();
        IntUnaryOperator b1 = demo.taoBatBienCucBo(5),       b2 = demo.taoBatBienCucBo(5);
        IntUnaryOperator t1 = demo.taoBatThis(),             t2 = demo.taoBatThis();

        System.out.println("== Kiem tra tai su dung doi tuong (==) ==");
        System.out.println("khong bat bien        : a1 == a2 -&gt; " + (a1 == a2)
                + " | idHash: " + System.identityHashCode(a1) + " vs " + System.identityHashCode(a2));
        System.out.println("doc static/staticfinal: s1 == s2 -&gt; " + (s1 == s2)
                + " | idHash: " + System.identityHashCode(s1) + " vs " + System.identityHashCode(s2));
        System.out.println("bat bien cuc bo (cung5): b1 == b2 -&gt; " + (b1 == b2)
                + " | idHash: " + System.identityHashCode(b1) + " vs " + System.identityHashCode(b2));
        System.out.println("bat this              : t1 == t2 -&gt; " + (t1 == t2)
                + " | idHash: " + System.identityHashCode(t1) + " vs " + System.identityHashCode(t2));

        System.out.println("&#92;n== Soi cac truong sinh ra ben trong hidden class ==");
        inTruong("khong bat bien", a1);
        inTruong("doc static field", s1);
        inTruong("bat bien cuc bo", b1);
        inTruong("bat this", t1);

        System.out.println("&#92;n== Effectively final chi khoa THAM CHIEU, khong khoa NOI DUNG ==");
        AtomicInteger boDem = new AtomicInteger(0);
        int[] hop = {0};
        Supplier&lt;String&gt; tang = () -&gt; "atomic=" + boDem.incrementAndGet() + ", mang=" + (++hop[0]);
        System.out.println("lan 1: " + tang.get());
        System.out.println("lan 2: " + tang.get());

        bienTinh = 100;
        System.out.println("sau khi doi bienTinh=100: s1.applyAsInt(2) = " + s1.applyAsInt(2));
    }
}</code></pre>
<div class="out">== Kiem tra tai su dung doi tuong (==) ==
khong bat bien        : a1 == a2 -&gt; true | idHash: 1764696127 vs 1764696127
doc static/staticfinal: s1 == s2 -&gt; true | idHash: 1047087935 vs 1047087935
bat bien cuc bo (cung5): b1 == b2 -&gt; false | idHash: 464887938 vs 2020152163
bat this              : t1 == t2 -&gt; false | idHash: 1104443373 vs 898694235

== Soi cac truong sinh ra ben trong hidden class ==
khong bat bien         | hidden=true  | fields=(khong co truong)
doc static field       | hidden=true  | fields=(khong co truong)
bat bien cuc bo        | hidden=true  | fields=[int arg$1]
bat this               | hidden=true  | fields=[BatBienVaTaiDung arg$1]

== Effectively final chi khoa THAM CHIEU, khong khoa NOI DUNG ==
lan 1: atomic=1, mang=1
lan 2: atomic=2, mang=2
sau khi doi bienTinh=100: s1.applyAsInt(2) = 210</div>
<p>Two key observations from that output:</p>
<ol>
<li><strong>Why Java requires local variables (not fields) to be effectively final</strong>: local variables live in a <strong>stack frame</strong> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-3-vung-nho-doi-tuong">lesson 1.3</a>) that disappears as soon as the method returns. Java copies the variable's <em>value</em> into <code>arg$1</code> on the heap. If Java allowed you to reassign <code>buoc = 9</code> later, your stack variable and the lambda's copied <code>arg$1</code> would silently diverge! Instance fields (<code>this.heSoInstance</code>) and static fields (<code>bienTinh</code>) already live on the heap/class metadata, so the lambda reads them live (<code>getfield</code> / <code>getstatic</code>) — which is why <code>s1.applyAsInt(2)</code> immediately saw <code>bienTinh = 100</code> and returned <code>210</code>.</li>
<li><strong>Why <code>int[] hop = {0}</code> compiles — and why it is a red flag in code reviews</strong>: <code>hop</code> itself is never reassigned, so the reference is effectively final, even though <code>hop[0]</code> is mutated. In a single-threaded loop this is a hacky workaround; in a parallel stream or executor pool, mutating <code>int[]</code> causes a classic race condition (data loss without synchronization) — use <code>AtomicInteger</code> or better yet a pure reduction (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">lesson 6.2</a>).</li>
</ol>

<p>Now let's measure the actual heap impact when 500,000 lambdas <em>escape</em> into a registry or queue (<code>02b-do-cap-phat.java</code>, run with <code>-Xms128m -Xmx128m</code>):</p>
<pre><code class="language-java"><span class="tok-comment">// 02b-do-cap-phat.java — Heap difference between 500,000 stateless vs. capturing lambdas stored in an array</span>
import java.util.function.IntUnaryOperator;

class DoCapPhatLambda {
    static final int N = 500_000;

    static long doBoNho(String nhan, boolean batBien) {
        IntUnaryOperator[] mang = new IntUnaryOperator[N];
        System.gc();
        try { Thread.sleep(30); } catch (InterruptedException ignored) {}
        Runtime rt = Runtime.getRuntime();
        long truoc = rt.totalMemory() - rt.freeMemory();

        for (int i = 0; i &lt; N; i++) {
            int buoc = i;
            mang[i] = batBien ? (x -&gt; x + buoc) : (x -&gt; x + 1);
        }

        long sau = rt.totalMemory() - rt.freeMemory();
        long khacNhau = (mang[0] == mang[N - 1]) ? 1 : N;
        long chenhKB = Math.max(0, (sau - truoc) / 1024);
        System.out.printf("%-24s | mang[0]==mang[N-1]? %-5s | uoc luong doi tuong: %6d | chenh heap ~%6d KB%n",
                nhan, (mang[0] == mang[N - 1]), khacNhau, chenhKB);
        return mang[N - 1].applyAsInt(1);
    }

    public static void main(String[] args) {
        long r1 = doBoNho("Khong bat bien", false);
        long r2 = doBoNho("Bat bien cuc bo (int)", true);
        System.out.println("kiem tra ket qua: " + r1 + " / " + r2);
    }
}</code></pre>
<p>Measured on the author's machine (JDK 21.0.9, macOS arm64, 10 cores; 3 consecutive runs all produced the exact same deltas — yours will differ slightly by heap/TLAB alignment):</p>
<div class="out">Khong bat bien           | mang[0]==mang[N-1]? true  | uoc luong doi tuong:      1 | chenh heap ~   378 KB
Bat bien cuc bo (int)    | mang[0]==mang[N-1]? false | uoc luong doi tuong: 500000 | chenh heap ~  8704 KB
kiem tra ket qua: 2 / 500000</div>
<p>Check the math against <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-3-vung-nho-doi-tuong">lesson 1.3</a>: with Compressed OOPs enabled, each capturing lambda object is <strong>16 bytes</strong> (12-byte object header + 4-byte <code>int arg$1</code>). Multiply <code>500,000 × 16 bytes = 8,000,000 bytes</code> (≈ 7,812 KB, or roughly 8 MB; the coarse single-snapshot <code>totalMemory() - freeMemory()</code> reading prints ~8,704 KB due to TLAB/region allocation granularity and measurement noise — use JOL, JFR, or <code>-Xlog:gc</code> if you want to attribute every byte with proof). Meanwhile, all 500,000 slots of the stateless array point to the <strong>same single object</strong> (~378 KB is just one-time bootstrap/runtime overhead). What if a capturing lambda does <em>not</em> escape a hot loop (e.g., passed into an inlined method and discarded immediately)? Then the C2 JIT compiler's <strong>escape analysis</strong> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-5-jit">lesson 1.5</a>) can often scalar-replace it and avoid heap allocation altogether — so never contort clean code just to dodge a local capture unless a profiler (JFR) proves allocation pressure.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — never rely on <code>==</code>, <code>synchronized(lambda)</code>, or <code>System.identityHashCode(lambda)</code>.</strong> OpenJDK 21's <code>LambdaMetafactory.java</code> Javadoc explicitly warns: <em>"The identity of a function object produced by capture is unpredictable, and therefore identity-sensitive operations (such as reference equality, object locking, and <code>System.identityHashCode()</code>) may produce different results in different implementations, or even upon different invocations in the same implementation."</em> Calling <code>listeners.remove(x -&gt; handle(x))</code> with a fresh capturing lambda will fail to remove the earlier one, and synchronizing on a stateless lambda could accidentally lock on a globally shared singleton!</p></div>

<h3>3. The four kinds of method references — bytecode shortcuts and two subtle runtime traps</h3>
<p>Many tutorials call a method reference "just shorter syntax for a lambda". Under the hood, that is <strong>only half true</strong> — in two critical ways: (1) for most method references, <code>javac</code> skips generating a synthetic <code>lambda$...</code> method entirely and passes a direct <code>MethodHandle</code> to <code>LambdaMetafactory</code> (as noted in <code>LambdaMetafactory.java</code> lines 207–208); and (2) for a <strong>bound instance method reference</strong> (<code>expr::m</code>), evaluation timing and null behavior are <em>different</em> from <code>x -&gt; expr.m(x)</code>.</p>
<table>
<thead><tr><th>Kind</th><th>Syntax</th><th>Equivalent lambda</th><th>Direct <code>MethodHandle</code> in <code>BootstrapMethods</code></th><th>Synthetic <code>lambda$</code> needed?</th></tr></thead>
<tbody>
<tr><td>1. Static method</td><td><code>Integer::parseInt</code></td><td><code>s -&gt; Integer.parseInt(s)</code></td><td><code>REF_invokeStatic Integer.parseInt:(String)I</code></td><td>Usually no (metafactory boxes <code>int</code> → <code>Integer</code>)</td></tr>
<tr><td>2. Bound instance</td><td><code>don::nhan</code></td><td><code>s -&gt; don.nhan(s)</code> (evaluated eagerly!)</td><td><code>REF_invokeVirtual DonHang.nhan:(String)String</code> + receiver captured</td><td>Usually no (but <code>javac</code> inserts <code>Objects.requireNonNull(don)</code>!)</td></tr>
<tr><td>3. Unbound instance</td><td><code>String::indexOf</code></td><td><code>(a, b) -&gt; a.indexOf(b)</code></td><td><code>REF_invokeVirtual String.indexOf:(String)I</code></td><td>Usually no (1st param becomes receiver)</td></tr>
<tr><td>4. Constructor / Array</td><td><code>DonHang::new</code> / <code>String[]::new</code></td><td><code>s -&gt; new DonHang(s)</code> / <code>n -&gt; new String[n]</code></td><td><code>REF_newInvokeSpecial DonHang.&lt;init&gt;</code> / synthetic <code>lambda$...</code></td><td>Usually no for class ctor; <strong>Yes</strong> for array ctor (<code>anewarray</code>)</td></tr>
</tbody>
</table>
<p><strong>Important nuance ("usually no"):</strong> a favorite follow-up interview question is <em>"Does EVERY method reference avoid generating a synthetic <code>lambda$...</code> helper?"</em> The answer is <strong>no</strong>. Besides array constructors (<code>String[]::new</code>), <code>javac</code> still generates a synthetic bridge method whenever direct dispatch is impossible — notably <strong>varargs adaptation</strong> (packing individual arguments into the varargs array), <strong><code>super::method</code></strong> calls, <strong>intersection-type receivers</strong>, or inner-class constructors that need an enclosing instance.</p>

<p>Let's run all four kinds — plus the two traps of bound method references and a live varargs-adaptation exception — in <code>03-bon-loai-method-ref.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 03-bon-loai-method-ref.java — All 4 method-reference kinds + eager null check + receiver snapshot + varargs adaptation</span>
import java.util.function.BiFunction;
import java.util.function.Function;
import java.util.function.IntFunction;
import java.util.function.Supplier;

class BonLoaiMethodRef {
    static class DonHang {
        final String ma;
        DonHang(String ma) { this.ma = ma; }
        String nhan(String tienTo) { return tienTo + ":" + ma; }
        @Override public String toString() { return "DonHang(" + ma + ")"; }
    }

    public static void main(String[] args) {
        <span class="tok-comment">// 1. Static</span>
        Function&lt;String, Integer&gt; parseInt = Integer::parseInt;
        <span class="tok-comment">// 2. Bound instance (captures specific object 'don')</span>
        DonHang don = new DonHang("DH-09");
        Function&lt;String, String&gt; ganNhan = don::nhan;
        <span class="tok-comment">// 3. Unbound instance (1st argument is the receiver)</span>
        Function&lt;String, String&gt; boKhoangTrang = String::trim;
        BiFunction&lt;String, String, Integer&gt; timViTri = String::indexOf;
        <span class="tok-comment">// 4. Constructor &amp; array constructor</span>
        Function&lt;String, DonHang&gt; taoDon = DonHang::new;
        IntFunction&lt;String[]&gt; taoMang = String[]::new;

        System.out.println("1. static   : " + parseInt.apply("404"));
        System.out.println("2. bound    : " + ganNhan.apply("VIP"));
        System.out.println("3. unbound  : '" + boKhoangTrang.apply("  ok  ") + "', indexOf=" + timViTri.apply("ctcache", "cache"));
        System.out.println("4. ctor/arr : " + taoDon.apply("DH-10") + ", arrLen=" + taoMang.apply(3).length);

        System.out.println("&#92;n== Bay 1: Bound method reference tinh doi tuong NGAY LUC TAO (eager) ==");
        String chuoiNull = null;
        Supplier&lt;Integer&gt; lambdaTriHoan = () -&gt; chuoiNull.length();
        System.out.println("Tao lambda () -&gt; chuoiNull.length(): CHUA nem loi");
        try {
            Supplier&lt;Integer&gt; refNgayLapTuc = chuoiNull::length;
            System.out.println("Tao ref thanh cong: " + refNgayLapTuc);
        } catch (NullPointerException e) {
            System.out.println("Tao ref chuoiNull::length: NEM NPE NGAY LUC TAO -&gt; " + e.getClass().getSimpleName());
        }
        try {
            lambdaTriHoan.get();
        } catch (NullPointerException e) {
            System.out.println("Goi lambdaTriHoan.get()  : luc nay moi nem -&gt; " + e.getClass().getSimpleName());
        }

        System.out.println("&#92;n== Bay 2: Bound method reference chup lai doi tuong cu khi field doi ==");
        StringBuilder[] oChua = { new StringBuilder("ban-dau") };
        Supplier&lt;String&gt; bangRef = oChua[0]::toString;
        Supplier&lt;String&gt; bangLambda = () -&gt; oChua[0].toString();
        oChua[0] = new StringBuilder("da-thay-moi");
        System.out.println("oChua[0]::toString (chup luc tao) : " + bangRef.get());
        System.out.println("() -&gt; oChua[0].toString() (doc moi): " + bangLambda.get());

        <span class="tok-comment">// Exception: varargs adaptation (String.formatted takes Object..., while BiFunction passes 1 String)</span>
        <span class="tok-comment">// -&gt; javac must emit a synthetic lambda$ helper to wrap the 2nd arg into new Object[]{arg}</span>
        BiFunction&lt;String, String, String&gt; formatVarargs = String::formatted;
        System.out.println("&#92;n== Ngoai le: varargs adaptation van sinh ham phu lambda$ ==");
        System.out.println("varargs ref : " + formatVarargs.apply("id=%s", "K1"));
    }
}</code></pre>
<div class="out">1. static   : 404
2. bound    : VIP:DH-09
3. unbound  : 'ok', indexOf=2
4. ctor/arr : DonHang(DH-10), arrLen=3

== Bay 1: Bound method reference tinh doi tuong NGAY LUC TAO (eager) ==
Tao lambda () -&gt; chuoiNull.length(): CHUA nem loi
Tao ref chuoiNull::length: NEM NPE NGAY LUC TAO -&gt; NullPointerException
Goi lambdaTriHoan.get()  : luc nay moi nem -&gt; NullPointerException

== Bay 2: Bound method reference chup lai doi tuong cu khi field doi ==
oChua[0]::toString (chup luc tao) : ban-dau
() -&gt; oChua[0].toString() (doc moi): da-thay-moi

== Ngoai le: varargs adaptation van sinh ham phu lambda$ ==
varargs ref : id=K1</div>
<p>Why did <code>chuoiNull::length</code> throw <code>NullPointerException</code> on the line that <em>creates</em> the <code>Supplier</code> — before <code>.get()</code> was ever called — and why did <code>String::formatted</code> still need a synthetic helper? Open <code>03b-javap-method-ref.txt</code> and see the exact bytecode <code>javac</code> generated:</p>
<div class="out">        16: aload_2
        17: dup
        18: invokestatic  #18                 // Method java/util/Objects.requireNonNull:(Ljava/lang/Object;)Ljava/lang/Object;
        21: pop
        22: invokedynamic #24,  0             // InvokeDynamic #1:apply:(LBonLoaiMethodRef$DonHang;)Ljava/util/function/Function;
…
       183: aload         8
       185: invokedynamic #93,  0             // InvokeDynamic #10:get:(Ljava/lang/String;)Ljava/util/function/Supplier;
…
       200: aload         8
       202: dup
       203: invokestatic  #18                 // Method java/util/Objects.requireNonNull:(Ljava/lang/Object;)Ljava/lang/Object;
       206: pop
       207: invokedynamic #99,  0             // InvokeDynamic #11:get:(Ljava/lang/String;)Ljava/util/function/Supplier;
…
  private static java.lang.String lambda$main$3(java.lang.Object, java.lang.Object);
    descriptor: (Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/String;
    flags: (0x100a) ACC_PRIVATE, ACC_STATIC, ACC_SYNTHETIC
    Code:
         0: aload_0
         1: checkcast     #48                 // class java/lang/String
         4: iconst_1
         5: anewarray     #2                  // class java/lang/Object
         8: dup
         9: iconst_0
        10: aload_1
        11: aastore
        12: invokevirtual #145                // Method java/lang/String.formatted:([Ljava/lang/Object;)Ljava/lang/String;
        15: areturn
…
  private static java.lang.String[] lambda$main$0(int);
    descriptor: (I)[Ljava/lang/String;
    flags: (0x100a) ACC_PRIVATE, ACC_STATIC, ACC_SYNTHETIC
    Code:
         0: iload_0
         1: anewarray     #48                 // class java/lang/String
         4: areturn
…
BootstrapMethods:
  0: #247 REF_invokeStatic java/lang/invoke/LambdaMetafactory.metafactory:(Ljava/lang/invoke/MethodHandles$Lookup;Ljava/lang/String;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodHandle;Ljava/lang/invoke/MethodType;)Ljava/lang/invoke/CallSite;
    Method arguments:
      #180 (Ljava/lang/Object;)Ljava/lang/Object;
      #181 REF_invokeStatic java/lang/Integer.parseInt:(Ljava/lang/String;)I
      #186 (Ljava/lang/String;)Ljava/lang/Integer;
  1: #247 REF_invokeStatic java/lang/invoke/LambdaMetafactory.metafactory:(Ljava/lang/invoke/MethodHandles$Lookup;Ljava/lang/String;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodHandle;Ljava/lang/invoke/MethodType;)Ljava/lang/invoke/CallSite;
    Method arguments:
      #180 (Ljava/lang/Object;)Ljava/lang/Object;
      #187 REF_invokeVirtual BonLoaiMethodRef$DonHang.nhan:(Ljava/lang/String;)Ljava/lang/String;
      #191 (Ljava/lang/String;)Ljava/lang/String;
…
  4: #247 REF_invokeStatic java/lang/invoke/LambdaMetafactory.metafactory:(Ljava/lang/invoke/MethodHandles$Lookup;Ljava/lang/String;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodHandle;Ljava/lang/invoke/MethodType;)Ljava/lang/invoke/CallSite;
    Method arguments:
      #180 (Ljava/lang/Object;)Ljava/lang/Object;
      #203 REF_newInvokeSpecial BonLoaiMethodRef$DonHang."&lt;init&gt;":(Ljava/lang/String;)V
      #204 (Ljava/lang/String;)LBonLoaiMethodRef$DonHang;
  5: #247 REF_invokeStatic java/lang/invoke/LambdaMetafactory.metafactory:(Ljava/lang/invoke/MethodHandles$Lookup;Ljava/lang/String;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodHandle;Ljava/lang/invoke/MethodType;)Ljava/lang/invoke/CallSite;
    Method arguments:
      #206 (I)Ljava/lang/Object;
      #207 REF_invokeStatic BonLoaiMethodRef.lambda$main$0:(I)[Ljava/lang/String;
      #210 (I)[Ljava/lang/String;
…
  19: #247 REF_invokeStatic java/lang/invoke/LambdaMetafactory.metafactory:(Ljava/lang/invoke/MethodHandles$Lookup;Ljava/lang/String;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodHandle;Ljava/lang/invoke/MethodType;)Ljava/lang/invoke/CallSite;
    Method arguments:
      #196 (Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;
      #241 REF_invokeStatic BonLoaiMethodRef.lambda$main$3:(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/String;
      #244 (Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;</div>
<p>Look at offsets <code>200–207</code> vs. <code>183–185</code>: for <code>chuoiNull::length</code>, <code>javac</code> emits <code>Objects.requireNonNull</code> <strong>before</strong> <code>invokedynamic</code> (matching JLS §15.13.3 and <code>LambdaMetafactory.java</code> lines 159–161: the receiver capture argument must be non-null at capture time). For <code>() -&gt; chuoiNull.length()</code>, there is no <code>requireNonNull</code> — <code>null</code> is simply captured and only explodes later if <code>.get()</code> actually runs! And notice the two synthetic-helper exceptions in <code>BootstrapMethods</code>: #5 (<code>String[]::new</code>) cannot use <code>REF_newInvokeSpecial</code> because arrays have no <code>&lt;init&gt;</code> constructor, so <code>javac</code> generates <code>lambda$main$0(int)</code> running <code>anewarray</code>; and #19 (<code>BiFunction&lt;String, String, String&gt; formatVarargs = String::formatted</code>) calls a varargs method <code>String.formatted(Object...)</code> with a single <code>String</code> parameter, so <code>javac</code> must generate <code>lambda$main$3</code> to pack the second argument into a 1-element <code>Object[]</code> array (<code>iconst_1</code>, <code>anewarray Object</code>, <code>aastore</code>) before calling <code>String.formatted</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — blindly accepting IntelliJ's "Replace lambda with method reference" on <code>() -&gt; expr.method()</code>.</strong> If you write <code>optional.orElseGet(defaultUser::getName)</code> when <code>defaultUser</code> might be <code>null</code>, it throws <code>NullPointerException</code> <strong>even when <code>optional</code> is present</strong>! Likewise, <code>configHolder.getCurrent()::format</code> calls <code>getCurrent()</code> <em>once at creation time</em>, freezing stale config forever instead of calling it on every invocation. Keep the explicit lambda whenever the receiver expression is nullable, mutable, or has a side effect.</p></div>

<h3>4. <code>this</code>, variable scoping, and outer-object memory leaks: lambda vs. anonymous class</h3>
<p>Everyday analogy: an <strong>anonymous inner class</strong> is a <em>separate room</em> built inside an office — it has its own nameplate (<code>this</code> = <code>Outer$1</code>), can hang a new whiteboard with the same name as a board in the hallway (variable shadowing), and can store its own filing cabinets (mutable fields). A <strong>lambda</strong> is a <em>sticky note stuck directly on the office wall</em> — it has no room of its own: <code>this</code> still means the enclosing office (<code>Outer</code>), and you cannot declare a second local variable with the same name as one already in scope.</p>
<table>
<thead><tr><th>Dimension</th><th>Anonymous class</th><th>Lambda expression</th></tr></thead>
<tbody>
<tr><td><code>this</code></td><td>The anonymous class instance (<code>Outer$1</code>); outer requires <code>Outer.this</code></td><td>The enclosing class instance (<code>Outer</code>)</td></tr>
<tr><td>Variable shadowing</td><td>Allowed (new scope)</td><td><strong>Compile error</strong> (shares lexical scope with enclosing method)</td></tr>
<tr><td>Own mutable fields</td><td>Yes</td><td>No</td></tr>
<tr><td>Target types</td><td>Abstract classes, concrete classes, any interface (1 or many methods)</td><td>Only a functional interface (exactly 1 abstract method; <code>@FunctionalInterface</code> is optional and only asks the compiler to verify it)</td></tr>
<tr><td><code>.class</code> file on disk</td><td>Always creates <code>Outer$1.class</code></td><td>None (hidden class created lazily at run time)</td></tr>
<tr><td>Hidden reference to <code>Outer</code></td><td>Java 8–17: <code>javac</code> <strong>always</strong> emits <code>this$0</code> in instance methods. Java 18+: <code>javac</code> omits it when unused <strong>(except <code>Serializable</code> anonymous classes)</strong></td><td><strong>Only</strong> captures <code>this</code> (into <code>arg$1</code>) if the body uses <code>this</code> or an instance member</td></tr>
</tbody>
</table>

<p>First, confirm shadowing fails to compile in <code>04b-shadow-sai.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 04b-shadow-sai.java — Anonymous class can shadow local 'gia', lambda cannot</span>
class ShadowSai {
    public static void main(String[] args) {
        int gia = 100;
        Runnable a = new Runnable() {
            @Override public void run() { int gia = 200; System.out.println(gia); } <span class="tok-comment">// OK</span>
        };
        Runnable b = () -&gt; {
            int gia = 200; <span class="tok-comment">// COMPILE ERROR</span>
            System.out.println(gia);
        };
        a.run(); b.run();
    }
}</code></pre>
<div class="out">04b-shadow-sai.java:11: error: variable gia is already defined in method main(String[])
            int gia = 200; // LOI BIEN DICH: lambda dung chung pham vi tu vung voi main
                ^
1 error</div>

<p>Now run the memory-leak experiment in <code>04-this-va-ro-ri.java</code> — and watch a <strong>JDK 17 vs. JDK 21 surprise</strong> (including the <code>Serializable</code> exception!) that catches out almost everyone who only read Java 8 blogs. Our outer class <code>ThisVaRoRi</code> holds a 4 MB buffer (<code>boDemLon</code>) and a tiny string (<code>tenDichVu</code>). We create five callbacks, drop the reference to <code>ThisVaRoRi</code>, trigger GC, and check via <code>WeakReference</code> whether the 4 MB outer object was freed:</p>
<pre><code class="language-java"><span class="tok-comment">// 04-this-va-ro-ri.java — Compare 'this' and prove outer-object memory retention (4 MB buffer)</span>
import java.io.Serializable;
import java.lang.ref.Reference;
import java.lang.ref.WeakReference;
import java.lang.reflect.Field;
import java.util.Arrays;
import java.util.function.Function;

class ThisVaRoRi {
    interface SerializableRunnable extends Runnable, Serializable {}

    private final String tenDichVu = "OrderWorker";
    private final byte[] boDemLon = new byte[4 * 1024 * 1024]; <span class="tok-comment">// simulated 4 MB outer state</span>

    Runnable taoAnonymousSoSanhThis() {
        return new Runnable() {
            private final String tenDichVu = "AnonymousShadow";
            @Override public void run() {
                System.out.println("Anonymous this.getClass() = " + this.getClass().getName());
                System.out.println("Anonymous this.tenDichVu  = " + this.tenDichVu);
                System.out.println("Outer     ThisVaRoRi.this = " + ThisVaRoRi.this.tenDichVu);
            }
        };
    }

    Runnable taoAnonymousKhongDungOuter() {
        return new Runnable() {
            @Override public void run() { int x = 1 + 1; if (x == 999) System.out.println(x); }
        };
    }

    Runnable taoAnonymousSerializableKhongDungOuter() {
        <span class="tok-comment">// Serializable exception: even on JDK 18+, javac STILL keeps this$0 for serialization compatibility!</span>
        return new SerializableRunnable() {
            @Override public void run() { int x = 1 + 1; if (x == 999) System.out.println(x); }
        };
    }

    Runnable taoLambdaDungThis() {
        return () -&gt; {
            System.out.println("Lambda    this.getClass() = " + this.getClass().getName());
            System.out.println("Lambda    this.tenDichVu  = " + this.tenDichVu);
        };
    }

    Runnable taoLambdaKhongDungOuter() {
        return () -&gt; { int x = 1 + 1; if (x == 999) System.out.println(x); };
    }

    Runnable taoLambdaChiBatChuoi() {
        String ten = this.tenDichVu; <span class="tok-comment">// extract only the String; do NOT capture 'this'!</span>
        return () -&gt; { if (ten.isEmpty()) System.out.println(ten); };
    }

    static String danhSachTruong(Object o) {
        Field[] fs = o.getClass().getDeclaredFields();
        if (fs.length == 0) return "(khong co truong)";
        return Arrays.stream(fs).map(f -&gt; f.getType().getSimpleName() + " " + f.getName()).toList().toString();
    }

    static void kiemTraThuHoi(String nhan, Function&lt;ThisVaRoRi, Runnable&gt; taoCallback) {
        ThisVaRoRi ngoai = new ThisVaRoRi();
        WeakReference&lt;ThisVaRoRi&gt; refYeu = new WeakReference&lt;&gt;(ngoai);
        Runnable callbackGiuLai = taoCallback.apply(ngoai);
        String truong = danhSachTruong(callbackGiuLai);
        ngoai = null;
        for (int i = 0; i &lt; 6; i++) {
            System.gc();
            if (refYeu.get() == null) break;
            try { Thread.sleep(20); } catch (InterruptedException ignored) {}
        }
        System.out.printf("%-34s | fields=%-24s | outer bi GC? %s%n", nhan, truong, (refYeu.get() == null));
        Reference.reachabilityFence(callbackGiuLai);
    }

    public static void main(String[] args) {
        System.out.println("== 1. So sanh 'this' trong anonymous class va lambda ==");
        ThisVaRoRi obj = new ThisVaRoRi();
        obj.taoAnonymousSoSanhThis().run();
        obj.taoLambdaDungThis().run();

        System.out.println("&#92;n== 2. Giu tham chieu an toi doi tuong ngoai (nguy co ro ri 4 MB) ==");
        kiemTraThuHoi("Anonymous (khong dung outer)", ThisVaRoRi::taoAnonymousKhongDungOuter);
        kiemTraThuHoi("Anonymous Serializable (k/dung)", ThisVaRoRi::taoAnonymousSerializableKhongDungOuter);
        kiemTraThuHoi("Lambda    (khong dung outer)", ThisVaRoRi::taoLambdaKhongDungOuter);
        kiemTraThuHoi("Lambda    (co dung this)", ThisVaRoRi::taoLambdaDungThis);
        kiemTraThuHoi("Lambda    (tach bien String)", ThisVaRoRi::taoLambdaChiBatChuoi);
    }
}</code></pre>
<p>First, compile with <code>javac --release 17</code> on JDK 21.0.9 (same behavior as Java 8 and 11 — note PRO192 runs on JDK 8):</p>
<div class="out">== 1. So sanh 'this' trong anonymous class va lambda ==
Anonymous this.getClass() = ThisVaRoRi$1
Anonymous this.tenDichVu  = AnonymousShadow
Outer     ThisVaRoRi.this = OrderWorker
Lambda    this.getClass() = ThisVaRoRi
Lambda    this.tenDichVu  = OrderWorker

== 2. Giu tham chieu an toi doi tuong ngoai (nguy co ro ri 4 MB) ==
Anonymous (khong dung outer)       | fields=[ThisVaRoRi this$0]      | outer bi GC? false
Anonymous Serializable (k/dung)    | fields=[ThisVaRoRi this$0]      | outer bi GC? false
Lambda    (khong dung outer)       | fields=(khong co truong)        | outer bi GC? true
Lambda    (co dung this)           | fields=[ThisVaRoRi arg$1]       | outer bi GC? false
Lambda    (tach bien String)       | fields=[String arg$1]           | outer bi GC? true</div>
<p>Now compile the <strong>exact same source file</strong> with <code>javac --release 21</code> on JDK 21.0.9:</p>
<div class="out">== 1. So sanh 'this' trong anonymous class va lambda ==
Anonymous this.getClass() = ThisVaRoRi$1
Anonymous this.tenDichVu  = AnonymousShadow
Outer     ThisVaRoRi.this = OrderWorker
Lambda    this.getClass() = ThisVaRoRi
Lambda    this.tenDichVu  = OrderWorker

== 2. Giu tham chieu an toi doi tuong ngoai (nguy co ro ri 4 MB) ==
Anonymous (khong dung outer)       | fields=(khong co truong)        | outer bi GC? true
Anonymous Serializable (k/dung)    | fields=[ThisVaRoRi this$0]      | outer bi GC? false
Lambda    (khong dung outer)       | fields=(khong co truong)        | outer bi GC? true
Lambda    (co dung this)           | fields=[ThisVaRoRi arg$1]       | outer bi GC? false
Lambda    (tach bien String)       | fields=[String arg$1]           | outer bi GC? true</div>
<p>Look closely at those two outputs side by side:</p>
<ul>
<li><strong>JDK 8–17 vs. JDK 18+ (<code>javac</code> behavior, verified with <code>--release 17</code> vs. <code>--release 21</code> on JDK 21.0.9)</strong>: before JDK 18, <code>javac</code> unconditionally emitted <code>final ThisVaRoRi this$0</code> inside anonymous classes declared in an instance method, pinning the 4 MB outer object even when unused. Starting in JDK 18, <code>javac</code> omits unused <code>this$0</code> for non-<code>Serializable</code> anonymous classes — <strong>except <code>Serializable</code> anonymous classes</strong>, which still retain <code>this$0</code> (row 2 above: <code>fields=[ThisVaRoRi this$0] | outer bi GC? false</code>) to preserve serialization compatibility!</li>
<li><strong>The leak that STILL happens on JDK 21</strong>: row 4 (<code>Lambda (co dung this)</code>) only reads <code>this.tenDichVu</code> (an 11-character string), yet <code>javac</code> captures the <strong>entire <code>ThisVaRoRi</code> object</strong> into <code>arg$1</code>, preventing the 4 MB <code>boDemLon</code> from ever being collected as long as the callback lives! Row 5 shows the one-line production fix: copy <code>String ten = this.tenDichVu;</code> into a local variable <em>before</em> the lambda, so the lambda captures only <code>[String arg$1]</code> and the 4 MB outer object is collected immediately.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — casually referencing a field (or an instance method via <code>this::helper</code>) in a long-lived callback, scheduled task, or cache loader.</strong> Imagine a per-request or per-batch processor holding a large parsed payload or byte buffer that registers a completion callback <code>() -&gt; log.info("done " + this.jobId)</code> on a shared registry. Because it reads <code>this.jobId</code>, the hidden lambda keeps the entire processor alive in memory until the callback is deregistered — a classic heap leak you later hunt down in a heap dump (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">lesson 12.4</a>). Always pull the tiny scalar (<code>String id = this.jobId;</code>) into a local variable first.</p></div>

<h3>5. Checked exceptions inside lambdas: four real patterns and the sneaky-throw trap</h3>
<p>Every Java developer hits this wall in their first week using Streams: you try to call a method throwing <code>IOException</code> or <code>URISyntaxException</code> inside <code>.map(...)</code>, and <code>javac</code> refuses (<code>05b-checked-sai.java</code>):</p>
<pre><code class="language-java"><span class="tok-comment">// 05b-checked-sai.java — Function.apply(T) declares no checked exceptions</span>
import java.io.IOException;
import java.util.List;

class CheckedSai {
    static int docCong(String dong) throws IOException { return Integer.parseInt(dong); }
    public static void main(String[] args) {
        List&lt;String&gt; ds = List.of("8080", "9090");
        List&lt;Integer&gt; ports = ds.stream().map(CheckedSai::docCong).toList(); <span class="tok-comment">// COMPILE ERROR</span>
        System.out.println(ports);
    }
}</code></pre>
<div class="out">05b-checked-sai.java:12: error: incompatible thrown types IOException in functional expression
        List&lt;Integer&gt; ports = ds.stream().map(CheckedSai::docCong).toList();
                                              ^
1 error</div>
<p>Why? Under JLS §8.4.8.3, an overriding implementation of an interface method cannot declare checked exceptions broader than the interface method itself. None of the standard <code>java.util.function</code> interfaces (<code>Function</code>, <code>Consumer</code>, <code>Predicate</code>, <code>Supplier</code>) declare <code>throws Exception</code> — because if they did, <em>every</em> caller of <code>stream.map(...)</code> would be forced to write <code>try/catch</code> even when mapping <code>String::toUpperCase</code>! (By contrast, <code>Callable&lt;V&gt;.call() throws Exception</code> <em>does</em> declare it, which is why lambdas passed to <code>executor.submit(() -&gt; ...)</code> can throw checked exceptions directly.)</p>
<p>In real backend codebases, there are <strong>four patterns</strong> — and one dangerous trap — shown together in <code>05-checked-exception.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 05-checked-exception.java — 4 patterns for checked exceptions in lambdas + sneaky-throw trap</span>
import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.List;
import java.util.function.Function;

class CheckedTrongLambda {
    static int docCong(String dong) throws IOException {
        if (!dong.startsWith("port=")) throw new IOException("Thieu tien to port= o dong: " + dong);
        try { return Integer.parseInt(dong.substring(5).trim()); }
        catch (NumberFormatException e) { throw new IOException("So cong khong hop le: " + dong, e); }
    }

    @FunctionalInterface
    interface HamCoLoi&lt;T, R, E extends Exception&gt; { R apply(T t) throws E; }

    static &lt;T, R&gt; Function&lt;T, R&gt; bocIO(HamCoLoi&lt;T, R, IOException&gt; ham) {
        return t -&gt; {
            try { return ham.apply(t); }
            catch (IOException e) { throw new UncheckedIOException(e); } <span class="tok-comment">// preserves full cause!</span>
        };
    }

    sealed interface KetQua&lt;T&gt; permits ThanhCong, ThatBai {}
    record ThanhCong&lt;T&gt;(T giaTri) implements KetQua&lt;T&gt; {}
    record ThatBai&lt;T&gt;(String dauVao, Exception loi) implements KetQua&lt;T&gt; {}

    static &lt;T, R&gt; Function&lt;T, KetQua&lt;R&gt;&gt; thuAnToan(HamCoLoi&lt;T, R, Exception&gt; ham) {
        return t -&gt; {
            try { return new ThanhCong&lt;&gt;(ham.apply(t)); }
            catch (Exception e) { return new ThatBai&lt;&gt;(String.valueOf(t), e); }
        };
    }

    @SuppressWarnings("unchecked")
    static &lt;E extends Throwable&gt; RuntimeException nemLen(Throwable t) throws E {
        throw (E) t; <span class="tok-comment">// Type erasure erases E to Throwable -&gt; JVM throws checked exception undeclared!</span>
    }

    static &lt;T, R&gt; Function&lt;T, R&gt; sneaky(HamCoLoi&lt;T, R, Exception&gt; ham) {
        return t -&gt; {
            try { return ham.apply(t); }
            catch (Exception e) { throw nemLen(e); }
        };
    }

    public static void main(String[] args) {
        List&lt;String&gt; dauVao = List.of("port=8080", "sai-cu-phap", "port=9090");

        System.out.println("== Cach 1: try/catch tai cho + gia tri du phong ==");
        List&lt;Integer&gt; cach1 = dauVao.stream().map(dong -&gt; {
            try { return docCong(dong); } catch (IOException e) { return -1; }
        }).toList();
        System.out.println("ket qua: " + cach1);

        System.out.println("&#92;n== Cach 2: @FunctionalInterface + boc thanh UncheckedIOException ==");
        try {
            dauVao.stream().map(bocIO(CheckedTrongLambda::docCong)).toList();
        } catch (UncheckedIOException e) {
            System.out.println("bat duoc : " + e.getClass().getSimpleName()
                    + " | cause=" + e.getCause().getClass().getSimpleName()
                    + " | msg=" + e.getCause().getMessage());
        }

        System.out.println("&#92;n== Cach 3: Sealed KetQua (khong dung giua chung, gom ca loi) ==");
        List&lt;KetQua&lt;Integer&gt;&gt; ketQuaLo = dauVao.stream().map(thuAnToan(CheckedTrongLambda::docCong)).toList();
        for (KetQua&lt;Integer&gt; kq : ketQuaLo) {
            switch (kq) {
                case ThanhCong&lt;Integer&gt; ok -&gt; System.out.println("  OK  : port=" + ok.giaTri());
                case ThatBai&lt;Integer&gt; err  -&gt; System.out.println("  ERR : " + err.dauVao() + " -&gt; " + err.loi().getMessage());
            }
        }

        System.out.println("&#92;n== Cach 4 (BAY): Sneaky throw lam Checked Exception lot qua catch RuntimeException! ==");
        try {
            try {
                dauVao.stream().map(sneaky(CheckedTrongLambda::docCong)).toList();
            } catch (RuntimeException e) {
                System.out.println("catch (RuntimeException) bat duoc: " + e);
            }
        } catch (Exception e) {
            System.out.println("Lot khoi catch(RuntimeException)! Bat duoc o catch(Exception): "
                    + e.getClass().getName() + " -&gt; " + e.getMessage());
        }
    }
}</code></pre>
<div class="out">== Cach 1: try/catch tai cho + gia tri du phong ==
ket qua: [8080, -1, 9090]

== Cach 2: @FunctionalInterface + boc thanh UncheckedIOException ==
bat duoc : UncheckedIOException | cause=IOException | msg=Thieu tien to port= o dong: sai-cu-phap

== Cach 3: Sealed KetQua (khong dung giua chung, gom ca loi) ==
  OK  : port=8080
  ERR : sai-cu-phap -&gt; Thieu tien to port= o dong: sai-cu-phap
  OK  : port=9090

== Cach 4 (BAY): Sneaky throw lam Checked Exception lot qua catch RuntimeException! ==
Lot khoi catch(RuntimeException)! Bat duoc o catch(Exception): java.io.IOException -&gt; Thieu tien to port= o dong: sai-cu-phap</div>
<p>Choose deliberately among the first three — and know why teams restrict the fourth:</p>
<table>
<thead><tr><th>Pattern</th><th>Behavior on error</th><th>When to use</th></tr></thead>
<tbody>
<tr><td>1. Local <code>try/catch</code></td><td>Recovers with default / skips</td><td>Best when a meaningful fallback exists (never silently swallow without logging or returning a sentinel).</td></tr>
<tr><td>2. Throwing interface + <code>UncheckedIOException</code> / domain <code>RuntimeException</code></td><td>Fails fast, aborts the stream, preserves full <code>cause</code></td><td>Best default for fail-fast request processing (and works cleanly with <a href="/courses/spring-boot/learn?lessonSlug=sb-1-4-exception-java">Spring Boot's unchecked exception design</a> and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-1-exception-chuyen-sau">lesson 5.1</a>).</td></tr>
<tr><td>3. <code>sealed interface Result&lt;T&gt;</code></td><td>Continues processing all items, collects both successes and failures</td><td>Best for batch imports, CSV/file ingestion, or bulk API calls where 1 bad line out of 1,000 must not discard the other 999.</td></tr>
<tr><td>4. Sneaky throw (erasure trick / Lombok <code>@SneakyThrows</code>)</td><td>Throws raw checked exception undeclared</td><td><strong>Avoid in application/service layers</strong> — breaks callers' assumptions and hides checked failures from the compiler.</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — sneaky-throwing a checked exception silently breaks Spring <code>@Transactional</code> rollback!</strong> Because the JVM itself has no concept of checked vs. unchecked exceptions (checked exceptions are enforced only by <code>javac</code>), type erasure (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-1-generics-chuyen-sau">lesson 4.1</a>) lets <code>nemLen</code> throw a raw <code>IOException</code> out of a <code>Function</code>. Look at the output above: <code>catch (RuntimeException e)</code> <strong>did NOT catch it</strong>! In Spring, <code>@Transactional</code> rolls back by default only on <code>RuntimeException</code> and <code>Error</code> (not checked exceptions). If your service sneaky-throws an <code>IOException</code> without <code>rollbackFor = Exception.class</code>, the transaction can <strong>commit half-written database changes</strong> while the error flies out to the caller! Wrap it in <code>UncheckedIOException</code> or a domain <code>RuntimeException</code> instead.</p></div>

<h3>6. Security &amp; maintenance corner: <code>Serializable</code> lambdas, <code>altMetafactory</code> and hidden captured state</h3>
<p>Everyday analogy: serializing a lambda is like mailing a job instruction card to another server — except Java staples <strong>every captured variable</strong> straight onto the back of the card in plain fields. What if one of those captured variables is an API secret, or <code>this</code> pointing to a service full of credentials and connections?</p>
<p>By default, lambdas are <strong>not</strong> <code>Serializable</code>. If you force serialization via an intersection cast <code>(Function&lt;String, String&gt; &amp; Serializable)</code> (or implement a <code>Serializable</code> functional interface, as frameworks like Apache Spark or distributed task runners sometimes do), <code>javac</code> switches from <code>metafactory</code> to <code>altMetafactory</code> with <code>FLAG_SERIALIZABLE</code>, adds <code>writeReplace()</code> to the hidden class, and injects a private synthetic <code>$deserializeLambda$(SerializedLambda)</code> method into your enclosing class:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>writeReplace()</code> runs during serialization</div><div class="lz-nsub">Instead of serializing the hidden class (which has a random hex name), Java replaces it with a <code>java.lang.invoke.SerializedLambda</code> containing class name, method name (<code>lambda$main$fc2e7d6f$1</code>), signature, and <code>Object[] capturedArgs</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bytes travel over network / disk / cache</div><div class="lz-nsub">All captured values sit inside <code>capturedArgs</code> in the serialized stream — including any secret string or <code>this</code> graph accidentally captured.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>SerializedLambda.readResolve()</code> looks up the capturing class</div><div class="lz-nsub">On the receiving JVM, it reflectively invokes <code>$deserializeLambda$(SerializedLambda)</code> on the original class.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Exact metadata check &amp; re-link</div><div class="lz-nsub"><code>$deserializeLambda$</code> checks exact <code>implMethodName</code>, signature, and interface; if someone refactored or reordered lambdas in a new deploy, it throws <code>IllegalArgumentException: Invalid lambda deserialization</code>.</div></div></div>
</div>

<p>See it live in <code>06-serializable-lambda.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 06-serializable-lambda.java — Inspect SerializedLambda metadata and captured secrets</span>
import java.io.*;
import java.lang.invoke.SerializedLambda;
import java.lang.reflect.Method;
import java.util.function.Function;

class SerializableLambdaDemo {
    public static void main(String[] args) throws Exception {
        String biMatApi = "sk-live-secret-999";
        Function&lt;String, String&gt; quyTac =
                (Function&lt;String, String&gt; &amp; Serializable) ten -&gt; ten + "|token=" + biMatApi;

        Method writeReplace = quyTac.getClass().getDeclaredMethod("writeReplace");
        writeReplace.setAccessible(true);
        SerializedLambda sl = (SerializedLambda) writeReplace.invoke(quyTac);

        System.out.println("== Ben trong SerializedLambda ==");
        System.out.println("capturingClass          = " + sl.getCapturingClass());
        System.out.println("functionalInterface     = " + sl.getFunctionalInterfaceClass() + "." + sl.getFunctionalInterfaceMethodName());
        System.out.println("implMethodName          = " + sl.getImplMethodName());
        System.out.println("capturedArgCount        = " + sl.getCapturedArgCount());
        System.out.println("capturedArg(0)          = " + sl.getCapturedArg(0));

        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        try (ObjectOutputStream oos = new ObjectOutputStream(bos)) { oos.writeObject(quyTac); }
        byte[] bytes = bos.toByteArray();
        System.out.println("so byte sau serialize   = " + bytes.length);

        try (ObjectInputStream ois = new ObjectInputStream(new ByteArrayInputStream(bytes))) {
            @SuppressWarnings("unchecked")
            Function&lt;String, String&gt; phucHoi = (Function&lt;String, String&gt;) ois.readObject();
            System.out.println("chay lai sau deserialize= " + phucHoi.apply("client-A"));
        }
    }
}</code></pre>
<div class="out">== Ben trong SerializedLambda ==
capturingClass          = SerializableLambdaDemo
functionalInterface     = java/util/function/Function.apply
implMethodName          = lambda$main$fc2e7d6f$1
capturedArgCount        = 1
capturedArg(0)          = sk-live-secret-999
so byte sau serialize   = 701
chay lai sau deserialize= client-A|token=sk-live-secret-999</div>
<p>Three lessons for security and production stability: (1) <code>capturedArg(0)</code> carries <code>sk-live-secret-999</code> right inside the 701-byte payload — if a lambda is serialized to Redis, Kafka, or an HTTP session, any captured secret or <code>this</code> object leaks with it; (2) changing the lambda order or signature between deploys breaks rolling upgrades because <code>implMethodName</code> no longer matches; and (3) Java deserialization is a classic attack surface (see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">lesson 5.2</a> for gadget chains and <code>ObjectInputFilter</code>, JEP 290/415) — never deserialize lambdas from untrusted clients. When you genuinely need serializable behavior, use a named <code>static</code> class or an enum strategy with explicit fields instead.</p>

<h3>7. Comparing with Node.js / JavaScript closures</h3>
<p>If you come from Node.js / Express, Java lambdas feel familiar at first glance — both pass functions as values — yet two runtime details work completely differently. In JavaScript, when a closure captures a local variable, V8 promotes that variable off the stack into a <strong>mutable heap-allocated lexical environment</strong>, so <code>let count = 0; const inc = () =&gt; ++count;</code> mutates the shared slot directly. In Java, as we saw in section 2, local variables stay strictly on the <strong>stack frame</strong> and disappear as soon as the method returns — so copying the variable's value into <code>arg$i</code> (and requiring <code>effectively final</code> so the stack variable and its copy never silently diverge) is mandatory <strong>even in single-threaded Java code</strong>; multithreading (executors, parallel streams) simply makes forbidding unsynchronized mutable local capture an extra safety win on top. On the flip side, Java's lambda <code>this</code> works just like a JavaScript <strong>arrow function</strong> <code>() =&gt; {}</code> (lexical <code>this</code> inherited from the enclosing scope), whereas a Java anonymous class is closer to a JS <code>function() {}</code> that gets its own <code>this</code>.</p>

<h3>8. How production teams handle lambdas</h3>
<ul>
<li><strong>Extract long lambdas into named private methods</strong>: when a lambda inside a Stream or <code>CompletableFuture</code> exceeds ~3–5 lines, extract a method and pass <code>this::processOrder</code> (or a <code>static</code> helper <code>OrderMapper::toDto</code>). Stack traces in Sentry/Kibana will show a real method name instead of a synthetic <code>lambda$...</code> frame, and a <code>static</code> method reference avoids capturing <code>this</code>!</li>
<li><strong>Watch <code>this</code> capture in long-lived registrations</strong>: during PR reviews of event listeners, scheduled jobs, cache loaders, and <code>Cleaner</code> actions (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">lesson 1.4</a> — a <code>Cleaner</code> action that captures <code>this</code> prevents the object from <em>ever</em> being cleaned!), always verify the lambda captures only the minimal state it needs.</li>
<li><strong>Use <code>var</code> in lambda parameters (JEP 323, JDK 11) only when attaching annotations</strong>: <code>(@Nonnull var key, @Nonnull var val) -&gt; ...</code> lets you keep type inference while annotating parameters for static analyzers or nullness checkers (note: all parameters must use <code>var</code> or none).</li>
<li><strong>Keep checked-exception wrapping consistent</strong>: teams define one small shared utility (<code>ThrowingFunction</code> + <code>UncheckedIOException</code> or domain exception) or a <code>Result&lt;T&gt;</code> record for batch pipelines, and ban <code>@SneakyThrows</code> on <code>@Transactional</code> service methods.</li>
<li><strong>Never serialize lambdas in caches or RPC</strong>: in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-1-ctcache-de-bai">CTCache</a> and Redis-backed Spring services, store plain data records, never serialized lambdas.</li>
</ul>
<p>To make the first two practices concrete and verifiable (this is a reproducible local diagnostic scenario — not a fabricated company incident — you can run yourself with <code>java 07-tinh-huong-thuc-te.java</code>), inspect both a real <code>lambda$...</code> stack trace and a <code>Cleaner</code> retention test holding 10 × 2 MB = 20 MB:</p>
<pre><code class="language-java"><span class="tok-comment">// 07-tinh-huong-thuc-te.java — Reproducible diagnostic scenario: lambda$ stack trace &amp; Cleaner 'this' retention</span>
import java.lang.ref.Cleaner;
import java.lang.ref.WeakReference;
import java.lang.reflect.Field;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

class TinhHuongThucTe {
    private static final Cleaner CLEANER = Cleaner.create();

    <span class="tok-comment">// Scenario 1: Inline lambda vs. named static method in stack traces</span>
    static void xuLyLoBangLambda(List&lt;String&gt; ds) {
        ds.stream().map(s -&gt; {
            if (s.isBlank()) throw new IllegalArgumentException("Rong o ban ghi");
            return Integer.parseInt(s);
        }).toList();
    }

    static int phanTichSo(String s) {
        if (s.isBlank()) throw new IllegalArgumentException("Rong o ban ghi");
        return Integer.parseInt(s);
    }

    static void xuLyLoBangHamCoTen(List&lt;String&gt; ds) {
        ds.stream().map(TinhHuongThucTe::phanTichSo).toList();
    }

    static void inHaiKhungDau(String nhan, Runnable tacVu) {
        try { tacVu.run(); }
        catch (RuntimeException e) {
            System.out.println(nhan + ": " + e);
            StackTraceElement[] st = e.getStackTrace();
            for (int i = 0; i &lt; Math.min(2, st.length); i++) System.out.println("    at " + st[i]);
        }
    }

    <span class="tok-comment">// Scenario 2: Cleaner action capturing 'this' pins 10 x 2 MB = 20 MB in RAM</span>
    static class PhienTaiLieu {
        final String ma;
        final byte[] boDem = new byte[2 * 1024 * 1024]; <span class="tok-comment">// 2 MB</span>
        PhienTaiLieu(String ma) { this.ma = ma; }

        Runnable taoHanhDongSai(AtomicInteger demDaDon) {
            <span class="tok-comment">// BUG: reads this.ma inside lambda -&gt; captures full PhienTaiLieu (arg$1)!</span>
            return () -&gt; { if (this.ma != null) demDaDon.incrementAndGet(); };
        }

        Runnable taoHanhDongDung(AtomicInteger demDaDon) {
            <span class="tok-comment">// FIX: extract String maRieng locally -&gt; does NOT capture 'this'</span>
            String maRieng = this.ma;
            return () -&gt; { if (maRieng != null) demDaDon.incrementAndGet(); };
        }
    }

    static String moTaTruong(Object o) {
        Field[] fs = o.getClass().getDeclaredFields();
        return Arrays.stream(fs).map(f -&gt; f.getType().getSimpleName() + " " + f.getName()).toList().toString();
    }

    static void chayKichBanCleaner(String nhan, boolean batThis) throws InterruptedException {
        final int SO_PHIEN = 10;
        AtomicInteger demDaDon = new AtomicInteger();
        List&lt;WeakReference&lt;PhienTaiLieu&gt;&gt; refs = new ArrayList&lt;&gt;();
        String truongMau = "";
        for (int i = 0; i &lt; SO_PHIEN; i++) {
            PhienTaiLieu p = new PhienTaiLieu("doc-" + i);
            Runnable action = batThis ? p.taoHanhDongSai(demDaDon) : p.taoHanhDongDung(demDaDon);
            if (i == 0) truongMau = action.getClass().getName().replaceAll("/0x[0-9a-f]+", "/0x...") + " fields=" + moTaTruong(action);
            CLEANER.register(p, action);
            refs.add(new WeakReference&lt;&gt;(p));
        }
        for (int r = 0; r &lt; 8; r++) { System.gc(); Thread.sleep(25); if (demDaDon.get() == SO_PHIEN) break; }
        long conSong = refs.stream().filter(w -&gt; w.get() != null).count();
        System.out.printf("%-22s | %s%n", nhan, truongMau);
        System.out.printf("  -&gt; da don: %2d/%d | con ghim trong RAM: %2d doi tuong (~%2d MB)%n",
                demDaDon.get(), SO_PHIEN, conSong, conSong * 2);
    }

    public static void main(String[] args) throws InterruptedException {
        System.out.println("== Kich ban 1: Doc stack trace lambda$ vs ham co ten ==");
        List&lt;String&gt; dauVao = List.of("100", "   ");
        inHaiKhungDau("Inline lambda", () -&gt; xuLyLoBangLambda(dauVao));
        inHaiKhungDau("Method ref   ", () -&gt; xuLyLoBangHamCoTen(dauVao));

        System.out.println("&#92;n== Kich ban 2: Cleaner action bat 'this' (10 phien x 2 MB = 20 MB) ==");
        chayKichBanCleaner("SAI (bat this.ma)", true);
        chayKichBanCleaner("DUNG (tach maRieng)", false);
    }
}</code></pre>
<div class="out">== Kich ban 1: Doc stack trace lambda$ vs ham co ten ==
Inline lambda: java.lang.IllegalArgumentException: Rong o ban ghi
    at TinhHuongThucTe.lambda$xuLyLoBangLambda$0(07-tinh-huong-thuc-te.java:15)
    at java.base/java.util.stream.ReferencePipeline$3$1.accept(ReferencePipeline.java:197)
Method ref   : java.lang.IllegalArgumentException: Rong o ban ghi
    at TinhHuongThucTe.phanTichSo(07-tinh-huong-thuc-te.java:21)
    at java.base/java.util.stream.ReferencePipeline$3$1.accept(ReferencePipeline.java:197)

== Kich ban 2: Cleaner action bat 'this' (10 phien x 2 MB = 20 MB) ==
SAI (bat this.ma)      | TinhHuongThucTe$PhienTaiLieu$$Lambda/0x... fields=[PhienTaiLieu arg$1, AtomicInteger arg$2]
  -&gt; da don:  0/10 | con ghim trong RAM: 10 doi tuong (~20 MB)
DUNG (tach maRieng)    | TinhHuongThucTe$PhienTaiLieu$$Lambda/0x... fields=[String arg$1, AtomicInteger arg$2]
  -&gt; da don: 10/10 | con ghim trong RAM:  0 doi tuong (~ 0 MB)</div>
<p>How to read those diagnostics during an incident: (1) in a stack trace, <code>lambda$xuLyLoBangLambda$0(file:15)</code> always tells you the enclosing method (<code>xuLyLoBangLambda</code>), the 0-based lambda index inside that method, and the exact line number — while extracting <code>phanTichSo</code> puts the business operation directly in the top frame; (2) in a heap dump (Eclipse MAT <em>Path to GC Roots</em>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">lesson 12.4</a>), when you see a <code>CleanerImpl</code> or listener table holding <code>...$$Lambda/0x...</code> with <code>arg$1</code> pointing to <code>PhienTaiLieu</code>, you immediately know a lambda captured <code>this</code> — pulling <code>String maRieng = this.ma;</code> out of the lambda flips the result from <code>0/10</code> cleaned (~20 MB stuck) to <code>10/10</code> cleaned (~0 MB retained).</p>
<div class="note-ct"><strong>Connection to CTCache &amp; Chapter 6:</strong> in the next lesson (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">lesson 6.2</a>) and Chapter 6's lab milestone, you will pass lambdas and method references into Stream pipelines and custom <code>Collector</code>s to compute live cache statistics (hit ratio, top-K keys, memory buckets). Knowing which lambdas are stateless vs. capturing keeps hot stats pipelines allocation-light and free of hidden <code>this</code> leaks.</div>

<h3>9. What interviewers will ask</h3>
<ol>
<li><strong>(Fresher) "Why does a stateless lambda reuse one object while a capturing lambda creates a new object each time — and what if the lambda reads a <code>static</code> field?"</strong><br>
<em>Model answer:</em> A stateless lambda holds no per-call data, so <code>LambdaMetafactory</code> binds a <code>ConstantCallSite</code> to one cached instance of the generated hidden class. A capturing lambda must pack captured local variables or <code>this</code> into <code>private final arg$1..arg$K</code> fields, so each evaluation allocates a new object. Reading a <code>static</code> (or <code>static final</code>) field does <em>not</em> require capturing because the desugared method reads it directly with <code>getstatic</code> — so it stays a reused singleton.<br>
<em>"Why" follow-up:</em> "Then is it safe to compare two stateless lambdas with <code>==</code> or lock on one with <code>synchronized</code>?" → <strong>No!</strong> JLS §15.27.4 and <code>LambdaMetafactory</code> explicitly leave lambda identity unspecified; relying on <code>==</code> or locking on a lambda is a bug.<br>
<em>Common mistake:</em> Saying "any lambda that reads any variable outside its parentheses is capturing and allocates every time" (forgetting that <code>static</code> fields are not captured).</li>

<li><strong>(1–2 years) "Are <code>() -&gt; user.getName()</code> and <code>user::getName</code> 100% identical at run time?"</strong><br>
<em>Model answer:</em> No. For the bound method reference <code>user::getName</code>, <code>javac</code> evaluates <code>user</code> <strong>eagerly at creation time</strong> and emits <code>Objects.requireNonNull(user)</code> right before <code>invokedynamic</code>. If <code>user</code> is <code>null</code>, <code>user::getName</code> throws <code>NullPointerException</code> immediately when the <code>Supplier</code> is constructed, whereas <code>() -&gt; user.getName()</code> only throws if <code>.get()</code> is called. Also, if the expression is mutable (e.g., <code>holder.get()::getName</code>), the method reference snapshots the object once at creation, whereas the lambda re-evaluates it on every call.<br>
<em>"Why" follow-up:</em> "Does EVERY method reference avoid generating a synthetic <code>lambda$...</code> method in the class file?" → Usually yes (for <code>String::length</code>, <code>javac</code> passes a direct <code>REF_invokeVirtual String.length</code> handle to <code>LambdaMetafactory</code>), but <strong>not always</strong>: <code>javac</code> still emits a synthetic <code>lambda$</code> helper for array constructors (<code>String[]::new</code> needs <code>anewarray</code>), varargs adaptation (e.g. <code>BiFunction&lt;String, String, String&gt; = String::formatted</code>), <code>super::method</code>, or intersection-type receivers.<br>
<em>Common mistake:</em> Answering "method references are purely syntactic sugar with zero behavioral difference".</li>

<li><strong>(1–2 years) "Why can't you pass a method throwing <code>IOException</code> directly to <code>Stream.map()</code>, and how do you solve it in production?"</strong><br>
<em>Model answer:</em> <code>Stream.map()</code> takes <code>Function&lt;T, R&gt;</code>, whose <code>apply(T)</code> does not declare any checked exceptions; overriding/implementing methods cannot throw broader checked exceptions (JLS §8.4.8.3). In production: (a) handle locally with a fallback if recovery makes sense; (b) use a small <code>ThrowingFunction</code> wrapper that wraps into <code>UncheckedIOException</code> or a domain <code>RuntimeException</code> while keeping the original <code>cause</code>; or (c) for batch pipelines where one failure shouldn't abort the batch, map into a <code>sealed interface Result&lt;T&gt;</code>.<br>
<em>"Why" follow-up:</em> "Why not just use Lombok <code>@SneakyThrows</code> everywhere?" → Because sneaky throws exploit generic type erasure to throw a raw checked exception undeclared: <code>catch (RuntimeException)</code> misses it, and Spring's default <code>@Transactional</code> only rolls back on unchecked exceptions/<code>Error</code>.<br>
<em>Common mistake:</em> Catching <code>IOException</code> inside the lambda, calling <code>e.printStackTrace()</code>, and returning <code>null</code> (silent data corruption and downstream NPEs).</li>

<li><strong>(3–4 years) "Walk through the exact lifecycle of a lambda from <code>javac</code> to JVM execution — and is a lambda faster or slower than an anonymous class?"</strong><br>
<em>Model answer:</em> At compile time, <code>javac</code> desugars the lambda body into a synthetic method in the defining class (<code>private static</code> if it does not use <code>this</code>, with captured locals prepended; <code>private</code> instance method if it uses <code>this</code>), replaces the expression with an <code>invokedynamic</code> instruction, and records a <code>BootstrapMethods</code> entry pointing to <code>LambdaMetafactory.metafactory</code> (or <code>altMetafactory</code> for <code>Serializable</code>/markers/bridges). On first execution (Linkage), the JVM invokes <code>metafactory</code>, which uses <code>InnerClassLambdaMetafactory</code> to generate a JEP 371 hidden class as a nestmate (JEP 181) and returns a <code>CallSite</code>. At Capture, stateless sites return a cached singleton and capturing sites instantiate the hidden class with <code>arg$1..arg$K</code>. At Invocation, the hidden class casts erased arguments and calls the desugared method directly. On speed: <strong>cold startup</strong> has a one-time linkage cost per call site (spinning the <code>$$Lambda</code> hidden class, qualitatively a few ms to tens of ms across startup; inspectable with <code>-Xlog:class+load</code> and reduced by CDS/AppCDS lambda proxy archiving), whereas <strong>after warmup</strong> C2 JIT inlines both lambdas and anonymous classes to nearly identical throughput (with stateless lambdas saving repeated allocations).<br>
<em>"Why" follow-up:</em> "Why didn't Java 8 just compile lambdas into anonymous classes?" → Generating <code>.class</code> files at compile time bloats JARs, still incurs classloader disk I/O and verification on first use, and permanently freezes the translation strategy inside bytecode; <code>invokedynamic</code> defers class creation until first use and lets newer JDKs upgrade the strategy (e.g., migrating to JEP 371 hidden classes in Java 15 and CDS/AppCDS lambda archiving via <code>LambdaProxyClassArchive</code>) without recompiling existing bytecode.<br>
<em>Common mistake:</em> Claiming "lambdas are always faster even on cold start" (ignoring first-hit linkage cost) or "the JVM writes a real <code>.class</code> file on disk for every lambda".</li>

<li><strong>(3–4 years) "Can a lambda cause a memory leak of its enclosing object? How does that compare to an anonymous class in Java 8/17 vs. Java 21?"</strong><br>
<em>Model answer:</em> Yes. Any lambda that references <code>this</code> or any instance field/method of its enclosing class captures <code>this</code> into a <code>private final Outer arg$1</code> field of its hidden class. If that lambda is registered in a long-lived cache, event bus, scheduler, or <code>Cleaner</code>, the entire outer object (and everything it holds) cannot be GC'd. In Java 8–17, <code>javac</code> <em>always</em> emitted <code>this$0</code> on an anonymous class inside an instance method even when unused, whereas a non-capturing lambda did not. Since JDK 18, <code>javac</code> omits unused <code>this$0</code> for non-<code>Serializable</code> anonymous classes (verified with <code>javac --release 17</code> vs. <code>--release 21</code> on JDK 21.0.9), <strong>except <code>Serializable</code> anonymous classes</strong>, which still keep <code>this$0</code>. And in <em>both</em> lambdas and anonymous classes, touching even one instance field captures the whole outer object — extract just the needed scalar into a local variable before creating the lambda.<br>
<em>"Why" follow-up:</em> "How would you verify in production that a lambda is pinning an outer object?" → Take a heap dump (<code>jcmd &lt;pid&gt; GC.heap_dump</code>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">lesson 12.4</a>), find the retained outer class in Eclipse MAT's Path to GC Roots, and look for a <code>$$Lambda</code> holder whose <code>arg$1</code> field points to the leaked instance.<br>
<em>Common mistake:</em> Saying "lambda never leaks <code>this</code> because it compiles to a static method" or claiming "JDK 18+ drops <code>this$0</code> for <em>all</em> anonymous classes" (forgetting <code>Serializable</code> anonymous classes).</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Compile and run <code>01-lambda-bytecode.java</code> with <code>-Djdk.invoke.LambdaMetafactory.dumpProxyClassFiles</code>. Add a fifth lambda that captures <strong>two</strong> local variables (<code>int a</code> and <code>String b</code>), re-run, and inspect the dumped hidden class with <code>javap -c -p</code> to verify the generated fields <code>arg$1</code> and <code>arg$2</code>.</li>
<li>In <code>02-bat-bien-va-tai-dung.java</code>, add a method returning a lambda that reads <code>this.heSoInstance</code> vs. a version that extracts <code>int h = this.heSoInstance;</code> first. Verify with <code>inTruong(...)</code> that the first captures <code>BatBienVaTaiDung arg$1</code> while the second captures only <code>int arg$1</code>.</li>
<li>In <code>03-bon-loai-method-ref.java</code>, add an unbound method reference <code>String::concat</code> assigned to <code>BiFunction&lt;String, String, String&gt;</code>, compile, and run <code>javap -c -p -v</code> to verify that <code>BootstrapMethods</code> points directly to <code>REF_invokeVirtual java/lang/String.concat</code> with no synthetic <code>lambda$</code> method.</li>
<li>Extend <code>05-checked-exception.java</code> with a helper <code>bocRuntime</code> that wraps any checked <code>Exception</code> into <code>IllegalStateException(e)</code> and test it on a <code>List&lt;String&gt;</code> containing an invalid port — confirm that <code>catch (RuntimeException e)</code> catches it and <code>e.getCause()</code> is <code>IOException</code>.</li>
</ol>
<p><strong>Done when:</strong> you see <code>arg$1</code> and <code>arg$2</code> in the dumped hidden class, <code>inTruong</code> prints <code>fields=[int arg$1]</code> after extracting the field, <code>javap</code> shows direct <code>REF_invokeVirtual java/lang/String.concat</code>, and <code>bocRuntime</code> preserves <code>IOException</code> as <code>getCause()</code> inside <code>catch (RuntimeException)</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">invokedynamic</span><span class="v">JVM bytecode instruction that defers linking a call site until first execution via a bootstrap method.</span></div>
<div class="kv"><span class="k">LambdaMetafactory</span><span class="v">Standard JDK bootstrap class (<code>metafactory</code> / <code>altMetafactory</code>) that turns a lambda's <code>MethodHandle</code> into a <code>CallSite</code> producing functional-interface objects.</span></div>
<div class="kv"><span class="k">Desugared method</span><span class="v">Private synthetic method (<code>lambda$...</code>) generated by <code>javac</code> inside the enclosing class to hold a lambda's body.</span></div>
<div class="kv"><span class="k">Hidden class (JEP 371)</span><span class="v">Dynamically defined class (name ends with <code>/0x...</code>, <code>isHidden() == true</code>) that cannot be discovered by name and can be GC-unloaded independently.</span></div>
<div class="kv"><span class="k">Capturing vs. stateless lambda</span><span class="v">A stateless lambda captures no outer locals or <code>this</code> and reuses one singleton; a capturing lambda allocates a new object with <code>arg$i</code> fields per evaluation.</span></div>
<div class="kv"><span class="k">Bound method reference</span><span class="v"><code>expr::instanceMethod</code> — evaluates <code>expr</code> eagerly at creation time with a compiler-inserted <code>Objects.requireNonNull</code> check.</span></div>
<div class="kv"><span class="k">Lexical <code>this</code></span><span class="v">Inside a lambda, <code>this</code> refers to the enclosing class instance (not the lambda itself), and local variables cannot be shadowed.</span></div>
<div class="kv"><span class="k">SerializedLambda</span><span class="v">Portable serialized form produced by <code>writeReplace()</code> for <code>Serializable</code> lambdas, carrying method metadata and <code>capturedArgs</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><code>javac</code> never emits <code>Outer$1.class</code> for a lambda: it desugars the body into a private synthetic method (<code>static</code> unless <code>this</code> is used) and emits an <code>invokedynamic</code> linked to <code>LambdaMetafactory</code>, which spins a JEP 371 hidden class on first run.</li>
<li>Stateless lambdas — including lambdas that read <code>static</code> fields — reuse a single cached object, whereas capturing lambdas allocate a new hidden-class instance per evaluation (16 bytes each for one <code>int</code> under Compressed OOPs); never rely on <code>==</code> or <code>synchronized</code> on lambdas.</li>
<li>Most method references bind directly to a <code>MethodHandle</code> without a synthetic <code>lambda$...</code> helper (exceptions include array constructors like <code>String[]::new</code>, varargs adaptation like <code>BiFunction&lt;String, String, String&gt; = String::formatted</code>, <code>super::m</code>, and intersection-type receivers); bound references (<code>expr::m</code>) evaluate <code>expr</code> eagerly and insert <code>Objects.requireNonNull</code> at creation time.</li>
<li>A lambda has lexical <code>this</code> and cannot shadow locals; referencing even one instance field inside a long-lived lambda captures the entire outer object in <code>arg$1</code> — extract the needed scalar to a local variable first to avoid memory leaks.</li>
<li>Handle checked exceptions in lambdas via local recovery, a <code>ThrowingFunction</code> + <code>UncheckedIOException</code>/domain wrapper, or a Java 21 <code>sealed</code> Result type — avoid sneaky throws in transactional services because they bypass <code>catch (RuntimeException)</code> and default Spring rollback.</li>
<li>Avoid <code>Serializable</code> lambdas in caches, queues, and RPC: <code>SerializedLambda</code> exposes captured secrets/state and breaks easily when code is refactored.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/LambdaMetafactory.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Java 21 Javadoc — LambdaMetafactory</span><span class="lc-sub">Official specification of metafactory, altMetafactory, Linkage/Capture/Invocation phases, flags, and the identity warning.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java Language Specification 21 — Chapter 15 (§15.13 &amp; §15.27)</span><span class="lc-sub">Authoritative rules for method reference evaluation order, null receiver checks, effectively final capture, and lambda scoping.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">JVM Specification 21 — Chapter 6 (invokedynamic)</span><span class="lc-sub">How the JVM resolves a dynamic call site, invokes its bootstrap method once, and caches the returned CallSite.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/181" target="_blank" rel="noopener">
  <span class="lc-ico">🧬</span>
  <span class="lc-body"><span class="lc-title">JEP 181 — Nest-Based Access Control</span><span class="lc-sub">Why hidden lambda classes can directly invoke private methods of their enclosing class without synthetic bridge accessors.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.1 · Lambda từ bên trong</span>
<h2>Lambda không phải "cú pháp viết tắt của lớp ẩn danh": soi <code>invokedynamic</code>, <code>LambdaMetafactory</code>, hidden class, bẫy null của method reference, rò rỉ <code>this</code> và checked exception</h2>
<p class="lead">Lập trình viên Java nào cũng gõ <code>x -&gt; x.trim()</code> và <code>String::length</code> hằng ngày. Nhưng ở vòng phỏng vấn Java backend 3–4 năm kinh nghiệm — và khi bạn phải đi tìm một lỗi rò rỉ bộ nhớ kín đáo hay một giao dịch CSDL tự dưng commit giữa chừng trên production — chỉ biết viết cú pháp là chưa đủ. Bạn cần thấy tận mắt <strong><code>javac</code> thật sự sinh ra thứ gì</strong> (một phương thức tách thân cộng một lệnh <code>invokedynamic</code>, không bao giờ đẻ ra tệp <code>$1.class</code>), <strong><code>LambdaMetafactory</code> tạo ra hidden class (lớp ẩn) lúc chạy ra sao</strong>, <strong>vì sao lambda không bắt biến dùng lại đúng một đối tượng còn lambda có bắt biến cấp phát mới mỗi lần</strong>, <strong>vì sao đổi <code>() -&gt; obj.m()</code> thành <code>obj::m</code> có thể làm <code>NullPointerException</code> nổ sớm hơn</strong>, <strong>chỉ một lần đọc <code>this.field</code> trong callback cũng đủ ghim cả đối tượng nhiều megabyte trong RAM</strong>, và <strong>vì sao trò "sneaky throw" ném lén checked exception trong lambda có thể âm thầm phá hỏng <code>@Transactional</code> của Spring</strong>. Mọi khẳng định trong bài đều được kiểm chứng trên JDK 21 bằng chương trình chạy thật, <code>javap -c -p -v</code>, bytecode của lớp ẩn xuất ra đĩa, và mã nguồn JDK 21 thật từ <code>LambdaMetafactory.java</code>.</p>

<h3>Học xong bạn làm được gì</h3>
<ul>
<li>Đọc được <code>javap -c -p -v</code> cho lambda: lần ra phương thức tách thân <code>lambda$...</code> (<code>static</code> hay instance), lệnh <code>invokedynamic</code>, bảng <code>BootstrapMethods</code>, và tự xuất lớp ẩn do JVM sinh lúc chạy bằng cờ <code>-Djdk.invoke.LambdaMetafactory.dumpProxyClassFiles</code>.</li>
<li>Giải thích mạch lạc ba pha trong mã nguồn JDK 21 <code>LambdaMetafactory.java</code> (Linkage — liên kết, Capture — bắt biến, Invocation — gọi hàm) và chứng minh khi nào lambda dùng lại một đối tượng duy nhất, khi nào cấp phát mới — kể cả lý do đọc trường <code>static</code> <em>không</em> bị tính là bắt biến.</li>
<li>Phân biệt bốn loại method reference (tham chiếu phương thức) trong bytecode, nhận ra lúc nào <code>javac</code> không cần sinh hàm phụ và lúc nào bắt buộc sinh (ví dụ <code>String[]::new</code>), và tránh hai cái bẫy tính sớm (eager evaluation) / kiểm null sớm của bound method reference.</li>
<li>So sánh <code>this</code>, phạm vi từ vựng (lexical scope) và việc giữ tham chiếu đối tượng ngoài giữa lambda với lớp ẩn danh — kể cả thay đổi giữa <code>--release 17</code> và <code>--release 21</code> với trường ẩn <code>this$0</code> — và biết cách sửa rò rỉ bộ nhớ do bắt nhầm <code>this</code>.</li>
<li>Chọn đúng trong bốn mẫu xử lý checked exception (ngoại lệ bắt buộc khai báo) bên trong lambda, và giải thích vì sao sneaky throw lọt qua <code>catch (RuntimeException)</code> và làm vỡ cơ chế rollback mặc định của Spring.</li>
<li>Soi <code>LambdaMetafactory.altMetafactory</code> cùng <code>SerializedLambda</code> để thấy vì sao lambda <code>Serializable</code> dễ làm lộ trạng thái bí mật bị bắt kèm và rất giòn gãy khi refactor mã.</li>
</ul>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/spring-boot/learn?lessonSlug=sb-1-3-generics-lambda">Spring Boot — 1.3 Generics, interface hàm và lambda</a> và <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs1-on">PRO192 — CS.1 bài tập generics &amp; lambda</a>: các functional interface (giao diện hàm) chuẩn (<code>Function</code>, <code>Predicate</code>, <code>Supplier</code>, <code>Consumer</code>), cú pháp viết lambda và method reference cơ bản, quy tắc biến cục bộ phải <code>effectively final</code> (thực chất bất biến), và ý tổng quan rằng lambda biên dịch thành <code>invokedynamic</code> thay vì lớp ẩn danh. Bài này <strong>không giảng lại</strong> các ý nền hay ví dụ ở đó; ta mổ thẳng tệp <code>.class</code>, đọc mã nguồn <code>LambdaMetafactory.java</code> của JDK 21, xuất lớp ẩn JVM sinh trong RAM, và thử nghiệm tận tay mọi tình huống bẫy.</p></div>

<h3>0. Chuẩn bị và chuỗi lệnh chạy thử từng bước</h3>
<p>Bạn chỉ cần JDK 21 (<code>java -version</code> in ra 21). Tạo một thư mục trống, lưu các tệp demo dưới đây theo đúng tên tệp rồi chạy lần lượt. Các tệp bắt đầu bằng chữ số khai báo lớp không có <code>public</code> để chạy tệp đơn (<code>java TenTep.java</code>, JEP 330) không báo lỗi lệch tên lớp; các tệp cần soi bằng <code>javap</code> thì biên dịch vào <code>build/</code> trước:</p>
<pre><code class="language-bash">mkdir -p build build17 build21
javac -d build 01-lambda-bytecode.java
java -Djdk.invoke.LambdaMetafactory.dumpProxyClassFiles -cp build LambdaBytecode
java -Xlog:class+load -cp build LambdaBytecode                          <span class="tok-comment"># mục 1: xem các lớp ẩn $$Lambda được nạp</span>
javap -c -p -v -cp build LambdaBytecode                                 <span class="tok-comment"># mục 1: invokedynamic và BootstrapMethods</span>
javap -c -p DUMP_LAMBDA_PROXY_CLASS_FILES/LambdaBytecode*.class         <span class="tok-comment"># mục 1: soi các hidden class sinh lúc chạy</span>
java 02-bat-bien-va-tai-dung.java                                       <span class="tok-comment"># mục 2: dùng lại singleton hay cấp phát mới</span>
java -Xms128m -Xmx128m 02b-do-cap-phat.java                             <span class="tok-comment"># mục 2: đo 500.000 lambda lưu trong mảng</span>
javac -d build 03-bon-loai-method-ref.java &amp;&amp; java -cp build BonLoaiMethodRef
javap -c -p -v -cp build BonLoaiMethodRef                               <span class="tok-comment"># mục 3: 4 loại method ref, requireNonNull và varargs</span>
javac --release 17 -d build17 04-this-va-ro-ri.java &amp;&amp; java -cp build17 ThisVaRoRi
javac --release 21 -d build21 04-this-va-ro-ri.java &amp;&amp; java -cp build21 ThisVaRoRi
javac -d build 04b-shadow-sai.java                                      <span class="tok-comment"># mục 4: lỗi biên dịch khi che bóng biến</span>
java 05-checked-exception.java                                          <span class="tok-comment"># mục 5: 4 cách xử lý checked exception</span>
javac -d build 05b-checked-sai.java                                     <span class="tok-comment"># mục 5: lỗi biên dịch với checked exception</span>
javac -d build 06-serializable-lambda.java &amp;&amp; java -cp build SerializableLambdaDemo
java 07-tinh-huong-thuc-te.java                                         <span class="tok-comment"># mục 8: kịch bản stack trace &amp; rò rỉ Cleaner bắt this</span></code></pre>
<p>Mọi khối output bên dưới đều chép nguyên văn từ lần chạy thật trên máy soạn (<strong>JDK 21.0.9, macOS arm64, 10 lõi</strong> — máy bạn sẽ có hậu tố hex của hidden class, giá trị <code>identityHashCode</code> và mức chênh heap khác đôi chút, nhưng cấu trúc bytecode và xu hướng giống hệt).</p>

<h3>1. Lambda thật sự dịch thành gì: tách thân hàm, <code>invokedynamic</code>, <code>LambdaMetafactory</code> và hidden class</h3>
<p>Liên tưởng đời thường: công ty cần gửi một đơn hàng phát sinh. Cách làm kiểu <strong>anonymous class (lớp ẩn danh)</strong> giống như đi đăng ký thành lập hẳn một công ty con trên giấy ngay từ lúc biên dịch (<code>Outer$1.class</code>), đóng gói sẵn tệp <code>Outer$1.class</code> trong JAR rồi phải nạp qua classloader và kiểm chứng từ đĩa ở lần dùng đầu tiên. Cách làm kiểu <strong>lambda</strong> chỉ ghi một tờ hướng dẫn ngắn nội bộ ngay trong công ty mẹ (một phương thức tách thân <code>lambda$...</code>) kèm một <strong>lệnh điều phối theo yêu cầu</strong> (<code>invokedynamic</code>). Đúng lần đầu tiên chương trình chạy tới dòng đó, JVM mới gọi "nhà máy" (<code>LambdaMetafactory</code>) dựng nhanh một lớp bọc siêu gọn ngay trong RAM — và năm phiên bản Java sau JVM nâng cấp cách dựng lớp thì tệp <code>.class</code> cũ của bạn tự hưởng lợi mà không cần biên dịch lại.</p>
<p>Ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-1-bytecode-javap">bài 1.1</a> bạn đã gặp năm lệnh <code>invoke</code> và biết <code>invokedynamic</code> giao việc liên kết cho một <em>bootstrap method</em> (phương thức khởi tạo liên kết). Trước khi mở tệp nguồn <code>LambdaMetafactory.java</code> và đọc bảng <code>javap</code>, hãy nắm gọn năm thuật ngữ JVM sẽ xuất hiện dày ở bên dưới:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Operand stack (ngăn xếp toán hạng)</span><span class="v">Vùng nhớ tạm dạng LIFO trong mỗi khung ngăn xếp (stack frame) nơi bytecode đẩy dữ liệu lên (như các biến bị bắt) ngay trước khi lệnh tiếp theo lấy ra dùng.</span></div>
<div class="kv"><span class="k"><code>MethodHandle</code> (tay cầm phương thức)</span><span class="v">Tham chiếu định kiểu chặt, gọi trực tiếp được ở tầng JVM tới một phương thức, constructor hoặc trường — nhanh và gọn hơn nhiều so với <code>java.lang.reflect.Method</code>.</span></div>
<div class="kv"><span class="k"><code>ConstantCallSite</code> (điểm gọi cố định)</span><span class="v">Một <code>CallSite</code> có đích <code>MethodHandle</code> khoá cứng vĩnh viễn sau lần liên kết đầu, giúp trình biên dịch JIT inline thẳng xuyên qua.</span></div>
<div class="kv"><span class="k"><code>NameAndType</code> (tên và chữ ký)</span><span class="v">Một mục trong constant pool ghép tên phương thức (ví dụ <code>test</code>) với mô tả chữ ký JVM (ví dụ <code>(I)Ljava/util/function/Predicate;</code>).</span></div>
<div class="kv"><span class="k">Nestmate (lớp cùng tổ — JEP 181)</span><span class="v">Lớp nằm chung "tổ" kiểm soát truy cập với lớp bao ngoài, nhờ đó lớp lambda sinh lúc chạy gọi thẳng được hàm <code>private</code> của <code>Outer</code> mà không cần hàm cầu nối.</span></div>
</div>
<p>Bây giờ ta mở thẳng tệp mã nguồn JDK 21 thật <code>java/lang/invoke/LambdaMetafactory.java</code>. Phần Javadoc đầu lớp mô tả đúng ba pha cho mọi lambda và method reference:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Pha 1 · Linkage</span><span class="lz-t">Lần đầu chạm <code>invokedynamic</code></span><span class="lz-d">JVM gọi <code>LambdaMetafactory.metafactory</code> (hoặc <code>altMetafactory</code>) <strong>đúng một lần</strong> tại call site (điểm gọi) đó. Nó sinh trong RAM một <strong>hidden class</strong> (lớp ẩn, JEP 371 từ Java 15) cài đặt functional interface đích rồi trả về một <code>CallSite</code> (điểm gọi đã liên kết).</span></div>
<div class="lz-step"><span class="lz-k">Pha 2 · Capture</span><span class="lz-t">Mỗi khi dòng tạo lambda chạy</span><span class="lz-d">Call site nhận các giá trị bắt biến trên ngăn xếp toán hạng. Nếu có <strong>0 biến bắt</strong>, nó là <code>ConstantCallSite</code> trả về mãi đúng một đối tượng singleton dựng sẵn. Nếu có <strong>K &gt; 0 biến bắt</strong>, nó gọi constructor của hidden class để đóng gói các giá trị vào trường <code>private final arg$1..arg$K</code>.</span></div>
<div class="lz-step"><span class="lz-k">Pha 3 · Invocation</span><span class="lz-t">Khi ai đó gọi <code>test()</code> / <code>apply()</code></span><span class="lz-d">Phương thức giao diện trong hidden class ép kiểu đối số từ <code>Object</code> về đúng kiểu (<code>checkcast</code>), đẩy các trường bắt biến <code>arg$i</code> lên trước, rồi gọi vào phương thức tách thân <code>lambda$...</code> (hoặc gọi thẳng phương thức đích nếu là method reference).</span></div>
</div>

<p>Đây là đoạn mã nguồn JDK 21 thật của hàm <code>metafactory</code> và ba hằng cờ trong tệp <code>ngu-canh/jdk-src/LambdaMetafactory.java</code> (dòng 240–252 và 323–342):</p>
<pre><code class="language-java"><span class="tok-comment">// Trích trực tiếp từ OpenJDK 21: java/lang/invoke/LambdaMetafactory.java</span>
public static final int FLAG_SERIALIZABLE = 1 &lt;&lt; 0; <span class="tok-comment">// 1: cài Serializable + sinh writeReplace()</span>
public static final int FLAG_MARKERS      = 1 &lt;&lt; 1; <span class="tok-comment">// 2: cài thêm các marker interface khác</span>
public static final int FLAG_BRIDGES      = 1 &lt;&lt; 2; <span class="tok-comment">// 4: sinh thêm bridge method khi chữ ký khác nhau</span>

public static CallSite metafactory(MethodHandles.Lookup caller,
                                   String interfaceMethodName,
                                   MethodType factoryType,
                                   MethodType interfaceMethodType,
                                   MethodHandle implementation,
                                   MethodType dynamicMethodType)
        throws LambdaConversionException {
    AbstractValidatingLambdaMetafactory mf;
    mf = new InnerClassLambdaMetafactory(Objects.requireNonNull(caller),
                                         Objects.requireNonNull(factoryType),
                                         Objects.requireNonNull(interfaceMethodName),
                                         Objects.requireNonNull(interfaceMethodType),
                                         Objects.requireNonNull(implementation),
                                         Objects.requireNonNull(dynamicMethodType),
                                         false,
                                         EMPTY_CLASS_ARRAY,
                                         EMPTY_MT_ARRAY);
    mf.validateMetafactoryArgs();
    return mf.buildCallSite();
}</code></pre>
<p>Sáu tham số của <code>metafactory</code> có nguồn cung cấp rất rành mạch — ba tham số đầu do JVM tự đẩy lên ngăn xếp, ba tham số sau là đối số tĩnh nằm trong bảng <code>BootstrapMethods</code> của tệp <code>.class</code>:</p>
<table>
<thead><tr><th>Tham số</th><th>Ai truyền vào</th><th>Ý nghĩa dễ hiểu</th></tr></thead>
<tbody>
<tr><td><code>caller</code></td><td>JVM tự đẩy</td><td>Ngữ cảnh <code>MethodHandles.Lookup</code> có toàn quyền truy cập <code>private</code> trong lớp chứa lambda (nhờ JEP 181 Nest-Based Access Control từ Java 11, hidden class là "cùng tổ" — nestmate — nên gọi thẳng được hàm <code>private</code>).</td></tr>
<tr><td><code>interfaceMethodName</code></td><td>JVM lấy từ <code>NameAndType</code></td><td>Tên phương thức trừu tượng duy nhất cần cài đặt, ví dụ <code>"test"</code> của <code>Predicate</code> hay <code>"apply"</code> của <code>Function</code>.</td></tr>
<tr><td><code>factoryType</code></td><td>JVM lấy từ <code>NameAndType</code></td><td>Chữ ký của bước bắt biến: danh sách tham số = kiểu các biến bị bắt <code>(D1..Dk)</code>, kiểu trả về = interface đích (ví dụ <code>(I)Ljava/util/function/Predicate;</code>).</td></tr>
<tr><td><code>interfaceMethodType</code></td><td>Đối số tĩnh #0</td><td>Chữ ký sau khi xoá kiểu generic của hàm trong interface (ví dụ <code>(Ljava/lang/Object;)Z</code> cho <code>Predicate.test</code>).</td></tr>
<tr><td><code>implementation</code></td><td>Đối số tĩnh #1</td><td><code>MethodHandle</code> trực tiếp trỏ tới phương thức tách thân <code>lambda$...</code> (hoặc tới thẳng hàm mục tiêu nếu là method reference).</td></tr>
<tr><td><code>dynamicMethodType</code></td><td>Đối số tĩnh #2</td><td>Chữ ký cụ thể lúc chạy (ví dụ <code>(Ljava/lang/String;)Z</code> cho <code>Predicate&lt;String&gt;</code>) — để <code>InnerClassLambdaMetafactory</code> biết cần chèn <code>checkcast</code> sang kiểu nào.</td></tr>
</tbody>
</table>

<p>Để nối bảng 6 tham số trên với đoạn <code>javap</code> sắp xem mà không bị ngợp, hãy nhìn lướt đường ống 4 bước từ mã nguồn tới lớp ẩn lúc chạy:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>javac</code> tách thân lambda</div><div class="lz-nsub">Đưa phần thân lambda vào một hàm riêng tư tổng hợp <code>lambda$...</code> ngay trong lớp hiện tại và đặt lệnh <code>invokedynamic</code> tại dòng viết lambda.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lưu bảng <code>BootstrapMethods</code> vào tệp <code>.class</code></div><div class="lz-nsub">Ghi công thức khởi tạo: gọi hàm nhà máy nào (<code>metafactory</code> / <code>altMetafactory</code>) cùng 3 đối số tĩnh (<code>interfaceMethodType</code>, tay cầm <code>implementation</code>, <code>dynamicMethodType</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lần chạm đầu, JVM gọi <code>LambdaMetafactory</code></div><div class="lz-nsub">Đúng lần đầu luồng chạy chạm <code>invokedynamic</code>, JVM tra bảng bootstrap rồi gọi <code>metafactory(...)</code> đúng một lần để dựng <code>CallSite</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Sinh hidden class trong RAM (<code>$$Lambda/0x...</code>)</div><div class="lz-nsub"><code>InnerClassLambdaMetafactory</code> sinh một lớp ẩn JEP 371 nhỏ gọn cài interface đích và chuyển tiếp lời gọi vào <code>lambda$...</code>.</div></div></div>
</div>

<p>Ta kiểm chứng cả bốn dạng biên dịch trong cùng một chương trình — <code>01-lambda-bytecode.java</code>: (1) không bắt biến, (2) bắt biến cục bộ, (3) bắt <code>this</code>, và (4) lambda <code>Serializable</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 01-lambda-bytecode.java — Soi 4 dạng lambda trong bytecode javac và hidden class lúc chạy</span>
import java.io.Serializable;
import java.util.function.Function;
import java.util.function.Predicate;

class LambdaBytecode {
    private final String tienTo;

    LambdaBytecode(String tienTo) {
        this.tienTo = tienTo;
    }

    Predicate&lt;String&gt; taoBoLocTheoField() {
        <span class="tok-comment">// Bắt 'this' vì đọc trường tienTo -&gt; sinh phương thức instance (KHÔNG static)</span>
        return s -&gt; s.startsWith(this.tienTo);
    }

    public static void main(String[] args) {
        <span class="tok-comment">// 1. Không bắt biến (stateless / non-capturing)</span>
        Predicate&lt;String&gt; khongRong = s -&gt; !s.isBlank();

        <span class="tok-comment">// 2. Bắt biến cục bộ (local-capturing)</span>
        int doDaiToiThieu = 5;
        Predicate&lt;String&gt; duDai = s -&gt; s.length() &gt;= doDaiToiThieu;

        <span class="tok-comment">// 3. Bắt 'this' (instance-capturing)</span>
        LambdaBytecode may = new LambdaBytecode("jvc-");
        Predicate&lt;String&gt; dungTienTo = may.taoBoLocTheoField();

        <span class="tok-comment">// 4. Lambda Serializable -&gt; javac đổi sang altMetafactory + $deserializeLambda$</span>
        Function&lt;String, Integer&gt; demKyTu =
                (Function&lt;String, Integer&gt; &amp; Serializable) s -&gt; s.length();

        String mau = "jvc-6-1";
        System.out.println("khongRong  = " + khongRong.test(mau) + " | class=" + khongRong.getClass().getName());
        System.out.println("duDai      = " + duDai.test(mau) + " | class=" + duDai.getClass().getName());
        System.out.println("dungTienTo = " + dungTienTo.test(mau) + " | class=" + dungTienTo.getClass().getName());
        System.out.println("demKyTu    = " + demKyTu.apply(mau) + " | class=" + demKyTu.getClass().getName());
        System.out.println("isHidden   = " + khongRong.getClass().isHidden());
    }
}</code></pre>
<p>Chạy kèm <code>-Djdk.invoke.LambdaMetafactory.dumpProxyClassFiles</code> (cờ hệ thống trên JDK 21 để xuất các lớp ẩn ra thư mục <code>DUMP_LAMBDA_PROXY_CLASS_FILES/</code> — lưu ý đây là cờ bật/tắt, không truyền đường dẫn như cờ cũ <code>jdk.internal.lambda.dumpProxyClasses</code> thời JDK 8):</p>
<div class="out">khongRong  = true | class=LambdaBytecode$$Lambda/0x0000009801000a18
duDai      = true | class=LambdaBytecode$$Lambda/0x0000009801000c68
dungTienTo = true | class=LambdaBytecode$$Lambda/0x0000009801001800
demKyTu    = 7 | class=LambdaBytecode$$Lambda/0x0000009801001a58
isHidden   = true</div>
<p>Để ý tên lớp <code>LambdaBytecode$$Lambda/0x...</code> và dòng <code>isHidden = true</code>. Dấu gạch chéo <code>/0x...</code> chính là dấu nhận diện của <strong>Hidden Class</strong> (lớp ẩn, JEP 371 từ Java 15): không tìm được bằng <code>Class.forName(...)</code>, sống như một nestmate của <code>LambdaBytecode</code>, và có thể được GC dỡ bỏ độc lập nếu không bị trói mạnh vào classloader. Giờ soi tệp <code>LambdaBytecode.class</code> bằng <code>javap -c -p -v</code> (trích từ <code>01b-javap-lambda.txt</code>):</p>
<div class="out">  java.util.function.Predicate&lt;java.lang.String&gt; taoBoLocTheoField();
…
         0: aload_0
         1: invokedynamic #13,  0             // InvokeDynamic #0:test:(LLambdaBytecode;)Ljava/util/function/Predicate;
         6: areturn
…
  public static void main(java.lang.String[]);
…
         0: invokedynamic #17,  0             // InvokeDynamic #1:test:()Ljava/util/function/Predicate;
         5: astore_1
         6: iconst_5
         7: istore_2
         8: iload_2
         9: invokedynamic #20,  0             // InvokeDynamic #2:test:(I)Ljava/util/function/Predicate;
        14: astore_3
…
        33: invokedynamic #31,  0             // InvokeDynamic #3:apply:()Ljava/util/function/Function;
…
  private static java.lang.Integer lambda$main$f90e5304$1(java.lang.String);
    descriptor: (Ljava/lang/String;)Ljava/lang/Integer;
    flags: (0x100a) ACC_PRIVATE, ACC_STATIC, ACC_SYNTHETIC
…
  private static boolean lambda$main$2(int, java.lang.String);
    descriptor: (ILjava/lang/String;)Z
    flags: (0x100a) ACC_PRIVATE, ACC_STATIC, ACC_SYNTHETIC
…
  private static boolean lambda$main$1(java.lang.String);
    descriptor: (Ljava/lang/String;)Z
    flags: (0x100a) ACC_PRIVATE, ACC_STATIC, ACC_SYNTHETIC
…
  private boolean lambda$taoBoLocTheoField$0(java.lang.String);
    descriptor: (Ljava/lang/String;)Z
    flags: (0x1002) ACC_PRIVATE, ACC_SYNTHETIC
…
BootstrapMethods:
  0: #199 REF_invokeStatic java/lang/invoke/LambdaMetafactory.metafactory:(Ljava/lang/invoke/MethodHandles$Lookup;Ljava/lang/String;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodHandle;Ljava/lang/invoke/MethodType;)Ljava/lang/invoke/CallSite;
    Method arguments:
      #171 (Ljava/lang/Object;)Z
      #172 REF_invokeVirtual LambdaBytecode.lambda$taoBoLocTheoField$0:(Ljava/lang/String;)Z
      #175 (Ljava/lang/String;)Z
  1: #199 REF_invokeStatic java/lang/invoke/LambdaMetafactory.metafactory:(Ljava/lang/invoke/MethodHandles$Lookup;Ljava/lang/String;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodHandle;Ljava/lang/invoke/MethodType;)Ljava/lang/invoke/CallSite;
    Method arguments:
      #171 (Ljava/lang/Object;)Z
      #176 REF_invokeStatic LambdaBytecode.lambda$main$1:(Ljava/lang/String;)Z
      #175 (Ljava/lang/String;)Z
  2: #199 REF_invokeStatic java/lang/invoke/LambdaMetafactory.metafactory:(Ljava/lang/invoke/MethodHandles$Lookup;Ljava/lang/String;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodHandle;Ljava/lang/invoke/MethodType;)Ljava/lang/invoke/CallSite;
    Method arguments:
      #171 (Ljava/lang/Object;)Z
      #179 REF_invokeStatic LambdaBytecode.lambda$main$2:(ILjava/lang/String;)Z
      #175 (Ljava/lang/String;)Z
  3: #206 REF_invokeStatic java/lang/invoke/LambdaMetafactory.altMetafactory:(Ljava/lang/invoke/MethodHandles$Lookup;Ljava/lang/String;Ljava/lang/invoke/MethodType;[Ljava/lang/Object;)Ljava/lang/invoke/CallSite;
    Method arguments:
      #182 (Ljava/lang/Object;)Ljava/lang/Object;
      #183 REF_invokeStatic LambdaBytecode.lambda$main$f90e5304$1:(Ljava/lang/String;)Ljava/lang/Integer;
      #186 (Ljava/lang/String;)Ljava/lang/Integer;
      #187 5
      #188 0</div>
<p>Hãy đọc từng manh mối trong đoạn output này — đây chính là thứ tách biệt ứng viên 3–4 năm với người chỉ học vẹt câu "lambda dùng <code>invokedynamic</code>":</p>
<ul>
<li><strong>Khác biệt giữa không bắt biến, bắt biến cục bộ và bắt <code>this</code></strong>: <code>lambda$main$1(String)</code> và <code>lambda$main$2(int, String)</code> đều mang cờ <code>ACC_PRIVATE, ACC_STATIC, ACC_SYNTHETIC</code> — biến cục bộ bị bắt được <em>ghép lên đầu danh sách tham số</em> của hàm static (đúng bất biến <code>K + N = M</code> ở dòng 152 tệp <code>LambdaMetafactory.java</code>!). Ngược lại, <code>lambda$taoBoLocTheoField$0(String)</code> <strong>không có <code>ACC_STATIC</code></strong>: nó là phương thức instance <code>private</code>, được gọi bằng <code>REF_invokeVirtual</code> (nhờ cơ chế nestmate JEP 181!), còn hàm <code>taoBoLocTheoField</code> phải đẩy <code>aload_0</code> (<code>this</code>) lên ngăn xếp ngay trước lệnh <code>invokedynamic</code>.</li>
<li><strong>Cờ <code>5</code> của <code>altMetafactory</code></strong>: với lambda <code>Serializable</code> (#3), <code>javac</code> đổi sang <code>LambdaMetafactory.altMetafactory</code> kèm <code>flags = 5</code> (= <code>FLAG_SERIALIZABLE (1) | FLAG_BRIDGES (4)</code>) và <code>altMethodCount = 0</code>.</li>
</ul>
<p>Đỉnh hơn nữa — mở luôn <strong>các tệp hidden class thật</strong> mà JVM vừa dựng trong RAM và xuất ra đĩa (trích từ <code>01d-javap-dump.txt</code>):</p>
<div class="out">=== LambdaBytecode$$Lambda.0x0000009801000a18.class ===
final class LambdaBytecode$$Lambda implements java.util.function.Predicate {
  private LambdaBytecode$$Lambda();
…
  public boolean test(java.lang.Object);
    Code:
       0: aload_1
       1: checkcast     #14                 // class java/lang/String
       4: invokestatic  #20                 // Method LambdaBytecode.lambda$main$1:(Ljava/lang/String;)Z
       7: ireturn
}
=== LambdaBytecode$$Lambda.0x0000009801000c68.class ===
final class LambdaBytecode$$Lambda implements java.util.function.Predicate {
  private final int arg$1;

  private LambdaBytecode$$Lambda(int);
…
  public boolean test(java.lang.Object);
    Code:
       0: aload_0
       1: getfield      #15                 // Field arg$1:I
       4: aload_1
       5: checkcast     #19                 // class java/lang/String
       8: invokestatic  #25                 // Method LambdaBytecode.lambda$main$2:(ILjava/lang/String;)Z
      11: ireturn
}
=== LambdaBytecode$$Lambda.0x0000009801001800.class ===
final class LambdaBytecode$$Lambda implements java.util.function.Predicate {
  private final LambdaBytecode arg$1;
…
  public boolean test(java.lang.Object);
    Code:
       0: aload_0
       1: getfield      #15                 // Field arg$1:LLambdaBytecode;
       4: aload_1
       5: checkcast     #19                 // class java/lang/String
       8: invokevirtual #25                 // Method LambdaBytecode.lambda$taoBoLocTheoField$0:(Ljava/lang/String;)Z
      11: ireturn
}</div>
<p>Tất cả hiện ra rành mạch trước mắt: lớp ẩn không bắt biến có <strong>0 trường</strong>; lớp ẩn bắt biến cục bộ mang trường <code>private final int arg$1</code>; lớp ẩn bắt <code>this</code> mang trường <code>private final LambdaBytecode arg$1</code> và gọi thẳng <code>invokevirtual</code> vào hàm <code>private</code> của lớp cùng tổ!</p>

<div class="callout warn">
<p><strong>Nếu phỏng vấn viên hỏi: "Lambda nhanh hơn hay chậm hơn lớp ẩn danh (anonymous class)?"</strong> Hãy tách câu trả lời thành hai giai đoạn (lưu ý: các khoảng thời gian dưới đây là <em>định tính</em> trừ khi bạn đo riêng trên ứng dụng thật bằng JFR/JMH):</p>
<ul>
<li><strong>Chi phí khởi động (lần chạm đầu mỗi call site):</strong> lambda có một khoản thuế liên kết một lần. Lambda đầu tiên trong JVM phải nạp bộ máy <code>LambdaMetafactory</code> cùng các lớp <code>LambdaForm</code>, và mỗi call site lambda ở lần chạm đầu phải sinh mới một hidden class <code>$$Lambda</code> trong RAM — định tính mất vài mili-giây đến vài chục mili-giây khi ứng dụng khởi động với nhiều lambda. Bạn có thể đếm và soi trực tiếp các lớp ẩn được nạp bằng <code>-Xlog:class+load</code> (trích từ <code>01e-class-load.txt</code>):</li>
</ul>
<div class="out">[0.024s][info][class,load] java.lang.invoke.LambdaMetafactory source: shared objects file
[0.027s][info][class,load] java.lang.invoke.LambdaProxyClassArchive source: shared objects file
[0.027s][info][class,load] LambdaBytecode$$Lambda/0x0000009001000a18 source: LambdaBytecode
[0.030s][info][class,load] LambdaBytecode$$Lambda/0x0000009001000c68 source: LambdaBytecode
[0.031s][info][class,load] LambdaBytecode$$Lambda/0x0000009001001800 source: LambdaBytecode
[0.032s][info][class,load] LambdaBytecode$$Lambda/0x0000009001001a58 source: LambdaBytecode</div>
<ul>
<li><strong>Sau khi đã làm nóng (steady state):</strong> khi call site đã liên kết xong và trình biên dịch JIT C2 đã biên dịch/inline, tốc độ gọi giữa lambda và lớp ẩn danh gần như ngang nhau. Điểm cộng lúc chạy lâu của lambda không bắt biến là về bộ nhớ: dùng lại đúng một singleton thay vì <code>new Outer$1()</code> lặp đi lặp lại trong vòng lặp.</li>
<li><strong>Giảm chi phí khởi động nhờ CDS / AppCDS:</strong> trong log trên, dòng <code>LambdaProxyClassArchive</code> chỉ là lớp hạ tầng của JDK được nạp từ CDS mặc định (<code>source: shared objects file</code>); cả bốn lớp <code>LambdaBytecode$$Lambda</code> vẫn có <code>source: LambdaBytecode</code>, tức là vẫn được sinh động lúc chạy vì chưa bật AppCDS. Với AppCDS — tạo archive bằng <code>-XX:ArchiveClassesAtExit=app.jsa</code> rồi chạy lại với <code>-XX:SharedArchiveFile=app.jsa</code> — các bản JDK hiện đại có thể lưu sẵn các lớp proxy <code>$$Lambda</code> này để nạp thẳng từ archive thay vì sinh lại bytecode từ đầu.</li>
</ul>
</div>

<h3>2. Lambda không bắt biến dùng lại một đối tượng — và "effectively final" thật sự khoá thứ gì</h3>
<p>Liên tưởng đời thường: hãy so sánh tấm bảng thực đơn treo trên tường quán cà phê với tờ tem dán riêng lên từng ly nước. <strong>Lambda không bắt biến</strong> (<code>x -&gt; x + 1</code>) giống tấm bảng thực đơn: không mang dữ liệu riêng của vị khách nào, nên chỉ cần treo đúng một tấm dùng cho một triệu lượt gọi. <strong>Lambda có bắt biến</strong> (<code>x -&gt; x + buoc</code>) giống tờ tem dán ly: mỗi khách có giá trị <code>buoc</code> riêng, nên mỗi lần chạy qua dòng đó quán phải in một tem mới (cấp phát một đối tượng hidden class mới mang trường <code>arg$1 = buoc</code>).</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Không bắt biến (0 capture)</span><span class="lz-v">Chỉ dùng tham số đầu vào (và hằng số). <code>InnerClassLambdaMetafactory</code> tạo một <code>ConstantCallSite</code> giữ <strong>đúng một đối tượng singleton dựng sẵn</strong> — mọi lần chạy sau tốn 0 byte cấp phát.</span></div>
<div class="lz-layer"><span class="lz-k">Đọc trường <code>static</code></span><span class="lz-v">Đọc/ghi trường <code>static</code> hoặc <code>static final</code> trực tiếp bằng lệnh <code>getstatic</code>/<code>putstatic</code> trong hàm tách thân. <strong>0 trường bị bắt</strong> — vẫn dùng lại một singleton duy nhất!</span></div>
<div class="lz-layer"><span class="lz-k">Bắt biến cục bộ</span><span class="lz-v">Chép giá trị của mỗi biến cục bộ <code>effectively final</code> vào <code>private final arg$1..arg$K</code> trên một <strong>đối tượng mới</strong> mỗi lần dòng tạo lambda chạy.</span></div>
<div class="lz-layer"><span class="lz-k">Bắt <code>this</code></span><span class="lz-v">Chép tham chiếu <code>this</code> của lớp bao ngoài vào <code>private final Outer arg$1</code> trên một <strong>đối tượng mới</strong> mỗi lần — ngay cả khi lambda chỉ đọc đúng một trường nhỏ xíu của <code>Outer</code>.</span></div>
</div>

<p>Ta kiểm chứng cả bốn trường hợp — bao gồm chi tiết dễ gây bất ngờ về trường <code>static</code> và sự khác nhau giữa khoá <em>tham chiếu</em> với thay đổi <em>nội dung</em> đối tượng — trong <code>02-bat-bien-va-tai-dung.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 02-bat-bien-va-tai-dung.java — Chứng minh dùng lại singleton, trường static không bắt biến, và effectively final</span>
import java.lang.reflect.Field;
import java.util.Arrays;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.IntUnaryOperator;
import java.util.function.Supplier;

class BatBienVaTaiDung {
    private static final int HANG_SO = 10;
    private static int bienTinh = 3;
    private int heSoInstance = 2;

    IntUnaryOperator taoKhongBat() { return x -&gt; x + 1; }
    IntUnaryOperator taoDocHangSoVaStatic() { return x -&gt; x * bienTinh + HANG_SO; }
    IntUnaryOperator taoBatBienCucBo(int buoc) { return x -&gt; x + buoc; }
    IntUnaryOperator taoBatThis() { return x -&gt; x * this.heSoInstance; }

    static void inTruong(String nhan, Object lambda) {
        Field[] fs = lambda.getClass().getDeclaredFields();
        String moTa = fs.length == 0
                ? "(khong co truong)"
                : Arrays.stream(fs).map(f -&gt; f.getType().getSimpleName() + " " + f.getName()).toList().toString();
        System.out.printf("%-22s | hidden=%-5s | fields=%s%n", nhan, lambda.getClass().isHidden(), moTa);
    }

    public static void main(String[] args) {
        BatBienVaTaiDung demo = new BatBienVaTaiDung();
        IntUnaryOperator a1 = demo.taoKhongBat(),            a2 = demo.taoKhongBat();
        IntUnaryOperator s1 = demo.taoDocHangSoVaStatic(),   s2 = demo.taoDocHangSoVaStatic();
        IntUnaryOperator b1 = demo.taoBatBienCucBo(5),       b2 = demo.taoBatBienCucBo(5);
        IntUnaryOperator t1 = demo.taoBatThis(),             t2 = demo.taoBatThis();

        System.out.println("== Kiem tra tai su dung doi tuong (==) ==");
        System.out.println("khong bat bien        : a1 == a2 -&gt; " + (a1 == a2)
                + " | idHash: " + System.identityHashCode(a1) + " vs " + System.identityHashCode(a2));
        System.out.println("doc static/staticfinal: s1 == s2 -&gt; " + (s1 == s2)
                + " | idHash: " + System.identityHashCode(s1) + " vs " + System.identityHashCode(s2));
        System.out.println("bat bien cuc bo (cung5): b1 == b2 -&gt; " + (b1 == b2)
                + " | idHash: " + System.identityHashCode(b1) + " vs " + System.identityHashCode(b2));
        System.out.println("bat this              : t1 == t2 -&gt; " + (t1 == t2)
                + " | idHash: " + System.identityHashCode(t1) + " vs " + System.identityHashCode(t2));

        System.out.println("&#92;n== Soi cac truong sinh ra ben trong hidden class ==");
        inTruong("khong bat bien", a1);
        inTruong("doc static field", s1);
        inTruong("bat bien cuc bo", b1);
        inTruong("bat this", t1);

        System.out.println("&#92;n== Effectively final chi khoa THAM CHIEU, khong khoa NOI DUNG ==");
        AtomicInteger boDem = new AtomicInteger(0);
        int[] hop = {0};
        Supplier&lt;String&gt; tang = () -&gt; "atomic=" + boDem.incrementAndGet() + ", mang=" + (++hop[0]);
        System.out.println("lan 1: " + tang.get());
        System.out.println("lan 2: " + tang.get());

        bienTinh = 100;
        System.out.println("sau khi doi bienTinh=100: s1.applyAsInt(2) = " + s1.applyAsInt(2));
    }
}</code></pre>
<div class="out">== Kiem tra tai su dung doi tuong (==) ==
khong bat bien        : a1 == a2 -&gt; true | idHash: 1764696127 vs 1764696127
doc static/staticfinal: s1 == s2 -&gt; true | idHash: 1047087935 vs 1047087935
bat bien cuc bo (cung5): b1 == b2 -&gt; false | idHash: 464887938 vs 2020152163
bat this              : t1 == t2 -&gt; false | idHash: 1104443373 vs 898694235

== Soi cac truong sinh ra ben trong hidden class ==
khong bat bien         | hidden=true  | fields=(khong co truong)
doc static field       | hidden=true  | fields=(khong co truong)
bat bien cuc bo        | hidden=true  | fields=[int arg$1]
bat this               | hidden=true  | fields=[BatBienVaTaiDung arg$1]

== Effectively final chi khoa THAM CHIEU, khong khoa NOI DUNG ==
lan 1: atomic=1, mang=1
lan 2: atomic=2, mang=2
sau khi doi bienTinh=100: s1.applyAsInt(2) = 210</div>
<p>Hai điểm cốt lõi cần rút ra từ output trên:</p>
<ol>
<li><strong>Vì sao Java bắt biến cục bộ (chứ không bắt trường của lớp) phải <code>effectively final</code></strong>: biến cục bộ nằm trong <strong>khung ngăn xếp (stack frame)</strong> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-3-vung-nho-doi-tuong">bài 1.3</a>) và sẽ biến mất ngay khi hàm trả về. Java phải <em>chép giá trị</em> của nó vào trường <code>arg$1</code> trên heap. Nếu Java cho bạn gán lại <code>buoc = 9</code> ở dòng dưới, biến trên stack và bản sao <code>arg$1</code> trong lambda sẽ lệch nhau một cách âm thầm! Còn trường instance (<code>this.heSoInstance</code>) và trường static (<code>bienTinh</code>) vốn nằm sẵn trên heap/metadata lớp, nên lambda đọc giá trị mới nhất trực tiếp (<code>getfield</code> / <code>getstatic</code>) — đó là lý do khi ta gán <code>bienTinh = 100</code>, <code>s1.applyAsInt(2)</code> thấy ngay và trả <code>210</code>.</li>
<li><strong>Vì sao mẹo <code>int[] hop = {0}</code> biên dịch được — nhưng là cờ đỏ khi review code</strong>: bản thân biến tham chiếu <code>hop</code> không bị gán lại nên vẫn <code>effectively final</code>, dù phần tử <code>hop[0]</code> bị sửa bên trong. Trong vòng lặp đơn luồng đó chỉ là mẹo đối phó; còn khi rơi vào parallel stream hay thread pool, sửa <code>int[]</code> không đồng bộ sẽ sinh race condition (mất cập nhật) — hãy dùng <code>AtomicInteger</code> hoặc tốt hơn là phép gộp không trạng thái ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">bài 6.2</a>.</li>
</ol>

<p>Giờ đo thật mức tốn RAM khi 500.000 lambda <em>thoát ra ngoài</em> (lưu vào một mảng, hàng đợi hay danh sách callback) với <code>02b-do-cap-phat.java</code> chạy cùng <code>-Xms128m -Xmx128m</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 02b-do-cap-phat.java — Đo chênh lệch heap giữa 500.000 lambda không bắt biến và có bắt biến lưu vào mảng</span>
import java.util.function.IntUnaryOperator;

class DoCapPhatLambda {
    static final int N = 500_000;

    static long doBoNho(String nhan, boolean batBien) {
        IntUnaryOperator[] mang = new IntUnaryOperator[N];
        System.gc();
        try { Thread.sleep(30); } catch (InterruptedException ignored) {}
        Runtime rt = Runtime.getRuntime();
        long truoc = rt.totalMemory() - rt.freeMemory();

        for (int i = 0; i &lt; N; i++) {
            int buoc = i;
            mang[i] = batBien ? (x -&gt; x + buoc) : (x -&gt; x + 1);
        }

        long sau = rt.totalMemory() - rt.freeMemory();
        long khacNhau = (mang[0] == mang[N - 1]) ? 1 : N;
        long chenhKB = Math.max(0, (sau - truoc) / 1024);
        System.out.printf("%-24s | mang[0]==mang[N-1]? %-5s | uoc luong doi tuong: %6d | chenh heap ~%6d KB%n",
                nhan, (mang[0] == mang[N - 1]), khacNhau, chenhKB);
        return mang[N - 1].applyAsInt(1);
    }

    public static void main(String[] args) {
        long r1 = doBoNho("Khong bat bien", false);
        long r2 = doBoNho("Bat bien cuc bo (int)", true);
        System.out.println("kiem tra ket qua: " + r1 + " / " + r2);
    }
}</code></pre>
<p>Đo trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi; chạy kiểm 3 lần liên tiếp đều ra đúng hai mức chênh này — máy bạn có thể lệch nhẹ theo TLAB/heap):</p>
<div class="out">Khong bat bien           | mang[0]==mang[N-1]? true  | uoc luong doi tuong:      1 | chenh heap ~   378 KB
Bat bien cuc bo (int)    | mang[0]==mang[N-1]? false | uoc luong doi tuong: 500000 | chenh heap ~  8704 KB
kiem tra ket qua: 2 / 500000</div>
<p>Đối chiếu ngay với kiến thức bố cục đối tượng ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-3-vung-nho-doi-tuong">bài 1.3</a>: khi bật Compressed OOPs, mỗi đối tượng lambda bắt một biến <code>int</code> chiếm đúng <strong>16 byte</strong> (12 byte header + 4 byte <code>int arg$1</code>). Nhân lên: <code>500.000 × 16 byte = 8.000.000 byte</code> (≈ 7.812 KB, tức xấp xỉ 8 MB; phép đo thô bằng một lần chụp hiệu <code>totalMemory() - freeMemory()</code> cho ra ~8.704 KB do sai khác từ cách cấp phát TLAB/region và nhiễu đo — muốn khẳng định chính xác từng byte hãy đo bằng JOL, JFR hoặc <code>-Xlog:gc</code>). Còn ở nhánh không bắt biến, cả 500.000 ô mảng đều trỏ chung vào <strong>một đối tượng duy nhất</strong> (~378 KB chỉ là chi phí khởi động một lần của bootstrap). Thế nếu một lambda bắt biến <em>không thoát</em> khỏi vòng lặp nóng (chỉ truyền vào một hàm ngắn được inline rồi bỏ)? Khi đó <strong>escape analysis (phân tích thoát)</strong> của trình biên dịch JIT C2 (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-5-jit">bài 1.5</a>) có thể tách bỏ việc cấp phát trên heap — nên đừng bao giờ viết code rối rắm chỉ để né bắt một biến cục bộ trừ khi đo bằng JFR thấy áp lực cấp phát thật sự.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — không bao giờ dựa vào <code>==</code>, <code>synchronized(lambda)</code>, hay <code>System.identityHashCode(lambda)</code>.</strong> Tài liệu chính thức trong <code>LambdaMetafactory.java</code> của OpenJDK 21 cảnh báo thẳng: danh tính đối tượng (object identity) của lambda là không đảm bảo — có thể trả về đối tượng cũ hoặc đối tượng mới tuỳ cài đặt JVM và từng lần gọi. Nếu bạn viết <code>listeners.remove(x -&gt; handle(x))</code> với một lambda bắt biến mới tạo, nó sẽ <strong>không bao giờ gỡ được</strong> listener đã đăng ký trước đó; còn nếu dùng <code>synchronized (lambda)</code> trên một lambda không bắt biến, bạn có nguy cơ khoá nhầm lên một singleton dùng chung!</p></div>

<h3>3. Bốn loại method reference — đường tắt trong bytecode và hai cái bẫy tinh vi lúc chạy</h3>
<p>Nhiều bài hướng dẫn nói ngắn gọn "method reference (tham chiếu phương thức) chỉ là cách viết gọn của lambda". Ở tầng bytecode và lúc chạy, câu đó <strong>chỉ đúng một nửa</strong> vì hai lý do quan trọng: (1) với đa số method reference, <code>javac</code> <strong>bỏ hẳn bước sinh hàm phụ <code>lambda$...</code></strong> mà truyền thẳng <code>MethodHandle</code> tới phương thức gốc cho <code>LambdaMetafactory</code> (đúng như ghi chú dòng 207–208 tệp <code>LambdaMetafactory.java</code>); và (2) với <strong>bound instance method reference</strong> (gắn với một đối tượng cụ thể, dạng <code>expr::m</code>), thời điểm tính <code>expr</code> và thời điểm nổ <code>NullPointerException</code> <em>khác hẳn</em> <code>x -&gt; expr.m(x)</code>.</p>
<table>
<thead><tr><th>Loại</th><th>Cú pháp</th><th>Lambda tương đương</th><th><code>MethodHandle</code> trong <code>BootstrapMethods</code></th><th>Có sinh hàm phụ <code>lambda$</code>?</th></tr></thead>
<tbody>
<tr><td>1. Phương thức <code>static</code></td><td><code>Integer::parseInt</code></td><td><code>s -&gt; Integer.parseInt(s)</code></td><td><code>REF_invokeStatic Integer.parseInt:(String)I</code></td><td>Thường không (metafactory tự đóng hộp <code>int</code> → <code>Integer</code>)</td></tr>
<tr><td>2. Instance gắn đối tượng (bound)</td><td><code>don::nhan</code></td><td><code>s -&gt; don.nhan(s)</code> (nhưng tính <code>don</code> ngay!)</td><td><code>REF_invokeVirtual DonHang.nhan:(String)String</code> + bắt <code>don</code></td><td>Thường không (nhưng <code>javac</code> chèn <code>Objects.requireNonNull(don)</code>!)</td></tr>
<tr><td>3. Instance của đối tượng bất kỳ (unbound)</td><td><code>String::indexOf</code></td><td><code>(a, b) -&gt; a.indexOf(b)</code></td><td><code>REF_invokeVirtual String.indexOf:(String)I</code></td><td>Thường không (tham số thứ nhất thành receiver)</td></tr>
<tr><td>4. Constructor / Tạo mảng</td><td><code>DonHang::new</code> / <code>String[]::new</code></td><td><code>s -&gt; new DonHang(s)</code> / <code>n -&gt; new String[n]</code></td><td><code>REF_newInvokeSpecial DonHang.&lt;init&gt;</code> / hàm phụ <code>lambda$...</code></td><td>Thường không với constructor lớp; <strong>Có</strong> với tạo mảng (<code>anewarray</code>)</td></tr>
</tbody>
</table>
<p><strong>Chú ý quan trọng ("thường không"):</strong> câu hỏi bắt bẻ hay gặp khi phỏng vấn là <em>"Có phải MỌI method reference đều không sinh hàm phụ <code>lambda$...</code>?"</em> Câu trả lời là <strong>không</strong>. Ngoài tạo mảng (<code>String[]::new</code>), <code>javac</code> vẫn sinh hàm phụ tổng hợp bất cứ khi nào không thể gắn trực tiếp <code>MethodHandle</code> — điển hình là <strong>varargs adaptation</strong> (bọc tham số rời vào mảng varargs), gọi <strong><code>super::method</code></strong>, receiver thuộc <strong>kiểu giao (intersection type)</strong>, hay constructor lớp trong (inner class) cần đối tượng bao ngoài.</p>

<p>Chạy thử cả bốn loại — cùng hai cái bẫy của bound method reference và một ca ngoại lệ varargs adaptation chạy thật — trong <code>03-bon-loai-method-ref.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 03-bon-loai-method-ref.java — Cả 4 loại method reference + bẫy kiểm null sớm + chụp đối tượng cũ + varargs adaptation</span>
import java.util.function.BiFunction;
import java.util.function.Function;
import java.util.function.IntFunction;
import java.util.function.Supplier;

class BonLoaiMethodRef {
    static class DonHang {
        final String ma;
        DonHang(String ma) { this.ma = ma; }
        String nhan(String tienTo) { return tienTo + ":" + ma; }
        @Override public String toString() { return "DonHang(" + ma + ")"; }
    }

    public static void main(String[] args) {
        <span class="tok-comment">// 1. Phương thức static</span>
        Function&lt;String, Integer&gt; parseInt = Integer::parseInt;
        <span class="tok-comment">// 2. Instance gắn đối tượng cụ thể (bound)</span>
        DonHang don = new DonHang("DH-09");
        Function&lt;String, String&gt; ganNhan = don::nhan;
        <span class="tok-comment">// 3. Instance của đối tượng bất kỳ thuộc kiểu (unbound — tham số đầu là receiver)</span>
        Function&lt;String, String&gt; boKhoangTrang = String::trim;
        BiFunction&lt;String, String, Integer&gt; timViTri = String::indexOf;
        <span class="tok-comment">// 4. Constructor và tạo mảng</span>
        Function&lt;String, DonHang&gt; taoDon = DonHang::new;
        IntFunction&lt;String[]&gt; taoMang = String[]::new;

        System.out.println("1. static   : " + parseInt.apply("404"));
        System.out.println("2. bound    : " + ganNhan.apply("VIP"));
        System.out.println("3. unbound  : '" + boKhoangTrang.apply("  ok  ") + "', indexOf=" + timViTri.apply("ctcache", "cache"));
        System.out.println("4. ctor/arr : " + taoDon.apply("DH-10") + ", arrLen=" + taoMang.apply(3).length);

        System.out.println("&#92;n== Bay 1: Bound method reference tinh doi tuong NGAY LUC TAO (eager) ==");
        String chuoiNull = null;
        Supplier&lt;Integer&gt; lambdaTriHoan = () -&gt; chuoiNull.length();
        System.out.println("Tao lambda () -&gt; chuoiNull.length(): CHUA nem loi");
        try {
            Supplier&lt;Integer&gt; refNgayLapTuc = chuoiNull::length;
            System.out.println("Tao ref thanh cong: " + refNgayLapTuc);
        } catch (NullPointerException e) {
            System.out.println("Tao ref chuoiNull::length: NEM NPE NGAY LUC TAO -&gt; " + e.getClass().getSimpleName());
        }
        try {
            lambdaTriHoan.get();
        } catch (NullPointerException e) {
            System.out.println("Goi lambdaTriHoan.get()  : luc nay moi nem -&gt; " + e.getClass().getSimpleName());
        }

        System.out.println("&#92;n== Bay 2: Bound method reference chup lai doi tuong cu khi field doi ==");
        StringBuilder[] oChua = { new StringBuilder("ban-dau") };
        Supplier&lt;String&gt; bangRef = oChua[0]::toString;
        Supplier&lt;String&gt; bangLambda = () -&gt; oChua[0].toString();
        oChua[0] = new StringBuilder("da-thay-moi");
        System.out.println("oChua[0]::toString (chup luc tao) : " + bangRef.get());
        System.out.println("() -&gt; oChua[0].toString() (doc moi): " + bangLambda.get());

        <span class="tok-comment">// Ngoại lệ: varargs adaptation (String.formatted nhận Object... nhưng BiFunction truyền 1 String)</span>
        <span class="tok-comment">// -&gt; javac bắt buộc sinh hàm phụ lambda$ để bọc đối số thứ 2 vào mảng Object[]</span>
        BiFunction&lt;String, String, String&gt; formatVarargs = String::formatted;
        System.out.println("&#92;n== Ngoai le: varargs adaptation van sinh ham phu lambda$ ==");
        System.out.println("varargs ref : " + formatVarargs.apply("id=%s", "K1"));
    }
}</code></pre>
<div class="out">1. static   : 404
2. bound    : VIP:DH-09
3. unbound  : 'ok', indexOf=2
4. ctor/arr : DonHang(DH-10), arrLen=3

== Bay 1: Bound method reference tinh doi tuong NGAY LUC TAO (eager) ==
Tao lambda () -&gt; chuoiNull.length(): CHUA nem loi
Tao ref chuoiNull::length: NEM NPE NGAY LUC TAO -&gt; NullPointerException
Goi lambdaTriHoan.get()  : luc nay moi nem -&gt; NullPointerException

== Bay 2: Bound method reference chup lai doi tuong cu khi field doi ==
oChua[0]::toString (chup luc tao) : ban-dau
() -&gt; oChua[0].toString() (doc moi): da-thay-moi

== Ngoai le: varargs adaptation van sinh ham phu lambda$ ==
varargs ref : id=K1</div>
<p>Tại sao <code>chuoiNull::length</code> lại ném <code>NullPointerException</code> ngay ở dòng <em>khởi tạo</em> <code>Supplier</code> — khi ta còn chưa hề gọi <code>.get()</code> — và vì sao <code>String::formatted</code> vẫn cần hàm phụ tổng hợp? Mở tệp <code>03b-javap-method-ref.txt</code> để thấy chính xác bytecode <code>javac</code> sinh ra:</p>
<div class="out">        16: aload_2
        17: dup
        18: invokestatic  #18                 // Method java/util/Objects.requireNonNull:(Ljava/lang/Object;)Ljava/lang/Object;
        21: pop
        22: invokedynamic #24,  0             // InvokeDynamic #1:apply:(LBonLoaiMethodRef$DonHang;)Ljava/util/function/Function;
…
       183: aload         8
       185: invokedynamic #93,  0             // InvokeDynamic #10:get:(Ljava/lang/String;)Ljava/util/function/Supplier;
…
       200: aload         8
       202: dup
       203: invokestatic  #18                 // Method java/util/Objects.requireNonNull:(Ljava/lang/Object;)Ljava/lang/Object;
       206: pop
       207: invokedynamic #99,  0             // InvokeDynamic #11:get:(Ljava/lang/String;)Ljava/util/function/Supplier;
…
  private static java.lang.String lambda$main$3(java.lang.Object, java.lang.Object);
    descriptor: (Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/String;
    flags: (0x100a) ACC_PRIVATE, ACC_STATIC, ACC_SYNTHETIC
    Code:
         0: aload_0
         1: checkcast     #48                 // class java/lang/String
         4: iconst_1
         5: anewarray     #2                  // class java/lang/Object
         8: dup
         9: iconst_0
        10: aload_1
        11: aastore
        12: invokevirtual #145                // Method java/lang/String.formatted:([Ljava/lang/Object;)Ljava/lang/String;
        15: areturn
…
  private static java.lang.String[] lambda$main$0(int);
    descriptor: (I)[Ljava/lang/String;
    flags: (0x100a) ACC_PRIVATE, ACC_STATIC, ACC_SYNTHETIC
    Code:
         0: iload_0
         1: anewarray     #48                 // class java/lang/String
         4: areturn
…
BootstrapMethods:
  0: #247 REF_invokeStatic java/lang/invoke/LambdaMetafactory.metafactory:(Ljava/lang/invoke/MethodHandles$Lookup;Ljava/lang/String;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodHandle;Ljava/lang/invoke/MethodType;)Ljava/lang/invoke/CallSite;
    Method arguments:
      #180 (Ljava/lang/Object;)Ljava/lang/Object;
      #181 REF_invokeStatic java/lang/Integer.parseInt:(Ljava/lang/String;)I
      #186 (Ljava/lang/String;)Ljava/lang/Integer;
  1: #247 REF_invokeStatic java/lang/invoke/LambdaMetafactory.metafactory:(Ljava/lang/invoke/MethodHandles$Lookup;Ljava/lang/String;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodHandle;Ljava/lang/invoke/MethodType;)Ljava/lang/invoke/CallSite;
    Method arguments:
      #180 (Ljava/lang/Object;)Ljava/lang/Object;
      #187 REF_invokeVirtual BonLoaiMethodRef$DonHang.nhan:(Ljava/lang/String;)Ljava/lang/String;
      #191 (Ljava/lang/String;)Ljava/lang/String;
…
  4: #247 REF_invokeStatic java/lang/invoke/LambdaMetafactory.metafactory:(Ljava/lang/invoke/MethodHandles$Lookup;Ljava/lang/String;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodHandle;Ljava/lang/invoke/MethodType;)Ljava/lang/invoke/CallSite;
    Method arguments:
      #180 (Ljava/lang/Object;)Ljava/lang/Object;
      #203 REF_newInvokeSpecial BonLoaiMethodRef$DonHang."&lt;init&gt;":(Ljava/lang/String;)V
      #204 (Ljava/lang/String;)LBonLoaiMethodRef$DonHang;
  5: #247 REF_invokeStatic java/lang/invoke/LambdaMetafactory.metafactory:(Ljava/lang/invoke/MethodHandles$Lookup;Ljava/lang/String;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodHandle;Ljava/lang/invoke/MethodType;)Ljava/lang/invoke/CallSite;
    Method arguments:
      #206 (I)Ljava/lang/Object;
      #207 REF_invokeStatic BonLoaiMethodRef.lambda$main$0:(I)[Ljava/lang/String;
      #210 (I)[Ljava/lang/String;
…
  19: #247 REF_invokeStatic java/lang/invoke/LambdaMetafactory.metafactory:(Ljava/lang/invoke/MethodHandles$Lookup;Ljava/lang/String;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodType;Ljava/lang/invoke/MethodHandle;Ljava/lang/invoke/MethodType;)Ljava/lang/invoke/CallSite;
    Method arguments:
      #196 (Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;
      #241 REF_invokeStatic BonLoaiMethodRef.lambda$main$3:(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/String;
      #244 (Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;</div>
<p>Soi offset <code>200–207</code> đặt cạnh <code>183–185</code>: với <code>chuoiNull::length</code>, <code>javac</code> chèn lệnh <code>Objects.requireNonNull</code> <strong>ngay trước</strong> <code>invokedynamic</code> (đúng đặc tả JLS §15.13.3 và ràng buộc dòng 159–161 tệp <code>LambdaMetafactory.java</code>: đối số receiver bị bắt không được phép <code>null</code> ở pha Capture). Còn với <code>() -&gt; chuoiNull.length()</code> thì không có <code>requireNonNull</code> — giá trị <code>null</code> được bắt bình thường và chỉ nổ sau nếu có ai gọi <code>.get()</code>! Đồng thời nhìn hai ca ngoại lệ phải sinh hàm phụ trong <code>BootstrapMethods</code>: mục #5 (<code>String[]::new</code>) không dùng được <code>REF_newInvokeSpecial</code> vì mảng Java không có constructor <code>&lt;init&gt;</code>, nên <code>javac</code> sinh <code>lambda$main$0(int)</code> chạy <code>anewarray</code>; còn mục #19 (<code>BiFunction&lt;String, String, String&gt; formatVarargs = String::formatted</code>) gọi hàm varargs <code>String.formatted(Object...)</code> bằng một tham số <code>String</code> đơn lẻ, nên <code>javac</code> buộc phải sinh hàm phụ <code>lambda$main$3</code> để đóng gói đối số thứ hai thành mảng <code>Object[]</code> 1 phần tử (<code>iconst_1</code>, <code>anewarray Object</code>, <code>aastore</code>) trước khi gọi <code>String.formatted</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — bấm bừa gợi ý "Replace lambda with method reference" của IntelliJ cho <code>() -&gt; expr.method()</code>.</strong> Nếu bạn viết <code>optional.orElseGet(defaultUser::getName)</code> khi <code>defaultUser</code> có thể <code>null</code>, chương trình sẽ ném <code>NullPointerException</code> <strong>ngay cả khi <code>optional</code> đã có giá trị</strong>! Tương tự, <code>configHolder.getCurrent()::format</code> sẽ gọi <code>getCurrent()</code> <em>đúng một lần lúc tạo</em> và đóng băng cấu hình cũ mãi mãi thay vì lấy bản mới ở mỗi lần gọi. Giữ nguyên lambda tường minh bất cứ khi nào biểu thức receiver có thể <code>null</code>, thay đổi theo thời gian, hoặc có tác dụng phụ.</p></div>

<h3>4. <code>this</code>, phạm vi biến và rò rỉ đối tượng ngoài: lambda khác lớp ẩn danh ở đâu</h3>
<p>Liên tưởng đời thường: một <strong>anonymous class (lớp ẩn danh)</strong> giống như dựng hẳn một <em>căn phòng riêng</em> bên trong văn phòng công ty — nó có biển tên riêng (<code>this</code> = <code>Outer$1</code>), có thể treo một tấm bảng trắng trùng tên với tấm bảng ngoài hành lang (variable shadowing — che bóng biến), và đặt tủ hồ sơ riêng (trường trạng thái thay đổi được). Còn <strong>lambda</strong> giống một <em>tờ giấy nhớ dán thẳng lên tường văn phòng</em> — không có phòng riêng: <code>this</code> vẫn là văn phòng bao ngoài (<code>Outer</code>), và bạn không được đặt trùng tên biến cục bộ đã tồn tại trong cùng phương thức.</p>
<table>
<thead><tr><th>Khía cạnh</th><th>Lớp ẩn danh (Anonymous class)</th><th>Biểu thức lambda</th></tr></thead>
<tbody>
<tr><td><code>this</code></td><td>Là chính đối tượng lớp ẩn danh (<code>Outer$1</code>); muốn gọi lớp ngoài phải viết <code>Outer.this</code></td><td>Là đối tượng lớp bao ngoài (<code>Outer</code>)</td></tr>
<tr><td>Che bóng biến cục bộ (shadowing)</td><td>Được phép (tạo phạm vi riêng)</td><td><strong>Lỗi biên dịch</strong> (dùng chung lexical scope với hàm bao quanh)</td></tr>
<tr><td>Tự khai báo trường trạng thái</td><td>Có</td><td>Không</td></tr>
<tr><td>Kiểu đích hỗ trợ</td><td>Abstract class, class thường, mọi interface (1 hay nhiều hàm)</td><td>Chỉ functional interface (đúng 1 phương thức trừu tượng; <code>@FunctionalInterface</code> chỉ là chú thích tùy chọn để trình biên dịch kiểm tra)</td></tr>
<tr><td>Tệp <code>.class</code> trên đĩa</td><td>Luôn sinh <code>Outer$1.class</code></td><td>Không (tạo hidden class lười trong RAM lúc chạy)</td></tr>
<tr><td>Tham chiếu ẩn tới <code>Outer</code></td><td>Java 8–17: <code>javac</code> <strong>luôn</strong> sinh <code>this$0</code> trong hàm instance. Java 18+: <code>javac</code> bỏ nếu không dùng <strong>(trừ lớp ẩn danh <code>Serializable</code>)</strong></td><td><strong>Chỉ</strong> bắt <code>this</code> (vào <code>arg$1</code>) khi thân lambda có dùng <code>this</code> hoặc thành viên instance</td></tr>
</tbody>
</table>

<p>Trước hết, chứng minh lỗi che bóng biến ở <code>04b-shadow-sai.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 04b-shadow-sai.java — Lớp ẩn danh được khai báo lại biến 'gia', còn lambda bị cấm</span>
class ShadowSai {
    public static void main(String[] args) {
        int gia = 100;
        Runnable a = new Runnable() {
            @Override public void run() { int gia = 200; System.out.println(gia); } <span class="tok-comment">// Hợp lệ</span>
        };
        Runnable b = () -&gt; {
            int gia = 200; <span class="tok-comment">// LỖI BIÊN DỊCH</span>
            System.out.println(gia);
        };
        a.run(); b.run();
    }
}</code></pre>
<div class="out">04b-shadow-sai.java:11: error: variable gia is already defined in method main(String[])
            int gia = 200; // LOI BIEN DICH: lambda dung chung pham vi tu vung voi main
                ^
1 error</div>

<p>Bây giờ chạy thí nghiệm rò rỉ bộ nhớ <code>04-this-va-ro-ri.java</code> — và tận mắt thấy một <strong>bất ngờ giữa JDK 17 và JDK 21</strong> (kèm luôn ngoại lệ <code>Serializable</code>!) mà hầu như mọi bài blog cũ viết từ thời Java 8 đều bỏ sót. Lớp ngoài <code>ThisVaRoRi</code> giữ một bộ đệm 4 MB (<code>boDemLon</code>) và một chuỗi tên ngắn (<code>tenDichVu</code>). Ta tạo năm callback, buông tham chiếu gốc tới <code>ThisVaRoRi</code>, gọi GC, rồi kiểm tra bằng <code>WeakReference</code> xem đối tượng 4 MB có được giải phóng không:</p>
<pre><code class="language-java"><span class="tok-comment">// 04-this-va-ro-ri.java — So sánh 'this' và chứng minh rò rỉ bộ đệm 4 MB của đối tượng ngoài</span>
import java.io.Serializable;
import java.lang.ref.Reference;
import java.lang.ref.WeakReference;
import java.lang.reflect.Field;
import java.util.Arrays;
import java.util.function.Function;

class ThisVaRoRi {
    interface SerializableRunnable extends Runnable, Serializable {}

    private final String tenDichVu = "OrderWorker";
    private final byte[] boDemLon = new byte[4 * 1024 * 1024]; <span class="tok-comment">// giả lập dữ liệu 4 MB trong lớp ngoài</span>

    Runnable taoAnonymousSoSanhThis() {
        return new Runnable() {
            private final String tenDichVu = "AnonymousShadow";
            @Override public void run() {
                System.out.println("Anonymous this.getClass() = " + this.getClass().getName());
                System.out.println("Anonymous this.tenDichVu  = " + this.tenDichVu);
                System.out.println("Outer     ThisVaRoRi.this = " + ThisVaRoRi.this.tenDichVu);
            }
        };
    }

    Runnable taoAnonymousKhongDungOuter() {
        return new Runnable() {
            @Override public void run() { int x = 1 + 1; if (x == 999) System.out.println(x); }
        };
    }

    Runnable taoAnonymousSerializableKhongDungOuter() {
        <span class="tok-comment">// Ngoại lệ Serializable: kể cả trên JDK 18+, javac VẪN giữ this$0 để tương thích tuần tự hoá!</span>
        return new SerializableRunnable() {
            @Override public void run() { int x = 1 + 1; if (x == 999) System.out.println(x); }
        };
    }

    Runnable taoLambdaDungThis() {
        return () -&gt; {
            System.out.println("Lambda    this.getClass() = " + this.getClass().getName());
            System.out.println("Lambda    this.tenDichVu  = " + this.tenDichVu);
        };
    }

    Runnable taoLambdaKhongDungOuter() {
        return () -&gt; { int x = 1 + 1; if (x == 999) System.out.println(x); };
    }

    Runnable taoLambdaChiBatChuoi() {
        String ten = this.tenDichVu; <span class="tok-comment">// tách riêng chuỗi nhỏ; KHÔNG bắt 'this'!</span>
        return () -&gt; { if (ten.isEmpty()) System.out.println(ten); };
    }

    static String danhSachTruong(Object o) {
        Field[] fs = o.getClass().getDeclaredFields();
        if (fs.length == 0) return "(khong co truong)";
        return Arrays.stream(fs).map(f -&gt; f.getType().getSimpleName() + " " + f.getName()).toList().toString();
    }

    static void kiemTraThuHoi(String nhan, Function&lt;ThisVaRoRi, Runnable&gt; taoCallback) {
        ThisVaRoRi ngoai = new ThisVaRoRi();
        WeakReference&lt;ThisVaRoRi&gt; refYeu = new WeakReference&lt;&gt;(ngoai);
        Runnable callbackGiuLai = taoCallback.apply(ngoai);
        String truong = danhSachTruong(callbackGiuLai);
        ngoai = null;
        for (int i = 0; i &lt; 6; i++) {
            System.gc();
            if (refYeu.get() == null) break;
            try { Thread.sleep(20); } catch (InterruptedException ignored) {}
        }
        System.out.printf("%-34s | fields=%-24s | outer bi GC? %s%n", nhan, truong, (refYeu.get() == null));
        Reference.reachabilityFence(callbackGiuLai);
    }

    public static void main(String[] args) {
        System.out.println("== 1. So sanh 'this' trong anonymous class va lambda ==");
        ThisVaRoRi obj = new ThisVaRoRi();
        obj.taoAnonymousSoSanhThis().run();
        obj.taoLambdaDungThis().run();

        System.out.println("&#92;n== 2. Giu tham chieu an toi doi tuong ngoai (nguy co ro ri 4 MB) ==");
        kiemTraThuHoi("Anonymous (khong dung outer)", ThisVaRoRi::taoAnonymousKhongDungOuter);
        kiemTraThuHoi("Anonymous Serializable (k/dung)", ThisVaRoRi::taoAnonymousSerializableKhongDungOuter);
        kiemTraThuHoi("Lambda    (khong dung outer)", ThisVaRoRi::taoLambdaKhongDungOuter);
        kiemTraThuHoi("Lambda    (co dung this)", ThisVaRoRi::taoLambdaDungThis);
        kiemTraThuHoi("Lambda    (tach bien String)", ThisVaRoRi::taoLambdaChiBatChuoi);
    }
}</code></pre>
<p>Đầu tiên, biên dịch với <code>javac --release 17</code> trên JDK 21.0.9 (giống hành vi trên Java 8 và 11 — nhớ rằng PRO192 thi trên JDK 8):</p>
<div class="out">== 1. So sanh 'this' trong anonymous class va lambda ==
Anonymous this.getClass() = ThisVaRoRi$1
Anonymous this.tenDichVu  = AnonymousShadow
Outer     ThisVaRoRi.this = OrderWorker
Lambda    this.getClass() = ThisVaRoRi
Lambda    this.tenDichVu  = OrderWorker

== 2. Giu tham chieu an toi doi tuong ngoai (nguy co ro ri 4 MB) ==
Anonymous (khong dung outer)       | fields=[ThisVaRoRi this$0]      | outer bi GC? false
Anonymous Serializable (k/dung)    | fields=[ThisVaRoRi this$0]      | outer bi GC? false
Lambda    (khong dung outer)       | fields=(khong co truong)        | outer bi GC? true
Lambda    (co dung this)           | fields=[ThisVaRoRi arg$1]       | outer bi GC? false
Lambda    (tach bien String)       | fields=[String arg$1]           | outer bi GC? true</div>
<p>Bây giờ biên dịch <strong>đúng tệp nguồn đó</strong> với <code>javac --release 21</code> trên JDK 21.0.9:</p>
<div class="out">== 1. So sanh 'this' trong anonymous class va lambda ==
Anonymous this.getClass() = ThisVaRoRi$1
Anonymous this.tenDichVu  = AnonymousShadow
Outer     ThisVaRoRi.this = OrderWorker
Lambda    this.getClass() = ThisVaRoRi
Lambda    this.tenDichVu  = OrderWorker

== 2. Giu tham chieu an toi doi tuong ngoai (nguy co ro ri 4 MB) ==
Anonymous (khong dung outer)       | fields=(khong co truong)        | outer bi GC? true
Anonymous Serializable (k/dung)    | fields=[ThisVaRoRi this$0]      | outer bi GC? false
Lambda    (khong dung outer)       | fields=(khong co truong)        | outer bi GC? true
Lambda    (co dung this)           | fields=[ThisVaRoRi arg$1]       | outer bi GC? false
Lambda    (tach bien String)       | fields=[String arg$1]           | outer bi GC? true</div>
<p>Đặt hai bảng kết quả cạnh nhau sẽ thấy hai điều cực đắt giá:</p>
<ul>
<li><strong>JDK 8–17 khác JDK 18+ (hành vi của <code>javac</code>, đã đo bằng <code>--release 17</code> so với <code>--release 21</code> trên JDK 21.0.9)</strong>: trước JDK 18, <code>javac</code> mặc định luôn sinh trường ẩn <code>final ThisVaRoRi this$0</code> trong lớp ẩn danh nằm ở hàm instance, ghim chết đối tượng 4 MB ngay cả khi không dùng tới lớp ngoài. Từ JDK 18 trở đi, <code>javac</code> bỏ trường <code>this$0</code> dư thừa ở lớp ẩn danh không <code>Serializable</code> — <strong>trừ lớp ẩn danh <code>Serializable</code></strong> vẫn giữ nguyên <code>this$0</code> (dòng 2 ở trên: <code>fields=[ThisVaRoRi this$0] | outer bi GC? false</code>) để đảm bảo tương thích tuần tự hoá!</li>
<li><strong>Vụ rò rỉ VẪN xảy ra trên JDK 21</strong>: dòng 4 (<code>Lambda (co dung this)</code>) chỉ đọc mỗi <code>this.tenDichVu</code> (chuỗi 11 ký tự), vậy mà <code>javac</code> bắt <strong>trọn cả đối tượng <code>ThisVaRoRi</code></strong> vào <code>arg$1</code>, khiến mảng 4 MB <code>boDemLon</code> không thể nào bị GC thu hồi chừng nào callback còn sống! Dòng 5 là cách sửa gọn một dòng trong thực tế: chép <code>String ten = this.tenDichVu;</code> ra biến cục bộ <em>trước</em> khi tạo lambda, để lambda chỉ bắt <code>[String arg$1]</code> và đối tượng 4 MB được giải phóng ngay lập tức.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tiện tay đọc một trường của <code>this</code> (hoặc viết <code>this::helper</code>) trong callback sống lâu, lịch hẹn giờ, hay cache loader.</strong> Hình dung một đối tượng xử lý batch đang ôm cả mảng dữ liệu hàng chục MB rồi đăng ký callback hoàn tất <code>() -&gt; log.info("done " + this.jobId)</code> vào một event bus dùng chung. Chỉ vì đọc <code>this.jobId</code>, hidden class của lambda sẽ ghim chặt cả đối tượng xử lý đó trong RAM cho tới khi callback bị gỡ — một vụ rò rỉ heap kinh điển mà bạn sẽ phải đi truy trong heap dump (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">bài 12.4</a>). Luôn tách biến nhỏ (<code>String id = this.jobId;</code>) ra ngoài lambda trước.</p></div>

<h3>5. Checked exception trong lambda: bốn cách xử lý thực tế và bẫy sneaky throw</h3>
<p>Lập trình viên Java nào mới đụng Stream tuần đầu cũng vấp ngay lỗi này: gọi một hàm có thể ném <code>IOException</code> hay <code>URISyntaxException</code> bên trong <code>.map(...)</code> và bị <code>javac</code> chặn đứng (<code>05b-checked-sai.java</code>):</p>
<pre><code class="language-java"><span class="tok-comment">// 05b-checked-sai.java — Function.apply(T) không khai báo checked exception nào</span>
import java.io.IOException;
import java.util.List;

class CheckedSai {
    static int docCong(String dong) throws IOException { return Integer.parseInt(dong); }
    public static void main(String[] args) {
        List&lt;String&gt; ds = List.of("8080", "9090");
        List&lt;Integer&gt; ports = ds.stream().map(CheckedSai::docCong).toList(); <span class="tok-comment">// LỖI BIÊN DỊCH</span>
        System.out.println(ports);
    }
}</code></pre>
<div class="out">05b-checked-sai.java:12: error: incompatible thrown types IOException in functional expression
        List&lt;Integer&gt; ports = ds.stream().map(CheckedSai::docCong).toList();
                                              ^
1 error</div>
<p>Vì sao? Theo quy tắc ghi đè JLS §8.4.8.3, bản cài đặt một phương thức giao diện không được phép khai báo checked exception rộng hơn chữ ký gốc của giao diện đó. Toàn bộ các interface chuẩn trong <code>java.util.function</code> (<code>Function</code>, <code>Consumer</code>, <code>Predicate</code>, <code>Supplier</code>) đều cố tình <em>không</em> khai báo <code>throws Exception</code> — vì nếu có, <em>mọi</em> nơi gọi <code>stream.map(...)</code> đều bị ép bọc <code>try/catch</code> ngay cả khi chỉ gọi <code>String::toUpperCase</code>! (Ngược lại, <code>Callable&lt;V&gt;.call() throws Exception</code> <em>có</em> khai báo, nên lambda truyền vào <code>executor.submit(() -&gt; ...)</code> ném checked exception thoải mái.)</p>
<p>Trong các dự án backend thật có <strong>bốn cách xử lý</strong> — cùng một cái bẫy nguy hiểm — chạy chung trong <code>05-checked-exception.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 05-checked-exception.java — 4 cách xử lý checked exception trong lambda + bẫy sneaky throw</span>
import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.List;
import java.util.function.Function;

class CheckedTrongLambda {
    static int docCong(String dong) throws IOException {
        if (!dong.startsWith("port=")) throw new IOException("Thieu tien to port= o dong: " + dong);
        try { return Integer.parseInt(dong.substring(5).trim()); }
        catch (NumberFormatException e) { throw new IOException("So cong khong hop le: " + dong, e); }
    }

    @FunctionalInterface
    interface HamCoLoi&lt;T, R, E extends Exception&gt; { R apply(T t) throws E; }

    static &lt;T, R&gt; Function&lt;T, R&gt; bocIO(HamCoLoi&lt;T, R, IOException&gt; ham) {
        return t -&gt; {
            try { return ham.apply(t); }
            catch (IOException e) { throw new UncheckedIOException(e); } <span class="tok-comment">// giữ nguyên cause gốc!</span>
        };
    }

    sealed interface KetQua&lt;T&gt; permits ThanhCong, ThatBai {}
    record ThanhCong&lt;T&gt;(T giaTri) implements KetQua&lt;T&gt; {}
    record ThatBai&lt;T&gt;(String dauVao, Exception loi) implements KetQua&lt;T&gt; {}

    static &lt;T, R&gt; Function&lt;T, KetQua&lt;R&gt;&gt; thuAnToan(HamCoLoi&lt;T, R, Exception&gt; ham) {
        return t -&gt; {
            try { return new ThanhCong&lt;&gt;(ham.apply(t)); }
            catch (Exception e) { return new ThatBai&lt;&gt;(String.valueOf(t), e); }
        };
    }

    @SuppressWarnings("unchecked")
    static &lt;E extends Throwable&gt; RuntimeException nemLen(Throwable t) throws E {
        throw (E) t; <span class="tok-comment">// Type erasure xoá E thành Throwable -&gt; JVM cho ném checked exception không khai báo!</span>
    }

    static &lt;T, R&gt; Function&lt;T, R&gt; sneaky(HamCoLoi&lt;T, R, Exception&gt; ham) {
        return t -&gt; {
            try { return ham.apply(t); }
            catch (Exception e) { throw nemLen(e); }
        };
    }

    public static void main(String[] args) {
        List&lt;String&gt; dauVao = List.of("port=8080", "sai-cu-phap", "port=9090");

        System.out.println("== Cach 1: try/catch tai cho + gia tri du phong ==");
        List&lt;Integer&gt; cach1 = dauVao.stream().map(dong -&gt; {
            try { return docCong(dong); } catch (IOException e) { return -1; }
        }).toList();
        System.out.println("ket qua: " + cach1);

        System.out.println("&#92;n== Cach 2: @FunctionalInterface + boc thanh UncheckedIOException ==");
        try {
            dauVao.stream().map(bocIO(CheckedTrongLambda::docCong)).toList();
        } catch (UncheckedIOException e) {
            System.out.println("bat duoc : " + e.getClass().getSimpleName()
                    + " | cause=" + e.getCause().getClass().getSimpleName()
                    + " | msg=" + e.getCause().getMessage());
        }

        System.out.println("&#92;n== Cach 3: Sealed KetQua (khong dung giua chung, gom ca loi) ==");
        List&lt;KetQua&lt;Integer&gt;&gt; ketQuaLo = dauVao.stream().map(thuAnToan(CheckedTrongLambda::docCong)).toList();
        for (KetQua&lt;Integer&gt; kq : ketQuaLo) {
            switch (kq) {
                case ThanhCong&lt;Integer&gt; ok -&gt; System.out.println("  OK  : port=" + ok.giaTri());
                case ThatBai&lt;Integer&gt; err  -&gt; System.out.println("  ERR : " + err.dauVao() + " -&gt; " + err.loi().getMessage());
            }
        }

        System.out.println("&#92;n== Cach 4 (BAY): Sneaky throw lam Checked Exception lot qua catch RuntimeException! ==");
        try {
            try {
                dauVao.stream().map(sneaky(CheckedTrongLambda::docCong)).toList();
            } catch (RuntimeException e) {
                System.out.println("catch (RuntimeException) bat duoc: " + e);
            }
        } catch (Exception e) {
            System.out.println("Lot khoi catch(RuntimeException)! Bat duoc o catch(Exception): "
                    + e.getClass().getName() + " -&gt; " + e.getMessage());
        }
    }
}</code></pre>
<div class="out">== Cach 1: try/catch tai cho + gia tri du phong ==
ket qua: [8080, -1, 9090]

== Cach 2: @FunctionalInterface + boc thanh UncheckedIOException ==
bat duoc : UncheckedIOException | cause=IOException | msg=Thieu tien to port= o dong: sai-cu-phap

== Cach 3: Sealed KetQua (khong dung giua chung, gom ca loi) ==
  OK  : port=8080
  ERR : sai-cu-phap -&gt; Thieu tien to port= o dong: sai-cu-phap
  OK  : port=9090

== Cach 4 (BAY): Sneaky throw lam Checked Exception lot qua catch RuntimeException! ==
Lot khoi catch(RuntimeException)! Bat duoc o catch(Exception): java.io.IOException -&gt; Thieu tien to port= o dong: sai-cu-phap</div>
<p>Hãy chọn có chủ đích trong ba cách đầu — và hiểu rõ vì sao nhiều nhóm cấm cách thứ tư:</p>
<table>
<thead><tr><th>Cách làm</th><th>Hành vi khi gặp lỗi</th><th>Khi nào nên dùng</th></tr></thead>
<tbody>
<tr><td>1. <code>try/catch</code> tại chỗ</td><td>Trả giá trị dự phòng / bỏ qua</td><td>Tốt nhất khi có phương án phục hồi rõ ràng (không bao giờ nuốt câm mà không log hay trả dấu hiệu).</td></tr>
<tr><td>2. Tự viết <code>@FunctionalInterface</code> + bọc <code>UncheckedIOException</code> / domain <code>RuntimeException</code></td><td>Dừng ngay (fail-fast), ngắt stream, giữ trọn <code>cause</code></td><td>Mặc định tốt nhất cho xử lý request cần fail-fast (khớp trọn vẹn với <a href="/courses/spring-boot/learn?lessonSlug=sb-1-4-exception-java">thiết kế ngoại lệ unchecked trong Spring Boot</a> và <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-1-exception-chuyen-sau">bài 5.1</a>).</td></tr>
<tr><td>3. <code>sealed interface KetQua&lt;T&gt;</code></td><td>Chạy hết cả lô, tách rõ phần thành công và phần lỗi</td><td>Chuẩn bài cho nhập liệu lô (batch import), đọc CSV, hoặc gọi API hàng loạt — 1 dòng hỏng trong 1.000 dòng không làm đổ bể 999 dòng còn lại.</td></tr>
<tr><td>4. Sneaky throw (mẹo xoá kiểu / <code>@SneakyThrows</code> của Lombok)</td><td>Ném thẳng checked exception gốc không khai báo</td><td><strong>Tránh ở tầng nghiệp vụ/service</strong> — đánh lừa trình biên dịch và phá vỡ giả định của người gọi.</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — sneaky throw làm hỏng âm thầm cơ chế rollback của Spring <code>@Transactional</code>!</strong> Bản thân JVM không hề phân biệt checked với unchecked exception (chỉ có <code>javac</code> kiểm tra). Nhờ type erasure (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-1-generics-chuyen-sau">bài 4.1</a>), hàm <code>nemLen</code> ném thẳng một <code>IOException</code> ra khỏi <code>Function</code> mà không cần khai báo. Nhìn dòng output cuối ở trên: khối <code>catch (RuntimeException e)</code> <strong>đã bắt hụt hoàn toàn</strong>! Trong Spring, <code>@Transactional</code> mặc định chỉ rollback khi gặp <code>RuntimeException</code> hoặc <code>Error</code> (không rollback với checked exception). Nếu hàm service của bạn dùng sneaky throw ném lén <code>IOException</code> mà quên <code>rollbackFor = Exception.class</code>, giao dịch có thể <strong>commit luôn dữ liệu ghi dở vào PostgreSQL</strong> trong khi lỗi vẫn bay ra ngoài! Hãy bọc thành <code>UncheckedIOException</code> hoặc domain <code>RuntimeException</code> thay vì chơi chiêu.</p></div>

<h3>6. Góc bảo mật &amp; bảo trì: lambda <code>Serializable</code>, <code>altMetafactory</code> và trạng thái bị bắt lén</h3>
<p>Liên tưởng đời thường: tuần tự hoá (serialize) một lambda giống như gửi một tấm thẻ hướng dẫn công việc sang máy chủ khác qua bưu điện — nhưng Java lại ghim <strong>toàn bộ các biến bị bắt</strong> ngay sau lưng tấm thẻ ở dạng dữ liệu rõ. Nếu trong số biến bị bắt đó có một chuỗi API key, hay con trỏ <code>this</code> kéo theo đối tượng chứa thông tin kết nối và bí mật thì sao?</p>
<p>Mặc định, lambda <strong>không</strong> phải <code>Serializable</code>. Khi bạn ép nó tuần tự hoá bằng phép ép giao kiểu (intersection cast) <code>(Function&lt;String, String&gt; &amp; Serializable)</code> (hoặc cài một functional interface kế thừa <code>Serializable</code> như đôi khi thấy ở các framework phân tán kiểu Apache Spark), <code>javac</code> chuyển từ <code>metafactory</code> sang <code>altMetafactory</code> kèm cờ <code>FLAG_SERIALIZABLE</code>, gắn thêm hàm <code>writeReplace()</code> vào hidden class, và tiêm hàm riêng tư <code>$deserializeLambda$(SerializedLambda)</code> vào lớp bao ngoài:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>writeReplace()</code> chạy lúc tuần tự hoá</div><div class="lz-nsub">Thay vì ghi hidden class (vốn mang tên hex ngẫu nhiên), Java đổi nó thành một đối tượng <code>java.lang.invoke.SerializedLambda</code> chứa tên lớp, tên hàm (<code>lambda$main$fc2e7d6f$1</code>), chữ ký, và mảng <code>Object[] capturedArgs</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chuỗi byte đi qua mạng / đĩa / cache</div><div class="lz-nsub">Mọi giá trị bị bắt đều nằm nguyên trong <code>capturedArgs</code> của luồng byte — kể cả chuỗi bí mật hoặc đồ thị đối tượng từ <code>this</code> vô tình bị bắt.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>SerializedLambda.readResolve()</code> tìm lại lớp gốc</div><div class="lz-nsub">Ở JVM phía nhận, nó dùng reflection gọi vào <code>$deserializeLambda$(SerializedLambda)</code> của lớp định nghĩa ban đầu.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">So khớp từng chữ metadata rồi liên kết lại</div><div class="lz-nsub"><code>$deserializeLambda$</code> kiểm chính xác <code>implMethodName</code>, chữ ký và tên interface; chỉ cần ai đó đổi thứ tự hoặc sửa nhẹ lambda ở bản deploy mới là nổ ngay <code>IllegalArgumentException: Invalid lambda deserialization</code>.</div></div></div>
</div>

<p>Xem tận mắt trong <code>06-serializable-lambda.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 06-serializable-lambda.java — Soi metadata SerializedLambda và dữ liệu bí mật trong capturedArgs</span>
import java.io.*;
import java.lang.invoke.SerializedLambda;
import java.lang.reflect.Method;
import java.util.function.Function;

class SerializableLambdaDemo {
    public static void main(String[] args) throws Exception {
        String biMatApi = "sk-live-secret-999";
        Function&lt;String, String&gt; quyTac =
                (Function&lt;String, String&gt; &amp; Serializable) ten -&gt; ten + "|token=" + biMatApi;

        Method writeReplace = quyTac.getClass().getDeclaredMethod("writeReplace");
        writeReplace.setAccessible(true);
        SerializedLambda sl = (SerializedLambda) writeReplace.invoke(quyTac);

        System.out.println("== Ben trong SerializedLambda ==");
        System.out.println("capturingClass          = " + sl.getCapturingClass());
        System.out.println("functionalInterface     = " + sl.getFunctionalInterfaceClass() + "." + sl.getFunctionalInterfaceMethodName());
        System.out.println("implMethodName          = " + sl.getImplMethodName());
        System.out.println("capturedArgCount        = " + sl.getCapturedArgCount());
        System.out.println("capturedArg(0)          = " + sl.getCapturedArg(0));

        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        try (ObjectOutputStream oos = new ObjectOutputStream(bos)) { oos.writeObject(quyTac); }
        byte[] bytes = bos.toByteArray();
        System.out.println("so byte sau serialize   = " + bytes.length);

        try (ObjectInputStream ois = new ObjectInputStream(new ByteArrayInputStream(bytes))) {
            @SuppressWarnings("unchecked")
            Function&lt;String, String&gt; phucHoi = (Function&lt;String, String&gt;) ois.readObject();
            System.out.println("chay lai sau deserialize= " + phucHoi.apply("client-A"));
        }
    }
}</code></pre>
<div class="out">== Ben trong SerializedLambda ==
capturingClass          = SerializableLambdaDemo
functionalInterface     = java/util/function/Function.apply
implMethodName          = lambda$main$fc2e7d6f$1
capturedArgCount        = 1
capturedArg(0)          = sk-live-secret-999
so byte sau serialize   = 701
chay lai sau deserialize= client-A|token=sk-live-secret-999</div>
<p>Ba bài học về bảo mật và vận hành: (1) <code>capturedArg(0)</code> mang thẳng <code>sk-live-secret-999</code> vào gói 701 byte — nếu lambda bị ghi sang Redis, Kafka hay HTTP session, mọi bí mật hoặc cả đối tượng <code>this</code> bị bắt đều đi theo; (2) đổi thứ tự hay chữ ký lambda giữa hai bản deploy sẽ làm gãy rolling upgrade vì <code>implMethodName</code> không còn khớp; và (3) giải tuần tự hoá Java (deserialization) vốn là bề mặt tấn công kinh điển (xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">bài 5.2</a> về chuỗi gadget và <code>ObjectInputFilter</code>, JEP 290/415) — tuyệt đối không deserialize lambda từ dữ liệu ngoài. Khi thật sự cần hành vi tuần tự hoá được, hãy viết một lớp <code>static</code> có tên rõ ràng hoặc một <code>enum</code> chiến lược với các trường minh bạch.</p>

<h3>7. So sánh với Node.js / JavaScript</h3>
<p>Nếu bạn quen Node.js / Express, lambda của Java nhìn thoáng qua rất giống arrow function — đều truyền hàm như một giá trị — nhưng hai cơ chế dưới nền khác hẳn nhau. Trong JavaScript, khi closure bắt một biến cục bộ, V8 đẩy biến đó ra khỏi stack lên một <strong>môi trường từ vựng thay đổi được trên heap</strong>, nên <code>let count = 0; const inc = () =&gt; ++count;</code> sửa trực tiếp vào ô nhớ chung đó. Ở Java, như đã chứng minh ở mục 2, biến cục bộ nằm cố định trên <strong>khung ngăn xếp (stack frame)</strong> và biến mất ngay khi hàm trả về — vì vậy việc chép <em>bản sao giá trị</em> vào trường <code>arg$i</code> (và buộc biến phải <code>effectively final</code> để biến trên stack không lệch khỏi bản sao) là bắt buộc <strong>ngay cả khi chương trình chỉ chạy một luồng</strong>; còn môi trường đa luồng (thread pool, parallel stream) chỉ khiến quy tắc cấm sửa biến cục bộ bị bắt càng thêm an toàn. Ngược lại, từ khoá <code>this</code> trong lambda Java lại giống hệt <strong>arrow function</strong> <code>() =&gt; {}</code> của JavaScript (kế thừa <code>this</code> theo phạm vi từ vựng bao quanh), trong khi lớp ẩn danh của Java gần với <code>function() {}</code> tự có <code>this</code> riêng.</p>

<h3>8. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Tách lambda dài thành hàm <code>private</code> có tên rõ ràng</strong>: hễ một lambda trong Stream hay <code>CompletableFuture</code> dài quá khoảng 3–5 dòng, đội ngũ thường tách thành một phương thức riêng rồi truyền <code>this::processOrder</code> (hoặc tốt hơn là hàm <code>static</code> như <code>OrderMapper::toDto</code>). Khi có lỗi trong Sentry/Kibana, stack trace hiện rõ tên hàm nghiệp vụ thay vì dòng tổng hợp <code>lambda$...</code>, và tham chiếu tới hàm <code>static</code> còn tránh luôn việc bắt <code>this</code>!</li>
<li><strong>Soi kỹ việc bắt <code>this</code> ở các đăng ký sống lâu</strong>: khi review PR có event listener, tác vụ <code>@Scheduled</code>, cache loader, hay hành động dọn dẹp <code>Cleaner</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">bài 1.4</a> — một hành động <code>Cleaner</code> lỡ bắt <code>this</code> sẽ khiến đối tượng đó <em>không bao giờ</em> được dọn!), luôn kiểm tra xem lambda có đang giữ tham chiếu thừa tới cả lớp ngoài không.</li>
<li><strong>Dùng <code>var</code> trong tham số lambda (JEP 323, JDK 11) khi cần gắn annotation</strong>: viết <code>(@Nonnull var key, @Nonnull var val) -&gt; ...</code> giúp vừa giữ được suy luận kiểu vừa gắn được annotation cho công cụ phân tích tĩnh / kiểm tra null (lưu ý: đã dùng <code>var</code> thì phải dùng cho mọi tham số trong ngoặc).</li>
<li><strong>Thống nhất một quy ước bọc checked exception</strong>: cả nhóm dùng chung một lớp tiện ích nhỏ (<code>ThrowingFunction</code> + <code>UncheckedIOException</code> hoặc domain exception) hay kiểu <code>Result&lt;T&gt;</code> cho xử lý lô, và cấm dùng <code>@SneakyThrows</code> trong các hàm <code>@Transactional</code>.</li>
<li><strong>Không bao giờ serialize lambda vào cache hay RPC</strong>: ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-1-ctcache-de-bai">CTCache</a> và các dịch vụ Spring dùng Redis, chỉ lưu dữ liệu thuần (record/DTO), không lưu lambda tuần tự hoá.</li>
</ul>
<p>Để biến hai kinh nghiệm đầu thành tình huống cụ thể và kiểm chứng được (đây là kịch bản chẩn đoán chạy thật trên máy — không phải bịa sự cố sản xuất — bạn tự chạy lại bằng <code>java 07-tinh-huong-thuc-te.java</code>), hãy xem cả stack trace <code>lambda$...</code> thật lẫn phép thử <code>Cleaner</code> ghim 10 × 2 MB = 20 MB:</p>
<pre><code class="language-java"><span class="tok-comment">// 07-tinh-huong-thuc-te.java — Kịch bản chẩn đoán kiểm chứng được: stack trace lambda$ &amp; Cleaner bắt 'this'</span>
import java.lang.ref.Cleaner;
import java.lang.ref.WeakReference;
import java.lang.reflect.Field;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

class TinhHuongThucTe {
    private static final Cleaner CLEANER = Cleaner.create();

    <span class="tok-comment">// Kịch bản 1: So sánh stack trace giữa lambda inline và method reference có tên</span>
    static void xuLyLoBangLambda(List&lt;String&gt; ds) {
        ds.stream().map(s -&gt; {
            if (s.isBlank()) throw new IllegalArgumentException("Rong o ban ghi");
            return Integer.parseInt(s);
        }).toList();
    }

    static int phanTichSo(String s) {
        if (s.isBlank()) throw new IllegalArgumentException("Rong o ban ghi");
        return Integer.parseInt(s);
    }

    static void xuLyLoBangHamCoTen(List&lt;String&gt; ds) {
        ds.stream().map(TinhHuongThucTe::phanTichSo).toList();
    }

    static void inHaiKhungDau(String nhan, Runnable tacVu) {
        try { tacVu.run(); }
        catch (RuntimeException e) {
            System.out.println(nhan + ": " + e);
            StackTraceElement[] st = e.getStackTrace();
            for (int i = 0; i &lt; Math.min(2, st.length); i++) System.out.println("    at " + st[i]);
        }
    }

    <span class="tok-comment">// Kịch bản 2: Cleaner action bắt 'this' ghim chết 10 x 2 MB = 20 MB trong RAM</span>
    static class PhienTaiLieu {
        final String ma;
        final byte[] boDem = new byte[2 * 1024 * 1024]; <span class="tok-comment">// 2 MB</span>
        PhienTaiLieu(String ma) { this.ma = ma; }

        Runnable taoHanhDongSai(AtomicInteger demDaDon) {
            <span class="tok-comment">// SAI: đọc this.ma trong lambda -&gt; bắt trọn PhienTaiLieu (arg$1)!</span>
            return () -&gt; { if (this.ma != null) demDaDon.incrementAndGet(); };
        }

        Runnable taoHanhDongDung(AtomicInteger demDaDon) {
            <span class="tok-comment">// ĐÚNG: tách String maRieng ra biến cục bộ -&gt; KHÔNG bắt 'this'</span>
            String maRieng = this.ma;
            return () -&gt; { if (maRieng != null) demDaDon.incrementAndGet(); };
        }
    }

    static String moTaTruong(Object o) {
        Field[] fs = o.getClass().getDeclaredFields();
        return Arrays.stream(fs).map(f -&gt; f.getType().getSimpleName() + " " + f.getName()).toList().toString();
    }

    static void chayKichBanCleaner(String nhan, boolean batThis) throws InterruptedException {
        final int SO_PHIEN = 10;
        AtomicInteger demDaDon = new AtomicInteger();
        List&lt;WeakReference&lt;PhienTaiLieu&gt;&gt; refs = new ArrayList&lt;&gt;();
        String truongMau = "";
        for (int i = 0; i &lt; SO_PHIEN; i++) {
            PhienTaiLieu p = new PhienTaiLieu("doc-" + i);
            Runnable action = batThis ? p.taoHanhDongSai(demDaDon) : p.taoHanhDongDung(demDaDon);
            if (i == 0) truongMau = action.getClass().getName().replaceAll("/0x[0-9a-f]+", "/0x...") + " fields=" + moTaTruong(action);
            CLEANER.register(p, action);
            refs.add(new WeakReference&lt;&gt;(p));
        }
        for (int r = 0; r &lt; 8; r++) { System.gc(); Thread.sleep(25); if (demDaDon.get() == SO_PHIEN) break; }
        long conSong = refs.stream().filter(w -&gt; w.get() != null).count();
        System.out.printf("%-22s | %s%n", nhan, truongMau);
        System.out.printf("  -&gt; da don: %2d/%d | con ghim trong RAM: %2d doi tuong (~%2d MB)%n",
                demDaDon.get(), SO_PHIEN, conSong, conSong * 2);
    }

    public static void main(String[] args) throws InterruptedException {
        System.out.println("== Kich ban 1: Doc stack trace lambda$ vs ham co ten ==");
        List&lt;String&gt; dauVao = List.of("100", "   ");
        inHaiKhungDau("Inline lambda", () -&gt; xuLyLoBangLambda(dauVao));
        inHaiKhungDau("Method ref   ", () -&gt; xuLyLoBangHamCoTen(dauVao));

        System.out.println("&#92;n== Kich ban 2: Cleaner action bat 'this' (10 phien x 2 MB = 20 MB) ==");
        chayKichBanCleaner("SAI (bat this.ma)", true);
        chayKichBanCleaner("DUNG (tach maRieng)", false);
    }
}</code></pre>
<div class="out">== Kich ban 1: Doc stack trace lambda$ vs ham co ten ==
Inline lambda: java.lang.IllegalArgumentException: Rong o ban ghi
    at TinhHuongThucTe.lambda$xuLyLoBangLambda$0(07-tinh-huong-thuc-te.java:15)
    at java.base/java.util.stream.ReferencePipeline$3$1.accept(ReferencePipeline.java:197)
Method ref   : java.lang.IllegalArgumentException: Rong o ban ghi
    at TinhHuongThucTe.phanTichSo(07-tinh-huong-thuc-te.java:21)
    at java.base/java.util.stream.ReferencePipeline$3$1.accept(ReferencePipeline.java:197)

== Kich ban 2: Cleaner action bat 'this' (10 phien x 2 MB = 20 MB) ==
SAI (bat this.ma)      | TinhHuongThucTe$PhienTaiLieu$$Lambda/0x... fields=[PhienTaiLieu arg$1, AtomicInteger arg$2]
  -&gt; da don:  0/10 | con ghim trong RAM: 10 doi tuong (~20 MB)
DUNG (tach maRieng)    | TinhHuongThucTe$PhienTaiLieu$$Lambda/0x... fields=[String arg$1, AtomicInteger arg$2]
  -&gt; da don: 10/10 | con ghim trong RAM:  0 doi tuong (~ 0 MB)</div>
<p>Cách đọc nhanh hai dấu vết này khi điều tra lỗi: (1) trong stack trace, khung <code>lambda$xuLyLoBangLambda$0(tệp:15)</code> cho biết hàm bao ngoài (<code>xuLyLoBangLambda</code>), số thứ tự lambda tính từ 0 và đúng dòng nguồn — còn tách thành <code>phanTichSo</code> đưa thẳng tên thao tác nghiệp vụ lên khung trên cùng; (2) trong heap dump (Eclipse MAT <em>Path to GC Roots</em>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">bài 12.4</a>), hễ thấy <code>CleanerImpl</code> hay bảng listener đang giữ <code>...$$Lambda/0x...</code> với <code>arg$1</code> trỏ vào <code>PhienTaiLieu</code> là biết ngay lambda đã bắt <code>this</code> — chỉ cần kéo <code>String maRieng = this.ma;</code> ra khỏi lambda là đổi ngay từ <code>0/10</code> được dọn (~20 MB bị ghim) sang <code>10/10</code> được dọn (~0 MB còn kẹt).</p>
<div class="note-ct"><strong>Nối sang CTCache &amp; Chương 6:</strong> ở bài tiếp theo (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">bài 6.2</a>) và mốc dự án Chương 6, bạn sẽ truyền lambda và method reference vào pipeline Stream và <code>Collector</code> tự viết để tính thống kê trực tiếp cho CTCache (tỉ lệ trúng cache, top-K khoá nóng, phân bố kích thước). Nắm chắc lambda nào không bắt biến, lambda nào bắt <code>this</code> giúp đường ống thống kê chạy nhẹ RAM và không rò rỉ đối tượng phiên làm việc.</div>

<h3>9. Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>(Fresher) "Vì sao lambda không bắt biến dùng lại một đối tượng còn lambda có bắt biến cấp phát đối tượng mới mỗi lần — và đọc một trường <code>static</code> có bị tính là bắt biến không?"</strong><br>
<em>Câu trả lời mẫu:</em> Lambda không bắt biến không mang dữ liệu riêng theo từng lần gọi, nên <code>LambdaMetafactory</code> gắn <code>ConstantCallSite</code> vào đúng một thể hiện singleton của hidden class sinh lúc chạy. Lambda bắt biến phải chép biến cục bộ hoặc <code>this</code> vào các trường <code>private final arg$1..arg$K</code>, nên mỗi lần dòng đó chạy phải cấp phát một đối tượng mới. Đọc trường <code>static</code> (hay <code>static final</code>) <em>không</em> tính là bắt biến vì phương thức tách thân đọc trực tiếp bằng lệnh <code>getstatic</code> — nên vẫn dùng lại một singleton duy nhất.<br>
<em>Câu hỏi đào sâu "vì sao":</em> "Vậy có an toàn khi so sánh hai lambda không bắt biến bằng <code>==</code> hoặc khoá bằng <code>synchronized(lambda)</code> không?" → <strong>Không!</strong> JLS §15.27.4 và Javadoc của <code>LambdaMetafactory</code> khẳng định rõ danh tính đối tượng lambda không được đặc tả cố định; dựa vào <code>==</code> hay khoá monitor lên lambda là lỗi thiết kế.<br>
<em>Lỗi hay gặp:</em> Nói "hễ lambda đọc biến nào ngoài dấu ngoặc là bắt biến và cấp phát mới mỗi lần" (quên mất trường <code>static</code> không hề bị bắt).</li>

<li><strong>(1–2 năm) "<code>() -&gt; user.getName()</code> và <code>user::getName</code> lúc chạy có giống hệt nhau 100% không?"</strong><br>
<em>Câu trả lời mẫu:</em> Không. Với bound method reference <code>user::getName</code>, <code>javac</code> đánh giá biểu thức <code>user</code> <strong>ngay lúc tạo</strong> và chèn sẵn <code>Objects.requireNonNull(user)</code> trước lệnh <code>invokedynamic</code>. Nếu <code>user</code> đang <code>null</code>, <code>user::getName</code> ném <code>NullPointerException</code> ngay lập tức khi dựng <code>Supplier</code>, trong khi <code>() -&gt; user.getName()</code> chỉ ném nếu sau này có ai gọi <code>.get()</code>. Ngoài ra, nếu biểu thức có thể thay đổi (ví dụ <code>holder.get()::getName</code>), method reference chụp cố định đối tượng ở thời điểm tạo, còn lambda gọi lại <code>holder.get()</code> ở mỗi lần chạy.<br>
<em>Câu hỏi đào sâu "vì sao":</em> "Có phải MỌI method reference đều không sinh phương thức phụ <code>lambda$...</code> trong tệp class không?" → Thường đúng (với <code>String::length</code>, <code>javac</code> truyền thẳng <code>REF_invokeVirtual String.length</code> cho <code>LambdaMetafactory</code>), nhưng <strong>không phải tất cả</strong>: <code>javac</code> vẫn sinh hàm phụ <code>lambda$</code> cho tạo mảng (<code>String[]::new</code> cần <code>anewarray</code>), varargs adaptation (ví dụ <code>BiFunction&lt;String, String, String&gt; = String::formatted</code>), gọi <code>super::method</code>, hoặc receiver thuộc kiểu giao (intersection type).<br>
<em>Lỗi hay gặp:</em> Trả lời "method reference chỉ là đường cú pháp, bytecode và hành vi giống hệt lambda".</li>

<li><strong>(1–2 năm) "Vì sao không truyền thẳng phương thức ném <code>IOException</code> vào <code>Stream.map()</code> được, và ở dự án thật bạn xử lý thế nào?"</strong><br>
<em>Câu trả lời mẫu:</em> <code>Stream.map()</code> nhận <code>Function&lt;T, R&gt;</code> mà hàm <code>apply(T)</code> không khai báo checked exception nào; theo JLS §8.4.8.3, bản cài đặt không được ném checked exception rộng hơn interface. Trong thực tế có ba cách: (a) xử lý tại chỗ kèm giá trị dự phòng nếu có cách hồi phục hợp lý; (b) viết một <code>ThrowingFunction</code> nhỏ bọc sang <code>UncheckedIOException</code> hoặc domain <code>RuntimeException</code> và giữ nguyên <code>cause</code>; (c) với xử lý lô không muốn 1 phần tử lỗi làm dừng cả 999 phần tử còn lại, ánh xạ sang một <code>sealed interface Result&lt;T&gt;</code>.<br>
<em>Câu hỏi đào sâu "vì sao":</em> "Sao không gắn Lombok <code>@SneakyThrows</code> cho gọn hết mọi chỗ?" → Vì sneaky throw lợi dụng type erasure để ném thẳng checked exception không khai báo: <code>catch (RuntimeException)</code> bắt hụt, và <code>@Transactional</code> mặc định của Spring chỉ rollback với unchecked exception/<code>Error</code>.<br>
<em>Lỗi hay gặp:</em> Bắt <code>IOException</code> trong lambda rồi chỉ <code>e.printStackTrace()</code> và trả về <code>null</code> (nuốt lỗi và gây <code>NullPointerException</code> ở bước sau).</li>

<li><strong>(3–4 năm) "Hãy đi từng bước vòng đời một biểu thức lambda từ lúc <code>javac</code> biên dịch tới khi JVM thực thi — và lambda nhanh hơn hay chậm hơn lớp ẩn danh?"</strong><br>
<em>Câu trả lời mẫu:</em> Lúc biên dịch, <code>javac</code> tách thân lambda thành một phương thức tổng hợp trong lớp chứa (<code>private static</code> nếu không dùng <code>this</code>, ghép biến cục bộ bị bắt lên đầu; <code>private</code> instance nếu có dùng <code>this</code>), thay biểu thức bằng một lệnh <code>invokedynamic</code> và ghi mục <code>BootstrapMethods</code> trỏ tới <code>LambdaMetafactory.metafactory</code> (hoặc <code>altMetafactory</code> nếu cần <code>Serializable</code>/marker/bridge). Lần chạy đầu tiên (pha Linkage), JVM gọi <code>metafactory</code> → <code>InnerClassLambdaMetafactory</code> sinh một hidden class (JEP 371) cùng tổ nestmate (JEP 181) và trả về <code>CallSite</code>. Ở pha Capture, call site không bắt biến trả singleton dựng sẵn, còn call site bắt biến khởi tạo đối tượng hidden class với <code>arg$1..arg$K</code>. Ở pha Invocation, hidden class <code>checkcast</code> đối số rồi gọi thẳng phương thức tách thân. Về tốc độ: <strong>lúc khởi động (lần chạm đầu)</strong> mỗi call site tốn chi phí liên kết và sinh hidden class <code>$$Lambda</code> (định tính vài ms đến vài chục ms khi khởi động; quan sát được bằng <code>-Xlog:class+load</code> và giảm được nhờ CDS/AppCDS lưu sẵn lớp proxy lambda), còn <strong>sau khi đã làm nóng</strong> thì C2 JIT inline cả hai bên nên tốc độ gần như ngang nhau (lambda không bắt biến còn tiết kiệm cấp phát đối tượng).<br>
<em>Câu hỏi đào sâu "vì sao":</em> "Vì sao Java 8 không biên dịch thẳng lambda thành lớp ẩn danh cho nhanh?" → Vì sinh sẵn tệp <code>.class</code> làm phình JAR, vẫn tốn I/O classloader và kiểm chứng khi dùng lần đầu, và đóng băng chiến lược dịch trong bytecode; <code>invokedynamic</code> hoãn việc tạo lớp tới lần dùng đầu và cho phép các bản JDK mới hơn nâng cấp chiến lược (như chuyển sang JEP 371 hidden class ở Java 15 hay lưu trữ CDS/AppCDS qua <code>LambdaProxyClassArchive</code>) mà không cần biên dịch lại tệp <code>.class</code> cũ.<br>
<em>Lỗi hay gặp:</em> Khẳng định "lambda luôn nhanh hơn kể cả lúc khởi động" (quên chi phí liên kết lần chạm đầu) hoặc nói "JVM tạo tệp <code>.class</code> mới trên đĩa cho mỗi lambda".</li>

<li><strong>(3–4 năm) "Lambda có thể gây rò rỉ bộ nhớ cho đối tượng bao ngoài không? So với lớp ẩn danh trên Java 8/17 và Java 21 có gì khác?"</strong><br>
<em>Câu trả lời mẫu:</em> Có. Bất kỳ lambda nào đụng tới <code>this</code> hoặc một trường/hàm instance của lớp bao ngoài đều bắt <code>this</code> vào trường <code>private final Outer arg$1</code> của hidden class. Nếu lambda đó được đăng ký vào cache, event bus, lịch hẹn giờ hay <code>Cleaner</code> sống lâu, cả đối tượng ngoài (và mọi bộ đệm nó giữ) sẽ không bao giờ bị GC thu hồi. Trên Java 8–17, <code>javac</code> <em>luôn</em> sinh <code>this$0</code> cho lớp ẩn danh trong hàm instance kể cả khi không dùng lớp ngoài, còn lambda không bắt biến thì không. Từ JDK 18 trở lên, <code>javac</code> bỏ <code>this$0</code> dư ở lớp ẩn danh không <code>Serializable</code> (đã kiểm chứng bằng <code>javac --release 17</code> so với <code>--release 21</code> trên JDK 21.0.9) — <strong>trừ lớp ẩn danh <code>Serializable</code></strong> vẫn giữ <code>this$0</code>. Và với <em>cả hai</em>, chỉ cần đọc một trường instance là bắt trọn đối tượng ngoài; cách phòng là tách riêng giá trị cần dùng ra biến cục bộ trước khi tạo lambda.<br>
<em>Câu hỏi đào sâu "vì sao":</em> "Trên production bạn kiểm chứng lỗi rò rỉ này thế nào?" → Xuất heap dump (<code>jcmd &lt;pid&gt; GC.heap_dump</code>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">bài 12.4</a>), mở đường dẫn tới GC Roots (Path to GC Roots) trong Eclipse MAT cho lớp bị giữ lại, sẽ thấy một đối tượng <code>$$Lambda</code> có trường <code>arg$1</code> đang nắm chặt thể hiện bị rò.<br>
<em>Lỗi hay gặp:</em> Khẳng định "lambda không bao giờ giữ tham chiếu lớp ngoài vì nó dịch thành hàm static" hoặc nói "JDK 18+ bỏ <code>this$0</code> cho <em>mọi</em> lớp ẩn danh" (quên ngoại lệ lớp <code>Serializable</code>).</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Biên dịch và chạy <code>01-lambda-bytecode.java</code> kèm cờ <code>-Djdk.invoke.LambdaMetafactory.dumpProxyClassFiles</code>. Thêm một lambda thứ năm bắt <strong>hai</strong> biến cục bộ (<code>int a</code> và <code>String b</code>), chạy lại rồi dùng <code>javap -c -p</code> soi tệp hidden class vừa xuất để thấy tận mắt hai trường <code>arg$1</code> và <code>arg$2</code>.</li>
<li>Trong <code>02-bat-bien-va-tai-dung.java</code>, thêm một hàm trả về lambda đọc <code>this.heSoInstance</code> so với phiên bản tách <code>int h = this.heSoInstance;</code> ra biến cục bộ trước. Dùng <code>inTruong(...)</code> xác nhận bản đầu bắt <code>BatBienVaTaiDung arg$1</code> còn bản sau chỉ bắt <code>int arg$1</code>.</li>
<li>Trong <code>03-bon-loai-method-ref.java</code>, thêm một unbound method reference <code>String::concat</code> gán vào <code>BiFunction&lt;String, String, String&gt;</code>, biên dịch rồi chạy <code>javap -c -p -v</code> để xác nhận <code>BootstrapMethods</code> trỏ trực tiếp tới <code>REF_invokeVirtual java/lang/String.concat</code> mà không sinh hàm phụ <code>lambda$</code>.</li>
<li>Mở rộng <code>05-checked-exception.java</code> bằng một hàm bọc <code>bocRuntime</code> chuyển mọi checked <code>Exception</code> sang <code>IllegalStateException(e)</code>, thử với danh sách chứa dòng cấu hình hỏng và kiểm tra rằng <code>catch (RuntimeException e)</code> bắt được cùng <code>e.getCause()</code> là <code>IOException</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn nhìn thấy <code>arg$1</code> và <code>arg$2</code> trong hidden class xuất ra đĩa, <code>inTruong</code> in <code>fields=[int arg$1]</code> sau khi tách trường, <code>javap</code> hiện trực tiếp <code>REF_invokeVirtual java/lang/String.concat</code>, và <code>bocRuntime</code> giữ nguyên <code>IOException</code> ở <code>getCause()</code> khi bắt bằng <code>catch (RuntimeException)</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">invokedynamic (lệnh gọi động)</span><span class="v">Lệnh bytecode JVM hoãn việc liên kết điểm gọi tới lần chạy đầu tiên thông qua một bootstrap method.</span></div>
<div class="kv"><span class="k">LambdaMetafactory (nhà máy sinh lambda)</span><span class="v">Lớp bootstrap chuẩn của JDK (<code>metafactory</code> / <code>altMetafactory</code>) biến <code>MethodHandle</code> của lambda thành <code>CallSite</code> tạo đối tượng giao diện hàm.</span></div>
<div class="kv"><span class="k">Desugared method (phương thức tách thân)</span><span class="v">Phương thức riêng tư tổng hợp (<code>lambda$...</code>) do <code>javac</code> sinh ngay trong lớp bao ngoài để chứa phần thân của lambda.</span></div>
<div class="kv"><span class="k">Hidden class (lớp ẩn — JEP 371)</span><span class="v">Lớp định nghĩa động lúc chạy (tên kết thúc bằng <code>/0x...</code>, <code>isHidden() == true</code>), không tra được theo tên và có thể được GC dỡ bỏ độc lập.</span></div>
<div class="kv"><span class="k">Capturing vs. stateless lambda (bắt biến vs. không bắt biến)</span><span class="v">Lambda không bắt biến dùng lại một singleton duy nhất; lambda bắt biến cục bộ hoặc <code>this</code> cấp phát đối tượng mới mang các trường <code>arg$i</code> mỗi lần chạy.</span></div>
<div class="kv"><span class="k">Bound method reference (tham chiếu phương thức gắn đối tượng)</span><span class="v">Dạng <code>expr::instanceMethod</code> — tính <code>expr</code> ngay lúc tạo kèm lệnh <code>Objects.requireNonNull</code> do <code>javac</code> chèn sẵn.</span></div>
<div class="kv"><span class="k">Lexical <code>this</code> (<code>this</code> theo phạm vi từ vựng)</span><span class="v">Bên trong lambda, <code>this</code> trỏ tới đối tượng lớp bao ngoài (không phải bản thân lambda), và không được khai báo trùng tên biến cục bộ.</span></div>
<div class="kv"><span class="k">SerializedLambda (dạng tuần tự hoá của lambda)</span><span class="v">Đối tượng đại diện do <code>writeReplace()</code> trả về cho lambda <code>Serializable</code>, chứa metadata hàm thực thi và mảng <code>capturedArgs</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><code>javac</code> không sinh tệp <code>Outer$1.class</code> cho lambda: nó tách thân lambda thành một phương thức riêng tư tổng hợp (<code>static</code> nếu không dùng <code>this</code>) và đặt lệnh <code>invokedynamic</code> nối tới <code>LambdaMetafactory</code> để dựng hidden class (JEP 371) ở lần chạy đầu tiên.</li>
<li>Lambda không bắt biến — bao gồm cả lambda đọc trường <code>static</code> — dùng lại đúng một đối tượng singleton, còn lambda có bắt biến cấp phát đối tượng mới mỗi lần (16 byte mỗi đối tượng khi bắt 1 <code>int</code> với Compressed OOPs); tuyệt đối không dùng <code>==</code> hay <code>synchronized</code> trên lambda.</li>
<li>Đa số method reference gắn thẳng <code>MethodHandle</code> mà không sinh hàm phụ <code>lambda$...</code> (các ngoại lệ gồm tạo mảng như <code>String[]::new</code>, varargs adaptation như <code>BiFunction&lt;String, String, String&gt; = String::formatted</code>, <code>super::m</code> và receiver kiểu giao); bound method reference (<code>expr::m</code>) tính <code>expr</code> ngay lúc tạo kèm <code>Objects.requireNonNull</code>.</li>
<li>Lambda có <code>this</code> theo phạm vi bao ngoài và không che bóng biến; chỉ cần đọc một trường instance trong lambda sống lâu là bắt trọn cả đối tượng ngoài vào <code>arg$1</code> — hãy tách giá trị nhỏ cần dùng ra biến cục bộ trước để tránh rò rỉ bộ nhớ.</li>
<li>Xử lý checked exception trong lambda bằng hồi phục tại chỗ, bọc qua <code>ThrowingFunction</code> + <code>UncheckedIOException</code>/domain exception, hoặc kiểu kết quả <code>sealed</code> của Java 21 — tránh sneaky throw ở hàm <code>@Transactional</code> vì nó lọt qua <code>catch (RuntimeException)</code> và làm vỡ rollback mặc định của Spring.</li>
<li>Tránh dùng lambda <code>Serializable</code> trong cache, hàng đợi và RPC: <code>SerializedLambda</code> làm lộ bí mật/trạng thái bị bắt kèm và dễ gãy khi refactor mã.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/LambdaMetafactory.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Java 21 Javadoc — LambdaMetafactory</span><span class="lc-sub">Đặc tả chính thức của metafactory, altMetafactory, ba pha Linkage/Capture/Invocation, các cờ và cảnh báo về danh tính đối tượng lambda.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java Language Specification 21 — Chương 15 (§15.13 &amp; §15.27)</span><span class="lc-sub">Quy tắc chuẩn về thứ tự tính method reference, kiểm null ngay lúc tạo, bắt biến effectively final và phạm vi từ vựng của lambda.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-6.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">JVM Specification 21 — Chương 6 (invokedynamic)</span><span class="lc-sub">Cách JVM phân giải điểm gọi động, gọi bootstrap method đúng một lần và lưu đệm CallSite trả về.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/181" target="_blank" rel="noopener">
  <span class="lc-ico">🧬</span>
  <span class="lc-body"><span class="lc-title">JEP 181 — Nest-Based Access Control</span><span class="lc-sub">Giải thích vì sao hidden class của lambda gọi thẳng được phương thức private của lớp bao ngoài mà không cần phương thức cầu nối tổng hợp.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.2 — Streams from the inside: pipeline stages, Spliterator, custom Collectors, parallel streams and Gatherers|||6.2 — Stream từ bên trong: các tầng pipeline, Spliterator, Collector tự viết, parallel stream và Gatherer",
      slug: "jvc-6-2-stream-ben-trong",
      type: "LESSON",
      isFreePreview: true,
      description: "Mổ xẻ AbstractPipeline, chuỗi đẩy Sink và cờ StreamOpFlag trên JDK 21; chứng minh tối ưu SIZED bỏ qua peek().count(), đọc 8 đặc tính Spliterator từ mã nguồn OpenJDK, so sánh thao tác có trạng thái có/không thứ tự, tự viết Collector với bẫy IDENTITY_FINISH và CONCURRENT, đo chất lượng tách nhánh cùng cách ly ForkJoinPool, đối chiếu Stream.toList() với Collectors.toUnmodifiableList() và tìm hiểu Stream Gatherers (JEP 485, JDK 24).",
      // tiêu đề Gemini đề xuất (chưa dùng): 6.2 — Streams inside: pipeline stages, Spliterator, Collectors, parallel & Gatherers|||6.2 — Stream bên trong: pipeline, Spliterator, Collector, parallel & Gatherer
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.2 · Streams from the inside</span>
<h2>A Stream is a doubly-linked pipeline of <code>AbstractPipeline</code> stages, <code>Sink</code> chains and <code>Spliterator</code> flags — not a collection in disguise</h2>
<p class="lead">Every Java backend developer can chain <code>filter().map().toList()</code>. Yet in a 3–4-year interview — or when a seemingly harmless <code>peek().count()</code> silently stops executing, a <code>parallelStream()</code> on a <code>LinkedList</code> lags behind a parallel <code>ArrayList</code> (or <code>LongStream.iterate(...).parallel()</code> runs slower than a single-threaded loop), or a shared <code>ForkJoinPool.commonPool()</code> stalls unrelated requests in production — surface syntax cannot save you. This lesson opens the hood of <code>java.util.stream</code> on JDK 21: you will inspect real <code>AbstractPipeline</code> stages and <code>Sink</code> bytecode, decode all eight <code>Spliterator</code> characteristics from OpenJDK source, trace why stateful barriers break parallelism unless you understand <code>unordered()</code>, build a thread-safe custom <code>Collector&lt;T, A, R&gt;</code> from scratch, isolate parallel streams from <code>commonPool</code>, compare <code>Stream.toList()</code> against <code>Collectors.toUnmodifiableList()</code> down to <code>ImmutableCollections.java</code>, and understand how <strong>Stream Gatherers (JEP 485, JDK 24)</strong> complete the Stream architecture.</p>

<h3>What you will be able to do</h3>
<ul>
<li>Trace how <code>AbstractPipeline</code> links intermediate stages into a doubly-linked list and builds a push-based <code>Sink</code> chain in reverse (<code>wrapSink</code>) only when a terminal operation runs — and explain why <code>list.stream().peek(...).count()</code> skips <code>peek()</code> on JDK 9+.</li>
<li>Read all eight bitmask flags of <code>Spliterator</code> from OpenJDK 21 source (<code>Spliterator.java</code>, <code>ArrayList.java</code>), explain why <code>ArrayList</code> splits in half in O(1) while <code>LinkedList</code> copies batches of 1,024 into arrays, and write a custom splittable <code>Spliterator</code>.</li>
<li>Distinguish stateless vs. stateful intermediate stages (bounded vs. unbounded), prove how <code>SORTED</code> and <code>DISTINCT</code> flags eliminate redundant work, and measure how <code>.unordered()</code> accelerates parallel <code>distinct()</code> and <code>limit()</code>.</li>
<li>Author a custom <code>Collector&lt;T, A, R&gt;</code> with its five components and three <code>Characteristics</code> flags, and diagnose the exact failure modes of misusing <code>IDENTITY_FINISH</code> and <code>CONCURRENT</code>.</li>
<li>Decide with evidence when parallel streams actually win (NQ model + splitting quality), isolate CPU-heavy streams on a dedicated <code>ForkJoinPool</code>, and prevent <code>commonPool</code> starvation and denial-of-service in web servers.</li>
<li>Explain the exact internal and null-handling differences between <code>Stream.toList()</code>, <code>Collectors.toList()</code>, and <code>Collectors.toUnmodifiableList()</code>, use <code>Stream.mapMulti</code> on JDK 21, and explain the four parts and five built-in factories of <strong>Stream Gatherers (JEP 485, JDK 24)</strong>.</li>
</ul>

<div class="callout ok"><p>↪ Already covered on this site: <a href="/courses/spring-boot/learn?lessonSlug=sb-2-1-stream-api">Spring Boot — 2.1 Stream API</a> introduces everyday Stream syntax (<code>filter</code>, <code>map</code>, <code>reduce</code>, <code>groupingBy</code>, <code>toMap</code>), surface laziness, single-use rules, the classic <code>ArrayList</code> parallel race, and why blocking I/O must not enter <code>parallelStream()</code>. <a href="/courses/spring-boot/learn?lessonSlug=sb-2-2-optional">Spring Boot — 2.2 Optional and null-safety</a> covers <code>Optional</code>, and <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs2-on">PRO192 — CS.2 exercises</a> practices JDK 8 streams. This lesson <strong>does not repeat</strong> those basics or their examples; we open JDK 21 internals, bytecode, OpenJDK source files, custom collectors, and JDK 24 Gatherers.</p></div>

<h3>0. Setup and step-by-step runs</h3>
<p>You only need JDK 21 (<code>java -version</code> prints 21). Save the six standalone demo files below into a working folder and run them in order. Demo 1 uses <code>--add-opens java.base/java.util.stream=ALL-UNNAMED</code> solely to inspect private fields of <code>AbstractPipeline</code> for learning; never add that flag to production code just to poke JDK internals:</p>
<pre><code class="language-bash">java --add-opens java.base/java.util.stream=ALL-UNNAMED 01-pipeline-va-co.java  <span class="tok-comment"># section 1: stages, SIZED count, flatMap cancel</span>
javap -c -p java.util.stream.AbstractPipeline                                    <span class="tok-comment"># section 1: wrapSink bytecode</span>
javap -c -p 'java.util.stream.ReduceOps$5'                                       <span class="tok-comment"># section 1: count() SIZED short-circuit</span>
java 02-spliterator-va-dac-tinh.java                                             <span class="tok-comment"># section 2: 8 flags, trySplit, SORTED, custom Spliterator</span>
java 03-stateful-va-unordered.java                                               <span class="tok-comment"># section 3: DISTINCT skip, ordered vs unordered parallel</span>
java 04-custom-collector.java                                                    <span class="tok-comment"># section 4: custom Collector, IDENTITY_FINISH &amp; CONCURRENT traps</span>
java 05-parallel-spliterator-va-pool.java                                        <span class="tok-comment"># section 5: splitting cost &amp; custom ForkJoinPool isolation</span>
java 06-tolist-va-mapmulti.java                                                  <span class="tok-comment"># section 6: Stream.toList vs Collectors, mapMulti</span>
javap -c -p java.util.stream.ReferencePipeline                                   <span class="tok-comment"># section 6: ReferencePipeline.toList() bytecode</span></code></pre>
<p>Every output block below is copied verbatim from runs on the author's machine (<strong>JDK 21.0.9, macOS arm64, 10 cores</strong> — exact timings in milliseconds and unordered parallel element order will differ on your machine, while the architecture and behavior stay the same).</p>

<h3>1. Inside a Stream pipeline: <code>AbstractPipeline</code>, <code>Sink</code> chains, <code>StreamOpFlag</code> and short-circuiting</h3>
<p>Everyday analogy: think of building a custom conveyor belt in a factory. When you write <code>list.stream().filter(...).map(...).sorted()</code>, <strong>no goods move on any belt yet</strong>. You are only stapling specification cards together in order (Stage 0 → Stage 1 → Stage 2 → Stage 3). The moment you call a terminal operation like <code>toList()</code> or <code>findFirst()</code>, the foreman walks <strong>backward</strong> from the packing box to the loading dock, wiring each station's output spout directly into the next station's funnel. Only after that funnel chain is wired does the loading dock push items one by one down the pipe — and if the packing box raises a "stop, I got what I needed" flag, the loading dock immediately stops pushing.</p>
<p>Before diving into the internals, map those factory pieces to four exact JDK classes you will see below: a <strong><code>Sink</code></strong> is a data-receiving funnel with three core methods — <code>begin(size)</code> to prepare, <code>accept(elem)</code> to receive one item, and <code>end()</code> to wrap up (plus <code>cancellationRequested()</code> to signal early stop); a <strong><code>Sink.ChainedReference</code></strong> is a wrapper <code>Sink</code> that processes an item and forwards it to the next <code>Sink</code> downstream; and each stage node in <code>AbstractPipeline</code> is either a <strong><code>Head</code></strong> (the source stage at depth 0), a <strong><code>StatelessOp</code></strong> (an intermediate stage like <code>filter</code> or <code>map</code> that handles each item independently), or a <strong><code>StatefulOp</code></strong> (a stage like <code>sorted</code> or <code>distinct</code> that must remember past items).</p>
<p>Inside <code>java.util.stream</code>, every Stream object is an instance of <code>AbstractPipeline</code> (for object streams, its subclass <code>ReferencePipeline</code>). Each stage stores four key fields you can verify with <code>javap -p java.util.stream.AbstractPipeline</code>: <code>sourceStage</code> (pointer to the head), <code>previousStage</code> and <code>nextStage</code> (forming a doubly-linked list), <code>depth</code> (0 for <code>Head</code>, 1 for the first intermediate op, and so on), and <code>combinedFlags</code> (an integer bitmask of <code>StreamOpFlag</code> values accumulated from head to that stage).</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Phase 1 · Build</span><span class="lz-t">Doubly-linked <code>AbstractPipeline</code></span><span class="lz-d"><code>Head</code> (depth 0) → <code>StatelessOp</code> (<code>filter</code>, depth 1) → <code>StatelessOp</code> (<code>map</code>, depth 2) → <code>StatefulOp</code> (<code>sorted</code>, depth 3). Calling each method allocates one tiny stage node and computes <code>combinedFlags</code>; zero elements are touched.</span></div>
<div class="lz-step"><span class="lz-k">Phase 2 · Wire</span><span class="lz-t">Reverse <code>wrapSink()</code></span><span class="lz-d">When a terminal op calls <code>evaluate()</code>, <code>AbstractPipeline.wrapSink(terminalSink)</code> walks backward from <code>depth</code> down to 1, calling <code>opWrapSink(prevFlags, sink)</code> so each stage wraps the downstream <code>Sink</code> into a <code>Sink.ChainedReference</code>.</span></div>
<div class="lz-step"><span class="lz-k">Phase 3 · Push</span><span class="lz-t"><code>begin</code> → <code>accept</code> → <code>end</code></span><span class="lz-d">The head calls <code>sink.begin(exactSize)</code>, drives the source <code>Spliterator</code> to push elements into <code>sink.accept(e)</code> (checking <code>sink.cancellationRequested()</code> when short-circuiting), and finishes with <code>sink.end()</code>.</span></div>
</div>

<p>Look at the real JDK 21 bytecode of <code>AbstractPipeline.wrapSink</code> and <code>ReduceOps$5</code> (the internal implementation of <code>Stream.count()</code>). Notice two crucial facts straight from the JVM:</p>
<pre><code class="language-bash">javap -c -p java.util.stream.AbstractPipeline   <span class="tok-comment"># excerpt: wrapSink</span>
javap -c -p 'java.util.stream.ReduceOps$5'      <span class="tok-comment"># excerpt: evaluateSequential of count()</span></code></pre>
<div class="out">  final &lt;P_IN&gt; java.util.stream.Sink&lt;P_IN&gt; wrapSink(java.util.stream.Sink&lt;E_OUT&gt;);
    Code:
       0: aload_1
       1: invokestatic  #133                // Method java/util/Objects.requireNonNull:(Ljava/lang/Object;)Ljava/lang/Object;
       4: pop
       5: aload_0
       6: astore_2
       7: aload_2
       8: getfield      #35                 // Field depth:I
      11: ifle          35
      14: aload_2
      15: aload_2
      16: getfield      #7                  // Field previousStage:Ljava/util/stream/AbstractPipeline;
      19: getfield      #32                 // Field combinedFlags:I
      22: aload_1
      23: invokevirtual #235                // Method opWrapSink:(ILjava/util/stream/Sink;)Ljava/util/stream/Sink;
      26: astore_1
      27: aload_2
      28: getfield      #7                  // Field previousStage:Ljava/util/stream/AbstractPipeline;
      31: astore_2
      32: goto          7
      35: aload_1
      36: areturn
…
  public &lt;P_IN&gt; java.lang.Long evaluateSequential(java.util.stream.PipelineHelper&lt;T&gt;, java.util.Spliterator&lt;P_IN&gt;);
    Code:
       0: aload_1
       1: aload_2
       2: invokevirtual #12                 // Method java/util/stream/PipelineHelper.exactOutputSizeIfKnown:(Ljava/util/Spliterator;)J
       5: lstore_3
       6: lload_3
       7: ldc2_w        #18                 // long -1l
      10: lcmp
      11: ifeq          19
      14: lload_3
      15: invokestatic  #20                 // Method java/lang/Long.valueOf:(J)Ljava/lang/Long;
      18: areturn
      19: aload_0
      20: aload_1
      21: aload_2
      22: invokespecial #26                 // Method java/util/stream/ReduceOps$ReduceOp.evaluateSequential:(Ljava/util/stream/PipelineHelper;Ljava/util/Spliterator;)Ljava/lang/Object;
      25: checkcast     #21                 // class java/lang/Long
      28: areturn</div>
<p>Read bytecode offsets <code>0..18</code> of <code>ReduceOps$5.evaluateSequential</code>. Before touching a single element, <code>count()</code> asks <code>exactOutputSizeIfKnown(spliterator)</code>. If the pipeline still carries the <code>SIZED</code> flag — meaning the source knows its exact count and no intermediate stage like <code>filter</code> or <code>flatMap</code> could add or drop elements — <code>count()</code> returns that <code>long</code> in <strong>O(1) time without running any <code>map</code> or <code>peek</code> stage at all</strong>! That optimization was introduced in JDK 9 and catches developers off guard every single week.</p>

<p>Let's prove all three behaviors live in <code>01-pipeline-va-co.java</code>: (1) inspect the actual linked <code>AbstractPipeline</code> stages and their flags, (2) verify <code>peek().count()</code> vs. <code>map().peek().count()</code> vs. <code>filter().peek().count()</code>, and (3) verify that JDK 21 properly short-circuits inner streams created by <code>flatMap</code> when followed by <code>findFirst()</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 01-pipeline-va-co.java — Inspect AbstractPipeline stages, SIZED count() elision, and flatMap short-circuiting</span>
import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.*;

class PipelineVaCo {
    record BanGhiCache(String khoa, int kichThuocByte, boolean trungCache) {}

    public static void main(String[] args) throws Exception {
        List&lt;BanGhiCache&gt; ds = List.of(
            new BanGhiCache("user:101", 240, true),
            new BanGhiCache("user:102", 1800, false),
            new BanGhiCache("order:9", 512, true),
            new BanGhiCache("user:103", 96, true),
            new BanGhiCache("session:7", 4096, false)
        );

        System.out.println("=== 1. Inspect AbstractPipeline doubly-linked stages ===");
        Stream&lt;String&gt; pipeline = ds.stream()
            .filter(BanGhiCache::trungCache)
            .map(BanGhiCache::khoa)
            .sorted();
        inChuoiTang(pipeline);

        System.out.println("&#92;n=== 2. SIZED optimization: peek() + count() skipped in JDK 9+ ===");
        AtomicInteger demKhongFilter = new AtomicInteger();
        long c1 = ds.stream()
            .peek(x -&gt; demKhongFilter.incrementAndGet())
            .count();
        System.out.println("list.stream().peek().count() = " + c1 + " | peek ran = " + demKhongFilter.get() + " times");

        AtomicInteger demCoMap = new AtomicInteger();
        long c2 = ds.stream()
            .map(BanGhiCache::khoa)
            .peek(x -&gt; demCoMap.incrementAndGet())
            .count();
        System.out.println("list.stream().map().peek().count() = " + c2 + " | peek ran = " + demCoMap.get() + " times");

        AtomicInteger demCoFilter = new AtomicInteger();
        long c3 = ds.stream()
            .filter(x -&gt; x.kichThuocByte() &gt; 0)
            .peek(x -&gt; demCoFilter.incrementAndGet())
            .count();
        System.out.println("list.stream().filter().peek().count() = " + c3 + " | peek ran = " + demCoFilter.get() + " times");

        System.out.println("&#92;n=== 3. Short-circuiting inside flatMap + findFirst (JDK 21) ===");
        AtomicInteger demInner = new AtomicInteger();
        Optional&lt;String&gt; timThay = List.of("A", "B", "C").stream()
            .flatMap(nhom -&gt; IntStream.rangeClosed(1, 5).mapToObj(i -&gt; {
                demInner.incrementAndGet();
                String ma = nhom + "-" + i;
                System.out.println("  inner produced: " + ma);
                return ma;
            }))
            .filter(ma -&gt; ma.equals("A-3"))
            .findFirst();
        System.out.println("findFirst = " + timThay.orElse("none") + " | total inner elements produced = " + demInner.get() + " / 15");
    }

    static void inChuoiTang(Stream&lt;?&gt; s) throws Exception {
        Class&lt;?&gt; ap = Class.forName("java.util.stream.AbstractPipeline");
        Field fPrev = ap.getDeclaredField("previousStage");
        Field fDepth = ap.getDeclaredField("depth");
        Field fFlags = ap.getDeclaredField("combinedFlags");
        Method mStateful = ap.getDeclaredMethod("opIsStateful");
        fPrev.setAccessible(true);
        fDepth.setAccessible(true);
        fFlags.setAccessible(true);
        mStateful.setAccessible(true);

        List&lt;Object&gt; stages = new ArrayList&lt;&gt;();
        Object cur = s;
        while (cur != null) {
            stages.add(cur);
            cur = fPrev.get(cur);
        }
        Collections.reverse(stages);

        for (Object st : stages) {
            int depth = fDepth.getInt(st);
            int flags = fFlags.getInt(st);
            String stateful = (depth == 0) ? "HEAD" : String.valueOf(mStateful.invoke(st));
            System.out.printf("  depth=%d | stateful=%-5s | combinedFlags=0x%04x | class=%s%n",
                depth, stateful, flags, st.getClass().getName());
        }
    }
}</code></pre>
<div class="out">=== 1. Inspect AbstractPipeline doubly-linked stages ===
  depth=0 | stateful=HEAD  | combinedFlags=0x005f | class=java.util.stream.ReferencePipeline$Head
  depth=1 | stateful=false | combinedFlags=0x009f | class=java.util.stream.ReferencePipeline$2
  depth=2 | stateful=false | combinedFlags=0x009a | class=java.util.stream.ReferencePipeline$3
  depth=3 | stateful=true  | combinedFlags=0x0096 | class=java.util.stream.SortedOps$OfRef

=== 2. SIZED optimization: peek() + count() skipped in JDK 9+ ===
list.stream().peek().count() = 5 | peek ran = 0 times
list.stream().map().peek().count() = 5 | peek ran = 0 times
list.stream().filter().peek().count() = 5 | peek ran = 5 times

=== 3. Short-circuiting inside flatMap + findFirst (JDK 21) ===
  inner produced: A-1
  inner produced: A-2
  inner produced: A-3
findFirst = A-3 | total inner elements produced = 3 / 15</div>
<p>Look closely at every section of that output:</p>
<ul>
<li><strong>Stage chain:</strong> <code>Head</code> (depth 0) is linked to <code>ReferencePipeline$2</code> (<code>filter</code>, stateless), <code>ReferencePipeline$3</code> (<code>map</code>, stateless), and <code>SortedOps$OfRef</code> (<code>sorted</code>, <code>stateful=true</code>). Notice how <code>combinedFlags</code> changes at each stage (<code>0x005f → 0x009f → 0x009a → 0x0096</code>): in <code>StreamOpFlag</code>, each flag occupies <strong>2 bits</strong> — <code>01</code> means SET (known true), <code>10</code> means CLEAR (known false), and <code>11</code> means unknown/preserve. The mini-table below decodes every transition:</li>
<li><strong><code>SIZED</code> elision:</strong> Both <code>list.stream().peek().count()</code> and <code>list.stream().map().peek().count()</code> ran <code>peek</code> <strong>0 times</strong>! Because <code>map</code> is strictly 1-to-1, it preserves <code>SIZED</code>, so <code>count()</code> never needed to iterate at all. Only after <code>filter</code> cleared <code>SIZED</code> did <code>peek</code> execute 5 times.</li>
<li><strong><code>flatMap</code> short-circuiting:</strong> Inside <code>flatMap</code>, JDK 21 checked <code>downstream.cancellationRequested()</code> and pushed elements via <code>tryAdvance</code> instead of dumping the entire inner stream, stopping right at <code>A-3</code> (3 / 15 elements). (On early JDK 8 builds, <code>flatMap</code> called <code>forEach</code> on the inner stream without checking cancellation, causing infamous bugs when flat-mapping infinite streams before <code>findFirst()</code>; JDK 10 fixed this.)</li>
</ul>

<table>
<thead><tr><th><code>StreamOpFlag</code> (2 bits each)</th><th>SET (<code>01</code>)</th><th>CLEAR (<code>10</code>)</th><th>Transition in Demo 1 (<code>0x005f → 0x009f → 0x009a → 0x0096</code>)</th></tr></thead>
<tbody>
<tr><td><code>SIZED</code> (bits 7–6)</td><td><code>0x40</code></td><td><code>0x80</code></td><td><code>Head</code> starts SET (<code>0x40</code>); <code>filter</code> flips it to CLEAR (<code>0x80</code>) ⇒ <code>0x005f → 0x009f</code>.</td></tr>
<tr><td><code>ORDERED</code> (bits 5–4)</td><td><code>0x10</code></td><td><code>0x20</code></td><td><code>Head</code> starts SET (<code>0x10</code>) and stays SET across all 4 stages.</td></tr>
<tr><td><code>SORTED</code> (bits 3–2)</td><td><code>0x04</code></td><td><code>0x08</code></td><td>Starts unknown (<code>0x0c</code>); <code>map</code> sets CLEAR (<code>0x08</code>) ⇒ <code>0x009a</code>; <code>sorted</code> flips to SET (<code>0x04</code>) ⇒ <code>0x0096</code>.</td></tr>
<tr><td><code>DISTINCT</code> (bits 1–0)</td><td><code>0x01</code></td><td><code>0x02</code></td><td>Starts unknown (<code>0x03</code>); <code>map</code> sets CLEAR (<code>0x02</code>) ⇒ <code>0x009a</code>, and it stays CLEAR at <code>sorted</code>.</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Putting business logic, metrics, or audit writes inside <code>peek()</code>.</strong> Developers sometimes write <code>orders.stream().peek(audit::save).count()</code> expecting to save every order and return the count. On JDK 9+ (including JDK 21), <code>count()</code> sees the <code>SIZED</code> flag and skips the entire pipeline — <strong>zero orders get saved, with no error and no warning</strong>. The Javadoc of <code>Stream.peek</code> notes it exists "mainly to support debugging", while the Javadoc of <code>Stream.count()</code> explicitly states that an implementation "may choose to not execute the stream pipeline… if it is capable of computing the count directly from the stream source." Put side effects in <code>forEach</code> or a plain <code>for</code> loop, never in <code>peek()</code>.</p></div>

<h3>2. <code>Spliterator</code>: the source splitter and the 8 characteristic bits driving every optimization</h3>
<p>Everyday analogy: an <code>Iterator</code> is a single librarian walking down a bookshelf reading one book at a time — you cannot hand half the shelf to a colleague. A <code>Spliterator</code> (<strong>Split + Iterator</strong>) is a team lead who can read one book at a time (<code>tryAdvance</code>), sweep the rest of the shelf in one tight loop (<code>forEachRemaining</code>), <strong>or split the shelf in half (<code>trySplit</code>)</strong> and hand the left half to another worker thread — while wearing up to <strong>eight status badges</strong> (<code>characteristics</code>) so downstream stages know upfront whether the shelf is already sorted, has no duplicates, has an exact count, or cannot mutate.</p>

<p>Open the actual JDK 21 source file <code>ngu-canh/jdk-src/Spliterator.java</code> (lines 492–590) and <code>ngu-canh/jdk-src/ArrayList.java</code> (lines 1663–1724). Here are the exact bitmask constants and how <code>ArrayListSpliterator</code> splits in O(1):</p>
<pre><code class="language-java"><span class="tok-comment">// Abbreviated &amp; annotated excerpt from OpenJDK 21: java/util/Spliterator.java (lines 492–590)</span>
public static final int ORDERED    = 0x00000010; <span class="tok-comment">// Defined encounter order (e.g., List, TreeSet)</span>
public static final int DISTINCT   = 0x00000001; <span class="tok-comment">// No two elements x, y satisfy x.equals(y) (e.g., Set)</span>
public static final int SORTED     = 0x00000004; <span class="tok-comment">// Encounter order follows a defined Comparator/Comparable</span>
public static final int SIZED      = 0x00000040; <span class="tok-comment">// estimateSize() is an exact finite count</span>
public static final int NONNULL    = 0x00000100; <span class="tok-comment">// Source guarantees no null elements</span>
public static final int IMMUTABLE  = 0x00000400; <span class="tok-comment">// Source cannot be structurally modified during traversal</span>
public static final int CONCURRENT = 0x00001000; <span class="tok-comment">// Source supports safe concurrent modification</span>
public static final int SUBSIZED   = 0x00004000; <span class="tok-comment">// Every child from trySplit() is ALSO SIZED and SUBSIZED</span>

<span class="tok-comment">// Abbreviated &amp; annotated excerpt from OpenJDK 21: java/util/ArrayList.java (ArrayListSpliterator, lines 1663–1723)</span>
private int getFence() { <span class="tok-comment">// late-binding: lock onto size only on first real use</span>
    int hi;
    if ((hi = fence) &lt; 0) {
        expectedModCount = modCount;
        hi = fence = size;
    }
    return hi;
}

public ArrayListSpliterator trySplit() {
    int hi = getFence(), lo = index, mid = (lo + hi) &gt;&gt;&gt; 1;
    return (lo &gt;= mid) ? null : <span class="tok-comment">// O(1) exact half split using unsigned right shift</span>
        new ArrayListSpliterator(lo, index = mid, expectedModCount);
}

public int characteristics() {
    return Spliterator.ORDERED | Spliterator.SIZED | Spliterator.SUBSIZED;
}</code></pre>
<p>Notice two subtle design gems in <code>ArrayListSpliterator</code> (connecting straight back to <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-1-arraylist-iterator">lesson 3.1</a>):</p>
<ol>
<li><strong>Late-binding (<code>fence = -1</code>):</strong> Creating <code>list.stream()</code> does not freeze <code>size</code> or <code>modCount</code> yet. Only when the terminal operation starts traversing does <code>getFence()</code> bind to the list's current size — so adding elements to the list <em>between</em> building the stream and calling the terminal operation is legal (though still bad practice in real code).</li>
<li><strong>Single fail-fast check in <code>forEachRemaining</code>:</strong> Look at <code>ArrayList.java</code> lines 1706–1711: instead of checking <code>modCount</code> on every iteration like <code>Iterator.next()</code>, <code>forEachRemaining</code> loops straight over the backing <code>Object[] elementData</code> array and checks <code>if (modCount == mc)</code> <strong>once at the end</strong>, giving the JIT compiler a super-clean loop to optimize.</li>
</ol>

<p>How do those characteristics propagate across a pipeline? Each intermediate stage has a <code>StreamOpFlag</code> mask that either <strong>preserves</strong>, <strong>sets</strong>, or <strong>clears</strong> flags:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Source <code>ArrayList</code></div><div class="lz-nsub">Starts with <code>ORDERED | SIZED | SUBSIZED</code>. Exact size known; splits cleanly in half.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>.filter(pred)</code></div><div class="lz-nsub">Clears <code>SIZED</code> (and <code>SUBSIZED</code>) because output count is now unknown. Preserves <code>ORDERED</code>, <code>DISTINCT</code>, <code>SORTED</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>.map(fn)</code></div><div class="lz-nsub">Preserves <code>ORDERED</code> and <code>SIZED</code> (1-to-1 transform), but clears <code>SORTED</code> and <code>DISTINCT</code> (two different inputs can map to the same output, breaking uniqueness and sort order).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>.sorted()</code> / <code>.distinct()</code> / <code>.unordered()</code></div><div class="lz-nsub"><code>sorted()</code> sets <code>SORTED</code> (and is skipped if source is already natural-<code>SORTED</code>!); <code>distinct()</code> sets <code>DISTINCT</code> and clears <code>SIZED</code>; <code>unordered()</code> clears <code>ORDERED</code>.</div></div></div>
</div>

<p>Let's run <code>02-spliterator-va-dac-tinh.java</code> to see real characteristics across eight JDK sources, watch <code>ArrayList.trySplit()</code> vs. <code>LinkedList.trySplit()</code> on 5,000 items, prove <code>TreeSet.stream().sorted()</code> makes <strong>zero</strong> <code>compareTo</code> calls (while a reverse-ordered <code>TreeSet</code> still has to re-sort!), and build a custom splittable <code>Spliterator</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 02-spliterator-va-dac-tinh.java — Characteristics, trySplit quality, SORTED elision, and custom Spliterator</span>
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.Consumer;
import java.util.stream.*;

class SpliteratorVaDacTinh {
    static String giaiMa(int c) {
        List&lt;String&gt; ten = new ArrayList&lt;&gt;();
        if ((c &amp; Spliterator.ORDERED) != 0)    ten.add("ORDERED");
        if ((c &amp; Spliterator.DISTINCT) != 0)   ten.add("DISTINCT");
        if ((c &amp; Spliterator.SORTED) != 0)     ten.add("SORTED");
        if ((c &amp; Spliterator.SIZED) != 0)      ten.add("SIZED");
        if ((c &amp; Spliterator.NONNULL) != 0)    ten.add("NONNULL");
        if ((c &amp; Spliterator.IMMUTABLE) != 0)  ten.add("IMMUTABLE");
        if ((c &amp; Spliterator.CONCURRENT) != 0) ten.add("CONCURRENT");
        if ((c &amp; Spliterator.SUBSIZED) != 0)   ten.add("SUBSIZED");
        return ten.isEmpty() ? "(none)" : String.join(" | ", ten);
    }

    static void inNguon(String nhan, Spliterator&lt;?&gt; sp) {
        System.out.printf("%-26s | size=%-19d | exact=%-5d | 0x%04x (%s)%n",
            nhan, sp.estimateSize(), sp.getExactSizeIfKnown(), sp.characteristics(), giaiMa(sp.characteristics()));
    }

    public static void main(String[] args) {
        System.out.println("=== 1. Characteristics across JDK sources ===");
        List&lt;Integer&gt; arr = new ArrayList&lt;&gt;(List.of(1, 2, 3, 4, 5));
        List&lt;Integer&gt; lnk = new LinkedList&lt;&gt;(arr);
        Set&lt;Integer&gt; hset = new HashSet&lt;&gt;(arr);
        Set&lt;Integer&gt; tset = new TreeSet&lt;&gt;(arr);
        List&lt;Integer&gt; imm = List.of(1, 2, 3, 4, 5);
        ConcurrentHashMap&lt;String, Integer&gt; chm = new ConcurrentHashMap&lt;&gt;(Map.of("a", 1, "b", 2));

        inNguon("ArrayList", arr.spliterator());
        inNguon("LinkedList", lnk.spliterator());
        inNguon("HashSet", hset.spliterator());
        inNguon("TreeSet", tset.spliterator());
        inNguon("List.of", imm.spliterator());
        inNguon("CHM.keySet()", chm.keySet().spliterator());
        inNguon("IntStream.range(0,100)", IntStream.range(0, 100).spliterator());
        inNguon("Stream.iterate(0,n-&gt;n+1)", Stream.iterate(0, n -&gt; n + 1).spliterator());

        System.out.println("&#92;n=== 2. trySplit() quality: ArrayList vs LinkedList (5,000 items) ===");
        List&lt;Integer&gt; bigArr = new ArrayList&lt;&gt;(5_000);
        LinkedList&lt;Integer&gt; bigLnk = new LinkedList&lt;&gt;();
        for (int i = 0; i &lt; 5_000; i++) {
            bigArr.add(i);
            bigLnk.add(i);
        }
        Spliterator&lt;Integer&gt; spArr = bigArr.spliterator();
        Spliterator&lt;Integer&gt; leftArr = spArr.trySplit();
        System.out.println("ArrayList  trySplit -&gt; left=" + leftArr.estimateSize()
            + ", right=" + spArr.estimateSize() + ", leftClass=" + leftArr.getClass().getSimpleName());

        Spliterator&lt;Integer&gt; spLnk = bigLnk.spliterator();
        Spliterator&lt;Integer&gt; leftLnk = spLnk.trySplit();
        System.out.println("LinkedList trySplit -&gt; left=" + leftLnk.estimateSize()
            + ", right=" + spLnk.estimateSize() + ", leftClass=" + leftLnk.getClass().getSimpleName());

        System.out.println("&#92;n=== 3. SORTED characteristic eliminates redundant sorted() ===");
        AtomicInteger demNatural = new AtomicInteger();
        record SoDem(int v, AtomicInteger dem) implements Comparable&lt;SoDem&gt; {
            public int compareTo(SoDem o) {
                dem.incrementAndGet();
                return Integer.compare(this.v, o.v);
            }
        }
        TreeSet&lt;SoDem&gt; treeNatural = new TreeSet&lt;&gt;();
        TreeSet&lt;SoDem&gt; treeReverse = new TreeSet&lt;&gt;(Comparator.reverseOrder());
        List&lt;SoDem&gt; listNatural = new ArrayList&lt;&gt;();
        for (int i = 1; i &lt;= 200; i++) {
            SoDem x = new SoDem(i, demNatural);
            treeNatural.add(x);
            treeReverse.add(x);
            listNatural.add(x);
        }
        demNatural.set(0);
        treeNatural.stream().sorted().toList();
        System.out.println("TreeSet(natural).stream().sorted() -&gt; compareTo calls = " + demNatural.get());

        demNatural.set(0);
        treeReverse.stream().sorted().toList();
        System.out.println("TreeSet(reverse).stream().sorted() -&gt; compareTo calls = " + demNatural.get());

        demNatural.set(0);
        listNatural.stream().sorted().toList();
        System.out.println("ArrayList.stream().sorted()        -&gt; compareTo calls = " + demNatural.get());

        System.out.println("&#92;n=== 4. Custom Spliterator with trySplit() ===");
        Spliterator&lt;Integer&gt; custom = new BoChiaKhoang(1, 17); <span class="tok-comment">// [1..16]</span>
        int tong = StreamSupport.stream(custom, true).mapToInt(Integer::intValue).sum();
        System.out.println("Custom BoChiaKhoang(1, 17) parallel sum = " + tong + " (expected 136)");
    }

    static final class BoChiaKhoang implements Spliterator&lt;Integer&gt; {
        private int cur;
        private final int end; <span class="tok-comment">// exclusive</span>

        BoChiaKhoang(int start, int end) {
            this.cur = start;
            this.end = end;
        }

        @Override
        public boolean tryAdvance(Consumer&lt;? super Integer&gt; action) {
            if (cur &lt; end) {
                action.accept(cur++);
                return true;
            }
            return false;
        }

        @Override
        public Spliterator&lt;Integer&gt; trySplit() {
            int rem = end - cur;
            if (rem &lt; 4) return null; <span class="tok-comment">// minimum batch threshold</span>
            int mid = cur + (rem &gt;&gt;&gt; 1);
            int lo = cur;
            cur = mid;
            return new BoChiaKhoang(lo, mid);
        }

        @Override public long estimateSize() { return end - cur; }

        @Override
        public int characteristics() {
            return ORDERED | DISTINCT | SORTED | SIZED | SUBSIZED | NONNULL | IMMUTABLE;
        }

        @Override public Comparator&lt;? super Integer&gt; getComparator() { return null; }
    }
}</code></pre>
<div class="out">=== 1. Characteristics across JDK sources ===
ArrayList                  | size=5                   | exact=5     | 0x4050 (ORDERED | SIZED | SUBSIZED)
LinkedList                 | size=5                   | exact=5     | 0x4050 (ORDERED | SIZED | SUBSIZED)
HashSet                    | size=5                   | exact=5     | 0x0041 (DISTINCT | SIZED)
TreeSet                    | size=5                   | exact=5     | 0x0055 (ORDERED | DISTINCT | SORTED | SIZED)
List.of                    | size=5                   | exact=5     | 0x4050 (ORDERED | SIZED | SUBSIZED)
CHM.keySet()               | size=2                   | exact=-1    | 0x1101 (DISTINCT | NONNULL | CONCURRENT)
IntStream.range(0,100)     | size=100                 | exact=100   | 0x4555 (ORDERED | DISTINCT | SORTED | SIZED | NONNULL | IMMUTABLE | SUBSIZED)
Stream.iterate(0,n-&gt;n+1)   | size=9223372036854775807 | exact=-1    | 0x0410 (ORDERED | IMMUTABLE)

=== 2. trySplit() quality: ArrayList vs LinkedList (5,000 items) ===
ArrayList  trySplit -&gt; left=2500, right=2500, leftClass=ArrayListSpliterator
LinkedList trySplit -&gt; left=1024, right=3976, leftClass=ArraySpliterator

=== 3. SORTED characteristic eliminates redundant sorted() ===
TreeSet(natural).stream().sorted() -&gt; compareTo calls = 0
TreeSet(reverse).stream().sorted() -&gt; compareTo calls = 199
ArrayList.stream().sorted()        -&gt; compareTo calls = 199

=== 4. Custom Spliterator with trySplit() ===
Custom BoChiaKhoang(1, 17) parallel sum = 136 (expected 136)</div>
<p>Three eye-opening takeaways from that real output:</p>
<ul>
<li><strong>Why <code>LinkedList</code> splits poorly even though it reports <code>SUBSIZED</code>:</strong> Look at section 2: <code>ArrayList.trySplit()</code> splits 5,000 into <code>2500 + 2500</code> in O(1) without allocating any array. <code>LinkedList.trySplit()</code> has no random access, so it walks the first 1,024 linked nodes sequentially, copies them into an <code>Object[1024]</code>, and hands back an <code>ArraySpliterator</code> (<code>left=1024, right=3976</code>). Every split allocates memory and chases pointers sequentially!</li>
<li><strong>Why <code>TreeSet(reverse)</code> still triggered 199 comparisons:</strong> <code>SortedOps$OfRef</code> only skips sorting when the upstream has <code>SORTED</code> <em>and</em> uses natural order (<code>getComparator() == null</code>) — matching no-arg <code>sorted()</code>. Because <code>treeReverse</code> has a custom <code>Comparator.reverseOrder()</code>, <code>sorted()</code> sees a mismatch and sorts all 200 elements (TimSort takes 199 comparisons on an already-reversed sequence).</li>
<li><strong><code>CHM.keySet()</code> has <code>exact=-1</code>:</strong> As recommended in <code>Spliterator.java</code> (line 554), a top-level <code>CONCURRENT</code> spliterator (like <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-4-concurrenthashmap"><code>ConcurrentHashMap</code> in lesson 3.4</a>) <em>should not</em> report <code>SIZED</code> at the same time, because the finite size may change if other threads insert or remove entries during traversal.</li>
</ul>

<table>
<thead><tr><th>Source</th><th>Characteristics</th><th><code>trySplit()</code> Strategy</th><th>Parallel Suitability</th></tr></thead>
<tbody>
<tr><td><code>ArrayList</code> / <code>Arrays.stream</code> / <code>IntStream.range</code></td><td><code>ORDERED | SIZED | SUBSIZED</code> (+more for range)</td><td>O(1) exact index midpoint</td><td><strong>Excellent</strong></td></tr>
<tr><td><code>HashSet</code> / <code>TreeSet</code></td><td><code>DISTINCT | SIZED</code> (+<code>ORDERED | SORTED</code> for <code>TreeSet</code>)</td><td>Bucket ranges / tree prefix (not <code>SUBSIZED</code>)</td><td><strong>Good</strong> (slightly uneven splits)</td></tr>
<tr><td><code>LinkedList</code></td><td><code>ORDERED | SIZED | SUBSIZED</code></td><td>Copies batches (1,024, 2,048, …) into <code>Object[]</code></td><td><strong>Poor</strong> (pointer chasing + allocation)</td></tr>
<tr><td><code>Stream.iterate</code> / <code>BufferedReader.lines</code></td><td><code>ORDERED</code> (unknown size: <code>Long.MAX_VALUE</code>)</td><td>Sequential batch buffer copies</td><td><strong>Very poor</strong> (often slower than sequential)</td></tr>
</tbody>
</table>

<h3>3. Stateful operations: memory barriers, latency and the <code>unordered()</code> unlock</h3>
<p>Every intermediate operation in <code>ReferencePipeline</code> is either a <code>StatelessOp</code> (<code>filter</code>, <code>map</code>, <code>flatMap</code>, <code>peek</code>, <code>mapMulti</code> — processes one element independently and passes it right along) or a <code>StatefulOp</code> (<code>distinct</code>, <code>sorted</code>, <code>limit</code>, <code>skip</code>, <code>takeWhile</code>, <code>dropWhile</code> — must remember information from previous elements). Inside stateful operations, divide them into two very different risk tiers:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">StatelessOp</span><span class="lz-v"><code>filter</code>, <code>map</code>, <code>flatMap</code>, <code>peek</code>, <code>mapMulti</code> — O(1) extra memory per stage; streams elements vertically one at a time.</span></div>
<div class="lz-layer"><span class="lz-k">Bounded StatefulOp</span><span class="lz-v"><code>limit(k)</code>, <code>skip(k)</code>, <code>takeWhile(p)</code>, <code>dropWhile(p)</code> — tracks a counter or boolean gate; short-circuits cleanly sequentially, but requires coordination in <code>ORDERED</code> parallel streams.</span></div>
<div class="lz-layer"><span class="lz-k">Unbounded StatefulOp</span><span class="lz-v"><code>sorted()</code>, <code>distinct()</code> — <strong>memory barrier</strong>. <code>sorted()</code> buffers <em>every</em> element in an internal array/<code>ArrayList</code> and only sorts + pushes downstream inside <code>Sink.end()</code>. <code>distinct()</code> stores every unique element seen in a <code>HashSet</code> (sequential) or <code>LinkedHashSet</code> / <code>ConcurrentHashMap</code> (parallel).</span></div>
</div>

<p><strong>What if you put <code>.sorted()</code> before <code>.limit(5)</code> on an infinite stream like <code>Stream.iterate(0, n -&gt; n + 1)</code>?</strong> Because <code>sorted()</code> must receive the <em>entire</em> upstream before <code>Sink.end()</code> can emit even one element, the pipeline never reaches <code>limit(5)</code> — it allocates endlessly until the JVM crashes with <code>OutOfMemoryError: Java heap space</code>. Always put <code>limit()</code> or <code>takeWhile()</code> <em>before</em> unbounded stateful stages when the source is infinite or huge.</p>
<p><strong>What happens when you combine <code>parallel()</code> with <code>distinct()</code> or <code>limit(k)</code> on an <code>ORDERED</code> source like <code>ArrayList</code>?</strong> Because <code>ArrayList</code> carries the <code>ORDERED</code> characteristic, the Stream specification requires <code>list.parallelStream().distinct()</code> to preserve the <em>first</em> occurrence in encounter order — forcing the runtime to merge per-partition <code>LinkedHashSet</code>s in order instead of sharing a single lock-free <code>ConcurrentHashMap</code>. Similarly, <code>parallel().limit(k)</code> must track exact prefix slices across worker threads so it returns the exact first <code>k</code> elements. If your business logic does <em>not</em> care which order the unique elements or top-<code>k</code> sample arrive in, calling <code>.unordered()</code> clears the <code>ORDERED</code> flag and switches the JDK to much cheaper parallel algorithms!</p>

<p>Let's prove all four effects in <code>03-stateful-va-unordered.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 03-stateful-va-unordered.java — DISTINCT skip, ordered vs unordered parallel, takeWhile, forEachOrdered</span>
import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.*;

class StatefulVaUnordered {
    static final class KhoaDem {
        final int giaTri;
        static final AtomicInteger SO_HASH = new AtomicInteger();
        static final AtomicInteger SO_EQUALS = new AtomicInteger();

        KhoaDem(int giaTri) { this.giaTri = giaTri; }

        @Override public int hashCode() {
            SO_HASH.incrementAndGet();
            return Integer.hashCode(giaTri);
        }

        @Override public boolean equals(Object o) {
            SO_EQUALS.incrementAndGet();
            return (o instanceof KhoaDem k) &amp;&amp; k.giaTri == giaTri;
        }
    }

    public static void main(String[] args) {
        System.out.println("=== 1. DISTINCT source skips distinct() stateful barrier ===");
        Set&lt;KhoaDem&gt; tapHop = new HashSet&lt;&gt;();
        List&lt;KhoaDem&gt; danhSach = new ArrayList&lt;&gt;();
        for (int i = 0; i &lt; 1_000; i++) {
            KhoaDem k = new KhoaDem(i);
            tapHop.add(k);
            danhSach.add(k);
        }
        KhoaDem.SO_HASH.set(0);
        KhoaDem.SO_EQUALS.set(0);
        long cSet = tapHop.stream().distinct().count();
        System.out.println("HashSet.stream().distinct()   -&gt; count=" + cSet
            + ", hashCode=" + KhoaDem.SO_HASH.get() + ", equals=" + KhoaDem.SO_EQUALS.get());

        KhoaDem.SO_HASH.set(0);
        KhoaDem.SO_EQUALS.set(0);
        long cList = danhSach.stream().distinct().count();
        System.out.println("ArrayList.stream().distinct() -&gt; count=" + cList
            + ", hashCode=" + KhoaDem.SO_HASH.get() + ", equals=" + KhoaDem.SO_EQUALS.get());

        System.out.println("&#92;n=== 2. Ordered vs Unordered parallel distinct() (2,000,000 items, 100,000 unique) ===");
        int n = 2_000_000;
        List&lt;Integer&gt; so = new ArrayList&lt;&gt;(n);
        for (int i = 0; i &lt; n; i++) so.add(i % 100_000);
        for (int w = 0; w &lt; 2; w++) {
            so.parallelStream().distinct().count();
            so.parallelStream().unordered().distinct().count();
        }
        long t1 = System.nanoTime();
        long d1 = so.parallelStream().distinct().count();
        long msOrd = (System.nanoTime() - t1) / 1_000_000;

        long t2 = System.nanoTime();
        long d2 = so.parallelStream().unordered().distinct().count();
        long msUnord = (System.nanoTime() - t2) / 1_000_000;

        System.out.printf("parallel().distinct() ordered    : %4d ms (unique=%d)%n", msOrd, d1);
        System.out.printf("parallel().unordered().distinct(): %4d ms (unique=%d)%n", msUnord, d2);

        List&lt;Integer&gt; limOrd = so.parallelStream().filter(x -&gt; x &gt; 50_000).limit(5).toList();
        List&lt;Integer&gt; limUnord = so.parallelStream().unordered().filter(x -&gt; x &gt; 50_000).limit(5).toList();
        System.out.println("parallel().limit(5) ordered   = " + limOrd);
        System.out.println("parallel().unordered().limit(5) = " + limUnord);

        System.out.println("&#92;n=== 3. takeWhile / dropWhile on sorted time-series ===");
        List&lt;Integer&gt; phut = List.of(1, 3, 5, 8, 12, 15, 20, 25);
        AtomicInteger dem = new AtomicInteger();
        List&lt;Integer&gt; truoc10 = phut.stream()
            .peek(x -&gt; dem.incrementAndGet())
            .takeWhile(x -&gt; x &lt; 10)
            .toList();
        System.out.println("takeWhile(&lt; 10) = " + truoc10 + " | elements inspected = " + dem.get() + " / " + phut.size());

        List&lt;Integer&gt; tu10TroDi = phut.stream().dropWhile(x -&gt; x &lt; 10).toList();
        System.out.println("dropWhile(&lt; 10) = " + tu10TroDi);

        System.out.println("&#92;n=== 4. parallel forEach vs forEachOrdered ===");
        List&lt;Integer&gt; nho = List.of(1, 2, 3, 4, 5, 6, 7, 8);
        List&lt;Integer&gt; kqForEach = Collections.synchronizedList(new ArrayList&lt;&gt;());
        nho.parallelStream().forEach(kqForEach::add);
        List&lt;Integer&gt; kqOrdered = new ArrayList&lt;&gt;();
        nho.parallelStream().forEachOrdered(kqOrdered::add);
        System.out.println("parallel().forEach        = " + kqForEach);
        System.out.println("parallel().forEachOrdered = " + kqOrdered);
    }
}</code></pre>
<div class="out">=== 1. DISTINCT source skips distinct() stateful barrier ===
HashSet.stream().distinct()   -&gt; count=1000, hashCode=0, equals=0
ArrayList.stream().distinct() -&gt; count=1000, hashCode=1000, equals=0

=== 2. Ordered vs Unordered parallel distinct() (2,000,000 items, 100,000 unique) ===
parallel().distinct() ordered    :  121 ms (unique=100000)
parallel().unordered().distinct():   63 ms (unique=100000)
parallel().limit(5) ordered   = [50001, 50002, 50003, 50004, 50005]
parallel().unordered().limit(5) = [62500, 62501, 62502, 62503, 62504]

=== 3. takeWhile / dropWhile on sorted time-series ===
takeWhile(&lt; 10) = [1, 3, 5, 8] | elements inspected = 5 / 8
dropWhile(&lt; 10) = [12, 15, 20, 25]

=== 4. parallel forEach vs forEachOrdered ===
parallel().forEach        = [6, 5, 8, 7, 3, 2, 1, 4]
parallel().forEachOrdered = [1, 2, 3, 4, 5, 6, 7, 8]</div>
<p>Observed in a single run on the author's machine (JDK 21.0.9, macOS arm64, 10 cores — your machine will vary): dropping the ordering constraint via <code>.unordered()</code> made parallel <code>distinct()</code> noticeably faster on this machine (<code>121 ms</code> vs. <code>63 ms</code>; exact speedup ratios require JMH in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">lesson 12.1</a>), while <code>parallel().unordered().limit(5)</code> grabbed whichever 5 matching elements any worker reached first (<code>[62500..62504]</code>) instead of waiting to coordinate the strict prefix <code>[50001..50005]</code>. Also note <code>takeWhile</code> (JDK 9): on a sorted list it inspected only 5 of 8 elements (stopping at 12), whereas <code>filter(x -&gt; x &lt; 10)</code> would have scanned all 8.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Calling <code>takeWhile</code> on an unsorted or unordered source (like <code>HashSet</code>).</strong> <code>takeWhile</code> stops at the <em>first</em> element that fails the predicate — it is <em>not</em> a faster <code>filter</code>. On a <code>HashSet</code> whose iteration order depends on hash codes, <code>takeWhile</code> returns an arbitrary subset that can change across JVM runs. Only use <code>takeWhile</code> / <code>dropWhile</code> on sequences whose encounter order is meaningfully sorted (such as timestamps or sorted keys).</p></div>

<h3>4. Building a custom <code>Collector&lt;T, A, R&gt;</code>: five components and three <code>Characteristics</code> flags</h3>
<p>When built-in <code>Collectors</code> like <code>groupingBy</code> or <code>summarizingInt</code> are not enough — for example, you need to scan 100,000 HTTP latency samples in <strong>one single pass</strong> and compute total count, error count, min, max, average, and four histogram buckets into an immutable report record — you write a custom <code>Collector&lt;T, A, R&gt;</code>. Here <code>T</code> is the input element type, <code>A</code> is the mutable intermediate accumulator container, and <code>R</code> is the final result type.</p>

<p>Open the actual JDK 21 source file <code>ngu-canh/jdk-src/Collectors.java</code> (lines 108–122 and 197–210). Inside the JDK, every built-in collector is just a tiny <code>record CollectorImpl</code> holding five parts:</p>
<pre><code class="language-java"><span class="tok-comment">// Abbreviated &amp; annotated excerpt from OpenJDK 21: java/util/stream/Collectors.java (lines 108–122, 197–210)</span>
static final Set&lt;Collector.Characteristics&gt; CH_CONCURRENT_ID
        = Collections.unmodifiableSet(EnumSet.of(Collector.Characteristics.CONCURRENT,
                                                 Collector.Characteristics.UNORDERED,
                                                 Collector.Characteristics.IDENTITY_FINISH));
static final Set&lt;Collector.Characteristics&gt; CH_ID
        = Collections.unmodifiableSet(EnumSet.of(Collector.Characteristics.IDENTITY_FINISH));
static final Set&lt;Collector.Characteristics&gt; CH_NOID = Collections.emptySet();

record CollectorImpl&lt;T, A, R&gt;(Supplier&lt;A&gt; supplier,
                              BiConsumer&lt;A, T&gt; accumulator,
                              BinaryOperator&lt;A&gt; combiner,
                              Function&lt;A, R&gt; finisher,
                              Set&lt;Characteristics&gt; characteristics
        ) implements Collector&lt;T, A, R&gt; { ... }</code></pre>

<p>Understanding how the Stream engine drives those five functions in parallel makes the three <code>Characteristics</code> flags crystal clear:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Default parallel</span><span class="lz-t">Private <code>A</code> per task → <code>combiner</code></span><span class="lz-d">Each ForkJoin leaf calls <code>supplier()</code> to create its own private mutable <code>A</code>, folds its slice with <code>accumulator</code> (zero locking!), then merges pairs up the fork-join tree using <code>combiner(left, right)</code>. Finally, <code>finisher(rootA)</code> converts <code>A → R</code> once.</span></div>
<div class="lz-step"><span class="lz-k"><code>CONCURRENT</code> + <code>UNORDERED</code></span><span class="lz-t">One shared thread-safe <code>A</code></span><span class="lz-d">When a parallel stream is unordered (or collector declares <code>UNORDERED</code>) AND declares <code>CONCURRENT</code>, the engine calls <code>supplier()</code> <strong>only once</strong>, lets all threads call <code>accumulator(sharedA, elem)</code> concurrently, and skips <code>combiner</code> completely! (Used by <code>groupingByConcurrent</code> with <code>ConcurrentHashMap</code>.)</span></div>
<div class="lz-step"><span class="lz-k"><code>IDENTITY_FINISH</code></span><span class="lz-t">Skip <code>finisher</code> via unchecked cast</span><span class="lz-d">Promises the runtime that <code>A</code> is already assignable to <code>R</code> (e.g., <code>ArrayList</code> → <code>List</code>). The engine bypasses <code>finisher</code> and does an unchecked cast <code>(R) a</code> — if <code>A != R</code>, it explodes with <code>ClassCastException</code>!</span></div>
</div>

<p>Let's prove every single detail in <code>04-custom-collector.java</code> — including the working single-pass latency histogram collector, exact call counts for <code>supplier</code> / <code>combiner</code> / <code>finisher</code> in sequential vs. parallel mode, both characteristic traps, and <code>Collectors.teeing</code> (JDK 12) when you only need to combine two existing collectors:</p>
<pre><code class="language-java"><span class="tok-comment">// 04-custom-collector.java — Custom Collector, sequential vs parallel lifecycle, and characteristic traps</span>
import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.*;
import java.util.stream.*;

class CustomCollectorDemo {
    record MauDoTre(String endpoint, int latencyMs, boolean loi) {}

    record ThongKeDoTre(
        long tongRequest, long soLoi, int minMs, int maxMs, double trungBinhMs,
        long duoi10ms, long tu10Den49ms, long tu50Den199ms, long tu200msTroLen
    ) {}

    static final class BoTichLuy {
        long count, errors, sum, b1, b2, b3, b4;
        int min = Integer.MAX_VALUE, max = Integer.MIN_VALUE;

        void them(MauDoTre m) {
            count++;
            if (m.loi()) errors++;
            int ms = m.latencyMs();
            if (ms &lt; min) min = ms;
            if (ms &gt; max) max = ms;
            sum += ms;
            if (ms &lt; 10) b1++;
            else if (ms &lt; 50) b2++;
            else if (ms &lt; 200) b3++;
            else b4++;
        }

        BoTichLuy gop(BoTichLuy khac) {
            count += khac.count;
            errors += khac.errors;
            min = Math.min(min, khac.min);
            max = Math.max(max, khac.max);
            sum += khac.sum;
            b1 += khac.b1; b2 += khac.b2; b3 += khac.b3; b4 += khac.b4;
            return this;
        }

        ThongKeDoTre hoanTat() {
            if (count == 0) return new ThongKeDoTre(0, 0, 0, 0, 0.0, 0, 0, 0, 0);
            return new ThongKeDoTre(count, errors, min, max, (double) sum / count, b1, b2, b3, b4);
        }
    }

    static Collector&lt;MauDoTre, BoTichLuy, ThongKeDoTre&gt; taoBoGom(
            AtomicInteger demSupplier, AtomicInteger demCombiner, AtomicInteger demFinisher) {
        return Collector.of(
            () -&gt; { demSupplier.incrementAndGet(); return new BoTichLuy(); },
            BoTichLuy::them,
            (trai, phai) -&gt; { demCombiner.incrementAndGet(); return trai.gop(phai); },
            acc -&gt; { demFinisher.incrementAndGet(); return acc.hoanTat(); },
            Collector.Characteristics.UNORDERED
        );
    }

    public static void main(String[] args) {
        List&lt;MauDoTre&gt; mau = new ArrayList&lt;&gt;(100_000);
        Random rnd = new Random(42);
        String[] eps = {"/api/cache/get", "/api/cache/set", "/api/orders", "/api/auth"};
        for (int i = 0; i &lt; 100_000; i++) {
            int ms = (i % 50 == 0) ? 200 + rnd.nextInt(300)
                   : (i % 10 == 0) ? 50 + rnd.nextInt(140)
                   : rnd.nextInt(45);
            mau.add(new MauDoTre(eps[i % eps.length], ms, (i % 100 == 0)));
        }

        System.out.println("=== 1. Custom Collector: sequential vs parallel ===");
        AtomicInteger s1 = new AtomicInteger(), c1 = new AtomicInteger(), f1 = new AtomicInteger();
        ThongKeDoTre seq = mau.stream().collect(taoBoGom(s1, c1, f1));
        System.out.println("Sequential: " + seq);
        System.out.printf("  calls -&gt; supplier=%d, combiner=%d, finisher=%d%n", s1.get(), c1.get(), f1.get());

        AtomicInteger s2 = new AtomicInteger(), c2 = new AtomicInteger(), f2 = new AtomicInteger();
        ThongKeDoTre par = mau.parallelStream().collect(taoBoGom(s2, c2, f2));
        System.out.println("Parallel  : " + par);
        System.out.printf("  calls -&gt; supplier=%d, combiner=%d, finisher=%d%n", s2.get(), c2.get(), f2.get());
        System.out.println("Sequential equals Parallel? " + seq.equals(par));

        System.out.println("&#92;n=== 2. Trap A: IDENTITY_FINISH when A != R -&gt; ClassCastException ===");
        Collector&lt;MauDoTre, BoTichLuy, ThongKeDoTre&gt; saiIdentity = Collector.of(
            BoTichLuy::new, BoTichLuy::them, BoTichLuy::gop, BoTichLuy::hoanTat,
            Collector.Characteristics.IDENTITY_FINISH
        );
        try {
            ThongKeDoTre kq = mau.subList(0, 10).stream().collect(saiIdentity);
            System.out.println("Unexpected: " + kq);
        } catch (ClassCastException e) {
            System.out.println("Caught ClassCastException: " + e.getMessage());
        }

        System.out.println("&#92;n=== 3. Trap B: CONCURRENT on non-thread-safe container ===");
        Collector&lt;MauDoTre, BoTichLuy, ThongKeDoTre&gt; saiConcurrent = Collector.of(
            BoTichLuy::new, BoTichLuy::them, BoTichLuy::gop, BoTichLuy::hoanTat,
            Collector.Characteristics.CONCURRENT,
            Collector.Characteristics.UNORDERED
        );
        ThongKeDoTre hong = mau.parallelStream().collect(saiConcurrent);
        System.out.println("Expected tongRequest=100000 | Actual with unsafe CONCURRENT=" + hong.tongRequest());

        System.out.println("&#92;n=== 4. Collectors.teeing (Java 12): 2 collectors in 1 pass ===");
        record TomTatNhanh(long tong, double tbMs) {}
        TomTatNhanh tt = mau.stream().collect(Collectors.teeing(
            Collectors.counting(),
            Collectors.averagingInt(MauDoTre::latencyMs),
            TomTatNhanh::new
        ));
        System.out.println("teeing -&gt; " + tt);
    }
}</code></pre>
<div class="out">=== 1. Custom Collector: sequential vs parallel ===
Sequential: ThongKeDoTre[tongRequest=100000, soLoi=1000, minMs=0, maxMs=499, trungBinhMs=36.33076, duoi10ms=20022, tu10Den49ms=69978, tu50Den199ms=8000, tu200msTroLen=2000]
  calls -&gt; supplier=1, combiner=0, finisher=1
Parallel  : ThongKeDoTre[tongRequest=100000, soLoi=1000, minMs=0, maxMs=499, trungBinhMs=36.33076, duoi10ms=20022, tu10Den49ms=69978, tu50Den199ms=8000, tu200msTroLen=2000]
  calls -&gt; supplier=64, combiner=63, finisher=1
Sequential equals Parallel? true

=== 2. Trap A: IDENTITY_FINISH when A != R -&gt; ClassCastException ===
Caught ClassCastException: class CustomCollectorDemo$BoTichLuy cannot be cast to class CustomCollectorDemo$ThongKeDoTre (CustomCollectorDemo$BoTichLuy and CustomCollectorDemo$ThongKeDoTre are in unnamed module of loader com.sun.tools.javac.launcher.Main$MemoryClassLoader @359df09a)

=== 3. Trap B: CONCURRENT on non-thread-safe container ===
Expected tongRequest=100000 | Actual with unsafe CONCURRENT=25260

=== 4. Collectors.teeing (Java 12): 2 collectors in 1 pass ===
teeing -&gt; TomTatNhanh[tong=100000, tbMs=36.33076]</div>
<p>Look at those numbers: in parallel mode on 10 cores, ForkJoin split 100,000 items into 64 leaves (<code>supplier=64</code>), merged them in a binary tree with 63 calls (<code>combiner=63</code>), called <code>finisher</code> exactly <strong>once</strong>, and produced the bit-for-bit identical <code>ThongKeDoTre</code> record — without a single lock inside <code>BoTichLuy</code>! Meanwhile, slapping <code>CONCURRENT</code> onto the exact same non-thread-safe class caused all worker threads to race on <code>count++</code> in one shared <code>BoTichLuy</code>, losing nearly 75% of the requests (<code>25260</code> instead of <code>100000</code> in this run)!</p>

<h3>5. Parallel streams on <code>ForkJoinPool.commonPool()</code>: when they win, how to isolate them, and the DoS angle</h3>
<p>In <a href="/courses/spring-boot/learn?lessonSlug=sb-2-1-stream-api">Spring Boot 2.1</a> you already saw why you must never mutate shared state or put blocking <code>Thread.sleep</code> / HTTP calls inside a parallel stream. Now look inside <code>ngu-canh/jdk-src/ForkJoinPool.java</code> (lines 2735–2772) to see how the JVM sizes that shared pool:</p>
<pre><code class="language-java"><span class="tok-comment">// Abbreviated &amp; annotated excerpt from OpenJDK 21: java/util/concurrent/ForkJoinPool.java (lines 2741–2772)</span>
String pp = System.getProperty("java.util.concurrent.ForkJoinPool.common.parallelism");
if (pp != null) {
    pc = Math.max(0, Integer.parseInt(pp));
    preset = PRESET_SIZE;
}
...
if (preset == 0)
    pc = Math.max(1, Runtime.getRuntime().availableProcessors() - 1);</code></pre>
<p>Every parallel stream in the entire JVM — <em>and</em> every default <code>CompletableFuture.supplyAsync(...)</code> call (covered in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-3-completablefuture">lesson 9.3</a>) — competes for those exact <code>cores - 1</code> worker threads (plus the calling thread). Chapter 9 (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-2-forkjoin-scheduled">lesson 9.2</a>) dissects ForkJoinPool work-stealing in full; here, focus on three Stream-level rules:</p>
<ul>
<li><strong>The NQ model (Brian Goetz's rule of thumb):</strong> Let <code>N</code> = number of elements and <code>Q</code> = CPU work per element. Parallelism only pays back its fork-join splitting and merging overhead when <code>N × Q</code> is sufficiently large <em>and</em> the source <code>Spliterator</code> splits evenly <em>and</em> the combiner is cheap.</li>
<li><strong>Source splitting dominates speedup:</strong> Even for pure CPU work, a bad <code>Spliterator</code> (like <code>LinkedList</code> or <code>LongStream.iterate</code>) forces sequential pointer chasing or buffer copying, wiping out multi-core gains.</li>
<li><strong>Isolating with a custom <code>ForkJoinPool</code>:</strong> Internally, a parallel stream executes via <code>ForkJoinTask</code> subtasks that call <code>fork()</code>. It is <code>ForkJoinTask.fork()</code> that checks whether the calling thread is a <code>ForkJoinWorkerThread</code>: if it is a worker of a pool, the task is pushed into <em>that pool</em>; otherwise it goes to <code>commonPool</code>. Submitting a parallel stream inside <code>try (var pool = new ForkJoinPool(3)) { pool.submit(() -&gt; stream.parallel()...).get(); }</code> therefore runs the stream's tasks on that private pool instead of <code>commonPool</code>! (Since Java 19, <code>ForkJoinPool</code> implements <code>AutoCloseable</code>, so try-with-resources shuts it down cleanly.)</li>
</ul>

<p><strong>Correctness contract for parallel streams (frequently tested in interviews):</strong> Speed is useless if parallel execution silently produces the wrong answer. Three rules from the <code>java.util.stream</code> specification must hold:</p>
<ol>
<li><strong>Non-interference:</strong> Lambdas must not structurally mutate the backing source (such as adding to or removing from the source <code>ArrayList</code>) while the stream is running — doing so risks <code>ConcurrentModificationException</code> or corrupted results.</li>
<li><strong>Stateless behavioral parameters:</strong> Lambdas passed to <code>filter</code>, <code>map</code>, or <code>reduce</code> must not depend on mutable external state whose result changes with thread scheduling order.</li>
<li><strong>Associativity and a true <code>identity</code> in <code>reduce</code> / <code>combiner</code>:</strong> In <code>reduce(identity, accumulator)</code> (and 3-arg <code>reduce</code> / <code>Collector.combiner</code>), the operator must be <strong>associative</strong> — <code>op(op(a, b), c) == op(a, op(b, c))</code> — and <code>identity</code> must satisfy <code>op(identity, x) == x</code> for every <code>x</code>. In parallel mode, the engine splits the input into sub-ranges, seeds <em>each</em> sub-range with <code>identity</code>, and combines partial results across a tree. Pass a non-associative operator like subtraction <code>(a, b) -&gt; a - b</code> or a broken identity like <code>10</code> for addition, and parallel mode silently disagrees with sequential mode!</li>
</ol>

<p>Let's verify the splitting impact, custom-pool isolation, and parallel <code>reduce</code> correctness traps in <code>05-parallel-spliterator-va-pool.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 05-parallel-spliterator-va-pool.java — Splitting quality (ArrayList vs LinkedList vs iterate) and custom ForkJoinPool</span>
import java.util.*;
import java.util.concurrent.*;
import java.util.stream.*;

class ParallelSpliteratorVaPool {
    <span class="tok-comment">// Pure CPU work per element (20 SplitMix64 mixing rounds)</span>
    static long tronBit(long z) {
        for (int r = 0; r &lt; 20; r++) {
            z = (z ^ (z &gt;&gt;&gt; 30)) * 0xbf58476d1ce4e5b9L;
            z = (z ^ (z &gt;&gt;&gt; 27)) * 0x94d049bb133111ebL;
            z = z ^ (z &gt;&gt;&gt; 31);
        }
        return z;
    }

    public static void main(String[] args) throws Exception {
        System.out.println("=== 1. commonPool defaults on this machine ===");
        System.out.println("availableProcessors = " + Runtime.getRuntime().availableProcessors());
        System.out.println("commonPool parallelism = " + ForkJoinPool.commonPool().getParallelism());

        System.out.println("&#92;n=== 2. Spliterator splitting impact on parallel CPU work (N = 2,000,000) ===");
        int n = 2_000_000;
        List&lt;Long&gt; arr = new ArrayList&lt;&gt;(n);
        LinkedList&lt;Long&gt; lnk = new LinkedList&lt;&gt;();
        for (int i = 0; i &lt; n; i++) {
            long v = i + 1L;
            arr.add(v);
            lnk.add(v);
        }

        for (int w = 0; w &lt; 2; w++) {
            arr.stream().mapToLong(x -&gt; tronBit(x)).sum();
            arr.parallelStream().mapToLong(x -&gt; tronBit(x)).sum();
        }

        long t0 = System.nanoTime();
        long sArrSeq = arr.stream().mapToLong(x -&gt; tronBit(x)).sum();
        long msArrSeq = (System.nanoTime() - t0) / 1_000_000;

        t0 = System.nanoTime();
        long sArrPar = arr.parallelStream().mapToLong(x -&gt; tronBit(x)).sum();
        long msArrPar = (System.nanoTime() - t0) / 1_000_000;

        t0 = System.nanoTime();
        long sLnkPar = lnk.parallelStream().mapToLong(x -&gt; tronBit(x)).sum();
        long msLnkPar = (System.nanoTime() - t0) / 1_000_000;

        t0 = System.nanoTime();
        long sIterPar = LongStream.iterate(1L, x -&gt; x + 1L).limit(n).parallel()
            .map(ParallelSpliteratorVaPool::tronBit).sum();
        long msIterPar = (System.nanoTime() - t0) / 1_000_000;

        System.out.printf("ArrayList  sequential : %4d ms (sum=%d)%n", msArrSeq, sArrSeq);
        System.out.printf("ArrayList  parallel   : %4d ms (sum=%d)%n", msArrPar, sArrPar);
        System.out.printf("LinkedList parallel   : %4d ms (sum=%d)%n", msLnkPar, sLnkPar);
        System.out.printf("LongStream.iterate par: %4d ms (sum=%d)%n", msIterPar, sIterPar);

        System.out.println("&#92;n=== 3. Isolating a parallel stream in a custom ForkJoinPool ===");
        Set&lt;String&gt; commonThreads = ConcurrentHashMap.newKeySet();
        IntStream.range(0, 50_000).parallel().forEach(i -&gt; commonThreads.add(tenNhomLuong()));
        System.out.println("Default commonPool threads: " + new TreeSet&lt;&gt;(commonThreads));

        Set&lt;String&gt; customThreads = ConcurrentHashMap.newKeySet();
        try (ForkJoinPool rieng = new ForkJoinPool(3)) {
            long kq = rieng.submit(() -&gt;
                IntStream.range(0, 50_000).parallel()
                    .peek(i -&gt; customThreads.add(tenNhomLuong()))
                    .mapToLong(ParallelSpliteratorVaPool::tronBit)
                    .sum()
            ).get();
            System.out.println("Custom ForkJoinPool(3) threads: " + new TreeSet&lt;&gt;(customThreads) + " | sum=" + kq);
        }

        System.out.println("&#92;n=== 4. Parallel correctness: associativity &amp; identity in reduce ===");
        List&lt;Integer&gt; nums = List.of(1, 2, 3, 4);
        int subSeq = nums.stream().reduce(0, (a, b) -&gt; a - b);
        int subPar = nums.parallelStream().reduce(0, (a, b) -&gt; a - b);
        System.out.println("Non-associative reduce(0, a-b) : seq=" + subSeq + ", par=" + subPar);

        int idSeq = nums.stream().reduce(10, Integer::sum);
        int idPar = nums.parallelStream().reduce(10, Integer::sum);
        System.out.println("Broken identity reduce(10, sum): seq=" + idSeq + ", par=" + idPar);
    }

    static String tenNhomLuong() {
        String name = Thread.currentThread().getName();
        return name.replaceAll("-worker-&#92;&#92;d+$", "-worker-N");
    }
}</code></pre>
<div class="out">=== 1. commonPool defaults on this machine ===
availableProcessors = 10
commonPool parallelism = 9

=== 2. Spliterator splitting impact on parallel CPU work (N = 2,000,000) ===
ArrayList  sequential :   68 ms (sum=-323856707652379438)
ArrayList  parallel   :   17 ms (sum=-323856707652379438)
LinkedList parallel   :   22 ms (sum=-323856707652379438)
LongStream.iterate par:  148 ms (sum=-323856707652379438)

=== 3. Isolating a parallel stream in a custom ForkJoinPool ===
Default commonPool threads: [ForkJoinPool.commonPool-worker-N, main]
Custom ForkJoinPool(3) threads: [ForkJoinPool-1-worker-N] | sum=1977734414388363798

=== 4. Parallel correctness: associativity &amp; identity in reduce ===
Non-associative reduce(0, a-b) : seq=-10, par=0
Broken identity reduce(10, sum): seq=20, par=50</div>
<p>Read sections 2 and 4 carefully (single run on JDK 21.0.9, macOS arm64, 10 cores — exact timings will vary on your machine, so treat timing numbers qualitatively and use JMH in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">lesson 12.1</a> for rigorous benchmarks): on the exact same 2,000,000 numbers and CPU work, <code>ArrayList.parallelStream()</code> ran noticeably faster than single-threaded <code>ArrayList</code> (<code>17 ms</code> vs. <code>68 ms</code>); <code>LinkedList.parallelStream()</code> lagged behind <code>ArrayList</code> parallel (<code>22 ms</code>) due to sequential batch copying; and <code>LongStream.iterate(...).limit(n).parallel()</code> ran noticeably slower than single-threaded <code>ArrayList</code> (<code>148 ms</code> vs. <code>68 ms</code>). If you need a parallel numeric sequence, always use <code>LongStream.rangeClosed(1, n)</code> (exact <code>SIZED | SUBSIZED</code> O(1) midpoint split), never <code>iterate</code> + <code>limit</code>. In section 4, subtraction returned <code>-10</code> sequentially versus <code>0</code> in parallel (because <code>(a - b) - c != a - (b - c)</code>), and seeding addition with <code>10</code> returned <code>20</code> sequentially versus <code>50</code> in parallel (because <code>10</code> was added once per split partition instead of once overall!).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap &amp; Security angle — <code>commonPool</code> starvation as an application-level DoS vector.</strong> Suppose a public Spring Boot endpoint accepts a JSON array of items and runs <code>items.parallelStream().map(this::callExternalOrSlowCheck).toList()</code>. Because all requests share one JVM-wide <code>ForkJoinPool.commonPool()</code>, an attacker sending just a handful of slow or oversized payloads saturates every common-pool worker — silently freezing unrelated <code>CompletableFuture.supplyAsync()</code> tasks and background jobs across the entire service. <strong>Defense:</strong> (1) enforce strict request size bounds at the API boundary, (2) never use <code>parallelStream()</code> on untrusted web request paths or blocking I/O (use dedicated executors or <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">Virtual Threads in lesson 10.2</a>), and (3) remember that the custom <code>ForkJoinPool</code> submit trick is an implementation behavior — avoid creating a new pool per request (which leaks threads); reuse one bounded shared pool per batch subsystem.</p></div>

<h3>6. <code>Stream.toList()</code> (JDK 16), <code>mapMulti</code> and <strong>Stream Gatherers</strong> (JEP 485, JDK 24)</h3>
<p>First, let's settle an interview favorite that trips up even experienced Java developers: how does <code>Stream.toList()</code> (added in JDK 16) actually differ from <code>Collectors.toList()</code> (JDK 8) and <code>Collectors.toUnmodifiableList()</code> (JDK 10)? Do not guess — look at the real JDK 21 bytecode of <code>ReferencePipeline.toList()</code> and the real source of <code>ngu-canh/jdk-src/ImmutableCollections.java</code> (lines 212–249) and <code>ngu-canh/jdk-src/Collectors.java</code> (lines 241–272):</p>
<pre><code class="language-bash">javap -c -p java.util.stream.ReferencePipeline | grep -A 10 'public java.util.List&lt;P_OUT&gt; toList()'</code></pre>
<div class="out">  public java.util.List&lt;P_OUT&gt; toList();
    Code:
       0: invokestatic  #219                // Method jdk/internal/access/SharedSecrets.getJavaUtilCollectionAccess:()Ljdk/internal/access/JavaUtilCollectionAccess;
       3: aload_0
       4: invokevirtual #225                // Method toArray:()[Ljava/lang/Object;
       7: invokeinterface #228,  2          // InterfaceMethod jdk/internal/access/JavaUtilCollectionAccess.listFromTrustedArrayNullsAllowed:([Ljava/lang/Object;)Ljava/util/List;
      12: areturn</div>
<pre><code class="language-java"><span class="tok-comment">// Abbreviated &amp; annotated excerpt from OpenJDK 21: java/util/ImmutableCollections.java (lines 212–249)</span>
static &lt;E&gt; List&lt;E&gt; listFromTrustedArray(Object... input) {         <span class="tok-comment">// used by Collectors.toUnmodifiableList()</span>
    assert input.getClass() == Object[].class;
    for (Object o : input) { Objects.requireNonNull(o); }          <span class="tok-comment">// REJECTS null -&gt; NullPointerException!</span>
    return switch (input.length) {
        case 0  -&gt; (List&lt;E&gt;) ImmutableCollections.EMPTY_LIST;
        case 1  -&gt; (List&lt;E&gt;) new List12&lt;&gt;(input[0]);
        case 2  -&gt; (List&lt;E&gt;) new List12&lt;&gt;(input[0], input[1]);
        default -&gt; (List&lt;E&gt;) new ListN&lt;&gt;(input, false);
    };
}

static &lt;E&gt; List&lt;E&gt; listFromTrustedArrayNullsAllowed(Object... input) { <span class="tok-comment">// used by ReferencePipeline.toList()</span>
    assert input.getClass() == Object[].class;
    if (input.length == 0) {
        return (List&lt;E&gt;) EMPTY_LIST_NULLS;
    } else {
        return new ListN&lt;&gt;((E[])input, true);                      <span class="tok-comment">// ALLOWS null elements!</span>
    }
}</code></pre>

<table>
<thead><tr><th>Method (JDK)</th><th>Mutable?</th><th>Allows <code>null</code>?</th><th>JDK 21 Runtime Class</th><th>Allocation on <code>SIZED</code> stream</th></tr></thead>
<tbody>
<tr><td><code>Collectors.toList()</code> (JDK 8)</td><td>Today yes (<code>ArrayList</code>), <em>not guaranteed by Javadoc</em></td><td>Yes</td><td><code>java.util.ArrayList</code></td><td>Grows <code>ArrayList</code> (or copies during parallel merge)</td></tr>
<tr><td><code>Collectors.toUnmodifiableList()</code> (JDK 10)</td><td><strong>No</strong> (<code>UnsupportedOperationException</code>)</td><td><strong>No</strong> (<code>NullPointerException</code>!)</td><td><code>ImmutableCollections$List12</code> / <code>ListN</code></td><td>Accumulates into <code>ArrayList</code>, then <code>list.toArray()</code></td></tr>
<tr><td><code>Stream.toList()</code> (JDK 16)</td><td><strong>No</strong> (<code>UnsupportedOperationException</code>)</td><td><strong>Yes</strong></td><td><code>ImmutableCollections$ListN</code> (with <code>allowNulls=true</code>)</td><td>Calls <code>toArray()</code> directly — single exact array allocation when <code>SIZED</code></td></tr>
</tbody>
</table>

<p>Now let's run <code>06-tolist-va-mapmulti.java</code> to prove that <code>null</code> difference live, and also demonstrate <strong><code>Stream.mapMulti</code> (JDK 16)</strong> — a stateless 1-to-0/many push-based alternative to <code>flatMap</code> that avoids allocating an inner <code>Stream</code> object for every single input element:</p>
<pre><code class="language-java"><span class="tok-comment">// 06-tolist-va-mapmulti.java — Stream.toList() null behavior, mapMulti (JDK 16), and JDK 21 window workaround</span>
import java.util.*;
import java.util.stream.*;

class ToListVaMapMulti {
    record SuKienCache(String loai, String khoa, String tagsCsv) {}

    public static void main(String[] args) {
        System.out.println("=== 1. Stream.toList() vs Collectors.toList() vs Collectors.toUnmodifiableList() ===");
        List&lt;String&gt; nguonCoNull = Arrays.asList("cache:a", null, "cache:b");

        List&lt;String&gt; l1 = nguonCoNull.stream().toList();
        System.out.println("Stream.toList()               -&gt; class=" + l1.getClass().getName() + " | elements=" + l1);

        List&lt;String&gt; l2 = nguonCoNull.stream().collect(Collectors.toList());
        l2.add("cache:c");
        System.out.println("Collectors.toList()           -&gt; class=" + l2.getClass().getName() + " | after add=" + l2);

        try {
            List&lt;String&gt; l3 = nguonCoNull.stream().collect(Collectors.toUnmodifiableList());
            System.out.println("Unexpected: " + l3);
        } catch (NullPointerException e) {
            System.out.println("Collectors.toUnmodifiableList() with null -&gt; NullPointerException");
        }

        List&lt;String&gt; l3Ok = Stream.of("cache:a", "cache:b").collect(Collectors.toUnmodifiableList());
        System.out.println("Collectors.toUnmodifiableList() no-null   -&gt; class=" + l3Ok.getClass().getName());

        try {
            l1.add("cache:x");
        } catch (UnsupportedOperationException e) {
            System.out.println("Stream.toList().add(...)      -&gt; UnsupportedOperationException");
        }

        System.out.println("&#92;n=== 2. Stream.mapMulti (JDK 16) vs flatMap ===");
        List&lt;SuKienCache&gt; suKien = List.of(
            new SuKienCache("SET", "k1", "hot,user,vip"),
            new SuKienCache("DEL", "k2", ""),
            new SuKienCache("SET", "k3", "session")
        );

        List&lt;String&gt; nhan = suKien.stream()
            .&lt;String&gt;mapMulti((ev, downstream) -&gt; {
                if (ev.tagsCsv().isEmpty()) return;
                for (String tag : ev.tagsCsv().split(",")) {
                    downstream.accept(ev.khoa() + "#" + tag);
                }
            })
            .toList();
        System.out.println("mapMulti tags = " + nhan);

        List&lt;Integer&gt; chuoi = List.of(10, 20, 30, 40, 50, 60, 70);
        int kichThuoc = 3;
        List&lt;List&lt;Integer&gt;&gt; cuaSoJdk21 = IntStream.range(0, (chuoi.size() + kichThuoc - 1) / kichThuoc)
            .mapToObj(i -&gt; chuoi.subList(i * kichThuoc, Math.min((i + 1) * kichThuoc, chuoi.size())))
            .toList();
        System.out.println("JDK 21 workaround windowFixed(3) = " + cuaSoJdk21);
    }
}</code></pre>
<div class="out">=== 1. Stream.toList() vs Collectors.toList() vs Collectors.toUnmodifiableList() ===
Stream.toList()               -&gt; class=java.util.ImmutableCollections$ListN | elements=[cache:a, null, cache:b]
Collectors.toList()           -&gt; class=java.util.ArrayList | after add=[cache:a, null, cache:b, cache:c]
Collectors.toUnmodifiableList() with null -&gt; NullPointerException
Collectors.toUnmodifiableList() no-null   -&gt; class=java.util.ImmutableCollections$List12
Stream.toList().add(...)      -&gt; UnsupportedOperationException

=== 2. Stream.mapMulti (JDK 16) vs flatMap ===
mapMulti tags = [k1#hot, k1#user, k1#vip, k3#session]
JDK 21 workaround windowFixed(3) = [[10, 20, 30], [40, 50, 60], [70]]</div>

<p>Now look at the last line of that demo — why did grouping a stream into fixed windows of 3 elements require an ugly <code>IntStream.range(...)</code> index trick that only works if the input is already a <code>List</code>? Because for ten years, Java's Stream API had an architectural gap:</p>
<ul>
<li>Custom <strong>sources</strong> were extensible via <code>Spliterator</code>.</li>
<li>Custom <strong>terminal operations</strong> were extensible via <code>Collector</code> (<code>stream.collect(...)</code>).</li>
<li>Custom <strong>intermediate operations</strong> did <em>not</em> exist! You were stuck with the fixed menu (<code>filter</code>, <code>map</code>, <code>flatMap</code>, <code>distinct</code>, <code>sorted</code>, <code>limit</code>, <code>takeWhile</code>…).</li>
</ul>
<p><strong>Stream Gatherers</strong> — evolved through <strong>JEP 461 (JDK 22 preview) → JEP 473 (JDK 23 second preview) → JEP 485 (JDK 24 final)</strong> — close that exact gap by adding one extensible intermediate method: <code>Stream.gather(Gatherer&lt;? super T, ?, R&gt;)</code>. Just as <code>Collector&lt;T, A, R&gt;</code> models custom terminal reductions, <code>Gatherer&lt;T, A, R&gt;</code> models custom intermediate operations with four components — where <strong><code>integrator</code> is required</strong> and the other three (<code>initializer</code>, <code>combiner</code>, <code>finisher</code>) are optional:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. <code>initializer()</code></span><span class="lz-t">Private state <code>A</code> (optional)</span><span class="lz-d">Creates a mutable intermediate state (e.g., current window buffer or seen-keys set). Optional for stateless gatherers.</span></div>
<div class="lz-step"><span class="lz-k">2. <code>integrator()</code></span><span class="lz-t">Consume + push + short-circuit (required)</span><span class="lz-d">Required core step: receives <code>(state, element, downstream)</code>, pushes 0, 1, or many outputs via <code>downstream.push(r)</code>, and returns <code>false</code> to short-circuit immediately!</span></div>
<div class="lz-step"><span class="lz-k">3. <code>combiner()</code></span><span class="lz-t">Parallel merge (optional)</span><span class="lz-d">Optional binary operator merging two states when evaluating a parallel stream. If absent, the gatherer still runs safely in sequential order.</span></div>
<div class="lz-step"><span class="lz-k">4. <code>finisher()</code></span><span class="lz-t">Flush tail on end (optional)</span><span class="lz-d">Optional hook called once when upstream finishes so any partial buffer (like the trailing <code>[70]</code> in <code>windowFixed(3)</code>) can be pushed downstream.</span></div>
</div>

<p>JDK 24 also ships five ready-made factories in <code>java.util.stream.Gatherers</code>: <code>windowFixed(int)</code> (non-overlapping batches), <code>windowSliding(int)</code> (overlapping sliding windows — ideal for moving averages or anomaly detection), <code>scan(supplier, op)</code> (running prefix totals), <code>fold(supplier, op)</code> (many-to-one stateful reduction as an intermediate op), and <code>mapConcurrent(maxConcurrency, mapper)</code> (bounded concurrent mapping backed by Virtual Threads!). The snippet below illustrates JDK 24 syntax (illustrative JDK 24 / JEP 485 code — this machine runs JDK 21, so no <code>.out</code> block is attached):</p>
<pre><code class="language-java"><span class="tok-comment">// Illustrative JDK 24+ (JEP 485: Stream Gatherers) — requires JDK 24+, not executed on JDK 21 here</span>
import java.util.*;
import java.util.stream.*;

<span class="tok-comment">// 1. Built-in windowFixed(3): [[10, 20, 30], [40, 50, 60], [70]]</span>
List&lt;List&lt;Integer&gt;&gt; batches = Stream.of(10, 20, 30, 40, 50, 60, 70)
    .gather(Gatherers.windowFixed(3))
    .toList();

<span class="tok-comment">// 2. Built-in windowSliding(3): [[10, 20, 30], [20, 30, 40], [30, 40, 50]]</span>
List&lt;List&lt;Integer&gt;&gt; sliding = Stream.of(10, 20, 30, 40, 50)
    .gather(Gatherers.windowSliding(3))
    .toList();

<span class="tok-comment">// 3. Built-in scan (running sum): [10, 30, 60, 100]</span>
List&lt;Integer&gt; runningSum = Stream.of(10, 20, 30, 40)
    .gather(Gatherers.scan(() -&gt; 0, Integer::sum))
    .toList();

<span class="tok-comment">// 4. Custom Gatherer: distinctBy(keyExtractor) — impossible cleanly in JDK 8–21</span>
static &lt;T, K&gt; Gatherer&lt;T, Set&lt;K&gt;, T&gt; distinctBy(java.util.function.Function&lt;? super T, ? extends K&gt; keyFn) {
    return Gatherer.ofSequential(
        HashSet::new,
        Gatherer.Integrator.ofGreedy((seen, elem, downstream) -&gt; {
            if (seen.add(keyFn.apply(elem))) {
                return downstream.push(elem);
            }
            return true; <span class="tok-comment">// keep consuming upstream</span>
        })
    );
}</code></pre>
<p>Note on parallelism: <code>Gatherer.ofSequential(...)</code> intentionally omits a <code>combiner</code>, so even if the outer stream is <code>.parallel()</code>, this <code>distinctBy</code> stage executes <strong>sequentially</strong>. In general, any gatherer built without a <code>combiner</code> (such as an <code>integrator</code>-only sequential gatherer) falls back to sequential evaluation when used in a parallel stream.</p>

<h3>7. Comparing with Node.js / JavaScript: Array chains, Generators and Iterator Helpers</h3>
<p>Coming from Node.js, you already saw in <a href="/courses/spring-boot/learn?lessonSlug=sb-2-1-stream-api">Spring Boot 2.1</a> that <code>arr.filter(...).map(...)</code> in JavaScript is <strong>eager</strong> and allocates a fresh intermediate array at each step. At the internals level, JavaScript does offer lazy pipelines via <strong>Generator functions</strong> (<code>function*</code>) and modern <strong>Iterator Helpers</strong> (<code>iterator.filter(...).map(...).take(5)</code> in Node.js 22+). Notice two structural differences when comparing them in an interview:</p>
<ul>
<li><strong>Pull vs. Push hot loop:</strong> JavaScript generators are <strong>pull-based</strong> — each step yields a <code>{ value, done }</code> result object upward. Java Streams default to a <strong>push-based <code>Sink</code> chain</strong> driven by <code>Spliterator.forEachRemaining</code>, avoiding per-step <code>{ value, done }</code> wrapper objects and generally giving the JIT compiler a cleaner loop to optimize (see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-5-jit">lesson 1.5</a> for JIT optimization and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">lesson 12.1</a> for verifying with JMH).</li>
<li><strong>Single-threaded event loop vs. <code>trySplit()</code> across cores:</strong> A Node.js iterator pipeline runs on the single V8 event-loop thread; to parallelize CPU work across cores you must explicitly serialize/transfer data to <code>worker_threads</code>. A Java <code>Spliterator</code> splits an in-memory array in place with zero serialization — though on a multi-tenant web server, both Node.js and Java avoid running unbounded CPU batch pipelines on shared request pools.</li>
</ul>

<h3>8. How teams use Streams in production (code review, pitfalls and CTCache)</h3>
<ul>
<li><strong>Code-review checklist for Stream PRs:</strong> (1) Reject <code>peek()</code> containing any side effect or logging that must run; (2) reject <code>parallelStream()</code> inside HTTP controllers, Kafka consumers, or around JDBC/HTTP calls; (3) watch for boxing in hot loops — prefer <code>mapToLong</code> / <code>IntStream</code> over <code>Stream&lt;Integer&gt;</code>; (4) prefer <code>Stream.toList()</code> for read-only responses, but verify no caller or ORM (like Hibernate replacing a <code>@OneToMany</code> collection) tries to call <code>.add()</code> or <code>.sort()</code> on it; (5) use <code>Collectors.toCollection(ArrayList::new)</code> whenever mutability is genuinely required.</li>
<li><strong>Benchmark before optimizing:</strong> Never claim "parallelStream is faster" without measuring with JMH (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">lesson 12.1</a>) and checking thread activity / allocations in JFR (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">lesson 12.2</a>). For typical web payloads (tens to hundreds of DTOs), a sequential stream or plain <code>for</code> loop is both cleaner and faster.</li>
<li><strong>Connection to CTCache:</strong> In <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-3-lab">Lab 6.3</a> and the capstone <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-1-ctcache-de-bai">CTCache</a>, you will build a single-pass custom <code>Collector</code> to aggregate cache hit rate, expired-key counts, and latency buckets across in-memory entries — avoiding intermediate lists and GC pressure under load.</li>
</ul>

<div class="note-ct"><strong>Real-world habit:</strong> When migrating a Spring Boot codebase from JDK 11 to JDK 21, IntelliJ often suggests replacing <code>.collect(Collectors.toList())</code> with <code>.toList()</code>. <strong>Do not blind-apply that refactor across the whole repo!</strong> If a downstream service calls <code>result.sort(...)</code> or Hibernate merges that list into an entity, <code>Stream.toList()</code> will throw <code>UnsupportedOperationException</code> at run time. Always check every caller first.</div>

<h3>9. What interviewers will ask</h3>
<ol>
<li><strong>(Fresher → 1 year) Why does <code>list.stream().peek(System.out::println).count()</code> print nothing on JDK 21?</strong>
<p><em>Model answer:</em> Since JDK 9, <code>count()</code> checks <code>exactOutputSizeIfKnown()</code> (seen in <code>ReduceOps$5</code>). Because <code>List</code> reports the <code>SIZED</code> characteristic and <code>peek()</code> (as well as <code>map()</code>) does not change element count, the pipeline already knows the exact size and short-circuits in O(1) without traversing any element. <em>Follow-up "why":</em> "What if you add <code>.filter(Objects::nonNull)</code> before <code>peek()</code>?" — <code>filter</code> clears the <code>SIZED</code> flag because the output count is no longer known upfront, forcing full traversal so <code>peek()</code> runs. <em>Common mistake:</em> Answering "because <code>count()</code> is lazy" — <code>count()</code> is a terminal operation, not lazy; it is <em>size-optimized</em>.</p></li>

<li><strong>(1–2 years) What are the exact differences between <code>Stream.toList()</code>, <code>Collectors.toList()</code> and <code>Collectors.toUnmodifiableList()</code>?</strong>
<p><em>Model answer:</em> <code>Collectors.toList()</code> currently returns a mutable <code>ArrayList</code> (though Javadoc does not guarantee mutability) and allows <code>null</code>. <code>Collectors.toUnmodifiableList()</code> returns an unmodifiable list and <strong>rejects <code>null</code></strong> with <code>NullPointerException</code> (calling <code>listFromTrustedArray</code>). <code>Stream.toList()</code> (JDK 16) also returns an unmodifiable <code>ImmutableCollections$ListN</code>, <strong>allows <code>null</code></strong> (calling <code>listFromTrustedArrayNullsAllowed(toArray())</code>), and can allocate the backing array once when the stream is <code>SIZED</code>. <em>Follow-up "why":</em> "Why did changing <code>Collectors.toList()</code> to <code>Stream.toList()</code> break our JPA service?" — Because the caller or JPA provider tried to mutate/sort the returned list, hitting <code>UnsupportedOperationException</code>. <em>Common mistake:</em> Claiming <code>Stream.toList()</code> throws NPE on <code>null</code> like <code>List.of()</code>.</p></li>

<li><strong>(1–2 years) How does <code>Spliterator</code> differ from <code>Iterator</code>, and why is <code>LinkedList.parallelStream()</code> much slower than <code>ArrayList.parallelStream()</code>?</strong>
<p><em>Model answer:</em> <code>Spliterator</code> combines traversal (<code>tryAdvance</code>, <code>forEachRemaining</code>), parallel decomposition (<code>trySplit</code>), size estimation (<code>estimateSize</code>), and 8 optimization characteristics. <code>ArrayListSpliterator.trySplit()</code> computes the midpoint index in O(1) with zero copying. <code>LinkedList</code> has no random access, so its <code>trySplit()</code> walks nodes sequentially and copies batches (starting at 1,024 elements) into temporary arrays — creating memory allocation and sequential pointer-chasing overhead. <em>Follow-up "why":</em> "Why doesn't <code>HashSet</code> report <code>SUBSIZED</code> even though it reports <code>SIZED</code>?" — The whole set knows its exact <code>size</code>, but when splitting hash table buckets in half, the spliterator cannot know how many entries sit in each bucket range without traversing them. <em>Common mistake:</em> Thinking <code>parallelStream()</code> automatically speeds up any <code>Collection</code>.</p></li>

<li><strong>(2–3 years) When writing a custom <code>Collector&lt;T, A, R&gt;</code>, what goes wrong if you wrongly declare <code>IDENTITY_FINISH</code> or <code>CONCURRENT</code>?</strong>
<p><em>Model answer:</em> Declaring <code>IDENTITY_FINISH</code> tells the runtime to skip <code>finisher()</code> and perform an unchecked cast <code>(R) accumulator</code>; if <code>A</code> is not assignable to <code>R</code>, it throws <code>ClassCastException</code> at run time. Declaring <code>CONCURRENT</code> (along with <code>UNORDERED</code>) tells a parallel stream to call <code>supplier()</code> only <strong>once</strong> and let all worker threads call <code>accumulator()</code> concurrently on that single container — if <code>A</code> is not thread-safe, you get silent data corruption / lost updates. <em>Follow-up "why":</em> "If I declare <code>CONCURRENT</code> without <code>UNORDERED</code> on an <code>ArrayList.parallelStream()</code>, will it run concurrently?" — No! Because the stream is <code>ORDERED</code>, the engine only uses concurrent single-container accumulation when either the stream is unordered or the collector declares <code>UNORDERED</code>; otherwise it falls back to per-thread containers + <code>combiner</code>. <em>Common mistake:</em> Thinking <code>CONCURRENT</code> automatically makes an accumulator thread-safe.</p></li>

<li><strong>(2–3 years) Why must the accumulator/combiner in a parallel <code>reduce()</code> or custom <code>Collector</code> be associative, and why does <code>List.of(1, 2, 3, 4).parallelStream().reduce(10, Integer::sum)</code> return <code>50</code> instead of <code>20</code>?</strong>
<p><em>Model answer:</em> In a parallel reduction, ForkJoin splits the input into independent partitions, seeds <em>each</em> partition with <code>identity</code>, reduces them in arbitrary parenthesization, and merges partial results up a binary tree via the combiner. For that tree reduction to match sequential left-to-right folding, the operator must be <strong>associative</strong> (<code>op(op(a, b), c) == op(a, op(b, c))</code>) and <code>identity</code> must be a true mathematical identity (<code>op(identity, x) == x</code>). Because <code>10 + x != x</code>, each of the 4 leaves starts with <code>10</code>, adding <code>40</code> instead of <code>10</code> (giving <code>50</code>); similarly, non-associative subtraction <code>reduce(0, (a, b) -&gt; a - b)</code> gives <code>0</code> in parallel vs. <code>-10</code> sequentially. <em>Follow-up "why":</em> "Does the operator also have to be commutative (<code>op(a, b) == op(b, a)</code>)?" — No! For an <code>ORDERED</code> stream, ForkJoin merges left-child and right-child results in encounter order, so string concatenation (associative, non-commutative) still produces the exact ordered result; commutativity is only needed if you drop order via <code>unordered()</code>. <em>Common mistake:</em> Thinking <code>identity</code> is just an "initial offset" applied once at the start of the stream.</p></li>

<li><strong>(3–4 years) What architectural limitation of Java 8 Streams do Stream Gatherers (JDK 24, JEP 485) solve, and how do you isolate a parallel stream on JDK 21?</strong>
<p><em>Model answer:</em> Java 8 let developers extend sources (<code>Spliterator</code>) and terminals (<code>Collector</code>), but offered no way to write custom intermediate operations (like sliding windows, running scans, or <code>distinctBy</code>) without breaking laziness or using stateful hacks. JEP 485 adds <code>Stream.gather(Gatherer)</code> with <code>initializer</code>, <code>integrator</code> (supporting <code>downstream.push</code> and short-circuiting), <code>combiner</code>, and <code>finisher</code>, plus built-ins like <code>windowFixed</code>, <code>windowSliding</code>, <code>scan</code>, <code>fold</code>, and Virtual-Thread-backed <code>mapConcurrent</code>. For parallel stream isolation on JDK 21, submitting the stream inside a dedicated <code>ForkJoinPool</code> keeps tasks off <code>commonPool</code>, though for I/O concurrency you should use Virtual Threads or <code>CompletableFuture</code> with an explicit executor instead of parallel streams. <em>Follow-up "why":</em> "Why is <code>Gatherers.mapConcurrent</code> safer for I/O than <code>parallelStream().map(...)</code>?" — Because <code>mapConcurrent</code> bounds concurrency explicitly (<code>maxConcurrency</code>) and executes on Virtual Threads rather than blocking the fixed-size platform threads of <code>ForkJoinPool.commonPool()</code>. <em>Common mistake:</em> Describing Gatherers as a replacement for <code>Collector</code> — Gatherers are <em>intermediate</em> operations, whereas Collectors remain <em>terminal</em> operations.</p></li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>01-pipeline-va-co.java</code> with <code>--add-opens java.base/java.util.stream=ALL-UNNAMED</code>, then insert <code>.distinct()</code> between <code>map</code> and <code>sorted</code>. Observe how <code>depth</code>, <code>stateful</code>, and <code>combinedFlags</code> change.</li>
<li>Modify <code>02-spliterator-va-dac-tinh.java</code> to add a <code>LinkedHashSet</code> and a <code>PriorityQueue</code> to section 1. Record which of the 8 characteristics each one reports and explain why <code>PriorityQueue</code> does <em>not</em> report <code>SORTED</code> (a binary heap only guarantees the root is minimal, so traversing its backing array does not yield elements in sorted order — see <code>PriorityQueue</code> in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-3-linkedhashmap-treemap">lesson 3.3</a>).</li>
<li>In <code>04-custom-collector.java</code>, extend <code>BoTichLuy</code> and <code>ThongKeDoTre</code> to also track the slowest endpoint name (<code>endpointChamNhat</code>) and ensure <code>gop()</code> merges it deterministically so <code>Sequential equals Parallel?</code> stays <code>true</code>.</li>
<li>In <code>05-parallel-spliterator-va-pool.java</code>, replace <code>LongStream.iterate(1L, x -&gt; x + 1L).limit(n)</code> with <code>LongStream.rangeClosed(1L, n)</code> and compare its parallel runtime against <code>LongStream.iterate</code> (<code>148 ms</code> on the author's machine).</li>
</ol>
<p><strong>Done when:</strong> Step 1 prints 5 pipeline stages with two <code>stateful=true</code> stages; Step 2 shows <code>LinkedHashSet</code> has <code>ORDERED | DISTINCT | SIZED | SUBSIZED</code> while <code>PriorityQueue</code> lacks <code>SORTED</code>; Step 3 prints <code>Sequential equals Parallel? true</code> including <code>endpointChamNhat</code>; Step 4 runs noticeably faster than <code>LongStream.iterate</code> parallel and close to <code>ArrayList parallel</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k"><code>AbstractPipeline</code></span><span class="v">The internal doubly-linked list node representing one Stream stage (<code>Head</code>, <code>StatelessOp</code>, or <code>StatefulOp</code>) plus accumulated <code>combinedFlags</code>.</span></div>
<div class="kv"><span class="k"><code>Sink</code></span><span class="v">The push-based consumer protocol (<code>begin</code>, <code>accept</code>, <code>end</code>, <code>cancellationRequested</code>) wired in reverse by <code>wrapSink()</code> when a terminal op runs.</span></div>
<div class="kv"><span class="k"><code>StreamOpFlag</code></span><span class="v">Internal bitmask tracking <code>DISTINCT</code>, <code>SORTED</code>, <code>ORDERED</code>, <code>SIZED</code>, and <code>SHORT_CIRCUIT</code> across stages to enable optimizations like O(1) <code>count()</code>.</span></div>
<div class="kv"><span class="k"><code>Spliterator</code></span><span class="v">A traversable and splittable data source (<code>tryAdvance</code>, <code>forEachRemaining</code>, <code>trySplit</code>) advertising up to 8 characteristics.</span></div>
<div class="kv"><span class="k"><code>SUBSIZED</code></span><span class="v">Characteristic promising that not only the root <code>Spliterator</code>, but every child produced by <code>trySplit()</code>, knows its exact size.</span></div>
<div class="kv"><span class="k">Stateful operation</span><span class="v">An intermediate op (<code>sorted</code>, <code>distinct</code>, <code>limit</code>, <code>takeWhile</code>) that remembers past elements and can act as a memory or parallel-ordering barrier.</span></div>
<div class="kv"><span class="k"><code>Collector&lt;T, A, R&gt;</code></span><span class="v">Mutable reduction specification with five parts (<code>supplier</code>, <code>accumulator</code>, <code>combiner</code>, <code>finisher</code>, <code>characteristics</code>).</span></div>
<div class="kv"><span class="k"><code>Gatherer</code> (JEP 485)</span><span class="v">JDK 24 API for custom intermediate Stream operations (<code>initializer</code>, <code>integrator</code>, <code>combiner</code>, <code>finisher</code>), including <code>windowFixed</code>, <code>windowSliding</code>, <code>scan</code>, and <code>mapConcurrent</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Building a Stream only chains <code>AbstractPipeline</code> nodes; calling a terminal op wires a push-based <code>Sink</code> chain in reverse via <code>wrapSink()</code> — and if <code>SIZED</code> survives to <code>count()</code>, <code>peek()</code> and <code>map()</code> may be skipped completely.</li>
<li><code>Spliterator</code> drives both optimizations (skipping redundant <code>sorted()</code> on natural <code>TreeSet</code> or <code>distinct()</code> on <code>HashSet</code>) and parallel splitting efficiency (<code>ArrayList</code> splits O(1) in half; <code>LinkedList</code> copies 1,024-element arrays; <code>Stream.iterate</code> splits poorly).</li>
<li>Unbounded stateful ops (<code>sorted</code>, <code>distinct</code>) buffer in RAM and cannot terminate on infinite streams; dropping order via <code>.unordered()</code> unlocks faster parallel <code>distinct()</code> and <code>limit()</code>.</li>
<li>A custom <code>Collector&lt;T, A, R&gt;</code> runs lock-free in parallel via per-task containers + <code>combiner</code>; never set <code>IDENTITY_FINISH</code> when <code>A != R</code> or <code>CONCURRENT</code> on a non-thread-safe container.</li>
<li>All parallel streams default to <code>ForkJoinPool.commonPool()</code> (<code>cores - 1</code> threads): isolate heavy CPU streams on a dedicated pool, never put blocking I/O or untrusted user bursts into <code>commonPool</code>.</li>
<li><code>Stream.toList()</code> (JDK 16) returns an unmodifiable list that <strong>allows <code>null</code></strong> via <code>listFromTrustedArrayNullsAllowed</code> (unlike <code>Collectors.toUnmodifiableList()</code>), and <strong>Stream Gatherers (JEP 485, JDK 24)</strong> add extensible intermediate operations to complete the Stream API.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — Package java.util.stream</span><span class="lc-sub">Official specification of Stream pipelines, stateless vs. stateful ops, non-interference, encounter order, and reduction laws.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Spliterator.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — Spliterator</span><span class="lc-sub">Exact definitions and invariants of all 8 characteristic flags, late-binding rules, and trySplit() contracts.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collector.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — Collector</span><span class="lc-sub">Identity and associativity constraints for custom collectors plus exact semantics of CONCURRENT, UNORDERED, and IDENTITY_FINISH.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/485" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OpenJDK JEP 485 — Stream Gatherers (JDK 24)</span><span class="lc-sub">Design motivation, Gatherer interface, Integrator short-circuiting, and the 5 built-in Gatherers factories.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.2 · Stream từ bên trong</span>
<h2>Một Stream là danh sách liên kết đôi gồm các tầng <code>AbstractPipeline</code>, chuỗi <code>Sink</code> và cờ <code>Spliterator</code> — không phải collection cải trang</h2>
<p class="lead">Lập trình viên Java nào cũng biết nối <code>filter().map().toList()</code>. Nhưng vào vòng phỏng vấn mức 3–4 năm kinh nghiệm — hoặc khi một dòng <code>peek().count()</code> tưởng vô hại đột nhiên không chạy, khi <code>parallelStream()</code> trên <code>LinkedList</code> kém hiệu quả hơn <code>ArrayList</code> song song (hay <code>LongStream.iterate(...).parallel()</code> còn chậm hơn cả vòng đơn luồng), hay khi <code>ForkJoinPool.commonPool()</code> dùng chung làm đơ các request không liên quan trên production — cú pháp bề mặt sẽ không cứu nổi bạn. Bài này mở nắp ca-pô của <code>java.util.stream</code> trên JDK 21: bạn sẽ soi tận mắt các tầng <code>AbstractPipeline</code> và bytecode của <code>Sink</code>, giải mã đủ 8 đặc tính <code>Spliterator</code> ngay từ mã nguồn OpenJDK, xem vì sao các thao tác có trạng thái (stateful) chặn song song trừ khi hiểu <code>unordered()</code>, tự viết một <code>Collector&lt;T, A, R&gt;</code> an toàn từ đầu, cách ly parallel stream khỏi <code>commonPool</code>, đối chiếu <code>Stream.toList()</code> với <code>Collectors.toUnmodifiableList()</code> tới tận <code>ImmutableCollections.java</code>, và hiểu cách <strong>Stream Gatherers (JEP 485, JDK 24)</strong> lấp mảnh ghép cuối cùng của Stream API.</p>

<h3>Học xong bài này bạn làm được gì</h3>
<ul>
<li>Lần được đường đi bên trong <code>AbstractPipeline</code>: các thao tác trung gian nối thành danh sách liên kết đôi, chỉ khi gọi thao tác kết thúc mới bọc ngược thành chuỗi <code>Sink</code> (<code>wrapSink</code>) để đẩy dữ liệu — và giải thích vì sao <code>list.stream().peek(...).count()</code> bỏ qua hẳn <code>peek()</code> từ JDK 9 trở đi.</li>
<li>Đọc hiểu đủ 8 bit đặc tính (characteristics) của <code>Spliterator</code> từ mã nguồn OpenJDK 21 (<code>Spliterator.java</code>, <code>ArrayList.java</code>), giải thích vì sao <code>ArrayList</code> chia đôi trong O(1) còn <code>LinkedList</code> phải chép từng lô 1.024 nút sang mảng, và tự viết một <code>Spliterator</code> chia nhánh được.</li>
<li>Phân biệt thao tác không trạng thái (stateless) với thao tác có trạng thái (stateful: có giới hạn và không giới hạn), chứng minh cờ <code>SORTED</code> và <code>DISTINCT</code> triệt tiêu công việc thừa ra sao, và đo tốc độ tăng thêm nhờ <code>.unordered()</code> với <code>distinct()</code> / <code>limit()</code> song song.</li>
<li>Tự viết một <code>Collector&lt;T, A, R&gt;</code> đầy đủ 5 thành phần và 3 cờ <code>Characteristics</code>, đồng thời chẩn đoán đúng lỗi nổ khi khai báo sai <code>IDENTITY_FINISH</code> hoặc <code>CONCURRENT</code>.</li>
<li>Quyết định có căn cứ khi nào parallel stream thật sự nhanh hơn (mô hình NQ + chất lượng chia nhánh), cách ly tác vụ CPU nặng sang <code>ForkJoinPool</code> riêng, và chặn nguy cơ cạn kiệt <code>commonPool</code> dẫn tới từ chối dịch vụ (DoS) trên server web.</li>
<li>Phân biệt rành mạch <code>Stream.toList()</code>, <code>Collectors.toList()</code> và <code>Collectors.toUnmodifiableList()</code> (đặc biệt là cách xử lý phần tử <code>null</code>), dùng <code>Stream.mapMulti</code> trên JDK 21, và giải thích 4 thành phần cùng 5 nhà máy dựng sẵn của <strong>Stream Gatherers (JEP 485, JDK 24)</strong>.</li>
</ul>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/spring-boot/learn?lessonSlug=sb-2-1-stream-api">Spring Boot — 2.1 Stream API</a>: cú pháp dùng Stream hằng ngày (<code>filter</code>, <code>map</code>, <code>reduce</code>, <code>groupingBy</code>, <code>toMap</code>), tính lười bề mặt, stream chỉ dùng một lần, lỗi race khi <code>parallel().forEach(list::add)</code> và lý do cấm đặt I/O chặn vào <code>parallelStream()</code>. <a href="/courses/spring-boot/learn?lessonSlug=sb-2-2-optional">Spring Boot — 2.2 Optional và an toàn null</a> đã dạy <code>Optional</code>, và <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs2-on">PRO192 — bài tập CS.2</a> đã luyện Stream trên JDK 8. Bài này <strong>KHÔNG giảng lại</strong> những phần đó hay dùng lại ví dụ của chúng; ta đi thẳng vào kiến trúc bên trong JDK 21, bytecode, mã nguồn OpenJDK, tự viết Collector và Gatherers của JDK 24.</p></div>

<h3>0. Chuẩn bị và chạy thử từng bước</h3>
<p>Bạn chỉ cần máy có JDK 21 (<code>java -version</code> ra bản 21). Lưu 6 tệp demo độc lập dưới đây vào cùng một thư mục rồi chạy lần lượt. Demo 1 dùng cờ <code>--add-opens java.base/java.util.stream=ALL-UNNAMED</code> thuần tuý để soi các trường <code>private</code> của <code>AbstractPipeline</code> khi học; tuyệt đối không gắn cờ đó lên production chỉ để chọc vào lớp nội bộ của JDK:</p>
<pre><code class="language-bash">java --add-opens java.base/java.util.stream=ALL-UNNAMED 01-pipeline-va-co.java  <span class="tok-comment"># mục 1: tầng pipeline, SIZED count, ngắt sớm flatMap</span>
javap -c -p java.util.stream.AbstractPipeline                                    <span class="tok-comment"># mục 1: bytecode wrapSink</span>
javap -c -p 'java.util.stream.ReduceOps$5'                                       <span class="tok-comment"># mục 1: tối ưu SIZED của count()</span>
java 02-spliterator-va-dac-tinh.java                                             <span class="tok-comment"># mục 2: 8 cờ, trySplit, SORTED, Spliterator tự viết</span>
java 03-stateful-va-unordered.java                                               <span class="tok-comment"># mục 3: bỏ qua DISTINCT, parallel có/không thứ tự</span>
java 04-custom-collector.java                                                    <span class="tok-comment"># mục 4: Collector tự viết, bẫy IDENTITY_FINISH &amp; CONCURRENT</span>
java 05-parallel-spliterator-va-pool.java                                        <span class="tok-comment"># mục 5: giá của tách nhánh &amp; cách ly bằng ForkJoinPool riêng</span>
java 06-tolist-va-mapmulti.java                                                  <span class="tok-comment"># mục 6: Stream.toList vs Collectors, mapMulti</span>
javap -c -p java.util.stream.ReferencePipeline                                   <span class="tok-comment"># mục 6: bytecode ReferencePipeline.toList()</span></code></pre>
<p>Mọi khối output bên dưới đều chép nguyên văn từ lần chạy thật trên máy soạn (<strong>JDK 21.0.9, macOS arm64, 10 lõi</strong> — số đo mili giây và thứ tự phần tử song song không có thứ tự trên máy bạn sẽ khác, nhưng cấu trúc và quy luật hành vi là giống hệt).</p>

<h3>1. Bên trong một Stream pipeline: <code>AbstractPipeline</code>, chuỗi <code>Sink</code>, cờ <code>StreamOpFlag</code> và cơ chế ngắt sớm</h3>
<p>Liên tưởng đời thường: hãy tưởng tượng bạn đang dựng một dây chuyền đóng gói trong xưởng. Khi bạn viết <code>list.stream().filter(...).map(...).sorted()</code>, <strong>chưa có món hàng nào lăn trên băng chuyền cả</strong>. Bạn mới chỉ ghim các phiếu mô tả công đoạn nối tiếp nhau (Tầng 0 → Tầng 1 → Tầng 2 → Tầng 3). Chỉ ngay lúc bạn bấm nút chạy bằng một thao tác kết thúc (terminal operation) như <code>toList()</code> hay <code>findFirst()</code>, người quản đốc mới đi <strong>ngược từ thùng thành phẩm về đầu kho</strong>, nối vòi ra của trạm trước vào phễu vào của trạm sau. Lắp xong chuỗi phễu đó thì đầu kho mới đẩy từng món hàng chạy xuyên qua chuỗi — và hễ thùng thành phẩm giơ cờ "đủ rồi, dừng lại", đầu kho ngưng đẩy ngay lập tức.</p>
<p>Trước khi soi mã bên trong, hãy gắn hình ảnh dây chuyền đó vào đúng 4 tên lớp JDK bạn sắp gặp: <strong><code>Sink</code></strong> là bồn nhận dữ liệu có 3 hàm cốt lõi — <code>begin(size)</code> để chuẩn bị, <code>accept(e)</code> để nhận từng món hàng, và <code>end()</code> để khép sổ (kèm <code>cancellationRequested()</code> để báo dừng sớm); <strong><code>Sink.ChainedReference</code></strong> là lớp <code>Sink</code> bọc giữ con trỏ tới <code>Sink</code> kế tiếp phía sau để xử lý xong thì đẩy tiếp xuống dưới; còn mỗi nút tầng trong <code>AbstractPipeline</code> là một trong ba loại: <strong><code>Head</code></strong> (tầng nguồn, độ sâu 0), <strong><code>StatelessOp</code></strong> (tầng trung gian không trạng thái như <code>filter</code>, <code>map</code>), hoặc <strong><code>StatefulOp</code></strong> (tầng có trạng thái như <code>sorted</code>, <code>distinct</code>).</p>
<p>Bên trong gói <code>java.util.stream</code>, mọi đối tượng <code>Stream</code> đều là thể hiện của lớp trừu tượng <code>AbstractPipeline</code> (với luồng đối tượng tham chiếu là lớp con <code>ReferencePipeline</code>). Mỗi tầng (stage) giữ 4 trường cốt lõi mà bạn kiểm được bằng <code>javap -p java.util.stream.AbstractPipeline</code>: <code>sourceStage</code> (con trỏ về tầng nguồn), <code>previousStage</code> và <code>nextStage</code> (tạo thành danh sách liên kết đôi), <code>depth</code> (độ sâu: 0 cho <code>Head</code>, 1 cho thao tác trung gian đầu tiên…), và <code>combinedFlags</code> (mặt nạ bit <code>StreamOpFlag</code> — tổ hợp cờ tính chất được cộng dồn từ nguồn tới đúng tầng đó).</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Pha 1 · Dựng khung</span><span class="lz-t">Danh sách liên kết đôi <code>AbstractPipeline</code></span><span class="lz-d"><code>Head</code> (depth 0) → <code>StatelessOp</code> (<code>filter</code>, depth 1) → <code>StatelessOp</code> (<code>map</code>, depth 2) → <code>StatefulOp</code> (<code>sorted</code>, depth 3). Mỗi lời gọi chỉ tạo một nút tầng nhỏ và tính <code>combinedFlags</code>; chưa chạm phần tử nào.</span></div>
<div class="lz-step"><span class="lz-k">Pha 2 · Bọc phễu</span><span class="lz-t">Đi ngược bằng <code>wrapSink()</code></span><span class="lz-d">Khi thao tác kết thúc gọi <code>evaluate()</code>, <code>AbstractPipeline.wrapSink(terminalSink)</code> đi ngược từ <code>depth</code> về 1, gọi <code>opWrapSink(prevFlags, sink)</code> để mỗi tầng bọc <code>Sink</code> (bồn nhận dữ liệu) phía sau thành một <code>Sink.ChainedReference</code>.</span></div>
<div class="lz-step"><span class="lz-k">Pha 3 · Đẩy dữ liệu</span><span class="lz-t"><code>begin</code> → <code>accept</code> → <code>end</code></span><span class="lz-d">Tầng đầu gọi <code>sink.begin(exactSize)</code>, cho <code>Spliterator</code> đẩy từng phần tử vào <code>sink.accept(e)</code> (kiểm tra <code>sink.cancellationRequested()</code> nếu có ngắt sớm — short-circuiting), rồi khép lại bằng <code>sink.end()</code>.</span></div>
</div>

<p>Nhìn thẳng vào bytecode thật trên JDK 21 của <code>AbstractPipeline.wrapSink</code> và <code>ReduceOps$5</code> (lớp nội bộ cài đặt <code>Stream.count()</code>). Hai sự thật quan trọng hiện ra rõ mồn một:</p>
<pre><code class="language-bash">javap -c -p java.util.stream.AbstractPipeline   <span class="tok-comment"># trích đoạn: wrapSink</span>
javap -c -p 'java.util.stream.ReduceOps$5'      <span class="tok-comment"># trích đoạn: evaluateSequential của count()</span></code></pre>
<div class="out">  final &lt;P_IN&gt; java.util.stream.Sink&lt;P_IN&gt; wrapSink(java.util.stream.Sink&lt;E_OUT&gt;);
    Code:
       0: aload_1
       1: invokestatic  #133                // Method java/util/Objects.requireNonNull:(Ljava/lang/Object;)Ljava/lang/Object;
       4: pop
       5: aload_0
       6: astore_2
       7: aload_2
       8: getfield      #35                 // Field depth:I
      11: ifle          35
      14: aload_2
      15: aload_2
      16: getfield      #7                  // Field previousStage:Ljava/util/stream/AbstractPipeline;
      19: getfield      #32                 // Field combinedFlags:I
      22: aload_1
      23: invokevirtual #235                // Method opWrapSink:(ILjava/util/stream/Sink;)Ljava/util/stream/Sink;
      26: astore_1
      27: aload_2
      28: getfield      #7                  // Field previousStage:Ljava/util/stream/AbstractPipeline;
      31: astore_2
      32: goto          7
      35: aload_1
      36: areturn
…
  public &lt;P_IN&gt; java.lang.Long evaluateSequential(java.util.stream.PipelineHelper&lt;T&gt;, java.util.Spliterator&lt;P_IN&gt;);
    Code:
       0: aload_1
       1: aload_2
       2: invokevirtual #12                 // Method java/util/stream/PipelineHelper.exactOutputSizeIfKnown:(Ljava/util/Spliterator;)J
       5: lstore_3
       6: lload_3
       7: ldc2_w        #18                 // long -1l
      10: lcmp
      11: ifeq          19
      14: lload_3
      15: invokestatic  #20                 // Method java/lang/Long.valueOf:(J)Ljava/lang/Long;
      18: areturn
      19: aload_0
      20: aload_1
      21: aload_2
      22: invokespecial #26                 // Method java/util/stream/ReduceOps$ReduceOp.evaluateSequential:(Ljava/util/stream/PipelineHelper;Ljava/util/Spliterator;)Ljava/lang/Object;
      25: checkcast     #21                 // class java/lang/Long
      28: areturn</div>
<p>Đọc các lệnh bytecode từ dòng <code>0..18</code> của <code>ReduceOps$5.evaluateSequential</code>. Trước khi đụng tới bất kỳ phần tử nào, <code>count()</code> gọi <code>exactOutputSizeIfKnown(spliterator)</code>. Nếu pipeline vẫn còn giữ cờ <code>SIZED</code> (biết chắc kích thước đầu ra — tức nguồn biết cỡ thật và không có tầng nào như <code>filter</code> hay <code>flatMap</code> làm tăng/giảm số lượng phần tử), <code>count()</code> trả ngay con số <code>long</code> đó trong thời gian <strong>O(1) mà KHÔNG hề chạy bất kỳ tầng <code>map</code> hay <code>peek</code> nào phía trước</strong>! Tối ưu này được thêm từ JDK 9 và tới giờ vẫn làm rất nhiều lập trình viên ngỡ ngàng.</p>

<p>Ta chứng minh cả 3 hành vi trong <code>01-pipeline-va-co.java</code>: (1) in chuỗi nút <code>AbstractPipeline</code> và cờ <code>combinedFlags</code> thật, (2) kiểm chứng <code>peek().count()</code> so với <code>map().peek().count()</code> và <code>filter().peek().count()</code>, (3) kiểm chứng trên JDK 21 khi <code>flatMap</code> đi cùng <code>findFirst()</code> thì stream con bên trong có dừng sớm ngay khi tìm thấy hay không:</p>
<pre><code class="language-java"><span class="tok-comment">// 01-pipeline-va-co.java — Soi tầng AbstractPipeline, tối ưu SIZED của count() và ngắt sớm trong flatMap</span>
import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.*;

class PipelineVaCo {
    record BanGhiCache(String khoa, int kichThuocByte, boolean trungCache) {}

    public static void main(String[] args) throws Exception {
        List&lt;BanGhiCache&gt; ds = List.of(
            new BanGhiCache("user:101", 240, true),
            new BanGhiCache("user:102", 1800, false),
            new BanGhiCache("order:9", 512, true),
            new BanGhiCache("user:103", 96, true),
            new BanGhiCache("session:7", 4096, false)
        );

        System.out.println("=== 1. Inspect AbstractPipeline doubly-linked stages ===");
        Stream&lt;String&gt; pipeline = ds.stream()
            .filter(BanGhiCache::trungCache)
            .map(BanGhiCache::khoa)
            .sorted();
        inChuoiTang(pipeline);

        System.out.println("&#92;n=== 2. SIZED optimization: peek() + count() skipped in JDK 9+ ===");
        AtomicInteger demKhongFilter = new AtomicInteger();
        long c1 = ds.stream()
            .peek(x -&gt; demKhongFilter.incrementAndGet())
            .count();
        System.out.println("list.stream().peek().count() = " + c1 + " | peek ran = " + demKhongFilter.get() + " times");

        AtomicInteger demCoMap = new AtomicInteger();
        long c2 = ds.stream()
            .map(BanGhiCache::khoa)
            .peek(x -&gt; demCoMap.incrementAndGet())
            .count();
        System.out.println("list.stream().map().peek().count() = " + c2 + " | peek ran = " + demCoMap.get() + " times");

        AtomicInteger demCoFilter = new AtomicInteger();
        long c3 = ds.stream()
            .filter(x -&gt; x.kichThuocByte() &gt; 0)
            .peek(x -&gt; demCoFilter.incrementAndGet())
            .count();
        System.out.println("list.stream().filter().peek().count() = " + c3 + " | peek ran = " + demCoFilter.get() + " times");

        System.out.println("&#92;n=== 3. Short-circuiting inside flatMap + findFirst (JDK 21) ===");
        AtomicInteger demInner = new AtomicInteger();
        Optional&lt;String&gt; timThay = List.of("A", "B", "C").stream()
            .flatMap(nhom -&gt; IntStream.rangeClosed(1, 5).mapToObj(i -&gt; {
                demInner.incrementAndGet();
                String ma = nhom + "-" + i;
                System.out.println("  inner produced: " + ma);
                return ma;
            }))
            .filter(ma -&gt; ma.equals("A-3"))
            .findFirst();
        System.out.println("findFirst = " + timThay.orElse("none") + " | total inner elements produced = " + demInner.get() + " / 15");
    }

    static void inChuoiTang(Stream&lt;?&gt; s) throws Exception {
        Class&lt;?&gt; ap = Class.forName("java.util.stream.AbstractPipeline");
        Field fPrev = ap.getDeclaredField("previousStage");
        Field fDepth = ap.getDeclaredField("depth");
        Field fFlags = ap.getDeclaredField("combinedFlags");
        Method mStateful = ap.getDeclaredMethod("opIsStateful");
        fPrev.setAccessible(true);
        fDepth.setAccessible(true);
        fFlags.setAccessible(true);
        mStateful.setAccessible(true);

        List&lt;Object&gt; stages = new ArrayList&lt;&gt;();
        Object cur = s;
        while (cur != null) {
            stages.add(cur);
            cur = fPrev.get(cur);
        }
        Collections.reverse(stages);

        for (Object st : stages) {
            int depth = fDepth.getInt(st);
            int flags = fFlags.getInt(st);
            String stateful = (depth == 0) ? "HEAD" : String.valueOf(mStateful.invoke(st));
            System.out.printf("  depth=%d | stateful=%-5s | combinedFlags=0x%04x | class=%s%n",
                depth, stateful, flags, st.getClass().getName());
        }
    }
}</code></pre>
<div class="out">=== 1. Inspect AbstractPipeline doubly-linked stages ===
  depth=0 | stateful=HEAD  | combinedFlags=0x005f | class=java.util.stream.ReferencePipeline$Head
  depth=1 | stateful=false | combinedFlags=0x009f | class=java.util.stream.ReferencePipeline$2
  depth=2 | stateful=false | combinedFlags=0x009a | class=java.util.stream.ReferencePipeline$3
  depth=3 | stateful=true  | combinedFlags=0x0096 | class=java.util.stream.SortedOps$OfRef

=== 2. SIZED optimization: peek() + count() skipped in JDK 9+ ===
list.stream().peek().count() = 5 | peek ran = 0 times
list.stream().map().peek().count() = 5 | peek ran = 0 times
list.stream().filter().peek().count() = 5 | peek ran = 5 times

=== 3. Short-circuiting inside flatMap + findFirst (JDK 21) ===
  inner produced: A-1
  inner produced: A-2
  inner produced: A-3
findFirst = A-3 | total inner elements produced = 3 / 15</div>
<p>Đọc kỹ từng phần trong output thật trên:</p>
<ul>
<li><strong>Chuỗi tầng thật:</strong> <code>Head</code> (depth 0) nối với <code>ReferencePipeline$2</code> (<code>filter</code>, không trạng thái), <code>ReferencePipeline$3</code> (<code>map</code>, không trạng thái), rồi <code>SortedOps$OfRef</code> (<code>sorted</code>, <code>stateful=true</code>). Để đọc được dãy hex <code>combinedFlags</code> (<code>0x005f → 0x009f → 0x009a → 0x0096</code>), hãy nhớ mỗi cờ trong <code>StreamOpFlag</code> chiếm <strong>2 bit</strong>: <code>01</code> là BẬT (SET), <code>10</code> là XOÁ (CLEAR), còn <code>11</code> là chưa biết/giữ nguyên. Bảng nhỏ dưới giải mã từng bit đổi qua 4 tầng:</li>
<li><strong>Cắt bỏ nhờ <code>SIZED</code>:</strong> Cả <code>list.stream().peek().count()</code> lẫn <code>list.stream().map().peek().count()</code> đều gọi <code>peek</code> <strong>0 lần</strong>! Vì <code>map</code> luôn ánh xạ 1-đổi-1 nên giữ nguyên cờ <code>SIZED</code>, khiến <code>count()</code> trả lời thẳng bằng kích thước nguồn mà không duyệt gì cả. Chỉ khi <code>filter</code> xoá cờ <code>SIZED</code> thì <code>peek</code> mới chạy đủ 5 lần.</li>
<li><strong>Ngắt sớm bên trong <code>flatMap</code>:</strong> Trên JDK 21, <code>flatMap</code> kiểm tra <code>downstream.cancellationRequested()</code> và đẩy phần tử qua <code>tryAdvance</code> nên dừng ngay tại <code>A-3</code> (chỉ sinh 3 / 15 phần tử). (Ở các bản JDK 8 đầu tiên, <code>flatMap</code> từng gọi <code>forEach</code> hết cả stream con mà không kiểm tra cờ huỷ, gây treo khi <code>flatMap</code> ra stream vô hạn trước <code>findFirst()</code>; JDK 10 đã sửa triệt để lỗi này.)</li>
</ul>

<table>
<thead><tr><th>Cờ <code>StreamOpFlag</code> (mỗi cờ 2 bit)</th><th>BẬT / SET (<code>01</code>)</th><th>XOÁ / CLEAR (<code>10</code>)</th><th>Biến đổi trong Demo 1 (<code>0x005f → 0x009f → 0x009a → 0x0096</code>)</th></tr></thead>
<tbody>
<tr><td><code>SIZED</code> (bit 7–6)</td><td><code>0x40</code></td><td><code>0x80</code></td><td><code>Head</code> khởi đầu SET (<code>0x40</code>); <code>filter</code> lật sang CLEAR (<code>0x80</code>) ⇒ <code>0x005f → 0x009f</code>.</td></tr>
<tr><td><code>ORDERED</code> (bit 5–4)</td><td><code>0x10</code></td><td><code>0x20</code></td><td><code>Head</code> khởi đầu SET (<code>0x10</code>) và giữ nguyên SET qua cả 4 tầng.</td></tr>
<tr><td><code>SORTED</code> (bit 3–2)</td><td><code>0x04</code></td><td><code>0x08</code></td><td>Khởi đầu chưa biết (<code>0x0c</code>); <code>map</code> gán CLEAR (<code>0x08</code>) ⇒ <code>0x009a</code>; <code>sorted</code> lật sang SET (<code>0x04</code>) ⇒ <code>0x0096</code>.</td></tr>
<tr><td><code>DISTINCT</code> (bit 1–0)</td><td><code>0x01</code></td><td><code>0x02</code></td><td>Khởi đầu chưa biết (<code>0x03</code>); <code>map</code> gán CLEAR (<code>0x02</code>) ⇒ <code>0x009a</code>, và giữ nguyên CLEAR qua <code>sorted</code>.</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đặt nghiệp vụ, ghi log kiểm toán hoặc đếm metric bên trong <code>peek()</code>.</strong> Nhiều người viết <code>orders.stream().peek(audit::save).count()</code> với kỳ vọng lưu hết đơn hàng rồi trả số lượng. Trên JDK 9+ (kể cả JDK 21), <code>count()</code> thấy cờ <code>SIZED</code> còn nguyên nên bỏ qua toàn bộ pipeline — <strong>không một đơn hàng nào được lưu, cũng không có lỗi hay cảnh báo nào</strong>. Javadoc của <code>Stream.peek</code> chỉ ghi hàm này tồn tại chủ yếu để hỗ trợ gỡ lỗi ("mainly to support debugging"), còn quy định cho phép bỏ qua toàn bộ pipeline nằm ở Javadoc của <code>Stream.count()</code> ("may choose to not execute the stream pipeline… if it is capable of computing the count directly from the stream source"). Tác dụng phụ (side effect) phải đặt trong <code>forEach</code> hoặc vòng <code>for</code> thường, tuyệt đối không đặt trong <code>peek()</code>.</p></div>

<h3>2. <code>Spliterator</code>: bộ chia nguồn và 8 bit đặc tính điều khiển mọi tối ưu</h3>
<p>Liên tưởng đời thường: một <code>Iterator</code> giống một thủ thư đi dọc kệ sách đọc từng cuốn một — bạn không thể cắt đôi kệ sách đưa cho đồng nghiệp đọc phụ. Một <code>Spliterator</code> (ghép từ <strong>Split + Iterator</strong> — bộ duyệt kiêm tách nhánh) giống tổ trưởng có thể đọc từng cuốn (<code>tryAdvance</code>), quét gọn phần kệ còn lại trong một vòng lặp chặt (<code>forEachRemaining</code>), <strong>hoặc chia đôi kệ sách (<code>trySplit</code>)</strong> giao nửa trái cho luồng thợ khác — đồng thời đeo tối đa <strong>8 thẻ trạng thái</strong> (<code>characteristics</code> — đặc tính) báo trước cho pipeline biết kệ này đã sắp xếp chưa, có trùng không, biết chắc số lượng không, hay có bất biến không.</p>

<p>Mở thẳng hai tệp mã nguồn JDK 21 thật: <code>ngu-canh/jdk-src/Spliterator.java</code> (dòng 492–590) và <code>ngu-canh/jdk-src/ArrayList.java</code> (dòng 1663–1724). Dưới đây là đủ 8 hằng số bitmask và cách <code>ArrayListSpliterator</code> tách đôi trong O(1):</p>
<pre><code class="language-java"><span class="tok-comment">// Trích rút gọn và chú thích từ OpenJDK 21: java/util/Spliterator.java (dòng 492–590)</span>
public static final int ORDERED    = 0x00000010; <span class="tok-comment">// Có thứ tự duyệt xác định (vd: List, TreeSet)</span>
public static final int DISTINCT   = 0x00000001; <span class="tok-comment">// Mọi cặp x, y đều !x.equals(y) (vd: Set)</span>
public static final int SORTED     = 0x00000004; <span class="tok-comment">// Thứ tự duyệt tuân theo một Comparator/Comparable</span>
public static final int SIZED      = 0x00000040; <span class="tok-comment">// estimateSize() trả đúng số phần tử hữu hạn chính xác</span>
public static final int NONNULL    = 0x00000100; <span class="tok-comment">// Cam kết nguồn không chứa phần tử null</span>
public static final int IMMUTABLE  = 0x00000400; <span class="tok-comment">// Nguồn không thể bị thêm/sửa/xoá cấu trúc khi duyệt</span>
public static final int CONCURRENT = 0x00001000; <span class="tok-comment">// Nguồn cho phép nhiều luồng sửa đồng thời an toàn</span>
public static final int SUBSIZED   = 0x00004000; <span class="tok-comment">// Mọi Spliterator con sinh ra từ trySplit() CŨNG SIZED và SUBSIZED</span>

<span class="tok-comment">// Trích rút gọn và chú thích từ OpenJDK 21: java/util/ArrayList.java (ArrayListSpliterator, dòng 1663–1723)</span>
private int getFence() { <span class="tok-comment">// gắn muộn (late-binding): chỉ chốt size ở lần dùng thật đầu tiên</span>
    int hi;
    if ((hi = fence) &lt; 0) {
        expectedModCount = modCount;
        hi = fence = size;
    }
    return hi;
}

public ArrayListSpliterator trySplit() {
    int hi = getFence(), lo = index, mid = (lo + hi) &gt;&gt;&gt; 1;
    return (lo &gt;= mid) ? null : <span class="tok-comment">// tách đôi trong O(1) bằng phép dịch bit không dấu</span>
        new ArrayListSpliterator(lo, index = mid, expectedModCount);
}

public int characteristics() {
    return Spliterator.ORDERED | Spliterator.SIZED | Spliterator.SUBSIZED;
}</code></pre>
<p>Để ý hai chi tiết thiết kế rất tinh tế trong <code>ArrayListSpliterator</code> (nối thẳng với <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-1-arraylist-iterator">bài 3.1</a>):</p>
<ol>
<li><strong>Gắn muộn (late-binding, <code>fence = -1</code>):</strong> Lúc gọi <code>list.stream()</code>, <code>ArrayListSpliterator</code> chưa hề chốt <code>size</code> hay <code>modCount</code>. Chỉ tới khi thao tác kết thúc bắt đầu duyệt thì <code>getFence()</code> mới khoá mốc kích thước — nghĩa là thêm phần tử vào list <em>giữa</em> lúc tạo stream và lúc chạy kết thúc vẫn hợp lệ (dù không nên viết vậy trong code đi làm).</li>
<li><strong>Kiểm tra fail-fast đúng 1 lần trong <code>forEachRemaining</code>:</strong> Trong <code>ArrayList.java</code> dòng 1706–1711, thay vì kiểm tra <code>modCount</code> sau mỗi bước như <code>Iterator.next()</code>, <code>forEachRemaining</code> chạy thẳng vòng lặp trên mảng nền <code>Object[] elementData</code> rồi kiểm tra <code>if (modCount == mc)</code> <strong>duy nhất một lần ở cuối</strong>, giúp trình biên dịch JIT tối ưu vòng lặp cực gọn.</li>
</ol>

<p>Các đặc tính này truyền dọc pipeline thế nào? Mỗi tầng trung gian mang một mặt nạ <code>StreamOpFlag</code> để <strong>giữ nguyên</strong>, <strong>bật thêm</strong> hoặc <strong>xoá bỏ</strong> cờ:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nguồn <code>ArrayList</code></div><div class="lz-nsub">Khởi đầu với <code>ORDERED | SIZED | SUBSIZED</code>. Biết chắc kích thước; tách đôi trong O(1).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>.filter(pred)</code></div><div class="lz-nsub">Xoá cờ <code>SIZED</code> (và <code>SUBSIZED</code>) vì không còn biết trước còn bao nhiêu phần tử. Vẫn giữ nguyên <code>ORDERED</code>, <code>DISTINCT</code>, <code>SORTED</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>.map(fn)</code></div><div class="lz-nsub">Giữ nguyên <code>ORDERED</code> và <code>SIZED</code> (biến đổi 1-đổi-1), nhưng xoá <code>SORTED</code> và <code>DISTINCT</code> (vì hai đầu vào khác nhau có thể cho ra cùng một giá trị, phá vỡ thứ tự sắp và tính duy nhất).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>.sorted()</code> / <code>.distinct()</code> / <code>.unordered()</code></div><div class="lz-nsub"><code>sorted()</code> bật <code>SORTED</code> (và tự bỏ qua nếu nguồn vốn đã <code>SORTED</code> tự nhiên!); <code>distinct()</code> bật <code>DISTINCT</code> và xoá <code>SIZED</code>; <code>unordered()</code> xoá <code>ORDERED</code>.</div></div></div>
</div>

<p>Chạy thật <code>02-spliterator-va-dac-tinh.java</code> để soi đặc tính của 8 nguồn JDK quen thuộc, xem tận mắt <code>ArrayList.trySplit()</code> so với <code>LinkedList.trySplit()</code> trên 5.000 phần tử, chứng minh <code>TreeSet.stream().sorted()</code> gọi <code>compareTo</code> đúng <strong>0 lần</strong> (trong khi <code>TreeSet</code> xếp ngược vẫn phải sắp lại!), và tự viết một <code>Spliterator</code> chia nhánh được:</p>
<pre><code class="language-java"><span class="tok-comment">// 02-spliterator-va-dac-tinh.java — 8 đặc tính, chất lượng trySplit, bỏ qua sorted() và Spliterator tự viết</span>
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.Consumer;
import java.util.stream.*;

class SpliteratorVaDacTinh {
    static String giaiMa(int c) {
        List&lt;String&gt; ten = new ArrayList&lt;&gt;();
        if ((c &amp; Spliterator.ORDERED) != 0)    ten.add("ORDERED");
        if ((c &amp; Spliterator.DISTINCT) != 0)   ten.add("DISTINCT");
        if ((c &amp; Spliterator.SORTED) != 0)     ten.add("SORTED");
        if ((c &amp; Spliterator.SIZED) != 0)      ten.add("SIZED");
        if ((c &amp; Spliterator.NONNULL) != 0)    ten.add("NONNULL");
        if ((c &amp; Spliterator.IMMUTABLE) != 0)  ten.add("IMMUTABLE");
        if ((c &amp; Spliterator.CONCURRENT) != 0) ten.add("CONCURRENT");
        if ((c &amp; Spliterator.SUBSIZED) != 0)   ten.add("SUBSIZED");
        return ten.isEmpty() ? "(none)" : String.join(" | ", ten);
    }

    static void inNguon(String nhan, Spliterator&lt;?&gt; sp) {
        System.out.printf("%-26s | size=%-19d | exact=%-5d | 0x%04x (%s)%n",
            nhan, sp.estimateSize(), sp.getExactSizeIfKnown(), sp.characteristics(), giaiMa(sp.characteristics()));
    }

    public static void main(String[] args) {
        System.out.println("=== 1. Characteristics across JDK sources ===");
        List&lt;Integer&gt; arr = new ArrayList&lt;&gt;(List.of(1, 2, 3, 4, 5));
        List&lt;Integer&gt; lnk = new LinkedList&lt;&gt;(arr);
        Set&lt;Integer&gt; hset = new HashSet&lt;&gt;(arr);
        Set&lt;Integer&gt; tset = new TreeSet&lt;&gt;(arr);
        List&lt;Integer&gt; imm = List.of(1, 2, 3, 4, 5);
        ConcurrentHashMap&lt;String, Integer&gt; chm = new ConcurrentHashMap&lt;&gt;(Map.of("a", 1, "b", 2));

        inNguon("ArrayList", arr.spliterator());
        inNguon("LinkedList", lnk.spliterator());
        inNguon("HashSet", hset.spliterator());
        inNguon("TreeSet", tset.spliterator());
        inNguon("List.of", imm.spliterator());
        inNguon("CHM.keySet()", chm.keySet().spliterator());
        inNguon("IntStream.range(0,100)", IntStream.range(0, 100).spliterator());
        inNguon("Stream.iterate(0,n-&gt;n+1)", Stream.iterate(0, n -&gt; n + 1).spliterator());

        System.out.println("&#92;n=== 2. trySplit() quality: ArrayList vs LinkedList (5,000 items) ===");
        List&lt;Integer&gt; bigArr = new ArrayList&lt;&gt;(5_000);
        LinkedList&lt;Integer&gt; bigLnk = new LinkedList&lt;&gt;();
        for (int i = 0; i &lt; 5_000; i++) {
            bigArr.add(i);
            bigLnk.add(i);
        }
        Spliterator&lt;Integer&gt; spArr = bigArr.spliterator();
        Spliterator&lt;Integer&gt; leftArr = spArr.trySplit();
        System.out.println("ArrayList  trySplit -&gt; left=" + leftArr.estimateSize()
            + ", right=" + spArr.estimateSize() + ", leftClass=" + leftArr.getClass().getSimpleName());

        Spliterator&lt;Integer&gt; spLnk = bigLnk.spliterator();
        Spliterator&lt;Integer&gt; leftLnk = spLnk.trySplit();
        System.out.println("LinkedList trySplit -&gt; left=" + leftLnk.estimateSize()
            + ", right=" + spLnk.estimateSize() + ", leftClass=" + leftLnk.getClass().getSimpleName());

        System.out.println("&#92;n=== 3. SORTED characteristic eliminates redundant sorted() ===");
        AtomicInteger demNatural = new AtomicInteger();
        record SoDem(int v, AtomicInteger dem) implements Comparable&lt;SoDem&gt; {
            public int compareTo(SoDem o) {
                dem.incrementAndGet();
                return Integer.compare(this.v, o.v);
            }
        }
        TreeSet&lt;SoDem&gt; treeNatural = new TreeSet&lt;&gt;();
        TreeSet&lt;SoDem&gt; treeReverse = new TreeSet&lt;&gt;(Comparator.reverseOrder());
        List&lt;SoDem&gt; listNatural = new ArrayList&lt;&gt;();
        for (int i = 1; i &lt;= 200; i++) {
            SoDem x = new SoDem(i, demNatural);
            treeNatural.add(x);
            treeReverse.add(x);
            listNatural.add(x);
        }
        demNatural.set(0);
        treeNatural.stream().sorted().toList();
        System.out.println("TreeSet(natural).stream().sorted() -&gt; compareTo calls = " + demNatural.get());

        demNatural.set(0);
        treeReverse.stream().sorted().toList();
        System.out.println("TreeSet(reverse).stream().sorted() -&gt; compareTo calls = " + demNatural.get());

        demNatural.set(0);
        listNatural.stream().sorted().toList();
        System.out.println("ArrayList.stream().sorted()        -&gt; compareTo calls = " + demNatural.get());

        System.out.println("&#92;n=== 4. Custom Spliterator with trySplit() ===");
        Spliterator&lt;Integer&gt; custom = new BoChiaKhoang(1, 17); <span class="tok-comment">// [1..16]</span>
        int tong = StreamSupport.stream(custom, true).mapToInt(Integer::intValue).sum();
        System.out.println("Custom BoChiaKhoang(1, 17) parallel sum = " + tong + " (expected 136)");
    }

    static final class BoChiaKhoang implements Spliterator&lt;Integer&gt; {
        private int cur;
        private final int end; <span class="tok-comment">// cận trên không bao gồm</span>

        BoChiaKhoang(int start, int end) {
            this.cur = start;
            this.end = end;
        }

        @Override
        public boolean tryAdvance(Consumer&lt;? super Integer&gt; action) {
            if (cur &lt; end) {
                action.accept(cur++);
                return true;
            }
            return false;
        }

        @Override
        public Spliterator&lt;Integer&gt; trySplit() {
            int rem = end - cur;
            if (rem &lt; 4) return null; <span class="tok-comment">// ngưỡng tối thiểu để tách</span>
            int mid = cur + (rem &gt;&gt;&gt; 1);
            int lo = cur;
            cur = mid;
            return new BoChiaKhoang(lo, mid);
        }

        @Override public long estimateSize() { return end - cur; }

        @Override
        public int characteristics() {
            return ORDERED | DISTINCT | SORTED | SIZED | SUBSIZED | NONNULL | IMMUTABLE;
        }

        @Override public Comparator&lt;? super Integer&gt; getComparator() { return null; }
    }
}</code></pre>
<div class="out">=== 1. Characteristics across JDK sources ===
ArrayList                  | size=5                   | exact=5     | 0x4050 (ORDERED | SIZED | SUBSIZED)
LinkedList                 | size=5                   | exact=5     | 0x4050 (ORDERED | SIZED | SUBSIZED)
HashSet                    | size=5                   | exact=5     | 0x0041 (DISTINCT | SIZED)
TreeSet                    | size=5                   | exact=5     | 0x0055 (ORDERED | DISTINCT | SORTED | SIZED)
List.of                    | size=5                   | exact=5     | 0x4050 (ORDERED | SIZED | SUBSIZED)
CHM.keySet()               | size=2                   | exact=-1    | 0x1101 (DISTINCT | NONNULL | CONCURRENT)
IntStream.range(0,100)     | size=100                 | exact=100   | 0x4555 (ORDERED | DISTINCT | SORTED | SIZED | NONNULL | IMMUTABLE | SUBSIZED)
Stream.iterate(0,n-&gt;n+1)   | size=9223372036854775807 | exact=-1    | 0x0410 (ORDERED | IMMUTABLE)

=== 2. trySplit() quality: ArrayList vs LinkedList (5,000 items) ===
ArrayList  trySplit -&gt; left=2500, right=2500, leftClass=ArrayListSpliterator
LinkedList trySplit -&gt; left=1024, right=3976, leftClass=ArraySpliterator

=== 3. SORTED characteristic eliminates redundant sorted() ===
TreeSet(natural).stream().sorted() -&gt; compareTo calls = 0
TreeSet(reverse).stream().sorted() -&gt; compareTo calls = 199
ArrayList.stream().sorted()        -&gt; compareTo calls = 199

=== 4. Custom Spliterator with trySplit() ===
Custom BoChiaKhoang(1, 17) parallel sum = 136 (expected 136)</div>
<p>Ba phát hiện đáng giá từ output chạy thật đó:</p>
<ul>
<li><strong>Vì sao <code>LinkedList</code> chia nhánh kém dù vẫn báo <code>SUBSIZED</code>:</strong> Nhìn mục 2: <code>ArrayList.trySplit()</code> cắt 5.000 thành <code>2500 + 2500</code> trong O(1), không cấp phát thêm mảng nào. <code>LinkedList</code> không truy cập theo chỉ số được, nên <code>trySplit()</code> buộc phải đi bộ tuần tự qua 1.024 nút đầu, chép chúng vào một mảng <code>Object[1024]</code> mới, rồi trả về một <code>ArraySpliterator</code> (<code>left=1024, right=3976</code>). Mỗi nhát tách vừa tốn cấp phát bộ nhớ vừa đuổi con trỏ tuần tự!</li>
<li><strong>Vì sao <code>TreeSet(reverse)</code> vẫn tốn 199 phép so sánh:</strong> <code>SortedOps$OfRef</code> chỉ bỏ qua bước sắp xếp khi nguồn có cờ <code>SORTED</code> <em>và</em> dùng thứ tự tự nhiên (<code>getComparator() == null</code>) — khớp với <code>sorted()</code> không tham số. Vì <code>treeReverse</code> dùng <code>Comparator.reverseOrder()</code>, <code>sorted()</code> thấy lệch chuẩn nên phải sắp lại toàn bộ 200 phần tử (TimSort mất 199 phép so sánh cho dãy đang xếp ngược).</li>
<li><strong><code>CHM.keySet()</code> trả <code>exact=-1</code>:</strong> Đúng như khuyến nghị trong <code>Spliterator.java</code> (dòng 554), một <code>Spliterator</code> cấp cao nhất mang cờ <code>CONCURRENT</code> (như <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-4-concurrenthashmap"><code>ConcurrentHashMap</code> ở bài 3.4</a>) không nên báo đồng thời cờ <code>SIZED</code>, vì kích thước có thể đổi giữa lúc duyệt khi các luồng khác thêm hoặc xoá phần tử.</li>
</ul>

<table>
<thead><tr><th>Nguồn dữ liệu</th><th>Đặc tính báo về</th><th>Chiến lược <code>trySplit()</code></th><th>Độ phù hợp chạy song song</th></tr></thead>
<tbody>
<tr><td><code>ArrayList</code> / <code>Arrays.stream</code> / <code>IntStream.range</code></td><td><code>ORDERED | SIZED | SUBSIZED</code> (range thêm nhiều cờ)</td><td>Tính chỉ số giữa trong O(1), không chép</td><td><strong>Rất tốt</strong></td></tr>
<tr><td><code>HashSet</code> / <code>TreeSet</code></td><td><code>DISTINCT | SIZED</code> (<code>TreeSet</code> thêm <code>ORDERED | SORTED</code>)</td><td>Chia theo khoảng bucket / nhánh cây (không <code>SUBSIZED</code>)</td><td><strong>Khá</strong> (chia đôi hơi lệch nhẹ)</td></tr>
<tr><td><code>LinkedList</code></td><td><code>ORDERED | SIZED | SUBSIZED</code></td><td>Đi bộ chép từng lô (1.024, 2.048…) vào <code>Object[]</code></td><td><strong>Kém</strong> (đuổi con trỏ + cấp phát mảng)</td></tr>
<tr><td><code>Stream.iterate</code> / <code>BufferedReader.lines</code></td><td><code>ORDERED</code> (không biết cỡ: <code>Long.MAX_VALUE</code>)</td><td>Đọc tuần tự từng lô vào mảng đệm</td><td><strong>Rất kém</strong> (thường chậm hơn đơn luồng)</td></tr>
</tbody>
</table>

<h3>3. Thao tác có trạng thái (Stateful operations): rào chắn bộ nhớ, độ trễ và chìa khoá <code>unordered()</code></h3>
<p>Mọi thao tác trung gian trong <code>ReferencePipeline</code> chỉ thuộc một trong hai họ: <code>StatelessOp</code> (thao tác không trạng thái: <code>filter</code>, <code>map</code>, <code>flatMap</code>, <code>peek</code>, <code>mapMulti</code> — xử lý độc lập từng phần tử rồi đẩy đi ngay) hoặc <code>StatefulOp</code> (thao tác có trạng thái: <code>distinct</code>, <code>sorted</code>, <code>limit</code>, <code>skip</code>, <code>takeWhile</code>, <code>dropWhile</code> — phải ghi nhớ thông tin từ các phần tử trước). Trong nhóm có trạng thái, hãy tách rõ hai mức độ rủi ro hoàn toàn khác nhau:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">StatelessOp</span><span class="lz-v"><code>filter</code>, <code>map</code>, <code>flatMap</code>, <code>peek</code>, <code>mapMulti</code> — bộ nhớ phụ O(1) mỗi tầng; dữ liệu chảy dọc từng phần tử một.</span></div>
<div class="lz-layer"><span class="lz-k">Stateful có giới hạn</span><span class="lz-v"><code>limit(k)</code>, <code>skip(k)</code>, <code>takeWhile(p)</code>, <code>dropWhile(p)</code> — chỉ giữ bộ đếm hoặc cờ công tắc; ngắt sớm rất gọn khi chạy tuần tự, nhưng cần phối hợp chặt khi chạy song song trên nguồn <code>ORDERED</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Stateful không giới hạn</span><span class="lz-v"><code>sorted()</code>, <code>distinct()</code> — <strong>rào chắn bộ nhớ</strong>. <code>sorted()</code> gom <em>toàn bộ</em> phần tử vào mảng/<code>ArrayList</code> nội bộ rồi chỉ sắp xếp và đẩy xuống dưới bên trong <code>Sink.end()</code>. <code>distinct()</code> giữ mọi phần tử duy nhất đã thấy trong <code>HashSet</code> (tuần tự) hoặc <code>LinkedHashSet</code> / <code>ConcurrentHashMap</code> (song song).</span></div>
</div>

<p><strong>Nếu… thì sao: nếu bạn đặt <code>.sorted()</code> trước <code>.limit(5)</code> trên một stream vô hạn như <code>Stream.iterate(0, n -&gt; n + 1)</code>?</strong> Vì <code>sorted()</code> phải gom <em>hết</em> đầu vào rồi <code>Sink.end()</code> mới được nhả phần tử đầu tiên, pipeline không bao giờ chạm tới <code>limit(5)</code> — nó cấp phát mảng mãi cho tới khi JVM sập với <code>OutOfMemoryError: Java heap space</code>. Luôn đặt <code>limit()</code> hoặc <code>takeWhile()</code> <em>trước</em> các tầng stateful không giới hạn khi nguồn vô hạn hoặc rất lớn.</p>
<p><strong>Chuyện gì xảy ra khi ghép <code>parallel()</code> với <code>distinct()</code> hoặc <code>limit(k)</code> trên nguồn <code>ORDERED</code> như <code>ArrayList</code>?</strong> Vì <code>ArrayList</code> mang cờ <code>ORDERED</code>, đặc tả Stream bắt <code>list.parallelStream().distinct()</code> phải giữ đúng phần tử xuất hiện <em>đầu tiên</em> theo thứ tự gặp — buộc JDK gộp các <code>LinkedHashSet</code> con theo thứ tự thay vì cho mọi luồng ghi chung vào một <code>ConcurrentHashMap</code>. Tương tự, <code>parallel().limit(k)</code> phải theo dõi chính xác tiền tố đầu tiên giữa các luồng thợ để trả đúng <code>k</code> phần tử đầu. Nếu nghiệp vụ KHÔNG cần giữ thứ tự gốc, chỉ cần thêm <code>.unordered()</code> để xoá cờ <code>ORDERED</code> là JDK lập tức chuyển sang thuật toán song song nhẹ hơn hẳn!</p>

<p>Chứng minh cả 4 hiệu ứng này trong <code>03-stateful-va-unordered.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 03-stateful-va-unordered.java — Bỏ qua DISTINCT, parallel có/không thứ tự, takeWhile và forEachOrdered</span>
import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.*;

class StatefulVaUnordered {
    static final class KhoaDem {
        final int giaTri;
        static final AtomicInteger SO_HASH = new AtomicInteger();
        static final AtomicInteger SO_EQUALS = new AtomicInteger();

        KhoaDem(int giaTri) { this.giaTri = giaTri; }

        @Override public int hashCode() {
            SO_HASH.incrementAndGet();
            return Integer.hashCode(giaTri);
        }

        @Override public boolean equals(Object o) {
            SO_EQUALS.incrementAndGet();
            return (o instanceof KhoaDem k) &amp;&amp; k.giaTri == giaTri;
        }
    }

    public static void main(String[] args) {
        System.out.println("=== 1. DISTINCT source skips distinct() stateful barrier ===");
        Set&lt;KhoaDem&gt; tapHop = new HashSet&lt;&gt;();
        List&lt;KhoaDem&gt; danhSach = new ArrayList&lt;&gt;();
        for (int i = 0; i &lt; 1_000; i++) {
            KhoaDem k = new KhoaDem(i);
            tapHop.add(k);
            danhSach.add(k);
        }
        KhoaDem.SO_HASH.set(0);
        KhoaDem.SO_EQUALS.set(0);
        long cSet = tapHop.stream().distinct().count();
        System.out.println("HashSet.stream().distinct()   -&gt; count=" + cSet
            + ", hashCode=" + KhoaDem.SO_HASH.get() + ", equals=" + KhoaDem.SO_EQUALS.get());

        KhoaDem.SO_HASH.set(0);
        KhoaDem.SO_EQUALS.set(0);
        long cList = danhSach.stream().distinct().count();
        System.out.println("ArrayList.stream().distinct() -&gt; count=" + cList
            + ", hashCode=" + KhoaDem.SO_HASH.get() + ", equals=" + KhoaDem.SO_EQUALS.get());

        System.out.println("&#92;n=== 2. Ordered vs Unordered parallel distinct() (2,000,000 items, 100,000 unique) ===");
        int n = 2_000_000;
        List&lt;Integer&gt; so = new ArrayList&lt;&gt;(n);
        for (int i = 0; i &lt; n; i++) so.add(i % 100_000);
        for (int w = 0; w &lt; 2; w++) {
            so.parallelStream().distinct().count();
            so.parallelStream().unordered().distinct().count();
        }
        long t1 = System.nanoTime();
        long d1 = so.parallelStream().distinct().count();
        long msOrd = (System.nanoTime() - t1) / 1_000_000;

        long t2 = System.nanoTime();
        long d2 = so.parallelStream().unordered().distinct().count();
        long msUnord = (System.nanoTime() - t2) / 1_000_000;

        System.out.printf("parallel().distinct() ordered    : %4d ms (unique=%d)%n", msOrd, d1);
        System.out.printf("parallel().unordered().distinct(): %4d ms (unique=%d)%n", msUnord, d2);

        List&lt;Integer&gt; limOrd = so.parallelStream().filter(x -&gt; x &gt; 50_000).limit(5).toList();
        List&lt;Integer&gt; limUnord = so.parallelStream().unordered().filter(x -&gt; x &gt; 50_000).limit(5).toList();
        System.out.println("parallel().limit(5) ordered   = " + limOrd);
        System.out.println("parallel().unordered().limit(5) = " + limUnord);

        System.out.println("&#92;n=== 3. takeWhile / dropWhile on sorted time-series ===");
        List&lt;Integer&gt; phut = List.of(1, 3, 5, 8, 12, 15, 20, 25);
        AtomicInteger dem = new AtomicInteger();
        List&lt;Integer&gt; truoc10 = phut.stream()
            .peek(x -&gt; dem.incrementAndGet())
            .takeWhile(x -&gt; x &lt; 10)
            .toList();
        System.out.println("takeWhile(&lt; 10) = " + truoc10 + " | elements inspected = " + dem.get() + " / " + phut.size());

        List&lt;Integer&gt; tu10TroDi = phut.stream().dropWhile(x -&gt; x &lt; 10).toList();
        System.out.println("dropWhile(&lt; 10) = " + tu10TroDi);

        System.out.println("&#92;n=== 4. parallel forEach vs forEachOrdered ===");
        List&lt;Integer&gt; nho = List.of(1, 2, 3, 4, 5, 6, 7, 8);
        List&lt;Integer&gt; kqForEach = Collections.synchronizedList(new ArrayList&lt;&gt;());
        nho.parallelStream().forEach(kqForEach::add);
        List&lt;Integer&gt; kqOrdered = new ArrayList&lt;&gt;();
        nho.parallelStream().forEachOrdered(kqOrdered::add);
        System.out.println("parallel().forEach        = " + kqForEach);
        System.out.println("parallel().forEachOrdered = " + kqOrdered);
    }
}</code></pre>
<div class="out">=== 1. DISTINCT source skips distinct() stateful barrier ===
HashSet.stream().distinct()   -&gt; count=1000, hashCode=0, equals=0
ArrayList.stream().distinct() -&gt; count=1000, hashCode=1000, equals=0

=== 2. Ordered vs Unordered parallel distinct() (2,000,000 items, 100,000 unique) ===
parallel().distinct() ordered    :  121 ms (unique=100000)
parallel().unordered().distinct():   63 ms (unique=100000)
parallel().limit(5) ordered   = [50001, 50002, 50003, 50004, 50005]
parallel().unordered().limit(5) = [62500, 62501, 62502, 62503, 62504]

=== 3. takeWhile / dropWhile on sorted time-series ===
takeWhile(&lt; 10) = [1, 3, 5, 8] | elements inspected = 5 / 8
dropWhile(&lt; 10) = [12, 15, 20, 25]

=== 4. parallel forEach vs forEachOrdered ===
parallel().forEach        = [6, 5, 8, 7, 3, 2, 1, 4]
parallel().forEachOrdered = [1, 2, 3, 4, 5, 6, 7, 8]</div>
<p>Quan sát trong một lần chạy trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi — máy bạn sẽ khác): bỏ ràng buộc thứ tự bằng <code>.unordered()</code> giúp <code>distinct()</code> song song nhanh hơn rõ trên máy soạn (<code>121 ms</code> so với <code>63 ms</code>; muốn kết luận tỉ lệ tăng tốc chính xác cần đo bằng JMH ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">bài 12.1</a>), còn <code>parallel().unordered().limit(5)</code> nhặt ngay 5 phần tử thoả mãn bất kỳ luồng nào chạm tới trước (<code>[62500..62504]</code>) thay vì phải đợi ghép đúng 5 phần tử đầu tiên (<code>[50001..50005]</code>). Để ý thêm <code>takeWhile</code> (JDK 9): trên dãy đã sắp xếp tăng dần, nó chỉ xem 5 / 8 phần tử rồi dừng tại 12, trong khi <code>filter(x -&gt; x &lt; 10)</code> sẽ quét cả 8.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gọi <code>takeWhile</code> trên nguồn chưa sắp xếp hoặc không có thứ tự (như <code>HashSet</code>).</strong> <code>takeWhile</code> dừng ngay tại phần tử <em>đầu tiên</em> không thoả điều kiện — nó KHÔNG phải phiên bản nhanh hơn của <code>filter</code>. Trên một <code>HashSet</code> mà thứ tự duyệt phụ thuộc vào mã băm, <code>takeWhile</code> sẽ trả về một tập con ngẫu nhiên có thể đổi giữa các lần chạy. Chỉ dùng <code>takeWhile</code> / <code>dropWhile</code> khi thứ tự duyệt của nguồn đã được sắp có ý nghĩa (như chuỗi mốc thời gian hoặc khoá tăng dần).</p></div>

<h3>4. Tự viết <code>Collector&lt;T, A, R&gt;</code>: 5 thành phần và 3 cờ <code>Characteristics</code></h3>
<p>Khi các collector có sẵn như <code>groupingBy</code> hay <code>summarizingInt</code> không đủ — ví dụ bạn cần quét 100.000 mẫu độ trễ HTTP trong <strong>duy nhất một lượt</strong> để tính tổng số request, số lỗi, nhỏ nhất, lớn nhất, trung bình và 4 xô phân bố độ trễ (histogram buckets) rồi trả về một <code>record</code> bất biến — bạn tự viết một <code>Collector&lt;T, A, R&gt;</code>. Ở đây <code>T</code> là kiểu phần tử đầu vào, <code>A</code> là thùng tích luỹ trung gian có thể thay đổi (mutable accumulator), còn <code>R</code> là kiểu kết quả cuối cùng.</p>

<p>Mở mã nguồn JDK 21 thật <code>ngu-canh/jdk-src/Collectors.java</code> (dòng 108–122 và 197–210). Bên trong JDK, mọi collector có sẵn thực chất chỉ là một <code>record CollectorImpl</code> nhỏ gọn chứa đúng 5 thành phần:</p>
<pre><code class="language-java"><span class="tok-comment">// Trích rút gọn và chú thích từ OpenJDK 21: java/util/stream/Collectors.java (dòng 108–122, 197–210)</span>
static final Set&lt;Collector.Characteristics&gt; CH_CONCURRENT_ID
        = Collections.unmodifiableSet(EnumSet.of(Collector.Characteristics.CONCURRENT,
                                                 Collector.Characteristics.UNORDERED,
                                                 Collector.Characteristics.IDENTITY_FINISH));
static final Set&lt;Collector.Characteristics&gt; CH_ID
        = Collections.unmodifiableSet(EnumSet.of(Collector.Characteristics.IDENTITY_FINISH));
static final Set&lt;Collector.Characteristics&gt; CH_NOID = Collections.emptySet();

record CollectorImpl&lt;T, A, R&gt;(Supplier&lt;A&gt; supplier,
                              BiConsumer&lt;A, T&gt; accumulator,
                              BinaryOperator&lt;A&gt; combiner,
                              Function&lt;A, R&gt; finisher,
                              Set&lt;Characteristics&gt; characteristics
        ) implements Collector&lt;T, A, R&gt; { ... }</code></pre>

<p>Nhìn cách bộ máy Stream điều khiển 5 hàm này khi chạy song song, bạn sẽ hiểu ngay ý nghĩa của 3 cờ <code>Characteristics</code>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Song song mặc định</span><span class="lz-t">Mỗi nhánh một thùng <code>A</code> riêng → <code>combiner</code></span><span class="lz-d">Mỗi lá ForkJoin gọi <code>supplier()</code> tạo một thùng <code>A</code> riêng, đổ dữ liệu bằng <code>accumulator</code> (không cần khoá!), rồi gộp từng cặp lên gốc cây bằng <code>combiner(trai, phai)</code>. Cuối cùng gọi <code>finisher(rootA)</code> đúng 1 lần để đổi <code>A → R</code>.</span></div>
<div class="lz-step"><span class="lz-k"><code>CONCURRENT</code> + <code>UNORDERED</code></span><span class="lz-t">Một thùng <code>A</code> dùng chung an toàn đa luồng</span><span class="lz-d">Khi stream song song không cần thứ tự (hoặc collector có cờ <code>UNORDERED</code>) VÀ có cờ <code>CONCURRENT</code>, bộ máy chỉ gọi <code>supplier()</code> <strong>đúng một lần</strong>, để mọi luồng gọi thẳng <code>accumulator(sharedA, elem)</code> đồng thời và bỏ qua hẳn <code>combiner</code>! (Đây là cách <code>groupingByConcurrent</code> dùng <code>ConcurrentHashMap</code>.)</span></div>
<div class="lz-step"><span class="lz-k"><code>IDENTITY_FINISH</code></span><span class="lz-t">Bỏ qua <code>finisher</code> bằng ép kiểu trực tiếp</span><span class="lz-d">Hứa với JVM rằng <code>A</code> đã là kiểu con của <code>R</code> (vd <code>ArrayList</code> → <code>List</code>). Bộ máy bỏ qua <code>finisher</code> và ép kiểu thẳng <code>(R) a</code> — nếu <code>A != R</code>, chương trình nổ ngay <code>ClassCastException</code>!</span></div>
</div>

<p>Ta kiểm chứng toàn bộ vòng đời và cả hai bẫy cờ ngay trong <code>04-custom-collector.java</code> — gồm bộ gom thống kê độ trễ 1 lượt, đếm chính xác số lần gọi <code>supplier</code> / <code>combiner</code> / <code>finisher</code> khi chạy tuần tự so với song song, hai lỗi kinh điển khi gắn sai cờ, và <code>Collectors.teeing</code> (JDK 12) để ghép nhanh 2 collector có sẵn trong một lượt duyệt:</p>
<pre><code class="language-java"><span class="tok-comment">// 04-custom-collector.java — Tự viết Collector, vòng đời tuần tự vs song song, và hai bẫy cờ Characteristics</span>
import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.*;
import java.util.stream.*;

class CustomCollectorDemo {
    record MauDoTre(String endpoint, int latencyMs, boolean loi) {}

    record ThongKeDoTre(
        long tongRequest, long soLoi, int minMs, int maxMs, double trungBinhMs,
        long duoi10ms, long tu10Den49ms, long tu50Den199ms, long tu200msTroLen
    ) {}

    static final class BoTichLuy {
        long count, errors, sum, b1, b2, b3, b4;
        int min = Integer.MAX_VALUE, max = Integer.MIN_VALUE;

        void them(MauDoTre m) {
            count++;
            if (m.loi()) errors++;
            int ms = m.latencyMs();
            if (ms &lt; min) min = ms;
            if (ms &gt; max) max = ms;
            sum += ms;
            if (ms &lt; 10) b1++;
            else if (ms &lt; 50) b2++;
            else if (ms &lt; 200) b3++;
            else b4++;
        }

        BoTichLuy gop(BoTichLuy khac) {
            count += khac.count;
            errors += khac.errors;
            min = Math.min(min, khac.min);
            max = Math.max(max, khac.max);
            sum += khac.sum;
            b1 += khac.b1; b2 += khac.b2; b3 += khac.b3; b4 += khac.b4;
            return this;
        }

        ThongKeDoTre hoanTat() {
            if (count == 0) return new ThongKeDoTre(0, 0, 0, 0, 0.0, 0, 0, 0, 0);
            return new ThongKeDoTre(count, errors, min, max, (double) sum / count, b1, b2, b3, b4);
        }
    }

    static Collector&lt;MauDoTre, BoTichLuy, ThongKeDoTre&gt; taoBoGom(
            AtomicInteger demSupplier, AtomicInteger demCombiner, AtomicInteger demFinisher) {
        return Collector.of(
            () -&gt; { demSupplier.incrementAndGet(); return new BoTichLuy(); },
            BoTichLuy::them,
            (trai, phai) -&gt; { demCombiner.incrementAndGet(); return trai.gop(phai); },
            acc -&gt; { demFinisher.incrementAndGet(); return acc.hoanTat(); },
            Collector.Characteristics.UNORDERED
        );
    }

    public static void main(String[] args) {
        List&lt;MauDoTre&gt; mau = new ArrayList&lt;&gt;(100_000);
        Random rnd = new Random(42);
        String[] eps = {"/api/cache/get", "/api/cache/set", "/api/orders", "/api/auth"};
        for (int i = 0; i &lt; 100_000; i++) {
            int ms = (i % 50 == 0) ? 200 + rnd.nextInt(300)
                   : (i % 10 == 0) ? 50 + rnd.nextInt(140)
                   : rnd.nextInt(45);
            mau.add(new MauDoTre(eps[i % eps.length], ms, (i % 100 == 0)));
        }

        System.out.println("=== 1. Custom Collector: sequential vs parallel ===");
        AtomicInteger s1 = new AtomicInteger(), c1 = new AtomicInteger(), f1 = new AtomicInteger();
        ThongKeDoTre seq = mau.stream().collect(taoBoGom(s1, c1, f1));
        System.out.println("Sequential: " + seq);
        System.out.printf("  calls -&gt; supplier=%d, combiner=%d, finisher=%d%n", s1.get(), c1.get(), f1.get());

        AtomicInteger s2 = new AtomicInteger(), c2 = new AtomicInteger(), f2 = new AtomicInteger();
        ThongKeDoTre par = mau.parallelStream().collect(taoBoGom(s2, c2, f2));
        System.out.println("Parallel  : " + par);
        System.out.printf("  calls -&gt; supplier=%d, combiner=%d, finisher=%d%n", s2.get(), c2.get(), f2.get());
        System.out.println("Sequential equals Parallel? " + seq.equals(par));

        System.out.println("&#92;n=== 2. Trap A: IDENTITY_FINISH when A != R -&gt; ClassCastException ===");
        Collector&lt;MauDoTre, BoTichLuy, ThongKeDoTre&gt; saiIdentity = Collector.of(
            BoTichLuy::new, BoTichLuy::them, BoTichLuy::gop, BoTichLuy::hoanTat,
            Collector.Characteristics.IDENTITY_FINISH
        );
        try {
            ThongKeDoTre kq = mau.subList(0, 10).stream().collect(saiIdentity);
            System.out.println("Unexpected: " + kq);
        } catch (ClassCastException e) {
            System.out.println("Caught ClassCastException: " + e.getMessage());
        }

        System.out.println("&#92;n=== 3. Trap B: CONCURRENT on non-thread-safe container ===");
        Collector&lt;MauDoTre, BoTichLuy, ThongKeDoTre&gt; saiConcurrent = Collector.of(
            BoTichLuy::new, BoTichLuy::them, BoTichLuy::gop, BoTichLuy::hoanTat,
            Collector.Characteristics.CONCURRENT,
            Collector.Characteristics.UNORDERED
        );
        ThongKeDoTre hong = mau.parallelStream().collect(saiConcurrent);
        System.out.println("Expected tongRequest=100000 | Actual with unsafe CONCURRENT=" + hong.tongRequest());

        System.out.println("&#92;n=== 4. Collectors.teeing (Java 12): 2 collectors in 1 pass ===");
        record TomTatNhanh(long tong, double tbMs) {}
        TomTatNhanh tt = mau.stream().collect(Collectors.teeing(
            Collectors.counting(),
            Collectors.averagingInt(MauDoTre::latencyMs),
            TomTatNhanh::new
        ));
        System.out.println("teeing -&gt; " + tt);
    }
}</code></pre>
<div class="out">=== 1. Custom Collector: sequential vs parallel ===
Sequential: ThongKeDoTre[tongRequest=100000, soLoi=1000, minMs=0, maxMs=499, trungBinhMs=36.33076, duoi10ms=20022, tu10Den49ms=69978, tu50Den199ms=8000, tu200msTroLen=2000]
  calls -&gt; supplier=1, combiner=0, finisher=1
Parallel  : ThongKeDoTre[tongRequest=100000, soLoi=1000, minMs=0, maxMs=499, trungBinhMs=36.33076, duoi10ms=20022, tu10Den49ms=69978, tu50Den199ms=8000, tu200msTroLen=2000]
  calls -&gt; supplier=64, combiner=63, finisher=1
Sequential equals Parallel? true

=== 2. Trap A: IDENTITY_FINISH when A != R -&gt; ClassCastException ===
Caught ClassCastException: class CustomCollectorDemo$BoTichLuy cannot be cast to class CustomCollectorDemo$ThongKeDoTre (CustomCollectorDemo$BoTichLuy and CustomCollectorDemo$ThongKeDoTre are in unnamed module of loader com.sun.tools.javac.launcher.Main$MemoryClassLoader @359df09a)

=== 3. Trap B: CONCURRENT on non-thread-safe container ===
Expected tongRequest=100000 | Actual with unsafe CONCURRENT=25260

=== 4. Collectors.teeing (Java 12): 2 collectors in 1 pass ===
teeing -&gt; TomTatNhanh[tong=100000, tbMs=36.33076]</div>
<p>Nhìn những con số đó: ở chế độ song song trên máy 10 lõi, ForkJoin chia 100.000 mẫu thành 64 nhánh lá (<code>supplier=64</code>), gộp theo cây nhị phân đúng 63 lần (<code>combiner=63</code>), gọi <code>finisher</code> đúng <strong>1 lần</strong>, và cho kết quả <code>ThongKeDoTre</code> khớp từng bit với bản tuần tự — không cần một cái khoá <code>synchronized</code> nào bên trong <code>BoTichLuy</code>! Ngược lại, chỉ vì gắn nhầm cờ <code>CONCURRENT</code> lên chính lớp không an toàn luồng đó, mọi luồng thợ lao vào cộng đè <code>count++</code> trên cùng một đối tượng <code>BoTichLuy</code>, làm mất gần 75% dữ liệu (chỉ còn <code>25260</code> thay vì <code>100000</code> trong lần chạy này)!</p>

<h3>5. Parallel stream trên <code>ForkJoinPool.commonPool()</code>: khi nào thắng, cách cách ly và góc độ bảo mật DoS</h3>
<p>Ở <a href="/courses/spring-boot/learn?lessonSlug=sb-2-1-stream-api">Spring Boot bài 2.1</a> bạn đã biết không được sửa trạng thái dùng chung hay gọi I/O chặn trong parallel stream. Giờ mở thẳng mã nguồn JDK 21 <code>ngu-canh/jdk-src/ForkJoinPool.java</code> (dòng 2735–2772) để xem JVM định cỡ cái pool dùng chung đó thế nào:</p>
<pre><code class="language-java"><span class="tok-comment">// Trích rút gọn và chú thích từ OpenJDK 21: java/util/concurrent/ForkJoinPool.java (dòng 2741–2772)</span>
String pp = System.getProperty("java.util.concurrent.ForkJoinPool.common.parallelism");
if (pp != null) {
    pc = Math.max(0, Integer.parseInt(pp));
    preset = PRESET_SIZE;
}
...
if (preset == 0)
    pc = Math.max(1, Runtime.getRuntime().availableProcessors() - 1);</code></pre>
<p>Mọi parallel stream trong toàn bộ tiến trình JVM — <em>cộng thêm</em> mọi lời gọi mặc định <code>CompletableFuture.supplyAsync(...)</code> (xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-3-completablefuture">bài 9.3</a>) — đều tranh nhau đúng <code>số lõi − 1</code> luồng thợ này (cộng luồng gọi). Chương 9 (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-2-forkjoin-scheduled">bài 9.2</a>) sẽ mổ xẻ cơ chế ăn trộm việc (work stealing) của <code>ForkJoinPool</code>; ở tầng Stream hôm nay, bạn cần nắm ba nguyên tắc vàng:</p>
<ul>
<li><strong>Mô hình NQ (quy tắc thực nghiệm của Brian Goetz):</strong> Gọi <code>N</code> = số phần tử, <code>Q</code> = chi phí CPU cho mỗi phần tử. Chạy song song chỉ bù lại được chi phí tách việc và gộp kết quả khi tích <code>N × Q</code> đủ lớn, <em>đồng thời</em> nguồn có <code>Spliterator</code> tách đều và hàm <code>combiner</code> rẻ.</li>
<li><strong>Chất lượng tách nhánh quyết định thắng thua:</strong> Ngay cả với tác vụ thuần CPU, một <code>Spliterator</code> kém (như <code>LinkedList</code> hay <code>LongStream.iterate</code>) sẽ biến quá trình tách việc thành nút cổ chai tuần tự, phá sạch lợi ích đa nhân.</li>
<li><strong>Cách ly bằng <code>ForkJoinPool</code> riêng:</strong> Bên trong, các tác vụ con của parallel stream là các <code>ForkJoinTask</code> gọi <code>fork()</code>. Chính <code>ForkJoinTask.fork()</code> kiểm tra xem luồng gọi có là <code>ForkJoinWorkerThread</code> không: nếu là worker của pool nào thì task được đẩy vào đúng pool đó, ngược lại mới vào <code>commonPool</code>. Nhờ vậy, nộp parallel stream vào <code>try (var pool = new ForkJoinPool(3)) { pool.submit(() -&gt; stream.parallel()...).get(); }</code> sẽ khiến các nhánh con chạy trên pool riêng thay vì đụng vào <code>commonPool</code>! (Từ Java 19, <code>ForkJoinPool</code> cài đặt <code>AutoCloseable</code> nên dùng gọn trong try-with-resources trên JDK 21.)</li>
</ul>

<p><strong>Điều kiện đúng đắn của parallel stream (rất hay hỏi khi phỏng vấn):</strong> Chạy nhanh sẽ vô nghĩa nếu kết quả song song âm thầm sai khác với chạy tuần tự. Đặc tả <code>java.util.stream</code> yêu cầu 3 điều kiện bắt buộc:</p>
<ol>
<li><strong>Không can thiệp nguồn (non-interference):</strong> Lambda không được sửa cấu trúc nguồn dữ liệu (như thêm/xoá phần tử của <code>ArrayList</code> gốc) trong lúc stream đang chạy — nếu vi phạm sẽ nổ <code>ConcurrentModificationException</code> hoặc hỏng kết quả.</li>
<li><strong>Lambda không trạng thái (stateless):</strong> Các hàm truyền vào <code>filter</code>, <code>map</code> hay <code>reduce</code> không được phụ thuộc vào trạng thái biến đổi bên ngoài khiến kết quả đổi theo thứ tự lập lịch luồng.</li>
<li><strong>Tính kết hợp (associativity) và phần tử đơn vị <code>identity</code> chuẩn trong <code>reduce</code> / <code>combiner</code>:</strong> Với <code>reduce(identity, op)</code> (và hàm <code>combiner</code> của <code>Collector</code>), phép toán phải có tính kết hợp — <code>op(op(a, b), c) == op(a, op(b, c))</code> — đồng thời <code>identity</code> phải thoả <code>op(identity, x) == x</code> với mọi <code>x</code>. Khi chạy song song, bộ máy tách dãy thành nhiều mảnh, khởi tạo <em>mỗi mảnh</em> bằng <code>identity</code> rồi gộp dần lên theo cây. Nếu truyền phép trừ không kết hợp <code>(a, b) -&gt; a - b</code> hoặc dùng <code>identity = 10</code> cho phép cộng, kết quả song song sẽ âm thầm sai khác so với tuần tự!</li>
</ol>

<p>Ta kiểm chứng ảnh hưởng tách nhánh, cách ly pool và phản ví dụ đúng đắn của <code>reduce</code> song song trong <code>05-parallel-spliterator-va-pool.java</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 05-parallel-spliterator-va-pool.java — Ảnh hưởng của tách nhánh (ArrayList vs LinkedList vs iterate) và pool riêng</span>
import java.util.*;
import java.util.concurrent.*;
import java.util.stream.*;

class ParallelSpliteratorVaPool {
    <span class="tok-comment">// Tác vụ thuần CPU vừa đủ nặng (20 vòng trộn bit SplitMix64 cho mỗi phần tử)</span>
    static long tronBit(long z) {
        for (int r = 0; r &lt; 20; r++) {
            z = (z ^ (z &gt;&gt;&gt; 30)) * 0xbf58476d1ce4e5b9L;
            z = (z ^ (z &gt;&gt;&gt; 27)) * 0x94d049bb133111ebL;
            z = z ^ (z &gt;&gt;&gt; 31);
        }
        return z;
    }

    public static void main(String[] args) throws Exception {
        System.out.println("=== 1. commonPool defaults on this machine ===");
        System.out.println("availableProcessors = " + Runtime.getRuntime().availableProcessors());
        System.out.println("commonPool parallelism = " + ForkJoinPool.commonPool().getParallelism());

        System.out.println("&#92;n=== 2. Spliterator splitting impact on parallel CPU work (N = 2,000,000) ===");
        int n = 2_000_000;
        List&lt;Long&gt; arr = new ArrayList&lt;&gt;(n);
        LinkedList&lt;Long&gt; lnk = new LinkedList&lt;&gt;();
        for (int i = 0; i &lt; n; i++) {
            long v = i + 1L;
            arr.add(v);
            lnk.add(v);
        }

        for (int w = 0; w &lt; 2; w++) {
            arr.stream().mapToLong(x -&gt; tronBit(x)).sum();
            arr.parallelStream().mapToLong(x -&gt; tronBit(x)).sum();
        }

        long t0 = System.nanoTime();
        long sArrSeq = arr.stream().mapToLong(x -&gt; tronBit(x)).sum();
        long msArrSeq = (System.nanoTime() - t0) / 1_000_000;

        t0 = System.nanoTime();
        long sArrPar = arr.parallelStream().mapToLong(x -&gt; tronBit(x)).sum();
        long msArrPar = (System.nanoTime() - t0) / 1_000_000;

        t0 = System.nanoTime();
        long sLnkPar = lnk.parallelStream().mapToLong(x -&gt; tronBit(x)).sum();
        long msLnkPar = (System.nanoTime() - t0) / 1_000_000;

        t0 = System.nanoTime();
        long sIterPar = LongStream.iterate(1L, x -&gt; x + 1L).limit(n).parallel()
            .map(ParallelSpliteratorVaPool::tronBit).sum();
        long msIterPar = (System.nanoTime() - t0) / 1_000_000;

        System.out.printf("ArrayList  sequential : %4d ms (sum=%d)%n", msArrSeq, sArrSeq);
        System.out.printf("ArrayList  parallel   : %4d ms (sum=%d)%n", msArrPar, sArrPar);
        System.out.printf("LinkedList parallel   : %4d ms (sum=%d)%n", msLnkPar, sLnkPar);
        System.out.printf("LongStream.iterate par: %4d ms (sum=%d)%n", msIterPar, sIterPar);

        System.out.println("&#92;n=== 3. Isolating a parallel stream in a custom ForkJoinPool ===");
        Set&lt;String&gt; commonThreads = ConcurrentHashMap.newKeySet();
        IntStream.range(0, 50_000).parallel().forEach(i -&gt; commonThreads.add(tenNhomLuong()));
        System.out.println("Default commonPool threads: " + new TreeSet&lt;&gt;(commonThreads));

        Set&lt;String&gt; customThreads = ConcurrentHashMap.newKeySet();
        try (ForkJoinPool rieng = new ForkJoinPool(3)) {
            long kq = rieng.submit(() -&gt;
                IntStream.range(0, 50_000).parallel()
                    .peek(i -&gt; customThreads.add(tenNhomLuong()))
                    .mapToLong(ParallelSpliteratorVaPool::tronBit)
                    .sum()
            ).get();
            System.out.println("Custom ForkJoinPool(3) threads: " + new TreeSet&lt;&gt;(customThreads) + " | sum=" + kq);
        }

        System.out.println("&#92;n=== 4. Parallel correctness: associativity &amp; identity in reduce ===");
        List&lt;Integer&gt; nums = List.of(1, 2, 3, 4);
        int subSeq = nums.stream().reduce(0, (a, b) -&gt; a - b);
        int subPar = nums.parallelStream().reduce(0, (a, b) -&gt; a - b);
        System.out.println("Non-associative reduce(0, a-b) : seq=" + subSeq + ", par=" + subPar);

        int idSeq = nums.stream().reduce(10, Integer::sum);
        int idPar = nums.parallelStream().reduce(10, Integer::sum);
        System.out.println("Broken identity reduce(10, sum): seq=" + idSeq + ", par=" + idPar);
    }

    static String tenNhomLuong() {
        String name = Thread.currentThread().getName();
        return name.replaceAll("-worker-&#92;&#92;d+$", "-worker-N");
    }
}</code></pre>
<div class="out">=== 1. commonPool defaults on this machine ===
availableProcessors = 10
commonPool parallelism = 9

=== 2. Spliterator splitting impact on parallel CPU work (N = 2,000,000) ===
ArrayList  sequential :   68 ms (sum=-323856707652379438)
ArrayList  parallel   :   17 ms (sum=-323856707652379438)
LinkedList parallel   :   22 ms (sum=-323856707652379438)
LongStream.iterate par:  148 ms (sum=-323856707652379438)

=== 3. Isolating a parallel stream in a custom ForkJoinPool ===
Default commonPool threads: [ForkJoinPool.commonPool-worker-N, main]
Custom ForkJoinPool(3) threads: [ForkJoinPool-1-worker-N] | sum=1977734414388363798

=== 4. Parallel correctness: associativity &amp; identity in reduce ===
Non-associative reduce(0, a-b) : seq=-10, par=0
Broken identity reduce(10, sum): seq=20, par=50</div>
<p>Đọc kỹ mục 2 và mục 4 (một lần chạy trên JDK 21.0.9, macOS arm64, 10 lõi — số đo thời gian trên máy bạn sẽ khác, nên chỉ rút kết luận định tính và dùng JMH ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">bài 12.1</a> nếu cần đo chuẩn): cùng 2.000.000 số và cùng phép trộn bit CPU, <code>ArrayList.parallelStream()</code> nhanh hơn rõ so với <code>ArrayList</code> đơn luồng (<code>17 ms</code> so với <code>68 ms</code>); <code>LinkedList.parallelStream()</code> chậm hơn <code>ArrayList</code> song song (<code>22 ms</code>) do chi phí chép mảng từng lô; còn <code>LongStream.iterate(...).limit(n).parallel()</code> chậm hơn rõ so với cả <code>ArrayList</code> đơn luồng (<code>148 ms</code> so với <code>68 ms</code>). Cần dãy số chạy song song, luôn dùng <code>LongStream.rangeClosed(1, n)</code> (có cờ <code>SIZED | SUBSIZED</code> và tách đôi O(1)), tuyệt đối tránh <code>iterate</code> + <code>limit</code>. Ở mục 4, phép trừ cho <code>-10</code> khi tuần tự nhưng ra <code>0</code> khi song song (vì <code>(a - b) - c != a - (b - c)</code>), còn dùng <code>10</code> làm <code>identity</code> cho phép cộng cho <code>20</code> tuần tự nhưng vọt lên <code>50</code> khi song song (vì <code>10</code> bị cộng vào từng nhánh con thay vì chỉ một lần!).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &amp; Góc kẻ xấu — Cạn kiệt <code>commonPool</code> thành lỗ hổng từ chối dịch vụ (DoS) ở tầng ứng dụng.</strong> Giả sử một endpoint Spring Boot công khai nhận mảng JSON từ người dùng rồi chạy <code>items.parallelStream().map(this::kiemTraCham).toList()</code>. Vì toàn bộ JVM dùng chung đúng một <code>ForkJoinPool.commonPool()</code>, kẻ xấu chỉ cần bắn vài request payload lớn hoặc gây chậm là chiếm sạch toàn bộ luồng thợ của common pool — âm thầm làm treo mọi tác vụ <code>CompletableFuture.supplyAsync()</code> và các công việc nền khác trên cả hệ thống. <strong>Cách phòng:</strong> (1) luôn giới hạn chặt kích thước mảng đầu vào ngay ở biên API, (2) cấm dùng <code>parallelStream()</code> trên đường xử lý request web công khai hoặc tác vụ có I/O chặn (hãy dùng executor có giới hạn hoặc <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">Virtual Thread ở bài 10.2</a>), và (3) nhớ rằng mẹo nộp vào <code>ForkJoinPool</code> riêng là hành vi cài đặt — không tạo pool mới cho từng request (rò rỉ luồng); chỉ tái dùng một pool giới hạn sẵn cho từng phân hệ batch.</p></div>

<h3>6. <code>Stream.toList()</code> (JDK 16), <code>mapMulti</code> và <strong>Stream Gatherers</strong> (JEP 485, JDK 24)</h3>
<p>Trước hết, chốt dứt điểm câu phỏng vấn kinh điển hay đánh gục cả người đi làm lâu năm: <code>Stream.toList()</code> (thêm ở JDK 16) khác gì thật sự so với <code>Collectors.toList()</code> (JDK 8) và <code>Collectors.toUnmodifiableList()</code> (JDK 10)? Không đoán mò — nhìn thẳng bytecode JDK 21 của <code>ReferencePipeline.toList()</code> và mã nguồn thật <code>ngu-canh/jdk-src/ImmutableCollections.java</code> (dòng 212–249) cùng <code>ngu-canh/jdk-src/Collectors.java</code> (dòng 241–272):</p>
<pre><code class="language-bash">javap -c -p java.util.stream.ReferencePipeline | grep -A 10 'public java.util.List&lt;P_OUT&gt; toList()'</code></pre>
<div class="out">  public java.util.List&lt;P_OUT&gt; toList();
    Code:
       0: invokestatic  #219                // Method jdk/internal/access/SharedSecrets.getJavaUtilCollectionAccess:()Ljdk/internal/access/JavaUtilCollectionAccess;
       3: aload_0
       4: invokevirtual #225                // Method toArray:()[Ljava/lang/Object;
       7: invokeinterface #228,  2          // InterfaceMethod jdk/internal/access/JavaUtilCollectionAccess.listFromTrustedArrayNullsAllowed:([Ljava/lang/Object;)Ljava/util/List;
      12: areturn</div>
<pre><code class="language-java"><span class="tok-comment">// Trích rút gọn và chú thích từ OpenJDK 21: java/util/ImmutableCollections.java (dòng 212–249)</span>
static &lt;E&gt; List&lt;E&gt; listFromTrustedArray(Object... input) {         <span class="tok-comment">// được Collectors.toUnmodifiableList() gọi</span>
    assert input.getClass() == Object[].class;
    for (Object o : input) { Objects.requireNonNull(o); }          <span class="tok-comment">// CẤM null -&gt; ném NullPointerException!</span>
    return switch (input.length) {
        case 0  -&gt; (List&lt;E&gt;) ImmutableCollections.EMPTY_LIST;
        case 1  -&gt; (List&lt;E&gt;) new List12&lt;&gt;(input[0]);
        case 2  -&gt; (List&lt;E&gt;) new List12&lt;&gt;(input[0], input[1]);
        default -&gt; (List&lt;E&gt;) new ListN&lt;&gt;(input, false);
    };
}

static &lt;E&gt; List&lt;E&gt; listFromTrustedArrayNullsAllowed(Object... input) { <span class="tok-comment">// được ReferencePipeline.toList() gọi</span>
    assert input.getClass() == Object[].class;
    if (input.length == 0) {
        return (List&lt;E&gt;) EMPTY_LIST_NULLS;
    } else {
        return new ListN&lt;&gt;((E[])input, true);                      <span class="tok-comment">// CHO PHÉP phần tử null!</span>
    }
}</code></pre>

<table>
<thead><tr><th>Phương thức (bản JDK)</th><th>Sửa được không?</th><th>Cho phép <code>null</code>?</th><th>Lớp thật lúc chạy (JDK 21)</th><th>Cấp phát bộ nhớ khi stream có cờ <code>SIZED</code></th></tr></thead>
<tbody>
<tr><td><code>Collectors.toList()</code> (JDK 8)</td><td>Hiện tại có (<code>ArrayList</code>), <em>Javadoc không cam kết</em></td><td>Có</td><td><code>java.util.ArrayList</code></td><td>Tạo <code>ArrayList</code> rồi giãn dần (hoặc gộp mảng khi song song)</td></tr>
<tr><td><code>Collectors.toUnmodifiableList()</code> (JDK 10)</td><td><strong>Không</strong> (<code>UnsupportedOperationException</code>)</td><td><strong>Không</strong> (<code>NullPointerException</code>!)</td><td><code>ImmutableCollections$List12</code> / <code>ListN</code></td><td>Gom vào <code>ArrayList</code> trước, rồi mới gọi <code>list.toArray()</code></td></tr>
<tr><td><code>Stream.toList()</code> (JDK 16)</td><td><strong>Không</strong> (<code>UnsupportedOperationException</code>)</td><td><strong>Có</strong></td><td><code>ImmutableCollections$ListN</code> (cờ <code>allowNulls=true</code>)</td><td>Gọi thẳng <code>toArray()</code> — cấp phát mảng đúng cỡ 1 lần duy nhất nếu <code>SIZED</code></td></tr>
</tbody>
</table>

<p>Chạy thật <code>06-tolist-va-mapmulti.java</code> để chứng kiến sự khác biệt về <code>null</code> đó tận mắt, đồng thời thực hành <strong><code>Stream.mapMulti</code> (JDK 16)</strong> — thao tác đẩy 1-ra-0/nhiều thay cho <code>flatMap</code> mà không phải cấp phát đối tượng <code>Stream</code> con cho từng phần tử đầu vào:</p>
<pre><code class="language-java"><span class="tok-comment">// 06-tolist-va-mapmulti.java — Khác biệt null của Stream.toList(), mapMulti (JDK 16), và cách chia cửa sổ trên JDK 21</span>
import java.util.*;
import java.util.stream.*;

class ToListVaMapMulti {
    record SuKienCache(String loai, String khoa, String tagsCsv) {}

    public static void main(String[] args) {
        System.out.println("=== 1. Stream.toList() vs Collectors.toList() vs Collectors.toUnmodifiableList() ===");
        List&lt;String&gt; nguonCoNull = Arrays.asList("cache:a", null, "cache:b");

        List&lt;String&gt; l1 = nguonCoNull.stream().toList();
        System.out.println("Stream.toList()               -&gt; class=" + l1.getClass().getName() + " | elements=" + l1);

        List&lt;String&gt; l2 = nguonCoNull.stream().collect(Collectors.toList());
        l2.add("cache:c");
        System.out.println("Collectors.toList()           -&gt; class=" + l2.getClass().getName() + " | after add=" + l2);

        try {
            List&lt;String&gt; l3 = nguonCoNull.stream().collect(Collectors.toUnmodifiableList());
            System.out.println("Unexpected: " + l3);
        } catch (NullPointerException e) {
            System.out.println("Collectors.toUnmodifiableList() with null -&gt; NullPointerException");
        }

        List&lt;String&gt; l3Ok = Stream.of("cache:a", "cache:b").collect(Collectors.toUnmodifiableList());
        System.out.println("Collectors.toUnmodifiableList() no-null   -&gt; class=" + l3Ok.getClass().getName());

        try {
            l1.add("cache:x");
        } catch (UnsupportedOperationException e) {
            System.out.println("Stream.toList().add(...)      -&gt; UnsupportedOperationException");
        }

        System.out.println("&#92;n=== 2. Stream.mapMulti (JDK 16) vs flatMap ===");
        List&lt;SuKienCache&gt; suKien = List.of(
            new SuKienCache("SET", "k1", "hot,user,vip"),
            new SuKienCache("DEL", "k2", ""),
            new SuKienCache("SET", "k3", "session")
        );

        List&lt;String&gt; nhan = suKien.stream()
            .&lt;String&gt;mapMulti((ev, downstream) -&gt; {
                if (ev.tagsCsv().isEmpty()) return;
                for (String tag : ev.tagsCsv().split(",")) {
                    downstream.accept(ev.khoa() + "#" + tag);
                }
            })
            .toList();
        System.out.println("mapMulti tags = " + nhan);

        List&lt;Integer&gt; chuoi = List.of(10, 20, 30, 40, 50, 60, 70);
        int kichThuoc = 3;
        List&lt;List&lt;Integer&gt;&gt; cuaSoJdk21 = IntStream.range(0, (chuoi.size() + kichThuoc - 1) / kichThuoc)
            .mapToObj(i -&gt; chuoi.subList(i * kichThuoc, Math.min((i + 1) * kichThuoc, chuoi.size())))
            .toList();
        System.out.println("JDK 21 workaround windowFixed(3) = " + cuaSoJdk21);
    }
}</code></pre>
<div class="out">=== 1. Stream.toList() vs Collectors.toList() vs Collectors.toUnmodifiableList() ===
Stream.toList()               -&gt; class=java.util.ImmutableCollections$ListN | elements=[cache:a, null, cache:b]
Collectors.toList()           -&gt; class=java.util.ArrayList | after add=[cache:a, null, cache:b, cache:c]
Collectors.toUnmodifiableList() with null -&gt; NullPointerException
Collectors.toUnmodifiableList() no-null   -&gt; class=java.util.ImmutableCollections$List12
Stream.toList().add(...)      -&gt; UnsupportedOperationException

=== 2. Stream.mapMulti (JDK 16) vs flatMap ===
mapMulti tags = [k1#hot, k1#user, k1#vip, k3#session]
JDK 21 workaround windowFixed(3) = [[10, 20, 30], [40, 50, 60], [70]]</div>

<p>Giờ nhìn dòng cuối của demo vừa rồi — vì sao muốn gom một stream thành từng lô 3 phần tử mà ta phải viết mẹo chỉ số <code>IntStream.range(...)</code> rườm rà và chỉ chạy được khi dữ liệu đã nằm sẵn trong <code>List</code>? Vì suốt mười năm, Stream API của Java thiếu mất một mảnh ghép kiến trúc:</p>
<ul>
<li><strong>Nguồn dữ liệu</strong> tự mở rộng được bằng <code>Spliterator</code>.</li>
<li><strong>Thao tác kết thúc</strong> tự mở rộng được bằng <code>Collector</code> (<code>stream.collect(...)</code>).</li>
<li><strong>Thao tác trung gian</strong> lại bị <em>đóng cứng</em>! Bạn chỉ có bộ hàm sẵn của JDK (<code>filter</code>, <code>map</code>, <code>flatMap</code>, <code>distinct</code>, <code>sorted</code>, <code>limit</code>, <code>takeWhile</code>…), không có giao diện chuẩn để viết thao tác trung gian mới như chia cửa sổ trượt hay lọc trùng theo một trường (<code>distinctBy</code>).</li>
</ul>
<p><strong>Stream Gatherers</strong> (bộ gom trung gian) — phát triển qua lộ trình <strong>JEP 461 (JDK 22 preview) → JEP 473 (JDK 23 preview lần 2) → JEP 485 (JDK 24 chính thức)</strong> — lấp đúng khoảng trống đó bằng một phương thức trung gian duy nhất: <code>Stream.gather(Gatherer&lt;? super T, ?, R&gt;)</code>. Giống như <code>Collector&lt;T, A, R&gt;</code> cho đầu ra, <code>Gatherer&lt;T, A, R&gt;</code> mô hình hoá thao tác trung gian tự viết với 4 thành phần — trong đó <strong><code>integrator</code> là bắt buộc</strong>, còn 3 thành phần kia (<code>initializer</code>, <code>combiner</code>, <code>finisher</code>) là tuỳ chọn:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. <code>initializer()</code></span><span class="lz-t">Trạng thái riêng <code>A</code> (tuỳ chọn)</span><span class="lz-d">Khởi tạo trạng thái trung gian (vd bộ đệm cửa sổ hiện tại hoặc <code>HashSet</code> khoá đã gặp). Có thể bỏ trống nếu thao tác không trạng thái.</span></div>
<div class="lz-step"><span class="lz-k">2. <code>integrator()</code></span><span class="lz-t">Nhận + đẩy + ngắt sớm (bắt buộc)</span><span class="lz-d">Thành phần bắt buộc duy nhất: nhận <code>(state, element, downstream)</code>, đẩy 0, 1 hoặc nhiều kết quả bằng <code>downstream.push(r)</code>, và trả về <code>false</code> để ngắt sớm (short-circuit) ngay lập tức!</span></div>
<div class="lz-step"><span class="lz-k">3. <code>combiner()</code></span><span class="lz-t">Gộp khi chạy song song (tuỳ chọn)</span><span class="lz-d">Toán tử hai ngôi tuỳ chọn để gộp hai trạng thái trên parallel stream. Nếu bỏ trống, gatherer vẫn chạy tuần tự an toàn.</span></div>
<div class="lz-step"><span class="lz-k">4. <code>finisher()</code></span><span class="lz-t">Xả phần dư lúc kết thúc (tuỳ chọn)</span><span class="lz-d">Hàm tuỳ chọn chạy 1 lần khi nguồn cạn để đẩy nốt bộ đệm đang dang dở (như lô lẻ <code>[70]</code> ở cuối <code>windowFixed(3)</code>).</span></div>
</div>

<p>JDK 24 tặng sẵn 5 nhà máy trong <code>java.util.stream.Gatherers</code>: <code>windowFixed(int)</code> (cửa sổ cố định không gối đầu), <code>windowSliding(int)</code> (cửa sổ trượt gối đầu — rất hợp tính trung bình trượt hay phát hiện bất thường), <code>scan(supplier, op)</code> (tổng tích luỹ từng bước), <code>fold(supplier, op)</code> (rút gọn nhiều-thành-một ở tầng trung gian), và <code>mapConcurrent(maxConcurrency, mapper)</code> (biến đổi đồng thời có giới hạn chạy bằng Virtual Thread!). Đoạn mã dưới minh hoạ cú pháp JDK 24 (<em>mã minh hoạ JDK 24 / JEP 485 — máy soạn chạy JDK 21 nên không có khối output chạy thật ở đây</em>):</p>
<pre><code class="language-java"><span class="tok-comment">// Mã minh hoạ JDK 24+ (JEP 485: Stream Gatherers) — cần JDK 24+, không chạy trên JDK 21 ở đây</span>
import java.util.*;
import java.util.stream.*;

<span class="tok-comment">// 1. Có sẵn windowFixed(3): [[10, 20, 30], [40, 50, 60], [70]]</span>
List&lt;List&lt;Integer&gt;&gt; batches = Stream.of(10, 20, 30, 40, 50, 60, 70)
    .gather(Gatherers.windowFixed(3))
    .toList();

<span class="tok-comment">// 2. Có sẵn windowSliding(3): [[10, 20, 30], [20, 30, 40], [30, 40, 50]]</span>
List&lt;List&lt;Integer&gt;&gt; sliding = Stream.of(10, 20, 30, 40, 50)
    .gather(Gatherers.windowSliding(3))
    .toList();

<span class="tok-comment">// 3. Có sẵn scan (tổng cộng dồn): [10, 30, 60, 100]</span>
List&lt;Integer&gt; runningSum = Stream.of(10, 20, 30, 40)
    .gather(Gatherers.scan(() -&gt; 0, Integer::sum))
    .toList();

<span class="tok-comment">// 4. Gatherer tự viết: distinctBy(keyExtractor) — lọc trùng theo 1 trường mà JDK 8–21 không có sẵn</span>
static &lt;T, K&gt; Gatherer&lt;T, Set&lt;K&gt;, T&gt; distinctBy(java.util.function.Function&lt;? super T, ? extends K&gt; keyFn) {
    return Gatherer.ofSequential(
        HashSet::new,
        Gatherer.Integrator.ofGreedy((seen, elem, downstream) -&gt; {
            if (seen.add(keyFn.apply(elem))) {
                return downstream.push(elem);
            }
            return true; <span class="tok-comment">// tiếp tục nhận phần tử từ nguồn</span>
        })
    );
}</code></pre>
<p>Chú thích về song song: <code>Gatherer.ofSequential(...)</code> cố ý không khai báo <code>combiner</code>, nên ngay cả khi stream bên ngoài gọi <code>.parallel()</code>, tầng <code>distinctBy</code> này vẫn chạy <strong>tuần tự</strong>. Nói chung, mọi gatherer không có <code>combiner</code> (chẳng hạn chỉ khai báo <code>integrator</code> tuần tự) đều chạy tuần tự khi gắn vào parallel stream.</p>

<h3>7. So sánh với Node.js / JavaScript: chuỗi Array, Generator và Iterator Helpers</h3>
<p>Đi từ nền Node.js qua, bạn đã thấy ở <a href="/courses/spring-boot/learn?lessonSlug=sb-2-1-stream-api">Spring Boot bài 2.1</a> rằng <code>arr.filter(...).map(...)</code> trong JavaScript chạy <strong>nóng (eager)</strong> và tạo mảng trung gian mới ở mỗi bước. Nhìn sâu vào bên trong, JavaScript cũng có pipeline lười nhờ <strong>Generator</strong> (<code>function*</code>) và chuẩn <strong>Iterator Helpers</strong> (<code>iterator.filter(...).map(...).take(5)</code> trên Node.js 22+). Khi đi phỏng vấn, bạn có thể chỉ ra hai khác biệt kiến trúc rất sắc:</p>
<ul>
<li><strong>Kéo (pull) so với đẩy (push) trong vòng lặp nóng:</strong> Generator của JavaScript hoạt động theo cơ chế <strong>kéo lên</strong> — mỗi bước nhả ra một đối tượng <code>{ value, done }</code>. Java Stream mặc định chạy theo cơ chế <strong>đẩy xuống qua chuỗi <code>Sink</code></strong> được điều khiển bởi <code>Spliterator.forEachRemaining</code>, tránh cấp phát đối tượng <code>{ value, done }</code> sau mỗi bước và thường thuận lợi hơn để trình biên dịch JIT tối ưu (xem cơ chế JIT ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-5-jit">bài 1.5</a> và cách đo kiểm bằng JMH ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">bài 12.1</a>).</li>
<li><strong>Event loop đơn luồng so với <code>trySplit()</code> đa nhân:</strong> Một pipeline iterator trong Node.js chạy trên duy nhất luồng V8 event loop; muốn chia việc CPU ra nhiều nhân bạn phải truyền/sao chép dữ liệu sang <code>worker_threads</code>. <code>Spliterator</code> của Java cắt thẳng mảng trong bộ nhớ dùng chung mà không cần serialize — dẫu vậy, trên máy chủ web phục vụ nhiều người dùng, cả Node.js lẫn Java đều tránh chạy batch CPU nặng không giới hạn trên pool dùng chung cho request.</li>
</ul>

<h3>8. Ở công ty làm thế nào: review code Stream, production và CTCache</h3>
<ul>
<li><strong>Checklist khi review PR có Stream:</strong> (1) Chặn ngay mọi <code>peek()</code> chứa logic nghiệp vụ hay dòng log bắt buộc phải chạy; (2) chặn <code>parallelStream()</code> bên trong Spring MVC controller, Kafka consumer hay bao quanh truy vấn JDBC/HTTP; (3) để ý bẫy boxing trong vòng nóng — ưu tiên <code>mapToLong</code> / <code>IntStream</code> thay cho <code>Stream&lt;Integer&gt;</code>; (4) ưu tiên <code>Stream.toList()</code> cho DTO chỉ đọc, nhưng kiểm tra chắc không có nơi gọi hay ORM (như Hibernate thay tập con <code>@OneToMany</code>) gọi <code>.add()</code> / <code>.sort()</code> lên danh sách đó; (5) cần sửa được thì nói rõ ý đồ bằng <code>Collectors.toCollection(ArrayList::new)</code>.</li>
<li><strong>Đo trước, tối ưu sau:</strong> Đừng bao giờ khẳng định "đổi sang parallelStream nhanh hơn" khi chưa đo bằng JMH (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">bài 12.1</a>) và soi luồng/cấp phát bằng JFR (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">bài 12.2</a>). Với payload web bình thường vài chục tới vài trăm DTO, stream tuần tự hoặc vòng <code>for</code> thường vừa sạch hơn vừa nhanh hơn.</li>
<li><strong>Kết nối dự án CTCache:</strong> Sang <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-3-lab">Lab 6.3</a> và dự án cuối khoá <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-1-ctcache-de-bai">CTCache</a>, bạn sẽ viết một custom <code>Collector</code> gom tỉ lệ trúng cache (hit rate), số khoá hết hạn TTL và phân bố độ trễ trong một lượt duyệt duy nhất mà không tạo danh sách trung gian gây áp lực cho GC.</li>
</ul>

<div class="note-ct"><strong>Thói quen đi làm:</strong> Khi nâng dự án Spring Boot từ JDK 11 lên JDK 21, IntelliJ hay gợi ý đổi <code>.collect(Collectors.toList())</code> thành <code>.toList()</code>. <strong>Đừng bấm "Apply all" mù quáng cho cả kho mã!</strong> Nếu một tầng phía sau gọi <code>result.sort(...)</code> hoặc Hibernate gán thẳng danh sách đó vào entity, <code>Stream.toList()</code> sẽ nổ <code>UnsupportedOperationException</code> ngay lúc chạy. Luôn kiểm nơi nhận kết quả trước khi đổi.</div>

<h3>9. Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>(Fresher → 1 năm) Vì sao <code>list.stream().peek(System.out::println).count()</code> trên JDK 21 lại không in ra dòng nào?</strong>
<p><em>Câu trả lời mẫu:</em> Từ JDK 9, <code>count()</code> gọi <code>exactOutputSizeIfKnown()</code> (trong <code>ReduceOps$5</code>). Vì <code>List</code> mang cờ đặc tính <code>SIZED</code> và <code>peek()</code> (cũng như <code>map()</code>) không làm đổi số lượng phần tử, pipeline đã biết chắc kích thước nên trả về ngay trong O(1) mà không duyệt phần tử nào. <em>Câu hỏi đào sâu "vì sao":</em> "Nếu chèn thêm <code>.filter(Objects::nonNull)</code> trước <code>peek()</code> thì sao?" — <code>filter</code> xoá cờ <code>SIZED</code> vì không biết trước còn lại bao nhiêu phần tử, buộc pipeline phải duyệt thật nên <code>peek()</code> sẽ chạy. <em>Lỗi hay gặp:</em> Trả lời "vì <code>count()</code> là thao tác lười" — sai, <code>count()</code> là thao tác kết thúc, nó chỉ được <em>tối ưu theo kích thước</em>.</p></li>

<li><strong>(1–2 năm) Khác nhau thật sự giữa <code>Stream.toList()</code>, <code>Collectors.toList()</code> và <code>Collectors.toUnmodifiableList()</code> là gì?</strong>
<p><em>Câu trả lời mẫu:</em> <code>Collectors.toList()</code> hiện trả về <code>ArrayList</code> sửa được (dù Javadoc không hứa) và chấp nhận <code>null</code>. <code>Collectors.toUnmodifiableList()</code> trả về danh sách không sửa được và <strong>cấm <code>null</code></strong> (ném <code>NullPointerException</code> qua <code>listFromTrustedArray</code>). <code>Stream.toList()</code> (JDK 16) cũng trả về <code>ImmutableCollections$ListN</code> không sửa được, nhưng <strong>cho phép <code>null</code></strong> (gọi <code>listFromTrustedArrayNullsAllowed(toArray())</code>) và chỉ cấp phát đúng một mảng khi stream có cờ <code>SIZED</code>. <em>Câu hỏi đào sâu "vì sao":</em> "Vì sao đổi <code>Collectors.toList()</code> sang <code>Stream.toList()</code> lại làm vỡ service JPA?" — Vì nơi gọi hoặc Hibernate tìm cách sửa/sắp xếp danh sách trả về và dính <code>UnsupportedOperationException</code>. <em>Lỗi hay gặp:</em> Đoán rằng <code>Stream.toList()</code> cấm <code>null</code> giống <code>List.of()</code>.</p></li>

<li><strong>(1–2 năm) <code>Spliterator</code> khác <code>Iterator</code> chỗ nào, và vì sao <code>LinkedList.parallelStream()</code> thường chậm hơn nhiều so với <code>ArrayList.parallelStream()</code>?</strong>
<p><em>Câu trả lời mẫu:</em> <code>Spliterator</code> kết hợp duyệt (<code>tryAdvance</code>, <code>forEachRemaining</code>), tách nhánh song song (<code>trySplit</code>), ước lượng cỡ (<code>estimateSize</code>) và 8 cờ đặc tính. <code>ArrayListSpliterator.trySplit()</code> tính chỉ số giữa trong O(1) không sao chép. <code>LinkedList</code> không truy cập ngẫu nhiên được nên <code>trySplit()</code> phải đi bộ qua từng nút và chép thành lô (khởi đầu 1.024 phần tử) vào mảng tạm — vừa tốn cấp phát vừa bị nghẽn tuần tự. <em>Câu hỏi đào sâu "vì sao":</em> "Vì sao <code>HashSet</code> có cờ <code>SIZED</code> nhưng không có <code>SUBSIZED</code>?" — Cả tập hợp biết rõ <code>size</code> tổng, nhưng khi cắt đôi bảng bucket thì không thể biết trước nửa bảng đó chứa bao nhiêu phần tử nếu chưa đi đếm. <em>Lỗi hay gặp:</em> Nghĩ cứ gọi <code>parallelStream()</code> trên collection nào cũng tự nhanh lên.</p></li>

<li><strong>(2–3 năm) Khi tự viết <code>Collector&lt;T, A, R&gt;</code>, điều gì xảy ra nếu khai báo sai cờ <code>IDENTITY_FINISH</code> hoặc <code>CONCURRENT</code>?</strong>
<p><em>Câu trả lời mẫu:</em> Cờ <code>IDENTITY_FINISH</code> báo bộ máy bỏ qua <code>finisher()</code> và ép kiểu thẳng <code>(R) accumulator</code>; nếu <code>A</code> không phải kiểu con của <code>R</code> sẽ nổ <code>ClassCastException</code>. Cờ <code>CONCURRENT</code> (đi kèm <code>UNORDERED</code>) báo parallel stream chỉ gọi <code>supplier()</code> <strong>một lần</strong> và cho mọi luồng cùng gọi <code>accumulator()</code> lên đúng một thùng chung — nếu <code>A</code> không an toàn đa luồng sẽ bị mất dữ liệu âm thầm do race condition. <em>Câu hỏi đào sâu "vì sao":</em> "Nếu chỉ gắn <code>CONCURRENT</code> mà không có <code>UNORDERED</code> trên <code>ArrayList.parallelStream()</code> thì có chạy đồng thời trên 1 thùng không?" — Không! Vì <code>ArrayList</code> có cờ <code>ORDERED</code>, bộ máy chỉ gom đồng thời vào một thùng chung khi stream không cần thứ tự hoặc collector có <code>UNORDERED</code>; ngược lại nó quay về tạo thùng riêng từng luồng + gọi <code>combiner</code>. <em>Lỗi hay gặp:</em> Tưởng gắn cờ <code>CONCURRENT</code> là Java tự đồng bộ hộ thùng chứa.</p></li>

<li><strong>(2–3 năm) Vì sao hàm <code>accumulator</code>/<code>combiner</code> trong <code>reduce()</code> song song hoặc custom <code>Collector</code> phải có tính kết hợp (associative), và vì sao <code>List.of(1, 2, 3, 4).parallelStream().reduce(10, Integer::sum)</code> lại ra <code>50</code> thay vì <code>20</code>?</strong>
<p><em>Câu trả lời mẫu:</em> Khi rút gọn song song, ForkJoin tách đầu vào thành nhiều mảnh độc lập, khởi tạo <em>mỗi mảnh</em> bằng <code>identity</code>, tính cục bộ theo cách ngoặc bất kỳ rồi gộp kết quả theo cây nhị phân bằng <code>combiner</code>. Để kết quả gộp theo cây luôn khớp với gấp từ trái sang phải tuần tự, phép toán bắt buộc phải <strong>kết hợp</strong> (<code>op(op(a, b), c) == op(a, op(b, c))</code>) và <code>identity</code> phải là phần tử đơn vị thật (<code>op(identity, x) == x</code>). Vì <code>10 + x != x</code>, mỗi nhánh trong 4 nhánh lá đều cộng thêm <code>10</code> thành <code>40</code> thay vì <code>10</code> (ra <code>50</code>); tương tự, phép trừ không kết hợp <code>reduce(0, (a, b) -&gt; a - b)</code> ra <code>0</code> khi song song so với <code>-10</code> khi tuần tự. <em>Câu hỏi đào sâu "vì sao":</em> "Phép toán có bắt buộc phải giao hoán (<code>op(a, b) == op(b, a)</code>) không?" — Không! Trên stream có cờ <code>ORDERED</code>, ForkJoin luôn gộp nhánh trái trước nhánh phải theo đúng thứ tự gặp, nên phép nối chuỗi (kết hợp nhưng không giao hoán) vẫn ra đúng thứ tự; chỉ cần giao hoán nếu bạn bỏ thứ tự bằng <code>unordered()</code>. <em>Lỗi hay gặp:</em> Tưởng <code>identity</code> chỉ là "giá trị khởi đầu cộng thêm 1 lần" ở đầu stream.</p></li>

<li><strong>(3–4 năm) <code>Stream Gatherers</code> (JDK 24, JEP 485) giải quyết lỗ hổng kiến trúc nào của Stream Java 8, và trên JDK 21 làm sao cách ly một parallel stream?</strong>
<p><em>Câu trả lời mẫu:</em> Java 8 cho phép tự viết nguồn (<code>Spliterator</code>) và đầu ra (<code>Collector</code>), nhưng không cho phép tự viết thao tác trung gian (như cửa sổ trượt, tổng tích luỹ <code>scan</code>, hay <code>distinctBy</code>) mà vẫn giữ nguyên tính lười. JEP 485 thêm <code>Stream.gather(Gatherer)</code> gồm 4 mảnh (<code>initializer</code>, <code>integrator</code> hỗ trợ <code>downstream.push</code> và ngắt sớm, <code>combiner</code>, <code>finisher</code>) cùng 5 nhà máy sẵn như <code>windowFixed</code>, <code>windowSliding</code>, <code>scan</code>, <code>fold</code> và <code>mapConcurrent</code> chạy bằng Virtual Thread. Trên JDK 21, muốn cách ly parallel stream khỏi <code>commonPool</code> thì nộp nó vào một <code>ForkJoinPool</code> riêng (tái dùng theo phân hệ), còn với tác vụ I/O đồng thời thì dùng Virtual Thread hoặc <code>CompletableFuture</code> kèm executor riêng chứ không dùng parallel stream. <em>Câu hỏi đào sâu "vì sao":</em> "Vì sao <code>Gatherers.mapConcurrent</code> an toàn cho I/O hơn <code>parallelStream().map(...)</code>?" — Vì <code>mapConcurrent</code> giới hạn rõ độ đồng thời (<code>maxConcurrency</code>) và chạy trên Virtual Thread thay vì chặn nhóm platform thread cố định của <code>ForkJoinPool.commonPool()</code>. <em>Lỗi hay gặp:</em> Nhầm <code>Gatherer</code> là bản thay thế cho <code>Collector</code> — <code>Gatherer</code> là thao tác <em>trung gian</em>, còn <code>Collector</code> vẫn là thao tác <em>kết thúc</em>.</p></li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>01-pipeline-va-co.java</code> với <code>--add-opens java.base/java.util.stream=ALL-UNNAMED</code>, sau đó chèn thêm <code>.distinct()</code> vào giữa <code>map</code> và <code>sorted</code>. Quan sát <code>depth</code>, <code>stateful</code> và <code>combinedFlags</code> thay đổi ra sao.</li>
<li>Sửa <code>02-spliterator-va-dac-tinh.java</code> để bổ sung <code>LinkedHashSet</code> và <code>PriorityQueue</code> vào mục 1. Ghi lại xem mỗi lớp báo những đặc tính nào trong 8 cờ và giải thích vì sao <code>PriorityQueue</code> <em>không</em> báo cờ <code>SORTED</code> (heap nhị phân chỉ đảm bảo phần tử gốc nhỏ nhất, nên duyệt mảng nền không ra thứ tự sắp — xem lại <code>PriorityQueue</code> ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-3-linkedhashmap-treemap">bài 3.3</a>).</li>
<li>Trong <code>04-custom-collector.java</code>, mở rộng <code>BoTichLuy</code> và <code>ThongKeDoTre</code> để ghi nhận thêm tên endpoint chậm nhất (<code>endpointChamNhat</code>) và sửa hàm <code>gop()</code> gộp quyết định (deterministic) sao cho <code>Sequential equals Parallel?</code> vẫn in <code>true</code>.</li>
<li>Trong <code>05-parallel-spliterator-va-pool.java</code>, thay <code>LongStream.iterate(1L, x -&gt; x + 1L).limit(n)</code> bằng <code>LongStream.rangeClosed(1L, n)</code> rồi so sánh thời gian chạy song song mới với <code>LongStream.iterate</code> (<code>148 ms</code> trên máy soạn).</li>
</ol>
<p><strong>Đạt khi:</strong> Bước 1 in ra 5 tầng pipeline với đúng 2 tầng <code>stateful=true</code>; Bước 2 cho thấy <code>LinkedHashSet</code> có <code>ORDERED | DISTINCT | SIZED | SUBSIZED</code> còn <code>PriorityQueue</code> không có <code>SORTED</code>; Bước 3 in <code>Sequential equals Parallel? true</code> kèm đúng <code>endpointChamNhat</code>; Bước 4 chạy nhanh hơn rõ so với <code>LongStream.iterate</code> song song và tiệm cận <code>ArrayList parallel</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k"><code>AbstractPipeline</code> (nút tầng pipeline)</span><span class="v">Nút trong danh sách liên kết đôi biểu diễn từng tầng Stream (<code>Head</code>, <code>StatelessOp</code> hoặc <code>StatefulOp</code>) kèm tổ hợp cờ <code>combinedFlags</code>.</span></div>
<div class="kv"><span class="k"><code>Sink</code> (bồn nhận dữ liệu)</span><span class="v">Giao thức đẩy dữ liệu (<code>begin</code>, <code>accept</code>, <code>end</code>, <code>cancellationRequested</code>) được nối ngược qua <code>wrapSink()</code> khi thao tác kết thúc chạy.</span></div>
<div class="kv"><span class="k"><code>StreamOpFlag</code> (cờ thao tác Stream)</span><span class="v">Mặt nạ bit nội bộ theo dõi <code>DISTINCT</code>, <code>SORTED</code>, <code>ORDERED</code>, <code>SIZED</code>, <code>SHORT_CIRCUIT</code> qua các tầng để bật tối ưu như <code>count()</code> O(1).</span></div>
<div class="kv"><span class="k"><code>Spliterator</code> (bộ duyệt kiêm tách nhánh)</span><span class="v">Nguồn dữ liệu hỗ trợ duyệt (<code>tryAdvance</code>, <code>forEachRemaining</code>) và tách đôi cho đa luồng (<code>trySplit</code>), báo tới 8 cờ đặc tính.</span></div>
<div class="kv"><span class="k"><code>SUBSIZED</code> (con biết cỡ chính xác)</span><span class="v">Đặc tính cam kết không chỉ <code>Spliterator</code> gốc mà mọi nhánh con sinh ra từ <code>trySplit()</code> đều biết chính xác kích thước.</span></div>
<div class="kv"><span class="k">Stateful operation (thao tác có trạng thái)</span><span class="v">Thao tác trung gian (<code>sorted</code>, <code>distinct</code>, <code>limit</code>, <code>takeWhile</code>) cần nhớ phần tử trước đó, có thể tạo rào chắn bộ nhớ hoặc thứ tự song song.</span></div>
<div class="kv"><span class="k"><code>Collector&lt;T, A, R&gt;</code> (bộ gom kết thúc)</span><span class="v">Đặc tả rút gọn có thể biến đổi gồm 5 phần (<code>supplier</code>, <code>accumulator</code>, <code>combiner</code>, <code>finisher</code>, <code>characteristics</code>).</span></div>
<div class="kv"><span class="k"><code>Gatherer</code> (bộ gom trung gian, JEP 485)</span><span class="v">API từ JDK 24 cho phép tự viết thao tác trung gian Stream (<code>initializer</code>, <code>integrator</code>, <code>combiner</code>, <code>finisher</code>) kèm <code>windowFixed</code>, <code>windowSliding</code>, <code>scan</code>, <code>mapConcurrent</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Dựng Stream chỉ tạo chuỗi nút <code>AbstractPipeline</code>; gọi thao tác kết thúc mới bọc ngược thành chuỗi đẩy <code>Sink</code> qua <code>wrapSink()</code> — và nếu cờ <code>SIZED</code> còn tới <code>count()</code>, <code>peek()</code> hay <code>map()</code> có thể bị bỏ qua hoàn toàn.</li>
<li><code>Spliterator</code> quyết định cả tối ưu (bỏ qua <code>sorted()</code> trên <code>TreeSet</code> tự nhiên, bỏ qua <code>distinct()</code> trên <code>HashSet</code>) lẫn hiệu suất chia nhánh song song (<code>ArrayList</code> cắt đôi O(1); <code>LinkedList</code> phải chép mảng 1.024 nút; <code>Stream.iterate</code> chia cực kém).</li>
<li>Thao tác stateful không giới hạn (<code>sorted</code>, <code>distinct</code>) gom dữ liệu trên RAM và treo/OOM trên stream vô hạn; bỏ thứ tự bằng <code>.unordered()</code> giúp <code>distinct()</code> và <code>limit()</code> song song nhanh hơn hẳn.</li>
<li><code>Collector&lt;T, A, R&gt;</code> tự viết chạy song song không cần khoá nhờ tạo thùng riêng từng nhánh rồi gọi <code>combiner</code>; cấm gắn <code>IDENTITY_FINISH</code> khi <code>A != R</code> hoặc gắn <code>CONCURRENT</code> cho thùng chứa không an toàn luồng.</li>
<li>Mọi parallel stream mặc định chạy trên <code>ForkJoinPool.commonPool()</code> (<code>số lõi − 1</code> luồng): chỉ dùng cho CPU lớn đã đo, cách ly bằng pool riêng khi cần, và tuyệt đối tránh I/O chặn hay dữ liệu chưa kiểm soát từ web request.</li>
<li><code>Stream.toList()</code> (JDK 16) trả danh sách bất biến <strong>cho phép <code>null</code></strong> qua <code>listFromTrustedArrayNullsAllowed</code> (khác <code>Collectors.toUnmodifiableList()</code> cấm <code>null</code>), còn <strong>Stream Gatherers (JEP 485, JDK 24)</strong> hoàn thiện Stream API bằng thao tác trung gian tự mở rộng được.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — Gói java.util.stream</span><span class="lc-sub">Đặc tả chính thức về kiến trúc pipeline, thao tác stateless/stateful, không can thiệp nguồn, thứ tự gặp và quy luật rút gọn.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Spliterator.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — Spliterator</span><span class="lc-sub">Định nghĩa chính xác và bất biến của 8 cờ đặc tính, quy tắc gắn muộn (late-binding) và hợp đồng trySplit().</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collector.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — Collector</span><span class="lc-sub">Các luật đơn vị và kết hợp khi tự viết Collector cùng ngữ nghĩa chuẩn của CONCURRENT, UNORDERED và IDENTITY_FINISH.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/485" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OpenJDK JEP 485 — Stream Gatherers (JDK 24)</span><span class="lc-sub">Động lực thiết kế, giao diện Gatherer, cơ chế ngắt sớm của Integrator và 5 nhà máy Gatherers dựng sẵn.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.3 — 🧪 Lab 6: Four Lambda & Stream tickets + Milestone 6: Stream analytics for CTCache|||6.3 — 🧪 Lab 6: Bốn phiếu Lambda & Stream + Mốc 6: Thống kê Stream cho CTCache",
      slug: "jvc-6-3-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 6: phân xử bốn phiếu sự cố về rò rỉ this trong lambda, bẫy bound method reference, peek() biến mất và Spliterator lệch tải, Custom Collector sai cờ Characteristics, nghẽn ForkJoinPool.commonPool() trên JDK 21 thật, rồi hoàn thiện Mốc dự án 6 của CTCache với động cơ thống kê Stream một lượt duyệt và kiểm toán AOF bằng mapMulti.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.3 · Lab 6 &amp; Project Milestone 6</span>
<h2>Four incident tickets on lambda leaks, Stream pipelines, custom Collectors and commonPool starvation — then you build a single-pass Stream analytics engine for CTCache</h2>
<p class="lead">Knowing that lambdas compile to <code>invokedynamic</code> or that Streams wrap <code>Sink</code> chains is only half the skill; catching a 4 MB <code>this</code>-capture leak, a silently skipped <code>peek()</code>, a racing <code>CONCURRENT</code> Collector, and a starved <code>ForkJoinPool.commonPool()</code> on real JDK 21 output is what sets a 3–4 year Java backend engineer apart. In this lab you investigate four production-style tickets by running real JDK 21 experiments, then ship <strong>Milestone 6 of CTCache</strong>: a balanced custom <code>Spliterator</code>, a single-pass custom <code>Collector</code> verified identical sequentially and in parallel inside an isolated <code>ForkJoinPool</code>, and safe AOF log auditing with <code>Stream.mapMulti</code>.</p>

<div class="callout ok"><p>↪ Already covered earlier on this site: functional interfaces and basic lambda/<code>effectively final</code> syntax in <a href="/courses/spring-boot/learn?lessonSlug=sb-1-3-generics-lambda">Spring Boot 1.3</a> and <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs1-on">PRO192 CS.1</a>; everyday Stream API (<code>filter</code>, <code>map</code>, <code>groupingBy</code>, <code>toMap</code>) and <code>Optional</code> in <a href="/courses/spring-boot/learn?lessonSlug=sb-2-1-stream-api">Spring Boot 2.1</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-2-2-optional">Spring Boot 2.2</a> and <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs2-on">PRO192 CS.2</a>; and general Java/OOP interview fundamentals in <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">Interview Prep 4.5</a>. This lab synthesizes <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-1-lambda-ben-trong">Lesson 6.1</a> and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">Lesson 6.2</a> into hands-on incident triage and CTCache Milestone 6.</p></div>

<h3>🎯 Scenario: VietShip Telemetry team, week four of your backend internship</h3>
<p>You are in week four of your Java backend internship on the <strong>VietShip Telemetry</strong> team, which ingests parcel tracking batches, checks delivery SLA compliance, and serves live operations dashboards from a JDK 21 service running in Docker on a VPS. Think of a modern parcel-sorting warehouse: each lambda is a barcode dispatch tag (<code>invokedynamic</code>), a Stream pipeline is a conveyor belt lined with optical scanners (<code>Sink</code> stages), a <code>Spliterator</code> splits pallets across parallel lanes, a <code>Collector</code> seals the final manifest at the end of the belt, and <code>ForkJoinPool.commonPool()</code> is the shared forklift crew serving the entire warehouse. If a barcode tag accidentally chains an entire 4-ton container to a wall hook, or one lane steals every forklift to wait at a closed loading dock, the whole building grinds to a halt.</p>
<p>Tuesday morning drops four incident tickets from staging and production into your queue. Your tech lead asks you to reproduce every ticket locally with single-file JDK 21 programs (<code>java File.java</code>), prove the root cause using <code>javap -c -p</code> and OpenJDK 21 source code, and verify each fix — before upgrading your own <strong>CTCache</strong> project to Milestone 6.</p>

<h3>✅ Required deliverables (Lab part)</h3>
<ol>
<li>Reproduce and fix all four incident tickets in <code>chay/jvc-6-3-lab/</code>: <code>01-phieu1-lambda-ro-ri.java</code>, <code>02-phieu2-pipeline-spliterator.java</code>, <code>03-phieu3-collector-va-tolist.java</code> and <code>04-phieu4-parallel-commonpool.java</code>.</li>
<li>For each ticket, write down your <strong>prediction on paper first</strong>, then run the program on JDK 21 and compare your expectation against real JVM output.</li>
<li>Compile Ticket 1 with <code>javac</code> and inspect <code>javap -c -p -v</code> to prove the bytecode difference between a <code>this</code>-capturing instance synthetic method (<code>lambda$taoCallbackLoi$0</code>) and a clean static synthetic method (<code>lambda$taoCallbackSach$1</code>), as well as the <code>Objects.requireNonNull</code> + <code>aaload</code> emitted for a bound method reference.</li>
<li>Demonstrate both a real non-deterministic data-loss race (wrong <code>CONCURRENT</code> flag) and a real <code>commonPool</code> starvation delay, then prove your fixed versions give 100% deterministic, isolated results.</li>
<li>Complete <strong>Milestone 6</strong> of CTCache (or your registered capstone topic) with a custom <code>Spliterator</code>, a single-pass custom <code>Collector</code>, isolated parallel analytics and <code>Stream.mapMulti</code> auditing, documented in <code>docs/thong-ke-stream.md</code>.</li>
</ol>

<h3>🧭 The Predict–Run–Prove workflow and the map of four tickets</h3>
<p>Lambda and Stream bugs are notorious because the code looks clean, short, and "idiomatic" right up until heap usage climbs or parallel totals diverge. Use the four-step evidence loop:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Predict on paper</span><span class="lz-d">Before running any file, write down whether GC will free the 4 MB buffer, how many times <code>peek()</code> runs, what <code>takeWhile</code> returns on a <code>HashSet</code>, and whether sequential and parallel totals match.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Run on JDK 21</span><span class="lz-d">Execute <code>java File.java</code> on JDK 21 to capture real output (including races and timing delays on your machine).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Prove inside JVM/JDK</span><span class="lz-d">Inspect <code>javap -c -p -v</code> bytecode and OpenJDK 21 sources (<code>Collectors.java</code>, <code>Spliterator.java</code>) so you never rely on folklore.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Ship Milestone 6</span><span class="lz-d">Build CTCache's single-pass Stream analytics and AOF audit engine using every rule you just proved.</span></div>
</div>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Ticket 1 — Lambda <code>this</code>-leak, bound method ref traps &amp; sneaky throw (6.1)</div><div class="lz-nsub">4 MB batch object pinned by <code>this.maKho</code> capture, eager <code>Objects.requireNonNull</code> NPE and stale snapshot on <code>cauHinh[0]::toLowerCase</code>, and sneaky throw bypassing <code>catch (RuntimeException)</code> vs Java 21 <code>sealed interface</code> results.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ticket 2 — Vanishing <code>peek()</code>, unordered <code>takeWhile</code> &amp; lopsided <code>trySplit()</code> (6.2)</div><div class="lz-nsub">JDK 9+ <code>SIZED</code> optimization skipping <code>peek()</code> on <code>count()</code>, <code>HashSet.takeWhile()</code> returning empty <code>[]</code> vs <code>TreeSet</code> skipping <code>sorted()</code>, and <code>ArrayList</code> vs <code>LinkedList</code> vs custom <code>Spliterator</code> split balance.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ticket 3 — Broken custom <code>Collector</code> flags, <code>teeing</code> &amp; <code>toList()</code> pitfalls (6.2)</div><div class="lz-nsub">Data loss from <code>CONCURRENT</code> on a mutable accumulator, <code>ClassCastException</code> from bogus <code>IDENTITY_FINISH</code>, single-pass <code>Collectors.teeing</code>, and <code>null</code>/mutability differences among <code>Stream.toList()</code>, <code>Collectors.toUnmodifiableList()</code> and <code>Collectors.toCollection(ArrayList::new)</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Ticket 4 — Non-associative <code>reduce</code>, wrong identity &amp; <code>commonPool</code> starvation (6.2)</div><div class="lz-nsub">Silent sequential-vs-parallel divergence in <code>reduce(0, a-b)</code> and <code>reduce(100, sum)</code>, blocking parallel stream delaying an urgent <code>CompletableFuture</code> by over 200 ms, and clean CPU isolation inside a dedicated <code>ForkJoinPool(2)</code>.</div></div></div>
</div>

<h3>▶️ Ticket 1 — "4 MB buffers never get GC'd, refactoring to a method reference crashes early, and a sneaky checked exception bypasses rollback"</h3>
<p><strong>Symptom reported by ops &amp; QA:</strong> After each shipment batch finished, heap usage still grew by 4 MB per registered callback even though the callback only printed a 9-character warehouse code! Worse, an IDE "Replace lambda with method reference" cleanup caused a <code>NullPointerException</code> before the callback was even called and froze a live config flag to its old value <code>"v1-cu"</code>. Finally, a helper using generics-based sneaky throw let a checked <code>IOException</code> slip straight past <code>catch (RuntimeException)</code>. Imagine clipping a tiny paper sticky note to a 4-ton shipping container (<code>this</code>) and hanging the sticky note on an office board: as long as the note hangs there, the forklift can never haul the container away.</p>
<pre><code class="language-java">// Key excerpts from chay/jvc-6-3-lab/01-phieu1-lambda-ro-ri.java
static class BoDemLoHang {
    final String maKho;
    final byte[] boDem = new byte[4 * 1024 * 1024]; // 4 MB

    // BUG: reading this.maKho forces the lambda to capture 'this' (pinning 4 MB!)
    Supplier&lt;String&gt; taoCallbackLoi() {
        return () -&gt; "Kho=" + this.maKho;
    }

    // FIX: copy field to a local variable first -&gt; lambda captures only String
    Supplier&lt;String&gt; taoCallbackSach() {
        String ma = this.maKho;
        return () -&gt; "Kho=" + ma;
    }
}

// 1c: Sealed result type replaces sneaky throw so batch streams never abort mid-file
sealed interface KetQuaDoc&lt;T&gt; permits ThanhCong, ThatBai {}
record ThanhCong&lt;T&gt;(T giaTri) implements KetQuaDoc&lt;T&gt; {}
record ThatBai&lt;T&gt;(String dongGoc, String lyDo) implements KetQuaDoc&lt;T&gt; {}</code></pre>
<pre><code class="language-bash">java chay/jvc-6-3-lab/01-phieu1-lambda-ro-ri.java</code></pre>
<div class="out">=== 1a. Lambda khong bat bien vs bat 'this' (ro ri 4 MB) ===
2 call site khong bat bien: sameClass=false, fields=[] (khong bat bien)
Cung call site khong bat bien (2 vong): sameObject(==)=true
[LOI]  callback=Kho=KHO-SG-04 | fields=[BoDemLoHang arg$1] | BoDem 4MB bi GC don? false
[SUA]  callback=Kho=KHO-HN-02 | fields=[String arg$1] | BoDem 4MB bi GC don? true

=== 1b. Bay bound method reference (NPE som + chup cung tham chieu cu) ===
chuoiNull::length nem NPE NGAY LUC TAO: NullPointerException
() -&gt; chuoiNull.length() tao xong OK; chi nem NPE khi goi get():
  -&gt; khi goi get(): NullPointerException
Sau khi doi cauHinh[0] sang V2-MOI:
  cauHinh[0]::toLowerCase -&gt; v1-cu (giu cung doi tuong cu!)
  () -&gt; cauHinh[0].toLowerCase() -&gt; v2-moi (doc tham chieu moi)

=== 1c. Checked exception: bay sneaky throw vs sealed KetQuaDoc&lt;T&gt; ===
Sneaky throw LOT QUA catch(RuntimeException)! Thuc te la: IOException: Cuoc phi khong phai so: KHONG_HOP_LE
Xu ly lo bang sealed KetQuaDoc: hopLe=2, loi=2
  [OK ] DonVanChuyen[ma=VD01, cuocPhi=12500]
  [ERR] "VD02,KHONG_HOP_LE" -&gt; Cuoc phi khong phai so: KHONG_HOP_LE
  [ERR] "VD03,-50" -&gt; Cuoc phi phai duong: -50
  [OK ] DonVanChuyen[ma=VD04, cuocPhi=8900]</div>
<p>Look at line 4 vs line 5: one extra local variable (<code>String ma = this.maKho;</code>) changed the generated hidden lambda class field from <code>[BoDemLoHang arg$1]</code> to <code>[String arg$1]</code>, allowing GC to reclaim the entire 4 MB buffer immediately! And notice 1a lines 2–3: the same stateless call site reused the exact same singleton object across loop iterations (<code>sameObject(==)=true</code>), yet you must still never rely on <code>==</code> or <code>synchronized(lambda)</code> because <code>LambdaMetafactory</code> explicitly marks lambda identity as unpredictable.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Never click "Replace lambda with method reference" blindly on an expression receiver, and never sneak checked exceptions past Spring's transaction proxy.</strong> Replacing <code>() -&gt; cauHinh[0].toLowerCase()</code> with <code>cauHinh[0]::toLowerCase</code> changes runtime semantics in two ways: the receiver expression is evaluated <em>immediately at capture time</em> (throwing NPE early if null, and freezing the old object if the slot is later reassigned). Meanwhile, sneaky-throwing an <code>IOException</code> out of a lambda bypasses <code>catch (RuntimeException)</code> — which is the exact exception hierarchy Spring's default <code>@Transactional</code> rolls back on, silently committing half-written database changes!</p></div>

<h3>▶️ Ticket 2 — "Audit counter inside peek() stays at 0, HashSet.takeWhile() returns empty, and LinkedList splits poorly"</h3>
<p><strong>Symptom reported by QA:</strong> A developer logged processed shipment IDs inside <code>.peek(...)</code> before calling <code>.count()</code> and got <code>0</code> audit entries even though <code>count()</code> returned <code>5</code>. Another developer ran <code>.takeWhile(x -&gt; x &lt; 40)</code> on a <code>HashSet</code> holding <code>5, 10, 15, 20, 25, 30, 40, 50, 60, 105</code> — expecting the six numbers below <code>40</code> — yet received an <strong>empty list <code>[]</code></strong> because hash-bucket traversal yielded <code>50</code> first and stopped immediately (and under the <code>Stream.takeWhile</code> Javadoc, <code>[]</code> is just one possible outcome: on an unordered stream without <code>ORDERED</code>, <code>takeWhile</code> is free to return any subset of matching elements)! Finally, a parallel job over 400,000 items stored in a <code>LinkedList</code> refused to scale across CPU cores. Think of a warehouse manifest clerk: if the crate already has an official "5 items inside" seal (<code>SIZED</code>) and you only ask for the count, the clerk reads the seal and never opens the crate (so your scanner inside <code>peek()</code> never sees a single parcel).</p>
<pre><code class="language-java">// Key excerpts from chay/jvc-6-3-lab/02-phieu2-pipeline-spliterator.java
// 2a: peek() skipped when SIZED is preserved by source and map()
long c1 = maDon.stream().peek(x -&gt; dem1.incrementAndGet()).count();
long c2 = maDon.stream().map(String::toLowerCase).peek(x -&gt; dem2.incrementAndGet()).count();
long c3 = maDon.stream().filter(s -&gt; !s.isEmpty()).peek(x -&gt; dem3.incrementAndGet()).count();

// 2b: HashSet lacks ORDERED -&gt; takeWhile stops on the very first bucket element &gt;= 40!
List&lt;Integer&gt; mau = List.of(10, 20, 30, 40, 50, 60, 105, 5, 15, 25);
Set&lt;Integer&gt; hashSet = new HashSet&lt;&gt;(mau);
NavigableSet&lt;Integer&gt; treeSet = new TreeSet&lt;&gt;(mau);

// 2c: Custom balanced Spliterator splitting in O(1) midpoint
@Override
public Spliterator&lt;Integer&gt; trySplit() {
    int conLai = gioiHan - viTri;
    if (conLai &lt; 2) return null;
    int giua = viTri + (conLai &gt;&gt;&gt; 1);
    int dau = viTri;
    viTri = giua;
    return new BoChiaLoHang(mang, dau, giua);
}</code></pre>
<pre><code class="language-bash">java chay/jvc-6-3-lab/02-phieu2-pipeline-spliterator.java</code></pre>
<div class="out">=== 2a. Bay peek() bien mat khi count() gap nguon SIZED ===
list.stream().peek().count()            -&gt; count=5, peekChay=0
list.stream().map().peek().count()      -&gt; count=5, peekChay=0
list.stream().filter().peek().count()   -&gt; count=5, peekChay=5

=== 2b. takeWhile tren HashSet (mat ORDERED) vs TreeSet + toi uu SORTED ===
Co HashSet : DISTINCT | SIZED
Co TreeSet : ORDERED | DISTINCT | SORTED | SIZED
HashSet duyet that      : [50, 20, 5, 40, 105, 25, 10, 60, 30, 15]
HashSet.takeWhile(&lt;40)  : []
TreeSet.takeWhile(&lt;40)  : [5, 10, 15, 20, 25, 30]
TreeSet(natural).stream().sorted() goi compareTo : 0 lan (bo qua sap xep!)
ArrayList.stream().sorted() goi compareTo        : 199 lan

=== 2c. Can bang trySplit() tren 400.000 ban ghi ===
ArrayList    co=[ORDERED | SIZED | SUBSIZED] | split: 200000 / 200000
LinkedList   co=[ORDERED | SIZED | SUBSIZED] | split: 1024 / 398976
BoChiaLoHang co=[ORDERED | SIZED | NONNULL | IMMUTABLE | SUBSIZED] | split: 200000 / 200000</div>
<p>Look closely at three verified JDK 21 facts in that output: (1) Because <code>List.of</code> is <code>SIZED</code> and <code>map()</code> is 1-to-1 (preserving <code>SIZED</code>), JDK 9+ short-circuits <code>count()</code> directly from the spliterator's exact size, executing <code>peek()</code> <strong>0 times</strong>; only <code>filter()</code> clears <code>SIZED</code> and forces traversal. (2) In 2b, <code>HashSet</code> lacks <code>ORDERED</code> and iterated its ten values <code>5, 10, 15, 20, 25, 30, 40, 50, 60, 105</code> in hash-bucket order starting with <code>50</code>, so <code>takeWhile(x -&gt; x &lt; 40)</code> stopped immediately and returned <code>[]</code> — and remember that <code>[]</code> is only one valid outcome, since the Javadoc specifies that on an unordered stream where some (but not all) elements match, <code>takeWhile</code> is nondeterministic and may return any matching subset (including the empty set). Meanwhile, <code>TreeSet</code> carries <code>ORDERED | SORTED</code>, so both <code>takeWhile</code> was deterministic and <code>treeSet.stream().sorted()</code> called <code>compareTo</code> <strong>0 times</strong> (skipping the sorting barrier altogether!). (3) In 2c, notice that <code>LinkedList</code> actually reports <code>ORDERED | SIZED | SUBSIZED</code>, yet its first <code>trySplit()</code> peels off a tiny <strong>1,024-element array copy</strong> leaving <strong>398,976</strong> elements in the right half — completely lopsided compared to the O(1) <code>200,000 / 200,000</code> split of <code>ArrayList</code> and our custom <code>BoChiaLoHang</code>!</p>

<h3>▶️ Ticket 3 — "Parallel custom Collector drops 35% of SLA records, IDENTITY_FINISH crashes, and .toList() breaks a legacy sorter"</h3>
<p><strong>Symptom reported by analytics &amp; backend:</strong> A custom <code>Collector</code> aggregating 100,000 parcel SLA latencies lost tens of thousands of records under <code>.parallelStream()</code> after someone added <code>Characteristics.CONCURRENT</code> hoping to make it "faster". When another teammate added <code>Characteristics.IDENTITY_FINISH</code> without realizing the mutable accumulator <code>ThungSla</code> is not the result record <code>BaoCaoSla</code>, the pipeline exploded with <code>ClassCastException</code>. Lastly, a codebase sweep replacing <code>.collect(Collectors.toList())</code> with Java 16's <code>.toList()</code> broke a legacy caller that called <code>list.add(...)</code> and raised confusion about <code>null</code> elements. Think of <code>CONCURRENT</code> as telling ten clerks to scribble onto the <em>same</em> clipboard simultaneously without a lock: numbers overwrite each other, whereas letting each clerk fill a private sheet and summing the sheets at the end (combiner) is lock-free and exact.</p>
<pre><code class="language-java">// Key excerpts from chay/jvc-6-3-lab/03-phieu3-collector-va-tolist.java
// BUG 1: CONCURRENT on non-thread-safe mutable ThungSla -&gt; lost updates in parallel!
Collector&lt;Integer, ThungSla, BaoCaoSla&gt; colLoiConcurrent = Collector.of(
        ThungSla::new, ThungSla::them, ThungSla::gop, ThungSla::chot,
        Collector.Characteristics.CONCURRENT, Collector.Characteristics.UNORDERED);

// FIX: omit CONCURRENT and IDENTITY_FINISH -&gt; per-partition ThungSla merged via combiner
Collector&lt;Integer, ThungSla, BaoCaoSla&gt; colChuan = Collector.of(
        ThungSla::new, ThungSla::them, ThungSla::gop, ThungSla::chot);

// 3b: Single-pass SLA compliance rate with Collectors.teeing (JDK 12)
String baoCaoTeeing = doTre.stream().collect(Collectors.teeing(
        Collectors.filtering(ms -&gt; ms &lt;= 120, Collectors.counting()),
        Collectors.counting(),
        (dungHan, tong) -&gt; String.format(Locale.US, "dungHan=%d / %d (%.2f%%)",
                dungHan, tong, (dungHan * 100.0) / tong)));</code></pre>
<pre><code class="language-bash">java chay/jvc-6-3-lab/03-phieu3-collector-va-tolist.java</code></pre>
<div class="out">=== 3a. Custom Collector: 2 loi co Characteristics vs ban sua chuan ===
[LOI CONCURRENT] parallel thu duoc tongDon=64081 / 100000 (mat 35919 mau!)
[LOI IDENTITY_FINISH] nem ClassCastException: class Phieu3CollectorVaToList$ThungSla cannot be cast to class Phieu3CollectorVaToList$BaoCaoSla (Phieu3CollectorVaToList$ThungSla and Phieu3CollectorVaToList$BaoCaoSla are in unnamed module of loader com.sun.tools.javac.launcher.Main$MemoryClassLoader @17503f6b)
[CHUAN SEQ] BaoCaoSla[tongDon=100000, donTreHan=39500, tongMs=9950000, maxMs=199] | supplier=1, combiner=0
[CHUAN PAR] BaoCaoSla[tongDon=100000, donTreHan=39500, tongMs=9950000, maxMs=199] | supplier=64, combiner=63
Ket qua SEQ == PAR? true

=== 3b. Collectors.teeing (JDK 12): tinh ti le dat SLA trong 1 luot duyet ===
Collectors.teeing -&gt; dungHan=60500 / 100000 (60.50%)

=== 3c. Stream.toList() vs Collectors.toList() vs Collectors.toUnmodifiableList() ===
Stream.toList() voi null                -&gt; [SG, null, HN] (class=ListN)
Stream.toList().add("DN")               -&gt; UnsupportedOperationException
Collectors.toUnmodifiableList() voi null -&gt; NullPointerException
Collectors.toCollection(ArrayList::new) sau sort -&gt; [DN, HN, SG]</div>
<p>Note that the <code>CONCURRENT</code> race is non-deterministic: in the captured run above (authoring machine: JDK 21.0.9, macOS arm64, 10 cores — one run; your machine will vary), it lost <strong>35,919</strong> of 100,000 samples (on a second run it lost 10,547). Removing <code>CONCURRENT</code> and <code>IDENTITY_FINISH</code> let the Stream framework allocate 64 isolated containers across worker partitions and merge them cleanly with 63 <code>combiner</code> calls — matching the sequential result down to the last millisecond (<code>Ket qua SEQ == PAR? true</code>). And in 3c, remember the three-way contract: <code>Stream.toList()</code> (JDK 16) returns an unmodifiable <code>ListN</code> that <em>allows</em> <code>null</code>, <code>Collectors.toUnmodifiableList()</code> (JDK 10) is unmodifiable and <em>forbids</em> <code>null</code>, and whenever downstream callers genuinely need mutability (like <code>list.sort()</code> or Hibernate/JPA dirty checking on managed collections), use <code>Collectors.toCollection(ArrayList::new)</code> explicitly.</p>

<h3>▶️ Ticket 4 — "Parallel reduce returns 500 instead of 200, and one blocking parallelStream freezes unrelated CompletableFutures"</h3>
<p><strong>Symptom reported by ops:</strong> A fee-aggregation report switched from <code>.stream()</code> to <code>.parallelStream()</code> and silently jumped from <code>200</code> to <code>500</code>! At the same time, whenever an admin clicked "Sync external partner statuses" (implemented with a parallel stream performing blocking calls), every unrelated <code>CompletableFuture.supplyAsync()</code> request on the entire JVM suddenly stalled for over 200 ms. Think of a warehouse where one supervisor commandeers all nine shared forklifts (<code>ForkJoinPool.commonPool()</code>) and parks them at a slow external gate — now even a 1-millisecond urgent internal delivery has zero forklifts available.</p>
<pre><code class="language-java">// Key excerpts from chay/jvc-6-3-lab/04-phieu4-parallel-commonpool.java
// 4a: Non-associative operator &amp; wrong identity break parallel reduce
int truPar   = ds.parallelStream().reduce(0, (a, b) -&gt; a - b); // WRONG: subtraction is not associative!
int saiIdPar = ds.parallelStream().reduce(100, Integer::sum);  // WRONG: 100 added to every chunk!
int dungPar  = 100 + ds.parallelStream().reduce(0, Integer::sum); // FIX: true identity is 0

// 4c: Isolate CPU-bound parallel work in a bounded dedicated ForkJoinPool (JDK 19+ AutoCloseable)
try (ForkJoinPool poolRieng = new ForkJoinPool(2)) {
    tongCpu = poolRieng.submit(() -&gt;
            IntStream.rangeClosed(1, 200_000).parallel()
                    .mapToLong(x -&gt; (long) x * x % 97)
                    .sum()
    ).get();
}</code></pre>
<pre><code class="language-bash">java chay/jvc-6-3-lab/04-phieu4-parallel-commonpool.java</code></pre>
<div class="out">=== 4a. Bay reduce khong ket hop va sai identity tren parallelStream ===
reduce(0, (a,b)-&gt;a-b)  : seq=-100 | par=0 (SAI lech do phep tru khong ket hop!)
reduce(100, sum)       : seq=200 | par=500 (SAI do 100 khong phai phan tu trung hoa!)
100 + reduce(0, sum)   : seq=200 | par=200 (KHOP tuyet doi)

=== 4b. Chiem dung ForkJoinPool.commonPool() lam nghen tac vu khac ===
ForkJoinPool.commonPool().getParallelism() = 9
Khi commonPool ranh : urgent CompletableFuture=URGENT_OK trong 1.24 ms
Khi commonPool bi nghen: urgent CompletableFuture=URGENT_OK phai cho 226.67 ms!

=== 4c. Cach ly parallel stream CPU-bound bang ForkJoinPool rieng ===
Tong CPU-bound (pool rieng 2 worker) = 9600241
Cac luong da chay                    = [ForkJoinPool-1-worker-1, ForkJoinPool-1-worker-2]
Khong dung cham toi commonPool?      = true</div>
<p>Measured on the authoring machine (JDK 21.0.9, macOS arm64, 10 cores — one run; repeat run gave <code>1.95 ms</code> vs <code>224.47 ms</code>; timings on your machine will differ): blocking <code>commonPool</code> stretched an urgent <code>1.24 ms</code> <code>CompletableFuture</code> into <strong>226.67 ms</strong>! Look at 4c: submitting a CPU-bound parallel stream into a bounded <code>ForkJoinPool(2)</code> keeps work strictly on <code>[ForkJoinPool-1-worker-1, ForkJoinPool-1-worker-2]</code> because <code>ForkJoinTask.fork()</code> checks whether the current thread is an instance of <code>ForkJoinWorkerThread</code> and forks into that thread's own pool. Remember two production rules: (1) create one shared bounded pool for analytics at application startup (do <em>not</em> instantiate a new <code>ForkJoinPool</code> per HTTP request!), and (2) never run blocking I/O inside <em>any</em> parallel stream — use a dedicated I/O <code>ExecutorService</code> or JDK 21 Virtual Threads (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">Lesson 10.2</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Passing a non-identity seed to <code>reduce(identity, op)</code> or running blocking I/O inside <code>.parallelStream()</code>.</strong> In <code>Stream.reduce(T identity, BinaryOperator&lt;T&gt; accumulator)</code>, the contract requires <code>op(identity, x) == x</code> for all <code>x</code> and <code>op(a, op(b, c)) == op(op(a, b), c)</code>. With <code>reduce(100, Integer::sum)</code> over 4 elements split into 4 parallel leaves, <code>100</code> was added four times (<code>100+10 + 100+20 + 100+30 + 100+40 = 500</code>)! Even worse, because <code>parallelStream()</code> and default <code>CompletableFuture.supplyAsync()</code> share the single JVM-wide <code>ForkJoinPool.commonPool()</code>, one public endpoint doing HTTP/JDBC calls inside <code>.parallelStream()</code> becomes a built-in Denial-of-Service vector against the rest of your service.</p></div>

<h3>💡 Hints — open one layer at a time</h3>
<p>Try solving all four tickets yourself before reading the hints. Open Tier 1 if you need a nudge, Tier 2 for exact APIs, and Tier 3 only to double-check your fix.</p>
<div class="callout ok"><p><strong>Tier 1 — Direction of thought:</strong> (1) Ask what hidden field <code>javac</code> must pass into <code>invokedynamic</code> whenever a lambda mentions an instance field, and when a method reference evaluates its receiver expression. (2) Ask which <code>Spliterator</code> bitmask flags let <code>count()</code> skip intermediate stages and let <code>sorted()</code> skip comparisons. (3) Ask how many accumulator instances exist in a parallel <code>collect()</code> with vs without <code>CONCURRENT</code>, and what type cast <code>IDENTITY_FINISH</code> performs. (4) Ask what mathematical property <code>identity</code> and <code>accumulator</code> must satisfy when the stream splits into chunks, and which thread pool backs both <code>parallelStream()</code> and <code>CompletableFuture.supplyAsync()</code>.</p></div>
<div class="callout warn"><p><strong>Tier 2 — Exact JDK APIs &amp; commands to inspect:</strong> (1) <code>javac -d build ...</code> + <code>javap -c -p -v</code>, <code>WeakReference</code>, <code>getClass().getDeclaredFields()</code>, <code>sealed interface ... permits ...</code>. (2) <code>spliterator().characteristics()</code>, <code>Spliterator.SIZED</code>, <code>ORDERED</code>, <code>SORTED</code>, <code>SUBSIZED</code>, <code>trySplit()</code>. (3) <code>Collector.of(...)</code>, <code>Collector.Characteristics</code>, <code>Collectors.teeing(...)</code>, <code>Collectors.toCollection(ArrayList::new)</code>. (4) <code>ForkJoinPool.commonPool().getParallelism()</code>, <code>new ForkJoinPool(2)</code> + <code>submit(...).get()</code>.</p></div>
<div class="callout danger"><p><strong>Tier 3 — Core fix blueprint:</strong> (1) Extract <code>String ma = this.maKho;</code> before returning the lambda; keep <code>() -&gt; cauHinh[0].toLowerCase()</code> when the slot is mutable or nullable; wrap checked exceptions into a <code>sealed</code> result record instead of sneaky-throwing. (2) Never put side effects inside <code>peek()</code>; call <code>takeWhile</code> only on an <code>ORDERED</code> (and sorted) source; use array-backed/random-access sources or a balanced custom <code>Spliterator</code> for parallel work. (3) Omit <code>CONCURRENT</code> on non-thread-safe accumulators and omit <code>IDENTITY_FINISH</code> whenever <code>A != R</code>; use <code>Collectors.teeing</code> for two-metric single-pass reports; choose <code>Stream.toList()</code> only when callers do not mutate the list. (4) Use true identity (<code>0</code> for sum) + associative operators; never run blocking I/O in parallel streams; isolate heavy CPU parallel streams in a shared bounded <code>ForkJoinPool</code>.</p></div>

<h3>🔍 Inside the JVM &amp; JDK 21: bytecode and source code proving all four tickets</h3>
<p>Never memorize rules blindly when you can inspect the exact compiler output and OpenJDK 21 source files yourself.</p>
<p><strong>1. Bytecode proof of Ticket 1a and 1b (<code>javap -c -p -v</code> on <code>BoDemLoHang</code> and <code>Phieu1LambdaRoRi</code>):</strong> look at two things side by side. First, <code>taoCallbackLoi()</code> pushes <code>aload_0</code> (<code>this</code>) into <code>invokedynamic</code> and delegates to an <em>instance</em> synthetic method <code>lambda$taoCallbackLoi$0()</code>, whereas <code>taoCallbackSach()</code> reads <code>getfield maKho</code> first, passes only <code>Ljava/lang/String;</code>, and compiles to an <code>ACC_STATIC</code> method <code>lambda$taoCallbackSach$1(String)</code> — zero reference to the 4 MB <code>BoDemLoHang</code>! Second, look at offsets <code>383–401</code> in <code>main</code>: for <code>cauHinh[0]::toLowerCase</code>, <code>javac</code> emits <code>aaload</code> + <code>Objects.requireNonNull</code> right before <code>invokedynamic</code> and passes <code>(Ljava/lang/String;)</code> (freezing <code>"V1-CU"</code> forever), whereas for <code>() -&gt; cauHinh[0].toLowerCase()</code>, it passes <code>([Ljava/lang/String;)</code> (the array reference itself) so every call reads the latest value!</p>
<pre><code class="language-bash">javac -d chay/jvc-6-3-lab/build chay/jvc-6-3-lab/01-phieu1-lambda-ro-ri.java
javap -c -p -v chay/jvc-6-3-lab/build/Phieu1LambdaRoRi&#92;$BoDemLoHang.class chay/jvc-6-3-lab/build/Phieu1LambdaRoRi.class</code></pre>
<div class="out">  java.util.function.Supplier&lt;java.lang.String&gt; taoCallbackLoi();
    Code:
      stack=1, locals=1, args_size=1
         0: aload_0
         1: invokedynamic #18,  0             // InvokeDynamic #0:get:(LPhieu1LambdaRoRi$BoDemLoHang;)Ljava/util/function/Supplier;
         6: areturn
…
  java.util.function.Supplier&lt;java.lang.String&gt; taoCallbackSach();
    Code:
      stack=1, locals=2, args_size=1
         0: aload_0
         1: getfield      #14                 // Field maKho:Ljava/lang/String;
         4: astore_1
         5: aload_1
         6: invokedynamic #22,  0             // InvokeDynamic #1:get:(Ljava/lang/String;)Ljava/util/function/Supplier;
        11: areturn

  private static java.lang.String lambda$taoCallbackSach$1(java.lang.String);
    descriptor: (Ljava/lang/String;)Ljava/lang/String;
    flags: (0x100a) ACC_PRIVATE, ACC_STATIC, ACC_SYNTHETIC
…
  private java.lang.String lambda$taoCallbackLoi$0();
    descriptor: ()Ljava/lang/String;
    flags: (0x1002) ACC_PRIVATE, ACC_SYNTHETIC
…
       383: aload         15
       385: iconst_0
       386: aaload
       387: dup
       388: invokestatic  #179                // Method java/util/Objects.requireNonNull:(Ljava/lang/Object;)Ljava/lang/Object;
       391: pop
       392: invokedynamic #201,  0            // InvokeDynamic #16:get:(Ljava/lang/String;)Ljava/util/function/Supplier;
       397: astore        16
       399: aload         15
       401: invokedynamic #202,  0            // InvokeDynamic #17:get:([Ljava/lang/String;)Ljava/util/function/Supplier;</div>

<p><strong>2. JDK 21 source proof of Ticket 3b (<code>Collectors.java</code>, method <code>teeing0</code>, lines 1923–1958):</strong> ever wondered how <code>Collectors.teeing</code> runs two collectors in a single pass without buffering the entire stream? OpenJDK creates a tiny local class <code>PairBox</code> holding both downstream accumulators (<code>left</code> and <code>right</code>), feeds every incoming element <code>t</code> to both accumulators, intersects their characteristics, and <strong>explicitly removes <code>IDENTITY_FINISH</code></strong> because <code>PairBox::get</code> must unwrap <code>PairBox</code> through <code>c1Finisher</code>, <code>c2Finisher</code> and <code>merger</code> to produce the final type <code>R</code>:</p>
<pre><code class="language-java">// Excerpt from JDK 21: ngu-canh/jdk-src/Collectors.java (teeing0, lines 1923-1958)
Set&lt;Collector.Characteristics&gt; characteristics;
Set&lt;Collector.Characteristics&gt; c1Characteristics = downstream1.characteristics();
Set&lt;Collector.Characteristics&gt; c2Characteristics = downstream2.characteristics();
if (CH_ID.containsAll(c1Characteristics) || CH_ID.containsAll(c2Characteristics)) {
    characteristics = CH_NOID;
} else {
    EnumSet&lt;Collector.Characteristics&gt; c = EnumSet.noneOf(Collector.Characteristics.class);
    c.addAll(c1Characteristics);
    c.retainAll(c2Characteristics);
    c.remove(Collector.Characteristics.IDENTITY_FINISH);
    characteristics = Collections.unmodifiableSet(c);
}

class PairBox {
    A1 left = c1Supplier.get();
    A2 right = c2Supplier.get();
    void add(T t) { c1Accumulator.accept(left, t); c2Accumulator.accept(right, t); }
    PairBox combine(PairBox other) {
        left = c1Combiner.apply(left, other.left);
        right = c2Combiner.apply(right, other.right);
        return this;
    }
    R get() { return merger.apply(c1Finisher.apply(left), c2Finisher.apply(right)); }
}
return new CollectorImpl&lt;&gt;(PairBox::new, PairBox::add, PairBox::combine, PairBox::get, characteristics);</code></pre>

<p><strong>3. JDK 21 source proof of Ticket 2c (<code>Spliterator.java</code>, lines 527–590):</strong> the Stream engine trusts whatever bitmask your custom <code>Spliterator.characteristics()</code> returns. Notice the two strict invariants documented right in the JDK 21 source: (a) a top-level spliterator should <em>not</em> report both <code>CONCURRENT</code> and <code>SIZED</code> (or <code>CONCURRENT</code> and <code>IMMUTABLE</code>), because concurrent mutations invalidate a fixed size; and (b) reporting <code>SUBSIZED</code> requires <code>SIZED</code> and promises that every child produced by <code>trySplit()</code> also knows its exact remaining size — which is why our Milestone 6 <code>BoChiaKhoCache</code> runs over a frozen immutable array snapshot!</p>
<pre><code class="language-java">// Excerpt from JDK 21: ngu-canh/jdk-src/Spliterator.java (lines 527, 534, 545, 573, 590)
public static final int SIZED      = 0x00000040;
public static final int NONNULL    = 0x00000100;
public static final int IMMUTABLE  = 0x00000400;
public static final int CONCURRENT = 0x00001000; // top-level should not combine with SIZED or IMMUTABLE
public static final int SUBSIZED   = 0x00004000; // every split child is also SIZED &amp; SUBSIZED</code></pre>

<h3>📝 Grading rubric — 10 points total</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>How you earn full credit</th></tr></thead><tbody>
<tr><td>Ticket 1 — Lambda leaks &amp; traps</td><td>2.0</td><td>Proves 4 MB <code>this</code>-capture leak via <code>WeakReference</code> + reflection + <code>javap</code>, fixes it by local-variable extraction, demonstrates both bound method ref traps, and handles checked errors cleanly with a <code>sealed</code> result type.</td></tr>
<tr><td>Ticket 2 — Pipeline flags &amp; Spliterator</td><td>2.0</td><td>Reproduces <code>peek()</code> skipping under <code>SIZED</code>, unordered <code>HashSet.takeWhile()</code> failure vs <code>TreeSet</code> <code>SORTED</code> skip, and compares <code>trySplit()</code> balance across <code>ArrayList</code>, <code>LinkedList</code> and custom <code>BoChiaLoHang</code>.</td></tr>
<tr><td>Ticket 3 — Custom Collector &amp; toList()</td><td>2.0</td><td>Reproduces both <code>CONCURRENT</code> data loss and <code>IDENTITY_FINISH</code> <code>ClassCastException</code>, builds a thread-safe combiner Collector matching SEQ == PAR, uses <code>Collectors.teeing</code>, and proves the 3-way <code>toList()</code> contract.</td></tr>
<tr><td>Ticket 4 — Parallel safety &amp; pool isolation</td><td>2.0</td><td>Proves non-associative/wrong-identity <code>reduce</code> bugs, demonstrates real <code>commonPool</code> starvation delaying a <code>CompletableFuture</code>, and isolates CPU parallel work cleanly on a dedicated <code>ForkJoinPool</code>.</td></tr>
<tr><td>Milestone 6 — CTCache Stream Analytics</td><td>2.0</td><td>Implements balanced <code>BoChiaKhoCache</code> <code>Spliterator</code>, single-pass custom <code>Collector</code> verified <code>SEQ == PAR</code> inside an isolated <code>ForkJoinPool</code>, <code>Collectors.teeing</code> hot-key ratio, <code>Stream.mapMulti</code> AOF audit, and <code>docs/thong-ke-stream.md</code>.</td></tr>
</tbody></table>

<h3>🚀 Stretch challenges</h3>
<ul>
<li><strong>Zero-allocation primitive telemetry:</strong> rewrite Ticket 3's <code>List&lt;Integer&gt;</code> SLA pipeline using <code>IntStream</code> (<code>Arrays.stream(int[])</code>) and a custom <code>ObjIntConsumer</code> accumulator to avoid boxing 100,000 <code>Integer</code> objects, then note why any timing comparison must use JMH (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">Lesson 12.1</a>) rather than a single <code>System.nanoTime()</code> run.</li>
<li><strong>Design a JDK 24 Stream Gatherer for CTCache spike detection:</strong> using JEP 485 (<code>Gatherers.windowSliding(3)</code>), write down the exact Gatherer pipeline that flags any 3 consecutive 1-minute telemetry buckets where CTCache hit-rate drops below 70%, and explain why you cannot express a sliding window cleanly with standard <code>map</code>/<code>filter</code>/<code>Collector</code> alone on JDK 21.</li>
<li><strong>Expose <code>STATS_ANALYTICS</code> over your Milestone 5 TCP server:</strong> wire <code>CtCacheMoc6</code> behind your Milestone 5 <code>Selector</code> loop (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-4-lab">Lesson 5.4</a>) — carefully offloading the parallel analytics snapshot onto the dedicated <code>ForkJoinPool</code> so you never block the single <code>Selector</code> event-loop thread!</li>
</ul>

<h3>✅ Reference solutions (read only after finishing)</h3>
<p>After running all four tickets locally and checking your predictions, verify your fixes against this summary (full runnable sources live in <code>chay/jvc-6-3-lab/01..04*.java</code>):</p>
<ul>
<li><strong>Ticket 1 fix:</strong> Copy <code>String ma = this.maKho;</code> into a local variable before creating a long-lived lambda so the compiler generates an <code>ACC_STATIC</code> method capturing only <code>String</code> instead of <code>this</code>. Keep <code>() -&gt; cauHinh[0].toLowerCase()</code> when the target reference can be null or mutated later. Replace sneaky-throw hacks with a Java 21 <code>sealed interface KetQuaDoc&lt;T&gt;</code> so batch streams keep running and report every bad row cleanly.</li>
<li><strong>Ticket 2 fix:</strong> Never put business logic, metrics, or audit counters inside <code>Stream.peek()</code> — JDK 9+ legitimately skips <code>peek()</code> when <code>count()</code> can answer from <code>SIZED</code>. Only call <code>takeWhile</code>/<code>dropWhile</code> on <code>ORDERED</code> sources whose order matches your predicate (like <code>TreeSet</code> or a pre-sorted <code>List</code>). For parallel workloads, back streams with random-access arrays or a balanced custom <code>Spliterator</code> rather than <code>LinkedList</code>.</li>
<li><strong>Ticket 3 fix:</strong> Only declare <code>Collector.Characteristics.CONCURRENT</code> when the accumulator container itself is thread-safe (e.g., <code>ConcurrentHashMap</code>) and the collector is also <code>UNORDERED</code>; otherwise let the Stream framework allocate one accumulator per partition and merge via <code>combiner</code>. Never declare <code>IDENTITY_FINISH</code> when accumulator type <code>A</code> differs from result type <code>R</code>. Use <code>Collectors.teeing</code> to compute two aggregates in one pass, and choose <code>Stream.toList()</code> vs <code>Collectors.toUnmodifiableList()</code> vs <code>Collectors.toCollection(ArrayList::new)</code> consciously based on null and mutability needs.</li>
<li><strong>Ticket 4 fix:</strong> Pass a true mathematical identity (<code>0</code> for sum, <code>1</code> for product) and an associative operator to <code>reduce</code>; add offsets outside the reduction (<code>100 + stream.reduce(0, Integer::sum)</code>). Never run blocking I/O in <code>.parallelStream()</code>, and isolate heavy CPU-bound parallel analytics inside a shared, bounded custom <code>ForkJoinPool</code> so unrelated <code>CompletableFuture</code> work on <code>commonPool</code> never stalls.</li>
</ul>

<h3>🛠 Project Milestone 6 — Single-pass Stream Analytics &amp; AOF Audit Engine for CTCache</h3>
<p>This milestone applies all of Chapter 6 to the capstone topic you registered in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-8-bat-dau-tai-day">Lesson 0.8</a>. Up through <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-4-lab">Milestone 5</a>, CTCache can serve TCP clients and persist snapshots + AOF logs to disk — but an operator still cannot ask: <em>"How many bytes is each namespace (<code>user:</code>, <code>session:</code>, <code>order:</code>, <code>rate:</code>) consuming? Which 3 keys are hottest? How many keys are already expired? Are there any corrupted lines in the AOF log?"</em> Today you build CTCache's <strong>Stream Analytics &amp; Audit Engine</strong> cleanly in one traversal, without touching <code>ForkJoinPool.commonPool()</code>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Milestone 14 · Defense</span><span class="lz-v">Defend your full CTCache architecture, benchmark evidence and trade-offs</span></div>
<div class="lz-layer"><span class="lz-k">Milestones 7–13</span><span class="lz-v">JPMS modules &amp; JDK upgrades, concurrency + TTL + virtual threads, JDK patterns, JFR profiling, interview stories</span></div>
<div class="lz-layer"><span class="lz-k">Milestone 6 · Now</span><span class="lz-v">Custom balanced <code>BoChiaKhoCache</code> <code>Spliterator</code>, single-pass custom <code>Collector</code> (namespace bytes + Top-3 hot keys + expired count) verified <code>SEQ == PAR</code> in a dedicated <code>ForkJoinPool(2)</code>, <code>Collectors.teeing</code> hot-ratio &amp; <code>Stream.mapMulti</code> AOF audit</span></div>
<div class="lz-layer"><span class="lz-k">Milestones 4–5</span><span class="lz-v"><code>@Lenh</code> + <code>MethodHandle</code> routing, JDK proxy metrics, NIO <code>Selector</code> TCP server &amp; CRC32 atomic snapshot + AOF</span></div>
<div class="lz-layer"><span class="lz-k">Milestones 0–3</span><span class="lz-v">Repo setup, object memory audit, immutable keys/values, custom hash table &amp; LRU cache</span></div>
</div>

<h4>✅ Required</h4>
<ol>
<li>Implement a custom <code>Spliterator&lt;BanGhiCache&gt;</code> (<code>BoChiaKhoCache</code>) over a frozen snapshot array of cache entries, declaring accurate characteristics (<code>ORDERED | SIZED | SUBSIZED | NONNULL | IMMUTABLE</code>) and O(1) midpoint <code>trySplit()</code> with a sensible minimum split threshold (e.g., 1,024 entries so you do not spawn thousands of tiny fork tasks).</li>
<li>Implement a <strong>single-pass custom <code>Collector&lt;BanGhiCache, ThungThongKe, BaoCaoCache&gt;</code></strong> computing total keys, total payload bytes, expired key count, total hits, per-namespace (prefix before <code>:</code>) statistics, and the Top-3 hottest keys (deterministic tie-breaker by key name).</li>
<li>Prove with an automated check that running the Collector sequentially and in parallel inside a dedicated bounded <code>ForkJoinPool(2)</code> yields <strong>100% identical</strong> reports (<code>bcSeq.equals(bcPar) == true</code>) and never touches <code>ForkJoinPool.commonPool()</code>.</li>
<li>Add a <code>Collectors.teeing</code> query computing the ratio of hot keys (<code>soLuotDoc &gt;= 500</code>) to total keys in one traversal.</li>
<li>Add an AOF/command-log auditor using <code>Stream.mapMulti</code> + a Java 21 <code>sealed interface KetQuaAof permits LenhHopLe, DongAofLoi</code> that skips blank lines without allocating temporary streams and reports all valid vs malformed commands cleanly.</li>
</ol>

<h4>⭐ Stretch (optional)</h4>
<ul><li>Add a <code>DOCS</code> section comparing your single-pass Collector against running 4 separate Stream passes on 500,000 entries (describing allocation/cache locality qualitatively and noting how you will benchmark it properly with JMH in Chapter 12), plus a JDK 24 Gatherer design sketch for rolling latency anomalies.</li></ul>

<h4>🧭 What this milestone means for each topic</h4>
<table><thead><tr><th>Topic</th><th>What your custom Spliterator &amp; Collector compute</th><th>What your mapMulti + sealed audit checks</th></tr></thead><tbody>
<tr><td>CTCache (default)</td><td>Per-namespace key/byte/hit totals, expired count &amp; Top-3 hot keys in one pass on a frozen snapshot</td><td>Validates raw AOF command lines (<code>SET</code>/<code>DEL</code>/<code>INCRBY</code>), skipping blanks and reporting malformed rows</td></tr>
<tr><td>Durable job queue</td><td>Per-queue pending/failed counts, oldest job age &amp; Top-3 retry-heavy jobs in one pass</td><td>Audits WAL event lines into valid transitions vs corrupted JSON/framing rows</td></tr>
<tr><td>Rate limiter</td><td>Per-tenant allowed vs blocked counts, peak burst client &amp; Top-3 throttled API keys</td><td>Parses quota rule config files without aborting on the first typo</td></tr>
<tr><td>Chat server</td><td>Per-room message volume, active users &amp; Top-3 busiest channels in one pass</td><td>Audits exported chat logs for malformed timestamps or oversized payloads</td></tr>
<tr><td>Log analyzer</td><td>Status-code histogram, p99-candidate latency bucket &amp; Top-3 failing endpoints in one pass</td><td>Streams raw access log lines via <code>mapMulti</code> into parsed requests vs syntax-error lines</td></tr>
<tr><td>Self-chosen</td><td>Any multi-metric report computed in one pass with SEQ == PAR proof on a dedicated pool</td><td>Any batch text/log parser separating valid records and structured errors via <code>sealed</code> types</td></tr>
</tbody></table>

<h4>▶️ Milestone 6 Stream analytics architecture</h4>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Frozen Snapshot</span><span class="lz-t"><code>BanGhiCache[]</code></span><span class="lz-d">Immutable array snapshot of cache entries guarantees safe <code>SIZED | SUBSIZED | IMMUTABLE</code> characteristics without concurrent mutation races.</span></div>
<div class="lz-step"><span class="lz-k">2. Balanced Split</span><span class="lz-t"><code>BoChiaKhoCache</code></span><span class="lz-d"><code>trySplit()</code> halves index ranges in O(1) until the 1,024-entry floor, feeding workers cleanly with zero array copying.</span></div>
<div class="lz-step"><span class="lz-k">3. Isolated Pool</span><span class="lz-t"><code>ForkJoinPool(2)</code></span><span class="lz-d">Heavy parallel <code>STATS</code> scans run strictly on dedicated workers, keeping <code>commonPool</code> free for latency-sensitive tasks.</span></div>
<div class="lz-step"><span class="lz-k">4. One-Pass Merge</span><span class="lz-t"><code>Collector</code> + <code>teeing</code></span><span class="lz-d">Each partition fills a private <code>ThungThongKe</code>; <code>combiner</code> merges namespace maps and Top-3 lists into an immutable <code>BaoCaoCache</code>.</span></div>
</div>

<p>Run the complete Milestone 6 reference engine (<code>chay/jvc-6-3-lab/05-ctcache-moc6.java</code>):</p>
<pre><code class="language-java">// Key excerpts from chay/jvc-6-3-lab/05-ctcache-moc6.java
// 1. Custom Collector combining total stats, per-namespace breakdown &amp; Top-3 hot keys
static Collector&lt;BanGhiCache, ThungThongKe, BaoCaoCache&gt; boThuThapBaoCao(long hienTaiMs, int topK) {
    return Collector.of(
            () -&gt; new ThungThongKe(hienTaiMs, topK),
            ThungThongKe::them,
            ThungThongKe::gop,
            ThungThongKe::chot
    );
}

// 2. Execute parallel analytics strictly inside a dedicated ForkJoinPool(2)
try (ForkJoinPool poolPhanTich = new ForkJoinPool(2)) {
    bcPar = poolPhanTich.submit(() -&gt;
            StreamSupport.stream(new BoChiaKhoCache(snapshot, 0, snapshot.length), true)
                    .collect(boThuThapBaoCao(hienTaiMs, 3))
    ).get();
}

// 3. Zero-overhead AOF line audit using Stream.mapMulti (JDK 16) + sealed KetQuaAof
List&lt;KetQuaAof&gt; kiemToan = IntStream.range(0, aofLines.size()).boxed()
        .&lt;KetQuaAof&gt;mapMulti((idx, consumer) -&gt; {
            String raw = aofLines.get(idx).trim();
            if (raw.isEmpty()) return; // skip blank lines without creating Stream.empty()!
            String[] p = raw.split("&#92;&#92;s+", 3);
            // ... emit LenhHopLe or DongAofLoi directly to consumer.accept(...)
        }).toList();</code></pre>
<pre><code class="language-bash">java chay/jvc-6-3-lab/05-ctcache-moc6.java</code></pre>
<div class="out">=== 1. Kiem tra Spliterator BoChiaKhoCache ===
trySplit() 60.000 khoa -&gt; trai=30000, phai=30000, SUBSIZED=true

=== 2. Custom Collector 1 luot: Tuan tu vs Song song (ForkJoinPool rieng) ===
Khop 100% giua SEQ va PAR? true
Worker chay song song    : [ForkJoinPool-1-worker-1, ForkJoinPool-1-worker-2]
Tong quan: khoa=60000, tongByte=16290000, hetHan=6000, tongLuotDoc=18232379
Theo nhom (prefix):
  - order: khoa=15000, byte=4080000, luotDoc=4500000
  - rate: khoa=15000, byte=4095000, luotDoc=4515000
  - session: khoa=15000, byte=4065000, luotDoc=4747379
  - user: khoa=15000, byte=4050000, luotDoc=4470000
Top-3 khoa nong nhat:
  * session:12345 (luotDoc=99420, bytes=437)
  * session:42001 (luotDoc=88150, bytes=301)
  * session:777 (luotDoc=75300, bytes=485)

=== 3. Collectors.teeing: ti le khoa nong (&gt;=500 luot doc) trong 1 luot ===
STATS_HOT_RATIO -&gt; khoaNong=10003 / 60000 (16.67%)

=== 4. Kiem toan nhat ky AOF bang Stream.mapMulti + sealed KetQuaAof ===
Kiem toan AOF (bo dong trong): hopLe=3, biLoi=2
  [OK ] SET user:101 Cường (UTF-8 bytes=8)
  [OK ] INCRBY rate:ip1 5 (UTF-8 bytes=1)
  [ERR] dong 4 "INCRBY rate:ip2 khong_phai_so" -&gt; Buoc tang khong phai so: khong_phai_so
  [ERR] dong 5 "SET thieu_gia_tri" -&gt; Sai cu phap lenh SET
  [OK ] DEL session:99 (UTF-8 bytes=0)</div>

<h4>▶️ Looking ahead to JDK 24: Stream Gatherers (JEP 485) for sliding-window telemetry</h4>
<p>On JDK 21, standard intermediate Stream operations cannot cleanly group consecutive latency samples into overlapping sliding windows without writing a stateful external iterator. Starting in <strong>JDK 24 (JEP 485 — Stream Gatherers, finalized after previews in JDK 22/23)</strong>, CTCache's telemetry stream can detect 3 consecutive high-latency buckets in a single readable pipeline (illustrative JDK 24+ code — requires JDK 24, not executed on our JDK 21 authoring machine):</p>
<pre><code class="language-java">// Illustrative JDK 24+ code (JEP 485 — Stream Gatherers; requires JDK 24, not run here)
// Flag any 3 consecutive 1-minute telemetry snapshots where p99 latency &gt;= 50 ms
List&lt;List&lt;Integer&gt;&gt; canhBaoLienTiep = p99MoiPhut.stream()
        .gather(Gatherers.windowSliding(3))
        .filter(cuaSo -&gt; cuaSo.stream().allMatch(ms -&gt; ms &gt;= 50))
        .toList();</code></pre>

<h4>▶️ Comparing with Node.js: eager Array chains vs lazy Generators vs Java push-based Streams</h4>
<p>Coming from Node.js (see <a href="/courses/nodejs/learn?lessonSlug=nodejs-1-2-ham-closure-this">Node.js 1.2 Closures &amp; this</a> and <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-3-stream">Node.js 3.3 Streams</a>), it is tempting to assume <code>orders.filter(...).map(...).slice(0, 2)</code> behaves like a Java Stream. It does not! JavaScript's <code>Array.prototype.filter</code> and <code>.map</code> are <strong>eager</strong> — each step allocates a brand-new intermediate array and visits every element. To get Java Stream-like laziness in Node.js you need <strong>pull-based Generators</strong> (<code>function*</code>) or modern Iterator Helpers, whereas Java Streams use a <strong>push-based <code>Sink</code> chain</strong> that fuses stages without intermediate collections <em>and</em> adds multi-core splitting via <code>Spliterator</code>:</p>
<pre><code class="language-javascript">// Excerpt from chay/jvc-6-3-lab/06-node-stream-vs-java.js
const kqEager = orders
  .filter((x) =&gt; { eagerFilter++; return x % 2 === 0; })
  .map((x) =&gt; { eagerMap++; return &#96;VS-&#36;{x}&#96;; })
  .slice(0, 2);
// Lazy pull-based Generator stops right after producing 2 results:
function* filterGen(src, pred) { for (const x of src) if (pred(x)) yield x; }
function* mapGen(src, fn)      { for (const x of src) yield fn(x); }</code></pre>
<pre><code class="language-bash">node chay/jvc-6-3-lab/06-node-stream-vs-java.js</code></pre>
<div class="out">JS Array chain (eager) : kq=["VS-102","VS-104"] | filter=10, map=5
JS Generator (lazy)    : kq=["VS-102","VS-104"] | filter=4, map=2</div>

<h4>📄 Deliverable document: <code>docs/thong-ke-stream.md</code></h4>
<p>Commit a concise engineering note in your project repository documenting four items: (1) why your custom <code>Spliterator</code> operates on a frozen immutable snapshot (avoiding the invalid <code>CONCURRENT + SIZED</code> combination); (2) how your single-pass custom <code>Collector</code> guarantees <code>SEQ == PAR</code> (deterministic Top-K tie-breaking + non-<code>CONCURRENT</code> combiner merge); (3) why parallel analytics is isolated on a bounded <code>ForkJoinPool</code> instead of <code>commonPool</code>; and (4) your local terminal output proving <code>SEQ == PAR</code>, worker thread names, <code>Collectors.teeing</code> ratio and <code>Stream.mapMulti</code> AOF audit results.</p>

<div class="callout ok"><p><strong>🎯 Done when (Milestone 6)</strong></p><ul><li><code>BoChiaKhoCache.trySplit()</code> splits a 60,000-entry snapshot cleanly in half (<code>30000 / 30000</code>) with <code>SUBSIZED=true</code>.</li><li>Sequential and parallel custom <code>Collector</code> runs produce 100% identical reports (<code>bcSeq.equals(bcPar) == true</code>), with parallel work running strictly on your dedicated <code>ForkJoinPool</code> worker threads.</li><li><code>Collectors.teeing</code> computes the hot-key ratio in one pass, and <code>Stream.mapMulti</code> + <code>sealed</code> types audit AOF lines cleanly without throwing on malformed input.</li><li><code>docs/thong-ke-stream.md</code> is committed alongside runnable code and verified output.</li></ul></div>

<h4>📤 Submit</h4>
<ul>
<li>Repository link + commit/tag completing Milestone 6 (e.g., <code>milestone-6</code>).</li>
<li>Terminal output proving <code>SEQ == PAR</code>, dedicated worker thread names, <code>teeing</code> report and AOF audit results.</li>
</ul>

<h3>💼 How production teams handle this</h3>
<ul>
<li><strong>Audit long-lived callbacks in PR reviews:</strong> whenever a lambda is registered into a cache, scheduler, event bus, or <code>Cleaner</code> (see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">Lesson 12.4</a>), reviewers check that it does <em>not</em> touch <code>this</code> or any field of a heavy outer bean — extract only the needed primitive/<code>String</code> into a local variable first.</li>
<li><strong>Ban <code>.parallelStream()</code> inside web controllers and Spring services by default:</strong> think like an attacker — if a public search or export endpoint calls <code>.parallelStream()</code> with a slow DB/HTTP call or huge dataset, a handful of concurrent HTTP requests can saturate the single JVM-wide <code>ForkJoinPool.commonPool()</code> and stall unrelated <code>CompletableFuture</code> pipelines across the entire service (application-level DoS). Use explicit bounded executors for I/O and isolated pools for verified CPU-heavy analytics.</li>
<li><strong>Watch out for silent breakage when refactoring to <code>Stream.toList()</code>:</strong> Hibernate/JPA entities often expect mutable collection fields (such as <code>ArrayList</code>) for dirty checking and lazy proxies; blindly replacing <code>.collect(Collectors.toList())</code> with JDK 16's unmodifiable <code>.toList()</code> inside entity setters or legacy sorting code causes runtime <code>UnsupportedOperationException</code> in production.</li>
<li><strong>Prefer plain loops when code gets convoluted:</strong> Streams shine for clear filter/transform/aggregate pipelines and single-pass Collectors; when you need index arithmetic, multiple checked exceptions, or early multi-condition mutation, a clean <code>for</code> loop is easier to debug, produces clearer stack traces (without cryptic <code>lambda$process$3</code> frames), and avoids unnecessary boxing.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Creating a brand-new <code>new ForkJoinPool(2)</code> inside every HTTP request handler.</strong> In our standalone CLI demo <code>05-ctcache-moc6.java</code>, wrapping <code>try (ForkJoinPool poolPhanTich = new ForkJoinPool(2))</code> cleanly shuts down the pool when <code>main</code> finishes. In a long-running web server or CTCache daemon, however, creating and destroying a <code>ForkJoinPool</code> per request wastes OS thread creation overhead and risks thread exhaustion under burst load! Create <strong>one</strong> shared, bounded analytics pool at server startup, reuse it across requests, and shut it down once in your server's graceful shutdown hook (we will manage pool lifecycles thoroughly in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-2-forkjoin-scheduled">Lesson 9.2</a>).</p></div>

<h3>🎤 What interviewers will ask</h3>
<ol>
<li><strong>[Fresher] A junior dev writes <code>list.stream().peek(log::info).count()</code> to log every item and count them, but zero log lines appear in JDK 21. Why?</strong><br/>
<em>Model answer:</em> Since JDK 9, <code>Stream.count()</code> checks whether the pipeline still carries the <code>SIZED</code> characteristic (true for <code>List</code> sources and 1-to-1 stages like <code>map</code>/<code>peek</code>). When exact size is already known from the <code>Spliterator</code>, <code>count()</code> returns it directly without traversing elements, so <code>peek()</code> is skipped entirely — and the Javadoc explicitly warns that <code>peek()</code> is only for debugging, never for side effects.<br/>
<em>"Why" follow-up:</em> Why did adding <code>.filter(x -&gt; true)</code> suddenly make <code>peek()</code> run? (Because <code>filter</code> can drop elements, so the pipeline clears the <code>SIZED</code> bit in <code>StreamOpFlag</code>, forcing <code>count()</code> to actually push every element through the <code>Sink</code> chain.)<br/>
<em>Common mistake:</em> Claiming "<code>peek()</code> is lazy so you forgot a terminal operation" — <code>count()</code> <em>is</em> a terminal operation; the real reason is the <code>SIZED</code> short-circuit optimization.</li>

<li><strong>[1–2 years] A teammate refactors <code>() -&gt; configHolder.get().trim()</code> into <code>configHolder.get()::trim</code> and introduces two subtle bugs. What are they?</strong><br/>
<em>Model answer:</em> A bound method reference evaluates its receiver expression <em>immediately at capture time</em> rather than lazily on each invocation. First, if <code>configHolder.get()</code> is <code>null</code> when the supplier is created, <code>javac</code>'s emitted <code>Objects.requireNonNull</code> throws <code>NullPointerException</code> right away instead of when <code>get()</code> is called. Second, if <code>configHolder</code> is updated later to a new string, the method reference remains permanently bound to the old string snapshot.<br/>
<em>"Why" follow-up:</em> How could you verify that difference without guessing? (Run <code>javap -c -p</code>: the bound method reference evaluates the receiver, runs <code>invokestatic Objects.requireNonNull</code>, and passes <code>(Ljava/lang/String;)</code> to <code>invokedynamic</code>, whereas the lambda passes the holder reference itself.)<br/>
<em>Common mistake:</em> Assuming a method reference is always 100% identical to its corresponding lambda expression.</li>

<li><strong>[1–2 years] Why did a custom <code>Collector</code> marked with <code>Characteristics.CONCURRENT</code> lose 30% of elements under <code>.parallelStream()</code>, and how do you fix it?</strong><br/>
<em>Model answer:</em> Declaring <code>CONCURRENT</code> (together with <code>UNORDERED</code>) tells the Stream framework to allocate only a <em>single</em> shared accumulator container and call <code>accumulator.accept()</code> concurrently from multiple threads without calling <code>combiner</code>. If that accumulator is not thread-safe (like plain counters or <code>ArrayList</code>), unsynchronized updates race and lose data. The fix is usually to <em>remove</em> <code>CONCURRENT</code> so each worker partition fills its own private accumulator and merges lock-free via <code>combiner</code> — or use a genuinely concurrent structure like <code>ConcurrentHashMap</code>.<br/>
<em>"Why" follow-up:</em> When is <code>CONCURRENT</code> actually faster than partition-and-combine? (Only when merging large per-thread containers in <code>combiner</code> is very expensive — such as merging huge maps in <code>groupingByConcurrent</code> — and thread contention on the concurrent container is low.)<br/>
<em>Common mistake:</em> Thinking <code>Characteristics.CONCURRENT</code> makes the Stream framework automatically wrap your accumulator in <code>synchronized</code>.</li>

<li><strong>[3–4 years] In production, a service has 8 CPU cores. Whenever an admin runs a heavy report using <code>.parallelStream()</code>, unrelated checkout endpoints using <code>CompletableFuture.supplyAsync()</code> spike from 5 ms to 2,000 ms. Diagnose the root cause and propose an architecture fix.</strong><br/>
<em>Model answer:</em> Both <code>.parallelStream()</code> and the 1-arg <code>CompletableFuture.supplyAsync(Supplier)</code> share the single JVM-wide <code>ForkJoinPool.commonPool()</code> (sized to <code>availableProcessors() - 1 = 7</code> workers by default). When the report saturates all 7 threads — especially if it performs any blocking I/O or long unyielding work — checkout futures queue behind it and starve. Fix: (1) pass an explicit, dedicated <code>Executor</code> to checkout <code>CompletableFuture.supplyAsync(task, checkoutExecutor)</code>; (2) remove blocking I/O from parallel streams completely (use an I/O executor or JDK 21 Virtual Threads); and (3) if the report is genuinely CPU-bound, isolate it inside a shared bounded <code>ForkJoinPool</code> (e.g., 2–3 workers) so admin reports can never starve customer traffic.<br/>
<em>"Why" follow-up:</em> Why does submitting a parallel stream inside a custom <code>ForkJoinPool</code> actually use that pool's threads instead of <code>commonPool</code>? (Inside the JDK, <code>ForkJoinTask.fork()</code> checks if the calling thread is a <code>ForkJoinWorkerThread</code> and submits subtasks to that worker's owning pool — note this is a well-known implementation detail, not a formal Java spec guarantee, and you must never create a new pool per request.)<br/>
<em>Common mistake:</em> Raising <code>-Djava.util.concurrent.ForkJoinPool.common.parallelism=64</code> — that just masks the isolation bug while adding heavy context-switching overhead for CPU tasks.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run all five Java programs and the Node.js script in <code>chay/jvc-6-3-lab/</code> on JDK 21 (<code>01-phieu1-lambda-ro-ri.java</code> through <code>05-ctcache-moc6.java</code> and <code>06-node-stream-vs-java.js</code>), plus compile Ticket 1 and inspect <code>javap -c -p -v</code>.</li>
<li>In <code>02-phieu2-pipeline-spliterator.java</code>, change <code>TreeSet</code> to <code>new TreeSet&lt;&gt;(Comparator.reverseOrder())</code> and run <code>.stream().sorted().toList()</code> — observe how many times <code>compareTo</code> runs now and explain why <code>SORTED</code> with a custom comparator cannot skip natural-order <code>sorted()</code>.</li>
<li>In <code>05-ctcache-moc6.java</code>, add a fifth namespace prefix <code>"otp"</code> (or change <code>topK</code> from <code>3</code> to <code>5</code>) and verify that <code>bcSeq.equals(bcPar)</code> stays <code>true</code>.</li>
<li>Write your Milestone 6 engineering note in <code>docs/thong-ke-stream.md</code> and test your readiness with <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-4-quiz">Chapter 6 Quiz</a> before moving to <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-1-tung-phien-ban">Chapter 7</a>.</li>
</ol>
<p><strong>Done when:</strong> Every ticket demo passes cleanly on your machine, <code>javap</code> confirms <code>ACC_STATIC</code> on <code>lambda$taoCallbackSach$1</code> and <code>Objects.requireNonNull</code> on the bound method reference, <code>05-ctcache-moc6.java</code> reports <code>Khop 100% giua SEQ va PAR? true</code> with worker names strictly in <code>ForkJoinPool-1-worker-*</code>, and <code>docs/thong-ke-stream.md</code> is complete.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">invokedynamic &amp; LambdaMetafactory</span><span class="v">The JVM bytecode instruction and JDK bootstrap factory that link lambdas at first execution into lightweight hidden classes instead of generating static inner <code>.class</code> files.</span></div>
<div class="kv"><span class="k">this-capture leak</span><span class="v">A memory leak where a long-lived lambda reads an instance field (<code>this.field</code>), silently capturing the entire enclosing object and keeping its heavy buffers alive.</span></div>
<div class="kv"><span class="k">Bound method reference</span><span class="v">A reference like <code>obj::method</code> whose receiver expression is evaluated immediately at capture time (with <code>Objects.requireNonNull</code>) rather than on each invocation.</span></div>
<div class="kv"><span class="k">Spliterator characteristics</span><span class="v">Bitmask flags (<code>ORDERED</code>, <code>SIZED</code>, <code>SUBSIZED</code>, <code>SORTED</code>, <code>IMMUTABLE</code>, <code>CONCURRENT</code>, etc.) that tell the Stream engine which optimizations and splits are legal.</span></div>
<div class="kv"><span class="k">Collector.Characteristics</span><span class="v">Metadata flags (<code>CONCURRENT</code>, <code>UNORDERED</code>, <code>IDENTITY_FINISH</code>) controlling whether parallel collection shares one container or skips the finisher step.</span></div>
<div class="kv"><span class="k">Collectors.teeing (JDK 12)</span><span class="v">A composite Collector backed by <code>PairBox</code> that feeds every element to two downstream collectors in a single pass and merges their results.</span></div>
<div class="kv"><span class="k">ForkJoinPool.commonPool()</span><span class="v">The single JVM-wide work-stealing thread pool shared by <code>.parallelStream()</code> and default <code>CompletableFuture.*Async()</code> calls.</span></div>
<div class="kv"><span class="k">Stream.mapMulti &amp; Gatherers</span><span class="v"><code>mapMulti</code> (JDK 16) pushes 0-to-N items directly into a consumer without nested streams; Stream Gatherers (JEP 485, JDK 24) enable custom stateful intermediate operations like sliding windows.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Lambdas that touch <code>this</code> capture the entire enclosing object; extract local variables before registering long-lived callbacks, beware eager evaluation on bound method references, and replace sneaky-throw hacks with <code>sealed</code> result types.</li>
<li>Stream optimizations depend strictly on <code>Spliterator</code> and <code>StreamOpFlag</code> bits: <code>SIZED</code> lets <code>count()</code> skip <code>peek()</code>, missing <code>ORDERED</code> breaks <code>takeWhile</code> on <code>HashSet</code>, and <code>trySplit()</code> balance determines whether parallel streams scale.</li>
<li>Never attach <code>CONCURRENT</code> to a non-thread-safe custom <code>Collector</code> or <code>IDENTITY_FINISH</code> when <code>A != R</code>; use combiner-based merging for lock-free <code>SEQ == PAR</code> accuracy and <code>Collectors.teeing</code> for two-metric single-pass reports.</li>
<li>Parallel <code>reduce</code> demands a true identity and an associative operator, and blocking I/O must never touch <code>.parallelStream()</code> or starve <code>ForkJoinPool.commonPool()</code>.</li>
<li>In Milestone 6, CTCache gains a balanced custom <code>Spliterator</code>, a single-pass custom <code>Collector</code> isolated on a dedicated <code>ForkJoinPool</code>, and safe <code>Stream.mapMulti</code> AOF auditing — ready for <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-4-quiz">Chapter 6 Quiz</a> and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-1-tung-phien-ban">Chapter 7</a>.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/LambdaMetafactory.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — LambdaMetafactory</span><span class="lc-sub">Official specification of lambda linkage, capture semantics, and why lambda object identity is unpredictable.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html" target="_blank" rel="noopener">
  <span class="lc-ico">🌊</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.util.stream</span><span class="lc-sub">Contract for non-interference, statelessness, associativity, ordering, and parallel execution rules.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Spliterator.html" target="_blank" rel="noopener">
  <span class="lc-ico">✂️</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.util.Spliterator</span><span class="lc-sub">Exact definitions of all eight characteristic flags, late-binding rules, and <code>trySplit()</code> invariants.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collector.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.util.stream.Collector</span><span class="lc-sub">Identity, associativity and <code>Characteristics</code> (<code>CONCURRENT</code>, <code>UNORDERED</code>, <code>IDENTITY_FINISH</code>) contracts.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/485" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">OpenJDK JEP 485 — Stream Gatherers (JDK 24)</span><span class="lc-sub">How custom intermediate Stream operations work in JDK 24, including <code>windowSliding</code>, <code>windowFixed</code> and <code>fold</code>.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.3 · Lab 6 &amp; Mốc dự án 6</span>
<h2>Bốn phiếu sự cố về rò rỉ lambda, pipeline Stream, Collector tự viết và nghẽn commonPool — rồi bạn dựng động cơ thống kê Stream một lượt duyệt cho CTCache</h2>
<p class="lead">Biết lambda biên dịch thành <code>invokedynamic</code> (lệnh gọi động của JVM) hay Stream bọc chuỗi <code>Sink</code> (bộ nhận đẩy dữ liệu) mới là một nửa tay nghề; tự tay bắt lỗi rò rỉ bộ đệm 4 MB do bắt <code>this</code>, thấy tận mắt <code>peek()</code> chạy 0 lần, tái hiện <code>Collector</code> gắn nhầm cờ <code>CONCURRENT</code> làm mất hàng chục nghìn bản ghi, và đo độ trễ nghẽn <code>ForkJoinPool.commonPool()</code> (bể luồng dùng chung của JVM) trên JDK 21 thật mới là năng lực của kỹ sư Java backend mức 3–4 năm. Trong bài lab này, bạn phân xử bốn phiếu sự cố kiểu đi làm, sau đó hoàn thiện <strong>Mốc dự án 6 của CTCache</strong>: <code>Spliterator</code> (bộ duyệt có thể tách đôi) tự viết cân bằng tải, <code>Collector</code> (bộ thu thập) một lượt duyệt khớp tuyệt đối giữa tuần tự và song song trên bể luồng cách ly, cùng bộ kiểm toán nhật ký AOF (Append-Only File — tệp chỉ ghi thêm vào cuối) bằng <code>Stream.mapMulti</code>.</p>

<div class="callout ok"><p>↪ Đã học ở các bài trước trên web: functional interface (giao diện hàm) và cú pháp lambda / <code>effectively final</code> (tương đương hằng số) ở <a href="/courses/spring-boot/learn?lessonSlug=sb-1-3-generics-lambda">Spring Boot 1.3</a> và <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs1-on">PRO192 CS.1</a>; Stream API thường dùng (<code>filter</code>, <code>map</code>, <code>groupingBy</code>, <code>toMap</code>) và <code>Optional</code> ở <a href="/courses/spring-boot/learn?lessonSlug=sb-2-1-stream-api">Spring Boot 2.1</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-2-2-optional">Spring Boot 2.2</a> và <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs2-on">PRO192 CS.2</a>; cùng nền tảng phỏng vấn Java/OOP ở <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">Phỏng vấn 4.5</a>. Bài lab này tổng hợp trọn vẹn <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-1-lambda-ben-trong">Bài 6.1</a> và <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">Bài 6.2</a> vào xử lý sự cố thực chiến và Mốc dự án 6 của CTCache.</p></div>

<h3>🎯 Bối cảnh: đội VietShip Telemetry, tuần thứ tư đi thực tập</h3>
<p>Bạn đang ở tuần thứ tư kỳ thực tập Java backend (OJT) tại đội <strong>VietShip Telemetry</strong> — dịch vụ tiếp nhận lô vận đơn, đo chỉ số SLA (Service Level Agreement — cam kết thời gian giao hàng) và dựng bảng thống kê vận hành trên dịch vụ JDK 21 chạy trong Docker trên VPS. Hãy liên tưởng tới một kho phân loại bưu kiện tự động: mỗi lambda là một thẻ mã vạch gắn nhanh lệnh xử lý (<code>invokedynamic</code>), đường ống Stream (pipeline — dây chuyền xử lý) là băng chuyền gắn các máy quét quang học (các tầng <code>Sink</code>), <code>Spliterator</code> là bộ chia pallet sang nhiều làn song song, <code>Collector</code> là trạm đóng biên bản tổng kết cuối băng chuyền, còn <code>ForkJoinPool.commonPool()</code> là đội xe nâng dùng chung của cả nhà kho. Chỉ cần một thẻ mã vạch vô tình móc dây xích vào cả container 4 tấn (<code>this</code>), hoặc một làn hàng chiếm sạch toàn bộ xe nâng để đứng chờ ngoài cổng, cả nhà kho sẽ tắc nghẽn ngay lập tức.</p>
<p>Sáng thứ Ba có bốn phiếu sự cố từ staging và production rơi vào hàng đợi của bạn. Anh tech lead yêu cầu bạn tái hiện từng phiếu trên máy bằng chương trình tệp đơn JDK 21 (<code>java Ten.java</code>), chứng minh tận gốc bằng <code>javap -c -p</code> và mã nguồn OpenJDK 21, rồi sửa sạch từng lỗi — trước khi nâng cấp dự án xuyên suốt <strong>CTCache</strong> của bạn lên Mốc 6.</p>

<h3>✅ Yêu cầu bắt buộc (phần Lab)</h3>
<ol>
<li>Tái hiện và sửa đủ cả bốn phiếu sự cố trong <code>chay/jvc-6-3-lab/</code>: <code>01-phieu1-lambda-ro-ri.java</code>, <code>02-phieu2-pipeline-spliterator.java</code>, <code>03-phieu3-collector-va-tolist.java</code> và <code>04-phieu4-parallel-commonpool.java</code>.</li>
<li>Với mỗi phiếu, viết ra giấy <strong>dự đoán trước khi chạy</strong>, sau đó chạy thật trên JDK 21 và đối chiếu dự đoán với output thực tế của JVM.</li>
<li>Biên dịch Phiếu 1 bằng <code>javac</code> và soi <code>javap -c -p -v</code> để chứng minh khác biệt bytecode giữa hàm tổng hợp kiểu instance bắt <code>this</code> (<code>lambda$taoCallbackLoi$0</code>) với hàm <code>static</code> sạch (<code>lambda$taoCallbackSach$1</code>), cũng như lệnh <code>Objects.requireNonNull</code> + <code>aaload</code> sinh ra cho bound method reference (tham chiếu phương thức gắn sẵn đối tượng).</li>
<li>Tái hiện cả race condition (tranh chấp đa luồng) mất dữ liệu thật do gắn sai cờ <code>CONCURRENT</code> lẫn độ trễ nghẽn <code>commonPool</code> thật, rồi chứng minh bản sửa cho kết quả đúng tuyệt đối và được cách ly hoàn toàn.</li>
<li>Hoàn thành <strong>Mốc dự án 6</strong> của CTCache (hoặc đề tài bạn đã đăng ký ở Mục 0) gồm <code>Spliterator</code> tự viết, <code>Collector</code> một lượt duyệt, thống kê song song cách ly và kiểm toán AOF bằng <code>Stream.mapMulti</code>, ghi tài liệu tại <code>docs/thong-ke-stream.md</code>.</li>
</ol>

<h3>🧭 Quy trình đoán–chạy–chứng minh, và bản đồ bốn phiếu sự cố</h3>
<p>Lỗi liên quan tới lambda và Stream rất dễ đánh lừa mắt khi review code vì trông cực kỳ gọn và "hiện đại", cho tới khi RAM phình dần hoặc báo cáo song song lệch số. Hãy bám đúng vòng bằng chứng bốn bước:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đoán trên giấy</span><span class="lz-d">Trước khi bấm chạy, ghi rõ bạn đoán GC có dọn được mảng 4 MB không, <code>peek()</code> chạy mấy lần, <code>HashSet.takeWhile</code> trả gì, và kết quả tuần tự với song song có khớp không.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chạy trên JDK 21</span><span class="lz-d">Gõ <code>java Ten.java</code> trên JDK 21 để lấy output thật (kể cả lỗi race và thời gian chờ trên chính máy bạn).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chứng minh trong JVM/JDK</span><span class="lz-d">Soi bytecode bằng <code>javap -c -p -v</code> và đối chiếu mã nguồn OpenJDK 21 (<code>Collectors.java</code>, <code>Spliterator.java</code>) để không học thuộc vẹt.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Áp vào Mốc 6 CTCache</span><span class="lz-d">Biến toàn bộ quy tắc vừa kiểm chứng thành động cơ thống kê Stream và kiểm toán AOF chạy thật cho CTCache.</span></div>
</div>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Phiếu 1 — Rò rỉ <code>this</code> trong lambda, bẫy bound method ref &amp; sneaky throw (6.1)</div><div class="lz-nsub">Bộ đệm 4 MB bị ghim cứng vì lambda đọc <code>this.maKho</code>, lỗi NPE sớm do <code>Objects.requireNonNull</code> và chụp cứng đối tượng cũ ở <code>cauHinh[0]::toLowerCase</code>, cùng sneaky throw (ném lén ngoại lệ checked) lọt qua <code>catch (RuntimeException)</code> so với kiểu kết quả <code>sealed interface</code> của Java 21.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Phiếu 2 — <code>peek()</code> biến mất, <code>takeWhile</code> sai trên tập không thứ tự &amp; <code>trySplit()</code> lệch (6.2)</div><div class="lz-nsub">Tối ưu cờ <code>SIZED</code> từ JDK 9+ bỏ qua hẳn <code>peek()</code> khi gọi <code>count()</code>, <code>HashSet.takeWhile()</code> trả rỗng <code>[]</code> đối lập với <code>TreeSet</code> bỏ qua luôn bước <code>sorted()</code>, và so sánh độ cân bằng tách đôi của <code>ArrayList</code>, <code>LinkedList</code> và <code>Spliterator</code> tự viết.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Phiếu 3 — <code>Collector</code> tự viết sai cờ, <code>teeing</code> &amp; bẫy <code>toList()</code> (6.2)</div><div class="lz-nsub">Mất dữ liệu do gắn <code>CONCURRENT</code> cho thùng tích luỹ không an toàn luồng, nổ <code>ClassCastException</code> do gắn nhầm <code>IDENTITY_FINISH</code>, <code>Collectors.teeing</code> tính hai chỉ số trong một lượt, và khác biệt <code>null</code>/khả năng sửa giữa <code>Stream.toList()</code>, <code>Collectors.toUnmodifiableList()</code> với <code>Collectors.toCollection(ArrayList::new)</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Phiếu 4 — <code>reduce</code> không kết hợp, sai phần tử trung hoà &amp; nghẽn <code>commonPool</code> (6.2)</div><div class="lz-nsub">Lệch âm thầm giữa tuần tự và song song ở <code>reduce(0, a-b)</code> và <code>reduce(100, sum)</code>, <code>parallelStream</code> chặn I/O làm một <code>CompletableFuture</code> khẩn phải chờ hơn 200 ms, và cách ly việc nặng CPU trong <code>ForkJoinPool(2)</code> riêng.</div></div></div>
</div>

<h3>▶️ Phiếu 1 — "Bộ đệm 4 MB không bao giờ được GC dọn, đổi sang method reference nổ lỗi sớm, và ngoại lệ checked lọt qua cơ chế rollback"</h3>
<p><strong>Triệu chứng ops &amp; QA báo về:</strong> Sau mỗi lô vận đơn xử lý xong, RAM trên heap vẫn tăng thêm đúng 4 MB cho mỗi callback (hàm gọi lại) đăng ký dù callback chỉ in đúng 9 ký tự mã kho! Tệ hơn, một lần bấm gợi ý IDE "Replace lambda with method reference" làm chương trình nổ <code>NullPointerException</code> ngay trước khi gọi callback và đóng băng cấu hình ở giá trị cũ <code>"v1-cu"</code>. Cuối cùng, một hàm tiện ích dùng thủ thuật sneaky throw để né lỗi biên dịch đã khiến <code>IOException</code> lọt thẳng qua nhánh <code>catch (RuntimeException)</code>. Hãy tưởng tượng bạn buộc một tờ giấy nhớ nhỏ bằng sợi dây xích vào cả container 4 tấn (<code>this</code>) rồi treo tờ giấy nhớ lên bảng văn phòng: chừng nào tờ giấy còn treo đó, xe nâng GC không đời nào kéo được container đi.</p>
<pre><code class="language-java">// Trich doan chinh tu chay/jvc-6-3-lab/01-phieu1-lambda-ro-ri.java
static class BoDemLoHang {
    final String maKho;
    final byte[] boDem = new byte[4 * 1024 * 1024]; // 4 MB

    // LOI: doc this.maKho buoc lambda bat tron 'this' (ghim luon mang 4 MB!)
    Supplier&lt;String&gt; taoCallbackLoi() {
        return () -&gt; "Kho=" + this.maKho;
    }

    // SUA: chep field ra bien cuc bo truoc -&gt; lambda chi bat String
    Supplier&lt;String&gt; taoCallbackSach() {
        String ma = this.maKho;
        return () -&gt; "Kho=" + ma;
    }
}

// 1c: Kieu ket qua sealed thay cho sneaky throw de stream khong vo giua chung
sealed interface KetQuaDoc&lt;T&gt; permits ThanhCong, ThatBai {}
record ThanhCong&lt;T&gt;(T giaTri) implements KetQuaDoc&lt;T&gt; {}
record ThatBai&lt;T&gt;(String dongGoc, String lyDo) implements KetQuaDoc&lt;T&gt; {}</code></pre>
<pre><code class="language-bash">java chay/jvc-6-3-lab/01-phieu1-lambda-ro-ri.java</code></pre>
<div class="out">=== 1a. Lambda khong bat bien vs bat 'this' (ro ri 4 MB) ===
2 call site khong bat bien: sameClass=false, fields=[] (khong bat bien)
Cung call site khong bat bien (2 vong): sameObject(==)=true
[LOI]  callback=Kho=KHO-SG-04 | fields=[BoDemLoHang arg$1] | BoDem 4MB bi GC don? false
[SUA]  callback=Kho=KHO-HN-02 | fields=[String arg$1] | BoDem 4MB bi GC don? true

=== 1b. Bay bound method reference (NPE som + chup cung tham chieu cu) ===
chuoiNull::length nem NPE NGAY LUC TAO: NullPointerException
() -&gt; chuoiNull.length() tao xong OK; chi nem NPE khi goi get():
  -&gt; khi goi get(): NullPointerException
Sau khi doi cauHinh[0] sang V2-MOI:
  cauHinh[0]::toLowerCase -&gt; v1-cu (giu cung doi tuong cu!)
  () -&gt; cauHinh[0].toLowerCase() -&gt; v2-moi (doc tham chieu moi)

=== 1c. Checked exception: bay sneaky throw vs sealed KetQuaDoc&lt;T&gt; ===
Sneaky throw LOT QUA catch(RuntimeException)! Thuc te la: IOException: Cuoc phi khong phai so: KHONG_HOP_LE
Xu ly lo bang sealed KetQuaDoc: hopLe=2, loi=2
  [OK ] DonVanChuyen[ma=VD01, cuocPhi=12500]
  [ERR] "VD02,KHONG_HOP_LE" -&gt; Cuoc phi khong phai so: KHONG_HOP_LE
  [ERR] "VD03,-50" -&gt; Cuoc phi phai duong: -50
  [OK ] DonVanChuyen[ma=VD04, cuocPhi=8900]</div>
<p>Nhìn dòng 4 và dòng 5: chỉ thêm đúng một dòng tách biến cục bộ (<code>String ma = this.maKho;</code>), trường sinh tự động của lớp ẩn lambda đã đổi từ <code>[BoDemLoHang arg$1]</code> sang <code>[String arg$1]</code>, giúp GC thu hồi trọn vẹn bộ đệm 4 MB ngay lập tức! Ở mục 1a dòng 2–3, cùng một điểm gọi (call site) của lambda không bắt biến tái sử dụng chung một thực thể (<code>sameObject(==)=true</code>), nhưng bạn vẫn không bao giờ được viết <code>==</code> hay <code>synchronized(lambda)</code> vì đặc tả <code>LambdaMetafactory</code> nêu rõ danh tính đối tượng lambda là không đảm bảo.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đừng bấm "Replace lambda with method reference" mù quáng khi đối tượng nhận là một biểu thức, và đừng bao giờ dùng sneaky throw né kiểm tra ngoại lệ.</strong> Đổi <code>() -&gt; cauHinh[0].toLowerCase()</code> thành <code>cauHinh[0]::toLowerCase</code> làm thay đổi hẳn ngữ nghĩa lúc chạy theo hai cách: biểu thức nhận bị định giá <em>ngay thời điểm tạo tham chiếu</em> (nổ NPE sớm nếu đang <code>null</code>, và chụp cứng đối tượng cũ nếu ô mảng bị gán lại sau đó). Còn sneaky throw lén ném <code>IOException</code> ra khỏi lambda sẽ đi xuyên qua <code>catch (RuntimeException)</code> — mà mặc định <code>@Transactional</code> của Spring chỉ rollback (hoàn tác giao dịch) khi gặp <code>RuntimeException</code> hoặc <code>Error</code>, dẫn tới dữ liệu hỏng vẫn bị commit xuống cơ sở dữ liệu!</p></div>

<h3>▶️ Phiếu 2 — "Biến đếm kiểm toán trong peek() đứng yên ở 0, HashSet.takeWhile() trả rỗng, và LinkedList chia tải lệch hẳn"</h3>
<p><strong>Triệu chứng QA báo về:</strong> Một bạn gắn bộ đếm kiểm toán bên trong <code>.peek(...)</code> trước lệnh <code>.count()</code> nhưng kết quả đếm kiểm toán bằng <code>0</code> dù <code>count()</code> trả về <code>5</code>. Một bạn khác chạy <code>.takeWhile(x -&gt; x &lt; 40)</code> trên một <code>HashSet</code> chứa <code>5, 10, 15, 20, 25, 30, 40, 50, 60, 105</code> — kỳ vọng lấy ra 6 số nhỏ hơn <code>40</code> — nhưng lại nhận về <strong>danh sách rỗng <code>[]</code></strong> vì thứ tự duyệt theo bucket (ngăn băm) đưa ra phần tử <code>50</code> đầu tiên nên <code>takeWhile</code> dừng ngay lập tức (và theo Javadoc của <code>Stream.takeWhile</code>, <code>[]</code> cũng chỉ là một kết quả có thể xảy ra: với stream không có cờ <code>ORDERED</code>, <code>takeWhile</code> được phép trả về bất kỳ tập con nào của các phần tử thoả điều kiện)! Cuối cùng, tác vụ song song trên 400.000 vận đơn lưu trong <code>LinkedList</code> gần như không tăng tốc trên máy nhiều lõi. Hãy liên tưởng tới nhân viên kiểm kho: nếu thùng hàng đã dán tem niêm phong chính thức "bên trong có đúng 5 kiện" (cờ <code>SIZED</code>) mà bạn chỉ hỏi tổng số kiện, nhân viên đọc thẳng con tem chứ không mở thùng — vì vậy máy quét <code>peek()</code> bên trong không chạm vào bất kỳ kiện hàng nào.</p>
<pre><code class="language-java">// Trich doan chinh tu chay/jvc-6-3-lab/02-phieu2-pipeline-spliterator.java
// 2a: peek() bi bo qua khi nguon va map() deu giu nguyen co SIZED
long c1 = maDon.stream().peek(x -&gt; dem1.incrementAndGet()).count();
long c2 = maDon.stream().map(String::toLowerCase).peek(x -&gt; dem2.incrementAndGet()).count();
long c3 = maDon.stream().filter(s -&gt; !s.isEmpty()).peek(x -&gt; dem3.incrementAndGet()).count();

// 2b: HashSet thieu co ORDERED -&gt; takeWhile dung ngay khi bucket dau co so &gt;= 40!
List&lt;Integer&gt; mau = List.of(10, 20, 30, 40, 50, 60, 105, 5, 15, 25);
Set&lt;Integer&gt; hashSet = new HashSet&lt;&gt;(mau);
NavigableSet&lt;Integer&gt; treeSet = new TreeSet&lt;&gt;(mau);

// 2c: Spliterator tu viet tach doi can bang O(1) tai diem giua
@Override
public Spliterator&lt;Integer&gt; trySplit() {
    int conLai = gioiHan - viTri;
    if (conLai &lt; 2) return null;
    int giua = viTri + (conLai &gt;&gt;&gt; 1);
    int dau = viTri;
    viTri = giua;
    return new BoChiaLoHang(mang, dau, giua);
}</code></pre>
<pre><code class="language-bash">java chay/jvc-6-3-lab/02-phieu2-pipeline-spliterator.java</code></pre>
<div class="out">=== 2a. Bay peek() bien mat khi count() gap nguon SIZED ===
list.stream().peek().count()            -&gt; count=5, peekChay=0
list.stream().map().peek().count()      -&gt; count=5, peekChay=0
list.stream().filter().peek().count()   -&gt; count=5, peekChay=5

=== 2b. takeWhile tren HashSet (mat ORDERED) vs TreeSet + toi uu SORTED ===
Co HashSet : DISTINCT | SIZED
Co TreeSet : ORDERED | DISTINCT | SORTED | SIZED
HashSet duyet that      : [50, 20, 5, 40, 105, 25, 10, 60, 30, 15]
HashSet.takeWhile(&lt;40)  : []
TreeSet.takeWhile(&lt;40)  : [5, 10, 15, 20, 25, 30]
TreeSet(natural).stream().sorted() goi compareTo : 0 lan (bo qua sap xep!)
ArrayList.stream().sorted() goi compareTo        : 199 lan

=== 2c. Can bang trySplit() tren 400.000 ban ghi ===
ArrayList    co=[ORDERED | SIZED | SUBSIZED] | split: 200000 / 200000
LinkedList   co=[ORDERED | SIZED | SUBSIZED] | split: 1024 / 398976
BoChiaLoHang co=[ORDERED | SIZED | NONNULL | IMMUTABLE | SUBSIZED] | split: 200000 / 200000</div>
<p>Hãy đọc kỹ ba sự thật JDK 21 vừa tự tay kiểm chứng: (1) Vì <code>List.of</code> có cờ <code>SIZED</code> và <code>map()</code> là ánh xạ 1-đối-1 (bảo toàn <code>SIZED</code>), từ JDK 9+ lệnh <code>count()</code> đọc thẳng kích thước từ spliterator nên <code>peek()</code> chạy <strong>0 lần</strong>; chỉ khi có <code>filter()</code> xoá cờ <code>SIZED</code> thì đường ống mới buộc phải duyệt từng phần tử. (2) Ở 2b, <code>HashSet</code> thiếu cờ <code>ORDERED</code> và duyệt 10 phần tử <code>5, 10, 15, 20, 25, 30, 40, 50, 60, 105</code> theo thứ tự ngăn băm bắt đầu bằng số <code>50</code>, nên <code>takeWhile(x -&gt; x &lt; 40)</code> ngắt ngay lập tức và trả <code>[]</code> — và cần nhớ <code>[]</code> chỉ là một kết quả có thể xảy ra, vì Javadoc quy định với stream không có <code>ORDERED</code> (khi có phần tử thoả và có phần tử không thoả điều kiện), <code>takeWhile</code> không tất định và có thể trả về bất kỳ tập con nào của các phần tử thoả mãn (kể cả tập rỗng). Ngược lại, <code>TreeSet</code> có <code>ORDERED | SORTED</code> nên vừa trả đúng <code>[5, 10, 15, 20, 25, 30]</code> vừa khiến <code>treeSet.stream().sorted()</code> gọi <code>compareTo</code> đúng <strong>0 lần</strong> (bỏ qua hoàn toàn rào chắn sắp xếp!). (3) Ở 2c, lưu ý <code>LinkedList</code> thực tế vẫn báo <code>ORDERED | SIZED | SUBSIZED</code>, nhưng lần <code>trySplit()</code> đầu tiên chỉ chép ra một lô nhỏ <strong>1.024 phần tử</strong> vào mảng tạm và để lại <strong>398.976 phần tử</strong> phía sau — lệch tải nghiêm trọng so với cú tách O(1) <code>200.000 / 200.000</code> của <code>ArrayList</code> và <code>BoChiaLoHang</code> tự viết!</p>

<h3>▶️ Phiếu 3 — "Collector tự viết mất 35% dữ liệu SLA khi chạy song song, IDENTITY_FINISH nổ ép kiểu, và .toList() làm gãy hàm sắp xếp cũ"</h3>
<p><strong>Triệu chứng đội dữ liệu &amp; backend báo về:</strong> Một <code>Collector</code> tự viết tổng hợp 100.000 mẫu độ trễ giao hàng tự dưng mất hàng chục nghìn bản ghi khi chuyển sang <code>.parallelStream()</code> sau khi có người thêm cờ <code>Characteristics.CONCURRENT</code> với hy vọng "chạy nhanh hơn". Khi một đồng đội khác thêm cờ <code>Characteristics.IDENTITY_FINISH</code> dù thùng tích luỹ <code>ThungSla</code> khác kiểu với kết quả <code>BaoCaoSla</code>, luồng nổ ngay <code>ClassCastException</code>. Cuối cùng, một đợt refactor đổi <code>.collect(Collectors.toList())</code> sang <code>.toList()</code> (JDK 16) làm gãy đoạn code cũ vốn gọi <code>list.add(...)</code>, đồng thời gây nhầm lẫn về cách xử lý phần tử <code>null</code>. Liên tưởng đời thường: gắn cờ <code>CONCURRENT</code> mà không đồng bộ giống như bảo mười kế toán cùng ghi đè lên <em>một tờ sổ duy nhất</em> cùng lúc không xếp hàng — con số đè lên nhau và bốc hơi; trong khi để mỗi người ghi một tờ nháp riêng rồi cộng gộp ở cuối (<code>combiner</code>) vừa không cần khoá vừa chuẩn từng đồng.</p>
<pre><code class="language-java">// Trich doan chinh tu chay/jvc-6-3-lab/03-phieu3-collector-va-tolist.java
// LOI 1: gan CONCURRENT cho ThungSla khong an toan da luong -&gt; mat du lieu khi parallel!
Collector&lt;Integer, ThungSla, BaoCaoSla&gt; colLoiConcurrent = Collector.of(
        ThungSla::new, ThungSla::them, ThungSla::gop, ThungSla::chot,
        Collector.Characteristics.CONCURRENT, Collector.Characteristics.UNORDERED);

// SUA: bo CONCURRENT va IDENTITY_FINISH -&gt; moi phan vung 1 ThungSla rieng roi gop qua combiner
Collector&lt;Integer, ThungSla, BaoCaoSla&gt; colChuan = Collector.of(
        ThungSla::new, ThungSla::them, ThungSla::gop, ThungSla::chot);

// 3b: Tinh ti le dat SLA trong 1 luot duyet bang Collectors.teeing (JDK 12)
String baoCaoTeeing = doTre.stream().collect(Collectors.teeing(
        Collectors.filtering(ms -&gt; ms &lt;= 120, Collectors.counting()),
        Collectors.counting(),
        (dungHan, tong) -&gt; String.format(Locale.US, "dungHan=%d / %d (%.2f%%)",
                dungHan, tong, (dungHan * 100.0) / tong)));</code></pre>
<pre><code class="language-bash">java chay/jvc-6-3-lab/03-phieu3-collector-va-tolist.java</code></pre>
<div class="out">=== 3a. Custom Collector: 2 loi co Characteristics vs ban sua chuan ===
[LOI CONCURRENT] parallel thu duoc tongDon=64081 / 100000 (mat 35919 mau!)
[LOI IDENTITY_FINISH] nem ClassCastException: class Phieu3CollectorVaToList$ThungSla cannot be cast to class Phieu3CollectorVaToList$BaoCaoSla (Phieu3CollectorVaToList$ThungSla and Phieu3CollectorVaToList$BaoCaoSla are in unnamed module of loader com.sun.tools.javac.launcher.Main$MemoryClassLoader @17503f6b)
[CHUAN SEQ] BaoCaoSla[tongDon=100000, donTreHan=39500, tongMs=9950000, maxMs=199] | supplier=1, combiner=0
[CHUAN PAR] BaoCaoSla[tongDon=100000, donTreHan=39500, tongMs=9950000, maxMs=199] | supplier=64, combiner=63
Ket qua SEQ == PAR? true

=== 3b. Collectors.teeing (JDK 12): tinh ti le dat SLA trong 1 luot duyet ===
Collectors.teeing -&gt; dungHan=60500 / 100000 (60.50%)

=== 3c. Stream.toList() vs Collectors.toList() vs Collectors.toUnmodifiableList() ===
Stream.toList() voi null                -&gt; [SG, null, HN] (class=ListN)
Stream.toList().add("DN")               -&gt; UnsupportedOperationException
Collectors.toUnmodifiableList() voi null -&gt; NullPointerException
Collectors.toCollection(ArrayList::new) sau sort -&gt; [DN, HN, SG]</div>
<p>Lưu ý lỗi race của <code>CONCURRENT</code> mang tính bất định: ở một lần chạy trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi — máy bạn sẽ cho con số khác), chương trình mất <strong>35.919</strong> trong 100.000 mẫu (lần chạy lặp lại thứ hai mất 10.547 mẫu). Bỏ <code>CONCURRENT</code> và <code>IDENTITY_FINISH</code> giúp khung Stream cấp 64 thùng riêng biệt cho các phân vùng rồi gộp sạch bằng 63 lần gọi <code>combiner</code> — khớp tuần tự tới từng mili-giây (<code>Ket qua SEQ == PAR? true</code>). Ở 3c, nhớ hợp đồng ba chiều: <code>Stream.toList()</code> (JDK 16) trả về <code>ListN</code> bất biến nhưng <em>cho phép</em> <code>null</code>, <code>Collectors.toUnmodifiableList()</code> (JDK 10) bất biến và <em>cấm</em> <code>null</code>, còn khi bên gọi thật sự cần danh sách sửa được (như gọi <code>list.sort()</code> hay trường collection của entity Hibernate/JPA), hãy viết tường minh <code>Collectors.toCollection(ArrayList::new)</code>.</p>

<h3>▶️ Phiếu 4 — "reduce song song ra 500 thay vì 200, và một parallelStream chặn I/O làm đóng băng các CompletableFuture không liên quan"</h3>
<p><strong>Triệu chứng ops báo về:</strong> Một báo cáo cộng cước phí vừa đổi từ <code>.stream()</code> sang <code>.parallelStream()</code> đã nhảy vọt âm thầm từ <code>200</code> lên <code>500</code>! Cùng lúc đó, mỗi khi quản trị viên bấm nút "Đồng bộ trạng thái đối tác" (viết bằng <code>parallelStream</code> có lời gọi chặn), mọi yêu cầu <code>CompletableFuture.supplyAsync()</code> khác không hề liên quan trên cùng JVM đều đứng khựng hơn 200 ms. Liên tưởng đời thường: một tổ trưởng trưng dụng sạch cả chín chiếc xe nâng dùng chung (<code>ForkJoinPool.commonPool()</code>) ra đỗ chờ trước cổng giao nhận chậm bên ngoài — thế là ngay cả đơn hàng nội bộ gấp chỉ tốn 1 mili-giây cũng không còn chiếc xe nâng nào để chạy.</p>
<pre><code class="language-java">// Trich doan chinh tu chay/jvc-6-3-lab/04-phieu4-parallel-commonpool.java
// 4a: Phep toan khong ket hop &amp; sai phan tu trung hoa lam hong reduce song song
int truPar   = ds.parallelStream().reduce(0, (a, b) -&gt; a - b); // SAI: phep tru khong ket hop!
int saiIdPar = ds.parallelStream().reduce(100, Integer::sum);  // SAI: 100 bi cong vao moi manh chia!
int dungPar  = 100 + ds.parallelStream().reduce(0, Integer::sum); // DUNG: trung hoa that la 0

// 4c: Cach ly viec CPU-bound song song trong ForkJoinPool rieng co gioi han (JDK 19+ AutoCloseable)
try (ForkJoinPool poolRieng = new ForkJoinPool(2)) {
    tongCpu = poolRieng.submit(() -&gt;
            IntStream.rangeClosed(1, 200_000).parallel()
                    .mapToLong(x -&gt; (long) x * x % 97)
                    .sum()
    ).get();
}</code></pre>
<pre><code class="language-bash">java chay/jvc-6-3-lab/04-phieu4-parallel-commonpool.java</code></pre>
<div class="out">=== 4a. Bay reduce khong ket hop va sai identity tren parallelStream ===
reduce(0, (a,b)-&gt;a-b)  : seq=-100 | par=0 (SAI lech do phep tru khong ket hop!)
reduce(100, sum)       : seq=200 | par=500 (SAI do 100 khong phai phan tu trung hoa!)
100 + reduce(0, sum)   : seq=200 | par=200 (KHOP tuyet doi)

=== 4b. Chiem dung ForkJoinPool.commonPool() lam nghen tac vu khac ===
ForkJoinPool.commonPool().getParallelism() = 9
Khi commonPool ranh : urgent CompletableFuture=URGENT_OK trong 1.24 ms
Khi commonPool bi nghen: urgent CompletableFuture=URGENT_OK phai cho 226.67 ms!

=== 4c. Cach ly parallel stream CPU-bound bang ForkJoinPool rieng ===
Tong CPU-bound (pool rieng 2 worker) = 9600241
Cac luong da chay                    = [ForkJoinPool-1-worker-1, ForkJoinPool-1-worker-2]
Khong dung cham toi commonPool?      = true</div>
<p>Đo trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi — một lần chạy; lần lặp thứ hai ra <code>1.95 ms</code> so với <code>224.47 ms</code>; máy bạn sẽ khác): khi <code>commonPool</code> bị chặn, tác vụ khẩn <code>CompletableFuture</code> vốn chỉ mất <code>1.24 ms</code> đã bị kéo dài thành <strong>226.67 ms</strong>! Ở 4c, gửi stream song song thuần CPU vào <code>ForkJoinPool(2)</code> riêng ép toàn bộ công việc chỉ chạy trên <code>[ForkJoinPool-1-worker-1, ForkJoinPool-1-worker-2]</code> vì bên trong JDK, hàm <code>ForkJoinTask.fork()</code> kiểm tra xem luồng hiện tại có phải <code>ForkJoinWorkerThread</code> không để chia nhánh vào đúng bể của luồng đó. Nhớ hai quy tắc đi làm: (1) chỉ tạo một bể phân tích dùng chung có giới hạn khi khởi động ứng dụng (tuyệt đối <em>không</em> tạo <code>new ForkJoinPool</code> mới cho mỗi HTTP request!), và (2) không bao giờ đặt I/O chặn trong bất kỳ parallel stream nào — hãy dùng <code>ExecutorService</code> riêng cho I/O hoặc Virtual Threads (luồng ảo) của JDK 21 (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">Bài 10.2</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Truyền giá trị khởi đầu không phải phần tử trung hoà vào <code>reduce(identity, op)</code>, hoặc chạy I/O chặn trong <code>.parallelStream()</code>.</strong> Hợp đồng của <code>Stream.reduce(T identity, BinaryOperator&lt;T&gt; accumulator)</code> bắt buộc <code>op(identity, x) == x</code> với mọi <code>x</code> và phép toán có tính kết hợp <code>op(a, op(b, c)) == op(op(a, b), c)</code>. Với <code>reduce(100, Integer::sum)</code> trên 4 phần tử tách thành 4 lá song song, số <code>100</code> bị cộng tới bốn lần (<code>100+10 + 100+20 + 100+30 + 100+40 = 500</code>)! Nguy hiểm hơn, vì <code>parallelStream()</code> và <code>CompletableFuture.supplyAsync()</code> mặc định dùng chung duy nhất một <code>ForkJoinPool.commonPool()</code> toàn JVM, một API công khai gọi HTTP/JDBC bên trong <code>.parallelStream()</code> sẽ trở thành lỗ hổng tự gây DoS (từ chối dịch vụ) cho chính hệ thống của bạn.</p></div>

<h3>💡 Gợi ý — mở từng tầng một</h3>
<p>Hãy tự giải cả bốn phiếu trước khi đọc gợi ý. Kẹt thì xem Tầng 1 lấy hướng nghĩ, Tầng 2 để tra đúng API, và chỉ mở Tầng 3 khi muốn đối chiếu lời giải.</p>
<div class="callout ok"><p><strong>Tầng 1 — Hướng suy nghĩ:</strong> (1) Hỏi xem khi thân lambda đọc một trường đối tượng (instance field), <code>javac</code> buộc phải nhồi tham số ẩn nào vào <code>invokedynamic</code>, và method reference định giá đối tượng nhận ở thời điểm nào. (2) Hỏi xem cờ bitmask nào trên <code>Spliterator</code> cho phép <code>count()</code> bỏ qua tầng giữa và cho phép <code>sorted()</code> bỏ qua so sánh. (3) Hỏi xem khi thu thập song song có bao nhiêu thùng tích luỹ được tạo ra khi có/không có cờ <code>CONCURRENT</code>, và cờ <code>IDENTITY_FINISH</code> thực hiện phép ép kiểu gì. (4) Hỏi tính chất toán học nào bắt buộc cho <code>identity</code> và phép gộp khi chia mảnh song song, và bể luồng nào chạy ngầm sau cả <code>parallelStream()</code> lẫn <code>CompletableFuture.supplyAsync()</code>.</p></div>
<div class="callout warn"><p><strong>Tầng 2 — Đúng API &amp; lệnh JDK cần kiểm tra:</strong> (1) <code>javac -d build ...</code> + <code>javap -c -p -v</code>, <code>WeakReference</code>, <code>getClass().getDeclaredFields()</code>, <code>sealed interface ... permits ...</code>. (2) <code>spliterator().characteristics()</code>, <code>Spliterator.SIZED</code>, <code>ORDERED</code>, <code>SORTED</code>, <code>SUBSIZED</code>, <code>trySplit()</code>. (3) <code>Collector.of(...)</code>, <code>Collector.Characteristics</code>, <code>Collectors.teeing(...)</code>, <code>Collectors.toCollection(ArrayList::new)</code>. (4) <code>ForkJoinPool.commonPool().getParallelism()</code>, <code>new ForkJoinPool(2)</code> + <code>submit(...).get()</code>.</p></div>
<div class="callout danger"><p><strong>Tầng 3 — Khung sửa cốt lõi:</strong> (1) Tách <code>String ma = this.maKho;</code> trước khi trả lambda; giữ <code>() -&gt; cauHinh[0].toLowerCase()</code> khi tham chiếu có thể <code>null</code> hoặc đổi về sau; bọc lỗi checked vào bản ghi <code>sealed</code> thay vì sneaky throw. (2) Không đặt tác dụng phụ trong <code>peek()</code>; chỉ dùng <code>takeWhile</code> trên nguồn có <code>ORDERED</code> (và đã sắp); dùng nguồn mảng hoặc <code>Spliterator</code> tự viết cân bằng cho tác vụ song song. (3) Bỏ <code>CONCURRENT</code> trên thùng không đồng bộ và bỏ <code>IDENTITY_FINISH</code> khi <code>A != R</code>; dùng <code>Collectors.teeing</code> cho báo cáo hai chỉ số một lượt; chọn <code>Stream.toList()</code> chỉ khi nơi gọi không sửa danh sách. (4) Dùng phần tử trung hoà thật (<code>0</code> cho phép cộng) + phép toán kết hợp; cấm I/O chặn trong parallel stream; cách ly phân tích thuần CPU trong bể <code>ForkJoinPool</code> riêng có giới hạn.</p></div>

<h3>🔍 Bên trong JVM &amp; JDK 21: bytecode và mã nguồn chứng minh cả bốn phiếu</h3>
<p>Đừng học thuộc luật suông khi bạn có thể tự tay soi bytecode trình biên dịch sinh ra và đọc thẳng mã nguồn OpenJDK 21.</p>
<p><strong>1. Bằng chứng bytecode cho Phiếu 1a và 1b (<code>javap -c -p -v</code> trên <code>BoDemLoHang</code> và <code>Phieu1LambdaRoRi</code>):</strong> đặt hai hàm cạnh nhau bạn sẽ thấy ngay. Thứ nhất, <code>taoCallbackLoi()</code> đẩy <code>aload_0</code> (tức <code>this</code>) vào <code>invokedynamic</code> và gọi hàm tổng hợp kiểu <em>instance</em> <code>lambda$taoCallbackLoi$0()</code>, còn <code>taoCallbackSach()</code> đọc <code>getfield maKho</code> trước, chỉ truyền <code>Ljava/lang/String;</code>, và biên dịch ra hàm <code>ACC_STATIC</code> <code>lambda$taoCallbackSach$1(String)</code> — không dính một dấu vết nào tới <code>BoDemLoHang</code> 4 MB! Thứ hai, nhìn các offset <code>383–401</code> trong <code>main</code>: với <code>cauHinh[0]::toLowerCase</code>, <code>javac</code> chèn sẵn <code>aaload</code> + <code>Objects.requireNonNull</code> ngay trước <code>invokedynamic</code> rồi truyền thẳng <code>(Ljava/lang/String;)</code> (chụp cứng <code>"V1-CU"</code> mãi mãi), trong khi với <code>() -&gt; cauHinh[0].toLowerCase()</code>, nó truyền <code>([Ljava/lang/String;)</code> (tham chiếu cả mảng) nên mỗi lần gọi đều đọc giá trị mới nhất!</p>
<pre><code class="language-bash">javac -d chay/jvc-6-3-lab/build chay/jvc-6-3-lab/01-phieu1-lambda-ro-ri.java
javap -c -p -v chay/jvc-6-3-lab/build/Phieu1LambdaRoRi&#92;$BoDemLoHang.class chay/jvc-6-3-lab/build/Phieu1LambdaRoRi.class</code></pre>
<div class="out">  java.util.function.Supplier&lt;java.lang.String&gt; taoCallbackLoi();
    Code:
      stack=1, locals=1, args_size=1
         0: aload_0
         1: invokedynamic #18,  0             // InvokeDynamic #0:get:(LPhieu1LambdaRoRi$BoDemLoHang;)Ljava/util/function/Supplier;
         6: areturn
…
  java.util.function.Supplier&lt;java.lang.String&gt; taoCallbackSach();
    Code:
      stack=1, locals=2, args_size=1
         0: aload_0
         1: getfield      #14                 // Field maKho:Ljava/lang/String;
         4: astore_1
         5: aload_1
         6: invokedynamic #22,  0             // InvokeDynamic #1:get:(Ljava/lang/String;)Ljava/util/function/Supplier;
        11: areturn

  private static java.lang.String lambda$taoCallbackSach$1(java.lang.String);
    descriptor: (Ljava/lang/String;)Ljava/lang/String;
    flags: (0x100a) ACC_PRIVATE, ACC_STATIC, ACC_SYNTHETIC
…
  private java.lang.String lambda$taoCallbackLoi$0();
    descriptor: ()Ljava/lang/String;
    flags: (0x1002) ACC_PRIVATE, ACC_SYNTHETIC
…
       383: aload         15
       385: iconst_0
       386: aaload
       387: dup
       388: invokestatic  #179                // Method java/util/Objects.requireNonNull:(Ljava/lang/Object;)Ljava/lang/Object;
       391: pop
       392: invokedynamic #201,  0            // InvokeDynamic #16:get:(Ljava/lang/String;)Ljava/util/function/Supplier;
       397: astore        16
       399: aload         15
       401: invokedynamic #202,  0            // InvokeDynamic #17:get:([Ljava/lang/String;)Ljava/util/function/Supplier;</div>

<p><strong>2. Bằng chứng mã nguồn JDK 21 cho Phiếu 3b (<code>Collectors.java</code>, hàm <code>teeing0</code>, dòng 1923–1958):</strong> bạn có tò mò vì sao <code>Collectors.teeing</code> chạy được hai bộ thu thập trong một lượt mà không phải chép cả Stream ra RAM? OpenJDK tạo một lớp cục bộ nhỏ <code>PairBox</code> giữ cả hai thùng hạ nguồn (<code>left</code> và <code>right</code>), nạp từng phần tử <code>t</code> vào cả hai thùng, lấy giao tập cờ <code>Characteristics</code> và <strong>chủ động gỡ bỏ <code>IDENTITY_FINISH</code></strong> vì <code>PairBox::get</code> bắt buộc phải mở hộp qua <code>c1Finisher</code>, <code>c2Finisher</code> và <code>merger</code> để ra kết quả kiểu <code>R</code>:</p>
<pre><code class="language-java">// Trich tu ma nguon JDK 21: ngu-canh/jdk-src/Collectors.java (teeing0, dong 1923-1958)
Set&lt;Collector.Characteristics&gt; characteristics;
Set&lt;Collector.Characteristics&gt; c1Characteristics = downstream1.characteristics();
Set&lt;Collector.Characteristics&gt; c2Characteristics = downstream2.characteristics();
if (CH_ID.containsAll(c1Characteristics) || CH_ID.containsAll(c2Characteristics)) {
    characteristics = CH_NOID;
} else {
    EnumSet&lt;Collector.Characteristics&gt; c = EnumSet.noneOf(Collector.Characteristics.class);
    c.addAll(c1Characteristics);
    c.retainAll(c2Characteristics);
    c.remove(Collector.Characteristics.IDENTITY_FINISH);
    characteristics = Collections.unmodifiableSet(c);
}

class PairBox {
    A1 left = c1Supplier.get();
    A2 right = c2Supplier.get();
    void add(T t) { c1Accumulator.accept(left, t); c2Accumulator.accept(right, t); }
    PairBox combine(PairBox other) {
        left = c1Combiner.apply(left, other.left);
        right = c2Combiner.apply(right, other.right);
        return this;
    }
    R get() { return merger.apply(c1Finisher.apply(left), c2Finisher.apply(right)); }
}
return new CollectorImpl&lt;&gt;(PairBox::new, PairBox::add, PairBox::combine, PairBox::get, characteristics);</code></pre>

<p><strong>3. Bằng chứng mã nguồn JDK 21 cho Phiếu 2c (<code>Spliterator.java</code>, dòng 527–590):</strong> động cơ Stream tin tuyệt đối vào mặt nạ bit (bitmask) mà hàm <code>Spliterator.characteristics()</code> tự viết trả về. Hãy chú ý hai bất biến nghiêm ngặt ghi thẳng trong mã nguồn JDK 21: (a) một spliterator cấp cao nhất không nên báo đồng thời <code>CONCURRENT</code> và <code>SIZED</code> (hay <code>CONCURRENT</code> và <code>IMMUTABLE</code>), vì sửa đổi đồng thời làm mất tính chính xác của kích thước cố định; và (b) báo <code>SUBSIZED</code> bắt buộc phải kèm <code>SIZED</code> đồng thời hứa rằng mọi nhánh con do <code>trySplit()</code> tách ra cũng biết chính xác kích thước còn lại — đó là lý do <code>BoChiaKhoCache</code> ở Mốc 6 chạy trên một mảng snapshot (ảnh chụp) đóng băng bất biến!</p>
<pre><code class="language-java">// Trich tu ma nguon JDK 21: ngu-canh/jdk-src/Spliterator.java (dong 527, 534, 545, 573, 590)
public static final int SIZED      = 0x00000040;
public static final int NONNULL    = 0x00000100;
public static final int IMMUTABLE  = 0x00000400;
public static final int CONCURRENT = 0x00001000; // top-level khong nen gop cung SIZED hoac IMMUTABLE
public static final int SUBSIZED   = 0x00004000; // moi nhanh con sau trySplit() deu co SIZED &amp; SUBSIZED</code></pre>

<h3>📝 Bảng chấm điểm (Rubric) — tổng 10 điểm</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách đạt điểm tối đa</th></tr></thead><tbody>
<tr><td>Phiếu 1 — Rò rỉ &amp; bẫy lambda</td><td>2.0</td><td>Chứng minh rò rỉ 4 MB do bắt <code>this</code> bằng <code>WeakReference</code> + reflection + <code>javap</code>, sửa sạch bằng tách biến cục bộ, tái hiện cả hai bẫy bound method reference, và xử lý lỗi checked bằng kiểu <code>sealed</code>.</td></tr>
<tr><td>Phiếu 2 — Cờ pipeline &amp; Spliterator</td><td>2.0</td><td>Tái hiện <code>peek()</code> bị bỏ qua dưới cờ <code>SIZED</code>, lỗi <code>HashSet.takeWhile()</code> so với <code>TreeSet</code> bỏ qua <code>sorted()</code>, và so sánh cân bằng <code>trySplit()</code> giữa <code>ArrayList</code>, <code>LinkedList</code> và <code>BoChiaLoHang</code>.</td></tr>
<tr><td>Phiếu 3 — Custom Collector &amp; toList()</td><td>2.0</td><td>Tái hiện cả mất dữ liệu <code>CONCURRENT</code> lẫn <code>ClassCastException</code> từ <code>IDENTITY_FINISH</code>, sửa bằng combiner khớp <code>SEQ == PAR</code>, dùng <code>Collectors.teeing</code> và phân biệt rõ 3 kiểu <code>toList()</code>.</td></tr>
<tr><td>Phiếu 4 — An toàn song song &amp; cách ly bể</td><td>2.0</td><td>Chứng minh sai lệch <code>reduce</code> không kết hợp / sai phần tử trung hoà, tái hiện nghẽn <code>commonPool</code> thật lên <code>CompletableFuture</code>, và cách ly việc CPU trên <code>ForkJoinPool</code> riêng.</td></tr>
<tr><td>Mốc 6 — Thống kê Stream cho CTCache</td><td>2.0</td><td>Cài <code>BoChiaKhoCache</code> cân bằng tải, <code>Collector</code> một lượt duyệt khớp <code>SEQ == PAR</code> trong <code>ForkJoinPool</code> riêng, <code>Collectors.teeing</code> tỉ lệ khoá nóng, kiểm toán AOF bằng <code>Stream.mapMulti</code> và viết <code>docs/thong-ke-stream.md</code>.</td></tr>
</tbody></table>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li><strong>Thống kê nguyên thuỷ không boxing (đóng hộp):</strong> viết lại đường ống SLA ở Phiếu 3 dùng <code>IntStream</code> (<code>Arrays.stream(int[])</code>) và bộ tích luỹ <code>ObjIntConsumer</code> để không cấp phát 100.000 đối tượng <code>Integer</code>, đồng thời ghi chú vì sao mọi so sánh tốc độ đều phải đo bằng JMH (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">Bài 12.1</a>) chứ không kết luận vội từ một lần <code>System.nanoTime()</code>.</li>
<li><strong>Thiết kế Stream Gatherer JDK 24 bắt đỉnh độ trễ cho CTCache:</strong> dựa vào JEP 485 (<code>Gatherers.windowSliding(3)</code>), viết đường ống phát hiện 3 cửa sổ 1 phút liên tiếp mà tỉ lệ trúng cache (hit-rate) tụt dưới 70%, rồi giải thích vì sao trên JDK 21 không thể viết gọn cửa sổ trượt chỉ bằng <code>map</code>/<code>filter</code>/<code>Collector</code> chuẩn.</li>
<li><strong>Gắn lệnh <code>STATS_ANALYTICS</code> vào máy chủ TCP Mốc 5:</strong> nối <code>CtCacheMoc6</code> phía sau vòng lặp <code>Selector</code> ở Mốc 5 (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-4-lab">Bài 5.4</a>) — nhớ đẩy tác vụ thống kê song song sang <code>ForkJoinPool</code> riêng để tuyệt đối không làm nghẽn luồng <code>Selector</code> duy nhất!</li>
</ul>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Sau khi tự chạy cả bốn phiếu trên máy và kiểm chứng dự đoán, hãy đối chiếu cách sửa của bạn với danh sách chốt dưới đây (mã nguồn chạy đầy đủ nằm tại <code>chay/jvc-6-3-lab/01..04*.java</code>):</p>
<ul>
<li><strong>Sửa Phiếu 1:</strong> Tách <code>String ma = this.maKho;</code> ra biến cục bộ trước khi tạo lambda sống lâu để trình biên dịch sinh hàm <code>ACC_STATIC</code> chỉ giữ <code>String</code> thay vì bắt <code>this</code>. Giữ nguyên dạng lambda <code>() -&gt; cauHinh[0].toLowerCase()</code> khi đối tượng nhận có thể <code>null</code> hoặc đổi tham chiếu về sau. Thay thủ thuật sneaky throw bằng <code>sealed interface KetQuaDoc&lt;T&gt;</code> của Java 21 để lô dữ liệu chạy trọn vẹn và báo rõ từng dòng lỗi.</li>
<li><strong>Sửa Phiếu 2:</strong> Tuyệt đối không đặt logic nghiệp vụ, metric (chỉ số đo) hay bộ đếm kiểm toán trong <code>Stream.peek()</code> vì JDK 9+ có quyền bỏ qua <code>peek()</code> khi <code>count()</code> đọc được cờ <code>SIZED</code>. Chỉ dùng <code>takeWhile</code>/<code>dropWhile</code> trên nguồn có <code>ORDERED</code> đúng thứ tự khớp điều kiện (như <code>TreeSet</code> hoặc <code>List</code> đã sắp). Với dữ liệu lớn chạy song song, hãy chọn nguồn mảng truy cập ngẫu nhiên hoặc <code>Spliterator</code> tự viết cân bằng thay vì <code>LinkedList</code>.</li>
<li><strong>Sửa Phiếu 3:</strong> Chỉ gắn <code>Collector.Characteristics.CONCURRENT</code> khi thùng tích luỹ tự nó an toàn đa luồng (ví dụ <code>ConcurrentHashMap</code>) và đi kèm cờ <code>UNORDERED</code>; ngược lại hãy để khung Stream tạo thùng riêng cho từng phân vùng rồi gộp bằng <code>combiner</code>. Không bao giờ gắn <code>IDENTITY_FINISH</code> khi kiểu thùng tích luỹ <code>A</code> khác kiểu kết quả <code>R</code>. Dùng <code>Collectors.teeing</code> cho thống kê hai chỉ số một lượt, và chọn <code>Stream.toList()</code> / <code>Collectors.toUnmodifiableList()</code> / <code>Collectors.toCollection(ArrayList::new)</code> có chủ đích theo nhu cầu <code>null</code> và sửa đổi.</li>
<li><strong>Sửa Phiếu 4:</strong> Luôn truyền phần tử trung hoà toán học thật (<code>0</code> cho phép cộng, <code>1</code> cho phép nhân) và phép toán kết hợp vào <code>reduce</code>; cộng phần bù ở ngoài (<code>100 + stream.reduce(0, Integer::sum)</code>). Cấm đặt I/O chặn trong <code>.parallelStream()</code>, và cách ly tác vụ phân tích thuần CPU nặng vào một <code>ForkJoinPool</code> riêng có giới hạn dùng chung để không làm đói <code>CompletableFuture</code> trên <code>commonPool</code>.</li>
</ul>

<h3>🛠 Mốc dự án 6 — Động cơ thống kê Stream một lượt duyệt &amp; kiểm toán AOF cho CTCache</h3>
<p>Mốc này áp dụng toàn bộ Chương 6 vào đề tài xuyên suốt bạn đã đăng ký ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-8-bat-dau-tai-day">Bài 0.8</a>. Tới hết <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-4-lab">Mốc 5</a>, CTCache đã phục vụ nhiều client TCP qua <code>Selector</code> và lưu bền snapshot + nhật ký AOF xuống đĩa — nhưng kỹ sư vận hành vẫn chưa hỏi được những câu tối quan trọng: <em>"Mỗi nhóm khoá (namespace — tiền tố trước dấu <code>:</code> như <code>user:</code>, <code>session:</code>, <code>order:</code>, <code>rate:</code>) đang ngốn bao nhiêu byte? Ba khoá nào nóng nhất? Có bao nhiêu khoá đã hết hạn? Nhật ký AOF có dòng nào sai cú pháp không?"</em> Hôm nay bạn dựng <strong>Động cơ thống kê &amp; kiểm toán bằng Stream</strong> cho CTCache trong đúng một lượt duyệt, cách ly hoàn toàn khỏi <code>ForkJoinPool.commonPool()</code>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mốc 14 · Bảo vệ</span><span class="lz-v">Bảo vệ toàn bộ kiến trúc CTCache, bằng chứng số đo và các đánh đổi trước hội đồng</span></div>
<div class="lz-layer"><span class="lz-k">Mốc 7–13</span><span class="lz-v">Module JPMS &amp; nâng cấp JDK, đa luồng + TTL + virtual thread, mẫu thiết kế JDK, profiling JFR, câu chuyện phỏng vấn</span></div>
<div class="lz-layer"><span class="lz-k">Mốc 6 · Hiện tại</span><span class="lz-v"><code>Spliterator</code> <code>BoChiaKhoCache</code> cân bằng tải, <code>Collector</code> một lượt duyệt (byte theo nhóm + Top-3 khoá nóng + số khoá hết hạn) khớp <code>SEQ == PAR</code> trên <code>ForkJoinPool(2)</code> riêng, <code>Collectors.teeing</code> tỉ lệ khoá nóng &amp; kiểm toán AOF bằng <code>Stream.mapMulti</code></span></div>
<div class="lz-layer"><span class="lz-k">Mốc 4–5</span><span class="lz-v">Định tuyến <code>@Lenh</code> + <code>MethodHandle</code>, proxy đo chỉ số JDK, máy chủ TCP <code>Selector</code> &amp; snapshot CRC32 nguyên tử + AOF</span></div>
<div class="lz-layer"><span class="lz-k">Mốc 0–3</span><span class="lz-v">Dựng repo, đo bộ nhớ đối tượng, khoá/giá trị bất biến, bảng băm tự cài &amp; bộ nhớ đệm LRU</span></div>
</div>

<h4>✅ Yêu cầu bắt buộc</h4>
<ol>
<li>Tự viết <code>Spliterator&lt;BanGhiCache&gt;</code> (<code>BoChiaKhoCache</code>) trên mảng snapshot đóng băng các mục cache, khai báo đúng bộ cờ (<code>ORDERED | SIZED | SUBSIZED | NONNULL | IMMUTABLE</code>) và hàm <code>trySplit()</code> chia đôi tại điểm giữa trong O(1) kèm ngưỡng dừng chia hợp lý (ví dụ 1.024 mục để tránh sinh quá nhiều tác vụ vụn).</li>
<li>Tự viết <strong><code>Collector&lt;BanGhiCache, ThungThongKe, BaoCaoCache&gt;</code> một lượt duyệt</strong> tính đồng thời tổng số khoá, tổng số byte dữ liệu, số khoá đã hết hạn, tổng lượt đọc, thống kê từng nhóm (tiền tố trước <code>:</code>), và Top-3 khoá nóng nhất (có tiêu chí phụ theo tên khoá để thứ tự luôn tất định).</li>
<li>Chứng minh bằng phép kiểm tự động rằng chạy Collector ở chế độ tuần tự và chế độ song song trong <code>ForkJoinPool(2)</code> riêng cho kết quả <strong>khớp 100%</strong> (<code>bcSeq.equals(bcPar) == true</code>) và tuyệt đối không chạm vào <code>ForkJoinPool.commonPool()</code>.</li>
<li>Bổ sung câu lệnh dùng <code>Collectors.teeing</code> tính tỉ lệ khoá nóng (<code>soLuotDoc &gt;= 500</code>) trên tổng số khoá chỉ trong một lượt duyệt.</li>
<li>Bổ sung bộ kiểm toán nhật ký lệnh AOF dùng <code>Stream.mapMulti</code> + <code>sealed interface KetQuaAof permits LenhHopLe, DongAofLoi</code> bỏ qua dòng trống mà không tạo <code>Stream.empty()</code> thừa, phân loại sạch lệnh hợp lệ và dòng sai cú pháp.</li>
</ol>

<h4>⭐ Nâng cao (tuỳ chọn)</h4>
<ul><li>Bổ sung mục so sánh định tính giữa <code>Collector</code> một lượt duyệt của bạn với việc chạy 4 đường ống Stream tách rời trên 500.000 mục (về cấp phát bộ nhớ và tính cục bộ cache CPU, ghi chú cách đo chuẩn bằng JMH ở Chương 12), kèm phác thảo thiết kế Stream Gatherer JDK 24 bắt đỉnh độ trễ trượt.</li></ul>

<h4>🧭 Mốc này nghĩa là gì với từng đề tài</h4>
<table><thead><tr><th>Đề tài</th><th>Spliterator &amp; Collector tự viết tính gì</th><th>Bộ kiểm toán mapMulti + sealed kiểm tra gì</th></tr></thead><tbody>
<tr><td>CTCache (mặc định)</td><td>Tổng khoá/byte/lượt đọc theo nhóm tiền tố, số khoá hết hạn &amp; Top-3 khoá nóng trong 1 lượt trên snapshot</td><td>Kiểm toán từng dòng AOF (<code>SET</code>/<code>DEL</code>/<code>INCRBY</code>), bỏ dòng trống và gom danh sách dòng sai cú pháp</td></tr>
<tr><td>Hàng đợi việc bền</td><td>Số việc chờ/lỗi theo hàng đợi, tuổi việc cũ nhất &amp; Top-3 việc thử lại nhiều nhất trong 1 lượt</td><td>Kiểm toán tệp WAL tách sự kiện chuyển trạng thái hợp lệ với dòng JSON/khung bị hỏng</td></tr>
<tr><td>Bộ giới hạn tốc độ</td><td>Số lượt cho qua/bị chặn theo khách hàng, mức bùng nổ đỉnh &amp; Top-3 API key bị bóp mạnh nhất</td><td>Đọc tệp cấu hình hạn mức mà không sập ngay ở dòng gõ nhầm đầu tiên</td></tr>
<tr><td>Máy chủ chat</td><td>Sản lượng tin nhắn theo phòng, người dùng hoạt động &amp; Top-3 phòng sôi nổi nhất trong 1 lượt</td><td>Kiểm toán nhật ký chat xuất ra để phát hiện mốc thời gian hỏng hoặc gói vượt cỡ</td></tr>
<tr><td>Công cụ phân tích log</td><td>Phân bố mã trạng thái HTTP, nhóm độ trễ cao &amp; Top-3 đường dẫn lỗi nhiều nhất trong 1 lượt</td><td>Đọc dòng access log qua <code>mapMulti</code> tách bản ghi hợp lệ với dòng lỗi định dạng</td></tr>
<tr><td>Đề tài tự chọn</td><td>Bất kỳ báo cáo đa chỉ số 1 lượt duyệt nào có bằng chứng <code>SEQ == PAR</code> trên bể luồng riêng</td><td>Bất kỳ bộ phân tích lô văn bản/log nào phân tách kết quả hợp lệ và lỗi bằng kiểu <code>sealed</code></td></tr>
</tbody></table>

<h4>▶️ Kiến trúc đường ống thống kê Stream Mốc 6</h4>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Snapshot đóng băng</span><span class="lz-t"><code>BanGhiCache[]</code></span><span class="lz-d">Mảng ảnh chụp bất biến đảm bảo bộ cờ <code>SIZED | SUBSIZED | IMMUTABLE</code> hoàn toàn hợp lệ, không sợ tranh chấp sửa dữ liệu giữa chừng.</span></div>
<div class="lz-step"><span class="lz-k">2. Chia tải cân bằng</span><span class="lz-t"><code>BoChiaKhoCache</code></span><span class="lz-d"><code>trySplit()</code> cắt đôi chỉ số mảng trong O(1) tới ngưỡng 1.024 mục, cấp dữ liệu đều tay cho các worker mà không sao chép mảng.</span></div>
<div class="lz-step"><span class="lz-k">3. Bể luồng cách ly</span><span class="lz-t"><code>ForkJoinPool(2)</code></span><span class="lz-d">Tác vụ <code>STATS</code> song song chỉ chạy trên worker riêng, giữ sạch <code>commonPool</code> cho các tác vụ nhạy độ trễ khác.</span></div>
<div class="lz-step"><span class="lz-k">4. Gộp một lượt</span><span class="lz-t"><code>Collector</code> + <code>teeing</code></span><span class="lz-d">Mỗi phân vùng nạp vào <code>ThungThongKe</code> riêng; <code>combiner</code> gộp bảng theo nhóm và Top-3 thành <code>BaoCaoCache</code> bất biến.</span></div>
</div>

<p>Chạy động cơ tham chiếu đầy đủ của Mốc 6 (<code>chay/jvc-6-3-lab/05-ctcache-moc6.java</code>):</p>
<pre><code class="language-java">// Trich doan chinh tu chay/jvc-6-3-lab/05-ctcache-moc6.java
// 1. Custom Collector gom tong quan, bang theo nhom va Top-3 khoa nong trong 1 luot
static Collector&lt;BanGhiCache, ThungThongKe, BaoCaoCache&gt; boThuThapBaoCao(long hienTaiMs, int topK) {
    return Collector.of(
            () -&gt; new ThungThongKe(hienTaiMs, topK),
            ThungThongKe::them,
            ThungThongKe::gop,
            ThungThongKe::chot
    );
}

// 2. Chay thong ke song song cach ly trong ForkJoinPool(2) rieng
try (ForkJoinPool poolPhanTich = new ForkJoinPool(2)) {
    bcPar = poolPhanTich.submit(() -&gt;
            StreamSupport.stream(new BoChiaKhoCache(snapshot, 0, snapshot.length), true)
                    .collect(boThuThapBaoCao(hienTaiMs, 3))
    ).get();
}

// 3. Kiem toan dong AOF khong tao Stream phu bang Stream.mapMulti (JDK 16) + sealed KetQuaAof
List&lt;KetQuaAof&gt; kiemToan = IntStream.range(0, aofLines.size()).boxed()
        .&lt;KetQuaAof&gt;mapMulti((idx, consumer) -&gt; {
            String raw = aofLines.get(idx).trim();
            if (raw.isEmpty()) return; // bo qua dong trong, khong tao Stream.empty()!
            String[] p = raw.split("&#92;&#92;s+", 3);
            // ... day thang LenhHopLe hoac DongAofLoi vao consumer.accept(...)
        }).toList();</code></pre>
<pre><code class="language-bash">java chay/jvc-6-3-lab/05-ctcache-moc6.java</code></pre>
<div class="out">=== 1. Kiem tra Spliterator BoChiaKhoCache ===
trySplit() 60.000 khoa -&gt; trai=30000, phai=30000, SUBSIZED=true

=== 2. Custom Collector 1 luot: Tuan tu vs Song song (ForkJoinPool rieng) ===
Khop 100% giua SEQ va PAR? true
Worker chay song song    : [ForkJoinPool-1-worker-1, ForkJoinPool-1-worker-2]
Tong quan: khoa=60000, tongByte=16290000, hetHan=6000, tongLuotDoc=18232379
Theo nhom (prefix):
  - order: khoa=15000, byte=4080000, luotDoc=4500000
  - rate: khoa=15000, byte=4095000, luotDoc=4515000
  - session: khoa=15000, byte=4065000, luotDoc=4747379
  - user: khoa=15000, byte=4050000, luotDoc=4470000
Top-3 khoa nong nhat:
  * session:12345 (luotDoc=99420, bytes=437)
  * session:42001 (luotDoc=88150, bytes=301)
  * session:777 (luotDoc=75300, bytes=485)

=== 3. Collectors.teeing: ti le khoa nong (&gt;=500 luot doc) trong 1 luot ===
STATS_HOT_RATIO -&gt; khoaNong=10003 / 60000 (16.67%)

=== 4. Kiem toan nhat ky AOF bang Stream.mapMulti + sealed KetQuaAof ===
Kiem toan AOF (bo dong trong): hopLe=3, biLoi=2
  [OK ] SET user:101 Cường (UTF-8 bytes=8)
  [OK ] INCRBY rate:ip1 5 (UTF-8 bytes=1)
  [ERR] dong 4 "INCRBY rate:ip2 khong_phai_so" -&gt; Buoc tang khong phai so: khong_phai_so
  [ERR] dong 5 "SET thieu_gia_tri" -&gt; Sai cu phap lenh SET
  [OK ] DEL session:99 (UTF-8 bytes=0)</div>

<h4>▶️ Nhìn trước sang JDK 24: Stream Gatherers (JEP 485) cho cảnh báo cửa sổ trượt</h4>
<p>Trên JDK 21, các phép trung gian có sẵn của Stream không biểu diễn gọn được cửa sổ trượt gối đầu (sliding window) nếu bạn không tự viết iterator có trạng thái ở ngoài. Từ <strong>JDK 24 (JEP 485 — Stream Gatherers, chính thức sau hai bản preview ở JDK 22/23)</strong>, dòng đo telemetry của CTCache có thể bắt ngay 3 phút liên tiếp độ trễ tăng cao chỉ trong vài dòng dễ đọc (đoạn mã minh hoạ JDK 24+ — cần JDK 24, không chạy ở máy soạn JDK 21):</p>
<pre><code class="language-java">// Doan ma minh hoa JDK 24+ (JEP 485 — Stream Gatherers; can JDK 24, khong chay o day)
// Bat 3 cua so 1 phut lien tiep co do tre p99 &gt;= 50 ms
List&lt;List&lt;Integer&gt;&gt; canhBaoLienTiep = p99MoiPhut.stream()
        .gather(Gatherers.windowSliding(3))
        .filter(cuaSo -&gt; cuaSo.stream().allMatch(ms -&gt; ms &gt;= 50))
        .toList();</code></pre>

<h4>▶️ So sánh với Node.js: chuỗi Array chạy ngay vs Generator lười kéo vs Stream Java lười đẩy</h4>
<p>Đi từ Node.js sang (xem thêm <a href="/courses/nodejs/learn?lessonSlug=nodejs-1-2-ham-closure-this">Node.js 1.2 Hàm, closure và this</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-3-3-stream">Node.js 3.3 Stream</a>), nhiều bạn nhầm rằng <code>orders.filter(...).map(...).slice(0, 2)</code> giống Java Stream. Thực ra khác hẳn! <code>Array.prototype.filter</code> và <code>.map</code> trong JavaScript là <strong>eager (chạy ngay)</strong> — mỗi bước cấp phát hẳn một mảng trung gian mới và duyệt sạch toàn bộ phần tử. Muốn chạy lười như Java Stream ở Node.js, bạn phải viết <strong>Generator kiểu kéo (pull-based)</strong> bằng <code>function*</code> hoặc dùng Iterator Helpers mới, trong khi Java Stream dùng chuỗi <strong><code>Sink</code> kiểu đẩy (push-based)</strong> gộp tầng không tạo mảng trung gian <em>đồng thời</em> tách được sang nhiều lõi CPU nhờ <code>Spliterator</code>:</p>
<pre><code class="language-javascript">// Trich doan tu chay/jvc-6-3-lab/06-node-stream-vs-java.js
const kqEager = orders
  .filter((x) =&gt; { eagerFilter++; return x % 2 === 0; })
  .map((x) =&gt; { eagerMap++; return &#96;VS-&#36;{x}&#96;; })
  .slice(0, 2);
// Generator kieu keo (lazy pull) dung ngay sau khi lay du 2 ket qua:
function* filterGen(src, pred) { for (const x of src) if (pred(x)) yield x; }
function* mapGen(src, fn)      { for (const x of src) yield fn(x); }</code></pre>
<pre><code class="language-bash">node chay/jvc-6-3-lab/06-node-stream-vs-java.js</code></pre>
<div class="out">JS Array chain (eager) : kq=["VS-102","VS-104"] | filter=10, map=5
JS Generator (lazy)    : kq=["VS-102","VS-104"] | filter=4, map=2</div>

<h4>📄 Tài liệu nộp kèm: <code>docs/thong-ke-stream.md</code></h4>
<p>Viết một ghi chú kỹ thuật ngắn gọn trong repo dự án gồm bốn phần: (1) vì sao <code>Spliterator</code> của bạn chạy trên mảng snapshot đóng băng (tránh cặp cờ mâu thuẫn <code>CONCURRENT + SIZED</code>); (2) cách <code>Collector</code> một lượt duyệt đảm bảo <code>SEQ == PAR</code> (tiêu chí phụ tất định cho Top-K + gộp qua <code>combiner</code> không gắn <code>CONCURRENT</code>); (3) vì sao tách phân tích song song sang <code>ForkJoinPool</code> có giới hạn thay vì đụng <code>commonPool</code>; và (4) dán output chạy thật trên máy bạn chứng minh <code>SEQ == PAR</code>, tên worker, tỉ lệ <code>Collectors.teeing</code> và kết quả kiểm toán AOF bằng <code>Stream.mapMulti</code>.</p>

<div class="callout ok"><p><strong>🎯 Đạt khi (Mốc 6)</strong></p><ul><li><code>BoChiaKhoCache.trySplit()</code> tách đôi mảng 60.000 khoá cân bằng (<code>30000 / 30000</code>) với <code>SUBSIZED=true</code>.</li><li><code>Collector</code> tự viết chạy tuần tự và chạy song song cho kết quả khớp 100% (<code>bcSeq.equals(bcPar) == true</code>), và nhánh song song chỉ chạy trên luồng của <code>ForkJoinPool</code> riêng.</li><li><code>Collectors.teeing</code> tính tỉ lệ khoá nóng trong một lượt, và <code>Stream.mapMulti</code> + kiểu <code>sealed</code> kiểm toán sạch dòng AOF mà không sập khi gặp dữ liệu sai.</li><li><code>docs/thong-ke-stream.md</code> đã được commit kèm mã nguồn chạy được và output kiểm chứng.</li></ul></div>

<h4>📤 Nộp bài</h4>
<ul>
<li>Link repo + commit/tag hoàn thành Mốc 6 (ví dụ <code>milestone-6</code>).</li>
<li>Output terminal chứng minh <code>SEQ == PAR</code>, tên luồng worker riêng, báo cáo <code>teeing</code> và kiểm toán AOF.</li>
</ul>

<h3>💼 Ở công ty làm thế nào</h3>
<ul>
<li><strong>Soát kỹ mọi callback sống lâu khi review PR:</strong> bất kỳ lambda nào đăng ký vào cache, lịch chạy định kỳ, event bus hay <code>Cleaner</code> (xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">Bài 12.4</a>) đều phải kiểm tra xem có vô tình chạm <code>this</code> hoặc field của một bean nặng hay không — luôn tách đúng trường nguyên thuỷ/<code>String</code> cần thiết ra biến cục bộ trước.</li>
<li><strong>Cấm dùng <code>.parallelStream()</code> tuỳ tiện trong controller/service web:</strong> nhìn từ góc kẻ xấu — nếu một API tìm kiếm hay xuất báo cáo công khai gọi <code>.parallelStream()</code> kèm truy vấn DB/HTTP chậm hoặc tập dữ liệu lớn, chỉ vài request đồng thời là đủ làm nghẽn sạch <code>ForkJoinPool.commonPool()</code> duy nhất của cả JVM và kéo chết mọi <code>CompletableFuture</code> không liên quan (tấn công DoS ở tầng ứng dụng). Luôn dùng bể luồng có giới hạn rõ ràng cho I/O và bể cách ly cho phân tích thuần CPU đã đo đạc.</li>
<li><strong>Cẩn thận khi refactor hàng loạt sang <code>Stream.toList()</code>:</strong> các entity Hibernate/JPA thường đòi collection có thể sửa được (như <code>ArrayList</code>) để theo dõi thay đổi (dirty checking); đổi mù quáng <code>.collect(Collectors.toList())</code> sang <code>.toList()</code> bất biến của JDK 16 trong setter hoặc đoạn mã gọi <code>sort()</code> sẽ nổ <code>UnsupportedOperationException</code> ngay trên production.</li>
<li><strong>Ưu tiên vòng lặp <code>for</code> khi đường ống bắt đầu rối:</strong> Stream rất đẹp cho chuỗi lọc/biến đổi/gộp và Collector một lượt; nhưng khi cần chỉ số mảng, nhiều ngoại lệ checked hoặc cập nhật phức tạp, một vòng <code>for</code> sáng sủa dễ debug hơn, cho stack trace (dấu vết ngăn xếp lỗi) sạch hơn (không còn các khung <code>lambda$process$3</code> khó đọc) và tránh boxing không cần thiết.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tạo mới <code>new ForkJoinPool(2)</code> ngay bên trong mỗi lần xử lý HTTP request.</strong> Trong chương trình CLI độc lập <code>05-ctcache-moc6.java</code>, khối <code>try (ForkJoinPool poolPhanTich = new ForkJoinPool(2))</code> đóng bể gọn gàng khi <code>main</code> kết thúc. Nhưng trong máy chủ web hay dịch vụ CTCache chạy dài ngày, việc tạo rồi huỷ <code>ForkJoinPool</code> theo từng request đốt chi phí cấp luồng hệ điều hành và dễ gây cạn kiệt luồng khi tải tăng đột biến! Hãy khởi tạo <strong>một</strong> bể phân tích dùng chung có giới hạn lúc bật server, tái sử dụng qua mọi request, và đóng nó đúng một lần khi tắt máy chủ (ta sẽ đi sâu vòng đời bể luồng ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-2-forkjoin-scheduled">Bài 9.2</a>).</p></div>

<h3>🎤 Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Fresher] Một bạn viết <code>list.stream().peek(log::info).count()</code> để vừa ghi log mọi phần tử vừa đếm tổng, nhưng chạy trên JDK 21 không thấy dòng log nào. Vì sao?</strong><br/>
<em>Câu trả lời mẫu:</em> Từ JDK 9, <code>Stream.count()</code> kiểm tra xem đường ống có còn cờ <code>SIZED</code> không (đúng với nguồn <code>List</code> và các phép 1-đối-1 như <code>map</code>/<code>peek</code>). Khi đã biết chính xác kích thước từ <code>Spliterator</code>, <code>count()</code> trả thẳng con số đó mà không duyệt phần tử, nên <code>peek()</code> bị bỏ qua hoàn toàn — Javadoc cũng cảnh báo rõ <code>peek()</code> chỉ để gỡ lỗi, không được đặt tác dụng phụ.<br/>
<em>Câu đào sâu "vì sao":</em> Vì sao chỉ cần chèn thêm <code>.filter(x -&gt; true)</code> thì <code>peek()</code> lại chạy? (Vì <code>filter</code> có khả năng loại phần tử nên đường ống xoá bit <code>SIZED</code> trong <code>StreamOpFlag</code>, buộc <code>count()</code> phải đẩy thật từng phần tử qua chuỗi <code>Sink</code>.)<br/>
<em>Lỗi hay gặp:</em> Trả lời "<code>peek()</code> lười nên thiếu thao tác kết thúc" — <code>count()</code> chính là thao tác kết thúc; nguyên nhân thật là tối ưu ngắt sớm theo cờ <code>SIZED</code>.</li>

<li><strong>[1–2 năm] Đồng đội refactor <code>() -&gt; configHolder.get().trim()</code> thành <code>configHolder.get()::trim</code> và vô tình tạo ra hai lỗi kín. Đó là hai lỗi gì?</strong><br/>
<em>Câu trả lời mẫu:</em> Bound method reference định giá biểu thức đối tượng nhận <em>ngay tại thời điểm tạo</em> thay vì đợi tới lúc gọi. Thứ nhất, nếu <code>configHolder.get()</code> đang là <code>null</code> lúc khởi tạo, lệnh <code>Objects.requireNonNull</code> mà <code>javac</code> chèn sẵn sẽ ném <code>NullPointerException</code> ngay lập tức thay vì lúc gọi <code>get()</code>. Thứ hai, nếu <code>configHolder</code> về sau cập nhật sang chuỗi mới, method reference vẫn dính cứng vào chuỗi cũ đã chụp lúc đầu.<br/>
<em>Câu đào sâu "vì sao":</em> Làm sao chứng minh hai dạng đó khác nhau mà không đoán mò? (Chạy <code>javap -c -p</code>: bound method reference chạy biểu thức lấy đối tượng nhận, gọi <code>invokestatic Objects.requireNonNull</code> rồi truyền <code>(Ljava/lang/String;)</code> vào <code>invokedynamic</code>, trong khi lambda truyền tham chiếu tới chính <code>configHolder</code>.)<br/>
<em>Lỗi hay gặp:</em> Tưởng rằng method reference lúc nào cũng tương đương 100% với biểu thức lambda tương ứng.</li>

<li><strong>[1–2 năm] Vì sao một <code>Collector</code> tự viết có gắn <code>Characteristics.CONCURRENT</code> lại mất 30% phần tử khi chạy <code>.parallelStream()</code>, và bạn sửa thế nào?</strong><br/>
<em>Câu trả lời mẫu:</em> Khai báo <code>CONCURRENT</code> (đi cùng <code>UNORDERED</code>) báo cho khung Stream chỉ tạo <em>duy nhất một</em> thùng tích luỹ dùng chung rồi cho nhiều luồng gọi đồng thời <code>accumulator.accept()</code> mà không gọi <code>combiner</code>. Nếu thùng đó không an toàn đa luồng (như biến đếm thường hay <code>ArrayList</code>), các luồng ghi đè nhau gây mất dữ liệu. Cách sửa phổ biến nhất là <em>bỏ</em> cờ <code>CONCURRENT</code> để mỗi phân vùng có thùng riêng và gộp không khoá qua <code>combiner</code> — hoặc dùng cấu trúc đồng thời thật như <code>ConcurrentHashMap</code>.<br/>
<em>Câu đào sâu "vì sao":</em> Khi nào <code>CONCURRENT</code> mới thực sự nhanh hơn tách-và-gộp? (Chỉ khi chi phí gộp các thùng lớn trong <code>combiner</code> rất đắt — như gộp các bản đồ khổng lồ trong <code>groupingByConcurrent</code> — và mức độ tranh chấp trên cấu trúc đồng thời thấp.)<br/>
<em>Lỗi hay gặp:</em> Nghĩ rằng cờ <code>Characteristics.CONCURRENT</code> sẽ khiến khung Stream tự động bọc <code>synchronized</code> hộ thùng tích luỹ.</li>

<li><strong>[3–4 năm] Trên production có máy chủ 8 lõi CPU. Mỗi khi admin chạy báo cáo nặng dùng <code>.parallelStream()</code>, API thanh toán dùng <code>CompletableFuture.supplyAsync()</code> không liên quan lại nhảy độ trễ từ 5 ms lên 2.000 ms. Bạn chẩn đoán nguyên nhân và đề xuất kiến trúc sửa ra sao?</strong><br/>
<em>Câu trả lời mẫu:</em> Cả <code>.parallelStream()</code> và <code>CompletableFuture.supplyAsync(Supplier)</code> bản 1 tham số đều dùng chung một <code>ForkJoinPool.commonPool()</code> duy nhất toàn JVM (mặc định <code>availableProcessors() - 1 = 7</code> luồng). Khi báo cáo chiếm hết cả 7 luồng — nhất là nếu có I/O chặn hoặc vòng tính toán dài — các tác vụ thanh toán phải xếp hàng chờ và bị bỏ đói. Cách sửa: (1) truyền một <code>Executor</code> riêng cho luồng thanh toán <code>CompletableFuture.supplyAsync(task, checkoutExecutor)</code>; (2) loại bỏ hoàn toàn I/O chặn khỏi parallel stream (chuyển sang bể I/O hoặc Virtual Threads JDK 21); và (3) nếu báo cáo thật sự thuần CPU, cách ly nó vào một <code>ForkJoinPool</code> riêng dùng chung có giới hạn (ví dụ 2–3 worker) để báo cáo quản trị không bao giờ làm nghẽn lưu lượng khách hàng.<br/>
<em>Câu đào sâu "vì sao":</em> Vì sao gửi parallel stream vào một <code>ForkJoinPool</code> tự tạo lại khiến stream chạy trên bể đó thay vì <code>commonPool</code>? (Bên trong JDK, <code>ForkJoinTask.fork()</code> kiểm tra xem luồng gọi có phải <code>ForkJoinWorkerThread</code> không để chia tác vụ con vào đúng bể sở hữu luồng đó — lưu ý đây là hành vi cài đặt đã biết rộng rãi chứ không phải cam kết đặc tả chính thức, và tuyệt đối không tạo bể mới theo từng request.)<br/>
<em>Lỗi hay gặp:</em> Tăng <code>-Djava.util.concurrent.ForkJoinPool.common.parallelism=64</code> — làm vậy chỉ che tạm lỗi thiếu cách ly trong khi tăng mạnh chi phí chuyển ngữ cảnh (context switch) cho tác vụ CPU.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy đủ năm chương trình Java và tệp Node.js trong <code>chay/jvc-6-3-lab/</code> trên máy bạn bằng JDK 21 (<code>01-phieu1-lambda-ro-ri.java</code> tới <code>05-ctcache-moc6.java</code> và <code>06-node-stream-vs-java.js</code>), đồng thời biên dịch Phiếu 1 và tự đọc <code>javap -c -p -v</code>.</li>
<li>Trong <code>02-phieu2-pipeline-spliterator.java</code>, đổi <code>TreeSet</code> thành <code>new TreeSet&lt;&gt;(Comparator.reverseOrder())</code> rồi chạy <code>.stream().sorted().toList()</code> — quan sát số lần gọi <code>compareTo</code> và giải thích vì sao nguồn <code>SORTED</code> với bộ so sánh ngược không thể bỏ qua phép <code>sorted()</code> theo thứ tự tự nhiên.</li>
<li>Trong <code>05-ctcache-moc6.java</code>, thêm nhóm tiền tố thứ năm <code>"otp"</code> (hoặc tăng <code>topK</code> từ <code>3</code> lên <code>5</code>) và kiểm chứng rằng <code>bcSeq.equals(bcPar)</code> vẫn bằng <code>true</code>.</li>
<li>Hoàn thiện ghi chú Mốc 6 tại <code>docs/thong-ke-stream.md</code> và tự kiểm lại kiến thức với <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-4-quiz">Kiểm tra Chương 6</a> trước khi bước sang <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-1-tung-phien-ban">Chương 7</a>.</li>
</ol>
<p><strong>Đạt khi:</strong> Mọi phiếu sự cố chạy ra đúng kết quả trên máy bạn, <code>javap</code> xác nhận cờ <code>ACC_STATIC</code> trên <code>lambda$taoCallbackSach$1</code> và <code>Objects.requireNonNull</code> trên bound method reference, <code>05-ctcache-moc6.java</code> in <code>Khop 100% giua SEQ va PAR? true</code> với danh sách worker chỉ nằm trong <code>ForkJoinPool-1-worker-*</code>, và tệp <code>docs/thong-ke-stream.md</code> đã hoàn chỉnh.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">invokedynamic &amp; LambdaMetafactory (gọi động &amp; xưởng liên kết lambda)</span><span class="v">Lệnh bytecode JVM và nhà máy khởi động của JDK giúp liên kết lambda ở lần chạm đầu thành lớp ẩn gọn nhẹ thay vì sinh tệp <code>.class</code> tĩnh lúc biên dịch.</span></div>
<div class="kv"><span class="k">this-capture leak (rò rỉ do bắt this)</span><span class="v">Lỗi rò rỉ bộ nhớ khi lambda sống lâu đọc một trường của đối tượng (<code>this.field</code>), vô tình giữ sống cả đối tượng bọc ngoài cùng bộ đệm nặng bên trong nó.</span></div>
<div class="kv"><span class="k">Bound method reference (tham chiếu phương thức gắn sẵn đối tượng)</span><span class="v">Dạng <code>obj::method</code> định giá biểu thức <code>obj</code> ngay lúc tạo (kèm <code>Objects.requireNonNull</code>) thay vì lúc gọi thực thi.</span></div>
<div class="kv"><span class="k">Spliterator characteristics (đặc tính bộ duyệt tách đôi)</span><span class="v">Các cờ bit (<code>ORDERED</code>, <code>SIZED</code>, <code>SUBSIZED</code>, <code>SORTED</code>, <code>IMMUTABLE</code>, <code>CONCURRENT</code>…) cho động cơ Stream biết tối ưu và cách chia tải nào hợp lệ.</span></div>
<div class="kv"><span class="k">Collector.Characteristics (cờ đặc tính bộ thu thập)</span><span class="v">Các cờ (<code>CONCURRENT</code>, <code>UNORDERED</code>, <code>IDENTITY_FINISH</code>) quyết định thu thập song song có dùng chung một thùng hay bỏ qua bước <code>finisher</code> hay không.</span></div>
<div class="kv"><span class="k">Collectors.teeing (bộ thu thập rẽ nhánh, JDK 12)</span><span class="v">Collector kết hợp dựa trên <code>PairBox</code> nạp mỗi phần tử vào đồng thời hai collector hạ nguồn trong một lượt duyệt rồi gộp kết quả.</span></div>
<div class="kv"><span class="k">ForkJoinPool.commonPool() (bể luồng ăn trộm việc dùng chung)</span><span class="v">Bể luồng duy nhất toàn JVM được dùng chung bởi <code>.parallelStream()</code> và các lệnh <code>CompletableFuture.*Async()</code> mặc định.</span></div>
<div class="kv"><span class="k">Stream.mapMulti &amp; Gatherers (đẩy đa phần tử &amp; phép trung gian tuỳ biến)</span><span class="v"><code>mapMulti</code> (JDK 16) đẩy 0..N phần tử thẳng vào consumer không tạo stream con; Stream Gatherers (JEP 485, JDK 24) cho phép viết phép trung gian có trạng thái như cửa sổ trượt.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Lambda chạm tới <code>this</code> sẽ bắt trọn đối tượng bọc ngoài; hãy tách biến cục bộ trước khi đăng ký callback sống lâu, cảnh giác việc định giá sớm của bound method reference, và thay sneaky throw bằng kiểu kết quả <code>sealed</code>.</li>
<li>Các tối ưu của Stream phụ thuộc tuyệt đối vào cờ <code>Spliterator</code> và <code>StreamOpFlag</code>: <code>SIZED</code> khiến <code>count()</code> bỏ qua <code>peek()</code>, thiếu <code>ORDERED</code> làm hỏng <code>takeWhile</code> trên <code>HashSet</code>, và độ cân bằng của <code>trySplit()</code> quyết định khả năng mở rộng song song.</li>
<li>Không bao giờ gắn <code>CONCURRENT</code> cho <code>Collector</code> tự viết không an toàn luồng hay gắn <code>IDENTITY_FINISH</code> khi <code>A != R</code>; hãy gộp qua <code>combiner</code> để đạt chuẩn <code>SEQ == PAR</code> không cần khoá và dùng <code>Collectors.teeing</code> cho báo cáo hai chỉ số một lượt.</li>
<li><code>reduce</code> song song đòi hỏi phần tử trung hoà thật cùng phép toán kết hợp, và I/O chặn tuyệt đối không được chạy trong <code>.parallelStream()</code> để tránh bỏ đói <code>ForkJoinPool.commonPool()</code>.</li>
<li>Ở Mốc dự án 6, CTCache có thêm <code>Spliterator</code> tự viết cân bằng, <code>Collector</code> một lượt duyệt cách ly trên <code>ForkJoinPool</code> riêng và bộ kiểm toán AOF bằng <code>Stream.mapMulti</code> — sẵn sàng cho <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-4-quiz">Kiểm tra Chương 6</a> và <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-1-tung-phien-ban">Chương 7</a>.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/LambdaMetafactory.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — LambdaMetafactory</span><span class="lc-sub">Đặc tả chính thức về pha liên kết, bắt biến của lambda và lý do danh tính đối tượng lambda không thể dự đoán.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html" target="_blank" rel="noopener">
  <span class="lc-ico">🌊</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.util.stream</span><span class="lc-sub">Hợp đồng không can thiệp nguồn, phi trạng thái, tính kết hợp, thứ tự và quy tắc chạy song song của Stream API.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Spliterator.html" target="_blank" rel="noopener">
  <span class="lc-ico">✂️</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.util.Spliterator</span><span class="lc-sub">Định nghĩa chính xác cả 8 cờ đặc tính, quy tắc late-binding và các bất biến của <code>trySplit()</code>.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collector.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.util.stream.Collector</span><span class="lc-sub">Hợp đồng phần tử trung hoà, tính kết hợp và ý nghĩa ba cờ <code>Characteristics</code> (<code>CONCURRENT</code>, <code>UNORDERED</code>, <code>IDENTITY_FINISH</code>).</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/485" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">OpenJDK JEP 485 — Stream Gatherers (JDK 24)</span><span class="lc-sub">Cơ chế tự viết phép toán trung gian có trạng thái trong JDK 24 như <code>windowSliding</code>, <code>windowFixed</code> và <code>fold</code>.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.4 — Chapter 6 quiz|||6.4 — Kiểm tra Chương 6",
      slug: "jvc-6-4-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống về lambda invokedynamic và bắt biến, bẫy bound method reference, rò rỉ this và sneaky throw, tối ưu SIZED của Stream.count(), đặc tính Spliterator, custom Collector sai cờ CONCURRENT+UNORDERED/IDENTITY_FINISH, parallelStream nghẽn commonPool, và Stream.toList() / mapMulti / Gatherers, mỗi câu kèm chương trình chạy thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.4 · Quiz</span>
<h2>Eight questions: can you predict what lambdas, Spliterators, custom Collectors and parallel streams really do?</h2>
<p class="lead">Chapter 6 lifted the hood on Java's functional layer: how <code>javac</code> and <code>LambdaMetafactory</code> turn lambdas into hidden classes via <code>invokedynamic</code>, how bound method references and <code>this</code> captures introduce subtle traps, and how the Stream pipeline wires push-based <code>Sink</code> stages, propagates <code>Spliterator</code> flags, runs custom <code>Collector</code> characteristics, shares <code>ForkJoinPool.commonPool()</code>, and evolves from <code>Stream.toList()</code> / <code>mapMulti()</code> to JDK 24 Stream Gatherers (JEP 485). These eight scenario questions follow the chapter order (6.1, 6.2 and lab 6.3): read each program, pick your answer, then verify against the real JDK 21 output.</p>
<div class="callout ok"><p>↪ Already covered at the basics level in <a href="/courses/spring-boot/learn?lessonSlug=sb-1-3-generics-lambda">Spring Boot 1.3</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-2-1-stream-api">2.1</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-2-2-optional">2.2</a> and <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs1-on">PRO192 CS.1</a> / <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs2-on">CS.2</a>: basic functional interfaces, lambda syntax, standard Stream operators and <code>Optional</code>. This quiz tests only the JVM internals, bytecode traps, <code>Spliterator</code>/<code>Collector</code> contracts and concurrency pitfalls built in Chapter 6.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can distinguish a non-capturing lambda (reused singleton hidden class, 0 fields) from a capturing lambda (new instance per capture with synthetic <code>arg$1</code>), and explain why <code>effectively final</code> locks an array reference rather than its elements (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-1-lambda-ben-trong">lesson 6.1</a>).</li>
<li>I know why a bound method reference (<code>s::length</code>, <code>phienBan[0]::toUpperCase</code>) evaluates its receiver eagerly with <code>Objects.requireNonNull</code> and freezes the captured object, and which method references still emit synthetic <code>lambda$</code> helpers such as <code>String[]::new</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-1-lambda-ben-trong">lesson 6.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-3-lab">lab 6.3</a>).</li>
<li>I can spot how <code>() -&gt; this.maMay</code> pins a 4 MB enclosing object on the heap (fixed by copying to a local variable first), and why a generic sneaky throw bypasses <code>catch (RuntimeException)</code> and breaks Spring's default <code>@Transactional</code> rollback (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-1-lambda-ben-trong">lesson 6.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-3-lab">lab 6.3</a>).</li>
<li>I can explain why JDK 9+ <code>Stream.count()</code> skips <code>peek()</code> when <code>SIZED</code> is preserved (including after <code>map()</code>, but not after <code>filter()</code>), and how <code>flatMap()</code> short-circuits with <code>findFirst()</code> on JDK 21 (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">lesson 6.2</a>).</li>
<li>I can predict how <code>Spliterator</code> characteristics affect real pipelines: natural <code>TreeSet</code> eliding <code>sorted()</code>, <code>ArrayList</code> vs <code>LinkedList</code> <code>trySplit()</code> balance, and why <code>HashSet.stream().takeWhile(...)</code> produces an unspecified, bucket-order-dependent result (returning <code>[]</code> here only because <code>64</code> lands in bucket 0) (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">lesson 6.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-3-lab">lab 6.3</a>).</li>
<li>I can avoid the three highest-impact Stream bugs in production: lying with <code>Collector.Characteristics.CONCURRENT</code> + <code>UNORDERED</code> or <code>IDENTITY_FINISH</code>, breaking <code>reduce()</code> identity/associativity or starving <code>ForkJoinPool.commonPool()</code>, and confusing <code>Stream.toList()</code> with <code>Collectors.toUnmodifiableList()</code> / <code>Collectors.toList()</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">lesson 6.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-3-lab">lab 6.3</a>).</li>
</ul>
<p>Time limit 12 minutes, 8 questions, 1 point each. Aim for 7/8; if you score 6 or less, reopen the lesson cited in each missed explanation, run the matching program in <code>chay/jvc-6-4-quiz/</code>, and verify every line of output.</p>
<h3>Which question tests which lesson</h3>
<table>
<thead><tr><th>Question</th><th>Lesson</th><th>Topic</th></tr></thead>
<tbody>
<tr><td>1</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-1-lambda-ben-trong">6.1</a></td><td><code>invokedynamic</code> + <code>LambdaMetafactory</code>: non-capturing reuse, capturing <code>arg$1</code> hidden class, <code>effectively final</code> array</td></tr>
<tr><td>2</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-1-lambda-ben-trong">6.1</a></td><td>Bound method reference traps (eager NPE via <code>Objects.requireNonNull</code>, stale receiver) and synthetic <code>lambda$</code> for <code>String[]::new</code></td></tr>
<tr><td>3</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-1-lambda-ben-trong">6.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-3-lab">6.3</a></td><td><code>this</code> capture pinning a 4 MB object vs local-variable fix, and sneaky throw bypassing <code>catch (RuntimeException)</code></td></tr>
<tr><td>4</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">6.2</a></td><td>JDK 9+ <code>SIZED</code> optimization skipping <code>peek()</code> on <code>count()</code> (<code>map</code> vs <code>filter</code>) and <code>flatMap</code> + <code>findFirst</code> short-circuiting</td></tr>
<tr><td>5</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">6.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-3-lab">6.3</a></td><td><code>Spliterator</code> flags: <code>TreeSet</code> <code>SORTED</code> eliding <code>sorted()</code>, <code>ArrayList</code> vs <code>LinkedList</code> <code>trySplit()</code>, unordered <code>HashSet.takeWhile()</code></td></tr>
<tr><td>6</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">6.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-3-lab">6.3</a></td><td>Custom <code>Collector</code>: <code>supplier</code>/<code>combiner</code>, false <code>IDENTITY_FINISH</code> <code>ClassCastException</code>, false <code>CONCURRENT</code> + <code>UNORDERED</code> data loss, <code>Collectors.teeing</code></td></tr>
<tr><td>7</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">6.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-3-lab">6.3</a></td><td><code>parallelStream()</code> <code>reduce</code> identity/associativity bugs, <code>commonPool</code> starvation of <code>CompletableFuture</code>, custom <code>ForkJoinPool</code> isolation</td></tr>
<tr><td>8</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">6.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-3-lab">6.3</a></td><td><code>Stream.toList()</code> vs <code>Collectors.toUnmodifiableList()</code> vs <code>Collectors.toList()</code>, <code>Stream.mapMulti()</code>, and Stream Gatherers (JEP 485, JDK 24)</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — the two most-missed questions: thinking <code>Characteristics.CONCURRENT</code> makes a Collector thread-safe (Q6) and thinking <code>map().peek().count()</code> runs <code>peek()</code> (Q4).</strong> Picture parallel collection like a team tallying orders: normally, each worker gets their own private basket (created by <code>supplier</code>) and merges baskets at the end (<code>combiner</code>), compared to the whole team scribbling onto ONE shared sheet at the same time. In question 6, adding <code>CONCURRENT</code> + <code>UNORDERED</code> (<code>UNORDERED</code> is required because a <code>List</code> source is ordered — in <code>ReferencePipeline.collect</code>, the single-container branch runs ONLY when <code>CONCURRENT</code> AND (stream is unordered OR collector has <code>UNORDERED</code>); <code>CONCURRENT</code> alone on a <code>List</code> still gives each task its own container and merges them safely) does NOT add locking; it tells Stream "my container is ALREADY thread-safe, so hand ONE shared instance to every worker (<code>supplier=1, combiner=0</code>)" — turning a plain <code>int soMau++</code> into heavy silent sample loss (e.g., 155,927/200,000 lost in one run on a 10-core machine; the exact count varies with core count and scheduling). Quick reminder on <code>Collector&lt;T, A, R&gt;</code>: <code>A</code> is the mutable accumulator container type (the working basket) and <code>R</code> is the final result type; attaching <code>IDENTITY_FINISH</code> promises <code>A == R</code> so Stream skips <code>finisher</code> and casts straight to <code>R</code>. In question 4, both <code>list.stream().peek(...).count()</code> and <code>list.stream().map(...).peek(...).count()</code> run <code>peek()</code> ZERO times on JDK 9+ because <code>map()</code> is 1-to-1 and preserves <code>StreamOpFlag.SIZED</code>, allowing <code>count()</code> to read the exact size without executing the pipeline. How to avoid both: never attach <code>CONCURRENT</code> or <code>IDENTITY_FINISH</code> unless your container is genuinely thread-safe or <code>A == R</code>, and never put side effects (metrics, logging, counters) inside <code>Stream.peek()</code>.</p></div>
<h3>The chapter in one line</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lesson 6.1</span><span class="lz-t">Lambdas from the inside</span><span class="lz-d"><code>invokedynamic</code>, <code>LambdaMetafactory</code>, hidden classes, capture vs reuse, 4 method-ref kinds, <code>this</code> leaks, checked exceptions.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 6.2</span><span class="lz-t">Streams from the inside</span><span class="lz-d">Lazy push <code>Sink</code> pipeline, <code>StreamOpFlag</code> &amp; <code>Spliterator</code>, stateful ops, custom <code>Collector</code>, <code>commonPool</code>, <code>toList()</code>, <code>mapMulti()</code>, Gatherers (JEP 485).</span></div>
<div class="lz-step"><span class="lz-k">Lesson 6.3</span><span class="lz-t">Lab and milestone 6</span><span class="lz-d">Four VietShip Telemetry incident tickets plus CTCache Milestone 6 parallel telemetry, <code>Collectors.teeing</code> and <code>mapMulti</code> AOF audit.</span></div>
</div>
<div class="callout warn">
<p><strong>Beyond the 8 questions — other core Chapter 6 topics to review:</strong></p>
<ul>
<li><strong>Identity warning on lambdas (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-1-lambda-ben-trong">6.1</a>):</strong> even though HotSpot JDK 21 reuses one instance for non-capturing lambdas (question 1), JLS §15.27.4 and <code>LambdaMetafactory</code> explicitly make NO identity guarantee — never compare lambdas with <code>==</code> or lock on <code>synchronized (lambda)</code>.</li>
<li><strong><code>Serializable</code> lambdas &amp; anonymous-class <code>this$0</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-1-lambda-ben-trong">6.1</a>):</strong> casting a lambda to <code>Serializable</code> switches to <code>altMetafactory</code>, emits <code>writeReplace()</code> / <code>$deserializeLambda$()</code>, serializes every captured argument (risking secret leaks and refactor breakage). Separately, since JDK 18 <code>javac</code> omits unused <code>this$0</code> from ordinary anonymous classes, yet still retains <code>this$0</code> on <code>Serializable</code> anonymous classes.</li>
<li><strong><code>.unordered()</code>, <code>forEachOrdered()</code> &amp; unbounded <code>sorted()</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">6.2</a>):</strong> placing <code>sorted()</code> before <code>limit(5)</code> on an infinite stream buffers until <code>OutOfMemoryError</code>; calling <code>.unordered()</code> before parallel <code>distinct()</code> or <code>limit()</code> relaxes ordering barriers; and <code>parallelStream().forEach()</code> does not preserve encounter order (use <code>forEachOrdered()</code> only when order matters).</li>
<li><strong>Node.js comparison (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-1-lambda-ben-trong">6.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">6.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-3-lab">6.3</a>):</strong> JS arrow functions capture mutable variables by closure cell on the heap, whereas Java lambdas copy <code>effectively final</code> values into synthetic fields so stack frames can safely pop. Similarly, JS <code>Array.filter().map()</code> chains allocate intermediate arrays eagerly and JS Generators pull element-by-element, whereas Java Streams push elements down a fused <code>Sink</code> chain and split work across cores via <code>Spliterator.trySplit()</code>.</li>
</ul>
</div>
<h3>One shared question behind all eight</h3>
<p>Every question in this quiz checks the same senior-level reflex: <strong>what extra work does the compiler or runtime actually emit (or skip!) behind clean-looking functional syntax?</strong> A one-line lambda can reuse a singleton or silently pin a 4 MB object through <code>arg$1</code>; a bound method reference inserts an eager <code>Objects.requireNonNull</code>; a sneaky throw walks right past <code>catch (RuntimeException)</code>; <code>StreamOpFlag</code> lets <code>count()</code> skip <code>peek()</code> and <code>TreeSet</code> skip <code>sorted()</code>; a wrong <code>Collector</code> flag turns safe parallel aggregation into a data race; and one blocking <code>parallelStream()</code> can stall every <code>CompletableFuture</code> sharing <code>ForkJoinPool.commonPool()</code>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Bytecode &amp; javac</span><span class="lz-v"><code>invokedynamic</code>, <code>LambdaMetafactory</code>, synthetic <code>lambda$</code> vs direct <code>MethodHandle</code>, <code>Objects.requireNonNull</code>, type inference + erasure</span></div>
<div class="lz-layer"><span class="lz-k">Heap &amp; Object Lifetimes</span><span class="lz-v">Hidden classes (JEP 371), non-capturing singleton vs capturing <code>arg$1</code>, pinning <code>this</code> across GC</span></div>
<div class="lz-layer"><span class="lz-k">Pipeline &amp; Spliterator</span><span class="lz-v">Push <code>Sink</code> chain, <code>SIZED</code> / <code>SORTED</code> / <code>ORDERED</code> flags, <code>trySplit()</code> balance, <code>flatMap</code> cancellation</span></div>
<div class="lz-layer"><span class="lz-k">Collectors &amp; Parallelism</span><span class="lz-v"><code>CONCURRENT</code> / <code>IDENTITY_FINISH</code>, <code>teeing</code>, <code>reduce</code> laws, <code>ForkJoinPool.commonPool()</code>, <code>toList()</code>, <code>mapMulti()</code>, Gatherers</span></div>
</div>
<p>Below are the source code and real outputs of all eight questions, in order from 1 to 8 (every program lives in <code>chay/jvc-6-4-quiz/</code>; re-run everything with <code>sh chay/jvc-6-4-quiz/chay.sh</code>). All outputs were copied verbatim from real runs on the author machine (JDK 21.0.9, macOS arm64, 10 cores — race-dependent sample loss in question 6 and latency numbers in question 7 represent one run and will vary on your machine, while the core mechanism stays identical).</p>
<p><strong>Question 1</strong> — Non-capturing singleton vs capturing hidden class (<code>arg$1</code>) and <code>effectively final</code> array mutation. Command: <code>java chay/jvc-6-4-quiz/01-lambda-capture.java</code></p>
<pre><code class="language-java">import java.util.Arrays;
import java.util.function.Supplier;

class Cau01LambdaCapture {
    static Supplier&lt;String&gt; taoKhongBat() {
        return () -&gt; "OK";
    }

    static Supplier&lt;String&gt; taoCoBat(String ma) {
        return () -&gt; ma + ":OK";
    }

    public static void main(String[] args) {
        Supplier&lt;String&gt; r1 = taoKhongBat();
        Supplier&lt;String&gt; r2 = taoKhongBat();
        System.out.println("1. khong bat: r1==r2 -&gt; " + (r1 == r2)
                + " | isHidden=" + r1.getClass().isHidden()
                + " | fields=" + r1.getClass().getDeclaredFields().length);

        Supplier&lt;String&gt; c1 = taoCoBat("DH-1");
        Supplier&lt;String&gt; c2 = taoCoBat("DH-1");
        String tenTruong = Arrays.stream(c1.getClass().getDeclaredFields())
                .map(f -&gt; f.getType().getSimpleName() + " " + f.getName())
                .toList().toString();
        System.out.println("2. co bat   : c1==c2 -&gt; " + (c1 == c2)
                + " | sameClass=" + (c1.getClass() == c2.getClass())
                + " | fields=" + c1.getClass().getDeclaredFields().length
                + " " + tenTruong);

        int[] dem = {0};
        Runnable tang = () -&gt; dem[0]++;
        tang.run();
        tang.run();
        tang.run();
        System.out.println("3. int[] effectively final -&gt; dem[0]=" + dem[0]);
    }
}</code></pre>
<div class="out">1. khong bat: r1==r2 -&gt; true | isHidden=true | fields=0
2. co bat   : c1==c2 -&gt; false | sameClass=true | fields=1 [String arg$1]
3. int[] effectively final -&gt; dem[0]=3</div>
<p>Non-capturing lambdas reuse one hidden-class instance (0 fields), capturing lambdas allocate a new instance of the same hidden class per call (1 field <code>String arg$1</code>), and <code>effectively final</code> freezes the reference <code>dem</code> rather than the heap slot <code>dem[0]</code>.</p>
<p><strong>Question 2</strong> — Bound method reference traps (eager NPE and frozen receiver) plus <code>javap -p</code> showing synthetic <code>lambda$</code> for <code>String[]::new</code>. Command: <code>java chay/jvc-6-4-quiz/02-method-ref-trap.java</code></p>
<pre><code class="language-java">import java.util.function.Function;
import java.util.function.IntFunction;
import java.util.function.IntSupplier;
import java.util.function.Supplier;

class Cau02MethodRefTrap {
    public static void main(String[] args) {
        // 1. Bound method reference vs lambda on null receiver
        String s = null;
        IntSupplier lamNull = () -&gt; s.length();
        System.out.println("1a. tao lambda () -&gt; s.length() thanh cong");
        try {
            lamNull.getAsInt();
        } catch (NullPointerException e) {
            System.out.println("1b. goi lamNull.getAsInt() -&gt; " + e.getClass().getSimpleName());
        }

        try {
            IntSupplier refNull = s::length;
            System.out.println("1c. tao s::length thanh cong: " + refNull);
        } catch (NullPointerException e) {
            System.out.println("1c. tao s::length (chua goi) -&gt; " + e.getClass().getSimpleName());
        }

        // 2. Bound method reference freezes receiver at creation time
        String[] phienBan = {"v1"};
        Supplier&lt;String&gt; boundRef = phienBan[0]::toUpperCase;
        Supplier&lt;String&gt; lazyLam = () -&gt; phienBan[0].toUpperCase();
        phienBan[0] = "v2";
        System.out.println("2. boundRef=" + boundRef.get() + " | lazyLam=" + lazyLam.get());

        // 3. Static method ref vs array constructor ref (for javap inspection)
        Function&lt;String, Integer&gt; parseInt = Integer::parseInt;
        IntFunction&lt;String[]&gt; taoMang = String[]::new;
        System.out.println("3. parseInt=" + parseInt.apply("42") + " | mang.length=" + taoMang.apply(3).length);
    }
}</code></pre>
<div class="out">1a. tao lambda () -&gt; s.length() thanh cong
1b. goi lamNull.getAsInt() -&gt; NullPointerException
1c. tao s::length (chua goi) -&gt; NullPointerException
2. boundRef=V1 | lazyLam=V2
3. parseInt=42 | mang.length=3</div>
<p>Compiling and running <code>javap -p chay/jvc-6-4-quiz/build/Cau02MethodRefTrap.class</code> confirms that <code>Integer::parseInt</code> produces NO helper method while <code>String[]::new</code> generates <code>lambda$main$2(int)</code>:</p>
<div class="out">Compiled from "02-method-ref-trap.java"
class Cau02MethodRefTrap {
  Cau02MethodRefTrap();
  public static void main(java.lang.String[]);
  private static java.lang.String[] lambda$main$2(int);
  private static java.lang.String lambda$main$1(java.lang.String[]);
  private static int lambda$main$0(java.lang.String);
}</div>
<p><strong>Question 3</strong> — Capturing <code>this</code> pins a 4 MB enclosing object on the heap, and sneaky throw skips <code>catch (RuntimeException)</code>. Command: <code>java chay/jvc-6-4-quiz/03-this-and-checked.java</code></p>
<pre><code class="language-java">import java.io.IOException;
import java.lang.ref.WeakReference;
import java.util.Arrays;
import java.util.function.Supplier;

class Cau03ThisAndChecked {
    static class MayQuetAnh {
        final String maMay;
        final byte[] boDem4MB = new byte[4 * 1024 * 1024];

        MayQuetAnh(String maMay) {
            this.maMay = maMay;
        }

        Supplier&lt;String&gt; taoLoi() {
            return () -&gt; this.maMay;
        }

        Supplier&lt;String&gt; taoSach() {
            String ma = this.maMay;
            return () -&gt; ma;
        }
    }

    @SuppressWarnings("unchecked")
    static &lt;E extends Throwable&gt; void nemLen(Throwable t) throws E {
        throw (E) t;
    }

    static boolean thuGc(WeakReference&lt;?&gt; ref) throws InterruptedException {
        for (int i = 0; i &lt; 15 &amp;&amp; ref.get() != null; i++) {
            System.gc();
            Thread.sleep(20);
        }
        return ref.get() == null;
    }

    static String moTaTruong(Object obj) {
        return Arrays.stream(obj.getClass().getDeclaredFields())
                .map(f -&gt; f.getType().getSimpleName() + " " + f.getName())
                .toList().toString();
    }

    public static void main(String[] args) throws Exception {
        MayQuetAnh m1 = new MayQuetAnh("CAM-01");
        Supplier&lt;String&gt; cbLoi = m1.taoLoi();
        WeakReference&lt;MayQuetAnh&gt; ref1 = new WeakReference&lt;&gt;(m1);
        m1 = null;
        boolean gc1 = thuGc(ref1);
        System.out.println("1a. taoLoi  -&gt; fields=" + moTaTruong(cbLoi)
                + " | val=" + cbLoi.get() + " | biGc=" + gc1);

        MayQuetAnh m2 = new MayQuetAnh("CAM-02");
        Supplier&lt;String&gt; cbSach = m2.taoSach();
        WeakReference&lt;MayQuetAnh&gt; ref2 = new WeakReference&lt;&gt;(m2);
        m2 = null;
        boolean gc2 = thuGc(ref2);
        System.out.println("1b. taoSach -&gt; fields=" + moTaTruong(cbSach)
                + " | val=" + cbSach.get() + " | biGc=" + gc2);

        // 2. Sneaky throw inside Runnable bypasses catch(RuntimeException)
        Runnable tacVu = () -&gt; nemLen(new IOException("mat-ket-noi"));
        try {
            tacVu.run();
        } catch (RuntimeException e) {
            System.out.println("2. bat o catch(RuntimeException): " + e.getClass().getSimpleName());
        } catch (Exception e) {
            System.out.println("2. lot qua RuntimeException -&gt; bat o catch(Exception): "
                    + e.getClass().getSimpleName() + " (" + e.getMessage() + ")");
        }
    }
}</code></pre>
<div class="out">1a. taoLoi  -&gt; fields=[MayQuetAnh arg$1] | val=CAM-01 | biGc=false
1b. taoSach -&gt; fields=[String arg$1] | val=CAM-02 | biGc=true
2. lot qua RuntimeException -&gt; bat o catch(Exception): IOException (mat-ket-noi)</div>
<p>Extracting <code>String ma = this.maMay</code> into a local variable replaces <code>MayQuetAnh arg$1</code> with <code>String arg$1</code> so GC frees the 4 MB buffer; meanwhile sneaky throw relies on type inference (JLS §18.4 infers <code>E = RuntimeException</code> so <code>javac</code> requires no <code>catch</code>) plus erasure turning <code>(E) t</code> into a runtime no-op, leaving the raw checked <code>IOException</code> unwrapped so <code>catch (RuntimeException)</code> misses it completely.</p>
<p><strong>Question 4</strong> — JDK 9+ <code>SIZED</code> <code>count()</code> optimization skipping <code>peek()</code> (including after <code>map()</code>, but not after <code>filter()</code>) and <code>flatMap</code> + <code>findFirst</code> short-circuiting. Command: <code>java chay/jvc-6-4-quiz/04-pipeline-sized-peek.java</code></p>
<pre><code class="language-java">import java.util.List;
import java.util.OptionalInt;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.IntStream;

class Cau04PipelineSizedPeek {
    public static void main(String[] args) {
        List&lt;String&gt; ds = List.of("a", "bb", "ccc", "dddd", "eeeee");

        AtomicInteger c1 = new AtomicInteger();
        long n1 = ds.stream()
                .peek(x -&gt; c1.incrementAndGet())
                .count();

        AtomicInteger c2 = new AtomicInteger();
        long n2 = ds.stream()
                .map(String::length)
                .peek(x -&gt; c2.incrementAndGet())
                .count();

        AtomicInteger c3 = new AtomicInteger();
        long n3 = ds.stream()
                .filter(x -&gt; x.length() &gt;= 2)
                .peek(x -&gt; c3.incrementAndGet())
                .count();

        System.out.println("1a. peek().count()          -&gt; count=" + n1 + ", peekChay=" + c1.get());
        System.out.println("1b. map().peek().count()    -&gt; count=" + n2 + ", peekChay=" + c2.get());
        System.out.println("1c. filter().peek().count() -&gt; count=" + n3 + ", peekChay=" + c3.get());

        AtomicInteger phatSinh = new AtomicInteger();
        OptionalInt timThay = IntStream.rangeClosed(1, 5)
                .flatMap(n -&gt; IntStream.rangeClosed(1, 3)
                        .peek(k -&gt; phatSinh.incrementAndGet())
                        .map(k -&gt; n * 10 + k))
                .filter(v -&gt; v == 12)
                .findFirst();
        System.out.println("2. flatMap + findFirst(12)  -&gt; " + timThay
                + " | phanTuSinh=" + phatSinh.get() + "/15");
    }
}</code></pre>
<div class="out">1a. peek().count()          -&gt; count=5, peekChay=0
1b. map().peek().count()    -&gt; count=5, peekChay=0
1c. filter().peek().count() -&gt; count=4, peekChay=4
2. flatMap + findFirst(12)  -&gt; OptionalInt[12] | phanTuSinh=2/15</div>
<p><code>map()</code> preserves <code>SIZED</code> so <code>count()</code> bypasses <code>peek()</code> completely; only <code>filter()</code> clears <code>SIZED</code>. Inside <code>flatMap</code>, <code>findFirst()</code> stops after just 2 generated elements (11 and 12) out of 15.</p>
<p><strong>Question 5</strong> — <code>Spliterator</code> flags in action: <code>TreeSet</code> <code>SORTED</code> elision, <code>ArrayList</code> vs <code>LinkedList</code> <code>trySplit()</code>, and unordered <code>HashSet.takeWhile()</code>. Command: <code>java chay/jvc-6-4-quiz/05-spliterator-flags.java</code></p>
<pre><code class="language-java">import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedList;
import java.util.List;
import java.util.Set;
import java.util.Spliterator;
import java.util.TreeSet;
import java.util.concurrent.atomic.AtomicInteger;

class Cau05SpliteratorFlags {
    record MucDem(int giaTri, AtomicInteger dem) implements Comparable&lt;MucDem&gt; {
        @Override
        public int compareTo(MucDem o) {
            dem.incrementAndGet();
            return Integer.compare(this.giaTri, o.giaTri);
        }
    }

    public static void main(String[] args) {
        // 1. TreeSet (natural SORTED) elides sorted(); ArrayList must sort
        AtomicInteger demTree = new AtomicInteger();
        TreeSet&lt;MucDem&gt; cay = new TreeSet&lt;&gt;();
        for (int i = 99; i &gt;= 0; i--) {
            cay.add(new MucDem(i, demTree));
        }
        demTree.set(0); // reset after insertion
        cay.stream().sorted().toList();

        AtomicInteger demList = new AtomicInteger();
        List&lt;MucDem&gt; mang = new ArrayList&lt;&gt;();
        for (int i = 99; i &gt;= 0; i--) {
            mang.add(new MucDem(i, demList));
        }
        mang.stream().sorted().toList();
        System.out.println("1. sorted() compareTo: TreeSet(natural)=" + demTree.get()
                + " | ArrayList(100)=" + demList.get());

        // 2. trySplit() balance on 10,000 elements: ArrayList vs LinkedList
        List&lt;Integer&gt; al = new ArrayList&lt;&gt;(10_000);
        List&lt;Integer&gt; ll = new LinkedList&lt;&gt;();
        for (int i = 0; i &lt; 10_000; i++) {
            al.add(i);
            ll.add(i);
        }
        Spliterator&lt;Integer&gt; spAl = al.spliterator();
        Spliterator&lt;Integer&gt; spAlLeft = spAl.trySplit();
        Spliterator&lt;Integer&gt; spLl = ll.spliterator();
        Spliterator&lt;Integer&gt; spLlLeft = spLl.trySplit();
        System.out.println("2. trySplit(10000): ArrayList=" + spAlLeft.estimateSize() + "/" + spAl.estimateSize()
                + " | LinkedList=" + spLlLeft.estimateSize() + "/" + spLl.estimateSize());

        // 3. takeWhile(&lt;45) on HashSet (no ORDERED) vs TreeSet (ORDERED + SORTED)
        Set&lt;Integer&gt; hashSet = new HashSet&lt;&gt;(List.of(10, 20, 30, 50, 64));
        Set&lt;Integer&gt; treeSet = new TreeSet&lt;&gt;(List.of(10, 20, 30, 50, 64));
        System.out.println("3. HashSet ORDERED=" + hashSet.spliterator().hasCharacteristics(Spliterator.ORDERED)
                + " | dauTien=" + hashSet.iterator().next()
                + " | HashSet.takeWhile(&lt;45)=" + hashSet.stream().takeWhile(x -&gt; x &lt; 45).toList()
                + " | TreeSet.takeWhile(&lt;45)=" + treeSet.stream().takeWhile(x -&gt; x &lt; 45).toList());
    }
}</code></pre>
<div class="out">1. sorted() compareTo: TreeSet(natural)=0 | ArrayList(100)=99
2. trySplit(10000): ArrayList=5000/5000 | LinkedList=1024/8976
3. HashSet ORDERED=false | dauTien=64 | HashSet.takeWhile(&lt;45)=[] | TreeSet.takeWhile(&lt;45)=[10, 20, 30]</div>
<p>Natural <code>TreeSet</code> skips <code>sorted()</code> completely (0 comparisons vs 99 for TimSort reversing a descending <code>ArrayList</code>), and <code>LinkedList</code> copies a 1,024-element batch on <code>trySplit()</code>. For <code>HashSet</code>, lacking <code>ORDERED</code> means the result of <code>takeWhile(&lt;45)</code> is unspecified and depends on bucket iteration order — sequential <code>takeWhile</code> always takes a prefix in encounter order regardless of <code>ORDERED</code> (a <code>List</code> starting with <code>64</code> would also return <code>[]</code>), so <code>[]</code> is simply one possible outcome here because bucket 0 visits <code>64</code> first, not an inevitable consequence of missing <code>ORDERED</code>.</p>
<p><strong>Question 6</strong> — Custom <code>Collector</code>: valid sequential vs parallel execution, false <code>IDENTITY_FINISH</code>, false <code>CONCURRENT</code> race loss, and <code>Collectors.teeing</code>. Command: <code>java chay/jvc-6-4-quiz/06-custom-collector.java</code></p>
<pre><code class="language-java">import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Collector;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

class Cau06CustomCollector {
    static class ThungDem {
        int soMau = 0;
        long tong = 0;

        void them(int x) {
            soMau++;
            tong += x;
        }

        ThungDem gop(ThungDem khac) {
            soMau += khac.soMau;
            tong += khac.tong;
            return this;
        }
    }

    record BaoCao(int soMau, long tong) {}

    public static void main(String[] args) {
        List&lt;Integer&gt; mau = IntStream.rangeClosed(1, 200_000).boxed().toList();

        // 1. Correct custom collector: no CONCURRENT, no IDENTITY_FINISH
        AtomicInteger supSeq = new AtomicInteger();
        AtomicInteger cmbSeq = new AtomicInteger();
        Collector&lt;Integer, ThungDem, BaoCao&gt; chuanSeq = Collector.of(
                () -&gt; { supSeq.incrementAndGet(); return new ThungDem(); },
                ThungDem::them,
                (a, b) -&gt; { cmbSeq.incrementAndGet(); return a.gop(b); },
                t -&gt; new BaoCao(t.soMau, t.tong));
        BaoCao kqSeq = mau.stream().collect(chuanSeq);

        AtomicInteger supPar = new AtomicInteger();
        AtomicInteger cmbPar = new AtomicInteger();
        Collector&lt;Integer, ThungDem, BaoCao&gt; chuanPar = Collector.of(
                () -&gt; { supPar.incrementAndGet(); return new ThungDem(); },
                ThungDem::them,
                (a, b) -&gt; { cmbPar.incrementAndGet(); return a.gop(b); },
                t -&gt; new BaoCao(t.soMau, t.tong));
        BaoCao kqPar = mau.parallelStream().collect(chuanPar);
        System.out.println("1. chuan: SEQ==PAR -&gt; " + kqSeq.equals(kqPar)
                + " (" + kqSeq + ")"
                + " | seq(sup=" + supSeq.get() + ",cmb=" + cmbSeq.get() + ")"
                + " | par(sup=" + supPar.get() + ",cmb=" + cmbPar.get() + ")");

        // 2. Wrong IDENTITY_FINISH when A (ThungDem) != R (BaoCao)
        Collector&lt;Integer, ThungDem, BaoCao&gt; saiIdentity = Collector.of(
                ThungDem::new,
                ThungDem::them,
                ThungDem::gop,
                t -&gt; new BaoCao(t.soMau, t.tong),
                Collector.Characteristics.IDENTITY_FINISH);
        try {
            BaoCao kq = mau.stream().collect(saiIdentity);
            System.out.println("2. sai IDENTITY_FINISH -&gt; " + kq);
        } catch (ClassCastException e) {
            System.out.println("2. sai IDENTITY_FINISH -&gt; " + e.getClass().getSimpleName());
        }

        // 3. Wrong CONCURRENT + UNORDERED on non-thread-safe ThungDem in parallel stream (List is ordered)
        AtomicInteger supConc = new AtomicInteger();
        AtomicInteger cmbConc = new AtomicInteger();
        Collector&lt;Integer, ThungDem, BaoCao&gt; saiConcurrent = Collector.of(
                () -&gt; { supConc.incrementAndGet(); return new ThungDem(); },
                ThungDem::them,
                (a, b) -&gt; { cmbConc.incrementAndGet(); return a.gop(b); },
                t -&gt; new BaoCao(t.soMau, t.tong),
                Collector.Characteristics.CONCURRENT,
                Collector.Characteristics.UNORDERED);
        BaoCao kqConc = mau.parallelStream().collect(saiConcurrent);
        System.out.println("3. sai CONCURRENT: sup=" + supConc.get()
                + ", cmb=" + cmbConc.get()
                + " | matMau=" + (200_000 - kqConc.soMau()) + "/200000"
                + " (con=" + kqConc.soMau() + ")");

        // 4. Collectors.teeing (JDK 12): two summaries in one pass
        String tomTat = IntStream.of(10, 20, 30, 40).boxed().collect(
                Collectors.teeing(
                        Collectors.counting(),
                        Collectors.summingInt(Integer::intValue),
                        (dem, tong) -&gt; "dem=" + dem + ", tong=" + tong));
        System.out.println("4. Collectors.teeing -&gt; " + tomTat);
    }
}</code></pre>
<div class="out">1. chuan: SEQ==PAR -&gt; true (BaoCao[soMau=200000, tong=20000100000]) | seq(sup=1,cmb=0) | par(sup=64,cmb=63)
2. sai IDENTITY_FINISH -&gt; ClassCastException
3. sai CONCURRENT: sup=1, cmb=0 | matMau=155927/200000 (con=44073)
4. Collectors.teeing -&gt; dem=4, tong=100</div>
<p>Because the <code>List</code> source is ordered, attaching <code>CONCURRENT</code> + <code>UNORDERED</code> triggers the single shared <code>ThungDem</code> path (<code>sup=1, cmb=0</code> — guaranteed by the mechanism, whereas <code>CONCURRENT</code> alone on an ordered <code>List</code> would still allocate one container per task and merge via <code>combiner</code> without losing samples). In one run on a 10-core machine, that race lost 155,927/200,000 samples (a repeat run lost 163,928/200,000), while removing the flags gave each task its own container (<code>sup=64, cmb=63</code> in that 10-core run; exact task/loss counts vary with core count and scheduling) and guaranteed <code>SEQ == PAR</code>.</p>
<p><strong>Question 7</strong> — <code>reduce()</code> identity and associativity bugs in parallel, <code>ForkJoinPool.commonPool()</code> starvation on <code>CompletableFuture</code>, and isolation via a dedicated <code>ForkJoinPool</code>. Command: <code>java chay/jvc-6-4-quiz/07-parallel-commonpool.java</code></p>
<pre><code class="language-java">import java.util.List;
import java.util.Set;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ForkJoinPool;
import java.util.stream.IntStream;

class Cau07ParallelCommonPool {
    public static void main(String[] args) throws Exception {
        // 1. Non-identity and non-associative reduce in sequential vs parallel
        List&lt;Integer&gt; bonSo = List.of(10, 10, 10, 10);
        int sumSeq = bonSo.stream().reduce(100, Integer::sum);
        int sumPar = bonSo.parallelStream().reduce(100, Integer::sum);
        int subSeq = bonSo.stream().reduce(0, (a, b) -&gt; a - b);
        int subPar = bonSo.parallelStream().reduce(0, (a, b) -&gt; a - b);
        System.out.println("1a. reduce(100, sum): seq=" + sumSeq + " | par=" + sumPar);
        System.out.println("1b. reduce(0, a - b): seq=" + subSeq + " | par=" + subPar);

        // 2. commonPool parallelism and starvation on CompletableFuture.supplyAsync
        int par = ForkJoinPool.commonPool().getParallelism();
        System.out.println("2a. commonPool.parallelism=" + par
                + " (availableProcessors=" + Runtime.getRuntime().availableProcessors() + ")");

        long t0 = System.nanoTime();
        CompletableFuture.supplyAsync(() -&gt; "nhanh").join();
        double msRanh = (System.nanoTime() - t0) / 1_000_000.0;

        CountDownLatch dangChiem = new CountDownLatch(par);
        Thread keChiem = new Thread(() -&gt; IntStream.range(0, par * 2).parallel().forEach(i -&gt; {
            dangChiem.countDown();
            try { Thread.sleep(200); } catch (InterruptedException ignored) {}
        }));
        keChiem.start();
        dangChiem.await();

        long t1 = System.nanoTime();
        CompletableFuture.supplyAsync(() -&gt; "bi-doi").join();
        double msBiDoi = (System.nanoTime() - t1) / 1_000_000.0;
        keChiem.join();
        System.out.printf("2b. CompletableFuture ranh=%.2f ms | khi commonPool bi block=%.2f ms%n",
                msRanh, msBiDoi);

        // 3. Isolating a parallel stream inside a dedicated ForkJoinPool
        Set&lt;String&gt; tenLuong = ConcurrentHashMap.newKeySet();
        try (ForkJoinPool rieng = new ForkJoinPool(2)) {
            rieng.submit(() -&gt; IntStream.range(0, 1000).parallel().forEach(i -&gt; {
                tenLuong.add(Thread.currentThread().getName());
            })).join();
        }
        System.out.println("3. ForkJoinPool(2) rieng -&gt; " + tenLuong.stream().sorted().toList());
    }
}</code></pre>
<div class="out">1a. reduce(100, sum): seq=140 | par=440
1b. reduce(0, a - b): seq=-40 | par=0
2a. commonPool.parallelism=9 (availableProcessors=10)
2b. CompletableFuture ranh=1.18 ms | khi commonPool bi block=204.84 ms
3. ForkJoinPool(2) rieng -&gt; [ForkJoinPool-1-worker-1, ForkJoinPool-1-worker-2]</div>
<p>In one run on the author machine (JDK 21.0.9, 10 cores), blocking <code>commonPool</code> pushed an unrelated <code>CompletableFuture</code> from 1.18 ms to 204.84 ms (repeat run: 0.85 ms to 204.15 ms). Keep blocking I/O out of <code>parallelStream()</code> — see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-2-forkjoin-scheduled">lesson 9.2</a> and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-3-completablefuture">lesson 9.3</a> for full pool sizing.</p>
<p><strong>Question 8</strong> — <code>Stream.toList()</code> (JDK 16) vs <code>Collectors.toUnmodifiableList()</code> (JDK 10) vs <code>Collectors.toList()</code>, plus <code>Stream.mapMulti()</code> (JDK 16) and Stream Gatherers (JEP 485, JDK 24). Command: <code>java chay/jvc-6-4-quiz/08-tolist-mapmulti.java</code></p>
<pre><code class="language-java">import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.Stream;

class Cau08ToListMapMulti {
    public static void main(String[] args) {
        // 1a. Stream.toList() (JDK 16): allows null, unmodifiable ListN
        List&lt;String&gt; dsToList = Stream.of("A", null, "B").toList();
        String addToList;
        try {
            dsToList.add("C");
            addToList = "OK";
        } catch (UnsupportedOperationException e) {
            addToList = e.getClass().getSimpleName();
        }
        System.out.println("1a. Stream.toList() -&gt; " + dsToList
                + " | class=" + dsToList.getClass().getSimpleName()
                + " | add-&gt;" + addToList);

        // 1b. Collectors.toUnmodifiableList() (JDK 10): rejects null with NPE
        try {
            Stream.of("A", null, "B").collect(Collectors.toUnmodifiableList());
            System.out.println("1b. toUnmodifiableList() -&gt; OK");
        } catch (NullPointerException e) {
            System.out.println("1b. toUnmodifiableList() -&gt; " + e.getClass().getSimpleName());
        }

        // 1c. Collectors.toList(): mutable ArrayList, allows null
        List&lt;String&gt; dsCollect = Stream.of("A", null, "B").collect(Collectors.toList());
        dsCollect.add("C");
        System.out.println("1c. Collectors.toList() -&gt; " + dsCollect
                + " | class=" + dsCollect.getClass().getSimpleName());

        // 2. Stream.mapMulti (JDK 16): emit 0, 1, or 2 items without inner Stream allocation
        List&lt;String&gt; ketQua = Stream.of("10", "loi", "25")
                .&lt;String&gt;mapMulti((s, sink) -&gt; {
                    try {
                        int n = Integer.parseInt(s);
                        sink.accept("GOC:" + n);
                        sink.accept("GAP2:" + (n * 2));
                    } catch (NumberFormatException ignored) {
                        // emit 0 items for invalid token
                    }
                })
                .toList();
        System.out.println("2. mapMulti -&gt; " + ketQua);
    }
}</code></pre>
<div class="out">1a. Stream.toList() -&gt; [A, null, B] | class=ListN | add-&gt;UnsupportedOperationException
1b. toUnmodifiableList() -&gt; NullPointerException
1c. Collectors.toList() -&gt; [A, null, B, C] | class=ArrayList
2. mapMulti -&gt; [GOC:10, GAP2:20, GOC:25, GAP2:50]</div>
<p><code>Stream.toList()</code> allows <code>null</code> yet is unmodifiable (<code>ListN</code>), <code>Collectors.toUnmodifiableList()</code> rejects <code>null</code>, and <code>Stream.mapMulti()</code> pushes 0..N items without allocating inner Streams. For custom intermediate stages, JDK 24 finalized Stream Gatherers (JEP 485 — illustrative snippet only; JDK 24, not run on the author's JDK 21 machine, so there is no output block):</p>
<pre><code class="language-java">// JDK 24 (JEP 485) — not executed on JDK 21, no .out block
List&lt;List&lt;Integer&gt;&gt; batches = Stream.of(1, 2, 3, 4, 5)
        .gather(Gatherers.windowFixed(2))
        .toList(); // [[1, 2], [3, 4], [5]]</code></pre>
<p>When to choose a <code>Gatherer</code> over <code>mapMulti()</code>: use <code>mapMulti()</code> for stateless 1-to-many expansion of each element independently (emitting 0..N items without inner Streams), and switch to a <code>Gatherer</code> when the intermediate stage needs cross-element state, custom short-circuiting, or an end-of-stream flush (fixed/sliding windows, running <code>scan</code>/<code>fold</code>, deduplication by key).</p>
<h3>At work &amp; what interviewers probe ("why?")</h3>
<div class="note-ct">
<p><strong>Production failure modes behind Chapter 6:</strong></p>
<ul>
<li><strong>Long-lived callbacks / <code>Cleaner</code> actions pinning megabytes via <code>this</code>:</strong> registering <code>() -&gt; this.name</code> in a global listener registry or <code>java.lang.ref.Cleaner</code> captures <code>arg$1 = this</code>, preventing GC from ever reclaiming the entire enclosing object — and in <code>Cleaner</code>, the cleanup action itself keeps the object reachable so cleanup NEVER runs! Always copy needed fields into local variables first (question 3).</li>
<li><strong>Hidden <code>commonPool</code> starvation in Spring Boot APIs:</strong> when an admin export endpoint runs <code>orders.parallelStream().map(this::fetchRemoteTax)</code>, those blocking HTTP/DB calls occupy every worker in <code>ForkJoinPool.commonPool()</code>, spiking p99 latency on unrelated <code>CompletableFuture.supplyAsync()</code> endpoints in the same JVM (question 7).</li>
<li><strong>Mass-refactoring <code>.collect(Collectors.toList())</code> to <code>.toList()</code>:</strong> applying an IDE batch fix across a legacy codebase can trigger <code>UnsupportedOperationException</code> at runtime wherever downstream code calls <code>list.sort(...)</code>, <code>list.add(...)</code>, or assigns the list to a Hibernate/JPA managed collection (question 8).</li>
</ul>
</div>
<h4>Inside JDK 21: three source-code proofs behind Q4–Q6</h4>
<p>Rather than taking the pipeline rules on faith, read the exact lines in OpenJDK 21 (<code>java.base/java/util/stream/</code>) that govern questions 4, 5, and 6:</p>
<pre><code class="language-java">// 1) Q4 — ReduceOps.makeRefCounting() &amp; AbstractPipeline.exactOutputSizeIfKnown()
long size = helper.exactOutputSizeIfKnown(spliterator); // StreamOpFlag.SIZED.isKnown(flags) ? spliterator.getExactSizeIfKnown() : -1
if (size != -1)
    return size; // returns immediately without executing map()/peek()
return super.evaluateSequential(helper, spliterator);

// 2) Q5 — SortedOps.OfRef.opWrapSink()
if (StreamOpFlag.SORTED.isKnown(flags) &amp;&amp; isNaturalSort)
    return sink; // skips sorting completely (TreeSet natural order -&gt; 0 comparisons)
else if (StreamOpFlag.SIZED.isKnown(flags))
    return new SizedRefSortingSink&lt;&gt;(sink, comparator);

// 3) Q6 — ReferencePipeline.collect(Collector)
if (isParallel()
        &amp;&amp; (collector.characteristics().contains(Collector.Characteristics.CONCURRENT))
        &amp;&amp; (!isOrdered() || collector.characteristics().contains(Collector.Characteristics.UNORDERED))) {
    container = collector.supplier().get(); // ONE shared container (sup=1, cmb=0)
    BiConsumer&lt;A, ? super P_OUT&gt; accumulator = collector.accumulator();
    forEach(u -&gt; accumulator.accept(container, u));
} else {
    container = evaluate(ReduceOps.makeRef(collector)); // per-task containers + combiner
}
return collector.characteristics().contains(Collector.Characteristics.IDENTITY_FINISH)
       ? (R) container // unchecked cast at runtime -&gt; ClassCastException if A != R
       : collector.finisher().apply(container);</code></pre>
<ul>
<li><strong>"Why doesn't Java compile a lambda into a separate <code>.class</code> file like an anonymous inner class?"</strong> — <em>Model answer:</em> <code>javac</code> emits an <code>invokedynamic</code> instruction pointing to <code>LambdaMetafactory.metafactory()</code> plus a private helper method in the enclosing class. The JVM generates a lightweight hidden class (JEP 371) lazily on first call, avoiding JAR bloat and upfront classloading while allowing future JDK releases to optimize linkage strategy without recompiling bytecode.</li>
<li><strong>"Why did <code>list.stream().map(...).peek(log::info).count()</code> print zero log lines after upgrading from Java 8 to Java 17/21?"</strong> — <em>Model answer:</em> JDK 9 added the <code>SIZED</code> short-circuit in <code>ReduceOps.makeRefCounting()</code> shown above. Because <code>List</code> has a known size and 1-to-1 stateless ops like <code>map()</code> and <code>peek()</code> preserve <code>StreamOpFlag.SIZED</code>, <code>exactOutputSizeIfKnown()</code> returns the exact size without running the pipeline. <em>Follow-up — "What if <code>peek()</code> is placed after <code>filter()</code>?"</em>: <code>filter()</code> can drop elements so it clears <code>SIZED</code>; <code>exactOutputSizeIfKnown()</code> returns <code>-1</code>, forcing <code>count()</code> to traverse the pipeline and execute <code>peek()</code> once for each element that passes <code>filter()</code> (4 times in Q4 — whereas placing <code>peek()</code> <em>before</em> <code>filter()</code> runs it for all 5 source elements). Either way, side effects never belong in <code>peek()</code>.</li>
<li><strong>"Why doesn't <code>Collector.of(...)</code> check <code>A == R</code> at compile time when you pass <code>Characteristics.IDENTITY_FINISH</code>?"</strong> — <em>Model answer:</em> Compare the two overloads in <code>java.util.stream.Collector</code>: the 4-argument overload <code>Collector.of(Supplier&lt;R&gt;, BiConsumer&lt;R, T&gt;, BinaryOperator&lt;R&gt;, Characteristics...)</code> <em>does</em> enforce <code>A == R</code> via its generic signature and adds <code>IDENTITY_FINISH</code> automatically. By contrast, the 5-argument overload keeps <code>A</code> and <code>R</code> as separate type parameters and accepts <code>Characteristics...</code> as a runtime varargs enum array (stored in a <code>Set&lt;Characteristics&gt;</code>). Because enum values in a runtime <code>Set</code> are invisible to the Java type checker, <code>javac</code> cannot reject <code>IDENTITY_FINISH</code> when <code>A != R</code> — and the unchecked cast <code>(R) container</code> in <code>ReferencePipeline.collect</code> only fails with <code>ClassCastException</code> at runtime.</li>
<li><strong>"Why is <code>parallelStream()</code> often slower — or outright dangerous — inside a multi-user backend service?"</strong> — <em>Model answer:</em> First, splitting and merging overhead only pays off for large, CPU-bound workloads on evenly splittable sources like arrays/<code>ArrayList</code> (not <code>LinkedList</code> or small lists — verify with JMH in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">lesson 12.1</a>). Second, all parallel streams share one JVM-wide <code>ForkJoinPool.commonPool()</code> (sized to cores − 1) with <code>CompletableFuture</code>; blocking I/O inside a parallel stream starves unrelated requests across the entire server.</li>
<li><strong>"What if you use <code>Collectors.toCollection(ArrayList::new)</code> instead of <code>Collectors.toList()</code> or <code>Stream.toList()</code>?"</strong> — <em>Model answer:</em> Although <code>Collectors.toList()</code> currently returns a mutable <code>ArrayList</code>, its Javadoc explicitly gives NO guarantee on the returned list's mutability, class, or thread safety; meanwhile <code>Stream.toList()</code> returns an unmodifiable <code>ListN</code> that throws <code>UnsupportedOperationException</code> on <code>add()</code> or <code>sort()</code>. Whenever downstream code mutates the list (sorting in-place, appending items, or handing it to a Hibernate/JPA managed collection), <code>Collectors.toCollection(ArrayList::new)</code> makes the mutable <code>ArrayList</code> contract explicit and immune to future JDK changes or blind IDE refactors.</li>
</ul>
<p>Next: Chapter 7 opens with <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-1-tung-phien-ban">lesson 7.1</a> — Java 8 to 27 release by release: LTS cadence, previews, JEPs and the features interviews ask about.</p>
<p>📌 Read on in the official Javadoc and JEPs behind these questions:</p>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/LambdaMetafactory.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc: java.lang.invoke.LambdaMetafactory</span><span class="lc-sub">Linkage, capture, invocation phases, non-null receiver invariant and lambda identity rules behind questions 1–3.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc: java.util.stream Package Summary</span><span class="lc-sub">Non-interference, statelessness, associativity, Stream.count() SIZED rules and Stream.toList() behind questions 4, 7 and 8.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Spliterator.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc: java.util.Spliterator</span><span class="lc-sub">The eight Spliterator characteristics (ORDERED, SORTED, SIZED, SUBSIZED...) and trySplit() contracts behind question 5.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collector.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc: java.util.stream.Collector</span><span class="lc-sub">supplier/accumulator/combiner/finisher contracts and CONCURRENT / IDENTITY_FINISH semantics behind question 6.</span></span></a>
<a class="link-card" href="https://openjdk.org/jeps/485" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">OpenJDK JEP 485 — Stream Gatherers (JDK 24)</span><span class="lc-sub">Official specification of custom intermediate Stream operations (Gatherer &amp; Gatherers) behind question 8.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.4 · Kiểm tra</span>
<h2>Tám câu: bạn đoán được lambda, Spliterator, custom Collector và parallel stream thật sự làm gì không?</h2>
<p class="lead">Chương 6 mở nắp tầng lập trình hàm của Java: cách <code>javac</code> và <code>LambdaMetafactory</code> biến lambda thành hidden class (lớp ẩn) qua lệnh <code>invokedynamic</code>, cách bound method reference (tham chiếu phương thức gắn đối tượng) và bắt <code>this</code> tạo ra bẫy tinh vi, rồi cách đường ống Stream nối chuỗi <code>Sink</code> đẩy phần tử, lan truyền cờ đặc tính <code>Spliterator</code>, chạy các cờ của <code>Collector</code> tự viết, dùng chung <code>ForkJoinPool.commonPool()</code>, và tiến hoá từ <code>Stream.toList()</code> / <code>mapMulti()</code> tới Stream Gatherers (JEP 485, JDK 24). Tám câu tình huống này đi đúng thứ tự chương (6.1, 6.2 và lab 6.3): đọc từng chương trình, chọn đáp án, rồi đối chiếu với output chạy thật trên JDK 21.</p>
<div class="callout ok"><p>↪ Đã học phần nền ở <a href="/courses/spring-boot/learn?lessonSlug=sb-1-3-generics-lambda">Spring Boot 1.3</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-2-1-stream-api">2.1</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-2-2-optional">2.2</a> và <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs1-on">PRO192 CS.1</a> / <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs2-on">CS.2</a>: functional interface cơ bản, cú pháp lambda, thao tác Stream thường dùng và <code>Optional</code>. Bài kiểm tra này chỉ tập trung vào bên trong JVM, bẫy bytecode, hợp đồng <code>Spliterator</code>/<code>Collector</code> và lỗi đa luồng đã đi sâu ở Chương 6.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi phân biệt được lambda không bắt biến (dùng lại một đối tượng hidden class, 0 trường) với lambda bắt biến (cấp phát mới mỗi lần gọi kèm trường tổng hợp <code>arg$1</code>), và giải thích được vì sao <code>effectively final</code> khoá tham chiếu mảng chứ không khoá phần tử bên trong (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-1-lambda-ben-trong">bài 6.1</a>).</li>
<li>Tôi biết vì sao bound method reference (<code>s::length</code>, <code>phienBan[0]::toUpperCase</code>) tính biểu thức nhận ngay lúc tạo kèm <code>Objects.requireNonNull</code> và chụp cứng đối tượng cũ, cùng những loại method reference vẫn sinh hàm phụ <code>lambda$</code> như <code>String[]::new</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-1-lambda-ben-trong">bài 6.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-3-lab">lab 6.3</a>).</li>
<li>Tôi nhận ra được cách <code>() -&gt; this.maMay</code> ghim chết một đối tượng 4 MB trên heap (sửa bằng cách tách sang biến cục bộ trước), và giải thích được vì sao sneaky throw (ném lén checked exception) đi xuyên qua <code>catch (RuntimeException)</code> làm vỡ quy tắc rollback mặc định của Spring <code>@Transactional</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-1-lambda-ben-trong">bài 6.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-3-lab">lab 6.3</a>).</li>
<li>Tôi giải thích được vì sao từ JDK 9+ <code>Stream.count()</code> bỏ qua <code>peek()</code> khi cờ <code>SIZED</code> còn nguyên (kể cả sau <code>map()</code>, chỉ mất sau <code>filter()</code>), và cách <code>flatMap()</code> ngắt sớm cùng <code>findFirst()</code> trên JDK 21 (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">bài 6.2</a>).</li>
<li>Tôi đoán được tác động của cờ đặc tính <code>Spliterator</code> lên pipeline thật: <code>TreeSet</code> tự nhiên bỏ qua <code>sorted()</code>, cân bằng tách <code>trySplit()</code> của <code>ArrayList</code> so với <code>LinkedList</code>, và vì sao <code>HashSet.stream().takeWhile(...)</code> cho kết quả không được đặc tả, phụ thuộc thứ tự bucket (trả <code>[]</code> ở đây chỉ vì <code>64</code> rơi vào bucket 0) (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">bài 6.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-3-lab">lab 6.3</a>).</li>
<li>Tôi tránh được ba lỗi Stream nặng nhất khi đi làm: khai sai <code>Collector.Characteristics.CONCURRENT</code> + <code>UNORDERED</code> hoặc <code>IDENTITY_FINISH</code>, phá tính kết hợp/phần tử trung hoà của <code>reduce()</code> hay làm cạn <code>ForkJoinPool.commonPool()</code>, và nhầm lẫn giữa <code>Stream.toList()</code> với <code>Collectors.toUnmodifiableList()</code> / <code>Collectors.toList()</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">bài 6.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-3-lab">lab 6.3</a>).</li>
</ul>
<p>Thời gian 12 phút, 8 câu, mỗi câu 1 điểm. Hãy nhắm 7/8; nếu được 6 điểm trở xuống, mở lại bài ghi trong lời giải thích của từng câu sai, chạy lại chương trình tương ứng trong <code>chay/jvc-6-4-quiz/</code> rồi đối chiếu output từng dòng.</p>
<h3>Câu nào kiểm bài nào</h3>
<table>
<thead><tr><th>Câu</th><th>Bài</th><th>Chủ đề</th></tr></thead>
<tbody>
<tr><td>1</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-1-lambda-ben-trong">6.1</a></td><td><code>invokedynamic</code> + <code>LambdaMetafactory</code>: tái dùng lambda không bắt biến, hidden class có <code>arg$1</code>, mảng <code>effectively final</code></td></tr>
<tr><td>2</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-1-lambda-ben-trong">6.1</a></td><td>Bẫy bound method reference (NPE sớm nhờ <code>Objects.requireNonNull</code>, chụp cứng receiver cũ) và hàm phụ <code>lambda$</code> ở <code>String[]::new</code></td></tr>
<tr><td>3</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-1-lambda-ben-trong">6.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-3-lab">6.3</a></td><td>Bắt <code>this</code> ghim đối tượng 4 MB so với tách biến cục bộ, và sneaky throw đi xuyên qua <code>catch (RuntimeException)</code></td></tr>
<tr><td>4</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">6.2</a></td><td>Tối ưu <code>SIZED</code> từ JDK 9+ làm <code>count()</code> bỏ qua <code>peek()</code> (<code>map</code> so với <code>filter</code>) và ngắt sớm <code>flatMap</code> + <code>findFirst</code></td></tr>
<tr><td>5</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">6.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-3-lab">6.3</a></td><td>Cờ <code>Spliterator</code>: <code>TreeSet</code> <code>SORTED</code> bỏ qua <code>sorted()</code>, <code>trySplit()</code> <code>ArrayList</code> so với <code>LinkedList</code>, <code>HashSet.takeWhile()</code> không thứ tự</td></tr>
<tr><td>6</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">6.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-3-lab">6.3</a></td><td><code>Collector</code> tự viết: <code>supplier</code>/<code>combiner</code>, sai <code>IDENTITY_FINISH</code> nổ <code>ClassCastException</code>, sai <code>CONCURRENT</code> + <code>UNORDERED</code> mất mẫu, <code>Collectors.teeing</code></td></tr>
<tr><td>7</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">6.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-3-lab">6.3</a></td><td>Lỗi <code>reduce</code> sai identity/không kết hợp khi song song, <code>commonPool</code> làm đói <code>CompletableFuture</code>, cách ly bằng <code>ForkJoinPool</code> riêng</td></tr>
<tr><td>8</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">6.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-3-lab">6.3</a></td><td><code>Stream.toList()</code> so với <code>Collectors.toUnmodifiableList()</code> và <code>Collectors.toList()</code>, <code>Stream.mapMulti()</code>, và Stream Gatherers (JEP 485, JDK 24)</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — hai câu hay sai nhất: tưởng <code>Characteristics.CONCURRENT</code> giúp Collector an toàn đa luồng (Câu 6) và tưởng <code>map().peek().count()</code> vẫn chạy <code>peek()</code> (Câu 4).</strong> Hãy hình dung gom số liệu song song như kiểm đếm đơn hàng trong kho: bình thường mỗi nhân viên cầm một giỏ riêng (do <code>supplier</code> cấp) rồi gộp giỏ lại ở cuối ca (<code>combiner</code>), khác hẳn cảnh cả nhóm cùng cúi xuống ghi đè vào ĐÚNG MỘT tờ giấy chung. Ở câu 6, gắn thêm <code>CONCURRENT</code> + <code>UNORDERED</code> (bắt buộc có <code>UNORDERED</code> vì nguồn <code>List</code> vốn có thứ tự — trong <code>ReferencePipeline.collect</code>, nhánh dùng chung một thùng chỉ chạy khi có <code>CONCURRENT</code> VÀ (stream không ordered HOẶC collector có <code>UNORDERED</code>); nếu chỉ gắn <code>CONCURRENT</code> trên <code>List</code> thì Stream vẫn cấp một thùng cho mỗi tác vụ rồi gộp, không mất mẫu) KHÔNG hề thêm khoá bảo vệ; nó báo ngược lại cho Stream rằng "thùng tích luỹ của tôi ĐÃ an toàn luồng sẵn rồi, cứ đưa ĐÚNG MỘT thùng dùng chung cho mọi luồng (<code>supplier=1, combiner=0</code>)" — biến phép đếm <code>int soMau++</code> thường thành mất một phần lớn mẫu (vd 155.927/200.000 mẫu trong một lần chạy trên máy 10 lõi; con số mất đổi theo số lõi và lịch chạy). Nhắc nhanh về <code>Collector&lt;T, A, R&gt;</code>: <code>A</code> là kiểu thùng tích luỹ trung gian (giỏ làm việc) còn <code>R</code> là kiểu kết quả cuối; gắn <code>IDENTITY_FINISH</code> là cam kết <code>A == R</code> để Stream bỏ qua <code>finisher</code> và ép thẳng sang <code>R</code>. Ở câu 4, cả <code>list.stream().peek(...).count()</code> lẫn <code>list.stream().map(...).peek(...).count()</code> đều chạy <code>peek()</code> ĐÚNG 0 LẦN trên JDK 9+ vì <code>map()</code> là ánh xạ 1-đổi-1 giữ nguyên cờ <code>StreamOpFlag.SIZED</code>, giúp <code>count()</code> đọc thẳng kích thước mà không cần chạy đường ống. Cách tránh cả hai: đừng gắn <code>CONCURRENT</code> hay <code>IDENTITY_FINISH</code> trừ khi thùng thật sự thread-safe hoặc <code>A == R</code>, và tuyệt đối không đặt tác vụ phụ (đếm metric, ghi log, tăng bộ đếm) bên trong <code>Stream.peek()</code>.</p></div>
<h3>Mạch Chương 6 trong một dòng</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bài 6.1</span><span class="lz-t">Lambda từ bên trong</span><span class="lz-d"><code>invokedynamic</code>, <code>LambdaMetafactory</code>, hidden class, bắt biến vs tái dùng, 4 loại method reference, rò rỉ <code>this</code>, checked exception.</span></div>
<div class="lz-step"><span class="lz-k">Bài 6.2</span><span class="lz-t">Stream từ bên trong</span><span class="lz-d">Đường ống <code>Sink</code> đẩy lười, cờ <code>StreamOpFlag</code> &amp; <code>Spliterator</code>, thao tác có trạng thái, <code>Collector</code> tự viết, <code>commonPool</code>, <code>toList()</code>, <code>mapMulti()</code>, Gatherers (JEP 485).</span></div>
<div class="lz-step"><span class="lz-k">Bài 6.3</span><span class="lz-t">Lab và Mốc dự án 6</span><span class="lz-d">Bốn phiếu sự cố VietShip Telemetry cộng thêm CTCache Mốc 6 thống kê song song, <code>Collectors.teeing</code> và kiểm toán AOF bằng <code>mapMulti</code>.</span></div>
</div>
<div class="callout warn">
<p><strong>Ôn thêm không có trong 8 câu — các ý quan trọng khác của Chương 6:</strong></p>
<ul>
<li><strong>Cấm dựa vào danh tính đối tượng lambda (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-1-lambda-ben-trong">6.1</a>):</strong> dù HotSpot JDK 21 dùng lại một thể hiện duy nhất cho lambda không bắt biến (câu 1), JLS §15.27.4 và Javadoc của <code>LambdaMetafactory</code> ghi rõ KHÔNG cam kết danh tính — đừng bao giờ so lambda bằng <code>==</code> hay khoá <code>synchronized (lambda)</code>.</li>
<li><strong>Lambda <code>Serializable</code> và <code>this$0</code> của lớp ẩn danh (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-1-lambda-ben-trong">6.1</a>):</strong> ép lambda sang <code>Serializable</code> chuyển sang <code>altMetafactory</code>, sinh <code>writeReplace()</code> / <code>$deserializeLambda$()</code> và đóng gói mọi biến đã bắt (dễ lộ bí mật và gãy khi refactor tên hàm). Ngoài ra, từ JDK 18 <code>javac</code> bỏ trường <code>this$0</code> thừa ở lớp ẩn danh thường, nhưng vẫn giữ <code>this$0</code> ở lớp ẩn danh <code>Serializable</code>.</li>
<li><strong><code>.unordered()</code>, <code>forEachOrdered()</code> và <code>sorted()</code> trên stream vô hạn (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">6.2</a>):</strong> đặt <code>sorted()</code> trước <code>limit(5)</code> trên stream vô hạn sẽ gom mãi tới <code>OutOfMemoryError</code>; gọi <code>.unordered()</code> trước <code>distinct()</code> hoặc <code>limit()</code> song song giúp gỡ rào chắn thứ tự; và <code>parallelStream().forEach()</code> không giữ thứ tự duyệt (chỉ dùng <code>forEachOrdered()</code> khi bắt buộc cần thứ tự).</li>
<li><strong>So sánh nhanh với Node.js (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-1-lambda-ben-trong">6.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">6.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-3-lab">6.3</a>):</strong> arrow function trong JS đóng gói biến thay đổi được vào ô closure trên heap, còn lambda Java chép giá trị <code>effectively final</code> vào trường tổng hợp để stack frame thoát an toàn. Tương tự, chuỗi <code>Array.filter().map()</code> của JS cấp phát mảng trung gian ngay lập tức và JS Generator kéo từng phần tử (pull), còn Stream Java đẩy phần tử dọc chuỗi <code>Sink</code> gộp tầng (push) và chia đều việc sang nhiều lõi nhờ <code>Spliterator.trySplit()</code>.</li>
</ul>
</div>
<h3>Một câu hỏi chung sau cả tám câu</h3>
<p>Cả tám câu trong bài kiểm tra này đều đo cùng một phản xạ của kỹ sư Java 3–4 năm: <strong>đằng sau cú pháp hàm gọn gàng, trình biên dịch và JVM thật sự đang sinh thêm (hoặc bỏ qua!) những công việc nào?</strong> Một dòng lambda có thể tái dùng đối tượng duy nhất hoặc âm thầm ghim 4 MB rác qua <code>arg$1</code>; một bound method reference tự chèn <code>Objects.requireNonNull</code> chạy sớm; một hàm sneaky throw đi xuyên qua <code>catch (RuntimeException)</code>; cờ <code>StreamOpFlag</code> cho phép <code>count()</code> bỏ qua <code>peek()</code> và <code>TreeSet</code> bỏ qua <code>sorted()</code>; một cờ <code>Collector</code> khai sai biến phép gom song song an toàn thành data race; và một <code>parallelStream()</code> chặn I/O đủ làm đứng hình mọi <code>CompletableFuture</code> dùng chung <code>ForkJoinPool.commonPool()</code>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Bytecode &amp; javac</span><span class="lz-v"><code>invokedynamic</code>, <code>LambdaMetafactory</code>, hàm phụ <code>lambda$</code> so với <code>MethodHandle</code> trực tiếp, <code>Objects.requireNonNull</code>, suy luận kiểu + type erasure</span></div>
<div class="lz-layer"><span class="lz-k">Heap &amp; Vòng đời đối tượng</span><span class="lz-v">Hidden class (JEP 371), singleton không bắt biến so với <code>arg$1</code> bắt biến, ghim <code>this</code> qua GC</span></div>
<div class="lz-layer"><span class="lz-k">Pipeline &amp; Spliterator</span><span class="lz-v">Chuỗi <code>Sink</code> đẩy phần tử, cờ <code>SIZED</code> / <code>SORTED</code> / <code>ORDERED</code>, cân bằng <code>trySplit()</code>, ngắt sớm <code>flatMap</code></span></div>
<div class="lz-layer"><span class="lz-k">Collector &amp; Song song</span><span class="lz-v"><code>CONCURRENT</code> / <code>IDENTITY_FINISH</code>, <code>teeing</code>, quy luật <code>reduce</code>, <code>ForkJoinPool.commonPool()</code>, <code>toList()</code>, <code>mapMulti()</code>, Gatherers</span></div>
</div>
<p>Dưới đây là mã nguồn và output chạy thật của cả tám câu theo thứ tự từ 1 đến 8 (mọi chương trình nằm trong <code>chay/jvc-6-4-quiz/</code>; chạy lại toàn bộ bằng <code>sh chay/jvc-6-4-quiz/chay.sh</code>). Toàn bộ output được chép nguyên văn từ lần chạy thật trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi — số mẫu bị mất do race ở câu 6 và thời gian trễ ở câu 7 là kết quả của một lần chạy và sẽ xê dịch trên máy bạn, còn cơ chế cốt lõi giữ nguyên).</p>
<p><strong>Câu 1</strong> — Singleton không bắt biến so với hidden class bắt biến (<code>arg$1</code>) và sửa phần tử mảng <code>effectively final</code>. Lệnh: <code>java chay/jvc-6-4-quiz/01-lambda-capture.java</code></p>
<pre><code class="language-java">import java.util.Arrays;
import java.util.function.Supplier;

class Cau01LambdaCapture {
    static Supplier&lt;String&gt; taoKhongBat() {
        return () -&gt; "OK";
    }

    static Supplier&lt;String&gt; taoCoBat(String ma) {
        return () -&gt; ma + ":OK";
    }

    public static void main(String[] args) {
        Supplier&lt;String&gt; r1 = taoKhongBat();
        Supplier&lt;String&gt; r2 = taoKhongBat();
        System.out.println("1. khong bat: r1==r2 -&gt; " + (r1 == r2)
                + " | isHidden=" + r1.getClass().isHidden()
                + " | fields=" + r1.getClass().getDeclaredFields().length);

        Supplier&lt;String&gt; c1 = taoCoBat("DH-1");
        Supplier&lt;String&gt; c2 = taoCoBat("DH-1");
        String tenTruong = Arrays.stream(c1.getClass().getDeclaredFields())
                .map(f -&gt; f.getType().getSimpleName() + " " + f.getName())
                .toList().toString();
        System.out.println("2. co bat   : c1==c2 -&gt; " + (c1 == c2)
                + " | sameClass=" + (c1.getClass() == c2.getClass())
                + " | fields=" + c1.getClass().getDeclaredFields().length
                + " " + tenTruong);

        int[] dem = {0};
        Runnable tang = () -&gt; dem[0]++;
        tang.run();
        tang.run();
        tang.run();
        System.out.println("3. int[] effectively final -&gt; dem[0]=" + dem[0]);
    }
}</code></pre>
<div class="out">1. khong bat: r1==r2 -&gt; true | isHidden=true | fields=0
2. co bat   : c1==c2 -&gt; false | sameClass=true | fields=1 [String arg$1]
3. int[] effectively final -&gt; dem[0]=3</div>
<p>Lambda không bắt biến dùng lại một đối tượng hidden class (0 trường), lambda bắt biến cấp phát đối tượng mới từ đúng cùng một hidden class ở mỗi lần gọi (1 trường <code>String arg$1</code>), còn <code>effectively final</code> khoá tham chiếu <code>dem</code> chứ không khoá ô nhớ <code>dem[0]</code> trên heap.</p>
<p><strong>Câu 2</strong> — Bẫy bound method reference (NPE sớm và chụp cứng receiver cũ) kèm <code>javap -p</code> cho thấy hàm phụ <code>lambda$</code> ở <code>String[]::new</code>. Lệnh: <code>java chay/jvc-6-4-quiz/02-method-ref-trap.java</code></p>
<pre><code class="language-java">import java.util.function.Function;
import java.util.function.IntFunction;
import java.util.function.IntSupplier;
import java.util.function.Supplier;

class Cau02MethodRefTrap {
    public static void main(String[] args) {
        // 1. Bound method reference so voi lambda tren receiver null
        String s = null;
        IntSupplier lamNull = () -&gt; s.length();
        System.out.println("1a. tao lambda () -&gt; s.length() thanh cong");
        try {
            lamNull.getAsInt();
        } catch (NullPointerException e) {
            System.out.println("1b. goi lamNull.getAsInt() -&gt; " + e.getClass().getSimpleName());
        }

        try {
            IntSupplier refNull = s::length;
            System.out.println("1c. tao s::length thanh cong: " + refNull);
        } catch (NullPointerException e) {
            System.out.println("1c. tao s::length (chua goi) -&gt; " + e.getClass().getSimpleName());
        }

        // 2. Bound method reference chup cung receiver tai thoi diem tao
        String[] phienBan = {"v1"};
        Supplier&lt;String&gt; boundRef = phienBan[0]::toUpperCase;
        Supplier&lt;String&gt; lazyLam = () -&gt; phienBan[0].toUpperCase();
        phienBan[0] = "v2";
        System.out.println("2. boundRef=" + boundRef.get() + " | lazyLam=" + lazyLam.get());

        // 3. Tham chieu ham tinh so voi tham chieu tao mang (de soi javap)
        Function&lt;String, Integer&gt; parseInt = Integer::parseInt;
        IntFunction&lt;String[]&gt; taoMang = String[]::new;
        System.out.println("3. parseInt=" + parseInt.apply("42") + " | mang.length=" + taoMang.apply(3).length);
    }
}</code></pre>
<div class="out">1a. tao lambda () -&gt; s.length() thanh cong
1b. goi lamNull.getAsInt() -&gt; NullPointerException
1c. tao s::length (chua goi) -&gt; NullPointerException
2. boundRef=V1 | lazyLam=V2
3. parseInt=42 | mang.length=3</div>
<p>Biên dịch và chạy <code>javap -p chay/jvc-6-4-quiz/build/Cau02MethodRefTrap.class</code> xác nhận <code>Integer::parseInt</code> KHÔNG sinh hàm phụ nào còn <code>String[]::new</code> sinh <code>lambda$main$2(int)</code>:</p>
<div class="out">Compiled from "02-method-ref-trap.java"
class Cau02MethodRefTrap {
  Cau02MethodRefTrap();
  public static void main(java.lang.String[]);
  private static java.lang.String[] lambda$main$2(int);
  private static java.lang.String lambda$main$1(java.lang.String[]);
  private static int lambda$main$0(java.lang.String);
}</div>
<p><strong>Câu 3</strong> — Bắt <code>this</code> ghim đối tượng 4 MB trên heap, và sneaky throw đi xuyên qua <code>catch (RuntimeException)</code>. Lệnh: <code>java chay/jvc-6-4-quiz/03-this-and-checked.java</code></p>
<pre><code class="language-java">import java.io.IOException;
import java.lang.ref.WeakReference;
import java.util.Arrays;
import java.util.function.Supplier;

class Cau03ThisAndChecked {
    static class MayQuetAnh {
        final String maMay;
        final byte[] boDem4MB = new byte[4 * 1024 * 1024];

        MayQuetAnh(String maMay) {
            this.maMay = maMay;
        }

        Supplier&lt;String&gt; taoLoi() {
            return () -&gt; this.maMay;
        }

        Supplier&lt;String&gt; taoSach() {
            String ma = this.maMay;
            return () -&gt; ma;
        }
    }

    @SuppressWarnings("unchecked")
    static &lt;E extends Throwable&gt; void nemLen(Throwable t) throws E {
        throw (E) t;
    }

    static boolean thuGc(WeakReference&lt;?&gt; ref) throws InterruptedException {
        for (int i = 0; i &lt; 15 &amp;&amp; ref.get() != null; i++) {
            System.gc();
            Thread.sleep(20);
        }
        return ref.get() == null;
    }

    static String moTaTruong(Object obj) {
        return Arrays.stream(obj.getClass().getDeclaredFields())
                .map(f -&gt; f.getType().getSimpleName() + " " + f.getName())
                .toList().toString();
    }

    public static void main(String[] args) throws Exception {
        MayQuetAnh m1 = new MayQuetAnh("CAM-01");
        Supplier&lt;String&gt; cbLoi = m1.taoLoi();
        WeakReference&lt;MayQuetAnh&gt; ref1 = new WeakReference&lt;&gt;(m1);
        m1 = null;
        boolean gc1 = thuGc(ref1);
        System.out.println("1a. taoLoi  -&gt; fields=" + moTaTruong(cbLoi)
                + " | val=" + cbLoi.get() + " | biGc=" + gc1);

        MayQuetAnh m2 = new MayQuetAnh("CAM-02");
        Supplier&lt;String&gt; cbSach = m2.taoSach();
        WeakReference&lt;MayQuetAnh&gt; ref2 = new WeakReference&lt;&gt;(m2);
        m2 = null;
        boolean gc2 = thuGc(ref2);
        System.out.println("1b. taoSach -&gt; fields=" + moTaTruong(cbSach)
                + " | val=" + cbSach.get() + " | biGc=" + gc2);

        // 2. Sneaky throw trong Runnable lot qua catch(RuntimeException)
        Runnable tacVu = () -&gt; nemLen(new IOException("mat-ket-noi"));
        try {
            tacVu.run();
        } catch (RuntimeException e) {
            System.out.println("2. bat o catch(RuntimeException): " + e.getClass().getSimpleName());
        } catch (Exception e) {
            System.out.println("2. lot qua RuntimeException -&gt; bat o catch(Exception): "
                    + e.getClass().getSimpleName() + " (" + e.getMessage() + ")");
        }
    }
}</code></pre>
<div class="out">1a. taoLoi  -&gt; fields=[MayQuetAnh arg$1] | val=CAM-01 | biGc=false
1b. taoSach -&gt; fields=[String arg$1] | val=CAM-02 | biGc=true
2. lot qua RuntimeException -&gt; bat o catch(Exception): IOException (mat-ket-noi)</div>
<p>Tách <code>String ma = this.maMay</code> ra biến cục bộ đổi trường bắt từ <code>MayQuetAnh arg$1</code> sang <code>String arg$1</code> để GC dọn sạch bộ đệm 4 MB; còn sneaky throw dựa vào suy luận kiểu (JLS §18.4 suy luận <code>E = RuntimeException</code> để <code>javac</code> không đòi <code>catch</code>) cộng thêm type erasure khiến phép ép <code>(E) t</code> vô tác dụng lúc chạy, ném thẳng <code>IOException</code> nguyên bản không bọc nên <code>catch (RuntimeException)</code> bỏ lọt hoàn toàn.</p>
<p><strong>Câu 4</strong> — Tối ưu <code>SIZED</code> từ JDK 9+ của <code>count()</code> bỏ qua <code>peek()</code> (kể cả sau <code>map()</code>, chỉ chạy sau <code>filter()</code>) và ngắt sớm <code>flatMap</code> + <code>findFirst</code>. Lệnh: <code>java chay/jvc-6-4-quiz/04-pipeline-sized-peek.java</code></p>
<pre><code class="language-java">import java.util.List;
import java.util.OptionalInt;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.IntStream;

class Cau04PipelineSizedPeek {
    public static void main(String[] args) {
        List&lt;String&gt; ds = List.of("a", "bb", "ccc", "dddd", "eeeee");

        AtomicInteger c1 = new AtomicInteger();
        long n1 = ds.stream()
                .peek(x -&gt; c1.incrementAndGet())
                .count();

        AtomicInteger c2 = new AtomicInteger();
        long n2 = ds.stream()
                .map(String::length)
                .peek(x -&gt; c2.incrementAndGet())
                .count();

        AtomicInteger c3 = new AtomicInteger();
        long n3 = ds.stream()
                .filter(x -&gt; x.length() &gt;= 2)
                .peek(x -&gt; c3.incrementAndGet())
                .count();

        System.out.println("1a. peek().count()          -&gt; count=" + n1 + ", peekChay=" + c1.get());
        System.out.println("1b. map().peek().count()    -&gt; count=" + n2 + ", peekChay=" + c2.get());
        System.out.println("1c. filter().peek().count() -&gt; count=" + n3 + ", peekChay=" + c3.get());

        AtomicInteger phatSinh = new AtomicInteger();
        OptionalInt timThay = IntStream.rangeClosed(1, 5)
                .flatMap(n -&gt; IntStream.rangeClosed(1, 3)
                        .peek(k -&gt; phatSinh.incrementAndGet())
                        .map(k -&gt; n * 10 + k))
                .filter(v -&gt; v == 12)
                .findFirst();
        System.out.println("2. flatMap + findFirst(12)  -&gt; " + timThay
                + " | phanTuSinh=" + phatSinh.get() + "/15");
    }
}</code></pre>
<div class="out">1a. peek().count()          -&gt; count=5, peekChay=0
1b. map().peek().count()    -&gt; count=5, peekChay=0
1c. filter().peek().count() -&gt; count=4, peekChay=4
2. flatMap + findFirst(12)  -&gt; OptionalInt[12] | phanTuSinh=2/15</div>
<p><code>map()</code> giữ nguyên cờ <code>SIZED</code> nên <code>count()</code> bỏ qua <code>peek()</code> hoàn toàn; chỉ <code>filter()</code> mới xoá <code>SIZED</code>. Trong <code>flatMap</code>, <code>findFirst()</code> dừng ngay sau đúng 2 phần tử được sinh (11 và 12) trên tổng 15 phần tử.</p>
<p><strong>Câu 5</strong> — Cờ <code>Spliterator</code> thực chiến: <code>TreeSet</code> <code>SORTED</code> bỏ qua <code>sorted()</code>, <code>trySplit()</code> <code>ArrayList</code> so với <code>LinkedList</code>, và <code>HashSet.takeWhile()</code> không có thứ tự. Lệnh: <code>java chay/jvc-6-4-quiz/05-spliterator-flags.java</code></p>
<pre><code class="language-java">import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedList;
import java.util.List;
import java.util.Set;
import java.util.Spliterator;
import java.util.TreeSet;
import java.util.concurrent.atomic.AtomicInteger;

class Cau05SpliteratorFlags {
    record MucDem(int giaTri, AtomicInteger dem) implements Comparable&lt;MucDem&gt; {
        @Override
        public int compareTo(MucDem o) {
            dem.incrementAndGet();
            return Integer.compare(this.giaTri, o.giaTri);
        }
    }

    public static void main(String[] args) {
        // 1. TreeSet (SORTED tu nhien) bo qua sorted(); ArrayList phai sap xep
        AtomicInteger demTree = new AtomicInteger();
        TreeSet&lt;MucDem&gt; cay = new TreeSet&lt;&gt;();
        for (int i = 99; i &gt;= 0; i--) {
            cay.add(new MucDem(i, demTree));
        }
        demTree.set(0); // dat lai 0 sau khi nap
        cay.stream().sorted().toList();

        AtomicInteger demList = new AtomicInteger();
        List&lt;MucDem&gt; mang = new ArrayList&lt;&gt;();
        for (int i = 99; i &gt;= 0; i--) {
            mang.add(new MucDem(i, demList));
        }
        mang.stream().sorted().toList();
        System.out.println("1. sorted() compareTo: TreeSet(natural)=" + demTree.get()
                + " | ArrayList(100)=" + demList.get());

        // 2. Can bang trySplit() tren 10.000 phan tu: ArrayList vs LinkedList
        List&lt;Integer&gt; al = new ArrayList&lt;&gt;(10_000);
        List&lt;Integer&gt; ll = new LinkedList&lt;&gt;();
        for (int i = 0; i &lt; 10_000; i++) {
            al.add(i);
            ll.add(i);
        }
        Spliterator&lt;Integer&gt; spAl = al.spliterator();
        Spliterator&lt;Integer&gt; spAlLeft = spAl.trySplit();
        Spliterator&lt;Integer&gt; spLl = ll.spliterator();
        Spliterator&lt;Integer&gt; spLlLeft = spLl.trySplit();
        System.out.println("2. trySplit(10000): ArrayList=" + spAlLeft.estimateSize() + "/" + spAl.estimateSize()
                + " | LinkedList=" + spLlLeft.estimateSize() + "/" + spLl.estimateSize());

        // 3. takeWhile(&lt;45) tren HashSet (khong ORDERED) vs TreeSet (ORDERED + SORTED)
        Set&lt;Integer&gt; hashSet = new HashSet&lt;&gt;(List.of(10, 20, 30, 50, 64));
        Set&lt;Integer&gt; treeSet = new TreeSet&lt;&gt;(List.of(10, 20, 30, 50, 64));
        System.out.println("3. HashSet ORDERED=" + hashSet.spliterator().hasCharacteristics(Spliterator.ORDERED)
                + " | dauTien=" + hashSet.iterator().next()
                + " | HashSet.takeWhile(&lt;45)=" + hashSet.stream().takeWhile(x -&gt; x &lt; 45).toList()
                + " | TreeSet.takeWhile(&lt;45)=" + treeSet.stream().takeWhile(x -&gt; x &lt; 45).toList());
    }
}</code></pre>
<div class="out">1. sorted() compareTo: TreeSet(natural)=0 | ArrayList(100)=99
2. trySplit(10000): ArrayList=5000/5000 | LinkedList=1024/8976
3. HashSet ORDERED=false | dauTien=64 | HashSet.takeWhile(&lt;45)=[] | TreeSet.takeWhile(&lt;45)=[10, 20, 30]</div>
<p><code>TreeSet</code> thứ tự tự nhiên bỏ qua <code>sorted()</code> hoàn toàn (0 lần so sánh so với 99 lần TimSort đảo một đoạn giảm trên <code>ArrayList</code>), và <code>LinkedList</code> phải chép lô 1.024 phần tử khi <code>trySplit()</code>. Với <code>HashSet</code>, thiếu cờ <code>ORDERED</code> có nghĩa là kết quả <code>takeWhile(&lt;45)</code> không được đặc tả và phụ thuộc thứ tự duyệt bucket — bản thân <code>takeWhile</code> tuần tự luôn lấy tiền tố theo thứ tự duyệt bất kể có <code>ORDERED</code> hay không (một <code>List</code> đặt <code>64</code> lên đầu cũng trả <code>[]</code>), nên <code>[]</code> ở đây chỉ là một kết quả có thể xảy ra vì bucket 0 tình cờ đặt <code>64</code> đầu tiên, không phải hệ quả tất yếu của việc thiếu <code>ORDERED</code>.</p>
<p><strong>Câu 6</strong> — <code>Collector</code> tự viết: chạy chuẩn tuần tự so với song song, khai sai <code>IDENTITY_FINISH</code>, khai sai <code>CONCURRENT</code> mất mẫu, và <code>Collectors.teeing</code>. Lệnh: <code>java chay/jvc-6-4-quiz/06-custom-collector.java</code></p>
<pre><code class="language-java">import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Collector;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

class Cau06CustomCollector {
    static class ThungDem {
        int soMau = 0;
        long tong = 0;

        void them(int x) {
            soMau++;
            tong += x;
        }

        ThungDem gop(ThungDem khac) {
            soMau += khac.soMau;
            tong += khac.tong;
            return this;
        }
    }

    record BaoCao(int soMau, long tong) {}

    public static void main(String[] args) {
        List&lt;Integer&gt; mau = IntStream.rangeClosed(1, 200_000).boxed().toList();

        // 1. Collector tu viet chuan: khong gan CONCURRENT, khong gan IDENTITY_FINISH
        AtomicInteger supSeq = new AtomicInteger();
        AtomicInteger cmbSeq = new AtomicInteger();
        Collector&lt;Integer, ThungDem, BaoCao&gt; chuanSeq = Collector.of(
                () -&gt; { supSeq.incrementAndGet(); return new ThungDem(); },
                ThungDem::them,
                (a, b) -&gt; { cmbSeq.incrementAndGet(); return a.gop(b); },
                t -&gt; new BaoCao(t.soMau, t.tong));
        BaoCao kqSeq = mau.stream().collect(chuanSeq);

        AtomicInteger supPar = new AtomicInteger();
        AtomicInteger cmbPar = new AtomicInteger();
        Collector&lt;Integer, ThungDem, BaoCao&gt; chuanPar = Collector.of(
                () -&gt; { supPar.incrementAndGet(); return new ThungDem(); },
                ThungDem::them,
                (a, b) -&gt; { cmbPar.incrementAndGet(); return a.gop(b); },
                t -&gt; new BaoCao(t.soMau, t.tong));
        BaoCao kqPar = mau.parallelStream().collect(chuanPar);
        System.out.println("1. chuan: SEQ==PAR -&gt; " + kqSeq.equals(kqPar)
                + " (" + kqSeq + ")"
                + " | seq(sup=" + supSeq.get() + ",cmb=" + cmbSeq.get() + ")"
                + " | par(sup=" + supPar.get() + ",cmb=" + cmbPar.get() + ")");

        // 2. Khai sai IDENTITY_FINISH khi A (ThungDem) != R (BaoCao)
        Collector&lt;Integer, ThungDem, BaoCao&gt; saiIdentity = Collector.of(
                ThungDem::new,
                ThungDem::them,
                ThungDem::gop,
                t -&gt; new BaoCao(t.soMau, t.tong),
                Collector.Characteristics.IDENTITY_FINISH);
        try {
            BaoCao kq = mau.stream().collect(saiIdentity);
            System.out.println("2. sai IDENTITY_FINISH -&gt; " + kq);
        } catch (ClassCastException e) {
            System.out.println("2. sai IDENTITY_FINISH -&gt; " + e.getClass().getSimpleName());
        }

        // 3. Khai sai CONCURRENT + UNORDERED tren ThungDem khong an toan luong trong parallel stream (List la ordered)
        AtomicInteger supConc = new AtomicInteger();
        AtomicInteger cmbConc = new AtomicInteger();
        Collector&lt;Integer, ThungDem, BaoCao&gt; saiConcurrent = Collector.of(
                () -&gt; { supConc.incrementAndGet(); return new ThungDem(); },
                ThungDem::them,
                (a, b) -&gt; { cmbConc.incrementAndGet(); return a.gop(b); },
                t -&gt; new BaoCao(t.soMau, t.tong),
                Collector.Characteristics.CONCURRENT,
                Collector.Characteristics.UNORDERED);
        BaoCao kqConc = mau.parallelStream().collect(saiConcurrent);
        System.out.println("3. sai CONCURRENT: sup=" + supConc.get()
                + ", cmb=" + cmbConc.get()
                + " | matMau=" + (200_000 - kqConc.soMau()) + "/200000"
                + " (con=" + kqConc.soMau() + ")");

        // 4. Collectors.teeing (JDK 12): hai tong hop trong mot luot duyet
        String tomTat = IntStream.of(10, 20, 30, 40).boxed().collect(
                Collectors.teeing(
                        Collectors.counting(),
                        Collectors.summingInt(Integer::intValue),
                        (dem, tong) -&gt; "dem=" + dem + ", tong=" + tong));
        System.out.println("4. Collectors.teeing -&gt; " + tomTat);
    }
}</code></pre>
<div class="out">1. chuan: SEQ==PAR -&gt; true (BaoCao[soMau=200000, tong=20000100000]) | seq(sup=1,cmb=0) | par(sup=64,cmb=63)
2. sai IDENTITY_FINISH -&gt; ClassCastException
3. sai CONCURRENT: sup=1, cmb=0 | matMau=155927/200000 (con=44073)
4. Collectors.teeing -&gt; dem=4, tong=100</div>
<p>Vì nguồn <code>List</code> có thứ tự (<code>ORDERED</code>), việc gắn đồng thời <code>CONCURRENT</code> + <code>UNORDERED</code> mới kích hoạt nhánh dùng chung một <code>ThungDem</code> (<code>sup=1, cmb=0</code> — mang tính cơ chế; nếu chỉ gắn <code>CONCURRENT</code> trên <code>List</code> thì Stream vẫn cấp một thùng riêng cho mỗi tác vụ rồi gộp bằng <code>combiner</code>, không mất mẫu). Trong một lần chạy trên máy 10 lõi, cuộc đua đó làm mất 155.927/200.000 mẫu (lần chạy lặp mất 163.928/200.000), còn bỏ các cờ trên giúp mỗi tác vụ có thùng riêng (<code>sup=64, cmb=63</code> ở lần chạy máy 10 lõi đó; số lượng tác vụ và số mẫu mất đổi theo số lõi và lịch chạy) và đảm bảo <code>SEQ == PAR</code>.</p>
<p><strong>Câu 7</strong> — Lỗi phần tử trung hoà và tính kết hợp của <code>reduce()</code> khi song song, <code>ForkJoinPool.commonPool()</code> làm đói <code>CompletableFuture</code>, và cách ly bằng <code>ForkJoinPool</code> riêng. Lệnh: <code>java chay/jvc-6-4-quiz/07-parallel-commonpool.java</code></p>
<pre><code class="language-java">import java.util.List;
import java.util.Set;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ForkJoinPool;
import java.util.stream.IntStream;

class Cau07ParallelCommonPool {
    public static void main(String[] args) throws Exception {
        // 1. reduce sai phan tu trung hoa va khong ket hop: tuan tu vs song song
        List&lt;Integer&gt; bonSo = List.of(10, 10, 10, 10);
        int sumSeq = bonSo.stream().reduce(100, Integer::sum);
        int sumPar = bonSo.parallelStream().reduce(100, Integer::sum);
        int subSeq = bonSo.stream().reduce(0, (a, b) -&gt; a - b);
        int subPar = bonSo.parallelStream().reduce(0, (a, b) -&gt; a - b);
        System.out.println("1a. reduce(100, sum): seq=" + sumSeq + " | par=" + sumPar);
        System.out.println("1b. reduce(0, a - b): seq=" + subSeq + " | par=" + subPar);

        // 2. Do song song commonPool va tinh trang doi tren CompletableFuture.supplyAsync
        int par = ForkJoinPool.commonPool().getParallelism();
        System.out.println("2a. commonPool.parallelism=" + par
                + " (availableProcessors=" + Runtime.getRuntime().availableProcessors() + ")");

        long t0 = System.nanoTime();
        CompletableFuture.supplyAsync(() -&gt; "nhanh").join();
        double msRanh = (System.nanoTime() - t0) / 1_000_000.0;

        CountDownLatch dangChiem = new CountDownLatch(par);
        Thread keChiem = new Thread(() -&gt; IntStream.range(0, par * 2).parallel().forEach(i -&gt; {
            dangChiem.countDown();
            try { Thread.sleep(200); } catch (InterruptedException ignored) {}
        }));
        keChiem.start();
        dangChiem.await();

        long t1 = System.nanoTime();
        CompletableFuture.supplyAsync(() -&gt; "bi-doi").join();
        double msBiDoi = (System.nanoTime() - t1) / 1_000_000.0;
        keChiem.join();
        System.out.printf("2b. CompletableFuture ranh=%.2f ms | khi commonPool bi block=%.2f ms%n",
                msRanh, msBiDoi);

        // 3. Cach ly parallel stream trong mot ForkJoinPool rieng
        Set&lt;String&gt; tenLuong = ConcurrentHashMap.newKeySet();
        try (ForkJoinPool rieng = new ForkJoinPool(2)) {
            rieng.submit(() -&gt; IntStream.range(0, 1000).parallel().forEach(i -&gt; {
                tenLuong.add(Thread.currentThread().getName());
            })).join();
        }
        System.out.println("3. ForkJoinPool(2) rieng -&gt; " + tenLuong.stream().sorted().toList());
    }
}</code></pre>
<div class="out">1a. reduce(100, sum): seq=140 | par=440
1b. reduce(0, a - b): seq=-40 | par=0
2a. commonPool.parallelism=9 (availableProcessors=10)
2b. CompletableFuture ranh=1.18 ms | khi commonPool bi block=204.84 ms
3. ForkJoinPool(2) rieng -&gt; [ForkJoinPool-1-worker-1, ForkJoinPool-1-worker-2]</div>
<p>Trong một lần chạy trên máy soạn (JDK 21.0.9, 10 lõi), việc chặn <code>commonPool</code> đẩy một <code>CompletableFuture</code> không liên quan từ 1,18 ms lên 204,84 ms (lần chạy lặp: 0,85 ms lên 204,15 ms). Đừng bao giờ đưa I/O chặn vào <code>parallelStream()</code> — xem thêm định cỡ bể luồng ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-2-forkjoin-scheduled">bài 9.2</a> và <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-3-completablefuture">bài 9.3</a>.</p>
<p><strong>Câu 8</strong> — <code>Stream.toList()</code> (JDK 16) so với <code>Collectors.toUnmodifiableList()</code> (JDK 10) và <code>Collectors.toList()</code>, kèm <code>Stream.mapMulti()</code> (JDK 16) và Stream Gatherers (JEP 485, JDK 24). Lệnh: <code>java chay/jvc-6-4-quiz/08-tolist-mapmulti.java</code></p>
<pre><code class="language-java">import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.Stream;

class Cau08ToListMapMulti {
    public static void main(String[] args) {
        // 1a. Stream.toList() (JDK 16): cho phep null, ListN bat bien
        List&lt;String&gt; dsToList = Stream.of("A", null, "B").toList();
        String addToList;
        try {
            dsToList.add("C");
            addToList = "OK";
        } catch (UnsupportedOperationException e) {
            addToList = e.getClass().getSimpleName();
        }
        System.out.println("1a. Stream.toList() -&gt; " + dsToList
                + " | class=" + dsToList.getClass().getSimpleName()
                + " | add-&gt;" + addToList);

        // 1b. Collectors.toUnmodifiableList() (JDK 10): chan null bang NPE
        try {
            Stream.of("A", null, "B").collect(Collectors.toUnmodifiableList());
            System.out.println("1b. toUnmodifiableList() -&gt; OK");
        } catch (NullPointerException e) {
            System.out.println("1b. toUnmodifiableList() -&gt; " + e.getClass().getSimpleName());
        }

        // 1c. Collectors.toList(): ArrayList sua duoc, cho phep null
        List&lt;String&gt; dsCollect = Stream.of("A", null, "B").collect(Collectors.toList());
        dsCollect.add("C");
        System.out.println("1c. Collectors.toList() -&gt; " + dsCollect
                + " | class=" + dsCollect.getClass().getSimpleName());

        // 2. Stream.mapMulti (JDK 16): phat 0, 1 hoac 2 muc khong tao Stream con
        List&lt;String&gt; ketQua = Stream.of("10", "loi", "25")
                .&lt;String&gt;mapMulti((s, sink) -&gt; {
                    try {
                        int n = Integer.parseInt(s);
                        sink.accept("GOC:" + n);
                        sink.accept("GAP2:" + (n * 2));
                    } catch (NumberFormatException ignored) {
                        // phat 0 phan tu cho chuoi loi
                    }
                })
                .toList();
        System.out.println("2. mapMulti -&gt; " + ketQua);
    }
}</code></pre>
<div class="out">1a. Stream.toList() -&gt; [A, null, B] | class=ListN | add-&gt;UnsupportedOperationException
1b. toUnmodifiableList() -&gt; NullPointerException
1c. Collectors.toList() -&gt; [A, null, B, C] | class=ArrayList
2. mapMulti -&gt; [GOC:10, GAP2:20, GOC:25, GAP2:50]</div>
<p><code>Stream.toList()</code> cho phép <code>null</code> nhưng bất biến (<code>ListN</code>), <code>Collectors.toUnmodifiableList()</code> cấm <code>null</code>, còn <code>Stream.mapMulti()</code> đẩy 0..N phần tử mà không cấp phát Stream con. Với các thao tác trung gian tuỳ biến, JDK 24 chính thức hoá Stream Gatherers (JEP 485 — mã minh hoạ: JDK 24, không chạy trên JDK 21 của máy soạn, nên không có output):</p>
<pre><code class="language-java">// JDK 24 (JEP 485) — khong chay tren JDK 21 cua may soan, khong co khoi .out
List&lt;List&lt;Integer&gt;&gt; batches = Stream.of(1, 2, 3, 4, 5)
        .gather(Gatherers.windowFixed(2))
        .toList(); // [[1, 2], [3, 4], [5]]</code></pre>
<p>Khi nào nên dùng <code>Gatherer</code> thay cho <code>mapMulti()</code>: dùng <code>mapMulti()</code> khi chỉ cần bung 1-thành-nhiều không trạng thái cho từng phần tử độc lập (phát 0..N mục mà không tạo Stream con), còn chọn <code>Gatherer</code> khi bước trung gian cần giữ trạng thái xuyên nhiều phần tử, tự ngắt sớm hoặc xả phần dư lúc kết thúc stream (cửa sổ cố định/trượt, cộng dồn <code>scan</code>/<code>fold</code>, lọc trùng theo khoá).</p>
<h3>Ở công ty &amp; câu phỏng vấn viên sẽ đào sâu ("vì sao?")</h3>
<div class="note-ct">
<p><strong>Ba kiểu sự cố production gắn thẳng với Chương 6:</strong></p>
<ul>
<li><strong>Callback sống lâu / <code>Cleaner</code> ghim hàng chục MB qua <code>this</code>:</strong> đăng ký <code>() -&gt; this.name</code> vào danh sách listener toàn cục hay <code>java.lang.ref.Cleaner</code> sẽ bắt <code>arg$1 = this</code>, ngăn GC thu hồi cả đối tượng ngoài — riêng với <code>Cleaner</code>, chính hành động dọn lại giữ đối tượng luôn còn tham chiếu khiến nó KHÔNG BAO GIỜ chạy! Luôn chép trường cần dùng ra biến cục bộ trước (câu 3).</li>
<li><strong>Nghẽn ngầm <code>commonPool</code> trong API Spring Boot:</strong> khi một endpoint xuất báo cáo quản trị chạy <code>orders.parallelStream().map(this::fetchRemoteTax)</code>, các lời gọi HTTP/DB chặn đó chiếm sạch worker của <code>ForkJoinPool.commonPool()</code>, kéo độ trễ p99 của mọi endpoint dùng <code>CompletableFuture.supplyAsync()</code> trong cùng JVM tăng vọt (câu 7).</li>
<li><strong>Refactor hàng loạt <code>.collect(Collectors.toList())</code> sang <code>.toList()</code>:</strong> bấm sửa tự động toàn dự án cũ có thể làm nổ <code>UnsupportedOperationException</code> lúc chạy ở những chỗ phía sau gọi <code>list.sort(...)</code>, <code>list.add(...)</code>, hoặc gán danh sách vào collection do Hibernate/JPA quản lý (câu 8).</li>
</ul>
</div>
<h4>Bên trong JDK 21: ba đoạn mã nguồn chứng minh cho câu 4–6</h4>
<p>Thay vì chỉ tin lời khẳng định cơ chế, hãy đọc đúng ba nhánh mã nguồn trong OpenJDK 21 (<code>java.base/java/util/stream/</code>) quyết định kết quả của câu 4, câu 5 và câu 6:</p>
<pre><code class="language-java">// 1) Cau 4 — ReduceOps.makeRefCounting() &amp; AbstractPipeline.exactOutputSizeIfKnown()
long size = helper.exactOutputSizeIfKnown(spliterator); // StreamOpFlag.SIZED.isKnown(flags) ? spliterator.getExactSizeIfKnown() : -1
if (size != -1)
    return size; // tra ngay kich thuoc ma khong chay map()/peek()
return super.evaluateSequential(helper, spliterator);

// 2) Cau 5 — SortedOps.OfRef.opWrapSink()
if (StreamOpFlag.SORTED.isKnown(flags) &amp;&amp; isNaturalSort)
    return sink; // bo qua sap xep hoan toan (TreeSet tu nhien -&gt; 0 lan so sanh)
else if (StreamOpFlag.SIZED.isKnown(flags))
    return new SizedRefSortingSink&lt;&gt;(sink, comparator);

// 3) Cau 6 — ReferencePipeline.collect(Collector)
if (isParallel()
        &amp;&amp; (collector.characteristics().contains(Collector.Characteristics.CONCURRENT))
        &amp;&amp; (!isOrdered() || collector.characteristics().contains(Collector.Characteristics.UNORDERED))) {
    container = collector.supplier().get(); // DUNG MOT thung dung chung (sup=1, cmb=0)
    BiConsumer&lt;A, ? super P_OUT&gt; accumulator = collector.accumulator();
    forEach(u -&gt; accumulator.accept(container, u));
} else {
    container = evaluate(ReduceOps.makeRef(collector)); // moi tac vu mot thung rieng + combiner
}
return collector.characteristics().contains(Collector.Characteristics.IDENTITY_FINISH)
       ? (R) container // ep kieu unchecked luc chay -&gt; ClassCastException neu A != R
       : collector.finisher().apply(container);</code></pre>
<ul>
<li><strong>"Vì sao Java không biên dịch mỗi lambda thành một tệp <code>.class</code> riêng như lớp ẩn danh?"</strong> — <em>Câu trả lời mẫu:</em> <code>javac</code> chỉ phát một lệnh <code>invokedynamic</code> trỏ tới <code>LambdaMetafactory.metafactory()</code> kèm một phương thức phụ <code>private</code> trong lớp bao ngoài. JVM sinh hidden class (JEP 371) một cách lười ở lần chạm đầu tiên, tránh phình tệp JAR và chậm khởi động do nạp lớp, đồng thời cho phép các bản JDK sau đổi chiến lược liên kết mà không cần biên dịch lại bytecode cũ.</li>
<li><strong>"Vì sao <code>list.stream().map(...).peek(log::info).count()</code> in ra 0 dòng log sau khi nâng dự án từ Java 8 lên Java 17/21?"</strong> — <em>Câu trả lời mẫu:</em> JDK 9 bổ sung nhánh ngắt sớm theo cờ <code>SIZED</code> trong <code>ReduceOps.makeRefCounting()</code> ở trên. Vì <code>List</code> biết trước kích thước và các thao tác 1-đổi-1 không trạng thái như <code>map()</code> và <code>peek()</code> giữ nguyên cờ <code>StreamOpFlag.SIZED</code>, <code>exactOutputSizeIfKnown()</code> trả thẳng kích thước mà không chạy đường ống. <em>Câu hỏi đào sâu — "Nếu <code>peek()</code> đứng sau <code>filter()</code> thì sao?"</em>: <code>filter()</code> có thể loại bớt phần tử nên nó xoá cờ <code>SIZED</code>; <code>exactOutputSizeIfKnown()</code> trả <code>-1</code>, buộc <code>count()</code> phải duyệt pipeline và chạy <code>peek()</code> một lần cho mỗi phần tử lọt qua <code>filter()</code> (4 lần ở câu 4 — còn nếu đặt <code>peek()</code> <em>trước</em> <code>filter()</code> thì nó chạy đủ cho cả 5 phần tử nguồn). Dù sao đi nữa, tác vụ phụ không bao giờ được đặt trong <code>peek()</code>.</li>
<li><strong>"Vì sao <code>Collector.of(...)</code> không kiểm <code>A == R</code> lúc biên dịch khi bạn truyền <code>Characteristics.IDENTITY_FINISH</code>?"</strong> — <em>Câu trả lời mẫu:</em> Hãy so hai hàm nạp chồng trong <code>java.util.stream.Collector</code>: bản 4 tham số <code>Collector.of(Supplier&lt;R&gt;, BiConsumer&lt;R, T&gt;, BinaryOperator&lt;R&gt;, Characteristics...)</code> <em>thật sự có</em> ép <code>A == R</code> qua chữ ký generic và tự thêm sẵn <code>IDENTITY_FINISH</code>. Ngược lại, bản 5 tham số tách riêng hai tham số kiểu <code>A</code> và <code>R</code>, đồng thời nhận <code>Characteristics...</code> dưới dạng mảng varargs enum lúc chạy (lưu vào <code>Set&lt;Characteristics&gt;</code>). Vì giá trị enum trong <code>Set</code> là dữ liệu lúc chạy chứ không thuộc hệ thống kiểu của <code>javac</code>, trình biên dịch không thể chặn <code>IDENTITY_FINISH</code> khi <code>A != R</code> — phép ép unchecked <code>(R) container</code> trong <code>ReferencePipeline.collect</code> chỉ nổ <code>ClassCastException</code> lúc chạy.</li>
<li><strong>"Vì sao <code>parallelStream()</code> thường chậm hơn — thậm chí nguy hiểm — trong dịch vụ backend nhiều người dùng?"</strong> — <em>Câu trả lời mẫu:</em> Thứ nhất, chi phí chia và gộp mảnh chỉ có lãi khi dữ liệu lớn, nặng CPU và tách đều được như mảng/<code>ArrayList</code> (không phải <code>LinkedList</code> hay danh sách nhỏ — hãy đo bằng JMH ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">bài 12.1</a>). Thứ hai, mọi parallel stream dùng chung một <code>ForkJoinPool.commonPool()</code> toàn JVM (cỡ số lõi − 1) cùng với <code>CompletableFuture</code>; đưa I/O chặn vào parallel stream sẽ làm đói các request khác trên toàn máy chủ.</li>
<li><strong>"Nếu dùng <code>Collectors.toCollection(ArrayList::new)</code> thay vì <code>Collectors.toList()</code> hay <code>Stream.toList()</code> thì sao?"</strong> — <em>Câu trả lời mẫu:</em> Dù <code>Collectors.toList()</code> hiện trả về một <code>ArrayList</code> sửa được, Javadoc của nó ghi rõ KHÔNG cam kết về kiểu lớp, tính sửa được hay tính an toàn luồng; trong khi đó <code>Stream.toList()</code> trả về <code>ListN</code> bất biến sẽ ném <code>UnsupportedOperationException</code> khi gọi <code>add()</code> hoặc <code>sort()</code>. Bất cứ khi nào mã phía sau cần sửa danh sách (sắp xếp tại chỗ, thêm phần tử, hoặc đưa vào collection do Hibernate/JPA quản lý), <code>Collectors.toCollection(ArrayList::new)</code> ghi rõ cam kết <code>ArrayList</code> sửa được, an toàn trước thay đổi JDK tương lai lẫn thao tác refactor tự động của IDE.</li>
</ul>
<p>Tiếp theo: Chương 7 mở đầu bằng <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-1-tung-phien-ban">bài 7.1</a> — Java 8 → 27 từng phiên bản: nhịp LTS, preview, JEP và những tính năng phỏng vấn hay hỏi.</p>
<p>📌 Đọc thêm trong tài liệu Javadoc và JEP chính thức đằng sau các câu hỏi trên:</p>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/LambdaMetafactory.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc: java.lang.invoke.LambdaMetafactory</span><span class="lc-sub">Ba pha Linkage/Capture/Invocation, bất biến receiver khác null và quy tắc danh tính lambda đằng sau câu 1–3.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/package-summary.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc: gói java.util.stream</span><span class="lc-sub">Quy tắc non-interference, stateless, tính kết hợp, tối ưu SIZED của Stream.count() và Stream.toList() đằng sau câu 4, 7, 8.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Spliterator.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc: java.util.Spliterator</span><span class="lc-sub">Tám đặc tính Spliterator (ORDERED, SORTED, SIZED, SUBSIZED…) và hợp đồng trySplit() đằng sau câu 5.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/stream/Collector.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc: java.util.stream.Collector</span><span class="lc-sub">Hợp đồng supplier/accumulator/combiner/finisher và ngữ nghĩa cờ CONCURRENT / IDENTITY_FINISH đằng sau câu 6.</span></span></a>
<a class="link-card" href="https://openjdk.org/jeps/485" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">OpenJDK JEP 485 — Stream Gatherers (JDK 24)</span><span class="lc-sub">Đặc tả chính thức thao tác trung gian tuỳ biến (Gatherer &amp; Gatherers) đằng sau câu 8.</span></span></a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "In Cau01LambdaCapture: (1) taoKhongBat() returns () -> \"OK\" and main calls it twice (r1, r2); (2) taoCoBat(String ma) returns () -> ma + \":OK\" and main calls taoCoBat(\"DH-1\") twice (c1, c2); (3) main declares int[] dem = {0}, creates Runnable tang = () -> dem[0]++, and invokes tang.run() three times. What does the real JDK 21 run print?|||Trong Cau01LambdaCapture: (1) taoKhongBat() trả về () -> \"OK\" và main gọi 2 lần (r1, r2); (2) taoCoBat(String ma) trả về () -> ma + \":OK\" và main gọi taoCoBat(\"DH-1\") 2 lần (c1, c2); (3) main khai báo int[] dem = {0}, tạo Runnable tang = () -> dem[0]++ rồi gọi tang.run() ba lần. Lần chạy thật trên JDK 21 in ra gì?",
            "options": [
              "r1==r2 is false because every invokedynamic call allocates a fresh hidden-class object; c1==c2 is false with different generated classes; int[] dem[0] fails to compile because effectively final forbids mutating array elements|||r1==r2 là false vì mỗi lần chạy invokedynamic cấp phát một đối tượng lớp ẩn mới; c1==c2 là false và khác lớp sinh ra; int[] dem[0] báo lỗi biên dịch vì effectively final cấm sửa phần tử mảng",
              "r1==r2 is true (hidden class, 0 fields); c1==c2 is false yet sameClass is true (1 field: String arg$1); int[] dem[0] compiles and prints 3 because effectively final locks only the array reference|||r1==r2 là true (lớp ẩn hidden class, 0 trường); c1==c2 là false nhưng sameClass là true (1 trường: String arg$1); int[] dem[0] biên dịch bình thường và in 3 vì effectively final chỉ khoá tham chiếu mảng",
              "Both r1==r2 and c1==c2 are true because \"DH-1\" lives in the String Pool, letting LambdaMetafactory cache capturing lambdas with identical arguments inside ConstantCallSite; int[] dem[0] compiles and prints 3|||Cả r1==r2 lẫn c1==c2 đều là true vì chuỗi \"DH-1\" nằm trong String Pool nên LambdaMetafactory cache luôn lambda bắt cùng tham số trong ConstantCallSite; int[] dem[0] biên dịch được và in 3",
              "r1==r2 is true (isHidden=false, compiled as a regular synthetic inner class); c1==c2 is false with 2 synthetic fields (this$0 and arg$1); int[] dem[0] compiles yet prints 0 because the lambda clones the array by value|||r1==r2 là true (isHidden=false, biên dịch thành lớp lồng tổng hợp thường); c1==c2 là false với 2 trường tổng hợp (this$0 và arg$1); int[] dem[0] biên dịch được nhưng in 0 vì lambda sao chép cả mảng theo giá trị"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (real run: chay/jvc-6-4-quiz/01-lambda-capture.txt, JDK 21.0.9). (1) javac compiles each lambda into an invokedynamic instruction backed by LambdaMetafactory.metafactory(), which generates a hidden class (JEP 371, isHidden=true) at first linkage. Because () -> \"OK\" captures nothing (fields=0), HotSpot's ConstantCallSite returns a reused singleton, so r1==r2 is true in this run (though JLS §15.27.4 and LambdaMetafactory Javadoc warn never to depend on == or synchronized(lambda) in production). (2) () -> ma + \":OK\" captures local variable ma, so the hidden class has one synthetic field [String arg$1]; each call to taoCoBat(\"DH-1\") allocates a new instance of that same hidden class (c1==c2 is false, sameClass=true). (3) effectively final only forbids reassigning the local variable dem itself (e.g., dem = new int[1]); mutating the heap array element dem[0]++ is allowed and prints 3 (lesson 6.1). C is the tempting one: people remember that string literals are pooled and assume LambdaMetafactory deduplicates capturing lambdas with equal arguments — it does not. In practice: avoid allocating capturing lambdas inside ultra-hot loops if allocation shows up in JFR, and never use int[] mutation in parallel streams (use AtomicInteger or reduce/collect instead).|||B đúng (chạy thật: chay/jvc-6-4-quiz/01-lambda-capture.txt, JDK 21.0.9). (1) javac biên dịch mỗi lambda thành một lệnh invokedynamic đi qua LambdaMetafactory.metafactory(), sinh ra một hidden class (lớp ẩn, JEP 371, isHidden=true) ngay lần liên kết đầu. Vì () -> \"OK\" không bắt biến nào (fields=0), ConstantCallSite trên HotSpot trả về cùng một thể hiện dùng lại nên r1==r2 là true trong lần chạy này (dù JLS §15.27.4 và Javadoc của LambdaMetafactory cảnh báo không bao giờ được dựa vào == hay synchronized(lambda) trong code thật). (2) () -> ma + \":OK\" bắt biến cục bộ ma, nên lớp ẩn có 1 trường tổng hợp [String arg$1]; mỗi lần gọi taoCoBat(\"DH-1\") cấp phát một đối tượng mới từ đúng cùng một lớp ẩn đó (c1==c2 là false, sameClass=true). (3) effectively final chỉ cấm gán lại chính biến cục bộ dem (vd dem = new int[1]), chứ không cấm sửa ô nhớ bên trong mảng trên heap nên dem[0]++ chạy êm và in 3 (bài 6.1). C là phương án hấp dẫn nhất: nhiều người nhớ chuỗi hằng \"DH-1\" nằm trong String Pool rồi tưởng LambdaMetafactory sẽ gộp các lambda bắt cùng tham số — thực tế nó không làm vậy. Thực tế: chú ý nếu tạo lambda bắt biến trong vòng lặp cực nóng (kiểm bằng JFR), và tuyệt đối không dùng mẹo int[] để cộng dồn trong parallelStream (hãy dùng AtomicInteger hoặc reduce/collect)."
          },
          {
            "question": "In Cau02MethodRefTrap: (1) String s = null; main creates IntSupplier lamNull = () -> s.length() (then calls it), and separately creates IntSupplier refNull = s::length (without calling it yet); (2) String[] phienBan = {\"v1\"}; main creates boundRef = phienBan[0]::toUpperCase and lazyLam = () -> phienBan[0].toUpperCase(), then assigns phienBan[0] = \"v2\" and calls both; (3) javap -p inspects Integer::parseInt and String[]::new. What does the real run show?|||Trong Cau02MethodRefTrap: (1) String s = null; main tạo IntSupplier lamNull = () -> s.length() (rồi mới gọi), và riêng rẽ tạo IntSupplier refNull = s::length (chưa gọi); (2) String[] phienBan = {\"v1\"}; main tạo boundRef = phienBan[0]::toUpperCase và lazyLam = () -> phienBan[0].toUpperCase(), sau đó gán phienBan[0] = \"v2\" rồi gọi cả hai; (3) javap -p soi Integer::parseInt và String[]::new. Lần chạy thật cho thấy gì?",
            "options": [
              "Both lamNull and s::length succeed at creation and throw NullPointerException only when getAsInt() runs; both boundRef and lazyLam read \"V2\" after the update; neither method reference emits a synthetic lambda$ method|||Cả lamNull lẫn s::length đều tạo êm và chỉ ném NullPointerException khi chạy getAsInt(); cả boundRef lẫn lazyLam đều đọc \"V2\" sau khi đổi mảng; không method reference nào sinh hàm phụ lambda$",
              "Both lamNull and s::length fail with NullPointerException at creation due to javac's Objects.requireNonNull check; boundRef returns \"V1\" while lazyLam returns \"V2\"; both Integer::parseInt and String[]::new emit lambda$ helpers|||Cả lamNull lẫn s::length đều nổ NullPointerException lúc tạo do lệnh Objects.requireNonNull của javac; boundRef trả \"V1\" còn lazyLam trả \"V2\"; cả Integer::parseInt lẫn String[]::new đều sinh hàm phụ lambda$",
              "lamNull throws NPE only on call while s::length throws NPE at creation via Objects.requireNonNull; both boundRef and lazyLam freeze \"V1\" on capture; Integer::parseInt emits a lambda$ helper whereas String[]::new uses anewarray directly|||lamNull chỉ NPE khi gọi còn s::length NPE ngay lúc tạo nhờ Objects.requireNonNull; cả boundRef lẫn lazyLam đều chụp cứng \"V1\"; Integer::parseInt sinh hàm phụ lambda$ còn String[]::new dùng thẳng anewarray",
              "lamNull throws NPE only on call while s::length throws NPE at creation (Objects.requireNonNull); boundRef returns \"V1\" while lazyLam returns \"V2\"; Integer::parseInt emits no lambda$ helper whereas String[]::new emits lambda$main$2(int)|||lamNull chỉ NPE khi gọi còn s::length NPE ngay lúc tạo (Objects.requireNonNull); boundRef trả \"V1\" còn lazyLam trả \"V2\"; Integer::parseInt không sinh hàm phụ lambda$ còn String[]::new sinh lambda$main$2(int)"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (real run: chay/jvc-6-4-quiz/02-method-ref-trap.txt and 02b-javap-method-ref.txt, JDK 21.0.9). (1) A bound instance method reference (expr::method) evaluates its receiver expression ONCE at creation time and passes it as a captured argument to invokedynamic; javac inserts Objects.requireNonNull(expr) right before invokedynamic (per JLS §15.13.3 and LambdaMetafactory's non-null receiver invariant), so s::length throws NullPointerException immediately on creation, whereas () -> s.length() defers reading s until getAsInt() is invoked. (2) For the same reason, phienBan[0]::toUpperCase captures the \"v1\" String reference at creation time (returning \"V1\"), whereas () -> phienBan[0].toUpperCase() captures the array reference phienBan and reads slot 0 lazily when called (returning \"V2\"). (3) Static/instance/constructor method references like Integer::parseInt pass a direct MethodHandle (REF_invokeStatic) to LambdaMetafactory without generating a synthetic lambda$ method, whereas array constructor references like String[]::new (plus varargs adaptation and inner-class constructors) have no direct MethodHandle target so javac generates private static String[] lambda$main$2(int) executing anewarray (lesson 6.1, lab 6.3). A is the tempting one: many developers click IDE quick-fix \"Replace lambda with method reference\" assuming expr::method is 100% equivalent to () -> expr.method() — it is NOT when expr can be null or mutable!|||D đúng (chạy thật: chay/jvc-6-4-quiz/02-method-ref-trap.txt và 02b-javap-method-ref.txt, JDK 21.0.9). (1) Bound method reference (tham chiếu phương thức gắn đối tượng cụ thể, dạng expr::method) tính biểu thức nhận expr ĐÚNG MỘT LẦN ngay lúc tạo và truyền nó như tham số bắt biến vào invokedynamic; javac chèn lệnh Objects.requireNonNull(expr) ngay trước invokedynamic (theo JLS §15.13.3 và bất biến receiver khác null của LambdaMetafactory), nên s::length nổ NullPointerException ngay dòng tạo dù chưa ai gọi getAsInt(), trong khi () -> s.length() chỉ đọc s khi chạy hàm. (2) Cũng vì lý do đó, phienBan[0]::toUpperCase chụp cứng tham chiếu chuỗi \"v1\" ngay lúc tạo (trả \"V1\"), còn () -> phienBan[0].toUpperCase() bắt tham chiếu mảng phienBan và đọc ô [0] lúc gọi (trả \"V2\"). (3) Tham chiếu hàm tĩnh/phương thức/constructor như Integer::parseInt đưa thẳng MethodHandle (REF_invokeStatic) cho LambdaMetafactory mà không cần sinh hàm phụ lambda$, nhưng tham chiếu tạo mảng String[]::new (cũng như thích nghi varargs hay constructor lớp lồng) không có MethodHandle trực tiếp nên javac vẫn sinh private static String[] lambda$main$2(int) chứa lệnh anewarray (bài 6.1, lab 6.3). A là phương án hấp dẫn nhất: rất nhiều lập trình viên bấm gợi ý IDE \"Replace lambda with method reference\" và tưởng expr::method tương đương 100% với () -> expr.method() — thực tế KHÔNG tương đương khi expr có thể null hoặc thay đổi về sau!"
          },
          {
            "question": "In Cau03ThisAndChecked: (1) MayQuetAnh holds a 4 MB byte[] buffer and String maMay; taoLoi() returns () -> this.maMay while taoSach() copies String ma = this.maMay; return () -> ma;. Main stores each Supplier, nulls the MayQuetAnh reference, and runs System.gc() while checking a WeakReference. (2) A Runnable invokes a generic sneaky-throw helper nemLen(new IOException(\"mat-ket-noi\")) inside try { tacVu.run(); } catch (RuntimeException e) { ... } catch (Exception e) { ... }. What happens?|||Trong Cau03ThisAndChecked: (1) MayQuetAnh giữ mảng byte[] 4 MB và String maMay; taoLoi() trả () -> this.maMay còn taoSach() chép String ma = this.maMay; return () -> ma;. Main giữ lại từng Supplier, gán null biến MayQuetAnh rồi gọi System.gc() kiểm WeakReference. (2) Một Runnable gọi hàm sneaky throw generic nemLen(new IOException(\"mat-ket-noi\")) trong try { tacVu.run(); } catch (RuntimeException e) { ... } catch (Exception e) { ... }. Chuyện gì xảy ra?",
            "options": [
              "taoLoi captures [MayQuetAnh arg$1] pinning the 4 MB object (biGc=false); taoSach captures [String arg$1] so GC frees it (biGc=true); sneaky throw bypasses catch(RuntimeException) into catch(Exception) as IOException|||taoLoi bắt [MayQuetAnh arg$1] ghim đối tượng 4 MB (biGc=false); taoSach chỉ bắt [String arg$1] nên GC dọn được (biGc=true); sneaky throw lọt qua catch(RuntimeException) vào catch(Exception) dạng IOException",
              "Both taoLoi and taoSach capture only [String arg$1] because javac scalar-replaces final fields like this.maMay (both biGc=true); sneaky throw wraps IOException in RuntimeException so catch(RuntimeException) catches it|||Cả taoLoi lẫn taoSach đều chỉ bắt [String arg$1] vì javac tự tối ưu trường final như this.maMay (cả hai biGc=true); sneaky throw bọc IOException trong RuntimeException nên catch(RuntimeException) bắt được",
              "taoLoi captures [MayQuetAnh arg$1] (biGc=false) while taoSach captures [String arg$1] (biGc=true); sneaky throw is caught by catch(RuntimeException) because Runnable.run() forbids checked exceptions at bytecode level|||taoLoi bắt [MayQuetAnh arg$1] (biGc=false) còn taoSach bắt [String arg$1] (biGc=true); sneaky throw bị catch(RuntimeException) bắt vì Runnable.run() cấm ném checked exception ngay ở tầng bytecode",
              "Both taoLoi and taoSach capture [MayQuetAnh arg$1] (both biGc=false) because lambdas inside instance methods always retain this; sneaky throw fails with VerifyError when the JVM verifies Runnable.run()|||Cả taoLoi lẫn taoSach đều bắt [MayQuetAnh arg$1] (cả hai biGc=false) vì lambda trong phương thức thể hiện luôn giữ this; sneaky throw nổ VerifyError khi JVM kiểm định bytecode của Runnable.run()"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (real run: chay/jvc-6-4-quiz/03-this-and-checked.txt, JDK 21.0.9). (1) Inside a lambda, reading an instance field this.maMay (even without writing \"this.\") makes javac emit an instance synthetic method capturing the entire enclosing object [MayQuetAnh arg$1]. As long as the callback lives in a cache, listener list, or Cleaner, the 4 MB boDem4MB buffer stays pinned on the heap (biGc=false). Copying String ma = this.maMay into a local variable first lets javac emit a static synthetic method capturing only [String arg$1], so MayQuetAnh and its 4 MB buffer are reclaimed immediately (biGc=true) (lesson 6.1, lab 6.3). (2) At the call site, Java type inference (JLS §18.4, for a type variable appearing only in a throws clause) infers E as RuntimeException so javac does not demand a try/catch; type erasure then turns the unchecked cast (E) t into a runtime no-op (leaving the original IOException completely unwrapped), and the JVM does not enforce checked exceptions at bytecode level! Therefore the raw IOException skips catch (RuntimeException) and lands in catch (Exception) — which in Spring Boot breaks @Transactional's default rollback rule (only RuntimeException and Error roll back by default). C is the tempting one: it gets the this memory leak right, yet believes the JVM enforces checked-exception rules on Runnable.run(). In practice: extract needed fields to local variables before returning long-lived callbacks, and wrap checked exceptions in UncheckedIOException or a sealed Result type instead of sneaky throw.|||A đúng (chạy thật: chay/jvc-6-4-quiz/03-this-and-checked.txt, JDK 21.0.9). (1) Trong lambda, chỉ cần đọc một trường thể hiện this.maMay (kể cả khi bỏ chữ \"this.\") là javac sinh phương thức phụ không tĩnh bắt trọn cả đối tượng ngoài [MayQuetAnh arg$1]. Hễ callback đó còn sống trong cache, danh sách listener hay Cleaner, mảng 4 MB boDem4MB sẽ bị ghim chết trên heap (biGc=false). Tách String ma = this.maMay ra biến cục bộ trước giúp javac sinh phương thức phụ static chỉ bắt đúng [String arg$1], nên MayQuetAnh và 4 MB rác được GC thu hồi ngay (biGc=true) (bài 6.1, lab 6.3). (2) Ở điểm gọi, cơ chế suy luận kiểu (JLS §18.4 cho biến kiểu chỉ xuất hiện trong mệnh đề throws) suy luận E thành RuntimeException để javac không đòi catch; sau đó type erasure khiến phép ép unchecked (E) t không có tác dụng lúc chạy (giữ nguyên IOException gốc mà không bọc), và JVM không kiểm tra checked exception ở tầng bytecode! Do đó IOException nguyên bản đi xuyên qua catch (RuntimeException) rồi rơi xuống catch (Exception) — trong Spring Boot điều này phá vỡ quy tắc rollback mặc định của @Transactional (mặc định chỉ rollback khi gặp RuntimeException hoặc Error). C là phương án hấp dẫn nhất: nó nắm đúng bẫy rò rỉ this nhưng lại tưởng JVM ép kiểm tra checked exception trên Runnable.run(). Thực tế: luôn tách trường cần dùng ra biến cục bộ trước khi tạo callback sống lâu, và bọc checked exception vào UncheckedIOException hoặc kiểu sealed Result thay vì sneaky throw."
          },
          {
            "question": "In Cau04PipelineSizedPeek: (1) List<String> ds has 5 strings (\"a\"..\"eeeee\"); main runs (1a) ds.stream().peek(c1).count(), (1b) ds.stream().map(String::length).peek(c2).count(), and (1c) ds.stream().filter(x -> x.length() >= 2).peek(c3).count(). (2) IntStream.rangeClosed(1, 5).flatMap(n -> IntStream.rangeClosed(1, 3).peek(phatSinh).map(k -> n * 10 + k)).filter(v -> v == 12).findFirst() runs on JDK 21. What does the real run print?|||Trong Cau04PipelineSizedPeek: (1) List<String> ds gồm 5 chuỗi (\"a\"..\"eeeee\"); main chạy (1a) ds.stream().peek(c1).count(), (1b) ds.stream().map(String::length).peek(c2).count(), và (1c) ds.stream().filter(x -> x.length() >= 2).peek(c3).count(). (2) IntStream.rangeClosed(1, 5).flatMap(n -> IntStream.rangeClosed(1, 3).peek(phatSinh).map(k -> n * 10 + k)).filter(v -> v == 12).findFirst() chạy trên JDK 21. Lần chạy thật in ra gì?",
            "options": [
              "c1=5 (count=5), c2=5 (count=5), c3=4 (count=4) because count() is a terminal op that pulls every element through peek(); flatMap drains all 15 elements before findFirst() returns OptionalInt[12]|||c1=5 (count=5), c2=5 (count=5), c3=4 (count=4) vì count() là thao tác kết thúc luôn kéo mọi phần tử qua peek(); flatMap chạy hết 15 phần tử rồi findFirst() mới trả OptionalInt[12]",
              "c1=0 (count=5), c2=5 (count=5), c3=4 (count=4) because map() clears SIZED while raw peek() keeps it; flatMap finishes the entire n=1 inner stream (3/15 elements) before findFirst() stops|||c1=0 (count=5), c2=5 (count=5), c3=4 (count=4) vì map() xoá cờ SIZED còn peek() trần giữ nguyên; flatMap chạy trọn stream con n=1 (3/15 phần tử) rồi findFirst() mới dừng",
              "c1=0 (count=5), c2=0 (count=5), c3=4 (count=4) because JDK 9+ count() skips peek() while SIZED holds (map keeps SIZED, filter clears it); flatMap + findFirst(12) stops after 2/15 elements|||c1=0 (count=5), c2=0 (count=5), c3=4 (count=4) vì từ JDK 9+ count() bỏ qua peek() khi còn SIZED (map giữ SIZED, filter xoá SIZED); flatMap + findFirst(12) dừng sau đúng 2/15 phần tử",
              "c1=0 (count=5), c2=0 (count=5), c3=0 (count=4) because peek() is a debug-only Sink disabled unless -ea assertions are enabled; flatMap + findFirst(12) short-circuits after 2/15 elements|||c1=0 (count=5), c2=0 (count=5), c3=0 (count=4) vì peek() là Sink chỉ phục vụ debug nên JVM tắt trừ khi bật cờ -ea; flatMap + findFirst(12) ngắt sớm sau đúng 2/15 phần tử"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (real run: chay/jvc-6-4-quiz/04-pipeline-sized-peek.txt, JDK 21.0.9). (1) Since JDK 9, Stream.count() checks if the pipeline still carries StreamOpFlag.SIZED (meaning exactOutputSizeIfKnown() != -1 in ReduceOps.makeRefCounting()). A List spliterator starts SIZED, and 1-to-1 stateless operations like peek() and map() preserve SIZED, so count() returns 5 directly without wiring or running any Sink — c1=0 and c2=0! By contrast, filter() can drop elements, so it clears SIZED, forcing count() to traverse the pipeline and execute peek() 4 times on the surviving elements (c3=4) (lesson 6.2, lab 6.3). (2) On JDK 10+, flatMap() cooperates with Sink.cancellationRequested(), so once n=1, k=1 (11) fails and n=1, k=2 (12) matches findFirst(), the inner IntStream stops immediately after only 2/15 elements (not even finishing k=3!). B is the tempting one: many people remember the JDK 9 count() optimization for raw stream().peek().count(), yet wrongly think map() breaks SIZED or think flatMap must drain the entire current inner stream before stopping. In practice: NEVER put side effects (counters, metrics, logging, DB writes) inside peek() — Javadoc explicitly permits Stream implementations to elide peek() whenever element values are not needed for the terminal result.|||C đúng (chạy thật: chay/jvc-6-4-quiz/04-pipeline-sized-peek.txt, JDK 21.0.9). (1) Từ JDK 9 trở đi, Stream.count() kiểm tra xem pipeline còn giữ cờ StreamOpFlag.SIZED hay không (tức exactOutputSizeIfKnown() != -1 trong ReduceOps.makeRefCounting()). Spliterator của List ban đầu có cờ SIZED, và các thao tác 1-đổi-1 như peek() lẫn map() đều giữ nguyên SIZED, nên count() trả ngay con số 5 mà không cần nối hay chạy bất kỳ Sink nào — kết quả c1=0 và c2=0! Ngược lại, filter() có thể loại bớt phần tử nên nó xoá cờ SIZED, buộc count() phải duyệt qua pipeline và chạy peek() 4 lần trên 4 phần tử lọt qua (c3=4) (bài 6.2, lab 6.3). (2) Từ JDK 10+, flatMap() kiểm tra Sink.cancellationRequested(), nên khi n=1, k=1 (ra 11) trượt và n=1, k=2 (ra 12) khớp findFirst(), stream con dừng ngay sau đúng 2/15 phần tử (không cần sinh tới k=3!). B là phương án hấp dẫn nhất: nhiều người nhớ tối ưu count() của JDK 9 cho stream().peek().count(), nhưng tưởng map() làm mất SIZED hoặc tưởng flatMap phải chạy hết stream con hiện tại mới dừng. Thực tế: TUYỆT ĐỐI không đặt tác vụ phụ (đếm metric, ghi log, gọi DB) trong peek() — chính Javadoc ghi rõ cài đặt Stream có quyền bỏ qua peek() khi giá trị phần tử không cần cho kết quả cuối."
          },
          {
            "question": "In Cau05SpliteratorFlags: (1) a natural-order TreeSet and an ArrayList each hold 100 descending MucDem elements (99..0) whose compareTo increments a counter (reset after populating), and both run .stream().sorted().toList(); (2) trySplit() is called once on a 10,000-element ArrayList and a 10,000-element LinkedList; (3) HashSet and TreeSet both hold {10, 20, 30, 50, 64} and run .stream().takeWhile(x -> x < 45).toList(). What does the real JDK 21 run print?|||Trong Cau05SpliteratorFlags: (1) một TreeSet thứ tự tự nhiên và một ArrayList mỗi cái chứa 100 phần tử MucDem giảm dần (99..0) mà hàm compareTo tăng bộ đếm (đặt lại 0 sau khi nạp), rồi cả hai chạy .stream().sorted().toList(); (2) gọi trySplit() một lần trên ArrayList và LinkedList 10.000 phần tử; (3) HashSet và TreeSet cùng chứa {10, 20, 30, 50, 64} và chạy .stream().takeWhile(x -> x < 45).toList(). Lần chạy thật trên JDK 21 in ra gì?",
            "options": [
              "Both TreeSet and ArrayList call compareTo 99 times because SortedOps always runs TimSort on ReferencePipeline; both ArrayList and LinkedList split 5000/5000; both HashSet and TreeSet takeWhile return [10, 20, 30]|||Cả TreeSet lẫn ArrayList đều gọi compareTo 99 lần vì SortedOps luôn chạy TimSort trên ReferencePipeline; cả ArrayList lẫn LinkedList đều tách 5000/5000; cả HashSet lẫn TreeSet chạy takeWhile đều ra [10, 20, 30]",
              "TreeSet calls compareTo 0 times while ArrayList calls it 99 times; ArrayList splits 5000/5000 while LinkedList returns null (cannot split linked nodes); HashSet.takeWhile throws UnsupportedOperationException because it lacks ORDERED|||TreeSet gọi compareTo 0 lần còn ArrayList gọi 99 lần; ArrayList tách 5000/5000 còn LinkedList trả null (không tách được node liên kết); HashSet.takeWhile ném UnsupportedOperationException vì thiếu cờ ORDERED",
              "TreeSet calls compareTo 0 times while ArrayList calls it 99 times; ArrayList splits 5000/5000 while LinkedList splits 1024/8976 by batching; HashSet.takeWhile returns [10, 20, 30] because Integer hashCodes match numeric order|||TreeSet gọi compareTo 0 lần còn ArrayList gọi 99 lần; ArrayList tách 5000/5000 còn LinkedList tách lô 1024/8976; HashSet.takeWhile ra [10, 20, 30] vì hashCode của Integer trùng với thứ tự số học",
              "TreeSet calls compareTo 0 times (SORTED elides sorted()) while ArrayList calls it 99; ArrayList splits 5000/5000, LinkedList 1024/8976; HashSet lacks ORDERED (bucket 0 hits 64 -> []), TreeSet gives [10, 20, 30]|||TreeSet gọi compareTo 0 lần (SORTED bỏ qua sorted()), ArrayList 99 lần; ArrayList tách 5000/5000, LinkedList 1024/8976; HashSet thiếu ORDERED (bucket 0 gặp 64 -> []), TreeSet ra [10, 20, 30]"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (real run: chay/jvc-6-4-quiz/05-spliterator-flags.txt, JDK 21.0.9). (1) A natural-order TreeSet's Spliterator reports Spliterator.SORTED with getComparator() == null, so SortedOps.OfRef.opWrapSink() sees StreamOpFlag.SORTED.isKnown(flags) && isNaturalSort and returns the downstream sink directly (compareTo=0). ArrayList lacks SORTED, so sorted() runs TimSort (99 comparisons because 99..0 is one strictly descending run that TimSort detects and reverses in-place). (2) ArrayListSpliterator.trySplit() computes mid = (lo + hi) >>> 1 in O(1), yielding an exact 5000/5000 split. LinkedList has no random-access index, so its LLSpliterator copies a fixed initial batch of 1024 elements into a temporary array (1024/8976) — poor balance for parallel streams! (3) HashSet's Spliterator lacks Spliterator.ORDERED, which means the result of takeWhile(<45) is unspecified and depends on bucket iteration order — sequential takeWhile always takes a prefix in iteration order regardless of ORDERED (a List starting with 64 would also return []). Here, [] is simply one possible outcome because in a 16-bucket HashSet, 64 hashes to bucket 0 (64 & 15 == 0) and is visited first, immediately failing x < 45 — NOT a necessary consequence of missing ORDERED; meanwhile TreeSet is ORDERED + SORTED and reliably returns [10, 20, 30] (lesson 6.2, lab 6.3). B is the tempting one: many developers think LinkedList cannot split at all or that takeWhile throws on unordered sets instead of silently returning an unspecified subset. In practice: never call takeWhile()/dropWhile() on an unordered source like HashSet unless you sort first, and avoid parallelStream() over LinkedList or Stream.iterate().|||D đúng (chạy thật: chay/jvc-6-4-quiz/05-spliterator-flags.txt, JDK 21.0.9). (1) Spliterator của TreeSet thứ tự tự nhiên báo cờ Spliterator.SORTED với getComparator() == null, nên SortedOps.OfRef.opWrapSink() thấy StreamOpFlag.SORTED.isKnown(flags) && isNaturalSort và trả thẳng sink phía sau (compareTo=0). ArrayList không có cờ SORTED nên sorted() chạy TimSort (tốn đúng 99 lần so sánh vì 99..0 là một đoạn giảm nghiêm ngặt mà TimSort nhận ra rồi đảo ngược tại chỗ). (2) ArrayListSpliterator.trySplit() tính mid = (lo + hi) >>> 1 trong O(1), chia đều đúng 5000/5000. LinkedList không có chỉ số truy cập ngẫu nhiên nên LLSpliterator phải chép một lô đầu cố định 1024 phần tử ra mảng tạm (1024/8976) — tách mất cân bằng cho luồng song song! (3) Spliterator của HashSet thiếu cờ Spliterator.ORDERED, nghĩa là kết quả của takeWhile(<45) không được đặc tả và phụ thuộc thứ tự duyệt bucket — bản thân takeWhile tuần tự luôn lấy tiền tố theo thứ tự duyệt bất kể có ORDERED hay không (một List có 64 đứng đầu cũng trả []). Ở đây [] chỉ là một kết quả có thể xảy ra vì trong HashSet 16 bucket, số 64 băm vào bucket 0 (64 & 15 == 0) nên bị duyệt đầu tiên và trượt ngay x < 45 — KHÔNG phải hệ quả tất yếu của việc thiếu ORDERED; còn TreeSet có ORDERED + SORTED nên luôn trả [10, 20, 30] (bài 6.2, lab 6.3). B là phương án hấp dẫn nhất: nhiều người tưởng LinkedList không tách được (trả null) hoặc tưởng takeWhile sẽ ném lỗi trên tập không có thứ tự thay vì âm thầm trả kết quả không xác định. Thực tế: đừng bao giờ gọi takeWhile()/dropWhile() trên nguồn không có thứ tự như HashSet nếu chưa sắp xếp, và tránh parallelStream() trên LinkedList hay Stream.iterate()."
          },
          {
            "question": "In Cau06CustomCollector, a custom Collector<Integer, ThungDem, BaoCao> aggregates 200,000 integers where ThungDem holds plain non-atomic fields (int soMau; long tong) and BaoCao is a different record type: (1) valid collector (no flags) runs on stream() vs parallelStream(); (2) adding Characteristics.IDENTITY_FINISH runs on stream(); (3) adding Characteristics.CONCURRENT + UNORDERED runs on parallelStream(); (4) Collectors.teeing computes count and sum on {10, 20, 30, 40}. What matches the real run?|||Trong Cau06CustomCollector, một Collector<Integer, ThungDem, BaoCao> tự viết tổng hợp 200.000 số nguyên với ThungDem có trường thường không nguyên tử (int soMau; long tong) còn BaoCao là kiểu record khác: (1) collector chuẩn (không gắn cờ) chạy trên stream() so với parallelStream(); (2) gắn thêm Characteristics.IDENTITY_FINISH chạy trên stream(); (3) gắn thêm Characteristics.CONCURRENT + UNORDERED chạy trên parallelStream(); (4) Collectors.teeing tính đếm và tổng trên {10, 20, 30, 40}. Kết quả nào khớp lần chạy thật?",
            "options": [
              "(1) SEQ==PAR is true (seq: sup=1, cmb=0; par uses per-task containers + combiner, e.g. sup=64, cmb=63 on one 10-core run); (2) IDENTITY_FINISH throws ClassCastException; (3) CONCURRENT + UNORDERED shares 1 container (sup=1, cmb=0) losing a large fraction of samples (varies per run); (4) teeing gives dem=4, tong=100 in 1 pass|||(1) SEQ==PAR là true (seq: sup=1, cmb=0; par cấp thùng riêng + combiner, vd sup=64, cmb=63 ở một lần chạy máy 10 lõi); (2) IDENTITY_FINISH ném ClassCastException; (3) CONCURRENT + UNORDERED dùng 1 thùng (sup=1, cmb=0), mất một phần lớn mẫu (đổi mỗi lần chạy); (4) teeing ra dem=4, tong=100 trong 1 lượt",
              "(1) SEQ==PAR is true with sup=1, cmb=0 in both seq and par because List is already thread-safe for reading; (2) IDENTITY_FINISH still calls finisher whenever A != R; (3) CONCURRENT + UNORDERED asks Stream to lock ThungDem.them() automatically so 0 samples are lost; (4) teeing scans the stream twice to compute dem=4, tong=100|||(1) SEQ==PAR là true với sup=1, cmb=0 ở cả seq lẫn par vì List đọc song song an toàn sẵn; (2) IDENTITY_FINISH vẫn gọi finisher khi A != R; (3) CONCURRENT + UNORDERED bảo Stream tự khoá ThungDem.them() nên mất 0 mẫu; (4) teeing duyệt stream 2 lần để ra dem=4, tong=100",
              "(1) SEQ==PAR is true because Stream synchronizes each ThungDem automatically; (2) IDENTITY_FINISH fails at compile time because Collector.of checks A == R via generics; (3) CONCURRENT + UNORDERED allocates one container per task and skips combiner; (4) teeing runs both collectors sequentially in 1 pass returning dem=4, tong=100|||(1) SEQ==PAR là true vì Stream tự đồng bộ từng ThungDem; (2) IDENTITY_FINISH báo lỗi ngay lúc biên dịch vì Collector.of kiểm A == R bằng generic; (3) CONCURRENT + UNORDERED tạo một thùng cho mỗi tác vụ rồi bỏ qua combiner; (4) teeing chạy tuần tự hai collector trong 1 lượt ra dem=4, tong=100",
              "(1) SEQ==PAR is false because ThungDem lacks synchronized even without CONCURRENT; (2) IDENTITY_FINISH throws NullPointerException because finisher becomes null; (3) CONCURRENT + UNORDERED throws ConcurrentModificationException when two workers mutate ThungDem together; (4) teeing returns dem=4, tong=100 in 1 pass|||(1) SEQ==PAR là false vì ThungDem không có synchronized kể cả khi không gắn CONCURRENT; (2) IDENTITY_FINISH ném NullPointerException vì finisher bị gán null; (3) CONCURRENT + UNORDERED ném ConcurrentModificationException khi hai worker cùng sửa ThungDem; (4) teeing trả dem=4, tong=100 trong 1 lượt"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (real run: chay/jvc-6-4-quiz/06-custom-collector.txt, JDK 21.0.9 — in one run on a 10-core machine: par sup=64, cmb=63; CONCURRENT + UNORDERED lost 155,927/200,000 samples in run 1 and 163,928/200,000 in a repeat run; both sup/cmb and lost counts vary with core count and scheduling, while sup=1, cmb=0 is guaranteed by the mechanism). (1) Without CONCURRENT + UNORDERED, parallel collect gives EACH worker task its own isolated ThungDem via supplier and merges them safely afterwards via combiner (e.g., sup=64, cmb=63 in one 10-core run), so ThungDem needs NO synchronization and SEQ==PAR is exact! (2) Characteristics.IDENTITY_FINISH is a runtime promise in the 5-arg Collector.of(...) that A can be unchecked-cast directly to R without invoking finisher; lying when A (ThungDem) != R (BaoCao) compiles cleanly (Characteristics is a runtime enum Set, unlike the 4-arg Collector.of(Supplier<R>, ...) overload) and throws ClassCastException at runtime. (3) In ReferencePipeline.collect, the single shared container branch runs ONLY when isParallel() && CONCURRENT && (!isOrdered() || UNORDERED). Because a List source is ordered, attaching BOTH CONCURRENT + UNORDERED is what hands ONE shared ThungDem to every thread (sup=1, cmb=0), causing heavy lost updates on plain soMau++ / tong += x (whereas CONCURRENT alone on an ordered List still allocates per-task containers and merges via combiner, losing 0 samples!). (4) Collectors.teeing (JDK 12) wraps both downstream accumulators in an internal PairBox so the stream is traversed only once (lesson 6.2, lab 6.3). B is the tempting one: developers frequently misread Characteristics.CONCURRENT as a switch asking the JDK to make their collector thread-safe. In practice: leave Characteristics empty on custom mutable accumulators unless your container is genuinely thread-safe (like ConcurrentHashMap) or A literally equals R.|||A đúng (chạy thật: chay/jvc-6-4-quiz/06-custom-collector.txt, JDK 21.0.9 — trong một lần chạy trên máy 10 lõi: par sup=64, cmb=63; bản sai CONCURRENT + UNORDERED mất 155.927/200.000 mẫu ở lần 1 và 163.928/200.000 ở lần lặp; cả sup/cmb lẫn số mẫu mất đổi theo số lõi và lịch chạy, còn sup=1, cmb=0 mang tính cơ chế). (1) Khi KHÔNG rơi vào nhánh dùng chung một thùng, collect song song cấp cho MỖI tác vụ con một ThungDem riêng qua supplier rồi gộp an toàn bằng combiner (vd sup=64, cmb=63 ở một lần chạy máy 10 lõi), nên ThungDem không cần đồng bộ mà SEQ==PAR vẫn khớp tuyệt đối! (2) Characteristics.IDENTITY_FINISH là lời cam kết lúc chạy trong hàm Collector.of 5 tham số rằng A ép kiểu thẳng sang R được mà bỏ qua finisher; khai sai khi A (ThungDem) != R (BaoCao) vẫn biên dịch êm (vì Characteristics chỉ là Set enum lúc chạy, khác bản Collector.of 4 tham số ép A == R) rồi nổ ClassCastException lúc chạy. (3) Trong ReferencePipeline.collect, nhánh dùng chung một thùng chỉ chạy khi isParallel() && CONCURRENT && (!isOrdered() || UNORDERED). Vì nguồn List vốn có thứ tự, gắn CẢ CONCURRENT + UNORDERED mới khiến Stream đưa ĐÚNG MỘT ThungDem cho mọi luồng (sup=1, cmb=0), làm mất một phần lớn mẫu trên soMau++ / tong += x (còn nếu chỉ gắn CONCURRENT trên List thì Stream vẫn cấp mỗi tác vụ một thùng rồi gộp bằng combiner, không mất mẫu!). (4) Collectors.teeing (JDK 12) bọc cả hai bộ tích luỹ vào một PairBox nội bộ nên chỉ duyệt stream đúng một lượt (bài 6.2, lab 6.3). B là phương án hấp dẫn nhất: rất nhiều lập trình viên hiểu nhầm Characteristics.CONCURRENT là công tắc nhờ JDK làm collector an toàn đa luồng hộ mình. Thực tế: đừng gắn CONCURRENT hay IDENTITY_FINISH lên bộ tích luỹ tự viết trừ khi thùng chứa thật sự thread-safe (như ConcurrentHashMap) hoặc A trùng hệt kiểu R."
          },
          {
            "question": "In Cau07ParallelCommonPool (10-core machine, JDK 21): (1) List.of(10, 10, 10, 10) runs reduce(100, Integer::sum) and reduce(0, (a, b) -> a - b) sequentially vs in parallel; (2) a parallel stream runs Thread.sleep(200) across commonPool workers while main measures CompletableFuture.supplyAsync(() -> \"bi-doi\").join(); (3) another parallel stream is submitted inside try (ForkJoinPool rieng = new ForkJoinPool(2)) { rieng.submit(...).join(); }. Which outcome matches the real run?|||Trong Cau07ParallelCommonPool (máy 10 lõi, JDK 21): (1) List.of(10, 10, 10, 10) chạy reduce(100, Integer::sum) và reduce(0, (a, b) -> a - b) tuần tự so với song song; (2) một parallel stream gọi Thread.sleep(200) trên các worker của commonPool trong lúc main đo CompletableFuture.supplyAsync(() -> \"bi-doi\").join(); (3) một parallel stream khác được nộp vào try (ForkJoinPool rieng = new ForkJoinPool(2)) { rieng.submit(...).join(); }. Kết quả nào khớp lần chạy thật?",
            "options": [
              "reduce(100, sum) gives 140 in both seq and par (100 added once as initial offset); reduce(0, a-b) gives -40 in both; CompletableFuture stays ~1 ms using its own async pool; custom ForkJoinPool(2) is ignored by parallelStream()|||reduce(100, sum) ra 140 ở cả seq lẫn par (cộng 100 một lần làm mốc đầu); reduce(0, a-b) ra -40 ở cả hai; CompletableFuture vẫn ~1 ms vì dùng bể async riêng; ForkJoinPool(2) riêng bị parallelStream() bỏ qua",
              "reduce(100, sum) gives seq=140 vs par=440 (100 per chunk); reduce(0, a-b) gives seq=-40 vs par=0 (non-associative); blocking commonPool (parallelism=9) stalls CompletableFuture (~1 -> ~205 ms); ForkJoinPool(2) uses ForkJoinPool-1-worker-1/2|||reduce(100, sum) ra seq=140 vs par=440 (100 mỗi mảnh); reduce(0, a-b) ra seq=-40 vs par=0 (không kết hợp); chặn commonPool (parallelism=9) làm CompletableFuture bị đói (~1 -> ~205 ms); ForkJoinPool(2) dùng ForkJoinPool-1-worker-1/2",
              "reduce(100, sum) gives seq=140 vs par=440 (100 applied per chunk); reduce(0, a-b) throws IllegalArgumentException in parallel; commonPool.parallelism equals 10 (= availableProcessors); ForkJoinPool(2) still runs subtasks on commonPool workers|||reduce(100, sum) ra seq=140 so với par=440 (100 cộng vào từng mảnh); reduce(0, a-b) ném IllegalArgumentException khi song song; commonPool.parallelism bằng 10 (= availableProcessors); ForkJoinPool(2) vẫn chạy tác vụ con trên worker của commonPool",
              "reduce(100, sum) gives seq=440 vs par=140; reduce(0, a-b) gives seq=0 vs par=-40; blocking commonPool (parallelism=9) only delays other parallel streams, never CompletableFuture; ForkJoinPool(2) throws RejectedExecutionException on parallel()|||reduce(100, sum) ra seq=440 so với par=140; reduce(0, a-b) ra seq=0 so với par=-40; chặn commonPool (parallelism=9) chỉ làm chậm stream song song khác chứ không chặn CompletableFuture; ForkJoinPool(2) ném RejectedExecutionException khi gọi parallel()"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (real run: chay/jvc-6-4-quiz/07-parallel-commonpool.txt, JDK 21.0.9 on macOS arm64 10 cores: seq=140 vs par=440, seq=-40 vs par=0, parallelism=9, CompletableFuture 1.18 ms -> 204.84 ms; repeat run 0.85 ms -> 204.15 ms; custom pool workers [ForkJoinPool-1-worker-1, ForkJoinPool-1-worker-2]). (1) Stream.reduce(identity, accumulator) requires identity to satisfy op(identity, x) == x AND op to be associative. Passing 100 as identity for addition makes every split task start at 100 (4 chunks x 100 + 40 = 440); fix by writing 100 + stream.reduce(0, Integer::sum). Passing (a, b) -> a - b fails associativity: sequentially (((0-10)-10)-10)-10 = -40, while in parallel ((0-10)-(0-10)) - ((0-10)-(0-10)) = 0! (2) ForkJoinPool.commonPool() defaults to availableProcessors() - 1 (9 here) and is shared JVM-wide by parallelStream() AND CompletableFuture.*Async() (without an explicit Executor). Blocking I/O inside a parallel stream starves unrelated async API calls (lesson 6.2, lab 6.3). (3) Submitting a parallel stream inside a dedicated ForkJoinPool runs subtasks inside that pool because ForkJoinTask.fork() checks Thread.currentThread() instanceof ForkJoinWorkerThread (note: this is an implementation detail — reuse a bounded shared pool rather than creating one per HTTP request, or use Virtual Threads / explicit Executors for blocking I/O). A is the tempting one: developers often assume CompletableFuture has its own separate thread pool and that reduce's first argument is just an \"initial offset\".|||B đúng (chạy thật: chay/jvc-6-4-quiz/07-parallel-commonpool.txt, JDK 21.0.9 trên macOS arm64 10 lõi: seq=140 so với par=440, seq=-40 so với par=0, parallelism=9, CompletableFuture tăng từ 1,18 ms lên 204,84 ms; lần lặp 0,85 ms -> 204,15 ms; worker bể riêng [ForkJoinPool-1-worker-1, ForkJoinPool-1-worker-2]). (1) Stream.reduce(identity, accumulator) đòi hỏi identity phải thoả op(identity, x) == x VÀ phép toán op có tính kết hợp. Đặt 100 làm identity cho phép cộng khiến mỗi mảnh tách song song đều khởi đầu từ 100 (4 mảnh x 100 + 40 = 440); cách đúng là 100 + stream.reduce(0, Integer::sum). Đặt (a, b) -> a - b vi phạm tính kết hợp: tuần tự ra (((0-10)-10)-10)-10 = -40, còn song song ra ((0-10)-(0-10)) - ((0-10)-(0-10)) = 0! (2) ForkJoinPool.commonPool() mặc định có kích thước availableProcessors() - 1 (ở đây là 9) và được dùng chung toàn JVM cho CẢ parallelStream() lẫn CompletableFuture.*Async() (khi không truyền Executor). Chạy I/O chặn trong parallel stream sẽ làm đói các lời gọi bất đồng bộ khác trong cùng ứng dụng (bài 6.2, lab 6.3). (3) Nộp parallel stream vào một ForkJoinPool riêng khiến các tác vụ con chạy trong bể riêng đó vì ForkJoinTask.fork() kiểm tra Thread.currentThread() instanceof ForkJoinWorkerThread (lưu ý đây là hành vi cài đặt — hãy dùng lại một bể có giới hạn thay vì tạo mới mỗi HTTP request, hoặc dùng Virtual Thread / Executor riêng cho I/O chặn). A là phương án hấp dẫn nhất: nhiều người tưởng CompletableFuture có thread pool riêng và tưởng tham số đầu của reduce chỉ là \"giá trị cộng thêm ban đầu\"."
          },
          {
            "question": "In Cau08ToListMapMulti: (1) Stream.of(\"A\", null, \"B\") is collected three ways: (1a) .toList() (JDK 16) then .add(\"C\"), (1b) .collect(Collectors.toUnmodifiableList()) (JDK 10), and (1c) .collect(Collectors.toList()) then .add(\"C\"); (2) Stream.of(\"10\", \"loi\", \"25\") uses .mapMulti(...) (JDK 16) to emit \"GOC:n\" and \"GAP2:2n\" for valid ints and nothing for \"loi\". Also, which JDK made Stream Gatherers (JEP 485) an official feature?|||Trong Cau08ToListMapMulti: (1) Stream.of(\"A\", null, \"B\") được gom bằng ba cách: (1a) .toList() (JDK 16) rồi gọi .add(\"C\"), (1b) .collect(Collectors.toUnmodifiableList()) (JDK 10), và (1c) .collect(Collectors.toList()) rồi gọi .add(\"C\"); (2) Stream.of(\"10\", \"loi\", \"25\") dùng .mapMulti(...) (JDK 16) để phát \"GOC:n\" và \"GAP2:2n\" cho số hợp lệ và bỏ qua \"loi\". Ngoài ra, Stream Gatherers (JEP 485) trở thành tính năng chính thức ở bản JDK nào?",
            "options": [
              "Stream.toList() rejects null with NPE like List.of(); toUnmodifiableList() allows null (ListN); Collectors.toList() returns ArrayList; mapMulti allocates an inner Stream per item; Gatherers (JEP 485) became official in JDK 21|||Stream.toList() chặn null bằng NPE giống List.of(); toUnmodifiableList() cho phép null (ListN); Collectors.toList() trả ArrayList; mapMulti tạo Stream con cho mỗi phần tử; Gatherers (JEP 485) chính thức ở JDK 21",
              "Stream.toList() returns a mutable ArrayList identical to Collectors.toList() accepting null and add(\"C\"); toUnmodifiableList() throws NPE on null; mapMulti emits [GOC:10, GAP2:20, GOC:25, GAP2:50]; Gatherers (JEP 485) became official in JDK 22|||Stream.toList() trả ArrayList sửa được giống hệt Collectors.toList() nhận null và add(\"C\"); toUnmodifiableList() ném NPE với null; mapMulti phát [GOC:10, GAP2:20, GOC:25, GAP2:50]; Gatherers (JEP 485) chính thức ở JDK 22",
              "Stream.toList() allows null (ListN) yet throws UnsupportedOperationException on add(\"C\"); toUnmodifiableList() throws NPE; Collectors.toList() returns ArrayList; mapMulti gives [GOC:10, GAP2:20, GOC:25, GAP2:50]; JEP 485 official in JDK 24|||Stream.toList() cho phép null (ListN) nhưng ném UnsupportedOperationException khi add(\"C\"); toUnmodifiableList() ném NPE; Collectors.toList() trả ArrayList; mapMulti ra [GOC:10, GAP2:20, GOC:25, GAP2:50]; JEP 485 chính thức ở JDK 24",
              "All three list collectors allow null and throw UnsupportedOperationException on add(\"C\") in JDK 21; mapMulti rethrows NumberFormatException on \"loi\" because Consumer cannot swallow errors; Gatherers (JEP 485) remains a preview feature in JDK 25|||Cả ba cách gom List đều cho phép null và ném UnsupportedOperationException khi add(\"C\") ở JDK 21; mapMulti ném lại NumberFormatException khi gặp \"loi\" vì Consumer không nuốt lỗi; Gatherers (JEP 485) vẫn là preview ở JDK 25"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (real run: chay/jvc-6-4-quiz/08-tolist-mapmulti.txt, JDK 21.0.9). (1) Inside JDK 21's ReferencePipeline.toList(), Stream.toList() calls ImmutableCollections.listFromTrustedArrayNullsAllowed(toArray()) returning an unmodifiable ListN that PERMITS null yet rejects .add(\"C\") with UnsupportedOperationException. By contrast, Collectors.toUnmodifiableList() calls List.of() / listFromTrustedArray() which rejects null with NullPointerException! Meanwhile Collectors.toList() currently returns a mutable ArrayList accepting both null and .add(\"C\") (though its Javadoc explicitly does NOT guarantee mutability — use Collectors.toCollection(ArrayList::new) if downstream code like Hibernate/JPA or sorting mutates the list!). (2) Stream.mapMulti() (JDK 16) pushes 0, 1, or many results straight into a Consumer without allocating an inner Stream object per input element (avoiding flatMap's per-element Stream overhead). (3) Stream Gatherers were previewed in JDK 22 (JEP 461) and JDK 23 (JEP 473), and finalized as an official feature in JDK 24 (JEP 485), enabling custom intermediate operations like Gatherers.windowFixed(), windowSliding(), fold(), and scan() (lesson 6.2, lab 6.3). A is the tempting one: people assume Stream.toList() is literally List.of() (rejecting null) and misremember Gatherers as a JDK 21 LTS feature. In practice: never blindly mass-refactor .collect(Collectors.toList()) to .toList() if callers mutate the returned list (e.g., list.sort() or Hibernate entity collections).|||C đúng (chạy thật: chay/jvc-6-4-quiz/08-tolist-mapmulti.txt, JDK 21.0.9). (1) Bên trong ReferencePipeline.toList() của JDK 21, Stream.toList() gọi ImmutableCollections.listFromTrustedArrayNullsAllowed(toArray()) trả về ListN bất biến CHO PHÉP phần tử null nhưng ném UnsupportedOperationException khi gọi .add(\"C\"). Ngược lại, Collectors.toUnmodifiableList() đi qua List.of() / listFromTrustedArray() nên ném NullPointerException ngay khi gặp null! Còn Collectors.toList() hiện trả về ArrayList sửa được nhận cả null lẫn .add(\"C\") (dù Javadoc ghi rõ KHÔNG cam kết tính sửa được — hãy dùng Collectors.toCollection(ArrayList::new) nếu mã phía sau như Hibernate/JPA hay list.sort() cần sửa danh sách!). (2) Stream.mapMulti() (JDK 16) đẩy 0, 1 hoặc nhiều kết quả thẳng vào Consumer mà không cấp phát một đối tượng Stream con cho mỗi phần tử vào (tránh chi phí tạo Stream lồng của flatMap). (3) Stream Gatherers đi qua preview ở JDK 22 (JEP 461) và JDK 23 (JEP 473), rồi trở thành tính năng chính thức ở JDK 24 (JEP 485), cho phép viết thao tác trung gian tuỳ biến như Gatherers.windowFixed(), windowSliding(), fold(), scan() (bài 6.2, lab 6.3). A là phương án hấp dẫn nhất: nhiều người tưởng Stream.toList() giống hệt List.of() (cấm null) và nhớ nhầm Gatherers ra mắt ở JDK 21 LTS. Thực tế: đừng refactor hàng loạt .collect(Collectors.toList()) sang .toList() một cách mù quáng nếu nơi gọi có sửa danh sách trả về (vd gọi list.sort() hay gán vào collection của Hibernate)."
          }
        ]
      },
    },
  ],
};
