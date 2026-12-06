/**
 * java-core-chuyen-sau — Chapter 11 — Design patterns inside the JDK / Chương 11 — Mẫu thiết kế ngay trong JDK
 * Soạn: Claude Sonnet 5.5 (claude -p, gói Max) theo scratchpad agy-a-java-core-chuyen-sau/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật JDK 21, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-12-05T20:41. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 11 — Design patterns inside the JDK|||Chương 11 — Mẫu thiết kế ngay trong JDK",
  description: "Nhận ra mẫu thiết kế trong chính thư viện chuẩn và dùng đúng chỗ.",
  lessons: [
    {
      title: "11.1 — Creational patterns in the JDK: singleton, static factory, builder, flyweight — and thread-safe singletons|||11.1 — Mẫu khởi tạo trong JDK: singleton, static factory, builder, flyweight — và singleton an toàn đa luồng",
      slug: "jvc-11-1-pattern-khoi-tao",
      type: "LESSON",
      isFreePreview: true,
      description: "Đọc thẳng mã nguồn và bytecode JDK 21 của bốn mẫu khởi tạo — Static Factory (List.of, EnumSet.noneOf, Integer.valueOf), Builder (StringBuilder, HttpClient.newBuilder, CacheConfig.Builder), Flyweight (IntegerCache, JEP 390) và đủ năm cách viết Singleton (từ Runtime đến enum, tấn công reflection/deserialization và hai ClassLoader).",
      // tiêu đề Gemini đề xuất (chưa dùng): 11.1 — Creational patterns in JDK: singleton, static factory, builder & flyweight|||11.1 — Mẫu khởi tạo trong JDK: singleton, static factory, builder & flyweight
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.1 · Creational Patterns in the JDK</span>
<h2>Stop memorizing GoF diagrams — read Static Factory, Builder, Flyweight, and all five Singletons straight inside JDK 21</h2>
<p class="lead">Most Java learners meet creational design patterns as abstract UML boxes and forget them a week after the exam. Yet every time you call <code>List.of(...)</code>, <code>Integer.valueOf(42)</code>, <code>StringBuilder</code>, <code>HttpClient.newBuilder()</code>, or <code>Runtime.getRuntime()</code>, you are calling production implementations of those exact patterns written by the JDK authors themselves. By the end of this lesson you will trace four creational patterns directly inside OpenJDK 21 source and bytecode, build and stress-test all five ways to write a thread-safe Singleton, break class-based Singletons with reflection, deserialization, and dual ClassLoaders, and know when to choose an <code>enum</code> Singleton versus a Spring DI bean.</p>

<div class="callout ok"><p>↪ Already covered on this site: <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-n2-1-solid">PRO192 N2.1 — Good OO design &amp; SOLID basics</a> introduced the five SOLID principles; <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs4-on">PRO192 CS.4 — Object contracts &amp; immutability exercises</a> practiced static factories and builders on immutable value objects; and <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs7-on">PRO192 CS.7 — SOLID &amp; design pattern exercises</a> gave an introductory overview of Strategy, Factory, Singleton, Builder, Observer, and Template Method. <strong>We do not repeat those introductory exercises here</strong> — this lesson opens OpenJDK 21 source and bytecode to examine how the JDK itself implements Static Factory, Builder, Flyweight, and Singleton, compares all five Singleton forms side by side under concurrency and attacks, and connects directly to our capstone server <strong>CTCache</strong> and 3–4 year Java backend interviews.</p></div>

<h3>1. The big picture: four creational patterns hiding in plain sight in JDK 21</h3>
<p>Every Java constructor (<code>new Foo(...)</code>) comes with three rigid constraints baked into the language: (1) it must bear the exact name of its class, (2) it <em>always</em> allocates a brand-new object on the heap, and (3) it can only return an instance of that exact class, never a hidden subtype. When a library needs to cache instances, pick an optimized internal subclass, validate ten optional settings cleanly, or enforce a single process-wide entry point, plain <code>new</code> gets in the way.</p>

<p>The JDK solves these four problems with four creational patterns you already call every day:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Static Factory Method — <code>List.of()</code>, <code>EnumSet.noneOf()</code>, <code>Integer.valueOf()</code></div><div class="lz-nsub">A named <code>static</code> method replaces <code>new</code>: it can return a cached instance or a hidden package-private subclass tailored to input size.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Builder — <code>StringBuilder</code> and <code>HttpClient.newBuilder()</code></div><div class="lz-nsub">Separates step-by-step construction from the final immutable product (<code>String</code> or <code>HttpClient</code>), avoiding 10-argument constructors and half-configured objects.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Flyweight — <code>IntegerCache</code>, <code>Boolean.valueOf()</code>, <code>List.of()</code></div><div class="lz-nsub">Shares immutable data stored inside the object (<em>intrinsic state</em>) while keeping caller-specific context (<em>extrinsic state</em>) outside to cut heap pressure — at the cost of strict immutability and never locking on shared instances.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Singleton — <code>Runtime.getRuntime()</code> and single-element <code>enum</code></div><div class="lz-nsub">Guarantees one instance per ClassLoader with safe cross-thread publication, while forcing you to defend against reflection, deserialization, and hidden global state.</div></div></div>
</div>

<p>Note that GoF's catalog classifies <em>Flyweight</em> as a structural pattern, whereas in Java it almost always appears <strong>inside a Static Factory</strong> (such as <code>Integer.valueOf</code> and <code>List.of</code>) to control object creation — which is why Java interviews group Static Factory, Builder, Flyweight, and Singleton together. For the remaining structural and behavioural patterns in the JDK (Decorator, Adapter, Proxy, Iterator, Strategy, Template Method, Observer, Command), see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">Lesson 11.2</a>.</p>

<p><strong>Coming from Node.js:</strong> if you mainly write Express or Next.js backends, you may wonder why Java makes such a fuss over Builders and thread-safe Singletons. In JavaScript, passing an options object like <code>fetch(url, { method: 'POST', signal })</code> with destructuring and defaults gives you named optional parameters for free — Java constructors have neither named arguments nor default parameter values, so Builder fills that gap. Likewise, a Node.js module is cached once on a single event-loop thread, giving you an eager Singleton without <code>volatile</code> or locks; on the multi-threaded JVM, naive lazy initialization can silently create eight instances simultaneously on eight CPU cores.</p>

<h3>2. Static Factory Method inside the JDK: <code>List.of</code>, <code>EnumSet.noneOf</code>, and <code>Integer.valueOf</code></h3>
<p><strong>Everyday analogy:</strong> calling a constructor (<code>new ArrayList&lt;&gt;()</code>) is like walking straight into a hotel and demanding room 304 by number. Calling a <strong>Static Factory Method</strong> (<code>List.of(...)</code>) is like talking to the front desk: you tell the receptionist how many guests you have, and the hotel quietly hands you an empty lobby voucher (0 guests), a compact studio (1–2 guests), or a multi-room suite (3+ guests) — without exposing its internal room classes.</p>

<p>In <em>Effective Java</em> (Item 1), Joshua Bloch summarizes five concrete advantages of Static Factory Methods over public constructors, and JDK 21 uses every single one:</p>
<ol>
  <li><strong>They have descriptive names:</strong> <code>BigInteger.probablePrime(...)</code> or <code>Duration.ofSeconds(3)</code> reads cleanly, whereas overloaded constructors with identical parameter types cannot even compile.</li>
  <li><strong>They do not have to allocate a new object each time:</strong> <code>List.of()</code> returns the same <code>EMPTY_LIST</code> constant every call; <code>Boolean.valueOf(true)</code> returns <code>Boolean.TRUE</code>; <code>Integer.valueOf(42)</code> returns a cached element from <code>IntegerCache</code>.</li>
  <li><strong>They can return any subtype of the return type:</strong> <code>List.of(...)</code> returns the public interface <code>List&lt;E&gt;</code> while hiding package-private classes.</li>
  <li><strong>The returned class can vary from call to call based on input parameters:</strong> <code>EnumSet.noneOf(Class)</code> returns <code>RegularEnumSet</code> (backed by a single 64-bit <code>long</code> bitmask) when the enum has &lt;= 64 constants, and switches transparently to <code>JumboEnumSet</code> (backed by a <code>long[]</code>) when the enum has 65+ constants!</li>
  <li><strong>The implementation class does not even have to exist when the API is compiled:</strong> service-provider frameworks like JDBC (<code>DriverManager.getConnection(...)</code>) return driver implementations loaded at runtime.</li>
</ol>

<p><strong>Inside JDK 21 source — <code>ngu-canh/jdk-src/ImmutableCollections.java</code> (lines 96–118, 168–176, 212–224, 553–577):</strong> when JEP 269 (JDK 9) introduced <code>List.of(...)</code>, the JDK team did <em>not</em> wrap an <code>ArrayList</code>. Look at the exact OpenJDK 21 source in <code>ImmutableCollections.java</code>:</p>

<pre><code class="language-java"><span class="tok-comment">// ngu-canh/jdk-src/ImmutableCollections.java (OpenJDK 21.0.9, lines 96 &amp; 168–176 &amp; 212–224)</span>
static final ListN&lt;?&gt; EMPTY_LIST;

@SuppressWarnings("unchecked")
static &lt;E&gt; List&lt;E&gt; listCopy(Collection&lt;? extends E&gt; coll) {
    if (coll instanceof List12 || (coll instanceof ListN&lt;?&gt; c &amp;&amp; !c.allowNulls)) {
        return (List&lt;E&gt;)coll; <span class="tok-comment">// ZERO copy if already an immutable null-free list!</span>
    } else if (coll.isEmpty()) {
        return List.of();
    } else {
        return (List&lt;E&gt;)List.of(coll.toArray());
    }
}

@SuppressWarnings("unchecked")
static &lt;E&gt; List&lt;E&gt; listFromTrustedArray(Object... input) {
    assert input.getClass() == Object[].class;
    for (Object o : input) {
        Objects.requireNonNull(o);
    }
    return switch (input.length) {
        case 0  -&gt; (List&lt;E&gt;) ImmutableCollections.EMPTY_LIST;
        case 1  -&gt; (List&lt;E&gt;) new List12&lt;&gt;(input[0]);
        case 2  -&gt; (List&lt;E&gt;) new List12&lt;&gt;(input[0], input[1]);
        default -&gt; (List&lt;E&gt;) new ListN&lt;&gt;(input, false);
    };
}

<span class="tok-comment">// ngu-canh/jdk-src/ImmutableCollections.java (lines 552–577)</span>
@jdk.internal.ValueBased
static final class List12&lt;E&gt; extends AbstractImmutableList&lt;E&gt; implements Serializable {
    @Stable private final E e0;
    @Stable private final Object e1;

    List12(E e0) {
        this.e0 = Objects.requireNonNull(e0);
        this.e1 = EMPTY; <span class="tok-comment">// sentinel marking an unused 2nd slot (enables constant folding)</span>
    }

    List12(E e0, E e1) {
        this.e0 = Objects.requireNonNull(e0);
        this.e1 = Objects.requireNonNull(e1);
    }

    @Override public int size() { return e1 != EMPTY ? 2 : 1; }
}</code></pre>

<p>Look closely at <code>List12</code> above: it stores elements directly in two <code>@Stable private final</code> fields (<code>e0</code> and <code>e1</code>), using a static <strong>sentinel</strong> (a special placeholder object distinguishing an unused slot from a real element, here <code>EMPTY</code>) when there is only 1 element — <strong>no <code>Object[]</code> backing array is allocated at all!</strong> That saves an entire array object header and one pointer indirection for every 1- or 2-element immutable list across the JVM.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">0 elements</span><span class="lz-t"><code>List.of()</code></span><span class="lz-d">Returns the single archived <code>ImmutableCollections.EMPTY_LIST</code> constant (zero heap allocation).</span></div>
<div class="lz-step"><span class="lz-k">1–2 elements</span><span class="lz-t"><code>List.of(a)</code> / <code>List.of(a, b)</code></span><span class="lz-d">Allocates field-based <code>ImmutableCollections$List12</code> (fields <code>e0</code>, <code>e1</code>; no backing array).</span></div>
<div class="lz-step"><span class="lz-k">3+ elements</span><span class="lz-t"><code>List.of(a, b, c, ...)</code></span><span class="lz-d">Allocates array-backed <code>ImmutableCollections$ListN</code>; rejects any <code>null</code> element eagerly.</span></div>
<div class="lz-step"><span class="lz-k">Defensive copy</span><span class="lz-t"><code>List.copyOf(coll)</code></span><span class="lz-d">If <code>coll</code> is already a null-free <code>List12</code> or <code>ListN</code>, returns <code>coll</code> itself in O(1) with zero copy.</span></div>
</div>

<p>Inspecting <code>java.util.List</code> with <code>javap -p -c java.util.List</code> confirms the exact bytecode of <code>List.of()</code> and <code>List.of(E)</code>:</p>
<pre><code class="language-bash">javap -p -c java.util.List</code></pre>
<div class="out">  public static &lt;E&gt; java.util.List&lt;E&gt; of();
    Code:
       0: getstatic     #90                 // Field java/util/ImmutableCollections.EMPTY_LIST:Ljava/util/ImmutableCollections$ListN;
       3: areturn

  public static &lt;E&gt; java.util.List&lt;E&gt; of(E);
    Code:
       0: new           #96                 // class java/util/ImmutableCollections$List12
       3: dup
       4: aload_0
       5: invokespecial #98                 // Method java/util/ImmutableCollections$List12."&lt;init&gt;":(Ljava/lang/Object;)V
       8: areturn</div>

<p>And look at <code>ngu-canh/jdk-src/Integer.java</code> (lines 1079–1108): JDK 9 originally marked <code>public Integer(int value)</code> as <code>@Deprecated(since="9")</code>, and <strong>JDK 16 (JEP 390)</strong> upgraded it to <code>forRemoval = true</code> (the annotation you see in JDK 21 below), directing every caller to the static factory <code>Integer.valueOf(int i)</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// ngu-canh/jdk-src/Integer.java (OpenJDK 21.0.9, lines 1079–1108)</span>
<span class="tok-comment">// Note: JDK 9 added @Deprecated(since="9"); JDK 16 (JEP 390) added forRemoval = true</span>
@IntrinsicCandidate
public static Integer valueOf(int i) {
    if (i &gt;= IntegerCache.low &amp;&amp; i &lt;= IntegerCache.high)
        return IntegerCache.cache[i + (-IntegerCache.low)];
    return new Integer(i);
}

@Deprecated(since="9", forRemoval = true)
public Integer(int value) {
    this.value = value;
}</code></pre>

<p><strong>Run it step by step (Demo 1):</strong> inspect the hidden runtime classes behind <code>List.of</code>, <code>List.copyOf</code>, <code>EnumSet.noneOf</code> (5 vs 65 constants), <code>Boolean.valueOf</code>, and <code>Duration.ofSeconds(0)</code>:</p>
<pre><code class="language-bash">java chay/jvc-11-1-pattern-khoi-tao/01-static-factory-jdk.java</code></pre>
<div class="out">=== 1. List.of() hides 3 internal implementations ===
List.of()         -&gt; java.util.ImmutableCollections$ListN | same instance? true
List.of(1 elem)   -&gt; java.util.ImmutableCollections$List12
List.of(2 elems)  -&gt; java.util.ImmutableCollections$List12
List.of(3 elems)  -&gt; java.util.ImmutableCollections$ListN

=== 2. List.copyOf() zero-copy shortcut ===
copyOf(immutable) == original? true
copyOf(ArrayList) == original? false -&gt; java.util.ImmutableCollections$ListN

=== 3. EnumSet.noneOf() chooses subclass by enum size ===
5 constants  -&gt; java.util.RegularEnumSet
65 constants -&gt; java.util.JumboEnumSet

=== 4. Constant-reusing static factories (Boolean &amp; Duration) ===
Boolean.valueOf(true) == Boolean.TRUE   -&gt; true
Duration.ofSeconds(0) == Duration.ZERO  -&gt; true</div>

<p><strong>Standard JDK naming conventions for static factories (worth memorizing for clean API design):</strong></p>
<table>
  <thead><tr><th>Prefix / Name</th><th>Meaning</th><th>JDK 21 Example</th></tr></thead>
  <tbody>
    <tr><td><code>from</code></td><td>Type-conversion from a single parameter</td><td><code>Instant.from(temporal)</code>, <code>Date.from(instant)</code></td></tr>
    <tr><td><code>of</code></td><td>Aggregation from multiple parameters</td><td><code>List.of(a, b)</code>, <code>EnumSet.of(A, B)</code>, <code>Duration.ofSeconds(3)</code></td></tr>
    <tr><td><code>valueOf</code></td><td>Verbose alternative to <code>from</code> / <code>of</code>, often with caching</td><td><code>Integer.valueOf(42)</code>, <code>BigDecimal.valueOf(100)</code></td></tr>
    <tr><td><code>getInstance</code> / <code>instance</code></td><td>Returns a shared or singleton instance</td><td><code>Runtime.getRuntime()</code>, <code>StackWalker.getInstance()</code></td></tr>
    <tr><td><code>create</code> / <code>newInstance</code></td><td>Guarantees a brand-new instance each call</td><td><code>Array.newInstance(...)</code>, <code>Executors.newVirtualThreadPerTaskExecutor()</code></td></tr>
    <tr><td><code>getType</code> / <code>newType</code></td><td>Factory lives in a <em>different</em> utility class</td><td><code>Files.newBufferedReader(path)</code>, <code>Files.getFileStore(path)</code></td></tr>
  </tbody>
</table>

<p><strong>Trade-offs (two real limitations of Static Factory Methods):</strong> first, a class with only <code>private</code> constructors cannot be subclassed (which actually encourages composition over inheritance — see <code>ImmutableCollections</code>); second, static factories do not stand out in Javadoc the way constructors do, which is why following the standard naming table above matters so much.</p>

<h3>3. Two real flavors of Builder in the JDK: <code>StringBuilder</code> vs <code>HttpClient.newBuilder()</code></h3>
<p><strong>Everyday analogy:</strong> building a customized bubble-tea order at a counter — you pick base tea, sugar level, ice level, and toppings step by step in any order, and only when you say "confirm" does the barista seal the final cup. Nobody forces you to shout <code>new Drink("oolong", 50, 30, true, false, null, "L", true)</code> and pray you didn't swap sugar and ice!</p>

<p>Interviews often lump every class whose name ends in <code>Builder</code> together, but JDK 21 actually contains <strong>two distinct flavors of Builder</strong> with very different semantics:</p>

<ol>
  <li><strong>Flavor A — Mutable Accumulator Builder (<code>StringBuilder</code>):</strong> you mutate a growable internal buffer via fluent methods returning <code>this</code> (<code>append</code>, <code>insert</code>, <code>delete</code>, <code>repeat</code> added in JDK 21), and call <code>toString()</code> to snapshot an immutable <code>String</code>. Inspecting <code>ngu-canh/jdk-src/AbstractStringBuilder.java</code> (lines 62–107) and <code>ngu-canh/jdk-src/StringBuilder.java</code> (lines 105–107 &amp; 471–476) reveals two details most developers miss:
    <ul>
      <li><code>AbstractStringBuilder</code> is an <code>abstract sealed class</code> permitting only <code>StringBuilder</code> and <code>StringBuffer</code>, backed by a compact <code>byte[] value</code> plus a <code>byte coder</code> (LATIN1 vs UTF16 from JEP 254 — see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-2-string-ben-trong">Lesson 2.2</a>).</li>
      <li><code>StringBuilder.toString()</code> explicitly executes <code>return new String(this);</code> ("Create a copy, don't share the array"), so mutating the builder afterward <em>never</em> corrupts previously created <code>String</code> snapshots!</li>
    </ul>
  </li>
  <li><strong>Flavor B — Immutable-Product Configuration Builder (<code>HttpClient.newBuilder()</code>, JEP 321 in JDK 11; <code>HttpRequest.newBuilder()</code>):</strong> solves the <strong>telescoping constructor</strong> problem (chaining many overloaded constructors with progressively more parameters — 3-arg, 5-arg, 10-arg — for settings like <code>connectTimeout</code>, <code>followRedirects</code>, <code>version</code>, <code>executor</code>, <code>proxy</code>, <code>sslContext</code>, <code>authenticator</code>, <code>cookieHandler</code>, <code>localAddress</code>, where callers easily swap arguments of the same type). Look at <code>javap -p -c java.net.http.HttpClient</code>:</li>
</ol>

<pre><code class="language-java"><span class="tok-comment">// ngu-canh/jdk-src/StringBuilder.java (OpenJDK 21.0.9, lines 104–107 &amp; 471–476)</span>
@IntrinsicCandidate
public StringBuilder() {
    super(16);
}

@Override
@IntrinsicCandidate
public String toString() {
    <span class="tok-comment">// Create a copy, don't share the array</span>
    return new String(this);
}</code></pre>

<pre><code class="language-bash">javap -p -c java.net.http.HttpClient</code></pre>
<div class="out">public abstract class java.net.http.HttpClient implements java.lang.AutoCloseable {
…
  public static java.net.http.HttpClient newHttpClient();
    Code:
       0: invokestatic  #7                  // Method newBuilder:()Ljava/net/http/HttpClient$Builder;
       3: invokeinterface #13,  1           // InterfaceMethod java/net/http/HttpClient$Builder.build:()Ljava/net/http/HttpClient;
       8: areturn

  public static java.net.http.HttpClient$Builder newBuilder();
    Code:
       0: new           #19                 // class jdk/internal/net/http/HttpClientBuilderImpl
       3: dup
       4: invokespecial #21                 // Method jdk/internal/net/http/HttpClientBuilderImpl."&lt;init&gt;":()V
       7: areturn</div>

<p>Notice how <strong>Static Factory and Builder work together</strong> in <code>HttpClient</code>: <code>HttpClient</code> is an <code>abstract class</code>, <code>HttpClient.Builder</code> is a public <code>interface</code>, <code>HttpClient.newBuilder()</code> is a static factory returning the hidden internal class <code>jdk.internal.net.http.HttpClientBuilderImpl</code>, and <code>.build()</code> produces the hidden, immutable, thread-safe <code>jdk.internal.net.http.HttpClientFacade</code>! Notice also that in JDK 21, <code>HttpClient implements AutoCloseable</code> so it can cleanly shut down its internal executor and selector threads in a <code>try-with-resources</code> block.</p>

<p><strong>Applying Flavor B to CTCache:</strong> in our capstone cache server, <code>CacheConfig</code> has required fields (<code>host</code>, <code>port</code>) and optional settings (<code>maxEntries</code>, <code>defaultTtl</code>, <code>allowedCommands</code>). Passing required arguments into <code>CacheConfig.builder(host, port)</code> makes it impossible to forget them at compile time, validating all invariants once inside <code>build()</code> guarantees no invalid object ever exists, and <code>List.copyOf(b.allowedCommands)</code> ensures mutating the caller's list after <code>build()</code> cannot corrupt the built config.</p>

<p><strong>Run it step by step (Demo 2):</strong> observe <code>StringBuilder</code>'s snapshot isolation, <code>HttpClient</code>'s hidden Builder/Product classes, CTCache's validated <code>CacheConfig.Builder</code>, and live <code>SelectorManager</code> threads created when four <code>HttpClient</code> instances remain unclosed vs after calling <code>close()</code> (JDK 21):</p>
<pre><code class="language-java"><span class="tok-comment">// Excerpt from chay/jvc-11-1-pattern-khoi-tao/02-builder-jdk-and-ctcache.java</span>
HttpClient.Builder hb = HttpClient.newBuilder()
        .version(HttpClient.Version.HTTP_2)
        .connectTimeout(Duration.ofSeconds(3))
        .followRedirects(HttpClient.Redirect.NORMAL);
try (HttpClient client = hb.build()) {
    System.out.println("Hidden Product impl -&gt; " + client.getClass().getName());
}

CacheConfig cfg = CacheConfig.builder("127.0.0.1", 18810)
        .maxEntries(50_000)
        .defaultTtl(Duration.ofSeconds(90))
        .allowedCommands(callerList)
        .build();</code></pre>
<pre><code class="language-bash">java chay/jvc-11-1-pattern-khoi-tao/02-builder-jdk-and-ctcache.java</code></pre>
<div class="out">=== 1. StringBuilder: mutable accumulator builder ===
append returns this? true
capacity grew: 16 -&gt; 34
snap1 (untouched): SET user:42 ctcache-value
snap2 (after edit): SET user:42 ctcache-value EX 60

=== 2. HttpClient.newBuilder(): immutable product builder ===
Hidden Builder impl -&gt; jdk.internal.net.http.HttpClientBuilderImpl
Hidden Product impl -&gt; jdk.internal.net.http.HttpClientFacade
version=HTTP_2, timeout=PT3S, redirects=NORMAL

=== 3. CTCache CacheConfig.Builder: validation + defensive copy ===
Built config: CacheConfig{host='127.0.0.1', port=18810, maxEntries=50000, defaultTtl=PT1M30S, commands=[GET, SET, EXPIRE]}
Validation caught in build(): Invalid port: 0

=== 4. HttpClient per-call cost: live SelectorManager threads ===
Live SelectorManager threads for 4 unclosed clients: 4 -&gt; [HttpClient-2-SelectorManager, HttpClient-3-SelectorManager, HttpClient-4-SelectorManager, HttpClient-5-SelectorManager]
Live SelectorManager threads after close(): 0</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — calling <code>HttpClient.newHttpClient()</code> (or <code>newBuilder().build()</code>) inside every HTTP handler wastes TCP/TLS handshakes and spins up extra selector threads.</strong> As Demo 2 just showed, every built <code>HttpClient</code> spins up its own <code>SelectorManager</code> thread (<code>HttpClient-N-SelectorManager</code>), connection pool, and default executor. You lose TCP/TLS connection reuse (keep-alive), and those internal resources stay allocated until the <code>HttpClientFacade</code> becomes unreachable and is garbage-collected (which triggers <code>HttpClientImpl</code> to shut down its selector) or until you explicitly call <code>close()</code> (JDK 21). Build <code>HttpClient</code> <strong>once</strong> at startup (as a shared Spring <code>@Bean</code> or singleton field), reuse it across threads because it is thread-safe, and close it only on application shutdown.</p></div>

<h3>4. Flyweight inside the JDK: wrapper caches, custom factory pools, and the JEP 390 locking hazard</h3>
<p><strong>Everyday analogy:</strong> think of a library's shared reference textbooks. Instead of printing a separate copy of a 500-page dictionary for every desk, the library keeps a small shared pool of identical, read-only copies — that shared, immutable data inside the object is <strong>intrinsic state</strong> (e.g., <code>EvictionPolicy(mode="LRU", ttlSeconds=60)</code>). Each student's personal notes on a separate sheet represent <strong>extrinsic state</strong> — unique per-caller context stored <em>outside</em> the Flyweight (for example, cache key <code>"user:42"</code> and its expiry timestamp live in the cache entry, outside <code>EvictionPolicy</code>).</p>

<p>We already inspected <code>IntegerCache</code>'s source code and the <code>127 == 127</code> vs <code>128 == 128</code> autoboxing trap in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-1-primitive-wrapper">Lesson 2.1</a> — here we zoom in on what makes <code>IntegerCache</code> a production <strong>Flyweight</strong> and how other JDK wrapper caches differ:</p>
<ul>
  <li><strong>Three design pillars of <code>IntegerCache</code>:</strong> (1) strict immutability (<code>private final int value</code> — mutating a shared Flyweight would corrupt math JVM-wide), (2) <strong>CDS (Class Data Sharing)</strong> pre-archiving via <code>CDS.initializeFromArchive(IntegerCache.class)</code> so the default 256 objects load from the shared archive without startup allocation (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-5-jit">Lesson 1.5</a>), and (3) a tunable ceiling via HotSpot's <code>-XX:AutoBoxCacheMax=&lt;n&gt;</code> (while JLS §5.1.7 mandates at least <code>[-128, 127]</code>).</li>
  <li><strong>How other JDK wrapper Flyweights differ from <code>Integer</code>:</strong> <code>Boolean.valueOf</code> reuses 2 constants (<code>TRUE</code>, <code>FALSE</code>); <code>Byte.valueOf</code> caches all 256 values (<code>-128..127</code>); <code>Short.valueOf</code> and <code>Long.valueOf</code> cache a <em>fixed</em> <code>[-128..127]</code>; and <code>Character.valueOf</code> caches a <em>fixed</em> unsigned <code>[0..127]</code>. <strong>Only <code>Integer</code> honors <code>-XX:AutoBoxCacheMax</code></strong> — raising that flag does <em>not</em> expand <code>Short</code>, <code>Long</code>, or <code>Character</code> caches, as Demo 3 proves below!</li>
</ul>

<p><strong>Building your own thread-safe Flyweight factory pool for CTCache:</strong> suppose CTCache holds 300,000 cache entries, yet almost all of them share only 4 combinations of <code>(mode, ttlSeconds)</code>. By hiding the constructor and backing <code>EvictionPolicy.of(mode, ttlSeconds)</code> with a <code>ConcurrentHashMap</code>, callers reuse the exact same 4 immutable instances:</p>

<pre><code class="language-java"><span class="tok-comment">// Excerpt from chay/jvc-11-1-pattern-khoi-tao/03-flyweight-integer-cache.java</span>
static final class EvictionPolicy {
    private static final Map&lt;PolicyKey, EvictionPolicy&gt; POOL = new ConcurrentHashMap&lt;&gt;();
    private record PolicyKey(String mode, int ttlSeconds) {}

    private final String mode;     <span class="tok-comment">// intrinsic state (4 B ref under compressed oops)</span>
    private final int ttlSeconds;  <span class="tok-comment">// intrinsic state (4 B int)</span>

    private EvictionPolicy(String mode, int ttlSeconds) {
        this.mode = mode;
        this.ttlSeconds = ttlSeconds;
    }

    static EvictionPolicy of(String mode, int ttlSeconds) {
        return POOL.computeIfAbsent(
                new PolicyKey(mode, ttlSeconds),
                k -&gt; new EvictionPolicy(k.mode(), k.ttlSeconds()));
    }
}</code></pre>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Intrinsic state</span><span class="lz-v">Immutable data stored INSIDE the shared Flyweight (e.g., <code>Integer.value = 42</code>, or CTCache's <code>EvictionPolicy(mode="LRU", ttlSeconds=60)</code>). Shared by 300,000 references.</span></div>
<div class="lz-layer"><span class="lz-k">Extrinsic state</span><span class="lz-v">Unique per-entry context kept OUTSIDE the Flyweight (e.g., cache key <code>"user:42"</code> or which user account owns that reference).</span></div>
<div class="lz-layer"><span class="lz-k">Factory pool</span><span class="lz-v">A static factory (<code>Integer.valueOf</code>, <code>EvictionPolicy.of</code>) looks up existing Flyweights in an array or <code>ConcurrentHashMap</code> before allocating.</span></div>
<div class="lz-layer"><span class="lz-k">Danger zone</span><span class="lz-v">Never mutate a Flyweight and <strong>never</strong> use it as a <code>synchronized</code> monitor — two unrelated modules would lock the exact same shared object!</span></div>
</div>

<p><strong>Run it step by step (Demo 3):</strong> let's (1) compare <code>Integer</code> vs <code>Long</code> / <code>Short</code> / <code>Character</code> caches with default flags and with <code>-XX:AutoBoxCacheMax=500</code>, (2) estimate retained live heap for <strong>300,000 CTCache entries</strong> using fresh <code>EvictionPolicy</code> objects vs the 4-instance <code>ConcurrentHashMap</code> Flyweight pool, and (3) trigger the real <strong>JEP 390</strong> compiler warning on <code>Integer</code> (while noting that <code>synchronized</code> on <code>List.of()</code> and <code>"user:42"</code> produces zero compiler warnings!) and watch two unrelated modules block each other for ~190 ms on <code>Integer.valueOf(42)</code>:</p>

<pre><code class="language-bash">java chay/jvc-11-1-pattern-khoi-tao/03-flyweight-integer-cache.java</code></pre>
<p>Measured on the author's machine (JDK 21.0.9, macOS arm64, 10 cores — single run; exact heap KB and wait ms vary on your machine):</p>
<div class="out">chay/jvc-11-1-pattern-khoi-tao/03-flyweight-integer-cache.java:107: warning: [synchronization] attempt to synchronize on an instance of a value-based class
            synchronized (billingUserId) {
            ^
chay/jvc-11-1-pattern-khoi-tao/03-flyweight-integer-cache.java:117: warning: [synchronization] attempt to synchronize on an instance of a value-based class
            synchronized (cacheShardId) {
            ^
2 warnings
=== 1. JDK Wrapper Flyweight caches: Integer vs Short / Long / Character ===
Observed IntegerCache high = 127
Integer.valueOf(300)   == Integer.valueOf(300):   false
Long.valueOf(300L)     == Long.valueOf(300L):     false
Short.valueOf((short)300) == Short.valueOf((short)300): false
Character.valueOf((char)127) == (char)127:        true
Character.valueOf((char)128) == (char)128:        false

=== 2. Flyweight vs Fresh Allocation (300,000 entries, retained live heap) ===
Fresh objects  -&gt; distinct instances = 300000, retained heap = 8332 KB (checksum=360)
Flyweight pool -&gt; distinct instances = 4, retained heap = 1208 KB (checksum=360)

=== 3. Trap: synchronizing on Integer Flyweight blocks unrelated modules ===
cache-module waited 190 ms on Integer.valueOf(42) held by billing-module!
Total elapsed: 191 ms</div>

<p>Now raise the ceiling with <code>-XX:AutoBoxCacheMax=500</code> and notice that <strong>only <code>Integer</code> expands</strong> while <code>Long</code>, <code>Short</code>, and <code>Character</code> stay fixed:</p>
<pre><code class="language-bash">java -XX:AutoBoxCacheMax=500 chay/jvc-11-1-pattern-khoi-tao/03-flyweight-integer-cache.java</code></pre>
<div class="out">=== 1. JDK Wrapper Flyweight caches: Integer vs Short / Long / Character ===
Observed IntegerCache high = 500
Integer.valueOf(300)   == Integer.valueOf(300):   true
Long.valueOf(300L)     == Long.valueOf(300L):     false
Short.valueOf((short)300) == Short.valueOf((short)300): false
Character.valueOf((char)127) == (char)127:        true
Character.valueOf((char)128) == (char)128:        false</div>

<p>Check the rough memory math against HotSpot object layout from <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-3-vung-nho-doi-tuong">Lesson 1.3</a>: with compressed oops enabled, each <code>EvictionPolicy</code> instance lays out as <code>12 B</code> object header + <code>4 B</code> <code>String mode</code> reference + <code>4 B</code> <code>int ttlSeconds</code> + <code>4 B</code> alignment padding = <strong><code>24 B</code></strong>. The reference array <code>EvictionPolicy[300_000]</code> alone takes roughly <code>300,000 × 4 B ≈ 1,172 KB</code> (observed <code>1,208 KB</code> with the 4 shared Flyweights), whereas 300,000 fresh 24-byte objects add roughly <code>7,200 KB</code> of duplicates (observed <code>8,332 KB</code>). <em>Note:</em> measuring via <code>Runtime.totalMemory() - Runtime.freeMemory()</code> after <code>System.gc()</code> is only an approximate heap-delta estimate (not an exact per-object measurement from JOL), so treat the ~7 MB savings as an order-of-magnitude check rather than a byte-exact number.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — locking on a shared JDK Flyweight creates phantom cross-module deadlocks, and <code>javac</code> only catches part of the problem.</strong> Suppose a developer writes <code>synchronized (Integer.valueOf(userId))</code> to lock per user. For IDs <code>-128..127</code>, <code>Integer.valueOf(42)</code> returns the <strong>same global Flyweight object</strong> across the entire JVM, so billing and caching block — or deadlock — each other. JDK 16 added <strong>JEP 390</strong> warnings, which fire <strong>only when the static type of the lock expression is annotated <code>@jdk.internal.ValueBased</code></strong> (boxed primitives like <code>Integer</code>/<code>Boolean</code>/<code>Long</code>, <code>Optional</code>, <code>java.time</code> types). Watch out for the silent cousins: <code>String</code> is <em>not</em> value-based, and <code>List.of()</code> has static return type <code>List</code> (an interface, even though its runtime class <code>List12</code>/<code>ListN</code> is <code>@ValueBased</code>) — so <strong><code>javac</code> does NOT warn on <code>synchronized ("user:42")</code> or <code>synchronized (List.of())</code></strong> (Demo 3 compiles both with zero extra warnings!), yet both are still dangerous shared-object lock traps! Always lock on a dedicated <code>private final Object lock = new Object();</code> or a keyed lock map (<code>ConcurrentHashMap&lt;Long, ReentrantLock&gt;</code>).</p></div>

<h3>5. Singleton in the JDK (<code>Runtime</code>) and all five ways to write a Singleton — which one is right?</h3>
<p><strong>Everyday analogy:</strong> a Singleton is the main electrical breaker panel of an apartment building — there must be one authoritative panel controlling the whole process, not five separate panels giving conflicting readings.</p>

<p>The most famous Singleton in the JDK is <strong><code>java.lang.Runtime</code></strong> — every JVM process has exactly one runtime environment (memory stats, available processors, shutdown hooks). Let's inspect its actual JDK 21 bytecode with <code>javap -p -c java.lang.Runtime</code>:</p>
<pre><code class="language-bash">javap -p -c java.lang.Runtime</code></pre>
<div class="out">Compiled from "Runtime.java"
public class java.lang.Runtime {
  private static final java.lang.Runtime currentRuntime;

  private static java.lang.Runtime$Version version;

  public static java.lang.Runtime getRuntime();
    Code:
       0: getstatic     #1                  // Field currentRuntime:Ljava/lang/Runtime;
       3: areturn

  private java.lang.Runtime();
    Code:
       0: aload_0
       1: invokespecial #7                  // Method java/lang/Object."&lt;init&gt;":()V
       4: return
…
  static {};
    Code:
       0: new           #2                  // class java/lang/Runtime
       3: dup
       4: invokespecial #198                // Method "&lt;init&gt;":()V
       7: putstatic     #1                  // Field currentRuntime:Ljava/lang/Runtime;
      10: return
}</div>

<p>Look at how clean <code>java.lang.Runtime</code> is: a <code>private static final</code> field initialized eagerly inside <code>&lt;clinit&gt;</code> (the class initializer method compiled by <code>javac</code> from <code>static</code> field initializers and <code>static {}</code> blocks, run once by the JVM), a <code>private</code> constructor, and <code>getRuntime()</code> compiled down to just two bytecode instructions: <code>getstatic</code> + <code>areturn</code>! Under <strong>JLS §12.4.2</strong> (class initialization — <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-2-classloader">Lesson 1.2</a>), the JVM runs <code>&lt;clinit&gt;</code> under an internal lock exactly once and guarantees happens-before visibility to every thread that reads <code>currentRuntime</code> afterwards.</p>

<p>Now let's put <strong>all five ways to write a Singleton in Java</strong> (plus the broken Naive Lazy trap) side by side, so you can defend any choice in a 3–4 year interview:</p>

<pre><code class="language-java"><span class="tok-comment">// 1. Eager Initialization (same pattern as java.lang.Runtime)</span>
public final class EagerSingleton {
    private static final EagerSingleton INSTANCE = new EagerSingleton();
    private EagerSingleton() {}
    public static EagerSingleton getInstance() { return INSTANCE; }
}

<span class="tok-comment">// 2. Synchronized Method (lazy + thread-safe, but acquires a monitor lock on EVERY call)</span>
public final class SyncMethodSingleton {
    private static SyncMethodSingleton instance;
    private SyncMethodSingleton() {}
    public static synchronized SyncMethodSingleton getInstance() {
        if (instance == null) {
            instance = new SyncMethodSingleton();
        }
        return instance;
    }
}

<span class="tok-comment">// 3. Double-Checked Locking (DCL) with volatile + local variable optimization</span>
public final class DclVolatileSingleton {
    private static volatile DclVolatileSingleton instance;
    private DclVolatileSingleton() {}
    public static DclVolatileSingleton getInstance() {
        DclVolatileSingleton result = instance; <span class="tok-comment">// 1 volatile read on fast path instead of 2</span>
        if (result == null) {
            synchronized (DclVolatileSingleton.class) {
                result = instance;
                if (result == null) {
                    instance = result = new DclVolatileSingleton();
                }
            }
        }
        return result;
    }
}

<span class="tok-comment">// 4. Initialization-on-Demand Holder (Bill Pugh idiom — lazy + lock-free reads via JLS 12.4.2)</span>
public final class HolderSingleton {
    private HolderSingleton() {}
    private static class Holder {
        static final HolderSingleton INSTANCE = new HolderSingleton();
    }
    public static HolderSingleton getInstance() { return Holder.INSTANCE; }
}

<span class="tok-comment">// 5. Single-Element Enum Singleton (Effective Java Item 3 — protected on public reflection/serialization paths)</span>
public enum EnumSingleton {
    INSTANCE;
    public String label() { return "CTCache-Enum-Registry"; }
}</code></pre>

<p><strong>Why each detail matters — and what triggers laziness (JLS §12.4.1):</strong></p>
<ul>
  <li><strong>Why Naive Lazy (without <code>synchronized</code>) breaks immediately:</strong> multiple threads read <code>instance == null</code> concurrently and each executes <code>new</code>, creating multiple distinct instances.</li>
  <li><strong>Why Way 2 (<code>synchronized</code> method) hurts hot paths:</strong> initialization happens once, yet every subsequent read across all threads still acquires and releases the class monitor.</li>
  <li><strong>Way 3 (DCL) — what breaks if you drop <code>volatile</code>:</strong> we already covered the full JMM happens-before proof and bytecode for DCL in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-2-jmm-happens-before">Lesson 8.2</a>. In short: without <code>volatile</code>, JIT/CPU reordering can write the object reference to <code>instance</code> before the constructor finishes initializing fields, so another thread sees <code>instance != null</code> with zero/<code>null</code> fields (a race too subtle for a quick loop to catch reliably — reproducing it requires <code>jcstress</code>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-3-kiem-thu-dong-thoi">Lesson 10.3</a>); assigning local <code>result = instance</code> trims the fast path from two volatile reads to one.</li>
  <li><strong>Active-use class initialization (JLS §12.4.1) — "Is an <code>enum</code> Singleton lazy?"</strong> A JVM class's <code>&lt;clinit&gt;</code> does <em>not</em> run when the class is merely mentioned or loaded — it fires on the first <strong>active use</strong> (instantiating the class, invoking a <code>static</code> method, or reading/writing a non-constant <code>static</code> field). Therefore, both <code>EagerSingleton</code> and <code>EnumSingleton</code> are actually lazy until the first active use of that class, <em>but</em> calling any unrelated <code>static</code> helper (like <code>metadataOnly()</code>) immediately constructs <code>INSTANCE</code>! By contrast, <code>HolderSingleton</code> isolates <code>INSTANCE</code> inside a nested <code>Holder</code> class, so calling <code>HolderSingleton.metadataOnly()</code> leaves <code>Holder</code> completely uninitialized until the first <code>getInstance()</code> — and every read after that is a lock-free <code>getstatic</code> (caveat: if <code>Holder.&lt;clinit&gt;</code> throws, later calls fail with <code>NoClassDefFoundError</code>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-2-classloader">Lesson 1.2</a>).</li>
  <li><strong>Why Way 5 (<code>enum</code>) is Joshua Bloch's default recommendation:</strong> <code>javac</code> compiles <code>EnumRegistry</code> into <code>final class ... extends java.lang.Enum</code> with <code>public static final INSTANCE</code> initialized in <code>static {}</code> (JLS §12.4.2 thread safety), <em>plus</em> JDK's reflection and serialization libraries explicitly guard enums on public API paths.</li>
</ul>

<p><strong>Run it step by step (Demo 4):</strong> verify <code>Runtime</code>'s singleton identity, compare JLS §12.4.1 active-use initialization across <code>Eager</code>, <code>Enum</code>, and <code>Holder</code>, then blast Naive Lazy and all five JLS-safe Singletons with 8 threads behind a volatile spin start gate (from <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-3-kiem-thu-dong-thoi">Lesson 10.3</a>):</p>
<pre><code class="language-bash">java chay/jvc-11-1-pattern-khoi-tao/04-five-singletons-concurrency.java</code></pre>
<p>Measured on the author's machine (JDK 21.0.9, macOS arm64, 10 cores — single run; exact race failure count varies by run):</p>
<div class="out">=== 0. JDK Runtime eager singleton ===
Runtime.getRuntime() == Runtime.getRuntime(): true

=== 1. Active-use class initialization (JLS 12.4.1): Eager vs Enum vs Holder ===
Before touching Eager/Enum/Holder: eagerInit=false, enumInit=false, holderInit=false
Calling static metadataOnly() -&gt; Eager-v1 / Enum-v1 / CTCache-v1
After metadataOnly(): eagerInit=true, enumInit=true, holderInit=false
After Holder.getInstance(): instance=true, holderInit=true

=== 2. Concurrency race test (8 threads, spin gate) ===
NaiveLazy: failed in 181/200 rounds (max distinct instances in one round = 8)
Distinct instances -&gt; Eager=1, SyncMethod=1, DCL=1, Holder=1, Enum=1</div>

<p>Look at those two results carefully: first, calling <code>metadataOnly()</code> triggered <code>&lt;clinit&gt;</code> on both <code>EagerSingleton</code> and <code>EnumSingleton</code> (<code>true</code>) while leaving <code>Holder</code> untouched (<code>false</code>) until <code>getInstance()</code>. Second, under the 8-thread spin gate, <code>NaiveLazy</code> broke in <strong>181 out of 200 rounds</strong> (up to 8 separate instances in a single round), whereas we observed <strong>no violations</strong> (<code>1</code> instance each) across the five safe patterns. Remember: a finite stress test can only <em>expose</em> bugs (like <code>NaiveLazy</code>), never <em>prove</em> thread safety — the correctness of the five safe Singletons rests on formal specifications (<strong>JLS §12.4.2</strong> class initialization synchronization for Eager/Holder/Enum, and <strong>JLS §17.4</strong> JMM happens-before for <code>synchronized</code> and <code>volatile</code> DCL), not on one test run passing.</p>

<h3>6. Attacker &amp; architecture view: breaking Singletons with Reflection, Deserialization, and dual ClassLoaders</h3>
<p>Being thread-safe is only half the battle. In a real system — or a 3–4 year interview — three mechanisms can still shatter a class-based Singleton (Eager, Synchronized, DCL, and Holder alike):</p>
<ol>
  <li><strong>Reflection attack (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-2-reflection-methodhandle">Lesson 4.2</a>):</strong> calling <code>ctor.setAccessible(true); ctor.newInstance();</code> invokes your <code>private</code> constructor and creates a rogue second instance! Adding a guard inside the constructor has a subtle trap: if an attacker calls reflection <strong>before</strong> <code>getInstance()</code>, a guard built on a simple <code>boolean created</code> flag <strong>inverts roles</strong> — the attacker's reflective instance sets <code>created = true</code> and becomes the "first" object, while the legitimate <code>getInstance()</code> call later crashes with <code>ExceptionInInitializerError</code> (or creates a second instance). With a <code>Holder</code> Singleton, the guard is only reliable when the constructor reads <code>Holder.INSTANCE != null</code> directly: even if reflection strikes first, evaluating <code>Holder.INSTANCE</code> triggers <code>Holder.&lt;clinit&gt;()</code> first (legitimately creating the canonical singleton) and then rejects the attacker's call! By contrast, JDK's reflection library (Java code inside <code>Constructor.newInstance</code>, not the JVM bytecode engine itself) explicitly checks <code>if ((clazz.getModifiers() &amp; Modifier.ENUM) != 0) throw new IllegalArgumentException("Cannot reflectively create enum objects")</code>. Note that low-level internal APIs like <code>sun.misc.Unsafe.allocateInstance</code> or <code>sun.reflect.ReflectionFactory</code> (if opened via JVM flags) can still bypass constructor checks, so <code>enum</code>'s protection applies strictly to the standard public reflection and serialization paths.</li>
  <li><strong>Deserialization attack (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">Lesson 5.2</a>):</strong> if a class-based Singleton implements <code>Serializable</code>, <code>ObjectInputStream.readObject()</code> allocates a <em>brand-new</em> instance without running your constructor! That is why Java deserialization vulnerabilities — such as the 2015 Apache Commons Collections <strong>gadget chains</strong> (a sequence of existing classes on the classpath whose deserialization callbacks can be linked by crafted bytes to execute arbitrary code), which prompted JEP 290 and JEP 415 — are so dangerous whenever untrusted bytes reach <code>ObjectInputStream</code>. To preserve singleton identity on a class-based <code>Serializable</code> Singleton, mark instance fields <code>transient</code> and define <code>@Serial private Object readResolve() { return Holder.INSTANCE; }</code>. For <code>enum</code>, JDK's serialization library (<code>ObjectInputStream</code> / <code>ObjectStreamClass</code>) handles enums specially by looking up the existing constant by class + name, needing no <code>readResolve()</code>.</li>
  <li><strong>Multiple ClassLoaders (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-2-classloader">Lesson 1.2</a>):</strong> in the JVM, a class's identity is the pair <code>(ClassLoader, fully qualified class name)</code>. Therefore <strong>every Java Singleton — including <code>enum</code>! — is only "one instance per ClassLoader", NOT "one instance per JVM"</strong>. In servlet containers (Tomcat hosting two WARs), OSGi, or plugin architectures, two ClassLoaders loading the same Singleton class create <strong>two completely separate Singletons</strong> in the same JVM!</li>
</ol>

<p>Look closely at why <code>HardenedHolder</code> reads <code>Holder.INSTANCE</code> inside its constructor instead of a separate <code>boolean created</code> flag:</p>
<pre><code class="language-java"><span class="tok-comment">// Excerpt from chay/jvc-11-1-pattern-khoi-tao/05-singleton-attacks-and-classloader.java</span>
static final class HardenedHolder implements Serializable {
    private static final long serialVersionUID = 1L;
    private HardenedHolder() {
        <span class="tok-comment">// Must read Holder.INSTANCE (not a boolean flag!): if reflection strikes BEFORE</span>
        <span class="tok-comment">// getInstance(), reading Holder.INSTANCE triggers Holder.&lt;clinit&gt;() first,</span>
        <span class="tok-comment">// initializes the real singleton, and then throws on the attacker's call.</span>
        if (Holder.INSTANCE != null) {
            throw new IllegalStateException("Singleton already initialized");
        }
    }
    private static class Holder {
        static final HardenedHolder INSTANCE = new HardenedHolder();
    }
    static HardenedHolder getInstance() { return Holder.INSTANCE; }

    @Serial
    private Object readResolve() { return Holder.INSTANCE; }
}</code></pre>

<p><strong>Run it step by step (Demo 5):</strong> compile and execute all three attacks live on JDK 21 (including reflection-before-<code>getInstance()</code> on a flag guard vs <code>HardenedHolder</code>), and inspect the <code>enum</code> bytecode with <code>javap</code>:</p>
<pre><code class="language-bash">javac -d chay/jvc-11-1-pattern-khoi-tao/build chay/jvc-11-1-pattern-khoi-tao/05-singleton-attacks-and-classloader.java
java -cp chay/jvc-11-1-pattern-khoi-tao/build SingletonAttacksAndClassLoader chay/jvc-11-1-pattern-khoi-tao/build</code></pre>
<div class="out">=== Attack 1: Reflection via setAccessible(true) ===
NaiveHolder reflected -&gt; same instance? false (BROKEN: 2 instances exist!)
HardenedHolder guard  -&gt; blocked with IllegalStateException: Singleton already initialized
EnumRegistry reflect  -&gt; blocked by Constructor.newInstance with IllegalArgumentException: Cannot reflectively create enum objects
FlagGuarded (reflect first) -&gt; rogue created=true, then getInstance() crashed with ExceptionInInitializerError (Flag guard: already created)
HardenedHolder (reflect first) -&gt; blocked with IllegalStateException, then getInstance() alive=true

=== Attack 2: Java Deserialization ===
NaiveHolder deserialized    -&gt; same instance? false (BROKEN: no readResolve!)
HardenedHolder deserialized -&gt; same instance? true (fixed by readResolve)
EnumRegistry deserialized   -&gt; same instance? true (handled by ObjectInputStream)

=== Attack 3: Two ClassLoaders in the SAME JVM ===
clsA == clsB?   false
instA == instB? false (TWO singletons in one JVM!)
loaderA=URLClassLoader@179d3b25
loaderB=URLClassLoader@254989ff</div>

<p>And inspect the compiled <code>EnumRegistry</code> class with <code>javap -p -c</code> to see why <code>enum</code> is really an eager, <code>final</code>, <code>static final</code> Singleton under the hood:</p>
<pre><code class="language-bash">javap -p -c 'chay/jvc-11-1-pattern-khoi-tao/build/SingletonAttacksAndClassLoader$EnumRegistry.class'</code></pre>
<div class="out">final class SingletonAttacksAndClassLoader$EnumRegistry extends java.lang.Enum&lt;SingletonAttacksAndClassLoader$EnumRegistry&gt; {
  public static final SingletonAttacksAndClassLoader$EnumRegistry INSTANCE;
…
  static {};
    Code:
       0: new           #1                  // class SingletonAttacksAndClassLoader$EnumRegistry
       3: dup
       4: ldc           #28                 // String INSTANCE
       6: iconst_0
       7: invokespecial #29                 // Method "&lt;init&gt;":(Ljava/lang/String;I)V
      10: putstatic     #3                  // Field INSTANCE:LSingletonAttacksAndClassLoader$EnumRegistry;
      13: invokestatic  #30                 // Method $values:()[LSingletonAttacksAndClassLoader$EnumRegistry;
      16: putstatic     #7                  // Field $VALUES:[LSingletonAttacksAndClassLoader$EnumRegistry;
      19: return
}</div>

<p><strong>Complete comparison table — all 5 Singleton implementations:</strong></p>
<table>
  <thead>
    <tr><th>Pattern</th><th>Thread-safe</th><th>Lazy</th><th>Fast-path read cost</th><th>Reflection / Deser safe?</th><th>Best used when</th></tr>
  </thead>
  <tbody>
    <tr><td>1. Eager (<code>static final</code>, like <code>Runtime</code>)</td><td>Yes (JLS §12.4.2)</td><td>No (runs on any active use of the class)</td><td>Zero (<code>getstatic</code>)</td><td>No (needs guard + <code>readResolve</code>)</td><td>Lightweight, always needed once the class is used</td></tr>
    <tr><td>2. <code>synchronized</code> method</td><td>Yes</td><td>Yes</td><td>High (monitor lock every call)</td><td>No</td><td>Almost never in new code — superseded by Holder/DCL</td></tr>
    <tr><td>3. DCL (<code>volatile</code> + local var)</td><td>Yes (JLS §17.4)</td><td>Yes</td><td>Low (1 volatile read)</td><td>No</td><td>Lazy init of an <em>instance</em> field or when construction needs runtime arguments</td></tr>
    <tr><td>4. Holder (Bill Pugh idiom)</td><td>Yes (JLS §12.4.2)</td><td>Yes (isolated nested <code>Holder</code>, JLS §12.4.1)</td><td>Zero (<code>getstatic</code>)</td><td>No (needs <code>Holder.INSTANCE</code> guard + <code>readResolve</code>)</td><td>Need lazy init with zero lock overhead and no runtime args; unlike <code>enum</code>, can <code>extends</code> a superclass</td></tr>
    <tr><td>5. Single-element <code>enum</code></td><td>Yes (JLS §12.4.2)</td><td>On first active use of the enum (JLS §12.4.1)</td><td>Zero (<code>getstatic</code>)</td><td><strong>Yes (JDK reflection &amp; serialization libraries)</strong></td><td>Default best choice for true hand-written Java Singletons</td></tr>
  </tbody>
</table>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Question 1</span><span class="lz-t">Using Spring / DI?</span><span class="lz-d">Yes -&gt; write a plain class with constructor injection and let Spring manage singleton bean scope (easiest to unit test!).</span></div>
<div class="lz-step"><span class="lz-k">Question 2</span><span class="lz-t">Pure Java, no superclass, no runtime args?</span><span class="lz-d">Yes -&gt; use a single-element <code>enum</code> Singleton (concise, thread-safe, protected on public reflection &amp; serialization paths).</span></div>
<div class="lz-step"><span class="lz-k">Question 3</span><span class="lz-t">Need lazy + lock-free reads, or must extend a superclass?</span><span class="lz-d">Yes -&gt; use Initialization-on-Demand <code>Holder</code> (check <code>Holder.INSTANCE</code> in the constructor and add <code>readResolve()</code> if <code>Serializable</code>).</span></div>
<div class="lz-step"><span class="lz-k">Question 4</span><span class="lz-t">Lazy init of an instance field or needs args?</span><span class="lz-d">Yes -&gt; use <code>volatile</code> Double-Checked Locking with a local variable (or <code>AtomicReference</code>).</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — treating GoF Singleton as a universal default in backend services.</strong> Hand-written <code>MyService.getInstance()</code> creates hidden global state: you cannot easily swap it with a mock in JUnit tests, tests bleed state into each other when run in parallel, and every caller is tightly coupled to the concrete class. And remember Attack 3 above: even an <code>enum</code> Singleton is scoped per ClassLoader, not per cluster or even per JVM when multiple ClassLoaders exist! In Spring Boot (<a href="/courses/spring-boot/learn?lessonSlug=sb-3-5-proxy-aop">Spring Boot 3.5</a>), a <code>@Service</code> or <code>@Bean</code> is singleton-scoped <strong>per <code>ApplicationContext</code></strong> while staying a plain, mockable Java class with constructor injection.</p></div>

<div class="note-ct"><p><strong>Real-world connection (FPTU SWP391 / LAB211 / CTCache):</strong> in LAB211 and SWP391 projects, students often put a static <code>DBConnection.getInstance()</code> Singleton holding a <em>single</em> JDBC <code>Connection</code> — which breaks horribly under concurrent HTTP requests because one JDBC <code>Connection</code> is not meant to be shared across concurrent transactions! The right design is a shared <strong>connection pool</strong> (like HikariCP) or a shared immutable <code>HttpClient</code> configured via Builder and injected via constructor.</p></div>

<h3>7. How engineering teams do this in production</h3>
<div class="callout warn"><p><strong>Real-world debugging walkthrough — the per-request <code>HttpClient</code> bug:</strong> a payment gateway adapter calls <code>HttpClient.newHttpClient()</code> inside <code>sendWebhook()</code> on every outbound call. (1) Under load, p99 latency jumps because every request throws away HTTP/2 multiplexing and pays a full TCP + TLS handshake. (2) Live thread count climbs between GC cycles because each uncollected <code>HttpClientFacade</code> keeps its own selector loop alive — exactly as Demo 2 captured when 4 unclosed clients left <code>[HttpClient-2-SelectorManager .. HttpClient-5-SelectorManager]</code> running. (3) Running <code>jstack &lt;pid&gt;</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-3-thread-dump-cpu">Lesson 12.3</a>) immediately exposes stacks of live <code>HttpClient-N-SelectorManager</code> threads parked in native selector polling. (4) Moving construction into a single shared <code>@Bean HttpClient</code> built once with <code>HttpClient.newBuilder()</code> drops the selector count back to 1 and restores keep-alive pooling.</p></div>
<ul>
  <li><strong>Prefer static factories &amp; immutable factories over raw constructors in domain code:</strong> teams standardize on <code>Money.of(amount, currency)</code>, <code>List.copyOf(...)</code>, and Java <code>record</code> compact constructors for 2–4 fields, switching to a validated Builder once a type reaches 5+ fields (or has several optional settings of the same type like three <code>int</code>s or three <code>Duration</code>s).</li>
  <li><strong>Be careful with Lombok <code>@Builder</code>:</strong> Lombok generates boilerplate Builders fast, but a plain <code>@Builder</code> skips invariant validation and defensive copies unless you write a custom <code>build()</code> or place checks inside a compact constructor of a <code>record</code>. Many backend teams review every <code>@Builder</code> class for missing <code>@Builder.Default</code> annotations (which silently default to <code>0</code> / <code>false</code> / <code>null</code> if forgotten!).</li>
  <li><strong>Reuse heavy JDK clients as DI singletons:</strong> <code>HttpClient</code>, Jackson <code>ObjectMapper</code>, and <code>Pattern</code> are expensive to build and thread-safe after construction — configure them once via Builder inside a Spring <code>@Configuration</code> <code>@Bean</code> method and inject them everywhere.</li>
  <li><strong>Code-review red flags:</strong> any <code>new Integer(...)</code>, any <code>synchronized</code> on a boxed primitive/String/<code>List.of()</code>, any <code>HttpClient.newHttpClient()</code> inside a request method, any naive non-synchronized lazy Singleton, or any hand-coded <code>getInstance()</code> inside a Spring codebase where constructor injection belongs.</li>
</ul>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>[Fresher] Why did JDK 9 deprecate <code>new Integer(int)</code>, JDK 16 (JEP 390) upgrade it to <code>forRemoval = true</code>, and why did JDK introduce <code>List.of(...)</code> as static factories instead of public constructors?</strong><br>
    <em>Model answer:</em> Static factories can reuse cached immutable instances (<code>IntegerCache</code> for <code>-128..127</code>, <code>EMPTY_LIST</code> for <code>List.of()</code>) and hide size-specialized implementation classes (<code>List12</code> without a backing array for 1–2 elements, <code>ListN</code> for 3+, or <code>RegularEnumSet</code> vs <code>JumboEnumSet</code>). Public constructors must always allocate the exact concrete class; JDK 9 deprecated <code>new Integer(int)</code> and JDK 16 (JEP 390) marked it <code>forRemoval = true</code> to migrate callers off wrapper identity.<br>
    <em>Follow-up "why":</em> What does <code>List.copyOf(list)</code> do if you pass a list already created by <code>List.of(...)</code>?<br>
    <em>Short answer:</em> It checks <code>coll instanceof List12 || (coll instanceof ListN&lt;?&gt; c &amp;&amp; !c.allowNulls)</code> and returns <code>coll</code> itself in <strong>O(1)</strong> with zero copying.<br>
    <em>Common mistake:</em> Saying "<code>List.of()</code> just returns an <code>ArrayList</code> wrapped in <code>Collections.unmodifiableList</code>" — false; it returns package-private classes in <code>ImmutableCollections</code> and rejects <code>null</code>.</li>

  <li><strong>[1–2 years] Both <code>StringBuilder</code> and <code>HttpClient.newBuilder()</code> are called Builders. How do they differ, and what happens if you build a new <code>HttpClient</code> per request?</strong><br>
    <em>Model answer:</em> <code>StringBuilder</code> is a mutable character accumulator (non-thread-safe) whose <code>toString()</code> copies its internal <code>byte[]</code> into an immutable <code>String</code>. <code>HttpClient.newBuilder()</code> is a configuration Builder returning a hidden <code>HttpClientBuilderImpl</code> that configures optional parameters and builds an immutable, thread-safe <code>HttpClient</code> (<code>HttpClientFacade</code>). Building a new <code>HttpClient</code> per request throws away TCP/TLS connection reuse (keep-alive) and creates an extra <code>SelectorManager</code> thread, connection pool, and executor per client that stay alive until GC collects the facade or <code>close()</code> (JDK 21) is called; you should build it once and reuse it.<br>
    <em>Follow-up "why":</em> If you call <code>sb.toString()</code> and then call <code>sb.append("more")</code>, does the earlier <code>String</code> change? Why not?<br>
    <em>Short answer:</em> No — <code>StringBuilder.toString()</code> executes <code>new String(this)</code>, copying the internal <code>byte[]</code> buffer so later mutations on the builder never affect earlier <code>String</code> snapshots.<br>
    <em>Common mistake:</em> Saying <code>HttpClient</code> is not thread-safe and must be created per request (exact opposite of the Javadoc).</li>

  <li><strong>[1–2 years] Explain why <code>IntegerCache</code> is a Flyweight pattern, and what breaks if a developer writes <code>synchronized (Integer.valueOf(userId))</code> to lock per user.</strong><br>
    <em>Model answer:</em> <code>IntegerCache</code> shares immutable intrinsic state (<code>private final int value</code>) across all callers for <code>-128..127</code> (or up to <code>-XX:AutoBoxCacheMax</code>), reducing allocations. Locking on <code>Integer.valueOf(userId)</code> is a severe bug because two unrelated features using the same small ID (e.g. <code>42</code>) acquire the <em>exact same global object monitor</em>, causing cross-module blocking or deadlock — which is why JDK 16 added JEP 390 warnings for value-based classes. Meanwhile IDs above <code>127</code> allocate distinct objects so two threads for user <code>500</code> would <em>not</em> even lock each other!<br>
    <em>Follow-up "why":</em> Does raising <code>-XX:AutoBoxCacheMax=100000</code> fix per-user locking?<br>
    <em>Short answer:</em> No — IDs above <code>100,000</code> still allocate distinct objects (so concurrent requests for the same user don't mutually exclude each other), while IDs <code>&lt;= 100,000</code> are still shared globally across unrelated modules in the JVM (causing cross-module contention/deadlocks).<br>
    <em>Common mistake:</em> Thinking <code>synchronized (Integer.valueOf(id))</code> works for all IDs or only fails above 127 (it is broken BOTH below 127 due to cross-module sharing AND above 127 due to fresh objects!).</li>

  <li><strong>[3–4 years] Compare all five ways to implement Singleton in Java. Why does DCL need <code>volatile</code> (and a local variable), and how can Reflection, Deserialization, and ClassLoaders still break a Singleton?</strong><br>
    <em>Model answer:</em> The five forms are Eager (<code>Runtime</code>), <code>synchronized</code> method, <code>volatile</code> DCL, Holder (JLS §12.4.1/12.4.2 lazy nested class init), and single-element <code>enum</code>. DCL needs <code>volatile</code> to prevent instruction reordering from publishing a partially constructed object (and a local variable cuts the fast path from two volatile reads to one). Class-based Singletons can be broken by reflection (<code>setAccessible(true)</code>) and deserialization (missing <code>readResolve()</code>); <code>enum</code> is protected against both on public API paths by JDK's <code>Constructor.newInstance</code> and <code>ObjectInputStream</code>. However, <em>every</em> Singleton — including <code>enum</code> — is only unique per ClassLoader, not per JVM if multiple ClassLoaders load the same class.<br>
    <em>Follow-up "why":</em> When can you <em>not</em> use an <code>enum</code> Singleton?<br>
    <em>Short answer:</em> When the Singleton must <code>extends</code> another superclass (enums implicitly extend <code>java.lang.Enum</code>), needs runtime constructor arguments, or requires conditional/parameterized lazy initialization.<br>
    <em>Common mistake:</em> Claiming an <code>enum</code> Singleton is guaranteed unique across the entire JVM or across multiple microservice pods, or forgetting that an <code>enum</code> cannot extend another superclass or accept dynamic runtime arguments at construction time.</li>

  <li><strong>[3–4 years] Why do senior reviewers reject hand-written <code>getInstance()</code> Singletons in a Spring Boot project, and how is a Spring singleton bean different from a GoF Singleton?</strong><br>
    <em>Model answer:</em> A GoF Singleton enforces one instance per ClassLoader via static global access, which hides dependencies and makes unit testing and mocking difficult. A Spring singleton bean is scoped <strong>one instance per <code>ApplicationContext</code></strong> while the class itself remains a normal class with constructor injection — so unit tests can instantiate it with mocks via <code>new</code>, and Spring can wrap it in dynamic proxies (<code>@Transactional</code>, AOP) cleanly.<br>
    <em>Follow-up "why":</em> What happens if you store per-request mutable state (like <code>currentUserId</code>) in a field of a Spring singleton <code>@Service</code>?<br>
    <em>Short answer:</em> Concurrent HTTP request threads share the single <code>@Service</code> instance, causing a <strong>data race</strong>: Request B overwrites Request A's <code>currentUserId</code> mid-flight, corrupting logic or leaking one user's data into another user's response.<br>
    <em>Common mistake:</em> Saying Spring uses <code>enum</code> or DCL inside every <code>@Service</code> class.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>java chay/jvc-11-1-pattern-khoi-tao/01-static-factory-jdk.java</code> and add a 64-constant enum alongside the 65-constant enum to verify the exact boundary where <code>EnumSet.noneOf</code> switches from <code>RegularEnumSet</code> to <code>JumboEnumSet</code>.</li>
  <li>Run <code>java chay/jvc-11-1-pattern-khoi-tao/02-builder-jdk-and-ctcache.java</code>, observe the 4 live <code>HttpClient-N-SelectorManager</code> threads drop to 0 after <code>close()</code>, then extend <code>CacheConfig.Builder</code> with an optional <code>boolean enableMetrics</code> flag and a validation rule rejecting <code>allowedCommands.isEmpty()</code> inside <code>build()</code>.</li>
  <li>Run <code>java chay/jvc-11-1-pattern-khoi-tao/03-flyweight-integer-cache.java</code> first with default flags and then with <code>-XX:AutoBoxCacheMax=500</code>. Confirm that only <code>Integer.valueOf(300)</code> flips to <code>true</code> while <code>Long</code>/<code>Short</code>/<code>Character</code> stay fixed, check the JEP 390 warnings (2 on <code>Integer</code>, 0 on <code>List.of()</code> and <code>String</code>), and compare the approximate retained heap KB.</li>
  <li>Run <code>java chay/jvc-11-1-pattern-khoi-tao/04-five-singletons-concurrency.java</code> to compare JLS §12.4.1 active-use initialization across <code>Eager</code>, <code>Enum</code>, and <code>Holder</code>, and inspect <code>javap -p -c java.lang.Runtime</code> to confirm the exact 2-instruction body of <code>getRuntime()</code>.</li>
  <li>Compile and run <code>chay/jvc-11-1-pattern-khoi-tao/05-singleton-attacks-and-classloader.java</code> into <code>chay/jvc-11-1-pattern-khoi-tao/build</code>, then remove <code>readResolve()</code> from <code>HardenedHolder</code> temporarily and verify that Attack 2 immediately flips from <code>true</code> to <code>false</code>.</li>
</ol>
<p><strong>Done when:</strong> you observe <code>64 -&gt; RegularEnumSet</code> vs <code>65 -&gt; JumboEnumSet</code>, see 4 <code>SelectorManager</code> threads drop to 0 after <code>HttpClient.close()</code>, see <code>Observed IntegerCache high = 500</code> with <code>Long</code>/<code>Short</code> still <code>false</code>, observe <code>NaiveLazy</code> fail under the 8-thread spin gate while the five JLS-safe Singletons show no violations (<code>1</code> instance each), and reproduce all three Singleton attacks (including reflection-before-<code>getInstance()</code>) with real outputs.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Static Factory Method</span><span class="v">A named <code>static</code> method that returns an instance (potentially cached or a hidden subtype) instead of exposing a public constructor.</span></div>
  <div class="kv"><span class="k">Telescoping Constructor</span><span class="v">An anti-pattern of chaining many overloaded constructors with increasing parameter counts — solved cleanly by Builder.</span></div>
  <div class="kv"><span class="k">Builder Pattern</span><span class="v">Separates step-by-step configuration or accumulation from constructing a validated, immutable final product.</span></div>
  <div class="kv"><span class="k">Flyweight Pattern</span><span class="v">Shares immutable intrinsic state across many callers via a cache/factory while keeping caller-specific extrinsic state outside.</span></div>
  <div class="kv"><span class="k">Value-Based Class (JEP 390)</span><span class="v">An identity-free immutable class annotated <code>@jdk.internal.ValueBased</code> (<code>Integer</code>, <code>Boolean</code>, <code>Optional</code>, internal <code>List12</code>/<code>ListN</code>); <code>javac</code> warns on <code>synchronized</code> when the static type is value-based (so it misses <code>List</code> and <code>String</code>).</span></div>
  <div class="kv"><span class="k">Double-Checked Locking (DCL)</span><span class="v">Lazy thread-safe initialization checking <code>null</code> before and inside <code>synchronized</code>, requiring <code>volatile</code> to prevent partial-construction visibility.</span></div>
  <div class="kv"><span class="k">Initialization-on-Demand Holder</span><span class="v">Bill Pugh idiom delegating lazy, lock-free singleton initialization to a private static nested class under JLS §12.4.1 and §12.4.2.</span></div>
  <div class="kv"><span class="k"><code>readResolve()</code></span><span class="v">Special deserialization hook allowing a <code>Serializable</code> class-based Singleton to substitute the canonical instance after <code>readObject()</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Static Factory Methods</strong> (<code>List.of</code>, <code>EnumSet.noneOf</code>, <code>Integer.valueOf</code>) outperform constructors by giving descriptive names, reusing cached instances, and hiding size-specialized internal subclasses (<code>List12</code>/<code>ListN</code>, <code>RegularEnumSet</code>/<code>JumboEnumSet</code>).</li>
  <li><strong>JDK Builders come in two flavors:</strong> mutable accumulators like <code>StringBuilder</code> (copying on <code>toString()</code>) and configuration builders like <code>HttpClient.newBuilder()</code> (validating and producing an immutable, thread-safe client that you should build once and reuse instead of spinning up extra <code>SelectorManager</code> threads per request).</li>
  <li><strong>Flyweight</strong> (<code>IntegerCache</code>, <code>Short</code>/<code>Long</code>/<code>Character</code> fixed caches, custom <code>EvictionPolicy.of</code>) cuts heap usage by sharing immutable intrinsic state, but breaks catastrophically if mutated or used as a <code>synchronized</code> lock — remember JEP 390 catches value-based static types, not <code>List.of()</code> or <code>String</code>.</li>
  <li><strong>Five Singleton forms:</strong> Eager (like <code>java.lang.Runtime</code>), <code>synchronized</code> method (avoid — locks every call), <code>volatile</code> DCL with local variable (use for lazy instance fields or runtime args), Holder (lazy &amp; zero-lock reads via JLS §12.4.1/12.4.2; can <code>extends</code>), and single-element <code>enum</code> (default best choice for hand-written Singletons).</li>
  <li><strong>Thread safety is not enough:</strong> class-based Singletons are broken by Reflection (a flag guard even inverts if reflection strikes first; check <code>Holder.INSTANCE</code>) and Deserialization (without <code>readResolve()</code>), while <code>enum</code> is protected on public API paths by JDK's reflection and serialization libraries — yet <em>every</em> Singleton is still scoped per ClassLoader.</li>
  <li><strong>In Spring Boot backends:</strong> prefer plain classes with constructor injection and DI-managed singleton bean scope over hand-written <code>getInstance()</code> Singletons so your code stays mockable and testable.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.util.List (Unmodifiable Lists &amp; List.of)</span><span class="lc-sub">Official specification of List.of(), List.copyOf(), null prohibition, and value-based unmodifiable list guarantees.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.lang.Integer</span><span class="lc-sub">Official docs for Integer.valueOf(int), IntegerCache [-128..127], and why new Integer(int) is deprecated for removal.</span></span>
</a>
<a class="link-card" href="https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/lang/Integer.java" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">OpenJDK Source — java.lang.Integer (IntegerCache)</span><span class="lc-sub">Read the real IntegerCache Flyweight implementation, CDS archiving, and valueOf() source code in OpenJDK.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java Language Specification SE 21 — Chapter 12 (Execution &amp; Class Initialization)</span><span class="lc-sub">Section 12.4 defines the exact JVM class initialization lock that makes Eager, Holder, and Enum Singletons thread-safe.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java Language Specification SE 21 — Chapter 8 (Classes &amp; Enum Classes §8.9)</span><span class="lc-sub">Formal rules for Java enum classes explaining why enum constants cannot be reflectively instantiated or duplicated.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.1 · Mẫu khởi tạo trong JDK</span>
<h2>Đừng học vẹt sơ đồ GoF — đọc Static Factory, Builder, Flyweight và năm cách viết Singleton ngay trong mã nguồn JDK 21</h2>
<p class="lead">Phần lớn người học Java gặp mẫu thiết kế khởi tạo (creational design pattern — mẫu thiết kế cho việc tạo đối tượng) dưới dạng vài ô sơ đồ UML trừu tượng rồi quên sạch sau kỳ thi. Thế nhưng mỗi khi bạn gọi <code>List.of(...)</code>, <code>Integer.valueOf(42)</code>, <code>StringBuilder</code>, <code>HttpClient.newBuilder()</code> hay <code>Runtime.getRuntime()</code>, bạn đang dùng đúng bản cài đặt thực chiến của bốn mẫu đó do chính nhóm phát triển JDK viết. Học xong bài này, bạn sẽ đọc thẳng bốn mẫu khởi tạo trong mã nguồn và bytecode JDK 21, tự viết và kiểm thử đa luồng đủ năm cách cài đặt Singleton, phá vỡ Singleton dạng lớp bằng reflection, deserialization và hai ClassLoader độc lập, rồi biết chính xác khi nào chọn Singleton <code>enum</code> hay bean Spring DI.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-n2-1-solid">PRO192 N2.1 — Thiết kế OO tốt &amp; SOLID cơ bản</a> (năm nguyên tắc SOLID), <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs4-on">PRO192 CS.4 — Bài tập hợp đồng đối tượng &amp; bất biến</a> (luyện static factory và builder trên hoá đơn bất biến) và <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs7-on">PRO192 CS.7 — Bài tập SOLID và mẫu thiết kế</a> (nhập môn 6 mẫu Strategy, Factory, Singleton, Builder, Observer, Template). <strong>Bài này KHÔNG giảng lại các bài tập nhập môn đó</strong> — chúng ta mở thẳng mã nguồn và bytecode JDK 21 để mổ xẻ cách JDK cài Static Factory, Builder, Flyweight và Singleton, so đủ năm cách viết Singleton dưới tải đa luồng và tấn công thực tế, rồi áp vào máy chủ <strong>CTCache</strong> và câu hỏi phỏng vấn Java backend 3–4 năm.</p></div>

<h3>1. Bức tranh tổng thể: bốn mẫu khởi tạo ẩn ngay trong hàm JDK bạn gọi hằng ngày</h3>
<p>Một hàm tạo (constructor) kiểu <code>new Foo(...)</code> trong Java mang ba ràng buộc cứng của ngôn ngữ: (1) bắt buộc trùng tên với lớp, (2) <em>luôn luôn</em> cấp phát một đối tượng hoàn toàn mới trên heap, và (3) chỉ trả về được đúng kiểu lớp đó, không thể trả về lớp con ẩn bên dưới. Khi một thư viện cần dùng lại đối tượng đã đệm (cache), tự chọn lớp cài đặt tối ưu theo cỡ dữ liệu, kiểm tra hàng chục tuỳ chọn trước khi tạo đối tượng bất biến, hoặc đảm bảo cả tiến trình chỉ có một đầu mối duy nhất, lệnh <code>new</code> thuần không còn đủ linh hoạt.</p>

<p>JDK giải quyết bốn bài toán đó bằng đúng bốn mẫu khởi tạo sau:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Static Factory Method (phương thức tạo tĩnh) — <code>List.of()</code>, <code>EnumSet.noneOf()</code>, <code>Integer.valueOf()</code></div><div class="lz-nsub">Một hàm <code>static</code> có tên rõ ràng thay cho <code>new</code>: có thể trả về đối tượng đệm sẵn hoặc một lớp con ẩn trong gói (package-private) tối ưu theo số phần tử.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Builder (bộ lắp ráp từng bước) — <code>StringBuilder</code> và <code>HttpClient.newBuilder()</code></div><div class="lz-nsub">Tách bước cấu hình/gom dữ liệu khỏi sản phẩm bất biến cuối cùng (<code>String</code> hoặc <code>HttpClient</code>), tránh hàm tạo 10 tham số và đối tượng cấu hình dở dang.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Flyweight (mẫu dùng chung trọng lượng nhẹ) — <code>IntegerCache</code>, <code>Boolean.valueOf()</code>, <code>List.of()</code></div><div class="lz-nsub">Dùng chung dữ liệu bất biến nằm bên trong đối tượng (<em>trạng thái nội tại — intrinsic state</em>) và để ngữ cảnh riêng từng nơi gọi (<em>trạng thái ngoại tại — extrinsic state</em>) ở bên ngoài để cắt mạnh bộ nhớ heap — đổi lại bắt buộc bất biến và tuyệt đối không khoá lên nó.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Singleton (thực thể duy nhất) — <code>Runtime.getRuntime()</code> và <code>enum</code> một phần tử</div><div class="lz-nsub">Đảm bảo một thực thể duy nhất trên mỗi ClassLoader và công bố an toàn giữa các luồng, đồng thời phải phòng reflection, deserialization và trạng thái toàn cục ẩn.</div></div></div>
</div>

<p>Lưu ý nhỏ: trong sách kinh điển <em>Design Patterns</em> (Gang of Four — GoF), <em>Flyweight</em> được xếp vào nhóm mẫu cấu trúc (structural pattern — mẫu tổ chức quan hệ giữa các lớp/đối tượng), nhưng trong Java nó gần như luôn nằm <strong>bên trong một Static Factory</strong> (như <code>Integer.valueOf</code> và <code>List.of</code>) để kiểm soát việc tạo đối tượng — vì thế phỏng vấn Java thường gộp cả bốn mẫu này cùng nhau. Các mẫu cấu trúc và hành vi còn lại trong JDK (Decorator, Adapter, Proxy, Iterator, Strategy, Template Method, Observer, Command) được học ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">Bài 11.2</a>.</p>

<p><strong>So sánh với Node.js:</strong> nếu bạn quen viết backend bằng Express hay Next.js, bạn sẽ tự hỏi sao Java phải bày vẽ Builder và năm cách viết Singleton. Trong JavaScript, bạn truyền một object tuỳ chọn kiểu <code>fetch(url, { method: 'POST', signal })</code> có giá trị mặc định và destructuring — Java không có tham số đặt tên (named parameter) lẫn giá trị mặc định trong constructor, nên Builder ra đời để lấp khoảng trống đó. Tương tự, một module trong Node.js được bộ nạp đệm (cache) sẵn một lần trên duy nhất một luồng event loop, nên bạn có sẵn Singleton mà không cần <code>volatile</code> hay khoá; còn trên JVM đa luồng, viết Singleton khởi tạo lười kiểu ngây thơ sẽ tạo ra tận 8 đối tượng cùng lúc trên 8 nhân CPU.</p>

<h3>2. Static Factory Method bên trong JDK: <code>List.of</code>, <code>EnumSet.noneOf</code> và <code>Integer.valueOf</code></h3>
<p><strong>Liên tưởng đời thường:</strong> gọi constructor kiểu <code>new ArrayList&lt;&gt;()</code> giống như tự đi thẳng vào khách sạn và đòi đúng phòng số 304. Còn gọi <strong>Static Factory Method</strong> (<code>List.of(...)</code>) giống như đặt qua quầy lễ tân: bạn chỉ báo đi mấy người, còn lễ tân tự chọn phiếu phòng chờ miễn phí (0 người), phòng studio gọn (1–2 người), hay căn nhiều phòng (3+ người) — khách không cần biết mã phòng nội bộ của khách sạn.</p>

<p>Trong sách <em>Effective Java</em> (Mục 1), Joshua Bloch đúc kết năm lợi thế thực tế của Static Factory Method so với constructor công khai, và JDK 21 tận dụng trọn cả năm:</p>
<ol>
  <li><strong>Có tên diễn tả đúng ý định:</strong> <code>BigInteger.probablePrime(...)</code> hay <code>Duration.ofSeconds(3)</code> đọc phát hiểu ngay, trong khi hai constructor cùng kiểu tham số thậm chí không biên dịch được.</li>
  <li><strong>Không bắt buộc tạo đối tượng mới mỗi lần gọi:</strong> <code>List.of()</code> trả về cùng một hằng <code>EMPTY_LIST</code>; <code>Boolean.valueOf(true)</code> trả về <code>Boolean.TRUE</code>; <code>Integer.valueOf(42)</code> lấy lại phần tử sẵn trong <code>IntegerCache</code>.</li>
  <li><strong>Trả về được mọi kiểu con của kiểu khai báo:</strong> <code>List.of(...)</code> công bố đúng interface <code>List&lt;E&gt;</code> và giấu kín các lớp cài đặt nội bộ trong gói <code>java.util</code>.</li>
  <li><strong>Lớp thực tế trả về đổi linh hoạt theo tham số đầu vào:</strong> <code>EnumSet.noneOf(Class)</code> trả về <code>RegularEnumSet</code> (chỉ dùng một biến <code>long</code> 64 bit làm mặt nạ bit) khi enum có &lt;= 64 hằng, và tự đổi sang <code>JumboEnumSet</code> (dùng mảng <code>long[]</code>) khi enum có từ 65 hằng trở lên!</li>
  <li><strong>Lớp cài đặt chưa cần tồn tại lúc biên dịch API:</strong> nền tảng nhà cung cấp dịch vụ (service provider) như JDBC (<code>DriverManager.getConnection(...)</code>) nạp driver lúc chạy.</li>
</ol>

<p><strong>Bên trong mã nguồn JDK 21 — <code>ngu-canh/jdk-src/ImmutableCollections.java</code> (dòng 96–118, 168–176, 212–224, 553–577):</strong> khi JEP 269 (JDK 9) thêm <code>List.of(...)</code>, nhóm JDK <em>không hề</em> bọc lại một <code>ArrayList</code>. Đọc đúng đoạn mã OpenJDK 21 trong <code>ImmutableCollections.java</code>:</p>

<pre><code class="language-java"><span class="tok-comment">// ngu-canh/jdk-src/ImmutableCollections.java (OpenJDK 21.0.9, dòng 96 &amp; 168–176 &amp; 212–224)</span>
static final ListN&lt;?&gt; EMPTY_LIST;

@SuppressWarnings("unchecked")
static &lt;E&gt; List&lt;E&gt; listCopy(Collection&lt;? extends E&gt; coll) {
    if (coll instanceof List12 || (coll instanceof ListN&lt;?&gt; c &amp;&amp; !c.allowNulls)) {
        return (List&lt;E&gt;)coll; <span class="tok-comment">// KHÔNG sao chép nếu đã là danh sách bất biến không null!</span>
    } else if (coll.isEmpty()) {
        return List.of();
    } else {
        return (List&lt;E&gt;)List.of(coll.toArray());
    }
}

@SuppressWarnings("unchecked")
static &lt;E&gt; List&lt;E&gt; listFromTrustedArray(Object... input) {
    assert input.getClass() == Object[].class;
    for (Object o : input) {
        Objects.requireNonNull(o);
    }
    return switch (input.length) {
        case 0  -&gt; (List&lt;E&gt;) ImmutableCollections.EMPTY_LIST;
        case 1  -&gt; (List&lt;E&gt;) new List12&lt;&gt;(input[0]);
        case 2  -&gt; (List&lt;E&gt;) new List12&lt;&gt;(input[0], input[1]);
        default -&gt; (List&lt;E&gt;) new ListN&lt;&gt;(input, false);
    };
}

<span class="tok-comment">// ngu-canh/jdk-src/ImmutableCollections.java (dòng 552–577)</span>
@jdk.internal.ValueBased
static final class List12&lt;E&gt; extends AbstractImmutableList&lt;E&gt; implements Serializable {
    @Stable private final E e0;
    @Stable private final Object e1;

    List12(E e0) {
        this.e0 = Objects.requireNonNull(e0);
        this.e1 = EMPTY; <span class="tok-comment">// giá trị canh (sentinel) đánh dấu ô thứ 2 trống (hỗ trợ constant folding)</span>
    }

    List12(E e0, E e1) {
        this.e0 = Objects.requireNonNull(e0);
        this.e1 = Objects.requireNonNull(e1);
    }

    @Override public int size() { return e1 != EMPTY ? 2 : 1; }
}</code></pre>

<p>Nhìn kỹ lớp <code>List12</code> ngay phía trên: nó cất trực tiếp phần tử vào hai trường <code>@Stable private final</code> là <code>e0</code> và <code>e1</code>, dùng một <strong>sentinel</strong> (giá trị canh — đối tượng đặc biệt đánh dấu chỗ trống thay cho phần tử thật, ở đây là hằng <code>EMPTY</code>) khi chỉ có 1 phần tử — <strong>không cấp phát mảng <code>Object[]</code> nào cả!</strong> Mỗi danh sách bất biến 1–2 phần tử tiết kiệm trọn một header mảng và một bước trỏ gián tiếp trên heap.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">0 phần tử</span><span class="lz-t"><code>List.of()</code></span><span class="lz-d">Trả về đúng hằng <code>ImmutableCollections.EMPTY_LIST</code> đã lưu sẵn (0 byte cấp phát mới).</span></div>
<div class="lz-step"><span class="lz-k">1–2 phần tử</span><span class="lz-t"><code>List.of(a)</code> / <code>List.of(a, b)</code></span><span class="lz-d">Cấp <code>ImmutableCollections$List12</code> giữ thẳng trong trường <code>e0</code>, <code>e1</code> (không có mảng nền).</span></div>
<div class="lz-step"><span class="lz-k">3+ phần tử</span><span class="lz-t"><code>List.of(a, b, c, ...)</code></span><span class="lz-d">Cấp <code>ImmutableCollections$ListN</code> dùng mảng kín; cấm ngay phần tử <code>null</code> bằng NPE.</span></div>
<div class="lz-step"><span class="lz-k">Bản sao phòng thủ</span><span class="lz-t"><code>List.copyOf(coll)</code></span><span class="lz-d">Nếu <code>coll</code> đã là <code>List12</code> hoặc <code>ListN</code> không null, trả lại chính <code>coll</code> trong O(1), không copy.</span></div>
</div>

<p>Dùng <code>javap -p -c java.util.List</code> để nhìn tận mắt bytecode của <code>List.of()</code> và <code>List.of(E)</code>:</p>
<pre><code class="language-bash">javap -p -c java.util.List</code></pre>
<div class="out">  public static &lt;E&gt; java.util.List&lt;E&gt; of();
    Code:
       0: getstatic     #90                 // Field java/util/ImmutableCollections.EMPTY_LIST:Ljava/util/ImmutableCollections$ListN;
       3: areturn

  public static &lt;E&gt; java.util.List&lt;E&gt; of(E);
    Code:
       0: new           #96                 // class java/util/ImmutableCollections$List12
       3: dup
       4: aload_0
       5: invokespecial #98                 // Method java/util/ImmutableCollections$List12."&lt;init&gt;":(Ljava/lang/Object;)V
       8: areturn</div>

<p>Còn trong <code>ngu-canh/jdk-src/Integer.java</code> (dòng 1079–1108), JDK 9 ban đầu đánh dấu lỗi thời <code>public Integer(int value)</code> bằng <code>@Deprecated(since="9")</code>, rồi <strong>JDK 16 (JEP 390)</strong> mới nâng lên <code>forRemoval = true</code> (trạng thái bạn thấy trong mã JDK 21 dưới đây) để hướng người dùng sang static factory <code>Integer.valueOf(int i)</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// ngu-canh/jdk-src/Integer.java (OpenJDK 21.0.9, dòng 1079–1108)</span>
<span class="tok-comment">// Lưu ý: JDK 9 chỉ gắn @Deprecated(since="9"); JDK 16 (JEP 390) mới thêm forRemoval = true</span>
@IntrinsicCandidate
public static Integer valueOf(int i) {
    if (i &gt;= IntegerCache.low &amp;&amp; i &lt;= IntegerCache.high)
        return IntegerCache.cache[i + (-IntegerCache.low)];
    return new Integer(i);
}

@Deprecated(since="9", forRemoval = true)
public Integer(int value) {
    this.value = value;
}</code></pre>

<p><strong>Chạy thử từng bước (Demo 1):</strong> xem các lớp cài đặt ẩn sau <code>List.of</code>, <code>List.copyOf</code>, <code>EnumSet.noneOf</code> (5 so với 65 hằng), <code>Boolean.valueOf</code> và <code>Duration.ofSeconds(0)</code>:</p>
<pre><code class="language-bash">java chay/jvc-11-1-pattern-khoi-tao/01-static-factory-jdk.java</code></pre>
<div class="out">=== 1. List.of() hides 3 internal implementations ===
List.of()         -&gt; java.util.ImmutableCollections$ListN | same instance? true
List.of(1 elem)   -&gt; java.util.ImmutableCollections$List12
List.of(2 elems)  -&gt; java.util.ImmutableCollections$List12
List.of(3 elems)  -&gt; java.util.ImmutableCollections$ListN

=== 2. List.copyOf() zero-copy shortcut ===
copyOf(immutable) == original? true
copyOf(ArrayList) == original? false -&gt; java.util.ImmutableCollections$ListN

=== 3. EnumSet.noneOf() chooses subclass by enum size ===
5 constants  -&gt; java.util.RegularEnumSet
65 constants -&gt; java.util.JumboEnumSet

=== 4. Constant-reusing static factories (Boolean &amp; Duration) ===
Boolean.valueOf(true) == Boolean.TRUE   -&gt; true
Duration.ofSeconds(0) == Duration.ZERO  -&gt; true</div>

<p><strong>Quy ước đặt tên Static Factory chuẩn trong JDK (nên nhớ để đặt tên API chuẩn đi làm):</strong></p>
<table>
  <thead><tr><th>Tiền tố / Tên hàm</th><th>Ý nghĩa</th><th>Ví dụ trong JDK 21</th></tr></thead>
  <tbody>
    <tr><td><code>from</code></td><td>Chuyển kiểu từ một tham số đầu vào</td><td><code>Instant.from(temporal)</code>, <code>Date.from(instant)</code></td></tr>
    <tr><td><code>of</code></td><td>Gom nhiều tham số thành một đối tượng</td><td><code>List.of(a, b)</code>, <code>EnumSet.of(A, B)</code>, <code>Duration.ofSeconds(3)</code></td></tr>
    <tr><td><code>valueOf</code></td><td>Cách viết dài hơn của <code>from</code> / <code>of</code>, thường có đệm</td><td><code>Integer.valueOf(42)</code>, <code>BigDecimal.valueOf(100)</code></td></tr>
    <tr><td><code>getInstance</code> / <code>instance</code></td><td>Trả về thực thể dùng chung hoặc duy nhất</td><td><code>Runtime.getRuntime()</code>, <code>StackWalker.getInstance()</code></td></tr>
    <tr><td><code>create</code> / <code>newInstance</code></td><td>Đảm bảo luôn tạo đối tượng mới mỗi lần gọi</td><td><code>Array.newInstance(...)</code>, <code>Executors.newVirtualThreadPerTaskExecutor()</code></td></tr>
    <tr><td><code>getType</code> / <code>newType</code></td><td>Hàm tạo đặt ở lớp tiện ích <em>khác</em> lớp trả về</td><td><code>Files.newBufferedReader(path)</code>, <code>Files.getFileStore(path)</code></td></tr>
  </tbody>
</table>

<p><strong>Đánh đổi (hai hạn chế thật của Static Factory Method):</strong> thứ nhất, lớp chỉ có constructor <code>private</code> không thể bị kế thừa (thực tế điều này lại khuyến khích kết hợp — composition — thay vì kế thừa sâu); thứ hai, hàm tĩnh không nổi bật trong Javadoc như mục Constructors, nên tuân thủ đúng bảng quy ước tên ở trên là rất quan trọng.</p>

<h3>3. Hai sắc thái khác nhau của Builder trong JDK: <code>StringBuilder</code> và <code>HttpClient.newBuilder()</code></h3>
<p><strong>Liên tưởng đời thường:</strong> giống như gọi một ly trà sữa tự chọn — bạn chọn nền trà, mức đường, mức đá, topping theo bất kỳ thứ tự nào rồi bấm "xác nhận đơn" một lần để nhân viên dập nắp. Không ai bắt bạn đọc một chuỗi <code>new Drink("oolong", 50, 30, true, false, null, "L", true)</code> rồi nơm nớp sợ nhầm cột đường với cột đá!</p>

<p>Khi đi phỏng vấn, nhiều bạn gộp chung mọi lớp có đuôi <code>Builder</code> làm một, nhưng bên trong JDK 21 thực ra có <strong>hai sắc thái Builder khác hẳn nhau</strong>:</p>

<ol>
  <li><strong>Sắc thái A — Builder tích luỹ có trạng thái đổi (<code>StringBuilder</code>):</strong> bạn nối dần dữ liệu vào bộ đệm tự giãn qua các hàm nối chuỗi trả về chính <code>this</code> (gọi là fluent API — giao diện nối chấm liên tiếp: <code>append</code>, <code>insert</code>, <code>delete</code>, <code>repeat</code> mới có từ JDK 21), rồi gọi <code>toString()</code> để chụp ra một <code>String</code> bất biến. Mở <code>ngu-canh/jdk-src/AbstractStringBuilder.java</code> (dòng 62–107) và <code>ngu-canh/jdk-src/StringBuilder.java</code> (dòng 105–107 &amp; 471–476), bạn thấy hai chi tiết ít ai để ý:
    <ul>
      <li><code>AbstractStringBuilder</code> là <code>abstract sealed class</code> (lớp niêm phong) chỉ cho phép hai lớp con <code>StringBuilder</code> và <code>StringBuffer</code>, dùng mảng <code>byte[] value</code> kèm cờ <code>byte coder</code> (LATIN1 hoặc UTF16 theo JEP 254 — xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-2-string-ben-trong">Bài 2.2</a>).</li>
      <li><code>StringBuilder.toString()</code> chạy đúng dòng <code>return new String(this);</code> ("Create a copy, don't share the array" — tạo bản sao, không chia sẻ mảng), nên sửa tiếp <code>StringBuilder</code> sau đó <em>không bao giờ</em> làm hỏng các chuỗi <code>String</code> đã tạo trước đó!</li>
    </ul>
  </li>
  <li><strong>Sắc thái B — Builder cấu hình tạo sản phẩm bất biến (<code>HttpClient.newBuilder()</code>, JEP 321 ở JDK 11; <code>HttpRequest.newBuilder()</code>):</strong> giải bài toán <strong>telescoping constructor</strong> (hàm tạo nối đuôi — kiểu viết hàng loạt hàm tạo nạp chồng tăng dần 3, 5, 10 tham số cho các tuỳ chọn như <code>connectTimeout</code>, <code>followRedirects</code>, <code>version</code>, <code>executor</code>, <code>proxy</code>, <code>sslContext</code>, <code>authenticator</code>, <code>cookieHandler</code>, <code>localAddress</code> khiến người gọi rất dễ truyền nhầm thứ tự). Xem bytecode của <code>HttpClient</code> bằng <code>javap -p -c java.net.http.HttpClient</code>:</li>
</ol>

<pre><code class="language-java"><span class="tok-comment">// ngu-canh/jdk-src/StringBuilder.java (OpenJDK 21.0.9, dòng 104–107 &amp; 471–476)</span>
@IntrinsicCandidate
public StringBuilder() {
    super(16);
}

@Override
@IntrinsicCandidate
public String toString() {
    <span class="tok-comment">// Tạo bản sao mảng mới, không dùng chung mảng đệm với StringBuilder</span>
    return new String(this);
}</code></pre>

<pre><code class="language-bash">javap -p -c java.net.http.HttpClient</code></pre>
<div class="out">public abstract class java.net.http.HttpClient implements java.lang.AutoCloseable {
…
  public static java.net.http.HttpClient newHttpClient();
    Code:
       0: invokestatic  #7                  // Method newBuilder:()Ljava/net/http/HttpClient$Builder;
       3: invokeinterface #13,  1           // InterfaceMethod java/net/http/HttpClient$Builder.build:()Ljava/net/http/HttpClient;
       8: areturn

  public static java.net.http.HttpClient$Builder newBuilder();
    Code:
       0: new           #19                 // class jdk/internal/net/http/HttpClientBuilderImpl
       3: dup
       4: invokespecial #21                 // Method jdk/internal/net/http/HttpClientBuilderImpl."&lt;init&gt;":()V
       7: areturn</div>

<p>Để ý cách <strong>Static Factory và Builder bắt tay nhau</strong> trong <code>HttpClient</code>: bản thân <code>HttpClient</code> là <code>abstract class</code>, <code>HttpClient.Builder</code> là <code>interface</code> công khai, <code>HttpClient.newBuilder()</code> là static factory trả về lớp nội bộ ẩn <code>jdk.internal.net.http.HttpClientBuilderImpl</code>, còn <code>.build()</code> tạo ra đối tượng bất biến, an toàn đa luồng <code>jdk.internal.net.http.HttpClientFacade</code>! Đồng thời từ JDK 21, <code>HttpClient</code> cài <code>AutoCloseable</code> để đóng gọn luồng selector và executor bên trong bằng <code>try-with-resources</code>.</p>

<p><strong>Áp sắc thái B vào dự án CTCache:</strong> cấu hình <code>CacheConfig</code> của máy chủ cache có hai trường bắt buộc (<code>host</code>, <code>port</code>) và nhiều tuỳ chọn (<code>maxEntries</code>, <code>defaultTtl</code>, <code>allowedCommands</code>). Nhận hai tham số bắt buộc ngay ở <code>CacheConfig.builder(host, port)</code> giúp trình biên dịch chặn lỗi quên truyền, kiểm tra toàn bộ ràng buộc một lần trong <code>build()</code> đảm bảo không bao giờ có cấu hình hỏng, còn <code>List.copyOf(b.allowedCommands)</code> chống việc bên gọi sửa danh sách sau khi <code>build()</code>.</p>

<p><strong>Chạy thử từng bước (Demo 2):</strong> kiểm chứng bản chụp độc lập của <code>StringBuilder</code>, hai lớp ẩn sau <code>HttpClient.newBuilder()</code>, <code>CacheConfig.Builder</code> có kiểm tra hợp lệ của CTCache, và đo trực tiếp số luồng <code>SelectorManager</code> đang sống khi 4 đối tượng <code>HttpClient</code> chưa được đóng so với sau khi gọi <code>close()</code> (JDK 21):</p>
<pre><code class="language-java"><span class="tok-comment">// Trích từ chay/jvc-11-1-pattern-khoi-tao/02-builder-jdk-and-ctcache.java</span>
HttpClient.Builder hb = HttpClient.newBuilder()
        .version(HttpClient.Version.HTTP_2)
        .connectTimeout(Duration.ofSeconds(3))
        .followRedirects(HttpClient.Redirect.NORMAL);
try (HttpClient client = hb.build()) {
    System.out.println("Hidden Product impl -&gt; " + client.getClass().getName());
}

CacheConfig cfg = CacheConfig.builder("127.0.0.1", 18810)
        .maxEntries(50_000)
        .defaultTtl(Duration.ofSeconds(90))
        .allowedCommands(callerList)
        .build();</code></pre>
<pre><code class="language-bash">java chay/jvc-11-1-pattern-khoi-tao/02-builder-jdk-and-ctcache.java</code></pre>
<div class="out">=== 1. StringBuilder: mutable accumulator builder ===
append returns this? true
capacity grew: 16 -&gt; 34
snap1 (untouched): SET user:42 ctcache-value
snap2 (after edit): SET user:42 ctcache-value EX 60

=== 2. HttpClient.newBuilder(): immutable product builder ===
Hidden Builder impl -&gt; jdk.internal.net.http.HttpClientBuilderImpl
Hidden Product impl -&gt; jdk.internal.net.http.HttpClientFacade
version=HTTP_2, timeout=PT3S, redirects=NORMAL

=== 3. CTCache CacheConfig.Builder: validation + defensive copy ===
Built config: CacheConfig{host='127.0.0.1', port=18810, maxEntries=50000, defaultTtl=PT1M30S, commands=[GET, SET, EXPIRE]}
Validation caught in build(): Invalid port: 0

=== 4. HttpClient per-call cost: live SelectorManager threads ===
Live SelectorManager threads for 4 unclosed clients: 4 -&gt; [HttpClient-2-SelectorManager, HttpClient-3-SelectorManager, HttpClient-4-SelectorManager, HttpClient-5-SelectorManager]
Live SelectorManager threads after close(): 0</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — gọi <code>HttpClient.newHttpClient()</code> (hoặc <code>newBuilder().build()</code>) trong mỗi request HTTP làm mất tái dùng kết nối và dựng thừa luồng selector.</strong> Như Demo 2 vừa đo thật, mỗi <code>HttpClient</code> mới dựng thêm một luồng <code>SelectorManager</code> (<code>HttpClient-N-SelectorManager</code>), một pool kết nối và một executor mặc định. Bạn mất sạch tái dùng kết nối TCP/TLS (keep-alive), và toàn bộ các tài nguyên đó nằm lại cho tới khi <code>HttpClientFacade</code> không còn tham chiếu và bị GC dọn (lúc đó <code>HttpClientImpl</code> mới tự tắt selector) hoặc bạn gọi tường minh <code>close()</code> (JDK 21). Hãy <code>build()</code> <code>HttpClient</code> <strong>một lần duy nhất</strong> lúc khởi động (ví dụ một <code>@Bean</code> dùng chung trong Spring), chia sẻ cho mọi luồng vì nó an toàn đa luồng, và chỉ đóng khi ứng dụng tắt.</p></div>

<h3>4. Flyweight trong JDK: bộ đệm các lớp wrapper, kho factory tự viết và bẫy khoá JEP 390</h3>
<p><strong>Liên tưởng đời thường:</strong> hãy nghĩ tới tủ từ điển tra cứu chung trong thư viện. Thay vì in riêng cho mỗi bàn học một cuốn từ điển 500 trang giống hệt nhau, thư viện chỉ giữ vài bản chỉ-đọc dùng chung — dữ liệu bất biến cất bên trong đối tượng dùng chung đó gọi là <strong>trạng thái nội tại (intrinsic state)</strong> (ví dụ <code>EvictionPolicy(mode="LRU", ttlSeconds=60)</code>). Còn ghi chú riêng của từng sinh viên nằm ở vở riêng là <strong>trạng thái ngoại tại (extrinsic state)</strong> — ngữ cảnh riêng của mỗi nơi gọi nằm <em>bên ngoài</em> Flyweight (ví dụ khoá cache <code>"user:42"</code> và thời điểm hết hạn của nó nằm ở mục cache bên ngoài <code>EvictionPolicy</code>).</p>

<p>Ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-1-primitive-wrapper">Bài 2.1</a> bạn đã đọc mã nguồn <code>IntegerCache</code> và gặp bẫy <code>127 == 127</code> so với <code>128 == 128</code>. Bài này không chép lại đoạn mã đó mà đào sâu góc thiết kế <strong>Flyweight</strong> và sự khác biệt giữa các lớp wrapper trong JDK:</p>
<ul>
  <li><strong>Ba trụ cột thiết kế của <code>IntegerCache</code>:</strong> (1) bất biến tuyệt đối (<code>private final int value</code> — sửa một Flyweight dùng chung sẽ làm sai phép tính toàn JVM), (2) <strong>CDS (Class Data Sharing — chia sẻ dữ liệu lớp)</strong> nạp sẵn 256 đối tượng mặc định qua <code>CDS.initializeFromArchive(IntegerCache.class)</code> khỏi tốn cấp phát lúc khởi động (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-5-jit">Bài 1.5</a>), và (3) mở rộng cận trên bằng cờ HotSpot <code>-XX:AutoBoxCacheMax=&lt;n&gt;</code> (JLS §5.1.7 bắt buộc tối thiểu <code>[-128, 127]</code>).</li>
  <li><strong>Các bộ đệm wrapper khác của JDK khác <code>Integer</code> ở đâu:</strong> <code>Boolean.valueOf</code> dùng lại 2 hằng (<code>TRUE</code>, <code>FALSE</code>); <code>Byte.valueOf</code> đệm trọn 256 giá trị (<code>-128..127</code>); <code>Short.valueOf</code> và <code>Long.valueOf</code> đệm <em>cố định</em> <code>[-128..127]</code>; còn <code>Character.valueOf</code> đệm <em>cố định</em> phần không âm <code>[0..127]</code>. <strong>Chỉ riêng <code>Integer</code> nhận cờ <code>-XX:AutoBoxCacheMax</code></strong> — tăng cờ này hoàn toàn <em>không</em> nới bộ đệm của <code>Short</code>, <code>Long</code> hay <code>Character</code>, như Demo 3 kiểm chứng ngay sau đây!</li>
</ul>

<p><strong>Tự viết kho Flyweight an toàn đa luồng cho CTCache:</strong> giả sử CTCache giữ 300.000 mục dữ liệu, nhưng gần như toàn bộ chỉ xoay quanh 4 tổ hợp <code>(mode, ttlSeconds)</code>. Giấu hàm tạo và đặt sau <code>EvictionPolicy.of(mode, ttlSeconds)</code> một <code>ConcurrentHashMap</code> giúp mọi nơi gọi dùng chung đúng 4 đối tượng bất biến:</p>

<pre><code class="language-java"><span class="tok-comment">// Trích từ chay/jvc-11-1-pattern-khoi-tao/03-flyweight-integer-cache.java</span>
static final class EvictionPolicy {
    private static final Map&lt;PolicyKey, EvictionPolicy&gt; POOL = new ConcurrentHashMap&lt;&gt;();
    private record PolicyKey(String mode, int ttlSeconds) {}

    private final String mode;     <span class="tok-comment">// trạng thái nội tại (tham chiếu 4 B với compressed oops)</span>
    private final int ttlSeconds;  <span class="tok-comment">// trạng thái nội tại (int 4 B)</span>

    private EvictionPolicy(String mode, int ttlSeconds) {
        this.mode = mode;
        this.ttlSeconds = ttlSeconds;
    }

    static EvictionPolicy of(String mode, int ttlSeconds) {
        return POOL.computeIfAbsent(
                new PolicyKey(mode, ttlSeconds),
                k -&gt; new EvictionPolicy(k.mode(), k.ttlSeconds()));
    }
}</code></pre>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Trạng thái nội tại</span><span class="lz-v">Dữ liệu bất biến nằm BÊN TRONG Flyweight dùng chung (vd <code>Integer.value = 42</code>, hoặc <code>EvictionPolicy(mode="LRU", ttlSeconds=60)</code> của CTCache). Được chia sẻ cho 300.000 tham chiếu.</span></div>
<div class="lz-layer"><span class="lz-k">Trạng thái ngoại tại</span><span class="lz-v">Ngữ cảnh riêng của từng mục nằm BÊN NGOÀI Flyweight (vd khoá cache <code>"user:42"</code> hay tài khoản nào đang trỏ tới chính sách đó).</span></div>
<div class="lz-layer"><span class="lz-k">Kho quản lý (Factory pool)</span><span class="lz-v">Một static factory (<code>Integer.valueOf</code>, <code>EvictionPolicy.of</code>) tra mảng hoặc <code>ConcurrentHashMap</code> trước khi cấp phát mới.</span></div>
<div class="lz-layer"><span class="lz-k">Vùng nguy hiểm</span><span class="lz-v">Không bao giờ sửa trạng thái Flyweight và <strong>tuyệt đối không</strong> đặt nó làm khoá <code>synchronized</code> — hai module không hề liên quan sẽ tranh nhau đúng một monitor dùng chung!</span></div>
</div>

<p><strong>Chạy thử từng bước (Demo 3):</strong> ta sẽ (1) đối chiếu bộ đệm <code>Integer</code> với <code>Long</code> / <code>Short</code> / <code>Character</code> ở chế độ mặc định và khi bật <code>-XX:AutoBoxCacheMax=500</code>, (2) ước lượng lượng heap giữ lại (retained live heap) cho <strong>300.000 mục CTCache</strong> khi cấp phát mới <code>EvictionPolicy</code> so với kho <code>ConcurrentHashMap</code> 4 thực thể, và (3) thấy tận mắt cảnh báo <strong>JEP 390</strong> của <code>javac</code> trên <code>Integer</code> (trong khi <code>synchronized</code> lên <code>List.of()</code> và <code>"user:42"</code> không hề có cảnh báo!) kèm hai module chặn nhau ~190 ms trên <code>Integer.valueOf(42)</code>:</p>

<pre><code class="language-bash">java chay/jvc-11-1-pattern-khoi-tao/03-flyweight-integer-cache.java</code></pre>
<p>Đo trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi — một lần chạy; số KB heap và số ms chờ trên máy bạn sẽ khác):</p>
<div class="out">chay/jvc-11-1-pattern-khoi-tao/03-flyweight-integer-cache.java:107: warning: [synchronization] attempt to synchronize on an instance of a value-based class
            synchronized (billingUserId) {
            ^
chay/jvc-11-1-pattern-khoi-tao/03-flyweight-integer-cache.java:117: warning: [synchronization] attempt to synchronize on an instance of a value-based class
            synchronized (cacheShardId) {
            ^
2 warnings
=== 1. JDK Wrapper Flyweight caches: Integer vs Short / Long / Character ===
Observed IntegerCache high = 127
Integer.valueOf(300)   == Integer.valueOf(300):   false
Long.valueOf(300L)     == Long.valueOf(300L):     false
Short.valueOf((short)300) == Short.valueOf((short)300): false
Character.valueOf((char)127) == (char)127:        true
Character.valueOf((char)128) == (char)128:        false

=== 2. Flyweight vs Fresh Allocation (300,000 entries, retained live heap) ===
Fresh objects  -&gt; distinct instances = 300000, retained heap = 8332 KB (checksum=360)
Flyweight pool -&gt; distinct instances = 4, retained heap = 1208 KB (checksum=360)

=== 3. Trap: synchronizing on Integer Flyweight blocks unrelated modules ===
cache-module waited 190 ms on Integer.valueOf(42) held by billing-module!
Total elapsed: 191 ms</div>

<p>Giờ nâng trần bằng cờ <code>-XX:AutoBoxCacheMax=500</code> và để ý rằng <strong>chỉ <code>Integer</code> mở rộng</strong> còn <code>Long</code>, <code>Short</code>, <code>Character</code> vẫn giữ nguyên trần cũ:</p>
<pre><code class="language-bash">java -XX:AutoBoxCacheMax=500 chay/jvc-11-1-pattern-khoi-tao/03-flyweight-integer-cache.java</code></pre>
<div class="out">=== 1. JDK Wrapper Flyweight caches: Integer vs Short / Long / Character ===
Observed IntegerCache high = 500
Integer.valueOf(300)   == Integer.valueOf(300):   true
Long.valueOf(300L)     == Long.valueOf(300L):     false
Short.valueOf((short)300) == Short.valueOf((short)300): false
Character.valueOf((char)127) == (char)127:        true
Character.valueOf((char)128) == (char)128:        false</div>

<p>Đối chiếu phép tính bộ nhớ xấp xỉ với bố cục đối tượng HotSpot từ <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-3-vung-nho-doi-tuong">Bài 1.3</a>: khi bật compressed oops (con trỏ nén 4 byte), mỗi đối tượng <code>EvictionPolicy</code> ở trên gồm <code>12 B</code> header + <code>4 B</code> tham chiếu <code>String mode</code> + <code>4 B</code> <code>int ttlSeconds</code> + <code>4 B</code> căn lề (padding) = <strong><code>24 B</code></strong>. Riêng mảng tham chiếu <code>EvictionPolicy[300_000]</code> tốn khoảng <code>300.000 × 4 B ≈ 1.172 KB</code> (đo được <code>1.208 KB</code> kèm 4 Flyweight), còn 300.000 đối tượng cấp mới ngốn thêm khoảng <code>7.200 KB</code> bản sao trùng lặp (đo được <code>8.332 KB</code>). <em>Lưu ý:</em> đo bằng <code>Runtime.totalMemory() - Runtime.freeMemory()</code> sau <code>System.gc()</code> chỉ là con số ước lượng xấp xỉ (không dùng JOL để đo chính xác từng byte đối tượng), nên mức tiết kiệm ~7 MB chỉ nhằm minh hoạ đúng bậc độ lớn.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — khoá <code>synchronized</code> lên đối tượng dùng chung của JDK gây treo chéo giữa các module, và <code>javac</code> chỉ bắt được một phần.</strong> Nếu ai đó khoá theo user bằng <code>synchronized (Integer.valueOf(userId))</code>, mọi ID trong <code>-128..127</code> như <code>42</code> đều trỏ về <strong>cùng một Flyweight toàn cục</strong> khắp JVM khiến module thanh toán và module cache chặn hoặc deadlock nhau. Từ JDK 16, <strong>JEP 390</strong> khiến <code>javac</code> in cảnh báo <code>[synchronization]</code> <strong>chỉ khi kiểu tĩnh của biểu thức khoá là lớp gắn <code>@jdk.internal.ValueBased</code></strong> (các wrapper như <code>Integer</code>/<code>Boolean</code>/<code>Long</code>, <code>Optional</code>, các lớp <code>java.time</code>…). Hãy cẩn thận với hai cái bẫy im lặng: <code>String</code> <em>không</em> phải lớp value-based, còn <code>List.of()</code> có kiểu tĩnh là interface <code>List</code> (dù lớp lúc chạy <code>List12</code>/<code>ListN</code> là <code>@ValueBased</code>) — vì thế <strong><code>javac</code> KHÔNG cảnh báo cho <code>synchronized ("user:42")</code> hay <code>synchronized (List.of())</code></strong> (Demo 3 biên dịch cả hai mà vẫn chỉ có đúng 2 cảnh báo cho <code>Integer</code>!), dù cả hai vẫn là bẫy khoá đối tượng dùng chung cực kỳ nguy hiểm! Luôn khoá trên đối tượng riêng <code>private final Object lock = new Object();</code> hoặc bảng khoá theo ID (<code>ConcurrentHashMap&lt;Long, ReentrantLock&gt;</code>).</p></div>

<h3>5. Singleton trong JDK (<code>Runtime</code>) và năm cách viết Singleton — cách nào thật sự đúng?</h3>
<p><strong>Liên tưởng đời thường:</strong> Singleton giống như tủ cầu dao điện tổng của cả toà nhà — cả tiến trình chỉ được có đúng một bảng điều khiển gốc, chứ không thể có năm cái tủ tổng báo năm thông số khác nhau.</p>

<p>Singleton nổi tiếng nhất trong JDK là <strong><code>java.lang.Runtime</code></strong> — mỗi tiến trình JVM chỉ có một môi trường chạy duy nhất (xem bộ nhớ, số lõi CPU, đăng ký shutdown hook). Xem thẳng bytecode JDK 21 bằng <code>javap -p -c java.lang.Runtime</code>:</p>
<pre><code class="language-bash">javap -p -c java.lang.Runtime</code></pre>
<div class="out">Compiled from "Runtime.java"
public class java.lang.Runtime {
  private static final java.lang.Runtime currentRuntime;

  private static java.lang.Runtime$Version version;

  public static java.lang.Runtime getRuntime();
    Code:
       0: getstatic     #1                  // Field currentRuntime:Ljava/lang/Runtime;
       3: areturn

  private java.lang.Runtime();
    Code:
       0: aload_0
       1: invokespecial #7                  // Method java/lang/Object."&lt;init&gt;":()V
       4: return
…
  static {};
    Code:
       0: new           #2                  // class java/lang/Runtime
       3: dup
       4: invokespecial #198                // Method "&lt;init&gt;":()V
       7: putstatic     #1                  // Field currentRuntime:Ljava/lang/Runtime;
      10: return
}</div>

<p>Nhìn cách <code>java.lang.Runtime</code> cài đặt cực kỳ gọn: một trường <code>private static final</code> được khởi tạo sẵn (eager initialization — khởi tạo sớm) trong <code>&lt;clinit&gt;</code> (phương thức khởi tạo lớp do <code>javac</code> gom từ các lệnh gán trường <code>static</code> và khối <code>static {}</code>, JVM chỉ chạy đúng một lần), một hàm tạo <code>private</code>, và <code>getRuntime()</code> chỉ gồm đúng hai lệnh bytecode: <code>getstatic</code> + <code>areturn</code>! Theo <strong>JLS §12.4.2</strong> (khởi tạo lớp — <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-2-classloader">Bài 1.2</a>), JVM giữ khoá nội bộ khi chạy <code>&lt;clinit&gt;</code> đúng một lần duy nhất và tạo cạnh happens-before đảm bảo mọi luồng về sau đọc <code>currentRuntime</code> đều nhìn thấy đối tượng đã dựng trọn vẹn.</p>

<p>Bây giờ hãy đặt <strong>đủ năm cách viết Singleton trong Java</strong> (cùng bản Lazy ngây thơ bị lỗi để đối chứng) cạnh nhau để bạn trả lời chắc nịch mọi câu hỏi phỏng vấn mức 3–4 năm:</p>

<pre><code class="language-java"><span class="tok-comment">// 1. Khởi tạo sớm (Eager Initialization — giống hệt java.lang.Runtime)</span>
public final class EagerSingleton {
    private static final EagerSingleton INSTANCE = new EagerSingleton();
    private EagerSingleton() {}
    public static EagerSingleton getInstance() { return INSTANCE; }
}

<span class="tok-comment">// 2. Khởi tạo lười với hàm synchronized (an toàn đa luồng, nhưng khoá ở MỌI lần gọi)</span>
public final class SyncMethodSingleton {
    private static SyncMethodSingleton instance;
    private SyncMethodSingleton() {}
    public static synchronized SyncMethodSingleton getInstance() {
        if (instance == null) {
            instance = new SyncMethodSingleton();
        }
        return instance;
    }
}

<span class="tok-comment">// 3. Double-Checked Locking (DCL — kiểm tra hai lần) với volatile + biến cục bộ</span>
public final class DclVolatileSingleton {
    private static volatile DclVolatileSingleton instance;
    private DclVolatileSingleton() {}
    public static DclVolatileSingleton getInstance() {
        DclVolatileSingleton result = instance; <span class="tok-comment">// chỉ đọc volatile 1 lần trên đường nhanh thay vì 2</span>
        if (result == null) {
            synchronized (DclVolatileSingleton.class) {
                result = instance;
                if (result == null) {
                    instance = result = new DclVolatileSingleton();
                }
            }
        }
        return result;
    }
}

<span class="tok-comment">// 4. Initialization-on-Demand Holder (lớp lồng tĩnh theo yêu cầu — Bill Pugh, JLS 12.4.2)</span>
public final class HolderSingleton {
    private HolderSingleton() {}
    private static class Holder {
        static final HolderSingleton INSTANCE = new HolderSingleton();
    }
    public static HolderSingleton getInstance() { return Holder.INSTANCE; }
}

<span class="tok-comment">// 5. Enum Singleton một phần tử (Effective Java Mục 3 — thư viện reflection &amp; serialization JDK bảo vệ trên đường công khai)</span>
public enum EnumSingleton {
    INSTANCE;
    public String label() { return "CTCache-Enum-Registry"; }
}</code></pre>

<p><strong>Vì sao từng chi tiết lại quan trọng — và điều gì kích hoạt khởi tạo lười (JLS §12.4.1):</strong></p>
<ul>
  <li><strong>Vì sao bản Lazy ngây thơ (không có <code>synchronized</code>) hỏng ngay:</strong> nhiều luồng cùng lúc thấy <code>instance == null</code> rồi cùng gọi <code>new</code>, đẻ ra nhiều đối tượng khác nhau.</li>
  <li><strong>Vì sao Cách 2 (hàm <code>synchronized</code>) chậm trên đường nóng:</strong> việc tạo chỉ xảy ra một lần, nhưng mọi lần gọi đọc về sau vẫn phải xếp hàng qua khoá monitor của lớp.</li>
  <li><strong>Cách 3 (DCL) — bỏ <code>volatile</code> sẽ hỏng thế nào:</strong> ta đã chứng minh đầy đủ quy tắc happens-before và bytecode DCL ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-2-jmm-happens-before">Bài 8.2</a>. Nói ngắn gọn: bỏ <code>volatile</code>, JIT/CPU có thể sắp xếp lại lệnh để ghi tham chiếu vào <code>instance</code> trước khi hàm tạo gán xong các trường, khiến luồng khác thấy <code>instance != null</code> nhưng đọc phải trường mặc định <code>0</code>/<code>null</code> (lỗi tinh vi khó tái hiện bằng vòng lặp đơn giản — cần công cụ như <code>jcstress</code> ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-3-kiem-thu-dong-thoi">Bài 10.3</a>); biến cục bộ <code>result = instance</code> giúp đường nhanh giảm từ 2 xuống còn 1 lần đọc <code>volatile</code>.</li>
  <li><strong>Kích hoạt khởi tạo lớp theo "active use" (JLS §12.4.1) — "<code>enum</code> Singleton có lazy không?"</strong> Một lớp trên JVM <em>không</em> chạy <code>&lt;clinit&gt;</code> chỉ vì được nhắc tên hay nạp lớp — nó chỉ chạy khi có <strong>active use</strong> (sử dụng chủ động: tạo đối tượng, gọi hàm <code>static</code>, hoặc đọc/ghi trường <code>static</code> không phải hằng biên dịch). Vì vậy cả <code>EagerSingleton</code> lẫn <code>EnumSingleton</code> đều chỉ khởi tạo khi lần đầu chạm vào lớp đó, <em>nhưng</em> chỉ cần gọi một hàm <code>static</code> tiện ích bất kỳ (như <code>metadataOnly()</code>) là <code>INSTANCE</code> lập tức bị dựng lên! Trái lại, <code>HolderSingleton</code> tách <code>INSTANCE</code> sang lớp lồng <code>Holder</code> riêng nên gọi <code>HolderSingleton.metadataOnly()</code> không chạm vào <code>Holder</code>; <code>Holder.&lt;clinit&gt;</code> chỉ chạy khi gọi <code>getInstance()</code> lần đầu, còn mọi lần đọc sau là <code>getstatic</code> không khoá (lưu ý: nếu <code>Holder.&lt;clinit&gt;</code> ném lỗi, các lần gọi sau gặp <code>NoClassDefFoundError</code> — <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-2-classloader">Bài 1.2</a>).</li>
  <li><strong>Vì sao Cách 5 (<code>enum</code>) là lựa chọn mặc định của Joshua Bloch:</strong> <code>javac</code> biên dịch <code>EnumRegistry</code> thành <code>final class ... extends java.lang.Enum</code> với <code>public static final INSTANCE</code> dựng trong <code>static {}</code> (an toàn đa luồng theo JLS §12.4.2), <em>cộng thêm</em> cơ chế chặn của thư viện reflection và serialization trong JDK trên các đường công khai.</li>
</ul>

<p><strong>Chạy thử từng bước (Demo 4):</strong> xác minh tính duy nhất của <code>Runtime</code>, đối chiếu kích hoạt khởi tạo lớp JLS §12.4.1 giữa <code>Eager</code>, <code>Enum</code> và <code>Holder</code>, rồi thả 8 luồng qua cổng xuất phát xoay vòng (spin gate — học ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-3-kiem-thu-dong-thoi">Bài 10.3</a>) vào bản Lazy ngây thơ cùng cả 5 cách viết chuẩn theo JLS:</p>
<pre><code class="language-bash">java chay/jvc-11-1-pattern-khoi-tao/04-five-singletons-concurrency.java</code></pre>
<p>Đo trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi — một lần chạy; số lượt hỏng cụ thể thay đổi theo từng lần chạy):</p>
<div class="out">=== 0. JDK Runtime eager singleton ===
Runtime.getRuntime() == Runtime.getRuntime(): true

=== 1. Active-use class initialization (JLS 12.4.1): Eager vs Enum vs Holder ===
Before touching Eager/Enum/Holder: eagerInit=false, enumInit=false, holderInit=false
Calling static metadataOnly() -&gt; Eager-v1 / Enum-v1 / CTCache-v1
After metadataOnly(): eagerInit=true, enumInit=true, holderInit=false
After Holder.getInstance(): instance=true, holderInit=true

=== 2. Concurrency race test (8 threads, spin gate) ===
NaiveLazy: failed in 181/200 rounds (max distinct instances in one round = 8)
Distinct instances -&gt; Eager=1, SyncMethod=1, DCL=1, Holder=1, Enum=1</div>

<p>Nhìn kỹ hai kết quả vừa chạy: thứ nhất, gọi <code>metadataOnly()</code> đã kích hoạt <code>&lt;clinit&gt;</code> trên cả <code>EagerSingleton</code> và <code>EnumSingleton</code> (<code>true</code>) trong khi <code>Holder</code> vẫn nguyên <code>false</code> cho tới lúc gọi <code>getInstance()</code>. Thứ hai, dưới cổng xuất phát 8 luồng, <code>NaiveLazy</code> hỏng tới <strong>181 trên 200 lượt</strong> (lượt nặng nhất đẻ ra 8 thực thể riêng biệt), còn với 5 cách viết an toàn ta <strong>không quan sát thấy vi phạm nào</strong> (đều là <code>1</code> thực thể). Lưu ý rất quan trọng: một bài test 200 lượt chỉ có thể <em>phơi bày</em> lỗi (như <code>NaiveLazy</code>), chứ không thể <em>chứng minh</em> tính an toàn đa luồng — tính đúng của 5 bản chuẩn đến từ đặc tả chính thức (<strong>JLS §12.4.2</strong> về khoá khởi tạo lớp cho Eager/Holder/Enum, và <strong>JLS §17.4</strong> về mô hình bộ nhớ JMM cho <code>synchronized</code> và <code>volatile</code> DCL), không dựa vào việc một lần chạy test đi qua.</p>

<h3>6. Góc kẻ tấn công &amp; kiến trúc: phá Singleton bằng Reflection, Deserialization và hai ClassLoader</h3>
<p>An toàn đa luồng mới chỉ là nửa chặng đường. Trong hệ thống thật — hoặc vòng phỏng vấn 3–4 năm — còn ba cách có thể phá vỡ bất kỳ Singleton viết bằng lớp thường nào (Eager, Synchronized, DCL và Holder):</p>
<ol>
  <li><strong>Tấn công bằng Reflection (phản chiếu — <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-2-reflection-methodhandle">Bài 4.2</a>):</strong> gọi <code>ctor.setAccessible(true); ctor.newInstance();</code> gọi thẳng vào hàm tạo <code>private</code> để đẻ ra thực thể thứ hai! Khi viết chốt chặn trong hàm tạo có một cái bẫy rất dễ dính: nếu kẻ tấn công gọi reflection <strong>TRƯỚC</strong> khi ứng dụng gọi <code>getInstance()</code>, chốt dựa trên một biến cờ kiểu <code>boolean created</code> sẽ bị <strong>đảo vai</strong> — thực thể do reflection tạo bật <code>created = true</code> và biến thành bản "thật", còn lần gọi <code>getInstance()</code> chính thức về sau lại sập với <code>ExceptionInInitializerError</code> (hoặc tạo ra bản thứ hai). Với <code>Holder</code>, chốt chặn chỉ đáng tin khi constructor đọc thẳng <code>Holder.INSTANCE != null</code>: kể cả khi reflection ra tay trước, biểu thức <code>Holder.INSTANCE</code> sẽ kích hoạt <code>Holder.&lt;clinit&gt;()</code> chạy trước (dựng hợp lệ thực thể gốc) rồi mới ném <code>IllegalStateException</code> chặn kẻ tấn công! Ngược lại, với <code>enum</code>, chính thư viện reflection của JDK (mã Java trong <code>Constructor.newInstance</code>, không phải bản thân máy ảo JVM) kiểm tra <code>if ((clazz.getModifiers() &amp; Modifier.ENUM) != 0) throw new IllegalArgumentException("Cannot reflectively create enum objects")</code>. Lưu ý rằng các API nội bộ cấp thấp như <code>sun.misc.Unsafe.allocateInstance</code> hay <code>sun.reflect.ReflectionFactory</code> (khi được mở qua cờ JVM) vẫn có thể bỏ qua hàm tạo, nên khả năng chống reflection của <code>enum</code> chỉ áp dụng cho đường reflection/serialization công khai chuẩn.</li>
  <li><strong>Tấn công bằng Deserialization (giải tuần tự hoá — <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">Bài 5.2</a>):</strong> nếu Singleton dạng lớp cài <code>Serializable</code>, <code>ObjectInputStream.readObject()</code> cấp phát một đối tượng <em>hoàn toàn mới</em> mà không chạy constructor! Đó cũng là gốc rễ khiến lỗ hổng deserialization Java — chẳng hạn các <strong>chuỗi gadget (gadget chain</strong> — chuỗi các lớp sẵn có trên classpath mà hàm móc giải tuần tự của chúng có thể nối dây chuyền bởi dữ liệu byte giả mạo để thực thi mã tuỳ ý) trong Apache Commons Collections năm 2015, dẫn tới JEP 290 và JEP 415 — đặc biệt nguy hiểm khi đọc luồng byte không tin cậy. Để giữ tính duy nhất cho Singleton dạng lớp có <code>Serializable</code>, hãy đánh dấu mọi trường thực thể là <code>transient</code> và viết thêm <code>@Serial private Object readResolve() { return Holder.INSTANCE; }</code>. Với <code>enum</code>, thư viện serialization của JDK (<code>ObjectInputStream</code> / <code>ObjectStreamClass</code>) tự xử lý riêng bằng cách tra lại đúng hằng theo tên lớp và tên hằng, không cần viết <code>readResolve()</code>.</li>
  <li><strong>Nhiều ClassLoader (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-2-classloader">Bài 1.2</a>):</strong> trong JVM, định danh của một lớp là cặp <code>(ClassLoader, tên lớp đầy đủ)</code>. Bởi vậy <strong>mọi Singleton trong Java — kể cả <code>enum</code>! — chỉ duy nhất trên mỗi ClassLoader, KHÔNG phải duy nhất trên cả JVM</strong>. Ở máy chủ chứa nhiều ứng dụng web (Tomcat nạp hai tệp WAR), OSGi hay kiến trúc plugin, hai ClassLoader cùng nạp một lớp Singleton sẽ tạo ra <strong>hai Singleton độc lập</strong> ngay trong cùng một JVM!</li>
</ol>

<p>Xem kỹ vì sao <code>HardenedHolder</code> kiểm tra thẳng <code>Holder.INSTANCE</code> trong constructor thay vì dùng cờ <code>boolean created</code> rời:</p>
<pre><code class="language-java"><span class="tok-comment">// Trích từ chay/jvc-11-1-pattern-khoi-tao/05-singleton-attacks-and-classloader.java</span>
static final class HardenedHolder implements Serializable {
    private static final long serialVersionUID = 1L;
    private HardenedHolder() {
        <span class="tok-comment">// Phải đọc Holder.INSTANCE (không dùng cờ boolean!): nếu reflection đánh TRƯỚC</span>
        <span class="tok-comment">// getInstance(), đọc Holder.INSTANCE kích hoạt Holder.&lt;clinit&gt;() dựng bản gốc</span>
        <span class="tok-comment">// trước, rồi mới ném ngoại lệ chặn lời gọi reflection của kẻ tấn công.</span>
        if (Holder.INSTANCE != null) {
            throw new IllegalStateException("Singleton already initialized");
        }
    }
    private static class Holder {
        static final HardenedHolder INSTANCE = new HardenedHolder();
    }
    static HardenedHolder getInstance() { return Holder.INSTANCE; }

    @Serial
    private Object readResolve() { return Holder.INSTANCE; }
}</code></pre>

<p><strong>Chạy thử từng bước (Demo 5):</strong> biên dịch và chạy trực tiếp cả ba đòn tấn công trên JDK 21 (gồm cả kịch bản reflection ra tay trước <code>getInstance()</code> giữa chốt cờ boolean với <code>HardenedHolder</code>), đồng thời soi bytecode của <code>enum</code> bằng <code>javap</code>:</p>
<pre><code class="language-bash">javac -d chay/jvc-11-1-pattern-khoi-tao/build chay/jvc-11-1-pattern-khoi-tao/05-singleton-attacks-and-classloader.java
java -cp chay/jvc-11-1-pattern-khoi-tao/build SingletonAttacksAndClassLoader chay/jvc-11-1-pattern-khoi-tao/build</code></pre>
<div class="out">=== Attack 1: Reflection via setAccessible(true) ===
NaiveHolder reflected -&gt; same instance? false (BROKEN: 2 instances exist!)
HardenedHolder guard  -&gt; blocked with IllegalStateException: Singleton already initialized
EnumRegistry reflect  -&gt; blocked by Constructor.newInstance with IllegalArgumentException: Cannot reflectively create enum objects
FlagGuarded (reflect first) -&gt; rogue created=true, then getInstance() crashed with ExceptionInInitializerError (Flag guard: already created)
HardenedHolder (reflect first) -&gt; blocked with IllegalStateException, then getInstance() alive=true

=== Attack 2: Java Deserialization ===
NaiveHolder deserialized    -&gt; same instance? false (BROKEN: no readResolve!)
HardenedHolder deserialized -&gt; same instance? true (fixed by readResolve)
EnumRegistry deserialized   -&gt; same instance? true (handled by ObjectInputStream)

=== Attack 3: Two ClassLoaders in the SAME JVM ===
clsA == clsB?   false
instA == instB? false (TWO singletons in one JVM!)
loaderA=URLClassLoader@179d3b25
loaderB=URLClassLoader@254989ff</div>

<p>Soi bytecode của lớp <code>EnumRegistry</code> vừa biên dịch bằng <code>javap -p -c</code> để thấy bản chất <code>enum</code> chính là một lớp <code>final</code> khởi tạo hằng <code>static final</code> ngay trong khối <code>static {}</code>:</p>
<pre><code class="language-bash">javap -p -c 'chay/jvc-11-1-pattern-khoi-tao/build/SingletonAttacksAndClassLoader$EnumRegistry.class'</code></pre>
<div class="out">final class SingletonAttacksAndClassLoader$EnumRegistry extends java.lang.Enum&lt;SingletonAttacksAndClassLoader$EnumRegistry&gt; {
  public static final SingletonAttacksAndClassLoader$EnumRegistry INSTANCE;
…
  static {};
    Code:
       0: new           #1                  // class SingletonAttacksAndClassLoader$EnumRegistry
       3: dup
       4: ldc           #28                 // String INSTANCE
       6: iconst_0
       7: invokespecial #29                 // Method "&lt;init&gt;":(Ljava/lang/String;I)V
      10: putstatic     #3                  // Field INSTANCE:LSingletonAttacksAndClassLoader$EnumRegistry;
      13: invokestatic  #30                 // Method $values:()[LSingletonAttacksAndClassLoader$EnumRegistry;
      16: putstatic     #7                  // Field $VALUES:[LSingletonAttacksAndClassLoader$EnumRegistry;
      19: return
}</div>

<p><strong>Bảng so sánh trọn vẹn cả 5 cách viết Singleton:</strong></p>
<table>
  <thead>
    <tr><th>Cách viết</th><th>An toàn đa luồng</th><th>Khởi tạo lười</th><th>Chi phí đọc đường nhanh</th><th>Chống Reflection / Deser?</th><th>Khi nào nên chọn</th></tr>
  </thead>
  <tbody>
    <tr><td>1. Eager (<code>static final</code>, như <code>Runtime</code>)</td><td>Có (JLS §12.4.2)</td><td>Không (chạy ngay khi lớp có active use)</td><td>0 (<code>getstatic</code>)</td><td>Không (cần chốt + <code>readResolve</code>)</td><td>Nhẹ, luôn cần ngay khi lớp được chạm tới</td></tr>
    <tr><td>2. Hàm <code>synchronized</code></td><td>Có</td><td>Có</td><td>Cao (khoá monitor mỗi lần gọi)</td><td>Không</td><td>Gần như không dùng trong code mới — đã có Holder/DCL thay</td></tr>
    <tr><td>3. DCL (<code>volatile</code> + biến cục bộ)</td><td>Có (JLS §17.4)</td><td>Có</td><td>Thấp (1 lần đọc <code>volatile</code>)</td><td>Không</td><td>Khởi tạo lười trường <em>instance</em> hoặc cần tham số lúc chạy</td></tr>
    <tr><td>4. Holder (lớp lồng tĩnh Bill Pugh)</td><td>Có (JLS §12.4.2)</td><td>Có (tách riêng trong lớp lồng <code>Holder</code>, JLS §12.4.1)</td><td>0 (<code>getstatic</code>)</td><td>Không (cần chốt đọc <code>Holder.INSTANCE</code> + <code>readResolve</code>)</td><td>Cần khởi tạo lười mà không cần khoá đọc, không cần tham số lúc chạy; khác <code>enum</code> ở chỗ được <code>extends</code> lớp cha</td></tr>
    <tr><td>5. <code>enum</code> một phần tử</td><td>Có (JLS §12.4.2)</td><td>Khi enum có active use đầu tiên (JLS §12.4.1)</td><td>0 (<code>getstatic</code>)</td><td><strong>Có (thư viện reflection &amp; serialization JDK chặn)</strong></td><td>Lựa chọn mặc định tốt nhất cho Singleton tự viết bằng Java thuần</td></tr>
  </tbody>
</table>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Câu hỏi 1</span><span class="lz-t">Dự án có Spring / DI?</span><span class="lz-d">Có -&gt; viết lớp bình thường, tiêm qua constructor và để Spring quản lý vòng đời singleton bean (dễ viết unit test nhất!).</span></div>
<div class="lz-step"><span class="lz-k">Câu hỏi 2</span><span class="lz-t">Java thuần, không kế thừa cha, không tham số động?</span><span class="lz-d">Có -&gt; dùng <code>enum</code> Singleton một phần tử (ngắn, an toàn đa luồng, được bảo vệ trên đường reflection &amp; serialization công khai).</span></div>
<div class="lz-step"><span class="lz-k">Câu hỏi 3</span><span class="lz-t">Cần khởi tạo lười không khoá, hoặc cần kế thừa lớp cha?</span><span class="lz-d">Có -&gt; dùng <code>Holder</code> (đặt chốt đọc <code>Holder.INSTANCE</code> trong constructor và thêm <code>readResolve()</code> nếu cài <code>Serializable</code>).</span></div>
<div class="lz-step"><span class="lz-k">Câu hỏi 4</span><span class="lz-t">Khởi tạo lười trường instance hoặc cần tham số?</span><span class="lz-d">Có -&gt; dùng DCL với <code>volatile</code> + biến cục bộ (hoặc <code>AtomicReference</code>).</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — lạm dụng GoF Singleton làm mặc định trong dịch vụ backend.</strong> Tự viết <code>MyService.getInstance()</code> tạo ra trạng thái toàn cục ẩn: bạn rất khó thay thế bằng bản giả (mock) trong JUnit, các bài test chạy song song làm bẩn dữ liệu của nhau, và mọi nơi gọi bị trói cứng vào lớp cụ thể. Ngoài ra, hãy nhớ Đòn tấn công 3 ở trên: ngay cả <code>enum</code> Singleton cũng chỉ duy nhất trên từng ClassLoader, chứ không duy nhất trên nhiều pod hay nhiều ClassLoader! Trong Spring Boot (<a href="/courses/spring-boot/learn?lessonSlug=sb-3-5-proxy-aop">Spring Boot 3.5</a>), một <code>@Service</code> hay <code>@Bean</code> có phạm vi singleton <strong>trên từng <code>ApplicationContext</code></strong> nhưng bản thân lớp vẫn hoàn toàn bình thường, dễ test bằng tiêm phụ thuộc qua constructor.</p></div>

<div class="note-ct"><p><strong>Tình huống thực tế (đồ án FPTU SWP391 / LAB211 / CTCache):</strong> trong bài LAB211 hoặc đồ án SWP391, sinh viên rất hay viết một lớp <code>DBConnection.getInstance()</code> kiểu Singleton giữ đúng <em>một</em> đối tượng JDBC <code>Connection</code> — khi nhiều request HTTP chạy song song sẽ lỗi ngay vì một JDBC <code>Connection</code> không được dùng chung đồng thời cho nhiều giao dịch! Cách làm đúng là dùng chung một <strong>connection pool</strong> (như HikariCP) hoặc dùng chung một <code>HttpClient</code> bất biến được dựng bằng Builder và tiêm qua constructor.</p></div>

<h3>7. Ở công ty làm thế nào</h3>
<div class="callout warn"><p><strong>Tình huống xử lý sự cố ngoài đời — lỗi tạo <code>HttpClient</code> mới theo từng request:</strong> một adapter gọi cổng thanh toán đặt dòng <code>HttpClient.newHttpClient()</code> ngay bên trong hàm <code>sendWebhook()</code>. (1) Khi lưu lượng tăng, độ trễ p99 leo thang vì mỗi lượt gọi đều bỏ phí ghép kênh HTTP/2 và phải bắt tay TCP + TLS lại từ đầu. (2) Số luồng sống tăng dần giữa các chu kỳ GC vì mỗi <code>HttpClientFacade</code> chưa được dọn đều giữ lại vòng lặp selector riêng — đúng như Demo 2 vừa bắt được 4 luồng <code>[HttpClient-2-SelectorManager .. HttpClient-5-SelectorManager]</code> đang chạy cho 4 client chưa đóng. (3) Khi kỹ sư trực vận hành chạy <code>jstack &lt;pid&gt;</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-3-thread-dump-cpu">Bài 12.3</a>), thread dump lộ ngay hàng loạt luồng <code>HttpClient-N-SelectorManager</code> đang chờ ở tầng selector native. (4) Gom việc khởi tạo về một <code>@Bean HttpClient</code> dùng chung dựng một lần bằng <code>HttpClient.newBuilder()</code> lập tức kéo số luồng selector về đúng 1 và khôi phục tái dùng kết nối keep-alive.</p></div>
<ul>
  <li><strong>Ưu tiên static factory và bản sao bất biến trong tầng domain:</strong> các nhóm backend thường quy ước dùng <code>Money.of(amount, currency)</code>, <code>List.copyOf(...)</code> và compact constructor của Java <code>record</code> khi đối tượng có 2–4 trường; khi lên 5+ trường hoặc có nhiều tuỳ chọn trùng kiểu (như ba số <code>int</code> hay ba biến <code>Duration</code>) thì chuyển sang Builder có kiểm tra ràng buộc trong <code>build()</code>.</li>
  <li><strong>Cẩn thận với Lombok <code>@Builder</code>:</strong> Lombok giúp bớt viết code lặp, nhưng <code>@Builder</code> mặc định không tự kiểm tra tính hợp lệ và không tự sao chép phòng thủ trừ khi bạn tự viết thân <code>build()</code> hoặc đặt kiểm tra trong compact constructor của <code>record</code>. Reviewer rất hay soi lỗi quên gắn <code>@Builder.Default</code> khiến giá trị mặc định âm thầm bị ghi đè thành <code>0</code> / <code>false</code> / <code>null</code>!</li>
  <li><strong>Tái dùng các client nặng của JDK dưới dạng bean DI:</strong> <code>HttpClient</code>, Jackson <code>ObjectMapper</code> và regex <code>Pattern</code> đều tốn công khởi tạo nhưng an toàn đa luồng sau khi dựng — hãy dựng một lần bằng Builder trong phương thức <code>@Bean</code> ở lớp <code>@Configuration</code> rồi tiêm vào nơi cần dùng.</li>
  <li><strong>Điểm đỏ khi review PR:</strong> gọi <code>new Integer(...)</code>, khoá <code>synchronized</code> trên wrapper/String/<code>List.of()</code>, gọi <code>HttpClient.newHttpClient()</code> bên trong hàm xử lý request, viết Singleton lười thiếu đồng bộ, hoặc tự viết <code>getInstance()</code> trong dự án Spring thay vì tiêm qua constructor.</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Fresher] Vì sao JDK 9 đánh dấu lỗi thời <code>new Integer(int)</code>, JDK 16 (JEP 390) nâng lên <code>forRemoval = true</code>, và vì sao JDK dùng static factory <code>List.of(...)</code> thay cho constructor công khai?</strong><br>
    <em>Câu trả lời mẫu:</em> Static factory có thể dùng lại đối tượng bất biến đã đệm (<code>IntegerCache</code> cho <code>-128..127</code>, <code>EMPTY_LIST</code> cho <code>List.of()</code>) và giấu các lớp cài đặt chuyên biệt theo cỡ dữ liệu (<code>List12</code> không cần mảng nền cho 1–2 phần tử, <code>ListN</code> cho 3+ phần tử, hay <code>RegularEnumSet</code> vs <code>JumboEnumSet</code>). Constructor công khai bắt buộc lúc nào cũng cấp mới đúng một lớp duy nhất; JDK 9 deprecate <code>new Integer(int)</code> và JDK 16 (JEP 390) nâng lên <code>forRemoval = true</code> để bỏ dần thói quen lệ thuộc định danh của wrapper.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> Nếu truyền một danh sách đã tạo bằng <code>List.of(...)</code> vào <code>List.copyOf(...)</code> thì JDK có sao chép lại không?<br>
    <em>Đáp án ngắn:</em> Không — <code>List.copyOf</code> kiểm tra <code>coll instanceof List12 || (coll instanceof ListN&lt;?&gt; c &amp;&amp; !c.allowNulls)</code> và trả về chính đối tượng <code>coll</code> đó trong <strong>O(1)</strong>.<br>
    <em>Lỗi trả lời hay gặp:</em> Nói "<code>List.of()</code> chỉ bọc <code>ArrayList</code> bằng <code>Collections.unmodifiableList</code>" — sai; nó trả về các lớp ẩn trong <code>ImmutableCollections</code> và cấm phần tử <code>null</code>.</li>

  <li><strong>[1–2 năm] Cả <code>StringBuilder</code> lẫn <code>HttpClient.newBuilder()</code> đều gọi là Builder. Hai cái khác nhau ở đâu, và chuyện gì xảy ra nếu tạo <code>HttpClient</code> mới cho từng request?</strong><br>
    <em>Câu trả lời mẫu:</em> <code>StringBuilder</code> là bộ tích luỹ ký tự có trạng thái đổi (không an toàn đa luồng), gọi <code>toString()</code> sẽ sao chép mảng <code>byte[]</code> ra một <code>String</code> bất biến. <code>HttpClient.newBuilder()</code> là Builder cấu hình trả về <code>HttpClientBuilderImpl</code> để gán các tuỳ chọn rồi <code>build()</code> ra đối tượng <code>HttpClient</code> bất biến, an toàn đa luồng (<code>HttpClientFacade</code>). Nếu tạo mới <code>HttpClient</code> trong mỗi request sẽ mất tái dùng kết nối TCP/TLS (keep-alive), mỗi client dựng thêm một luồng <code>SelectorManager</code>, pool kết nối và executor riêng — các tài nguyên đó nằm lại cho tới khi facade bị GC dọn hoặc bạn gọi <code>close()</code> (JDK 21); phải dựng một lần rồi dùng chung.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> Sau khi gọi <code>sb.toString()</code> mà gọi tiếp <code>sb.append("them")</code>, chuỗi <code>String</code> cũ có bị đổi không? Vì sao?<br>
    <em>Đáp án ngắn:</em> Không — <code>StringBuilder.toString()</code> gọi <code>new String(this)</code> tạo bản sao mảng <code>byte[]</code> mới, nên các thao tác sửa <code>StringBuilder</code> về sau không đụng tới bản chụp <code>String</code> đã trả ra.<br>
    <em>Lỗi trả lời hay gặp:</em> Nghĩ <code>HttpClient</code> không an toàn đa luồng nên phải tạo mới mỗi request (ngược hẳn với tài liệu Javadoc).</li>

  <li><strong>[1–2 năm] Giải thích vì sao <code>IntegerCache</code> là mẫu Flyweight, và điều gì hỏng khi ai đó viết <code>synchronized (Integer.valueOf(userId))</code> để khoá riêng từng người dùng?</strong><br>
    <em>Câu trả lời mẫu:</em> <code>IntegerCache</code> chia sẻ trạng thái nội tại bất biến (<code>private final int value</code>) cho mọi nơi gọi trong khoảng <code>-128..127</code> (hoặc tới <code>-XX:AutoBoxCacheMax</code>) để giảm cấp phát. Khoá trên <code>Integer.valueOf(userId)</code> là lỗi nặng vì hai chức năng không liên quan dùng cùng số nhỏ (vd <code>42</code>) sẽ khoá đúng một monitor toàn cục, gây chặn hoặc deadlock chéo — đó là lý do JDK 16 thêm cảnh báo JEP 390 cho lớp value-based. Trong khi đó với ID lớn hơn <code>127</code>, mỗi lần gọi tạo một đối tượng mới nên hai luồng của cùng user <code>500</code> lại <em>không hề</em> chặn được nhau!<br>
    <em>Câu hỏi đào sâu "vì sao":</em> Nâng <code>-XX:AutoBoxCacheMax=100000</code> có sửa được cách khoá theo user ID này không?<br>
    <em>Đáp án ngắn:</em> Không — các ID lớn hơn <code>100.000</code> vẫn cấp phát đối tượng mới (hai request cùng user không loại trừ được nhau), còn các ID <code>&lt;= 100.000</code> vẫn bị dùng chung toàn cục giữa các module khác nhau trong JVM (gây nghẽn/deadlock chéo).<br>
    <em>Lỗi trả lời hay gặp:</em> Chỉ thấy lỗi khi ID &gt; 127 mà quên rằng ngay trong khoảng -128..127 nó vẫn hỏng do dùng chung toàn cục giữa các module khác nhau.</li>

  <li><strong>[3–4 năm] So sánh đủ năm cách viết Singleton trong Java. Vì sao DCL bắt buộc có <code>volatile</code> (và nên thêm biến cục bộ), và Reflection, Deserialization cùng nhiều ClassLoader phá Singleton ra sao?</strong><br>
    <em>Câu trả lời mẫu:</em> Năm cách gồm Eager (như <code>Runtime</code>), hàm <code>synchronized</code>, DCL với <code>volatile</code>, Holder (khởi tạo lớp lồng lười theo JLS §12.4.1/12.4.2) và <code>enum</code> một phần tử. DCL cần <code>volatile</code> để cấm sắp xếp lại lệnh làm lộ đối tượng dựng dở dang (biến cục bộ giảm từ 2 lần đọc volatile xuống 1 lần trên đường nhanh). Singleton dạng lớp bị phá bởi reflection (<code>setAccessible(true)</code>) và deserialization (thiếu <code>readResolve()</code>); <code>enum</code> được thư viện reflection (<code>Constructor.newInstance</code>) và serialization (<code>ObjectInputStream</code>) của JDK bảo vệ trên các đường công khai. Tuy nhiên <em>mọi</em> Singleton — kể cả <code>enum</code> — chỉ duy nhất trên từng ClassLoader, không duy nhất toàn JVM khi có nhiều ClassLoader.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> Trường hợp nào bạn <em>không thể</em> dùng Singleton <code>enum</code>?<br>
    <em>Đáp án ngắn:</em> Khi lớp cần <code>extends</code> một lớp cha khác (mọi <code>enum</code> đều ngầm kế thừa <code>java.lang.Enum</code>), cần truyền tham số lúc chạy cho hàm tạo, hoặc cần khởi tạo lười có điều kiện.<br>
    <em>Lỗi trả lời hay gặp:</em> Khẳng định <code>enum</code> duy nhất trên cả JVM hoặc cả cụm microservice, hoặc quên rằng <code>enum</code> không kế thừa được lớp cha khác và không nhận tham số động lúc chạy.</li>

  <li><strong>[3–4 năm] Vì sao reviewer senior hay từ chối PR tự viết <code>getInstance()</code> trong dự án Spring Boot, và Spring singleton bean khác GoF Singleton chỗ nào?</strong><br>
    <em>Câu trả lời mẫu:</em> GoF Singleton ép một thực thể trên mỗi ClassLoader qua hàm tĩnh toàn cục, giấu phụ thuộc và khiến việc mock/unit test rất khó. Spring singleton bean có phạm vi <strong>một thực thể trên mỗi <code>ApplicationContext</code></strong> nhưng lớp vẫn là lớp Java bình thường dùng tiêm phụ thuộc qua constructor — nên unit test tự tạo bằng <code>new</code> kèm mock rất gọn, và Spring bọc proxy động (<code>@Transactional</code>, AOP) trơn tru.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> Điều gì xảy ra nếu bạn lưu trạng thái đổi theo request (như <code>currentUserId</code>) vào một trường của <code>@Service</code> singleton trong Spring?<br>
    <em>Đáp án ngắn:</em> Nhiều luồng HTTP dùng chung đúng một thực thể <code>@Service</code> nên phát sinh <strong>data race</strong>: request B ghi đè <code>currentUserId</code> của request A giữa chừng, làm sai nghiệp vụ hoặc lộ dữ liệu của người dùng này sang người dùng khác.<br>
    <em>Lỗi trả lời hay gặp:</em> Tưởng Spring tự chèn <code>enum</code> hay DCL vào bên trong mỗi lớp <code>@Service</code>.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy <code>java chay/jvc-11-1-pattern-khoi-tao/01-static-factory-jdk.java</code>, sau đó thêm một enum đúng 64 hằng cạnh enum 65 hằng để kiểm chứng tận mắt ranh giới nơi <code>EnumSet.noneOf</code> chuyển từ <code>RegularEnumSet</code> sang <code>JumboEnumSet</code>.</li>
  <li>Chạy <code>java chay/jvc-11-1-pattern-khoi-tao/02-builder-jdk-and-ctcache.java</code>, quan sát 4 luồng <code>HttpClient-N-SelectorManager</code> giảm về 0 sau <code>close()</code>, rồi mở rộng <code>CacheConfig.Builder</code> thêm tuỳ chọn <code>boolean enableMetrics</code> và kiểm tra cấm <code>allowedCommands.isEmpty()</code> ngay trong <code>build()</code>.</li>
  <li>Chạy <code>java chay/jvc-11-1-pattern-khoi-tao/03-flyweight-integer-cache.java</code> một lần mặc định và một lần kèm cờ <code>-XX:AutoBoxCacheMax=500</code>. Xác nhận chỉ <code>Integer.valueOf(300)</code> đổi sang <code>true</code> còn <code>Long</code>/<code>Short</code>/<code>Character</code> giữ nguyên, kiểm tra cảnh báo JEP 390 (2 cho <code>Integer</code>, 0 cho <code>List.of()</code> và <code>String</code>), và đối chiếu lượng KB heap ước lượng.</li>
  <li>Chạy <code>java chay/jvc-11-1-pattern-khoi-tao/04-five-singletons-concurrency.java</code> để đối chiếu kích hoạt khởi tạo lớp JLS §12.4.1 giữa <code>Eager</code>, <code>Enum</code> và <code>Holder</code>, rồi chạy thêm <code>javap -p -c java.lang.Runtime</code> để xác nhận thân hàm 2 lệnh của <code>getRuntime()</code>.</li>
  <li>Biên dịch và chạy <code>chay/jvc-11-1-pattern-khoi-tao/05-singleton-attacks-and-classloader.java</code> vào <code>chay/jvc-11-1-pattern-khoi-tao/build</code>, sau đó tạm xoá <code>readResolve()</code> khỏi <code>HardenedHolder</code> và kiểm chứng Đòn tấn công 2 lập tức lật từ <code>true</code> sang <code>false</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn thấy tận mắt <code>64 -&gt; RegularEnumSet</code> so với <code>65 -&gt; JumboEnumSet</code>, thấy 4 luồng <code>SelectorManager</code> giảm về 0 sau <code>HttpClient.close()</code>, thấy <code>Observed IntegerCache high = 500</code> trong khi <code>Long</code>/<code>Short</code> vẫn là <code>false</code>, thấy <code>NaiveLazy</code> vỡ dưới cổng xuất phát 8 luồng còn 5 Singleton chuẩn theo JLS không xuất hiện vi phạm (<code>1</code> thực thể), và tái hiện trọn vẹn cả 3 đòn tấn công Singleton (gồm reflection trước <code>getInstance()</code>) với output thật.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Static Factory Method (phương thức tạo tĩnh)</span><span class="v">Hàm <code>static</code> có tên rõ nghĩa trả về đối tượng (có thể đệm sẵn hoặc thuộc lớp con ẩn) thay cho hàm tạo công khai.</span></div>
  <div class="kv"><span class="k">Telescoping Constructor (hàm tạo nối đuôi)</span><span class="v">Phản mẫu nạp chồng hàng loạt hàm tạo tăng dần số tham số — được giải gọn bằng Builder.</span></div>
  <div class="kv"><span class="k">Builder Pattern (mẫu lắp ráp từng bước)</span><span class="v">Tách giai đoạn cấu hình/tích luỹ khỏi việc tạo ra sản phẩm bất biến cuối cùng đã được kiểm tra hợp lệ.</span></div>
  <div class="kv"><span class="k">Flyweight Pattern (mẫu dùng chung trọng lượng nhẹ)</span><span class="v">Dùng chung trạng thái nội tại bất biến qua kho đệm/factory trong khi giữ trạng thái ngoại tại riêng của từng nơi gọi ở bên ngoài.</span></div>
  <div class="kv"><span class="k">Value-Based Class (lớp dựa trên giá trị — JEP 390)</span><span class="v">Lớp bất biến không định danh gắn <code>@jdk.internal.ValueBased</code> (<code>Integer</code>, <code>Boolean</code>, <code>Optional</code>, lớp nội bộ <code>List12</code>/<code>ListN</code>); <code>javac</code> chỉ cảnh báo <code>synchronized</code> khi kiểu tĩnh là value-based (nên không bắt <code>List</code> và <code>String</code>).</span></div>
  <div class="kv"><span class="k">Double-Checked Locking (DCL — khoá kiểm hai lần)</span><span class="v">Kỹ thuật khởi tạo lười kiểm <code>null</code> trước và trong khối <code>synchronized</code>, bắt buộc dùng <code>volatile</code> để tránh lộ đối tượng dựng dở.</span></div>
  <div class="kv"><span class="k">Initialization-on-Demand Holder (lớp lồng tĩnh theo yêu cầu)</span><span class="v">Mẫu Bill Pugh giao việc khởi tạo lười không khoá đọc cho một lớp lồng tĩnh riêng theo quy tắc JLS §12.4.1 và §12.4.2.</span></div>
  <div class="kv"><span class="k"><code>readResolve()</code> (hàm móc giải tuần tự)</span><span class="v">Phương thức đặc biệt cho phép Singleton dạng lớp cài <code>Serializable</code> thay đối tượng vừa giải tuần tự bằng thực thể gốc duy nhất.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Static Factory Method</strong> (<code>List.of</code>, <code>EnumSet.noneOf</code>, <code>Integer.valueOf</code>) vượt trội constructor nhờ tên rõ nghĩa, dùng lại đối tượng đệm và giấu lớp cài đặt tối ưu theo cỡ dữ liệu (<code>List12</code>/<code>ListN</code>, <code>RegularEnumSet</code>/<code>JumboEnumSet</code>).</li>
  <li><strong>Builder trong JDK có hai sắc thái:</strong> bộ tích luỹ có trạng thái đổi như <code>StringBuilder</code> (sao chép mảng khi <code>toString()</code>) và bộ cấu hình như <code>HttpClient.newBuilder()</code> (kiểm tra rồi tạo client bất biến, an toàn đa luồng — nên dựng một lần và tái dùng thay vì dựng thêm luồng <code>SelectorManager</code> cho mỗi request).</li>
  <li><strong>Flyweight</strong> (<code>IntegerCache</code>, bộ đệm cố định của <code>Short</code>/<code>Long</code>/<code>Character</code>, <code>EvictionPolicy.of</code>) giảm mạnh bộ nhớ heap nhờ dùng chung trạng thái nội tại bất biến, nhưng cực kỳ nguy hiểm nếu bị sửa hoặc đem làm khoá <code>synchronized</code> — nhớ JEP 390 chỉ cảnh báo kiểu tĩnh value-based, không bắt <code>List.of()</code> hay <code>String</code>.</li>
  <li><strong>Năm cách viết Singleton:</strong> Eager (như <code>java.lang.Runtime</code>), hàm <code>synchronized</code> (tránh dùng — khoá mọi lần đọc), DCL với <code>volatile</code> + biến cục bộ (dùng cho trường instance hoặc cần tham số động), Holder (lười, đọc 0 chi phí khoá theo JLS §12.4.1/12.4.2; được <code>extends</code>), và <code>enum</code> một phần tử (lựa chọn mặc định tốt nhất cho Singleton tự viết).</li>
  <li><strong>An toàn đa luồng chưa đủ:</strong> Singleton dạng lớp vẫn bị phá bởi Reflection (chốt cờ boolean thậm chí bị đảo vai nếu reflection đánh trước; hãy đọc <code>Holder.INSTANCE</code>) và Deserialization (thiếu <code>readResolve()</code>), còn <code>enum</code> được thư viện reflection/serialization của JDK bảo vệ trên đường công khai — nhưng <em>mọi</em> Singleton vẫn chỉ duy nhất trên từng ClassLoader.</li>
  <li><strong>Trong backend Spring Boot:</strong> ưu tiên lớp bình thường tiêm phụ thuộc qua constructor để Spring quản lý vòng đời singleton bean thay vì tự viết <code>getInstance()</code>, giúp mã dễ mock và kiểm thử đơn vị.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.util.List (Unmodifiable Lists &amp; List.of)</span><span class="lc-sub">Tài liệu chính thức về List.of(), List.copyOf(), quy tắc cấm null và cam kết của danh sách bất biến.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Integer.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.lang.Integer</span><span class="lc-sub">Tài liệu chính thức của Integer.valueOf(int), khoảng đệm [-128..127] và lý do new Integer(int) bị đánh dấu gỡ bỏ.</span></span>
</a>
<a class="link-card" href="https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/lang/Integer.java" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn OpenJDK — java.lang.Integer (IntegerCache)</span><span class="lc-sub">Đọc trực tiếp mã nguồn Flyweight IntegerCache, cơ chế lưu trữ CDS và hàm valueOf() trong OpenJDK.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java Language Specification SE 21 — Chương 12 (Thực thi &amp; Khởi tạo lớp)</span><span class="lc-sub">Mục 12.4 quy định cơ chế khoá khởi tạo lớp của JVM giúp Eager, Holder và Enum Singleton an toàn đa luồng.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java Language Specification SE 21 — Chương 8 (Lớp &amp; Lớp Enum §8.9)</span><span class="lc-sub">Quy chuẩn chính thức về lớp enum trong Java, lý giải vì sao hằng enum không thể bị tạo mới bằng reflection hay nhân bản.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.2 — Structural and behavioural patterns in the JDK: decorator, adapter, proxy, iterator, strategy, template method, observer|||11.2 — Mẫu cấu trúc và hành vi trong JDK: decorator, adapter, proxy, iterator, strategy, template method, observer",
      slug: "jvc-11-2-pattern-cau-truc-hanh-vi",
      type: "LESSON",
      isFreePreview: true,
      description: "Đọc mã nguồn, bytecode và chạy thật tám mẫu thiết kế cấu trúc và hành vi ngay trong JDK 21: Decorator (I/O, Collections.unmodifiable), Adapter (Arrays.asList, InputStreamReader, RunnableAdapter), Dynamic Proxy, Iterator, Strategy (Comparator, RejectedExecutionHandler), Template Method (AbstractList, AQS), Observer (Flow API với backpressure) và Command (Runnable, Callable).",
      // tiêu đề Gemini đề xuất (chưa dùng): 11.2 — Structural & behavioural patterns in JDK (Decorator to Observer)|||11.2 — Mẫu cấu trúc và hành vi trong JDK (Decorator, Adapter, Proxy, Strategy, Observer)
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.2 · Structural &amp; Behavioural Patterns in the JDK</span>
<h2>Read Decorator, Adapter, Proxy, Iterator, Strategy, Template Method, Observer, and Command straight inside JDK 21</h2>
<p class="lead">In <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">Lesson 11.1</a> you opened the JDK to inspect how objects are created. In real backend work, however, most bugs and interview traps live in how objects are <em>wrapped</em> and how work is <em>coordinated</em>: a "read-only" list that mutates under your feet, an adapted array that explodes on <code>add()</code>, a proxy that swallows the real exception, an iterator that silently skips the last element, or an event bus that runs out of heap when one subscriber slows down. By the end of this lesson you will trace all eight structural and behavioural patterns directly inside JDK 21 source and bytecode, run six experiments proving their exact rules and edge cases, and explain their production trade-offs at a 3–4 year Java backend level.</p>

<div class="callout ok"><p>↪ Already covered on this site: <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs7-on">PRO192 CS.7 — SOLID &amp; design pattern exercises</a> introduced the basics of Strategy, Observer, Template Method, and composition over inheritance; <a href="/courses/spring-boot/learn?lessonSlug=sb-3-5-proxy-aop">Spring Boot 3.5 — Proxy and AOP</a> covered Spring CGLIB and <code>@Transactional</code>; and earlier lessons in this course (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-3-annotation-proxy">4.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">5.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-4-lock-aqs">8.4</a>) covered annotations, I/O buffering, and AQS queues individually. <strong>We do not repeat those introductory exercises here</strong> — this lesson synthesizes all eight structural and behavioural patterns from the JDK 21 source and bytecode perspective, compares Decorator vs Adapter vs Proxy side by side, uncovers subtle traps (live views, <code>UndeclaredThrowableException</code>, the second-to-last-element iterator quirk, backpressure), and wires them into our capstone server <strong>CTCache</strong>.</p></div>

<h3>1. The big picture: eight structural and behavioural patterns hiding inside the standard library</h3>
<p>Every Java developer already uses GoF structural and behavioural patterns hundreds of times a week — often without realizing the exact contract each wrapper or hook enforces. Grouping all eight patterns on one map makes it obvious why the JDK authors reached for each one:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Decorator (Structural) — <code>FilterInputStream</code>, <code>Collections.unmodifiableList</code></div><div class="lz-nsub">Keeps the <strong>same interface</strong> and stacks extra responsibilities (buffering, gzip, read-only guard, runtime type check) dynamically by wrapping an inner component.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Adapter (Structural) — <code>Arrays.asList</code>, <code>InputStreamReader</code>, <code>Executors.callable</code></div><div class="lz-nsub">Converts <strong>interface A into interface B</strong> (array to <code>List</code>, byte stream to <code>Reader</code>, <code>Runnable</code> to <code>Callable</code>) so incompatible types cooperate without rewriting either side.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Dynamic Proxy (Structural) — <code>java.lang.reflect.Proxy</code></div><div class="lz-nsub">Keeps the <strong>same interface</strong> via a runtime-generated class (e.g., <code>$Proxy0</code> or <code>jdk.proxyN.$Proxy0</code>) to intercept and control access, auditing, or cross-cutting logic before/after the target call.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Iterator (Behavioural) — <code>Iterator</code>, <code>Iterable</code>, <code>ListIterator</code></div><div class="lz-nsub">Traverses any collection sequentially without exposing whether the backing store is an array, linked list, hash table, or tree — powering Java's <code>for-each</code> loop.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Strategy (Behavioural) — <code>Comparator</code>, <code>RejectedExecutionHandler</code></div><div class="lz-nsub">Passes an interchangeable algorithm (sorting rule, thread-pool overflow policy) as a parameter — collapsing into a single lambda expression since Java 8.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Template Method (Behavioural) — <code>AbstractList</code>, <code>AbstractQueuedSynchronizer</code></div><div class="lz-nsub">Fixes the invariant algorithm skeleton in a superclass (often <code>final</code>) and lets subclasses override small <code>protected</code> or <code>abstract</code> hooks.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Observer &amp; Reactive Streams (Behavioural) — <code>java.util.concurrent.Flow</code></div><div class="lz-nsub">Decouples event publishers from subscribers while adding <strong>backpressure</strong> (JEP 266) so fast producers cannot overwhelm slow consumers and trigger OOM.</div></div></div>
<div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">Command (Behavioural) — <code>Runnable</code>, <code>Callable</code>, <code>FutureTask</code></div><div class="lz-nsub">Reifies an action as an object so an invoker (like <code>ThreadPoolExecutor</code>) can queue, schedule, audit, retry, or undo it without knowing what the action actually does.</div></div></div>
</div>

<p><strong>Coming from Node.js:</strong> you have met almost all of these ideas under different names. Chaining Node.js <code>stream.Transform</code> pipes (like <code>zlib.createGzip()</code>) or Express middleware is the Decorator mindset; JavaScript's <code>new Proxy(target, handler)</code> mirrors JDK Dynamic Proxy (except JS can proxy any object or function dynamically, whereas JDK <code>Proxy</code> requires interfaces and emits bytecode classes at runtime); <code>Symbol.iterator</code> and <code>for..of</code> match Java's <code>Iterable</code>/<code>Iterator</code>; passing a compare callback <code>(a, b) =&gt; a.hits - b.hits</code> to <code>Array.prototype.sort</code> is identical to Java's <code>Comparator</code> Strategy; and Node's <code>EventEmitter</code> resembles classic synchronous Observer (no backpressure, listener leaks if forgotten), whereas Node streams' <code>highWaterMark</code> / <code>pause()</code> / <code>resume()</code> solve the exact same backpressure problem as Java 9's <code>Flow</code> API.</p>

<h3>2. Decorator and Adapter: both wrap an object, yet their intents are opposites</h3>
<p><strong>Everyday analogy:</strong> a <strong>Decorator</strong> is like layering clothes — T-shirt, hoodie, raincoat. You are still the exact same person with the same interface ("can walk through the door"), just gaining warmth and waterproofing layer by layer. An <strong>Adapter</strong> is a travel plug converter from a 3-prong UK socket to a 2-prong EU outlet: it adds no new superpower, its entire job is translating interface A into interface B so two incompatible shapes plug together.</p>

<p><strong>Inside JDK 21 bytecode — <code>java.io.FilterInputStream</code>:</strong> classic <code>java.io</code> avoids a combinatorial explosion of subclasses (<code>GzipBufferedDataFileInputStream</code>!) by making <code>FilterInputStream</code> simultaneously <strong>IS-A</strong> <code>InputStream</code> (<code>extends InputStream</code>) and <strong>HAS-A</strong> <code>InputStream</code> (<code>protected volatile InputStream in</code>). Running <code>javap -p -c java.io.FilterInputStream</code> reveals the textbook Decorator skeleton: the constructor stores the wrapped stream in <code>in</code>, and every forwarding method (such as <code>read()</code>) simply loads <code>getfield in</code> and delegates via <code>invokevirtual</code>:</p>

<pre><code class="language-bash">javap -p -c java.io.FilterInputStream</code></pre>
<div class="out">Compiled from "FilterInputStream.java"
public class java.io.FilterInputStream extends java.io.InputStream {
  protected volatile java.io.InputStream in;

  protected java.io.FilterInputStream(java.io.InputStream);
    Code:
       0: aload_0
       1: invokespecial #1                  // Method java/io/InputStream."&lt;init&gt;":()V
       4: aload_0
       5: aload_1
       6: putfield      #7                  // Field in:Ljava/io/InputStream;
       9: return

  public int read() throws java.io.IOException;
    Code:
       0: aload_0
       1: getfield      #7                  // Field in:Ljava/io/InputStream;
       4: invokevirtual #13                 // Method java/io/InputStream.read:()I
       7: ireturn
…</div>

<p>Look at how cleanly Decorators and Adapters stack together in a real I/O pipeline (see also <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">Lesson 5.2</a> for syscall buffering measurements):</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k"><code>DataInputStream</code> (Decorator)</span><span class="lz-v">Extends <code>FilterInputStream</code>; decodes binary primitives (<code>readInt</code>, <code>readUTF</code>) on top of any byte stream.</span></div>
<div class="lz-layer"><span class="lz-k"><code>BufferedInputStream</code> (Decorator)</span><span class="lz-v">Extends <code>FilterInputStream</code>; reads chunks into an internal <code>byte[]</code> buffer to cut native syscalls.</span></div>
<div class="lz-layer"><span class="lz-k"><code>GZIPInputStream</code> (Decorator)</span><span class="lz-v">Extends <code>InflaterInputStream -&gt; FilterInputStream</code>; decompresses gzip frames on the fly.</span></div>
<div class="lz-layer"><span class="lz-k"><code>CountingInputStream</code> (Custom Decorator)</span><span class="lz-v">Extends <code>FilterInputStream</code>; intercepts <code>read()</code> to count raw vs uncompressed bytes without touching any other class.</span></div>
<div class="lz-layer"><span class="lz-k"><code>InputStreamReader</code> (Adapter — parallel branch)</span><span class="lz-v">Extends <code>Reader</code> while holding an internal <code>StreamDecoder</code> over an <code>InputStream</code>: translates <strong>byte</strong> stream into <strong>character</strong> stream using a <code>Charset</code>.</span></div>
</div>

<p><strong>Collections Decorators — and the live-view surprise:</strong> <code>java.util.Collections</code> provides three classic Decorator families that keep the exact <code>List</code> / <code>Set</code> / <code>Map</code> interface while layering behaviour: <code>unmodifiable*</code> (throws <code>UnsupportedOperationException</code> on mutators), <code>synchronized*</code> (wraps each method in a mutex lock — still requires external locking during iteration!), and <code>checked*</code> (enforces element runtime types on every <code>add</code> to catch generic heap pollution immediately instead of failing much later with a mysterious <code>ClassCastException</code>).</p>

<p><strong>What if</strong> you expose <code>Collections.unmodifiableList(backing)</code> from a service, and another method still mutates <code>backing</code>? Because <code>unmodifiableList</code> is a <strong>Decorator (live view)</strong> pointing straight at <code>backing</code> — NOT a copy — every mutation to <code>backing</code> immediately leaks through the "unmodifiable" view! By contrast, <code>List.copyOf(backing)</code> (JDK 10+, returning <code>ImmutableCollections$List12</code> or <code>ListN</code>) creates a truly isolated immutable snapshot.</p>

<p><strong>Three classic Adapters inside JDK 21:</strong></p>
<ol>
  <li><code>Arrays.asList(T... a)</code> adapts a plain Java array into a fixed-size <code>List&lt;T&gt;</code> (<code>java.util.Arrays$ArrayList</code>, a private static inner class completely unrelated to <code>java.util.ArrayList</code>). Because it wraps the original array directly, <code>list.set(i, v)</code> writes straight into <code>a[i]</code>, while <code>add()</code> / <code>remove()</code> throw <code>UnsupportedOperationException</code>!</li>
  <li><code>InputStreamReader(InputStream, Charset)</code> adapts a byte-oriented <code>InputStream</code> into a character-oriented <code>Reader</code> via <code>sun.nio.cs.StreamDecoder</code> — crucial when decoding multi-byte UTF-8 text where 24 bytes become 20 characters.</li>
  <li><code>Executors.callable(Runnable task, T result)</code> adapts a <code>Runnable</code> into a <code>Callable&lt;T&gt;</code>. Look directly at <code>ngu-canh/jdk-src/Executors.java</code> (lines 564–578):</li>
</ol>

<pre><code class="language-java"><span class="tok-comment">// ngu-canh/jdk-src/Executors.java (OpenJDK 21.0.9, lines 564–578)</span>
private static final class RunnableAdapter&lt;T&gt; implements Callable&lt;T&gt; {
    private final Runnable task;
    private final T result;
    RunnableAdapter(Runnable task, T result) {
        this.task = task;
        this.result = result;
    }
    public T call() {
        task.run();
        return result;
    }
    public String toString() {
        return super.toString() + "[Wrapped task = " + task + "]";
    }
}</code></pre>

<p><strong>Run it step by step (Demo 1):</strong> watch a custom <code>CountingInputStream</code> Decorator measure gzip compression live, see <code>unmodifiableList</code> mutate behind your back while <code>List.copyOf</code> stays frozen, watch <code>checkedList</code> stop heap pollution, and inspect all three JDK Adapters:</p>
<pre><code class="language-bash">java chay/jvc-11-2-pattern-cau-truc-hanh-vi/01-decorator-and-adapter-jdk.java</code></pre>
<div class="out">=== 1. I/O Decorator stack (ByteArray -&gt; GZIP -&gt; Buffered -&gt; Data) ===
  restored: user:42:session -&gt; active-token-aaaaa... (len=53)
  restored: user:99:session -&gt; active-token-aaaaa... (len=53)
  compressed bytes read   = 65
  uncompressed bytes read = 148

=== 2. Collections Decorator: unmodifiableList (live view) vs List.copyOf ===
  view class     = java.util.Collections$UnmodifiableRandomAccessList
  snapshot class = java.util.ImmutableCollections$List12
  after backing.add("DEL"):
    unmodifiableList view = [GET, SET, DEL]
    List.copyOf snapshot  = [GET, SET]
    view.add("PING") -&gt; UnsupportedOperationException
  checkedList blocked raw add(404) -&gt; Attempt to insert class java.lang.Integer element into collection with element type class java.lang.String

=== 3. Three JDK Adapters: Arrays.asList, InputStreamReader, RunnableAdapter ===
  Arrays.asList class = java.util.Arrays$ArrayList
  after adaptedList.set(1, "BETA"), arr[1] = BETA
  adaptedList.add("delta") -&gt; UnsupportedOperationException
  InputStreamReader: 24 UTF-8 bytes -&gt; 20 chars: "CTCache - Tiếng Việt"
  Executors.callable class = java.util.concurrent.Executors$RunnableAdapter
  [Runnable] flush snapshot executed
  adaptedCallable.call()   = FLUSH_OK</div>

<p>Notice the subtle detail in Demo 1: <code>Collections.unmodifiableList(backing)</code> inspected whether <code>backing</code> implements the marker interface <code>RandomAccess</code> and chose <code>UnmodifiableRandomAccessList</code> so algorithms like <code>Collections.binarySearch</code> stay <strong>O(log n)</strong> instead of degrading to <strong>O(n)</strong> sequential traversal!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming <code>Collections.unmodifiableList</code> is immutable, or passing <code>Arrays.asList</code> to code that calls <code>add()</code>.</strong> First, <code>unmodifiableList</code> is only a read-only Decorator view over a mutable list: if any thread still holds a reference to <code>backing</code> and modifies it, callers iterating over the "unmodifiable" view hit <code>ConcurrentModificationException</code>! Always use <code>List.copyOf(...)</code> when returning defensive snapshots across API boundaries. Second, <code>Arrays.asList(arr)</code> returns fixed-size <code>Arrays$ArrayList</code> — and if you pass a primitive array like <code>int[] nums = {1, 2, 3}</code>, autoboxing does <em>not</em> convert <code>int[]</code> to <code>Integer[]</code>; you silently get a 1-element <code>List&lt;int[]&gt;</code> instead of a 3-element <code>List&lt;Integer&gt;</code>!</p></div>

<h3>3. Dynamic Proxy: access control, exception unwrapping, and Decorator vs Adapter vs Proxy</h3>
<p><strong>Everyday analogy:</strong> a <strong>Proxy</strong> is the security desk outside a server room. Visitors talk to the same front-door interface, yet the guard can inspect badges and <strong>reject</strong> unauthorized visitors (Protection Proxy), log every visit (Logging Proxy), or only unlock the room on the first visitor (Lazy / Virtual Proxy). We already built a mini DI container and mini <code>@Transactional</code> using <code>java.lang.reflect.Proxy</code> in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-3-annotation-proxy">Lesson 4.3</a>; here we focus on how Proxy contrasts with Decorator and Adapter as a design pattern and expose three sharp runtime details interviews love to probe.</p>

<p><strong>Side-by-side comparison — Decorator vs Adapter vs Proxy (memorize this table for 1–4 year interviews):</strong></p>
<table>
  <thead>
    <tr><th>Dimension</th><th>Decorator</th><th>Adapter</th><th>Proxy</th></tr>
  </thead>
  <tbody>
    <tr><td>Primary intent</td><td>Add or compose extra responsibilities dynamically</td><td>Bridge two incompatible interfaces</td><td>Control access, lazy-init, audit, or weave cross-cutting concerns</td></tr>
    <tr><td>Interface exposed</td><td><strong>Same</strong> interface as wrapped object</td><td><strong>Different</strong> target interface</td><td><strong>Same</strong> interface as target object</td></tr>
    <tr><td>Who creates/wires the target?</td><td>Caller typically creates and passes the inner component (recursive stacking)</td><td>Caller passes the adaptee into the adapter constructor</td><td>Proxy or framework (Spring/DI) often owns, hides, or lazily instantiates the target</td></tr>
    <tr><td>JDK 21 examples</td><td><code>BufferedInputStream</code>, <code>GZIPInputStream</code>, <code>Collections.unmodifiableList</code>, <code>checkedList</code></td><td><code>Arrays.asList</code>, <code>InputStreamReader</code>, <code>Executors.RunnableAdapter</code></td><td><code>java.lang.reflect.Proxy</code>, RMI stubs, Spring AOP / JPA lazy proxies</td></tr>
  </tbody>
</table>

<p><strong>Three JDK 21 Dynamic Proxy subtleties you must handle right:</strong></p>
<ol>
  <li><strong>Forwarding <code>default</code> interface methods (JDK 16+):</strong> calling <code>method.invoke(target, args)</code> on a proxy without a target — or trying to invoke an interface's <code>default</code> method — used to require awkward <code>MethodHandles.Lookup</code> hacks. Since JDK 16, <code>InvocationHandler.invokeDefault(proxy, method, args)</code> dispatches cleanly to the interface's <code>default</code> method.</li>
  <li><strong>Unwrapping <code>InvocationTargetException</code>:</strong> when <code>method.invoke(target, args)</code> throws an exception from inside <code>target</code> (like <code>IllegalArgumentException</code>), reflection wraps it inside checked <code>InvocationTargetException</code>. If your handler forgets to catch it and rethrow <code>e.getTargetException()</code>, the JDK proxy sees an undeclared checked exception and wraps it AGAIN into <code>UndeclaredThrowableException</code> — breaking callers that catch <code>IllegalArgumentException</code>!</li>
  <li><strong>Self-invocation bypass:</strong> when <code>InMemoryCacheStore.putAllPairs()</code> calls <code>this.put(...)</code>, <code>this</code> is the raw target object, not <code>$Proxy0</code> — so the proxy never sees the inner <code>put()</code> calls.</li>
</ol>

<p><strong>Run it step by step (Demo 2):</strong> run a Protection + Audit proxy in front of CTCache's <code>CacheStore</code> and watch all three rules happen live:</p>
<pre><code class="language-bash">java chay/jvc-11-2-pattern-cau-truc-hanh-vi/02-dynamic-proxy-ctcache.java</code></pre>
<div class="out">=== 1. Proxy runtime metadata ===
  proxy class             = $Proxy0
  Proxy.isProxyClass      = true
  instanceof CacheStore   = true
  instanceof InMemory     = false
  proxy.toString()        = GuardedProxy(InMemoryCacheStore, role=VIEWER)
  default method describe = CacheStore[default-interface-method]

=== 2. Protection proxy + audit logging ===
  [proxy] role=VIEWER -&gt; put[k1, v1]
  [proxy] role=VIEWER -&gt; get[k1]
  get(k1) = v1
  [proxy] role=VIEWER -&gt; delete[k1]
  blocked: Role VIEWER is not allowed to call delete()

=== 3. Trap: InvocationTargetException unwrapping ===
  [proxy] role=VIEWER -&gt; put[   , bad]
  proper unwrap -&gt; IllegalArgumentException: Cache key must not be blank
  [proxy] role=ADMIN -&gt; put[   , bad]
  forgot unwrap -&gt; UndeclaredThrowableException (cause=InvocationTargetException -&gt; IllegalArgumentException)

=== 4. Trap: self-invocation inside putAllPairs() ===
  [proxy] role=VIEWER -&gt; putAllPairs[{k2=v2, k3=v3}]
  proxy intercepted calls for 2-entry putAllPairs = 1 (put() was bypassed via this!)
  real store now has k2=v2, k3=v3</div>

<p>Notice the class name <code>$Proxy0</code> in Demo 2's output: it appears in the unnamed package only because <code>CacheStore</code> is a non-public interface inside this demo file. When proxying <code>public</code> interfaces in exported packages on JDK 17/21, the JVM generates the class inside a dynamic module with a name like <code>jdk.proxy2.$Proxy0</code>. Because the actual name depends on whether the proxied interfaces are public and where they live, <strong>never</strong> compare class name strings — always check <code>Proxy.isProxyClass(obj.getClass())</code>.</p>

<div class="callout danger"><p><strong>Attacker angle &amp; real-world security history — how Proxies and Decorators fuel Deserialization gadget chains:</strong> in 2015, Chris Frohoff and Gabriel Lawrence demonstrated remote code execution via Java deserialization gadget chains in Apache Commons Collections (leading to JDK deserialization filters in <strong>JEP 290</strong> in JDK 9 — also backported to JDK 8u121 — and <strong>JEP 415</strong> in JDK 17; see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">Lesson 5.2</a>). Specifically, the classic Commons Collections chain crafted a serialized graph pairing a <strong>JDK Dynamic Proxy</strong> backed by <code>AnnotationInvocationHandler</code> (an <code>InvocationHandler</code> whose <code>readObject()</code> invokes methods on its wrapped map) with Apache Commons Collections' <code>LazyMap</code> (a <code>Map</code> <strong>Decorator</strong>) and <code>ChainedTransformer</code> / <code>InvokerTransformer</code> (a <strong>Command/Transformer</strong> chain) already sitting on the classpath! Lesson: never deserialize untrusted byte streams with <code>ObjectInputStream</code>, configure <code>ObjectInputFilter</code> if Java serialization is unavoidable, and never rely solely on a method-level Proxy guard when internal self-invocation can bypass it.</p></div>

<h3>4. Iterator and Strategy: decoupling traversal and swapping algorithms without touching callers</h3>
<p><strong>Everyday analogy:</strong> an <strong>Iterator</strong> is a TV remote's "Next channel" button — whether the TV stores channels in an array, a linked list, or a balanced tree, you press the same button until there are no channels left. A <strong>Strategy</strong> is choosing "Fastest route", "Avoid tolls", or "Walking" in Google Maps: the navigation screen stays identical while only the routing algorithm plugs in and swaps out.</p>

<p><strong>Inside JDK 21 bytecode — <code>for-each</code> is pure syntactic sugar for Iterator:</strong> compiling Demo 3 with <code>javac</code> and running <code>javap -c</code> proves that <code>for (String k : keys1)</code> compiles directly into <code>List.iterator()</code>, <code>Iterator.hasNext()</code>, and <code>Iterator.next()</code>:</p>
<pre><code class="language-bash">javap -c -p chay/jvc-11-2-pattern-cau-truc-hanh-vi/build/IteratorAndStrategyJdk.class</code></pre>
<div class="out">      27: aload_1
      28: invokeinterface #40,  1           // InterfaceMethod java/util/List.iterator:()Ljava/util/Iterator;
      33: astore_2
      34: aload_2
      35: invokeinterface #44,  1           // InterfaceMethod java/util/Iterator.hasNext:()Z
      40: ifeq          73
      43: aload_2
      44: invokeinterface #50,  1           // InterfaceMethod java/util/Iterator.next:()Ljava/lang/Object;
      49: checkcast     #54                 // class java/lang/String</div>

<p><strong>Inside JDK 21 source — <code>ngu-canh/jdk-src/ArrayList.java</code> (lines 1035–1073):</strong> now look closely at <code>ArrayList.Itr</code>. Can you spot the famous bug-hiding quirk in <code>hasNext()</code> before running Demo 3?</p>

<pre><code class="language-java"><span class="tok-comment">// ngu-canh/jdk-src/ArrayList.java (OpenJDK 21.0.9, lines 1035–1073)</span>
private class Itr implements Iterator&lt;E&gt; {
    int cursor;       <span class="tok-comment">// index of next element to return</span>
    int lastRet = -1; <span class="tok-comment">// index of last element returned; -1 if no such</span>
    int expectedModCount = modCount;

    public boolean hasNext() {
        return cursor != size; <span class="tok-comment">// &lt;-- DOES NOT call checkForComodification()!</span>
    }

    @SuppressWarnings("unchecked")
    public E next() {
        checkForComodification();
        int i = cursor;
        if (i &gt;= size)
            throw new NoSuchElementException();
        Object[] elementData = ArrayList.this.elementData;
        if (i &gt;= elementData.length)
            throw new ConcurrentModificationException();
        cursor = i + 1;
        return (E) elementData[lastRet = i];
    }

    public void remove() {
        if (lastRet &lt; 0)
            throw new IllegalStateException();
        checkForComodification();
        try {
            ArrayList.this.remove(lastRet);
            cursor = lastRet;
            lastRet = -1;
            expectedModCount = modCount; <span class="tok-comment">// syncs expectedModCount!</span>
        } catch (IndexOutOfBoundsException ex) {
            throw new ConcurrentModificationException();
        }
    }
}</code></pre>

<p><strong>What if</strong> you iterate over <code>["A", "B", "C"]</code> (size 3) with <code>for-each</code> and call <code>list.remove("B")</code> directly? Step through the fields above: when <code>next()</code> returns <code>"B"</code> (index 1), <code>cursor</code> advances to <code>2</code>. Then <code>list.remove("B")</code> shifts <code>"C"</code> to index 1, increments <code>modCount</code>, and shrinks <code>size</code> from <code>3</code> to <code>2</code>. On the next loop iteration, <code>hasNext()</code> checks <code>cursor != size</code> → <code>2 != 2</code> → <strong><code>false</code></strong>! The loop exits cleanly <strong>without throwing <code>ConcurrentModificationException</code></strong> and <strong>silently skips <code>"C"</code></strong>! Crucially, this silent-exit quirk is specific to <code>ArrayList.Itr</code>'s <code>cursor != size</code> check and happens only when a single <code>remove</code> right after the second-to-last element makes <code>cursor == size</code>. If you remove any other element — such as <code>"A"</code> from the very same <code>["A", "B", "C"]</code> list (<code>cursor = 1</code> while <code>size</code> drops to <code>2</code>, so <code>1 != 2</code> stays <code>true</code>) — the next iteration enters <code>next()</code> and immediately throws <code>ConcurrentModificationException</code>. That is why <code>ArrayList.remove()</code> inside <code>for-each</code> is doubly dangerous: it crashes on most positions yet silently corrupts business logic on the second-to-last one. Always remove via <code>it.remove()</code> or <code>list.removeIf(...)</code> (see also <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-1-arraylist-iterator">Lesson 3.1</a>). Meanwhile, concurrent collections choose different iterator contracts: <code>CopyOnWriteArrayList</code> iterates over an immutable array snapshot (zero CME, never sees later writes), while <code>ConcurrentHashMap</code> provides a <strong>weakly consistent</strong> iterator (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-4-concurrenthashmap">Lesson 3.4</a>).</p>

<p><strong>Strategy inside JDK 21 — <code>Comparator</code> and <code>RejectedExecutionHandler</code>:</strong> before Java 8, the Strategy pattern required creating a separate class file for every sorting rule. Because <code>Comparator&lt;T&gt;</code> is a <code>@FunctionalInterface</code> with rich static/default combinators (<code>comparingInt</code>, <code>reversed</code>, <code>thenComparing</code>, <code>nullsLast</code>), you can compose multi-key sorting strategies in two readable lines — without modifying the <code>CacheEntry</code> record at all. And Strategy is not just for sorting: <code>ThreadPoolExecutor</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-1-threadpoolexecutor">Lesson 9.1</a>) injects overflow handling via the <code>RejectedExecutionHandler</code> Strategy interface, letting you swap between <code>AbortPolicy</code>, <code>CallerRunsPolicy</code>, or a custom metrics-emitting lambda at runtime!</p>

<p><strong>Run it step by step (Demo 3):</strong> verify the second-to-last-element Iterator trap, contrast it with removing <code>"A"</code> on the same list, compare <code>CopyOnWriteArrayList</code> snapshots, compose <code>Comparator</code> strategies, and swap <code>ThreadPoolExecutor</code> rejection strategies live:</p>
<pre><code class="language-bash">java chay/jvc-11-2-pattern-cau-truc-hanh-vi/03-iterator-and-strategy-jdk.java</code></pre>
<div class="out">=== 1. Iterator fail-fast CME vs second-to-last element trap ===
  remove "B" from [A,B,C,D] -&gt; threw ConcurrentModificationException
  remove "B" from [A,B,C] -&gt; NO exception! visited=[A, B], remaining=[A, C]
  remove "A" from [A,B,C] -&gt; threw ConcurrentModificationException
  safe Iterator.remove()  -&gt; remaining=[A, C]
  CopyOnWriteArrayList snapshot iterator saw=[X, Y], live list=[X, Y, Z]

=== 2. Strategy pattern: composable Comparator ===
  Strategy hotFirst (hits desc, key asc):
    cart:5 hits=120 size=512 tag=checkout
    prod:9 hits=120 size=4096 tag=catalog
    sess:1 hits=40 size=256 tag=auth
    sess:2 hits=40 size=128 tag=null
  Strategy byTagNullsLast (tag nullsLast, size asc):
    sess:1 tag=auth size=256
    prod:9 tag=catalog size=4096
    cart:5 tag=checkout size=512
    sess:2 tag=null size=128

=== 3. Strategy in java.util.concurrent: RejectedExecutionHandler ===
  AbortPolicy     -&gt; threw RejectedExecutionException
  event: overflow-2 ran on main
  event: custom-strategy dropped task (queue=1)
  event: queued-task-ran</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — treating fail-fast <code>ConcurrentModificationException</code> as a safety net or a concurrency mechanism.</strong> As Demo 3 just proved, even on a <em>single</em> thread, mutating an <code>ArrayList</code> during <code>for-each</code> can completely skip the exception (and silently drop the last element from processing) whenever you remove the second-to-last item. The Javadoc explicitly warns that fail-fast behaviour is strictly <strong>best-effort for bug detection</strong>: never write application logic that catches <code>ConcurrentModificationException</code>, and never rely on it to guard shared lists across threads.</p></div>

<h3>5. Template Method inside the JDK: <code>AbstractList</code> and <code>AbstractQueuedSynchronizer</code> (AQS)</h3>
<p><strong>Everyday analogy:</strong> a franchise restaurant publishes a locked, step-by-step recipe card for cooking pho (simmer broth → blanch noodles → pour broth → garnish). Individual branches are forbidden to reorder the locked steps, and only fill in two designated blanks: "choose meat cut" and "choose bowl size". That is <strong>Template Method</strong>: the superclass owns the invariant skeleton (often marked <code>final</code>) and calls down into small <code>abstract</code> or <code>protected</code> hook methods overridden by subclasses.</p>

<p><strong>JDK Example 1 — <code>AbstractList&lt;E&gt;</code> (skeletal implementation):</strong> open <code>ngu-canh/jdk-src/AbstractList.java</code> (lines 112–198 &amp; 345–381). To build a complete read-only <code>List&lt;E&gt;</code>, you override literally <strong>two methods</strong> — <code>get(int)</code> and <code>size()</code>. <code>AbstractList</code> builds <code>iterator()</code>, <code>listIterator()</code>, <code>indexOf()</code>, <code>lastIndexOf()</code>, <code>subList()</code>, <code>equals()</code>, and <code>hashCode()</code> on top of those two hooks, while defaulting mutator hooks (<code>set</code>, <code>add</code>, <code>remove</code>) to throw <code>UnsupportedOperationException</code>:</p>

<pre><code class="language-java"><span class="tok-comment">// ngu-canh/jdk-src/AbstractList.java (OpenJDK 21.0.9, lines 122–198)</span>
public abstract E get(int index);

public E set(int index, E element) { throw new UnsupportedOperationException(); }
public void add(int index, E element) { throw new UnsupportedOperationException(); }
public E remove(int index) { throw new UnsupportedOperationException(); }

public int indexOf(Object o) {
    ListIterator&lt;E&gt; it = listIterator(); <span class="tok-comment">// uses AbstractList.Itr -&gt; calls subclass get(i) &amp; size()!</span>
    if (o == null) {
        while (it.hasNext())
            if (it.next() == null) return it.previousIndex();
    } else {
        while (it.hasNext())
            if (o.equals(it.next())) return it.previousIndex();
    }
    return -1;
}</code></pre>

<p><strong>JDK Example 2 — <code>AbstractQueuedSynchronizer</code> (AQS), the crown jewel of Template Method in Java:</strong> nearly the entire <code>java.util.concurrent.locks</code> and synchronizer suite — <code>ReentrantLock</code>, <code>ReentrantReadWriteLock</code>, <code>Semaphore</code>, and <code>CountDownLatch</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-4-lock-aqs">Lesson 8.4</a>) — shares one single FIFO wait-queue engine written by Doug Lea. Open <code>ngu-canh/jdk-src/AbstractQueuedSynchronizer.java</code> (lines 901–965, 1022–1115) and <code>ngu-canh/jdk-src/CountDownLatch.java</code> (lines 160–186):</p>

<pre><code class="language-java"><span class="tok-comment">// ngu-canh/jdk-src/AbstractQueuedSynchronizer.java (OpenJDK 21.0.9, lines 901–903, 1022–1025, 1092–1114)</span>
protected boolean tryAcquire(int arg) { throw new UnsupportedOperationException(); }
protected boolean tryRelease(int arg) { throw new UnsupportedOperationException(); }
protected int tryAcquireShared(int arg) { throw new UnsupportedOperationException(); }

public final void acquire(int arg) {              <span class="tok-comment">// FINAL template method!</span>
    if (!tryAcquire(arg))                         <span class="tok-comment">// subclass hook</span>
        acquire(null, arg, false, false, false, 0L); <span class="tok-comment">// enqueue + LockSupport.park</span>
}

public final boolean release(int arg) {           <span class="tok-comment">// FINAL template method!</span>
    if (tryRelease(arg)) {                        <span class="tok-comment">// subclass hook</span>
        signalNext(head);                         <span class="tok-comment">// LockSupport.unpark next waiter</span>
        return true;
    }
    return false;
}

public final void acquireShared(int arg) {        <span class="tok-comment">// FINAL shared template</span>
    if (tryAcquireShared(arg) &lt; 0)
        acquire(null, arg, true, false, false, 0L);
}

<span class="tok-comment">// ngu-canh/jdk-src/CountDownLatch.java (OpenJDK 21.0.9, lines 160–186)</span>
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
            if (compareAndSetState(c, nextc)) return nextc == 0;
        }
    }
}</code></pre>

<p>Notice a brilliant API design choice in AQS: why are <code>tryAcquire</code>, <code>tryRelease</code>, <code>tryAcquireShared</code>, and <code>tryReleaseShared</code> <strong>NOT</strong> declared <code>abstract</code>? Because a synchronizer like <code>CountDownLatch</code> only needs <em>shared</em> mode, while <code>ReentrantLock</code> only needs <em>exclusive</em> mode! Making them concrete <code>protected</code> methods that throw <code>UnsupportedOperationException</code> lets each subclass override only the mode it supports, while keeping the outer <code>acquire</code>/<code>release</code> methods <code>public final</code> so no subclass can break the queue's lock-free CAS invariants.</p>

<div class="callout ok"><p><strong>Quick AQS vocabulary refresher (see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-4-lock-aqs">Lesson 8.4</a> for the full deep dive):</strong></p>
<ul>
  <li><strong>CAS (Compare-And-Swap):</strong> an atomic CPU instruction (<code>compareAndSetState</code>) that updates <code>state</code> only if it still holds the expected value — avoiding OS mutexes on the uncontended fast path.</li>
  <li><strong>CLH-variant FIFO queue:</strong> a doubly linked wait queue (named after Craig, Landin, and Hagersten) where each waiting thread owns a <code>Node</code> and waits behind its predecessor in arrival order.</li>
  <li><strong><code>LockSupport.park()</code> / <code>unpark()</code>:</strong> low-level JVM primitives that suspend a blocked thread (zero CPU burn) and later wake that exact thread.</li>
  <li><strong><code>signalNext(head)</code>:</strong> AQS's internal helper that locates the next waiting node behind <code>head</code> and calls <code>LockSupport.unpark</code> on it.</li>
</ul></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Queue head</span><span class="lz-t"><code>head</code> (current owner)</span><span class="lz-d">Dummy/owner node at the front; when it calls <code>release(1)</code>, AQS signals the next node.</span></div>
<div class="lz-step"><span class="lz-k">Next waiter</span><span class="lz-t"><code>Node(Thread-1)</code></span><span class="lz-d">Parked via <code>LockSupport.park</code>; first in line to be woken by <code>signalNext(head)</code>.</span></div>
<div class="lz-step"><span class="lz-k">Queue tail</span><span class="lz-t"><code>Node(Thread-2)</code> = <code>tail</code></span><span class="lz-d">Appended atomically via CAS when <code>tryAcquire</code> returned <code>false</code>; waits behind <code>Thread-1</code>.</span></div>
</div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Caller enters</span><span class="lz-t"><code>public final acquire(1)</code></span><span class="lz-d">Template skeleton runs first; subclasses cannot override or reorder this entry point.</span></div>
<div class="lz-step"><span class="lz-k">2. Hook attempt</span><span class="lz-t"><code>tryAcquire(1)</code></span><span class="lz-d">Subclass inspects/updates volatile <code>state</code> via CAS. If <code>true</code>, returns immediately on fast path.</span></div>
<div class="lz-step"><span class="lz-k">3. Park in queue</span><span class="lz-t">Enqueue &amp; <code>LockSupport.park</code></span><span class="lz-d">If <code>false</code>, AQS appends a waiter node to the CLH-variant FIFO queue and parks the thread.</span></div>
<div class="lz-step"><span class="lz-k">4. Release &amp; wake</span><span class="lz-t"><code>final release(1) -&gt; tryRelease</code></span><span class="lz-d">Owner resets <code>state</code>; when <code>tryRelease</code> returns <code>true</code>, AQS calls <code>signalNext(head)</code> to unpark the next waiter.</span></div>
</div>

<p><strong>Run it step by step (Demo 4):</strong> override just 2 methods in <code>IntRangeList extends AbstractList&lt;Integer&gt;</code>, then build both a shared-mode <code>OneShotGate</code> and an exclusive-mode <code>SimpleMutex</code> on top of AQS and stress-test them across 4 threads:</p>
<pre><code class="language-bash">java chay/jvc-11-2-pattern-cau-truc-hanh-vi/04-template-method-abstractlist-aqs.java</code></pre>
<div class="out">=== 1. AbstractList Template Method (only get &amp; size overridden) ===
  range            = [10, 11, 12, 13, 14]
  indexOf(13)      = 3
  contains(14)     = true
  subList(1, 4)    = [11, 12, 13]
  equals List.of   = true
  hashCode match   = true
  range.add(15)    -&gt; UnsupportedOperationException (AbstractList default hook)

=== 2. AQS Template Method: OneShotGate (shared) + SimpleMutex (exclusive) ===
  all 4 workers parked at OneShotGate; opening gate now...
  expected counter = 100000, actual = 100000</div>

<p><strong>Template Method vs Strategy:</strong> Template Method uses <strong>inheritance</strong> (compile-time binding, great for framework skeletons with shared internal state like <code>AQS.state</code> or <code>AbstractList.modCount</code>); Strategy uses <strong>composition</strong> (runtime swappable, works with lambdas, never consumes your single superclass slot). In application code, default to Strategy; reach for Template Method only when building a reusable library base class — and notice how JDK synchronizers hide their AQS subclass inside a wrapper class (<code>CountDownLatch.Sync</code> is <code>private static final</code>; <code>ReentrantLock.Sync</code> is package-private <code>abstract static</code> subclassed into <code>NonfairSync</code> and <code>FairSync</code>) so callers never inherit AQS's raw methods!</p>

<h3>6. Modern Observer (<code>Flow</code> API — JEP 266) and Command (<code>Runnable</code> / <code>Callable</code>)</h3>
<p><strong>Everyday analogy (Observer &amp; Backpressure):</strong> classic synchronous <code>Observable</code> is a sushi chef who hands each plate directly to the diner and cannot cook the next dish until the diner finishes chewing (one slow listener stalls the producer thread). To avoid blocking the chef, teams often place an <strong>unbounded conveyor belt (unbounded queue)</strong> in between — now the fast chef flings plates onto the belt nonstop while a slow diner lets plates pile up until the belt collapses (heap OOM!). Java 9's <strong><code>Flow</code> API (JEP 266)</strong> solves both problems with an asynchronous bounded belt and a diner signal paddle: "Send me <strong>2 plates</strong>" (<code>subscription.request(2)</code>). Until the diner asks for more, the kitchen either pauses or politely drops excess non-critical alerts.</p>

<p><strong>Why JDK 9 deprecated <code>java.util.Observable</code> and <code>java.util.Observer</code>:</strong></p>
<ul>
  <li><code>Observable</code> was a concrete <em>class</em>, not an interface — forcing subclasses to burn Java's single inheritance.</li>
  <li>Its key method <code>setChanged()</code> was <code>protected</code>, blocking composition (you couldn't wrap an <code>Observable</code> field and trigger notifications from outside).</li>
  <li>It carried untyped <code>Object</code> payloads (no generics), notified listeners synchronously on the publisher's thread (one slow or throwing listener stalled everyone), and offered <strong>zero backpressure</strong>.</li>
</ul>

<p><strong>Java 9's <code>java.util.concurrent.Flow</code> API (JEP 266):</strong> brings the Reactive Streams protocol directly into <code>java.base</code> with four tiny nested interfaces — <code>Flow.Publisher&lt;T&gt;</code>, <code>Flow.Subscriber&lt;T&gt;</code>, <code>Flow.Subscription</code>, and <code>Flow.Processor&lt;T, R&gt;</code> — plus the ready-to-use <code>SubmissionPublisher&lt;T&gt;</code> implementation (backed by an executor and bounded per-subscriber ring buffers). What is <code>Flow.Processor&lt;T, R&gt;</code> for? Because it extends <em>both</em> <code>Subscriber&lt;T&gt;</code> and <code>Publisher&lt;R&gt;</code>, it acts as a middle pipeline stage: for example, in CTCache a <code>Processor&lt;String, AuditEvent&gt;</code> subscribes to raw <code>"EVICT:key-1"</code> strings, filters and parses them into typed <code>AuditEvent</code> records, and republishes them downstream while propagating backpressure end-to-end.</p>

<div class="callout warn"><p><strong>Watch out for <code>new SubmissionPublisher&lt;&gt;()</code> defaults (a favourite senior interview probe):</strong> the no-arg constructor uses <code>ForkJoinPool.commonPool()</code> for async delivery (when common-pool parallelism &gt; 1; otherwise a thread-per-task fallback) and sets each subscriber's buffer to <code>Flow.defaultBufferSize()</code> = <strong>256</strong>. Running blocking I/O inside <code>onNext()</code> on the shared common pool can starve parallel streams and <code>CompletableFuture</code> tasks across the JVM. Worse, <code>submit()</code> blocks the <strong>calling publisher thread</strong> whenever <em>even the single slowest subscriber</em> fills its 256-item buffer — so one hung consumer can freeze the entire producer! In production, always pass a dedicated <code>Executor</code> and an explicit buffer capacity (or use <code>offer()</code> with a drop policy).</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Subscribe</span><span class="lz-t"><code>pub.subscribe(sub)</code></span><span class="lz-d">Subscriber registers; Publisher creates a bounded buffer and hands back a <code>Subscription</code> token.</span></div>
<div class="lz-step"><span class="lz-k">2. Handshake</span><span class="lz-t"><code>sub.onSubscribe(s)</code></span><span class="lz-d">No items flow yet! Subscriber calls <code>s.request(n)</code> to declare how many items it can safely handle.</span></div>
<div class="lz-step"><span class="lz-k">3. Demand-driven push</span><span class="lz-t"><code>onNext(item)</code></span><span class="lz-d">Publisher delivers at most <code>n</code> items asynchronously on its executor. <code>submit()</code> blocks if buffer fills; <code>offer()</code> invokes a drop handler.</span></div>
<div class="lz-step"><span class="lz-k">4. Terminal signal</span><span class="lz-t"><code>onComplete()</code> / <code>onError(t)</code></span><span class="lz-d">Closing the publisher sends a single terminal event (or subscriber can call <code>s.cancel()</code> early).</span></div>
</div>

<p><strong>Run it step by step (Demo 5):</strong> observe both modes of <code>SubmissionPublisher</code> with a deliberately slow subscriber — <code>submit()</code> applies blocking backpressure (0 drops), while <code>offer()</code> drops excess telemetry cleanly instead of blowing up heap:</p>
<pre><code class="language-bash">java chay/jvc-11-2-pattern-cau-truc-hanh-vi/05-observer-flow-backpressure.java</code></pre>
<div class="out">=== 1. Flow API with submit(): backpressure slows publisher, 0 drops ===
  [audit-sub] processed #1 (EVICT:key-1) on flow-delivery
  [audit-sub] processed #2 (EVICT:key-2) on flow-delivery
  [audit-sub] processed #3 (EVICT:key-3) on flow-delivery
  [audit-sub] processed #10 (EVICT:key-10) on flow-delivery
  [audit-sub] completed: received=10, request(2) calls=6

=== 2. Flow API with offer(): bounded buffer drops excess instead of OOM ===
  [publisher] buffer full, dropped HIT:key-3 (offer returned -1)
  [publisher] buffer full, dropped HIT:key-5 (offer returned -1)
  [metrics-sub] processed #1 (HIT:key-1) on flow-delivery
  [metrics-sub] processed #2 (HIT:key-2) on flow-delivery
  [metrics-sub] processed #3 (HIT:key-4) on flow-delivery
  [metrics-sub] completed: received=3, request(1) calls=4
  summary: total offered=12, received=3, dropped=9</div>

<p><em>(Note: Case 2 depends on thread scheduling between the fast publisher and the 25 ms slow subscriber — on this machine [JDK 21.0.9, macOS arm64, 10 cores] this single run delivered 3 and dropped 9; your exact split will vary, but total <code>received + dropped == 12</code> always holds while memory stays strictly bounded to buffer size 2! Also note that <code>05-observer-flow-backpressure.java</code> intentionally prints only the first 2 dropped lines [<code>dropped.get() &lt;= 2</code>] to keep stdout compact; the <code>dropped</code> counter incremented inside the <code>onDrop</code> handler [<code>dropped=9</code>] is the real total.)</em></p>

<p><strong>Command inside the JDK — <code>Runnable</code>, <code>Callable&lt;V&gt;</code>, and <code>FutureTask</code>:</strong></p>
<p><strong>Everyday analogy:</strong> a <strong>Command</strong> is a paper kitchen ticket clipped to a rail. The waiter (caller) writes the order and clips it to a queue (<code>BlockingQueue</code>) without waiting for the steak to sear; any chef (worker thread in <code>ThreadPoolExecutor</code>) picks up the ticket and executes it later. Because the action is now a first-class <em>object</em> instead of an immediate method call, you can queue it, delay it in <code>ScheduledExecutorService</code>, log it, retry it, or push it onto an undo stack.</p>

<ul>
  <li><code>Runnable</code> (<code>void run()</code>): fire-and-forget Command, cannot return a value or throw checked exceptions.</li>
  <li><code>Callable&lt;V&gt;</code> (<code>V call() throws Exception</code>): result-bearing Command that propagates checked exceptions cleanly into <code>Future.get()</code> (wrapped in <code>ExecutionException</code>).</li>
  <li><code>FutureTask&lt;V&gt;</code>: implements <em>both</em> <code>Runnable</code> and <code>Future&lt;V&gt;</code> — and when constructed with a <code>Runnable</code>, calls <code>Executors.callable(runnable, result)</code> (the <code>RunnableAdapter</code> we inspected in Section 2!), seamlessly unifying Command + Adapter inside <code>ThreadPoolExecutor.submit(...)</code>.</li>
</ul>

<p><strong>Inside JDK 21 source — <code>java.util.concurrent.FutureTask</code>:</strong> look directly at how <code>FutureTask.run()</code> executes a <code>Callable</code> command and why any checked exception thrown by <code>call()</code> surfaces as an <code>ExecutionException</code> when another thread calls <code>future.get()</code>:</p>

<pre><code class="language-java"><span class="tok-comment">// java.base/java/util/concurrent/FutureTask.java (OpenJDK 21.0.9 src.zip, lines 116–123, 151–154, 299–326)</span>
public FutureTask(Runnable runnable, V result) {
    this.callable = Executors.callable(runnable, result); <span class="tok-comment">// RunnableAdapter!</span>
    this.state = NEW;
}

public void run() {
    if (state != NEW || !RUNNER.compareAndSet(this, null, Thread.currentThread()))
        return;
    try {
        Callable&lt;V&gt; c = callable;
        if (c != null &amp;&amp; state == NEW) {
            V result;
            boolean ran;
            try {
                result = c.call();       <span class="tok-comment">// runs the Command</span>
                ran = true;
            } catch (Throwable ex) {
                result = null;
                ran = false;
                setException(ex);        <span class="tok-comment">// stores outcome = ex, state = EXCEPTIONAL</span>
            }
            if (ran)
                set(result);             <span class="tok-comment">// stores outcome = result, state = NORMAL</span>
        }
    } finally { /* clears runner &amp; handles cancel interrupt */ }
}

private V report(int s) throws ExecutionException {
    Object x = outcome;
    if (s == NORMAL) return (V) x;
    if (s &gt;= CANCELLED) throw new CancellationException();
    throw new ExecutionException((Throwable) x); <span class="tok-comment">// checked exception delivered to get()!</span>
}</code></pre>

<p><strong>Run it step by step (Demo 6):</strong> dispatch both JDK Commands to an <code>ExecutorService</code>, then run a mini CTCache <code>CommandInvoker</code> using a Java 21 <code>sealed interface</code> with audit logging and two-step <code>undoLast()</code>:</p>
<pre><code class="language-bash">java chay/jvc-11-2-pattern-cau-truc-hanh-vi/06-command-runnable-callable.java</code></pre>
<div class="out">=== 1. JDK Command: Runnable &amp; Callable decoupled from ExecutorService ===
  [Runnable] ran on cmd-worker
  [Callable] ran on cmd-worker
  Future&lt;?&gt; from Runnable.get() = null
  Future&lt;Integer&gt; from Callable = 7
  FutureTask(Runnable, result)  = ADAPTED_DONE

=== 2. CTCache Command Invoker with audit trail &amp; undo ===
  exec: SET theme=light -&gt; OK | store={theme=light}
  exec: SET theme=dark -&gt; OK | store={theme=dark}
  exec: DEL theme -&gt; DELETED(1) | store={}
  undo: DEL theme | store={theme=dark}
  undo: SET theme=dark | store={theme=light}</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting listener unregistration or publishing unbounded events in Observer setups.</strong> Every time a short-lived object (such as a WebSocket session or UI view) registers a listener on a long-lived singleton publisher and forgets to unsubscribe/cancel on close, the publisher holds a strong reference forever — a classic memory leak (covered in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">Lesson 12.4</a>). Always pair <code>subscribe</code> with <code>Subscription.cancel()</code> in a <code>finally</code>/close hook, and always pick bounded buffers (<code>submit</code> or <code>offer</code> with drop policy) over unbounded queues when producers can outpace consumers.</p></div>

<h3>7. How it works at a company</h3>
<div class="callout warn"><p><strong>Real-world debugging scenario — sporadic <code>ConcurrentModificationException</code> during JSON serialization:</strong> a Spring Boot catalog service kept an in-memory <code>ArrayList&lt;Product&gt; cachedProducts</code> refreshed every 5 minutes by a <code>@Scheduled</code> job, and exposed <code>public List&lt;Product&gt; getAll() { return Collections.unmodifiableList(cachedProducts); }</code> thinking it was safe. Under normal traffic everything looked fine; under a flash sale, Tomcat threads iterating the list to serialize JSON collided with the scheduled job calling <code>cachedProducts.clear(); cachedProducts.addAll(fresh);</code>, spraying 500 errors with <code>ConcurrentModificationException</code>! The one-line fix: hold a <code>volatile List&lt;Product&gt; cachedProducts = List.of();</code> and swap the reference atomically with <code>cachedProducts = List.copyOf(fresh);</code> — zero locks for readers, zero shared mutation.</p></div>
<ul>
  <li><strong>Do not over-engineer GoF boilerplate in modern Java:</strong> before creating five classes for a Strategy or Command hierarchy, ask if a standard functional interface (<code>Comparator</code>, <code>Function</code>, <code>Predicate</code>, <code>Runnable</code>, <code>Callable</code>) plus lambdas solves it in three lines (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-1-lambda-ben-trong">Lesson 6.1</a>).</li>
  <li><strong>Prefer composition over Template Method in application services:</strong> Spring's <code>JdbcTemplate</code> and JDK's <code>AQS</code>/<code>AbstractList</code> justify Template Method because they are shared library skeletons. In business services, passing a Strategy/callback lambda (like <code>TransactionTemplate.execute(status -&gt; ...)</code>) avoids brittle inheritance hierarchies and makes unit testing trivial.</li>
  <li><strong>Hide the AQS subclass inside a domain wrapper:</strong> follow Doug Lea's convention — nest the AQS subclass inside your synchronizer class (<code>CountDownLatch.Sync</code> is <code>private static final</code>; <code>ReentrantLock.Sync</code> is package-private <code>abstract static</code> subclassed into <code>NonfairSync</code> and <code>FairSync</code>) rather than making your public class extend AQS directly, so callers cannot accidentally invoke <code>release()</code> or corrupt state.</li>
  <li><strong>PR review red flags:</strong> returning <code>Collections.unmodifiableList</code> over a mutable field without copying; passing <code>Arrays.asList</code> to a method that mutates size; mutating a list inside <code>for-each</code>; forgetting to unwrap <code>InvocationTargetException</code> inside a custom <code>InvocationHandler</code>; or adding synchronous listeners that perform network I/O on a hot request thread.</li>
</ul>
<div class="note-ct"><p><strong>Connection to CTCache (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-3-lab">Lab 11.3</a>):</strong> in the Chapter 11 milestone, you will combine these patterns cleanly without over-engineering — wrapping CTCache's storage engine with a Decorator (metrics/logging), dispatching TCP commands via Command objects, plugging eviction ordering via Strategy, and publishing eviction telemetry via <code>Flow</code>.</p></div>

<h3>8. Interviewers will ask</h3>
<ol>
  <li><strong>[Fresher] Distinguish Decorator, Adapter, and Proxy using real JDK classes — not textbook definitions alone.</strong><br>
    <em>Model answer:</em> All three wrap another object, but their intent and interface differ. <strong>Decorator</strong> keeps the <em>same</em> interface to layer behaviour dynamically (e.g., <code>BufferedInputStream</code> and <code>GZIPInputStream</code> extending <code>FilterInputStream</code>, or <code>Collections.unmodifiableList</code>). <strong>Adapter</strong> changes interface A into interface B so incompatible types work together (e.g., <code>InputStreamReader</code> turning <code>InputStream</code> into <code>Reader</code>, <code>Arrays.asList</code> turning an array into a fixed-size <code>List</code>, or <code>Executors.RunnableAdapter</code> turning <code>Runnable</code> into <code>Callable</code>). <strong>Proxy</strong> keeps the <em>same</em> interface to control access, audit, or weave cross-cutting logic (e.g., <code>java.lang.reflect.Proxy</code>).<br>
    <em>Follow-up "why":</em> How is <code>Collections.unmodifiableList(list)</code> different from <code>List.copyOf(list)</code>?<br>
    <em>Short answer:</em> <code>unmodifiableList</code> is a Decorator <strong>live view</strong> pointing to the original list — mutating the original list still mutates the view and can cause <code>ConcurrentModificationException</code>. <code>List.copyOf</code> returns a truly isolated immutable snapshot (and copies nothing if the input is already a null-free <code>ImmutableCollections</code> list).<br>
    <em>Common mistake:</em> Describing Decorator and Proxy identically as "just wrappers" without contrasting intent (stacking caller-chosen features vs controlling access/lifecycle) or claiming <code>unmodifiableList</code> copies elements.</li>

  <li><strong>[1–2 years] Why does <code>Arrays.asList(arr)</code> often fail with <code>UnsupportedOperationException</code> at runtime, and what happens if you call <code>set()</code> on it?</strong><br>
    <em>Model answer:</em> <code>Arrays.asList(arr)</code> is an Adapter returning the private fixed-size class <code>java.util.Arrays$ArrayList</code> (which extends <code>AbstractList</code> without overriding <code>add</code> or <code>remove</code>), NOT <code>java.util.ArrayList</code>. It wraps the original array directly without copying, so <code>set(i, v)</code> mutates <code>arr[i]</code> in place (and changes to <code>arr[i]</code> appear in the list), while structural operations like <code>add()</code> or <code>remove()</code> throw <code>UnsupportedOperationException</code>.<br>
    <em>Follow-up "why":</em> What happens if you call <code>Arrays.asList(new int[]{1, 2, 3})</code>?<br>
    <em>Short answer:</em> Because generics do not accept primitives, <code>T</code> is inferred as <code>int[]</code> — returning a <strong>1-element</strong> <code>List&lt;int[]&gt;</code> containing the array itself, not a 3-element <code>List&lt;Integer&gt;</code>!<br>
    <em>Common mistake:</em> Assuming <code>Arrays.asList</code> returns a normal resizable <code>java.util.ArrayList</code> or makes a defensive copy of the array.</li>

  <li><strong>[1–2 years / 3–4 years] Why can JDK Dynamic Proxy (<code>java.lang.reflect.Proxy</code>) only proxy interfaces, how does it differ from CGLIB/subclass proxies, and why does Spring hit self-invocation bypasses?</strong><br>
    <em>Model answer:</em> Every JDK Dynamic Proxy class generated at runtime already extends <code>java.lang.reflect.Proxy</code>. Because Java allows single class inheritance only, that generated class can only implement interfaces (<code>implements CacheStore</code>), never extend a concrete class — which is also why <code>proxy instanceof InMemoryCacheStore</code> is <code>false</code>. CGLIB/ByteBuddy proxies instead generate a runtime <em>subclass</em> of the target class, so they work without interfaces, but cannot proxy <code>final</code> classes or override <code>final</code>/<code>private</code> methods. In both models, the proxy intercepts calls from the <em>outside</em>: when a method inside the target calls <code>this.otherMethod()</code>, <code>this</code> is the raw target object rather than the proxy, so interceptors (our audit/protection guard in Demo 2 or Spring's <code>@Transactional</code>/<code>@Cacheable</code>) are completely bypassed.<br>
    <em>Follow-up "why":</em> In a JDK Dynamic Proxy <code>InvocationHandler</code>, what goes wrong if you forget to unwrap <code>InvocationTargetException</code> when calling <code>method.invoke(target, args)</code>?<br>
    <em>Short answer:</em> <code>InvocationTargetException</code> is a checked exception usually not declared in the interface's <code>throws</code> clause, so the proxy runtime wraps it inside <code>UndeclaredThrowableException</code> — hiding the target's real exception (such as <code>IllegalArgumentException</code>) from callers' <code>catch</code> blocks. Always catch <code>InvocationTargetException</code> and rethrow <code>e.getTargetException()</code>.<br>
    <em>Common mistake:</em> Claiming JDK Dynamic Proxy can proxy concrete classes directly, matching proxy classes by string name like <code>"$Proxy0"</code> instead of <code>Proxy.isProxyClass</code>, or assuming CGLIB avoids self-invocation bypasses.</li>

  <li><strong>[1–2 years] Why does removing an item from an <code>ArrayList</code> inside a <code>for-each</code> loop throw <code>ConcurrentModificationException</code> — and why does it sometimes NOT throw at all?</strong><br>
    <em>Model answer:</em> <code>for-each</code> compiles to <code>iterator()</code>, <code>hasNext()</code>, and <code>next()</code>. <code>ArrayList.Itr</code> captures <code>expectedModCount = modCount</code> and checks <code>modCount != expectedModCount</code> inside <code>next()</code>. Calling <code>list.remove(x)</code> directly increments <code>modCount</code> without updating <code>expectedModCount</code>, so the next <code>next()</code> throws CME. However, <code>hasNext()</code> only checks <code>cursor != size</code> without checking <code>modCount</code>! If you remove the <em>second-to-last</em> element (e.g. <code>"B"</code> from <code>["A", "B", "C"]</code>), <code>size</code> drops to <code>2</code> while <code>cursor</code> is already <code>2</code>, so <code>hasNext()</code> returns <code>false</code>, throwing no exception and silently skipping <code>"C"</code> (whereas removing <code>"A"</code> from the same list leaves <code>cursor = 1 != 2</code> and still throws CME). Use <code>Iterator.remove()</code> or <code>removeIf()</code>.<br>
    <em>Follow-up "why":</em> How do <code>CopyOnWriteArrayList</code> and <code>ConcurrentHashMap</code> iterators behave differently?<br>
    <em>Short answer:</em> <code>CopyOnWriteArrayList</code> iterates over an immutable array snapshot (never throws CME, never sees later writes, does not support <code>it.remove()</code>); <code>ConcurrentHashMap</code> uses a <strong>weakly consistent</strong> iterator that never throws CME and may or may not reflect concurrent writes.<br>
    <em>Common mistake:</em> Saying CME only happens in multi-threaded code, or claiming <code>for-each</code> removal is guaranteed to throw CME every time.</li>

  <li><strong>[3–4 years] How does <code>AbstractQueuedSynchronizer</code> (AQS) use Template Method, and why are <code>tryAcquire</code> and <code>tryAcquireShared</code> not declared <code>abstract</code>?</strong><br>
    <em>Model answer:</em> AQS locks down the complex concurrency plumbing — FIFO CLH-variant queue insertion, spinning, <code>LockSupport.park</code>/<code>unpark</code>, interruption, and timeouts — inside <code>public final</code> template methods (<code>acquire</code>, <code>release</code>, <code>acquireShared</code>, <code>releaseShared</code>). Subclasses like <code>ReentrantLock.Sync</code> or <code>CountDownLatch.Sync</code> only override small <code>protected</code> hooks (<code>tryAcquire</code> / <code>tryRelease</code> or the shared equivalents) to manage the single volatile <code>int state</code> via CAS. Those hooks are concrete methods throwing <code>UnsupportedOperationException</code> rather than <code>abstract</code> so an exclusive-only lock does not have to stub out shared methods (and vice versa).<br>
    <em>Follow-up "why":</em> When designing a shared internal library for your team, how do you choose between Template Method and Strategy?<br>
    <em>Short answer:</em> Choose <strong>Strategy</strong> (composition + functional interface) by default because callers can pass lambdas, swap policies at runtime, and avoid tight inheritance coupling. Choose <strong>Template Method</strong> when a fixed multi-step lifecycle owns shared protected state or invariants (like AQS <code>state</code> or <code>AbstractList.modCount</code>) that subclasses must not reorder — and hide the AQS subclass inside a non-public nested helper (<code>private static final CountDownLatch.Sync</code> or package-private <code>abstract static ReentrantLock.Sync</code>).<br>
    <em>Common mistake:</em> Saying subclasses override <code>acquire()</code> directly (impossible — it is <code>final</code>) or forgetting why the hooks throw <code>UnsupportedOperationException</code> instead of being <code>abstract</code>.</li>

  <li><strong>[3–4 years] Why was <code>java.util.Observable</code> deprecated in JDK 9, and how does <code>java.util.concurrent.Flow</code> (JEP 266) handle backpressure?</strong><br>
    <em>Model answer:</em> <code>Observable</code> was a concrete class (consuming single inheritance), had a <code>protected setChanged()</code> that prevented composition, lacked generics, dispatched synchronously on the caller thread, and had no backpressure. <code>java.util.concurrent.Flow</code> (JEP 266) defines the asynchronous Reactive Streams protocol (<code>Publisher</code>, <code>Subscriber</code>, <code>Subscription</code>, <code>Processor</code>): a subscriber explicitly pulls demand via <code>subscription.request(n)</code>, and <code>SubmissionPublisher</code> enforces bounded per-subscriber buffers — either slowing the producer with blocking <code>submit()</code> or dropping overflow via an <code>onDrop</code> handler when the buffer is full with <code>offer()</code> (the exact drop count depends on producer/consumer timing; only the invariant <code>received + dropped == offered</code> holds).<br>
    <em>Follow-up "why":</em> How does <code>submit()</code> differ from <code>offer()</code> when a subscriber's buffer fills (and why can <code>submit()</code> stall the calling thread), and what happens if a subscriber never calls <code>request(n)</code>?<br>
    <em>Short answer:</em> <code>submit()</code> blocks the calling publisher thread until space opens up in the <em>slowest</em> subscriber's bounded buffer (by default <code>Flow.defaultBufferSize() == 256</code> delivered on <code>ForkJoinPool.commonPool()</code>), so one hung subscriber can stall the publisher; <code>offer()</code> does not block indefinitely and invokes the <code>onDrop</code> handler when full, returning a negative drop count. If a subscriber forgets to call <code>subscription.request(n)</code> in <code>onSubscribe</code>, demand stays 0 and zero items are ever delivered.<br>
    <em>Common mistake:</em> Treating <code>Flow</code> as a full reactive framework like Reactor/RxJava (it is only the minimal interoperability SPI plus <code>SubmissionPublisher</code>), forgetting <code>subscription.request(n)</code> inside <code>onSubscribe</code>, or running blocking I/O in <code>onNext()</code> on the default <code>ForkJoinPool.commonPool()</code>.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>java chay/jvc-11-2-pattern-cau-truc-hanh-vi/01-decorator-and-adapter-jdk.java</code>, then add a second <code>Integer[]</code> vs <code>int[]</code> experiment with <code>Arrays.asList</code> to prove that <code>Arrays.asList(new int[]{1, 2, 3}).size()</code> prints <code>1</code> while <code>Arrays.asList(new Integer[]{1, 2, 3}).size()</code> prints <code>3</code>.</li>
  <li>Run <code>java chay/jvc-11-2-pattern-cau-truc-hanh-vi/02-dynamic-proxy-ctcache.java</code>, then extend <code>wrapWithGuardAndAudit</code> to measure execution latency in nanoseconds (<code>System.nanoTime()</code>) for every intercepted method and print it alongside the caller role.</li>
  <li>Run <code>java chay/jvc-11-2-pattern-cau-truc-hanh-vi/03-iterator-and-strategy-jdk.java</code>, then add a third <code>Comparator&lt;CacheEntry&gt;</code> strategy sorting by <code>sizeBytes</code> descending and <code>hits</code> ascending, and verify the new order without modifying <code>CacheEntry</code>.</li>
  <li>Run <code>java chay/jvc-11-2-pattern-cau-truc-hanh-vi/04-template-method-abstractlist-aqs.java</code>, then modify <code>SimpleMutex</code> into a <strong>reentrant</strong> lock: in <code>tryAcquire</code>, if <code>getExclusiveOwnerThread() == Thread.currentThread()</code>, increment <code>state</code> (<code>setState(getState() + arg)</code>) and return <code>true</code>; in <code>tryRelease</code>, keep the owner check, compute <code>int next = getState() - arg</code>, call <code>setExclusiveOwnerThread(null)</code> if <code>next == 0</code>, then <strong>always</strong> call <code>setState(next)</code> afterward (placing <code>setState</code> after <code>setExclusiveOwnerThread(null)</code> matters because <code>state</code> is <code>volatile</code> and writing it is the happens-before publication point), and return <code>next == 0</code>. Verify by calling <code>lock(); lock(); unlock(); unlock();</code> on thread A while thread B calls <code>lock()</code> — confirm thread A does not deadlock and thread B enters only after thread A's second <code>unlock()</code>!</li>
  <li>Run <code>java chay/jvc-11-2-pattern-cau-truc-hanh-vi/05-observer-flow-backpressure.java</code> and <code>06-command-runnable-callable.java</code>; in Demo 5, try removing <code>subscription.request(batchSize)</code> from <code>onSubscribe</code> to witness firsthand that zero items are pushed until demand is requested.</li>
</ol>
<p><strong>Done when:</strong> you reproduce <code>Arrays.asList(new int[]{1,2,3}).size() == 1</code>, see latency printed by your Dynamic Proxy, make <code>SimpleMutex</code> safely reentrant (thread A passes nested <code>lock()</code>/<code>unlock()</code> and thread B waits until <code>state == 0</code>), and confirm <code>received=0</code> in <code>Flow</code> when <code>request()</code> is omitted.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Decorator Pattern</span><span class="v">Wraps an object under the <em>same</em> interface to stack extra responsibilities dynamically (e.g., <code>BufferedInputStream</code>, <code>Collections.unmodifiableList</code>).</span></div>
  <div class="kv"><span class="k">Adapter Pattern</span><span class="v">Translates interface A into interface B so incompatible types work together (e.g., <code>InputStreamReader</code>, <code>Arrays.asList</code>, <code>Executors.RunnableAdapter</code>).</span></div>
  <div class="kv"><span class="k">Dynamic Proxy</span><span class="v">Runtime-generated class (e.g., <code>$Proxy0</code> or <code>jdk.proxyN.$Proxy0</code>) implementing target interfaces and routing every method call through an <code>InvocationHandler</code>.</span></div>
  <div class="kv"><span class="k">Fail-Fast Iterator</span><span class="v">Iterator tracking <code>modCount != expectedModCount</code> to detect structural changes on a best-effort basis (not a thread-safety mechanism).</span></div>
  <div class="kv"><span class="k">Strategy Pattern</span><span class="v">Encapsulates interchangeable algorithms behind a shared interface (often a <code>@FunctionalInterface</code> like <code>Comparator</code> or <code>RejectedExecutionHandler</code>).</span></div>
  <div class="kv"><span class="k">Template Method Pattern</span><span class="v">Fixes the invariant algorithm skeleton in a superclass (e.g., <code>AQS.acquire</code>, <code>AbstractList</code>) and delegates variable steps to subclass hooks.</span></div>
  <div class="kv"><span class="k">Backpressure (Flow API)</span><span class="v">Demand signaling (<code>Subscription.request(n)</code>) allowing a slow subscriber to regulate how many items a fast publisher may emit without OOM.</span></div>
  <div class="kv"><span class="k">Command Pattern</span><span class="v">Encapsulates an action as a first-class object (<code>Runnable</code>, <code>Callable</code>, or custom command records) to enable queuing, scheduling, auditing, and undo.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Decorator vs Adapter vs Proxy:</strong> Decorator keeps the same interface to layer features (<code>FilterInputStream</code>, <code>Collections.unmodifiableList</code>); Adapter converts interface A to B (<code>Arrays.asList</code>, <code>InputStreamReader</code>, <code>Executors.RunnableAdapter</code>); Proxy keeps the same interface to control access, audit, or intercept calls (<code>java.lang.reflect.Proxy</code>).</li>
  <li><strong>Watch the wrapper traps:</strong> <code>Collections.unmodifiableList</code> is a live view (prefer <code>List.copyOf</code> for snapshots); <code>Arrays.asList</code> is fixed-size and shares the backing array; Dynamic Proxy handlers must unwrap <code>InvocationTargetException</code> and cannot intercept internal <code>this.method()</code> self-invocation.</li>
  <li><strong>Iterator &amp; Strategy:</strong> <code>for-each</code> compiles directly to <code>Iterator</code> calls, and <code>ArrayList.Itr.hasNext()</code> only checks <code>cursor != size</code> — so removing the second-to-last element skips CME and drops the last element silently. Use lambdas for <code>Comparator</code> and <code>RejectedExecutionHandler</code> strategies.</li>
  <li><strong>Template Method in JDK:</strong> <code>AbstractList</code> gives you a full read-only list from just <code>get()</code> and <code>size()</code>, while <code>AbstractQueuedSynchronizer</code> locks down wait-queue mechanics in <code>final</code> methods and exposes <code>protected</code> hooks (<code>tryAcquire*</code>/<code>tryRelease*</code>) throwing <code>UnsupportedOperationException</code> by default.</li>
  <li><strong>Observer with Backpressure (JEP 266):</strong> <code>java.util.Observable</code> was deprecated in JDK 9; <code>java.util.concurrent.Flow</code> + <code>SubmissionPublisher</code> add asynchronous demand-driven <code>request(n)</code> with bounded buffers (<code>submit</code> blocks; <code>offer</code> drops items when the buffer is full — the exact drop count depends on timing, while <code>received + dropped == offered</code> always holds).</li>
  <li><strong>Command in JDK:</strong> <code>Runnable</code> and <code>Callable&lt;V&gt;</code> decouple task definition from execution in <code>ExecutorService</code>, bridged internally by <code>FutureTask</code> and <code>Executors.RunnableAdapter</code>.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/package-summary.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.io (FilterInputStream &amp; InputStreamReader)</span><span class="lc-sub">Official reference for Java's classic I/O Decorator hierarchy and byte-to-character stream Adapters.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/Proxy.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.lang.reflect.Proxy &amp; InvocationHandler</span><span class="lc-sub">Official rules for dynamic proxy class generation, UndeclaredThrowableException, and InvocationHandler.invokeDefault.</span></span>
</a>
<a class="link-card" href="https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/ArrayList.java" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">OpenJDK Source — java.util.ArrayList (Itr &amp; modCount)</span><span class="lc-sub">Read ArrayList.Itr.hasNext(), next(), remove(), and checkForComodification() straight from OpenJDK.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/AbstractQueuedSynchronizer.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — AbstractQueuedSynchronizer (AQS)</span><span class="lc-sub">Doug Lea's official specification of the Template Method hooks (tryAcquire, tryRelease, tryAcquireShared) and custom synchronizer examples.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/266" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">JEP 266 — More Concurrency Updates (Flow API)</span><span class="lc-sub">Official JEP introducing java.util.concurrent.Flow and SubmissionPublisher for reactive Observer streams with backpressure in JDK 9.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/Executors.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.util.concurrent.Executors</span><span class="lc-sub">Official documentation for Executors.callable(Runnable, T) adapting Runnable Commands into Callable Commands.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.2 · Mẫu cấu trúc và hành vi trong JDK</span>
<h2>Đọc Decorator, Adapter, Proxy, Iterator, Strategy, Template Method, Observer và Command ngay trong mã nguồn JDK 21</h2>
<p class="lead">Ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">Bài 11.1</a> bạn đã mở mã nguồn JDK để xem các mẫu khởi tạo đối tượng. Trong công việc backend hằng ngày, phần lớn lỗi khó lường và câu bẫy phỏng vấn lại nằm ở cách đối tượng được <em>bọc</em> (mẫu cấu trúc — structural) và cách hành vi được <em>phối hợp</em> (mẫu hành vi — behavioural): một danh sách "không sửa được" bỗng tự đổi dữ liệu, một mảng bọc sang <code>List</code> nổ lỗi khi gọi <code>add()</code>, một proxy làm biến mất ngoại lệ gốc, một vòng lặp <code>for-each</code> bỏ sót phần tử cuối mà không báo lỗi, hay một luồng sự kiện làm tràn heap khi bên nhận xử lý chậm. Học xong bài này bạn sẽ đọc thẳng cả tám mẫu ngay trong mã nguồn và bytecode JDK 21, chạy sáu thí nghiệm tự kiểm chứng mọi bẫy ngầm và tự tin phân tích đánh đổi ở mức phỏng vấn Java backend 3–4 năm.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs7-on">PRO192 CS.7 — Bài tập SOLID và mẫu thiết kế</a> (nhập môn Strategy, Observer, Template Method và ưu tiên kết hợp hơn kế thừa), <a href="/courses/spring-boot/learn?lessonSlug=sb-3-5-proxy-aop">Spring Boot 3.5 — Proxy và AOP</a> (proxy CGLIB và <code>@Transactional</code> của Spring), và các bài trước trong chính khoá này (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-3-annotation-proxy">4.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">5.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-4-lock-aqs">8.4</a>). <strong>Bài này KHÔNG giảng lại các bài tập nhập môn đó</strong> — ta đi thẳng vào mã nguồn và bytecode JDK 21 của đủ tám mẫu cấu trúc và hành vi, đặt Decorator · Adapter · Proxy lên bàn cân so sánh, phơi bày các bẫy thực chiến (live view, <code>UndeclaredThrowableException</code>, bẫy xoá phần tử áp chót của Iterator, backpressure của Flow API) và nối thẳng vào dự án xuyên suốt <strong>CTCache</strong>.</p></div>

<h3>1. Bức tranh tổng thể: tám mẫu cấu trúc và hành vi nằm ngay trong thư viện chuẩn</h3>
<p>Lập trình viên Java nào cũng dùng các mẫu cấu trúc (<em>structural patterns</em> — cách ghép và bọc đối tượng) và mẫu hành vi (<em>behavioural patterns</em> — cách phân chia trách nhiệm và thuật toán giữa các đối tượng) hằng ngày, nhưng ít người dừng lại đọc xem mã nguồn JDK đã cài chúng ra sao và kèm theo điều kiện ngầm gì. Gom cả tám mẫu vào một bản đồ giúp bạn thấy rõ lý do tồn tại của từng mẫu:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Decorator (Mẫu trang trí — Cấu trúc) — <code>FilterInputStream</code>, <code>Collections.unmodifiableList</code></div><div class="lz-nsub">Giữ nguyên <strong>cùng interface</strong> và chồng thêm trách nhiệm lúc chạy (đệm dữ liệu, nén gzip, chặn ghi, kiểm tra kiểu lúc chạy) bằng cách bọc một đối tượng bên trong.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Adapter (Mẫu bộ chuyển đổi — Cấu trúc) — <code>Arrays.asList</code>, <code>InputStreamReader</code>, <code>Executors.callable</code></div><div class="lz-nsub">Chuyển <strong>interface A sang interface B</strong> (mảng sang <code>List</code>, luồng byte sang <code>Reader</code>, <code>Runnable</code> sang <code>Callable</code>) để hai kiểu không khớp làm việc với nhau mà không sửa mã gốc.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Dynamic Proxy (Proxy động — Cấu trúc) — <code>java.lang.reflect.Proxy</code></div><div class="lz-nsub">Giữ nguyên <strong>cùng interface</strong> qua một lớp sinh lúc chạy (vd <code>$Proxy0</code> hoặc <code>jdk.proxyN.$Proxy0</code>) nhằm chặn lời gọi để kiểm quyền, ghi nhật ký kiểm toán hoặc lồng logic cắt ngang.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Iterator (Bộ duyệt — Hành vi) — <code>Iterator</code>, <code>Iterable</code>, <code>ListIterator</code></div><div class="lz-nsub">Duyệt tuần tự mọi collection mà không lộ cấu trúc lưu trữ bên dưới (mảng, danh sách liên kết, bảng băm hay cây) — chính là thứ đứng sau vòng <code>for-each</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Strategy (Chiến lược — Hành vi) — <code>Comparator</code>, <code>RejectedExecutionHandler</code></div><div class="lz-nsub">Truyền thuật toán có thể thay đổi lúc chạy (luật sắp xếp, chính sách từ chối khi thread pool đầy) như một tham số — từ Java 8 rút gọn thành một biểu thức lambda.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Template Method (Phương thức khuôn mẫu — Hành vi) — <code>AbstractList</code>, <code>AbstractQueuedSynchronizer</code></div><div class="lz-nsub">Khoá cứng bộ khung thuật toán ở lớp cha (thường là <code>final</code>) và chỉ mở các hàm móc (hook) nhỏ <code>protected</code> hoặc <code>abstract</code> cho lớp con điền vào.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Observer &amp; Reactive Streams (Quan sát có điều tiết — Hành vi) — <code>java.util.concurrent.Flow</code></div><div class="lz-nsub">Tách rời bên phát sự kiện và bên nhận, đồng thời bổ sung <strong>backpressure (áp suất ngược)</strong> từ JEP 266 để bên phát nhanh không làm tràn bộ nhớ bên nhận chậm.</div></div></div>
<div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">Command (Mẫu mệnh lệnh — Hành vi) — <code>Runnable</code>, <code>Callable</code>, <code>FutureTask</code></div><div class="lz-nsub">Đóng gói một hành động thành đối tượng để bên điều phối (như <code>ThreadPoolExecutor</code>) có thể xếp hàng, hẹn giờ, ghi nhật ký, thử lại hoặc hoàn tác (undo).</div></div></div>
</div>

<p><strong>So sánh với Node.js (dành cho bạn đi từ Express / Next.js):</strong> bạn thực ra đã gặp gần hết các ý tưởng này dưới tên gọi khác. Nối ống <code>stream.Transform</code> trong Node.js (như <code>zlib.createGzip()</code>) hay chồng middleware Express chính là tư duy Decorator; <code>new Proxy(target, handler)</code> của JavaScript tương đồng JDK Dynamic Proxy (khác chỗ JS bọc được mọi object/hàm động, còn JDK <code>Proxy</code> đòi hỏi interface và sinh bytecode lớp thật lúc chạy); <code>Symbol.iterator</code> cùng <code>for..of</code> tương ứng <code>Iterable</code>/<code>Iterator</code>; truyền hàm so sánh <code>(a, b) =&gt; a.hits - b.hits</code> vào <code>Array.prototype.sort</code> giống hệt Strategy <code>Comparator</code>; còn <code>EventEmitter</code> của Node giống Observer đồng bộ cổ điển (không có backpressure, dễ rò rỉ listener nếu quên gỡ), trong khi <code>highWaterMark</code> và <code>pause()</code>/<code>resume()</code> của Node stream giải đúng bài toán backpressure như <code>Flow</code> API của Java 9.</p>

<h3>2. Decorator và Adapter: cùng là "bọc" đối tượng nhưng ý định hoàn toàn khác</h3>
<p><strong>Liên tưởng đời thường:</strong> <strong>Decorator (mẫu trang trí)</strong> giống việc mặc thêm nhiều lớp áo — áo thun, áo khoác, áo mưa. Bạn vẫn là đúng con người đó với cùng "giao diện" (đi qua cửa bình thường), chỉ cộng thêm khả năng giữ ấm và chống nước theo từng lớp. Còn <strong>Adapter (mẫu bộ chuyển đổi)</strong> giống cục đổi phích cắm 3 chấu kiểu Anh sang ổ cắm 2 chấu kiểu Việt Nam: nó không thêm tính năng mới, nhiệm vụ duy nhất là chuyển đổi giao diện A sang giao diện B để hai đầu không khớp cắm được vào nhau.</p>

<p><strong>Bên trong bytecode JDK 21 — <code>java.io.FilterInputStream</code>:</strong> gói <code>java.io</code> tránh thảm hoạ bùng nổ lớp con (kiểu <code>GzipBufferedDataFileInputStream</code>!) bằng cách cho <code>FilterInputStream</code> vừa <strong>LÀ-MỘT (IS-A)</strong> <code>InputStream</code> (<code>extends InputStream</code>) vừa <strong>CHỨA-MỘT (HAS-A)</strong> <code>InputStream</code> (<code>protected volatile InputStream in</code>). Chạy <code>javap -p -c java.io.FilterInputStream</code> bạn thấy nguyên bộ khung Decorator kinh điển: hàm tạo lưu luồng bị bọc vào trường <code>in</code>, còn mỗi phương thức chuyển tiếp (như <code>read()</code>) chỉ làm đúng việc đọc <code>getfield in</code> rồi uỷ quyền qua <code>invokevirtual</code>:</p>

<pre><code class="language-bash">javap -p -c java.io.FilterInputStream</code></pre>
<div class="out">Compiled from "FilterInputStream.java"
public class java.io.FilterInputStream extends java.io.InputStream {
  protected volatile java.io.InputStream in;

  protected java.io.FilterInputStream(java.io.InputStream);
    Code:
       0: aload_0
       1: invokespecial #1                  // Method java/io/InputStream."&lt;init&gt;":()V
       4: aload_0
       5: aload_1
       6: putfield      #7                  // Field in:Ljava/io/InputStream;
       9: return

  public int read() throws java.io.IOException;
    Code:
       0: aload_0
       1: getfield      #7                  // Field in:Ljava/io/InputStream;
       4: invokevirtual #13                 // Method java/io/InputStream.read:()I
       7: ireturn
…</div>

<p>Nhìn cách các tầng Decorator và nhánh Adapter chồng lên nhau trong một ống dẫn I/O thật (xem thêm <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">Bài 5.2</a> cho phần đo chênh lệch syscall khi có đệm):</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k"><code>DataInputStream</code> (Decorator)</span><span class="lz-v">Kế thừa <code>FilterInputStream</code>; giải mã kiểu nguyên thuỷ (<code>readInt</code>, <code>readUTF</code>) trên mọi luồng byte.</span></div>
<div class="lz-layer"><span class="lz-k"><code>BufferedInputStream</code> (Decorator)</span><span class="lz-v">Kế thừa <code>FilterInputStream</code>; đọc gom vào mảng đệm <code>byte[]</code> bên trong để giảm số lần gọi syscall xuống hệ điều hành.</span></div>
<div class="lz-layer"><span class="lz-k"><code>GZIPInputStream</code> (Decorator)</span><span class="lz-v">Kế thừa <code>InflaterInputStream -&gt; FilterInputStream</code>; giải nén dữ liệu gzip ngay trên đường đọc.</span></div>
<div class="lz-layer"><span class="lz-k"><code>CountingInputStream</code> (Decorator tự viết)</span><span class="lz-v">Kế thừa <code>FilterInputStream</code>; chặn hàm <code>read()</code> để đếm chính xác số byte nén so với số byte giải nén mà không sửa bất kỳ lớp JDK nào.</span></div>
<div class="lz-layer"><span class="lz-k"><code>InputStreamReader</code> (Adapter — nhánh song song)</span><span class="lz-v">Kế thừa <code>Reader</code> và giữ bộ giải mã <code>StreamDecoder</code> bọc <code>InputStream</code>: chuyển <strong>luồng byte</strong> sang <strong>luồng ký tự (char)</strong> theo một <code>Charset</code>.</span></div>
</div>

<p><strong>Decorator trong <code>java.util.Collections</code> — và cú sốc "live view":</strong> lớp tiện ích <code>Collections</code> cung cấp ba họ Decorator nổi tiếng giữ nguyên interface <code>List</code> / <code>Set</code> / <code>Map</code>: <code>unmodifiable*</code> (ném <code>UnsupportedOperationException</code> ở mọi hàm ghi), <code>synchronized*</code> (bọc từng hàm trong khối khoá — lưu ý khi duyệt bằng iterator vẫn phải tự khoá bên ngoài!), và <code>checked*</code> (kiểm tra kiểu phần tử ngay lúc <code>add</code> để bắt lỗi ô nhiễm heap — <em>heap pollution</em> — tại chỗ thay vì phát nổ <code>ClassCastException</code> ở một nơi xa lắc về sau).</p>

<p><strong>Nếu… thì sao?</strong> Nếu bạn trả ra <code>Collections.unmodifiableList(backing)</code> từ một service, rồi đoạn mã khác vẫn gọi <code>backing.add("DEL")</code> thì sao? Vì <code>unmodifiableList</code> chỉ là một <strong>Decorator tạo góc nhìn sống (live view)</strong> trỏ thẳng vào <code>backing</code> — KHÔNG sao chép dữ liệu — mọi thay đổi lên <code>backing</code> lập tức hiện ra trong danh sách "không sửa được"! Ngược lại, <code>List.copyOf(backing)</code> (từ JDK 10, trả về <code>ImmutableCollections$List12</code> hoặc <code>ListN</code>) mới là bản chụp bất biến tách biệt hoàn toàn.</p>

<p><strong>Ba lớp Adapter kinh điển trong JDK 21:</strong></p>
<ol>
  <li><code>Arrays.asList(T... a)</code> chuyển mảng Java thành một <code>List&lt;T&gt;</code> cố định kích thước (lớp ẩn <code>java.util.Arrays$ArrayList</code>, hoàn toàn khác với <code>java.util.ArrayList</code>!). Vì bọc thẳng mảng gốc nên <code>list.set(1, "BETA")</code> sửa thẳng <code>arr[1]</code>, còn <code>add()</code> / <code>remove()</code> ném <code>UnsupportedOperationException</code>.</li>
  <li><code>InputStreamReader(InputStream, Charset)</code> chuyển luồng byte (<code>InputStream</code>) thành luồng ký tự (<code>Reader</code>) nhờ <code>sun.nio.cs.StreamDecoder</code> — cực kỳ rõ với chuỗi tiếng Việt UTF-8 nơi 24 byte tương ứng 20 ký tự <code>char</code>.</li>
  <li><code>Executors.callable(Runnable task, T result)</code> chuyển một <code>Runnable</code> thành <code>Callable&lt;T&gt;</code>. Đọc trực tiếp từ <code>ngu-canh/jdk-src/Executors.java</code> (dòng 564–578):</li>
</ol>

<pre><code class="language-java"><span class="tok-comment">// ngu-canh/jdk-src/Executors.java (OpenJDK 21.0.9, dòng 564–578)</span>
private static final class RunnableAdapter&lt;T&gt; implements Callable&lt;T&gt; {
    private final Runnable task;
    private final T result;
    RunnableAdapter(Runnable task, T result) {
        this.task = task;
        this.result = result;
    }
    public T call() {
        task.run();
        return result;
    }
    public String toString() {
        return super.toString() + "[Wrapped task = " + task + "]";
    }
}</code></pre>

<p><strong>Chạy thử từng bước (Demo 1):</strong> xem Decorator tự viết <code>CountingInputStream</code> đo số byte trước và sau GZIP, tận mắt thấy <code>unmodifiableList</code> tự đổi khi sửa danh sách gốc trong khi <code>List.copyOf</code> đứng yên, thấy <code>checkedList</code> chặn chèn sai kiểu, và kiểm chứng đủ ba Adapter của JDK:</p>
<pre><code class="language-bash">java chay/jvc-11-2-pattern-cau-truc-hanh-vi/01-decorator-and-adapter-jdk.java</code></pre>
<div class="out">=== 1. I/O Decorator stack (ByteArray -&gt; GZIP -&gt; Buffered -&gt; Data) ===
  restored: user:42:session -&gt; active-token-aaaaa... (len=53)
  restored: user:99:session -&gt; active-token-aaaaa... (len=53)
  compressed bytes read   = 65
  uncompressed bytes read = 148

=== 2. Collections Decorator: unmodifiableList (live view) vs List.copyOf ===
  view class     = java.util.Collections$UnmodifiableRandomAccessList
  snapshot class = java.util.ImmutableCollections$List12
  after backing.add("DEL"):
    unmodifiableList view = [GET, SET, DEL]
    List.copyOf snapshot  = [GET, SET]
    view.add("PING") -&gt; UnsupportedOperationException
  checkedList blocked raw add(404) -&gt; Attempt to insert class java.lang.Integer element into collection with element type class java.lang.String

=== 3. Three JDK Adapters: Arrays.asList, InputStreamReader, RunnableAdapter ===
  Arrays.asList class = java.util.Arrays$ArrayList
  after adaptedList.set(1, "BETA"), arr[1] = BETA
  adaptedList.add("delta") -&gt; UnsupportedOperationException
  InputStreamReader: 24 UTF-8 bytes -&gt; 20 chars: "CTCache - Tiếng Việt"
  Executors.callable class = java.util.concurrent.Executors$RunnableAdapter
  [Runnable] flush snapshot executed
  adaptedCallable.call()   = FLUSH_OK</div>

<p>Để ý một chi tiết rất tinh tế trong output của Demo 1: <code>Collections.unmodifiableList(backing)</code> đã tự kiểm xem <code>backing</code> có cài interface đánh dấu <code>RandomAccess</code> hay không để chọn trả về <code>UnmodifiableRandomAccessList</code> — nhờ vậy các thuật toán như <code>Collections.binarySearch</code> giữ được tốc độ <strong>O(log n)</strong> thay vì tụt xuống duyệt tuần tự <strong>O(n)</strong>!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng <code>Collections.unmodifiableList</code> là bất biến thật, hoặc truyền <code>Arrays.asList</code> vào hàm có gọi <code>add()</code>.</strong> Thứ nhất, <code>unmodifiableList</code> chỉ là Decorator góc nhìn sống: nếu nơi khác còn giữ tham chiếu <code>backing</code> và sửa nó, luồng đang duyệt trên góc nhìn "không sửa được" sẽ nổ <code>ConcurrentModificationException</code>! Hãy dùng <code>List.copyOf(...)</code> mỗi khi cần bản chụp an toàn trả qua ranh giới API. Thứ hai, <code>Arrays.asList(arr)</code> trả về <code>Arrays$ArrayList</code> cố định cỡ — và nếu bạn truyền mảng kiểu nguyên thuỷ <code>int[] nums = {1, 2, 3}</code>, autoboxing <em>không</em> biến <code>int[]</code> thành <code>Integer[]</code>; bạn âm thầm nhận về một <code>List&lt;int[]&gt;</code> chỉ có đúng <strong>1 phần tử</strong> thay vì <code>List&lt;Integer&gt;</code> có 3 phần tử!</p></div>

<h3>3. Dynamic Proxy: kiểm soát truy cập, bẫy bóc ngoại lệ và so sánh Decorator vs Adapter vs Proxy</h3>
<p><strong>Liên tưởng đời thường:</strong> <strong>Proxy (đại diện)</strong> giống bàn bảo vệ trước phòng máy chủ. Người vào vẫn nói chuyện qua đúng một cánh cửa (cùng interface), nhưng bảo vệ có quyền kiểm thẻ và <strong>chặn lại</strong> người không đủ quyền (Protection Proxy — proxy bảo vệ), ghi sổ ra vào (Logging Proxy), hoặc chỉ bật máy khi có người đầu tiên tới (Lazy Proxy). Ta đã tự tay viết mini DI và mini <code>@Transactional</code> bằng <code>java.lang.reflect.Proxy</code> ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-3-annotation-proxy">Bài 4.3</a>; ở đây ta đặt Proxy lên bàn cân với Decorator và Adapter, đồng thời soi ba chi tiết chạy thật mà phỏng vấn 3–4 năm rất hay hỏi xoáy.</p>

<p><strong>Bảng so sánh trực diện — Decorator vs Adapter vs Proxy (rất hay gặp ở vòng phỏng vấn 1–4 năm):</strong></p>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Decorator (Trang trí)</th><th>Adapter (Bộ chuyển đổi)</th><th>Proxy (Đại diện)</th></tr>
  </thead>
  <tbody>
    <tr><td>Ý định chính</td><td>Cộng thêm hoặc ghép chồng nhiều trách nhiệm lúc chạy</td><td>Nối hai interface không tương thích với nhau</td><td>Kiểm soát truy cập, khởi tạo lười, kiểm toán hoặc lồng logic cắt ngang</td></tr>
    <tr><td>Interface phơi ra</td><td><strong>Giữ nguyên</strong> interface của đối tượng bị bọc</td><td><strong>Đổi sang</strong> interface đích khác</td><td><strong>Giữ nguyên</strong> interface của đối tượng đích</td></tr>
    <tr><td>Ai tạo/lắp đối tượng bên trong?</td><td>Bên gọi thường tự tạo và lồng nhiều lớp từ ngoài vào trong</td><td>Bên gọi đưa đối tượng cũ vào hàm tạo của Adapter</td><td>Proxy hoặc framework (Spring/DI) thường sở hữu, giấu hoặc tạo lười đối tượng thật</td></tr>
    <tr><td>Ví dụ thật trong JDK 21</td><td><code>BufferedInputStream</code>, <code>GZIPInputStream</code>, <code>Collections.unmodifiableList</code>, <code>checkedList</code></td><td><code>Arrays.asList</code>, <code>InputStreamReader</code>, <code>Executors.RunnableAdapter</code></td><td><code>java.lang.reflect.Proxy</code>, RMI stub, proxy AOP / tải lười JPA</td></tr>
  </tbody>
</table>

<p><strong>Ba chi tiết quan trọng của JDK 21 Dynamic Proxy phải làm đúng:</strong></p>
<ol>
  <li><strong>Chuyển tiếp phương thức <code>default</code> của interface (từ JDK 16):</strong> trước đây gọi một hàm <code>default</code> của interface từ bên trong <code>InvocationHandler</code> phải dùng mẹo <code>MethodHandles.Lookup</code> rất phức tạp. Từ JDK 16, chỉ cần gọi <code>InvocationHandler.invokeDefault(proxy, method, args)</code> là chạy gọn gàng.</li>
  <li><strong>Bóc <code>InvocationTargetException</code>:</strong> khi <code>method.invoke(target, args)</code> gặp ngoại lệ từ bên trong <code>target</code> (vd <code>IllegalArgumentException</code>), reflection bọc nó trong ngoại lệ checked <code>InvocationTargetException</code>. Nếu handler quên bắt và ném lại <code>e.getTargetException()</code>, tầng proxy thấy một ngoại lệ checked không có trong <code>throws</code> của interface nên bọc thêm một lớp nữa thành <code>UndeclaredThrowableException</code> — làm hỏng mọi khối <code>catch (IllegalArgumentException)</code> của bên gọi!</li>
  <li><strong>Bẫy tự gọi (self-invocation):</strong> khi <code>InMemoryCacheStore.putAllPairs()</code> gọi <code>this.put(...)</code>, <code>this</code> là đối tượng thật chứ không phải <code>$Proxy0</code> — nên proxy hoàn toàn không thấy các lệnh <code>put()</code> bên trong.</li>
</ol>

<p><strong>Chạy thử từng bước (Demo 2):</strong> dựng Protection + Audit Proxy đứng trước <code>CacheStore</code> của CTCache và kiểm chứng cả ba chi tiết trên JDK 21:</p>
<pre><code class="language-bash">java chay/jvc-11-2-pattern-cau-truc-hanh-vi/02-dynamic-proxy-ctcache.java</code></pre>
<div class="out">=== 1. Proxy runtime metadata ===
  proxy class             = $Proxy0
  Proxy.isProxyClass      = true
  instanceof CacheStore   = true
  instanceof InMemory     = false
  proxy.toString()        = GuardedProxy(InMemoryCacheStore, role=VIEWER)
  default method describe = CacheStore[default-interface-method]

=== 2. Protection proxy + audit logging ===
  [proxy] role=VIEWER -&gt; put[k1, v1]
  [proxy] role=VIEWER -&gt; get[k1]
  get(k1) = v1
  [proxy] role=VIEWER -&gt; delete[k1]
  blocked: Role VIEWER is not allowed to call delete()

=== 3. Trap: InvocationTargetException unwrapping ===
  [proxy] role=VIEWER -&gt; put[   , bad]
  proper unwrap -&gt; IllegalArgumentException: Cache key must not be blank
  [proxy] role=ADMIN -&gt; put[   , bad]
  forgot unwrap -&gt; UndeclaredThrowableException (cause=InvocationTargetException -&gt; IllegalArgumentException)

=== 4. Trap: self-invocation inside putAllPairs() ===
  [proxy] role=VIEWER -&gt; putAllPairs[{k2=v2, k3=v3}]
  proxy intercepted calls for 2-entry putAllPairs = 1 (put() was bypassed via this!)
  real store now has k2=v2, k3=v3</div>

<p>Để ý tên lớp <code>$Proxy0</code> trong output của Demo 2: nó nằm ở gói vô danh chỉ vì <code>CacheStore</code> là interface không-<code>public</code> trong tệp demo này. Với các interface <code>public</code> nằm trong gói được export trên JDK 17/21, JVM sinh lớp proxy trong một module động với tên dạng <code>jdk.proxy2.$Proxy0</code>. Vì tên lớp thật phụ thuộc vào việc interface có <code>public</code> hay không và thuộc gói nào, <strong>đừng bao giờ</strong> so sánh chuỗi tên lớp — hãy luôn dùng <code>Proxy.isProxyClass(obj.getClass())</code>.</p>

<div class="callout danger"><p><strong>Góc kẻ tấn công &amp; sự cố lịch sử thật — cách Proxy và Decorator bị ghép thành chuỗi gadget giải tuần tự:</strong> năm 2015, Chris Frohoff và Gabriel Lawrence công bố cách thực thi mã từ xa qua lỗ hổng giải tuần tự hoá (deserialization) trên Apache Commons Collections — dẫn tới việc JDK phải bổ sung bộ lọc giải tuần tự ở <strong>JEP 290</strong> (JDK 9, đồng thời được backport về JDK 8u121) và <strong>JEP 415</strong> (JDK 17, xem chi tiết ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">Bài 5.2</a>). Cụ thể, chuỗi tấn công nổi tiếng trên Commons Collections dựng một đồ thị đối tượng giả mạo ghép một <strong>JDK Dynamic Proxy</strong> dùng <code>AnnotationInvocationHandler</code> (một <code>InvocationHandler</code> tự gọi phương thức trên map bọc bên trong lúc <code>readObject()</code>) với <code>LazyMap</code> của Apache Commons Collections (lớp <strong>Decorator</strong> bọc <code>Map</code>) và <code>ChainedTransformer</code> / <code>InvokerTransformer</code> (chuỗi <strong>Command/Transformer</strong>) vốn có sẵn trên classpath! Bài học phòng vệ: tuyệt đối không giải tuần tự luồng byte không tin cậy bằng <code>ObjectInputStream</code>, cấu hình <code>ObjectInputFilter</code> nếu bắt buộc phải dùng, và không bao giờ chỉ dựa vào một lớp Proxy kiểm quyền khi lời gọi nội bộ có thể đi vòng qua nó.</p></div>

<h3>4. Iterator và Strategy: tách cách duyệt khỏi cấu trúc và đổi thuật toán không sửa bên gọi</h3>
<p><strong>Liên tưởng đời thường:</strong> <strong>Iterator (bộ duyệt)</strong> giống nút "Chuyển kênh kế tiếp" trên điều khiển TV — dù bên trong TV lưu danh sách kênh bằng mảng, danh sách liên kết hay cây tìm kiếm, bạn chỉ bấm đúng một nút cho tới hết. <strong>Strategy (chiến lược)</strong> giống việc chọn "Nhanh nhất", "Tránh trạm thu phí" hay "Đi bộ" trên Google Maps: giao diện bản đồ giữ nguyên, chỉ thuật toán tìm đường được cắm thay vào lúc chạy.</p>

<p><strong>Bên trong bytecode JDK 21 — vòng <code>for-each</code> thực chất là cú pháp gọn của Iterator:</strong> biên dịch Demo 3 bằng <code>javac</code> rồi soi bằng <code>javap -c</code> sẽ thấy <code>for (String k : keys1)</code> được trình biên dịch trải thẳng thành <code>List.iterator()</code>, <code>Iterator.hasNext()</code> và <code>Iterator.next()</code>:</p>
<pre><code class="language-bash">javap -c -p chay/jvc-11-2-pattern-cau-truc-hanh-vi/build/IteratorAndStrategyJdk.class</code></pre>
<div class="out">      27: aload_1
      28: invokeinterface #40,  1           // InterfaceMethod java/util/List.iterator:()Ljava/util/Iterator;
      33: astore_2
      34: aload_2
      35: invokeinterface #44,  1           // InterfaceMethod java/util/Iterator.hasNext:()Z
      40: ifeq          73
      43: aload_2
      44: invokeinterface #50,  1           // InterfaceMethod java/util/Iterator.next:()Ljava/lang/Object;
      49: checkcast     #54                 // class java/lang/String</div>

<p><strong>Bên trong mã nguồn JDK 21 — <code>ngu-canh/jdk-src/ArrayList.java</code> (dòng 1035–1073):</strong> hãy đọc kỹ lớp <code>ArrayList.Itr</code> dưới đây — bạn có phát hiện ra điểm kỳ lạ ở hàm <code>hasNext()</code> trước khi chạy Demo 3 không?</p>

<pre><code class="language-java"><span class="tok-comment">// ngu-canh/jdk-src/ArrayList.java (OpenJDK 21.0.9, dòng 1035–1073)</span>
private class Itr implements Iterator&lt;E&gt; {
    int cursor;       <span class="tok-comment">// chỉ số phần tử kế tiếp sẽ trả về</span>
    int lastRet = -1; <span class="tok-comment">// chỉ số phần tử vừa trả về gần nhất; -1 nếu chưa có</span>
    int expectedModCount = modCount;

    public boolean hasNext() {
        return cursor != size; <span class="tok-comment">// &lt;-- KHÔNG gọi checkForComodification()!</span>
    }

    @SuppressWarnings("unchecked")
    public E next() {
        checkForComodification();
        int i = cursor;
        if (i &gt;= size)
            throw new NoSuchElementException();
        Object[] elementData = ArrayList.this.elementData;
        if (i &gt;= elementData.length)
            throw new ConcurrentModificationException();
        cursor = i + 1;
        return (E) elementData[lastRet = i];
    }

    public void remove() {
        if (lastRet &lt; 0)
            throw new IllegalStateException();
        checkForComodification();
        try {
            ArrayList.this.remove(lastRet);
            cursor = lastRet;
            lastRet = -1;
            expectedModCount = modCount; <span class="tok-comment">// đồng bộ lại expectedModCount!</span>
        } catch (IndexOutOfBoundsException ex) {
            throw new ConcurrentModificationException();
        }
    }
}</code></pre>

<p><strong>Nếu… thì sao?</strong> Nếu bạn duyệt danh sách <code>["A", "B", "C"]</code> (<code>size = 3</code>) bằng <code>for-each</code> rồi gọi thẳng <code>list.remove("B")</code> thì sao? Theo dõi từng biến trong mã nguồn trên: khi <code>next()</code> vừa trả về <code>"B"</code> (chỉ số 1), <code>cursor</code> tăng lên <code>2</code>. Tiếp theo <code>list.remove("B")</code> dồn <code>"C"</code> về chỉ số 1, tăng <code>modCount</code> và giảm <code>size</code> từ <code>3</code> xuống <code>2</code>. Sang lượt kế tiếp, <code>hasNext()</code> kiểm <code>cursor != size</code> → <code>2 != 2</code> → <strong><code>false</code></strong>! Vòng lặp kết thúc êm ru <strong>KHÔNG ném <code>ConcurrentModificationException</code></strong> và <strong>âm thầm bỏ sót <code>"C"</code></strong>! Cần nói rõ: hiện tượng thoát im lặng này là hệ quả đặc thù của điều kiện <code>cursor != size</code> trong <code>ArrayList.Itr</code> và chỉ xảy ra khi một lần <code>remove</code> ngay ở phần tử áp chót làm <code>cursor == size</code>. Nếu xoá phần tử khác — ví dụ xoá <code>"A"</code> khỏi chính danh sách <code>["A", "B", "C"]</code> đó (<code>cursor = 1</code> còn <code>size</code> tụt xuống <code>2</code>, nên <code>1 != 2</code> vẫn <code>true</code>) — vòng lặp đi tiếp vào <code>next()</code> và lập tức ném <code>ConcurrentModificationException</code>. Chính vì vậy, gọi <code>list.remove()</code> trong <code>for-each</code> cực kỳ nguy hiểm: phần lớn vị trí sẽ văng lỗi, nhưng riêng vị trí áp chót lại chạy qua êm ru và làm sai dữ liệu. Luôn xoá qua <code>it.remove()</code> hoặc <code>list.removeIf(...)</code> (xem thêm <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-1-arraylist-iterator">Bài 3.1</a>). Trong khi đó, các collection đa luồng chọn hợp đồng iterator khác hẳn: <code>CopyOnWriteArrayList</code> duyệt trên mảng bản chụp bất biến (không bao giờ CME, không thấy phần tử thêm sau), còn <code>ConcurrentHashMap</code> dùng iterator <strong>nhất quán yếu (weakly consistent)</strong> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-4-concurrenthashmap">Bài 3.4</a>).</p>

<p><strong>Strategy trong JDK 21 — <code>Comparator</code> và <code>RejectedExecutionHandler</code>:</strong> trước Java 8, mỗi chiến lược sắp xếp phải viết một lớp riêng rườm rà. Vì <code>Comparator&lt;T&gt;</code> là một <code>@FunctionalInterface</code> có sẵn chuỗi hàm ghép (<code>comparingInt</code>, <code>reversed</code>, <code>thenComparing</code>, <code>nullsLast</code>), bạn lắp được chiến lược sắp xếp nhiều tiêu chí chỉ trong hai dòng mà không đụng vào một dòng nào của <code>record CacheEntry</code>. Và Strategy không chỉ có ở sắp xếp: <code>ThreadPoolExecutor</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-1-threadpoolexecutor">Bài 9.1</a>) tách riêng chính sách xử lý quá tải sang interface Strategy <code>RejectedExecutionHandler</code>, cho phép đổi nóng ngay lúc chạy giữa <code>AbortPolicy</code>, <code>CallerRunsPolicy</code> hoặc một lambda ghi metric tuỳ biến!</p>

<p><strong>Chạy thử từng bước (Demo 3):</strong> kiểm chứng bẫy xoá phần tử áp chót của Iterator, đối chiếu với ca xoá <code>"A"</code> trên cùng danh sách 3 phần tử, xem bản chụp của <code>CopyOnWriteArrayList</code>, ghép chiến lược <code>Comparator</code> và tráo nóng chính sách từ chối của <code>ThreadPoolExecutor</code>:</p>
<pre><code class="language-bash">java chay/jvc-11-2-pattern-cau-truc-hanh-vi/03-iterator-and-strategy-jdk.java</code></pre>
<div class="out">=== 1. Iterator fail-fast CME vs second-to-last element trap ===
  remove "B" from [A,B,C,D] -&gt; threw ConcurrentModificationException
  remove "B" from [A,B,C] -&gt; NO exception! visited=[A, B], remaining=[A, C]
  remove "A" from [A,B,C] -&gt; threw ConcurrentModificationException
  safe Iterator.remove()  -&gt; remaining=[A, C]
  CopyOnWriteArrayList snapshot iterator saw=[X, Y], live list=[X, Y, Z]

=== 2. Strategy pattern: composable Comparator ===
  Strategy hotFirst (hits desc, key asc):
    cart:5 hits=120 size=512 tag=checkout
    prod:9 hits=120 size=4096 tag=catalog
    sess:1 hits=40 size=256 tag=auth
    sess:2 hits=40 size=128 tag=null
  Strategy byTagNullsLast (tag nullsLast, size asc):
    sess:1 tag=auth size=256
    prod:9 tag=catalog size=4096
    cart:5 tag=checkout size=512
    sess:2 tag=null size=128

=== 3. Strategy in java.util.concurrent: RejectedExecutionHandler ===
  AbortPolicy     -&gt; threw RejectedExecutionException
  event: overflow-2 ran on main
  event: custom-strategy dropped task (queue=1)
  event: queued-task-ran</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi <code>ConcurrentModificationException</code> (fail-fast) là lưới an toàn hoặc cơ chế đồng bộ đa luồng.</strong> Như Demo 3 vừa chứng minh, ngay cả trên <em>một luồng duy nhất</em>, sửa <code>ArrayList</code> trong <code>for-each</code> vẫn có thể bỏ qua hoàn toàn ngoại lệ (và làm mất lượt xử lý phần tử cuối) khi xoá đúng phần tử áp chót. Javadoc nói rất rõ: fail-fast chỉ hoạt động theo kiểu <strong>cố gắng tốt nhất (best-effort) để phát hiện lỗi lập trình</strong> — tuyệt đối không viết <code>catch (ConcurrentModificationException)</code> làm luồng nghiệp vụ và không dựa vào nó để bảo vệ danh sách dùng chung giữa các luồng.</p></div>

<h3>5. Template Method trong mã nguồn JDK: <code>AbstractList</code> và <code>AbstractQueuedSynchronizer</code> (AQS)</h3>
<p><strong>Liên tưởng đời thường:</strong> một chuỗi phở ban hành bảng quy trình chuẩn bị đóng khung cố định (ninh xương → trụng bánh → chan nước dùng → rắc hành). Các chi nhánh không được tự đảo thứ tự các bước khoá cứng đó, mà chỉ được điền vào hai ô trống mở sẵn: "chọn loại thịt" và "chọn cỡ tô". Đó chính là <strong>Template Method (phương thức khuôn mẫu)</strong>: lớp cha khoá bộ khung bất biến (thường gắn <code>final</code>) và gọi xuống các hàm móc nhỏ <code>abstract</code> hoặc <code>protected</code> do lớp con ghi đè.</p>

<p><strong>Ví dụ JDK 1 — <code>AbstractList&lt;E&gt;</code> (lớp khung xương — skeletal implementation):</strong> mở <code>ngu-canh/jdk-src/AbstractList.java</code> (dòng 122–198 và 345–381). Để dựng một <code>List&lt;E&gt;</code> chỉ-đọc hoàn chỉnh, bạn chỉ cần ghi đè đúng <strong>hai hàm</strong> là <code>get(int)</code> và <code>size()</code>. <code>AbstractList</code> tự cài sẵn <code>iterator()</code>, <code>listIterator()</code>, <code>indexOf()</code>, <code>lastIndexOf()</code>, <code>subList()</code>, <code>equals()</code> và <code>hashCode()</code> dựa trên hai móc đó, còn các hàm ghi (<code>set</code>, <code>add</code>, <code>remove</code>) mặc định ném <code>UnsupportedOperationException</code>:</p>

<pre><code class="language-java"><span class="tok-comment">// ngu-canh/jdk-src/AbstractList.java (OpenJDK 21.0.9, dòng 122–198)</span>
public abstract E get(int index);

public E set(int index, E element) { throw new UnsupportedOperationException(); }
public void add(int index, E element) { throw new UnsupportedOperationException(); }
public E remove(int index) { throw new UnsupportedOperationException(); }

public int indexOf(Object o) {
    ListIterator&lt;E&gt; it = listIterator(); <span class="tok-comment">// dùng AbstractList.Itr -&gt; gọi get(i) &amp; size() của lớp con!</span>
    if (o == null) {
        while (it.hasNext())
            if (it.next() == null) return it.previousIndex();
    } else {
        while (it.hasNext())
            if (o.equals(it.next())) return it.previousIndex();
    }
    return -1;
}</code></pre>

<p><strong>Ví dụ JDK 2 — <code>AbstractQueuedSynchronizer</code> (AQS), đỉnh cao của Template Method trong Java:</strong> gần như toàn bộ họ khoá và công cụ đồng bộ — <code>ReentrantLock</code>, <code>ReentrantReadWriteLock</code>, <code>Semaphore</code> và <code>CountDownLatch</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-4-lock-aqs">Bài 8.4</a>) — đều dùng chung đúng một cỗ máy hàng đợi chờ FIFO do Doug Lea viết. Đọc thẳng <code>ngu-canh/jdk-src/AbstractQueuedSynchronizer.java</code> (dòng 901–965, 1022–1115) và <code>ngu-canh/jdk-src/CountDownLatch.java</code> (dòng 160–186):</p>

<pre><code class="language-java"><span class="tok-comment">// ngu-canh/jdk-src/AbstractQueuedSynchronizer.java (OpenJDK 21.0.9, dòng 901–903, 1022–1025, 1092–1114)</span>
protected boolean tryAcquire(int arg) { throw new UnsupportedOperationException(); }
protected boolean tryRelease(int arg) { throw new UnsupportedOperationException(); }
protected int tryAcquireShared(int arg) { throw new UnsupportedOperationException(); }

public final void acquire(int arg) {              <span class="tok-comment">// Hàm khuôn mẫu FINAL!</span>
    if (!tryAcquire(arg))                         <span class="tok-comment">// móc do lớp con ghi đè</span>
        acquire(null, arg, false, false, false, 0L); <span class="tok-comment">// xếp hàng đợi + LockSupport.park</span>
}

public final boolean release(int arg) {           <span class="tok-comment">// Hàm khuôn mẫu FINAL!</span>
    if (tryRelease(arg)) {                        <span class="tok-comment">// móc do lớp con ghi đè</span>
        signalNext(head);                         <span class="tok-comment">// LockSupport.unpark luồng chờ kế tiếp</span>
        return true;
    }
    return false;
}

public final void acquireShared(int arg) {        <span class="tok-comment">// Khuôn mẫu chế độ chia sẻ FINAL</span>
    if (tryAcquireShared(arg) &lt; 0)
        acquire(null, arg, true, false, false, 0L);
}

<span class="tok-comment">// ngu-canh/jdk-src/CountDownLatch.java (OpenJDK 21.0.9, dòng 160–186)</span>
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
            if (compareAndSetState(c, nextc)) return nextc == 0;
        }
    }
}</code></pre>

<p>Để ý một quyết định thiết kế cực kỳ sắc sảo trong AQS: vì sao <code>tryAcquire</code>, <code>tryRelease</code>, <code>tryAcquireShared</code> và <code>tryReleaseShared</code> <strong>KHÔNG</strong> khai báo là <code>abstract</code>? Bởi một công cụ như <code>CountDownLatch</code> chỉ dùng chế độ <em>chia sẻ (shared)</em>, còn <code>ReentrantLock</code> chỉ dùng chế độ <em>độc quyền (exclusive)</em>! Cài mặc định ném <code>UnsupportedOperationException</code> giúp mỗi lớp con chỉ phải ghi đè đúng chế độ mình hỗ trợ, trong khi các hàm khuôn mẫu bên ngoài (<code>acquire</code>/<code>release</code>) được khoá <code>public final</code> để không lớp con nào làm vỡ bất biến CAS của hàng đợi.</p>

<div class="callout ok"><p><strong>Nhắc nhanh các thuật ngữ AQS (xem lại <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-4-lock-aqs">Bài 8.4</a> để đào sâu đầy đủ):</strong></p>
<ul>
  <li><strong>CAS (Compare-And-Swap):</strong> lệnh CPU nguyên tử (<code>compareAndSetState</code>) chỉ cập nhật <code>state</code> khi giá trị hiện tại đúng bằng kỳ vọng — tránh phải gọi mutex của hệ điều hành ở đường nhanh.</li>
  <li><strong>Hàng đợi FIFO biến thể CLH:</strong> hàng đợi liên kết đôi (theo thuật toán Craig–Landin–Hagersten) nơi mỗi luồng chờ gắn với một nút <code>Node</code> và xếp sau nút đứng trước theo thứ tự đến.</li>
  <li><strong><code>LockSupport.park()</code> / <code>unpark()</code>:</strong> bộ hàm cấp thấp của JVM giúp cho một luồng chờ ngủ hẳn (không đốt CPU) rồi đánh thức đúng luồng đó khi tới lượt.</li>
  <li><strong><code>signalNext(head)</code>:</strong> hàm nội bộ của AQS tìm nút chờ kế tiếp sau <code>head</code> và gọi <code>LockSupport.unpark</code> để đánh thức nó.</li>
</ul></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Đầu hàng đợi</span><span class="lz-t"><code>head</code> (đang giữ khoá)</span><span class="lz-d">Nút đầu giả / chủ khoá hiện tại; khi gọi <code>release(1)</code>, AQS đánh thức nút kế tiếp.</span></div>
<div class="lz-step"><span class="lz-k">Luồng chờ kế</span><span class="lz-t"><code>Node(Thread-1)</code></span><span class="lz-d">Đang ngủ bằng <code>LockSupport.park</code>; là nút đầu tiên được <code>signalNext(head)</code> đánh thức.</span></div>
<div class="lz-step"><span class="lz-k">Cuối hàng đợi</span><span class="lz-t"><code>Node(Thread-2)</code> = <code>tail</code></span><span class="lz-d">Được nối vào đuôi bằng CAS khi <code>tryAcquire</code> trả <code>false</code>; chờ tới lượt sau <code>Thread-1</code>.</span></div>
</div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Bên gọi vào</span><span class="lz-t"><code>public final acquire(1)</code></span><span class="lz-d">Bộ khung khuôn mẫu chạy trước; lớp con không thể ghi đè hay đảo thứ tự điểm vào này.</span></div>
<div class="lz-step"><span class="lz-k">2. Thử qua móc</span><span class="lz-t"><code>tryAcquire(1)</code></span><span class="lz-d">Lớp con đọc/cập nhật biến <code>volatile int state</code> bằng CAS. Nếu trả <code>true</code> thì đi thẳng qua đường nhanh.</span></div>
<div class="lz-step"><span class="lz-k">3. Đỗ vào hàng đợi</span><span class="lz-t">Xếp nút &amp; <code>LockSupport.park</code></span><span class="lz-d">Nếu trả <code>false</code>, AQS tự nối nút chờ vào hàng đợi FIFO biến thể CLH rồi cho luồng ngủ.</span></div>
<div class="lz-step"><span class="lz-k">4. Nhả &amp; đánh thức</span><span class="lz-t"><code>final release(1) -&gt; tryRelease</code></span><span class="lz-d">Chủ khoá đặt lại <code>state</code>; khi <code>tryRelease</code> trả <code>true</code>, AQS gọi <code>signalNext(head)</code> đánh thức luồng chờ kế tiếp.</span></div>
</div>

<p><strong>Chạy thử từng bước (Demo 4):</strong> ghi đè đúng 2 hàm cho <code>IntRangeList extends AbstractList&lt;Integer&gt;</code>, rồi tự viết cổng một chiều <code>OneShotGate</code> (chế độ chia sẻ) và khoá nhị phân <code>SimpleMutex</code> (chế độ độc quyền) trên AQS để kiểm thử với 4 luồng chạy đồng thời:</p>
<pre><code class="language-bash">java chay/jvc-11-2-pattern-cau-truc-hanh-vi/04-template-method-abstractlist-aqs.java</code></pre>
<div class="out">=== 1. AbstractList Template Method (only get &amp; size overridden) ===
  range            = [10, 11, 12, 13, 14]
  indexOf(13)      = 3
  contains(14)     = true
  subList(1, 4)    = [11, 12, 13]
  equals List.of   = true
  hashCode match   = true
  range.add(15)    -&gt; UnsupportedOperationException (AbstractList default hook)

=== 2. AQS Template Method: OneShotGate (shared) + SimpleMutex (exclusive) ===
  all 4 workers parked at OneShotGate; opening gate now...
  expected counter = 100000, actual = 100000</div>

<p><strong>Template Method khác Strategy chỗ nào?</strong> Template Method dùng <strong>kế thừa (inheritance)</strong> (gắn chết lúc biên dịch, rất hợp làm khung thư viện có trạng thái chung như <code>AQS.state</code> hay <code>AbstractList.modCount</code>); Strategy dùng <strong>kết hợp (composition)</strong> (tráo nóng lúc chạy, dùng gọn với lambda, không tốn suất kế thừa đơn). Khi viết mã ứng dụng, hãy ưu tiên Strategy; chỉ dùng Template Method khi dựng lớp khung cho thư viện — và học cách JDK ẩn lớp con AQS bên trong lớp bọc (<code>CountDownLatch.Sync</code> là <code>private static final</code>; <code>ReentrantLock.Sync</code> là <code>abstract static</code> package-private với hai lớp con <code>NonfairSync</code> và <code>FairSync</code>) để bên ngoài không gọi nhầm hàm thô của AQS!</p>

<h3>6. Observer hiện đại (<code>Flow</code> API — JEP 266) và Command (<code>Runnable</code> / <code>Callable</code>)</h3>
<p><strong>Liên tưởng đời thường (Observer &amp; Backpressure):</strong> <code>Observable</code> đồng bộ cổ điển giống đầu bếp sushi tự tay đưa từng đĩa cho khách và phải đứng chờ khách ăn xong mới làm tiếp (một listener chậm kéo kẹt cả luồng bên phát). Để tránh làm đầu bếp đứng chờ, nhiều hệ thống đặt thêm một <strong>băng chuyền có hàng đợi vô hạn</strong> ở giữa — lúc này đầu bếp nhanh tay đẩy đĩa liên tục còn khách ăn chậm khiến đĩa chất đống tới khi sập băng chuyền (tràn bộ nhớ heap OOM!). <strong><code>Flow</code> API (JEP 266)</strong> từ Java 9 giải cả hai bài toán bằng băng chuyền bất đồng bộ có giới hạn kèm tấm bảng báo của khách: "Cho tôi <strong>2 đĩa</strong>" (<code>subscription.request(2)</code>). Khi khách chưa xin thêm, bếp tự chậm lại hoặc chủ động bỏ bớt thông báo không quan trọng thay vì làm sập quán.</p>

<p><strong>Vì sao JDK 9 đánh dấu lỗi thời <code>java.util.Observable</code> và <code>java.util.Observer</code>?</strong></p>
<ul>
  <li><code>Observable</code> là một <em>lớp cụ thể</em> chứ không phải interface — ép lớp con tốn mất quyền kế thừa đơn duy nhất của Java.</li>
  <li>Hàm mấu chốt <code>setChanged()</code> lại là <code>protected</code>, chặn luôn đường dùng kết hợp (composition — bạn không thể giữ trường <code>Observable</code> rồi kích hoạt thông báo từ ngoài).</li>
  <li>Dữ liệu gửi đi chỉ là <code>Object</code> trần (không có generics), gọi listener đồng bộ ngay trên luồng bên phát (một listener chậm hoặc ném ngoại lệ kéo chậm/sập cả chuỗi), và <strong>không hề có backpressure (áp suất ngược)</strong>.</li>
</ul>

<p><strong><code>java.util.concurrent.Flow</code> API từ Java 9 (JEP 266):</strong> đưa chuẩn Reactive Streams vào thẳng <code>java.base</code> qua bốn interface lồng nhau rất gọn — <code>Flow.Publisher&lt;T&gt;</code> (bên phát), <code>Flow.Subscriber&lt;T&gt;</code> (bên nhận), <code>Flow.Subscription</code> (phiếu đăng ký kiểm soát lưu lượng) và <code>Flow.Processor&lt;T, R&gt;</code> (tầng trung gian vừa nhận vừa phát) — kèm lớp cài sẵn <code>SubmissionPublisher&lt;T&gt;</code> (dùng executor bất đồng bộ và bộ đệm vòng có giới hạn cho từng bên nhận). <code>Flow.Processor&lt;T, R&gt;</code> dùng vào việc gì? Vì kế thừa <em>cả</em> <code>Subscriber&lt;T&gt;</code> lẫn <code>Publisher&lt;R&gt;</code>, nó đóng vai trạm biến đổi giữa đường ống: chẳng hạn trong CTCache, một <code>Processor&lt;String, AuditEvent&gt;</code> đăng ký nhận chuỗi thô <code>"EVICT:key-1"</code>, lọc và phân tích thành bản ghi <code>AuditEvent</code> có kiểu rõ ràng rồi phát tiếp xuống tầng ghi log, đồng thời truyền ngược tín hiệu backpressure xuyên suốt toàn tuyến.</p>

<div class="callout warn"><p><strong>Cẩn thận cấu hình mặc định của <code>new SubmissionPublisher&lt;&gt;()</code> (câu hay bị đào sâu khi phỏng vấn):</strong> hàm tạo không tham số dùng <code>ForkJoinPool.commonPool()</code> để đẩy sự kiện bất đồng bộ (nếu độ song song &gt; 1, ngược lại tạo luồng mới cho từng tác vụ) và đặt bộ đệm mỗi bên nhận bằng <code>Flow.defaultBufferSize()</code> = <strong>256</strong>. Chạy I/O chặn (blocking I/O) trong <code>onNext()</code> trên <code>commonPool()</code> dùng chung có thể làm đói tài nguyên của parallel stream và <code>CompletableFuture</code> toàn JVM. Nguy hiểm hơn, <code>submit()</code> sẽ <strong>chặn luôn luồng gọi phát sự kiện</strong> ngay khi <em>chỉ một bên nhận chậm nhất</em> bị đầy bộ đệm 256 mục — một subscriber treo kéo đứng cả publisher! Trên production, luôn truyền <code>Executor</code> riêng cùng kích cỡ đệm tường minh (hoặc dùng <code>offer()</code> kèm chính sách bỏ mục).</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Đăng ký</span><span class="lz-t"><code>pub.subscribe(sub)</code></span><span class="lz-d">Bên nhận đăng ký; bên phát cấp một bộ đệm có giới hạn và trao phiếu <code>Subscription</code>.</span></div>
<div class="lz-step"><span class="lz-k">2. Bắt tay nhu cầu</span><span class="lz-t"><code>sub.onSubscribe(s)</code></span><span class="lz-d">Chưa có phần tử nào chảy qua! Bên nhận phải gọi <code>s.request(n)</code> để báo mình chịu tải được bao nhiêu mục.</span></div>
<div class="lz-step"><span class="lz-k">3. Đẩy theo sức tải</span><span class="lz-t"><code>onNext(item)</code></span><span class="lz-d">Bên phát đẩy tối đa <code>n</code> mục bất đồng bộ trên executor. <code>submit()</code> chặn bên phát khi đệm đầy; <code>offer()</code> gọi hàm xử lý bỏ mục.</span></div>
<div class="lz-step"><span class="lz-k">4. Tín hiệu kết thúc</span><span class="lz-t"><code>onComplete()</code> / <code>onError(t)</code></span><span class="lz-d">Đóng publisher phát tín hiệu kết thúc một lần duy nhất (hoặc bên nhận chủ động gọi <code>s.cancel()</code> sớm).</span></div>
</div>

<p><strong>Chạy thử từng bước (Demo 5):</strong> chạy cả hai chế độ của <code>SubmissionPublisher</code> với một bên nhận cố tình xử lý chậm — <code>submit()</code> phanh bên phát lại (mất 0 mục), còn <code>offer()</code> chủ động bỏ bớt mục tràn để giữ bộ nhớ luôn có trần:</p>
<pre><code class="language-bash">java chay/jvc-11-2-pattern-cau-truc-hanh-vi/05-observer-flow-backpressure.java</code></pre>
<div class="out">=== 1. Flow API with submit(): backpressure slows publisher, 0 drops ===
  [audit-sub] processed #1 (EVICT:key-1) on flow-delivery
  [audit-sub] processed #2 (EVICT:key-2) on flow-delivery
  [audit-sub] processed #3 (EVICT:key-3) on flow-delivery
  [audit-sub] processed #10 (EVICT:key-10) on flow-delivery
  [audit-sub] completed: received=10, request(2) calls=6

=== 2. Flow API with offer(): bounded buffer drops excess instead of OOM ===
  [publisher] buffer full, dropped HIT:key-3 (offer returned -1)
  [publisher] buffer full, dropped HIT:key-5 (offer returned -1)
  [metrics-sub] processed #1 (HIT:key-1) on flow-delivery
  [metrics-sub] processed #2 (HIT:key-2) on flow-delivery
  [metrics-sub] processed #3 (HIT:key-4) on flow-delivery
  [metrics-sub] completed: received=3, request(1) calls=4
  summary: total offered=12, received=3, dropped=9</div>

<p><em>(Lưu ý: Trường hợp 2 phụ thuộc lịch chạy luồng giữa bên phát nhanh và bên nhận chậm 25 ms — đo một lần chạy trên máy soạn [JDK 21.0.9, macOS arm64, 10 lõi] nhận 3 và bỏ 9; máy bạn sẽ ra tỉ lệ khác đôi chút, nhưng tổng <code>received + dropped == 12</code> luôn đúng và bộ nhớ đệm luôn bị chặn cứng ở cỡ 2! Ngoài ra, tệp <code>05-observer-flow-backpressure.java</code> chủ ý chỉ in 2 lần bỏ đầu tiên [<code>dropped.get() &lt;= 2</code>] cho gọn log; bộ đếm <code>dropped</code> tăng trong hàm xử lý <code>onDrop</code> [<code>dropped=9</code>] mới là tổng số mục bị bỏ thật.)</em></p>

<p><strong>Command (mẫu mệnh lệnh) trong JDK — <code>Runnable</code>, <code>Callable&lt;V&gt;</code> và <code>FutureTask</code>:</strong></p>
<p><strong>Liên tưởng đời thường:</strong> một <strong>Command</strong> giống phiếu gọi món kẹp trên thanh inox trong bếp. Bồi bàn (bên gọi) ghi phiếu rồi kẹp lên hàng đợi (<code>BlockingQueue</code>) chứ không đứng chờ món chín; bất kỳ đầu bếp nào (luồng worker trong <code>ThreadPoolExecutor</code>) rảnh sẽ rút phiếu ra làm. Nhờ biến hành động thành một <em>đối tượng</em> thực thụ thay vì lời gọi hàm trực tiếp, ta có thể xếp hàng đợi, hẹn giờ bằng <code>ScheduledExecutorService</code>, ghi nhật ký kiểm toán, thử lại hoặc đặt vào ngăn xếp hoàn tác (undo).</p>

<ul>
  <li><code>Runnable</code> (<code>void run()</code>): lệnh "bắn rồi quên" (fire-and-forget), không trả giá trị và không ném ngoại lệ checked.</li>
  <li><code>Callable&lt;V&gt;</code> (<code>V call() throws Exception</code>): lệnh có kết quả trả về <code>V</code> và truyền được ngoại lệ checked qua <code>Future.get()</code> (bọc trong <code>ExecutionException</code>).</li>
  <li><code>FutureTask&lt;V&gt;</code>: cài <em>đồng thời</em> cả <code>Runnable</code> lẫn <code>Future&lt;V&gt;</code> — khi khởi tạo từ <code>Runnable</code>, nó gọi <code>Executors.callable(runnable, result)</code> (chính là <code>RunnableAdapter</code> ở Mục 2!), ghép mượt hai mẫu Command + Adapter ngay bên trong <code>ThreadPoolExecutor.submit(...)</code>.</li>
</ul>

<p><strong>Bên trong mã nguồn JDK 21 — <code>java.util.concurrent.FutureTask</code>:</strong> đọc thẳng cách <code>FutureTask.run()</code> thực thi lệnh <code>Callable</code> và lý do mọi ngoại lệ checked do <code>call()</code> ném ra đều đi vào <code>ExecutionException</code> khi luồng khác gọi <code>future.get()</code>:</p>

<pre><code class="language-java"><span class="tok-comment">// java.base/java/util/concurrent/FutureTask.java (OpenJDK 21.0.9 src.zip, dòng 116–123, 151–154, 299–326)</span>
public FutureTask(Runnable runnable, V result) {
    this.callable = Executors.callable(runnable, result); <span class="tok-comment">// RunnableAdapter!</span>
    this.state = NEW;
}

public void run() {
    if (state != NEW || !RUNNER.compareAndSet(this, null, Thread.currentThread()))
        return;
    try {
        Callable&lt;V&gt; c = callable;
        if (c != null &amp;&amp; state == NEW) {
            V result;
            boolean ran;
            try {
                result = c.call();       <span class="tok-comment">// chạy đối tượng Command</span>
                ran = true;
            } catch (Throwable ex) {
                result = null;
                ran = false;
                setException(ex);        <span class="tok-comment">// lưu outcome = ex, state = EXCEPTIONAL</span>
            }
            if (ran)
                set(result);             <span class="tok-comment">// lưu outcome = result, state = NORMAL</span>
        }
    } finally { /* xoá runner &amp; xử lý interrupt khi huỷ */ }
}

private V report(int s) throws ExecutionException {
    Object x = outcome;
    if (s == NORMAL) return (V) x;
    if (s &gt;= CANCELLED) throw new CancellationException();
    throw new ExecutionException((Throwable) x); <span class="tok-comment">// ngoại lệ checked đi vào get()!</span>
}</code></pre>

<p><strong>Chạy thử từng bước (Demo 6):</strong> gửi cả hai lệnh JDK vào <code>ExecutorService</code>, sau đó chạy bộ điều phối lệnh <code>CommandInvoker</code> cho CTCache dùng <code>sealed interface</code> của Java 21 có ghi vết thực thi và hoàn tác <code>undoLast()</code> hai bước:</p>
<pre><code class="language-bash">java chay/jvc-11-2-pattern-cau-truc-hanh-vi/06-command-runnable-callable.java</code></pre>
<div class="out">=== 1. JDK Command: Runnable &amp; Callable decoupled from ExecutorService ===
  [Runnable] ran on cmd-worker
  [Callable] ran on cmd-worker
  Future&lt;?&gt; from Runnable.get() = null
  Future&lt;Integer&gt; from Callable = 7
  FutureTask(Runnable, result)  = ADAPTED_DONE

=== 2. CTCache Command Invoker with audit trail &amp; undo ===
  exec: SET theme=light -&gt; OK | store={theme=light}
  exec: SET theme=dark -&gt; OK | store={theme=dark}
  exec: DEL theme -&gt; DELETED(1) | store={}
  undo: DEL theme | store={theme=dark}
  undo: SET theme=dark | store={theme=light}</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên huỷ đăng ký listener hoặc phát sự kiện không giới hạn bộ đệm trong Observer.</strong> Mỗi khi một đối tượng sống ngắn (như kết nối WebSocket hay màn hình UI) đăng ký listener vào một publisher singleton sống suốt vòng đời ứng dụng mà quên gỡ/huỷ khi đóng, publisher giữ chặt tham chiếu mạnh mãi mãi — đó là kiểu rò rỉ bộ nhớ kinh điển (xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">Bài 12.4</a>). Luôn đi cặp <code>subscribe</code> với <code>Subscription.cancel()</code> trong khối đóng/<code>finally</code>, và luôn dùng bộ đệm có trần (<code>submit</code> hoặc <code>offer</code> kèm chính sách bỏ mục) thay vì hàng đợi vô hạn khi bên phát có thể nhanh hơn bên nhận.</p></div>

<h3>7. Ở công ty làm thế nào</h3>
<div class="callout warn"><p><strong>Tình huống gỡ lỗi thực tế ngoài đời — lỗi <code>ConcurrentModificationException</code> chập chờn lúc tuần tự hoá JSON:</strong> một dịch vụ danh mục sản phẩm viết bằng Spring Boot giữ một <code>ArrayList&lt;Product&gt; cachedProducts</code> trong RAM được tác vụ <code>@Scheduled</code> làm mới mỗi 5 phút, và phơi hàm <code>public List&lt;Product&gt; getAll() { return Collections.unmodifiableList(cachedProducts); }</code> vì tưởng thế là an toàn. Lúc ít tải mọi thứ chạy êm; tới đợt flash sale, các luồng Tomcat đang duyệt danh sách để xuất JSON đụng đúng lúc tác vụ nền chạy <code>cachedProducts.clear(); cachedProducts.addAll(fresh);</code>, bắn ra hàng loạt lỗi 500 với <code>ConcurrentModificationException</code>! Cách sửa chỉ tốn một dòng: đổi sang tham chiếu <code>volatile List&lt;Product&gt; cachedProducts = List.of();</code> rồi tráo nguyên bản chụp bất biến mới bằng <code>cachedProducts = List.copyOf(fresh);</code> — luồng đọc không cần khoá, không còn sửa chung dữ liệu.</p></div>
<ul>
  <li><strong>Đừng "chơi chữ" GoF quá tay trong Java hiện đại:</strong> trước khi tạo năm tệp lớp cho một cây Strategy hay Command, hãy hỏi xem các functional interface chuẩn (<code>Comparator</code>, <code>Function</code>, <code>Predicate</code>, <code>Runnable</code>, <code>Callable</code>) kèm lambda có giải gọn trong ba dòng không (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-1-lambda-ben-trong">Bài 6.1</a>).</li>
  <li><strong>Ưu tiên kết hợp hơn Template Method trong mã nghiệp vụ:</strong> <code>JdbcTemplate</code> của Spring hay <code>AQS</code>/<code>AbstractList</code> của JDK cần Template Method vì là khung thư viện dùng chung. Ở tầng service nghiệp vụ, truyền lambda Strategy/callback (như <code>TransactionTemplate.execute(status -&gt; ...)</code>) tránh được cây kế thừa giòn gãy và viết unit test rất nhẹ.</li>
  <li><strong>Ẩn lớp con AQS bên trong lớp bọc nghiệp vụ:</strong> hãy theo đúng quy ước của Doug Lea — đặt lớp con AQS lồng bên trong lớp đồng bộ (<code>CountDownLatch.Sync</code> là <code>private static final</code>; <code>ReentrantLock.Sync</code> là <code>abstract static</code> package-private cho <code>NonfairSync</code> và <code>FairSync</code> kế thừa) thay vì cho lớp công khai kế thừa thẳng AQS, để bên gọi không thể chạm nhầm hàm <code>release()</code> làm hỏng trạng thái.</li>
  <li><strong>Điểm đỏ khi review PR:</strong> trả ra <code>Collections.unmodifiableList</code> bọc một trường có thể đổi; truyền <code>Arrays.asList</code> vào hàm có gọi <code>add</code>/<code>remove</code>; xoá phần tử trong vòng <code>for-each</code>; quên bóc <code>InvocationTargetException</code> trong <code>InvocationHandler</code> tự viết; hoặc gắn listener đồng bộ gọi I/O mạng ngay trên luồng xử lý request nóng.</li>
</ul>
<div class="note-ct"><p><strong>Kết nối dự án CTCache (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-3-lab">Lab 11.3</a>):</strong> ở mốc thực hành Chương 11, bạn sẽ lắp ghép các mẫu này một cách tiết chế — bọc kho lưu CTCache bằng Decorator đo đạc/ghi log, điều phối lệnh TCP bằng đối tượng Command, cắm luật đẩy mục cũ bằng Strategy và phát sự kiện đẩy mục qua <code>Flow</code>.</p></div>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Fresher] Phân biệt Decorator, Adapter và Proxy bằng ví dụ lớp thật trong JDK — không đọc thuộc định nghĩa suông.</strong><br>
    <em>Câu trả lời mẫu:</em> Cả ba đều bọc một đối tượng khác nhưng ý định và interface khác nhau. <strong>Decorator</strong> giữ nguyên <em>cùng</em> interface để chồng thêm trách nhiệm lúc chạy (vd <code>BufferedInputStream</code>, <code>GZIPInputStream</code> kế thừa <code>FilterInputStream</code>, hoặc <code>Collections.unmodifiableList</code>). <strong>Adapter</strong> đổi interface A sang interface B để hai kiểu không khớp nói chuyện được (vd <code>InputStreamReader</code> đổi <code>InputStream</code> sang <code>Reader</code>, <code>Arrays.asList</code> đổi mảng sang <code>List</code> cố định cỡ, hay <code>Executors.RunnableAdapter</code> đổi <code>Runnable</code> sang <code>Callable</code>). <strong>Proxy</strong> giữ nguyên <em>cùng</em> interface để kiểm soát truy cập, kiểm toán hoặc lồng logic cắt ngang (vd <code>java.lang.reflect.Proxy</code>).<br>
    <em>Câu hỏi đào sâu "vì sao":</em> <code>Collections.unmodifiableList(list)</code> khác <code>List.copyOf(list)</code> ở điểm nào?<br>
    <em>Đáp án ngắn:</em> <code>unmodifiableList</code> là Decorator tạo <strong>góc nhìn sống (live view)</strong> trỏ vào danh sách gốc — sửa danh sách gốc sẽ lộ ra trên góc nhìn và có thể gây <code>ConcurrentModificationException</code>. <code>List.copyOf</code> trả về bản chụp bất biến tách biệt (và không sao chép nếu đầu vào vốn đã là danh sách bất biến không null thuộc <code>ImmutableCollections</code>).<br>
    <em>Lỗi trả lời hay gặp:</em> Đánh đồng Decorator với Proxy là "cùng chỉ là lớp bọc" mà không phân biệt ý định, hoặc tưởng <code>unmodifiableList</code> tạo bản sao mới.</li>

  <li><strong>[1–2 năm] Vì sao <code>Arrays.asList(arr)</code> hay nổ <code>UnsupportedOperationException</code> lúc chạy, và gọi <code>set()</code> trên nó có đổi mảng gốc không?</strong><br>
    <em>Câu trả lời mẫu:</em> <code>Arrays.asList(arr)</code> là một Adapter trả về lớp nội bộ cố định kích thước <code>java.util.Arrays$ArrayList</code> (kế thừa <code>AbstractList</code> mà không ghi đè <code>add</code>/<code>remove</code>), KHÔNG phải <code>java.util.ArrayList</code>. Nó bọc thẳng mảng gốc không sao chép, nên <code>set(i, v)</code> sửa trực tiếp <code>arr[i]</code> (và sửa mảng gốc cũng hiện ra trên list), còn các thao tác đổi kích thước như <code>add()</code> hay <code>remove()</code> sẽ ném <code>UnsupportedOperationException</code>.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> Chuyện gì xảy ra nếu gọi <code>Arrays.asList(new int[]{1, 2, 3})</code>?<br>
    <em>Đáp án ngắn:</em> Vì generics không nhận kiểu nguyên thuỷ, <code>T</code> bị suy diễn thành <code>int[]</code> — kết quả là một <code>List&lt;int[]&gt;</code> chỉ có đúng <strong>1 phần tử</strong> chứa cả mảng, chứ không phải <code>List&lt;Integer&gt;</code> có 3 phần tử!<br>
    <em>Lỗi trả lời hay gặp:</em> Tưởng <code>Arrays.asList</code> tạo ra <code>java.util.ArrayList</code> bình thường hoặc sao chép mảng ra vùng nhớ mới.</li>

  <li><strong>[1–2 năm / 3–4 năm] Vì sao JDK Dynamic Proxy (<code>java.lang.reflect.Proxy</code>) chỉ proxy được interface, nó khác CGLIB/subclass proxy thế nào và vì sao Spring gặp lỗi tự gọi (self-invocation)?</strong><br>
    <em>Câu trả lời mẫu:</em> Mọi lớp JDK Dynamic Proxy sinh lúc chạy đều đã kế thừa <code>java.lang.reflect.Proxy</code>. Do Java chỉ hỗ trợ đơn kế thừa lớp, lớp sinh ra chỉ có thể cài các interface (<code>implements CacheStore</code>) chứ không thể kế thừa lớp cụ thể — đó cũng là lý do <code>proxy instanceof InMemoryCacheStore</code> trả <code>false</code>. Ngược lại, CGLIB/ByteBuddy sinh một <em>lớp con</em> của lớp đích lúc chạy nên proxy được cả lớp không có interface, nhưng lại không proxy được lớp <code>final</code> hay ghi đè phương thức <code>final</code>/<code>private</code>. Ở cả hai cơ chế, proxy đều chặn lời gọi từ <em>bên ngoài</em>: khi một hàm trong lớp đích tự gọi <code>this.otherMethod()</code>, <code>this</code> là đối tượng thật chứ không phải proxy, nên tầng chặn (lớp bảo vệ/ghi log ở Demo 2 hay <code>@Transactional</code>/<code>@Cacheable</code> của Spring) bị đi vòng hoàn toàn.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> Trong <code>InvocationHandler</code> của JDK Dynamic Proxy, chuyện gì xảy ra nếu quên bóc <code>InvocationTargetException</code> khi gọi <code>method.invoke(target, args)</code>?<br>
    <em>Đáp án ngắn:</em> <code>InvocationTargetException</code> là ngoại lệ checked thường không khai báo trong <code>throws</code> của interface, nên runtime của proxy bọc nó thêm lần nữa thành <code>UndeclaredThrowableException</code> — giấu mất ngoại lệ thật (như <code>IllegalArgumentException</code>) khỏi khối <code>catch</code> của bên gọi. Luôn bắt <code>InvocationTargetException</code> rồi ném lại <code>e.getTargetException()</code>.<br>
    <em>Lỗi trả lời hay gặp:</em> Nói JDK Dynamic Proxy bọc được lớp cụ thể trực tiếp, kiểm tra proxy bằng so sánh chuỗi tên lớp kiểu <code>"$Proxy0"</code> thay vì <code>Proxy.isProxyClass</code>, hoặc tưởng dùng CGLIB sẽ hết bẫy self-invocation.</li>

  <li><strong>[1–2 năm] Vì sao xoá phần tử khỏi <code>ArrayList</code> trong vòng <code>for-each</code> ném <code>ConcurrentModificationException</code> — và tại sao có lúc nó lại KHÔNG ném ngoại lệ nào?</strong><br>
    <em>Câu trả lời mẫu:</em> Vòng <code>for-each</code> biên dịch thành <code>iterator()</code>, <code>hasNext()</code> và <code>next()</code>. <code>ArrayList.Itr</code> lưu <code>expectedModCount = modCount</code> và kiểm <code>modCount != expectedModCount</code> bên trong <code>next()</code>. Gọi trực tiếp <code>list.remove(x)</code> tăng <code>modCount</code> mà không cập nhật <code>expectedModCount</code>, nên lượt <code>next()</code> sau ném CME. Tuy nhiên, <code>hasNext()</code> chỉ kiểm <code>cursor != size</code> mà không kiểm <code>modCount</code>! Nếu bạn xoá đúng phần tử <em>áp chót</em> (vd <code>"B"</code> trong <code>["A", "B", "C"]</code>), <code>size</code> tụt về <code>2</code> trong khi <code>cursor</code> đang là <code>2</code>, nên <code>hasNext()</code> trả <code>false</code> — không ném ngoại lệ và âm thầm bỏ sót <code>"C"</code> (trong khi xoá <code>"A"</code> khỏi cùng danh sách đó có <code>cursor = 1 != 2</code> nên vẫn ném CME). Luôn dùng <code>Iterator.remove()</code> hoặc <code>removeIf()</code>.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> Iterator của <code>CopyOnWriteArrayList</code> và <code>ConcurrentHashMap</code> hành xử khác thế nào?<br>
    <em>Đáp án ngắn:</em> <code>CopyOnWriteArrayList</code> duyệt trên mảng bản chụp bất biến (không bao giờ CME, không thấy dữ liệu thêm sau, không hỗ trợ <code>it.remove()</code>); <code>ConcurrentHashMap</code> dùng iterator <strong>nhất quán yếu</strong> không ném CME và có thể thấy hoặc không thấy thay đổi đồng thời.<br>
    <em>Lỗi trả lời hay gặp:</em> Nghĩ CME chỉ xảy ra khi chạy đa luồng, hoặc khẳng định xoá trong <code>for-each</code> lúc nào cũng ném CME.</li>

  <li><strong>[3–4 năm] <code>AbstractQueuedSynchronizer</code> (AQS) dùng mẫu Template Method ra sao, và vì sao <code>tryAcquire</code> cùng <code>tryAcquireShared</code> không được khai báo <code>abstract</code>?</strong><br>
    <em>Câu trả lời mẫu:</em> AQS khoá toàn bộ phần máy móc đồng thời khó nhất — nối nút vào hàng đợi FIFO biến thể CLH, xoay chờ, <code>LockSupport.park</code>/<code>unpark</code>, xử lý interrupt và hạn chờ — bên trong các hàm khuôn mẫu <code>public final</code> (<code>acquire</code>, <code>release</code>, <code>acquireShared</code>, <code>releaseShared</code>). Lớp con như <code>ReentrantLock.Sync</code> hay <code>CountDownLatch.Sync</code> chỉ cần ghi đè các hàm móc <code>protected</code> nhỏ (<code>tryAcquire</code>/<code>tryRelease</code> hoặc bản shared) để thao tác trên biến <code>volatile int state</code> bằng CAS. Các hàm móc đó được cài mặc định ném <code>UnsupportedOperationException</code> thay vì để <code>abstract</code> để một khoá độc quyền không bị ép cài rỗng các hàm chế độ chia sẻ (và ngược lại).<br>
    <em>Câu hỏi đào sâu "vì sao":</em> Khi thiết kế một thư viện nội bộ dùng chung cho cả nhóm, bạn chọn giữa Template Method và Strategy thế nào?<br>
    <em>Đáp án ngắn:</em> Mặc định chọn <strong>Strategy</strong> (kết hợp + functional interface) vì bên gọi truyền lambda gọn, đổi được lúc chạy và không bị trói vào cây kế thừa. Chỉ chọn <strong>Template Method</strong> khi một vòng đời nhiều bước cố định sở hữu trạng thái <code>protected</code> hay bất biến chung (như <code>AQS.state</code> hoặc <code>AbstractList.modCount</code>) mà lớp con không được phép đảo thứ tự — và nên ẩn lớp con AQS trong lớp lồng không-public của lớp bọc (như <code>private static final CountDownLatch.Sync</code> hoặc <code>abstract static</code> package-private <code>ReentrantLock.Sync</code>).<br>
    <em>Lỗi trả lời hay gặp:</em> Nói lớp con ghi đè hàm <code>acquire()</code> (sai — nó là <code>final</code>) hoặc không giải thích được lý do các hàm móc ném <code>UnsupportedOperationException</code> thay vì là <code>abstract</code>.</li>

  <li><strong>[3–4 năm] Vì sao <code>java.util.Observable</code> bị đánh dấu lỗi thời từ JDK 9, và <code>java.util.concurrent.Flow</code> (JEP 266) giải quyết backpressure ra sao?</strong><br>
    <em>Câu trả lời mẫu:</em> <code>Observable</code> là lớp cụ thể (chiếm mất kế thừa đơn), có <code>protected setChanged()</code> cản trở kết hợp, thiếu generics, đẩy sự kiện đồng bộ trên luồng bên phát và không có backpressure. <code>java.util.concurrent.Flow</code> (JEP 266) đưa giao thức Reactive Streams bất đồng bộ (<code>Publisher</code>, <code>Subscriber</code>, <code>Subscription</code>, <code>Processor</code>) vào JDK: bên nhận chủ động báo sức tải qua <code>subscription.request(n)</code>, còn <code>SubmissionPublisher</code> giữ bộ đệm có trần theo từng bên nhận — chặn làm chậm bên phát với <code>submit()</code> hoặc bỏ mục khi bộ đệm đầy qua <code>onDrop</code> với <code>offer()</code> (số mục bị bỏ phụ thuộc tốc độ chạy giữa hai bên; chỉ bất biến <code>received + dropped == offered</code> luôn đúng).<br>
    <em>Câu hỏi đào sâu "vì sao":</em> <code>submit()</code> khác <code>offer()</code> thế nào khi bộ đệm đầy (và vì sao <code>submit()</code> có thể treo cả luồng gọi), và nếu bên nhận không gọi <code>request(n)</code> thì sao?<br>
    <em>Đáp án ngắn:</em> <code>submit()</code> chặn luôn luồng gọi phát sự kiện cho tới khi bộ đệm của bên nhận <em>chậm nhất</em> có chỗ trống (mặc định cỡ đệm <code>Flow.defaultBufferSize() == 256</code> chạy trên <code>ForkJoinPool.commonPool()</code>), nên một subscriber bị kẹt sẽ kéo treo cả producer; còn <code>offer()</code> không chặn vô hạn mà gọi hàm <code>onDrop</code> khi đầy và trả về số âm. Nếu bên nhận quên gọi <code>subscription.request(n)</code> trong <code>onSubscribe</code>, nhu cầu mãi bằng 0 và sẽ không có mục nào được giao tới <code>onNext</code>.<br>
    <em>Lỗi trả lời hay gặp:</em> Nhầm <code>Flow</code> là cả một framework reactive đầy đủ như Reactor/RxJava (thực ra nó chỉ là bộ SPI tối giản kèm <code>SubmissionPublisher</code>), quên gọi <code>subscription.request(n)</code> trong <code>onSubscribe</code>, hoặc chạy I/O chặn trong <code>onNext()</code> trên <code>ForkJoinPool.commonPool()</code> mặc định.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy <code>java chay/jvc-11-2-pattern-cau-truc-hanh-vi/01-decorator-and-adapter-jdk.java</code>, sau đó thêm thí nghiệm so sánh <code>Integer[]</code> với <code>int[]</code> qua <code>Arrays.asList(new int[]{1, 2, 3}).size()</code> và <code>Arrays.asList(new Integer[]{1, 2, 3}).size()</code> để thấy tận mắt kết quả <code>1</code> so với <code>3</code>.</li>
  <li>Chạy <code>java chay/jvc-11-2-pattern-cau-truc-hanh-vi/02-dynamic-proxy-ctcache.java</code>, rồi mở rộng <code>wrapWithGuardAndAudit</code> đo thêm thời gian thực thi bằng nano giây (<code>System.nanoTime()</code>) cho từng lời gọi đi qua proxy và in kèm vai trò người gọi.</li>
  <li>Chạy <code>java chay/jvc-11-2-pattern-cau-truc-hanh-vi/03-iterator-and-strategy-jdk.java</code>, rồi viết thêm chiến lược <code>Comparator&lt;CacheEntry&gt;</code> thứ ba sắp theo <code>sizeBytes</code> giảm dần rồi <code>hits</code> tăng dần mà không sửa một dòng nào trong <code>CacheEntry</code>.</li>
  <li>Chạy <code>java chay/jvc-11-2-pattern-cau-truc-hanh-vi/04-template-method-abstractlist-aqs.java</code>, rồi nâng cấp <code>SimpleMutex</code> thành khoá <strong>tái nhập (reentrant)</strong>: trong <code>tryAcquire</code>, nếu <code>getExclusiveOwnerThread() == Thread.currentThread()</code> thì tăng <code>state</code> (<code>setState(getState() + arg)</code>) và trả <code>true</code>; trong <code>tryRelease</code>, giữ nguyên bước kiểm tra chủ sở hữu, tính <code>int next = getState() - arg</code>, gọi <code>setExclusiveOwnerThread(null)</code> nếu <code>next == 0</code>, rồi <strong>luôn</strong> gọi <code>setState(next)</code> ngay sau đó (đặt <code>setState</code> sau <code>setExclusiveOwnerThread(null)</code> vì <code>state</code> là biến <code>volatile</code> và phép ghi nó là điểm công bố happens-before), và trả <code>next == 0</code>. Kiểm chứng bằng cách gọi <code>lock(); lock(); unlock(); unlock();</code> trên luồng A trong khi luồng B gọi <code>lock()</code> — xác nhận luồng A không tự deadlock và luồng B chỉ vào được sau lần <code>unlock()</code> thứ hai của luồng A!</li>
  <li>Chạy <code>java chay/jvc-11-2-pattern-cau-truc-hanh-vi/05-observer-flow-backpressure.java</code> và <code>06-command-runnable-callable.java</code>; ở Demo 5, thử bỏ dòng <code>subscription.request(batchSize)</code> trong <code>onSubscribe</code> để chứng kiến tận mắt 0 phần tử được đẩy khi chưa báo sức tải.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn tái hiện được <code>Arrays.asList(new int[]{1,2,3}).size() == 1</code>, thấy proxy in thời gian nano giây cho mỗi lệnh, biến <code>SimpleMutex</code> thành khoá tái nhập an toàn (luồng A qua được <code>lock()</code>/<code>unlock()</code> lồng nhau còn luồng B chờ đúng tới khi <code>state == 0</code>), và thấy <code>received=0</code> trong <code>Flow</code> khi bỏ <code>request()</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Decorator Pattern (mẫu trang trí)</span><span class="v">Bọc đối tượng dưới <em>cùng</em> interface để chồng thêm trách nhiệm lúc chạy (vd <code>BufferedInputStream</code>, <code>Collections.unmodifiableList</code>).</span></div>
  <div class="kv"><span class="k">Adapter Pattern (mẫu bộ chuyển đổi)</span><span class="v">Chuyển interface A sang interface B để hai kiểu không khớp nối được với nhau (vd <code>InputStreamReader</code>, <code>Arrays.asList</code>, <code>Executors.RunnableAdapter</code>).</span></div>
  <div class="kv"><span class="k">Dynamic Proxy (proxy động)</span><span class="v">Lớp sinh lúc chạy (vd <code>$Proxy0</code> hoặc <code>jdk.proxyN.$Proxy0</code>) cài các interface đích và đẩy mọi lời gọi qua một <code>InvocationHandler</code>.</span></div>
  <div class="kv"><span class="k">Fail-Fast Iterator (bộ duyệt báo lỗi nhanh)</span><span class="v">Bộ duyệt đối chiếu <code>modCount != expectedModCount</code> để phát hiện sửa đổi cấu trúc ở mức cố gắng tốt nhất (không phải cơ chế an toàn đa luồng).</span></div>
  <div class="kv"><span class="k">Strategy Pattern (mẫu chiến lược)</span><span class="v">Đóng gói các thuật toán thay thế được sau một interface chung (thường là <code>@FunctionalInterface</code> như <code>Comparator</code> hay <code>RejectedExecutionHandler</code>).</span></div>
  <div class="kv"><span class="k">Template Method (phương thức khuôn mẫu)</span><span class="v">Khoá bộ khung thuật toán bất biến ở lớp cha (vd <code>AQS.acquire</code>, <code>AbstractList</code>) và nhường các bước biến thiên cho hàm móc của lớp con.</span></div>
  <div class="kv"><span class="k">Backpressure (áp suất ngược — Flow API)</span><span class="v">Cơ chế báo nhu cầu (<code>Subscription.request(n)</code>) giúp bên nhận chậm điều tiết lượng mục bên phát nhanh được phép đẩy để tránh OOM.</span></div>
  <div class="kv"><span class="k">Command Pattern (mẫu mệnh lệnh)</span><span class="v">Đóng gói hành động thành đối tượng thực thụ (<code>Runnable</code>, <code>Callable</code> hoặc lệnh tự định nghĩa) để xếp hàng, hẹn giờ, ghi kiểm toán và hoàn tác.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Decorator vs Adapter vs Proxy:</strong> Decorator giữ nguyên interface để chồng tính năng (<code>FilterInputStream</code>, <code>Collections.unmodifiableList</code>); Adapter đổi interface A sang B (<code>Arrays.asList</code>, <code>InputStreamReader</code>, <code>Executors.RunnableAdapter</code>); Proxy giữ nguyên interface để kiểm soát truy cập, kiểm toán hoặc chặn lời gọi (<code>java.lang.reflect.Proxy</code>).</li>
  <li><strong>Cẩn thận bẫy lớp bọc:</strong> <code>Collections.unmodifiableList</code> là góc nhìn sống (hãy dùng <code>List.copyOf</code> để chụp bất biến); <code>Arrays.asList</code> cố định kích thước và dùng chung mảng gốc; <code>InvocationHandler</code> của Dynamic Proxy phải bóc <code>InvocationTargetException</code> và không chặn được lời gọi tự gọi <code>this.method()</code>.</li>
  <li><strong>Iterator &amp; Strategy:</strong> vòng <code>for-each</code> biên dịch thẳng sang <code>Iterator</code>, và <code>ArrayList.Itr.hasNext()</code> chỉ kiểm <code>cursor != size</code> nên xoá phần tử áp chót sẽ không ném CME mà âm thầm bỏ sót phần tử cuối. Dùng lambda cho các Strategy như <code>Comparator</code> và <code>RejectedExecutionHandler</code>.</li>
  <li><strong>Template Method trong JDK:</strong> <code>AbstractList</code> dựng đủ bộ hàm danh sách chỉ-đọc từ đúng <code>get()</code> và <code>size()</code>, còn <code>AbstractQueuedSynchronizer</code> khoá máy móc hàng đợi trong các hàm <code>final</code> và mở các móc <code>protected</code> (<code>tryAcquire*</code>/<code>tryRelease*</code>) mặc định ném <code>UnsupportedOperationException</code>.</li>
  <li><strong>Observer có backpressure (JEP 266):</strong> <code>java.util.Observable</code> bị lỗi thời từ JDK 9; <code>java.util.concurrent.Flow</code> cùng <code>SubmissionPublisher</code> bổ sung cơ chế kéo nhu cầu bất đồng bộ <code>request(n)</code> với bộ đệm có trần (<code>submit</code> chặn phanh; <code>offer</code> bỏ mục khi bộ đệm đầy — số lượng bị bỏ phụ thuộc tốc độ chạy, chỉ bất biến <code>received + dropped == offered</code> luôn đúng).</li>
  <li><strong>Command trong JDK:</strong> <code>Runnable</code> và <code>Callable&lt;V&gt;</code> tách định nghĩa việc khỏi cách chạy trong <code>ExecutorService</code>, được ghép nối bên trong qua <code>FutureTask</code> và <code>Executors.RunnableAdapter</code>.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/io/package-summary.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.io (FilterInputStream &amp; InputStreamReader)</span><span class="lc-sub">Tài liệu chính thức về cây Decorator của I/O cổ điển và các lớp Adapter chuyển đổi giữa byte stream và character stream.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/Proxy.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.lang.reflect.Proxy &amp; InvocationHandler</span><span class="lc-sub">Quy chuẩn chính thức về sinh lớp proxy động, ngoại lệ UndeclaredThrowableException và hàm InvocationHandler.invokeDefault.</span></span>
</a>
<a class="link-card" href="https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/ArrayList.java" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn OpenJDK — java.util.ArrayList (Itr &amp; modCount)</span><span class="lc-sub">Đọc trực tiếp mã nguồn ArrayList.Itr.hasNext(), next(), remove() và checkForComodification() trong OpenJDK.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/AbstractQueuedSynchronizer.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — AbstractQueuedSynchronizer (AQS)</span><span class="lc-sub">Đặc tả chính thức của Doug Lea về các hàm móc Template Method (tryAcquire, tryRelease, tryAcquireShared) và cách tự viết công cụ đồng bộ.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/266" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">JEP 266 — More Concurrency Updates (Flow API)</span><span class="lc-sub">Trang JEP chính thức giới thiệu java.util.concurrent.Flow và SubmissionPublisher cho luồng Observer bất đồng bộ có backpressure từ JDK 9.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/Executors.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.util.concurrent.Executors</span><span class="lc-sub">Tài liệu chính thức của Executors.callable(Runnable, T) — bộ chuyển đổi từ Command Runnable sang Callable.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.3 — 🧪 Lab 11: JDK Design Patterns in Action + Milestone 11|||11.3 — 🧪 Lab 11: Mẫu thiết kế trong JDK + Mốc dự án 11",
      slug: "jvc-11-3-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 11: xử lý ba phiếu thực chiến tại VeloPay Gateway về Static Factory/Builder/Flyweight/Singleton (JEP 390, Reflection, Deserialization), Decorator/Adapter/Dynamic Proxy (bẫy live view, InvocationTargetException, tự gọi), Iterator/Strategy/Template Method (AbstractList & AQS)/Flow backpressure/Command — rồi hoàn thiện Mốc dự án 11 kiến trúc hoá CTCache sạch mẫu thiết kế.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.3 · Lab &amp; Project Milestone 11</span>
<h2>Three JDK design-pattern incidents from VeloPay Gateway — then refactor CTCache with clean patterns for Milestone 11</h2>
<p class="lead">Memorizing GoF class diagrams rarely saves you when a teammate locks on <code>Integer.valueOf(12)</code>, exposes a mutable list through <code>Collections.unmodifiableList</code>, forgets to unwrap <code>InvocationTargetException</code> in a Dynamic Proxy, or silently skips the last transaction during a <code>for-each</code> removal. In this lab you reproduce and fix three Java 21 production tickets from <strong>VeloPay Gateway</strong> spanning Lessons 11.1 and 11.2, then complete <strong>Project Milestone 11</strong> by giving <strong>CTCache</strong> a clean, extensible pattern architecture backed by real JDK 21 runs.</p>

<div class="callout ok"><p>↪ Already covered elsewhere on this site (quick recap, not re-taught here): SOLID fundamentals appear in <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-n2-1-solid">PRO192 N2.1</a>; introductory immutable invoices, static factories, and builders appear in <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs4-on">PRO192 CS.4</a>; beginner GoF exercises on CT Library appear in <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs7-on">PRO192 CS.7</a>; and Spring Boot CGLIB/<code>@Transactional</code> proxies with <code>CVE-2025-41248</code> appear in <a href="/courses/spring-boot/learn?lessonSlug=sb-3-5-proxy-aop">Spring Boot 3.5</a>. This lab synthesizes <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">Lesson 11.1</a> and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">Lesson 11.2</a> using all-new <strong>VeloPay Gateway</strong> tickets, real <code>javac</code> JEP 390 warnings, <code>javap</code> bytecode, OpenJDK 21 source excerpts, and <strong>CTCache Milestone 11</strong>.</p></div>

<h3>🎯 Scenario: VeloPay Gateway, week 11 of your Java backend internship</h3>
<p>Picture a Vietnamese merchant payout and e-wallet settlement gateway processing thousands of transfers per minute. Every day its codebase relies on the exact design patterns built into JDK 21: a <strong>Builder</strong> works like a custom order slip validated once at the counter before entering the kitchen; a <strong>Flyweight</strong> works like reusable library passes instead of printing 200,000 fresh plastic cards; a <strong>Decorator</strong> adds bubble-wrap and a tamper-evident seal while keeping the exact same box interface; an <strong>Adapter</strong> works like a 3-prong to 2-prong travel plug bridging two incompatible sockets; a <strong>Dynamic Proxy</strong> acts as a reception desk checking badges before forwarding visitors; a <strong>Template Method</strong> is a pre-printed bank form whose steps are fixed while subclasses fill in only the blank boxes; and the <strong>Flow API</strong> acts like a conveyor belt with a "send 1 more" pull button so a slow worker never gets buried.</p>
<p>Before a major settlement release at <strong>VeloPay Gateway</strong>, security and code review flagged three real defects across creational, structural, and behavioural patterns. Your senior mentor hands you <strong>three self-contained Java 21 reproduction tickets</strong> in <code>chay/jvc-11-3-lab/</code> (pure JDK 21, zero external dependencies). Follow the four-step engineering cycle: <strong>predict the failure → run and collect real JDK 21 outputs (<code>javac</code> JEP 390, <code>javap</code>, live runs) → tie root causes to OpenJDK 21 source → verify the hardened fix</strong>.</p>
<div class="callout warn"><p><strong>Reading on the web without local files?</strong> You do not need any external build tool — just JDK 21 (and optional Node.js for the comparison). Run <code>mkdir -p chay/jvc-11-3-lab</code> on your machine, attempt each ticket yourself from the requirements and hints below, and whenever you want the complete runnable files (<code>01-…java</code> through <code>05-…js</code> plus <code>chay.sh</code>), copy them verbatim from the <strong>Complete runnable files</strong> block in <em>Reference solutions</em> near the bottom of this page and run each file directly with <code>java chay/jvc-11-3-lab/&lt;file&gt;.java</code>.</p></div>

<h3>✅ Required deliverables (Lab section)</h3>
<ol>
  <li>Reproduce and fix <strong>Ticket 1 (Creational — Lesson 11.1)</strong>: build an immutable validated <code>PaymentRouteConfig.Builder</code> using <code>List.copyOf</code> (proving zero-copy when input is already immutable) and a sealed Static Factory <code>SettlementBatch.of</code>; measure <code>FeeTierFlyweight</code> pooling on 200,000 references; reproduce the <strong>JEP 390</strong> lock collision on <code>Integer.valueOf(12)</code> (plus <code>-XX:AutoBoxCacheMax=500</code> and real <code>javac</code> JEP 390 <code>[synchronization]</code> warnings); and prove how Reflection and Deserialization clone <code>NaiveBatchSeqHolder</code> into duplicate batch IDs (<code>1001 vs 1001</code>) before hardening with <code>HardenedBatchSeqHolder</code> and <code>EnumBatchSeq</code> (verified by <code>javap -p -c</code> and 8-thread stress).</li>
  <li>Reproduce and fix <strong>Ticket 2 (Structural — Lesson 11.2)</strong>: stack I/O Decorators (<code>ByteArrayOutputStream</code> → <code>GZIPOutputStream</code> → <code>BufferedOutputStream</code> → custom <code>Crc32AuditOutputStream</code>) and read back through an <code>InputStreamReader(UTF_8)</code> Adapter proving Vietnamese UTF-8 byte length differs from char length; prove the <code>Collections.unmodifiableList</code> live-view mutation leak vs <code>List.copyOf</code> and the <code>Arrays.asList</code> write-through/<code>add()</code> trap; and fix the Dynamic Proxy defects on <code>PayoutGateway</code> (unwrap <code>InvocationTargetException</code> to avoid <code>UndeclaredThrowableException</code>, close the self-invocation RBAC bypass both with a <strong>default-deny</strong> proxy blocking direct <code>batchPayout()</code> calls and by removing <code>batchPayout()</code> from the gateway interface into <code>BatchPayoutCoordinator</code>, and use <code>method.invoke(target, args)</code> on target-backed proxies so <code>@Override</code> on interface <code>default</code> methods is preserved — reserving <code>InvocationHandler.invokeDefault</code> for targetless proxies).</li>
  <li>Reproduce and fix <strong>Ticket 3 (Behavioural — Lesson 11.2)</strong>: reproduce the <code>ArrayList.Itr</code> penultimate-element removal trap where removing <code>"TX-2"</code> inside <code>for-each</code> throws <em>no</em> <code>ConcurrentModificationException</code> yet silently skips <code>"TX-3"</code>; chain multi-key <code>Comparator</code> Strategies and hot-swap <code>ThreadPoolExecutor</code> rejection policies; implement Template Method subclasses on both <code>AbstractList</code> (<code>ZeroCopyBatchSlice</code>) and <code>AbstractQueuedSynchronizer</code> (<code>SettlementPermitGate</code> enforcing <code>peakActive=2</code> across 6 threads with <code>acquire()</code> placed safely <em>before</em> <code>try/finally release()</code>); contrast <code>SubmissionPublisher.submit()</code> (0 drops) vs <code>offer()</code> (non-blocking overflow drop) with a pull-backpressure <code>Flow.Subscriber</code>; and run a <code>LedgerCommandInvoker</code> with <code>Executors.callable</code> (<code>RunnableAdapter</code>), <code>FutureTask</code>, and <code>undoLast()</code>.</li>
  <li>Complete <strong>Project Milestone 11</strong>: refactor <strong>CTCache</strong> (or your registered project topic) into a pattern-clean, extensible architecture combining immutable <code>CacheOptions.Builder</code>, <code>NamespaceMeta</code> Flyweight, <code>SystemClockSingleton</code> Enum, swappable <code>LRU</code>/<code>LFU</code> <code>Comparator</code> Strategy, stackable <code>MetricsCacheDecorator</code> + <code>PayloadGuardDecorator</code>, <code>LegacyMapAdapter</code>, default-deny RBAC + exception-unwrapping Dynamic Proxy, Template Method <code>AbstractCacheCommand</code> with single-threaded demo <code>undo()</code>, and non-blocking <code>Flow</code> audit publishing.</li>
</ol>

<h3>🧭 Triage workflow and three-ticket map</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Predict the pattern bug</span><span class="lz-d">Before running each ticket, predict which call collides on a cached monitor, which view leaks writes, and which loop silently drops an item.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Capture JDK 21 evidence</span><span class="lz-d">Collect real outputs from <code>javac</code> JEP 390 warnings, <code>javap -p -c</code>, <code>-XX:AutoBoxCacheMax=500</code>, and all three VeloPay ticket runners.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Trace OpenJDK 21 source</span><span class="lz-d">Map each behavior directly to <code>ImmutableCollections</code>, <code>IntegerCache</code>, <code>Executors.RunnableAdapter</code>, <code>ArrayList.Itr</code>, <code>AbstractList</code>, and <code>AQS</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Refactor CTCache cleanly</span><span class="lz-d">Apply only the patterns that solve real axes of change in Milestone 11, verify every output, and confirm zero leftover processes in <code>jps</code>.</span></div>
</div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Ticket 1 · Creational Hardening: Builder, Static Factory, Flyweight &amp; Singleton (Lesson 11.1)</div><div class="lz-nsub">Validated immutable Builder + <code>List.copyOf</code>, sealed Static Factory, Flyweight pool vs JEP 390 lock collision on <code>Integer.valueOf(12)</code>, and Singleton attacks (Reflection, Deserialization, 8-thread stress).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ticket 2 · Structural Traps: Decorator, Adapter &amp; Dynamic Proxy (Lesson 11.2)</div><div class="lz-nsub"><code>Crc32AuditOutputStream</code> + <code>GZIP</code> + <code>InputStreamReader</code> UTF-8, <code>unmodifiableList</code> live-view leak vs <code>List.copyOf</code>, <code>Arrays.asList</code> trap, and Dynamic Proxy exception unwrapping, default-deny + removing <code>batchPayout</code> self-invocation, and target-backed <code>invoke(target)</code> vs targetless <code>invokeDefault</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ticket 3 · Behavioural Mastery: Iterator, Strategy, Template Method, Flow &amp; Command (Lesson 11.2)</div><div class="lz-nsub">Penultimate-element skip in <code>for-each</code>, chained <code>Comparator</code> + hot-swapped pool rejection, <code>AbstractList</code> + AQS <code>SettlementPermitGate</code>, <code>SubmissionPublisher</code> <code>submit()</code> vs <code>offer()</code>, and <code>Command</code> undo + <code>FutureTask</code>.</div></div></div>
</div>

<h3>▶️ Ticket 1 — "Unrelated fraud and payout threads stalled each other on tier 12, and a snapshot restore cloned our batch ID Singleton"</h3>
<p><strong>What happened:</strong> Three creational-pattern flaws surfaced together during VeloPay's load test. First, route configurations were constructed with mutable lists and unchecked timeouts — allowing a caller to append an untrusted rail after creation. Second, an engineer locked per merchant tier with <code>synchronized (Integer.valueOf(12))</code>: because <code>IntegerCache</code> reuses the exact same Flyweight object for <code>-128..127</code> across the entire JVM, the completely unrelated <code>velopay-fraud</code> thread stalled behind <code>velopay-payout</code> for ~126 ms! Third, <code>NaiveBatchSeqHolder</code> implemented <code>Serializable</code> without <code>readResolve()</code> and had no constructor guard: when a cluster state restore deserialized a snapshot (or a diagnostic library called its private constructor reflectively), a <em>second</em> Singleton instance appeared and issued duplicate settlement batch ID <code>1001</code>. <em>What if</em> an attacker sends crafted serialized bytes to an unprotected Java deserialization endpoint? Beyond cloning Singletons, famous gadget chains in Apache Commons Collections (presented by Frohoff and Lawrence in 2015) turned raw Java deserialization into Remote Code Execution — which is why JDK 9 added JEP 290 and JDK 17 added JEP 415 deserialization filters, and why modern services avoid Java native serialization altogether.</p>
<p>Run <code>01-phieu1-creational-flyweight-builder-singleton.java</code> with default flags, then with <code>-XX:AutoBoxCacheMax=500</code>, and inspect the <code>javap</code> bytecode of <code>EnumBatchSeq</code>:</p>
<pre><code class="language-java">// Excerpt from chay/jvc-11-3-lab/01-phieu1-creational-flyweight-builder-singleton.java
// Hardened Holder: blocks Reflection even before getInstance() &amp; preserves identity on Deserialization
static final class HardenedBatchSeqHolder implements Serializable {
    private static final long serialVersionUID = 1L;
    private final AtomicInteger seq = new AtomicInteger(2000);

    private HardenedBatchSeqHolder() {
        if (Holder.INSTANCE != null) {
            throw new IllegalStateException("Cam tao ban sao Singleton qua Reflection!");
        }
    }

    private static final class Holder {
        static final HardenedBatchSeqHolder INSTANCE = new HardenedBatchSeqHolder();
    }

    static HardenedBatchSeqHolder getInstance() { return Holder.INSTANCE; }
    private Object readResolve() { return Holder.INSTANCE; }
}

// Recommended in Effective Java: Enum Singleton — JVM blocks Reflection &amp; Deserialization cloning natively
enum EnumBatchSeq {
    INSTANCE;
    private final AtomicInteger seq = new AtomicInteger(3000);
    int nextBatchId() { return seq.incrementAndGet(); }
}</code></pre>
<pre><code class="language-bash">java chay/jvc-11-3-lab/01-phieu1-creational-flyweight-builder-singleton.java
java -XX:AutoBoxCacheMax=500 chay/jvc-11-3-lab/01-phieu1-creational-flyweight-builder-singleton.java
javac -Xlint:synchronization -d chay/jvc-11-3-lab/build chay/jvc-11-3-lab/01-phieu1-creational-flyweight-builder-singleton.java
javap -p -c 'chay/jvc-11-3-lab/build/Phieu1CreationalFlyweightBuilderSingleton$EnumBatchSeq.class'</code></pre>
<div class="out">chay/jvc-11-3-lab/01-phieu1-creational-flyweight-builder-singleton.java:254: warning: [synchronization] attempt to synchronize on an instance of a value-based class
            synchronized (lock12) {
            ^
chay/jvc-11-3-lab/01-phieu1-creational-flyweight-builder-singleton.java:263: warning: [synchronization] attempt to synchronize on an instance of a value-based class
            synchronized (unrelated12) {
            ^
2 warnings
=== PHAN A: BUILDER BAT BIEN &amp; STATIC FACTORY ===
[BUILDER-OK] route=VP-DOMESTIC, timeoutMs=2500, railsSauKhiSuaInput=[NAPAS_247, CITAD]
[LIST-COPY-ZERO-ALLOC] immutableInput == cfg2.fallbackRails? true
[BUILDER-VALIDATE] chan cau hinh sai: timeoutMs phai trong [100, 30000]: 50
[STATIC-FACTORY] b0=EmptyBatch, b1=SingleBatch, b3=MultiBatch (totalVnd=600000)

=== PHAN B: FLYWEIGHT MEMORY &amp; BAY KHOA JEP 390 ===
[FLYWEIGHT-POOL] totalRefs=200000, distinctInPool=6, approxUnsharedKB=5545, approxFlyweightKB=784, keepAliveCheck=20
[JEP390-LOCK-COLLISION] 12==12? true, 300==300? false, fraudBlockedByPayoutMs=126 ms

=== PHAN C: TAN CONG SINGLETON (REFLECTION, DESERIALIZATION, 8 LUONG) ===
[NAIVE-HOLDER]    reflSame=false, deserSame=false, dupBatchId=1001 vs 1001
[HARDENED-HOLDER] refl=BLOCKED(IllegalStateException), deserSame=true
[ENUM-SINGLETON]  refl=BLOCKED(IllegalArgumentException: Cannot reflectively create enum objects), deserSame=true
[CONCURRENCY-8T]  hardenedDistinct=1, enumDistinct=1</div>
<div class="out">[JEP390-LOCK-COLLISION] 12==12? true, 300==300? true, fraudBlockedByPayoutMs=127 ms</div>
<div class="out">final class Phieu1CreationalFlyweightBuilderSingleton$EnumBatchSeq extends java.lang.Enum&lt;Phieu1CreationalFlyweightBuilderSingleton$EnumBatchSeq&gt; {
  public static final Phieu1CreationalFlyweightBuilderSingleton$EnumBatchSeq INSTANCE;
…
  private Phieu1CreationalFlyweightBuilderSingleton$EnumBatchSeq();
…
  static {};
    Code:
       0: new           #1                  // class Phieu1CreationalFlyweightBuilderSingleton$EnumBatchSeq
       3: dup
       4: ldc           #39                 // String INSTANCE
       6: iconst_0
       7: invokespecial #40                 // Method "&lt;init&gt;":(Ljava/lang/String;I)V
      10: putstatic     #3                  // Field INSTANCE:LPhieu1CreationalFlyweightBuilderSingleton$EnumBatchSeq;</div>
<p><strong>What to read in that <code>javap</code> output:</strong> Notice three concrete proofs from the bytecode. First, the class compiles to <code>final class ... extends java.lang.Enum</code> with a <code>private</code> constructor — so no subclass can extend it, external callers cannot call <code>new</code>, and <code>Constructor.newInstance</code> explicitly rejects enum types. Second, <code>INSTANCE</code> is created inside the class static initializer <code>static {}</code> (<code>&lt;clinit&gt;</code>) via <code>new</code> → <code>dup</code> → <code>invokespecial "&lt;init&gt;"</code> → <code>putstatic INSTANCE</code>. Third, under <strong>JLS §12.4.2</strong> (Detailed Initialization Procedure), the JVM holds a class-initialization lock while running <code>&lt;clinit&gt;</code>, guaranteeing it executes <em>at most once</em> and that every thread reading <code>INSTANCE</code> afterward safely observes the fully constructed object (including its <code>seq</code> field) without any manual <code>synchronized</code> or <code>volatile</code> double-checked locking.</p>
<p class="note-ct">Measured on the authoring machine (OpenJDK 21.0.9, macOS arm64, 10 cores — approximate heap deltas via <code>Runtime</code> and exact block milliseconds will vary on your machine; treat <code>5545 KB</code> vs <code>784 KB</code> as an approximate directional estimate, not an exact JOL object-size measurement). Notice that with <code>-XX:AutoBoxCacheMax=500</code>, <code>300==300</code> flipped from <code>false</code> to <code>true</code> because <code>IntegerCache.high</code> expanded to 500!</p>
<p>Read every proof in that run: (1) <code>PaymentRouteConfig.Builder</code> rejected <code>timeoutMs=50</code> immediately in <code>build()</code>, defensively insulated <code>cfg</code> from <code>mutableInput.add("UNTRUSTED_RAIL")</code>, and returned the <em>exact same reference</em> (<code>immutableInput == cfg2.fallbackRails? true</code>) when passed an immutable <code>List.of(...)</code>; (2) <code>SettlementBatch.of(...)</code> hid three specialized implementations (<code>EmptyBatch</code>, <code>SingleBatch</code>, <code>MultiBatch</code>) behind one interface; (3) pooling 200,000 references into 6 Flyweight objects dropped approximate retained memory from <code>5545 KB</code> to <code>784 KB</code>, while locking on <code>Integer.valueOf(12)</code> triggered <strong>two real JEP 390 compiler warnings</strong> (enabled by default even on plain <code>java File.java</code>!) and forced <code>velopay-fraud</code> to wait <code>126 ms</code> behind <code>velopay-payout</code>; and (4) <code>NaiveBatchSeqHolder</code> broke under both Reflection and Deserialization (<code>dupBatchId=1001 vs 1001</code>), whereas <code>HardenedBatchSeqHolder</code> and <code>EnumBatchSeq</code> blocked both attacks and yielded <code>distinct=1</code> across 8 colliding threads.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Locking on Flyweights / value-based classes (JEP 390) or assuming <code>-XX:AutoBoxCacheMax</code> applies to <code>Long</code>/<code>Short</code>.</strong> Never write <code>synchronized (Integer.valueOf(id))</code>, <code>synchronized (String.intern())</code>, or <code>synchronized (flyweight)</code>: unrelated code sharing the same cached identity will silently serialize or even deadlock! Use a dedicated private lock object (or a striped lock map / <code>ConcurrentHashMap</code> key lock). Also remember from <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">Lesson 11.1</a> that JLS §5.1.7 only guarantees a minimum identity range (and permits wider caching); it is the <strong>OpenJDK implementation</strong> that fixes the caches of <code>Long</code>, <code>Short</code>, <code>Byte</code>, and <code>Character</code>, while <code>-XX:AutoBoxCacheMax</code> affects only <code>IntegerCache</code>.</p></div>

<h3>▶️ Ticket 2 — "Signed payout batches got mutated after export, and an INTERN role bypassed our Dynamic Proxy RBAC guard"</h3>
<p><strong>What happened:</strong> VeloPay's audit exporter and payout proxy hit three classic structural-pattern failures. First, the exporter returned <code>Collections.unmodifiableList(backing)</code> believing it was an immutable snapshot; a downstream job appended <code>"TX-999-TAMPERED"</code> to <code>backing</code>, which immediately bled into the supposedly read-only view! Meanwhile, an engineer wrapped a <code>String[]</code> rail array with <code>Arrays.asList(rails)</code>, unaware that <code>set()</code> writes straight back into the array and <code>add()</code> throws <code>UnsupportedOperationException</code>. Second, VeloPay's hand-written <code>java.lang.reflect.Proxy</code> forgot to unwrap <code>InvocationTargetException</code> — converting their checked domain exception <code>InsufficientBalanceException</code> into an ugly <code>UndeclaredThrowableException</code> so callers' <code>catch (InsufficientBalanceException)</code> blocks never ran! Third, <code>CorePayoutGateway.batchPayout()</code> called <code>this.transfer(...)</code> internally: because <code>this</code> points to the raw target object instead of <code>$Proxy0</code>, an <code>INTERN</code> user calling <code>batchPayout()</code> completely bypassed the <code>ADMIN</code>-only RBAC check on <code>transfer()</code> and disbursed 100,000 VND! <em>What if</em> this exact self-invocation bug sits on a live payout endpoint? Any authenticated low-privilege account can invoke the batch route to trigger privileged transfers without a single audit denial log.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Buggy call</span><span class="lz-t"><code>INTERN → $Proxy0.batchPayout()</code></span><span class="lz-d">Allow-by-default proxy only checks <code>"transfer"</code>, so <code>"batchPayout"</code> slips straight into <code>target.batchPayout()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bypass!</span><span class="lz-t"><code>this.transfer("M-HACK")</code></span><span class="lz-d">Inside <code>CorePayoutGateway</code>, <code>this</code> is the raw target — NOT <code>$Proxy0</code>. Adding a coordinator alone does NOT close this if <code>batchPayout()</code> stays exposed!</span></div>
  <div class="lz-step"><span class="lz-k">Defense 1</span><span class="lz-t">Default-deny proxy</span><span class="lz-d">Allowlist only safe metadata/<code>Object</code> methods (<code>PUBLIC_METHODS</code>); every other call — including direct <code>proxy.batchPayout()</code> — requires <code>ADMIN</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Defense 2</span><span class="lz-t"><code>TransferGateway</code> + Coordinator</span><span class="lz-d">Remove <code>batchPayout()</code> from the gateway interface &amp; target completely and move batching into <code>BatchPayoutCoordinator</code> calling <code>proxy.transfer()</code>.</span></div>
</div>

<p>Run <code>chay/jvc-11-3-lab/02-phieu2-decorator-adapter-proxy.java</code> to verify the Decorator/Adapter stack, the live-view leak, default-deny blocking direct <code>INTERN</code> calls to <code>batchPayout()</code>, removing <code>batchPayout()</code> into <code>BatchPayoutCoordinator</code>, exception unwrapping, and target-backed <code>method.invoke(target, a)</code> vs targetless <code>InvocationHandler.invokeDefault</code>:</p>
<pre><code class="language-java">// Excerpt from chay/jvc-11-3-lab/02-phieu2-decorator-adapter-proxy.java
// 1) Target-backed default-deny Proxy: blocks direct batchPayout() AND preserves @Override on gatewayVersion()!
static final Set&lt;String&gt; PUBLIC_METHODS = Set.of("gatewayVersion", "toString", "hashCode", "equals");

PayoutGateway defaultDenyProxy = (PayoutGateway) Proxy.newProxyInstance(
        PayoutGateway.class.getClassLoader(),
        new Class&lt;?&gt;[]{PayoutGateway.class},
        (proxy, method, a) -&gt; {
            if (!PUBLIC_METHODS.contains(method.getName()) &amp;&amp; !"ADMIN".equals(CURRENT_ROLE.get())) {
                auditLog.add("DENY:" + CURRENT_ROLE.get() + ":" + method.getName());
                throw new SecurityException("Role " + CURRENT_ROLE.get()
                        + " bi chan o Proxy (default-deny: " + method.getName() + ")!");
            }
            try {
                // Proxy WITH a target: method.invoke(target, a) runs @Override gatewayVersion()
                // (or falls back to interface default if not overridden). Do NOT short-circuit to invokeDefault!
                Object result = method.invoke(target, a);
                auditLog.add("OK:" + CURRENT_ROLE.get() + ":" + method.getName());
                return result;
            } catch (InvocationTargetException e) {
                auditLog.add("ERR:" + CURRENT_ROLE.get() + ":" + e.getTargetException().getClass().getSimpleName());
                throw e.getTargetException(); // unwrap so caller catches InsufficientBalanceException!
            }
        });

// 2) Targetless stub Proxy (no concrete target object): THIS is when InvocationHandler.invokeDefault (JDK 16+) is needed!
PayoutGateway targetlessStub = (PayoutGateway) Proxy.newProxyInstance(
        PayoutGateway.class.getClassLoader(),
        new Class&lt;?&gt;[]{PayoutGateway.class},
        (proxy, method, a) -&gt; {
            if (method.isDefault()) {
                return InvocationHandler.invokeDefault(proxy, method, a);
            }
            throw new UnsupportedOperationException("Stub khong co target cho " + method.getName());
        });</code></pre>
<pre><code class="language-bash">java chay/jvc-11-3-lab/02-phieu2-decorator-adapter-proxy.java</code></pre>
<div class="out">=== PHAN A: DECORATOR CHONG TANG, ADAPTER &amp; BAY LIVE VIEW ===
[DECORATOR+ADAPTER] chars=95, utf8Bytes=114, gzipBytes=118, auditBytes=114, crc32=1589ceda, exactMatch=true
[LIVE-VIEW-TRAP] unmodifiableList=[TX-101, TX-102, TX-999-TAMPERED] (size=3) vs List.copyOf=[TX-101, TX-102] (size=2)
[ARRAYS-AS-LIST] class=java.util.Arrays$ArrayList, backingArray[0]=NAPAS_247, add()=UnsupportedOperationException

=== PHAN B: DYNAMIC PROXY — CAC BAY &amp; BAN SUA CHUAN ===
[BUGGY-PROXY-EXC] BI BIEN THANH UndeclaredThrowableException -&gt; cause=InvocationTargetException -&gt; root=InsufficientBalanceException
[BUGGY-SELF-INVOCATION] role=INTERN vuot RBAC thanh cong: [PAID:M-HACK:100000]
[FIXED-PROXY-DEFAULT] targetBacked=VeloPay-GW/2.1-core (giu @Override), targetlessStub=VeloPay-GW/2.1-default (invokeDefault JDK 16+)
[FIXED-PROXY-EXC] bat dung domain exception: InsufficientBalanceException (So du khong du cho M-02: can 900000, con 400000)
[FIXED-PROXY-DIRECT-DENY] Role INTERN bi chan o Proxy (default-deny: batchPayout)!
[FIXED-COORDINATOR] chan thanh cong: Role INTERN bi chan o Proxy (default-deny: transfer)!
[FIXED-AUDIT-LOG] [OK:INTERN:gatewayVersion, ERR:ADMIN:InsufficientBalanceException, DENY:INTERN:batchPayout, DENY:INTERN:transfer]</div>
<p class="note-ct">Measured on the authoring machine (OpenJDK 21.0.9, macOS arm64, 10 cores — deterministic output across machines). Notice a great real-world detail in Part A: 95 Vietnamese characters encoded to <code>114</code> UTF-8 bytes, and because GZIP adds header/footer metadata, compressing a tiny 114-byte string actually produced <code>118</code> bytes — proving why compression Decorators only pay off on larger payloads!</p>
<p>Notice how every structural pattern has a distinct intent: <code>Crc32AuditOutputStream</code> (Decorator — extending <code>FilterOutputStream</code> and overriding the bulk <code>write(byte[], int, int)</code> method to avoid slow byte-by-byte writes) adds live checksum auditing while staying an <code>OutputStream</code>; <code>InputStreamReader</code> and <code>Arrays.asList</code> (Adapters) translate between incompatible interfaces (bytes ↔ chars, array ↔ fixed-size <code>List</code>); and the Protection + Audit Proxy controls access cleanly. Pay close attention to two critical proxy lessons proved in the output above:</p>
<ul>
  <li><strong>Adding <code>BatchPayoutCoordinator</code> alone is NOT enough:</strong> if <code>PayoutGateway</code> still exposes <code>batchPayout()</code> and the proxy only blocks <code>"transfer"</code>, an <code>INTERN</code> can still call <code>proxy.batchPayout()</code> directly and slip through <code>this.transfer()</code>! The complete fix combines (1) making the proxy <strong>default-deny</strong> (allowlisting only safe metadata/<code>Object</code> methods so direct <code>defaultDenyProxy.batchPayout()</code> fails immediately with <code>[FIXED-PROXY-DIRECT-DENY]</code>) and (2) removing <code>batchPayout()</code> from the refactored <code>TransferGateway</code> interface and target class so batching lives exclusively in <code>BatchPayoutCoordinator</code> (<code>[FIXED-COORDINATOR]</code>).</li>
  <li><strong>When to use <code>method.invoke(target, args)</code> vs <code>InvocationHandler.invokeDefault</code>:</strong> when your proxy wraps a concrete <code>target</code>, calling <code>method.invoke(target, args)</code> already works for interface <code>default</code> methods <em>and</em> honors any <code>@Override</code> on the target (returning <code>VeloPay-GW/2.1-core</code>). Blindly routing <code>if (method.isDefault())</code> to <code>InvocationHandler.invokeDefault</code> on a target-backed proxy would <strong>silently ignore the target's override</strong> and execute the interface's default body instead! Reserve <code>InvocationHandler.invokeDefault(proxy, method, args)</code> (JDK 16+) for <strong>targetless proxies</strong> (such as <code>targetlessStub</code>, RPC clients, or pure interface mocks returning <code>VeloPay-GW/2.1-default</code>) or when you intentionally want the interface body over a target override.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — Treating <code>Collections.unmodifiableList</code> as a copy, using allow-by-default proxies, or misusing <code>invokeDefault</code> on target-backed proxies.</strong> <code>Collections.unmodifiableList(list)</code> is a <strong>read-only Decorator (live view)</strong>: anyone holding the backing reference can still mutate it right under your eyes (<code>size=3</code> with <code>TX-999-TAMPERED</code> above!); use <code>List.copyOf(list)</code> (JDK 10+) for a true defensive snapshot. In JDK Dynamic Proxies: (1) always catch <code>InvocationTargetException</code> and <code>throw e.getTargetException()</code>; (2) enforce <strong>default-deny</strong> RBAC and remove self-invoking composite methods from the proxied target (merely adding a coordinator leaves a backdoor if the old method stays on the interface); and (3) on target-backed proxies call <code>method.invoke(target, args)</code> — never short-circuit <code>method.isDefault()</code> to <code>invokeDefault</code> or you will silently skip target overrides (see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">Lesson 11.2</a> and <a href="/courses/spring-boot/learn?lessonSlug=sb-3-5-proxy-aop">Spring Boot 3.5</a>).</p></div>

<h3>▶️ Ticket 3 — "A settlement filter silently skipped the final transaction, and a slow merchant webhook blocked our entire payout thread"</h3>
<p><strong>What happened:</strong> VeloPay's batch engine and webhook broadcaster encountered four subtle behavioural-pattern bugs. First, a loop filtered flagged payouts using <code>for (String tx : list) { if ("TX-2".equals(tx)) list.remove(tx); }</code>: because <code>"TX-2"</code> was the <em>penultimate</em> element in a 3-item <code>ArrayList</code>, removing it shrank <code>size</code> from 3 to 2 right when <code>cursor</code> was already 2 — so <code>hasNext()</code> returned <code>false</code> immediately, throwing <em>zero</em> <code>ConcurrentModificationException</code> while silently skipping <code>"TX-3"</code>! Second, a merchant webhook broadcast using <code>SubmissionPublisher.submit()</code> stalled the hot settlement thread whenever a single merchant endpoint slowed down, whereas switching to <code>offer()</code> with a bounded buffer shed excess events without blocking the hot path. Third, VeloPay needed a zero-copy read-only view of batch IDs (<code>AbstractList</code> Template Method), a 2-slot concurrent settlement limiter (<code>AbstractQueuedSynchronizer</code> Template Method), multi-key risk sorting (<code>Comparator</code> Strategy), and an auditable ledger Command stack supporting <code>undoLast()</code> and <code>FutureTask</code> execution. <em>What if</em> a reconciliation job relies on <code>for-each</code> + <code>list.remove()</code> assuming "if it were wrong, Java would throw CME"? Every time the removed record lands at index <code>size - 2</code>, the final payout in the batch silently vanishes from processing with zero errors in the logs!</p>
<p>Run <code>chay/jvc-11-3-lab/03-phieu3-iterator-strategy-template-flow-command.java</code> to inspect all five behavioural patterns in action:</p>
<pre><code class="language-java">// Excerpt from chay/jvc-11-3-lab/03-phieu3-iterator-strategy-template-flow-command.java
// Template Method on AbstractQueuedSynchronizer: only override tryAcquireShared &amp; tryReleaseShared!
static final class SettlementPermitGate {
    private static final class Sync extends AbstractQueuedSynchronizer {
        Sync(int permits) { setState(permits); }

        @Override
        protected int tryAcquireShared(int acquires) {
            for (;;) {
                int available = getState();
                int remaining = available - acquires;
                if (remaining &lt; 0 || compareAndSetState(available, remaining)) {
                    return remaining; // &lt; 0 means park in AQS CLH queue; &gt;= 0 means granted
                }
            }
        }

        @Override
        protected boolean tryReleaseShared(int releases) {
            for (;;) {
                int current = getState();
                int next = current + releases;
                if (compareAndSetState(current, next)) return true;
            }
        }
    }
    private final Sync sync;
    SettlementPermitGate(int permits) { this.sync = new Sync(permits); }
    void acquire() throws InterruptedException { sync.acquireSharedInterruptibly(1); }
    void release() { sync.releaseShared(1); }
}</code></pre>
<pre><code class="language-bash">java chay/jvc-11-3-lab/03-phieu3-iterator-strategy-template-flow-command.java</code></pre>
<div class="out">=== PHAN A: ITERATOR (BAY PHAN TU AP CHOT) &amp; STRATEGY ===
[ITER-PENULTIMATE] cme=false, visited=[TX-1, TX-2], remaining=[TX-1, TX-3] (BO SOT TX-3!)
[ITER-FIRST]       cme=true
[ITER-FIXED]       visited=[TX-1, TX-2, TX-3], remaining=[TX-1, TX-3]
[STRATEGY-SORT]    order=[P3, P4, P2, P1]
[STRATEGY-POOL]    AbortPolicy=RejectedExecutionException, CallerRunsPolicyRanOn=main

=== PHAN B: TEMPLATE METHOD (AbstractList &amp; AQS) ===
[TEMPLATE-LIST]    slice=[BATCH-1, BATCH-2, BATCH-3], indexOf(BATCH-3)=2, add()=UnsupportedOperationException
[TEMPLATE-AQS]     permits=2, threads=6, peakActive=2, completed=6/6

=== PHAN C: FLOW API BACKPRESSURE &amp; COMMAND/FUTURETASK ===
[FLOW-SUBMIT]      sent=10, delivered=10, dropped=0
[FLOW-OFFER]       sent=10, delivered=5, dropped=5, sumCheck=10
[COMMAND-INVOKER]  afterFee=492500, undone=FEE(M-PHO, -7500), afterUndo=500000, futureTaskResult=FEE_APPLIED, finalBalance=495000, adapterClass=RunnableAdapter</div>
<p class="note-ct">Measured on the authoring machine (OpenJDK 21.0.9, macOS arm64, 10 cores — on <code>[FLOW-OFFER]</code>, the exact split <code>delivered=5, dropped=5</code> depends on OS thread scheduling in a single run, while <code>delivered + dropped == 10</code> and <code>dropped &gt; 0</code> hold consistently; all other lines are deterministic).</p>
<p>Trace how cleanly the five behavioural patterns click together: (1) <code>[ITER-PENULTIMATE]</code> confirmed <code>cme=false</code> with <code>visited=[TX-1, TX-2]</code> (silently skipping <code>TX-3</code>!), whereas <code>Iterator.remove()</code> visited all three safely; (2) Strategy cleanly ordered <code>[P3, P4, P2, P1]</code> (with <code>nullsLast</code> placing <code>P3</code> ahead of <code>P4</code> without a <code>NullPointerException</code>!) and hot-swapped <code>ThreadPoolExecutor</code> from <code>AbortPolicy</code> to <code>CallerRunsPolicy</code> (running on <code>main</code>); (3) Template Method gave <code>ZeroCopyBatchSlice</code> a working <code>indexOf</code>/<code>toString</code>/<code>iterator</code> from just two methods, and gave <code>SettlementPermitGate</code> full CLH wait-queue parking/unparking from just <code>tryAcquireShared</code>/<code>tryReleaseShared</code> (<code>peakActive=2, completed=6/6</code>) — importantly, always call <code>gate.acquire()</code> <em>before</em> entering <code>try { ... } finally { gate.release(); }</code> so a thread interrupted while waiting never releases a permit it never acquired and inflates the permit count past <code>2</code>; (4) <code>Flow</code> API contrasted <code>submit()</code> (backpressure, <code>delivered=10, dropped=0</code>) vs <code>offer()</code> (non-blocking drop, <code>delivered=5, dropped=5</code>); and (5) <code>LedgerCommandInvoker</code> executed, undid <code>FEE(M-PHO, -7500)</code> back to <code>500000</code>, and ran a <code>Runnable</code> via <code>Executors.callable</code> (<code>RunnableAdapter</code>) inside <code>FutureTask</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Relying on <code>ConcurrentModificationException</code> for <code>for-each</code> mutations, placing <code>acquire()</code> inside <code>try/finally release()</code>, or calling <code>SubmissionPublisher.submit()</code> on a hot path.</strong> First, fail-fast iterators are <em>best-effort bug detectors</em>, never a safety guarantee — removing the penultimate element makes <code>cursor == size</code>, bypassing <code>checkForComodification()</code> completely! Always use <code>Iterator.remove()</code> or <code>Collection.removeIf()</code>. Second, with AQS gates or <code>Semaphore</code>, putting <code>gate.acquire()</code> inside a <code>try</code> whose <code>finally</code> calls <code>gate.release()</code> will silently inflate permits above the configured cap if the thread is interrupted while waiting — always place <code>acquire()</code> immediately <em>before</em> the <code>try { ... } finally { release(); }</code> block. Third, <code>SubmissionPublisher.submit()</code> blocks the caller whenever the <em>slowest</em> subscriber's buffer fills up — and the no-arg <code>new SubmissionPublisher&lt;&gt;()</code> defaults to <code>ForkJoinPool.commonPool()</code> and buffer <code>256</code>. Pass a dedicated executor and choose <code>offer()</code> whenever telemetry/audit consumers must never stall business logic (see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">Lesson 11.2</a>).</p></div>

<h3>💡 Hints — open one layer at a time</h3>
<p>Attempt all three VeloPay tickets on your own first. Read Tier 1 for conceptual direction, Tier 2 for exact JDK 21 APIs and flags, and Tier 3 to cross-check your outputs.</p>
<div class="callout ok"><p><strong>Tier 1 — Direction:</strong> (1) Check why <code>List.copyOf</code> avoids allocating when handed an already immutable list, why <code>synchronized</code> on a boxed <code>Integer</code> collides across unrelated threads, and which two JVM entry points bypass a <code>private</code> constructor on a <code>Serializable</code> Singleton. (2) Ask why mutating the original <code>ArrayList</code> shows up inside <code>Collections.unmodifiableList</code>, why a Dynamic Proxy wraps checked exceptions inside <code>InvocationTargetException</code>, and what <code>this</code> points to inside a proxied target object. (3) Inspect <code>ArrayList.Itr.hasNext()</code> (<code>cursor != size</code>) to see why index <code>size - 2</code> skips <code>next()</code>, check which two hook methods AQS calls in shared mode, and compare blocking <code>submit()</code> vs non-blocking <code>offer()</code> in <code>SubmissionPublisher</code>.</p></div>
<div class="callout warn"><p><strong>Tier 2 — Exact JDK 21 APIs &amp; flags:</strong> (1) <code>List.copyOf()</code>, <code>ConcurrentHashMap.computeIfAbsent()</code>, <code>javac</code> JEP 390 warnings (on by default; enforce with <code>-Werror</code> / <code>-Xlint:synchronization -Werror</code>), <code>-XX:AutoBoxCacheMax=500</code>, <code>readResolve()</code>, <code>enum</code> Singleton, <code>javap -p -c</code>. (2) <code>FilterOutputStream</code> (override <code>write(byte[], int, int)</code>), <code>InputStreamReader(..., StandardCharsets.UTF_8)</code>, <code>Arrays.asList()</code>, <code>Proxy.newProxyInstance()</code>, default-deny allowlist + <code>method.invoke(target, args)</code> (use <code>InvocationHandler.invokeDefault</code> only when there is no concrete target), <code>catch (InvocationTargetException e) { throw e.getTargetException(); }</code>, remove <code>batchPayout</code> into <code>BatchPayoutCoordinator</code>. (3) <code>Iterator.remove()</code>, <code>Comparator.comparingInt(...).reversed().thenComparing(..., Comparator.nullsLast(...))</code>, <code>ThreadPoolExecutor.setRejectedExecutionHandler()</code>, <code>AbstractList</code> (<code>get</code>/<code>size</code>), <code>AbstractQueuedSynchronizer</code> (<code>tryAcquireShared</code>/<code>tryReleaseShared</code> + <code>acquire()</code> before <code>try/finally release()</code>), <code>SubmissionPublisher(executor, maxBufferCapacity)</code> + <code>Flow.Subscriber</code> (<code>request(1)</code>), <code>Executors.callable(runnable, result)</code> + <code>FutureTask</code>.</p></div>
<div class="callout danger"><p><strong>Tier 3 — Verification checklist:</strong> Ticket 1 prints 2 <code>[synchronization]</code> warnings, <code>immutableInput == cfg2.fallbackRails? true</code>, <code>distinctInPool=6</code>, <code>300==300? false</code> (default) → <code>true</code> (<code>AutoBoxCacheMax=500</code>), <code>NaiveBatchSeqHolder</code> <code>dupBatchId=1001 vs 1001</code>, and both <code>HardenedBatchSeqHolder</code> &amp; <code>EnumBatchSeq</code> blocking Reflection/Deserialization with <code>distinct=1</code>. Ticket 2 shows <code>chars=95, utf8Bytes=114</code>, <code>unmodifiableList</code> size <code>3</code> vs <code>List.copyOf</code> size <code>2</code>, <code>UndeclaredThrowableException</code> → fixed <code>InsufficientBalanceException</code>, <code>targetBacked=VeloPay-GW/2.1-core</code> vs <code>targetlessStub=VeloPay-GW/2.1-default</code>, and <code>INTERN</code> blocked both directly on <code>defaultDenyProxy.batchPayout()</code> and via <code>BatchPayoutCoordinator</code>. Ticket 3 shows <code>[ITER-PENULTIMATE] cme=false</code>, <code>[TEMPLATE-AQS] peakActive=2, completed=6/6</code>, <code>[FLOW-SUBMIT] dropped=0</code> vs <code>[FLOW-OFFER] dropped &gt; 0</code>, and <code>afterUndo=500000</code>.</p></div>

<h3>🔍 Inside the JVM &amp; JDK 21: exact OpenJDK source lines behind Lab 11</h3>
<p>Lessons 11.1 and 11.2 analyzed each pattern separately — below is a compact index back to them, followed by the exact OpenJDK 21.0.9 source lines (verified directly in <code>ngu-canh/jdk-src/</code>) that explain every surprise in Tickets 1–3:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Recap 11.1 · Creational</span><span class="lz-v"><code>ImmutableCollections.listCopy</code> skips copying already-immutable lists; <code>IntegerCache</code> reads <code>java.lang.Integer.IntegerCache.high</code> in <code>static {}</code>; <code>Enum</code> compiles to <code>final class extends Enum</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">Lesson 11.1</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Recap 11.2 · Structural &amp; Behavioural</span><span class="lz-v"><code>Executors.RunnableAdapter</code> bridges <code>Runnable</code> → <code>Callable</code>; <code>ArrayList.Itr.hasNext()</code> checks <code>cursor != size</code> (enabling the penultimate-element skip); <code>AbstractList</code> and <code>AQS</code> enforce Template Method skeletons (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">Lesson 11.2</a>).</span></div>
</div>

<pre><code class="language-java">// Ticket 1 — ngu-canh/jdk-src/ImmutableCollections.java (lines 168-176)
// Why List.copyOf(immutableInput) returns the EXACT same reference (zero allocation!)
static &lt;E&gt; List&lt;E&gt; listCopy(Collection&lt;? extends E&gt; coll) {
    if (coll instanceof List12 || (coll instanceof ListN&lt;?&gt; c &amp;&amp; !c.allowNulls)) {
        return (List&lt;E&gt;)coll;
    } else if (coll.isEmpty()) { // implicit nullcheck of coll
        return List.of();
    } else {
        return (List&lt;E&gt;)List.of(coll.toArray());
    }
}

// Ticket 1 — ngu-canh/jdk-src/Integer.java (lines 1017-1031)
// Why -XX:AutoBoxCacheMax=500 flips Integer.valueOf(300) == Integer.valueOf(300) to true
static {
    int h = 127;
    String integerCacheHighPropValue =
        VM.getSavedProperty("java.lang.Integer.IntegerCache.high");
    if (integerCacheHighPropValue != null) {
        try {
            h = Math.max(parseInt(integerCacheHighPropValue), 127);
            h = Math.min(h, Integer.MAX_VALUE - (-low) -1);
        } catch( NumberFormatException nfe) { }
    }
    high = h;
    ...
}

// Ticket 3 — ngu-canh/jdk-src/ArrayList.java (lines 1043-1050)
// Why removing the penultimate element ("TX-2" in size=3) NEVER calls next() / checkForComodification()!
public boolean hasNext() {
    return cursor != size; // after reading TX-2: cursor=2; list.remove("TX-2") shrinks size to 2 -&gt; false!
}
public E next() {
    checkForComodification(); // never reached when hasNext() returned false!
    int i = cursor;
    ...
}

// Ticket 3 — ngu-canh/jdk-src/AbstractQueuedSynchronizer.java (lines 1022-1025 &amp; 1111-1114)
// Template Method: final skeleton calls subclass hook tryAcquire / tryAcquireShared
public final void acquire(int arg) {
    if (!tryAcquire(arg))
        acquire(null, arg, false, false, false, 0L);
}
public final void acquireShared(int arg) {
    if (tryAcquireShared(arg) &lt; 0)
        acquire(null, arg, true, false, false, 0L);
}

// Ticket 3 — ngu-canh/jdk-src/Executors.java (lines 564-575)
// Classic JDK Adapter bridging Runnable into Callable&lt;T&gt;
private static final class RunnableAdapter&lt;T&gt; implements Callable&lt;T&gt; {
    private final Runnable task;
    private final T result;
    RunnableAdapter(Runnable task, T result) { this.task = task; this.result = result; }
    public T call() { task.run(); return result; }
}</code></pre>

<h3>📝 Grading rubric — 10 points total</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>What earns full marks</th></tr></thead>
<tbody>
<tr><td>Ticket 1 — Creational patterns &amp; Singleton hardening</td><td>2.5</td><td>Validates immutable Builder + <code>List.copyOf</code> zero-copy, sealed Static Factory, Flyweight pool memory savings, real JEP 390 compiler warnings + <code>Integer.valueOf(12)</code> collision + <code>AutoBoxCacheMax=500</code>, and proves Reflection/Deserialization break <code>NaiveBatchSeqHolder</code> while <code>HardenedBatchSeqHolder</code> &amp; <code>EnumBatchSeq</code> hold across 8 threads.</td></tr>
<tr><td>Ticket 2 — Decorator, Adapter &amp; Dynamic Proxy</td><td>2.5</td><td>Chains <code>Crc32AuditOutputStream</code> + <code>Buffered</code> + <code>GZIP</code> + <code>InputStreamReader(UTF_8)</code> with exact checksum match, demonstrates <code>unmodifiableList</code> live-view leak vs <code>List.copyOf</code> and <code>Arrays.asList</code> write-through, and fixes Proxy defects (exception unwrapping, default-deny blocking direct <code>batchPayout()</code> + removing it into <code>BatchPayoutCoordinator</code>, and target-backed <code>method.invoke(target)</code> preserving <code>@Override</code> vs targetless <code>invokeDefault</code>).</td></tr>
<tr><td>Ticket 3 — Iterator, Strategy, Template Method, Flow &amp; Command</td><td>2.5</td><td>Reproduces penultimate-element skip (<code>cme=false</code>) vs <code>Iterator.remove()</code>, chains null-safe <code>Comparator</code> + hot-swapped pool rejection, implements <code>AbstractList</code> + AQS <code>SettlementPermitGate</code> (<code>peakActive=2</code>, <code>acquire()</code> before <code>try/finally release()</code>), contrasts <code>Flow</code> <code>submit()</code> vs <code>offer()</code>, and verifies <code>Command</code> undo + <code>FutureTask</code>.</td></tr>
<tr><td>Milestone 11 — Pattern-clean CTCache + architecture doc</td><td>2.5</td><td>Builds <code>CtCacheMoc11</code> combining Builder, Flyweight, Enum clock, LFU/LRU Strategy, Metrics + Payload Decorators, LegacyMap Adapter, default-deny Security Proxy preserving <code>describe()</code> override, Template Method Command single-threaded undo, non-blocking <code>Flow</code> audit (<code>daTatSach=true</code>), and writes <code>docs/mau-thiet-ke-jdk.md</code>.</td></tr>
</tbody>
</table>

<h3>🚀 Stretch challenges</h3>
<ul>
  <li><strong>Add a dual-ClassLoader Singleton isolation test:</strong> load <code>EnumBatchSeq</code> through two separate <code>URLClassLoader</code> instances (parent = <code>null</code> or child-first) to confirm why a Java Singleton is unique <em>per ClassLoader</em>, not strictly per JVM (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">Lesson 11.1</a>).</li>
  <li><strong>Insert a <code>Flow.Processor&lt;CacheAuditEvent, String&gt;</code> stage in CTCache:</strong> place a reactive transformer between <code>SubmissionPublisher</code> and <code>SlowAuditSubscriber</code> that filters only <code>SET</code>/<code>DEL</code> events and formats them as JSON lines while preserving <code>request(1)</code> pull backpressure (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">Lesson 11.2</a>).</li>
  <li><strong>Implement a second eviction Strategy (<code>FIFO</code> or <code>TTL_SOONEST</code>):</strong> plug a new <code>Comparator&lt;EntryRecord&gt;</code> into <code>CtCacheMoc11</code> without modifying a single line inside <code>CoreCacheEngine</code> — proving the Open/Closed Principle in practice.</li>
</ul>

<h3>✅ Reference solutions (finish your own attempt before reading)</h3>
<p>All complete, self-contained Java 21 and Node.js programs live in <code>chay/jvc-11-3-lab/</code> and run end-to-end via <code>sh chay/jvc-11-3-lab/chay.sh</code>. If you are studying directly on the web without local files, create the folder with <code>mkdir -p chay/jvc-11-3-lab</code>, save the full source files provided right below, and run them with JDK 21:</p>
<ul>
  <li><strong>Ticket 1 (<code>01-phieu1-creational-flyweight-builder-singleton.java</code>):</strong> Validate all invariants once inside <code>Builder.build()</code> and defensively copy collections with <code>List.copyOf</code>. Use Static Factories to hide specialized implementations behind a small interface. Keep Flyweights strictly immutable and <strong>never</strong> synchronize on them (or on boxed wrappers flagged by JEP 390). Prefer an <code>enum</code> Singleton when you truly need a JVM-wide process singleton, or Spring/DI constructor injection for application services.</li>
  <li><strong>Ticket 2 (<code>02-phieu2-decorator-adapter-proxy.java</code>):</strong> Override bulk <code>write(byte[], int, int)</code> in custom <code>FilterOutputStream</code> Decorators; return <code>List.copyOf</code> instead of <code>Collections.unmodifiableList</code> when exposing snapshots; treat <code>Arrays.asList</code> as a fixed-size Adapter over the backing array. In Dynamic Proxies: (1) unwrap <code>InvocationTargetException</code> via <code>throw e.getTargetException()</code>; (2) enforce <strong>default-deny</strong> RBAC and remove self-invoking batch methods from the proxied interface/target (adding <code>BatchPayoutCoordinator</code> alone is not enough while <code>batchPayout()</code> stays exposed); and (3) when wrapping a concrete target, call <code>method.invoke(target, args)</code> so <code>@Override</code> implementations of interface <code>default</code> methods are honored — use <code>InvocationHandler.invokeDefault</code> only on targetless proxies or when you explicitly want the interface's default body.</li>
  <li><strong>Ticket 3 (<code>03-phieu3-iterator-strategy-template-flow-command.java</code>):</strong> Mutate collections during iteration only through <code>Iterator.remove()</code> or <code>removeIf()</code>. Express interchangeable policies as <code>Comparator</code>/functional Strategies. Extend <code>AbstractList</code> or <code>AbstractQueuedSynchronizer</code> to inherit battle-tested skeleton algorithms cleanly — and always call <code>acquire()</code> <em>before</em> entering <code>try { ... } finally { release(); }</code> so interrupts during wait never inflate permits. Pass a dedicated executor to <code>SubmissionPublisher</code> and choose <code>submit()</code> (backpressure, 0 drops) vs <code>offer()</code> (non-blocking shed) deliberately. Encapsulate reversible operations as <code>sealed</code> Command objects.</li>
</ul>
<h4>📦 Complete runnable files (create locally with <code>mkdir -p chay/jvc-11-3-lab</code>)</h4>
<p>Save each file below under <code>chay/jvc-11-3-lab/</code> with its exact filename, then run <code>sh chay/jvc-11-3-lab/chay.sh</code> (or run any single Java file directly via <code>java chay/jvc-11-3-lab/&lt;file&gt;.java</code> on JDK 21):</p>
<p><strong>Ticket 1 — Complete runnable file:</strong> <code>chay/jvc-11-3-lab/01-phieu1-creational-flyweight-builder-singleton.java</code></p>
<pre><code class="language-java">import java.io.*;
import java.lang.reflect.Constructor;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

class Phieu1CreationalFlyweightBuilderSingleton {

    // ===== PHAN A: BUILDER BAT BIEN + STATIC FACTORY TRA VE CAI DAT CHUYEN BIET =====
    static final class PaymentRouteConfig {
        private final String routeId;
        private final int timeoutMs;
        private final int feeBps;
        private final boolean retryEnabled;
        private final List&lt;String&gt; fallbackRails;

        private PaymentRouteConfig(Builder b) {
            this.routeId = b.routeId;
            this.timeoutMs = b.timeoutMs;
            this.feeBps = b.feeBps;
            this.retryEnabled = b.retryEnabled;
            this.fallbackRails = List.copyOf(b.fallbackRails); // snapshot bat bien (ImmutableCollections.listCopy)
        }

        static Builder builder(String routeId) {
            return new Builder(routeId);
        }

        String routeId() { return routeId; }
        int timeoutMs() { return timeoutMs; }
        int feeBps() { return feeBps; }
        boolean retryEnabled() { return retryEnabled; }
        List&lt;String&gt; fallbackRails() { return fallbackRails; }

        static final class Builder {
            private final String routeId;
            private int timeoutMs = 1500;
            private int feeBps = 15;
            private boolean retryEnabled = true;
            private List&lt;String&gt; fallbackRails = List.of("NAPAS_247");

            private Builder(String routeId) {
                if (routeId == null || routeId.isBlank()) {
                    throw new IllegalArgumentException("routeId khong duoc rong");
                }
                this.routeId = routeId;
            }

            Builder timeoutMs(int ms) { this.timeoutMs = ms; return this; }
            Builder feeBps(int bps) { this.feeBps = bps; return this; }
            Builder retryEnabled(boolean v) { this.retryEnabled = v; return this; }
            Builder fallbackRails(List&lt;String&gt; rails) {
                this.fallbackRails = Objects.requireNonNull(rails, "fallbackRails");
                return this;
            }

            PaymentRouteConfig build() {
                if (timeoutMs &lt; 100 || timeoutMs &gt; 30_000) {
                    throw new IllegalArgumentException("timeoutMs phai trong [100, 30000]: " + timeoutMs);
                }
                if (feeBps &lt; 0 || feeBps &gt; 500) {
                    throw new IllegalArgumentException("feeBps phai trong [0, 500]: " + feeBps);
                }
                if (fallbackRails.isEmpty()) {
                    throw new IllegalArgumentException("Can it nhat 1 kenh du phong");
                }
                return new PaymentRouteConfig(this);
            }
        }
    }

    // Static Factory giong List.of / EnumSet.noneOf: an lop cai dat ben trong
    sealed interface SettlementBatch permits EmptyBatch, SingleBatch, MultiBatch {
        int count();
        long totalVnd();

        static SettlementBatch of(long... amounts) {
            if (amounts == null || amounts.length == 0) return EmptyBatch.INSTANCE;
            if (amounts.length == 1) return new SingleBatch(amounts[0]);
            return new MultiBatch(amounts.clone());
        }
    }

    static final class EmptyBatch implements SettlementBatch {
        static final EmptyBatch INSTANCE = new EmptyBatch();
        public int count() { return 0; }
        public long totalVnd() { return 0; }
    }

    static final class SingleBatch implements SettlementBatch {
        private final long amount;
        SingleBatch(long amount) { this.amount = amount; }
        public int count() { return 1; }
        public long totalVnd() { return amount; }
    }

    static final class MultiBatch implements SettlementBatch {
        private final long[] amounts;
        MultiBatch(long[] amounts) { this.amounts = amounts; }
        public int count() { return amounts.length; }
        public long totalVnd() {
            long sum = 0;
            for (long a : amounts) sum += a;
            return sum;
        }
    }

    // ===== PHAN B: FLYWEIGHT + BAY KHOA JEP 390 =====
    static final class FeeTierFlyweight {
        private static final ConcurrentHashMap&lt;String, FeeTierFlyweight&gt; POOL = new ConcurrentHashMap&lt;&gt;();
        final String corridor;
        final int tierCode;
        final int feeBps;

        private FeeTierFlyweight(String corridor, int tierCode, int feeBps) {
            this.corridor = corridor;
            this.tierCode = tierCode;
            this.feeBps = feeBps;
        }

        static FeeTierFlyweight of(String corridor, int tierCode) {
            String key = corridor + "#" + tierCode;
            return POOL.computeIfAbsent(key, k -&gt; new FeeTierFlyweight(corridor, tierCode, 10 + tierCode * 5));
        }

        static FeeTierFlyweight createUnshared(String corridor, int tierCode) {
            return new FeeTierFlyweight(corridor, tierCode, 10 + tierCode * 5);
        }

        static int poolSize() { return POOL.size(); }
    }

    // ===== PHAN C: SINGLETON CHONG REFLECTION, DESERIALIZATION VA DA LUONG =====
    static final class NaiveBatchSeqHolder implements Serializable {
        private static final long serialVersionUID = 1L;
        private final AtomicInteger seq = new AtomicInteger(1000);

        private NaiveBatchSeqHolder() {}

        private static final class Holder {
            static final NaiveBatchSeqHolder INSTANCE = new NaiveBatchSeqHolder();
        }

        static NaiveBatchSeqHolder getInstance() { return Holder.INSTANCE; }
        int nextBatchId() { return seq.incrementAndGet(); }
    }

    static final class HardenedBatchSeqHolder implements Serializable {
        private static final long serialVersionUID = 1L;
        private final AtomicInteger seq = new AtomicInteger(2000);

        private HardenedBatchSeqHolder() {
            if (Holder.INSTANCE != null) {
                throw new IllegalStateException("Cam tao ban sao Singleton qua Reflection!");
            }
        }

        private static final class Holder {
            static final HardenedBatchSeqHolder INSTANCE = new HardenedBatchSeqHolder();
        }

        static HardenedBatchSeqHolder getInstance() { return Holder.INSTANCE; }
        int nextBatchId() { return seq.incrementAndGet(); }

        private Object readResolve() {
            return Holder.INSTANCE;
        }
    }

    enum EnumBatchSeq {
        INSTANCE;
        private final AtomicInteger seq = new AtomicInteger(3000);
        int nextBatchId() { return seq.incrementAndGet(); }
    }

    private static long approxUsedBytes() {
        Runtime rt = Runtime.getRuntime();
        for (int i = 0; i &lt; 3; i++) {
            System.gc();
            try { Thread.sleep(20); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        }
        return rt.totalMemory() - rt.freeMemory();
    }

    @SuppressWarnings("unchecked")
    private static &lt;T&gt; T roundTripDeserialize(T obj) throws Exception {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        try (ObjectOutputStream oos = new ObjectOutputStream(baos)) {
            oos.writeObject(obj);
        }
        try (ObjectInputStream ois = new ObjectInputStream(new ByteArrayInputStream(baos.toByteArray()))) {
            return (T) ois.readObject();
        }
    }

    public static void main(String[] args) throws Exception {
        System.out.println("=== PHAN A: BUILDER BAT BIEN &amp; STATIC FACTORY ===");
        List&lt;String&gt; mutableInput = new ArrayList&lt;&gt;(List.of("NAPAS_247", "CITAD"));
        PaymentRouteConfig cfg = PaymentRouteConfig.builder("VP-DOMESTIC")
                .timeoutMs(2500)
                .feeBps(12)
                .fallbackRails(mutableInput)
                .build();
        mutableInput.add("UNTRUSTED_RAIL");
        List&lt;String&gt; immutableInput = List.of("NAPAS_247", "SWIFT");
        PaymentRouteConfig cfg2 = PaymentRouteConfig.builder("VP-INTL")
                .fallbackRails(immutableInput)
                .build();
        System.out.println("[BUILDER-OK] route=" + cfg.routeId() + ", timeoutMs=" + cfg.timeoutMs()
                + ", railsSauKhiSuaInput=" + cfg.fallbackRails());
        System.out.println("[LIST-COPY-ZERO-ALLOC] immutableInput == cfg2.fallbackRails? "
                + (immutableInput == cfg2.fallbackRails()));
        try {
            PaymentRouteConfig.builder("VP-BAD").timeoutMs(50).build();
        } catch (IllegalArgumentException e) {
            System.out.println("[BUILDER-VALIDATE] chan cau hinh sai: " + e.getMessage());
        }

        SettlementBatch b0 = SettlementBatch.of();
        SettlementBatch b1 = SettlementBatch.of(250_000L);
        SettlementBatch b3 = SettlementBatch.of(100_000L, 200_000L, 300_000L);
        System.out.println("[STATIC-FACTORY] b0=" + b0.getClass().getSimpleName()
                + ", b1=" + b1.getClass().getSimpleName()
                + ", b3=" + b3.getClass().getSimpleName()
                + " (totalVnd=" + b3.totalVnd() + ")");

        System.out.println("&#92;n=== PHAN B: FLYWEIGHT MEMORY &amp; BAY KHOA JEP 390 ===");
        int totalItems = 200_000;
        String[] corridors = {"VN-DOM", "VN-QR", "SG-FX"};
        long beforeUnshared = approxUsedBytes();
        FeeTierFlyweight[] unshared = new FeeTierFlyweight[totalItems];
        for (int i = 0; i &lt; totalItems; i++) {
            unshared[i] = FeeTierFlyweight.createUnshared(corridors[i % 3], i % 2);
        }
        long unsharedKb = Math.max(0, (approxUsedBytes() - beforeUnshared) / 1024);

        long beforeShared = approxUsedBytes();
        FeeTierFlyweight[] shared = new FeeTierFlyweight[totalItems];
        for (int i = 0; i &lt; totalItems; i++) {
            shared[i] = FeeTierFlyweight.of(corridors[i % 3], i % 2);
        }
        long sharedKb = Math.max(0, (approxUsedBytes() - beforeShared) / 1024);
        System.out.println("[FLYWEIGHT-POOL] totalRefs=" + totalItems
                + ", distinctInPool=" + FeeTierFlyweight.poolSize()
                + ", approxUnsharedKB=" + unsharedKb
                + ", approxFlyweightKB=" + sharedKb
                + ", keepAliveCheck=" + (unshared[0].feeBps + shared[0].feeBps));

        // Tai hien va cham khoa JEP 390 tren Integer.valueOf(12)
        CountDownLatch holderEntered = new CountDownLatch(1);
        long[] fraudWaitMs = new long[1];
        Thread payoutThread = new Thread(() -&gt; {
            Integer lock12 = Integer.valueOf(12);
            synchronized (lock12) {
                holderEntered.countDown();
                try { Thread.sleep(120); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            }
        }, "velopay-payout");
        Thread fraudThread = new Thread(() -&gt; {
            try { holderEntered.await(); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            long t0 = System.nanoTime();
            Integer unrelated12 = Integer.valueOf(12); // cung 1 doi tuong trong IntegerCache!
            synchronized (unrelated12) {
                fraudWaitMs[0] = (System.nanoTime() - t0) / 1_000_000L;
            }
        }, "velopay-fraud");
        payoutThread.start();
        fraudThread.start();
        payoutThread.join();
        fraudThread.join();

        Integer a12 = Integer.valueOf(12), b12 = Integer.valueOf(12);
        Integer a300 = Integer.valueOf(300), b300 = Integer.valueOf(300);
        System.out.println("[JEP390-LOCK-COLLISION] 12==12? " + (a12 == b12)
                + ", 300==300? " + (a300 == b300)
                + ", fraudBlockedByPayoutMs=" + fraudWaitMs[0] + " ms");

        System.out.println("&#92;n=== PHAN C: TAN CONG SINGLETON (REFLECTION, DESERIALIZATION, 8 LUONG) ===");
        NaiveBatchSeqHolder naiveOrig = NaiveBatchSeqHolder.getInstance();
        Constructor&lt;NaiveBatchSeqHolder&gt; naiveCtor = NaiveBatchSeqHolder.class.getDeclaredConstructor();
        naiveCtor.setAccessible(true);
        NaiveBatchSeqHolder naiveRefl = naiveCtor.newInstance();
        NaiveBatchSeqHolder naiveDeser = roundTripDeserialize(naiveOrig);
        System.out.println("[NAIVE-HOLDER]    reflSame=" + (naiveOrig == naiveRefl)
                + ", deserSame=" + (naiveOrig == naiveDeser)
                + ", dupBatchId=" + naiveOrig.nextBatchId() + " vs " + naiveRefl.nextBatchId());

        HardenedBatchSeqHolder hardOrig = HardenedBatchSeqHolder.getInstance();
        String hardReflResult;
        try {
            Constructor&lt;HardenedBatchSeqHolder&gt; hardCtor = HardenedBatchSeqHolder.class.getDeclaredConstructor();
            hardCtor.setAccessible(true);
            hardCtor.newInstance();
            hardReflResult = "BROKEN";
        } catch (Exception e) {
            Throwable cause = e.getCause() != null ? e.getCause() : e;
            hardReflResult = "BLOCKED(" + cause.getClass().getSimpleName() + ")";
        }
        HardenedBatchSeqHolder hardDeser = roundTripDeserialize(hardOrig);
        System.out.println("[HARDENED-HOLDER] refl=" + hardReflResult + ", deserSame=" + (hardOrig == hardDeser));

        EnumBatchSeq enumOrig = EnumBatchSeq.INSTANCE;
        String enumReflResult;
        try {
            Constructor&lt;EnumBatchSeq&gt; enumCtor = EnumBatchSeq.class.getDeclaredConstructor(String.class, int.class);
            enumCtor.setAccessible(true);
            enumCtor.newInstance("HACK", 1);
            enumReflResult = "BROKEN";
        } catch (Exception e) {
            enumReflResult = "BLOCKED(" + e.getClass().getSimpleName() + ": " + e.getMessage() + ")";
        }
        EnumBatchSeq enumDeser = roundTripDeserialize(enumOrig);
        System.out.println("[ENUM-SINGLETON]  refl=" + enumReflResult + ", deserSame=" + (enumOrig == enumDeser));

        // 8-luong stress xac nhan 1 thuc the duy nhat
        int threads = 8;
        CountDownLatch ready = new CountDownLatch(threads);
        CountDownLatch start = new CountDownLatch(1);
        CountDownLatch done = new CountDownLatch(threads);
        Set&lt;Integer&gt; hardIds = ConcurrentHashMap.newKeySet();
        Set&lt;Integer&gt; enumIds = ConcurrentHashMap.newKeySet();
        for (int i = 0; i &lt; threads; i++) {
            new Thread(() -&gt; {
                ready.countDown();
                try {
                    start.await();
                    hardIds.add(System.identityHashCode(HardenedBatchSeqHolder.getInstance()));
                    enumIds.add(System.identityHashCode(EnumBatchSeq.INSTANCE));
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                } finally {
                    done.countDown();
                }
            }).start();
        }
        ready.await();
        start.countDown();
        done.await();
        System.out.println("[CONCURRENCY-8T]  hardenedDistinct=" + hardIds.size()
                + ", enumDistinct=" + enumIds.size());
    }
}</code></pre>
<p><strong>Ticket 2 — Complete runnable file:</strong> <code>chay/jvc-11-3-lab/02-phieu2-decorator-adapter-proxy.java</code></p>
<pre><code class="language-java">import java.io.*;
import java.lang.reflect.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.zip.*;

class Phieu2DecoratorAdapterProxy {

    // ===== PHAN A: DECORATOR (FilterOutputStream + CRC32) &amp; ADAPTER (InputStreamReader, Arrays.asList) =====
    static final class Crc32AuditOutputStream extends FilterOutputStream {
        private final CRC32 crc = new CRC32();
        private long bytesWritten = 0;

        Crc32AuditOutputStream(OutputStream out) {
            super(out);
        }

        @Override
        public void write(int b) throws IOException {
            out.write(b);
            crc.update(b);
            bytesWritten++;
        }

        @Override
        public void write(byte[] b, int off, int len) throws IOException {
            out.write(b, off, len); // tranh vong lap byte-by-byte cham cua FilterOutputStream.write(byte[],int,int)
            crc.update(b, off, len);
            bytesWritten += len;
        }

        long bytesWritten() { return bytesWritten; }
        long crcValue() { return crc.getValue(); }
    }

    // ===== PHAN B: DYNAMIC PROXY + CAC BAY KINH DIEN =====
    static final class InsufficientBalanceException extends Exception {
        InsufficientBalanceException(String msg) { super(msg); }
    }

    // Hop dong cu (con de lan batchPayout vao chung interface voi transfer -&gt; de sinh bay tu goi)
    interface PayoutGateway {
        String transfer(String merchantId, long amountVnd) throws InsufficientBalanceException;
        List&lt;String&gt; batchPayout(List&lt;String&gt; merchantIds, long amountVnd) throws InsufficientBalanceException;
        default String gatewayVersion() { return "VeloPay-GW/2.1-default"; }
    }

    static final class CorePayoutGateway implements PayoutGateway {
        private long settlementBalanceVnd;

        CorePayoutGateway(long initialBalanceVnd) {
            this.settlementBalanceVnd = initialBalanceVnd;
        }

        @Override
        public String transfer(String merchantId, long amountVnd) throws InsufficientBalanceException {
            if (amountVnd &gt; settlementBalanceVnd) {
                throw new InsufficientBalanceException("So du khong du cho " + merchantId
                        + ": can " + amountVnd + ", con " + settlementBalanceVnd);
            }
            settlementBalanceVnd -= amountVnd;
            return "PAID:" + merchantId + ":" + amountVnd;
        }

        @Override
        public List&lt;String&gt; batchPayout(List&lt;String&gt; merchantIds, long amountVnd) throws InsufficientBalanceException {
            List&lt;String&gt; res = new ArrayList&lt;&gt;();
            for (String m : merchantIds) {
                // BAY TU GOI (self-invocation): this.transfer(...) DI VONG QUA PROXY!
                res.add(this.transfer(m, amountVnd));
            }
            return res;
        }

        // Ghi de ham default cua interface: proxy co target phai dung method.invoke(target, args) de KHONG bo qua ban override nay!
        @Override
        public String gatewayVersion() { return "VeloPay-GW/2.1-core"; }
    }

    // Thiet ke sach: bo batchPayout khoi interface va lop dich, chi giu thao tac don transfer()
    interface TransferGateway {
        String transfer(String merchantId, long amountVnd) throws InsufficientBalanceException;
        default String gatewayVersion() { return "VeloPay-GW/2.1-default"; }
    }

    static final class HardenedTransferGateway implements TransferGateway {
        private long settlementBalanceVnd;

        HardenedTransferGateway(long initialBalanceVnd) {
            this.settlementBalanceVnd = initialBalanceVnd;
        }

        @Override
        public String transfer(String merchantId, long amountVnd) throws InsufficientBalanceException {
            if (amountVnd &gt; settlementBalanceVnd) {
                throw new InsufficientBalanceException("So du khong du cho " + merchantId
                        + ": can " + amountVnd + ", con " + settlementBalanceVnd);
            }
            settlementBalanceVnd -= amountVnd;
            return "PAID:" + merchantId + ":" + amountVnd;
        }

        @Override
        public String gatewayVersion() { return "VeloPay-GW/2.1-core"; }
    }

    // Sua bay tu goi: tach dieu phoi lo ra lop ngoai goi qua interface proxy TransferGateway (khong con cua hau batchPayout)
    static final class BatchPayoutCoordinator {
        private final TransferGateway gatewayProxy;

        BatchPayoutCoordinator(TransferGateway gatewayProxy) {
            this.gatewayProxy = gatewayProxy;
        }

        List&lt;String&gt; runBatch(List&lt;String&gt; merchantIds, long amountVnd) throws InsufficientBalanceException {
            List&lt;String&gt; res = new ArrayList&lt;&gt;();
            for (String m : merchantIds) {
                res.add(gatewayProxy.transfer(m, amountVnd)); // moi lenh deu di qua proxy!
            }
            return res;
        }
    }

    static final Set&lt;String&gt; PUBLIC_METHODS = Set.of("gatewayVersion", "toString", "hashCode", "equals");

    static final ThreadLocal&lt;String&gt; CURRENT_ROLE = new ThreadLocal&lt;&gt;();

    public static void main(String[] args) throws Exception {
        System.out.println("=== PHAN A: DECORATOR CHONG TANG, ADAPTER &amp; BAY LIVE VIEW ===");
        String payload = "MERCHANT:Phở Bò VeloPay — Quận 1|AMOUNT:450000&#92;n"
                + "MERCHANT:Cà Phê Sữa Đá — Cầu Giấy|AMOUNT:185000&#92;n";
        byte[] rawUtf8 = payload.getBytes(StandardCharsets.UTF_8);

        ByteArrayOutputStream sink = new ByteArrayOutputStream();
        Crc32AuditOutputStream crcOut;
        try (Crc32AuditOutputStream audit = new Crc32AuditOutputStream(
                new BufferedOutputStream(new GZIPOutputStream(sink)))) {
            crcOut = audit;
            audit.write(rawUtf8);
        }
        byte[] compressed = sink.toByteArray();

        // Adapter: InputStream (byte) -&gt; Reader (char UTF-8)
        StringBuilder decoded = new StringBuilder();
        try (Reader reader = new InputStreamReader(
                new GZIPInputStream(new ByteArrayInputStream(compressed)), StandardCharsets.UTF_8)) {
            char[] buf = new char[32];
            int n;
            while ((n = reader.read(buf)) != -1) decoded.append(buf, 0, n);
        }
        System.out.println("[DECORATOR+ADAPTER] chars=" + payload.length()
                + ", utf8Bytes=" + rawUtf8.length
                + ", gzipBytes=" + compressed.length
                + ", auditBytes=" + crcOut.bytesWritten()
                + ", crc32=" + Long.toHexString(crcOut.crcValue())
                + ", exactMatch=" + payload.equals(decoded.toString()));

        // Bay unmodifiableList (live view) vs List.copyOf (snapshot)
        List&lt;String&gt; backing = new ArrayList&lt;&gt;(List.of("TX-101", "TX-102"));
        List&lt;String&gt; liveView = Collections.unmodifiableList(backing);
        List&lt;String&gt; snapshot = List.copyOf(backing);
        backing.add("TX-999-TAMPERED");
        System.out.println("[LIVE-VIEW-TRAP] unmodifiableList=" + liveView + " (size=" + liveView.size()
                + ") vs List.copyOf=" + snapshot + " (size=" + snapshot.size() + ")");

        // Bay Adapter Arrays.asList
        String[] rails = {"NAPAS", "VISA"};
        List&lt;String&gt; adapted = Arrays.asList(rails);
        adapted.set(0, "NAPAS_247");
        String addResult;
        try {
            adapted.add("MASTERCARD");
            addResult = "OK";
        } catch (UnsupportedOperationException e) {
            addResult = "UnsupportedOperationException";
        }
        System.out.println("[ARRAYS-AS-LIST] class=" + adapted.getClass().getName()
                + ", backingArray[0]=" + rails[0] + ", add()=" + addResult);

        System.out.println("&#92;n=== PHAN B: DYNAMIC PROXY — CAC BAY &amp; BAN SUA CHUAN ===");
        CorePayoutGateway target = new CorePayoutGateway(500_000L);

        // 1) Proxy LOI: quen boc InvocationTargetException + chi chan moi "transfer" (de lot batchPayout &amp; tu goi)
        PayoutGateway buggyProxy = (PayoutGateway) Proxy.newProxyInstance(
                PayoutGateway.class.getClassLoader(),
                new Class&lt;?&gt;[]{PayoutGateway.class},
                (proxy, method, a) -&gt; {
                    if (method.getName().equals("transfer") &amp;&amp; !"ADMIN".equals(CURRENT_ROLE.get())) {
                        throw new SecurityException("Role " + CURRENT_ROLE.get() + " khong duoc goi transfer()");
                    }
                    return method.invoke(target, a); // LOI: nem InvocationTargetException khong duoc boc!
                });

        CURRENT_ROLE.set("ADMIN");
        try {
            buggyProxy.transfer("M-01", 900_000L);
        } catch (InsufficientBalanceException e) {
            System.out.println("[BUGGY-PROXY-EXC] caught domain exception: " + e.getMessage());
        } catch (UndeclaredThrowableException e) {
            System.out.println("[BUGGY-PROXY-EXC] BI BIEN THANH " + e.getClass().getSimpleName()
                    + " -&gt; cause=" + e.getCause().getClass().getSimpleName()
                    + " -&gt; root=" + e.getCause().getCause().getClass().getSimpleName());
        }

        // Bay tu goi (self-invocation): role INTERN goi batchPayout() vuot rao RBAC!
        CURRENT_ROLE.set("INTERN");
        List&lt;String&gt; leaked = buggyProxy.batchPayout(List.of("M-HACK"), 100_000L);
        System.out.println("[BUGGY-SELF-INVOCATION] role=INTERN vuot RBAC thanh cong: " + leaked);

        // 2) Proxy CHUAN tren hop dong cu (default-deny: mac dinh tu choi moi ham ngoai allowlist)
        // LUU Y: Proxy CO target -&gt; dung method.invoke(target, a) de ton trong ban @Override gatewayVersion()!
        List&lt;String&gt; auditLog = new ArrayList&lt;&gt;();
        PayoutGateway defaultDenyProxy = (PayoutGateway) Proxy.newProxyInstance(
                PayoutGateway.class.getClassLoader(),
                new Class&lt;?&gt;[]{PayoutGateway.class},
                (proxy, method, a) -&gt; {
                    if (!PUBLIC_METHODS.contains(method.getName()) &amp;&amp; !"ADMIN".equals(CURRENT_ROLE.get())) {
                        auditLog.add("DENY:" + CURRENT_ROLE.get() + ":" + method.getName());
                        throw new SecurityException("Role " + CURRENT_ROLE.get()
                                + " bi chan o Proxy (default-deny: " + method.getName() + ")!");
                    }
                    try {
                        Object result = method.invoke(target, a);
                        auditLog.add("OK:" + CURRENT_ROLE.get() + ":" + method.getName());
                        return result;
                    } catch (InvocationTargetException e) {
                        auditLog.add("ERR:" + CURRENT_ROLE.get() + ":" + e.getTargetException().getClass().getSimpleName());
                        throw e.getTargetException(); // boc nguyen ven domain exception!
                    }
                });

        // Proxy KHONG co target (stub interface): luc nay moi can InvocationHandler.invokeDefault (JDK 16+)
        PayoutGateway targetlessStub = (PayoutGateway) Proxy.newProxyInstance(
                PayoutGateway.class.getClassLoader(),
                new Class&lt;?&gt;[]{PayoutGateway.class},
                (proxy, method, a) -&gt; {
                    if (method.isDefault()) {
                        return InvocationHandler.invokeDefault(proxy, method, a);
                    }
                    throw new UnsupportedOperationException("Stub khong co target cho " + method.getName());
                });

        System.out.println("[FIXED-PROXY-DEFAULT] targetBacked=" + defaultDenyProxy.gatewayVersion()
                + " (giu @Override), targetlessStub=" + targetlessStub.gatewayVersion()
                + " (invokeDefault JDK 16+)");

        CURRENT_ROLE.set("ADMIN");
        try {
            defaultDenyProxy.transfer("M-02", 900_000L);
        } catch (InsufficientBalanceException e) {
            System.out.println("[FIXED-PROXY-EXC] bat dung domain exception: " + e.getClass().getSimpleName()
                    + " (" + e.getMessage() + ")");
        }

        // Thu INTERN goi THANG defaultDenyProxy.batchPayout() -&gt; bi chan ngay o Proxy!
        CURRENT_ROLE.set("INTERN");
        try {
            defaultDenyProxy.batchPayout(List.of("M-HACK-DIRECT"), 100_000L);
        } catch (SecurityException e) {
            System.out.println("[FIXED-PROXY-DIRECT-DENY] " + e.getMessage());
        }

        // 3) Thiet ke sach: bo han batchPayout khoi TransferGateway + boc default-deny + dieu phoi qua BatchPayoutCoordinator
        HardenedTransferGateway cleanTarget = new HardenedTransferGateway(400_000L);
        TransferGateway transferProxy = (TransferGateway) Proxy.newProxyInstance(
                TransferGateway.class.getClassLoader(),
                new Class&lt;?&gt;[]{TransferGateway.class},
                (proxy, method, a) -&gt; {
                    if (!PUBLIC_METHODS.contains(method.getName()) &amp;&amp; !"ADMIN".equals(CURRENT_ROLE.get())) {
                        auditLog.add("DENY:" + CURRENT_ROLE.get() + ":" + method.getName());
                        throw new SecurityException("Role " + CURRENT_ROLE.get()
                                + " bi chan o Proxy (default-deny: " + method.getName() + ")!");
                    }
                    try {
                        Object result = method.invoke(cleanTarget, a);
                        auditLog.add("OK:" + CURRENT_ROLE.get() + ":" + method.getName());
                        return result;
                    } catch (InvocationTargetException e) {
                        auditLog.add("ERR:" + CURRENT_ROLE.get() + ":" + e.getTargetException().getClass().getSimpleName());
                        throw e.getTargetException();
                    }
                });
        BatchPayoutCoordinator coordinator = new BatchPayoutCoordinator(transferProxy);
        CURRENT_ROLE.set("INTERN");
        try {
            coordinator.runBatch(List.of("M-HACK-2"), 100_000L);
        } catch (SecurityException e) {
            System.out.println("[FIXED-COORDINATOR] chan thanh cong: " + e.getMessage());
        } finally {
            CURRENT_ROLE.remove();
        }
        System.out.println("[FIXED-AUDIT-LOG] " + auditLog);
    }
}</code></pre>
<p><strong>Ticket 3 — Complete runnable file:</strong> <code>chay/jvc-11-3-lab/03-phieu3-iterator-strategy-template-flow-command.java</code></p>
<pre><code class="language-java">import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.locks.AbstractQueuedSynchronizer;

class Phieu3IteratorStrategyTemplateFlowCommand {

    // ===== PHAN A: STRATEGY (Comparator ghep nhieu tieu chi) =====
    record PayoutItem(String txId, int riskScore, long amountVnd, String merchantCode) {}

    // ===== PHAN B: TEMPLATE METHOD (AbstractList &amp; AbstractQueuedSynchronizer) =====
    static final class ZeroCopyBatchSlice extends AbstractList&lt;String&gt; {
        private final String[] backing;
        private final int offset;
        private final int length;

        ZeroCopyBatchSlice(String[] backing, int offset, int length) {
            this.backing = backing;
            this.offset = offset;
            this.length = length;
        }

        @Override
        public String get(int index) {
            Objects.checkIndex(index, length);
            return backing[offset + index];
        }

        @Override
        public int size() { return length; }
    }

    static final class SettlementPermitGate {
        private static final class Sync extends AbstractQueuedSynchronizer {
            Sync(int permits) { setState(permits); }

            @Override
            protected int tryAcquireShared(int acquires) {
                for (;;) {
                    int available = getState();
                    int remaining = available - acquires;
                    if (remaining &lt; 0 || compareAndSetState(available, remaining)) {
                        return remaining;
                    }
                }
            }

            @Override
            protected boolean tryReleaseShared(int releases) {
                for (;;) {
                    int current = getState();
                    int next = current + releases;
                    if (compareAndSetState(current, next)) return true;
                }
            }
        }

        private final Sync sync;
        SettlementPermitGate(int permits) { this.sync = new Sync(permits); }
        void acquire() throws InterruptedException { sync.acquireSharedInterruptibly(1); }
        void release() { sync.releaseShared(1); }
    }

    // ===== PHAN C: OBSERVER HIEN DAI (Flow API) &amp; COMMAND =====
    record WebhookEvent(int seq, String merchantId) {}

    static final class SlowWebhookSubscriber implements Flow.Subscriber&lt;WebhookEvent&gt; {
        private final long workMs;
        private final CountDownLatch doneLatch = new CountDownLatch(1);
        private final AtomicInteger received = new AtomicInteger();
        private Flow.Subscription subscription;

        SlowWebhookSubscriber(long workMs) { this.workMs = workMs; }

        @Override
        public void onSubscribe(Flow.Subscription subscription) {
            this.subscription = subscription;
            subscription.request(1); // pull backpressure: moi lan chi xin 1 su kien
        }

        @Override
        public void onNext(WebhookEvent item) {
            try { Thread.sleep(workMs); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            received.incrementAndGet();
            subscription.request(1);
        }

        @Override
        public void onError(Throwable throwable) { doneLatch.countDown(); }

        @Override
        public void onComplete() { doneLatch.countDown(); }

        int awaitDelivered() throws InterruptedException {
            doneLatch.await(5, TimeUnit.SECONDS);
            return received.get();
        }
    }

    sealed interface LedgerCmd permits CreditCmd, FeeCmd {
        String label();
        void execute(Map&lt;String, Long&gt; balances);
        void undo(Map&lt;String, Long&gt; balances);
    }

    record CreditCmd(String merchant, long amount) implements LedgerCmd {
        public String label() { return "CREDIT(" + merchant + ", +" + amount + ")"; }
        public void execute(Map&lt;String, Long&gt; balances) { balances.merge(merchant, amount, Long::sum); }
        public void undo(Map&lt;String, Long&gt; balances) { balances.merge(merchant, -amount, Long::sum); }
    }

    record FeeCmd(String merchant, long fee) implements LedgerCmd {
        public String label() { return "FEE(" + merchant + ", -" + fee + ")"; }
        public void execute(Map&lt;String, Long&gt; balances) { balances.merge(merchant, -fee, Long::sum); }
        public void undo(Map&lt;String, Long&gt; balances) { balances.merge(merchant, fee, Long::sum); }
    }

    static final class LedgerCommandInvoker {
        private final Map&lt;String, Long&gt; balances = new LinkedHashMap&lt;&gt;();
        private final Deque&lt;LedgerCmd&gt; history = new ArrayDeque&lt;&gt;();

        void run(LedgerCmd cmd) {
            cmd.execute(balances);
            history.push(cmd);
        }

        String undoLast() {
            LedgerCmd last = history.pop();
            last.undo(balances);
            return last.label();
        }

        long balanceOf(String merchant) { return balances.getOrDefault(merchant, 0L); }
    }

    public static void main(String[] args) throws Exception {
        System.out.println("=== PHAN A: ITERATOR (BAY PHAN TU AP CHOT) &amp; STRATEGY ===");
        // 1) Xoa phan tu ap chot "TX-2" trong for-each: KHONG nem CME, bo sot "TX-3"!
        List&lt;String&gt; listPenultimate = new ArrayList&lt;&gt;(List.of("TX-1", "TX-2", "TX-3"));
        List&lt;String&gt; visitedPenultimate = new ArrayList&lt;&gt;();
        boolean cmePenultimate = false;
        try {
            for (String tx : listPenultimate) {
                visitedPenultimate.add(tx);
                if ("TX-2".equals(tx)) listPenultimate.remove(tx); // cursor=2 == size=2 -&gt; hasNext() false!
            }
        } catch (ConcurrentModificationException e) {
            cmePenultimate = true;
        }

        // 2) Xoa phan tu dau "TX-1" trong for-each: NEM CME ngay vong tiep theo!
        List&lt;String&gt; listFirst = new ArrayList&lt;&gt;(List.of("TX-1", "TX-2", "TX-3"));
        boolean cmeFirst = false;
        try {
            for (String tx : listFirst) {
                if ("TX-1".equals(tx)) listFirst.remove(tx);
            }
        } catch (ConcurrentModificationException e) {
            cmeFirst = true;
        }

        // 3) Sua chuan bang Iterator.remove()
        List&lt;String&gt; listFixed = new ArrayList&lt;&gt;(List.of("TX-1", "TX-2", "TX-3"));
        List&lt;String&gt; visitedFixed = new ArrayList&lt;&gt;();
        for (Iterator&lt;String&gt; it = listFixed.iterator(); it.hasNext(); ) {
            String tx = it.next();
            visitedFixed.add(tx);
            if ("TX-2".equals(tx)) it.remove();
        }
        System.out.println("[ITER-PENULTIMATE] cme=" + cmePenultimate + ", visited=" + visitedPenultimate
                + ", remaining=" + listPenultimate + " (BO SOT TX-3!)");
        System.out.println("[ITER-FIRST]       cme=" + cmeFirst);
        System.out.println("[ITER-FIXED]       visited=" + visitedFixed + ", remaining=" + listFixed);

        // Strategy: Comparator ghep nhieu tang + doi nong RejectedExecutionHandler
        List&lt;PayoutItem&gt; items = new ArrayList&lt;&gt;(List.of(
                new PayoutItem("P1", 2, 500_000L, "M-B"),
                new PayoutItem("P2", 5, 100_000L, null),
                new PayoutItem("P3", 5, 300_000L, "M-A"),
                new PayoutItem("P4", 5, 300_000L, null)
        ));
        Comparator&lt;PayoutItem&gt; riskThenAmountThenMerchant = Comparator
                .comparingInt(PayoutItem::riskScore).reversed()
                .thenComparing(Comparator.comparingLong(PayoutItem::amountVnd).reversed())
                .thenComparing(PayoutItem::merchantCode, Comparator.nullsLast(Comparator.naturalOrder()));
        items.sort(riskThenAmountThenMerchant);
        System.out.println("[STRATEGY-SORT]    order=" + items.stream().map(PayoutItem::txId).toList());

        ThreadPoolExecutor pool = new ThreadPoolExecutor(1, 1, 0L, TimeUnit.MILLISECONDS, new ArrayBlockingQueue&lt;&gt;(1));
        CountDownLatch blockFirst = new CountDownLatch(1);
        CountDownLatch firstStarted = new CountDownLatch(1);
        pool.execute(() -&gt; {
            firstStarted.countDown();
            try { blockFirst.await(); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        });
        firstStarted.await();
        pool.execute(() -&gt; {}); // lap day hang doi 1 cho
        String abortRes;
        try {
            pool.execute(() -&gt; {});
            abortRes = "ACCEPTED";
        } catch (RejectedExecutionException e) {
            abortRes = "RejectedExecutionException";
        }
        pool.setRejectedExecutionHandler(new ThreadPoolExecutor.CallerRunsPolicy());
        String[] callerThread = new String[1];
        pool.execute(() -&gt; callerThread[0] = Thread.currentThread().getName());
        blockFirst.countDown();
        pool.shutdown();
        pool.awaitTermination(3, TimeUnit.SECONDS);
        System.out.println("[STRATEGY-POOL]    AbortPolicy=" + abortRes + ", CallerRunsPolicyRanOn=" + callerThread[0]);

        System.out.println("&#92;n=== PHAN B: TEMPLATE METHOD (AbstractList &amp; AQS) ===");
        String[] rawIds = {"BATCH-0", "BATCH-1", "BATCH-2", "BATCH-3", "BATCH-4"};
        ZeroCopyBatchSlice slice = new ZeroCopyBatchSlice(rawIds, 1, 3);
        String addErr;
        try {
            slice.add("BATCH-X");
            addErr = "OK";
        } catch (UnsupportedOperationException e) {
            addErr = "UnsupportedOperationException";
        }
        System.out.println("[TEMPLATE-LIST]    slice=" + slice + ", indexOf(BATCH-3)=" + slice.indexOf("BATCH-3")
                + ", add()=" + addErr);

        SettlementPermitGate gate = new SettlementPermitGate(2);
        AtomicInteger active = new AtomicInteger();
        AtomicInteger peakActive = new AtomicInteger();
        AtomicInteger completed = new AtomicInteger();
        CountDownLatch gateDone = new CountDownLatch(6);
        for (int i = 0; i &lt; 6; i++) {
            new Thread(() -&gt; {
                try {
                    gate.acquire(); // goi TRUOC try/finally release() de bi interrupt luc cho khong nha permit chua lay!
                    try {
                        int cur = active.incrementAndGet();
                        peakActive.accumulateAndGet(cur, Math::max);
                        Thread.sleep(25);
                        active.decrementAndGet();
                        completed.incrementAndGet();
                    } finally {
                        gate.release();
                    }
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                } finally {
                    gateDone.countDown();
                }
            }, "settle-" + i).start();
        }
        gateDone.await();
        System.out.println("[TEMPLATE-AQS]     permits=2, threads=6, peakActive=" + peakActive.get()
                + ", completed=" + completed.get() + "/6");

        System.out.println("&#92;n=== PHAN C: FLOW API BACKPRESSURE &amp; COMMAND/FUTURETASK ===");
        ExecutorService flowExec = Executors.newSingleThreadExecutor(r -&gt; new Thread(r, "flow-delivery"));
        try {
            // Mode 1: submit() phanh nguon phat -&gt; 0 drop
            int sub1Delivered;
            try (SubmissionPublisher&lt;WebhookEvent&gt; pub1 = new SubmissionPublisher&lt;&gt;(flowExec, 4)) {
                SlowWebhookSubscriber sub1 = new SlowWebhookSubscriber(15);
                pub1.subscribe(sub1);
                for (int i = 1; i &lt;= 10; i++) pub1.submit(new WebhookEvent(i, "M-01"));
                pub1.close();
                sub1Delivered = sub1.awaitDelivered();
            }

            // Mode 2: offer() khong chan nguon phat -&gt; bo su kien tran bo dem
            int sub2Delivered;
            int sub2Dropped = 0;
            try (SubmissionPublisher&lt;WebhookEvent&gt; pub2 = new SubmissionPublisher&lt;&gt;(flowExec, 4)) {
                SlowWebhookSubscriber sub2 = new SlowWebhookSubscriber(20);
                pub2.subscribe(sub2);
                for (int i = 1; i &lt;= 10; i++) {
                    int lag = pub2.offer(new WebhookEvent(i, "M-01"), null);
                    if (lag &lt; 0) sub2Dropped++;
                }
                pub2.close();
                sub2Delivered = sub2.awaitDelivered();
            }
            System.out.println("[FLOW-SUBMIT]      sent=10, delivered=" + sub1Delivered + ", dropped=" + (10 - sub1Delivered));
            System.out.println("[FLOW-OFFER]       sent=10, delivered=" + sub2Delivered + ", dropped=" + sub2Dropped
                    + ", sumCheck=" + (sub2Delivered + sub2Dropped));
        } finally {
            flowExec.shutdown();
            flowExec.awaitTermination(3, TimeUnit.SECONDS);
        }

        // Command + RunnableAdapter + FutureTask + undoLast()
        LedgerCommandInvoker invoker = new LedgerCommandInvoker();
        invoker.run(new CreditCmd("M-PHO", 500_000L));
        invoker.run(new FeeCmd("M-PHO", 7_500L));
        long afterFee = invoker.balanceOf("M-PHO");
        String undone = invoker.undoLast();
        long afterUndo = invoker.balanceOf("M-PHO");

        Callable&lt;String&gt; adaptedCmd = Executors.callable(() -&gt; invoker.run(new FeeCmd("M-PHO", 5_000L)), "FEE_APPLIED");
        FutureTask&lt;String&gt; ft = new FutureTask&lt;&gt;(adaptedCmd);
        ft.run();
        System.out.println("[COMMAND-INVOKER]  afterFee=" + afterFee + ", undone=" + undone
                + ", afterUndo=" + afterUndo + ", futureTaskResult=" + ft.get()
                + ", finalBalance=" + invoker.balanceOf("M-PHO")
                + ", adapterClass=" + adaptedCmd.getClass().getSimpleName());
    }
}</code></pre>
<p><strong>Milestone 11 — Complete runnable file:</strong> <code>chay/jvc-11-3-lab/04-ctcache-moc11.java</code></p>
<pre><code class="language-java">import java.lang.reflect.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;
import java.util.concurrent.atomic.LongAdder;
import java.util.function.LongSupplier;
import java.util.function.Supplier;

class CtCacheMoc11 {

    // ===== 1. BUILDER BAT BIEN + FLYWEIGHT + ENUM SINGLETON (BAI 11.1) =====
    enum EvictionPolicy { LRU, LFU }

    static final class CacheOptions {
        final int maxEntries;
        final int maxValueBytes;
        final EvictionPolicy evictionPolicy;
        final Set&lt;String&gt; allowedWriteRoles;

        private CacheOptions(Builder b) {
            this.maxEntries = b.maxEntries;
            this.maxValueBytes = b.maxValueBytes;
            this.evictionPolicy = b.evictionPolicy;
            this.allowedWriteRoles = Set.copyOf(b.allowedWriteRoles);
        }

        static Builder builder() { return new Builder(); }

        static final class Builder {
            private int maxEntries = 100;
            private int maxValueBytes = 1024;
            private EvictionPolicy evictionPolicy = EvictionPolicy.LRU;
            private Set&lt;String&gt; allowedWriteRoles = Set.of("ADMIN", "SVC");

            Builder maxEntries(int n) { this.maxEntries = n; return this; }
            Builder maxValueBytes(int b) { this.maxValueBytes = b; return this; }
            Builder evictionPolicy(EvictionPolicy p) { this.evictionPolicy = Objects.requireNonNull(p); return this; }
            Builder allowedWriteRoles(Set&lt;String&gt; roles) { this.allowedWriteRoles = Objects.requireNonNull(roles); return this; }

            CacheOptions build() {
                if (maxEntries &lt;= 0) throw new IllegalArgumentException("maxEntries &gt; 0");
                if (maxValueBytes &lt;= 0) throw new IllegalArgumentException("maxValueBytes &gt; 0");
                if (allowedWriteRoles.isEmpty()) throw new IllegalArgumentException("allowedWriteRoles rong");
                return new CacheOptions(this);
            }
        }
    }

    // Flyweight cho metadata namespace + muc TTL (tuyet doi khong synchronized tren Flyweight!)
    static final class NamespaceMeta {
        private static final ConcurrentHashMap&lt;String, NamespaceMeta&gt; POOL = new ConcurrentHashMap&lt;&gt;();
        final String namespace;
        final String tier;

        private NamespaceMeta(String namespace, String tier) {
            this.namespace = namespace;
            this.tier = tier;
        }

        static NamespaceMeta of(String namespace, String tier) {
            return POOL.computeIfAbsent(namespace + ":" + tier, k -&gt; new NamespaceMeta(namespace, tier));
        }

        static int poolSize() { return POOL.size(); }
    }

    // Enum Singleton dong ho he thong (chong Reflection + Deserialization)
    enum SystemClockSingleton implements LongSupplier {
        INSTANCE;
        private final AtomicLong tick = new AtomicLong(1_000_000L);
        @Override public long getAsLong() { return tick.incrementAndGet(); }
    }

    // ===== 2. CONTRACT + DOMAIN EXCEPTION + STRATEGY + DECORATOR + ADAPTER + PROXY (BAI 11.2) =====
    static final class CachePayloadLimitException extends Exception {
        CachePayloadLimitException(String msg) { super(msg); }
    }

    interface CacheEngine {
        String get(String key);
        String set(String key, String value, NamespaceMeta meta) throws CachePayloadLimitException;
        String del(String key);
        List&lt;String&gt; keysSnapshot();
        default String describe() { return "CTCache-Moc11"; }
    }

    static final class EntryRecord {
        final String key;
        String value;
        final NamespaceMeta meta;
        long lastAccessTick;
        long hitCount;

        EntryRecord(String key, String value, NamespaceMeta meta, long tick) {
            this.key = key;
            this.value = value;
            this.meta = meta;
            this.lastAccessTick = tick;
            this.hitCount = 1;
        }
    }

    // Strategy chon nan nhan day ra (LRU vs LFU) bang Comparator
    static Comparator&lt;EntryRecord&gt; evictionComparator(EvictionPolicy policy) {
        return switch (policy) {
            case LRU -&gt; Comparator.comparingLong((EntryRecord e) -&gt; e.lastAccessTick)
                    .thenComparing(e -&gt; e.key);
            case LFU -&gt; Comparator.comparingLong((EntryRecord e) -&gt; e.hitCount)
                    .thenComparingLong(e -&gt; e.lastAccessTick)
                    .thenComparing(e -&gt; e.key);
        };
    }

    // Ban rut gon don-tep de minh hoa mau thiet ke (1 khoa synchronized, LinkedHashMap, quet O(n) tim nan nhan).
    // Khi rap vao repo CTCache that, giu nguyen engine chia manh khoa ReentrantLock + LRU O(1) + TTL cua Moc 10 sau interface CacheEngine!
    static final class CoreCacheEngine implements CacheEngine {
        private final int maxEntries;
        private final EvictionPolicy policy;
        private final Comparator&lt;EntryRecord&gt; victimStrategy;
        private final LongSupplier clock;
        private final Map&lt;String, EntryRecord&gt; store = new LinkedHashMap&lt;&gt;();
        private final List&lt;String&gt; evictedKeys = new ArrayList&lt;&gt;();

        CoreCacheEngine(CacheOptions opts, LongSupplier clock) {
            this.maxEntries = opts.maxEntries;
            this.policy = opts.evictionPolicy;
            this.victimStrategy = evictionComparator(opts.evictionPolicy);
            this.clock = clock;
        }

        @Override
        public synchronized String get(String key) {
            EntryRecord rec = store.get(key);
            if (rec == null) return null;
            rec.lastAccessTick = clock.getAsLong();
            rec.hitCount++;
            return rec.value;
        }

        @Override
        public synchronized String set(String key, String value, NamespaceMeta meta) {
            EntryRecord existing = store.get(key);
            if (existing != null) {
                String prev = existing.value;
                existing.value = value;
                existing.lastAccessTick = clock.getAsLong();
                existing.hitCount++;
                return prev;
            }
            if (store.size() &gt;= maxEntries) {
                EntryRecord victim = store.values().stream().min(victimStrategy).orElseThrow();
                store.remove(victim.key);
                evictedKeys.add(victim.key);
            }
            store.put(key, new EntryRecord(key, value, meta, clock.getAsLong()));
            return null;
        }

        @Override
        public synchronized String del(String key) {
            EntryRecord removed = store.remove(key);
            return removed == null ? null : removed.value;
        }

        @Override
        public synchronized List&lt;String&gt; keysSnapshot() {
            return List.copyOf(store.keySet()); // snapshot bat bien, khong dung live view!
        }

        @Override
        public String describe() {
            return "CTCache-Moc11(" + policy + ")";
        }

        synchronized List&lt;String&gt; evictedKeysSnapshot() {
            return List.copyOf(evictedKeys);
        }
    }

    // Decorator 1: do hit/miss bang LongAdder (khong false sharing)
    static final class MetricsCacheDecorator implements CacheEngine {
        private final CacheEngine delegate;
        final LongAdder hits = new LongAdder();
        final LongAdder misses = new LongAdder();
        final LongAdder writes = new LongAdder();

        MetricsCacheDecorator(CacheEngine delegate) { this.delegate = delegate; }

        @Override
        public String get(String key) {
            String v = delegate.get(key);
            if (v != null) hits.increment(); else misses.increment();
            return v;
        }

        @Override
        public String set(String key, String value, NamespaceMeta meta) throws CachePayloadLimitException {
            writes.increment();
            return delegate.set(key, value, meta);
        }

        @Override public String del(String key) { return delegate.del(key); }
        @Override public List&lt;String&gt; keysSnapshot() { return delegate.keysSnapshot(); }
        @Override public String describe() { return delegate.describe(); }
    }

    // Decorator 2: kiem soat kich thuoc payload UTF-8
    static final class PayloadGuardDecorator implements CacheEngine {
        private final CacheEngine delegate;
        private final int maxBytes;

        PayloadGuardDecorator(CacheEngine delegate, int maxBytes) {
            this.delegate = delegate;
            this.maxBytes = maxBytes;
        }

        @Override public String get(String key) { return delegate.get(key); }

        @Override
        public String set(String key, String value, NamespaceMeta meta) throws CachePayloadLimitException {
            int len = value.getBytes(StandardCharsets.UTF_8).length;
            if (len &gt; maxBytes) {
                throw new CachePayloadLimitException("Payload vuot gioi han " + maxBytes + " byte: " + len + " byte");
            }
            return delegate.set(key, value, meta);
        }

        @Override public String del(String key) { return delegate.del(key); }
        @Override public List&lt;String&gt; keysSnapshot() { return delegate.keysSnapshot(); }
        @Override public String describe() { return delegate.describe(); }
    }

    // Adapter: chuyen doi Map&lt;String, String&gt; cu thanh CacheEngine
    static final class LegacyMapAdapter implements CacheEngine {
        private final Map&lt;String, String&gt; legacy;
        LegacyMapAdapter(Map&lt;String, String&gt; legacy) { this.legacy = legacy; }
        @Override public String get(String key) { return legacy.get(key); }
        @Override public String set(String key, String value, NamespaceMeta meta) { return legacy.put(key, value); }
        @Override public String del(String key) { return legacy.remove(key); }
        @Override public List&lt;String&gt; keysSnapshot() { return List.copyOf(legacy.keySet()); }
    }

    static final Set&lt;String&gt; READ_ONLY_CACHE_METHODS = Set.of(
            "get", "keysSnapshot", "describe", "toString", "hashCode", "equals");

    // Dynamic Proxy: mac dinh tu choi (default-deny) + boc InvocationTargetException + invoke(target) giu @Override describe()
    static CacheEngine wrapWithSecurityProxy(CacheEngine target, Set&lt;String&gt; writeRoles, Supplier&lt;String&gt; roleSupplier) {
        return (CacheEngine) Proxy.newProxyInstance(
                CacheEngine.class.getClassLoader(),
                new Class&lt;?&gt;[]{CacheEngine.class},
                (proxy, method, args) -&gt; {
                    String name = method.getName();
                    if (!READ_ONLY_CACHE_METHODS.contains(name) &amp;&amp; !writeRoles.contains(roleSupplier.get())) {
                        throw new SecurityException("Role " + roleSupplier.get() + " khong co quyen " + name);
                    }
                    try {
                        // Proxy co target -&gt; dung method.invoke(target, args) de giu nguyen @Override describe()!
                        return method.invoke(target, args);
                    } catch (InvocationTargetException e) {
                        throw e.getTargetException();
                    }
                });
    }

    // ===== 3. TEMPLATE METHOD + COMMAND + FLOW OBSERVER =====
    record CacheAuditEvent(String op, String key, String detail) {}
    record ApplyOutcome(String previousValue, String detail) {}

    static abstract class AbstractCacheCommand {
        final String key;
        protected String previousValue;

        AbstractCacheCommand(String key) { this.key = key; }

        // Template Method (final): lay gia tri cu nguyen tu tu engine.set/del (KHONG goi get() truoc de tranh tang hits/LFU)
        final void execute(CacheEngine engine, SubmissionPublisher&lt;CacheAuditEvent&gt; auditPub, AtomicInteger dropped)
                throws CachePayloadLimitException {
            validate();
            ApplyOutcome outcome = applyCore(engine);
            previousValue = outcome.previousValue();
            int lag = auditPub.offer(new CacheAuditEvent(opName(), key, outcome.detail()), null);
            if (lag &lt; 0) dropped.incrementAndGet();
        }

        // Gioi han demo don luong: neu luong khac ghi xen giua execute() va undo() se bi de;
        // fallbackMeta chi dung khi khoa da bi xoa/evict giua execute() va undo() (set() tao muc moi); khoa con thi set() chi doi value, meta goc giu nguyen; khong khoi phuc khoa bi evict luc set().
        final void undo(CacheEngine engine, NamespaceMeta fallbackMeta) throws CachePayloadLimitException {
            if (previousValue == null) {
                engine.del(key);
            } else {
                engine.set(key, previousValue, fallbackMeta);
            }
        }

        protected void validate() {
            if (key == null || key.isBlank()) throw new IllegalArgumentException("key rong");
        }

        protected abstract String opName();
        protected abstract ApplyOutcome applyCore(CacheEngine engine) throws CachePayloadLimitException;
    }

    static final class SetCommand extends AbstractCacheCommand {
        private final String value;
        private final NamespaceMeta meta;

        SetCommand(String key, String value, NamespaceMeta meta) {
            super(key);
            this.value = value;
            this.meta = meta;
        }

        @Override protected String opName() { return "SET"; }
        @Override protected ApplyOutcome applyCore(CacheEngine engine) throws CachePayloadLimitException {
            String prev = engine.set(key, value, meta);
            return new ApplyOutcome(prev, "valLen=" + value.length());
        }
    }

    static final class SlowAuditSubscriber implements Flow.Subscriber&lt;CacheAuditEvent&gt; {
        private final CountDownLatch done = new CountDownLatch(1);
        private final AtomicInteger received = new AtomicInteger();
        private Flow.Subscription sub;

        @Override public void onSubscribe(Flow.Subscription s) { this.sub = s; s.request(1); }
        @Override public void onNext(CacheAuditEvent item) {
            try { Thread.sleep(15); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            received.incrementAndGet();
            sub.request(1);
        }
        @Override public void onError(Throwable t) { done.countDown(); }
        @Override public void onComplete() { done.countDown(); }
        int awaitCount() throws InterruptedException { done.await(5, TimeUnit.SECONDS); return received.get(); }
    }

    public static void main(String[] args) throws Exception {
        CacheOptions optsLfu = CacheOptions.builder()
                .maxEntries(2)
                .maxValueBytes(32)
                .evictionPolicy(EvictionPolicy.LFU)
                .allowedWriteRoles(Set.of("ADMIN", "SVC"))
                .build();

        NamespaceMeta m1 = NamespaceMeta.of("session", "HOT");
        NamespaceMeta m2 = NamespaceMeta.of("session", "HOT");
        System.out.println("[MOC11-CREATIONAL] flyweightSame=" + (m1 == m2)
                + ", poolSize=" + NamespaceMeta.poolSize()
                + ", clockEnum=" + SystemClockSingleton.INSTANCE.name());

        CoreCacheEngine core = new CoreCacheEngine(optsLfu, SystemClockSingleton.INSTANCE);
        MetricsCacheDecorator metrics = new MetricsCacheDecorator(core);
        PayloadGuardDecorator guarded = new PayloadGuardDecorator(metrics, optsLfu.maxValueBytes);

        String[] currentRole = {"ADMIN"};
        CacheEngine proxyEngine = wrapWithSecurityProxy(guarded, optsLfu.allowedWriteRoles, () -&gt; currentRole[0]);

        // Kiem tra default method + Decorator + Strategy LFU
        proxyEngine.set("k1", "alpha", m1);
        proxyEngine.set("k2", "beta", m1);
        proxyEngine.get("k1"); // tang hitCount cua k1 len 2
        proxyEngine.get("k1"); // hitCount cua k1 len 3 -&gt; LFU se day k2 khi k3 vao!
        proxyEngine.set("k3", "gamma", m1);
        System.out.println("[MOC11-LFU+DECORATOR] describe=" + proxyEngine.describe()
                + ", keys=" + proxyEngine.keysSnapshot()
                + ", evicted=" + core.evictedKeysSnapshot()
                + ", hits=" + metrics.hits.sum()
                + ", writes=" + metrics.writes.sum());

        // Kiem tra Dynamic Proxy: boc dung CachePayloadLimitException &amp; chan role READER
        String payloadErr;
        try {
            proxyEngine.set("k4", "chuoi-nay-dai-hon-32-byte-UTF8-chac-chan-bi-chan", m1);
            payloadErr = "NONE";
        } catch (CachePayloadLimitException e) {
            payloadErr = e.getClass().getSimpleName();
        }
        currentRole[0] = "READER";
        String rbacErr;
        try {
            proxyEngine.del("k1");
            rbacErr = "NONE";
        } catch (SecurityException e) {
            rbacErr = e.getClass().getSimpleName();
        }
        currentRole[0] = "ADMIN";
        System.out.println("[MOC11-PROXY] payloadGuard=" + payloadErr + ", readerBlocked=" + rbacErr);

        // Kiem tra Adapter cho Map cu
        Map&lt;String, String&gt; legacy = new HashMap&lt;&gt;(Map.of("old:1", "v1"));
        CacheEngine adapted = new LegacyMapAdapter(legacy);
        adapted.set("old:2", "v2", m1);
        System.out.println("[MOC11-ADAPTER] legacyKeys=" + adapted.keysSnapshot().stream().sorted().toList());

        // Kiem tra Template Method + Command undo + Flow Observer offer()
        ExecutorService auditExec = Executors.newSingleThreadExecutor(r -&gt; new Thread(r, "ctcache-audit-flow"));
        AtomicInteger dropped = new AtomicInteger();
        int delivered;
        try (SubmissionPublisher&lt;CacheAuditEvent&gt; pub = new SubmissionPublisher&lt;&gt;(auditExec, 4)) {
            SlowAuditSubscriber sub = new SlowAuditSubscriber();
            pub.subscribe(sub);

            SetCommand overwriteK1 = new SetCommand("k1", "alpha-v2", m1);
            overwriteK1.execute(proxyEngine, pub, dropped);
            String afterSet = proxyEngine.get("k1");
            overwriteK1.undo(proxyEngine, m1);
            String afterUndo = proxyEngine.get("k1");

            for (int i = 0; i &lt; 8; i++) {
                new SetCommand("k1", "v" + i, m1).execute(proxyEngine, pub, dropped);
            }
            pub.close();
            delivered = sub.awaitCount();
            System.out.println("[MOC11-CMD+FLOW] afterSet=" + afterSet + ", afterUndo=" + afterUndo
                    + ", auditSent=9, delivered=" + delivered + ", dropped=" + dropped.get()
                    + ", sumCheck=" + (delivered + dropped.get()));
        } finally {
            auditExec.shutdown();
            auditExec.awaitTermination(3, TimeUnit.SECONDS);
        }
        System.out.println("[MOC11-FINAL] daTatSach=" + auditExec.isTerminated());
    }
}</code></pre>
<p><strong>Node.js comparison — Complete runnable file:</strong> <code>chay/jvc-11-3-lab/05-node-patterns-vs-java.js</code></p>
<pre><code class="language-javascript">// So sanh nhanh: Proxy &amp; Decorator/Middleware trong Node.js vs Java 21
const roleCtx = { role: 'INTERN' };

const rawGateway = {
  transfer(merchant, amount) {
    return &#96;PAID:&#36;{merchant}:&#36;{amount}&#96;;
  },
  batchBypass(merchants, amount) {
    // Goi this.transfer() trong JS Proxy: neu goi qua proxy.batchBypass(), &#96;this&#96; LA proxy!
    // Nhung neu goi rawGateway.transfer() truc tiep ben trong -&gt; van vuot rao!
    return merchants.map((m) =&gt; this.transfer(m, amount));
  },
};

const guardedGateway = new Proxy(rawGateway, {
  get(target, prop, receiver) {
    if (prop === 'transfer') {
      return (merchant, amount) =&gt; {
        if (roleCtx.role !== 'ADMIN') {
          throw new Error(&#96;Role &#36;{roleCtx.role} bi chan o JS Proxy&#96;);
        }
        return target.transfer(merchant, amount);
      };
    }
    return Reflect.get(target, prop, receiver);
  },
});

let jsBatchErr = 'NONE';
try {
  guardedGateway.batchBypass(['M-01'], 100000);
} catch (e) {
  jsBatchErr = e.message;
}
roleCtx.role = 'ADMIN';
const jsAdminOk = guardedGateway.batchBypass(['M-01'], 100000);

// Decorator dang Express middleware pipeline (ham boc ham)
const coreFn = (req) =&gt; &#96;OK:&#36;{req.path}&#96;;
const withTiming = (next) =&gt; (req) =&gt; &#96;[timed] &#36;{next(req)}&#96;;
const withAuth = (next) =&gt; (req) =&gt; (req.role === 'ADMIN' ? next(req) : 'DENY:403');
const pipeline = withTiming(withAuth(coreFn));

console.log(&#96;[NODE-PROXY] internBlocked=&#36;{jsBatchErr}&#96;);
console.log(&#96;[NODE-PROXY] adminResult=&#36;{jsAdminOk.join(',')}&#96;);
console.log(&#96;[NODE-DECORATOR] reader=&#36;{pipeline({ path: '/payout', role: 'READER' })}, admin=&#36;{pipeline({ path: '/payout', role: 'ADMIN' })}&#96;);</code></pre>
<p><strong>Batch runner script (<code>chay.sh</code>):</strong> <code>chay/jvc-11-3-lab/chay.sh</code></p>
<pre><code class="language-bash">#!/bin/sh
set -e
JAVA_BIN="/opt/homebrew/opt/openjdk@21/bin"
if [ -x "$JAVA_BIN/java" ]; then
  JAVA="$JAVA_BIN/java"
  JAVAC="$JAVA_BIN/javac"
  JAVAP="$JAVA_BIN/javap"
else
  JAVA="java"
  JAVAC="javac"
  JAVAP="javap"
fi

DIR="chay/jvc-11-3-lab"
mkdir -p "$DIR/build"

"$JAVA" "$DIR/01-phieu1-creational-flyweight-builder-singleton.java" &gt; "$DIR/01-phieu1-creational-flyweight-builder-singleton.txt" 2&gt;&amp;1
"$JAVA" -XX:AutoBoxCacheMax=500 "$DIR/01-phieu1-creational-flyweight-builder-singleton.java" &gt; "$DIR/01b-phieu1-autobox500.txt" 2&gt;&amp;1
"$JAVAC" -Xlint:synchronization -d "$DIR/build" "$DIR/01-phieu1-creational-flyweight-builder-singleton.java" &gt; "$DIR/01c-javac-jep390.txt" 2&gt;&amp;1
"$JAVAP" -p -c "$DIR/build/Phieu1CreationalFlyweightBuilderSingleton&#92;$EnumBatchSeq.class" &gt; "$DIR/01d-javap-enum-seq.txt" 2&gt;&amp;1

"$JAVA" "$DIR/02-phieu2-decorator-adapter-proxy.java" &gt; "$DIR/02-phieu2-decorator-adapter-proxy.txt" 2&gt;&amp;1
"$JAVA" "$DIR/03-phieu3-iterator-strategy-template-flow-command.java" &gt; "$DIR/03-phieu3-iterator-strategy-template-flow-command.txt" 2&gt;&amp;1
"$JAVA" "$DIR/04-ctcache-moc11.java" &gt; "$DIR/04-ctcache-moc11.txt" 2&gt;&amp;1
node "$DIR/05-node-patterns-vs-java.js" &gt; "$DIR/05-node-patterns-vs-java.txt" 2&gt;&amp;1

rm -rf "$DIR/build"
echo "ALL DONE"</code></pre>

<h3>🛠 Project Milestone 11 — Pattern-clean, extensible CTCache</h3>
<p>In <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-4-lab">Milestone 10</a>, you made CTCache deadlock-free, virtual-thread-safe with 0 JFR pinning events, and verified under a 3-latch stress harness. In <strong>Milestone 11</strong>, you organize CTCache's growing features cleanly using the JDK patterns from Chapter 11 — so swapping eviction policies, stacking metrics/payload guards, integrating legacy <code>Map</code> callers, enforcing RBAC, undoing writes, and streaming audit events never turn <code>CoreCacheEngine</code> into a giant tangled class.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Milestones 12–14</span><span class="lz-v">JFR/thread/heap diagnostics &amp; benchmarking → interview storytelling → capstone defense</span></div>
  <div class="lz-layer"><span class="lz-k">Milestone 11 · Now</span><span class="lz-v">Immutable <code>CacheOptions.Builder</code>, <code>NamespaceMeta</code> Flyweight, <code>SystemClockSingleton</code> Enum, <code>LRU</code>/<code>LFU</code> Strategy, Metrics + Payload Decorators, <code>LegacyMapAdapter</code>, RBAC Proxy, Template Method <code>AbstractCacheCommand</code> undo &amp; non-blocking <code>Flow</code> audit</span></div>
  <div class="lz-layer"><span class="lz-k">Milestones 0–10 · Done</span><span class="lz-v">CLI → memory → immutability → HashMap/LRU → annotations → NIO/AOF → Streams → JPMS → sharded locks → pools/TTL → liveness, 0-pin VT &amp; stress harness</span></div>
</div>

<h4>✅ Required</h4>
<ol>
  <li>Introduce <strong><code>CacheOptions.Builder</code></strong> (validating <code>maxEntries &gt; 0</code>, <code>maxValueBytes &gt; 0</code>, non-empty <code>allowedWriteRoles</code> copied via <code>Set.copyOf</code>), <strong><code>NamespaceMeta.of(...)</code></strong> Flyweight (<code>ConcurrentHashMap.computeIfAbsent</code>, strictly immutable), and <strong><code>SystemClockSingleton.INSTANCE</code></strong> Enum implementing <code>LongSupplier</code> (swappable for deterministic tests).</li>
  <li>Refactor storage behind a clean <strong><code>CacheEngine</code></strong> interface (with <code>default String describe()</code> overridden by the engine) backed by swappable <strong><code>LRU</code>/<code>LFU</code> <code>Comparator</code> Strategies</strong> inside the demo <code>CoreCacheEngine</code>, wrapped cleanly by two stackable <strong>Decorators</strong> (<code>MetricsCacheDecorator</code> using <code>LongAdder</code> + <code>PayloadGuardDecorator</code> enforcing UTF-8 byte limits, both forwarding <code>describe()</code>), plus a <strong><code>LegacyMapAdapter</code></strong> for legacy <code>Map&lt;String, String&gt;</code> callers.</li>
  <li>Wrap the decorated engine with a hardened <strong>default-deny Dynamic Proxy</strong> (<code>wrapWithSecurityProxy</code>) that allowlists only read-only/<code>Object</code> methods (requiring <code>allowedWriteRoles</code> for everything else), delegates to <code>method.invoke(target, args)</code> so <code>CoreCacheEngine.describe()</code>'s override (<code>CTCache-Moc11(LFU)</code>) is preserved, and unwraps <code>InvocationTargetException</code> so <code>CachePayloadLimitException</code> reaches callers intact.</li>
  <li>Implement a <strong>Template Method + Command</strong> hierarchy (<code>AbstractCacheCommand</code> with <code>final execute()</code> capturing the previous value atomically from <code>engine.set()</code> — without calling <code>get()</code> first — plus single-threaded demo <code>undo()</code>) publishing <code>CacheAuditEvent</code>s to a slow <code>Flow.Subscriber</code> via <code>SubmissionPublisher.offer()</code> on a dedicated executor (never blocking cache writes, shutting down cleanly with <code>daTatSach=true</code>).</li>
</ol>

<div class="callout warn"><p><strong>Important engineering note — simplified demo engine vs your real Milestone 10 CTCache:</strong> <code>CoreCacheEngine</code> inside <code>04-ctcache-moc11.java</code> is intentionally a compact single-file teaching stub using one coarse <code>synchronized</code> monitor, a single <code>LinkedHashMap</code>, no TTL expiration, and an <strong>O(n) full scan</strong> (<code>store.values().stream().min(victimStrategy)</code>) to pick an eviction victim. Compared to your <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-4-lab">Milestone 10</a> sharded <code>ReentrantLock</code> (0 virtual-thread pinning), O(1) LRU, and TTL engine, that stub would be a performance regression in production! When integrating Milestone 11 into your actual CTCache repository, <strong>keep your Milestone 10 sharded, TTL-aware engine behind the <code>CacheEngine</code> interface</strong> and wrap <em>it</em> with these Builder, Flyweight, Decorator, Adapter, Proxy, Command, and Flow layers. Also note the real trade-off of a generic <code>Comparator</code> Strategy for eviction: while clean for small demos, scanning every entry costs <strong>O(n) per eviction</strong> — real caches pair each policy with an O(1)/O(log n) structure (doubly-linked list for O(1) LRU, frequency buckets for O(1) LFU, or bounded random sampling like Redis).</p></div>

<table>
<thead><tr><th>Chapter 11 pattern</th><th>Role in CTCache Milestone 11</th><th>Concrete problem it solves</th></tr></thead>
<tbody>
<tr><td>Builder + <code>Set.copyOf</code></td><td><code>CacheOptions.builder()...build()</code></td><td>Eliminates telescoping constructors and rejects invalid limits before the cache starts.</td></tr>
<tr><td>Flyweight</td><td><code>NamespaceMeta.of(namespace, tier)</code></td><td>Shares immutable namespace metadata across millions of entries without repeating allocations.</td></tr>
<tr><td>Enum Singleton</td><td><code>SystemClockSingleton.INSTANCE</code></td><td>Provides one reflection/serialization-safe monotonic clock while still injectable as <code>LongSupplier</code>.</td></tr>
<tr><td>Strategy</td><td><code>evictionComparator(LRU | LFU)</code></td><td>Swaps victim-selection logic cleanly without <code>if/else</code> sprawl inside the demo engine (note the O(n) scan cost at scale).</td></tr>
<tr><td>Decorator</td><td><code>MetricsCacheDecorator</code> + <code>PayloadGuardDecorator</code></td><td>Adds <code>LongAdder</code> telemetry and UTF-8 size limits dynamically without subclass explosion.</td></tr>
<tr><td>Adapter</td><td><code>LegacyMapAdapter</code></td><td>Integrates legacy <code>Map&lt;String, String&gt;</code> modules into <code>CacheEngine</code> without rewriting them.</td></tr>
<tr><td>Dynamic Proxy</td><td><code>wrapWithSecurityProxy(...)</code></td><td>Enforces default-deny RBAC, preserves target overrides via <code>invoke(target)</code>, and unwraps domain exceptions in one place.</td></tr>
<tr><td>Template Method + Command</td><td><code>AbstractCacheCommand</code> + <code>SetCommand</code></td><td>Standardizes validate → atomic apply (capturing old value without extra <code>get()</code>) → audit, with single-threaded demo <code>undo()</code> (see caveats below).</td></tr>
<tr><td>Observer (<code>Flow</code> API)</td><td><code>SubmissionPublisher.offer()</code> + <code>SlowAuditSubscriber</code></td><td>Streams audit events asynchronously with bounded buffers so slow sinks never block hot writes.</td></tr>
</tbody>
</table>

<h4>⭐ Stretch (optional)</h4>
<ul>
  <li>Add a <code>DelCommand</code> subclass of <code>AbstractCacheCommand</code> and test a 3-step sequence (<code>SET → DEL → undo DEL → undo SET</code>) verifying exact key restoration.</li>
  <li>Expose a <code>BatchCommandExecutor</code> outside the proxy that executes a list of commands through <code>proxyEngine</code>, proving every write in a batch is individually checked by RBAC.</li>
</ul>

<h4>🧭 What this milestone means for each project topic</h4>
<table>
<thead><tr><th>Topic</th><th>Creational &amp; Structural Patterns</th><th>Behavioural Patterns</th></tr></thead>
<tbody>
<tr><td>CTCache (default)</td><td><code>CacheOptions.Builder</code>, <code>NamespaceMeta</code> Flyweight, <code>Metrics</code> + <code>PayloadGuard</code> Decorators, <code>LegacyMapAdapter</code>, RBAC Proxy</td><td><code>LRU</code>/<code>LFU</code> <code>Comparator</code> Strategy, <code>AbstractCacheCommand</code> Template Method + undo, <code>Flow</code> audit publisher</td></tr>
<tr><td>Durable job queue</td><td><code>JobSpec.Builder</code>, <code>QueueTenantMeta</code> Flyweight, <code>RetryDecorator</code> + <code>CompressionDecorator</code>, Auth Proxy</td><td><code>Priority</code>/<code>FIFO</code> <code>Comparator</code> Strategy, <code>AbstractJobStep</code> Template Method, <code>Flow</code> dead-letter stream</td></tr>
<tr><td>Rate limiter</td><td><code>PolicyConfig.Builder</code>, <code>RouteRule</code> Flyweight, <code>MetricsLimiterDecorator</code>, Legacy Map Adapter, RBAC Proxy</td><td>Swappable <code>TokenBucket</code> / <code>SlidingWindow</code> Strategy, <code>Flow</code> throttle-alert subscriber</td></tr>
<tr><td>Chat server</td><td><code>RoomConfig.Builder</code>, <code>RoomTag</code> Flyweight, <code>ProfanityFilterDecorator</code> + <code>AuditDecorator</code>, Moderation Proxy</td><td><code>BroadcastCommand</code> with undo/recall, <code>Flow</code> message fan-out with per-client backpressure</td></tr>
<tr><td>Log analyzer</td><td><code>PipelineConfig.Builder</code>, <code>LogLevelMeta</code> Flyweight, <code>Gzip</code> + <code>Counting</code> Stream Decorators, <code>Reader</code> Adapter</td><td><code>ParserStrategy</code> (JSON/Nginx/Syslog), <code>AbstractLogRule</code> Template Method, <code>Flow</code> alert stream</td></tr>
<tr><td>Self-chosen</td><td>Immutable validated Builder + 1 Flyweight + 2 stackable Decorators + 1 hardened Dynamic Proxy</td><td>1 swappable Strategy + 1 Template Method/Command with undo + 1 bounded <code>Flow</code> publisher</td></tr>
</tbody>
</table>

<h4>▶️ Layered pattern flow inside <code>CtCacheMoc11</code></h4>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Create</span><span class="lz-t">Builder + Flyweight + Enum</span><span class="lz-d"><code>CacheOptions</code> validates bounds; <code>NamespaceMeta.of("session","HOT")</code> reuses 1 pooled instance; <code>SystemClockSingleton</code> supplies ticks.</span></div>
  <div class="lz-step"><span class="lz-k">2. Stack</span><span class="lz-t">Core → Metrics → Guard → Proxy</span><span class="lz-d"><code>CoreCacheEngine</code> runs LFU Strategy; Decorators add <code>LongAdder</code> stats &amp; 32-byte UTF-8 check; default-deny Proxy enforces RBAC, keeps <code>describe()</code> override &amp; unwraps exceptions.</span></div>
  <div class="lz-step"><span class="lz-k">3. Execute</span><span class="lz-t">Template Method + Command</span><span class="lz-d"><code>SetCommand.execute()</code> validates, atomically captures <code>previousValue</code> from <code>engine.set()</code> (no extra <code>get()</code>), and supports single-threaded demo <code>undo()</code> (<code>alpha-v2 → alpha</code>).</span></div>
  <div class="lz-step"><span class="lz-k">4. Observe</span><span class="lz-t"><code>Flow</code> non-blocking <code>offer()</code></span><span class="lz-d">9 audit events enter a 4-slot <code>SubmissionPublisher</code>; slow subscriber gets <code>5</code> while <code>4</code> drop cleanly without stalling hot writes.</span></div>
</div>

<p>Run the complete Milestone 11 reference implementation (<code>chay/jvc-11-3-lab/04-ctcache-moc11.java</code>):</p>
<pre><code class="language-java">// Core excerpt from chay/jvc-11-3-lab/04-ctcache-moc11.java
// Wiring the Decorator stack + default-deny Dynamic Proxy cleanly at startup (Composition over Inheritance!)
CoreCacheEngine core = new CoreCacheEngine(optsLfu, SystemClockSingleton.INSTANCE);
MetricsCacheDecorator metrics = new MetricsCacheDecorator(core);
PayloadGuardDecorator guarded = new PayloadGuardDecorator(metrics, optsLfu.maxValueBytes);
CacheEngine proxyEngine = wrapWithSecurityProxy(
        guarded, optsLfu.allowedWriteRoles, () -&gt; currentRole[0]);

// Template Method in AbstractCacheCommand: captures previousValue atomically from engine.set/del (NO prior get()!)
final void execute(CacheEngine engine, SubmissionPublisher&lt;CacheAuditEvent&gt; auditPub, AtomicInteger dropped)
        throws CachePayloadLimitException {
    validate();
    ApplyOutcome outcome = applyCore(engine);
    previousValue = outcome.previousValue();
    int lag = auditPub.offer(new CacheAuditEvent(opName(), key, outcome.detail()), null);
    if (lag &lt; 0) dropped.incrementAndGet();
}</code></pre>
<pre><code class="language-bash">java chay/jvc-11-3-lab/04-ctcache-moc11.java</code></pre>
<div class="out">[MOC11-CREATIONAL] flyweightSame=true, poolSize=1, clockEnum=INSTANCE
[MOC11-LFU+DECORATOR] describe=CTCache-Moc11(LFU), keys=[k1, k3], evicted=[k2], hits=2, writes=3
[MOC11-PROXY] payloadGuard=CachePayloadLimitException, readerBlocked=SecurityException
[MOC11-ADAPTER] legacyKeys=[old:1, old:2]
[MOC11-CMD+FLOW] afterSet=alpha-v2, afterUndo=alpha, auditSent=9, delivered=5, dropped=4, sumCheck=9
[MOC11-FINAL] daTatSach=true</div>
<p class="note-ct">Measured on the authoring machine (OpenJDK 21.0.9, macOS arm64, 10 cores — on <code>[MOC11-CMD+FLOW]</code>, the exact split <code>delivered=5, dropped=4</code> depends on OS scheduling in a single run while <code>delivered + dropped == 9</code>; all other lines are deterministic). Notice how <code>k1</code> received 2 hits before <code>k3</code> arrived, so the LFU Strategy evicted <code>k2</code> (1 hit) instead of <code>k1</code>; <code>proxyEngine.describe()</code> returned <code>CTCache-Moc11(LFU)</code> (proving <code>method.invoke(target, args)</code> preserved the override); and <code>PayloadGuardDecorator</code> threw <code>CachePayloadLimitException</code> cleanly straight through <code>wrapWithSecurityProxy</code> without turning into <code>UndeclaredThrowableException</code>!</p>
<p><strong>Honest limits of Command <code>undo()</code> here:</strong> Capturing <code>previousValue</code> directly from <code>engine.set()</code>'s atomic return value avoids calling <code>engine.get(key)</code> beforehand (which would open a non-atomic <code>get</code>-then-<code>set</code> race window <em>and</em> falsely inflate <code>metrics.hits</code> and LFU <code>hitCount</code>). Even so, treat <code>undo()</code> as <strong>single-threaded / demo-level rollback only</strong>: (1) under concurrency, if another thread writes to the same key between <code>execute()</code> and <code>undo()</code>, calling <code>undo()</code> silently overwrites that newer value (unless guarded by a version/CAS check); (2) the command does not save the old <code>NamespaceMeta</code>: if the key still exists at <code>undo()</code> time, <code>CoreCacheEngine.set()</code> only swaps <code>value</code> and the original meta stays untouched (<code>EntryRecord.meta</code> is <code>final</code>, so <code>fallbackMeta</code> is simply ignored) — although that extra <code>set()</code> still bumps <code>hitCount</code> and <code>lastAccessTick</code>; but if the key was deleted or evicted between <code>execute()</code> and <code>undo()</code>, <code>set()</code> re-creates a brand-new entry carrying <code>fallbackMeta</code>, not the original <code>NamespaceMeta</code>; and (3) <code>undo()</code> does not bring back any victim key that was evicted when <code>set()</code> hit <code>maxEntries</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Patternitis" (forcing all 23 GoF patterns where plain code is clearer) and leaking <code>SubmissionPublisher</code> executors.</strong> Every pattern in <code>CtCacheMoc11</code> exists for a concrete reason (e.g., Strategy because eviction policies vary; Decorator because metrics and payload checks combine independently). If a class has only one fixed implementation that never changes, adding an interface + factory + proxy adds indirection for zero benefit! Also always close <code>SubmissionPublisher</code> (via try-with-resources) and shut down its custom <code>ExecutorService</code> in <code>finally</code> so non-daemon delivery threads never keep your JVM alive after <code>main()</code> returns.</p></div>

<h4>▶️ Short comparison with Node.js: JS <code>Proxy</code> &amp; middleware vs Java Dynamic Proxy &amp; Decorator</h4>
<p>Since you build Express + Next.js apps on Node.js (<a href="/courses/nodejs">Node.js</a>), comparing these two ecosystems sharpens your interview answers immediately. In JavaScript, <code>new Proxy(target, handler)</code> wraps <em>any plain object</em> with no interface required, and when you forward via <code>Reflect.get(target, prop, receiver)</code>, calling <code>guardedGateway.batchBypass()</code> binds <code>this</code> to the proxy itself — catching <code>this.transfer()</code> automatically (whereas Java's <code>Proxy.newProxyInstance</code> requires an interface and leaves <code>this</code> pointing to the raw target!). Meanwhile, Express middleware chains (<code>withTiming(withAuth(coreFn))</code>) are simply functional Decorators, and Node's ES module cache acts like a per-process Singleton (while Java Singletons are unique per <code>ClassLoader</code>). Run <code>chay/jvc-11-3-lab/05-node-patterns-vs-java.js</code> to see both side by side:</p>
<pre><code class="language-javascript">// Excerpt from chay/jvc-11-3-lab/05-node-patterns-vs-java.js
const guardedGateway = new Proxy(rawGateway, {
  get(target, prop, receiver) {
    if (prop === 'transfer') {
      return (merchant, amount) =&gt; {
        if (roleCtx.role !== 'ADMIN') {
          throw new Error(&#96;Role &#36;{roleCtx.role} bi chan o JS Proxy&#96;);
        }
        return target.transfer(merchant, amount);
      };
    }
    return Reflect.get(target, prop, receiver); // keeps &#96;this&#96; bound to proxy!
  },
});
const pipeline = withTiming(withAuth(coreFn)); // functional Decorator (Express middleware)</code></pre>
<pre><code class="language-bash">node chay/jvc-11-3-lab/05-node-patterns-vs-java.js</code></pre>
<div class="out">[NODE-PROXY] internBlocked=Role INTERN bi chan o JS Proxy
[NODE-PROXY] adminResult=PAID:M-01:100000
[NODE-DECORATOR] reader=[timed] DENY:403, admin=[timed] OK:/payout</div>
<p>Notice the subtle catch in both languages: in JavaScript, <code>Reflect.get</code> intercepts <code>this.transfer()</code>, yet calling <code>rawGateway.transfer()</code> directly inside a closure still bypasses the proxy — and in Java, both JDK Dynamic Proxy and Spring CGLIB proxies share the exact same self-invocation rule whenever an internal call uses <code>this</code>.</p>

<h4>📄 Deliverable document: <code>docs/mau-thiet-ke-jdk.md</code></h4>
<p>Commit a 1-page architecture note answering four questions: (1) Which JDK patterns you applied to CTCache (or your topic) and the exact axis of change justifying each one (plus one place where you deliberately kept code simple without a pattern). (2) Why <code>Enum</code> Singleton beats a naive <code>Serializable</code> Holder under Reflection and Deserialization, and why locking on a Flyweight (<code>Integer.valueOf</code> / <code>NamespaceMeta</code>) is forbidden. (3) How your Dynamic Proxy handles <code>default</code> methods, checked domain exceptions, and self-invocation. (4) Why your audit publisher uses <code>SubmissionPublisher.offer()</code> instead of <code>submit()</code> on a dedicated executor.</p>

<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul>
  <li><code>sh chay/jvc-11-3-lab/chay.sh</code> exits cleanly and prints <code>ALL DONE</code>.</li>
  <li>Ticket 1 captures real JEP 390 warnings, <code>AutoBoxCacheMax=500</code> flipping <code>300==300</code>, <code>NaiveBatchSeqHolder</code> duplicate batch ID <code>1001 vs 1001</code>, and <code>HardenedBatchSeqHolder</code>/<code>EnumBatchSeq</code> holding at <code>distinct=1</code>.</li>
  <li>Ticket 2 proves <code>unmodifiableList</code> live-view leak vs <code>List.copyOf</code>, fixes <code>UndeclaredThrowableException</code> back into <code>InsufficientBalanceException</code>, preserves <code>targetBacked=VeloPay-GW/2.1-core</code> vs <code>targetlessStub=VeloPay-GW/2.1-default</code>, and blocks <code>INTERN</code> both directly on <code>defaultDenyProxy.batchPayout()</code> and via <code>BatchPayoutCoordinator</code>.</li>
  <li>Ticket 3 reproduces <code>[ITER-PENULTIMATE] cme=false</code>, confirms AQS <code>peakActive=2, completed=6/6</code> (with <code>acquire()</code> before <code>try/finally release()</code>), contrasts <code>Flow</code> <code>submit()</code> (<code>dropped=0</code>) vs <code>offer()</code> (<code>dropped &gt; 0</code>), and restores balance with <code>undoLast()</code>.</li>
  <li><code>CtCacheMoc11</code> prints <code>flyweightSame=true</code>, <code>describe=CTCache-Moc11(LFU)</code>, <code>evicted=[k2]</code>, <code>payloadGuard=CachePayloadLimitException, readerBlocked=SecurityException</code>, <code>afterUndo=alpha</code>, <code>daTatSach=true</code>, and <code>jps</code> shows zero leftover processes.</li>
</ul></div>

<h4>📤 Submit</h4>
<ul>
  <li>Repository link + commit/tag completing Milestone 11.</li>
  <li>Real console output of Tickets 1–3, <code>CtCacheMoc11</code>, and <code>docs/mau-thiet-ke-jdk.md</code>.</li>
</ul>

<h3>💼 How teams do this at work</h3>
<ul>
  <li><strong>Enforce JEP 390 warnings with <code>-Werror</code> in CI (and know javac's blind spot):</strong> JEP 390's <code>[synchronization]</code> warning is already <em>enabled by default</em> in <code>javac</code> (as you saw when plain <code>java 01-…java</code> printed 2 warnings with zero extra flags). What CI actually enforces is passing <code>-Werror</code> (or explicitly <code>-Xlint:synchronization -Werror</code>) and banning unreviewed <code>@SuppressWarnings("synchronization")</code> so locking on <code>Integer</code>, <code>Optional</code>, or <code>LocalDate</code> fails the build immediately. Keep one critical blind spot in mind: <code>javac</code> checks only the <strong>static compile-time type</strong> — if someone upcasts to <code>Object lock = Integer.valueOf(12); synchronized (lock)</code>, the compiler misses it completely (to catch it at runtime: <code>-XX:+UnlockDiagnosticVMOptions -XX:DiagnoseSyncOnValueBasedClasses=2</code>, which logs violations and emits the JFR <code>jdk.SyncOnValueBasedClass</code> event; level <code>=1</code> aborts the JVM with a fatal error and is for testing only).</li>
  <li><strong>Prefer Spring DI singletons over hand-rolled GoF Singletons:</strong> in Spring Boot services, teams rarely write <code>getInstance()</code> singletons because global static state makes unit testing and mocking painful; instead, Spring creates one stateless singleton-scoped bean per <code>ApplicationContext</code> and injects dependencies through constructors (keeping <code>enum</code> singletons for pure stateless utilities or clocks).</li>
  <li><strong>Decorator + Proxy boundaries in real frameworks:</strong> Spring Security's filter chain, Servlet Filters, and Resilience4j's <code>Decorators.ofSupplier(...)</code> (combining circuit breaker + retry + rate limiter) use the exact same Decorator/Proxy composition you built in <code>CtCacheMoc11</code> — and code reviewers always check for self-invocation whenever security or transaction annotations appear on a service class.</li>
  <li><strong>Never publish unbounded telemetry on <code>ForkJoinPool.commonPool()</code>:</strong> production observability pipelines isolate audit/metrics streaming onto bounded queues or dedicated executors with explicit drop policies (<code>offer()</code> + dropped counter) so a slow logging backend never causes cascading latency spikes on user-facing requests (which you will profile with JFR in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">Chapter 12</a>).</li>
</ul>
<div class="note-ct"><strong>Connecting to your real project (<code>cuongthai.com</code> &amp; OJT prep):</strong> Whether you build an Express middleware stack on <code>cuongthai.com</code> or a Spring Boot backend during your upcoming FPT Software internship, you will constantly wire cross-cutting concerns (logging, auth, payload limits, metrics) around core business logic. Knowing from inside the JDK when to use a <strong>Decorator</strong> (same interface, additive behavior like <code>MetricsCacheDecorator</code>), an <strong>Adapter</strong> (bridging legacy code like <code>LegacyMapAdapter</code>), or a <strong>Dynamic Proxy</strong> (uniform interception like RBAC/<code>@Transactional</code>) — and knowing their exact traps — is one of the clearest signals that separates a fresher from a 3–4 year Java engineer.</div>

<h3>🎤 What interviewers will ask</h3>
<p>Note: basic OOP/SOLID questions already live in <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">Interview Prep 4.5</a>, and introductory GoF pattern questions were covered in Lessons 11.1–11.2. These four integrated scenario questions target <strong>Fresher → 3–4 years</strong> Java backend interviews:</p>
<ol>
  <li><strong>[Fresher / Junior] Your service returns <code>Collections.unmodifiableList(internalList)</code> from a getter to protect domain data, yet QA still sees items unexpectedly appearing inside that list. Why did it happen, and how do you fix it?</strong>
    <br><em>Model answer:</em> <code>Collections.unmodifiableList</code> is a read-only <em>Decorator (live view)</em> around the original list, not an immutable copy. Callers cannot call <code>add()</code> on the wrapper, but any code still holding a reference to <code>internalList</code> can mutate it — and the wrapper reflects those changes immediately. Fix it by returning <code>List.copyOf(internalList)</code> (JDK 10+), which creates a genuine unmodifiable snapshot (and skips allocating a new array when the input is already an immutable <code>List12</code>/<code>ListN</code>).
    <br><em>Follow-up "why":</em> Is <code>List.copyOf()</code> a deep copy? (No — it is a shallow snapshot: the list structure cannot change, but if the elements themselves are mutable objects, their internal fields can still be mutated unless the elements are immutable records/value classes.)
    <br><em>Common mistake:</em> Thinking <code>Collections.unmodifiableList()</code> copies elements or prevents concurrent modification when the backing list changes.</li>
  <li><strong>[1–2 years] You wrote a JDK Dynamic Proxy to log and audit every call to <code>PayoutGateway</code>. Suddenly callers' <code>catch (InsufficientBalanceException e)</code> stopped working, and an unprivileged user bypassed your proxy when calling <code>batchPayout()</code>. Explain both bugs.</strong>
    <br><em>Model answer:</em> First, <code>Method.invoke()</code> wraps any exception thrown by the target inside <code>InvocationTargetException</code>. Because <code>InvocationTargetException</code> is a checked exception not declared on <code>PayoutGateway.transfer()</code>, the generated <code>$Proxy0</code> wraps it again inside an unchecked <code>UndeclaredThrowableException</code> — so the caller never sees <code>InsufficientBalanceException</code> unless the handler explicitly catches <code>InvocationTargetException</code> and rethrows <code>e.getTargetException()</code>. Second, <code>batchPayout()</code> called <code>this.transfer()</code> internally: <code>this</code> refers to the raw target instance, bypassing <code>$Proxy0</code> completely — and <em>merely adding an external coordinator is not enough</em> if <code>batchPayout()</code> remains on <code>PayoutGateway</code> with an allow-by-default proxy! Close the hole completely by switching the proxy to <strong>default-deny</strong> (allowlisting only safe read/<code>Object</code> methods) AND removing <code>batchPayout()</code> from the gateway interface &amp; target so batch orchestration lives exclusively in <code>BatchPayoutCoordinator</code>.
    <br><em>Follow-up "why":</em> Should a target-backed <code>InvocationHandler</code> route <code>if (method.isDefault())</code> to <code>InvocationHandler.invokeDefault(proxy, method, args)</code>? (No! When you have a concrete <code>target</code>, calling <code>invokeDefault</code> runs the interface's <code>default</code> body and <em>silently ignores</em> any <code>@Override</code> on <code>target</code>. Just call <code>method.invoke(target, args)</code> — it already handles both overridden and inherited <code>default</code> methods. Reserve <code>InvocationHandler.invokeDefault</code> (JDK 16+) for <strong>targetless proxies</strong> such as interface stubs/mocks where calling <code>method.invoke(proxy, args)</code> would cause infinite recursion!)
    <br><em>Common mistake:</em> Catching <code>Exception</code> inside <code>InvocationHandler</code> without unwrapping <code>InvocationTargetException</code>, or blindly calling <code>invokeDefault</code> on a proxy that already wraps a concrete target.</li>
  <li><strong>[2–3 years] During code review, a developer wrote <code>for (String id : batch) { if (isBad(id)) batch.remove(id); }</code> on an <code>ArrayList</code>, and their unit test with 3 items (removing the 2nd item) passed without throwing <code>ConcurrentModificationException</code>! How is that even possible?</strong>
    <br><em>Model answer:</em> Look at <code>ArrayList.Itr.hasNext()</code> in OpenJDK: it checks <code>cursor != size</code>. When the loop reads the 2nd item of a 3-element list, <code>cursor</code> advances to <code>2</code>. Calling <code>batch.remove(id)</code> shrinks <code>size</code> from <code>3</code> to <code>2</code> and increments <code>modCount</code>. On the next iteration, <code>hasNext()</code> evaluates <code>2 != 2</code> → <code>false</code> and exits the loop cleanly <em>without ever calling <code>next()</code> or <code>checkForComodification()</code></em> — silently skipping the 3rd element! Always use <code>Iterator.remove()</code> or <code>batch.removeIf(...)</code>.
    <br><em>Follow-up "why":</em> Why does <code>ArrayList.Itr.remove()</code> not throw CME? (Because <code>Itr.remove()</code> delegates to <code>ArrayList.this.remove(lastRet)</code>, resets <code>cursor = lastRet</code>, and synchronizes <code>expectedModCount = modCount</code>.)
    <br><em>Common mistake:</em> Treating <code>ConcurrentModificationException</code> as a guaranteed runtime safety net instead of a best-effort diagnostic.</li>
  <li><strong>[3–4 years] Compare two ways to stream audit events in Java 21 using <code>SubmissionPublisher</code>: <code>submit()</code> vs <code>offer()</code>. Then explain how you would protect a process-wide Singleton against Reflection, Deserialization, and why Spring Boot still prefers DI beans over GoF Singletons.</strong>
    <br><em>Model answer:</em> <code>SubmissionPublisher.submit()</code> blocks the publishing thread when the slowest subscriber's bounded buffer is full — giving lossless backpressure (0 drops) at the risk of stalling hot business threads if a subscriber stalls. <code>offer()</code> is non-blocking and drops overflow items (invoking an optional drop handler) — ideal for telemetry/audit streams that must never slow down primary writes; in both cases, supply a dedicated executor rather than relying on the default <code>ForkJoinPool.commonPool()</code>. For Singletons, an <code>enum</code> Singleton blocks Reflection natively in <code>Constructor.newInstance</code> and preserves identity across Deserialization via <code>ObjectInputStream</code> (whereas a Holder class requires both a constructor guard and <code>readResolve()</code>, and is still unique only per <code>ClassLoader</code>). Spring Boot prefers container-managed singleton-scoped beans via constructor DI because they decouple dependencies, remain trivially mockable in tests, and support lifecycle hooks and AOP proxies.
    <br><em>Follow-up "why":</em> When might an <code>enum</code> Singleton NOT be suitable? (Not because of laziness — an <code>enum</code> is also initialized lazily on first class initialization, i.e., first access to <code>INSTANCE</code>, just like Holder! The real limitations are: an <code>enum</code> cannot extend another superclass, cannot accept runtime constructor arguments, and is hard to substitute with a mock unless hidden behind an interface + DI. It is only less lazy than Holder if the <code>enum</code> exposes other <code>static</code> members that callers touch before needing <code>INSTANCE</code>.)
    <br><em>Common mistake:</em> Claiming an <code>enum</code> Singleton is eager at JVM startup, or assuming a <code>static final</code> Singleton is guaranteed unique across an entire JVM when plugins or web containers load the class via two separate <code>ClassLoader</code>s.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>If you do not already have the lab folder locally, run <code>mkdir -p chay/jvc-11-3-lab</code> and save the 5 runnable files plus <code>chay.sh</code> from <em>Reference solutions</em> above. Then run the full Lab 11 suite from your working directory with <code>sh chay/jvc-11-3-lab/chay.sh</code> and inspect every generated <code>.txt</code> file in <code>chay/jvc-11-3-lab/</code>.</li>
  <li>Compare <code>01-phieu1-creational-flyweight-builder-singleton.txt</code> against <code>01b-phieu1-autobox500.txt</code> to verify <code>300==300</code> flipping from <code>false</code> to <code>true</code> under <code>-XX:AutoBoxCacheMax=500</code>, and verify that the two JEP 390 warnings appear both in <code>01c-javac-jep390.txt</code> and even in the flag-free run <code>01-…txt</code>.</li>
  <li>In <code>chay/jvc-11-3-lab/04-ctcache-moc11.java</code>, change <code>EvictionPolicy.LFU</code> to <code>EvictionPolicy.LRU</code> inside <code>main()</code> and add one line <code>proxyEngine.get("k2");</code> right before <code>proxyEngine.set("k3", ...)</code>, then re-run: you will see <code>describe=CTCache-Moc11(LRU)</code> and LRU evicting <code>k1</code> (while LFU still evicts <code>k2</code>) without modifying <code>CoreCacheEngine</code>! Revert your edit afterward.</li>
  <li>Run <code>jps</code> after your experiments to confirm zero lingering Java processes, and move on to <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-4-quiz">Lesson 11.4 — Chapter 11 Quiz</a>.</li>
</ol>
<p><strong>Done when:</strong> <code>sh chay/jvc-11-3-lab/chay.sh</code> prints <code>ALL DONE</code>, you see LRU and LFU evict different keys in step 3 without modifying <code>CoreCacheEngine</code>, and every ticket output matches the verification checklist above.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Value-based class (JEP 390)</span><span class="v">An identity-free class such as <code>Integer</code> or <code>Optional</code> on which synchronizing triggers a compiler warning and risks cross-module lock collisions.</span></div>
  <div class="kv"><span class="k">readResolve()</span><span class="v">A special serialization hook method returning the canonical Singleton instance so <code>ObjectInputStream</code> never exposes a freshly deserialized clone.</span></div>
  <div class="kv"><span class="k">Live view vs Snapshot</span><span class="v"><code>Collections.unmodifiableList</code> is a read-only view reflecting future backing mutations, whereas <code>List.copyOf</code> returns an independent immutable snapshot.</span></div>
  <div class="kv"><span class="k">InvocationTargetException</span><span class="v">The checked reflection wrapper thrown by <code>Method.invoke</code>; a Dynamic Proxy must unwrap <code>e.getTargetException()</code> to avoid <code>UndeclaredThrowableException</code>.</span></div>
  <div class="kv"><span class="k">Self-invocation bypass</span><span class="v">Calling <code>this.method()</code> inside a proxied target class, which executes directly on the target and skips the proxy's security or audit handler.</span></div>
  <div class="kv"><span class="k">Penultimate-element skip</span><span class="v">The <code>ArrayList.Itr</code> trap where removing item <code>size - 2</code> during <code>for-each</code> makes <code>cursor == size</code>, exiting quietly with no CME while skipping the last item.</span></div>
  <div class="kv"><span class="k">Reactive pull backpressure</span><span class="v">The <code>Flow</code> API (JEP 266) demand protocol where a <code>Subscriber</code> requests <code>n</code> items via <code>Subscription.request(n)</code> so producers never overwhelm slow consumers.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Validate immutable configurations once inside <code>Builder.build()</code>, defensively copy with <code>List.copyOf</code>/<code>Set.copyOf</code>, keep Flyweights lock-free (respect JEP 390), and protect process Singletons with <code>enum</code> or a hardened Holder + <code>readResolve()</code>.</li>
  <li>Distinguish Decorators (same interface, layered behavior like <code>Crc32AuditOutputStream</code> / <code>MetricsCacheDecorator</code>), Adapters (translating interfaces like <code>InputStreamReader</code> / <code>LegacyMapAdapter</code>), and Proxies (default-deny access control, exception unwrapping, removing self-invoking methods, and <code>method.invoke(target)</code> for target-backed proxies vs <code>invokeDefault</code> only for targetless proxies).</li>
  <li>Never trust <code>ConcurrentModificationException</code> as a safety net during <code>for-each</code> removal (penultimate-element skip); use <code>Iterator.remove()</code> or <code>removeIf()</code>.</li>
  <li>Extend JDK Template Methods (<code>AbstractList</code>, <code>AbstractQueuedSynchronizer</code>) to reuse skeleton invariants, express swappable policies as <code>Comparator</code>/functional Strategies, and choose <code>SubmissionPublisher.submit()</code> vs <code>offer()</code> deliberately with a dedicated executor.</li>
  <li>Apply patterns only along real axes of change — as demonstrated cleanly in <strong>CTCache Milestone 11</strong> — so your architecture stays testable, readable, and easy to defend in a 3–4 year Java backend interview.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JLS SE 21 — Chapter 8: Classes &amp; Enum Classes (§8.9)</span><span class="lc-sub">Official language specification explaining why Enum Singletons are final, non-instantiable reflectively, and safely initialized by the JVM.</span></span>
</a>
<a class="link-card" href="https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/lang/Integer.java" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">OpenJDK Source — java.lang.Integer &amp; IntegerCache</span><span class="lc-sub">Read the exact Flyweight cache implementation, AutoBoxCacheMax property handling, and JEP 390 @ValueBased annotations.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/Proxy.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.lang.reflect.Proxy</span><span class="lc-sub">Official contract for dynamic proxy generation, UndeclaredThrowableException rules, and InvocationHandler.invokeDefault.</span></span>
</a>
<a class="link-card" href="https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/ArrayList.java" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">OpenJDK Source — java.util.ArrayList (Itr)</span><span class="lc-sub">Verify cursor != size and expectedModCount directly in OpenJDK to understand why the penultimate-element removal skips CME.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/AbstractQueuedSynchronizer.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — AbstractQueuedSynchronizer</span><span class="lc-sub">Reference for the JDK's flagship Template Method synchronizer and its tryAcquireShared/tryReleaseShared hooks.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/266" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">JEP 266 — More Concurrency Updates (Flow API)</span><span class="lc-sub">Official OpenJDK specification introducing java.util.concurrent.Flow reactive pull backpressure and SubmissionPublisher.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.3 · Lab &amp; Mốc dự án 11</span>
<h2>Ba phiếu sự cố mẫu thiết kế JDK tại VeloPay Gateway — rồi tái cấu trúc CTCache sạch mẫu cho Mốc dự án 11</h2>
<p class="lead">Học vẹt sơ đồ lớp GoF hiếm khi cứu được bạn khi đồng đội khoá trên <code>Integer.valueOf(12)</code>, trả ra danh sách qua <code>Collections.unmodifiableList</code> tưởng là bất biến, quên bóc <code>InvocationTargetException</code> trong Dynamic Proxy (proxy động), hay lặng lẽ bỏ sót giao dịch cuối cùng lúc xoá trong vòng <code>for-each</code>. Trong bài lab này bạn tái hiện và sửa ba phiếu thực tế trên Java 21 tại <strong>VeloPay Gateway</strong> tổng hợp trọn vẹn Bài 11.1 và 11.2, rồi hoàn thiện <strong>Mốc dự án 11</strong> tổ chức kiến trúc <strong>CTCache</strong> gọn gàng, dễ mở rộng bằng các mẫu thiết kế có ngay trong JDK.</p>

<div class="callout ok"><p>↪ Đã học ở các bài khác trên web (nhắc nhanh ý cốt lõi, không giảng lại): nền tảng SOLID đã có ở <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-n2-1-solid">PRO192 N2.1</a>; hoá đơn bất biến, static factory và builder nhập môn ở <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs4-on">PRO192 CS.4</a>; bài tập mẫu GoF nhập môn trên CT Library ở <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs7-on">PRO192 CS.7</a>; và CGLIB/<code>@Transactional</code> proxy cùng <code>CVE-2025-41248</code> ở <a href="/courses/spring-boot/learn?lessonSlug=sb-3-5-proxy-aop">Spring Boot 3.5</a>. Bài lab này tổng hợp <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">Bài 11.1</a> và <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">Bài 11.2</a> qua bối cảnh hoàn toàn mới tại <strong>VeloPay Gateway</strong>, cảnh báo <code>javac</code> JEP 390 thật, bytecode <code>javap</code>, mã nguồn OpenJDK 21 thật và <strong>CTCache Mốc 11</strong>.</p></div>

<h3>🎯 Bối cảnh: VeloPay Gateway, tuần thực tập thứ 11 mảng Java backend</h3>
<p>Hãy tưởng tượng một cổng thanh toán và đối soát chi hộ cho cửa hàng tại Việt Nam xử lý hàng nghìn lệnh chuyển khoản mỗi phút. Hằng ngày mã nguồn của nó dùng đúng các mẫu thiết kế (design pattern) nằm ngay trong JDK 21: <strong>Builder (bộ dựng đối tượng)</strong> giống phiếu gọi bánh mì tùy chọn được kiểm tra một lần duy nhất ở quầy trước khi đưa vào bếp; <strong>Flyweight (đối tượng chia sẻ hạng nhẹ)</strong> giống bộ thẻ thư viện dùng chung thay vì in mới 200.000 thẻ nhựa; <strong>Decorator (bộ trang trí/bọc thêm hành vi)</strong> giống bọc thêm xốp nổ và tem niêm phong mà vẫn giữ nguyên hình dạng kiện hàng; <strong>Adapter (bộ chuyển đổi giao diện)</strong> giống phích cắm chuyển từ 3 chấu sang 2 chấu; <strong>Dynamic Proxy (đại diện động)</strong> giống quầy lễ tân kiểm thẻ nhân viên trước khi cho khách vào phòng; <strong>Template Method (phương thức khuôn mẫu)</strong> giống tờ biểu mẫu ngân hàng in sẵn trình tự cố định, lớp con chỉ điền vào ô trống; và <strong>Flow API (luồng phản ứng có áp suất ngược)</strong> giống băng chuyền có nút "gửi thêm 1 món" để công nhân chậm không bao giờ bị vùi lấp.</p>
<p>Trước đợt phát hành lớn của <strong>VeloPay Gateway</strong>, buổi review mã và kiểm tra bảo mật cắm cờ ba nhóm lỗi thực chiến trải dài từ mẫu khởi tạo, mẫu cấu trúc tới mẫu hành vi. Anh mentor giao cho bạn <strong>ba phiếu tái hiện chạy độc lập trên Java 21</strong> trong <code>chay/jvc-11-3-lab/</code> (thuần JDK 21, không thư viện ngoài). Hãy làm đúng chu trình bốn bước: <strong>đoán lỗi → chạy lấy bằng chứng JDK 21 thật (cảnh báo <code>javac</code> JEP 390, <code>javap</code>, output thật) → đối chiếu nguyên nhân trong mã nguồn OpenJDK 21 → kiểm chứng bản sửa</strong>.</p>
<div class="callout warn"><p><strong>Bạn đọc trên web và chưa có thư mục mã trên máy?</strong> Không cần Maven hay Gradle — chỉ cần JDK 21 (và Node.js nếu muốn chạy thêm bản so sánh). Hãy tạo thư mục bằng <code>mkdir -p chay/jvc-11-3-lab</code>, tự thử cài từng phiếu theo yêu cầu và gợi ý trước, rồi bất cứ lúc nào cần đối chiếu hoặc chạy trọn bộ (<code>01-…java</code> tới <code>05-…js</code> cùng <code>chay.sh</code>), bạn chỉ cần chép nguyên văn các tệp mã hoàn chỉnh trong mục <strong>Mã nguồn đầy đủ chạy độc lập</strong> thuộc <em>Lời giải tham khảo</em> bên dưới và chạy thẳng bằng <code>java chay/jvc-11-3-lab/&lt;tệp&gt;.java</code>.</p></div>

<h3>✅ Yêu cầu bắt buộc (phần Lab)</h3>
<ol>
  <li>Tái hiện và sửa <strong>Phiếu 1 (Mẫu khởi tạo — Bài 11.1)</strong>: xây <code>PaymentRouteConfig.Builder</code> bất biến có kiểm ràng buộc dùng <code>List.copyOf</code> (chứng minh không cấp mảng mới khi đầu vào đã bất biến) cùng Static Factory (hàm nhà máy tĩnh) <code>SettlementBatch.of</code> trả về các lớp kín; đo bộ nhớ kho <code>FeeTierFlyweight</code> trên 200.000 tham chiếu; tái hiện va chạm khoá <strong>JEP 390</strong> trên <code>Integer.valueOf(12)</code> (kèm <code>-XX:AutoBoxCacheMax=500</code> và cảnh báo <code>[synchronization]</code> JEP 390 thật của <code>javac</code>); và chứng minh Reflection (phản chiếu) lẫn Deserialization (giải tuần tự hoá) nhân bản <code>NaiveBatchSeqHolder</code> ra trùng mã lô (<code>1001 vs 1001</code>) trước khi gia cố bằng <code>HardenedBatchSeqHolder</code> và <code>EnumBatchSeq</code> (soi <code>javap -p -c</code> và stress 8 luồng).</li>
  <li>Tái hiện và sửa <strong>Phiếu 2 (Mẫu cấu trúc — Bài 11.2)</strong>: xếp chồng Decorator I/O (<code>ByteArrayOutputStream</code> → <code>GZIPOutputStream</code> → <code>BufferedOutputStream</code> → <code>Crc32AuditOutputStream</code> tự viết) rồi đọc ngược bằng Adapter <code>InputStreamReader(UTF_8)</code> chứng minh số byte UTF-8 tiếng Việt khác số ký tự; chứng minh lỗ hổng live view (góc nhìn sống) của <code>Collections.unmodifiableList</code> so với bản chụp <code>List.copyOf</code> và bẫy ghi xuyên mảng/<code>add()</code> của <code>Arrays.asList</code>; và sửa các lỗi Dynamic Proxy trên <code>PayoutGateway</code> (bóc <code>InvocationTargetException</code> tránh <code>UndeclaredThrowableException</code>, bịt kín lỗ hổng tự gọi vượt RBAC bằng cả proxy <strong>mặc định từ chối (default-deny)</strong> chặn gọi thẳng <code>batchPayout()</code> lẫn bỏ <code>batchPayout()</code> khỏi interface sang <code>BatchPayoutCoordinator</code>, và dùng <code>method.invoke(target, args)</code> trên proxy có đích để giữ nguyên bản <code>@Override</code> của hàm <code>default</code> — chỉ dùng <code>InvocationHandler.invokeDefault</code> khi proxy không có đích cài đặt).</li>
  <li>Tái hiện và sửa <strong>Phiếu 3 (Mẫu hành vi — Bài 11.2)</strong>: tái hiện bẫy xoá phần tử áp chót của <code>ArrayList.Itr</code> khiến việc xoá <code>"TX-2"</code> trong <code>for-each</code> <em>không</em> ném <code>ConcurrentModificationException</code> mà lặng lẽ bỏ sót <code>"TX-3"</code>; ghép Strategy (chiến lược) <code>Comparator</code> nhiều tầng an toàn <code>null</code> và đổi nóng chính sách từ chối của <code>ThreadPoolExecutor</code>; cài lớp con Template Method trên cả <code>AbstractList</code> (<code>ZeroCopyBatchSlice</code>) lẫn <code>AbstractQueuedSynchronizer</code> (<code>SettlementPermitGate</code> giữ chặt <code>peakActive=2</code> trên 6 luồng, đặt <code>acquire()</code> an toàn <em>trước</em> khối <code>try/finally release()</code>); đối chiếu <code>SubmissionPublisher.submit()</code> (0 rớt) vs <code>offer()</code> (bỏ mục tràn không chặn) với <code>Flow.Subscriber</code> kéo <code>request(1)</code>; và chạy <code>LedgerCommandInvoker</code> kèm <code>Executors.callable</code> (<code>RunnableAdapter</code>), <code>FutureTask</code> và <code>undoLast()</code>.</li>
  <li>Hoàn thiện <strong>Mốc dự án 11</strong>: tổ chức lại <strong>CTCache</strong> (hoặc đề tài bạn đăng ký) thành kiến trúc sạch mẫu thiết kế kết hợp <code>CacheOptions.Builder</code> bất biến, Flyweight <code>NamespaceMeta</code>, Enum Singleton <code>SystemClockSingleton</code>, Strategy <code>LRU</code>/<code>LFU</code> bằng <code>Comparator</code>, hai Decorator xếp chồng <code>MetricsCacheDecorator</code> + <code>PayloadGuardDecorator</code>, <code>LegacyMapAdapter</code>, Dynamic Proxy mặc định từ chối + bóc ngoại lệ, Template Method <code>AbstractCacheCommand</code> có <code>undo()</code> đơn luồng minh hoạ, và phát nhật ký kiểm toán không chặn qua <code>Flow</code> API.</li>
</ol>

<h3>🧭 Quy trình xử lý sự cố và bản đồ ba phiếu</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đoán bẫy mẫu thiết kế</span><span class="lz-d">Trước khi chạy mỗi phiếu, tự đoán lời gọi nào đụng monitor dùng chung, view nào rò rỉ thay đổi, vòng lặp nào bỏ sót phần tử.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Thu bằng chứng JDK 21</span><span class="lz-d">Lấy output thật từ cảnh báo JEP 390 của <code>javac</code>, <code>javap -p -c</code>, cờ <code>-XX:AutoBoxCacheMax=500</code> và cả ba phiếu VeloPay.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Soi mã nguồn OpenJDK 21</span><span class="lz-d">Gắn từng hành vi vào đúng dòng mã của <code>ImmutableCollections</code>, <code>IntegerCache</code>, <code>Executors.RunnableAdapter</code>, <code>ArrayList.Itr</code>, <code>AbstractList</code> và <code>AQS</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Tái cấu trúc CTCache</span><span class="lz-d">Chỉ đặt những mẫu giải quyết trục thay đổi thật trong Mốc 11, kiểm từng dòng output và chắc chắn <code>jps</code> sạch tiến trình.</span></div>
</div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Phiếu 1 · Gia cố mẫu khởi tạo: Builder, Static Factory, Flyweight &amp; Singleton (Bài 11.1)</div><div class="lz-nsub">Builder bất biến + <code>List.copyOf</code>, Static Factory kín, kho Flyweight vs va chạm khoá JEP 390 trên <code>Integer.valueOf(12)</code>, và tấn công Singleton (Reflection, Deserialization, stress 8 luồng).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Phiếu 2 · Bẫy mẫu cấu trúc: Decorator, Adapter &amp; Dynamic Proxy (Bài 11.2)</div><div class="lz-nsub"><code>Crc32AuditOutputStream</code> + <code>GZIP</code> + <code>InputStreamReader</code> UTF-8, bẫy live view <code>unmodifiableList</code> vs <code>List.copyOf</code>, <code>Arrays.asList</code>, cùng Dynamic Proxy bóc ngoại lệ, mặc định từ chối + bỏ <code>batchPayout</code> tự gọi, và <code>invoke(target)</code> có đích vs <code>invokeDefault</code> không đích.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Phiếu 3 · Làm chủ mẫu hành vi: Iterator, Strategy, Template Method, Flow &amp; Command (Bài 11.2)</div><div class="lz-nsub">Bỏ sót phần tử áp chót trong <code>for-each</code>, ghép <code>Comparator</code> + đổi nóng chính sách từ chối pool, <code>AbstractList</code> + AQS <code>SettlementPermitGate</code>, <code>SubmissionPublisher</code> <code>submit()</code> vs <code>offer()</code>, và <code>Command</code> undo + <code>FutureTask</code>.</div></div></div>
</div>

<h3>▶️ Phiếu 1 — "Luồng chống gian lận và luồng chi hộ đứng chờ nhau trên hạng 12, còn bản khôi phục lại nhân bản Singleton sinh mã lô"</h3>
<p><strong>Chuyện gì xảy ra:</strong> Ba lỗi mẫu khởi tạo đồng loạt nổ trong đợt kiểm tải của VeloPay. Thứ nhất, cấu hình định tuyến truyền thẳng danh sách thay đổi được và không kiểm <code>timeoutMs</code> — khiến bên gọi thêm được kênh thanh toán không tin cậy sau khi khởi tạo. Thứ hai, một lập trình viên khoá theo hạng cửa hàng bằng <code>synchronized (Integer.valueOf(12))</code>: vì <code>IntegerCache</code> tái dùng chung đúng một đối tượng Flyweight cho vùng <code>-128..127</code> trên toàn JVM, luồng <code>velopay-fraud</code> hoàn toàn không liên quan bị kẹt sau <code>velopay-payout</code> suốt ~126 ms! Thứ ba, <code>NaiveBatchSeqHolder</code> cài <code>Serializable</code> mà quên <code>readResolve()</code> và không chặn constructor: khi tác vụ khôi phục trạng thái giải tuần tự ảnh chụp (hoặc công cụ chẩn đoán gọi constructor <code>private</code> bằng Reflection), một thực thể Singleton <em>thứ hai</em> ra đời và phát trùng mã lô quyết toán <code>1001</code>. <em>Nếu… thì sao</em> khi kẻ xấu gửi luồng byte tuần tự hoá chế sẵn vào một endpoint giải tuần tự Java không bảo vệ? Không chỉ nhân bản Singleton, chuỗi gadget (chuỗi đối tượng liên hoàn) trong Apache Commons Collections (do Frohoff và Lawrence công bố năm 2015) từng biến Java deserialization thành thực thi mã từ xa — lý do JDK 9 phải thêm JEP 290, JDK 17 thêm JEP 415 bộ lọc giải tuần tự, và hệ thống hiện đại tránh dùng tuần tự hoá gốc của Java.</p>
<p>Chạy <code>01-phieu1-creational-flyweight-builder-singleton.java</code> với cờ mặc định, rồi với <code>-XX:AutoBoxCacheMax=500</code>, và soi bytecode <code>javap</code> của <code>EnumBatchSeq</code>:</p>
<pre><code class="language-java">// Trich tu chay/jvc-11-3-lab/01-phieu1-creational-flyweight-builder-singleton.java
// Holder gia co: chan Reflection (ke ca truoc getInstance()) &amp; giu nguyen thuc the khi Deserialization
static final class HardenedBatchSeqHolder implements Serializable {
    private static final long serialVersionUID = 1L;
    private final AtomicInteger seq = new AtomicInteger(2000);

    private HardenedBatchSeqHolder() {
        if (Holder.INSTANCE != null) {
            throw new IllegalStateException("Cam tao ban sao Singleton qua Reflection!");
        }
    }

    private static final class Holder {
        static final HardenedBatchSeqHolder INSTANCE = new HardenedBatchSeqHolder();
    }

    static HardenedBatchSeqHolder getInstance() { return Holder.INSTANCE; }
    private Object readResolve() { return Holder.INSTANCE; }
}

// Khuyen nghi trong Effective Java: Enum Singleton — JVM chan san nhan ban qua Reflection &amp; Deserialization
enum EnumBatchSeq {
    INSTANCE;
    private final AtomicInteger seq = new AtomicInteger(3000);
    int nextBatchId() { return seq.incrementAndGet(); }
}</code></pre>
<pre><code class="language-bash">java chay/jvc-11-3-lab/01-phieu1-creational-flyweight-builder-singleton.java
java -XX:AutoBoxCacheMax=500 chay/jvc-11-3-lab/01-phieu1-creational-flyweight-builder-singleton.java
javac -Xlint:synchronization -d chay/jvc-11-3-lab/build chay/jvc-11-3-lab/01-phieu1-creational-flyweight-builder-singleton.java
javap -p -c 'chay/jvc-11-3-lab/build/Phieu1CreationalFlyweightBuilderSingleton$EnumBatchSeq.class'</code></pre>
<div class="out">chay/jvc-11-3-lab/01-phieu1-creational-flyweight-builder-singleton.java:254: warning: [synchronization] attempt to synchronize on an instance of a value-based class
            synchronized (lock12) {
            ^
chay/jvc-11-3-lab/01-phieu1-creational-flyweight-builder-singleton.java:263: warning: [synchronization] attempt to synchronize on an instance of a value-based class
            synchronized (unrelated12) {
            ^
2 warnings
=== PHAN A: BUILDER BAT BIEN &amp; STATIC FACTORY ===
[BUILDER-OK] route=VP-DOMESTIC, timeoutMs=2500, railsSauKhiSuaInput=[NAPAS_247, CITAD]
[LIST-COPY-ZERO-ALLOC] immutableInput == cfg2.fallbackRails? true
[BUILDER-VALIDATE] chan cau hinh sai: timeoutMs phai trong [100, 30000]: 50
[STATIC-FACTORY] b0=EmptyBatch, b1=SingleBatch, b3=MultiBatch (totalVnd=600000)

=== PHAN B: FLYWEIGHT MEMORY &amp; BAY KHOA JEP 390 ===
[FLYWEIGHT-POOL] totalRefs=200000, distinctInPool=6, approxUnsharedKB=5545, approxFlyweightKB=784, keepAliveCheck=20
[JEP390-LOCK-COLLISION] 12==12? true, 300==300? false, fraudBlockedByPayoutMs=126 ms

=== PHAN C: TAN CONG SINGLETON (REFLECTION, DESERIALIZATION, 8 LUONG) ===
[NAIVE-HOLDER]    reflSame=false, deserSame=false, dupBatchId=1001 vs 1001
[HARDENED-HOLDER] refl=BLOCKED(IllegalStateException), deserSame=true
[ENUM-SINGLETON]  refl=BLOCKED(IllegalArgumentException: Cannot reflectively create enum objects), deserSame=true
[CONCURRENCY-8T]  hardenedDistinct=1, enumDistinct=1</div>
<div class="out">[JEP390-LOCK-COLLISION] 12==12? true, 300==300? true, fraudBlockedByPayoutMs=127 ms</div>
<div class="out">final class Phieu1CreationalFlyweightBuilderSingleton$EnumBatchSeq extends java.lang.Enum&lt;Phieu1CreationalFlyweightBuilderSingleton$EnumBatchSeq&gt; {
  public static final Phieu1CreationalFlyweightBuilderSingleton$EnumBatchSeq INSTANCE;
…
  private Phieu1CreationalFlyweightBuilderSingleton$EnumBatchSeq();
…
  static {};
    Code:
       0: new           #1                  // class Phieu1CreationalFlyweightBuilderSingleton$EnumBatchSeq
       3: dup
       4: ldc           #39                 // String INSTANCE
       6: iconst_0
       7: invokespecial #40                 // Method "&lt;init&gt;":(Ljava/lang/String;I)V
      10: putstatic     #3                  // Field INSTANCE:LPhieu1CreationalFlyweightBuilderSingleton$EnumBatchSeq;</div>
<p><strong>Đọc gì từ output <code>javap</code> ở trên?</strong> Có ba bằng chứng rõ ràng ngay trong bytecode: thứ nhất, lớp được dịch thành <code>final class ... extends java.lang.Enum</code> với constructor <code>private</code> — không thể kế thừa, bên ngoài không gọi được <code>new</code>, và <code>Constructor.newInstance</code> của JVM chặn thẳng lớp enum. Thứ hai, <code>INSTANCE</code> được khởi tạo bên trong khối <code>static {}</code> (tức <code>&lt;clinit&gt;</code>) bằng chuỗi lệnh <code>new</code> → <code>dup</code> → <code>invokespecial "&lt;init&gt;"</code> → <code>putstatic INSTANCE</code>. Thứ ba, theo <strong>JLS §12.4.2</strong> (quy trình khởi tạo lớp), JVM tự giữ khoá khởi tạo lớp khi chạy <code>&lt;clinit&gt;</code> nên khối này chỉ chạy <em>đúng một lần</em> và mọi luồng đọc <code>INSTANCE</code> sau đó đều thấy đối tượng đã dựng xong hoàn chỉnh (kể cả trường <code>seq</code>) mà không cần tự viết <code>synchronized</code> hay <code>volatile</code> double-checked locking.</p>
<p class="note-ct">Đo trên máy soạn (OpenJDK 21.0.9, macOS arm64, 10 lõi — máy bạn sẽ cho chênh lệch bộ nhớ <code>Runtime</code> và số ms chờ khác; hãy coi <code>5545 KB</code> vs <code>784 KB</code> là ước lượng xấp xỉ định hướng chứ không phải cỡ đối tượng chính xác của JOL). Hãy chú ý khi bật <code>-XX:AutoBoxCacheMax=500</code>, phép so <code>300==300</code> lập tức lật từ <code>false</code> thành <code>true</code> vì cận trên <code>IntegerCache.high</code> được mở lên 500!</p>
<p>Đọc kỹ bốn bằng chứng trong lần chạy này: (1) <code>PaymentRouteConfig.Builder</code> chặn <code>timeoutMs=50</code> ngay ở <code>build()</code>, cách ly <code>cfg</code> khỏi lệnh sửa <code>mutableInput.add("UNTRUSTED_RAIL")</code>, và trả về <em>chính tham chiếu gốc</em> (<code>immutableInput == cfg2.fallbackRails? true</code>) khi nhận <code>List.of(...)</code>; (2) <code>SettlementBatch.of(...)</code> giấu ba cài đặt chuyên biệt (<code>EmptyBatch</code>, <code>SingleBatch</code>, <code>MultiBatch</code>) sau một interface duy nhất; (3) gom 200.000 tham chiếu vào 6 đối tượng Flyweight hạ mức heap giữ lại xấp xỉ từ <code>5545 KB</code> xuống <code>784 KB</code>, còn khoá trên <code>Integer.valueOf(12)</code> làm trình biên dịch bắn <strong>2 cảnh báo JEP 390 thật</strong> (bật sẵn ngay cả khi chạy trần <code>java File.java</code>!) và buộc <code>velopay-fraud</code> đứng chờ <code>126 ms</code> sau <code>velopay-payout</code>; và (4) <code>NaiveBatchSeqHolder</code> vỡ dưới cả Reflection lẫn Deserialization (<code>dupBatchId=1001 vs 1001</code>), trong khi <code>HardenedBatchSeqHolder</code> và <code>EnumBatchSeq</code> chặn sạch cả hai kiểu tấn công và giữ <code>distinct=1</code> qua 8 luồng đụng đồng thời.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Khoá trên đối tượng Flyweight / value-based class (lớp theo giá trị — JEP 390) hoặc tưởng <code>-XX:AutoBoxCacheMax</code> đổi luôn <code>Long</code>/<code>Short</code>.</strong> Tuyệt đối không viết <code>synchronized (Integer.valueOf(id))</code>, <code>synchronized (String.intern())</code> hay <code>synchronized (flyweight)</code>: hai đoạn mã không hề liên quan dùng chung cùng một đối tượng đệm sẽ âm thầm xếp hàng chờ nhau hoặc thậm chí deadlock! Hãy tạo một đối tượng khoá <code>private final Object</code> riêng (hoặc bản đồ khoá chia mảnh). Đồng thời nhớ từ <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">Bài 11.1</a> rằng JLS §5.1.7 chỉ bảo đảm dải tối thiểu cho cùng danh tính và cho phép bộ đệm rộng hơn; chính <strong>cài đặt OpenJDK</strong> cố định cache của <code>Long</code>, <code>Short</code>, <code>Byte</code> và <code>Character</code>, còn cờ <code>-XX:AutoBoxCacheMax</code> chỉ tác động lên <code>IntegerCache</code>.</p></div>

<h3>▶️ Phiếu 2 — "Lô chi hộ đã ký bị sửa ngầm sau khi xuất, còn tài khoản INTERN vượt qua được rào RBAC của Dynamic Proxy"</h3>
<p><strong>Chuyện gì xảy ra:</strong> Bộ xuất báo cáo kiểm toán và proxy chi hộ của VeloPay dính ba lỗi mẫu cấu trúc kinh điển. Thứ nhất, dịch vụ trả về <code>Collections.unmodifiableList(backing)</code> mà tưởng là bản chụp bất biến; một tác vụ phía sau thêm <code>"TX-999-TAMPERED"</code> vào <code>backing</code>, làm phần tử giả lập tức lộ sang danh sách tưởng đã khoá chặt! Cùng lúc đó, một lập trình viên bọc mảng <code>String[]</code> bằng <code>Arrays.asList(rails)</code> mà không biết <code>set()</code> ghi thẳng vào mảng gốc còn <code>add()</code> ném <code>UnsupportedOperationException</code>. Thứ hai, proxy viết tay bằng <code>java.lang.reflect.Proxy</code> quên bóc <code>InvocationTargetException</code> — biến ngoại lệ nghiệp vụ <code>InsufficientBalanceException</code> thành <code>UndeclaredThrowableException</code> khiến khối <code>catch (InsufficientBalanceException)</code> của bên gọi không bao giờ bắt được! Thứ ba, <code>CorePayoutGateway.batchPayout()</code> gọi <code>this.transfer(...)</code> ngay trong cùng lớp: vì <code>this</code> trỏ vào đối tượng thật chứ không phải <code>$Proxy0</code>, người dùng vai trò <code>INTERN</code> gọi <code>batchPayout()</code> đã vượt qua hoàn toàn chốt kiểm quyền <code>ADMIN</code> ở <code>transfer()</code> và giải ngân 100.000 đ! <em>Nếu… thì sao</em> khi lỗ hổng tự gọi (self-invocation) này lọt lên production? Bất kỳ tài khoản quyền thấp nào đã đăng nhập đều gọi được đường dẫn chi hộ theo lô để kích hoạt lệnh chuyển tiền đặc quyền mà không để lại một dòng log từ chối nào.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Lời gọi lỗi</span><span class="lz-t"><code>INTERN → $Proxy0.batchPayout()</code></span><span class="lz-d">Proxy kiểu cho-phép-mặc-định chỉ chặn mỗi <code>"transfer"</code>, nên <code>"batchPayout"</code> lọt thẳng vào <code>target.batchPayout()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Vượt rào!</span><span class="lz-t"><code>this.transfer("M-HACK")</code></span><span class="lz-d">Bên trong <code>CorePayoutGateway</code>, <code>this</code> là đối tượng thật — KHÔNG phải <code>$Proxy0</code>. Chỉ thêm lớp điều phối bên ngoài là CHƯA ĐỦ nếu <code>batchPayout()</code> vẫn còn trên interface!</span></div>
  <div class="lz-step"><span class="lz-k">Lớp chắn 1</span><span class="lz-t">Proxy mặc định từ chối</span><span class="lz-d">Chỉ mở danh sách trắng (allowlist) cho hàm metadata/<code>Object</code> an toàn (<code>PUBLIC_METHODS</code>); mọi hàm khác — kể cả gọi thẳng <code>proxy.batchPayout()</code> — đều đòi quyền <code>ADMIN</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Lớp chắn 2</span><span class="lz-t"><code>TransferGateway</code> + Coordinator</span><span class="lz-d">Bỏ hẳn <code>batchPayout()</code> khỏi interface và lớp đích, chuyển điều phối lô độc quyền sang <code>BatchPayoutCoordinator</code> gọi qua <code>proxy.transfer()</code>.</span></div>
</div>

<p>Chạy <code>chay/jvc-11-3-lab/02-phieu2-decorator-adapter-proxy.java</code> để kiểm chứng chồng Decorator/Adapter, lỗ hổng live view, proxy mặc định từ chối chặn thẳng <code>INTERN</code> gọi <code>batchPayout()</code>, tách bỏ <code>batchPayout()</code> sang <code>BatchPayoutCoordinator</code>, bóc ngoại lệ, và so sánh <code>method.invoke(target, a)</code> (khi có đích) vs <code>InvocationHandler.invokeDefault</code> (khi không có đích):</p>
<pre><code class="language-java">// Trich tu chay/jvc-11-3-lab/02-phieu2-decorator-adapter-proxy.java
// 1) Proxy CO target theo chinh sach mac dinh tu choi (default-deny): chan goi thang batchPayout() &amp; giu @Override gatewayVersion()!
static final Set&lt;String&gt; PUBLIC_METHODS = Set.of("gatewayVersion", "toString", "hashCode", "equals");

PayoutGateway defaultDenyProxy = (PayoutGateway) Proxy.newProxyInstance(
        PayoutGateway.class.getClassLoader(),
        new Class&lt;?&gt;[]{PayoutGateway.class},
        (proxy, method, a) -&gt; {
            if (!PUBLIC_METHODS.contains(method.getName()) &amp;&amp; !"ADMIN".equals(CURRENT_ROLE.get())) {
                auditLog.add("DENY:" + CURRENT_ROLE.get() + ":" + method.getName());
                throw new SecurityException("Role " + CURRENT_ROLE.get()
                        + " bi chan o Proxy (default-deny: " + method.getName() + ")!");
            }
            try {
                // Proxy CO target: method.invoke(target, a) tu chay ban @Override gatewayVersion()
                // (hoac ban default cua interface neu target khong override). KHONG re nhanh sang invokeDefault!
                Object result = method.invoke(target, a);
                auditLog.add("OK:" + CURRENT_ROLE.get() + ":" + method.getName());
                return result;
            } catch (InvocationTargetException e) {
                auditLog.add("ERR:" + CURRENT_ROLE.get() + ":" + e.getTargetException().getClass().getSimpleName());
                throw e.getTargetException(); // boc nguyen ven de ben goi catch duoc InsufficientBalanceException!
            }
        });

// 2) Proxy KHONG co target (stub interface): luc nay moi can InvocationHandler.invokeDefault (JDK 16+)!
PayoutGateway targetlessStub = (PayoutGateway) Proxy.newProxyInstance(
        PayoutGateway.class.getClassLoader(),
        new Class&lt;?&gt;[]{PayoutGateway.class},
        (proxy, method, a) -&gt; {
            if (method.isDefault()) {
                return InvocationHandler.invokeDefault(proxy, method, a);
            }
            throw new UnsupportedOperationException("Stub khong co target cho " + method.getName());
        });</code></pre>
<pre><code class="language-bash">java chay/jvc-11-3-lab/02-phieu2-decorator-adapter-proxy.java</code></pre>
<div class="out">=== PHAN A: DECORATOR CHONG TANG, ADAPTER &amp; BAY LIVE VIEW ===
[DECORATOR+ADAPTER] chars=95, utf8Bytes=114, gzipBytes=118, auditBytes=114, crc32=1589ceda, exactMatch=true
[LIVE-VIEW-TRAP] unmodifiableList=[TX-101, TX-102, TX-999-TAMPERED] (size=3) vs List.copyOf=[TX-101, TX-102] (size=2)
[ARRAYS-AS-LIST] class=java.util.Arrays$ArrayList, backingArray[0]=NAPAS_247, add()=UnsupportedOperationException

=== PHAN B: DYNAMIC PROXY — CAC BAY &amp; BAN SUA CHUAN ===
[BUGGY-PROXY-EXC] BI BIEN THANH UndeclaredThrowableException -&gt; cause=InvocationTargetException -&gt; root=InsufficientBalanceException
[BUGGY-SELF-INVOCATION] role=INTERN vuot RBAC thanh cong: [PAID:M-HACK:100000]
[FIXED-PROXY-DEFAULT] targetBacked=VeloPay-GW/2.1-core (giu @Override), targetlessStub=VeloPay-GW/2.1-default (invokeDefault JDK 16+)
[FIXED-PROXY-EXC] bat dung domain exception: InsufficientBalanceException (So du khong du cho M-02: can 900000, con 400000)
[FIXED-PROXY-DIRECT-DENY] Role INTERN bi chan o Proxy (default-deny: batchPayout)!
[FIXED-COORDINATOR] chan thanh cong: Role INTERN bi chan o Proxy (default-deny: transfer)!
[FIXED-AUDIT-LOG] [OK:INTERN:gatewayVersion, ERR:ADMIN:InsufficientBalanceException, DENY:INTERN:batchPayout, DENY:INTERN:transfer]</div>
<p class="note-ct">Đo trên máy soạn (OpenJDK 21.0.9, macOS arm64, 10 lõi — kết quả tất định trên mọi máy). Chú ý chi tiết rất hay ở Phần A: 95 ký tự tiếng Việt mã hoá UTF-8 thành <code>114</code> byte, và vì GZIP thêm phần đầu/đuôi siêu dữ liệu nên nén một gói quá nhỏ 114 byte lại phình lên <code>118</code> byte — minh chứng thực tế vì sao Decorator nén chỉ đáng bật với dữ liệu đủ lớn!</p>
<p>Hãy nhìn rõ ý định khác nhau của từng mẫu cấu trúc: <code>Crc32AuditOutputStream</code> (Decorator — kế thừa <code>FilterOutputStream</code> và ghi đè <code>write(byte[], int, int)</code> để tránh vòng lặp ghi từng byte chậm) bổ sung tính mã kiểm tra CRC32 mà vẫn là một <code>OutputStream</code>; <code>InputStreamReader</code> và <code>Arrays.asList</code> (Adapter) bắc cầu giữa hai giao diện lệch nhau (byte ↔ ký tự, mảng ↔ <code>List</code> cố định kích thước); còn Proxy bảo vệ + kiểm toán kiểm soát truy cập chặt chẽ. Đặc biệt ghi nhớ hai bài học rất hay bị dạy sai ở Dynamic Proxy đã được chứng minh ngay trong output trên:</p>
<ul>
  <li><strong>Chỉ thêm <code>BatchPayoutCoordinator</code> là CHƯA ĐỦ:</strong> nếu <code>PayoutGateway</code> vẫn khai báo <code>batchPayout()</code> còn proxy chỉ chặn tên hàm <code>"transfer"</code>, thì <code>INTERN</code> gọi thẳng <code>proxy.batchPayout()</code> vẫn đi vào <code>this.transfer()</code> và giải ngân trót lọt! Cách vá triệt để phải kết hợp cả hai: (1) đổi proxy sang <strong>mặc định từ chối (default-deny)</strong> — chỉ cho phép danh sách trắng các hàm đọc/<code>Object</code> an toàn, nên lời gọi thẳng <code>defaultDenyProxy.batchPayout()</code> bị chặn ngay (<code>[FIXED-PROXY-DIRECT-DENY]</code>); và (2) xoá hẳn <code>batchPayout()</code> khỏi interface <code>TransferGateway</code> cùng lớp đích, đặt việc chạy lô độc quyền trong <code>BatchPayoutCoordinator</code> (<code>[FIXED-COORDINATOR]</code>).</li>
  <li><strong>Khi nào dùng <code>method.invoke(target, args)</code> vs <code>InvocationHandler.invokeDefault</code>:</strong> khi proxy bọc một <code>target</code> thật, gọi thẳng <code>method.invoke(target, args)</code> vốn chạy đúng cho cả hàm <code>default</code> của interface <em>lẫn</em> bản <code>@Override</code> ở lớp đích (trả ra <code>VeloPay-GW/2.1-core</code>). Nếu bạn máy móc rẽ nhánh <code>if (method.isDefault())</code> sang <code>InvocationHandler.invokeDefault</code> trên proxy có đích, nó sẽ chạy thẳng thân <code>default</code> của interface và <strong>âm thầm bỏ qua bản override của <code>target</code></strong>! Chỉ dùng <code>InvocationHandler.invokeDefault(proxy, method, args)</code> (JDK 16+) khi proxy <strong>không có đối tượng đích</strong> cài hàm đó (như <code>targetlessStub</code>, mock/stub interface hay RPC client trả ra <code>VeloPay-GW/2.1-default</code>) hoặc khi bạn cố ý muốn chạy bản của interface.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng <code>Collections.unmodifiableList</code> là bản sao, dùng proxy cho-phép-mặc-định, hoặc gọi nhầm <code>invokeDefault</code> trên proxy có đích.</strong> <code>Collections.unmodifiableList(list)</code> chỉ là <strong>Decorator chỉ-đọc (live view — góc nhìn sống)</strong>: ai còn giữ tham chiếu danh sách gốc vẫn sửa thẳng vào bên trong (<code>size=3</code> dính <code>TX-999-TAMPERED</code> ở trên!); luôn dùng <code>List.copyOf(list)</code> (JDK 10+) khi cần bản chụp phòng thủ. Với JDK Dynamic Proxy: (1) luôn bắt <code>InvocationTargetException</code> rồi <code>throw e.getTargetException()</code>; (2) dùng chính sách RBAC <strong>mặc định từ chối</strong> và gỡ bỏ hàm tự gọi khỏi interface/đích (chỉ thêm coordinator vẫn để hở cửa hậu nếu hàm cũ còn trên interface); và (3) trên proxy có đích, luôn gọi <code>method.invoke(target, args)</code> — đừng rẽ <code>method.isDefault()</code> sang <code>invokeDefault</code> kẻo bỏ sót bản ghi đè của lớp đích (xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">Bài 11.2</a> và <a href="/courses/spring-boot/learn?lessonSlug=sb-3-5-proxy-aop">Spring Boot 3.5</a>).</p></div>

<h3>▶️ Phiếu 3 — "Bộ lọc quyết toán lặng lẽ bỏ sót giao dịch cuối, còn một webhook cửa hàng chậm làm tắc cả luồng chi hộ"</h3>
<p><strong>Chuyện gì xảy ra:</strong> Bộ xử lý lô và bộ phát webhook của VeloPay gặp bốn lỗi mẫu hành vi rất tinh vi. Thứ nhất, một vòng lọc xoá giao dịch bị cắm cờ bằng <code>for (String tx : list) { if ("TX-2".equals(tx)) list.remove(tx); }</code>: vì <code>"TX-2"</code> nằm đúng vị trí <em>áp chót</em> trong <code>ArrayList</code> 3 phần tử, lệnh xoá kéo <code>size</code> từ 3 về 2 đúng lúc <code>cursor</code> đang bằng 2 — nên <code>hasNext()</code> trả <code>false</code> ngay, <em>không</em> ném <code>ConcurrentModificationException</code> mà âm thầm bỏ qua <code>"TX-3"</code>! Thứ hai, bộ phát webhook dùng <code>SubmissionPublisher.submit()</code> đã ghì cứng luồng quyết toán nóng mỗi khi một máy chủ cửa hàng phản hồi chậm, trong khi chuyển sang <code>offer()</code> kèm bộ đệm hữu hạn sẽ bỏ phần tử tràn mà không chặn luồng chính. Thứ ba, VeloPay cần lát cắt danh sách mã lô không sao chép mảng (Template Method trên <code>AbstractList</code>), cổng giới hạn 2 phiên quyết toán đồng thời (Template Method trên <code>AbstractQueuedSynchronizer</code>), sắp xếp rủi ro đa tầng (Strategy bằng <code>Comparator</code>), và bộ lệnh sổ cái có thể hoàn tác <code>undoLast()</code> cùng <code>FutureTask</code>. <em>Nếu… thì sao</em> khi tác vụ đối soát tin rằng "xoá trong <code>for-each</code> sai thì Java sẽ ném CME báo ngay"? Cứ mỗi lần bản ghi bị xoá rơi vào chỉ số <code>size - 2</code>, giao dịch cuối lô sẽ bốc hơi khỏi vòng xử lý mà nhật ký hệ thống vẫn xanh sạch bóng!</p>
<p>Chạy <code>chay/jvc-11-3-lab/03-phieu3-iterator-strategy-template-flow-command.java</code> để kiểm chứng cả năm mẫu hành vi chạy thật:</p>
<pre><code class="language-java">// Trich tu chay/jvc-11-3-lab/03-phieu3-iterator-strategy-template-flow-command.java
// Template Method tren AbstractQueuedSynchronizer: chi can ghi de tryAcquireShared &amp; tryReleaseShared!
static final class SettlementPermitGate {
    private static final class Sync extends AbstractQueuedSynchronizer {
        Sync(int permits) { setState(permits); }

        @Override
        protected int tryAcquireShared(int acquires) {
            for (;;) {
                int available = getState();
                int remaining = available - acquires;
                if (remaining &lt; 0 || compareAndSetState(available, remaining)) {
                    return remaining; // &lt; 0 thi AQS tu dua vao hang doi CLH; &gt;= 0 thi duoc cap giay phep
                }
            }
        }

        @Override
        protected boolean tryReleaseShared(int releases) {
            for (;;) {
                int current = getState();
                int next = current + releases;
                if (compareAndSetState(current, next)) return true;
            }
        }
    }
    private final Sync sync;
    SettlementPermitGate(int permits) { this.sync = new Sync(permits); }
    void acquire() throws InterruptedException { sync.acquireSharedInterruptibly(1); }
    void release() { sync.releaseShared(1); }
}</code></pre>
<pre><code class="language-bash">java chay/jvc-11-3-lab/03-phieu3-iterator-strategy-template-flow-command.java</code></pre>
<div class="out">=== PHAN A: ITERATOR (BAY PHAN TU AP CHOT) &amp; STRATEGY ===
[ITER-PENULTIMATE] cme=false, visited=[TX-1, TX-2], remaining=[TX-1, TX-3] (BO SOT TX-3!)
[ITER-FIRST]       cme=true
[ITER-FIXED]       visited=[TX-1, TX-2, TX-3], remaining=[TX-1, TX-3]
[STRATEGY-SORT]    order=[P3, P4, P2, P1]
[STRATEGY-POOL]    AbortPolicy=RejectedExecutionException, CallerRunsPolicyRanOn=main

=== PHAN B: TEMPLATE METHOD (AbstractList &amp; AQS) ===
[TEMPLATE-LIST]    slice=[BATCH-1, BATCH-2, BATCH-3], indexOf(BATCH-3)=2, add()=UnsupportedOperationException
[TEMPLATE-AQS]     permits=2, threads=6, peakActive=2, completed=6/6

=== PHAN C: FLOW API BACKPRESSURE &amp; COMMAND/FUTURETASK ===
[FLOW-SUBMIT]      sent=10, delivered=10, dropped=0
[FLOW-OFFER]       sent=10, delivered=5, dropped=5, sumCheck=10
[COMMAND-INVOKER]  afterFee=492500, undone=FEE(M-PHO, -7500), afterUndo=500000, futureTaskResult=FEE_APPLIED, finalBalance=495000, adapterClass=RunnableAdapter</div>
<p class="note-ct">Đo trên máy soạn (OpenJDK 21.0.9, macOS arm64, 10 lõi — ở dòng <code>[FLOW-OFFER]</code>, tỷ lệ tách <code>delivered=5, dropped=5</code> tuỳ lịch điều phối luồng của một lần chạy trong khi tổng <code>delivered + dropped == 10</code> và <code>dropped &gt; 0</code> luôn đúng; các dòng còn lại tất định).</p>
<p>Hãy xem năm mẫu hành vi khớp nhau mượt thế nào: (1) <code>[ITER-PENULTIMATE]</code> xác nhận <code>cme=false</code> với <code>visited=[TX-1, TX-2]</code> (bỏ sót <code>TX-3</code>!), trong khi <code>Iterator.remove()</code> duyệt đủ cả 3 phần tử an toàn; (2) Strategy sắp xếp sạch <code>[P3, P4, P2, P1]</code> (<code>nullsLast</code> xếp <code>P3</code> trước <code>P4</code> mà không dính <code>NullPointerException</code>!) và đổi nóng <code>ThreadPoolExecutor</code> từ <code>AbortPolicy</code> sang <code>CallerRunsPolicy</code> (chạy ngay trên luồng <code>main</code>); (3) Template Method cho <code>ZeroCopyBatchSlice</code> sẵn <code>indexOf</code>/<code>toString</code>/<code>iterator</code> chỉ từ 2 hàm, và cho <code>SettlementPermitGate</code> trọn bộ hàng đợi CLH ngủ/đánh thức chỉ từ <code>tryAcquireShared</code>/<code>tryReleaseShared</code> (<code>peakActive=2, completed=6/6</code>) — lưu ý cực kỳ quan trọng: phải gọi <code>gate.acquire()</code> <em>trước</em> khối <code>try { ... } finally { gate.release(); }</code> để nếu luồng bị ngắt lúc đang chờ thì không nhả ra giấy phép mình chưa từng lấy làm số permit phình vượt quá <code>2</code>; (4) <code>Flow</code> API phân tách rõ <code>submit()</code> (áp suất ngược, <code>delivered=10, dropped=0</code>) vs <code>offer()</code> (bỏ tràn không chặn, <code>delivered=5, dropped=5</code>); và (5) <code>LedgerCommandInvoker</code> thực thi, hoàn tác <code>FEE(M-PHO, -7500)</code> về đúng <code>500000</code>, rồi chạy <code>Runnable</code> qua <code>Executors.callable</code> (<code>RunnableAdapter</code>) trong <code>FutureTask</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin vào <code>ConcurrentModificationException</code> khi xoá trong <code>for-each</code>, đặt <code>acquire()</code> trong <code>try/finally release()</code>, hoặc gọi <code>SubmissionPublisher.submit()</code> trên đường dẫn nóng.</strong> Thứ nhất, iterator fail-fast (báo lỗi sớm) chỉ là cơ chế phát hiện lỗi <em>nỗ lực tối đa</em> chứ không phải bảo chứng tuyệt đối — xoá đúng phần tử áp chót làm <code>cursor == size</code> nên <code>checkForComodification()</code> không bao giờ chạy! Luôn dùng <code>Iterator.remove()</code> hoặc <code>Collection.removeIf()</code>. Thứ hai, với cổng AQS hay <code>Semaphore</code>, đặt <code>gate.acquire()</code> bên trong khối <code>try</code> có <code>finally { gate.release(); }</code> sẽ làm phình số giấy phép vượt trần nếu luồng bị <code>InterruptedException</code> khi đang chờ — luôn gọi <code>acquire()</code> ngay <em>trước</em> khối <code>try { ... } finally { release(); }</code>. Thứ ba, <code>SubmissionPublisher.submit()</code> sẽ chặn luồng gọi mỗi khi bộ đệm của subscriber <em>chậm nhất</em> bị đầy — và hàm dựng không tham số <code>new SubmissionPublisher&lt;&gt;()</code> mặc định xài chung <code>ForkJoinPool.commonPool()</code> cùng bộ đệm <code>256</code>. Hãy truyền executor riêng và chọn <code>offer()</code> khi luồng kiểm toán/thống kê không được phép ghì luồng nghiệp vụ (xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">Bài 11.2</a>).</p></div>

<h3>💡 Gợi ý — mở từng tầng một</h3>
<p>Tự tay xử lý cả ba phiếu VeloPay trước. Kẹt mới đọc Tầng 1 lấy hướng nghĩ, Tầng 2 lấy đúng API/cờ JDK 21, và Tầng 3 để đối chiếu output.</p>
<div class="callout ok"><p><strong>Tầng 1 — Hướng nghĩ:</strong> (1) Kiểm tra vì sao <code>List.copyOf</code> không cấp mảng mới khi nhận sẵn danh sách bất biến, vì sao <code>synchronized</code> trên <code>Integer</code> đóng hộp làm hai luồng khác hẳn nhau đụng khoá, và hai cửa hậu nào của JVM đi vòng qua constructor <code>private</code> trên một Singleton cài <code>Serializable</code>. (2) Tự hỏi vì sao sửa <code>ArrayList</code> gốc lại hiện ra trong <code>Collections.unmodifiableList</code>, vì sao Dynamic Proxy bọc ngoại lệ checked vào <code>InvocationTargetException</code>, và <code>this</code> bên trong lớp thật trỏ vào đâu. (3) Nhìn hàm <code>ArrayList.Itr.hasNext()</code> (<code>cursor != size</code>) để thấy vì sao chỉ số <code>size - 2</code> bỏ qua <code>next()</code>, kiểm hai hàm móc AQS gọi ở chế độ chia sẻ (shared), và so <code>submit()</code> chặn với <code>offer()</code> không chặn của <code>SubmissionPublisher</code>.</p></div>
<div class="callout warn"><p><strong>Tầng 2 — Đúng API &amp; cờ JDK 21:</strong> (1) <code>List.copyOf()</code>, <code>ConcurrentHashMap.computeIfAbsent()</code>, cảnh báo JEP 390 của <code>javac</code> (bật sẵn mặc định; siết thành lỗi build bằng <code>-Werror</code> / <code>-Xlint:synchronization -Werror</code>), <code>-XX:AutoBoxCacheMax=500</code>, <code>readResolve()</code>, <code>enum</code> Singleton, <code>javap -p -c</code>. (2) <code>FilterOutputStream</code> (ghi đè <code>write(byte[], int, int)</code>), <code>InputStreamReader(..., StandardCharsets.UTF_8)</code>, <code>Arrays.asList()</code>, <code>Proxy.newProxyInstance()</code>, danh sách trắng mặc định từ chối + <code>method.invoke(target, args)</code> (chỉ dùng <code>InvocationHandler.invokeDefault</code> khi không có đối tượng đích), <code>catch (InvocationTargetException e) { throw e.getTargetException(); }</code>, gỡ <code>batchPayout</code> sang <code>BatchPayoutCoordinator</code>. (3) <code>Iterator.remove()</code>, <code>Comparator.comparingInt(...).reversed().thenComparing(..., Comparator.nullsLast(...))</code>, <code>ThreadPoolExecutor.setRejectedExecutionHandler()</code>, <code>AbstractList</code> (<code>get</code>/<code>size</code>), <code>AbstractQueuedSynchronizer</code> (<code>tryAcquireShared</code>/<code>tryReleaseShared</code> + đặt <code>acquire()</code> trước <code>try/finally release()</code>), <code>SubmissionPublisher(executor, maxBufferCapacity)</code> + <code>Flow.Subscriber</code> (<code>request(1)</code>), <code>Executors.callable(runnable, result)</code> + <code>FutureTask</code>.</p></div>
<div class="callout danger"><p><strong>Tầng 3 — Bảng đối chiếu kết quả:</strong> Phiếu 1 in 2 cảnh báo <code>[synchronization]</code>, <code>immutableInput == cfg2.fallbackRails? true</code>, <code>distinctInPool=6</code>, <code>300==300? false</code> (mặc định) → <code>true</code> (<code>AutoBoxCacheMax=500</code>), <code>NaiveBatchSeqHolder</code> ra <code>dupBatchId=1001 vs 1001</code>, còn <code>HardenedBatchSeqHolder</code> &amp; <code>EnumBatchSeq</code> chặn cả Reflection/Deserialization và giữ <code>distinct=1</code>. Phiếu 2 in <code>chars=95, utf8Bytes=114</code>, <code>unmodifiableList</code> cỡ <code>3</code> vs <code>List.copyOf</code> cỡ <code>2</code>, <code>UndeclaredThrowableException</code> → sửa thành <code>InsufficientBalanceException</code>, <code>targetBacked=VeloPay-GW/2.1-core</code> vs <code>targetlessStub=VeloPay-GW/2.1-default</code>, và <code>INTERN</code> bị chặn cả khi gọi thẳng <code>defaultDenyProxy.batchPayout()</code> lẫn qua <code>BatchPayoutCoordinator</code>. Phiếu 3 in <code>[ITER-PENULTIMATE] cme=false</code>, <code>[TEMPLATE-AQS] peakActive=2, completed=6/6</code>, <code>[FLOW-SUBMIT] dropped=0</code> vs <code>[FLOW-OFFER] dropped &gt; 0</code>, và <code>afterUndo=500000</code>.</p></div>

<h3>🔍 Bên trong JVM &amp; JDK 21: đúng các dòng mã nguồn OpenJDK đứng sau Lab 11</h3>
<p>Bài 11.1 và 11.2 đã mổ xẻ từng mẫu riêng lẻ — dưới đây là bảng dẫn nhanh về hai bài đó, kèm đúng các đoạn mã OpenJDK 21.0.9 (kiểm trực tiếp trong <code>ngu-canh/jdk-src/</code>) giải thích mọi bất ngờ trong Phiếu 1–3:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Ôn nhanh 11.1 · Khởi tạo</span><span class="lz-v"><code>ImmutableCollections.listCopy</code> bỏ qua bước sao chép nếu đầu vào đã là danh sách bất biến; <code>IntegerCache</code> đọc <code>java.lang.Integer.IntegerCache.high</code> trong <code>static {}</code>; <code>Enum</code> dịch thành <code>final class extends Enum</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">Bài 11.1</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Ôn nhanh 11.2 · Cấu trúc &amp; Hành vi</span><span class="lz-v"><code>Executors.RunnableAdapter</code> chuyển <code>Runnable</code> → <code>Callable</code>; <code>ArrayList.Itr.hasNext()</code> kiểm <code>cursor != size</code> (gây bẫy bỏ sót phần tử áp chót); <code>AbstractList</code> và <code>AQS</code> áp khuôn Template Method (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">Bài 11.2</a>).</span></div>
</div>

<pre><code class="language-java">// Phieu 1 — ngu-canh/jdk-src/ImmutableCollections.java (dong 168-176)
// Vi sao List.copyOf(immutableInput) tra ve DUNG tham chieu cu (0 cap phat moi!)
static &lt;E&gt; List&lt;E&gt; listCopy(Collection&lt;? extends E&gt; coll) {
    if (coll instanceof List12 || (coll instanceof ListN&lt;?&gt; c &amp;&amp; !c.allowNulls)) {
        return (List&lt;E&gt;)coll;
    } else if (coll.isEmpty()) { // implicit nullcheck of coll
        return List.of();
    } else {
        return (List&lt;E&gt;)List.of(coll.toArray());
    }
}

// Phieu 1 — ngu-canh/jdk-src/Integer.java (dong 1017-1031)
// Vi sao -XX:AutoBoxCacheMax=500 lat Integer.valueOf(300) == Integer.valueOf(300) thanh true
static {
    int h = 127;
    String integerCacheHighPropValue =
        VM.getSavedProperty("java.lang.Integer.IntegerCache.high");
    if (integerCacheHighPropValue != null) {
        try {
            h = Math.max(parseInt(integerCacheHighPropValue), 127);
            h = Math.min(h, Integer.MAX_VALUE - (-low) -1);
        } catch( NumberFormatException nfe) { }
    }
    high = h;
    ...
}

// Phieu 3 — ngu-canh/jdk-src/ArrayList.java (dong 1043-1050)
// Vi sao xoa phan tu ap chot ("TX-2" trong danh sach co 3) KHONG BAO GIO goi next() / checkForComodification()!
public boolean hasNext() {
    return cursor != size; // sau khi doc TX-2: cursor=2; list.remove("TX-2") ha size ve 2 -&gt; false!
}
public E next() {
    checkForComodification(); // khong bao gio cham toi khi hasNext() da tra false!
    int i = cursor;
    ...
}

// Phieu 3 — ngu-canh/jdk-src/AbstractQueuedSynchronizer.java (dong 1022-1025 &amp; 1111-1114)
// Template Method: bo khung final goi moc tryAcquire / tryAcquireShared cua lop con
public final void acquire(int arg) {
    if (!tryAcquire(arg))
        acquire(null, arg, false, false, false, 0L);
}
public final void acquireShared(int arg) {
    if (tryAcquireShared(arg) &lt; 0)
        acquire(null, arg, true, false, false, 0L);
}

// Phieu 3 — ngu-canh/jdk-src/Executors.java (dong 564-575)
// Adapter kinh dien trong JDK chuyen Runnable thanh Callable&lt;T&gt;
private static final class RunnableAdapter&lt;T&gt; implements Callable&lt;T&gt; {
    private final Runnable task;
    private final T result;
    RunnableAdapter(Runnable task, T result) { this.task = task; this.result = result; }
    public T call() { task.run(); return result; }
}</code></pre>

<h3>📝 Rubric chấm điểm — tổng 10 điểm</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Đạt điểm tối đa khi</th></tr></thead>
<tbody>
<tr><td>Phiếu 1 — Mẫu khởi tạo &amp; gia cố Singleton</td><td>2.5</td><td>Kiểm ràng buộc Builder bất biến + <code>List.copyOf</code> không cấp mới, Static Factory kín, tiết kiệm bộ nhớ kho Flyweight, cảnh báo JEP 390 thật + đụng khoá <code>Integer.valueOf(12)</code> + <code>AutoBoxCacheMax=500</code>, và chứng minh Reflection/Deserialization phá <code>NaiveBatchSeqHolder</code> còn <code>HardenedBatchSeqHolder</code> &amp; <code>EnumBatchSeq</code> vững qua 8 luồng.</td></tr>
<tr><td>Phiếu 2 — Decorator, Adapter &amp; Dynamic Proxy</td><td>2.5</td><td>Xếp chồng <code>Crc32AuditOutputStream</code> + <code>Buffered</code> + <code>GZIP</code> + <code>InputStreamReader(UTF_8)</code> khớp mã kiểm tra, chứng minh rò rỉ live view của <code>unmodifiableList</code> vs <code>List.copyOf</code> và ghi xuyên mảng của <code>Arrays.asList</code>, sửa các lỗi Proxy (bóc ngoại lệ, mặc định từ chối chặn gọi thẳng <code>batchPayout()</code> + tách bỏ sang <code>BatchPayoutCoordinator</code>, và dùng <code>method.invoke(target)</code> giữ <code>@Override</code> vs <code>invokeDefault</code> khi không có đích).</td></tr>
<tr><td>Phiếu 3 — Iterator, Strategy, Template Method, Flow &amp; Command</td><td>2.5</td><td>Tái hiện bỏ sót phần tử áp chót (<code>cme=false</code>) vs <code>Iterator.remove()</code>, ghép <code>Comparator</code> an toàn null + đổi nóng từ chối pool, cài <code>AbstractList</code> + AQS <code>SettlementPermitGate</code> (<code>peakActive=2</code>, đặt <code>acquire()</code> trước <code>try/finally release()</code>), đối chiếu <code>Flow</code> <code>submit()</code> vs <code>offer()</code>, và kiểm <code>Command</code> undo + <code>FutureTask</code>.</td></tr>
<tr><td>Mốc dự án 11 — CTCache sạch mẫu + tài liệu kiến trúc</td><td>2.5</td><td>Dựng <code>CtCacheMoc11</code> kết hợp Builder, Flyweight, Enum đồng hồ, Strategy LFU/LRU, Decorator Metrics + Payload, Adapter LegacyMap, Security Proxy mặc định từ chối giữ bản override <code>describe()</code>, Template Method Command undo đơn luồng, <code>Flow</code> audit không chặn (<code>daTatSach=true</code>), và viết <code>docs/mau-thiet-ke-jdk.md</code>.</td></tr>
</tbody>
</table>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thêm bài kiểm cô lập Singleton qua hai ClassLoader:</strong> nạp <code>EnumBatchSeq</code> bằng hai <code>URLClassLoader</code> độc lập (cha = <code>null</code> hoặc child-first) để tự thấy vì sao Singleton trong Java chỉ duy nhất <em>trong phạm vi một ClassLoader</em> chứ không tuyệt đối toàn JVM (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">Bài 11.1</a>).</li>
  <li><strong>Chèn thêm tầng <code>Flow.Processor&lt;CacheAuditEvent, String&gt;</code> vào CTCache:</strong> đặt một bộ biến đổi trung gian giữa <code>SubmissionPublisher</code> và <code>SlowAuditSubscriber</code> chỉ lọc sự kiện <code>SET</code>/<code>DEL</code> rồi chuyển sang chuỗi JSON mà vẫn giữ nguyên áp suất ngược kéo <code>request(1)</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">Bài 11.2</a>).</li>
  <li><strong>Cài thêm Strategy đẩy mục thứ ba (<code>FIFO</code> hoặc <code>TTL_SOONEST</code>):</strong> cắm một <code>Comparator&lt;EntryRecord&gt;</code> mới vào <code>CtCacheMoc11</code> mà không sửa một dòng nào trong <code>CoreCacheEngine</code> — chứng minh thực tế nguyên tắc Mở/Đóng (Open/Closed Principle).</li>
</ul>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Toàn bộ chương trình Java 21 và Node.js hoàn chỉnh, chạy độc lập nằm trong <code>chay/jvc-11-3-lab/</code> và tái hiện trọn bộ bằng <code>sh chay/jvc-11-3-lab/chay.sh</code>. Nếu bạn đang học trực tiếp trên web mà chưa có sẵn thư mục này trên máy, hãy chạy <code>mkdir -p chay/jvc-11-3-lab</code>, lưu đầy đủ các tệp mã nguồn ngay bên dưới rồi chạy bằng JDK 21:</p>
<ul>
  <li><strong>Phiếu 1 (<code>01-phieu1-creational-flyweight-builder-singleton.java</code>):</strong> Kiểm mọi bất biến một lần duy nhất trong <code>Builder.build()</code> và sao chép phòng thủ collection bằng <code>List.copyOf</code>. Dùng Static Factory để giấu các cài đặt chuyên biệt sau một interface gọn. Giữ Flyweight bất biến tuyệt đối và <strong>không bao giờ</strong> <code>synchronized</code> trên chúng (hay các lớp bao bị JEP 390 cảnh báo). Ưu tiên <code>enum</code> Singleton khi thật sự cần một thực thể duy nhất cấp tiến trình, hoặc tiêm phụ thuộc (DI) của Spring cho dịch vụ nghiệp vụ.</li>
  <li><strong>Phiếu 2 (<code>02-phieu2-decorator-adapter-proxy.java</code>):</strong> Luôn ghi đè <code>write(byte[], int, int)</code> khi viết Decorator kế thừa <code>FilterOutputStream</code>; trả <code>List.copyOf</code> thay cho <code>Collections.unmodifiableList</code> khi muốn xuất bản chụp; xem <code>Arrays.asList</code> là Adapter kích thước cố định bọc mảng gốc. Trong Dynamic Proxy: (1) bóc <code>InvocationTargetException</code> bằng <code>throw e.getTargetException()</code>; (2) áp chính sách RBAC <strong>mặc định từ chối (default-deny)</strong> đồng thời gỡ bỏ hàm tự gọi <code>batchPayout()</code> khỏi interface/lớp đích (chỉ thêm <code>BatchPayoutCoordinator</code> là chưa đủ khi <code>batchPayout()</code> vẫn mở trên proxy); và (3) với proxy có đối tượng đích, luôn gọi <code>method.invoke(target, args)</code> để giữ nguyên bản <code>@Override</code> của hàm <code>default</code> — chỉ dùng <code>InvocationHandler.invokeDefault</code> khi không có đích cài đặt hoặc cố ý muốn chạy thân của interface.</li>
  <li><strong>Phiếu 3 (<code>03-phieu3-iterator-strategy-template-flow-command.java</code>):</strong> Chỉ sửa collection trong lúc duyệt qua <code>Iterator.remove()</code> hoặc <code>removeIf()</code>. Biểu diễn chính sách có thể thay thế bằng Strategy <code>Comparator</code>/hàm. Kế thừa <code>AbstractList</code> hoặc <code>AbstractQueuedSynchronizer</code> để hưởng trọn bộ khung đã được thử lửa của JDK — và luôn gọi <code>acquire()</code> <em>trước</em> khối <code>try { ... } finally { release(); }</code> để việc bị ngắt lúc chờ không nhả giấy phép ảo. Truyền executor riêng cho <code>SubmissionPublisher</code> và chọn có chủ đích giữa <code>submit()</code> (áp suất ngược, 0 rớt) và <code>offer()</code> (bỏ tràn không chặn). Đóng gói thao tác cần hoàn tác bằng hệ phân cấp Command <code>sealed</code>.</li>
</ul>
<h4>📦 Mã nguồn đầy đủ chạy độc lập (tự tạo thư mục bằng <code>mkdir -p chay/jvc-11-3-lab</code>)</h4>
<p>Lưu từng tệp bên dưới vào thư mục <code>chay/jvc-11-3-lab/</code> đúng tên tệp, rồi chạy <code>sh chay/jvc-11-3-lab/chay.sh</code> (hoặc chạy lẻ từng tệp Java bằng <code>java chay/jvc-11-3-lab/&lt;tệp&gt;.java</code> trên JDK 21):</p>
<p><strong>Phiếu 1 — Tệp mã nguồn đầy đủ:</strong> <code>chay/jvc-11-3-lab/01-phieu1-creational-flyweight-builder-singleton.java</code></p>
<pre><code class="language-java">import java.io.*;
import java.lang.reflect.Constructor;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

class Phieu1CreationalFlyweightBuilderSingleton {

    // ===== PHAN A: BUILDER BAT BIEN + STATIC FACTORY TRA VE CAI DAT CHUYEN BIET =====
    static final class PaymentRouteConfig {
        private final String routeId;
        private final int timeoutMs;
        private final int feeBps;
        private final boolean retryEnabled;
        private final List&lt;String&gt; fallbackRails;

        private PaymentRouteConfig(Builder b) {
            this.routeId = b.routeId;
            this.timeoutMs = b.timeoutMs;
            this.feeBps = b.feeBps;
            this.retryEnabled = b.retryEnabled;
            this.fallbackRails = List.copyOf(b.fallbackRails); // snapshot bat bien (ImmutableCollections.listCopy)
        }

        static Builder builder(String routeId) {
            return new Builder(routeId);
        }

        String routeId() { return routeId; }
        int timeoutMs() { return timeoutMs; }
        int feeBps() { return feeBps; }
        boolean retryEnabled() { return retryEnabled; }
        List&lt;String&gt; fallbackRails() { return fallbackRails; }

        static final class Builder {
            private final String routeId;
            private int timeoutMs = 1500;
            private int feeBps = 15;
            private boolean retryEnabled = true;
            private List&lt;String&gt; fallbackRails = List.of("NAPAS_247");

            private Builder(String routeId) {
                if (routeId == null || routeId.isBlank()) {
                    throw new IllegalArgumentException("routeId khong duoc rong");
                }
                this.routeId = routeId;
            }

            Builder timeoutMs(int ms) { this.timeoutMs = ms; return this; }
            Builder feeBps(int bps) { this.feeBps = bps; return this; }
            Builder retryEnabled(boolean v) { this.retryEnabled = v; return this; }
            Builder fallbackRails(List&lt;String&gt; rails) {
                this.fallbackRails = Objects.requireNonNull(rails, "fallbackRails");
                return this;
            }

            PaymentRouteConfig build() {
                if (timeoutMs &lt; 100 || timeoutMs &gt; 30_000) {
                    throw new IllegalArgumentException("timeoutMs phai trong [100, 30000]: " + timeoutMs);
                }
                if (feeBps &lt; 0 || feeBps &gt; 500) {
                    throw new IllegalArgumentException("feeBps phai trong [0, 500]: " + feeBps);
                }
                if (fallbackRails.isEmpty()) {
                    throw new IllegalArgumentException("Can it nhat 1 kenh du phong");
                }
                return new PaymentRouteConfig(this);
            }
        }
    }

    // Static Factory giong List.of / EnumSet.noneOf: an lop cai dat ben trong
    sealed interface SettlementBatch permits EmptyBatch, SingleBatch, MultiBatch {
        int count();
        long totalVnd();

        static SettlementBatch of(long... amounts) {
            if (amounts == null || amounts.length == 0) return EmptyBatch.INSTANCE;
            if (amounts.length == 1) return new SingleBatch(amounts[0]);
            return new MultiBatch(amounts.clone());
        }
    }

    static final class EmptyBatch implements SettlementBatch {
        static final EmptyBatch INSTANCE = new EmptyBatch();
        public int count() { return 0; }
        public long totalVnd() { return 0; }
    }

    static final class SingleBatch implements SettlementBatch {
        private final long amount;
        SingleBatch(long amount) { this.amount = amount; }
        public int count() { return 1; }
        public long totalVnd() { return amount; }
    }

    static final class MultiBatch implements SettlementBatch {
        private final long[] amounts;
        MultiBatch(long[] amounts) { this.amounts = amounts; }
        public int count() { return amounts.length; }
        public long totalVnd() {
            long sum = 0;
            for (long a : amounts) sum += a;
            return sum;
        }
    }

    // ===== PHAN B: FLYWEIGHT + BAY KHOA JEP 390 =====
    static final class FeeTierFlyweight {
        private static final ConcurrentHashMap&lt;String, FeeTierFlyweight&gt; POOL = new ConcurrentHashMap&lt;&gt;();
        final String corridor;
        final int tierCode;
        final int feeBps;

        private FeeTierFlyweight(String corridor, int tierCode, int feeBps) {
            this.corridor = corridor;
            this.tierCode = tierCode;
            this.feeBps = feeBps;
        }

        static FeeTierFlyweight of(String corridor, int tierCode) {
            String key = corridor + "#" + tierCode;
            return POOL.computeIfAbsent(key, k -&gt; new FeeTierFlyweight(corridor, tierCode, 10 + tierCode * 5));
        }

        static FeeTierFlyweight createUnshared(String corridor, int tierCode) {
            return new FeeTierFlyweight(corridor, tierCode, 10 + tierCode * 5);
        }

        static int poolSize() { return POOL.size(); }
    }

    // ===== PHAN C: SINGLETON CHONG REFLECTION, DESERIALIZATION VA DA LUONG =====
    static final class NaiveBatchSeqHolder implements Serializable {
        private static final long serialVersionUID = 1L;
        private final AtomicInteger seq = new AtomicInteger(1000);

        private NaiveBatchSeqHolder() {}

        private static final class Holder {
            static final NaiveBatchSeqHolder INSTANCE = new NaiveBatchSeqHolder();
        }

        static NaiveBatchSeqHolder getInstance() { return Holder.INSTANCE; }
        int nextBatchId() { return seq.incrementAndGet(); }
    }

    static final class HardenedBatchSeqHolder implements Serializable {
        private static final long serialVersionUID = 1L;
        private final AtomicInteger seq = new AtomicInteger(2000);

        private HardenedBatchSeqHolder() {
            if (Holder.INSTANCE != null) {
                throw new IllegalStateException("Cam tao ban sao Singleton qua Reflection!");
            }
        }

        private static final class Holder {
            static final HardenedBatchSeqHolder INSTANCE = new HardenedBatchSeqHolder();
        }

        static HardenedBatchSeqHolder getInstance() { return Holder.INSTANCE; }
        int nextBatchId() { return seq.incrementAndGet(); }

        private Object readResolve() {
            return Holder.INSTANCE;
        }
    }

    enum EnumBatchSeq {
        INSTANCE;
        private final AtomicInteger seq = new AtomicInteger(3000);
        int nextBatchId() { return seq.incrementAndGet(); }
    }

    private static long approxUsedBytes() {
        Runtime rt = Runtime.getRuntime();
        for (int i = 0; i &lt; 3; i++) {
            System.gc();
            try { Thread.sleep(20); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        }
        return rt.totalMemory() - rt.freeMemory();
    }

    @SuppressWarnings("unchecked")
    private static &lt;T&gt; T roundTripDeserialize(T obj) throws Exception {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        try (ObjectOutputStream oos = new ObjectOutputStream(baos)) {
            oos.writeObject(obj);
        }
        try (ObjectInputStream ois = new ObjectInputStream(new ByteArrayInputStream(baos.toByteArray()))) {
            return (T) ois.readObject();
        }
    }

    public static void main(String[] args) throws Exception {
        System.out.println("=== PHAN A: BUILDER BAT BIEN &amp; STATIC FACTORY ===");
        List&lt;String&gt; mutableInput = new ArrayList&lt;&gt;(List.of("NAPAS_247", "CITAD"));
        PaymentRouteConfig cfg = PaymentRouteConfig.builder("VP-DOMESTIC")
                .timeoutMs(2500)
                .feeBps(12)
                .fallbackRails(mutableInput)
                .build();
        mutableInput.add("UNTRUSTED_RAIL");
        List&lt;String&gt; immutableInput = List.of("NAPAS_247", "SWIFT");
        PaymentRouteConfig cfg2 = PaymentRouteConfig.builder("VP-INTL")
                .fallbackRails(immutableInput)
                .build();
        System.out.println("[BUILDER-OK] route=" + cfg.routeId() + ", timeoutMs=" + cfg.timeoutMs()
                + ", railsSauKhiSuaInput=" + cfg.fallbackRails());
        System.out.println("[LIST-COPY-ZERO-ALLOC] immutableInput == cfg2.fallbackRails? "
                + (immutableInput == cfg2.fallbackRails()));
        try {
            PaymentRouteConfig.builder("VP-BAD").timeoutMs(50).build();
        } catch (IllegalArgumentException e) {
            System.out.println("[BUILDER-VALIDATE] chan cau hinh sai: " + e.getMessage());
        }

        SettlementBatch b0 = SettlementBatch.of();
        SettlementBatch b1 = SettlementBatch.of(250_000L);
        SettlementBatch b3 = SettlementBatch.of(100_000L, 200_000L, 300_000L);
        System.out.println("[STATIC-FACTORY] b0=" + b0.getClass().getSimpleName()
                + ", b1=" + b1.getClass().getSimpleName()
                + ", b3=" + b3.getClass().getSimpleName()
                + " (totalVnd=" + b3.totalVnd() + ")");

        System.out.println("&#92;n=== PHAN B: FLYWEIGHT MEMORY &amp; BAY KHOA JEP 390 ===");
        int totalItems = 200_000;
        String[] corridors = {"VN-DOM", "VN-QR", "SG-FX"};
        long beforeUnshared = approxUsedBytes();
        FeeTierFlyweight[] unshared = new FeeTierFlyweight[totalItems];
        for (int i = 0; i &lt; totalItems; i++) {
            unshared[i] = FeeTierFlyweight.createUnshared(corridors[i % 3], i % 2);
        }
        long unsharedKb = Math.max(0, (approxUsedBytes() - beforeUnshared) / 1024);

        long beforeShared = approxUsedBytes();
        FeeTierFlyweight[] shared = new FeeTierFlyweight[totalItems];
        for (int i = 0; i &lt; totalItems; i++) {
            shared[i] = FeeTierFlyweight.of(corridors[i % 3], i % 2);
        }
        long sharedKb = Math.max(0, (approxUsedBytes() - beforeShared) / 1024);
        System.out.println("[FLYWEIGHT-POOL] totalRefs=" + totalItems
                + ", distinctInPool=" + FeeTierFlyweight.poolSize()
                + ", approxUnsharedKB=" + unsharedKb
                + ", approxFlyweightKB=" + sharedKb
                + ", keepAliveCheck=" + (unshared[0].feeBps + shared[0].feeBps));

        // Tai hien va cham khoa JEP 390 tren Integer.valueOf(12)
        CountDownLatch holderEntered = new CountDownLatch(1);
        long[] fraudWaitMs = new long[1];
        Thread payoutThread = new Thread(() -&gt; {
            Integer lock12 = Integer.valueOf(12);
            synchronized (lock12) {
                holderEntered.countDown();
                try { Thread.sleep(120); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            }
        }, "velopay-payout");
        Thread fraudThread = new Thread(() -&gt; {
            try { holderEntered.await(); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            long t0 = System.nanoTime();
            Integer unrelated12 = Integer.valueOf(12); // cung 1 doi tuong trong IntegerCache!
            synchronized (unrelated12) {
                fraudWaitMs[0] = (System.nanoTime() - t0) / 1_000_000L;
            }
        }, "velopay-fraud");
        payoutThread.start();
        fraudThread.start();
        payoutThread.join();
        fraudThread.join();

        Integer a12 = Integer.valueOf(12), b12 = Integer.valueOf(12);
        Integer a300 = Integer.valueOf(300), b300 = Integer.valueOf(300);
        System.out.println("[JEP390-LOCK-COLLISION] 12==12? " + (a12 == b12)
                + ", 300==300? " + (a300 == b300)
                + ", fraudBlockedByPayoutMs=" + fraudWaitMs[0] + " ms");

        System.out.println("&#92;n=== PHAN C: TAN CONG SINGLETON (REFLECTION, DESERIALIZATION, 8 LUONG) ===");
        NaiveBatchSeqHolder naiveOrig = NaiveBatchSeqHolder.getInstance();
        Constructor&lt;NaiveBatchSeqHolder&gt; naiveCtor = NaiveBatchSeqHolder.class.getDeclaredConstructor();
        naiveCtor.setAccessible(true);
        NaiveBatchSeqHolder naiveRefl = naiveCtor.newInstance();
        NaiveBatchSeqHolder naiveDeser = roundTripDeserialize(naiveOrig);
        System.out.println("[NAIVE-HOLDER]    reflSame=" + (naiveOrig == naiveRefl)
                + ", deserSame=" + (naiveOrig == naiveDeser)
                + ", dupBatchId=" + naiveOrig.nextBatchId() + " vs " + naiveRefl.nextBatchId());

        HardenedBatchSeqHolder hardOrig = HardenedBatchSeqHolder.getInstance();
        String hardReflResult;
        try {
            Constructor&lt;HardenedBatchSeqHolder&gt; hardCtor = HardenedBatchSeqHolder.class.getDeclaredConstructor();
            hardCtor.setAccessible(true);
            hardCtor.newInstance();
            hardReflResult = "BROKEN";
        } catch (Exception e) {
            Throwable cause = e.getCause() != null ? e.getCause() : e;
            hardReflResult = "BLOCKED(" + cause.getClass().getSimpleName() + ")";
        }
        HardenedBatchSeqHolder hardDeser = roundTripDeserialize(hardOrig);
        System.out.println("[HARDENED-HOLDER] refl=" + hardReflResult + ", deserSame=" + (hardOrig == hardDeser));

        EnumBatchSeq enumOrig = EnumBatchSeq.INSTANCE;
        String enumReflResult;
        try {
            Constructor&lt;EnumBatchSeq&gt; enumCtor = EnumBatchSeq.class.getDeclaredConstructor(String.class, int.class);
            enumCtor.setAccessible(true);
            enumCtor.newInstance("HACK", 1);
            enumReflResult = "BROKEN";
        } catch (Exception e) {
            enumReflResult = "BLOCKED(" + e.getClass().getSimpleName() + ": " + e.getMessage() + ")";
        }
        EnumBatchSeq enumDeser = roundTripDeserialize(enumOrig);
        System.out.println("[ENUM-SINGLETON]  refl=" + enumReflResult + ", deserSame=" + (enumOrig == enumDeser));

        // 8-luong stress xac nhan 1 thuc the duy nhat
        int threads = 8;
        CountDownLatch ready = new CountDownLatch(threads);
        CountDownLatch start = new CountDownLatch(1);
        CountDownLatch done = new CountDownLatch(threads);
        Set&lt;Integer&gt; hardIds = ConcurrentHashMap.newKeySet();
        Set&lt;Integer&gt; enumIds = ConcurrentHashMap.newKeySet();
        for (int i = 0; i &lt; threads; i++) {
            new Thread(() -&gt; {
                ready.countDown();
                try {
                    start.await();
                    hardIds.add(System.identityHashCode(HardenedBatchSeqHolder.getInstance()));
                    enumIds.add(System.identityHashCode(EnumBatchSeq.INSTANCE));
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                } finally {
                    done.countDown();
                }
            }).start();
        }
        ready.await();
        start.countDown();
        done.await();
        System.out.println("[CONCURRENCY-8T]  hardenedDistinct=" + hardIds.size()
                + ", enumDistinct=" + enumIds.size());
    }
}</code></pre>
<p><strong>Phiếu 2 — Tệp mã nguồn đầy đủ:</strong> <code>chay/jvc-11-3-lab/02-phieu2-decorator-adapter-proxy.java</code></p>
<pre><code class="language-java">import java.io.*;
import java.lang.reflect.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.zip.*;

class Phieu2DecoratorAdapterProxy {

    // ===== PHAN A: DECORATOR (FilterOutputStream + CRC32) &amp; ADAPTER (InputStreamReader, Arrays.asList) =====
    static final class Crc32AuditOutputStream extends FilterOutputStream {
        private final CRC32 crc = new CRC32();
        private long bytesWritten = 0;

        Crc32AuditOutputStream(OutputStream out) {
            super(out);
        }

        @Override
        public void write(int b) throws IOException {
            out.write(b);
            crc.update(b);
            bytesWritten++;
        }

        @Override
        public void write(byte[] b, int off, int len) throws IOException {
            out.write(b, off, len); // tranh vong lap byte-by-byte cham cua FilterOutputStream.write(byte[],int,int)
            crc.update(b, off, len);
            bytesWritten += len;
        }

        long bytesWritten() { return bytesWritten; }
        long crcValue() { return crc.getValue(); }
    }

    // ===== PHAN B: DYNAMIC PROXY + CAC BAY KINH DIEN =====
    static final class InsufficientBalanceException extends Exception {
        InsufficientBalanceException(String msg) { super(msg); }
    }

    // Hop dong cu (con de lan batchPayout vao chung interface voi transfer -&gt; de sinh bay tu goi)
    interface PayoutGateway {
        String transfer(String merchantId, long amountVnd) throws InsufficientBalanceException;
        List&lt;String&gt; batchPayout(List&lt;String&gt; merchantIds, long amountVnd) throws InsufficientBalanceException;
        default String gatewayVersion() { return "VeloPay-GW/2.1-default"; }
    }

    static final class CorePayoutGateway implements PayoutGateway {
        private long settlementBalanceVnd;

        CorePayoutGateway(long initialBalanceVnd) {
            this.settlementBalanceVnd = initialBalanceVnd;
        }

        @Override
        public String transfer(String merchantId, long amountVnd) throws InsufficientBalanceException {
            if (amountVnd &gt; settlementBalanceVnd) {
                throw new InsufficientBalanceException("So du khong du cho " + merchantId
                        + ": can " + amountVnd + ", con " + settlementBalanceVnd);
            }
            settlementBalanceVnd -= amountVnd;
            return "PAID:" + merchantId + ":" + amountVnd;
        }

        @Override
        public List&lt;String&gt; batchPayout(List&lt;String&gt; merchantIds, long amountVnd) throws InsufficientBalanceException {
            List&lt;String&gt; res = new ArrayList&lt;&gt;();
            for (String m : merchantIds) {
                // BAY TU GOI (self-invocation): this.transfer(...) DI VONG QUA PROXY!
                res.add(this.transfer(m, amountVnd));
            }
            return res;
        }

        // Ghi de ham default cua interface: proxy co target phai dung method.invoke(target, args) de KHONG bo qua ban override nay!
        @Override
        public String gatewayVersion() { return "VeloPay-GW/2.1-core"; }
    }

    // Thiet ke sach: bo batchPayout khoi interface va lop dich, chi giu thao tac don transfer()
    interface TransferGateway {
        String transfer(String merchantId, long amountVnd) throws InsufficientBalanceException;
        default String gatewayVersion() { return "VeloPay-GW/2.1-default"; }
    }

    static final class HardenedTransferGateway implements TransferGateway {
        private long settlementBalanceVnd;

        HardenedTransferGateway(long initialBalanceVnd) {
            this.settlementBalanceVnd = initialBalanceVnd;
        }

        @Override
        public String transfer(String merchantId, long amountVnd) throws InsufficientBalanceException {
            if (amountVnd &gt; settlementBalanceVnd) {
                throw new InsufficientBalanceException("So du khong du cho " + merchantId
                        + ": can " + amountVnd + ", con " + settlementBalanceVnd);
            }
            settlementBalanceVnd -= amountVnd;
            return "PAID:" + merchantId + ":" + amountVnd;
        }

        @Override
        public String gatewayVersion() { return "VeloPay-GW/2.1-core"; }
    }

    // Sua bay tu goi: tach dieu phoi lo ra lop ngoai goi qua interface proxy TransferGateway (khong con cua hau batchPayout)
    static final class BatchPayoutCoordinator {
        private final TransferGateway gatewayProxy;

        BatchPayoutCoordinator(TransferGateway gatewayProxy) {
            this.gatewayProxy = gatewayProxy;
        }

        List&lt;String&gt; runBatch(List&lt;String&gt; merchantIds, long amountVnd) throws InsufficientBalanceException {
            List&lt;String&gt; res = new ArrayList&lt;&gt;();
            for (String m : merchantIds) {
                res.add(gatewayProxy.transfer(m, amountVnd)); // moi lenh deu di qua proxy!
            }
            return res;
        }
    }

    static final Set&lt;String&gt; PUBLIC_METHODS = Set.of("gatewayVersion", "toString", "hashCode", "equals");

    static final ThreadLocal&lt;String&gt; CURRENT_ROLE = new ThreadLocal&lt;&gt;();

    public static void main(String[] args) throws Exception {
        System.out.println("=== PHAN A: DECORATOR CHONG TANG, ADAPTER &amp; BAY LIVE VIEW ===");
        String payload = "MERCHANT:Phở Bò VeloPay — Quận 1|AMOUNT:450000&#92;n"
                + "MERCHANT:Cà Phê Sữa Đá — Cầu Giấy|AMOUNT:185000&#92;n";
        byte[] rawUtf8 = payload.getBytes(StandardCharsets.UTF_8);

        ByteArrayOutputStream sink = new ByteArrayOutputStream();
        Crc32AuditOutputStream crcOut;
        try (Crc32AuditOutputStream audit = new Crc32AuditOutputStream(
                new BufferedOutputStream(new GZIPOutputStream(sink)))) {
            crcOut = audit;
            audit.write(rawUtf8);
        }
        byte[] compressed = sink.toByteArray();

        // Adapter: InputStream (byte) -&gt; Reader (char UTF-8)
        StringBuilder decoded = new StringBuilder();
        try (Reader reader = new InputStreamReader(
                new GZIPInputStream(new ByteArrayInputStream(compressed)), StandardCharsets.UTF_8)) {
            char[] buf = new char[32];
            int n;
            while ((n = reader.read(buf)) != -1) decoded.append(buf, 0, n);
        }
        System.out.println("[DECORATOR+ADAPTER] chars=" + payload.length()
                + ", utf8Bytes=" + rawUtf8.length
                + ", gzipBytes=" + compressed.length
                + ", auditBytes=" + crcOut.bytesWritten()
                + ", crc32=" + Long.toHexString(crcOut.crcValue())
                + ", exactMatch=" + payload.equals(decoded.toString()));

        // Bay unmodifiableList (live view) vs List.copyOf (snapshot)
        List&lt;String&gt; backing = new ArrayList&lt;&gt;(List.of("TX-101", "TX-102"));
        List&lt;String&gt; liveView = Collections.unmodifiableList(backing);
        List&lt;String&gt; snapshot = List.copyOf(backing);
        backing.add("TX-999-TAMPERED");
        System.out.println("[LIVE-VIEW-TRAP] unmodifiableList=" + liveView + " (size=" + liveView.size()
                + ") vs List.copyOf=" + snapshot + " (size=" + snapshot.size() + ")");

        // Bay Adapter Arrays.asList
        String[] rails = {"NAPAS", "VISA"};
        List&lt;String&gt; adapted = Arrays.asList(rails);
        adapted.set(0, "NAPAS_247");
        String addResult;
        try {
            adapted.add("MASTERCARD");
            addResult = "OK";
        } catch (UnsupportedOperationException e) {
            addResult = "UnsupportedOperationException";
        }
        System.out.println("[ARRAYS-AS-LIST] class=" + adapted.getClass().getName()
                + ", backingArray[0]=" + rails[0] + ", add()=" + addResult);

        System.out.println("&#92;n=== PHAN B: DYNAMIC PROXY — CAC BAY &amp; BAN SUA CHUAN ===");
        CorePayoutGateway target = new CorePayoutGateway(500_000L);

        // 1) Proxy LOI: quen boc InvocationTargetException + chi chan moi "transfer" (de lot batchPayout &amp; tu goi)
        PayoutGateway buggyProxy = (PayoutGateway) Proxy.newProxyInstance(
                PayoutGateway.class.getClassLoader(),
                new Class&lt;?&gt;[]{PayoutGateway.class},
                (proxy, method, a) -&gt; {
                    if (method.getName().equals("transfer") &amp;&amp; !"ADMIN".equals(CURRENT_ROLE.get())) {
                        throw new SecurityException("Role " + CURRENT_ROLE.get() + " khong duoc goi transfer()");
                    }
                    return method.invoke(target, a); // LOI: nem InvocationTargetException khong duoc boc!
                });

        CURRENT_ROLE.set("ADMIN");
        try {
            buggyProxy.transfer("M-01", 900_000L);
        } catch (InsufficientBalanceException e) {
            System.out.println("[BUGGY-PROXY-EXC] caught domain exception: " + e.getMessage());
        } catch (UndeclaredThrowableException e) {
            System.out.println("[BUGGY-PROXY-EXC] BI BIEN THANH " + e.getClass().getSimpleName()
                    + " -&gt; cause=" + e.getCause().getClass().getSimpleName()
                    + " -&gt; root=" + e.getCause().getCause().getClass().getSimpleName());
        }

        // Bay tu goi (self-invocation): role INTERN goi batchPayout() vuot rao RBAC!
        CURRENT_ROLE.set("INTERN");
        List&lt;String&gt; leaked = buggyProxy.batchPayout(List.of("M-HACK"), 100_000L);
        System.out.println("[BUGGY-SELF-INVOCATION] role=INTERN vuot RBAC thanh cong: " + leaked);

        // 2) Proxy CHUAN tren hop dong cu (default-deny: mac dinh tu choi moi ham ngoai allowlist)
        // LUU Y: Proxy CO target -&gt; dung method.invoke(target, a) de ton trong ban @Override gatewayVersion()!
        List&lt;String&gt; auditLog = new ArrayList&lt;&gt;();
        PayoutGateway defaultDenyProxy = (PayoutGateway) Proxy.newProxyInstance(
                PayoutGateway.class.getClassLoader(),
                new Class&lt;?&gt;[]{PayoutGateway.class},
                (proxy, method, a) -&gt; {
                    if (!PUBLIC_METHODS.contains(method.getName()) &amp;&amp; !"ADMIN".equals(CURRENT_ROLE.get())) {
                        auditLog.add("DENY:" + CURRENT_ROLE.get() + ":" + method.getName());
                        throw new SecurityException("Role " + CURRENT_ROLE.get()
                                + " bi chan o Proxy (default-deny: " + method.getName() + ")!");
                    }
                    try {
                        Object result = method.invoke(target, a);
                        auditLog.add("OK:" + CURRENT_ROLE.get() + ":" + method.getName());
                        return result;
                    } catch (InvocationTargetException e) {
                        auditLog.add("ERR:" + CURRENT_ROLE.get() + ":" + e.getTargetException().getClass().getSimpleName());
                        throw e.getTargetException(); // boc nguyen ven domain exception!
                    }
                });

        // Proxy KHONG co target (stub interface): luc nay moi can InvocationHandler.invokeDefault (JDK 16+)
        PayoutGateway targetlessStub = (PayoutGateway) Proxy.newProxyInstance(
                PayoutGateway.class.getClassLoader(),
                new Class&lt;?&gt;[]{PayoutGateway.class},
                (proxy, method, a) -&gt; {
                    if (method.isDefault()) {
                        return InvocationHandler.invokeDefault(proxy, method, a);
                    }
                    throw new UnsupportedOperationException("Stub khong co target cho " + method.getName());
                });

        System.out.println("[FIXED-PROXY-DEFAULT] targetBacked=" + defaultDenyProxy.gatewayVersion()
                + " (giu @Override), targetlessStub=" + targetlessStub.gatewayVersion()
                + " (invokeDefault JDK 16+)");

        CURRENT_ROLE.set("ADMIN");
        try {
            defaultDenyProxy.transfer("M-02", 900_000L);
        } catch (InsufficientBalanceException e) {
            System.out.println("[FIXED-PROXY-EXC] bat dung domain exception: " + e.getClass().getSimpleName()
                    + " (" + e.getMessage() + ")");
        }

        // Thu INTERN goi THANG defaultDenyProxy.batchPayout() -&gt; bi chan ngay o Proxy!
        CURRENT_ROLE.set("INTERN");
        try {
            defaultDenyProxy.batchPayout(List.of("M-HACK-DIRECT"), 100_000L);
        } catch (SecurityException e) {
            System.out.println("[FIXED-PROXY-DIRECT-DENY] " + e.getMessage());
        }

        // 3) Thiet ke sach: bo han batchPayout khoi TransferGateway + boc default-deny + dieu phoi qua BatchPayoutCoordinator
        HardenedTransferGateway cleanTarget = new HardenedTransferGateway(400_000L);
        TransferGateway transferProxy = (TransferGateway) Proxy.newProxyInstance(
                TransferGateway.class.getClassLoader(),
                new Class&lt;?&gt;[]{TransferGateway.class},
                (proxy, method, a) -&gt; {
                    if (!PUBLIC_METHODS.contains(method.getName()) &amp;&amp; !"ADMIN".equals(CURRENT_ROLE.get())) {
                        auditLog.add("DENY:" + CURRENT_ROLE.get() + ":" + method.getName());
                        throw new SecurityException("Role " + CURRENT_ROLE.get()
                                + " bi chan o Proxy (default-deny: " + method.getName() + ")!");
                    }
                    try {
                        Object result = method.invoke(cleanTarget, a);
                        auditLog.add("OK:" + CURRENT_ROLE.get() + ":" + method.getName());
                        return result;
                    } catch (InvocationTargetException e) {
                        auditLog.add("ERR:" + CURRENT_ROLE.get() + ":" + e.getTargetException().getClass().getSimpleName());
                        throw e.getTargetException();
                    }
                });
        BatchPayoutCoordinator coordinator = new BatchPayoutCoordinator(transferProxy);
        CURRENT_ROLE.set("INTERN");
        try {
            coordinator.runBatch(List.of("M-HACK-2"), 100_000L);
        } catch (SecurityException e) {
            System.out.println("[FIXED-COORDINATOR] chan thanh cong: " + e.getMessage());
        } finally {
            CURRENT_ROLE.remove();
        }
        System.out.println("[FIXED-AUDIT-LOG] " + auditLog);
    }
}</code></pre>
<p><strong>Phiếu 3 — Tệp mã nguồn đầy đủ:</strong> <code>chay/jvc-11-3-lab/03-phieu3-iterator-strategy-template-flow-command.java</code></p>
<pre><code class="language-java">import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.locks.AbstractQueuedSynchronizer;

class Phieu3IteratorStrategyTemplateFlowCommand {

    // ===== PHAN A: STRATEGY (Comparator ghep nhieu tieu chi) =====
    record PayoutItem(String txId, int riskScore, long amountVnd, String merchantCode) {}

    // ===== PHAN B: TEMPLATE METHOD (AbstractList &amp; AbstractQueuedSynchronizer) =====
    static final class ZeroCopyBatchSlice extends AbstractList&lt;String&gt; {
        private final String[] backing;
        private final int offset;
        private final int length;

        ZeroCopyBatchSlice(String[] backing, int offset, int length) {
            this.backing = backing;
            this.offset = offset;
            this.length = length;
        }

        @Override
        public String get(int index) {
            Objects.checkIndex(index, length);
            return backing[offset + index];
        }

        @Override
        public int size() { return length; }
    }

    static final class SettlementPermitGate {
        private static final class Sync extends AbstractQueuedSynchronizer {
            Sync(int permits) { setState(permits); }

            @Override
            protected int tryAcquireShared(int acquires) {
                for (;;) {
                    int available = getState();
                    int remaining = available - acquires;
                    if (remaining &lt; 0 || compareAndSetState(available, remaining)) {
                        return remaining;
                    }
                }
            }

            @Override
            protected boolean tryReleaseShared(int releases) {
                for (;;) {
                    int current = getState();
                    int next = current + releases;
                    if (compareAndSetState(current, next)) return true;
                }
            }
        }

        private final Sync sync;
        SettlementPermitGate(int permits) { this.sync = new Sync(permits); }
        void acquire() throws InterruptedException { sync.acquireSharedInterruptibly(1); }
        void release() { sync.releaseShared(1); }
    }

    // ===== PHAN C: OBSERVER HIEN DAI (Flow API) &amp; COMMAND =====
    record WebhookEvent(int seq, String merchantId) {}

    static final class SlowWebhookSubscriber implements Flow.Subscriber&lt;WebhookEvent&gt; {
        private final long workMs;
        private final CountDownLatch doneLatch = new CountDownLatch(1);
        private final AtomicInteger received = new AtomicInteger();
        private Flow.Subscription subscription;

        SlowWebhookSubscriber(long workMs) { this.workMs = workMs; }

        @Override
        public void onSubscribe(Flow.Subscription subscription) {
            this.subscription = subscription;
            subscription.request(1); // pull backpressure: moi lan chi xin 1 su kien
        }

        @Override
        public void onNext(WebhookEvent item) {
            try { Thread.sleep(workMs); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            received.incrementAndGet();
            subscription.request(1);
        }

        @Override
        public void onError(Throwable throwable) { doneLatch.countDown(); }

        @Override
        public void onComplete() { doneLatch.countDown(); }

        int awaitDelivered() throws InterruptedException {
            doneLatch.await(5, TimeUnit.SECONDS);
            return received.get();
        }
    }

    sealed interface LedgerCmd permits CreditCmd, FeeCmd {
        String label();
        void execute(Map&lt;String, Long&gt; balances);
        void undo(Map&lt;String, Long&gt; balances);
    }

    record CreditCmd(String merchant, long amount) implements LedgerCmd {
        public String label() { return "CREDIT(" + merchant + ", +" + amount + ")"; }
        public void execute(Map&lt;String, Long&gt; balances) { balances.merge(merchant, amount, Long::sum); }
        public void undo(Map&lt;String, Long&gt; balances) { balances.merge(merchant, -amount, Long::sum); }
    }

    record FeeCmd(String merchant, long fee) implements LedgerCmd {
        public String label() { return "FEE(" + merchant + ", -" + fee + ")"; }
        public void execute(Map&lt;String, Long&gt; balances) { balances.merge(merchant, -fee, Long::sum); }
        public void undo(Map&lt;String, Long&gt; balances) { balances.merge(merchant, fee, Long::sum); }
    }

    static final class LedgerCommandInvoker {
        private final Map&lt;String, Long&gt; balances = new LinkedHashMap&lt;&gt;();
        private final Deque&lt;LedgerCmd&gt; history = new ArrayDeque&lt;&gt;();

        void run(LedgerCmd cmd) {
            cmd.execute(balances);
            history.push(cmd);
        }

        String undoLast() {
            LedgerCmd last = history.pop();
            last.undo(balances);
            return last.label();
        }

        long balanceOf(String merchant) { return balances.getOrDefault(merchant, 0L); }
    }

    public static void main(String[] args) throws Exception {
        System.out.println("=== PHAN A: ITERATOR (BAY PHAN TU AP CHOT) &amp; STRATEGY ===");
        // 1) Xoa phan tu ap chot "TX-2" trong for-each: KHONG nem CME, bo sot "TX-3"!
        List&lt;String&gt; listPenultimate = new ArrayList&lt;&gt;(List.of("TX-1", "TX-2", "TX-3"));
        List&lt;String&gt; visitedPenultimate = new ArrayList&lt;&gt;();
        boolean cmePenultimate = false;
        try {
            for (String tx : listPenultimate) {
                visitedPenultimate.add(tx);
                if ("TX-2".equals(tx)) listPenultimate.remove(tx); // cursor=2 == size=2 -&gt; hasNext() false!
            }
        } catch (ConcurrentModificationException e) {
            cmePenultimate = true;
        }

        // 2) Xoa phan tu dau "TX-1" trong for-each: NEM CME ngay vong tiep theo!
        List&lt;String&gt; listFirst = new ArrayList&lt;&gt;(List.of("TX-1", "TX-2", "TX-3"));
        boolean cmeFirst = false;
        try {
            for (String tx : listFirst) {
                if ("TX-1".equals(tx)) listFirst.remove(tx);
            }
        } catch (ConcurrentModificationException e) {
            cmeFirst = true;
        }

        // 3) Sua chuan bang Iterator.remove()
        List&lt;String&gt; listFixed = new ArrayList&lt;&gt;(List.of("TX-1", "TX-2", "TX-3"));
        List&lt;String&gt; visitedFixed = new ArrayList&lt;&gt;();
        for (Iterator&lt;String&gt; it = listFixed.iterator(); it.hasNext(); ) {
            String tx = it.next();
            visitedFixed.add(tx);
            if ("TX-2".equals(tx)) it.remove();
        }
        System.out.println("[ITER-PENULTIMATE] cme=" + cmePenultimate + ", visited=" + visitedPenultimate
                + ", remaining=" + listPenultimate + " (BO SOT TX-3!)");
        System.out.println("[ITER-FIRST]       cme=" + cmeFirst);
        System.out.println("[ITER-FIXED]       visited=" + visitedFixed + ", remaining=" + listFixed);

        // Strategy: Comparator ghep nhieu tang + doi nong RejectedExecutionHandler
        List&lt;PayoutItem&gt; items = new ArrayList&lt;&gt;(List.of(
                new PayoutItem("P1", 2, 500_000L, "M-B"),
                new PayoutItem("P2", 5, 100_000L, null),
                new PayoutItem("P3", 5, 300_000L, "M-A"),
                new PayoutItem("P4", 5, 300_000L, null)
        ));
        Comparator&lt;PayoutItem&gt; riskThenAmountThenMerchant = Comparator
                .comparingInt(PayoutItem::riskScore).reversed()
                .thenComparing(Comparator.comparingLong(PayoutItem::amountVnd).reversed())
                .thenComparing(PayoutItem::merchantCode, Comparator.nullsLast(Comparator.naturalOrder()));
        items.sort(riskThenAmountThenMerchant);
        System.out.println("[STRATEGY-SORT]    order=" + items.stream().map(PayoutItem::txId).toList());

        ThreadPoolExecutor pool = new ThreadPoolExecutor(1, 1, 0L, TimeUnit.MILLISECONDS, new ArrayBlockingQueue&lt;&gt;(1));
        CountDownLatch blockFirst = new CountDownLatch(1);
        CountDownLatch firstStarted = new CountDownLatch(1);
        pool.execute(() -&gt; {
            firstStarted.countDown();
            try { blockFirst.await(); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        });
        firstStarted.await();
        pool.execute(() -&gt; {}); // lap day hang doi 1 cho
        String abortRes;
        try {
            pool.execute(() -&gt; {});
            abortRes = "ACCEPTED";
        } catch (RejectedExecutionException e) {
            abortRes = "RejectedExecutionException";
        }
        pool.setRejectedExecutionHandler(new ThreadPoolExecutor.CallerRunsPolicy());
        String[] callerThread = new String[1];
        pool.execute(() -&gt; callerThread[0] = Thread.currentThread().getName());
        blockFirst.countDown();
        pool.shutdown();
        pool.awaitTermination(3, TimeUnit.SECONDS);
        System.out.println("[STRATEGY-POOL]    AbortPolicy=" + abortRes + ", CallerRunsPolicyRanOn=" + callerThread[0]);

        System.out.println("&#92;n=== PHAN B: TEMPLATE METHOD (AbstractList &amp; AQS) ===");
        String[] rawIds = {"BATCH-0", "BATCH-1", "BATCH-2", "BATCH-3", "BATCH-4"};
        ZeroCopyBatchSlice slice = new ZeroCopyBatchSlice(rawIds, 1, 3);
        String addErr;
        try {
            slice.add("BATCH-X");
            addErr = "OK";
        } catch (UnsupportedOperationException e) {
            addErr = "UnsupportedOperationException";
        }
        System.out.println("[TEMPLATE-LIST]    slice=" + slice + ", indexOf(BATCH-3)=" + slice.indexOf("BATCH-3")
                + ", add()=" + addErr);

        SettlementPermitGate gate = new SettlementPermitGate(2);
        AtomicInteger active = new AtomicInteger();
        AtomicInteger peakActive = new AtomicInteger();
        AtomicInteger completed = new AtomicInteger();
        CountDownLatch gateDone = new CountDownLatch(6);
        for (int i = 0; i &lt; 6; i++) {
            new Thread(() -&gt; {
                try {
                    gate.acquire(); // goi TRUOC try/finally release() de bi interrupt luc cho khong nha permit chua lay!
                    try {
                        int cur = active.incrementAndGet();
                        peakActive.accumulateAndGet(cur, Math::max);
                        Thread.sleep(25);
                        active.decrementAndGet();
                        completed.incrementAndGet();
                    } finally {
                        gate.release();
                    }
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                } finally {
                    gateDone.countDown();
                }
            }, "settle-" + i).start();
        }
        gateDone.await();
        System.out.println("[TEMPLATE-AQS]     permits=2, threads=6, peakActive=" + peakActive.get()
                + ", completed=" + completed.get() + "/6");

        System.out.println("&#92;n=== PHAN C: FLOW API BACKPRESSURE &amp; COMMAND/FUTURETASK ===");
        ExecutorService flowExec = Executors.newSingleThreadExecutor(r -&gt; new Thread(r, "flow-delivery"));
        try {
            // Mode 1: submit() phanh nguon phat -&gt; 0 drop
            int sub1Delivered;
            try (SubmissionPublisher&lt;WebhookEvent&gt; pub1 = new SubmissionPublisher&lt;&gt;(flowExec, 4)) {
                SlowWebhookSubscriber sub1 = new SlowWebhookSubscriber(15);
                pub1.subscribe(sub1);
                for (int i = 1; i &lt;= 10; i++) pub1.submit(new WebhookEvent(i, "M-01"));
                pub1.close();
                sub1Delivered = sub1.awaitDelivered();
            }

            // Mode 2: offer() khong chan nguon phat -&gt; bo su kien tran bo dem
            int sub2Delivered;
            int sub2Dropped = 0;
            try (SubmissionPublisher&lt;WebhookEvent&gt; pub2 = new SubmissionPublisher&lt;&gt;(flowExec, 4)) {
                SlowWebhookSubscriber sub2 = new SlowWebhookSubscriber(20);
                pub2.subscribe(sub2);
                for (int i = 1; i &lt;= 10; i++) {
                    int lag = pub2.offer(new WebhookEvent(i, "M-01"), null);
                    if (lag &lt; 0) sub2Dropped++;
                }
                pub2.close();
                sub2Delivered = sub2.awaitDelivered();
            }
            System.out.println("[FLOW-SUBMIT]      sent=10, delivered=" + sub1Delivered + ", dropped=" + (10 - sub1Delivered));
            System.out.println("[FLOW-OFFER]       sent=10, delivered=" + sub2Delivered + ", dropped=" + sub2Dropped
                    + ", sumCheck=" + (sub2Delivered + sub2Dropped));
        } finally {
            flowExec.shutdown();
            flowExec.awaitTermination(3, TimeUnit.SECONDS);
        }

        // Command + RunnableAdapter + FutureTask + undoLast()
        LedgerCommandInvoker invoker = new LedgerCommandInvoker();
        invoker.run(new CreditCmd("M-PHO", 500_000L));
        invoker.run(new FeeCmd("M-PHO", 7_500L));
        long afterFee = invoker.balanceOf("M-PHO");
        String undone = invoker.undoLast();
        long afterUndo = invoker.balanceOf("M-PHO");

        Callable&lt;String&gt; adaptedCmd = Executors.callable(() -&gt; invoker.run(new FeeCmd("M-PHO", 5_000L)), "FEE_APPLIED");
        FutureTask&lt;String&gt; ft = new FutureTask&lt;&gt;(adaptedCmd);
        ft.run();
        System.out.println("[COMMAND-INVOKER]  afterFee=" + afterFee + ", undone=" + undone
                + ", afterUndo=" + afterUndo + ", futureTaskResult=" + ft.get()
                + ", finalBalance=" + invoker.balanceOf("M-PHO")
                + ", adapterClass=" + adaptedCmd.getClass().getSimpleName());
    }
}</code></pre>
<p><strong>Mốc dự án 11 — Tệp mã nguồn đầy đủ:</strong> <code>chay/jvc-11-3-lab/04-ctcache-moc11.java</code></p>
<pre><code class="language-java">import java.lang.reflect.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;
import java.util.concurrent.atomic.LongAdder;
import java.util.function.LongSupplier;
import java.util.function.Supplier;

class CtCacheMoc11 {

    // ===== 1. BUILDER BAT BIEN + FLYWEIGHT + ENUM SINGLETON (BAI 11.1) =====
    enum EvictionPolicy { LRU, LFU }

    static final class CacheOptions {
        final int maxEntries;
        final int maxValueBytes;
        final EvictionPolicy evictionPolicy;
        final Set&lt;String&gt; allowedWriteRoles;

        private CacheOptions(Builder b) {
            this.maxEntries = b.maxEntries;
            this.maxValueBytes = b.maxValueBytes;
            this.evictionPolicy = b.evictionPolicy;
            this.allowedWriteRoles = Set.copyOf(b.allowedWriteRoles);
        }

        static Builder builder() { return new Builder(); }

        static final class Builder {
            private int maxEntries = 100;
            private int maxValueBytes = 1024;
            private EvictionPolicy evictionPolicy = EvictionPolicy.LRU;
            private Set&lt;String&gt; allowedWriteRoles = Set.of("ADMIN", "SVC");

            Builder maxEntries(int n) { this.maxEntries = n; return this; }
            Builder maxValueBytes(int b) { this.maxValueBytes = b; return this; }
            Builder evictionPolicy(EvictionPolicy p) { this.evictionPolicy = Objects.requireNonNull(p); return this; }
            Builder allowedWriteRoles(Set&lt;String&gt; roles) { this.allowedWriteRoles = Objects.requireNonNull(roles); return this; }

            CacheOptions build() {
                if (maxEntries &lt;= 0) throw new IllegalArgumentException("maxEntries &gt; 0");
                if (maxValueBytes &lt;= 0) throw new IllegalArgumentException("maxValueBytes &gt; 0");
                if (allowedWriteRoles.isEmpty()) throw new IllegalArgumentException("allowedWriteRoles rong");
                return new CacheOptions(this);
            }
        }
    }

    // Flyweight cho metadata namespace + muc TTL (tuyet doi khong synchronized tren Flyweight!)
    static final class NamespaceMeta {
        private static final ConcurrentHashMap&lt;String, NamespaceMeta&gt; POOL = new ConcurrentHashMap&lt;&gt;();
        final String namespace;
        final String tier;

        private NamespaceMeta(String namespace, String tier) {
            this.namespace = namespace;
            this.tier = tier;
        }

        static NamespaceMeta of(String namespace, String tier) {
            return POOL.computeIfAbsent(namespace + ":" + tier, k -&gt; new NamespaceMeta(namespace, tier));
        }

        static int poolSize() { return POOL.size(); }
    }

    // Enum Singleton dong ho he thong (chong Reflection + Deserialization)
    enum SystemClockSingleton implements LongSupplier {
        INSTANCE;
        private final AtomicLong tick = new AtomicLong(1_000_000L);
        @Override public long getAsLong() { return tick.incrementAndGet(); }
    }

    // ===== 2. CONTRACT + DOMAIN EXCEPTION + STRATEGY + DECORATOR + ADAPTER + PROXY (BAI 11.2) =====
    static final class CachePayloadLimitException extends Exception {
        CachePayloadLimitException(String msg) { super(msg); }
    }

    interface CacheEngine {
        String get(String key);
        String set(String key, String value, NamespaceMeta meta) throws CachePayloadLimitException;
        String del(String key);
        List&lt;String&gt; keysSnapshot();
        default String describe() { return "CTCache-Moc11"; }
    }

    static final class EntryRecord {
        final String key;
        String value;
        final NamespaceMeta meta;
        long lastAccessTick;
        long hitCount;

        EntryRecord(String key, String value, NamespaceMeta meta, long tick) {
            this.key = key;
            this.value = value;
            this.meta = meta;
            this.lastAccessTick = tick;
            this.hitCount = 1;
        }
    }

    // Strategy chon nan nhan day ra (LRU vs LFU) bang Comparator
    static Comparator&lt;EntryRecord&gt; evictionComparator(EvictionPolicy policy) {
        return switch (policy) {
            case LRU -&gt; Comparator.comparingLong((EntryRecord e) -&gt; e.lastAccessTick)
                    .thenComparing(e -&gt; e.key);
            case LFU -&gt; Comparator.comparingLong((EntryRecord e) -&gt; e.hitCount)
                    .thenComparingLong(e -&gt; e.lastAccessTick)
                    .thenComparing(e -&gt; e.key);
        };
    }

    // Ban rut gon don-tep de minh hoa mau thiet ke (1 khoa synchronized, LinkedHashMap, quet O(n) tim nan nhan).
    // Khi rap vao repo CTCache that, giu nguyen engine chia manh khoa ReentrantLock + LRU O(1) + TTL cua Moc 10 sau interface CacheEngine!
    static final class CoreCacheEngine implements CacheEngine {
        private final int maxEntries;
        private final EvictionPolicy policy;
        private final Comparator&lt;EntryRecord&gt; victimStrategy;
        private final LongSupplier clock;
        private final Map&lt;String, EntryRecord&gt; store = new LinkedHashMap&lt;&gt;();
        private final List&lt;String&gt; evictedKeys = new ArrayList&lt;&gt;();

        CoreCacheEngine(CacheOptions opts, LongSupplier clock) {
            this.maxEntries = opts.maxEntries;
            this.policy = opts.evictionPolicy;
            this.victimStrategy = evictionComparator(opts.evictionPolicy);
            this.clock = clock;
        }

        @Override
        public synchronized String get(String key) {
            EntryRecord rec = store.get(key);
            if (rec == null) return null;
            rec.lastAccessTick = clock.getAsLong();
            rec.hitCount++;
            return rec.value;
        }

        @Override
        public synchronized String set(String key, String value, NamespaceMeta meta) {
            EntryRecord existing = store.get(key);
            if (existing != null) {
                String prev = existing.value;
                existing.value = value;
                existing.lastAccessTick = clock.getAsLong();
                existing.hitCount++;
                return prev;
            }
            if (store.size() &gt;= maxEntries) {
                EntryRecord victim = store.values().stream().min(victimStrategy).orElseThrow();
                store.remove(victim.key);
                evictedKeys.add(victim.key);
            }
            store.put(key, new EntryRecord(key, value, meta, clock.getAsLong()));
            return null;
        }

        @Override
        public synchronized String del(String key) {
            EntryRecord removed = store.remove(key);
            return removed == null ? null : removed.value;
        }

        @Override
        public synchronized List&lt;String&gt; keysSnapshot() {
            return List.copyOf(store.keySet()); // snapshot bat bien, khong dung live view!
        }

        @Override
        public String describe() {
            return "CTCache-Moc11(" + policy + ")";
        }

        synchronized List&lt;String&gt; evictedKeysSnapshot() {
            return List.copyOf(evictedKeys);
        }
    }

    // Decorator 1: do hit/miss bang LongAdder (khong false sharing)
    static final class MetricsCacheDecorator implements CacheEngine {
        private final CacheEngine delegate;
        final LongAdder hits = new LongAdder();
        final LongAdder misses = new LongAdder();
        final LongAdder writes = new LongAdder();

        MetricsCacheDecorator(CacheEngine delegate) { this.delegate = delegate; }

        @Override
        public String get(String key) {
            String v = delegate.get(key);
            if (v != null) hits.increment(); else misses.increment();
            return v;
        }

        @Override
        public String set(String key, String value, NamespaceMeta meta) throws CachePayloadLimitException {
            writes.increment();
            return delegate.set(key, value, meta);
        }

        @Override public String del(String key) { return delegate.del(key); }
        @Override public List&lt;String&gt; keysSnapshot() { return delegate.keysSnapshot(); }
        @Override public String describe() { return delegate.describe(); }
    }

    // Decorator 2: kiem soat kich thuoc payload UTF-8
    static final class PayloadGuardDecorator implements CacheEngine {
        private final CacheEngine delegate;
        private final int maxBytes;

        PayloadGuardDecorator(CacheEngine delegate, int maxBytes) {
            this.delegate = delegate;
            this.maxBytes = maxBytes;
        }

        @Override public String get(String key) { return delegate.get(key); }

        @Override
        public String set(String key, String value, NamespaceMeta meta) throws CachePayloadLimitException {
            int len = value.getBytes(StandardCharsets.UTF_8).length;
            if (len &gt; maxBytes) {
                throw new CachePayloadLimitException("Payload vuot gioi han " + maxBytes + " byte: " + len + " byte");
            }
            return delegate.set(key, value, meta);
        }

        @Override public String del(String key) { return delegate.del(key); }
        @Override public List&lt;String&gt; keysSnapshot() { return delegate.keysSnapshot(); }
        @Override public String describe() { return delegate.describe(); }
    }

    // Adapter: chuyen doi Map&lt;String, String&gt; cu thanh CacheEngine
    static final class LegacyMapAdapter implements CacheEngine {
        private final Map&lt;String, String&gt; legacy;
        LegacyMapAdapter(Map&lt;String, String&gt; legacy) { this.legacy = legacy; }
        @Override public String get(String key) { return legacy.get(key); }
        @Override public String set(String key, String value, NamespaceMeta meta) { return legacy.put(key, value); }
        @Override public String del(String key) { return legacy.remove(key); }
        @Override public List&lt;String&gt; keysSnapshot() { return List.copyOf(legacy.keySet()); }
    }

    static final Set&lt;String&gt; READ_ONLY_CACHE_METHODS = Set.of(
            "get", "keysSnapshot", "describe", "toString", "hashCode", "equals");

    // Dynamic Proxy: mac dinh tu choi (default-deny) + boc InvocationTargetException + invoke(target) giu @Override describe()
    static CacheEngine wrapWithSecurityProxy(CacheEngine target, Set&lt;String&gt; writeRoles, Supplier&lt;String&gt; roleSupplier) {
        return (CacheEngine) Proxy.newProxyInstance(
                CacheEngine.class.getClassLoader(),
                new Class&lt;?&gt;[]{CacheEngine.class},
                (proxy, method, args) -&gt; {
                    String name = method.getName();
                    if (!READ_ONLY_CACHE_METHODS.contains(name) &amp;&amp; !writeRoles.contains(roleSupplier.get())) {
                        throw new SecurityException("Role " + roleSupplier.get() + " khong co quyen " + name);
                    }
                    try {
                        // Proxy co target -&gt; dung method.invoke(target, args) de giu nguyen @Override describe()!
                        return method.invoke(target, args);
                    } catch (InvocationTargetException e) {
                        throw e.getTargetException();
                    }
                });
    }

    // ===== 3. TEMPLATE METHOD + COMMAND + FLOW OBSERVER =====
    record CacheAuditEvent(String op, String key, String detail) {}
    record ApplyOutcome(String previousValue, String detail) {}

    static abstract class AbstractCacheCommand {
        final String key;
        protected String previousValue;

        AbstractCacheCommand(String key) { this.key = key; }

        // Template Method (final): lay gia tri cu nguyen tu tu engine.set/del (KHONG goi get() truoc de tranh tang hits/LFU)
        final void execute(CacheEngine engine, SubmissionPublisher&lt;CacheAuditEvent&gt; auditPub, AtomicInteger dropped)
                throws CachePayloadLimitException {
            validate();
            ApplyOutcome outcome = applyCore(engine);
            previousValue = outcome.previousValue();
            int lag = auditPub.offer(new CacheAuditEvent(opName(), key, outcome.detail()), null);
            if (lag &lt; 0) dropped.incrementAndGet();
        }

        // Gioi han demo don luong: neu luong khac ghi xen giua execute() va undo() se bi de;
        // fallbackMeta chi dung khi khoa da bi xoa/evict giua execute() va undo() (set() tao muc moi); khoa con thi set() chi doi value, meta goc giu nguyen; khong khoi phuc khoa bi evict luc set().
        final void undo(CacheEngine engine, NamespaceMeta fallbackMeta) throws CachePayloadLimitException {
            if (previousValue == null) {
                engine.del(key);
            } else {
                engine.set(key, previousValue, fallbackMeta);
            }
        }

        protected void validate() {
            if (key == null || key.isBlank()) throw new IllegalArgumentException("key rong");
        }

        protected abstract String opName();
        protected abstract ApplyOutcome applyCore(CacheEngine engine) throws CachePayloadLimitException;
    }

    static final class SetCommand extends AbstractCacheCommand {
        private final String value;
        private final NamespaceMeta meta;

        SetCommand(String key, String value, NamespaceMeta meta) {
            super(key);
            this.value = value;
            this.meta = meta;
        }

        @Override protected String opName() { return "SET"; }
        @Override protected ApplyOutcome applyCore(CacheEngine engine) throws CachePayloadLimitException {
            String prev = engine.set(key, value, meta);
            return new ApplyOutcome(prev, "valLen=" + value.length());
        }
    }

    static final class SlowAuditSubscriber implements Flow.Subscriber&lt;CacheAuditEvent&gt; {
        private final CountDownLatch done = new CountDownLatch(1);
        private final AtomicInteger received = new AtomicInteger();
        private Flow.Subscription sub;

        @Override public void onSubscribe(Flow.Subscription s) { this.sub = s; s.request(1); }
        @Override public void onNext(CacheAuditEvent item) {
            try { Thread.sleep(15); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            received.incrementAndGet();
            sub.request(1);
        }
        @Override public void onError(Throwable t) { done.countDown(); }
        @Override public void onComplete() { done.countDown(); }
        int awaitCount() throws InterruptedException { done.await(5, TimeUnit.SECONDS); return received.get(); }
    }

    public static void main(String[] args) throws Exception {
        CacheOptions optsLfu = CacheOptions.builder()
                .maxEntries(2)
                .maxValueBytes(32)
                .evictionPolicy(EvictionPolicy.LFU)
                .allowedWriteRoles(Set.of("ADMIN", "SVC"))
                .build();

        NamespaceMeta m1 = NamespaceMeta.of("session", "HOT");
        NamespaceMeta m2 = NamespaceMeta.of("session", "HOT");
        System.out.println("[MOC11-CREATIONAL] flyweightSame=" + (m1 == m2)
                + ", poolSize=" + NamespaceMeta.poolSize()
                + ", clockEnum=" + SystemClockSingleton.INSTANCE.name());

        CoreCacheEngine core = new CoreCacheEngine(optsLfu, SystemClockSingleton.INSTANCE);
        MetricsCacheDecorator metrics = new MetricsCacheDecorator(core);
        PayloadGuardDecorator guarded = new PayloadGuardDecorator(metrics, optsLfu.maxValueBytes);

        String[] currentRole = {"ADMIN"};
        CacheEngine proxyEngine = wrapWithSecurityProxy(guarded, optsLfu.allowedWriteRoles, () -&gt; currentRole[0]);

        // Kiem tra default method + Decorator + Strategy LFU
        proxyEngine.set("k1", "alpha", m1);
        proxyEngine.set("k2", "beta", m1);
        proxyEngine.get("k1"); // tang hitCount cua k1 len 2
        proxyEngine.get("k1"); // hitCount cua k1 len 3 -&gt; LFU se day k2 khi k3 vao!
        proxyEngine.set("k3", "gamma", m1);
        System.out.println("[MOC11-LFU+DECORATOR] describe=" + proxyEngine.describe()
                + ", keys=" + proxyEngine.keysSnapshot()
                + ", evicted=" + core.evictedKeysSnapshot()
                + ", hits=" + metrics.hits.sum()
                + ", writes=" + metrics.writes.sum());

        // Kiem tra Dynamic Proxy: boc dung CachePayloadLimitException &amp; chan role READER
        String payloadErr;
        try {
            proxyEngine.set("k4", "chuoi-nay-dai-hon-32-byte-UTF8-chac-chan-bi-chan", m1);
            payloadErr = "NONE";
        } catch (CachePayloadLimitException e) {
            payloadErr = e.getClass().getSimpleName();
        }
        currentRole[0] = "READER";
        String rbacErr;
        try {
            proxyEngine.del("k1");
            rbacErr = "NONE";
        } catch (SecurityException e) {
            rbacErr = e.getClass().getSimpleName();
        }
        currentRole[0] = "ADMIN";
        System.out.println("[MOC11-PROXY] payloadGuard=" + payloadErr + ", readerBlocked=" + rbacErr);

        // Kiem tra Adapter cho Map cu
        Map&lt;String, String&gt; legacy = new HashMap&lt;&gt;(Map.of("old:1", "v1"));
        CacheEngine adapted = new LegacyMapAdapter(legacy);
        adapted.set("old:2", "v2", m1);
        System.out.println("[MOC11-ADAPTER] legacyKeys=" + adapted.keysSnapshot().stream().sorted().toList());

        // Kiem tra Template Method + Command undo + Flow Observer offer()
        ExecutorService auditExec = Executors.newSingleThreadExecutor(r -&gt; new Thread(r, "ctcache-audit-flow"));
        AtomicInteger dropped = new AtomicInteger();
        int delivered;
        try (SubmissionPublisher&lt;CacheAuditEvent&gt; pub = new SubmissionPublisher&lt;&gt;(auditExec, 4)) {
            SlowAuditSubscriber sub = new SlowAuditSubscriber();
            pub.subscribe(sub);

            SetCommand overwriteK1 = new SetCommand("k1", "alpha-v2", m1);
            overwriteK1.execute(proxyEngine, pub, dropped);
            String afterSet = proxyEngine.get("k1");
            overwriteK1.undo(proxyEngine, m1);
            String afterUndo = proxyEngine.get("k1");

            for (int i = 0; i &lt; 8; i++) {
                new SetCommand("k1", "v" + i, m1).execute(proxyEngine, pub, dropped);
            }
            pub.close();
            delivered = sub.awaitCount();
            System.out.println("[MOC11-CMD+FLOW] afterSet=" + afterSet + ", afterUndo=" + afterUndo
                    + ", auditSent=9, delivered=" + delivered + ", dropped=" + dropped.get()
                    + ", sumCheck=" + (delivered + dropped.get()));
        } finally {
            auditExec.shutdown();
            auditExec.awaitTermination(3, TimeUnit.SECONDS);
        }
        System.out.println("[MOC11-FINAL] daTatSach=" + auditExec.isTerminated());
    }
}</code></pre>
<p><strong>So sánh Node.js — Tệp mã nguồn đầy đủ:</strong> <code>chay/jvc-11-3-lab/05-node-patterns-vs-java.js</code></p>
<pre><code class="language-javascript">// So sanh nhanh: Proxy &amp; Decorator/Middleware trong Node.js vs Java 21
const roleCtx = { role: 'INTERN' };

const rawGateway = {
  transfer(merchant, amount) {
    return &#96;PAID:&#36;{merchant}:&#36;{amount}&#96;;
  },
  batchBypass(merchants, amount) {
    // Goi this.transfer() trong JS Proxy: neu goi qua proxy.batchBypass(), &#96;this&#96; LA proxy!
    // Nhung neu goi rawGateway.transfer() truc tiep ben trong -&gt; van vuot rao!
    return merchants.map((m) =&gt; this.transfer(m, amount));
  },
};

const guardedGateway = new Proxy(rawGateway, {
  get(target, prop, receiver) {
    if (prop === 'transfer') {
      return (merchant, amount) =&gt; {
        if (roleCtx.role !== 'ADMIN') {
          throw new Error(&#96;Role &#36;{roleCtx.role} bi chan o JS Proxy&#96;);
        }
        return target.transfer(merchant, amount);
      };
    }
    return Reflect.get(target, prop, receiver);
  },
});

let jsBatchErr = 'NONE';
try {
  guardedGateway.batchBypass(['M-01'], 100000);
} catch (e) {
  jsBatchErr = e.message;
}
roleCtx.role = 'ADMIN';
const jsAdminOk = guardedGateway.batchBypass(['M-01'], 100000);

// Decorator dang Express middleware pipeline (ham boc ham)
const coreFn = (req) =&gt; &#96;OK:&#36;{req.path}&#96;;
const withTiming = (next) =&gt; (req) =&gt; &#96;[timed] &#36;{next(req)}&#96;;
const withAuth = (next) =&gt; (req) =&gt; (req.role === 'ADMIN' ? next(req) : 'DENY:403');
const pipeline = withTiming(withAuth(coreFn));

console.log(&#96;[NODE-PROXY] internBlocked=&#36;{jsBatchErr}&#96;);
console.log(&#96;[NODE-PROXY] adminResult=&#36;{jsAdminOk.join(',')}&#96;);
console.log(&#96;[NODE-DECORATOR] reader=&#36;{pipeline({ path: '/payout', role: 'READER' })}, admin=&#36;{pipeline({ path: '/payout', role: 'ADMIN' })}&#96;);</code></pre>
<p><strong>Tệp chạy trọn bộ (<code>chay.sh</code>):</strong> <code>chay/jvc-11-3-lab/chay.sh</code></p>
<pre><code class="language-bash">#!/bin/sh
set -e
JAVA_BIN="/opt/homebrew/opt/openjdk@21/bin"
if [ -x "$JAVA_BIN/java" ]; then
  JAVA="$JAVA_BIN/java"
  JAVAC="$JAVA_BIN/javac"
  JAVAP="$JAVA_BIN/javap"
else
  JAVA="java"
  JAVAC="javac"
  JAVAP="javap"
fi

DIR="chay/jvc-11-3-lab"
mkdir -p "$DIR/build"

"$JAVA" "$DIR/01-phieu1-creational-flyweight-builder-singleton.java" &gt; "$DIR/01-phieu1-creational-flyweight-builder-singleton.txt" 2&gt;&amp;1
"$JAVA" -XX:AutoBoxCacheMax=500 "$DIR/01-phieu1-creational-flyweight-builder-singleton.java" &gt; "$DIR/01b-phieu1-autobox500.txt" 2&gt;&amp;1
"$JAVAC" -Xlint:synchronization -d "$DIR/build" "$DIR/01-phieu1-creational-flyweight-builder-singleton.java" &gt; "$DIR/01c-javac-jep390.txt" 2&gt;&amp;1
"$JAVAP" -p -c "$DIR/build/Phieu1CreationalFlyweightBuilderSingleton&#92;$EnumBatchSeq.class" &gt; "$DIR/01d-javap-enum-seq.txt" 2&gt;&amp;1

"$JAVA" "$DIR/02-phieu2-decorator-adapter-proxy.java" &gt; "$DIR/02-phieu2-decorator-adapter-proxy.txt" 2&gt;&amp;1
"$JAVA" "$DIR/03-phieu3-iterator-strategy-template-flow-command.java" &gt; "$DIR/03-phieu3-iterator-strategy-template-flow-command.txt" 2&gt;&amp;1
"$JAVA" "$DIR/04-ctcache-moc11.java" &gt; "$DIR/04-ctcache-moc11.txt" 2&gt;&amp;1
node "$DIR/05-node-patterns-vs-java.js" &gt; "$DIR/05-node-patterns-vs-java.txt" 2&gt;&amp;1

rm -rf "$DIR/build"
echo "ALL DONE"</code></pre>

<h3>🛠 Mốc dự án 11 — CTCache sạch mẫu thiết kế và dễ mở rộng</h3>
<p>Ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-4-lab">Mốc dự án 10</a>, bạn đã giúp CTCache hết deadlock, chạy virtual thread đạt 0 sự kiện ghim trên JFR và qua bài stress 3 chốt. Sang <strong>Mốc dự án 11</strong>, bạn sắp xếp gọn các tính năng đang lớn dần của CTCache bằng đúng các mẫu thiết kế JDK của Chương 11 — sao cho việc đổi thuật toán đẩy mục, xếp chồng bộ đo/kiểm giới hạn payload, ghép nối mã cũ dùng <code>Map</code>, siết quyền RBAC, hoàn tác lệnh ghi và phát luồng kiểm toán không bao giờ biến <code>CoreCacheEngine</code> thành một lớp khổng lồ rối rắm.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Mốc 12–14</span><span class="lz-v">Đo hiệu năng JFR/thread/heap dump → kể dự án phỏng vấn → bảo vệ dự án cuối khoá</span></div>
  <div class="lz-layer"><span class="lz-k">Mốc 11 · Hiện tại</span><span class="lz-v"><code>CacheOptions.Builder</code> bất biến, Flyweight <code>NamespaceMeta</code>, Enum <code>SystemClockSingleton</code>, Strategy <code>LRU</code>/<code>LFU</code>, Decorator Metrics + Payload, <code>LegacyMapAdapter</code>, RBAC Proxy, Template Method <code>AbstractCacheCommand</code> undo &amp; <code>Flow</code> audit không chặn</span></div>
  <div class="lz-layer"><span class="lz-k">Mốc 0–10 · Đã xong</span><span class="lz-v">CLI → bộ nhớ → bất biến → HashMap/LRU → annotation → NIO/AOF → Stream → JPMS → chia mảnh khoá → pool/TTL → sống còn, VT 0 ghim &amp; stress harness</span></div>
</div>

<h4>✅ Yêu cầu bắt buộc</h4>
<ol>
  <li>Xây <strong><code>CacheOptions.Builder</code></strong> (kiểm <code>maxEntries &gt; 0</code>, <code>maxValueBytes &gt; 0</code>, <code>allowedWriteRoles</code> không rỗng sao chép qua <code>Set.copyOf</code>), Flyweight <strong><code>NamespaceMeta.of(...)</code></strong> (<code>ConcurrentHashMap.computeIfAbsent</code>, bất biến hoàn toàn), và Enum <strong><code>SystemClockSingleton.INSTANCE</code></strong> cài <code>LongSupplier</code> (dễ thay đồng hồ giả khi viết test).</li>
  <li>Đặt tầng lưu trữ sau interface gọn <strong><code>CacheEngine</code></strong> (có hàm <code>default String describe()</code> được động cơ ghi đè) với <strong>Strategy <code>LRU</code>/<code>LFU</code></strong> bằng <code>Comparator</code> trong <code>CoreCacheEngine</code> bản mẫu, bọc ngoài bởi hai <strong>Decorator</strong> xếp chồng được (<code>MetricsCacheDecorator</code> dùng <code>LongAdder</code> + <code>PayloadGuardDecorator</code> kiểm trần byte UTF-8, cả hai chuyển tiếp <code>describe()</code>), kèm <strong><code>LegacyMapAdapter</code></strong> cho mã cũ đang dùng <code>Map&lt;String, String&gt;</code>.</li>
  <li>Bọc động cơ đã trang trí bằng <strong>Dynamic Proxy mặc định từ chối</strong> (<code>wrapWithSecurityProxy</code>) chỉ mở danh sách trắng các hàm chỉ-đọc/<code>Object</code> (mọi hàm còn lại đòi quyền <code>allowedWriteRoles</code>), chuyển tiếp qua <code>method.invoke(target, args)</code> để giữ nguyên bản ghi đè <code>CoreCacheEngine.describe()</code> (<code>CTCache-Moc11(LFU)</code>), và bóc <code>InvocationTargetException</code> để <code>CachePayloadLimitException</code> đi thẳng tới bên gọi.</li>
  <li>Cài cây <strong>Template Method + Command</strong> (<code>AbstractCacheCommand</code> có <code>final execute()</code> lấy giá trị cũ nguyên tử trực tiếp từ <code>engine.set()</code> — không gọi <code>get()</code> trước — cùng <code>undo()</code> đơn luồng minh hoạ) phát <code>CacheAuditEvent</code> sang một <code>Flow.Subscriber</code> chậm qua <code>SubmissionPublisher.offer()</code> trên executor riêng (không bao giờ chặn lệnh ghi cache, tắt gọn <code>daTatSach=true</code>).</li>
</ol>

<div class="callout warn"><p><strong>Lưu ý kỹ thuật quan trọng — động cơ rút gọn minh hoạ vs CTCache thật của Mốc 10:</strong> <code>CoreCacheEngine</code> trong <code>04-ctcache-moc11.java</code> cố tình là bản rút gọn đơn-tệp để minh hoạ rõ các mẫu thiết kế Chương 11: nó dùng một khoá <code>synchronized</code> chung, một <code>LinkedHashMap</code> duy nhất, bỏ qua TTL và quét toàn bảng <strong>O(n)</strong> (<code>store.values().stream().min(victimStrategy)</code>) để chọn nạn nhân đẩy ra. So với kiến trúc chia mảnh khoá <code>ReentrantLock</code> (0 ghim virtual thread), LRU O(1) và TTL của <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-4-lab">Mốc dự án 10</a>, bản mẫu này là một bước lùi về hiệu năng! Khi ráp Mốc 11 vào kho mã CTCache thật của bạn, <strong>hãy giữ nguyên động cơ chia mảnh khoá + TTL của Mốc 10 sau interface <code>CacheEngine</code></strong> rồi bọc các tầng Builder, Flyweight, Decorator, Adapter, Proxy, Command và Flow lên trên nó. Đồng thời nắm rõ cái giá của Strategy bằng <code>Comparator</code>: rất gọn cho bản minh hoạ, nhưng quét tìm phần tử nhỏ nhất tốn <strong>O(n) cho mỗi lần evict</strong> — cache thực chiến phải gắn mỗi chính sách với cấu trúc dữ liệu O(1)/O(log n) riêng (danh sách liên kết đôi cho LRU O(1), nhóm bucket tần suất cho LFU O(1), hoặc lấy mẫu ngẫu nhiên giới hạn kiểu Redis).</p></div>

<table>
<thead><tr><th>Mẫu thiết kế Chương 11</th><th>Vai trò trong CTCache Mốc 11</th><th>Vấn đề thực tế nó giải quyết</th></tr></thead>
<tbody>
<tr><td>Builder + <code>Set.copyOf</code></td><td><code>CacheOptions.builder()...build()</code></td><td>Bỏ hàm dựng dài nhiều tham số và chặn cấu hình sai trước khi cache khởi chạy.</td></tr>
<tr><td>Flyweight</td><td><code>NamespaceMeta.of(namespace, tier)</code></td><td>Dùng chung siêu dữ liệu namespace bất biến cho hàng triệu mục mà không cấp phát lặp.</td></tr>
<tr><td>Enum Singleton</td><td><code>SystemClockSingleton.INSTANCE</code></td><td>Một nguồn đồng hồ đơn điệu chống Reflection/Deserialization nhưng vẫn tiêm được qua <code>LongSupplier</code>.</td></tr>
<tr><td>Strategy</td><td><code>evictionComparator(LRU | LFU)</code></td><td>Đổi chính sách chọn mục đẩy ra gọn gàng, không rải <code>if/else</code> trong bản mẫu (lưu ý chi phí quét O(n) khi dữ liệu lớn).</td></tr>
<tr><td>Decorator</td><td><code>MetricsCacheDecorator</code> + <code>PayloadGuardDecorator</code></td><td>Ghép nối đo <code>LongAdder</code> và giới hạn byte UTF-8 linh hoạt, không bùng nổ lớp con.</td></tr>
<tr><td>Adapter</td><td><code>LegacyMapAdapter</code></td><td>Tích hợp mô-đun cũ dùng <code>Map&lt;String, String&gt;</code> vào <code>CacheEngine</code> không cần viết lại.</td></tr>
<tr><td>Dynamic Proxy</td><td><code>wrapWithSecurityProxy(...)</code></td><td>Siết RBAC mặc định từ chối, giữ bản override của đích qua <code>invoke(target)</code> và bóc ngoại lệ nghiệp vụ tại một chỗ.</td></tr>
<tr><td>Template Method + Command</td><td><code>AbstractCacheCommand</code> + <code>SetCommand</code></td><td>Chuẩn hoá trình tự kiểm → ghi nguyên tử (lấy giá trị cũ không cần gọi <code>get()</code> thừa) → phát sự kiện, kèm <code>undo()</code> đơn luồng minh hoạ (xem giới hạn bên dưới).</td></tr>
<tr><td>Observer (<code>Flow</code> API)</td><td><code>SubmissionPublisher.offer()</code> + <code>SlowAuditSubscriber</code></td><td>Phát luồng kiểm toán bất đồng bộ với bộ đệm hữu hạn để đầu ghi chậm không ghì luồng nóng.</td></tr>
</tbody>
</table>

<h4>⭐ Nâng cao (tuỳ chọn)</h4>
<ul>
  <li>Viết thêm lớp con <code>DelCommand</code> kế thừa <code>AbstractCacheCommand</code> và kiểm chuỗi 3 bước (<code>SET → DEL → undo DEL → undo SET</code>) xác nhận khôi phục đúng giá trị khoá.</li>
  <li>Tạo thêm lớp <code>BatchCommandExecutor</code> đứng ngoài proxy thực thi cả danh sách lệnh qua <code>proxyEngine</code>, chứng minh từng lệnh ghi trong lô đều bị chốt RBAC kiểm riêng.</li>
</ul>

<h4>🧭 Mốc này nghĩa là gì với từng đề tài</h4>
<table>
<thead><tr><th>Đề tài</th><th>Mẫu khởi tạo &amp; cấu trúc</th><th>Mẫu hành vi</th></tr></thead>
<tbody>
<tr><td>CTCache (mặc định)</td><td><code>CacheOptions.Builder</code>, Flyweight <code>NamespaceMeta</code>, Decorator <code>Metrics</code> + <code>PayloadGuard</code>, <code>LegacyMapAdapter</code>, RBAC Proxy</td><td>Strategy <code>LRU</code>/<code>LFU</code> bằng <code>Comparator</code>, Template Method <code>AbstractCacheCommand</code> + undo, luồng <code>Flow</code> audit</td></tr>
<tr><td>Hàng đợi việc bền</td><td><code>JobSpec.Builder</code>, Flyweight <code>QueueTenantMeta</code>, <code>RetryDecorator</code> + <code>CompressionDecorator</code>, Proxy phân quyền</td><td>Strategy <code>Priority</code>/<code>FIFO</code> bằng <code>Comparator</code>, Template Method <code>AbstractJobStep</code>, luồng <code>Flow</code> dead-letter</td></tr>
<tr><td>Bộ giới hạn tốc độ</td><td><code>PolicyConfig.Builder</code>, Flyweight <code>RouteRule</code>, <code>MetricsLimiterDecorator</code>, Adapter Map cũ, RBAC Proxy</td><td>Strategy <code>TokenBucket</code> / <code>SlidingWindow</code> thay nóng, subscriber <code>Flow</code> cảnh báo vượt hạn mức</td></tr>
<tr><td>Máy chủ chat</td><td><code>RoomConfig.Builder</code>, Flyweight <code>RoomTag</code>, <code>ProfanityFilterDecorator</code> + <code>AuditDecorator</code>, Proxy kiểm duyệt</td><td><code>BroadcastCommand</code> có thu hồi/undo, <code>Flow</code> phát tin với áp suất ngược theo từng client</td></tr>
<tr><td>Công cụ phân tích log</td><td><code>PipelineConfig.Builder</code>, Flyweight <code>LogLevelMeta</code>, Decorator luồng <code>Gzip</code> + đếm byte, Adapter <code>Reader</code></td><td><code>ParserStrategy</code> (JSON/Nginx/Syslog), Template Method <code>AbstractLogRule</code>, luồng <code>Flow</code> cảnh báo</td></tr>
<tr><td>Tự chọn</td><td>Builder bất biến có kiểm + 1 Flyweight + 2 Decorator xếp chồng + 1 Dynamic Proxy gia cố</td><td>1 Strategy thay nóng + 1 Template Method/Command có undo + 1 <code>Flow</code> publisher hữu hạn</td></tr>
</tbody>
</table>

<h4>▶️ Dòng chảy phân tầng mẫu thiết kế bên trong <code>CtCacheMoc11</code></h4>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Khởi tạo</span><span class="lz-t">Builder + Flyweight + Enum</span><span class="lz-d"><code>CacheOptions</code> kiểm ngưỡng; <code>NamespaceMeta.of("session","HOT")</code> tái dùng đúng 1 đối tượng; <code>SystemClockSingleton</code> cấp nhịp thời gian.</span></div>
  <div class="lz-step"><span class="lz-k">2. Xếp tầng</span><span class="lz-t">Core → Metrics → Guard → Proxy</span><span class="lz-d"><code>CoreCacheEngine</code> chạy Strategy LFU; Decorator thêm đo <code>LongAdder</code> &amp; trần 32 byte UTF-8; Proxy mặc định từ chối siết RBAC, giữ override <code>describe()</code> &amp; bóc ngoại lệ.</span></div>
  <div class="lz-step"><span class="lz-k">3. Thực thi</span><span class="lz-t">Template Method + Command</span><span class="lz-d"><code>SetCommand.execute()</code> kiểm khoá, lấy <code>previousValue</code> nguyên tử trực tiếp từ <code>engine.set()</code> (không gọi <code>get()</code> thừa), hỗ trợ <code>undo()</code> đơn luồng minh hoạ (<code>alpha-v2 → alpha</code>).</span></div>
  <div class="lz-step"><span class="lz-k">4. Quan sát</span><span class="lz-t"><code>Flow</code> <code>offer()</code> không chặn</span><span class="lz-d">9 sự kiện kiểm toán đi vào <code>SubmissionPublisher</code> 4 chỗ; subscriber chậm nhận <code>5</code> và bỏ gọn <code>4</code> mà không ghì lệnh ghi nóng.</span></div>
</div>

<p>Chạy bản làm mẫu đầy đủ Mốc dự án 11 (<code>chay/jvc-11-3-lab/04-ctcache-moc11.java</code>):</p>
<pre><code class="language-java">// Trich phan loi tu chay/jvc-11-3-lab/04-ctcache-moc11.java
// Noi day chong Decorator + Dynamic Proxy mac dinh tu choi gon gang luc khoi dong (Uu tien ket hop hon ke thua!)
CoreCacheEngine core = new CoreCacheEngine(optsLfu, SystemClockSingleton.INSTANCE);
MetricsCacheDecorator metrics = new MetricsCacheDecorator(core);
PayloadGuardDecorator guarded = new PayloadGuardDecorator(metrics, optsLfu.maxValueBytes);
CacheEngine proxyEngine = wrapWithSecurityProxy(
        guarded, optsLfu.allowedWriteRoles, () -&gt; currentRole[0]);

// Template Method trong AbstractCacheCommand: lay previousValue nguyen tu tu engine.set/del (KHONG goi get() truoc!)
final void execute(CacheEngine engine, SubmissionPublisher&lt;CacheAuditEvent&gt; auditPub, AtomicInteger dropped)
        throws CachePayloadLimitException {
    validate();
    ApplyOutcome outcome = applyCore(engine);
    previousValue = outcome.previousValue();
    int lag = auditPub.offer(new CacheAuditEvent(opName(), key, outcome.detail()), null);
    if (lag &lt; 0) dropped.incrementAndGet();
}</code></pre>
<pre><code class="language-bash">java chay/jvc-11-3-lab/04-ctcache-moc11.java</code></pre>
<div class="out">[MOC11-CREATIONAL] flyweightSame=true, poolSize=1, clockEnum=INSTANCE
[MOC11-LFU+DECORATOR] describe=CTCache-Moc11(LFU), keys=[k1, k3], evicted=[k2], hits=2, writes=3
[MOC11-PROXY] payloadGuard=CachePayloadLimitException, readerBlocked=SecurityException
[MOC11-ADAPTER] legacyKeys=[old:1, old:2]
[MOC11-CMD+FLOW] afterSet=alpha-v2, afterUndo=alpha, auditSent=9, delivered=5, dropped=4, sumCheck=9
[MOC11-FINAL] daTatSach=true</div>
<p class="note-ct">Đo trên máy soạn (OpenJDK 21.0.9, macOS arm64, 10 lõi — ở dòng <code>[MOC11-CMD+FLOW]</code>, tỷ lệ tách <code>delivered=5, dropped=4</code> phụ thuộc lịch luồng của một lần chạy trong khi tổng <code>delivered + dropped == 9</code>; mọi dòng khác tất định). Chú ý cách <code>k1</code> được đọc 2 lần trước khi <code>k3</code> vào nên Strategy LFU đẩy <code>k2</code> (1 lượt) thay vì <code>k1</code>; <code>proxyEngine.describe()</code> in ra <code>CTCache-Moc11(LFU)</code> (chứng minh <code>method.invoke(target, args)</code> giữ nguyên bản override); và <code>PayloadGuardDecorator</code> ném <code>CachePayloadLimitException</code> đi xuyên sạch qua <code>wrapWithSecurityProxy</code> mà không bị biến thành <code>UndeclaredThrowableException</code>!</p>
<p><strong>Giới hạn thực tế của Command <code>undo()</code> ở đây:</strong> Lấy <code>previousValue</code> trực tiếp từ giá trị trả về nguyên tử của <code>engine.set()</code> giúp tránh gọi <code>engine.get(key)</code> trước đó (việc gọi <code>get()</code> rồi mới <code>set()</code> vừa mở khoảng hở không nguyên tử vừa làm tăng giả <code>metrics.hits</code> và tần suất LFU <code>hitCount</code>). Tuy vậy, hãy coi <code>undo()</code> ở đây là <strong>hoàn tác minh hoạ cho ngữ cảnh đơn luồng</strong> với ba giới hạn rõ ràng: (1) nếu đa luồng có luồng khác ghi xen vào cùng khoá giữa lúc <code>execute()</code> và <code>undo()</code>, gọi <code>undo()</code> sẽ âm thầm đè mất dữ liệu mới hơn (trừ khi có kiểm tra phiên bản/CAS); (2) command không lưu <code>NamespaceMeta</code> cũ: nếu lúc <code>undo()</code> khoá vẫn còn, <code>CoreCacheEngine.set()</code> chỉ đổi <code>value</code> và meta gốc giữ nguyên (<code>EntryRecord.meta</code> là <code>final</code>, nên <code>fallbackMeta</code> bị bỏ qua) — dù lần <code>set()</code> thêm này vẫn làm tăng <code>hitCount</code> và <code>lastAccessTick</code>; còn nếu khoá đã bị xoá hoặc evict giữa <code>execute()</code> và <code>undo()</code>, <code>set()</code> tạo lại một mục mới mang <code>fallbackMeta</code> chứ không phải <code>NamespaceMeta</code> gốc; và (3) <code>undo()</code> không khôi phục khoá nạn nhân đã bị evict lúc <code>set()</code> chạm trần <code>maxEntries</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Nghiện mẫu thiết kế" (patternitis — cố nhồi cả 23 mẫu GoF vào chỗ mã đơn giản rõ hơn) và quên tắt executor của <code>SubmissionPublisher</code>.</strong> Mỗi mẫu trong <code>CtCacheMoc11</code> chỉ có mặt khi có lý do cụ thể (ví dụ Strategy vì chính sách đẩy mục hay đổi; Decorator vì bộ đo và bộ kiểm kích thước kết hợp độc lập). Nếu một lớp chỉ có đúng một cài đặt cố định chẳng bao giờ đổi, việc đẻ thêm interface + factory + proxy chỉ làm code rối hơn vô ích! Ngoài ra luôn đóng <code>SubmissionPublisher</code> (bằng try-with-resources) và <code>shutdown()</code> executor tự tạo trong <code>finally</code> để luồng không phải daemon không giữ treo tiến trình JVM sau khi <code>main()</code> kết thúc.</p></div>

<h4>▶️ So sánh ngắn với Node.js: JS <code>Proxy</code> &amp; middleware vs Java Dynamic Proxy &amp; Decorator</h4>
<p>Vì bạn vốn xây web Express + Next.js trên Node.js (<a href="/courses/nodejs">Node.js</a>), so sánh hai hệ sinh thái giúp bạn trả lời phỏng vấn cực sắc. Ở JavaScript, <code>new Proxy(target, handler)</code> bọc được <em>mọi đối tượng thường</em> không cần interface, và khi chuyển tiếp qua <code>Reflect.get(target, prop, receiver)</code>, lời gọi <code>guardedGateway.batchBypass()</code> gắn <code>this</code> vào chính proxy — nên bắt luôn được <code>this.transfer()</code> (trong khi <code>Proxy.newProxyInstance</code> của Java bắt buộc có interface và để <code>this</code> trỏ về đối tượng thật!). Còn chuỗi middleware của Express (<code>withTiming(withAuth(coreFn))</code>) chính là Decorator dạng hàm, và bộ nhớ đệm ES module của Node đóng vai Singleton cấp tiến trình (trong khi Singleton Java chỉ duy nhất theo từng <code>ClassLoader</code>). Chạy <code>chay/jvc-11-3-lab/05-node-patterns-vs-java.js</code> để thấy tận mắt:</p>
<pre><code class="language-javascript">// Trich tu chay/jvc-11-3-lab/05-node-patterns-vs-java.js
const guardedGateway = new Proxy(rawGateway, {
  get(target, prop, receiver) {
    if (prop === 'transfer') {
      return (merchant, amount) =&gt; {
        if (roleCtx.role !== 'ADMIN') {
          throw new Error(&#96;Role &#36;{roleCtx.role} bi chan o JS Proxy&#96;);
        }
        return target.transfer(merchant, amount);
      };
    }
    return Reflect.get(target, prop, receiver); // giu &#96;this&#96; gan vao proxy!
  },
});
const pipeline = withTiming(withAuth(coreFn)); // Decorator dang ham (middleware Express)</code></pre>
<pre><code class="language-bash">node chay/jvc-11-3-lab/05-node-patterns-vs-java.js</code></pre>
<div class="out">[NODE-PROXY] internBlocked=Role INTERN bi chan o JS Proxy
[NODE-PROXY] adminResult=PAID:M-01:100000
[NODE-DECORATOR] reader=[timed] DENY:403, admin=[timed] OK:/payout</div>
<p>Chú ý điểm tế nhị ở cả hai ngôn ngữ: ở JavaScript, <code>Reflect.get</code> chặn được <code>this.transfer()</code>, nhưng nếu một closure gọi thẳng <code>rawGateway.transfer()</code> thì vẫn vượt rào proxy — còn ở Java, cả JDK Dynamic Proxy lẫn CGLIB proxy của Spring đều chịu chung luật tự gọi mỗi khi lời gọi nội bộ đi qua <code>this</code>.</p>

<h4>📄 Tài liệu nộp kèm: <code>docs/mau-thiet-ke-jdk.md</code></h4>
<p>Commit một ghi chú kiến trúc dài 1 trang trả lời bốn câu hỏi: (1) Bạn đã áp những mẫu JDK nào vào CTCache (hoặc đề tài của bạn), trục thay đổi nào biện minh cho từng mẫu (kèm 1 chỗ bạn chủ động giữ mã đơn giản không dùng mẫu). (2) Vì sao <code>Enum</code> Singleton thắng Holder cài <code>Serializable</code> sơ khai trước Reflection và Deserialization, và vì sao cấm khoá trên đối tượng Flyweight (<code>Integer.valueOf</code> / <code>NamespaceMeta</code>). (3) Dynamic Proxy của bạn xử lý hàm <code>default</code>, ngoại lệ nghiệp vụ checked và lỗi tự gọi thế nào. (4) Vì sao bộ phát kiểm toán dùng <code>SubmissionPublisher.offer()</code> trên executor riêng thay vì <code>submit()</code>.</p>

<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul>
  <li><code>sh chay/jvc-11-3-lab/chay.sh</code> chạy sạch và in <code>ALL DONE</code>.</li>
  <li>Phiếu 1 ghi lại cảnh báo JEP 390 thật, cờ <code>AutoBoxCacheMax=500</code> lật <code>300==300</code>, <code>NaiveBatchSeqHolder</code> phát trùng <code>1001 vs 1001</code>, còn <code>HardenedBatchSeqHolder</code>/<code>EnumBatchSeq</code> giữ vững <code>distinct=1</code>.</li>
  <li>Phiếu 2 chứng minh rò rỉ live view của <code>unmodifiableList</code> vs <code>List.copyOf</code>, sửa <code>UndeclaredThrowableException</code> về lại <code>InsufficientBalanceException</code>, giữ <code>targetBacked=VeloPay-GW/2.1-core</code> vs <code>targetlessStub=VeloPay-GW/2.1-default</code>, và chặn <code>INTERN</code> cả khi gọi thẳng <code>defaultDenyProxy.batchPayout()</code> lẫn qua <code>BatchPayoutCoordinator</code>.</li>
  <li>Phiếu 3 tái hiện <code>[ITER-PENULTIMATE] cme=false</code>, xác nhận AQS <code>peakActive=2, completed=6/6</code> (với <code>acquire()</code> trước <code>try/finally release()</code>), đối chiếu <code>Flow</code> <code>submit()</code> (<code>dropped=0</code>) vs <code>offer()</code> (<code>dropped &gt; 0</code>), và khôi phục số dư bằng <code>undoLast()</code>.</li>
  <li><code>CtCacheMoc11</code> in <code>flyweightSame=true</code>, <code>describe=CTCache-Moc11(LFU)</code>, <code>evicted=[k2]</code>, <code>payloadGuard=CachePayloadLimitException, readerBlocked=SecurityException</code>, <code>afterUndo=alpha</code>, <code>daTatSach=true</code>, và <code>jps</code> không còn tiến trình sót.</li>
</ul></div>

<h4>📤 Nộp bài</h4>
<ul>
  <li>Link kho Git + commit/tag hoàn thành Mốc dự án 11.</li>
  <li>Output chạy thật của Phiếu 1–3, <code>CtCacheMoc11</code> và tệp <code>docs/mau-thiet-ke-jdk.md</code>.</li>
</ul>

<h3>💼 Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Siết cảnh báo JEP 390 thành lỗi build bằng <code>-Werror</code> trên CI (và nhớ điểm mù của javac):</strong> cảnh báo <code>[synchronization]</code> của JEP 390 vốn đã <em>bật sẵn mặc định</em> trong <code>javac</code> (như bạn thấy khi chạy trần <code>java 01-…java</code> không cờ vẫn in 2 warning). Việc của CI là thêm <code>-Werror</code> (hoặc ghi rõ <code>-Xlint:synchronization -Werror</code>) và không cho tuỳ tiện gắn <code>@SuppressWarnings("synchronization")</code> để mọi dòng khoá trên <code>Integer</code>, <code>Optional</code> hay <code>LocalDate</code> làm gãy build ngay. Lưu ý thêm một điểm mù quan trọng: <code>javac</code> chỉ bắt được khi <strong>kiểu tĩnh lúc biên dịch</strong> là lớp value-based — nếu ai đó ép lên <code>Object lock = Integer.valueOf(12); synchronized (lock)</code> thì trình biên dịch để lọt hoàn toàn (muốn bắt lúc chạy: <code>-XX:+UnlockDiagnosticVMOptions -XX:DiagnoseSyncOnValueBasedClasses=2</code> — ghi log và phát sự kiện JFR <code>jdk.SyncOnValueBasedClass</code>; mức <code>=1</code> làm JVM dừng với lỗi fatal, chỉ dùng khi thử nghiệm).</li>
  <li><strong>Ưu tiên Spring DI singleton bean thay vì tự viết GoF Singleton:</strong> trong dịch vụ Spring Boot, đội hiếm khi tự viết <code>getInstance()</code> vì trạng thái tĩnh toàn cục khiến việc viết unit test và mock rất khổ; thay vào đó Spring quản lý một bean không trạng thái phạm vi singleton cho mỗi <code>ApplicationContext</code> và tiêm qua constructor (chỉ giữ <code>enum</code> singleton cho tiện ích thuần hoặc đồng hồ).</li>
  <li><strong>Ranh giới Decorator + Proxy trong framework thật:</strong> chuỗi filter của Spring Security, Servlet Filter và <code>Decorators.ofSupplier(...)</code> của Resilience4j (ghép circuit breaker + retry + rate limiter) dùng đúng mô hình Decorator/Proxy bạn vừa dựng ở <code>CtCacheMoc11</code> — và người review code luôn soi lỗi tự gọi mỗi khi thấy annotation bảo mật hoặc giao dịch trên một lớp service.</li>
  <li><strong>Không bao giờ đẩy luồng kiểm toán không giới hạn lên <code>ForkJoinPool.commonPool()</code>:</strong> hệ thống giám sát production luôn tách luồng audit/metrics sang hàng đợi hữu hạn hoặc executor riêng có chính sách bỏ tràn rõ ràng (<code>offer()</code> + biến đếm số mục rớt) để máy chủ log chậm không bao giờ kéo sập độ trễ request của người dùng (bạn sẽ đo chi tiết bằng JFR ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">Chương 12</a>).</li>
</ul>
<div class="note-ct"><strong>Nối với dự án thật của bạn (<code>cuongthai.com</code> &amp; chuẩn bị OJT):</strong> Dù bạn đang viết chuỗi middleware Express trên <code>cuongthai.com</code> hay sắp làm dịch vụ Spring Boot trong kỳ thực tập FPT Software, bạn sẽ liên tục phải bọc các mối quan tâm cắt ngang (log, phân quyền, giới hạn payload, đếm metrics) quanh nghiệp vụ lõi. Hiểu từ bên trong JDK khi nào nên dùng <strong>Decorator</strong> (giữ nguyên interface, cộng thêm hành vi như <code>MetricsCacheDecorator</code>), <strong>Adapter</strong> (nối mã cũ như <code>LegacyMapAdapter</code>), hay <strong>Dynamic Proxy</strong> (chặn đồng loạt như RBAC/<code>@Transactional</code>) — và thuộc lòng các bẫy của chúng — là một trong những dấu hiệu rõ nhất phân biệt fresher với kỹ sư Java 3–4 năm kinh nghiệm.</div>

<h3>🎤 Phỏng vấn viên sẽ hỏi</h3>
<p>Lưu ý: câu hỏi OOP/SOLID cơ bản đã có ở <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">Phỏng vấn 4.5</a>, còn các câu nhập môn từng mẫu đã có ở Bài 11.1–11.2. Bốn câu tình huống tổng hợp sau nhắm thẳng vòng phỏng vấn Java backend cấp <strong>Fresher → 3–4 năm</strong>:</p>
<ol>
  <li><strong>[Fresher / Junior] Dịch vụ của em trả về <code>Collections.unmodifiableList(internalList)</code> trong getter để bảo vệ dữ liệu miền nghiệp vụ, nhưng QA vẫn thấy phần tử lạ tự nhiên xuất hiện trong danh sách đó. Vì sao và sửa thế nào?</strong>
    <br><em>Trả lời mẫu:</em> <code>Collections.unmodifiableList</code> chỉ là một <em>Decorator chỉ-đọc (live view)</em> bọc quanh danh sách gốc, không phải bản sao bất biến. Bên gọi không gọi được <code>add()</code> trên vỏ bọc, nhưng bất kỳ chỗ nào còn giữ tham chiếu tới <code>internalList</code> đều sửa được và thay đổi hiện ngay sang vỏ bọc. Cách sửa là trả <code>List.copyOf(internalList)</code> (JDK 10+) để tạo bản chụp bất biến thật sự (và còn bỏ qua cấp mảng mới khi đầu vào đã là <code>List12</code>/<code>ListN</code> bất biến).
    <br><em>Câu hỏi đào sâu "vì sao":</em> <code>List.copyOf()</code> có phải bản sao sâu (deep copy) không? (Không — chỉ là bản sao nông: cấu trúc danh sách không đổi được, nhưng nếu phần tử bên trong là đối tượng có setter thay đổi được thì trường bên trong vẫn sửa được trừ khi phần tử là <code>record</code>/lớp giá trị bất biến.)
    <br><em>Lỗi hay gặp:</em> Tưởng <code>Collections.unmodifiableList()</code> tự sao chép phần tử hoặc ngăn được <code>ConcurrentModificationException</code> khi danh sách gốc bị sửa.</li>
  <li><strong>[1–2 năm] Em tự viết một JDK Dynamic Proxy để ghi log và kiểm quyền cho <code>PayoutGateway</code>. Đột nhiên khối <code>catch (InsufficientBalanceException e)</code> của bên gọi không còn bắt được lỗi, và tài khoản quyền thấp vẫn vượt rào khi gọi <code>batchPayout()</code>. Giải thích cả hai lỗi.</strong>
    <br><em>Trả lời mẫu:</em> Thứ nhất, <code>Method.invoke()</code> luôn bọc mọi ngoại lệ do hàm thật ném ra vào <code>InvocationTargetException</code>. Vì <code>InvocationTargetException</code> là ngoại lệ checked không khai báo ở chữ ký <code>PayoutGateway.transfer()</code>, lớp <code>$Proxy0</code> sinh tự động lại bọc tiếp nó thành <code>UndeclaredThrowableException</code> (unchecked) — khiến bên gọi không thấy <code>InsufficientBalanceException</code> trừ khi handler chủ động bắt <code>InvocationTargetException</code> và ném lại <code>e.getTargetException()</code>. Thứ hai, <code>batchPayout()</code> gọi nội bộ <code>this.transfer()</code>: <code>this</code> là đối tượng thật nên đi vòng qua <code>$Proxy0</code> hoàn toàn — và <em>chỉ thêm lớp điều phối ngoài là chưa đủ</em> nếu <code>batchPayout()</code> vẫn nằm trên <code>PayoutGateway</code> còn proxy chỉ chặn tên <code>"transfer"</code>! Cách bịt kín thật sự là vừa đổi proxy sang <strong>mặc định từ chối (default-deny)</strong> (chỉ mở danh sách trắng hàm đọc/<code>Object</code>) vừa gỡ hẳn <code>batchPayout()</code> khỏi interface và lớp đích sang <code>BatchPayoutCoordinator</code>.
    <br><em>Câu hỏi đào sâu "vì sao":</em> Với proxy bọc đối tượng đích (<code>target</code>), có nên rẽ <code>if (method.isDefault())</code> sang <code>InvocationHandler.invokeDefault(proxy, method, args)</code> không? (Không! Khi có <code>target</code>, gọi <code>invokeDefault</code> sẽ chạy thẳng thân <code>default</code> của interface và <em>âm thầm bỏ qua</em> bản <code>@Override</code> ở <code>target</code>. Chỉ cần gọi <code>method.invoke(target, args)</code> — nó vốn chạy đúng cả hàm <code>default</code> lẫn bản ghi đè. Chỉ dùng <code>InvocationHandler.invokeDefault</code> từ JDK 16 khi proxy <strong>không có đối tượng đích</strong> như stub/mock interface, nơi gọi nhầm <code>method.invoke(proxy, args)</code> sẽ gây đệ quy vô tận <code>StackOverflowError</code>!)
    <br><em>Lỗi hay gặp:</em> Bắt chung <code>Exception</code> trong <code>InvocationHandler</code> mà quên bóc <code>InvocationTargetException</code>, hoặc gọi máy móc <code>invokeDefault</code> trên proxy đã có <code>target</code>.</li>
  <li><strong>[2–3 năm] Khi review code, một bạn viết <code>for (String id : batch) { if (isBad(id)) batch.remove(id); }</code> trên <code>ArrayList</code>, và unit test với 3 phần tử (xoá phần tử thứ 2) lại chạy xanh không hề ném <code>ConcurrentModificationException</code>! Chuyện đó xảy ra kiểu gì?</strong>
    <br><em>Trả lời mẫu:</em> Nhìn hàm <code>ArrayList.Itr.hasNext()</code> trong OpenJDK: nó chỉ kiểm <code>cursor != size</code>. Khi vòng lặp đọc xong phần tử thứ 2 của danh sách cỡ 3, <code>cursor</code> tăng lên <code>2</code>. Lệnh <code>batch.remove(id)</code> hạ <code>size</code> từ <code>3</code> xuống <code>2</code> và tăng <code>modCount</code>. Bước kế tiếp, <code>hasNext()</code> thấy <code>2 != 2</code> là <code>false</code> nên thoát vòng lặp êm ru <em>mà không hề gọi <code>next()</code> hay <code>checkForComodification()</code></em> — lặng lẽ bỏ sót phần tử thứ 3! Phải luôn dùng <code>Iterator.remove()</code> hoặc <code>batch.removeIf(...)</code>.
    <br><em>Câu hỏi đào sâu "vì sao":</em> Tại sao <code>ArrayList.Itr.remove()</code> lại không ném CME? (Vì <code>Itr.remove()</code> gọi <code>ArrayList.this.remove(lastRet)</code>, kéo lại <code>cursor = lastRet</code> rồi cập nhật đồng bộ <code>expectedModCount = modCount</code>.)
    <br><em>Lỗi hay gặp:</em> Coi <code>ConcurrentModificationException</code> là chốt bảo vệ chắc chắn lúc chạy thay vì công cụ báo lỗi nỗ lực tối đa.</li>
  <li><strong>[3–4 năm] So sánh <code>SubmissionPublisher.submit()</code> và <code>offer()</code> khi phát luồng sự kiện kiểm toán trên Java 21. Sau đó giải thích cách bảo vệ Singleton trước Reflection, Deserialization và vì sao Spring Boot vẫn chuộng DI bean hơn GoF Singleton.</strong>
    <br><em>Trả lời mẫu:</em> <code>SubmissionPublisher.submit()</code> chặn luồng phát khi bộ đệm hữu hạn của subscriber chậm nhất bị đầy — cho áp suất ngược không mất dữ liệu (0 rớt) nhưng có nguy cơ ghì cứng luồng nghiệp vụ nóng nếu subscriber treo. <code>offer()</code> không chặn và bỏ phần tử tràn (kèm hàm xử lý mục rớt tuỳ chọn) — hợp với luồng kiểm toán/thống kê không được làm chậm đường ghi chính; cả hai đều nên truyền executor riêng thay vì xài chung <code>ForkJoinPool.commonPool()</code>. Với Singleton, <code>enum</code> Singleton được <code>Constructor.newInstance</code> chặn sẵn Reflection và <code>ObjectInputStream</code> giữ nguyên danh tính khi giải tuần tự (trong khi Holder phải tự viết cả chốt trong constructor lẫn <code>readResolve()</code>, và vẫn chỉ duy nhất trên mỗi <code>ClassLoader</code>). Spring Boot ưu tiên singleton bean quản lý bởi container qua tiêm constructor vì tách lỏng phụ thuộc, dễ mock khi viết test, và hỗ trợ vòng đời bean lẫn AOP proxy.
    <br><em>Câu hỏi đào sâu "vì sao":</em> Khi nào <code>enum</code> Singleton lại KHÔNG phù hợp? (Không phải vì kém lười — <code>enum</code> cũng chỉ khởi tạo khi lớp được khởi tạo ở lần đầu chạm <code>INSTANCE</code>, lười y như Holder! Hạn chế thật của <code>enum</code> là: không kế thừa được lớp cha khác vì đã kế thừa <code>java.lang.Enum</code>, không truyền được tham số động lúc tạo, và khó thay bằng mock khi viết test trừ khi đặt sau interface + DI. Nó chỉ kém lười hơn Holder nếu bản thân enum có thành viên <code>static</code> khác bị chạm tới trước khi cần <code>INSTANCE</code>.)
    <br><em>Lỗi hay gặp:</em> Nói <code>enum</code> Singleton luôn khởi tạo ngay lúc mở JVM, hoặc tưởng Singleton <code>static final</code> luôn duy nhất tuyệt đối toàn JVM dù ứng dụng có plugin hay web container nạp lớp bằng hai <code>ClassLoader</code> riêng.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Nếu máy bạn chưa có sẵn thư mục bài lab, chạy <code>mkdir -p chay/jvc-11-3-lab</code> rồi lưu đủ 5 tệp mã cùng <code>chay.sh</code> từ mục <em>Lời giải tham khảo</em> ở trên. Sau đó chạy trọn bộ Lab 11 bằng lệnh <code>sh chay/jvc-11-3-lab/chay.sh</code> và mở đọc từng tệp <code>.txt</code> sinh ra trong <code>chay/jvc-11-3-lab/</code>.</li>
  <li>Đối chiếu <code>01-phieu1-creational-flyweight-builder-singleton.txt</code> với <code>01b-phieu1-autobox500.txt</code> để tận mắt thấy <code>300==300</code> lật từ <code>false</code> thành <code>true</code> dưới cờ <code>-XX:AutoBoxCacheMax=500</code>, và kiểm chứng 2 cảnh báo JEP 390 hiện cả trong <code>01c-javac-jep390.txt</code> lẫn lần chạy không cờ <code>01-…txt</code>.</li>
  <li>Mở <code>chay/jvc-11-3-lab/04-ctcache-moc11.java</code>, đổi <code>EvictionPolicy.LFU</code> thành <code>EvictionPolicy.LRU</code> trong <code>main()</code> và thêm một dòng <code>proxyEngine.get("k2");</code> ngay trước lệnh <code>proxyEngine.set("k3", ...)</code> rồi chạy lại: bạn sẽ thấy <code>describe=CTCache-Moc11(LRU)</code> và LRU đẩy <code>k1</code> (vì <code>k2</code> vừa mới truy cập) trong khi LFU vẫn đẩy <code>k2</code> (vì <code>k1</code> có nhiều lượt hit hơn) mà không phải sửa một chữ nào trong <code>CoreCacheEngine</code>! Sau khi kiểm xong hãy hoàn nguyên tệp.</li>
  <li>Chạy <code>jps</code> để chắc chắn không còn tiến trình Java nào sót lại, rồi chuyển sang <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-4-quiz">Bài 11.4 — Kiểm tra Chương 11</a>.</li>
</ol>
<p><strong>Đạt khi:</strong> <code>sh chay/jvc-11-3-lab/chay.sh</code> in <code>ALL DONE</code>, bạn tự chứng kiến LRU và LFU đẩy hai khoá khác nhau ở bước 3 mà không sửa <code>CoreCacheEngine</code>, và mọi output đều khớp bảng đối chiếu ở trên.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Value-based class (lớp theo giá trị — JEP 390)</span><span class="v">Lớp không gắn danh tính đối tượng như <code>Integer</code> hay <code>Optional</code>; dùng làm khoá <code>synchronized</code> sẽ bị trình biên dịch cảnh báo và dễ gây đụng khoá chéo mô-đun.</span></div>
  <div class="kv"><span class="k">readResolve() (hàm giữ danh tính khi giải tuần tự)</span><span class="v">Phương thức móc đặc biệt trả về thực thể Singleton gốc để <code>ObjectInputStream</code> không tạo ra bản sao thứ hai.</span></div>
  <div class="kv"><span class="k">Live view vs Snapshot (góc nhìn sống vs bản chụp)</span><span class="v"><code>Collections.unmodifiableList</code> chỉ là lớp vỏ chỉ-đọc phản chiếu mọi thay đổi của danh sách gốc, còn <code>List.copyOf</code> tạo bản chụp bất biến độc lập.</span></div>
  <div class="kv"><span class="k">InvocationTargetException (ngoại lệ bọc đích gọi)</span><span class="v">Ngoại lệ checked do <code>Method.invoke</code> bọc quanh lỗi thật của hàm đích; Dynamic Proxy bắt buộc phải bóc <code>e.getTargetException()</code> để tránh <code>UndeclaredThrowableException</code>.</span></div>
  <div class="kv"><span class="k">Self-invocation bypass (vượt rào do tự gọi)</span><span class="v">Gọi <code>this.method()</code> ngay bên trong lớp đích khiến lời gọi chạy thẳng trên đối tượng thật, bỏ qua hoàn toàn chốt kiểm quyền hoặc log của Proxy.</span></div>
  <div class="kv"><span class="k">Penultimate-element skip (bẫy bỏ sót phần tử áp chót)</span><span class="v">Bẫy trong <code>ArrayList.Itr</code> khi xoá phần tử <code>size - 2</code> trong <code>for-each</code> làm <code>cursor == size</code>, thoát vòng lặp không ném CME nhưng bỏ qua phần tử cuối.</span></div>
  <div class="kv"><span class="k">Reactive pull backpressure (áp suất ngược kéo)</span><span class="v">Giao thức điều tiết của <code>Flow</code> API (JEP 266) cho phép <code>Subscriber</code> chủ động xin <code>n</code> mục qua <code>Subscription.request(n)</code> để bên phát không làm tràn bên nhận chậm.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Kiểm ràng buộc cấu hình bất biến một lần trong <code>Builder.build()</code>, sao chép phòng thủ bằng <code>List.copyOf</code>/<code>Set.copyOf</code>, không bao giờ khoá trên Flyweight (tuân thủ JEP 390), và bảo vệ Singleton cấp tiến trình bằng <code>enum</code> hoặc Holder gia cố + <code>readResolve()</code>.</li>
  <li>Phân biệt rành mạch Decorator (cùng interface, xếp lớp hành vi như <code>Crc32AuditOutputStream</code> / <code>MetricsCacheDecorator</code>), Adapter (chuyển đổi giao diện như <code>InputStreamReader</code> / <code>LegacyMapAdapter</code>) và Proxy (kiểm soát truy cập mặc định từ chối, bóc ngoại lệ, gỡ hàm tự gọi, và dùng <code>method.invoke(target)</code> khi có đích vs <code>invokeDefault</code> chỉ khi không có đích).</li>
  <li>Không bao giờ tin <code>ConcurrentModificationException</code> là chốt chặn an toàn khi xoá trong <code>for-each</code> (bẫy phần tử áp chót); luôn dùng <code>Iterator.remove()</code> hoặc <code>removeIf()</code>.</li>
  <li>Kế thừa Template Method của JDK (<code>AbstractList</code>, <code>AbstractQueuedSynchronizer</code>) để tái dùng bộ khung chuẩn, đóng gói chính sách thay được bằng Strategy <code>Comparator</code>/hàm, và chọn có chủ đích <code>SubmissionPublisher.submit()</code> vs <code>offer()</code> trên executor riêng.</li>
  <li>Chỉ áp mẫu thiết kế dọc theo các trục thay đổi có thật — như bạn vừa thực hành trong <strong>CTCache Mốc 11</strong> — để mã vừa dễ kiểm thử, dễ đọc vừa đủ sức bảo vệ trước hội đồng phỏng vấn Java backend 3–4 năm.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JLS SE 21 — Chương 8: Lớp và Lớp Enum (§8.9)</span><span class="lc-sub">Đặc tả ngôn ngữ chính thức giải thích vì sao Enum Singleton là final, không thể tạo mới bằng Reflection và được JVM khởi tạo an toàn.</span></span>
</a>
<a class="link-card" href="https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/lang/Integer.java" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn OpenJDK — java.lang.Integer &amp; IntegerCache</span><span class="lc-sub">Đọc thẳng cài đặt Flyweight IntegerCache, thuộc tính AutoBoxCacheMax và đánh dấu @ValueBased theo JEP 390.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/Proxy.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.lang.reflect.Proxy</span><span class="lc-sub">Tài liệu chính thức về sinh lớp proxy động, luật UndeclaredThrowableException và InvocationHandler.invokeDefault.</span></span>
</a>
<a class="link-card" href="https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/ArrayList.java" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn OpenJDK — java.util.ArrayList (Itr)</span><span class="lc-sub">Đối chiếu trực tiếp điều kiện cursor != size và expectedModCount để hiểu trọn bẫy bỏ sót phần tử áp chót.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/AbstractQueuedSynchronizer.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — AbstractQueuedSynchronizer</span><span class="lc-sub">Tài liệu bộ đồng bộ Template Method cốt lõi của JDK cùng các hàm móc tryAcquireShared và tryReleaseShared.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/266" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">JEP 266 — More Concurrency Updates (Flow API)</span><span class="lc-sub">Đặc tả OpenJDK đưa giao thức áp suất ngược kéo java.util.concurrent.Flow và SubmissionPublisher vào JDK.</span></span>
</a>
</div>
`,
    },
    {
      title: "11.4 — Chapter 11 quiz|||11.4 — Kiểm tra Chương 11",
      slug: "jvc-11-4-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 11: Static Factory (List.of/List.copyOf/EnumSet) và hai sắc thái Builder (StringBuilder vs HttpClient), Flyweight IntegerCache/-XX:AutoBoxCacheMax và bẫy khoá JEP 390, năm cách viết Singleton kèm tấn công Reflection/Deserialization/ClassLoader, Decorator live view vs List.copyOf và Adapter Arrays.asList, ba bẫy Dynamic Proxy (InvocationTargetException, tự gọi this, invokeDefault), bẫy xoá phần tử áp chót ArrayList.Itr và Strategy (Comparator/RejectedExecutionHandler), Template Method (AbstractList/AQS) cùng Flow API backpressure và RunnableAdapter, cuối cùng là soát PR tích hợp mẫu vào CTCache Mốc 11.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Lesson 11.4 · Quiz</span>
<h2>Eight questions: can you spot JDK design patterns in source code and avoid their hidden runtime traps?</h2>
<p class="lead">This 8-question quiz tests the creational, structural and behavioural patterns inside the JDK from Chapter 11. Predict every answer first, then verify against the real OpenJDK 21 programs and verbatim outputs below:</p>
<ul>
<li><strong>11.1 Creational patterns:</strong> Static Factory (<code>List.of</code>, <code>List.copyOf</code>, <code>EnumSet</code>), two shades of Builder (<code>StringBuilder</code> vs <code>HttpClient.newBuilder()</code>), Flyweight (<code>IntegerCache</code>, <code>-XX:AutoBoxCacheMax</code>, JEP 390), and 5 Singleton implementations vs Reflection, Deserialization and ClassLoaders.</li>
<li><strong>11.2 Structural &amp; behavioural patterns:</strong> Decorator (<code>FilterInputStream</code>, <code>Collections.unmodifiableList</code> live view) vs Adapter (<code>InputStreamReader</code>, <code>Arrays.asList</code>), Dynamic Proxy (<code>InvocationTargetException</code>, self-invocation, <code>invokeDefault</code>), Iterator fail-fast penultimate trap, Strategy (<code>Comparator</code>, <code>RejectedExecutionHandler</code>), Template Method (<code>AbstractList</code>, AQS), Observer (<code>Flow</code> API JEP 266) and Command (<code>RunnableAdapter</code>, <code>FutureTask</code>).</li>
<li><strong>11.3 Lab &amp; CTCache M11:</strong> Reviewing pattern integration in CTCache Milestone 11 (<code>Flow.offer()</code> vs <code>submit()</code> on the hot path, default-deny proxy, snapshot config, and avoiding over-engineering).</li>
</ul>
<div class="callout ok"><p>↪ Already covered at the introductory / Spring level in <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-n2-1-solid">PRO192 N2.1</a>, <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs4-on">PRO192 CS.4</a>, <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs7-on">PRO192 CS.7</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-3-5-proxy-aop">Spring Boot 3.5</a> and <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">Interview Prep 4.5</a>: basic SOLID rules, introductory GoF exercises, and Spring CGLIB <code>@Transactional</code> proxies. This quiz tests strictly the deeper JDK 21 source internals, subtle runtime traps and integration trade-offs built in Chapter 11.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can explain why <code>List.copyOf(List.of("a","b"))</code> returns the exact same reference (<code>ImmutableCollections.listCopy</code>), why <code>EnumSet.noneOf</code> picks <code>RegularEnumSet</code> vs <code>JumboEnumSet</code>, and how <code>StringBuilder</code> differs from <code>HttpClient.newBuilder()</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">lesson 11.1</a>).</li>
<li>I can predict what <code>-XX:AutoBoxCacheMax=500</code> changes (only <code>IntegerCache</code>, not <code>Long</code>/<code>Short</code>), explain why locking on <code>Integer.valueOf(77)</code> serializes unrelated modules, and name the JEP 390 compile-time blind spot when a lock is typed as <code>Object</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">lesson 11.1</a>).</li>
<li>I can compare Eager, <code>enum</code> and Initialization-on-Demand Holder Singletons under JLS §12.4.1 active use, defend against Reflection and Deserialization (<code>readResolve</code> vs <code>enum</code>), and explain why two <code>URLClassLoader</code>s still create two instances (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">lesson 11.1</a>).</li>
<li>I can distinguish Decorator (keeps interface: <code>FilterInputStream</code>, live view <code>Collections.unmodifiableList</code>) from Adapter (changes interface: <code>InputStreamReader</code>, <code>Arrays.asList</code>) and from Dynamic Proxy (controls access, wraps checked exceptions in <code>InvocationTargetException</code> → <code>UndeclaredThrowableException</code>, bypassed by <code>this.method()</code> self-invocation) (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">lesson 11.2</a>).</li>
<li>I can trace why removing the penultimate element of an <code>ArrayList</code> inside <code>for-each</code> throws no <code>ConcurrentModificationException</code> and silently skips the last element (<code>ArrayList.Itr.hasNext()</code>), compose multi-key <code>Comparator</code>s with <code>nullsLast</code>, and hot-swap <code>RejectedExecutionHandler</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">lesson 11.2</a>).</li>
<li>I can subclass Template Methods cleanly (<code>AbstractList</code>, <code>AbstractQueuedSynchronizer</code> with <code>acquire()</code> before <code>try/finally</code>), choose <code>SubmissionPublisher.submit()</code> vs <code>offer()</code> for <code>Flow</code> backpressure, trace <code>Executors$RunnableAdapter</code>, and review CTCache Milestone 11 PRs without over-engineering (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">11.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-3-lab">11.3</a>).</li>
</ul>
<div class="kv-grid">
<div class="kv"><span class="k">Static Factory Method</span><span class="v">A named static creator (e.g. <code>List.of</code>, <code>EnumSet.noneOf</code>, <code>Integer.valueOf</code>) free to return hidden subtypes or reuse cached instances (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">lesson 11.1</a>).</span></div>
<div class="kv"><span class="k">Flyweight &amp; JEP 390</span><span class="v">Sharing immutable state (<code>IntegerCache</code>) to save heap — which makes locking on value-based wrappers a global contention hazard warned by JDK 16 JEP 390 (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">lesson 11.1</a>).</span></div>
<div class="kv"><span class="k">Live View vs Snapshot</span><span class="v"><code>Collections.unmodifiableList</code> is a Decorator delegating to the backing list (mutations leak through), whereas <code>List.copyOf</code> creates an independent unmodifiable snapshot (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">lesson 11.2</a>).</span></div>
<div class="kv"><span class="k">Self-Invocation Bypass</span><span class="v">Calling <code>this.otherMethod()</code> inside a proxied target runs directly on the raw target and skips the <code>InvocationHandler</code> completely (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">lesson 11.2</a>).</span></div>
<div class="kv"><span class="k">Template Method (AQS)</span><span class="v">A <code>final</code> algorithm skeleton (<code>acquire</code>/<code>acquireShared</code>) handling queueing and parking while subclasses override only small hooks (<code>tryAcquire</code>/<code>tryAcquireShared</code>) (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">lesson 11.2</a>).</span></div>
<div class="kv"><span class="k">Backpressure (Flow API)</span><span class="v">Reactive Streams pull-based demand (<code>Subscription.request(n)</code>, JEP 266) where <code>submit()</code> brakes the publisher and <code>offer()</code> drops excess items non-blockingly (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">lesson 11.2</a>).</span></div>
</div>
<p>Time limit 12 minutes, 8 questions, 1 point each. Aim for 7/8; if you score 6 or less, reopen the lesson cited in each missed explanation, re-run <code>sh chay/jvc-11-4-quiz/chay.sh</code>, and compare every line of real output with the JDK 21 source snippets below.</p>
<h3>Which question tests which lesson</h3>
<table>
<thead><tr><th>Question</th><th>Lesson</th><th>Topic</th></tr></thead>
<tbody>
<tr><td>1</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">11.1</a></td><td>Static Factory (<code>List.of</code>, <code>List.copyOf</code>, <code>EnumSet.noneOf</code>) &amp; two Builder shades (<code>StringBuilder</code> vs <code>HttpClient.newBuilder()</code>)</td></tr>
<tr><td>2</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">11.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-3-lab">11.3</a></td><td>Flyweight <code>IntegerCache</code> vs <code>Long</code>/<code>Short</code> under <code>-XX:AutoBoxCacheMax=500</code>, cross-module lock collision &amp; JEP 390 <code>Object</code> erasure blind spot</td></tr>
<tr><td>3</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">11.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-3-lab">11.3</a></td><td>Singleton active use (JLS §12.4.1 Eager/Enum vs Holder), Reflection &amp; Deserialization attacks, and two <code>URLClassLoader</code>s</td></tr>
<tr><td>4</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">11.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-3-lab">11.3</a></td><td>Decorator I/O stack &amp; <code>Collections.unmodifiableList</code> live view vs <code>List.copyOf</code> snapshot vs Adapter (<code>InputStreamReader</code>, <code>Arrays.asList</code>)</td></tr>
<tr><td>5</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">11.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-3-lab">11.3</a></td><td>Three Dynamic Proxy traps: <code>InvocationTargetException</code> → <code>UndeclaredThrowableException</code>, <code>this.reserveOne()</code> self-invocation bypass, and <code>InvocationHandler.invokeDefault</code> (JDK 16+)</td></tr>
<tr><td>6</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">11.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-3-lab">11.3</a></td><td>Iterator fail-fast penultimate-element silent skip (<code>ArrayList.Itr.hasNext()</code>) &amp; Strategy composition (<code>Comparator</code> + hot-swapping <code>RejectedExecutionHandler</code>)</td></tr>
<tr><td>7</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">11.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-3-lab">11.3</a></td><td>Template Method (<code>AbstractList</code> &amp; AQS <code>final acquireShared</code>), Observer <code>Flow</code> API (JEP 266 <code>submit()</code> vs <code>offer()</code>) &amp; Command (<code>Executors$RunnableAdapter</code>, <code>FutureTask</code>)</td></tr>
<tr><td>8</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-3-lab">11.3</a></td><td>PR code review &amp; CTCache Milestone 11 integration: <code>submit()</code> stalling hot <code>SET</code> path, RBAC proxy bypass via <code>batchPut()</code>, and live-view config leak</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de">
<p><strong>Trap — three questions most engineers get wrong in Chapter 11 (Q2, Q5 &amp; Q6):</strong></p>
<p><strong>1. Locking on a Flyweight hidden behind <code>Object</code> (Q2):</strong> Locking on <code>Integer.valueOf(77)</code> is like putting your company's private padlock on locker #77 inside a public train station: another unrelated module locking #77 waits outside the exact same door. Worse, if a helper method accepts <code>Object lock</code>, <code>javac</code> emits <strong>zero</strong> JEP 390 warnings even though the runtime object is a cached <code>Integer</code>. <strong>So:</strong> always lock on a dedicated <code>private final Object lock = new Object();</code> (or <code>ReentrantLock</code>), and run tests with <code>-XX:+UnlockDiagnosticVMOptions -XX:DiagnoseSyncOnValueBasedClasses=2</code>.</p>
<p><strong>2. Assuming a Dynamic Proxy protects every method automatically (Q5 &amp; Q8):</strong> A JDK Dynamic Proxy is like a security guard standing at the front gate of a building: if a guest enters through an unguarded side door (<code>batchPut()</code>) and walks straight down an interior hallway (<code>this.put()</code>), the guard at the front gate never sees the inner step! On top of that, forgetting to unwrap <code>InvocationTargetException</code> turns your clean checked domain exception into an ugly <code>UndeclaredThrowableException</code>. <strong>So:</strong> enforce default-deny in the proxy, always unwrap <code>e.getCause()</code>, and keep batch orchestration outside the target.</p>
<p><strong>3. Trusting <code>for-each</code> fail-fast to catch every <code>list.remove()</code> (Q6):</strong> <code>ArrayList.Itr.hasNext()</code> only checks <code>cursor != size</code> — like a bus driver counting seats without checking whether the passenger list was tampered with. Removing the second-to-last element makes <code>cursor == size</code> immediately, so the loop exits cleanly with <strong>no</strong> <code>ConcurrentModificationException</code> and quietly abandons the last element! <strong>So:</strong> never mutate a collection directly inside <code>for-each</code>; use <code>Iterator.remove()</code> or <code>list.removeIf(...)</code>.</p>
</div>
<h3>The chapter in one line</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lesson 11.1</span><span class="lz-t">Creational in JDK</span><span class="lz-d">Static Factory (<code>List.of</code>/<code>EnumSet</code>), 2 Builder shades (<code>StringBuilder</code> vs <code>HttpClient</code>), Flyweight (<code>IntegerCache</code> + JEP 390), 5 Singletons &amp; attacks.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 11.2</span><span class="lz-t">Structural &amp; Behavioural</span><span class="lz-d">Decorator vs Adapter vs Proxy, Iterator penultimate trap, Strategy, Template Method (<code>AbstractList</code>/AQS), Observer <code>Flow</code> API &amp; Command.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 11.3</span><span class="lz-t">Lab &amp; CTCache M11</span><span class="lz-d">VeloPay Gateway 3-ticket refactor + CTCache Milestone 11 integrating 9 JDK patterns cleanly without over-engineering.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 11.4</span><span class="lz-t">Chapter 11 Quiz</span><span class="lz-d">8 real-world scenario questions backed by 8 runnable JDK 21 programs and exact OpenJDK source proofs.</span></div>
</div>
<div class="callout warn">
<p><strong>Beyond the 8 questions — other Chapter 11 essentials to keep sharp:</strong></p>
<ul>
<li><strong><code>Runtime.getRuntime()</code> &amp; Spring DI vs GoF Singleton (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">11.1</a>):</strong> In bytecode, <code>java.lang.Runtime</code> is an Eager Singleton (<code>private static final Runtime currentRuntime</code>, <code>getRuntime()</code> is just <code>getstatic</code> + <code>areturn</code>). Inside a Spring Boot app, prefer a stateless Spring <em>singleton-scoped bean</em> managed by the DI container over a hand-rolled static GoF Singleton so unit tests can inject mocks cleanly.</li>
<li><strong><code>Collections.checkedList</code> &amp; <code>SubmissionPublisher</code> defaults (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">11.2</a>):</strong> Besides <code>unmodifiableList</code>, the JDK also ships Decorator <code>Collections.checkedList(list, String.class)</code> to stop raw-type heap pollution immediately at insertion time. For <code>Flow</code> API, remember <code>new SubmissionPublisher&lt;&gt;()</code> defaults to <code>ForkJoinPool.commonPool()</code> and <code>Flow.defaultBufferSize() = 256</code> — passing a dedicated bounded executor keeps slow subscribers from starving parallel streams or <code>CompletableFuture</code>!</li>
<li><strong>Node.js comparison &amp; avoiding "pattern addiction" (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-3-lab">11.3</a>, <a href="/courses/nodejs">Node.js</a>):</strong> In JavaScript/Node.js, functions are first-class values (so Express middleware plays Decorator/Chain-of-Responsibility and ES6 <code>new Proxy(target, handler)</code> intercepts property access dynamically without declaring Java interfaces). In modern Java 21, avoid writing 5 boilerplate classes when a lambda (Strategy/Command), a <code>record</code> (immutable value object), or a <code>sealed interface</code> solves the problem in 10 readable lines!</li>
</ul>
</div>
<h3>One shared question behind all eight</h3>
<p>Every question in Chapter 11 tests one practical architect habit: <strong>can you see past the pattern's textbook name to the exact runtime contract inside the JDK?</strong> Calling something "unmodifiable" does not make it an immutable snapshot; calling a wrapper "Proxy" does not intercept <code>this</code> self-calls or unwrap checked exceptions; calling an iterator "fail-fast" does not guard the penultimate removal; and calling <code>SubmissionPublisher.submit()</code> on a hot path does not stay non-blocking once the buffer fills.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Creational (11.1)</span><span class="lz-v">Hidden factory subtypes (<code>List12</code>/<code>RegularEnumSet</code>), mutable vs reusable Builders, <code>IntegerCache</code> Flyweight + JEP 390, Singleton vs Reflection/Deserialization/ClassLoader</span></div>
<div class="lz-layer"><span class="lz-k">Structural (11.2)</span><span class="lz-v">Decorator (<code>FilterInputStream</code>, live <code>unmodifiableList</code>) vs Adapter (<code>InputStreamReader</code>, <code>Arrays.asList</code>) vs Dynamic Proxy (unwrap, self-call, <code>invokeDefault</code>)</span></div>
<div class="lz-layer"><span class="lz-k">Behavioural (11.2)</span><span class="lz-v">Iterator (<code>ArrayList.Itr</code> penultimate skip), Strategy (<code>Comparator</code>, <code>RejectedExecutionHandler</code>), Template Method (<code>AbstractList</code>, AQS), Observer (<code>Flow</code>) &amp; Command</span></div>
<div class="lz-layer"><span class="lz-k">CTCache M11 (11.3)</span><span class="lz-v">Non-blocking <code>offer()</code> telemetry, default-deny RBAC proxy, <code>List.copyOf</code> config snapshot, clean shutdown &amp; pragmatic modern Java 21 simplicity</span></div>
</div>
<p>Below are the verification summaries and verbatim outputs for all eight questions (every program lives in <code>chay/jvc-11-4-quiz/</code>; re-run everything in a few seconds with <code>sh chay/jvc-11-4-quiz/chay.sh</code>). All outputs were captured on the author machine (OpenJDK 21.0.9, macOS arm64, 10 cores — your machine will differ on timings and thread-scheduled drop counts, while all JDK invariants stay identical).</p>
<p><strong>Question 1</strong> — Static Factory (<code>List.of</code>, <code>List.copyOf</code>, <code>EnumSet.noneOf</code>) and two Builder shades (<code>StringBuilder</code> vs <code>HttpClient.newBuilder()</code>). Source file: <code>chay/jvc-11-4-quiz/01-static-factory-va-builder.java</code></p>
<pre><code class="language-java">// 1a. Compare List.of(2 vs 3), List.copyOf(immutable vs ArrayList), and EnumSet.noneOf(3 vs 65 constants)
// 1b. Snapshot StringBuilder.toString() before append(), and count live SelectorManager threads for 3 HttpClients before/after close()</code></pre>
<div class="out">1a-list-factory: twoClass=List12 | threeClass=ListN | copyOfImmutableSameRef=true | copyOfMutableSameRef=false
1a-enumset-factory: small=RegularEnumSet | big=JumboEnumSet
1b-stringbuilder: snap1=order: | snap2=order:9901 | snap1Unchanged=true
1b-httpclient: selectorThreadsBeforeClose=3 | selectorThreadsAfterClose=0</div>
<p><code>List.copyOf(two)</code> returns the exact same <code>List12</code> reference (zero redundant copy), <code>EnumSet.noneOf</code> picks <code>RegularEnumSet</code> vs <code>JumboEnumSet</code> behind the scenes, <code>StringBuilder.toString()</code> copies bytes so <code>snap1</code> is untouched, and 3 unclosed <code>HttpClient</code>s hold 3 live <code>SelectorManager</code> threads until <code>close()</code>.</p>
<p><strong>Question 2</strong> — Flyweight <code>IntegerCache</code> vs <code>Long</code>/<code>Short</code> under default flags and <code>-XX:AutoBoxCacheMax=500</code>, cross-module lock collision on <code>Integer.valueOf(77)</code>, and JEP 390 <code>javac</code> warning blind spot. Source file: <code>chay/jvc-11-4-quiz/02-flyweight-va-jep390.java</code></p>
<pre><code class="language-java">// 2a. Compare Integer/Long/Short.valueOf(300) with == under default flags vs -XX:AutoBoxCacheMax=500
// 2b. billing-module locks Integer.valueOf(77) (140 ms) while inventory-module locks Object erasedLock = Integer.valueOf(77)
// 2c. Compile with: javac -Xlint:synchronization 02-flyweight-va-jep390.java</code></pre>
<div class="out">chay/jvc-11-4-quiz/02-flyweight-va-jep390.java:31: warning: [synchronization] attempt to synchronize on an instance of a value-based class
            synchronized (billingLock) {
            ^
1 warning
2a-cache: observedIntegerHigh=127 | int77Same=true | int300Same=false | long300Same=false | short300Same=false
2b-flyweight-lock-collision: inventoryBlockedMs=150 | sameMonitor=true
2a-cache: observedIntegerHigh=500 | int77Same=true | int300Same=true | long300Same=false | short300Same=false
2b-flyweight-lock-collision: inventoryBlockedMs=143 | sameMonitor=true</div>
<p>Only <code>IntegerCache</code> expands to <code>500</code> (<code>int300Same=true</code>, while <code>long300Same=false</code> and <code>short300Same=false</code>); both unrelated modules block on the exact same monitor (<code>inventoryBlockedMs=150</code> / <code>143</code> illustrative); and <code>javac</code> emits only <strong>1 warning</strong> (for <code>billingLock</code>), completely missing <code>erasedLock</code> typed as <code>Object</code>.</p>
<p><strong>Question 3</strong> — Singleton active use (JLS §12.4.1), Reflection &amp; Deserialization attacks on <code>NaiveHolderConfig</code> vs <code>EnumConfig</code>, two <code>URLClassLoader</code>s, and <code>javap -p -c</code> of <code>EnumConfig</code>. Source file: <code>chay/jvc-11-4-quiz/03-singleton-va-tan-cong.java</code></p>
<pre><code class="language-java">// 3a. Call static version() on EagerConfig, EnumConfig, NaiveHolderConfig before getInstance()
// 3b. Attack NaiveHolderConfig and EnumConfig via Reflection (setAccessible(true)) and ObjectInputStream deserialization
// 3c. Load EnumConfig through two URLClassLoaders (parent=null) and inspect javap -p -c</code></pre>
<div class="out">3a-after-version: eagerInit=true | enumInit=true | holderInit=false
3a-after-getInstance: holderInit=true
3b-naive-holder: reflSame=false | deserSame=false
3b-enum: reflBlocked=IllegalArgumentException: Cannot reflectively create enum objects | deserSame=true
3c-classloader: sameClass=false | sameInstance=false
final class Cau03SingletonVaTanCong$EnumConfig extends java.lang.Enum&lt;Cau03SingletonVaTanCong$EnumConfig&gt; {
  public static final Cau03SingletonVaTanCong$EnumConfig INSTANCE;</div>
<p>Calling <code>version()</code> initializes both <code>EagerConfig</code> and <code>EnumConfig</code> immediately (<code>static {}</code> constructs <code>INSTANCE</code>), leaving only <code>NaiveHolderConfig</code> lazy until <code>getInstance()</code>; <code>EnumConfig</code> resists both Reflection and Deserialization natively, yet two separate <code>URLClassLoader</code>s still create two distinct classes and instances.</p>
<p><strong>Question 4</strong> — I/O Decorator stack + <code>InputStreamReader</code> Adapter, <code>Collections.unmodifiableList</code> live view vs <code>List.copyOf</code> snapshot, and <code>Arrays.asList</code> Adapter. Source file: <code>chay/jvc-11-4-quiz/04-decorator-va-adapter.java</code></p>
<pre><code class="language-java">// 4a. Wrap ByteArray -&gt; GZIP -&gt; Buffered -&gt; ByteCountInputStream (Decorators) -&gt; InputStreamReader UTF-8 (Adapter)
// 4b. Mutate backing.add("ADMIN") and compare Collections.unmodifiableList(backing) vs List.copyOf(backing)
// 4c. Arrays.asList(rawArr): test set(0, "JP") on rawArr[0] and add("US")</code></pre>
<div class="out">4a-io-decorator-adapter: chars=23 | utf8Bytes=30 | gzipBytes=51 | exactMatch=true
4b-view-vs-snapshot: viewAdd=UnsupportedOperationException | liveViewAfterBackingMutated=[READ, WRITE, ADMIN] | snapshotAfterBackingMutated=[READ, WRITE]
4c-arrays-aslist: class=java.util.Arrays$ArrayList | rawArr0=JP | addErr=UnsupportedOperationException</div>
<p><code>InputStreamReader</code> translates 30 UTF-8 bytes to 23 chars; <code>liveView</code> exposes <code>ADMIN</code> immediately when <code>backing</code> mutates whereas <code>List.copyOf</code> stays <code>[READ, WRITE]</code>; and <code>Arrays.asList</code> writes straight through to <code>rawArr[0]=JP</code> while throwing <code>UnsupportedOperationException</code> on <code>add()</code>.</p>
<p><strong>Question 5</strong> — Three Dynamic Proxy traps: forgetting to unwrap <code>InvocationTargetException</code>, <code>this.reserveOne()</code> self-invocation bypass, and target-backed <code>method.invoke</code> vs targetless <code>InvocationHandler.invokeDefault</code> (JDK 16+). Source file: <code>chay/jvc-11-4-quiz/05-dynamic-proxy-bay.java</code></p>
<pre><code class="language-java">// 5a. buggyProxy does not unwrap InvocationTargetException -&gt; compare caught exception vs fixedProxy
// 5b. fixedProxy.bulkReserve("alice", 3) calls this.reserveOne() 3x inside RealTicketService -&gt; inspect interceptedMethods
// 5c. Compare fixedProxy.engineInfo() (method.invoke(real)) vs targetless stubProxy (InvocationHandler.invokeDefault)</code></pre>
<div class="out">5a-exception-wrap: buggy=UndeclaredThrowableException -&gt; InvocationTargetException | fixed=QuotaExceededException(quota=0 for overlimit)
5b-self-invocation: bulkReserve(3) interceptedMethods=[bulkReserve]
5c-default-method: targetBacked=RealTicketService/override | targetlessInvokeDefault=TicketService/default-interface</div>
<p>Unwrapping <code>InvocationTargetException</code> prevents <code>UndeclaredThrowableException</code>; <code>this.reserveOne()</code> inside <code>bulkReserve()</code> completely skips the proxy (only <code>[bulkReserve]</code> logged); and <code>method.invoke(real)</code> preserves <code>@Override</code> while <code>InvocationHandler.invokeDefault</code> runs the interface default body for targetless stubs.</p>
<p><strong>Question 6</strong> — <code>ArrayList.Itr</code> fail-fast penultimate-element silent skip vs <code>Iterator.remove()</code>, plus Strategy pattern via <code>Comparator</code> composition and hot-swapping <code>ThreadPoolExecutor</code>'s <code>RejectedExecutionHandler</code>. Source file: <code>chay/jvc-11-4-quiz/06-iterator-va-strategy.java</code></p>
<pre><code class="language-java">// 6a. for-each over ["S1","S2","S3"]: remove "S1" vs remove penultimate "S2" vs Iterator.remove()
// 6b. Sort jobs by priority DESC then tag ASC (nullsLast), and hot-swap AbortPolicy -&gt; CallerRunsPolicy on saturated pool</code></pre>
<div class="out">6a-iterator: removeFirstCME=true | removePenultCME=false | visitedPenult=[S1, S2] | safeVisited=[S1, S2, S3] | safeRemaining=[S1, S3]
6b-comparator-strategy: order=[J3, J2, J4, J1]
6b-pool-strategy: abortPolicy=RejectedExecutionException | callerRunsRanOn=main</div>
<p>Removing <code>"S1"</code> throws <code>ConcurrentModificationException</code>, whereas removing penultimate <code>"S2"</code> throws nothing (<code>false</code>) and silently skips <code>"S3"</code>! Both <code>Comparator</code> and <code>RejectedExecutionHandler</code> demonstrate cleanly swappable Strategy objects in the JDK.</p>
<p><strong>Question 7</strong> — Template Method (<code>AbstractList</code> &amp; AQS <code>TwoSlotGate</code>), Observer <code>Flow</code> API (JEP 266 <code>submit()</code> vs <code>offer()</code>), and Command/Adapter (<code>Executors.callable</code> → <code>RunnableAdapter</code> + <code>FutureTask</code>). Source file: <code>chay/jvc-11-4-quiz/07-template-flow-command.java</code></p>
<pre><code class="language-java">// 7a. StepRangeList extends AbstractList (get/size only) + TwoSlotGate extends AQS (tryAcquireShared/tryReleaseShared)
// 7b. SubmissionPublisher (buffer=2, single-thread executor) sending 8 items to 25 ms subscriber: submit() vs offer()
// 7c. Executors.callable(runnable, "DONE-OK") run inside FutureTask</code></pre>
<div class="out">7a-abstractlist: list=[10, 15, 20, 25] | indexOf20=2 | addErr=UnsupportedOperationException
7a-aqs-gate: peakActive=2 | finished=6/6
7b-flow-submit: delivered=8 | dropped=0 | publishBlockedMs=163
7b-flow-offer: delivered=3 | dropped=5 | sum=8 | publishMs=0 | defaultBuf=256
7c-command-adapter: adapterClass=RunnableAdapter | result=DONE-OK | sideEffect=1</div>
<p><code>AbstractList</code> and AQS lock down the reusable skeleton while subclasses fill tiny hooks; <code>submit()</code> applies blocking backpressure (<code>delivered=8, dropped=0, publishBlockedMs=163</code> illustrative) while <code>offer()</code> never stalls the publisher (<code>delivered=3, dropped=5, publishMs=0</code> illustrative); and <code>Executors.callable</code> adapts <code>Runnable</code> via <code>RunnableAdapter</code>.</p>
<p><strong>Question 8</strong> — Reviewing a CTCache Milestone 11 PR: hot-path <code>SubmissionPublisher.submit()</code> vs <code>offer()</code>, leaky proxy vs default-deny proxy on <code>batchPut()</code>, and live-view config leak vs <code>List.copyOf()</code>. Source file: <code>chay/jvc-11-4-quiz/08-ctcache-tich-hop-mau.java</code></p>
<pre><code class="language-java">// 8a. Hot SET path notifies slow 30 ms non-critical telemetry/audit sink via submit() vs offer()
// 8b. Leaky proxy checks only "put" (GUEST calls batchPut -&gt; this.put) vs default-deny proxy; unmodifiableList vs List.copyOf</code></pre>
<div class="out">8a-hotpath-audit: submitHotMs=115(delivered=6,dropped=0) | offerHotMs=0(delivered=2,dropped=4)
8b-proxy-and-config: leakyBatchWrote=hacked | defaultDeny=DENIED:batchPut | buggyView=[L1, ROGUE] | safeCopy=[L1]</div>
<p>All three PR bugs reproduce cleanly: <code>submit()</code> stalls the hot <code>SET</code> path (<code>115 ms</code> vs <code>0 ms</code> illustrative), checking only <code>"put"</code> lets <code>GUEST</code> write <code>"hacked"</code> through <code>batchPut()</code>, and <code>Collections.unmodifiableList</code> leaks <code>"ROGUE"</code> into the built config.</p>
<h3>At work &amp; what interviewers probe ("why?")</h3>
<div class="note-ct">
<p><strong>Four production &amp; security patterns behind Chapter 11:</strong></p>
<ul>
<li><strong>Deserialization gadget chains &amp; why <code>enum</code> / filters matter (Q3):</strong> In 2015, Chris Frohoff and Gabriel Lawrence demonstrated how unsafe Java deserialization could chain standard library / Apache Commons Collections classes into remote code execution — leading directly to <code>ObjectInputFilter</code> (JEP 290 in JDK 9, JEP 415 in JDK 17). Never deserialize untrusted byte streams, and prefer <code>enum</code> Singletons (or JSON/Protobuf) over <code>Serializable</code> hand-rolled singletons.</li>
<li><strong>Thread pile-up &amp; lost connection reuse from per-request <code>HttpClient.newHttpClient()</code> (Q1):</strong> Each new <code>HttpClient</code> allocates its own <code>SelectorManager</code> thread and connection pool (losing TCP/TLS connection reuse). That thread lives until <code>close()</code> or until GC collects an unreferenced, idle client — so creating a new client per request piles up threads under high load (<code>01-static-factory-va-builder.txt</code> measures 3 referenced unclosed clients holding 3 live <code>SelectorManager</code> threads until <code>close()</code>). Build ONE shared immutable <code>HttpClient</code> bean at startup and close it on shutdown.</li>
<li><strong>Silent authorization bypass &amp; swallowed domain errors in custom AOP/proxies (Q5 &amp; Q8):</strong> Writing a custom Dynamic Proxy that checks a whitelist of method names instead of default-deny — or forgets to unwrap <code>InvocationTargetException</code> — either lets internal <code>this.method()</code> calls bypass RBAC or breaks global exception handlers expecting domain exceptions.</li>
<li><strong>Slow audit/metrics sinks stalling the request hot path (Q7 &amp; Q8):</strong> Attaching a slow DB/HTTP subscriber to <code>SubmissionPublisher.submit()</code> blocks the hot request thread as soon as the buffer fills, and omitting a custom executor puts blocking work onto <code>ForkJoinPool.commonPool()</code>. Switching to <code>offer()</code> with a drop metric and a dedicated bounded executor is <strong>only valid for non-critical telemetry/metrics</strong>: mandatory security or compliance audit events that cannot be lost must be persisted durably (e.g. transactional outbox or durable message queue), accepting backpressure or rejecting the request rather than silently dropping events.</li>
</ul>
</div>
<h4>Inside JDK 21: five source-code proofs behind Q1, Q2, Q6 &amp; Q7</h4>
<p>Read the exact source lines inside <code>$JAVA_HOME/lib/src.zip</code> (OpenJDK 21.0.9) proving why <code>List.copyOf</code> skips copying immutable lists, why only <code>IntegerCache</code> reads <code>AutoBoxCacheMax</code>, why <code>ArrayList.Itr</code> misses penultimate removals, why AQS locks down its skeleton, and how <code>Executors</code> adapts <code>Runnable</code> to <code>Callable</code>:</p>
<pre><code class="language-java">// 1) Q1 — java.base/java/util/ImmutableCollections.java in $JAVA_HOME/lib/src.zip (OpenJDK 21.0.9, lines 168-176)
static &lt;E&gt; List&lt;E&gt; listCopy(Collection&lt;? extends E&gt; coll) {
    if (coll instanceof List12 || (coll instanceof ListN&lt;?&gt; c &amp;&amp; !c.allowNulls)) {
        return (List&lt;E&gt;)coll; // zero allocation when already an immutable List.of()
    } else if (coll.isEmpty()) {
        return List.of();
    } else {
        return (List&lt;E&gt;)List.of(coll.toArray());
    }
}

// 2) Q2 — java.base/java/lang/Integer.java in $JAVA_HOME/lib/src.zip (OpenJDK 21.0.9, lines 1019-1031)
int h = 127;
String integerCacheHighPropValue = VM.getSavedProperty("java.lang.Integer.IntegerCache.high");
if (integerCacheHighPropValue != null) {
    h = Math.max(parseInt(integerCacheHighPropValue), 127);
    h = Math.min(h, Integer.MAX_VALUE - (-low) - 1);
}
high = h; // only IntegerCache reads this property; Long/Short stay [-128, 127]

// 3) Q6 — java.base/java/util/ArrayList.java in $JAVA_HOME/lib/src.zip (OpenJDK 21.0.9, lines 1043-1050)
public boolean hasNext() {
    return cursor != size; // NO checkForComodification() here -&gt; penultimate remove exits silently!
}
public E next() {
    checkForComodification();
    ...
}

// 4) Q7 — java.base/java/util/concurrent/locks/AbstractQueuedSynchronizer.java in $JAVA_HOME/lib/src.zip (OpenJDK 21.0.9, lines 1022-1025 &amp; 1111-1114)
public final void acquire(int arg) {
    if (!tryAcquire(arg))
        acquire(null, arg, false, false, false, 0L);
}
public final void acquireShared(int arg) {
    if (tryAcquireShared(arg) &lt; 0)
        acquire(null, arg, true, false, false, 0L);
}

// 5) Q7 — java.base/java/util/concurrent/Executors.java in $JAVA_HOME/lib/src.zip (OpenJDK 21.0.9, lines 564-574)
private static final class RunnableAdapter&lt;T&gt; implements Callable&lt;T&gt; {
    private final Runnable task;
    private final T result;
    RunnableAdapter(Runnable task, T result) { this.task = task; this.result = result; }
    public T call() { task.run(); return result; }
}</code></pre>
<ul>
<li><strong>[Fresher] "Name three design patterns built straight into the JDK and explain the difference between Decorator and Adapter."</strong> — <em>Model answer:</em> Static Factory (<code>List.of</code>, <code>EnumSet.noneOf</code>), Decorator (<code>BufferedInputStream</code> wrapping <code>InputStream</code>), Adapter (<code>InputStreamReader</code>, <code>Arrays.asList</code>), Strategy (<code>Comparator</code>), Template Method (<code>AbstractList</code>, AQS). Decorator keeps the <em>same</em> interface to layer behavior (<code>InputStream → InputStream</code>), whereas Adapter translates between <em>different</em> interfaces (<code>InputStream → Reader</code> or array → fixed-size <code>List</code>). <em>Follow-up — "Why did <code>Collections.unmodifiableList(list)</code> still change when we added to <code>list</code>?":</em> Because it is a Decorator live view delegating to the backing list; use <code>List.copyOf(list)</code> when you need an independent unmodifiable snapshot (still shallow for mutable elements). <em>Common mistake:</em> Saying <code>unmodifiableList</code> copies elements or calling <code>InputStreamReader</code> a Decorator.</li>
<li><strong>[1–2 years] "Compare Initialization-on-Demand Holder vs <code>enum</code> Singleton — which one do you pick and can anything still create two instances?"</strong> — <em>Model answer:</em> Both are thread-safe via JLS §12.4.2 class initialization with zero lock overhead on reads. Holder is genuinely lazy even if callers invoke other static methods on the outer class, but a naive Holder is broken by Reflection and Deserialization unless guarded + <code>readResolve()</code>. <code>enum</code> resists Reflection (inside <code>Constructor.newInstance</code>) and Deserialization natively, though any active use of the enum initializes <code>INSTANCE</code> immediately and it cannot extend another superclass. Even an <code>enum</code> Singleton can have two instances if loaded by two separate <code>ClassLoader</code>s (e.g. plugin/webapp containers). <em>Follow-up — "Why shouldn't we write static GoF Singletons inside a Spring Boot service?":</em> They hide dependencies, hold global state across unit tests and resist mocking; let Spring manage a stateless singleton-scoped bean via constructor injection.</li>
<li><strong>[1–2 years] "We wrapped a service in a JDK Dynamic Proxy to enforce logging and RBAC, and two weird bugs appeared: callers got <code>UndeclaredThrowableException</code> and bulk calls skipped RBAC. Why?"</strong> — <em>Model answer:</em> (1) <code>method.invoke(target, args)</code> wraps target exceptions in checked <code>InvocationTargetException</code>; if the <code>InvocationHandler</code> does not catch it and <code>throw e.getCause()</code>, the generated proxy wraps the undeclared checked exception into <code>UndeclaredThrowableException</code>. (2) Bulk calls invoking <code>this.put()</code> inside the target bypass the proxy completely because <code>this</code> refers to the raw object, not the proxy. Fix with default-deny in the handler and extract batch coordination outside the target. <em>Follow-up — "How do you invoke an interface <code>default</code> method on a targetless proxy?":</em> Use <code>InvocationHandler.invokeDefault(proxy, method, args)</code> (JDK 16+) instead of <code>method.invoke(proxy, args)</code> which would recurse infinitely.</li>
<li><strong>[3–4 years] "Why did removing an item inside a <code>for-each</code> loop over an <code>ArrayList</code> silently skip an element instead of throwing <code>ConcurrentModificationException</code>?"</strong> — <em>Model answer:</em> <code>ArrayList.Itr.hasNext()</code> only checks <code>cursor != size</code> without calling <code>checkForComodification()</code>; the modCount check only runs inside <code>next()</code>. When the penultimate element is removed, <code>size</code> shrinks to equal <code>cursor</code>, so <code>hasNext()</code> returns <code>false</code> and the loop terminates cleanly without visiting the last element! Always use <code>Iterator.remove()</code> or <code>removeIf()</code> (and remember fail-fast is best-effort bug detection, never a concurrency guarantee).</li>
<li><strong>[3–4 years] "When wiring an audit or telemetry stream with Java 9+ <code>Flow</code> API (<code>SubmissionPublisher</code>) on a cache or API hot path, what production pitfalls must you design for?"</strong> — <em>Model answer:</em> First, <code>submit()</code> blocks the publisher thread whenever the slowest subscriber's bounded buffer (default <code>256</code>) fills — on a latency-sensitive hot path, use <code>offer()</code> with a drop counter so slow downstream sinks cannot stall user requests, <strong>but only for non-critical telemetry/metrics</strong>. Mandatory security or compliance audit logs that must never be lost cannot be silently dropped: persist them durably (transactional outbox or durable message queue), and accept backpressure or reject the request when downstream capacity is exhausted. Second, never rely on the no-arg <code>SubmissionPublisher()</code> constructor if subscribers do blocking I/O, because it runs on <code>ForkJoinPool.commonPool()</code>; inject a dedicated bounded executor and close both publisher and executor cleanly on shutdown. <em>Follow-up — "Why was <code>java.util.Observable</code> deprecated in JDK 9?":</em> No backpressure, not generic/type-safe, forced inheritance (class instead of interface), synchronous notification on the caller thread, unspecified notification order, and <code>setChanged()</code> is <code>protected</code> (blocking composition).</li>
</ul>
<p>Finished Chapter 11? Continue to <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">Chapter 12 (Lesson 12.1 — Measuring Performance Correctly: JMH, Percentiles &amp; Little's Law)</a> to measure and diagnose real JVM systems in production.</p>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — List.of &amp; List.copyOf</span><span class="lc-sub">Official contract for unmodifiable collection static factories and zero-copy behavior when copying already-immutable lists.</span></span>
</a>
<a class="link-card" href="https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/lang/Integer.java" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OpenJDK Source — java.lang.Integer</span><span class="lc-sub">Real IntegerCache Flyweight implementation reading java.lang.Integer.IntegerCache.high and valueOf(int).</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">JLS SE 21, Chapter 12 — Execution (Class Initialization §12.4)</span><span class="lc-sub">Exact active-use triggers (§12.4.1) and thread-safe class initialization guarantees (§12.4.2) behind Holder and Enum Singletons.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/Proxy.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.lang.reflect.Proxy</span><span class="lc-sub">Dynamic Proxy contract, UndeclaredThrowableException wrapping rules, and InvocationHandler.invokeDefault.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/AbstractQueuedSynchronizer.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — AbstractQueuedSynchronizer</span><span class="lc-sub">The JDK's flagship Template Method framework separating final queue/parking logic from tryAcquire/tryRelease hooks.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/266" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JEP 266: More Concurrency Updates (Flow API)</span><span class="lc-sub">Design of java.util.concurrent.Flow Reactive Streams interfaces and SubmissionPublisher backpressure.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Bài 11.4 · Kiểm tra</span>
<h2>Tám câu hỏi: bạn có nhận ra các mẫu thiết kế trong mã nguồn JDK và tránh được bẫy ngầm lúc chạy?</h2>
<p class="lead">Bài kiểm tra 8 câu này đánh giá khả năng đọc và áp dụng đúng các mẫu khởi tạo, cấu trúc và hành vi ngay trong JDK ở Chương 11. Hãy tự đoán đáp án trước rồi đối chiếu với các chương trình chạy thật trên OpenJDK 21 bên dưới:</p>
<ul>
<li><strong>11.1 Mẫu khởi tạo:</strong> Static Factory (<code>List.of</code>, <code>List.copyOf</code>, <code>EnumSet</code>), hai sắc thái Builder (<code>StringBuilder</code> so với <code>HttpClient.newBuilder()</code>), Flyweight (<code>IntegerCache</code>, <code>-XX:AutoBoxCacheMax</code>, JEP 390), và 5 cách viết Singleton trước Reflection, Deserialization và ClassLoader.</li>
<li><strong>11.2 Mẫu cấu trúc &amp; hành vi:</strong> Decorator (<code>FilterInputStream</code>, góc nhìn sống <code>Collections.unmodifiableList</code>) so với Adapter (<code>InputStreamReader</code>, <code>Arrays.asList</code>), Dynamic Proxy (<code>InvocationTargetException</code>, tự gọi <code>this</code>, <code>invokeDefault</code>), bẫy phần tử áp chót của Iterator, Strategy (<code>Comparator</code>, <code>RejectedExecutionHandler</code>), Template Method (<code>AbstractList</code>, AQS), Observer (<code>Flow</code> API JEP 266) và Command (<code>RunnableAdapter</code>, <code>FutureTask</code>).</li>
<li><strong>11.3 Lab &amp; CTCache Mốc 11:</strong> Soát PR tích hợp mẫu vào CTCache Mốc 11 (<code>Flow.offer()</code> so với <code>submit()</code> trên đường nóng, proxy mặc định từ chối, ảnh chụp cấu hình, và tránh "nghiện mẫu").</li>
</ul>
<div class="callout ok"><p>↪ Đã học ở mức nhập môn / Spring tại <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-n2-1-solid">PRO192 N2.1</a>, <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs4-on">PRO192 CS.4</a>, <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs7-on">PRO192 CS.7</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-3-5-proxy-aop">Spring Boot 3.5</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">Interview Prep 4.5</a>: 5 nguyên tắc SOLID nền, bài tập mẫu GoF cơ bản và proxy CGLIB <code>@Transactional</code> trong Spring. Bài kiểm tra này chỉ xoáy sâu vào phần mã nguồn JDK 21, bẫy thực thi tinh vi và đánh đổi tích hợp của Chương 11.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi giải thích được vì sao <code>List.copyOf(List.of("a","b"))</code> trả đúng cùng tham chiếu (<code>ImmutableCollections.listCopy</code>), vì sao <code>EnumSet.noneOf</code> chọn <code>RegularEnumSet</code> so với <code>JumboEnumSet</code>, và khác biệt giữa <code>StringBuilder</code> với <code>HttpClient.newBuilder()</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">bài 11.1</a>).</li>
<li>Tôi đoán được <code>-XX:AutoBoxCacheMax=500</code> chỉ đổi <code>IntegerCache</code> (không đổi <code>Long</code>/<code>Short</code>), giải thích được vì sao khoá trên <code>Integer.valueOf(77)</code> làm hai mô-đun không liên quan chặn nhau, và chỉ ra điểm mù của <code>javac</code> JEP 390 khi ép kiểu tĩnh thành <code>Object</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">bài 11.1</a>).</li>
<li>Tôi so sánh được Eager, <code>enum</code> và Holder Singleton theo quy tắc active use (JLS §12.4.1), phòng thủ được trước Reflection và Deserialization (<code>readResolve</code> so với <code>enum</code>), và giải thích được vì sao hai <code>URLClassLoader</code> vẫn tạo ra hai thực thể riêng (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">bài 11.1</a>).</li>
<li>Tôi phân biệt được Decorator (giữ giao diện: <code>FilterInputStream</code>, góc nhìn sống <code>Collections.unmodifiableList</code>) với Adapter (đổi giao diện: <code>InputStreamReader</code>, <code>Arrays.asList</code>) và với Dynamic Proxy (kiểm soát truy cập, bẫy bọc <code>InvocationTargetException</code> → <code>UndeclaredThrowableException</code>, bẫy tự gọi <code>this.method()</code>) (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">bài 11.2</a>).</li>
<li>Tôi lần ra được vì sao xoá phần tử áp chót của <code>ArrayList</code> trong <code>for-each</code> không ném <code>ConcurrentModificationException</code> mà âm thầm bỏ sót phần tử cuối (<code>ArrayList.Itr.hasNext()</code>), ghép được <code>Comparator</code> nhiều khoá kèm <code>nullsLast</code>, và đổi nóng được <code>RejectedExecutionHandler</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">bài 11.2</a>).</li>
<li>Tôi cài đặt đúng Template Method (<code>AbstractList</code>, <code>AbstractQueuedSynchronizer</code> đặt <code>acquire()</code> trước <code>try/finally</code>), chọn đúng <code>SubmissionPublisher.submit()</code> so với <code>offer()</code> cho áp lực ngược <code>Flow</code>, đọc được <code>Executors$RunnableAdapter</code>, và soát được PR CTCache Mốc 11 mà không lạm dụng mẫu (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">11.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-3-lab">11.3</a>).</li>
</ul>
<div class="kv-grid">
<div class="kv"><span class="k">Static Factory Method (hàm tạo tĩnh)</span><span class="v">Hàm tĩnh có tên rõ (<code>List.of</code>, <code>EnumSet.noneOf</code>, <code>Integer.valueOf</code>) được phép trả lớp con kín hoặc tái dùng đối tượng có sẵn (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">bài 11.1</a>).</span></div>
<div class="kv"><span class="k">Flyweight (dùng chung đối tượng nhẹ) &amp; JEP 390</span><span class="v">Chia sẻ trạng thái bất biến (<code>IntegerCache</code>) để tiết kiệm heap — khiến khoá trên lớp bao trở thành bẫy nghẽn toàn JVM bị JDK 16 JEP 390 cảnh báo (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">bài 11.1</a>).</span></div>
<div class="kv"><span class="k">Live View (góc nhìn sống) vs Snapshot (ảnh chụp)</span><span class="v"><code>Collections.unmodifiableList</code> là Decorator nhìn thẳng vào danh sách gốc (sửa gốc là lộ), còn <code>List.copyOf</code> chụp bản bất biến độc lập (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">bài 11.2</a>).</span></div>
<div class="kv"><span class="k">Self-Invocation Bypass (đi tắt do tự gọi)</span><span class="v">Gọi <code>this.otherMethod()</code> bên trong đối tượng đích sẽ chạy thẳng vào đối tượng thật và bỏ qua hoàn toàn <code>InvocationHandler</code> của proxy (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">bài 11.2</a>).</span></div>
<div class="kv"><span class="k">Template Method (phương thức khuôn mẫu — AQS)</span><span class="v">Bộ khung <code>final</code> (<code>acquire</code>/<code>acquireShared</code>) lo toàn bộ hàng đợi và đỗ luồng, lớp con chỉ ghi đè móc nhỏ (<code>tryAcquire</code>/<code>tryAcquireShared</code>) (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">bài 11.2</a>).</span></div>
<div class="kv"><span class="k">Backpressure (áp lực ngược — Flow API)</span><span class="v">Cơ chế kéo theo nhu cầu Reactive Streams (<code>Subscription.request(n)</code>, JEP 266): <code>submit()</code> phanh luồng phát còn <code>offer()</code> bỏ mục tràn không chặn (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">bài 11.2</a>).</span></div>
</div>
<p>Thời gian 12 phút, 8 câu, mỗi câu 1 điểm. Hãy nhắm 7/8; nếu được từ 6 điểm trở xuống, mở lại bài được nêu trong lời giải từng câu sai, chạy lại <code>sh chay/jvc-11-4-quiz/chay.sh</code> và đối chiếu từng dòng output thật với các đoạn mã nguồn JDK 21 bên dưới.</p>
<h3>Câu nào kiểm bài nào</h3>
<table>
<thead><tr><th>Câu</th><th>Bài</th><th>Chủ đề</th></tr></thead>
<tbody>
<tr><td>1</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">11.1</a></td><td>Static Factory (<code>List.of</code>, <code>List.copyOf</code>, <code>EnumSet.noneOf</code>) &amp; hai sắc thái Builder (<code>StringBuilder</code> so với <code>HttpClient.newBuilder()</code>)</td></tr>
<tr><td>2</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">11.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-3-lab">11.3</a></td><td>Flyweight <code>IntegerCache</code> so với <code>Long</code>/<code>Short</code> dưới <code>-XX:AutoBoxCacheMax=500</code>, đụng độ khoá chéo mô-đun &amp; điểm mù JEP 390 khi ép kiểu <code>Object</code></td></tr>
<tr><td>3</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">11.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-3-lab">11.3</a></td><td>Singleton active use (JLS §12.4.1 Eager/Enum so với Holder), tấn công Reflection &amp; Deserialization, và hai <code>URLClassLoader</code></td></tr>
<tr><td>4</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">11.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-3-lab">11.3</a></td><td>Chồng Decorator I/O &amp; góc nhìn sống <code>Collections.unmodifiableList</code> so với ảnh chụp <code>List.copyOf</code> và Adapter (<code>InputStreamReader</code>, <code>Arrays.asList</code>)</td></tr>
<tr><td>5</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">11.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-3-lab">11.3</a></td><td>Ba bẫy Dynamic Proxy: <code>InvocationTargetException</code> → <code>UndeclaredThrowableException</code>, đi tắt tự gọi <code>this.reserveOne()</code>, và <code>InvocationHandler.invokeDefault</code> (JDK 16+)</td></tr>
<tr><td>6</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">11.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-3-lab">11.3</a></td><td>Bẫy Iterator fail-fast bỏ sót phần tử cuối khi xoá phần tử áp chót (<code>ArrayList.Itr.hasNext()</code>) &amp; Strategy (<code>Comparator</code> + đổi nóng <code>RejectedExecutionHandler</code>)</td></tr>
<tr><td>7</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">11.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-3-lab">11.3</a></td><td>Template Method (<code>AbstractList</code> &amp; AQS <code>final acquireShared</code>), Observer <code>Flow</code> API (JEP 266 <code>submit()</code> so với <code>offer()</code>) &amp; Command (<code>Executors$RunnableAdapter</code>, <code>FutureTask</code>)</td></tr>
<tr><td>8</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-3-lab">11.3</a></td><td>Soát PR &amp; tích hợp CTCache Mốc 11: <code>submit()</code> làm nghẽn đường nóng <code>SET</code>, vượt rào RBAC qua <code>batchPut()</code>, và rò rỉ cấu hình do góc nhìn sống</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de">
<p><strong>Bẫy — ba câu hay sai nhất ở Chương 11 (Câu 2, Câu 5 &amp; Câu 6):</strong></p>
<p><strong>1. Khoá trên Flyweight bị giấu sau kiểu <code>Object</code> (Câu 2):</strong> Khoá <code>synchronized</code> trên <code>Integer.valueOf(77)</code> giống như móc ổ khoá riêng của công ty bạn vào ngăn tủ công cộng số 77 ở nhà ga: mô-đun khác không hề quen biết nhưng cũng khoá số 77 sẽ phải đứng chờ trước đúng một cánh cửa. Tệ hơn, nếu hàm tiện ích nhận tham số kiểu <code>Object lock</code>, trình biên dịch <code>javac</code> im lặng (<strong>0</strong> cảnh báo JEP 390) dù lúc chạy nó vẫn là <code>Integer</code> trong kho đệm. <strong>Cách tránh:</strong> luôn khoá trên <code>private final Object lock = new Object();</code> (hoặc <code>ReentrantLock</code>) và bật <code>-XX:+UnlockDiagnosticVMOptions -XX:DiagnoseSyncOnValueBasedClasses=2</code> khi chạy kiểm thử.</p>
<p><strong>2. Tưởng gắn Dynamic Proxy là mọi hàm đều được bảo vệ (Câu 5 &amp; Câu 8):</strong> JDK Dynamic Proxy giống anh bảo vệ đứng ở cổng chính toà nhà: nếu khách đi vào cửa phụ không bị kiểm (<code>batchPut()</code>) rồi đi thẳng hành lang nội bộ (<code>this.put()</code>), bảo vệ ở cổng chính không bao giờ hay biết! Thêm nữa, quên bóc <code>InvocationTargetException</code> sẽ biến ngoại lệ nghiệp vụ gọn gàng thành <code>UndeclaredThrowableException</code> làm vỡ khối <code>catch</code> của bên gọi. <strong>Cách tránh:</strong> áp nguyên tắc mặc định từ chối (default-deny) trong proxy, luôn bóc <code>e.getCause()</code>, và tách hàm điều phối lô ra ngoài đối tượng đích.</p>
<p><strong>3. Tin rằng <code>for-each</code> fail-fast luôn bắt được mọi lệnh <code>list.remove()</code> (Câu 6):</strong> <code>ArrayList.Itr.hasNext()</code> chỉ kiểm đúng <code>cursor != size</code> — giống tài xế xe buýt chỉ đếm ghế trống mà không đối chiếu danh sách hành khách có bị sửa lén hay chưa. Khi xoá phần tử áp chót, <code>size</code> tụt xuống bằng đúng <code>cursor</code> nên vòng lặp kết thúc êm ru, <strong>không</strong> ném <code>ConcurrentModificationException</code> và âm thầm bỏ rơi phần tử cuối! <strong>Cách tránh:</strong> không bao giờ gọi <code>list.remove()</code> trong <code>for-each</code>; dùng <code>Iterator.remove()</code> hoặc <code>list.removeIf(...)</code>.</p>
</div>
<h3>Mạch chương trong một dòng</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bài 11.1</span><span class="lz-t">Mẫu khởi tạo JDK</span><span class="lz-d">Static Factory (<code>List.of</code>/<code>EnumSet</code>), 2 sắc thái Builder (<code>StringBuilder</code> vs <code>HttpClient</code>), Flyweight (<code>IntegerCache</code> + JEP 390), 5 Singleton &amp; tấn công.</span></div>
<div class="lz-step"><span class="lz-k">Bài 11.2</span><span class="lz-t">Cấu trúc &amp; hành vi</span><span class="lz-d">Decorator vs Adapter vs Proxy, bẫy áp chót Iterator, Strategy, Template Method (<code>AbstractList</code>/AQS), Observer <code>Flow</code> API &amp; Command.</span></div>
<div class="lz-step"><span class="lz-k">Bài 11.3</span><span class="lz-t">Lab &amp; CTCache M11</span><span class="lz-d">Tái cấu trúc 3 phiếu VeloPay Gateway + CTCache Mốc 11 tích hợp 9 mẫu JDK gọn gàng, không lạm dụng mẫu.</span></div>
<div class="lz-step"><span class="lz-k">Bài 11.4</span><span class="lz-t">Kiểm tra Chương 11</span><span class="lz-d">8 câu tình huống thực tế có 8 chương trình chạy thật trên JDK 21 và trích dẫn thẳng mã nguồn OpenJDK.</span></div>
</div>
<div class="callout warn">
<p><strong>Ôn thêm ngoài 8 câu — những ý quan trọng khác của Chương 11 cần giữ sắc:</strong></p>
<ul>
<li><strong><code>Runtime.getRuntime()</code> &amp; Spring DI so với GoF Singleton (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-1-pattern-khoi-tao">11.1</a>):</strong> Nhìn bytecode sẽ thấy <code>java.lang.Runtime</code> là Eager Singleton (<code>private static final Runtime currentRuntime</code>, hàm <code>getRuntime()</code> chỉ có <code>getstatic</code> + <code>areturn</code>). Khi viết ứng dụng Spring Boot, hãy ưu tiên <em>singleton bean</em> không trạng thái do DI container quản lý thay vì tự viết Singleton tĩnh theo kiểu GoF để dễ tiêm mock khi viết unit test.</li>
<li><strong><code>Collections.checkedList</code> &amp; mặc định của <code>SubmissionPublisher</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-2-pattern-cau-truc-hanh-vi">11.2</a>):</strong> Ngoài <code>unmodifiableList</code>, JDK còn có Decorator <code>Collections.checkedList(list, String.class)</code> chặn ngay lỗi heap pollution từ kiểu raw ngay lúc chèn. Với <code>Flow</code> API, nhớ rằng <code>new SubmissionPublisher&lt;&gt;()</code> mặc định chạy trên <code>ForkJoinPool.commonPool()</code> và đệm <code>Flow.defaultBufferSize() = 256</code> — luôn truyền executor riêng có giới hạn để subscriber chậm không làm đói parallel stream hay <code>CompletableFuture</code>!</li>
<li><strong>So với Node.js &amp; tránh "nghiện mẫu" (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-11-3-lab">11.3</a>, <a href="/courses/nodejs">Node.js</a>):</strong> Ở JavaScript/Node.js, hàm là giá trị bậc nhất (nên middleware Express đóng vai Decorator/Chain-of-Responsibility còn <code>new Proxy(target, handler)</code> của ES6 chặn thuộc tính động mà không cần khai báo interface Java). Ở Java 21 hiện đại, đừng vẽ ra 5 lớp cầu kỳ khi một lambda (Strategy/Command), một <code>record</code> (đối tượng giá trị bất biến) hoặc một <code>sealed interface</code> giải quyết gọn trong 10 dòng dễ đọc!</li>
</ul>
</div>
<h3>Một câu hỏi chung đứng sau cả tám câu</h3>
<p>Cả 8 câu của Chương 11 cùng rèn một phản xạ của kỹ sư có kinh nghiệm: <strong>bạn có nhìn xuyên qua tên mẫu thiết kế trong sách giáo khoa để thấy đúng bản hợp đồng lúc chạy bên trong JDK không?</strong> Mang tên "unmodifiable" không có nghĩa là ảnh chụp bất biến; gắn vỏ "Proxy" không tự chặn lời gọi <code>this</code> nội bộ hay tự bóc ngoại lệ checked; mang nhãn "fail-fast" không tự chặn lỗi xoá phần tử áp chót; và gọi <code>SubmissionPublisher.submit()</code> trên đường nóng không hề phi-chặn một khi đệm bị đầy.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Khởi tạo (11.1)</span><span class="lz-v">Lớp kín sau factory (<code>List12</code>/<code>RegularEnumSet</code>), Builder tích luỹ vs tái dùng, Flyweight <code>IntegerCache</code> + JEP 390, Singleton trước Reflection/Deserialization/ClassLoader</span></div>
<div class="lz-layer"><span class="lz-k">Cấu trúc (11.2)</span><span class="lz-v">Decorator (<code>FilterInputStream</code>, góc nhìn sống <code>unmodifiableList</code>) vs Adapter (<code>InputStreamReader</code>, <code>Arrays.asList</code>) vs Dynamic Proxy (bóc lỗi, tự gọi, <code>invokeDefault</code>)</span></div>
<div class="lz-layer"><span class="lz-k">Hành vi (11.2)</span><span class="lz-v">Iterator (<code>ArrayList.Itr</code> bỏ sót áp chót), Strategy (<code>Comparator</code>, <code>RejectedExecutionHandler</code>), Template Method (<code>AbstractList</code>, AQS), Observer (<code>Flow</code>) &amp; Command</span></div>
<div class="lz-layer"><span class="lz-k">CTCache M11 (11.3)</span><span class="lz-v">Ghi telemetry không cốt lõi bằng <code>offer()</code>, proxy RBAC mặc định từ chối, ảnh chụp cấu hình <code>List.copyOf</code>, tắt sạch tài nguyên &amp; giữ mã Java 21 gọn gàng</span></div>
</div>
<p>Dưới đây là tóm tắt kiểm chứng và output chép nguyên văn cho cả tám câu (mọi chương trình nằm trong <code>chay/jvc-11-4-quiz/</code>; chạy lại trọn bộ chỉ trong vài giây bằng <code>sh chay/jvc-11-4-quiz/chay.sh</code>). Mọi số đo dưới đây đều đo trên máy soạn (OpenJDK 21.0.9, macOS arm64, 10 lõi — máy bạn sẽ khác ở mili giây và số mục bị bỏ phụ thuộc lịch luồng, còn mọi quy luật của JDK luôn giữ nguyên).</p>
<p><strong>Câu 1</strong> — Static Factory (<code>List.of</code>, <code>List.copyOf</code>, <code>EnumSet.noneOf</code>) và hai sắc thái Builder (<code>StringBuilder</code> so với <code>HttpClient.newBuilder()</code>). Tệp nguồn: <code>chay/jvc-11-4-quiz/01-static-factory-va-builder.java</code></p>
<pre><code class="language-java">// 1a. So sánh List.of(2 vs 3), List.copyOf(bất biến vs ArrayList), và EnumSet.noneOf(3 vs 65 hằng)
// 1b. Chụp StringBuilder.toString() trước append(), và đếm luồng SelectorManager sống của 3 HttpClient trước/sau close()</code></pre>
<div class="out">1a-list-factory: twoClass=List12 | threeClass=ListN | copyOfImmutableSameRef=true | copyOfMutableSameRef=false
1a-enumset-factory: small=RegularEnumSet | big=JumboEnumSet
1b-stringbuilder: snap1=order: | snap2=order:9901 | snap1Unchanged=true
1b-httpclient: selectorThreadsBeforeClose=3 | selectorThreadsAfterClose=0</div>
<p><code>List.copyOf(two)</code> trả đúng cùng tham chiếu <code>List12</code> (không cấp phát thừa), <code>EnumSet.noneOf</code> tự chọn ngầm <code>RegularEnumSet</code> so với <code>JumboEnumSet</code>, <code>StringBuilder.toString()</code> sao chép mảng byte nên <code>snap1</code> không đổi, và 3 <code>HttpClient</code> chưa đóng giữ 3 luồng <code>SelectorManager</code> sống tới khi gọi <code>close()</code>.</p>
<p><strong>Câu 2</strong> — Flyweight <code>IntegerCache</code> so với <code>Long</code>/<code>Short</code> dưới cờ mặc định và <code>-XX:AutoBoxCacheMax=500</code>, đụng độ khoá chéo mô-đun trên <code>Integer.valueOf(77)</code>, và điểm mù cảnh báo <code>javac</code> JEP 390. Tệp nguồn: <code>chay/jvc-11-4-quiz/02-flyweight-va-jep390.java</code></p>
<pre><code class="language-java">// 2a. So sánh Integer/Long/Short.valueOf(300) bằng == dưới cờ mặc định so với -XX:AutoBoxCacheMax=500
// 2b. billing-module khoá Integer.valueOf(77) (140 ms) trong khi inventory-module khoá Object erasedLock = Integer.valueOf(77)
// 2c. Biên dịch với: javac -Xlint:synchronization 02-flyweight-va-jep390.java</code></pre>
<div class="out">chay/jvc-11-4-quiz/02-flyweight-va-jep390.java:31: warning: [synchronization] attempt to synchronize on an instance of a value-based class
            synchronized (billingLock) {
            ^
1 warning
2a-cache: observedIntegerHigh=127 | int77Same=true | int300Same=false | long300Same=false | short300Same=false
2b-flyweight-lock-collision: inventoryBlockedMs=150 | sameMonitor=true
2a-cache: observedIntegerHigh=500 | int77Same=true | int300Same=true | long300Same=false | short300Same=false
2b-flyweight-lock-collision: inventoryBlockedMs=143 | sameMonitor=true</div>
<p>Chỉ <code>IntegerCache</code> mở lên <code>500</code> (<code>int300Same=true</code>, còn <code>long300Same=false</code> và <code>short300Same=false</code>); hai mô-đun hoàn toàn tách biệt bị ép xếp hàng trên cùng monitor (minh hoạ <code>inventoryBlockedMs=150</code> / <code>143</code>); và <code>javac</code> chỉ phát đúng <strong>1 cảnh báo</strong> (cho <code>billingLock</code>), bỏ lọt hoàn toàn <code>erasedLock</code> mang kiểu tĩnh <code>Object</code>.</p>
<p><strong>Câu 3</strong> — Quy tắc active use của Singleton (JLS §12.4.1), tấn công Reflection &amp; Deserialization lên <code>NaiveHolderConfig</code> so với <code>EnumConfig</code>, hai <code>URLClassLoader</code>, và <code>javap -p -c</code> của <code>EnumConfig</code>. Tệp nguồn: <code>chay/jvc-11-4-quiz/03-singleton-va-tan-cong.java</code></p>
<pre><code class="language-java">// 3a. Gọi hàm tĩnh version() trên EagerConfig, EnumConfig, NaiveHolderConfig trước khi gọi getInstance()
// 3b. Tấn công NaiveHolderConfig và EnumConfig bằng Reflection (setAccessible(true)) và giải tuần tự ObjectInputStream
// 3c. Nạp EnumConfig qua hai URLClassLoader (parent=null) và soi bytecode javap -p -c</code></pre>
<div class="out">3a-after-version: eagerInit=true | enumInit=true | holderInit=false
3a-after-getInstance: holderInit=true
3b-naive-holder: reflSame=false | deserSame=false
3b-enum: reflBlocked=IllegalArgumentException: Cannot reflectively create enum objects | deserSame=true
3c-classloader: sameClass=false | sameInstance=false
final class Cau03SingletonVaTanCong$EnumConfig extends java.lang.Enum&lt;Cau03SingletonVaTanCong$EnumConfig&gt; {
  public static final Cau03SingletonVaTanCong$EnumConfig INSTANCE;</div>
<p>Gọi <code>version()</code> kích hoạt khởi tạo ngay cả <code>EagerConfig</code> lẫn <code>EnumConfig</code> (khối <code>static {}</code> dựng sẵn <code>INSTANCE</code>), chỉ <code>NaiveHolderConfig</code> giữ lười tới khi gọi <code>getInstance()</code>; <code>EnumConfig</code> tự chống được cả Reflection lẫn Deserialization, nhưng hai <code>URLClassLoader</code> độc lập vẫn sinh hai lớp và hai thực thể tách biệt.</p>
<p><strong>Câu 4</strong> — Chồng Decorator I/O + Adapter <code>InputStreamReader</code>, góc nhìn sống <code>Collections.unmodifiableList</code> so với ảnh chụp <code>List.copyOf</code>, và Adapter <code>Arrays.asList</code>. Tệp nguồn: <code>chay/jvc-11-4-quiz/04-decorator-va-adapter.java</code></p>
<pre><code class="language-java">// 4a. Bọc ByteArray -&gt; GZIP -&gt; Buffered -&gt; ByteCountInputStream (Decorator) -&gt; InputStreamReader UTF-8 (Adapter)
// 4b. Gọi backing.add("ADMIN") và so Collections.unmodifiableList(backing) với List.copyOf(backing)
// 4c. Arrays.asList(rawArr): kiểm tra set(0, "JP") lên rawArr[0] và gọi add("US")</code></pre>
<div class="out">4a-io-decorator-adapter: chars=23 | utf8Bytes=30 | gzipBytes=51 | exactMatch=true
4b-view-vs-snapshot: viewAdd=UnsupportedOperationException | liveViewAfterBackingMutated=[READ, WRITE, ADMIN] | snapshotAfterBackingMutated=[READ, WRITE]
4c-arrays-aslist: class=java.util.Arrays$ArrayList | rawArr0=JP | addErr=UnsupportedOperationException</div>
<p><code>InputStreamReader</code> chuyển 30 byte UTF-8 thành 23 ký tự; <code>liveView</code> lộ ngay <code>ADMIN</code> khi <code>backing</code> đổi trong khi <code>List.copyOf</code> giữ nguyên <code>[READ, WRITE]</code>; và <code>Arrays.asList</code> ghi thẳng xuống <code>rawArr[0]=JP</code> nhưng ném <code>UnsupportedOperationException</code> khi gọi <code>add()</code>.</p>
<p><strong>Câu 5</strong> — Ba bẫy Dynamic Proxy: quên bóc <code>InvocationTargetException</code>, đi tắt do tự gọi <code>this.reserveOne()</code>, và so sánh <code>method.invoke(real)</code> với <code>InvocationHandler.invokeDefault</code> (JDK 16+) cho stub không đích. Tệp nguồn: <code>chay/jvc-11-4-quiz/05-dynamic-proxy-bay.java</code></p>
<pre><code class="language-java">// 5a. buggyProxy không bóc InvocationTargetException -&gt; đối chiếu ngoại lệ bắt được với fixedProxy
// 5b. fixedProxy.bulkReserve("alice", 3) gọi this.reserveOne() 3 lần trong RealTicketService -&gt; xem interceptedMethods
// 5c. Đối chiếu fixedProxy.engineInfo() (method.invoke(real)) với stubProxy không đích (InvocationHandler.invokeDefault)</code></pre>
<div class="out">5a-exception-wrap: buggy=UndeclaredThrowableException -&gt; InvocationTargetException | fixed=QuotaExceededException(quota=0 for overlimit)
5b-self-invocation: bulkReserve(3) interceptedMethods=[bulkReserve]
5c-default-method: targetBacked=RealTicketService/override | targetlessInvokeDefault=TicketService/default-interface</div>
<p>Bóc <code>InvocationTargetException</code> giúp tránh rò <code>UndeclaredThrowableException</code>; lời gọi <code>this.reserveOne()</code> trong <code>bulkReserve()</code> đi tắt hoàn toàn khỏi proxy (chỉ ghi nhận <code>[bulkReserve]</code>); và <code>method.invoke(real)</code> giữ đúng <code>@Override</code> còn <code>InvocationHandler.invokeDefault</code> chạy thân mặc định của interface cho proxy không đích.</p>
<p><strong>Câu 6</strong> — Bẫy bỏ sót phần tử cuối khi xoá phần tử áp chót trên <code>ArrayList.Itr</code> so với <code>Iterator.remove()</code>, cộng mẫu Strategy qua ghép <code>Comparator</code> và đổi nóng <code>RejectedExecutionHandler</code> trên <code>ThreadPoolExecutor</code>. Tệp nguồn: <code>chay/jvc-11-4-quiz/06-iterator-va-strategy.java</code></p>
<pre><code class="language-java">// 6a. for-each trên ["S1","S2","S3"]: xoá "S1" so với xoá phần tử áp chót "S2" và Iterator.remove()
// 6b. Sắp job theo priority giảm dần rồi tag tăng dần (nullsLast), và đổi nóng AbortPolicy -&gt; CallerRunsPolicy trên pool đầy</code></pre>
<div class="out">6a-iterator: removeFirstCME=true | removePenultCME=false | visitedPenult=[S1, S2] | safeVisited=[S1, S2, S3] | safeRemaining=[S1, S3]
6b-comparator-strategy: order=[J3, J2, J4, J1]
6b-pool-strategy: abortPolicy=RejectedExecutionException | callerRunsRanOn=main</div>
<p>Xoá <code>"S1"</code> ném <code>ConcurrentModificationException</code>, còn xoá phần tử áp chót <code>"S2"</code> không ném lỗi (<code>false</code>) và âm thầm bỏ qua <code>"S3"</code>! Cả <code>Comparator</code> lẫn <code>RejectedExecutionHandler</code> đều cho thấy sức mạnh hoán đổi thuật toán của Strategy trong JDK.</p>
<p><strong>Câu 7</strong> — Template Method (<code>AbstractList</code> &amp; AQS <code>TwoSlotGate</code>), Observer <code>Flow</code> API (JEP 266 <code>submit()</code> so với <code>offer()</code>), và Command/Adapter (<code>Executors.callable</code> → <code>RunnableAdapter</code> + <code>FutureTask</code>). Tệp nguồn: <code>chay/jvc-11-4-quiz/07-template-flow-command.java</code></p>
<pre><code class="language-java">// 7a. StepRangeList kế thừa AbstractList (chỉ cài get/size) + TwoSlotGate kế thừa AQS (tryAcquireShared/tryReleaseShared)
// 7b. SubmissionPublisher (đệm=2, executor 1 luồng) gửi 8 mục tới subscriber 25 ms: submit() so với offer()
// 7c. Executors.callable(runnable, "DONE-OK") chạy trong FutureTask</code></pre>
<div class="out">7a-abstractlist: list=[10, 15, 20, 25] | indexOf20=2 | addErr=UnsupportedOperationException
7a-aqs-gate: peakActive=2 | finished=6/6
7b-flow-submit: delivered=8 | dropped=0 | publishBlockedMs=163
7b-flow-offer: delivered=3 | dropped=5 | sum=8 | publishMs=0 | defaultBuf=256
7c-command-adapter: adapterClass=RunnableAdapter | result=DONE-OK | sideEffect=1</div>
<p><code>AbstractList</code> và AQS khoá chặt bộ khung dùng chung để lớp con chỉ viết các móc nhỏ; <code>submit()</code> áp áp lực ngược có chặn (minh hoạ <code>delivered=8, dropped=0, publishBlockedMs=163</code>) còn <code>offer()</code> không bao giờ làm nghẽn luồng phát (minh hoạ <code>delivered=3, dropped=5, publishMs=0</code>); và <code>Executors.callable</code> chuyển đổi <code>Runnable</code> qua <code>RunnableAdapter</code>.</p>
<p><strong>Câu 8</strong> — Soát PR CTCache Mốc 11: <code>SubmissionPublisher.submit()</code> so với <code>offer()</code> trên đường nóng, proxy hở so với proxy mặc định từ chối trên <code>batchPut()</code>, và rò rỉ cấu hình góc nhìn sống so với <code>List.copyOf()</code>. Tệp nguồn: <code>chay/jvc-11-4-quiz/08-ctcache-tich-hop-mau.java</code></p>
<pre><code class="language-java">// 8a. Đường nóng SET báo tới kênh telemetry/audit không cốt lõi chậm 30 ms bằng submit() so với offer()
// 8b. Proxy hở chỉ kiểm "put" (GUEST gọi batchPut -&gt; this.put) so với proxy default-deny; unmodifiableList vs List.copyOf</code></pre>
<div class="out">8a-hotpath-audit: submitHotMs=115(delivered=6,dropped=0) | offerHotMs=0(delivered=2,dropped=4)
8b-proxy-and-config: leakyBatchWrote=hacked | defaultDeny=DENIED:batchPut | buggyView=[L1, ROGUE] | safeCopy=[L1]</div>
<p>Cả ba lỗi PR đều tái hiện rõ: <code>submit()</code> làm nghẽn luồng nóng <code>SET</code> (minh hoạ <code>115 ms</code> so với <code>0 ms</code>), chỉ kiểm <code>"put"</code> khiến <code>GUEST</code> ghi trót lọt <code>"hacked"</code> qua <code>batchPut()</code>, và <code>Collections.unmodifiableList</code> để lọt <code>"ROGUE"</code> vào cấu hình đã dựng.</p>
<h3>Ở công ty làm thế nào &amp; phỏng vấn viên sẽ đào sâu ("vì sao?")</h3>
<div class="note-ct">
<p><strong>Bốn mẫu sự cố production &amp; bảo mật đứng sau Chương 11:</strong></p>
<ul>
<li><strong>Chuỗi gadget giải tuần tự hoá &amp; vì sao <code>enum</code> / bộ lọc quan trọng (Câu 3):</strong> Năm 2015, Chris Frohoff và Gabriel Lawrence chứng minh giải tuần tự hoá Java không kiểm soát có thể xâu chuỗi các lớp trong thư viện chuẩn / Apache Commons Collections thành thực thi mã từ xa — trực tiếp dẫn tới <code>ObjectInputFilter</code> (JEP 290 ở JDK 9, JEP 415 ở JDK 17). Không bao giờ giải tuần tự dữ liệu không tin cậy, và ưu tiên <code>enum</code> Singleton (hoặc JSON/Protobuf) thay vì Singleton tự viết cài <code>Serializable</code>.</li>
<li><strong>Dồn luồng &amp; mất tái dùng kết nối khi gọi <code>HttpClient.newHttpClient()</code> mỗi request (Câu 1):</strong> Mỗi client mới tốn một luồng <code>SelectorManager</code> và connection pool riêng (mất tái dùng kết nối); luồng này sống tới khi gọi <code>close()</code> hoặc tới khi client không còn tham chiếu, hết việc và được GC dọn, nên tải cao sẽ dồn luồng (<code>01-static-factory-va-builder.txt</code> đo 3 client còn giữ tham chiếu nắm 3 luồng <code>SelectorManager</code> sống tới khi gọi <code>close()</code>). Hãy dựng MỘT bean <code>HttpClient</code> bất biến dùng chung lúc khởi động và đóng nó khi tắt ứng dụng.</li>
<li><strong>Vượt rào phân quyền âm thầm &amp; nuốt ngoại lệ nghiệp vụ ở AOP/proxy tự viết (Câu 5 &amp; Câu 8):</strong> Viết Dynamic Proxy chỉ kiểm danh sách tên hàm cho phép thay vì mặc định từ chối — hoặc quên bóc <code>InvocationTargetException</code> — sẽ vừa để lời gọi <code>this.method()</code> nội bộ vượt rào RBAC vừa làm vỡ bộ bắt lỗi toàn cục vốn đang chờ ngoại lệ nghiệp vụ.</li>
<li><strong>Kênh ghi audit/metrics chậm kéo sập đường nóng request (Câu 7 &amp; Câu 8):</strong> Gắn subscriber ghi DB/HTTP chậm vào <code>SubmissionPublisher.submit()</code> sẽ chặn đứng luồng xử lý request ngay khi đệm đầy, còn dùng constructor rỗng sẽ đẩy việc chặn lên <code>ForkJoinPool.commonPool()</code>. Chuyển sang <code>offer()</code> kèm bộ đếm mục bị bỏ và executor riêng có giới hạn <strong>chỉ bỏ được với telemetry/metrics không cốt lõi</strong>: audit bảo mật hay tuân thủ bắt buộc phải đủ thì phải ghi bền (như transactional outbox hoặc message queue bền vững), chấp nhận áp lực ngược hoặc từ chối request, tuyệt đối không âm thầm bỏ sự kiện.</li>
</ul>
</div>
<h4>Bên trong JDK 21: năm trích dẫn mã nguồn đứng sau Câu 1, Câu 2, Câu 6 &amp; Câu 7</h4>
<p>Đọc đúng các dòng mã nguồn trong <code>$JAVA_HOME/lib/src.zip</code> (OpenJDK 21.0.9) chứng minh vì sao <code>List.copyOf</code> không sao chép danh sách đã bất biến, vì sao chỉ <code>IntegerCache</code> đọc <code>AutoBoxCacheMax</code>, vì sao <code>ArrayList.Itr</code> bỏ sót phần tử áp chót, vì sao AQS khoá chặt khung thuật toán, và cách <code>Executors</code> chuyển đổi <code>Runnable</code> sang <code>Callable</code>:</p>
<pre><code class="language-java">// 1) Câu 1 — java.base/java/util/ImmutableCollections.java trong $JAVA_HOME/lib/src.zip (OpenJDK 21.0.9, dòng 168-176)
static &lt;E&gt; List&lt;E&gt; listCopy(Collection&lt;? extends E&gt; coll) {
    if (coll instanceof List12 || (coll instanceof ListN&lt;?&gt; c &amp;&amp; !c.allowNulls)) {
        return (List&lt;E&gt;)coll; // không cấp phát mới nếu đầu vào đã là List.of() bất biến
    } else if (coll.isEmpty()) {
        return List.of();
    } else {
        return (List&lt;E&gt;)List.of(coll.toArray());
    }
}

// 2) Câu 2 — java.base/java/lang/Integer.java trong $JAVA_HOME/lib/src.zip (OpenJDK 21.0.9, dòng 1019-1031)
int h = 127;
String integerCacheHighPropValue = VM.getSavedProperty("java.lang.Integer.IntegerCache.high");
if (integerCacheHighPropValue != null) {
    h = Math.max(parseInt(integerCacheHighPropValue), 127);
    h = Math.min(h, Integer.MAX_VALUE - (-low) - 1);
}
high = h; // chỉ IntegerCache đọc thuộc tính này; Long/Short cố định [-128, 127]

// 3) Câu 6 — java.base/java/util/ArrayList.java trong $JAVA_HOME/lib/src.zip (OpenJDK 21.0.9, dòng 1043-1050)
public boolean hasNext() {
    return cursor != size; // KHÔNG gọi checkForComodification() -&gt; xoá áp chót thoát êm ru!
}
public E next() {
    checkForComodification();
    ...
}

// 4) Câu 7 — java.base/java/util/concurrent/locks/AbstractQueuedSynchronizer.java trong $JAVA_HOME/lib/src.zip (OpenJDK 21.0.9, dòng 1022-1025 &amp; 1111-1114)
public final void acquire(int arg) {
    if (!tryAcquire(arg))
        acquire(null, arg, false, false, false, 0L);
}
public final void acquireShared(int arg) {
    if (tryAcquireShared(arg) &lt; 0)
        acquire(null, arg, true, false, false, 0L);
}

// 5) Câu 7 — java.base/java/util/concurrent/Executors.java trong $JAVA_HOME/lib/src.zip (OpenJDK 21.0.9, dòng 564-574)
private static final class RunnableAdapter&lt;T&gt; implements Callable&lt;T&gt; {
    private final Runnable task;
    private final T result;
    RunnableAdapter(Runnable task, T result) { this.task = task; this.result = result; }
    public T call() { task.run(); return result; }
}</code></pre>
<ul>
<li><strong>[Fresher] "Kể tên ba mẫu thiết kế có sẵn ngay trong JDK và phân biệt Decorator với Adapter."</strong> — <em>Câu trả lời mẫu:</em> Static Factory (<code>List.of</code>, <code>EnumSet.noneOf</code>), Decorator (<code>BufferedInputStream</code> bọc <code>InputStream</code>), Adapter (<code>InputStreamReader</code>, <code>Arrays.asList</code>), Strategy (<code>Comparator</code>), Template Method (<code>AbstractList</code>, AQS). Decorator giữ <em>nguyên</em> giao diện để chồng thêm hành vi (<code>InputStream → InputStream</code>), còn Adapter chuyển đổi giữa hai giao diện <em>khác nhau</em> (<code>InputStream → Reader</code> hoặc mảng → <code>List</code> cỡ cố định). <em>Câu đào sâu — "Vì sao <code>Collections.unmodifiableList(list)</code> vẫn bị thay đổi khi ta thêm vào <code>list</code>?":</em> Vì nó chỉ là góc nhìn sống (Decorator) uỷ quyền về danh sách gốc; hãy dùng <code>List.copyOf(list)</code> khi cần ảnh chụp bất biến tách rời (lưu ý vẫn là sao chép nông với phần tử thay đổi được). <em>Lỗi hay gặp:</em> Nói <code>unmodifiableList</code> sao chép phần tử hoặc gọi nhầm <code>InputStreamReader</code> là Decorator.</li>
<li><strong>[1–2 năm] "So sánh Holder Singleton với <code>enum</code> Singleton — bạn chọn cách nào và còn gì phá được để tạo ra hai thực thể không?"</strong> — <em>Câu trả lời mẫu:</em> Cả hai đều an toàn đa luồng nhờ khoá khởi tạo lớp JLS §12.4.2 và đọc không tốn khoá. Holder khởi tạo lười thật sự ngay cả khi bên gọi chạm hàm tĩnh khác của lớp ngoài, nhưng bản Holder thô bị Reflection và Deserialization phá trừ khi tự chặn + thêm <code>readResolve()</code>. <code>enum</code> tự chống Reflection (ngay trong <code>Constructor.newInstance</code>) và Deserialization, nhưng mọi lần dùng chủ động đều khởi tạo <code>INSTANCE</code> ngay và không kế thừa lớp cha khác được. Ngay cả <code>enum</code> Singleton vẫn có hai thực thể nếu bị nạp bởi hai <code>ClassLoader</code> tách biệt (ví dụ container plugin/webapp). <em>Câu đào sâu — "Vì sao trong dịch vụ Spring Boot không nên tự viết GoF Singleton tĩnh?":</em> Nó giấu phụ thuộc, giữ trạng thái toàn cục dính giữa các test và khó mock; hãy để Spring quản lý singleton bean không trạng thái qua constructor injection.</li>
<li><strong>[1–2 năm] "Đội em bọc một service bằng JDK Dynamic Proxy để ghi log và kiểm RBAC, bỗng gặp hai lỗi lạ: bên gọi dính <code>UndeclaredThrowableException</code> và hàm xử lý lô bỏ qua RBAC. Vì sao?"</strong> — <em>Câu trả lời mẫu:</em> (1) <code>method.invoke(target, args)</code> gói ngoại lệ của đối tượng đích vào ngoại lệ checked <code>InvocationTargetException</code>; nếu <code>InvocationHandler</code> không bắt rồi <code>throw e.getCause()</code>, lớp proxy sinh động bọc ngoại lệ checked chưa khai báo đó thành <code>UndeclaredThrowableException</code>. (2) Hàm xử lý lô gọi <code>this.put()</code> bên trong đối tượng đích sẽ đi tắt hoàn toàn khỏi proxy vì <code>this</code> trỏ vào đối tượng gốc chứ không phải proxy. Sửa bằng default-deny ở handler và tách điều phối lô ra ngoài đối tượng đích. <em>Câu đào sâu — "Làm sao gọi hàm <code>default</code> của interface trên một proxy không có đối tượng đích?":</em> Dùng <code>InvocationHandler.invokeDefault(proxy, method, args)</code> (JDK 16+) thay vì <code>method.invoke(proxy, args)</code> vốn gây đệ quy vô tận.</li>
<li><strong>[3–4 năm] "Vì sao xoá một phần tử trong vòng <code>for-each</code> trên <code>ArrayList</code> đôi khi không ném <code>ConcurrentModificationException</code> mà âm thầm bỏ sót phần tử?"</strong> — <em>Câu trả lời mẫu:</em> <code>ArrayList.Itr.hasNext()</code> chỉ kiểm <code>cursor != size</code> mà không gọi <code>checkForComodification()</code>; phép kiểm <code>modCount</code> chỉ chạy trong <code>next()</code>. Khi xoá đúng phần tử áp chót, <code>size</code> giảm xuống bằng đúng <code>cursor</code> nên <code>hasNext()</code> trả <code>false</code> và vòng lặp dừng êm ru mà bỏ rơi phần tử cuối! Luôn dùng <code>Iterator.remove()</code> hoặc <code>removeIf()</code> (và nhớ fail-fast chỉ là cơ chế phát hiện lỗi cố gắng hết sức, không phải đảm bảo an toàn đa luồng).</li>
<li><strong>[3–4 năm] "Khi gắn luồng audit hoặc telemetry bằng <code>Flow</code> API (<code>SubmissionPublisher</code>) trên đường nóng của cache hoặc API, cần phòng những bẫy production nào?"</strong> — <em>Câu trả lời mẫu:</em> Thứ nhất, <code>submit()</code> chặn chính luồng phát ngay khi đệm hữu hạn (mặc định <code>256</code>) của subscriber chậm nhất bị đầy — trên đường nóng nhạy độ trễ, dùng <code>offer()</code> kèm bộ đếm mục bị bỏ để kênh ghi chậm không làm treo request người dùng, nhưng <strong>chỉ bỏ được với telemetry/metrics không cốt lõi</strong>. Audit bảo mật hay tuân thủ bắt buộc phải đủ thì phải ghi bền (outbox hoặc message queue), chấp nhận áp lực ngược hoặc từ chối request, không âm thầm bỏ. Thứ hai, tránh dùng constructor rỗng <code>SubmissionPublisher()</code> nếu subscriber làm I/O chặn vì nó chạy trên <code>ForkJoinPool.commonPool()</code>; hãy truyền executor riêng có giới hạn và đóng sạch cả publisher lẫn executor khi tắt dịch vụ. <em>Câu đào sâu — "Vì sao <code>java.util.Observable</code> bị deprecate từ JDK 9?":</em> Không có áp lực ngược, không generic/an toàn kiểu, ép kế thừa lớp thay vì interface, thông báo đồng bộ trên luồng gọi, thứ tự thông báo không được đặc tả, và <code>setChanged()</code> là <code>protected</code> (cản trở kết hợp/composition).</li>
</ul>
<p>Hoàn thành Chương 11? Tiếp tục sang <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-1-do-hieu-nang-dung">Chương 12 (Bài 12.1 — Đo hiệu năng cho đúng: JMH, phân vị độ trễ và định luật Little)</a> để đo đạc và chẩn đoán hệ thống JVM thật trên production.</p>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/List.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — List.of &amp; List.copyOf</span><span class="lc-sub">Đặc tả chính thức cho hàm tạo tĩnh collection bất biến và hành vi không sao chép thừa khi đầu vào đã là List.of().</span></span>
</a>
<a class="link-card" href="https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/lang/Integer.java" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn OpenJDK — java.lang.Integer</span><span class="lc-sub">Cài đặt Flyweight thật của IntegerCache đọc java.lang.Integer.IntegerCache.high và hàm valueOf(int).</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-12.html" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">JLS SE 21, Chương 12 — Execution (Khởi tạo lớp §12.4)</span><span class="lc-sub">Quy tắc active use (§12.4.1) và đảm bảo khởi tạo lớp an toàn đa luồng (§12.4.2) đứng sau Holder và Enum Singleton.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/reflect/Proxy.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — java.lang.reflect.Proxy</span><span class="lc-sub">Hợp đồng Dynamic Proxy, quy tắc bọc UndeclaredThrowableException và InvocationHandler.invokeDefault.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/locks/AbstractQueuedSynchronizer.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Javadoc — AbstractQueuedSynchronizer</span><span class="lc-sub">Khung Template Method tiêu biểu nhất của JDK tách biệt hàng đợi/đỗ luồng final khỏi móc tryAcquire/tryRelease.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/266" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JEP 266: More Concurrency Updates (Flow API)</span><span class="lc-sub">Thiết kế giao diện Reactive Streams java.util.concurrent.Flow và áp lực ngược trong SubmissionPublisher.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "In Cau01FactoryVaBuilder on JDK 21: (1a) you call List.of(\"a\",\"b\"), List.of(\"a\",\"b\",\"c\"), List.copyOf(two), List.copyOf(new ArrayList<>(two)), and EnumSet.noneOf(...) for a 3-constant enum vs a 65-constant enum; (1b) you snapshot StringBuilder.toString() before calling append(\"9901\"), and you create 3 HttpClient instances via HttpClient.newBuilder().build() without closing them. What holds?|||Trong Cau01FactoryVaBuilder trên JDK 21: (1a) bạn gọi List.of(\"a\",\"b\"), List.of(\"a\",\"b\",\"c\"), List.copyOf(two), List.copyOf(new ArrayList<>(two)), và EnumSet.noneOf(...) cho enum 3 hằng so với enum 65 hằng; (1b) bạn chụp StringBuilder.toString() trước khi gọi append(\"9901\"), và bạn tạo 3 thực thể HttpClient bằng HttpClient.newBuilder().build() mà không đóng chúng. Điều nào đúng?",
            "options": [
              "List.of always returns java.util.ArrayList; List.copyOf(two) ALWAYS allocates a new defensive copy (== is false); StringBuilder.toString() shares its byte[] with the String so snap1 mutates; and HttpClient has no background threads so creating one per HTTP request is free|||List.of luôn trả java.util.ArrayList; List.copyOf(two) LUÔN cấp phát bản sao phòng vệ mới (== là false); StringBuilder.toString() dùng chung mảng byte[] với String nên snap1 bị đổi theo; và HttpClient không có luồng nền nên tạo mới mỗi request là miễn phí",
              "List.of returns hidden specialized classes (List12, ListN), List.copyOf(two) returns the EXACT same reference (== is true) while List.copyOf(mutable) copies, EnumSet.noneOf picks RegularEnumSet (<=64) vs JumboEnumSet (>64); StringBuilder.toString() copies its buffer so snap1 stays \"order:\"; and each open HttpClient keeps a live SelectorManager thread (3 before close -> 0 after close()) so HttpClient should be reused|||List.of trả lớp kín chuyên biệt (List12, ListN), List.copyOf(two) trả ĐÚNG cùng tham chiếu (== là true) còn List.copyOf(mutable) sao chép mới, EnumSet.noneOf chọn RegularEnumSet (<=64) vs JumboEnumSet (>64); StringBuilder.toString() sao chép đệm nên snap1 giữ nguyên \"order:\"; và mỗi HttpClient chưa đóng giữ một luồng SelectorManager sống (3 trước close -> 0 sau close()) nên phải tái dùng HttpClient",
              "List.of returns List12/ListN and List.copyOf(two) returns the same reference, EnumSet.noneOf always returns RegularEnumSet regardless of constant count; StringBuilder.toString() copies its buffer; and HttpClient.newBuilder().build() shares one global SelectorManager thread across all instances so calling close() is unnecessary|||List.of trả List12/ListN và List.copyOf(two) trả cùng tham chiếu, EnumSet.noneOf luôn trả RegularEnumSet bất kể số hằng; StringBuilder.toString() sao chép đệm; và HttpClient.newBuilder().build() dùng chung một luồng SelectorManager toàn cục cho mọi thực thể nên không cần gọi close()",
              "List.of returns List12/ListN while List.copyOf(two) allocates a fresh copy every time to guarantee immutability; EnumSet.noneOf picks RegularEnumSet vs JumboEnumSet; StringBuilder is immutable like HttpClient; and HttpClient only spawns a SelectorManager thread after send() is invoked|||List.of trả List12/ListN còn List.copyOf(two) cấp bản sao mới mỗi lần để đảm bảo bất biến; EnumSet.noneOf chọn RegularEnumSet vs JumboEnumSet; StringBuilder bất biến giống HttpClient; và HttpClient chỉ sinh luồng SelectorManager sau khi gọi send()"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (real run: chay/jvc-11-4-quiz/01-static-factory-va-builder.txt, JDK 21.0.9). (1a) Static Factory Methods can return hidden specialized implementations and avoid redundant allocations: List.of(\"a\",\"b\") returns ImmutableCollections$List12 (2 fields, no array), List.of(\"a\",\"b\",\"c\") returns ListN, and ImmutableCollections.listCopy() (java.base/java/util/ImmutableCollections.java:168-176 in $JAVA_HOME/lib/src.zip, OpenJDK 21.0.9) short-circuits with 'return (List<E>)coll;' when the input is already List12 or a null-free ListN (copyOfImmutableSameRef=true vs copyOfMutableSameRef=false). Likewise EnumSet.noneOf() hides RegularEnumSet (single 64-bit long mask) vs JumboEnumSet (long[] for >64 constants). (1b) JDK has two Builder shades: StringBuilder is a mutable accumulator whose toString() calls 'new String(this)' copying bytes (java.base/java/lang/StringBuilder.java:473-476 in $JAVA_HOME/lib/src.zip, OpenJDK 21.0.9) so snap1 stays \"order:\"; HttpClient.newBuilder() (JEP 321) builds a reusable immutable client where each new instance costs its own SelectorManager thread and connection pool (losing connection reuse) — the thread lives until close() or until GC collects an unreferenced, idle client, so per-request creation piles up threads under high load (the demo keeps 3 referenced clients and measures selectorThreadsBeforeClose=3 -> selectorThreadsAfterClose=0 after close() in JDK 21). D is the tempting distractor: many developers assume List.copyOf() ALWAYS copies defensively even when given an already-immutable List.of() (lesson 11.1).|||B đúng (chạy thật: chay/jvc-11-4-quiz/01-static-factory-va-builder.txt, JDK 21.0.9). (1a) Static Factory Method có thể trả lớp kín chuyên biệt và tránh cấp phát thừa: List.of(\"a\",\"b\") trả ImmutableCollections$List12 (2 trường, không mảng), List.of(\"a\",\"b\",\"c\") trả ListN, và ImmutableCollections.listCopy() (java.base/java/util/ImmutableCollections.java:168-176 trong $JAVA_HOME/lib/src.zip, OpenJDK 21.0.9) rẽ nhánh trả ngay 'return (List<E>)coll;' nếu đầu vào đã là List12 hoặc ListN không null (copyOfImmutableSameRef=true so với copyOfMutableSameRef=false). Tương tự EnumSet.noneOf() ẩn chọn RegularEnumSet (một mặt nạ bit long 64-bit) so với JumboEnumSet (mảng long[] khi >64 hằng). (1b) JDK có hai sắc thái Builder: StringBuilder là bộ tích luỹ thay đổi được nhưng toString() gọi 'new String(this)' sao chép byte (java.base/java/lang/StringBuilder.java:473-476 trong $JAVA_HOME/lib/src.zip, OpenJDK 21.0.9) nên snap1 giữ nguyên \"order:\"; còn HttpClient.newBuilder() (JEP 321) dựng client bất biến tái dùng được, mỗi client mới tốn một luồng SelectorManager và connection pool riêng (mất tái dùng kết nối) — luồng sống tới khi close() hoặc tới khi client không còn tham chiếu, hết việc và được GC dọn, nên tải cao sẽ dồn luồng (demo giữ tham chiếu 3 client đo được selectorThreadsBeforeClose=3 -> selectorThreadsAfterClose=0 sau close() trên JDK 21). D là phương án nhiễu hấp dẫn nhất: nhiều người mặc định List.copyOf() LUÔN sao chép phòng vệ kể cả khi đầu vào đã là List.of() bất biến (bài 11.1)."
          },
          {
            "question": "In Cau02FlyweightJep390 on JDK 21: (2a) you compare Integer/Long/Short.valueOf(300) with == under default flags vs -XX:AutoBoxCacheMax=500; (2b) billing-module runs synchronized (Integer.valueOf(77)) and sleeps 140 ms while inventory-module runs Object erasedLock = Integer.valueOf(77); synchronized (erasedLock); (2c) you compile with javac -Xlint:synchronization. What happens?|||Trong Cau02FlyweightJep390 trên JDK 21: (2a) bạn so sánh Integer/Long/Short.valueOf(300) bằng == dưới cờ mặc định so với -XX:AutoBoxCacheMax=500; (2b) billing-module chạy synchronized (Integer.valueOf(77)) và ngủ 140 ms trong khi inventory-module chạy Object erasedLock = Integer.valueOf(77); synchronized (erasedLock); (2c) bạn biên dịch bằng javac -Xlint:synchronization. Chuyện gì xảy ra?",
            "options": [
              "-XX:AutoBoxCacheMax=500 expands the flyweight cache to 500 for Integer, Long and Short alike (all three == become true); billing and inventory do NOT block each other because each Integer.valueOf(77) returns a per-thread copy; and javac rejects synchronized (billingLock) with a hard compile error|||-XX:AutoBoxCacheMax=500 mở rộng kho flyweight lên 500 cho cả Integer, Long lẫn Short (cả ba phép == đều thành true); billing và inventory KHÔNG chặn nhau vì mỗi Integer.valueOf(77) trả bản riêng theo luồng; và javac chặn synchronized (billingLock) bằng lỗi biên dịch cứng",
              "-XX:AutoBoxCacheMax=500 expands ONLY IntegerCache (int300Same becomes true while long300Same and short300Same stay false); billing and inventory block each other on the same shared monitor; and javac emits TWO JEP 390 warnings — one for billingLock and one for erasedLock|||-XX:AutoBoxCacheMax=500 CHỈ mở rộng IntegerCache (int300Same thành true còn long300Same và short300Same giữ false); billing và inventory chặn nhau trên cùng monitor dùng chung; và javac phát HAI cảnh báo JEP 390 — một cho billingLock và một cho erasedLock",
              "-XX:AutoBoxCacheMax=500 has no effect on JDK 21 because IntegerCache is fixed at [-128, 127] by JLS 5.1.7; billing and inventory block each other only when -XX:AutoBoxCacheMax is set; and JEP 390 runtime flag -XX:DiagnoseSyncOnValueBasedClasses=2 crashes the JVM immediately on the first sync|||-XX:AutoBoxCacheMax=500 không có tác dụng trên JDK 21 vì IntegerCache bị cố định ở [-128, 127] bởi JLS 5.1.7; billing và inventory chỉ chặn nhau khi bật -XX:AutoBoxCacheMax; và cờ runtime JEP 390 -XX:DiagnoseSyncOnValueBasedClasses=2 làm sập JVM ngay lần khoá đầu tiên",
              "-XX:AutoBoxCacheMax=500 expands ONLY IntegerCache (int300Same flips false->true while Long/Short stay false); billing and inventory accidentally serialize on the EXACT same JVM-wide Integer(77) monitor (inventory waits ~143-150 ms); and javac emits only ONE JEP 390 warning (for billingLock), staying completely blind to erasedLock typed as Object|||-XX:AutoBoxCacheMax=500 CHỈ mở rộng IntegerCache (int300Same lật false->true còn Long/Short giữ false); billing và inventory vô tình xếp hàng trên ĐÚNG cùng monitor Integer(77) toàn JVM (inventory phải chờ ~143-150 ms); và javac chỉ phát MỘT cảnh báo JEP 390 (cho billingLock), hoàn toàn mù trước erasedLock mang kiểu tĩnh Object"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (real runs: chay/jvc-11-4-quiz/02a-flyweight-default.txt, 02b-flyweight-autobox500.txt & 02c-javac-jep390.txt, JDK 21.0.9). (2a) In java.base/java/lang/Integer.java in $JAVA_HOME/lib/src.zip (OpenJDK 21.0.9, lines 1017-1031), ONLY IntegerCache reads VM.getSavedProperty(\"java.lang.Integer.IntegerCache.high\") (populated by -XX:AutoBoxCacheMax=500), flipping observedIntegerHigh from 127 to 500 and int300Same from false to true, while OpenJDK's LongCache and ShortCache remain fixed at [-128, 127] (long300Same=false, short300Same=false). (2b) Because Integer.valueOf(77) returns the SAME cached Flyweight instance JVM-wide (sameMonitor=true), two unrelated modules locking on 77 serialize on the exact same monitor (inventoryBlockedMs=150 ms / 143 ms illustrative). (2c) JEP 390 (JDK 16) makes javac warn (NOT fail compilation unless -Werror) on synchronized (billingLock), emitting 1 warning — yet erasing the static type to Object (erasedLock) leaves javac completely blind! At runtime you catch erased locks with -XX:+UnlockDiagnosticVMOptions -XX:DiagnoseSyncOnValueBasedClasses=2 (logs/emits JFR jdk.SyncOnValueBasedClass; level =1 aborts with a fatal error). B is the tempting distractor: developers know JEP 390 warns on Integer locking, so they assume javac catches both occurrences and forget static-type erasure via Object (lesson 11.1, lab 11.3).|||D đúng (chạy thật: chay/jvc-11-4-quiz/02a-flyweight-default.txt, 02b-flyweight-autobox500.txt & 02c-javac-jep390.txt, JDK 21.0.9). (2a) Trong java.base/java/lang/Integer.java trong $JAVA_HOME/lib/src.zip (OpenJDK 21.0.9, dòng 1017-1031), CHỈ IntegerCache đọc VM.getSavedProperty(\"java.lang.Integer.IntegerCache.high\") (do cờ -XX:AutoBoxCacheMax=500 điền), lật observedIntegerHigh từ 127 lên 500 và int300Same từ false thành true, còn LongCache và ShortCache trong OpenJDK cố định ở [-128, 127] (long300Same=false, short300Same=false). (2b) Vì Integer.valueOf(77) trả ĐÚNG một thực thể Flyweight toàn JVM (sameMonitor=true), hai mô-đun không hề liên quan khi khoá trên số 77 bị ép xếp hàng trên cùng monitor (minh hoạ inventoryBlockedMs=150 ms / 143 ms). (2c) JEP 390 (JDK 16) khiến javac cảnh báo (KHÔNG chặn biên dịch trừ khi bật -Werror) cho synchronized (billingLock), phát đúng 1 cảnh báo — còn khi ép kiểu tĩnh thành Object (erasedLock), javac hoàn toàn mù! Lúc chạy thật phải bắt bằng -XX:+UnlockDiagnosticVMOptions -XX:DiagnoseSyncOnValueBasedClasses=2 (ghi log/phát sự kiện JFR jdk.SyncOnValueBasedClass; còn mức =1 làm dừng JVM đột ngột). B là phương án nhiễu hấp dẫn nhất: nhiều người nhớ JEP 390 có cảnh báo khoá Integer nhưng quên điểm mù khi kiểu tĩnh bị xoá thành Object (bài 11.1, lab 11.3)."
          },
          {
            "question": "In Cau03SingletonVaTanCong on JDK 21: (3a) you call static method version() on EagerConfig, EnumConfig, and NaiveHolderConfig BEFORE ever touching INSTANCE/getInstance(); (3b) you attack NaiveHolderConfig and EnumConfig via Reflection (setAccessible(true)) and ObjectInputStream deserialization; (3c) you load EnumConfig through two separate URLClassLoaders (parent=null). What holds?|||Trong Cau03SingletonVaTanCong trên JDK 21: (3a) bạn gọi hàm tĩnh version() trên EagerConfig, EnumConfig và NaiveHolderConfig TRƯỚC KHI chạm vào INSTANCE/getInstance(); (3b) bạn tấn công NaiveHolderConfig và EnumConfig bằng Reflection (setAccessible(true)) và giải tuần tự ObjectInputStream; (3c) bạn nạp EnumConfig qua hai URLClassLoader độc lập (parent=null). Điều nào đúng?",
            "options": [
              "Calling version() initializes EagerConfig and EnumConfig immediately (eagerInit=true, enumInit=true) while NaiveHolderConfig stays uninitialized until getInstance() (holderInit=false->true); NaiveHolderConfig is broken by BOTH Reflection and Deserialization (false/false) whereas EnumConfig blocks Reflection (IllegalArgumentException) and survives Deserialization (deserSame=true); yet two URLClassLoaders STILL produce two distinct classes and instances (sameClass=false, sameInstance=false)|||Gọi version() khởi tạo ngay EagerConfig và EnumConfig (eagerInit=true, enumInit=true) còn NaiveHolderConfig chưa khởi tạo tới khi gọi getInstance() (holderInit=false->true); NaiveHolderConfig bị phá bởi CẢ Reflection lẫn Deserialization (false/false) còn EnumConfig chặn Reflection (IllegalArgumentException) và giữ nguyên thực thể qua Deserialization (deserSame=true); nhưng hai URLClassLoader VẪN sinh ra hai lớp và hai thực thể khác nhau (sameClass=false, sameInstance=false)",
              "Calling version() leaves BOTH EnumConfig and NaiveHolderConfig uninitialized (enumInit=false, holderInit=false); NaiveHolderConfig is immune to Deserialization because its Holder is static; and EnumConfig guarantees a single instance across the entire JVM even when loaded by two separate URLClassLoaders|||Gọi version() giữ CẢ EnumConfig lẫn NaiveHolderConfig chưa khởi tạo (enumInit=false, holderInit=false); NaiveHolderConfig miễn nhiễm với Deserialization vì Holder là static; và EnumConfig đảm bảo một thực thể duy nhất toàn JVM ngay cả khi nạp bằng hai URLClassLoader riêng",
              "Calling version() initializes all three (eagerInit=true, enumInit=true, holderInit=true) because static inner classes initialize together with their outer class; EnumConfig blocks Reflection but gets duplicated by Deserialization unless readResolve() is added; and two URLClassLoaders share the same Class object|||Gọi version() khởi tạo cả ba (eagerInit=true, enumInit=true, holderInit=true) vì lớp lồng static khởi tạo cùng lớp ngoài; EnumConfig chặn Reflection nhưng bị nhân đôi khi Deserialization trừ khi thêm readResolve(); và hai URLClassLoader dùng chung một đối tượng Class",
              "Calling version() initializes EagerConfig and EnumConfig while NaiveHolderConfig stays lazy; BOTH NaiveHolderConfig and EnumConfig block Reflection automatically on JDK 21 thanks to strong encapsulation (JEP 403); and two URLClassLoaders produce the same EnumConfig instance via the Bootstrap ClassLoader|||Gọi version() khởi tạo EagerConfig và EnumConfig còn NaiveHolderConfig giữ lười; CẢ NaiveHolderConfig lẫn EnumConfig đều tự chặn Reflection trên JDK 21 nhờ đóng gói mạnh (JEP 403); và hai URLClassLoader ra cùng thực thể EnumConfig thông qua Bootstrap ClassLoader"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (real run: chay/jvc-11-4-quiz/03-singleton-va-tan-cong.txt & 03b-javap-enum.txt, JDK 21.0.9). (3a) Under JLS §12.4.1 (active use), invoking a static method version() triggers <clinit> of that class: javap shows EnumConfig compiles to 'final class ... extends java.lang.Enum' whose static{} immediately constructs INSTANCE, so eagerInit=true and enumInit=true! In contrast, NaiveHolderConfig puts INSTANCE inside nested static class Holder, which is NOT initialized when outer.version() runs (holderInit=false until getInstance() -> true), giving true lazy initialization with zero lock/volatile overhead on reads (JLS §12.4.2). (3b) Without defensive code (checking Holder.INSTANCE in constructor + defining readResolve()), NaiveHolderConfig is duplicated by BOTH Reflection (reflSame=false) and Deserialization (deserSame=false). EnumConfig is protected natively by Constructor.newInstance() ('IllegalArgumentException: Cannot reflectively create enum objects') and by ObjectInputStream enum lookup (deserSame=true). (3c) In the JVM, class identity is (ClassLoader, binary class name): two URLClassLoaders with parent=null load two independent Class objects and create two separate EnumConfig.INSTANCE objects (sameClass=false, sameInstance=false)! B is the tempting distractor: developers often think enum singletons are lazy on static method calls and unique across ClassLoaders (lesson 11.1, lab 11.3).|||A đúng (chạy thật: chay/jvc-11-4-quiz/03-singleton-va-tan-cong.txt & 03b-javap-enum.txt, JDK 21.0.9). (3a) Theo JLS §12.4.1 (active use), gọi hàm tĩnh version() kích hoạt <clinit> của lớp đó: javap cho thấy EnumConfig biên dịch thành 'final class ... extends java.lang.Enum' có khối static{} dựng sẵn INSTANCE, nên eagerInit=true và enumInit=true! Trái lại, NaiveHolderConfig giấu INSTANCE trong lớp lồng static Holder vốn KHÔNG được khởi tạo khi gọi version() của lớp ngoài (holderInit=false tới khi gọi getInstance() -> true), đạt khởi tạo lười thật sự mà không tốn chi phí khoá/volatile lúc đọc (JLS §12.4.2). (3b) Nếu thiếu phòng thủ (chặn trong constructor + định nghĩa readResolve()), NaiveHolderConfig bị nhân đôi bởi CẢ Reflection (reflSame=false) lẫn Deserialization (deserSame=false). EnumConfig được Constructor.newInstance() chặn sẵn ('IllegalArgumentException: Cannot reflectively create enum objects') và ObjectInputStream tra tên enum gốc (deserSame=true). (3c) Trong JVM, danh tính lớp là cặp (ClassLoader, tên lớp): hai URLClassLoader có parent=null nạp hai đối tượng Class độc lập và sinh ra hai thực thể EnumConfig.INSTANCE tách biệt (sameClass=false, sameInstance=false)! B là phương án nhiễu hấp dẫn nhất: nhiều người nhầm rằng enum singleton khởi tạo lười khi gọi hàm tĩnh và duy nhất xuyên qua mọi ClassLoader (bài 11.1, lab 11.3)."
          },
          {
            "question": "In Cau04DecoratorVaAdapter on JDK 21: (4a) you wrap ByteArrayInputStream -> GZIPInputStream -> BufferedInputStream -> custom ByteCountInputStream -> InputStreamReader(UTF-8) to decode \"Đơn hàng #402 — đã giao\"; (4b) from backing = [\"READ\",\"WRITE\"], you create liveView = Collections.unmodifiableList(backing) and snapshot = List.copyOf(backing), then call backing.add(\"ADMIN\"); (4c) you wrap String[] rawArr = {\"VN\",\"SG\"} with Arrays.asList(rawArr), call adapted.set(0, \"JP\"), then adapted.add(\"US\"). What happens?|||Trong Cau04DecoratorVaAdapter trên JDK 21: (4a) bạn chồng ByteArrayInputStream -> GZIPInputStream -> BufferedInputStream -> ByteCountInputStream tự viết -> InputStreamReader(UTF-8) để giải mã \"Đơn hàng #402 — đã giao\"; (4b) từ backing = [\"READ\",\"WRITE\"], bạn tạo liveView = Collections.unmodifiableList(backing) và snapshot = List.copyOf(backing), rồi gọi backing.add(\"ADMIN\"); (4c) bạn bọc String[] rawArr = {\"VN\",\"SG\"} bằng Arrays.asList(rawArr), gọi adapted.set(0, \"JP\"), rồi adapted.add(\"US\"). Chuyện gì xảy ra?",
            "options": [
              "InputStreamReader is a Decorator keeping the InputStream interface; Collections.unmodifiableList(backing) freezes a copy so BOTH liveView and snapshot stay [READ, WRITE]; and Arrays.asList(rawArr) returns a full java.util.ArrayList where add(\"US\") succeeds|||InputStreamReader là Decorator giữ nguyên giao diện InputStream; Collections.unmodifiableList(backing) đóng băng bản sao nên CẢ liveView lẫn snapshot đều giữ [READ, WRITE]; và Arrays.asList(rawArr) trả java.util.ArrayList đầy đủ nên add(\"US\") chạy thành công",
              "GZIP/Buffered/ByteCount are Adapters changing interfaces at each layer; liveView throws ConcurrentModificationException when backing.add(\"ADMIN\") runs; and Arrays.asList(rawArr) makes set(0, \"JP\") throw UnsupportedOperationException too|||GZIP/Buffered/ByteCount là các Adapter đổi giao diện ở mỗi tầng; liveView ném ConcurrentModificationException ngay khi backing.add(\"ADMIN\") chạy; và Arrays.asList(rawArr) khiến cả set(0, \"JP\") cũng ném UnsupportedOperationException",
              "GZIP/Buffered/ByteCount are Decorators keeping the InputStream interface while InputStreamReader is an Adapter bridging InputStream bytes (30 UTF-8 bytes) to Reader chars (23 chars); liveView is a live Decorator view so mutating backing leaks \"ADMIN\" into liveView ([READ, WRITE, ADMIN]) while snapshot stays [READ, WRITE]; and Arrays.asList returns Adapter java.util.Arrays$ArrayList where set(0,\"JP\") mutates rawArr[0] to \"JP\" while add(\"US\") throws UnsupportedOperationException|||GZIP/Buffered/ByteCount là các Decorator giữ nguyên giao diện InputStream còn InputStreamReader là Adapter chuyển byte của InputStream (30 byte UTF-8) sang ký tự của Reader (23 ký tự); liveView là góc nhìn sống (Decorator) nên sửa backing làm rò \"ADMIN\" sang liveView ([READ, WRITE, ADMIN]) còn snapshot giữ nguyên [READ, WRITE]; và Arrays.asList trả Adapter java.util.Arrays$ArrayList nơi set(0,\"JP\") sửa luôn rawArr[0] thành \"JP\" còn add(\"US\") ném UnsupportedOperationException",
              "All layers including InputStreamReader are Decorators; Collections.unmodifiableList(backing) allows liveView.add(\"ADMIN\") as long as backing is mutable; and Arrays.asList copies rawArr so rawArr[0] remains \"VN\" after adapted.set(0, \"JP\")|||Mọi tầng kể cả InputStreamReader đều là Decorator; Collections.unmodifiableList(backing) cho phép gọi liveView.add(\"ADMIN\") miễn là backing thay đổi được; và Arrays.asList sao chép rawArr nên rawArr[0] vẫn là \"VN\" sau adapted.set(0, \"JP\")"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (real run: chay/jvc-11-4-quiz/04-decorator-va-adapter.txt, JDK 21.0.9). (4a) Decorator and Adapter BOTH wrap an object, yet their intent differs sharply: GZIPInputStream, BufferedInputStream, and ByteCountInputStream (subclassing FilterInputStream) keep the EXACT same InputStream interface while layering decompression, buffering, and counting; InputStreamReader changes the interface from byte-oriented InputStream (30 UTF-8 bytes) to character-oriented Reader (23 Java chars, exactMatch=true). (4b) Collections.unmodifiableList(backing) is a live Decorator view: calling liveView.add(...) throws UnsupportedOperationException, YET holding a reference to backing and calling backing.add(\"ADMIN\") immediately mutates what liveView exposes ([READ, WRITE, ADMIN])! List.copyOf(backing) takes an independent unmodifiable snapshot ([READ, WRITE]) — note it is still a shallow copy if elements themselves are mutable. (4c) Arrays.asList(rawArr) is an Adapter returning private java.util.Arrays$ArrayList backed directly by rawArr: set(0, \"JP\") writes straight into rawArr[0] (rawArr0=JP), while structural resizing via add(\"US\") throws UnsupportedOperationException. A is the tempting distractor: developers frequently treat Collections.unmodifiableList() as a defensive snapshot and mistake Arrays.asList() for java.util.ArrayList (lesson 11.2, lab 11.3).|||C đúng (chạy thật: chay/jvc-11-4-quiz/04-decorator-va-adapter.txt, JDK 21.0.9). (4a) Decorator và Adapter ĐỀU bọc đối tượng nhưng ý định hoàn toàn khác: GZIPInputStream, BufferedInputStream và ByteCountInputStream (kế thừa FilterInputStream) giữ NGUYÊN giao diện InputStream để chồng thêm giải nén, đệm và đếm byte; còn InputStreamReader đổi giao diện từ luồng byte InputStream (30 byte UTF-8) sang luồng ký tự Reader (23 ký tự Java, exactMatch=true). (4b) Collections.unmodifiableList(backing) là góc nhìn sống (Decorator): gọi liveView.add(...) ném UnsupportedOperationException, NHƯNG ai còn giữ tham chiếu backing và gọi backing.add(\"ADMIN\") thì liveView lập tức lộ [READ, WRITE, ADMIN]! Chỉ List.copyOf(backing) mới tạo ảnh chụp bất biến tách rời ([READ, WRITE]) — lưu ý vẫn là bản sao nông nếu chính phần tử bên trong thay đổi được. (4c) Arrays.asList(rawArr) là Adapter trả lớp kín java.util.Arrays$ArrayList nhìn thẳng vào mảng rawArr: set(0, \"JP\") đổi thẳng rawArr[0] (rawArr0=JP), còn add(\"US\") ném UnsupportedOperationException vì mảng không đổi cỡ được. A là phương án nhiễu hấp dẫn nhất: nhiều người nhầm Collections.unmodifiableList() tạo bản sao phòng vệ và tưởng Arrays.asList() trả về java.util.ArrayList (bài 11.2, lab 11.3)."
          },
          {
            "question": "In Cau05DynamicProxyBay on JDK 21: TicketService declares reserveOne(String) throws QuotaExceededException, bulkReserve(String, int) (which calls this.reserveOne(user) inside RealTicketService), and default String engineInfo() (overridden by RealTicketService). (5a) buggyProxy invokes method.invoke(real, mArgs) without catching InvocationTargetException; (5b) fixedProxy unwraps e.getCause() and logs intercepted method names when calling fixedProxy.bulkReserve(\"alice\", 3); (5c) you compare fixedProxy.engineInfo() (method.invoke(real)) vs stubProxy.engineInfo() (targetless, calling InvocationHandler.invokeDefault). What happens?|||Trong Cau05DynamicProxyBay trên JDK 21: TicketService khai báo reserveOne(String) throws QuotaExceededException, bulkReserve(String, int) (bên trong RealTicketService gọi this.reserveOne(user)), và default String engineInfo() (được RealTicketService ghi đè). (5a) buggyProxy gọi method.invoke(real, mArgs) mà không bắt InvocationTargetException; (5b) fixedProxy bóc e.getCause() và ghi nhật ký tên hàm bị chặn khi gọi fixedProxy.bulkReserve(\"alice\", 3); (5c) bạn so sánh fixedProxy.engineInfo() (method.invoke(real)) với stubProxy.engineInfo() (không đích, gọi InvocationHandler.invokeDefault). Chuyện gì xảy ra?",
            "options": [
              "buggyProxy throws QuotaExceededException directly so caller catch(QuotaExceededException) succeeds; fixedProxy.bulkReserve(\"alice\", 3) intercepts [bulkReserve, reserveOne, reserveOne, reserveOne]; and InvocationHandler.invokeDefault calls RealTicketService's @Override method|||buggyProxy ném thẳng QuotaExceededException nên khối catch(QuotaExceededException) bắt được; fixedProxy.bulkReserve(\"alice\", 3) chặn được [bulkReserve, reserveOne, reserveOne, reserveOne]; và InvocationHandler.invokeDefault gọi bản @Override của RealTicketService",
              "buggyProxy leaks UndeclaredThrowableException (wrapping InvocationTargetException) so caller catch(QuotaExceededException) MISSES it (fixedProxy unwraps e.getCause() and throws QuotaExceededException); fixedProxy.bulkReserve(\"alice\", 3) intercepts ONLY [bulkReserve] because this.reserveOne() bypasses the proxy; and method.invoke(real) returns RealTicketService/override whereas InvocationHandler.invokeDefault (JDK 16+) runs the interface default TicketService/default-interface|||buggyProxy làm rò UndeclaredThrowableException (bọc InvocationTargetException) khiến khối catch(QuotaExceededException) BỎ SÓT (fixedProxy bóc e.getCause() và ném đúng QuotaExceededException); fixedProxy.bulkReserve(\"alice\", 3) CHỈ chặn [bulkReserve] vì lời gọi this.reserveOne() đi tắt qua proxy; và method.invoke(real) trả RealTicketService/override còn InvocationHandler.invokeDefault (JDK 16+) chạy thân default của interface TicketService/default-interface",
              "buggyProxy throws InvocationTargetException directly to the caller without wrapping; fixedProxy.bulkReserve(\"alice\", 3) intercepts ONLY [bulkReserve]; and calling method.invoke(proxy, mArgs) inside stubProxy invokes the interface default method cleanly without recursion|||buggyProxy ném thẳng InvocationTargetException ra bên gọi mà không bọc thêm; fixedProxy.bulkReserve(\"alice\", 3) CHỈ chặn [bulkReserve]; và gọi method.invoke(proxy, mArgs) trong stubProxy chạy thẳng hàm default của interface mà không đệ quy vô tận",
              "buggyProxy leaks UndeclaredThrowableException; fixedProxy.bulkReserve(\"alice\", 3) intercepts all 4 calls because JDK Dynamic Proxy rewrites bytecode of RealTicketService at load time; and InvocationHandler.invokeDefault works only on Java 21+ virtual threads|||buggyProxy làm rò UndeclaredThrowableException; fixedProxy.bulkReserve(\"alice\", 3) chặn đủ 4 lời gọi vì JDK Dynamic Proxy viết lại bytecode của RealTicketService lúc nạp lớp; và InvocationHandler.invokeDefault chỉ chạy trên virtual thread của Java 21+"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (real run: chay/jvc-11-4-quiz/05-dynamic-proxy-bay.txt, JDK 21.0.9). (5a) Reflection's method.invoke(real, mArgs) wraps ANY exception thrown by real inside checked InvocationTargetException. Because TicketService.reserveOne() declares only QuotaExceededException (NOT InvocationTargetException), the generated JDK Proxy class catches the undeclared checked exception and wraps it in runtime UndeclaredThrowableException — so caller 'catch (QuotaExceededException e)' fails completely! Unwrapping 'catch (InvocationTargetException e) { throw e.getCause(); }' restores the real QuotaExceededException. (5b) JDK Dynamic Proxy wraps an external shell around real; it does NOT rewrite real's bytecode. Inside RealTicketService.bulkReserve(), 'this.reserveOne(user)' invokes the raw target directly, so fixedProxy only logs interceptedMethods=[bulkReserve] (the exact mechanism behind Spring's @Transactional self-invocation pitfall!). (5c) When backing with a real target, method.invoke(real, mArgs) preserves the target's @Override ('RealTicketService/override'); for a targetless stub/RPC proxy (where method.invoke(proxy, mArgs) would recurse infinitely!), JDK 16+ InvocationHandler.invokeDefault(proxy, method, mArgs) invokes the interface's default body ('TicketService/default-interface'). C is the tempting distractor: engineers remember InvocationTargetException exists, yet forget that JDK Proxy re-wraps undeclared checked exceptions into UndeclaredThrowableException, and forget method.invoke(proxy, ...) causes StackOverflowError (lesson 11.2, lab 11.3).|||B đúng (chạy thật: chay/jvc-11-4-quiz/05-dynamic-proxy-bay.txt, JDK 21.0.9). (5a) Lệnh reflection method.invoke(real, mArgs) luôn gói MỌI ngoại lệ của real vào ngoại lệ checked InvocationTargetException. Vì TicketService.reserveOne() chỉ khai báo QuotaExceededException (KHÔNG khai báo InvocationTargetException), lớp Proxy sinh động của JDK bọc ngoại lệ checked lạ đó vào UndeclaredThrowableException — làm khối 'catch (QuotaExceededException e)' của bên gọi trượt hoàn toàn! Chỉ khi bắt 'catch (InvocationTargetException e) { throw e.getCause(); }' mới trả lại đúng QuotaExceededException. (5b) JDK Dynamic Proxy chỉ bọc vỏ ngoài quanh real chứ KHÔNG viết lại bytecode của real. Trong RealTicketService.bulkReserve(), lời gọi 'this.reserveOne(user)' gọi thẳng đối tượng gốc, nên fixedProxy chỉ ghi nhận interceptedMethods=[bulkReserve] (chính là gốc rễ bẫy tự gọi của @Transactional trong Spring!). (5c) Khi có đối tượng đích, method.invoke(real, mArgs) giữ đúng bản @Override ('RealTicketService/override'); còn với proxy stub không có đích (nơi method.invoke(proxy, mArgs) sẽ đệ quy vô tận!), hàm InvocationHandler.invokeDefault(proxy, method, mArgs) từ JDK 16+ cho phép gọi thân default của interface ('TicketService/default-interface'). C là phương án nhiễu hấp dẫn nhất: nhiều người nhớ InvocationTargetException nhưng quên lớp Proxy sẽ bọc tiếp ngoại lệ checked chưa khai báo thành UndeclaredThrowableException và quên method.invoke(proxy, ...) sẽ gây StackOverflowError (bài 11.2, lab 11.3)."
          },
          {
            "question": "In Cau06IteratorVaStrategy on JDK 21: (6a) you iterate over ArrayList [\"S1\", \"S2\", \"S3\"] with for-each, calling list.remove(\"S1\") in run 1 and list.remove(\"S2\") (the penultimate element) in run 2, vs Iterator.remove() in run 3; (6b) you sort jobs [J1(2,null), J2(5,\"vip\"), J3(5,\"alpha\"), J4(2,\"beta\")] using comparingInt(priority).reversed().thenComparing(tag, nullsLast(naturalOrder())), and on a saturated ThreadPoolExecutor(1,1, queue=1) you hot-swap setRejectedExecutionHandler from AbortPolicy to CallerRunsPolicy. What happens?|||Trong Cau06IteratorVaStrategy trên JDK 21: (6a) bạn duyệt ArrayList [\"S1\", \"S2\", \"S3\"] bằng for-each, gọi list.remove(\"S1\") ở lượt 1 và list.remove(\"S2\") (phần tử áp chót) ở lượt 2, so với Iterator.remove() ở lượt 3; (6b) bạn sắp danh sách [J1(2,null), J2(5,\"vip\"), J3(5,\"alpha\"), J4(2,\"beta\")] bằng comparingInt(priority).reversed().thenComparing(tag, nullsLast(naturalOrder())), và trên một ThreadPoolExecutor(1,1, hàng đợi=1) đang đầy bạn đổi nóng setRejectedExecutionHandler từ AbortPolicy sang CallerRunsPolicy. Chuyện gì xảy ra?",
            "options": [
              "Removing \"S1\" throws ConcurrentModificationException (true), whereas removing penultimate \"S2\" throws NO exception (false) and SILENTLY SKIPS \"S3\" (visited=[S1, S2]) because ArrayList.Itr.hasNext() only checks cursor != size without calling checkForComodification(); Iterator.remove() visits all 3 safely; jobs sort to [J3, J2, J4, J1]; and hot-swapping RejectedExecutionHandler switches from RejectedExecutionException to running the overflow task on thread main|||Xoá \"S1\" ném ConcurrentModificationException (true), còn xoá phần tử áp chót \"S2\" KHÔNG ném lỗi (false) và ÂM THẦM BỎ SÓT \"S3\" (visited=[S1, S2]) vì ArrayList.Itr.hasNext() chỉ kiểm cursor != size mà không gọi checkForComodification(); Iterator.remove() duyệt đủ cả 3; danh sách sắp thành [J3, J2, J4, J1]; và đổi nóng RejectedExecutionHandler chuyển từ RejectedExecutionException sang chạy tác vụ tràn ngay trên luồng main",
              "BOTH removing \"S1\" and removing \"S2\" inside for-each throw ConcurrentModificationException because ArrayList.Itr checks modCount != expectedModCount inside hasNext(); jobs sort to [J3, J2, J4, J1]; and CallerRunsPolicy executes the overflow task on a newly spawned temporary worker thread|||CẢ xoá \"S1\" lẫn xoá \"S2\" trong for-each đều ném ConcurrentModificationException vì ArrayList.Itr kiểm modCount != expectedModCount ngay trong hasNext(); danh sách sắp thành [J3, J2, J4, J1]; và CallerRunsPolicy chạy tác vụ tràn trên một luồng worker tạm mới đẻ",
              "Removing \"S2\" throws no exception and still visits \"S3\" normally ([S1, S2, S3]); jobs throw NullPointerException on J1 because Comparator.nullsLast only guards the first key; and ThreadPoolExecutor forbids changing RejectedExecutionHandler after tasks have been submitted|||Xoá \"S2\" không ném lỗi và vẫn duyệt bình thường tới \"S3\" ([S1, S2, S3]); danh sách ném NullPointerException ở J1 vì Comparator.nullsLast chỉ bảo vệ khoá đầu tiên; và ThreadPoolExecutor cấm đổi RejectedExecutionHandler sau khi đã nộp việc",
              "Removing \"S1\" skips \"S2\" silently while removing \"S2\" throws ConcurrentModificationException; jobs sort to [J2, J3, J1, J4] because reversed() reverses the entire chained Comparator including tag; and AbortPolicy silently drops the task|||Xoá \"S1\" âm thầm bỏ sót \"S2\" còn xoá \"S2\" ném ConcurrentModificationException; danh sách sắp thành [J2, J3, J1, J4] vì reversed() đảo luôn cả chuỗi Comparator phía sau kể cả tag; và AbortPolicy âm thầm bỏ việc"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (real run: chay/jvc-11-4-quiz/06-iterator-va-strategy.txt, JDK 21.0.9). (6a) Open java.base/java/util/ArrayList.java in $JAVA_HOME/lib/src.zip (OpenJDK 21.0.9, lines 1043-1058): hasNext() is literally 'return cursor != size;' — it does NOT call checkForComodification()! When you remove \"S1\" at cursor=1, size drops 3->2, cursor != size (1 != 2) is true, so the loop enters next() and immediately throws ConcurrentModificationException (removeFirstCME=true). When you remove the penultimate element \"S2\" at cursor=2, size drops 3->2, so cursor != size (2 != 2) returns FALSE: the loop exits silently with NO exception (removePenultCME=false) and NEVER visits \"S3\" (visitedPenult=[S1, S2])! Iterator.remove() resets cursor=lastRet and syncs expectedModCount=modCount so all 3 items are visited safely (safeVisited=[S1, S2, S3], safeRemaining=[S1, S3]). (6b) Two textbook JDK Strategy patterns: Comparator.comparingInt(Job::priority).reversed() reverses ONLY the priority key (5 before 2), then .thenComparing(Job::tag, Comparator.nullsLast(Comparator.naturalOrder())) orders \"alpha\" before \"vip\" and places null tag J1 last -> [J3, J2, J4, J1]; and ThreadPoolExecutor.setRejectedExecutionHandler() hot-swaps the rejection Strategy at runtime from AbortPolicy (RejectedExecutionException) to CallerRunsPolicy (runs right on submitting thread main). B is the tempting distractor: nearly everyone assumes fail-fast iterators catch EVERY structural removal in a for-each loop, forgetting that hasNext() skips checkForComodification() (lesson 11.2, lab 11.3).|||A đúng (chạy thật: chay/jvc-11-4-quiz/06-iterator-va-strategy.txt, JDK 21.0.9). (6a) Mở java.base/java/util/ArrayList.java trong $JAVA_HOME/lib/src.zip (OpenJDK 21.0.9, dòng 1043-1058): hàm hasNext() chỉ viết đúng một dòng 'return cursor != size;' — KHÔNG gọi checkForComodification()! Khi xoá \"S1\" lúc cursor=1, size giảm 3->2, cursor != size (1 != 2) là true nên vòng lặp gọi next() và ném ngay ConcurrentModificationException (removeFirstCME=true). Nhưng khi xoá phần tử áp chót \"S2\" lúc cursor=2, size giảm 3->2, cursor != size (2 != 2) trả FALSE: vòng lặp thoát êm ru KHÔNG ném lỗi (removePenultCME=false) và BỎ SÓT hoàn toàn \"S3\" (visitedPenult=[S1, S2])! Chỉ Iterator.remove() (hoặc removeIf) mới kéo cursor=lastRet và cập nhật expectedModCount=modCount để duyệt đủ cả 3 (safeVisited=[S1, S2, S3], safeRemaining=[S1, S3]). (6b) Hai mẫu Strategy kinh điển trong JDK: Comparator.comparingInt(Job::priority).reversed() chỉ đảo khoá priority (5 trước 2), rồi .thenComparing(Job::tag, Comparator.nullsLast(Comparator.naturalOrder())) xếp \"alpha\" trước \"vip\" và đẩy tag null J1 xuống cuối -> [J3, J2, J4, J1]; và ThreadPoolExecutor.setRejectedExecutionHandler() đổi nóng chiến lược từ chối lúc chạy từ AbortPolicy (RejectedExecutionException) sang CallerRunsPolicy (chạy ngay trên luồng nộp main). B là phương án nhiễu hấp dẫn nhất: đa số người học tin rằng fail-fast bắt được MỌI lệnh remove trong for-each, quên mất hasNext() không kiểm checkForComodification() (bài 11.2, lab 11.3)."
          },
          {
            "question": "In Cau07TemplateFlowCommand on JDK 21: (7a) StepRangeList extends AbstractList overriding only get(int) and size(), while TwoSlotGate wraps an AbstractQueuedSynchronizer subclass overriding tryAcquireShared/tryReleaseShared for 2 permits across 6 threads; (7b) SubmissionPublisher (buffer size 2, single-thread executor) sends 8 events to a 25 ms/item subscriber via submit() vs offer(); (7c) Executors.callable(runnable, \"DONE-OK\") is run inside a FutureTask. Which statement is completely true?|||Trong Cau07TemplateFlowCommand trên JDK 21: (7a) StepRangeList kế thừa AbstractList chỉ ghi đè get(int) và size(), còn TwoSlotGate bọc lớp con AbstractQueuedSynchronizer ghi đè tryAcquireShared/tryReleaseShared với 2 suất cho 6 luồng; (7b) SubmissionPublisher (đệm cỡ 2, executor 1 luồng) gửi 8 sự kiện tới subscriber xử lý 25 ms/mục bằng submit() so với offer(); (7c) Executors.callable(runnable, \"DONE-OK\") chạy bên trong FutureTask. Phát biểu nào hoàn toàn đúng?",
            "options": [
              "AbstractList requires overriding indexOf() and iterator() manually; AQS lets subclasses override acquireShared() directly to replace its FIFO queue; SubmissionPublisher.submit() drops excess items non-blockingly while offer() blocks the publisher; and Executors.callable() returns a CompletableFuture|||AbstractList bắt buộc ghi đè thủ công cả indexOf() và iterator(); AQS cho lớp con ghi đè thẳng acquireShared() để thay hàng đợi FIFO; SubmissionPublisher.submit() bỏ bớt mục thừa không chặn còn offer() chặn luồng phát; và Executors.callable() trả về một CompletableFuture",
              "StepRangeList gets indexOf(20)=2 and UnsupportedOperationException on add() for free from AbstractList; AQS locks the skeleton in final acquireShared() while calling hook tryAcquireShared(); BOTH submit() and offer() deliver all 8 events with 0 drops because Flow.defaultBufferSize()=256 overrides buffer size 2; and Executors.callable() wraps via RunnableAdapter|||StepRangeList nhận sẵn indexOf(20)=2 và UnsupportedOperationException khi gọi add() từ AbstractList; AQS khoá khung trong hàm final acquireShared() và gọi móc tryAcquireShared(); CẢ submit() lẫn offer() đều giao đủ 8 sự kiện với 0 bị bỏ vì Flow.defaultBufferSize()=256 ghi đè cỡ đệm 2; và Executors.callable() bọc qua RunnableAdapter",
              "StepRangeList gets indexOf(20)=2 and UnsupportedOperationException on add() for free; AQS calls tryAcquireShared() inside final acquireShared(); submit() delivers 8/8 while blocking the publisher (backpressure) and offer() drops excess items non-blockingly; and java.util.Observable is preferred over Flow API in JDK 21 because Observable supports backpressure natively|||StepRangeList nhận sẵn indexOf(20)=2 và UnsupportedOperationException khi add(); AQS gọi tryAcquireShared() trong hàm final acquireShared(); submit() giao đủ 8/8 bằng cách chặn luồng phát (áp lực ngược) còn offer() bỏ mục thừa không chặn; và java.util.Observable được khuyên dùng hơn Flow API trên JDK 21 vì Observable hỗ trợ áp lực ngược sẵn",
              "StepRangeList inherits indexOf(20)=2 and UnsupportedOperationException on add() via AbstractList's Template Method; AQS keeps queueing/parking inside public final acquireShared() and delegates only state transitions to tryAcquireShared()/tryReleaseShared() (enforcing peakActive=2, 6/6 finished); Flow's submit() applies blocking backpressure (8 delivered, 0 dropped, publisher blocked ~163 ms) while offer() never blocks the publisher and drops overflow (3 delivered, 5 dropped, ~0 ms illustrative, defaultBuf=256); and Executors.callable() uses Adapter RunnableAdapter inside Command FutureTask|||StepRangeList kế thừa sẵn indexOf(20)=2 và UnsupportedOperationException khi add() nhờ Template Method của AbstractList; AQS khoá cơ chế xếp hàng/đỗ luồng trong public final acquireShared() và chỉ uỷ quyền đổi trạng thái cho tryAcquireShared()/tryReleaseShared() (giữ peakActive=2, 6/6 xong); submit() của Flow áp áp lực ngược chặn luồng phát (giao 8, bỏ 0, luồng phát bị chặn ~163 ms) còn offer() không chặn luồng phát và bỏ mục tràn (minh hoạ giao 3, bỏ 5, ~0 ms, defaultBuf=256); và Executors.callable() dùng Adapter RunnableAdapter bên trong Command FutureTask"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (real run: chay/jvc-11-4-quiz/07-template-flow-command.txt, JDK 21.0.9). (7a) Template Method in JDK source: AbstractList (java.base/java/util/AbstractList.java in $JAVA_HOME/lib/src.zip, OpenJDK 21.0.9) provides indexOf() (line 186), iterator() (line 300), and add/set/remove throwing UnsupportedOperationException (lines 137-170) once you implement get(int) and size(), while toString() comes from superclass AbstractCollection (list=[10, 15, 20, 25], indexOf20=2, addErr=UnsupportedOperationException). In AbstractQueuedSynchronizer (java.base/java/util/concurrent/locks/AbstractQueuedSynchronizer.java:1022-1114 in $JAVA_HOME/lib/src.zip, OpenJDK 21.0.9), acquire()/acquireShared() are public FINAL — subclasses cannot break the FIFO queue/LockSupport mechanics and only override hooks tryAcquireShared()/tryReleaseShared() (peakActive=2, finished=6/6; always call gate.acquire() BEFORE try { ... } finally { gate.release(); }). (7b) JEP 266 (JDK 9) introduced java.util.concurrent.Flow; also in JDK 9, java.util.Observable/Observer were marked deprecated (a separate change, not part of JEP 266 — they had no backpressure, no type safety, forced extending a class with protected setChanged(), and dispatched synchronously with unspecified order). With buffer capacity 2 (default is Flow.defaultBufferSize()=256), submit() blocks the publisher when the slow subscriber's buffer fills (delivered=8, dropped=0, publishBlockedMs=163 ms illustrative), whereas offer() returns immediately (~0 ms) and drops items that cannot fit (delivered=3, dropped=5, sum=8 illustrative). (7c) Executors.callable(Runnable, V) adapts a Runnable Command into a Callable<V> via private Executors$RunnableAdapter (java.base/java/util/concurrent/Executors.java:564-578 in $JAVA_HOME/lib/src.zip, OpenJDK 21.0.9), executed by FutureTask (result=DONE-OK, sideEffect=1). C is the tempting distractor: it gets Template Method and Flow right, then slips in the false claim that deprecated Observable supports backpressure (lesson 11.2, lab 11.3).|||D đúng (chạy thật: chay/jvc-11-4-quiz/07-template-flow-command.txt, JDK 21.0.9). (7a) Template Method trong mã nguồn JDK: AbstractList (java.base/java/util/AbstractList.java trong $JAVA_HOME/lib/src.zip, OpenJDK 21.0.9) cho sẵn indexOf() (dòng 186), iterator() (dòng 300), cùng add/set/remove ném UnsupportedOperationException (dòng 137-170) khi bạn cài get(int) và size(); còn toString() đến từ lớp cha AbstractCollection (list=[10, 15, 20, 25], indexOf20=2, addErr=UnsupportedOperationException). Trong AbstractQueuedSynchronizer (java.base/java/util/concurrent/locks/AbstractQueuedSynchronizer.java:1022-1114 trong $JAVA_HOME/lib/src.zip, OpenJDK 21.0.9), acquire()/acquireShared() là public FINAL — lớp con không thể phá khung hàng đợi FIFO/LockSupport mà chỉ ghi đè các móc tryAcquireShared()/tryReleaseShared() (peakActive=2, finished=6/6; luôn đặt gate.acquire() TRƯỚC try { ... } finally { gate.release(); }). (7b) JEP 266 (JDK 9) bổ sung java.util.concurrent.Flow; cũng trong JDK 9, java.util.Observable/Observer bị đánh dấu deprecated (thay đổi riêng, không thuộc JEP 266 — chúng thiếu áp lực ngược, thiếu an toàn kiểu, ép kế thừa lớp với setChanged() là protected, và thông báo đồng bộ với thứ tự không được đặc tả). Với đệm cỡ 2 (mặc định Flow.defaultBufferSize()=256), submit() chặn luồng phát khi đệm subscriber chậm bị đầy (giao 8, bỏ 0, minh hoạ publishBlockedMs=163 ms), còn offer() trả về ngay (~0 ms) và bỏ mục tràn (minh hoạ giao 3, bỏ 5, tổng 8). (7c) Executors.callable(Runnable, V) chuyển đổi Command Runnable thành Callable<V> qua lớp kín Executors$RunnableAdapter (java.base/java/util/concurrent/Executors.java:564-578 trong $JAVA_HOME/lib/src.zip, OpenJDK 21.0.9), chạy trong FutureTask (result=DONE-OK, sideEffect=1). C là phương án nhiễu hấp dẫn nhất: đúng hết phần Template Method và Flow nhưng cài bẫy sai ở cuối khi khen Observable đã bị deprecate có hỗ trợ áp lực ngược (bài 11.2, lab 11.3)."
          },
          {
            "question": "You review a PR adding Chapter 11 patterns to CTCache Milestone 11 (reproduced in Cau08CtCacheTichHop): (i) the hot SET path calls auditPublisher.submit(event) to notify a slow 30 ms/event best-effort telemetry/audit subscriber; (ii) the RBAC Dynamic Proxy checks only 'if (\"put\".equals(method.getName()))' while CoreMiniCache.batchPut() calls this.put(); (iii) CacheConfig.Builder stores tags with Collections.unmodifiableList(builderTags). What are the real bugs and the right fixes?|||Bạn review một PR gắn các mẫu Chương 11 vào CTCache Mốc 11 (tái hiện trong Cau08CtCacheTichHop): (i) đường nóng SET gọi auditPublisher.submit(event) để báo cho subscriber ghi telemetry/audit không cốt lõi chậm 30 ms/sự kiện; (ii) Dynamic Proxy phân quyền chỉ kiểm 'if (\"put\".equals(method.getName()))' trong khi CoreMiniCache.batchPut() gọi this.put(); (iii) CacheConfig.Builder lưu danh sách tags bằng Collections.unmodifiableList(builderTags). Đâu là các lỗi thật sự và cách sửa đúng?",
            "options": [
              "All three choices are safe in production: submit() is asynchronous so it never blocks SET; JDK Dynamic Proxy intercepts this.put() inside batchPut(); and Collections.unmodifiableList(builderTags) makes the config fully immutable|||Cả ba lựa chọn đều an toàn trên production: submit() chạy bất đồng bộ nên không bao giờ chặn SET; JDK Dynamic Proxy chặn được cả this.put() trong batchPut(); và Collections.unmodifiableList(builderTags) làm cấu hình bất biến hoàn toàn",
              "Only (ii) is a bug (self-invocation bypasses RBAC); (i) submit() never stalls the SET caller because SubmissionPublisher uses a background thread, and (iii) unmodifiableList prevents builderTags.add(\"ROGUE\") from affecting the built config|||Chỉ (ii) là lỗi (tự gọi đi tắt qua RBAC); (i) submit() không bao giờ làm chậm luồng gọi SET vì SubmissionPublisher dùng luồng nền, và (iii) unmodifiableList chặn được builderTags.add(\"ROGUE\") ảnh hưởng cấu hình đã dựng",
              "ALL THREE are real bugs: (i) submit() stalls the hot SET caller once the slow subscriber's buffer fills (~115 ms vs ~0 ms) — switch to offer() with a drop counter and a dedicated executor (for non-critical telemetry; mandatory audit must use durable outbox/queue); (ii) checking only \"put\" lets GUEST bypass RBAC via batchPut() calling this.put() (writing \"hacked\") — enforce default-deny in the proxy and move batch coordination outside the target; (iii) unmodifiableList is a live view leaking later builderTags.add(\"ROGUE\") — take a List.copyOf(builderTags) snapshot in build()|||CẢ BA đều là lỗi thật: (i) submit() làm nghẽn luồng nóng SET khi đệm subscriber chậm bị đầy (~115 ms so với ~0 ms) — đổi sang offer() có bộ đếm bị bỏ và executor riêng (chỉ cho telemetry không cốt lõi; audit bắt buộc phải ghi bền qua outbox/queue); (ii) chỉ kiểm \"put\" khiến GUEST vượt rào RBAC qua batchPut() gọi this.put() (ghi trót lọt \"hacked\") — chặn mặc định (default-deny) ở proxy và tách điều phối lô ra ngoài đối tượng đích; (iii) unmodifiableList là góc nhìn sống làm rò builderTags.add(\"ROGUE\") về sau — chụp bản sao List.copyOf(builderTags) trong build()",
              "Fix (i) by raising SubmissionPublisher buffer size to Integer.MAX_VALUE; fix (ii) by wrapping CoreMiniCache in a second Decorator; and fix (iii) by returning Arrays.asList(builderTags.toArray()) instead of List.copyOf()|||Sửa (i) bằng cách nâng cỡ đệm SubmissionPublisher lên Integer.MAX_VALUE; sửa (ii) bằng cách bọc CoreMiniCache thêm một lớp Decorator nữa; và sửa (iii) bằng cách trả Arrays.asList(builderTags.toArray()) thay vì List.copyOf()"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (real run: chay/jvc-11-4-quiz/08-ctcache-tich-hop-mau.txt, JDK 21.0.9). (i) Even though SubmissionPublisher delivers on a background executor, submit() is a BLOCKING backpressure call: once the slow subscriber's bounded buffer fills, the hot SET caller thread itself freezes (illustrative submitHotMs=115 ms vs offerHotMs=0 ms with 2 delivered, 4 dropped). Switching to offer() with a drop metric + dedicated executor (never starving ForkJoinPool.commonPool()) is ONLY valid for non-critical telemetry/metrics; mandatory security or compliance audit logs that cannot be lost must be persisted durably (transactional outbox or durable message queue), accepting backpressure or rejecting the request rather than silently dropping events, and always close both publisher and executor cleanly on shutdown. (ii) Checking only method.getName().equals(\"put\") combined with batchPut() calling this.put() lets GUEST bypass RBAC completely (leakyBatchWrote=hacked)! Apply default-deny in the InvocationHandler (defaultDeny=DENIED:batchPut) and pull batch orchestration outside the target so every write goes through the proxy. (iii) Returning Collections.unmodifiableList(builderTags) keeps a live Decorator view over the builder's mutable list, so reusing the builder (builderTags.add(\"ROGUE\")) silently corrupts already-built configs (buggyView=[L1, ROGUE] vs safeCopy=[L1] via List.copyOf()). B is the tempting distractor: many developers assume SubmissionPublisher.submit() is fire-and-forget non-blocking simply because delivery runs on a background thread (lessons 11.1, 11.2, lab 11.3).|||C đúng (chạy thật: chay/jvc-11-4-quiz/08-ctcache-tich-hop-mau.txt, JDK 21.0.9). (i) Dù SubmissionPublisher giao việc trên executor nền, submit() là lệnh áp lực ngược CÓ CHẶN: khi đệm hữu hạn của subscriber chậm đầy, chính luồng nóng đang chạy SET bị đứng hình (minh hoạ submitHotMs=115 ms so với offerHotMs=0 ms giao 2, bỏ 4). Dùng offer() kèm chỉ số đếm mục bỏ + executor riêng (tránh làm đói ForkJoinPool.commonPool()) CHỈ bỏ được với telemetry/metrics không cốt lõi; còn audit bảo mật hay tuân thủ bắt buộc phải đủ thì phải ghi bền (outbox hoặc message queue), chấp nhận áp lực ngược hoặc từ chối request chứ không âm thầm bỏ, và luôn đóng sạch cả publisher lẫn executor khi tắt. (ii) Chỉ kiểm method.getName().equals(\"put\") cộng với batchPut() gọi this.put() khiến GUEST vượt rào RBAC ghi trót lọt (leakyBatchWrote=hacked)! Phải áp nguyên tắc mặc định từ chối (default-deny) ở InvocationHandler (defaultDeny=DENIED:batchPut) và tách điều phối lô ra ngoài đối tượng đích. (iii) Trả Collections.unmodifiableList(builderTags) chỉ tạo góc nhìn sống lên danh sách thay đổi được của builder, nên khi tái dùng builder (builderTags.add(\"ROGUE\")) sẽ âm thầm làm bẩn cấu hình đã dựng (buggyView=[L1, ROGUE] so với safeCopy=[L1] bằng List.copyOf()). B là phương án nhiễu hấp dẫn nhất: nhiều người nhầm SubmissionPublisher.submit() không bao giờ chặn luồng gọi chỉ vì nó đẩy việc sang luồng nền (bài 11.1, 11.2, lab 11.3)."
          }
        ]
      },
    },
  ],
};
