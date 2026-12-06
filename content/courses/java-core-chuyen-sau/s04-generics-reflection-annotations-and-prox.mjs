/**
 * java-core-chuyen-sau — Chapter 4 — Generics, reflection, annotations and proxies / Chương 4 — Generics, reflection, annotation và proxy
 * Soạn: Claude Sonnet 5.5 (claude -p, gói Max) theo scratchpad agy-a-java-core-chuyen-sau/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật JDK 21, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-12-01T07:18. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 4 — Generics, reflection, annotations and proxies|||Chương 4 — Generics, reflection, annotation và proxy",
  description: "Những cơ chế mà Spring, Jackson, JUnit dựa vào.",
  lessons: [
    {
      title: "4.1 — Generics beyond PECS: bridge methods, reifiable types, heap pollution and type tokens|||4.1 — Generics vượt qua PECS: bridge method, kiểu reifiable, heap pollution và type token",
      slug: "jvc-4-1-generics-chuyen-sau",
      type: "LESSON",
      isFreePreview: true,
      description: "Nhìn bằng javap và chạy thật: bridge method, vì sao cấm mảng generic, heap pollution và @SafeVarargs, cận đệ quy Comparable<? super T>, super type token (TypeReference của Jackson) và erasure khi nạp chồng.",
      // tiêu đề Gemini đề xuất (chưa dùng): 4.1 — Generics beyond PECS: bridge methods, reifiable types, heap pollution, type tokens|||4.1 — Generics vượt qua PECS: bridge method, kiểu reifiable, heap pollution, type token
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.1 · Generics in depth</span>
<h2>Generics live only in the compiler, yet their traces are all over the class file — bridge methods, arrays that cannot be generic, heap pollution, and how Jackson still reads a <code>List&lt;Lab&gt;</code></h2>
<p class="lead">You already know <code>List&lt;String&gt;</code>, PECS and "types are erased at run time". An interviewer at the 3–4-year level asks about <strong>everything else</strong>: <strong>why <code>javap</code> shows two <code>compareTo</code> methods in a class where you wrote one</strong> (a bridge method), <strong>why <code>new T[3]</code> and <code>new List&lt;String&gt;[3]</code> are forbidden</strong> (reifiable types — types that are still fully known at run time), <strong>why a <code>ClassCastException</code> blows up on a line that contains no cast</strong> (heap pollution), <strong>what <code>@SafeVarargs</code> actually promises</strong>, <strong>why we write <code>T extends Comparable&lt;? super T&gt;</code> and not <code>Comparable&lt;T&gt;</code></strong>, and <strong>if types are erased, where Jackson's <code>TypeReference</code> gets <code>List&lt;Lab&gt;</code> from</strong> (the super type token). Everything runs on JDK 21: you will <em>see</em> a bridge method in bytecode, <em>make</em> heap pollution explode, and write your own <code>TypeRef</code>.</p>

<h3>What you will be able to do</h3>
<ul>
<li>Show with <code>javap -c -p</code> and <code>Method.isBridge()</code> the <strong>bridge methods <code>javac</code> generates</strong>, read the <code>checkcast</code> instruction inside one, and explain why a <code>ClassCastException</code> sometimes appears in a frame containing <strong>code you never wrote</strong>.</li>
<li>Classify any type as <strong>reifiable</strong> or not, explain exactly <strong>why arrays and generics "fight"</strong>, and pick one of the four ways to get a "<code>T[]</code>" without setting a trap for yourself.</li>
<li>Recognise <strong>heap pollution</strong> from an <code>unchecked</code> warning, reproduce both ways it leaks through <strong>varargs</strong> (variable-length argument lists), and state <strong>where <code>@SafeVarargs</code> is allowed and what it promises</strong>.</li>
<li>Write <code>&lt;T extends Comparable&lt;? super T&gt;&gt;</code> <strong>for a reason</strong>, read <code>Enum&lt;E extends Enum&lt;E&gt;&gt;</code> and the <strong>self-typed builder</strong> pattern, and explain the strange <code>Object &amp;</code> in the real signature of <code>Collections.max</code>.</li>
<li>Write a <strong>super type token</strong> in 12 lines, understand why <code>new TypeReference&lt;List&lt;Lab&gt;&gt;() {}</code> needs the pair of braces <code>{}</code>, and apply it to a <strong>typed key</strong> for CTCache.</li>
</ul>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/spring-boot/learn?lessonSlug=sb-1-3-generics-lambda">Spring Boot — 1.3 Generics, functional interfaces and lambdas</a> and <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs1-on">PRO192 — CS.1 generics exercises</a>: generics (since Java 5) are checked by the compiler and then <strong>erased</strong>, so <code>List&lt;String&gt;</code> and <code>List&lt;Integer&gt;</code> are the same class at run time; raw types push the explosion far away from the real mistake; you cannot write <code>new T()</code>; wildcards follow PECS (<code>? extends</code> to read, <code>? super</code> to write). This lesson <strong>does not repeat</strong> any of that and does not reuse the <code>Erasure</code> example from Spring Boot lesson 1.3. We go further: <em>what survives erasure</em> (bridge methods, generic signatures in the class file) and <em>the traps erasure creates</em> (arrays, varargs, overloading).</p></div>

<h3>0. Setup and step-by-step runs</h3>
<p>You need JDK 21 (<code>java -version</code> must print 21). Create an empty folder, type each file of this lesson (<strong>use the exact file names</strong> shown so the output matches) and run them in order. <code>java Name.java</code> runs a single source file without <code>javac</code> (JEP 330, Java 11); the first class in the file is the one that runs. A file name that starts with a digit means the class must <strong>not</strong> be <code>public</code>. <code>javac</code> and <code>javap</code> print the file path in their messages — yours will show the file name you chose.</p>
<pre><code class="language-bash">java 01-bridge.java                                  <span class="tok-comment"># section 2: bridge methods</span>
mkdir build &amp;&amp; javac -d build 01-bridge.java        <span class="tok-comment"># compile to .class files for javap</span>
javap -c -p -cp build Ten                             <span class="tok-comment"># bytecode of class Ten</span>
java 02-reifiable.java                                <span class="tok-comment"># section 3: arrays and generics</span>
javac -d build 03-cam.java                            <span class="tok-comment"># section 3: the "forbidden" compile errors</span>
javac -Xlint:unchecked -d build 04-heap-pollution.java &amp;&amp; java -cp build HeapPollution   <span class="tok-comment"># section 4</span>
javac -d build 04b-safevarargs-sai.java               <span class="tok-comment"># section 4: @SafeVarargs in the wrong place</span>
javac -d build 05b-can-sai.java; java 05-can-de-quy.java      <span class="tok-comment"># section 5</span>
java 06-type-token.java                               <span class="tok-comment"># section 6: super type token</span>
javac -d build 07b-nap-chong-sai.java; java 07-nap-chong-tinh.java   <span class="tok-comment"># section 7</span>
java --add-opens java.base/java.util=ALL-UNNAMED 09-jdk-mang.java      <span class="tok-comment"># section 8 (--add-opens is explained in lesson 4.2)</span>
java 08-ctcache-key.java                              <span class="tok-comment"># section 9: typed keys for CTCache</span></code></pre>
<p>Results in this lesson were produced on the author's machine (JDK 21.0.9, macOS arm64, 10 cores). Yours will print the same text, though anonymous-class numbers or line numbers can differ if you change the code.</p>

<h3>1. The big picture: what erasure removes and what it does <em>not</em></h3>
<p>Analogy: you submit a scholarship application. The <strong>black-and-white photocopy</strong> sent to the office (the bytecode that runs) has lost the colour marks. But the <strong>original in the archive</strong> (the class file) still carries margin notes — normal processing never reads them, while an "inspector" (reflection, lesson 4.2) can. Generics work exactly like this: the <strong>running code</strong> is erased (erasure), but the <strong>declared signature</strong> is recorded in a class-file attribute named <code>Signature</code> (JVMS §4.7.9).</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Source code</span><span class="lz-v"><code>class Ten implements Comparable&lt;Ten&gt;</code> — full type arguments; <code>javac</code> checks them here and only here.</span></div>
<div class="lz-layer"><span class="lz-k">Class file: the code</span><span class="lz-v">Bytecode uses erased types: <code>compareTo(Object)</code>, <code>List</code>, <code>Object[]</code>. <code>javac</code> inserts <code>checkcast</code> (the JVM's check-and-cast instruction) where needed and generates <strong>bridge methods</strong> to preserve polymorphism.</span></div>
<div class="lz-layer"><span class="lz-k">Class file: the metadata</span><span class="lz-v">The <code>Signature</code> attribute keeps <code>Comparable&lt;Ten&gt;</code>, <code>List&lt;Map&lt;String,Integer&gt;&gt;</code> for superclasses, fields, parameters and return types <strong>as declared</strong>. It keeps nothing about any particular <em>object</em>.</span></div>
<div class="lz-layer"><span class="lz-k">At run time (JVM)</span><span class="lz-v">An object knows only its real class (<code>ArrayList</code>), not "of String or of Integer". Only code using reflection can read <code>Signature</code>.</span></div>
</div>
<table>
<thead><tr><th>Survives at run time</th><th>Lost at run time</th></tr></thead>
<tbody>
<tr><td>The <strong>declared</strong> types of superclass, interfaces, fields, parameters, return types (via <code>Signature</code>, read by reflection)</td><td>The type arguments of the <strong>running object</strong> (<code>new ArrayList&lt;String&gt;()</code> is just an <code>ArrayList</code>)</td></tr>
<tr><td>The <strong>upper bound</strong> of <code>T</code> (<code>T</code> becomes that bound)</td><td>What <code>T</code> is at a specific call (<code>String</code>? <code>Integer</code>?)</td></tr>
<tr><td>The <code>checkcast</code> instructions <code>javac</code> inserted</td><td>The ability to write <code>instanceof List&lt;String&gt;</code>, <code>new T[]</code>, <code>T.class</code></td></tr>
</tbody>
</table>
<p>The left column is the "back door" that section 6 (the super type token) uses. The right column is the source of every trap in sections 3, 4 and 7.</p>

<h3>2. Bridge methods seen through <code>javap</code></h3>
<h3>2.1 The problem: a two-pin socket and a three-pin plug</h3>
<p>After erasure, <code>Comparable&lt;T&gt;</code> is only <code>int compareTo(Object)</code>. Your class <code>Ten</code> writes <code>int compareTo(Ten)</code> — to the JVM that is a method with a <strong>different signature</strong> that does <em>not</em> override <code>compareTo(Object)</code>. Left alone, <code>Collections.sort</code> calling <code>compareTo(Object)</code> would land on an abstract method nobody implemented. <code>javac</code> fixes it with an <strong>adapter</strong>, like a plug converter between socket types: it generates an extra <code>compareTo(Object)</code> that casts the argument to <code>Ten</code> and calls the real method. This compiler-generated method is called a <strong>bridge method</strong> and is marked <strong>synthetic</strong> (generated by the compiler, absent from the source).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">The caller</span><span class="lz-d"><code>Collections.sort(list)</code> knows only a raw <code>Comparable</code>: it calls <code>a.compareTo(Object)</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">The bridge</span><span class="lz-d"><code>compareTo(Object)</code>, generated by <code>javac</code>: <code>checkcast Ten</code>, then <code>invokevirtual compareTo(Ten)</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">The real method</span><span class="lz-d">Your <code>compareTo(Ten)</code> runs and compares <code>v</code> with <code>o.v</code>.</span></div>
</div>
<h3>2.2 Run (1): see the bridge via reflection, via <code>javap</code>, via flags</h3>
<p>File <code>01-bridge.java</code> has three situations: <code>Ten implements Comparable&lt;Ten&gt;</code>; a subclass <code>HopSo extends Hop&lt;Integer&gt;</code> overriding <code>dat(Integer)</code> for <code>Hop&lt;T&gt;.dat(T)</code>; and a <strong>covariant return type</strong> — <code>Con.lay()</code> returns <code>String</code> where the superclass returns <code>Object</code>. Each class lists its own methods:</p>
<pre><code class="language-java">import java.lang.reflect.Method;
import java.util.Arrays;
import java.util.Comparator;

class Bridge {
    static void liet(Class&lt;?&gt; c) {
        Method[] ms = c.getDeclaredMethods();
        Arrays.sort(ms, Comparator.comparing(Method::toString));
        for (Method m : ms)
            System.out.println("  " + m + "  bridge=" + m.isBridge() + " synthetic=" + m.isSynthetic());
    }
    public static void main(String[] a) {
        System.out.println("== Ten ==");     liet(Ten.class);
        System.out.println("== HopSo ==");   liet(HopSo.class);
        System.out.println("== Con ==");     liet(Con.class);

        System.out.println("== goi qua kieu tho (raw) ==");
        Hop&lt;Integer&gt; h = new HopSo();
        h.dat(7);
        @SuppressWarnings({"rawtypes", "unchecked"})
        Hop raw = h;
        try {
            raw.dat("khong phai so");
        } catch (ClassCastException e) {
            System.out.println("CCE: " + e.getMessage().substring(0, 60) + "...");
            for (StackTraceElement s : e.getStackTrace()) { System.out.println("   at " + s); if (s.getMethodName().equals("main")) break; }
        }
    }
}

class Ten implements Comparable&lt;Ten&gt; {
    final String v;
    Ten(String v) { this.v = v; }
    @Override public int compareTo(Ten o) { return v.compareTo(o.v); }
}

class Hop&lt;T&gt; {
    T giaTri;
    void dat(T x) { giaTri = x; }
}

class HopSo extends Hop&lt;Integer&gt; {
    @Override void dat(Integer x) { System.out.println("HopSo.dat(Integer) nhan " + x); super.dat(x); }
}

class Goc { Object lay() { return "goc"; } }
class Con extends Goc { @Override String lay() { return "con"; } }</code></pre>
<div class="out">== Ten ==
  public int Ten.compareTo(Ten)  bridge=false synthetic=false
  public int Ten.compareTo(java.lang.Object)  bridge=true synthetic=true
== HopSo ==
  void HopSo.dat(java.lang.Integer)  bridge=false synthetic=false
  void HopSo.dat(java.lang.Object)  bridge=true synthetic=true
== Con ==
  java.lang.Object Con.lay()  bridge=true synthetic=true
  java.lang.String Con.lay()  bridge=false synthetic=false</div>
<p>Each class has <strong>two</strong> methods even though you wrote one — the line with <code>bridge=true synthetic=true</code> is the bridge. Now look at the bytecode: <code>javap -c -p</code> also prints private and synthetic methods; to see the flags you add <code>-v</code>.</p>
<div class="out">  public int compareTo(Ten);
    Code:
       0: aload_0
       1: getfield      #7                  // Field v:Ljava/lang/String;
       4: aload_1
       5: getfield      #7                  // Field v:Ljava/lang/String;
       8: invokevirtual #13                 // Method java/lang/String.compareTo:(Ljava/lang/String;)I
      11: ireturn

  public int compareTo(java.lang.Object);
    Code:
       0: aload_0
       1: aload_1
       2: checkcast     #8                  // class Ten
       5: invokevirtual #19                 // Method compareTo:(LTen;)I
       8: ireturn
}</div>
<p>Read it bottom-up: <code>compareTo(java.lang.Object)</code> has only four meaningful instructions — load <code>this</code>, load the argument, <code>checkcast Ten</code>, then <code>invokevirtual compareTo(LTen;)I</code> into the real one. <code>HopSo</code> does exactly this with <code>Integer</code>:</p>
<div class="out">  void dat(java.lang.Object);
    Code:
       0: aload_0
       1: aload_1
       2: checkcast     #27                 // class java/lang/Integer
       5: invokevirtual #29                 // Method dat:(Ljava/lang/Integer;)V
       8: return
}</div>
<p>And its flags (command <code>javap -v -p -cp build Ten</code>, cut to the relevant part):</p>
<div class="out">  public int compareTo(java.lang.Object);
    descriptor: (Ljava/lang/Object;)I
    flags: (0x1041) ACC_PUBLIC, ACC_BRIDGE, ACC_SYNTHETIC
    Code:</div>
<p><code>0x1041</code> is <code>ACC_PUBLIC</code> + <code>ACC_BRIDGE</code> + <code>ACC_SYNTHETIC</code>. That is exactly what <code>Method.isBridge()</code> reads.</p>

<h3>2.3 "What if…": calling through a raw type and the frame "that isn't yours"</h3>
<p>The end of <code>01-bridge.java</code> casts <code>Hop&lt;Integer&gt;</code> to the raw type <code>Hop</code> and calls <code>dat("khong phai so")</code>. <code>javac</code> only warns <code>unchecked</code>; it runs. What happens:</p>
<div class="out">== goi qua kieu tho (raw) ==
HopSo.dat(Integer) nhan 7
CCE: class java.lang.String cannot be cast to class java.lang.Int...
   at HopSo.dat(01-bridge.java:42)
   at Bridge.main(01-bridge.java:23)</div>
<p>The exception is thrown <strong>inside <code>HopSo.dat</code> at line 42</strong> — but that is the line declaring <code>class HopSo extends Hop&lt;Integer&gt;</code>; there is no code of yours on it! This frame <strong>is the bridge method</strong>: it executes <code>checkcast Integer</code> and fails <em>before</em> the real <code>dat(Integer)</code> is called (the real one does not even appear in the stack trace). Reading tip: when a frame's line number points at a <em>class declaration line</em> or a generic class and you see no cast, think of a bridge method and a raw type at the caller.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — counting or looking up methods by reflection and forgetting bridges.</strong> <code>getDeclaredMethods()</code> returns the bridge <strong>too</strong>, so a class with "one <code>compareTo</code>" yields two; <code>getMethod("compareTo", Object.class)</code> finds the bridge itself. Homemade doc generators, mocking tools or annotation scanners must filter <code>m.isBridge()</code> / <code>m.isSynthetic()</code>, otherwise they process each method twice. Big frameworks ship code for this (Spring has a whole class, <code>BridgeMethodResolver</code>, to get from a bridge back to the real method).</p></div>
<p><strong>Three more things to remember:</strong> (1) bridges appear in both situations you saw — a generic <em>parameter</em> made concrete (<code>compareTo(Ten)</code>, <code>dat(Integer)</code>) and a <em>covariant return</em> (<code>Con.lay()</code> returning <code>String</code> gets an extra bridge returning <code>Object</code>); (2) a bridge costs only a few instructions (<code>checkcast</code> + a call) — the JIT can inline it (inlining = pasting the callee's body into the call site; lesson 1.5); (3) you never write or call a bridge in Java; it shows up only in bytecode, reflection and stack traces.</p>

<h3>3. Reifiable types and generic arrays</h3>
<h3>3.1 What "reifiable" means</h3>
<p>A <strong>reifiable</strong> type ("to reify" = to make the abstract concrete) is one whose <strong>full information is available at run time</strong> (JLS §4.7). Asking the JVM "what type is this object" only works for these types:</p>
<table>
<thead><tr><th>Reifiable (fully known at run time)</th><th>Not reifiable (erased)</th></tr></thead>
<tbody>
<tr><td><code>int</code>, <code>String</code>, <code>Mau</code> (an enum), any non-generic class</td><td><code>List&lt;String&gt;</code>, <code>Map&lt;String, Integer&gt;</code></td></tr>
<tr><td>Raw types: <code>List</code>, <code>Map</code></td><td>Type variables <code>T</code></td></tr>
<tr><td>Parameters that are all <strong>unbounded wildcards</strong>: <code>List&lt;?&gt;</code>, <code>Map&lt;?, ?&gt;</code></td><td><code>List&lt;? extends Number&gt;</code> (bounded wildcard), <code>List&lt;T&gt;</code></td></tr>
<tr><td>Arrays of reifiable types: <code>String[]</code>, <code>List&lt;?&gt;[]</code>, <code>int[][]</code></td><td>Arrays of non-reifiable types: <code>List&lt;String&gt;[]</code>, <code>T[]</code></td></tr>
</tbody>
</table>
<p>Memory trick: a reifiable type is one for which <code>x instanceof Type</code> is legal. That is why <code>o instanceof List&lt;?&gt;</code> compiles while <code>o instanceof List&lt;String&gt;</code> is rejected.</p>

<h3>3.2 Why arrays demand reifiable types: two "safety" mechanisms that contradict each other</h3>
<p>A Java array remembers its element type <strong>inside the array object</strong> and checks <strong>every write</strong> (<code>ArrayStoreException</code>), yet it is <strong>covariant</strong> (<code>Integer[]</code> is assignable to <code>Object[]</code>). Generics are the opposite: <strong>invariant</strong> (<code>List&lt;Integer&gt;</code> is not a <code>List&lt;Object&gt;</code>) and they <strong>remember nothing</strong> at run time. Analogy: an array is a <em>guard who memorises faces</em> — he stops a stranger at the gate immediately; generics are a <em>guard who only checks papers at the outer door</em> — once you are inside, nobody knows what you carry. Allowing generic arrays would mean telling the face-memorising guard to "admit only <code>List&lt;String&gt;</code>" while all he can see is the word <code>List</code> — so Java forbids it at compile time. Try it:</p>
<pre><code class="language-java">import java.lang.reflect.Array;
import java.util.ArrayList;
import java.util.List;
import java.util.function.IntFunction;

class Reifiable {
    // Ngan xep "dung mang T[]" - cach lam hay gap (va bay cua no)
    static class NganXepSai&lt;T&gt; {
        private final T[] data;
        @SuppressWarnings("unchecked")
        NganXepSai(int n) { data = (T[]) new Object[n]; }          // bi xoa thanh Object[]
        T[] mang() { return data; }                                  // ro ri mang ra ngoai
    }
    // Cach 1: nhan "chung minh" kieu qua Class&lt;T&gt;
    static class NganXepTokenClass&lt;T&gt; {
        private final T[] data;
        @SuppressWarnings("unchecked")
        NganXepTokenClass(Class&lt;T&gt; kieu, int n) { data = (T[]) Array.newInstance(kieu, n); }
        T[] mang() { return data; }
    }
    // Cach 2 (JDK dung): giu Object[] ben trong, ep kieu tung phan tu
    static class NganXepObject&lt;T&gt; {
        private final Object[] data = new Object[4];
        @SuppressWarnings("unchecked") T lay(int i) { return (T) data[i]; }
        void dat(int i, T x) { data[i] = x; }
    }
    static &lt;T&gt; T[] taoMang(IntFunction&lt;T[]&gt; f, int n) { return f.apply(n); }

    public static void main(String[] a) {
        System.out.println("== 1. mang nhat gan kieu luc chay, collection thi khong ==");
        Object[] mangSo = new Integer[2];
        try { mangSo[0] = "chuoi"; } catch (ArrayStoreException e) { System.out.println("mang: " + e); }
        List&lt;Integer&gt; ds = new ArrayList&lt;&gt;();
        @SuppressWarnings({"rawtypes", "unchecked"}) List&lt;Object&gt; thang = (List) ds;
        thang.add("chuoi");
        System.out.println("list: khong loi, ds.size() = " + ds.size() + ", ds.get(0).getClass() = " + ((Object) ds.get(0)).getClass().getSimpleName());

        System.out.println("== 2. class object cua mang giu kieu phan tu; cua List thi khong ==");
        System.out.println(new String[0].getClass() + " | " + new Integer[0].getClass().getSimpleName());
        System.out.println(new ArrayList&lt;String&gt;().getClass() + " == " + new ArrayList&lt;Integer&gt;().getClass() + " ? "
                + (new ArrayList&lt;String&gt;().getClass() == new ArrayList&lt;Integer&gt;().getClass()));

        System.out.println("== 3. (T[]) new Object[n] ==");
        NganXepSai&lt;String&gt; s1 = new NganXepSai&lt;&gt;(3);
        Object tho = s1.mang();                       // gan vao Object: javac KHONG chen checkcast
        System.out.println("mang that ben trong NganXepSai&lt;String&gt;: " + tho.getClass().getSimpleName());
        try { String[] r = s1.mang(); System.out.println(r.length); }   // gan vao String[]: javac chen checkcast
        catch (ClassCastException e) { System.out.println("CCE o noi goi: " + e.getMessage().substring(0, 78) + "..."); }

        System.out.println("== 4. truyen Class&lt;T&gt; / IntFunction&lt;T[]&gt; ==");
        NganXepTokenClass&lt;String&gt; s2 = new NganXepTokenClass&lt;&gt;(String.class, 3);
        String[] ok = s2.mang();
        System.out.println("NganXepTokenClass: " + ok.getClass().getSimpleName() + ", length " + ok.length);
        String[] ok2 = taoMang(String[]::new, 2);
        System.out.println("taoMang(String[]::new): " + ok2.getClass().getSimpleName());
        List&lt;String&gt; ten = List.of("An", "Binh", "Chi");
        String[] arr = ten.toArray(String[]::new);
        System.out.println("List.toArray(String[]::new): " + arr.getClass().getSimpleName() + " " + arr.length);

        System.out.println("== 5. Object[] + ep kieu tung phan tu (cach ArrayList lam) ==");
        NganXepObject&lt;String&gt; s3 = new NganXepObject&lt;&gt;();
        s3.dat(0, "xin chao");
        String x = s3.lay(0);
        System.out.println(x);

        System.out.println("== 6. mang cua kieu tho la hop le (HashMap.Node[]) ==");
        List&lt;?&gt;[] mangWildcard = new List&lt;?&gt;[2];           // List&lt;?&gt; la reifiable
        mangWildcard[0] = List.of(1); mangWildcard[1] = List.of("x");
        System.out.println(mangWildcard.getClass().getSimpleName() + " " + mangWildcard[0] + " " + mangWildcard[1]);
    }
}</code></pre>
<div class="out">== 1. mang nhat gan kieu luc chay, collection thi khong ==
mang: java.lang.ArrayStoreException: java.lang.String
list: khong loi, ds.size() = 1, ds.get(0).getClass() = String
== 2. class object cua mang giu kieu phan tu; cua List thi khong ==
class [Ljava.lang.String; | Integer[]
class java.util.ArrayList == class java.util.ArrayList ? true
== 3. (T[]) new Object[n] ==
mang that ben trong NganXepSai&lt;String&gt;: Object[]
CCE o noi goi: class [Ljava.lang.Object; cannot be cast to class [Ljava.lang.String; ([Ljava....
== 4. truyen Class&lt;T&gt; / IntFunction&lt;T[]&gt; ==
NganXepTokenClass: String[], length 3
taoMang(String[]::new): String[]
List.toArray(String[]::new): String[] 3
== 5. Object[] + ep kieu tung phan tu (cach ArrayList lam) ==
xin chao
== 6. mang cua kieu tho la hop le (HashMap.Node[]) ==
List[] [1] [x]</div>
<p>Read the output section by section: <strong>(1)</strong> the array rejects a string in an <code>Integer[]</code> at the moment of writing, while <code>List&lt;Integer&gt;</code> swallows a string silently (size = 1, first element is a <code>String</code>). <strong>(2)</strong> <code>String[]</code> has its own class (<code>[Ljava.lang.String;</code>), while the two <code>ArrayList</code>s are <em>the same class</em>. <strong>(3)</strong> <code>(T[]) new Object[n]</code> creates a real <code>Object[]</code> — casting it to <code>T[]</code> is a white lie told to the compiler; it surfaces only when the <strong>caller</strong> assigns the result to a <code>String[]</code> and <code>javac</code> inserts <code>checkcast String[]</code>. <strong>(4)</strong> with a <code>Class&lt;T&gt;</code> in hand, <code>Array.newInstance(kieu, n)</code> builds a genuine <code>String[]</code>; <code>IntFunction&lt;T[]&gt;</code> (like <code>String[]::new</code>) is the modern API style — <code>List.toArray(String[]::new)</code> exists since Java 11. <strong>(5)</strong> keep an <code>Object[]</code> inside and cast <em>each element</em> on read — the way <code>ArrayList</code> does it. <strong>(6)</strong> arrays of reifiable types such as <code>List&lt;?&gt;[]</code> are legal.</p>
<h3>3.3 Seven forbidden things, seen with your own eyes</h3>
<p>Anything that requires "knowing <code>T</code> at run time" is rejected by the compiler. File <code>03-cam.java</code> packs seven errors into one class so <code>javac</code> reports them in one go (the <code>la2</code> line in the middle is the legal exception):</p>
<pre><code class="language-java">import java.util.List;

class Cam&lt;T&gt; {
    static T tinh;                                       // 1
    T[] a = new T[3];                                    // 2
    T moi() { return new T(); }                          // 3
    Class&lt;T&gt; lop() { return T.class; }                   // 4
    List&lt;String&gt;[] b = new List&lt;String&gt;[3];              // 5
    boolean la(Object o) { return o instanceof List&lt;String&gt;; }   // 6
    boolean la2(Object o) { return o instanceof List&lt;?&gt;; }       // OK: List&lt;?&gt; la reifiable
}
class LoiGeneric&lt;T&gt; extends Exception {}                 // 7</code></pre>
<div class="out">03-cam.java:4: error: non-static type variable T cannot be referenced from a static context
    static T tinh;                                       // 1
           ^
03-cam.java:5: error: generic array creation
    T[] a = new T[3];                                    // 2
            ^
03-cam.java:6: error: unexpected type
    T moi() { return new T(); }                          // 3
                         ^
  required: class
  found:    type parameter T
  where T is a type-variable:
    T extends Object declared in class Cam
03-cam.java:7: error: cannot select from a type variable
    Class&lt;T&gt; lop() { return T.class; }                   // 4
                             ^
03-cam.java:8: error: generic array creation
    List&lt;String&gt;[] b = new List&lt;String&gt;[3];              // 5
                       ^
03-cam.java:9: error: Object cannot be safely cast to List&lt;String&gt;
    boolean la(Object o) { return o instanceof List&lt;String&gt;; }   // 6
                                  ^
03-cam.java:12: error: a generic class may not extend java.lang.Throwable
class LoiGeneric&lt;T&gt; extends Exception {}                 // 7
                            ^
7 errors</div>
<table>
<thead><tr><th>Error</th><th>Root cause</th><th>Workaround</th></tr></thead>
<tbody>
<tr><td><code>static T tinh</code></td><td><code>T</code> belongs to each object; a <code>static</code> field is shared by the whole class</td><td>Use a concrete type, or a separate generic static method <code>&lt;T&gt;</code></td></tr>
<tr><td><code>new T[3]</code>, <code>new List&lt;String&gt;[3]</code></td><td>Arrays need a reifiable type (section 3.2)</td><td><code>Object[]</code> + cast each element, <code>Array.newInstance</code>, or <code>List&lt;List&lt;String&gt;&gt;</code></td></tr>
<tr><td><code>new T()</code>, <code>T.class</code></td><td><code>T</code> is unknown at run time</td><td>Take a <code>Class&lt;T&gt;</code> or a <code>Supplier&lt;T&gt;</code></td></tr>
<tr><td><code>instanceof List&lt;String&gt;</code></td><td>The JVM cannot check the argument</td><td><code>instanceof List&lt;?&gt;</code>, then check each element</td></tr>
<tr><td><code>class X&lt;T&gt; extends Exception</code></td><td><code>catch</code> picks by class at run time; it cannot tell <code>X&lt;A&gt;</code> from <code>X&lt;B&gt;</code></td><td>Non-generic exception class; carry data in concretely typed fields</td></tr>
</tbody>
</table>
<div class="callout ok"><p><strong>A situation from university.</strong> You may have written <code>class Stack&lt;T&gt;</code> with an array in CSD201: <code>T[] data = (T[]) new Object[n]</code> — it works. The trouble starts when you add a getter <code>T[] toArray() { return data; }</code> and call <code>String[] s = stack.toArray();</code>: <code>ClassCastException</code> on the <strong>calling</strong> line, <strong>not</strong> where the array was created. The cleanest fix: keep an <code>Object[]</code>, cast each element in <code>pop()</code>, and <strong>never return <code>T[]</code> to the outside</strong> (return <code>List&lt;T&gt;</code>, or accept an <code>IntFunction&lt;T[]&gt;</code> like the JDK's <code>toArray</code>).</p></div>

<h3>4. Heap pollution and <code>@SafeVarargs</code></h3>
<h3>4.1 What heap pollution is</h3>
<p><strong>Heap pollution</strong> (JLS §4.12.2) happens when a variable of a parameterized type such as <code>List&lt;String&gt;</code> <strong>refers to an object that is not a <code>List&lt;String&gt;</code></strong> (for example one that holds an <code>Integer</code>). Analogy: a box labelled "screws" into which someone dropped a bolt through the back door; it only breaks when someone takes it out expecting a screw. The JVM cannot notice at insertion time (it does not remember the label), so the explosion happens <strong>far</strong> from the cause. The key defensive fact: <strong>heap pollution can only happen if somewhere in the code there is an <code>unchecked</code> warning</strong> (a raw type, a <code>(T)</code> cast, generic varargs…). If <em>all</em> the code involved is compiled together in one go and is free of such warnings, it cannot cause it — JLS §4.12.2.1 only guarantees that for a whole program compiled together. Separately compiled code (an old library, raw types in another module) can still pollute the heap without any warning at your call site.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Pollute</span><span class="lz-d">A spot with an <code>unchecked</code> warning puts an <code>Integer</code> into something the static type says is a <code>List&lt;String&gt;</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Silence</span><span class="lz-d">The JVM does not remember the <code>String</code> label, so it throws nothing. The program keeps running, possibly for hours.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Explode far away</span><span class="lz-d">Another line does <code>list.get(0)</code> into a <code>String</code>: <code>javac</code> inserted <code>checkcast String</code> there → <code>ClassCastException</code> on an "innocent" line.</span></div>
</div>

<h3>4.2 Generic varargs: two ways to leak</h3>
<p><strong>Varargs</strong> (variable-length arguments, <code>List&lt;String&gt;... ds</code>) is really an <strong>array</strong>. For <code>List&lt;String&gt;...</code> that array must be a <code>List[]</code> (erased) — not reifiable, so <code>javac</code> warns at the declaration: <code>Possible heap pollution from parameterized vararg type</code>. Two ways this array does damage, combined in <code>04-heap-pollution.java</code> (compiled with <code>-Xlint:unchecked</code> to show the warnings):</p>
<pre><code class="language-java">import java.util.Arrays;
import java.util.List;

class HeapPollution {
    // (a) Mang varargs cua kieu generic bi xoa thanh List[] -&gt; co the bi ep ve Object[] va nhet kieu khac vao
    static void doiChieu(List&lt;String&gt;... ds) {
        Object[] o = ds;                 // hop le: mang covariant
        o[0] = List.of(42);              // ArrayStoreException? KHONG: mang that la List[], List.of(42) la mot List
        String s = ds[0].get(0);         // javac chen checkcast String o day
        System.out.println(s);
    }

    // (b) Tra mang varargs ra ngoai: mang that duoc tao o NOI GOI voi kieu da xoa
    static &lt;T&gt; T[] mangTu(T... args) { return args; }
    static &lt;T&gt; T[] batKy(T a, T b, T c) { return mangTu(a, b, c); }     // T bi xoa -&gt; Object[]

    // (c) Dung dung: chi doc, khong tra mang, khong gan ra ngoai
    @SafeVarargs
    static &lt;T&gt; int dem(List&lt;? extends T&gt;... ds) {
        int n = 0;
        for (List&lt;? extends T&gt; d : ds) n += d.size();
        return n;
    }

    public static void main(String[] a) {
        System.out.println("== (a) nhet kieu khac vao mang varargs ==");
        try { doiChieu(List.of("xin chao")); }
        catch (ClassCastException e) { System.out.println("CCE: " + e.getMessage().substring(0, 70) + "..."); }

        System.out.println("== (b) tra mang varargs ra ngoai ==");
        try {
            String[] r = batKy("a", "b", "c");
            System.out.println(Arrays.toString(r));
        } catch (ClassCastException e) {
            System.out.println("CCE: " + e.getMessage().substring(0, 78) + "...");
        }
        Object[] ok = batKy("a", "b", "c");           // gan vao Object[]: khong chen checkcast -&gt; khong loi
        System.out.println("gan vao Object[]: " + Arrays.toString(ok) + " lop that = " + ok.getClass().getSimpleName());

        System.out.println("== (c) @SafeVarargs: chi doc ==");
        System.out.println(dem(List.of(1, 2), List.of(3), List.of(4, 5, 6)));
        System.out.println(Arrays.asList(1, 2, 3) + " " + List.of("x", "y"));
    }
}</code></pre>
<div class="out">04-heap-pollution.java:6: warning: [unchecked] Possible heap pollution from parameterized vararg type List&lt;String&gt;
    static void doiChieu(List&lt;String&gt;... ds) {
                                         ^
04-heap-pollution.java:14: warning: [unchecked] Possible heap pollution from parameterized vararg type T
    static &lt;T&gt; T[] mangTu(T... args) { return args; }
                               ^
  where T is a type-variable:
    T extends Object declared in method &lt;T&gt;mangTu(T...)
04-heap-pollution.java:15: warning: [unchecked] unchecked generic array creation for varargs parameter of type T[]
    static &lt;T&gt; T[] batKy(T a, T b, T c) { return mangTu(a, b, c); }     // T bi xoa -&gt; Object[]
                                                       ^
  where T is a type-variable:
    T extends Object declared in method &lt;T&gt;batKy(T,T,T)
04-heap-pollution.java:27: warning: [unchecked] unchecked generic array creation for varargs parameter of type List&lt;String&gt;[]
        try { doiChieu(List.of("xin chao")); }
                      ^
4 warnings</div>
<div class="out">== (a) nhet kieu khac vao mang varargs ==
CCE: class java.lang.Integer cannot be cast to class java.lang.String (java...
== (b) tra mang varargs ra ngoai ==
CCE: class [Ljava.lang.Object; cannot be cast to class [Ljava.lang.String; ([Ljava....
gan vao Object[]: [a, b, c] lop that = Object[]
== (c) @SafeVarargs: chi doc ==
6
[1, 2, 3] [x, y]</div>
<p><strong>(a) Writing into the varargs array.</strong> A <code>List[]</code> is assignable to <code>Object[]</code> (covariance). <code>o[0] = List.of(42)</code> raises no <code>ArrayStoreException</code> because <code>List.of(42)</code> <em>is</em> a <code>List</code> — nobody checks the <code>&lt;String&gt;</code> label. The line <code>String s = ds[0].get(0)</code> is what blows up, on a line with no mistake in it. <strong>(b) Returning the varargs array.</strong> In <code>batKy</code>, <code>T</code> is unknown so the created array is an <code>Object[]</code>; returning it as <code>T[]</code> and having the caller assign it to <code>String[]</code> → explosion at the call site (the same mechanism as section 3.2). Assigning to <code>Object[]</code> does not explode, and <code>lop that = Object[]</code> proves the real array is an <code>Object[]</code>. <strong>(c)</strong> only <em>reads</em> the array, never writes, never returns it: safe.</p>
<p>Why is the array in (b) an <code>Object[]</code>? Because a varargs array is <strong>created at the call site</strong>, and that call site is <em>inside</em> <code>batKy</code>, where <code>T</code> is unknown (erased to <code>Object</code>). Three steps:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Inside <code>batKy</code></span><span class="lz-d"><code>javac</code> compiles <code>mangTu(a, b, c)</code> to <code>mangTu(new Object[]{a, b, c})</code> because <code>T</code> is unknown.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Returned</span><span class="lz-d"><code>return args</code> hands back that very <code>Object[]</code>, statically labelled <code>T[]</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Inside <code>main</code></span><span class="lz-d"><code>String[] r = batKy("a","b","c")</code>: here <code>T = String</code>, so <code>javac</code> inserts <code>checkcast String[]</code> — the real array is an <code>Object[]</code> ⇒ <code>ClassCastException</code>.</span></div>
</div>

<h3>4.3 <code>@SafeVarargs</code>: a promise to the compiler</h3>
<p><code>@SafeVarargs</code> (Java 7) means: "I, the method's author, guarantee <strong>(1) I never write into the varargs array</strong> and <strong>(2) I never let the array escape</strong> (not returned, not stored in a field, not handed to unknown code)". The promise silences the warning at the declaration <em>and at every call site</em>. Because it is a promise about the <em>method body</em>, it may only be placed where the body cannot be overridden:</p>
<table>
<thead><tr><th>Allowed</th><th>Not allowed</th></tr></thead>
<tbody>
<tr><td><code>static</code>, <code>final</code>, constructors</td><td>A non-<code>final</code> instance method (a subclass override could break the promise)</td></tr>
<tr><td><code>private</code> instance methods (since Java 9)</td><td>A method that is not varargs</td></tr>
</tbody>
</table>
<pre><code class="language-java">import java.util.List;

class SvSai {
    @SafeVarargs void a(List&lt;String&gt;... x) {}              // 1: phuong thuc instance, khong final
    @SafeVarargs static void b(List&lt;String&gt; x) {}          // 2: khong phai varargs
    @SafeVarargs private void c(List&lt;String&gt;... x) {}      // OK tu Java 9 (private instance)
    @SafeVarargs final void d(List&lt;String&gt;... x) {}        // OK: final
    @SafeVarargs static void e(List&lt;String&gt;... x) {}       // OK: static
}</code></pre>
<div class="out">04b-safevarargs-sai.java:4: error: Invalid SafeVarargs annotation. Instance method a(List&lt;String&gt;...) is neither final nor private.
    @SafeVarargs void a(List&lt;String&gt;... x) {}              // 1: phuong thuc instance, khong final
                      ^
04b-safevarargs-sai.java:5: error: Invalid SafeVarargs annotation. Method b(List&lt;String&gt;) is not a varargs method.
    @SafeVarargs static void b(List&lt;String&gt; x) {}          // 2: khong phai varargs
                             ^
2 errors</div>
<p>In the JDK, <code>Arrays.asList</code> and <code>List.of</code> are <code>@SafeVarargs</code>: they only <em>read</em> the array to copy it. In the source you have at <code>ImmutableCollections.java</code> (function <code>listFromArray</code>): <code>@SafeVarargs static &lt;E&gt; List&lt;E&gt; listFromArray(E... input)</code>, whose body begins by copying into an internal array (<code>E[] tmp = (E[])new Object[input.length]</code>) — that internal array never leaves the function, so the <code>(E[])</code> cast is safe there.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — adding <code>@SafeVarargs</code> "to make the warning go away".</strong> The annotation does not make code safer; it only <em>silences</em> the warning. Putting it on a method with <code>return args;</code> (like <code>mangTu</code> above) plants a time bomb with the compiler gagged. Review rule: when you see <code>@SafeVarargs</code>, read the body and look for <strong>every</strong> place <code>args</code> appears outside a read-only <code>for</code> loop.</p></div>

<h3>4.4 Defence: catch it at the spot of insertion</h3>
<p>When you suspect pollution in a test, wrap the collection with <code>Collections.checkedList(list, String.class)</code>: it checks <em>every add</em>, so the error appears on the polluting line. See the end of <code>08-ctcache-key.java</code> (section 9 prints the whole code):</p>
<div class="out">== Collections.checkedList: bat o dung cho nhet ==
list thuong: add(42) khong loi, size = 1
checkedList: Attempt to insert class java.lang.Integer element into collection with element type class java.lang.String</div>
<p>Meaning: the plain list accepts <code>42</code> silently (size = 1), while <code>checkedList</code> throws <code>ClassCastException</code> with the message "Attempt to insert class … element into collection with element type …" — <strong>right place, right culprit</strong>. The price is one check per add, so use it in tests and debugging, rarely in production.</p>

<h3>5. Recursive bounds: <code>T extends Comparable&lt;? super T&gt;</code></h3>
<h3>5.1 Why <code>Comparable&lt;T&gt;</code> is not enough</h3>
<p>Spring Boot lesson 1.3 used <code>&lt;T extends Comparable&lt;T&gt;&gt;</code> for <code>max</code>. That is right for <code>String</code> and <code>Integer</code> but wrong for a <strong>class family</strong>: <code>Animal implements Comparable&lt;Animal&gt;</code>, <code>Dog extends Animal</code>. A <code>Dog</code> is comparable — but by <code>Animal</code>'s rule, so <code>Dog</code> is a <code>Comparable&lt;Animal&gt;</code>, <strong>not</strong> a <code>Comparable&lt;Dog&gt;</code>. With the tight signature:</p>
<pre><code class="language-java">class CanSai {
    static &lt;T extends Comparable&lt;T&gt;&gt; T maxChat(List&lt;T&gt; xs) { return xs.get(0); }

    public static void main(String[] a) {
        List&lt;Dog&gt; dogs = List.of(new Dog("Mic"), new Dog("Lu"));
        Dog d = maxChat(dogs);
    }
}</code></pre>
<div class="out">05b-can-sai.java:15: error: method maxChat in class CanSai cannot be applied to given types;
        Dog d = maxChat(dogs);
                ^
  required: List&lt;T&gt;
  found:    List&lt;Dog&gt;
  reason: inference variable T has incompatible equality constraints Animal,Dog
  where T is a type-variable:
    T extends Comparable&lt;T&gt; declared in method &lt;T&gt;maxChat(List&lt;T&gt;)
1 error</div>
<p>The message "incompatible equality constraints Animal,Dog" says it briefly: <code>List&lt;Dog&gt;</code> forces <code>T = Dog</code>, while the bound <code>T extends Comparable&lt;T&gt;</code> forces <code>T = Animal</code> (a Dog is only comparable with <code>Animal</code>) — the two requirements clash. The fix is <code>Comparable&lt;<strong>? super</strong> T&gt;</code>: "<code>T</code> is comparable with <em>T or an ancestor of T</em>". This is <strong>PECS at a second level</strong>: <code>Comparable</code> is a <em>consumer</em> (it takes a <code>T</code> in to compare) so it uses <code>super</code>; the input list is a <em>producer</em> so <code>Collection&lt;? extends T&gt;</code>. Analogy: a competition for "dogs" judged together with "animals" — the referee is the <em>common rule of the Animal species</em>, which can score every Dog.</p>
<h3>5.2 Run (5): <code>max</code>, the real signature of <code>Collections.max</code>, <code>Enum</code>, the self-typed builder</h3>
<pre><code class="language-java">import java.lang.reflect.Method;
import java.lang.reflect.TypeVariable;
import java.util.Arrays;
import java.util.Collection;
import java.util.Collections;
import java.util.List;

class CanDeQuy {
    static class Animal implements Comparable&lt;Animal&gt; {
        final String ten;
        Animal(String ten) { this.ten = ten; }
        @Override public int compareTo(Animal o) { return ten.compareTo(o.ten); }
        @Override public String toString() { return getClass().getSimpleName() + "(" + ten + ")"; }
    }
    static class Dog extends Animal { Dog(String ten) { super(ten); } }

    // Chu ky "dung": T so sanh duoc voi T hoac voi MOT TO TIEN cua T; nguon la ? extends T
    static &lt;T extends Comparable&lt;? super T&gt;&gt; T max(Collection&lt;? extends T&gt; xs) {
        T best = null;
        for (T x : xs) if (best == null || x.compareTo(best) &gt; 0) best = x;
        return best;
    }

    // Mau "self type": Builder&lt;B extends Builder&lt;B&gt;&gt;
    static abstract class Builder&lt;B extends Builder&lt;B&gt;&gt; {
        String ten; int cao;
        abstract B self();
        B ten(String t) { ten = t; return self(); }
        B cao(int c) { cao = c; return self(); }
    }
    static class PizzaBuilder extends Builder&lt;PizzaBuilder&gt; {
        boolean pho_mai;
        PizzaBuilder self() { return this; }
        PizzaBuilder phoMai() { pho_mai = true; return this; }
        String build() { return "Pizza " + ten + " cao " + cao + " phoMai=" + pho_mai; }
    }

    public static void main(String[] args) throws Exception {
        List&lt;Dog&gt; dogs = List.of(new Dog("Mic"), new Dog("Lu"), new Dog("Bi"));
        Dog d = max(dogs);                                         // T suy ra la Dog; Dog implements Comparable&lt;Animal&gt;
        System.out.println("max(dogs) = " + d);

        System.out.println("== Chu ky that cua Collections.max ==");
        Method m = Collections.class.getMethod("max", Collection.class);
        System.out.println(m.toGenericString());
        System.out.println("kieu tra ve sau khi xoa kieu: " + m.getReturnType().getName());
        TypeVariable&lt;?&gt; tv = m.getTypeParameters()[0];
        System.out.println("can cua T: " + Arrays.toString(tv.getBounds()));

        System.out.println("== Enum&lt;E extends Enum&lt;E&gt;&gt; ==");
        TypeVariable&lt;?&gt; e = Enum.class.getTypeParameters()[0];
        System.out.println("Enum.class.toGenericString() = " + Enum.class.toGenericString());
        System.out.println("can cua E: " + Arrays.toString(e.getBounds()));
        System.out.println("Thread.State cha: " + Thread.State.class.getGenericSuperclass());

        System.out.println("== Builder tu-kieu ==");
        System.out.println(new PizzaBuilder().ten("Hai san").cao(3).phoMai().build());
    }
}</code></pre>
<div class="out">max(dogs) = Dog(Mic)
== Chu ky that cua Collections.max ==
public static &lt;T extends java.lang.Object &amp; java.lang.Comparable&lt;? super T&gt;&gt; T java.util.Collections.max(java.util.Collection&lt;? extends T&gt;)
kieu tra ve sau khi xoa kieu: java.lang.Object
can cua T: [class java.lang.Object, java.lang.Comparable&lt;? super T&gt;]
== Enum&lt;E extends Enum&lt;E&gt;&gt; ==
Enum.class.toGenericString() = public abstract class java.lang.Enum&lt;E extends java.lang.Enum&lt;E&gt;&gt;
can cua E: [java.lang.Enum&lt;E&gt;]
Thread.State cha: java.lang.Enum&lt;java.lang.Thread$State&gt;
== Builder tu-kieu ==
Pizza Hai san cao 3 phoMai=true</div>
<p>Three things to read from the output:</p>
<ul>
<li><strong><code>max(dogs)</code> works</strong> with the signature <code>&lt;T extends Comparable&lt;? super T&gt;&gt; T max(Collection&lt;? extends T&gt;)</code>: <code>T = Dog</code>, <code>Dog</code> is a <code>Comparable&lt;Animal&gt;</code> and <code>Animal</code> is an ancestor of <code>Dog</code>. "Mic" is the largest alphabetically.</li>
<li><strong>The real signature of <code>Collections.max</code></strong> prints as <code>&lt;T extends java.lang.Object &amp; java.lang.Comparable&lt;? super T&gt;&gt;</code>, and the return type after erasure is <strong><code>java.lang.Object</code></strong>. With several bounds (<code>A &amp; B</code>) erasure takes the <em>first</em> bound. Writing just <code>T extends Comparable&lt;? super T&gt;</code> would erase to <code>Comparable</code> and change the binary signature of <code>max</code> compared with the pre-Java-5 version (which returned <code>Object</code>); putting <code>Object &amp;</code> first keeps the old signature, so previously compiled code still runs. That is the commonly given reason for this odd <code>Object &amp;</code>.</li>
<li><strong><code>Enum&lt;E extends Enum&lt;E&gt;&gt;</code></strong>: "<code>E</code> is an enum comparable with itself". Every enum of yours (<code>Thread.State</code> prints <code>Enum&lt;Thread$State&gt;</code>) is a subclass that points back at itself. This pattern is called a <strong>recursive bound</strong> (F-bounded type — a self-referencing type).</li>
</ul>
<p>The same pattern appears daily in <strong>inheritable builders</strong>: <code>Builder&lt;B extends Builder&lt;B&gt;&gt;</code> with <code>abstract B self()</code>. Thanks to it, <code>ten(...)</code> and <code>cao(...)</code> defined in the parent still return <code>PizzaBuilder</code>, so the chain <code>.ten(...).cao(...).phoMai()</code> can continue with the subclass's own method. If <code>ten()</code> returned <code>Builder</code>, you could not call <code>phoMai()</code> after it. You will meet this technique again in Lombok's <code>@SuperBuilder</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing <code>Comparable&lt;T&gt;</code> in a public API.</strong> The API works for <code>String</code> and <code>Integer</code> in tests, then breaks when a user passes a subclass of an already-<code>Comparable</code> class (Dog, or <code>java.sql.Timestamp</code> versus <code>java.util.Date</code>…). Rule of thumb: <strong>a <code>Comparable</code>/<code>Comparator</code> parameter is a consumer ⇒ <code>? super</code></strong>; an input <code>Collection</code> ⇒ <code>? extends</code>. The standard signature: <code>&lt;T extends Comparable&lt;? super T&gt;&gt; T max(Collection&lt;? extends T&gt;)</code>.</p></div>

<h3>6. The super type token: why Jackson's <code>TypeReference</code> can read <code>List&lt;Lab&gt;</code></h3>
<h3>6.1 The problem: <code>Class&lt;List&lt;String&gt;&gt;</code> does not exist</h3>
<p>When a library needs "to know a type" that has been erased, the simplest way is to <strong>pass the type in as an argument</strong>: <code>Class&lt;T&gt;</code> as a <strong>type token</strong>. <code>String.class</code> has type <code>Class&lt;String&gt;</code>; with <code>Class.cast</code> you get a run-time check. This is enough for types <em>without parameters</em> and is the base of the "typed key" in section 9. But <strong>there is no <code>List&lt;String&gt;.class</code></strong> — only <code>List.class</code> — so for <code>List&lt;Lab&gt;</code> the library knows "a list" but not what the elements are:</p>
<pre><code class="language-java">// (this snippet needs Jackson/Spring — not run here)
ObjectMapper om = new ObjectMapper();

// WRONG: List.class carries no type argument =&gt; elements are LinkedHashMap, not Lab.
// Assigning the raw List to List&lt;Lab&gt; only gives an unchecked warning; it still compiles.
List&lt;Lab&gt; labs1 = om.readValue(json, List.class);
Lab l = labs1.get(0);   // BOOM ClassCastException: javac inserted checkcast Lab here

// RIGHT: the anonymous subclass {} keeps List&lt;Lab&gt; in the class file
List&lt;Lab&gt; labs2 = om.readValue(json, new TypeReference&lt;List&lt;Lab&gt;&gt;() {});

// Spring, same idea: ParameterizedTypeReference
ResponseEntity&lt;List&lt;Lab&gt;&gt; r = rest.exchange(url, HttpMethod.GET, null,
        new ParameterizedTypeReference&lt;List&lt;Lab&gt;&gt;() {});</code></pre>
<p>Without <code>TypeReference</code>, Jackson sees a JSON array of objects and uses its default type for "an object of unknown type", <code>LinkedHashMap</code> — the program compiles (with only an <code>unchecked</code> warning on the line that assigns a raw <code>List</code> to <code>List&lt;Lab&gt;</code>) and runs. Only at <code>Lab l = labs1.get(0);</code> does a <code>ClassCastException</code> hit: since <code>labs1</code> is declared <code>List&lt;Lab&gt;</code>, <code>javac</code> inserts <code>checkcast Lab</code> right where the element is taken out, and a <code>LinkedHashMap</code> cannot be cast to <code>Lab</code>. (Had you declared a raw <code>List labs1</code>, <code>labs1.get(0)</code> would be just an <code>Object</code> and <code>.getName()</code> would not even compile — hence the example declares <code>List&lt;Lab&gt;</code>.) Sound familiar? That is heap pollution from section 4, this time caused by a library for lack of information.</p>
<h3>6.2 The trick: an anonymous subclass keeps the <code>Signature</code></h3>
<p>Recall section 1: erasure does not touch the <strong>declared</strong> signature of a <em>superclass</em>. If you write <code>new TypeRef&lt;List&lt;String&gt;&gt;() {}</code> — note the pair of braces <code>{}</code> — you create an <strong>anonymous subclass</strong> whose <code>extends TypeRef&lt;List&lt;String&gt;&gt;</code> clause is recorded in its <code>Signature</code>. Code inside <code>TypeRef</code> then just asks <code>getClass().getGenericSuperclass()</code> to recover <code>List&lt;String&gt;</code>. This technique is called the <strong>super type token</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Write <code>{}</code></span><span class="lz-d"><code>new TypeRef&lt;List&lt;String&gt;&gt;() {}</code> — <code>javac</code> creates a new class <code>X$1 extends TypeRef&lt;List&lt;String&gt;&gt;</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Record the Signature</span><span class="lz-d">The class file of <code>X$1</code> has a <code>Signature</code> attribute containing exactly <code>TypeRef&lt;Ljava/util/List&lt;Ljava/lang/String;&gt;;&gt;</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">The constructor reads</span><span class="lz-d"><code>getClass().getGenericSuperclass()</code> returns a <code>ParameterizedType</code>; <code>getActualTypeArguments()[0]</code> is <code>List&lt;String&gt;</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">The library uses it</span><span class="lz-d">Jackson/Spring know the element is <code>String</code> (or <code>Lab</code>) and build the right objects.</span></div>
</div>
<h3>6.3 Run (6): write your own <code>TypeRef</code> and a mini decoder</h3>
<p>File <code>06-type-token.java</code> has <code>TypeRef&lt;T&gt;</code> (12 real lines), a decoder that turns the string <code>"[1, 2, 3]"</code> into a <code>List</code> whose element type is decided by the <code>TypeRef</code>, and three experiments about the traps:</p>
<pre><code class="language-java">import java.lang.reflect.Field;
import java.lang.reflect.ParameterizedType;
import java.lang.reflect.Type;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

class TypeTokenDemo {
    // ---- Token don gian: Class&lt;T&gt; (typesafe heterogeneous container) ----
    static class TuiDo {
        private final Map&lt;Class&lt;?&gt;, Object&gt; m = new HashMap&lt;&gt;();
        &lt;T&gt; void dat(Class&lt;T&gt; kieu, T v) { m.put(kieu, kieu.cast(v)); }
        &lt;T&gt; T lay(Class&lt;T&gt; kieu) { return kieu.cast(m.get(kieu)); }
    }

    // ---- Super type token: lop truu tuong, luon tao lop con an danh {} ----
    static abstract class TypeRef&lt;T&gt; {
        final Type type;
        protected TypeRef() {
            Type sup = getClass().getGenericSuperclass();
            if (!(sup instanceof ParameterizedType p))
                throw new IllegalStateException("thieu tham so kieu: dung new TypeRef&lt;...&gt;() {}");
            type = p.getActualTypeArguments()[0];
        }
    }

    // ---- Bo "giai ma" mini: doc chuoi "[1,2,3]" thanh List&lt;phan tu dung kieu&gt; ----
    @SuppressWarnings("unchecked")
    static &lt;T&gt; T doc(String json, TypeRef&lt;T&gt; ref) {
        if (ref.type instanceof ParameterizedType p &amp;&amp; p.getRawType() == List.class
                &amp;&amp; p.getActualTypeArguments()[0] instanceof Class&lt;?&gt; phanTu) {
            List&lt;Object&gt; kq = new ArrayList&lt;&gt;();
            String ruot = json.substring(1, json.length() - 1);
            for (String s : ruot.split(",")) {
                s = s.trim();
                if (phanTu == Integer.class) kq.add(Integer.valueOf(s));
                else if (phanTu == Double.class) kq.add(Double.valueOf(s));
                else kq.add(s);
            }
            return (T) kq;
        }
        throw new UnsupportedOperationException("chua ho tro " + ref.type);
    }

    static &lt;T&gt; TypeRef&lt;T&gt; sai() { return new TypeRef&lt;T&gt;() {}; }   // T chua biet luc chay

    List&lt;Map&lt;String, Integer&gt;&gt; truong;                              // Signature luu o truong

    public static void main(String[] a) throws Exception {
        System.out.println("== 1. Class&lt;T&gt; la du khi kieu khong co tham so ==");
        TuiDo t = new TuiDo();
        t.dat(String.class, "xin chao"); t.dat(Integer.class, 42);
        String s = t.lay(String.class); int n = t.lay(Integer.class);
        System.out.println(s + " " + n);

        System.out.println("== 2. TypeRef doc duoc tham so kieu qua lop con an danh ==");
        System.out.println(new TypeRef&lt;String&gt;() {}.type);
        System.out.println(new TypeRef&lt;List&lt;String&gt;&gt;() {}.type);
        System.out.println(new TypeRef&lt;Map&lt;String, List&lt;Integer&gt;&gt;&gt;() {}.type);
        TypeRef&lt;List&lt;Integer&gt;&gt; ref = new TypeRef&lt;&gt;() {};
        System.out.println("lop that cua ref: " + ref.getClass().getName() + ", cha: " + ref.getClass().getGenericSuperclass());

        System.out.println("== 3. Cung chuoi, hai kieu dich ==");
        List&lt;Integer&gt; so = doc("[1, 2, 3]", new TypeRef&lt;List&lt;Integer&gt;&gt;() {});
        List&lt;String&gt; chu = doc("[1, 2, 3]", new TypeRef&lt;List&lt;String&gt;&gt;() {});
        System.out.println(so + " phan tu dau la " + so.get(0).getClass().getSimpleName());
        System.out.println(chu + " phan tu dau la " + chu.get(0).getClass().getSimpleName());

        System.out.println("== 4. Bay: T con la bien kieu ==");
        System.out.println("sai&lt;Integer&gt;().type = " + TypeTokenDemo.&lt;Integer&gt;sai().type
                + "  (" + TypeTokenDemo.&lt;Integer&gt;sai().type.getClass().getSimpleName() + ")");
        try { doc("[1]", TypeTokenDemo.&lt;List&lt;Integer&gt;&gt;sai()); }
        catch (UnsupportedOperationException e) { System.out.println("doc(): " + e.getMessage()); }

        System.out.println("== 5. Quen dau {}: khong co lop con an danh ==");
        try {
            @SuppressWarnings({"rawtypes", "unchecked"})
            TypeRef r = new TypeRef() {};
        } catch (IllegalStateException e) { System.out.println(e.getMessage()); }

        System.out.println("== 6. Chu ky generic cua TRUONG con song trong class file ==");
        Field f = TypeTokenDemo.class.getDeclaredField("truong");
        System.out.println("getType()        = " + f.getType());
        System.out.println("getGenericType() = " + f.getGenericType());
    }
}</code></pre>
<div class="out">== 1. Class&lt;T&gt; la du khi kieu khong co tham so ==
xin chao 42
== 2. TypeRef doc duoc tham so kieu qua lop con an danh ==
class java.lang.String
java.util.List&lt;java.lang.String&gt;
java.util.Map&lt;java.lang.String, java.util.List&lt;java.lang.Integer&gt;&gt;
lop that cua ref: TypeTokenDemo$5, cha: TypeTokenDemo$TypeRef&lt;java.util.List&lt;java.lang.Integer&gt;&gt;
== 3. Cung chuoi, hai kieu dich ==
[1, 2, 3] phan tu dau la Integer
[1, 2, 3] phan tu dau la String
== 4. Bay: T con la bien kieu ==
sai&lt;Integer&gt;().type = T  (TypeVariableImpl)
doc(): chua ho tro T
== 5. Quen dau {}: khong co lop con an danh ==
thieu tham so kieu: dung new TypeRef&lt;...&gt;() {}
== 6. Chu ky generic cua TRUONG con song trong class file ==
getType()        = interface java.util.List
getGenericType() = java.util.List&lt;java.util.Map&lt;java.lang.String, java.lang.Integer&gt;&gt;</div>
<p>Read by section: <strong>(2)</strong> <code>TypeRef</code> prints back the full type, even nested like <code>Map&lt;String, List&lt;Integer&gt;&gt;</code>; the real class is <code>TypeTokenDemo$5</code> and its parent is <code>TypeRef&lt;List&lt;Integer&gt;&gt;</code>. <strong>(3)</strong> <em>the same string</em> <code>"[1, 2, 3]"</code> yields a <code>List</code> of <code>Integer</code> or of <code>String</code> depending only on the <code>TypeRef</code> passed in — exactly how Jackson picks <code>Lab</code> or <code>Map</code>. <strong>(6)</strong> the field <code>truong</code> is declared <code>List&lt;Map&lt;String,Integer&gt;&gt;</code>: <code>getType()</code> gives only <code>interface java.util.List</code>, while <code>getGenericType()</code> reads <code>Signature</code> and returns the full type — this is how Spring/Hibernate/Jackson learn the type of an entity/DTO field.</p>
<p>Look straight into the class files of anonymous classes number 3 and 4 (<code>javap -v</code>, filtered) and the list of compiled files:</p>
<div class="out">class TypeTokenDemo$3 extends TypeTokenDemo$TypeRef&lt;java.util.List&lt;java.lang.String&gt;&gt;
Signature: #12                          // LTypeTokenDemo$TypeRef&lt;Ljava/util/List&lt;Ljava/lang/String;&gt;;&gt;;
class TypeTokenDemo$4 extends TypeTokenDemo$TypeRef&lt;java.util.Map&lt;java.lang.String, java.util.List&lt;java.lang.Integer&gt;&gt;&gt;
Signature: #12                          // LTypeTokenDemo$TypeRef&lt;Ljava/util/Map&lt;Ljava/lang/String;Ljava/util/List&lt;Ljava/lang/Integer;&gt;;&gt;;&gt;;</div>
<div class="out">TypeTokenDemo.class
TypeTokenDemo$1.class
TypeTokenDemo$2.class
TypeTokenDemo$3.class
TypeTokenDemo$4.class
TypeTokenDemo$5.class
TypeTokenDemo$6.class
TypeTokenDemo$7.class
TypeTokenDemo$8.class
TypeTokenDemo$TuiDo.class
TypeTokenDemo$TypeRef.class</div>
<p>The <code>Signature</code> contains the whole <code>List&lt;String&gt;</code>. There are <strong>eight files</strong> <code>TypeTokenDemo$1.class … $8.class</code> — each <code>{}</code> in <code>main</code> produced exactly one anonymous class — plus the other three (the main class and the two nested classes <code>TuiDo</code>, <code>TypeRef</code>). The cost is small but real: <strong>every place that writes <code>new TypeReference&lt;…&gt;() {}</code> adds one class</strong> to load into Metaspace (the memory area holding class information), so people usually declare it once as a <code>static final</code> constant instead of creating it on every call.</p>
<p>One more detail about anonymous classes: each lives in its <strong>own class file</strong> (<code>TypeTokenDemo$3.class</code>), and if you write <code>{}</code> in an <strong>instance method</strong>, <code>javac</code> makes its constructor take the enclosing object too (<code>this$0</code>). On <code>javac</code> 21 the <code>this$0</code> field is kept only when the anonymous body really uses the enclosing instance (older <code>javac</code>, 17 and below, always kept it), but when it is kept the token is tied to the whole enclosing object — a long-lived token keeps that object alive (a memory leak). Verify with <code>06b-anon-outer.java</code> (<code>A$1</code> created in an instance method, <code>A$2</code> created in an instance method and using <code>A.this</code>, <code>A$3</code> created in a <code>static</code> method):</p>
<pre><code class="language-java">import java.util.*;
class A {
  static abstract class R&lt;T&gt;{}
  Object inst(){ return new R&lt;List&lt;String&gt;&gt;(){}; }
  Object inst2(){ return new R&lt;List&lt;String&gt;&gt;(){ Object o(){ return A.this; } }; }
  static Object st(){ return new R&lt;List&lt;String&gt;&gt;(){}; }
}</code></pre>
<div class="out">class A$1 extends A$R&lt;java.util.List&lt;java.lang.String&gt;&gt; {
  A$1(A);
}
class A$2 extends A$R&lt;java.util.List&lt;java.lang.String&gt;&gt; {
  final A this$0;
  A$2(A);
  java.lang.Object o();
}
class A$3 extends A$R&lt;java.util.List&lt;java.lang.String&gt;&gt; {
  A$3();
}</div>
<p>Only <code>A$2</code> has a <code>this$0</code> field; <code>A$3</code> (created in <code>static</code> code) does not even take an enclosing-instance parameter. So declare tokens as <code>static final</code> or create them in a <code>static</code> context; and the base <code>TypeRef</code> class should be a <strong><code>static</code> nested class</strong> (as in the file above) so its constructor can call <code>getGenericSuperclass()</code> without dragging in the enclosing class.</p>
<h3>6.4 Three traps of the super type token</h3>
<p>Sections (4) and (5) of the output: <strong>(i)</strong> in the generic method <code>&lt;T&gt; TypeRef&lt;T&gt; sai()</code> you write <code>new TypeRef&lt;T&gt;() {}</code>: <code>T</code> is just a <em>type variable</em> still unknown, so <code>type</code> prints <code>T</code> (a <code>TypeVariable</code>), not <code>Integer</code> or <code>List&lt;Integer&gt;</code> from the call site — the decoder cannot handle it ("chua ho tro T"). Create the token <strong>where the concrete type is known</strong> and pass it down. <strong>(ii)</strong> forget the <code>{}</code> and there is no anonymous subclass, so <code>getGenericSuperclass()</code> does not return a <code>ParameterizedType</code> — the constructor throws "thieu tham so kieu". (This is why the real <code>TypeRef</code> is declared <code>abstract</code>: without <code>{}</code> it does not even compile.) <strong>(iii)</strong> the token captures the type <em>declared at the superclass</em>, not the type of an object: it does not help you guess the type of a <code>List</code> that already exists.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — wrapping <code>TypeReference</code> in your own generic method.</strong> Writing a helper <code>&lt;T&gt; T doc(String json) { return om.readValue(json, new TypeReference&lt;T&gt;() {}); }</code> and calling <code>doc(json)</code> for <code>List&lt;Lab&gt;</code>: the <code>T</code> inside is an unresolved type variable, not <code>List&lt;Lab&gt;</code> → the result is <code>LinkedHashMap</code> again. Correct: the helper takes a <code>TypeReference&lt;T&gt;</code> parameter (like <code>doc(String, TypeRef&lt;T&gt;)</code> above) or a <code>Class&lt;T&gt;</code>.</p></div>
<h3>6.5 Compared with Node.js / TypeScript</h3>
<p>You are used to <code>JSON.parse(body)</code> returning "anything" and TypeScript's <code>interface Lab</code>. The crucial difference: <strong>TypeScript erases types completely</strong> when compiling to JavaScript — there is no step like <code>Signature</code> to read back. So to check types at run time you must bring in a <em>value</em> that describes the type, for example the schema of the <code>zod</code> library. That is the same idea as a Java type token: <strong>a type must enter the program as data</strong> before the runtime can use it. Java's advantage is that <code>{}</code> lets you take that data from the declared signature without writing a second schema.</p>
<pre><code class="language-javascript">// TypeScript: kiểu bị xoá HOÀN TOÀN khi biên dịch ra JavaScript, không còn Signature nào để đọc.
// Muốn kiểm kiểu lúc chạy, bạn phải đưa một GIÁ TRỊ mô tả kiểu (schema) — cùng ý với type token.
import { z } from "zod";
const Lab = z.object({ id: z.number(), name: z.string() });
const labs = z.array(Lab).parse(JSON.parse(body));   // schema = "thẻ kiểu" chạy được lúc runtime</code></pre>

<h3>7. Erasure and overloading</h3>
<h3>7.1 Two methods with the same erasure: does not compile</h3>
<p>Overloads (same name, different parameters) must be distinguishable <strong>after erasure</strong>, because the class file stores only the erased signature. Three cases rejected in <code>07b-nap-chong-sai.java</code>:</p>
<pre><code class="language-java">import java.util.List;

class NapChong {
    void xuLy(List&lt;String&gt; a) {}
    void xuLy(List&lt;Integer&gt; a) {}                  // 1: cung ban xoa kieu

    static &lt;T&gt; void h(T x) {}
    static void h(Object x) {}                     // 2: &lt;T&gt; void h(T) xoa kieu thanh h(Object)
}
class Cha { void g(List&lt;String&gt; x) {} }
class Con extends Cha { void g(List&lt;Integer&gt; x) {} }   // 3: khong ghi de, cung khong nap chong duoc</code></pre>
<div class="out">07b-nap-chong-sai.java:5: error: name clash: xuLy(List&lt;Integer&gt;) and xuLy(List&lt;String&gt;) have the same erasure
    void xuLy(List&lt;Integer&gt; a) {}                  // 1: cung ban xoa kieu
         ^
07b-nap-chong-sai.java:8: error: name clash: h(Object) and &lt;T&gt;h(T) have the same erasure
    static void h(Object x) {}                     // 2: &lt;T&gt; void h(T) xoa kieu thanh h(Object)
                ^
  where T is a type-variable:
    T extends Object declared in method &lt;T&gt;h(T)
07b-nap-chong-sai.java:11: error: name clash: g(List&lt;Integer&gt;) in Con and g(List&lt;String&gt;) in Cha have the same erasure, yet neither overrides the other
class Con extends Cha { void g(List&lt;Integer&gt; x) {} }   // 3: khong ghi de, cung khong nap chong duoc
                             ^
3 errors</div>
<p>Case 3 is worth noticing: <code>Con.g(List&lt;Integer&gt;)</code> does <em>not</em> override <code>Cha.g(List&lt;String&gt;)</code> (different parameters) and <em>cannot</em> overload it either (same erasure) — so it is forbidden. The tidy fixes: rename (<code>xuLyChuoi</code>, <code>xuLySo</code>), or merge into one generic method <code>&lt;T&gt; void xuLy(List&lt;T&gt;)</code>.</p>
<h3>7.2 Overloads are chosen <strong>at compile time</strong> by the erased type</h3>
<p>Less well known: when two overloads <em>are</em> legal, <code>javac</code> picks one <strong>by the static type</strong> of the expression at the call site — and inside a generic method the static type of <code>x : T</code> is the <strong>erased bound</strong> of <code>T</code>, not the type of the argument at run time. File <code>07-nap-chong-tinh.java</code> has three overloads <code>in(Object)</code>, <code>in(String)</code>, <code>in(CharSequence)</code> and generic methods forwarding the call:</p>
<pre><code class="language-java">import java.util.List;

class NapChongTinh {
    static void in(Object o)       { System.out.println("  in(Object)       &lt;- " + o); }
    static void in(String s)       { System.out.println("  in(String)       &lt;- " + s); }
    static void in(CharSequence c) { System.out.println("  in(CharSequence) &lt;- " + c); }

    static &lt;T&gt; void qua(T x)                         { in(x); }   // T xoa thanh Object
    static &lt;T extends CharSequence&gt; void quaCs(T x)  { in(x); }   // T xoa thanh CharSequence
    static &lt;T extends String&gt; void quaStr(T x)       { in(x); }   // T xoa thanh String

    public static void main(String[] a) {
        String s = "xin chao";
        System.out.println("goi truc tiep:");
        in(s);
        System.out.println("qua(T):");
        qua(s);
        System.out.println("quaCs(T extends CharSequence):");
        quaCs(s);
        System.out.println("quaStr(T extends String):");
        quaStr(s);
        Object o = s;
        System.out.println("bien tinh kieu Object tro toi String:");
        in(o);
        System.out.println("List&lt;String&gt;.get -&gt; kieu tinh la String:");
        in(List.of("x").get(0));
    }
}</code></pre>
<div class="out">goi truc tiep:
  in(String)       &lt;- xin chao
qua(T):
  in(Object)       &lt;- xin chao
quaCs(T extends CharSequence):
  in(CharSequence) &lt;- xin chao
quaStr(T extends String):
  in(String)       &lt;- xin chao
bien tinh kieu Object tro toi String:
  in(Object)       &lt;- xin chao
List&lt;String&gt;.get -&gt; kieu tinh la String:
  in(String)       &lt;- x</div>
<table>
<thead><tr><th>Call site</th><th>Static type of the argument</th><th>Overload chosen</th></tr></thead>
<tbody>
<tr><td><code>in(s)</code> directly</td><td><code>String</code></td><td><code>in(String)</code></td></tr>
<tr><td><code>qua(T x)</code> — unbounded <code>T</code></td><td><code>T</code> → <code>Object</code></td><td><code>in(Object)</code> <em>even though a string was passed</em></td></tr>
<tr><td><code>quaCs(T extends CharSequence)</code></td><td><code>T</code> → <code>CharSequence</code></td><td><code>in(CharSequence)</code></td></tr>
<tr><td><code>quaStr(T extends String)</code></td><td><code>T</code> → <code>String</code></td><td><code>in(String)</code></td></tr>
<tr><td><code>Object o = s; in(o)</code></td><td><code>Object</code></td><td><code>in(Object)</code></td></tr>
</tbody>
</table>
<p>Analogy: a switchboard operator looks only at the <strong>department label stuck on the slip</strong> (static type) to route the call, not at who is inside the envelope (the real type) — "opening the envelope" exists only for <em>overridden</em> methods (chosen at run time by the real class), not for <em>overloaded</em> ones. A real-life case: you write a utility <code>&lt;T&gt; void log(T x)</code> that calls <code>format(x)</code>, with overloads <code>format(Date)</code> and <code>format(Object)</code> — every call goes into <code>format(Object)</code> and you think the <code>Date</code> version is "broken". Tip: to choose by real type, use <strong>overriding</strong> (polymorphism) or <code>instanceof</code>/pattern <code>switch</code>; do not rely on overloading.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — expecting "smart" overloading with generics.</strong> <code>void in(Object)</code> / <code>void in(String)</code> are not two <code>if</code> branches at run time. Through a generic class or an <code>Object</code> variable, the <code>String</code> version is never called. When you need to branch on the real type, override or use a pattern <code>switch</code> (Java 21).</p></div>

<h3>8. Inside the JDK: how collection classes solve the generic-array problem</h3>
<p>The JDK uses no trick you have not seen in section 3. <code>09-jdk-mang.java</code> opens the array fields inside five collection classes through reflection (needs <code>--add-opens java.base/java.util=ALL-UNNAMED</code>, explained in lesson 4.2) and prints the <strong>real class</strong> of each array:</p>
<pre><code class="language-java">import java.lang.reflect.Field;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.PriorityQueue;

class JdkMang {
    enum Mau { DO, XANH }
    static Object truong(Object o, String ten) throws Exception {
        Field f = o.getClass().getDeclaredField(ten);
        f.setAccessible(true);
        return f.get(o);
    }
    public static void main(String[] a) throws Exception {
        ArrayList&lt;String&gt; al = new ArrayList&lt;&gt;(); al.add("x");
        HashMap&lt;String, Integer&gt; hm = new HashMap&lt;&gt;(); hm.put("k", 1);
        PriorityQueue&lt;Integer&gt; pq = new PriorityQueue&lt;&gt;(); pq.add(3);
        ArrayDeque&lt;String&gt; dq = new ArrayDeque&lt;&gt;(); dq.add("y");
        EnumMap&lt;Mau, String&gt; em = new EnumMap&lt;&gt;(Mau.class); em.put(Mau.DO, "do");
        System.out.println("ArrayList&lt;String&gt;.elementData   : " + truong(al, "elementData").getClass().getSimpleName());
        System.out.println("HashMap&lt;String,Integer&gt;.table   : " + truong(hm, "table").getClass().getSimpleName());
        System.out.println("PriorityQueue&lt;Integer&gt;.queue    : " + truong(pq, "queue").getClass().getSimpleName());
        System.out.println("ArrayDeque&lt;String&gt;.elements     : " + truong(dq, "elements").getClass().getSimpleName());
        System.out.println("EnumMap&lt;Mau,String&gt;.keyUniverse : " + truong(em, "keyUniverse").getClass().getSimpleName());
        System.out.println("EnumMap&lt;Mau,String&gt;.vals        : " + truong(em, "vals").getClass().getSimpleName());
    }
}</code></pre>
<div class="out">ArrayList&lt;String&gt;.elementData   : Object[]
HashMap&lt;String,Integer&gt;.table   : Node[]
PriorityQueue&lt;Integer&gt;.queue    : Object[]
ArrayDeque&lt;String&gt;.elements     : Object[]
EnumMap&lt;Mau,String&gt;.keyUniverse : Mau[]
EnumMap&lt;Mau,String&gt;.vals        : Object[]</div>
<ul>
<li><strong><code>ArrayList.elementData</code> is an <code>Object[]</code></strong>, and elements are read through a tiny function that casts each one — <code>ArrayList.java</code>, function <code>elementData(int index)</code>: <code>@SuppressWarnings("unchecked") E elementData(int index) { return (E) elementData[index]; }</code>. This is way (5) from section 3.2: the array is never handed out as <code>E[]</code>.</li>
<li><strong>ArrayList's <code>toArray(T[] a)</code></strong> when your array is too small: <code>return (T[]) Arrays.copyOf(elementData, size, a.getClass());</code> — it takes the <strong>real class of the array the caller supplied</strong> as a token (<code>a.getClass()</code>), because the JDK itself cannot create a <code>T[]</code> either. That is why <code>toArray</code> needs an array parameter.</li>
<li><strong><code>HashMap.table</code> is a <code>Node[]</code></strong>: in <code>HashMap.java</code>, <code>resize()</code> has <code>@SuppressWarnings({"rawtypes","unchecked"}) Node&lt;K,V&gt;[] newTab = (Node&lt;K,V&gt;[])new Node[newCap];</code>. <code>new Node[newCap]</code> uses the <em>raw type</em> (reifiable) and casts to <code>Node&lt;K,V&gt;[]</code> — safe because the array never leaves the class and every <code>Node</code> inside is created by <code>HashMap</code>.</li>
<li><strong><code>PriorityQueue.queue</code> is an <code>Object[]</code></strong>, and function <code>siftUpComparable</code> uses the same bound <code>Comparable&lt;? super T&gt;</code> as section 5. The whole function (JDK 21.0.9) is right below this list: the element is only known to be a <code>T</code> (no bound), so it must be <strong>cast once</strong> to <code>Comparable&lt;? super T&gt;</code> before calling <code>compareTo</code>; <code>? super T</code> is used because <code>compareTo</code> <em>takes</em> a <code>T</code> in (a consumer), the reason from section 5.1.</li>
<li><strong><code>EnumMap</code></strong> is the best case: its constructor <code>public EnumMap(Class&lt;K&gt; keyType)</code> <strong>takes a <code>Class&lt;K&gt;</code> type token</strong>, and <code>keyUniverse</code> (type <code>K[]</code>) comes from <code>getKeyUniverse(keyType)</code>, so it is a <em>genuine</em> <code>Mau[]</code> — not an <code>Object[]</code>. <code>vals</code> (the values) stays an <code>Object[]</code> because <code>V</code> has no token.</li>
</ul>
<pre><code class="language-java">// PriorityQueue.java (JDK 21.0.9) - queue is an Object[]; x is only known to be a T
private static &lt;T&gt; void siftUpComparable(int k, T x, Object[] es) {
    Comparable&lt;? super T&gt; key = (Comparable&lt;? super T&gt;) x;   // cast T -&gt; Comparable&lt;? super T&gt;
    while (k &gt; 0) {
        int parent = (k - 1) &gt;&gt;&gt; 1;
        Object e = es[parent];
        if (key.compareTo((T) e) &gt;= 0)                        // key.compareTo(T): takes a T in
            break;
        es[k] = e;
        k = parent;
    }
    es[k] = key;
}</code></pre>
<p>Takeaway: the JDK uses exactly three tricks — <strong>Object[] + cast each element</strong>, <strong>a raw type when creating the array</strong>, <strong>a <code>Class&lt;K&gt;</code> type token when a correctly typed array is needed</strong> — always with <code>@SuppressWarnings("unchecked")</code> on the <em>smallest</em> possible scope.</p>

<h3>9. Project milestone: typed keys for CTCache</h3>
<p>CTCache (the course-long project) stores <code>Map&lt;String, Object&gt;</code>; callers must cast on reading, and every cast is a potential <code>ClassCastException</code>. With a <code>Class&lt;T&gt;</code> type token we get a <strong>typed key</strong> (a typesafe heterogeneous container — a store holding values of many types safely, a well-known idea from the book <em>Effective Java</em>): <code>record Khoa&lt;T&gt;(String ten, Class&lt;T&gt; kieu)</code>. The start of <code>08-ctcache-key.java</code>:</p>
<pre><code class="language-java">import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

class CtCacheKey {
    // Khoa co kieu: ten + Class&lt;T&gt;. Moi khoa "mang theo" kieu gia tri cua no.
    record Khoa&lt;T&gt;(String ten, Class&lt;T&gt; kieu) {}

    static class CtCache {
        private final Map&lt;String, Object&gt; kho = new HashMap&lt;&gt;();
        &lt;T&gt; void put(Khoa&lt;T&gt; k, T v)  { kho.put(k.ten(), k.kieu().cast(v)); }
        &lt;T&gt; T get(Khoa&lt;T&gt; k) {
            Object v = kho.get(k.ten());
            return v == null ? null : k.kieu().cast(v);     // kiem tra o day: loi ro rang, gan nguyen nhan
        }
    }

    public static void main(String[] a) {
        Khoa&lt;String&gt; TEN = new Khoa&lt;&gt;("user:1:ten", String.class);
        Khoa&lt;Integer&gt; TUOI = new Khoa&lt;&gt;("user:1:tuoi", Integer.class);
        CtCache c = new CtCache();
        c.put(TEN, "Cuong");
        c.put(TUOI, 21);
        String ten = c.get(TEN);          // khong can ep kieu
        int tuoi = c.get(TUOI);
        System.out.println(ten + " " + tuoi);
        // c.put(TUOI, "hai muoi mot");   // KHONG BIEN DICH: String khong phai Integer

        System.out.println("== Co tinh dung khoa tho de thay loi ==");
        Khoa&lt;Integer&gt; sai = new Khoa&lt;&gt;("user:1:ten", Integer.class);   // cung ten, sai kieu
        try { Integer x = c.get(sai); }
        catch (ClassCastException e) { System.out.println("CCE: " + e.getMessage()); }

        System.out.println("== Collections.checkedList: bat o dung cho nhet ==");
        List&lt;String&gt; an = new ArrayList&lt;&gt;();
        List&lt;String&gt; canh = Collections.checkedList(new ArrayList&lt;&gt;(), String.class);
        @SuppressWarnings({"rawtypes", "unchecked"}) List thoAn = an;
        @SuppressWarnings({"rawtypes", "unchecked"}) List thoCanh = canh;
        thoAn.add(42);
        System.out.println("list thuong: add(42) khong loi, size = " + an.size());
        try { thoCanh.add(42); }
        catch (ClassCastException e) { System.out.println("checkedList: " + e.getMessage()); }
    }
}</code></pre>
<div class="out">Cuong 21
== Co tinh dung khoa tho de thay loi ==
CCE: Cannot cast java.lang.String to java.lang.Integer</div>
<p>The line <code>String ten = c.get(TEN)</code> needs no cast, and the (commented-out) <code>c.put(TUOI, "hai muoi mot")</code> <strong>does not compile</strong>. When two keys of different types share a name (deliberate, in the "Co tinh dung khoa tho" part), <code>Class.cast</code> throws a clear "Cannot cast java.lang.String to java.lang.Integer" right at <code>get</code> instead of waiting for the consuming line. Limit: a <code>Khoa&lt;List&lt;String&gt;&gt;</code> cannot be built from a <code>Class</code> — to store typed lists you use a higher-level token (<code>TypeRef</code> from section 6). Lab 4.4 will ask you to apply this to your own CTCache: see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-4-lab">4.4 — Chapter 4 lab + project milestone 4</a>.</p>

<h3>10. How it is done at a company</h3>
<ul>
<li><strong>Turn on <code>unchecked</code> warnings for the whole project and treat each one as something to justify.</strong> By default <code>javac</code> prints only one easily-ignored line, "Note: … uses unchecked or unsafe operations"; add <code>-Xlint:unchecked</code> to see each line (you used it in section 4). With Maven, configure it in <code>maven-compiler-plugin</code>:</li>
</ul>
<pre><code class="language-xml">&lt;!-- pom.xml (không chạy ở đây): bật cảnh báo unchecked cho toàn dự án --&gt;
&lt;plugin&gt;
  &lt;artifactId&gt;maven-compiler-plugin&lt;/artifactId&gt;
  &lt;configuration&gt;
    &lt;compilerArgs&gt;
      &lt;arg&gt;-Xlint:unchecked&lt;/arg&gt;
    &lt;/compilerArgs&gt;
  &lt;/configuration&gt;
&lt;/plugin&gt;</code></pre>
<ul>
<li><strong>Review convention:</strong> every <code>@SuppressWarnings("unchecked")</code> goes on the <em>smallest scope</em> (a single variable declaration or a short method, exactly like <code>ArrayList.elementData</code>) and carries a one-line comment explaining why this cast is safe. Putting it on a whole class gets a change request.</li>
<li><strong>Public APIs do not return <code>T[]</code>.</strong> Return <code>List&lt;T&gt;</code> or accept an <code>IntFunction&lt;T[]&gt;</code>/<code>Class&lt;T&gt;</code>. A leaked generic array is exactly the scenario where <code>ClassCastException</code> blows up "in someone else's house".</li>
<li><strong>A <code>ClassCastException</code> on a line with no cast?</strong> That signals heap pollution: look for an <code>unchecked</code> warning near that data (usually a raw type, a <code>(T)</code> cast, or a deserialization result), then temporarily wrap with <code>Collections.checkedList/checkedMap</code> in a test to catch the exact insertion point.</li>
<li><strong>Reading/writing generic JSON:</strong> always <code>TypeReference</code> (Jackson) or <code>ParameterizedTypeReference</code> (Spring <code>RestTemplate</code>/<code>WebClient</code>), declared as a <code>static final</code> constant if used repeatedly; <strong>never</strong> wrap it in a generic method that does not take the token.</li>
<li><strong>Homemade tools using reflection</strong> (annotation scanners, doc generators, mocks) must filter <code>isBridge()</code>/<code>isSynthetic()</code>, and read a field's or parameter's type with <code>getGenericType()</code>, not <code>getType()</code>.</li>
</ul>

<h4>One typical case, start to finish: "LinkedHashMap cannot be cast to Lab" in the service layer</h4>
<div class="note-ct"><p><strong>Note:</strong> this is a <em>reconstructed</em> scenario of a very common failure when a Spring project calls a partner API — not a named incident — and the code below simulates the HTTP layer with a raw <code>List</code> (no Jackson needed).</p></div>
<ol>
<li><strong>Symptom.</strong> After the partner API was changed to return a JSON array, the lab-scoring service returns HTTP 500 in production while the unit tests stay green (the mock returns an empty list). The log has exactly one line: <code>ClassCastException: class java.util.LinkedHashMap cannot be cast to class …Lab</code>.</li>
<li><strong>Root cause.</strong> The client layer has <code>List&lt;Lab&gt; labs = (List&lt;Lab&gt;) rest.getForObject(url, List.class);</code> — the <code>unchecked</code> warning is hidden by <code>@SuppressWarnings</code>. Jackson does not know the elements are <code>Lab</code>, so it builds <code>LinkedHashMap</code> (section 6.1). The heap pollution happens in the client layer but <strong>explodes in the service layer</strong>, where <code>for (Lab l : labs)</code> carries a <code>checkcast Lab</code> inserted by <code>javac</code> — there is no cast on that line in the source.</li>
<li><strong>Diagnose from the stack trace.</strong> Read the top frame: the method name and line number point at the "innocent" line (<code>tongDiem</code>, line 22 in the simulation); the message states the <em>real</em> type is <code>LinkedHashMap</code> ⇒ the data came from deserialization. Confirm with <code>javap -c -p</code> on the service class and look for <code>checkcast … Lab</code> at that line.</li>
<li><strong>Catch the culprit with <code>checkedList</code>.</strong> In an integration test, pass the client's result through <code>Collections.checkedList(new ArrayList&lt;&gt;(), Lab.class).addAll(labs)</code>: it blows up right at the client-layer boundary with "Attempt to insert class java.util.LinkedHashMap element into collection with element type …" — at the right spot, not later in the service layer.</li>
<li><strong>Fix at the root.</strong> Use <code>ParameterizedTypeReference&lt;List&lt;Lab&gt;&gt;</code> or <code>TypeReference</code> (section 6.2), declared <code>static final</code>; add an integration test with a non-empty sample JSON; and remove the <code>@SuppressWarnings("unchecked")</code> that hid the cast.</li>
</ol>
<pre><code class="language-java">import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

class CaCongTy {
    record Lab(String name, int score) {}

    // Gia lap tang HTTP/Jackson: doc List.class -&gt; moi phan tu la LinkedHashMap (khong phai Lab)
    @SuppressWarnings({"rawtypes", "unchecked"})
    static List&lt;Lab&gt; docLab() {
        List raw = new ArrayList();
        Map&lt;String, Object&gt; m = new LinkedHashMap&lt;&gt;();
        m.put("name", "lab-4.1"); m.put("score", 9);
        raw.add(m);
        return raw;                                   // unchecked: List -&gt; List&lt;Lab&gt;
    }

    static int tongDiem(List&lt;Lab&gt; labs) {             // tang service
        int t = 0;
        for (Lab l : labs) t += l.score();            // javac chen checkcast Lab o vong lap nay
        return t;
    }

    public static void main(String[] a) {
        List&lt;Lab&gt; labs = docLab();                    // khong loi, khong canh bao o day
        System.out.println("size = " + labs.size());
        try { System.out.println(tongDiem(labs)); }
        catch (ClassCastException e) {
            System.out.println("1) service: " + e.getMessage().substring(0, 60) + "...");
            StackTraceElement f = e.getStackTrace()[0];
            System.out.println("   noi no: " + f.getMethodName() + " dong " + f.getLineNumber());
        }
        // Chan doan: dua du lieu qua checkedList ngay tai bien gioi (test hoac log), no bao dung thu pham
        List&lt;Lab&gt; an = Collections.checkedList(new ArrayList&lt;&gt;(), Lab.class);
        try { an.addAll(labs); }
        catch (ClassCastException e) { System.out.println("2) checkedList: " + e.getMessage().substring(0, 70) + "..."); }
    }
}</code></pre>
<div class="out">size = 1
1) service: class java.util.LinkedHashMap cannot be cast to class CaCong...
   noi no: tongDiem dong 22
2) checkedList: Attempt to insert class java.util.LinkedHashMap element into collectio...</div>

<h3>11. The interviewer will ask</h3>
<p>Questions like "what is erasure, what is PECS" are already covered in Spring Boot lesson 1.3 and in <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">Interview prep — 4.5 Java, OOP and Spring Boot questions</a>; here are the <strong>deeper</strong> ones.</p>
<p><strong>Question 1 (fresher/1 year): "Why can't you write <code>new T[10]</code> or <code>new List&lt;String&gt;[10]</code>? So what does <code>ArrayList</code> store its elements in?"</strong><br>Model answer: an array remembers its element type at run time and checks every write, whereas <code>T</code> and <code>List&lt;String&gt;</code> are erased so the JVM cannot check — the two mechanisms contradict, so only arrays of <em>reifiable</em> types are allowed. <code>ArrayList</code> keeps an <code>Object[]</code> and casts each element on read.<br><em>Follow-up: "What about <code>(T[]) new Object[n]</code> — when does it blow up?"</em> — It compiles (with a warning), but throws <code>ClassCastException</code> when the caller assigns the result to a <code>String[]</code>, because the real array is an <code>Object[]</code>.<br><em>Follow-up: "Why can't a <code>List&lt;String&gt;</code> be assigned to a <code>List&lt;Object&gt;</code>, while a <code>String[]</code> can be assigned to an <code>Object[]</code>? What follows from that?"</em> — Generics are <strong>invariant</strong> because a list does not remember its element type: if the assignment were allowed, someone could insert an <code>Integer</code> through the <code>List&lt;Object&gt;</code> variable and the original <code>List&lt;String&gt;</code> would be corrupted unnoticed. Arrays have been <strong>covariant</strong> since Java 1.0, so the assignment is legal, but arrays remember their real type: <code>Object[] o = new String[1]; o[0] = 1;</code> compiles and throws <code>ArrayStoreException</code> at run time (section 3.2, part (1) of the output). Consequence: arrays catch the error <em>late but at the right spot</em>, generics catch it <em>early at compile time</em> by forbidding it; a generic array would break both, so it is forbidden.<br><em>Common mistake:</em> saying only "because of erasure" without explaining that arrays require reifiable types; or claiming <code>ArrayList</code> uses <code>T[]</code>.</p>
<p><strong>Question 2 (1–2 years): "What is a bridge method? When does <code>javac</code> generate one? Where can you see it?"</strong><br>Model answer: a synthetic method generated by <code>javac</code> to preserve polymorphism after erasure — for example <code>Ten implements Comparable&lt;Ten&gt;</code> gets an extra <code>compareTo(Object)</code> that does <code>checkcast Ten</code> and calls <code>compareTo(Ten)</code>; it is also generated for covariant return types. You see it with <code>javap -c -p</code>, <code>javap -v</code> (<code>ACC_BRIDGE</code>) and <code>Method.isBridge()</code>.<br><em>Follow-up: "If you call through a raw type with the wrong type, where does the <code>ClassCastException</code> happen and what does the stack trace look like?"</em> — Inside the bridge itself (a frame of the subclass whose line number points at the class declaration), before the real method runs.<br><em>Common mistake:</em> calling a bridge a "duplicate/hidden method", or thinking it is created at run time (it is already in the class file).</p>
<p><strong>Question 3 (2–3 years): "What is heap pollution? What does <code>@SafeVarargs</code> promise? Why can't it go on a non-<code>final</code> instance method?"</strong><br>Model answer: a variable of a parameterized type refers to an object not of that type; it can only happen when somewhere in the code (within one compilation) there is an unchecked warning; generic varargs creates an erased array that can be written to or leaked. <code>@SafeVarargs</code> promises not to write into the array and not to let it escape; allowed only on static, final, constructors and private methods (since Java 9).<br><em>Follow-up: "Why would an overridden method break the promise?"</em> — The promise is about the method body; an overriding subclass has a different body that may write or return the array without the caller knowing.<br><em>Common mistake:</em> believing <code>@SafeVarargs</code> makes the code safe; putting it on a method that does <code>return args</code>.</p>
<p><strong>Question 4 (3–4 years): "Types are erased, so where does Jackson's <code>new TypeReference&lt;List&lt;Lab&gt;&gt;() {}</code> get <code>List&lt;Lab&gt;</code> from? Why the <code>{}</code>?"</strong><br>Model answer: erasure removes only the type arguments of the <em>object</em>; the declared signatures of superclasses/fields/parameters remain in the class file's <code>Signature</code> attribute. <code>{}</code> creates an anonymous subclass <code>extends TypeReference&lt;List&lt;Lab&gt;&gt;</code>; the constructor calls <code>getGenericSuperclass()</code> and reads the <code>ParameterizedType</code>.<br><em>Follow-up: "What if you wrap it in <code>&lt;T&gt; T read(String)</code> with <code>new TypeReference&lt;T&gt;() {}</code>?"</em> — The token holds only the unresolved type variable <code>T</code>, so the result is wrong (<code>LinkedHashMap</code>); you must pass the token or a <code>Class</code> from the call site.<br><em>Common mistake:</em> saying "Jackson reads the generic at run time from the <code>List</code> object" (wrong: objects carry no such type); forgetting that every <code>{}</code> is a class of its own.</p>
<p><strong>Question 5 (3–4 years): "Why <code>&lt;T extends Comparable&lt;? super T&gt;&gt;</code> and not <code>Comparable&lt;T&gt;</code>? And why does <code>Collections.max</code> have <code>T extends Object &amp; Comparable&lt;? super T&gt;</code>?"</strong><br>Model answer: a subclass (Dog) inherits <code>Comparable&lt;Animal&gt;</code> from its parent, so it is not a <code>Comparable&lt;Dog&gt;</code>; <code>? super T</code> allows comparing by an ancestor's rule (PECS: <code>Comparable</code> is a consumer). By the commonly given reason (binary compatibility with Java 1.4 code from before generics), <code>Object &amp;</code> makes <code>Object</code> the first bound so the erased type stays <code>Object</code>, like the old signature; checking <code>getReturnType()</code> of <code>Collections.max</code> indeed prints <code>Object</code> (section 5.2).<br><em>Follow-up: "What is the erasure of <code>T extends A &amp; B</code> and why does it matter?"</em> — The <em>first</em> bound <code>A</code>; it determines the binary signature (compatibility with already-compiled code) and where <code>javac</code> inserts <code>checkcast</code>.<br><em>Common mistake:</em> reciting "PECS" without being able to explain why <code>Comparable</code> is a consumer; not knowing to verify a signature with <code>javap</code>/reflection.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Retype <code>01-bridge.java</code>; compile with <code>javac -d build 01-bridge.java</code>, run <code>javap -c -p -cp build Con</code> and find the bridge of <code>lay()</code>. Then add to <code>Ten</code> a method <code>equals(Ten)</code> (not overriding <code>equals(Object)</code>) and count the methods again with <code>getDeclaredMethods()</code> — is a bridge generated for it? Why?</li>
<li>In <code>04-heap-pollution.java</code>, change <code>batKy</code> to return <code>List&lt;T&gt;</code> using <code>List.of(a, b, c)</code> instead of <code>T[]</code>, and change the call line in <code>main</code> to <code>List&lt;String&gt; r = batKy(...)</code>; rerun and confirm there is no <code>ClassCastException</code> in part (b).</li>
<li>In <code>06-type-token.java</code> the <code>Double</code> branch already exists; add a <code>Boolean</code> type to the decoder and run it with <code>new TypeRef&lt;List&lt;Boolean&gt;&gt;() {}</code> and the string <code>"[true, false]"</code>.</li>
<li>Copy <code>08-ctcache-key.java</code>; add a method <code>putIfAbsent(Khoa&lt;T&gt; k, Supplier&lt;T&gt; s)</code> to <code>CtCache</code> that uses <code>k.kieu().cast(...)</code>.</li>
</ol><p><strong>Done when:</strong> (1) <code>javap</code> prints <code>ACC_BRIDGE</code> for the bridge of <code>Con.lay()</code> and you can explain why <code>equals(Ten)</code> gets <em>no</em> bridge (it is not generic); (2) running <code>04-heap-pollution.java</code> prints <code>[a, b, c]</code> with no <code>ClassCastException</code> in part (b); (3) it prints <code>[true, false]</code> with a first element of type <code>Boolean</code>; (4) <code>putIfAbsent</code> works with <code>Khoa&lt;String&gt;</code> and needs no cast at the call site.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Bridge method</span><span class="v">A synthetic method generated by <code>javac</code> so that a method with concrete types (<code>compareTo(Ten)</code>) still overrides the erased one (<code>compareTo(Object)</code>).</span></div>
<div class="kv"><span class="k">Synthetic</span><span class="v">Present in the class file but absent from the source; flag <code>ACC_SYNTHETIC</code>.</span></div>
<div class="kv"><span class="k">Reifiable type</span><span class="v">A type fully known at run time: primitives, non-generic classes, raw types, <code>List&lt;?&gt;</code>, and arrays of those.</span></div>
<div class="kv"><span class="k">Heap pollution</span><span class="v">A variable of a parameterized type refers to an object not of that type; only possible with an unchecked warning.</span></div>
<div class="kv"><span class="k">Varargs</span><span class="v">A <code>T...</code> parameter, which is really an array <code>javac</code> creates at the call site.</span></div>
<div class="kv"><span class="k">@SafeVarargs</span><span class="v">A promise not to write into the varargs array and not to let it escape; valid only on methods that cannot be overridden.</span></div>
<div class="kv"><span class="k">F-bounded (recursive) bound</span><span class="v">A bound in which the type parameter appears in its own bound: <code>T extends Comparable&lt;? super T&gt;</code>, <code>E extends Enum&lt;E&gt;</code>.</span></div>
<div class="kv"><span class="k">(Super) type token</span><span class="v">Passing a type into a program as data: <code>Class&lt;T&gt;</code> for simple types; an anonymous subclass <code>new TypeRef&lt;…&gt;() {}</code> for parameterized ones.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Erasure removes the type arguments of an <em>object</em> but keeps the <em>declared</em> signature in the <code>Signature</code> attribute; reflection can read it, ordinary running code cannot.</li>
<li>A bridge method (<code>ACC_BRIDGE | ACC_SYNTHETIC</code>) preserves polymorphism after erasure; it contains a <code>checkcast</code>, so a <code>ClassCastException</code> can appear in a frame holding none of your code.</li>
<li>Arrays require reifiable types; <code>(T[]) new Object[n]</code> is only a white lie that blows up at the caller — keep an <code>Object[]</code> and cast each element, or accept a <code>Class&lt;T&gt;</code>/<code>IntFunction&lt;T[]&gt;</code>.</li>
<li>Heap pollution comes only from code with <code>unchecked</code> warnings; <code>@SafeVarargs</code> is a promise (no writing, no escaping), not a sedative for the compiler.</li>
<li><code>Comparable</code> is a consumer ⇒ <code>T extends Comparable&lt;? super T&gt;</code>; the <code>Object &amp;</code> in <code>Collections.max</code> — by the commonly given reason — keeps the erased signature as <code>Object</code>.</li>
<li>Super type token: <code>{}</code> creates an anonymous subclass whose <code>Signature</code> holds the full type; create the token where the concrete type is known. Overloads are chosen at compile time by the erased static type.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JLS 21 — Chapter 4: Types, Values, and Variables</span><span class="lc-sub">§4.6 Type Erasure, §4.7 Reifiable Types, §4.12.2 Heap Pollution — the official definitions of the concepts in this lesson.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">JVMS 21 — Chapter 4: The class File Format</span><span class="lc-sub">Section 4.7.9 the <code>Signature</code> attribute and the method flags <code>ACC_BRIDGE</code>, <code>ACC_SYNTHETIC</code>.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Comparable.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java 21 Javadoc — Comparable</span><span class="lc-sub">The <code>compareTo</code> contract, the basis of the <code>Comparable&lt;? super T&gt;</code> signature.</span></span>
</a>
<a class="link-card" href="https://dev.java/learn/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">dev.java — Learn</span><span class="lc-sub">The official Java learning hub: find the Generics section to revisit the basics with examples.</span></span>
</a>

</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.1 · Generics chuyên sâu</span>
<h2>Generics chỉ sống ở trình biên dịch, nhưng dấu vết của nó nằm khắp class file — bridge method, mảng không generic được, heap pollution, và cách Jackson vẫn đọc ra được <code>List&lt;Lab&gt;</code></h2>
<p class="lead">Bạn đã biết <code>List&lt;String&gt;</code>, biết PECS, biết "kiểu bị xoá lúc chạy". Phỏng vấn viên 3–4 năm kinh nghiệm hỏi <strong>phần còn lại</strong>: <strong>vì sao <code>javap</code> thấy hai phương thức <code>compareTo</code> trong một lớp chỉ viết một</strong> (bridge method — phương thức cầu nối), <strong>vì sao cấm <code>new T[3]</code> và <code>new List&lt;String&gt;[3]</code></strong> (kiểu reifiable — kiểu còn đủ thông tin lúc chạy), <strong>vì sao một <code>ClassCastException</code> nổ ở dòng chẳng có phép ép kiểu nào</strong> (heap pollution — "ô nhiễm" heap) và <strong><code>@SafeVarargs</code> hứa gì</strong>, <strong>vì sao viết <code>T extends Comparable&lt;? super T&gt;</code> chứ không phải <code>Comparable&lt;T&gt;</code></strong>, và <strong>nếu kiểu đã bị xoá thì <code>TypeReference</code> của Jackson lấy đâu ra <code>List&lt;Lab&gt;</code></strong> (super type token — thẻ kiểu bằng lớp con). Mọi điều đều được chạy thật trên JDK 21: bạn sẽ <em>nhìn thấy</em> bridge method trong bytecode, <em>làm</em> cho heap pollution nổ, và tự viết một <code>TypeRef</code>.</p>

<h3>Học xong bạn làm được gì</h3>
<ul>
<li>Chỉ ra bằng <code>javap -c -p</code> và <code>Method.isBridge()</code> <strong>bridge method do <code>javac</code> sinh</strong>, đọc được lệnh <code>checkcast</code> bên trong nó, và giải thích vì sao <code>ClassCastException</code> đôi khi nổ trong một frame mà <strong>mã bạn không hề viết</strong>.</li>
<li>Phân loại bất kỳ kiểu nào thành <strong>reifiable</strong> hay không, và nói đúng <strong>vì sao mảng và generics "đánh nhau"</strong> — rồi chọn một trong bốn cách có "mảng <code>T[]</code>" mà không tự gài bẫy.</li>
<li>Nhận ra <strong>heap pollution</strong> từ cảnh báo <code>unchecked</code>, tái hiện được hai kiểu rò rỉ qua <strong>varargs</strong> (tham số số lượng biến đổi), và biết <strong><code>@SafeVarargs</code> được phép đặt ở đâu và hứa điều gì</strong>.</li>
<li>Viết chữ ký <code>&lt;T extends Comparable&lt;? super T&gt;&gt;</code> <strong>có lý do</strong>, đọc được <code>Enum&lt;E extends Enum&lt;E&gt;&gt;</code> và mẫu <strong>builder tự-kiểu</strong>; giải thích chữ <code>Object &amp;</code> kỳ lạ trong chữ ký thật của <code>Collections.max</code>.</li>
<li>Tự viết <strong>super type token</strong> trong 12 dòng, hiểu vì sao <code>new TypeReference&lt;List&lt;Lab&gt;&gt;() {}</code> cần cặp ngoặc <code>{}</code>, và áp nó vào <strong>khoá có kiểu</strong> cho CTCache.</li>
</ul>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/spring-boot/learn?lessonSlug=sb-1-3-generics-lambda">Spring Boot — 1.3 Generics, interface hàm và lambda</a> và <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs1-on">PRO192 — CS.1 Bài tập generics</a>: generics (từ Java 5) được trình biên dịch kiểm rồi <strong>xoá</strong>, nên <code>List&lt;String&gt;</code> và <code>List&lt;Integer&gt;</code> cùng là một lớp lúc chạy; kiểu thô (raw type) đẩy chỗ nổ ra xa chỗ gây lỗi; không viết được <code>new T()</code>; wildcard theo PECS (<code>? extends</code> để đọc, <code>? super</code> để ghi). Bài này <strong>không lặp lại</strong> những điều đó và không dùng lại ví dụ <code>Erasure</code> của bài Spring Boot 1.3. Ta đi tiếp: <em>cái gì còn sống sau khi xoá</em> (bridge method, chữ ký generic trong class file) và <em>những bẫy mà phép xoá tạo ra</em> (mảng, varargs, nạp chồng).</p></div>

<h3>0. Chuẩn bị và chạy thử từng bước</h3>
<p>Bạn cần JDK 21 (<code>java -version</code> phải in ra 21). Tạo một thư mục trống, gõ lại từng tệp của bài (<strong>đúng tên tệp</strong> như dưới đây để output khớp), rồi chạy theo thứ tự. <code>java Ten.java</code> chạy thẳng tệp nguồn đơn không cần <code>javac</code> (JEP 330, Java 11); lớp đầu tiên trong tệp là lớp được chạy. Tên tệp bắt đầu bằng chữ số thì lớp <strong>không</strong> được <code>public</code>. Các lệnh <code>javac</code>/<code>javap</code> in cả đường dẫn tệp trong thông báo — của bạn sẽ in đúng tên tệp bạn đặt.</p>
<pre><code class="language-bash">java 01-bridge.java                                  <span class="tok-comment"># mục 2: bridge method</span>
mkdir build &amp;&amp; javac -d build 01-bridge.java        <span class="tok-comment"># biên dịch ra .class để javap</span>
javap -c -p -cp build Ten                             <span class="tok-comment"># xem bytecode của lớp Ten</span>
java 02-reifiable.java                                <span class="tok-comment"># mục 3: mảng và generics</span>
javac -d build 03-cam.java                            <span class="tok-comment"># mục 3: các lỗi biên dịch "bị cấm"</span>
javac -Xlint:unchecked -d build 04-heap-pollution.java &amp;&amp; java -cp build HeapPollution   <span class="tok-comment"># mục 4</span>
javac -d build 04b-safevarargs-sai.java               <span class="tok-comment"># mục 4: @SafeVarargs đặt sai chỗ</span>
javac -d build 05b-can-sai.java; java 05-can-de-quy.java      <span class="tok-comment"># mục 5</span>
java 06-type-token.java                               <span class="tok-comment"># mục 6: super type token</span>
javac -d build 07b-nap-chong-sai.java; java 07-nap-chong-tinh.java   <span class="tok-comment"># mục 7</span>
java --add-opens java.base/java.util=ALL-UNNAMED 09-jdk-mang.java      <span class="tok-comment"># mục 8 (cờ --add-opens: bài 4.2 giải thích)</span>
java 08-ctcache-key.java                              <span class="tok-comment"># mục 9: khoá có kiểu cho CTCache</span></code></pre>
<p>Số đo/kết quả trong bài chạy trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi) — máy bạn sẽ in đúng các dòng chữ này nhưng số hiệu lớp ẩn danh hay số dòng có thể khác nếu bạn sửa mã.</p>

<h3>1. Bức tranh: phép xoá bỏ gì và <em>không</em> bỏ gì</h3>
<p>Liên tưởng: bạn nộp hồ sơ xin học bổng. Bản <strong>photocopy trắng đen</strong> gửi phòng đào tạo (đó là bytecode chạy) không còn các ô tô màu. Nhưng <strong>bản gốc lưu trong kho</strong> (class file) vẫn có phần chú thích bên lề — chương trình chạy bình thường không bao giờ đọc nó, còn "thanh tra" (reflection — phản chiếu, bài 4.2) thì đọc được. Generics hoạt động y như vậy: <strong>mã chạy</strong> bị xoá kiểu (erasure — xoá kiểu), nhưng <strong>chữ ký khai báo</strong> được ghi lại trong một thuộc tính tên <code>Signature</code> của class file (JVMS §4.7.9).</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mã nguồn</span><span class="lz-v"><code>class Ten implements Comparable&lt;Ten&gt;</code> — có đầy đủ tham số kiểu; <code>javac</code> kiểm chúng ở đây và chỉ ở đây.</span></div>
<div class="lz-layer"><span class="lz-k">Class file: phần mã</span><span class="lz-v">Lệnh bytecode dùng kiểu đã xoá: <code>compareTo(Object)</code>, <code>List</code>, <code>Object[]</code>. <code>javac</code> chèn thêm <code>checkcast</code> (lệnh JVM kiểm và ép kiểu) ở chỗ cần, và sinh <strong>bridge method</strong> để giữ đa hình.</span></div>
<div class="lz-layer"><span class="lz-k">Class file: phần siêu dữ liệu</span><span class="lz-v">Thuộc tính <code>Signature</code> giữ lại <code>Comparable&lt;Ten&gt;</code>, <code>List&lt;Map&lt;String,Integer&gt;&gt;</code> của lớp cha, trường, tham số, kiểu trả về <strong>đã khai báo</strong>. Không giữ gì về <em>đối tượng</em> cụ thể.</span></div>
<div class="lz-layer"><span class="lz-k">Lúc chạy (JVM)</span><span class="lz-v">Đối tượng chỉ biết lớp thật của nó (<code>ArrayList</code>), không biết "của String hay Integer". Chỉ code dùng reflection mới đọc được <code>Signature</code>.</span></div>
</div>
<table>
<thead><tr><th>Còn lại lúc chạy</th><th>Mất lúc chạy</th></tr></thead>
<tbody>
<tr><td>Kiểu <strong>khai báo</strong> của lớp cha, interface, trường, tham số, kiểu trả về (qua <code>Signature</code>, đọc bằng reflection)</td><td>Tham số kiểu của <strong>đối tượng đang chạy</strong> (<code>new ArrayList&lt;String&gt;()</code> chỉ còn là <code>ArrayList</code>)</td></tr>
<tr><td>Kiểu <strong>cận trên</strong> của <code>T</code> (<code>T</code> trở thành cận đó)</td><td><code>T</code> là gì ở lời gọi cụ thể (<code>String</code>? <code>Integer</code>?)</td></tr>
<tr><td>Các lệnh <code>checkcast</code> do <code>javac</code> chèn</td><td>Khả năng <code>instanceof List&lt;String&gt;</code>, <code>new T[]</code>, <code>T.class</code></td></tr>
</tbody>
</table>
<p>Cột bên trái chính là "cửa hậu" mà mục 6 (super type token) sẽ dùng. Cột bên phải là nguồn của mọi bẫy ở các mục 3, 4, 7.</p>

<h3>2. Bridge method nhìn bằng <code>javap</code></h3>
<h3>2.1 Vấn đề: ổ cắm hai chân với phích ba chân</h3>
<p><code>Comparable&lt;T&gt;</code> sau khi xoá chỉ còn <code>int compareTo(Object)</code>. Lớp <code>Ten</code> của bạn lại viết <code>int compareTo(Ten)</code> — với JVM đó là một phương thức <strong>khác chữ ký</strong>, <em>không</em> ghi đè <code>compareTo(Object)</code>. Nếu không làm gì, <code>Collections.sort</code> gọi <code>compareTo(Object)</code> sẽ rơi vào phương thức trừu tượng không ai cài. <code>javac</code> giải quyết bằng một <strong>bộ chuyển đổi (adapter)</strong> giống đầu chuyển phích ba chân sang ổ hai chân: sinh thêm <code>compareTo(Object)</code>, ép tham số về <code>Ten</code> rồi gọi bản thật. Phương thức do trình biên dịch sinh này gọi là <strong>bridge method</strong> (phương thức cầu nối) và được đánh dấu <strong>synthetic</strong> (do trình biên dịch sinh, không có trong mã nguồn).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Người gọi</span><span class="lz-d"><code>Collections.sort(list)</code> chỉ biết <code>Comparable</code> thô: gọi <code>a.compareTo(Object)</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Bridge</span><span class="lz-d"><code>compareTo(Object)</code> do <code>javac</code> sinh: <code>checkcast Ten</code> rồi <code>invokevirtual compareTo(Ten)</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Phương thức thật</span><span class="lz-d"><code>compareTo(Ten)</code> bạn viết chạy, so sánh <code>v</code> với <code>o.v</code>.</span></div>
</div>
<h3>2.2 Chạy thử (1): thấy bridge bằng reflection, bằng <code>javap</code>, bằng cờ</h3>
<p>Tệp <code>01-bridge.java</code> có ba tình huống: <code>Ten implements Comparable&lt;Ten&gt;</code>, lớp con <code>HopSo extends Hop&lt;Integer&gt;</code> ghi đè <code>dat(Integer)</code> của <code>Hop&lt;T&gt;.dat(T)</code>, và <strong>kiểu trả về hẹp dần</strong> (covariant return) <code>Con.lay()</code> trả <code>String</code> thay vì <code>Object</code> của lớp cha. Mỗi lớp tự liệt kê phương thức của chính nó:</p>
<pre><code class="language-java">import java.lang.reflect.Method;
import java.util.Arrays;
import java.util.Comparator;

class Bridge {
    static void liet(Class&lt;?&gt; c) {
        Method[] ms = c.getDeclaredMethods();
        Arrays.sort(ms, Comparator.comparing(Method::toString));
        for (Method m : ms)
            System.out.println("  " + m + "  bridge=" + m.isBridge() + " synthetic=" + m.isSynthetic());
    }
    public static void main(String[] a) {
        System.out.println("== Ten ==");     liet(Ten.class);
        System.out.println("== HopSo ==");   liet(HopSo.class);
        System.out.println("== Con ==");     liet(Con.class);

        System.out.println("== goi qua kieu tho (raw) ==");
        Hop&lt;Integer&gt; h = new HopSo();
        h.dat(7);
        @SuppressWarnings({"rawtypes", "unchecked"})
        Hop raw = h;
        try {
            raw.dat("khong phai so");
        } catch (ClassCastException e) {
            System.out.println("CCE: " + e.getMessage().substring(0, 60) + "...");
            for (StackTraceElement s : e.getStackTrace()) { System.out.println("   at " + s); if (s.getMethodName().equals("main")) break; }
        }
    }
}

class Ten implements Comparable&lt;Ten&gt; {
    final String v;
    Ten(String v) { this.v = v; }
    @Override public int compareTo(Ten o) { return v.compareTo(o.v); }
}

class Hop&lt;T&gt; {
    T giaTri;
    void dat(T x) { giaTri = x; }
}

class HopSo extends Hop&lt;Integer&gt; {
    @Override void dat(Integer x) { System.out.println("HopSo.dat(Integer) nhan " + x); super.dat(x); }
}

class Goc { Object lay() { return "goc"; } }
class Con extends Goc { @Override String lay() { return "con"; } }</code></pre>
<div class="out">== Ten ==
  public int Ten.compareTo(Ten)  bridge=false synthetic=false
  public int Ten.compareTo(java.lang.Object)  bridge=true synthetic=true
== HopSo ==
  void HopSo.dat(java.lang.Integer)  bridge=false synthetic=false
  void HopSo.dat(java.lang.Object)  bridge=true synthetic=true
== Con ==
  java.lang.Object Con.lay()  bridge=true synthetic=true
  java.lang.String Con.lay()  bridge=false synthetic=false</div>
<p>Mỗi lớp có <strong>hai</strong> phương thức dù bạn chỉ viết một — dòng có <code>bridge=true synthetic=true</code> là cầu nối. Giờ nhìn vào bytecode: lệnh <code>javap -c -p</code> in cả phương thức <code>private</code> và <code>synthetic</code>; để thấy cờ phải thêm <code>-v</code>.</p>
<div class="out">  public int compareTo(Ten);
    Code:
       0: aload_0
       1: getfield      #7                  // Field v:Ljava/lang/String;
       4: aload_1
       5: getfield      #7                  // Field v:Ljava/lang/String;
       8: invokevirtual #13                 // Method java/lang/String.compareTo:(Ljava/lang/String;)I
      11: ireturn

  public int compareTo(java.lang.Object);
    Code:
       0: aload_0
       1: aload_1
       2: checkcast     #8                  // class Ten
       5: invokevirtual #19                 // Method compareTo:(LTen;)I
       8: ireturn
}</div>
<p>Đọc từ dưới lên: <code>compareTo(java.lang.Object)</code> chỉ có bốn lệnh có nghĩa — nạp <code>this</code>, nạp tham số, <code>checkcast Ten</code>, rồi <code>invokevirtual compareTo(LTen;)I</code> sang bản thật. <code>HopSo</code> làm đúng điều đó với <code>Integer</code>:</p>
<div class="out">  void dat(java.lang.Object);
    Code:
       0: aload_0
       1: aload_1
       2: checkcast     #27                 // class java/lang/Integer
       5: invokevirtual #29                 // Method dat:(Ljava/lang/Integer;)V
       8: return
}</div>
<p>Và cờ của nó (lệnh <code>javap -v -p -cp build Ten</code>, cắt chỉ phần liên quan):</p>
<div class="out">  public int compareTo(java.lang.Object);
    descriptor: (Ljava/lang/Object;)I
    flags: (0x1041) ACC_PUBLIC, ACC_BRIDGE, ACC_SYNTHETIC
    Code:</div>
<p><code>0x1041</code> là tổ hợp <code>ACC_PUBLIC</code> + <code>ACC_BRIDGE</code> + <code>ACC_SYNTHETIC</code>. Đó chính là thứ <code>Method.isBridge()</code> đọc.</p>

<h3>2.3 "Nếu… thì sao": gọi qua kiểu thô và cái frame "không phải của bạn"</h3>
<p>Phần cuối của <code>01-bridge.java</code> ép <code>Hop&lt;Integer&gt;</code> về kiểu thô <code>Hop</code> (raw type) rồi gọi <code>dat("khong phai so")</code>. <code>javac</code> chỉ cảnh báo <code>unchecked</code>, chạy vẫn vào. Điều xảy ra:</p>
<div class="out">== goi qua kieu tho (raw) ==
HopSo.dat(Integer) nhan 7
CCE: class java.lang.String cannot be cast to class java.lang.Int...
   at HopSo.dat(01-bridge.java:42)
   at Bridge.main(01-bridge.java:23)</div>
<p>Ngoại lệ nổ <strong>trong <code>HopSo.dat</code> ở dòng 42</strong> — nhưng đó là dòng khai báo <code>class HopSo extends Hop&lt;Integer&gt;</code>, không có dòng mã nào của bạn ở đó! Frame này chính là <strong>bridge method</strong>: nó thực hiện <code>checkcast Integer</code> và thất bại <em>trước khi</em> bản <code>dat(Integer)</code> thật được gọi (bản thật còn không xuất hiện trong stack trace). Mẹo đọc stack trace: gặp frame có số dòng trỏ vào <em>dòng khai báo lớp</em> hoặc lớp generic mà bạn không thấy lệnh ép kiểu nào — hãy nghĩ tới bridge method và kiểu thô ở người gọi.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đếm/tìm phương thức bằng reflection mà quên bridge.</strong> <code>getDeclaredMethods()</code> trả về <strong>cả</strong> bridge, nên một lớp "một <code>compareTo</code>" cho ra hai; <code>getMethod("compareTo", Object.class)</code> tìm thấy chính bridge. Công cụ sinh tài liệu, mock, hay quét annotation tự viết phải lọc <code>m.isBridge()</code> / <code>m.isSynthetic()</code>, nếu không sẽ xử lý mỗi phương thức hai lần. Các framework lớn có sẵn mã xử lý chuyện này (Spring có hẳn lớp <code>BridgeMethodResolver</code> để từ bridge tìm về phương thức thật).</p></div>
<p><strong>Còn ba điều cần nhớ:</strong> (1) bridge xuất hiện ở cả hai tình huống bạn thấy ở trên — <em>tham số</em> generic được cụ thể hoá (<code>compareTo(Ten)</code>, <code>dat(Integer)</code>) và <em>kiểu trả về hẹp dần</em> (<code>Con.lay()</code> trả <code>String</code> có thêm bridge trả <code>Object</code>); (2) bridge chỉ là chi phí vài lệnh (<code>checkcast</code> + gọi) — JIT có thể inline (chèn thẳng thân hàm vào chỗ gọi) nó (bài 1.5); (3) bạn không bao giờ viết hay gọi bridge trực tiếp trong Java, nó chỉ hiện ra khi nhìn bytecode, reflection hoặc stack trace.</p>

<h3>3. Kiểu reifiable và mảng generic</h3>
<h3>3.1 Reifiable là gì</h3>
<p><strong>Reifiable</strong> (kiểu cụ thể hoá được — "reify" nghĩa là biến cái trừu tượng thành cụ thể) là kiểu mà <strong>thông tin đầy đủ của nó có mặt lúc chạy</strong> (JLS §4.7). Hỏi JVM "đối tượng này thuộc kiểu gì" chỉ trả lời được với các kiểu này:</p>
<table>
<thead><tr><th>Reifiable (còn đủ lúc chạy)</th><th>Không reifiable (đã bị xoá)</th></tr></thead>
<tbody>
<tr><td><code>int</code>, <code>String</code>, <code>Mau</code> (enum), lớp không generic</td><td><code>List&lt;String&gt;</code>, <code>Map&lt;String, Integer&gt;</code></td></tr>
<tr><td>Kiểu thô: <code>List</code>, <code>Map</code></td><td>Biến kiểu <code>T</code></td></tr>
<tr><td>Tham số toàn <strong>dấu hỏi không chặn</strong>: <code>List&lt;?&gt;</code>, <code>Map&lt;?, ?&gt;</code></td><td><code>List&lt;? extends Number&gt;</code> (dấu hỏi có chặn), <code>List&lt;T&gt;</code></td></tr>
<tr><td>Mảng của kiểu reifiable: <code>String[]</code>, <code>List&lt;?&gt;[]</code>, <code>int[][]</code></td><td>Mảng của kiểu không reifiable: <code>List&lt;String&gt;[]</code>, <code>T[]</code></td></tr>
</tbody>
</table>
<p>Mẹo nhớ: kiểu reifiable là kiểu mà <code>x instanceof Kiểu</code> hợp lệ. Vì vậy <code>o instanceof List&lt;?&gt;</code> được, còn <code>o instanceof List&lt;String&gt;</code> bị từ chối.</p>

<h3>3.2 Vì sao mảng đòi reifiable: hai cơ chế "an toàn" mâu thuẫn</h3>
<p>Mảng Java nhớ kiểu phần tử <strong>ngay trong đối tượng mảng</strong> và kiểm <strong>mỗi lần ghi</strong> (<code>ArrayStoreException</code>), nhưng lại <strong>covariant</strong> (đồng biến: <code>Integer[]</code> gán được cho <code>Object[]</code>). Generics thì ngược lại: <strong>invariant</strong> (bất biến: <code>List&lt;Integer&gt;</code> không phải <code>List&lt;Object&gt;</code>) và <strong>không nhớ</strong> gì lúc chạy. Liên tưởng: mảng là <em>bảo vệ có nhớ mặt</em> — đứng ở cổng, thấy người lạ là chặn ngay; generics là <em>bảo vệ chỉ kiểm giấy ở cửa ngoài</em> — vào rồi ai nhét gì cũng không biết. Cho phép mảng generic tức là bảo người bảo vệ nhớ mặt "chỉ nhận <code>List&lt;String&gt;</code>" trong khi anh ta chỉ nhìn thấy chữ <code>List</code> — nên Java cấm ngay từ biên dịch. Thử xem:</p>
<pre><code class="language-java">import java.lang.reflect.Array;
import java.util.ArrayList;
import java.util.List;
import java.util.function.IntFunction;

class Reifiable {
    // Ngan xep "dung mang T[]" - cach lam hay gap (va bay cua no)
    static class NganXepSai&lt;T&gt; {
        private final T[] data;
        @SuppressWarnings("unchecked")
        NganXepSai(int n) { data = (T[]) new Object[n]; }          // bi xoa thanh Object[]
        T[] mang() { return data; }                                  // ro ri mang ra ngoai
    }
    // Cach 1: nhan "chung minh" kieu qua Class&lt;T&gt;
    static class NganXepTokenClass&lt;T&gt; {
        private final T[] data;
        @SuppressWarnings("unchecked")
        NganXepTokenClass(Class&lt;T&gt; kieu, int n) { data = (T[]) Array.newInstance(kieu, n); }
        T[] mang() { return data; }
    }
    // Cach 2 (JDK dung): giu Object[] ben trong, ep kieu tung phan tu
    static class NganXepObject&lt;T&gt; {
        private final Object[] data = new Object[4];
        @SuppressWarnings("unchecked") T lay(int i) { return (T) data[i]; }
        void dat(int i, T x) { data[i] = x; }
    }
    static &lt;T&gt; T[] taoMang(IntFunction&lt;T[]&gt; f, int n) { return f.apply(n); }

    public static void main(String[] a) {
        System.out.println("== 1. mang nhat gan kieu luc chay, collection thi khong ==");
        Object[] mangSo = new Integer[2];
        try { mangSo[0] = "chuoi"; } catch (ArrayStoreException e) { System.out.println("mang: " + e); }
        List&lt;Integer&gt; ds = new ArrayList&lt;&gt;();
        @SuppressWarnings({"rawtypes", "unchecked"}) List&lt;Object&gt; thang = (List) ds;
        thang.add("chuoi");
        System.out.println("list: khong loi, ds.size() = " + ds.size() + ", ds.get(0).getClass() = " + ((Object) ds.get(0)).getClass().getSimpleName());

        System.out.println("== 2. class object cua mang giu kieu phan tu; cua List thi khong ==");
        System.out.println(new String[0].getClass() + " | " + new Integer[0].getClass().getSimpleName());
        System.out.println(new ArrayList&lt;String&gt;().getClass() + " == " + new ArrayList&lt;Integer&gt;().getClass() + " ? "
                + (new ArrayList&lt;String&gt;().getClass() == new ArrayList&lt;Integer&gt;().getClass()));

        System.out.println("== 3. (T[]) new Object[n] ==");
        NganXepSai&lt;String&gt; s1 = new NganXepSai&lt;&gt;(3);
        Object tho = s1.mang();                       // gan vao Object: javac KHONG chen checkcast
        System.out.println("mang that ben trong NganXepSai&lt;String&gt;: " + tho.getClass().getSimpleName());
        try { String[] r = s1.mang(); System.out.println(r.length); }   // gan vao String[]: javac chen checkcast
        catch (ClassCastException e) { System.out.println("CCE o noi goi: " + e.getMessage().substring(0, 78) + "..."); }

        System.out.println("== 4. truyen Class&lt;T&gt; / IntFunction&lt;T[]&gt; ==");
        NganXepTokenClass&lt;String&gt; s2 = new NganXepTokenClass&lt;&gt;(String.class, 3);
        String[] ok = s2.mang();
        System.out.println("NganXepTokenClass: " + ok.getClass().getSimpleName() + ", length " + ok.length);
        String[] ok2 = taoMang(String[]::new, 2);
        System.out.println("taoMang(String[]::new): " + ok2.getClass().getSimpleName());
        List&lt;String&gt; ten = List.of("An", "Binh", "Chi");
        String[] arr = ten.toArray(String[]::new);
        System.out.println("List.toArray(String[]::new): " + arr.getClass().getSimpleName() + " " + arr.length);

        System.out.println("== 5. Object[] + ep kieu tung phan tu (cach ArrayList lam) ==");
        NganXepObject&lt;String&gt; s3 = new NganXepObject&lt;&gt;();
        s3.dat(0, "xin chao");
        String x = s3.lay(0);
        System.out.println(x);

        System.out.println("== 6. mang cua kieu tho la hop le (HashMap.Node[]) ==");
        List&lt;?&gt;[] mangWildcard = new List&lt;?&gt;[2];           // List&lt;?&gt; la reifiable
        mangWildcard[0] = List.of(1); mangWildcard[1] = List.of("x");
        System.out.println(mangWildcard.getClass().getSimpleName() + " " + mangWildcard[0] + " " + mangWildcard[1]);
    }
}</code></pre>
<div class="out">== 1. mang nhat gan kieu luc chay, collection thi khong ==
mang: java.lang.ArrayStoreException: java.lang.String
list: khong loi, ds.size() = 1, ds.get(0).getClass() = String
== 2. class object cua mang giu kieu phan tu; cua List thi khong ==
class [Ljava.lang.String; | Integer[]
class java.util.ArrayList == class java.util.ArrayList ? true
== 3. (T[]) new Object[n] ==
mang that ben trong NganXepSai&lt;String&gt;: Object[]
CCE o noi goi: class [Ljava.lang.Object; cannot be cast to class [Ljava.lang.String; ([Ljava....
== 4. truyen Class&lt;T&gt; / IntFunction&lt;T[]&gt; ==
NganXepTokenClass: String[], length 3
taoMang(String[]::new): String[]
List.toArray(String[]::new): String[] 3
== 5. Object[] + ep kieu tung phan tu (cach ArrayList lam) ==
xin chao
== 6. mang cua kieu tho la hop le (HashMap.Node[]) ==
List[] [1] [x]</div>
<p>Đọc kết quả theo từng mục: <strong>(1)</strong> mảng chặn việc nhét chuỗi vào <code>Integer[]</code> ngay lúc ghi, còn <code>List&lt;Integer&gt;</code> nhận chuỗi mà không phàn nàn (size = 1, phần tử đầu là <code>String</code>). <strong>(2)</strong> <code>String[]</code> có lớp riêng (<code>[Ljava.lang.String;</code>), còn hai <code>ArrayList</code> là <em>cùng một lớp</em>. <strong>(3)</strong> <code>(T[]) new Object[n]</code> tạo ra <code>Object[]</code> thật — ép về <code>T[]</code> chỉ là lời nói dối của trình biên dịch; nó chỉ lộ ra khi <strong>người gọi</strong> gán kết quả vào <code>String[]</code> và <code>javac</code> chèn <code>checkcast String[]</code>. <strong>(4)</strong> nếu có <code>Class&lt;T&gt;</code> trong tay thì <code>Array.newInstance(kieu, n)</code> tạo đúng <code>String[]</code>; <code>IntFunction&lt;T[]&gt;</code> (như <code>String[]::new</code>) là cách API hiện đại — <code>List.toArray(String[]::new)</code> có từ Java 11. <strong>(5)</strong> giữ <code>Object[]</code> bên trong và ép <em>từng phần tử</em> khi đọc — cách <code>ArrayList</code> làm. <strong>(6)</strong> mảng của kiểu reifiable như <code>List&lt;?&gt;[]</code> thì hợp lệ.</p>
<h3>3.3 Bảy điều bị cấm, thấy tận mắt</h3>
<p>Mọi thứ đòi "biết <code>T</code> lúc chạy" đều bị trình biên dịch từ chối. Tệp <code>03-cam.java</code> gom bảy lỗi vào một lớp để <code>javac</code> báo một lượt (dòng <code>la2</code> ở giữa là ngoại lệ hợp lệ):</p>
<pre><code class="language-java">import java.util.List;

class Cam&lt;T&gt; {
    static T tinh;                                       // 1
    T[] a = new T[3];                                    // 2
    T moi() { return new T(); }                          // 3
    Class&lt;T&gt; lop() { return T.class; }                   // 4
    List&lt;String&gt;[] b = new List&lt;String&gt;[3];              // 5
    boolean la(Object o) { return o instanceof List&lt;String&gt;; }   // 6
    boolean la2(Object o) { return o instanceof List&lt;?&gt;; }       // OK: List&lt;?&gt; la reifiable
}
class LoiGeneric&lt;T&gt; extends Exception {}                 // 7</code></pre>
<div class="out">03-cam.java:4: error: non-static type variable T cannot be referenced from a static context
    static T tinh;                                       // 1
           ^
03-cam.java:5: error: generic array creation
    T[] a = new T[3];                                    // 2
            ^
03-cam.java:6: error: unexpected type
    T moi() { return new T(); }                          // 3
                         ^
  required: class
  found:    type parameter T
  where T is a type-variable:
    T extends Object declared in class Cam
03-cam.java:7: error: cannot select from a type variable
    Class&lt;T&gt; lop() { return T.class; }                   // 4
                             ^
03-cam.java:8: error: generic array creation
    List&lt;String&gt;[] b = new List&lt;String&gt;[3];              // 5
                       ^
03-cam.java:9: error: Object cannot be safely cast to List&lt;String&gt;
    boolean la(Object o) { return o instanceof List&lt;String&gt;; }   // 6
                                  ^
03-cam.java:12: error: a generic class may not extend java.lang.Throwable
class LoiGeneric&lt;T&gt; extends Exception {}                 // 7
                            ^
7 errors</div>
<table>
<thead><tr><th>Lỗi</th><th>Nguyên nhân gốc</th><th>Cách lách</th></tr></thead>
<tbody>
<tr><td><code>static T tinh</code></td><td><code>T</code> thuộc từng đối tượng, trường <code>static</code> thì chung cả lớp</td><td>Dùng kiểu cụ thể hoặc phương thức static generic <code>&lt;T&gt;</code> riêng</td></tr>
<tr><td><code>new T[3]</code>, <code>new List&lt;String&gt;[3]</code></td><td>Mảng cần kiểu reifiable (mục 3.2)</td><td><code>Object[]</code> + ép từng phần tử, <code>Array.newInstance</code>, hoặc <code>List&lt;List&lt;String&gt;&gt;</code></td></tr>
<tr><td><code>new T()</code>, <code>T.class</code></td><td>Không biết <code>T</code> lúc chạy</td><td>Nhận <code>Class&lt;T&gt;</code> hoặc <code>Supplier&lt;T&gt;</code></td></tr>
<tr><td><code>instanceof List&lt;String&gt;</code></td><td>JVM không thể kiểm tham số</td><td><code>instanceof List&lt;?&gt;</code> rồi kiểm từng phần tử</td></tr>
<tr><td><code>class X&lt;T&gt; extends Exception</code></td><td><code>catch</code> chọn theo lớp lúc chạy; không phân biệt được <code>X&lt;A&gt;</code> với <code>X&lt;B&gt;</code></td><td>Lớp ngoại lệ không generic; mang dữ liệu bằng trường kiểu cụ thể</td></tr>
</tbody>
</table>
<div class="callout ok"><p><strong>Tình huống ở trường.</strong> Có thể bạn đã viết <code>class Stack&lt;T&gt;</code> bằng mảng ở CSD201: <code>T[] data = (T[]) new Object[n]</code> — chạy ngon. Rắc rối đến khi thêm một getter <code>T[] toArray() { return data; }</code> rồi gọi <code>String[] s = stack.toArray();</code>: <code>ClassCastException</code> ở dòng gọi, <strong>không phải</strong> ở dòng tạo mảng. Cách sửa gọn nhất: giữ <code>Object[]</code>, ép từng phần tử khi <code>pop()</code>, và <strong>không bao giờ trả <code>T[]</code> ra ngoài</strong> (trả <code>List&lt;T&gt;</code> hoặc nhận <code>IntFunction&lt;T[]&gt;</code> như <code>toArray</code> của JDK).</p></div>

<h3>4. Heap pollution và <code>@SafeVarargs</code></h3>
<h3>4.1 Heap pollution là gì</h3>
<p><strong>Heap pollution</strong> ("ô nhiễm heap" — JLS §4.12.2) xảy ra khi một biến có kiểu tham số như <code>List&lt;String&gt;</code> lại <strong>trỏ vào một đối tượng không phải <code>List&lt;String&gt;</code></strong> (ví dụ chứa <code>Integer</code>). Liên tưởng: một thùng đề "ốc vít" nhưng ai đó đã bỏ bu-lông vào qua cửa sau; tới lúc có người lấy ra và tưởng là ốc vít mới hỏng. JVM không phát hiện được lúc nhét (vì không nhớ nhãn), nên chỗ nổ nằm <strong>xa</strong> chỗ gây lỗi. Điều quan trọng để phòng thủ: <strong>heap pollution chỉ xảy ra khi đâu đó trong mã có cảnh báo <code>unchecked</code></strong> (kiểu thô, ép kiểu <code>(T)</code>, varargs generic…). Nếu <em>mọi</em> mã liên quan được biên dịch cùng một lần và đều sạch cảnh báo thì không thể gây ô nhiễm — JLS §4.12.2.1 chỉ bảo đảm như vậy cho cả chương trình biên dịch cùng nhau. Mã biên dịch riêng (thư viện cũ, kiểu thô ở module khác) vẫn có thể làm ô nhiễm mà chỗ bạn gọi không hề có cảnh báo.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Gây ô nhiễm</span><span class="lz-d">Một chỗ có cảnh báo <code>unchecked</code> nhét <code>Integer</code> vào thứ mà kiểu tĩnh nói là <code>List&lt;String&gt;</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Im lặng</span><span class="lz-d">JVM không nhớ nhãn <code>String</code> nên không ném gì. Chương trình chạy tiếp, có thể hàng giờ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Nổ ở xa</span><span class="lz-d">Một dòng khác gọi <code>list.get(0)</code> gán vào <code>String</code>: <code>javac</code> đã chèn <code>checkcast String</code> ở đó → <code>ClassCastException</code> trên dòng "vô tội".</span></div>
</div>

<h3>4.2 Varargs generic: hai kiểu rò rỉ</h3>
<p><strong>Varargs</strong> (tham số số lượng biến đổi, <code>List&lt;String&gt;... ds</code>) thật ra là một <strong>mảng</strong>. Với <code>List&lt;String&gt;...</code> mảng đó phải là <code>List[]</code> (đã xoá) — không reifiable, nên <code>javac</code> cảnh báo ngay ở nơi khai báo: <code>Possible heap pollution from parameterized vararg type</code>. Hai cách mảng này gây hại, ghép trong <code>04-heap-pollution.java</code> (biên dịch kèm <code>-Xlint:unchecked</code> để thấy cảnh báo):</p>
<pre><code class="language-java">import java.util.Arrays;
import java.util.List;

class HeapPollution {
    // (a) Mang varargs cua kieu generic bi xoa thanh List[] -&gt; co the bi ep ve Object[] va nhet kieu khac vao
    static void doiChieu(List&lt;String&gt;... ds) {
        Object[] o = ds;                 // hop le: mang covariant
        o[0] = List.of(42);              // ArrayStoreException? KHONG: mang that la List[], List.of(42) la mot List
        String s = ds[0].get(0);         // javac chen checkcast String o day
        System.out.println(s);
    }

    // (b) Tra mang varargs ra ngoai: mang that duoc tao o NOI GOI voi kieu da xoa
    static &lt;T&gt; T[] mangTu(T... args) { return args; }
    static &lt;T&gt; T[] batKy(T a, T b, T c) { return mangTu(a, b, c); }     // T bi xoa -&gt; Object[]

    // (c) Dung dung: chi doc, khong tra mang, khong gan ra ngoai
    @SafeVarargs
    static &lt;T&gt; int dem(List&lt;? extends T&gt;... ds) {
        int n = 0;
        for (List&lt;? extends T&gt; d : ds) n += d.size();
        return n;
    }

    public static void main(String[] a) {
        System.out.println("== (a) nhet kieu khac vao mang varargs ==");
        try { doiChieu(List.of("xin chao")); }
        catch (ClassCastException e) { System.out.println("CCE: " + e.getMessage().substring(0, 70) + "..."); }

        System.out.println("== (b) tra mang varargs ra ngoai ==");
        try {
            String[] r = batKy("a", "b", "c");
            System.out.println(Arrays.toString(r));
        } catch (ClassCastException e) {
            System.out.println("CCE: " + e.getMessage().substring(0, 78) + "...");
        }
        Object[] ok = batKy("a", "b", "c");           // gan vao Object[]: khong chen checkcast -&gt; khong loi
        System.out.println("gan vao Object[]: " + Arrays.toString(ok) + " lop that = " + ok.getClass().getSimpleName());

        System.out.println("== (c) @SafeVarargs: chi doc ==");
        System.out.println(dem(List.of(1, 2), List.of(3), List.of(4, 5, 6)));
        System.out.println(Arrays.asList(1, 2, 3) + " " + List.of("x", "y"));
    }
}</code></pre>
<div class="out">04-heap-pollution.java:6: warning: [unchecked] Possible heap pollution from parameterized vararg type List&lt;String&gt;
    static void doiChieu(List&lt;String&gt;... ds) {
                                         ^
04-heap-pollution.java:14: warning: [unchecked] Possible heap pollution from parameterized vararg type T
    static &lt;T&gt; T[] mangTu(T... args) { return args; }
                               ^
  where T is a type-variable:
    T extends Object declared in method &lt;T&gt;mangTu(T...)
04-heap-pollution.java:15: warning: [unchecked] unchecked generic array creation for varargs parameter of type T[]
    static &lt;T&gt; T[] batKy(T a, T b, T c) { return mangTu(a, b, c); }     // T bi xoa -&gt; Object[]
                                                       ^
  where T is a type-variable:
    T extends Object declared in method &lt;T&gt;batKy(T,T,T)
04-heap-pollution.java:27: warning: [unchecked] unchecked generic array creation for varargs parameter of type List&lt;String&gt;[]
        try { doiChieu(List.of("xin chao")); }
                      ^
4 warnings</div>
<div class="out">== (a) nhet kieu khac vao mang varargs ==
CCE: class java.lang.Integer cannot be cast to class java.lang.String (java...
== (b) tra mang varargs ra ngoai ==
CCE: class [Ljava.lang.Object; cannot be cast to class [Ljava.lang.String; ([Ljava....
gan vao Object[]: [a, b, c] lop that = Object[]
== (c) @SafeVarargs: chi doc ==
6
[1, 2, 3] [x, y]</div>
<p><strong>(a) Ghi vào mảng varargs.</strong> Mảng <code>List[]</code> gán được cho <code>Object[]</code> (covariant). <code>o[0] = List.of(42)</code> không bị <code>ArrayStoreException</code> vì <code>List.of(42)</code> <em>là</em> một <code>List</code> — nhãn <code>&lt;String&gt;</code> không ai kiểm. Dòng <code>String s = ds[0].get(0)</code> mới nổ, và nổ trên dòng không có lỗi gì. <strong>(b) Trả mảng varargs ra ngoài.</strong> Ở <code>batKy</code>, <code>T</code> chưa biết nên mảng được tạo là <code>Object[]</code>; trả nó ra như <code>T[]</code> rồi người gọi gán vào <code>String[]</code> → nổ ở nơi gọi (cùng cơ chế mục 3.2). Gán vào <code>Object[]</code> thì không nổ, và <code>lop that = Object[]</code> chứng minh mảng thật là <code>Object[]</code>. <strong>(c)</strong> chỉ <em>đọc</em> mảng, không ghi, không trả ra: an toàn.</p>
<p>Vì sao mảng ở (b) lại là <code>Object[]</code>? Vì mảng varargs được <strong>tạo ở nơi gọi</strong>, và nơi gọi nằm <em>trong</em> <code>batKy</code>, nơi <code>T</code> chưa biết (xoá thành <code>Object</code>). Ba bước:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Trong <code>batKy</code></span><span class="lz-d"><code>mangTu(a, b, c)</code> được <code>javac</code> dịch thành <code>mangTu(new Object[]{a, b, c})</code> vì <code>T</code> chưa biết.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Trả ra</span><span class="lz-d"><code>return args</code> trả đúng cái <code>Object[]</code> đó, mang nhãn tĩnh <code>T[]</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Trong <code>main</code></span><span class="lz-d"><code>String[] r = batKy("a","b","c")</code>: ở đây <code>T = String</code> nên <code>javac</code> chèn <code>checkcast String[]</code> — mảng thật là <code>Object[]</code> ⇒ <code>ClassCastException</code>.</span></div>
</div>

<h3>4.3 <code>@SafeVarargs</code>: lời hứa với trình biên dịch</h3>
<p><code>@SafeVarargs</code> (Java 7) nghĩa là: "tôi, tác giả phương thức, cam đoan <strong>(1) không ghi gì vào mảng varargs</strong> và <strong>(2) không để mảng thoát ra ngoài</strong> (không trả, không gán vào trường, không đưa cho mã lạ)". Lời hứa này tắt cả cảnh báo ở nơi khai báo lẫn <em>mọi nơi gọi</em>. Vì là lời hứa về <em>thân phương thức</em>, nó chỉ được đặt ở nơi thân không thể bị ghi đè:</p>
<table>
<thead><tr><th>Đặt được</th><th>Không đặt được</th></tr></thead>
<tbody>
<tr><td><code>static</code>, <code>final</code>, constructor</td><td>Phương thức instance không <code>final</code> (lớp con ghi đè có thể phá lời hứa)</td></tr>
<tr><td><code>private</code> instance (từ Java 9)</td><td>Phương thức không phải varargs</td></tr>
</tbody>
</table>
<pre><code class="language-java">import java.util.List;

class SvSai {
    @SafeVarargs void a(List&lt;String&gt;... x) {}              // 1: phuong thuc instance, khong final
    @SafeVarargs static void b(List&lt;String&gt; x) {}          // 2: khong phai varargs
    @SafeVarargs private void c(List&lt;String&gt;... x) {}      // OK tu Java 9 (private instance)
    @SafeVarargs final void d(List&lt;String&gt;... x) {}        // OK: final
    @SafeVarargs static void e(List&lt;String&gt;... x) {}       // OK: static
}</code></pre>
<div class="out">04b-safevarargs-sai.java:4: error: Invalid SafeVarargs annotation. Instance method a(List&lt;String&gt;...) is neither final nor private.
    @SafeVarargs void a(List&lt;String&gt;... x) {}              // 1: phuong thuc instance, khong final
                      ^
04b-safevarargs-sai.java:5: error: Invalid SafeVarargs annotation. Method b(List&lt;String&gt;) is not a varargs method.
    @SafeVarargs static void b(List&lt;String&gt; x) {}          // 2: khong phai varargs
                             ^
2 errors</div>
<p>Trong JDK, <code>Arrays.asList</code> và <code>List.of</code> là <code>@SafeVarargs</code>: chúng chỉ <em>đọc</em> mảng để sao chép. Trong mã nguồn bạn có sẵn ở <code>ImmutableCollections.java</code> (hàm <code>listFromArray</code>): <code>@SafeVarargs static &lt;E&gt; List&lt;E&gt; listFromArray(E... input)</code>, thân hàm bắt đầu bằng sao chép sang mảng nội bộ (<code>E[] tmp = (E[])new Object[input.length]</code>) — mảng nội bộ không bao giờ ra khỏi hàm, nên cú ép <code>(E[])</code> ở đây an toàn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gắn <code>@SafeVarargs</code> để "cho hết cảnh báo".</strong> Chú thích không làm mã an toàn hơn; nó chỉ <em>im lặng hoá</em> cảnh báo. Gắn lên phương thức có dòng <code>return args;</code> (như <code>mangTu</code> ở trên) là đặt một quả bom hẹn giờ mà trình biên dịch đã bị bịt miệng. Quy tắc review: thấy <code>@SafeVarargs</code> thì đọc thân hàm tìm <strong>mọi</strong> chỗ <code>args</code> xuất hiện ngoài vòng đọc <code>for</code>.</p></div>

<h3>4.4 Phòng thủ: bắt lỗi ngay tại chỗ nhét</h3>
<p>Khi nghi có ô nhiễm trong test, bọc collection bằng <code>Collections.checkedList(list, String.class)</code>: nó kiểm <em>mỗi lần thêm</em> nên lỗi nổ ngay ở dòng gây ô nhiễm. Xem phần cuối của <code>08-ctcache-key.java</code> (mục 9 in cả mã):</p>
<div class="out">== Collections.checkedList: bat o dung cho nhet ==
list thuong: add(42) khong loi, size = 1
checkedList: Attempt to insert class java.lang.Integer element into collection with element type class java.lang.String</div>
<p>Ý nghĩa: danh sách thường nhận <code>42</code> trong im lặng (size = 1), còn <code>checkedList</code> ném <code>ClassCastException</code> kèm thông điệp "Attempt to insert class … element into collection with element type …" — <strong>đúng chỗ, đúng thủ phạm</strong>. Chi phí là một lần kiểm mỗi thao tác thêm, nên dùng trong test/gỡ lỗi, ít khi dùng ở production.</p>

<h3>5. Cận đệ quy: <code>T extends Comparable&lt;? super T&gt;</code></h3>
<h3>5.1 Vì sao <code>Comparable&lt;T&gt;</code> chưa đủ</h3>
<p>Bài Spring Boot 1.3 đã dùng <code>&lt;T extends Comparable&lt;T&gt;&gt;</code> cho <code>max</code>. Nó đúng với <code>String</code>, <code>Integer</code>, nhưng sai với <strong>họ lớp</strong>: <code>Animal implements Comparable&lt;Animal&gt;</code>, <code>Dog extends Animal</code>. <code>Dog</code> so sánh được — nhưng theo luật của <code>Animal</code>, tức <code>Dog</code> là <code>Comparable&lt;Animal&gt;</code>, <strong>không phải</strong> <code>Comparable&lt;Dog&gt;</code>. Với chữ ký chặt:</p>
<pre><code class="language-java">class CanSai {
    static &lt;T extends Comparable&lt;T&gt;&gt; T maxChat(List&lt;T&gt; xs) { return xs.get(0); }

    public static void main(String[] a) {
        List&lt;Dog&gt; dogs = List.of(new Dog("Mic"), new Dog("Lu"));
        Dog d = maxChat(dogs);
    }
}</code></pre>
<div class="out">05b-can-sai.java:15: error: method maxChat in class CanSai cannot be applied to given types;
        Dog d = maxChat(dogs);
                ^
  required: List&lt;T&gt;
  found:    List&lt;Dog&gt;
  reason: inference variable T has incompatible equality constraints Animal,Dog
  where T is a type-variable:
    T extends Comparable&lt;T&gt; declared in method &lt;T&gt;maxChat(List&lt;T&gt;)
1 error</div>
<p>Thông báo "incompatible equality constraints Animal,Dog" nói gọn: <code>List&lt;Dog&gt;</code> ép <code>T = Dog</code>, còn ràng buộc <code>T extends Comparable&lt;T&gt;</code> ép <code>T = Animal</code> (vì Dog chỉ so sánh được với <code>Animal</code>) — hai ý đánh nhau. Giải pháp là <code>Comparable&lt;<strong>? super</strong> T&gt;</code>: "<code>T</code> so sánh được với <em>T hoặc một tổ tiên của T</em>". Đây chính là <strong>PECS ở tầng thứ hai</strong>: <code>Comparable</code> là <em>consumer</em> (nó nhận <code>T</code> vào để so sánh) nên dùng <code>super</code>; còn danh sách đầu vào là <em>producer</em> nên <code>Collection&lt;? extends T&gt;</code>. Liên tưởng: một giải đấu cho "chó" thi chung với "động vật" — trọng tài là <em>luật chung của giống Animal</em>, chấm được cho mọi Dog.</p>
<h3>5.2 Chạy thử (5): <code>max</code>, chữ ký thật của <code>Collections.max</code>, <code>Enum</code>, builder tự-kiểu</h3>
<pre><code class="language-java">import java.lang.reflect.Method;
import java.lang.reflect.TypeVariable;
import java.util.Arrays;
import java.util.Collection;
import java.util.Collections;
import java.util.List;

class CanDeQuy {
    static class Animal implements Comparable&lt;Animal&gt; {
        final String ten;
        Animal(String ten) { this.ten = ten; }
        @Override public int compareTo(Animal o) { return ten.compareTo(o.ten); }
        @Override public String toString() { return getClass().getSimpleName() + "(" + ten + ")"; }
    }
    static class Dog extends Animal { Dog(String ten) { super(ten); } }

    // Chu ky "dung": T so sanh duoc voi T hoac voi MOT TO TIEN cua T; nguon la ? extends T
    static &lt;T extends Comparable&lt;? super T&gt;&gt; T max(Collection&lt;? extends T&gt; xs) {
        T best = null;
        for (T x : xs) if (best == null || x.compareTo(best) &gt; 0) best = x;
        return best;
    }

    // Mau "self type": Builder&lt;B extends Builder&lt;B&gt;&gt;
    static abstract class Builder&lt;B extends Builder&lt;B&gt;&gt; {
        String ten; int cao;
        abstract B self();
        B ten(String t) { ten = t; return self(); }
        B cao(int c) { cao = c; return self(); }
    }
    static class PizzaBuilder extends Builder&lt;PizzaBuilder&gt; {
        boolean pho_mai;
        PizzaBuilder self() { return this; }
        PizzaBuilder phoMai() { pho_mai = true; return this; }
        String build() { return "Pizza " + ten + " cao " + cao + " phoMai=" + pho_mai; }
    }

    public static void main(String[] args) throws Exception {
        List&lt;Dog&gt; dogs = List.of(new Dog("Mic"), new Dog("Lu"), new Dog("Bi"));
        Dog d = max(dogs);                                         // T suy ra la Dog; Dog implements Comparable&lt;Animal&gt;
        System.out.println("max(dogs) = " + d);

        System.out.println("== Chu ky that cua Collections.max ==");
        Method m = Collections.class.getMethod("max", Collection.class);
        System.out.println(m.toGenericString());
        System.out.println("kieu tra ve sau khi xoa kieu: " + m.getReturnType().getName());
        TypeVariable&lt;?&gt; tv = m.getTypeParameters()[0];
        System.out.println("can cua T: " + Arrays.toString(tv.getBounds()));

        System.out.println("== Enum&lt;E extends Enum&lt;E&gt;&gt; ==");
        TypeVariable&lt;?&gt; e = Enum.class.getTypeParameters()[0];
        System.out.println("Enum.class.toGenericString() = " + Enum.class.toGenericString());
        System.out.println("can cua E: " + Arrays.toString(e.getBounds()));
        System.out.println("Thread.State cha: " + Thread.State.class.getGenericSuperclass());

        System.out.println("== Builder tu-kieu ==");
        System.out.println(new PizzaBuilder().ten("Hai san").cao(3).phoMai().build());
    }
}</code></pre>
<div class="out">max(dogs) = Dog(Mic)
== Chu ky that cua Collections.max ==
public static &lt;T extends java.lang.Object &amp; java.lang.Comparable&lt;? super T&gt;&gt; T java.util.Collections.max(java.util.Collection&lt;? extends T&gt;)
kieu tra ve sau khi xoa kieu: java.lang.Object
can cua T: [class java.lang.Object, java.lang.Comparable&lt;? super T&gt;]
== Enum&lt;E extends Enum&lt;E&gt;&gt; ==
Enum.class.toGenericString() = public abstract class java.lang.Enum&lt;E extends java.lang.Enum&lt;E&gt;&gt;
can cua E: [java.lang.Enum&lt;E&gt;]
Thread.State cha: java.lang.Enum&lt;java.lang.Thread$State&gt;
== Builder tu-kieu ==
Pizza Hai san cao 3 phoMai=true</div>
<p>Ba điều đọc ra từ output:</p>
<ul>
<li><strong><code>max(dogs)</code> chạy được</strong> với chữ ký <code>&lt;T extends Comparable&lt;? super T&gt;&gt; T max(Collection&lt;? extends T&gt;)</code>: <code>T = Dog</code>, <code>Dog</code> là <code>Comparable&lt;Animal&gt;</code> và <code>Animal</code> là tổ tiên của <code>Dog</code>. Chó "Mic" lớn nhất theo thứ tự chữ cái.</li>
<li><strong>Chữ ký thật của <code>Collections.max</code></strong> in ra: <code>&lt;T extends java.lang.Object &amp; java.lang.Comparable&lt;? super T&gt;&gt;</code>, và kiểu trả về sau khi xoá là <strong><code>java.lang.Object</code></strong>. Khi có nhiều cận (<code>A &amp; B</code>), phép xoá lấy cận <em>đầu tiên</em>. Nếu viết <code>T extends Comparable&lt;? super T&gt;</code> thì kiểu xoá là <code>Comparable</code> và chữ ký nhị phân của <code>max</code> đổi so với bản trước Java 5 (trả <code>Object</code>); viết thêm <code>Object &amp;</code> ở đầu giữ nguyên chữ ký cũ, nên mã đã biên dịch từ trước vẫn chạy. Đó là lý do thường được nêu cho chữ <code>Object &amp;</code> lạ lùng này.</li>
<li><strong><code>Enum&lt;E extends Enum&lt;E&gt;&gt;</code></strong>: "<code>E</code> là một enum, và so sánh được với chính <code>E</code>". Mọi enum của bạn (<code>Thread.State</code> in ra <code>Enum&lt;Thread$State&gt;</code>) là một lớp con tự trỏ vào chính nó. Mẫu này gọi là <strong>cận đệ quy</strong> (F-bounded — kiểu tự tham chiếu).</li>
</ul>
<p>Mẫu tương tự dùng hằng ngày trong <strong>builder kế thừa</strong>: <code>Builder&lt;B extends Builder&lt;B&gt;&gt;</code> với <code>abstract B self()</code>. Nhờ đó <code>ten(...)</code> và <code>cao(...)</code> định nghĩa ở lớp cha vẫn trả về <code>PizzaBuilder</code>, nên chuỗi <code>.ten(...).cao(...).phoMai()</code> gọi tiếp được phương thức riêng của lớp con. Nếu <code>ten()</code> trả <code>Builder</code>, bạn sẽ không gọi được <code>phoMai()</code> sau nó. Bạn sẽ gặp lại kỹ thuật này trong <code>@SuperBuilder</code> của Lombok.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết <code>Comparable&lt;T&gt;</code> trong API công khai.</strong> API chạy tốt với <code>String</code>, <code>Integer</code> trong test rồi vỡ khi người dùng đưa vào lớp con của lớp đã <code>Comparable</code> (Dog, hoặc <code>java.sql.Timestamp</code> so với <code>java.util.Date</code>…). Quy tắc nhớ: <strong>tham số <code>Comparable</code>/<code>Comparator</code> là consumer ⇒ <code>? super</code></strong>; <code>Collection</code> đầu vào ⇒ <code>? extends</code>. Chữ ký chuẩn: <code>&lt;T extends Comparable&lt;? super T&gt;&gt; T max(Collection&lt;? extends T&gt;)</code>.</p></div>

<h3>6. Super type token: vì sao <code>TypeReference</code> của Jackson đọc được <code>List&lt;Lab&gt;</code></h3>
<h3>6.1 Bài toán: <code>Class&lt;List&lt;String&gt;&gt;</code> không tồn tại</h3>
<p>Khi thư viện cần "biết kiểu" mà kiểu bị xoá, cách đơn giản nhất là bạn <strong>đưa kiểu vào như một đối số</strong>: <code>Class&lt;T&gt;</code> làm <strong>type token</strong> (thẻ kiểu). <code>String.class</code> có kiểu <code>Class&lt;String&gt;</code>; tới <code>Class.cast</code> là bạn có kiểm tra lúc chạy. Cách này đủ cho kiểu <em>không có tham số</em> và là nền của "khoá có kiểu" ở mục 9. Nhưng <strong>không có <code>List&lt;String&gt;.class</code></strong> — chỉ có <code>List.class</code> — nên với <code>List&lt;Lab&gt;</code> thư viện chỉ biết "một danh sách", không biết phần tử là gì:</p>
<pre><code class="language-java">// (đoạn này cần thư viện Jackson/Spring — không chạy ở đây)
ObjectMapper om = new ObjectMapper();

// SAI: List.class không mang tham số kiểu =&gt; các phần tử là LinkedHashMap, không phải Lab.
// Gán kiểu thô List vào List&lt;Lab&gt; chỉ bị cảnh báo unchecked, vẫn biên dịch.
List&lt;Lab&gt; labs1 = om.readValue(json, List.class);
Lab l = labs1.get(0);   // NỔ ClassCastException: javac chèn checkcast Lab ở đây

// ĐÚNG: lớp con ẩn danh {} giữ kiểu List&lt;Lab&gt; trong class file
List&lt;Lab&gt; labs2 = om.readValue(json, new TypeReference&lt;List&lt;Lab&gt;&gt;() {});

// Spring cùng ý: ParameterizedTypeReference
ResponseEntity&lt;List&lt;Lab&gt;&gt; r = rest.exchange(url, HttpMethod.GET, null,
        new ParameterizedTypeReference&lt;List&lt;Lab&gt;&gt;() {});</code></pre>
<p>Không có <code>TypeReference</code>, Jackson thấy một mảng JSON gồm các đối tượng và chọn kiểu mặc định cho "đối tượng chưa biết kiểu" là <code>LinkedHashMap</code> — chương trình vẫn biên dịch (chỉ có cảnh báo <code>unchecked</code> ở dòng gán <code>List</code> thô vào <code>List&lt;Lab&gt;</code>) và chạy. Đến dòng <code>Lab l = labs1.get(0);</code> mới nổ <code>ClassCastException</code>: vì <code>labs1</code> khai báo là <code>List&lt;Lab&gt;</code>, <code>javac</code> chèn <code>checkcast Lab</code> ngay chỗ lấy phần tử, mà <code>LinkedHashMap</code> không thể ép sang <code>Lab</code>. (Nếu khai báo <code>List labs1</code> kiểu thô thì <code>labs1.get(0)</code> chỉ là <code>Object</code> và <code>.getName()</code> thậm chí không biên dịch — vì vậy ví dụ khai báo <code>List&lt;Lab&gt;</code>.) Quen không? Đó là heap pollution của mục 4, lần này do thư viện gây ra vì thiếu thông tin.</p>
<h3>6.2 Mẹo: lớp con ẩn danh giữ <code>Signature</code></h3>
<p>Nhớ lại mục 1: phép xoá không đụng tới chữ ký <strong>khai báo</strong> của <em>lớp cha</em>. Nếu bạn viết <code>new TypeRef&lt;List&lt;String&gt;&gt;() {}</code> — chú ý cặp ngoặc <code>{}</code> — bạn tạo ra một <strong>lớp con ẩn danh</strong> (anonymous class) có dòng <code>extends TypeRef&lt;List&lt;String&gt;&gt;</code> được ghi vào <code>Signature</code> của nó. Rồi mã trong <code>TypeRef</code> chỉ cần hỏi <code>getClass().getGenericSuperclass()</code> là lấy lại được <code>List&lt;String&gt;</code>. Thủ thuật này được gọi là <strong>super type token</strong> (thẻ kiểu bằng lớp cha).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Viết <code>{}</code></span><span class="lz-d"><code>new TypeRef&lt;List&lt;String&gt;&gt;() {}</code> — <code>javac</code> tạo một lớp mới <code>X$1 extends TypeRef&lt;List&lt;String&gt;&gt;</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Ghi Signature</span><span class="lz-d">Class file của <code>X$1</code> có thuộc tính <code>Signature</code> chứa đúng <code>TypeRef&lt;Ljava/util/List&lt;Ljava/lang/String;&gt;;&gt;</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Constructor đọc</span><span class="lz-d"><code>getClass().getGenericSuperclass()</code> trả <code>ParameterizedType</code>; <code>getActualTypeArguments()[0]</code> là <code>List&lt;String&gt;</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Thư viện dùng</span><span class="lz-d">Jackson/Spring biết phần tử là <code>String</code> (hay <code>Lab</code>) và dựng đúng đối tượng.</span></div>
</div>
<h3>6.3 Chạy thử (6): tự viết <code>TypeRef</code> và một bộ giải mã mini</h3>
<p>Tệp <code>06-type-token.java</code> có <code>TypeRef&lt;T&gt;</code> (12 dòng thật), một bộ giải mã đọc chuỗi <code>"[1, 2, 3]"</code> thành <code>List</code> với kiểu phần tử do <code>TypeRef</code> quyết định, và ba thí nghiệm về bẫy:</p>
<pre><code class="language-java">import java.lang.reflect.Field;
import java.lang.reflect.ParameterizedType;
import java.lang.reflect.Type;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

class TypeTokenDemo {
    // ---- Token don gian: Class&lt;T&gt; (typesafe heterogeneous container) ----
    static class TuiDo {
        private final Map&lt;Class&lt;?&gt;, Object&gt; m = new HashMap&lt;&gt;();
        &lt;T&gt; void dat(Class&lt;T&gt; kieu, T v) { m.put(kieu, kieu.cast(v)); }
        &lt;T&gt; T lay(Class&lt;T&gt; kieu) { return kieu.cast(m.get(kieu)); }
    }

    // ---- Super type token: lop truu tuong, luon tao lop con an danh {} ----
    static abstract class TypeRef&lt;T&gt; {
        final Type type;
        protected TypeRef() {
            Type sup = getClass().getGenericSuperclass();
            if (!(sup instanceof ParameterizedType p))
                throw new IllegalStateException("thieu tham so kieu: dung new TypeRef&lt;...&gt;() {}");
            type = p.getActualTypeArguments()[0];
        }
    }

    // ---- Bo "giai ma" mini: doc chuoi "[1,2,3]" thanh List&lt;phan tu dung kieu&gt; ----
    @SuppressWarnings("unchecked")
    static &lt;T&gt; T doc(String json, TypeRef&lt;T&gt; ref) {
        if (ref.type instanceof ParameterizedType p &amp;&amp; p.getRawType() == List.class
                &amp;&amp; p.getActualTypeArguments()[0] instanceof Class&lt;?&gt; phanTu) {
            List&lt;Object&gt; kq = new ArrayList&lt;&gt;();
            String ruot = json.substring(1, json.length() - 1);
            for (String s : ruot.split(",")) {
                s = s.trim();
                if (phanTu == Integer.class) kq.add(Integer.valueOf(s));
                else if (phanTu == Double.class) kq.add(Double.valueOf(s));
                else kq.add(s);
            }
            return (T) kq;
        }
        throw new UnsupportedOperationException("chua ho tro " + ref.type);
    }

    static &lt;T&gt; TypeRef&lt;T&gt; sai() { return new TypeRef&lt;T&gt;() {}; }   // T chua biet luc chay

    List&lt;Map&lt;String, Integer&gt;&gt; truong;                              // Signature luu o truong

    public static void main(String[] a) throws Exception {
        System.out.println("== 1. Class&lt;T&gt; la du khi kieu khong co tham so ==");
        TuiDo t = new TuiDo();
        t.dat(String.class, "xin chao"); t.dat(Integer.class, 42);
        String s = t.lay(String.class); int n = t.lay(Integer.class);
        System.out.println(s + " " + n);

        System.out.println("== 2. TypeRef doc duoc tham so kieu qua lop con an danh ==");
        System.out.println(new TypeRef&lt;String&gt;() {}.type);
        System.out.println(new TypeRef&lt;List&lt;String&gt;&gt;() {}.type);
        System.out.println(new TypeRef&lt;Map&lt;String, List&lt;Integer&gt;&gt;&gt;() {}.type);
        TypeRef&lt;List&lt;Integer&gt;&gt; ref = new TypeRef&lt;&gt;() {};
        System.out.println("lop that cua ref: " + ref.getClass().getName() + ", cha: " + ref.getClass().getGenericSuperclass());

        System.out.println("== 3. Cung chuoi, hai kieu dich ==");
        List&lt;Integer&gt; so = doc("[1, 2, 3]", new TypeRef&lt;List&lt;Integer&gt;&gt;() {});
        List&lt;String&gt; chu = doc("[1, 2, 3]", new TypeRef&lt;List&lt;String&gt;&gt;() {});
        System.out.println(so + " phan tu dau la " + so.get(0).getClass().getSimpleName());
        System.out.println(chu + " phan tu dau la " + chu.get(0).getClass().getSimpleName());

        System.out.println("== 4. Bay: T con la bien kieu ==");
        System.out.println("sai&lt;Integer&gt;().type = " + TypeTokenDemo.&lt;Integer&gt;sai().type
                + "  (" + TypeTokenDemo.&lt;Integer&gt;sai().type.getClass().getSimpleName() + ")");
        try { doc("[1]", TypeTokenDemo.&lt;List&lt;Integer&gt;&gt;sai()); }
        catch (UnsupportedOperationException e) { System.out.println("doc(): " + e.getMessage()); }

        System.out.println("== 5. Quen dau {}: khong co lop con an danh ==");
        try {
            @SuppressWarnings({"rawtypes", "unchecked"})
            TypeRef r = new TypeRef() {};
        } catch (IllegalStateException e) { System.out.println(e.getMessage()); }

        System.out.println("== 6. Chu ky generic cua TRUONG con song trong class file ==");
        Field f = TypeTokenDemo.class.getDeclaredField("truong");
        System.out.println("getType()        = " + f.getType());
        System.out.println("getGenericType() = " + f.getGenericType());
    }
}</code></pre>
<div class="out">== 1. Class&lt;T&gt; la du khi kieu khong co tham so ==
xin chao 42
== 2. TypeRef doc duoc tham so kieu qua lop con an danh ==
class java.lang.String
java.util.List&lt;java.lang.String&gt;
java.util.Map&lt;java.lang.String, java.util.List&lt;java.lang.Integer&gt;&gt;
lop that cua ref: TypeTokenDemo$5, cha: TypeTokenDemo$TypeRef&lt;java.util.List&lt;java.lang.Integer&gt;&gt;
== 3. Cung chuoi, hai kieu dich ==
[1, 2, 3] phan tu dau la Integer
[1, 2, 3] phan tu dau la String
== 4. Bay: T con la bien kieu ==
sai&lt;Integer&gt;().type = T  (TypeVariableImpl)
doc(): chua ho tro T
== 5. Quen dau {}: khong co lop con an danh ==
thieu tham so kieu: dung new TypeRef&lt;...&gt;() {}
== 6. Chu ky generic cua TRUONG con song trong class file ==
getType()        = interface java.util.List
getGenericType() = java.util.List&lt;java.util.Map&lt;java.lang.String, java.lang.Integer&gt;&gt;</div>
<p>Đọc theo mục: <strong>(2)</strong> <code>TypeRef</code> in lại đúng kiểu đầy đủ, kể cả lồng nhau <code>Map&lt;String, List&lt;Integer&gt;&gt;</code>; tên lớp thật là <code>TypeTokenDemo$5</code>, cha là <code>TypeRef&lt;List&lt;Integer&gt;&gt;</code>. <strong>(3)</strong> <em>cùng một chuỗi</em> <code>"[1, 2, 3]"</code> cho ra <code>List</code> của <code>Integer</code> hay của <code>String</code> chỉ tuỳ <code>TypeRef</code> truyền vào — đúng như Jackson chọn <code>Lab</code> hay <code>Map</code>. <strong>(6)</strong> trường <code>truong</code> khai báo <code>List&lt;Map&lt;String,Integer&gt;&gt;</code>: <code>getType()</code> chỉ cho <code>interface java.util.List</code>, còn <code>getGenericType()</code> đọc <code>Signature</code> và trả lại đầy đủ — đây là cách Spring/Hibernate/Jackson biết kiểu trường của entity/DTO.</p>
<p>Nhìn thẳng vào class file của hai lớp ẩn danh số 3 và 4 (<code>javap -v</code>, lọc dòng liên quan) và danh sách tệp biên dịch ra:</p>
<div class="out">class TypeTokenDemo$3 extends TypeTokenDemo$TypeRef&lt;java.util.List&lt;java.lang.String&gt;&gt;
Signature: #12                          // LTypeTokenDemo$TypeRef&lt;Ljava/util/List&lt;Ljava/lang/String;&gt;;&gt;;
class TypeTokenDemo$4 extends TypeTokenDemo$TypeRef&lt;java.util.Map&lt;java.lang.String, java.util.List&lt;java.lang.Integer&gt;&gt;&gt;
Signature: #12                          // LTypeTokenDemo$TypeRef&lt;Ljava/util/Map&lt;Ljava/lang/String;Ljava/util/List&lt;Ljava/lang/Integer;&gt;;&gt;;&gt;;</div>
<div class="out">TypeTokenDemo.class
TypeTokenDemo$1.class
TypeTokenDemo$2.class
TypeTokenDemo$3.class
TypeTokenDemo$4.class
TypeTokenDemo$5.class
TypeTokenDemo$6.class
TypeTokenDemo$7.class
TypeTokenDemo$8.class
TypeTokenDemo$TuiDo.class
TypeTokenDemo$TypeRef.class</div>
<p>Có <code>Signature</code> chứa nguyên <code>List&lt;String&gt;</code>. Có <strong>tám tệp</strong> <code>TypeTokenDemo$1.class … $8.class</code> — mỗi chỗ viết <code>{}</code> trong <code>main</code> sinh đúng một lớp ẩn danh — cộng ba tệp còn lại (lớp chính và hai lớp lồng <code>TuiDo</code>, <code>TypeRef</code>). Chi phí nhỏ nhưng có thật: <strong>mỗi chỗ viết <code>new TypeReference&lt;…&gt;() {}</code> thêm một lớp</strong> phải nạp vào Metaspace (vùng nhớ chứa thông tin lớp) nên người ta thường khai báo thành hằng <code>static final</code> thay vì tạo mới mỗi lần gọi.</p>
<p>Lớp ẩn danh còn một chi tiết nữa: nó nằm trong <strong>class file riêng</strong> (<code>TypeTokenDemo$3.class</code>) và nếu bạn viết <code>{}</code> trong <strong>phương thức instance</strong>, <code>javac</code> cho constructor của nó nhận thêm đối tượng bao ngoài (<code>this$0</code>). Trên <code>javac</code> 21 trường <code>this$0</code> chỉ được giữ khi thân lớp ẩn danh thật sự dùng tới lớp bao (các bản <code>javac</code> cũ, từ 17 trở xuống, luôn giữ), nhưng nếu giữ thì token bị gắn với cả đối tượng bao ngoài — token sống lâu thì đối tượng bao ngoài cũng sống lâu theo (rò bộ nhớ). Kiểm thật bằng <code>06b-anon-outer.java</code> (lớp <code>A$1</code> tạo trong phương thức instance, <code>A$2</code> tạo trong phương thức instance và dùng <code>A.this</code>, <code>A$3</code> tạo trong phương thức <code>static</code>):</p>
<pre><code class="language-java">import java.util.*;
class A {
  static abstract class R&lt;T&gt;{}
  Object inst(){ return new R&lt;List&lt;String&gt;&gt;(){}; }
  Object inst2(){ return new R&lt;List&lt;String&gt;&gt;(){ Object o(){ return A.this; } }; }
  static Object st(){ return new R&lt;List&lt;String&gt;&gt;(){}; }
}</code></pre>
<div class="out">class A$1 extends A$R&lt;java.util.List&lt;java.lang.String&gt;&gt; {
  A$1(A);
}
class A$2 extends A$R&lt;java.util.List&lt;java.lang.String&gt;&gt; {
  final A this$0;
  A$2(A);
  java.lang.Object o();
}
class A$3 extends A$R&lt;java.util.List&lt;java.lang.String&gt;&gt; {
  A$3();
}</div>
<p>Chỉ <code>A$2</code> có trường <code>this$0</code>; <code>A$3</code> (tạo trong <code>static</code>) thậm chí không nhận tham số bao ngoài. Nên khai báo token là <code>static final</code> hoặc tạo trong ngữ cảnh <code>static</code>; còn lớp <code>TypeRef</code> gốc nên là <strong>lớp lồng <code>static</code></strong> (như ở tệp trên) để constructor của nó gọi <code>getGenericSuperclass()</code> mà không kéo theo lớp bao.</p>
<h3>6.4 Ba bẫy của super type token</h3>
<p>Phần (4) và (5) của output: <strong>(i)</strong> trong phương thức generic <code>&lt;T&gt; TypeRef&lt;T&gt; sai()</code> bạn viết <code>new TypeRef&lt;T&gt;() {}</code>: <code>T</code> chỉ là <em>biến kiểu</em> chưa biết, nên <code>type</code> in ra <code>T</code> (một <code>TypeVariable</code>) chứ không phải <code>Integer</code> hay <code>List&lt;Integer&gt;</code> ở nơi gọi — bộ giải mã không xử lý được ("chua ho tro T"). Phải tạo token <strong>tại nơi đã biết kiểu cụ thể</strong> rồi truyền xuống. <strong>(ii)</strong> quên cặp <code>{}</code> thì không có lớp con ẩn danh, <code>getGenericSuperclass()</code> không trả <code>ParameterizedType</code> — constructor ném "thieu tham so kieu". (Chính vì thế lớp <code>TypeRef</code> thật được khai báo <code>abstract</code>: không viết <code>{}</code> thì không biên dịch được.) <strong>(iii)</strong> token bắt kiểu <em>khai báo ở lớp cha</em>, không phải kiểu đối tượng: nó không giúp bạn đoán kiểu của một <code>List</code> đã tạo sẵn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bọc <code>TypeReference</code> trong phương thức generic của chính bạn.</strong> Viết helper <code>&lt;T&gt; T doc(String json) { return om.readValue(json, new TypeReference&lt;T&gt;() {}); }</code> rồi gọi <code>doc(json)</code> cho <code>List&lt;Lab&gt;</code>: <code>T</code> ở bên trong là biến kiểu chưa giải, không phải <code>List&lt;Lab&gt;</code> → kết quả về lại <code>LinkedHashMap</code>. Đúng: helper nhận <code>TypeReference&lt;T&gt;</code> làm tham số (như <code>doc(String, TypeRef&lt;T&gt;)</code> ở trên) hoặc nhận <code>Class&lt;T&gt;</code>.</p></div>
<h3>6.5 So với Node.js / TypeScript</h3>
<p>Bạn quen <code>JSON.parse(body)</code> trả "cái gì cũng được" và <code>interface Lab</code> của TypeScript. Khác biệt then chốt: <strong>TypeScript xoá kiểu hoàn toàn</strong> khi biên dịch ra JavaScript — không có bước nào như <code>Signature</code> để đọc lại. Nên muốn kiểm kiểu lúc chạy, bạn phải đưa một <em>giá trị</em> mô tả kiểu vào, ví dụ schema của thư viện <code>zod</code>. Đó chính là cùng ý tưởng với type token của Java: <strong>kiểu phải được đưa vào chương trình dưới dạng dữ liệu</strong> thì runtime mới dùng được. Java có lợi thế là <code>{}</code> cho bạn lấy dữ liệu đó từ chữ ký khai báo mà không phải viết schema thứ hai.</p>
<pre><code class="language-javascript">// TypeScript: kiểu bị xoá HOÀN TOÀN khi biên dịch ra JavaScript, không còn Signature nào để đọc.
// Muốn kiểm kiểu lúc chạy, bạn phải đưa một GIÁ TRỊ mô tả kiểu (schema) — cùng ý với type token.
import { z } from "zod";
const Lab = z.object({ id: z.number(), name: z.string() });
const labs = z.array(Lab).parse(JSON.parse(body));   // schema = "thẻ kiểu" chạy được lúc runtime</code></pre>

<h3>7. Erasure và nạp chồng (overloading)</h3>
<h3>7.1 Hai phương thức, cùng bản xoá: không biên dịch được</h3>
<p>Nạp chồng (overload — cùng tên, khác tham số) phải phân biệt được <strong>sau khi xoá</strong>, vì class file chỉ lưu chữ ký đã xoá. Ba trường hợp bị từ chối trong <code>07b-nap-chong-sai.java</code>:</p>
<pre><code class="language-java">import java.util.List;

class NapChong {
    void xuLy(List&lt;String&gt; a) {}
    void xuLy(List&lt;Integer&gt; a) {}                  // 1: cung ban xoa kieu

    static &lt;T&gt; void h(T x) {}
    static void h(Object x) {}                     // 2: &lt;T&gt; void h(T) xoa kieu thanh h(Object)
}
class Cha { void g(List&lt;String&gt; x) {} }
class Con extends Cha { void g(List&lt;Integer&gt; x) {} }   // 3: khong ghi de, cung khong nap chong duoc</code></pre>
<div class="out">07b-nap-chong-sai.java:5: error: name clash: xuLy(List&lt;Integer&gt;) and xuLy(List&lt;String&gt;) have the same erasure
    void xuLy(List&lt;Integer&gt; a) {}                  // 1: cung ban xoa kieu
         ^
07b-nap-chong-sai.java:8: error: name clash: h(Object) and &lt;T&gt;h(T) have the same erasure
    static void h(Object x) {}                     // 2: &lt;T&gt; void h(T) xoa kieu thanh h(Object)
                ^
  where T is a type-variable:
    T extends Object declared in method &lt;T&gt;h(T)
07b-nap-chong-sai.java:11: error: name clash: g(List&lt;Integer&gt;) in Con and g(List&lt;String&gt;) in Cha have the same erasure, yet neither overrides the other
class Con extends Cha { void g(List&lt;Integer&gt; x) {} }   // 3: khong ghi de, cung khong nap chong duoc
                             ^
3 errors</div>
<p>Trường hợp 3 đáng chú ý: <code>Con.g(List&lt;Integer&gt;)</code> <em>không</em> ghi đè <code>Cha.g(List&lt;String&gt;)</code> (tham số khác) và <em>cũng không</em> nạp chồng được (cùng bản xoá) — nên bị cấm. Cách sửa gọn: đổi tên (<code>xuLyChuoi</code>, <code>xuLySo</code>), hoặc gộp thành một phương thức generic <code>&lt;T&gt; void xuLy(List&lt;T&gt;)</code>.</p>
<h3>7.2 Nạp chồng được chọn <strong>lúc biên dịch</strong> theo kiểu đã xoá</h3>
<p>Điều ít người biết hơn: khi hai phương thức nạp chồng <em>hợp lệ</em>, <code>javac</code> chọn bản nào <strong>dựa trên kiểu tĩnh</strong> của biểu thức tại nơi gọi — và trong thân phương thức generic, kiểu tĩnh của <code>x : T</code> là <strong>cận đã xoá</strong> của <code>T</code>, không phải kiểu của đối số lúc chạy. Tệp <code>07-nap-chong-tinh.java</code> có ba bản <code>in(Object)</code>, <code>in(String)</code>, <code>in(CharSequence)</code> và các phương thức generic chuyển tiếp lời gọi:</p>
<pre><code class="language-java">import java.util.List;

class NapChongTinh {
    static void in(Object o)       { System.out.println("  in(Object)       &lt;- " + o); }
    static void in(String s)       { System.out.println("  in(String)       &lt;- " + s); }
    static void in(CharSequence c) { System.out.println("  in(CharSequence) &lt;- " + c); }

    static &lt;T&gt; void qua(T x)                         { in(x); }   // T xoa thanh Object
    static &lt;T extends CharSequence&gt; void quaCs(T x)  { in(x); }   // T xoa thanh CharSequence
    static &lt;T extends String&gt; void quaStr(T x)       { in(x); }   // T xoa thanh String

    public static void main(String[] a) {
        String s = "xin chao";
        System.out.println("goi truc tiep:");
        in(s);
        System.out.println("qua(T):");
        qua(s);
        System.out.println("quaCs(T extends CharSequence):");
        quaCs(s);
        System.out.println("quaStr(T extends String):");
        quaStr(s);
        Object o = s;
        System.out.println("bien tinh kieu Object tro toi String:");
        in(o);
        System.out.println("List&lt;String&gt;.get -&gt; kieu tinh la String:");
        in(List.of("x").get(0));
    }
}</code></pre>
<div class="out">goi truc tiep:
  in(String)       &lt;- xin chao
qua(T):
  in(Object)       &lt;- xin chao
quaCs(T extends CharSequence):
  in(CharSequence) &lt;- xin chao
quaStr(T extends String):
  in(String)       &lt;- xin chao
bien tinh kieu Object tro toi String:
  in(Object)       &lt;- xin chao
List&lt;String&gt;.get -&gt; kieu tinh la String:
  in(String)       &lt;- x</div>
<table>
<thead><tr><th>Nơi gọi</th><th>Kiểu tĩnh của đối số</th><th>Bản được chọn</th></tr></thead>
<tbody>
<tr><td><code>in(s)</code> trực tiếp</td><td><code>String</code></td><td><code>in(String)</code></td></tr>
<tr><td><code>qua(T x)</code> — <code>T</code> không chặn</td><td><code>T</code> → <code>Object</code></td><td><code>in(Object)</code> <em>dù truyền vào chuỗi</em></td></tr>
<tr><td><code>quaCs(T extends CharSequence)</code></td><td><code>T</code> → <code>CharSequence</code></td><td><code>in(CharSequence)</code></td></tr>
<tr><td><code>quaStr(T extends String)</code></td><td><code>T</code> → <code>String</code></td><td><code>in(String)</code></td></tr>
<tr><td><code>Object o = s; in(o)</code></td><td><code>Object</code></td><td><code>in(Object)</code></td></tr>
</tbody>
</table>
<p>Liên tưởng: người trực tổng đài chỉ nhìn <strong>nhãn phòng ban dán trên phiếu</strong> (kiểu tĩnh) để chuyển máy, không mở phong bì xem bên trong là ai (kiểu thật) — việc "mở phong bì" chỉ có ở phương thức bị <em>ghi đè</em> (override, chọn lúc chạy theo lớp thật), không có ở <em>nạp chồng</em>. Tình huống đời thật: bạn viết một lớp tiện ích <code>&lt;T&gt; void log(T x)</code> gọi <code>format(x)</code> có bản <code>format(Date)</code> và <code>format(Object)</code> — mọi lời gọi đều đi vào <code>format(Object)</code> và bạn tưởng bản <code>Date</code> "hỏng". Mẹo: muốn chọn theo kiểu thật, dùng <strong>ghi đè</strong> (đa hình) hoặc <code>instanceof</code>/<code>switch</code> mẫu (pattern matching), đừng trông cậy vào nạp chồng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — kỳ vọng nạp chồng "thông minh" với generics.</strong> <code>void in(Object)</code> / <code>void in(String)</code> không phải hai nhánh <code>if</code> lúc chạy. Qua một lớp generic hay một biến <code>Object</code>, bản <code>String</code> không bao giờ được gọi. Khi cần phân nhánh theo kiểu thật hãy ghi đè hoặc dùng <code>switch</code> mẫu (Java 21).</p></div>

<h3>8. Bên trong JDK: các lớp collection giải bài toán mảng generic thế nào</h3>
<p>JDK không dùng thủ thuật nào mà bạn chưa thấy ở mục 3. <code>09-jdk-mang.java</code> mở các trường mảng bên trong năm lớp collection bằng reflection (cần <code>--add-opens java.base/java.util=ALL-UNNAMED</code>, bài 4.2 giải thích) và in <strong>lớp thật</strong> của mảng:</p>
<pre><code class="language-java">import java.lang.reflect.Field;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.PriorityQueue;

class JdkMang {
    enum Mau { DO, XANH }
    static Object truong(Object o, String ten) throws Exception {
        Field f = o.getClass().getDeclaredField(ten);
        f.setAccessible(true);
        return f.get(o);
    }
    public static void main(String[] a) throws Exception {
        ArrayList&lt;String&gt; al = new ArrayList&lt;&gt;(); al.add("x");
        HashMap&lt;String, Integer&gt; hm = new HashMap&lt;&gt;(); hm.put("k", 1);
        PriorityQueue&lt;Integer&gt; pq = new PriorityQueue&lt;&gt;(); pq.add(3);
        ArrayDeque&lt;String&gt; dq = new ArrayDeque&lt;&gt;(); dq.add("y");
        EnumMap&lt;Mau, String&gt; em = new EnumMap&lt;&gt;(Mau.class); em.put(Mau.DO, "do");
        System.out.println("ArrayList&lt;String&gt;.elementData   : " + truong(al, "elementData").getClass().getSimpleName());
        System.out.println("HashMap&lt;String,Integer&gt;.table   : " + truong(hm, "table").getClass().getSimpleName());
        System.out.println("PriorityQueue&lt;Integer&gt;.queue    : " + truong(pq, "queue").getClass().getSimpleName());
        System.out.println("ArrayDeque&lt;String&gt;.elements     : " + truong(dq, "elements").getClass().getSimpleName());
        System.out.println("EnumMap&lt;Mau,String&gt;.keyUniverse : " + truong(em, "keyUniverse").getClass().getSimpleName());
        System.out.println("EnumMap&lt;Mau,String&gt;.vals        : " + truong(em, "vals").getClass().getSimpleName());
    }
}</code></pre>
<div class="out">ArrayList&lt;String&gt;.elementData   : Object[]
HashMap&lt;String,Integer&gt;.table   : Node[]
PriorityQueue&lt;Integer&gt;.queue    : Object[]
ArrayDeque&lt;String&gt;.elements     : Object[]
EnumMap&lt;Mau,String&gt;.keyUniverse : Mau[]
EnumMap&lt;Mau,String&gt;.vals        : Object[]</div>
<ul>
<li><strong><code>ArrayList.elementData</code> là <code>Object[]</code></strong>, và đọc phần tử bằng một hàm nhỏ chuyên ép kiểu từng phần tử — <code>ArrayList.java</code>, hàm <code>elementData(int index)</code>: <code>@SuppressWarnings("unchecked") E elementData(int index) { return (E) elementData[index]; }</code>. Đây là cách (5) ở mục 3.2: mảng không bao giờ trả ra ngoài dưới dạng <code>E[]</code>.</li>
<li><strong><code>toArray(T[] a)</code> của ArrayList</strong> khi mảng của bạn quá nhỏ: <code>return (T[]) Arrays.copyOf(elementData, size, a.getClass());</code> — nhận <strong>lớp thật của mảng người gọi đưa</strong> làm token (<code>a.getClass()</code>), vì chính JDK cũng không thể tự tạo <code>T[]</code>. Đây là lý do <code>toArray</code> cần tham số mảng.</li>
<li><strong><code>HashMap.table</code> là <code>Node[]</code></strong>: trong <code>HashMap.java</code>, hàm <code>resize()</code> có <code>@SuppressWarnings({"rawtypes","unchecked"}) Node&lt;K,V&gt;[] newTab = (Node&lt;K,V&gt;[])new Node[newCap];</code>. <code>new Node[newCap]</code> dùng <em>kiểu thô</em> (reifiable) rồi ép về <code>Node&lt;K,V&gt;[]</code> — an toàn vì mảng không ra khỏi lớp và mọi <code>Node</code> bên trong đều do <code>HashMap</code> tạo ra.</li>
<li><strong><code>PriorityQueue.queue</code> là <code>Object[]</code></strong>, và hàm <code>siftUpComparable</code> dùng đúng kiểu cận <code>Comparable&lt;? super T&gt;</code> như mục 5. Nguyên hàm (JDK 21.0.9) ở ngay dưới danh sách này: phần tử chỉ biết là <code>T</code> (không có cận), nên phải <strong>ép một lần</strong> sang <code>Comparable&lt;? super T&gt;</code> rồi mới gọi <code>compareTo</code>; chọn <code>? super T</code> vì <code>compareTo</code> <em>nhận</em> <code>T</code> vào (consumer), đúng lý do ở mục 5.1.</li>
<li><strong><code>EnumMap</code></strong> là ca hay nhất: hàm khởi tạo <code>public EnumMap(Class&lt;K&gt; keyType)</code> <strong>nhận type token <code>Class&lt;K&gt;</code></strong>, và <code>keyUniverse</code> (kiểu <code>K[]</code>) lấy từ <code>getKeyUniverse(keyType)</code> nên là <code>Mau[]</code> <em>thật</em> — không phải <code>Object[]</code>. Còn <code>vals</code> (giá trị) vẫn là <code>Object[]</code> vì <code>V</code> không có token.</li>
</ul>
<pre><code class="language-java">// PriorityQueue.java (JDK 21.0.9) - queue la Object[]; x chi biet la T
private static &lt;T&gt; void siftUpComparable(int k, T x, Object[] es) {
    Comparable&lt;? super T&gt; key = (Comparable&lt;? super T&gt;) x;   // ep T -&gt; Comparable&lt;? super T&gt;
    while (k &gt; 0) {
        int parent = (k - 1) &gt;&gt;&gt; 1;
        Object e = es[parent];
        if (key.compareTo((T) e) &gt;= 0)                        // key.compareTo(T): nhan T vao
            break;
        es[k] = e;
        k = parent;
    }
    es[k] = key;
}</code></pre>
<p>Rút ra: JDK dùng đúng ba chiêu — <strong>Object[] + ép từng phần tử</strong>, <strong>kiểu thô khi tạo mảng</strong>, <strong>type token <code>Class&lt;K&gt;</code> khi cần mảng đúng kiểu</strong> — và luôn kèm <code>@SuppressWarnings("unchecked")</code> trên phạm vi <em>nhỏ nhất</em> có thể.</p>

<h3>9. Mốc áp dụng: khoá có kiểu cho CTCache</h3>
<p>CTCache (dự án xuyên suốt khoá) lưu <code>Map&lt;String, Object&gt;</code>; người dùng đọc ra phải tự ép kiểu và mỗi chỗ ép là một chỗ <code>ClassCastException</code> tiềm tàng. Dùng type token <code>Class&lt;T&gt;</code> ta có <strong>khoá có kiểu</strong> (typesafe heterogeneous container — "kho chứa đa kiểu an toàn", ý tưởng quen thuộc trong sách <em>Effective Java</em>): <code>record Khoa&lt;T&gt;(String ten, Class&lt;T&gt; kieu)</code>. Phần đầu tệp <code>08-ctcache-key.java</code>:</p>
<pre><code class="language-java">import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

class CtCacheKey {
    // Khoa co kieu: ten + Class&lt;T&gt;. Moi khoa "mang theo" kieu gia tri cua no.
    record Khoa&lt;T&gt;(String ten, Class&lt;T&gt; kieu) {}

    static class CtCache {
        private final Map&lt;String, Object&gt; kho = new HashMap&lt;&gt;();
        &lt;T&gt; void put(Khoa&lt;T&gt; k, T v)  { kho.put(k.ten(), k.kieu().cast(v)); }
        &lt;T&gt; T get(Khoa&lt;T&gt; k) {
            Object v = kho.get(k.ten());
            return v == null ? null : k.kieu().cast(v);     // kiem tra o day: loi ro rang, gan nguyen nhan
        }
    }

    public static void main(String[] a) {
        Khoa&lt;String&gt; TEN = new Khoa&lt;&gt;("user:1:ten", String.class);
        Khoa&lt;Integer&gt; TUOI = new Khoa&lt;&gt;("user:1:tuoi", Integer.class);
        CtCache c = new CtCache();
        c.put(TEN, "Cuong");
        c.put(TUOI, 21);
        String ten = c.get(TEN);          // khong can ep kieu
        int tuoi = c.get(TUOI);
        System.out.println(ten + " " + tuoi);
        // c.put(TUOI, "hai muoi mot");   // KHONG BIEN DICH: String khong phai Integer

        System.out.println("== Co tinh dung khoa tho de thay loi ==");
        Khoa&lt;Integer&gt; sai = new Khoa&lt;&gt;("user:1:ten", Integer.class);   // cung ten, sai kieu
        try { Integer x = c.get(sai); }
        catch (ClassCastException e) { System.out.println("CCE: " + e.getMessage()); }

        System.out.println("== Collections.checkedList: bat o dung cho nhet ==");
        List&lt;String&gt; an = new ArrayList&lt;&gt;();
        List&lt;String&gt; canh = Collections.checkedList(new ArrayList&lt;&gt;(), String.class);
        @SuppressWarnings({"rawtypes", "unchecked"}) List thoAn = an;
        @SuppressWarnings({"rawtypes", "unchecked"}) List thoCanh = canh;
        thoAn.add(42);
        System.out.println("list thuong: add(42) khong loi, size = " + an.size());
        try { thoCanh.add(42); }
        catch (ClassCastException e) { System.out.println("checkedList: " + e.getMessage()); }
    }
}</code></pre>
<div class="out">Cuong 21
== Co tinh dung khoa tho de thay loi ==
CCE: Cannot cast java.lang.String to java.lang.Integer</div>
<p>Dòng <code>String ten = c.get(TEN)</code> không cần ép kiểu, và dòng <code>c.put(TUOI, "hai muoi mot")</code> (đang bị comment) <strong>không biên dịch</strong>. Khi hai khoá khác kiểu mà trùng tên (cố ý ở mục "Co tinh dung khoa tho"), <code>Class.cast</code> ném lỗi rõ nghĩa "Cannot cast java.lang.String to java.lang.Integer" ngay ở <code>get</code> chứ không đợi tới dòng tiêu thụ. Giới hạn: <code>Khoa&lt;List&lt;String&gt;&gt;</code> không dựng được bằng <code>Class</code> — muốn lưu danh sách có kiểu, bạn dùng type token mức cao hơn (<code>TypeRef</code> ở mục 6). Bài lab 4.4 sẽ yêu cầu bạn áp dụng điều này vào CTCache của bạn: xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-4-lab">4.4 — Lab chương 4 + Mốc dự án 4</a>.</p>

<h3>10. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Bật cảnh báo <code>unchecked</code> cho cả dự án và coi chúng là lỗi cần giải thích.</strong> Mặc định <code>javac</code> chỉ in một dòng "Note: … uses unchecked or unsafe operations" rất dễ bỏ qua; thêm <code>-Xlint:unchecked</code> để thấy từng dòng (bạn đã dùng ở mục 4). Với Maven, cấu hình trong <code>maven-compiler-plugin</code>:</li>
</ul>
<pre><code class="language-xml">&lt;!-- pom.xml (không chạy ở đây): bật cảnh báo unchecked cho toàn dự án --&gt;
&lt;plugin&gt;
  &lt;artifactId&gt;maven-compiler-plugin&lt;/artifactId&gt;
  &lt;configuration&gt;
    &lt;compilerArgs&gt;
      &lt;arg&gt;-Xlint:unchecked&lt;/arg&gt;
    &lt;/compilerArgs&gt;
  &lt;/configuration&gt;
&lt;/plugin&gt;</code></pre>
<ul>
<li><strong>Quy ước review:</strong> mỗi <code>@SuppressWarnings("unchecked")</code> phải đặt trên <em>phạm vi nhỏ nhất</em> (một khai báo biến hoặc một phương thức ngắn, đúng như <code>ArrayList.elementData</code>) và có một dòng comment nói vì sao ép kiểu này an toàn. Đặt trên cả lớp là bị yêu cầu sửa.</li>
<li><strong>API công khai không trả <code>T[]</code>.</strong> Trả <code>List&lt;T&gt;</code> hoặc nhận <code>IntFunction&lt;T[]&gt;</code>/<code>Class&lt;T&gt;</code>. Mảng generic rò ra ngoài chính là kịch bản nổ <code>ClassCastException</code> "ở nhà người khác".</li>
<li><strong><code>ClassCastException</code> ở dòng không có phép ép kiểu?</strong> Đây là dấu hiệu heap pollution: tìm cảnh báo <code>unchecked</code> gần dữ liệu đó (thường là kiểu thô, <code>(T)</code>, hoặc kết quả deserialize), rồi bọc tạm <code>Collections.checkedList/checkedMap</code> trong test để bắt đúng chỗ nhét.</li>
<li><strong>Đọc/ghi JSON generic:</strong> luôn <code>TypeReference</code> (Jackson) hoặc <code>ParameterizedTypeReference</code> (Spring <code>RestTemplate</code>/<code>WebClient</code>), khai báo thành hằng <code>static final</code> nếu dùng nhiều lần; <strong>không</strong> bọc nó trong phương thức generic không nhận token.</li>
<li><strong>Công cụ tự viết dùng reflection</strong> (quét annotation, sinh docs, mock) phải lọc <code>isBridge()</code>/<code>isSynthetic()</code>, và khi đọc kiểu trường/tham số phải dùng <code>getGenericType()</code>, không phải <code>getType()</code>.</li>
</ul>

<h4>Một ca điển hình, có đầu có cuối: "LinkedHashMap cannot be cast to Lab" ở tầng service</h4>
<div class="note-ct"><p><strong>Lưu ý:</strong> đây là kịch bản <em>dựng lại</em> từ lỗi rất hay gặp khi dự án Spring gọi API đối tác — không phải một sự cố có tên, và mã dưới đây giả lập tầng HTTP bằng một <code>List</code> thô (không cần Jackson).</p></div>
<ol>
<li><strong>Triệu chứng.</strong> Sau khi đổi API đối tác sang trả mảng JSON, dịch vụ chấm điểm lab báo lỗi 500 trên production nhưng test đơn vị xanh (test mock trả danh sách rỗng). Nhật ký có đúng một dòng: <code>ClassCastException: class java.util.LinkedHashMap cannot be cast to class …Lab</code>.</li>
<li><strong>Nguyên nhân gốc.</strong> Ở tầng client có dòng <code>List&lt;Lab&gt; labs = (List&lt;Lab&gt;) rest.getForObject(url, List.class);</code> — cảnh báo <code>unchecked</code> bị <code>@SuppressWarnings</code> che. Jackson không biết phần tử là <code>Lab</code> nên dựng <code>LinkedHashMap</code> (mục 6.1). Heap pollution xảy ra ở tầng client, nhưng <strong>nổ ở tầng service</strong>, nơi <code>for (Lab l : labs)</code> có <code>checkcast Lab</code> do <code>javac</code> chèn — dòng đó không có phép ép kiểu nào trong mã nguồn.</li>
<li><strong>Chẩn đoán bằng stack trace.</strong> Đọc khung trên cùng: tên phương thức và số dòng trỏ vào dòng "vô tội" (<code>tongDiem</code>, dòng 22 trong mô phỏng); thông điệp nói rõ kiểu <em>thật</em> là <code>LinkedHashMap</code> ⇒ dữ liệu đến từ deserialize. Có thể xác nhận bằng <code>javap -c -p</code> trên lớp service, tìm <code>checkcast … Lab</code> ở đúng dòng đó.</li>
<li><strong>Bắt thủ phạm bằng <code>checkedList</code>.</strong> Trong test tích hợp, đưa kết quả của client qua <code>Collections.checkedList(new ArrayList&lt;&gt;(), Lab.class).addAll(labs)</code>: nó nổ ngay tại biên giới tầng client với thông điệp "Attempt to insert class java.util.LinkedHashMap element into collection with element type …" — đúng chỗ, không đợi tới tầng service.</li>
<li><strong>Sửa tận gốc.</strong> Dùng <code>ParameterizedTypeReference&lt;List&lt;Lab&gt;&gt;</code> hoặc <code>TypeReference</code> (mục 6.2), khai báo <code>static final</code>; thêm một test tích hợp dùng JSON mẫu không rỗng; và bỏ <code>@SuppressWarnings("unchecked")</code> che dòng ép kiểu.</li>
</ol>
<pre><code class="language-java">import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

class CaCongTy {
    record Lab(String name, int score) {}

    // Gia lap tang HTTP/Jackson: doc List.class -&gt; moi phan tu la LinkedHashMap (khong phai Lab)
    @SuppressWarnings({"rawtypes", "unchecked"})
    static List&lt;Lab&gt; docLab() {
        List raw = new ArrayList();
        Map&lt;String, Object&gt; m = new LinkedHashMap&lt;&gt;();
        m.put("name", "lab-4.1"); m.put("score", 9);
        raw.add(m);
        return raw;                                   // unchecked: List -&gt; List&lt;Lab&gt;
    }

    static int tongDiem(List&lt;Lab&gt; labs) {             // tang service
        int t = 0;
        for (Lab l : labs) t += l.score();            // javac chen checkcast Lab o vong lap nay
        return t;
    }

    public static void main(String[] a) {
        List&lt;Lab&gt; labs = docLab();                    // khong loi, khong canh bao o day
        System.out.println("size = " + labs.size());
        try { System.out.println(tongDiem(labs)); }
        catch (ClassCastException e) {
            System.out.println("1) service: " + e.getMessage().substring(0, 60) + "...");
            StackTraceElement f = e.getStackTrace()[0];
            System.out.println("   noi no: " + f.getMethodName() + " dong " + f.getLineNumber());
        }
        // Chan doan: dua du lieu qua checkedList ngay tai bien gioi (test hoac log), no bao dung thu pham
        List&lt;Lab&gt; an = Collections.checkedList(new ArrayList&lt;&gt;(), Lab.class);
        try { an.addAll(labs); }
        catch (ClassCastException e) { System.out.println("2) checkedList: " + e.getMessage().substring(0, 70) + "..."); }
    }
}</code></pre>
<div class="out">size = 1
1) service: class java.util.LinkedHashMap cannot be cast to class CaCong...
   noi no: tongDiem dong 22
2) checkedList: Attempt to insert class java.util.LinkedHashMap element into collectio...</div>

<h3>11. Phỏng vấn viên sẽ hỏi</h3>
<p>Các câu về "erasure là gì, PECS là gì" đã có ở bài Spring Boot 1.3 và trong <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">Phỏng vấn — 4.5 Câu hỏi Java, OOP và Spring Boot</a> — ở đây là các câu <strong>đào sâu</strong> hơn.</p>
<p><strong>Câu 1 (fresher/1 năm): "Vì sao không viết được <code>new T[10]</code> hay <code>new List&lt;String&gt;[10]</code>? Vậy <code>ArrayList</code> lưu phần tử bằng gì?"</strong><br>Trả lời mẫu: mảng nhớ kiểu phần tử lúc chạy và kiểm mỗi lần ghi, còn <code>T</code> và <code>List&lt;String&gt;</code> đã bị xoá nên JVM không thể kiểm — hai cơ chế mâu thuẫn, nên chỉ cho phép mảng của kiểu <em>reifiable</em>. <code>ArrayList</code> giữ <code>Object[]</code> và ép kiểu từng phần tử khi đọc.<br><em>Đào sâu: "<code>(T[]) new Object[n]</code> thì sao, khi nào nổ?"</em> — Biên dịch được (chỉ cảnh báo), nhưng nổ <code>ClassCastException</code> khi người gọi gán kết quả vào <code>String[]</code> vì mảng thật là <code>Object[]</code>.<br><em>Đào sâu: "Vì sao <code>List&lt;String&gt;</code> không gán được cho <code>List&lt;Object&gt;</code>, còn <code>String[]</code> gán được cho <code>Object[]</code>? Hậu quả gì?"</em> — Generics là <strong>invariant</strong> (bất biến) vì danh sách không nhớ kiểu: nếu cho gán, ai đó nhét <code>Integer</code> qua biến <code>List&lt;Object&gt;</code> thì <code>List&lt;String&gt;</code> ban đầu bị hỏng mà không ai biết. Mảng là <strong>covariant</strong> (đồng biến) từ Java 1.0 nên gán được, nhưng bù lại mảng nhớ kiểu thật: <code>Object[] o = new String[1]; o[0] = 1;</code> biên dịch được và ném <code>ArrayStoreException</code> lúc chạy (mục 3.2, phần (1) của output). Hậu quả: mảng bắt lỗi <em>muộn nhưng đúng chỗ</em>, generics bắt lỗi <em>sớm lúc biên dịch</em> bằng cách cấm; còn mảng generic sẽ phá cả hai nên bị cấm.<br><em>Lỗi hay gặp:</em> chỉ nói "vì erasure" mà không giải thích mảng đòi reifiable; hoặc nói <code>ArrayList</code> dùng <code>T[]</code>.</p>
<p><strong>Câu 2 (1–2 năm): "Bridge method là gì? Khi nào <code>javac</code> sinh ra? Nhìn thấy ở đâu?"</strong><br>Trả lời mẫu: phương thức synthetic do <code>javac</code> sinh để giữ đa hình sau khi xoá kiểu, ví dụ <code>Ten implements Comparable&lt;Ten&gt;</code> có thêm <code>compareTo(Object)</code> làm <code>checkcast Ten</code> rồi gọi <code>compareTo(Ten)</code>; cũng sinh cho kiểu trả về hẹp dần. Thấy bằng <code>javap -c -p</code>, <code>javap -v</code> (<code>ACC_BRIDGE</code>), <code>Method.isBridge()</code>.<br><em>Đào sâu: "Gọi qua kiểu thô truyền sai kiểu thì <code>ClassCastException</code> nổ ở đâu, stack trace trông thế nào?"</em> — Nổ trong chính bridge (frame của lớp con, số dòng trỏ vào dòng khai báo lớp), trước khi phương thức thật chạy.<br><em>Lỗi hay gặp:</em> gọi bridge là "phương thức trùng/ẩn", hoặc nghĩ nó chạy lúc runtime tạo ra (nó có sẵn trong class file).</p>
<p><strong>Câu 3 (2–3 năm): "Heap pollution là gì? <code>@SafeVarargs</code> hứa điều gì? Vì sao không gắn được lên phương thức instance không <code>final</code>?"</strong><br>Trả lời mẫu: biến kiểu tham số trỏ tới đối tượng không đúng kiểu đó, chỉ xảy ra khi đâu đó trong mã (trong cùng một lần biên dịch) có cảnh báo unchecked; varargs generic tạo mảng đã xoá nên có thể bị ghi/rò. <code>@SafeVarargs</code> hứa không ghi vào mảng và không để nó thoát ra; chỉ đặt ở static, final, constructor, private (từ Java 9).<br><em>Đào sâu: "Vì sao phương thức bị ghi đè lại làm hỏng lời hứa?"</em> — Lời hứa nói về thân phương thức; lớp con ghi đè có thân khác, có thể ghi/trả mảng mà người dùng không hay.<br><em>Lỗi hay gặp:</em> nghĩ <code>@SafeVarargs</code> làm mã an toàn; gắn lên hàm <code>return args</code>.</p>
<p><strong>Câu 4 (3–4 năm): "Kiểu đã bị xoá, vậy <code>new TypeReference&lt;List&lt;Lab&gt;&gt;() {}</code> của Jackson lấy <code>List&lt;Lab&gt;</code> từ đâu? Vì sao cần <code>{}</code>?"</strong><br>Trả lời mẫu: phép xoá chỉ bỏ tham số kiểu của <em>đối tượng</em>, còn chữ ký khai báo của lớp cha/trường/tham số vẫn nằm trong thuộc tính <code>Signature</code> của class file. <code>{}</code> tạo lớp con ẩn danh <code>extends TypeReference&lt;List&lt;Lab&gt;&gt;</code>; constructor gọi <code>getGenericSuperclass()</code> và đọc <code>ParameterizedType</code>.<br><em>Đào sâu: "Nếu bọc trong <code>&lt;T&gt; T read(String)</code> với <code>new TypeReference&lt;T&gt;() {}</code> thì sao?"</em> — Token chỉ chứa biến kiểu <code>T</code> chưa giải, kết quả sai (<code>LinkedHashMap</code>); phải truyền token hoặc <code>Class</code> từ nơi gọi.<br><em>Lỗi hay gặp:</em> nói "Jackson đọc generic lúc chạy từ đối tượng <code>List</code>" (sai: đối tượng không mang kiểu); quên rằng mỗi <code>{}</code> là một lớp.</p>
<p><strong>Câu 5 (3–4 năm): "Vì sao viết <code>&lt;T extends Comparable&lt;? super T&gt;&gt;</code> chứ không phải <code>Comparable&lt;T&gt;</code>? Và vì sao <code>Collections.max</code> có <code>T extends Object &amp; Comparable&lt;? super T&gt;</code>?"</strong><br>Trả lời mẫu: lớp con (Dog) thừa hưởng <code>Comparable&lt;Animal&gt;</code> của lớp cha nên không phải <code>Comparable&lt;Dog&gt;</code>; <code>? super T</code> cho phép so sánh theo luật của tổ tiên (PECS: <code>Comparable</code> là consumer). Theo lý do thường được nêu (tương thích nhị phân với mã Java 1.4 trước khi có generics), <code>Object &amp;</code> đặt cận đầu là <code>Object</code> để kiểu sau khi xoá vẫn là <code>Object</code> như chữ ký cũ; kiểm bằng <code>getReturnType()</code> của <code>Collections.max</code> thì ra <code>Object</code> (mục 5.2).<br><em>Đào sâu: "Kiểu xoá của <code>T extends A &amp; B</code> là gì và vì sao nó quan trọng?"</em> — Là cận <em>đầu tiên</em> <code>A</code>; nó quyết định chữ ký nhị phân (tương thích với mã đã biên dịch) và chỗ <code>javac</code> chèn <code>checkcast</code>.<br><em>Lỗi hay gặp:</em> chỉ đọc thuộc lòng "PECS" mà không giải thích được vì sao <code>Comparable</code> là consumer; không biết dùng <code>javap</code>/reflection để kiểm chữ ký.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Gõ lại <code>01-bridge.java</code>; biên dịch bằng <code>javac -d build 01-bridge.java</code>, chạy <code>javap -c -p -cp build Con</code> và tìm bridge của <code>lay()</code>. Sau đó thêm vào <code>Ten</code> một phương thức <code>equals(Ten)</code> (không ghi đè <code>equals(Object)</code>) và đếm lại số phương thức bằng <code>getDeclaredMethods()</code> — có sinh bridge cho nó không? Vì sao?</li>
<li>Trong <code>04-heap-pollution.java</code>, sửa <code>batKy</code> để trả <code>List&lt;T&gt;</code> bằng <code>List.of(a, b, c)</code> thay vì <code>T[]</code>, và sửa dòng gọi trong <code>main</code> thành <code>List&lt;String&gt; r = batKy(...)</code>; chạy lại và xác nhận không còn <code>ClassCastException</code> ở mục (b).</li>
<li>Trong <code>06-type-token.java</code>, thêm nhánh <code>Double</code> đã có sẵn; hãy thêm kiểu <code>Boolean</code> vào bộ giải mã và chạy với <code>new TypeRef&lt;List&lt;Boolean&gt;&gt;() {}</code> chuỗi <code>"[true, false]"</code>.</li>
<li>Sao chép <code>08-ctcache-key.java</code>; thêm phương thức <code>putIfAbsent(Khoa&lt;T&gt; k, Supplier&lt;T&gt; s)</code> vào <code>CtCache</code> dùng <code>k.kieu().cast(...)</code>.</li>
</ol><p><strong>Đạt khi:</strong> (1) <code>javap</code> in ra <code>ACC_BRIDGE</code> cho bridge của <code>Con.lay()</code> và bạn giải thích được vì sao <code>equals(Ten)</code> <em>không</em> có bridge (không phải generic); (2) chạy <code>04-heap-pollution.java</code> in ra <code>[a, b, c]</code> mà không có <code>ClassCastException</code> ở mục (b); (3) in ra <code>[true, false]</code> với phần tử đầu là <code>Boolean</code>; (4) <code>putIfAbsent</code> dùng được với <code>Khoa&lt;String&gt;</code> và không cần ép kiểu ở nơi gọi.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Bridge method (phương thức cầu nối)</span><span class="v">Phương thức synthetic <code>javac</code> sinh để phương thức đã cụ thể hoá kiểu (<code>compareTo(Ten)</code>) vẫn ghi đè được bản đã xoá (<code>compareTo(Object)</code>).</span></div>
<div class="kv"><span class="k">Synthetic (do trình biên dịch sinh)</span><span class="v">Phần tử có trong class file nhưng không có trong mã nguồn; cờ <code>ACC_SYNTHETIC</code>.</span></div>
<div class="kv"><span class="k">Reifiable (kiểu còn đủ thông tin lúc chạy)</span><span class="v">Kiểu mà thông tin đầy đủ có lúc chạy: nguyên thuỷ, lớp không generic, kiểu thô, <code>List&lt;?&gt;</code>, mảng của chúng.</span></div>
<div class="kv"><span class="k">Heap pollution (ô nhiễm heap)</span><span class="v">Biến kiểu tham số trỏ tới đối tượng không đúng kiểu đó; chỉ xảy ra khi có cảnh báo unchecked.</span></div>
<div class="kv"><span class="k">Varargs (tham số số lượng biến đổi)</span><span class="v">Tham số <code>T...</code>, thực chất là một mảng do <code>javac</code> tạo ở nơi gọi.</span></div>
<div class="kv"><span class="k">@SafeVarargs</span><span class="v">Lời hứa không ghi vào mảng varargs và không để nó thoát ra; chỉ hợp lệ trên phương thức không thể bị ghi đè.</span></div>
<div class="kv"><span class="k">F-bounded type (cận đệ quy)</span><span class="v">Cận mà tham số kiểu xuất hiện trong chính cận của nó: <code>T extends Comparable&lt;? super T&gt;</code>, <code>E extends Enum&lt;E&gt;</code>.</span></div>
<div class="kv"><span class="k">(Super) type token (thẻ kiểu)</span><span class="v">Cách đưa kiểu vào chương trình như dữ liệu: <code>Class&lt;T&gt;</code> cho kiểu đơn giản; lớp con ẩn danh <code>new TypeRef&lt;…&gt;() {}</code> cho kiểu có tham số.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Phép xoá bỏ kiểu của <em>đối tượng</em> nhưng giữ chữ ký <em>khai báo</em> trong thuộc tính <code>Signature</code>; reflection đọc được, mã chạy thường thì không.</li>
<li>Bridge method (<code>ACC_BRIDGE | ACC_SYNTHETIC</code>) giữ đa hình sau khi xoá kiểu; nó chứa <code>checkcast</code> nên <code>ClassCastException</code> có thể nổ ngay trong frame không có mã của bạn.</li>
<li>Mảng đòi kiểu reifiable; <code>(T[]) new Object[n]</code> chỉ là lời nói dối và nổ ở người gọi — giữ <code>Object[]</code> + ép từng phần tử, hoặc nhận <code>Class&lt;T&gt;</code>/<code>IntFunction&lt;T[]&gt;</code>.</li>
<li>Heap pollution chỉ đến từ mã có cảnh báo <code>unchecked</code>; <code>@SafeVarargs</code> là lời hứa (không ghi, không để thoát) chứ không phải thuốc an thần cho trình biên dịch.</li>
<li><code>Comparable</code> là consumer ⇒ <code>T extends Comparable&lt;? super T&gt;</code>; <code>Object &amp;</code> trong <code>Collections.max</code> — theo lý do thường được nêu — giữ chữ ký xoá là <code>Object</code>.</li>
<li>Super type token: <code>{}</code> tạo lớp con ẩn danh có <code>Signature</code> chứa kiểu đầy đủ; phải tạo token ở nơi đã biết kiểu cụ thể. Nạp chồng chọn lúc biên dịch theo kiểu tĩnh đã xoá.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JLS 21 — Chương 4: Types, Values, and Variables</span><span class="lc-sub">§4.6 Type Erasure, §4.7 Reifiable Types, §4.12.2 Heap Pollution — định nghĩa chính thức của các khái niệm trong bài.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">JVMS 21 — Chương 4: The class File Format</span><span class="lc-sub">Mục 4.7.9 thuộc tính <code>Signature</code> và các cờ <code>ACC_BRIDGE</code>, <code>ACC_SYNTHETIC</code> của phương thức.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Comparable.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Javadoc Java 21 — Comparable</span><span class="lc-sub">Hợp đồng <code>compareTo</code>, nền của chữ ký <code>Comparable&lt;? super T&gt;</code>.</span></span>
</a>
<a class="link-card" href="https://dev.java/learn/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">dev.java — Learn</span><span class="lc-sub">Cổng học chính thức của Java: tìm mục Generics để xem lại nền tảng và ví dụ.</span></span>
</a>

</div>
`,
    },
    {
      title: "4.2 — Reflection and method handles: how frameworks see your classes, what it costs, and modules|||4.2 — Reflection và method handle: framework nhìn lớp của bạn thế nào, tốn gì, và module",
      slug: "jvc-4-2-reflection-methodhandle",
      type: "LESSON",
      isFreePreview: true,
      description: "Tự tay chạy Class/Field/Method/Constructor, InaccessibleObjectException và module (--add-opens), đo chi phí reflection thật, MethodHandle, VarHandle (như trong CompletableFuture) và reflection trên record.",
      // tiêu đề Gemini đề xuất (chưa dùng): 4.2 — Reflection and method handles: how frameworks see your classes, cost, modules|||4.2 — Reflection và method handle: framework nhìn lớp thế nào, tốn gì, và module
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.2 · Reflection and method handles</span>
<h2>A framework does not "know" your classes in advance — it asks them at run time: what reflection can do, what it costs, why Java 17 blocks it on JDK classes, and how method handles and VarHandles are the "licensed" version of the same idea</h2>
<p class="lead">You already use Spring: put <code>@Autowired</code> on a <code>private</code> field and Spring still fills it; post JSON and Jackson fills a <code>record</code>; JUnit finds and runs test methods you never called. All of it rests on <strong>reflection</strong> — a program inspecting and calling its own classes, methods and fields while it runs. A 3–4-year interview asks about what sits <strong>underneath</strong> that word: <strong>where a <code>Method</code> object comes from and why <code>getMethod</code> differs from <code>getDeclaredMethod</code></strong>, <strong>why <code>setAccessible(true)</code> works on your own class but throws <code>InaccessibleObjectException</code> on <code>ArrayList</code></strong>, <strong>how slow reflection really is (measured, not guessed)</strong>, <strong>how <code>MethodHandle</code> differs from <code>Method</code></strong>, <strong>what a <code>VarHandle</code> is and why <code>CompletableFuture</code> uses one</strong>, and <strong>why writing to a <code>record</code> field fails even after <code>setAccessible</code></strong>. Every program below runs on JDK 21: you will <em>see</em> the module error message, <em>measure</em> each way of calling, and <em>write</em> a command table for CTCache with method handles.</p>

<h3>What you will be able to do</h3>
<ul>
<li>Obtain a <code>Class</code>, <code>Field</code>, <code>Method</code> and <code>Constructor</code>, <strong>tell <code>getX</code> from <code>getDeclaredX</code> correctly</strong>, and write a <strong>mini mapper</strong> that converts between a <code>Map</code> and a <code>record</code>.</li>
<li>Read <code>InaccessibleObjectException: … does not "opens java.util" to unnamed module</code>, <strong>explain it with modules</strong>, and choose the right fix (<code>--add-opens</code> or a newer library).</li>
<li><strong>Measure</strong> a direct call, <code>Method.invoke</code>, <code>MethodHandle</code> and "look the <code>Method</code> up every time" — and say when reflection cost matters and when it does not.</li>
<li>Create a <code>MethodHandle</code> (<code>findVirtual</code>, <code>findStatic</code>, <code>findConstructor</code>, <code>bindTo</code>), tell <code>invokeExact</code> from <code>invoke</code>, and read <code>invokevirtual MethodHandle.invokeExact</code> in bytecode.</li>
<li>Use a <code>VarHandle</code> for <strong>CAS</strong> (compare-and-set: an atomic "change only if still the expected value") on a field and an array element, and point at the place where <code>CompletableFuture</code> does exactly this in the JDK source.</li>
<li>Explain why <strong>a <code>record</code> stays immutable even under reflection</strong>, and build one through its <strong>canonical constructor</strong> (the constructor whose parameters match the record components) the way Jackson does.</li>
</ul>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/spring-boot/learn?lessonSlug=sb-3-5-proxy-aop">Spring Boot — 3.5 Proxy and AOP</a> and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-1-generics-chuyen-sau">lesson 4.1 of this course</a>: <code>@Transactional</code> works through a proxy standing in front of the bean that calls the real method with <code>method.invoke(...)</code>; in lesson 4.1 you saw the class-file <code>Signature</code> attribute read through <code>getGenericParameterTypes()</code>. This lesson <strong>does not repeat</strong> proxies or type tokens: we go into <em>that very <code>Method.invoke</code></em> — how you get it, where it is blocked, what it costs and what replaces it. Hand-written dynamic proxies are in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-3-annotation-proxy">lesson 4.3</a>; basic <code>record</code> is in <a href="/courses/spring-boot/learn?lessonSlug=sb-1-1-record-var">Spring Boot — 1.1</a>.</p></div>

<h3>0. Setup and step-by-step runs</h3>
<p>You need JDK 21 (<code>java -version</code> must print 21). Create an empty folder and type each file of this lesson (<strong>use the exact file names</strong> so the output matches). <code>java Name.java</code> runs a single source file without <code>javac</code> (JEP 330, Java 11); the <strong>first</strong> class in the file is the one that runs — so in the files below the class with <code>main</code> always comes first. A file name that starts with a digit means the class must not be <code>public</code>.</p>
<pre><code class="language-bash">java 01-class-member.java                       <span class="tok-comment"># section 2: Class, Field, Method, Constructor</span>
java 09-bay.java                                <span class="tok-comment"># section 3: common traps</span>
java 02-set-accessible.java                     <span class="tok-comment"># section 4: setAccessible blocked on JDK classes</span>
java --add-opens java.base/java.util=ALL-UNNAMED 02-set-accessible.java   <span class="tok-comment"># section 4: open the door with a flag</span>
java 03-chi-phi.java                            <span class="tok-comment"># section 5: measure cost (takes tens of seconds)</span>
java 04-ben-trong-invoke.java                   <span class="tok-comment"># section 5: stack trace inside Method.invoke</span>
java 05-methodhandle.java                       <span class="tok-comment"># section 6: MethodHandle</span>
java 06-varhandle.java                          <span class="tok-comment"># section 7: VarHandle</span>
java 07-record.java; java 07b-mapper.java       <span class="tok-comment"># section 8: reflection on records</span>
java 08-ctcache-lenh.java                       <span class="tok-comment"># section 6: command table for CTCache</span></code></pre>
<p>All measurements here come from <strong>one author's machine</strong> (JDK 21.0.9, macOS arm64, 10 cores) — <strong>your numbers will differ</strong>. Do not compare absolute values; compare the <em>order</em> between the ways of calling.</p>

<h3>1. The big picture: what reflection is and who uses it</h3>
<p>Everyday analogy: <strong>the university registrar keeps a file for every course</strong> (name, list of chapters, who may see the grades). When your code writes <code>sv.getDiem()</code> directly, it is like already knowing the room number and knocking on the right door. Reflection is like <strong>walking to the counter and asking "give me the file of the course named X — which function named Y does it contain?"</strong> — the names are just strings (<code>String</code>) you receive at run time. That file is a <code>Class</code> object; each line in it is a <code>Field</code>, <code>Method</code> or <code>Constructor</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">You have a name string</span><span class="lz-d">From a config file, JSON, a classpath scan: <code>"model.Student"</code>, <code>"setName"</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t"><code>Class.forName</code> → <code>Class</code></span><span class="lz-d">The JVM finds/loads the class and hands you its "file" (a <code>Class</code> object).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t"><code>getMethod</code> → <code>Method</code></span><span class="lz-d">Finds the function by name + <strong>parameter types</strong>; returns an object describing it.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Access check</span><span class="lz-d">Public passes. Private needs <code>setAccessible(true)</code> — and the module must <strong>allow</strong> it (section 4).</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t"><code>invoke(obj, args…)</code></span><span class="lz-d">Calls the real function. An error inside is wrapped in <code>InvocationTargetException</code>.</span></div>
</div>
<p>Who uses it? <strong>Spring</strong> creates beans and fills <code>@Autowired</code>; <strong>Jackson</strong> reads and writes fields by JSON key; <strong>Hibernate</strong> (an implementation of JPA) builds entity objects from SQL rows — the JPA standard requires entities to have a no-argument constructor because the object is created reflectively; <strong>JUnit 5</strong> finds methods marked <code>@Test</code> and calls them. Reading annotations (what <code>@Autowired</code> and <code>@Test</code> really are) belongs to <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-3-annotation-proxy">lesson 4.3</a>; this lesson covers the <em>machinery underneath</em>.</p>
<div class="callout ok"><p><strong>Compared with Node.js:</strong> in JavaScript, <code>obj["name"]()</code> or <code>Object.keys(obj)</code> is everyday code — every object is already a table of names to values, so "reflection" is not a separate feature. Java checks types at compile time, so to call by string name you <strong>must go through a <code>Class</code>/<code>Method</code> object</strong> — which is why access rights, cost and modules become topics.</p></div>

<h3>2. The four characters: Class, Field, Method, Constructor</h3>
<p>Three ways to get a <code>Class</code>: <code>Lab.class</code> (type known at compile time), <code>obj.getClass()</code> (you hold an object), <code>Class.forName("Lab")</code> (you only have a string). All three return the <strong>same</strong> <code>Class</code> object for the same class loader. The most important thing to remember is this pair of families, because it decides what you see:</p>
<table>
<thead><tr><th>Function</th><th>Returns</th><th>Includes private?</th><th>Includes inherited?</th></tr></thead>
<tbody>
<tr><td><code>getFields()</code> / <code>getMethods()</code> / <code>getConstructors()</code></td><td><strong>Public</strong> members</td><td>No</td><td><strong>Yes</strong> (even from <code>Object</code>: <code>equals</code>, <code>wait</code>…)</td></tr>
<tr><td><code>getDeclaredFields()</code> / <code>getDeclaredMethods()</code> / <code>getDeclaredConstructors()</code></td><td>Every member <strong>declared in this class</strong></td><td><strong>Yes</strong></td><td>No</td></tr>
<tr><td><code>getField(name)</code>, <code>getMethod(name, types…)</code></td><td>One public member (searches superclasses)</td><td>No</td><td>Yes</td></tr>
<tr><td><code>getDeclaredField(name)</code>, <code>getDeclaredMethod(name, types…)</code></td><td>One member of this class only</td><td>Yes</td><td>No</td></tr>
</tbody>
</table>
<p>Run <code>01-class-member.java</code> — class <code>Lab</code> has a public static field, a private field, a protected field, two constructors, a public method, a private method and a static method:</p>
<pre><code class="language-java">import java.lang.reflect.*;
import java.util.*;

class XemLop {
    public static void main(String[] args) throws Exception {
        // 3 cach lay Class
        Class&lt;?&gt; c1 = Lab.class;
        Class&lt;?&gt; c2 = new Lab().getClass();
        Class&lt;?&gt; c3 = Class.forName("Lab");
        System.out.println("3 cach cung 1 Class? " + (c1 == c2 &amp;&amp; c2 == c3));
        System.out.println("getName=" + c1.getName() + " simple=" + c1.getSimpleName());

        System.out.println("--- getFields (chi public, ke ca ke thua) ---");
        for (Field f : c1.getFields()) System.out.println(f);
        System.out.println("--- getDeclaredFields (moi muc truy cap, chi lop nay) ---");
        for (Field f : c1.getDeclaredFields()) System.out.println(f);

        System.out.println("--- getDeclaredConstructors ---");
        for (Constructor&lt;?&gt; k : c1.getDeclaredConstructors()) System.out.println(k);

        System.out.println("--- getDeclaredMethods (sap xep theo ten cho on dinh) ---");
        Method[] ms = c1.getDeclaredMethods();
        Arrays.sort(ms, Comparator.comparing(Method::getName));
        for (Method m : ms) System.out.println(m);

        System.out.println("--- getMethods (public, KE CA Object) ---");
        List&lt;String&gt; ten = new ArrayList&lt;&gt;();
        for (Method m : c1.getMethods()) ten.add(m.getName());
        Collections.sort(ten);
        System.out.println(ten);

        System.out.println("--- dung thu ---");
        Lab lab = (Lab) c1.getConstructor(String.class, int.class).newInstance("Cuong", 9);
        Method chao = c1.getMethod("chao", String.class);
        System.out.println(chao.invoke(lab, "ban"));
        Method tao = c1.getMethod("tao");
        System.out.println("static invoke(null) -&gt; " + ((Lab) tao.invoke(null)).ten);
        Field diem = c1.getDeclaredField("diem");
        try { diem.getInt(lab); }
        catch (IllegalAccessException e) { System.out.println("doc diem khi chua setAccessible: " + e.getMessage()); }
        try { c1.getMethod("khongCo"); }
        catch (NoSuchMethodException e) { System.out.println("NoSuchMethodException: " + e.getMessage()); }
    }
}

class Lab {
    public static final String MON = "LAB211";
    private int diem = 8;
    protected String ten;
    public Lab() { this.ten = "mac-dinh"; }
    public Lab(String ten, int diem) { this.ten = ten; this.diem = diem; }
    public String chao(String ai) { return "Chao " + ai + " tu " + ten; }
    private int nhanDoi() { return diem * 2; }
    public static Lab tao() { return new Lab("tao-tinh", 1); }
}
</code></pre>
<p>Output (exactly as run):</p>
<div class="out">3 cach cung 1 Class? true
getName=Lab simple=Lab
--- getFields (chi public, ke ca ke thua) ---
public static final java.lang.String Lab.MON
--- getDeclaredFields (moi muc truy cap, chi lop nay) ---
public static final java.lang.String Lab.MON
private int Lab.diem
protected java.lang.String Lab.ten
--- getDeclaredConstructors ---
public Lab()
public Lab(java.lang.String,int)
--- getDeclaredMethods (sap xep theo ten cho on dinh) ---
public java.lang.String Lab.chao(java.lang.String)
private int Lab.nhanDoi()
public static Lab Lab.tao()
--- getMethods (public, KE CA Object) ---
[chao, equals, getClass, hashCode, notify, notifyAll, tao, toString, wait, wait, wait]
--- dung thu ---
Chao ban tu Cuong
static invoke(null) -&gt; tao-tinh
doc diem khi chua setAccessible: class XemLop cannot access a member of class Lab with modifiers "private"
NoSuchMethodException: Lab.khongCo()</div>
<p>Read three places carefully. (1) <code>getFields()</code> shows only <code>MON</code> — <code>diem</code> (private) and <code>ten</code> (protected) vanish. (2) <code>getMethods()</code> adds <code>equals</code>, <code>hashCode</code>, <code>wait</code>… because they are public members of <code>Object</code>, while <code>nhanDoi</code> (private) is absent. (3) Reading <code>diem</code> before unlocking throws <strong><code>IllegalAccessException</code></strong>: <code>getDeclaredField</code> <em>lets you see</em> a private field but <em>does not let you use it</em> — permission to use is the job of <code>setAccessible</code> (section 4).</p>
<div class="callout warn"><p><strong>Do not trust the order of the lines.</strong> In the demo, <code>getDeclaredMethods</code> and <code>getMethods</code> are <em>sorted by name</em> by our own code before printing (to keep the output stable between runs); <code>getDeclaredFields</code> and <code>getDeclaredConstructors</code> are printed in the order the JDK returned them — it looks like declaration order, but that is only what we <em>observed</em> on JDK 21.0.9. The Javadoc does not promise any order for <code>getDeclaredFields</code>/<code>getDeclaredMethods</code>; do not rely on it, and for a <code>record</code> use <code>getRecordComponents()</code> (section 8).</p></div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k"><code>Class</code> — the class file card</span><span class="lz-v">One object per class (per class loader). The starting point for everything: <code>getName()</code>, <code>getSuperclass()</code>, <code>isRecord()</code>…</span></div>
<div class="lz-layer"><span class="lz-k"><code>Field</code> — one field</span><span class="lz-v"><code>get(obj)</code>, <code>set(obj, v)</code>, <code>getInt</code>… Knows name, type and modifiers (<code>private</code>, <code>final</code>, <code>static</code>).</span></div>
<div class="lz-layer"><span class="lz-k"><code>Method</code> — one method</span><span class="lz-v"><code>invoke(obj, args…)</code>; for a static method pass <code>null</code> as the object. Knows parameter types, return type and declared exceptions.</span></div>
<div class="lz-layer"><span class="lz-k"><code>Constructor</code> — one constructor</span><span class="lz-v"><code>newInstance(args…)</code> — the way to create an object when all you have is a class name (Spring, Hibernate and Jackson do exactly this).</span></div>
</div>

<h3>3. The traps that ruin your first day with reflection</h3>
<p>File <code>09-bay.java</code> gathers five mistakes that beginners (and code reviews) meet constantly (a reminder from section 2: do not rely on the order <code>getDeclaredFields()</code>/<code>getDeclaredMethods()</code> return — the Javadoc promises none):</p>
<pre><code class="language-java">import java.lang.reflect.*;
import java.util.*;

class Bay {
    static class Cha { private String bi() { return "bi mat cua Cha"; } public static final int HANG = 1; }
    static class Con extends Cha { }
    public String chao(int n) { return "chao " + n; }
    public String them(List&lt;String&gt; ds) { return "ds=" + ds; }

    public static void main(String[] args) throws Exception {
        // 1. int.class khac Integer.class
        try { Bay.class.getMethod("chao", Integer.class); }
        catch (NoSuchMethodException e) { System.out.println("1. getMethod(Integer.class): NoSuchMethodException " + e.getMessage()); }
        System.out.println("1. getMethod(int.class): " + Bay.class.getMethod("chao", int.class).invoke(new Bay(), Integer.valueOf(5)));

        // 2. getDeclaredMethod chi thay lop NAY; phai tu leo len lop cha
        try { Con.class.getDeclaredMethod("bi"); }
        catch (NoSuchMethodException e) { System.out.println("2. Con.getDeclaredMethod(bi): NoSuchMethodException " + e.getMessage()); }
        Method bi = Con.class.getSuperclass().getDeclaredMethod("bi");
        bi.setAccessible(true);
        System.out.println("2. leo len lop cha: " + bi.invoke(new Con()));

        // 3. generics bi xoa: tham so la List, khong phai List&lt;String&gt;
        Method them = Bay.class.getMethod("them", List.class);
        System.out.println("3. getParameterTypes = " + Arrays.toString(them.getParameterTypes())
                + " ; getGenericParameterTypes = " + Arrays.toString(them.getGenericParameterTypes()));
        System.out.println("3. truyen List&lt;Integer&gt; van chay: " + them.invoke(new Bay(), List.of(1, 2)));

        // 4. truong static final: setAccessible cung khong cuu
        Field h = Cha.class.getField("HANG");
        h.setAccessible(true);
        try { h.setInt(null, 2); }
        catch (IllegalAccessException e) { System.out.println("4. " + e.getMessage()); }

        // 5. khong ton tai
        try { Class.forName("khong.co.lop.Nay"); }
        catch (ClassNotFoundException e) { System.out.println("5. ClassNotFoundException: " + e.getMessage()); }
    }
}</code></pre>
<div class="out">1. getMethod(Integer.class): NoSuchMethodException Bay.chao(java.lang.Integer)
1. getMethod(int.class): chao 5
2. Con.getDeclaredMethod(bi): NoSuchMethodException Bay$Con.bi()
2. leo len lop cha: bi mat cua Cha
3. getParameterTypes = [interface java.util.List] ; getGenericParameterTypes = [java.util.List&lt;java.lang.String&gt;]
3. truyen List&lt;Integer&gt; van chay: ds=[1, 2]
4. Can not set static final int field Bay$Cha.HANG to (int)2
5. ClassNotFoundException: khong.co.lop.Nay</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>getMethod("chao", Integer.class)</code> does not find <code>chao(int)</code>.</strong> In reflection, <code>int.class</code> and <code>Integer.class</code> are <strong>two different types</strong> (output line 1: <code>NoSuchMethodException</code>). But when <em>calling</em>, passing <code>Integer.valueOf(5)</code> for an <code>int</code> parameter works — reflection unboxes for you. Likewise <code>getDeclaredMethod</code> on a subclass <strong>cannot see</strong> a private method of its superclass (line 2): call <code>getSuperclass()</code> and search again. And <code>getParameterTypes()</code> gives <code>List</code>, while <code>List&lt;String&gt;</code> exists only in <code>getGenericParameterTypes()</code> — passing a <code>List&lt;Integer&gt;</code> still runs (line 3), because generics are erased at run time (lesson 4.1).</p></div>
<p>The fifth error deserves its own paragraph: <strong>if the target method throws, you cannot catch that exception directly</strong>. File <code>04-ben-trong-invoke.java</code> calls a method that always throws <code>IllegalStateException</code>:</p>
<pre><code class="language-java">import java.lang.reflect.*;
import java.util.*;

class BenTrongInvoke {
    public static class Svc {
        public void hong() { throw new IllegalStateException("loi that su cua ham hong()"); }
    }

    public static void main(String[] args) throws Exception {
        Class&lt;?&gt; c = Svc.class;
        // (1) Moi lan hoi Method/Field, JDK tra ve BAN SAO
        Method m1 = c.getMethod("hong"), m2 = c.getMethod("hong");
        System.out.println("getMethod 2 lan: cung doi tuong? " + (m1 == m2) + ", equals? " + m1.equals(m2));
        System.out.println("getDeclaredMethods 2 lan: cung mang? " + (c.getDeclaredMethods() == c.getDeclaredMethods()));

        // (2) Ham bi goi nem exception -&gt; InvocationTargetException boc ngoai
        try {
            m1.invoke(new Svc());
        } catch (InvocationTargetException e) {
            System.out.println("bat: " + e);
            System.out.println("getCause: " + e.getCause());
            System.out.println("--- stack trace cua nguyen nhan (cat bot) ---");
            StackTraceElement[] st = e.getCause().getStackTrace();
            for (int i = 0; i &lt; Math.min(st.length, 6); i++) System.out.println("  at " + st[i]);
        }
        // (3) Sai doi so
        try { m1.invoke("khong phai Svc"); }
        catch (Exception e) { System.out.println(e.getClass().getSimpleName() + ": " + e.getMessage()); }
        try { c.getMethod("hong").invoke(new Svc(), 1, 2); }
        catch (Exception e) { System.out.println(e.getClass().getSimpleName() + ": " + e.getMessage()); }
    }
}</code></pre>
<div class="out">getMethod 2 lan: cung doi tuong? false, equals? true
getDeclaredMethods 2 lan: cung mang? false
bat: java.lang.reflect.InvocationTargetException
getCause: java.lang.IllegalStateException: loi that su cua ham hong()
--- stack trace cua nguyen nhan (cat bot) ---
  at BenTrongInvoke$Svc.hong(04-ben-trong-invoke.java:6)
  at java.base/jdk.internal.reflect.DirectMethodHandleAccessor.invoke(DirectMethodHandleAccessor.java:103)
  at java.base/java.lang.reflect.Method.invoke(Method.java:580)
  at BenTrongInvoke.main(04-ben-trong-invoke.java:18)
  at java.base/jdk.internal.reflect.DirectMethodHandleAccessor.invoke(DirectMethodHandleAccessor.java:103)
  at java.base/java.lang.reflect.Method.invoke(Method.java:580)
IllegalArgumentException: object is not an instance of declaring class
IllegalArgumentException: wrong number of arguments: 2 expected: 0</div>
<p><code>Method.invoke</code> always wraps the target's exception in <strong><code>InvocationTargetException</code></strong>; the real error is in <code>getCause()</code>. Every framework has this "unwrap" step, and the <a href="/courses/spring-boot/learn?lessonSlug=sb-3-5-proxy-aop">transaction proxy in Spring Boot 3.5</a> does too. A wrong argument count or wrong object gives <code>IllegalArgumentException</code> (last two lines).</p>

<h3>4. setAccessible, InaccessibleObjectException and modules</h3>
<p><code>private</code> is only a <strong>checking convention</strong>: the compiler refuses, and at run time <code>Field.get</code> refuses. <code>setAccessible(true)</code> tells the JVM "I know, let me through". On your own classes it always succeeds — but on JDK classes <strong>from Java 16 it does not</strong>. Run <code>02-set-accessible.java</code>:</p>
<pre><code class="language-java">import java.lang.reflect.*;
import java.util.*;

class SetAccessible {
    public static void main(String[] args) throws Exception {
        // 1) Lop cua ban (module khong ten): private van mo duoc
        Field diem = The.class.getDeclaredField("diem");
        The the = new The();
        diem.setAccessible(true);
        diem.setInt(the, 10);
        System.out.println("lop cua ban: diem = " + diem.getInt(the));

        // 2) Lop cua JDK: ArrayList.elementData (private) trong module java.base
        List&lt;String&gt; ds = new ArrayList&lt;&gt;(List.of("a", "b", "c"));
        Field ed = ArrayList.class.getDeclaredField("elementData");
        Module base = ArrayList.class.getModule();
        Module toi = SetAccessible.class.getModule();
        System.out.println("ArrayList thuoc module: " + base.getName() + ", toi thuoc: " + toi
                + " (ten=" + toi.getName() + ", named=" + toi.isNamed() + ")");
        System.out.println("java.base mo 'java.util' cho toi (open)?     " + base.isOpen("java.util", toi));
        System.out.println("java.base xuat 'java.util' cho toi (export)? " + base.isExported("java.util", toi));
        System.out.println("canAccess elementData truoc khi mo? " + ed.canAccess(ds));
        System.out.println("trySetAccessible: " + ed.trySetAccessible());
        try {
            ed.setAccessible(true);
        } catch (InaccessibleObjectException e) {
            System.out.println(e.getClass().getName());
            System.out.println(e.getMessage());
        }
        // 3) Lop cua JDK nhung THANH VIEN public thi khong can mo
        System.out.println("public method van goi duoc: " + ArrayList.class.getMethod("size").invoke(ds));
        // 4) Neu da --add-opens thi mo duoc
        if (ed.trySetAccessible()) {
            Object[] arr = (Object[]) ed.get(ds);
            System.out.println("da mo duoc! elementData.length = " + arr.length + ", phan tu dau = " + arr[0]);
        }
    }
}

class The { private int diem = 1; }</code></pre>
<div class="out">lop cua ban: diem = 10
ArrayList thuoc module: java.base, toi thuoc: unnamed module @4a22f9e2 (ten=null, named=false)
java.base mo 'java.util' cho toi (open)?     false
java.base xuat 'java.util' cho toi (export)? true
canAccess elementData truoc khi mo? false
trySetAccessible: false
java.lang.reflect.InaccessibleObjectException
Unable to make field transient java.lang.Object[] java.util.ArrayList.elementData accessible: module java.base does not "opens java.util" to unnamed module @4a22f9e2
public method van goi duoc: 3</div>
<p>Two opposite results in one program: <code>The.diem</code> (your class, in the <strong>unnamed module</strong> — where every class on the classpath is gathered) opens fine; <code>ArrayList.elementData</code> does <strong>not</strong>: <em>"module java.base does not "opens java.util" to unnamed module"</em>. Four terms to tell apart:</p>
<div class="kv-grid">
<div class="kv"><span class="k"><code>exports p</code></span><span class="v">Public classes and public members of package <code>p</code> are usable from other modules — at compile time and run time. Does not allow touching private members.</span></div>
<div class="kv"><span class="k"><code>opens p</code></span><span class="v">Allows <strong>deep reflection</strong>: <code>setAccessible(true)</code> into private/protected members of package <code>p</code> at run time.</span></div>
<div class="kv"><span class="k"><code>--add-opens m/p=X</code></span><span class="v">A command-line flag that opens package <code>p</code> of module <code>m</code> to <code>X</code> — a "temporary door" without editing the module (<code>X</code> = a module name or <code>ALL-UNNAMED</code>).</span></div>
<div class="kv"><span class="k"><code>--add-exports</code>, <code>--add-reads</code></span><span class="v">Export one more package / let this module "read" another. Unlike <code>opens</code> they do <strong>not</strong> permit reflection into private members.</span></div>
</div>
<p>Run the same program with the door-opening flag:</p>
<pre><code class="language-bash">java --add-opens java.base/java.util=ALL-UNNAMED 02-set-accessible.java</code></pre>
<div class="out">lop cua ban: diem = 10
ArrayList thuoc module: java.base, toi thuoc: unnamed module @3e92efc3 (ten=null, named=false)
java.base mo 'java.util' cho toi (open)?     true
java.base xuat 'java.util' cho toi (export)? true
canAccess elementData truoc khi mo? false
trySetAccessible: true
public method van goi duoc: 3
da mo duoc! elementData.length = 3, phan tu dau = a</div>
<p>This time <code>trySetAccessible</code> returns <code>true</code> and <code>elementData</code> can be read. Note that the line <code>open … ? true</code> differs from the previous run; the <code>@…</code> after <code>unnamed module</code> is an object hash and <strong>changes on every run</strong>. Also note that a <strong>public</strong> method such as <code>size()</code> works without opening anything — package <code>java.util</code> is <em>exported</em>, only not <em>opened</em>.</p>

<h4>Your own modules: the same rules</h4>
<p>The rule is not specific to the JDK. Folder <code>mod/</code> holds two modules: <code>app.model</code> (class <code>Student</code> with a <code>private String name</code> field, a <code>module-info</code> with only <code>exports model;</code>) and <code>app.main</code> (uses reflection to read <code>name</code>, then also tries <code>MethodHandles.privateLookupIn</code> to read the same field).</p>
<p>Three source files and four commands (put them in an empty folder with the layout <code>src-model/module-info.java</code>, <code>src-model/model/Student.java</code>, <code>src-main/module-info.java</code>, <code>src-main/main/Main.java</code>):</p>
<pre><code class="language-java">package model;

public class Student {
    private String name = "Cuong";
    public String hello() { return "hello " + name; }
}</code></pre>
<pre><code class="language-java">module app.model {
    exports model;          // KHONG co "opens model"
}</code></pre>
<pre><code class="language-java">package main;

import java.lang.reflect.*;

public class Main {
    public static void main(String[] args) throws Exception {
        Class&lt;?&gt; c = Class.forName("model.Student");
        Object s = c.getDeclaredConstructor().newInstance();
        Module m = c.getModule();
        System.out.println("Student thuoc module " + m.getName() + "; open 'model' cho " + Main.class.getModule().getName() + "? "
                + m.isOpen("model", Main.class.getModule()) + "; exported? " + m.isExported("model", Main.class.getModule()));
        System.out.println("public hello(): " + c.getMethod("hello").invoke(s));
        Field f = c.getDeclaredField("name");
        try {
            f.setAccessible(true);
            System.out.println("doc private name = " + f.get(s));
        } catch (InaccessibleObjectException e) {
            System.out.println(e.getMessage());
        }
        try {
            var pl = java.lang.invoke.MethodHandles.privateLookupIn(c, java.lang.invoke.MethodHandles.lookup());
            System.out.println("privateLookupIn OK: " + pl.findGetter(c, "name", String.class).invoke(s));
        } catch (IllegalAccessException e) {
            System.out.println("privateLookupIn: IllegalAccessException: " + e.getMessage());
        } catch (Throwable t) {
            System.out.println("privateLookupIn: " + t);
        }
    }
}</code></pre>
<pre><code class="language-bash">mkdir -p out/app.model out/app.main
javac -d out/app.model src-model/module-info.java src-model/model/Student.java
javac -p out -d out/app.main src-main/module-info.java src-main/main/Main.java
java -p out -m app.main/main.Main
java --add-opens app.model/model=app.main -p out -m app.main/main.Main</code></pre>
<div class="out">$ java -p out -m app.main/main.Main   (app.model chi exports)
Student thuoc module app.model; open 'model' cho app.main? false; exported? true
public hello(): hello Cuong
Unable to make field private java.lang.String model.Student.name accessible: module app.model does not "opens model" to module app.main
privateLookupIn: IllegalAccessException: module app.model does not open model to module app.main

$ java --add-opens app.model/model=app.main -p out -m app.main/main.Main
Student thuoc module app.model; open 'model' cho app.main? true; exported? true
public hello(): hello Cuong
doc private name = Cuong
privateLookupIn OK: Cuong

module app.model {
    exports model;
    opens model;
}
$ java -p out -m app.main/main.Main   (app.model co opens model)
Student thuoc module app.model; open 'model' cho app.main? true; exported? true
public hello(): hello Cuong
doc private name = Cuong
privateLookupIn OK: Cuong</div>
<p>Three runs of the same <code>Main</code>: only <code>exports</code> ⇒ blocked; add <code>--add-opens app.model/model=app.main</code> ⇒ allowed; edit <code>module-info</code> to add <code>opens model;</code> ⇒ allowed with no flag. The "proper" way for your own library is a <em>deliberate</em> <code>opens</code> (possibly <code>opens model to app.main</code> — open to exactly one module).</p>
<div class="callout warn"><p><strong>What about <code>Lookup</code>/<code>privateLookupIn</code>?</strong> The two <code>privateLookupIn</code> lines in the output above answer it: when <code>app.model</code> only <code>exports</code>, <code>privateLookupIn(Student.class, lookup())</code> throws <strong><code>IllegalAccessException: module app.model does not open model to module app.main</code></strong>; with <code>--add-opens</code> or <code>opens model;</code> it succeeds and reads <code>name</code>. So a <code>MethodHandle</code> is <em>not</em> a way around the module rules — it obeys the same <code>opens</code> rule as <code>setAccessible</code>. Scope of the evidence: run on JDK 21.0.9 with a self-built named module; in section 6, <code>privateLookupIn(Kin.class, …)</code> works only because every class there sits in the unnamed module (classpath), where every package is open.</p></div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Java 8 and earlier — no modules</div><div class="lz-nsub">Every <code>private</code> can be opened with <code>setAccessible(true)</code>, even in the JDK. Many libraries got used to reading JDK internals (and you took PRO192 on JDK 8, so you have not met this error yet).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">JDK 9 — system modules (JEP 261)</div><div class="lz-nsub">The JDK is split into modules; <code>--illegal-access=permit</code> is the default: "illegal" access still works but <strong>prints a warning</strong> the first time.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">JDK 16 — strong encapsulation by default (JEP 396)</div><div class="lz-nsub">The default switches to <strong>deny</strong>; to open you must declare <code>--add-opens</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">JDK 17 — the relaxing flag is removed (JEP 403)</div><div class="lz-nsub">The <code>--illegal-access</code> flag is gone; only per-package <code>--add-opens</code>/<code>--add-exports</code> remain.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "worked on JDK 8, breaks on JDK 17".</strong> The project upgrades the JDK, the app starts, then throws <code>InaccessibleObjectException</code> from an old library trying to <code>setAccessible</code> on a <code>java.base</code> class. Do not look for <code>--illegal-access</code> (removed in JDK 17). Fix in this order: (1) upgrade the library; (2) if you cannot yet, add <code>--add-opens</code> for <em>exactly the package named in the error message</em> and write down why; (3) never open all of <code>java.base</code> carelessly.</p></div>
<p>A famous hack shows that "not everything is closed": getting <code>sun.misc.Unsafe</code> through reflection. File <code>10-dung-unsafe.java</code> does it and still runs on JDK 21, because module <code>jdk.unsupported</code> deliberately opens package <code>sun.misc</code> so old libraries do not die suddenly. The tool <code>jdeps --jdk-internals</code> scans compiled classes to <em>warn you ahead of time</em>:</p>
<div class="out">build2 -&gt; jdk.unsupported
   DungUnsafe                                         -&gt; sun.misc.Unsafe                                    JDK internal API (jdk.unsupported)
…
JDK Internal API                         Suggested Replacement
----------------                         ---------------------
sun.misc.Unsafe                          See https://openjdk.org/jeps/260</div>
<p>The last line points to JEP 260. Later, JDK 24 adds a warning when the memory-access methods of <code>sun.misc.Unsafe</code> are used (JEP 498) — a clear signal not to build anything new on it.</p>

<h3>5. The cost of reflection: measure, do not guess</h3>
<p>"Reflection is slow" is half true. It is made of <strong>four different costs</strong>, each with its own cure:</p>
<table>
<thead><tr><th>Cost</th><th>When it happens</th><th>How to reduce</th></tr></thead>
<tbody>
<tr><td><strong>Lookup</strong> (<code>getDeclaredMethod</code>, <code>forName</code>)</td><td>Every time you turn a name into a <code>Method</code></td><td>Look up <strong>once</strong> at start-up, keep it in a variable/<code>Map</code></td></tr>
<tr><td><strong>Access check</strong></td><td>Every <code>invoke</code> (unless <code>setAccessible</code> was done)</td><td>Call <code>setAccessible(true)</code> once at creation</td></tr>
<tr><td><strong>Packing arguments</strong> (boxing + an <code>Object[]</code> array)</td><td>Every <code>invoke(obj, args…)</code></td><td><code>MethodHandle</code> with <code>invokeExact</code> (no boxing)</td></tr>
<tr><td><strong>The JIT cannot "see through"</strong></td><td>The JIT compiler does not know which method is the target, so it is hard to inline it</td><td>A <code>MethodHandle</code> kept in a <code>static final</code> ⇒ the JIT treats it as a constant</td></tr>
</tbody>
</table>
<p>File <code>03-chi-phi.java</code> measures five ways to call the same tiny method <code>int tang(int x)</code> (20 million calls each, warmed up, best of 5 rounds; only "look up every time" uses 1 million because it is slower). Three runs in a row:</p>
<pre><code class="language-java">import java.lang.invoke.*;
import java.lang.reflect.Method;

class ChiPhi {
    static class Diem { int v = 3; int tang(int x) { return x + v; } }

    static final Diem D = new Diem();
    static final Method M_FINAL;
    static final MethodHandle MH_FINAL;
    static Method m_thuong;
    static MethodHandle mh_thuong;
    static {
        try {
            M_FINAL = Diem.class.getDeclaredMethod("tang", int.class);
            MH_FINAL = MethodHandles.lookup().findVirtual(Diem.class, "tang", MethodType.methodType(int.class, int.class));
            m_thuong = M_FINAL; mh_thuong = MH_FINAL;
        } catch (Exception e) { throw new ExceptionInInitializerError(e); }
    }

    static final int N = 20_000_000;
    static long sink;

    static long truc_tiep() { long s = 0; for (int i = 0; i &lt; N; i++) s += D.tang(i); return s; }
    static long method_cache() throws Throwable { long s = 0; for (int i = 0; i &lt; N; i++) s += (int) M_FINAL.invoke(D, i); return s; }
    static long method_thuong() throws Throwable { long s = 0; for (int i = 0; i &lt; N; i++) s += (int) m_thuong.invoke(D, i); return s; }
    static long mh_final() throws Throwable { long s = 0; for (int i = 0; i &lt; N; i++) s += (int) MH_FINAL.invokeExact(D, i); return s; }
    static long mh_thuong_() throws Throwable { long s = 0; for (int i = 0; i &lt; N; i++) s += (int) mh_thuong.invokeExact(D, i); return s; }
    static long tra_moi_lan() throws Throwable { long s = 0; for (int i = 0; i &lt; N / 20; i++) s += (int) Diem.class.getDeclaredMethod("tang", int.class).invoke(D, i); return s; }

    interface Th { long chay() throws Throwable; }
    static void do_(String ten, int chia, Th t) throws Throwable {
        for (int i = 0; i &lt; 3; i++) sink += t.chay();            // khoi dong (warm-up)
        long best = Long.MAX_VALUE;
        for (int i = 0; i &lt; 5; i++) { long t0 = System.nanoTime(); sink += t.chay(); best = Math.min(best, System.nanoTime() - t0); }
        System.out.printf("%-34s %6.2f ns/lan goi%n", ten, best / (double) (N / chia));
    }

    public static void main(String[] a) throws Throwable {
        do_("goi truc tiep D.tang(i)", 1, ChiPhi::truc_tiep);
        do_("Method.invoke (static final, cache)", 1, ChiPhi::method_cache);
        do_("Method.invoke (bien thuong, cache)", 1, ChiPhi::method_thuong);
        do_("MethodHandle.invokeExact (static final)", 1, ChiPhi::mh_final);
        do_("MethodHandle.invokeExact (bien thuong)", 1, ChiPhi::mh_thuong_);
        do_("getDeclaredMethod roi invoke, MOI LAN", 20, ChiPhi::tra_moi_lan);
        System.out.println("(sink=" + (sink != 0) + ")");
    }
}</code></pre>
<div class="out">--- lan 1
goi truc tiep D.tang(i)              0.64 ns/lan goi
Method.invoke (static final, cache)   3.51 ns/lan goi
Method.invoke (bien thuong, cache)   7.43 ns/lan goi
MethodHandle.invokeExact (static final)   0.64 ns/lan goi
MethodHandle.invokeExact (bien thuong)   2.64 ns/lan goi
getDeclaredMethod roi invoke, MOI LAN  31.47 ns/lan goi
(sink=true)
--- lan 2
goi truc tiep D.tang(i)              0.66 ns/lan goi
Method.invoke (static final, cache)   3.52 ns/lan goi
Method.invoke (bien thuong, cache)   7.32 ns/lan goi
MethodHandle.invokeExact (static final)   0.66 ns/lan goi
MethodHandle.invokeExact (bien thuong)   2.65 ns/lan goi
getDeclaredMethod roi invoke, MOI LAN  31.18 ns/lan goi
(sink=true)
--- lan 3
goi truc tiep D.tang(i)              0.66 ns/lan goi
Method.invoke (static final, cache)   3.62 ns/lan goi
Method.invoke (bien thuong, cache)   7.31 ns/lan goi
MethodHandle.invokeExact (static final)   0.66 ns/lan goi
MethodHandle.invokeExact (bien thuong)   2.71 ns/lan goi
getDeclaredMethod roi invoke, MOI LAN  31.78 ns/lan goi
(sink=true)</div>
<p>Read the <em>order</em> (the exact numbers belong to the author's machine; the three runs are very close): direct ≈ 0.6 ns; a <code>MethodHandle</code> in a <code>static final</code> is <strong>equal to a direct call</strong> <em>in this miniature benchmark</em> (a tiny target; the JIT probably inlined it — we did not verify that with a tool); a <code>MethodHandle</code> in an ordinary variable ≈ 2.7 ns; a cached <code>Method.invoke</code> ≈ 3.5 ns in a <code>static final</code> and ≈ 7.3 ns in an ordinary variable; and <strong>looking the <code>Method</code> up every time ≈ 31 ns</strong> — the most expensive item, and the one you can avoid yourself.</p>
<div class="callout warn"><p><strong>Read the numbers correctly.</strong> This is a hand-written loop (warmed up, but not JMH — the standard OpenJDK benchmark harness, not run here): the target is tiny so the differences are exaggerated, and results change with JDK/CPU. The valuable conclusion is the <em>order</em> and the <em>cure</em>, not "N times faster". For a web request that takes milliseconds, a few nanoseconds of <code>Method.invoke</code> is not the bottleneck; <strong>repeated lookup</strong> inside a hot loop might be.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — calling <code>getDeclaredMethod</code> in every request.</strong> It does <em>not</em> cache for you: <code>c.getMethod("x") == c.getMethod("x")</code> is <code>false</code> and <code>c.getDeclaredMethods() == c.getDeclaredMethods()</code> is also <code>false</code> (see the section 3 output: the JDK <strong>returns a copy every time</strong>; the internal mechanism was not checked here — the source of <code>Method.java</code> is not in the lesson's source bundle — we only observed the behaviour: <code>==</code> is <code>false</code>, <code>equals</code> is <code>true</code>). Keep the <code>Method</code> in a <code>Map&lt;Class&lt;?&gt;, Method&gt;</code> (thread-safe — <code>ConcurrentHashMap</code>) or in a <code>static final</code>.</p></div>
<h4>JDK 18 changed how Method.invoke works (JEP 416)</h4>
<p>Before Java 18, the first calls of a <code>Method</code> went through native code (C++ inside the JVM) and after a few calls the JVM generated a dedicated bytecode class to call faster ("inflation"). <strong>JEP 416</strong> (JDK 18) rewrote core reflection <strong>on top of method handles</strong>: <code>Method.invoke</code> now delegates to an internal <code>MethodHandle</code>. The evidence is right in a JDK 21 stack trace (run <code>04-ben-trong-invoke.java</code>; in section 3 we already saw this same stack trace):</p>
<pre><code class="language-text">  at BenTrongInvoke$Svc.hong(04-ben-trong-invoke.java:6)
  at java.base/jdk.internal.reflect.DirectMethodHandleAccessor.invoke(DirectMethodHandleAccessor.java:103)
  at java.base/java.lang.reflect.Method.invoke(Method.java:580)
  at BenTrongInvoke.main(04-ben-trong-invoke.java:18)</code></pre>
<p>The <code>DirectMethodHandleAccessor</code> frame sits between <code>Method.invoke</code> and your function. With the <strong>internal</strong> property <code>-Djdk.reflect.useNativeAccessorOnly=true</code> (present in JDK 21; an implementation detail, <em>not</em> a stable API — do not use it in products) the JDK goes back to the native path and the frame becomes <code>NativeAccessor.invoke0(Native Method)</code>:</p>
<div class="out">--- stack trace cua nguyen nhan (cat bot) ---
  at BenTrongInvoke$Svc.hong(04-ben-trong-invoke.java:6)
  at java.base/jdk.internal.reflect.DirectMethodHandleAccessor$NativeAccessor.invoke0(Native Method)
  at java.base/jdk.internal.reflect.DirectMethodHandleAccessor$NativeAccessor.invoke(DirectMethodHandleAccessor.java:225)
  at java.base/java.lang.reflect.Method.invoke(Method.java:580)
  at BenTrongInvoke.main(04-ben-trong-invoke.java:18)
  at java.base/jdk.internal.reflect.DirectMethodHandleAccessor$NativeAccessor.invoke0(Native Method)</div>
<p>(The last two lines of each stack trace are the <code>java</code> single-file launcher itself calling <code>main</code> reflectively.) The practical meaning: <strong>reflection and method handles are now the same machine</strong>, so every JIT improvement for method handles also helps <code>Method.invoke</code>.</p>
<div class="callout ok"><p><strong>Compared with Node.js:</strong> V8 also has "fast path / slow path": calling <code>obj[dynamicName]()</code> with a changing name is always harder to optimise than a fixed <code>obj.fn()</code>, because the engine cannot guess the target. The principle is the same: <strong>the more fixed the call target, the more the machine can optimise</strong> — in Java that is why a <code>static final MethodHandle</code> can be as fast as a direct call (in the miniature benchmark of section 5, with a tiny target).</p></div>

<h3>6. MethodHandle: a "direct line" whose access was checked when it was connected</h3>
<p>Analogy: <code>Method.invoke</code> is like <strong>phoning the switchboard and reading out an extension number every time</strong>; the operator checks your right to call and connects you. A <code>MethodHandle</code> is like <strong>an internal line that is already connected</strong>: access is checked <em>once</em> at connection (through a <code>Lookup</code> object — an "access card" that records which class you came from), then you just pick up the phone. A <code>MethodHandle</code> is described by a <strong><code>MethodType</code></strong> (the function's shape: parameters + return type), and it takes <em>the receiver as its first parameter</em>. Run <code>05-methodhandle.java</code>:</p>
<pre><code class="language-java">import java.lang.invoke.*;
import java.util.*;

class MhDemo {
    static class Lab {
        private int diem = 8;
        String ten;
        Lab(String ten) { this.ten = ten; }
        String chao(String ai) { return "Chao " + ai + " tu " + ten; }
        static int cong(int a, int b) { return a + b; }
        private String bimat() { return "bi mat cua " + ten; }
    }

    public static void main(String[] args) throws Throwable {
        MethodHandles.Lookup lk = MethodHandles.lookup();   // "the" cua lop MhDemo: quyen truy cap duoc chot LUC TAO

        MethodType mtChao = MethodType.methodType(String.class, String.class);
        System.out.println("MethodType: " + mtChao);

        MethodHandle chao = lk.findVirtual(Lab.class, "chao", mtChao);
        MethodHandle cong = lk.findStatic(Lab.class, "cong", MethodType.methodType(int.class, int.class, int.class));
        MethodHandle ctor = lk.findConstructor(Lab.class, MethodType.methodType(void.class, String.class));
        System.out.println("chao.type() = " + chao.type());   // receiver thanh tham so dau
        System.out.println("cong.type() = " + cong.type());
        System.out.println("ctor.type() = " + ctor.type());

        Lab lab = (Lab) ctor.invokeExact("Cuong");
        String s = (String) chao.invokeExact(lab, "ban");
        int t = (int) cong.invokeExact(3, 4);
        System.out.println(s + " | cong = " + t);

        // invokeExact kiem tra KIEU CHINH XAC tai noi goi
        try {
            Object o = chao.invokeExact(lab, "ban");   // tra ve Object chu khong phai String
        } catch (WrongMethodTypeException e) { System.out.println("invokeExact sai kieu: " + e.getMessage()); }
        Object o2 = chao.invoke(lab, "ban");           // invoke tu thich nghi (asType)
        System.out.println("invoke() thich nghi duoc: " + o2);

        // ghep: bindTo, insertArguments
        MethodHandle chaoLab = chao.bindTo(lab);                       // (String)String
        MethodHandle cong10 = MethodHandles.insertArguments(cong, 0, 10); // (int)int
        System.out.println("chaoLab.type() = " + chaoLab.type() + " -&gt; " + (String) chaoLab.invokeExact("Lan"));
        System.out.println("cong10.type()  = " + cong10.type() + " -&gt; " + (int) cong10.invokeExact(5));

        // private trong lop long nhau (cung "nest") -&gt; Lookup cua MhDemo thay duoc (JEP 181)
        MethodHandle bimat0 = lk.findVirtual(Lab.class, "bimat", MethodType.methodType(String.class));
        System.out.println("private trong lop long nhau, lookup thuong: " + (String) bimat0.invokeExact(lab));
        // private o lop TOP-LEVEL khac -&gt; Lookup thuong KHONG thay
        Kin kin = new Kin();
        try { lk.findVirtual(Kin.class, "riengTu", MethodType.methodType(String.class)); }
        catch (IllegalAccessException e) { System.out.println("findVirtual private lop khac: " + e.getMessage()); }
        MethodHandles.Lookup pl = MethodHandles.privateLookupIn(Kin.class, lk);
        MethodHandle rieng = pl.findVirtual(Kin.class, "riengTu", MethodType.methodType(String.class));
        System.out.println("privateLookupIn: " + (String) rieng.invokeExact(kin));
        pl = MethodHandles.privateLookupIn(Lab.class, lk);
        MethodHandle getDiem = pl.findGetter(Lab.class, "diem", int.class);
        MethodHandle setDiem = pl.findSetter(Lab.class, "diem", int.class);
        setDiem.invokeExact(lab, 10);
        System.out.println("findGetter/findSetter diem = " + (int) getDiem.invokeExact(lab));
    }
}

class Kin { private String riengTu() { return "toi la Kin.riengTu"; } }</code></pre>
<div class="out">MethodType: (String)String
chao.type() = (Lab,String)String
cong.type() = (int,int)int
ctor.type() = (String)Lab
Chao ban tu Cuong | cong = 7
invokeExact sai kieu: handle's method type (Lab,String)String but found (Lab,String)Object
invoke() thich nghi duoc: Chao ban tu Cuong
chaoLab.type() = (String)String -&gt; Chao Lan tu Cuong
cong10.type()  = (int)int -&gt; 15
private trong lop long nhau, lookup thuong: bi mat cua Cuong
findVirtual private lop khac: no such method: Kin.riengTu()String/invokeVirtual
privateLookupIn: toi la Kin.riengTu
findGetter/findSetter diem = 10</div>
<p>Points to remember, each matching an output line:</p>
<ul>
<li><code>chao.type() = (Lab,String)String</code>: an instance method is lifted into a "static-like function" with the object as first parameter. <code>findConstructor</code> gives type <code>(String)Lab</code>; <code>findStatic</code> is for static methods.</li>
<li><strong><code>invokeExact</code></strong> demands a type that matches <em>exactly</em> at the call site — including the return type. Writing <code>Object o = chao.invokeExact(…)</code> instead of casting <code>(String)</code> gives <code>WrongMethodTypeException</code> (the "invokeExact sai kieu" line). <strong><code>invoke</code></strong> adapts types (<code>asType</code>: boxing/unboxing, casts), so it is more forgiving and a little slower.</li>
<li><code>bindTo(lab)</code> pre-attaches the receiver; <code>insertArguments(cong, 0, 10)</code> pre-fills the first argument — "currying"-style pieces (fixing some parameters) that turn a handle into a new handle with a shorter type.</li>
<li><strong>Access:</strong> <code>Lab</code> is a nested class inside <code>MhDemo</code>, so they share a "nest" (since Java 11, JEP 181) — <code>MhDemo</code>'s <code>lookup()</code> sees <code>Lab</code>'s private members. For <code>Kin</code>, a separate top-level class, <code>findVirtual</code> is refused; only <code>MethodHandles.privateLookupIn</code> opens it, and it obeys <strong>the same module rules</strong> as <code>setAccessible</code> — proved by the output at the end of section 4 (module <code>mod/</code>: with only <code>exports</code> you get <code>IllegalAccessException</code>).</li>
</ul>
<p><code>MethodHandle.invokeExact</code> is a <strong>signature polymorphic</strong> method: <code>javac</code> emits the call with <em>the exact types at the call site</em> instead of packing the arguments into an <code>Object[]</code>. Look with <code>javap</code> (file <code>05b-javap-invokeexact.java</code>, compile with <code>javac -d build</code> then <code>javap -c -p -cp build Goi</code>):</p>
<div class="out">  static int goi(java.lang.invoke.MethodHandle) throws java.lang.Throwable;
    Code:
       0: aload_0
       1: iconst_3
       2: iconst_4
       3: invokevirtual #7                  // Method java/lang/invoke/MethodHandle.invokeExact:(II)I
       6: ireturn

  static java.lang.Object goi2(java.lang.invoke.MethodHandle) throws java.lang.Throwable;
    Code:
       0: aload_0
       1: iconst_3
       2: iconst_4
       3: invokevirtual #13                 // Method java/lang/invoke/MethodHandle.invoke:(II)Ljava/lang/Object;
       6: areturn
</div>
<p>This is impossible with <code>Method.invoke(Object, Object...)</code>: the bytecode says <code>invokeExact:(II)I</code> — takes two <code>int</code>, returns <code>int</code>, <strong>no boxing</strong>, no array. For plain <code>invoke</code>, <code>javac</code> also records its own descriptor (<code>(II)Ljava/lang/Object;</code>), so the JIT can optimise similarly when the handle is a constant. Lambdas and string concatenation with <code>+</code> in Java 9+ are also built on method handles through the <code>invokedynamic</code> instruction (you saw <code>makeConcatWithConstants</code> in lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-1-bytecode-javap">1.1</a>).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Create (once)</span><span class="lz-t"><code>Lookup</code> + <code>MethodType</code></span><span class="lz-d"><code>lk.findVirtual(Lab.class, "chao", mt)</code> — access and type are checked <strong>here</strong>; a wrong request fails early.</span></div>
<div class="lz-step"><span class="lz-k">Keep</span><span class="lz-t"><code>static final MethodHandle</code></span><span class="lz-d">The JIT treats it as a constant ⇒ it can inline the whole target into the call site.</span></div>
<div class="lz-step"><span class="lz-k">Call (many times)</span><span class="lz-t"><code>invokeExact(lab, "ban")</code></span><span class="lz-d">No access re-check, no boxing, exact types.</span></div>
</div>

<h4>Applying it to CTCache: a command table</h4>
<p>The course's running project is <strong>CTCache</strong> — a key-value cache server in plain Java (the chapter 4 project milestone attaches commands with annotations in lab 4.4). This is its "machinery" part: scan every method named <code>cmdXxx</code> reflectively, turn each into a <code>MethodHandle</code> already bound to the object, put it in a <code>TreeMap</code> keyed by command name — then every command line from a client costs one table lookup plus one call. Run <code>08-ctcache-lenh.java</code>:</p>
<pre><code class="language-java">import java.lang.invoke.*;
import java.lang.reflect.Method;
import java.util.*;

// Mini bang lenh cho CTCache: quet cac ham "cmdXxx" bang reflection, doi thanh MethodHandle da gan doi tuong
class CtCacheLenh {
    static class Lenh {
        private final Map&lt;String, String&gt; kho = new HashMap&lt;&gt;();
        public String cmdSet(String k, String v) { kho.put(k, v); return "OK"; }
        public String cmdGet(String k) { String v = kho.get(k); return v == null ? "(nil)" : v; }
        public String cmdDel(String k) { return kho.remove(k) == null ? "0" : "1"; }
        public String cmdSize() { return String.valueOf(kho.size()); }
        public void khongPhaiLenh() {}
    }

    public static void main(String[] args) throws Throwable {
        Lenh obj = new Lenh();
        MethodHandles.Lookup lk = MethodHandles.lookup();
        Map&lt;String, MethodHandle&gt; bang = new TreeMap&lt;&gt;();
        for (Method m : Lenh.class.getDeclaredMethods()) {
            if (!m.getName().startsWith("cmd")) continue;
            String ten = m.getName().substring(3).toUpperCase();
            bang.put(ten, lk.unreflect(m).bindTo(obj));        // Method -&gt; MethodHandle, doi tuong da gan san
        }
        System.out.println("da dang ky: " + bang.keySet());
        for (var e : bang.entrySet()) System.out.println("  " + e.getKey() + " -&gt; " + e.getValue().type());

        for (String dong : List.of("SET ten Cuong", "GET ten", "SIZE", "DEL ten", "GET ten", "BAY x", "GET")) {
            String[] p = dong.split(" ");
            MethodHandle mh = bang.get(p[0]);
            if (mh == null) { System.out.println(dong + " -&gt; ERR lenh la"); continue; }
            try {
                Object kq = mh.invokeWithArguments((Object[]) Arrays.copyOfRange(p, 1, p.length));   // so doi so dong dong
                System.out.println(dong + " -&gt; " + kq);
            } catch (WrongMethodTypeException e) {   // thieu/thua doi so: khong de sap ca vong lap cua server
                System.out.println(dong + " -&gt; ERR sai so doi so  [" + e.getMessage() + "]");
            }
        }
    }
}</code></pre>
<div class="out">da dang ky: [DEL, GET, SET, SIZE]
  DEL -&gt; (String)String
  GET -&gt; (String)String
  SET -&gt; (String,String)String
  SIZE -&gt; ()String
SET ten Cuong -&gt; OK
GET ten -&gt; Cuong
SIZE -&gt; 1
DEL ten -&gt; 1
GET ten -&gt; (nil)
BAY x -&gt; ERR lenh la
GET -&gt; ERR sai so doi so  [cannot convert MethodHandle(String)String to ()Object]</div>
<p>The reflective scan runs <strong>once at start-up</strong> (the expensive lookup lives there); the hot path only uses handles. Note that <code>invokeWithArguments</code> is convenient (flexible argument count) but not as fast as <code>invokeExact</code>; a real server would specialise per parameter count.</p>
<div class="callout warn"><p><strong>A real-server trap: missing arguments.</strong> The last line of the output is <code>GET</code> with no key: the handle has type <code>(String)String</code> but <code>invokeWithArguments</code> receives 0 arguments ⇒ it throws <strong><code>WrongMethodTypeException</code></strong> (message <code>cannot convert MethodHandle(String)String to ()Object</code>). If the code does not catch it, <em>one bad command line from one client</em> kills the processing loop. The demo catches exactly this exception and replies <code>ERR sai so doi so</code> — the reply string sent to the client is kept as in the code.</p></div>

<h3>7. VarHandle: a handle to a variable</h3>
<p><code>VarHandle</code> (JEP 193, Java 9) is a <strong>"MethodHandle for variables"</strong>: a handle pointing to a field, an array element or a cell of a <code>ByteBuffer</code>, with a set of <strong>access modes</strong> to pick exactly the memory-ordering strength you need: plain <code>get/set</code>, <code>getVolatile/setVolatile</code>, <code>getAcquire/setRelease</code>, <code>compareAndSet</code>, <code>getAndAdd</code>… Analogy: a <code>volatile</code> variable is a shared notice board; <code>VarHandle</code> lets you <strong>choose how carefully to read the board</strong> (glance, look closely, look and hold your place) instead of the single level the <code>volatile</code> keyword gives. Run <code>06-varhandle.java</code>:</p>
<pre><code class="language-java">import java.lang.invoke.*;
import java.util.concurrent.atomic.AtomicInteger;

class VhDemo {
    volatile int dem;                 // VarHandle thao tac len truong nay
    int[] mang = new int[4];

    static final VarHandle DEM;       // static final: JIT coi la hang -&gt; toi uu duoc
    static final VarHandle MANG = MethodHandles.arrayElementVarHandle(int[].class);
    static {
        try { DEM = MethodHandles.lookup().findVarHandle(VhDemo.class, "dem", int.class); }
        catch (ReflectiveOperationException e) { throw new ExceptionInInitializerError(e); }
    }

    public static void main(String[] args) throws Exception {
        VhDemo v = new VhDemo();
        System.out.println("varType = " + DEM.varType() + ", coordinateTypes = " + DEM.coordinateTypes());

        // (1) cac "che do truy cap"
        DEM.set(v, 5);                                   // plain
        DEM.setVolatile(v, 6);
        System.out.println("getVolatile = " + (int) DEM.getVolatile(v));
        System.out.println("compareAndSet(6 -&gt; 7) = " + DEM.compareAndSet(v, 6, 7) + ", dem = " + v.dem);
        System.out.println("compareAndSet(6 -&gt; 8) = " + DEM.compareAndSet(v, 6, 8) + ", dem = " + v.dem + " (that bai vi dem dang la 7)");
        System.out.println("getAndAdd(10) tra ve gia tri CU = " + (int) DEM.getAndAdd(v, 10) + ", dem = " + v.dem);

        // (2) phan tu mang voi ngu nghia volatile (mang int[] binh thuong khong co)
        MANG.setVolatile(v.mang, 2, 42);
        System.out.println("mang[2] = " + (int) MANG.getVolatile(v.mang, 2) + ", CAS mang[2] 42-&gt;43: " + MANG.compareAndSet(v.mang, 2, 42, 43));

        // (3) 4 luong x 1 trieu lan tang bang getAndAdd -&gt; khong mat lan nao
        Thread[] ts = new Thread[4];
        for (int i = 0; i &lt; ts.length; i++) {
            ts[i] = new Thread(() -&gt; { for (int k = 0; k &lt; 1_000_000; k++) DEM.getAndAdd(v, 1); });
            ts[i].start();
        }
        for (Thread t : ts) t.join();
        System.out.println("sau 4 luong x 1.000.000: dem = " + v.dem + " (mong doi 4000017)");

        // (4) so sanh voi cach khong nguyen tu
        VhDemo w = new VhDemo();
        Thread[] us = new Thread[4];
        for (int i = 0; i &lt; us.length; i++) {
            us[i] = new Thread(() -&gt; { for (int k = 0; k &lt; 1_000_000; k++) w.dem++; });  // doc-cong-ghi: khong nguyen tu
            us[i].start();
        }
        for (Thread t : us) t.join();
        System.out.println("dem++ tren volatile, 4 luong x 1.000.000: dem = " + w.dem + " (mong doi 4000000; thuong thieu)");

        // (5) kiem tra kieu luc chay
        try { DEM.compareAndSet(v, "sai kieu", 1); }
        catch (ClassCastException | WrongMethodTypeException e) { System.out.println(e.getClass().getSimpleName() + ": " + e.getMessage()); }
        AtomicInteger ai = new AtomicInteger();   // AtomicInteger cung la mot cach dong goi cung y tuong
        System.out.println("AtomicInteger.incrementAndGet = " + ai.incrementAndGet());
    }
}</code></pre>
<div class="out">varType = int, coordinateTypes = [class VhDemo]
getVolatile = 6
compareAndSet(6 -&gt; 7) = true, dem = 7
compareAndSet(6 -&gt; 8) = false, dem = 7 (that bai vi dem dang la 7)
getAndAdd(10) tra ve gia tri CU = 7, dem = 17
mang[2] = 42, CAS mang[2] 42-&gt;43: true
sau 4 luong x 1.000.000: dem = 4000017 (mong doi 4000017)
dem++ tren volatile, 4 luong x 1.000.000: dem = 1016197 (mong doi 4000000; thuong thieu)
WrongMethodTypeException: cannot convert MethodHandle(VarHandle,VhDemo,int,int)boolean to (VarHandle,VhDemo,String,int)boolean
AtomicInteger.incrementAndGet = 1</div>
<ul>
<li><code>compareAndSet(v, 6, 7)</code> changes the value only if it is <strong>currently exactly</strong> 6 (compare and change in one indivisible step); the second attempt (<code>6 → 8</code>) fails because the value is already 7. This is the brick for every lock-free structure.</li>
<li><code>getAndAdd</code> returns the <strong>old</strong> value. Four threads × 1,000,000 calls of <code>getAndAdd(1)</code> give exactly <code>4000017</code> (17 was the earlier value). Meanwhile <code>dem++</code> on the same <code>volatile</code> field — read, add, write: <strong>three steps</strong> — gives a much smaller number (this run: around one million instead of four million; a different number every run, because it is a thread race; details in the concurrency lessons of chapter 8).</li>
<li><code>MethodHandles.arrayElementVarHandle(int[].class)</code> gives <code>getVolatile</code>/<code>compareAndSet</code> on <strong>individual array elements</strong> — something the <code>volatile</code> keyword cannot do (<code>volatile int[]</code> applies only to the <em>reference</em> to the array).</li>
<li>Passing the wrong type (<code>"sai kieu"</code> instead of <code>int</code>) ⇒ <code>WrongMethodTypeException</code> at the call.</li>
</ul>
<p>Where does the JDK use it? Open the real JDK 21 source — the end of <code>CompletableFuture.java</code> (lines 3009–3025) declares three VarHandles with exactly the <code>findVarHandle</code> you just used:</p>
<pre><code class="language-java">    // VarHandle mechanics
    private static final VarHandle RESULT;
    private static final VarHandle STACK;
    private static final VarHandle NEXT;
    static {
        try {
            MethodHandles.Lookup l = MethodHandles.lookup();
            RESULT = l.findVarHandle(CompletableFuture.class, "result", Object.class);
            STACK = l.findVarHandle(CompletableFuture.class, "stack", Completion.class);
            NEXT = l.findVarHandle(Completion.class, "next", Completion.class);
        } catch (ReflectiveOperationException e) {
            throw new ExceptionInInitializerError(e);
        }

        // Reduce the risk of rare disastrous classloading in first call to
        // LockSupport.park: https://bugs.openjdk.org/browse/JDK-8074773
        Class&lt;?&gt; ensureLoaded = LockSupport.class;</code></pre>
<p>And the method that completes a result (same file, <code>internalComplete</code>, lines 268–270) is a pure CAS: <code>RESULT.compareAndSet(this, null, r)</code> — "write the result only if nobody wrote one yet". <code>Striped64.Cell</code> (the base of <code>LongAdder</code>) also declares <code>VALUE = l.findVarHandle(Cell.class, "value", long.class)</code> at lines 141–145. One nice detail: <code>AtomicInteger.java</code> (lines 59–62) still uses <code>Unsafe</code> with the comment "<em>This class intended to be implemented using VarHandles, but there are unresolved cyclic startup dependencies</em>" — the JDK's goal is VarHandle, but this foundation class cannot (a cyclic dependency at start-up).</p>
<div class="callout ok"><p><strong>Which tool to pick?</strong> Application code normally uses <code>AtomicInteger</code>/<code>AtomicReference</code>/<code>LongAdder</code>/<code>ConcurrentHashMap</code> — safe and enough. <code>VarHandle</code> is for library or data-structure authors who need CAS on <em>a field of their own class</em> (saving one <code>Atomic…</code> object per node) or need <code>acquire/release</code> modes. It replaces what people used to do with <code>sun.misc.Unsafe</code> — the official, type-safe, checked version.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — keeping a <code>VarHandle</code> in an ordinary variable or creating it every time.</strong> Like <code>MethodHandle</code> it is fast only as a <code>static final</code> (the JIT treats it as a constant). Calling <code>findVarHandle</code> every time is slow and pointless. And do not confuse "has a <code>VarHandle</code>" with "thread-safe": only the <code>volatile</code>/<code>compareAndSet</code>/<code>getAndAdd</code>… modes carry guarantees; plain <code>get</code>/<code>set</code> do <strong>not</strong>.</p></div>

<h3>8. Reflection on records</h3>
<p>A <code>record</code> (JEP 395, final in Java 16) is a <code>final</code> class extending <code>java.lang.Record</code>, all fields <code>private final</code>. The JDK adds dedicated API to <em>ask about its structure</em>: <code>Class.isRecord()</code>, <code>getRecordComponents()</code> (returned in <strong>declaration order</strong>), and each <code>RecordComponent</code> has <code>getName()</code>, <code>getType()</code>, <code>getAccessor()</code>. Run <code>07-record.java</code>:</p>
<pre><code class="language-java">import java.lang.reflect.*;
import java.util.*;

class RecordRefl {
    record SinhVien(String ma, String ten, int diem) {
        SinhVien {                                   // compact constructor
            if (diem &lt; 0 || diem &gt; 10) throw new IllegalArgumentException("diem ngoai 0..10: " + diem);
        }
    }
    static class Thuong { private final int x; Thuong(int x) { this.x = x; } }

    public static void main(String[] args) throws Exception {
        Class&lt;?&gt; c = SinhVien.class;
        System.out.println("isRecord = " + c.isRecord() + ", superclass = " + c.getSuperclass().getName()
                + ", final = " + Modifier.isFinal(c.getModifiers()));
        RecordComponent[] rc = c.getRecordComponents();
        System.out.println("--- getRecordComponents (theo THU TU khai bao) ---");
        for (RecordComponent r : rc)
            System.out.println(r.getName() + " : " + r.getType().getSimpleName() + "  accessor=" + r.getAccessor().getName());
        System.out.println("--- getDeclaredFields: moi truong deu private final ---");
        for (Field f : c.getDeclaredFields()) System.out.println(Modifier.toString(f.getModifiers()) + " " + f.getName());

        // doc: dung accessor (khong can setAccessible)
        SinhVien sv = new SinhVien("SE1", "Cuong", 9);
        for (RecordComponent r : rc) System.out.println("doc " + r.getName() + " = " + r.getAccessor().invoke(sv));

        // tao: constructor chinh tac (canonical) tim tu kieu cac thanh phan
        Class&lt;?&gt;[] kieu = Arrays.stream(rc).map(RecordComponent::getType).toArray(Class&lt;?&gt;[]::new);
        Constructor&lt;?&gt; k = c.getDeclaredConstructor(kieu);
        System.out.println("canonical ctor = " + k);
        Object moi = k.newInstance("SE2", "Lan", 7);
        System.out.println("tao bang reflection: " + moi);
        try { k.newInstance("SE3", "Bo", 11); }
        catch (InvocationTargetException e) { System.out.println("compact ctor van chay -&gt; " + e.getCause()); }

        // ghi truong cua record: setAccessible(true) KHONG cuu duoc
        Field diem = c.getDeclaredField("diem");
        diem.setAccessible(true);
        try { diem.setInt(sv, 10); }
        catch (IllegalAccessException e) { System.out.println("record: " + e.getMessage()); }

        // lop thuong co truong final: setAccessible(true) lai GHI DUOC (tren JDK 21)
        Thuong t = new Thuong(1);
        Field x = Thuong.class.getDeclaredField("x");
        x.setAccessible(true);
        x.setInt(t, 99);
        System.out.println("lop thuong, final x sau khi ghi = " + x.getInt(t));
    }
}</code></pre>
<div class="out">isRecord = true, superclass = java.lang.Record, final = true
--- getRecordComponents (theo THU TU khai bao) ---
ma : String  accessor=ma
ten : String  accessor=ten
diem : int  accessor=diem
--- getDeclaredFields: moi truong deu private final ---
private final ma
private final ten
private final diem
doc ma = SE1
doc ten = Cuong
doc diem = 9
canonical ctor = RecordRefl$SinhVien(java.lang.String,java.lang.String,int)
tao bang reflection: SinhVien[ma=SE2, ten=Lan, diem=7]
compact ctor van chay -&gt; java.lang.IllegalArgumentException: diem ngoai 0..10: 11
record: Can not set final int field RecordRefl$SinhVien.diem to (int)10
lop thuong, final x sau khi ghi = 99</div>
<p>Four takeaways, all of which Jackson and Spring depend on:</p>
<ul>
<li><strong>Read</strong> through accessors (<code>ma()</code>, <code>ten()</code>, <code>diem()</code> — public, no <code>setAccessible</code> needed).</li>
<li><strong>Create</strong> through the <strong>canonical constructor</strong>: take each component type in order, then <code>getDeclaredConstructor(types…)</code>. The compact constructor (your check that <code>diem</code> is in 0..10) <strong>still runs</strong> — your validation is not bypassed by reflection; a bad value gives <code>InvocationTargetException</code> wrapping <code>IllegalArgumentException</code>.</li>
<li><strong>Writing a record's field: not allowed.</strong> <code>setAccessible(true)</code> succeeds, but <code>setInt</code> throws <code>IllegalAccessException: Can not set final int field …</code>. The JDK <em>deliberately</em> forbids writing a record's <code>final</code> fields to keep the "immutable" promise.</li>
<li>An ordinary class with a <code>final</code> field is different: on JDK 21, <code>setAccessible(true)</code> then <code>setInt</code> <strong>succeeds</strong> (last output line: <code>99</code>). This is a loophole the JDK is tightening. <strong>JEP 500</strong> ("prepare to make <code>final</code> mean <code>final</code>", milestone JDK 26) adds a <em>warning</em> when a <code>final</code> field is changed through reflection. <em>This is described from JEP 500 and was not run on the author's machine (JDK 21)</em>: the lesson did not check JDK 22–25 or 26 behaviour, so do not infer "from which release it is blocked" from this lesson — read the JEP and try it on the JDK you use. A <strong><code>static final</code></strong> field, by contrast, could <em>never</em> be written, even on JDK 21: see the trap in section 3 (output line 4: <code>Can not set static final int field …</code>). Do not write code that depends on being able to write a <code>final</code> field of an ordinary class.</li>
</ul>
<p>Put together as a mini mapper — file <code>07b-mapper.java</code> — converting a <code>record</code>/plain class to a <code>Map</code> and back; this is the skeleton of Jackson at 40-line scale:</p>
<pre><code class="language-java">import java.lang.reflect.*;
import java.util.*;

// Mini "Jackson": doi qua lai giua Map va record/POJO, chi dung reflection
class MiniMapper {
    record Lab(String ten, int diem, boolean dat) {}
    static class Phieu { public String ma; public double tien; }

    static Map&lt;String, Object&gt; toMap(Object o) throws Exception {
        Map&lt;String, Object&gt; m = new LinkedHashMap&lt;&gt;();
        if (o.getClass().isRecord()) {
            for (RecordComponent rc : o.getClass().getRecordComponents()) m.put(rc.getName(), rc.getAccessor().invoke(o));
        } else {
            for (Field f : o.getClass().getFields()) m.put(f.getName(), f.get(o));
        }
        return m;
    }

    @SuppressWarnings("unchecked")
    static &lt;T&gt; T fromMap(Class&lt;T&gt; c, Map&lt;String, Object&gt; m) throws Exception {
        if (c.isRecord()) {
            RecordComponent[] rc = c.getRecordComponents();
            Class&lt;?&gt;[] kieu = new Class&lt;?&gt;[rc.length];
            Object[] giaTri = new Object[rc.length];
            for (int i = 0; i &lt; rc.length; i++) { kieu[i] = rc[i].getType(); giaTri[i] = m.get(rc[i].getName()); }
            return (T) c.getDeclaredConstructor(kieu).newInstance(giaTri);
        }
        T o = c.getDeclaredConstructor().newInstance();
        for (Field f : c.getFields()) if (m.containsKey(f.getName())) f.set(o, m.get(f.getName()));
        return o;
    }

    public static void main(String[] args) throws Exception {
        System.out.println(toMap(new Lab("Lab3", 9, true)));
        Phieu p = new Phieu(); p.ma = "P01"; p.tien = 12.5;
        System.out.println(toMap(p));
        Lab l = fromMap(Lab.class, Map.of("ten", "Lab4", "diem", 10, "dat", true));
        System.out.println(l);
        Phieu q = fromMap(Phieu.class, Map.of("ma", "P02", "tien", 3.0));
        System.out.println(q.ma + " / " + q.tien);
        // thieu khoa -&gt; record nhan null/0? khong: int la kieu nguyen thuy, null -&gt; loi
        try { fromMap(Lab.class, Map.of("ten", "Lab5")); }
        catch (Exception e) { System.out.println(e.getClass().getSimpleName() + ": " + e.getMessage()); }
    }
}</code></pre>
<div class="out">{ten=Lab3, diem=9, dat=true}
{ma=P01, tien=12.5}
Lab[ten=Lab4, diem=10, dat=true]
P02 / 3.0
IllegalArgumentException: java.lang.NullPointerException: Cannot invoke "java.lang.Number.intValue()" because the return value of "sun.invoke.util.ValueConversions.primitiveConversion(sun.invoke.util.Wrapper, Object, boolean)" is null</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a record with a key missing from the JSON/Map.</strong> A component of type <code>int</code> with a missing key ⇒ you pass <code>null</code> into the constructor ⇒ an unboxing error (in this experiment an <code>IllegalArgumentException</code> wrapping a <code>NullPointerException</code> from inside the JDK — a long, confusing message). A real library must fill defaults (<code>0</code>, <code>false</code>) for primitive types before calling the constructor.</p></div>

<h3>9. Inside the JVM/JDK: what we actually saw</h3>
<p>The source of class <code>Method</code> is not in this lesson's source bundle, so this part states only what was <strong>proved by running</strong> or <strong>read in the JDK source</strong>:</p>
<ul>
<li><strong>The <code>Class</code> object</strong> is the single entry point. <code>Lab.class</code>, <code>obj.getClass()</code>, <code>Class.forName("Lab")</code> give the same object (first output line of section 2).</li>
<li><strong>Every member query returns a fresh copy</strong> (observed behaviour only; the internal mechanism was not checked): <code>getMethod</code> twice ⇒ two objects that are <code>equals</code> but not <code>==</code>; <code>getDeclaredMethods()</code> twice ⇒ two different arrays (first two lines of <code>04-ben-trong-invoke.txt</code>). Consequence: cache at your own layer.</li>
<li><strong><code>Method.invoke</code> ⇒ <code>DirectMethodHandleAccessor.invoke</code> ⇒ target</strong> (stack trace in section 5, JDK 21.0.9, <code>Method.java:580</code>) — because of JEP 416.</li>
<li><strong><code>MethodHandle.invokeExact</code></strong> is an <code>invokevirtual</code> with its own descriptor (<code>javap</code>, section 6).</li>
<li><strong>The <code>VarHandle</code> in <code>CompletableFuture</code></strong>: <code>findVarHandle</code> in the <code>static</code> block (lines 3009–3025) and <code>RESULT.compareAndSet</code> in <code>internalComplete</code> (lines 268–270).</li>
<li><strong>The module access check</strong> happens in <code>setAccessible</code> (not at <code>get</code>): the message <code>does not "opens java.util" to unnamed module</code> comes straight from there.</li>
</ul>

<h3>10. A real case: when a "name string" becomes a "command"</h3>
<p>Reflection lets you call a function <strong>by a name taken from data</strong> — both a strength and a seed of disaster. In 2015, Frohoff and Lawrence presented <em>gadget</em> chains (pieces of code already present in libraries, strung together to execute commands) exploiting <strong>deserialization</strong> (rebuilding objects from a byte stream) in Apache Commons Collections: attacker-supplied bytes <em>choose</em> which method gets called, through utility classes that call methods by name via reflection. The JDK's answer is two JEPs: <strong>JEP 290 (JDK 9)</strong> added filtering of incoming deserialization data, and <strong>JEP 415 (JDK 17)</strong> allowed context-specific filters. The lesson for your code: <strong>class or method names must never be taken straight from user data</strong> (if you must, use an allow-list) — the same "data must not become a command" lesson as Log4Shell (CVE-2021-44228, 12/2021). It is also why the <strong>strong encapsulation</strong> of modules (section 4) is not just an annoyance: it narrows what reflection can touch.</p>

<h3>How it works at a company</h3>
<ul>
<li><strong>Code review:</strong> ask "does this reflection run at start-up or on the hot path?". <code>getDeclaredMethod</code>/<code>forName</code> inside a request handler is a sign to fix (section 5). Reflection objects must be cached thread-safely.</li>
<li><strong>Never <code>setAccessible</code> on JDK classes.</strong> On meeting <code>InaccessibleObjectException</code> after a JDK upgrade: read the exact package in the message, upgrade the library first, <code>--add-opens</code> last — put it in <code>JAVA_TOOL_OPTIONS</code> or the Dockerfile <code>ENTRYPOINT</code> <em>with a comment giving the reason and the date it should be removed</em>.</li>
<li><strong>Scan early:</strong> run <code>jdeps --jdk-internals</code> on your jars (section 4) in CI before moving to a new JDK; run tests on both the current and the next JDK.</li>
<li><strong>Writing your own library/module:</strong> <code>opens</code> exactly the packages that are needed (<code>opens model to …</code> when you know the consumer), not a whole <code>open module</code> unless truly needed.</li>
<li><strong>Prefer <code>record</code> for DTOs:</strong> Jackson/Spring can read them through the canonical constructor, with no reflection into private fields and no field overwriting.</li>
<li><strong>Spring start-up:</strong> class scanning and reflection mostly run at start-up. To weigh start-up time, measure with tools (lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-5-jit">1.5 on the JIT</a>, JFR in chapter 12) instead of guessing. An application compiled ahead of time to a native executable (such as GraalVM native image) must declare its reflection in advance — details are outside this course.</li>
</ul>

<h3>Interviewers will ask</h3>
<div class="callout ok"><p><strong>Q1 (fresher):</strong> "How does <code>getMethods()</code> differ from <code>getDeclaredMethods()</code>?"<br><strong>Model answer:</strong> <code>getMethods()</code> returns <em>public</em> methods including inherited ones (even from <code>Object</code>); <code>getDeclaredMethods()</code> returns <em>all</em> methods declared in this very class (private included), not inherited. <br><strong>Follow-up:</strong> "How do you call a private method of the <em>superclass</em>?" — call <code>getSuperclass()</code>, then <code>getDeclaredMethod</code> there, then <code>setAccessible(true)</code> (section 3). <br><strong>Common mistake:</strong> saying <code>getMethods()</code> includes private ones; or using <code>Integer.class</code> instead of <code>int.class</code> when looking up a method.</p></div>
<div class="callout ok"><p><strong>Q2 (1–2 years):</strong> "After moving from JDK 8 to 17 the app throws <code>InaccessibleObjectException</code>. Why, and how do you handle it?"<br><strong>Model answer:</strong> Since JDK 16 (JEP 396) / 17 (JEP 403), module <code>java.base</code> no longer <code>opens</code> internal packages to outside code, so <code>setAccessible</code> into private members of JDK classes is blocked. Fix: upgrade the offending library; as a stopgap <code>--add-opens java.base/&lt;package&gt;=ALL-UNNAMED</code>. <br><strong>Follow-up:</strong> "Why does <code>setAccessible</code> on your own class still work?" — classes on the classpath live in the unnamed module, and all its packages are open to reflection. <br><strong>Common mistake:</strong> asking for <code>--illegal-access=permit</code> (the flag was removed in JDK 17).</p></div>
<div class="callout ok"><p><strong>Q3 (2–3 years):</strong> "Where is reflection slow and how do you reduce it?"<br><strong>Model answer:</strong> The cost is in lookup (<code>getMethod</code> returns a new object every time — observed with <code>==</code>), access checks, boxing + the argument array, and the JIT's difficulty inlining the target. Cache the <code>Method</code> (or a <code>MethodHandle</code> in a <code>static final</code>) and call <code>setAccessible</code> once. Numbers from the author's machine (hand-written loop, tiny target, not JMH): lookup each time ~31 ns, cached <code>Method.invoke</code> ~3.5 ns, a <code>static final MethodHandle</code> ≈ direct ~0.6 ns <em>in this miniature benchmark</em> — but you must measure on your own workload. <br><strong>Follow-up:</strong> "Why is a <code>static final MethodHandle</code> faster than an ordinary variable?" — the JIT treats it as a constant, so it knows the target and can inline it. <br><strong>Common mistake:</strong> claiming "reflection is many times slower" with no measurement (how many times, which function, which machine).</p></div>
<div class="callout ok"><p><strong>Q4 (3–4 years):</strong> "How does <code>MethodHandle</code> differ from <code>Method</code>? <code>invokeExact</code> from <code>invoke</code>?"<br><strong>Model answer:</strong> A <code>MethodHandle</code> checks access once at creation (through a <code>Lookup</code>), not on every call; it has a <code>MethodType</code> and can be composed (<code>bindTo</code>, <code>insertArguments</code>); <code>invokeExact</code> demands an exactly matching type at the call site (no boxing), <code>invoke</code> adapts through <code>asType</code>. Since JDK 18 <code>Method.invoke</code> itself runs on method handles (JEP 416). <br><strong>Follow-up:</strong> "What if <code>invokeExact</code> has the wrong return type?" — <code>WrongMethodTypeException</code> at run time (not at compile time). <br><strong>Common mistake:</strong> thinking a <code>MethodHandle</code> is always faster than <code>Method</code> — only when the handle is a constant to the JIT.</p></div>
<div class="callout ok"><p><strong>Q5 (3–4 years):</strong> "What is a <code>VarHandle</code>, and how does it differ from <code>AtomicInteger</code> and <code>Unsafe</code>?"<br><strong>Model answer:</strong> A type-safe handle to a field or array element with several access modes (plain, opaque, acquire/release, volatile) and CAS; added in Java 9 (JEP 193) to replace <code>Unsafe</code>. <code>CompletableFuture</code> uses <code>RESULT.compareAndSet</code>. <code>AtomicInteger</code> wraps one value; a <code>VarHandle</code> gives CAS on a field of your own class without an extra object. <br><strong>Follow-up:</strong> "Why does <code>AtomicInteger</code> in JDK 21 still use <code>Unsafe</code>?" — the source comment: cyclic start-up dependencies. <br><strong>Common mistake:</strong> saying <code>VarHandle</code> is just "volatile with CAS", or forgetting that plain <code>get</code>/<code>set</code> modes carry no memory guarantees.</p></div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create a folder, copy <code>01-class-member.java</code> and <code>09-bay.java</code>; run each with <code>java Name.java</code>. Add a method <code>private int ganMot()</code> to <code>Lab</code>, run again, and answer yourself: does the new method appear in <code>getDeclaredMethods()</code> or in <code>getMethods()</code>? Why?</li>
<li>Run <code>02-set-accessible.java</code> <strong>twice</strong>: without flags, then with <code>--add-opens java.base/java.util=ALL-UNNAMED</code>. Write down which lines changed.</li>
<li>Rebuild the two modules of section 4 with the four <code>javac</code>/<code>java</code> commands given. In <code>src-model/module-info.java</code> change <code>opens model;</code> to <code>opens model to app.main;</code> and run again.</li>
<li>Run <code>03-chi-phi.java</code> twice; make your own table of fastest → slowest on your machine and compare it with the table in section 5 (different numbers, the order should match).</li>
<li>Run <code>05-methodhandle.java</code> and <code>06-varhandle.java</code>; in file 06, change <code>DEM.getAndAdd(v, 1)</code> to <code>v.dem++</code> in the first loop and run again.</li>
</ol><p><strong>Done when:</strong> (1) you can explain why <code>getFields()</code> does not see <code>diem</code>; (2) the run without flags prints <code>InaccessibleObjectException</code> with the text <code>does not "opens java.util"</code> and the run with the flag prints <code>da mo duoc!</code>; (3) the three runs in <code>mod/</code> print the "blocked" and "read <code>Cuong</code>" results as shown; (4) your order table has "look up every time" as slowest; (5) after switching to <code>dem++</code> the final value is below 4,000,017 (a thread race — different each run).</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">reflection</span><span class="v">A program inspecting and calling its own classes/methods/fields by name at run time.</span></div>
<div class="kv"><span class="k">Class / Field / Method / Constructor</span><span class="v">Objects describing a class / a field / a method / a constructor.</span></div>
<div class="kv"><span class="k">InaccessibleObjectException</span><span class="v">Thrown when <code>setAccessible</code> is refused by a module because the package is not <code>opens</code>.</span></div>
<div class="kv"><span class="k">unnamed module</span><span class="v">Where all classpath classes live; all its packages are open to reflection.</span></div>
<div class="kv"><span class="k">opens / exports / --add-opens</span><span class="v">Deep-reflection access / public-only export / a run-time flag that opens temporarily.</span></div>
<div class="kv"><span class="k">MethodHandle</span><span class="v">A typed reference to a method; access checked at creation; called with <code>invokeExact</code>/<code>invoke</code>.</span></div>
<div class="kv"><span class="k">Lookup</span><span class="v">The object that remembers the caller's access rights, used to create handles.</span></div>
<div class="kv"><span class="k">VarHandle</span><span class="v">A handle to a field/array element with access modes and CAS.</span></div>
<div class="kv"><span class="k">canonical constructor</span><span class="v">A record's constructor whose parameters match its declared components, in order.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Reflection means going through the <code>Class</code> object to get <code>Field/Method/Constructor</code> by name; <code>getX</code> is public only (with inherited), <code>getDeclaredX</code> is every access level but this class only; <code>int.class</code> ≠ <code>Integer.class</code>.</li>
<li><code>setAccessible(true)</code> always works on your classes but is blocked by modules on JDK classes since Java 16/17 — fix by upgrading the library, then <code>--add-opens</code>; for your own modules use a deliberate <code>opens</code>.</li>
<li>The main cost is <strong>repeated lookup</strong>: cache the <code>Method</code>/<code>MethodHandle</code>; a <code>static final MethodHandle</code> can match a direct call (in the lesson's miniature benchmark, with a tiny target); measurements always come with a machine, and a hand-written loop does not replace JMH.</li>
<li>A <code>MethodHandle</code> checks access once at creation, is typed and composable; <code>invokeExact</code> needs exact types. Since JDK 18 <code>Method.invoke</code> runs on method handles (JEP 416).</li>
<li><code>VarHandle</code> (JEP 193) gives CAS and memory-ordering control for fields and array elements, the base of <code>CompletableFuture</code> and <code>LongAdder</code>; applications are usually fine with <code>Atomic…</code>.</li>
<li>A <code>record</code> is immutable even to reflection (writing a <code>final</code> field is refused): read through accessors, create through the canonical constructor, and the compact constructor still runs.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/package-summary.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JDK 21 Javadoc — package java.lang.reflect</span><span class="lc-sub">Official docs for Class, Field, Method, Constructor, RecordComponent, InaccessibleObjectException.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/package-summary.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JDK 21 Javadoc — package java.lang.invoke</span><span class="lc-sub">MethodHandle, MethodHandles.Lookup, MethodType and VarHandle: read the package description and the access modes.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/416" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">JEP 416 — Reimplement Core Reflection with Method Handles</span><span class="lc-sub">Why and how Method.invoke was rewritten on top of method handles (JDK 18).</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/396" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">JEP 396 — Strongly Encapsulate JDK Internals by Default</span><span class="lc-sub">Why setAccessible into JDK internals is blocked since Java 16, and the --add-opens flag.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/193" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">JEP 193 — Variable Handles</span><span class="lc-sub">The goals and access modes of VarHandle (Java 9).</span></span>
</a>

</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.2 · Reflection và method handle</span>
<h2>Framework không "biết" lớp của bạn từ trước — nó hỏi lớp đó lúc chạy: reflection làm được gì, tốn bao nhiêu, vì sao Java 17 chặn nó ở lớp của JDK, và method handle / VarHandle là phiên bản "có giấy phép" của cùng ý tưởng</h2>
<p class="lead">Bạn đã quen với Spring: viết <code>@Autowired</code> lên một trường <code>private</code>, Spring vẫn gán được; gửi JSON lên, Jackson tự điền vào <code>record</code>; JUnit tự tìm và chạy hàm test mà bạn chưa hề gọi. Tất cả dựa vào <strong>reflection</strong> (phản chiếu — chương trình tự xem và tự gọi chính các lớp, hàm, trường của nó lúc đang chạy). Phỏng vấn mức 3–4 năm hỏi những thứ nằm <strong>sau</strong> cái tên đó: <strong>lấy <code>Method</code> ở đâu, vì sao <code>getMethod</code> và <code>getDeclaredMethod</code> khác nhau</strong>, <strong>vì sao <code>setAccessible(true)</code> chạy được trên lớp của bạn nhưng ném <code>InaccessibleObjectException</code> trên <code>ArrayList</code></strong>, <strong>reflection chậm đến đâu (đo thật, không đoán)</strong>, <strong><code>MethodHandle</code> khác <code>Method</code> thế nào</strong>, <strong><code>VarHandle</code> là gì mà <code>CompletableFuture</code> dùng</strong>, và <strong>vì sao ghi vào trường của <code>record</code> thất bại dù đã <code>setAccessible</code></strong>. Mọi đoạn mã dưới đây chạy trên JDK 21: bạn sẽ <em>thấy</em> hộp thông báo lỗi module, <em>đo</em> chi phí từng cách gọi, và <em>tự viết</em> một bảng lệnh cho CTCache bằng method handle.</p>

<h3>Học xong bạn làm được gì</h3>
<ul>
<li>Lấy <code>Class</code> (lớp dưới dạng đối tượng), <code>Field</code> (trường), <code>Method</code> (hàm), <code>Constructor</code> (hàm khởi tạo) và <strong>phân biệt đúng</strong> <code>getX</code> với <code>getDeclaredX</code>; tự viết một <strong>mapper mini</strong> đổi qua lại giữa <code>Map</code> và <code>record</code>.</li>
<li>Đọc được thông báo <code>InaccessibleObjectException: … does not "opens java.util" to unnamed module</code>, <strong>giải thích bằng module</strong> và chọn đúng cách xử lý (<code>--add-opens</code> hay đổi thư viện).</li>
<li><strong>Đo</strong> chi phí gọi trực tiếp, <code>Method.invoke</code>, <code>MethodHandle</code>, và chi phí "tra lại <code>Method</code> mỗi lần" — rồi nói đúng khi nào reflection đáng lo, khi nào không.</li>
<li>Tạo <code>MethodHandle</code> (<code>findVirtual</code>, <code>findStatic</code>, <code>findConstructor</code>, <code>bindTo</code>), phân biệt <code>invokeExact</code> với <code>invoke</code>, đọc được <code>invokevirtual MethodHandle.invokeExact</code> trong bytecode.</li>
<li>Dùng <code>VarHandle</code> để <strong>CAS</strong> (so sánh rồi đổi nguyên tử) một trường, một phần tử mảng, và chỉ ra chỗ <code>CompletableFuture</code> làm đúng như vậy trong mã nguồn JDK.</li>
<li>Giải thích vì sao <strong><code>record</code> bất biến ngay cả với reflection</strong>, tạo record bằng <strong>canonical constructor</strong> (hàm khởi tạo chính tắc, tham số trùng thành phần record) như Jackson.</li>
</ul>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/spring-boot/learn?lessonSlug=sb-3-5-proxy-aop">Spring Boot — 3.5 Proxy và AOP</a> và <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-1-generics-chuyen-sau">bài 4.1 của khoá này</a>: <code>@Transactional</code> hoạt động nhờ một proxy đứng trước bean và gọi hàm thật bằng <code>method.invoke(...)</code>; ở bài 4.1 bạn đã thấy thuộc tính <code>Signature</code> trong tệp <code>.class</code> được đọc bằng <code>getGenericParameterTypes()</code>. Bài này <strong>không lặp lại</strong> proxy hay type token: ta đi vào <em>chính cái <code>Method.invoke</code> ấy</em> — lấy nó ra sao, bị chặn ở đâu, tốn bao nhiêu và thay bằng gì. Proxy động tự viết nằm ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-3-annotation-proxy">bài 4.3</a>; <code>record</code> cơ bản ở <a href="/courses/spring-boot/learn?lessonSlug=sb-1-1-record-var">Spring Boot — 1.1</a>.</p></div>

<h3>0. Chuẩn bị và chạy từng bước</h3>
<p>Cần JDK 21 (<code>java -version</code> phải in 21). Tạo một thư mục trống, gõ từng tệp của bài (<strong>đúng tên tệp</strong> để output giống). <code>java Ten.java</code> chạy thẳng tệp mã nguồn đơn không cần <code>javac</code> (JEP 330, Java 11); lớp <strong>đầu tiên</strong> trong tệp là lớp được chạy — vì vậy ở các tệp dưới đây lớp có <code>main</code> luôn đứng trước. Tên tệp bắt đầu bằng chữ số nên lớp không được <code>public</code>.</p>
<pre><code class="language-bash">java 01-class-member.java                       <span class="tok-comment"># mục 2: Class, Field, Method, Constructor</span>
java 09-bay.java                                <span class="tok-comment"># mục 3: các bẫy hay gặp</span>
java 02-set-accessible.java                     <span class="tok-comment"># mục 4: setAccessible bị chặn trên lớp JDK</span>
java --add-opens java.base/java.util=ALL-UNNAMED 02-set-accessible.java   <span class="tok-comment"># mục 4: mở cửa bằng cờ</span>
java 03-chi-phi.java                            <span class="tok-comment"># mục 5: đo chi phí (mất vài chục giây)</span>
java 04-ben-trong-invoke.java                   <span class="tok-comment"># mục 5: stack trace bên trong Method.invoke</span>
java 05-methodhandle.java                       <span class="tok-comment"># mục 6: MethodHandle</span>
java 06-varhandle.java                          <span class="tok-comment"># mục 7: VarHandle</span>
java 07-record.java; java 07b-mapper.java       <span class="tok-comment"># mục 8: reflection trên record</span>
java 08-ctcache-lenh.java                       <span class="tok-comment"># mục 6: bảng lệnh cho CTCache</span></code></pre>
<p>Mọi số đo trong bài lấy từ <strong>một máy soạn</strong> (JDK 21.0.9, macOS arm64, 10 lõi) — <strong>máy bạn sẽ ra số khác</strong>. Đừng so số tuyệt đối, hãy so <em>thứ tự</em> giữa các cách.</p>

<h3>1. Bức tranh: reflection là gì và ai dùng nó</h3>
<p>Liên tưởng đời thường: <strong>phòng đào tạo FPTU giữ hồ sơ của mọi môn học</strong> (tên môn, danh sách chương, ai được xem điểm). Khi code của bạn viết thẳng <code>sv.getDiem()</code>, giống như bạn đã biết sẵn số phòng và gõ cửa đúng chỗ. Reflection giống việc bạn <strong>đến quầy hỏi "cho tôi hồ sơ môn có tên X, trong đó có hàm nào tên Y?"</strong> — tên chỉ là một chuỗi (<code>String</code>) bạn nhận được lúc chạy. Hồ sơ đó là một đối tượng <code>Class</code>; mỗi dòng trong hồ sơ là một <code>Field</code>, <code>Method</code> hoặc <code>Constructor</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Có một chuỗi tên</span><span class="lz-d">Từ tệp cấu hình, từ JSON, từ quét classpath: <code>"model.Student"</code>, <code>"setName"</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t"><code>Class.forName</code> → <code>Class</code></span><span class="lz-d">JVM tìm/nạp lớp rồi đưa cho bạn "hồ sơ" của nó (đối tượng <code>Class</code>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t"><code>getMethod</code> → <code>Method</code></span><span class="lz-d">Tìm đúng hàm theo tên + <strong>kiểu tham số</strong>; trả về một đối tượng mô tả hàm.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kiểm quyền</span><span class="lz-d">Public thì qua. Private thì cần <code>setAccessible(true)</code> — và module phải <strong>cho phép</strong> (mục 4).</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t"><code>invoke(obj, args…)</code></span><span class="lz-d">Gọi hàm thật. Lỗi bên trong hàm bị bọc trong <code>InvocationTargetException</code>.</span></div>
</div>
<p>Ai dùng? <strong>Spring</strong> tạo bean và gán <code>@Autowired</code>; <strong>Jackson</strong> đọc/ghi trường theo tên khoá JSON; <strong>Hibernate</strong> (cài đặt JPA) dựng đối tượng entity từ dòng SQL — chuẩn JPA yêu cầu entity có hàm khởi tạo không tham số, vì nó tạo đối tượng bằng reflection; <strong>JUnit 5</strong> tìm hàm có <code>@Test</code> rồi gọi. Phần "đọc annotation" (<code>@Autowired</code>, <code>@Test</code> thực chất là gì) thuộc <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-3-annotation-proxy">bài 4.3</a>; bài này lo phần <em>máy móc bên dưới</em>.</p>
<div class="callout ok"><p><strong>So với Node.js:</strong> trong JavaScript, <code>obj["ten"]()</code> hay <code>Object.keys(obj)</code> là chuyện thường ngày — mọi đối tượng vốn là bảng tên → giá trị, nên không cần "reflection" như một tính năng riêng. Java thì kiểu được kiểm lúc biên dịch, nên muốn gọi theo tên chuỗi bạn <strong>phải đi qua đối tượng <code>Class</code>/<code>Method</code></strong> — và vì thế mới có chuyện quyền truy cập, chi phí, và module để bàn.</p></div>

<h3>2. Bốn nhân vật: Class, Field, Method, Constructor</h3>
<p>Ba cách lấy <code>Class</code>: <code>Lab.class</code> (biết kiểu lúc biên dịch), <code>obj.getClass()</code> (có đối tượng trong tay), <code>Class.forName("Lab")</code> (chỉ có tên chuỗi). Cả ba trả về <strong>cùng một</strong> đối tượng <code>Class</code> khi cùng một class loader. Điều đáng nhớ nhất là cặp hàm sau, vì nó quyết định bạn thấy gì:</p>
<table>
<thead><tr><th>Hàm</th><th>Trả về</th><th>Kể cả private?</th><th>Kể cả thừa kế?</th></tr></thead>
<tbody>
<tr><td><code>getFields()</code> / <code>getMethods()</code> / <code>getConstructors()</code></td><td>Thành viên <strong>public</strong></td><td>Không</td><td><strong>Có</strong> (kể cả từ <code>Object</code>: <code>equals</code>, <code>wait</code>…)</td></tr>
<tr><td><code>getDeclaredFields()</code> / <code>getDeclaredMethods()</code> / <code>getDeclaredConstructors()</code></td><td>Mọi thành viên <strong>khai báo trong lớp này</strong></td><td><strong>Có</strong></td><td>Không</td></tr>
<tr><td><code>getField(tên)</code>, <code>getMethod(tên, kiểu…)</code></td><td>Một thành viên public (tìm cả lớp cha)</td><td>Không</td><td>Có</td></tr>
<tr><td><code>getDeclaredField(tên)</code>, <code>getDeclaredMethod(tên, kiểu…)</code></td><td>Một thành viên của riêng lớp này</td><td>Có</td><td>Không</td></tr>
</tbody>
</table>
<p>Chạy tệp <code>01-class-member.java</code> — lớp <code>Lab</code> có trường public static, trường private, trường protected, hai hàm khởi tạo, hàm public, hàm private, hàm static:</p>
<pre><code class="language-java">import java.lang.reflect.*;
import java.util.*;

class XemLop {
    public static void main(String[] args) throws Exception {
        // 3 cach lay Class
        Class&lt;?&gt; c1 = Lab.class;
        Class&lt;?&gt; c2 = new Lab().getClass();
        Class&lt;?&gt; c3 = Class.forName("Lab");
        System.out.println("3 cach cung 1 Class? " + (c1 == c2 &amp;&amp; c2 == c3));
        System.out.println("getName=" + c1.getName() + " simple=" + c1.getSimpleName());

        System.out.println("--- getFields (chi public, ke ca ke thua) ---");
        for (Field f : c1.getFields()) System.out.println(f);
        System.out.println("--- getDeclaredFields (moi muc truy cap, chi lop nay) ---");
        for (Field f : c1.getDeclaredFields()) System.out.println(f);

        System.out.println("--- getDeclaredConstructors ---");
        for (Constructor&lt;?&gt; k : c1.getDeclaredConstructors()) System.out.println(k);

        System.out.println("--- getDeclaredMethods (sap xep theo ten cho on dinh) ---");
        Method[] ms = c1.getDeclaredMethods();
        Arrays.sort(ms, Comparator.comparing(Method::getName));
        for (Method m : ms) System.out.println(m);

        System.out.println("--- getMethods (public, KE CA Object) ---");
        List&lt;String&gt; ten = new ArrayList&lt;&gt;();
        for (Method m : c1.getMethods()) ten.add(m.getName());
        Collections.sort(ten);
        System.out.println(ten);

        System.out.println("--- dung thu ---");
        Lab lab = (Lab) c1.getConstructor(String.class, int.class).newInstance("Cuong", 9);
        Method chao = c1.getMethod("chao", String.class);
        System.out.println(chao.invoke(lab, "ban"));
        Method tao = c1.getMethod("tao");
        System.out.println("static invoke(null) -&gt; " + ((Lab) tao.invoke(null)).ten);
        Field diem = c1.getDeclaredField("diem");
        try { diem.getInt(lab); }
        catch (IllegalAccessException e) { System.out.println("doc diem khi chua setAccessible: " + e.getMessage()); }
        try { c1.getMethod("khongCo"); }
        catch (NoSuchMethodException e) { System.out.println("NoSuchMethodException: " + e.getMessage()); }
    }
}

class Lab {
    public static final String MON = "LAB211";
    private int diem = 8;
    protected String ten;
    public Lab() { this.ten = "mac-dinh"; }
    public Lab(String ten, int diem) { this.ten = ten; this.diem = diem; }
    public String chao(String ai) { return "Chao " + ai + " tu " + ten; }
    private int nhanDoi() { return diem * 2; }
    public static Lab tao() { return new Lab("tao-tinh", 1); }
}
</code></pre>
<p>Kết quả (đúng như chạy thật):</p>
<div class="out">3 cach cung 1 Class? true
getName=Lab simple=Lab
--- getFields (chi public, ke ca ke thua) ---
public static final java.lang.String Lab.MON
--- getDeclaredFields (moi muc truy cap, chi lop nay) ---
public static final java.lang.String Lab.MON
private int Lab.diem
protected java.lang.String Lab.ten
--- getDeclaredConstructors ---
public Lab()
public Lab(java.lang.String,int)
--- getDeclaredMethods (sap xep theo ten cho on dinh) ---
public java.lang.String Lab.chao(java.lang.String)
private int Lab.nhanDoi()
public static Lab Lab.tao()
--- getMethods (public, KE CA Object) ---
[chao, equals, getClass, hashCode, notify, notifyAll, tao, toString, wait, wait, wait]
--- dung thu ---
Chao ban tu Cuong
static invoke(null) -&gt; tao-tinh
doc diem khi chua setAccessible: class XemLop cannot access a member of class Lab with modifiers "private"
NoSuchMethodException: Lab.khongCo()</div>
<p>Đọc kỹ ba chỗ. (1) <code>getFields()</code> chỉ ra <code>MON</code> — <code>diem</code> (private) và <code>ten</code> (protected) biến mất. (2) <code>getMethods()</code> in thêm <code>equals</code>, <code>hashCode</code>, <code>wait</code>… vì chúng là public của <code>Object</code>, còn <code>nhanDoi</code> (private) thì không có. (3) Đọc <code>diem</code> khi chưa mở khoá thì <strong><code>IllegalAccessException</code></strong>: <code>getDeclaredField</code> <em>cho bạn thấy</em> trường private, nhưng <em>không cho bạn dùng</em> — cho dùng là việc của <code>setAccessible</code> (mục 4).</p>
<div class="callout warn"><p><strong>Đừng tin thứ tự các dòng.</strong> Trong mã demo, <code>getDeclaredMethods</code> và <code>getMethods</code> được <em>tự sắp xếp theo tên</em> trước khi in (để output ổn định giữa các lần chạy); còn <code>getDeclaredFields</code> và <code>getDeclaredConstructors</code> in đúng thứ tự JDK trả về — trông giống thứ tự khai báo, nhưng đó chỉ là điều ta <em>quan sát được</em> trên JDK 21.0.9. Javadoc không hứa thứ tự của <code>getDeclaredFields</code>/<code>getDeclaredMethods</code>; đừng dựa vào nó, <code>record</code> thì dùng <code>getRecordComponents()</code> (mục 8).</p></div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k"><code>Class</code> — hồ sơ lớp</span><span class="lz-v">Một đối tượng cho mỗi lớp (theo từng class loader). Nơi bắt đầu mọi thứ: <code>getName()</code>, <code>getSuperclass()</code>, <code>isRecord()</code>…</span></div>
<div class="lz-layer"><span class="lz-k"><code>Field</code> — một trường</span><span class="lz-v"><code>get(obj)</code>, <code>set(obj, v)</code>, <code>getInt</code>… Biết tên, kiểu, modifier (<code>private</code>, <code>final</code>, <code>static</code>).</span></div>
<div class="lz-layer"><span class="lz-k"><code>Method</code> — một hàm</span><span class="lz-v"><code>invoke(obj, args…)</code>; hàm static truyền <code>null</code> làm đối tượng. Kiểu tham số/kiểu trả về/exception khai báo.</span></div>
<div class="lz-layer"><span class="lz-k"><code>Constructor</code> — một hàm khởi tạo</span><span class="lz-v"><code>newInstance(args…)</code> — cách tạo đối tượng khi chỉ có tên lớp (Spring, Hibernate, Jackson làm đúng việc này).</span></div>
</div>

<h3>3. Những bẫy làm hỏng buổi đầu dùng reflection</h3>
<p>Tệp <code>09-bay.java</code> gom năm lỗi mà người mới (và cả code review) hay gặp (nhắc lại từ mục 2: đừng dựa vào thứ tự mà <code>getDeclaredFields()</code>/<code>getDeclaredMethods()</code> trả về — Javadoc không hứa):</p>
<pre><code class="language-java">import java.lang.reflect.*;
import java.util.*;

class Bay {
    static class Cha { private String bi() { return "bi mat cua Cha"; } public static final int HANG = 1; }
    static class Con extends Cha { }
    public String chao(int n) { return "chao " + n; }
    public String them(List&lt;String&gt; ds) { return "ds=" + ds; }

    public static void main(String[] args) throws Exception {
        // 1. int.class khac Integer.class
        try { Bay.class.getMethod("chao", Integer.class); }
        catch (NoSuchMethodException e) { System.out.println("1. getMethod(Integer.class): NoSuchMethodException " + e.getMessage()); }
        System.out.println("1. getMethod(int.class): " + Bay.class.getMethod("chao", int.class).invoke(new Bay(), Integer.valueOf(5)));

        // 2. getDeclaredMethod chi thay lop NAY; phai tu leo len lop cha
        try { Con.class.getDeclaredMethod("bi"); }
        catch (NoSuchMethodException e) { System.out.println("2. Con.getDeclaredMethod(bi): NoSuchMethodException " + e.getMessage()); }
        Method bi = Con.class.getSuperclass().getDeclaredMethod("bi");
        bi.setAccessible(true);
        System.out.println("2. leo len lop cha: " + bi.invoke(new Con()));

        // 3. generics bi xoa: tham so la List, khong phai List&lt;String&gt;
        Method them = Bay.class.getMethod("them", List.class);
        System.out.println("3. getParameterTypes = " + Arrays.toString(them.getParameterTypes())
                + " ; getGenericParameterTypes = " + Arrays.toString(them.getGenericParameterTypes()));
        System.out.println("3. truyen List&lt;Integer&gt; van chay: " + them.invoke(new Bay(), List.of(1, 2)));

        // 4. truong static final: setAccessible cung khong cuu
        Field h = Cha.class.getField("HANG");
        h.setAccessible(true);
        try { h.setInt(null, 2); }
        catch (IllegalAccessException e) { System.out.println("4. " + e.getMessage()); }

        // 5. khong ton tai
        try { Class.forName("khong.co.lop.Nay"); }
        catch (ClassNotFoundException e) { System.out.println("5. ClassNotFoundException: " + e.getMessage()); }
    }
}</code></pre>
<div class="out">1. getMethod(Integer.class): NoSuchMethodException Bay.chao(java.lang.Integer)
1. getMethod(int.class): chao 5
2. Con.getDeclaredMethod(bi): NoSuchMethodException Bay$Con.bi()
2. leo len lop cha: bi mat cua Cha
3. getParameterTypes = [interface java.util.List] ; getGenericParameterTypes = [java.util.List&lt;java.lang.String&gt;]
3. truyen List&lt;Integer&gt; van chay: ds=[1, 2]
4. Can not set static final int field Bay$Cha.HANG to (int)2
5. ClassNotFoundException: khong.co.lop.Nay</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>getMethod("chao", Integer.class)</code> không tìm thấy hàm <code>chao(int)</code>.</strong> Với reflection, <code>int.class</code> và <code>Integer.class</code> là <strong>hai kiểu khác nhau</strong> (dòng 1 của output: <code>NoSuchMethodException</code>). Nhưng khi <em>gọi</em>, truyền <code>Integer.valueOf(5)</code> cho tham số <code>int</code> thì được — reflection tự mở hộp. Tương tự, <code>getDeclaredMethod</code> trên lớp con <strong>không thấy</strong> hàm private của lớp cha (dòng 2): phải tự <code>getSuperclass()</code> rồi tìm lại. Và <code>getParameterTypes()</code> cho <code>List</code>, còn <code>List&lt;String&gt;</code> chỉ có ở <code>getGenericParameterTypes()</code> — truyền <code>List&lt;Integer&gt;</code> vào vẫn chạy (dòng 3), vì kiểu generic đã bị xoá khi chạy (bài 4.1).</p></div>
<p>Lỗi thứ năm đáng một đoạn riêng: <strong>hàm bên trong ném exception thì bạn không bắt được nó trực tiếp</strong>. Tệp <code>04-ben-trong-invoke.java</code> gọi một hàm luôn ném <code>IllegalStateException</code>:</p>
<pre><code class="language-java">import java.lang.reflect.*;
import java.util.*;

class BenTrongInvoke {
    public static class Svc {
        public void hong() { throw new IllegalStateException("loi that su cua ham hong()"); }
    }

    public static void main(String[] args) throws Exception {
        Class&lt;?&gt; c = Svc.class;
        // (1) Moi lan hoi Method/Field, JDK tra ve BAN SAO
        Method m1 = c.getMethod("hong"), m2 = c.getMethod("hong");
        System.out.println("getMethod 2 lan: cung doi tuong? " + (m1 == m2) + ", equals? " + m1.equals(m2));
        System.out.println("getDeclaredMethods 2 lan: cung mang? " + (c.getDeclaredMethods() == c.getDeclaredMethods()));

        // (2) Ham bi goi nem exception -&gt; InvocationTargetException boc ngoai
        try {
            m1.invoke(new Svc());
        } catch (InvocationTargetException e) {
            System.out.println("bat: " + e);
            System.out.println("getCause: " + e.getCause());
            System.out.println("--- stack trace cua nguyen nhan (cat bot) ---");
            StackTraceElement[] st = e.getCause().getStackTrace();
            for (int i = 0; i &lt; Math.min(st.length, 6); i++) System.out.println("  at " + st[i]);
        }
        // (3) Sai doi so
        try { m1.invoke("khong phai Svc"); }
        catch (Exception e) { System.out.println(e.getClass().getSimpleName() + ": " + e.getMessage()); }
        try { c.getMethod("hong").invoke(new Svc(), 1, 2); }
        catch (Exception e) { System.out.println(e.getClass().getSimpleName() + ": " + e.getMessage()); }
    }
}</code></pre>
<div class="out">getMethod 2 lan: cung doi tuong? false, equals? true
getDeclaredMethods 2 lan: cung mang? false
bat: java.lang.reflect.InvocationTargetException
getCause: java.lang.IllegalStateException: loi that su cua ham hong()
--- stack trace cua nguyen nhan (cat bot) ---
  at BenTrongInvoke$Svc.hong(04-ben-trong-invoke.java:6)
  at java.base/jdk.internal.reflect.DirectMethodHandleAccessor.invoke(DirectMethodHandleAccessor.java:103)
  at java.base/java.lang.reflect.Method.invoke(Method.java:580)
  at BenTrongInvoke.main(04-ben-trong-invoke.java:18)
  at java.base/jdk.internal.reflect.DirectMethodHandleAccessor.invoke(DirectMethodHandleAccessor.java:103)
  at java.base/java.lang.reflect.Method.invoke(Method.java:580)
IllegalArgumentException: object is not an instance of declaring class
IllegalArgumentException: wrong number of arguments: 2 expected: 0</div>
<p><code>Method.invoke</code> luôn bọc lỗi của hàm đích trong <strong><code>InvocationTargetException</code></strong>; lỗi thật nằm ở <code>getCause()</code>. Framework nào cũng có đoạn "mở bọc" này, và <a href="/courses/spring-boot/learn?lessonSlug=sb-3-5-proxy-aop">proxy giao dịch ở Spring Boot 3.5</a> cũng vậy. Sai số đối số hay sai đối tượng thì ra <code>IllegalArgumentException</code> (hai dòng cuối).</p>

<h3>4. setAccessible, InaccessibleObjectException và module</h3>
<p><code>private</code> chỉ là một <strong>quy ước kiểm tra</strong>: trình biên dịch từ chối, và lúc chạy <code>Field.get</code> từ chối. <code>setAccessible(true)</code> nói với JVM "tôi biết, cho tôi qua". Trên lớp của bạn, nó luôn thành công — nhưng với lớp của JDK thì <strong>từ Java 16 là không</strong>. Chạy <code>02-set-accessible.java</code>:</p>
<pre><code class="language-java">import java.lang.reflect.*;
import java.util.*;

class SetAccessible {
    public static void main(String[] args) throws Exception {
        // 1) Lop cua ban (module khong ten): private van mo duoc
        Field diem = The.class.getDeclaredField("diem");
        The the = new The();
        diem.setAccessible(true);
        diem.setInt(the, 10);
        System.out.println("lop cua ban: diem = " + diem.getInt(the));

        // 2) Lop cua JDK: ArrayList.elementData (private) trong module java.base
        List&lt;String&gt; ds = new ArrayList&lt;&gt;(List.of("a", "b", "c"));
        Field ed = ArrayList.class.getDeclaredField("elementData");
        Module base = ArrayList.class.getModule();
        Module toi = SetAccessible.class.getModule();
        System.out.println("ArrayList thuoc module: " + base.getName() + ", toi thuoc: " + toi
                + " (ten=" + toi.getName() + ", named=" + toi.isNamed() + ")");
        System.out.println("java.base mo 'java.util' cho toi (open)?     " + base.isOpen("java.util", toi));
        System.out.println("java.base xuat 'java.util' cho toi (export)? " + base.isExported("java.util", toi));
        System.out.println("canAccess elementData truoc khi mo? " + ed.canAccess(ds));
        System.out.println("trySetAccessible: " + ed.trySetAccessible());
        try {
            ed.setAccessible(true);
        } catch (InaccessibleObjectException e) {
            System.out.println(e.getClass().getName());
            System.out.println(e.getMessage());
        }
        // 3) Lop cua JDK nhung THANH VIEN public thi khong can mo
        System.out.println("public method van goi duoc: " + ArrayList.class.getMethod("size").invoke(ds));
        // 4) Neu da --add-opens thi mo duoc
        if (ed.trySetAccessible()) {
            Object[] arr = (Object[]) ed.get(ds);
            System.out.println("da mo duoc! elementData.length = " + arr.length + ", phan tu dau = " + arr[0]);
        }
    }
}

class The { private int diem = 1; }</code></pre>
<div class="out">lop cua ban: diem = 10
ArrayList thuoc module: java.base, toi thuoc: unnamed module @4a22f9e2 (ten=null, named=false)
java.base mo 'java.util' cho toi (open)?     false
java.base xuat 'java.util' cho toi (export)? true
canAccess elementData truoc khi mo? false
trySetAccessible: false
java.lang.reflect.InaccessibleObjectException
Unable to make field transient java.lang.Object[] java.util.ArrayList.elementData accessible: module java.base does not "opens java.util" to unnamed module @4a22f9e2
public method van goi duoc: 3</div>
<p>Hai kết quả trái ngược trong một chương trình: <code>The.diem</code> (lớp của bạn, nằm trong <strong>unnamed module</strong> — "module không tên", nơi mọi lớp trên classpath được gom vào) mở được; <code>ArrayList.elementData</code> thì <strong>không</strong>: <em>"module java.base does not "opens java.util" to unnamed module"</em>. Ba động từ cần phân biệt:</p>
<div class="kv-grid">
<div class="kv"><span class="k"><code>exports p</code> (xuất gói)</span><span class="v">Lớp <strong>public</strong> và thành viên <strong>public</strong> của gói <code>p</code> dùng được từ module khác — lúc biên dịch lẫn lúc chạy. Không cho đụng vào private.</span></div>
<div class="kv"><span class="k"><code>opens p</code> (mở gói)</span><span class="v">Cho phép <strong>reflection sâu</strong>: <code>setAccessible(true)</code> vào cả thành viên private/protected của gói <code>p</code> lúc chạy.</span></div>
<div class="kv"><span class="k"><code>--add-opens m/p=X</code></span><span class="v">Cờ dòng lệnh mở gói <code>p</code> của module <code>m</code> cho <code>X</code> — "mở cửa tạm" mà không sửa module (<code>X</code> = tên module hoặc <code>ALL-UNNAMED</code>).</span></div>
<div class="kv"><span class="k"><code>--add-exports</code>, <code>--add-reads</code></span><span class="v">Xuất thêm một gói / cho module này "đọc" module kia. Khác <code>opens</code>: <strong>không</strong> cho reflection vào private.</span></div>
</div>
<p>Chạy lại cùng chương trình với cờ mở cửa:</p>
<pre><code class="language-bash">java --add-opens java.base/java.util=ALL-UNNAMED 02-set-accessible.java</code></pre>
<div class="out">lop cua ban: diem = 10
ArrayList thuoc module: java.base, toi thuoc: unnamed module @3e92efc3 (ten=null, named=false)
java.base mo 'java.util' cho toi (open)?     true
java.base xuat 'java.util' cho toi (export)? true
canAccess elementData truoc khi mo? false
trySetAccessible: true
public method van goi duoc: 3
da mo duoc! elementData.length = 3, phan tu dau = a</div>
<p>Lần này <code>trySetAccessible</code> trả về <code>true</code> và đọc được <code>elementData</code>. Chú ý dòng <code>open … ? true</code> khác với lần trước; còn chuỗi <code>@…</code> sau chữ <code>unnamed module</code> là mã băm đối tượng, <strong>mỗi lần chạy mỗi khác</strong>. Cũng để ý: hàm <strong>public</strong> như <code>size()</code> vẫn gọi được không cần mở gì — vì gói <code>java.util</code> được <em>exports</em>, chỉ không được <em>opens</em>.</p>

<h4>Module của chính bạn: cùng luật</h4>
<p>Luật này không riêng JDK. Thư mục <code>mod/</code> có hai module: <code>app.model</code> (lớp <code>Student</code> có trường <code>private String name</code>, <code>module-info</code> chỉ <code>exports model;</code>) và <code>app.main</code> (dùng reflection đọc <code>name</code>, rồi thử thêm <code>MethodHandles.privateLookupIn</code> để đọc cùng trường đó).</p>
<p>Ba tệp nguồn và bốn lệnh (đặt trong một thư mục trống, theo cấu trúc <code>src-model/module-info.java</code>, <code>src-model/model/Student.java</code>, <code>src-main/module-info.java</code>, <code>src-main/main/Main.java</code>):</p>
<pre><code class="language-java">package model;

public class Student {
    private String name = "Cuong";
    public String hello() { return "hello " + name; }
}</code></pre>
<pre><code class="language-java">module app.model {
    exports model;          // KHONG co "opens model"
}</code></pre>
<pre><code class="language-java">package main;

import java.lang.reflect.*;

public class Main {
    public static void main(String[] args) throws Exception {
        Class&lt;?&gt; c = Class.forName("model.Student");
        Object s = c.getDeclaredConstructor().newInstance();
        Module m = c.getModule();
        System.out.println("Student thuoc module " + m.getName() + "; open 'model' cho " + Main.class.getModule().getName() + "? "
                + m.isOpen("model", Main.class.getModule()) + "; exported? " + m.isExported("model", Main.class.getModule()));
        System.out.println("public hello(): " + c.getMethod("hello").invoke(s));
        Field f = c.getDeclaredField("name");
        try {
            f.setAccessible(true);
            System.out.println("doc private name = " + f.get(s));
        } catch (InaccessibleObjectException e) {
            System.out.println(e.getMessage());
        }
        try {
            var pl = java.lang.invoke.MethodHandles.privateLookupIn(c, java.lang.invoke.MethodHandles.lookup());
            System.out.println("privateLookupIn OK: " + pl.findGetter(c, "name", String.class).invoke(s));
        } catch (IllegalAccessException e) {
            System.out.println("privateLookupIn: IllegalAccessException: " + e.getMessage());
        } catch (Throwable t) {
            System.out.println("privateLookupIn: " + t);
        }
    }
}</code></pre>
<pre><code class="language-bash">mkdir -p out/app.model out/app.main
javac -d out/app.model src-model/module-info.java src-model/model/Student.java
javac -p out -d out/app.main src-main/module-info.java src-main/main/Main.java
java -p out -m app.main/main.Main
java --add-opens app.model/model=app.main -p out -m app.main/main.Main</code></pre>
<div class="out">$ java -p out -m app.main/main.Main   (app.model chi exports)
Student thuoc module app.model; open 'model' cho app.main? false; exported? true
public hello(): hello Cuong
Unable to make field private java.lang.String model.Student.name accessible: module app.model does not "opens model" to module app.main
privateLookupIn: IllegalAccessException: module app.model does not open model to module app.main

$ java --add-opens app.model/model=app.main -p out -m app.main/main.Main
Student thuoc module app.model; open 'model' cho app.main? true; exported? true
public hello(): hello Cuong
doc private name = Cuong
privateLookupIn OK: Cuong

module app.model {
    exports model;
    opens model;
}
$ java -p out -m app.main/main.Main   (app.model co opens model)
Student thuoc module app.model; open 'model' cho app.main? true; exported? true
public hello(): hello Cuong
doc private name = Cuong
privateLookupIn OK: Cuong</div>
<p>Ba lần chạy cho cùng một mã <code>Main</code>: chỉ <code>exports</code> ⇒ bị chặn; thêm <code>--add-opens app.model/model=app.main</code> ⇒ qua; sửa <code>module-info</code> thêm <code>opens model;</code> ⇒ qua mà không cần cờ. Cách làm "đúng bài" cho thư viện của bạn là <code>opens</code> <em>có chủ đích</em> (có thể <code>opens model to app.main</code> — chỉ mở cho đúng một module).</p>
<div class="callout warn"><p><strong>Còn <code>Lookup</code>/<code>privateLookupIn</code> thì sao?</strong> Hai dòng <code>privateLookupIn</code> ở output trên trả lời: khi <code>app.model</code> chỉ <code>exports</code>, <code>privateLookupIn(Student.class, lookup())</code> ném <strong><code>IllegalAccessException: module app.model does not open model to module app.main</code></strong>; khi có <code>--add-opens</code> hoặc <code>opens model;</code> thì qua và đọc được <code>name</code>. Nghĩa là <code>MethodHandle</code> <em>không</em> phải đường vòng quanh luật module — nó chịu cùng luật <code>opens</code> như <code>setAccessible</code>. Phạm vi của bằng chứng: chạy trên JDK 21.0.9 với module có tên tự dựng; ở mục 6, <code>privateLookupIn(Kin.class, …)</code> chạy được chỉ vì mọi lớp ở đó cùng nằm trong unnamed module (classpath), nơi mọi gói đều mở.</p></div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Java 8 trở về trước — không có module</div><div class="lz-nsub">Mọi <code>private</code> đều mở được bằng <code>setAccessible(true)</code>, kể cả của JDK. Rất nhiều thư viện đã quen đọc ruột JDK (và bạn thi PRO192 trên JDK 8 nên chưa gặp lỗi này).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">JDK 9 — module hệ thống (JEP 261)</div><div class="lz-nsub">JDK chia thành module; <code>--illegal-access=permit</code> là mặc định: vẫn cho truy cập "bất hợp pháp" nhưng <strong>in cảnh báo</strong> lần đầu.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">JDK 16 — đóng gói mạnh theo mặc định (JEP 396)</div><div class="lz-nsub">Mặc định chuyển sang <strong>từ chối</strong>; muốn mở phải khai báo <code>--add-opens</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">JDK 17 — bỏ cờ nới lỏng (JEP 403)</div><div class="lz-nsub">Cờ <code>--illegal-access</code> bị gỡ; chỉ còn <code>--add-opens</code>/<code>--add-exports</code> theo từng gói.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "chạy được trên JDK 8, vỡ trên JDK 17".</strong> Dự án nâng JDK, ứng dụng khởi động xong thì ném <code>InaccessibleObjectException</code> từ một thư viện cũ đang cố <code>setAccessible</code> lên lớp của <code>java.base</code>. Đừng tìm cờ <code>--illegal-access</code> (đã bị gỡ ở JDK 17). Cách xử lý theo thứ tự: (1) nâng phiên bản thư viện; (2) nếu chưa thể, thêm <code>--add-opens</code> <em>đúng gói trong thông báo lỗi</em> và ghi chú lý do; (3) không bao giờ mở cả <code>java.base</code> bừa bãi.</p></div>
<p>Một hack nổi tiếng chứng minh cho "không phải mọi thứ đều bị đóng": lấy <code>sun.misc.Unsafe</code> bằng reflection. Tệp <code>10-dung-unsafe.java</code> làm điều đó và vẫn chạy trên JDK 21 vì module <code>jdk.unsupported</code> cố ý mở gói <code>sun.misc</code> để thư viện cũ không chết đột ngột. Công cụ <code>jdeps --jdk-internals</code> quét lớp đã biên dịch để <em>báo trước</em> bạn:</p>
<div class="out">build2 -&gt; jdk.unsupported
   DungUnsafe                                         -&gt; sun.misc.Unsafe                                    JDK internal API (jdk.unsupported)
…
JDK Internal API                         Suggested Replacement
----------------                         ---------------------
sun.misc.Unsafe                          See https://openjdk.org/jeps/260</div>
<p>Dòng cuối trỏ tới JEP 260. Về sau JDK 24 còn thêm cảnh báo khi dùng phương thức truy cập bộ nhớ của <code>sun.misc.Unsafe</code> (JEP 498) — tín hiệu rõ ràng: đừng xây thứ mới trên nó.</p>

<h3>5. Chi phí của reflection: đo thật, đừng đoán</h3>
<p>Câu "reflection chậm" đúng một nửa. Nó gồm <strong>bốn khoản chi phí khác nhau</strong>, và mỗi khoản có cách chữa riêng:</p>
<table>
<thead><tr><th>Khoản chi phí</th><th>Xảy ra khi nào</th><th>Cách giảm</th></tr></thead>
<tbody>
<tr><td><strong>Tra cứu</strong> (<code>getDeclaredMethod</code>, <code>forName</code>)</td><td>Mỗi lần bạn hỏi tên → <code>Method</code></td><td>Tra <strong>một lần</strong> lúc khởi động, giữ trong biến/<code>Map</code></td></tr>
<tr><td><strong>Kiểm quyền</strong></td><td>Mỗi <code>invoke</code> (nếu chưa <code>setAccessible</code>)</td><td>Gọi <code>setAccessible(true)</code> một lần khi tạo</td></tr>
<tr><td><strong>Đóng gói tham số</strong> (boxing + mảng <code>Object[]</code>)</td><td>Mỗi lần <code>invoke(obj, args…)</code></td><td><code>MethodHandle</code> với <code>invokeExact</code> (không boxing)</td></tr>
<tr><td><strong>JIT khó "nhìn xuyên"</strong></td><td>Trình biên dịch JIT không biết đích gọi là hàm nào ⇒ khó nhúng (inline) hàm đích</td><td><code>MethodHandle</code> giữ trong <code>static final</code> ⇒ JIT coi là hằng số</td></tr>
</tbody>
</table>
<p>Tệp <code>03-chi-phi.java</code> đo năm cách gọi cùng một hàm nhỏ <code>int tang(int x)</code> (mỗi cách 20 triệu lần, khởi động trước, lấy lần tốt nhất trong 5 lần; riêng cách "tra mỗi lần" chỉ 1 triệu lần vì chậm hơn). Chạy ba lần liên tiếp:</p>
<pre><code class="language-java">import java.lang.invoke.*;
import java.lang.reflect.Method;

class ChiPhi {
    static class Diem { int v = 3; int tang(int x) { return x + v; } }

    static final Diem D = new Diem();
    static final Method M_FINAL;
    static final MethodHandle MH_FINAL;
    static Method m_thuong;
    static MethodHandle mh_thuong;
    static {
        try {
            M_FINAL = Diem.class.getDeclaredMethod("tang", int.class);
            MH_FINAL = MethodHandles.lookup().findVirtual(Diem.class, "tang", MethodType.methodType(int.class, int.class));
            m_thuong = M_FINAL; mh_thuong = MH_FINAL;
        } catch (Exception e) { throw new ExceptionInInitializerError(e); }
    }

    static final int N = 20_000_000;
    static long sink;

    static long truc_tiep() { long s = 0; for (int i = 0; i &lt; N; i++) s += D.tang(i); return s; }
    static long method_cache() throws Throwable { long s = 0; for (int i = 0; i &lt; N; i++) s += (int) M_FINAL.invoke(D, i); return s; }
    static long method_thuong() throws Throwable { long s = 0; for (int i = 0; i &lt; N; i++) s += (int) m_thuong.invoke(D, i); return s; }
    static long mh_final() throws Throwable { long s = 0; for (int i = 0; i &lt; N; i++) s += (int) MH_FINAL.invokeExact(D, i); return s; }
    static long mh_thuong_() throws Throwable { long s = 0; for (int i = 0; i &lt; N; i++) s += (int) mh_thuong.invokeExact(D, i); return s; }
    static long tra_moi_lan() throws Throwable { long s = 0; for (int i = 0; i &lt; N / 20; i++) s += (int) Diem.class.getDeclaredMethod("tang", int.class).invoke(D, i); return s; }

    interface Th { long chay() throws Throwable; }
    static void do_(String ten, int chia, Th t) throws Throwable {
        for (int i = 0; i &lt; 3; i++) sink += t.chay();            // khoi dong (warm-up)
        long best = Long.MAX_VALUE;
        for (int i = 0; i &lt; 5; i++) { long t0 = System.nanoTime(); sink += t.chay(); best = Math.min(best, System.nanoTime() - t0); }
        System.out.printf("%-34s %6.2f ns/lan goi%n", ten, best / (double) (N / chia));
    }

    public static void main(String[] a) throws Throwable {
        do_("goi truc tiep D.tang(i)", 1, ChiPhi::truc_tiep);
        do_("Method.invoke (static final, cache)", 1, ChiPhi::method_cache);
        do_("Method.invoke (bien thuong, cache)", 1, ChiPhi::method_thuong);
        do_("MethodHandle.invokeExact (static final)", 1, ChiPhi::mh_final);
        do_("MethodHandle.invokeExact (bien thuong)", 1, ChiPhi::mh_thuong_);
        do_("getDeclaredMethod roi invoke, MOI LAN", 20, ChiPhi::tra_moi_lan);
        System.out.println("(sink=" + (sink != 0) + ")");
    }
}</code></pre>
<div class="out">--- lan 1
goi truc tiep D.tang(i)              0.64 ns/lan goi
Method.invoke (static final, cache)   3.51 ns/lan goi
Method.invoke (bien thuong, cache)   7.43 ns/lan goi
MethodHandle.invokeExact (static final)   0.64 ns/lan goi
MethodHandle.invokeExact (bien thuong)   2.64 ns/lan goi
getDeclaredMethod roi invoke, MOI LAN  31.47 ns/lan goi
(sink=true)
--- lan 2
goi truc tiep D.tang(i)              0.66 ns/lan goi
Method.invoke (static final, cache)   3.52 ns/lan goi
Method.invoke (bien thuong, cache)   7.32 ns/lan goi
MethodHandle.invokeExact (static final)   0.66 ns/lan goi
MethodHandle.invokeExact (bien thuong)   2.65 ns/lan goi
getDeclaredMethod roi invoke, MOI LAN  31.18 ns/lan goi
(sink=true)
--- lan 3
goi truc tiep D.tang(i)              0.66 ns/lan goi
Method.invoke (static final, cache)   3.62 ns/lan goi
Method.invoke (bien thuong, cache)   7.31 ns/lan goi
MethodHandle.invokeExact (static final)   0.66 ns/lan goi
MethodHandle.invokeExact (bien thuong)   2.71 ns/lan goi
getDeclaredMethod roi invoke, MOI LAN  31.78 ns/lan goi
(sink=true)</div>
<p>Đọc <em>thứ tự</em> (số cụ thể là của máy soạn; ba lần chạy cho kết quả rất gần nhau): gọi trực tiếp ≈ 0,6 ns; <code>MethodHandle</code> trong <code>static final</code> <strong>ngang gọi trực tiếp</strong> <em>trong benchmark thu nhỏ này</em> (hàm đích cực nhỏ, có vẻ JIT nhúng hẳn vào — ta không kiểm bằng công cụ); <code>MethodHandle</code> trong biến thường ≈ 2,7 ns; <code>Method.invoke</code> đã cache ≈ 3,5 ns khi nằm trong <code>static final</code> và ≈ 7,3 ns khi nằm trong biến thường; còn <strong>tra lại <code>Method</code> mỗi lần ≈ 31 ns</strong> — khoản đắt nhất, và là khoản bạn tự tránh được.</p>
<div class="callout warn"><p><strong>Đọc con số cho đúng.</strong> Đây là vòng lặp tự viết (đã khởi động, nhưng không phải JMH — bộ đo chuẩn của OpenJDK, không chạy ở đây): hàm đích cực nhỏ nên phần chênh lệch bị phóng đại, và kết quả đổi theo JDK/CPU. Kết luận có giá trị là <em>thứ tự</em> và <em>cách chữa</em>, không phải "nhanh gấp N lần". Với một request web mất vài mili-giây, vài nano-giây của <code>Method.invoke</code> không phải nút thắt; <strong>tra cứu lặp lại</strong> trong vòng lặp nóng thì có thể.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gọi <code>getDeclaredMethod</code> trong mỗi request.</strong> Hàm này <em>không</em> cache cho bạn: <code>c.getMethod("x") == c.getMethod("x")</code> là <code>false</code> và <code>c.getDeclaredMethods() == c.getDeclaredMethods()</code> cũng <code>false</code> (xem output mục 3: JDK <strong>trả về bản sao mỗi lần</strong>; cơ chế bên trong không được kiểm ở đây — mã nguồn <code>Method.java</code> không có trong bộ nguồn của bài — ta chỉ quan sát hành vi: <code>==</code> là <code>false</code>, <code>equals</code> là <code>true</code>). Hãy giữ <code>Method</code> trong một <code>Map&lt;Class&lt;?&gt;, Method&gt;</code> (nhớ an toàn luồng — <code>ConcurrentHashMap</code>) hoặc <code>static final</code>.</p></div>
<h4>JDK 18 đổi cách Method.invoke hoạt động (JEP 416)</h4>
<p>Trước Java 18, lần gọi đầu của một <code>Method</code> đi qua mã native (viết bằng C++ trong JVM), sau vài lần JVM tự sinh một lớp bytecode riêng để gọi nhanh hơn ("inflation"). <strong>JEP 416</strong> (JDK 18) viết lại toàn bộ core reflection <strong>trên nền method handle</strong>: <code>Method.invoke</code> giờ chuyển cho một <code>MethodHandle</code> bên trong. Bằng chứng ngay trong stack trace của JDK 21 (chạy <code>04-ben-trong-invoke.java</code>, ở mục 3 ta đã thấy cùng stack trace này):</p>
<pre><code class="language-text">  at BenTrongInvoke$Svc.hong(04-ben-trong-invoke.java:6)
  at java.base/jdk.internal.reflect.DirectMethodHandleAccessor.invoke(DirectMethodHandleAccessor.java:103)
  at java.base/java.lang.reflect.Method.invoke(Method.java:580)
  at BenTrongInvoke.main(04-ben-trong-invoke.java:18)</code></pre>
<p>Khung <code>DirectMethodHandleAccessor</code> nằm giữa <code>Method.invoke</code> và hàm của bạn. Với thuộc tính <strong>nội bộ</strong> <code>-Djdk.reflect.useNativeAccessorOnly=true</code> (có trên JDK 21; là chi tiết cài đặt, <em>không</em> phải API ổn định — đừng dùng trong sản phẩm) JDK quay lại đường native, và khung đổi thành <code>NativeAccessor.invoke0(Native Method)</code>:</p>
<div class="out">--- stack trace cua nguyen nhan (cat bot) ---
  at BenTrongInvoke$Svc.hong(04-ben-trong-invoke.java:6)
  at java.base/jdk.internal.reflect.DirectMethodHandleAccessor$NativeAccessor.invoke0(Native Method)
  at java.base/jdk.internal.reflect.DirectMethodHandleAccessor$NativeAccessor.invoke(DirectMethodHandleAccessor.java:225)
  at java.base/java.lang.reflect.Method.invoke(Method.java:580)
  at BenTrongInvoke.main(04-ben-trong-invoke.java:18)
  at java.base/jdk.internal.reflect.DirectMethodHandleAccessor$NativeAccessor.invoke0(Native Method)</div>
<p>(Hai dòng cuối của mỗi stack trace là chính bộ chạy tệp đơn của <code>java</code> gọi <code>main</code> bằng reflection.) Ý nghĩa thực tế: <strong>reflection và method handle nay là cùng một cỗ máy</strong>, nên mọi cải tiến của JIT cho method handle cũng có lợi cho <code>Method.invoke</code>.</p>
<div class="callout ok"><p><strong>So với Node.js:</strong> V8 cũng có "đường nhanh/đường chậm": gọi <code>obj[tenDong]()</code> với tên thay đổi luôn khó tối ưu hơn gọi <code>obj.ham()</code> cố định, vì engine không đoán được đích. Nguyên lý giống nhau: <strong>đích gọi càng cố định thì máy càng tối ưu được</strong> — ở Java, đó là lý do <code>static final MethodHandle</code> có thể nhanh ngang gọi trực tiếp (trong benchmark thu nhỏ ở mục 5, hàm đích nhỏ).</p></div>

<h3>6. MethodHandle: "đường dây trực tiếp" đã kiểm quyền từ lúc nối</h3>
<p>Liên tưởng: <code>Method.invoke</code> giống <strong>gọi tổng đài và đọc số máy lẻ mỗi lần</strong>, nhân viên trực kiểm tra bạn có quyền không rồi nối. <code>MethodHandle</code> giống <strong>một đường dây nội bộ đã nối sẵn</strong>: quyền được kiểm <em>một lần</em> lúc nối (qua đối tượng <code>Lookup</code> — "tấm thẻ ra vào" ghi lại bạn từ lớp nào đến), sau đó nhấc máy là gọi. Một <code>MethodHandle</code> mô tả bằng <strong><code>MethodType</code></strong> (kiểu hàm: tham số + kiểu trả về), và nhận <em>cả đối tượng nhận lệnh làm tham số đầu tiên</em>. Chạy <code>05-methodhandle.java</code>:</p>
<pre><code class="language-java">import java.lang.invoke.*;
import java.util.*;

class MhDemo {
    static class Lab {
        private int diem = 8;
        String ten;
        Lab(String ten) { this.ten = ten; }
        String chao(String ai) { return "Chao " + ai + " tu " + ten; }
        static int cong(int a, int b) { return a + b; }
        private String bimat() { return "bi mat cua " + ten; }
    }

    public static void main(String[] args) throws Throwable {
        MethodHandles.Lookup lk = MethodHandles.lookup();   // "the" cua lop MhDemo: quyen truy cap duoc chot LUC TAO

        MethodType mtChao = MethodType.methodType(String.class, String.class);
        System.out.println("MethodType: " + mtChao);

        MethodHandle chao = lk.findVirtual(Lab.class, "chao", mtChao);
        MethodHandle cong = lk.findStatic(Lab.class, "cong", MethodType.methodType(int.class, int.class, int.class));
        MethodHandle ctor = lk.findConstructor(Lab.class, MethodType.methodType(void.class, String.class));
        System.out.println("chao.type() = " + chao.type());   // receiver thanh tham so dau
        System.out.println("cong.type() = " + cong.type());
        System.out.println("ctor.type() = " + ctor.type());

        Lab lab = (Lab) ctor.invokeExact("Cuong");
        String s = (String) chao.invokeExact(lab, "ban");
        int t = (int) cong.invokeExact(3, 4);
        System.out.println(s + " | cong = " + t);

        // invokeExact kiem tra KIEU CHINH XAC tai noi goi
        try {
            Object o = chao.invokeExact(lab, "ban");   // tra ve Object chu khong phai String
        } catch (WrongMethodTypeException e) { System.out.println("invokeExact sai kieu: " + e.getMessage()); }
        Object o2 = chao.invoke(lab, "ban");           // invoke tu thich nghi (asType)
        System.out.println("invoke() thich nghi duoc: " + o2);

        // ghep: bindTo, insertArguments
        MethodHandle chaoLab = chao.bindTo(lab);                       // (String)String
        MethodHandle cong10 = MethodHandles.insertArguments(cong, 0, 10); // (int)int
        System.out.println("chaoLab.type() = " + chaoLab.type() + " -&gt; " + (String) chaoLab.invokeExact("Lan"));
        System.out.println("cong10.type()  = " + cong10.type() + " -&gt; " + (int) cong10.invokeExact(5));

        // private trong lop long nhau (cung "nest") -&gt; Lookup cua MhDemo thay duoc (JEP 181)
        MethodHandle bimat0 = lk.findVirtual(Lab.class, "bimat", MethodType.methodType(String.class));
        System.out.println("private trong lop long nhau, lookup thuong: " + (String) bimat0.invokeExact(lab));
        // private o lop TOP-LEVEL khac -&gt; Lookup thuong KHONG thay
        Kin kin = new Kin();
        try { lk.findVirtual(Kin.class, "riengTu", MethodType.methodType(String.class)); }
        catch (IllegalAccessException e) { System.out.println("findVirtual private lop khac: " + e.getMessage()); }
        MethodHandles.Lookup pl = MethodHandles.privateLookupIn(Kin.class, lk);
        MethodHandle rieng = pl.findVirtual(Kin.class, "riengTu", MethodType.methodType(String.class));
        System.out.println("privateLookupIn: " + (String) rieng.invokeExact(kin));
        pl = MethodHandles.privateLookupIn(Lab.class, lk);
        MethodHandle getDiem = pl.findGetter(Lab.class, "diem", int.class);
        MethodHandle setDiem = pl.findSetter(Lab.class, "diem", int.class);
        setDiem.invokeExact(lab, 10);
        System.out.println("findGetter/findSetter diem = " + (int) getDiem.invokeExact(lab));
    }
}

class Kin { private String riengTu() { return "toi la Kin.riengTu"; } }</code></pre>
<div class="out">MethodType: (String)String
chao.type() = (Lab,String)String
cong.type() = (int,int)int
ctor.type() = (String)Lab
Chao ban tu Cuong | cong = 7
invokeExact sai kieu: handle's method type (Lab,String)String but found (Lab,String)Object
invoke() thich nghi duoc: Chao ban tu Cuong
chaoLab.type() = (String)String -&gt; Chao Lan tu Cuong
cong10.type()  = (int)int -&gt; 15
private trong lop long nhau, lookup thuong: bi mat cua Cuong
findVirtual private lop khac: no such method: Kin.riengTu()String/invokeVirtual
privateLookupIn: toi la Kin.riengTu
findGetter/findSetter diem = 10</div>
<p>Các điểm cần nhớ, mỗi điểm khớp một dòng output:</p>
<ul>
<li><code>chao.type() = (Lab,String)String</code>: hàm thành viên được nâng thành "hàm tĩnh" có đối tượng làm tham số đầu. <code>findConstructor</code> cho kiểu <code>(String)Lab</code>; <code>findStatic</code> cho hàm tĩnh.</li>
<li><strong><code>invokeExact</code></strong> đòi kiểu <em>khớp tuyệt đối</em> tại chỗ gọi — kể cả kiểu trả về. Viết <code>Object o = chao.invokeExact(…)</code> thay vì ép <code>(String)</code> là ra <code>WrongMethodTypeException</code> (dòng "invokeExact sai kieu"). <strong><code>invoke</code></strong> thì tự điều chỉnh kiểu (<code>asType</code>: mở/đóng hộp, ép kiểu) nên dễ dãi hơn, chậm hơn một chút.</li>
<li><code>bindTo(lab)</code> gắn sẵn đối tượng nhận; <code>insertArguments(cong, 0, 10)</code> điền sẵn đối số đầu — những mảnh ghép kiểu "currying" (cố định bớt tham số), biến handle thành handle mới có kiểu ngắn hơn.</li>
<li><strong>Quyền truy cập:</strong> <code>Lab</code> là lớp lồng trong <code>MhDemo</code> nên cùng "nest" (từ Java 11, JEP 181) — <code>lookup()</code> của <code>MhDemo</code> thấy cả private của <code>Lab</code>. Với <code>Kin</code> là lớp top-level khác, <code>findVirtual</code> bị từ chối; <code>MethodHandles.privateLookupIn</code> mới mở được, và chịu <strong>cùng luật module</strong> như <code>setAccessible</code> — có output chứng minh ở cuối mục 4 (module <code>mod/</code>: chỉ <code>exports</code> thì <code>IllegalAccessException</code>).</li>
</ul>
<p><code>MethodHandle.invokeExact</code> là hàm <strong>signature polymorphic</strong> — "đa hình theo chữ ký": trình biên dịch <code>javac</code> sinh lệnh gọi với <em>đúng kiểu tại chỗ gọi</em> thay vì ép tham số thành <code>Object[]</code>. Nhìn bằng <code>javap</code> (tệp <code>05b-javap-invokeexact.java</code>, biên dịch bằng <code>javac -d build</code> rồi <code>javap -c -p -cp build Goi</code>):</p>
<div class="out">  static int goi(java.lang.invoke.MethodHandle) throws java.lang.Throwable;
    Code:
       0: aload_0
       1: iconst_3
       2: iconst_4
       3: invokevirtual #7                  // Method java/lang/invoke/MethodHandle.invokeExact:(II)I
       6: ireturn

  static java.lang.Object goi2(java.lang.invoke.MethodHandle) throws java.lang.Throwable;
    Code:
       0: aload_0
       1: iconst_3
       2: iconst_4
       3: invokevirtual #13                 // Method java/lang/invoke/MethodHandle.invoke:(II)Ljava/lang/Object;
       6: areturn
</div>
<p>Đây là thứ không thể có với <code>Method.invoke(Object, Object...)</code>: bytecode ghi <code>invokeExact:(II)I</code> — nhận hai <code>int</code>, trả <code>int</code>, <strong>không boxing</strong>, không mảng. Với <code>invoke</code> thường, <code>javac</code> cũng ghi chữ ký riêng (<code>(II)Ljava/lang/Object;</code>), nên JIT có thể tối ưu tương tự khi handle là hằng số. Lambda và nối chuỗi <code>+</code> trong Java 9+ cũng dựa trên method handle qua lệnh <code>invokedynamic</code> (thấy <code>makeConcatWithConstants</code> ở bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-1-bytecode-javap">1.1</a>).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Tạo (1 lần)</span><span class="lz-t"><code>Lookup</code> + <code>MethodType</code></span><span class="lz-d"><code>lk.findVirtual(Lab.class, "chao", mt)</code> — kiểm quyền và kiểu <strong>ở đây</strong>, ném lỗi sớm nếu sai.</span></div>
<div class="lz-step"><span class="lz-k">Giữ</span><span class="lz-t"><code>static final MethodHandle</code></span><span class="lz-d">JIT coi là hằng số ⇒ có thể nhúng cả hàm đích vào nơi gọi.</span></div>
<div class="lz-step"><span class="lz-k">Gọi (nhiều lần)</span><span class="lz-t"><code>invokeExact(lab, "ban")</code></span><span class="lz-d">Không kiểm quyền lại, không boxing, kiểu khớp tuyệt đối.</span></div>
</div>

<h4>Áp dụng cho CTCache: bảng lệnh</h4>
<p>Dự án xuyên suốt của khoá là <strong>CTCache</strong> — máy chủ cache khoá-giá trị bằng Java thuần (mốc dự án chương 4 sẽ gắn lệnh bằng annotation ở bài lab 4.4). Đây là phần "máy móc" của nó: quét mọi hàm tên <code>cmdXxx</code> bằng reflection, đổi mỗi hàm thành <code>MethodHandle</code> đã gắn sẵn đối tượng, đặt vào một <code>TreeMap</code> theo tên lệnh — rồi mỗi dòng lệnh từ khách chỉ còn một lần tra bảng + một lần gọi. Chạy <code>08-ctcache-lenh.java</code>:</p>
<pre><code class="language-java">import java.lang.invoke.*;
import java.lang.reflect.Method;
import java.util.*;

// Mini bang lenh cho CTCache: quet cac ham "cmdXxx" bang reflection, doi thanh MethodHandle da gan doi tuong
class CtCacheLenh {
    static class Lenh {
        private final Map&lt;String, String&gt; kho = new HashMap&lt;&gt;();
        public String cmdSet(String k, String v) { kho.put(k, v); return "OK"; }
        public String cmdGet(String k) { String v = kho.get(k); return v == null ? "(nil)" : v; }
        public String cmdDel(String k) { return kho.remove(k) == null ? "0" : "1"; }
        public String cmdSize() { return String.valueOf(kho.size()); }
        public void khongPhaiLenh() {}
    }

    public static void main(String[] args) throws Throwable {
        Lenh obj = new Lenh();
        MethodHandles.Lookup lk = MethodHandles.lookup();
        Map&lt;String, MethodHandle&gt; bang = new TreeMap&lt;&gt;();
        for (Method m : Lenh.class.getDeclaredMethods()) {
            if (!m.getName().startsWith("cmd")) continue;
            String ten = m.getName().substring(3).toUpperCase();
            bang.put(ten, lk.unreflect(m).bindTo(obj));        // Method -&gt; MethodHandle, doi tuong da gan san
        }
        System.out.println("da dang ky: " + bang.keySet());
        for (var e : bang.entrySet()) System.out.println("  " + e.getKey() + " -&gt; " + e.getValue().type());

        for (String dong : List.of("SET ten Cuong", "GET ten", "SIZE", "DEL ten", "GET ten", "BAY x", "GET")) {
            String[] p = dong.split(" ");
            MethodHandle mh = bang.get(p[0]);
            if (mh == null) { System.out.println(dong + " -&gt; ERR lenh la"); continue; }
            try {
                Object kq = mh.invokeWithArguments((Object[]) Arrays.copyOfRange(p, 1, p.length));   // so doi so dong dong
                System.out.println(dong + " -&gt; " + kq);
            } catch (WrongMethodTypeException e) {   // thieu/thua doi so: khong de sap ca vong lap cua server
                System.out.println(dong + " -&gt; ERR sai so doi so  [" + e.getMessage() + "]");
            }
        }
    }
}</code></pre>
<div class="out">da dang ky: [DEL, GET, SET, SIZE]
  DEL -&gt; (String)String
  GET -&gt; (String)String
  SET -&gt; (String,String)String
  SIZE -&gt; ()String
SET ten Cuong -&gt; OK
GET ten -&gt; Cuong
SIZE -&gt; 1
DEL ten -&gt; 1
GET ten -&gt; (nil)
BAY x -&gt; ERR lenh la
GET -&gt; ERR sai so doi so  [cannot convert MethodHandle(String)String to ()Object]</div>
<p>Quét reflection chỉ chạy <strong>một lần khi khởi động</strong> (tra cứu đắt nằm ở đây); đường nóng chỉ dùng handle. Lưu ý <code>invokeWithArguments</code> tiện (số đối số linh hoạt) nhưng không nhanh bằng <code>invokeExact</code>; một server thật sẽ chuyên biệt hoá theo số tham số.</p>
<div class="callout warn"><p><strong>Bẫy của một server thật: thiếu đối số.</strong> Dòng cuối của output là <code>GET</code> không có khoá: handle có kiểu <code>(String)String</code> mà <code>invokeWithArguments</code> nhận 0 đối số ⇒ ném <strong><code>WrongMethodTypeException</code></strong> (thông báo <code>cannot convert MethodHandle(String)String to ()Object</code>). Nếu mã không bắt, <em>một dòng lệnh sai của một khách</em> làm sập vòng lặp xử lý. Mã demo bắt riêng ngoại lệ này và trả <code>ERR sai so doi so</code> — chuỗi trả cho khách giữ nguyên như trong mã.</p></div>

<h3>7. VarHandle: tay cầm cho một biến</h3>
<p><code>VarHandle</code> (JEP 193, Java 9) là <strong>"MethodHandle cho biến"</strong>: một tay cầm trỏ tới một trường, một phần tử mảng hay ô trong <code>ByteBuffer</code>, kèm bộ <strong>chế độ truy cập</strong> (access modes) để chọn đúng mức đồng bộ bộ nhớ: <code>get/set</code> thường, <code>getVolatile/setVolatile</code>, <code>getAcquire/setRelease</code>, <code>compareAndSet</code>, <code>getAndAdd</code>… Liên tưởng: một biến <code>volatile</code> giống bảng thông báo chung; <code>VarHandle</code> cho bạn <strong>tuỳ chọn mức "đọc bảng"</strong> (nhìn qua, nhìn kỹ, nhìn và giữ chỗ) thay vì chỉ một mức duy nhất như từ khoá <code>volatile</code>. Chạy <code>06-varhandle.java</code>:</p>
<pre><code class="language-java">import java.lang.invoke.*;
import java.util.concurrent.atomic.AtomicInteger;

class VhDemo {
    volatile int dem;                 // VarHandle thao tac len truong nay
    int[] mang = new int[4];

    static final VarHandle DEM;       // static final: JIT coi la hang -&gt; toi uu duoc
    static final VarHandle MANG = MethodHandles.arrayElementVarHandle(int[].class);
    static {
        try { DEM = MethodHandles.lookup().findVarHandle(VhDemo.class, "dem", int.class); }
        catch (ReflectiveOperationException e) { throw new ExceptionInInitializerError(e); }
    }

    public static void main(String[] args) throws Exception {
        VhDemo v = new VhDemo();
        System.out.println("varType = " + DEM.varType() + ", coordinateTypes = " + DEM.coordinateTypes());

        // (1) cac "che do truy cap"
        DEM.set(v, 5);                                   // plain
        DEM.setVolatile(v, 6);
        System.out.println("getVolatile = " + (int) DEM.getVolatile(v));
        System.out.println("compareAndSet(6 -&gt; 7) = " + DEM.compareAndSet(v, 6, 7) + ", dem = " + v.dem);
        System.out.println("compareAndSet(6 -&gt; 8) = " + DEM.compareAndSet(v, 6, 8) + ", dem = " + v.dem + " (that bai vi dem dang la 7)");
        System.out.println("getAndAdd(10) tra ve gia tri CU = " + (int) DEM.getAndAdd(v, 10) + ", dem = " + v.dem);

        // (2) phan tu mang voi ngu nghia volatile (mang int[] binh thuong khong co)
        MANG.setVolatile(v.mang, 2, 42);
        System.out.println("mang[2] = " + (int) MANG.getVolatile(v.mang, 2) + ", CAS mang[2] 42-&gt;43: " + MANG.compareAndSet(v.mang, 2, 42, 43));

        // (3) 4 luong x 1 trieu lan tang bang getAndAdd -&gt; khong mat lan nao
        Thread[] ts = new Thread[4];
        for (int i = 0; i &lt; ts.length; i++) {
            ts[i] = new Thread(() -&gt; { for (int k = 0; k &lt; 1_000_000; k++) DEM.getAndAdd(v, 1); });
            ts[i].start();
        }
        for (Thread t : ts) t.join();
        System.out.println("sau 4 luong x 1.000.000: dem = " + v.dem + " (mong doi 4000017)");

        // (4) so sanh voi cach khong nguyen tu
        VhDemo w = new VhDemo();
        Thread[] us = new Thread[4];
        for (int i = 0; i &lt; us.length; i++) {
            us[i] = new Thread(() -&gt; { for (int k = 0; k &lt; 1_000_000; k++) w.dem++; });  // doc-cong-ghi: khong nguyen tu
            us[i].start();
        }
        for (Thread t : us) t.join();
        System.out.println("dem++ tren volatile, 4 luong x 1.000.000: dem = " + w.dem + " (mong doi 4000000; thuong thieu)");

        // (5) kiem tra kieu luc chay
        try { DEM.compareAndSet(v, "sai kieu", 1); }
        catch (ClassCastException | WrongMethodTypeException e) { System.out.println(e.getClass().getSimpleName() + ": " + e.getMessage()); }
        AtomicInteger ai = new AtomicInteger();   // AtomicInteger cung la mot cach dong goi cung y tuong
        System.out.println("AtomicInteger.incrementAndGet = " + ai.incrementAndGet());
    }
}</code></pre>
<div class="out">varType = int, coordinateTypes = [class VhDemo]
getVolatile = 6
compareAndSet(6 -&gt; 7) = true, dem = 7
compareAndSet(6 -&gt; 8) = false, dem = 7 (that bai vi dem dang la 7)
getAndAdd(10) tra ve gia tri CU = 7, dem = 17
mang[2] = 42, CAS mang[2] 42-&gt;43: true
sau 4 luong x 1.000.000: dem = 4000017 (mong doi 4000017)
dem++ tren volatile, 4 luong x 1.000.000: dem = 1016197 (mong doi 4000000; thuong thieu)
WrongMethodTypeException: cannot convert MethodHandle(VarHandle,VhDemo,int,int)boolean to (VarHandle,VhDemo,String,int)boolean
AtomicInteger.incrementAndGet = 1</div>
<ul>
<li><code>compareAndSet(v, 6, 7)</code> chỉ đổi khi giá trị hiện tại <strong>đúng bằng</strong> 6 (so sánh rồi đổi trong một bước không chia cắt); lần hai (<code>6 → 8</code>) thất bại vì giá trị đã là 7. Đây là viên gạch xây mọi cấu trúc không khoá (lock-free).</li>
<li><code>getAndAdd</code> trả về giá trị <strong>cũ</strong>. Bốn luồng × 1.000.000 lần <code>getAndAdd(1)</code> ra đúng <code>4000017</code> (17 là giá trị trước đó). Trong khi <code>dem++</code> trên cùng một trường <code>volatile</code> — đọc, cộng, ghi là <strong>ba bước</strong> — ra số nhỏ hơn rất nhiều (lần chạy này: khoảng một triệu thay vì bốn triệu; mỗi lần chạy một số khác, vì là đua luồng; chi tiết ở các bài đa luồng chương 8).</li>
<li><code>MethodHandles.arrayElementVarHandle(int[].class)</code> cho phép <code>getVolatile</code>/<code>compareAndSet</code> trên <strong>từng phần tử mảng</strong> — thứ mà từ khoá <code>volatile</code> không làm được (<code>volatile int[]</code> chỉ áp dụng cho <em>tham chiếu</em> tới mảng).</li>
<li>Truyền sai kiểu (<code>"sai kieu"</code> thay cho <code>int</code>) ⇒ <code>WrongMethodTypeException</code> ngay lúc gọi.</li>
</ul>
<p>JDK dùng nó ở đâu? Mở mã nguồn JDK 21 thật — <code>CompletableFuture.java</code> cuối tệp (dòng 3009–3025) khai báo ba VarHandle bằng đúng <code>findVarHandle</code> bạn vừa dùng:</p>
<pre><code class="language-java">    // VarHandle mechanics
    private static final VarHandle RESULT;
    private static final VarHandle STACK;
    private static final VarHandle NEXT;
    static {
        try {
            MethodHandles.Lookup l = MethodHandles.lookup();
            RESULT = l.findVarHandle(CompletableFuture.class, "result", Object.class);
            STACK = l.findVarHandle(CompletableFuture.class, "stack", Completion.class);
            NEXT = l.findVarHandle(Completion.class, "next", Completion.class);
        } catch (ReflectiveOperationException e) {
            throw new ExceptionInInitializerError(e);
        }

        // Reduce the risk of rare disastrous classloading in first call to
        // LockSupport.park: https://bugs.openjdk.org/browse/JDK-8074773
        Class&lt;?&gt; ensureLoaded = LockSupport.class;</code></pre>
<p>Và hàm hoàn tất kết quả (cùng tệp, <code>internalComplete</code>, dòng 268–270) là một CAS thuần: <code>RESULT.compareAndSet(this, null, r)</code> — "chỉ ghi kết quả nếu chưa ai ghi". <code>Striped64.Cell</code> (nền của <code>LongAdder</code>) cũng khai báo <code>VALUE = l.findVarHandle(Cell.class, "value", long.class)</code> ở dòng 141–145. Một chi tiết hay: <code>AtomicInteger.java</code> (dòng 59–62) vẫn dùng <code>Unsafe</code> kèm chú thích "<em>This class intended to be implemented using VarHandles, but there are unresolved cyclic startup dependencies</em>" — tức mục tiêu của JDK là dùng VarHandle, nhưng lớp nền tảng này không thể (phụ thuộc vòng lúc khởi động).</p>
<div class="callout ok"><p><strong>Chọn công cụ nào?</strong> Code ứng dụng thường dùng <code>AtomicInteger</code>/<code>AtomicReference</code>/<code>LongAdder</code>/<code>ConcurrentHashMap</code> — an toàn và đủ. <code>VarHandle</code> dành cho người viết thư viện/cấu trúc dữ liệu cần CAS trên <em>trường của chính lớp mình</em> (tiết kiệm một đối tượng <code>Atomic…</code> mỗi nút) hoặc cần chế độ <code>acquire/release</code>. Nó thay thế chỗ người ta từng phải dùng <code>sun.misc.Unsafe</code> — bản chính thức, an toàn kiểu, có kiểm tra.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — để <code>VarHandle</code> trong biến thường hoặc tạo mới mỗi lần.</strong> Giống <code>MethodHandle</code>, nó chỉ nhanh khi là <code>static final</code> (JIT coi là hằng số). <code>findVarHandle</code> mỗi lần gọi vừa chậm vừa vô nghĩa. Ngoài ra đừng nhầm "có <code>VarHandle</code>" với "thread-safe": chỉ các chế độ <code>volatile</code>/<code>compareAndSet</code>/<code>getAndAdd</code>… mới có đảm bảo; <code>get</code>/<code>set</code> thường thì <strong>không</strong>.</p></div>

<h3>8. Reflection trên record</h3>
<p><code>record</code> (JEP 395 chính thức ở Java 16) là lớp <code>final</code>, kế thừa <code>java.lang.Record</code>, mọi trường <code>private final</code>. JDK thêm API riêng để <em>hỏi cấu trúc</em> của nó: <code>Class.isRecord()</code>, <code>getRecordComponents()</code> (trả về theo <strong>đúng thứ tự khai báo</strong>), mỗi <code>RecordComponent</code> có <code>getName()</code>, <code>getType()</code>, <code>getAccessor()</code>. Chạy <code>07-record.java</code>:</p>
<pre><code class="language-java">import java.lang.reflect.*;
import java.util.*;

class RecordRefl {
    record SinhVien(String ma, String ten, int diem) {
        SinhVien {                                   // compact constructor
            if (diem &lt; 0 || diem &gt; 10) throw new IllegalArgumentException("diem ngoai 0..10: " + diem);
        }
    }
    static class Thuong { private final int x; Thuong(int x) { this.x = x; } }

    public static void main(String[] args) throws Exception {
        Class&lt;?&gt; c = SinhVien.class;
        System.out.println("isRecord = " + c.isRecord() + ", superclass = " + c.getSuperclass().getName()
                + ", final = " + Modifier.isFinal(c.getModifiers()));
        RecordComponent[] rc = c.getRecordComponents();
        System.out.println("--- getRecordComponents (theo THU TU khai bao) ---");
        for (RecordComponent r : rc)
            System.out.println(r.getName() + " : " + r.getType().getSimpleName() + "  accessor=" + r.getAccessor().getName());
        System.out.println("--- getDeclaredFields: moi truong deu private final ---");
        for (Field f : c.getDeclaredFields()) System.out.println(Modifier.toString(f.getModifiers()) + " " + f.getName());

        // doc: dung accessor (khong can setAccessible)
        SinhVien sv = new SinhVien("SE1", "Cuong", 9);
        for (RecordComponent r : rc) System.out.println("doc " + r.getName() + " = " + r.getAccessor().invoke(sv));

        // tao: constructor chinh tac (canonical) tim tu kieu cac thanh phan
        Class&lt;?&gt;[] kieu = Arrays.stream(rc).map(RecordComponent::getType).toArray(Class&lt;?&gt;[]::new);
        Constructor&lt;?&gt; k = c.getDeclaredConstructor(kieu);
        System.out.println("canonical ctor = " + k);
        Object moi = k.newInstance("SE2", "Lan", 7);
        System.out.println("tao bang reflection: " + moi);
        try { k.newInstance("SE3", "Bo", 11); }
        catch (InvocationTargetException e) { System.out.println("compact ctor van chay -&gt; " + e.getCause()); }

        // ghi truong cua record: setAccessible(true) KHONG cuu duoc
        Field diem = c.getDeclaredField("diem");
        diem.setAccessible(true);
        try { diem.setInt(sv, 10); }
        catch (IllegalAccessException e) { System.out.println("record: " + e.getMessage()); }

        // lop thuong co truong final: setAccessible(true) lai GHI DUOC (tren JDK 21)
        Thuong t = new Thuong(1);
        Field x = Thuong.class.getDeclaredField("x");
        x.setAccessible(true);
        x.setInt(t, 99);
        System.out.println("lop thuong, final x sau khi ghi = " + x.getInt(t));
    }
}</code></pre>
<div class="out">isRecord = true, superclass = java.lang.Record, final = true
--- getRecordComponents (theo THU TU khai bao) ---
ma : String  accessor=ma
ten : String  accessor=ten
diem : int  accessor=diem
--- getDeclaredFields: moi truong deu private final ---
private final ma
private final ten
private final diem
doc ma = SE1
doc ten = Cuong
doc diem = 9
canonical ctor = RecordRefl$SinhVien(java.lang.String,java.lang.String,int)
tao bang reflection: SinhVien[ma=SE2, ten=Lan, diem=7]
compact ctor van chay -&gt; java.lang.IllegalArgumentException: diem ngoai 0..10: 11
record: Can not set final int field RecordRefl$SinhVien.diem to (int)10
lop thuong, final x sau khi ghi = 99</div>
<p>Bốn điều rút ra, và đều là những điều Jackson/Spring dựa vào:</p>
<ul>
<li><strong>Đọc</strong> bằng accessor (<code>ma()</code>, <code>ten()</code>, <code>diem()</code> — public, không cần <code>setAccessible</code>).</li>
<li><strong>Tạo</strong> bằng <strong>canonical constructor</strong>: lấy kiểu từng thành phần theo thứ tự rồi <code>getDeclaredConstructor(kiểu…)</code>. Compact constructor (đoạn kiểm <code>diem</code> trong 0..10) <strong>vẫn chạy</strong> — kiểm tra hợp lệ của bạn không bị reflection vượt qua; sai thì ra <code>InvocationTargetException</code> bọc <code>IllegalArgumentException</code>.</li>
<li><strong>Ghi vào trường của record: không được.</strong> <code>setAccessible(true)</code> thành công, nhưng <code>setInt</code> ném <code>IllegalAccessException: Can not set final int field …</code>. JDK <em>cố ý</em> cấm ghi trường <code>final</code> của record để giữ lời hứa "bất biến".</li>
<li>Lớp thường có trường <code>final</code> thì khác: trên JDK 21, <code>setAccessible(true)</code> rồi <code>setInt</code> <strong>ghi được</strong> (dòng cuối output: <code>99</code>). Đây là lỗ hổng mà JDK đang siết. <strong>JEP 500</strong> ("chuẩn bị để <code>final</code> thật sự là <code>final</code>", mốc JDK 26) thêm <em>cảnh báo</em> khi đổi trường <code>final</code> bằng reflection. <em>Đây là mô tả theo JEP 500, chưa chạy ở máy soạn (JDK 21)</em>: bài không kiểm hành vi của JDK 22–25 hay 26, nên đừng suy ra mốc "từ bản nào thì bị chặn" từ bài này — hãy đọc JEP và thử trên JDK bạn dùng. Còn trường <strong><code>static final</code></strong> thì <em>chưa bao giờ</em> ghi được, kể cả trên JDK 21: xem bẫy ở mục 3 (dòng 4 của output: <code>Can not set static final int field …</code>). Đừng viết mã phụ thuộc vào việc ghi được trường <code>final</code> của lớp thường.</li>
</ul>
<p>Gộp lại thành mapper mini — tệp <code>07b-mapper.java</code> — đổi <code>record</code>/lớp thường sang <code>Map</code> và ngược lại; chính là bộ khung của Jackson ở quy mô 40 dòng:</p>
<pre><code class="language-java">import java.lang.reflect.*;
import java.util.*;

// Mini "Jackson": doi qua lai giua Map va record/POJO, chi dung reflection
class MiniMapper {
    record Lab(String ten, int diem, boolean dat) {}
    static class Phieu { public String ma; public double tien; }

    static Map&lt;String, Object&gt; toMap(Object o) throws Exception {
        Map&lt;String, Object&gt; m = new LinkedHashMap&lt;&gt;();
        if (o.getClass().isRecord()) {
            for (RecordComponent rc : o.getClass().getRecordComponents()) m.put(rc.getName(), rc.getAccessor().invoke(o));
        } else {
            for (Field f : o.getClass().getFields()) m.put(f.getName(), f.get(o));
        }
        return m;
    }

    @SuppressWarnings("unchecked")
    static &lt;T&gt; T fromMap(Class&lt;T&gt; c, Map&lt;String, Object&gt; m) throws Exception {
        if (c.isRecord()) {
            RecordComponent[] rc = c.getRecordComponents();
            Class&lt;?&gt;[] kieu = new Class&lt;?&gt;[rc.length];
            Object[] giaTri = new Object[rc.length];
            for (int i = 0; i &lt; rc.length; i++) { kieu[i] = rc[i].getType(); giaTri[i] = m.get(rc[i].getName()); }
            return (T) c.getDeclaredConstructor(kieu).newInstance(giaTri);
        }
        T o = c.getDeclaredConstructor().newInstance();
        for (Field f : c.getFields()) if (m.containsKey(f.getName())) f.set(o, m.get(f.getName()));
        return o;
    }

    public static void main(String[] args) throws Exception {
        System.out.println(toMap(new Lab("Lab3", 9, true)));
        Phieu p = new Phieu(); p.ma = "P01"; p.tien = 12.5;
        System.out.println(toMap(p));
        Lab l = fromMap(Lab.class, Map.of("ten", "Lab4", "diem", 10, "dat", true));
        System.out.println(l);
        Phieu q = fromMap(Phieu.class, Map.of("ma", "P02", "tien", 3.0));
        System.out.println(q.ma + " / " + q.tien);
        // thieu khoa -&gt; record nhan null/0? khong: int la kieu nguyen thuy, null -&gt; loi
        try { fromMap(Lab.class, Map.of("ten", "Lab5")); }
        catch (Exception e) { System.out.println(e.getClass().getSimpleName() + ": " + e.getMessage()); }
    }
}</code></pre>
<div class="out">{ten=Lab3, diem=9, dat=true}
{ma=P01, tien=12.5}
Lab[ten=Lab4, diem=10, dat=true]
P02 / 3.0
IllegalArgumentException: java.lang.NullPointerException: Cannot invoke "java.lang.Number.intValue()" because the return value of "sun.invoke.util.ValueConversions.primitiveConversion(sun.invoke.util.Wrapper, Object, boolean)" is null</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — record thiếu khoá trong JSON/Map.</strong> Thành phần kiểu <code>int</code> mà dữ liệu thiếu khoá ⇒ bạn truyền <code>null</code> vào constructor ⇒ lỗi mở hộp (trong thí nghiệm này là <code>IllegalArgumentException</code> bọc một <code>NullPointerException</code> từ bên trong JDK — thông báo dài, nhìn rối). Thư viện thật phải tự điền giá trị mặc định (<code>0</code>, <code>false</code>) cho kiểu nguyên thuỷ trước khi gọi constructor.</p></div>

<h3>9. Bên trong JVM/JDK: những gì ta đã thực sự thấy</h3>
<p>Mã nguồn lớp <code>Method</code> không nằm trong bộ mã nguồn kèm theo bài, nên phần này chỉ nói những gì <strong>đã chứng minh bằng chạy thật</strong> hoặc <strong>đã đọc trong mã nguồn JDK</strong>:</p>
<ul>
<li><strong>Đối tượng <code>Class</code></strong> là cửa vào duy nhất. <code>Lab.class</code>, <code>obj.getClass()</code>, <code>Class.forName("Lab")</code> cho cùng một đối tượng (dòng đầu output mục 2).</li>
<li><strong>Mỗi lần hỏi thành viên trả về một bản mới</strong> (chỉ quan sát hành vi, không kiểm cơ chế bên trong): <code>getMethod</code> hai lần ⇒ hai đối tượng <code>equals</code> nhưng không <code>==</code>; <code>getDeclaredMethods()</code> hai lần ⇒ hai mảng khác nhau (output <code>04-ben-trong-invoke.txt</code> hai dòng đầu). Hệ quả: cache ở tầng của bạn.</li>
<li><strong><code>Method.invoke</code> ⇒ <code>DirectMethodHandleAccessor.invoke</code> ⇒ hàm đích</strong> (stack trace mục 5, JDK 21.0.9, <code>Method.java:580</code>) — vì JEP 416.</li>
<li><strong><code>MethodHandle.invokeExact</code></strong> là lệnh <code>invokevirtual</code> với chữ ký riêng (<code>javap</code> mục 6).</li>
<li><strong><code>VarHandle</code> trong <code>CompletableFuture</code></strong>: <code>findVarHandle</code> ở khối <code>static</code> (dòng 3009–3025) và <code>RESULT.compareAndSet</code> ở <code>internalComplete</code> (dòng 268–270).</li>
<li><strong>Kiểm quyền module</strong> làm ở <code>setAccessible</code> (không phải lúc <code>get</code>): thông báo <code>does not "opens java.util" to unnamed module</code> lấy thẳng từ đây.</li>
</ul>

<h3>10. Vụ việc thật: khi "tên chuỗi" trở thành "lệnh"</h3>
<p>Reflection cho phép gọi hàm <strong>theo tên lấy từ dữ liệu</strong> — đó vừa là sức mạnh vừa là mầm hoạ. Năm 2015, Frohoff và Lawrence trình bày các chuỗi <em>gadget</em> (các mảnh mã sẵn có trong thư viện, ghép lại thành chuỗi thực thi lệnh) khai thác <strong>deserialization</strong> (giải tuần tự hoá — dựng đối tượng từ luồng byte) trong Apache Commons Collections: dữ liệu byte kẻ tấn công gửi tới <em>chọn</em> hàm nào được gọi, nhờ các lớp tiện ích gọi phương thức theo tên bằng reflection. Cách JDK trả lời nằm ở hai JEP: <strong>JEP 290 (JDK 9)</strong> thêm bộ lọc dữ liệu deserialization đến, <strong>JEP 415 (JDK 17)</strong> cho phép cấu hình bộ lọc theo ngữ cảnh. Bài học cho code của bạn: <strong>tên lớp/hàm không bao giờ được lấy thẳng từ dữ liệu người dùng</strong> (nếu cần, phải có danh sách cho phép), cùng bài học "dữ liệu không được thành lệnh" của Log4Shell (CVE-2021-44228, 12/2021). Cũng nhờ vậy việc <strong>đóng gói mạnh</strong> của module (mục 4) không chỉ là "khó chịu": nó thu hẹp những gì reflection có thể đụng vào.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Review code:</strong> hỏi "reflection này chạy lúc khởi động hay trong đường nóng?". <code>getDeclaredMethod</code>/<code>forName</code> trong hàm xử lý request là dấu hiệu cần sửa (mục 5). Đối tượng reflection phải được cache an toàn luồng.</li>
<li><strong>Không <code>setAccessible</code> lên lớp của JDK.</strong> Gặp <code>InaccessibleObjectException</code> khi nâng JDK: đọc đúng tên gói trong thông báo, nâng thư viện trước, <code>--add-opens</code> sau cùng — đặt trong <code>JAVA_TOOL_OPTIONS</code> hoặc dòng <code>ENTRYPOINT</code> của Dockerfile <em>kèm comment lý do và ngày sẽ gỡ</em>.</li>
<li><strong>Quét sớm:</strong> chạy <code>jdeps --jdk-internals</code> trên jar (mục 4) trong CI trước khi nâng lên JDK mới; chạy test trên cả JDK hiện tại lẫn JDK sắp lên.</li>
<li><strong>Viết thư viện/module riêng:</strong> <code>opens</code> chính xác gói cần thiết (<code>opens model to …</code> nếu biết bên dùng), không <code>open module</code> cả khối trừ khi thật sự cần.</li>
<li><strong>Ưu tiên <code>record</code> cho DTO:</strong> Jackson/Spring đọc được qua canonical constructor, không cần reflection vào trường private và không có chuyện ghi đè trường.</li>
<li><strong>Khởi động ứng dụng Spring:</strong> quét lớp và reflection chủ yếu chạy lúc khởi động. Muốn cân thời gian khởi động hãy đo bằng công cụ (bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-5-jit">1.5 về JIT</a>, JFR ở chương 12), đừng đoán. Ứng dụng biên dịch sẵn thành tệp thực thi (như GraalVM native image) thì reflection phải được khai báo trước — chi tiết ngoài phạm vi khoá này.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<div class="callout ok"><p><strong>Câu 1 (fresher):</strong> "<code>getMethods()</code> khác <code>getDeclaredMethods()</code> thế nào?"<br><strong>Trả lời mẫu:</strong> <code>getMethods()</code> trả hàm <em>public</em>, kể cả thừa kế (cả từ <code>Object</code>); <code>getDeclaredMethods()</code> trả <em>mọi</em> hàm khai báo trong chính lớp này (kể cả private), không thừa kế. <br><strong>Đào sâu:</strong> "Muốn gọi hàm private của lớp <em>cha</em> thì làm sao?" — phải <code>getSuperclass()</code> rồi <code>getDeclaredMethod</code> ở đó, sau đó <code>setAccessible(true)</code> (mục 3). <br><strong>Lỗi hay gặp:</strong> nói <code>getMethods()</code> gồm cả private; hoặc dùng <code>Integer.class</code> thay <code>int.class</code> khi tìm hàm.</p></div>
<div class="callout ok"><p><strong>Câu 2 (1–2 năm):</strong> "Nâng JDK 8 lên 17, ứng dụng ném <code>InaccessibleObjectException</code>. Vì sao, xử lý thế nào?"<br><strong>Trả lời mẫu:</strong> Từ JDK 16 (JEP 396) / 17 (JEP 403), module <code>java.base</code> không còn <code>opens</code> các gói nội bộ cho code ngoài, nên <code>setAccessible</code> vào private của lớp JDK bị chặn. Xử lý: nâng thư viện gây lỗi; tạm thời <code>--add-opens java.base/&lt;gói&gt;=ALL-UNNAMED</code>. <br><strong>Đào sâu:</strong> "Vì sao <code>setAccessible</code> trên lớp của chính mình vẫn chạy?" — lớp trên classpath nằm trong unnamed module, mọi gói của nó được mở cho reflection. <br><strong>Lỗi hay gặp:</strong> đòi dùng <code>--illegal-access=permit</code> (cờ đã bị gỡ ở JDK 17).</p></div>
<div class="callout ok"><p><strong>Câu 3 (2–3 năm):</strong> "Reflection chậm ở đâu và bạn giảm thế nào?"<br><strong>Trả lời mẫu:</strong> Chi phí nằm ở tra cứu (<code>getMethod</code> trả đối tượng mới mỗi lần — đã quan sát bằng <code>==</code>), kiểm quyền, boxing + mảng đối số, và JIT khó nhúng đích. Cache <code>Method</code> (hoặc <code>MethodHandle</code> trong <code>static final</code>), gọi <code>setAccessible</code> một lần. Số đo trên máy soạn (vòng lặp tự viết, hàm đích nhỏ, không phải JMH): tra mỗi lần ~31 ns, <code>Method.invoke</code> đã cache ~3,5 ns, <code>static final MethodHandle</code> ≈ trực tiếp ~0,6 ns <em>trong benchmark thu nhỏ này</em> — nhưng phải đo trên workload thật. <br><strong>Đào sâu:</strong> "Vì sao <code>static final MethodHandle</code> nhanh hơn một biến thường?" — JIT coi nó là hằng số nên biết đích gọi và nhúng được. <br><strong>Lỗi hay gặp:</strong> tuyên bố "reflection chậm hơn nhiều lần" mà không có số đo (bao nhiêu lần, hàm nào, máy nào).</p></div>
<div class="callout ok"><p><strong>Câu 4 (3–4 năm):</strong> "<code>MethodHandle</code> khác <code>Method</code> ở đâu? <code>invokeExact</code> khác <code>invoke</code>?"<br><strong>Trả lời mẫu:</strong> Quyền truy cập của <code>MethodHandle</code> kiểm một lần lúc tạo (qua <code>Lookup</code>), không phải mỗi lần gọi; có kiểu <code>MethodType</code> và nối ghép (<code>bindTo</code>, <code>insertArguments</code>); <code>invokeExact</code> yêu cầu kiểu khớp tuyệt đối tại chỗ gọi (không boxing), <code>invoke</code> tự <code>asType</code>. Từ JDK 18 <code>Method.invoke</code> cũng chạy trên method handle (JEP 416). <br><strong>Đào sâu:</strong> "<code>invokeExact</code> sai kiểu trả về thì sao?" — <code>WrongMethodTypeException</code> lúc chạy (không phải lúc biên dịch). <br><strong>Lỗi hay gặp:</strong> nghĩ <code>MethodHandle</code> luôn nhanh hơn <code>Method</code> — chỉ khi handle là hằng số với JIT.</p></div>
<div class="callout ok"><p><strong>Câu 5 (3–4 năm):</strong> "<code>VarHandle</code> là gì, khác <code>AtomicInteger</code> và <code>Unsafe</code>?"<br><strong>Trả lời mẫu:</strong> Tay cầm kiểu-an-toàn tới một trường/phần tử mảng, có nhiều chế độ truy cập (plain, opaque, acquire/release, volatile) và CAS; thêm ở Java 9 (JEP 193) để thay <code>Unsafe</code>. <code>CompletableFuture</code> dùng <code>RESULT.compareAndSet</code>. <code>AtomicInteger</code> là gói cho một giá trị riêng; <code>VarHandle</code> cho CAS lên trường của chính lớp bạn mà không cần thêm đối tượng. <br><strong>Đào sâu:</strong> "Vì sao <code>AtomicInteger</code> của JDK 21 vẫn dùng <code>Unsafe</code>?" — chú thích trong mã nguồn: phụ thuộc vòng lúc khởi động. <br><strong>Lỗi hay gặp:</strong> cho rằng <code>VarHandle</code> chỉ là "volatile có thêm CAS" hoặc quên rằng chế độ <code>get</code>/<code>set</code> thường không có đảm bảo bộ nhớ.</p></div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo thư mục, chép <code>01-class-member.java</code> và <code>09-bay.java</code>; chạy từng tệp bằng <code>java Ten.java</code>. Thêm một hàm <code>private int ganMot()</code> vào <code>Lab</code>, chạy lại, rồi tự trả lời: hàm mới xuất hiện ở <code>getDeclaredMethods()</code> hay ở <code>getMethods()</code>? Vì sao?</li>
<li>Chạy <code>02-set-accessible.java</code> <strong>hai lần</strong>: không cờ, rồi với <code>--add-opens java.base/java.util=ALL-UNNAMED</code>. Ghi lại dòng nào đổi.</li>
<li>Dựng lại hai module ở mục 4 theo bốn lệnh <code>javac</code>/<code>java</code> đã cho. Trong <code>mod/src-model/module-info.java</code> đổi <code>opens model;</code> thành <code>opens model to app.main;</code> và chạy lại.</li>
<li>Chạy <code>03-chi-phi.java</code> hai lần; tự lập bảng thứ tự nhanh → chậm trên máy bạn và so với bảng ở mục 5 (số khác, thứ tự nên giống).</li>
<li>Chạy <code>05-methodhandle.java</code> và <code>06-varhandle.java</code>; ở tệp 06, đổi <code>DEM.getAndAdd(v, 1)</code> thành <code>v.dem++</code> trong vòng lặp thứ nhất và chạy lại.</li>
</ol><p><strong>Đạt khi:</strong> (1) bạn giải thích được vì sao <code>getFields()</code> không thấy <code>diem</code>; (2) lần chạy không cờ in <code>InaccessibleObjectException</code> với chuỗi <code>does not "opens java.util"</code>, lần có cờ in <code>da mo duoc!</code>; (3) cả ba lần chạy trong <code>mod/</code> in ra đúng hai kết quả "bị chặn" / "đọc được <code>Cuong</code>"; (4) bảng thứ tự của bạn có "tra mỗi lần" chậm nhất; (5) sau khi đổi sang <code>dem++</code>, giá trị cuối nhỏ hơn 4.000.017 (đua luồng — số mỗi lần khác).</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">reflection (phản chiếu)</span><span class="v">Chương trình tự xem và tự gọi lớp/hàm/trường của chính nó lúc chạy, theo tên.</span></div>
<div class="kv"><span class="k">Class / Field / Method / Constructor</span><span class="v">Đối tượng mô tả một lớp / trường / hàm / hàm khởi tạo.</span></div>
<div class="kv"><span class="k">InaccessibleObjectException (lỗi không truy cập được)</span><span class="v"><code>setAccessible</code> bị module từ chối vì gói không được <code>opens</code>.</span></div>
<div class="kv"><span class="k">unnamed module (module không tên)</span><span class="v">Nơi mọi lớp trên classpath nằm; mọi gói của nó mở cho reflection.</span></div>
<div class="kv"><span class="k">opens / exports / --add-opens</span><span class="v">Mở sâu cho reflection / chỉ xuất public / cờ mở tạm lúc chạy.</span></div>
<div class="kv"><span class="k">MethodHandle (tay cầm hàm)</span><span class="v">Tham chiếu có kiểu tới hàm; quyền kiểm lúc tạo; gọi bằng <code>invokeExact</code>/<code>invoke</code>.</span></div>
<div class="kv"><span class="k">Lookup (thẻ ra vào)</span><span class="v">Đối tượng ghi nhớ quyền truy cập của lớp gọi, dùng để tạo handle.</span></div>
<div class="kv"><span class="k">VarHandle (tay cầm biến)</span><span class="v">Tay cầm tới trường/phần tử mảng với các chế độ truy cập và CAS.</span></div>
<div class="kv"><span class="k">canonical constructor (hàm khởi tạo chính tắc)</span><span class="v">Constructor của record có tham số trùng thành phần khai báo, theo thứ tự.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Reflection = đi qua đối tượng <code>Class</code> để lấy <code>Field/Method/Constructor</code> theo tên; <code>getX</code> chỉ public (có thừa kế), <code>getDeclaredX</code> mọi mức truy cập nhưng chỉ lớp này; <code>int.class</code> ≠ <code>Integer.class</code>.</li>
<li><code>setAccessible(true)</code> luôn qua trên lớp của bạn nhưng bị module chặn trên lớp JDK từ Java 16/17 — xử lý bằng nâng thư viện, rồi mới <code>--add-opens</code>; với module của bạn thì dùng <code>opens</code> có chủ đích.</li>
<li>Chi phí chính nằm ở <strong>tra cứu lặp lại</strong>: cache <code>Method</code>/<code>MethodHandle</code>; <code>static final MethodHandle</code> có thể nhanh ngang gọi trực tiếp (trong benchmark thu nhỏ của bài, hàm đích nhỏ); số đo luôn kèm máy, và vòng lặp tự viết không thay JMH.</li>
<li><code>MethodHandle</code> kiểm quyền một lần lúc tạo, có kiểu, nối ghép được; <code>invokeExact</code> đòi kiểu khớp tuyệt đối. Từ JDK 18 <code>Method.invoke</code> chạy trên method handle (JEP 416).</li>
<li><code>VarHandle</code> (JEP 193) là CAS/đồng bộ bộ nhớ cho trường và phần tử mảng, nền của <code>CompletableFuture</code>, <code>LongAdder</code>; ứng dụng thường dùng <code>Atomic…</code> là đủ.</li>
<li><code>record</code> bất biến cả với reflection (ghi trường <code>final</code> bị cấm): đọc bằng accessor, tạo bằng canonical constructor, compact constructor vẫn chạy.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/package-summary.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Javadoc JDK 21 — gói java.lang.reflect</span><span class="lc-sub">Tài liệu chính thức của Class, Field, Method, Constructor, RecordComponent, InaccessibleObjectException.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/package-summary.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Javadoc JDK 21 — gói java.lang.invoke</span><span class="lc-sub">MethodHandle, MethodHandles.Lookup, MethodType và VarHandle: đọc phần mô tả gói và các chế độ truy cập.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/416" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">JEP 416 — Reimplement Core Reflection with Method Handles</span><span class="lc-sub">Lý do và thiết kế của việc viết lại Method.invoke trên nền method handle (JDK 18).</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/396" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">JEP 396 — Strongly Encapsulate JDK Internals by Default</span><span class="lc-sub">Vì sao setAccessible vào ruột JDK bị chặn từ Java 16, và cờ --add-opens.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/193" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">JEP 193 — Variable Handles</span><span class="lc-sub">Mục tiêu và các chế độ truy cập của VarHandle (Java 9).</span></span>
</a>

</div>
`,
    },
    {
      title: "4.3 — Annotations and dynamic proxies: write a mini DI container and a mini @Transactional|||4.3 — Annotation và dynamic proxy: tự viết mini DI container và mini @Transactional",
      slug: "jvc-4-3-annotation-proxy",
      type: "LESSON",
      isFreePreview: true,
      description: "Tự tay chạy @Retention/@Target và javap, đọc annotation lúc chạy, viết mini DI container, java.lang.reflect.Proxy và bytecode lớp $Proxy0, mini @Transactional, vì sao this.ghi() không qua proxy, và annotation processor lúc biên dịch.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.3 · Annotations and dynamic proxies</span>
<h2>An annotation is only a sticker, a proxy does the work: write a mini DI container and a mini @Transactional to see how @Autowired and @Transactional run, where they live in the class file and why a call inside the same class loses the effect</h2>
<p class="lead">You put <code>@Transactional</code> on a method and the data rolls back by itself; you put <code>@Autowired</code> and an object is wired in. It looks like magic, but <strong>an annotation (a note attached to code) runs nothing by itself</strong> — it is just a sticker. The real work is done by <strong>whoever reads the sticker</strong>: the compiler, an <em>annotation processor</em> (a compile-time helper), or a framework that uses reflection at run time and builds a <strong>proxy</strong> (a stand-in object placed in front of the real one). A 3–4-year interview asks about what lies <strong>underneath</strong> those two words: where the sticker lives in the <code>.class</code> file, what <code>@Retention</code> decides, who generates the class <code>$Proxy0</code> and what it looks like in bytecode, why <code>this.save()</code> goes around the proxy (visible with <code>javap</code>), and what differs between catching a mistake at compile time and at run time. Every program below runs on JDK 21: you will <em>see</em> the sticker in bytecode, <em>see</em> the code of a proxy class, and <em>write</em> a small container and a small transaction using only the JDK.</p>

<h3>What you will be able to do</h3>
<ul>
<li>Declare your own annotation (<code>@interface</code>), pick the right <code>@Retention</code> (how long the sticker lives) and <code>@Target</code> (what it may be stuck on), and <strong>prove with <code>javap</code></strong> which stickers are in the <code>.class</code> file and which vanish.</li>
<li>Read annotations through reflection and <strong>avoid three traps</strong>: forgetting <code>RUNTIME</code>, a sticker on an interface not "flowing" to the implementing class, and <code>@Inherited</code> working only for classes.</li>
<li>Write a <strong>mini DI container</strong> (constructor and field injection, singletons, catching a missing bean / duplicate bean / cycle) in about 100 lines.</li>
<li>Use <code>java.lang.reflect.Proxy</code> and <code>InvocationHandler</code> and know its awkward rules: <code>null</code> for an <code>int</code> method, <code>UndeclaredThrowableException</code>, <code>default</code> methods, <code>equals/hashCode/toString</code> being intercepted too.</li>
<li>Read the <strong>bytecode of the <code>$Proxy0</code> class</strong> the JDK generates and say exactly which instruction calls the handler.</li>
<li>Write a <strong>mini <code>@Transactional</code></strong> (BEGIN / COMMIT / ROLLBACK, the default rule for checked exceptions, <code>rollbackFor</code>, joining an existing transaction, rollback-only), plug it into the container, and <strong>explain with bytecode</strong> why a same-class call skips the proxy and three ways to fix it.</li>
<li>Write an <strong>annotation processor</strong> that reports errors and generates code at compile time, and choose between "reflection at run time" and "processor at compile time".</li>
</ul>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/spring-boot/learn?lessonSlug=sb-3-5-proxy-aop">Spring Boot — 3.5 Proxy and AOP</a>: Spring puts a proxy in front of the bean so <code>@Transactional</code> works; calling another method of the same bean through <code>this</code> skips the proxy; the JDK proxy is interface-based while CGLIB generates a subclass; and that lesson ran against a real PostgreSQL. This lesson <strong>does not repeat</strong> those cases. We go underneath: how the sticker is stored in the class file, what a JDK proxy class looks like, <strong>building</strong> a container and a transaction from zero, reading <code>this</code> in bytecode, and the part Spring does not teach — annotation processors. How Spring injects dependencies you already have in <a href="/courses/spring-boot/learn?lessonSlug=sb-3-2-dependency-injection">3.2</a>; the reflection basics are <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-2-reflection-methodhandle">lesson 4.2</a> of this course.</p></div>

<h3>0. Setup and step-by-step runs</h3>
<p>You need JDK 21 (<code>java -version</code> must print 21). Create an empty folder and type each file of this lesson (<strong>use the exact file names</strong> so the output matches). <code>java Name.java</code> runs a single source file without <code>javac</code> (JEP 330, Java 11); the <strong>first</strong> class in the file is the one that runs — so in every file below the class with <code>main</code> comes first. A file name starting with a digit means the class must not be <code>public</code>.</p>
<pre><code class="language-bash">java 01-retention.java                  <span class="tok-comment"># section 2: how long a sticker lives</span>
javac -d build 01-retention.java        <span class="tok-comment"># section 2: compile so javap can inspect the class file</span>
javap -v -p -cp build Demo              <span class="tok-comment"># section 2: see RuntimeVisibleAnnotations</span>
java 03-doc-annotation.java             <span class="tok-comment"># section 3: read stickers at run time + three traps</span>
java 04-mini-di.java                    <span class="tok-comment"># section 4: mini DI container</span>
java 05-proxy-co-ban.java               <span class="tok-comment"># section 5: java.lang.reflect.Proxy</span>
java 06-mini-tx.java                    <span class="tok-comment"># section 7: mini @Transactional</span>
java 07-ghep-di-tx.java                 <span class="tok-comment"># sections 8–9: put it together + same-class calls</span>
java 08-ke-thua.java                    <span class="tok-comment"># section 10: inheritance-style proxy</span></code></pre>
<p>Every number and line in this lesson comes from <strong>one run on the author's machine</strong> (JDK 21.0.9, macOS arm64, 10 cores). Proxy class names such as <code>$Proxy1</code> and their numbers may differ on your machine; the meaning does not.</p>

<h3>1. The big picture: an annotation is a sticker, the reader is what matters</h3>
<p>Everyday analogy: a parcel with a <strong>"FRAGILE"</strong> sticker. The sticker does not make the parcel less breakable. But the courier who <em>reads</em> it handles the parcel gently, and the warehouse scanner reads a different sticker and sends it to another conveyor. Annotations work the same way: <code>@Transactional</code> on a method does not open a transaction; <strong>someone reads it</strong> and acts. Java has exactly three kinds of "sticker readers":</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Reader 1</span><span class="lz-t">The compiler</span><span class="lz-d"><code>@Override</code>, <code>@FunctionalInterface</code>: <code>javac</code> checks them itself and then drops the sticker (<code>SOURCE</code>).</span></div>
<div class="lz-step"><span class="lz-k">Reader 2</span><span class="lz-t">Annotation processor</span><span class="lz-d">Runs <em>inside</em> <code>javac</code>: reads stickers, reports compile errors or <strong>generates extra source files</strong> (section 11).</span></div>
<div class="lz-step"><span class="lz-k">Reader 3</span><span class="lz-t">Framework at run time</span><span class="lz-d">Spring, JUnit, Jackson: use reflection to read <code>RUNTIME</code> stickers, then act (sections 3–9).</span></div>
</div>
<p>And this is the path of a sticker from source code to run time — understanding this picture is understanding the point of <code>@Retention</code>:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">The <code>.java</code> file</div><div class="lz-nsub">Every sticker is here — including <code>SOURCE</code> stickers.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>javac</code> + processor</div><div class="lz-nsub">The processor sees source stickers. After this step <code>SOURCE</code> stickers are thrown away.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">The <code>.class</code> file</div><div class="lz-nsub"><code>CLASS</code> stickers sit in the <code>RuntimeInvisibleAnnotations</code> attribute; <code>RUNTIME</code> stickers sit in <code>RuntimeVisibleAnnotations</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">The JVM loads the class</div><div class="lz-nsub">Only "visible" stickers are exposed to reflection (<code>getAnnotation</code>).</div></div></div>
</div>
<div class="callout ok"><p><strong>Compared with Node.js:</strong> TypeScript has <em>decorators</em> (<code>@Injectable()</code> in NestJS) that look like annotations, and NestJS has DI too. The difference is that Java <strong>checks types at compile time</strong> and stores the sticker directly in bytecode. And <code>java.lang.reflect.Proxy</code> (section 5) has a sibling right in JavaScript: <code>new Proxy(target, handler)</code> — but a JS Proxy can intercept <em>any</em> property with no interface needed, while a Java Proxy intercepts only the methods of the interfaces you give it (section 10).</p></div>

<h3>2. Declaring an annotation: @Retention, @Target and friends</h3>
<p>An annotation is declared with <code>@interface</code>. Each "element" looks like a method with no parameters: <code>String value();</code>, <code>int thuTu() default 0;</code>. Element types are limited (primitives, <code>String</code>, <code>Class</code>, <code>enum</code>, another annotation, or arrays of those); if the only element is named <code>value</code> you can write <code>@Lenh("x")</code>. The five "meta-annotations" (stickers on stickers) you need to know:</p>
<table>
<thead><tr><th>Meta-annotation</th><th>What it decides</th><th>Values / notes</th></tr></thead>
<tbody>
<tr><td><code>@Retention</code></td><td>How far the sticker <strong>lives</strong></td><td><code>SOURCE</code> (source only), <code>CLASS</code> (in the <code>.class</code>, reflection cannot see it), <code>RUNTIME</code> (visible when running). <strong>Not written ⇒ default is <code>CLASS</code></strong></td></tr>
<tr><td><code>@Target</code></td><td>Which <strong>kind of element</strong> it may be stuck on</td><td><code>TYPE</code>, <code>METHOD</code>, <code>FIELD</code>, <code>PARAMETER</code>, <code>CONSTRUCTOR</code>…; wrong place ⇒ <strong>compile error</strong></td></tr>
<tr><td><code>@Inherited</code></td><td>A subclass "inherits" the superclass's sticker</td><td>Only for stickers on a <strong>class</strong>, only through <code>extends</code></td></tr>
<tr><td><code>@Repeatable</code></td><td>Allows the same sticker several times</td><td>Needs a second "container" annotation holding an array of them</td></tr>
<tr><td><code>@Documented</code></td><td>Javadoc records the sticker in the docs</td><td>No effect at run time</td></tr>
</tbody>
</table>
<p>Run <code>01-retention.java</code>: four different stickers on one class and one method. Three have different <code>@Retention</code> values, the fourth <strong>forgets</strong> <code>@Retention</code>:</p>
<pre><code class="language-java">import java.lang.annotation.*;
import java.lang.reflect.*;

@ChiTrongMa @CoTrongClass @LucChay @QuenGhi
class Demo {
    @ChiTrongMa @CoTrongClass @LucChay @QuenGhi
    public void chay() {}

    public static void main(String[] args) throws Exception {
        System.out.println("--- annotation tren LOP Demo, doc bang reflection ---");
        for (Annotation a : Demo.class.getAnnotations()) System.out.println(a);
        System.out.println("--- annotation tren HAM chay() ---");
        for (Annotation a : Demo.class.getMethod("chay").getAnnotations()) System.out.println(a);
        System.out.println("QuenGhi doc duoc khong? " + Demo.class.isAnnotationPresent(QuenGhi.class));
        System.out.println("QuenGhi co @Retention? " + QuenGhi.class.getAnnotation(Retention.class));
    }
}

// Ba the dan, ba muc "song" khac nhau
@Retention(RetentionPolicy.SOURCE)  @interface ChiTrongMa {}      // chi co trong file .java
@Retention(RetentionPolicy.CLASS)   @interface CoTrongClass {}    // co trong file .class, JVM KHONG nap
@Retention(RetentionPolicy.RUNTIME) @interface LucChay {}         // co ca khi chay -&gt; doc duoc bang reflection
@interface QuenGhi {}                                              // khong ghi @Retention -&gt; mac dinh la CLASS
</code></pre>
<p>Output:</p>
<div class="out">--- annotation tren LOP Demo, doc bang reflection ---
@LucChay()
--- annotation tren HAM chay() ---
@LucChay()
QuenGhi doc duoc khong? false
QuenGhi co @Retention? null</div>
<p>Only <code>@LucChay</code> appears. Where did the other three go? Compile, then look straight into the class file with <code>javap</code> (see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-1-bytecode-javap">lesson 1.1</a> for how to read it):</p>
<pre><code class="language-bash">javac -d build 01-retention.java
javap -v -p -cp build Demo</code></pre>
<p>These are the relevant lines (filtered with <code>grep</code>; there are two groups because the stickers are on both the class and the method):</p>
<div class="out">   #71 = Utf8               LLucChay;
   #73 = Utf8               LCoTrongClass;
   #74 = Utf8               LQuenGhi;
  public void chay();
    RuntimeVisibleAnnotations:
      0: #71()
    RuntimeInvisibleAnnotations:
      0: #73()
      1: #74()
RuntimeVisibleAnnotations:
  0: #71()
RuntimeInvisibleAnnotations:
  0: #73()
  1: #74()</div>
<ul>
<li><code>@LucChay</code> (<code>RUNTIME</code>) is in the <code>RuntimeVisibleAnnotations</code> attribute — the JVM hands it to reflection.</li>
<li><code>@CoTrongClass</code> (<code>CLASS</code>) and <code>@QuenGhi</code> (nothing written ⇒ <code>CLASS</code>) are in <code>RuntimeInvisibleAnnotations</code> — <strong>in the class file but invisible to reflection</strong>. They serve tools that read bytecode (static analysis, weaving tools).</li>
<li><code>@ChiTrongMa</code> (<code>SOURCE</code>) has <strong>no line at all</strong>: its name does not appear in the constant pool (<code>LChiTrongMa;</code> is absent). It died as soon as <code>javac</code> finished.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — Forgetting <code>@Retention(RUNTIME)</code>: <code>getAnnotation</code> returns <code>null</code> with no error.</strong> In the output above: <code>QuenGhi</code> has no <code>@Retention</code> ⇒ default <code>CLASS</code> ⇒ <code>isAnnotationPresent</code> is <code>false</code>. The code compiles and runs; it just "sees nothing". If you write a small framework (as in sections 4 and 7) and your sticker "goes missing", <strong>look at <code>@Retention</code> first</strong>.</p></div>
<p>Now <code>@Target</code>: <code>02-target-loi.java</code> sticks a method-only annotation on a class; compile with <code>javac -d build 02-target-loi.java</code>:</p>
<pre><code class="language-java">import java.lang.annotation.*;

@Target(ElementType.METHOD)            // chi duoc dan len HAM
@Retention(RetentionPolicy.RUNTIME)
@interface Chay {}

@Chay                                   // dan len LOP -&gt; trinh bien dich tu choi
class SaiViTri {
    @Chay void ok() {}                  // dan len HAM -&gt; hop le
}</code></pre>
<div class="out">02-target-loi.java:7: error: annotation interface not applicable to this kind of declaration
@Chay                                   // dan len LOP -&gt; trinh bien dich tu choi
^
1 error</div>
<p>Practical meaning: <code>@Target</code> is a <strong>guard rail</strong> — it stops users of your annotation from putting it in the wrong place at compile time, far cheaper than finding out at run time in production.</p>

<h3>3. Reading annotations at run time — and three traps</h3>
<p>Reading a <code>RUNTIME</code> sticker uses a few familiar methods: <code>isAnnotationPresent(X.class)</code>, <code>getAnnotation(X.class)</code> (returns <code>null</code> if absent), <code>getAnnotations()</code>, <code>getDeclaredAnnotation</code> (ignores inherited stickers), <code>getAnnotationsByType</code> (understands <code>@Repeatable</code>), and <code>getParameterAnnotations()</code> for parameters. They exist on <code>Class</code>, <code>Method</code>, <code>Field</code>, <code>Constructor</code>, <code>Parameter</code> (the characters of lesson 4.2). <code>03-doc-annotation.java</code> packs all three traps into one run:</p>
<pre><code class="language-java">import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;

class DocAnnotation {
    public static void main(String[] args) throws Exception {
        // 1) doc annotation co tham so + gia tri mac dinh
        Method m = LopCon.class.getMethod("xuLy", String.class);
        Lenh l = m.getAnnotation(Lenh.class);
        System.out.println("ten=" + l.value() + " quyen=" + l.quyen() + " thuTu=" + l.thuTu());
        System.out.println("toString: " + l);

        // 2) ban than doi tuong annotation la gi?
        Class&lt;?&gt; c = l.getClass();
        System.out.println("lop cua annotation: " + c.getName() + " | la proxy? " + Proxy.isProxyClass(c));
        System.out.println("no cai interface: " + Arrays.toString(c.getInterfaces()));

        // 3) annotation tren THAM SO
        Annotation[][] pa = m.getParameterAnnotations();
        System.out.println("annotation tren tham so 0: " + Arrays.toString(pa[0]));

        // 4) @Inherited: chi co tac dung voi LOP, chi qua extends
        System.out.println("--- @Inherited ---");
        System.out.println("LopCon.getAnnotation(DichVu)         = " + LopCon.class.getAnnotation(DichVu.class));
        System.out.println("LopCon.getDeclaredAnnotation(DichVu) = " + LopCon.class.getDeclaredAnnotation(DichVu.class));
        System.out.println("LopCon.getAnnotation(KhongKeThua)    = " + LopCon.class.getAnnotation(KhongKeThua.class));

        // 5) BAY: annotation dat tren interface KHONG sang lop cai dat
        System.out.println("--- annotation tren interface ---");
        Method trenInterface = GiaoDien.class.getMethod("tinh");
        Method trenLop = LopCai.class.getMethod("tinh");
        System.out.println("GiaoDien.tinh  -&gt; " + trenInterface.getAnnotation(Lenh.class));
        System.out.println("LopCai.tinh    -&gt; " + trenLop.getAnnotation(Lenh.class));
        System.out.println("LopCai (class) -&gt; " + LopCai.class.getAnnotation(DichVu.class));

        // 6) @Repeatable
        System.out.println("--- @Repeatable ---");
        Vaitro[] vs = VaiTroDemo.class.getAnnotationsByType(Vaitro.class);
        for (Vaitro v : vs) System.out.println("vai tro: " + v.value());
        System.out.println("getAnnotation(Vaitro) = " + VaiTroDemo.class.getAnnotation(Vaitro.class));
        System.out.println("getAnnotation(DanhSachVaitro) = " + VaiTroDemo.class.getAnnotation(DanhSachVaitro.class));
    }
}

@Retention(RetentionPolicy.RUNTIME) @Target({ElementType.METHOD}) @interface Lenh {
    String value();                       // ten bat buoc
    String quyen() default "USER";        // co gia tri mac dinh
    int thuTu() default 0;
}
@Retention(RetentionPolicy.RUNTIME) @Target(ElementType.PARAMETER) @interface TenSv {}
@Retention(RetentionPolicy.RUNTIME) @Inherited @Target(ElementType.TYPE) @interface DichVu {}
@Retention(RetentionPolicy.RUNTIME) @Target(ElementType.TYPE) @interface KhongKeThua {}

@Retention(RetentionPolicy.RUNTIME) @Repeatable(DanhSachVaitro.class) @interface Vaitro { String value(); }
@Retention(RetentionPolicy.RUNTIME) @interface DanhSachVaitro { Vaitro[] value(); }

@DichVu @KhongKeThua class LopCha {}
class LopCon extends LopCha {
    @Lenh(value = "xu-ly", thuTu = 2)
    public void xuLy(@TenSv String ten) {}
}

interface GiaoDien { @Lenh("tinh") void tinh(); }
@DichVu class LopCai implements GiaoDien { public void tinh() {} }

@Vaitro("GIANG-VIEN") @Vaitro("QUAN-TRI") class VaiTroDemo {}</code></pre>
<div class="out">ten=xu-ly quyen=USER thuTu=2
toString: @Lenh(quyen="USER", thuTu=2, value="xu-ly")
lop cua annotation: $Proxy1 | la proxy? true
no cai interface: [interface Lenh]
annotation tren tham so 0: [@TenSv()]
--- @Inherited ---
LopCon.getAnnotation(DichVu)         = @DichVu()
LopCon.getDeclaredAnnotation(DichVu) = null
LopCon.getAnnotation(KhongKeThua)    = null
--- annotation tren interface ---
GiaoDien.tinh  -&gt; @Lenh(quyen="USER", thuTu=0, value="tinh")
LopCai.tinh    -&gt; null
LopCai (class) -&gt; @DichVu()
--- @Repeatable ---
vai tro: GIANG-VIEN
vai tro: QUAN-TRI
getAnnotation(Vaitro) = null
getAnnotation(DanhSachVaitro) = @DanhSachVaitro({@Vaitro("GIANG-VIEN"), @Vaitro("QUAN-TRI")})</div>
<p>Reading the output group by group:</p>
<ul>
<li><strong>Default values are real:</strong> <code>quyen=USER thuTu=2</code> — <code>quyen</code> was not written so it takes the default, <code>thuTu</code> was written by hand.</li>
<li><strong>The annotation object itself is a <em>proxy</em>:</strong> <code>lop cua annotation: $Proxy1 | la proxy? true</code>, implementing the interface <code>Lenh</code>. The JDK uses exactly the mechanism you are about to learn in section 5 to build the annotation "object" from data in the class file. Calling <code>l.value()</code> really goes through a JDK handler, not a method you wrote.</li>
<li><strong>Trap 1 — <code>@Inherited</code>:</strong> <code>LopCon</code> "sees" <code>@DichVu</code> through <code>getAnnotation</code>, but <code>getDeclaredAnnotation</code> is <code>null</code> (the sticker is on the superclass). A sticker without <code>@Inherited</code> (<code>KhongKeThua</code>) is not seen by the subclass.</li>
<li><strong>Trap 2 — a sticker on an interface does not reach the implementing class:</strong> <code>GiaoDien.tinh -&gt; @Lenh(...)</code> but <code>LopCai.tinh -&gt; null</code>. <code>@Inherited</code> does <strong>not</strong> save you either: it works class-through-<code>extends</code> only, not for <code>implements</code> and not for methods.</li>
<li><strong>Trap 3 — <code>@Repeatable</code>:</strong> with two <code>@Vaitro</code> stickers, <code>getAnnotation(Vaitro.class)</code> is <code>null</code>! The compiler wraps them into the container annotation <code>@DanhSachVaitro({...})</code>. You must use <code>getAnnotationsByType</code>.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — Looking for the sticker on the interface but reading it from the implementing class (or the other way round).</strong> The JDK returns only stickers <em>placed directly</em> on that element (plus <code>@Inherited</code> on classes). Frameworks such as Spring search further on their own — interfaces, superclasses and even "stickers on stickers" (<code>@Service</code> contains <code>@Component</code>), which gives you the feeling that "the sticker works anywhere". When you write a small framework, <strong>you must decide where to read the sticker</strong> — section 7 shows how this trap bites a mini <code>@Transactional</code>.</p></div>

<h3>4. Write a mini DI container: ~100 lines</h3>
<p>Analogy: a <strong>head chef</strong> receives the order "BaoCao" (a report). The recipe says: BaoCao needs DiemService; DiemService needs a SinhVienRepo and a MailSender. The chef does not shop separately for every dish; there is a notebook: "if a dish is already made, reuse it; if not, make its ingredients first". That is a DI container (<em>Dependency Injection</em> — an object does not <code>new</code> what it needs, it is handed it from outside). Spring does this with thousands of beans; we do it with a handful of classes to see the core. How to use it (constructor or field) you already learned in <a href="/courses/spring-boot/learn?lessonSlug=sb-3-2-dependency-injection">Spring Boot 3.2</a> — here we look at the <strong>machine underneath</strong>.</p>
<p>The <code>get(Class)</code> algorithm, step by step (asking for <code>BaoCao</code>):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Find candidates</span><span class="lz-d">Among registered classes, those that are <code>isAssignableFrom</code> the requested type. 0 candidates ⇒ missing bean; &gt;1 ⇒ ambiguous.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Already built?</span><span class="lz-d">In the singleton table ⇒ return it. Already in the "currently creating" chain ⇒ <strong>cycle</strong>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Pick a constructor</span><span class="lz-d">The one marked <code>@Inject</code>, or the only one. For each parameter: <strong>recurse</strong> into <code>get(parameter type)</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t"><code>newInstance</code></span><span class="lz-d">Only with all dependencies ready do we <code>new</code> via reflection (<code>Constructor.newInstance</code>, lesson 4.2).</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Inject fields</span><span class="lz-d">For each field marked <code>@Inject</code>: <code>setAccessible(true)</code> then <code>Field.set</code> with the bean requested from the container.</span></div>
</div>
<pre><code class="language-java">import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;

class MiniDi {
    public static void main(String[] args) {
        System.out.println("=== 1) container day du ===");
        Container c = new Container(BaoCao.class, DiemService.class, RepoRam.class, MailSender.class);
        BaoCao bc = c.get(BaoCao.class);
        System.out.println(bc.chay());
        System.out.println("get lan 2 cung object? " + (c.get(BaoCao.class) == bc));
        System.out.println("DiemService trong BaoCao la cua container? " + (bc.svc == c.get(DiemService.class)));

        System.out.println("=== 2) thieu bean ===");
        try { new Container(DiemService.class, MailSender.class).get(DiemService.class); }
        catch (RuntimeException e) { System.out.println(e.getClass().getSimpleName() + ": " + e.getMessage()); }

        System.out.println("=== 3) hai bean cung kieu ===");
        try { new Container(DiemService.class, RepoRam.class, RepoFile.class, MailSender.class).get(DiemService.class); }
        catch (RuntimeException e) { System.out.println(e.getClass().getSimpleName() + ": " + e.getMessage()); }

        System.out.println("=== 4) vong tron A -&gt; B -&gt; A ===");
        try { new Container(A.class, B.class).get(A.class); }
        catch (RuntimeException e) { System.out.println(e.getClass().getSimpleName() + ": " + e.getMessage()); }
    }
}

@Retention(RetentionPolicy.RUNTIME) @Target(ElementType.TYPE) @interface Component {}
@Retention(RetentionPolicy.RUNTIME) @Target({ElementType.CONSTRUCTOR, ElementType.FIELD}) @interface Inject {}

class Container {
    private final Map&lt;Class&lt;?&gt;, Object&gt; singletons = new HashMap&lt;&gt;();   // bean da tao
    private final List&lt;Class&lt;?&gt;&gt; dangKy = new ArrayList&lt;&gt;();            // lop da dang ky
    private final Deque&lt;Class&lt;?&gt;&gt; dangTao = new ArrayDeque&lt;&gt;();         // chuoi dang tao (de bat vong tron)

    Container(Class&lt;?&gt;... lop) {
        for (Class&lt;?&gt; k : lop) {
            if (!k.isAnnotationPresent(Component.class)) throw new IllegalArgumentException(k.getSimpleName() + " thieu @Component");
            dangKy.add(k);
        }
    }

    @SuppressWarnings("unchecked")
    &lt;T&gt; T get(Class&lt;T&gt; kieu) {
        List&lt;Class&lt;?&gt;&gt; ung = dangKy.stream().filter(kieu::isAssignableFrom).toList();   // ung vien: lop nao GAN duoc vao kieu
        if (ung.isEmpty()) throw new NoSuchBean("khong co bean nao cho " + kieu.getSimpleName() + " (chuoi: " + chuoi() + ")");
        if (ung.size() &gt; 1) throw new NoSuchBean(kieu.getSimpleName() + " co " + ung.size() + " ung vien: " + ung.stream().map(Class::getSimpleName).toList());
        return (T) layHoacTao(ung.get(0));
    }

    private Object layHoacTao(Class&lt;?&gt; k) {
        Object co = singletons.get(k);
        if (co != null) return co;
        if (dangTao.contains(k)) throw new IllegalStateException("vong tron: " + chuoi() + " -&gt; " + k.getSimpleName());
        dangTao.addLast(k);
        try {
            Constructor&lt;?&gt; ct = chonConstructor(k);
            Object[] doi = Arrays.stream(ct.getParameterTypes()).map(this::get).toArray();   // de quy: tao phu thuoc truoc
            ct.setAccessible(true);
            Object o = ct.newInstance(doi);
            for (Field f : k.getDeclaredFields()) {                                          // tiem vao truong @Inject
                if (!f.isAnnotationPresent(Inject.class)) continue;
                f.setAccessible(true);
                f.set(o, get(f.getType()));
            }
            System.out.println("  " + "  ".repeat(dangTao.size() - 1) + "da tao " + k.getSimpleName());
            singletons.put(k, o);
            return o;
        } catch (ReflectiveOperationException e) { throw new IllegalStateException(e); }
        finally { dangTao.removeLast(); }
    }

    private Constructor&lt;?&gt; chonConstructor(Class&lt;?&gt; k) {
        Constructor&lt;?&gt;[] cs = k.getDeclaredConstructors();
        for (Constructor&lt;?&gt; c : cs) if (c.isAnnotationPresent(Inject.class)) return c;
        if (cs.length == 1) return cs[0];
        throw new IllegalStateException(k.getSimpleName() + " co nhieu constructor, hay dan @Inject len 1 cai");
    }
    private String chuoi() { return String.join(" -&gt; ", dangTao.stream().map(Class::getSimpleName).toList()); }
}
class NoSuchBean extends RuntimeException { NoSuchBean(String m) { super(m); } }

// ---- cac bean mau ----
interface SinhVienRepo { String tim(int id); }
@Component class RepoRam implements SinhVienRepo { public String tim(int id) { return "SV#" + id + " (RAM)"; } }
@Component class RepoFile implements SinhVienRepo { public String tim(int id) { return "SV#" + id + " (file)"; } }
@Component class MailSender { }
@Component class DiemService {
    final SinhVienRepo repo; final MailSender mail;
    @Inject DiemService(SinhVienRepo repo, MailSender mail) { this.repo = repo; this.mail = mail; }
    String diem(int id) { return repo.tim(id) + " = 8.5"; }
}
@Component class BaoCao {
    @Inject DiemService svc;            // tiem vao TRUONG (private-package, khong can setter)
    String chay() { return "bao cao: " + svc.diem(7); }
}
@Component class A { @Inject A(B b) {} }
@Component class B { @Inject B(A a) {} }</code></pre>
<p>Run <code>java 04-mini-di.java</code>:</p>
<div class="out">=== 1) container day du ===
      da tao RepoRam
      da tao MailSender
    da tao DiemService
  da tao BaoCao
bao cao: SV#7 (RAM) = 8.5
get lan 2 cung object? true
DiemService trong BaoCao la cua container? true
=== 2) thieu bean ===
NoSuchBean: khong co bean nao cho SinhVienRepo (chuoi: DiemService)
=== 3) hai bean cung kieu ===
NoSuchBean: SinhVienRepo co 2 ung vien: [RepoRam, RepoFile]
=== 4) vong tron A -&gt; B -&gt; A ===
IllegalStateException: vong tron: A -&gt; B -&gt; A</div>
<ul>
<li><strong>Creation order</strong> (indentation = nesting depth): <code>RepoRam</code> and <code>MailSender</code> first, then <code>DiemService</code>, <code>BaoCao</code> last — a dependency is always born before whatever needs it. The second <code>get</code> returns the <strong>same object</strong> (singleton) and <code>BaoCao.svc</code> is the container's bean.</li>
<li><strong>Missing bean:</strong> the message includes the "chain" <code>DiemService</code> — who needed it. This is what makes Spring's errors readable: it too says <em>who</em> needs which bean.</li>
<li><strong>Two beans of the same type:</strong> <code>SinhVienRepo</code> has two candidates. Spring lets you choose (<code>@Primary</code>, <code>@Qualifier</code>); we simply throw, to be clear.</li>
<li><strong>Cycle A → B → A:</strong> no order can create both through constructors (A needs B ready, B needs A ready). The container detects it thanks to the "currently creating" chain.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — Thinking "field injection" is a fundamentally different kind of DI.</strong> Look at the code: field injection is just <code>field.setAccessible(true); field.set(o, bean)</code> — one line of reflection. It <strong>lets the object exist in a "not fully wired" state</strong> (between <code>newInstance</code> and <code>set</code>), forces you to drop <code>final</code>, and forces tests to use reflection to push in a fake. Note that technically <code>Field.set</code> after <code>setAccessible(true)</code> can still write to a <code>final</code> field on a regular object (non-<code>static</code>, non-<code>record</code>), yet field injection still forces you to drop <code>final</code>: <code>final</code> must be assigned inside the constructor, and overwriting it via reflection after the constructor finishes leaves the JMM with no guarantee that other threads see the new value — so the object cannot be immutable. That is why constructors are preferred (said in Spring Boot 3.2); now you see it from the <em>container's code</em>.</p></div>
<p><strong>What if…?</strong> What if you create two containers, each with its own singletons? Here "singleton" means <em>one instance per container</em>, not one per JVM (very different from <code>static</code>). What if a singleton bean keeps mutable state and many threads call it? The container protects nothing — that is chapter 8's topic.</p>

<h3>5. java.lang.reflect.Proxy: an electricity meter between the socket and the appliance</h3>
<p>Analogy: an <strong>electricity meter</strong> placed between the wall socket and a fan. The fan spins as before and does not know the meter exists; current flows through the meter — it counts, then passes it on. <code>Proxy</code> is that meter: an object that <strong>implements the same interface</strong> as the real object, receives every call, does its own job (log, open a transaction, check permissions) and then (if it wants) forwards to the real object. Using it takes one call:</p>
<pre><code class="language-java">Object p = Proxy.newProxyInstance(
        loaderOfTheInterface,               <span class="tok-comment">// ClassLoader that loads the proxy class</span>
        new Class&lt;?&gt;[] {HocPhan.class},    <span class="tok-comment">// interfaces the proxy will implement</span>
        handler);                           <span class="tok-comment">// InvocationHandler: (proxy, method, args) -&gt; Object</span></code></pre>
<p>In <code>05-proxy-co-ban.java</code> our handler prints one line per call and returns whatever value it likes (there is no real object at all — a proxy can "be" the real thing by itself). The code has 9 experiments, each probing one property:</p>
<pre><code class="language-java">import java.lang.reflect.*;
import java.util.*;

class ProxyCoBan {
    public static void main(String[] args) throws Exception {
        InvocationHandler ghiLog = (proxy, method, a) -&gt; {
            System.out.println("  [handler] " + method.getDeclaringClass().getSimpleName() + "." + method.getName() + " (so doi so: " + (a == null ? 0 : a.length) + ")");
            return switch (method.getName()) {
                case "tenMon" -&gt; "PRO192";
                case "soTinChi" -&gt; null;                          // CO Y tra null cho ham tra int
                case "toString" -&gt; "proxy-hoc-phan";
                case "hashCode" -&gt; 42;
                case "equals" -&gt; proxy == a[0];
                case "ghiNhan" -&gt; { throw new java.io.IOException("het cho"); }   // checked, interface KHONG khai bao
                default -&gt; InvocationHandler.invokeDefault(proxy, method, a);     // ham default cua interface
            };
        };
        HocPhan hp = (HocPhan) Proxy.newProxyInstance(HocPhan.class.getClassLoader(), new Class&lt;?&gt;[] {HocPhan.class}, ghiLog);

        System.out.println("1) ban chat cua doi tuong:");
        Class&lt;?&gt; c = hp.getClass();
        System.out.println("  class        = " + c.getName());
        System.out.println("  isProxyClass = " + Proxy.isProxyClass(c));
        System.out.println("  modifiers    = " + Modifier.toString(c.getModifiers()));
        System.out.println("  superclass   = " + c.getSuperclass().getName());
        System.out.println("  interfaces   = " + Arrays.toString(c.getInterfaces()));
        System.out.println("  instanceof HocPhan? " + (hp instanceof HocPhan));
        System.out.println("  handler cung la cua ta? " + (Proxy.getInvocationHandler(hp) == ghiLog));

        System.out.println("2) goi ham thuong:");
        System.out.println("  -&gt; " + hp.tenMon());

        System.out.println("3) ba ham cua Object di qua handler:");
        System.out.println("  -&gt; toString = " + hp);
        System.out.println("  -&gt; hashCode = " + hp.hashCode());
        System.out.println("  -&gt; equals   = " + hp.equals(hp));
        System.out.println("  getClass() khong qua handler: " + hp.getClass().getSimpleName());

        System.out.println("4) ham default cua interface -&gt; invokeDefault:");
        System.out.println("  -&gt; " + hp.mota());

        System.out.println("5) handler tra null cho ham int:");
        try { int t = hp.soTinChi(); System.out.println("  tin chi " + t); }
        catch (Exception e) { System.out.println("  " + e.getClass().getSimpleName() + ": " + e.getMessage()); }

        System.out.println("6) handler nem exception CHECKED ma interface khong khai bao:");
        try { hp.ghiNhan(); }
        catch (Exception e) { System.out.println("  " + e.getClass().getSimpleName() + " boc " + e.getCause()); }

        System.out.println("7) cache lop proxy:");
        Object p2 = Proxy.newProxyInstance(HocPhan.class.getClassLoader(), new Class&lt;?&gt;[] {HocPhan.class}, ghiLog);
        Object p3 = Proxy.newProxyInstance(HocPhan.class.getClassLoader(), new Class&lt;?&gt;[] {HocPhan.class, Comparable.class}, ghiLog);
        System.out.println("  hai proxy cung interface cung lop? " + (p2.getClass() == hp.getClass()) + " | doi tuong khac nhau? " + (p2 != hp));
        System.out.println("  them Comparable -&gt; lop khac? " + (p3.getClass() != hp.getClass()) + " (" + p3.getClass().getName() + ")");

        System.out.println("8) interface public cua JDK -&gt; lop proxy nam o dau?");
        Runnable r = (Runnable) Proxy.newProxyInstance(Runnable.class.getClassLoader(), new Class&lt;?&gt;[] {Runnable.class}, ghiLog);
        System.out.println("  " + r.getClass().getName() + " | module: " + r.getClass().getModule().getName() + " | ten module co dong khong? " + r.getClass().getModule().isNamed());

        System.out.println("9) ep sang lop that:");
        try { Object x = hp; HocPhanThat that = (HocPhanThat) x; }
        catch (ClassCastException e) { System.out.println("  ClassCastException"); }
    }
}

interface HocPhan {
    String tenMon();
    int soTinChi();
    void ghiNhan();
    default String mota() { return "hoc phan " + tenMon(); }
}
class HocPhanThat implements HocPhan {
    public String tenMon() { return "PRO192"; }
    public int soTinChi() { return 3; }
    public void ghiNhan() {}
}</code></pre>
<p>Output:</p>
<div class="out">1) ban chat cua doi tuong:
  class        = $Proxy0
  isProxyClass = true
  modifiers    = final
  superclass   = java.lang.reflect.Proxy
  interfaces   = [interface HocPhan]
  instanceof HocPhan? true
  handler cung la cua ta? true
2) goi ham thuong:
  [handler] HocPhan.tenMon (so doi so: 0)
  -&gt; PRO192
3) ba ham cua Object di qua handler:
  [handler] Object.toString (so doi so: 0)
  -&gt; toString = proxy-hoc-phan
  [handler] Object.hashCode (so doi so: 0)
  -&gt; hashCode = 42
  [handler] Object.equals (so doi so: 1)
  -&gt; equals   = true
  getClass() khong qua handler: $Proxy0
4) ham default cua interface -&gt; invokeDefault:
  [handler] HocPhan.mota (so doi so: 0)
  [handler] HocPhan.tenMon (so doi so: 0)
  -&gt; hoc phan PRO192
5) handler tra null cho ham int:
  [handler] HocPhan.soTinChi (so doi so: 0)
  NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because the return value of "java.lang.reflect.InvocationHandler.invoke(Object, java.lang.reflect.Method, Object[])" is null
6) handler nem exception CHECKED ma interface khong khai bao:
  [handler] HocPhan.ghiNhan (so doi so: 0)
  UndeclaredThrowableException boc java.io.IOException: het cho
7) cache lop proxy:
  hai proxy cung interface cung lop? true | doi tuong khac nhau? true
  them Comparable -&gt; lop khac? true ($Proxy1)
8) interface public cua JDK -&gt; lop proxy nam o dau?
  jdk.proxy1.$Proxy2 | module: jdk.proxy1 | ten module co dong khong? true
9) ep sang lop that:
  ClassCastException</div>
<p>Reading the output (step 2 is just an ordinary method call that goes into the handler as expected):</p>
<ul>
<li><strong>Step 1.</strong> The class is <code>$Proxy0</code> (auto-named), <code>final</code>, <strong>extends <code>java.lang.reflect.Proxy</code></strong>, implements <code>HocPhan</code>. It is <code>instanceof HocPhan</code> but <strong>cannot be any other class</strong> — remember this when you reach step 9.</li>
<li><strong>Step 3.</strong> <strong>The three <code>Object</code> methods are intercepted too:</strong> <code>toString</code>, <code>hashCode</code>, <code>equals</code> all run into the handler (so the handler must deal with them!). <code>getClass()</code> is a <code>final</code> method so it does not go through the handler.</li>
<li><strong>Step 4.</strong> <strong><code>default</code> methods of the interface:</strong> the proxy intercepts those too. To run the default body, call <code>InvocationHandler.invokeDefault(proxy, method, args)</code> (added in Java 16). The log shows <code>mota</code> running and then calling <code>tenMon()</code> <strong>through the handler again</strong>, because <code>this</code> there is the proxy itself.</li>
<li><strong>Step 5.</strong> <strong>Returning <code>null</code> for an <code>int</code> method:</strong> <code>NullPointerException</code> from <code>Integer.intValue()</code> — because the proxy class casts the result to <code>Integer</code> and unboxes it; section 6 points at the exact instruction.</li>
<li><strong>Step 6.</strong> <strong>An undeclared checked exception:</strong> the handler throws <code>IOException</code> but <code>ghiNhan()</code> does not declare it ⇒ <code>UndeclaredThrowableException</code> wraps it. If the handler throws a <code>RuntimeException</code>/<code>Error</code> it passes straight out (section 6 shows why).</li>
<li><strong>Step 7.</strong> <strong>Proxy classes are cached per set of interfaces:</strong> two proxies for the same interface share <strong>one class</strong> (but are two objects); adding <code>Comparable</code> yields a new class <code>$Proxy1</code>. Creating a thousand proxies of one interface does not generate a thousand classes.</li>
<li><strong>Step 8.</strong> <strong>A public JDK interface</strong> (<code>Runnable</code>) puts the proxy class in its own dynamic module (on the author's machine: <code>jdk.proxy1</code>); a non-public interface (like <code>HocPhan</code> in this file) puts the proxy class in the same package as the interface — which is why <code>$Proxy0</code> has no package prefix above.</li>
<li><strong>Step 9.</strong> <strong>Casting to the real class fails:</strong> <code>ClassCastException</code> — the reason Spring Boot defaults to class-inheriting proxies (CGLIB) so you can inject by class type (measured in lesson 3.5; we revisit it in section 8).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — A handler that returns <code>null</code> (or a wrongly-typed number) for a primitive-returning method, and forgetting the three <code>Object</code> methods.</strong> The proxy casts the handler's result to the method's return type: <code>null</code> for <code>int</code> becomes an NPE; returning a <code>Long</code> for an <code>int</code> method becomes a <code>ClassCastException</code>. A handler that does "<code>return method.invoke(target, args)</code>" for everything is fine, but one that does "<code>switch</code> on the method name and return <code>null</code> by default" makes <code>hashCode()</code> return <code>null</code> ⇒ an NPE the moment the proxy goes into a <code>HashMap</code>.</p></div>

<h3>6. Inside the JDK: what the <code>$Proxy0</code> class looks like</h3>
<p>"A class generated at run time" sounds vague, but the JDK can <strong>dump it to a file</strong> so you can look. Run a minimal program with the internal flag <code>-Djdk.proxy.ProxyGenerator.saveGeneratedFiles=true</code> (this flag worked on the author's JDK 21.0.9; it is not a stable API, do not depend on it in products):</p>
<pre><code class="language-java">import java.lang.reflect.*;

class DumpProxy {
    public static void main(String[] args) {
        Dich d = (Dich) Proxy.newProxyInstance(Dich.class.getClassLoader(), new Class&lt;?&gt;[] {Dich.class},
                (p, m, a) -&gt; "xin chao " + a[0]);
        System.out.println(d.chao("Cuong"));
    }
}
interface Dich { String chao(String ten); }</code></pre>
<pre><code class="language-bash">mkdir proxy-dump &amp;&amp; cd proxy-dump
java -Djdk.proxy.ProxyGenerator.saveGeneratedFiles=true ../05b-dump-proxy.java
javap -c -p -cp . '$Proxy0'</code></pre>
<p>A file <code>$Proxy0.class</code> appears in the folder. The bytecode of the method <code>chao(String)</code> — the method that interface <code>Dich</code> declares:</p>
<div class="out">final class $Proxy0 extends java.lang.reflect.Proxy implements Dich {
…
  public final java.lang.String chao(java.lang.String);
    Code:
       0: aload_0
       1: getfield      #24                 // Field java/lang/reflect/Proxy.h:Ljava/lang/reflect/InvocationHandler;
       4: aload_0
       5: getstatic     #67                 // Field m3:Ljava/lang/reflect/Method;
       8: iconst_1
       9: anewarray     #49                 // class java/lang/Object
      12: dup
      13: iconst_0
      14: aload_1
      15: aastore
      16: invokeinterface #32,  4           // InterfaceMethod java/lang/reflect/InvocationHandler.invoke:(Ljava/lang/Object;Ljava/lang/reflect/Method;[Ljava/lang/Object;)Ljava/lang/Object;
      21: checkcast     #62                 // class java/lang/String
      24: areturn
      25: athrow
      26: astore_1
      27: new           #39                 // class java/lang/reflect/UndeclaredThrowableException
      30: dup
      31: aload_1
      32: invokespecial #42                 // Method java/lang/reflect/UndeclaredThrowableException."&lt;init&gt;":(Ljava/lang/Throwable;)V
      35: athrow
    Exception table:
       from    to  target type
           0    25    25   Class java/lang/Error
           0    25    25   Class java/lang/RuntimeException
           0    25    26   Class java/lang/Throwable

…
      73: ldc           #93                 // String Dich
      75: iconst_0
      76: aload_0
      77: invokestatic  #85                 // Method java/lang/Class.forName:(Ljava/lang/String;ZLjava/lang/ClassLoader;)Ljava/lang/Class;
      80: ldc           #94                 // String chao
      82: iconst_1
      83: anewarray     #75                 // class java/lang/Class
      86: dup
      87: iconst_0
      88: ldc           #96                 // String java.lang.String
      90: iconst_0
      91: aload_0
      92: invokestatic  #85                 // Method java/lang/Class.forName:(Ljava/lang/String;ZLjava/lang/ClassLoader;)Ljava/lang/Class;
      95: aastore
      96: invokevirtual #90                 // Method java/lang/Class.getMethod:(Ljava/lang/String;[Ljava/lang/Class;)Ljava/lang/reflect/Method;
      99: putstatic     #67                 // Field m3:Ljava/lang/reflect/Method;
     102: return</div>
<p>Reading from the top — this is <strong>the whole secret of the JDK proxy</strong>:</p>
<ul>
<li><code>final class $Proxy0 extends java.lang.reflect.Proxy implements Dich</code>: it extends <code>Proxy</code> (so it <strong>cannot extend any other class</strong> ⇒ a JDK proxy must be interface-based) and implements <code>Dich</code>.</li>
<li>In <code>chao</code>: <code>getfield Proxy.h</code> fetches the <code>InvocationHandler</code> (the field <code>h</code> held by the superclass <code>Proxy</code>), loads <code>m3</code> (a <code>static</code> <code>Method</code>), packs the arguments into an <code>Object[]</code> (<code>anewarray</code>), then <code>invokeinterface InvocationHandler.invoke</code>. After that <code>checkcast String</code> casts the result — for <code>hashCode()</code> it is <code>checkcast Integer</code> + <code>intValue()</code>, which is exactly the NPE at step 5.</li>
<li><strong>The exception table:</strong> <code>Error</code> and <code>RuntimeException</code> jump to <code>athrow</code> (rethrown as is); any other <code>Throwable</code> jumps to the block that does <code>new UndeclaredThrowableException</code>. That is why <code>IOException</code> is wrapped at step 6.</li>
<li>The <code>method</code> argument the handler receives is <code>m3</code>, loaded in the <code>static</code> block with <code>Class.forName("Dich")</code> and then <code>getMethod("chao", String.class)</code> — i.e. <strong>the interface's own <code>Method</code></strong>, not the implementing class's. Remember this line: it causes a trap in section 7.</li>
</ul>
<p>The JDK's job: generate that class <strong>once per set of interfaces</strong> (step 7 of section 5) and load it with the class loader you supplied. No other magic.</p>

<h3>7. Write a mini @Transactional</h3>
<p>Now combine two parts: annotation (sections 2–3) + proxy (section 5). We need a "fake database" good enough to <strong>see</strong> a rollback: rows written inside a transaction go to a <code>pending</code> list (draft); only <code>COMMIT</code> moves them to <code>rows</code> (saved); <code>ROLLBACK</code> throws the draft away. The current transaction is attached to the <strong>running thread</strong> with a <code>ThreadLocal</code> (essentially how Spring's transaction "follows" the thread too; ThreadLocal details are in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-5-threadlocal-scopedvalue">lesson 9.5</a>).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Call through the proxy</span><span class="lz-d">The caller holds a <code>$Proxy</code>; every call goes into <code>handler.invoke</code>.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Find the sticker on the <em>real class</em></span><span class="lz-d"><code>target.getClass().getMethod(...)</code> then <code>getAnnotation(Transactional)</code> (not the interface's <code>Method</code>!).</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">BEGIN or join</span><span class="lz-d">No transaction yet ⇒ open one; one exists ⇒ raise the "depth" and share it.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Call the real object</span><span class="lz-d"><code>method.invoke(target, args)</code>; the real exception sits inside <code>InvocationTargetException</code> — unwrap with <code>getCause()</code>.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">COMMIT or ROLLBACK</span><span class="lz-d">By rule: <code>RuntimeException</code>/<code>Error</code> ⇒ rollback; checked ⇒ commit, unless <code>rollbackFor</code> says otherwise.</span></div>
</div>
<pre><code class="language-java">import java.io.IOException;
import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;

class MiniTx {
    public static void main(String[] args) throws Exception {
        DiemService diem = TxProxy.wrap(new DiemServiceImpl(), DiemService.class, false);
        System.out.println("lop cua diem: " + diem.getClass().getSimpleName() + " | la DiemServiceImpl? " + (diem instanceof DiemServiceImpl));

        System.out.println("=== A) chay dung ===");
        diem.nhapDiem("an", 9);
        System.out.println("  so dong trong bang: " + diem.dem() + "  " + Db.rows);

        System.out.println("=== B) RuntimeException -&gt; rollback ===");
        try { diem.nhapDiem("binh", -1); } catch (IllegalArgumentException e) { System.out.println("  nguoi goi thay: " + e.getMessage()); }
        System.out.println("  so dong trong bang: " + diem.dem() + "  " + Db.rows);

        System.out.println("=== C) exception CHECKED, mac dinh ===");
        try { diem.nhapFile("chi"); } catch (IOException e) { System.out.println("  nguoi goi thay: " + e.getMessage()); }
        System.out.println("  so dong trong bang: " + diem.dem() + "  " + Db.rows);

        System.out.println("=== D) exception CHECKED + rollbackFor ===");
        try { diem.nhapFileAnToan("dung"); } catch (IOException e) { System.out.println("  nguoi goi thay: " + e.getMessage()); }
        System.out.println("  so dong trong bang: " + diem.dem() + "  " + Db.rows);

        System.out.println("=== E) ham ngoai goi 3 lan ham trong (qua proxy cua bean khac) ===");
        LopService lop = TxProxy.wrap(new LopServiceImpl(diem), LopService.class, false);
        try { lop.nhapCaLop("e:7", "g:8", "h:-5"); } catch (IllegalArgumentException e) { System.out.println("  nguoi goi thay: " + e.getMessage()); }
        System.out.println("  so dong trong bang: " + diem.dem() + "  " + Db.rows);

        System.out.println("=== F) ham ngoai NUOT exception cua ham trong ===");
        lop.nhapBoQua("k:6", "l:-1");
        System.out.println("  so dong trong bang: " + diem.dem() + "  " + Db.rows);

        System.out.println("=== G) tra annotation tren Method cua INTERFACE (sai) ===");
        DiemService sai = TxProxy.wrap(new DiemServiceImpl(), DiemService.class, true);
        try { sai.nhapDiem("m", -1); } catch (IllegalArgumentException e) { System.out.println("  nguoi goi thay: " + e.getMessage()); }
        System.out.println("  so dong trong bang: " + sai.dem() + "  " + Db.rows);
    }
}

@Retention(RetentionPolicy.RUNTIME) @Target({ElementType.METHOD, ElementType.TYPE})
@interface Transactional { Class&lt;? extends Throwable&gt;[] rollbackFor() default {}; }

// "co so du lieu" gia: ghi vao pending, commit moi chuyen sang rows
class Db {
    static final List&lt;String&gt; rows = new ArrayList&lt;&gt;();
    private static final ThreadLocal&lt;Tx&gt; HIEN_TAI = new ThreadLocal&lt;&gt;();      // giao dich gan voi LUONG hien tai
    static class Tx { final List&lt;String&gt; pending = new ArrayList&lt;&gt;(); int sau = 1; boolean chiRollback; }

    static void insert(String dong) {
        Tx tx = HIEN_TAI.get();
        System.out.println("    INSERT " + dong + (tx == null ? "   (khong co giao dich -&gt; ghi luon)" : ""));
        if (tx == null) rows.add(dong); else tx.pending.add(dong);
    }
    static void begin() {
        Tx tx = HIEN_TAI.get();
        if (tx != null) { tx.sau++; System.out.println("    (tham gia giao dich dang co, do sau " + tx.sau + ")"); return; }
        HIEN_TAI.set(new Tx()); System.out.println("    BEGIN");
    }
    static void end(boolean commit) {
        Tx tx = HIEN_TAI.get();
        if (!commit) tx.chiRollback = true;                  // ham trong loi -&gt; danh dau ca giao dich chi con duong rollback
        if (--tx.sau &gt; 0) return;                            // chua phai ham ngoai cung
        HIEN_TAI.remove();
        if (tx.chiRollback) {
            System.out.println("    ROLLBACK" + (commit ? "  (ham trong da danh dau rollback-only)" : ""));
        } else { rows.addAll(tx.pending); System.out.println("    COMMIT"); }
    }
}

class TxProxy {
    @SuppressWarnings("unchecked")
    static &lt;T&gt; T wrap(Object target, Class&lt;T&gt; iface, boolean traTrenMethodInterface) {
        InvocationHandler h = (proxy, m, a) -&gt; {
            // 'm' la Method cua INTERFACE. Annotation nam tren ham cua LOP cai dat =&gt; phai tra tren target
            Method thuc = target.getClass().getMethod(m.getName(), m.getParameterTypes());
            Transactional tx = (traTrenMethodInterface ? m : thuc).getAnnotation(Transactional.class);
            if (tx == null) tx = target.getClass().getAnnotation(Transactional.class);   // du phong: annotation tren lop
            if (tx == null) return invoke(m, target, a);                                  // khong co -&gt; chuyen thang
            Db.begin();
            try {
                Object kq = invoke(m, target, a);
                Db.end(true);
                return kq;
            } catch (Throwable t) {
                Db.end(!phaiRollback(t, tx));
                throw t;
            }
        };
        return (T) Proxy.newProxyInstance(iface.getClassLoader(), new Class&lt;?&gt;[] {iface}, h);
    }
    private static Object invoke(Method m, Object target, Object[] a) throws Throwable {
        try { return m.invoke(target, a); }
        catch (InvocationTargetException e) { throw e.getCause(); }       // lay exception that ra khoi lop boc
    }
    private static boolean phaiRollback(Throwable t, Transactional tx) {
        if (t instanceof RuntimeException || t instanceof Error) return true;     // luat mac dinh
        for (Class&lt;? extends Throwable&gt; k : tx.rollbackFor()) if (k.isInstance(t)) return true;
        return false;                                                              // checked -&gt; commit
    }
}

interface DiemService {
    void nhapDiem(String sv, int diem);
    void nhapFile(String sv) throws IOException;
    void nhapFileAnToan(String sv) throws IOException;
    int dem();
}
class DiemServiceImpl implements DiemService {
    @Transactional public void nhapDiem(String sv, int diem) {
        Db.insert(sv + "=" + diem);
        if (diem &lt; 0) throw new IllegalArgumentException("diem am: " + diem);
    }
    @Transactional public void nhapFile(String sv) throws IOException { Db.insert(sv + "=file"); throw new IOException("dong 7 bi loi"); }
    @Transactional(rollbackFor = IOException.class)
    public void nhapFileAnToan(String sv) throws IOException { Db.insert(sv + "=file"); throw new IOException("dong 7 bi loi"); }
    public int dem() { return Db.rows.size(); }          // khong co annotation
}

interface LopService { void nhapCaLop(String... cap); void nhapBoQua(String... cap); }
class LopServiceImpl implements LopService {
    private final DiemService diem;
    LopServiceImpl(DiemService diem) { this.diem = diem; }     // 'diem' la PROXY cua bean kia
    @Transactional public void nhapCaLop(String... cap) {
        for (String c : cap) { String[] p = c.split(":"); diem.nhapDiem(p[0], Integer.parseInt(p[1])); }
    }
    @Transactional public void nhapBoQua(String... cap) {
        for (String c : cap) {
            String[] p = c.split(":");
            try { diem.nhapDiem(p[0], Integer.parseInt(p[1])); }
            catch (IllegalArgumentException e) { System.out.println("    (ham ngoai nuot loi: " + e.getMessage() + ")"); }
        }
    }
}</code></pre>
<p>Run <code>java 06-mini-tx.java</code>. Seven scenarios A–G:</p>
<div class="out">lop cua diem: $Proxy0 | la DiemServiceImpl? false
=== A) chay dung ===
    BEGIN
    INSERT an=9
    COMMIT
  so dong trong bang: 1  [an=9]
=== B) RuntimeException -&gt; rollback ===
    BEGIN
    INSERT binh=-1
    ROLLBACK
  nguoi goi thay: diem am: -1
  so dong trong bang: 1  [an=9]
=== C) exception CHECKED, mac dinh ===
    BEGIN
    INSERT chi=file
    COMMIT
  nguoi goi thay: dong 7 bi loi
  so dong trong bang: 2  [an=9, chi=file]
=== D) exception CHECKED + rollbackFor ===
    BEGIN
    INSERT dung=file
    ROLLBACK
  nguoi goi thay: dong 7 bi loi
  so dong trong bang: 2  [an=9, chi=file]
=== E) ham ngoai goi 3 lan ham trong (qua proxy cua bean khac) ===
    BEGIN
    (tham gia giao dich dang co, do sau 2)
    INSERT e=7
    (tham gia giao dich dang co, do sau 2)
    INSERT g=8
    (tham gia giao dich dang co, do sau 2)
    INSERT h=-5
    ROLLBACK
  nguoi goi thay: diem am: -5
  so dong trong bang: 2  [an=9, chi=file]
=== F) ham ngoai NUOT exception cua ham trong ===
    BEGIN
    (tham gia giao dich dang co, do sau 2)
    INSERT k=6
    (tham gia giao dich dang co, do sau 2)
    INSERT l=-1
    (ham ngoai nuot loi: diem am: -1)
    ROLLBACK  (ham trong da danh dau rollback-only)
  so dong trong bang: 2  [an=9, chi=file]
=== G) tra annotation tren Method cua INTERFACE (sai) ===
    INSERT m=-1   (khong co giao dich -&gt; ghi luon)
  nguoi goi thay: diem am: -1
  so dong trong bang: 3  [an=9, chi=file, m=-1]</div>
<ul>
<li><strong>A:</strong> <code>BEGIN → INSERT → COMMIT</code>, the table has 1 row. The first line shows that the bean the caller holds is <code>$Proxy0</code>, not <code>DiemServiceImpl</code>.</li>
<li><strong>B:</strong> a <code>RuntimeException</code> ⇒ <code>ROLLBACK</code>; the row <code>binh=-1</code> disappears (still 1 row). The caller still receives the original exception because the handler rethrows <code>e.getCause()</code>.</li>
<li><strong>C:</strong> <code>IOException</code> is <strong>checked</strong> ⇒ under the default rule (the same rule Spring has, mentioned in lesson 3.5) <strong>COMMIT</strong>: the row <code>chi=file</code> <em>is saved</em> even though the caller got an exception. <strong>D:</strong> add <code>rollbackFor = IOException.class</code> and it ROLLS BACK, the table is unchanged.</li>
<li><strong>E — joining an existing transaction:</strong> <code>nhapCaLop</code> opens a transaction; three calls into <code>diem.nhapDiem</code> (through <em>the other bean's proxy</em>) print <code>tham gia giao dich dang co, do sau 2</code> — the same transaction. The third row fails ⇒ <strong>all three rows</strong> roll back (the table still has 2 rows as before). This is the "REQUIRED" behaviour Spring uses by default (Spring has many other propagation kinds — not taught here).</li>
<li><strong>F — rollback-only:</strong> the outer method <em>swallows</em> the inner method's exception and keeps going, but the inner call already marked the shared transaction "only rollback is left". Result: the outermost tries to COMMIT yet actually does <code>ROLLBACK (ham trong da danh dau rollback-only)</code>; even the valid <code>k=6</code> is lost. (Spring handles this by throwing <code>UnexpectedRollbackException</code> to the outermost caller; our mini only prints a line.)</li>
<li><strong>G — the trap of reading the sticker from the interface's <code>Method</code>:</strong> we switch on the flag <code>traTrenMethodInterface</code>: the handler looks up <code>m.getAnnotation(...)</code> where <code>m</code> is the <em>interface's</em> <code>Method</code> (exactly what section 6 pointed out). The sticker is on the implementing class so it is <strong>not found</strong> ⇒ no transaction: <code>INSERT m=-1 (khong co giao dich -&gt; ghi luon)</code> and the bad row is saved permanently (the table grows to 3 rows).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — A JDK proxy handler receives the <em>interface's</em> <code>Method</code>, but the sticker sits on the <em>implementing class</em>.</strong> Looking up <code>method.getAnnotation(Transactional.class)</code> gives <code>null</code> — the result is "runs quietly, no transaction", case G above. You must look at <code>target.getClass().getMethod(name, parameterTypes)</code>. Spring does this for you (and searches interfaces and superclasses too); when you write it yourself, this is the first mistake nearly everyone makes.</p></div>
<p><strong>What if…?</strong> What if the <code>@Transactional</code> method finishes and you hand follow-up work to another thread (<code>@Async</code>, <code>CompletableFuture</code>)? The <code>ThreadLocal</code> belongs to the old thread; the new thread has <strong>no</strong> transaction. What if the method runs long (calling an external service inside)? The transaction (and its database connection) is held for the whole time — so keep transactions short, exactly as in the model answer of <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">interview lesson 4.5 (Java/Spring)</a>.</p>

<h3>8. Put it together: the container wraps proxies itself</h3>
<p>Spring has a concept called <em>BeanPostProcessor</em> (lets you "process a bean after it is created" — the lifecycle you learned in <a href="/courses/spring-boot/learn?lessonSlug=sb-3-4-bean-lifecycle">Spring Boot 3.4</a>): a freshly built bean is passed through it, and it may <strong>replace the bean with a proxy</strong>. Our mini container does exactly that in one line: after <code>newInstance</code>, if the class has a <code>@Transactional</code> sticker it returns <code>TxProxy.wrap(o, interface)</code> instead of <code>o</code>. The file <code>07-ghep-di-tx.java</code> (148 lines) copies the container from section 4 (shortened, cycle detection dropped) and the transaction from section 7 (the wrong-lookup flag removed, <code>chay(Runnable)</code> added for section 9). The changed part of the container:</p>
<pre><code class="language-java">// ---------- container rut gon tu 04: chi tiem qua constructor, them buoc boc proxy ----------
class Container {
    private final List&lt;Class&lt;?&gt;&gt; dangKy = new ArrayList&lt;&gt;();
    private final Map&lt;Class&lt;?&gt;, Object&gt; singletons = new HashMap&lt;&gt;();
    Container(Class&lt;?&gt;... lop) { dangKy.addAll(List.of(lop)); }

    @SuppressWarnings("unchecked") &lt;T&gt; T get(Class&lt;T&gt; kieu) {
        Class&lt;?&gt; k = dangKy.stream().filter(kieu::isAssignableFrom).findFirst().orElseThrow();
        Object co = singletons.get(k);
        if (co == null) { co = tao(k); singletons.put(k, co); }
        return (T) co;
    }
    private Object tao(Class&lt;?&gt; k) {
        try {
            Constructor&lt;?&gt; ct = k.getDeclaredConstructors()[0];
            ct.setAccessible(true);
            Object[] doi = new Object[ct.getParameterCount()];
            for (int i = 0; i &lt; doi.length; i++) doi[i] = get(ct.getParameterTypes()[i]);
            Object o = ct.newInstance(doi);
            return coTransactional(k) &amp;&amp; k.getInterfaces().length &gt; 0 ? TxProxy.wrap(o, k.getInterfaces()[0]) : o;   // &lt;-- buoc 'BeanPostProcessor' cua ta
        } catch (ReflectiveOperationException e) { throw new IllegalStateException(e); }
    }
    private static boolean coTransactional(Class&lt;?&gt; k) {
        if (k.isAnnotationPresent(Transactional.class)) return true;
        for (Method m : k.getDeclaredMethods()) if (m.isAnnotationPresent(Transactional.class)) return true;
        return false;
    }
}</code></pre>
<p>The first two cases — the container returns a proxy, and the consequence of an interface-based proxy (case 2 is an outside call through the proxy: <code>BEGIN → INSERT → ROLLBACK</code>, <code>rows = []</code>):</p>
<div class="out">=== 1) container tra PROXY khi lop co @Transactional ===
  bean lay ra: $Proxy4 | la SoImpl? false
  xin theo LOP cai dat -&gt; ClassCastException
=== 2) goi tu ben ngoai: co giao dich ===
    BEGIN
    INSERT an=-1
    ROLLBACK
  loi: diem am
  rows = []</div>
<p>The container returns <code>$Proxy4</code> (the number depends on how many proxies were created earlier); asking for the <strong>implementing class</strong> <code>SoImpl</code> blows up with <code>ClassCastException</code> because the proxy is only a <code>So</code>, not a <code>SoImpl</code>. In Spring, if you inject by class and the bean is a JDK-style proxy you hit exactly this error; lesson 3.5 measured both proxy modes on real Spring.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Caller (<code>BaoCao</code>…)</span><span class="lz-v">Holds a reference of interface type <code>So</code>. Knows nothing about the proxy.</span></div>
<div class="lz-layer"><span class="lz-k">Proxy <code>$ProxyN</code></span><span class="lz-v">The <strong>first</strong> object. Receives the call, finds the sticker, BEGIN/COMMIT/ROLLBACK, then <code>method.invoke(target, …)</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Real object <code>SoImpl</code></span><span class="lz-v">The <strong>second</strong> object. <code>this</code> in all its methods points at <strong>itself</strong>, not at the proxy.</span></div>
</div>

<h3>9. Why a call inside the same class does not go through the proxy</h3>
<p>Look at the stack diagram above: there are <strong>two objects</strong>. A call from outside goes through the proxy layer. But when the real object's method calls another method of itself, it has only one thing to call: <code>this</code> — and <code>this</code> is the <strong>real object</strong>, not the proxy. The method <code>ghiHaiLan</code> of <code>SoImpl</code> has no annotation and calls <code>this.ghi(...)</code> twice. The bytecode (<code>javap -c -p -cp build7 SoImpl</code> after <code>javac -d build7 07-ghep-di-tx.java</code>):</p>
<div class="out">  public void ghiHaiLan(java.lang.String, java.lang.String);
    Code:
       0: getstatic     #33                 // Field java/lang/System.out:Ljava/io/PrintStream;
       3: aload_0
       4: invokevirtual #39                 // Method java/lang/Object.getClass:()Ljava/lang/Class;
       7: invokestatic  #43                 // Method java/lang/reflect/Proxy.isProxyClass:(Ljava/lang/Class;)Z
      10: invokedynamic #49,  0             // InvokeDynamic #1:makeConcatWithConstants:(Z)Ljava/lang/String;
      15: invokevirtual #52                 // Method java/io/PrintStream.println:(Ljava/lang/String;)V
      18: aload_0
      19: aload_1
      20: iconst_5
      21: invokevirtual #57                 // Method ghi:(Ljava/lang/String;I)V
      24: aload_0
      25: aload_2
      26: iconst_m1
      27: invokevirtual #57                 // Method ghi:(Ljava/lang/String;I)V
      30: return</div>
<p>The two pairs <code>aload_0</code> + <code>invokevirtual ghi</code> at offsets 18–21 and 24–27: <code>aload_0</code> is <strong><code>this</code></strong>, and <code>invokevirtual</code> calls the method on <strong>the dynamic class of this object</strong> (here the real <code>SoImpl</code>). There is <strong>no place</strong> in the bytecode to "slip a proxy in": the proxy is a different object, outside, held by the caller. That is the whole explanation, unrelated to Spring or transactions. The run result (case 3 in <code>07</code>):</p>
<div class="out">=== 3) ghiHaiLan() goi this.ghi() ===
    (this la proxy? false)
    INSERT binh=5   (khong co giao dich -&gt; ghi luon)
    INSERT chi=-1   (khong co giao dich -&gt; ghi luon)
  loi: diem am
  rows = [binh=5, chi=-1]</div>
<p>The line <code>this la proxy? false</code> is the evidence. Both <code>INSERT</code>s say <code>khong co giao dich -&gt; ghi luon</code> (no transaction, written immediately); the second throws but the first row <code>binh=5</code> is already saved — "half-done" data. That is why the first question an experienced person asks is always "is this <code>@Transactional</code> method called from <em>outside the bean</em> or from inside it?".</p>
<p>Three fixes, all running in file <code>07</code>:</p>
<div class="out">=== 4) cach 1: dat @Transactional len ham ngoai ===
    BEGIN
    INSERT dung=5
    INSERT em=-1
    ROLLBACK
  loi: diem am
  rows = []
=== 5) cach 2: tach ham trong sang bean khac (moi loi goi la mot giao dich RIENG) ===
    BEGIN
    INSERT ga=5
    COMMIT
    BEGIN
    INSERT hoa=-1
    ROLLBACK
  loi: diem am
  rows = [ga=5]
=== 6) cach 3: giao dich viet bang ma (template) ===
    BEGIN
    INSERT khoa=5
    INSERT lan=-1
    ROLLBACK
  loi: diem am
  rows = [ga=5]</div>
<ul>
<li><strong>Fix 1 — put the sticker on the outer method (case 4):</strong> <code>ghiHaiLanCoTx</code> is called through the proxy ⇒ opens a transaction; inside, <code>this.ghi</code> bypassing the proxy no longer matters because <strong>the transaction is already open</strong>. Result: both rows ROLL BACK, <code>rows = []</code>. This is usually what you want (the whole batch is one unit).</li>
<li><strong>Fix 2 — move to another bean (case 5):</strong> <code>ghiMot</code> is <em>another bean's proxy</em> so every call goes through a proxy. <strong>But look at the result:</strong> two <em>separate</em> transactions (<code>BEGIN…COMMIT</code> then <code>BEGIN…ROLLBACK</code>) ⇒ <code>rows = [ga=5]</code>, neither both nor nothing. Splitting a bean gives you "calls through the proxy", <strong>not</strong> "atomic" — for atomic you must also put the sticker on the outer method (combine fixes 1 + 2, as in the lesson 3.5 solution). Fix 2 is right when you <em>want</em> separate transactions, e.g. an audit log that must not roll back with the main transaction.</li>
<li><strong>Fix 3 — write the transaction in code (case 6):</strong> <code>TxProxy.chay(() -&gt; …)</code> is a mini version of Spring's <code>TransactionTemplate</code>: no proxy is needed so there is no self-call trap. Result: ROLLBACK, <code>rows</code> unchanged.</li>
</ul>
<p>Case 7 is the "silently dangerous" version — <strong><code>this</code> escaping</strong>:</p>
<div class="out">=== 7) 'this' lot ra ngoai ===
    INSERT tb=-1   (khong co giao dich -&gt; ghi luon)
  loi: diem am
  rows = [ga=5, tb=-1]</div>
<p><code>SoImpl.nhacNho()</code> passes <code>this</code> to <code>ThongBao</code>, and <code>ThongBao</code> calls <code>so.ghi(...)</code> on the <strong>real object</strong>: no transaction, the failing write is saved at once (<code>tb=-1</code>). Registering a listener, a callback, putting <code>this</code> into a lambda that runs on another thread… all repeat the same trap: <strong>wherever you hand <code>this</code> out, the receiver holds the object without a proxy</strong>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Thinking "a same-class call skips the proxy" is a JDK-proxy defect and switching to CGLIB ends it.</strong> The cause is that <strong>the proxy wraps another object</strong> (two objects), not the proxy kind. Section 10 runs a "pure" inheritance proxy to show this, and why Spring (CGLIB by default, measured in lesson 3.5) still hits exactly this trap — it wraps a real object inside.</p></div>
<div class="callout warn"><p><strong>A related story:</strong> lesson 3.5 told CVE-2025-41248 — an authorisation sticker on a method of a generic superclass/interface that the sticker-lookup mechanism did not find, so the method ran for everyone. It is in the same family as the traps in sections 3 and 7: <em>the sticker is there, but the reader does not see it</em>. We do not retell the incident; we only draw the general lesson: test by calling each protected method on the exact path users take, do not infer from "there is a sticker".</p></div>

<h3>10. JDK proxy vs inheritance proxy: a comparison table from experiments</h3>
<p>The JDK has only <code>java.lang.reflect.Proxy</code> (interface-based, seen in section 6). An <strong>inheritance</strong> proxy (used by CGLIB, ByteBuddy… — external libraries, not in the JDK) generates a <em>subclass</em> of the real class and overrides its methods. We have no library here, but we can hand-write two subclasses to see two ways of organising it. <code>08-ke-thua.java</code>:</p>
<pre><code class="language-java">import java.util.*;

class KeThua {
    public static void main(String[] args) {
        System.out.println("=== 1) proxy KIEU KE THUA: doi tuong chinh la lop con ===");
        SoSv a = new SoSvLopCon();
        a.ghiHaiLan();

        System.out.println("=== 2) proxy KIEU BOC (Spring lam kieu nay): lop con giu 1 doi tuong that ===");
        SoSvBoc b = new SoSvBoc(new SoSv());
        b.ghiHaiLan();

        System.out.println("=== 3) ham final / private khong ghi de duoc ===");
        SoSv c = new SoSvLopCon();
        c.ghiFinal();
        c.goiPrivate();
    }
}

class SoSv {
    SoSv() { System.out.println("    [constructor SoSv chay]"); }
    void ghi(String ten)      { System.out.println("    ghi " + ten + " (this la " + this.getClass().getSimpleName() + ")"); }
    void ghiHaiLan()          { this.ghi("a"); this.ghi("b"); }
    final void ghiFinal()     { System.out.println("    ghiFinal chay"); }
    private void rieng()      { System.out.println("    rieng chay"); }
    void goiPrivate()         { rieng(); }
}

// 1) lop con tu la doi tuong -&gt; this.ghi() trong ham cha van roi vao ham da ghi de
class SoSvLopCon extends SoSv {
    @Override void ghi(String ten) { System.out.println("    &gt;&gt; chan truoc " + ten); super.ghi(ten); System.out.println("    &lt;&lt; chan sau"); }
    // KHONG the viet: @Override void ghiFinal()  (loi bien dich: overridden method is final)
}

// 2) lop con boc mot doi tuong that: moi loi goi duoc chuyen sang 'that'
class SoSvBoc extends SoSv {
    private final SoSv that;
    SoSvBoc(SoSv that) { this.that = that; }
    @Override void ghi(String ten) { System.out.println("    &gt;&gt; chan truoc " + ten); that.ghi(ten); System.out.println("    &lt;&lt; chan sau"); }
    @Override void ghiHaiLan()     { System.out.println("    &gt;&gt; chan ghiHaiLan"); that.ghiHaiLan(); }   // that.ghiHaiLan() -&gt; this = 'that'
}</code></pre>
<div class="out">=== 1) proxy KIEU KE THUA: doi tuong chinh la lop con ===
    [constructor SoSv chay]
    &gt;&gt; chan truoc a
    ghi a (this la SoSvLopCon)
    &lt;&lt; chan sau
    &gt;&gt; chan truoc b
    ghi b (this la SoSvLopCon)
    &lt;&lt; chan sau
=== 2) proxy KIEU BOC (Spring lam kieu nay): lop con giu 1 doi tuong that ===
    [constructor SoSv chay]
    [constructor SoSv chay]
    &gt;&gt; chan ghiHaiLan
    ghi a (this la SoSv)
    ghi b (this la SoSv)
=== 3) ham final / private khong ghi de duoc ===
    [constructor SoSv chay]
    ghiFinal chay
    rieng chay</div>
<ul>
<li><strong>Case 1 — the subclass is the object:</strong> <code>this.ghi("a")</code> inside the superclass's <code>ghiHaiLan</code> <strong>is intercepted</strong> (<code>chan truoc a</code>) because <code>this</code> is a <code>SoSvLopCon</code> and <code>ghi</code> is overridden. So <em>a self-call skipping the proxy is not a rule of inheritance proxies</em>.</li>
<li><strong>Case 2 — the subclass wraps a real object:</strong> it intercepts <code>ghiHaiLan</code> once, then <code>that.ghiHaiLan()</code> runs on <code>that</code> (<code>this la SoSv</code>): the two <code>this.ghi</code> inside are <strong>not intercepted</strong>. Lesson 3.5 measured Spring with default CGLIB still hitting the self-call trap — meaning Spring's proxy is of this "wrapping" kind.</li>
<li><strong>Case 3 — <code>final</code>/<code>private</code> methods:</strong> they cannot be overridden (<code>ghiFinal</code> runs without being intercepted; writing <code>@Override</code> on a <code>final</code> method is a compile error). A <code>private</code> method is invisible to the subclass.</li>
<li><strong>The constructor runs:</strong> every <code>new SoSvLopCon()</code> prints <code>[constructor SoSv chay]</code> — a subclass must call the superclass constructor. In case 2 it runs <strong>twice</strong> (once for the wrapper, once for the real object).</li>
</ul>
<table>
<thead><tr><th></th><th><code>java.lang.reflect.Proxy</code> (JDK)</th><th>Inheritance proxy (CGLIB, ByteBuddy)</th></tr></thead>
<tbody>
<tr><td>Requirement</td><td>An interface is mandatory</td><td>Class not <code>final</code> (an accessible constructor if instantiated with <code>new</code>; Spring allocates the proxy without running your constructor — see below)</td></tr>
<tr><td>Cast to the real class</td><td>No (<code>ClassCastException</code>, sections 5–8) — it already extends <code>Proxy</code></td><td>Yes (it <em>is</em> a subclass)</td></tr>
<tr><td><code>final</code>/<code>private</code> methods</td><td>No issue: only interface methods are intercepted</td><td>Cannot be intercepted</td></tr>
<tr><td>Where it lives</td><td>Built into the JDK (<code>java.base</code>)</td><td>External library</td></tr>
<tr><td>Same-class call</td><td>Skips the proxy (wrapping style, section 9)</td><td>Depends: "subclass is the object" intercepts it, Spring's "wrapping" style does not</td></tr>
</tbody>
</table>
<p>(The point "Spring creates the proxy without running your constructor" is a Spring implementation detail already stated in lesson 3.5; this lesson only proves the simple fact: a proxy hand-written with <code>extends</code> <em>does</em> run the superclass constructor.)</p>

<h3>11. Annotation processor: catch errors and generate code at compile time</h3>
<p>Everything so far happens <strong>at run time</strong>. There is another path: let <code>javac</code> read the stickers <strong>at compile time</strong>. An <em>annotation processor</em> is a class implementing <code>javax.annotation.processing.Processor</code> (usually extending <code>AbstractProcessor</code>; it lives in the <code>java.compiler</code> module, part of the JDK). <code>javac</code> runs it in "rounds": it hands over the elements carrying stickers, and the processor can (a) <strong>print errors/warnings</strong> attached to the exact line of code (<code>Messager</code>), (b) <strong>generate new source files</strong> (<code>Filer</code>) that <code>javac</code> then compiles. It does <strong>not modify</strong> existing source files; it only adds new ones.</p>
<p>An example close to an Express user like you: a sticker <code>@Route("/hello")</code> on a <code>static</code> method, and we want the <strong>routing table</strong> generated at compile time — no reflection, no class scanning at start-up. The rules to catch early: the method must be <code>public static String name(String)</code>, and no two methods may share a path. Two small files:</p>
<pre><code class="language-java">import java.lang.annotation.*;

@Retention(RetentionPolicy.SOURCE)      // SOURCE: chi trinh bien dich (va processor) nhin thay
@Target(ElementType.METHOD)
public @interface Route {
    String value();                     // duong dan, vi du "/hello"
}</code></pre>
<pre><code class="language-java">import javax.annotation.processing.*;
import javax.lang.model.SourceVersion;
import javax.lang.model.element.*;
import javax.tools.Diagnostic;
import java.io.IOException;
import java.io.Writer;
import java.util.*;

@SupportedAnnotationTypes("Route")
public class RouteProcessor extends AbstractProcessor {
    @Override public SourceVersion getSupportedSourceVersion() { return SourceVersion.latestSupported(); }

    @Override public boolean process(Set&lt;? extends TypeElement&gt; annotations, RoundEnvironment round) {
        Map&lt;String, String&gt; bang = new TreeMap&lt;&gt;();          // duong dan -&gt; "Lop.ham"
        boolean loi = false;
        for (Element e : round.getElementsAnnotatedWith(Route.class)) {
            ExecutableElement m = (ExecutableElement) e;
            String path = m.getAnnotation(Route.class).value();
            String lop = ((TypeElement) m.getEnclosingElement()).getQualifiedName().toString();
            Messager msg = processingEnv.getMessager();
            boolean dung = m.getModifiers().containsAll(Set.of(Modifier.PUBLIC, Modifier.STATIC))
                    &amp;&amp; m.getParameters().size() == 1
                    &amp;&amp; m.getParameters().get(0).asType().toString().equals("java.lang.String")
                    &amp;&amp; m.getReturnType().toString().equals("java.lang.String");
            if (!dung) { msg.printMessage(Diagnostic.Kind.ERROR, "@Route phai dan len ham 'public static String ten(String)'", m); loi = true; continue; }
            if (bang.containsKey(path)) { msg.printMessage(Diagnostic.Kind.ERROR, "trung duong dan " + path + " (da dung o " + bang.get(path) + ")", m); loi = true; continue; }
            bang.put(path, lop + "." + m.getSimpleName());
        }
        if (loi || bang.isEmpty()) return false;
        try (Writer w = processingEnv.getFiler().createSourceFile("RouteTable").openWriter()) {   // SINH RA MA NGUON
            w.write("// FILE DO PROCESSOR SINH RA - dung sua tay&#92;n");
            w.write("public final class RouteTable {&#92;n");
            w.write("    public static String dispatch(String path, String body) {&#92;n        switch (path) {&#92;n");
            for (var en : bang.entrySet()) w.write("            case &#92;"" + en.getKey() + "&#92;": return " + en.getValue() + "(body);&#92;n");
            w.write("            default: return &#92;"404 &#92;" + path;&#92;n        }&#92;n    }&#92;n");
            w.write("    public static java.util.List&lt;String&gt; paths() { return java.util.List.of(" + String.join(", ", bang.keySet().stream().map(s -&gt; "&#92;"" + s + "&#92;"").toList()) + "); }&#92;n}&#92;n");
        } catch (IOException ex) { processingEnv.getMessager().printMessage(Diagnostic.Kind.ERROR, ex.toString()); }
        return false;
    }
}</code></pre>
<p>Note the <code>@Retention(SOURCE)</code> on <code>@Route</code>: the sticker is only for the processor and needs no place in the class file. Compile the processor, then try compiling an application that is <strong>wrong</strong> (two methods with the same path, one non-<code>static</code> method):</p>
<pre><code class="language-java">public class Handlers {
    @Route("/hello") public static String hello(String body) { return "Xin chao " + body; }
    @Route("/hello") public static String chao(String body)  { return "Chao " + body; }      // trung duong dan
    @Route("/diem")  public String diem(String body)         { return "diem"; }              // khong static
}</code></pre>
<pre><code class="language-bash">mkdir -p build-proc build-app gen-src
javac -d build-proc proc/Route.java proc/RouteProcessor.java
javac -proc:full -processor RouteProcessor -processorpath build-proc -cp build-proc <span class="tok-comment">&#92;</span>
      -d build-app -s gen-src ung-dung-loi/Handlers.java</code></pre>
<div class="out">ung-dung-loi/Handlers.java:3: error: trung duong dan /hello (da dung o Handlers.hello)
    @Route("/hello") public static String chao(String body)  { return "Chao " + body; }      // trung duong dan
                                          ^
ung-dung-loi/Handlers.java:4: error: @Route phai dan len ham 'public static String ten(String)'
    @Route("/diem")  public String diem(String body)         { return "diem"; }              // khong static
                                   ^
2 errors</div>
<p><strong>The compile error points at the exact line and column</strong> — a mistaken route configuration is blocked before any class file exists. Now the correct application:</p>
<pre><code class="language-java">public class Handlers {
    @Route("/hello") public static String hello(String body) { return "Xin chao " + body; }
    @Route("/diem")  public static String diem(String body)  { return "Diem cua " + body + " = 8.5"; }
}</code></pre>
<pre><code class="language-java">public class Main {
    public static void main(String[] args) throws Exception {
        System.out.println("cac duong dan: " + RouteTable.paths());
        System.out.println(RouteTable.dispatch("/hello", "Cuong"));
        System.out.println(RouteTable.dispatch("/diem", "Cuong"));
        System.out.println(RouteTable.dispatch("/khong-co", "x"));
        System.out.println("annotation tren Handlers.hello luc chay: "
                + Handlers.class.getMethod("hello", String.class).getAnnotations().length + " cai");
    }
}</code></pre>
<pre><code class="language-bash">javac -proc:full -processor RouteProcessor -processorpath build-proc -cp build-proc <span class="tok-comment">&#92;</span>
      -d build-app -s gen-src ung-dung/Handlers.java ung-dung/Main.java
cat gen-src/RouteTable.java
java -cp build-app Main</code></pre>
<p>The <code>javac</code> command prints nothing (success). The file the processor generated:</p>
<div class="out">// FILE DO PROCESSOR SINH RA - dung sua tay
public final class RouteTable {
    public static String dispatch(String path, String body) {
        switch (path) {
            case "/diem": return Handlers.diem(body);
            case "/hello": return Handlers.hello(body);
            default: return "404 " + path;
        }
    }
    public static java.util.List&lt;String&gt; paths() { return java.util.List.of("/diem", "/hello"); }
}</div>
<p>Run the application:</p>
<div class="out">cac duong dan: [/diem, /hello]
Xin chao Cuong
Diem cua Cuong = 8.5
404 /khong-co
annotation tren Handlers.hello luc chay: 0 cai</div>
<p>The last line stresses the key point: <strong>0 annotations at run time</strong> (<code>SOURCE</code> was discarded after compilation) yet the routing table exists and calls the methods with a plain <code>switch</code> — no reflection. This is how tools like MapStruct or Dagger avoid reflection: they <em>generate code</em> at compile time (stated qualitatively; they are far more involved than this toy).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — The processor did not run, and the error appears elsewhere: <code>cannot find symbol</code>.</strong> Compile the same application with the processor <strong>off</strong> (<code>-proc:none</code>; or in Maven/Gradle, forgetting to declare the processor path):</p></div>
<div class="out">ung-dung/Main.java:3: error: cannot find symbol
        System.out.println("cac duong dan: " + RouteTable.paths());
                                               ^
  symbol:   variable RouteTable
  location: class Main
ung-dung/Main.java:4: error: cannot find symbol</div>
<p>The error does not say "the processor did not run"; it says the class <code>RouteTable</code> is missing — because the processor generates it. You see the same symptom when MapStruct/Dagger is configured wrongly. Tip: when you get <code>cannot find symbol</code> on a class you <em>did not write yourself</em> (<code>...Impl</code>, <code>Dagger...</code>, <code>...Table</code>), think of a processor first. Also, JDK 21 prints a note if a processor is only <strong>auto-discovered on the classpath</strong> (no <code>-processor</code>/<code>-processorpath</code> given):</p>
<div class="out">Note: Annotation processing is enabled because one or more processors were found
  on the class path. A future release of javac may disable annotation processing
  unless at least one processor is specified by name (-processor), or a search
  path is specified (--processor-path, --processor-module-path), or annotation
  processing is enabled explicitly (-proc:only, -proc:full).
  Use -Xlint:-options to suppress this message.
  Use -proc:none to disable annotation processing.</div>
<p>Meaning later JDKs <em>may</em> stop running processors this way: a project should declare them explicitly (<code>-processorpath</code> / <code>annotationProcessorPaths</code>) or use <code>-proc:full</code>.</p>

<h3>12. Which path: reflection at run time or a processor at compile time</h3>
<table>
<thead><tr><th>Criterion</th><th>Read stickers at run time (reflection + proxy)</th><th>Processor at compile time</th></tr></thead>
<tbody>
<tr><td>Sticker needs <code>@Retention</code></td><td><code>RUNTIME</code></td><td><code>SOURCE</code> or <code>CLASS</code> is enough</td></tr>
<tr><td>When config mistakes are caught</td><td>At run time (sometimes only when that method is called)</td><td><strong>At compile time</strong>, pointing at the line</td></tr>
<tr><td>Build a proxy / change existing method behaviour</td><td><strong>Yes</strong> (Proxy, sections 5–8)</td><td>No: it only <em>generates new files</em></td></tr>
<tr><td>Start-up cost</td><td>Must scan and read stickers by reflection</td><td>None (code already generated)</td></tr>
<tr><td>Tooling complexity</td><td>Low: one class + reflection</td><td>Higher: extra compile step, build configuration</td></tr>
<tr><td>Fits</td><td>Transactions, security, caching around a method (behaviour must change)</td><td>Routing tables, mappers, compile-time-only DI (code must be generated)</td></tr>
</tbody>
</table>
<p>One general idea worth remembering: an application compiled ahead of time into a native executable (GraalVM native image style) <strong>dislikes</strong> reflection and dynamic proxies because everything must be known at build time — so newer frameworks lean toward generating code at compile time. This is a qualitative remark; configuration details are outside this lesson.</p>

<h3>13. Inside the JVM/JDK: what we actually saw</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Stickers in the class file</div><div class="lz-nsub"><code>RuntimeVisibleAnnotations</code> / <code>RuntimeInvisibleAnnotations</code> (<code>javap -v</code>, section 2). <code>SOURCE</code> stickers are absent.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">An annotation object = a proxy</div><div class="lz-nsub"><code>$Proxy1</code> implements the annotation's interface (section 3, <code>Proxy.isProxyClass</code> returns <code>true</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">The <code>$Proxy0</code> class generated at run time</div><div class="lz-nsub"><code>extends Proxy</code>; every method = <code>h.invoke(this, mN, args)</code>; <code>Error/RuntimeException</code> pass straight, the rest are wrapped in <code>UndeclaredThrowableException</code> (section 6).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>this</code> in bytecode</div><div class="lz-nsub"><code>aload_0; invokevirtual</code> — calls the real object directly, not through the proxy (section 9).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">The processor inside <code>javac</code></div><div class="lz-nsub">Processing rounds, <code>Messager</code> printing errors with line pointers, <code>Filer</code> writing <code>RouteTable.java</code> (section 11).</div></div></div>
</div>
<p>An honest note: this lesson <strong>does not quote the source code</strong> of <code>java.lang.reflect.Proxy</code> or of the JDK's annotation parsing; everything said about them comes from real experiments and <code>javap</code> on JDK 21.0.9, so you can verify it on your own machine.</p>

<h3>How it works at a company</h3>
<ul>
<li><strong>Code review:</strong> for each new <code>@Transactional</code> ask three questions — is the method <code>public</code> (a <code>private</code>/<code>static</code> method is not intercepted by the proxy), is it called from <em>the bean itself</em> (section 9), does it throw a checked exception you want rolled back (<code>rollbackFor</code>, cases C/D).</li>
<li><strong>When a transaction "does not work":</strong> turn on the transaction manager's log (lesson 3.5 gave the logger name on Spring Boot) and look for the "Creating new transaction" line around the suspect method. No such line ⇒ the call did not go through the proxy. This is exactly the "<code>this la proxy? false</code>" test of section 9, at real scale.</li>
<li><strong>In products that use processors:</strong> declare the processor path explicitly in the build configuration (Maven <code>annotationProcessorPaths</code>, Gradle <code>annotationProcessor</code>); when CI reports <code>cannot find symbol</code> on a class you did not write, check the processor first (section 11).</li>
<li><strong>Writing your own annotation at work:</strong> always write <code>@Retention</code> and <code>@Target</code> explicitly (do not leave the default <code>CLASS</code>), plus a test that reads the sticker via reflection to be sure it "lives" until run time.</li>
<li><strong>Running in Docker on a VPS:</strong> missing-bean / cycle errors appear at <em>start-up</em> (a mini container like section 4 behaves the same), so the earliest check is starting the application in CI; a sticker looked up in the wrong place (section 7) shows only when that exact code path runs — you need tests that really call it.</li>
</ul>

<h3>Interviewers will ask</h3>
<div class="callout ok"><p><strong>Question 1 (fresher):</strong> "How do the three <code>@Retention</code> values differ? Which one is <code>@Override</code>?"<br><strong>Model answer:</strong> <code>SOURCE</code> exists only in source (<code>@Override</code> is this kind — <code>javac</code> checks it and drops it); <code>CLASS</code> is in the <code>.class</code> file but reflection cannot see it (the default when nothing is written); <code>RUNTIME</code> can be read by reflection while running (<code>@Transactional</code>, <code>@Test</code>).<br><strong>Follow-up:</strong> "How do you prove a <code>CLASS</code> sticker is still in the class file?" — <code>javap -v</code> shows <code>RuntimeInvisibleAnnotations</code>; <code>RUNTIME</code> stickers are in <code>RuntimeVisibleAnnotations</code> (section 2).<br><strong>Common wrong answer:</strong> "the default is <code>RUNTIME</code>" — wrong, the default is <code>CLASS</code>.</p></div>
<div class="callout ok"><p><strong>Question 2 (1–2 years):</strong> "What object does <code>java.lang.reflect.Proxy</code> create? Why can't you cast it to the real class?"<br><strong>Model answer:</strong> At run time the JDK generates a <code>final</code> class that extends <code>java.lang.reflect.Proxy</code> and implements the given interfaces; each of its methods forwards into <code>InvocationHandler.invoke(proxy, method, args)</code>. Since it already <code>extends Proxy</code> it cannot be the real class; you can only cast to the interfaces.<br><strong>Follow-up:</strong> "The handler throws <code>IOException</code> that the interface does not declare — what does the caller get?" — <code>UndeclaredThrowableException</code> wrapping it; <code>RuntimeException</code>/<code>Error</code> pass straight through (read it in the exception table of <code>$Proxy0</code>).<br><strong>Common wrong answer:</strong> forgetting that <code>equals</code>/<code>hashCode</code>/<code>toString</code> also enter the handler, or returning <code>null</code> for an <code>int</code> method (NPE).</p></div>
<div class="callout ok"><p><strong>Question 3 (2–3 years):</strong> "You write your own <code>@Transactional</code> with a proxy — where is it easiest to go wrong?"<br><strong>Model answer:</strong> (1) looking up the sticker on the interface's <code>Method</code> instead of the implementing class ⇒ the sticker "disappears"; (2) forgetting to unwrap <code>InvocationTargetException</code>, so the caller receives the wrong exception and the rollback rule compares the wrong type; (3) not handling nested calls (you need "join the existing transaction").<br><strong>Follow-up:</strong> "If the inner method swallows its exception, what happens to the outer transaction?" — the shared transaction is marked rollback-only; Spring throws <code>UnexpectedRollbackException</code> at the outermost level.<br><strong>Common wrong answer:</strong> thinking a <code>try/catch</code> around the inner call is enough to "keep" the outer method's data.</p></div>
<div class="callout ok"><p><strong>Question 4 (3–4 years):</strong> "Explain with bytecode why <code>this.save()</code> does not go through the proxy; does switching to CGLIB fix it?"<br><strong>Model answer:</strong> Inside the real object's method, <code>this.save()</code> is <code>aload_0; invokevirtual save</code> — a call on the real object itself. The proxy is a different object outside, so there is nowhere to slip in. Changing the proxy kind does not help if the proxy still <strong>wraps</strong> a real object (Spring does that with CGLIB); only a "the subclass is the object" proxy or compile-time weaving can intercept a self-call. Practical fixes: sticker on the outer method, move to another bean, or <code>TransactionTemplate</code>.<br><strong>Follow-up:</strong> "Why is splitting into another bean not enough to make two calls one transaction?" — each call through the proxy opens its own transaction if the outer method has none (case 5).<br><strong>Common wrong answer:</strong> "it is because of JDK proxy, turn on CGLIB and it is solved"; or forgetting that passing <code>this</code> to a callback also escapes the proxy (case 7).</p></div>
<div class="callout ok"><p><strong>Question 5 (3–4 years):</strong> "When do you choose an annotation processor over reflection at run time?"<br><strong>Model answer:</strong> When you need to <strong>generate code</strong> or want to <strong>catch configuration errors at compile time</strong> and drop the scanning cost at start-up (routing tables, mappers). Not when you must <strong>change the behaviour of an existing method</strong> — a processor only adds new files and edits no old ones; for that you need a run-time proxy.<br><strong>Follow-up:</strong> "Which <code>@Retention</code> does a sticker used only by a processor need?" — <code>SOURCE</code> is enough (like <code>@Route</code> in section 11); <code>RUNTIME</code> only if you also want to read it at run time.<br><strong>Common wrong answer:</strong> being unable to explain a <code>cannot find symbol</code> on a processor-generated class when the processor did not run.</p></div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Copy <code>01-retention.java</code> and run <code>java 01-retention.java</code>. Change <code>@QuenGhi</code> to <code>@Retention(RetentionPolicy.RUNTIME)</code> and run again: how does the line <code>QuenGhi doc duoc khong?</code> change? Then run <code>javac -d build 01-retention.java</code> and <code>javap -v -p -cp build Demo | grep Annotations</code>.</li>
<li>Copy <code>04-mini-di.java</code>. Add a class <code>@Component class D { @Inject D(A a) {} }</code> and call <code>new Container(A.class, B.class, D.class).get(D.class)</code> in <code>main</code>: predict first, then compare with the <strong>cycle</strong> message (does the printed chain contain <code>D</code>? why?).</li>
<li>Copy <code>06-mini-tx.java</code>. Add a method <code>@Transactional public void nhapHaiLan(String sv)</code> to <code>DiemServiceImpl</code> (and declare it in the interface) that only calls <code>this.nhapDiem(sv, 5)</code> then <code>this.nhapDiem(sv, -1)</code>; run it and compare the table rows with case E. Answer: why are both rolled back this time even though the inside uses <code>this.</code>?</li>
<li>Run <code>java 05-proxy-co-ban.java</code>; change the handler to <code>case "soTinChi" -&gt; 3;</code> and <code>case "hashCode" -&gt; null;</code>. Where does the program stop and with what exception, and why (hint: the <code>checkcast Integer</code> + <code>intValue</code> in <code>hashCode()</code> in section 6)?</li>
<li>Rebuild the two <code>javac</code> commands of section 11 (processor, then application). Then <strong>add</strong> to <code>ung-dung/Handlers.java</code> a third method also marked <code>@Route("/hello")</code> and recompile: which compile error do you get, and which method does it point at?</li>
</ol>
<p><strong>Done when:</strong> (1) with the sticker now <code>RUNTIME</code>, the line <code>QuenGhi doc duoc khong?</code> prints <code>true</code>; (2) the cycle message begins with <code>vong tron:</code> and the chain contains <code>D</code>; (3) after running the new method in step 3, the <code>rows</code> list holds no row for that <code>sv</code> (both writes rolled back together); (4) you can name the line that throws the NPE and explain it with bytecode; (5) <code>javac</code> prints <code>error: trung duong dan /hello</code> with a file name and line number.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Annotation</span><span class="v">A sticker on a class/method/field/parameter; it runs nothing itself, its reader acts.</span></div>
<div class="kv"><span class="k">Retention</span><span class="v"><code>SOURCE</code> / <code>CLASS</code> / <code>RUNTIME</code>; not written ⇒ <code>CLASS</code>.</span></div>
<div class="kv"><span class="k">Meta-annotation</span><span class="v"><code>@Retention</code>, <code>@Target</code>, <code>@Inherited</code>, <code>@Repeatable</code>, <code>@Documented</code>.</span></div>
<div class="kv"><span class="k">Dependency Injection</span><span class="v">An object is handed what it needs from outside instead of calling <code>new</code> itself.</span></div>
<div class="kv"><span class="k">Proxy</span><span class="v">An object in front of the real one that receives calls, adds work, then forwards.</span></div>
<div class="kv"><span class="k">InvocationHandler</span><span class="v">The <code>invoke(proxy, method, args)</code> function every method of a JDK proxy forwards into.</span></div>
<div class="kv"><span class="k">Self-invocation</span><span class="v">A method calling another method of the same object through <code>this</code>; it bypasses the proxy.</span></div>
<div class="kv"><span class="k">Annotation processor</span><span class="v">A class running inside <code>javac</code> that reads stickers, reports errors or generates new source files.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>An annotation is only a sticker; <code>@Retention</code> decides how far it lives: <code>SOURCE</code> dies after <code>javac</code>, <code>CLASS</code> stays in the class file but is invisible to reflection, <code>RUNTIME</code> can be read — if you write nothing it is <code>CLASS</code>.</li>
<li>The JDK returns only stickers placed directly on an element (plus <code>@Inherited</code> for classes); a sticker on an interface does not reach the implementing class, and <code>@Repeatable</code> stickers get wrapped in the container annotation.</li>
<li>A DI container is: find candidates → recurse into dependencies → <code>newInstance</code> → inject fields → cache the singleton; missing, ambiguous and cyclic beans are the three errors to catch.</li>
<li><code>$Proxy0</code> <code>extends Proxy</code>, each method calls <code>h.invoke(this, the interface's Method, args)</code>; <code>Object</code> methods, <code>default</code> methods, <code>null</code> for primitives and checked exceptions each have their own rules.</li>
<li>A proxy means <strong>two objects</strong>; <code>this</code> in the real object points at itself (<code>aload_0; invokevirtual</code>), so self-calls and "handing <code>this</code> out" both skip the proxy — fix with a sticker on the outer method, another bean, or a programmatic transaction.</li>
<li>A compile-time processor catches errors early and generates code (it cannot change existing method behaviour); run-time reflection + proxy does the opposite.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/Proxy.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JDK 21 Javadoc — java.lang.reflect.Proxy</span><span class="lc-sub">The official rules of proxies: class names, non-public interfaces, Object methods, undeclared exceptions.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/annotation/package-summary.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JDK 21 Javadoc — package java.lang.annotation</span><span class="lc-sub">Retention, Target, Inherited, Repeatable and the rules for reading stickers.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.compiler/javax/annotation/processing/package-summary.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JDK 21 Javadoc — javax.annotation.processing</span><span class="lc-sub">Processor, AbstractProcessor, Messager, Filer and how javac runs in rounds.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.6" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">JLS 21 — §9.6 Annotation Interfaces</span><span class="lc-sub">The language specification for declaring annotations, their elements and where they may be placed.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html#jvms-4.7.16" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">JVMS 21 — §4.7.16 RuntimeVisibleAnnotations</span><span class="lc-sub">The class-file attribute you just saw with javap.</span></span>
</a>

</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.3 · Annotation và dynamic proxy</span>
<h2>Annotation chỉ là nhãn dán, proxy mới là người làm việc: tự viết mini DI container và mini @Transactional để thấy @Autowired và @Transactional chạy thế nào, nằm ở đâu trong tệp class và vì sao gọi trong cùng lớp thì mất tác dụng</h2>
<p class="lead">Bạn gõ <code>@Transactional</code> lên một hàm và dữ liệu tự rollback; gõ <code>@Autowired</code> và object tự được nối vào. Nhìn như phép màu, nhưng <strong>bản thân annotation (chú thích gắn lên mã) không chạy gì cả</strong> — nó chỉ là một tờ nhãn dán. Việc thật do <strong>người đọc nhãn</strong> làm: trình biên dịch, một <em>annotation processor</em> (bộ xử lý chú thích lúc biên dịch), hoặc framework dùng reflection lúc chạy rồi dựng một <strong>proxy</strong> (đối tượng đại diện đứng chắn trước đối tượng thật). Phỏng vấn 3–4 năm hỏi những thứ nằm <strong>dưới</strong> hai chữ đó: nhãn nằm ở đâu trong tệp <code>.class</code>, <code>@Retention</code> quyết định điều gì, lớp <code>$Proxy0</code> do ai sinh ra và trông thế nào trong bytecode, vì sao <code>this.ghi()</code> đi vòng qua proxy (nhìn thấy được bằng <code>javap</code>), và khác gì giữa bắt lỗi lúc biên dịch với bắt lỗi lúc chạy. Mọi chương trình dưới đây chạy trên JDK 21: bạn sẽ <em>thấy</em> nhãn trong bytecode, <em>thấy</em> mã của lớp proxy, và <em>tự viết</em> một container nhỏ cùng một giao dịch nhỏ chỉ bằng JDK.</p>

<h3>Học xong bạn làm được gì</h3>
<ul>
<li>Khai báo annotation riêng (<code>@interface</code>), chọn đúng <code>@Retention</code> (nhãn sống tới đâu) và <code>@Target</code> (dán lên cái gì), và <strong>chứng minh bằng <code>javap</code></strong> nhãn nào có trong tệp <code>.class</code>, nhãn nào biến mất.</li>
<li>Đọc annotation bằng reflection, và <strong>tránh ba cái bẫy</strong>: quên <code>RUNTIME</code>, nhãn đặt trên interface không "chảy" sang lớp cài đặt, <code>@Inherited</code> chỉ chạy với lớp.</li>
<li>Tự viết <strong>mini DI container</strong> (tiêm phụ thuộc qua constructor và trường, singleton, bắt thiếu bean / trùng bean / vòng tròn) trong khoảng 100 dòng.</li>
<li>Dùng <code>java.lang.reflect.Proxy</code> và <code>InvocationHandler</code>, nắm các luật "khó chịu" của nó: <code>null</code> cho hàm <code>int</code>, <code>UndeclaredThrowableException</code>, hàm <code>default</code>, <code>equals/hashCode/toString</code> cũng bị chặn.</li>
<li>Đọc <strong>bytecode của lớp <code>$Proxy0</code></strong> do JDK sinh ra và nói chính xác nó gọi handler ở lệnh nào.</li>
<li>Tự viết <strong>mini <code>@Transactional</code></strong> (BEGIN / COMMIT / ROLLBACK, luật mặc định của exception checked, <code>rollbackFor</code>, tham gia giao dịch có sẵn, rollback-only), ghép vào container, và <strong>giải thích bằng bytecode</strong> vì sao gọi cùng lớp không qua proxy cùng ba cách sửa.</li>
<li>Viết một <strong>annotation processor</strong> bắt lỗi và sinh mã lúc biên dịch, rồi chọn đúng giữa "reflection lúc chạy" và "processor lúc biên dịch".</li>
</ul>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/spring-boot/learn?lessonSlug=sb-3-5-proxy-aop">Spring Boot — 3.5 Proxy và AOP</a>: Spring đặt một proxy trước bean để <code>@Transactional</code> chạy; gọi hàm khác của cùng bean qua <code>this</code> bỏ qua proxy; proxy JDK dựa trên interface còn CGLIB sinh lớp con; và bài đó chạy với PostgreSQL thật. Bài này <strong>không lặp lại</strong> các ca đó. Ta đi vào bên dưới: nhãn được lưu thế nào trong tệp class, lớp proxy của JDK được sinh ra trông ra sao, <strong>tự dựng</strong> container và giao dịch từ con số 0, đọc <code>this</code> trong bytecode, và phần Spring không dạy là annotation processor. Cách Spring tiêm phụ thuộc bạn đã có ở <a href="/courses/spring-boot/learn?lessonSlug=sb-3-2-dependency-injection">3.2</a>; reflection nền là <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-2-reflection-methodhandle">bài 4.2</a> của khoá này.</p></div>

<h3>0. Chuẩn bị và chạy từng bước</h3>
<p>Cần JDK 21 (<code>java -version</code> phải in 21). Tạo một thư mục trống, gõ từng tệp của bài (<strong>đúng tên tệp</strong> để output khớp). <code>java Ten.java</code> chạy một tệp nguồn mà không cần <code>javac</code> (JEP 330, Java 11); lớp <strong>đầu tiên</strong> trong tệp là lớp được chạy — vì vậy ở mọi tệp dưới đây, lớp có <code>main</code> luôn nằm trên cùng. Tên tệp bắt đầu bằng chữ số thì lớp không được <code>public</code>.</p>
<pre><code class="language-bash">java 01-retention.java                  <span class="tok-comment"># mục 2: nhãn sống tới đâu</span>
javac -d build 01-retention.java        <span class="tok-comment"># mục 2: biên dịch để javap nhìn tệp class</span>
javap -v -p -cp build Demo              <span class="tok-comment"># mục 2: thấy RuntimeVisibleAnnotations</span>
java 03-doc-annotation.java             <span class="tok-comment"># mục 3: đọc nhãn lúc chạy + ba cái bẫy</span>
java 04-mini-di.java                    <span class="tok-comment"># mục 4: mini DI container</span>
java 05-proxy-co-ban.java               <span class="tok-comment"># mục 5: java.lang.reflect.Proxy</span>
java 06-mini-tx.java                    <span class="tok-comment"># mục 7: mini @Transactional</span>
java 07-ghep-di-tx.java                 <span class="tok-comment"># mục 8–9: ghép lại + gọi cùng lớp</span>
java 08-ke-thua.java                    <span class="tok-comment"># mục 10: proxy kiểu kế thừa</span></code></pre>
<p>Mọi số/dòng chữ trong bài đến từ <strong>một lần chạy trên máy soạn</strong> (JDK 21.0.9, macOS arm64, 10 lõi). Tên lớp proxy như <code>$Proxy1</code> hay số thứ tự có thể khác trên máy bạn; ý nghĩa thì không đổi.</p>

<h3>1. Bức tranh: annotation chỉ là nhãn dán, ai đọc nhãn mới quan trọng</h3>
<p>Liên tưởng đời thường: một thùng hàng dán nhãn <strong>"DỄ VỠ"</strong>. Tờ nhãn không làm thùng hàng bớt vỡ. Nhưng người giao hàng <em>đọc nhãn</em> thì xếp nhẹ tay, còn người quét mã ở kho đọc nhãn khác để chuyển sang băng chuyền khác. Annotation y như vậy: <code>@Transactional</code> trên hàm không tự mở giao dịch; <strong>có ai đó đọc nó</strong> và làm việc. Java có đúng ba loại "người đọc nhãn":</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Người đọc 1</span><span class="lz-t">Trình biên dịch</span><span class="lz-d"><code>@Override</code>, <code>@FunctionalInterface</code>: <code>javac</code> tự kiểm rồi bỏ nhãn đi (<code>SOURCE</code>).</span></div>
<div class="lz-step"><span class="lz-k">Người đọc 2</span><span class="lz-t">Annotation processor</span><span class="lz-d">Chạy <em>bên trong</em> <code>javac</code>: đọc nhãn, báo lỗi biên dịch hoặc <strong>sinh thêm tệp nguồn</strong> (mục 11).</span></div>
<div class="lz-step"><span class="lz-k">Người đọc 3</span><span class="lz-t">Framework lúc chạy</span><span class="lz-d">Spring, JUnit, Jackson: dùng reflection đọc nhãn <code>RUNTIME</code> rồi hành động (mục 3–9).</span></div>
</div>
<p>Và đây là đường đi của một nhãn từ mã nguồn tới lúc chạy — hiểu sơ đồ này là hiểu mục tiêu của <code>@Retention</code>:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tệp <code>.java</code></div><div class="lz-nsub">Mọi nhãn đều có ở đây — kể cả nhãn <code>SOURCE</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>javac</code> + processor</div><div class="lz-nsub">Processor thấy nhãn nguồn. Sau bước này nhãn <code>SOURCE</code> bị vứt.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tệp <code>.class</code></div><div class="lz-nsub">Nhãn <code>CLASS</code> nằm trong thuộc tính <code>RuntimeInvisibleAnnotations</code>; nhãn <code>RUNTIME</code> nằm trong <code>RuntimeVisibleAnnotations</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">JVM nạp lớp</div><div class="lz-nsub">Chỉ nhãn "visible" mới lộ cho reflection (<code>getAnnotation</code>).</div></div></div>
</div>
<div class="callout ok"><p><strong>So với Node.js:</strong> TypeScript có <em>decorator</em> (<code>@Injectable()</code> của NestJS) trông giống annotation, và NestJS cũng có DI. Khác ở chỗ Java <strong>kiểm kiểu lúc biên dịch</strong> và lưu nhãn thẳng trong bytecode. Còn <code>java.lang.reflect.Proxy</code> (mục 5) có người anh em ngay trong JavaScript là <code>new Proxy(target, handler)</code> — nhưng JS Proxy chắn được <em>mọi</em> thuộc tính không cần interface, còn Java Proxy chỉ chắn các hàm của interface bạn đưa (mục 10).</p></div>

<h3>2. Khai báo annotation: @Retention, @Target và các bạn</h3>
<p>Annotation khai báo bằng <code>@interface</code>. Mỗi "phần tử" của nó trông như một hàm không tham số: <code>String value();</code>, <code>int thuTu() default 0;</code>. Kiểu của phần tử bị giới hạn (kiểu nguyên thuỷ, <code>String</code>, <code>Class</code>, <code>enum</code>, annotation khác, hoặc mảng của chúng); nếu chỉ có phần tử tên <code>value</code> thì dán gọn <code>@Lenh("x")</code>. Năm "meta-annotation" (nhãn dán lên nhãn) bạn cần biết:</p>
<table>
<thead><tr><th>Meta-annotation</th><th>Quyết định điều gì</th><th>Giá trị / lưu ý</th></tr></thead>
<tbody>
<tr><td><code>@Retention</code></td><td>Nhãn <strong>sống tới đâu</strong></td><td><code>SOURCE</code> (chỉ mã nguồn), <code>CLASS</code> (có trong <code>.class</code>, reflection không thấy), <code>RUNTIME</code> (thấy được khi chạy). <strong>Không ghi ⇒ mặc định <code>CLASS</code></strong></td></tr>
<tr><td><code>@Target</code></td><td>Được dán lên <strong>loại phần tử</strong> nào</td><td><code>TYPE</code>, <code>METHOD</code>, <code>FIELD</code>, <code>PARAMETER</code>, <code>CONSTRUCTOR</code>…; dán sai chỗ ⇒ <strong>lỗi biên dịch</strong></td></tr>
<tr><td><code>@Inherited</code></td><td>Lớp con "thừa kế" nhãn của lớp cha</td><td>Chỉ với nhãn đặt trên <strong>lớp</strong>, chỉ qua <code>extends</code></td></tr>
<tr><td><code>@Repeatable</code></td><td>Cho dán cùng nhãn nhiều lần</td><td>Cần thêm một annotation "chứa" mảng các nhãn</td></tr>
<tr><td><code>@Documented</code></td><td>Cho Javadoc ghi nhãn vào tài liệu</td><td>Không ảnh hưởng lúc chạy</td></tr>
</tbody>
</table>
<p>Chạy <code>01-retention.java</code>: bốn nhãn khác nhau dán lên cùng một lớp và một hàm. Ba nhãn có <code>@Retention</code> khác nhau, nhãn thứ tư <strong>quên ghi</strong> <code>@Retention</code>:</p>
<pre><code class="language-java">import java.lang.annotation.*;
import java.lang.reflect.*;

@ChiTrongMa @CoTrongClass @LucChay @QuenGhi
class Demo {
    @ChiTrongMa @CoTrongClass @LucChay @QuenGhi
    public void chay() {}

    public static void main(String[] args) throws Exception {
        System.out.println("--- annotation tren LOP Demo, doc bang reflection ---");
        for (Annotation a : Demo.class.getAnnotations()) System.out.println(a);
        System.out.println("--- annotation tren HAM chay() ---");
        for (Annotation a : Demo.class.getMethod("chay").getAnnotations()) System.out.println(a);
        System.out.println("QuenGhi doc duoc khong? " + Demo.class.isAnnotationPresent(QuenGhi.class));
        System.out.println("QuenGhi co @Retention? " + QuenGhi.class.getAnnotation(Retention.class));
    }
}

// Ba the dan, ba muc "song" khac nhau
@Retention(RetentionPolicy.SOURCE)  @interface ChiTrongMa {}      // chi co trong file .java
@Retention(RetentionPolicy.CLASS)   @interface CoTrongClass {}    // co trong file .class, JVM KHONG nap
@Retention(RetentionPolicy.RUNTIME) @interface LucChay {}         // co ca khi chay -&gt; doc duoc bang reflection
@interface QuenGhi {}                                              // khong ghi @Retention -&gt; mac dinh la CLASS
</code></pre>
<p>Output:</p>
<div class="out">--- annotation tren LOP Demo, doc bang reflection ---
@LucChay()
--- annotation tren HAM chay() ---
@LucChay()
QuenGhi doc duoc khong? false
QuenGhi co @Retention? null</div>
<p>Chỉ <code>@LucChay</code> hiện ra. Ba nhãn còn lại đã đi đâu? Biên dịch rồi nhìn thẳng vào tệp class bằng <code>javap</code> (xem thêm cách đọc ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-1-bytecode-javap">bài 1.1</a>):</p>
<pre><code class="language-bash">javac -d build 01-retention.java
javap -v -p -cp build Demo</code></pre>
<p>Đây là các dòng liên quan (lọc bằng <code>grep</code>; có hai nhóm vì nhãn dán cả lên lớp lẫn lên hàm):</p>
<div class="out">   #71 = Utf8               LLucChay;
   #73 = Utf8               LCoTrongClass;
   #74 = Utf8               LQuenGhi;
  public void chay();
    RuntimeVisibleAnnotations:
      0: #71()
    RuntimeInvisibleAnnotations:
      0: #73()
      1: #74()
RuntimeVisibleAnnotations:
  0: #71()
RuntimeInvisibleAnnotations:
  0: #73()
  1: #74()</div>
<ul>
<li><code>@LucChay</code> (<code>RUNTIME</code>) nằm trong thuộc tính <code>RuntimeVisibleAnnotations</code> — JVM đưa nó cho reflection.</li>
<li><code>@CoTrongClass</code> (<code>CLASS</code>) và <code>@QuenGhi</code> (không ghi gì ⇒ <code>CLASS</code>) nằm trong <code>RuntimeInvisibleAnnotations</code> — <strong>có trong tệp class nhưng reflection không thấy</strong>. Dùng cho công cụ đọc bytecode (phân tích tĩnh, công cụ dệt mã).</li>
<li><code>@ChiTrongMa</code> (<code>SOURCE</code>) <strong>không có dòng nào</strong>: tên của nó không xuất hiện ở bảng hằng số (<code>LChiTrongMa;</code> vắng mặt). Nó chết ngay sau khi <code>javac</code> chạy xong.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Quên <code>@Retention(RUNTIME)</code>, <code>getAnnotation</code> trả <code>null</code> mà không báo lỗi.</strong> Output ở trên: <code>QuenGhi</code> không ghi <code>@Retention</code> ⇒ mặc định <code>CLASS</code> ⇒ <code>isAnnotationPresent</code> là <code>false</code>. Mã vẫn biên dịch, vẫn chạy, chỉ là "không thấy gì". Nếu bạn viết framework nhỏ (như ở mục 4, 7) mà nhãn của bạn "mất tích", <strong>nhìn đầu tiên vào <code>@Retention</code></strong>.</p></div>
<p>Còn <code>@Target</code>: file <code>02-target-loi.java</code> dán nhãn chỉ-cho-hàm lên một lớp; biên dịch bằng <code>javac -d build 02-target-loi.java</code>:</p>
<pre><code class="language-java">import java.lang.annotation.*;

@Target(ElementType.METHOD)            // chi duoc dan len HAM
@Retention(RetentionPolicy.RUNTIME)
@interface Chay {}

@Chay                                   // dan len LOP -&gt; trinh bien dich tu choi
class SaiViTri {
    @Chay void ok() {}                  // dan len HAM -&gt; hop le
}</code></pre>
<div class="out">02-target-loi.java:7: error: annotation interface not applicable to this kind of declaration
@Chay                                   // dan len LOP -&gt; trinh bien dich tu choi
^
1 error</div>
<p>Ý nghĩa thực tế: <code>@Target</code> là <strong>lan can</strong> — bắt người dùng nhãn của bạn dán sai chỗ ngay lúc biên dịch, rẻ hơn nhiều so với phát hiện lúc chạy ở production.</p>

<h3>3. Đọc annotation lúc chạy — và ba cái bẫy</h3>
<p>Đọc nhãn <code>RUNTIME</code> gồm vài hàm quen: <code>isAnnotationPresent(X.class)</code>, <code>getAnnotation(X.class)</code> (trả <code>null</code> nếu không có), <code>getAnnotations()</code>, <code>getDeclaredAnnotation</code> (bỏ qua nhãn thừa kế), <code>getAnnotationsByType</code> (hiểu <code>@Repeatable</code>), và <code>getParameterAnnotations()</code> cho tham số. Chúng có trên <code>Class</code>, <code>Method</code>, <code>Field</code>, <code>Constructor</code>, <code>Parameter</code> (những nhân vật của bài 4.2). <code>03-doc-annotation.java</code> gom cả ba bẫy vào một lần chạy:</p>
<pre><code class="language-java">import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;

class DocAnnotation {
    public static void main(String[] args) throws Exception {
        // 1) doc annotation co tham so + gia tri mac dinh
        Method m = LopCon.class.getMethod("xuLy", String.class);
        Lenh l = m.getAnnotation(Lenh.class);
        System.out.println("ten=" + l.value() + " quyen=" + l.quyen() + " thuTu=" + l.thuTu());
        System.out.println("toString: " + l);

        // 2) ban than doi tuong annotation la gi?
        Class&lt;?&gt; c = l.getClass();
        System.out.println("lop cua annotation: " + c.getName() + " | la proxy? " + Proxy.isProxyClass(c));
        System.out.println("no cai interface: " + Arrays.toString(c.getInterfaces()));

        // 3) annotation tren THAM SO
        Annotation[][] pa = m.getParameterAnnotations();
        System.out.println("annotation tren tham so 0: " + Arrays.toString(pa[0]));

        // 4) @Inherited: chi co tac dung voi LOP, chi qua extends
        System.out.println("--- @Inherited ---");
        System.out.println("LopCon.getAnnotation(DichVu)         = " + LopCon.class.getAnnotation(DichVu.class));
        System.out.println("LopCon.getDeclaredAnnotation(DichVu) = " + LopCon.class.getDeclaredAnnotation(DichVu.class));
        System.out.println("LopCon.getAnnotation(KhongKeThua)    = " + LopCon.class.getAnnotation(KhongKeThua.class));

        // 5) BAY: annotation dat tren interface KHONG sang lop cai dat
        System.out.println("--- annotation tren interface ---");
        Method trenInterface = GiaoDien.class.getMethod("tinh");
        Method trenLop = LopCai.class.getMethod("tinh");
        System.out.println("GiaoDien.tinh  -&gt; " + trenInterface.getAnnotation(Lenh.class));
        System.out.println("LopCai.tinh    -&gt; " + trenLop.getAnnotation(Lenh.class));
        System.out.println("LopCai (class) -&gt; " + LopCai.class.getAnnotation(DichVu.class));

        // 6) @Repeatable
        System.out.println("--- @Repeatable ---");
        Vaitro[] vs = VaiTroDemo.class.getAnnotationsByType(Vaitro.class);
        for (Vaitro v : vs) System.out.println("vai tro: " + v.value());
        System.out.println("getAnnotation(Vaitro) = " + VaiTroDemo.class.getAnnotation(Vaitro.class));
        System.out.println("getAnnotation(DanhSachVaitro) = " + VaiTroDemo.class.getAnnotation(DanhSachVaitro.class));
    }
}

@Retention(RetentionPolicy.RUNTIME) @Target({ElementType.METHOD}) @interface Lenh {
    String value();                       // ten bat buoc
    String quyen() default "USER";        // co gia tri mac dinh
    int thuTu() default 0;
}
@Retention(RetentionPolicy.RUNTIME) @Target(ElementType.PARAMETER) @interface TenSv {}
@Retention(RetentionPolicy.RUNTIME) @Inherited @Target(ElementType.TYPE) @interface DichVu {}
@Retention(RetentionPolicy.RUNTIME) @Target(ElementType.TYPE) @interface KhongKeThua {}

@Retention(RetentionPolicy.RUNTIME) @Repeatable(DanhSachVaitro.class) @interface Vaitro { String value(); }
@Retention(RetentionPolicy.RUNTIME) @interface DanhSachVaitro { Vaitro[] value(); }

@DichVu @KhongKeThua class LopCha {}
class LopCon extends LopCha {
    @Lenh(value = "xu-ly", thuTu = 2)
    public void xuLy(@TenSv String ten) {}
}

interface GiaoDien { @Lenh("tinh") void tinh(); }
@DichVu class LopCai implements GiaoDien { public void tinh() {} }

@Vaitro("GIANG-VIEN") @Vaitro("QUAN-TRI") class VaiTroDemo {}</code></pre>
<div class="out">ten=xu-ly quyen=USER thuTu=2
toString: @Lenh(quyen="USER", thuTu=2, value="xu-ly")
lop cua annotation: $Proxy1 | la proxy? true
no cai interface: [interface Lenh]
annotation tren tham so 0: [@TenSv()]
--- @Inherited ---
LopCon.getAnnotation(DichVu)         = @DichVu()
LopCon.getDeclaredAnnotation(DichVu) = null
LopCon.getAnnotation(KhongKeThua)    = null
--- annotation tren interface ---
GiaoDien.tinh  -&gt; @Lenh(quyen="USER", thuTu=0, value="tinh")
LopCai.tinh    -&gt; null
LopCai (class) -&gt; @DichVu()
--- @Repeatable ---
vai tro: GIANG-VIEN
vai tro: QUAN-TRI
getAnnotation(Vaitro) = null
getAnnotation(DanhSachVaitro) = @DanhSachVaitro({@Vaitro("GIANG-VIEN"), @Vaitro("QUAN-TRI")})</div>
<p>Đọc output theo từng cụm:</p>
<ul>
<li><strong>Giá trị mặc định có thật:</strong> <code>quyen=USER thuTu=2</code> — <code>quyen</code> không ghi nên lấy mặc định, <code>thuTu</code> ghi tay.</li>
<li><strong>Chính đối tượng annotation là một <em>proxy</em>:</strong> <code>lop cua annotation: $Proxy1 | la proxy? true</code>, cài interface <code>Lenh</code>. JDK dùng đúng cơ chế bạn sắp học ở mục 5 để dựng "đối tượng" annotation từ dữ liệu trong tệp class. Gọi <code>l.value()</code> thực chất đi qua một handler của JDK chứ không phải một hàm bạn viết.</li>
<li><strong>Bẫy 1 — <code>@Inherited</code>:</strong> <code>LopCon</code> "thấy" <code>@DichVu</code> nhờ <code>getAnnotation</code>, nhưng <code>getDeclaredAnnotation</code> là <code>null</code> (nhãn nằm ở lớp cha). Nhãn không có <code>@Inherited</code> (<code>KhongKeThua</code>) thì lớp con không thấy.</li>
<li><strong>Bẫy 2 — nhãn trên interface không sang lớp cài đặt:</strong> <code>GiaoDien.tinh -&gt; @Lenh(...)</code> nhưng <code>LopCai.tinh -&gt; null</code>. <code>@Inherited</code> cũng <strong>không</strong> cứu được: nó chỉ chạy lớp-qua-<code>extends</code>, không chạy với <code>implements</code> hay với hàm.</li>
<li><strong>Bẫy 3 — <code>@Repeatable</code>:</strong> dán hai <code>@Vaitro</code> thì <code>getAnnotation(Vaitro.class)</code> là <code>null</code>! Trình biên dịch gói chúng vào annotation "chứa" <code>@DanhSachVaitro({...})</code>. Phải dùng <code>getAnnotationsByType</code>.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tìm nhãn trên interface mà đọc ở lớp cài đặt (hoặc ngược lại).</strong> JDK chỉ trả nhãn <em>đặt thẳng</em> trên phần tử đó (cộng <code>@Inherited</code> của lớp). Framework như Spring tự đi tìm thêm ở interface, lớp cha và cả "nhãn của nhãn" (<code>@Service</code> chứa <code>@Component</code>), nên bạn có cảm giác "nhãn ở đâu cũng chạy". Khi tự viết framework nhỏ, <strong>bạn phải tự quyết nhãn đọc ở đâu</strong> — mục 7 sẽ cho thấy bẫy này cắn mini <code>@Transactional</code> thế nào.</p></div>

<h3>4. Tự viết mini DI container: ~100 dòng</h3>
<p>Liên tưởng: một <strong>bếp trưởng</strong> nhận đơn món "BaoCao". Công thức ghi: BaoCao cần DiemService; DiemService cần một SinhVienRepo và một MailSender. Bếp trưởng không tự đi chợ cho từng món mà có một cuốn sổ: "món nào đã làm rồi thì dùng lại, món nào chưa thì làm trước nguyên liệu của nó". Đó chính là DI container (<em>Dependency Injection</em> — tiêm phụ thuộc: đối tượng không tự <code>new</code> thứ nó cần mà được trao cho từ ngoài). Spring làm điều này với hàng nghìn bean; ta làm với bốn lớp để thấy lõi của nó. Phần cách dùng (constructor hay field) bạn đã học ở <a href="/courses/spring-boot/learn?lessonSlug=sb-3-2-dependency-injection">Spring Boot 3.2</a> — ở đây ta xem <strong>máy bên dưới</strong>.</p>
<p>Thuật toán <code>get(Class)</code>, từng bước (ví dụ xin <code>BaoCao</code>):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tìm ứng viên</span><span class="lz-d">Trong các lớp đã đăng ký, lớp nào <code>isAssignableFrom</code> kiểu được xin. 0 ứng viên ⇒ thiếu bean; &gt;1 ⇒ nhập nhằng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đã có chưa?</span><span class="lz-d">Có trong bảng singleton ⇒ trả luôn. Đang nằm trong "chuỗi đang tạo" ⇒ <strong>vòng tròn</strong>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chọn constructor</span><span class="lz-d">Cái gắn <code>@Inject</code>, hoặc cái duy nhất. Với mỗi tham số: <strong>đệ quy</strong> <code>get(kiểu tham số)</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t"><code>newInstance</code></span><span class="lz-d">Có đủ phụ thuộc rồi mới <code>new</code> bằng reflection (<code>Constructor.newInstance</code>, bài 4.2).</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Tiêm trường</span><span class="lz-d">Trường nào gắn <code>@Inject</code>: <code>setAccessible(true)</code> rồi <code>Field.set</code> bằng bean xin từ container.</span></div>
</div>
<pre><code class="language-java">import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;

class MiniDi {
    public static void main(String[] args) {
        System.out.println("=== 1) container day du ===");
        Container c = new Container(BaoCao.class, DiemService.class, RepoRam.class, MailSender.class);
        BaoCao bc = c.get(BaoCao.class);
        System.out.println(bc.chay());
        System.out.println("get lan 2 cung object? " + (c.get(BaoCao.class) == bc));
        System.out.println("DiemService trong BaoCao la cua container? " + (bc.svc == c.get(DiemService.class)));

        System.out.println("=== 2) thieu bean ===");
        try { new Container(DiemService.class, MailSender.class).get(DiemService.class); }
        catch (RuntimeException e) { System.out.println(e.getClass().getSimpleName() + ": " + e.getMessage()); }

        System.out.println("=== 3) hai bean cung kieu ===");
        try { new Container(DiemService.class, RepoRam.class, RepoFile.class, MailSender.class).get(DiemService.class); }
        catch (RuntimeException e) { System.out.println(e.getClass().getSimpleName() + ": " + e.getMessage()); }

        System.out.println("=== 4) vong tron A -&gt; B -&gt; A ===");
        try { new Container(A.class, B.class).get(A.class); }
        catch (RuntimeException e) { System.out.println(e.getClass().getSimpleName() + ": " + e.getMessage()); }
    }
}

@Retention(RetentionPolicy.RUNTIME) @Target(ElementType.TYPE) @interface Component {}
@Retention(RetentionPolicy.RUNTIME) @Target({ElementType.CONSTRUCTOR, ElementType.FIELD}) @interface Inject {}

class Container {
    private final Map&lt;Class&lt;?&gt;, Object&gt; singletons = new HashMap&lt;&gt;();   // bean da tao
    private final List&lt;Class&lt;?&gt;&gt; dangKy = new ArrayList&lt;&gt;();            // lop da dang ky
    private final Deque&lt;Class&lt;?&gt;&gt; dangTao = new ArrayDeque&lt;&gt;();         // chuoi dang tao (de bat vong tron)

    Container(Class&lt;?&gt;... lop) {
        for (Class&lt;?&gt; k : lop) {
            if (!k.isAnnotationPresent(Component.class)) throw new IllegalArgumentException(k.getSimpleName() + " thieu @Component");
            dangKy.add(k);
        }
    }

    @SuppressWarnings("unchecked")
    &lt;T&gt; T get(Class&lt;T&gt; kieu) {
        List&lt;Class&lt;?&gt;&gt; ung = dangKy.stream().filter(kieu::isAssignableFrom).toList();   // ung vien: lop nao GAN duoc vao kieu
        if (ung.isEmpty()) throw new NoSuchBean("khong co bean nao cho " + kieu.getSimpleName() + " (chuoi: " + chuoi() + ")");
        if (ung.size() &gt; 1) throw new NoSuchBean(kieu.getSimpleName() + " co " + ung.size() + " ung vien: " + ung.stream().map(Class::getSimpleName).toList());
        return (T) layHoacTao(ung.get(0));
    }

    private Object layHoacTao(Class&lt;?&gt; k) {
        Object co = singletons.get(k);
        if (co != null) return co;
        if (dangTao.contains(k)) throw new IllegalStateException("vong tron: " + chuoi() + " -&gt; " + k.getSimpleName());
        dangTao.addLast(k);
        try {
            Constructor&lt;?&gt; ct = chonConstructor(k);
            Object[] doi = Arrays.stream(ct.getParameterTypes()).map(this::get).toArray();   // de quy: tao phu thuoc truoc
            ct.setAccessible(true);
            Object o = ct.newInstance(doi);
            for (Field f : k.getDeclaredFields()) {                                          // tiem vao truong @Inject
                if (!f.isAnnotationPresent(Inject.class)) continue;
                f.setAccessible(true);
                f.set(o, get(f.getType()));
            }
            System.out.println("  " + "  ".repeat(dangTao.size() - 1) + "da tao " + k.getSimpleName());
            singletons.put(k, o);
            return o;
        } catch (ReflectiveOperationException e) { throw new IllegalStateException(e); }
        finally { dangTao.removeLast(); }
    }

    private Constructor&lt;?&gt; chonConstructor(Class&lt;?&gt; k) {
        Constructor&lt;?&gt;[] cs = k.getDeclaredConstructors();
        for (Constructor&lt;?&gt; c : cs) if (c.isAnnotationPresent(Inject.class)) return c;
        if (cs.length == 1) return cs[0];
        throw new IllegalStateException(k.getSimpleName() + " co nhieu constructor, hay dan @Inject len 1 cai");
    }
    private String chuoi() { return String.join(" -&gt; ", dangTao.stream().map(Class::getSimpleName).toList()); }
}
class NoSuchBean extends RuntimeException { NoSuchBean(String m) { super(m); } }

// ---- cac bean mau ----
interface SinhVienRepo { String tim(int id); }
@Component class RepoRam implements SinhVienRepo { public String tim(int id) { return "SV#" + id + " (RAM)"; } }
@Component class RepoFile implements SinhVienRepo { public String tim(int id) { return "SV#" + id + " (file)"; } }
@Component class MailSender { }
@Component class DiemService {
    final SinhVienRepo repo; final MailSender mail;
    @Inject DiemService(SinhVienRepo repo, MailSender mail) { this.repo = repo; this.mail = mail; }
    String diem(int id) { return repo.tim(id) + " = 8.5"; }
}
@Component class BaoCao {
    @Inject DiemService svc;            // tiem vao TRUONG (private-package, khong can setter)
    String chay() { return "bao cao: " + svc.diem(7); }
}
@Component class A { @Inject A(B b) {} }
@Component class B { @Inject B(A a) {} }</code></pre>
<p>Chạy <code>java 04-mini-di.java</code>:</p>
<div class="out">=== 1) container day du ===
      da tao RepoRam
      da tao MailSender
    da tao DiemService
  da tao BaoCao
bao cao: SV#7 (RAM) = 8.5
get lan 2 cung object? true
DiemService trong BaoCao la cua container? true
=== 2) thieu bean ===
NoSuchBean: khong co bean nao cho SinhVienRepo (chuoi: DiemService)
=== 3) hai bean cung kieu ===
NoSuchBean: SinhVienRepo co 2 ung vien: [RepoRam, RepoFile]
=== 4) vong tron A -&gt; B -&gt; A ===
IllegalStateException: vong tron: A -&gt; B -&gt; A</div>
<ul>
<li><strong>Thứ tự tạo</strong> (thụt vào = lồng sâu): <code>RepoRam</code> và <code>MailSender</code> trước, rồi <code>DiemService</code>, cuối cùng <code>BaoCao</code> — phụ thuộc luôn ra đời trước thứ cần nó. Lần <code>get</code> thứ hai trả <strong>cùng một object</strong> (singleton) và <code>BaoCao.svc</code> chính là bean của container.</li>
<li><strong>Thiếu bean:</strong> thông báo kèm "chuỗi" <code>DiemService</code> — ai đang cần mà không có. Đây là điều khiến lỗi của Spring dễ đọc: nó cũng nói <em>ai</em> cần bean nào.</li>
<li><strong>Hai bean cùng kiểu:</strong> <code>SinhVienRepo</code> có hai ứng viên. Spring giải quyết bằng cách để bạn chỉ định (<code>@Primary</code>, <code>@Qualifier</code>); ta chọn ném lỗi cho rõ.</li>
<li><strong>Vòng tròn A → B → A:</strong> không có thứ tự nào tạo được cả hai bằng constructor (A cần B có sẵn, B cần A có sẵn). Container phát hiện nhờ "chuỗi đang tạo".</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nghĩ "tiêm vào trường" là một kiểu DI khác về bản chất.</strong> Nhìn code: tiêm trường cũng chỉ là <code>field.setAccessible(true); field.set(o, bean)</code> — một dòng reflection. Nó <strong>cho phép đối tượng tồn tại ở trạng thái "chưa đủ phụ thuộc"</strong> (giữa <code>newInstance</code> và <code>set</code>), buộc phải bỏ <code>final</code>, và test phải dùng reflection để nhét bản giả vào. Lưu ý: về kỹ thuật <code>Field.set</code> sau <code>setAccessible(true)</code> vẫn ghi được vào trường <code>final</code> của đối tượng thường (không <code>static</code>, không <code>record</code>), nhưng field injection vẫn buộc phải bỏ <code>final</code> vì <code>final</code> bắt buộc gán trong constructor, còn ghi đè bằng reflection sau khi constructor xong thì JMM không bảo đảm luồng khác thấy giá trị mới — vì vậy đối tượng không thể bất biến. Đó là lý do constructor được ưa hơn (đã nói ở Spring Boot 3.2); giờ bạn thấy nó từ <em>mã của container</em>.</p></div>
<p><strong>Nếu… thì sao?</strong> Nếu tạo hai container, mỗi cái có singleton riêng? Ở bài này "singleton" nghĩa là <em>một bản trong một container</em>, không phải một bản trong cả JVM (khác hẳn <code>static</code>). Nếu bean singleton giữ trạng thái thay đổi và nhiều luồng cùng gọi? Container không bảo vệ gì — đó là chuyện của chương 8.</p>

<h3>5. java.lang.reflect.Proxy: đồng hồ đo điện giữa ổ cắm và thiết bị</h3>
<p>Liên tưởng: <strong>đồng hồ đo điện</strong> lắp giữa ổ cắm và cái quạt. Quạt vẫn quay như cũ và không hề biết có đồng hồ; dòng điện đi qua đồng hồ — nó đếm, rồi mới chuyển tiếp. <code>Proxy</code> là cái đồng hồ đó: một đối tượng <strong>cài cùng interface</strong> với đối tượng thật, nhận mọi lời gọi, làm việc của nó (ghi log, mở giao dịch, kiểm quyền), rồi (nếu muốn) chuyển cho đối tượng thật. Cách dùng gồm một lệnh:</p>
<pre><code class="language-java">Object p = Proxy.newProxyInstance(
        loaderCuaInterface,                 <span class="tok-comment">// ClassLoader nạp lớp proxy</span>
        new Class&lt;?&gt;[] {HocPhan.class},    <span class="tok-comment">// các interface proxy sẽ cài</span>
        handler);                           <span class="tok-comment">// InvocationHandler: (proxy, method, args) -&gt; Object</span></code></pre>
<p>Trong <code>05-proxy-co-ban.java</code>, handler của ta in một dòng cho mỗi lời gọi rồi trả giá trị tuỳ ý (không có đối tượng thật nào cả — proxy có thể tự "là" thứ thật). Mã có 9 thí nghiệm, mỗi cái khoét một đặc tính:</p>
<pre><code class="language-java">import java.lang.reflect.*;
import java.util.*;

class ProxyCoBan {
    public static void main(String[] args) throws Exception {
        InvocationHandler ghiLog = (proxy, method, a) -&gt; {
            System.out.println("  [handler] " + method.getDeclaringClass().getSimpleName() + "." + method.getName() + " (so doi so: " + (a == null ? 0 : a.length) + ")");
            return switch (method.getName()) {
                case "tenMon" -&gt; "PRO192";
                case "soTinChi" -&gt; null;                          // CO Y tra null cho ham tra int
                case "toString" -&gt; "proxy-hoc-phan";
                case "hashCode" -&gt; 42;
                case "equals" -&gt; proxy == a[0];
                case "ghiNhan" -&gt; { throw new java.io.IOException("het cho"); }   // checked, interface KHONG khai bao
                default -&gt; InvocationHandler.invokeDefault(proxy, method, a);     // ham default cua interface
            };
        };
        HocPhan hp = (HocPhan) Proxy.newProxyInstance(HocPhan.class.getClassLoader(), new Class&lt;?&gt;[] {HocPhan.class}, ghiLog);

        System.out.println("1) ban chat cua doi tuong:");
        Class&lt;?&gt; c = hp.getClass();
        System.out.println("  class        = " + c.getName());
        System.out.println("  isProxyClass = " + Proxy.isProxyClass(c));
        System.out.println("  modifiers    = " + Modifier.toString(c.getModifiers()));
        System.out.println("  superclass   = " + c.getSuperclass().getName());
        System.out.println("  interfaces   = " + Arrays.toString(c.getInterfaces()));
        System.out.println("  instanceof HocPhan? " + (hp instanceof HocPhan));
        System.out.println("  handler cung la cua ta? " + (Proxy.getInvocationHandler(hp) == ghiLog));

        System.out.println("2) goi ham thuong:");
        System.out.println("  -&gt; " + hp.tenMon());

        System.out.println("3) ba ham cua Object di qua handler:");
        System.out.println("  -&gt; toString = " + hp);
        System.out.println("  -&gt; hashCode = " + hp.hashCode());
        System.out.println("  -&gt; equals   = " + hp.equals(hp));
        System.out.println("  getClass() khong qua handler: " + hp.getClass().getSimpleName());

        System.out.println("4) ham default cua interface -&gt; invokeDefault:");
        System.out.println("  -&gt; " + hp.mota());

        System.out.println("5) handler tra null cho ham int:");
        try { int t = hp.soTinChi(); System.out.println("  tin chi " + t); }
        catch (Exception e) { System.out.println("  " + e.getClass().getSimpleName() + ": " + e.getMessage()); }

        System.out.println("6) handler nem exception CHECKED ma interface khong khai bao:");
        try { hp.ghiNhan(); }
        catch (Exception e) { System.out.println("  " + e.getClass().getSimpleName() + " boc " + e.getCause()); }

        System.out.println("7) cache lop proxy:");
        Object p2 = Proxy.newProxyInstance(HocPhan.class.getClassLoader(), new Class&lt;?&gt;[] {HocPhan.class}, ghiLog);
        Object p3 = Proxy.newProxyInstance(HocPhan.class.getClassLoader(), new Class&lt;?&gt;[] {HocPhan.class, Comparable.class}, ghiLog);
        System.out.println("  hai proxy cung interface cung lop? " + (p2.getClass() == hp.getClass()) + " | doi tuong khac nhau? " + (p2 != hp));
        System.out.println("  them Comparable -&gt; lop khac? " + (p3.getClass() != hp.getClass()) + " (" + p3.getClass().getName() + ")");

        System.out.println("8) interface public cua JDK -&gt; lop proxy nam o dau?");
        Runnable r = (Runnable) Proxy.newProxyInstance(Runnable.class.getClassLoader(), new Class&lt;?&gt;[] {Runnable.class}, ghiLog);
        System.out.println("  " + r.getClass().getName() + " | module: " + r.getClass().getModule().getName() + " | ten module co dong khong? " + r.getClass().getModule().isNamed());

        System.out.println("9) ep sang lop that:");
        try { Object x = hp; HocPhanThat that = (HocPhanThat) x; }
        catch (ClassCastException e) { System.out.println("  ClassCastException"); }
    }
}

interface HocPhan {
    String tenMon();
    int soTinChi();
    void ghiNhan();
    default String mota() { return "hoc phan " + tenMon(); }
}
class HocPhanThat implements HocPhan {
    public String tenMon() { return "PRO192"; }
    public int soTinChi() { return 3; }
    public void ghiNhan() {}
}</code></pre>
<p>Output:</p>
<div class="out">1) ban chat cua doi tuong:
  class        = $Proxy0
  isProxyClass = true
  modifiers    = final
  superclass   = java.lang.reflect.Proxy
  interfaces   = [interface HocPhan]
  instanceof HocPhan? true
  handler cung la cua ta? true
2) goi ham thuong:
  [handler] HocPhan.tenMon (so doi so: 0)
  -&gt; PRO192
3) ba ham cua Object di qua handler:
  [handler] Object.toString (so doi so: 0)
  -&gt; toString = proxy-hoc-phan
  [handler] Object.hashCode (so doi so: 0)
  -&gt; hashCode = 42
  [handler] Object.equals (so doi so: 1)
  -&gt; equals   = true
  getClass() khong qua handler: $Proxy0
4) ham default cua interface -&gt; invokeDefault:
  [handler] HocPhan.mota (so doi so: 0)
  [handler] HocPhan.tenMon (so doi so: 0)
  -&gt; hoc phan PRO192
5) handler tra null cho ham int:
  [handler] HocPhan.soTinChi (so doi so: 0)
  NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because the return value of "java.lang.reflect.InvocationHandler.invoke(Object, java.lang.reflect.Method, Object[])" is null
6) handler nem exception CHECKED ma interface khong khai bao:
  [handler] HocPhan.ghiNhan (so doi so: 0)
  UndeclaredThrowableException boc java.io.IOException: het cho
7) cache lop proxy:
  hai proxy cung interface cung lop? true | doi tuong khac nhau? true
  them Comparable -&gt; lop khac? true ($Proxy1)
8) interface public cua JDK -&gt; lop proxy nam o dau?
  jdk.proxy1.$Proxy2 | module: jdk.proxy1 | ten module co dong khong? true
9) ep sang lop that:
  ClassCastException</div>
<p>Đọc output (bước 2 chỉ là gọi hàm thường, chuyển vào handler như mong đợi):</p>
<ul>
<li><strong>Bước 1.</strong> <strong>Bản chất:</strong> lớp là <code>$Proxy0</code> (đặt tên tự động), <code>final</code>, <strong>kế thừa <code>java.lang.reflect.Proxy</code></strong>, cài <code>HocPhan</code>. Nó <code>instanceof HocPhan</code> nhưng <strong>không thể là lớp khác</strong> — nhớ điều này khi tới bước 9.</li>
<li><strong>Bước 3.</strong> <strong>Ba hàm của <code>Object</code> cũng bị chặn:</strong> <code>toString</code>, <code>hashCode</code>, <code>equals</code> đều chạy vào handler (nên handler phải xử lý chúng!). Còn <code>getClass()</code> là hàm <code>final</code> nên không qua handler.</li>
<li><strong>Bước 4.</strong> <strong>Hàm <code>default</code> của interface:</strong> proxy chặn cả nó. Muốn chạy thân mặc định, gọi <code>InvocationHandler.invokeDefault(proxy, method, args)</code> (thêm từ Java 16). Dòng log cho thấy <code>mota</code> chạy rồi bên trong gọi <code>tenMon()</code> lại <strong>đi qua handler lần nữa</strong> vì <code>this</code> ở đó chính là proxy.</li>
<li><strong>Bước 5.</strong> <strong>Trả <code>null</code> cho hàm <code>int</code>:</strong> <code>NullPointerException</code> từ <code>Integer.intValue()</code> — vì lớp proxy ép kiểu kết quả, mục 6 sẽ chỉ đúng lệnh.</li>
<li><strong>Bước 6.</strong> <strong>Exception checked không khai báo:</strong> handler ném <code>IOException</code> mà <code>ghiNhan()</code> không khai báo ⇒ <code>UndeclaredThrowableException</code> bọc nó. Nếu handler ném <code>RuntimeException</code>/<code>Error</code> thì đi thẳng ra (mục 6 chỉ rõ).</li>
<li><strong>Bước 7.</strong> <strong>Lớp proxy được cache theo bộ interface:</strong> hai proxy cùng interface dùng <strong>cùng một lớp</strong> (nhưng hai đối tượng); thêm <code>Comparable</code> thì ra lớp mới <code>$Proxy1</code>. Tạo nghìn proxy cho một interface không sinh nghìn lớp.</li>
<li><strong>Bước 8.</strong> <strong>Interface public của JDK</strong> (<code>Runnable</code>) cho lớp proxy nằm ở một module động riêng (máy soạn: <code>jdk.proxy1</code>); interface non-public (như <code>HocPhan</code> trong tệp này) cho lớp proxy nằm cùng gói với interface — vì thế <code>$Proxy0</code> không có tiền tố gói ở trên.</li>
<li><strong>Bước 9.</strong> <strong>Ép về lớp thật thất bại:</strong> <code>ClassCastException</code> — lý do Spring Boot mặc định dùng proxy kế thừa lớp (CGLIB) để cho phép tiêm theo kiểu lớp (đã đo ở bài 3.5; ta xem lại ở mục 8).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Handler trả <code>null</code> (hoặc <code>Integer</code> sai kiểu) cho hàm trả kiểu nguyên thuỷ, và quên ba hàm của <code>Object</code>.</strong> Proxy ép kết quả handler về kiểu trả về của hàm: <code>null</code> cho <code>int</code> thành NPE; trả <code>Long</code> cho hàm <code>int</code> thành <code>ClassCastException</code>. Và handler kiểu "<code>return method.invoke(target, args)</code>" cho mọi hàm thì ổn, nhưng handler kiểu "<code>switch</code> theo tên hàm rồi mặc định trả <code>null</code>" thì <code>hashCode()</code> trả <code>null</code> ⇒ NPE ngay khi bỏ proxy vào <code>HashMap</code>.</p></div>

<h3>6. Bên trong JDK: lớp <code>$Proxy0</code> trông thế nào</h3>
<p>"Lớp sinh lúc chạy" nghe mơ hồ, nhưng JDK cho phép <strong>xả ra tệp</strong> để xem. Chạy một chương trình tối thiểu với cờ nội bộ <code>-Djdk.proxy.ProxyGenerator.saveGeneratedFiles=true</code> (cờ này chạy được trên JDK 21.0.9 máy soạn; nó không thuộc API ổn định, đừng dựa vào nó trong sản phẩm):</p>
<pre><code class="language-java">import java.lang.reflect.*;

class DumpProxy {
    public static void main(String[] args) {
        Dich d = (Dich) Proxy.newProxyInstance(Dich.class.getClassLoader(), new Class&lt;?&gt;[] {Dich.class},
                (p, m, a) -&gt; "xin chao " + a[0]);
        System.out.println(d.chao("Cuong"));
    }
}
interface Dich { String chao(String ten); }</code></pre>
<pre><code class="language-bash">mkdir proxy-dump &amp;&amp; cd proxy-dump
java -Djdk.proxy.ProxyGenerator.saveGeneratedFiles=true ../05b-dump-proxy.java
javap -c -p -cp . '$Proxy0'</code></pre>
<p>Trong thư mục xuất hiện tệp <code>$Proxy0.class</code>. Đoạn bytecode của hàm <code>chao(String)</code> — hàm mà interface <code>Dich</code> khai báo:</p>
<div class="out">final class $Proxy0 extends java.lang.reflect.Proxy implements Dich {
…
  public final java.lang.String chao(java.lang.String);
    Code:
       0: aload_0
       1: getfield      #24                 // Field java/lang/reflect/Proxy.h:Ljava/lang/reflect/InvocationHandler;
       4: aload_0
       5: getstatic     #67                 // Field m3:Ljava/lang/reflect/Method;
       8: iconst_1
       9: anewarray     #49                 // class java/lang/Object
      12: dup
      13: iconst_0
      14: aload_1
      15: aastore
      16: invokeinterface #32,  4           // InterfaceMethod java/lang/reflect/InvocationHandler.invoke:(Ljava/lang/Object;Ljava/lang/reflect/Method;[Ljava/lang/Object;)Ljava/lang/Object;
      21: checkcast     #62                 // class java/lang/String
      24: areturn
      25: athrow
      26: astore_1
      27: new           #39                 // class java/lang/reflect/UndeclaredThrowableException
      30: dup
      31: aload_1
      32: invokespecial #42                 // Method java/lang/reflect/UndeclaredThrowableException."&lt;init&gt;":(Ljava/lang/Throwable;)V
      35: athrow
    Exception table:
       from    to  target type
           0    25    25   Class java/lang/Error
           0    25    25   Class java/lang/RuntimeException
           0    25    26   Class java/lang/Throwable

…
      73: ldc           #93                 // String Dich
      75: iconst_0
      76: aload_0
      77: invokestatic  #85                 // Method java/lang/Class.forName:(Ljava/lang/String;ZLjava/lang/ClassLoader;)Ljava/lang/Class;
      80: ldc           #94                 // String chao
      82: iconst_1
      83: anewarray     #75                 // class java/lang/Class
      86: dup
      87: iconst_0
      88: ldc           #96                 // String java.lang.String
      90: iconst_0
      91: aload_0
      92: invokestatic  #85                 // Method java/lang/Class.forName:(Ljava/lang/String;ZLjava/lang/ClassLoader;)Ljava/lang/Class;
      95: aastore
      96: invokevirtual #90                 // Method java/lang/Class.getMethod:(Ljava/lang/String;[Ljava/lang/Class;)Ljava/lang/reflect/Method;
      99: putstatic     #67                 // Field m3:Ljava/lang/reflect/Method;
     102: return</div>
<p>Đọc từ trên xuống — đây là <strong>toàn bộ bí mật của proxy JDK</strong>:</p>
<ul>
<li><code>final class $Proxy0 extends java.lang.reflect.Proxy implements Dich</code>: kế thừa <code>Proxy</code> (nên <strong>không thể kế thừa thêm lớp nào khác</strong> ⇒ proxy JDK bắt buộc dựa trên interface) và cài <code>Dich</code>.</li>
<li>Trong <code>chao</code>: <code>getfield Proxy.h</code> lấy <code>InvocationHandler</code> (trường <code>h</code> do lớp cha <code>Proxy</code> giữ), nạp <code>m3</code> (một <code>Method</code> <code>static</code>), đóng gói đối số vào mảng <code>Object[]</code> (<code>anewarray</code>), rồi <code>invokeinterface InvocationHandler.invoke</code>. Sau đó <code>checkcast String</code> ép kết quả — với hàm <code>hashCode()</code> thì là <code>checkcast Integer</code> + <code>intValue()</code>, đây chính là chỗ NPE ở bước 5.</li>
<li><strong>Bảng ngoại lệ:</strong> <code>Error</code> và <code>RuntimeException</code> nhảy tới <code>athrow</code> (ném nguyên xi); mọi <code>Throwable</code> khác nhảy tới đoạn <code>new UndeclaredThrowableException</code>. Đó là lý do ở bước 6 <code>IOException</code> bị bọc.</li>
<li>Tham số <code>method</code> mà handler nhận là <code>m3</code>, nạp trong khối <code>static</code> bằng <code>Class.forName("Dich")</code> rồi <code>getMethod("chao", String.class)</code> — tức là <strong>chính <code>Method</code> của interface</strong>, không phải của lớp cài đặt. Hãy nhớ dòng này: nó là nguyên nhân của một bẫy ở mục 7.</li>
</ul>
<p>Còn việc của JDK: sinh ra lớp đó <strong>một lần cho mỗi bộ interface</strong> (bước 7 ở mục 5) rồi nạp bằng class loader bạn đưa vào. Không có ma thuật nào khác.</p>

<h3>7. Tự viết mini @Transactional</h3>
<p>Giờ ghép hai mảnh: annotation (mục 2–3) + proxy (mục 5). Ta cần một "cơ sở dữ liệu giả" đủ để <strong>thấy</strong> rollback: các dòng ghi trong giao dịch vào danh sách <code>pending</code> (nháp); <code>COMMIT</code> mới chuyển sang <code>rows</code> (đã lưu); <code>ROLLBACK</code> vứt nháp. Giao dịch hiện tại gắn vào <strong>luồng đang chạy</strong> bằng <code>ThreadLocal</code> (bản chất cũng là cách giao dịch của Spring "đi theo" luồng; chi tiết ThreadLocal ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-5-threadlocal-scopedvalue">bài 9.5</a>).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Gọi qua proxy</span><span class="lz-d">Người gọi cầm <code>$Proxy</code>; mọi lời gọi vào <code>handler.invoke</code>.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Tìm nhãn trên <em>lớp thật</em></span><span class="lz-d"><code>target.getClass().getMethod(...)</code> rồi <code>getAnnotation(Transactional)</code> (không dùng <code>Method</code> của interface!).</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">BEGIN hoặc tham gia</span><span class="lz-d">Chưa có giao dịch ⇒ mở; đã có ⇒ tăng "độ sâu" và dùng chung.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Gọi đối tượng thật</span><span class="lz-d"><code>method.invoke(target, args)</code>; exception thật nằm trong <code>InvocationTargetException</code> — mở ra bằng <code>getCause()</code>.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">COMMIT hoặc ROLLBACK</span><span class="lz-d">Theo luật: <code>RuntimeException</code>/<code>Error</code> ⇒ rollback; checked ⇒ commit, trừ khi có <code>rollbackFor</code>.</span></div>
</div>
<pre><code class="language-java">import java.io.IOException;
import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;

class MiniTx {
    public static void main(String[] args) throws Exception {
        DiemService diem = TxProxy.wrap(new DiemServiceImpl(), DiemService.class, false);
        System.out.println("lop cua diem: " + diem.getClass().getSimpleName() + " | la DiemServiceImpl? " + (diem instanceof DiemServiceImpl));

        System.out.println("=== A) chay dung ===");
        diem.nhapDiem("an", 9);
        System.out.println("  so dong trong bang: " + diem.dem() + "  " + Db.rows);

        System.out.println("=== B) RuntimeException -&gt; rollback ===");
        try { diem.nhapDiem("binh", -1); } catch (IllegalArgumentException e) { System.out.println("  nguoi goi thay: " + e.getMessage()); }
        System.out.println("  so dong trong bang: " + diem.dem() + "  " + Db.rows);

        System.out.println("=== C) exception CHECKED, mac dinh ===");
        try { diem.nhapFile("chi"); } catch (IOException e) { System.out.println("  nguoi goi thay: " + e.getMessage()); }
        System.out.println("  so dong trong bang: " + diem.dem() + "  " + Db.rows);

        System.out.println("=== D) exception CHECKED + rollbackFor ===");
        try { diem.nhapFileAnToan("dung"); } catch (IOException e) { System.out.println("  nguoi goi thay: " + e.getMessage()); }
        System.out.println("  so dong trong bang: " + diem.dem() + "  " + Db.rows);

        System.out.println("=== E) ham ngoai goi 3 lan ham trong (qua proxy cua bean khac) ===");
        LopService lop = TxProxy.wrap(new LopServiceImpl(diem), LopService.class, false);
        try { lop.nhapCaLop("e:7", "g:8", "h:-5"); } catch (IllegalArgumentException e) { System.out.println("  nguoi goi thay: " + e.getMessage()); }
        System.out.println("  so dong trong bang: " + diem.dem() + "  " + Db.rows);

        System.out.println("=== F) ham ngoai NUOT exception cua ham trong ===");
        lop.nhapBoQua("k:6", "l:-1");
        System.out.println("  so dong trong bang: " + diem.dem() + "  " + Db.rows);

        System.out.println("=== G) tra annotation tren Method cua INTERFACE (sai) ===");
        DiemService sai = TxProxy.wrap(new DiemServiceImpl(), DiemService.class, true);
        try { sai.nhapDiem("m", -1); } catch (IllegalArgumentException e) { System.out.println("  nguoi goi thay: " + e.getMessage()); }
        System.out.println("  so dong trong bang: " + sai.dem() + "  " + Db.rows);
    }
}

@Retention(RetentionPolicy.RUNTIME) @Target({ElementType.METHOD, ElementType.TYPE})
@interface Transactional { Class&lt;? extends Throwable&gt;[] rollbackFor() default {}; }

// "co so du lieu" gia: ghi vao pending, commit moi chuyen sang rows
class Db {
    static final List&lt;String&gt; rows = new ArrayList&lt;&gt;();
    private static final ThreadLocal&lt;Tx&gt; HIEN_TAI = new ThreadLocal&lt;&gt;();      // giao dich gan voi LUONG hien tai
    static class Tx { final List&lt;String&gt; pending = new ArrayList&lt;&gt;(); int sau = 1; boolean chiRollback; }

    static void insert(String dong) {
        Tx tx = HIEN_TAI.get();
        System.out.println("    INSERT " + dong + (tx == null ? "   (khong co giao dich -&gt; ghi luon)" : ""));
        if (tx == null) rows.add(dong); else tx.pending.add(dong);
    }
    static void begin() {
        Tx tx = HIEN_TAI.get();
        if (tx != null) { tx.sau++; System.out.println("    (tham gia giao dich dang co, do sau " + tx.sau + ")"); return; }
        HIEN_TAI.set(new Tx()); System.out.println("    BEGIN");
    }
    static void end(boolean commit) {
        Tx tx = HIEN_TAI.get();
        if (!commit) tx.chiRollback = true;                  // ham trong loi -&gt; danh dau ca giao dich chi con duong rollback
        if (--tx.sau &gt; 0) return;                            // chua phai ham ngoai cung
        HIEN_TAI.remove();
        if (tx.chiRollback) {
            System.out.println("    ROLLBACK" + (commit ? "  (ham trong da danh dau rollback-only)" : ""));
        } else { rows.addAll(tx.pending); System.out.println("    COMMIT"); }
    }
}

class TxProxy {
    @SuppressWarnings("unchecked")
    static &lt;T&gt; T wrap(Object target, Class&lt;T&gt; iface, boolean traTrenMethodInterface) {
        InvocationHandler h = (proxy, m, a) -&gt; {
            // 'm' la Method cua INTERFACE. Annotation nam tren ham cua LOP cai dat =&gt; phai tra tren target
            Method thuc = target.getClass().getMethod(m.getName(), m.getParameterTypes());
            Transactional tx = (traTrenMethodInterface ? m : thuc).getAnnotation(Transactional.class);
            if (tx == null) tx = target.getClass().getAnnotation(Transactional.class);   // du phong: annotation tren lop
            if (tx == null) return invoke(m, target, a);                                  // khong co -&gt; chuyen thang
            Db.begin();
            try {
                Object kq = invoke(m, target, a);
                Db.end(true);
                return kq;
            } catch (Throwable t) {
                Db.end(!phaiRollback(t, tx));
                throw t;
            }
        };
        return (T) Proxy.newProxyInstance(iface.getClassLoader(), new Class&lt;?&gt;[] {iface}, h);
    }
    private static Object invoke(Method m, Object target, Object[] a) throws Throwable {
        try { return m.invoke(target, a); }
        catch (InvocationTargetException e) { throw e.getCause(); }       // lay exception that ra khoi lop boc
    }
    private static boolean phaiRollback(Throwable t, Transactional tx) {
        if (t instanceof RuntimeException || t instanceof Error) return true;     // luat mac dinh
        for (Class&lt;? extends Throwable&gt; k : tx.rollbackFor()) if (k.isInstance(t)) return true;
        return false;                                                              // checked -&gt; commit
    }
}

interface DiemService {
    void nhapDiem(String sv, int diem);
    void nhapFile(String sv) throws IOException;
    void nhapFileAnToan(String sv) throws IOException;
    int dem();
}
class DiemServiceImpl implements DiemService {
    @Transactional public void nhapDiem(String sv, int diem) {
        Db.insert(sv + "=" + diem);
        if (diem &lt; 0) throw new IllegalArgumentException("diem am: " + diem);
    }
    @Transactional public void nhapFile(String sv) throws IOException { Db.insert(sv + "=file"); throw new IOException("dong 7 bi loi"); }
    @Transactional(rollbackFor = IOException.class)
    public void nhapFileAnToan(String sv) throws IOException { Db.insert(sv + "=file"); throw new IOException("dong 7 bi loi"); }
    public int dem() { return Db.rows.size(); }          // khong co annotation
}

interface LopService { void nhapCaLop(String... cap); void nhapBoQua(String... cap); }
class LopServiceImpl implements LopService {
    private final DiemService diem;
    LopServiceImpl(DiemService diem) { this.diem = diem; }     // 'diem' la PROXY cua bean kia
    @Transactional public void nhapCaLop(String... cap) {
        for (String c : cap) { String[] p = c.split(":"); diem.nhapDiem(p[0], Integer.parseInt(p[1])); }
    }
    @Transactional public void nhapBoQua(String... cap) {
        for (String c : cap) {
            String[] p = c.split(":");
            try { diem.nhapDiem(p[0], Integer.parseInt(p[1])); }
            catch (IllegalArgumentException e) { System.out.println("    (ham ngoai nuot loi: " + e.getMessage() + ")"); }
        }
    }
}</code></pre>
<p>Chạy <code>java 06-mini-tx.java</code>. Bảy kịch bản A–G:</p>
<div class="out">lop cua diem: $Proxy0 | la DiemServiceImpl? false
=== A) chay dung ===
    BEGIN
    INSERT an=9
    COMMIT
  so dong trong bang: 1  [an=9]
=== B) RuntimeException -&gt; rollback ===
    BEGIN
    INSERT binh=-1
    ROLLBACK
  nguoi goi thay: diem am: -1
  so dong trong bang: 1  [an=9]
=== C) exception CHECKED, mac dinh ===
    BEGIN
    INSERT chi=file
    COMMIT
  nguoi goi thay: dong 7 bi loi
  so dong trong bang: 2  [an=9, chi=file]
=== D) exception CHECKED + rollbackFor ===
    BEGIN
    INSERT dung=file
    ROLLBACK
  nguoi goi thay: dong 7 bi loi
  so dong trong bang: 2  [an=9, chi=file]
=== E) ham ngoai goi 3 lan ham trong (qua proxy cua bean khac) ===
    BEGIN
    (tham gia giao dich dang co, do sau 2)
    INSERT e=7
    (tham gia giao dich dang co, do sau 2)
    INSERT g=8
    (tham gia giao dich dang co, do sau 2)
    INSERT h=-5
    ROLLBACK
  nguoi goi thay: diem am: -5
  so dong trong bang: 2  [an=9, chi=file]
=== F) ham ngoai NUOT exception cua ham trong ===
    BEGIN
    (tham gia giao dich dang co, do sau 2)
    INSERT k=6
    (tham gia giao dich dang co, do sau 2)
    INSERT l=-1
    (ham ngoai nuot loi: diem am: -1)
    ROLLBACK  (ham trong da danh dau rollback-only)
  so dong trong bang: 2  [an=9, chi=file]
=== G) tra annotation tren Method cua INTERFACE (sai) ===
    INSERT m=-1   (khong co giao dich -&gt; ghi luon)
  nguoi goi thay: diem am: -1
  so dong trong bang: 3  [an=9, chi=file, m=-1]</div>
<ul>
<li><strong>A:</strong> <code>BEGIN → INSERT → COMMIT</code>, bảng có 1 dòng. Dòng đầu cho thấy bean người gọi cầm là <code>$Proxy0</code> chứ không phải <code>DiemServiceImpl</code>.</li>
<li><strong>B:</strong> <code>RuntimeException</code> ⇒ <code>ROLLBACK</code>; dòng <code>binh=-1</code> biến mất khỏi bảng (vẫn 1 dòng). Người gọi vẫn nhận đúng exception gốc vì handler <code>throw</code> lại <code>e.getCause()</code>.</li>
<li><strong>C:</strong> <code>IOException</code> là <strong>checked</strong> ⇒ theo luật mặc định (cùng luật Spring đã nói ở bài 3.5) <strong>COMMIT</strong>: dòng <code>chi=file</code> <em>vẫn được lưu</em> dù người gọi nhận exception. <strong>D:</strong> thêm <code>rollbackFor = IOException.class</code> thì ROLLBACK, bảng không đổi.</li>
<li><strong>E — tham gia giao dịch có sẵn:</strong> <code>nhapCaLop</code> mở giao dịch; ba lời gọi vào <code>diem.nhapDiem</code> (qua <em>proxy của bean kia</em>) in <code>tham gia giao dịch dang co, do sau 2</code> — cùng một giao dịch. Dòng thứ ba lỗi ⇒ <strong>cả ba dòng</strong> bị rollback (bảng vẫn 2 dòng như trước). Đây là hành vi "REQUIRED" mà Spring dùng mặc định (Spring còn nhiều kiểu propagation khác — không dạy ở đây).</li>
<li><strong>F — rollback-only:</strong> hàm ngoài <em>nuốt</em> exception của hàm trong rồi chạy tiếp, nhưng hàm trong đã đánh dấu giao dịch chung "chỉ còn đường rollback". Kết quả: ngoài cùng định COMMIT nhưng thực tế <code>ROLLBACK (ham trong da danh dau rollback-only)</code>; cả <code>k=6</code> hợp lệ cũng mất. (Spring xử lý tình huống này bằng cách ném <code>UnexpectedRollbackException</code> cho người gọi ngoài cùng; mini của ta chỉ in dòng chữ.)</li>
<li><strong>G — bẫy tra nhãn trên <code>Method</code> của interface:</strong> ta bật cờ <code>traTrenMethodInterface</code>: handler tra <code>m.getAnnotation(...)</code> với <code>m</code> là <code>Method</code> của <em>interface</em> (đúng thứ mục 6 vừa chỉ ra). Nhãn nằm ở lớp cài đặt nên <strong>không thấy</strong> ⇒ không có giao dịch: <code>INSERT m=-1 (khong co giao dich -&gt; ghi luon)</code> và dòng lỗi được lưu vĩnh viễn (bảng thành 3 dòng).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Handler của proxy JDK nhận <code>Method</code> của <em>interface</em>, nhãn lại nằm trên <em>lớp cài đặt</em>.</strong> Tra <code>method.getAnnotation(Transactional.class)</code> cho <code>null</code> — kết quả là "chạy êm, không giao dịch", ca G ở trên. Phải tra ở <code>target.getClass().getMethod(tên, kiểuThamSố)</code>. Spring làm việc này cho bạn (và tìm cả ở interface lẫn lớp cha); khi tự viết, đây là chỗ sai đầu tiên của hầu hết người mới.</p></div>
<p><strong>Nếu… thì sao?</strong> Nếu hàm <code>@Transactional</code> chạy xong rồi bạn đẩy việc nối tiếp sang luồng khác (<code>@Async</code>, <code>CompletableFuture</code>)? <code>ThreadLocal</code> thuộc luồng cũ, luồng mới <strong>không</strong> có giao dịch. Nếu hàm chạy lâu (gọi dịch vụ ngoài bên trong)? Giao dịch (và kết nối CSDL của nó) bị giữ suốt thời gian đó — vì vậy giữ giao dịch ngắn, đúng như câu trả lời mẫu trong <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">bài phỏng vấn Java/Spring 4.5</a>.</p>

<h3>8. Ghép lại: container tự bọc proxy</h3>
<p>Spring có một khái niệm tên <em>BeanPostProcessor</em> (cho phép "xử lý bean sau khi tạo" — vòng đời đã học ở <a href="/courses/spring-boot/learn?lessonSlug=sb-3-4-bean-lifecycle">Spring Boot 3.4</a>): bean vừa tạo xong được đưa qua nó, nó có thể <strong>thay bằng proxy</strong>. Mini container làm đúng điều đó bằng một dòng: sau <code>newInstance</code>, nếu lớp có nhãn <code>@Transactional</code> thì trả <code>TxProxy.wrap(o, interface)</code> thay vì <code>o</code>. Tệp <code>07-ghep-di-tx.java</code> (148 dòng) chép container từ mục 4 (rút gọn, bỏ phát hiện vòng tròn) và giao dịch từ mục 7 (bỏ cờ sai, thêm <code>chay(Runnable)</code> ở mục 9). Phần thay đổi của container:</p>
<pre><code class="language-java">// ---------- container rut gon tu 04: chi tiem qua constructor, them buoc boc proxy ----------
class Container {
    private final List&lt;Class&lt;?&gt;&gt; dangKy = new ArrayList&lt;&gt;();
    private final Map&lt;Class&lt;?&gt;, Object&gt; singletons = new HashMap&lt;&gt;();
    Container(Class&lt;?&gt;... lop) { dangKy.addAll(List.of(lop)); }

    @SuppressWarnings("unchecked") &lt;T&gt; T get(Class&lt;T&gt; kieu) {
        Class&lt;?&gt; k = dangKy.stream().filter(kieu::isAssignableFrom).findFirst().orElseThrow();
        Object co = singletons.get(k);
        if (co == null) { co = tao(k); singletons.put(k, co); }
        return (T) co;
    }
    private Object tao(Class&lt;?&gt; k) {
        try {
            Constructor&lt;?&gt; ct = k.getDeclaredConstructors()[0];
            ct.setAccessible(true);
            Object[] doi = new Object[ct.getParameterCount()];
            for (int i = 0; i &lt; doi.length; i++) doi[i] = get(ct.getParameterTypes()[i]);
            Object o = ct.newInstance(doi);
            return coTransactional(k) &amp;&amp; k.getInterfaces().length &gt; 0 ? TxProxy.wrap(o, k.getInterfaces()[0]) : o;   // &lt;-- buoc 'BeanPostProcessor' cua ta
        } catch (ReflectiveOperationException e) { throw new IllegalStateException(e); }
    }
    private static boolean coTransactional(Class&lt;?&gt; k) {
        if (k.isAnnotationPresent(Transactional.class)) return true;
        for (Method m : k.getDeclaredMethods()) if (m.isAnnotationPresent(Transactional.class)) return true;
        return false;
    }
}</code></pre>
<p>Kết quả hai ca đầu — container trả proxy, và hậu quả của proxy dựa trên interface (ca 2 là lời gọi từ ngoài, qua proxy: <code>BEGIN → INSERT → ROLLBACK</code>, <code>rows = []</code>):</p>
<div class="out">=== 1) container tra PROXY khi lop co @Transactional ===
  bean lay ra: $Proxy4 | la SoImpl? false
  xin theo LOP cai dat -&gt; ClassCastException
=== 2) goi tu ben ngoai: co giao dich ===
    BEGIN
    INSERT an=-1
    ROLLBACK
  loi: diem am
  rows = []</div>
<p>Container trả <code>$Proxy4</code> (con số phụ thuộc số proxy đã tạo trước đó); xin theo <strong>lớp cài đặt</strong> <code>SoImpl</code> thì nổ <code>ClassCastException</code> vì proxy chỉ là <code>So</code>, không phải <code>SoImpl</code>. Trong Spring, nếu bạn tiêm theo lớp mà bean là proxy kiểu JDK thì gặp đúng lỗi này; bài 3.5 đã đo hai chế độ proxy trên Spring thật.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Người gọi (<code>BaoCao</code>…)</span><span class="lz-v">Cầm tham chiếu kiểu interface <code>So</code>. Không biết gì về proxy.</span></div>
<div class="lz-layer"><span class="lz-k">Proxy <code>$ProxyN</code></span><span class="lz-v">Đối tượng <strong>thứ nhất</strong>. Nhận lời gọi, tìm nhãn, BEGIN/COMMIT/ROLLBACK, rồi <code>method.invoke(target, …)</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Đối tượng thật <code>SoImpl</code></span><span class="lz-v">Đối tượng <strong>thứ hai</strong>. <code>this</code> trong mọi hàm của nó trỏ vào <strong>chính nó</strong>, không phải proxy.</span></div>
</div>

<h3>9. Vì sao gọi trong cùng lớp không qua proxy</h3>
<p>Nhìn sơ đồ chồng tầng ở trên: có <strong>hai đối tượng</strong>. Lời gọi từ ngoài đi qua tầng proxy. Nhưng khi hàm của đối tượng thật gọi hàm khác của chính nó, nó chỉ có một thứ để gọi: <code>this</code> — và <code>this</code> là <strong>đối tượng thật</strong>, không phải proxy. Hàm <code>ghiHaiLan</code> của <code>SoImpl</code> không có annotation và gọi <code>this.ghi(...)</code> hai lần. Bytecode (<code>javap -c -p -cp build7 SoImpl</code> sau khi <code>javac -d build7 07-ghep-di-tx.java</code>):</p>
<div class="out">  public void ghiHaiLan(java.lang.String, java.lang.String);
    Code:
       0: getstatic     #33                 // Field java/lang/System.out:Ljava/io/PrintStream;
       3: aload_0
       4: invokevirtual #39                 // Method java/lang/Object.getClass:()Ljava/lang/Class;
       7: invokestatic  #43                 // Method java/lang/reflect/Proxy.isProxyClass:(Ljava/lang/Class;)Z
      10: invokedynamic #49,  0             // InvokeDynamic #1:makeConcatWithConstants:(Z)Ljava/lang/String;
      15: invokevirtual #52                 // Method java/io/PrintStream.println:(Ljava/lang/String;)V
      18: aload_0
      19: aload_1
      20: iconst_5
      21: invokevirtual #57                 // Method ghi:(Ljava/lang/String;I)V
      24: aload_0
      25: aload_2
      26: iconst_m1
      27: invokevirtual #57                 // Method ghi:(Ljava/lang/String;I)V
      30: return</div>
<p>Hai lệnh <code>aload_0</code> + <code>invokevirtual ghi</code> ở offset 18–21 và 24–27: <code>aload_0</code> là <strong><code>this</code></strong>, và <code>invokevirtual</code> gọi hàm trên <strong>lớp động của đối tượng này</strong> (ở đây là <code>SoImpl</code> thật). Trong bytecode <strong>không có chỗ nào</strong> để "chen proxy vào": proxy là một đối tượng khác, ở ngoài, người gọi cầm. Đó là toàn bộ lời giải thích, không liên quan Spring hay giao dịch. Kết quả khi chạy (ca 3 trong <code>07</code>):</p>
<div class="out">=== 3) ghiHaiLan() goi this.ghi() ===
    (this la proxy? false)
    INSERT binh=5   (khong co giao dich -&gt; ghi luon)
    INSERT chi=-1   (khong co giao dich -&gt; ghi luon)
  loi: diem am
  rows = [binh=5, chi=-1]</div>
<p>Dòng <code>this la proxy? false</code> là bằng chứng. Hai <code>INSERT</code> đều <code>khong co giao dich -&gt; ghi luon</code>; lệnh thứ hai ném lỗi nhưng dòng thứ nhất <code>binh=5</code> đã lưu — dữ liệu "nửa vời". Đây là lý do câu hỏi đầu tiên của người có kinh nghiệm luôn là "hàm có <code>@Transactional</code> này được gọi từ <em>ngoài bean</em> hay từ chính bean?".</p>
<p>Ba cách sửa, đều chạy trong tệp <code>07</code>:</p>
<div class="out">=== 4) cach 1: dat @Transactional len ham ngoai ===
    BEGIN
    INSERT dung=5
    INSERT em=-1
    ROLLBACK
  loi: diem am
  rows = []
=== 5) cach 2: tach ham trong sang bean khac (moi loi goi la mot giao dich RIENG) ===
    BEGIN
    INSERT ga=5
    COMMIT
    BEGIN
    INSERT hoa=-1
    ROLLBACK
  loi: diem am
  rows = [ga=5]
=== 6) cach 3: giao dich viet bang ma (template) ===
    BEGIN
    INSERT khoa=5
    INSERT lan=-1
    ROLLBACK
  loi: diem am
  rows = [ga=5]</div>
<ul>
<li><strong>Cách 1 — nhãn lên hàm ngoài (ca 4):</strong> <code>ghiHaiLanCoTx</code> được gọi qua proxy ⇒ mở giao dịch; bên trong <code>this.ghi</code> không qua proxy cũng không sao vì <strong>giao dịch đã mở rồi</strong>. Kết quả: ROLLBACK cả hai dòng, <code>rows = []</code>. Thường đây là điều bạn muốn (cả lô là một đơn vị).</li>
<li><strong>Cách 2 — tách sang bean khác (ca 5):</strong> <code>ghiMot</code> là <em>proxy của bean khác</em> nên mỗi lời gọi qua proxy. <strong>Nhưng lưu ý kết quả:</strong> hai giao dịch <em>riêng</em> (<code>BEGIN…COMMIT</code> rồi <code>BEGIN…ROLLBACK</code>) ⇒ <code>rows = [ga=5]</code>, không phải cả hai hay không gì cả. Tách bean cho bạn "lời gọi qua proxy", <strong>không</strong> cho bạn "nguyên tử" — muốn nguyên tử phải thêm nhãn ở hàm ngoài (kết hợp cách 1 + 2, như lời giải bài 3.5). Cách 2 đúng khi bạn <em>muốn</em> giao dịch riêng, ví dụ ghi nhật ký kiểm toán không bị rollback theo giao dịch chính.</li>
<li><strong>Cách 3 — viết giao dịch bằng mã (ca 6):</strong> <code>TxProxy.chay(() -&gt; …)</code> là bản mini của <code>TransactionTemplate</code> của Spring: không cần proxy nên không có bẫy tự gọi. Kết quả ROLLBACK, <code>rows</code> không đổi.</li>
</ul>
<p>Ca 7 là phiên bản "nguy hiểm âm thầm" — <strong><code>this</code> lọt ra ngoài</strong>:</p>
<div class="out">=== 7) 'this' lot ra ngoai ===
    INSERT tb=-1   (khong co giao dich -&gt; ghi luon)
  loi: diem am
  rows = [ga=5, tb=-1]</div>
<p><code>SoImpl.nhacNho()</code> truyền <code>this</code> cho <code>ThongBao</code>, và <code>ThongBao</code> gọi <code>so.ghi(...)</code> trên <strong>đối tượng thật</strong>: không có giao dịch, lỗi được ghi luôn (<code>tb=-1</code>). Đăng ký listener, callback, đưa <code>this</code> vào lambda chạy ở luồng khác… đều lặp lại cùng bẫy: <strong>bất kỳ chỗ nào bạn đưa <code>this</code> ra, người nhận cầm đối tượng không có proxy</strong>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng "gọi cùng lớp không qua proxy" là lỗi của JDK proxy, đổi sang CGLIB là hết.</strong> Nguyên nhân là <strong>proxy bọc một đối tượng khác</strong> (hai đối tượng) chứ không phải kiểu proxy. Mục 10 chạy thử một proxy kế thừa "thuần" để thấy điều này, và vì sao Spring (dù dùng CGLIB mặc định, bài 3.5 đã đo) vẫn dính đúng bẫy — nó bọc một đối tượng thật bên trong.</p></div>
<div class="callout warn"><p><strong>Câu chuyện kèm:</strong> bài 3.5 đã kể CVE-2025-41248 — nhãn phân quyền nằm trên hàm của lớp cha/interface generic mà cơ chế dò nhãn không tìm thấy, nên hàm chạy cho mọi người. Cùng họ với các bẫy ở mục 3 và 7: <em>nhãn có mặt, nhưng người đọc nhãn không thấy nó</em>. Ta không kể lại vụ việc, chỉ rút bài học chung: kiểm thử bằng cách gọi từng hàm được bảo vệ ở đúng đường người dùng đi, đừng suy ra từ việc "có nhãn".</p></div>

<h3>10. Proxy JDK và proxy kế thừa lớp: bảng so sánh bằng thí nghiệm</h3>
<p>JDK chỉ có <code>java.lang.reflect.Proxy</code> (kiểu interface, đã thấy ở mục 6). Proxy <strong>kế thừa lớp</strong> (dùng bởi CGLIB, ByteBuddy… — thư viện ngoài, không có trong JDK) sinh một <em>lớp con</em> của lớp thật và ghi đè các hàm. Ta không có thư viện ở đây, nhưng viết tay hai lớp con để thấy hai cách tổ chức. <code>08-ke-thua.java</code>:</p>
<pre><code class="language-java">import java.util.*;

class KeThua {
    public static void main(String[] args) {
        System.out.println("=== 1) proxy KIEU KE THUA: doi tuong chinh la lop con ===");
        SoSv a = new SoSvLopCon();
        a.ghiHaiLan();

        System.out.println("=== 2) proxy KIEU BOC (Spring lam kieu nay): lop con giu 1 doi tuong that ===");
        SoSvBoc b = new SoSvBoc(new SoSv());
        b.ghiHaiLan();

        System.out.println("=== 3) ham final / private khong ghi de duoc ===");
        SoSv c = new SoSvLopCon();
        c.ghiFinal();
        c.goiPrivate();
    }
}

class SoSv {
    SoSv() { System.out.println("    [constructor SoSv chay]"); }
    void ghi(String ten)      { System.out.println("    ghi " + ten + " (this la " + this.getClass().getSimpleName() + ")"); }
    void ghiHaiLan()          { this.ghi("a"); this.ghi("b"); }
    final void ghiFinal()     { System.out.println("    ghiFinal chay"); }
    private void rieng()      { System.out.println("    rieng chay"); }
    void goiPrivate()         { rieng(); }
}

// 1) lop con tu la doi tuong -&gt; this.ghi() trong ham cha van roi vao ham da ghi de
class SoSvLopCon extends SoSv {
    @Override void ghi(String ten) { System.out.println("    &gt;&gt; chan truoc " + ten); super.ghi(ten); System.out.println("    &lt;&lt; chan sau"); }
    // KHONG the viet: @Override void ghiFinal()  (loi bien dich: overridden method is final)
}

// 2) lop con boc mot doi tuong that: moi loi goi duoc chuyen sang 'that'
class SoSvBoc extends SoSv {
    private final SoSv that;
    SoSvBoc(SoSv that) { this.that = that; }
    @Override void ghi(String ten) { System.out.println("    &gt;&gt; chan truoc " + ten); that.ghi(ten); System.out.println("    &lt;&lt; chan sau"); }
    @Override void ghiHaiLan()     { System.out.println("    &gt;&gt; chan ghiHaiLan"); that.ghiHaiLan(); }   // that.ghiHaiLan() -&gt; this = 'that'
}</code></pre>
<div class="out">=== 1) proxy KIEU KE THUA: doi tuong chinh la lop con ===
    [constructor SoSv chay]
    &gt;&gt; chan truoc a
    ghi a (this la SoSvLopCon)
    &lt;&lt; chan sau
    &gt;&gt; chan truoc b
    ghi b (this la SoSvLopCon)
    &lt;&lt; chan sau
=== 2) proxy KIEU BOC (Spring lam kieu nay): lop con giu 1 doi tuong that ===
    [constructor SoSv chay]
    [constructor SoSv chay]
    &gt;&gt; chan ghiHaiLan
    ghi a (this la SoSv)
    ghi b (this la SoSv)
=== 3) ham final / private khong ghi de duoc ===
    [constructor SoSv chay]
    ghiFinal chay
    rieng chay</div>
<ul>
<li><strong>Ca 1 — lớp con chính là đối tượng:</strong> <code>this.ghi("a")</code> bên trong <code>ghiHaiLan</code> của lớp cha <strong>bị chặn</strong> (<code>chan truoc a</code>) vì <code>this</code> là <code>SoSvLopCon</code> và <code>ghi</code> đã bị ghi đè. Vậy <em>tự gọi không qua proxy không phải luật của proxy kế thừa</em>.</li>
<li><strong>Ca 2 — lớp con bọc một đối tượng thật:</strong> chặn <code>ghiHaiLan</code> một lần, rồi <code>that.ghiHaiLan()</code> chạy trên <code>that</code> (<code>this la SoSv</code>): hai <code>this.ghi</code> bên trong <strong>không bị chặn</strong>. Bài 3.5 đã đo Spring với CGLIB mặc định vẫn dính bẫy tự gọi — nghĩa là proxy của Spring thuộc kiểu "bọc" này.</li>
<li><strong>Ca 3 — hàm <code>final</code>/<code>private</code>:</strong> không ghi đè được (<code>ghiFinal</code> chạy mà không qua mặt chặn; viết <code>@Override</code> cho hàm <code>final</code> là lỗi biên dịch). Hàm <code>private</code> thì lớp con không thấy.</li>
<li><strong>Constructor chạy:</strong> mỗi <code>new SoSvLopCon()</code> in <code>[constructor SoSv chay]</code> — lớp con bắt buộc gọi constructor của lớp cha. Ở ca 2 chạy <strong>hai lần</strong> (một cho đối tượng bọc, một cho đối tượng thật).</li>
</ul>
<table>
<thead><tr><th></th><th><code>java.lang.reflect.Proxy</code> (JDK)</th><th>Proxy kế thừa lớp (CGLIB, ByteBuddy)</th></tr></thead>
<tbody>
<tr><td>Điều kiện</td><td>Phải có interface</td><td>Lớp không <code>final</code> (cần constructor truy cập được nếu khởi tạo bằng <code>new</code>; Spring tạo proxy mà không chạy constructor của bạn — xem dòng dưới)</td></tr>
<tr><td>Ép sang lớp thật</td><td>Không (<code>ClassCastException</code>, mục 5–8) — vì đã kế thừa <code>Proxy</code></td><td>Được (nó <em>là</em> lớp con)</td></tr>
<tr><td>Hàm <code>final</code>/<code>private</code></td><td>Không có vấn đề: chỉ chắn hàm của interface</td><td>Không chặn được</td></tr>
<tr><td>Ở đâu</td><td>Có sẵn trong JDK (<code>java.base</code>)</td><td>Thư viện ngoài</td></tr>
<tr><td>Tự gọi trong cùng lớp</td><td>Không qua proxy (kiểu bọc, mục 9)</td><td>Phụ thuộc: kiểu "lớp con là đối tượng" thì có, kiểu "bọc" của Spring thì không</td></tr>
</tbody>
</table>
<p>(Điểm "Spring tạo proxy mà không chạy constructor của bạn" là chi tiết cài đặt của Spring, đã nêu ở bài 3.5; bài này chỉ chứng minh điều đơn giản: proxy tự viết bằng <code>extends</code> thì <em>có</em> chạy constructor lớp cha.)</p>

<h3>11. Annotation processor: bắt lỗi và sinh mã lúc biên dịch</h3>
<p>Tất cả từ đầu bài tới giờ xảy ra <strong>lúc chạy</strong>. Có một đường khác: để <code>javac</code> đọc nhãn <strong>ngay lúc biên dịch</strong>. Một <em>annotation processor</em> là một lớp cài <code>javax.annotation.processing.Processor</code> (thường kế thừa <code>AbstractProcessor</code>; nằm trong module <code>java.compiler</code> có sẵn trong JDK). <code>javac</code> chạy nó theo từng "vòng" (<em>round</em>): đưa cho nó các phần tử mang nhãn, nó có thể (a) <strong>in lỗi/cảnh báo</strong> gắn vào đúng dòng mã (<code>Messager</code>), (b) <strong>sinh tệp nguồn mới</strong> (<code>Filer</code>) mà <code>javac</code> biên dịch tiếp. Nó <strong>không sửa</strong> tệp nguồn có sẵn, chỉ thêm tệp mới.</p>
<p>Ví dụ gần với người dùng Express như bạn: nhãn <code>@Route("/hello")</code> trên hàm <code>static</code>, và ta muốn <strong>bảng định tuyến</strong> sinh sẵn lúc biên dịch — không reflection, không quét lớp lúc khởi động. Quy tắc cần bắt lỗi sớm: hàm phải <code>public static String ten(String)</code>, và hai hàm không được trùng đường dẫn. Hai tệp nhỏ:</p>
<pre><code class="language-java">import java.lang.annotation.*;

@Retention(RetentionPolicy.SOURCE)      // SOURCE: chi trinh bien dich (va processor) nhin thay
@Target(ElementType.METHOD)
public @interface Route {
    String value();                     // duong dan, vi du "/hello"
}</code></pre>
<pre><code class="language-java">import javax.annotation.processing.*;
import javax.lang.model.SourceVersion;
import javax.lang.model.element.*;
import javax.tools.Diagnostic;
import java.io.IOException;
import java.io.Writer;
import java.util.*;

@SupportedAnnotationTypes("Route")
public class RouteProcessor extends AbstractProcessor {
    @Override public SourceVersion getSupportedSourceVersion() { return SourceVersion.latestSupported(); }

    @Override public boolean process(Set&lt;? extends TypeElement&gt; annotations, RoundEnvironment round) {
        Map&lt;String, String&gt; bang = new TreeMap&lt;&gt;();          // duong dan -&gt; "Lop.ham"
        boolean loi = false;
        for (Element e : round.getElementsAnnotatedWith(Route.class)) {
            ExecutableElement m = (ExecutableElement) e;
            String path = m.getAnnotation(Route.class).value();
            String lop = ((TypeElement) m.getEnclosingElement()).getQualifiedName().toString();
            Messager msg = processingEnv.getMessager();
            boolean dung = m.getModifiers().containsAll(Set.of(Modifier.PUBLIC, Modifier.STATIC))
                    &amp;&amp; m.getParameters().size() == 1
                    &amp;&amp; m.getParameters().get(0).asType().toString().equals("java.lang.String")
                    &amp;&amp; m.getReturnType().toString().equals("java.lang.String");
            if (!dung) { msg.printMessage(Diagnostic.Kind.ERROR, "@Route phai dan len ham 'public static String ten(String)'", m); loi = true; continue; }
            if (bang.containsKey(path)) { msg.printMessage(Diagnostic.Kind.ERROR, "trung duong dan " + path + " (da dung o " + bang.get(path) + ")", m); loi = true; continue; }
            bang.put(path, lop + "." + m.getSimpleName());
        }
        if (loi || bang.isEmpty()) return false;
        try (Writer w = processingEnv.getFiler().createSourceFile("RouteTable").openWriter()) {   // SINH RA MA NGUON
            w.write("// FILE DO PROCESSOR SINH RA - dung sua tay&#92;n");
            w.write("public final class RouteTable {&#92;n");
            w.write("    public static String dispatch(String path, String body) {&#92;n        switch (path) {&#92;n");
            for (var en : bang.entrySet()) w.write("            case &#92;"" + en.getKey() + "&#92;": return " + en.getValue() + "(body);&#92;n");
            w.write("            default: return &#92;"404 &#92;" + path;&#92;n        }&#92;n    }&#92;n");
            w.write("    public static java.util.List&lt;String&gt; paths() { return java.util.List.of(" + String.join(", ", bang.keySet().stream().map(s -&gt; "&#92;"" + s + "&#92;"").toList()) + "); }&#92;n}&#92;n");
        } catch (IOException ex) { processingEnv.getMessager().printMessage(Diagnostic.Kind.ERROR, ex.toString()); }
        return false;
    }
}</code></pre>
<p>Chú ý <code>@Retention(SOURCE)</code> của <code>@Route</code>: nhãn chỉ để processor đọc, không cần có trong tệp class. Biên dịch processor, rồi thử biên dịch một ứng dụng <strong>sai</strong> (hai hàm trùng đường dẫn, một hàm không <code>static</code>):</p>
<pre><code class="language-java">public class Handlers {
    @Route("/hello") public static String hello(String body) { return "Xin chao " + body; }
    @Route("/hello") public static String chao(String body)  { return "Chao " + body; }      // trung duong dan
    @Route("/diem")  public String diem(String body)         { return "diem"; }              // khong static
}</code></pre>
<pre><code class="language-bash">mkdir -p build-proc build-app gen-src
javac -d build-proc proc/Route.java proc/RouteProcessor.java
javac -proc:full -processor RouteProcessor -processorpath build-proc -cp build-proc <span class="tok-comment">&#92;</span>
      -d build-app -s gen-src ung-dung-loi/Handlers.java</code></pre>
<div class="out">ung-dung-loi/Handlers.java:3: error: trung duong dan /hello (da dung o Handlers.hello)
    @Route("/hello") public static String chao(String body)  { return "Chao " + body; }      // trung duong dan
                                          ^
ung-dung-loi/Handlers.java:4: error: @Route phai dan len ham 'public static String ten(String)'
    @Route("/diem")  public String diem(String body)         { return "diem"; }              // khong static
                                   ^
2 errors</div>
<p><strong>Lỗi biên dịch trỏ đúng dòng và đúng cột</strong> — lỗi cấu hình đường dẫn bị chặn trước khi có tệp class nào ra đời. Giờ ứng dụng đúng:</p>
<pre><code class="language-java">public class Handlers {
    @Route("/hello") public static String hello(String body) { return "Xin chao " + body; }
    @Route("/diem")  public static String diem(String body)  { return "Diem cua " + body + " = 8.5"; }
}</code></pre>
<pre><code class="language-java">public class Main {
    public static void main(String[] args) throws Exception {
        System.out.println("cac duong dan: " + RouteTable.paths());
        System.out.println(RouteTable.dispatch("/hello", "Cuong"));
        System.out.println(RouteTable.dispatch("/diem", "Cuong"));
        System.out.println(RouteTable.dispatch("/khong-co", "x"));
        System.out.println("annotation tren Handlers.hello luc chay: "
                + Handlers.class.getMethod("hello", String.class).getAnnotations().length + " cai");
    }
}</code></pre>
<pre><code class="language-bash">javac -proc:full -processor RouteProcessor -processorpath build-proc -cp build-proc <span class="tok-comment">&#92;</span>
      -d build-app -s gen-src ung-dung/Handlers.java ung-dung/Main.java
cat gen-src/RouteTable.java
java -cp build-app Main</code></pre>
<p>Lệnh <code>javac</code> không in gì (thành công). Tệp do processor sinh ra:</p>
<div class="out">// FILE DO PROCESSOR SINH RA - dung sua tay
public final class RouteTable {
    public static String dispatch(String path, String body) {
        switch (path) {
            case "/diem": return Handlers.diem(body);
            case "/hello": return Handlers.hello(body);
            default: return "404 " + path;
        }
    }
    public static java.util.List&lt;String&gt; paths() { return java.util.List.of("/diem", "/hello"); }
}</div>
<p>Chạy ứng dụng:</p>
<div class="out">cac duong dan: [/diem, /hello]
Xin chao Cuong
Diem cua Cuong = 8.5
404 /khong-co
annotation tren Handlers.hello luc chay: 0 cai</div>
<p>Dòng cuối nhấn mạnh điều quan trọng: <strong>0 annotation lúc chạy</strong> (<code>SOURCE</code> đã bị vứt sau biên dịch) mà bảng định tuyến vẫn có và gọi hàm bằng <code>switch</code> thường — không reflection. Đây là cách các công cụ như MapStruct hay Dagger tránh reflection: <em>sinh mã</em> lúc biên dịch (nói định tính; chúng làm phức tạp hơn nhiều so với bản đồ chơi này).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Processor không chạy, rồi lỗi báo ở chỗ khác: <code>cannot find symbol</code>.</strong> Biên dịch cùng ứng dụng mà <strong>tắt</strong> processor (<code>-proc:none</code>; hoặc trong Maven/Gradle quên khai báo đường processor):</p></div>
<div class="out">ung-dung/Main.java:3: error: cannot find symbol
        System.out.println("cac duong dan: " + RouteTable.paths());
                                               ^
  symbol:   variable RouteTable
  location: class Main
ung-dung/Main.java:4: error: cannot find symbol</div>
<p>Lỗi không nói "processor chưa chạy" mà nói thiếu lớp <code>RouteTable</code> — vì lớp đó do processor sinh. Cùng triệu chứng khi bạn dùng MapStruct/Dagger mà cấu hình processor sai. Mẹo: thấy <code>cannot find symbol</code> trên một lớp mà bạn <em>không tự viết</em> (<code>...Impl</code>, <code>Dagger...</code>, <code>...Table</code>), nghĩ ngay tới processor. Ngoài ra, JDK 21 còn in một ghi chú nếu processor chỉ được <strong>tự tìm thấy trên classpath</strong> (không ghi <code>-processor</code>/<code>-processorpath</code>):</p>
<div class="out">Note: Annotation processing is enabled because one or more processors were found
  on the class path. A future release of javac may disable annotation processing
  unless at least one processor is specified by name (-processor), or a search
  path is specified (--processor-path, --processor-module-path), or annotation
  processing is enabled explicitly (-proc:only, -proc:full).
  Use -Xlint:-options to suppress this message.
  Use -proc:none to disable annotation processing.</div>
<p>Tức là các bản JDK sau này <em>có thể</em> không còn tự chạy processor kiểu này: dự án nên khai báo rõ (<code>-processorpath</code> / <code>annotationProcessorPaths</code>) hoặc <code>-proc:full</code>.</p>

<h3>12. Chọn đường nào: reflection lúc chạy hay processor lúc biên dịch</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Đọc nhãn lúc chạy (reflection + proxy)</th><th>Processor lúc biên dịch</th></tr></thead>
<tbody>
<tr><td>Nhãn cần <code>@Retention</code></td><td><code>RUNTIME</code></td><td><code>SOURCE</code> hoặc <code>CLASS</code> đủ</td></tr>
<tr><td>Lỗi cấu hình bị bắt khi nào</td><td>Lúc chạy (có khi chỉ khi gọi tới hàm đó)</td><td><strong>Lúc biên dịch</strong>, trỏ đúng dòng</td></tr>
<tr><td>Dựng proxy / đổi hành vi hàm có sẵn</td><td><strong>Được</strong> (Proxy, mục 5–8)</td><td>Không: chỉ <em>sinh tệp mới</em></td></tr>
<tr><td>Chi phí khi khởi động</td><td>Phải quét và đọc nhãn bằng reflection</td><td>Không (mã đã sinh sẵn)</td></tr>
<tr><td>Độ phức tạp công cụ</td><td>Thấp: một lớp + reflection</td><td>Cao hơn: thêm bước biên dịch, cấu hình build</td></tr>
<tr><td>Hợp với</td><td>Giao dịch, bảo mật, cache bao quanh hàm (cần đổi hành vi)</td><td>Bản đồ định tuyến, mapper, DI "thuần biên dịch" (cần sinh mã)</td></tr>
</tbody>
</table>
<p>Một ý chung đáng nhớ: ứng dụng biên dịch sẵn thành tệp thực thi (kiểu GraalVM native image) <strong>không thích</strong> reflection và proxy động vì phải biết trước mọi thứ lúc biên dịch — nên các framework mới nghiêng về sinh mã lúc biên dịch. Đây là nhận định định tính; chi tiết cấu hình nằm ngoài bài.</p>

<h3>13. Bên trong JVM/JDK: những gì ta đã thực sự thấy</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nhãn trong tệp class</div><div class="lz-nsub"><code>RuntimeVisibleAnnotations</code> / <code>RuntimeInvisibleAnnotations</code> (<code>javap -v</code>, mục 2). Nhãn <code>SOURCE</code> không có mặt.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Đối tượng annotation = proxy</div><div class="lz-nsub"><code>$Proxy1</code> cài interface của annotation (mục 3, <code>Proxy.isProxyClass</code> trả <code>true</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lớp <code>$Proxy0</code> sinh lúc chạy</div><div class="lz-nsub"><code>extends Proxy</code>; mỗi hàm = <code>h.invoke(this, mN, args)</code>; <code>Error/RuntimeException</code> đi thẳng, còn lại bọc <code>UndeclaredThrowableException</code> (mục 6).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>this</code> trong bytecode</div><div class="lz-nsub"><code>aload_0; invokevirtual</code> — gọi lên đối tượng thật, không qua proxy (mục 9).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Processor trong <code>javac</code></div><div class="lz-nsub">Vòng xử lý, <code>Messager</code> in lỗi trỏ dòng, <code>Filer</code> ghi <code>RouteTable.java</code> (mục 11).</div></div></div>
</div>
<p>Lưu ý trung thực: bài này <strong>không trích mã nguồn</strong> của <code>java.lang.reflect.Proxy</code> hay của phần đọc annotation trong JDK; mọi điều về chúng ở trên đến từ thí nghiệm chạy thật và <code>javap</code> trên JDK 21.0.9, nên bạn tự kiểm lại được trên máy mình.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Review code:</strong> với mỗi <code>@Transactional</code> mới, hỏi ba câu — hàm đó <code>public</code> không (hàm <code>private</code>/<code>static</code> không được proxy chắn), có được gọi từ <em>chính bean</em> không (mục 9), có <code>throw</code> exception checked mà bạn muốn rollback không (<code>rollbackFor</code>, ca C/D).</li>
<li><strong>Kiểm tra khi giao dịch "không chạy":</strong> bật log của bộ quản lý giao dịch (bài 3.5 đã cho tên logger trên Spring Boot) và nhìn có dòng "Creating new transaction" quanh hàm bị nghi hay không. Không có dòng nào ⇒ lời gọi không đi qua proxy. Đây là đúng phép thử "<code>this la proxy? false</code>" của mục 9, ở quy mô thật.</li>
<li><strong>Trong sản phẩm có processor:</strong> đặt rõ đường processor trong cấu hình build (Maven <code>annotationProcessorPaths</code>, Gradle <code>annotationProcessor</code>); khi CI báo <code>cannot find symbol</code> ở lớp bạn không viết, kiểm processor trước tiên (mục 11).</li>
<li><strong>Tự viết annotation riêng trong công ty:</strong> luôn ghi <code>@Retention</code> và <code>@Target</code> tường minh (đừng để mặc định <code>CLASS</code>), kèm một test đọc nhãn bằng reflection để chắc nó "sống" tới lúc chạy.</li>
<li><strong>Chạy trong Docker trên VPS:</strong> lỗi thiếu bean / vòng tròn xuất hiện lúc <em>khởi động</em> (container kiểu mini ở mục 4 cũng vậy) nên đường kiểm sớm nhất là khởi động ứng dụng trong CI; lỗi tra nhãn sai chỗ (mục 7) thì chỉ lộ khi chạy đúng đường mã đó — cần test gọi thật.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<div class="callout ok"><p><strong>Câu 1 (fresher):</strong> "Ba giá trị của <code>@Retention</code> khác nhau thế nào? <code>@Override</code> thuộc loại nào?"<br><strong>Trả lời mẫu:</strong> <code>SOURCE</code> chỉ tồn tại ở mã nguồn (<code>@Override</code> là loại này, <code>javac</code> kiểm xong là bỏ); <code>CLASS</code> có trong tệp <code>.class</code> nhưng reflection không thấy (mặc định khi không ghi); <code>RUNTIME</code> reflection đọc được lúc chạy (<code>@Transactional</code>, <code>@Test</code>).<br><strong>Đào sâu:</strong> "Làm sao chứng minh nhãn <code>CLASS</code> vẫn nằm trong tệp class?" — <code>javap -v</code> thấy <code>RuntimeInvisibleAnnotations</code>; nhãn <code>RUNTIME</code> ở <code>RuntimeVisibleAnnotations</code> (mục 2).<br><strong>Lỗi hay gặp:</strong> trả lời "mặc định là <code>RUNTIME</code>" — sai, mặc định là <code>CLASS</code>.</p></div>
<div class="callout ok"><p><strong>Câu 2 (1–2 năm):</strong> "Đối tượng <code>java.lang.reflect.Proxy</code> tạo ra là gì? Vì sao không ép được sang lớp thật?"<br><strong>Trả lời mẫu:</strong> JDK sinh lúc chạy một lớp <code>final</code> kế thừa <code>java.lang.reflect.Proxy</code> và cài các interface đã cho; mỗi hàm của nó chuyển vào <code>InvocationHandler.invoke(proxy, method, args)</code>. Vì <code>extends Proxy</code> rồi nên không thể là lớp thật; chỉ ép được sang interface.<br><strong>Đào sâu:</strong> "Handler ném <code>IOException</code> mà interface không khai báo thì người gọi nhận gì?" — <code>UndeclaredThrowableException</code> bọc nó; còn <code>RuntimeException</code>/<code>Error</code> đi thẳng (đọc trong bảng ngoại lệ của <code>$Proxy0</code>).<br><strong>Lỗi hay gặp:</strong> quên rằng <code>equals</code>/<code>hashCode</code>/<code>toString</code> cũng vào handler, hoặc trả <code>null</code> cho hàm trả <code>int</code> (NPE).</p></div>
<div class="callout ok"><p><strong>Câu 3 (2–3 năm):</strong> "Tự viết một <code>@Transactional</code> bằng proxy, chỗ nào dễ sai nhất?"<br><strong>Trả lời mẫu:</strong> (1) tra nhãn trên <code>Method</code> của interface thay vì trên lớp cài đặt ⇒ nhãn "biến mất"; (2) quên mở <code>InvocationTargetException</code> nên người gọi nhận sai exception và luật rollback so sánh nhầm loại; (3) không xử lý lời gọi lồng nhau (cần "tham gia giao dịch có sẵn").<br><strong>Đào sâu:</strong> "Hàm trong nuốt exception thì giao dịch ngoài ra sao?" — giao dịch chung bị đánh dấu chỉ còn rollback; Spring ném <code>UnexpectedRollbackException</code> ở ngoài cùng.<br><strong>Lỗi hay gặp:</strong> nghĩ <code>try/catch</code> bên ngoài hàm gọi trong là đủ để "giữ" dữ liệu của hàm ngoài.</p></div>
<div class="callout ok"><p><strong>Câu 4 (3–4 năm):</strong> "Giải thích bằng bytecode vì sao <code>this.ghi()</code> không qua proxy; đổi sang CGLIB có hết không?"<br><strong>Trả lời mẫu:</strong> Trong hàm của đối tượng thật, <code>this.ghi()</code> là <code>aload_0; invokevirtual ghi</code> — gọi lên chính đối tượng thật. Proxy là một đối tượng khác ở ngoài nên không có chỗ chen vào. Đổi kiểu proxy không giúp nếu proxy vẫn <strong>bọc</strong> một đối tượng thật (Spring làm vậy với CGLIB); chỉ proxy kiểu "lớp con chính là đối tượng" hoặc dệt mã lúc biên dịch mới chặn được tự gọi. Cách thực tế: nhãn lên hàm ngoài, tách bean, hoặc <code>TransactionTemplate</code>.<br><strong>Đào sâu:</strong> "Vì sao tách bean chưa đủ để hai lời gọi thành một giao dịch?" — mỗi lời gọi qua proxy mở giao dịch riêng nếu hàm ngoài không có giao dịch (ca 5).<br><strong>Lỗi hay gặp:</strong> nói "do dùng JDK proxy, bật CGLIB là xong"; hoặc quên rằng đưa <code>this</code> cho callback cũng lọt khỏi proxy (ca 7).</p></div>
<div class="callout ok"><p><strong>Câu 5 (3–4 năm):</strong> "Khi nào chọn annotation processor thay vì reflection lúc chạy?"<br><strong>Trả lời mẫu:</strong> Khi cần <strong>sinh mã</strong> hoặc muốn <strong>bắt lỗi cấu hình lúc biên dịch</strong> và bỏ chi phí quét lúc khởi động (bảng định tuyến, mapper). Không chọn khi phải <strong>đổi hành vi hàm có sẵn</strong> — processor chỉ thêm tệp mới, không sửa tệp cũ; khi đó cần proxy lúc chạy.<br><strong>Đào sâu:</strong> "Nhãn dùng cho processor cần <code>@Retention</code> nào?" — <code>SOURCE</code> đủ (như <code>@Route</code> ở mục 11); <code>RUNTIME</code> chỉ cần khi cũng muốn đọc lúc chạy.<br><strong>Lỗi hay gặp:</strong> không giải thích được lỗi <code>cannot find symbol</code> trên lớp do processor sinh khi processor chưa chạy.</p></div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chép <code>01-retention.java</code>, chạy <code>java 01-retention.java</code>. Đổi <code>@QuenGhi</code> thành <code>@Retention(RetentionPolicy.RUNTIME)</code>, chạy lại: dòng <code>QuenGhi doc duoc khong?</code> đổi thế nào? Rồi <code>javac -d build 01-retention.java</code> và <code>javap -v -p -cp build Demo | grep Annotations</code>.</li>
<li>Chép <code>04-mini-di.java</code>. Thêm lớp <code>@Component class D { @Inject D(A a) {} }</code> và gọi <code>new Container(A.class, B.class, D.class).get(D.class)</code> trong <code>main</code>: dự đoán trước rồi đối chiếu thông báo <strong>vòng tròn</strong> (chuỗi in ra có chứa <code>D</code> không? vì sao?).</li>
<li>Chép <code>06-mini-tx.java</code>. Thêm một hàm <code>@Transactional public void nhapHaiLan(String sv)</code> vào <code>DiemServiceImpl</code> (và khai báo trong interface) chỉ gọi <code>this.nhapDiem(sv, 5)</code> rồi <code>this.nhapDiem(sv, -1)</code>; chạy và đối chiếu số dòng trong bảng với ca E. Trả lời: vì sao lần này cả hai bị rollback dù bên trong là <code>this.</code>?</li>
<li>Chạy <code>java 05-proxy-co-ban.java</code>; sửa handler thành <code>case "soTinChi" -&gt; 3;</code> và <code>case "hashCode" -&gt; null;</code>. Chương trình dừng ở đâu với exception gì, vì sao (gợi ý: lệnh <code>checkcast Integer</code> + <code>intValue</code> trong <code>hashCode()</code> ở mục 6)?</li>
<li>Dựng lại hai lệnh <code>javac</code> ở mục 11 (processor, rồi ứng dụng). Sau đó <strong>thêm</strong> vào <code>ung-dung/Handlers.java</code> một hàm thứ ba cũng gắn <code>@Route("/hello")</code> và biên dịch lại: bạn nhận lỗi biên dịch gì, nó trỏ vào hàm nào?</li>
</ol>
<p><strong>Đạt khi:</strong> (1) khi nhãn đã là <code>RUNTIME</code>, dòng <code>QuenGhi doc duoc khong?</code> in <code>true</code>; (2) thông báo vòng tròn bắt đầu bằng <code>vong tron:</code> và chuỗi có chữ <code>D</code>; (3) sau khi chạy hàm mới ở bước 3, bảng <code>rows</code> không có dòng nào của <code>sv</code> đó (cả hai lần ghi cùng bị rollback); (4) bạn nói được dòng gây NPE và giải thích bằng bytecode; (5) <code>javac</code> in <code>error: trung duong dan /hello</code> kèm tên tệp và số dòng.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Annotation (chú thích gắn vào mã)</span><span class="v">Nhãn dán lên lớp/hàm/trường/tham số; tự nó không chạy gì, người đọc nhãn mới hành động.</span></div>
<div class="kv"><span class="k">Retention (thời gian sống của nhãn)</span><span class="v"><code>SOURCE</code> / <code>CLASS</code> / <code>RUNTIME</code>; không ghi ⇒ <code>CLASS</code>.</span></div>
<div class="kv"><span class="k">Meta-annotation (nhãn dán lên nhãn)</span><span class="v"><code>@Retention</code>, <code>@Target</code>, <code>@Inherited</code>, <code>@Repeatable</code>, <code>@Documented</code>.</span></div>
<div class="kv"><span class="k">Dependency Injection (tiêm phụ thuộc)</span><span class="v">Đối tượng được trao thứ nó cần từ bên ngoài thay vì tự <code>new</code>.</span></div>
<div class="kv"><span class="k">Proxy (đối tượng đại diện)</span><span class="v">Đối tượng đứng trước đối tượng thật, nhận lời gọi, làm thêm việc rồi chuyển tiếp.</span></div>
<div class="kv"><span class="k">InvocationHandler (bộ xử lý lời gọi)</span><span class="v">Hàm <code>invoke(proxy, method, args)</code> mà mọi hàm của proxy JDK chuyển vào.</span></div>
<div class="kv"><span class="k">Self-invocation (tự gọi)</span><span class="v">Hàm gọi hàm khác của cùng đối tượng qua <code>this</code>; đi vòng qua proxy.</span></div>
<div class="kv"><span class="k">Annotation processor (bộ xử lý chú thích lúc biên dịch)</span><span class="v">Lớp chạy trong <code>javac</code>, đọc nhãn, báo lỗi hoặc sinh tệp nguồn mới.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Annotation chỉ là nhãn; <code>@Retention</code> quyết định nó sống tới đâu: <code>SOURCE</code> chết sau <code>javac</code>, <code>CLASS</code> nằm trong tệp class nhưng reflection không thấy, <code>RUNTIME</code> đọc được — quên ghi thì là <code>CLASS</code>.</li>
<li>JDK chỉ trả nhãn đặt thẳng trên phần tử (cộng <code>@Inherited</code> với lớp); nhãn trên interface không sang lớp cài đặt, <code>@Repeatable</code> bị gói vào annotation chứa.</li>
<li>DI container thực chất là: tìm ứng viên → đệ quy phụ thuộc → <code>newInstance</code> → tiêm trường → cache singleton; thiếu/nhập nhằng/vòng tròn là ba lỗi phải bắt.</li>
<li><code>$Proxy0</code> <code>extends Proxy</code>, mỗi hàm gọi <code>h.invoke(this, Method của interface, args)</code>; hàm Object, hàm <code>default</code>, <code>null</code> cho kiểu nguyên thuỷ và exception checked đều có luật riêng.</li>
<li>Proxy là <strong>hai đối tượng</strong>; <code>this</code> trong đối tượng thật trỏ vào chính nó (<code>aload_0; invokevirtual</code>) nên tự gọi và "đưa <code>this</code> ra ngoài" đều bỏ qua proxy — sửa bằng nhãn ở hàm ngoài, tách bean, hoặc giao dịch bằng mã.</li>
<li>Processor lúc biên dịch bắt lỗi sớm và sinh mã (không đổi được hành vi hàm có sẵn); reflection + proxy lúc chạy làm được điều ngược lại.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/Proxy.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Javadoc JDK 21 — java.lang.reflect.Proxy</span><span class="lc-sub">Luật chính thức của proxy: tên lớp, interface non-public, hàm của Object, exception không khai báo.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/annotation/package-summary.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Javadoc JDK 21 — gói java.lang.annotation</span><span class="lc-sub">Retention, Target, Inherited, Repeatable và các luật đọc nhãn.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.compiler/javax/annotation/processing/package-summary.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Javadoc JDK 21 — javax.annotation.processing</span><span class="lc-sub">Processor, AbstractProcessor, Messager, Filer và cách javac chạy theo vòng.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.6" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">JLS 21 — §9.6 Annotation Interfaces</span><span class="lc-sub">Đặc tả ngôn ngữ về khai báo annotation, phần tử và vị trí được phép dán.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html#jvms-4.7.16" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">JVMS 21 — §4.7.16 RuntimeVisibleAnnotations</span><span class="lc-sub">Thuộc tính trong tệp class mà bạn vừa thấy bằng javap.</span></span>
</a>

</div>
`,
    },
    {
      title: "4.4 — 🧪 Lab 4: Four chapter-4 tickets + Milestone 4: annotation commands for CTCache|||4.4 — 🧪 Lab 4: Bốn phiếu lỗi chương 4 + Mốc 4: lệnh annotation cho CTCache",
      slug: "jvc-4-4-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 4: phân xử bốn phiếu lỗi nội bộ framework (bridge method, varargs/type token, reflection trên record và module, annotation mất tác dụng và tự gọi proxy, chặn lỗi lúc biên dịch bằng annotation processor), rồi nâng cấp CTCache Mốc 4 với bộ định tuyến lệnh @Lenh + MethodHandle, proxy giám sát và khoá có kiểu.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.4 · 🧪 Lab 4 + 🛠 Project milestone 4</span>
<h2>Four "framework magic" tickets you settle by running the JVM — then declare CTCache commands with annotations, method handles and a monitoring proxy</h2>
<p class="lead">Every bug in this lab comes from the exact machinery that Spring, Jackson and JUnit stand on: type erasure and bridge methods, reflection across records and modules, runtime annotations and JDK dynamic proxies, and compile-time annotation processing. You will not guess from blog posts — for each ticket you predict the output on paper, run a real JDK 21 program, inspect <code>javap</code> bytecode, and then wire all four mechanisms into <strong>Milestone 4 of CTCache</strong>.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/spring-boot/learn?lessonSlug=sb-1-3-generics-lambda">Spring Boot — 1.3 Generics, functional interfaces and lambdas</a>, <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs1-on">PRO192 — CS.1 Generics exercises</a>, and <a href="/courses/spring-boot/learn?lessonSlug=sb-3-5-proxy-aop">Spring Boot — 3.5 Proxy and AOP</a>: basic type erasure, PECS wildcards, and how Spring proxies wrap <code>@Transactional</code>. This lab does not repeat those examples (<code>Erasure</code>, <code>HandProxy</code>, <code>BookingService</code>) — it puts the deeper mechanisms from <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-1-generics-chuyen-sau">4.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-2-reflection-methodhandle">4.2</a> and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-3-annotation-proxy">4.3</a> under real diagnostic tickets and a working CTCache milestone.</p></div>

<h3>🎯 Scenario: EduCore internal toolkit, week two of your internship</h3>
<p>In week two of your internship on the <strong>EduCore</strong> backend platform team (a small internal Java toolkit shared by three student-portal services), your mentor drops four open bug tickets onto your board. None of them touches Spring directly — all four happen inside EduCore's own lightweight mapper, validator, audit proxy and command dispatcher. Like an electrician tracing a silent wall socket before ripping out drywall, your job is to reproduce each ticket locally on JDK 21, prove the root cause from the bytecode or runtime error, and document the fix. Then you apply the exact same tools to upgrade your capstone project <strong>CTCache</strong> so new cache commands are declared with <code>@Lenh</code> instead of a growing <code>switch</code> block.</p>

<h3>✅ Required (Lab part)</h3>
<ol>
<li>Create a clean working folder and open a Markdown log file <code>bien-ban-lab-4.md</code> with a 3-column table for every sub-case: <strong>My prediction</strong> (written <em>before</em> running), <strong>Actual output</strong>, and <strong>Why (bytecode / JDK rule)</strong>. Never edit the prediction column after running.</li>
<li>Run all four ticket programs from <code>chay/jvc-4-4-lab/</code> on JDK 21 (<code>01-phieu1-generics.java</code>, <code>02-phieu2-reflection.java</code> with and without <code>--add-opens</code>, <code>03-phieu3-annotation-proxy.java</code>, and the compile-time processor in <code>04-phieu4-processor/</code>).</li>
<li>Inspect the generated class files with <code>javap -c -p</code> (Ticket 1 bridge method) and <code>javap -v -p</code> (Ticket 3 <code>RuntimeInvisibleAnnotations</code> vs <code>RuntimeVisibleAnnotations</code>) and paste the key lines into your log.</li>
<li>Write a 2–3 sentence fix for each ticket — not just "it failed", but what exact code change or compiler check prevents the bug from reaching production.</li>
</ol>

<h3>🧭 The predict–run–prove loop, and map of the four tickets</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read &amp; predict</span><span class="lz-d">Trace the code on paper and write what you expect to print or throw — especially line numbers and exception types.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Run on JDK 21</span><span class="lz-d">Execute the single-file source or <code>javac -processor</code> and compare every single line against your prediction.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Open the hood</span><span class="lz-d">Run <code>javap -c -p</code> or <code>javap -v</code> and check JDK source / JEP rules to see the exact instruction or flag.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Lock in the fix</span><span class="lz-d">State the production rule (filter bridges, pass type tokens, use canonical constructors, catch mistakes in <code>javac</code>).</span></div>
</div>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Ticket 1 · Generics (Lesson 4.1)</div><div class="lz-nsub">Scanner finds two <code>khop</code> methods; varargs helper leaks <code>Object[]</code>; generic wrapper erases a super type token.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ticket 2 · Reflection &amp; MethodHandle (Lesson 4.2)</div><div class="lz-nsub">Record mapper fails on <code>Field.set</code>; JDK 21 module blocks <code>ArrayList.elementData</code>; exception wrapping differs between <code>Method.invoke</code> and <code>MethodHandle</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ticket 3 · Annotations &amp; JDK Proxy (Lesson 4.3)</div><div class="lz-nsub">Missing <code>@Retention(RUNTIME)</code>; interface annotations vanish on the implementation class; self-invocation bypasses the proxy and casting to the impl fails.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Ticket 4 · Annotation Processor (Lesson 4.3)</div><div class="lz-nsub">Catch bad command signatures and duplicate names at <code>javac</code> compile time instead of crashing at 2 AM in production.</div></div></div>
</div>

<h3>▶️ Ticket 1 — "The method scanner sees two methods, varargs blows up on assignment, and the type token lost <code>String</code>"</h3>
<p>Everyday analogy: imagine a hotel key card reader expecting a generic room key (<code>Object</code>), while one VIP floor installs a specialised brass lock (<code>Integer</code>). The builder quietly adds an adapter sleeve (a <em>bridge method</em>) so the old reader still fits — and anyone counting locks on the door now sees <strong>two</strong> instead of one. Meanwhile, a colleague put <code>@SafeVarargs</code> on a helper that returns the varargs array straight to callers, and another wrapped a Jackson-style super type token inside a generic factory method.</p>
<p><strong>Predict before running <code>01-phieu1-generics.java</code>:</strong> (1a) How many methods does <code>LocSo.class.getDeclaredMethods()</code> return, and which line number appears on top of the stack trace when <code>tho.khop("khong-phai-so")</code> throws? (1b) Does <code>Object[] dangObj = haiPhanTu("alpha", "beta")</code> throw, and does <code>String[] dangStr = haiPhanTu("alpha", "beta")</code> throw? (1c) What exact type does <code>theNhungSai.kieu</code> hold?</p>
<pre><code class="language-java">import java.lang.reflect.*;
import java.util.*;

// Ticket 1: bridge method, generic array leak via varargs, and misplaced super type token
class Phieu1Generics {
    // --- 1a: generic interface and concrete subclass for Integer ---
    interface BoLoc&lt;T&gt; {
        boolean khop(T x);
    }

    static class LocSo implements BoLoc&lt;Integer&gt; {
        @Override
        public boolean khop(Integer x) {
            return x != null &amp;&amp; x &gt; 0;
        }
    }

    // --- 1b: generic varargs with a broken @SafeVarargs promise ---
    @SafeVarargs // WRONG: this method leaks the varargs array to callers!
    static &lt;T&gt; T[] dongGoiSai(T... a) {
        return a;
    }

    static &lt;T&gt; T[] haiPhanTu(T x, T y) {
        return dongGoiSai(x, y); // T is erased to Object here -&gt; allocates Object[]!
    }

    static &lt;T&gt; List&lt;T&gt; haiPhanTuAnToan(T x, T y) {
        return List.of(x, y);
    }

    // --- 1c: super type token ---
    static abstract class TheKieu&lt;T&gt; {
        final Type kieu;
        protected TheKieu() {
            Type cha = getClass().getGenericSuperclass();
            this.kieu = ((ParameterizedType) cha).getActualTypeArguments()[0];
        }
    }

    static &lt;T&gt; TheKieu&lt;List&lt;T&gt;&gt; taoTheSai() {
        return new TheKieu&lt;List&lt;T&gt;&gt;() {};
    }

    public static void main(String[] args) {
        System.out.println("-- 1a. Bridge method &amp; kieu tho --");
        Method[] ds = LocSo.class.getDeclaredMethods();
        Arrays.sort(ds, Comparator.comparing(Method::toString));
        System.out.println("so ham khai bao trong LocSo: " + ds.length);
        for (Method m : ds) {
            System.out.printf("  %s(%s) | bridge=%s | synthetic=%s%n",
                    m.getName(),
                    Arrays.toString(m.getParameterTypes()),
                    m.isBridge(), m.isSynthetic());
        }
        @SuppressWarnings({"rawtypes", "unchecked"})
        BoLoc tho = new LocSo();
        System.out.println("tho.khop(7) = " + tho.khop(7));
        try {
            tho.khop("khong-phai-so");
        } catch (ClassCastException e) {
            StackTraceElement top = e.getStackTrace()[0];
            System.out.println("tho.khop(&#92;"khong-phai-so&#92;") -&gt; " + e.getClass().getSimpleName()
                    + ": " + e.getMessage());
            System.out.println("  khung tren cung: " + top.getClassName() + "." + top.getMethodName()
                    + " (dong " + top.getLineNumber() + ")");
        }

        System.out.println("-- 1b. Varargs generic ro ri mang --");
        Object[] dangObj = haiPhanTu("alpha", "beta");
        System.out.println("gan Object[]: thanh cong, lop that = " + dangObj.getClass().getName()
                + ", gia tri = " + Arrays.toString(dangObj));
        try {
            String[] dangStr = haiPhanTu("alpha", "beta");
            System.out.println(Arrays.toString(dangStr));
        } catch (ClassCastException e) {
            System.out.println("gan String[]: " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }
        List&lt;String&gt; anToan = haiPhanTuAnToan("alpha", "beta");
        System.out.println("ban sua List&lt;String&gt;: " + anToan);

        System.out.println("-- 1c. Super type token dung cho vs nham cho --");
        TheKieu&lt;List&lt;String&gt;&gt; theDung = new TheKieu&lt;List&lt;String&gt;&gt;() {};
        TheKieu&lt;List&lt;String&gt;&gt; theNhungSai = taoTheSai();
        System.out.println("theDung.kieu     = " + theDung.kieu
                + " | phan tu: " + ((ParameterizedType) theDung.kieu).getActualTypeArguments()[0].getClass().getSimpleName());
        System.out.println("theNhungSai.kieu = " + theNhungSai.kieu
                + " | phan tu: " + ((ParameterizedType) theNhungSai.kieu).getActualTypeArguments()[0].getClass().getSimpleName());
    }
}</code></pre>
<pre><code class="language-bash">java 01-phieu1-generics.java
javac -d build 01-phieu1-generics.java
javap -c -p -cp build 'Phieu1Generics$LocSo'</code></pre>
<div class="out">-- 1a. Bridge method &amp; kieu tho --
so ham khai bao trong LocSo: 2
  khop([class java.lang.Integer]) | bridge=false | synthetic=false
  khop([class java.lang.Object]) | bridge=true | synthetic=true
tho.khop(7) = true
tho.khop("khong-phai-so") -&gt; ClassCastException: class java.lang.String cannot be cast to class java.lang.Integer (java.lang.String and java.lang.Integer are in module java.base of loader 'bootstrap')
  khung tren cung: Phieu1Generics$LocSo.khop (dong 11)
-- 1b. Varargs generic ro ri mang --
gan Object[]: thanh cong, lop that = [Ljava.lang.Object;, gia tri = [alpha, beta]
gan String[]: ClassCastException: class [Ljava.lang.Object; cannot be cast to class [Ljava.lang.String; ([Ljava.lang.Object; and [Ljava.lang.String; are in module java.base of loader 'bootstrap')
ban sua List&lt;String&gt;: [alpha, beta]
-- 1c. Super type token dung cho vs nham cho --
theDung.kieu     = java.util.List&lt;java.lang.String&gt; | phan tu: Class
theNhungSai.kieu = java.util.List&lt;T&gt; | phan tu: TypeVariableImpl</div>
<p class="note-ct">Notice line 11 in 1a: line 11 of <code>01-phieu1-generics.java</code> is <code>static class LocSo implements BoLoc&lt;Integer&gt; {</code> — the class header, not any line inside your method body! And in 1b, <code>dongGoiSai</code> had zero warnings because <code>@SafeVarargs</code> silenced the compiler even though it broke the promise by returning <code>a</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "Putting <code>@SafeVarargs</code> makes varargs safe."</strong> <code>@SafeVarargs</code> does not change a single bytecode instruction; it is your signed promise to <code>javac</code> that the method neither writes into the varargs array nor exposes a reference to it. Returning <code>a</code> breaks that promise, so <code>haiPhanTu("alpha", "beta")</code> silently builds an <code>Object[]</code> and crashes at the caller when assigned to <code>String[]</code>. Return a <code>List&lt;T&gt;</code> instead.</p></div>

<h3>▶️ Ticket 2 — "Record mapper cannot mutate a <code>final</code> field, JDK 21 blocks <code>ArrayList</code>, and exceptions arrive wrapped"</h3>
<p>Everyday analogy: a Java <code>record</code> is a laminated ID card — you cannot erase the birth year on the card with a pen (<code>Field.set</code>), even if you hold a magnifying glass (<code>setAccessible(true)</code>); you must print a new card through the official counter (the canonical constructor). Meanwhile, JDK 21's module wall is like a bank vault door: your own code inside the branch can be inspected freely, but reaching into <code>java.base</code>'s private drawer requires an explicit key on the command line (<code>--add-opens</code>).</p>
<p><strong>Predict before running <code>02-phieu2-reflection.java</code>:</strong> (2a) After calling <code>f.setAccessible(true)</code> on <code>CauHinh.cong</code>, does <code>f.set(goc, 9090)</code> succeed or throw? (2b) What happens when touching <code>ArrayList.elementData</code> with default flags vs with <code>--add-opens java.base/java.util=ALL-UNNAMED</code>? (2c) What exception class do you catch from <code>Method.invoke</code> vs from <code>MethodHandle.invokeExact</code> when the target throws <code>IllegalArgumentException</code>?</p>
<pre><code class="language-java">import java.lang.invoke.*;
import java.lang.reflect.*;
import java.util.*;

// Ticket 2: reflection on records, module encapsulation, and Method.invoke vs MethodHandle
class Phieu2Reflection {
    record CauHinh(String host, int cong, boolean ssl) {}

    static class KiemTraMang {
        public static String kiemTraCong(int cong) {
            if (cong &lt; 1 || cong &gt; 65535) {
                throw new IllegalArgumentException("cong ngoai pham vi: " + cong);
            }
            return "OK:" + cong;
        }
    }

    // Build a record from a Map using getRecordComponents() (preserves declaration order)
    static &lt;T extends Record&gt; T anhXaRecord(Class&lt;T&gt; lop, Map&lt;String, Object&gt; nguon) throws Exception {
        RecordComponent[] comps = lop.getRecordComponents();
        Class&lt;?&gt;[] kieu = new Class&lt;?&gt;[comps.length];
        Object[] giaTri = new Object[comps.length];
        for (int i = 0; i &lt; comps.length; i++) {
            kieu[i] = comps[i].getType();
            String ten = comps[i].getName();
            if (!nguon.containsKey(ten)) {
                throw new IllegalArgumentException("thieu truong bat buoc: " + ten);
            }
            giaTri[i] = nguon.get(ten);
        }
        Constructor&lt;T&gt; ctor = lop.getDeclaredConstructor(kieu);
        return ctor.newInstance(giaTri);
    }

    public static void main(String[] args) throws Throwable {
        System.out.println("-- 2a. Ghi truong final cua record vs dung qua canonical constructor --");
        CauHinh goc = new CauHinh("localhost", 8080, false);
        try {
            Field f = CauHinh.class.getDeclaredField("cong");
            f.setAccessible(true);
            f.set(goc, 9090);
            System.out.println("ghi thanh cong: " + goc);
        } catch (IllegalAccessException e) {
            System.out.println("Field.set tren record -&gt; " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }
        Map&lt;String, Object&gt; duLieu = Map.of("ssl", true, "cong", 9090, "host", "127.0.0.1");
        CauHinh moi = anhXaRecord(CauHinh.class, duLieu);
        System.out.println("anhXaRecord(Map) -&gt; " + moi);

        System.out.println("-- 2b. Cham truong private cua ArrayList tren JDK 21 --");
        ArrayList&lt;String&gt; ds = new ArrayList&lt;&gt;();
        ds.add("ctcache");
        try {
            Field mang = ArrayList.class.getDeclaredField("elementData");
            mang.setAccessible(true);
            Object[] arr = (Object[]) mang.get(ds);
            System.out.println("mo duoc elementData: do dai mang nen = " + arr.length + ", arr[0] = " + arr[0]);
        } catch (InaccessibleObjectException e) {
            System.out.println("bi chan boi module -&gt; " + e.getClass().getSimpleName());
            System.out.println("  thong diep: " + e.getMessage());
        }

        System.out.println("-- 2c. Ngoai le qua Method.invoke vs MethodHandle --");
        Method m = KiemTraMang.class.getMethod("kiemTraCong", int.class);
        MethodHandle mh = MethodHandles.lookup().unreflect(m);

        try {
            m.invoke(null, -1);
        } catch (InvocationTargetException e) {
            System.out.println("Method.invoke -&gt; boc trong " + e.getClass().getSimpleName()
                    + " | cause = " + e.getCause().getClass().getSimpleName() + ": " + e.getCause().getMessage());
        }

        try {
            String kq = (String) mh.invokeExact(-1);
            System.out.println(kq);
        } catch (IllegalArgumentException e) {
            System.out.println("MethodHandle.invokeExact -&gt; nem thang " + e.getClass().getSimpleName()
                    + ": " + e.getMessage());
        }

        try {
            mh.invokeWithArguments();
        } catch (WrongMethodTypeException e) {
            System.out.println("MethodHandle thieu doi so -&gt; " + e.getClass().getSimpleName()
                    + ": " + e.getMessage());
        }
    }
}</code></pre>
<pre><code class="language-bash">java 02-phieu2-reflection.java
java --add-opens java.base/java.util=ALL-UNNAMED 02-phieu2-reflection.java</code></pre>
<div class="out">-- 2a. Ghi truong final cua record vs dung qua canonical constructor --
Field.set tren record -&gt; IllegalAccessException: Can not set final int field Phieu2Reflection$CauHinh.cong to java.lang.Integer
anhXaRecord(Map) -&gt; CauHinh[host=127.0.0.1, cong=9090, ssl=true]
-- 2b. Cham truong private cua ArrayList tren JDK 21 --
bi chan boi module -&gt; InaccessibleObjectException
  thong diep: Unable to make field transient java.lang.Object[] java.util.ArrayList.elementData accessible: module java.base does not "opens java.util" to unnamed module @4c402120
-- 2c. Ngoai le qua Method.invoke vs MethodHandle --
Method.invoke -&gt; boc trong InvocationTargetException | cause = IllegalArgumentException: cong ngoai pham vi: -1
MethodHandle.invokeExact -&gt; nem thang IllegalArgumentException: cong ngoai pham vi: -1
MethodHandle thieu doi so -&gt; WrongMethodTypeException: cannot convert MethodHandle(int)String to ()Object</div>
<p>And when you pass <code>--add-opens java.base/java.util=ALL-UNNAMED</code>, part 2b opens cleanly:</p>
<div class="out">-- 2b. Cham truong private cua ArrayList tren JDK 21 --
mo duoc elementData: do dai mang nen = 10, arr[0] = ctcache</div>
<p class="note-ct">Notice why <code>anhXaRecord</code> uses <code>getRecordComponents()</code> instead of <code>getDeclaredFields()</code>: Javadoc does not guarantee declaration order for <code>getDeclaredFields()</code>, whereas <code>getRecordComponents()</code> is guaranteed to match the canonical constructor's parameter order. Also notice in 2b that strong encapsulation (JEP 396/403, JDK 16–17) is why upgrading an old Java 8 project often crashes with <code>InaccessibleObjectException</code> — you will revisit module flags in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">Lesson 7.2</a>. Finally, look closely at 2c: <code>String kq = (String) mh.invokeExact(-1)</code> works <em>only</em> because the call site's exact static signature matches the handle's <code>MethodType</code> <code>(int)String</code> — <code>-1</code> is an <code>int</code> and the cast <code>(String)</code> tells <code>javac</code> the expected return type is <code>String</code>. If you instead write <code>Object r = mh.invokeExact(-1)</code> (or ignore the return value as <code>void</code>), the JVM throws <code>WrongMethodTypeException</code> immediately — the #1 pitfall newcomers hit with <code>MethodHandle</code>.</p>

<h3>▶️ Ticket 3 — "<code>@GhiNhatKy</code> and <code>@KiemTraQuyen</code> silently vanish half the time"</h3>
<p>Everyday analogy: an annotation is a sticky note on a parcel, and a JDK dynamic proxy is the security guard standing at the front gate. Three things go wrong here: (3a) someone wrote the sticky note in invisible ink (forgot <code>@Retention(RUNTIME)</code>), so the guard cannot read it while the building is open; (3b) someone taped the note on the blueprint (<code>interface</code>) and looked for it on the physical brick wall (<code>XuLyImpl</code>); (3c) a room inside the building called the next room via the internal hallway (<code>this.xuLyMot</code>) without ever walking back out through the front gate.</p>
<p><strong>Predict before running <code>03-phieu3-annotation-proxy.java</code>:</strong> (3a) What does <code>isAnnotationPresent(DanhDauMacDinh.class)</code> return? (3b) Even though <code>@KiemTraQuyen</code> has <code>@Inherited</code>, what does <code>XuLyImpl.class.getMethod(...).getAnnotation(KiemTraQuyen.class)</code> return? (3c) When <code>proxy.xuLyLo(List.of("HD02", "HD03"))</code> runs, how many times does <code>[PROXY log=...]</code> print? What happens on <code>(XuLyImpl) proxy</code>?</p>
<pre><code class="language-java">import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;

// Ticket 3: missing @Retention(RUNTIME), interface annotations, and JDK proxy self-invocation
class Phieu3AnnotationProxy {
    // Missing @Retention -&gt; defaults to RetentionPolicy.CLASS!
    @Target(ElementType.METHOD)
    @interface DanhDauMacDinh {}

    @Retention(RetentionPolicy.RUNTIME)
    @Target(ElementType.METHOD)
    @interface GhiNhatKy {
        String nhan() default "mac-dinh";
    }

    @Retention(RetentionPolicy.RUNTIME)
    @Target({ElementType.TYPE, ElementType.METHOD})
    @Inherited // Only inherits class -&gt; subclass at TYPE level, NOT on METHOD or from interfaces!
    @interface KiemTraQuyen {
        String vaiTro();
    }

    interface CongXuLy {
        @GhiNhatKy(nhan = "xu-ly-mot")
        @KiemTraQuyen(vaiTro = "STAFF")
        String xuLyMot(String ma);

        void xuLyLo(List&lt;String&gt; dsMa);
    }

    static class XuLyImpl implements CongXuLy {
        @DanhDauMacDinh
        @Override
        public String xuLyMot(String ma) {
            System.out.println("    [than that] xuLyMot(" + ma + ") | this = " + this.getClass().getSimpleName());
            return "XONG:" + ma;
        }

        @Override
        public void xuLyLo(List&lt;String&gt; dsMa) {
            System.out.println("  [than that] xuLyLo goi this.xuLyMot cho " + dsMa.size() + " muc");
            for (String ma : dsMa) {
                this.xuLyMot(ma); // Self-invocation inside the same object -&gt; skips proxy!
            }
        }
    }

    // Look up annotation on both the implementation method and the interface method
    static &lt;A extends Annotation&gt; A timAnnotation(Method mInterface, Object dich, Class&lt;A&gt; loai) throws NoSuchMethodException {
        Method mDich = dich.getClass().getMethod(mInterface.getName(), mInterface.getParameterTypes());
        A a = mDich.getAnnotation(loai);
        return a != null ? a : mInterface.getAnnotation(loai);
    }

    public static void main(String[] args) throws Exception {
        System.out.println("-- 3a. Quen @Retention(RUNTIME) --");
        Method mImpl = XuLyImpl.class.getMethod("xuLyMot", String.class);
        System.out.println("XuLyImpl.xuLyMot co @DanhDauMacDinh luc chay? "
                + mImpl.isAnnotationPresent(DanhDauMacDinh.class));

        System.out.println("-- 3b. Annotation tren interface khong tu sao sang lop cai dat --");
        Method mIf = CongXuLy.class.getMethod("xuLyMot", String.class);
        System.out.println("doc tren XuLyImpl.xuLyMot  (@GhiNhatKy)    = " + mImpl.getAnnotation(GhiNhatKy.class));
        System.out.println("doc tren XuLyImpl.xuLyMot  (@KiemTraQuyen) = " + mImpl.getAnnotation(KiemTraQuyen.class));
        System.out.println("doc tren CongXuLy.xuLyMot  (@GhiNhatKy)    = " + mIf.getAnnotation(GhiNhatKy.class));
        System.out.println("doc tren CongXuLy.xuLyMot  (@KiemTraQuyen) = " + mIf.getAnnotation(KiemTraQuyen.class));

        System.out.println("-- 3c. Proxy JDK: goi tu ngoai vs tu goi (self-invocation) &amp; ep kieu --");
        XuLyImpl dich = new XuLyImpl();
        CongXuLy proxy = (CongXuLy) Proxy.newProxyInstance(
                CongXuLy.class.getClassLoader(),
                new Class&lt;?&gt;[]{CongXuLy.class},
                (p, m, a) -&gt; {
                    GhiNhatKy log = timAnnotation(m, dich, GhiNhatKy.class);
                    KiemTraQuyen quyen = timAnnotation(m, dich, KiemTraQuyen.class);
                    if (quyen != null) {
                        System.out.println("  [PROXY quyen=" + quyen.vaiTro() + "] " + m.getName());
                    }
                    if (log != null) {
                        System.out.println("  [PROXY log=" + log.nhan() + "] bat dau " + m.getName() + Arrays.toString(a));
                    }
                    try {
                        return m.invoke(dich, a);
                    } catch (InvocationTargetException e) {
                        throw e.getCause();
                    }
                });

        System.out.println("lop cua proxy = " + proxy.getClass().getName()
                + " | instanceof XuLyImpl = " + (proxy instanceof XuLyImpl));
        System.out.println("1) Goi tu ngoai proxy.xuLyMot(&#92;"HD01&#92;"):");
        System.out.println("   ket qua = " + proxy.xuLyMot("HD01"));

        System.out.println("2) Goi tu ngoai proxy.xuLyLo([&#92;"HD02&#92;", &#92;"HD03&#92;"]):");
        proxy.xuLyLo(List.of("HD02", "HD03"));

        System.out.println("3) Thu ep kieu proxy sang lop cai dat (XuLyImpl):");
        try {
            XuLyImpl ep = (XuLyImpl) proxy;
            System.out.println(ep);
        } catch (ClassCastException e) {
            System.out.println("   " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }
}</code></pre>
<pre><code class="language-bash">java 03-phieu3-annotation-proxy.java
javac -d build 03-phieu3-annotation-proxy.java
javap -v -p -cp build 'Phieu3AnnotationProxy$XuLyImpl'
javap -v -p -cp build 'Phieu3AnnotationProxy$CongXuLy'</code></pre>
<div class="out">-- 3a. Quen @Retention(RUNTIME) --
XuLyImpl.xuLyMot co @DanhDauMacDinh luc chay? false
-- 3b. Annotation tren interface khong tu sao sang lop cai dat --
doc tren XuLyImpl.xuLyMot  (@GhiNhatKy)    = null
doc tren XuLyImpl.xuLyMot  (@KiemTraQuyen) = null
doc tren CongXuLy.xuLyMot  (@GhiNhatKy)    = @Phieu3AnnotationProxy.GhiNhatKy(nhan="xu-ly-mot")
doc tren CongXuLy.xuLyMot  (@KiemTraQuyen) = @Phieu3AnnotationProxy.KiemTraQuyen(vaiTro="STAFF")
-- 3c. Proxy JDK: goi tu ngoai vs tu goi (self-invocation) &amp; ep kieu --
lop cua proxy = $Proxy4 | instanceof XuLyImpl = false
1) Goi tu ngoai proxy.xuLyMot("HD01"):
  [PROXY quyen=STAFF] xuLyMot
  [PROXY log=xu-ly-mot] bat dau xuLyMot[HD01]
    [than that] xuLyMot(HD01) | this = XuLyImpl
   ket qua = XONG:HD01
2) Goi tu ngoai proxy.xuLyLo(["HD02", "HD03"]):
  [than that] xuLyLo goi this.xuLyMot cho 2 muc
    [than that] xuLyMot(HD02) | this = XuLyImpl
    [than that] xuLyMot(HD03) | this = XuLyImpl
3) Thu ep kieu proxy sang lop cai dat (XuLyImpl):
   ClassCastException: class $Proxy4 cannot be cast to class Phieu3AnnotationProxy$XuLyImpl ($Proxy4 and Phieu3AnnotationProxy$XuLyImpl are in unnamed module of loader com.sun.tools.javac.launcher.Main$MemoryClassLoader @3c3d9b6b)</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "<code>@Inherited</code> copies method annotations and interface annotations too."</strong> False on both counts. By JLS §9.6.4.3, <code>@Inherited</code> applies <em>only</em> to class-level annotations inherited from a superclass to a subclass — never from an interface, and never on methods. If a security proxy checks only <code>dich.getClass().getMethod(...)</code>, every <code>@KiemTraQuyen</code> placed on an interface silently disappears!</p></div>

<h3>▶️ Ticket 4 — "A broken command signature compiled fine and blew up at 2 AM — block it inside <code>javac</code>"</h3>
<p>What if a developer adds a new cache command with <code>@LenhCache</code>, forgets <code>public</code>, writes <code>void</code> instead of <code>String</code>, accidentally reuses <code>"GET"</code> in lowercase, or declares <code>soDoiSo = 2</code> on a 1-parameter method? If you only check via reflection at startup, the bug waits until the container boots — or until that specific command is invoked in production. An <strong>annotation processor</strong> (<code>AbstractProcessor</code>) turns <code>javac</code> itself into a bouncer at the door: broken code never produces a <code>.class</code> file.</p>
<p><strong>Predict before compiling <code>04-phieu4-processor/</code>:</strong> How many compile errors will <code>KiemTraLenhProcessor</code> report on <code>LenhSai.java</code>, and what exit code will <code>javac</code> return for <code>LenhSai.java</code> vs <code>LenhDung.java</code>?</p>
<pre><code class="language-java">// 04-phieu4-processor/KiemTraLenhProcessor.java
import java.util.*;
import javax.annotation.processing.*;
import javax.lang.model.SourceVersion;
import javax.lang.model.element.*;
import javax.tools.Diagnostic;

@SupportedAnnotationTypes("LenhCache")
@SupportedSourceVersion(SourceVersion.RELEASE_21)
public class KiemTraLenhProcessor extends AbstractProcessor {
    @Override
    public boolean process(Set&lt;? extends TypeElement&gt; annotations, RoundEnvironment roundEnv) {
        Map&lt;String, ExecutableElement&gt; daThay = new HashMap&lt;&gt;();
        Messager msg = processingEnv.getMessager();
        for (Element el : roundEnv.getElementsAnnotatedWith(LenhCache.class)) {
            if (el.getKind() != ElementKind.METHOD) continue;
            ExecutableElement ham = (ExecutableElement) el;
            LenhCache anno = ham.getAnnotation(LenhCache.class);
            String ten = anno.value().trim().toUpperCase(Locale.ROOT);

            if (!ham.getModifiers().contains(Modifier.PUBLIC)) {
                msg.printMessage(Diagnostic.Kind.ERROR,
                        "@LenhCache(" + ten + "): ham phai la public", ham);
            }
            if (!"java.lang.String".equals(ham.getReturnType().toString())) {
                msg.printMessage(Diagnostic.Kind.ERROR,
                        "@LenhCache(" + ten + "): kieu tra ve phai la String, dang la " + ham.getReturnType(), ham);
            }
            if (ham.getParameters().size() != anno.soDoiSo()) {
                msg.printMessage(Diagnostic.Kind.ERROR,
                        "@LenhCache(" + ten + "): khai bao soDoiSo=" + anno.soDoiSo()
                                + " nhung ham co " + ham.getParameters().size() + " tham so", ham);
            }
            ExecutableElement truoc = daThay.putIfAbsent(ten, ham);
            if (truoc != null) {
                msg.printMessage(Diagnostic.Kind.ERROR,
                        "@LenhCache(" + ten + "): trung ten lenh voi " + truoc.getSimpleName() + "()", ham);
            }
        }
        return true;
    }
}</code></pre>
<pre><code class="language-bash">javac -d build-p4 04-phieu4-processor/LenhCache.java 04-phieu4-processor/KiemTraLenhProcessor.java
javac -cp build-p4 -processor KiemTraLenhProcessor -d build-p4 04-phieu4-processor/LenhSai.java
javac -cp build-p4 -processor KiemTraLenhProcessor -d build-p4 04-phieu4-processor/LenhDung.java</code></pre>
<div class="out">== Bien dich LenhSai.java voi KiemTraLenhProcessor ==
chay/jvc-4-4-lab/04-phieu4-processor/LenhSai.java:8: error: @LenhCache(GET): trung ten lenh voi docKhoa()
    public String docKhoaThuHai(String k) {
                  ^
chay/jvc-4-4-lab/04-phieu4-processor/LenhSai.java:13: error: @LenhCache(SET): ham phai la public
    void ghiKhoa(String k, String v) {}
         ^
chay/jvc-4-4-lab/04-phieu4-processor/LenhSai.java:13: error: @LenhCache(SET): kieu tra ve phai la String, dang la void
    void ghiKhoa(String k, String v) {}
         ^
chay/jvc-4-4-lab/04-phieu4-processor/LenhSai.java:16: error: @LenhCache(DEL): khai bao soDoiSo=2 nhung ham co 1 tham so
    public String xoaKhoa(String k) {
                  ^
4 errors
exit code LenhSai = 1
== Bien dich LenhDung.java voi KiemTraLenhProcessor ==
exit code LenhDung = 0</div>
<p>Four distinct rules caught on the exact source lines before a single JVM ever starts — and <code>LenhDung.java</code> compiles cleanly with exit code 0. (Your path prefix in the <code>javac</code> output will match your own working directory.)</p>
<p class="note-ct"><strong>Why two <code>javac</code> steps, and why don't Spring or MapStruct need <code>-processor</code>?</strong> First, <code>javac</code> loads and executes <code>KiemTraLenhProcessor.class</code> as compiled bytecode inside the compiler's own JVM while compiling <code>LenhSai.java</code>, so the processor must be compiled first and placed on <code>-cp build-p4</code> (or <code>-processorpath</code>). Second, <code>@SupportedAnnotationTypes("LenhCache")</code> has no package prefix here only because <code>LenhCache</code> sits in the default (unnamed) package; in real projects you pass the fully qualified name such as <code>"vn.educore.cache.LenhCache"</code>. Third, real libraries like MapStruct or Spring Boot's configuration processor auto-register via Java's <code>ServiceLoader</code> by bundling a file <code>META-INF/services/javax.annotation.processing.Processor</code> (often generated with <code>@AutoService</code>), so <code>javac</code>/Maven/Gradle discovers them automatically; passing <code>-processor KiemTraLenhProcessor</code> is simply the explicit command-line switch for a standalone lab without extra metadata files.</p>

<h3>💡 Hints — open one layer at a time</h3>
<p>Try each ticket first. Read Layer 1 only when stuck, then Layer 2, then Layer 3.</p>
<p><strong>Layer 1 — direction to think.</strong> Ticket 1: ask "<em>what does the JVM see after erasure, and which concrete array type was allocated at the call site?</em>". Ticket 2: ask "<em>does a <code>record</code> allow mutating its fields at all, and who owns package <code>java.util</code>?</em>". Ticket 3: ask "<em>where is the annotation stored in the class file, and what object is <code>this</code> pointing to inside <code>xuLyLo</code>?</em>". Ticket 4: ask "<em>what happens when <code>Messager</code> prints <code>Diagnostic.Kind.ERROR</code> during compilation?</em>".</p>
<p><strong>Layer 2 — inspection tools.</strong> Ticket 1: run <code>javap -c -p -cp build 'Phieu1Generics$LocSo'</code> and look for <code>checkcast</code>; inspect <code>ImmutableCollections.listFromArray</code> in the JDK source as a real example of how a varargs method honours <code>@SafeVarargs</code>. Ticket 2: compare the exception type in 2a (<code>IllegalAccessException</code>) vs 2b (<code>InaccessibleObjectException</code>) vs 2c (<code>InvocationTargetException</code>). Ticket 3: grep for <code>Annotations:</code> in the <code>javap -v</code> output of both <code>XuLyImpl</code> and <code>CongXuLy</code>. Ticket 4: inspect <code>LenhSai.java</code> lines 8, 13 and 16 against the four <code>if</code> checks in <code>KiemTraLenhProcessor</code>.</p>
<p><strong>Layer 3 — close to the answer.</strong> Ticket 1: <code>LocSo</code> implements <code>BoLoc&lt;Integer&gt;</code>, whose erased method is <code>khop(Object)</code>, so <code>javac</code> generates a bridge <code>khop(Object)</code> that casts to <code>Integer</code> and delegates; in 1b, inside <code>haiPhanTu&lt;T&gt;</code>, <code>T</code> is erased to <code>Object</code> so <code>dongGoiSai(x, y)</code> creates <code>new Object[]{x, y}</code>; in 1c, <code>taoTheSai()</code> captures the unresolved type variable <code>T</code> in its class signature. Ticket 2: records have "trusted final" fields so even <code>setAccessible(true)</code> cannot mutate them; <code>java.base</code> exports <code>java.util</code> (public API) but does not <em>open</em> it for deep reflection. Ticket 3: default retention is <code>CLASS</code> → <code>RuntimeInvisibleAnnotations</code>; <code>@Inherited</code> never copies from interfaces or methods; inside <code>xuLyLo</code>, <code>this</code> is <code>XuLyImpl</code>, not <code>$Proxy4</code>. Ticket 4: any <code>Kind.ERROR</code> message causes <code>javac</code> to fail compilation with exit code 1.</p>

<h3>🔍 Inside the JVM/JDK: why the four tickets behave this exact way</h3>
<p><strong>Ticket 1a in bytecode</strong> (<code>01b-javap-bridge.txt</code>, <code>javap -c -p -cp build 'Phieu1Generics$LocSo'</code>). You wrote one <code>khop(Integer)</code>, yet the class file contains two methods — the second one is the synthetic bridge with <code>checkcast java/lang/Integer</code>:</p>
<pre><code class="language-text">  public boolean khop(java.lang.Object);
    Code:
       0: aload_0
       1: aload_1
       2: checkcast     #8                  // class java/lang/Integer
       5: invokevirtual #13                 // Method khop:(Ljava/lang/Integer;)Z
       8: ireturn</code></pre>
<p>Because the bridge has no source lines of its own, its line-number entry points to the class declaration (line 11). That is why a raw-type call throws <code>ClassCastException</code> at a line with zero cast expressions in your code.</p>
<p><strong>Ticket 1b in JDK 21 source</strong> (<code>ImmutableCollections.java</code>, lines 186–195). Note a subtle JDK 21 detail first: our 2-argument fix <code>List.of(x, y)</code> hits the dedicated 2-parameter overload and constructs <code>ImmutableCollections.List12</code> directly without varargs or <code>listFromArray</code>. By contrast, <code>ImmutableCollections.listFromArray(E... input)</code> backs the varargs overload <code>List.of(E...)</code> (used from 11 elements upward or when passing an array) and <code>List.copyOf</code> (for non-immutable collections of 3+ elements). We inspect it here specifically to contrast our broken <code>dongGoiSai</code> with a real JDK <code>@SafeVarargs</code> method that honours its promise: it <em>never</em> writes into <code>input</code> and <em>never</em> exposes <code>input</code> to callers — it copies every element into a fresh internal array <code>tmp</code>:</p>
<pre><code class="language-java">    @SafeVarargs
    static &lt;E&gt; List&lt;E&gt; listFromArray(E... input) {
        // copy and check manually to avoid TOCTOU
        @SuppressWarnings("unchecked")
        E[] tmp = (E[])new Object[input.length]; // implicit nullcheck of input
        for (int i = 0; i &lt; input.length; i++) {
            tmp[i] = Objects.requireNonNull(input[i]);
        }
        return new ListN&lt;&gt;(tmp, false);
    }</code></pre>
<p><strong>Ticket 2 in JDK 21 rules</strong> (note: <code>Field.java</code>, <code>Method.java</code> and <code>Proxy.java</code> are not bundled in our small <code>jdk-src/</code> extract, so we verify behavior from JDK 21 specs and real runs). Records (JEP 395, JDK 16) mark their component fields as trusted final, so <code>Field.set</code> rejects mutation with <code>IllegalAccessException</code> even after <code>setAccessible(true)</code>. For <code>ArrayList.elementData</code>, JEP 396/403 (JDK 16–17) enforced strong encapsulation on JDK internals: <code>java.base</code> <em>exports</em> <code>java.util</code> (public types) without <em>opening</em> it (private members). And since JDK 18 (JEP 416), core reflection invokes methods through <code>MethodHandle</code> under the hood, but <code>Method.invoke</code> still preserves its historic checked-exception contract by wrapping target exceptions inside <code>InvocationTargetException</code>.</p>
<p><strong>Ticket 3a–3b in class file attributes</strong> (<code>03b-javap-anno.txt</code> and <code>03c-javap-interface.txt</code>). <code>javap -v</code> proves <code>@DanhDauMacDinh</code> was <em>not</em> deleted by <code>javac</code> — it was written into <code>RuntimeInvisibleAnnotations</code> on <code>XuLyImpl.xuLyMot</code>, which the JVM skips when loading reflection metadata. Meanwhile, <code>@GhiNhatKy</code> and <code>@KiemTraQuyen</code> live in <code>RuntimeVisibleAnnotations</code> on <code>CongXuLy.xuLyMot</code>, not on <code>XuLyImpl</code>:</p>
<pre><code class="language-text">    // On Phieu3AnnotationProxy$XuLyImpl.xuLyMot:
    RuntimeInvisibleAnnotations:
      0: #71()
        Phieu3AnnotationProxy$DanhDauMacDinh

    // On Phieu3AnnotationProxy$CongXuLy.xuLyMot:
    RuntimeVisibleAnnotations:
      0: #8(#9=s#10)
        Phieu3AnnotationProxy$GhiNhatKy(
          nhan="xu-ly-mot"
        )
      1: #11(#12=s#13)
        Phieu3AnnotationProxy$KiemTraQuyen(
          vaiTro="STAFF"
        )</code></pre>

<h3>📝 Grading rubric — 10 points total</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>Passed when</th></tr></thead><tbody>
<tr><td>Ticket 1: Generics &amp; bridges</td><td>1.5</td><td>prediction written beforehand; explains <code>LocSo</code>'s two methods using <code>javap</code> <code>checkcast</code>; explains why <code>haiPhanTu</code> allocates <code>Object[]</code> and why <code>taoTheSai</code> loses <code>String</code></td></tr>
<tr><td>Ticket 2: Reflection, records &amp; modules</td><td>1.5</td><td>explains why <code>Field.set</code> fails on <code>record</code>; runs 2b with and without <code>--add-opens</code>; distinguishes <code>InvocationTargetException</code> vs direct throw in <code>MethodHandle</code></td></tr>
<tr><td>Ticket 3: Annotations &amp; JDK Proxy</td><td>1.5</td><td>shows <code>RuntimeInvisibleAnnotations</code> vs <code>RuntimeVisibleAnnotations</code> from <code>javap -v</code>; explains why <code>@Inherited</code> did not help; explains self-invocation via <code>this</code> and <code>ClassCastException</code> on <code>(XuLyImpl) proxy</code></td></tr>
<tr><td>Ticket 4: Annotation processor</td><td>1.5</td><td>compiles <code>KiemTraLenhProcessor</code>; shows <code>LenhSai.java</code> failing with 4 errors (exit 1) and <code>LenhDung.java</code> passing (exit 0)</td></tr>
<tr><td>🛠 Milestone 4: CTCache router, proxy &amp; typed keys</td><td>2.5</td><td>commands declared with <code>@Lenh</code> and bound to <code>MethodHandle</code>; bridge/synthetic methods filtered; monitoring proxy wraps storage interface; typed keys work with both <code>Class&lt;T&gt;</code> and <code>TheKieu&lt;T&gt;</code></td></tr>
<tr><td>🛠 Milestone 4: measurement &amp; design doc</td><td>1.0</td><td>runs the 5-way call benchmark (noting JDK version and non-JMH caveat) and writes <code>docs/lenh-annotation.md</code></td></tr>
<tr><td>Log integrity</td><td>0.5</td><td>prediction column untouched after running; every discrepancy explained honestly</td></tr>
</tbody></table>

<h3>🚀 Stretch challenges</h3>
<ul>
<li><strong>Ticket 1:</strong> Add a second generic interface <code>interface ChuyenDoi&lt;A, B&gt; { B doi(A x); }</code> implemented as <code>ChuyenDoi&lt;String, Integer&gt;</code>, compile it, and check <code>javap -c -p</code>: how many bridge methods does <code>javac</code> generate, and how many <code>checkcast</code> instructions are inside?</li>
<li><strong>Ticket 2:</strong> Extend <code>anhXaRecord</code> in <code>02-phieu2-reflection.java</code> so that if a <code>Map</code> supplies <code>"9090"</code> (a <code>String</code>) for an <code>int</code> component, it parses the integer cleanly instead of throwing <code>IllegalArgumentException: argument type mismatch</code>.</li>
<li><strong>Ticket 3:</strong> Fix self-invocation in <code>03-phieu3-annotation-proxy.java</code> without changing the proxy mechanism: extract <code>xuLyLo</code> into a separate coordinator class that holds the <code>CongXuLy</code> proxy, and confirm <code>[PROXY log=xu-ly-mot]</code> prints for both <code>HD02</code> and <code>HD03</code>.</li>
<li><strong>Ticket 4:</strong> Extend <code>KiemTraLenhProcessor</code> so it also rejects any <code>@LenhCache</code> method whose parameter type is neither <code>java.lang.String</code> nor <code>int</code> (using <code>VariableElement.asType().toString()</code>).</li>
<li><strong>Milestone 4:</strong> Integrate <code>KiemTraLenhProcessor</code> directly into your Milestone 4 build so adding a duplicate <code>@Lenh</code> fails <code>javac</code>, and wire your own <code>LruCache</code> from <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-5-lab">Milestone 3</a> underneath <code>KhoLuuTru</code>.</li>
</ul>

<h3>✅ Reference solutions (read only after trying)</h3>
<p><strong>Ticket 1.</strong></p>
<ul>
<li><strong>1a:</strong> <code>LocSo</code> has <strong>2</strong> declared methods: your <code>khop(Integer)</code> and the compiler-generated bridge <code>khop(Object)</code> (<code>bridge=true, synthetic=true</code>). Calling <code>tho.khop("khong-phai-so")</code> enters the bridge, hits <code>checkcast Integer</code>, and throws <code>ClassCastException</code> with top frame <code>LocSo.khop</code> pointing to line 11. <em>Fix:</em> never use raw types, and always skip <code>m.isBridge() || m.isSynthetic()</code> in any reflection scanner.</li>
<li><strong>1b:</strong> Inside <code>haiPhanTu&lt;T&gt;</code>, <code>T</code> is erased to <code>Object</code>, so calling <code>dongGoiSai(x, y)</code> allocates <code>new Object[]{"alpha", "beta"}</code>. Assigning to <code>Object[]</code> works; assigning to <code>String[]</code> hits the compiler-inserted cast <code>(String[])</code> and throws <code>ClassCastException</code>. <em>Fix:</em> remove the dishonest <code>@SafeVarargs</code> and return <code>List&lt;T&gt;</code> (<code>List.of(x, y)</code>).</li>
<li><strong>1c:</strong> <code>new TheKieu&lt;List&lt;String&gt;&gt;() {}</code> creates an anonymous subclass whose class-file <code>Signature</code> literally says <code>TheKieu&lt;List&lt;String&gt;&gt;</code> (element is <code>Class</code> <code>String</code>). Inside <code>taoTheSai()</code>, the anonymous subclass is compiled once with signature <code>TheKieu&lt;List&lt;T&gt;&gt;</code>, so the element is <code>TypeVariableImpl</code> <code>T</code> — concrete type information is gone. <em>Fix:</em> always instantiate the super type token at the call site where the concrete type is known (ideally as a <code>static final</code> constant).</li>
</ul>
<p><strong>Ticket 2.</strong></p>
<ul>
<li><strong>2a:</strong> Record fields are trusted final; <code>Field.set</code> throws <code>IllegalAccessException</code> even after <code>setAccessible(true)</code>. <em>Fix:</em> read <code>getRecordComponents()</code> in declaration order and instantiate a new record via its canonical constructor.</li>
<li><strong>2b:</strong> JDK 21 enforces strong encapsulation on <code>java.base</code>, throwing <code>InaccessibleObjectException</code> unless the JVM is started with <code>--add-opens java.base/java.util=ALL-UNNAMED</code>. <em>Fix:</em> never rely on private JDK fields in production code; only use <code>--add-opens</code> for diagnostics or while migrating legacy libraries.</li>
<li><strong>2c:</strong> <code>Method.invoke</code> wraps target exceptions in <code>InvocationTargetException</code> (call <code>e.getCause()</code> to unwrap); <code>MethodHandle.invokeExact</code> throws the original <code>IllegalArgumentException</code> directly, provided the call-site types match <code>(int)String</code> strictly (e.g. <code>(String) mh.invokeExact(-1)</code> — assigning to <code>Object</code> throws <code>WrongMethodTypeException</code>), and missing arguments in <code>invokeWithArguments</code> also throw <code>WrongMethodTypeException</code>.</li>
</ul>
<p><strong>Ticket 3.</strong></p>
<ul>
<li><strong>3a:</strong> Without <code>@Retention(RetentionPolicy.RUNTIME)</code>, retention defaults to <code>CLASS</code> (<code>RuntimeInvisibleAnnotations</code>), invisible to reflection. <em>Fix:</em> explicitly add <code>@Retention(RetentionPolicy.RUNTIME)</code> on every annotation meant to be read at run time.</li>
<li><strong>3b:</strong> Annotations on interface methods are not copied to implementing methods, and <code>@Inherited</code> has no effect on methods or interfaces. <em>Fix:</em> inspect both the target class method and the interface method (as <code>timAnnotation</code> does).</li>
<li><strong>3c:</strong> Calling <code>this.xuLyMot(ma)</code> inside <code>xuLyLo</code> invokes directly on <code>XuLyImpl</code>, bypassing <code>$Proxy4</code> completely, so neither permission check nor logging runs. Casting <code>(XuLyImpl) proxy</code> throws <code>ClassCastException</code> because JDK dynamic proxies extend <code>java.lang.reflect.Proxy</code> and only implement interfaces. <em>Fix:</em> always program to the interface (<code>CongXuLy</code>), and extract batch orchestration into a separate bean/coordinator that calls through the proxy (see "How teams do this at work" below for Spring's <code>AopContext.currentProxy()</code> and self-injection escape hatches).</li>
</ul>
<p><strong>Ticket 4.</strong> <code>KiemTraLenhProcessor</code> inspects the AST/elements during <code>javac</code> and reports all 4 violations via <code>Messager.printMessage(Diagnostic.Kind.ERROR, ...)</code>, causing <code>javac</code> to fail with exit code 1 before any broken <code>.class</code> file can be packaged. <code>LenhDung.java</code> satisfies every rule and exits with 0.</p>

<h3>🛠 Project milestone 4 — annotation-declared commands, monitoring proxy and typed keys for CTCache</h3>
<p>This milestone applies Chapter 4 to the capstone topic you registered in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-8-bat-dau-tai-day">Lesson 0.8</a>. In <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-6-lab">Milestone 1</a> you measured entry memory; in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-4-lab">Milestone 2</a> you built immutable keys and values; in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-5-lab">Milestone 3</a> you wrote your own hash table and LRU cache. Now you replace the hard-coded <code>switch</code> dispatcher with a <strong>mini framework layer</strong>: declare commands with <code>@Lenh</code>, bind them to <code>MethodHandle</code> once at startup, wrap storage behind a JDK dynamic proxy for metrics, and expose typed keys (<code>Class&lt;T&gt;</code> + <code>TheKieu&lt;T&gt;</code>) for internal Java callers.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Milestone 14 · defence</span><span class="lz-v">defend architecture &amp; measurements, including why reflection stays at boot only</span></div>
<div class="lz-layer"><span class="lz-k">Milestones 5–13</span><span class="lz-v">TCP/NIO + persistence, streams, modules, concurrency, TTL, design patterns, profiling, interview story</span></div>
<div class="lz-layer"><span class="lz-k">Milestone 4 · now</span><span class="lz-v"><code>@Lenh</code> + <code>BoDinhTuyenLenh</code> (<code>MethodHandle</code>), <code>BoGiamSat</code> proxy middleware, <code>CacheCoKieu</code> typed keys, compile-time checks</span></div>
<div class="lz-layer"><span class="lz-k">Milestone 3</span><span class="lz-v"><code>BangBam</code> (chaining hash table) + <code>LruCache</code> (hash + doubly linked list)</span></div>
<div class="lz-layer"><span class="lz-k">Milestones 0–2</span><span class="lz-v">project repo, V0 loop, memory measurement (177 B/entry), immutable <code>Khoa</code>/<code>GiaTri</code></span></div>
</div>

<h4>✅ Required</h4>
<ol>
<li>Declare <code>@Lenh(ten, soDoiSo, moTa)</code> and <code>@DoThoiGian</code> with <code>@Retention(RUNTIME)</code> and <code>@Target(METHOD)</code>.</li>
<li>Build <code>BoDinhTuyenLenh</code>: scan the command handler class <strong>once at startup</strong>, skip <code>isBridge()</code> and <code>isSynthetic()</code>, reject duplicate command names and parameter-count mismatches, convert each method to a bound <code>MethodHandle</code> (<code>lookup.unreflect(m).bindTo(obj)</code>), and auto-generate a <code>HELP</code> command from the annotations.</li>
<li>Support both <code>String</code> and <code>int</code> command arguments (e.g. <code>INCRBY key step</code>), catching bad argument counts and <code>NumberFormatException</code> so a single malformed client line returns <code>ERR ...</code> instead of crashing the server loop.</li>
<li>Put storage behind an interface (<code>KhoLuuTru</code>) and wrap your storage (your Milestone 3 <code>LruCache</code>, or <code>KhoLru</code> in the minimal demo) with a JDK <code>Proxy</code> (<code>BoGiamSat</code>) that counts calls and accumulates nanoseconds on <code>@DoThoiGian</code> methods — without editing a single line of the storage core. Reproduce the self-invocation trap via <code>napLo</code> calling <code>this.put</code>.</li>
<li>Add typed keys (<code>KhoaCoKieu&lt;T&gt;</code> with <code>Class&lt;T&gt;</code> and <code>TheKieu&lt;T&gt;</code> super type token) so internal Java callers can store/read <code>String</code>, <code>Integer</code> and <code>List&lt;String&gt;</code> with explicit mismatch errors.</li>
<li>Run the 5-way invocation benchmark (<code>06-do-chi-phi-lenh.java</code>) on your machine and write <code>docs/lenh-annotation.md</code>.</li>
</ol>

<h4>⭐ Stretch (optional)</h4>
<ul><li>Wire <code>KiemTraLenhProcessor</code> into your compile command so invalid <code>@Lenh</code> declarations fail <code>javac</code> automatically, and add a <code>@ChiDoc</code> (read-only) annotation enforced by a proxy when CTCache is switched into maintenance mode.</li></ul>

<h4>🧭 What this milestone means for each topic</h4>
<table><thead><tr><th>Topic</th><th>What you declare with annotations</th><th>What your JDK proxy wraps</th></tr></thead><tbody>
<tr><td>CTCache (original)</td><td><code>@Lenh</code> for <code>SET</code>, <code>GET</code>, <code>DEL</code>, <code>INCRBY</code>, <code>SIZE</code>, <code>STATS</code></td><td><code>KhoLuuTru</code>: call counter + nanosecond timer on <code>@DoThoiGian</code></td></tr>
<tr><td>Durable job queue</td><td><code>@TacVu("gui-email")</code> mapping job type names to handler methods</td><td><code>BoThucThiViec</code>: retry counter, execution timing and audit log</td></tr>
<tr><td>Rate limiter</td><td><code>@ChinhSach("token-bucket")</code> declaring limiter algorithms &amp; admin commands</td><td><code>BoGioiHan</code>: record allow/deny metrics without touching bucket math</td></tr>
<tr><td>Chat server</td><td><code>@LenhChat("/join")</code>, <code>"/msg"</code>, <code>"/who"</code> with automatic <code>/help</code></td><td><code>DichVuPhong</code>: role check (<code>@ChiQuanTri</code>) and message rate logging</td></tr>
<tr><td>Log analyser</td><td><code>@BoLocLog("5xx")</code> or <code>@TruongLog</code> mapping parsed columns onto a <code>record</code></td><td><code>KhoThongKe</code>: time each aggregation pass and log slow rules</td></tr>
<tr><td>Self-chosen</td><td>whichever commands, routes or plugins you used a giant <code>switch</code> for</td><td>one cross-cutting concern (timing, logging, or permission check) separated from core logic</td></tr>
</tbody></table>

<h4>▶️ Step 1 — <code>@Lenh</code> + <code>BoDinhTuyenLenh</code>: scan once, dispatch via <code>MethodHandle</code></h4>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Startup</span><span class="lz-t">Scan <code>@Lenh</code> once</span><span class="lz-d">Skip bridges/synthetics, check duplicate names &amp; arity, convert each <code>Method</code> to a bound <code>MethodHandle</code>.</span></div>
<div class="lz-step"><span class="lz-k">Hot path</span><span class="lz-t">Split &amp; look up</span><span class="lz-d">Look up command name in <code>TreeMap</code>, parse <code>String</code>/<code>int</code> args safely, invoke handle.</span></div>
<div class="lz-step"><span class="lz-k">Middleware</span><span class="lz-t"><code>BoGiamSat</code> proxy</span><span class="lz-d">Intercepts <code>KhoLuuTru</code> calls, checks <code>@DoThoiGian</code> on interface + impl, unwraps <code>InvocationTargetException</code>.</span></div>
<div class="lz-step"><span class="lz-k">Core</span><span class="lz-t"><code>KhoLru</code> (or M3 <code>LruCache</code>)</span><span class="lz-d">Knows nothing about annotations, metrics or command strings.</span></div>
</div>

<h4>▶️ Step 2 &amp; 3 — Running Milestone 4 end-to-end (commands, proxy trap, typed keys)</h4>
<p class="note-ct">The full working program is in <code>chay/jvc-4-4-lab/05-ctcache-moc4.java</code> (~220 lines, zero external libraries). Below is the router, proxy and typed-key output captured on the authoring machine (JDK 21.0.9, macOS arm64, 10 cores). Notice how cleanly <code>BoDinhTuyenLenh</code> parses arguments and catches bad inputs without letting exceptions escape:</p>
<pre><code class="language-java">// Core of BoDinhTuyenLenh (from 05-ctcache-moc4.java): scan @Lenh once at startup
BoDinhTuyenLenh(Object doiTuongLenh) throws IllegalAccessException {
    MethodHandles.Lookup lookup = MethodHandles.lookup();
    for (Method m : doiTuongLenh.getClass().getDeclaredMethods()) {
        if (m.isBridge() || m.isSynthetic()) continue;
        Lenh anno = m.getAnnotation(Lenh.class);
        if (anno == null) continue;
        if (m.getParameterCount() != anno.soDoiSo()) {
            throw new IllegalStateException("Lenh " + anno.ten()
                    + ": soDoiSo=" + anno.soDoiSo() + " khac so tham so " + m.getParameterCount());
        }
        String ten = anno.ten().toUpperCase(Locale.ROOT);
        if (bang.containsKey(ten)) {
            throw new IllegalStateException("Trung ten lenh: " + ten);
        }
        MethodHandle mh = lookup.unreflect(m).bindTo(doiTuongLenh);
        bang.put(ten, new MucLenh(ten, anno.moTa(), m.getParameterTypes(), mh));
    }
}</code></pre>
<pre><code class="language-bash">java 05-ctcache-moc4.java</code></pre>
<div class="out">-- 1. Chay chuoi lenh khai bao bang @Lenh --
&gt; HELP  =&gt;  DEL(1) | GET(1) | INCRBY(2) | SET(2) | SIZE(0) | STATS(0)
&gt; SET ten Cuong  =&gt;  OK
&gt; GET ten  =&gt;  Cuong
&gt; INCRBY luot 5  =&gt;  5
&gt; INCRBY luot 3  =&gt;  8
&gt; INCRBY ten 1  =&gt;  ERR gia tri dang luu khong phai so nguyen
&gt; INCRBY luot abc  =&gt;  ERR doi so #2 khong phai so nguyen: abc
&gt; GET  =&gt;  ERR GET can 1 doi so, nhan 0
&gt; SIZE  =&gt;  2
&gt; STATS  =&gt;  get=4, put=3
&gt; DEL ten  =&gt;  1
&gt; GET ten  =&gt;  (nil)
-- 2. Bay tu goi tren proxy giam sat (napLo goi this.put) --
napLo(2 cap): kichThuoc=3 | soLanGoi(napLo)=1 | soLanGoi(put) truoc=3, sau=3 (khong tang!)
-- 3. Khoa co kieu (Class&lt;T&gt; va TheKieu&lt;T&gt;) --
doc Class&lt;T&gt;: ten=Cuong, tuoi=21
doc TheKieu&lt;List&lt;String&gt;&gt;: [READ, WRITE]
doc sai TheKieu&lt;List&lt;Integer&gt;&gt; -&gt; Khoa 'user:1:quyen' luu java.util.List&lt;java.lang.String&gt;, khong the doc thanh java.util.List&lt;java.lang.Integer&gt;</div>
<p>Three things to verify in that output. (1) Adding a new command to CTCache now takes <strong>one annotated method</strong> — <code>HELP</code> updates automatically, and malformed commands (<code>INCRBY ten 1</code>, <code>INCRBY luot abc</code>, <code>GET</code>) return crisp error strings. (2) In part 2, calling <code>khoProxy.napLo(...)</code> increased <code>kichThuoc</code> by 2 and incremented <code>soLanGoi(napLo)</code> to 1, yet <code>soLanGoi(put)</code> stayed frozen at 3 — self-invocation strikes inside your own CTCache too! (3) In part 3, <code>TheKieu&lt;T&gt;</code> caught the mismatch between <code>List&lt;String&gt;</code> and <code>List&lt;Integer&gt;</code> immediately on <code>getGeneric</code>, which plain <code>Class&lt;T&gt;</code> cannot express.</p>

<h4>▶️ Step 4 — Measuring 5 call paths: a surprise about <code>MethodHandle</code></h4>
<p>Never recite "<code>MethodHandle</code> is always faster than <code>Method.invoke</code>" without measuring. Run <code>06-do-chi-phi-lenh.java</code> — it warms up and runs 5,000,000 calls across 4 rotating keys for 5 paths: direct call, a <code>static final MethodHandle</code>, a non-final <code>MethodHandle</code> field (like pulling one out of a router <code>Map</code>), <code>static final Method.invoke</code>, and a JDK <code>Proxy</code>. <em>Caveat:</em> this is a hand-written loop, <strong>not</strong> JMH (you will learn proper JMH benchmarking in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">Lesson 12.1</a>); treat it as order-of-magnitude evidence on the authoring machine (JDK 21.0.9, macOS arm64, 10 cores — your machine will differ).</p>
<pre><code class="language-bash">java 06-do-chi-phi-lenh.java</code></pre>
<div class="out">So lan moi luot: 5000000 (don vi: ns/lan, vong lap tu viet - KHONG phai JMH)
luot 1 | truc tiep:  2.89 | MH static final:  2.80 | MH bien thuong:  5.27 | Method.invoke:  3.55 | JDK Proxy:  4.17
luot 2 | truc tiep:  2.84 | MH static final:  2.80 | MH bien thuong:  5.21 | Method.invoke:  3.65 | JDK Proxy:  4.03
luot 3 | truc tiep:  2.89 | MH static final:  2.81 | MH bien thuong:  5.23 | Method.invoke:  3.67 | JDK Proxy:  4.06
kiem chung (tranh xoa ma chet): 0</div>
<p>Look closely at those numbers from this run: <code>MH static final</code> (~2.80 ns) matches a direct call (~2.84–2.89 ns) because JIT C2 treats a <code>static final MethodHandle</code> as a compile-time constant and inlines straight through it. Meanwhile, the non-final <code>MH bien thuong</code> (~5.21–5.27 ns) measured <em>slower</em> than <code>Method.invoke</code> (~3.55–3.67 ns) in this hand-written loop — a plausible hypothesis is that since JDK 18 (JEP 416) <code>Method.invoke</code> delegates to method handles internally and the <code>Method</code> reference in this benchmark lives in a <code>static final</code> field, though without a profiler or JMH we cannot prove that cause, and the ordering can easily flip on another JDK build or CPU. Likewise, in this loop on this machine, <code>JDK Proxy</code> (~4.03–4.17 ns) adds only ~1.2 ns over a direct call because the benchmark uses a minimal one-line pass-through lambda handler that JIT can inline or eliminate allocations for; CTCache's real <code>BoGiamSat</code> handler — which calls <code>getMethod</code>, reads <code>System.nanoTime()</code> twice, and calls <code>merge</code> into two <code>TreeMap</code>s on every call — costs noticeably more, so any real conclusion about proxy overhead must be measured against the real handler using JMH.</p>

<h4>▶️ Step 5 — Comparing with Node.js / TypeScript: JavaScript <code>Proxy</code> has the same <code>this</code> twist</h4>
<p>Coming from Node.js and TypeScript, you have seen decorators (NestJS <code>@Get()</code>, <code>@UseGuards()</code>) and JavaScript's built-in <code>new Proxy(target, handler)</code>. One big difference: TypeScript's type annotations vanish completely after transpiling to JavaScript unless you emit metadata (<code>reflect-metadata</code>), whereas Java keeps declared generic signatures in the class file's <code>Signature</code> attribute and runtime annotations in <code>RuntimeVisibleAnnotations</code>. What about self-invocation in a proxy? JavaScript lets you <em>choose</em> what <code>this</code> binds to via <code>receiver</code> — run <code>07-node-proxy.js</code>:</p>
<pre><code class="language-javascript">// 07-node-proxy.js: JS Proxy lets you choose this = target (like Java) or this = receiver (proxy)
function bocProxy(dungReceiver) {
  const dem = { put: 0, napLo: 0 };
  const proxy = new Proxy(kho, {
    get(target, prop, receiver) {
      const val = dungReceiver ? Reflect.get(target, prop, receiver) : target[prop];
      if (typeof val === "function") {
        return function (...args) {
          if (prop in dem) dem[prop]++;
          return val.apply(dungReceiver ? receiver : target, args);
        };
      }
      return val;
    }
  });
  return { proxy, dem };
}</code></pre>
<pre><code class="language-bash">node 07-node-proxy.js</code></pre>
<div class="out">JS Proxy (this = target, giong Java): { put: 0, napLo: 1 }
JS Proxy (this = receiver / proxy):   { put: 2, napLo: 1 }</div>
<p>In JavaScript, binding <code>this</code> to <code>target</code> reproduces Java's exact self-invocation skip (<code>put: 0</code>), whereas binding <code>this</code> to <code>receiver</code> routes <code>this.put</code> back through the proxy (<code>put: 2</code>). Java cannot dynamically rebind <code>this</code> inside a compiled method — <code>aload_0</code> is fixed to the real object — which is why Java fixes self-invocation by design (splitting beans/classes) rather than runtime trickery.</p>

<h4>📄 Deliverable: <code>docs/lenh-annotation.md</code></h4>
<ul>
<li>Architecture diagram (text or table) of your command flow: client text → <code>BoDinhTuyenLenh</code> → <code>KhoLenhCache</code> → <code>Proxy</code> → <code>KhoLuuTru</code>.</li>
<li>Decision note: why reflection runs <em>only</em> at startup, why you chose JDK <code>Proxy</code> (interface-based) over subclassing, and how you handle self-invocation.</li>
<li>Your benchmark table from <code>06-do-chi-phi-lenh.java</code> (with JDK version, CPU/OS, and the explicit non-JMH disclaimer).</li>
<li>One concrete bug your annotation processor (or startup validator) would have prevented.</li>
</ul>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul>
<li><code>05-ctcache-moc4.java</code> (or your own CTCache repo) registers all commands via <code>@Lenh</code>, prints auto-generated <code>HELP</code>, handles invalid args/numbers with <code>ERR ...</code>, and records proxy metrics in <code>STATS</code>.</li>
<li>Your log shows both the self-invocation miss on <code>napLo</code> and the typed-key mismatch error on <code>TheKieu&lt;List&lt;Integer&gt;&gt;</code>.</li>
<li><code>04-phieu4-processor/</code> fails <code>javac</code> on <code>LenhSai.java</code> (exit 1) and passes on <code>LenhDung.java</code> (exit 0).</li>
</ul></div>
<h4>📤 Submit</h4>
<ul><li>Repository link + commit/tag for Milestone 4 (including <code>docs/lenh-annotation.md</code> and <code>bien-ban-lab-4.md</code>).</li><li>Terminal output of your command session and <code>06-do-chi-phi-lenh.java</code>.</li></ul>

<h3>💼 How teams do this at work</h3>
<ul>
<li><strong>Keep reflection at startup, never on hot request loops.</strong> Scan annotations and build dispatch tables (<code>MethodHandle</code> or pre-resolved <code>Method</code>) once during boot, as Spring, Jackson and CTCache Milestone 4 do. When deploying Java services inside Docker on a small VPS, this also makes startup failures fail fast (crash during container boot, not 3 hours later on a live user request).</li>
<li><strong>Security warning — never let untrusted input pick class or method names.</strong> Reflection turns strings into executable calls. Historically, unsafe Java deserialization chains (gadget chains in Apache Commons Collections, demonstrated by Frohoff and Lawrence in 2015, which led to JEP 290/415 deserialization filters) and <strong>Log4Shell</strong> (CVE-2021-44228, Dec 2021, where JNDI lookup ran on untrusted log text) showed how devastating "user data becomes dynamic invocation" is. In CTCache, a client string only looks up an <strong>allow-listed</strong> key in <code>bang</code> — it never calls <code>Class.forName</code> or <code>getMethod(userInput)</code>.</li>
<li><strong>Code review checklist for Chapter 4:</strong> (1) Does every <code>getDeclaredMethods()</code> scanner filter <code>isBridge() || isSynthetic()</code>? (2) Is every <code>@SuppressWarnings("unchecked")</code> scoped to one variable/method with a justification comment? (3) Does any code require <code>--add-opens</code> on <code>java.base</code>? If yes, document why and track upgrading the library. (4) Does every custom annotation meant for runtime carry <code>@Retention(RUNTIME)</code>?</li>
<li><strong>Handling proxy self-invocation in Spring (e.g. internal <code>@Transactional</code> calls):</strong> Extracting a second bean/class so the caller holds the callee's proxy is the cleanest fix because it keeps business code unaware of proxies and separates responsibilities cleanly. When you cannot refactor immediately, Spring offers two escape hatches: <strong>self-injection</strong> (injecting the bean's own proxy via <code>@Lazy</code> or <code>ObjectProvider</code>) or <strong><code>AopContext.currentProxy()</code></strong> (which requires <code>@EnableAspectJAutoProxy(exposeProxy = true)</code> so Spring binds the active proxy to a <code>ThreadLocal</code>). Both escape hatches only treat the symptom — they leak AOP framework plumbing into domain logic, break plain unit tests instantiated with <code>new</code>, and leave two conflicting cross-cutting boundaries mixed inside one class.</li>
<li><strong>Compile-time processor vs runtime reflection:</strong> Use an annotation processor (like MapStruct or our <code>KiemTraLenhProcessor</code>) when rules are static and you want instant IDE/CI feedback plus zero startup scanning cost (also friendlier to ahead-of-time/native compilation). Use runtime reflection + dynamic proxy when wiring depends on runtime configuration, profiles or plugins.</li>
</ul>

<h3>🎤 The interviewer will ask</h3>
<p>Basic generics/AOP questions are already in <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">Interview prep — 4.5 Java, OOP and Spring Boot</a>, and single-topic deep dives are in Lessons 4.1–4.3. Here are four <strong>cross-cutting debugging questions</strong> interviewers ask at 1–4 years:</p>
<p><strong>Question 1 (fresher / 1 year): "You wrote a small custom annotation <code>@Audit</code> on a method, but <code>method.isAnnotationPresent(Audit.class)</code> always returns <code>false</code>. List the first three things you check."</strong><br>Model answer: (1) Missing <code>@Retention(RetentionPolicy.RUNTIME)</code> (default is <code>CLASS</code>, invisible at run time); (2) the annotation was placed on the <code>interface</code> method while reflection inspected the implementation class method (or vice versa); (3) reflection hit a compiler-generated bridge method or checked the wrong overloaded parameter types.<br><em>Follow-up "why": "How do you prove whether <code>javac</code> dropped the annotation or kept it?"</em> — Run <code>javap -v</code> on the <code>.class</code> file: <code>SOURCE</code> disappears completely, <code>CLASS</code> appears under <code>RuntimeInvisibleAnnotations</code>, and <code>RUNTIME</code> appears under <code>RuntimeVisibleAnnotations</code>.<br><em>Common mistake:</em> assuming <code>@Inherited</code> fixes method or interface annotations.</p>
<p><strong>Question 2 (1–2 years): "Your reflection-based plugin loader works on Java 8, but crashes with <code>InaccessibleObjectException</code> after moving to Java 21, and also fails to deserialize a new <code>record</code> DTO. What happened in both cases?"</strong><br>Model answer: On Java 16–17 (JEP 396/403), JDK modules stopped allowing deep reflection into non-opened packages like <code>java.base/java.util</code> unless explicitly opened with <code>--add-opens</code>; the real fix is removing access to JDK internals. For the <code>record</code>, record fields are trusted final so <code>Field.set</code> fails even after <code>setAccessible(true)</code> — the mapper must read <code>getRecordComponents()</code> and invoke the canonical constructor.<br><em>Follow-up "why": "Why use <code>getRecordComponents()</code> instead of <code>getDeclaredFields()</code>?"</em> — <code>getDeclaredFields()</code> has no guaranteed order, whereas <code>getRecordComponents()</code> guarantees the exact parameter order of the canonical constructor.<br><em>Common mistake:</em> thinking <code>setAccessible(true)</code> overrides every <code>final</code> restriction on modern JDKs.</p>
<p><strong>Question 3 (1–2 years): "In a custom JDK <code>Proxy</code>, calling <code>service.batch()</code> invokes <code>this.saveOne()</code> five times, yet your timing/security proxy only sees <code>batch()</code> — and throwing a domain exception inside <code>saveOne()</code> reaches callers wrapped in <code>UndeclaredThrowableException</code>. Why both?"</strong><br>Model answer: (1) Inside <code>batch()</code>, <code>this</code> is the real target instance, not <code>$Proxy0</code>, so <code>this.saveOne()</code> bypasses <code>InvocationHandler</code>; (2) inside <code>InvocationHandler.invoke</code>, <code>method.invoke(...)</code> wraps target exceptions in <code>InvocationTargetException</code> — if the handler forgets to catch it and rethrow <code>e.getCause()</code>, the proxy sees a checked exception not declared on the interface method and wraps it in <code>UndeclaredThrowableException</code>.<br><em>Follow-up "why": "How do you fix self-invocation for Spring <code>@Transactional</code>, and could you cast a JDK proxy to the implementation class?"</em> — Cleanest fix: extract a separate bean so the call crosses a proxy boundary (self-injection or <code>AopContext.currentProxy()</code> with <code>exposeProxy = true</code> are symptom-only escape hatches). And no, casting <code>$Proxy0</code> to the concrete class throws <code>ClassCastException</code> because JDK proxies extend <code>java.lang.reflect.Proxy</code> and only implement interfaces.<br><em>Common mistake:</em> blaming the annotation instead of tracing <code>this</code> and <code>InvocationTargetException</code>.</p>
<p><strong>Question 4 (3–4 years): "If we replace <code>Method.invoke</code> in our command router with <code>MethodHandle</code> stored in a <code>HashMap</code>, will every call become as fast as a direct call?"</strong><br>Model answer: No. The main condition for JIT C2 to inline a <code>MethodHandle</code> down to direct-call speed is that the handle itself is a JIT constant (<code>static final</code>) with matching call-site types — regular <code>invoke</code> can also be inlined when the handle is constant (<code>invokeExact</code> simply avoids any <code>asType</code> type-adaptation step). When a handle is pulled dynamically from a <code>Map</code> (non-constant) it loses constant folding, and calling <code>invokeWithArguments</code> is the slow path because it allocates an <code>Object[]</code> array and adapts types on every call — meanwhile, since JDK 18 (JEP 416), <code>Method.invoke</code> already delegates to method handles internally. Measure with JMH before optimising, and remember that on a network cache server, a few nanoseconds of dispatch overhead is tiny compared to socket I/O.<br><em>Follow-up "why": "Then why still use <code>MethodHandle</code> or an annotation processor?"</em> — <code>MethodHandle</code> checks access rights once at lookup time and throws original exceptions directly without <code>InvocationTargetException</code>; an annotation processor catches signature/duplicate bugs at compile time and can generate static dispatch code with zero reflection at run time.<br><em>Common mistake:</em> repeating outdated Java 8 blog advice that "reflection is always 100x slower and <code>MethodHandle</code> is always free".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>java chay/jvc-4-4-lab/01-phieu1-generics.java</code>, then edit a local copy to remove <code>@SafeVarargs</code> from <code>dongGoiSai</code> and compile with <code>javac -Xlint:unchecked</code> — read the exact warning the compiler was trying to give you.</li>
<li>Run <code>java chay/jvc-4-4-lab/02-phieu2-reflection.java</code> first without flags and then with <code>--add-opens java.base/java.util=ALL-UNNAMED</code>; confirm part 2b flips from <code>InaccessibleObjectException</code> to printing <code>do dai mang nen = 10</code>.</li>
<li>Copy <code>chay/jvc-4-4-lab/05-ctcache-moc4.java</code> and add one new command <code>@Lenh(ten = "EXISTS", soDoiSo = 1, moTa = "EXISTS &lt;khoa&gt; : 1 neu ton tai, 0 neu khong")</code> to <code>KhoLenhCache</code>. Run it and verify <code>HELP</code> automatically lists <code>EXISTS(1)</code> and executing <code>EXISTS ten</code> returns <code>1</code> or <code>0</code>.</li>
<li>In <code>chay/jvc-4-4-lab/04-phieu4-processor/LenhDung.java</code>, copy the <code>docKhoa</code> method and change its annotation to <code>@LenhCache(value = "get", soDoiSo = 1)</code>, then re-run <code>javac -cp build-p4 -processor KiemTraLenhProcessor</code> to watch the compiler catch the case-insensitive duplicate.</li>
</ol><p><strong>Done when:</strong> (1) <code>javac -Xlint:unchecked</code> prints the heap-pollution warning on <code>dongGoiSai</code>; (2) <code>02-phieu2-reflection.java</code> with <code>--add-opens</code> prints <code>do dai mang nen = 10</code>; (3) your modified <code>05-ctcache-moc4.java</code> shows <code>EXISTS(1)</code> inside <code>HELP</code> and returns <code>1</code> after <code>SET</code>; (4) <code>KiemTraLenhProcessor</code> fails compilation on your duplicate <code>get</code> command.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Bridge method</span><span class="v">A synthetic method generated by <code>javac</code> (<code>ACC_BRIDGE</code>) with a <code>checkcast</code> so a concrete generic override still matches the erased superclass/interface signature.</span></div>
<div class="kv"><span class="k">Heap pollution</span><span class="v">A variable of a parameterized type referring to an object of another type, typically caused by raw types or broken <code>@SafeVarargs</code>.</span></div>
<div class="kv"><span class="k">Super type token</span><span class="v">An anonymous subclass (<code>new TheKieu&lt;List&lt;String&gt;&gt;() {}</code>) that preserves a concrete parameterized type in its class file's <code>Signature</code> attribute.</span></div>
<div class="kv"><span class="k">Strong encapsulation</span><span class="v">Module-system enforcement (JEP 396/403) that blocks deep reflection into non-opened JDK packages unless granted via <code>--add-opens</code>.</span></div>
<div class="kv"><span class="k">RetentionPolicy</span><span class="v">How long an annotation survives: <code>SOURCE</code> (dropped), <code>CLASS</code> (in class file, hidden from reflection — the default), or <code>RUNTIME</code> (readable via reflection).</span></div>
<div class="kv"><span class="k">Self-invocation</span><span class="v">Calling <code>this.otherMethod()</code> inside the target object, which bypasses any JDK or subclass proxy sitting in front of it.</span></div>
<div class="kv"><span class="k">Annotation processor</span><span class="v">A plug-in (<code>AbstractProcessor</code>) run by <code>javac</code> at compile time to validate annotations or generate source files before bytecode is packaged.</span></div>
<div class="kv"><span class="k">MethodHandle</span><span class="v">A typed, directly executable reference to a method whose access rights are checked at lookup time and which can be inlined when stored in a <code>static final</code> field.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Reflection scanners must skip <code>isBridge() || isSynthetic()</code>, and super type tokens must be created where the concrete type is known — never inside a generic wrapper over an unresolved <code>T</code>.</li>
<li><code>record</code> fields are trusted final (construct via <code>getRecordComponents()</code> + canonical constructor), and JDK 21 modules block deep reflection into <code>java.base</code> unless explicitly opened.</li>
<li>Runtime annotations require <code>@Retention(RUNTIME)</code>, do not automatically inherit from interfaces or methods, and proxies are bypassed whenever a target calls <code>this.method()</code> internally.</li>
<li>An <code>AbstractProcessor</code> catches duplicate command names and invalid method signatures inside <code>javac</code> — zero runtime cost and zero 2 AM surprises.</li>
<li>CTCache Milestone 4 replaces a hard-coded <code>switch</code> with <code>@Lenh</code> + startup-bound <code>MethodHandle</code>, wraps storage in a metrics <code>Proxy</code>, and adds typed keys via <code>Class&lt;T&gt;</code> and <code>TheKieu&lt;T&gt;</code>.</li>
<li>Next step: take the 8-question <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-5-quiz">Chapter 4 quiz (4.5)</a>, then move to <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-1-exception-chuyen-sau">Chapter 5 — Exceptions, I/O and NIO</a> to give CTCache a real TCP server.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.6" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JLS 21 — §9.6 Annotation Interfaces</span><span class="lc-sub">Official rules on @Retention defaults, @Target, and why @Inherited applies only to classes.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/Proxy.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Java 21 Javadoc — java.lang.reflect.Proxy</span><span class="lc-sub">Exact contract of Proxy.newProxyInstance, InvocationHandler, and UndeclaredThrowableException.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.compiler/javax/annotation/processing/package-summary.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Java 21 Javadoc — javax.annotation.processing</span><span class="lc-sub">Reference for AbstractProcessor, RoundEnvironment and Messager used in Ticket 4.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/416" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">JEP 416 — Reimplement Core Reflection with Method Handles</span><span class="lc-sub">Why Method.invoke in JDK 18+ sits on top of method handles and how that affects dispatch cost.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/403" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">JEP 403 — Strongly Encapsulate JDK Internals</span><span class="lc-sub">Explains why touching ArrayList.elementData throws InaccessibleObjectException without --add-opens.</span></span>
</a>

</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.4 · 🧪 Lab 4 + 🛠 Mốc dự án 4</span>
<h2>Bốn phiếu lỗi "phép màu framework" mà chỉ cần chạy JVM là phân xử xong — rồi bạn khai báo lệnh CTCache bằng annotation, method handle và proxy giám sát</h2>
<p class="lead">Mọi lỗi trong bài lab này đều đến từ đúng bộ máy mà Spring, Jackson và JUnit dựa vào: phép xoá kiểu và bridge method (phương thức cầu nối), reflection (phản chiếu) trên <code>record</code> và module, annotation (chú thích) lúc chạy cùng proxy động của JDK, và annotation processor (bộ xử lý chú thích) lúc biên dịch. Bạn không đoán mò theo blog — với mỗi phiếu bạn đoán kết quả trên giấy trước, chạy chương trình thật trên JDK 21, mở <code>javap</code> đọc bytecode, rồi lắp cả bốn cơ chế vào <strong>Mốc dự án 4 của CTCache</strong>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/spring-boot/learn?lessonSlug=sb-1-3-generics-lambda">Spring Boot — 1.3 Generics, interface hàm và lambda</a>, <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs1-on">PRO192 — CS.1 Bài tập generics</a>, và <a href="/courses/spring-boot/learn?lessonSlug=sb-3-5-proxy-aop">Spring Boot — 3.5 Proxy và AOP</a>: phép xoá kiểu cơ bản, wildcard PECS và cách Spring bọc <code>@Transactional</code> bằng proxy. Bài lab này không lặp lại các ví dụ cũ (<code>Erasure</code>, <code>HandProxy</code>, <code>BookingService</code>) — ta đưa thẳng các cơ chế chuyên sâu của <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-1-generics-chuyen-sau">4.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-2-reflection-methodhandle">4.2</a> và <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-3-annotation-proxy">4.3</a> vào bốn phiếu sự cố thật và một mốc CTCache chạy được.</p></div>

<h3>🎯 Bối cảnh: đội công cụ nội bộ EduCore, tuần thứ hai đi thực tập</h3>
<p>Tuần thứ hai kỳ thực tập OJT tại đội nền tảng nội bộ <strong>EduCore</strong> (một bộ công cụ Java gọn nhẹ dùng chung cho ba dịch vụ cổng sinh viên), anh mentor giao lên bảng của bạn bốn phiếu lỗi đang mở. Không phiếu nào đụng trực tiếp vào Spring — cả bốn đều nằm trong chính bộ ánh xạ <code>record</code>, trình kiểm tra dữ liệu, proxy ghi nhật ký và bộ định tuyến lệnh do đội tự viết. Giống người thợ điện đo mạch ở ổ cắm trước khi đục tường, việc của bạn là tái hiện từng phiếu trên JDK 21, chỉ ra nguyên nhân gốc từ bytecode hoặc thông báo lỗi lúc chạy, rồi chốt cách sửa. Xong bốn phiếu, bạn áp nguyên bộ công cụ đó để nâng cấp dự án xuyên suốt <strong>CTCache</strong>: khai báo lệnh mới bằng <code>@Lenh</code> thay cho khối <code>switch</code> dài dằng dặc.</p>

<h3>✅ Yêu cầu bắt buộc (phần Lab)</h3>
<ol>
<li>Tạo một thư mục làm việc sạch và mở tệp biên bản <code>bien-ban-lab-4.md</code> có bảng 3 cột cho từng mục con: <strong>Tôi đoán</strong> (ghi <em>trước</em> khi chạy), <strong>Output thật</strong>, và <strong>Vì sao (bytecode / luật JDK)</strong>. Không sửa lại cột "Tôi đoán" sau khi đã chạy.</li>
<li>Chạy đủ bốn phiếu từ <code>chay/jvc-4-4-lab/</code> trên JDK 21 (<code>01-phieu1-generics.java</code>, <code>02-phieu2-reflection.java</code> cả khi không có lẫn có <code>--add-opens</code>, <code>03-phieu3-annotation-proxy.java</code>, và bộ xử lý lúc biên dịch trong <code>04-phieu4-processor/</code>).</li>
<li>Mở tệp <code>.class</code> bằng <code>javap -c -p</code> (bridge method ở Phiếu 1) và <code>javap -v -p</code> (<code>RuntimeInvisibleAnnotations</code> so với <code>RuntimeVisibleAnnotations</code> ở Phiếu 3), dán những dòng then chốt vào biên bản.</li>
<li>Viết cách sửa 2–3 câu cho mỗi phiếu — không chỉ ghi "nó báo lỗi", mà nêu rõ dòng mã hoặc kiểm tra lúc biên dịch giúp lỗi không bao giờ lọt lên production.</li>
</ol>

<h3>🧭 Quy trình đoán–chạy–chứng minh, và bản đồ bốn phiếu</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc &amp; đoán trước</span><span class="lz-d">Lần theo mã trên giấy rồi ghi dự đoán — đặc biệt là số dòng stack trace và loại ngoại lệ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chạy trên JDK 21</span><span class="lz-d">Chạy tệp nguồn đơn hoặc <code>javac -processor</code> rồi đối chiếu từng dòng với dự đoán.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Mở nắp ca-pô</span><span class="lz-d">Dùng <code>javap -c -p</code> hoặc <code>javap -v</code> và đối chiếu mã nguồn JDK / JEP để thấy đúng lệnh hoặc cờ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chốt quy tắc sửa</span><span class="lz-d">Ghi quy tắc mang đi làm (lọc bridge, truyền thẻ kiểu, dùng canonical constructor, chặn lỗi ngay lúc <code>javac</code>).</span></div>
</div>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Phiếu 1 · Generics (Bài 4.1)</div><div class="lz-nsub">Trình quét tìm thấy hai hàm <code>khop</code>; hàm varargs làm rò <code>Object[]</code>; hàm bọc generic làm mất <code>String</code> trong siêu thẻ kiểu.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Phiếu 2 · Reflection &amp; MethodHandle (Bài 4.2)</div><div class="lz-nsub">Bộ ánh xạ <code>record</code> nổ ở <code>Field.set</code>; module JDK 21 chặn <code>ArrayList.elementData</code>; cách bọc ngoại lệ khác nhau giữa <code>Method.invoke</code> và <code>MethodHandle</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Phiếu 3 · Annotation &amp; Proxy JDK (Bài 4.3)</div><div class="lz-nsub">Quên <code>@Retention(RUNTIME)</code>; annotation trên <code>interface</code> biến mất ở lớp cài đặt; tự gọi qua <code>this</code> đi vòng qua proxy và ép kiểu về lớp cài đặt nổ.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Phiếu 4 · Annotation Processor (Bài 4.3)</div><div class="lz-nsub">Chặn chữ ký lệnh sai và tên lệnh trùng ngay lúc <code>javac</code> biên dịch thay vì để sập lúc 2 giờ sáng trên production.</div></div></div>
</div>

<h3>▶️ Phiếu 1 — "Trình quét đếm ra hai hàm, varargs nổ khi gán mảng, và siêu thẻ kiểu mất <code>String</code>"</h3>
<p>Liên tưởng đời thường: ổ khoá thẻ từ của khách sạn được thiết kế nhận chìa chung (<code>Object</code>), nhưng một phòng VIP lại lắp ổ khoá riêng (<code>Integer</code>). Thợ xây lặng lẽ gắn thêm một đầu chuyển (<em>bridge method</em> — phương thức cầu nối) để thẻ cũ vẫn đút vừa — thế là ai đi đếm số ổ khoá trên cửa bỗng thấy <strong>hai</strong> thay vì một. Cùng lúc đó, một đồng nghiệp dán <code>@SafeVarargs</code> lên hàm tiện ích rồi trả thẳng mảng varargs ra ngoài, còn một người khác lại bọc siêu thẻ kiểu (super type token — mẹo giữ kiểu generic bằng lớp con ẩn danh kiểu <code>TypeReference</code> của Jackson) vào trong một hàm generic.</p>
<p><strong>Đoán trước khi chạy <code>01-phieu1-generics.java</code>:</strong> (1a) <code>LocSo.class.getDeclaredMethods()</code> trả về mấy hàm, và khung trên cùng của stack trace khi <code>tho.khop("khong-phai-so")</code> nổ sẽ chỉ vào dòng nào? (1b) Dòng <code>Object[] dangObj = haiPhanTu("alpha", "beta")</code> có nổ không, và dòng <code>String[] dangStr = haiPhanTu("alpha", "beta")</code> có nổ không? (1c) <code>theNhungSai.kieu</code> chứa chính xác kiểu gì?</p>
<pre><code class="language-java">import java.lang.reflect.*;
import java.util.*;

// Phieu 1: bridge method, ro ri mang generic qua varargs, va super type token dat nham cho
class Phieu1Generics {
    // --- 1a: interface generic va lop con cu the hoa K = Integer ---
    interface BoLoc&lt;T&gt; {
        boolean khop(T x);
    }

    static class LocSo implements BoLoc&lt;Integer&gt; {
        @Override
        public boolean khop(Integer x) {
            return x != null &amp;&amp; x &gt; 0;
        }
    }

    // --- 1b: varargs generic va @SafeVarargs hua doi ---
    @SafeVarargs // SAI: ham nay lam ro ri mang a ra ngoai!
    static &lt;T&gt; T[] dongGoiSai(T... a) {
        return a;
    }

    static &lt;T&gt; T[] haiPhanTu(T x, T y) {
        return dongGoiSai(x, y); // o day T bi xoa thanh Object -&gt; tao Object[]!
    }

    static &lt;T&gt; List&lt;T&gt; haiPhanTuAnToan(T x, T y) {
        return List.of(x, y);
    }

    // --- 1c: super type token ---
    static abstract class TheKieu&lt;T&gt; {
        final Type kieu;
        protected TheKieu() {
            Type cha = getClass().getGenericSuperclass();
            this.kieu = ((ParameterizedType) cha).getActualTypeArguments()[0];
        }
    }

    static &lt;T&gt; TheKieu&lt;List&lt;T&gt;&gt; taoTheSai() {
        return new TheKieu&lt;List&lt;T&gt;&gt;() {};
    }

    public static void main(String[] args) {
        System.out.println("-- 1a. Bridge method &amp; kieu tho --");
        Method[] ds = LocSo.class.getDeclaredMethods();
        Arrays.sort(ds, Comparator.comparing(Method::toString));
        System.out.println("so ham khai bao trong LocSo: " + ds.length);
        for (Method m : ds) {
            System.out.printf("  %s(%s) | bridge=%s | synthetic=%s%n",
                    m.getName(),
                    Arrays.toString(m.getParameterTypes()),
                    m.isBridge(), m.isSynthetic());
        }
        @SuppressWarnings({"rawtypes", "unchecked"})
        BoLoc tho = new LocSo();
        System.out.println("tho.khop(7) = " + tho.khop(7));
        try {
            tho.khop("khong-phai-so");
        } catch (ClassCastException e) {
            StackTraceElement top = e.getStackTrace()[0];
            System.out.println("tho.khop(&#92;"khong-phai-so&#92;") -&gt; " + e.getClass().getSimpleName()
                    + ": " + e.getMessage());
            System.out.println("  khung tren cung: " + top.getClassName() + "." + top.getMethodName()
                    + " (dong " + top.getLineNumber() + ")");
        }

        System.out.println("-- 1b. Varargs generic ro ri mang --");
        Object[] dangObj = haiPhanTu("alpha", "beta");
        System.out.println("gan Object[]: thanh cong, lop that = " + dangObj.getClass().getName()
                + ", gia tri = " + Arrays.toString(dangObj));
        try {
            String[] dangStr = haiPhanTu("alpha", "beta");
            System.out.println(Arrays.toString(dangStr));
        } catch (ClassCastException e) {
            System.out.println("gan String[]: " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }
        List&lt;String&gt; anToan = haiPhanTuAnToan("alpha", "beta");
        System.out.println("ban sua List&lt;String&gt;: " + anToan);

        System.out.println("-- 1c. Super type token dung cho vs nham cho --");
        TheKieu&lt;List&lt;String&gt;&gt; theDung = new TheKieu&lt;List&lt;String&gt;&gt;() {};
        TheKieu&lt;List&lt;String&gt;&gt; theNhungSai = taoTheSai();
        System.out.println("theDung.kieu     = " + theDung.kieu
                + " | phan tu: " + ((ParameterizedType) theDung.kieu).getActualTypeArguments()[0].getClass().getSimpleName());
        System.out.println("theNhungSai.kieu = " + theNhungSai.kieu
                + " | phan tu: " + ((ParameterizedType) theNhungSai.kieu).getActualTypeArguments()[0].getClass().getSimpleName());
    }
}</code></pre>
<pre><code class="language-bash">java 01-phieu1-generics.java
javac -d build 01-phieu1-generics.java
javap -c -p -cp build 'Phieu1Generics$LocSo'</code></pre>
<div class="out">-- 1a. Bridge method &amp; kieu tho --
so ham khai bao trong LocSo: 2
  khop([class java.lang.Integer]) | bridge=false | synthetic=false
  khop([class java.lang.Object]) | bridge=true | synthetic=true
tho.khop(7) = true
tho.khop("khong-phai-so") -&gt; ClassCastException: class java.lang.String cannot be cast to class java.lang.Integer (java.lang.String and java.lang.Integer are in module java.base of loader 'bootstrap')
  khung tren cung: Phieu1Generics$LocSo.khop (dong 11)
-- 1b. Varargs generic ro ri mang --
gan Object[]: thanh cong, lop that = [Ljava.lang.Object;, gia tri = [alpha, beta]
gan String[]: ClassCastException: class [Ljava.lang.Object; cannot be cast to class [Ljava.lang.String; ([Ljava.lang.Object; and [Ljava.lang.String; are in module java.base of loader 'bootstrap')
ban sua List&lt;String&gt;: [alpha, beta]
-- 1c. Super type token dung cho vs nham cho --
theDung.kieu     = java.util.List&lt;java.lang.String&gt; | phan tu: Class
theNhungSai.kieu = java.util.List&lt;T&gt; | phan tu: TypeVariableImpl</div>
<p class="note-ct">Hãy nhìn dòng 11 ở 1a: dòng 11 của tệp <code>01-phieu1-generics.java</code> là <code>static class LocSo implements BoLoc&lt;Integer&gt; {</code> — chính dòng khai báo lớp chứ không phải dòng nào trong thân hàm bạn viết! Còn ở 1b, <code>dongGoiSai</code> không hề hiện cảnh báo vì <code>@SafeVarargs</code> đã bịt miệng trình biên dịch dù bạn phá lời hứa khi trả thẳng <code>a</code> ra ngoài.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Gắn <code>@SafeVarargs</code> là varargs tự an toàn."</strong> <code>@SafeVarargs</code> không đổi một lệnh bytecode nào cả; nó chỉ là <em>lời hứa</em> của bạn với <code>javac</code> rằng thân hàm không ghi vào mảng varargs và không để tham chiếu tới mảng đó thoát ra ngoài. Dòng <code>return a</code> phá lời hứa đó, khiến <code>haiPhanTu("alpha", "beta")</code> âm thầm tạo ra <code>Object[]</code> rồi nổ <code>ClassCastException</code> ngay tại chỗ người gọi gán sang <code>String[]</code>. Cách đúng là trả <code>List&lt;T&gt;</code>.</p></div>

<h3>▶️ Phiếu 2 — "Bộ ánh xạ <code>record</code> không sửa được trường <code>final</code>, JDK 21 chặn <code>ArrayList</code>, và ngoại lệ bị bọc lạ"</h3>
<p>Liên tưởng đời thường: một <code>record</code> trong Java giống thẻ căn cước đã ép nhựa cứng — bạn không thể lấy bút xoá sửa năm sinh trên thẻ (<code>Field.set</code>), kể cả khi cầm kính lúp soi kỹ (<code>setAccessible(true)</code>); muốn đổi thì phải in thẻ mới qua đúng quầy cấp thẻ (canonical constructor — hàm khởi tạo chính tắc). Trong khi đó, tường module (mô-đun) từ JDK 16–17 giống cửa kho ngân hàng: đồ trong phòng làm việc của bạn thì bạn mở xem thoải mái, nhưng muốn thò tay vào ngăn tủ riêng của <code>java.base</code> thì phải có chìa mở rõ ràng trên dòng lệnh (<code>--add-opens</code>).</p>
<p><strong>Đoán trước khi chạy <code>02-phieu2-reflection.java</code>:</strong> (2a) Sau khi đã gọi <code>f.setAccessible(true)</code> lên <code>CauHinh.cong</code>, lệnh <code>f.set(goc, 9090)</code> chạy êm hay ném ngoại lệ gì? (2b) Chạm vào <code>ArrayList.elementData</code> khi chạy mặc định và khi thêm <code>--add-opens java.base/java.util=ALL-UNNAMED</code> khác nhau thế nào? (2c) Khi hàm đích ném <code>IllegalArgumentException</code>, ta bắt được lớp ngoại lệ nào từ <code>Method.invoke</code> và từ <code>MethodHandle.invokeExact</code>?</p>
<pre><code class="language-java">import java.lang.invoke.*;
import java.lang.reflect.*;
import java.util.*;

// Phieu 2: reflection tren record, module encapsulation, va Method.invoke vs MethodHandle
class Phieu2Reflection {
    record CauHinh(String host, int cong, boolean ssl) {}

    static class KiemTraMang {
        public static String kiemTraCong(int cong) {
            if (cong &lt; 1 || cong &gt; 65535) {
                throw new IllegalArgumentException("cong ngoai pham vi: " + cong);
            }
            return "OK:" + cong;
        }
    }

    // Dung moi mot record tu Map dua tren getRecordComponents() (giu dung thu tu khai bao)
    static &lt;T extends Record&gt; T anhXaRecord(Class&lt;T&gt; lop, Map&lt;String, Object&gt; nguon) throws Exception {
        RecordComponent[] comps = lop.getRecordComponents();
        Class&lt;?&gt;[] kieu = new Class&lt;?&gt;[comps.length];
        Object[] giaTri = new Object[comps.length];
        for (int i = 0; i &lt; comps.length; i++) {
            kieu[i] = comps[i].getType();
            String ten = comps[i].getName();
            if (!nguon.containsKey(ten)) {
                throw new IllegalArgumentException("thieu truong bat buoc: " + ten);
            }
            giaTri[i] = nguon.get(ten);
        }
        Constructor&lt;T&gt; ctor = lop.getDeclaredConstructor(kieu);
        return ctor.newInstance(giaTri);
    }

    public static void main(String[] args) throws Throwable {
        System.out.println("-- 2a. Ghi truong final cua record vs dung qua canonical constructor --");
        CauHinh goc = new CauHinh("localhost", 8080, false);
        try {
            Field f = CauHinh.class.getDeclaredField("cong");
            f.setAccessible(true);
            f.set(goc, 9090);
            System.out.println("ghi thanh cong: " + goc);
        } catch (IllegalAccessException e) {
            System.out.println("Field.set tren record -&gt; " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }
        Map&lt;String, Object&gt; duLieu = Map.of("ssl", true, "cong", 9090, "host", "127.0.0.1");
        CauHinh moi = anhXaRecord(CauHinh.class, duLieu);
        System.out.println("anhXaRecord(Map) -&gt; " + moi);

        System.out.println("-- 2b. Cham truong private cua ArrayList tren JDK 21 --");
        ArrayList&lt;String&gt; ds = new ArrayList&lt;&gt;();
        ds.add("ctcache");
        try {
            Field mang = ArrayList.class.getDeclaredField("elementData");
            mang.setAccessible(true);
            Object[] arr = (Object[]) mang.get(ds);
            System.out.println("mo duoc elementData: do dai mang nen = " + arr.length + ", arr[0] = " + arr[0]);
        } catch (InaccessibleObjectException e) {
            System.out.println("bi chan boi module -&gt; " + e.getClass().getSimpleName());
            System.out.println("  thong diep: " + e.getMessage());
        }

        System.out.println("-- 2c. Ngoai le qua Method.invoke vs MethodHandle --");
        Method m = KiemTraMang.class.getMethod("kiemTraCong", int.class);
        MethodHandle mh = MethodHandles.lookup().unreflect(m);

        try {
            m.invoke(null, -1);
        } catch (InvocationTargetException e) {
            System.out.println("Method.invoke -&gt; boc trong " + e.getClass().getSimpleName()
                    + " | cause = " + e.getCause().getClass().getSimpleName() + ": " + e.getCause().getMessage());
        }

        try {
            String kq = (String) mh.invokeExact(-1);
            System.out.println(kq);
        } catch (IllegalArgumentException e) {
            System.out.println("MethodHandle.invokeExact -&gt; nem thang " + e.getClass().getSimpleName()
                    + ": " + e.getMessage());
        }

        try {
            mh.invokeWithArguments();
        } catch (WrongMethodTypeException e) {
            System.out.println("MethodHandle thieu doi so -&gt; " + e.getClass().getSimpleName()
                    + ": " + e.getMessage());
        }
    }
}</code></pre>
<pre><code class="language-bash">java 02-phieu2-reflection.java
java --add-opens java.base/java.util=ALL-UNNAMED 02-phieu2-reflection.java</code></pre>
<div class="out">-- 2a. Ghi truong final cua record vs dung qua canonical constructor --
Field.set tren record -&gt; IllegalAccessException: Can not set final int field Phieu2Reflection$CauHinh.cong to java.lang.Integer
anhXaRecord(Map) -&gt; CauHinh[host=127.0.0.1, cong=9090, ssl=true]
-- 2b. Cham truong private cua ArrayList tren JDK 21 --
bi chan boi module -&gt; InaccessibleObjectException
  thong diep: Unable to make field transient java.lang.Object[] java.util.ArrayList.elementData accessible: module java.base does not "opens java.util" to unnamed module @4c402120
-- 2c. Ngoai le qua Method.invoke vs MethodHandle --
Method.invoke -&gt; boc trong InvocationTargetException | cause = IllegalArgumentException: cong ngoai pham vi: -1
MethodHandle.invokeExact -&gt; nem thang IllegalArgumentException: cong ngoai pham vi: -1
MethodHandle thieu doi so -&gt; WrongMethodTypeException: cannot convert MethodHandle(int)String to ()Object</div>
<p>Còn khi truyền thêm <code>--add-opens java.base/java.util=ALL-UNNAMED</code>, mục 2b mở cửa êm ru:</p>
<div class="out">-- 2b. Cham truong private cua ArrayList tren JDK 21 --
mo duoc elementData: do dai mang nen = 10, arr[0] = ctcache</div>
<p class="note-ct">Hãy để ý lý do <code>anhXaRecord</code> dùng <code>getRecordComponents()</code> thay cho <code>getDeclaredFields()</code>: Javadoc không bảo đảm thứ tự khai báo cho <code>getDeclaredFields()</code>, trong khi <code>getRecordComponents()</code> bảo đảm khớp đúng thứ tự tham số của canonical constructor. Ngoài ra, ở 2b, cơ chế đóng gói mạnh (strong encapsulation — JEP 396/403, JDK 16–17) chính là nguyên nhân nhiều dự án nâng từ Java 8 lên 17/21 dính <code>InaccessibleObjectException</code> — bạn sẽ gặp lại kỹ phần module này ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">Bài 7.2</a>. Cuối cùng, hãy nhìn kỹ dòng 2c <code>String kq = (String) mh.invokeExact(-1)</code>: <code>invokeExact</code> đòi hỏi chữ ký tĩnh tại đúng điểm gọi (cả kiểu tham số lẫn kiểu trả về) phải khớp tuyệt đối với <code>MethodType</code> của handle là <code>(int)String</code>. Dòng này chạy được <em>chỉ nhờ</em> <code>-1</code> là <code>int</code> và phép ép kiểu <code>(String)</code> báo cho <code>javac</code> biết kiểu trả về mong đợi là <code>String</code>; nếu bạn viết <code>Object r = mh.invokeExact(-1)</code> (hoặc bỏ qua giá trị trả về kiểu <code>void</code>), JVM ném ngay <code>WrongMethodTypeException</code> — đó chính là lỗi người mới hay vấp nhất khi dùng <code>MethodHandle</code>.</p>

<h3>▶️ Phiếu 3 — "Gắn <code>@GhiNhatKy</code> và <code>@KiemTraQuyen</code> mà một nửa số lần mất hút"</h3>
<p>Liên tưởng đời thường: annotation giống tờ giấy ghi chú dán trên kiện hàng, còn JDK dynamic proxy (proxy động của JDK) là anh bảo vệ đứng ở cổng trước. Ở phiếu này có ba chuyện cùng trục trặc: (3a) người dán giấy dùng mực tàng hình (quên <code>@Retention(RUNTIME)</code>) nên lúc toà nhà mở cửa, bảo vệ đọc không thấy gì; (3b) người ta dán giấy lên bản vẽ thiết kế (<code>interface</code>) rồi lại đi tìm trên bức tường thật (<code>XuLyImpl</code>); (3c) một phòng bên trong gọi sang phòng bên cạnh bằng hành lang nội bộ (<code>this.xuLyMot</code>) mà chẳng hề bước ra cổng trước qua mặt anh bảo vệ.</p>
<p><strong>Đoán trước khi chạy <code>03-phieu3-annotation-proxy.java</code>:</strong> (3a) <code>isAnnotationPresent(DanhDauMacDinh.class)</code> trả về gì? (3b) Dù <code>@KiemTraQuyen</code> có gắn <code>@Inherited</code>, lệnh <code>XuLyImpl.class.getMethod(...).getAnnotation(KiemTraQuyen.class)</code> trả về gì? (3c) Khi gọi <code>proxy.xuLyLo(List.of("HD02", "HD03"))</code>, dòng <code>[PROXY log=...]</code> in mấy lần? Và lệnh ép kiểu <code>(XuLyImpl) proxy</code> xảy ra chuyện gì?</p>
<pre><code class="language-java">import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;

// Phieu 3: quen @Retention(RUNTIME), annotation tren interface, va tu goi trong proxy JDK
class Phieu3AnnotationProxy {
    // Khong khai bao @Retention -&gt; mac dinh la RetentionPolicy.CLASS!
    @Target(ElementType.METHOD)
    @interface DanhDauMacDinh {}

    @Retention(RetentionPolicy.RUNTIME)
    @Target(ElementType.METHOD)
    @interface GhiNhatKy {
        String nhan() default "mac-dinh";
    }

    @Retention(RetentionPolicy.RUNTIME)
    @Target({ElementType.TYPE, ElementType.METHOD})
    @Inherited // Chi co tac dung lop -&gt; lop o cap TYPE, KHONG co tac dung tren METHOD hay tu interface!
    @interface KiemTraQuyen {
        String vaiTro();
    }

    interface CongXuLy {
        @GhiNhatKy(nhan = "xu-ly-mot")
        @KiemTraQuyen(vaiTro = "STAFF")
        String xuLyMot(String ma);

        void xuLyLo(List&lt;String&gt; dsMa);
    }

    static class XuLyImpl implements CongXuLy {
        @DanhDauMacDinh
        @Override
        public String xuLyMot(String ma) {
            System.out.println("    [than that] xuLyMot(" + ma + ") | this = " + this.getClass().getSimpleName());
            return "XONG:" + ma;
        }

        @Override
        public void xuLyLo(List&lt;String&gt; dsMa) {
            System.out.println("  [than that] xuLyLo goi this.xuLyMot cho " + dsMa.size() + " muc");
            for (String ma : dsMa) {
                this.xuLyMot(ma); // Tu goi trong cung lop -&gt; bo qua proxy!
            }
        }
    }

    // Helper tim annotation ca tren phuong thuc interface lan tren lop cai dat
    static &lt;A extends Annotation&gt; A timAnnotation(Method mInterface, Object dich, Class&lt;A&gt; loai) throws NoSuchMethodException {
        Method mDich = dich.getClass().getMethod(mInterface.getName(), mInterface.getParameterTypes());
        A a = mDich.getAnnotation(loai);
        return a != null ? a : mInterface.getAnnotation(loai);
    }

    public static void main(String[] args) throws Exception {
        System.out.println("-- 3a. Quen @Retention(RUNTIME) --");
        Method mImpl = XuLyImpl.class.getMethod("xuLyMot", String.class);
        System.out.println("XuLyImpl.xuLyMot co @DanhDauMacDinh luc chay? "
                + mImpl.isAnnotationPresent(DanhDauMacDinh.class));

        System.out.println("-- 3b. Annotation tren interface khong tu sao sang lop cai dat --");
        Method mIf = CongXuLy.class.getMethod("xuLyMot", String.class);
        System.out.println("doc tren XuLyImpl.xuLyMot  (@GhiNhatKy)    = " + mImpl.getAnnotation(GhiNhatKy.class));
        System.out.println("doc tren XuLyImpl.xuLyMot  (@KiemTraQuyen) = " + mImpl.getAnnotation(KiemTraQuyen.class));
        System.out.println("doc tren CongXuLy.xuLyMot  (@GhiNhatKy)    = " + mIf.getAnnotation(GhiNhatKy.class));
        System.out.println("doc tren CongXuLy.xuLyMot  (@KiemTraQuyen) = " + mIf.getAnnotation(KiemTraQuyen.class));

        System.out.println("-- 3c. Proxy JDK: goi tu ngoai vs tu goi (self-invocation) &amp; ep kieu --");
        XuLyImpl dich = new XuLyImpl();
        CongXuLy proxy = (CongXuLy) Proxy.newProxyInstance(
                CongXuLy.class.getClassLoader(),
                new Class&lt;?&gt;[]{CongXuLy.class},
                (p, m, a) -&gt; {
                    GhiNhatKy log = timAnnotation(m, dich, GhiNhatKy.class);
                    KiemTraQuyen quyen = timAnnotation(m, dich, KiemTraQuyen.class);
                    if (quyen != null) {
                        System.out.println("  [PROXY quyen=" + quyen.vaiTro() + "] " + m.getName());
                    }
                    if (log != null) {
                        System.out.println("  [PROXY log=" + log.nhan() + "] bat dau " + m.getName() + Arrays.toString(a));
                    }
                    try {
                        return m.invoke(dich, a);
                    } catch (InvocationTargetException e) {
                        throw e.getCause();
                    }
                });

        System.out.println("lop cua proxy = " + proxy.getClass().getName()
                + " | instanceof XuLyImpl = " + (proxy instanceof XuLyImpl));
        System.out.println("1) Goi tu ngoai proxy.xuLyMot(&#92;"HD01&#92;"):");
        System.out.println("   ket qua = " + proxy.xuLyMot("HD01"));

        System.out.println("2) Goi tu ngoai proxy.xuLyLo([&#92;"HD02&#92;", &#92;"HD03&#92;"]):");
        proxy.xuLyLo(List.of("HD02", "HD03"));

        System.out.println("3) Thu ep kieu proxy sang lop cai dat (XuLyImpl):");
        try {
            XuLyImpl ep = (XuLyImpl) proxy;
            System.out.println(ep);
        } catch (ClassCastException e) {
            System.out.println("   " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }
}</code></pre>
<pre><code class="language-bash">java 03-phieu3-annotation-proxy.java
javac -d build 03-phieu3-annotation-proxy.java
javap -v -p -cp build 'Phieu3AnnotationProxy$XuLyImpl'
javap -v -p -cp build 'Phieu3AnnotationProxy$CongXuLy'</code></pre>
<div class="out">-- 3a. Quen @Retention(RUNTIME) --
XuLyImpl.xuLyMot co @DanhDauMacDinh luc chay? false
-- 3b. Annotation tren interface khong tu sao sang lop cai dat --
doc tren XuLyImpl.xuLyMot  (@GhiNhatKy)    = null
doc tren XuLyImpl.xuLyMot  (@KiemTraQuyen) = null
doc tren CongXuLy.xuLyMot  (@GhiNhatKy)    = @Phieu3AnnotationProxy.GhiNhatKy(nhan="xu-ly-mot")
doc tren CongXuLy.xuLyMot  (@KiemTraQuyen) = @Phieu3AnnotationProxy.KiemTraQuyen(vaiTro="STAFF")
-- 3c. Proxy JDK: goi tu ngoai vs tu goi (self-invocation) &amp; ep kieu --
lop cua proxy = $Proxy4 | instanceof XuLyImpl = false
1) Goi tu ngoai proxy.xuLyMot("HD01"):
  [PROXY quyen=STAFF] xuLyMot
  [PROXY log=xu-ly-mot] bat dau xuLyMot[HD01]
    [than that] xuLyMot(HD01) | this = XuLyImpl
   ket qua = XONG:HD01
2) Goi tu ngoai proxy.xuLyLo(["HD02", "HD03"]):
  [than that] xuLyLo goi this.xuLyMot cho 2 muc
    [than that] xuLyMot(HD02) | this = XuLyImpl
    [than that] xuLyMot(HD03) | this = XuLyImpl
3) Thu ep kieu proxy sang lop cai dat (XuLyImpl):
   ClassCastException: class $Proxy4 cannot be cast to class Phieu3AnnotationProxy$XuLyImpl ($Proxy4 and Phieu3AnnotationProxy$XuLyImpl are in unnamed module of loader com.sun.tools.javac.launcher.Main$MemoryClassLoader @3c3d9b6b)</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "<code>@Inherited</code> tự kéo luôn annotation trên phương thức và từ interface."</strong> Sai cả hai vế. Theo JLS §9.6.4.3, <code>@Inherited</code> <em>chỉ</em> có tác dụng từ lớp cha sang lớp con ở cấp <code>class</code> — tuyệt đối không kế thừa từ <code>interface</code> và không kế thừa trên phương thức. Nếu proxy kiểm quyền chỉ đọc <code>dich.getClass().getMethod(...)</code>, mọi <code>@KiemTraQuyen</code> gắn ở interface sẽ biến mất không dấu vết!</p></div>

<h3>▶️ Phiếu 4 — "Lệnh sai chữ ký vẫn qua <code>javac</code>, 2 giờ sáng mới nổ — chặn bằng Annotation Processor"</h3>
<p>Tình huống "nếu… thì sao": nếu một thành viên mới thêm lệnh cache có gắn <code>@LenhCache</code>, nhưng quên <code>public</code>, lỡ viết kiểu trả về <code>void</code> thay vì <code>String</code>, vô tình đặt trùng tên <code>"get"</code> chữ thường, hoặc khai báo <code>soDoiSo = 2</code> trên hàm chỉ nhận 1 tham số? Nếu chỉ kiểm bằng reflection lúc chạy, lỗi sẽ nằm im cho tới lúc container khởi động — thậm chí tới lúc có khách gửi đúng lệnh đó vào lúc 2 giờ sáng. Một <strong>annotation processor</strong> (bộ xử lý chú thích, kế thừa <code>AbstractProcessor</code>) biến chính <code>javac</code> thành chốt kiểm soát ngay ở cửa: mã sai không bao giờ biên dịch ra nổi tệp <code>.class</code>.</p>
<p><strong>Đoán trước khi biên dịch <code>04-phieu4-processor/</code>:</strong> <code>KiemTraLenhProcessor</code> sẽ báo mấy lỗi trên <code>LenhSai.java</code>, và mã thoát (exit code) của <code>javac</code> cho <code>LenhSai.java</code> với <code>LenhDung.java</code> lần lượt là bao nhiêu?</p>
<pre><code class="language-java">// 04-phieu4-processor/KiemTraLenhProcessor.java
import java.util.*;
import javax.annotation.processing.*;
import javax.lang.model.SourceVersion;
import javax.lang.model.element.*;
import javax.tools.Diagnostic;

@SupportedAnnotationTypes("LenhCache")
@SupportedSourceVersion(SourceVersion.RELEASE_21)
public class KiemTraLenhProcessor extends AbstractProcessor {
    @Override
    public boolean process(Set&lt;? extends TypeElement&gt; annotations, RoundEnvironment roundEnv) {
        Map&lt;String, ExecutableElement&gt; daThay = new HashMap&lt;&gt;();
        Messager msg = processingEnv.getMessager();
        for (Element el : roundEnv.getElementsAnnotatedWith(LenhCache.class)) {
            if (el.getKind() != ElementKind.METHOD) continue;
            ExecutableElement ham = (ExecutableElement) el;
            LenhCache anno = ham.getAnnotation(LenhCache.class);
            String ten = anno.value().trim().toUpperCase(Locale.ROOT);

            if (!ham.getModifiers().contains(Modifier.PUBLIC)) {
                msg.printMessage(Diagnostic.Kind.ERROR,
                        "@LenhCache(" + ten + "): ham phai la public", ham);
            }
            if (!"java.lang.String".equals(ham.getReturnType().toString())) {
                msg.printMessage(Diagnostic.Kind.ERROR,
                        "@LenhCache(" + ten + "): kieu tra ve phai la String, dang la " + ham.getReturnType(), ham);
            }
            if (ham.getParameters().size() != anno.soDoiSo()) {
                msg.printMessage(Diagnostic.Kind.ERROR,
                        "@LenhCache(" + ten + "): khai bao soDoiSo=" + anno.soDoiSo()
                                + " nhung ham co " + ham.getParameters().size() + " tham so", ham);
            }
            ExecutableElement truoc = daThay.putIfAbsent(ten, ham);
            if (truoc != null) {
                msg.printMessage(Diagnostic.Kind.ERROR,
                        "@LenhCache(" + ten + "): trung ten lenh voi " + truoc.getSimpleName() + "()", ham);
            }
        }
        return true;
    }
}</code></pre>
<pre><code class="language-bash">javac -d build-p4 04-phieu4-processor/LenhCache.java 04-phieu4-processor/KiemTraLenhProcessor.java
javac -cp build-p4 -processor KiemTraLenhProcessor -d build-p4 04-phieu4-processor/LenhSai.java
javac -cp build-p4 -processor KiemTraLenhProcessor -d build-p4 04-phieu4-processor/LenhDung.java</code></pre>
<div class="out">== Bien dich LenhSai.java voi KiemTraLenhProcessor ==
chay/jvc-4-4-lab/04-phieu4-processor/LenhSai.java:8: error: @LenhCache(GET): trung ten lenh voi docKhoa()
    public String docKhoaThuHai(String k) {
                  ^
chay/jvc-4-4-lab/04-phieu4-processor/LenhSai.java:13: error: @LenhCache(SET): ham phai la public
    void ghiKhoa(String k, String v) {}
         ^
chay/jvc-4-4-lab/04-phieu4-processor/LenhSai.java:13: error: @LenhCache(SET): kieu tra ve phai la String, dang la void
    void ghiKhoa(String k, String v) {}
         ^
chay/jvc-4-4-lab/04-phieu4-processor/LenhSai.java:16: error: @LenhCache(DEL): khai bao soDoiSo=2 nhung ham co 1 tham so
    public String xoaKhoa(String k) {
                  ^
4 errors
exit code LenhSai = 1
== Bien dich LenhDung.java voi KiemTraLenhProcessor ==
exit code LenhDung = 0</div>
<p>Bốn lỗi bị chặn đứng ở đúng từng dòng mã nguồn trước khi một JVM nào kịp chạy — còn <code>LenhDung.java</code> biên dịch sạch với mã thoát 0. (Đường dẫn đầu dòng trong thông báo <code>javac</code> sẽ khớp thư mục trên máy bạn.)</p>
<p class="note-ct"><strong>Vì sao phải chạy <code>javac</code> hai bước, và vì sao dùng Spring hay MapStruct không cần gõ <code>-processor</code>?</strong> Thứ nhất, trong lúc biên dịch <code>LenhSai.java</code>, chính <code>javac</code> nạp và chạy <code>KiemTraLenhProcessor.class</code> như mã bytecode Java thật bên trong JVM của trình biên dịch, nên ta phải biên dịch processor trước rồi trỏ <code>-cp build-p4</code> (hoặc <code>-processorpath</code>) vào đó. Thứ hai, <code>@SupportedAnnotationTypes("LenhCache")</code> viết tên ngắn không có gói chỉ vì <code>LenhCache</code> trong bài lab nằm ở gói mặc định (unnamed package); trong dự án thật bạn phải ghi tên đầy đủ kèm gói như <code>"vn.educore.cache.LenhCache"</code>. Thứ ba, các thư viện như MapStruct hay Spring Boot tự đăng ký processor qua cơ chế <code>ServiceLoader</code> nhờ tệp <code>META-INF/services/javax.annotation.processing.Processor</code> đóng sẵn trong JAR (thường sinh tự động bằng <code>@AutoService</code>) để <code>javac</code>/Maven/Gradle tự tìm; còn cờ <code>-processor KiemTraLenhProcessor</code> chỉ là cách chỉ định tường minh cho bài lab gọn nhẹ không cần thêm tệp cấu hình.</p>

<h3>💡 Gợi ý — mở từng bậc một</h3>
<p>Hãy tự phân tích trước. Chỉ đọc Bậc 1 khi bí, rồi mới tới Bậc 2, Bậc 3.</p>
<p><strong>Bậc 1 — hướng nghĩ.</strong> Phiếu 1: hỏi "<em>sau khi xoá kiểu, JVM thấy chữ ký nào, và mảng thật được cấp phát tại nơi gọi có kiểu gì?</em>". Phiếu 2: hỏi "<em><code>record</code> có cho sửa trường không, và ai là chủ của gói <code>java.util</code>?</em>". Phiếu 3: hỏi "<em>annotation nằm ở mục nào trong tệp <code>.class</code>, và biến <code>this</code> bên trong <code>xuLyLo</code> trỏ tới đối tượng nào?</em>". Phiếu 4: hỏi "<em>điều gì xảy ra khi <code>Messager</code> in một thông báo <code>Diagnostic.Kind.ERROR</code> lúc biên dịch?</em>".</p>
<p><strong>Bậc 2 — công cụ.</strong> Phiếu 1: chạy <code>javap -c -p -cp build 'Phieu1Generics$LocSo'</code> tìm lệnh <code>checkcast</code>; xem <code>ImmutableCollections.listFromArray</code> trong mã nguồn JDK như một ví dụ thật về hàm varargs giữ đúng lời hứa <code>@SafeVarargs</code>. Phiếu 2: so tên ba ngoại lệ ở 2a (<code>IllegalAccessException</code>), 2b (<code>InaccessibleObjectException</code>) và 2c (<code>InvocationTargetException</code>). Phiếu 3: tìm chữ <code>Annotations:</code> trong kết quả <code>javap -v</code> của cả <code>XuLyImpl</code> lẫn <code>CongXuLy</code>. Phiếu 4: đối chiếu dòng 8, 13, 16 của <code>LenhSai.java</code> với bốn câu <code>if</code> trong <code>KiemTraLenhProcessor</code>.</p>
<p><strong>Bậc 3 — gần lời giải.</strong> Phiếu 1: <code>LocSo</code> cài <code>BoLoc&lt;Integer&gt;</code> mà hàm sau xoá kiểu là <code>khop(Object)</code>, nên <code>javac</code> sinh thêm bridge <code>khop(Object)</code> ép kiểu sang <code>Integer</code> rồi gọi lại hàm thật; ở 1b, bên trong <code>haiPhanTu&lt;T&gt;</code>, <code>T</code> bị xoá thành <code>Object</code> nên <code>dongGoiSai(x, y)</code> cấp phát <code>new Object[]{x, y}</code>; ở 1c, <code>taoTheSai()</code> ghi biến kiểu chưa xác định <code>T</code> vào chữ ký lớp ẩn danh. Phiếu 2: trường của <code>record</code> là "final đáng tin" (trusted final) nên dù <code>setAccessible(true)</code> vẫn không sửa được; <code>java.base</code> chỉ <code>exports</code> gói <code>java.util</code> (API công khai) chứ không <code>opens</code> cho reflection sâu. Phiếu 3: retention mặc định là <code>CLASS</code> ⇒ <code>RuntimeInvisibleAnnotations</code>; <code>@Inherited</code> không có tác dụng từ interface hay trên phương thức; trong <code>xuLyLo</code>, <code>this</code> là <code>XuLyImpl</code> chứ không phải <code>$Proxy4</code>. Phiếu 4: hễ có bất kỳ thông báo <code>Kind.ERROR</code> nào thì <code>javac</code> dừng biên dịch và trả mã thoát 1.</p>

<h3>🔍 Bên trong JVM/JDK: vì sao bốn phiếu ra đúng kết quả đó</h3>
<p><strong>Phiếu 1a trong bytecode</strong> (<code>01b-javap-bridge.txt</code>, lệnh <code>javap -c -p -cp build 'Phieu1Generics$LocSo'</code>). Bạn chỉ viết một hàm <code>khop(Integer)</code>, nhưng trong tệp <code>.class</code> có hai hàm — hàm thứ hai là bridge method tổng hợp chứa đúng lệnh <code>checkcast java/lang/Integer</code>:</p>
<pre><code class="language-text">  public boolean khop(java.lang.Object);
    Code:
       0: aload_0
       1: aload_1
       2: checkcast     #8                  // class java/lang/Integer
       5: invokevirtual #13                 // Method khop:(Ljava/lang/Integer;)Z
       8: ireturn</code></pre>
<p>Vì bridge method không có dòng mã nguồn riêng, bảng dòng của nó trỏ vào dòng khai báo lớp (dòng 11). Đó là lý do gọi qua kiểu thô làm <code>ClassCastException</code> nổ ngay tại một dòng chẳng có phép ép kiểu nào trong mã của bạn.</p>
<p><strong>Phiếu 1b trong mã nguồn JDK 21</strong> (<code>ImmutableCollections.java</code>, dòng 186–195). Cần tách rõ một chi tiết trong JDK 21: bản sửa 2 tham số <code>List.of(x, y)</code> gọi thẳng overload 2 tham số để tạo <code>ImmutableCollections.List12</code>, không dùng varargs và không đi qua <code>listFromArray</code>. Trong khi đó, <code>ImmutableCollections.listFromArray(E... input)</code> phục vụ overload varargs <code>List.of(E...)</code> (từ 11 phần tử trở lên hoặc khi truyền mảng) và <code>List.copyOf</code> (cho tập hợp chưa bất biến từ 3 phần tử). Ta xem nó ở đây chỉ để đối chiếu <code>dongGoiSai</code> với một hàm <code>@SafeVarargs</code> chuẩn của JDK: nó <em>không bao giờ</em> ghi vào <code>input</code> và <em>không bao giờ</em> trả <code>input</code> ra ngoài — nó chép từng phần tử sang mảng nội bộ mới <code>tmp</code>:</p>
<pre><code class="language-java">    @SafeVarargs
    static &lt;E&gt; List&lt;E&gt; listFromArray(E... input) {
        // copy and check manually to avoid TOCTOU
        @SuppressWarnings("unchecked")
        E[] tmp = (E[])new Object[input.length]; // implicit nullcheck of input
        for (int i = 0; i &lt; input.length; i++) {
            tmp[i] = Objects.requireNonNull(input[i]);
        }
        return new ListN&lt;&gt;(tmp, false);
    }</code></pre>
<p><strong>Phiếu 2 theo luật JDK 21</strong> (ghi chú: bộ trích <code>ngu-canh/jdk-src/</code> không có <code>Field.java</code>, <code>Method.java</code> và <code>Proxy.java</code>, nên phần này ta đối chiếu bằng đặc tả JDK 21 và thí nghiệm chạy thật). <code>record</code> (JEP 395, JDK 16) đánh dấu các trường thành phần là final đáng tin nên <code>Field.set</code> luôn từ chối bằng <code>IllegalAccessException</code> dù đã <code>setAccessible(true)</code>. Với <code>ArrayList.elementData</code>, JEP 396/403 (JDK 16–17) áp dụng đóng gói mạnh cho phần nội bộ JDK: <code>java.base</code> chỉ <em>export</em> <code>java.util</code> (dùng lớp <code>public</code>) chứ không <em>open</em> (đọc trường <code>private</code>). Còn từ JDK 18 (JEP 416), core reflection đã được viết lại trên <code>MethodHandle</code> bên dưới, nhưng <code>Method.invoke</code> vẫn giữ hợp đồng cũ là bọc ngoại lệ của hàm đích trong <code>InvocationTargetException</code>.</p>
<p><strong>Phiếu 3a–3b trong thuộc tính tệp class</strong> (<code>03b-javap-anno.txt</code> và <code>03c-javap-interface.txt</code>). <code>javap -v</code> chứng minh <code>@DanhDauMacDinh</code> <em>không hề</em> bị <code>javac</code> xoá — nó nằm trong <code>RuntimeInvisibleAnnotations</code> trên <code>XuLyImpl.xuLyMot</code>, thứ mà JVM bỏ qua khi nạp siêu dữ liệu reflection. Trong khi đó, <code>@GhiNhatKy</code> và <code>@KiemTraQuyen</code> nằm trong <code>RuntimeVisibleAnnotations</code> ở <code>CongXuLy.xuLyMot</code> chứ không nằm trên <code>XuLyImpl</code>:</p>
<pre><code class="language-text">    // Tren Phieu3AnnotationProxy$XuLyImpl.xuLyMot:
    RuntimeInvisibleAnnotations:
      0: #71()
        Phieu3AnnotationProxy$DanhDauMacDinh

    // Tren Phieu3AnnotationProxy$CongXuLy.xuLyMot:
    RuntimeVisibleAnnotations:
      0: #8(#9=s#10)
        Phieu3AnnotationProxy$GhiNhatKy(
          nhan="xu-ly-mot"
        )
      1: #11(#12=s#13)
        Phieu3AnnotationProxy$KiemTraQuyen(
          vaiTro="STAFF"
        )</code></pre>

<h3>📝 Phiếu chấm (rubric) — tổng 10 điểm</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Đạt khi</th></tr></thead><tbody>
<tr><td>Phiếu 1: Generics &amp; bridge</td><td>1,5</td><td>cột "Tôi đoán" ghi trước; giải thích hai hàm của <code>LocSo</code> bằng lệnh <code>checkcast</code> trong <code>javap</code>; giải thích vì sao <code>haiPhanTu</code> tạo <code>Object[]</code> và <code>taoTheSai</code> mất <code>String</code></td></tr>
<tr><td>Phiếu 2: Reflection, record &amp; module</td><td>1,5</td><td>giải thích vì sao <code>Field.set</code> thất bại trên <code>record</code>; chạy 2b cả khi không có và có <code>--add-opens</code>; phân biệt <code>InvocationTargetException</code> với ném thẳng ở <code>MethodHandle</code></td></tr>
<tr><td>Phiếu 3: Annotation &amp; Proxy JDK</td><td>1,5</td><td>chỉ ra <code>RuntimeInvisibleAnnotations</code> vs <code>RuntimeVisibleAnnotations</code> bằng <code>javap -v</code>; giải thích vì sao <code>@Inherited</code> không giúp; giải thích tự gọi qua <code>this</code> và <code>ClassCastException</code> khi ép <code>(XuLyImpl) proxy</code></td></tr>
<tr><td>Phiếu 4: Annotation processor</td><td>1,5</td><td>biên dịch được <code>KiemTraLenhProcessor</code>; chứng minh <code>LenhSai.java</code> báo 4 lỗi (mã thoát 1) và <code>LenhDung.java</code> biên dịch sạch (mã thoát 0)</td></tr>
<tr><td>🛠 Mốc 4: Bộ định tuyến, proxy &amp; khoá có kiểu của CTCache</td><td>2,5</td><td>khai báo lệnh bằng <code>@Lenh</code> và nối sang <code>MethodHandle</code>; lọc bridge/synthetic; bọc tầng lưu bằng proxy giám sát; khoá có kiểu hoạt động với cả <code>Class&lt;T&gt;</code> và <code>TheKieu&lt;T&gt;</code></td></tr>
<tr><td>🛠 Mốc 4: Đo chi phí &amp; tài liệu thiết kế</td><td>1,0</td><td>chạy phép đo 5 đường gọi (ghi rõ bản JDK và lưu ý không phải JMH) và viết <code>docs/lenh-annotation.md</code></td></tr>
<tr><td>Biên bản và trung thực</td><td>0,5</td><td>không sửa cột "Tôi đoán"; giải thích trung thực mọi chỗ dự đoán lệch</td></tr>
</tbody></table>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li><strong>Phiếu 1:</strong> Thêm một interface generic hai tham số <code>interface ChuyenDoi&lt;A, B&gt; { B doi(A x); }</code> rồi cài đặt <code>ChuyenDoi&lt;String, Integer&gt;</code>, biên dịch và soi bằng <code>javap -c -p</code>: <code>javac</code> sinh ra mấy bridge method, bên trong có mấy lệnh <code>checkcast</code>?</li>
<li><strong>Phiếu 2:</strong> Mở rộng <code>anhXaRecord</code> trong <code>02-phieu2-reflection.java</code> sao cho nếu <code>Map</code> đưa chuỗi <code>"9090"</code> cho thành phần kiểu <code>int</code>, hàm tự chuyển bằng <code>Integer.parseInt</code> thay vì ném <code>IllegalArgumentException: argument type mismatch</code>.</li>
<li><strong>Phiếu 3:</strong> Sửa lỗi tự gọi trong <code>03-phieu3-annotation-proxy.java</code> mà không đổi kiểu proxy: tách <code>xuLyLo</code> sang một lớp điều phối riêng giữ tham chiếu tới <code>CongXuLy</code> (là proxy), rồi chạy lại để xác nhận <code>[PROXY log=xu-ly-mot]</code> in đủ cho cả <code>HD02</code> và <code>HD03</code>.</li>
<li><strong>Phiếu 4:</strong> Mở rộng <code>KiemTraLenhProcessor</code> để từ chối luôn mọi hàm gắn <code>@LenhCache</code> có tham số không phải <code>java.lang.String</code> hoặc <code>int</code> (dùng <code>VariableElement.asType().toString()</code>).</li>
<li><strong>Mốc 4:</strong> Ghép thẳng <code>KiemTraLenhProcessor</code> vào bước biên dịch Mốc 4 để hễ khai báo trùng tên <code>@Lenh</code> là <code>javac</code> chặn ngay, và lắp chính <code>LruCache</code> bạn viết ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-5-lab">Mốc 3</a> vào bên dưới giao diện <code>KhoLuuTru</code>.</li>
</ul>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p><strong>Phiếu 1.</strong></p>
<ul>
<li><strong>1a:</strong> <code>LocSo</code> có <strong>2</strong> hàm khai báo: hàm <code>khop(Integer)</code> bạn viết và bridge method <code>khop(Object)</code> do trình biên dịch sinh (<code>bridge=true, synthetic=true</code>). Khi gọi <code>tho.khop("khong-phai-so")</code>, JVM đi vào bridge, đụng <code>checkcast Integer</code> và ném <code>ClassCastException</code> với khung trên cùng <code>LocSo.khop</code> trỏ về dòng 11. <em>Cách sửa:</em> không dùng raw type, và mọi trình quét reflection phải lọc bỏ <code>m.isBridge() || m.isSynthetic()</code>.</li>
<li><strong>1b:</strong> Bên trong <code>haiPhanTu&lt;T&gt;</code>, <code>T</code> bị xoá thành <code>Object</code> nên lời gọi <code>dongGoiSai(x, y)</code> tạo mảng <code>new Object[]{"alpha", "beta"}</code>. Gán cho <code>Object[]</code> thì êm; gán cho <code>String[]</code> đụng phép ép <code>(String[])</code> do <code>javac</code> chèn nên nổ <code>ClassCastException</code>. <em>Cách sửa:</em> bỏ <code>@SafeVarargs</code> hứa dối và trả về <code>List&lt;T&gt;</code> (<code>List.of(x, y)</code>).</li>
<li><strong>1c:</strong> <code>new TheKieu&lt;List&lt;String&gt;&gt;() {}</code> tạo một lớp con ẩn danh có thuộc tính <code>Signature</code> ghi cứng <code>TheKieu&lt;List&lt;String&gt;&gt;</code> (phần tử là <code>Class</code> <code>String</code>). Còn bên trong <code>taoTheSai()</code>, lớp con ẩn danh được biên dịch một lần với chữ ký <code>TheKieu&lt;List&lt;T&gt;&gt;</code> nên phần tử chỉ là <code>TypeVariableImpl</code> <code>T</code> — mất sạch thông tin <code>String</code>. <em>Cách sửa:</em> luôn khởi tạo siêu thẻ kiểu ngay nơi biết kiểu cụ thể (tốt nhất để làm hằng <code>static final</code>).</li>
</ul>
<p><strong>Phiếu 2.</strong></p>
<ul>
<li><strong>2a:</strong> Trường của <code>record</code> là final đáng tin; <code>Field.set</code> ném <code>IllegalAccessException</code> ngay cả sau khi <code>setAccessible(true)</code>. <em>Cách sửa:</em> đọc <code>getRecordComponents()</code> đúng thứ tự rồi tạo bản ghi mới qua canonical constructor.</li>
<li><strong>2b:</strong> JDK 21 áp đóng gói mạnh lên <code>java.base</code>, ném <code>InaccessibleObjectException</code> trừ khi chạy JVM kèm <code>--add-opens java.base/java.util=ALL-UNNAMED</code>. <em>Cách sửa:</em> mã production không chọc vào trường <code>private</code> của JDK; chỉ dùng <code>--add-opens</code> để chẩn đoán hoặc tạm thời khi nâng cấp thư viện cũ.</li>
<li><strong>2c:</strong> <code>Method.invoke</code> luôn bọc ngoại lệ của hàm đích vào <code>InvocationTargetException</code> (phải gọi <code>e.getCause()</code> để mở hộp); <code>MethodHandle.invokeExact</code> ném thẳng <code>IllegalArgumentException</code> gốc với điều kiện kiểu tại điểm gọi khớp tuyệt đối <code>(int)String</code> (ví dụ <code>(String) mh.invokeExact(-1)</code> — gán vào <code>Object</code> sẽ ném <code>WrongMethodTypeException</code>), còn gọi <code>invokeWithArguments</code> thiếu đối số cũng ném <code>WrongMethodTypeException</code>.</li>
</ul>
<p><strong>Phiếu 3.</strong></p>
<ul>
<li><strong>3a:</strong> Thiếu <code>@Retention(RetentionPolicy.RUNTIME)</code> thì mặc định là <code>CLASS</code> (<code>RuntimeInvisibleAnnotations</code>), reflection lúc chạy không thấy. <em>Cách sửa:</em> luôn ghi rõ <code>@Retention(RetentionPolicy.RUNTIME)</code> cho annotation cần đọc lúc chạy.</li>
<li><strong>3b:</strong> Annotation trên phương thức của interface không tự sao sang lớp cài đặt, và <code>@Inherited</code> không có tác dụng trên phương thức hay interface. <em>Cách sửa:</em> tra trên cả phương thức lớp cài đặt lẫn phương thức interface (như hàm <code>timAnnotation</code>).</li>
<li><strong>3c:</strong> Gọi <code>this.xuLyMot(ma)</code> bên trong <code>xuLyLo</code> chạy thẳng trên đối tượng thật <code>XuLyImpl</code>, bỏ qua hoàn toàn <code>$Proxy4</code> nên mất cả kiểm quyền lẫn ghi log. Ép kiểu <code>(XuLyImpl) proxy</code> nổ <code>ClassCastException</code> vì proxy JDK kế thừa <code>java.lang.reflect.Proxy</code> và chỉ cài interface. <em>Cách sửa:</em> luôn lập trình qua interface (<code>CongXuLy</code>), và tách hàm chạy lô sang lớp/bean điều phối riêng gọi qua proxy (xem thêm mục "Ở công ty làm thế nào" bên dưới về hai lối thoát của Spring là <code>AopContext.currentProxy()</code> và tự inject chính mình).</li>
</ul>
<p><strong>Phiếu 4.</strong> <code>KiemTraLenhProcessor</code> duyệt các phần tử trong lúc <code>javac</code> biên dịch và báo đủ 4 vi phạm qua <code>Messager.printMessage(Diagnostic.Kind.ERROR, ...)</code>, làm <code>javac</code> dừng với mã thoát 1 trước khi tệp <code>.class</code> hỏng kịp ra đời. <code>LenhDung.java</code> thoả mọi luật nên thoát với mã 0.</p>

<h3>🛠 Mốc dự án 4 — khai báo lệnh bằng annotation, proxy giám sát và khoá có kiểu cho CTCache</h3>
<p>Mốc này áp Chương 4 vào đề tài xuyên suốt bạn đã đăng ký ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-8-bat-dau-tai-day">bài 0.8</a>. Ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-6-lab">Mốc 1</a> bạn đo bộ nhớ từng entry; ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-4-lab">Mốc 2</a> bạn tạo khoá/giá trị bất biến; ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-5-lab">Mốc 3</a> bạn tự viết bảng băm và LRU cache. Bây giờ bạn thay khối <code>switch</code> cứng nhắc bằng một <strong>tầng mini framework</strong>: khai báo lệnh bằng <code>@Lenh</code>, nối sẵn sang <code>MethodHandle</code> một lần lúc khởi động, bọc kho lưu trữ bằng JDK dynamic proxy để đo số lượt và thời gian, và mở API khoá có kiểu (<code>Class&lt;T&gt;</code> + <code>TheKieu&lt;T&gt;</code>) cho mã Java nội bộ.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mốc 14 · bảo vệ</span><span class="lz-v">bảo vệ kiến trúc và số đo, giải thích vì sao reflection chỉ chạy lúc khởi động</span></div>
<div class="lz-layer"><span class="lz-k">Mốc 5–13</span><span class="lz-v">TCP/NIO + lưu đĩa, stream, module, đa luồng, TTL, mẫu thiết kế, profiling, kể phỏng vấn</span></div>
<div class="lz-layer"><span class="lz-k">Mốc 4 · bây giờ</span><span class="lz-v"><code>@Lenh</code> + <code>BoDinhTuyenLenh</code> (<code>MethodHandle</code>), middleware <code>BoGiamSat</code> proxy, <code>CacheCoKieu</code>, kiểm tra lúc biên dịch</span></div>
<div class="lz-layer"><span class="lz-k">Mốc 3</span><span class="lz-v"><code>BangBam</code> (bảng băm nối chuỗi) + <code>LruCache</code> (băm + danh sách nối đôi)</span></div>
<div class="lz-layer"><span class="lz-k">Mốc 0–2</span><span class="lz-v">kho dự án, vòng lệnh V0, đo bộ nhớ (177 B/mục), <code>Khoa</code>/<code>GiaTri</code> bất biến</span></div>
</div>

<h4>✅ Yêu cầu bắt buộc</h4>
<ol>
<li>Khai báo <code>@Lenh(ten, soDoiSo, moTa)</code> và <code>@DoThoiGian</code> với <code>@Retention(RUNTIME)</code> và <code>@Target(METHOD)</code>.</li>
<li>Viết <code>BoDinhTuyenLenh</code>: quét lớp xử lý lệnh <strong>một lần lúc khởi động</strong>, bỏ qua <code>isBridge()</code> và <code>isSynthetic()</code>, chặn trùng tên lệnh và lệch số tham số, đổi từng hàm sang <code>MethodHandle</code> đã gắn đối tượng (<code>lookup.unreflect(m).bindTo(obj)</code>), và tự sinh lệnh <code>HELP</code> từ chính metadata của annotation.</li>
<li>Hỗ trợ tham số lệnh kiểu <code>String</code> và <code>int</code> (ví dụ <code>INCRBY khoa buoc</code>), bắt lỗi sai số đối số và <code>NumberFormatException</code> để một dòng lệnh lỗi từ khách trả về <code>ERR ...</code> gọn gàng chứ không làm sập vòng lặp server.</li>
<li>Đặt kho lưu trữ sau giao diện <code>KhoLuuTru</code> và bọc nó (gắn <code>LruCache</code> Mốc 3 của bạn, hoặc <code>KhoLru</code> trong bản tối thiểu) bằng JDK <code>Proxy</code> (<code>BoGiamSat</code>) để đếm số lượt gọi và cộng dồn thời gian nano cho các hàm gắn <code>@DoThoiGian</code> — không sửa một dòng nào trong lõi lưu trữ. Tái hiện luôn bẫy tự gọi qua <code>napLo</code> gọi <code>this.put</code>.</li>
<li>Thêm khoá có kiểu (<code>KhoaCoKieu&lt;T&gt;</code> dùng <code>Class&lt;T&gt;</code> và siêu thẻ kiểu <code>TheKieu&lt;T&gt;</code>) để người gọi Java nội bộ đọc/ghi <code>String</code>, <code>Integer</code> và <code>List&lt;String&gt;</code> kèm báo lỗi rõ khi lệch kiểu.</li>
<li>Chạy chương trình đo 5 đường gọi (<code>06-do-chi-phi-lenh.java</code>) trên máy bạn và viết <code>docs/lenh-annotation.md</code>.</li>
</ol>

<h4>⭐ Nâng cao (tuỳ chọn)</h4>
<ul><li>Gắn <code>KiemTraLenhProcessor</code> vào lệnh biên dịch để mọi khai báo <code>@Lenh</code> sai bị <code>javac</code> chặn tự động, và thêm annotation <code>@ChiDoc</code> (chỉ đọc) được proxy chặn ghi khi CTCache bật chế độ bảo trì.</li></ul>

<h4>🧭 Mốc này nghĩa là gì với từng đề tài</h4>
<table><thead><tr><th>Đề tài</th><th>Bạn khai báo gì bằng annotation</th><th>Proxy JDK của bạn bọc gì</th></tr></thead><tbody>
<tr><td>CTCache (gốc)</td><td><code>@Lenh</code> cho <code>SET</code>, <code>GET</code>, <code>DEL</code>, <code>INCRBY</code>, <code>SIZE</code>, <code>STATS</code></td><td><code>KhoLuuTru</code>: đếm lượt gọi + đo nano trên hàm gắn <code>@DoThoiGian</code></td></tr>
<tr><td>Hàng đợi việc bền</td><td><code>@TacVu("gui-email")</code> ánh xạ tên loại việc sang hàm xử lý</td><td><code>BoThucThiViec</code>: đếm số lần thử lại, đo thời gian và ghi nhật ký</td></tr>
<tr><td>Bộ giới hạn tốc độ</td><td><code>@ChinhSach("token-bucket")</code> khai báo thuật toán và lệnh quản trị</td><td><code>BoGioiHan</code>: ghi nhận tỉ lệ cho qua / chặn mà không sửa toán xô token</td></tr>
<tr><td>Máy chủ chat</td><td><code>@LenhChat("/join")</code>, <code>"/msg"</code>, <code>"/who"</code> kèm tự sinh <code>/help</code></td><td><code>DichVuPhong</code>: kiểm quyền (<code>@ChiQuanTri</code>) và ghi log tốc độ gửi tin</td></tr>
<tr><td>Công cụ phân tích log</td><td><code>@BoLocLog("5xx")</code> hoặc <code>@TruongLog</code> ánh xạ cột đã tách sang <code>record</code></td><td><code>KhoThongKe</code>: đo thời gian từng bước tổng hợp và cảnh báo luật chạy chậm</td></tr>
<tr><td>Tự chọn</td><td>bất kỳ tập lệnh, route hay plugin nào trước đây phải viết <code>switch</code> dài</td><td>một mối quan tâm cắt ngang (đo giờ, ghi log, kiểm quyền) tách hẳn khỏi lõi</td></tr>
</tbody></table>

<h4>▶️ Bước 1 — <code>@Lenh</code> + <code>BoDinhTuyenLenh</code>: quét một lần, điều phối bằng <code>MethodHandle</code></h4>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Khởi động</span><span class="lz-t">Quét <code>@Lenh</code> 1 lần</span><span class="lz-d">Lọc bridge/synthetic, chặn trùng tên và sai số tham số, đổi mỗi <code>Method</code> sang <code>MethodHandle</code> đã <code>bindTo</code>.</span></div>
<div class="lz-step"><span class="lz-k">Đường nóng</span><span class="lz-t">Tách chữ &amp; tra bảng</span><span class="lz-d">Tra tên lệnh trong <code>TreeMap</code>, chuyển đổi an toàn đối số <code>String</code>/<code>int</code>, gọi handle.</span></div>
<div class="lz-step"><span class="lz-k">Middleware</span><span class="lz-t">Proxy <code>BoGiamSat</code></span><span class="lz-d">Chặn mọi lời gọi lên <code>KhoLuuTru</code>, kiểm <code>@DoThoiGian</code> ở cả interface và lớp đích, mở hộp <code>InvocationTargetException</code>.</span></div>
<div class="lz-step"><span class="lz-k">Lõi</span><span class="lz-t"><code>KhoLru</code> (hoặc <code>LruCache</code> M3)</span><span class="lz-d">Không hề hay biết về annotation, chỉ số đo hay chuỗi lệnh từ khách.</span></div>
</div>

<h4>▶️ Bước 2 &amp; 3 — Chạy Mốc 4 trọn vẹn (lệnh, bẫy proxy, khoá có kiểu)</h4>
<p class="note-ct">Mã đầy đủ nằm tại <code>chay/jvc-4-4-lab/05-ctcache-moc4.java</code> (~220 dòng, không thư viện ngoài). Dưới đây là phần lõi quét lệnh lúc khởi động và output chạy thật trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi). Hãy xem cách <code>BoDinhTuyenLenh</code> xử lý đầu vào xấu mà không để ngoại lệ làm sập tiến trình:</p>
<pre><code class="language-java">// Loi cua BoDinhTuyenLenh (trong 05-ctcache-moc4.java): quet @Lenh mot lan luc khoi dong
BoDinhTuyenLenh(Object doiTuongLenh) throws IllegalAccessException {
    MethodHandles.Lookup lookup = MethodHandles.lookup();
    for (Method m : doiTuongLenh.getClass().getDeclaredMethods()) {
        if (m.isBridge() || m.isSynthetic()) continue;
        Lenh anno = m.getAnnotation(Lenh.class);
        if (anno == null) continue;
        if (m.getParameterCount() != anno.soDoiSo()) {
            throw new IllegalStateException("Lenh " + anno.ten()
                    + ": soDoiSo=" + anno.soDoiSo() + " khac so tham so " + m.getParameterCount());
        }
        String ten = anno.ten().toUpperCase(Locale.ROOT);
        if (bang.containsKey(ten)) {
            throw new IllegalStateException("Trung ten lenh: " + ten);
        }
        MethodHandle mh = lookup.unreflect(m).bindTo(doiTuongLenh);
        bang.put(ten, new MucLenh(ten, anno.moTa(), m.getParameterTypes(), mh));
    }
}</code></pre>
<pre><code class="language-bash">java 05-ctcache-moc4.java</code></pre>
<div class="out">-- 1. Chay chuoi lenh khai bao bang @Lenh --
&gt; HELP  =&gt;  DEL(1) | GET(1) | INCRBY(2) | SET(2) | SIZE(0) | STATS(0)
&gt; SET ten Cuong  =&gt;  OK
&gt; GET ten  =&gt;  Cuong
&gt; INCRBY luot 5  =&gt;  5
&gt; INCRBY luot 3  =&gt;  8
&gt; INCRBY ten 1  =&gt;  ERR gia tri dang luu khong phai so nguyen
&gt; INCRBY luot abc  =&gt;  ERR doi so #2 khong phai so nguyen: abc
&gt; GET  =&gt;  ERR GET can 1 doi so, nhan 0
&gt; SIZE  =&gt;  2
&gt; STATS  =&gt;  get=4, put=3
&gt; DEL ten  =&gt;  1
&gt; GET ten  =&gt;  (nil)
-- 2. Bay tu goi tren proxy giam sat (napLo goi this.put) --
napLo(2 cap): kichThuoc=3 | soLanGoi(napLo)=1 | soLanGoi(put) truoc=3, sau=3 (khong tang!)
-- 3. Khoa co kieu (Class&lt;T&gt; va TheKieu&lt;T&gt;) --
doc Class&lt;T&gt;: ten=Cuong, tuoi=21
doc TheKieu&lt;List&lt;String&gt;&gt;: [READ, WRITE]
doc sai TheKieu&lt;List&lt;Integer&gt;&gt; -&gt; Khoa 'user:1:quyen' luu java.util.List&lt;java.lang.String&gt;, khong the doc thanh java.util.List&lt;java.lang.Integer&gt;</div>
<p>Ba điều cần kiểm chứng ngay trong output này. (1) Muốn thêm lệnh mới cho CTCache, bạn chỉ cần viết <strong>một hàm có gắn <code>@Lenh</code></strong> — lệnh <code>HELP</code> tự cập nhật, còn mọi dòng sai (<code>INCRBY ten 1</code>, <code>INCRBY luot abc</code>, <code>GET</code>) đều trả chuỗi <code>ERR ...</code> rõ ràng. (2) Ở mục 2, khi gọi <code>khoProxy.napLo(...)</code>, <code>kichThuoc</code> tăng thêm 2 và <code>soLanGoi(napLo)</code> lên 1, nhưng <code>soLanGoi(put)</code> đứng yên ở 3 — bẫy tự gọi xảy ra ngay trong chính CTCache của bạn! (3) Ở mục 3, <code>TheKieu&lt;T&gt;</code> bắt ngay lỗi đọc nhầm <code>List&lt;String&gt;</code> thành <code>List&lt;Integer&gt;</code> tại <code>getGeneric</code>, điều mà <code>Class&lt;T&gt;</code> thuần không thể diễn đạt.</p>

<h4>▶️ Bước 4 — Đo chi phí 5 đường gọi: bài học bất ngờ về <code>MethodHandle</code></h4>
<p>Đừng bao giờ học thuộc lòng câu "<code>MethodHandle</code> luôn nhanh hơn <code>Method.invoke</code>" khi chưa tự đo. Chạy <code>06-do-chi-phi-lenh.java</code> — chương trình làm nóng rồi chạy 5.000.000 lượt gọi luân phiên trên 4 khoá qua 5 đường: gọi trực tiếp, <code>MethodHandle</code> lưu trong <code>static final</code>, <code>MethodHandle</code> trong biến thường (giống lấy từ <code>Map</code> bảng lệnh), <code>Method.invoke</code> trên <code>static final Method</code>, và qua JDK <code>Proxy</code>. <em>Lưu ý quan trọng:</em> đây là vòng lặp tự viết, <strong>không phải</strong> JMH (bạn sẽ học đo chuẩn bằng JMH ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">Bài 12.1</a>); số dưới đây là một lần đo trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi — máy bạn sẽ khác).</p>
<pre><code class="language-bash">java 06-do-chi-phi-lenh.java</code></pre>
<div class="out">So lan moi luot: 5000000 (don vi: ns/lan, vong lap tu viet - KHONG phai JMH)
luot 1 | truc tiep:  2.89 | MH static final:  2.80 | MH bien thuong:  5.27 | Method.invoke:  3.55 | JDK Proxy:  4.17
luot 2 | truc tiep:  2.84 | MH static final:  2.80 | MH bien thuong:  5.21 | Method.invoke:  3.65 | JDK Proxy:  4.03
luot 3 | truc tiep:  2.89 | MH static final:  2.81 | MH bien thuong:  5.23 | Method.invoke:  3.67 | JDK Proxy:  4.06
kiem chung (tranh xoa ma chet): 0</div>
<p>Hãy nhìn kỹ những con số thật từ lần chạy này: <code>MH static final</code> (~2,80 ns) ngang ngửa gọi trực tiếp (~2,84–2,89 ns) vì trình biên dịch JIT C2 coi <code>static final MethodHandle</code> là hằng số và nội tuyến (inline) thẳng xuyên qua nó. Ngược lại, <code>MH bien thuong</code> (~5,21–5,27 ns) lại đo ra <em>chậm hơn</em> <code>Method.invoke</code> (~3,55–3,67 ns) trong vòng lặp tự viết này — một giả thuyết hợp lý là từ JDK 18 (JEP 416) <code>Method.invoke</code> đã uỷ quyền xuống method handle bên dưới, cộng thêm đối tượng <code>Method</code> ở đây nằm trong trường <code>static final</code>, nhưng vì chưa có profile hay JMH nên ta không khẳng định chắc chắn và thứ tự giữa hai đường này hoàn toàn có thể đảo ở bản JDK hoặc CPU khác. Tương tự, trong vòng lặp này trên máy soạn, <code>JDK Proxy</code> (~4,03–4,17 ns) chỉ cộng thêm khoảng 1,2 ns vì handler đo chỉ là một lambda gọi chuyển tiếp một dòng mà JIT có thể inline hoặc triệt tiêu cấp phát; handler thật của CTCache (<code>BoGiamSat</code> — mỗi lượt đều gọi <code>getMethod</code>, đo <code>System.nanoTime()</code> hai lần và <code>merge</code> vào hai <code>TreeMap</code>) tốn hơn rõ rệt, nên muốn kết luận về chi phí Proxy thì phải đo lại bằng chính handler thật với JMH.</p>

<h4>▶️ Bước 5 — So với Node.js / TypeScript: JS <code>Proxy</code> cũng có đúng khúc ngoặt của <code>this</code></h4>
<p>Bạn quen Node.js và TypeScript nên đã gặp decorator (như <code>@Get()</code>, <code>@UseGuards()</code> trong NestJS) và <code>new Proxy(target, handler)</code> có sẵn của JavaScript. Điểm khác lớn đầu tiên: kiểu TypeScript biến mất hoàn toàn sau khi biên dịch sang JS trừ khi bật phát siêu dữ liệu (<code>reflect-metadata</code>), còn Java giữ sẵn chữ ký generic khai báo trong thuộc tính <code>Signature</code> và annotation lúc chạy trong <code>RuntimeVisibleAnnotations</code> của tệp <code>.class</code>. Còn chuyện tự gọi trong proxy thì sao? JavaScript cho phép bạn <em>tự chọn</em> <code>this</code> gắn với gì thông qua <code>receiver</code> — chạy <code>07-node-proxy.js</code>:</p>
<pre><code class="language-javascript">// 07-node-proxy.js: JS Proxy cho phep chon this = target (giong Java) hay this = receiver (la proxy)
function bocProxy(dungReceiver) {
  const dem = { put: 0, napLo: 0 };
  const proxy = new Proxy(kho, {
    get(target, prop, receiver) {
      const val = dungReceiver ? Reflect.get(target, prop, receiver) : target[prop];
      if (typeof val === "function") {
        return function (...args) {
          if (prop in dem) dem[prop]++;
          return val.apply(dungReceiver ? receiver : target, args);
        };
      }
      return val;
    }
  });
  return { proxy, dem };
}</code></pre>
<pre><code class="language-bash">node 07-node-proxy.js</code></pre>
<div class="out">JS Proxy (this = target, giong Java): { put: 0, napLo: 1 }
JS Proxy (this = receiver / proxy):   { put: 2, napLo: 1 }</div>
<p>Khi gắn <code>this</code> vào <code>target</code>, JavaScript tái hiện y hệt lỗi bỏ qua proxy của Java (<code>put: 0</code>); còn khi gắn <code>this</code> vào <code>receiver</code>, lời gọi <code>this.put</code> đi ngược lại qua proxy (<code>put: 2</code>). Java không cho đổi động <code>this</code> bên trong một hàm đã biên dịch — lệnh <code>aload_0</code> luôn trỏ cố định vào đối tượng thật — nên ở Java ta giải quyết lỗi tự gọi bằng thiết kế (tách lớp/bean) thay vì mánh lúc chạy.</p>

<h4>📄 Sản phẩm nộp: <code>docs/lenh-annotation.md</code></h4>
<ul>
<li>Sơ đồ kiến trúc (dạng chữ hoặc bảng) đường đi của một dòng lệnh: chuỗi khách gửi → <code>BoDinhTuyenLenh</code> → <code>KhoLenhCache</code> → <code>Proxy</code> → <code>KhoLuuTru</code>.</li>
<li>Ghi chú quyết định: vì sao reflection chỉ chạy lúc khởi động, vì sao chọn JDK <code>Proxy</code> (theo interface) thay vì kế thừa lớp, và bạn xử lý bẫy tự gọi thế nào.</li>
<li>Bảng số đo từ <code>06-do-chi-phi-lenh.java</code> trên máy bạn (ghi rõ bản JDK, CPU/HĐH và lưu ý không phải JMH).</li>
<li>Một lỗi cụ thể mà annotation processor (hoặc bộ kiểm tra lúc khởi động) của bạn sẽ chặn được.</li>
</ul>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul>
<li><code>05-ctcache-moc4.java</code> (hoặc kho CTCache của bạn) đăng ký toàn bộ lệnh bằng <code>@Lenh</code>, tự sinh <code>HELP</code>, trả <code>ERR ...</code> gọn gàng khi sai đối số/sai số nguyên, và ghi nhận số lượt gọi qua proxy trong <code>STATS</code>.</li>
<li>Biên bản ghi rõ cả ca mất lượt đếm khi <code>napLo</code> tự gọi <code>this.put</code> lẫn lỗi lệch kiểu ở <code>TheKieu&lt;List&lt;Integer&gt;&gt;</code>.</li>
<li><code>04-phieu4-processor/</code> chặn <code>LenhSai.java</code> (mã thoát 1) và cho <code>LenhDung.java</code> đi qua (mã thoát 0).</li>
</ul></div>
<h4>📤 Nộp bài</h4>
<ul><li>Link repo + commit/tag của Mốc 4 (kèm <code>docs/lenh-annotation.md</code> và <code>bien-ban-lab-4.md</code>).</li><li>Ảnh hoặc bản chép output terminal của phiên chạy lệnh và <code>06-do-chi-phi-lenh.java</code>.</li></ul>

<h3>💼 Ở công ty làm thế nào</h3>
<ul>
<li><strong>Giữ reflection ở lúc khởi động, không đặt trên vòng lặp xử lý request.</strong> Quét annotation và dựng sẵn bảng điều phối (<code>MethodHandle</code> hoặc <code>Method</code> đã tra sẵn) đúng một lần khi ứng dụng bật, giống cách Spring, Jackson và CTCache Mốc 4 làm. Khi bạn chạy dịch vụ Java trong Docker trên VPS, cách này còn giúp <em>chết sớm</em> (fail-fast — phát hiện cấu hình sai ngay khi container khởi động chứ không đợi 3 tiếng sau có khách gọi mới nổ).</li>
<li><strong>Góc bảo mật — tuyệt đối không để dữ liệu người dùng tự chọn tên lớp hay tên hàm.</strong> Reflection biến chuỗi văn bản thành lời gọi mã. Lịch sử Java từng trả giá rất đắt vì biến "dữ liệu đầu vào" thành "lời gọi động": chuỗi gadget giải tuần tự hoá (deserialization gadget chain trong Apache Commons Collections, do Frohoff và Lawrence trình bày năm 2015, dẫn tới bộ lọc JEP 290/415) và vụ <strong>Log4Shell</strong> (CVE-2021-44228, tháng 12/2021 — Log4j 2 thực hiện tra cứu JNDI ngay trên chuỗi log chứa dữ liệu người dùng). Trong CTCache, chuỗi khách gửi chỉ được phép tra trong bảng <strong>danh sách cho phép</strong> (<code>bang</code>) đã đăng ký sẵn bằng <code>@Lenh</code> — không bao giờ gọi <code>Class.forName</code> hay <code>getMethod(chuoiKhachGui)</code>.</li>
<li><strong>Checklist review code cho Chương 4:</strong> (1) Mọi vòng quét <code>getDeclaredMethods()</code> đã lọc <code>isBridge() || isSynthetic()</code> chưa? (2) Mọi <code>@SuppressWarnings("unchecked")</code> đã thu hẹp vào đúng một biến/hàm kèm giải thích chưa? (3) Có đoạn mã nào buộc phải thêm <code>--add-opens</code> lên <code>java.base</code> không — nếu có, ghi lý do và mở thẻ theo dõi nâng cấp thư viện? (4) Mọi annotation tự viết cần đọc lúc chạy đã có <code>@Retention(RUNTIME)</code> chưa?</li>
<li><strong>Xử lý tự gọi proxy trong Spring (ví dụ <code>@Transactional</code> gọi nội bộ):</strong> Tách sang một bean/lớp riêng để bên gọi cầm proxy của bên được gọi luôn là cách sửa sạch nhất, vì mã nghiệp vụ không cần biết đến proxy và trách nhiệm được tách rõ ràng. Khi chưa thể tái cấu trúc ngay, Spring có hai lối thoát: <strong>tự inject chính mình</strong> (self-injection — tiêm proxy của chính bean đó bằng <code>@Lazy</code> hoặc <code>ObjectProvider</code>) hoặc gọi <strong><code>AopContext.currentProxy()</code></strong> (cần bật <code>@EnableAspectJAutoProxy(exposeProxy = true)</code> để Spring gắn proxy hiện hành vào <code>ThreadLocal</code>). Cả hai lối thoát này đều chỉ chữa triệu chứng — chúng kéo chi tiết kỹ thuật AOP vào thẳng mã nghiệp vụ, làm test đơn vị khởi tạo bằng <code>new</code> dễ gãy, và giữ nguyên lỗi thiết kế gom hai ranh giới cắt ngang vào cùng một lớp.</li>
<li><strong>Chọn processor lúc biên dịch hay reflection lúc chạy:</strong> Chọn annotation processor (như MapStruct hay <code>KiemTraLenhProcessor</code>) khi luật là cố định và bạn muốn IDE/CI báo lỗi ngay lập tức kèm chi phí quét lúc khởi động bằng 0 (rất thân thiện với biên dịch trước / native image). Chọn reflection + proxy lúc chạy khi cách nối phụ thuộc vào cấu hình, profile hoặc plugin lúc triển khai.</li>
</ul>

<h3>🎤 Phỏng vấn viên sẽ hỏi</h3>
<p>Các câu hỏi cơ bản về generics/AOP đã có ở <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">Chuẩn bị phỏng vấn — 4.5 Câu hỏi Java, OOP và Spring Boot</a>, còn các câu đào sâu từng chủ đề nằm ở bài 4.1–4.3. Dưới đây là bốn <strong>câu hỏi gỡ lỗi tổng hợp</strong> phỏng vấn viên hay đặt ở mức 1–4 năm:</p>
<p><strong>Câu 1 (fresher / 1 năm): "Bạn tự viết annotation <code>@Audit</code> gắn lên một hàm, nhưng lúc chạy <code>method.isAnnotationPresent(Audit.class)</code> luôn trả <code>false</code>. Ba thứ đầu tiên bạn kiểm là gì?"</strong><br>Trả lời mẫu: (1) Quên <code>@Retention(RetentionPolicy.RUNTIME)</code> (mặc định là <code>CLASS</code>, không thấy được bằng reflection lúc chạy); (2) gắn annotation trên phương thức của <code>interface</code> nhưng lại dùng reflection hỏi trên phương thức của lớp cài đặt (hoặc ngược lại); (3) reflection đụng phải bridge method do <code>javac</code> sinh hoặc tra sai kiểu tham số của hàm nạp chồng.<br><em>Câu đào sâu "vì sao": "Làm sao chứng minh <code>javac</code> đã xoá annotation hay vẫn giữ nó trong tệp <code>.class</code>?"</em> — Chạy <code>javap -v</code> lên tệp <code>.class</code>: <code>SOURCE</code> biến mất hoàn toàn, <code>CLASS</code> nằm ở <code>RuntimeInvisibleAnnotations</code>, còn <code>RUNTIME</code> nằm ở <code>RuntimeVisibleAnnotations</code>.<br><em>Lỗi hay gặp:</em> tưởng gắn <code>@Inherited</code> là kéo được annotation của phương thức hoặc từ interface.</p>
<p><strong>Câu 2 (1–2 năm): "Bộ nạp plugin dùng reflection chạy êm trên Java 8, lên Java 21 thì nổ <code>InaccessibleObjectException</code>, và cũng không map được DTO mới viết bằng <code>record</code>. Hai lỗi đó do đâu?"</strong><br>Trả lời mẫu: Từ Java 16–17 (JEP 396/403), hệ thống module áp đóng gói mạnh lên các gói nội bộ như <code>java.base/java.util</code>, chặn reflection sâu trừ khi mở bằng <code>--add-opens</code>; cách sửa tận gốc là bỏ việc chọc vào nội bộ JDK. Còn với <code>record</code>, các trường thành phần là final đáng tin nên <code>Field.set</code> luôn thất bại kể cả sau <code>setAccessible(true)</code> — bộ ánh xạ phải đọc <code>getRecordComponents()</code> rồi gọi canonical constructor.<br><em>Câu đào sâu "vì sao": "Vì sao phải dùng <code>getRecordComponents()</code> thay cho <code>getDeclaredFields()</code>?"</em> — <code>getDeclaredFields()</code> không bảo đảm thứ tự khai báo, còn <code>getRecordComponents()</code> bảo đảm khớp đúng thứ tự tham số của canonical constructor.<br><em>Lỗi hay gặp:</em> nghĩ rằng <code>setAccessible(true)</code> bẻ khoá được mọi trường <code>final</code> trên các bản JDK mới.</p>
<p><strong>Câu 3 (1–2 năm): "Trong một JDK <code>Proxy</code> tự viết, gọi <code>service.batch()</code> bên trong gọi <code>this.saveOne()</code> năm lần nhưng proxy đo giờ/kiểm quyền chỉ thấy mỗi <code>batch()</code> — và khi <code>saveOne()</code> ném ngoại lệ nghiệp vụ thì người gọi lại nhận <code>UndeclaredThrowableException</code>. Giải thích cả hai?"</strong><br>Trả lời mẫu: (1) Trong <code>batch()</code>, <code>this</code> là đối tượng thật chứ không phải <code>$Proxy0</code>, nên <code>this.saveOne()</code> đi vòng qua <code>InvocationHandler</code>; (2) bên trong <code>InvocationHandler.invoke</code>, <code>method.invoke(...)</code> bọc ngoại lệ của hàm đích vào <code>InvocationTargetException</code> — nếu handler quên bắt và ném lại <code>e.getCause()</code>, proxy thấy một checked exception không khai báo trên chữ ký interface nên bọc tiếp thành <code>UndeclaredThrowableException</code>.<br><em>Câu đào sâu "vì sao": "Trong Spring, sửa <code>@Transactional</code> tự gọi nội bộ thế nào, và có ép kiểu JDK proxy sang lớp cài đặt được không?"</em> — Cách sạch nhất là tách sang một bean riêng để lời gọi đi qua proxy (tự inject chính mình hoặc <code>AopContext.currentProxy()</code> kèm <code>exposeProxy = true</code> chỉ là lối thoát chữa triệu chứng). Còn ép <code>$Proxy0</code> sang lớp cài đặt sẽ ném <code>ClassCastException</code> vì proxy JDK kế thừa <code>java.lang.reflect.Proxy</code> và chỉ cài interface.<br><em>Lỗi hay gặp:</em> đổ lỗi cho annotation mà không lần ra <code>this</code> và <code>InvocationTargetException</code>.</p>
<p><strong>Câu 4 (3–4 năm): "Nếu thay <code>Method.invoke</code> trong bộ định tuyến lệnh bằng <code>MethodHandle</code> lưu trong <code>HashMap</code>, mọi lời gọi có nhanh ngang gọi trực tiếp không?"</strong><br>Trả lời mẫu: Không. Điều kiện chính để JIT C2 nội tuyến <code>MethodHandle</code> ngang gọi trực tiếp là bản thân handle phải là hằng số với JIT (<code>static final</code>) cùng kiểu gọi khớp — ngay cả <code>invoke</code> thường cũng có thể được nội tuyến khi handle là hằng (<code>invokeExact</code> chỉ tránh thêm bước thích ứng kiểu <code>asType</code>). Khi rút động từ <code>Map</code> (không phải hằng) thì mất lợi thế gộp hằng, còn <code>invokeWithArguments</code> là đường chậm vì tạo mảng <code>Object[]</code> và thích ứng kiểu mỗi lần gọi — trong khi từ JDK 18 (JEP 416), chính <code>Method.invoke</code> cũng đã uỷ quyền xuống method handle bên dưới. Cần đo bằng JMH trước khi tối ưu, và với máy chủ cache qua mạng thì vài nanosecond chênh lệch điều phối quá nhỏ so với chi phí I/O mạng.<br><em>Câu đào sâu "vì sao": "Vậy vì sao vẫn dùng <code>MethodHandle</code> hay annotation processor?"</em> — <code>MethodHandle</code> kiểm quyền truy cập một lần lúc tra cứu và ném thẳng ngoại lệ gốc không qua <code>InvocationTargetException</code>; còn annotation processor chặn lỗi chữ ký/trùng tên ngay lúc biên dịch và có thể sinh mã điều phối tĩnh không cần reflection lúc chạy.<br><em>Lỗi hay gặp:</em> lặp lại lời khuyên cũ từ thời Java 8 rằng "reflection lúc nào cũng chậm gấp 100 lần và <code>MethodHandle</code> lúc nào cũng miễn phí".</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>java chay/jvc-4-4-lab/01-phieu1-generics.java</code>, sau đó chép ra một bản riêng, xoá dòng <code>@SafeVarargs</code> ở <code>dongGoiSai</code> rồi biên dịch bằng <code>javac -Xlint:unchecked</code> — đọc nguyên văn cảnh báo mà trình biên dịch cố báo cho bạn.</li>
<li>Chạy <code>java chay/jvc-4-4-lab/02-phieu2-reflection.java</code> lần một không có cờ, lần hai kèm <code>--add-opens java.base/java.util=ALL-UNNAMED</code>; xác nhận mục 2b đổi từ <code>InaccessibleObjectException</code> sang in <code>do dai mang nen = 10</code>.</li>
<li>Chép <code>chay/jvc-4-4-lab/05-ctcache-moc4.java</code> rồi thêm một lệnh mới <code>@Lenh(ten = "EXISTS", soDoiSo = 1, moTa = "EXISTS &lt;khoa&gt; : 1 neu ton tai, 0 neu khong")</code> vào <code>KhoLenhCache</code>. Chạy lại và kiểm tra <code>HELP</code> tự hiện <code>EXISTS(1)</code> và lệnh <code>EXISTS ten</code> trả <code>1</code> hoặc <code>0</code>.</li>
<li>Trong <code>chay/jvc-4-4-lab/04-phieu4-processor/LenhDung.java</code>, nhân đôi hàm <code>docKhoa</code> rồi đổi annotation thành <code>@LenhCache(value = "get", soDoiSo = 1)</code>, chạy lại <code>javac -cp build-p4 -processor KiemTraLenhProcessor</code> để thấy trình biên dịch chặn trùng tên không phân biệt hoa thường.</li>
</ol><p><strong>Đạt khi:</strong> (1) <code>javac -Xlint:unchecked</code> in cảnh báo heap pollution ngay ở <code>dongGoiSai</code>; (2) <code>02-phieu2-reflection.java</code> kèm <code>--add-opens</code> in <code>do dai mang nen = 10</code>; (3) bản <code>05-ctcache-moc4.java</code> bạn sửa có <code>EXISTS(1)</code> trong <code>HELP</code> và trả <code>1</code> sau khi <code>SET</code>; (4) <code>KiemTraLenhProcessor</code> báo lỗi biên dịch cho lệnh <code>get</code> trùng tên của bạn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Bridge method (phương thức cầu nối)</span><span class="v">Hàm tổng hợp do <code>javac</code> sinh (cờ <code>ACC_BRIDGE</code>) chứa lệnh <code>checkcast</code> để lớp con generic vẫn ghi đè đúng chữ ký đã xoá kiểu của lớp cha/interface.</span></div>
<div class="kv"><span class="k">Heap pollution (ô nhiễm heap)</span><span class="v">Biến mang kiểu generic nhưng lại trỏ tới đối tượng khác kiểu, thường do raw type hoặc dùng sai <code>@SafeVarargs</code>.</span></div>
<div class="kv"><span class="k">Super type token (siêu thẻ kiểu)</span><span class="v">Lớp con ẩn danh (<code>new TheKieu&lt;List&lt;String&gt;&gt;() {}</code>) giữ nguyên kiểu có tham số cụ thể trong thuộc tính <code>Signature</code> của tệp <code>.class</code>.</span></div>
<div class="kv"><span class="k">Strong encapsulation (đóng gói mạnh)</span><span class="v">Quy định của hệ thống module (JEP 396/403) chặn reflection sâu vào các gói nội bộ JDK trừ khi được mở rõ bằng <code>--add-opens</code>.</span></div>
<div class="kv"><span class="k">RetentionPolicy (mức lưu giữ)</span><span class="v">Thời gian sống của annotation: <code>SOURCE</code> (bỏ khi biên dịch), <code>CLASS</code> (có trong tệp class nhưng ẩn với reflection — mặc định), hoặc <code>RUNTIME</code> (đọc được lúc chạy).</span></div>
<div class="kv"><span class="k">Self-invocation (tự gọi nội bộ)</span><span class="v">Lời gọi <code>this.hamKhac()</code> ngay bên trong đối tượng đích, đi vòng qua mọi proxy JDK hay proxy kế thừa lớp đứng phía trước.</span></div>
<div class="kv"><span class="k">Annotation processor (bộ xử lý chú thích)</span><span class="v">Trình cắm kế thừa <code>AbstractProcessor</code> chạy trong <code>javac</code> lúc biên dịch để kiểm tra luật annotation hoặc sinh mã nguồn trước khi đóng gói bytecode.</span></div>
<div class="kv"><span class="k">MethodHandle (tay cầm phương thức)</span><span class="v">Tham chiếu có kiểu và gọi trực tiếp được tới phương thức, kiểm quyền một lần lúc tra cứu và có thể được JIT nội tuyến khi đặt trong trường <code>static final</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Trình quét reflection phải bỏ qua <code>isBridge() || isSynthetic()</code>, và siêu thẻ kiểu phải được tạo ngay nơi biết kiểu cụ thể — không bọc trong hàm generic với biến kiểu <code>T</code> chưa xác định.</li>
<li>Các trường của <code>record</code> là final đáng tin (khởi tạo qua <code>getRecordComponents()</code> + canonical constructor), và module trên JDK 21 chặn reflection sâu vào <code>java.base</code> nếu không mở rõ.</li>
<li>Annotation đọc lúc chạy bắt buộc có <code>@Retention(RUNTIME)</code>, không tự kế thừa từ interface hay trên phương thức, và proxy luôn bị bỏ qua khi đối tượng thật gọi <code>this.ham()</code>.</li>
<li>Một <code>AbstractProcessor</code> chặn tên lệnh trùng và chữ ký sai ngay trong <code>javac</code> — chi phí lúc chạy bằng 0 và không còn bất ngờ lúc 2 giờ sáng.</li>
<li>CTCache Mốc 4 thay khối <code>switch</code> cứng bằng <code>@Lenh</code> + <code>MethodHandle</code> gắn sẵn lúc khởi động, bọc kho lưu trữ bằng <code>Proxy</code> đo chỉ số, và thêm khoá có kiểu bằng <code>Class&lt;T&gt;</code> cùng <code>TheKieu&lt;T&gt;</code>.</li>
<li>Bước tiếp theo: làm bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-5-quiz">Kiểm tra Chương 4 (4.5, 8 câu)</a>, rồi sang <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-1-exception-chuyen-sau">Chương 5 — Exception, I/O và NIO</a> để gắn máy chủ TCP thật cho CTCache.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-9.html#jls-9.6" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JLS 21 — §9.6 Annotation Interfaces</span><span class="lc-sub">Đặc tả chính thức về mức @Retention mặc định, @Target và vì sao @Inherited chỉ áp dụng ở cấp lớp.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/Proxy.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Java 21 Javadoc — java.lang.reflect.Proxy</span><span class="lc-sub">Hợp đồng chính xác của Proxy.newProxyInstance, InvocationHandler và UndeclaredThrowableException.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.compiler/javax/annotation/processing/package-summary.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Java 21 Javadoc — javax.annotation.processing</span><span class="lc-sub">Tài liệu tham chiếu cho AbstractProcessor, RoundEnvironment và Messager dùng ở Phiếu 4.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/416" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">JEP 416 — Viết lại Core Reflection bằng Method Handles</span><span class="lc-sub">Giải thích vì sao Method.invoke từ JDK 18 chạy trên method handle và ý nghĩa với chi phí điều phối.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/403" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">JEP 403 — Đóng gói mạnh nội bộ JDK</span><span class="lc-sub">Giải thích vì sao đụng vào ArrayList.elementData ném InaccessibleObjectException khi thiếu --add-opens.</span></span>
</a>

</div>
`,
    },
    {
      title: "4.5 — Chapter 4 quiz|||4.5 — Kiểm tra Chương 4",
      slug: "jvc-4-5-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống về bridge method, heap pollution và @SafeVarargs, super type token, reflection với module và record, MethodHandle, @Retention và @Inherited, JDK Proxy tự gọi và AbstractProcessor lúc biên dịch, mỗi câu kèm chương trình chạy thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.5 · Quiz</span>
<h2>Eight questions: can you predict what javac, reflection and proxies really do?</h2>
<p class="lead">Chapter 4 peeled back the four mechanisms behind Spring, Jackson and JUnit: generics after erasure, reflection and MethodHandle, annotations and JDK dynamic proxies, plus compile-time annotation processors. These eight situation questions follow the lesson order (4.1 to 4.3, plus lab 4.4): read the code or output, pick your answer, then check the explanation. Every question is backed by a real JDK 21 program and output in the course folder so you can run it yourself.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can explain why a generic subclass carries a synthetic bridge method in bytecode and why a raw-type call throws <code>ClassCastException</code> on the class declaration line (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-1-generics-chuyen-sau">lesson 4.1</a>).</li>
<li>I know why <code>@SafeVarargs</code> silences compiler warnings without adding runtime checks, and how generic varargs can still cause heap pollution or an <code>Object[]</code> cast failure (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-1-generics-chuyen-sau">lesson 4.1</a>).</li>
<li>I can tell when a super type token recovers a concrete <code>ParameterizedType</code> and when wrapping it in a generic helper only yields a <code>TypeVariable</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-1-generics-chuyen-sau">lesson 4.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-4-lab">lab 4.4</a>).</li>
<li>I can distinguish JDK module encapsulation (<code>InaccessibleObjectException</code>, opened with <code>--add-opens</code>) from a <code>record</code> trusted final field (<code>IllegalAccessException</code> even with <code>setAccessible(true)</code>) (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-2-reflection-methodhandle">lesson 4.2</a>).</li>
<li>I know that <code>Method.invoke</code> wraps target exceptions in <code>InvocationTargetException</code>, whereas <code>MethodHandle.invokeExact</code> throws them unwrapped and demands an exact call-site signature (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-2-reflection-methodhandle">lesson 4.2</a>).</li>
<li>I can predict what happens when an annotation omits <code>@Retention</code>, when <code>@Inherited</code> sits on an interface, when a JDK proxy self-invokes through <code>this</code>, and when an <code>AbstractProcessor</code> checks a <code>SOURCE</code> annotation inside <code>javac</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-3-annotation-proxy">lesson 4.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-4-lab">lab 4.4</a>).</li>
</ul>
<p>Time limit 12 minutes, 8 questions, 1 point each. Aim for 7/8; if you score 6 or less, reopen the lesson named in the explanation of every missed question, run the program in <code>chay/jvc-4-5-quiz/</code>, and inspect the output line by line.</p>
<h3>Which question tests which lesson</h3>
<table>
<thead><tr><th>Question</th><th>Lesson</th><th>Topic</th></tr></thead>
<tbody>
<tr><td>1</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-1-generics-chuyen-sau">4.1</a></td><td>Bridge method in bytecode and raw-type <code>ClassCastException</code> stack frame</td></tr>
<tr><td>2</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-1-generics-chuyen-sau">4.1</a></td><td>Generic varargs, <code>@SafeVarargs</code> as a promise, heap pollution and leaking <code>T[]</code></td></tr>
<tr><td>3</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-1-generics-chuyen-sau">4.1</a></td><td>Super type token: anonymous subclass <code>{}</code> vs direct <code>new</code> vs generic helper <code>&lt;E&gt;</code></td></tr>
<tr><td>4</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-2-reflection-methodhandle">4.2</a></td><td>Reflection <code>setAccessible</code> on normal <code>final</code>, <code>record</code> trusted final, and <code>java.base</code> with <code>--add-opens</code></td></tr>
<tr><td>5</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-2-reflection-methodhandle">4.2</a></td><td><code>Method.invoke</code> vs <code>MethodHandle.invokeExact</code> / <code>invoke</code>: exception wrapping and strict signature</td></tr>
<tr><td>6</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-3-annotation-proxy">4.3</a></td><td>Default <code>RetentionPolicy.CLASS</code> (<code>RuntimeInvisibleAnnotations</code>) and <code>@Inherited</code> on class vs interface</td></tr>
<tr><td>7</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-3-annotation-proxy">4.3</a></td><td>JDK <code>Proxy</code>: self-invocation through <code>this</code> bypassing the handler, and casting to the concrete class</td></tr>
<tr><td>8</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-3-annotation-proxy">4.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-4-lab">4.4</a></td><td><code>AbstractProcessor</code> checking <code>RetentionPolicy.SOURCE</code> at compile time vs <code>-proc:none</code> and runtime</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — the most-missed question: forgetting that default <code>@Retention</code> is <code>CLASS</code> and <code>@Inherited</code> ignores interfaces.</strong> In question 6, omitting <code>@Retention</code> produces zero compile errors and zero runtime exceptions: <code>javac</code> writes the annotation into <code>RuntimeInvisibleAnnotations</code> in the <code>.class</code> file, and <code>getAnnotation(...)</code> quietly returns <code>null</code>. Likewise, putting <code>@Inherited</code> on an interface compiles cleanly, yet every implementing class still returns <code>null</code> from <code>getAnnotation(...)</code>. Silent failure is what makes it dangerous in a custom DI or logging interceptor: your code runs, nothing crashes, and the rule is simply skipped. How to avoid it: always declare <code>@Retention(RetentionPolicy.RUNTIME)</code> for runtime-scanned annotations, verify with <code>javap -v</code> when a scan comes up empty, and walk <code>getInterfaces()</code> explicitly if interface annotations must count.</p></div>
<h3>The chapter in one line</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lesson 4.1</span><span class="lz-t">Generics beyond PECS</span><span class="lz-d">Bridge methods, reifiable types, varargs heap pollution, recursive bounds, super type tokens.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 4.2</span><span class="lz-t">Reflection and MethodHandle</span><span class="lz-d">Class/Field/Method, module strong encapsulation, record trusted finals, MethodHandle and VarHandle.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 4.3</span><span class="lz-t">Annotations and proxies</span><span class="lz-d">Retention policies, runtime scanning, JDK dynamic proxy, self-invocation, compile-time processors.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 4.4</span><span class="lz-t">Lab and milestone 4</span><span class="lz-d">Four debugging tickets plus annotation-driven commands and typed cache keys for CTCache.</span></div>
</div>
<h3>One shared question behind all eight</h3>
<p>Every question in this quiz asks the same underlying thing: <strong>what survives from your Java source file into the <code>.class</code> file, and what does the JVM enforce at runtime</strong>. Type arguments disappear from objects but remain in a subclass <code>Signature</code>; <code>@SafeVarargs</code> (even though it carries <code>@Retention(RetentionPolicy.RUNTIME)</code> and stays readable via reflection) only silences <code>javac</code> warnings and adds no runtime check; only <code>SOURCE</code> annotations (such as <code>@Override</code> or <code>@SuppressWarnings</code>) are discarded after <code>javac</code>, yet live inside it long enough for an <code>AbstractProcessor</code>; <code>CLASS</code> annotations live in bytecode but stay invisible to reflection; module rules and <code>record</code> trusted finals are enforced by the JVM; and a JDK proxy intercepts only calls entering from outside through the interface.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Java source</span><span class="lz-v">Generics, <code>@SafeVarargs</code>, <code>@Retention(SOURCE/CLASS/RUNTIME)</code>, <code>record</code>, interfaces</span></div>
<div class="lz-layer"><span class="lz-k">javac compile time</span><span class="lz-v">Type erasure, synthetic bridge methods, <code>Signature</code> attribute, <code>AbstractProcessor</code> (unless <code>-proc:none</code>)</span></div>
<div class="lz-layer"><span class="lz-k">.class metadata</span><span class="lz-v"><code>RuntimeVisibleAnnotations</code> vs <code>RuntimeInvisibleAnnotations</code>, erased descriptors, module descriptors</span></div>
<div class="lz-layer"><span class="lz-k">JVM runtime</span><span class="lz-v"><code>checkcast</code>, strong encapsulation (<code>--add-opens</code>), trusted final checks, <code>MethodHandle</code>, <code>$ProxyN</code> vs <code>this</code></span></div>
</div>
<p>Below are the source code and real outputs of all eight questions, in order from 1 to 8 (every program lives in <code>chay/jvc-4-5-quiz/</code>; re-run everything with <code>sh chay/jvc-4-5-quiz/chay.sh</code>). Programs 1 to 7 run with single-file launch (<code>java Name.java</code>); question 4 runs both without flags and with <code>--add-opens java.base/java.lang=ALL-UNNAMED</code>; question 6 also checks bytecode with <code>javap -v</code>; question 8 compiles a tiny annotation processor with <code>javac</code>. All outputs were copied from real runs on the author machine (JDK 21.0.9, macOS arm64, 10 cores): running on JDK 21 will produce the same results, whereas other JDK versions may differ — especially question 4 from JDK 26 onward (JEP 500 begins warning when mutating <code>final</code> fields via reflection), as well as details like line 12 in question 1 or <code>InaccessibleObjectException</code> in question 4 across different <code>javac</code>/JDK releases.</p>
<p><strong>Question 1</strong> — <code>ChuyenChuoi</code> extends <code>BoChuyen&lt;String&gt;</code> and overrides <code>void nap(String s)</code>. Command: <code>java chay/jvc-4-5-quiz/01-bridge-method.java</code></p>
<pre><code class="language-java">import java.lang.reflect.Method;
import java.util.Arrays;
import java.util.Comparator;

class Cau01Bridge {
    static class BoChuyen&lt;T&gt; {
        void nap(T v) {
            System.out.println("BoChuyen.nap: " + v);
        }
    }

    static class ChuyenChuoi extends BoChuyen&lt;String&gt; {
        @Override
        void nap(String s) {
            System.out.println("ChuyenChuoi.nap: " + s.toUpperCase());
        }
    }

    @SuppressWarnings({"rawtypes", "unchecked"})
    public static void main(String[] args) {
        Method[] ds = ChuyenChuoi.class.getDeclaredMethods();
        Arrays.sort(ds, Comparator.comparing(m -&gt; m.getParameterTypes()[0].getSimpleName()));
        System.out.println("so ham nap trong ChuyenChuoi = " + ds.length);
        for (Method m : ds) {
            System.out.println("  " + m.getName() + "(" + m.getParameterTypes()[0].getSimpleName()
                    + ") bridge=" + m.isBridge() + ", synthetic=" + m.isSynthetic());
        }
        BoChuyen raw = new ChuyenChuoi();
        try {
            raw.nap(123);
        } catch (ClassCastException e) {
            StackTraceElement top = e.getStackTrace()[0];
            System.out.println("loi: " + e.getClass().getSimpleName());
            System.out.println("khung dinh: " + top.getClassName() + "." + top.getMethodName()
                    + " (dong " + top.getLineNumber() + ")");
        }
    }
}</code></pre>
<div class="out">so ham nap trong ChuyenChuoi = 2
  nap(Object) bridge=true, synthetic=true
  nap(String) bridge=false, synthetic=false
loi: ClassCastException
khung dinh: Cau01Bridge$ChuyenChuoi.nap (dong 12)</div>
<p>Line 12 is the class declaration <code>static class ChuyenChuoi extends BoChuyen&lt;String&gt;</code> — the unmistakable fingerprint of a synthetic bridge method throwing <code>ClassCastException</code>.</p>
<p><strong>Question 2</strong> — Both <code>phaKieu</code> and <code>deLo</code> carry <code>@SafeVarargs</code>, so <code>javac -Xlint:unchecked</code> prints zero warnings. Command: <code>java chay/jvc-4-5-quiz/02-varargs-heap.java</code></p>
<pre><code class="language-java">import java.util.List;

class Cau02VarargsHeap {
    // @SafeVarargs silences unchecked warnings, but the body still causes heap pollution
    @SafeVarargs
    static void phaKieu(List&lt;String&gt;... nhom) {
        System.out.println("kieu mang varargs luc chay = " + nhom.getClass().getName());
        Object[] mang = nhom;
        mang[0] = List.of(999);          // no error here (List is an Object, array is List[])
        String dau = nhom[0].get(0);     // ClassCastException blows up here!
        System.out.println(dau);
    }

    // Exposing the T... array is also unsafe: T[] erases to Object[]
    @SafeVarargs
    static &lt;T&gt; T[] deLo(T... thamSo) {
        return thamSo;
    }

    static &lt;T&gt; T[] goiDeLo(T a, T b) {
        return deLo(a, b);               // returns Object[], not String[]
    }

    public static void main(String[] args) {
        try {
            phaKieu(List.of("ha-noi"), List.of("da-nang"));
        } catch (ClassCastException e) {
            System.out.println("1. phaKieu  -&gt; " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }
        try {
            String[] ds = goiDeLo("a", "b");
            System.out.println(ds.length);
        } catch (ClassCastException e) {
            System.out.println("2. goiDeLo  -&gt; " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }
}</code></pre>
<div class="out">kieu mang varargs luc chay = [Ljava.util.List;
1. phaKieu  -&gt; ClassCastException: class java.lang.Integer cannot be cast to class java.lang.String (java.lang.Integer and java.lang.String are in module java.base of loader 'bootstrap')
2. goiDeLo  -&gt; ClassCastException: class [Ljava.lang.Object; cannot be cast to class [Ljava.lang.String; ([Ljava.lang.Object; and [Ljava.lang.String; are in module java.base of loader 'bootstrap')</div>
<p>Even with zero compiler warnings under <code>-Xlint:unchecked</code>, both calls fail at runtime because <code>@SafeVarargs</code> adds no safety check at all.</p>
<p><strong>Question 3</strong> — Three ways to construct a super type token <code>NhanKieu&lt;T&gt;</code>. Command: <code>java chay/jvc-4-5-quiz/03-type-token.java</code></p>
<pre><code class="language-java">import java.lang.reflect.ParameterizedType;
import java.lang.reflect.Type;
import java.util.ArrayList;
import java.util.Map;

class Cau03TypeToken {
    static class NhanKieu&lt;T&gt; {
        String moTa() {
            Type cha = getClass().getGenericSuperclass();
            if (cha instanceof ParameterizedType pt) {
                Type arg = pt.getActualTypeArguments()[0];
                return "ParameterizedType -&gt; " + arg.getTypeName() + " (" + arg.getClass().getSimpleName() + ")";
            }
            return "khong phai ParameterizedType -&gt; " + cha.getTypeName();
        }
    }

    static &lt;E&gt; NhanKieu&lt;E&gt; bocTrongHam() {
        return new NhanKieu&lt;E&gt;() {};
    }

    public static void main(String[] args) {
        boolean cungLop = new ArrayList&lt;String&gt;().getClass() == new ArrayList&lt;Integer&gt;().getClass();
        System.out.println("ArrayList&lt;String&gt;.class == ArrayList&lt;Integer&gt;.class: " + cungLop);

        NhanKieu&lt;Map&lt;String, Integer&gt;&gt; a = new NhanKieu&lt;Map&lt;String, Integer&gt;&gt;() {};
        NhanKieu&lt;Map&lt;String, Integer&gt;&gt; b = new NhanKieu&lt;Map&lt;String, Integer&gt;&gt;();
        NhanKieu&lt;Map&lt;String, Integer&gt;&gt; c = bocTrongHam();

        System.out.println("A (lop an danh {}) : " + a.moTa());
        System.out.println("B (new truc tiep)  : " + b.moTa());
        System.out.println("C (bocTrongHam&lt;E&gt;) : " + c.moTa());
    }
}</code></pre>
<div class="out">ArrayList&lt;String&gt;.class == ArrayList&lt;Integer&gt;.class: true
A (lop an danh {}) : ParameterizedType -&gt; java.util.Map&lt;java.lang.String, java.lang.Integer&gt; (ParameterizedTypeImpl)
B (new truc tiep)  : khong phai ParameterizedType -&gt; java.lang.Object
C (bocTrongHam&lt;E&gt;) : ParameterizedType -&gt; E (TypeVariableImpl)</div>
<p>Only case A captures the concrete type arguments in the anonymous subclass's <code>Signature</code> attribute.</p>
<p><strong>Question 4</strong> — Reflection <code>setAccessible(true)</code> on a normal <code>final</code> field, a <code>record</code> component, and JDK internal <code>String.value</code>, without and with <code>--add-opens</code>. Command: <code>java chay/jvc-4-5-quiz/04-reflection-module-record.java</code> and <code>java --add-opens java.base/java.lang=ALL-UNNAMED chay/jvc-4-5-quiz/04-reflection-module-record.java</code></p>
<pre><code class="language-java">import java.lang.reflect.Field;

class Cau04ReflectionModuleRecord {
    static class TheSinhVien {
        private final String ma;
        TheSinhVien(String ma) { this.ma = ma; }
        String ma() { return ma; }
    }

    record BienLai(String ma, int tien) {}

    public static void main(String[] args) throws Exception {
        // 1. private final field of an ordinary class
        TheSinhVien sv = new TheSinhVien("SE1801");
        Field fLop = TheSinhVien.class.getDeclaredField("ma");
        fLop.setAccessible(true);
        fLop.set(sv, "SE9999");
        System.out.println("1. class private final : sau set = " + sv.ma());

        // 2. final component field of a record (trusted final)
        BienLai bl = new BienLai("BL01", 50000);
        Field fRec = BienLai.class.getDeclaredField("tien");
        fRec.setAccessible(true);
        try {
            fRec.setInt(bl, 99999);
            System.out.println("2. record final        : sau set = " + bl.tien());
        } catch (Exception e) {
            System.out.println("2. record final        : " + e.getClass().getSimpleName());
        }

        // 3. private field inside java.base (String.value)
        Field fJdk = String.class.getDeclaredField("value");
        try {
            fJdk.setAccessible(true);
            byte[] bytes = (byte[]) fJdk.get("Java21");
            System.out.println("3. String.value (JDK)  : doc duoc, do dai = " + bytes.length);
        } catch (Exception e) {
            System.out.println("3. String.value (JDK)  : " + e.getClass().getSimpleName());
        }
    }
}</code></pre>
<div class="out">--- Mac dinh (khong --add-opens) ---
1. class private final : sau set = SE9999
2. record final        : IllegalAccessException
3. String.value (JDK)  : InaccessibleObjectException
--- Co --add-opens java.base/java.lang=ALL-UNNAMED ---
1. class private final : sau set = SE9999
2. record final        : IllegalAccessException
3. String.value (JDK)  : doc duoc, do dai = 6</div>
<p>Notice that <code>--add-opens</code> unlocks <code>String.value</code> across module boundaries, but never lets reflection mutate a <code>record</code>'s trusted final field.</p>
<p><strong>Question 5</strong> — Comparing <code>Method.invoke</code>, <code>MethodHandle.invokeExact</code>, and <code>MethodHandle.invoke</code>. Command: <code>java chay/jvc-4-5-quiz/05-method-vs-handle.java</code></p>
<pre><code class="language-java">import java.lang.invoke.MethodHandle;
import java.lang.invoke.MethodHandles;
import java.lang.invoke.MethodType;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;

class Cau05MethodVsHandle {
    static int chia(int a, int b) {
        if (b == 0) throw new IllegalArgumentException("chia cho 0");
        return a / b;
    }

    public static void main(String[] args) throws Throwable {
        Method m = Cau05MethodVsHandle.class.getDeclaredMethod("chia", int.class, int.class);
        MethodHandle mh = MethodHandles.lookup().findStatic(
                Cau05MethodVsHandle.class, "chia", MethodType.methodType(int.class, int.class, int.class));

        // 1. Method.invoke when the target throws
        try {
            m.invoke(null, 10, 0);
        } catch (Exception e) {
            System.out.println("1. Method.invoke(10,0)        -&gt; " + e.getClass().getSimpleName()
                    + " (cause=" + (e.getCause() == null ? "null" : e.getCause().getClass().getSimpleName()) + ")");
        }

        // 2. MethodHandle.invokeExact when the target throws
        try {
            int kq = (int) mh.invokeExact(10, 0);
            System.out.println(kq);
        } catch (Exception e) {
            System.out.println("2. MethodHandle.invokeExact   -&gt; " + e.getClass().getSimpleName()
                    + " (" + e.getMessage() + ")");
        }

        // 3. invokeExact with mismatched return type (Object instead of int)
        try {
            Object kq = mh.invokeExact(10, 2);
            System.out.println(kq);
        } catch (Throwable t) {
            System.out.println("3. invokeExact kieu Object    -&gt; " + t.getClass().getSimpleName());
        }

        // 4. invoke adapts and boxes int into Integer -&gt; Object
        Object kq = mh.invoke(10, 2);
        System.out.println("4. invoke kieu Object         -&gt; " + kq + " (" + kq.getClass().getSimpleName() + ")");
    }
}</code></pre>
<div class="out">1. Method.invoke(10,0)        -&gt; InvocationTargetException (cause=IllegalArgumentException)
2. MethodHandle.invokeExact   -&gt; IllegalArgumentException (chia cho 0)
3. invokeExact kieu Object    -&gt; WrongMethodTypeException
4. invoke kieu Object         -&gt; 5 (Integer)</div>
<p>Two habits to take away: unwrap <code>InvocationTargetException</code> on <code>Method.invoke</code>, and check exact call-site types whenever you use <code>invokeExact</code>.</p>
<p><strong>Question 6</strong> — Default <code>@Retention</code> (<code>CLASS</code>) and <code>@Inherited</code> on a superclass versus an interface. Command: <code>java chay/jvc-4-5-quiz/06-retention-inherited.java</code> and <code>javap -v</code> on <code>DonCoBan.class</code></p>
<pre><code class="language-java">import java.lang.annotation.Inherited;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;

class Cau06RetentionInherited {
    // No @Retention -&gt; defaults to RetentionPolicy.CLASS
    @interface KhongGhiRetention {}

    @Inherited
    @Retention(RetentionPolicy.RUNTIME)
    @interface CoKeThua {}

    @KhongGhiRetention
    static class DonCoBan {}

    @CoKeThua
    static class KhoCha {}
    static class KhoCon extends KhoCha {}

    @CoKeThua
    interface CongThanhToan {}
    static class CongMomo implements CongThanhToan {}

    public static void main(String[] args) {
        System.out.println("DonCoBan @KhongGhiRetention : " + (DonCoBan.class.getAnnotation(KhongGhiRetention.class) != null));
        System.out.println("KhoCon   @CoKeThua (tu cha) : " + (KhoCon.class.getAnnotation(CoKeThua.class) != null));
        System.out.println("CongMomo @CoKeThua (tu itf) : " + (CongMomo.class.getAnnotation(CoKeThua.class) != null));
    }
}</code></pre>
<div class="out">DonCoBan @KhongGhiRetention : false
KhoCon   @CoKeThua (tu cha) : true
CongMomo @CoKeThua (tu itf) : false</div>
<p>Running <code>javap -v</code> on the compiled <code>Cau06RetentionInherited$DonCoBan.class</code> confirms the annotation is still present in bytecode, just invisible at runtime:</p>
<div class="out">RuntimeInvisibleAnnotations:
  0: #14()
    Cau06RetentionInherited$KhongGhiRetention</div>
<p><strong>Question 7</strong> — JDK dynamic proxy self-invocation via <code>this</code> and casting <code>$ProxyN</code> to the implementation class. Command: <code>java chay/jvc-4-5-quiz/07-proxy-self-call.java</code></p>
<pre><code class="language-java">import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Proxy;
import java.util.ArrayList;
import java.util.List;

class Cau07ProxySelfCall {
    interface DichVuGui {
        void guiMot(String ten);
        void guiNhieu(String... ds);
    }

    static class DichVuGuiThat implements DichVuGui {
        @Override
        public void guiMot(String ten) {
            System.out.println("  [that] gui cho " + ten);
        }

        @Override
        public void guiNhieu(String... ds) {
            for (String ten : ds) {
                this.guiMot(ten); // self-call via this -&gt; bypasses the proxy
            }
        }
    }

    public static void main(String[] args) {
        DichVuGui target = new DichVuGuiThat();
        List&lt;String&gt; daChan = new ArrayList&lt;&gt;();

        DichVuGui proxy = (DichVuGui) Proxy.newProxyInstance(
                DichVuGui.class.getClassLoader(),
                new Class&lt;?&gt;[]{DichVuGui.class},
                (p, method, a) -&gt; {
                    daChan.add(method.getName());
                    try {
                        return method.invoke(target, a);
                    } catch (InvocationTargetException e) {
                        throw e.getCause();
                    }
                });

        proxy.guiNhieu("an", "binh");
        System.out.println("proxy da chan (" + daChan.size() + " lan): " + daChan);
        System.out.println("proxy instanceof DichVuGui     : " + (proxy instanceof DichVuGui));
        System.out.println("proxy instanceof DichVuGuiThat : " + (proxy instanceof DichVuGuiThat));
        try {
            DichVuGuiThat ep = (DichVuGuiThat) proxy;
            System.out.println(ep);
        } catch (ClassCastException e) {
            System.out.println("ep (DichVuGuiThat) proxy       : " + e.getClass().getSimpleName());
        }
    }
}</code></pre>
<div class="out">  [that] gui cho an
  [that] gui cho binh
proxy da chan (1 lan): [guiNhieu]
proxy instanceof DichVuGui     : true
proxy instanceof DichVuGuiThat : false
ep (DichVuGuiThat) proxy       : ClassCastException</div>
<p>Both lines of output prove the proxy sits outside the real target and implements only the interface, never extending the target class.</p>
<p><strong>Question 8</strong> — A compile-time <code>AbstractProcessor</code> checking a <code>RetentionPolicy.SOURCE</code> annotation <code>@TacVu</code>, compared with <code>-proc:none</code> and runtime reflection. Files in <code>chay/jvc-4-5-quiz/08-processor/</code>.</p>
<pre><code class="language-java">// TacVu.java
@Retention(RetentionPolicy.SOURCE)
@Target(ElementType.METHOD)
public @interface TacVu {}

// KiemTacVuProcessor.java (core check inside process)
for (Element e : roundEnv.getElementsAnnotatedWith(TacVu.class)) {
    ExecutableElement ham = (ExecutableElement) e;
    if (!ham.getParameters().isEmpty()) {
        processingEnv.getMessager().printMessage(
                Diagnostic.Kind.ERROR,
                "Ham @TacVu khong duoc nhan tham so",
                ham);
    }
}

// TacVuSai.java:  @TacVu public void donDep(String ten) { ... }
// TacVuDung.java: @TacVu public void donDep() { ... }</code></pre>
<div class="out">--- 1. javac -processor KiemTacVuProcessor TacVuSai.java ---
chay/jvc-4-5-quiz/08-processor/TacVuSai.java:3: error: Ham @TacVu khong duoc nhan tham so
    public void donDep(String ten) {
                ^
1 error
exit = 1
--- 2. javac -proc:none TacVuSai.java ---
exit = 0
--- 3. javac -processor KiemTacVuProcessor TacVuDung.java &amp;&amp; java TacVuDung ---
compile exit = 0
getAnnotation(TacVu.class) luc chay = null</div>
<p>Because the processor runs inside <code>javac</code>, <code>SOURCE</code> retention is completely visible at compile time and leaves zero footprint at runtime.</p>
<p>Next: Chapter 5 opens with <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-1-exception-chuyen-sau">lesson 5.1</a> — exceptions in depth: stack trace cost, suppressed exceptions, <code>finally</code> traps, and exceptions silently swallowed in thread pools.</p>
<p>📌 Read on in the official specifications and Javadoc behind these questions:</p>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">JLS SE 21 — Chapter 4: Types, Values, and Variables</span><span class="lc-sub">Type erasure, reifiable types, heap pollution and type variables behind questions 1 to 3.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/package-summary.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc: java.lang.reflect</span><span class="lc-sub">Field, Method, setAccessible, InaccessibleObjectException and InvocationTargetException (questions 4 and 5).</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/package-summary.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc: java.lang.invoke</span><span class="lc-sub">MethodHandle, invokeExact versus invoke, and WrongMethodTypeException (question 5).</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/Proxy.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc: java.lang.reflect.Proxy</span><span class="lc-sub">Rules of generated dynamic proxy classes and InvocationHandler dispatch (question 7).</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.compiler/javax/annotation/processing/package-summary.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc: javax.annotation.processing</span><span class="lc-sub">Compile-time annotation processing with AbstractProcessor and RoundEnvironment (questions 6 and 8).</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.5 · Kiểm tra</span>
<h2>Tám câu: bạn đoán được javac, reflection và proxy thật sự làm gì không?</h2>
<p class="lead">Chương 4 mở nắp bốn cơ chế đứng sau Spring, Jackson và JUnit: generics sau xoá kiểu (type erasure), reflection và MethodHandle, annotation và JDK dynamic proxy (proxy động), cùng annotation processor (bộ xử lý annotation) lúc biên dịch. Tám câu tình huống này theo đúng thứ tự bài (4.1 đến 4.3, kèm lab 4.4): đọc mã hoặc output, chọn đáp án, rồi đối chiếu lời giải thích. Mỗi câu đều có chương trình chạy thật trên JDK 21 và output thật trong thư mục khoá để bạn tự kiểm chứng.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi giải thích được vì sao lớp con generic có thêm bridge method (hàm cầu nối) tổng hợp trong bytecode và vì sao gọi qua kiểu thô lại ném <code>ClassCastException</code> ngay dòng khai báo lớp (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-1-generics-chuyen-sau">bài 4.1</a>).</li>
<li>Tôi hiểu vì sao <code>@SafeVarargs</code> chỉ tắt cảnh báo biên dịch chứ không thêm phép kiểm lúc chạy, và cách varargs generic vẫn gây heap pollution (ô nhiễm heap) hoặc lỗi ép <code>Object[]</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-1-generics-chuyen-sau">bài 4.1</a>).</li>
<li>Tôi phân biệt được khi nào super type token (thẻ kiểu siêu lớp) lấy lại được <code>ParameterizedType</code> cụ thể và khi nào gói nó trong hàm generic chỉ trả về biến kiểu <code>TypeVariable</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-1-generics-chuyen-sau">bài 4.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-4-lab">lab 4.4</a>).</li>
<li>Tôi phân biệt được đóng gói mạnh (strong encapsulation) của module JDK (<code>InaccessibleObjectException</code>, mở bằng <code>--add-opens</code>) với trường final tin cậy (trusted final) của <code>record</code> (<code>IllegalAccessException</code> kể cả sau <code>setAccessible(true)</code>) (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-2-reflection-methodhandle">bài 4.2</a>).</li>
<li>Tôi biết <code>Method.invoke</code> bọc ngoại lệ của hàm đích vào <code>InvocationTargetException</code>, còn <code>MethodHandle.invokeExact</code> ném thẳng không bọc và đòi chữ ký khớp chính xác tại điểm gọi (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-2-reflection-methodhandle">bài 4.2</a>).</li>
<li>Tôi đoán được chuyện xảy ra khi annotation quên <code>@Retention</code>, khi <code>@Inherited</code> đặt trên interface, khi JDK proxy tự gọi (self-invocation) qua <code>this</code>, và khi <code>AbstractProcessor</code> kiểm tra annotation <code>SOURCE</code> ngay trong <code>javac</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-3-annotation-proxy">bài 4.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-4-lab">lab 4.4</a>).</li>
</ul>
<p>Thời gian 12 phút, 8 câu, mỗi câu 1 điểm. Hãy nhắm 7/8; nếu được 6 điểm trở xuống, mở lại bài ghi trong lời giải thích của từng câu sai, chạy lại chương trình trong <code>chay/jvc-4-5-quiz/</code> rồi đối chiếu output từng dòng.</p>
<h3>Câu nào kiểm bài nào</h3>
<table>
<thead><tr><th>Câu</th><th>Bài</th><th>Chủ đề</th></tr></thead>
<tbody>
<tr><td>1</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-1-generics-chuyen-sau">4.1</a></td><td>Bridge method trong bytecode và khung ngăn xếp <code>ClassCastException</code> khi gọi kiểu thô</td></tr>
<tr><td>2</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-1-generics-chuyen-sau">4.1</a></td><td>Varargs generic, <code>@SafeVarargs</code> chỉ là lời hứa, heap pollution và làm lộ <code>T[]</code></td></tr>
<tr><td>3</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-1-generics-chuyen-sau">4.1</a></td><td>Super type token: lớp ẩn danh <code>{}</code> so với <code>new</code> trực tiếp và hàm bọc <code>&lt;E&gt;</code></td></tr>
<tr><td>4</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-2-reflection-methodhandle">4.2</a></td><td>Reflection <code>setAccessible</code> trên <code>final</code> lớp thường, <code>record</code> final tin cậy và <code>java.base</code> với <code>--add-opens</code></td></tr>
<tr><td>5</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-2-reflection-methodhandle">4.2</a></td><td><code>Method.invoke</code> so với <code>MethodHandle.invokeExact</code> / <code>invoke</code>: bọc lỗi và chữ ký chặt</td></tr>
<tr><td>6</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-3-annotation-proxy">4.3</a></td><td>Mặc định <code>RetentionPolicy.CLASS</code> (<code>RuntimeInvisibleAnnotations</code>) và <code>@Inherited</code> trên lớp cha so với interface</td></tr>
<tr><td>7</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-3-annotation-proxy">4.3</a></td><td>JDK <code>Proxy</code>: tự gọi qua <code>this</code> bỏ qua handler, và ép kiểu sang lớp cài đặt cụ thể</td></tr>
<tr><td>8</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-3-annotation-proxy">4.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-4-lab">4.4</a></td><td><code>AbstractProcessor</code> kiểm tra <code>RetentionPolicy.SOURCE</code> lúc biên dịch so với <code>-proc:none</code> và lúc chạy</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — câu hay sai nhất: quên rằng <code>@Retention</code> mặc định là <code>CLASS</code> và <code>@Inherited</code> bỏ qua interface.</strong> Ở câu 6, bỏ trống <code>@Retention</code> không hề gây lỗi biên dịch hay ngoại lệ lúc chạy: <code>javac</code> vẫn ghi annotation vào mục <code>RuntimeInvisibleAnnotations</code> của tệp <code>.class</code>, còn <code>getAnnotation(...)</code> lúc chạy lặng lẽ trả về <code>null</code>. Tương tự, gắn <code>@Inherited</code> lên interface biên dịch hoàn toàn bình thường, nhưng mọi lớp hiện thực nó vẫn nhận <code>null</code> khi gọi <code>getAnnotation(...)</code>. Chính sự im lặng đó mới nguy hiểm trong DI container hoặc bộ chặn ghi log tự viết: chương trình vẫn chạy, không sập, chỉ là quy tắc bị bỏ qua hoàn toàn. Cách tránh: luôn ghi rõ <code>@Retention(RetentionPolicy.RUNTIME)</code> cho annotation đọc lúc chạy, kiểm tra bằng <code>javap -v</code> khi quét thấy rỗng, và tự duyệt <code>getInterfaces()</code> nếu cần đọc annotation từ interface.</p></div>
<h3>Ôn mạch chương trong một dòng</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bài 4.1</span><span class="lz-t">Generics vượt qua PECS</span><span class="lz-d">Bridge method, kiểu reifiable, heap pollution qua varargs, cận đệ quy, super type token.</span></div>
<div class="lz-step"><span class="lz-k">Bài 4.2</span><span class="lz-t">Reflection và MethodHandle</span><span class="lz-d">Class/Field/Method, đóng gói mạnh module, record final tin cậy, MethodHandle và VarHandle.</span></div>
<div class="lz-step"><span class="lz-k">Bài 4.3</span><span class="lz-t">Annotation và proxy</span><span class="lz-d">Mức Retention, quét lúc chạy, JDK dynamic proxy, tự gọi qua this, processor lúc biên dịch.</span></div>
<div class="lz-step"><span class="lz-k">Bài 4.4</span><span class="lz-t">Lab và mốc dự án 4</span><span class="lz-d">Bốn phiếu gỡ lỗi tổng hợp, kèm lệnh khai báo bằng annotation và khoá có kiểu cho CTCache.</span></div>
</div>
<h3>Một câu hỏi chung đứng sau cả tám câu</h3>
<p>Cả tám câu đều xoay quanh một câu hỏi gốc: <strong>thứ gì đi tiếp từ tệp mã nguồn Java vào tệp <code>.class</code>, và thứ gì JVM cưỡng chế lúc chạy</strong>. Đối số kiểu bị xoá khỏi đối tượng nhưng còn lại trong thuộc tính <code>Signature</code> của lớp con; <code>@SafeVarargs</code> (dù khai báo <code>@Retention(RetentionPolicy.RUNTIME)</code> và vẫn đọc được bằng reflection) chỉ tắt cảnh báo của <code>javac</code>, không thêm phép kiểm nào lúc chạy; chỉ annotation <code>SOURCE</code> (như <code>@Override</code>, <code>@SuppressWarnings</code>) mới bị bỏ sau <code>javac</code>, nhưng vẫn sống đủ lâu bên trong <code>javac</code> cho <code>AbstractProcessor</code>; annotation <code>CLASS</code> nằm trong bytecode nhưng tàng hình với reflection; luật module và final tin cậy của <code>record</code> do JVM giữ chặt; còn JDK proxy chỉ chặn được lời gọi đi từ ngoài vào qua interface.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mã nguồn Java</span><span class="lz-v">Generics, <code>@SafeVarargs</code>, <code>@Retention(SOURCE/CLASS/RUNTIME)</code>, <code>record</code>, interface</span></div>
<div class="lz-layer"><span class="lz-k">Lúc biên dịch (javac)</span><span class="lz-v">Xoá kiểu, sinh bridge method tổng hợp, thuộc tính <code>Signature</code>, <code>AbstractProcessor</code> (trừ khi <code>-proc:none</code>)</span></div>
<div class="lz-layer"><span class="lz-k">Siêu dữ liệu .class</span><span class="lz-v"><code>RuntimeVisibleAnnotations</code> vs <code>RuntimeInvisibleAnnotations</code>, mô tả đã xoá kiểu, mô tả module</span></div>
<div class="lz-layer"><span class="lz-k">Lúc chạy (JVM)</span><span class="lz-v"><code>checkcast</code>, đóng gói mạnh (<code>--add-opens</code>), kiểm tra final tin cậy, <code>MethodHandle</code>, <code>$ProxyN</code> vs <code>this</code></span></div>
</div>
<p>Dưới đây là mã nguồn và output thật của cả tám câu, theo đúng thứ tự câu 1 đến 8 (mọi chương trình nằm trong <code>chay/jvc-4-5-quiz/</code>; chạy lại toàn bộ bằng <code>sh chay/jvc-4-5-quiz/chay.sh</code>). Các câu 1 đến 7 chạy trực tiếp bằng trình chạy tệp đơn (<code>java Ten.java</code>); câu 4 chạy cả khi không cờ lẫn khi có <code>--add-opens java.base/java.lang=ALL-UNNAMED</code>; câu 6 soi thêm bytecode bằng <code>javap -v</code>; câu 8 biên dịch một annotation processor nhỏ bằng <code>javac</code>. Toàn bộ output được chép từ lần chạy thật trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi): chạy trên JDK 21 sẽ ra kết quả như vậy, còn JDK khác có thể khác — nhất là câu 4 từ JDK 26 trở đi (JEP 500 bắt đầu in cảnh báo khi sửa trường <code>final</code> bằng reflection), cũng như chi tiết dòng 12 ở câu 1 hay <code>InaccessibleObjectException</code> ở câu 4 giữa các phiên bản <code>javac</code>/JDK khác nhau.</p>
<p><strong>Câu 1</strong> — <code>ChuyenChuoi</code> kế thừa <code>BoChuyen&lt;String&gt;</code> và ghi đè <code>void nap(String s)</code>. Lệnh: <code>java chay/jvc-4-5-quiz/01-bridge-method.java</code></p>
<pre><code class="language-java">import java.lang.reflect.Method;
import java.util.Arrays;
import java.util.Comparator;

class Cau01Bridge {
    static class BoChuyen&lt;T&gt; {
        void nap(T v) {
            System.out.println("BoChuyen.nap: " + v);
        }
    }

    static class ChuyenChuoi extends BoChuyen&lt;String&gt; {
        @Override
        void nap(String s) {
            System.out.println("ChuyenChuoi.nap: " + s.toUpperCase());
        }
    }

    @SuppressWarnings({"rawtypes", "unchecked"})
    public static void main(String[] args) {
        Method[] ds = ChuyenChuoi.class.getDeclaredMethods();
        Arrays.sort(ds, Comparator.comparing(m -&gt; m.getParameterTypes()[0].getSimpleName()));
        System.out.println("so ham nap trong ChuyenChuoi = " + ds.length);
        for (Method m : ds) {
            System.out.println("  " + m.getName() + "(" + m.getParameterTypes()[0].getSimpleName()
                    + ") bridge=" + m.isBridge() + ", synthetic=" + m.isSynthetic());
        }
        BoChuyen raw = new ChuyenChuoi();
        try {
            raw.nap(123);
        } catch (ClassCastException e) {
            StackTraceElement top = e.getStackTrace()[0];
            System.out.println("loi: " + e.getClass().getSimpleName());
            System.out.println("khung dinh: " + top.getClassName() + "." + top.getMethodName()
                    + " (dong " + top.getLineNumber() + ")");
        }
    }
}</code></pre>
<div class="out">so ham nap trong ChuyenChuoi = 2
  nap(Object) bridge=true, synthetic=true
  nap(String) bridge=false, synthetic=false
loi: ClassCastException
khung dinh: Cau01Bridge$ChuyenChuoi.nap (dong 12)</div>
<p>Dòng 12 chính là dòng khai báo lớp <code>static class ChuyenChuoi extends BoChuyen&lt;String&gt;</code> — dấu vết đặc trưng không thể nhầm của một bridge method tổng hợp khi ném <code>ClassCastException</code>.</p>
<p><strong>Câu 2</strong> — Cả <code>phaKieu</code> và <code>deLo</code> đều gắn <code>@SafeVarargs</code> nên <code>javac -Xlint:unchecked</code> không in cảnh báo nào. Lệnh: <code>java chay/jvc-4-5-quiz/02-varargs-heap.java</code></p>
<pre><code class="language-java">import java.util.List;

class Cau02VarargsHeap {
    // @SafeVarargs tat canh bao unchecked, nhung than ham VAN gay heap pollution
    @SafeVarargs
    static void phaKieu(List&lt;String&gt;... nhom) {
        System.out.println("kieu mang varargs luc chay = " + nhom.getClass().getName());
        Object[] mang = nhom;
        mang[0] = List.of(999);          // khong loi o day (List la Object, mang la List[])
        String dau = nhom[0].get(0);     // no ClassCastException tai day!
        System.out.println(dau);
    }

    // De lo mang T... ra ngoai cung nguy hiem: T[] bi xoa thanh Object[]
    @SafeVarargs
    static &lt;T&gt; T[] deLo(T... thamSo) {
        return thamSo;
    }

    static &lt;T&gt; T[] goiDeLo(T a, T b) {
        return deLo(a, b);               // tra Object[], khong phai String[]
    }

    public static void main(String[] args) {
        try {
            phaKieu(List.of("ha-noi"), List.of("da-nang"));
        } catch (ClassCastException e) {
            System.out.println("1. phaKieu  -&gt; " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }
        try {
            String[] ds = goiDeLo("a", "b");
            System.out.println(ds.length);
        } catch (ClassCastException e) {
            System.out.println("2. goiDeLo  -&gt; " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }
}</code></pre>
<div class="out">kieu mang varargs luc chay = [Ljava.util.List;
1. phaKieu  -&gt; ClassCastException: class java.lang.Integer cannot be cast to class java.lang.String (java.lang.Integer and java.lang.String are in module java.base of loader 'bootstrap')
2. goiDeLo  -&gt; ClassCastException: class [Ljava.lang.Object; cannot be cast to class [Ljava.lang.String; ([Ljava.lang.Object; and [Ljava.lang.String; are in module java.base of loader 'bootstrap')</div>
<p>Dù <code>javac -Xlint:unchecked</code> không báo một cảnh báo nào, cả hai lời gọi đều nổ lúc chạy vì <code>@SafeVarargs</code> không thêm phép kiểm an toàn nào cả.</p>
<p><strong>Câu 3</strong> — Ba cách tạo super type token <code>NhanKieu&lt;T&gt;</code>. Lệnh: <code>java chay/jvc-4-5-quiz/03-type-token.java</code></p>
<pre><code class="language-java">import java.lang.reflect.ParameterizedType;
import java.lang.reflect.Type;
import java.util.ArrayList;
import java.util.Map;

class Cau03TypeToken {
    static class NhanKieu&lt;T&gt; {
        String moTa() {
            Type cha = getClass().getGenericSuperclass();
            if (cha instanceof ParameterizedType pt) {
                Type arg = pt.getActualTypeArguments()[0];
                return "ParameterizedType -&gt; " + arg.getTypeName() + " (" + arg.getClass().getSimpleName() + ")";
            }
            return "khong phai ParameterizedType -&gt; " + cha.getTypeName();
        }
    }

    static &lt;E&gt; NhanKieu&lt;E&gt; bocTrongHam() {
        return new NhanKieu&lt;E&gt;() {};
    }

    public static void main(String[] args) {
        boolean cungLop = new ArrayList&lt;String&gt;().getClass() == new ArrayList&lt;Integer&gt;().getClass();
        System.out.println("ArrayList&lt;String&gt;.class == ArrayList&lt;Integer&gt;.class: " + cungLop);

        NhanKieu&lt;Map&lt;String, Integer&gt;&gt; a = new NhanKieu&lt;Map&lt;String, Integer&gt;&gt;() {};
        NhanKieu&lt;Map&lt;String, Integer&gt;&gt; b = new NhanKieu&lt;Map&lt;String, Integer&gt;&gt;();
        NhanKieu&lt;Map&lt;String, Integer&gt;&gt; c = bocTrongHam();

        System.out.println("A (lop an danh {}) : " + a.moTa());
        System.out.println("B (new truc tiep)  : " + b.moTa());
        System.out.println("C (bocTrongHam&lt;E&gt;) : " + c.moTa());
    }
}</code></pre>
<div class="out">ArrayList&lt;String&gt;.class == ArrayList&lt;Integer&gt;.class: true
A (lop an danh {}) : ParameterizedType -&gt; java.util.Map&lt;java.lang.String, java.lang.Integer&gt; (ParameterizedTypeImpl)
B (new truc tiep)  : khong phai ParameterizedType -&gt; java.lang.Object
C (bocTrongHam&lt;E&gt;) : ParameterizedType -&gt; E (TypeVariableImpl)</div>
<p>Chỉ cách A giữ được đối số kiểu cụ thể trong thuộc tính <code>Signature</code> của lớp ẩn danh.</p>
<p><strong>Câu 4</strong> — Gọi <code>setAccessible(true)</code> trên trường <code>final</code> của lớp thường, trường của <code>record</code> và trường nội bộ <code>String.value</code> của JDK, khi không cờ và khi có <code>--add-opens</code>. Lệnh: <code>java chay/jvc-4-5-quiz/04-reflection-module-record.java</code> và <code>java --add-opens java.base/java.lang=ALL-UNNAMED chay/jvc-4-5-quiz/04-reflection-module-record.java</code></p>
<pre><code class="language-java">import java.lang.reflect.Field;

class Cau04ReflectionModuleRecord {
    static class TheSinhVien {
        private final String ma;
        TheSinhVien(String ma) { this.ma = ma; }
        String ma() { return ma; }
    }

    record BienLai(String ma, int tien) {}

    public static void main(String[] args) throws Exception {
        // 1. Truong private final cua lop thuong (khong phai hang compile-time)
        TheSinhVien sv = new TheSinhVien("SE1801");
        Field fLop = TheSinhVien.class.getDeclaredField("ma");
        fLop.setAccessible(true);
        fLop.set(sv, "SE9999");
        System.out.println("1. class private final : sau set = " + sv.ma());

        // 2. Truong final cua record (trusted final)
        BienLai bl = new BienLai("BL01", 50000);
        Field fRec = BienLai.class.getDeclaredField("tien");
        fRec.setAccessible(true);
        try {
            fRec.setInt(bl, 99999);
            System.out.println("2. record final        : sau set = " + bl.tien());
        } catch (Exception e) {
            System.out.println("2. record final        : " + e.getClass().getSimpleName());
        }

        // 3. Truong private trong java.base (String.value)
        Field fJdk = String.class.getDeclaredField("value");
        try {
            fJdk.setAccessible(true);
            byte[] bytes = (byte[]) fJdk.get("Java21");
            System.out.println("3. String.value (JDK)  : doc duoc, do dai = " + bytes.length);
        } catch (Exception e) {
            System.out.println("3. String.value (JDK)  : " + e.getClass().getSimpleName());
        }
    }
}</code></pre>
<div class="out">--- Mac dinh (khong --add-opens) ---
1. class private final : sau set = SE9999
2. record final        : IllegalAccessException
3. String.value (JDK)  : InaccessibleObjectException
--- Co --add-opens java.base/java.lang=ALL-UNNAMED ---
1. class private final : sau set = SE9999
2. record final        : IllegalAccessException
3. String.value (JDK)  : doc duoc, do dai = 6</div>
<p>Để ý <code>--add-opens</code> mở khoá <code>String.value</code> xuyên ranh giới module, nhưng không bao giờ cho reflection sửa trường final tin cậy của <code>record</code>.</p>
<p><strong>Câu 5</strong> — So sánh <code>Method.invoke</code>, <code>MethodHandle.invokeExact</code> và <code>MethodHandle.invoke</code>. Lệnh: <code>java chay/jvc-4-5-quiz/05-method-vs-handle.java</code></p>
<pre><code class="language-java">import java.lang.invoke.MethodHandle;
import java.lang.invoke.MethodHandles;
import java.lang.invoke.MethodType;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;

class Cau05MethodVsHandle {
    static int chia(int a, int b) {
        if (b == 0) throw new IllegalArgumentException("chia cho 0");
        return a / b;
    }

    public static void main(String[] args) throws Throwable {
        Method m = Cau05MethodVsHandle.class.getDeclaredMethod("chia", int.class, int.class);
        MethodHandle mh = MethodHandles.lookup().findStatic(
                Cau05MethodVsHandle.class, "chia", MethodType.methodType(int.class, int.class, int.class));

        // 1. Method.invoke khi ham dich nem loi
        try {
            m.invoke(null, 10, 0);
        } catch (Exception e) {
            System.out.println("1. Method.invoke(10,0)        -&gt; " + e.getClass().getSimpleName()
                    + " (cause=" + (e.getCause() == null ? "null" : e.getCause().getClass().getSimpleName()) + ")");
        }

        // 2. MethodHandle.invokeExact khi ham dich nem loi
        try {
            int kq = (int) mh.invokeExact(10, 0);
            System.out.println(kq);
        } catch (Exception e) {
            System.out.println("2. MethodHandle.invokeExact   -&gt; " + e.getClass().getSimpleName()
                    + " (" + e.getMessage() + ")");
        }

        // 3. invokeExact sai kieu tra ve (Object thay vi int)
        try {
            Object kq = mh.invokeExact(10, 2);
            System.out.println(kq);
        } catch (Throwable t) {
            System.out.println("3. invokeExact kieu Object    -&gt; " + t.getClass().getSimpleName());
        }

        // 4. invoke (khong Exact) tu dong boc int thanh Integer -&gt; Object
        Object kq = mh.invoke(10, 2);
        System.out.println("4. invoke kieu Object         -&gt; " + kq + " (" + kq.getClass().getSimpleName() + ")");
    }
}</code></pre>
<div class="out">1. Method.invoke(10,0)        -&gt; InvocationTargetException (cause=IllegalArgumentException)
2. MethodHandle.invokeExact   -&gt; IllegalArgumentException (chia cho 0)
3. invokeExact kieu Object    -&gt; WrongMethodTypeException
4. invoke kieu Object         -&gt; 5 (Integer)</div>
<p>Hai thói quen cần nhớ: luôn bóc <code>InvocationTargetException</code> khi dùng <code>Method.invoke</code>, và kiểm kỹ kiểu tại điểm gọi mỗi khi dùng <code>invokeExact</code>.</p>
<p><strong>Câu 6</strong> — Mặc định <code>@Retention</code> (<code>CLASS</code>) và <code>@Inherited</code> trên lớp cha so với interface. Lệnh: <code>java chay/jvc-4-5-quiz/06-retention-inherited.java</code> và <code>javap -v</code> trên <code>DonCoBan.class</code></p>
<pre><code class="language-java">import java.lang.annotation.Inherited;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;

class Cau06RetentionInherited {
    // Khong ghi @Retention -&gt; mac dinh la RetentionPolicy.CLASS
    @interface KhongGhiRetention {}

    @Inherited
    @Retention(RetentionPolicy.RUNTIME)
    @interface CoKeThua {}

    @KhongGhiRetention
    static class DonCoBan {}

    @CoKeThua
    static class KhoCha {}
    static class KhoCon extends KhoCha {}

    @CoKeThua
    interface CongThanhToan {}
    static class CongMomo implements CongThanhToan {}

    public static void main(String[] args) {
        System.out.println("DonCoBan @KhongGhiRetention : " + (DonCoBan.class.getAnnotation(KhongGhiRetention.class) != null));
        System.out.println("KhoCon   @CoKeThua (tu cha) : " + (KhoCon.class.getAnnotation(CoKeThua.class) != null));
        System.out.println("CongMomo @CoKeThua (tu itf) : " + (CongMomo.class.getAnnotation(CoKeThua.class) != null));
    }
}</code></pre>
<div class="out">DonCoBan @KhongGhiRetention : false
KhoCon   @CoKeThua (tu cha) : true
CongMomo @CoKeThua (tu itf) : false</div>
<p>Chạy <code>javap -v</code> trên tệp <code>Cau06RetentionInherited$DonCoBan.class</code> đã biên dịch xác nhận annotation vẫn nằm trong bytecode, chỉ là tàng hình lúc chạy:</p>
<div class="out">RuntimeInvisibleAnnotations:
  0: #14()
    Cau06RetentionInherited$KhongGhiRetention</div>
<p><strong>Câu 7</strong> — JDK dynamic proxy tự gọi qua <code>this</code> và ép kiểu <code>$ProxyN</code> sang lớp cài đặt cụ thể. Lệnh: <code>java chay/jvc-4-5-quiz/07-proxy-self-call.java</code></p>
<pre><code class="language-java">import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Proxy;
import java.util.ArrayList;
import java.util.List;

class Cau07ProxySelfCall {
    interface DichVuGui {
        void guiMot(String ten);
        void guiNhieu(String... ds);
    }

    static class DichVuGuiThat implements DichVuGui {
        @Override
        public void guiMot(String ten) {
            System.out.println("  [that] gui cho " + ten);
        }

        @Override
        public void guiNhieu(String... ds) {
            for (String ten : ds) {
                this.guiMot(ten); // tu goi qua this -&gt; KHONG qua proxy
            }
        }
    }

    public static void main(String[] args) {
        DichVuGui target = new DichVuGuiThat();
        List&lt;String&gt; daChan = new ArrayList&lt;&gt;();

        DichVuGui proxy = (DichVuGui) Proxy.newProxyInstance(
                DichVuGui.class.getClassLoader(),
                new Class&lt;?&gt;[]{DichVuGui.class},
                (p, method, a) -&gt; {
                    daChan.add(method.getName());
                    try {
                        return method.invoke(target, a);
                    } catch (InvocationTargetException e) {
                        throw e.getCause();
                    }
                });

        proxy.guiNhieu("an", "binh");
        System.out.println("proxy da chan (" + daChan.size() + " lan): " + daChan);
        System.out.println("proxy instanceof DichVuGui     : " + (proxy instanceof DichVuGui));
        System.out.println("proxy instanceof DichVuGuiThat : " + (proxy instanceof DichVuGuiThat));
        try {
            DichVuGuiThat ep = (DichVuGuiThat) proxy;
            System.out.println(ep);
        } catch (ClassCastException e) {
            System.out.println("ep (DichVuGuiThat) proxy       : " + e.getClass().getSimpleName());
        }
    }
}</code></pre>
<div class="out">  [that] gui cho an
  [that] gui cho binh
proxy da chan (1 lan): [guiNhieu]
proxy instanceof DichVuGui     : true
proxy instanceof DichVuGuiThat : false
ep (DichVuGuiThat) proxy       : ClassCastException</div>
<p>Cả hai phần output đều chứng minh proxy đứng bên ngoài đối tượng thật và chỉ hiện thực interface, không bao giờ kế thừa lớp đích.</p>
<p><strong>Câu 8</strong> — Một <code>AbstractProcessor</code> chạy lúc biên dịch để kiểm tra annotation <code>@TacVu</code> có <code>RetentionPolicy.SOURCE</code>, đối chiếu với <code>-proc:none</code> và reflection lúc chạy. Các tệp nằm trong <code>chay/jvc-4-5-quiz/08-processor/</code>.</p>
<pre><code class="language-java">// TacVu.java
@Retention(RetentionPolicy.SOURCE)
@Target(ElementType.METHOD)
public @interface TacVu {}

// KiemTacVuProcessor.java (doan kiem tra chinh trong process)
for (Element e : roundEnv.getElementsAnnotatedWith(TacVu.class)) {
    ExecutableElement ham = (ExecutableElement) e;
    if (!ham.getParameters().isEmpty()) {
        processingEnv.getMessager().printMessage(
                Diagnostic.Kind.ERROR,
                "Ham @TacVu khong duoc nhan tham so",
                ham);
    }
}

// TacVuSai.java:  @TacVu public void donDep(String ten) { ... }
// TacVuDung.java: @TacVu public void donDep() { ... }</code></pre>
<div class="out">--- 1. javac -processor KiemTacVuProcessor TacVuSai.java ---
chay/jvc-4-5-quiz/08-processor/TacVuSai.java:3: error: Ham @TacVu khong duoc nhan tham so
    public void donDep(String ten) {
                ^
1 error
exit = 1
--- 2. javac -proc:none TacVuSai.java ---
exit = 0
--- 3. javac -processor KiemTacVuProcessor TacVuDung.java &amp;&amp; java TacVuDung ---
compile exit = 0
getAnnotation(TacVu.class) luc chay = null</div>
<p>Vì processor chạy ngay trong <code>javac</code>, mức lưu <code>SOURCE</code> hoàn toàn nhìn thấy được lúc biên dịch và không để lại dấu vết nào lúc chạy.</p>
<p>Tiếp theo: Chương 5 mở đầu bằng <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-1-exception-chuyen-sau">bài 5.1</a> — exception chuyên sâu: chi phí tạo stack trace, ngoại lệ bị nén (suppressed exception), bẫy <code>finally</code> và ngoại lệ bị nuốt trong thread pool.</p>
<p>📌 Đọc thêm từ đặc tả và Javadoc chính thức đằng sau tám câu hỏi:</p>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">JLS SE 21 — Chương 4: Types, Values, and Variables</span><span class="lc-sub">Xoá kiểu, kiểu reifiable, heap pollution và biến kiểu đằng sau các câu 1 đến 3.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/package-summary.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc: java.lang.reflect</span><span class="lc-sub">Field, Method, setAccessible, InaccessibleObjectException và InvocationTargetException (câu 4 và 5).</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/invoke/package-summary.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc: java.lang.invoke</span><span class="lc-sub">MethodHandle, invokeExact so với invoke và WrongMethodTypeException (câu 5).</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/Proxy.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc: java.lang.reflect.Proxy</span><span class="lc-sub">Quy tắc của lớp proxy động sinh lúc chạy và cơ chế chuyển tiếp InvocationHandler (câu 7).</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.compiler/javax/annotation/processing/package-summary.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc: javax.annotation.processing</span><span class="lc-sub">Xử lý annotation lúc biên dịch với AbstractProcessor và RoundEnvironment (câu 6 và 8).</span></span></a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "ChuyenChuoi extends BoChuyen<String> and overrides void nap(String s). When you inspect ChuyenChuoi.class.getDeclaredMethods() and then call raw.nap(123) through a raw BoChuyen reference, what happens in the real run?|||ChuyenChuoi kế thừa BoChuyen<String> và ghi đè void nap(String s). Khi kiểm tra ChuyenChuoi.class.getDeclaredMethods() rồi gọi raw.nap(123) qua biến thô BoChuyen, chuyện gì xảy ra trong lần chạy thật?",
            "options": [
              "getDeclaredMethods() returns only 1 method nap(String), and raw.nap(123) silently runs BoChuyen.nap(Object)|||getDeclaredMethods() chỉ trả 1 hàm nap(String), còn raw.nap(123) âm thầm chạy BoChuyen.nap(Object)",
              "getDeclaredMethods() returns 2 nap methods — nap(String) and a synthetic bridge nap(Object) — and raw.nap(123) throws ClassCastException with the top stack frame on ChuyenChuoi's class line|||getDeclaredMethods() trả 2 hàm nap — nap(String) và hàm cầu nối tổng hợp nap(Object) — còn raw.nap(123) ném ClassCastException với khung đỉnh trỏ vào dòng khai báo lớp ChuyenChuoi",
              "getDeclaredMethods() returns 2 nap methods, and raw.nap(123) calls nap(String) with \"123\" converted automatically|||getDeclaredMethods() trả 2 hàm nap, còn raw.nap(123) tự đổi 123 thành \"123\" rồi gọi nap(String)",
              "The code fails to compile because ChuyenChuoi.nap(String) does not have the same erased signature as BoChuyen.nap(Object)|||Đoạn mã không biên dịch được vì chữ ký sau xoá của ChuyenChuoi.nap(String) không khớp BoChuyen.nap(Object)"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (real run: chay/jvc-4-5-quiz/01-bridge-method.txt, JDK 21.0.9). After type erasure, BoChuyen.nap(T) becomes nap(Object), which does not match nap(String) in bytecode. To preserve polymorphism, javac generates a second method nap(Object) marked bridge=true and synthetic=true in ChuyenChuoi; its body casts the argument to String (checkcast) and delegates to nap(String). Calling raw.nap(123) invokes that bridge method, so the ClassCastException lands on line 12 (the class declaration line) because the synthetic method has no source line of its own (lesson 4.1). A is the tempting one: it forgets that polymorphism across generic subclasses still works at the bytecode level only because javac inserts the bridge method. In practice: when scanning methods by reflection, filter out m.isBridge() and m.isSynthetic(), and never ignore raw-type warnings.|||B đúng (chạy thật: chay/jvc-4-5-quiz/01-bridge-method.txt, JDK 21.0.9). Sau khi xoá kiểu (type erasure), BoChuyen.nap(T) thành nap(Object), không khớp nap(String) ở tầng bytecode. Để giữ tính đa hình, javac tự sinh thêm hàm thứ hai nap(Object) có cờ bridge=true và synthetic=true trong ChuyenChuoi; thân hàm này ép tham số sang String (lệnh checkcast) rồi gọi nap(String). Khi gọi raw.nap(123), lời gọi đi vào hàm cầu nối (bridge method) đó nên ClassCastException có khung đỉnh nằm ngay dòng 12 (dòng khai báo lớp), vì hàm tổng hợp không có dòng mã nguồn riêng (bài 4.1). A là phương án hấp dẫn nhất: nó quên rằng đa hình trên lớp con generic chỉ hoạt động ở tầng bytecode nhờ javac sinh bridge method. Thực tế: khi quét phương thức bằng reflection, hãy lọc bỏ m.isBridge() và m.isSynthetic(), và đừng bỏ qua cảnh báo kiểu thô."
          },
          {
            "question": "Both phaKieu(List<String>... nhom) and deLo(T... thamSo) are annotated with @SafeVarargs, so javac -Xlint:unchecked prints zero warnings. What happens when main calls phaKieu and goiDeLo(\"a\", \"b\")?|||Cả phaKieu(List<String>... nhom) lẫn deLo(T... thamSo) đều gắn @SafeVarargs nên javac -Xlint:unchecked không in cảnh báo nào. Chuyện gì xảy ra khi main gọi phaKieu và goiDeLo(\"a\", \"b\")?",
            "options": [
              "Both succeed: @SafeVarargs instructs the JVM to check every array write and preserve T[] as String[]|||Cả hai đều chạy êm: @SafeVarargs bảo JVM kiểm tra mọi lệnh ghi mảng và giữ nguyên T[] thành String[]",
              "phaKieu fails at mang[0] = List.of(999) with ArrayStoreException, while goiDeLo succeeds and returns length 2|||phaKieu lỗi ngay tại mang[0] = List.of(999) với ArrayStoreException, còn goiDeLo chạy êm và in độ dài 2",
              "phaKieu throws ClassCastException at read time, while goiDeLo succeeds because \"a\" and \"b\" are both Strings|||phaKieu ném ClassCastException lúc đọc, còn goiDeLo chạy êm vì \"a\" và \"b\" đều là String",
              "Both throw ClassCastException: phaKieu on nhom[0].get(0) (Integer to String) and goiDeLo on assigning Object[] to String[]|||Cả hai đều ném ClassCastException: phaKieu tại nhom[0].get(0) (Integer sang String) còn goiDeLo khi gán Object[] vào String[]"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (real run: chay/jvc-4-5-quiz/02-varargs-heap.txt; javac -Xlint:unchecked printed zero warnings). @SafeVarargs is only a promise from the author to suppress compiler warnings — it adds zero runtime checks (lesson 4.1). In phaKieu, the varargs array at runtime is raw List[] ([Ljava.util.List;), so storing List.of(999) through Object[] does not trigger ArrayStoreException; the heap pollution explodes later at nhom[0].get(0) with ClassCastException (Integer to String). In goiDeLo(T a, T b), T is erased inside goiDeLo, so calling deLo(a, b) creates an Object[] ([Ljava.lang.Object;) that fails to cast to String[] at the call site. B is the tempting one: it expects ArrayStoreException at mang[0] = List.of(999), forgetting that List<Integer> and List<String> have the exact same erased runtime type List. In practice: put @SafeVarargs only on methods that neither store into the varargs array nor expose a reference to it (like JDK ImmutableCollections.listFromArray).|||D đúng (chạy thật: chay/jvc-4-5-quiz/02-varargs-heap.txt; javac -Xlint:unchecked không in cảnh báo nào). @SafeVarargs chỉ là lời hứa của người viết để tắt cảnh báo biên dịch — nó không thêm phép kiểm lúc chạy nào (bài 4.1). Trong phaKieu, mảng varargs lúc chạy là List[] thô ([Ljava.util.List;), nên gán List.of(999) qua Object[] không gây ArrayStoreException; ô nhiễm heap (heap pollution) chỉ nổ sau đó tại nhom[0].get(0) với ClassCastException (Integer sang String). Trong goiDeLo(T a, T b), T đã bị xoá bên trong goiDeLo nên lệnh gọi deLo(a, b) tạo ra Object[] ([Ljava.lang.Object;), ép sang String[] ở nơi gọi là nổ ngay. B là phương án hấp dẫn nhất: nó tưởng mang[0] = List.of(999) sẽ ném ArrayStoreException, mà quên rằng List<Integer> và List<String> có cùng kiểu đã xoá là List. Thực tế: chỉ gắn @SafeVarargs cho hàm không ghi vào mảng varargs và không trả/làm lộ tham chiếu mảng đó ra ngoài (như ImmutableCollections.listFromArray trong JDK)."
          },
          {
            "question": "NhanKieu<T> inspects getClass().getGenericSuperclass(). Compare three expressions: A = new NhanKieu<Map<String, Integer>>() {}, B = new NhanKieu<Map<String, Integer>>(), and C = bocTrongHam() where static <E> NhanKieu<E> bocTrongHam() { return new NhanKieu<E>() {}; }. Which result matches the real run?|||NhanKieu<T> đọc getClass().getGenericSuperclass(). So sánh ba biểu thức: A = new NhanKieu<Map<String, Integer>>() {}, B = new NhanKieu<Map<String, Integer>>(), và C = bocTrongHam() với static <E> NhanKieu<E> bocTrongHam() { return new NhanKieu<E>() {}; }. Kết quả nào khớp với lần chạy thật?",
            "options": [
              "Only A recovers Map<String, Integer>; B sees java.lang.Object (not a ParameterizedType); C recovers only the type variable E (TypeVariableImpl)|||Chỉ A lấy lại được Map<String, Integer>; B thấy java.lang.Object (không phải ParameterizedType); C chỉ lấy ra biến kiểu E (TypeVariableImpl)",
              "Both A and C recover Map<String, Integer> because both use an anonymous subclass {}; only B fails|||Cả A lẫn C đều lấy lại được Map<String, Integer> vì cả hai đều dùng lớp ẩn danh {}; chỉ B thất bại",
              "All three recover Map<String, Integer> because JDK 21 keeps generic arguments in the Signature attribute of every object|||Cả ba đều lấy lại được Map<String, Integer> vì JDK 21 giữ đối số kiểu trong thuộc tính Signature của mọi đối tượng",
              "None of the three works because type erasure removes Map<String, Integer> from every .class file completely|||Không cái nào lấy được vì xoá kiểu gỡ sạch Map<String, Integer> khỏi mọi tệp .class"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (real run: chay/jvc-4-5-quiz/03-type-token.txt). Type erasure wipes generic arguments on instances (ArrayList<String>.class == ArrayList<Integer>.class is true), but javac writes the generic superclass of a class declaration into its .class file's Signature attribute (lesson 4.1). In A, {} defines an anonymous subclass whose superclass is literally NhanKieu<Map<String, Integer>>, so getGenericSuperclass() returns a ParameterizedType carrying Map<String, Integer>. In B, there is no subclass, so getClass() is NhanKieu and its superclass is java.lang.Object. In C, the anonymous subclass is declared inside bocTrongHam<E>, so its superclass in bytecode is NhanKieu<E> — getActualTypeArguments()[0] is merely TypeVariableImpl(E), not Map<String, Integer>. B is the tempting one: many developers try to wrap new TypeReference<T>() {} inside a helper method and hit this exact bug (see lab 4.4 ticket 1c). In practice: create the anonymous subclass at the call site where the concrete type is known, or pass a pre-built TypeReference/NhanKieu.|||A đúng (chạy thật: chay/jvc-4-5-quiz/03-type-token.txt). Xoá kiểu làm mất đối số kiểu trên đối tượng (ArrayList<String>.class == ArrayList<Integer>.class là true), nhưng javac vẫn ghi lớp cha generic của một khai báo lớp vào thuộc tính Signature của tệp .class (bài 4.1). Ở A, cặp {} tạo lớp ẩn danh có lớp cha đúng là NhanKieu<Map<String, Integer>>, nên getGenericSuperclass() trả ParameterizedType giữ nguyên Map<String, Integer>. Ở B, không có lớp con nên getClass() là NhanKieu và lớp cha là java.lang.Object. Ở C, lớp ẩn danh được khai báo bên trong bocTrongHam<E>, nên lớp cha ghi trong bytecode chỉ là NhanKieu<E> — getActualTypeArguments()[0] chỉ ra TypeVariableImpl(E) chứ không phải Map<String, Integer>. B là phương án hấp dẫn nhất: rất nhiều lập trình viên hay gói new TypeReference<T>() {} vào một hàm tiện ích chung rồi dính đúng lỗi này (xem lab 4.4 phiếu 1c). Thực tế: hãy tạo lớp ẩn danh ngay tại nơi biết kiểu cụ thể, hoặc truyền TypeReference/NhanKieu đã tạo sẵn vào hàm."
          },
          {
            "question": "On JDK 21 with NO JVM flags, reflection calls setAccessible(true) and attempts to mutate (1) a private final field of normal class TheSinhVien, (2) a final component field of record BienLai, and (3) read private String.value from java.base. What happens in the real run, and what changes if you add --add-opens java.base/java.lang=ALL-UNNAMED?|||Trên JDK 21 KHÔNG kèm cờ JVM, reflection gọi setAccessible(true) rồi thử (1) sửa trường private final của lớp thường TheSinhVien, (2) sửa trường final của record BienLai, và (3) đọc trường private String.value trong java.base. Chuyện gì xảy ra trong lần chạy thật, và điều gì đổi khi thêm --add-opens java.base/java.lang=ALL-UNNAMED?",
            "options": [
              "All three fail by default with IllegalAccessException; adding --add-opens makes all three succeed|||Cả ba đều lỗi mặc định với IllegalAccessException; thêm --add-opens làm cả ba cùng chạy được",
              "(1) and (2) both succeed because setAccessible(true) overrides final; only (3) throws InaccessibleObjectException until --add-opens is added|||(1) và (2) cùng thành công vì setAccessible(true) vượt qua final; chỉ (3) ném InaccessibleObjectException cho tới khi thêm --add-opens",
              "(1) succeeds (\"SE9999\"), (2) throws IllegalAccessException even with --add-opens, and (3) throws InaccessibleObjectException by default but succeeds (length 6) with --add-opens|||(1) thành công (\"SE9999\"), (2) ném IllegalAccessException kể cả khi có --add-opens, còn (3) mặc định ném InaccessibleObjectException nhưng thành công (độ dài 6) khi có --add-opens",
              "(1) and (2) succeed by default, while (3) throws SecurityException that cannot be bypassed by any JVM flag|||(1) và (2) thành công mặc định, còn (3) ném SecurityException không cờ JVM nào vượt qua được"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (real run: chay/jvc-4-5-quiz/04-reflection-module-record.txt, JDK 21.0.9). On JDK 21, (1) mutating a non-static private final field of an ordinary class in the same unnamed module still works after setAccessible(true) (though JEP 500 in JDK 26 prepares to warn against it). (2) A record's component fields are trusted finals: setAccessible(true) does not stop Field.setInt from throwing IllegalAccessException, and --add-opens changes nothing because BienLai is already in your own unnamed module (lesson 4.2). (3) String lives in module java.base, which does not open java.lang to unnamed modules (strong encapsulation, JEP 403), so setAccessible(true) throws InaccessibleObjectException unless --add-opens java.base/java.lang=ALL-UNNAMED is passed. B is the tempting one: it assumes record is just syntactic sugar for a normal final class, missing that the JVM treats record fields as truly immutable trusted finals. In practice: never mutate final fields by reflection, construct records via their canonical constructor, and avoid --add-opens by using public APIs.|||C đúng (chạy thật: chay/jvc-4-5-quiz/04-reflection-module-record.txt, JDK 21.0.9). Trên JDK 21, (1) sửa trường private final không-static của lớp thường trong cùng unnamed module vẫn chạy được sau setAccessible(true) (dù JEP 500 ở JDK 26 đã chuẩn bị cảnh báo). (2) Trường thành phần của record là final tin cậy (trusted final): setAccessible(true) không ngăn được Field.setInt ném IllegalAccessException, và --add-opens cũng không giúp gì vì BienLai vốn đã nằm trong unnamed module của chính bạn (bài 4.2). (3) String nằm trong module java.base, không mở gói java.lang cho unnamed module (đóng gói mạnh — strong encapsulation, JEP 403), nên setAccessible(true) ném InaccessibleObjectException trừ khi thêm --add-opens java.base/java.lang=ALL-UNNAMED. B là phương án hấp dẫn nhất: nó tưởng record chỉ là cú pháp viết gọn cho lớp thường có trường final, bỏ qua việc JVM coi trường record là final thật sự bất biến. Thực tế: đừng sửa trường final bằng reflection, hãy tạo record qua canonical constructor, và dùng API công khai thay vì --add-opens."
          },
          {
            "question": "Static method chia(int a, int b) throws IllegalArgumentException when b == 0. You call it via (1) Method.invoke(null, 10, 0), (2) (int) mh.invokeExact(10, 0), (3) Object r = mh.invokeExact(10, 2), and (4) Object r = mh.invoke(10, 2). What happens in each case?|||Hàm tĩnh chia(int a, int b) ném IllegalArgumentException khi b == 0. Bạn gọi nó qua (1) Method.invoke(null, 10, 0), (2) (int) mh.invokeExact(10, 0), (3) Object r = mh.invokeExact(10, 2), và (4) Object r = mh.invoke(10, 2). Chuyện gì xảy ra ở từng ca?",
            "options": [
              "(1) and (2) both throw IllegalArgumentException directly; (3) and (4) both return 5 boxed as Integer|||(1) và (2) đều ném thẳng IllegalArgumentException; (3) và (4) đều trả 5 đã bọc thành Integer",
              "(1) wraps in InvocationTargetException, (2) throws IllegalArgumentException directly, (3) throws WrongMethodTypeException, and (4) adapts and returns Integer 5|||(1) bọc trong InvocationTargetException, (2) ném thẳng IllegalArgumentException, (3) ném WrongMethodTypeException, còn (4) tự thích ứng và trả Integer 5",
              "(1) and (2) both wrap in InvocationTargetException; (3) fails to compile; (4) returns 5|||(1) và (2) đều bọc trong InvocationTargetException; (3) không biên dịch được; (4) trả 5",
              "(1) throws IllegalArgumentException; (2) throws UndeclaredThrowableException; (3) returns 5; (4) throws WrongMethodTypeException|||(1) ném IllegalArgumentException; (2) ném UndeclaredThrowableException; (3) trả 5; (4) ném WrongMethodTypeException"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (real run: chay/jvc-4-5-quiz/05-method-vs-handle.txt). Method.invoke always wraps any exception thrown by the target method inside InvocationTargetException (so callers must unwrap e.getCause()). By contrast, MethodHandle.invokeExact throws Throwable directly, so IllegalArgumentException surfaces unwrapped (line 2). For call-site types, invokeExact demands an EXACT match with MethodType(int, int, int): assigning to Object expects return type Object instead of int, so line 3 throws WrongMethodTypeException at runtime (it still compiles because invokeExact is signature-polymorphic). MethodHandle.invoke (line 4) performs boxing/asType conversion automatically and returns Integer 5 (lesson 4.2). A is the tempting one: it assumes Method.invoke throws the original exception and treats invokeExact like invoke. In practice: always unwrap InvocationTargetException around Method.invoke, and when using invokeExact, match every parameter and return type explicitly (or use invoke / asType).|||B đúng (chạy thật: chay/jvc-4-5-quiz/05-method-vs-handle.txt). Method.invoke luôn bọc mọi ngoại lệ do hàm đích ném ra bên trong InvocationTargetException (nên nơi gọi phải bóc e.getCause()). Trái lại, MethodHandle.invokeExact khai báo throws Throwable nên ném thẳng IllegalArgumentException không bọc (dòng 2). Về kiểu tại điểm gọi, invokeExact đòi khớp CHÍNH XÁC MethodType(int, int, int): gán vào biến Object nghĩa là điểm gọi đòi kiểu trả về Object thay vì int, nên dòng 3 ném WrongMethodTypeException lúc chạy (vẫn biên dịch được vì invokeExact đa hình chữ ký — signature-polymorphic). Còn MethodHandle.invoke (dòng 4) tự bọc hộp/chuyển kiểu (asType) và trả Integer 5 (bài 4.2). A là phương án hấp dẫn nhất: nó tưởng Method.invoke ném lỗi gốc và nhầm invokeExact với invoke. Thực tế: luôn bóc InvocationTargetException khi dùng Method.invoke, và khi dùng invokeExact thì khớp rõ từng kiểu tham số lẫn kiểu trả về (hoặc dùng invoke / asType)."
          },
          {
            "question": "@KhongGhiRetention has NO @Retention meta-annotation and sits on DonCoBan. @CoKeThua has @Inherited + @Retention(RUNTIME) and sits on superclass KhoCha (subclassed by KhoCon) and on interface CongThanhToan (implemented by CongMomo). What does getAnnotation(...) return at runtime for DonCoBan, KhoCon, and CongMomo?|||@KhongGhiRetention KHÔNG ghi @Retention và gắn trên DonCoBan. @CoKeThua có @Inherited + @Retention(RUNTIME), gắn trên lớp cha KhoCha (KhoCon kế thừa) và trên interface CongThanhToan (CongMomo hiện thực). Lúc chạy, getAnnotation(...) có tìm thấy annotation trên DonCoBan, KhoCon và CongMomo không?",
            "options": [
              "true, true, true: annotations default to RUNTIME and @Inherited propagates from both classes and interfaces|||true, true, true: annotation mặc định là RUNTIME và @Inherited truyền từ cả lớp lẫn interface",
              "false, false, false: annotations without @Retention are dropped at compile time, and @Inherited is ignored by reflection|||false, false, false: annotation không ghi @Retention bị bỏ lúc biên dịch, còn @Inherited bị reflection bỏ qua",
              "false, true, true: default retention is CLASS, and @Inherited passes annotations down from both superclasses and interfaces|||false, true, true: retention mặc định là CLASS, còn @Inherited truyền annotation xuống từ cả lớp cha lẫn interface",
              "false, true, false: default retention is CLASS (RuntimeInvisibleAnnotations in javap), and @Inherited works from superclass to subclass only, NOT from interfaces|||false, true, false: retention mặc định là CLASS (RuntimeInvisibleAnnotations trong javap), còn @Inherited chỉ truyền từ lớp cha sang lớp con, KHÔNG truyền từ interface"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (real run: chay/jvc-4-5-quiz/06-retention-inherited.txt and 06b-javap-retention.txt). Without @Retention, Java defaults to RetentionPolicy.CLASS: javac writes it into the .class file as RuntimeInvisibleAnnotations (confirmed by javap -v), so the JVM does NOT load it for reflection and getAnnotation returns null (false). For @Inherited, the JDK specification restricts inheritance strictly to class-to-subclass relationships (KhoCha -> KhoCon is true); implementing an interface NEVER inherits annotations from that interface (CongThanhToan -> CongMomo is false), and methods do not inherit annotations either (lesson 4.3). C is the tempting one: it knows the CLASS default trap, yet assumes @Inherited also covers interfaces. In practice: always write @Retention(RetentionPolicy.RUNTIME) for reflection-read annotations, and if you scan interfaces too, walk cls.getInterfaces() explicitly (which is what Spring's AnnotationUtils does).|||D đúng (chạy thật: chay/jvc-4-5-quiz/06-retention-inherited.txt và 06b-javap-retention.txt). Không ghi @Retention thì mặc định của Java là RetentionPolicy.CLASS: javac vẫn ghi nó vào tệp .class dưới mục RuntimeInvisibleAnnotations (đã kiểm bằng javap -v), nhưng JVM KHÔNG nạp nó cho reflection nên getAnnotation trả null (false). Với @Inherited, đặc tả JDK giới hạn chặt việc kế thừa chỉ giữa lớp cha và lớp con (KhoCha -> KhoCon là true); lớp hiện thực interface KHÔNG BAO GIỜ thừa hưởng annotation từ interface đó (CongThanhToan -> CongMomo là false), và phương thức cũng không kế thừa annotation (bài 4.3). C là phương án hấp dẫn nhất: nó biết bẫy mặc định CLASS nhưng lại tưởng @Inherited áp dụng cho cả interface. Thực tế: luôn ghi rõ @Retention(RetentionPolicy.RUNTIME) nếu đọc lúc chạy, và nếu cần đọc annotation từ interface thì phải tự duyệt cls.getInterfaces() (đó là lý do Spring có AnnotationUtils)."
          },
          {
            "question": "A JDK dynamic proxy wraps DichVuGuiThat (which implements DichVuGui). Inside DichVuGuiThat.guiNhieu(String... ds), the loop calls this.guiMot(ten). Main invokes proxy.guiNhieu(\"an\", \"binh\"), then tries (DichVuGuiThat) proxy. What does the real run print?|||Một JDK dynamic proxy bọc DichVuGuiThat (hiện thực DichVuGui). Bên trong DichVuGuiThat.guiNhieu(String... ds), vòng lặp gọi this.guiMot(ten). Hàm main gọi proxy.guiNhieu(\"an\", \"binh\"), rồi thử ép kiểu (DichVuGuiThat) proxy. Lần chạy thật in ra gì?",
            "options": [
              "Handler intercepts 3 calls ([guiNhieu, guiMot, guiMot]) and casting to DichVuGuiThat succeeds|||Handler chặn 3 lần ([guiNhieu, guiMot, guiMot]) và ép sang DichVuGuiThat thành công",
              "Handler intercepts 3 calls ([guiNhieu, guiMot, guiMot]), but casting to DichVuGuiThat throws ClassCastException|||Handler chặn 3 lần ([guiNhieu, guiMot, guiMot]), nhưng ép sang DichVuGuiThat ném ClassCastException",
              "Handler intercepts only 1 call ([guiNhieu]) because this.guiMot bypasses the proxy, and casting to DichVuGuiThat throws ClassCastException|||Handler chỉ chặn 1 lần ([guiNhieu]) vì this.guiMot bỏ qua proxy, và ép sang DichVuGuiThat ném ClassCastException",
              "Handler intercepts only 1 call ([guiNhieu]), while casting to DichVuGuiThat succeeds because the proxy wraps DichVuGuiThat|||Handler chỉ chặn 1 lần ([guiNhieu]), còn ép sang DichVuGuiThat thành công vì proxy đang bọc DichVuGuiThat"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (real run: chay/jvc-4-5-quiz/07-proxy-self-call.txt). Two fundamental rules of java.lang.reflect.Proxy show up together (lesson 4.3): (1) Once the handler calls method.invoke(target, a), execution runs inside the real DichVuGuiThat object, where this points to target — NOT to the proxy. So this.guiMot(ten) compiles to aload_0; invokevirtual directly on target, completely bypassing the InvocationHandler (intercepted count is 1: [guiNhieu]). This is the exact root cause of @Transactional self-invocation failing in Spring. (2) The generated $ProxyN class extends java.lang.reflect.Proxy and implements DichVuGui; it does NOT extend DichVuGuiThat, so instanceof DichVuGuiThat is false and casting throws ClassCastException. B is the tempting one: it knows JDK proxy cannot be cast to the implementation class, yet expects internal calls to pass through the proxy anyway. In practice: inject/program against the interface, and separate self-called methods into another bean (or call through the proxy) when an interceptor must run on them.|||C đúng (chạy thật: chay/jvc-4-5-quiz/07-proxy-self-call.txt). Hai quy tắc cốt lõi của java.lang.reflect.Proxy xuất hiện cùng lúc (bài 4.3): (1) Khi handler gọi method.invoke(target, a), luồng thực thi đã vào bên trong đối tượng DichVuGuiThat thật, nơi this trỏ tới target — KHÔNG phải proxy. Nên this.guiMot(ten) dịch thành aload_0; invokevirtual trực tiếp trên target, bỏ qua hoàn toàn InvocationHandler (số lần chặn chỉ là 1: [guiNhieu]). Đây chính là nguyên nhân gốc làm @Transactional tự gọi bị trượt trong Spring. (2) Lớp $ProxyN sinh ra kế thừa java.lang.reflect.Proxy và hiện thực DichVuGui; nó KHÔNG kế thừa DichVuGuiThat, nên instanceof DichVuGuiThat là false và ép kiểu ném ClassCastException. B là phương án hấp dẫn nhất: nó nhớ JDK proxy không ép sang lớp cài đặt được, nhưng vẫn tưởng lời gọi bên trong đi qua proxy. Thực tế: hãy tiêm và lập trình theo interface, và tách hàm cần được chặn sang bean khác (hoặc gọi qua proxy) thay vì tự gọi qua this."
          },
          {
            "question": "@TacVu has @Retention(RetentionPolicy.SOURCE). KiemTacVuProcessor (extends AbstractProcessor) reports a compile error if a @TacVu method has parameters. You compile TacVuSai (which has @TacVu void donDep(String ten)) with -processor KiemTacVuProcessor, then with -proc:none, and finally compile and run TacVuDung (@TacVu void donDep()) checking getAnnotation(TacVu.class). Which statement matches the real run?|||@TacVu có @Retention(RetentionPolicy.SOURCE). KiemTacVuProcessor (kế thừa AbstractProcessor) báo lỗi biên dịch nếu hàm @TacVu có tham số. Bạn biên dịch TacVuSai (có @TacVu void donDep(String ten)) bằng -processor KiemTacVuProcessor, rồi bằng -proc:none, cuối cùng biên dịch và chạy TacVuDung (@TacVu void donDep()) kiểm tra getAnnotation(TacVu.class). Phát biểu nào khớp với lần chạy thật?",
            "options": [
              "javac with -processor rejects TacVuSai at compile time (exit 1) despite SOURCE retention; -proc:none compiles TacVuSai silently (exit 0); TacVuDung prints null at runtime|||javac với -processor chặn TacVuSai ngay lúc biên dịch (exit 1) dù retention là SOURCE; -proc:none biên dịch TacVuSai êm ru (exit 0); lúc chạy TacVuDung in null",
              "javac with -processor fails to see @TacVu because retention is SOURCE — you must change it to RUNTIME for AbstractProcessor to work|||javac với -processor không thấy @TacVu vì retention là SOURCE — bạn phải đổi sang RUNTIME thì AbstractProcessor mới chạy được",
              "Both -processor and -proc:none reject TacVuSai because AbstractProcessor checks cannot be disabled once on the classpath|||Cả -processor lẫn -proc:none đều chặn TacVuSai vì kiểm tra của AbstractProcessor không tắt được khi đã có trên classpath",
              "javac compiles TacVuSai cleanly; KiemTacVuProcessor runs at JVM startup and throws an error before main executes|||javac biên dịch TacVuSai xong xuôi; KiemTacVuProcessor chạy lúc khởi động JVM và ném lỗi trước khi main chạy"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (real run: chay/jvc-4-5-quiz/08-processor.txt, JDK 21.0.9). An AbstractProcessor runs inside javac while the compiler still holds the AST (syntax tree) of the source files, so RetentionPolicy.SOURCE is completely visible to it — in fact, SOURCE is the preferred retention for compile-time-only annotations because it leaves zero bytes in the .class file (lesson 4.3, lab 4.4 ticket 4). Passing -proc:none turns annotation processing off, so TacVuSai compiles with exit 0. And when TacVuDung runs, ham.getAnnotation(TacVu.class) returns null because SOURCE annotations are discarded before emitting bytecode. B is the tempting one: it confuses reflection (which runs on the JVM and needs RUNTIME) with annotation processing (which runs inside javac on the source model). In practice: prefer compile-time processors (like MapStruct or custom lint processors) to catch bad annotations at build time with zero runtime reflection overhead, and make sure your build tool registers the processor explicitly (JDK 21 warns when relying on implicit classpath discovery).|||A đúng (chạy thật: chay/jvc-4-5-quiz/08-processor.txt, JDK 21.0.9). Một AbstractProcessor chạy ngay bên trong javac khi trình biên dịch vẫn đang giữ cây cú pháp (AST) của tệp nguồn, nên RetentionPolicy.SOURCE hoàn toàn nhìn thấy được — thực ra SOURCE còn là lựa chọn tốt nhất cho annotation chỉ dùng lúc biên dịch vì không để lại byte thừa nào trong tệp .class (bài 4.3, lab 4.4 phiếu 4). Cờ -proc:none tắt xử lý annotation, nên TacVuSai biên dịch qua êm ru với exit 0. Và khi chạy TacVuDung, ham.getAnnotation(TacVu.class) trả về null vì annotation SOURCE đã bị bỏ trước khi xuất bytecode. B là phương án hấp dẫn nhất: nó nhầm giữa reflection (chạy trên JVM, cần RUNTIME) với annotation processor (chạy trong javac trên mô hình mã nguồn). Thực tế: ưu tiên processor lúc biên dịch (như MapStruct hoặc bộ kiểm tra riêng) để bắt lỗi annotation ngay lúc build mà không tốn chi phí reflection lúc chạy, và cấu hình processor tường minh trong công cụ build (JDK 21 cảnh báo khi để javac tự tìm trên classpath)."
          }
        ]
      },
    },
  ],
};
