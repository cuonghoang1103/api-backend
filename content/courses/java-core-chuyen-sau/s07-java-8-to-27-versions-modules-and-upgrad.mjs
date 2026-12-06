/**
 * java-core-chuyen-sau — Chapter 7 — Java 8 to 27: versions, modules and upgrades / Chương 7 — Java 8 tới 27: phiên bản, module và nâng cấp
 * Soạn: Claude Sonnet 5.5 (claude -p, gói Max) theo scratchpad agy-a-java-core-chuyen-sau/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật JDK 21, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-12-01T15:52. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 7 — Java 8 to 27: versions, modules and upgrades|||Chương 7 — Java 8 tới 27: phiên bản, module và nâng cấp",
  description: "Phiên bản nào thêm gì, module, và nâng cấp dự án thật.",
  lessons: [
    {
      title: "7.1 — Java 8 → 27 release by release: LTS, previews and the features interviews ask about|||7.1 — Java 8 → 27 từng phiên bản: LTS, preview và những tính năng phỏng vấn hay hỏi",
      slug: "jvc-7-1-tung-phien-ban",
      type: "LESSON",
      isFreePreview: true,
      description: "Giải thích nhịp phát hành 6 tháng (JEP 322) và cam kết LTS 8/11/17/21/25, bản đồ đầy đủ JEP từ Java 8 tới 27, chứng minh tận cấp bytecode sự khác biệt giữa Preview (minor 65535), Incubator (jdk.incubator.*, minor 0) và Experimental VM option, phân biệt OpenJDK với các nhà phân phối đạt TCK, và hướng dẫn đọc trang JEP như kỹ sư thực chiến.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.1 · Java versions, LTS &amp; JEPs</span>
<h2>Java 8 → 27 release by release: why the 6-month train changed Java, how Preview differs from Incubator, and what interviews actually ask</h2>
<p class="lead">If you learned Java on JDK 8 in university, jumped straight to Spring Boot on JDK 21, and now see JDK 25 LTS and JDK 27 in tech news, the version numbers can feel chaotic. In a backend interview at the 1–4-year mark, interviewers rarely ask you to recite every release date — they test whether you understand <em>how</em> Java ships (the 6-month time-based cadence vs. vendor-backed LTS), which runtime and API milestones actually matter between Java 8 and 27, why shipping <code>--enable-preview</code> to production breaks upgrades, how OpenJDK distributions and licenses work in real Dockerfiles, and how to verify any claim directly on a JEP page instead of trusting outdated blog posts.</p>

<h3>What you will be able to do</h3>
<ul>
<li>Explain the 6-month time-based release model (JEP 322), inspect <code>Runtime.version()</code> and classfile major versions (<code>44 + N</code>, from 52 for Java 8 to 71 for Java 27), and explain why LTS is a vendor support commitment rather than a separate "more stable" JVM branch.</li>
<li>Navigate the Java 8 → 27 roadmap by era and JEP number — covering the runtime, GC, security, and API milestones interviewers ask about beyond <code>record</code>, <code>sealed</code>, and virtual threads, including post-21 highlights up to JDK 25 LTS, 26, and 27.</li>
<li>Prove with live <code>javac</code>, <code>javap -v</code>, and JVM runs the exact mechanical difference between <strong>Standard</strong>, <strong>Preview (JEP 12, <code>minor version: 65535</code>)</strong>, <strong>Incubator (<code>jdk.incubator.*</code>, <code>minor version: 0</code>)</strong>, and <strong>Experimental VM options (<code>-XX:+UnlockExperimentalVMOptions</code>)</strong>.</li>
<li>Distinguish OpenJDK upstream from TCK-verified vendor distributions (Eclipse Temurin, Amazon Corretto, Azul Zulu, Microsoft Build of OpenJDK, Oracle OpenJDK vs. Oracle JDK), inspect <code>&#36;JAVA_HOME/release</code>, and explain the licensing and security stakes of choosing a runtime.</li>
<li>Dissect any JEP page on <code>openjdk.org</code> (Status, Release, Relates to, Goals vs. Non-Goals, Alternatives) and separate frozen JEP proposals from living JLS/JVMS and Javadoc contracts.</li>
</ul>

<div class="callout ok"><p>↪ Already covered on this site: <a href="/courses/spring-boot/learn?lessonSlug=sb-1-1-record-var">Spring Boot — 1.1 Record, var &amp; immutability</a> teaches <code>record</code>, compact constructors, and <code>var</code> in depth; <a href="/courses/spring-boot/learn?lessonSlug=sb-1-2-pattern-matching">Spring Boot — 1.2 Sealed, pattern matching &amp; switch</a> covers <code>sealed</code>, exhaustiveness, and record patterns; <a href="/courses/spring-boot/learn?lessonSlug=sb-2-5-virtual-threads">Spring Boot — 2.5 Virtual threads</a> measures virtual threads and Java 21 pinning; <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs3-on">PRO192 — CS.3 exercises</a> drills rewriting modern Java back to JDK 8; and <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-1-java-8-17">Legacy Code — 7.1 Java 8 → 17/21</a> walks through a 5-commit project upgrade (<code>jdeps</code>, <code>--release</code>, CLDR locale). This lesson <strong>does not repeat</strong> those syntax lessons or examples; instead we build the complete Java 8 → 27 JEP map, dissect Preview vs. Incubator vs. Experimental inside the compiler and bytecode, unpack JDK distributions &amp; licensing, and practice reading JEPs like a senior engineer. For module encapsulation mechanics see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">Lesson 7.2</a>; for step-by-step 8 → 17 → 21 → 25 migration playbooks see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">Lesson 7.3</a>.</p></div>

<h3>0. Setup and step-by-step runs</h3>
<p>You only need JDK 21 installed locally (<code>java -version</code> prints 21). Save the five demo files into a folder and run these commands in order. Every output block in this lesson is copied verbatim from real runs on the author's machine (<strong>JDK 21.0.9 OpenJDK Homebrew, macOS arm64, 10 cores</strong> — your vendor string, OS architecture, and SIMD lane width may differ, while the compiler/JVM mechanics are identical):</p>
<pre><code class="language-bash">java 01-phien-ban-va-nha-phan-phoi.java                                          <span class="tok-comment"># section 1: Runtime.version(), vendor props, release file</span>
javap -p 'java.lang.Runtime&#36;Version'                                             <span class="tok-comment"># section 1: JEP 322 vs deprecated JEP 223 methods</span>
javac --release 8  -d build/r8  05-classfile-check.java &amp;&amp; javap -v build/r8/ClassfileCheck.class  | grep version
javac --release 21 -d build/r21 05-classfile-check.java &amp;&amp; javap -v build/r21/ClassfileCheck.class | grep version
java 02-tinh-nang-theo-moc-jdk.java                                              <span class="tok-comment"># section 2: JDK 9 → 21 runtime &amp; API highlights</span>
javac 03-preview-structured.java                                                 <span class="tok-comment"># section 3: preview fails without --enable-preview</span>
javac --release 21 --enable-preview -Xlint:preview -d build/p1 03-preview-structured.java
javap -v build/p1/PreviewStructured.class | head -n 12                           <span class="tok-comment"># section 3: minor version: 65535</span>
java -cp build/p1 PreviewStructured                                              <span class="tok-comment"># section 3: runtime rejects preview without flag</span>
java --enable-preview -cp build/p1 PreviewStructured                             <span class="tok-comment"># section 3: runs with --enable-preview</span>
javac --add-modules jdk.incubator.vector -d build/i1 04-incubator-vector.java    <span class="tok-comment"># section 3: incubator module</span>
javap -v build/i1/IncubatorVector.class | head -n 12                             <span class="tok-comment"># section 3: minor version: 0</span>
java --add-modules jdk.incubator.vector -cp build/i1 IncubatorVector             <span class="tok-comment"># section 3: SIMD vector addition</span>
java -XX:+UseEpsilonGC -version                                                  <span class="tok-comment"># section 3: experimental VM option blocked</span>
java -XX:+UnlockExperimentalVMOptions -XX:+UseEpsilonGC -version                 <span class="tok-comment"># section 3: experimental VM option unlocked</span></code></pre>

<h3>1. The 6-month release train, LTS cadence (8 / 11 / 17 / 21 / 25) and <code>Runtime.Version</code></h3>
<p>Everyday analogy: before Java 10, releasing a new JDK worked like a charter coach that waited in the parking lot until every single passenger showed up. If one giant feature slipped — like the module system (Project Jigsaw) in Java 9 — the entire bus waited three and a half years (Java 8 shipped in March 2014; Java 9 did not arrive until September 2017). Starting with <strong>JDK 10 (March 2018)</strong> and <strong>JEP 322 (Time-Based Release Versioning)</strong>, OpenJDK switched to a <strong>commuter train model</strong>: a new feature release departs strictly every <strong>six months</strong> (March and September). Whichever JEPs are finished and tested board the train; any unfinished JEP simply waits for the next train six months later instead of delaying the whole platform.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">3/2014 · LTS</span><span class="lz-t">JDK 8 (class 52)</span><span class="lz-d">Last pre-train mega-release (lambdas, Streams, <code>java.time</code>). Still used in university PE exams (PRO192) and legacy banks.</span></div>
<div class="lz-step"><span class="lz-k">9/2017 → 3/2018</span><span class="lz-t">JDK 9 → JDK 10</span><span class="lz-d">JDK 9 ships Modules &amp; Compact Strings. JDK 10 launches the 6-month time-based cadence (JEP 322).</span></div>
<div class="lz-step"><span class="lz-k">9/2018 · LTS</span><span class="lz-t">JDK 11 (class 55)</span><span class="lz-d">First LTS on the 6-month train (3-year gap from 11 to 17). Removes Java EE/CORBA, adds HTTP Client &amp; open-source JFR.</span></div>
<div class="lz-step"><span class="lz-k">9/2021 · LTS</span><span class="lz-t">JDK 17 (class 61)</span><span class="lz-d">Starts the 2-year LTS rhythm. Seals JDK internals (JEP 403), stabilizes records &amp; sealed classes. Minimum baseline for Spring Boot 3.</span></div>
<div class="lz-step"><span class="lz-k">9/2023 · LTS</span><span class="lz-t">JDK 21 (class 65)</span><span class="lz-d">GA 19/9/2023. Virtual Threads, pattern matching for <code>switch</code>, record patterns, Sequenced Collections, Generational ZGC.</span></div>
<div class="lz-step"><span class="lz-k">9/2025 · LTS</span><span class="lz-t">JDK 25 (class 69)</span><span class="lz-d">GA 16/9/2025. Scoped Values, Compact Source Files, Compact Object Headers (product flag), AOT caching, Generational Shenandoah.</span></div>
<div class="lz-step"><span class="lz-k">2026 · Feature</span><span class="lz-t">JDK 26 &amp; 27 (70–71)</span><span class="lz-d">JDK 26 (GA 17/3/2026) adds HTTP/3 &amp; <code>final</code> warnings. JDK 27 (GA 15/9/2026) makes Compact Object Headers &amp; G1 default everywhere.</span></div>
</div>

<p>Here is the single most misunderstood fact about LTS: <strong>an LTS release is NOT engineered differently from a non-LTS release inside OpenJDK.</strong> Every six-month release (JDK 22, 23, 24, 25, 26, 27) passes the exact same quality bar and TCK conformance suite. The word <strong>LTS (Long-Term Support)</strong> is purely a <em>maintenance and security-patching promise</em> made by JDK vendors (Oracle, Eclipse Adoptium/Temurin, Amazon Corretto, Azul, Microsoft, Red Hat, and others): instead of stopping security patches after 6 months when the next feature release arrives, vendors keep backporting security fixes and bug fixes to LTS lines (8, 11, 17, 21, 25) for years. Crucially, <strong>each vendor sets its own LTS support window</strong> — never quote a blanket number of years without naming the vendor and checking its lifecycle page.</p>

<p>Inside the JDK, version numbers follow the <strong>JEP 322</strong> four-part scheme: <code>&#36;FEATURE.&#36;INTERIM.&#36;UPDATE.&#36;PATCH</code>. For example, <code>21.0.9</code> means feature release <code>21</code>, interim <code>0</code> (reserved, currently always 0 on the 6-month cadence), security/bug update <code>9</code>, and emergency patch <code>0</code>. Let's inspect <code>Runtime.version()</code>, vendor properties, and the <code>&#36;JAVA_HOME/release</code> metadata file directly on JDK 21:</p>
<pre><code class="language-java"><span class="tok-comment">// 01-phien-ban-va-nha-phan-phoi.java — Inspect JEP 322 Runtime.Version, vendor properties, and release file</span>
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

class PhienBanVaNhaPhanPhoi {
    public static void main(String[] args) throws IOException {
        Runtime.Version v = Runtime.version();
        System.out.println("=== 1. Runtime.version() (JEP 322) ===");
        System.out.println("full    = " + v);
        System.out.println("feature = " + v.feature()
                + ", interim = " + v.interim()
                + ", update = " + v.update()
                + ", patch = " + v.patch());

        System.out.println("&#92;n=== 2. So sanh Runtime.Version.parse() ===");
        List&lt;Runtime.Version&gt; cacBan = List.of(
                Runtime.Version.parse("25.0.1"),
                Runtime.Version.parse("11.0.24"),
                Runtime.Version.parse("21.0.9"),
                Runtime.Version.parse("17.0.12"),
                Runtime.Version.parse("27")
        );
        cacBan.stream().sorted().forEach(ver -&gt;
                System.out.println("  feature=" + ver.feature() + "  raw=" + ver));

        System.out.println("&#92;n=== 3. Thuoc tinh nha phan phoi (System properties) ===");
        for (String key : List.of(
                "java.version",
                "java.vendor",
                "java.vm.name",
                "java.vm.vendor",
                "java.runtime.name",
                "java.specification.version",
                "java.class.version")) {
            System.out.printf("  %-27s = %s%n", key, System.getProperty(key));
        }

        System.out.println("&#92;n=== 4. Tep &#36;JAVA_HOME/release ===");
        Path releaseFile = Path.of(System.getProperty("java.home"), "release");
        if (Files.exists(releaseFile)) {
            for (String line : Files.readAllLines(releaseFile)) {
                if (line.startsWith("MODULES=")) {
                    int count = line.substring("MODULES=".length())
                            .replace("&#92;"", "").trim().split("&#92;&#92;s+").length;
                    System.out.println("  MODULES=&lt;" + count + " modules&gt;");
                } else if (!line.isBlank()) {
                    System.out.println("  " + line);
                }
            }
        }
    }
}</code></pre>
<div class="out">=== 1. Runtime.version() (JEP 322) ===
full    = 21.0.9
feature = 21, interim = 0, update = 9, patch = 0

=== 2. So sanh Runtime.Version.parse() ===
  feature=11  raw=11.0.24
  feature=17  raw=17.0.12
  feature=21  raw=21.0.9
  feature=25  raw=25.0.1
  feature=27  raw=27

=== 3. Thuoc tinh nha phan phoi (System properties) ===
  java.version                = 21.0.9
  java.vendor                 = Homebrew
  java.vm.name                = OpenJDK 64-Bit Server VM
  java.vm.vendor              = Homebrew
  java.runtime.name           = OpenJDK Runtime Environment
  java.specification.version  = 21
  java.class.version          = 65.0

=== 4. Tep $JAVA_HOME/release ===
  IMPLEMENTOR="Homebrew"
  IMPLEMENTOR_VERSION="Homebrew"
  JAVA_RUNTIME_VERSION="21.0.9"
  JAVA_VERSION="21.0.9"
  JAVA_VERSION_DATE="2025-10-21"
  LIBC="default"
  MODULES=&lt;69 modules&gt;
  OS_ARCH="aarch64"
  OS_NAME="Darwin"
  SOURCE=""</div>

<p><strong>Inside the JDK:</strong> Run <code>javap -p 'java.lang.Runtime&#36;Version'</code> and you can literally see the history of Java's numbering change frozen in the API. JDK 9 (JEP 223) originally named the getters <code>major()</code>, <code>minor()</code>, <code>security()</code>. One release later, JDK 10 (JEP 322) renamed them to <code>feature()</code>, <code>interim()</code>, <code>update()</code>, <code>patch()</code> and deprecated the old three — while keeping them forever for backwards compatibility:</p>
<pre><code class="language-bash">javap -p 'java.lang.Runtime&#36;Version'</code></pre>
<div class="out">Compiled from "Runtime.java"
public final class java.lang.Runtime$Version implements java.lang.Comparable&lt;java.lang.Runtime$Version&gt; {
  private final java.util.List&lt;java.lang.Integer&gt; version;
  private final java.util.Optional&lt;java.lang.String&gt; pre;
  private final java.util.Optional&lt;java.lang.Integer&gt; build;
  private final java.util.Optional&lt;java.lang.String&gt; optional;
…
  public int feature();
  public int interim();
  public int update();
  public int patch();
  public int major();
  public int minor();
  public int security();
…
}</div>

<p>Notice one more property from Demo 1: <code>java.class.version = 65.0</code>. Every Java feature release <code>N</code> increments the JVMS classfile <code>major_version</code> by 1 using the formula <strong><code>major_version = 44 + N</code></strong> (recall <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-1-bytecode-javap">Lesson 1.1</a>). Let's prove this across four LTS targets using <code>javac --release</code> on JDK 21:</p>
<pre><code class="language-java"><span class="tok-comment">// 05-classfile-check.java — Minimal class compiled across LTS targets</span>
class ClassfileCheck {
    public static void main(String[] args) {
        System.out.println("ok");
    }
}</code></pre>
<div class="out">=== --release 8 ===
warning: [options] source value 8 is obsolete and will be removed in a future release
warning: [options] target value 8 is obsolete and will be removed in a future release
warning: [options] To suppress warnings about obsolete options, use -Xlint:-options.
3 warnings
  minor version: 0
  major version: 52
=== --release 11 ===
  minor version: 0
  major version: 55
=== --release 17 ===
  minor version: 0
  major version: 61
=== --release 21 ===
  minor version: 0
  major version: 65</div>
<p>Watch those three lines under <code>--release 8</code>: JDK 21 already warns that compiling to Java 8 bytecode (<code>52</code>) is obsolete and will be dropped in a future JDK. What if someone ships a JAR compiled with <code>--release 21</code> (major <code>65</code>) onto a server still running Java 17 (which only recognizes up to <code>61</code>)? The JVM immediately aborts at class-load time with <code>UnsupportedClassVersionError</code> — a classic deployment outage when a developer's local IDE targets JDK 21 while the staging Docker image still uses JDK 17.</p>

<h3>2. Java 8 → 27 release by release: the JEP map interviews actually ask about</h3>
<p>Memorizing 200 JEPs is useless; organizing Java's evolution into <strong>four eras</strong> makes every interview question click into place. Each era solved a distinct engineering bottleneck of its decade:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Era 1 · Java 8 → 11 LTS (Foundation &amp; Modernization)</div><div class="lz-nsub">Break the JDK monolith into modules (JEP 261), cut String heap footprint (JEP 254), switch default GC to G1 (JEP 248), add modern <code>HttpClient</code> (JEP 321), open-source JFR (JEP 328), and drop legacy Java EE/CORBA (JEP 320).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Era 2 · Java 12 → 17 LTS (Data-Oriented Java &amp; Encapsulation)</div><div class="lz-nsub">Clean algebraic data modeling (<code>switch</code> expressions, Text Blocks, <code>record</code>, <code>instanceof</code> patterns, <code>sealed</code>), production low-latency GCs (ZGC &amp; Shenandoah), Helpful NPEs, and locking down JDK internals (JEP 396/403).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Era 3 · Java 18 → 21 LTS (Concurrency Revolution &amp; Generational ZGC)</div><div class="lz-nsub">UTF-8 everywhere (JEP 400), Virtual Threads (JEP 444), full Pattern Matching for <code>switch</code> + Record Patterns (JEP 440/441), Sequenced Collections (JEP 431), and Generational ZGC (JEP 439).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Era 4 · Java 22 → 25 LTS → 26 &amp; 27 (Post-21 Frontier)</div><div class="lz-nsub">Fix <code>synchronized</code> pinning (JEP 491), Stream Gatherers (JEP 485), Scoped Values (JEP 506), AOT fast warm-up (JEP 483/514/515/516), Compact Object Headers (JEP 519 → default in 27 via JEP 534), FFM API (JEP 454), HTTP/3 (JEP 517), post-quantum TLS 1.3 (JEP 527).</div></div></div>
</div>

<p>Keep this verified master table as your reference sheet. Every JEP number and release date below is verified directly against <code>openjdk.org/projects/jdk/&lt;N&gt;/</code>:</p>
<table>
<thead><tr><th>Version &amp; Status</th><th>Class Major</th><th>Key JEPs &amp; Features Interviews Ask About</th><th>Deep Dive in This Course</th></tr></thead>
<tbody>
<tr><td><strong>JDK 8 (LTS)</strong><br>GA 3/2014</td><td>52</td><td>Lambdas, Stream API, <code>Optional</code>, <code>java.time</code>, <code>CompletableFuture</code>, HashMap treeify (JEP 180), Metaspace replacing PermGen.</td><td>Ch. 3, 6, 9</td></tr>
<tr><td><strong>JDK 9</strong><br>GA 9/2017</td><td>53</td><td>Module System (JEP 261/200), Compact Strings (JEP 254), Indify String Concat (JEP 280), G1 default GC (JEP 248), <code>List.of/Set.of/Map.of</code> (JEP 269), <code>VarHandle</code> (JEP 193), <code>jshell</code> (JEP 222), Unified Logging (JEP 158/271), Deserialization Filter (JEP 290), Multi-Release JAR (JEP 238), <code>jlink</code> (JEP 282), Flow API (JEP 266), <code>StackWalker</code> (JEP 259), Process API (JEP 102).</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-2-string-ben-trong">2.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">7.2</a></td></tr>
<tr><td><strong>JDK 10</strong><br>GA 3/2018</td><td>54</td><td><code>var</code> local-variable type inference (JEP 286), Time-Based Release Versioning 6-month cadence (JEP 322), Parallel Full GC for G1 (JEP 307), AppCDS (JEP 310).</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-5-jit">1.5</a></td></tr>
<tr><td><strong>JDK 11 (LTS)</strong><br>GA 9/2018</td><td>55</td><td>Standard HTTP Client (JEP 321), remove Java EE &amp; CORBA (JEP 320), launch single-file source <code>java File.java</code> (JEP 330), open-source Flight Recorder JFR (JEP 328), TLS 1.3 (JEP 332), Nest-Based Access Control (JEP 181), <code>var</code> in lambda params (JEP 323), Epsilon GC experimental (JEP 318).</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">7.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">12.2</a></td></tr>
<tr><td><strong>JDK 14</strong></td><td>58</td><td><code>switch</code> expressions final (JEP 361), Helpful <code>NullPointerException</code> (JEP 358 — off by default in 14 via <code>-XX:+ShowCodeDetailsInExceptionMessages</code>, enabled by default from JDK 15), remove CMS GC (JEP 363), JFR Event Streaming (JEP 349).</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">12.2</a></td></tr>
<tr><td><strong>JDK 15</strong></td><td>59</td><td>Text Blocks (JEP 378), ZGC production (JEP 377), Shenandoah production (JEP 379), disable &amp; deprecate Biased Locking (JEP 374), Hidden Classes (JEP 371).</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">1.4</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-3-synchronized-ben-trong">8.3</a></td></tr>
<tr><td><strong>JDK 16</strong></td><td>60</td><td>Records final (JEP 395), Pattern Matching for <code>instanceof</code> final (JEP 394), Strong Encapsulation by default (JEP 396), Elastic Metaspace (JEP 387), value-based class warnings (JEP 390), Unix-domain sockets (JEP 380).</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">7.2</a></td></tr>
<tr><td><strong>JDK 17 (LTS)</strong><br>GA 9/2021</td><td>61</td><td>Sealed Classes final (JEP 409), remove <code>--illegal-access</code> (JEP 403), deprecate Security Manager for removal (JEP 411), Always-Strict Floating Point (JEP 306), Enhanced PRNG (JEP 356), Context-Specific Deserialization Filters (JEP 415).</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">5.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">7.3</a></td></tr>
<tr><td><strong>JDK 18</strong></td><td>62</td><td>UTF-8 by default (JEP 400), deprecate Finalization for removal (JEP 421), Core Reflection via Method Handles (JEP 416), Simple Web Server <code>jwebserver</code> (JEP 408), Javadoc code snippets (JEP 413).</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">1.4</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">5.2</a></td></tr>
<tr><td><strong>JDK 21 (LTS)</strong><br>GA 19/9/2023</td><td>65</td><td><strong>Virtual Threads</strong> (JEP 444), <strong>Record Patterns</strong> (JEP 440), <strong>Pattern Matching for <code>switch</code></strong> (JEP 441), <strong>Sequenced Collections</strong> (JEP 431), <strong>Generational ZGC</strong> (JEP 439), prepare to disallow dynamic agent loading (JEP 451). <em>(Previews on 21: Structured Concurrency 453, Scoped Values 446, Unnamed Variables 443, Unnamed Classes 445; String Templates 430 later withdrawn.)</em></td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-3-linkedhashmap-treemap">3.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">10.2</a></td></tr>
<tr><td><strong>JDK 22</strong></td><td>66</td><td>Unnamed Variables &amp; Patterns <code>_</code> final (JEP 456), Foreign Function &amp; Memory API final (JEP 454), launch multi-file source programs (JEP 458), Region Pinning for G1 (JEP 423).</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">6.2</a></td></tr>
<tr><td><strong>JDK 24</strong></td><td>68</td><td><strong>Stream Gatherers</strong> final (JEP 485), <strong>Synchronize Virtual Threads without Pinning</strong> (JEP 491), AOT Class Loading &amp; Linking (JEP 483), Class-File API (JEP 484), permanently disable Security Manager (JEP 486), remove non-generational ZGC (JEP 490), warn on <code>sun.misc.Unsafe</code> memory methods (JEP 498), prepare to restrict JNI (JEP 472), Compact Object Headers experimental (JEP 450).</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-5-jit">1.5</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">6.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-3-synchronized-ben-trong">8.3</a></td></tr>
<tr><td><strong>JDK 25 (LTS)</strong><br>GA 16/9/2025</td><td>69</td><td><strong>Scoped Values</strong> final (JEP 506), <strong>Compact Source Files &amp; Instance Main</strong> final (JEP 512), Module Import Declarations (JEP 511), Flexible Constructor Bodies (JEP 513), <strong>Compact Object Headers</strong> product feature opt-in (JEP 519), AOT ergonomics &amp; profiling (JEP 514/515), Generational Shenandoah (JEP 521), JFR improvements (JEP 509/518/520). <em>(Previews: Structured Concurrency 505, Stable Values 502.)</em></td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-3-vung-nho-doi-tuong">1.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-5-threadlocal-scopedvalue">9.5</a></td></tr>
<tr><td><strong>JDK 26</strong><br>GA 17/3/2026</td><td>70</td><td>Prepare to make <code>final</code> mean <code>final</code> (JEP 500 — warns on reflective mutation), <strong>HTTP/3 for HTTP Client</strong> (JEP 517), AOT object caching with any GC (JEP 516), G1 throughput improvements (JEP 522), remove Applet API (JEP 504). <em>(Structured Concurrency 6th preview: JEP 525.)</em></td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">7.3</a></td></tr>
<tr><td><strong>JDK 27</strong><br>GA 15/9/2026</td><td>71</td><td><strong>G1 default GC in all environments</strong> (JEP 523), <strong>Compact Object Headers enabled by default</strong> (JEP 534), <strong>post-quantum hybrid key exchange for TLS 1.3</strong> (JEP 527). <em>(Structured Concurrency 7th preview: JEP 533.)</em></td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-3-vung-nho-doi-tuong">1.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">1.4</a></td></tr>
</tbody>
</table>

<p>Most fresher candidates only name <code>record</code>, <code>var</code>, and virtual threads when asked "what changed from Java 8 to 21?". Let's run a single JDK 21 program that demonstrates <strong>seven</strong> high-impact runtime and API additions from JDK 9 through JDK 21 that immediately separate a 3-year answer from a textbook answer:</p>
<pre><code class="language-java"><span class="tok-comment">// 02-tinh-nang-theo-moc-jdk.java — JDK 9 → 21 runtime &amp; API milestones running live on JDK 21</span>
import java.net.http.HttpClient;
import java.nio.charset.Charset;
import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.SequencedCollection;
import java.util.SequencedMap;
import java.util.random.RandomGenerator;
import java.util.random.RandomGeneratorFactory;

class TinhNangTheoMocJdk {
    static class KhachHang {
        String email;
    }

    static class DonHang {
        KhachHang khachHang = new KhachHang();
    }

    public static void main(String[] args) {
        System.out.println("=== JDK 9: List.of (JEP 269), ProcessHandle (JEP 102), StackWalker (JEP 259) ===");
        List&lt;String&gt; lts = List.of("8", "11", "17", "21", "25");
        System.out.println("LTS list = " + lts + " (class=" + lts.getClass().getName() + ")");
        ProcessHandle self = ProcessHandle.current();
        System.out.println("ProcessHandle alive=" + self.isAlive() + ", hasPid=" + (self.pid() &gt; 0));
        String topFrame = StackWalker.getInstance()
                .walk(frames -&gt; frames.findFirst().map(f -&gt; f.getClassName() + "#" + f.getMethodName()).orElse("?"));
        System.out.println("StackWalker top = " + topFrame);

        System.out.println("&#92;n=== JDK 11: String APIs &amp; HttpClient (JEP 321) ===");
        String raw = "  &#92;u2000 Java 11 &#92;u2000  ";
        System.out.println("trim()  len=" + raw.trim().length() + " | strip() len=" + raw.strip().length());
        System.out.println("isBlank(&#92;"&#92;&#92;t  &#92;") = " + "&#92;t  ".isBlank() + " | repeat = " + "LTS-".repeat(3));
        HttpClient client = HttpClient.newBuilder()
                .version(HttpClient.Version.HTTP_2)
                .connectTimeout(Duration.ofSeconds(5))
                .build();
        System.out.println("HttpClient version=" + client.version() + ", redirects=" + client.followRedirects());

        System.out.println("&#92;n=== JDK 14 (default in 15): Helpful NullPointerException (JEP 358) ===");
        DonHang donHang = new DonHang();
        try {
            System.out.println(donHang.khachHang.email.toLowerCase());
        } catch (NullPointerException e) {
            System.out.println("NPE message = " + e.getMessage());
        }

        System.out.println("&#92;n=== JDK 15: Text Blocks (JEP 378) + formatted() ===");
        String json = """
                {
                  "service": "%s",
                  "jdk": %d
                }
                """.formatted("ctcache", 21);
        System.out.println("lines=" + json.lines().count() + ", firstLine=" + json.lines().findFirst().orElse(""));

        System.out.println("&#92;n=== JDK 17: Enhanced PRNG (JEP 356) ===");
        RandomGeneratorFactory&lt;RandomGenerator&gt; factory = RandomGeneratorFactory.of("L64X128MixRandom");
        RandomGenerator rng = factory.create(42L);
        System.out.println("PRNG group=" + factory.group() + ", stateBits=" + factory.stateBits()
                + ", sample=[" + rng.nextInt(100) + ", " + rng.nextInt(100) + ", " + rng.nextInt(100) + "]");

        System.out.println("&#92;n=== JDK 18: UTF-8 Default Charset (JEP 400) ===");
        System.out.println("Charset.defaultCharset() = " + Charset.defaultCharset());

        System.out.println("&#92;n=== JDK 21: Sequenced Collections (JEP 431) ===");
        SequencedCollection&lt;String&gt; hangDoi = new ArrayList&lt;&gt;(List.of("JDK 17", "JDK 21"));
        hangDoi.addFirst("JDK 11");
        hangDoi.addLast("JDK 25");
        SequencedCollection&lt;String&gt; daoNguoc = hangDoi.reversed();
        System.out.println("first=" + hangDoi.getFirst() + ", last=" + hangDoi.getLast());
        System.out.println("reversed view = " + daoNguoc);
        hangDoi.addLast("JDK 27");
        System.out.println("after addLast(JDK 27), reversed view = " + daoNguoc);

        SequencedMap&lt;String, Integer&gt; map = new LinkedHashMap&lt;&gt;();
        map.put("Java 8", 52);
        map.put("Java 17", 61);
        map.put("Java 21", 65);
        System.out.println("firstEntry=" + map.firstEntry() + ", lastEntry=" + map.lastEntry());
    }
}</code></pre>
<div class="out">=== JDK 9: List.of (JEP 269), ProcessHandle (JEP 102), StackWalker (JEP 259) ===
LTS list = [8, 11, 17, 21, 25] (class=java.util.ImmutableCollections$ListN)
ProcessHandle alive=true, hasPid=true
StackWalker top = TinhNangTheoMocJdk#main

=== JDK 11: String APIs &amp; HttpClient (JEP 321) ===
trim()  len=11 | strip() len=7
isBlank("&#92;t  ") = true | repeat = LTS-LTS-LTS-
HttpClient version=HTTP_2, redirects=NEVER

=== JDK 14 (default in 15): Helpful NullPointerException (JEP 358) ===
NPE message = Cannot invoke "String.toLowerCase()" because "&lt;local6&gt;.khachHang.email" is null

=== JDK 15: Text Blocks (JEP 378) + formatted() ===
lines=4, firstLine={

=== JDK 17: Enhanced PRNG (JEP 356) ===
PRNG group=LXM, stateBits=192, sample=[98, 1, 80]

=== JDK 18: UTF-8 Default Charset (JEP 400) ===
Charset.defaultCharset() = UTF-8

=== JDK 21: Sequenced Collections (JEP 431) ===
first=JDK 11, last=JDK 25
reversed view = [JDK 25, JDK 21, JDK 17, JDK 11]
after addLast(JDK 27), reversed view = [JDK 27, JDK 25, JDK 21, JDK 17, JDK 11]
firstEntry=Java 8=52, lastEntry=Java 21=65</div>

<p>Look closely at three details in that real output:</p>
<ul>
<li><strong><code>trim()</code> vs. <code>strip()</code> (JDK 11):</strong> <code>trim()</code> only strips ASCII characters <code>&lt;= '&#92;u0020'</code>, so it missed the Unicode en-quad space <code>&#92;u2000</code> (length stayed 11). <code>strip()</code> is Unicode-aware and trimmed it down to <code>7</code>.</li>
<li><strong>Helpful NPE (JEP 358, JDK 14 — enabled by default from JDK 15):</strong> In JDK 14 this feature was off by default and required <code>-XX:+ShowCodeDetailsInExceptionMessages</code>; from JDK 15 onward (including JDK 21 here) it is enabled automatically. The JVM analyzes bytecode at the exact failing instruction to pinpoint <code>khachHang.email</code> as the null link. Notice it printed <code>&lt;local6&gt;</code> instead of <code>donHang</code> because single-file launch (<code>java File.java</code>) compiles without a debug local-variable table (<code>-g</code>); in a Maven/Gradle build with debug symbols, you get the exact variable name.</li>
<li><strong><code>SequencedCollection.reversed()</code> (JEP 431, JDK 21):</strong> Notice that after calling <code>hangDoi.addLast("JDK 27")</code>, <code>daoNguoc</code> immediately showed <code>JDK 27</code> at the front. <code>reversed()</code> returns a <strong>live reverse view</strong>, not a detached copy!</li>
</ul>

<p><strong>What changed after JDK 21 (JDK 22 → 25 LTS → 26 &amp; 27)?</strong> Even if your company runs JDK 21 LTS today, interviewers for mid/senior roles increasingly ask what JDK 24–27 bring to production backends. Five milestones stand out:</p>
<ol>
<li><strong><code>synchronized</code> no longer pins virtual threads (JEP 491, JDK 24):</strong> On JDK 21, blocking I/O inside a <code>synchronized</code> block pinned the OS carrier thread (covered in <a href="/courses/spring-boot/learn?lessonSlug=sb-2-5-virtual-threads">Spring Boot 2.5</a> and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-3-synchronized-ben-trong">Lesson 8.3</a>). JDK 24 re-engineered HotSpot's monitor handling so virtual threads unmount cleanly even inside <code>synchronized</code> — making legacy JDBC drivers and libraries safe with virtual threads out of the box.</li>
<li><strong>Scoped Values become standard (JEP 506, JDK 25 LTS):</strong> A safe, immutable, bounded-lifetime replacement for <code>ThreadLocal</code> designed for millions of virtual threads (deep dive in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-5-threadlocal-scopedvalue">Lesson 9.5</a>).</li>
<li><strong>Compact Source Files &amp; Instance Main (JEP 512, JDK 25 LTS) + Flexible Constructor Bodies (JEP 513, JDK 25):</strong> Small scripts no longer need <code>public class</code> or <code>public static void main(String[] args)</code>, and constructors can validate arguments <em>before</em> calling <code>super(...)</code>.</li>
<li><strong>AOT Class Loading, Linking &amp; Profiling (JEP 483 JDK 24 → JEP 514/515 JDK 25 → JEP 516 JDK 26):</strong> Records loaded/linked classes and method profiles in a training run so subsequent container startups reach peak JIT performance far faster (see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-5-jit">Lesson 1.5</a>).</li>
<li><strong>Compact Object Headers (JEP 450 experimental JDK 24 → JEP 519 product flag JDK 25 → JEP 534 default in JDK 27):</strong> Shrinks HotSpot's per-object header on 64-bit JVMs from 12–16 bytes down to 8 bytes, cutting heap overhead across object-heavy services like caches and microservices (see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-3-vung-nho-doi-tuong">Lesson 1.3</a>).</li>
</ol>
<pre><code class="language-java"><span class="tok-comment">// Illustrative JDK 25 LTS code (JEP 506 Scoped Values + JEP 512 Compact Source Files)</span>
<span class="tok-comment">// NOTE: requires JDK 25+ — NOT executed on JDK 21 on this machine</span>
static final ScopedValue&lt;String&gt; REQUEST_ID = ScopedValue.newInstance();

void main() {
    ScopedValue.where(REQUEST_ID, "req-2026-01").run(() -&gt; {
        IO.println("Handling " + REQUEST_ID.get());
    });
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — reciting stale blog posts about Preview features that changed or disappeared.</strong> Two facts trip up candidates constantly in 2026 interviews: (1) <strong>String Templates (JEP 430)</strong> was a preview feature in JDK 21 and 22, and was <strong>withdrawn in JDK 23+</strong> — do NOT tell an interviewer "Java 21 gave us String Templates like JS template literals". (2) <strong>Structured Concurrency</strong> entered preview in JDK 21 (JEP 453) and is <strong>still Preview through JDK 27</strong> (JEP 499 in 24 → JEP 505 in 25 → JEP 525 in 26 → JEP 533 in 27). Never claim Structured Concurrency is final in JDK 25 LTS — always check the official JEP status first.</p></div>

<h3>3. Preview, Incubator, Experimental and Standard: the four maturity tracks</h3>
<p>Everyday analogy: imagine a restaurant chain rolling out new recipes. The <strong>Standard menu</strong> is guaranteed to stay consistent across every branch. A <strong>Preview dish (JEP 12)</strong> is a 95%-finished recipe served only if you explicitly ask for the tasting menu — the chef may still tweak the plating or pull it completely (like String Templates!) next season. An <strong>Incubator module (JEP 11)</strong> lives in a separate test kitchen (<code>jdk.incubator.*</code>) for non-final APIs whose package names will definitely change once graduated. An <strong>Experimental VM flag</strong> is a hidden dial behind the counter (<code>-XX:+UnlockExperimentalVMOptions</code>) for HotSpot JVM runtime features (like new GCs or Compact Object Headers in JDK 24) that ops engineers can benchmark before promotion.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Standard (Final)</span><span class="lz-v">No flag needed. Bytecode <code>minor version: 0</code>. Guaranteed binary &amp; source compatibility per JLS/JVMS. Safe for production.</span></div>
<div class="lz-layer"><span class="lz-k">Preview (JEP 12)</span><span class="lz-v">Language, VM, or core SE API nearly finished, seeking real-world feedback. Requires <code>--enable-preview</code> at <strong>both</strong> compile time and runtime; with <code>--enable-preview</code>, <code>--release</code> must equal the exact <code>javac</code> version in use (so upgrading 21 → 25 forces a recompile). Stamps bytecode with <code>minor version: 65535</code> (0xFFFF), locking the classfile to that exact JDK version.</span></div>
<div class="lz-layer"><span class="lz-k">Incubator (JEP 11)</span><span class="lz-v">Non-final APIs/tools in a separate module named <code>jdk.incubator.*</code> (e.g., <code>jdk.incubator.vector</code>). Enabled via <code>--add-modules</code>. Emits warnings, but bytecode stays <code>minor version: 0</code>. Package name changes when standardized.</span></div>
<div class="lz-layer"><span class="lz-k">Experimental VM</span><span class="lz-v">HotSpot JVM runtime flags (e.g., <code>-XX:+UseEpsilonGC</code> on JDK 21, or JEP 450 Compact Object Headers on JDK 24). Rejected at startup unless preceded by <code>-XX:+UnlockExperimentalVMOptions</code>.</span></div>
</div>

<p>Let's prove the mechanical difference between Preview, Incubator, and Experimental with three live experiments on JDK 21. First, <code>03-preview-structured.java</code> uses two JDK 21 preview features: unnamed catch variable <code>_</code> (JEP 443, finalized in JDK 22 as JEP 456) and <code>StructuredTaskScope</code> (JEP 453, still preview in JDK 27!):</p>
<pre><code class="language-java"><span class="tok-comment">// 03-preview-structured.java — Uses JDK 21 preview features: JEP 443 (_) and JEP 453 (StructuredTaskScope)</span>
import java.util.concurrent.StructuredTaskScope;

class PreviewStructured {
    static int parsePort(String raw) {
        try {
            return Integer.parseInt(raw);
        } catch (NumberFormatException _) { <span class="tok-comment">// JEP 443: Unnamed variable (Preview in JDK 21, Final in JDK 22)</span>
            return 8080;
        }
    }

    public static void main(String[] args) throws Exception {
        System.out.println("fallback port = " + parsePort("not-a-number"));

        <span class="tok-comment">// JEP 453: Structured Concurrency (Preview in JDK 21 — still Preview in JDK 27!)</span>
        try (var scope = new StructuredTaskScope.ShutdownOnFailure()) {
            var userTask = scope.fork(() -&gt; "user:cuong");
            var roleTask = scope.fork(() -&gt; "role:backend-intern");
            scope.join().throwIfFailed();
            System.out.println("structured result = " + userTask.get() + " | " + roleTask.get());
        }
    }
}</code></pre>
<p>Step A — compile without <code>--enable-preview</code>: <code>javac</code> immediately refuses:</p>
<div class="out">chay/jvc-7-1-tung-phien-ban/03-preview-structured.java:7: error: unnamed variables are a preview feature and are disabled by default.
        } catch (NumberFormatException _) { // JEP 443: Unnamed variable (Preview in JDK 21, Final in JDK 22)
                                       ^
  (use --enable-preview to enable unnamed variables)
1 error</div>

<p>Step B — compile with <code>--release 21 --enable-preview -Xlint:preview</code>, then inspect the generated <code>.class</code> header with <code>javap -v</code>:</p>
<div class="out">chay/jvc-7-1-tung-phien-ban/03-preview-structured.java:7: warning: [preview] unnamed variables are a preview feature and may be removed in a future release.
        } catch (NumberFormatException _) { // JEP 443: Unnamed variable (Preview in JDK 21, Final in JDK 22)
                                       ^
chay/jvc-7-1-tung-phien-ban/03-preview-structured.java:16: warning: [preview] StructuredTaskScope is a preview API and may be removed in a future release.
        try (var scope = new StructuredTaskScope.ShutdownOnFailure()) {
                             ^
chay/jvc-7-1-tung-phien-ban/03-preview-structured.java:16: warning: [preview] ShutdownOnFailure is a preview API and may be removed in a future release.
        try (var scope = new StructuredTaskScope.ShutdownOnFailure()) {
                                                ^
3 warnings</div>
<div class="out">Classfile /Users/admin/Documents/claude-scratch-ae6/agy-a-java-core-chuyen-sau/chay/jvc-7-1-tung-phien-ban/build/p1/PreviewStructured.class
…
class PreviewStructured
  minor version: 65535
  major version: 65
  flags: (0x0020) ACC_SUPER</div>

<p>Step C — try running that <code>65.65535</code> class without <code>--enable-preview</code>, then with <code>--enable-preview</code>:</p>
<div class="out">Error: LinkageError occurred while loading main class PreviewStructured
	java.lang.UnsupportedClassVersionError: Preview features are not enabled for PreviewStructured (class file version 65.65535). Try running with '--enable-preview'</div>
<div class="out">fallback port = 8080
structured result = user:cuong | role:backend-intern</div>
<p><strong>Inside the JVM:</strong> That <code>minor version: 65535</code> (<code>0xFFFF</code> in the classfile bytes right after <code>0xCAFEBABE</code>) is the JEP 12 safety seal (first introduced in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-1-doc-ma-nguon-jdk">Lesson 0.1</a>). Notice both halves of the lock: at compile time, when <code>--enable-preview</code> is enabled, <code>--release</code> must match the exact <code>javac</code> version you are running (e.g., <code>--release 21</code> on JDK 21); at runtime, even if you upgrade to JDK 22 or JDK 25 and pass <code>--enable-preview</code>, a JDK 25 JVM will <strong>still reject</strong> a <code>65.65535</code> classfile — that is why moving from 21 → 25 always requires recompiling.</p>

<p>Now contrast that with an <strong>Incubator module (JEP 11)</strong>. JDK 21 ships the Vector API in <code>jdk.incubator.vector</code> for hardware SIMD parallelism:</p>
<pre><code class="language-java"><span class="tok-comment">// 04-incubator-vector.java — Incubator module jdk.incubator.vector (SIMD vector addition)</span>
import jdk.incubator.vector.IntVector;
import jdk.incubator.vector.VectorSpecies;
import java.util.Arrays;

class IncubatorVector {
    static final VectorSpecies&lt;Integer&gt; SPECIES = IntVector.SPECIES_PREFERRED;

    public static void main(String[] args) {
        int[] a = {10, 20, 30, 40, 50, 60, 70, 80};
        int[] b = {1, 2, 3, 4, 5, 6, 7, 8};
        int[] c = new int[a.length];

        int i = 0;
        int upperBound = SPECIES.loopBound(a.length);
        for (; i &lt; upperBound; i += SPECIES.length()) {
            IntVector va = IntVector.fromArray(SPECIES, a, i);
            IntVector vb = IntVector.fromArray(SPECIES, b, i);
            va.add(vb).intoArray(c, i);
        }
        for (; i &lt; a.length; i++) {
            c[i] = a[i] + b[i];
        }

        System.out.println("Vector species = " + SPECIES + " (lanes=" + SPECIES.length() + ")");
        System.out.println("a + b = " + Arrays.toString(c));
    }
}</code></pre>
<p>Compile without <code>--add-modules</code> (fails because incubator modules are excluded from the default module graph), then compile with <code>--add-modules jdk.incubator.vector</code>, check <code>javap -v</code>, and run:</p>
<div class="out">chay/jvc-7-1-tung-phien-ban/04-incubator-vector.java:1: error: package jdk.incubator.vector is not visible
import jdk.incubator.vector.IntVector;
                    ^
  (package jdk.incubator.vector is declared in module jdk.incubator.vector, which is not in the module graph)
chay/jvc-7-1-tung-phien-ban/04-incubator-vector.java:2: error: package jdk.incubator.vector is not visible
import jdk.incubator.vector.VectorSpecies;
                    ^
  (package jdk.incubator.vector is declared in module jdk.incubator.vector, which is not in the module graph)
2 errors</div>
<div class="out">warning: using incubating module(s): jdk.incubator.vector
1 warning</div>
<div class="out">class IncubatorVector
  minor version: 0
  major version: 65
  flags: (0x0020) ACC_SUPER</div>
<div class="out">WARNING: Using incubator modules: jdk.incubator.vector
Vector species = Species[int, 4, S_128_BIT] (lanes=4)
a + b = [11, 22, 33, 44, 55, 66, 77, 88]</div>
<p>Spot the exact difference: <code>IncubatorVector.class</code> has <strong><code>minor version: 0</code></strong> (normal JDK 21 bytecode, NOT <code>65535</code>) and did NOT need <code>--enable-preview</code>. Its containment mechanism is the JPMS module graph (<code>--add-modules jdk.incubator.vector</code>) and a deliberately temporary package name (<code>jdk.incubator.*</code>) so no library can silently depend on it.</p>

<p>Finally, look at the <strong>Experimental VM option</strong> track — testing Epsilon GC (JEP 318, a no-op allocator used for micro-benchmarks and ultra-short jobs) without and with <code>-XX:+UnlockExperimentalVMOptions</code>, plus checking product VM flags via <code>-XX:+PrintFlagsFinal</code>:</p>
<pre><code class="language-bash">java -XX:+UseEpsilonGC -version
java -XX:+UnlockExperimentalVMOptions -XX:+UseEpsilonGC -version
java -XX:+PrintFlagsFinal -version 2&gt;&amp;1 | grep -E "bool (UseG1GC|UseZGC|ZGenerational|EnableDynamicAgentLoading) "</code></pre>
<div class="out">Error: VM option 'UseEpsilonGC' is experimental and must be enabled via -XX:+UnlockExperimentalVMOptions.
Error: The unlock option must precede 'UseEpsilonGC'.
Error: Could not create the Java Virtual Machine.
Error: A fatal exception has occurred. Program will exit.</div>
<div class="out">openjdk version "21.0.9" 2025-10-21
OpenJDK Runtime Environment Homebrew (build 21.0.9)
OpenJDK 64-Bit Server VM Homebrew (build 21.0.9, mixed mode, sharing)</div>
<div class="out">     bool EnableDynamicAgentLoading                = true                                      {product} {default}
     bool UseG1GC                                  = true                                      {product} {ergonomic}
     bool UseZGC                                   = false                                     {product} {default}
     bool ZGenerational                            = false                                     {product} {default}</div>
<p>Look at those four <code>{product}</code> lines on JDK 21.0.9: <code>UseG1GC = true</code> (ergonomically chosen default on this 10-core machine; JDK 27 JEP 523 makes G1 default in <em>every</em> environment), <code>ZGenerational = false</code> (opt-in in JDK 21 JEP 439, then non-generational ZGC was removed completely in JDK 24 JEP 490), and <code>EnableDynamicAgentLoading = true</code> (still allowed by default in JDK 21 with warnings under JEP 451 while preparing to turn off in a future release).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — turning on <code>--enable-preview</code> in a production service or shared library.</strong> What if your team enables <code>--enable-preview</code> in Maven just to use <code>StructuredTaskScope</code> on JDK 21? Two bad things happen: (1) with <code>--enable-preview</code>, <code>--release</code> must equal the exact <code>javac</code> version in use and every compiled <code>.class</code> gets stamped <code>65.65535</code>, so you cannot upgrade the production JVM from 21 → 25 LTS without recompiling and rewriting any changed preview APIs; (2) if you publish a shared internal JAR containing <code>65.65535</code> classes, every downstream microservice is forced to turn on <code>--enable-preview</code> or crash with <code>UnsupportedClassVersionError</code>. Use Preview features in experiments and spikes only — never in production artifacts.</p></div>

<h3>4. JDK distributions, licensing and the security cost of EOL runtimes</h3>
<p>Everyday analogy: <strong>OpenJDK</strong> is like the upstream open-source Linux kernel — one shared codebase (<code>github.com/openjdk/jdk</code>) developed in the open under GPLv2 with the Classpath Exception. Just as companies rarely compile the Linux kernel from scratch and instead install Ubuntu, Fedora, or Debian, Java teams download pre-built, tested installers and Docker images from a <strong>JDK vendor (distribution)</strong>. To legally call their build "Java SE compatible", vendors run the <strong>TCK (Technology Compatibility Kit)</strong> — tens of thousands of conformance tests proving their binary behaves identically to the Java SE specification.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Upstream</span><span class="lz-t">OpenJDK (<code>openjdk/jdk</code>)</span><span class="lz-d">Open-source reference implementation (GPLv2 + Classpath Exception). Oracle, Red Hat, Amazon, SAP, Microsoft, Azul, and community engineers all contribute here.</span></div>
<div class="lz-step"><span class="lz-k">2 · Build &amp; Patch</span><span class="lz-t">Vendor build pipeline</span><span class="lz-d">Vendors build binaries for Linux/macOS/Windows (x64 &amp; arm64) and backport quarterly security updates (CPU) into LTS branches (<code>jdk17u</code>, <code>jdk21u</code>, <code>jdk25u</code>).</span></div>
<div class="lz-step"><span class="lz-k">3 · Verify</span><span class="lz-t">TCK / JCK compliance</span><span class="lz-d">Passes the official Java SE Technology Compatibility Kit so bytecode compiled on one JDK runs identically on another.</span></div>
<div class="lz-step"><span class="lz-k">4 · Ship</span><span class="lz-t">Dockerfile / Server</span><span class="lz-d">Teams pin a vendor image (e.g., <code>eclipse-temurin:21-jre</code> or <code>amazoncorretto:21</code>) and verify provenance via <code>&#36;JAVA_HOME/release</code>.</span></div>
</div>

<p>Why do people keep shouting "Java is paid now!"? Because they mix up <strong>Oracle JDK</strong> (Oracle's commercial distribution) with <strong>OpenJDK</strong> (the open-source platform). Compare the main distributions you will encounter in real companies:</p>
<table>
<thead><tr><th>Distribution</th><th>Maintainer</th><th>License &amp; Cost Model</th><th>Where You See It in Practice</th></tr></thead>
<tbody>
<tr><td><strong>Eclipse Temurin</strong></td><td>Eclipse Adoptium</td><td>Open-source (GPLv2 + Classpath Exception), free for production, TCK-verified.</td><td>Default community choice; official Docker Hub <code>eclipse-temurin</code> images; Spring Boot &amp; GitHub Actions.</td></tr>
<tr><td><strong>Amazon Corretto</strong></td><td>Amazon (AWS)</td><td>Open-source (GPLv2 + Classpath Exception), free, no-cost LTS updates from AWS, TCK-verified.</td><td>Services running on AWS (ECS, EKS, Lambda) and companies wanting an AWS-backed build.</td></tr>
<tr><td><strong>Microsoft Build of OpenJDK</strong></td><td>Microsoft</td><td>Open-source (GPLv2 + Classpath Exception), free, TCK-verified.</td><td>Azure workloads, GitHub runners, and enterprise shops standardized on Microsoft tooling.</td></tr>
<tr><td><strong>Azul Zulu</strong></td><td>Azul Systems</td><td>Free open-source Community builds (GPLv2 + CE) plus paid commercial support tiers (and Azul Platform Prime for custom JIT).</td><td>Organizations needing commercial SLA, older OS builds, or CRaC / specialized JVM builds.</td></tr>
<tr><td><strong>Oracle OpenJDK</strong></td><td>Oracle (<code>jdk.java.net</code>)</td><td>Open-source (GPLv2 + Classpath Exception), free — but Oracle only provides updates for each feature release for 6 months (no free Oracle LTS updates on this build).</td><td>Testing brand-new feature releases and Early Access builds.</td></tr>
<tr><td><strong>Oracle JDK</strong></td><td>Oracle (<code>oracle.com</code>)</td><td>Commercial distribution: free for recent releases during the Oracle No-Fee Terms and Conditions (NFTC) window, then requires a paid OTN/Java SE subscription for continued LTS updates (check Oracle's current terms).</td><td>Large enterprises that specifically purchase Oracle commercial Java SE support contracts.</td></tr>
</tbody>
</table>
<p>Notice two critical details: (1) On macOS Homebrew (like the author's machine in Demo 1), <code>IMPLEMENTOR="Homebrew"</code> is built from OpenJDK source for local development — in production Linux containers you pick a TCK-verified server distribution like Eclipse Temurin or Amazon Corretto. (2) Remember: <strong>each vendor sets its own LTS support end date</strong>, so never rely on memory; check the vendor's published lifecycle table when planning a multi-year system.</p>

<p><strong>🕵️ Security &amp; real-world incident — why staying on unpatched/EOL Java runtimes hurts:</strong> Attackers actively scan for outdated Java runtimes and unpatched Java stacks. Two documented milestones prove how runtime versions and patching directly shape security:</p>
<ul>
<li><strong>Java Deserialization gadget chains (Frohoff &amp; Lawrence, 2015) → JDK hardening JEPs:</strong> Researchers demonstrated that passing untrusted serialized Java objects into applications with Apache Commons Collections on the classpath triggered remote code execution during <code>ObjectInputStream.readObject()</code>. The JDK team built native defense-in-depth into the platform: <strong>JEP 290 (JDK 9)</strong> introduced incoming serialization filters (backported to Java <code>8u121+</code>), while <strong>JEP 415 (JDK 17)</strong> added JVM-wide context-specific deserialization filters (detailed in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">Lesson 5.2</a>). Although JEP 290 was backported to <code>8u121+</code>, older or unpatched Java 8 builds lack it, and <strong>JEP 415 only exists from JDK 17 onward</strong> — staying on old lines also leaves you without newer platform guardrails such as JEP 415, TLS 1.3 (JEP 332, JDK 11), and post-quantum hybrid TLS 1.3 (JEP 527, JDK 27).</li>
<li><strong>Equifax 2017 (<a href="https://nvd.nist.gov/vuln/detail/CVE-2017-5638" target="_blank" rel="noopener">CVE-2017-5638</a>) — dependency patching:</strong> Equifax suffered a massive breach via an unpatched remote code execution flaw in Apache Struts (a Java web framework vulnerability, not a JDK lifecycle bug) when the intrusion began weeks to roughly two months after the Struts fix was published (March → May 2017). The direct lesson here is to patch third-party libraries and frameworks promptly. Separately, the same patching discipline holds for the JDK runtime itself: choosing an LTS major version (such as 21) is only half the job — you still need to rebuild Docker images routinely to absorb quarterly <code>update</code> security patches (<code>21.0.x</code>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — confusing "Oracle JDK license" with "Java costs money", or pinning an unpatched tag forever.</strong> Two opposite mistakes happen in real companies: (1) rejecting Java or paying surprise license audit bills because someone downloaded <strong>Oracle JDK</strong> into production instead of <strong>Eclipse Temurin</strong> or <strong>Amazon Corretto</strong>; (2) pinning <code>FROM eclipse-temurin:21.0.1-jre</code> in a <code>Dockerfile</code> and never updating the patch number for two years, silently missing every quarterly OpenJDK security update. Pin the LTS line with a controlled update pipeline (e.g., rebuild monthly against the latest <code>21.0.x</code> digest verified in CI).</p></div>

<h3>5. How to read a JEP page like a senior engineer</h3>
<p>In <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-1-doc-ma-nguon-jdk">Lesson 0.1</a>, you learned the trust hierarchy: <strong>JLS / JVMS and Javadoc</strong> are the living legal contract of Java, whereas a <strong>JEP (JDK Enhancement Proposal)</strong> is a design specification frozen at the time it was delivered. That makes JEP pages the single best resource for answering <strong>"Why was feature X designed this way?"</strong> in 3–4-year interviews.</p>
<p>When you open <code>https://openjdk.org/jeps/&lt;N&gt;</code>, read it in this 5-minute order instead of skimming top to bottom:</p>
<ol>
<li><strong>Metadata header (top-right box):</strong> Check <strong>Status</strong> (<code>Closed / Delivered</code> vs. <code>Withdrawn</code> vs. <code>Candidate</code>), <strong>Release</strong> (which exact JDK shipped it), and <strong>Relates to / Replaces</strong>. Follow the <code>Relates to</code> links forward! For example, starting at JEP 450 (Compact Object Headers, experimental in JDK 24) leads forward to <a href="https://openjdk.org/jeps/519" target="_blank" rel="noopener">JEP 519</a> (product feature in JDK 25) and JEP 534 (enabled by default in JDK 27). Starting at JEP 453 (Structured Concurrency, preview in JDK 21) leads through JEP 499 (24) → 505 (25) → 525 (26) → 533 (27), immediately proving it is still preview.</li>
<li><strong>Summary &amp; Goals vs. Non-Goals:</strong> The <strong>Non-Goals</strong> section is pure interview gold. For instance, reading Non-Goals tells you explicitly what a feature intentionally refuses to do (e.g., JEP 444 Virtual Threads does NOT aim to speed up CPU-bound computation; JEP 506 Scoped Values does NOT aim to support arbitrary mutation like <code>ThreadLocal.set()</code>).</li>
<li><strong>Motivation:</strong> Explains the concrete real-world pain point that forced the OpenJDK team to invest years of engineering effort.</li>
<li><strong>Description:</strong> Exact syntax, API signatures, JVM flags, and edge-case rules.</li>
<li><strong>Alternatives &amp; Risks and Assumptions:</strong> Shows what designs were rejected and why, plus what existing code or libraries might break (crucial when planning upgrades in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">Lesson 7.3</a>).</li>
</ol>

<h3>6. Comparing with Node.js</h3>
<p>Because you already build and deploy Node.js (Next.js + Express) on a VPS (see <a href="/courses/nodejs">/courses/nodejs</a>), comparing the two release models makes Java's cadence immediately intuitive:</p>
<table>
<thead><tr><th>Dimension</th><th>Node.js</th><th>Java (OpenJDK)</th></tr></thead>
<tbody>
<tr><td><strong>Release cadence</strong></td><td>Node.js maintains LTS lines on a schedule published by OpenJS (check <code>nodejs.org/en/about/previous-releases</code>, as Node's release schedule has evolved over time).</td><td>Every 6 months (March &amp; September): every release is production-ready; since JDK 17, every 4th release (2 years) is designated LTS (8, 11, 17, 21, 25).</td></tr>
<tr><td><strong>Who decides LTS support?</strong></td><td><strong>OpenJS Foundation</strong> centrally sets the single official LTS schedule and ships binaries on <code>nodejs.org</code>.</td><td><strong>Each JDK vendor</strong> (Oracle, Eclipse Temurin, Amazon Corretto, Azul, Microsoft…) decides its own LTS support timeline and license terms.</td></tr>
<tr><td><strong>Early features</strong></td><td>Runtime flags like <code>--experimental-*</code>; no compiled bytecode lock.</td><td>Strict split: <code>--enable-preview</code> (stamps bytecode <code>65535</code>, locked to one JDK), <code>--add-modules jdk.incubator.*</code>, and <code>-XX:+UnlockExperimentalVMOptions</code>.</td></tr>
<tr><td><strong>Local &amp; Docker tooling</strong></td><td><code>nvm</code> / <code>fnm</code>; Docker image <code>node:22-alpine</code>.</td><td><code>SDKMAN!</code> / Homebrew; Docker image <code>eclipse-temurin:21-jre</code> or <code>amazoncorretto:21</code>.</td></tr>
</tbody>
</table>
<p>The biggest mental shift coming from Node.js: in Node, "updating Node 22" comes from one official release line; in Java, you always answer <em>two</em> questions: <strong>which LTS feature version</strong> (17, 21, or 25) and <strong>which distribution</strong> (Temurin, Corretto, Zulu, Oracle)?</p>

<h3>7. How teams handle this in production</h3>
<div class="note-ct"><p><strong>Real team workflow (outsourcing, product teams &amp; your CTCache project):</strong></p>
<ul>
<li><strong>Production LTS policy:</strong> Almost all enterprise Spring Boot backends standardize on an LTS release — currently JDK 17 or JDK 21 LTS, with new greenfield services beginning to evaluate JDK 25 LTS. Non-LTS releases (like 22, 24, 26) are mainly used in staging/CI early-testing pipelines to catch upcoming deprecations (like JEP 498 <code>Unsafe</code> warnings or JEP 500 <code>final</code> mutation warnings) before the next LTS lands.</li>
<li><strong>CI &amp; Docker guardrails:</strong> Production <code>pom.xml</code> / <code>build.gradle</code> configurations explicitly ban <code>--enable-preview</code> and lock the JDK version with <code>maven-enforcer-plugin</code> or Gradle Toolchains. Dockerfiles use a slim JRE image from a free TCK-verified vendor (<code>eclipse-temurin:21-jre</code> or <code>amazoncorretto:21-alpine</code>) and run automated vulnerability scans to keep the <code>update</code> version (<code>21.0.x</code>) current.</li>
<li><strong>Connection to CTCache:</strong> In <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-4-lab">Lab 7.4 (Milestone 7)</a> and your <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-1-ctcache-de-bai">CTCache capstone</a>, you will target JDK 21 LTS cleanly with <code>--release 21</code>, package a minimal runtime image with <code>jlink</code> (Lesson 7.2), and verify zero preview or illegal internal-access dependencies.</li>
</ul></div>

<h3>8. What interviewers will ask</h3>
<ol>
<li><strong>[Fresher / Intern] "Java 8, 11, 17, 21, 25 are LTS releases. Does that mean an LTS release has a more stable JVM engine than Java 22 or 24?"</strong>
  <ul>
  <li><strong>Model answer:</strong> No. Under the 6-month time-based release model (JEP 322), every feature release passes the same OpenJDK quality and TCK bar. LTS is a <em>support and security-patching commitment</em> from JDK vendors (keep backporting security/bug fixes for years instead of 6 months), not a separate "stable" engineering branch.</li>
  <li><strong>"Why" follow-up:</strong> <em>"Then why do companies still refuse to run Java 24 or 26 in production?"</em> — Because non-LTS releases stop receiving public security patches after 6 months; upgrading production runtimes twice a year across dozens of microservices and third-party libraries is operationally expensive, whereas an LTS line gives teams a multi-year stable patch target.</li>
  <li><strong>Common mistake:</strong> Claiming non-LTS releases are "beta" or "unstable" versions, or quoting a fixed "8 years of LTS" without realizing every vendor sets its own timeline.</li>
  </ul>
</li>
<li><strong>[Fresher / 1 year] "Someone on your team says 'Oracle made Java paid, so we can't use Java for free in production.' How do you respond?"</strong>
  <ul>
  <li><strong>Model answer:</strong> OpenJDK is open-source under GPLv2 with the Classpath Exception and completely free to run in production. What requires a paid subscription after the free NFTC window is <strong>Oracle JDK</strong> (Oracle's commercial build). Most companies use free, TCK-verified OpenJDK distributions such as <strong>Eclipse Temurin</strong>, <strong>Amazon Corretto</strong>, <strong>Microsoft Build of OpenJDK</strong>, or <strong>Azul Zulu Community</strong>.</li>
  <li><strong>"Why" follow-up:</strong> <em>"How do you verify which distribution is actually running inside a production container?"</em> — Check <code>java -version</code>, inspect <code>java.vendor</code> / <code>java.vm.vendor</code> system properties, or read the <code>IMPLEMENTOR</code> field inside <code>&#36;JAVA_HOME/release</code>.</li>
  <li><strong>Common mistake:</strong> Mixing up Oracle JDK with Oracle OpenJDK (<code>jdk.java.net</code>), or assuming different TCK-verified OpenJDK builds have different Java language features.</li>
  </ul>
</li>
<li><strong>[1–2 years] "Explain the difference between Preview features, Incubator modules, and Experimental VM flags. Why shouldn't we ship <code>--enable-preview</code> to production?"</strong>
  <ul>
  <li><strong>Model answer:</strong> <strong>Preview (JEP 12)</strong> covers nearly finished language/VM/SE APIs enabled with <code>--enable-preview</code> at both compile time and runtime, stamping bytecode with <code>minor version: 65535</code>. <strong>Incubator (JEP 11)</strong> isolates non-final APIs in <code>jdk.incubator.*</code> modules enabled via <code>--add-modules</code> (bytecode stays <code>minor version: 0</code>, package name will change). <strong>Experimental VM options</strong> gate JVM runtime features behind <code>-XX:+UnlockExperimentalVMOptions</code>. We avoid <code>--enable-preview</code> in production because a <code>65.65535</code> classfile is locked to one exact JDK version and preview features can change or even be withdrawn (as happened to String Templates JEP 430).</li>
  <li><strong>"Why" follow-up:</strong> <em>"What happens if you run a JDK 21 <code>--enable-preview</code> JAR on JDK 25 with <code>--enable-preview</code> enabled?"</em> — The JVM still refuses it with <code>UnsupportedClassVersionError</code> because <code>minor version: 65535</code> only matches the exact major version of the running JVM.</li>
  <li><strong>Common mistake:</strong> Thinking <code>--enable-preview</code> is only a compiler flag, or forgetting that Incubator modules do not set <code>minor version: 65535</code>.</li>
  </ul>
</li>
<li><strong>[2–3 years] "Beyond <code>record</code>, <code>sealed</code>, and Virtual Threads, what runtime or API changes from Java 9 to 21 directly improve backend memory, diagnostics, or security?"</strong>
  <ul>
  <li><strong>Model answer:</strong> On memory: <strong>Compact Strings (JEP 254, JDK 9)</strong> cuts Latin-1 <code>String</code> backing storage in half, and <strong>Generational ZGC (JEP 439, JDK 21)</strong> lowers the risk of allocation stalls, reduces heap and CPU overhead, and improves throughput by collecting young objects separately (ZGC pauses were already sub-millisecond). On diagnostics: <strong>open-source JFR (JEP 328, JDK 11)</strong> + JFR Streaming (JEP 349, JDK 14) enable low-overhead production profiling, and <strong>Helpful NPE (JEP 358, JDK 14; enabled by default from JDK 15)</strong> pinpoints null dereferences. On security &amp; correctness: <strong>Deserialization Filters (JEP 290/415)</strong>, <strong>TLS 1.3 (JEP 332)</strong>, <strong>Strong Encapsulation (JEP 403)</strong>, and <strong>UTF-8 default charset (JEP 400, JDK 18)</strong>.</li>
  <li><strong>"Why" follow-up:</strong> <em>"Why did JEP 400 (UTF-8 default in JDK 18) matter so much for Vietnamese developers?"</em> — Before JDK 18, <code>FileReader</code> or <code>new String(bytes)</code> used the OS default charset — a Windows ANSI code page (such as <code>Cp1252</code> on English Windows or <code>Cp1258</code> on Vietnamese Windows) instead of UTF-8 on Linux — silently corrupting Vietnamese text when code moved between Windows laptops and Linux VPS servers. Note that JEP 400 only changes the default <code>file.encoding</code> used by APIs like <code>FileReader</code> and <code>new String(bytes)</code>; console output via <code>System.out</code> still follows <code>stdout.encoding</code> / <code>native.encoding</code>.</li>
  <li><strong>Common mistake:</strong> Listing only syntactic sugar (<code>var</code>, text blocks, arrow switch) and missing JVM, GC, JFR, and security JEPs.</li>
  </ul>
</li>
<li><strong>[3–4 years] "Looking past JDK 21 LTS toward JDK 25 LTS (and 26–27), what backend JEPs matter most — and if a teammate proposes upgrading to JDK 25 so you can finally use Structured Concurrency in production, what do you say?"</strong>
  <ul>
  <li><strong>Model answer:</strong> The biggest post-21 backend wins are <strong>JEP 491 (JDK 24)</strong> fixing <code>synchronized</code> pinning on virtual threads, <strong>JEP 506 (JDK 25)</strong> finalizing <code>ScopedValue</code> to replace <code>ThreadLocal</code> safely at scale, <strong>JEP 485 (JDK 24)</strong> Stream Gatherers, <strong>JEP 483/514/515 (JDK 24–25)</strong> AOT caching for faster container startup, and <strong>JEP 519 (JDK 25) → JEP 534 (JDK 27 default)</strong> Compact Object Headers reducing heap footprint. As for the teammate's proposal: push back politely with JEP evidence — <strong>Structured Concurrency is STILL a preview feature in JDK 25 (JEP 505) and even in JDK 27 (JEP 533)</strong>, so upgrading to JDK 25 does NOT make it production-ready without <code>--enable-preview</code>.</li>
  <li><strong>"Why" follow-up:</strong> <em>"How do you stay accurate when JEPs move across multiple previews?"</em> — Check the official <code>openjdk.org/projects/jdk/&lt;N&gt;/</code> release page and follow the <code>Relates to</code> chain on the JEP itself, then confirm the final API in the Javadoc of the target LTS.</li>
  <li><strong>Common mistake:</strong> Assuming that because Virtual Threads finalized in JDK 21, Structured Concurrency and Scoped Values finalized together with it (in reality: Virtual Threads = JDK 21, Scoped Values = JDK 25, Structured Concurrency = still Preview through JDK 27).</li>
  </ul>
</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>01-phien-ban-va-nha-phan-phoi.java</code> on your own machine and inspect <code>IMPLEMENTOR</code>, <code>JAVA_VERSION</code>, and <code>java.class.version</code>. Compare your <code>IMPLEMENTOR</code> with the author's output (<code>Homebrew</code>) and note which distribution you installed.</li>
<li>Compile <code>03-preview-structured.java</code> with <code>javac --release 21 --enable-preview -d build/p1 03-preview-structured.java</code>, inspect <code>javap -v build/p1/PreviewStructured.class</code> to confirm <code>minor version: 65535</code>, and verify that running without <code>--enable-preview</code> throws <code>UnsupportedClassVersionError</code>.</li>
<li>Compile and run <code>04-incubator-vector.java</code> with <code>--add-modules jdk.incubator.vector</code>. Confirm with <code>javap -v</code> that its <code>minor version</code> is <code>0</code> (not <code>65535</code>), and record the SIMD <code>lanes</code> count on your CPU.</li>
<li>Pick one JEP from the JDK 25 LTS row in Section 2 (for example, <strong>JEP 506 Scoped Values</strong> or <strong>JEP 519 Compact Object Headers</strong>), open <code>https://openjdk.org/jeps/&lt;N&gt;</code>, and write down in 4 bullet points: (a) Status &amp; Release, (b) one Goal, (c) one Non-Goal, and (d) what earlier preview/experimental JEP it replaced.</li>
</ol>
<p><strong>Done when:</strong> You have real terminal outputs proving <code>minor version: 65535</code> for <code>PreviewStructured.class</code>, <code>minor version: 0</code> for <code>IncubatorVector.class</code>, and a 4-bullet JEP summary citing an exact Non-Goal straight from <code>openjdk.org</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Time-Based Release (JEP 322)</span><span class="v">OpenJDK's strict 6-month release train (March &amp; September) using <code>&#36;FEATURE.&#36;INTERIM.&#36;UPDATE.&#36;PATCH</code> numbering.</span></div>
<div class="kv"><span class="k">LTS (Long-Term Support)</span><span class="v">A vendor support commitment to backport security and bug fixes for years on designated lines (8, 11, 17, 21, 25), not a different JVM engine.</span></div>
<div class="kv"><span class="k">JEP (JDK Enhancement Proposal)</span><span class="v">The official design document specifying why and how a Java feature is proposed, evolved, and delivered — frozen once closed.</span></div>
<div class="kv"><span class="k">Preview Feature (JEP 12)</span><span class="v">Nearly complete language/VM/SE API requiring <code>--enable-preview</code> at compile and run time, stamped <code>minor version: 65535</code> in bytecode.</span></div>
<div class="kv"><span class="k">Incubator Module (JEP 11)</span><span class="v">Non-final API shipped in a <code>jdk.incubator.*</code> module enabled with <code>--add-modules</code>; normal <code>minor version: 0</code>, package name will change.</span></div>
<div class="kv"><span class="k">Experimental VM Option</span><span class="v">HotSpot JVM flag disabled by default until unlocked with <code>-XX:+UnlockExperimentalVMOptions</code>.</span></div>
<div class="kv"><span class="k">TCK (Technology Compatibility Kit)</span><span class="v">Official Java SE conformance test suite proving a vendor's OpenJDK distribution behaves identically to the specification.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Since JDK 10 (JEP 322), Java ships every 6 months; LTS (8, 11, 17, 21, 25) is a vendor security-patching promise, and each vendor sets its own support window.</li>
<li>Classfile <code>major_version</code> follows <code>44 + N</code> (52 for Java 8, 55 for 11, 61 for 17, 65 for 21, 69 for 25, 71 for 27); older JVMs reject newer major versions at load time.</li>
<li>Interviewers at the 1–4-year mark look beyond <code>record</code> and virtual threads to runtime, GC, security, and post-21 milestones: Compact Strings (9), JFR &amp; HTTP Client (11), Helpful NPE (14, enabled by default from 15), Strong Encapsulation (17), UTF-8 default (18), Sequenced Collections &amp; Generational ZGC (21), unpinned <code>synchronized</code> &amp; Gatherers (24), Scoped Values &amp; AOT caching (25), Compact Object Headers default &amp; post-quantum TLS 1.3 (27).</li>
<li>Preview (<code>--enable-preview</code>, <code>minor version: 65535</code>), Incubator (<code>jdk.incubator.*</code>, <code>minor version: 0</code>), and Experimental VM flags (<code>-XX:+UnlockExperimentalVMOptions</code>) have completely different rules — never ship preview bytecode to production, and remember String Templates (JEP 430) was withdrawn while Structured Concurrency remains preview through JDK 27.</li>
<li>OpenJDK is free and open-source (GPLv2 + Classpath Exception); pick a free TCK-verified distribution (Eclipse Temurin, Amazon Corretto, Microsoft Build, Azul Zulu Community) and keep quarterly security patch updates flowing.</li>
<li>Always verify version claims by reading a JEP's Status, Release, <code>Relates to</code> chain, and Non-Goals on <code>openjdk.org</code>, and confirm final APIs in the official Javadoc.</li>
</ul>

<a class="link-card" href="https://openjdk.org/projects/jdk/21/" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">OpenJDK — JDK 21 Project &amp; JEP List</span><span class="lc-sub">Official release schedule and complete list of JEPs delivered in JDK 21 LTS (replace 21 with 17, 24, 25, 26, or 27 to inspect other versions).</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/12" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JEP 12 — Preview Features</span><span class="lc-sub">The exact specification for --enable-preview, minor_version 65535, and why preview bytecode is locked to one JDK feature release.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">JVMS SE 21 — Chapter 4: The class File Format</span><span class="lc-sub">Authoritative table mapping every Java SE release to its classfile major_version and minor_version rules.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/519" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">JEP 519 — Compact Object Headers (JDK 25 LTS)</span><span class="lc-sub">Real example of a modern JDK 25 JEP page showing Status, Relates to (JEP 450), Goals, Non-Goals, and Risks.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Official Javadoc</span><span class="lc-sub">Living API contract for Runtime.Version, SequencedCollection, HttpClient, RandomGenerator, and StackWalker.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.1 · Phiên bản Java, LTS &amp; JEP</span>
<h2>Java 8 → 27 từng phiên bản: vì sao nhịp 6 tháng làm Java lột xác, Preview khác Incubator ở đâu, và phỏng vấn thật sự hỏi gì</h2>
<p class="lead">Nếu bạn thi PRO192 trên JDK 8 ở trường, nhảy thẳng sang học Spring Boot trên JDK 21, rồi nay mở tin công nghệ thấy JDK 25 LTS và JDK 27, bảng số phiên bản trông rất dễ rối. Trong buổi phỏng vấn Java backend mức 1–4 năm kinh nghiệm, người phỏng vấn hiếm khi bắt bạn thuộc lòng ngày phát hành của từng bản — họ kiểm tra xem bạn có hiểu <em>cách</em> Java phát hành (nhịp 6 tháng theo thời gian khác cam kết <strong>LTS</strong> của nhà phân phối ra sao), những mốc runtime và API nào thật sự quan trọng từ Java 8 tới 27, vì sao mang <code>--enable-preview</code> lên production (môi trường chạy thật) sẽ làm kẹt nâng cấp, phân biệt OpenJDK với các nhà phân phối và giấy phép trong Dockerfile thế nào, và biết cách tự kiểm mọi thông tin ngay trên trang <strong>JEP</strong> thay vì tin bài blog đã cũ.</p>

<h3>Học xong bài này bạn làm được gì</h3>
<ul>
<li>Giải thích mạch lạc mô hình phát hành 6 tháng (JEP 322), tự đọc <code>Runtime.version()</code> và mã phiên bản tệp class (<code>major_version = 44 + N</code>, từ 52 của Java 8 tới 71 của Java 27), và giải thích vì sao LTS là cam kết hỗ trợ của nhà phân phối chứ không phải một nhánh JVM "ổn định hơn về mặt kỹ thuật".</li>
<li>Nắm trọn bản đồ Java 8 → 27 theo 4 giai đoạn và số JEP chính thức — phủ các mốc runtime, GC, bảo mật và API mà phỏng vấn hay hỏi ngoài <code>record</code>, <code>sealed</code> và virtual thread, kể cả các mốc sau 21 tới JDK 25 LTS, 26 và 27.</li>
<li>Chứng minh tận mắt bằng <code>javac</code>, <code>javap -v</code> và chạy thật sự khác biệt cơ học giữa <strong>Chính thức (Standard)</strong>, <strong>Xem trước (Preview — JEP 12, <code>minor version: 65535</code>)</strong>, <strong>Ươm tạo (Incubator — <code>jdk.incubator.*</code>, <code>minor version: 0</code>)</strong> và <strong>Cờ JVM thử nghiệm (Experimental VM option — <code>-XX:+UnlockExperimentalVMOptions</code>)</strong>.</li>
<li>Phân biệt kho mã nguồn gốc OpenJDK với các bản phân phối đạt chuẩn kiểm thử <strong>TCK</strong> (Eclipse Temurin, Amazon Corretto, Azul Zulu, Microsoft Build of OpenJDK, Oracle OpenJDK khác Oracle JDK), đọc tệp <code>&#36;JAVA_HOME/release</code>, và nắm rõ rủi ro giấy phép lẫn bảo mật khi chọn runtime.</li>
<li>Đọc một trang JEP trên <code>openjdk.org</code> như kỹ sư đi làm (Status, Release, Relates to, Goals vs. Non-Goals, Alternatives) và phân biệt rõ JEP đóng băng lúc giao với đặc tả sống JLS/JVMS và Javadoc.</li>
</ul>

<div class="callout ok"><p>↪ Đã học ở các bài trước trên web: <a href="/courses/spring-boot/learn?lessonSlug=sb-1-1-record-var">Spring Boot — 1.1 Record, var và tính bất biến</a> đã giảng kỹ cú pháp <code>record</code>, compact constructor và <code>var</code>; <a href="/courses/spring-boot/learn?lessonSlug=sb-1-2-pattern-matching">Spring Boot — 1.2 Sealed, pattern matching và switch</a> đã giảng <code>sealed</code>, kiểm vét cạn và record pattern; <a href="/courses/spring-boot/learn?lessonSlug=sb-2-5-virtual-threads">Spring Boot — 2.5 Virtual thread</a> đã đo virtual thread và bẫy pinning trên Java 21; <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs3-on">PRO192 — CS.3 Bài tập</a> đã luyện viết lại mã hiện đại về JDK 8; và <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-1-java-8-17">Đọc code cũ &amp; Refactor — 7.1 Java 8 → 17/21</a> đã chạy thực tế 5 commit nâng cấp dự án (<code>jdeps</code>, <code>--release</code>, locale CLDR). Bài này <strong>không giảng lại</strong> các cú pháp hay ví dụ đó; thay vào đó ta lập bản đồ đầy đủ 8 → 27 theo JEP, mổ xẻ Preview/Incubator/Experimental tận cấp bytecode, gỡ rối nhà phân phối &amp; giấy phép JDK, và luyện đọc trang JEP. Chi tiết hệ thống module xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">Bài 7.2</a>; kế hoạch nâng cấp dự án 8 → 17 → 21 → 25 xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">Bài 7.3</a>.</p></div>

<h3>0. Chuẩn bị và chuỗi lệnh chạy thử từng bước</h3>
<p>Bạn chỉ cần máy có sẵn JDK 21 (<code>java -version</code> in 21). Lưu 5 tệp chương trình bên dưới vào một thư mục rồi chạy lần lượt từng lệnh. Mọi khối kết quả trong bài đều là output chạy thật trên máy soạn (<strong>JDK 21.0.9 OpenJDK Homebrew, macOS arm64, 10 lõi</strong> — tên nhà phân phối, kiến trúc CPU và số làn SIMD trên máy bạn có thể khác, còn cơ chế của trình biên dịch và JVM thì giống hệt):</p>
<pre><code class="language-bash">java 01-phien-ban-va-nha-phan-phoi.java                                          <span class="tok-comment"># mục 1: Runtime.version(), thuộc tính hãng, tệp release</span>
javap -p 'java.lang.Runtime&#36;Version'                                             <span class="tok-comment"># mục 1: hàm JEP 322 cạnh hàm JEP 223 đã lỗi thời</span>
javac --release 8  -d build/r8  05-classfile-check.java &amp;&amp; javap -v build/r8/ClassfileCheck.class  | grep version
javac --release 21 -d build/r21 05-classfile-check.java &amp;&amp; javap -v build/r21/ClassfileCheck.class | grep version
java 02-tinh-nang-theo-moc-jdk.java                                              <span class="tok-comment"># mục 2: 7 tính năng runtime &amp; API từ JDK 9 → 21</span>
javac 03-preview-structured.java                                                 <span class="tok-comment"># mục 3: preview lỗi nếu thiếu --enable-preview</span>
javac --release 21 --enable-preview -Xlint:preview -d build/p1 03-preview-structured.java
javap -v build/p1/PreviewStructured.class | head -n 12                           <span class="tok-comment"># mục 3: minor version: 65535</span>
java -cp build/p1 PreviewStructured                                              <span class="tok-comment"># mục 3: chạy thiếu cờ bị JVM từ chối</span>
java --enable-preview -cp build/p1 PreviewStructured                             <span class="tok-comment"># mục 3: chạy thành công với --enable-preview</span>
javac --add-modules jdk.incubator.vector -d build/i1 04-incubator-vector.java    <span class="tok-comment"># mục 3: module ươm tạo</span>
javap -v build/i1/IncubatorVector.class | head -n 12                             <span class="tok-comment"># mục 3: minor version: 0</span>
java --add-modules jdk.incubator.vector -cp build/i1 IncubatorVector             <span class="tok-comment"># mục 3: cộng mảng vector SIMD</span>
java -XX:+UseEpsilonGC -version                                                  <span class="tok-comment"># mục 3: cờ JVM thử nghiệm bị chặn</span>
java -XX:+UnlockExperimentalVMOptions -XX:+UseEpsilonGC -version                 <span class="tok-comment"># mục 3: mở khoá cờ thử nghiệm</span></code></pre>

<h3>1. Nhịp phát hành 6 tháng, các bản LTS (8 / 11 / 17 / 21 / 25) và <code>Runtime.Version</code></h3>
<p>Liên tưởng đời thường: trước Java 10, phát hành JDK giống như một chuyến xe khách gom đủ hành khách mới chịu xuất bến. Chỉ cần một "hành khách lớn" trễ hẹn — như hệ thống module (Project Jigsaw) ở Java 9 — là cả chuyến xe phải nằm chờ suốt 3 năm rưỡi (Java 8 ra tháng 3/2014, tận tháng 9/2017 mới có Java 9). Từ <strong>JDK 10 (tháng 3/2018)</strong> với <strong>JEP 322 (Time-Based Release Versioning — đánh số phiên bản theo nhịp thời gian)</strong>, OpenJDK chuyển sang <strong>mô hình tàu điện chạy đúng giờ</strong>: cứ đúng <strong>6 tháng</strong> (tháng 3 và tháng 9 hằng năm) lại có một chuyến tàu rời ga. Tính năng (JEP) nào làm xong và kiểm thử đạt thì lên tàu; JEP nào chưa xong thì ở lại chờ chuyến sau 6 tháng nữa, không làm cả hệ sinh thái Java bị tắc nghẽn.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">3/2014 · LTS</span><span class="lz-t">JDK 8 (class 52)</span><span class="lz-d">Bản lớn cuối cùng trước nhịp 6 tháng (lambda, Stream, <code>java.time</code>). Vẫn dùng trong phòng thi PE (PRO192) và nhiều hệ thống ngân hàng cũ.</span></div>
<div class="lz-step"><span class="lz-k">9/2017 → 3/2018</span><span class="lz-t">JDK 9 → JDK 10</span><span class="lz-d">JDK 9 mang tới Module &amp; Compact Strings. JDK 10 mở màn nhịp phát hành 6 tháng cố định (JEP 322).</span></div>
<div class="lz-step"><span class="lz-k">9/2018 · LTS</span><span class="lz-t">JDK 11 (class 55)</span><span class="lz-d">Bản LTS đầu tiên trên nhịp 6 tháng (cách 17 ba năm). Gỡ Java EE/CORBA, thêm HTTP Client chuẩn và mở mã nguồn JFR.</span></div>
<div class="lz-step"><span class="lz-k">9/2021 · LTS</span><span class="lz-t">JDK 17 (class 61)</span><span class="lz-d">Bắt đầu chu kỳ LTS mỗi 2 năm. Khoá chặt nội bộ JDK (JEP 403), chốt <code>record</code> và <code>sealed</code>. Nền tối thiểu của Spring Boot 3.</span></div>
<div class="lz-step"><span class="lz-k">9/2023 · LTS</span><span class="lz-t">JDK 21 (class 65)</span><span class="lz-d">GA (General Availability — phát hành chính thức) 19/9/2023. Virtual Threads, pattern matching cho <code>switch</code>, record pattern, Sequenced Collections, ZGC thế hệ.</span></div>
<div class="lz-step"><span class="lz-k">9/2025 · LTS</span><span class="lz-t">JDK 25 (class 69)</span><span class="lz-d">GA 16/9/2025. Scoped Values, Compact Source Files, Compact Object Headers (cờ sản phẩm), AOT caching, Shenandoah thế hệ.</span></div>
<div class="lz-step"><span class="lz-k">2026 · Bản thường</span><span class="lz-t">JDK 26 &amp; 27 (70–71)</span><span class="lz-d">JDK 26 (GA 17/3/2026) thêm HTTP/3 &amp; cảnh báo sửa <code>final</code>. JDK 27 (GA 15/9/2026) bật mặc định Compact Object Headers và dùng G1 mặc định ở mọi môi trường.</span></div>
</div>

<p>Đây là hiểu lầm phổ biến nhất khi phỏng vấn: <strong>bản LTS (Long-Term Support — hỗ trợ dài hạn) KHÔNG phải là một nhánh mã nguồn "chạy ổn định hơn" so với bản không-LTS bên trong OpenJDK.</strong> Mọi bản phát hành 6 tháng (JDK 22, 23, 24, 25, 26, 27) đều đi qua cùng một quy trình kiểm thử và bộ kiểm chuẩn TCK nghiêm ngặt như nhau. Khác biệt duy nhất của LTS là <em>cam kết bảo trì và vá lỗi bảo mật</em> từ các nhà phân phối JDK (Oracle, Eclipse Temurin, Amazon Corretto, Azul, Microsoft…): bản không-LTS chỉ được vá trong 6 tháng cho tới khi bản tiếp theo ra mắt, còn bản LTS (8, 11, 17, 21, 25) được các hãng tiếp tục đưa bản vá bảo mật về trong nhiều năm. Điểm quan trọng cần nhớ: <strong>mỗi nhà phân phối tự quyết thời gian hỗ trợ LTS riêng</strong> — đừng bao giờ nói bừa "LTS được hỗ trợ 8 năm" khi chưa nêu tên hãng và tra bảng vòng đời chính thức của hãng đó.</p>

<p>Bên trong JDK, chuỗi phiên bản tuân theo cấu trúc 4 thành phần của <strong>JEP 322</strong>: <code>&#36;FEATURE.&#36;INTERIM.&#36;UPDATE.&#36;PATCH</code>. Ví dụ <code>21.0.9</code> nghĩa là bản tính năng (feature) <code>21</code>, bản trung gian (interim) <code>0</code> (dự phòng, hiện luôn bằng 0 trên nhịp 6 tháng), đợt vá bảo mật/sửa lỗi (update) lần thứ <code>9</code>, và vá khẩn cấp (patch) <code>0</code>. Hãy chạy Demo 1 để tự đọc <code>Runtime.version()</code>, thuộc tính hãng phân phối và tệp siêu dữ liệu <code>&#36;JAVA_HOME/release</code> ngay trên JDK 21:</p>
<pre><code class="language-java"><span class="tok-comment">// 01-phien-ban-va-nha-phan-phoi.java — Đọc Runtime.Version (JEP 322), thuộc tính nhà phân phối và tệp release</span>
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

class PhienBanVaNhaPhanPhoi {
    public static void main(String[] args) throws IOException {
        Runtime.Version v = Runtime.version();
        System.out.println("=== 1. Runtime.version() (JEP 322) ===");
        System.out.println("full    = " + v);
        System.out.println("feature = " + v.feature()
                + ", interim = " + v.interim()
                + ", update = " + v.update()
                + ", patch = " + v.patch());

        System.out.println("&#92;n=== 2. So sanh Runtime.Version.parse() ===");
        List&lt;Runtime.Version&gt; cacBan = List.of(
                Runtime.Version.parse("25.0.1"),
                Runtime.Version.parse("11.0.24"),
                Runtime.Version.parse("21.0.9"),
                Runtime.Version.parse("17.0.12"),
                Runtime.Version.parse("27")
        );
        cacBan.stream().sorted().forEach(ver -&gt;
                System.out.println("  feature=" + ver.feature() + "  raw=" + ver));

        System.out.println("&#92;n=== 3. Thuoc tinh nha phan phoi (System properties) ===");
        for (String key : List.of(
                "java.version",
                "java.vendor",
                "java.vm.name",
                "java.vm.vendor",
                "java.runtime.name",
                "java.specification.version",
                "java.class.version")) {
            System.out.printf("  %-27s = %s%n", key, System.getProperty(key));
        }

        System.out.println("&#92;n=== 4. Tep &#36;JAVA_HOME/release ===");
        Path releaseFile = Path.of(System.getProperty("java.home"), "release");
        if (Files.exists(releaseFile)) {
            for (String line : Files.readAllLines(releaseFile)) {
                if (line.startsWith("MODULES=")) {
                    int count = line.substring("MODULES=".length())
                            .replace("&#92;"", "").trim().split("&#92;&#92;s+").length;
                    System.out.println("  MODULES=&lt;" + count + " modules&gt;");
                } else if (!line.isBlank()) {
                    System.out.println("  " + line);
                }
            }
        }
    }
}</code></pre>
<div class="out">=== 1. Runtime.version() (JEP 322) ===
full    = 21.0.9
feature = 21, interim = 0, update = 9, patch = 0

=== 2. So sanh Runtime.Version.parse() ===
  feature=11  raw=11.0.24
  feature=17  raw=17.0.12
  feature=21  raw=21.0.9
  feature=25  raw=25.0.1
  feature=27  raw=27

=== 3. Thuoc tinh nha phan phoi (System properties) ===
  java.version                = 21.0.9
  java.vendor                 = Homebrew
  java.vm.name                = OpenJDK 64-Bit Server VM
  java.vm.vendor              = Homebrew
  java.runtime.name           = OpenJDK Runtime Environment
  java.specification.version  = 21
  java.class.version          = 65.0

=== 4. Tep $JAVA_HOME/release ===
  IMPLEMENTOR="Homebrew"
  IMPLEMENTOR_VERSION="Homebrew"
  JAVA_RUNTIME_VERSION="21.0.9"
  JAVA_VERSION="21.0.9"
  JAVA_VERSION_DATE="2025-10-21"
  LIBC="default"
  MODULES=&lt;69 modules&gt;
  OS_ARCH="aarch64"
  OS_NAME="Darwin"
  SOURCE=""</div>

<p><strong>Bên trong JDK:</strong> Gõ <code>javap -p 'java.lang.Runtime&#36;Version'</code>, bạn sẽ nhìn thấy cả lịch sử đổi cách đánh số phiên bản đóng băng ngay trong danh sách phương thức. Ở JDK 9 (JEP 223), các hàm đọc ban đầu tên là <code>major()</code>, <code>minor()</code>, <code>security()</code>. Ngay bản sau đó — JDK 10 (JEP 322) — OpenJDK đổi sang <code>feature()</code>, <code>interim()</code>, <code>update()</code>, <code>patch()</code> và đánh dấu ba hàm cũ là lỗi thời (deprecated), nhưng vẫn giữ nguyên chúng để không làm vỡ mã cũ:</p>
<pre><code class="language-bash">javap -p 'java.lang.Runtime&#36;Version'</code></pre>
<div class="out">Compiled from "Runtime.java"
public final class java.lang.Runtime$Version implements java.lang.Comparable&lt;java.lang.Runtime$Version&gt; {
  private final java.util.List&lt;java.lang.Integer&gt; version;
  private final java.util.Optional&lt;java.lang.String&gt; pre;
  private final java.util.Optional&lt;java.lang.Integer&gt; build;
  private final java.util.Optional&lt;java.lang.String&gt; optional;
…
  public int feature();
  public int interim();
  public int update();
  public int patch();
  public int major();
  public int minor();
  public int security();
…
}</div>

<p>Để ý thêm một dòng ở Demo 1: <code>java.class.version = 65.0</code>. Mỗi bản phát hành tính năng Java <code>N</code> tăng trường <code>major_version</code> (phiên bản tệp class theo đặc tả JVMS — xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-1-bytecode-javap">Bài 1.1</a>) lên đúng 1 theo công thức <strong><code>major_version = 44 + N</code></strong>. Ta kiểm chứng trực tiếp trên 4 mốc LTS bằng <code>javac --release</code> trên JDK 21:</p>
<pre><code class="language-java"><span class="tok-comment">// 05-classfile-check.java — Lớp tối giản biên dịch qua các mốc --release LTS</span>
class ClassfileCheck {
    public static void main(String[] args) {
        System.out.println("ok");
    }
}</code></pre>
<div class="out">=== --release 8 ===
warning: [options] source value 8 is obsolete and will be removed in a future release
warning: [options] target value 8 is obsolete and will be removed in a future release
warning: [options] To suppress warnings about obsolete options, use -Xlint:-options.
3 warnings
  minor version: 0
  major version: 52
=== --release 11 ===
  minor version: 0
  major version: 55
=== --release 17 ===
  minor version: 0
  major version: 61
=== --release 21 ===
  minor version: 0
  major version: 65</div>
<p>Chú ý ba dòng cảnh báo ở <code>--release 8</code>: ngay trên JDK 21, trình biên dịch đã báo trước rằng việc biên dịch ra bytecode Java 8 (<code>52</code>) đã lỗi thời và sẽ bị gỡ ở bản JDK tương lai. <strong>Nếu… thì sao?</strong> Nếu máy lập trình của bạn biên dịch JAR với <code>--release 21</code> (major <code>65</code>) rồi đẩy lên máy chủ staging (môi trường thử nghiệm trước khi lên thật) vẫn chạy Java 17 (chỉ hiểu tối đa <code>61</code>), JVM sẽ từ chối nạp lớp ngay lập tức bằng <code>UnsupportedClassVersionError</code> — lỗi triển khai kinh điển khi IDE cá nhân lệch phiên bản JDK với Dockerfile của nhóm.</p>

<h3>2. Java 8 → 27 từng phiên bản: bản đồ JEP mà phỏng vấn hay hỏi</h3>
<p>Học thuộc lòng 200 số JEP là vô ích; chia hành trình Java 8 → 27 thành <strong>4 giai đoạn</strong> sẽ giúp bạn nhớ có logic và trả lời phỏng vấn mạch lạc. Mỗi giai đoạn giải quyết một nút thắt kỹ thuật rõ rệt của thập kỷ đó:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Giai đoạn 1 · Java 8 → 11 LTS (Nền móng &amp; Hiện đại hoá)</div><div class="lz-nsub">Tách khối JDK khổng lồ thành module (JEP 261), giảm nửa bộ nhớ chuỗi Latin-1 (JEP 254), đưa G1 thành GC mặc định (JEP 248), thêm <code>HttpClient</code> chuẩn (JEP 321), mở mã nguồn JFR (JEP 328) và gỡ Java EE/CORBA cũ (JEP 320).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Giai đoạn 2 · Java 12 → 17 LTS (Lập trình hướng dữ liệu &amp; Đóng gói mạnh)</div><div class="lz-nsub">Hoàn thiện mô hình dữ liệu gọn sạch (biểu thức <code>switch</code>, Text Block, <code>record</code>, <code>instanceof</code> mẫu, <code>sealed</code>), đưa GC độ trễ thấp ZGC &amp; Shenandoah thành bản sản phẩm, Helpful NPE và khoá chặt nội bộ JDK (JEP 396/403).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Giai đoạn 3 · Java 18 → 21 LTS (Cách mạng đồng thời &amp; ZGC thế hệ)</div><div class="lz-nsub">UTF-8 mặc định ở mọi hệ điều hành (JEP 400), Virtual Threads (JEP 444), Pattern Matching cho <code>switch</code> + Record Patterns (JEP 440/441), Sequenced Collections (JEP 431) và ZGC thế hệ (JEP 439).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Giai đoạn 4 · Java 22 → 25 LTS → 26 &amp; 27 (Biên giới hậu 21)</div><div class="lz-nsub">Hết ghim virtual thread trong <code>synchronized</code> (JEP 491), Stream Gatherers (JEP 485), Scoped Values (JEP 506), AOT khởi động nhanh (JEP 483/514/515/516), Compact Object Headers (JEP 519 → bật mặc định ở 27 qua JEP 534), FFM API (JEP 454), HTTP/3 (JEP 517), TLS 1.3 hậu lượng tử (JEP 527).</div></div></div>
</div>

<p>Lưu bảng tra cứu chuẩn hoá dưới đây làm bản đồ ôn phỏng vấn. Mọi số JEP và ngày phát hành đều đã đối chiếu trực tiếp từ <code>openjdk.org/projects/jdk/&lt;N&gt;/</code>:</p>
<table>
<thead><tr><th>Phiên bản &amp; Trạng thái</th><th>Class Major</th><th>Các JEP &amp; Tính năng phỏng vấn hay hỏi</th><th>Học sâu ở bài nào</th></tr></thead>
<tbody>
<tr><td><strong>JDK 8 (LTS)</strong><br>GA 3/2014</td><td>52</td><td>Lambda, Stream API, <code>Optional</code>, <code>java.time</code>, <code>CompletableFuture</code>, HashMap chuyển sang cây đỏ-đen (JEP 180), Metaspace thay PermGen.</td><td>Chương 3, 6, 9</td></tr>
<tr><td><strong>JDK 9</strong><br>GA 9/2017</td><td>53</td><td>Hệ thống Module (JEP 261/200), Compact Strings (JEP 254), Nối chuỗi bằng <code>invokedynamic</code> (JEP 280), G1 thành GC mặc định (JEP 248), <code>List.of/Set.of/Map.of</code> (JEP 269), <code>VarHandle</code> (JEP 193), <code>jshell</code> (JEP 222), Log JVM/GC hợp nhất (JEP 158/271), Bộ lọc deserialization (JEP 290), Multi-Release JAR (JEP 238), <code>jlink</code> (JEP 282), Flow API (JEP 266), <code>StackWalker</code> (JEP 259), Process API (JEP 102).</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-2-string-ben-trong">2.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">7.2</a></td></tr>
<tr><td><strong>JDK 10</strong><br>GA 3/2018</td><td>54</td><td><code>var</code> suy luận kiểu biến cục bộ (JEP 286), Đánh số phiên bản theo nhịp 6 tháng (JEP 322), Parallel Full GC cho G1 (JEP 307), AppCDS (JEP 310).</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-5-jit">1.5</a></td></tr>
<tr><td><strong>JDK 11 (LTS)</strong><br>GA 9/2018</td><td>55</td><td>HTTP Client chuẩn (JEP 321), Gỡ Java EE &amp; CORBA khỏi JDK (JEP 320), Chạy tệp mã nguồn đơn <code>java File.java</code> (JEP 330), Mở mã nguồn Flight Recorder JFR (JEP 328), TLS 1.3 (JEP 332), Nest-Based Access Control (JEP 181), <code>var</code> cho tham số lambda (JEP 323), Epsilon GC thử nghiệm (JEP 318).</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">7.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">12.2</a></td></tr>
<tr><td><strong>JDK 14</strong></td><td>58</td><td>Biểu thức <code>switch</code> chính thức (JEP 361), Helpful <code>NullPointerException</code> (JEP 358 — mặc định tắt ở 14, bật bằng <code>-XX:+ShowCodeDetailsInExceptionMessages</code>; mặc định bật từ JDK 15), Gỡ CMS GC (JEP 363), JFR Event Streaming (JEP 349).</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-2-jfr-jmc">12.2</a></td></tr>
<tr><td><strong>JDK 15</strong></td><td>59</td><td>Text Blocks (JEP 378), ZGC chính thức (JEP 377), Shenandoah chính thức (JEP 379), Tắt mặc định &amp; đánh dấu bỏ Biased Locking (JEP 374), Hidden Classes (JEP 371).</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">1.4</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-3-synchronized-ben-trong">8.3</a></td></tr>
<tr><td><strong>JDK 16</strong></td><td>60</td><td>Records chính thức (JEP 395), Pattern Matching cho <code>instanceof</code> chính thức (JEP 394), Đóng gói mạnh nội bộ JDK mặc định (JEP 396), Elastic Metaspace (JEP 387), Cảnh báo value-based classes (JEP 390), Unix-domain socket (JEP 380).</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">7.2</a></td></tr>
<tr><td><strong>JDK 17 (LTS)</strong><br>GA 9/2021</td><td>61</td><td>Sealed Classes chính thức (JEP 409), Gỡ cờ <code>--illegal-access</code> (JEP 403), Đánh dấu gỡ Security Manager (JEP 411), Khôi phục ngữ nghĩa số thực luôn strict (JEP 306), Bộ sinh số ngẫu nhiên mới PRNG (JEP 356), Bộ lọc deserialization theo ngữ cảnh (JEP 415).</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">5.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">7.3</a></td></tr>
<tr><td><strong>JDK 18</strong></td><td>62</td><td>UTF-8 mặc định (JEP 400), Đánh dấu gỡ Finalization (JEP 421), Viết lại Core Reflection bằng Method Handles (JEP 416), Simple Web Server <code>jwebserver</code> (JEP 408), Code snippet trong Javadoc (JEP 413).</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">1.4</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">5.2</a></td></tr>
<tr><td><strong>JDK 21 (LTS)</strong><br>GA 19/9/2023</td><td>65</td><td><strong>Virtual Threads</strong> (JEP 444), <strong>Record Patterns</strong> (JEP 440), <strong>Pattern Matching cho <code>switch</code></strong> (JEP 441), <strong>Sequenced Collections</strong> (JEP 431), <strong>Generational ZGC</strong> (JEP 439), Chuẩn bị cấm nạp agent động (JEP 451). <em>(Preview trên 21: Structured Concurrency 453, Scoped Values 446, biến vô danh 443, lớp vô danh 445; String Templates 430 về sau bị rút.)</em></td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-3-linkedhashmap-treemap">3.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-2-virtual-thread-ben-trong">10.2</a></td></tr>
<tr><td><strong>JDK 22</strong></td><td>66</td><td>Biến và mẫu vô danh <code>_</code> chính thức (JEP 456), Foreign Function &amp; Memory API chính thức (JEP 454), Chạy chương trình nhiều tệp mã nguồn (JEP 458), Region Pinning cho G1 (JEP 423).</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">6.2</a></td></tr>
<tr><td><strong>JDK 24</strong></td><td>68</td><td><strong>Stream Gatherers</strong> chính thức (JEP 485), <strong><code>synchronized</code> hết ghim Virtual Thread</strong> (JEP 491), AOT Class Loading &amp; Linking (JEP 483), Class-File API (JEP 484), Vô hiệu hoá vĩnh viễn Security Manager (JEP 486), Gỡ ZGC không thế hệ (JEP 490), Cảnh báo phương thức bộ nhớ của <code>sun.misc.Unsafe</code> (JEP 498), Chuẩn bị hạn chế JNI (JEP 472), Compact Object Headers thử nghiệm (JEP 450).</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-5-jit">1.5</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-2-stream-ben-trong">6.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-3-synchronized-ben-trong">8.3</a></td></tr>
<tr><td><strong>JDK 25 (LTS)</strong><br>GA 16/9/2025</td><td>69</td><td><strong>Scoped Values</strong> chính thức (JEP 506), <strong>Compact Source Files &amp; Instance Main</strong> chính thức (JEP 512), Module Import Declarations (JEP 511), Flexible Constructor Bodies (JEP 513), <strong>Compact Object Headers</strong> thành tính năng sản phẩm có cờ bật (JEP 519), Cải tiến AOT &amp; profiling (JEP 514/515), Generational Shenandoah (JEP 521), Cải tiến JFR (JEP 509/518/520). <em>(Preview: Structured Concurrency 505, Stable Values 502.)</em></td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-3-vung-nho-doi-tuong">1.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-5-threadlocal-scopedvalue">9.5</a></td></tr>
<tr><td><strong>JDK 26</strong><br>GA 17/3/2026</td><td>70</td><td>Chuẩn bị để <code>final</code> thật sự là <code>final</code> (JEP 500 — cảnh báo khi dùng reflection sửa trường <code>final</code>), <strong>HTTP/3 cho HTTP Client</strong> (JEP 517), AOT object caching hỗ trợ mọi GC (JEP 516), Tăng thông lượng G1 (JEP 522), Gỡ Applet API (JEP 504). <em>(Structured Concurrency preview lần 6: JEP 525.)</em></td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">7.3</a></td></tr>
<tr><td><strong>JDK 27</strong><br>GA 15/9/2026</td><td>71</td><td><strong>G1 là GC mặc định trong MỌI môi trường</strong> (JEP 523), <strong>Compact Object Headers bật mặc định</strong> (JEP 534), <strong>Trao đổi khoá lai hậu lượng tử (post-quantum) cho TLS 1.3</strong> (JEP 527). <em>(Structured Concurrency preview lần 7: JEP 533.)</em></td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-3-vung-nho-doi-tuong">1.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">1.4</a></td></tr>
</tbody>
</table>

<p>Đa số ứng viên fresher khi bị hỏi "Java 8 lên 21 có gì mới?" chỉ kể được <code>record</code>, <code>var</code> và virtual thread. Hãy chạy thử Demo 2 — một tệp duy nhất trên JDK 21 chứng minh <strong>bảy</strong> bổ sung runtime và API thực chiến trải từ JDK 9 tới JDK 21 giúp câu trả lời của bạn khác biệt ngay lập tức:</p>
<pre><code class="language-java"><span class="tok-comment">// 02-tinh-nang-theo-moc-jdk.java — 7 mốc runtime &amp; API từ JDK 9 → 21 chạy thật trên JDK 21</span>
import java.net.http.HttpClient;
import java.nio.charset.Charset;
import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.SequencedCollection;
import java.util.SequencedMap;
import java.util.random.RandomGenerator;
import java.util.random.RandomGeneratorFactory;

class TinhNangTheoMocJdk {
    static class KhachHang {
        String email;
    }

    static class DonHang {
        KhachHang khachHang = new KhachHang();
    }

    public static void main(String[] args) {
        System.out.println("=== JDK 9: List.of (JEP 269), ProcessHandle (JEP 102), StackWalker (JEP 259) ===");
        List&lt;String&gt; lts = List.of("8", "11", "17", "21", "25");
        System.out.println("LTS list = " + lts + " (class=" + lts.getClass().getName() + ")");
        ProcessHandle self = ProcessHandle.current();
        System.out.println("ProcessHandle alive=" + self.isAlive() + ", hasPid=" + (self.pid() &gt; 0));
        String topFrame = StackWalker.getInstance()
                .walk(frames -&gt; frames.findFirst().map(f -&gt; f.getClassName() + "#" + f.getMethodName()).orElse("?"));
        System.out.println("StackWalker top = " + topFrame);

        System.out.println("&#92;n=== JDK 11: String APIs &amp; HttpClient (JEP 321) ===");
        String raw = "  &#92;u2000 Java 11 &#92;u2000  ";
        System.out.println("trim()  len=" + raw.trim().length() + " | strip() len=" + raw.strip().length());
        System.out.println("isBlank(&#92;"&#92;&#92;t  &#92;") = " + "&#92;t  ".isBlank() + " | repeat = " + "LTS-".repeat(3));
        HttpClient client = HttpClient.newBuilder()
                .version(HttpClient.Version.HTTP_2)
                .connectTimeout(Duration.ofSeconds(5))
                .build();
        System.out.println("HttpClient version=" + client.version() + ", redirects=" + client.followRedirects());

        System.out.println("&#92;n=== JDK 14 (default in 15): Helpful NullPointerException (JEP 358) ===");
        DonHang donHang = new DonHang();
        try {
            System.out.println(donHang.khachHang.email.toLowerCase());
        } catch (NullPointerException e) {
            System.out.println("NPE message = " + e.getMessage());
        }

        System.out.println("&#92;n=== JDK 15: Text Blocks (JEP 378) + formatted() ===");
        String json = """
                {
                  "service": "%s",
                  "jdk": %d
                }
                """.formatted("ctcache", 21);
        System.out.println("lines=" + json.lines().count() + ", firstLine=" + json.lines().findFirst().orElse(""));

        System.out.println("&#92;n=== JDK 17: Enhanced PRNG (JEP 356) ===");
        RandomGeneratorFactory&lt;RandomGenerator&gt; factory = RandomGeneratorFactory.of("L64X128MixRandom");
        RandomGenerator rng = factory.create(42L);
        System.out.println("PRNG group=" + factory.group() + ", stateBits=" + factory.stateBits()
                + ", sample=[" + rng.nextInt(100) + ", " + rng.nextInt(100) + ", " + rng.nextInt(100) + "]");

        System.out.println("&#92;n=== JDK 18: UTF-8 Default Charset (JEP 400) ===");
        System.out.println("Charset.defaultCharset() = " + Charset.defaultCharset());

        System.out.println("&#92;n=== JDK 21: Sequenced Collections (JEP 431) ===");
        SequencedCollection&lt;String&gt; hangDoi = new ArrayList&lt;&gt;(List.of("JDK 17", "JDK 21"));
        hangDoi.addFirst("JDK 11");
        hangDoi.addLast("JDK 25");
        SequencedCollection&lt;String&gt; daoNguoc = hangDoi.reversed();
        System.out.println("first=" + hangDoi.getFirst() + ", last=" + hangDoi.getLast());
        System.out.println("reversed view = " + daoNguoc);
        hangDoi.addLast("JDK 27");
        System.out.println("after addLast(JDK 27), reversed view = " + daoNguoc);

        SequencedMap&lt;String, Integer&gt; map = new LinkedHashMap&lt;&gt;();
        map.put("Java 8", 52);
        map.put("Java 17", 61);
        map.put("Java 21", 65);
        System.out.println("firstEntry=" + map.firstEntry() + ", lastEntry=" + map.lastEntry());
    }
}</code></pre>
<div class="out">=== JDK 9: List.of (JEP 269), ProcessHandle (JEP 102), StackWalker (JEP 259) ===
LTS list = [8, 11, 17, 21, 25] (class=java.util.ImmutableCollections$ListN)
ProcessHandle alive=true, hasPid=true
StackWalker top = TinhNangTheoMocJdk#main

=== JDK 11: String APIs &amp; HttpClient (JEP 321) ===
trim()  len=11 | strip() len=7
isBlank("&#92;t  ") = true | repeat = LTS-LTS-LTS-
HttpClient version=HTTP_2, redirects=NEVER

=== JDK 14 (default in 15): Helpful NullPointerException (JEP 358) ===
NPE message = Cannot invoke "String.toLowerCase()" because "&lt;local6&gt;.khachHang.email" is null

=== JDK 15: Text Blocks (JEP 378) + formatted() ===
lines=4, firstLine={

=== JDK 17: Enhanced PRNG (JEP 356) ===
PRNG group=LXM, stateBits=192, sample=[98, 1, 80]

=== JDK 18: UTF-8 Default Charset (JEP 400) ===
Charset.defaultCharset() = UTF-8

=== JDK 21: Sequenced Collections (JEP 431) ===
first=JDK 11, last=JDK 25
reversed view = [JDK 25, JDK 21, JDK 17, JDK 11]
after addLast(JDK 27), reversed view = [JDK 27, JDK 25, JDK 21, JDK 17, JDK 11]
firstEntry=Java 8=52, lastEntry=Java 21=65</div>

<p>Đọc kỹ ba chi tiết đắt giá trong output thật vừa chạy:</p>
<ul>
<li><strong><code>trim()</code> khác <code>strip()</code> (JDK 11):</strong> <code>trim()</code> chỉ cắt ký tự ASCII <code>&lt;= '&#92;u0020'</code>, nên bỏ sót khoảng trắng Unicode <code>&#92;u2000</code> (độ dài vẫn là 11). <code>strip()</code> hiểu bảng mã Unicode nên cắt gọn còn <code>7</code>.</li>
<li><strong>Helpful NPE (JEP 358, JDK 14 — mặc định bật từ JDK 15):</strong> Ở JDK 14, tính năng này mặc định TẮT và phải truyền <code>-XX:+ShowCodeDetailsInExceptionMessages</code>; từ JDK 15 trở đi (như JDK 21 đang chạy ở đây) mới được bật mặc định. JVM tự phân tích bytecode tại đúng lệnh xảy ra lỗi để chỉ đích danh <code>khachHang.email</code> bị <code>null</code>. Để ý nó in <code>&lt;local6&gt;</code> thay vì <code>donHang</code> vì chạy tệp đơn (<code>java File.java</code>) không sinh bảng tên biến cục bộ debug (<code>-g</code>); khi build bằng Maven/Gradle có debug symbol, thông báo sẽ hiện đúng tên biến <code>donHang</code>.</li>
<li><strong><code>SequencedCollection.reversed()</code> (JEP 431, JDK 21):</strong> Sau khi ta gọi <code>hangDoi.addLast("JDK 27")</code>, biến <code>daoNguoc</code> lập tức hiện <code>JDK 27</code> ở đầu. <code>reversed()</code> trả về một <strong>góc nhìn đảo ngược trực tiếp (live view)</strong> chứ không tạo bản sao tách rời!</li>
</ul>

<p><strong>Sau JDK 21 có gì đáng chú ý (JDK 22 → 25 LTS → 26 &amp; 27)?</strong> Dù nhiều công ty đang chạy JDK 21 LTS, phỏng vấn mức 2–4 năm rất hay hỏi bức tranh JDK 24–27. Có năm mốc lớn bạn cần nắm chắc:</p>
<ol>
<li><strong><code>synchronized</code> không còn ghim (pin) virtual thread (JEP 491, JDK 24):</strong> Trên JDK 21, thao tác I/O chặn bên trong khối <code>synchronized</code> làm ghim luồng mang (carrier thread — xem <a href="/courses/spring-boot/learn?lessonSlug=sb-2-5-virtual-threads">Spring Boot 2.5</a> và <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-3-synchronized-ben-trong">Bài 8.3</a>). JDK 24 viết lại cơ chế monitor trong HotSpot để virtual thread tháo ra êm ru ngay cả trong <code>synchronized</code> — giúp các driver JDBC và thư viện cũ tương thích virtual thread mà không phải sửa mã.</li>
<li><strong>Scoped Values chính thức (JEP 506, JDK 25 LTS):</strong> Giải pháp bất biến, giới hạn vòng đời thay thế <code>ThreadLocal</code> an toàn khi chạy hàng triệu virtual thread (xem sâu ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-5-threadlocal-scopedvalue">Bài 9.5</a>).</li>
<li><strong>Compact Source Files &amp; Instance Main (JEP 512, JDK 25 LTS) + Flexible Constructor Bodies (JEP 513, JDK 25):</strong> Viết script nhỏ không còn cần bọc <code>public class</code> hay <code>public static void main(String[] args)</code>; hàm dựng (constructor) được kiểm tra tham số <em>trước</em> khi gọi <code>super(...)</code>.</li>
<li><strong>AOT Class Loading, Linking &amp; Profiling (JEP 483 JDK 24 → JEP 514/515 JDK 25 → JEP 516 JDK 26):</strong> Ghi lại lớp đã nạp và hồ sơ phương thức nóng ở lượt chạy huấn luyện (training run) để container khởi động lại đạt tốc độ JIT cao nhanh hơn hẳn (xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-5-jit">Bài 1.5</a>).</li>
<li><strong>Compact Object Headers — thu gọn đầu đối tượng (JEP 450 thử nghiệm ở 24 → JEP 519 cờ sản phẩm ở 25 → JEP 534 bật mặc định ở 27):</strong> Thu nhỏ phần đầu đối tượng (object header) trên JVM 64-bit từ 12–16 byte xuống 8 byte, giảm đáng kể lượng heap bị hao hụt cho các dịch vụ nhiều đối tượng nhỏ như cache hay microservice (xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-3-vung-nho-doi-tuong">Bài 1.3</a>).</li>
</ol>
<pre><code class="language-java"><span class="tok-comment">// Mã minh hoạ JDK 25 LTS (JEP 506 Scoped Values + JEP 512 Compact Source Files)</span>
<span class="tok-comment">// LƯU Ý: đoạn này cần JDK 25+ — KHÔNG chạy trên JDK 21 ở đây</span>
static final ScopedValue&lt;String&gt; REQUEST_ID = ScopedValue.newInstance();

void main() {
    ScopedValue.where(REQUEST_ID, "req-2026-01").run(() -&gt; {
        IO.println("Handling " + REQUEST_ID.get());
    });
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — học vẹt bài blog cũ về tính năng Preview đã bị rút hoặc chưa chính thức.</strong> Hai chi tiết khiến ứng viên mất điểm ngay lập tức năm 2026: (1) <strong>String Templates (JEP 430)</strong> từng là bản xem trước ở JDK 21 và 22, nhưng đã bị <strong>RÚT HẲN từ JDK 23 trở đi</strong> — tuyệt đối đừng nói với người phỏng vấn "Java 21 có String Templates giống template literal của JS". (2) <strong>Structured Concurrency (đồng thời có cấu trúc)</strong> vào preview từ JDK 21 (JEP 453) và <strong>tới JDK 27 VẪN LÀ PREVIEW</strong> (JEP 499 ở 24 → JEP 505 ở 25 → JEP 525 ở 26 → JEP 533 ở 27). Đừng bao giờ khẳng định Structured Concurrency đã chính thức ở Java 25 LTS — luôn tự kiểm trên trang JEP.</p></div>

<h3>3. Preview, Incubator, Experimental và Chính thức: bốn đường băng trưởng thành</h3>
<p>Liên tưởng đời thường: hình dung một chuỗi nhà hàng thử món mới. <strong>Thực đơn chính thức (Standard)</strong> cam kết giữ nguyên vị ở mọi chi nhánh. <strong>Món xem trước (Preview — JEP 12)</strong> đã hoàn thiện ~95%, chỉ phục vụ nếu khách gọi riêng thực đơn thử — mùa sau đầu bếp vẫn có thể chỉnh công thức hoặc bỏ hẳn (như String Templates!). <strong>Bếp ươm tạo (Incubator — JEP 11)</strong> nằm ở một gian bếp riêng (<code>jdk.incubator.*</code>) cho những API còn đổi nhiều và chắc chắn sẽ đổi tên gói khi tốt nghiệp. Còn <strong>Cờ JVM thử nghiệm (Experimental VM option)</strong> là công tắc ẩn sau quầy (<code>-XX:+UnlockExperimentalVMOptions</code>) dành cho tính năng tầng máy ảo HotSpot (như GC mới hoặc Compact Object Headers ở JDK 24) để kỹ sư vận hành đo thử trước khi lên chính thức.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Chính thức (Standard)</span><span class="lz-v">Không cần cờ bật. Bytecode mang <code>minor version: 0</code>. Bảo đảm tương thích lâu dài theo JLS/JVMS. Dùng bình thường trên production.</span></div>
<div class="lz-layer"><span class="lz-k">Xem trước (Preview — JEP 12)</span><span class="lz-v">Tính năng ngôn ngữ, VM hoặc API cốt lõi gần hoàn thiện, đang thu phản hồi thực tế. Bắt buộc bật <code>--enable-preview</code> ở <strong>cả hai pha</strong> biên dịch lẫn lúc chạy; với <code>--enable-preview</code>, <code>--release</code> phải bằng đúng bản <code>javac</code> đang dùng (vì thế nâng 21 → 25 phải biên dịch lại). Đóng dấu bytecode <code>minor version: 65535</code> (0xFFFF), khoá cứng tệp class vào đúng một bản JDK đó.</span></div>
<div class="lz-layer"><span class="lz-k">Ươm tạo (Incubator — JEP 11)</span><span class="lz-v">API/công cụ chưa chốt, nằm trong module riêng tên <code>jdk.incubator.*</code> (vd <code>jdk.incubator.vector</code>). Bật bằng <code>--add-modules</code>. Có cảnh báo, nhưng bytecode vẫn mang <code>minor version: 0</code>. Tên gói sẽ đổi khi chuẩn hoá.</span></div>
<div class="lz-layer"><span class="lz-k">Thử nghiệm VM (Experimental)</span><span class="lz-v">Cờ vận hành tầng HotSpot JVM (vd <code>-XX:+UseEpsilonGC</code> trên JDK 21, hay JEP 450 trên JDK 24). JVM từ chối khởi động nếu không đặt <code>-XX:+UnlockExperimentalVMOptions</code> đứng trước.</span></div>
</div>

<p>Hãy tự kiểm chứng sự khác nhau cơ học giữa ba đường băng này bằng ba thí nghiệm chạy thật trên JDK 21. Đầu tiên, tệp <code>03-preview-structured.java</code> dùng hai tính năng preview của JDK 21: biến vô danh <code>_</code> trong <code>catch</code> (JEP 443 — chính thức ở JDK 22 qua JEP 456) và <code>StructuredTaskScope</code> (JEP 453 — tới JDK 27 vẫn là preview!):</p>
<pre><code class="language-java"><span class="tok-comment">// 03-preview-structured.java — Dùng 2 tính năng preview của JDK 21: JEP 443 (_) và JEP 453 (StructuredTaskScope)</span>
import java.util.concurrent.StructuredTaskScope;

class PreviewStructured {
    static int parsePort(String raw) {
        try {
            return Integer.parseInt(raw);
        } catch (NumberFormatException _) { <span class="tok-comment">// JEP 443: Biến vô danh (Preview ở JDK 21, Chính thức ở JDK 22)</span>
            return 8080;
        }
    }

    public static void main(String[] args) throws Exception {
        System.out.println("fallback port = " + parsePort("not-a-number"));

        <span class="tok-comment">// JEP 453: Structured Concurrency (Preview ở JDK 21 — tới JDK 27 vẫn là Preview!)</span>
        try (var scope = new StructuredTaskScope.ShutdownOnFailure()) {
            var userTask = scope.fork(() -&gt; "user:cuong");
            var roleTask = scope.fork(() -&gt; "role:backend-intern");
            scope.join().throwIfFailed();
            System.out.println("structured result = " + userTask.get() + " | " + roleTask.get());
        }
    }
}</code></pre>
<p>Bước A — biên dịch mà không truyền <code>--enable-preview</code>: <code>javac</code> chặn ngay lập tức:</p>
<div class="out">chay/jvc-7-1-tung-phien-ban/03-preview-structured.java:7: error: unnamed variables are a preview feature and are disabled by default.
        } catch (NumberFormatException _) { // JEP 443: Unnamed variable (Preview in JDK 21, Final in JDK 22)
                                       ^
  (use --enable-preview to enable unnamed variables)
1 error</div>

<p>Bước B — biên dịch với <code>--release 21 --enable-preview -Xlint:preview</code>, rồi soi phần đầu tệp <code>.class</code> bằng <code>javap -v</code>:</p>
<div class="out">chay/jvc-7-1-tung-phien-ban/03-preview-structured.java:7: warning: [preview] unnamed variables are a preview feature and may be removed in a future release.
        } catch (NumberFormatException _) { // JEP 443: Unnamed variable (Preview in JDK 21, Final in JDK 22)
                                       ^
chay/jvc-7-1-tung-phien-ban/03-preview-structured.java:16: warning: [preview] StructuredTaskScope is a preview API and may be removed in a future release.
        try (var scope = new StructuredTaskScope.ShutdownOnFailure()) {
                             ^
chay/jvc-7-1-tung-phien-ban/03-preview-structured.java:16: warning: [preview] ShutdownOnFailure is a preview API and may be removed in a future release.
        try (var scope = new StructuredTaskScope.ShutdownOnFailure()) {
                                                ^
3 warnings</div>
<div class="out">Classfile /Users/admin/Documents/claude-scratch-ae6/agy-a-java-core-chuyen-sau/chay/jvc-7-1-tung-phien-ban/build/p1/PreviewStructured.class
…
class PreviewStructured
  minor version: 65535
  major version: 65
  flags: (0x0020) ACC_SUPER</div>

<p>Bước C — thử chạy tệp <code>65.65535</code> đó mà KHÔNG có <code>--enable-preview</code>, rồi chạy lại CÓ cờ:</p>
<div class="out">Error: LinkageError occurred while loading main class PreviewStructured
	java.lang.UnsupportedClassVersionError: Preview features are not enabled for PreviewStructured (class file version 65.65535). Try running with '--enable-preview'</div>
<div class="out">fallback port = 8080
structured result = user:cuong | role:backend-intern</div>
<p><strong>Bên trong JVM:</strong> Con số <code>minor version: 65535</code> (hai byte <code>0xFFFF</code> ngay sau <code>0xCAFEBABE</code> trong tệp class) chính là con dấu an toàn của JEP 12 (đã giới thiệu lần đầu ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-1-doc-ma-nguon-jdk">Bài 0.1</a>). Lưu ý cả hai đầu của ổ khoá này: ở pha biên dịch, với <code>--enable-preview</code>, <code>--release</code> phải bằng đúng bản <code>javac</code> đang dùng (vd <code>--release 21</code> trên JDK 21); ở pha chạy, thậm chí khi bạn nâng lên JDK 22 hay JDK 25 và vẫn truyền <code>--enable-preview</code>, JVM 25 vẫn <strong>từ chối</strong> nạp tệp <code>65.65535</code> — vì thế nâng từ 21 → 25 bắt buộc phải biên dịch lại.</p>

<p>Giờ đặt cạnh nó một <strong>Incubator module (JEP 11)</strong>. JDK 21 đi kèm Vector API trong <code>jdk.incubator.vector</code> để tận dụng lệnh tính toán song song phần cứng SIMD (Single Instruction, Multiple Data — một lệnh xử lý nhiều phần tử cùng lúc):</p>
<pre><code class="language-java"><span class="tok-comment">// 04-incubator-vector.java — Module ươm tạo jdk.incubator.vector (cộng hai mảng bằng SIMD)</span>
import jdk.incubator.vector.IntVector;
import jdk.incubator.vector.VectorSpecies;
import java.util.Arrays;

class IncubatorVector {
    static final VectorSpecies&lt;Integer&gt; SPECIES = IntVector.SPECIES_PREFERRED;

    public static void main(String[] args) {
        int[] a = {10, 20, 30, 40, 50, 60, 70, 80};
        int[] b = {1, 2, 3, 4, 5, 6, 7, 8};
        int[] c = new int[a.length];

        int i = 0;
        int upperBound = SPECIES.loopBound(a.length);
        for (; i &lt; upperBound; i += SPECIES.length()) {
            IntVector va = IntVector.fromArray(SPECIES, a, i);
            IntVector vb = IntVector.fromArray(SPECIES, b, i);
            va.add(vb).intoArray(c, i);
        }
        for (; i &lt; a.length; i++) {
            c[i] = a[i] + b[i];
        }

        System.out.println("Vector species = " + SPECIES + " (lanes=" + SPECIES.length() + ")");
        System.out.println("a + b = " + Arrays.toString(c));
    }
}</code></pre>
<p>Biên dịch thiếu <code>--add-modules</code> (lỗi vì module ươm tạo không nằm trong đồ thị module mặc định), sau đó biên dịch kèm <code>--add-modules jdk.incubator.vector</code>, soi <code>javap -v</code> rồi chạy:</p>
<div class="out">chay/jvc-7-1-tung-phien-ban/04-incubator-vector.java:1: error: package jdk.incubator.vector is not visible
import jdk.incubator.vector.IntVector;
                    ^
  (package jdk.incubator.vector is declared in module jdk.incubator.vector, which is not in the module graph)
chay/jvc-7-1-tung-phien-ban/04-incubator-vector.java:2: error: package jdk.incubator.vector is not visible
import jdk.incubator.vector.VectorSpecies;
                    ^
  (package jdk.incubator.vector is declared in module jdk.incubator.vector, which is not in the module graph)
2 errors</div>
<div class="out">warning: using incubating module(s): jdk.incubator.vector
1 warning</div>
<div class="out">class IncubatorVector
  minor version: 0
  major version: 65
  flags: (0x0020) ACC_SUPER</div>
<div class="out">WARNING: Using incubator modules: jdk.incubator.vector
Vector species = Species[int, 4, S_128_BIT] (lanes=4)
a + b = [11, 22, 33, 44, 55, 66, 77, 88]</div>
<p>Nhìn điểm khác biệt rõ mồn một: <code>IncubatorVector.class</code> có <strong><code>minor version: 0</code></strong> (bytecode JDK 21 bình thường, KHÔNG phải <code>65535</code>) và không cần <code>--enable-preview</code>. Hàng rào bảo vệ của Incubator nằm ở đồ thị module JPMS (<code>--add-modules jdk.incubator.vector</code>) và tên gói cố tình mang chữ <code>jdk.incubator.*</code> để không thư viện nào âm thầm phụ thuộc nhầm.</p>

<p>Cuối cùng là đường băng <strong>Experimental VM option</strong> — thử bật Epsilon GC (JEP 318, bộ cấp phát không dọn rác dùng cho đo hiệu năng hoặc tiến trình sống cực ngắn) khi thiếu và có <code>-XX:+UnlockExperimentalVMOptions</code>, đồng thời soi các cờ <code>{product}</code> bằng <code>-XX:+PrintFlagsFinal</code>:</p>
<pre><code class="language-bash">java -XX:+UseEpsilonGC -version
java -XX:+UnlockExperimentalVMOptions -XX:+UseEpsilonGC -version
java -XX:+PrintFlagsFinal -version 2&gt;&amp;1 | grep -E "bool (UseG1GC|UseZGC|ZGenerational|EnableDynamicAgentLoading) "</code></pre>
<div class="out">Error: VM option 'UseEpsilonGC' is experimental and must be enabled via -XX:+UnlockExperimentalVMOptions.
Error: The unlock option must precede 'UseEpsilonGC'.
Error: Could not create the Java Virtual Machine.
Error: A fatal exception has occurred. Program will exit.</div>
<div class="out">openjdk version "21.0.9" 2025-10-21
OpenJDK Runtime Environment Homebrew (build 21.0.9)
OpenJDK 64-Bit Server VM Homebrew (build 21.0.9, mixed mode, sharing)</div>
<div class="out">     bool EnableDynamicAgentLoading                = true                                      {product} {default}
     bool UseG1GC                                  = true                                      {product} {ergonomic}
     bool UseZGC                                   = false                                     {product} {default}
     bool ZGenerational                            = false                                     {product} {default}</div>
<p>Đọc bốn dòng <code>{product}</code> trên JDK 21.0.9: <code>UseG1GC = true</code> (được JVM tự chọn theo phần cứng trên máy 10 lõi này; tới JDK 27 JEP 523 thì G1 thành mặc định ở <em>mọi</em> môi trường), <code>ZGenerational = false</code> (ở JDK 21 JEP 439 phải bật chủ động, rồi tới JDK 24 JEP 490 gỡ hẳn ZGC không thế hệ), và <code>EnableDynamicAgentLoading = true</code> (ở JDK 21 JEP 451 vẫn cho phép mặc định nhưng cảnh báo để chuẩn bị tắt ở bản sau).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — bật <code>--enable-preview</code> cho dịch vụ production hoặc thư viện dùng chung.</strong> Điều gì xảy ra nếu nhóm bạn bật <code>--enable-preview</code> trong Maven chỉ để dùng <code>StructuredTaskScope</code> trên JDK 21? Hai hậu quả đến ngay: (1) với <code>--enable-preview</code>, <code>--release</code> phải bằng đúng bản <code>javac</code> đang dùng và mọi tệp <code>.class</code> đều bị đóng dấu <code>65.65535</code>, nên khi nâng máy chủ từ 21 → 25 LTS bạn không thể chạy lại JAR cũ mà phải biên dịch lại và sửa mọi API preview đã đổi; (2) nếu bạn đóng gói JAR thư viện nội bộ có chứa lớp <code>65.65535</code>, mọi microservice dùng thư viện đó đều bị ép bật <code>--enable-preview</code> hoặc nổ <code>UnsupportedClassVersionError</code>. Chỉ dùng Preview để thử nghiệm — không bao giờ đưa lên production.</p></div>

<h3>4. Nhà phân phối JDK, giấy phép và cái giá bảo mật của bản hết hỗ trợ</h3>
<p>Liên tưởng đời thường: <strong>OpenJDK</strong> giống như nhân hệ điều hành Linux mã nguồn mở — một kho mã nguồn gốc chung (<code>github.com/openjdk/jdk</code>) phát hành theo giấy phép GPLv2 kèm Classpath Exception (cho phép mã ứng dụng của bạn liên kết và chạy mà không phải mở mã nguồn). Giống như công ty hiếm khi tự biên dịch nhân Linux mà cài Ubuntu, Fedora hay Debian, đội làm Java tải bộ cài và ảnh Docker đóng gói sẵn từ một <strong>nhà phân phối JDK (JDK distribution)</strong>. Để được phép gọi bản dựng của mình là "tương thích chuẩn Java SE", nhà phân phối phải chạy qua bộ kiểm thử <strong>TCK (Technology Compatibility Kit — bộ kiểm thử tương thích công nghệ)</strong> gồm hàng chục nghìn phép kiểm chứng minh bản dựng chạy giống hệt đặc tả Java SE.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Nguồn gốc</span><span class="lz-t">OpenJDK (<code>openjdk/jdk</code>)</span><span class="lz-d">Bản cài đặt tham chiếu mã nguồn mở (GPLv2 + Classpath Exception). Kỹ sư Oracle, Red Hat, Amazon, SAP, Microsoft, Azul và cộng đồng cùng đóng góp.</span></div>
<div class="lz-step"><span class="lz-k">2 · Đóng gói &amp; Vá</span><span class="lz-t">Dây chuyền build của hãng</span><span class="lz-d">Các hãng biên dịch ra gói cho Linux/macOS/Windows (x64 &amp; arm64) và đưa các bản vá bảo mật định kỳ về các nhánh LTS (<code>jdk17u</code>, <code>jdk21u</code>, <code>jdk25u</code>).</span></div>
<div class="lz-step"><span class="lz-k">3 · Kiểm chuẩn</span><span class="lz-t">Chứng nhận TCK / JCK</span><span class="lz-d">Vượt qua bộ kiểm thử Java SE Technology Compatibility Kit để bảo đảm bytecode build trên JDK hãng này chạy y hệt trên JDK hãng khác.</span></div>
<div class="lz-step"><span class="lz-k">4 · Triển khai</span><span class="lz-t">Dockerfile / Máy chủ</span><span class="lz-d">Nhóm chọn ảnh nền của hãng (vd <code>eclipse-temurin:21-jre</code> hoặc <code>amazoncorretto:21</code>) và kiểm tra xuất xứ bằng tệp <code>&#36;JAVA_HOME/release</code>.</span></div>
</div>

<p>Vì sao nhiều người vẫn rỉ tai nhau "Java giờ phải trả tiền bản quyền rồi!"? Vì họ nhầm <strong>Oracle JDK</strong> (bản thương mại của Oracle) với <strong>OpenJDK</strong> (nền tảng mã nguồn mở). So sánh các nhà phân phối phổ biến bạn sẽ gặp khi đi làm:</p>
<table>
<thead><tr><th>Nhà phân phối</th><th>Đơn vị duy trì</th><th>Giấy phép &amp; Chi phí</th><th>Thường gặp ở đâu ngoài thực tế</th></tr></thead>
<tbody>
<tr><td><strong>Eclipse Temurin</strong></td><td>Eclipse Adoptium</td><td>Mã nguồn mở (GPLv2 + Classpath Exception), miễn phí chạy production, đạt TCK.</td><td>Lựa chọn cộng đồng mặc định; ảnh chính thức <code>eclipse-temurin</code> trên Docker Hub; Spring Boot &amp; GitHub Actions.</td></tr>
<tr><td><strong>Amazon Corretto</strong></td><td>Amazon (AWS)</td><td>Mã nguồn mở (GPLv2 + Classpath Exception), miễn phí, AWS duy trì cập nhật LTS không thu phí, đạt TCK.</td><td>Hệ thống chạy trên AWS (ECS, EKS, Lambda) và công ty muốn bản build có AWS chống lưng.</td></tr>
<tr><td><strong>Microsoft Build of OpenJDK</strong></td><td>Microsoft</td><td>Mã nguồn mở (GPLv2 + Classpath Exception), miễn phí, đạt TCK.</td><td>Dịch vụ chạy trên Azure, GitHub runners và doanh nghiệp dùng hệ sinh thái Microsoft.</td></tr>
<tr><td><strong>Azul Zulu</strong></td><td>Azul Systems</td><td>Bản Community mã nguồn mở miễn phí (GPLv2 + CE) kèm gói hỗ trợ thương mại trả phí (và dòng Azul Platform Prime có JIT riêng).</td><td>Doanh nghiệp cần hợp đồng SLA (cam kết thời gian xử lý sự cố) hoặc bản dựng chuyên biệt.</td></tr>
<tr><td><strong>Oracle OpenJDK</strong></td><td>Oracle (<code>jdk.java.net</code>)</td><td>Mã nguồn mở (GPLv2 + Classpath Exception), miễn phí — nhưng Oracle chỉ cập nhật mỗi bản 6 tháng (không có bản vá LTS miễn phí từ Oracle trên dòng này).</td><td>Dùng thử các bản phát hành mới nhất hoặc bản Early Access (trải nghiệm sớm).</td></tr>
<tr><td><strong>Oracle JDK</strong></td><td>Oracle (<code>oracle.com</code>)</td><td>Bản phân phối thương mại: miễn phí cho các bản mới trong khoảng thời gian theo điều khoản NFTC (Oracle No-Fee Terms and Conditions), sau đó cần gói đăng ký trả phí OTN/Java SE nếu muốn nhận tiếp bản vá LTS (luôn kiểm điều khoản hiện hành của Oracle).</td><td>Tập đoàn lớn chủ động mua hợp đồng hỗ trợ Java SE thương mại của Oracle.</td></tr>
</tbody>
</table>
<p>Hai lưu ý thực tế: (1) Trên macOS cài qua Homebrew như máy soạn ở Demo 1, <code>IMPLEMENTOR="Homebrew"</code> được dựng từ mã OpenJDK phục vụ học tập và phát triển cục bộ — còn khi đưa lên container Linux production, nhóm sẽ chọn bản phân phối máy chủ đạt TCK như Eclipse Temurin hoặc Amazon Corretto. (2) Nhắc lại nguyên tắc: <strong>mỗi nhà phân phối tự quyết thời hạn hỗ trợ LTS</strong>, nên khi lập kế hoạch hệ thống nhiều năm luôn tra bảng vòng đời chính thức của hãng bạn chọn.</p>

<p><strong>🕵️ Góc kẻ xấu &amp; sự cố thật — cái giá của việc giữ mãi runtime hoặc thư viện đã hết vá:</strong> Kẻ tấn công liên tục quét Internet tìm máy chủ chạy JDK và hệ sinh thái Java lỗi thời. Hai sự kiện có nguồn chính thống cho thấy vòng đời phiên bản gắn trực tiếp với bảo mật ra sao:</p>
<ul>
<li><strong>Chuỗi gadget deserialization Java (Frohoff &amp; Lawrence, 2015) → sinh ra các JEP bảo vệ trong JDK:</strong> Các nhà nghiên cứu chứng minh rằng gửi dữ liệu tuần tự hoá (serialized object) độc hại vào ứng dụng Java có Apache Commons Collections trên classpath có thể thực thi mã từ xa ngay trong <code>ObjectInputStream.readObject()</code>. Nhóm phát triển JDK đã xây hàng rào bảo vệ ngay trong nền tảng: <strong>JEP 290 (JDK 9)</strong> thêm bộ lọc dữ liệu deserialization đi vào (đã được backport về Java <code>8u121+</code>), còn <strong>JEP 415 (JDK 17)</strong> mở rộng thành bộ lọc theo ngữ cảnh toàn JVM (xem sâu ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">Bài 5.2</a>). JEP 290 backport về <code>8u121+</code> nhưng bản Java 8 cũ hơn hay chưa cập nhật vẫn không có; còn <strong>JEP 415 chỉ có từ JDK 17</strong> — ở lại bản cũ đồng nghĩa mất luôn các lớp giáp chỉ có ở bản mới như JEP 415, TLS 1.3 (JEP 332, JDK 11) hay trao đổi khoá lai hậu lượng tử cho TLS 1.3 (JEP 527, JDK 27).</li>
<li><strong>Equifax 2017 (<a href="https://nvd.nist.gov/vuln/detail/CVE-2017-5638" target="_blank" rel="noopener">CVE-2017-5638</a>) — bài học vá thư viện:</strong> Equifax bị xâm nhập nghiêm trọng qua lỗ hổng thực thi mã từ xa trên Apache Struts (lỗ hổng ở framework/thư viện Java, không phải vòng đời JDK) khi cuộc tấn công diễn ra vài tuần đến khoảng hai tháng sau khi bản vá công bố (tháng 3/2017 → tháng 5/2017). Bài học trực tiếp của vụ này là phải cập nhật bản vá cho thư viện phụ thuộc kịp thời. Tách riêng sang phần runtime JDK, kỷ luật vận hành cũng tương tự: chọn đúng bản LTS (ví dụ 21) mới chỉ là một nửa — bạn vẫn phải thường xuyên build lại ảnh Docker để nhận các đợt vá bảo mật <code>update</code> định kỳ (<code>21.0.x</code>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhầm "giấy phép Oracle JDK" thành "Java thu phí", hoặc ghim cứng một bản vá cũ vĩnh viễn trong Dockerfile.</strong> Hai sai lầm ngược nhau hay gặp ở công ty: (1) cài nhầm <strong>Oracle JDK</strong> lên máy chủ công ty thay vì <strong>Eclipse Temurin</strong> hay <strong>Amazon Corretto</strong> dẫn tới rắc rối kiểm toán bản quyền; (2) viết <code>FROM eclipse-temurin:21.0.1-jre</code> trong <code>Dockerfile</code> rồi bỏ quên suốt 2 năm, bỏ lỡ toàn bộ bản vá bảo mật quý của OpenJDK. Cách làm đúng: dùng ảnh LTS miễn phí đạt TCK và chạy pipeline build lại định kỳ hằng tháng để cập nhật bản vá <code>21.0.x</code> mới nhất đã qua CI.</p></div>

<h3>5. Đọc một trang JEP như kỹ sư có kinh nghiệm</h3>
<p>Ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-1-doc-ma-nguon-jdk">Bài 0.1</a>, bạn đã biết thứ bậc tin cậy: <strong>JLS / JVMS và Javadoc</strong> là hợp đồng sống có tính ràng buộc, còn <strong>JEP (JDK Enhancement Proposal — đề xuất nâng cấp JDK)</strong> là hồ sơ thiết kế bị đóng băng tại thời điểm giao hàng. Chính vì ghi lại toàn bộ lập luận thiết kế, trang JEP là mỏ vàng giúp bạn trả lời câu hỏi <strong>"Vì sao Java thiết kế tính năng X theo cách này?"</strong> ở phỏng vấn mức 3–4 năm.</p>
<p>Khi mở <code>https://openjdk.org/jeps/&lt;N&gt;</code>, đừng đọc lướt từ đầu tới cuối — hãy đọc theo đúng 5 bước trong 5 phút:</p>
<ol>
<li><strong>Hộp siêu dữ liệu (góc trên bên phải):</strong> Xem <strong>Status</strong> (<code>Closed / Delivered</code> đã giao khác <code>Withdrawn</code> đã rút hay <code>Candidate</code> ứng viên), <strong>Release</strong> (giao ở đúng bản JDK nào), và mục <strong>Relates to / Replaces</strong>. Hãy bấm theo chuỗi <code>Relates to</code> đi tiếp về sau! Ví dụ: bắt đầu từ JEP 450 (Compact Object Headers thử nghiệm ở JDK 24) sẽ dẫn tới <a href="https://openjdk.org/jeps/519" target="_blank" rel="noopener">JEP 519</a> (tính năng sản phẩm ở JDK 25) và JEP 534 (bật mặc định ở JDK 27). Bắt đầu từ JEP 453 (Structured Concurrency preview ở 21) đi qua JEP 499 (24) → 505 (25) → 525 (26) → 533 (27), lập tức chứng minh nó vẫn đang là preview.</li>
<li><strong>Summary &amp; Goals vs. Non-Goals (Mục tiêu vs. Không phải mục tiêu):</strong> Mục <strong>Non-Goals</strong> là phần quý nhất cho phỏng vấn. Nó nêu thẳng tính năng đó <em>cố ý từ chối làm gì</em> (vd JEP 444 Virtual Threads khẳng định KHÔNG nhằm tăng tốc tác vụ nặng CPU; JEP 506 Scoped Values khẳng định KHÔNG hỗ trợ ghi đè tuỳ tiện như <code>ThreadLocal.set()</code>).</li>
<li><strong>Motivation (Động lực):</strong> Mô tả nỗi đau thật trong mã cũ khiến đội OpenJDK bỏ nhiều năm để giải quyết.</li>
<li><strong>Description (Mô tả chi tiết):</strong> Cú pháp chuẩn, chữ ký API, cờ JVM và các trường hợp biên.</li>
<li><strong>Alternatives &amp; Risks and Assumptions (Phương án thay thế &amp; Rủi ro):</strong> Giải thích những cách thiết kế bị loại bỏ và vì sao, đồng thời cảnh báo đoạn mã hay thư viện cũ nào có nguy cơ vỡ (rất hữu ích khi lập kế hoạch nâng cấp ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">Bài 7.3</a>).</li>
</ol>

<h3>6. So sánh với Node.js</h3>
<p>Vì bạn đã quen vận hành Node.js (Next.js + Express) trên VPS (xem <a href="/courses/nodejs">/courses/nodejs</a>), đặt hai mô hình phát hành cạnh nhau sẽ giúp bạn nhớ ngay bản chất của Java:</p>
<table>
<thead><tr><th>Khía cạnh</th><th>Node.js</th><th>Java (OpenJDK)</th></tr></thead>
<tbody>
<tr><td><strong>Nhịp phát hành</strong></td><td>Node có các bản LTS theo lịch do OpenJS công bố (tra trực tiếp tại <code>nodejs.org/en/about/previous-releases</code> vì lịch phát hành Node có thể thay đổi theo thời gian).</td><td>Mỗi 6 tháng (tháng 3 &amp; tháng 9): bản nào cũng đủ chuẩn sản phẩm; từ JDK 17 cứ 2 năm (4 bản) có 1 bản LTS (8, 11, 17, 21, 25).</td></tr>
<tr><td><strong>Ai quyết định LTS?</strong></td><td><strong>OpenJS Foundation</strong> công bố một lịch LTS thống nhất và phát hành gói chính thức tại <code>nodejs.org</code>.</td><td><strong>Từng nhà phân phối JDK</strong> (Oracle, Eclipse Temurin, Amazon Corretto, Azul, Microsoft…) tự quyết thời hạn hỗ trợ LTS và giấy phép.</td></tr>
<tr><td><strong>Tính năng sớm</strong></td><td>Cờ lúc chạy như <code>--experimental-*</code>; không khoá phiên bản bytecode.</td><td>Tách chặt: <code>--enable-preview</code> (đóng dấu bytecode <code>65535</code>, khoá vào đúng 1 bản JDK), <code>--add-modules jdk.incubator.*</code>, và <code>-XX:+UnlockExperimentalVMOptions</code>.</td></tr>
<tr><td><strong>Quản lý bản &amp; Docker</strong></td><td><code>nvm</code> / <code>fnm</code>; ảnh Docker <code>node:22-alpine</code>.</td><td><code>SDKMAN!</code> / Homebrew; ảnh Docker <code>eclipse-temurin:21-jre</code> hoặc <code>amazoncorretto:21</code>.</td></tr>
</tbody>
</table>
<p>Thay đổi tư duy lớn nhất khi từ Node.js sang Java: với Node bạn chỉ hỏi "dùng Node 22 hay 24?"; với Java bạn luôn trả lời <em>hai</em> câu: <strong>chọn bản LTS nào</strong> (17, 21 hay 25) và <strong>chọn nhà phân phối nào</strong> (Temurin, Corretto, Zulu, Oracle)?</p>

<h3>7. Ở công ty làm thế nào</h3>
<div class="note-ct"><p><strong>Thực tế ở công ty outsourcing, công ty sản phẩm &amp; dự án CTCache của bạn:</strong></p>
<ul>
<li><strong>Quy ước chọn LTS:</strong> Hầu hết dự án Spring Boot doanh nghiệp và hợp đồng outsourcing đều chốt chuẩn trên một bản LTS — phổ biến là JDK 17 hoặc JDK 21 LTS, còn dự án mới bắt đầu đánh giá JDK 25 LTS. Các bản không-LTS (22, 24, 26) thường được chạy trên một luồng CI thử nghiệm (staging) để phát hiện sớm cảnh báo sắp bỏ (như JEP 498 cảnh báo <code>Unsafe</code> hay JEP 500 cảnh báo sửa <code>final</code>) trước khi bản LTS tiếp theo ra mắt.</li>
<li><strong>Hàng rào CI &amp; Dockerfile:</strong> Tệp <code>pom.xml</code> / <code>build.gradle</code> sản phẩm cấm <code>--enable-preview</code> và khoá phiên bản JDK bằng <code>maven-enforcer-plugin</code> hoặc Gradle Toolchains. Ảnh Docker dùng bản JRE gọn của nhà phân phối miễn phí đạt TCK (<code>eclipse-temurin:21-jre</code> hoặc <code>amazoncorretto:21-alpine</code>) kết hợp quét lỗ hổng tự động để luôn cập nhật số <code>update</code> (<code>21.0.x</code>).</li>
<li><strong>Nối sang dự án CTCache:</strong> Ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-4-lab">Lab 7.4 (Mốc dự án 7)</a> và dự án cuối khoá <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-1-ctcache-de-bai">CTCache</a>, bạn sẽ biên dịch chuẩn trên JDK 21 LTS bằng <code>--release 21</code>, đóng gói bộ runtime tối giản bằng <code>jlink</code> (Bài 7.2) và kiểm chứng không phụ thuộc preview hay API nội bộ.</li>
</ul></div>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Fresher / Thực tập] "Java 8, 11, 17, 21, 25 là LTS. Vậy có phải bản LTS có máy ảo JVM ổn định hơn Java 22 hay 24 không?"</strong>
  <ul>
  <li><strong>Câu trả lời mẫu:</strong> Không. Theo nhịp 6 tháng (JEP 322), mọi bản phát hành đều đi qua cùng tiêu chuẩn chất lượng và bộ kiểm chuẩn TCK của OpenJDK. LTS chỉ là <em>cam kết bảo trì và vá lỗ hổng bảo mật dài hạn</em> từ các nhà phân phối JDK (thay vì dừng vá sau 6 tháng), không phải một nhánh kỹ thuật "ổn định hơn".</li>
  <li><strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Thế vì sao công ty vẫn không chạy Java 24 hay 26 trên production?"</em> — Vì bản không-LTS ngừng nhận bản vá bảo mật công khai sau 6 tháng; nâng cấp runtime production 2 lần mỗi năm cho hàng chục dịch vụ và thư viện bên thứ ba tốn rất nhiều chi phí kiểm thử và rủi ro, trong khi bản LTS cho đội vận hành một đích vá ổn định nhiều năm.</li>
  <li><strong>Lỗi trả lời hay gặp:</strong> Gọi bản không-LTS là bản "beta / chưa ổn định", hoặc nói cứng "LTS được hỗ trợ 8 năm" mà không biết mỗi nhà phân phối tự đặt mốc thời gian riêng.</li>
  </ul>
</li>
<li><strong>[Fresher / 1 năm] "Đồng đội bảo 'Oracle thu phí Java rồi nên công ty không được dùng Java miễn phí trên production'. Bạn giải thích thế nào?"</strong>
  <ul>
  <li><strong>Câu trả lời mẫu:</strong> Bản thân OpenJDK là mã nguồn mở theo GPLv2 kèm Classpath Exception và hoàn toàn miễn phí cho production. Thứ cần hợp đồng trả phí sau thời hạn miễn phí NFTC là <strong>Oracle JDK</strong> (bản phân phối thương mại của Oracle). Đa số doanh nghiệp dùng các bản phân phối OpenJDK miễn phí đã qua chứng nhận TCK như <strong>Eclipse Temurin</strong>, <strong>Amazon Corretto</strong>, <strong>Microsoft Build of OpenJDK</strong> hoặc <strong>Azul Zulu Community</strong>.</li>
  <li><strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Làm sao kiểm tra chắc chắn container production đang chạy đúng bản phân phối miễn phí chứ không dính nhầm Oracle JDK?"</em> — Chạy <code>java -version</code>, đọc thuộc tính <code>java.vendor</code> / <code>java.vm.vendor</code> hoặc kiểm tra dòng <code>IMPLEMENTOR</code> trong tệp <code>&#36;JAVA_HOME/release</code>.</li>
  <li><strong>Lỗi trả lời hay gặp:</strong> Đánh đồng Oracle JDK với Oracle OpenJDK (<code>jdk.java.net</code>), hoặc tưởng bản OpenJDK của Amazon Corretto có tính năng ngôn ngữ khác Eclipse Temurin.</li>
  </ul>
</li>
<li><strong>[1–2 năm] "Phân biệt tính năng Preview, Incubator module và Experimental VM option. Vì sao không được bật <code>--enable-preview</code> trên production?"</strong>
  <ul>
  <li><strong>Câu trả lời mẫu:</strong> <strong>Preview (JEP 12)</strong> là tính năng ngôn ngữ/VM/API gần hoàn thiện, phải bật <code>--enable-preview</code> cả khi biên dịch lẫn khi chạy và đóng dấu <code>minor version: 65535</code> vào bytecode. <strong>Incubator (JEP 11)</strong> đặt API chưa chốt trong module <code>jdk.incubator.*</code>, bật qua <code>--add-modules</code> (bytecode giữ nguyên <code>minor version: 0</code>, tên gói sẽ đổi khi chuẩn hoá). <strong>Experimental VM option</strong> khoá cờ runtime của HotSpot sau <code>-XX:+UnlockExperimentalVMOptions</code>. Không dùng <code>--enable-preview</code> trên production vì tệp <code>65.65535</code> bị khoá chặt vào đúng một bản JDK và tính năng preview có thể đổi hoặc bị rút hẳn (như String Templates JEP 430).</li>
  <li><strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Nếu mang JAR biên dịch bằng JDK 21 <code>--enable-preview</code> sang chạy trên JDK 25 có bật <code>--enable-preview</code> thì chạy được không?"</em> — Không, JVM 25 vẫn ném <code>UnsupportedClassVersionError</code> vì dấu <code>minor version: 65535</code> đòi hỏi khớp chính xác phiên bản major của JVM đang chạy.</li>
  <li><strong>Lỗi trả lời hay gặp:</strong> Tưởng <code>--enable-preview</code> chỉ cần lúc biên dịch <code>javac</code>, hoặc nhầm rằng Incubator cũng gắn <code>minor version: 65535</code>.</li>
  </ul>
</li>
<li><strong>[2–3 năm] "Ngoài <code>record</code>, <code>sealed</code> và Virtual Thread, những cải tiến runtime hay API nào từ Java 9 tới 21 tác động trực tiếp đến bộ nhớ, chẩn đoán lỗi và bảo mật của backend?"</strong>
  <ul>
  <li><strong>Câu trả lời mẫu:</strong> Về bộ nhớ: <strong>Compact Strings (JEP 254, JDK 9)</strong> giảm một nửa dung lượng mảng byte của chuỗi Latin-1, và <strong>Generational ZGC (JEP 439, JDK 21)</strong> giảm allocation stall (nghẽn cấp phát), giảm overhead heap/CPU và tăng thông lượng nhờ thu riêng vùng đối tượng trẻ (pause của ZGC vốn đã ở mức sub-ms). Về chẩn đoán: <strong>JFR mở mã nguồn (JEP 328, JDK 11)</strong> + JFR Streaming (JEP 349, JDK 14) cho phép profile liên tục trên production với chi phí thấp, còn <strong>Helpful NPE (JEP 358, JDK 14; mặc định bật từ JDK 15)</strong> chỉ đích danh biểu thức null. Về bảo mật &amp; tính đúng: <strong>Deserialization Filters (JEP 290/415)</strong>, <strong>TLS 1.3 (JEP 332)</strong>, <strong>đóng gói mạnh (JEP 403)</strong> và <strong>UTF-8 mặc định (JEP 400, JDK 18)</strong>.</li>
  <li><strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Vì sao JEP 400 (UTF-8 mặc định từ JDK 18) đặc biệt quan trọng với lập trình viên Việt Nam?"</em> — Trước JDK 18, <code>FileReader</code> hay <code>new String(bytes)</code> lấy bảng mã mặc định của hệ điều hành — bảng mã ANSI của Windows (vd <code>Cp1252</code> trên máy tiếng Anh hoặc <code>Cp1258</code> trên máy tiếng Việt) thay vì UTF-8 như Linux VPS — nên lỗi dấu tiếng Việt xảy ra âm thầm khi chuyển mã giữa hai môi trường. Lưu ý thêm: JEP 400 chỉ đổi mặc định của <code>file.encoding</code> (ảnh hưởng <code>FileReader</code>, <code>new String(bytes)</code>); còn luồng console <code>System.out</code> vẫn theo <code>stdout.encoding</code> / <code>native.encoding</code>.</li>
  <li><strong>Lỗi trả lời hay gặp:</strong> Chỉ kể cú pháp bề mặt (<code>var</code>, text block, switch mũi tên) mà quên sạch các JEP về JVM, GC, JFR và bảo mật.</li>
  </ul>
</li>
<li><strong>[3–4 năm] "Nhìn từ JDK 21 LTS sang JDK 25 LTS (và 26–27), những JEP nào đáng chú ý nhất cho hệ thống backend chịu tải lớn — và nếu đồng đội đề xuất nâng lên JDK 25 để dùng Structured Concurrency chính thức, bạn trả lời sao?"</strong>
  <ul>
  <li><strong>Câu trả lời mẫu:</strong> Các mốc lớn nhất sau 21 cho backend là: <strong>JEP 491 (JDK 24)</strong> gỡ bỏ pinning của <code>synchronized</code> trên virtual thread; <strong>JEP 506 (JDK 25)</strong> chuẩn hoá <code>ScopedValue</code> thay thế <code>ThreadLocal</code> an toàn; <strong>JEP 485 (JDK 24)</strong> Stream Gatherers; <strong>JEP 483/514/515 (JDK 24–25)</strong> AOT caching rút ngắn thời gian khởi động container; và <strong>JEP 519 (JDK 25) → JEP 534 (bật mặc định ở JDK 27)</strong> Compact Object Headers giảm hao phí đầu đối tượng trên heap. Với đề xuất của đồng đội: góp ý thẳng kèm bằng chứng JEP — <strong>Structured Concurrency tới JDK 25 (JEP 505) và cả JDK 27 (JEP 533) VẪN LÀ PREVIEW</strong>, nên nâng lên JDK 25 không giúp dùng nó trên production nếu không bật <code>--enable-preview</code>.</li>
  <li><strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Làm sao để không bao giờ nhớ nhầm trạng thái của các JEP nhiều vòng preview?"</em> — Tra thẳng trang phát hành <code>openjdk.org/projects/jdk/&lt;N&gt;/</code>, lần theo mục <code>Relates to</code> trên trang JEP và kiểm chứng lại chữ ký API trong Javadoc của đúng bản LTS mục tiêu.</li>
  <li><strong>Lỗi trả lời hay gặp:</strong> Ngộ nhận rằng Virtual Threads, Scoped Values và Structured Concurrency cùng ra chính thức ở Java 21 (thực tế: Virtual Threads = JDK 21, Scoped Values = JDK 25, Structured Concurrency = vẫn Preview tới JDK 27).</li>
  </ul>
</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>01-phien-ban-va-nha-phan-phoi.java</code> trên máy của bạn và đọc các trường <code>IMPLEMENTOR</code>, <code>JAVA_VERSION</code>, <code>java.class.version</code>. So sánh <code>IMPLEMENTOR</code> trên máy bạn với máy soạn (<code>Homebrew</code>) để xác định chính xác mình đang dùng nhà phân phối nào.</li>
<li>Biên dịch <code>03-preview-structured.java</code> bằng <code>javac --release 21 --enable-preview -d build/p1 03-preview-structured.java</code>, chạy <code>javap -v build/p1/PreviewStructured.class</code> xác nhận <code>minor version: 65535</code>, rồi chạy thiếu <code>--enable-preview</code> để tự mắt thấy <code>UnsupportedClassVersionError</code>.</li>
<li>Biên dịch và chạy <code>04-incubator-vector.java</code> với <code>--add-modules jdk.incubator.vector</code>. Kiểm chứng bằng <code>javap -v</code> rằng <code>minor version</code> của lớp này là <code>0</code> (không phải <code>65535</code>) và ghi lại số làn SIMD (<code>lanes</code>) trên CPU của bạn.</li>
<li>Chọn một JEP ở hàng JDK 25 LTS trong Mục 2 (ví dụ <strong>JEP 506 Scoped Values</strong> hoặc <strong>JEP 519 Compact Object Headers</strong>), mở <code>https://openjdk.org/jeps/&lt;N&gt;</code> và tóm tắt trong 4 gạch đầu dòng: (a) Status &amp; Release, (b) một Goal, (c) một Non-Goal, và (d) JEP preview/experimental nào đứng trước nó.</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn có output terminal thật chứng minh <code>minor version: 65535</code> ở <code>PreviewStructured.class</code>, <code>minor version: 0</code> ở <code>IncubatorVector.class</code>, và bản tóm tắt 4 ý trích đúng một Non-Goal trực tiếp từ <code>openjdk.org</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Time-Based Release (Phát hành theo nhịp thời gian — JEP 322)</span><span class="v">Mô hình phát hành đúng mỗi 6 tháng (tháng 3 &amp; tháng 9) của OpenJDK với định dạng <code>&#36;FEATURE.&#36;INTERIM.&#36;UPDATE.&#36;PATCH</code>.</span></div>
<div class="kv"><span class="k">LTS (Long-Term Support — Hỗ trợ dài hạn)</span><span class="v">Cam kết của nhà phân phối tiếp tục vá bảo mật và sửa lỗi nhiều năm cho các mốc 8, 11, 17, 21, 25 — không phải nhánh JVM khác biệt về kỹ thuật.</span></div>
<div class="kv"><span class="k">JEP (JDK Enhancement Proposal — Đề xuất nâng cấp JDK)</span><span class="v">Tài liệu thiết kế chính thức mô tả lý do, mục tiêu, phi mục tiêu và rủi ro của một tính năng Java — bị đóng băng khi hoàn tất.</span></div>
<div class="kv"><span class="k">Preview Feature (Tính năng xem trước — JEP 12)</span><span class="v">Tính năng ngôn ngữ/VM/API gần hoàn thiện, phải bật <code>--enable-preview</code> khi biên dịch và chạy, đóng dấu <code>minor version: 65535</code> trong bytecode.</span></div>
<div class="kv"><span class="k">Incubator Module (Module ươm tạo — JEP 11)</span><span class="v">API chưa chốt đóng gói trong module <code>jdk.incubator.*</code>, bật bằng <code>--add-modules</code>; bytecode giữ <code>minor version: 0</code> và tên gói sẽ đổi.</span></div>
<div class="kv"><span class="k">Experimental VM Option (Cờ JVM thử nghiệm)</span><span class="v">Tuỳ chọn tầng HotSpot JVM bị khoá mặc định cho tới khi mở bằng <code>-XX:+UnlockExperimentalVMOptions</code>.</span></div>
<div class="kv"><span class="k">TCK (Technology Compatibility Kit — Bộ kiểm chuẩn tương thích)</span><span class="v">Bộ kiểm thử chính thức của Java SE xác nhận một bản phân phối OpenJDK hoạt động đúng đặc tả.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Từ JDK 10 (JEP 322), Java phát hành đều đặn mỗi 6 tháng; LTS (8, 11, 17, 21, 25) là cam kết vá bảo mật dài hạn và mỗi nhà phân phối tự quy định thời hạn riêng.</li>
<li>Phiên bản tệp class <code>major_version</code> tuân theo công thức <code>44 + N</code> (52 cho Java 8, 55 cho 11, 61 cho 17, 65 cho 21, 69 cho 25, 71 cho 27); JVM cũ luôn từ chối lớp có số lớn hơn.</li>
<li>Phỏng vấn 1–4 năm hỏi sâu hơn <code>record</code> và virtual thread: Compact Strings (9), JFR &amp; HTTP Client (11), Helpful NPE (14, mặc định bật từ JDK 15), đóng gói mạnh (17), UTF-8 mặc định (18), Sequenced Collections &amp; Generational ZGC (21), <code>synchronized</code> hết pinning &amp; Gatherers (24), Scoped Values &amp; AOT caching (25), Compact Object Headers mặc định &amp; TLS 1.3 hậu lượng tử (27).</li>
<li>Preview (<code>--enable-preview</code>, <code>minor version: 65535</code>), Incubator (<code>jdk.incubator.*</code>, <code>minor version: 0</code>) và Experimental VM option (<code>-XX:+UnlockExperimentalVMOptions</code>) có cơ chế hoàn toàn khác nhau — không đưa preview lên production, nhớ String Templates (JEP 430) đã bị rút và Structured Concurrency tới JDK 27 vẫn là preview.</li>
<li>OpenJDK miễn phí và mã nguồn mở (GPLv2 + Classpath Exception); chọn nhà phân phối miễn phí đạt TCK (Eclipse Temurin, Amazon Corretto, Microsoft Build, Azul Zulu Community) và duy trì cập nhật bản vá bảo mật định kỳ.</li>
<li>Luôn tự kiểm thông tin phiên bản bằng Status, Release, chuỗi <code>Relates to</code> và Non-Goals trên trang JEP tại <code>openjdk.org</code>, kết hợp Javadoc chính thức của bản LTS mục tiêu.</li>
</ul>

<a class="link-card" href="https://openjdk.org/projects/jdk/21/" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">OpenJDK — Trang dự án JDK 21 &amp; Danh sách JEP</span><span class="lc-sub">Lịch phát hành và danh sách JEP đầy đủ của JDK 21 LTS (thay số 21 bằng 17, 24, 25, 26 hoặc 27 để tra mọi bản khác).</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/12" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JEP 12 — Preview Features</span><span class="lc-sub">Đặc tả chính thức về cờ --enable-preview, dấu minor_version 65535 và lý do bytecode preview bị khoá vào đúng một bản JDK.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">JVMS SE 21 — Chương 4: Định dạng tệp .class</span><span class="lc-sub">Bảng chuẩn ánh xạ từng phiên bản Java SE sang major_version và quy tắc minor_version của máy ảo.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/519" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">JEP 519 — Compact Object Headers (JDK 25 LTS)</span><span class="lc-sub">Ví dụ thực tế một trang JEP hiện đại trên JDK 25: đọc Status, chuỗi Relates to (JEP 450), Goals, Non-Goals và Risks.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Javadoc chính thức Java SE 21</span><span class="lc-sub">Hợp đồng API sống cho Runtime.Version, SequencedCollection, HttpClient, RandomGenerator và StackWalker.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.2 — The module system: module-info, strong encapsulation, --add-opens, jdeps and jlink|||7.2 — Hệ thống module: module-info, đóng gói mạnh, --add-opens, jdeps và jlink",
      slug: "jvc-7-2-jpms-module",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu rõ hệ thống module JPMS (JEP 261/200) từ bên trong: viết module-info.java (requires, exports, opens, uses/provides), phân biệt classpath với module path (unnamed/automatic module, split package), đóng gói mạnh từ JDK 16/17 (JEP 396/403), dùng đúng --add-opens/--add-exports khi gặp thư viện cũ, phân tích phụ thuộc với jdeps và dựng runtime gọn nhẹ 28 MB bằng jlink (JEP 282).",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.2 · JPMS, Strong Encapsulation, jdeps &amp; jlink</span>
<h2>The Java Module System from the inside: <code>module-info</code>, classpath vs. module path, strong encapsulation, <code>--add-opens</code>, <code>jdeps</code>, and <code>jlink</code></h2>
<p class="lead">Most Java backend developers never write a single <code>module-info.java</code> in a Spring Boot project — yet almost everyone hits the module system head-on the moment they upgrade a project past Java 16/17 and get slapped with <code>InaccessibleObjectException: module java.base does not "opens ..." to unnamed module</code>, or try to shrink a 330 MB JDK Docker image down to under 50 MB. This lesson takes you inside the <strong>Java Platform Module System (JPMS — Project Jigsaw, JEP 261 &amp; JEP 200)</strong>: how modules actually work in bytecode and inside <code>ClassLoader</code>, how <code>requires</code>/<code>exports</code>/<code>opens</code>/<code>uses</code>/<code>provides</code> govern visibility, why classpath and module path follow completely different rules (including split packages and automatic modules), how strong encapsulation (JEP 396/403) changed Java forever, when to use <code>--add-opens</code> vs. <code>--add-exports</code>, and how to analyze dependencies with <code>jdeps</code> and build a 28 MB self-contained runtime with <code>jlink</code>.</p>

<h3>What you will be able to do</h3>
<ul>
<li>Explain why Java 9 replaced the monolithic <code>rt.jar</code> with a graph of modular JDK components rooted at <code>java.base</code>, and inspect the live module graph via <code>ModuleLayer.boot()</code>, <code>ModuleFinder.ofSystem()</code>, and <code>java --describe-module</code>.</li>
<li>Author a multi-module Java application (a mini modular <strong>CTCache</strong>) using <code>requires</code>, <code>requires transitive</code>, <code>requires static</code>, <code>exports</code>, qualified <code>exports ... to</code>, <code>opens</code>, <code>uses</code>, and <code>provides ... with</code> — and inspect the compiled <code>module-info.class</code> attribute with <code>javap -v</code>.</li>
<li>Distinguish <strong>classpath</strong> (unnamed module) from <strong>module path</strong> (named &amp; automatic modules), trace <code>ClassLoader.unnamedModule</code> and <code>loadClass(Module, String)</code> in JDK 21 source code, and reproduce a real <strong>split-package</strong> failure.</li>
<li>Trace the strong encapsulation timeline from JDK 9 → 11 → 16 (JEP 396) → 17 (JEP 403), prove live why <code>--illegal-access=permit</code> is ignored on JDK 17+, and choose accurately between <code>--add-opens</code> (deep reflection) and <code>--add-exports</code> (compile/runtime access to unexported public types).</li>
<li>Audit any JAR with <code>jdeps</code> (<code>-s</code>, <code>--print-module-deps</code>, <code>--jdk-internals</code>, <code>--generate-module-info</code>) and build a slim custom JRE or self-contained application image with <code>jlink</code> (JEP 282) — cutting runtime size from 331 MB to 28 MB while removing unused attack surface such as <code>java.naming</code> (JNDI).</li>
</ul>

<div class="callout ok"><p>↪ Connected lessons on this site: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-2-reflection-methodhandle">Lesson 4.2 — Reflection &amp; MethodHandle</a> introduced <code>setAccessible</code> and <code>InaccessibleObjectException</code> from a reflection perspective; <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-2-classloader">Lesson 1.2 — Class loading</a> covered Bootstrap, Platform, and Application classloaders; and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-1-tung-phien-ban">Lesson 7.1 — Java 8 → 27</a> mapped the release train and JEPs. For a full real-world migration playbook from Java 8 → 17 → 21 → 25 (including removed Java EE modules and <code>javax</code> → <code>jakarta</code>), continue to <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">Lesson 7.3</a> and <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-1-java-8-17">Legacy Code — 7.1 Java 8 → 17/21</a>. This lesson focuses entirely on the <strong>mechanics, flags, security impact, and tooling of JPMS itself</strong>.</p></div>

<h3>0. Setup and step-by-step runs</h3>
<p>Every terminal output below is captured verbatim from real runs on the author's machine (<strong>JDK 21.0.9 OpenJDK Homebrew, macOS arm64, 10 cores</strong> — absolute disk sizes in MB and memory hashes like <code>@15db9742</code> will vary slightly on your machine, while every compiler, JVM, <code>jdeps</code>, and <code>jlink</code> rule is identical). All commands use standard JDK 21 tools with zero external libraries:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Inspect the modular JDK &amp; unnamed module</span>
java 01-kham-pha-jdk-modules.java
java --describe-module java.net.http

<span class="tok-comment"># 2. Compile &amp; run the 3-module CTCache mini app, inspect module-info.class</span>
javac -d out-mods --module-source-path mods &#36;(find mods -name '*.java')
java --module-path out-mods --module ct.cache.cli/ct.cache.cli.Main
javap -v out-mods/ct.cache.memory/module-info.class

<span class="tok-comment"># 3. Split package on classpath vs. module path, and automatic module</span>
java -cp out-split/alpha:out-split/beta:out-split/app com.ct.app.SplitDemo
java --module-path out-split/alpha:out-split/beta --add-modules mod.alpha,mod.beta -cp out-split/app com.ct.app.SplitDemo
jar --describe-module --file=jars/ct-legacy-util-1.2.3.jar

<span class="tok-comment"># 4. Strong encapsulation (JEP 396/403): --illegal-access vs --add-exports vs --add-opens</span>
java 04a-deep-reflect.java
java --illegal-access=permit 04a-deep-reflect.java
java --add-exports java.base/java.time=ALL-UNNAMED 04a-deep-reflect.java
java --add-opens java.base/java.time=ALL-UNNAMED 04a-deep-reflect.java
javac --add-exports java.base/sun.security.x509=ALL-UNNAMED -d out-encap 04b-internal-api.java
java --add-exports java.base/sun.security.x509=ALL-UNNAMED -cp out-encap InternalApiCall

<span class="tok-comment"># 5. jdeps analysis &amp; jlink custom 28 MB runtime</span>
jdeps --module-path mlib -s mlib/ct.cache.cli.jar mlib/ct.cache.memory.jar mlib/ct.cache.api.jar
jdeps --module-path mlib --ignore-missing-deps --print-module-deps mlib/ct.cache.cli.jar
jdeps --jdk-internals out-encap/InternalApiCall.class
jlink --module-path "&#36;JAVA_HOME/jmods:mlib" --add-modules ct.cache.cli,ct.cache.memory &#92;
      --launcher ctcache=ct.cache.cli/ct.cache.cli.Main &#92;
      --strip-debug --no-man-pages --no-header-files --compress=zip-6 --output jlink-ctcache
./jlink-ctcache/bin/ctcache
./jlink-ctcache/bin/java --list-modules</code></pre>

<h3>1. Why JPMS exists: escaping "JAR Hell" and the monolithic <code>rt.jar</code></h3>
<p>Everyday analogy: before Java 9, the JDK and your application's classpath worked like a single giant warehouse with no interior walls and one master key. Every single JAR you dropped onto <code>-cp</code> was dumped into one flat pile. If you wanted to run a tiny 20-line HTTP microservice inside a Docker container on a VPS, you still had to ship the entire <code>rt.jar</code> containing desktop GUI toolkits (Swing/AWT), CORBA, Java XML binding, and SQL drivers. Worse, Java only had four visibility levels (<code>private</code>, package-private, <code>protected</code>, <code>public</code>). Once a helper class needed to be shared between two packages inside the same library (say <code>com.lib.core</code> and <code>com.lib.net</code>), you had to declare it <code>public</code> — which accidentally made it visible to <em>every developer on earth</em>. Libraries started calling internal JDK classes like <code>sun.misc.Unsafe</code> or <code>sun.security.x509.X500Name</code> because nothing stopped them, freezing the JDK team from refactoring internals safely.</p>

<p><strong>Java 9 (September 2017)</strong> introduced <strong>Project Jigsaw</strong> via <strong>JEP 261 (Module System)</strong> and <strong>JEP 200 (The Modular JDK)</strong>. A <strong>module</strong> sits one level <em>above</em> packages: it is a named, self-describing group of packages with an explicit contract stating (1) which other modules it depends on (<strong>reliable configuration</strong> — missing dependencies fail fast at startup instead of exploding with <code>NoClassDefFoundError</code> at 3 AM in production) and (2) which packages it exposes to the outside world (<strong>strong encapsulation</strong> — a <code>public</code> class in an unexported package is invisible outside its module).</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Before Java 9 (Flat Classpath)</span><span class="lz-v">One giant <code>rt.jar</code> + flat list of application JARs. Any <code>public</code> class anywhere is accessible; duplicate classes silently shadow each other depending on JAR order; missing JARs only blow up when a branch executes.</span></div>
<div class="lz-layer"><span class="lz-k">Java 9+ Modular JDK (JEP 200)</span><span class="lz-v">No more <code>rt.jar</code> or <code>tools.jar</code>. The JDK is split into ~69 modules stored in <code>lib/modules</code> (and <code>jmods/</code> for linking), rooted at <code>java.base</code> (the one module every other module implicitly requires).</span></div>
<div class="lz-layer"><span class="lz-k">Application Layer</span><span class="lz-v">Your code runs either as <strong>named modules</strong> on <code>--module-path</code> (strict graph checked at startup) or inside an <strong>unnamed module</strong> on <code>-cp</code> (full compatibility with existing Maven/Gradle/Spring Boot JARs).</span></div>
<div class="lz-layer"><span class="lz-k">Custom Runtime (JEP 282)</span><span class="lz-v">Because the dependency graph is explicit, <code>jlink</code> can slice only the exact JDK modules your service needs into a tiny self-contained runtime image.</span></div>
</div>

<p>Let's inspect the real JDK 21 module graph right now using Demo 1:</p>
<pre><code class="language-java"><span class="tok-comment">// 01-kham-pha-jdk-modules.java — Inspect the JDK 21 module graph and unnamed module</span>
import java.lang.module.ModuleDescriptor;
import java.lang.module.ModuleFinder;
import java.util.Comparator;
import java.util.List;
import java.util.Set;

class KhamPhaJdkModules {
    public static void main(String[] args) {
        int systemTotal = ModuleFinder.ofSystem().findAll().size();
        Set&lt;Module&gt; bootModules = ModuleLayer.boot().modules();
        long javaCount = bootModules.stream().filter(m -&gt; m.getName().startsWith("java.")).count();
        long jdkCount = bootModules.stream().filter(m -&gt; m.getName().startsWith("jdk.")).count();

        System.out.println("=== 1. Module trong JDK " + Runtime.version() + " ===");
        System.out.println("Tong so module co san trong JDK image (ofSystem) = " + systemTotal);
        System.out.println("Tong so module duoc nap vao boot layer           = " + bootModules.size());
        System.out.println("  trong boot layer: nhom java.* (chuan SE)       = " + javaCount);
        System.out.println("  trong boot layer: nhom jdk.*  (cong cu/JDK)    = " + jdkCount);

        System.out.println("&#92;n=== 2. Module cua mot so lop quen thuoc ===");
        for (Class&lt;?&gt; cls : List.of(
                String.class,
                java.sql.Connection.class,
                java.net.http.HttpClient.class,
                java.util.logging.Logger.class,
                KhamPhaJdkModules.class)) {
            Module m = cls.getModule();
            System.out.printf("  %-28s -&gt; isNamed=%-5s name=%s%n",
                    cls.getName(), m.isNamed(), m.isNamed() ? m.getName() : "&lt;unnamed&gt;");
        }

        ClassLoader selfLoader = KhamPhaJdkModules.class.getClassLoader();
        Module selfMod = KhamPhaJdkModules.class.getModule();
        System.out.println("ClassLoader cua lop nay = " + selfLoader.getClass().getName());
        System.out.println("Cung unnamedModule voi chinh ClassLoader do? " + (selfMod == selfLoader.getUnnamedModule()));

        System.out.println("&#92;n=== 3. Mo ta module java.net.http ===");
        ModuleDescriptor desc = java.net.http.HttpClient.class.getModule().getDescriptor();
        System.out.println("requires:");
        desc.requires().stream()
                .sorted(Comparator.comparing(ModuleDescriptor.Requires::name))
                .forEach(r -&gt; System.out.println("  " + r));
        System.out.println("exports:");
        desc.exports().stream()
                .sorted(Comparator.comparing(ModuleDescriptor.Exports::source))
                .forEach(e -&gt; System.out.println("  " + e));
    }
}</code></pre>
<div class="out">=== 1. Module trong JDK 21.0.9 ===
Tong so module co san trong JDK image (ofSystem) = 69
Tong so module duoc nap vao boot layer           = 62
  trong boot layer: nhom java.* (chuan SE)       = 21
  trong boot layer: nhom jdk.*  (cong cu/JDK)    = 41

=== 2. Module cua mot so lop quen thuoc ===
  java.lang.String             -&gt; isNamed=true  name=java.base
  java.sql.Connection          -&gt; isNamed=true  name=java.sql
  java.net.http.HttpClient     -&gt; isNamed=true  name=java.net.http
  java.util.logging.Logger     -&gt; isNamed=true  name=java.logging
  KhamPhaJdkModules            -&gt; isNamed=false name=&lt;unnamed&gt;
ClassLoader cua lop nay = com.sun.tools.javac.launcher.Main$MemoryClassLoader
Cung unnamedModule voi chinh ClassLoader do? true

=== 3. Mo ta module java.net.http ===
requires:
  mandated java.base
exports:
  java.net.http</div>

<p>Look closely at two details you only catch by running real code: (1) JDK 21 ships <strong>69</strong> modules on disk (<code>ModuleFinder.ofSystem()</code>), while running on the classpath resolves <strong>62</strong> default root modules into <code>ModuleLayer.boot()</code> — incubator modules (like <code>jdk.incubator.vector</code> from Lesson 7.1) and certain non-root tool modules are left out unless requested with <code>--add-modules</code>. (2) Running a single source file via <code>java File.java</code> (JEP 330) loads it in a dedicated <code>MemoryClassLoader</code>, and its module is that exact classloader's <code>unnamedModule</code> (<code>isNamed=false</code>). Now compare with <code>java --describe-module java.net.http</code>:</p>
<pre><code class="language-bash">java --describe-module java.net.http</code></pre>
<div class="out">java.net.http@21.0.9
exports java.net.http
requires java.base mandated
contains jdk.internal.net.http
contains jdk.internal.net.http.common
contains jdk.internal.net.http.frame
contains jdk.internal.net.http.hpack
contains jdk.internal.net.http.websocket</div>
<p>Notice the difference between <code>exports</code> and <code>contains</code>: <code>java.net.http</code> exports only the single public API package <code>java.net.http</code>. The five <code>jdk.internal.net.http.*</code> packages are listed as <code>contains</code> — they hold the real HTTP/2 framing, HPACK compression, and WebSocket internals, and they are <strong>completely hidden</strong> from every other module even though their classes are declared <code>public</code> inside <code>java.net.http</code>.</p>

<h3>2. Inside <code>module-info.java</code>: <code>requires</code>, <code>exports</code>, <code>opens</code>, <code>uses</code>, and <code>provides</code></h3>
<p>Everyday analogy: think of a module as an apartment unit inside a secure residential tower. <code>requires</code> is the list of utility lines your apartment pulls in (water, electricity). <code>exports</code> is your front reception desk — visitors can walk in and use your public interface at compile time and runtime. <code>opens</code> is handing a spare bedroom key to a trusted inspector (a reflection framework like Spring, Jackson, or Hibernate) so it can inspect private furniture at runtime — <em>without</em> opening the front desk to compile-time callers. And <code>uses</code> / <code>provides ... with</code> is the tower's notice board: your API module announces "I need someone who implements <code>CacheStore</code>" without hardcoding which provider module answers the call.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>requires</code> / <code>requires transitive</code> / <code>requires static</code></div><div class="lz-nsub">Declares module dependencies. <code>requires java.base</code> is always implicit (<code>mandated</code>). <code>requires transitive B</code> means anyone requiring you also automatically reads <code>B</code> (recommended whenever your exported API exposes types from <code>B</code> in its signatures — without it, <code>javac</code> only emits an <code>exports</code> lint warning in your module, while callers fail to compile because they cannot read <code>B</code>'s types; e.g. <code>java.sql</code> declares <code>requires transitive java.logging</code> and <code>java.xml</code>). <code>requires static B</code> means required at compile time, optional at runtime (useful for annotations or optional plugins).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>exports pkg</code> / <code>exports pkg to M1, M2</code></div><div class="lz-nsub">Allows other modules (or only listed friend modules in the qualified form) to access <code>public</code> and <code>protected</code> types in <code>pkg</code> at compile time and runtime. Does <strong>NOT</strong> grant deep reflection (<code>setAccessible(true)</code> on <code>private</code> members).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>opens pkg</code> / <code>opens pkg to M1</code> / <code>open module M</code></div><div class="lz-nsub">Allows <strong>runtime deep reflection</strong> (<code>Field.setAccessible(true)</code>, <code>MethodHandles.privateLookupIn</code>) on all types and <code>private</code> members in <code>pkg</code>. Does <strong>NOT</strong> allow compile-time imports! Writing <code>open module my.app { ... }</code> opens every package in the module for reflection (the typical choice for entity/DTO modules used by Spring/Hibernate/Jackson).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>uses ServiceInterface</code> &amp; <code>provides ServiceInterface with Impl</code></div><div class="lz-nsub">Built-in <code>ServiceLoader</code> decoupling. The consumer module declares <code>uses</code>; a separate plugin module declares <code>provides ... with</code>. The consumer never needs <code>requires</code> on the implementation module at compile time.</div></div></div>
</div>

<p>Let's build and run a real <strong>3-module mini CTCache</strong> (<code>ct.cache.api</code>, <code>ct.cache.memory</code>, <code>ct.cache.cli</code>) so you can watch every single directive work in practice:</p>
<pre><code class="language-java"><span class="tok-comment">// mods/ct.cache.api/module-info.java</span>
module ct.cache.api {
    exports ct.cache.api;
    exports ct.cache.spi;
    uses ct.cache.spi.CacheStore;
    <span class="tok-comment">// Note: ct.cache.internal is NOT exported and NOT opened!</span>
}

<span class="tok-comment">// mods/ct.cache.memory/module-info.java</span>
module ct.cache.memory {
    requires ct.cache.api;
    provides ct.cache.spi.CacheStore with ct.cache.memory.InMemoryStore;
    <span class="tok-comment">// Open model package for reflection by ct.cache.cli ONLY — NOT exported at compile time</span>
    opens ct.cache.memory.model to ct.cache.cli;
}

<span class="tok-comment">// mods/ct.cache.cli/module-info.java</span>
module ct.cache.cli {
    requires ct.cache.api;
    requires java.logging;
    <span class="tok-comment">// Notice: NO "requires ct.cache.memory" — discovered via ServiceLoader at runtime!</span>
}</code></pre>

<p>Inside <code>ct.cache.api</code>, we put a <code>public</code> class <code>ct.cache.internal.InternalSigningKey</code> inside an unexported package. Inside <code>ct.cache.cli/ct/cache/cli/Main.java</code>, we load the store via <code>ServiceLoader</code>, reflect on <code>CacheEntry.version</code> (allowed via <code>opens</code>), and attempt to reflect on <code>InternalSigningKey.secret</code> (blocked):</p>
<pre><code class="language-java"><span class="tok-comment">// mods/ct.cache.cli/ct/cache/cli/Main.java</span>
package ct.cache.cli;

import ct.cache.api.CacheClient;
import java.lang.reflect.Field;
import java.lang.reflect.InaccessibleObjectException;
import java.util.logging.Logger;

public final class Main {
    private static final Logger LOG = Logger.getLogger(Main.class.getName());

    public static void main(String[] args) throws Exception {
        Module me = Main.class.getModule();
        System.out.println("=== CTCache Modular App ===");
        System.out.println("Main module     = " + (me.isNamed() ? me.getName() : "&lt;unnamed&gt;")
                + " (isNamed=" + me.isNamed() + ")");
        System.out.println("Boot layer size = " + ModuleLayer.boot().modules().size() + " modules");

        CacheClient client = CacheClient.discover();
        client.set("session:cuong", "active-jwt");
        System.out.println("Provider        = " + client.providerName());
        System.out.println("GET session     = " + client.get("session:cuong"));
        System.out.println("Key fingerprint = " + client.keyFingerprint());
        LOG.info("CTCache ready");

        <span class="tok-comment">// 1. Deep reflection into package with 'opens ct.cache.memory.model to ct.cache.cli' -&gt; SUCCEEDS</span>
        Object raw = client.inspectRaw("session:cuong");
        Field versionField = raw.getClass().getDeclaredField("version");
        versionField.setAccessible(true);
        System.out.println("Reflect CacheEntry.version (opens) = " + versionField.get(raw));

        <span class="tok-comment">// 2. Deep reflection into unexported, unopened internal package -&gt; BLOCKED</span>
        Class&lt;?&gt; secretCls = Class.forName("ct.cache.internal.InternalSigningKey");
        try {
            Field secretField = secretCls.getDeclaredField("secret");
            secretField.setAccessible(true);
            System.out.println("Secret = " + secretField.get(secretCls.getDeclaredConstructor().newInstance()));
        } catch (InaccessibleObjectException e) {
            System.out.println("Reflect InternalSigningKey bi chan -&gt; " + e.getMessage());
        }
    }
}</code></pre>
<div class="out">=== CTCache Modular App ===
Main module     = ct.cache.cli (isNamed=true)
Boot layer size = 48 modules
Provider        = InMemoryStore (module=ct.cache.memory)
GET session     = active-jwt
Key fingerprint = sha256:internal
…
INFO: CTCache ready
Reflect CacheEntry.version (opens) = 1
Reflect InternalSigningKey bi chan -&gt; Unable to make field private final java.lang.String ct.cache.internal.InternalSigningKey.secret accessible: module ct.cache.api does not "opens ct.cache.internal" to module ct.cache.cli</div>

<p><strong>What if</strong> another module (<code>ct.cache.bad</code>) tries to <code>import ct.cache.internal.InternalSigningKey;</code> directly at compile time? Even though <code>InternalSigningKey</code> is declared <code>public final class</code>, <code>javac</code> rejects it immediately:</p>
<div class="out">chay/jvc-7-2-jpms-module/bad-import/ct.cache.bad/ct/cache/bad/BadCaller.java:3: error: package ct.cache.internal is not visible
import ct.cache.internal.InternalSigningKey;
               ^
  (package ct.cache.internal is declared in module ct.cache.api, which does not export it)
1 error</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Thinking <code>public</code> still means "everyone can access it", or confusing <code>exports</code> with <code>opens</code>.</strong> Since Java 9, <code>public</code> means <em>public within its module</em>; outside the module, visibility depends on <code>module-info.java</code>. And <code>exports</code> vs. <code>opens</code> are orthogonal permissions: <code>exports</code> grants compile-time and runtime access to <code>public</code> types only (no <code>setAccessible(true)</code> on <code>private</code> fields); <code>opens</code> grants runtime deep reflection (including <code>private</code> fields/constructors) without exposing the package to compile-time <code>import</code>s. If a DTO package needs both compile-time access and Jackson/Hibernate private-field reflection, you must declare <strong>both</strong> <code>exports</code> and <code>opens</code> (or make it an <code>open module</code>).</p></div>

<p><strong>Inside the JVM / Bytecode:</strong> What does <code>javac</code> actually compile <code>module-info.java</code> into? It produces a special classfile <code>module-info.class</code> with access flag <code>ACC_MODULE (0x8000)</code>, zero superclass (<code>super_class: #0</code>), zero fields, zero methods, and a JVMS <code>Module</code> attribute (JVMS §4.7.25) recording every directive in the constant pool. Let's verify with <code>javap -v out-mods/ct.cache.memory/module-info.class</code>:</p>
<pre><code class="language-bash">javap -v out-mods/ct.cache.memory/module-info.class</code></pre>
<div class="out">module ct.cache.memory
  minor version: 0
  major version: 65
  flags: (0x8000) ACC_MODULE
  this_class: #1                          // "module-info"
  super_class: #0
  interfaces: 0, fields: 0, methods: 0, attributes: 2
…
Module:
  #6,0                                    // "ct.cache.memory"
  #0
  2                                       // requires
    #8,8000                                 // "java.base" ACC_MANDATED
    #10                                     // 21.0.9
    #11,0                                   // "ct.cache.api"
    #0
  0                                       // exports
  1                                       // opens
    #13,0                                   // ct/cache/memory/model to ... 1
      #15                                     // ... to "ct.cache.cli"
  0                                       // uses
  1                                       // provides
    #17                                     // ct/cache/spi/CacheStore with ... 1
      #19                                     // ... with ct/cache/memory/InMemoryStore</div>
<p>Notice line <code>#8,8000 // "java.base" ACC_MANDATED</code> and <code>#10 // 21.0.9</code>: even though we never typed <code>requires java.base;</code> in source code, <code>javac</code> automatically injected <code>java.base</code> with flag <code>ACC_MANDATED</code> and recorded the exact JDK version (<code>21.0.9</code>) it compiled against.</p>

<h3>3. Classpath vs. Module Path: unnamed modules, automatic modules, and the split-package wall</h3>
<p>The single most important architectural question when working on real Java projects is: <strong>"What happens when some JARs have <code>module-info.class</code> and old third-party JARs do not?"</strong> The JVM classifies every JAR/directory strictly by <em>which path you put it on</em> (<code>-cp</code> vs. <code>--module-path</code> / <code>-p</code>) and whether it contains <code>module-info.class</code>:</p>

<table>
<thead><tr><th>Module Kind</th><th>Where Placed</th><th>Has <code>module-info.class</code>?</th><th>Reads What?</th><th>Exposes What?</th></tr></thead>
<tbody>
<tr><td><strong>Named (Explicit) Module</strong></td><td><code>--module-path</code> (<code>-p</code>)</td><td>Yes</td><td>Only modules listed in <code>requires</code> (and <code>java.base</code>). <strong>Cannot read unnamed module!</strong></td><td>Only packages explicitly listed in <code>exports</code> / <code>opens</code>.</td></tr>
<tr><td><strong>Automatic Module</strong></td><td><code>--module-path</code> (<code>-p</code>)</td><td>No (plain JAR)</td><td>Reads <strong>all</strong> other named modules, automatic modules, <em>and</em> the unnamed module (acts as a migration bridge).</td><td>Implicitly <code>exports</code> AND <code>opens</code> every package inside the JAR. Name derived from <code>Automatic-Module-Name</code> manifest header or JAR filename.</td></tr>
<tr><td><strong>Unnamed Module</strong></td><td><code>--class-path</code> (<code>-cp</code>)</td><td>Ignored (even if present!)</td><td>Reads <strong>all</strong> default root JDK modules, all named modules on module path, and everything else on classpath.</td><td>Implicitly <code>exports</code> and <code>opens</code> all its packages to other unnamed/automatic code (but explicit named modules cannot <code>requires</code> it).</td></tr>
</tbody>
</table>

<p><strong>ServiceLoader differs between the two paths:</strong> On the <strong>classpath</strong> (and in plain JARs used as automatic modules), <code>ServiceLoader</code> discovers implementations through provider-configuration files under <code>META-INF/services/&lt;ServiceInterface&gt;</code>. On the <strong>module path</strong>, explicit named modules use <code>uses &lt;ServiceInterface&gt;</code> on the consumer and <code>provides &lt;ServiceInterface&gt; with &lt;Impl&gt;</code> on the provider inside <code>module-info.java</code> (just as our CTCache Demo 2 did). Forgetting <code>uses</code>/<code>provides</code> and relying only on <code>META-INF/services</code> when moving an app onto <code>--module-path</code> is a classic reason why <code>ServiceLoader.load(...)</code> suddenly finds zero providers.</p>

<p><strong>Inside JDK 21 source code (<code>ClassLoader.java</code>):</strong> Why does every class loaded from <code>-cp</code> land in an unnamed module? Open <code>ngu-canh/jdk-src/ClassLoader.java</code> from JDK 21.0.9 directly:</p>
<pre><code class="language-java"><span class="tok-comment">// Source: JDK 21.0.9 java.base/java/lang/ClassLoader.java (lines 247-248, 377-380, 633-646)</span>
    <span class="tok-comment">// the unnamed module for this ClassLoader</span>
    private final Module unnamedModule;

    private ClassLoader(Void unused, String name, ClassLoader parent) {
        this.name = name;
        this.parent = parent;
        this.unnamedModule = new Module(this);   <span class="tok-comment">// every ClassLoader owns exactly ONE unnamed Module</span>
        ...
    }

    final Class&lt;?&gt; loadClass(Module module, String name) {
        synchronized (getClassLoadingLock(name)) {
            Class&lt;?&gt; c = findLoadedClass(name);
            if (c == null) {
                c = findClass(module.getName(), name);
            }
            if (c != null &amp;&amp; c.getModule() == module) {
                return c;
            } else {
                return null;
            }
        }
    }</code></pre>
<p>Every <code>ClassLoader</code> creates a single <code>unnamedModule</code> in its constructor, so all JARs placed on <code>-cp</code> are poured into that same unnamed module. If JAR A and JAR B both declare classes in package <code>com.ct.shared</code> (a <strong>split package</strong>), the classpath silently merges them into that shared <code>unnamedModule</code> (and if both JARs contain a class with the exact same name, whichever JAR appears first on <code>-cp</code> silently wins — classic JAR hell!). On the <strong>module path</strong>, however, JPMS forbids split packages outright: <code>javac</code> rejects them at compile time (<code>reads package ... from both ...</code>) and the JVM refuses to instantiate the module layer at startup (<code>LayerInstantiationException: Package ... in both module ...</code>), as you will see directly in Demo 3 below.</p>

<p>Let's prove both behaviors live in Demo 3 with two modules <code>mod.alpha</code> and <code>mod.beta</code> both exporting <code>com.ct.shared</code>:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Same classes on CLASSPATH (-cp) -&gt; silently merged into one unnamed module!</span>
java -cp out-split/alpha:out-split/beta:out-split/app com.ct.app.SplitDemo

<span class="tok-comment"># 2. Compile on MODULE PATH -&gt; rejected immediately</span>
javac --module-path out-split/alpha:out-split/beta -d out-split/app-mod split/mod.app/module-info.java split/mod.app/com/ct/app/SplitDemo.java

<span class="tok-comment"># 3. Runtime boot layer with both modules on MODULE PATH -&gt; LayerInstantiationException</span>
java --module-path out-split/alpha:out-split/beta --add-modules mod.alpha,mod.beta -cp out-split/app com.ct.app.SplitDemo</code></pre>
<div class="out">HelperA from unnamed module @15db9742
HelperB from unnamed module @15db9742
…
chay/jvc-7-2-jpms-module/split/mod.app/module-info.java:1: error: module mod.app reads package com.ct.shared from both mod.alpha and mod.beta
module mod.app {
^
1 error
…
Error occurred during initialization of boot layer
java.lang.LayerInstantiationException: Package com.ct.shared in both module mod.beta and module mod.alpha</div>

<p>Now let's also see an <strong>automatic module</strong> in action: take a plain JAR <code>ct-legacy-util-1.2.3.jar</code> with no <code>module-info.java</code> and inspect how JPMS derives its module name and version from the filename:</p>
<pre><code class="language-bash">jar --describe-module --file=jars/ct-legacy-util-1.2.3.jar</code></pre>
<div class="out">No module descriptor found. Derived automatic module.

ct.legacy.util@1.2.3 automatic
requires java.base mandated
contains com.ct.legacy</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Publishing a library that depends on an unnamed-filename automatic module, or hitting split packages when modularizing a Spring Boot app.</strong> If you drop a plain JAR without <code>Automatic-Module-Name</code> in <code>META-INF/MANIFEST.MF</code> onto <code>--module-path</code>, JPMS guesses a module name from the filename (<code>ct-legacy-util-1.2.3.jar</code> → <code>ct.legacy.util</code>). If the library author later adds a real <code>module-info.java</code> with a different name, your consumers break. Worse, many older Maven ecosystems (such as legacy Jakarta/javax specs or old Guava/Commons combos) historically contained split packages across JARs — which is the #1 reason most Spring Boot enterprise applications stay on the classpath (unnamed module) rather than forcing <code>--module-path</code> across 150 transitive dependencies.</p></div>

<h3>4. Strong encapsulation from Java 16/17 (JEP 396 &amp; JEP 403) and <code>--add-opens</code> vs. <code>--add-exports</code></h3>
<p>When Java 9 introduced JPMS in 2017, it did <em>not</em> lock down JDK internals immediately — by default it left illegal reflective access permitted (<code>--illegal-access=permit</code>), because the OpenJDK team knew half the Java ecosystem (Spring, Hibernate, Jackson, Gson, Kryo, Netty, Mockito, Lombok) was still reflecting on private fields or calling <code>sun.*</code> internals. Breaking millions of apps overnight would have stalled adoption forever. Instead, Java 9 only began a gradual tightening roadmap across the <strong>5 milestones below</strong>:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">JDK 8</span><span class="lz-t">Wide Open</span><span class="lz-d"><code>setAccessible(true)</code> succeeds on any private field in <code>java.*</code>; <code>sun.*</code> classes compile with only a warning.</span></div>
<div class="lz-step"><span class="lz-k">JDK 9 → 15</span><span class="lz-t">Relaxed by Default</span><span class="lz-d"><code>--illegal-access=permit</code> is default: illegal reflection from classpath prints a <code>WARNING</code> on first use, then still succeeds.</span></div>
<div class="lz-step"><span class="lz-k">JDK 16 · JEP 396</span><span class="lz-t">Deny by Default</span><span class="lz-d">Strong encapsulation flips to <strong>ON</strong> (<code>--illegal-access=deny</code> default). Old reflection throws <code>InaccessibleObjectException</code> unless explicitly overridden.</span></div>
<div class="lz-step"><span class="lz-k">JDK 17 · JEP 403</span><span class="lz-t">Escape Hatch Removed</span><span class="lz-d"><code>--illegal-access</code> is <strong>removed</strong> (JVM prints a warning and ignores it). Only surgical per-package flags (<code>--add-opens</code> / <code>--add-exports</code>) remain — with one deliberate exception for <code>jdk.unsupported</code>.</span></div>
<div class="lz-step"><span class="lz-k">JDK 21 → 26</span><span class="lz-t">Integrity by Default</span><span class="lz-d">Same philosophy extends to dynamic agents (JEP 451), JNI (JEP 472), <code>sun.misc.Unsafe</code> memory methods (JEP 498), and mutating <code>final</code> fields (JEP 500).</span></div>
</div>

<p><strong>Important JEP 403 exception — why Netty, Kryo, and low-level libraries still run on JDK 17/21:</strong> JEP 403 deliberately exempted the critical internal APIs housed in the <code>jdk.unsupported</code> module. Specifically, <code>jdk.unsupported</code> still both <code>exports</code> and <code>opens</code> <code>sun.misc</code> and <code>sun.reflect</code> (alongside exporting <code>com.sun.nio.file</code>), so <code>sun.misc.Unsafe</code> remained accessible on JDK 17 and 21 without extra flags. Only starting with <strong>JEP 498 (JDK 24)</strong> did the JDK begin emitting warnings when code invokes <code>sun.misc.Unsafe</code>'s memory-access methods, steering libraries toward <code>VarHandle</code> and the Foreign Function &amp; Memory API (JEP 454).</p>

<p>Watch all four runtime outcomes live on JDK 21 in Demo 4A, where legacy-style code tries to reflect on the private field <code>java.time.LocalDate.year</code> (similar to how older serialization libraries like Kryo or XStream inspect <code>java.time</code> objects):</p>
<pre><code class="language-java"><span class="tok-comment">// 04a-deep-reflect.java — Deep reflection on private field java.time.LocalDate.year</span>
import java.lang.reflect.Field;
import java.time.LocalDate;

class DeepReflectLocalDate {
    public static void main(String[] args) throws Exception {
        LocalDate d = LocalDate.of(2026, 12, 1);
        Field yearField = LocalDate.class.getDeclaredField("year");
        yearField.setAccessible(true);
        int year = yearField.getInt(d);
        System.out.println("JDK " + System.getProperty("java.version") + " -&gt; LocalDate.year (via reflection) = " + year);
    }
}</code></pre>
<p>First, run it plain (default on JDK 16+), then try the obsolete JDK 9–16 flag <code>--illegal-access=permit</code>, then try <code>--add-exports</code> (a classic mistake!), and finally <code>--add-opens</code>:</p>
<pre><code class="language-bash"><span class="tok-comment"># Attempt 1: default on JDK 21 -&gt; blocked</span>
java 04a-deep-reflect.java
<span class="tok-comment"># Attempt 2: --illegal-access=permit -&gt; ignored since JDK 17 (JEP 403), STILL blocked</span>
java --illegal-access=permit 04a-deep-reflect.java
<span class="tok-comment"># Attempt 3: --add-exports -&gt; NOT enough for setAccessible(true), STILL blocked</span>
java --add-exports java.base/java.time=ALL-UNNAMED 04a-deep-reflect.java
<span class="tok-comment"># Attempt 4: --add-opens -&gt; succeeds!</span>
java --add-opens java.base/java.time=ALL-UNNAMED 04a-deep-reflect.java</code></pre>
<div class="out">Exception in thread "main" java.lang.reflect.InaccessibleObjectException: Unable to make field private final int java.time.LocalDate.year accessible: module java.base does not "opens java.time" to unnamed module @64d2d351
…
OpenJDK 64-Bit Server VM warning: Ignoring option --illegal-access=permit; support was removed in 17.0
Exception in thread "main" java.lang.reflect.InaccessibleObjectException: Unable to make field private final int java.time.LocalDate.year accessible: module java.base does not "opens java.time" to unnamed module @64d2d351
…
Exception in thread "main" java.lang.reflect.InaccessibleObjectException: Unable to make field private final int java.time.LocalDate.year accessible: module java.base does not "opens java.time" to unnamed module @176d53b2
…
JDK 21.0.9 -&gt; LocalDate.year (via reflection) = 2026</div>

<p>Now flip the scenario in Demo 4B: what if a legacy library calls a <code>public</code> class in an <strong>unexported JDK internal package</strong> directly (not private reflection, just normal method invocation), such as <code>sun.security.x509.X500Name</code> inside <code>java.base</code>?</p>
<pre><code class="language-java"><span class="tok-comment">// 04b-internal-api.java — Direct call to unexported JDK internal API sun.security.x509.X500Name</span>
import sun.security.x509.X500Name;

class InternalApiCall {
    public static void main(String[] args) throws Exception {
        X500Name dn = new X500Name("CN=CTCache, O=CuongThai");
        System.out.println("CommonName (via sun.security.x509.X500Name) = " + dn.getCommonName());
    }
}</code></pre>
<pre><code class="language-bash"><span class="tok-comment"># 1. Plain javac -&gt; fails (package not visible)</span>
javac -d out-encap 04b-internal-api.java
<span class="tok-comment"># 2. javac with --add-exports -&gt; compiles</span>
javac --add-exports java.base/sun.security.x509=ALL-UNNAMED -d out-encap 04b-internal-api.java
<span class="tok-comment"># 3. Run without --add-exports -&gt; IllegalAccessError at runtime</span>
java -cp out-encap InternalApiCall
<span class="tok-comment"># 4. Run with --add-exports -&gt; succeeds</span>
java --add-exports java.base/sun.security.x509=ALL-UNNAMED -cp out-encap InternalApiCall</code></pre>
<div class="out">chay/jvc-7-2-jpms-module/04b-internal-api.java:2: error: package sun.security.x509 is not visible
import sun.security.x509.X500Name;
                   ^
  (package sun.security.x509 is declared in module java.base, which does not export it to the unnamed module)
1 error
…
Exception in thread "main" java.lang.IllegalAccessError: class InternalApiCall (in unnamed module @0x2a139a55) cannot access class sun.security.x509.X500Name (in module java.base) because module java.base does not export sun.security.x509 to unnamed module @0x2a139a55
	at InternalApiCall.main(04b-internal-api.java:6)
…
CommonName (via sun.security.x509.X500Name) = CTCache</div>

<p>Read those two exception messages side by side — they tell you <em>the exact flag</em> you need without guessing:</p>
<table>
<thead><tr><th>JVM Flag</th><th>Applies At</th><th>What It Overrides</th><th>Exception Symptom Telling You It's Missing</th></tr></thead>
<tbody>
<tr><td><code>--add-opens M/pkg=TARGET</code></td><td>Runtime (<code>java</code>) only</td><td>Opens <code>pkg</code> of module <code>M</code> for <strong>deep reflection</strong> (<code>setAccessible(true)</code> on <code>private</code>/package members).</td><td><code>InaccessibleObjectException: ... module M does not "opens pkg" to ...</code></td></tr>
<tr><td><code>--add-exports M/pkg=TARGET</code></td><td>Compile (<code>javac</code>) &amp; Runtime (<code>java</code>)</td><td>Exports <code>pkg</code> of module <code>M</code> so <code>public</code> types can be imported/called normally.</td><td>Compile: <code>package pkg is not visible</code><br>Runtime: <code>IllegalAccessError: ... module M does not export pkg to ...</code></td></tr>
<tr><td><code>--add-reads M=TARGET</code></td><td>Compile &amp; Runtime</td><td>Forces named module <code>M</code> to read module <code>TARGET</code> (even <code>ALL-UNNAMED</code>, common when running JUnit white-box tests).</td><td><code>package ... is declared in module ..., but module M does not read it</code></td></tr>
<tr><td><code>--add-modules M1,M2</code></td><td>Compile &amp; Runtime</td><td>Adds extra root modules not resolved by default (e.g. <code>jdk.incubator.vector</code> or <code>ALL-MODULE-PATH</code>).</td><td><code>ClassNotFoundException</code> or module missing from boot layer.</td></tr>
</tbody>
</table>
<p><strong>Executable JAR shortcut:</strong> For fat JARs launched with <code>java -jar app.jar</code>, JAR manifest attributes <code>Add-Opens: java.base/java.time</code> and <code>Add-Exports: java.base/sun.security.x509</code> automatically apply to <code>ALL-UNNAMED</code> without requiring operators to type CLI flags — though remember: every <code>--add-opens</code> / <code>--add-exports</code> is <strong>technical debt</strong>. Upgrade the offending library (e.g., newer Jackson, Gson, Lombok, Kryo) first, and only keep the flag temporarily with an issue ticket attached.</p>

<h3>5. <code>jdeps</code> and <code>jlink</code> (JEP 282): auditing dependencies and building a 28 MB custom runtime</h3>
<p>Everyday analogy: shipping a full 331 MB JDK inside every Docker microservice container is like carrying an entire hardware store in your backpack just because you need a Phillips screwdriver and a roll of tape. Two built-in JDK tools fix this together: <strong><code>jdeps</code></strong> (Java Dependency Analyzer) X-rays your compiled <code>.class</code>/<code>.jar</code> files to report exactly which JDK modules and internal APIs you actually touch; then <strong><code>jlink</code> (JEP 282)</strong> acts like a surgical linker that stitches <em>only</em> those required JDK modules (plus optionally your own modular JARs and a native launcher script) into a tiny, standalone runtime image.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Package</span><span class="lz-t"><code>javac</code> + <code>jar</code></span><span class="lz-d">Build explicit modular JARs (if linking them into a self-contained app image) or a regular classpath fat JAR (for which <code>jlink</code> builds only a slim custom JRE, and the fat JAR still runs via <code>-jar</code>/<code>-cp</code>).</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Audit</span><span class="lz-t"><code>jdeps --jdk-internals</code></span><span class="lz-d">Catch any hidden dependency on <code>sun.*</code> or <code>jdk.internal.*</code> before upgrading or containerizing.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Minimize</span><span class="lz-t"><code>jdeps --print-module-deps</code></span><span class="lz-d">Compute the minimal comma-separated JDK module list (e.g. <code>java.base,java.logging</code>).</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · Link</span><span class="lz-t"><code>jlink --add-modules ...</code></span><span class="lz-d">Strip debug info, man pages, and headers; compress with <code>--compress=zip-6</code> into a ~28 MB runtime.</span></div>
<div class="lz-step"><span class="lz-k">Step 5 · Ship</span><span class="lz-t">Slim Docker Stage</span><span class="lz-d">Copy only the custom runtime + app into a bare OS image (like Debian slim or Alpine). Zero full JDK in production!</span></div>
</div>

<p>Let's run <code>jdeps</code> on our 3 modular CTCache JARs and on <code>InternalApiCall.class</code> from Demo 4B:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Summary dependency graph across our 3 modules</span>
jdeps --module-path mlib -s mlib/ct.cache.cli.jar mlib/ct.cache.memory.jar mlib/ct.cache.api.jar

<span class="tok-comment"># 2. Exact comma-separated module list for jlink</span>
jdeps --module-path mlib --ignore-missing-deps --print-module-deps mlib/ct.cache.cli.jar

<span class="tok-comment"># 3. Hunt down JDK internal APIs + suggested replacements</span>
jdeps --jdk-internals out-encap/InternalApiCall.class

<span class="tok-comment"># 4. Auto-generate a starter module-info.java for a legacy JAR</span>
jdeps --generate-module-info gen-mod jars/ct-legacy-util-1.2.3.jar</code></pre>
<div class="out">ct.cache.api -&gt; java.base
ct.cache.cli -&gt; ct.cache.api
ct.cache.cli -&gt; java.base
ct.cache.cli -&gt; java.logging
ct.cache.memory -&gt; ct.cache.api
ct.cache.memory -&gt; java.base
…
ct.cache.api,java.base,java.logging
…
InternalApiCall.class -&gt; java.base
   InternalApiCall                                    -&gt; sun.security.x509.X500Name                         JDK internal API (java.base)

Warning: JDK internal APIs are unsupported and private to JDK implementation that are
subject to be removed or changed incompatibly and could break your application.
Please modify your code to eliminate dependence on any JDK internal APIs.
…
JDK Internal API                         Suggested Replacement
----------------                         ---------------------
sun.security.x509.X500Name               Use javax.security.auth.x500.X500Principal @since 1.4
…
module ct.legacy.util {
    exports com.ct.legacy;

}</div>
<p>Look how helpful <code>jdeps --jdk-internals</code> is: it did not merely shout "error" — it pinpointed the exact internal class <code>sun.security.x509.X500Name</code> and printed the official standard replacement: <code>Use javax.security.auth.x500.X500Principal @since 1.4</code>!</p>

<p>Note a key rule of <code>jlink</code>: it <strong>only links explicit modules</strong> and rejects plain JARs (automatic modules) on <code>--module-path</code> — a Spring Boot fat JAR cannot be linked directly into a <code>jlink</code> image. In practice you choose one of <strong>two</strong> patterns on JDK 21.0.9: (a) build a <strong>custom minimal JRE</strong> containing only the required JDK modules, then run your fat JAR on top of it via <code>./bin/java -jar app.jar</code> (below we build an illustrative 2-module JRE with <code>java.base,java.logging</code>; a real Spring Boot fat JAR needs the full JDK module set from <code>jdeps</code> such as <code>java.sql</code>, <code>java.naming</code>, <code>java.xml</code>, <code>java.instrument</code>, etc.), or (b) when <em>every</em> application and dependency JAR is a real modular JAR with <code>module-info.class</code>, build a <strong>self-contained modular app image</strong> with its own launcher <code>bin/ctcache</code>. Let's run both and measure real disk sizes:</p>
<pre><code class="language-bash"><span class="tok-comment"># Option A: Illustrative minimal custom JRE (java.base,java.logging only — a real Spring Boot</span>
<span class="tok-comment"># fat JAR needs its own jdeps JDK module list, then launches on top of this JRE via -jar / -cp)</span>
jlink --add-modules java.base,java.logging &#92;
      --strip-debug --no-man-pages --no-header-files --compress=zip-6 &#92;
      --output jlink-jre-min

<span class="tok-comment"># Option B: Self-contained modular app image (requires ALL app/lib JARs to be explicit modular JARs)</span>
jlink --module-path "&#36;JDK_HOME/jmods:mlib" &#92;
      --add-modules ct.cache.cli,ct.cache.memory &#92;
      --launcher ctcache=ct.cache.cli/ct.cache.cli.Main &#92;
      --strip-debug --no-man-pages --no-header-files --compress=zip-6 &#92;
      --output jlink-ctcache

./jlink-ctcache/bin/ctcache
./jlink-ctcache/bin/java --list-modules
./jlink-ctcache/bin/java --describe-module java.naming</code></pre>
<div class="out">=== CTCache Modular App ===
Main module     = ct.cache.cli (isNamed=true)
Boot layer size = 5 modules
Provider        = InMemoryStore (module=ct.cache.memory)
GET session     = active-jwt
Key fingerprint = sha256:internal
…
INFO: CTCache ready
Reflect CacheEntry.version (opens) = 1
Reflect InternalSigningKey bi chan -&gt; Unable to make field private final java.lang.String ct.cache.internal.InternalSigningKey.secret accessible: module ct.cache.api does not "opens ct.cache.internal" to module ct.cache.cli
…
ct.cache.api
ct.cache.cli
ct.cache.memory
java.base@21.0.9
java.logging@21.0.9
…
java.naming not found
…
Full JDK 21.0.9   : 331M
jlink minimal JRE : 28M
jlink ctcache app : 28M</div>
<p><em>(Measured on the author's machine: JDK 21.0.9 OpenJDK Homebrew, macOS arm64, 10 cores — your disk footprint on Linux x86_64/arm64 will differ slightly, typically ~30–45 MB depending on included modules and compression.)</em> Look at those numbers: <strong>331 MB → 28 MB</strong>, and the boot layer shrank from <strong>48 modules</strong> (full JDK modular run) / <strong>62 modules</strong> (classpath run) down to just <strong>5 modules</strong>! Note also that in JDK 21, <code>--compress=zip-6</code> (levels <code>zip-0</code>..<code>zip-9</code>) replaced the deprecated numeric <code>--compress=2</code> syntax.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Blindly trusting <code>jdeps --print-module-deps</code> and breaking HTTPS or <code>ServiceLoader</code> in production!</strong> Notice that earlier <code>jdeps --print-module-deps mlib/ct.cache.cli.jar</code> printed <code>ct.cache.api,java.base,java.logging</code> — it did <strong>NOT</strong> list <code>ct.cache.memory</code>, because <code>jdeps</code> performs <em>static</em> bytecode analysis and cannot see providers discovered dynamically via <code>ServiceLoader</code> or reflection! The exact same trap hits real backends: an app making HTTPS calls works locally on a full JDK, then fails in a <code>jlink</code> Docker container with TLS handshake errors because <code>jdk.crypto.ec</code> (elliptic-curve TLS providers) or <code>jdk.charsets</code> / <code>jdk.localedata</code> wasn't referenced directly in bytecode. Note that adding <code>jdk.crypto.ec</code> applies to <strong>JDK 21 and earlier</strong> — starting in <strong>JDK 22</strong>, <code>jdk.crypto.ec</code> was folded into <code>java.base</code> and no longer exists as a separate module (always check available modules on your target JDK with <code>java --list-modules</code>). To discover dynamic service providers cleanly, inspect them with <code>jlink --suggest-providers</code> (to pick only the provider modules you actually need) or pass <code>--bind-services</code> carefully and verify the resulting image size — and always run your full integration test suite inside the exact <code>jlink</code> image before deploying.</p></div>

<h3>6. Security perspective: how strong encapsulation &amp; <code>jlink</code> shrink the attack surface</h3>
<div class="callout warn"><p><strong>What JPMS + <code>jlink</code> actually protect against — and what they do NOT replace:</strong></p>
<ul>
<li><strong>Hindering internal-JDK gadget chains (without replacing deserialization filters):</strong> Strong encapsulation (JEP 396/403) blocks access only to packages that are <em>not</em> <code>exports</code>/<code>opens</code> — reflecting on exported <code>public</code> APIs still works, so JPMS does <strong>not</strong> stop public-API chains like the classic 2015 Apache Commons Collections <code>InvokerTransformer</code> calling <code>Runtime.exec</code>. However, gadget chains that depend on internal JDK classes or private fields in unopened packages (for example, chains invoking internal <code>TemplatesImpl</code> helpers or mutating private fields inside <code>java.base</code>) <em>are</em> obstructed starting in JDK 16+ — which is still why scattering blanket <code>--add-opens java.base/java.lang=ALL-UNNAMED</code> weakens your defenses. Crucially, JPMS never replaces deserialization filtering (<code>ObjectInputFilter</code>, JEP 290/415) or patching vulnerable libraries.</li>
<li><strong>Deleting entire unused attack surfaces with <code>jlink</code> (defense-in-depth):</strong> Remember <strong>Log4Shell (CVE-2021-44228, Dec 2021)</strong>, where a crafted string in a log message triggered a remote JNDI lookup (<code>javax.naming.InitialContext</code>)? Log4Shell is <em>not</em> a strong-encapsulation issue (JNDI is a public API exported by <code>java.naming</code>). Yet look back at Demo 5's output from our 28 MB <code>jlink-ctcache</code> image: <code>./jlink-ctcache/bin/java --describe-module java.naming</code> returned <strong><code>java.naming not found</code></strong>. If your microservice does not need LDAP/JNDI, compilers (<code>java.compiler</code>), scripting engines (<code>java.scripting</code>), or desktop toolkits (<code>java.desktop</code>), cutting them out with <code>jlink</code> means those classes physically do not exist on disk in your production container. Omitting <code>java.naming</code> when running Log4j is strictly <strong>defense-in-depth</strong> — keeping dependencies patched is always rule #1.</li>
</ul></div>

<h3>7. Comparing JPMS with Node.js (for JS/TS backend developers)</h3>
<p>If you come from <a href="/courses/nodejs">Node.js</a> (like running Next.js + Express on a VPS), JPMS maps closely to concepts you already know — with a few crucial differences at runtime:</p>
<table>
<thead><tr><th>Dimension</th><th>Node.js (ESM &amp; npm)</th><th>Java (JPMS &amp; JDK 21)</th></tr></thead>
<tbody>
<tr><td><strong>Module descriptor</strong></td><td><code>package.json</code> (<code>"type": "module"</code>, <code>"dependencies"</code>, <code>"exports"</code>).</td><td><code>module-info.java</code> compiled to <code>module-info.class</code> (<code>requires</code>, <code>exports</code>, <code>opens</code>).</td></tr>
<tr><td><strong>Hiding internal files</strong></td><td><code>"exports"</code> subpath map in <code>package.json</code> blocks deep imports like <code>pkg/dist/internal.js</code> (enforced by Node's ESM resolver).</td><td>Strong encapsulation blocks both compile-time imports and runtime reflection (<code>setAccessible</code>) into unexported/unopened packages.</td></tr>
<tr><td><strong>Flat chaos vs. strict graph</strong></td><td>Historically <code>node_modules</code> hoisting allowed "phantom dependencies" (importing a package you never listed in <code>package.json</code>); <code>pnpm</code> fixed this with strict symlinks.</td><td>Classpath (<code>-cp</code>) allows phantom transitive usage; <code>--module-path</code> enforces strict <code>requires</code> so you cannot accidentally depend on a transitive library unless declared <code>requires transitive</code>.</td></tr>
<tr><td><strong>Shrinking production artifacts</strong></td><td>Tree-shaking / bundlers (esbuild, webpack, Next.js standalone) prune unused JS code, while the Node.js binary itself stays whole.</td><td><code>jlink</code> prunes unused <strong>JDK platform modules themselves</strong> (331 MB → 28 MB), plus your app modules if modular.</td></tr>
<tr><td><strong>Versions in descriptor</strong></td><td><code>package.json</code> specifies exact semver ranges (<code>^4.18.2</code>).</td><td>JPMS intentionally <strong>does NOT do version resolution</strong> (Maven/Gradle resolve versions at build time; JPMS only verifies module presence and encapsulation).</td></tr>
</tbody>
</table>

<h3>8. How teams handle JPMS in production</h3>
<div class="note-ct"><p><strong>Real-world industry reality (outsourcing, product teams &amp; your CTCache project):</strong></p>
<ul>
<li><strong>Do Spring Boot teams write <code>module-info.java</code>?</strong> In practice, the vast majority of enterprise Spring Boot applications still run on the <strong>classpath (unnamed module)</strong> because Spring's classpath scanning, AOP proxies, and 100+ transitive dependencies (some still lacking clean descriptors or having legacy split packages) work smoothly there. Where teams <em>do</em> write <code>module-info.java</code>: shared internal SDKs/libraries (so consumers cannot couple to internal helper classes), modular JavaFX desktop/CLI tools distributed via <code>jlink</code>/<code>jpackage</code>, and core platform engines.</li>
<li><strong>You do NOT need <code>module-info.java</code> to build a slim custom JRE with <code>jdeps</code> + <code>jlink</code> in Docker!</strong> Because <code>jlink</code> only links explicit modules (and rejects automatic modules), a Spring Boot fat JAR is never linked directly into the image. Instead, in a multi-stage Dockerfile (see also <a href="/courses/spring-boot/learn?lessonSlug=sb-17-1-dockerfile-spring">Spring Boot — 17.1 Dockerfile</a> and <a href="/courses/docker">Docker</a>), teams unpack their fat JAR in the builder stage, run <code>jdeps --ignore-missing-deps --print-module-deps</code> to compute the exact JDK modules needed, add any dynamic TLS/locale modules (such as <code>jdk.crypto.ec</code> on JDK 21 and earlier — from JDK 22 it was merged into <code>java.base</code>, so check with <code>java --list-modules</code>), assemble a slim custom JRE with <code>jlink</code>, and copy that JRE + fat JAR into a tiny runtime stage where the fat JAR still runs via <code>java -jar</code> (or <code>-cp</code>).</li>
<li><strong>Managing <code>--add-opens</code> like a senior engineer:</strong> Never slap random <code>--add-opens</code> flags into a startup script without traceability. Group them in one documented location (Docker <code>ENTRYPOINT</code> or <code>JAVA_TOOL_OPTIONS</code>), add a comment naming the exact legacy library + version requiring each flag (e.g., <code># needed by kryo 4.0.2 — remove after ticket PLAT-412 upgrades to 5.x</code>), and fail CI if <code>jdeps --jdk-internals</code> detects new internal JDK calls in your own code.</li>
<li><strong>Connection to CTCache:</strong> In <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-4-lab">Lab 7.4 (Milestone 7)</a> and your <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-1-ctcache-de-bai">CTCache capstone</a>, you will modularize the cache engine cleanly, audit it with <code>jdeps</code>, and package a slim custom runtime image with <code>jlink</code>.</li>
</ul></div>

<h3>9. What interviewers will ask</h3>
<ol>
<li><strong>[Fresher / Intern] "Before Java 9, marking a class <code>public</code> meant any class in the project could use it. Is that still true in Java 17/21?"</strong>
  <ul>
  <li><strong>Model answer:</strong> No. With the Java Module System (JPMS, JEP 261), <code>public</code> only makes a class accessible inside its own module. For another module to access it at compile time or runtime, the owning module's <code>module-info.java</code> must explicitly <code>exports</code> that package.</li>
  <li><strong>"Why" follow-up:</strong> <em>"Why did the JDK team need this instead of just telling developers 'please don't import <code>sun.*</code> classes'?"</em> — Because polite warnings failed for 20 years: major frameworks depended on <code>sun.*</code> and private fields of <code>java.*</code>, blocking JDK maintainers from safely refactoring internals (like Compact Strings or internal security providers) without breaking user apps.</li>
  <li><strong>Common mistake:</strong> Confusing package-private visibility with module encapsulation, or thinking <code>module-info.java</code> replaces Maven/Gradle dependency version management.</li>
  </ul>
</li>
<li><strong>[Fresher / 1 year] "What is the exact difference between <code>exports</code> and <code>opens</code> in <code>module-info.java</code> — and between <code>--add-exports</code> and <code>--add-opens</code> on the command line?"</strong>
  <ul>
  <li><strong>Model answer:</strong> <code>exports</code> (and <code>--add-exports</code>) exposes a package's <strong><code>public</code> types</strong> for normal compile-time and runtime access, but still forbids deep reflection (<code>setAccessible(true)</code> on <code>private</code> fields/methods). <code>opens</code> (and <code>--add-opens</code>) grants <strong>runtime deep reflection</strong> on all members (including <code>private</code>) without allowing compile-time <code>import</code>s. Frameworks like Hibernate, Jackson, or Spring doing field injection need <code>opens</code> / <code>--add-opens</code>.</li>
  <li><strong>"Why" follow-up:</strong> <em>"Why does <code>--add-opens</code> not exist as a <code>javac</code> flag?"</em> — Because <code>opens</code> only affects runtime reflection, never compile-time symbol resolution; compile-time visibility is controlled strictly by <code>exports</code> / <code>--add-exports</code>.</li>
  <li><strong>Common mistake:</strong> Passing <code>--add-exports java.base/java.time=ALL-UNNAMED</code> when the stack trace clearly says <code>InaccessibleObjectException: module java.base does not "opens java.time"</code> (as we proved in Demo 4A, <code>--add-exports</code> does not fix that error!).</li>
  </ul>
</li>
<li><strong>[1–2 years] "After upgrading a legacy service from Java 11 to Java 17/21, startup fails with <code>InaccessibleObjectException</code>. A teammate suggests adding <code>--illegal-access=permit</code>. Why won't that work, and what is the right fix?"</strong>
  <ul>
  <li><strong>Model answer:</strong> <code>--illegal-access=permit</code> was the temporary migration flag from JDK 9–16. <strong>JEP 396 (JDK 16)</strong> changed the default to deny, and <strong>JEP 403 (JDK 17)</strong> removed <code>--illegal-access</code> completely — on JDK 17/21 the JVM prints a warning and ignores it. The right fix is (1) check the stack trace to identify which library triggers the illegal reflection, (2) upgrade that library to a JDK 17/21-compatible version that uses public APIs, and (3) only if an immediate upgrade is blocked, add a minimal, documented <code>--add-opens &lt;module&gt;/&lt;pkg&gt;=ALL-UNNAMED</code> as temporary tracked debt.</li>
  <li><strong>"Why" follow-up:</strong> <em>"Why did the same JAR work on Tomcat 9 with JDK 17 but crash when run directly with <code>java -jar</code>?"</em> — Because Tomcat's startup script injects its own default <code>--add-opens</code> flags via <code>JDK_JAVA_OPTIONS</code> (for its own classloader leak-prevention reflection); running plain <code>java -jar</code> does not inherit Tomcat's launcher flags.</li>
  <li><strong>Common mistake:</strong> Adding dozens of blanket <code>--add-opens</code> copied from Stack Overflow without checking which library actually needs them or upgrading the root-cause dependency.</li>
  </ul>
</li>
<li><strong>[2–3 years] "Explain the difference between classpath and module path, including unnamed modules, automatic modules, and why split packages fail on the module path."</strong>
  <ul>
  <li><strong>Model answer:</strong> Everything on <code>-cp</code> is placed into the classloader's single <strong>unnamed module</strong> (<code>ClassLoader.unnamedModule</code>), which reads all default JDK modules and exports/opens everything to itself — preserving backwards compatibility. On <code>--module-path</code>, JARs with <code>module-info.class</code> become <strong>explicit named modules</strong> (strict <code>requires</code>, cannot read unnamed modules), while plain JARs become <strong>automatic modules</strong> (name derived from <code>Automatic-Module-Name</code> or filename, bridging named modules to the unnamed module). Split packages (two modules defining classes in the same package) are rejected directly by <code>javac</code> at compile time (<code>reads package ... from both ...</code>) and by the JVM when instantiating the module layer at startup (<code>LayerInstantiationException: Package ... in both module ...</code>), because JPMS requires each package in a layer/classloader to belong unambiguously to a single module.</li>
  <li><strong>"Why" follow-up:</strong> <em>"Can an explicit named module ever depend on a class sitting on the classpath?"</em> — Not directly in <code>module-info.java</code> (there is no module name to put in <code>requires</code>). To migrate incrementally, you either move the dependency onto <code>--module-path</code> as an automatic module, or use <code>--add-reads my.mod=ALL-UNNAMED</code> in test/migration scenarios.</li>
  <li><strong>Common mistake:</strong> Putting a modular JAR on <code>-cp</code> and assuming its <code>module-info.class</code> is still enforced (on <code>-cp</code>, <code>module-info.class</code> is completely ignored!).</li>
  </ul>
</li>
<li><strong>[3–4 years] "Most Spring Boot services don't use <code>module-info.java</code>. Does JPMS still matter in production architecture — and what pitfalls happen when building slim Docker images with <code>jdeps</code> and <code>jlink</code>?"</strong>
  <ul>
  <li><strong>Model answer:</strong> Yes, in three huge ways: (1) <strong>strong encapsulation</strong> forces cleaner dependency hygiene and protects unopened JDK internals; (2) <strong><code>jdeps --jdk-internals</code></strong> acts as a CI gate before JDK upgrades; and (3) while <strong><code>jlink</code> (JEP 282)</strong> only links explicit modules and refuses automatic modules (so a fat JAR cannot be linked into a self-contained app image unless all dependencies are real modular JARs), Spring Boot teams still use <code>jdeps</code> to calculate the required JDK modules, <code>jlink</code> to build a slim custom JRE (~30–50 MB instead of ~330 MB), and launch the fat JAR on top of that JRE with <code>-jar</code> or <code>-cp</code> — cutting container pull times, disk footprint, and unused attack surface (e.g. removing <code>java.naming</code> / JNDI, <code>java.desktop</code>, <code>java.compiler</code>). The #1 pitfall with <code>jdeps</code> + <code>jlink</code> is that <code>jdeps</code> is static: it misses modules loaded dynamically via <code>ServiceLoader</code> or reflection — such as <code>jdk.crypto.ec</code> for HTTPS on JDK ≤ 21 (merged into <code>java.base</code> from JDK 22; verify with <code>java --list-modules</code>), <code>jdk.localedata</code>, or custom SPI providers. Inspect providers with <code>jlink --suggest-providers</code> (or use <code>--bind-services</code> carefully) and run integration tests inside the final <code>jlink</code> container image.</li>
  <li><strong>"Why" follow-up:</strong> <em>"Why doesn't JPMS handle Maven-style version ranges like <code>requires foo @ 2.1+</code>?"</em> — By design (JEP 261 non-goal): build tools (Maven/Gradle) already solve dependency version graphs at build time, and allowing two versions of the same module in one classloader/layer would break type identity unless isolated in separate <code>ModuleLayer</code>s.</li>
  <li><strong>Common mistake:</strong> Thinking either that <code>jlink</code> can bundle a Spring Boot fat JAR directly as a module, or conversely that you must rewrite all 150 Spring Boot libraries into named modules before building a slim custom JRE for <code>java -jar</code>.</li>
  </ul>
</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>01-kham-pha-jdk-modules.java</code> and <code>java --describe-module java.sql</code>. Record how many modules exist in <code>ModuleFinder.ofSystem()</code> vs. <code>ModuleLayer.boot()</code>, and check which modules <code>java.sql</code> declares with <code>requires transitive</code>.</li>
<li>Compile and run the 3-module CTCache app in <code>mods/</code>. Then temporarily delete the line <code>opens ct.cache.memory.model to ct.cache.cli;</code> from <code>mods/ct.cache.memory/module-info.java</code>, recompile, and observe the exact <code>InaccessibleObjectException</code>. Restore it, or override it from the command line using <code>--add-opens ct.cache.memory/ct.cache.memory.model=ct.cache.cli</code> without editing the source!</li>
<li>Run <code>04a-deep-reflect.java</code> with <code>--add-exports</code> vs. <code>--add-opens</code> to verify with your own eyes why only <code>--add-opens</code> unlocks <code>LocalDate.year</code>. Then refactor <code>04b-internal-api.java</code> to follow <code>jdeps --jdk-internals</code>'s recommendation (<code>javax.security.auth.x500.X500Principal</code>) and verify that <code>jdeps --jdk-internals</code> reports zero warnings.</li>
<li>Build the custom CTCache image with <code>jlink</code> (Demo 5), run <code>./jlink-ctcache/bin/ctcache</code>, check <code>du -sh</code> vs. your full JDK, and verify what happens if you rebuild the image <em>omitting</em> <code>ct.cache.memory</code> from <code>--add-modules</code> (reproducing the static <code>jdeps</code> / <code>ServiceLoader</code> trap!).</li>
</ol>
<p><strong>Done when:</strong> You have (a) overridden the missing <code>opens</code> via CLI <code>--add-opens</code>, (b) eliminated the <code>jdeps --jdk-internals</code> warning on <code>04b-internal-api.java</code>, and (c) run <code>./jlink-ctcache/bin/ctcache</code> showing <code>Boot layer size = 5 modules</code> and a runtime size under 40 MB.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">JPMS (Java Platform Module System)</span><span class="v">The module system introduced in Java 9 (JEP 261/200) providing reliable configuration and strong encapsulation above the package level.</span></div>
<div class="kv"><span class="k">Module Descriptor (<code>module-info.java</code>)</span><span class="v">Declaration compiled to <code>module-info.class</code> (<code>ACC_MODULE</code>) specifying <code>requires</code>, <code>exports</code>, <code>opens</code>, <code>uses</code>, and <code>provides</code>.</span></div>
<div class="kv"><span class="k">Strong Encapsulation (JEP 396/403)</span><span class="v">Default enforcement since JDK 16/17 blocking both compile-time access and deep reflection into unexported/unopened module internals.</span></div>
<div class="kv"><span class="k">Unnamed Module</span><span class="v">Default module owned by each <code>ClassLoader</code> (<code>ClassLoader.unnamedModule</code>) holding all classes loaded from <code>-cp</code> (classpath).</span></div>
<div class="kv"><span class="k">Automatic Module</span><span class="v">A plain JAR without <code>module-info.class</code> placed on <code>--module-path</code>; reads all modules (including unnamed) to bridge migrations.</span></div>
<div class="kv"><span class="k">Split Package</span><span class="v">Two different modules defining classes in the exact same package — allowed on classpath, strictly forbidden on module path.</span></div>
<div class="kv"><span class="k"><code>jdeps</code> &amp; <code>jlink</code> (JEP 282)</span><span class="v">JDK CLI tools that analyze bytecode dependencies/internal APIs (<code>jdeps</code>) and assemble minimal custom runtime images (<code>jlink</code>).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Java 9 replaced monolithic <code>rt.jar</code> with a modular JDK rooted at <code>java.base</code> (69 modules in JDK 21), giving the platform reliable startup configuration and strong encapsulation above the package level.</li>
<li>Inside <code>module-info.java</code>, <code>exports</code> exposes <code>public</code> APIs at compile time and runtime (no private reflection), <code>opens</code> grants runtime deep reflection (no compile-time imports), and <code>uses</code>/<code>provides ... with</code> decouples implementations via <code>ServiceLoader</code>.</li>
<li>Classpath (<code>-cp</code>) places everything into an <code>unnamedModule</code> and ignores <code>module-info.class</code>; module path (<code>--module-path</code>) enforces explicit <code>requires</code>, bridges legacy JARs as automatic modules, and rejects split packages immediately (<code>LayerInstantiationException</code>).</li>
<li>Strong encapsulation flipped on by default in JDK 16 (JEP 396) and removed <code>--illegal-access</code> in JDK 17 (JEP 403); use <code>--add-opens</code> for legacy deep reflection (<code>InaccessibleObjectException</code>) and <code>--add-exports</code> for unexported public types (<code>IllegalAccessError</code>) — always as temporary debt while upgrading libraries.</li>
<li>Even if your Spring Boot app stays on the classpath without <code>module-info.java</code>, pairing <code>jdeps --jdk-internals</code> / <code>--print-module-deps</code> with <code>jlink</code> lets you build a slim custom JRE (e.g., 331 MB down to ~28 MB for a minimal JRE) to run your fat JAR via <code>-jar</code>/<code>-cp</code> while removing unused attack surface like <code>java.naming</code> (JNDI).</li>
<li>Always double-check dynamic service providers (such as <code>jdk.crypto.ec</code> for TLS on JDK ≤ 21 — merged into <code>java.base</code> from JDK 22 — or custom <code>ServiceLoader</code> modules) using <code>jlink --suggest-providers</code> or <code>--bind-services</code>, because static <code>jdeps</code> analysis cannot see them.</li>
</ul>

<a class="link-card" href="https://openjdk.org/jeps/261" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">JEP 261 — Module System</span><span class="lc-sub">The authoritative specification for module-info directives, classpath vs. module path, automatic modules, and --add-opens/--add-exports.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/403" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">JEP 403 — Strongly Encapsulate JDK Internals (JDK 17)</span><span class="lc-sub">Explains why --illegal-access was removed in JDK 17, which critical internal APIs (like sun.misc.Unsafe) remained temporarily in jdk.unsupported, and how to migrate.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/282" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">JEP 282 — jlink: The Java Linker</span><span class="lc-sub">Design and plugins behind assembling minimal custom JREs and self-contained modular runtime images.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Tool Reference — java CLI</span><span class="lc-sub">Official flag documentation for --module-path, --add-modules, --add-exports, --add-opens, --add-reads, and --describe-module.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">JVMS SE 21 — Chapter 4: The class File Format</span><span class="lc-sub">Exact binary specification of module-info.class (ACC_MODULE 0x8000) and the Module attribute inspected with javap -v.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.2 · JPMS, Đóng gói mạnh, jdeps &amp; jlink</span>
<h2>Hệ thống module của Java từ bên trong: <code>module-info</code>, classpath vs module path, đóng gói mạnh, <code>--add-opens</code>, <code>jdeps</code> và <code>jlink</code></h2>
<p class="lead">Phần lớn lập trình viên Java backend không hề viết lấy một tệp <code>module-info.java</code> nào trong dự án Spring Boot — nhưng gần như ai cũng đụng thẳng vào hệ thống module ngay khoảnh khắc nâng dự án vượt qua Java 16/17 và bị ném vào mặt lỗi <code>InaccessibleObjectException: module java.base does not "opens ..." to unnamed module</code>, hoặc khi tìm cách cắt một ảnh Docker chứa JDK 330 MB xuống còn dưới 50 MB. Bài này đưa bạn đi sâu vào <strong>Hệ thống Module Nền tảng Java (JPMS — Java Platform Module System, thuộc Project Jigsaw, JEP 261 &amp; JEP 200)</strong>: module thật sự hoạt động thế nào trong bytecode và bên trong <code>ClassLoader</code>, các chỉ thị <code>requires</code>/<code>exports</code>/<code>opens</code>/<code>uses</code>/<code>provides</code> kiểm soát tầm nhìn ra sao, vì sao classpath (đường dẫn lớp) và module path (đường dẫn module) tuân theo hai bộ luật hoàn toàn khác nhau (gồm split package và automatic module), cơ chế <strong>đóng gói mạnh (strong encapsulation — JEP 396/403)</strong> đã thay đổi Java mãi mãi thế nào, khi nào dùng <code>--add-opens</code> hay <code>--add-exports</code>, và cách dùng <code>jdeps</code> cùng <code>jlink</code> để dựng một runtime độc lập gọn nhẹ chỉ còn 28 MB.</p>

<h3>Học xong bài này bạn làm được gì</h3>
<ul>
<li>Giải thích vì sao Java 9 thay thế tệp nguyên khối <code>rt.jar</code> bằng đồ thị các module JDK đặt gốc tại <code>java.base</code>, và tự kiểm tra đồ thị module đang chạy bằng <code>ModuleLayer.boot()</code>, <code>ModuleFinder.ofSystem()</code> và <code>java --describe-module</code>.</li>
<li>Tự tay viết một ứng dụng Java đa module (phiên bản mini của dự án xuyên suốt <strong>CTCache</strong>) dùng đủ <code>requires</code>, <code>requires transitive</code>, <code>requires static</code>, <code>exports</code>, <code>exports ... to</code>, <code>opens</code>, <code>uses</code> và <code>provides ... with</code> — rồi soi thẳng tệp <code>module-info.class</code> sau biên dịch bằng <code>javap -v</code>.</li>
<li>Phân biệt rạch ròi <strong>classpath</strong> (unnamed module — module không tên) với <strong>module path</strong> (named module — module có tên &amp; automatic module — module tự động), đọc thẳng mã nguồn JDK 21 của <code>ClassLoader.unnamedModule</code> và <code>loadClass(Module, String)</code>, và tái hiện tận mắt lỗi <strong>split package (gói bị xẻ đôi)</strong>.</li>
<li>Nắm rõ lộ trình đóng gói mạnh từ JDK 9 → 11 → 16 (JEP 396) → 17 (JEP 403), tự chạy chứng minh vì sao <code>--illegal-access=permit</code> bị phớt lờ từ JDK 17+, và chọn chính xác giữa <code>--add-opens</code> (mở cho phản chiếu sâu) với <code>--add-exports</code> (mở lớp <code>public</code> nội bộ lúc biên dịch và lúc chạy).</li>
<li>Kiểm kê mọi tệp JAR bằng <code>jdeps</code> (<code>-s</code>, <code>--print-module-deps</code>, <code>--jdk-internals</code>, <code>--generate-module-info</code>) và dựng custom JRE (bộ chạy rút gọn tự đóng gói) hoặc ảnh ứng dụng độc lập bằng <code>jlink</code> (JEP 282) — cắt dung lượng từ 331 MB xuống 28 MB đồng thời loại bỏ hoàn toàn bề mặt tấn công không dùng tới như <code>java.naming</code> (JNDI).</li>
</ul>

<div class="callout ok"><p>↪ Các bài liên kết trên web: <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-2-reflection-methodhandle">Bài 4.2 — Reflection và MethodHandle</a> đã giới thiệu <code>setAccessible</code> và <code>InaccessibleObjectException</code> dưới góc nhìn phản chiếu; <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-2-classloader">Bài 1.2 — Nạp lớp (ClassLoader)</a> đã giảng ba bộ nạp Bootstrap, Platform và Application; và <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-1-tung-phien-ban">Bài 7.1 — Java 8 → 27 từng phiên bản</a> đã lập bản đồ nhịp phát hành và các JEP. Để xem kế hoạch nâng cấp dự án thật từ Java 8 → 17 → 21 → 25 (gỡ Java EE, <code>javax</code> → <code>jakarta</code>, kiểm thử nhiều JDK), học tiếp <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">Bài 7.3</a> và <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-1-java-8-17">Đọc code cũ &amp; Refactor — 7.1 Java 8 → 17/21</a>. Bài này dành trọn dung lượng cho <strong>cơ chế bên trong, cờ JVM, tác động bảo mật và bộ công cụ của JPMS</strong>.</p></div>

<h3>0. Chuẩn bị và chuỗi lệnh chạy thử từng bước</h3>
<p>Mọi khối output bên dưới đều được chép nguyên văn từ lần chạy thật trên máy soạn (<strong>JDK 21.0.9 OpenJDK Homebrew, macOS arm64, 10 lõi</strong> — dung lượng MB chính xác trên đĩa và mã băm đối tượng như <code>@15db9742</code> trên máy bạn sẽ hơi khác, còn mọi quy tắc của trình biên dịch, JVM, <code>jdeps</code> và <code>jlink</code> thì giống hệt). Toàn bộ chuỗi lệnh chỉ dùng công cụ có sẵn của JDK 21, không cài thêm thư viện ngoài:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Khám phá JDK dạng module &amp; unnamed module</span>
java 01-kham-pha-jdk-modules.java
java --describe-module java.net.http

<span class="tok-comment"># 2. Biên dịch &amp; chạy ứng dụng CTCache 3 module, soi module-info.class</span>
javac -d out-mods --module-source-path mods &#36;(find mods -name '*.java')
java --module-path out-mods --module ct.cache.cli/ct.cache.cli.Main
javap -v out-mods/ct.cache.memory/module-info.class

<span class="tok-comment"># 3. Split package trên classpath vs module path, và automatic module</span>
java -cp out-split/alpha:out-split/beta:out-split/app com.ct.app.SplitDemo
java --module-path out-split/alpha:out-split/beta --add-modules mod.alpha,mod.beta -cp out-split/app com.ct.app.SplitDemo
jar --describe-module --file=jars/ct-legacy-util-1.2.3.jar

<span class="tok-comment"># 4. Đóng gói mạnh (JEP 396/403): --illegal-access vs --add-exports vs --add-opens</span>
java 04a-deep-reflect.java
java --illegal-access=permit 04a-deep-reflect.java
java --add-exports java.base/java.time=ALL-UNNAMED 04a-deep-reflect.java
java --add-opens java.base/java.time=ALL-UNNAMED 04a-deep-reflect.java
javac --add-exports java.base/sun.security.x509=ALL-UNNAMED -d out-encap 04b-internal-api.java
java --add-exports java.base/sun.security.x509=ALL-UNNAMED -cp out-encap InternalApiCall

<span class="tok-comment"># 5. Phân tích jdeps &amp; dựng runtime gọn nhẹ 28 MB bằng jlink</span>
jdeps --module-path mlib -s mlib/ct.cache.cli.jar mlib/ct.cache.memory.jar mlib/ct.cache.api.jar
jdeps --module-path mlib --ignore-missing-deps --print-module-deps mlib/ct.cache.cli.jar
jdeps --jdk-internals out-encap/InternalApiCall.class
jlink --module-path "&#36;JAVA_HOME/jmods:mlib" --add-modules ct.cache.cli,ct.cache.memory &#92;
      --launcher ctcache=ct.cache.cli/ct.cache.cli.Main &#92;
      --strip-debug --no-man-pages --no-header-files --compress=zip-6 --output jlink-ctcache
./jlink-ctcache/bin/ctcache
./jlink-ctcache/bin/java --list-modules</code></pre>

<h3>1. Vì sao JPMS ra đời: thoát khỏi "địa ngục JAR" và tệp nguyên khối <code>rt.jar</code></h3>
<p>Liên tưởng đời thường: trước Java 9, JDK và classpath của ứng dụng giống như một nhà kho khổng lồ không có vách ngăn và chỉ có đúng một chiếc chìa khoá tổng. Mọi tệp JAR bạn thả vào <code>-cp</code> đều bị đổ chung thành một đống phẳng. Muốn chạy một dịch vụ HTTP nhỏ xíu 20 dòng trong container Docker trên VPS, bạn vẫn phải vác nguyên cả tệp <code>rt.jar</code> chứa đủ thứ từ giao diện máy tính để bàn (Swing/AWT), CORBA, XML binding tới trình điều khiển SQL. Tệ hơn nữa, Java ngày đó chỉ có 4 mức tầm nhìn (<code>private</code>, mặc định trong gói, <code>protected</code>, <code>public</code>). Hễ một lớp phụ trợ cần dùng chung giữa hai gói bên trong cùng một thư viện (ví dụ <code>com.lib.core</code> và <code>com.lib.net</code>), tác giả bắt buộc phải đánh dấu nó là <code>public</code> — và thế là <em>cả thế giới bên ngoài</em> cũng gọi vào được. Hàng loạt thư viện cũ bắt đầu gọi thẳng các lớp nội bộ của JDK như <code>sun.misc.Unsafe</code> hay <code>sun.security.x509.X500Name</code> vì chẳng có rào chắn nào ngăn cản, khiến đội phát triển JDK bị trói tay không thể tái cấu trúc lõi an toàn.</p>

<p><strong>Java 9 (tháng 9/2017)</strong> mang tới <strong>Project Jigsaw</strong> qua <strong>JEP 261 (Module System — Hệ thống module)</strong> và <strong>JEP 200 (The Modular JDK — JDK phân module)</strong>. Một <strong>module (mô-đun)</strong> đứng trên gói (<code>package</code>) đúng một tầng: nó là một nhóm gói có tên riêng, tự mô tả rõ bản hợp đồng gồm hai cam kết: (1) <strong>cấu hình tin cậy (reliable configuration)</strong> — khai báo rõ mình cần những module nào để nếu thiếu phụ thuộc thì chương trình báo lỗi ngay lúc khởi động, chứ không đợi tới 3 giờ sáng trên production mới nổ <code>NoClassDefFoundError</code>; và (2) <strong>đóng gói mạnh (strong encapsulation)</strong> — một lớp <code>public</code> nằm trong gói không được xuất ra (<code>exports</code>) thì hoàn toàn vô hình đối với mọi module khác.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Trước Java 9 (Classpath phẳng)</span><span class="lz-v">Một tệp <code>rt.jar</code> nguyên khối + danh sách phẳng các tệp JAR. Mọi lớp <code>public</code> ở bất kỳ đâu đều gọi được; hai lớp trùng tên âm thầm đè nhau tuỳ thứ tự JAR; thiếu JAR chỉ phát nổ khi nhánh mã đó chạy tới.</span></div>
<div class="lz-layer"><span class="lz-k">JDK phân module từ Java 9+ (JEP 200)</span><span class="lz-v">Không còn <code>rt.jar</code> hay <code>tools.jar</code>. JDK được tách thành ~69 module cất trong <code>lib/modules</code> (và <code>jmods/</code> để liên kết), tất cả đặt gốc ở <code>java.base</code> (module duy nhất mà mọi module khác ngầm phụ thuộc).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng ứng dụng</span><span class="lz-v">Mã của bạn chạy theo một trong hai chế độ: <strong>module có tên (named module)</strong> trên <code>--module-path</code> (đồ thị chặt chẽ kiểm lúc khởi động) hoặc <strong>module không tên (unnamed module)</strong> trên <code>-cp</code> (tương thích hoàn toàn với các JAR Maven/Gradle/Spring Boot sẵn có).</span></div>
<div class="lz-layer"><span class="lz-k">Runtime rút gọn (JEP 282)</span><span class="lz-v">Vì đồ thị phụ thuộc đã tường minh, công cụ <code>jlink</code> có thể cắt lấy đúng các module JDK mà dịch vụ thật sự dùng để ghép thành một bộ chạy độc lập siêu gọn.</span></div>
</div>

<p>Hãy chạy Demo 1 để nhìn tận mắt đồ thị module thật bên trong JDK 21:</p>
<pre><code class="language-java"><span class="tok-comment">// 01-kham-pha-jdk-modules.java — Khám phá đồ thị module JDK 21 và unnamed module trên classpath</span>
import java.lang.module.ModuleDescriptor;
import java.lang.module.ModuleFinder;
import java.util.Comparator;
import java.util.List;
import java.util.Set;

class KhamPhaJdkModules {
    public static void main(String[] args) {
        int systemTotal = ModuleFinder.ofSystem().findAll().size();
        Set&lt;Module&gt; bootModules = ModuleLayer.boot().modules();
        long javaCount = bootModules.stream().filter(m -&gt; m.getName().startsWith("java.")).count();
        long jdkCount = bootModules.stream().filter(m -&gt; m.getName().startsWith("jdk.")).count();

        System.out.println("=== 1. Module trong JDK " + Runtime.version() + " ===");
        System.out.println("Tong so module co san trong JDK image (ofSystem) = " + systemTotal);
        System.out.println("Tong so module duoc nap vao boot layer           = " + bootModules.size());
        System.out.println("  trong boot layer: nhom java.* (chuan SE)       = " + javaCount);
        System.out.println("  trong boot layer: nhom jdk.*  (cong cu/JDK)    = " + jdkCount);

        System.out.println("&#92;n=== 2. Module cua mot so lop quen thuoc ===");
        for (Class&lt;?&gt; cls : List.of(
                String.class,
                java.sql.Connection.class,
                java.net.http.HttpClient.class,
                java.util.logging.Logger.class,
                KhamPhaJdkModules.class)) {
            Module m = cls.getModule();
            System.out.printf("  %-28s -&gt; isNamed=%-5s name=%s%n",
                    cls.getName(), m.isNamed(), m.isNamed() ? m.getName() : "&lt;unnamed&gt;");
        }

        ClassLoader selfLoader = KhamPhaJdkModules.class.getClassLoader();
        Module selfMod = KhamPhaJdkModules.class.getModule();
        System.out.println("ClassLoader cua lop nay = " + selfLoader.getClass().getName());
        System.out.println("Cung unnamedModule voi chinh ClassLoader do? " + (selfMod == selfLoader.getUnnamedModule()));

        System.out.println("&#92;n=== 3. Mo ta module java.net.http ===");
        ModuleDescriptor desc = java.net.http.HttpClient.class.getModule().getDescriptor();
        System.out.println("requires:");
        desc.requires().stream()
                .sorted(Comparator.comparing(ModuleDescriptor.Requires::name))
                .forEach(r -&gt; System.out.println("  " + r));
        System.out.println("exports:");
        desc.exports().stream()
                .sorted(Comparator.comparing(ModuleDescriptor.Exports::source))
                .forEach(e -&gt; System.out.println("  " + e));
    }
}</code></pre>
<div class="out">=== 1. Module trong JDK 21.0.9 ===
Tong so module co san trong JDK image (ofSystem) = 69
Tong so module duoc nap vao boot layer           = 62
  trong boot layer: nhom java.* (chuan SE)       = 21
  trong boot layer: nhom jdk.*  (cong cu/JDK)    = 41

=== 2. Module cua mot so lop quen thuoc ===
  java.lang.String             -&gt; isNamed=true  name=java.base
  java.sql.Connection          -&gt; isNamed=true  name=java.sql
  java.net.http.HttpClient     -&gt; isNamed=true  name=java.net.http
  java.util.logging.Logger     -&gt; isNamed=true  name=java.logging
  KhamPhaJdkModules            -&gt; isNamed=false name=&lt;unnamed&gt;
ClassLoader cua lop nay = com.sun.tools.javac.launcher.Main$MemoryClassLoader
Cung unnamedModule voi chinh ClassLoader do? true

=== 3. Mo ta module java.net.http ===
requires:
  mandated java.base
exports:
  java.net.http</div>

<p>Để ý hai chi tiết rất đắt mà chỉ khi chạy thật bạn mới thấy: (1) Trên đĩa, bộ JDK 21 chứa tổng cộng <strong>69</strong> module (<code>ModuleFinder.ofSystem()</code>), nhưng khi chạy trên classpath chỉ có <strong>62</strong> module gốc mặc định được nạp vào tầng khởi động <code>ModuleLayer.boot()</code> — các module ươm tạo (như <code>jdk.incubator.vector</code> ở Bài 7.1) và một số module công cụ không xuất API gốc sẽ bị bỏ qua trừ khi bạn bật bằng <code>--add-modules</code>. (2) Khi chạy tệp đơn bằng <code>java File.java</code> (JEP 330), JDK tạo ra <code>MemoryClassLoader</code> riêng để nạp lớp đó, và lớp đó nằm đúng trong <code>unnamedModule</code> của chính classloader ấy (<code>isNamed=false</code>). Giờ hãy so sánh với lệnh <code>java --describe-module java.net.http</code>:</p>
<pre><code class="language-bash">java --describe-module java.net.http</code></pre>
<div class="out">java.net.http@21.0.9
exports java.net.http
requires java.base mandated
contains jdk.internal.net.http
contains jdk.internal.net.http.common
contains jdk.internal.net.http.frame
contains jdk.internal.net.http.hpack
contains jdk.internal.net.http.websocket</div>
<p>Hãy chú ý sự khác biệt giữa <code>exports</code> và <code>contains</code>: <code>java.net.http</code> chỉ xuất ra ngoài đúng một gói API công khai là <code>java.net.http</code>. Năm gói <code>jdk.internal.net.http.*</code> mang nhãn <code>contains</code> (chứa nội bộ) — chúng chứa toàn bộ ruột xử lý khung HTTP/2, nén HPACK và WebSocket, và <strong>hoàn toàn bị giấu kín</strong> với mọi module khác dù bản thân các lớp bên trong được khai báo <code>public</code>.</p>

<h3>2. Bên trong <code>module-info.java</code>: <code>requires</code>, <code>exports</code>, <code>opens</code>, <code>uses</code> và <code>provides</code></h3>
<p>Liên tưởng đời thường: hãy hình dung một module giống một căn hộ trong chung cư bảo mật cao. <code>requires</code> là danh sách đường điện, nước căn hộ kéo vào để hoạt động. <code>exports</code> là quầy lễ tân ở sảnh trước — khách bên ngoài có thể tới giao dịch qua giao diện công khai cả lúc biên dịch lẫn lúc chạy. <code>opens</code> là đưa chìa khoá dự phòng của phòng ngủ cho thanh tra đáng tin cậy (các framework phản chiếu như Spring, Jackson, Hibernate) để họ kiểm kê đồ đạc <code>private</code> lúc chạy — <em>nhưng không mở quầy lễ tân</em> cho người khác gọi lúc biên dịch. Còn <code>uses</code> / <code>provides ... with</code> là bảng tin của toà nhà: module API dán thông báo "tôi cần ai đó cài đặt giao diện <code>CacheStore</code>" mà không cần gắn cứng tên nhà cung cấp vào mã nguồn.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>requires</code> / <code>requires transitive</code> / <code>requires static</code></div><div class="lz-nsub">Khai báo phụ thuộc vào module khác. <code>requires java.base</code> luôn có ngầm (<code>mandated</code>). <code>requires transitive B</code> (phụ thuộc bắc cầu) nghĩa là ai <code>requires</code> bạn thì tự động đọc được luôn <code>B</code> (nên dùng khi API bạn xuất ra có kiểu của <code>B</code> ở chữ ký — nếu thiếu, <code>javac</code> chỉ cảnh báo lint <code>exports</code> ở module bạn, còn mã phía người dùng sẽ không biên dịch được vì không đọc được kiểu <code>B</code>; ví dụ <code>java.sql</code> khai báo <code>requires transitive java.logging</code> và <code>java.xml</code>). <code>requires static B</code> nghĩa là bắt buộc lúc biên dịch nhưng tuỳ chọn lúc chạy (hợp với annotation hoặc plugin tuỳ chọn).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>exports pkg</code> / <code>exports pkg to M1, M2</code></div><div class="lz-nsub">Cho phép mọi module khác (hoặc chỉ đúng các module thân cận trong dạng có điều kiện <code>to</code>) dùng các kiểu <code>public</code> và <code>protected</code> trong <code>pkg</code> lúc biên dịch và lúc chạy. <strong>KHÔNG</strong> cho phép phản chiếu sâu (<code>setAccessible(true)</code> vào thành viên <code>private</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>opens pkg</code> / <code>opens pkg to M1</code> / <code>open module M</code></div><div class="lz-nsub">Cho phép <strong>phản chiếu sâu lúc chạy (runtime deep reflection)</strong> (<code>Field.setAccessible(true)</code>, <code>MethodHandles.privateLookupIn</code>) lên mọi kiểu và thành viên <code>private</code> trong <code>pkg</code>. <strong>KHÔNG</strong> cho phép <code>import</code> lúc biên dịch! Viết <code>open module my.app { ... }</code> sẽ mở tất cả gói trong module cho phản chiếu (cách hay dùng cho module chứa entity/DTO làm việc với Spring/Hibernate/Jackson).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>uses ServiceInterface</code> &amp; <code>provides ServiceInterface with Impl</code></div><div class="lz-nsub">Cơ chế tách rời bằng <code>ServiceLoader</code> tích hợp sẵn. Module tiêu thụ khai báo <code>uses</code>; một module plugin tách riêng khai báo <code>provides ... with</code>. Module tiêu thụ không cần <code>requires</code> module cài đặt lúc biên dịch.</div></div></div>
</div>

<p>Hãy dựng và chạy thật ứng dụng <strong>CTCache mini gồm 3 module</strong> (<code>ct.cache.api</code>, <code>ct.cache.memory</code>, <code>ct.cache.cli</code>) để nhìn tận mắt từng chỉ thị làm việc:</p>
<pre><code class="language-java"><span class="tok-comment">// mods/ct.cache.api/module-info.java</span>
module ct.cache.api {
    exports ct.cache.api;
    exports ct.cache.spi;
    uses ct.cache.spi.CacheStore;
    <span class="tok-comment">// Chú ý: gói ct.cache.internal KHÔNG exports và KHÔNG opens!</span>
}

<span class="tok-comment">// mods/ct.cache.memory/module-info.java</span>
module ct.cache.memory {
    requires ct.cache.api;
    provides ct.cache.spi.CacheStore with ct.cache.memory.InMemoryStore;
    <span class="tok-comment">// Chỉ mở gói model cho ct.cache.cli phản chiếu lúc chạy — KHÔNG exports lúc biên dịch</span>
    opens ct.cache.memory.model to ct.cache.cli;
}

<span class="tok-comment">// mods/ct.cache.cli/module-info.java</span>
module ct.cache.cli {
    requires ct.cache.api;
    requires java.logging;
    <span class="tok-comment">// Để ý: KHÔNG có "requires ct.cache.memory" — tự tìm thấy qua ServiceLoader lúc chạy!</span>
}</code></pre>

<p>Bên trong <code>ct.cache.api</code>, ta đặt một lớp <code>public</code> tên <code>ct.cache.internal.InternalSigningKey</code> trong gói nội bộ không xuất ra ngoài. Ở <code>ct.cache.cli/ct/cache/cli/Main.java</code>, ta nạp bộ lưu cache qua <code>ServiceLoader</code>, phản chiếu vào trường <code>private</code> <code>CacheEntry.version</code> (được phép nhờ <code>opens</code>), rồi thử phản chiếu vào <code>InternalSigningKey.secret</code> (bị chặn đứng):</p>
<pre><code class="language-java"><span class="tok-comment">// mods/ct.cache.cli/ct/cache/cli/Main.java</span>
package ct.cache.cli;

import ct.cache.api.CacheClient;
import java.lang.reflect.Field;
import java.lang.reflect.InaccessibleObjectException;
import java.util.logging.Logger;

public final class Main {
    private static final Logger LOG = Logger.getLogger(Main.class.getName());

    public static void main(String[] args) throws Exception {
        Module me = Main.class.getModule();
        System.out.println("=== CTCache Modular App ===");
        System.out.println("Main module     = " + (me.isNamed() ? me.getName() : "&lt;unnamed&gt;")
                + " (isNamed=" + me.isNamed() + ")");
        System.out.println("Boot layer size = " + ModuleLayer.boot().modules().size() + " modules");

        CacheClient client = CacheClient.discover();
        client.set("session:cuong", "active-jwt");
        System.out.println("Provider        = " + client.providerName());
        System.out.println("GET session     = " + client.get("session:cuong"));
        System.out.println("Key fingerprint = " + client.keyFingerprint());
        LOG.info("CTCache ready");

        <span class="tok-comment">// 1. Phản chiếu vào gói đã khai báo 'opens ct.cache.memory.model to ct.cache.cli' -&gt; THÀNH CÔNG</span>
        Object raw = client.inspectRaw("session:cuong");
        Field versionField = raw.getClass().getDeclaredField("version");
        versionField.setAccessible(true);
        System.out.println("Reflect CacheEntry.version (opens) = " + versionField.get(raw));

        <span class="tok-comment">// 2. Phản chiếu vào gói nội bộ KHÔNG exports, KHÔNG opens -&gt; BỊ CHẶN</span>
        Class&lt;?&gt; secretCls = Class.forName("ct.cache.internal.InternalSigningKey");
        try {
            Field secretField = secretCls.getDeclaredField("secret");
            secretField.setAccessible(true);
            System.out.println("Secret = " + secretField.get(secretCls.getDeclaredConstructor().newInstance()));
        } catch (InaccessibleObjectException e) {
            System.out.println("Reflect InternalSigningKey bi chan -&gt; " + e.getMessage());
        }
    }
}</code></pre>
<div class="out">=== CTCache Modular App ===
Main module     = ct.cache.cli (isNamed=true)
Boot layer size = 48 modules
Provider        = InMemoryStore (module=ct.cache.memory)
GET session     = active-jwt
Key fingerprint = sha256:internal
…
INFO: CTCache ready
Reflect CacheEntry.version (opens) = 1
Reflect InternalSigningKey bi chan -&gt; Unable to make field private final java.lang.String ct.cache.internal.InternalSigningKey.secret accessible: module ct.cache.api does not "opens ct.cache.internal" to module ct.cache.cli</div>

<p><strong>Nếu… thì sao?</strong> Nếu một module khác (<code>ct.cache.bad</code>) cố tình viết <code>import ct.cache.internal.InternalSigningKey;</code> ngay lúc biên dịch thì sao? Dù <code>InternalSigningKey</code> được khai báo đàng hoàng là <code>public final class</code>, trình biên dịch <code>javac</code> vẫn từ chối ngay tức khắc:</p>
<div class="out">chay/jvc-7-2-jpms-module/bad-import/ct.cache.bad/ct/cache/bad/BadCaller.java:3: error: package ct.cache.internal is not visible
import ct.cache.internal.InternalSigningKey;
               ^
  (package ct.cache.internal is declared in module ct.cache.api, which does not export it)
1 error</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Vẫn nghĩ <code>public</code> nghĩa là "ai cũng gọi được", hoặc nhầm lẫn giữa <code>exports</code> và <code>opens</code>.</strong> Từ Java 9 trở đi, <code>public</code> chỉ có nghĩa là <em>công khai bên trong chính module đó</em>; muốn ra khỏi biên giới module thì phải có phép của <code>module-info.java</code>. Và <code>exports</code> với <code>opens</code> là hai quyền độc lập nhau: <code>exports</code> cho phép dùng kiểu <code>public</code> lúc biên dịch và lúc chạy (nhưng KHÔNG cho <code>setAccessible(true)</code> vào trường <code>private</code>); <code>opens</code> cho phép phản chiếu sâu lúc chạy (kể cả trường/constructor <code>private</code>) nhưng KHÔNG cho <code>import</code> lúc biên dịch. Nếu một gói DTO vừa cần các module khác <code>import</code> vừa cần Jackson/Hibernate phản chiếu trường <code>private</code>, bạn phải khai báo <strong>cả hai</strong> <code>exports</code> lẫn <code>opens</code> (hoặc dùng <code>open module</code>).</p></div>

<p><strong>Bên trong JVM / Bytecode:</strong> <code>javac</code> thật sự dịch <code>module-info.java</code> thành cái gì? Nó tạo ra một tệp class đặc biệt tên <code>module-info.class</code> mang cờ truy cập <code>ACC_MODULE (0x8000)</code>, không có lớp cha (<code>super_class: #0</code>), 0 trường, 0 phương thức, và mang thuộc tính <code>Module</code> theo đặc tả JVMS §4.7.25 ghi toàn bộ chỉ thị trong constant pool (bể hằng số). Hãy kiểm chứng bằng <code>javap -v out-mods/ct.cache.memory/module-info.class</code>:</p>
<pre><code class="language-bash">javap -v out-mods/ct.cache.memory/module-info.class</code></pre>
<div class="out">module ct.cache.memory
  minor version: 0
  major version: 65
  flags: (0x8000) ACC_MODULE
  this_class: #1                          // "module-info"
  super_class: #0
  interfaces: 0, fields: 0, methods: 0, attributes: 2
…
Module:
  #6,0                                    // "ct.cache.memory"
  #0
  2                                       // requires
    #8,8000                                 // "java.base" ACC_MANDATED
    #10                                     // 21.0.9
    #11,0                                   // "ct.cache.api"
    #0
  0                                       // exports
  1                                       // opens
    #13,0                                   // ct/cache/memory/model to ... 1
      #15                                     // ... to "ct.cache.cli"
  0                                       // uses
  1                                       // provides
    #17                                     // ct/cache/spi/CacheStore with ... 1
      #19                                     // ... with ct/cache/memory/InMemoryStore</div>
<p>Nhìn dòng <code>#8,8000 // "java.base" ACC_MANDATED</code> và <code>#10 // 21.0.9</code>: dù ta không hề gõ <code>requires java.base;</code> trong mã nguồn, <code>javac</code> vẫn tự chèn phụ thuộc bắt buộc tới <code>java.base</code> kèm cờ <code>ACC_MANDATED</code> và ghi luôn phiên bản JDK biên dịch (<code>21.0.9</code>).</p>

<h3>3. Classpath vs Module Path: unnamed module, automatic module và bức tường split package</h3>
<p>Câu hỏi thực tế quan trọng nhất khi đi làm là: <strong>"Chuyện gì xảy ra khi một số thư viện JAR đã có <code>module-info.class</code> còn các thư viện cũ thì chưa có?"</strong> JVM phân loại mọi JAR hoặc thư mục hoàn toàn dựa vào <em>bạn đặt nó lên đường dẫn nào</em> (<code>-cp</code> hay <code>--module-path</code> / <code>-p</code>) và trong đó có <code>module-info.class</code> hay không:</p>

<table>
<thead><tr><th>Loại Module</th><th>Đặt ở đâu</th><th>Có <code>module-info.class</code>?</th><th>Đọc được ai?</th><th>Mở cho ai?</th></tr></thead>
<tbody>
<tr><td><strong>Named (Explicit) Module</strong><br>(Module có tên tường minh)</td><td><code>--module-path</code> (<code>-p</code>)</td><td>Có</td><td>Chỉ đọc đúng các module khai báo trong <code>requires</code> (và <code>java.base</code>). <strong>KHÔNG đọc được unnamed module!</strong></td><td>Chỉ mở các gói ghi rõ trong <code>exports</code> / <code>opens</code>.</td></tr>
<tr><td><strong>Automatic Module</strong><br>(Module tự động)</td><td><code>--module-path</code> (<code>-p</code>)</td><td>Không (JAR thường)</td><td>Đọc được <strong>tất cả</strong> module có tên, module tự động khác, <em>lẫn</em> unnamed module (đóng vai trò cầu nối di trú).</td><td>Mặc định tự <code>exports</code> VÀ <code>opens</code> mọi gói trong JAR. Tên lấy từ tiêu đề manifest <code>Automatic-Module-Name</code> hoặc suy từ tên tệp JAR.</td></tr>
<tr><td><strong>Unnamed Module</strong><br>(Module không tên)</td><td><code>--class-path</code> (<code>-cp</code>)</td><td>Bị bỏ qua (kể cả khi có!)</td><td>Đọc được <strong>tất cả</strong> module gốc JDK mặc định, mọi module có tên trên module path, và mọi thứ khác trên classpath.</td><td>Mặc định tự <code>exports</code> và <code>opens</code> hết mọi gói cho mã unnamed/automatic khác (nhưng module có tên tường minh không viết <code>requires</code> tới nó được).</td></tr>
</tbody>
</table>

<p><strong>Khác biệt của <code>ServiceLoader</code> giữa hai đường dẫn:</strong> Trên <strong>classpath</strong> (và với các JAR thường chạy dạng automatic module), <code>ServiceLoader</code> dò tìm cài đặt qua các tệp cấu hình <code>META-INF/services/&lt;ServiceInterface&gt;</code>. Còn trên <strong>module path</strong>, các module có tên tường minh dùng chỉ thị <code>uses &lt;ServiceInterface&gt;</code> ở module tiêu thụ và <code>provides &lt;ServiceInterface&gt; with &lt;Impl&gt;</code> ở module cung cấp ngay trong <code>module-info.java</code> (đúng như Demo 2 CTCache đã làm). Khi chuyển một ứng dụng từ classpath sang <code>--module-path</code>, quên khai báo <code>uses</code>/<code>provides</code> mà chỉ dựa vào <code>META-INF/services</code> là lỗi rất hay gặp khiến <code>ServiceLoader.load(...)</code> đột ngột không tìm thấy nhà cung cấp nào.</p>

<p><strong>Bên trong mã nguồn JDK 21 (<code>ClassLoader.java</code>):</strong> Vì sao mọi lớp nạp từ <code>-cp</code> đều rơi vào chung một unnamed module? Hãy đọc thẳng <code>ngu-canh/jdk-src/ClassLoader.java</code> của JDK 21.0.9:</p>
<pre><code class="language-java"><span class="tok-comment">// Nguồn: JDK 21.0.9 java.base/java/lang/ClassLoader.java (dòng 247-248, 377-380, 633-646)</span>
    <span class="tok-comment">// unnamed module riêng của ClassLoader này</span>
    private final Module unnamedModule;

    private ClassLoader(Void unused, String name, ClassLoader parent) {
        this.name = name;
        this.parent = parent;
        this.unnamedModule = new Module(this);   <span class="tok-comment">// mỗi ClassLoader sở hữu đúng MỘT unnamedModule</span>
        ...
    }

    final Class&lt;?&gt; loadClass(Module module, String name) {
        synchronized (getClassLoadingLock(name)) {
            Class&lt;?&gt; c = findLoadedClass(name);
            if (c == null) {
                c = findClass(module.getName(), name);
            }
            if (c != null &amp;&amp; c.getModule() == module) {
                return c;
            } else {
                return null;
            }
        }
    }</code></pre>
<p>Mỗi <code>ClassLoader</code> khởi tạo đúng một <code>unnamedModule</code> ngay trong hàm tạo, nên mọi tệp JAR thả vào <code>-cp</code> đều đổ chung vào một rổ unnamed module đó. Nếu JAR A và JAR B cùng chứa lớp nằm trong gói <code>com.ct.shared</code> (tình trạng gọi là <strong>split package — gói bị xẻ đôi</strong>), classpath sẽ âm thầm gộp cả hai vào chung <code>unnamedModule</code> (và nếu có hai lớp trùng hẳn tên, JAR nào đứng trước trên <code>-cp</code> sẽ âm thầm thắng — kinh điển của "JAR hell"). Ngược lại, trên <strong>module path</strong>, JPMS chặn đứng split package ngay ở hai chốt: trình biên dịch <code>javac</code> từ chối lúc dịch (<code>reads package ... from both ...</code>) và JVM từ chối lúc dựng tầng module khi khởi động (<code>LayerInstantiationException: Package ... in both module ...</code>), đúng như output chạy thật ở Demo 3 ngay dưới đây.</p>

<p>Hãy chứng minh cả hai hành vi này trong Demo 3 với hai module <code>mod.alpha</code> và <code>mod.beta</code> cùng xuất gói <code>com.ct.shared</code>:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Cùng các lớp đó trên CLASSPATH (-cp) -&gt; âm thầm gộp chung vào một unnamed module!</span>
java -cp out-split/alpha:out-split/beta:out-split/app com.ct.app.SplitDemo

<span class="tok-comment"># 2. Biên dịch trên MODULE PATH -&gt; bị chặn ngay lập tức</span>
javac --module-path out-split/alpha:out-split/beta -d out-split/app-mod split/mod.app/module-info.java split/mod.app/com/ct/app/SplitDemo.java

<span class="tok-comment"># 3. Chạy trên MODULE PATH với cả hai module -&gt; nổ LayerInstantiationException lúc khởi động</span>
java --module-path out-split/alpha:out-split/beta --add-modules mod.alpha,mod.beta -cp out-split/app com.ct.app.SplitDemo</code></pre>
<div class="out">HelperA from unnamed module @15db9742
HelperB from unnamed module @15db9742
…
chay/jvc-7-2-jpms-module/split/mod.app/module-info.java:1: error: module mod.app reads package com.ct.shared from both mod.alpha and mod.beta
module mod.app {
^
1 error
…
Error occurred during initialization of boot layer
java.lang.LayerInstantiationException: Package com.ct.shared in both module mod.beta and module mod.alpha</div>

<p>Giờ hãy xem một <strong>automatic module (module tự động)</strong> trong thực tế: đóng gói một tệp JAR bình thường tên <code>ct-legacy-util-1.2.3.jar</code> không hề có <code>module-info.java</code> rồi hỏi <code>jar --describe-module</code> xem JPMS suy ra tên và phiên bản của nó thế nào:</p>
<pre><code class="language-bash">jar --describe-module --file=jars/ct-legacy-util-1.2.3.jar</code></pre>
<div class="out">No module descriptor found. Derived automatic module.

ct.legacy.util@1.2.3 automatic
requires java.base mandated
contains com.ct.legacy</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Xuất bản thư viện phụ thuộc vào automatic module suy từ tên tệp, hoặc vướng split package khi cố ép dự án Spring Boot lên module path.</strong> Nếu bạn thả một tệp JAR thường không khai báo <code>Automatic-Module-Name</code> trong <code>META-INF/MANIFEST.MF</code> lên <code>--module-path</code>, JPMS tự đoán tên module từ tên tệp (<code>ct-legacy-util-1.2.3.jar</code> → <code>ct.legacy.util</code>). Nếu sau này tác giả thư viện viết <code>module-info.java</code> thật với tên khác, mã của người dùng sẽ vỡ. Chưa kể nhiều hệ sinh thái Maven cũ từng có các cặp JAR chứa split package — đó là lý do số 1 khiến hầu hết ứng dụng doanh nghiệp Spring Boot vẫn chạy trên classpath (unnamed module) thay vì cố ép cả 150 thư viện phụ thuộc lên <code>--module-path</code>.</p></div>

<h3>4. Đóng gói mạnh từ Java 16/17 (JEP 396 &amp; JEP 403) và <code>--add-opens</code> vs <code>--add-exports</code></h3>
<p>Khi Java 9 ra mắt JPMS vào năm 2017, phần ruột của JDK thật ra <em>chưa bị khoá chặt ngay</em> — mặc định JVM vẫn mở cửa <code>--illegal-access=permit</code>, vì đội OpenJDK biết rất rõ một nửa hệ sinh thái Java (Spring, Hibernate, Jackson, Gson, Kryo, Netty, Mockito, Lombok) vẫn đang phản chiếu vào trường <code>private</code> hoặc gọi các lớp <code>sun.*</code>. Khoá ngay lập tức sẽ làm hàng triệu dự án không thể nâng cấp khỏi Java 8. Vì vậy Java 9 chỉ bắt đầu một <strong>lộ trình siết dần qua 5 mốc dưới đây</strong>:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">JDK 8</span><span class="lz-t">Mở toang</span><span class="lz-d"><code>setAccessible(true)</code> chạy qua mọi trường <code>private</code> trong <code>java.*</code>; gọi <code>sun.*</code> biên dịch được chỉ kèm cảnh báo.</span></div>
<div class="lz-step"><span class="lz-k">JDK 9 → 15</span><span class="lz-t">Nới lỏng mặc định</span><span class="lz-d"><code>--illegal-access=permit</code> là mặc định: phản chiếu trái phép từ classpath in <code>WARNING</code> lần đầu rồi vẫn cho chạy tiếp.</span></div>
<div class="lz-step"><span class="lz-k">JDK 16 · JEP 396</span><span class="lz-t">Chặn mặc định</span><span class="lz-d">Đóng gói mạnh bật <strong>MẶC ĐỊNH</strong> (<code>--illegal-access=deny</code>). Phản chiếu vào ruột JDK lập tức ném <code>InaccessibleObjectException</code> trừ khi mở tường minh.</span></div>
<div class="lz-step"><span class="lz-k">JDK 17 · JEP 403</span><span class="lz-t">Gỡ cửa thoát hiểm</span><span class="lz-d">Cờ <code>--illegal-access</code> bị <strong>GỠ BỎ</strong> (JVM in cảnh báo rồi lờ đi). Chỉ còn lại các cờ phẫu thuật chính xác theo từng gói (<code>--add-opens</code> / <code>--add-exports</code>) — kèm một ngoại lệ có chủ đích cho <code>jdk.unsupported</code>.</span></div>
<div class="lz-step"><span class="lz-k">JDK 21 → 26</span><span class="lz-t">Toàn vẹn mặc định</span><span class="lz-d">Cùng triết lý "Integrity by Default" tiếp tục siết nạp agent động (JEP 451), JNI (JEP 472), hàm bộ nhớ của <code>sun.misc.Unsafe</code> (JEP 498) và sửa trường <code>final</code> (JEP 500).</span></div>
</div>

<p><strong>Ngoại lệ quan trọng của JEP 403 — vì sao Netty hay Kryo vẫn chạy được trên JDK 17/21:</strong> JEP 403 cố ý chừa ngoại lệ cho các API nội bộ trọng yếu nằm trong module <code>jdk.unsupported</code>. Cụ thể, <code>jdk.unsupported</code> vẫn vừa <code>exports</code> vừa <code>opens</code> hai gói <code>sun.misc</code> và <code>sun.reflect</code> (cùng với việc export <code>com.sun.nio.file</code>), nên <code>sun.misc.Unsafe</code> vẫn dùng được trên JDK 17 và 21 mà không cần thêm cờ. Phải tới <strong>JEP 498 (JDK 24)</strong>, JDK mới bắt đầu phát cảnh báo khi mã gọi các phương thức truy cập bộ nhớ của <code>sun.misc.Unsafe</code> để chuyển dần hệ sinh thái sang <code>VarHandle</code> và Foreign Function &amp; Memory API (JEP 454).</p>

<p>Hãy xem cả bốn kết quả chạy thật trên JDK 21 ở Demo 4A, khi đoạn mã kiểu thư viện tuần tự hoá cũ (như Kryo hay XStream đời cũ) thử phản chiếu đọc trường <code>private final int year</code> của <code>java.time.LocalDate</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 04a-deep-reflect.java — Phản chiếu sâu vào trường private java.time.LocalDate.year</span>
import java.lang.reflect.Field;
import java.time.LocalDate;

class DeepReflectLocalDate {
    public static void main(String[] args) throws Exception {
        LocalDate d = LocalDate.of(2026, 12, 1);
        Field yearField = LocalDate.class.getDeclaredField("year");
        yearField.setAccessible(true);
        int year = yearField.getInt(d);
        System.out.println("JDK " + System.getProperty("java.version") + " -&gt; LocalDate.year (via reflection) = " + year);
    }
}</code></pre>
<p>Lần 1 chạy trần (mặc định từ JDK 16+), lần 2 thử công tắc cũ của JDK 9–16 là <code>--illegal-access=permit</code>, lần 3 thử dùng nhầm <code>--add-exports</code> (lỗi rất hay gặp!), và lần 4 dùng đúng <code>--add-opens</code>:</p>
<pre><code class="language-bash"><span class="tok-comment"># Lần 1: chạy trần trên JDK 21 -&gt; bị chặn</span>
java 04a-deep-reflect.java
<span class="tok-comment"># Lần 2: --illegal-access=permit -&gt; bị lờ đi từ JDK 17 (JEP 403), VẪN bị chặn</span>
java --illegal-access=permit 04a-deep-reflect.java
<span class="tok-comment"># Lần 3: --add-exports -&gt; KHÔNG đủ cho setAccessible(true), VẪN bị chặn</span>
java --add-exports java.base/java.time=ALL-UNNAMED 04a-deep-reflect.java
<span class="tok-comment"># Lần 4: --add-opens -&gt; thành công!</span>
java --add-opens java.base/java.time=ALL-UNNAMED 04a-deep-reflect.java</code></pre>
<div class="out">Exception in thread "main" java.lang.reflect.InaccessibleObjectException: Unable to make field private final int java.time.LocalDate.year accessible: module java.base does not "opens java.time" to unnamed module @64d2d351
…
OpenJDK 64-Bit Server VM warning: Ignoring option --illegal-access=permit; support was removed in 17.0
Exception in thread "main" java.lang.reflect.InaccessibleObjectException: Unable to make field private final int java.time.LocalDate.year accessible: module java.base does not "opens java.time" to unnamed module @64d2d351
…
Exception in thread "main" java.lang.reflect.InaccessibleObjectException: Unable to make field private final int java.time.LocalDate.year accessible: module java.base does not "opens java.time" to unnamed module @176d53b2
…
JDK 21.0.9 -&gt; LocalDate.year (via reflection) = 2026</div>

<p>Giờ lật ngược tình huống ở Demo 4B: nếu một thư viện cũ gọi trực tiếp một lớp <code>public</code> nằm trong <strong>gói nội bộ không được export của JDK</strong> (không dùng phản chiếu vào <code>private</code>, chỉ gọi constructor và phương thức <code>public</code> bình thường), ví dụ <code>sun.security.x509.X500Name</code> trong <code>java.base</code> thì sao?</p>
<pre><code class="language-java"><span class="tok-comment">// 04b-internal-api.java — Gọi trực tiếp API nội bộ JDK sun.security.x509.X500Name</span>
import sun.security.x509.X500Name;

class InternalApiCall {
    public static void main(String[] args) throws Exception {
        X500Name dn = new X500Name("CN=CTCache, O=CuongThai");
        System.out.println("CommonName (via sun.security.x509.X500Name) = " + dn.getCommonName());
    }
}</code></pre>
<pre><code class="language-bash"><span class="tok-comment"># 1. javac trần -&gt; lỗi (gói không nhìn thấy)</span>
javac -d out-encap 04b-internal-api.java
<span class="tok-comment"># 2. javac kèm --add-exports -&gt; biên dịch qua</span>
javac --add-exports java.base/sun.security.x509=ALL-UNNAMED -d out-encap 04b-internal-api.java
<span class="tok-comment"># 3. Chạy thiếu --add-exports -&gt; nổ IllegalAccessError lúc chạy</span>
java -cp out-encap InternalApiCall
<span class="tok-comment"># 4. Chạy đủ --add-exports -&gt; thành công</span>
java --add-exports java.base/sun.security.x509=ALL-UNNAMED -cp out-encap InternalApiCall</code></pre>
<div class="out">chay/jvc-7-2-jpms-module/04b-internal-api.java:2: error: package sun.security.x509 is not visible
import sun.security.x509.X500Name;
                   ^
  (package sun.security.x509 is declared in module java.base, which does not export it to the unnamed module)
1 error
…
Exception in thread "main" java.lang.IllegalAccessError: class InternalApiCall (in unnamed module @0x2a139a55) cannot access class sun.security.x509.X500Name (in module java.base) because module java.base does not export sun.security.x509 to unnamed module @0x2a139a55
	at InternalApiCall.main(04b-internal-api.java:6)
…
CommonName (via sun.security.x509.X500Name) = CTCache</div>

<p>Đọc hai thông báo lỗi đặt cạnh nhau — chính câu lỗi của JVM đã chỉ đích danh bạn cần cờ nào mà không phải đoán mò:</p>
<table>
<thead><tr><th>Cờ JVM</th><th>Dùng ở giai đoạn</th><th>Nới lỏng quyền gì</th><th>Triệu chứng lỗi báo hiệu bạn đang thiếu cờ này</th></tr></thead>
<tbody>
<tr><td><code>--add-opens M/pkg=TARGET</code></td><td>Chỉ lúc chạy (<code>java</code>)</td><td>Mở gói <code>pkg</code> của module <code>M</code> cho <strong>phản chiếu sâu</strong> (<code>setAccessible(true)</code> vào thành viên <code>private</code>/package).</td><td><code>InaccessibleObjectException: ... module M does not "opens pkg" to ...</code></td></tr>
<tr><td><code>--add-exports M/pkg=TARGET</code></td><td>Cả biên dịch (<code>javac</code>) &amp; lúc chạy (<code>java</code>)</td><td>Xuất gói <code>pkg</code> của module <code>M</code> để <code>import</code> và gọi các kiểu <code>public</code> bình thường.</td><td>Biên dịch: <code>package pkg is not visible</code><br>Lúc chạy: <code>IllegalAccessError: ... module M does not export pkg to ...</code></td></tr>
<tr><td><code>--add-reads M=TARGET</code></td><td>Biên dịch &amp; lúc chạy</td><td>Ép module có tên <code>M</code> đọc được <code>TARGET</code> (kể cả <code>ALL-UNNAMED</code>, hay dùng khi chạy unit test JUnit hộp trắng).</td><td><code>package ... is declared in module ..., but module M does not read it</code></td></tr>
<tr><td><code>--add-modules M1,M2</code></td><td>Biên dịch &amp; lúc chạy</td><td>Nạp thêm module gốc không có trong tập mặc định (vd <code>jdk.incubator.vector</code> hoặc <code>ALL-MODULE-PATH</code>).</td><td><code>ClassNotFoundException</code> hoặc module vắng mặt trong boot layer.</td></tr>
</tbody>
</table>
<p><strong>Đường tắt cho tệp JAR thực thi:</strong> Với các fat JAR chạy bằng <code>java -jar app.jar</code>, thuộc tính manifest <code>Add-Opens: java.base/java.time</code> và <code>Add-Exports: java.base/sun.security.x509</code> sẽ tự áp cho <code>ALL-UNNAMED</code> mà người vận hành không cần gõ cờ dòng lệnh — nhưng hãy nhớ: mỗi dòng <code>--add-opens</code> / <code>--add-exports</code> đều là <strong>nợ kỹ thuật (technical debt)</strong>. Ưu tiên số 1 luôn là nâng thư viện gây lỗi (Jackson, Gson, Lombok, Kryo bản mới), chỉ giữ cờ tạm thời kèm mã ticket theo dõi.</p>

<h3>5. <code>jdeps</code> và <code>jlink</code> (JEP 282): kiểm kê phụ thuộc và dựng runtime gọn 28 MB</h3>
<p>Liên tưởng đời thường: nhét nguyên bộ JDK 331 MB vào từng container Docker microservice chẳng khác nào vác cả một cửa hàng điện nước trong ba lô chỉ vì bạn cần đúng một chiếc tua-vít và cuộn băng keo. Hai công cụ đi sẵn trong JDK phối hợp giải quyết bài toán này: <strong><code>jdeps</code> (Java Dependency Analyzer — công cụ phân tích phụ thuộc)</strong> chụp X-quang các tệp <code>.class</code>/<code>.jar</code> để liệt kê chính xác những module JDK và API nội bộ nào mà mã của bạn chạm tới; sau đó <strong><code>jlink</code> (JEP 282 — trình liên kết Java)</strong> cắt và khâu <em>chỉ đúng</em> các module JDK cần thiết đó (cộng thêm các JAR module của chính bạn và một tệp lệnh khởi chạy riêng nếu muốn) thành một bộ chạy độc lập siêu gọn.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Đóng gói</span><span class="lz-t"><code>javac</code> + <code>jar</code></span><span class="lz-d">Đóng gói các modular JAR thật (nếu muốn liên kết thành ảnh ứng dụng tự chứa) hoặc fat JAR classpath thường (với fat JAR, <code>jlink</code> chỉ dựng JRE gọn, rồi fat JAR vẫn chạy bằng <code>-jar</code>/<code>-cp</code> trên JRE đó).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Soi nội bộ</span><span class="lz-t"><code>jdeps --jdk-internals</code></span><span class="lz-d">Bắt mọi phụ thuộc ẩn vào <code>sun.*</code> hay <code>jdk.internal.*</code> trước khi nâng cấp JDK hoặc đóng container.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Rút gọn</span><span class="lz-t"><code>jdeps --print-module-deps</code></span><span class="lz-d">Tính danh sách module JDK tối thiểu cách nhau bằng dấu phẩy (vd <code>java.base,java.logging</code>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Liên kết</span><span class="lz-t"><code>jlink --add-modules ...</code></span><span class="lz-d">Bỏ thông tin gỡ lỗi, trang hướng dẫn, tệp header và nén với <code>--compress=zip-6</code> thành runtime ~28 MB.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5 · Giao hàng</span><span class="lz-t">Tầng Docker gọn</span><span class="lz-d">Chỉ chép runtime tự dựng + ứng dụng sang ảnh hệ điều hành tối giản (Debian slim hoặc Alpine). Không còn JDK đầy đủ trên production!</span></div>
</div>

<p>Hãy chạy <code>jdeps</code> lên 3 tệp JAR module của CTCache mini và lên tệp <code>InternalApiCall.class</code> từ Demo 4B:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Tóm tắt đồ thị phụ thuộc giữa 3 module</span>
jdeps --module-path mlib -s mlib/ct.cache.cli.jar mlib/ct.cache.memory.jar mlib/ct.cache.api.jar

<span class="tok-comment"># 2. In danh sách module cách nhau bằng dấu phẩy để đưa vào jlink</span>
jdeps --module-path mlib --ignore-missing-deps --print-module-deps mlib/ct.cache.cli.jar

<span class="tok-comment"># 3. Săn các lời gọi API nội bộ JDK + gợi ý thay thế</span>
jdeps --jdk-internals out-encap/InternalApiCall.class

<span class="tok-comment"># 4. Tự sinh tệp khung module-info.java cho JAR cũ</span>
jdeps --generate-module-info gen-mod jars/ct-legacy-util-1.2.3.jar</code></pre>
<div class="out">ct.cache.api -&gt; java.base
ct.cache.cli -&gt; ct.cache.api
ct.cache.cli -&gt; java.base
ct.cache.cli -&gt; java.logging
ct.cache.memory -&gt; ct.cache.api
ct.cache.memory -&gt; java.base
…
ct.cache.api,java.base,java.logging
…
InternalApiCall.class -&gt; java.base
   InternalApiCall                                    -&gt; sun.security.x509.X500Name                         JDK internal API (java.base)

Warning: JDK internal APIs are unsupported and private to JDK implementation that are
subject to be removed or changed incompatibly and could break your application.
Please modify your code to eliminate dependence on any JDK internal APIs.
…
JDK Internal API                         Suggested Replacement
----------------                         ---------------------
sun.security.x509.X500Name               Use javax.security.auth.x500.X500Principal @since 1.4
…
module ct.legacy.util {
    exports com.ct.legacy;

}</div>
<p>Nhìn cách <code>jdeps --jdk-internals</code> giúp việc sửa mã nhanh cỡ nào: nó không chỉ hét lên "lỗi", mà chỉ thẳng lớp nội bộ <code>sun.security.x509.X500Name</code> kèm phương án thay thế chính chuẩn của Java: <code>Use javax.security.auth.x500.X500Principal @since 1.4</code>!</p>

<p>Lưu ý một nguyên tắc quan trọng của <code>jlink</code>: nó <strong>chỉ liên kết các module tường minh</strong> và từ chối mọi JAR thường (automatic module) trên <code>--module-path</code> — nghĩa là fat JAR Spring Boot <em>không thể</em> đi trực tiếp vào ảnh <code>jlink</code>. Thực tế trên JDK 21.0.9 bạn chọn một trong <strong>hai</strong> cách: (a) dựng một <strong>custom JRE rút gọn</strong> chỉ chứa các module JDK cần thiết, rồi chạy fat JAR trên JRE đó bằng <code>./bin/java -jar app.jar</code> (bên dưới ta dựng JRE minh hoạ 2 module <code>java.base,java.logging</code>; với Spring Boot thật bạn cần đưa đủ danh sách module JDK mà <code>jdeps</code> tính ra như <code>java.sql</code>, <code>java.naming</code>, <code>java.xml</code>, <code>java.instrument</code>…), hoặc (b) khi <em>tất cả</em> JAR ứng dụng và thư viện đều là modular JAR thật có <code>module-info.class</code>, dựng <strong>ảnh ứng dụng modular tự chứa</strong> kèm lệnh chạy riêng <code>bin/ctcache</code>. Hãy chạy cả hai và đo dung lượng thật trên đĩa:</p>
<pre><code class="language-bash"><span class="tok-comment"># Cách A: Dựng custom JRE tối giản minh hoạ (chỉ java.base,java.logging — với Spring Boot thật</span>
<span class="tok-comment"># cần danh sách module JDK từ jdeps như java.sql, java.naming, java.xml..., rồi chạy fat JAR bằng -jar / -cp)</span>
jlink --add-modules java.base,java.logging &#92;
      --strip-debug --no-man-pages --no-header-files --compress=zip-6 &#92;
      --output jlink-jre-min

<span class="tok-comment"># Cách B: Ảnh ứng dụng modular tự chứa kèm ./bin/ctcache (yêu cầu MỌI JAR đều là modular JAR thật)</span>
jlink --module-path "&#36;JDK_HOME/jmods:mlib" &#92;
      --add-modules ct.cache.cli,ct.cache.memory &#92;
      --launcher ctcache=ct.cache.cli/ct.cache.cli.Main &#92;
      --strip-debug --no-man-pages --no-header-files --compress=zip-6 &#92;
      --output jlink-ctcache

./jlink-ctcache/bin/ctcache
./jlink-ctcache/bin/java --list-modules
./jlink-ctcache/bin/java --describe-module java.naming</code></pre>
<div class="out">=== CTCache Modular App ===
Main module     = ct.cache.cli (isNamed=true)
Boot layer size = 5 modules
Provider        = InMemoryStore (module=ct.cache.memory)
GET session     = active-jwt
Key fingerprint = sha256:internal
…
INFO: CTCache ready
Reflect CacheEntry.version (opens) = 1
Reflect InternalSigningKey bi chan -&gt; Unable to make field private final java.lang.String ct.cache.internal.InternalSigningKey.secret accessible: module ct.cache.api does not "opens ct.cache.internal" to module ct.cache.cli
…
ct.cache.api
ct.cache.cli
ct.cache.memory
java.base@21.0.9
java.logging@21.0.9
…
java.naming not found
…
Full JDK 21.0.9   : 331M
jlink minimal JRE : 28M
jlink ctcache app : 28M</div>
<p><em>(Đo trên máy soạn: JDK 21.0.9 OpenJDK Homebrew, macOS arm64, 10 lõi — dung lượng trên Linux x86_64/arm64 sẽ hơi khác, thường vào khoảng 30–45 MB tuỳ số module và mức nén.)</em> Hãy nhìn con số đo thật: từ <strong>331 MB rút xuống còn 28 MB</strong>, và số module nạp vào boot layer giảm từ <strong>48 module</strong> (chạy modular bằng JDK đầy đủ) / <strong>62 module</strong> (chạy classpath) xuống chỉ còn đúng <strong>5 module</strong>! Lưu ý thêm: trên JDK 21, cú pháp <code>--compress=zip-6</code> (mức <code>zip-0</code>..<code>zip-9</code>) thay thế cho cú pháp số cũ <code>--compress=2</code> đã bị đánh dấu lỗi thời.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin tuyệt đối vào <code>jdeps --print-module-deps</code> rồi làm hỏng HTTPS hoặc <code>ServiceLoader</code> trên production!</strong> Hãy nhìn lại dòng output của <code>jdeps --print-module-deps mlib/ct.cache.cli.jar</code> ở trên: nó in <code>ct.cache.api,java.base,java.logging</code> — hoàn toàn <strong>KHÔNG</strong> nhắc tới <code>ct.cache.memory</code>! Lý do: <code>jdeps</code> chỉ phân tích <em>tĩnh</em> trên bytecode, nó không thể thấy các nhà cung cấp dịch vụ (service provider) được tìm động lúc chạy bằng <code>ServiceLoader</code> hay reflection. Chính cái bẫy này rất hay đánh gục backend thật: ứng dụng gọi HTTPS chạy ngon lành ở máy dev có đủ JDK, nhưng lên container <code>jlink</code> thì lỗi bắt tay TLS vì thiếu <code>jdk.crypto.ec</code> (provider mã hoá đường cong elliptic cho HTTPS) hoặc thiếu <code>jdk.charsets</code> / <code>jdk.localedata</code>. Lưu ý quan trọng: lời khuyên thêm <code>jdk.crypto.ec</code> chỉ <strong>đúng với JDK ≤ 21</strong>; từ <strong>JDK 22</strong> module <code>jdk.crypto.ec</code> không còn nữa vì đã được gộp thẳng vào <code>java.base</code> — hãy luôn kiểm tra trên đúng bản JDK mục tiêu bằng <code>java --list-modules</code>. Để dò các dịch vụ động như HTTPS hay bộ mã ký tự mà không bỏ sót, bạn có thể dùng <code>jlink --suggest-providers</code> (để xem module nào cung cấp dịch vụ cần thiết rồi chỉ thêm đúng module đó) hoặc cân nhắc <code>--bind-services</code> rồi kiểm lại dung lượng — và luôn chạy toàn bộ bộ test tích hợp ngay bên trong đúng ảnh <code>jlink</code> đó trước khi phát hành.</p></div>

<h3>6. Góc bảo mật &amp; kẻ xấu: đóng gói mạnh và <code>jlink</code> thu hẹp bề mặt tấn công thế nào</h3>
<div class="callout warn"><p><strong>JPMS + <code>jlink</code> thật sự bảo vệ được gì — và KHÔNG thay thế được gì:</strong></p>
<ul>
<li><strong>Cản các chuỗi gadget dựa vào lớp nội bộ (nhưng không thay cho bộ lọc deserialization):</strong> Đóng gói mạnh (JEP 396/403) chỉ chặn các gói không <code>exports</code>/<code>opens</code> — phản chiếu vào API <code>public</code> vẫn chạy bình thường, nên các gadget gọi API công khai (như <code>InvokerTransformer</code> gọi <code>Runtime.exec</code> trong chuỗi Apache Commons Collections 2015) không bị JPMS ngăn lại. Tuy vậy, một số chuỗi gadget dựa vào lớp nội bộ hoặc trường <code>private</code> trong gói không mở (ví dụ các chuỗi dựa vào <code>TemplatesImpl</code> hay sửa trường nội bộ của <code>java.base</code>) bị cản từ JDK 16+ — đó vẫn là lý do không nên rải bừa <code>--add-opens java.base/java.lang=ALL-UNNAMED</code>. Quan trọng nhất: JPMS <strong>không thay cho việc lọc deserialization (<code>ObjectInputFilter</code>, JEP 290/415) và vá thư viện</strong>.</li>
<li><strong>Xoá sổ bề mặt tấn công thừa bằng <code>jlink</code> (phòng thủ theo chiều sâu):</strong> Nhớ sự cố <strong>Log4Shell (CVE-2021-44228, tháng 12/2021)</strong>, khi một chuỗi độc hại trong dòng log kích hoạt truy vấn JNDI từ xa (<code>javax.naming.InitialContext</code>)? Log4Shell <em>không</em> phải chuyện đóng gói mạnh (JNDI là API công khai được <code>java.naming</code> export). Nhưng hãy nhìn lại output Demo 5 trên ảnh 28 MB <code>jlink-ctcache</code>: <code>./jlink-ctcache/bin/java --describe-module java.naming</code> trả về <strong><code>java.naming not found</code></strong>. Nếu microservice của bạn không cần LDAP/JNDI, trình biên dịch tại chỗ (<code>java.compiler</code>), bộ thực thi kịch bản (<code>java.scripting</code>) hay giao diện desktop (<code>java.desktop</code>), việc loại chúng khỏi runtime bằng <code>jlink</code> đồng nghĩa các lớp đó không hề tồn tại trên đĩa container. Khi chạy Log4j, việc thiếu <code>java.naming</code> chỉ là <strong>lớp phòng thủ chiều sâu (defense-in-depth)</strong> — nguyên tắc số 1 vẫn luôn là vá phiên bản thư viện kịp thời.</li>
</ul></div>

<h3>7. So sánh JPMS với Node.js (dành cho người chuyên backend JS/TS)</h3>
<p>Nếu bạn quen <a href="/courses/nodejs">Node.js</a> (như tự vận hành Next.js + Express trên VPS), hầu hết ý tưởng của JPMS đều có điểm tương ứng rõ rệt — kèm vài khác biệt rất đáng nhớ lúc chạy:</p>
<table>
<thead><tr><th>Khía cạnh</th><th>Node.js (ESM &amp; npm)</th><th>Java (JPMS &amp; JDK 21)</th></tr></thead>
<tbody>
<tr><td><strong>Tệp mô tả module</strong></td><td><code>package.json</code> (<code>"type": "module"</code>, <code>"dependencies"</code>, <code>"exports"</code>).</td><td><code>module-info.java</code> biên dịch thành <code>module-info.class</code> (<code>requires</code>, <code>exports</code>, <code>opens</code>).</td></tr>
<tr><td><strong>Giấu tệp nội bộ</strong></td><td>Trường <code>"exports"</code> (subpath map) trong <code>package.json</code> chặn import sâu kiểu <code>pkg/dist/internal.js</code> ở bộ phân giải ESM của Node.</td><td>Đóng gói mạnh chặn cả <code>import</code> lúc biên dịch lẫn phản chiếu sâu lúc chạy (<code>setAccessible</code>) vào gói không export/open.</td></tr>
<tr><td><strong>Hỗn loạn phẳng vs đồ thị chặt</strong></td><td>Trước đây cơ chế nâng phẳng (hoisting) của <code>node_modules</code> cho phép "phụ thuộc ma" (import gói chưa hề khai báo trong <code>package.json</code>); <code>pnpm</code> sửa việc này bằng symlink chặt.</td><td>Classpath (<code>-cp</code>) cho phép dùng lẫn thư viện bắc cầu; <code>--module-path</code> ép <code>requires</code> chặt chẽ nên không thể vô tình phụ thuộc thư viện gián tiếp nếu không có <code>requires transitive</code>.</td></tr>
<tr><td><strong>Thu gọn gói phát hành</strong></td><td>Tree-shaking / bundler (esbuild, webpack, Next.js standalone) tỉa bớt mã JS thừa, còn bản thân tệp nhị phân Node.js vẫn giữ nguyên cả khối.</td><td><code>jlink</code> cắt tỉa thẳng các <strong>module nền tảng của chính JDK</strong> (331 MB → 28 MB), kèm luôn module ứng dụng nếu bạn viết theo kiểu modular.</td></tr>
<tr><td><strong>Quản lý phiên bản</strong></td><td><code>package.json</code> ghi rõ dải semver (<code>^4.18.2</code>).</td><td>JPMS cố ý <strong>KHÔNG làm phân giải phiên bản</strong> (Maven/Gradle lo chọn phiên bản lúc build; JPMS chỉ kiểm tra sự hiện diện và đóng gói của module).</td></tr>
</tbody>
</table>

<h3>8. Ở công ty làm thế nào</h3>
<div class="note-ct"><p><strong>Thực tế ở công ty outsourcing, công ty sản phẩm &amp; dự án CTCache của bạn:</strong></p>
<ul>
<li><strong>Đội Spring Boot có viết <code>module-info.java</code> không?</strong> Ngoài đời, đại đa số dự án Spring Boot doanh nghiệp vẫn chạy trên <strong>classpath (unnamed module)</strong> vì cơ chế quét lớp, tạo proxy AOP và hơn 100 thư viện phụ thuộc bắc cầu của Spring (một số thư viện cũ vẫn thiếu mô tả sạch hoặc còn vướng split package) vận hành êm ái hơn nhiều trên classpath. Nơi các đội thật sự viết <code>module-info.java</code> là: thư viện/SDK nội bộ dùng chung giữa nhiều đội (ngăn người dùng buộc chặt vào lớp phụ trợ nội bộ), ứng dụng desktop JavaFX hoặc công cụ CLI phân phối bằng <code>jlink</code>/<code>jpackage</code>, và các engine nền tảng cốt lõi.</li>
<li><strong>Bạn KHÔNG cần viết <code>module-info.java</code> mới dựng được custom JRE gọn bằng <code>jdeps</code> + <code>jlink</code> trong Docker!</strong> Vì <code>jlink</code> chỉ liên kết module tường minh và từ chối automatic module, fat JAR Spring Boot không đi trực tiếp vào ảnh <code>jlink</code> được. Thay vào đó, trong Dockerfile nhiều tầng (multi-stage — xem thêm <a href="/courses/spring-boot/learn?lessonSlug=sb-17-1-dockerfile-spring">Spring Boot — 17.1 Dockerfile</a> và <a href="/courses/docker">Docker</a>), các đội giải nén fat JAR ở tầng build, chạy <code>jdeps --ignore-missing-deps --print-module-deps</code> để tính danh sách module JDK cần dùng, cộng thêm các module dịch vụ động (như <code>jdk.crypto.ec</code> — đúng với JDK ≤ 21; từ JDK 22 đã gộp vào <code>java.base</code>, kiểm bằng <code>java --list-modules</code>), dùng <code>jlink</code> dựng một custom JRE gọn, rồi copy custom JRE + fat JAR sang tầng runtime và chạy fat JAR bằng <code>java -jar</code> (hoặc <code>-cp</code>) trên JRE đó.</li>
<li><strong>Quản lý cờ <code>--add-opens</code> chuẩn kỹ sư có kinh nghiệm:</strong> Không bao giờ ném bừa các cờ <code>--add-opens</code> vào tập lệnh khởi động mà không ghi nguồn gốc. Gom toàn bộ vào một chỗ duy nhất (<code>ENTRYPOINT</code> trong Dockerfile hoặc <code>JAVA_TOOL_OPTIONS</code>), chú thích rõ tên thư viện + phiên bản đòi cờ đó (vd <code># can cho kryo 4.0.2 — go sau ticket PLAT-412 nang len 5.x</code>), và cài bước CI chặn merge nếu <code>jdeps --jdk-internals</code> phát hiện lời gọi API nội bộ JDK mới trong mã của nhóm.</li>
<li><strong>Nối sang dự án CTCache:</strong> Ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-4-lab">Lab 7.4 (Mốc dự án 7)</a> và <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-1-ctcache-de-bai">dự án cuối khoá CTCache</a>, bạn sẽ chia module sạch sẽ cho bộ máy cache, soi phụ thuộc bằng <code>jdeps</code> và đóng gói runtime rút gọn bằng <code>jlink</code>.</li>
</ul></div>

<h3>9. Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Fresher / Thực tập] "Trước Java 9, đánh dấu lớp <code>public</code> nghĩa là mọi lớp trong dự án đều dùng được. Trên Java 17/21 điều đó còn đúng không?"</strong>
  <ul>
  <li><strong>Câu trả lời mẫu:</strong> Không còn đúng hoàn toàn. Với hệ thống module JPMS (JEP 261), <code>public</code> chỉ giúp lớp nhìn thấy bên trong chính module chứa nó. Muốn module khác gọi được lúc biên dịch và lúc chạy, tệp <code>module-info.java</code> của module sở hữu bắt buộc phải khai báo <code>exports</code> gói đó.</li>
  <li><strong>Câu đào sâu "vì sao":</strong> <em>"Vì sao đội ngũ JDK phải làm cả hệ thống module phức tạp thay vì chỉ khuyến cáo lập trình viên đừng gọi <code>sun.*</code>?"</em> — Vì lời khuyến cáo đã thất bại suốt 20 năm: nhiều framework lớn vẫn phụ thuộc vào <code>sun.*</code> và trường <code>private</code> của <code>java.*</code>, trói tay đội JDK không thể tối ưu hay tái cấu trúc phần ruột (như Compact Strings hay bộ mã hoá bảo mật) mà không làm vỡ ứng dụng người dùng.</li>
  <li><strong>Lỗi hay gặp:</strong> Nhầm mức truy cập package-private (mặc định trong gói) với đóng gói cấp module, hoặc tưởng <code>module-info.java</code> thay thế Maven/Gradle quản lý phiên bản thư viện.</li>
  </ul>
</li>
<li><strong>[Fresher / 1 năm] "Phân biệt chính xác <code>exports</code> với <code>opens</code> trong <code>module-info.java</code> — và <code>--add-exports</code> với <code>--add-opens</code> trên dòng lệnh."</strong>
  <ul>
  <li><strong>Câu trả lời mẫu:</strong> <code>exports</code> (và <code>--add-exports</code>) mở các kiểu <strong><code>public</code></strong> trong gói cho mã khác dùng bình thường lúc biên dịch và lúc chạy, nhưng vẫn cấm phản chiếu sâu (<code>setAccessible(true)</code> vào trường/hàm <code>private</code>). <code>opens</code> (và <code>--add-opens</code>) cấp quyền <strong>phản chiếu sâu lúc chạy</strong> lên mọi thành viên (kể cả <code>private</code>) nhưng không mở quyền <code>import</code> lúc biên dịch. Các framework như Hibernate, Jackson hay Spring khi tiêm trường cần <code>opens</code> / <code>--add-opens</code>.</li>
  <li><strong>Câu đào sâu "vì sao":</strong> <em>"Vì sao <code>javac</code> có cờ <code>--add-exports</code> nhưng không có cờ <code>--add-opens</code>?"</em> — Vì <code>opens</code> chỉ tác động tới reflection lúc chạy, hoàn toàn không ảnh hưởng việc kiểm tra tên kiểu lúc biên dịch; tầm nhìn lúc biên dịch chỉ do <code>exports</code> / <code>--add-exports</code> quyết định.</li>
  <li><strong>Lỗi hay gặp:</strong> Truyền <code>--add-exports java.base/java.time=ALL-UNNAMED</code> khi stack trace ghi rõ <code>InaccessibleObjectException: module java.base does not "opens java.time"</code> (như Demo 4A đã chứng minh, <code>--add-exports</code> không sửa được lỗi đó!).</li>
  </ul>
</li>
<li><strong>[1–2 năm] "Nâng một dịch vụ cũ từ Java 11 lên Java 17/21 thì lúc khởi động nổ <code>InaccessibleObjectException</code>. Đồng đội bảo thêm <code>--illegal-access=permit</code> cho nhanh. Vì sao cách đó thất bại, và xử lý thế nào mới đúng?"</strong>
  <ul>
  <li><strong>Câu trả lời mẫu:</strong> <code>--illegal-access=permit</code> là cờ chuyển tiếp tạm thời ở JDK 9–16. <strong>JEP 396 (JDK 16)</strong> đảo mặc định sang chặn, và <strong>JEP 403 (JDK 17)</strong> gỡ hẳn <code>--illegal-access</code> — trên JDK 17/21 JVM chỉ in cảnh báo rồi lờ đi. Cách xử lý đúng: (1) đọc stack trace xác định đích danh thư viện nào đang phản chiếu trái phép, (2) nâng thư viện đó lên bản hỗ trợ JDK 17/21 dùng API công khai, và (3) chỉ khi bị kẹt chưa nâng ngay được mới thêm đúng một cờ <code>--add-opens &lt;module&gt;/&lt;pkg&gt;=ALL-UNNAMED</code> hẹp nhất, ghi chú rõ như nợ kỹ thuật có ticket gỡ bỏ.</li>
  <li><strong>Câu đào sâu "vì sao":</strong> <em>"Vì sao cùng một tệp WAR/JAR chạy trên Tomcat 9 với JDK 17 thì qua, nhưng đem ra chạy bằng <code>java -jar</code> trần lại chết vì <code>InaccessibleObjectException</code>?"</em> — Vì script khởi động của Tomcat tự chèn sẵn vài cờ <code>--add-opens</code> qua biến <code>JDK_JAVA_OPTIONS</code> (phục vụ việc dọn rò rỉ classloader của chính Tomcat); chạy <code>java -jar</code> trần không có các cờ đó.</li>
  <li><strong>Lỗi hay gặp:</strong> Chép cả chục cờ <code>--add-opens</code> trên mạng dán vào script mà không biết thư viện nào thật sự cần hay có bản mới để nâng chưa.</li>
  </ul>
</li>
<li><strong>[2–3 năm] "Giải thích sự khác nhau giữa classpath và module path, bao gồm unnamed module, automatic module, và vì sao split package bị cấm trên module path."</strong>
  <ul>
  <li><strong>Câu trả lời mẫu:</strong> Mọi thứ đặt trên <code>-cp</code> đều rơi vào <strong>unnamed module</strong> duy nhất của classloader (<code>ClassLoader.unnamedModule</code>), đọc được mọi module JDK gốc và mở hết gói cho nhau — giúp tương thích ngược. Trên <code>--module-path</code>, JAR có <code>module-info.class</code> thành <strong>module có tên tường minh</strong> (chỉ đọc <code>requires</code>, không đọc được unnamed module), còn JAR thường thành <strong>automatic module</strong> (suy tên từ <code>Automatic-Module-Name</code> hoặc tên tệp, bắc cầu giữa module có tên và unnamed module). Split package (hai module cùng chứa lớp thuộc chung một gói) bị chặn trực tiếp ở hai chỗ: <code>javac</code> từ chối lúc biên dịch (<code>reads package ... from both ...</code>) và JVM từ chối lúc dựng tầng module khi khởi động (<code>LayerInstantiationException: Package ... in both module ...</code>), vì JPMS yêu cầu mỗi tên gói trong một layer/classloader chỉ thuộc về duy nhất một module.</li>
  <li><strong>Câu đào sâu "vì sao":</strong> <em>"Một module có tên tường minh có thể phụ thuộc vào một lớp đang nằm trên classpath không?"</em> — Không thể khai báo trực tiếp trong <code>module-info.java</code> (vì unnamed module không có tên để ghi sau <code>requires</code>). Để di trú từng phần, bạn chuyển JAR đó lên <code>--module-path</code> thành automatic module, hoặc dùng <code>--add-reads my.mod=ALL-UNNAMED</code> trong ngữ cảnh test/di trú.</li>
  <li><strong>Lỗi hay gặp:</strong> Đặt một modular JAR lên <code>-cp</code> rồi tưởng JVM vẫn kiểm tra <code>module-info.class</code> của nó (trên <code>-cp</code>, <code>module-info.class</code> bị bỏ qua hoàn toàn!).</li>
  </ul>
</li>
<li><strong>[3–4 năm] "Phần lớn dịch vụ Spring Boot không viết <code>module-info.java</code>. Vậy JPMS còn giá trị gì ở kiến trúc production không — và có bẫy nào khi dựng ảnh Docker gọn bằng <code>jdeps</code> và <code>jlink</code>?"</strong>
  <ul>
  <li><strong>Câu trả lời mẫu:</strong> Rất giá trị ở ba điểm lớn: (1) <strong>đóng gói mạnh</strong> giữ kỷ luật phụ thuộc sạch và bảo vệ các gói nội bộ không mở của JDK; (2) <strong><code>jdeps --jdk-internals</code></strong> làm cổng kiểm tự động trên CI trước khi nâng bản JDK; và (3) dù <strong><code>jlink</code> (JEP 282)</strong> chỉ liên kết các module tường minh và từ chối automatic module (fat JAR không đi vào ảnh ứng dụng tự chứa được trừ khi mọi phụ thuộc đều là modular JAR thật), với Spring Boot ta vẫn dùng <code>jdeps</code> tính danh sách module JDK, dùng <code>jlink</code> dựng custom JRE gọn (~30–50 MB thay vì ~330 MB), rồi chạy fat JAR bằng <code>-jar</code> hoặc <code>-cp</code> trên JRE đó — giảm thời gian kéo ảnh container, dung lượng đĩa và thu hẹp bề mặt tấn công thừa (loại bỏ <code>java.naming</code> / JNDI, <code>java.desktop</code>, <code>java.compiler</code>). Bẫy số 1 của <code>jdeps</code> + <code>jlink</code> là <code>jdeps</code> chỉ phân tích tĩnh: nó bỏ sót các module nạp động qua <code>ServiceLoader</code> hoặc reflection — ví dụ <code>jdk.crypto.ec</code> cho HTTPS trên JDK ≤ 21 (từ JDK 22 đã gộp vào <code>java.base</code>, kiểm bằng <code>java --list-modules</code>), <code>jdk.localedata</code> hoặc các module SPI tự viết. Cần kiểm bằng <code>jlink --suggest-providers</code> (hoặc cân nhắc <code>--bind-services</code>) và chạy test tích hợp ngay bên trong đúng ảnh <code>jlink</code> cuối cùng.</li>
  <li><strong>Câu đào sâu "vì sao":</strong> <em>"Vì sao JPMS không hỗ trợ ghi dải phiên bản kiểu Maven như <code>requires foo @ 2.1+</code>?"</em> — Đó là quyết định thiết kế có chủ đích (Non-Goal của JEP 261): công cụ build (Maven/Gradle) đã làm việc giải đồ thị phiên bản lúc build, và việc cho hai phiên bản của cùng một module tồn tại trong cùng một classloader/layer sẽ phá vỡ định danh kiểu trừ khi tách thành các <code>ModuleLayer</code> riêng.</li>
  <li><strong>Lỗi hay gặp:</strong> Hoặc tưởng <code>jlink</code> gộp thẳng được fat JAR Spring Boot vào ảnh như một module, hoặc ngược lại tưởng phải viết lại cả 150 thư viện thành named module mới dựng được custom JRE để chạy <code>java -jar</code>.</li>
  </ul>
</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>01-kham-pha-jdk-modules.java</code> và <code>java --describe-module java.sql</code>. Ghi lại số module trong <code>ModuleFinder.ofSystem()</code> so với <code>ModuleLayer.boot()</code>, và kiểm tra xem <code>java.sql</code> khai báo <code>requires transitive</code> tới những module nào.</li>
<li>Biên dịch và chạy ứng dụng CTCache 3 module trong <code>mods/</code>. Sau đó tạm xoá dòng <code>opens ct.cache.memory.model to ct.cache.cli;</code> trong <code>mods/ct.cache.memory/module-info.java</code>, biên dịch lại và quan sát đúng lỗi <code>InaccessibleObjectException</code>. Khôi phục dòng đó, hoặc thử mở tạm từ dòng lệnh bằng <code>--add-opens ct.cache.memory/ct.cache.memory.model=ct.cache.cli</code> mà không sửa mã nguồn!</li>
<li>Chạy <code>04a-deep-reflect.java</code> với <code>--add-exports</code> rồi đổi sang <code>--add-opens</code> để tự mắt thấy vì sao chỉ <code>--add-opens</code> đọc được <code>LocalDate.year</code>. Tiếp theo, sửa <code>04b-internal-api.java</code> theo đúng gợi ý của <code>jdeps --jdk-internals</code> (dùng <code>javax.security.auth.x500.X500Principal</code>) và kiểm tra lại để <code>jdeps --jdk-internals</code> không còn bất kỳ cảnh báo nào.</li>
<li>Dựng ảnh CTCache gọn bằng <code>jlink</code> (Demo 5), chạy <code>./jlink-ctcache/bin/ctcache</code>, đo <code>du -sh</code> so với JDK đầy đủ, rồi thử dựng lại mà <em>bỏ quên</em> <code>ct.cache.memory</code> khỏi <code>--add-modules</code> để tái hiện tận tay bẫy <code>jdeps</code> tĩnh / <code>ServiceLoader</code>!</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn đã (a) mở khoá được trường <code>CacheEntry.version</code> bằng cờ dòng lệnh <code>--add-opens</code>, (b) làm sạch hoàn toàn cảnh báo <code>jdeps --jdk-internals</code> trên <code>04b-internal-api.java</code>, và (c) chạy <code>./jlink-ctcache/bin/ctcache</code> hiện đúng <code>Boot layer size = 5 modules</code> với dung lượng runtime dưới 40 MB.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">JPMS (Hệ thống module nền tảng Java)</span><span class="v">Hệ thống module ra mắt ở Java 9 (JEP 261/200) mang lại cấu hình tin cậy lúc khởi động và đóng gói mạnh ở tầng trên package.</span></div>
<div class="kv"><span class="k">Module Descriptor (Tệp mô tả <code>module-info.java</code>)</span><span class="v">Khai báo biên dịch thành <code>module-info.class</code> (<code>ACC_MODULE</code>) quy định <code>requires</code>, <code>exports</code>, <code>opens</code>, <code>uses</code> và <code>provides</code>.</span></div>
<div class="kv"><span class="k">Strong Encapsulation (Đóng gói mạnh — JEP 396/403)</span><span class="v">Cơ chế bật mặc định từ JDK 16/17 chặn cả truy cập biên dịch lẫn phản chiếu sâu vào các gói nội bộ không export/open.</span></div>
<div class="kv"><span class="k">Unnamed Module (Module không tên)</span><span class="v">Module mặc định gắn với mỗi <code>ClassLoader</code> (<code>ClassLoader.unnamedModule</code>) chứa toàn bộ lớp nạp từ <code>-cp</code> (classpath).</span></div>
<div class="kv"><span class="k">Automatic Module (Module tự động)</span><span class="v">Tệp JAR thường không có <code>module-info.class</code> khi đặt lên <code>--module-path</code>; đọc được mọi module (kể cả unnamed) để bắc cầu di trú.</span></div>
<div class="kv"><span class="k">Split Package (Gói bị xẻ đôi)</span><span class="v">Tình trạng hai module khác nhau cùng khai báo lớp trong chung một tên gói — chạy được trên classpath nhưng bị cấm tuyệt đối trên module path.</span></div>
<div class="kv"><span class="k"><code>jdeps</code> &amp; <code>jlink</code> (Phân tích phụ thuộc &amp; Trình liên kết — JEP 282)</span><span class="v">Cặp công cụ dòng lệnh JDK giúp soi phụ thuộc/API nội bộ (<code>jdeps</code>) và ghép bộ chạy rút gọn độc lập (<code>jlink</code>).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Java 9 thay tệp nguyên khối <code>rt.jar</code> bằng hệ thống module đặt gốc tại <code>java.base</code> (69 module trong JDK 21), đem lại cấu hình tin cậy lúc khởi động và đóng gói mạnh ở tầng trên package.</li>
<li>Trong <code>module-info.java</code>, <code>exports</code> mở API <code>public</code> lúc biên dịch và lúc chạy (không mở phản chiếu <code>private</code>), <code>opens</code> mở phản chiếu sâu lúc chạy (không cho <code>import</code> lúc biên dịch), còn <code>uses</code>/<code>provides ... with</code> tách rời cài đặt qua <code>ServiceLoader</code>.</li>
<li>Classpath (<code>-cp</code>) gom mọi lớp vào <code>unnamedModule</code> và bỏ qua <code>module-info.class</code>; module path (<code>--module-path</code>) ép <code>requires</code> tường minh, biến JAR cũ thành automatic module và chặn đứng split package (<code>LayerInstantiationException</code>).</li>
<li>Đóng gói mạnh bật mặc định từ JDK 16 (JEP 396) và gỡ hẳn <code>--illegal-access</code> từ JDK 17 (JEP 403); dùng <code>--add-opens</code> cho lỗi phản chiếu sâu (<code>InaccessibleObjectException</code>) và <code>--add-exports</code> cho API nội bộ chưa export (<code>IllegalAccessError</code>) — luôn xem là nợ kỹ thuật tạm thời trong lúc nâng thư viện.</li>
<li>Kể cả khi dự án Spring Boot vẫn chạy trên classpath không viết <code>module-info.java</code>, kết hợp <code>jdeps --jdk-internals</code> / <code>--print-module-deps</code> với <code>jlink</code> vẫn giúp dựng custom JRE gọn (vd từ 331 MB xuống ~28 MB ở JRE tối giản) để chạy fat JAR bằng <code>-jar</code>/<code>-cp</code> và loại bỏ bề mặt tấn công thừa như <code>java.naming</code> (JNDI).</li>
<li>Luôn kiểm tra và bổ sung các module dịch vụ nạp động (như <code>jdk.crypto.ec</code> cho TLS trên JDK ≤ 21 — từ JDK 22 đã gộp vào <code>java.base</code> — hoặc module <code>ServiceLoader</code> tự viết) bằng <code>jlink --suggest-providers</code> hoặc <code>--bind-services</code>, vì phân tích tĩnh của <code>jdeps</code> không nhìn thấy chúng.</li>
</ul>

<a class="link-card" href="https://openjdk.org/jeps/261" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">JEP 261 — Module System</span><span class="lc-sub">Đặc tả gốc về cú pháp module-info, classpath vs module path, automatic module và các cờ --add-opens/--add-exports.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/403" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">JEP 403 — Strongly Encapsulate JDK Internals (JDK 17)</span><span class="lc-sub">Giải thích vì sao --illegal-access bị gỡ ở JDK 17, những API nội bộ trọng yếu nào tạm giữ ở jdk.unsupported (như sun.misc.Unsafe) và hướng di trú.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/282" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">JEP 282 — jlink: The Java Linker</span><span class="lc-sub">Thiết kế và các plugin giúp ghép custom JRE tối giản cùng ảnh ứng dụng modular độc lập.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Java SE 21 Tool Reference — lệnh java</span><span class="lc-sub">Tài liệu chính thức các cờ --module-path, --add-modules, --add-exports, --add-opens, --add-reads và --describe-module.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jvms/se21/html/jvms-4.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">JVMS SE 21 — Chương 4: The class File Format</span><span class="lc-sub">Đặc tả nhị phân chính xác của module-info.class (ACC_MODULE 0x8000) và thuộc tính Module đã soi bằng javap -v.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.3 — Upgrading a real project from Java 8 to 17, 21 and 25: what breaks and how to plan it|||7.3 — Nâng cấp dự án thật từ Java 8 lên 17, 21 và 25: cái gì vỡ và lập kế hoạch thế nào",
      slug: "jvc-7-3-nang-cap-java",
      type: "LESSON",
      isFreePreview: true,
      description: "Hướng dẫn nâng cấp dự án Java từ 8 lên 17, 21 và 25 ở cả tầng biên dịch lẫn tầng runtime JVM: cờ -XX bị gỡ (CMS, BiasedLocking, MaxPermSize), quét mã cũ bằng jdeprscan và jdeps, Security Manager (JEP 411/486) và Finalization (JEP 421) so với Cleaner, lộ trình Integrity by Default (JEP 451/498/500), Multi-Release JAR (JEP 238) và kế hoạch nâng cấp đa JDK có kiểm thử.",
      // tiêu đề Gemini đề xuất (chưa dùng): 7.3 — Upgrading a real project: Java 8 to 17, 21 and 25 — what breaks and how to plan|||7.3 — Nâng cấp dự án thật từ Java 8 lên 17, 21 và 25: cái gì vỡ và lập kế hoạch thế nào
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.3 · Upgrading Java 8 → 17 → 21 → 25</span>
<h2>Upgrading a real project from Java 8 to 17, 21, and 25: what breaks at compile time, what breaks at runtime, and how to plan it with tests</h2>
<p class="lead">Getting a legacy Java 8 repository to compile on JDK 17 or 21 is only half the battle. In production, upgrades usually fail at the <strong>JVM runtime layer</strong>: a Docker container refuses to boot because of a removed <code>-XX</code> flag like <code>-XX:+UseConcMarkSweepGC</code>, a third-party library triggers <code>UnsupportedOperationException</code> on <code>SecurityManager</code> or <code>Thread.stop()</code>, a resource leaks silently once finalization is disabled, or a reflection/<code>Unsafe</code>/agent warning turns into a hard error on JDK 24–26. This lesson gives you the runtime-focused upgrade playbook from Java 8 → 17 → 21 → 25 (and previews 26/27), backed by real runs on JDK 21: auditing with <code>jdeprscan</code> and <code>jdeps</code>, replacing <code>finalize()</code> with <code>Cleaner</code>, navigating <strong>Integrity by Default</strong> (JEP 451, 486, 498, 500), shipping <strong>Multi-Release JARs</strong> (JEP 238), and executing a tested multi-JDK rollout plan.</p>

<h3>What you will be able to do</h3>
<ul>
<li>Separate the three independent levers of a Java upgrade — <strong>build JDK</strong>, <strong>bytecode target (<code>--release</code>)</strong>, and <strong>runtime JVM (plus <code>-XX</code> flags)</strong> — and explain why Java EE removal (JEP 320), <code>javax</code> → <code>jakarta</code>, and strong encapsulation (JEP 396/403) hit different layers.</li>
<li>Audit startup scripts and Dockerfiles against the HotSpot VM option lifecycle (<code>Deprecated</code> → <code>Obsolete</code> → <code>Expired/Removed</code>), proving live why flags like <code>-XX:+UseConcMarkSweepGC</code> or <code>-XX:+UseBiasedLocking</code> crash JDK 21 startup and why <code>-XX:+IgnoreUnrecognizedVMOptions</code> is a dangerous shortcut.</li>
<li>Scan compiled bytecode and third-party JARs systematically with <code>jdeprscan --release 21 --for-removal</code> and <code>jdeps --jdk-internals</code> before writing a single migration commit.</li>
<li>Explain from JDK 21 source code (<code>Object.java</code> and <code>Cleaner.java</code>) why <strong>Security Manager</strong> (JEP 411/486) and <strong>Finalization</strong> (JEP 421) are being retired, test readiness with <code>--finalization=disabled</code>, and avoid the classic <code>Cleaner</code> lambda memory-leak trap.</li>
<li>Navigate the <strong>17 → 21 → 25 → 26</strong> <em>Integrity by Default</em> roadmap (JEP 451 dynamic agents, JEP 498 <code>sun.misc.Unsafe</code> memory-access warnings, JEP 472 JNI restrictions, JEP 491 unpinned <code>synchronized</code> on virtual threads, JEP 500 <code>final</code> mutation), package a real <strong>Multi-Release JAR</strong> (JEP 238), and design a staged, multi-JDK CI upgrade plan.</li>
</ul>

<div class="callout ok"><p>↪ Already covered on this site: <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-1-java-8-17">Legacy Code 7.1 — Java 8 → 17/21</a> walks through a full 5-commit migration (<code>--release</code> vs <code>source/target</code>, removing <code>javax.xml.bind</code>, <code>InaccessibleObjectException</code>, CLDR locale shifts, and <code>maven-enforcer-plugin</code>); <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-2-spring-boot-3">Legacy Code 7.2 — Spring Boot 2 → 3</a> covers <code>javax.*</code> → <code>jakarta.*</code>, Spring Security 6, and the properties migrator; <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-3-openrewrite">Legacy Code 7.3 — OpenRewrite</a> and <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-5-lab">Lab 7.5</a> automate Jakarta EE migration with verification; and <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs3-on">PRO192 CS.3</a> practices backporting Java 21 features to JDK 8. Inside this course, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-1-tung-phien-ban">Lesson 7.1</a> mapped the Java 8 → 27 JEPs and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">Lesson 7.2</a> dissected JPMS and <code>--add-opens</code>. We will <strong>not</strong> repeat those 8 → 17 or Spring Boot <code>javax</code> → <code>jakarta</code> walkthroughs here; instead, this lesson goes deep on the <strong>JVM runtime layer, the 17 → 21 → 25/26 roadmap, <code>jdeprscan</code>, Security Manager &amp; Finalization, Multi-Release JARs, and multi-JDK test matrices</strong>.</p></div>

<h3>0. Setup and step-by-step runs</h3>
<p>Every terminal output below is captured verbatim from real runs on the author's machine (<strong>JDK 21.0.9 OpenJDK Homebrew, macOS arm64, 10 cores</strong> — your OS page size, heap ergonomics, and class counts will differ slightly, while every JVM flag error, <code>jdeprscan</code> warning, and runtime exception follows the exact JDK 21 specification). All experiments use standard JDK 21 binaries with zero external dependencies:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. JVM runtime flags &amp; startup killers from Java 8 tested on JDK 21</span>
java -XX:+UseConcMarkSweepGC -version
java -XX:+UseBiasedLocking -version
java -XX:MaxPermSize=256m -version
java -XX:+PrintGCDetails -version
java -XX:MaxRAMFraction=2 -version
java -Djava.endorsed.dirs=/tmp -version
java -Djava.ext.dirs=/tmp -version
java -Xbootclasspath/p:/tmp -version
java -XX:+PrintFlagsFinal -version | grep -E "UseG1GC|UseZGC|MaxRAMPercentage|EnableDynamicAgentLoading|ZGenerational"

<span class="tok-comment"># 2. Audit legacy bytecode with jdeprscan and jdeps</span>
javac -Xlint:deprecation,removal -d build/demo2 02-ma-cu-ctcache.java
jdeprscan --release 21 build/demo2
jdeprscan --release 21 --for-removal build/demo2
jdeps --jdk-internals build/demo2
java -cp build/demo2 LegacyCacheNode

<span class="tok-comment"># 3. SecurityManager (JEP 411/486) and Finalization vs Cleaner (JEP 421)</span>
java 03a-security-manager.java
java -Djava.security.manager=allow 03a-security-manager.java
java 03b-finalization-vs-cleaner.java
java --finalization=disabled 03b-finalization-vs-cleaner.java

<span class="tok-comment"># 4. Integrity by Default: explicit -javaagent vs dynamic attach (JEP 451), Unsafe (JEP 498), final mutation (JEP 500)</span>
javac -d build/demo4 04-agent/MiniProbeAgent.java 04-agent/DynamicAttachDemo.java
jar cfm build/demo4/mini-agent.jar 04-agent/MANIFEST.MF -C build/demo4 MiniProbeAgent.class
java -javaagent:build/demo4/mini-agent.jar -cp build/demo4 DynamicAttachDemo build/demo4/mini-agent.jar static
java -Djdk.attach.allowAttachSelf=true -cp build/demo4 DynamicAttachDemo build/demo4/mini-agent.jar dynamic
java 04c-integrity-risks.java

<span class="tok-comment"># 5. Multi-Release JAR (JEP 238): one JAR serving Java 8, 17, and 21</span>
javac --release 8 -d build/demo5/base 05-mrjar/src-base/ct/mrjar/*.java
javac --release 17 -d build/demo5/v17 05-mrjar/src-17/ct/mrjar/HexEncoder.java
javac --release 21 -d build/demo5/v21 05-mrjar/src-21/ct/mrjar/HexEncoder.java
jar --create --file build/demo5/ct-codec-mr.jar --main-class ct.mrjar.MrJarMain &#92;
    -C build/demo5/base . --release 17 -C build/demo5/v17 . --release 21 -C build/demo5/v21 .
java -jar build/demo5/ct-codec-mr.jar
jdeps --multi-release 21 -v build/demo5/ct-codec-mr.jar</code></pre>

<h3>1. The 8 → 17 leg from the JVM side: removed Java EE (JEP 320), <code>javax</code> → <code>jakarta</code>, and strong encapsulation</h3>
<p>Everyday analogy: moving from Java 8 to Java 17 is like relocating an office into a stricter modern building. Three distinct shocks hit you at the entrance. First, amenities that used to sit free in the lobby (Java EE modules) were unbundled and must now be rented separately as normal dependencies. Second, the enterprise district renamed its street prefix from <code>javax</code> to <code>jakarta</code> — but <em>only</em> the enterprise streets changed, while municipal roads that belong to the JDK itself kept their old <code>javax</code> names. Third, back-alley doors into internal building rooms (<code>sun.*</code> and deep reflection into <code>java.base</code>) were locked shut.</p>

<p>Because <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-1-java-8-17">Legacy Code 7.1</a> and <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-2-spring-boot-3">7.2</a> already demonstrated the full step-by-step code migration on Maven/Spring Boot, let's lock in the <strong>JVM architectural picture</strong> that interviews test so you never confuse these three mechanisms:</p>

<table>
<thead><tr><th>Breakage category (8 → 17)</th><th>Exact JDK milestone</th><th>What actually changed inside the JDK</th><th>Correct fix (not a hack)</th></tr></thead>
<tbody>
<tr><td><strong>Java EE &amp; CORBA removed</strong></td><td>JDK 9 deprecated → <strong>JDK 11 removed (JEP 320)</strong></td><td>Six modules (<code>java.xml.bind</code> / JAXB, <code>java.activation</code>, <code>java.xml.ws</code> / JAX-WS, <code>java.corba</code>, <code>java.transaction</code>, <code>java.xml.ws.annotation</code>) were stripped out of the modular JDK image (<code>lib/modules</code>) because enterprise specs evolve on a different schedule from Java SE.</td><td>Replace tiny utilities with JDK standard APIs (e.g. <code>HexFormat</code> or <code>Base64</code> instead of <code>DatatypeConverter</code>), or add explicit standalone Maven/Gradle dependencies (<code>jakarta.xml.bind</code> + implementation).</td></tr>
<tr><td><strong><code>javax.*</code> → <code>jakarta.*</code></strong></td><td>Jakarta EE 9 (2020), adopted by Spring Boot 3 (Java 17+) and Tomcat 10.1 (Java 11+)</td><td>This is <strong>NOT</strong> a JDK change — it is a trademark boundary after Oracle transferred Java EE to the Eclipse Foundation. Enterprise specs moved from <code>javax.servlet</code>, <code>javax.persistence</code>, <code>javax.validation</code>, <code>javax.mail</code> to <code>jakarta.*</code>.</td><td>Upgrade framework &amp; container together (e.g. Spring Boot 2.7 → 3.x, Tomcat 9 → 10.1), rewrite imports (manually or with OpenRewrite + human review). <strong>Never</strong> touch JDK-owned <code>javax.*</code> packages.</td></tr>
<tr><td><strong>Internal access blocked</strong></td><td>JDK 9 warn → <strong>JDK 16 default deny (JEP 396)</strong> → <strong>JDK 17 flag removed (JEP 403)</strong></td><td>JPMS strong encapsulation blocks both direct calls to unexported JDK internals and <code>setAccessible(true)</code> into JDK packages (covered deeply in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">Lesson 7.2</a>).</td><td>Upgrade libraries (Lombok, Jackson, Hibernate, Kryo) to JDK 17/21-aware releases first; only use narrowly scoped <code>--add-opens</code> as tracked temporary debt.</td></tr>
<tr><td><strong>Silent behaviour shifts</strong></td><td>JDK 9 CLDR locale data, <strong>JDK 18 UTF-8 default (JEP 400)</strong></td><td>Zero compile errors and zero exceptions — yet formatted dates, numbers, and currency strings (CLDR) or default <code>Charset.defaultCharset()</code> on Windows silently change output bytes.</td><td>Lock critical outputs with characterization tests; always specify explicit <code>StandardCharsets.UTF_8</code> and explicit <code>Locale</code>/<code>DateTimeFormatter</code> patterns.</td></tr>
</tbody>
</table>

<p><strong>What if…</strong> someone runs a blind global search-and-replace of <code>javax.</code> → <code>jakarta.</code> across an entire repository? The project immediately fails to compile on standard JDK classes that <strong>never moved</strong>: <code>javax.sql.DataSource</code>, <code>javax.crypto.Cipher</code>, <code>javax.net.ssl.SSLContext</code>, <code>javax.xml.parsers.DocumentBuilder</code>, <code>javax.naming.Context</code>, and <code>javax.management.MBeanServer</code> all belong to Java SE inside the JDK, not Jakarta EE. Even <code>javax.annotation.Nullable</code> (from JSR-305 / FindBugs) is separate from Jakarta's <code>jakarta.annotation.PostConstruct</code>. Always know whether a <code>javax.*</code> package lives inside <code>java.*</code> JDK modules (check with <code>jdeps</code>) or inside an external EE JAR.</p>

<h3>2. The RUNTIME side of upgrades: default GC shifts and removed <code>-XX</code> flags that kill containers on startup</h3>
<p>Everyday analogy: imagine swapping an old 2014 carburetor engine for a modern 2024 fuel-injected engine, then bolting the old carburetor adjustment screws onto the new engine block. The car does not run slowly — <strong>it refuses to start in the driveway</strong>. That is exactly what happens when an operations team swaps <code>FROM eclipse-temurin:8-jre</code> to <code>FROM eclipse-temurin:21-jre</code> in a Dockerfile or Kubernetes deployment manifest while leaving behind ten years of copy-pasted <code>JAVA_OPTS</code>.</p>

<p>Inside HotSpot JVM, command-line options do not disappear overnight. They follow a strict four-stage lifecycle across releases so teams have time to migrate:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Stage 1 · Active (Product)</span><span class="lz-v">Supported flag with full effect (e.g. <code>-XX:+UseG1GC</code>, <code>-XX:MaxRAMPercentage=75.0</code>, <code>-Xlog:gc*</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Stage 2 · Deprecated</span><span class="lz-v">Flag still works (or automatically maps to its replacement), but HotSpot prints a <code>warning</code> on startup to alert you (e.g. <code>-XX:MaxRAMFraction=2</code> and <code>-XX:+PrintGCDetails</code> on JDK 21).</span></div>
<div class="lz-layer"><span class="lz-k">Stage 3 · Obsolete</span><span class="lz-v">Flag is still accepted by the parser so startup does not abort, <strong>but it does nothing at all</strong> and prints an obsolete warning.</span></div>
<div class="lz-layer"><span class="lz-k">Stage 4 · Expired / Removed</span><span class="lz-v">HotSpot rejects the flag with <code>Unrecognized VM option</code> and <strong>exits immediately with non-zero status</strong> before <code>main()</code> ever runs (e.g. <code>-XX:+UseConcMarkSweepGC</code>, <code>-XX:MaxPermSize</code>, <code>-XX:+UseBiasedLocking</code> on JDK 21).</span></div>
</div>

<p>Let's test the exact flags commonly found in legacy Java 8 production scripts right now on JDK 21.0.9:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Removed CMS collector (JEP 363 removed CMS in JDK 14)</span>
java -XX:+UseConcMarkSweepGC -version

<span class="tok-comment"># 2. Removed Biased Locking (JEP 374 deprecated in JDK 15, removed by JDK 21)</span>
java -XX:+UseBiasedLocking -version

<span class="tok-comment"># 3. Removed PermGen &amp; legacy GC timestamp flags from Java 7/8 scripts</span>
java -XX:MaxPermSize=256m -version
java -XX:+PrintGCDateStamps -version
java -XX:+UseParallelOldGC -version</code></pre>
<div class="out">Unrecognized VM option 'UseConcMarkSweepGC'
Error: Could not create the Java Virtual Machine.
Error: A fatal exception has occurred. Program will exit.
Unrecognized VM option 'UseBiasedLocking'
Error: Could not create the Java Virtual Machine.
Error: A fatal exception has occurred. Program will exit.
Unrecognized VM option 'MaxPermSize=256m'
Error: Could not create the Java Virtual Machine.
Error: A fatal exception has occurred. Program will exit.
Unrecognized VM option 'PrintGCDateStamps'
Error: Could not create the Java Virtual Machine.
Error: A fatal exception has occurred. Program will exit.
Unrecognized VM option 'UseParallelOldGC'
Did you mean '(+/-)UseParallelGC'? Error: Could not create the Java Virtual Machine.
Error: A fatal exception has occurred. Program will exit.</div>

<p>Every single one of those five flags causes an immediate CrashLoopBackOff in Docker or Kubernetes before Spring Boot prints a single log line. Notice how helpful HotSpot is on <code>UseParallelOldGC</code> (suggesting <code>UseParallelGC</code>), whereas <code>UseConcMarkSweepGC</code>, <code>UseBiasedLocking</code>, <code>MaxPermSize</code>, and <code>PrintGCDateStamps</code> simply abort startup.</p>

<p>Now compare them with flags that are still in <strong>Stage 2 (Deprecated)</strong> on JDK 21 — they let the JVM start, so careless teams miss them in logs until a future upgrade breaks them:</p>
<pre><code class="language-bash"><span class="tok-comment"># Legacy GC logging flag — deprecated and auto-mapped to Unified GC Logging (JEP 271/158)</span>
java -XX:+PrintGCDetails -version

<span class="tok-comment"># Legacy container memory flag from early Java 8u191/10 Dockerfiles</span>
java -XX:MaxRAMFraction=2 -version</code></pre>
<div class="out">[0.001s][warning][gc] -XX:+PrintGCDetails is deprecated. Will use -Xlog:gc* instead.
[0.008s][info   ][gc,init] CardTable entry size: 512
[0.008s][info   ][gc     ] Using G1
[0.009s][info   ][gc,init] Version: 21.0.9 (release)
[0.009s][info   ][gc,init] CPUs: 10 total, 10 available
[0.009s][info   ][gc,init] Memory: 32768M
…
[0.009s][info   ][gc,init] Heap Initial Capacity: 512M
[0.009s][info   ][gc,init] Heap Max Capacity: 8G
…
OpenJDK 64-Bit Server VM warning: Option MaxRAMFraction was deprecated in version 10.0 and will likely be removed in a future release.
openjdk version "21.0.9" 2025-10-21</div>

<p>Use this quick mapping table when auditing legacy Java 8 <code>JAVA_OPTS</code> and Dockerfiles for JDK 21:</p>
<table>
<thead><tr><th>Legacy Java 8 flag</th><th>Status on JDK 21</th><th>Modern JDK 21 equivalent</th></tr></thead>
<tbody>
<tr><td><code>-XX:+UseConcMarkSweepGC</code></td><td>Removed (JDK 14, JEP 363)</td><td><code>-XX:+UseG1GC</code> (default) or <code>-XX:+UseZGC -XX:+ZGenerational</code></td></tr>
<tr><td><code>-XX:MaxPermSize=256m</code></td><td>Removed (PermGen gone in JDK 8)</td><td><code>-XX:MaxMetaspaceSize=256m</code> (only if you need an explicit Metaspace cap)</td></tr>
<tr><td><code>-XX:+PrintGCDetails</code> / <code>-XX:+PrintGCDateStamps</code> / <code>-Xloggc:...</code></td><td>Deprecated / Removed (JEP 271 &amp; 158)</td><td><code>-Xlog:gc*:file=gc.log:time,uptime,level,tags:filecount=5,filesize=20m</code></td></tr>
<tr><td><code>-XX:MaxRAMFraction=2</code></td><td>Deprecated (JDK 10)</td><td><code>-XX:MaxRAMPercentage=75.0</code> (or explicit <code>-Xmx</code>)</td></tr>
<tr><td><code>-XX:+UseBiasedLocking</code></td><td>Removed (deprecated JDK 15, JEP 374)</td><td>Remove completely (no replacement needed)</td></tr>
<tr><td><code>-XX:+UseParallelOldGC</code></td><td>Removed</td><td><code>-XX:+UseParallelGC</code> (already collects Old Gen in parallel)</td></tr>
</tbody>
</table>

<p>And what if you pass <strong>no GC or RAM flags at all</strong>? The defaults themselves shifted underneath you between Java 8 and Java 21–27. Let's inspect the active runtime defaults on JDK 21.0.9:</p>
<pre><code class="language-bash">java -XX:+PrintFlagsFinal -version 2&gt;&amp;1 | grep -E "UseG1GC|UseZGC|UseParallelGC|UseSerialGC|MaxRAMPercentage|EnableDynamicAgentLoading|ZGenerational"</code></pre>
<div class="out">     bool EnableDynamicAgentLoading                = true                                      {product} {default}
   double MaxRAMPercentage                         = 25.000000                                 {product} {default}
     bool UseG1GC                                  = true                                      {product} {ergonomic}
     bool UseParallelGC                            = false                                     {product} {default}
     bool UseSerialGC                              = false                                     {product} {default}
     bool UseZGC                                   = false                                     {product} {default}
     bool ZGenerational                            = false                                     {product} {default}</div>

<p>Look closely at four runtime shifts visible in that table and across the JDK 8 → 27 train (see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">Lesson 1.4 — GC in depth</a>):</p>
<ul>
<li><strong>Default GC changed from Parallel GC (Java 8) to G1 GC (Java 9+, JEP 248):</strong> on a multi-core machine with ≥ 2 GB RAM, Java 8 defaulted to Parallel GC (optimized for batch throughput, long stop-the-world pauses), whereas Java 9+ defaults to <strong>G1 GC</strong> (balanced latency/throughput). A batch job upgrading from 8 to 17/21 without measuring may suddenly trade some peak throughput for much shorter pauses — or if it runs in a tiny 1-vCPU container, older JDKs fell back to Serial GC until <strong>JDK 27 (JEP 523)</strong> made G1 the default across <em>all</em> environments.</li>
<li><strong>Container ergonomics changed:</strong> early Java 8 builds ignored Docker cgroup memory limits, causing OOMKills (exit 137); modern JDKs detect cgroups automatically and cap heap at <code>MaxRAMPercentage = 25.0%</code> by default (replace old <code>-XX:MaxRAMFraction=2</code> with explicit <code>-XX:MaxRAMPercentage=75.0</code> or <code>-Xmx</code> based on your container's non-heap headroom).</li>
<li><strong>ZGC became Generational (JEP 439 in JDK 21, non-generational removed in JDK 24 via JEP 490):</strong> notice <code>ZGenerational = false</code> is still the default when you turn on <code>-XX:+UseZGC</code> on JDK 21 — you must explicitly pass <code>-XX:+UseZGC -XX:+ZGenerational</code> on JDK 21, whereas on JDK 24+ ZGC is generational-only and <code>-XX:+ZGenerational</code> / <code>-XX:-ZGenerational</code> are marked <strong>obsolete</strong> (HotSpot prints a warning, ignores the flag, and still starts in generational mode rather than aborting).</li>
<li><strong>GC log format completely changed (JEP 271 &amp; JEP 158):</strong> log parsers built for Java 8 <code>-XX:+PrintGCDetails -XX:+PrintGCDateStamps -Xloggc:gc.log</code> break on Java 11+. Migrate to Unified JVM Logging: <code>-Xlog:gc*:file=gc.log:time,uptime,level,tags:filecount=5,filesize=20m</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — adding <code>-XX:+IgnoreUnrecognizedVMOptions</code> to "make the container start" hides silent disasters.</strong> Watch what happens when we combine it with the removed CMS flag on JDK 21:</p></div>
<pre><code class="language-bash">java -XX:+IgnoreUnrecognizedVMOptions -XX:+UseConcMarkSweepGC -version</code></pre>
<div class="out">openjdk version "21.0.9" 2025-10-21
OpenJDK Runtime Environment Homebrew (build 21.0.9)
OpenJDK 64-Bit Server VM Homebrew (build 21.0.9, mixed mode, sharing)</div>
<p>Zero errors and zero warnings! The JVM silently discarded <code>-XX:+UseConcMarkSweepGC</code> and booted with G1 GC. Worse, if someone later types <code>-XX:MaxRAMPercentge=75.0</code> (missing the letter <code>a</code>) or <code>-XX:+HeapDumpOnOutOfMemoryErro</code>, <code>-XX:+IgnoreUnrecognizedVMOptions</code> swallows the typo too — leaving your production service running at 25% RAM with no heap dump on OOM. <strong>Never</strong> put <code>-XX:+IgnoreUnrecognizedVMOptions</code> in a production Dockerfile; clean up the flags for each target JDK instead.</p>

<h4>Other 8 → 17 runtime startup killers &amp; TLS / <code>java.security</code> defaults</h4>
<p>Beyond <code>-XX</code> flags, four non-GC runtime changes between Java 8 and 17 routinely break legacy startup scripts, container images, and outbound HTTPS/database connections (and show up constantly in 1–4 year backend interviews):</p>
<table>
<thead><tr><th>Legacy mechanism / assumption</th><th>What changed (JDK 9–17)</th><th>Failure mode &amp; modern fix</th></tr></thead>
<tbody>
<tr><td><code>-Djava.endorsed.dirs</code> &amp; <code>-Djava.ext.dirs</code></td><td>Removed in JDK 9 (Endorsed Standards Override &amp; Extension mechanisms deleted).</td><td><strong>JVM refuses to start</strong> (fatal error before <code>main()</code>). Remove the flags and place JARs on the normal <code>-classpath</code> (or <code>--upgrade-module-path</code> for upgradeable modules).</td></tr>
<tr><td><code>-Xbootclasspath/p:&lt;path&gt;</code></td><td>Removed in JDK 9 (prepending to bootstrap classpath disabled by modularization).</td><td><strong>JVM refuses to start.</strong> Replace with <code>--patch-module</code> (for testing/patching) or standard classpath/agent instrumentation.</td></tr>
<tr><td><code>$JAVA_HOME/jre/lib/rt.jar</code> &amp; <code>lib/tools.jar</code></td><td>Removed in JDK 9 (JEP 220 Modular Run-Time Images replaced JARs with <code>lib/modules</code> and the <code>jrt:/</code> filesystem).</td><td>Old Maven/Ant scripts, custom classloaders, or profiling agents that look up <code>rt.jar</code> / <code>tools.jar</code> fail with <code>FileNotFoundException</code>. Remove hardcoded JAR paths; JDK classes live in <code>lib/modules</code>.</td></tr>
<tr><td>TLS &amp; <code>java.security</code> / <code>cacerts</code></td><td>Config moved to <code>$JAVA_HOME/conf/security/java.security</code> and <code>$JAVA_HOME/lib/security/cacerts</code>; <code>TLSv1</code>, <code>TLSv1.1</code>, <code>SSLv3</code>, <code>RC4</code>, <code>MD5withRSA</code>, and <code>3DES</code> disabled by default (while TLS 1.3 arrived in JDK 11, JEP 332).</td><td>Calls to legacy HTTPS/LDAPS/database servers stuck on TLS 1.0/1.1 fail at runtime with <code>SSLHandshakeException</code>; Dockerfiles copying custom certs to <code>jre/lib/security/cacerts</code> miss the new path. Upgrade remote endpoints to TLS 1.2/1.3 and point truststore updates to <code>lib/security/cacerts</code>.</td></tr>
</tbody>
</table>

<p>Let's verify those three startup killers and the active <code>jdk.tls.disabledAlgorithms</code> policy directly on JDK 21.0.9:</p>
<pre><code class="language-bash"><span class="tok-comment"># Startup killers removed in JDK 9: all three abort JVM creation immediately</span>
java -Djava.endorsed.dirs=/tmp -version
java -Djava.ext.dirs=/tmp -version
java -Xbootclasspath/p:/tmp -version

<span class="tok-comment"># Inspect disabled TLS versions &amp; weak algorithms in JDK 21's java.security</span>
grep -A 2 "^jdk.tls.disabledAlgorithms=" "$JAVA_HOME/conf/security/java.security"</code></pre>
<div class="out">-Djava.endorsed.dirs=/tmp is not supported. Endorsed standards and standalone APIs
in modular form will be supported via the concept of upgradeable modules.
Error: Could not create the Java Virtual Machine.
Error: A fatal exception has occurred. Program will exit.
-Djava.ext.dirs=/tmp is not supported.  Use -classpath instead.
Error: Could not create the Java Virtual Machine.
Error: A fatal exception has occurred. Program will exit.
-Xbootclasspath/p is no longer a supported option.
Error: Could not create the Java Virtual Machine.
Error: A fatal exception has occurred. Program will exit.
jdk.tls.disabledAlgorithms=SSLv3, TLSv1, TLSv1.1, DTLSv1.0, RC4, DES, &#92;
    MD5withRSA, DH keySize &lt; 1024, EC keySize &lt; 224, 3DES_EDE_CBC, anon, NULL, &#92;
    ECDH</div>

<h3>3. Systematic pre-upgrade auditing with <code>jdeprscan</code> and <code>jdeps</code></h3>
<p>Before touching <code>pom.xml</code> or <code>build.gradle</code>, you need an X-ray of what your compiled classes and third-party JARs actually call. The JDK ships two complementary static-analysis tools right inside <code>$JAVA_HOME/bin</code>:</p>
<ul>
<li><strong><code>jdeps --jdk-internals</code></strong> (<code>jdeps</code> arrived in Java 8 with the single-dash flag <code>-jdkinternals</code>; Java 9 added the two-dash <code>--jdk-internals</code> form alongside JPMS support — covered in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">Lesson 7.2</a>): finds dependencies on <em>unsupported JDK internal APIs</em> (<code>sun.*</code>, <code>com.sun.*</code>) that strong encapsulation or future JEPs like JEP 498 will break.</li>
<li><strong><code>jdeprscan</code></strong> (introduced in Java 9): scans bytecode (<code>.class</code> directories or <code>.jar</code> files) against the official deprecation catalog of a target JDK release (<code>--release 11|17|21</code>), distinguishing <strong>ordinary deprecation</strong> (discouraged, kept for compatibility) from <strong>terminal deprecation (<code>forRemoval=true</code>)</strong> — APIs scheduled to be deleted from the JDK.</li>
</ul>

<p><strong>Inside the JDK:</strong> <code>jdeprscan</code> does not need your Java source code. It parses the constant pool and method declarations directly inside <code>.class</code> files (Chapter 1 bytecode!). That means you can run it on <strong>third-party vendor JARs</strong> sitting in <code>lib/</code> or <code>BOOT-INF/lib/</code> whose source code you do not own, and catch both <em>calls</em> (<code>uses deprecated method</code>) and <em>overrides</em> (<code>overrides deprecated method</code> such as <code>finalize()</code>).</p>

<p>Let's build Demo 2 (<code>02-ma-cu-ctcache.java</code>) — a realistic legacy CTCache helper written in Java 8 style containing five ticking time bombs: boxed wrapper constructors (JEP 390), <code>new URL(String)</code> (deprecated in JDK 20), <code>System.getSecurityManager()</code> (JEP 411), <code>finalize()</code> (JEP 421), <code>Thread.stop()</code> (throws <code>UnsupportedOperationException</code> from JDK 20+), and <code>sun.misc.Unsafe</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 02-ma-cu-ctcache.java — Simulating Java 8 legacy code inside a CTCache sync helper</span>
import java.lang.reflect.Field;
import java.net.URL;
import sun.misc.Unsafe;

class LegacyCacheNode {
    private final Integer port;
    private final URL endpoint;

    @SuppressWarnings("removal")
    LegacyCacheNode(int port, String rawUrl) throws Exception {
        this.port = new Integer(port);           <span class="tok-comment">// Deprecated forRemoval (JEP 390)</span>
        this.endpoint = new URL(rawUrl);         <span class="tok-comment">// Deprecated (JDK 20) — use URI.create(...).toURL()</span>
    }

    @SuppressWarnings("removal")
    boolean hasSecurityManager() {
        return System.getSecurityManager() != null; <span class="tok-comment">// Deprecated forRemoval (JEP 411)</span>
    }

    long readUnsafePageSize() throws Exception {
        Field f = Unsafe.class.getDeclaredField("theUnsafe");
        f.setAccessible(true);
        Unsafe u = (Unsafe) f.get(null);
        return u.pageSize();                     <span class="tok-comment">// JDK internal API (jdk.unsupported)</span>
    }

    @Override
    @SuppressWarnings("removal")
    protected void finalize() throws Throwable { <span class="tok-comment">// Deprecated forRemoval (JEP 421)</span>
        super.finalize();
    }

    @SuppressWarnings("removal")
    static void stopWorkerLegacy() {
        Thread worker = new Thread(() -&gt; {});
        worker.start();
        worker.stop();                           <span class="tok-comment">// Throws UnsupportedOperationException on JDK 20+</span>
    }

    public static void main(String[] args) throws Exception {
        LegacyCacheNode node = new LegacyCacheNode(18810, "https://cache.internal/v1");
        System.out.println("port=" + node.port + ", host=" + node.endpoint.getHost());
        System.out.println("hasSecurityManager=" + node.hasSecurityManager());
        System.out.println("unsafe.pageSize=" + node.readUnsafePageSize());
        try {
            stopWorkerLegacy();
        } catch (UnsupportedOperationException e) {
            System.out.println("Thread.stop() tren JDK " + Runtime.version().feature()
                    + " -&gt; " + e.getClass().getSimpleName());
        }
    }
}</code></pre>

<p>Now compile it and run both <code>jdeprscan</code> (full vs <code>--for-removal</code>) and <code>jdeps --jdk-internals</code> on JDK 21.0.9:</p>
<pre><code class="language-bash">javac -Xlint:deprecation,removal -d build/demo2 02-ma-cu-ctcache.java
jdeprscan --release 21 build/demo2</code></pre>
<div class="out">Directory chay/jvc-7-3-nang-cap-java/build/demo2:
class LegacyCacheNode uses deprecated method java/lang/Integer::&lt;init&gt;(I)V (forRemoval=true)
class LegacyCacheNode uses deprecated method java/net/URL::&lt;init&gt;(Ljava/lang/String;)V 
class LegacyCacheNode uses deprecated method java/lang/System::getSecurityManager()Ljava/lang/SecurityManager; (forRemoval=true)
class LegacyCacheNode uses deprecated method java/lang/Object::finalize()V (forRemoval=true)
class LegacyCacheNode uses deprecated method java/lang/Thread::stop()V (forRemoval=true)
class LegacyCacheNode overrides deprecated method java/lang/Object::finalize()V (forRemoval=true)</div>

<p>Look at how surgical that output is: even though the source code had <code>@SuppressWarnings("removal")</code> to silence <code>javac</code>, <strong><code>jdeprscan</code> still caught every single call and override</strong> in the compiled bytecode! Now filter strictly for removal candidates, combine with <code>jdeps --jdk-internals</code>, and run the class:</p>
<pre><code class="language-bash">jdeprscan --release 21 --for-removal build/demo2
jdeps --jdk-internals build/demo2
java -cp build/demo2 LegacyCacheNode</code></pre>
<div class="out">Directory chay/jvc-7-3-nang-cap-java/build/demo2:
class LegacyCacheNode uses deprecated method java/lang/Integer::&lt;init&gt;(I)V (forRemoval=true)
class LegacyCacheNode uses deprecated method java/lang/System::getSecurityManager()Ljava/lang/SecurityManager; (forRemoval=true)
class LegacyCacheNode uses deprecated method java/lang/Object::finalize()V (forRemoval=true)
class LegacyCacheNode uses deprecated method java/lang/Thread::stop()V (forRemoval=true)
class LegacyCacheNode overrides deprecated method java/lang/Object::finalize()V (forRemoval=true)
demo2 -&gt; jdk.unsupported
   LegacyCacheNode                                    -&gt; sun.misc.Unsafe                                    JDK internal API (jdk.unsupported)

Warning: JDK internal APIs are unsupported and private to JDK implementation that are
subject to be removed or changed incompatibly and could break your application.
Please modify your code to eliminate dependence on any JDK internal APIs.
…
JDK Internal API                         Suggested Replacement
----------------                         ---------------------
sun.misc.Unsafe                          See https://openjdk.org/jeps/260
port=18810, host=cache.internal
hasSecurityManager=false
unsafe.pageSize=16384
Thread.stop() tren JDK 21 -&gt; UnsupportedOperationException</div>

<p>Notice two crucial insights from combining both tools:</p>
<ol>
<li><code>jdeprscan --for-removal</code> dropped <code>URL::&lt;init&gt;</code> (ordinary deprecation) and isolated the four urgent items marked <code>forRemoval=true</code>. And notice <code>Thread.stop()</code>: it <em>still compiles</em> on JDK 21 so old JARs stay binary-linkable, yet calling it at runtime now throws <code>UnsupportedOperationException</code> immediately (a classic example of a method degraded at runtime before full removal).</li>
<li><code>jdeprscan</code> did <strong>not</strong> report <code>sun.misc.Unsafe</code> (because <code>Unsafe</code> is not a standard SE API in the deprecation list), while <code>jdeps --jdk-internals</code> did not report <code>finalize()</code> or <code>new Integer()</code>. That is why every real upgrade checklist runs <strong>both</strong> tools together.</li>
</ol>

<h3>4. Security Manager (JEP 411/486) and Finalization (JEP 421): retiring two 25-year-old mechanisms</h3>
<p>Two of the oldest features in Java — dating all the way back to JDK 1.0 in 1996 — are on a coordinated exit path across Java 17 → 21 → 24/25+. If you understand <em>why</em> the OpenJDK engineers retired them, you will both avoid hidden upgrade failures and nail senior interview questions.</p>

<p><strong>1) Security Manager (JEP 411 in JDK 17 → JEP 486 in JDK 24):</strong> Security Manager was invented to sandbox untrusted Java Applets running inside 1990s web browsers by inserting permission checks on almost every sensitive JDK call (file I/O, sockets, reflection, <code>System.exit</code>). On modern backend servers, sandboxing happens at the OS and infrastructure boundary (Linux user permissions, containers, cgroups, seccomp, network policies) — almost nobody writes Java <code>.policy</code> files anymore, yet every JDK API paid a maintenance and security-audit tax for Security Manager. Worse, the permission model was brittle and repeatedly bypassed.</p>
<ul>
<li><strong>JDK 17 (JEP 411):</strong> Deprecated <code>SecurityManager</code> and related APIs for removal.</li>
<li><strong>JDK 18–23 (including JDK 21):</strong> <code>System.setSecurityManager(...)</code> is <strong>disallowed by default</strong> and throws <code>UnsupportedOperationException</code> unless the operator explicitly opts in via <code>-Djava.security.manager=allow</code> (which still prints a four-line warning).</li>
<li><strong>JDK 24 (JEP 486):</strong> Permanently disabled Security Manager — even <code>-Djava.security.manager=allow</code> is rejected; <code>System.getSecurityManager()</code> always returns <code>null</code> and <code>System.setSecurityManager(...)</code> always throws <code>UnsupportedOperationException</code>.</li>
</ul>

<p>Let's verify JDK 21's exact behaviour in Demo 3A (<code>03a-security-manager.java</code>):</p>
<pre><code class="language-java"><span class="tok-comment">// 03a-security-manager.java — Testing SecurityManager behaviour on JDK 21 (JEP 411 -&gt; JEP 486)</span>
class SecurityManagerCheck {
    @SuppressWarnings("removal")
    public static void main(String[] args) {
        String prop = System.getProperty("java.security.manager", "&lt;mac dinh&gt;");
        System.out.println("JDK " + Runtime.version() + " | -Djava.security.manager=" + prop);
        System.out.println("SecurityManager ban dau = " + System.getSecurityManager());
        try {
            System.setSecurityManager(new SecurityManager());
            System.out.println("setSecurityManager thanh cong -&gt; " + System.getSecurityManager().getClass().getSimpleName());
        } catch (UnsupportedOperationException e) {
            System.out.println("BI CHAN: " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }
}</code></pre>
<pre><code class="language-bash">java 03a-security-manager.java
java -Djava.security.manager=allow 03a-security-manager.java</code></pre>
<div class="out">JDK 21.0.9 | -Djava.security.manager=&lt;mac dinh&gt;
SecurityManager ban dau = null
BI CHAN: UnsupportedOperationException: The Security Manager is deprecated and will be removed in a future release
JDK 21.0.9 | -Djava.security.manager=allow
SecurityManager ban dau = null
WARNING: A terminally deprecated method in java.lang.System has been called
WARNING: System::setSecurityManager has been called by SecurityManagerCheck (file:/Users/admin/Documents/claude-scratch-ae6/agy-a-java-core-chuyen-sau/chay/jvc-7-3-nang-cap-java/03a-security-manager.java)
WARNING: Please consider reporting this to the maintainers of SecurityManagerCheck
WARNING: System::setSecurityManager will be removed in a future release
setSecurityManager thanh cong -&gt; SecurityManager</div>

<p><strong>Real-world trap:</strong> even if <em>your</em> app never used Security Manager for security, older JUnit test suites or CLI wrappers used a trick — installing a custom <code>SecurityManager</code> overriding <code>checkExit(int)</code> — to intercept <code>System.exit(1)</code> inside unit tests! On JDK 21 that test suite crashes immediately with <code>UnsupportedOperationException</code>. The clean fix is refactoring exit calls behind an injectable strategy (or running CLI tests in a subprocess via <code>ProcessBuilder</code>).</p>

<p><strong>2) Finalization (JEP 421 in JDK 18+):</strong> Let's read the exact declaration inside JDK 21's real source file <code>java/lang/Object.java</code> (lines 591–592):</p>
<pre><code class="language-java"><span class="tok-comment">// Real JDK 21.0.9 source: java.base/java/lang/Object.java (lines 591–592)</span>
@Deprecated(since="9", forRemoval=true)
protected void finalize() throws Throwable { }</code></pre>

<p>Why is <code>finalize()</code> fundamentally broken (see also <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">Lesson 1.4</a>)? Four flaws that cannot be patched:</p>
<ol>
<li><strong>Unpredictable latency:</strong> GC runs only when heap memory is tight, not when native file descriptors or off-heap buffers run out. You can hit <code>EMFILE</code> (too many open files) while hundreds of unfinalized objects sit calmly in Old Gen.</li>
<li><strong>Single-thread bottleneck &amp; GC overhead:</strong> every object overriding <code>finalize()</code> requires extra allocation bookkeeping and survives at least <em>two</em> GC cycles. One slow or blocked <code>finalize()</code> stalls the JVM's <code>Finalizer</code> thread, piling up the entire queue until OOM.</li>
<li><strong>Object resurrection:</strong> inside <code>finalize()</code>, bad code can assign <code>staticField = this</code>, bringing a dead object back to life in a half-torn state.</li>
<li><strong>Security — Finalizer Attack:</strong> if a class's constructor performs a security/validation check and throws an exception halfway through, the partially constructed object is still eligible for GC — a malicious subclass can override <code>finalize()</code> to grab <code>this</code> and bypass the constructor's check!</li>
</ol>

<p><strong>JEP 421</strong> introduced a brilliant migration testing flag on JDK 18+: <strong><code>--finalization=disabled</code></strong>. It turns off finalization across the entire JVM right now so you can run your full integration and load tests and verify whether any code or library silently leaks native resources without <code>finalize()</code>. The replacement is <strong><code>AutoCloseable</code> + <code>try-with-resources</code></strong> (deterministic cleanup at the moment you finish) backed optionally by <strong><code>java.lang.ref.Cleaner</code></strong> (JDK 9+, built on <code>PhantomReference</code> — see JDK 21's <code>java/lang/ref/Cleaner.java</code>) as a last-resort safety net.</p>

<p>Watch Demo 3B (<code>03b-finalization-vs-cleaner.java</code>) run with default settings vs <code>--finalization=disabled</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 03b-finalization-vs-cleaner.java — Comparing finalize() vs AutoCloseable + Cleaner</span>
import java.lang.ref.Cleaner;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

class FinalizationVsCleaner {
    private static final Cleaner CLEANER = Cleaner.create();
    private static final AtomicInteger FINALIZED_COUNT = new AtomicInteger();
    private static final AtomicInteger CLEANED_COUNT = new AtomicInteger();
    private static final CountDownLatch CLEANED_LATCH = new CountDownLatch(1);

    static class LegacyBuffer {
        private final String name;
        LegacyBuffer(String name) { this.name = name; }

        @Override
        @SuppressWarnings("removal")
        protected void finalize() throws Throwable {
            FINALIZED_COUNT.incrementAndGet();
            System.out.println("  [finalize] don tai nguyen cua " + name);
            super.finalize();
        }
    }

    static class ModernBuffer implements AutoCloseable {
        <span class="tok-comment">// MUST be static nested class: holds NO reference to ModernBuffer</span>
        private static final class ReleaseAction implements Runnable {
            private final String name;
            ReleaseAction(String name) { this.name = name; }

            @Override
            public void run() {
                CLEANED_COUNT.incrementAndGet();
                System.out.println("  [Cleaner]  don tai nguyen cua " + name);
                CLEANED_LATCH.countDown();
            }
        }

        private final Cleaner.Cleanable cleanable;
        ModernBuffer(String name) {
            this.cleanable = CLEANER.register(this, new ReleaseAction(name));
        }

        @Override
        public void close() {
            cleanable.clean(); <span class="tok-comment">// Runs ReleaseAction at most once and unregisters</span>
        }
    }
    <span class="tok-comment">// allocateAndDrop() creates 1 LegacyBuffer, 1 unclosed ModernBuffer, and 1 try-with-resources ModernBuffer</span>
}</code></pre>
<pre><code class="language-bash"><span class="tok-comment"># Run 1: default JDK 21 (finalization still enabled)</span>
java 03b-finalization-vs-cleaner.java

<span class="tok-comment"># Run 2: simulate future JDK where finalization is removed (JEP 421)</span>
java --finalization=disabled 03b-finalization-vs-cleaner.java</code></pre>
<div class="out">=== Chay tren JDK 21.0.9 ===
  [Cleaner]  don tai nguyen cua Modern-TryWithResources
  [Cleaner]  don tai nguyen cua Modern-QuenClose
  [finalize] don tai nguyen cua Legacy-1
Tong ket: finalize() da chay = 1, Cleaner/close() da chay = 2
=== Chay tren JDK 21.0.9 ===
  [Cleaner]  don tai nguyen cua Modern-TryWithResources
  [Cleaner]  don tai nguyen cua Modern-QuenClose
Tong ket: finalize() da chay = 0, Cleaner/close() da chay = 2</div>

<p>Read those two outputs side by side: with <code>--finalization=disabled</code>, <code>Legacy-1</code>'s cleanup silently dropped to <code>0</code> — no exception, no crash, just a pure resource leak! Meanwhile, <code>ModernBuffer</code> cleaned up both the properly closed instance (deterministically in <code>close()</code>) and, in this run, the forgotten instance (via <code>Cleaner</code> after GC). <strong>Important caveat on GC non-determinism:</strong> because <code>System.gc()</code> is only a hint to HotSpot, the exact line order and whether the GC-driven cleanups (<code>Legacy-1</code> and <code>Modern-QuenClose</code>) finish before the JVM exits can vary across runs and machines — treat <code>finalize=1, Cleaner=2</code> as one observed run, <em>not</em> a deterministic law. The only strict guarantees are: (1) <code>Modern-TryWithResources</code> always runs deterministically inside <code>close()</code> (so <code>Cleaner/close()</code> is always at least <code>1</code>), and (2) under <code>--finalization=disabled</code>, <code>finalize()</code> is guaranteed to stay <code>0</code> no matter how many times GC runs.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — capturing <code>this</code> inside a <code>Cleaner</code> action disables cleanup forever.</strong> Look directly at JDK 21's <code>java/lang/ref/Cleaner.java</code> (lines 52–54 and 76–79): <em>"The cleaning action must not refer to the object being registered. If so, the object will not become phantom reachable and the cleaning action will not be invoked automatically."</em> If you write <code>CLEANER.register(this, () -&gt; release(this.nativeHandle))</code> or use a non-static inner class, the lambda implicitly captures <code>this</code>. The <code>Cleaner</code> holds a strong reference to the action, which holds a strong reference back to <code>this</code> — creating an immortal leak! Always move the handle into a <strong><code>static</code> nested class</strong> (like <code>ReleaseAction</code> above) that never touches the enclosing instance.</p></div>

<h3>5. The 17 → 21 → 25 (and 26/27) leg: "Integrity by Default" and hidden library risks</h3>
<p>Once your project runs cleanly on Java 17, upgrading to <strong>21 LTS</strong> and <strong>25 LTS</strong> (GA September 16, 2025) has far fewer compile-time breaks than 8 → 17. Still, the <strong>17 → 21</strong> hop introduces real runtime and deprecation changes you should audit explicitly before assuming a smooth drop-in:</p>
<ul>
<li><strong>JDK 18 — UTF-8 becomes the default charset (JEP 400):</strong> APIs that omit an explicit <code>Charset</code> (such as <code>new String(bytes)</code>, <code>FileReader</code>, or <code>InputStreamReader</code>) switch to UTF-8 everywhere, changing behaviour on Windows or non-UTF-8 locales.</li>
<li><strong>JDK 18 — Security Manager disallowed by default (follow-up to JEP 411):</strong> calling <code>System.setSecurityManager(...)</code> now throws <code>UnsupportedOperationException</code> unless <code>-Djava.security.manager=allow</code> is passed (verified in Demo 3A).</li>
<li><strong>JDK 18 — Finalization deprecated for removal (JEP 421):</strong> <code>Object.finalize()</code> is terminally deprecated and <code>--finalization=disabled</code> is available for readiness testing (verified in Demo 3B).</li>
<li><strong>JDK 20 — <code>Thread.stop()</code> degraded at runtime &amp; <code>new URL(String)</code> deprecated:</strong> <code>Thread.stop()</code> still compiles for binary compatibility but unconditionally throws <code>UnsupportedOperationException</code> at runtime, while <code>URL</code> string constructors are deprecated in favor of <code>URI.create(...).toURL()</code> (both verified in Demo 2).</li>
</ul>

<p>Beyond those specific 17 → 21 runtime shifts, the dominant theme from JDK 21 through JDK 26 is an OpenJDK architectural initiative called <strong>Integrity by Default</strong>.</p>

<p>Everyday analogy: imagine a bank vault where maintenance contractors used to sneak in through side vents whenever they wanted (loading dynamic agents, calling raw memory pointers in <code>Unsafe</code>, running arbitrary C/JNI code, or mutating <code>final</code> fields via reflection). Integrity by Default does <em>not</em> ban contractors — it enforces one rule: <strong>only the building owner (the application operator at JVM startup) can grant special bypass passes via explicit command-line flags</strong>, not some hidden transitive JAR three layers deep in your dependency tree.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">21</span><div class="lz-nbody"><div class="lz-ntitle">JDK 21 LTS (GA 9/2023) — JEP 451 Dynamic Agent Warning &amp; Virtual Threads (JEP 444)</div><div class="lz-nsub">Libraries that self-attach a Java agent at runtime (such as Mockito 5 / ByteBuddy agent or dynamic profilers) now print a multi-line warning; explicit <code>-javaagent:...</code> at startup stays completely clean. Virtual Threads and Generational ZGC (JEP 439) arrive as production features.</div></div></div>
<div class="lz-node"><span class="lz-badge">24</span><div class="lz-nbody"><div class="lz-ntitle">JDK 24 — JEP 486, 498, 472, 491 &amp; 490</div><div class="lz-nsub">Security Manager is permanently disabled (JEP 486); calling memory-access methods on <code>sun.misc.Unsafe</code> prints warnings (JEP 498 — migrate to <code>VarHandle</code> / FFM API JEP 454); JNI usage prepares for explicit opt-in (JEP 472); non-generational ZGC is removed (JEP 490); and <strong>JEP 491 eliminates virtual-thread pinning on <code>synchronized</code></strong> — removing the #1 blocker for Java 21 virtual-thread adoption!</div></div></div>
<div class="lz-node"><span class="lz-badge">25</span><div class="lz-nbody"><div class="lz-ntitle">JDK 25 LTS (GA 9/2025) — JEP 506, 512, 519, 514/515 &amp; 521</div><div class="lz-nsub">Collects every JDK 22–25 improvement into an LTS: JEP 491 unpinned virtual threads, finalized <code>ScopedValue</code> (JEP 506), Compact Object Headers as a product option (JEP 519), AOT class loading/profiling ergonomics (JEP 483/514/515), and Generational Shenandoah (JEP 521).</div></div></div>
<div class="lz-node"><span class="lz-badge">26–27</span><div class="lz-nbody"><div class="lz-ntitle">JDK 26 (3/2026) &amp; JDK 27 (9/2026) — JEP 500, 504, 523 &amp; 534</div><div class="lz-nsub">JDK 26 warns when reflection mutates <code>final</code> fields (JEP 500 — preparing JIT to trust <code>final</code> everywhere) and removes the Applet API (JEP 504). JDK 27 makes G1 default in all environments (JEP 523) and enables Compact Object Headers by default (JEP 534).</div></div></div>
</div>

<p>Let's prove these exact mechanisms on JDK 21. First, <strong>JEP 451 (Dynamic Agent Loading)</strong>: when an APM or test library attaches an agent dynamically via <code>agentmain</code>, JDK 21 prints a four-line warning and a future JDK will reject it unless <code>-XX:+EnableDynamicAgentLoading</code> is passed. The clean, future-proof pattern is loading agents <strong>explicitly at startup</strong> with <code>-javaagent:...</code> (calling <code>premain</code>), and setting <code>-XX:-EnableDynamicAgentLoading</code> in CI to catch any library that still tries to sneak in dynamically. Notice also that in our self-attach demo below (<code>DynamicAttachDemo</code> calls <code>VirtualMachine.attach(selfPid)</code> in the <code>dynamic</code> branch), JDK 9+ blocks a JVM from attaching to its <em>own</em> PID by default (<code>java.io.IOException: Can not attach to current VM</code>) so libraries cannot silently instrument their own process; passing <code>-Djdk.attach.allowAttachSelf=true</code> reproduces self-attach (real libraries like ByteBuddy/Mockito worked around that block by spawning a helper subprocess — which is exactly why JEP 451 warns on <em>every</em> dynamic agent load):</p>
<pre><code class="language-java"><span class="tok-comment">// 04-agent/MiniProbeAgent.java — Explicit premain (clean) vs dynamic agentmain (warned by JEP 451)</span>
import java.lang.instrument.Instrumentation;

public class MiniProbeAgent {
    public static void premain(String args, Instrumentation inst) {
        System.out.println("[MiniProbeAgent] premain nap tuong minh qua -javaagent (so lop da nap = "
                + inst.getAllLoadedClasses().length + ")");
    }

    public static void agentmain(String args, Instrumentation inst) {
        System.out.println("[MiniProbeAgent] agentmain nap dong luc dang chay (so lop da nap = "
                + inst.getAllLoadedClasses().length + ")");
    }
}</code></pre>
<pre><code class="language-bash"><span class="tok-comment"># 1. Explicit startup agent via -javaagent: zero warnings on JDK 21+</span>
java -javaagent:build/demo4/mini-agent.jar -cp build/demo4 DynamicAttachDemo build/demo4/mini-agent.jar static

<span class="tok-comment"># 2. Dynamic agent attach at runtime: prints JEP 451 4-line WARNING on JDK 21</span>
<span class="tok-comment"># (-Djdk.attach.allowAttachSelf=true is required on JDK 9+ only because this demo attaches to its own PID)</span>
java -Djdk.attach.allowAttachSelf=true -cp build/demo4 DynamicAttachDemo build/demo4/mini-agent.jar dynamic

<span class="tok-comment"># 3. Verify strict CI switch that disallows dynamic agent loading</span>
java -XX:-EnableDynamicAgentLoading -XX:+PrintFlagsFinal -version 2&gt;&amp;1 | grep EnableDynamicAgentLoading</code></pre>
<div class="out">[MiniProbeAgent] premain nap tuong minh qua -javaagent (so lop da nap = 805)
JDK 21.0.9 | mode=static
Ung dung chay xong binh thuong.
JDK 21.0.9 | mode=dynamic
WARNING: A Java agent has been loaded dynamically (/Users/admin/Documents/claude-scratch-ae6/agy-a-java-core-chuyen-sau/chay/jvc-7-3-nang-cap-java/build/demo4/mini-agent.jar)
WARNING: If a serviceability tool is in use, please run with -XX:+EnableDynamicAgentLoading to hide this warning
WARNING: If a serviceability tool is in use, please run with -Djdk.instrument.traceUsage for more information
WARNING: Dynamic loading of agents will be disallowed by default in a future release
[MiniProbeAgent] agentmain nap dong luc dang chay (so lop da nap = 1090)
Ung dung chay xong binh thuong.
     bool EnableDynamicAgentLoading                = false                                     {product} {command line}</div>

<p>Second, let's run Demo 4B (<code>04c-integrity-risks.java</code>) to witness two things that <strong>still succeed silently on JDK 21</strong> but are directly targeted by <strong>JEP 498 (JDK 24)</strong> and <strong>JEP 500 (JDK 26)</strong> — and see how Java <code>record</code> already enforces true <code>final</code> immutability:</p>
<pre><code class="language-java"><span class="tok-comment">// 04c-integrity-risks.java — Silent on JDK 21, targeted by JEP 498 (JDK 24) &amp; JEP 500 (JDK 26)</span>
import java.lang.reflect.Field;
import java.nio.ByteBuffer;
import sun.misc.Unsafe;

class IntegrityRisksDemo {
    static final class CacheLimit {
        private final int maxEntries;
        CacheLimit(int maxEntries) { this.maxEntries = maxEntries; }
        int maxEntries() { return maxEntries; }
    }

    record SafeCacheLimit(int maxEntries) {}

    public static void main(String[] args) throws Exception {
        System.out.println("=== 1. sun.misc.Unsafe memory-access (JEP 498 canh bao tu JDK 24) ===");
        Field uf = Unsafe.class.getDeclaredField("theUnsafe");
        uf.setAccessible(true);
        Unsafe unsafe = (Unsafe) uf.get(null);
        long addr = unsafe.allocateMemory(8);
        try {
            unsafe.putLong(addr, 0xCAFE_BABEL);
            long val = unsafe.getLong(addr);
            System.out.printf("Unsafe off-heap read = 0x%X (thay the chuan: ByteBuffer.allocateDirect / FFM API JEP 454)%n", val);
        } finally {
            unsafe.freeMemory(addr);
        }

        ByteBuffer direct = ByteBuffer.allocateDirect(8);
        direct.putLong(0, 0xCAFE_BABEL);
        System.out.printf("Direct ByteBuffer read = 0x%X%n", direct.getLong(0));

        System.out.println("&#92;n=== 2. Sua truong final bang reflection (JEP 500 canh bao tu JDK 26) ===");
        CacheLimit regular = new CacheLimit(1000);
        Field maxField = CacheLimit.class.getDeclaredField("maxEntries");
        maxField.setAccessible(true);
        maxField.setInt(regular, 999999);
        System.out.println("Lop thuong: final maxEntries bi doi thanh = " + regular.maxEntries());

        SafeCacheLimit rec = new SafeCacheLimit(1000);
        Field recField = SafeCacheLimit.class.getDeclaredField("maxEntries");
        recField.setAccessible(true);
        try {
            recField.setInt(rec, 999999);
            System.out.println("Record bi doi = " + rec.maxEntries());
        } catch (IllegalAccessException e) {
            System.out.println("Record tu JDK 16 da CHONG sua final: " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }
}</code></pre>
<div class="out">=== 1. sun.misc.Unsafe memory-access (JEP 498 canh bao tu JDK 24) ===
Unsafe off-heap read = 0xCAFEBABE (thay the chuan: ByteBuffer.allocateDirect / FFM API JEP 454)
Direct ByteBuffer read = 0xCAFEBABE

=== 2. Sua truong final bang reflection (JEP 500 canh bao tu JDK 26) ===
Lop thuong: final maxEntries bi doi thanh = 999999
Record tu JDK 16 da CHONG sua final: IllegalAccessException: Can not set final int field IntegrityRisksDemo$SafeCacheLimit.maxEntries to (int)999999</div>

<p><strong>Inside the JVM — why JEP 500 matters for performance too:</strong> because reflection could historically mutate <code>private final</code> fields on ordinary classes (like <code>CacheLimit.maxEntries</code> changing from <code>1000</code> to <code>999999</code> above!), the C2 JIT compiler could <em>not</em> safely constant-fold <code>final</code> fields of ordinary classes. Records (JDK 16+) banned reflective final mutation from day one, allowing HotSpot to treat record components as trusted constants. JEP 500 extends that guarantee across all Java classes — which means older serialization/DI libraries that mutate <code>final</code> fields via reflection instead of calling constructors will start emitting warnings on JDK 26+.</p>

<p><strong>Which third-party library families break most often across 17 → 21 → 25?</strong></p>
<table>
<thead><tr><th>Library family</th><th>Examples</th><th>Why it touches JDK internals</th><th>Upgrade action</th></tr></thead>
<tbody>
<tr><td><strong>Bytecode &amp; mocking</strong></td><td>ByteBuddy, Mockito, CGLIB, ASM, JaCoCo</td><td>Generates class bytecode targeting a specific <code>major_version</code>; Mockito 5 self-attaches ByteBuddy agent.</td><td>Upgrade library version first; configure Mockito's agent explicitly via <code>-javaagent</code> in Surefire/Gradle test args.</td></tr>
<tr><td><strong>Compiler plugins</strong></td><td>Lombok, MapStruct, Error Prone</td><td>Hooks into internal <code>jdk.compiler</code> AST classes that change between feature releases.</td><td>Upgrade plugin version in lockstep with build JDK (never stay on an old Lombok when bumping JDK).</td></tr>
<tr><td><strong>Serialization &amp; ORM</strong></td><td>Gson, Kryo, XStream, Hibernate</td><td>Uses deep reflection into JDK collection fields or mutates <code>final</code> fields during deserialization.</td><td>Move to constructor-based deserialization (records, Jackson creators), upgrade libraries, eliminate <code>--add-opens</code> debt.</td></tr>
<tr><td><strong>Off-heap / Native I/O</strong></td><td>Netty, Protobuf, Chronicle, RocksDB, gRPC</td><td>Uses <code>sun.misc.Unsafe</code> memory-access methods or JNI native libraries.</td><td>Track JEP 498 / JEP 472 warnings in JDK 24/25 CI runs; upgrade to versions adopting <code>VarHandle</code> / FFM API (JEP 454).</td></tr>
</tbody>
</table>

<h3>6. Multi-Release JARs (JEP 238): one JAR serving multiple JDK versions</h3>
<p>Real-world scenario: your company owns 15 backend services. Five services already run on JDK 21, three are on JDK 17, and seven legacy services are still stuck on JDK 8 while waiting for migration budget. All 15 depend on one shared internal library — say <code>ct-codec.jar</code> for CTCache serialization and hex hashing. You want JDK 17/21 services to use the fast built-in <code>java.util.HexFormat</code> without breaking Java 8 services or maintaining two separate Git branches.</p>

<p><strong>Multi-Release JAR (MR-JAR, JEP 238 since Java 9)</strong> solves this cleanly inside a single archive. A standard JAR has only one root tree of <code>.class</code> files. An MR-JAR sets <code>Multi-Release: true</code> in <code>META-INF/MANIFEST.MF</code> and places version-specific class overrides under <code>META-INF/versions/&lt;N&gt;/</code>:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Running on JDK 21</span><span class="lz-v">JVM checks <code>META-INF/versions/21/</code> first → found <code>ct/mrjar/HexEncoder.class</code> (major 65) → loads it.</span></div>
<div class="lz-layer"><span class="lz-k">Running on JDK 17–20</span><span class="lz-v">JVM ignores <code>versions/21/</code>, checks <code>META-INF/versions/17/</code> → loads <code>HexEncoder.class</code> (major 61, uses <code>HexFormat</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Running on JDK 8</span><span class="lz-v">Java 8 does not know about <code>Multi-Release</code> at all — it simply ignores <code>META-INF/versions/</code> and loads the root <code>ct/mrjar/HexEncoder.class</code> (major 52).</span></div>
</div>

<p>Let's build, inspect, and execute a real 3-version MR-JAR (Java 8 base + JDK 17 + JDK 21) in Demo 5 (<code>05-mrjar/</code>):</p>
<pre><code class="language-java"><span class="tok-comment">// src-base/ct/mrjar/HexEncoder.java (compiled with --release 8)</span>
package ct.mrjar;

public final class HexEncoder {
    private static final char[] DIGITS = "0123456789abcdef".toCharArray();
    public static String implName() { return "base (JDK 8 loop)"; }
    public static String toHex(byte[] data) {
        char[] out = new char[data.length * 2];
        for (int i = 0; i &lt; data.length; i++) {
            int v = data[i] &amp; 0xFF;
            out[i * 2] = DIGITS[v &gt;&gt;&gt; 4];
            out[i * 2 + 1] = DIGITS[v &amp; 0x0F];
        }
        return new String(out);
    }
}

<span class="tok-comment">// src-21/ct/mrjar/HexEncoder.java (compiled with --release 21, placed in META-INF/versions/21/)</span>
package ct.mrjar;

import java.util.HexFormat;

public final class HexEncoder {
    public static String implName() {
        return "META-INF/versions/21 (HexFormat on JDK " + Runtime.version().feature() + ")";
    }
    public static String toHex(byte[] data) { return HexFormat.of().formatHex(data); }
}</code></pre>
<pre><code class="language-bash"><span class="tok-comment"># Compile base (major 52), v17 (major 61), v21 (major 65) and package into ONE JAR</span>
javac --release 8 -d build/demo5/base 05-mrjar/src-base/ct/mrjar/*.java
javac --release 17 -d build/demo5/v17 05-mrjar/src-17/ct/mrjar/HexEncoder.java
javac --release 21 -d build/demo5/v21 05-mrjar/src-21/ct/mrjar/HexEncoder.java
jar --create --file build/demo5/ct-codec-mr.jar --main-class ct.mrjar.MrJarMain &#92;
    -C build/demo5/base . --release 17 -C build/demo5/v17 . --release 21 -C build/demo5/v21 .

jar tf build/demo5/ct-codec-mr.jar
unzip -p build/demo5/ct-codec-mr.jar META-INF/MANIFEST.MF
java -jar build/demo5/ct-codec-mr.jar</code></pre>
<div class="out">META-INF/
META-INF/MANIFEST.MF
ct/
ct/mrjar/
ct/mrjar/HexEncoder.class
ct/mrjar/MrJarMain.class
META-INF/versions/17/
META-INF/versions/17/ct/
META-INF/versions/17/ct/mrjar/
META-INF/versions/17/ct/mrjar/HexEncoder.class
META-INF/versions/21/
META-INF/versions/21/ct/
META-INF/versions/21/ct/mrjar/
META-INF/versions/21/ct/mrjar/HexEncoder.class
Manifest-Version: 1.0
Created-By: 21.0.9 (Homebrew)
Main-Class: ct.mrjar.MrJarMain
Multi-Release: true
Runtime JDK  = 21.0.9
Loaded impl  = META-INF/versions/21 (HexFormat on JDK 21)
Hex output   = 435443616368652d7632</div>

<p>Verify the bytecode classfile versions inside that single JAR and watch what happens when you run <code>jdeps</code> on an MR-JAR without vs with <code>--multi-release</code>:</p>
<pre><code class="language-bash">javap -v build/demo5/base/ct/mrjar/HexEncoder.class | grep "major version"
javap -v build/demo5/v17/ct/mrjar/HexEncoder.class | grep "major version"
javap -v build/demo5/v21/ct/mrjar/HexEncoder.class | grep "major version"
jdeps build/demo5/ct-codec-mr.jar
jdeps --multi-release 17 -v build/demo5/ct-codec-mr.jar | grep HexEncoder</code></pre>
<div class="out">  major version: 52
  major version: 61
  major version: 65
Error: ct-codec-mr.jar is a multi-release jar file but --multi-release option is not set
   17/ct.mrjar.HexEncoder                             -&gt; java.lang.Object                                   java.base
   17/ct.mrjar.HexEncoder                             -&gt; java.lang.String                                   java.base
   17/ct.mrjar.HexEncoder                             -&gt; java.util.HexFormat                                java.base
   ct.mrjar.MrJarMain                                 -&gt; 17/ct.mrjar.HexEncoder                             ct-codec-mr.jar</div>

<p>That single error — <code>is a multi-release jar file but --multi-release option is not set</code> — is one of the most common stumbling blocks when developers first run <code>jdeps</code> against major libraries such as Log4j 2 or <code>jackson-core</code> (which ship as MR-JARs). Passing <code>--multi-release 21</code> tells <code>jdeps</code> which version branch to resolve.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — breaking an MR-JAR in two silent ways: API drift and fat-JAR repackaging.</strong> First, JEP 238 requires every version-specific class under <code>META-INF/versions/N/</code> to expose the <strong>exact same public API</strong> as the base class (only internal implementation changes — if you add a public method only in <code>versions/21/</code>, callers compiled against JDK 21 fail at runtime on JDK 8/17). Second, if a build tool repackages dependencies into a single uber-JAR (for example Maven Shade Plugin without a <code>ManifestResourceTransformer</code> setting <code>Multi-Release: true</code>), the manifest header gets dropped — the JVM silently ignores every <code>META-INF/versions/*</code> folder and runs legacy Java 8 fallback code everywhere (including older, slower, or less secure paths).</p></div>

<h3>7. A step-by-step tested upgrade plan and multi-JDK CI matrix</h3>
<p>Never treat a Java upgrade as one giant "big-bang" branch that stays open for three weeks while changing the JDK, Spring Boot, Gradle/Maven, JVM flags, and 200 files to <code>record</code> at the same time. When something breaks in staging, you will have zero idea which change caused it, and rolling back the runtime will mean rolling back weeks of code refactors. Instead, execute six small, independently shippable phases:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Phase 1</span><span class="lz-t">Static audit</span><span class="lz-d">Run <code>jdeps --jdk-internals --multi-release 21</code>, <code>jdeprscan --release 21 --for-removal</code>, and grep every Dockerfile/Helm chart/script for legacy <code>-XX</code> flags.</span></div>
<div class="lz-step"><span class="lz-k">Phase 2</span><span class="lz-t">Lock test &amp; baseline</span><span class="lz-d">Verify unit, integration, and HTTP tests are green on the old JDK; capture baseline p95/p99 latency, heap RSS, and GC pauses.</span></div>
<div class="lz-step"><span class="lz-k">Phase 3</span><span class="lz-t">Upgrade build &amp; deps</span><span class="lz-d">Bump Maven/Gradle plugins and core libraries (Lombok, Jackson, Mockito, ByteBuddy, Netty) while keeping old <code>--release</code> and old runtime.</span></div>
<div class="lz-step"><span class="lz-k">Phase 4</span><span class="lz-t">Multi-JDK CI &amp; runtime swap</span><span class="lz-d">Add target JDK to CI matrix alongside old JDK; run future-readiness flags (<code>--finalization=disabled</code>, <code>-XX:-EnableDynamicAgentLoading</code>); deploy new JRE running old bytecode first so rollback is 1-line.</span></div>
<div class="lz-step"><span class="lz-k">Phase 5</span><span class="lz-t">Bump <code>--release</code> &amp; pay debt</span><span class="lz-d">Raise <code>--release</code> + <code>maven-enforcer-plugin</code>, remove temporary <code>--add-opens</code>, compare staging JFR/GC metrics against Phase 2 baseline, canary rollout.</span></div>
<div class="lz-step"><span class="lz-k">Phase 6</span><span class="lz-t">Adopt new features</span><span class="lz-d">Only in separate PRs after production is stable: adopt Virtual Threads (21), <code>ScopedValue</code> (25), Compact Object Headers (25), records, and pattern matching.</span></div>
</div>

<p>In Phase 4, a <strong>multi-JDK CI matrix</strong> gives you continuous proof that the same codebase passes on both your current production LTS and your next target LTS — plus a canary job with strict Integrity-by-Default flags so warnings never ambush you next year. Example GitHub Actions configuration <em>(CI YAML illustration — not executed locally here)</em>:</p>
<pre><code class="language-yaml"><span class="tok-comment"># .github/workflows/jdk-matrix.yml — Multi-JDK upgrade verification matrix (illustration)</span>
jobs:
  test-matrix:
    runs-on: ubuntu-latest
    strategy:
      fail-fast: false
      matrix:
        include:
          - java: '17'
            extra_opts: ''
          - java: '21'
            extra_opts: ''
          - java: '21'
            name: '21-future-strict'
            extra_opts: '--finalization=disabled -XX:-EnableDynamicAgentLoading -Djava.security.manager=disallow'
          - java: '25'
            extra_opts: '--finalization=disabled'
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: &#36;{{ matrix.java }}
      - name: Run full test suite with runtime flags
        env:
          JDK_JAVA_OPTIONS: &#36;{{ matrix.extra_opts }}
        run: ./mvnw -B clean verify</code></pre>

<p><strong>Security &amp; real-world incident — why disciplined pipelines and managed dependencies decide incident response speed:</strong> when <strong>Log4Shell (<a href="https://nvd.nist.gov/vuln/detail/CVE-2021-44228" target="_blank" rel="noopener">CVE-2021-44228</a>, December 2021)</strong> hit the Java ecosystem, patching did <em>not</em> require a JDK upgrade — Log4j 2.17.x ran on Java 8, and Log4j 2.12.x backported fixes for Java 7. What actually separated teams that patched in hours from teams that scrambled for weeks was having <strong>automated build/test/deploy pipelines and clean, managed dependency trees</strong>: without them, teams could not safely bump a single JAR and had to rely on emergency workarounds (like <code>-Dlog4j2.formatMsgNoLookups=true</code> or stripping <code>JndiLookup.class</code> from fat JARs) through repeated follow-up advisories. Newer JDK patch levels did provide a <em>partial</em> defense-in-depth layer — <code>com.sun.jndi.ldap.object.trustURLCodebase=false</code> became the default in JDK 8u191 / 11.0.1, blocking remote LDAP classloading (though not local gadget chains or data exfiltration, so patching Log4j remained mandatory). Keeping your JDK within one LTS of current (17 → 21 → 25) reinforces that same engineering discipline while continuously inheriting platform hardening such as JEP 290/415 deserialization filters, TLS 1.3 (JEP 332), disabled legacy TLS 1.0/1.1, and Integrity by Default (JEP 451/486/498/500).</p>

<p><strong>Short comparison with Node.js (for learners coming from <a href="/courses/nodejs">Node.js</a>):</strong> if you have upgraded Node 14 → 20 → 22 (see <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-4-node">Legacy Code 7.4 — Node upgrade</a>), you know that runtime breakage usually centers on CommonJS vs ESM, OpenSSL 3 crypto defaults, and rebuilding native C++ addons (<code>node-gyp</code>). Java has one huge operational advantage and one distinct complexity: Java decouples <strong>compiler JDK</strong>, <strong>bytecode target (<code>--release</code>)</strong>, and <strong>runtime JVM</strong>, so you can upgrade the JVM container first while keeping existing bytecode unchanged (giving a clean 1-line rollback), and libraries can ship a single Multi-Release JAR serving multiple runtimes simultaneously. On the flip side, Java's long-lived JVM flags (<code>-XX</code>), bytecode-manipulating frameworks (Lombok, Mockito, Hibernate), and module encapsulation require auditing both runtime flags and bytecode tools — not just <code>package.json</code>.</p>

<h3>8. How teams do this in production</h3>
<ul>
<li><strong>Follow the 2-year LTS train systematically:</strong> mature Java engineering teams treat LTS upgrades (17 → 21 → 25) as routine quarterly/yearly engineering hygiene rather than an emergency rewrite when a framework drops support.</li>
<li><strong>Treat JVM <code>WARNING:</code> lines as CI defects:</strong> collect stderr warnings during integration tests (JEP 451 dynamic agents, JEP 498 <code>Unsafe</code>, deprecated <code>-XX</code> flags, terminally deprecated APIs). Today's warning is the next LTS's hard crash.</li>
<li><strong>Track every <code>--add-opens</code> and opt-in flag in a debt register:</strong> never dump ten <code>--add-opens</code> flags into a Helm chart without comments. Annotate each line with the offending library name, version, and ticket ID so it gets deleted the moment that library ships a fix.</li>
<li><strong>Canary deploy + compare JVM telemetry before cutting over 100%:</strong> because GC defaults and ergonomics shift across versions, compare p99 latency, allocation rate, GC pause time, and container RSS between one canary pod on the new JDK and baseline pods on the old JDK (you will learn JFR, thread dumps, and heap dumps deeply in Chapter 12).</li>
<li><strong>Connection to Lab 7.4 and CTCache:</strong> in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-4-lab">Lesson 7.4 — Lab Chapter 7</a>, you will audit and package a modular/multi-release build of the capstone <strong>CTCache</strong> project (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-1-ctcache-de-bai">Lesson 14.1</a>) ready for JDK 21 and prepared for JDK 25+.</li>
</ul>

<div class="note-ct"><strong>Real-world connection (Docker on VPS):</strong> just like pinning an explicit Node LTS tag and memory limit (<code>--max-old-space-size</code>) in your Docker setup for <code>cuongthai.com</code>, when you deploy a Spring Boot or Java service in Docker on a VPS, pin a maintained JDK distribution tag (e.g. <code>eclipse-temurin:21-jre-alpine</code> or Debian slim), audit every <code>JAVA_OPTS</code> flag against <code>java -XX:+PrintFlagsFinal -version</code> on the target image, replace obsolete <code>-XX:MaxRAMFraction</code> with <code>-XX:MaxRAMPercentage</code>, and always test the container locally with strict flags before pushing.</div>

<h3>9. What interviewers will ask</h3>
<ol>
<li><strong>[Fresher / 1 year] How does <code>jdeprscan</code> differ from <code>jdeps --jdk-internals</code>, and when do you pass <code>--for-removal</code>?</strong><br>
<em>Model answer:</em> <code>jdeps --jdk-internals</code> scans for usage of unsupported internal JDK classes (like <code>sun.misc.Unsafe</code> or <code>sun.security.*</code>) that break under strong encapsulation or future internal removals. <code>jdeprscan</code> scans compiled bytecode against the official Java SE deprecation catalog for a target <code>--release</code>. Passing <code>--for-removal</code> filters strictly for APIs marked <code>@Deprecated(forRemoval=true)</code> (such as <code>Object.finalize()</code>, <code>System.getSecurityManager()</code>, <code>new Integer(int)</code>) so you prioritize items that will actually be deleted.<br>
<em>Follow-up "why":</em> Why can <code>jdeprscan</code> detect deprecated calls even when developers wrote <code>@SuppressWarnings("removal")</code> or inside third-party JARs without source code? Because <code>@SuppressWarnings</code> has <code>SOURCE</code> retention (erased before bytecode), and <code>jdeprscan</code> reads the constant pool and method descriptors straight out of <code>.class</code> files.<br>
<em>Common mistake:</em> Running only <code>javac -Xlint:deprecation</code> on your own code and forgetting that third-party JARs in <code>lib/</code> may call removed APIs.</li>

<li><strong>[1–2 years] A Java 8 microservice's JAR runs fine, we don't even recompile it, we only change the Docker base image to JDK 21 — and the container crashes immediately on startup. Name three runtime causes.</strong><br>
<em>Model answer:</em> (1) Removed <code>-XX</code> flags in <code>JAVA_OPTS</code> such as <code>-XX:+UseConcMarkSweepGC</code> (CMS removed in JDK 14), <code>-XX:MaxPermSize</code>, <code>-XX:+PrintGCDateStamps</code>, or <code>-XX:+UseBiasedLocking</code> cause HotSpot to exit with <code>Unrecognized VM option</code>. (2) Missing Java EE classes removed in JDK 11 (JEP 320, e.g. <code>javax.xml.bind</code>) throw <code>NoClassDefFoundError</code> at startup. (3) Deep reflection into JDK internals without <code>--add-opens</code> throws <code>InaccessibleObjectException</code> (JEP 403), or calling <code>System.setSecurityManager</code> throws <code>UnsupportedOperationException</code>.<br>
<em>Follow-up "why":</em> Why shouldn't you "fix" the crash by adding <code>-XX:+IgnoreUnrecognizedVMOptions</code>? Because it silently swallows removed flags (leaving you on a different GC than you think) <em>and</em> swallows typos in critical flags like <code>-XX:MaxRAMPercentage</code> or <code>-XX:+HeapDumpOnOutOfMemoryError</code>.<br>
<em>Common mistake:</em> Assuming "Java is backwards-compatible, so old bytecode always boots on a newer JRE." Bytecode format is backwards-compatible, but VM flags, removed EE modules, and encapsulated internals are not.</li>

<li><strong>[2–3 years] Why is Java removing <code>finalize()</code> (JEP 421) and <code>SecurityManager</code> (JEP 411/486)? How do you migrate off <code>finalize()</code> safely without introducing a memory leak?</strong><br>
<em>Model answer:</em> <code>SecurityManager</code> was designed for 1990s browser applets, imposes high maintenance cost, and is superseded by OS/container isolation — deprecated in 17, disallowed by default in 18–23, permanently disabled in 24 (JEP 486). <code>finalize()</code> has unpredictable timing, adds GC overhead, risks stalling the single <code>Finalizer</code> thread, allows object resurrection, and enables finalizer attacks. Migrate to <code>AutoCloseable</code> + <code>try-with-resources</code> for deterministic release, optionally backed by <code>java.lang.ref.Cleaner</code> as a safety net — and verify with <code>--finalization=disabled</code> in tests.<br>
<em>Follow-up "why":</em> What is the #1 bug developers write when migrating <code>finalize()</code> to <code>Cleaner</code>? Passing a lambda or non-static inner class that captures <code>this</code> — the <code>Cleaner</code> then holds a strong reference to the target object via the cleaning action, so it never becomes phantom-reachable and leaks forever. The cleaning state must live in a <code>static</code> nested class.<br>
<em>Common mistake:</em> Treating <code>Cleaner</code> as a drop-in replacement for <code>close()</code> rather than a fallback safety net.</li>

<li><strong>[3–4 years] You are planning an upgrade from Java 17 to 21 and preparing for 25/26. What does "Integrity by Default" mean, which JEPs affect your libraries and CI, and why did JDK 16 records already differ from regular classes regarding <code>final</code> fields?</strong><br>
<em>Model answer:</em> Integrity by Default means libraries can no longer silently break JVM invariants (mutating memory via <code>Unsafe</code>, attaching agents dynamically, calling JNI, mutating <code>final</code> fields) without explicit opt-in from the application operator at startup. Concretely: JEP 451 (JDK 21) warns on dynamic agent loading (fix: explicit <code>-javaagent</code> and test with <code>-XX:-EnableDynamicAgentLoading</code>); JEP 486 (24) disables Security Manager; JEP 498 (24) warns on <code>sun.misc.Unsafe</code> memory-access methods; JEP 472 (24) prepares JNI restrictions; JEP 491 (JDK 24, so it is available in LTS 25) unpins <code>synchronized</code> on virtual threads; and JEP 500 (26) warns on reflective <code>final</code> mutation. Records banned reflective <code>final</code> mutation since JDK 16 so the JIT can treat record fields as trusted constants for constant folding, whereas ordinary classes allowed reflection to break <code>final</code>.<br>
<em>Follow-up "why":</em> How do you catch these regressions before they hit production on JDK 25/26? Run a multi-JDK CI matrix that tests current LTS + next LTS + a strict canary job with <code>--finalization=disabled</code> and <code>-XX:-EnableDynamicAgentLoading</code>, and fail or alert on new JVM <code>WARNING:</code> lines in test logs.<br>
<em>Common mistake:</em> Thinking 17 → 21 → 25 is "just changing one version number in pom.xml" and ignoring JVM warnings in build logs.</li>

<li><strong>[3–4 years] How do you ship a single shared internal SDK JAR that runs on Java 8 legacy services while taking advantage of Java 17/21 APIs on upgraded services? What breaks it in real builds?</strong><br>
<em>Model answer:</em> Package it as a <strong>Multi-Release JAR (JEP 238)</strong>: compile the base implementation with <code>--release 8</code> at the JAR root, compile JDK 17/21 overrides with <code>--release 17</code> / <code>21</code> under <code>META-INF/versions/17/</code> and <code>META-INF/versions/21/</code>, and set <code>Multi-Release: true</code> in <code>META-INF/MANIFEST.MF</code>. All version-specific classes must preserve the exact same public API.<br>
<em>Follow-up "why":</em> What two real-world tooling issues bite teams using MR-JARs? (1) Fat-JAR plugins (like Maven Shade) that overwrite or omit <code>Multi-Release: true</code> in the merged manifest, silently disabling all versioned overrides. (2) Running <code>jdeps</code> without <code>--multi-release &lt;N&gt;</code>, which fails immediately on any MR-JAR.<br>
<em>Common mistake:</em> Putting a brand-new public method only inside <code>META-INF/versions/21/</code> — breaking callers running on JDK 8 or 17 with <code>NoSuchMethodError</code>.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li><strong>Audit legacy JVM flags:</strong> run <code>java -XX:+UseConcMarkSweepGC -version</code>, <code>java -XX:+UseBiasedLocking -version</code>, <code>java -XX:+PrintGCDetails -version</code>, and <code>java -XX:MaxRAMFraction=2 -version</code> on JDK 21. Group each flag into <em>Removed</em> vs <em>Deprecated</em> and write the modern JDK 21 equivalent for each one.</li>
<li><strong>Run the <code>jdeprscan</code> + <code>jdeps</code> combo:</strong> compile <code>chay/jvc-7-3-nang-cap-java/02-ma-cu-ctcache.java</code>, then run <code>jdeprscan --release 21 --for-removal</code> and <code>jdeps --jdk-internals</code> on the output folder. Refactor a copy of the class to eliminate every single <code>forRemoval=true</code> warning (use <code>Integer.valueOf</code>, <code>URI.create(...).toURL()</code>, remove <code>finalize()</code>, <code>getSecurityManager()</code>, and <code>Thread.stop()</code>) and re-run <code>jdeprscan</code> until it prints zero warnings.</li>
<li><strong>Test JEP 421 readiness:</strong> run <code>chay/jvc-7-3-nang-cap-java/03b-finalization-vs-cleaner.java</code> once normally and once with <code>java --finalization=disabled</code>. Then intentionally break <code>ModernBuffer</code> in a copy by replacing <code>new ReleaseAction(name)</code> with a lambda that reads <code>this.toString()</code> — observe why <code>Modern-QuenClose</code> stops getting cleaned by GC!</li>
<li><strong>Build &amp; inspect an MR-JAR:</strong> compile the three versions under <code>chay/jvc-7-3-nang-cap-java/05-mrjar/</code> into <code>ct-codec-mr.jar</code>, verify <code>Multi-Release: true</code> in <code>MANIFEST.MF</code>, run it on JDK 21, and compare <code>jdeps --multi-release base -v</code> against <code>jdeps --multi-release 21 -v</code>.</li>
</ol>
<p><strong>Done when:</strong> your refactored copy of <code>02-ma-cu-ctcache.java</code> produces 0 lines of warnings from <code>jdeprscan --release 21</code>, you can explain from real output why <code>--finalization=disabled</code> guarantees <code>finalize()</code> stays <code>0</code> while <code>Modern-TryWithResources</code> always runs deterministically via <code>close()</code> (and why <code>Modern-QuenClose</code>'s <code>Cleaner</code> execution depends on GC scheduling), and your <code>ct-codec-mr.jar</code> prints <code>Loaded impl = META-INF/versions/21 (HexFormat on JDK 21)</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">jdeprscan</span><span class="v">JDK tool that scans compiled <code>.class</code>/<code>.jar</code> bytecode for calls or overrides of deprecated and <code>forRemoval=true</code> APIs.</span></div>
<div class="kv"><span class="k">VM option lifecycle</span><span class="v">HotSpot's four-stage flag deprecation path: Active → Deprecated (warns) → Obsolete (ignored + warns) → Expired/Removed (aborts startup).</span></div>
<div class="kv"><span class="k">Integrity by Default</span><span class="v">OpenJDK initiative (JDK 21–26+) requiring explicit startup flags whenever code breaks JVM invariants (dynamic agents, <code>Unsafe</code>, JNI, <code>final</code> mutation).</span></div>
<div class="kv"><span class="k">Finalization (JEP 421)</span><span class="v">Legacy <code>Object.finalize()</code> cleanup mechanism deprecated for removal; testable today with <code>--finalization=disabled</code> and replaced by <code>AutoCloseable</code> + <code>Cleaner</code>.</span></div>
<div class="kv"><span class="k">Cleaner</span><span class="v"><code>java.lang.ref.Cleaner</code> (JDK 9+) — phantom-reference cleanup safety net whose action must live in a <code>static</code> class that never references the registered object.</span></div>
<div class="kv"><span class="k">Security Manager (JEP 411/486)</span><span class="v">1990s sandbox API deprecated in JDK 17, disallowed by default in JDK 18–23, and permanently disabled in JDK 24.</span></div>
<div class="kv"><span class="k">Multi-Release JAR (JEP 238)</span><span class="v">Single JAR with <code>Multi-Release: true</code> holding base classes plus versioned overrides under <code>META-INF/versions/&lt;N&gt;/</code> sharing the same public API.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A Java upgrade changes three independent layers — <strong>build JDK</strong>, <strong><code>--release</code> bytecode target</strong>, and <strong>runtime JVM + <code>-XX</code> flags</strong>; change and ship them one layer at a time so every rollback stays small.</li>
<li>Removed Java EE modules (JEP 320), <code>javax</code> → <code>jakarta</code> (EE specs only — never JDK-owned <code>javax.sql</code>/<code>javax.crypto</code>), and strong encapsulation (JEP 396/403) hit the 8 → 17 leg, while removed <code>-XX</code> flags (<code>UseConcMarkSweepGC</code>, <code>UseBiasedLocking</code>, <code>MaxPermSize</code>) kill containers at startup before <code>main()</code> runs.</li>
<li>Run <strong>both</strong> <code>jdeprscan --release 21 --for-removal</code> and <code>jdeps --jdk-internals</code> before upgrading — they audit compiled bytecode (including third-party JARs) and catch completely different risks.</li>
<li><code>SecurityManager</code> is disallowed by default on JDK 21 and permanently disabled on JDK 24 (JEP 486); test readiness for finalization removal right now with <code>--finalization=disabled</code> (JEP 421) and migrate to <code>AutoCloseable</code> + <code>static</code>-state <code>Cleaner</code>.</li>
<li>The 17 → 21 → 25 → 26 roadmap centers on <strong>Integrity by Default</strong> (JEP 451 dynamic agents, JEP 498 <code>Unsafe</code>, JEP 472 JNI, JEP 500 <code>final</code> mutation) alongside major runtime wins like unpinned <code>synchronized</code> on virtual threads (JEP 491) and <code>ScopedValue</code> (JEP 506).</li>
<li>Use <strong>Multi-Release JARs (JEP 238)</strong> for shared libraries spanning multiple JDKs (preserving <code>Multi-Release: true</code> and identical public APIs), and gate every upgrade with a <strong>multi-JDK CI matrix</strong> plus staging telemetry baselines.</li>
</ul>

<a class="link-card" href="https://openjdk.org/jeps/403" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">JEP 403 — Strongly Encapsulate JDK Internals</span><span class="lc-sub">Official OpenJDK specification explaining why <code>--illegal-access</code> was removed in JDK 17 and how <code>--add-opens</code> works.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/421" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">JEP 421 — Deprecate Finalization for Removal</span><span class="lc-sub">Full technical rationale for retiring <code>Object.finalize()</code>, testing with <code>--finalization=disabled</code>, and migrating to <code>AutoCloseable</code> and <code>Cleaner</code>.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/projects/jdk/21/" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">OpenJDK — JDK 21 Project &amp; JEP List</span><span class="lc-sub">Authoritative index of all JDK 21 LTS JEPs including Virtual Threads (444), Generational ZGC (439), and JEP 451 (dynamic agents).</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Oracle JDK 21 Tool Reference — java</span><span class="lc-sub">Official manual for JVM flags, Unified Logging (<code>-Xlog</code>), <code>--finalization</code>, <code>--add-opens</code>, and deprecated/removed options.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/troubleshoot/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Oracle JDK 21 Troubleshooting Guide</span><span class="lc-sub">Official reference for diagnosing runtime startup errors, memory/GC regressions, and diagnostic flags during upgrades.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.3 · Nâng cấp Java 8 → 17 → 21 → 25</span>
<h2>Nâng cấp dự án thật từ Java 8 lên 17, 21 và 25: thứ gì vỡ ở tầng biên dịch, thứ gì vỡ ở tầng runtime, và lập kế hoạch từng bước có kiểm thử</h2>
<p class="lead">Làm cho một dự án Java 8 cũ biên dịch được trên JDK 17 hay 21 mới chỉ là một nửa chặng đường. Ngoài thực tế production (môi trường vận hành thật), các đợt nâng cấp thường gãy ở <strong>tầng runtime JVM (máy ảo Java lúc chạy)</strong>: container Docker từ chối khởi động vì một cờ <code>-XX</code> đã bị gỡ như <code>-XX:+UseConcMarkSweepGC</code>, một thư viện bên thứ ba nổ <code>UnsupportedOperationException</code> khi gọi <code>SecurityManager</code> hay <code>Thread.stop()</code>, tài nguyên âm thầm rò rỉ khi finalization (cơ chế dọn dẹp trước khi gom rác) bị tắt, hoặc một cảnh báo reflection / <code>Unsafe</code> / agent động biến thành lỗi cứng trên JDK 24–26. Bài này trang bị cho bạn bản đồ nâng cấp ở tầng runtime từ Java 8 → 17 → 21 → 25 (và nhìn trước 26/27), kiểm chứng bằng lệnh chạy thật trên JDK 21: kiểm kê bằng <code>jdeprscan</code> và <code>jdeps</code>, thay <code>finalize()</code> bằng <code>Cleaner</code>, đón đầu lộ trình <strong>Integrity by Default</strong> (toàn vẹn mặc định — JEP 451, 486, 498, 500), đóng gói <strong>Multi-Release JAR</strong> (tệp JAR đa phiên bản — JEP 238), và lập kế hoạch nâng cấp từng bước có ma trận kiểm thử nhiều JDK.</p>

<h3>Học xong bài này bạn làm được gì</h3>
<ul>
<li>Tách rạch ròi ba đòn bẩy độc lập của một đợt nâng cấp Java — <strong>JDK dùng để build</strong>, <strong>mức bytecode đích (<code>--release</code>)</strong>, và <strong>JVM chạy thật (cùng bộ cờ <code>-XX</code>)</strong> — và giải thích vì sao việc gỡ Java EE (JEP 320), đổi <code>javax</code> → <code>jakarta</code> và đóng gói mạnh (JEP 396/403) tác động ở các tầng khác nhau.</li>
<li>Soát toàn bộ script khởi động và Dockerfile theo vòng đời cờ HotSpot (<code>Deprecated</code> → <code>Obsolete</code> → <code>Expired/Removed</code>), chứng minh trực tiếp vì sao <code>-XX:+UseConcMarkSweepGC</code> hay <code>-XX:+UseBiasedLocking</code> làm chết khởi động trên JDK 21 và vì sao <code>-XX:+IgnoreUnrecognizedVMOptions</code> là đường tắt cực kỳ nguy hiểm.</li>
<li>Quét bytecode đã biên dịch và cả JAR bên thứ ba một cách có hệ thống bằng cặp đôi <code>jdeprscan --release 21 --for-removal</code> và <code>jdeps --jdk-internals</code> trước khi viết bất kỳ commit nâng cấp nào.</li>
<li>Giải thích từ mã nguồn JDK 21 thật (<code>Object.java</code> và <code>Cleaner.java</code>) vì sao <strong>Security Manager</strong> (trình quản lý bảo mật — JEP 411/486) và <strong>Finalization</strong> (JEP 421) bị loại bỏ, kiểm thử độ sẵn sàng ngay hôm nay với <code>--finalization=disabled</code>, và tránh bẫy rò rỉ bộ nhớ kinh điển khi viết lambda cho <code>Cleaner</code>.</li>
<li>Nắm chắc chặng <strong>17 → 21 → 25 → 26</strong> xoay quanh <em>Integrity by Default</em> (JEP 451 agent động, JEP 498 cảnh báo <code>sun.misc.Unsafe</code>, JEP 472 hạn chế JNI, JEP 491 <code>synchronized</code> hết ghim virtual thread, JEP 500 sửa trường <code>final</code>), tự đóng gói một <strong>Multi-Release JAR</strong> (JEP 238) chạy thật, và thiết kế ma trận CI kiểm thử đa JDK.</li>
</ul>

<div class="callout ok"><p>↪ Đã học ở các bài khác trên web: <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-1-java-8-17">Đọc code cũ &amp; Refactor 7.1 — Java 8 → 17/21</a> đã đi từng bước 5 commit nâng Java 8 → 17 (<code>--release</code> vs <code>source/target</code>, gỡ <code>javax.xml.bind</code>, <code>InaccessibleObjectException</code>, đổi locale CLDR và <code>maven-enforcer-plugin</code>); <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-2-spring-boot-3">7.2 — Spring Boot 2 → 3</a> đã thực hành đổi <code>javax.*</code> → <code>jakarta.*</code>, Spring Security 6 và properties migrator; <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-3-openrewrite">7.3 — OpenRewrite</a> cùng <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-5-lab">Lab 7.5</a> đã tự động hoá di trú Jakarta EE có kiểm thử; còn <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs3-on">PRO192 CS.3</a> luyện đưa cú pháp Java 21 về JDK 8. Trong chính khoá này, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-1-tung-phien-ban">Bài 7.1</a> đã lập bản đồ JEP 8 → 27 và <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">Bài 7.2</a> đã mổ xẻ JPMS và <code>--add-opens</code>. Bài này <strong>KHÔNG</strong> giảng lại chuỗi 5 commit 8 → 17 hay nâng Spring Boot 2 → 3 nữa, mà dành toàn bộ chiều sâu cho <strong>phía runtime JVM, chặng 17 → 21 → 25/26, <code>jdeprscan</code>, Security Manager &amp; Finalization, Multi-Release JAR và ma trận kiểm thử nhiều JDK</strong>.</p></div>

<h3>0. Chuẩn bị và chuỗi lệnh chạy thử từng bước</h3>
<p>Mọi output terminal dưới đây đều được chép nguyên văn từ lần chạy thật trên máy soạn (<strong>JDK 21.0.9 OpenJDK Homebrew, macOS arm64, 10 lõi</strong> — cỡ trang nhớ OS, giới hạn heap tự tính và số lớp đã nạp trên máy bạn sẽ khác đôi chút, nhưng mọi lỗi cờ JVM, cảnh báo <code>jdeprscan</code> và ngoại lệ runtime đều tuân theo đúng đặc tả JDK 21). Tất cả thí nghiệm dùng đúng công cụ đi kèm JDK 21, không cài thêm thư viện ngoài:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Thử các cờ JVM -XX &amp; "sát thủ khởi động" từ thời Java 8 trên JDK 21</span>
java -XX:+UseConcMarkSweepGC -version
java -XX:+UseBiasedLocking -version
java -XX:MaxPermSize=256m -version
java -XX:+PrintGCDetails -version
java -XX:MaxRAMFraction=2 -version
java -Djava.endorsed.dirs=/tmp -version
java -Djava.ext.dirs=/tmp -version
java -Xbootclasspath/p:/tmp -version
java -XX:+PrintFlagsFinal -version | grep -E "UseG1GC|UseZGC|MaxRAMPercentage|EnableDynamicAgentLoading|ZGenerational"

<span class="tok-comment"># 2. Quét bytecode cũ bằng jdeprscan và jdeps</span>
javac -Xlint:deprecation,removal -d build/demo2 02-ma-cu-ctcache.java
jdeprscan --release 21 build/demo2
jdeprscan --release 21 --for-removal build/demo2
jdeps --jdk-internals build/demo2
java -cp build/demo2 LegacyCacheNode

<span class="tok-comment"># 3. Thử nghiệm SecurityManager (JEP 411/486) và Finalization vs Cleaner (JEP 421)</span>
java 03a-security-manager.java
java -Djava.security.manager=allow 03a-security-manager.java
java 03b-finalization-vs-cleaner.java
java --finalization=disabled 03b-finalization-vs-cleaner.java

<span class="tok-comment"># 4. Integrity by Default: -javaagent tường minh so với gắn động (JEP 451), Unsafe (JEP 498), sửa final (JEP 500)</span>
javac -d build/demo4 04-agent/MiniProbeAgent.java 04-agent/DynamicAttachDemo.java
jar cfm build/demo4/mini-agent.jar 04-agent/MANIFEST.MF -C build/demo4 MiniProbeAgent.class
java -javaagent:build/demo4/mini-agent.jar -cp build/demo4 DynamicAttachDemo build/demo4/mini-agent.jar static
java -Djdk.attach.allowAttachSelf=true -cp build/demo4 DynamicAttachDemo build/demo4/mini-agent.jar dynamic
java 04c-integrity-risks.java

<span class="tok-comment"># 5. Multi-Release JAR (JEP 238): một tệp JAR chạy trên cả Java 8, 17 và 21</span>
javac --release 8 -d build/demo5/base 05-mrjar/src-base/ct/mrjar/*.java
javac --release 17 -d build/demo5/v17 05-mrjar/src-17/ct/mrjar/HexEncoder.java
javac --release 21 -d build/demo5/v21 05-mrjar/src-21/ct/mrjar/HexEncoder.java
jar --create --file build/demo5/ct-codec-mr.jar --main-class ct.mrjar.MrJarMain &#92;
    -C build/demo5/base . --release 17 -C build/demo5/v17 . --release 21 -C build/demo5/v21 .
java -jar build/demo5/ct-codec-mr.jar
jdeps --multi-release 21 -v build/demo5/ct-codec-mr.jar</code></pre>

<h3>1. Chặng 8 → 17 nhìn từ góc JVM: Java EE bị gỡ (JEP 320), <code>javax</code> → <code>jakarta</code> và đóng gói mạnh</h3>
<p>Liên tưởng đời thường: chuyển từ Java 8 sang Java 17 giống như dời văn phòng sang một toà nhà mới có quy định chặt chẽ hơn. Ba cú sốc khác nhau sẽ chặn bạn ngay ở cửa. Thứ nhất, các tiện ích từng "tặng miễn phí ở sảnh" (các module Java EE) nay tách ra thành dịch vụ thuê riêng qua Maven/Gradle. Thứ hai, khu doanh nghiệp đổi tên đường từ tiền tố <code>javax</code> sang <code>jakarta</code> — nhưng <em>chỉ</em> các con đường thuộc khu EE đổi tên, còn đường lớn của thành phố (các gói thuộc Java SE nằm trong JDK) vẫn giữ nguyên tên <code>javax</code>. Thứ ba, các cửa hậu dẫn vào phòng kỹ thuật nội bộ (gói <code>sun.*</code> và phản chiếu sâu vào <code>java.base</code>) đã bị khoá chốt.</p>

<p>Vì <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-1-java-8-17">Bài 7.1</a> và <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-2-spring-boot-3">7.2</a> của khoá Đọc code cũ đã đi trọn vẹn từng commit nâng cấp trên dự án Maven/Spring Boot, ở đây ta chốt gọn <strong>bức tranh kiến trúc ở tầng JDK</strong> để đi phỏng vấn không bao giờ nhầm lẫn giữa ba nhóm lỗi này:</p>

<table>
<thead><tr><th>Nhóm thay đổi (8 → 17)</th><th>Mốc phiên bản chính xác</th><th>Điều thật sự xảy ra bên trong JDK</th><th>Cách xử lý đúng chuẩn</th></tr></thead>
<tbody>
<tr><td><strong>Gỡ Java EE &amp; CORBA</strong></td><td>JDK 9 đánh dấu bỏ → <strong>JDK 11 gỡ hẳn (JEP 320)</strong></td><td>Sáu module (<code>java.xml.bind</code> / JAXB, <code>java.activation</code>, <code>java.xml.ws</code> / JAX-WS, <code>java.corba</code>, <code>java.transaction</code>, <code>java.xml.ws.annotation</code>) bị cắt khỏi ảnh JDK dạng module (<code>lib/modules</code>) vì đặc tả doanh nghiệp có nhịp tiến hoá khác Java SE.</td><td>Thay tiện ích nhỏ bằng API chuẩn JDK (vd <code>HexFormat</code> hay <code>Base64</code> thay <code>DatatypeConverter</code>), hoặc khai báo tường minh phụ thuộc ngoài (<code>jakarta.xml.bind</code> + bản cài đặt).</td></tr>
<tr><td><strong><code>javax.*</code> → <code>jakarta.*</code></strong></td><td>Jakarta EE 9 (2020), áp dụng ở Spring Boot 3 (Java 17+) và Tomcat 10.1 (Java 11+)</td><td>Đây <strong>KHÔNG PHẢI</strong> thay đổi của JDK — mà là ranh giới nhãn hiệu sau khi Oracle chuyển Java EE cho Eclipse Foundation. Các đặc tả EE đổi từ <code>javax.servlet</code>, <code>javax.persistence</code>, <code>javax.validation</code>, <code>javax.mail</code> sang <code>jakarta.*</code>.</td><td>Nâng framework và container đồng bộ (vd Spring Boot 2.7 → 3.x, Tomcat 9 → 10.1), đổi import (tay hoặc OpenRewrite có người review). <strong>Tuyệt đối không</strong> đụng các gói <code>javax.*</code> thuộc JDK SE.</td></tr>
<tr><td><strong>Chặn truy cập nội bộ</strong></td><td>JDK 9 cảnh báo → <strong>JDK 16 chặn mặc định (JEP 396)</strong> → <strong>JDK 17 gỡ cờ nới lỏng (JEP 403)</strong></td><td>Strong encapsulation (đóng gói mạnh) của JPMS chặn cả việc gọi trực tiếp lớp nội bộ không được export lẫn gọi <code>setAccessible(true)</code> vào gói JDK (đã mổ xẻ ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">Bài 7.2</a>).</td><td>Nâng thư viện (Lombok, Jackson, Hibernate, Kryo) lên bản hỗ trợ JDK 17/21 trước; chỉ dùng <code>--add-opens</code> phạm vi hẹp như khoản nợ kỹ thuật có mã ticket để gỡ.</td></tr>
<tr><td><strong>Đổi hành vi âm thầm</strong></td><td>JDK 9 dữ liệu locale CLDR, <strong>JDK 18 UTF-8 mặc định (JEP 400)</strong></td><td>Không lỗi biên dịch, không ngoại lệ — nhưng chuỗi định dạng ngày, số và tiền tệ (CLDR) hoặc <code>Charset.defaultCharset()</code> trên Windows tự đổi byte đầu ra.</td><td>Khoá output nhạy cảm bằng characterization test (kiểm thử đặc tả); luôn truyền rõ <code>StandardCharsets.UTF_8</code> và <code>Locale</code>/<code>DateTimeFormatter</code> tường minh.</td></tr>
</tbody>
</table>

<p><strong>Nếu… thì sao?</strong> Nếu bạn chạy tìm-và-thay (find-and-replace) mù quáng <code>javax.</code> → <code>jakarta.</code> trên toàn bộ kho mã nguồn thì chuyện gì xảy ra? Dự án gãy biên dịch ngay lập tức ở hàng loạt lớp chuẩn của JDK <strong>chưa từng đổi tên</strong>: <code>javax.sql.DataSource</code>, <code>javax.crypto.Cipher</code>, <code>javax.net.ssl.SSLContext</code>, <code>javax.xml.parsers.DocumentBuilder</code>, <code>javax.naming.Context</code> và <code>javax.management.MBeanServer</code> đều thuộc Java SE nằm trong JDK, không thuộc Jakarta EE. Ngay cả <code>javax.annotation.Nullable</code> (của JSR-305 / FindBugs) cũng tách biệt với <code>jakarta.annotation.PostConstruct</code>. Hãy luôn kiểm bằng <code>jdeps</code> xem gói <code>javax.*</code> đó thuộc module <code>java.*</code> của JDK hay thuộc JAR EE bên ngoài.</p>

<h3>2. Phía RUNTIME khi nâng cấp: GC mặc định đổi và cờ <code>-XX</code> bị gỡ làm container chết ngay lúc khởi động</h3>
<p>Liên tưởng đời thường: hãy tưởng tượng bạn thay bộ động cơ xe máy chế hoà khí đời 2014 bằng động cơ phun xăng điện tử đời 2024, nhưng vẫn lấy nguyên ốc vít chỉnh gió cũ vặn sang máy mới. Chiếc xe không chỉ chạy chậm — <strong>nó chết đứng không nổ nổi máy ngay trong bãi đỗ</strong>. Đó chính xác là chuyện xảy ra khi đội vận hành đổi <code>FROM eclipse-temurin:8-jre</code> sang <code>FROM eclipse-temurin:21-jre</code> trong Dockerfile hoặc manifest Kubernetes mà quên dọn dẹp đống cờ <code>JAVA_OPTS</code> đã sao chép qua nhiều năm.</p>

<p>Bên trong máy ảo HotSpot, một cờ dòng lệnh không biến mất đột ngột sau một đêm. Nó đi qua đúng bốn giai đoạn vòng đời qua nhiều phiên bản để các đội có thời gian dọn dẹp:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Giai đoạn 1 · Active (Hoạt động)</span><span class="lz-v">Cờ được hỗ trợ đầy đủ (vd <code>-XX:+UseG1GC</code>, <code>-XX:MaxRAMPercentage=75.0</code>, <code>-Xlog:gc*</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Giai đoạn 2 · Deprecated (Đánh dấu bỏ)</span><span class="lz-v">Cờ vẫn còn tác dụng (hoặc tự ánh xạ sang cờ mới), nhưng HotSpot in dòng <code>warning</code> lúc khởi động để cảnh báo (vd <code>-XX:MaxRAMFraction=2</code> và <code>-XX:+PrintGCDetails</code> trên JDK 21).</span></div>
<div class="lz-layer"><span class="lz-k">Giai đoạn 3 · Obsolete (Lỗi thời)</span><span class="lz-v">Bộ phân tích lệnh vẫn chấp nhận để tiến trình không sập ngay, <strong>nhưng cờ hoàn toàn vô tác dụng</strong> và in cảnh báo obsolete.</span></div>
<div class="lz-layer"><span class="lz-k">Giai đoạn 4 · Expired / Removed (Đã gỡ)</span><span class="lz-v">HotSpot từ chối thẳng với <code>Unrecognized VM option</code> và <strong>thoát ngay với mã lỗi khác 0</strong> trước khi hàm <code>main()</code> kịp chạy (vd <code>-XX:+UseConcMarkSweepGC</code>, <code>-XX:MaxPermSize</code>, <code>-XX:+UseBiasedLocking</code> trên JDK 21).</span></div>
</div>

<p>Hãy chạy thử ngay trên JDK 21.0.9 năm cờ kinh điển hay nằm sót trong script production thời Java 8:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Bộ thu gom rác CMS đã bị gỡ ở JDK 14 (JEP 363)</span>
java -XX:+UseConcMarkSweepGC -version

<span class="tok-comment"># 2. Biased Locking bị đánh dấu bỏ ở JDK 15 (JEP 374) và đã gỡ hẳn trên JDK 21</span>
java -XX:+UseBiasedLocking -version

<span class="tok-comment"># 3. Các cờ PermGen và định dạng log GC cũ từ thời Java 7/8</span>
java -XX:MaxPermSize=256m -version
java -XX:+PrintGCDateStamps -version
java -XX:+UseParallelOldGC -version</code></pre>
<div class="out">Unrecognized VM option 'UseConcMarkSweepGC'
Error: Could not create the Java Virtual Machine.
Error: A fatal exception has occurred. Program will exit.
Unrecognized VM option 'UseBiasedLocking'
Error: Could not create the Java Virtual Machine.
Error: A fatal exception has occurred. Program will exit.
Unrecognized VM option 'MaxPermSize=256m'
Error: Could not create the Java Virtual Machine.
Error: A fatal exception has occurred. Program will exit.
Unrecognized VM option 'PrintGCDateStamps'
Error: Could not create the Java Virtual Machine.
Error: A fatal exception has occurred. Program will exit.
Unrecognized VM option 'UseParallelOldGC'
Did you mean '(+/-)UseParallelGC'? Error: Could not create the Java Virtual Machine.
Error: A fatal exception has occurred. Program will exit.</div>

<p>Cả năm cờ trên đều khiến container rơi vào vòng lặp <code>CrashLoopBackOff</code> trên Docker hoặc Kubernetes trước khi Spring Boot kịp in ra dòng banner đầu tiên. Để ý HotSpot còn lịch sự gợi ý <code>Did you mean '(+/-)UseParallelGC'?</code> với <code>UseParallelOldGC</code>, còn <code>UseConcMarkSweepGC</code>, <code>UseBiasedLocking</code>, <code>MaxPermSize</code> và <code>PrintGCDateStamps</code> đều chặn đứng quá trình khởi tạo JVM.</p>

<p>Giờ so sánh với các cờ đang ở <strong>Giai đoạn 2 (Deprecated)</strong> trên JDK 21 — chúng vẫn cho JVM khởi động nên các đội ít đọc log rất dễ bỏ sót, để rồi bất ngờ sập ở bản LTS tiếp theo:</p>
<pre><code class="language-bash"><span class="tok-comment"># Cờ log GC cũ — bị deprecated và tự ánh xạ sang Unified GC Logging (JEP 271/158)</span>
java -XX:+PrintGCDetails -version

<span class="tok-comment"># Cờ giới hạn RAM container cũ từ các Dockerfile thời Java 8u191/10</span>
java -XX:MaxRAMFraction=2 -version</code></pre>
<div class="out">[0.001s][warning][gc] -XX:+PrintGCDetails is deprecated. Will use -Xlog:gc* instead.
[0.008s][info   ][gc,init] CardTable entry size: 512
[0.008s][info   ][gc     ] Using G1
[0.009s][info   ][gc,init] Version: 21.0.9 (release)
[0.009s][info   ][gc,init] CPUs: 10 total, 10 available
[0.009s][info   ][gc,init] Memory: 32768M
…
[0.009s][info   ][gc,init] Heap Initial Capacity: 512M
[0.009s][info   ][gc,init] Heap Max Capacity: 8G
…
OpenJDK 64-Bit Server VM warning: Option MaxRAMFraction was deprecated in version 10.0 and will likely be removed in a future release.
openjdk version "21.0.9" 2025-10-21</div>

<p>Dùng bảng ánh xạ nhanh sau khi rà soát bộ cờ <code>JAVA_OPTS</code> và Dockerfile thời Java 8 lên JDK 21:</p>
<table>
<thead><tr><th>Cờ Java 8 cũ</th><th>Trạng thái trên JDK 21</th><th>Cờ thay thế chuẩn JDK 21</th></tr></thead>
<tbody>
<tr><td><code>-XX:+UseConcMarkSweepGC</code></td><td>Đã gỡ (JDK 14, JEP 363)</td><td><code>-XX:+UseG1GC</code> (mặc định) hoặc <code>-XX:+UseZGC -XX:+ZGenerational</code></td></tr>
<tr><td><code>-XX:MaxPermSize=256m</code></td><td>Đã gỡ (PermGen bỏ từ JDK 8)</td><td><code>-XX:MaxMetaspaceSize=256m</code> (chỉ đặt khi thật sự cần trần Metaspace)</td></tr>
<tr><td><code>-XX:+PrintGCDetails</code> / <code>-XX:+PrintGCDateStamps</code> / <code>-Xloggc:...</code></td><td>Deprecated / Đã gỡ (JEP 271 &amp; 158)</td><td><code>-Xlog:gc*:file=gc.log:time,uptime,level,tags:filecount=5,filesize=20m</code></td></tr>
<tr><td><code>-XX:MaxRAMFraction=2</code></td><td>Deprecated (JDK 10)</td><td><code>-XX:MaxRAMPercentage=75.0</code> (hoặc <code>-Xmx</code> cụ thể)</td></tr>
<tr><td><code>-XX:+UseBiasedLocking</code></td><td>Đã gỡ (deprecate ở JDK 15, JEP 374)</td><td>Bỏ hẳn (không cần cờ thay thế)</td></tr>
<tr><td><code>-XX:+UseParallelOldGC</code></td><td>Đã gỡ</td><td><code>-XX:+UseParallelGC</code> (vốn đã gom Old Gen song song)</td></tr>
</tbody>
</table>

<p>Còn nếu bạn <strong>không truyền cờ GC hay RAM nào cả</strong> thì sao? Chính các giá trị mặc định của JVM cũng đã âm thầm thay đổi giữa Java 8 và Java 21–27. Hãy soi giá trị mặc định thực tế trên JDK 21.0.9:</p>
<pre><code class="language-bash">java -XX:+PrintFlagsFinal -version 2&gt;&amp;1 | grep -E "UseG1GC|UseZGC|UseParallelGC|UseSerialGC|MaxRAMPercentage|EnableDynamicAgentLoading|ZGenerational"</code></pre>
<div class="out">     bool EnableDynamicAgentLoading                = true                                      {product} {default}
   double MaxRAMPercentage                         = 25.000000                                 {product} {default}
     bool UseG1GC                                  = true                                      {product} {ergonomic}
     bool UseParallelGC                            = false                                     {product} {default}
     bool UseSerialGC                              = false                                     {product} {default}
     bool UseZGC                                   = false                                     {product} {default}
     bool ZGenerational                            = false                                     {product} {default}</div>

<p>Hãy đọc kỹ bốn thay đổi tầng runtime hiện ra từ bảng cờ đó và xuyên suốt dải JDK 8 → 27 (xem thêm <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">Bài 1.4 — Thu gom rác chuyên sâu</a>):</p>
<ul>
<li><strong>GC mặc định đổi từ Parallel GC (Java 8) sang G1 GC (Java 9+, JEP 248):</strong> trên máy nhiều lõi và ≥ 2 GB RAM, Java 8 mặc định dùng Parallel GC (ưu tiên thông lượng xử lý lô, thời gian dừng dài), trong khi Java 9+ mặc định dùng <strong>G1 GC</strong> (cân bằng giữa độ trễ dừng và thông lượng). Một tác vụ batch nâng từ 8 lên 17/21 mà không đo lại có thể đổi một chút thông lượng đỉnh lấy độ trễ thấp hơn — còn trong container nhỏ 1 vCPU, các bản JDK trước từng rơi về Serial GC cho tới khi <strong>JDK 27 (JEP 523)</strong> đặt G1 làm mặc định ở <em>mọi</em> môi trường.</li>
<li><strong>Cơ chế nhận biết container thay đổi:</strong> các bản Java 8 đời đầu không đọc giới hạn RAM cgroup của Docker nên dễ bị OOMKill (mã thoát 137); JDK hiện đại tự đọc cgroup và mặc định đặt trần heap <code>MaxRAMPercentage = 25.0%</code> (hãy thay cờ cũ <code>-XX:MaxRAMFraction=2</code> bằng <code>-XX:MaxRAMPercentage=75.0</code> hoặc <code>-Xmx</code> cụ thể dựa trên phần nhớ ngoài heap của dịch vụ).</li>
<li><strong>ZGC chuyển sang thế hệ (Generational ZGC — JEP 439 ở JDK 21, gỡ chế độ không thế hệ ở JDK 24 theo JEP 490):</strong> để ý <code>ZGenerational = false</code> vẫn là mặc định trên JDK 21 khi bạn chỉ bật <code>-XX:+UseZGC</code> — trên JDK 21 phải viết rõ <code>-XX:+UseZGC -XX:+ZGenerational</code>, còn từ JDK 24 trở lên ZGC chỉ còn chế độ thế hệ và các cờ <code>-XX:+ZGenerational</code> / <code>-XX:-ZGenerational</code> bị coi là <strong>obsolete</strong> (JVM in cảnh báo và bỏ qua, vẫn khởi động bình thường ở chế độ generational chứ không từ chối chạy).</li>
<li><strong>Định dạng log GC đổi hoàn toàn (JEP 271 &amp; JEP 158):</strong> mọi bộ phân tích log viết cho <code>-XX:+PrintGCDetails -XX:+PrintGCDateStamps -Xloggc:gc.log</code> thời Java 8 sẽ gãy trên Java 11+. Cần chuyển sang Unified JVM Logging (ghi log thống nhất): <code>-Xlog:gc*:file=gc.log:time,uptime,level,tags:filecount=5,filesize=20m</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — thêm <code>-XX:+IgnoreUnrecognizedVMOptions</code> để "chống cháy cho container chạy được" sẽ che giấu những thảm hoạ âm thầm.</strong> Xem chuyện gì xảy ra khi ta ghép nó với cờ CMS đã bị gỡ trên JDK 21:</p></div>
<pre><code class="language-bash">java -XX:+IgnoreUnrecognizedVMOptions -XX:+UseConcMarkSweepGC -version</code></pre>
<div class="out">openjdk version "21.0.9" 2025-10-21
OpenJDK Runtime Environment Homebrew (build 21.0.9)
OpenJDK 64-Bit Server VM Homebrew (build 21.0.9, mixed mode, sharing)</div>
<p>Không một dòng lỗi, không một dòng cảnh báo! JVM âm thầm vứt bỏ <code>-XX:+UseConcMarkSweepGC</code> và chạy bằng G1 GC. Nguy hiểm hơn: ngày mai ai đó gõ nhầm <code>-XX:MaxRAMPercentge=75.0</code> (thiếu chữ <code>a</code>) hoặc <code>-XX:+HeapDumpOnOutOfMemoryErro</code>, cờ <code>-XX:+IgnoreUnrecognizedVMOptions</code> sẽ nuốt chửng luôn lỗi chính tả đó — khiến dịch vụ production chạy ở mức 25% RAM mặc định và không hề sinh heap dump khi OOM. <strong>Tuyệt đối không</strong> đặt <code>-XX:+IgnoreUnrecognizedVMOptions</code> trong Dockerfile production; hãy dọn sạch cờ cho từng bản JDK đích.</p>

<h4>Các "sát thủ khởi động" khác của chặng 8 → 17 và thay đổi TLS / <code>java.security</code></h4>
<p>Ngoài các cờ <code>-XX</code>, bốn thay đổi runtime ngoài GC giữa Java 8 và 17 rất hay đánh sập script khởi động cũ, ảnh Docker và kết nối HTTPS/CSDL ra ngoài (và cực kỳ hay bị hỏi ở phỏng vấn 1–4 năm):</p>
<table>
<thead><tr><th>Cơ chế / giả định cũ</th><th>Thay đổi ở JDK 9–17</th><th>Biểu hiện lỗi &amp; cách sửa hiện đại</th></tr></thead>
<tbody>
<tr><td><code>-Djava.endorsed.dirs</code> &amp; <code>-Djava.ext.dirs</code></td><td>Bị gỡ hẳn ở JDK 9 (xoá cơ chế Endorsed Standards Override &amp; Extension).</td><td><strong>JVM từ chối khởi động</strong> (thoát lỗi ngay trước khi vào <code>main()</code>). Gỡ hai cờ này và đưa JAR vào <code>-classpath</code> thông thường (hoặc <code>--upgrade-module-path</code> cho module nâng cấp được).</td></tr>
<tr><td><code>-Xbootclasspath/p:&lt;path&gt;</code></td><td>Bị gỡ ở JDK 9 (không còn cho chèn đầu bootstrap classpath do mô-đun hoá).</td><td><strong>JVM từ chối khởi động.</strong> Thay bằng <code>--patch-module</code> (khi cần vá/kiểm thử) hoặc classpath / agent tiêu chuẩn.</td></tr>
<tr><td><code>$JAVA_HOME/jre/lib/rt.jar</code> &amp; <code>lib/tools.jar</code></td><td>Biến mất từ JDK 9 (JEP 220 Modular Run-Time Images thay bằng <code>lib/modules</code> và hệ tệp <code>jrt:/</code>).</td><td>Script Maven/Ant cũ, classloader tuỳ biến hoặc agent tìm mở <code>rt.jar</code> / <code>tools.jar</code> sẽ nổ <code>FileNotFoundException</code>. Bỏ đường dẫn JAR cứng; các lớp JDK nay nằm trong <code>lib/modules</code>.</td></tr>
<tr><td>TLS &amp; <code>java.security</code> / <code>cacerts</code></td><td>Cấu hình chuyển sang <code>$JAVA_HOME/conf/security/java.security</code> và <code>$JAVA_HOME/lib/security/cacerts</code>; tắt mặc định <code>TLSv1</code>, <code>TLSv1.1</code>, <code>SSLv3</code>, <code>RC4</code>, <code>MD5withRSA</code>, <code>3DES</code> (đồng thời TLS 1.3 có từ JDK 11, JEP 332).</td><td>Gọi tới máy chủ HTTPS/LDAPS/CSDL cũ còn ở TLS 1.0/1.1 sẽ nổ <code>SSLHandshakeException</code> lúc chạy; Dockerfile chép chứng chỉ vào đường dẫn cũ <code>jre/lib/security/cacerts</code> bị trật đường dẫn. Nâng đầu bên kia lên TLS 1.2/1.3 và cập nhật chứng chỉ vào <code>lib/security/cacerts</code>.</td></tr>
</tbody>
</table>

<p>Hãy kiểm chứng trực tiếp ba "sát thủ khởi động" trên và cấu hình <code>jdk.tls.disabledAlgorithms</code> ngay trên JDK 21.0.9:</p>
<pre><code class="language-bash"><span class="tok-comment"># Các sát thủ khởi động bị gỡ từ JDK 9: cả ba làm JVM thoát ngay lập tức</span>
java -Djava.endorsed.dirs=/tmp -version
java -Djava.ext.dirs=/tmp -version
java -Xbootclasspath/p:/tmp -version

<span class="tok-comment"># Xem các phiên bản TLS và thuật toán yếu bị vô hiệu hoá trong java.security của JDK 21</span>
grep -A 2 "^jdk.tls.disabledAlgorithms=" "$JAVA_HOME/conf/security/java.security"</code></pre>
<div class="out">-Djava.endorsed.dirs=/tmp is not supported. Endorsed standards and standalone APIs
in modular form will be supported via the concept of upgradeable modules.
Error: Could not create the Java Virtual Machine.
Error: A fatal exception has occurred. Program will exit.
-Djava.ext.dirs=/tmp is not supported.  Use -classpath instead.
Error: Could not create the Java Virtual Machine.
Error: A fatal exception has occurred. Program will exit.
-Xbootclasspath/p is no longer a supported option.
Error: Could not create the Java Virtual Machine.
Error: A fatal exception has occurred. Program will exit.
jdk.tls.disabledAlgorithms=SSLv3, TLSv1, TLSv1.1, DTLSv1.0, RC4, DES, &#92;
    MD5withRSA, DH keySize &lt; 1024, EC keySize &lt; 224, 3DES_EDE_CBC, anon, NULL, &#92;
    ECDH</div>

<h3>3. Quét mã cũ có hệ thống bằng <code>jdeprscan</code> và <code>jdeps</code> trước khi nâng</h3>
<p>Trước khi sửa dù chỉ một dòng trong <code>pom.xml</code> hay <code>build.gradle</code>, bạn cần chụp phim X-quang xem các lớp đã biên dịch và JAR bên thứ ba thật sự đang gọi tới đâu. JDK đi kèm sẵn hai công cụ phân tích tĩnh bổ trợ hoàn hảo cho nhau ngay trong <code>$JAVA_HOME/bin</code>:</p>
<ul>
<li><strong><code>jdeps --jdk-internals</code></strong> (<code>jdeps</code> có từ Java 8 với cờ một gạch <code>-jdkinternals</code>; sang Java 9 bổ sung dạng hai gạch <code>--jdk-internals</code> cùng hỗ trợ JPMS — đã thực hành ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">Bài 7.2</a>): săn các lời gọi tới <em>API nội bộ không được hỗ trợ của JDK</em> (<code>sun.*</code>, <code>com.sun.*</code>) vốn sẽ bị đóng gói mạnh hoặc các JEP tương lai như JEP 498 chặn đứng.</li>
<li><strong><code>jdeprscan</code></strong> (có từ Java 9): quét bytecode (thư mục <code>.class</code> hoặc tệp <code>.jar</code>) đối chiếu với danh mục API đã bị đánh dấu <code>@Deprecated</code> của một phiên bản đích (<code>--release 11|17|21</code>), phân biệt rạch ròi giữa <strong>deprecated thường</strong> (khuyên không nên dùng, vẫn giữ lại) và <strong>deprecated chờ gỡ (<code>forRemoval=true</code>)</strong> — những API đã lên lịch bị xoá thật sự khỏi JDK.</li>
</ul>

<p><strong>Bên trong JDK:</strong> <code>jdeprscan</code> không hề cần mã nguồn <code>.java</code> của bạn. Nó đọc trực tiếp constant pool (bảng hằng số) và chữ ký phương thức nằm trong tệp <code>.class</code> (kiến thức Chương 1!). Nhờ vậy, bạn có thể chạy nó lên cả các tệp <strong>JAR bên thứ ba</strong> nằm trong <code>lib/</code> hay <code>BOOT-INF/lib/</code> mà bạn không có mã nguồn, và nó bắt được cả <em>lời gọi</em> (<code>uses deprecated method</code>) lẫn <em>ghi đè</em> (<code>overrides deprecated method</code> như <code>finalize()</code>).</p>

<p>Hãy dựng Demo 2 (<code>02-ma-cu-ctcache.java</code>) — một lớp tiện ích legacy kiểu Java 8 của dịch vụ CTCache chứa sẵn năm quả bom hẹn giờ: hàm dựng lớp bao (JEP 390), <code>new URL(String)</code> (deprecated từ JDK 20), <code>System.getSecurityManager()</code> (JEP 411), <code>finalize()</code> (JEP 421), <code>Thread.stop()</code> (ném <code>UnsupportedOperationException</code> từ JDK 20+) và <code>sun.misc.Unsafe</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 02-ma-cu-ctcache.java — Mô phỏng mã cũ Java 8 trong một module đồng bộ cache CTCache</span>
import java.lang.reflect.Field;
import java.net.URL;
import sun.misc.Unsafe;

class LegacyCacheNode {
    private final Integer port;
    private final URL endpoint;

    @SuppressWarnings("removal")
    LegacyCacheNode(int port, String rawUrl) throws Exception {
        this.port = new Integer(port);           <span class="tok-comment">// Deprecated forRemoval (JEP 390)</span>
        this.endpoint = new URL(rawUrl);         <span class="tok-comment">// Deprecated (JDK 20) — đổi sang URI.create(...).toURL()</span>
    }

    @SuppressWarnings("removal")
    boolean hasSecurityManager() {
        return System.getSecurityManager() != null; <span class="tok-comment">// Deprecated forRemoval (JEP 411)</span>
    }

    long readUnsafePageSize() throws Exception {
        Field f = Unsafe.class.getDeclaredField("theUnsafe");
        f.setAccessible(true);
        Unsafe u = (Unsafe) f.get(null);
        return u.pageSize();                     <span class="tok-comment">// API nội bộ JDK (jdk.unsupported)</span>
    }

    @Override
    @SuppressWarnings("removal")
    protected void finalize() throws Throwable { <span class="tok-comment">// Deprecated forRemoval (JEP 421)</span>
        super.finalize();
    }

    @SuppressWarnings("removal")
    static void stopWorkerLegacy() {
        Thread worker = new Thread(() -&gt; {});
        worker.start();
        worker.stop();                           <span class="tok-comment">// Ném UnsupportedOperationException từ JDK 20+</span>
    }

    public static void main(String[] args) throws Exception {
        LegacyCacheNode node = new LegacyCacheNode(18810, "https://cache.internal/v1");
        System.out.println("port=" + node.port + ", host=" + node.endpoint.getHost());
        System.out.println("hasSecurityManager=" + node.hasSecurityManager());
        System.out.println("unsafe.pageSize=" + node.readUnsafePageSize());
        try {
            stopWorkerLegacy();
        } catch (UnsupportedOperationException e) {
            System.out.println("Thread.stop() tren JDK " + Runtime.version().feature()
                    + " -&gt; " + e.getClass().getSimpleName());
        }
    }
}</code></pre>

<p>Giờ biên dịch rồi chạy <code>jdeprscan</code> (đầy đủ so với <code>--for-removal</code>) và <code>jdeps --jdk-internals</code> trên JDK 21.0.9:</p>
<pre><code class="language-bash">javac -Xlint:deprecation,removal -d build/demo2 02-ma-cu-ctcache.java
jdeprscan --release 21 build/demo2</code></pre>
<div class="out">Directory chay/jvc-7-3-nang-cap-java/build/demo2:
class LegacyCacheNode uses deprecated method java/lang/Integer::&lt;init&gt;(I)V (forRemoval=true)
class LegacyCacheNode uses deprecated method java/net/URL::&lt;init&gt;(Ljava/lang/String;)V 
class LegacyCacheNode uses deprecated method java/lang/System::getSecurityManager()Ljava/lang/SecurityManager; (forRemoval=true)
class LegacyCacheNode uses deprecated method java/lang/Object::finalize()V (forRemoval=true)
class LegacyCacheNode uses deprecated method java/lang/Thread::stop()V (forRemoval=true)
class LegacyCacheNode overrides deprecated method java/lang/Object::finalize()V (forRemoval=true)</div>

<p>Hãy để ý độ sắc bén của công cụ này: dù trong mã nguồn ta đã đặt <code>@SuppressWarnings("removal")</code> để bịt miệng <code>javac</code>, <strong><code>jdeprscan</code> vẫn lôi ra đầy đủ từng lời gọi và từng chỗ ghi đè</strong> từ bytecode! Giờ lọc riêng danh sách sắp bị gỡ bằng <code>--for-removal</code>, chạy kèm <code>jdeps --jdk-internals</code> và chạy thật lớp này:</p>
<pre><code class="language-bash">jdeprscan --release 21 --for-removal build/demo2
jdeps --jdk-internals build/demo2
java -cp build/demo2 LegacyCacheNode</code></pre>
<div class="out">Directory chay/jvc-7-3-nang-cap-java/build/demo2:
class LegacyCacheNode uses deprecated method java/lang/Integer::&lt;init&gt;(I)V (forRemoval=true)
class LegacyCacheNode uses deprecated method java/lang/System::getSecurityManager()Ljava/lang/SecurityManager; (forRemoval=true)
class LegacyCacheNode uses deprecated method java/lang/Object::finalize()V (forRemoval=true)
class LegacyCacheNode uses deprecated method java/lang/Thread::stop()V (forRemoval=true)
class LegacyCacheNode overrides deprecated method java/lang/Object::finalize()V (forRemoval=true)
demo2 -&gt; jdk.unsupported
   LegacyCacheNode                                    -&gt; sun.misc.Unsafe                                    JDK internal API (jdk.unsupported)

Warning: JDK internal APIs are unsupported and private to JDK implementation that are
subject to be removed or changed incompatibly and could break your application.
Please modify your code to eliminate dependence on any JDK internal APIs.
…
JDK Internal API                         Suggested Replacement
----------------                         ---------------------
sun.misc.Unsafe                          See https://openjdk.org/jeps/260
port=18810, host=cache.internal
hasSecurityManager=false
unsafe.pageSize=16384
Thread.stop() tren JDK 21 -&gt; UnsupportedOperationException</div>

<p>Hai bài học đắt giá khi ghép cả hai công cụ lại với nhau:</p>
<ol>
<li><code>jdeprscan --for-removal</code> bỏ qua <code>URL::&lt;init&gt;</code> (deprecated thường) và khoanh đúng bốn điểm khẩn cấp mang cờ <code>forRemoval=true</code>. Đồng thời nhìn <code>Thread.stop()</code>: nó <em>vẫn biên dịch được</em> trên JDK 21 để các JAR cũ không bị lỗi liên kết nhị phân, nhưng cứ gọi lúc chạy là lập tức ném <code>UnsupportedOperationException</code> (một ví dụ điển hình của việc vô hiệu hoá ở runtime trước khi xoá hẳn chữ ký hàm).</li>
<li><code>jdeprscan</code> <strong>không hề báo</strong> <code>sun.misc.Unsafe</code> (vì <code>Unsafe</code> không phải API chuẩn Java SE nằm trong danh mục deprecation), ngược lại <code>jdeps --jdk-internals</code> không báo <code>finalize()</code> hay <code>new Integer()</code>. Đó là lý do mọi checklist nâng cấp chuyên nghiệp luôn chạy <strong>cả hai</strong>.</li>
</ol>

<h3>4. Security Manager (JEP 411/486) và Finalization (JEP 421): hai cơ chế 25 năm tuổi đi vào lịch sử</h3>
<p>Hai cơ chế lâu đời nhất của Java — tồn tại từ tận JDK 1.0 năm 1996 — đang cùng đi ra khỏi nền tảng qua chuỗi JDK 17 → 21 → 24/25+. Hiểu <em>vì sao</em> đội OpenJDK khai tử chúng sẽ giúp bạn vừa tránh bẫy nâng cấp ngầm, vừa trả lời sắc bén câu hỏi phỏng vấn mức 2–4 năm.</p>

<p><strong>1) Security Manager (Trình quản lý bảo mật — JEP 411 ở JDK 17 → JEP 486 ở JDK 24):</strong> Security Manager ra đời để nhốt các Java Applet không đáng tin cậy chạy trong trình duyệt thập niên 1990 bằng cách chèn kiểm tra quyền ở hầu hết các lệnh nhạy cảm của JDK (đọc ghi tệp, socket, reflection, <code>System.exit</code>). Trên máy chủ backend hiện đại, cô lập bảo mật được thực hiện ở biên giới hệ điều hành và hạ tầng (quyền người dùng Linux, container, cgroup, seccomp, chính sách mạng) — gần như không ai còn viết tệp <code>.policy</code> Java nữa, nhưng mọi API trong JDK vẫn phải gánh chi phí bảo trì và kiểm toán khổng lồ vì nó. Tệ hơn, mô hình kiểm tra quyền này mong manh và liên tục bị tìm ra cách vượt rào.</p>
<ul>
<li><strong>JDK 17 (JEP 411):</strong> Đánh dấu <code>SecurityManager</code> và các API liên quan là deprecated for removal.</li>
<li><strong>JDK 18–23 (bao gồm JDK 21):</strong> <code>System.setSecurityManager(...)</code> bị <strong>cấm mặc định</strong> và ném <code>UnsupportedOperationException</code> trừ khi người vận hành tự mở tạm bằng <code>-Djava.security.manager=allow</code> (nhưng vẫn in cảnh báo 4 dòng).</li>
<li><strong>JDK 24 (JEP 486):</strong> Vô hiệu hoá vĩnh viễn Security Manager — ngay cả <code>-Djava.security.manager=allow</code> cũng bị từ chối; <code>System.getSecurityManager()</code> luôn trả về <code>null</code> và <code>System.setSecurityManager(...)</code> luôn ném <code>UnsupportedOperationException</code>.</li>
</ul>

<p>Hãy kiểm chứng đúng hành vi trên JDK 21 bằng Demo 3A (<code>03a-security-manager.java</code>):</p>
<pre><code class="language-java"><span class="tok-comment">// 03a-security-manager.java — Kiểm tra trạng thái SecurityManager trên JDK 21 (JEP 411 -&gt; JEP 486)</span>
class SecurityManagerCheck {
    @SuppressWarnings("removal")
    public static void main(String[] args) {
        String prop = System.getProperty("java.security.manager", "&lt;mac dinh&gt;");
        System.out.println("JDK " + Runtime.version() + " | -Djava.security.manager=" + prop);
        System.out.println("SecurityManager ban dau = " + System.getSecurityManager());
        try {
            System.setSecurityManager(new SecurityManager());
            System.out.println("setSecurityManager thanh cong -&gt; " + System.getSecurityManager().getClass().getSimpleName());
        } catch (UnsupportedOperationException e) {
            System.out.println("BI CHAN: " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }
}</code></pre>
<pre><code class="language-bash">java 03a-security-manager.java
java -Djava.security.manager=allow 03a-security-manager.java</code></pre>
<div class="out">JDK 21.0.9 | -Djava.security.manager=&lt;mac dinh&gt;
SecurityManager ban dau = null
BI CHAN: UnsupportedOperationException: The Security Manager is deprecated and will be removed in a future release
JDK 21.0.9 | -Djava.security.manager=allow
SecurityManager ban dau = null
WARNING: A terminally deprecated method in java.lang.System has been called
WARNING: System::setSecurityManager has been called by SecurityManagerCheck (file:/Users/admin/Documents/claude-scratch-ae6/agy-a-java-core-chuyen-sau/chay/jvc-7-3-nang-cap-java/03a-security-manager.java)
WARNING: Please consider reporting this to the maintainers of SecurityManagerCheck
WARNING: System::setSecurityManager will be removed in a future release
setSecurityManager thanh cong -&gt; SecurityManager</div>

<p><strong>Tình huống đời thật rất hay dính:</strong> ngay cả khi ứng dụng của bạn chẳng hề dùng Security Manager cho bảo mật, nhiều bộ test JUnit đời cũ hoặc công cụ CLI dùng một mẹo kinh điển — cài một <code>SecurityManager</code> tuỳ biến ghi đè <code>checkExit(int)</code> — để chặn <code>System.exit(1)</code> trong lúc chạy unit test! Lên JDK 21, bộ test đó vỡ ngay lập tức với <code>UnsupportedOperationException</code>. Cách sửa sạch là tách lệnh thoát qua một interface tiêm vào được (hoặc chạy test CLI trong tiến trình con bằng <code>ProcessBuilder</code>).</p>

<p><strong>2) Finalization (Cơ chế dọn dẹp <code>finalize()</code> — JEP 421 từ JDK 18+):</strong> Hãy đọc đúng khai báo trong tệp mã nguồn thật <code>java/lang/Object.java</code> của JDK 21.0.9 (dòng 591–592):</p>
<pre><code class="language-java"><span class="tok-comment">// Mã nguồn JDK 21.0.9 thật: java.base/java/lang/Object.java (dòng 591–592)</span>
@Deprecated(since="9", forRemoval=true)
protected void finalize() throws Throwable { }</code></pre>

<p>Vì sao <code>finalize()</code> hỏng từ gốc (xem thêm <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">Bài 1.4</a>)? Có bốn khuyết tật kiến trúc không thể vá được:</p>
<ol>
<li><strong>Độ trễ không đoán được:</strong> GC chỉ chạy khi thiếu bộ nhớ heap, chứ không chạy khi sắp cạn file descriptor (mô tả tệp hệ điều hành) hay bộ nhớ ngoài heap. Dịch vụ có thể vỡ vì lỗi <code>EMFILE</code> (mở quá nhiều tệp) trong khi hàng trăm đối tượng có <code>finalize()</code> vẫn nằm ung dung ở Old Gen.</li>
<li><strong>Nút cổ chai một luồng &amp; gánh nặng GC:</strong> mọi đối tượng ghi đè <code>finalize()</code> phải ghi sổ thêm lúc cấp phát và sống sót qua ít nhất <em>hai</em> chu kỳ GC. Chỉ cần một hàm <code>finalize()</code> chạy chậm hoặc treo là toàn bộ luồng <code>Finalizer</code> của JVM bị nghẽn, hàng đợi phình tới lúc OOM.</li>
<li><strong>Hồi sinh đối tượng (Object resurrection):</strong> bên trong <code>finalize()</code>, mã xấu có thể gán <code>staticField = this</code>, kéo một đối tượng đã bị GC đánh dấu chết sống lại trong trạng thái dang dở.</li>
<li><strong>Lỗ hổng bảo mật — Finalizer Attack (tấn công hàm huỷ):</strong> nếu constructor (hàm dựng) của một lớp đang kiểm tra quyền/dữ liệu đầu vào rồi ném ngoại lệ giữa chừng, đối tượng mới dựng dở đó vẫn đủ điều kiện cho GC gom — một lớp con độc hại có thể ghi đè <code>finalize()</code> để tóm lấy <code>this</code> và vượt qua bước kiểm tra của constructor!</li>
</ol>

<p><strong>JEP 421</strong> cung cấp một cờ kiểm thử di trú cực kỳ hữu ích từ JDK 18+: <strong><code>--finalization=disabled</code></strong>. Cờ này tắt hoàn toàn finalization trong cả JVM ngay hôm nay để bạn chạy trọn bộ test tích hợp và test tải, xem có đoạn mã hay thư viện nào âm thầm rò rỉ tài nguyên native khi thiếu <code>finalize()</code> hay không. Giải pháp thay thế chuẩn là <strong><code>AutoCloseable</code> + <code>try-with-resources</code></strong> (dọn ngay lập tức và tất định lúc dùng xong), kết hợp tuỳ chọn với <strong><code>java.lang.ref.Cleaner</code></strong> (JDK 9+, xây trên <code>PhantomReference</code> — xem mã nguồn <code>java/lang/ref/Cleaner.java</code> của JDK 21) làm lưới an toàn cuối cùng.</p>

<p>Hãy xem tận mắt Demo 3B (<code>03b-finalization-vs-cleaner.java</code>) khi chạy mặc định so với khi bật <code>--finalization=disabled</code>:</p>
<pre><code class="language-java"><span class="tok-comment">// 03b-finalization-vs-cleaner.java — So sánh finalize() với AutoCloseable + Cleaner</span>
import java.lang.ref.Cleaner;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

class FinalizationVsCleaner {
    private static final Cleaner CLEANER = Cleaner.create();
    private static final AtomicInteger FINALIZED_COUNT = new AtomicInteger();
    private static final AtomicInteger CLEANED_COUNT = new AtomicInteger();
    private static final CountDownLatch CLEANED_LATCH = new CountDownLatch(1);

    static class LegacyBuffer {
        private final String name;
        LegacyBuffer(String name) { this.name = name; }

        @Override
        @SuppressWarnings("removal")
        protected void finalize() throws Throwable {
            FINALIZED_COUNT.incrementAndGet();
            System.out.println("  [finalize] don tai nguyen cua " + name);
            super.finalize();
        }
    }

    static class ModernBuffer implements AutoCloseable {
        <span class="tok-comment">// BẮT BUỘC là static nested class: KHÔNG giữ tham chiếu tới ModernBuffer</span>
        private static final class ReleaseAction implements Runnable {
            private final String name;
            ReleaseAction(String name) { this.name = name; }

            @Override
            public void run() {
                CLEANED_COUNT.incrementAndGet();
                System.out.println("  [Cleaner]  don tai nguyen cua " + name);
                CLEANED_LATCH.countDown();
            }
        }

        private final Cleaner.Cleanable cleanable;
        ModernBuffer(String name) {
            this.cleanable = CLEANER.register(this, new ReleaseAction(name));
        }

        @Override
        public void close() {
            cleanable.clean(); <span class="tok-comment">// Chạy ReleaseAction tối đa 1 lần rồi huỷ đăng ký</span>
        }
    }
    <span class="tok-comment">// allocateAndDrop() tạo 1 LegacyBuffer, 1 ModernBuffer quên close(), và 1 ModernBuffer trong try-with-resources</span>
}</code></pre>
<pre><code class="language-bash"><span class="tok-comment"># Lần chạy 1: mặc định JDK 21 (finalization vẫn bật)</span>
java 03b-finalization-vs-cleaner.java

<span class="tok-comment"># Lần chạy 2: giả lập JDK tương lai khi finalization bị gỡ (JEP 421)</span>
java --finalization=disabled 03b-finalization-vs-cleaner.java</code></pre>
<div class="out">=== Chay tren JDK 21.0.9 ===
  [Cleaner]  don tai nguyen cua Modern-TryWithResources
  [Cleaner]  don tai nguyen cua Modern-QuenClose
  [finalize] don tai nguyen cua Legacy-1
Tong ket: finalize() da chay = 1, Cleaner/close() da chay = 2
=== Chay tren JDK 21.0.9 ===
  [Cleaner]  don tai nguyen cua Modern-TryWithResources
  [Cleaner]  don tai nguyen cua Modern-QuenClose
Tong ket: finalize() da chay = 0, Cleaner/close() da chay = 2</div>

<p>Đặt hai lần chạy cạnh nhau: khi bật <code>--finalization=disabled</code>, việc dọn dẹp của <code>Legacy-1</code> âm thầm tụt về <code>0</code> — không ngoại lệ, không sập app, mà là một vụ rò rỉ tài nguyên lặng lẽ! Trong khi đó, <code>ModernBuffer</code> dọn sạch cả đối tượng đóng đúng chuẩn (tức thì trong <code>close()</code>) lẫn, trong lần chạy này, đối tượng bị quên đóng (nhờ <code>Cleaner</code> sau khi GC gom). <strong>Lưu ý quan trọng về tính bất định của GC:</strong> vì <code>System.gc()</code> chỉ là một gợi ý cho HotSpot, số lần chạy và thứ tự dòng giữa các tác vụ phụ thuộc GC (<code>Legacy-1</code> và <code>Modern-QuenClose</code>) có thể khác nhau giữa các lần chạy hoặc trên máy khác — hãy xem <code>finalize=1, Cleaner=2</code> là kết quả của một lần chạy quan sát được, <em>không</em> phải định luật cố định. Hai điều duy nhất được đảm bảo chắc chắn là: (1) <code>Modern-TryWithResources</code> luôn chạy tất định ngay trong <code>close()</code> (nên <code>Cleaner/close()</code> luôn ≥ <code>1</code>), và (2) khi bật <code>--finalization=disabled</code>, <code>finalize()</code> chắc chắn giữ ở <code>0</code> dù GC chạy bao nhiêu lần.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — bắt biến <code>this</code> bên trong tác vụ <code>Cleaner</code> làm việc dọn dẹp CHẾT VĨNH VIỄN.</strong> Đọc thẳng ghi chú trong mã nguồn JDK 21 <code>java/lang/ref/Cleaner.java</code> (dòng 52–54 và 76–79): <em>"Tác vụ dọn dẹp không được tham chiếu tới chính đối tượng đang được đăng ký; nếu có, đối tượng sẽ không bao giờ trở thành phantom-reachable và tác vụ dọn sẽ không bao giờ tự chạy."</em> Nếu bạn viết <code>CLEANER.register(this, () -&gt; release(this.nativeHandle))</code> hoặc dùng lớp lồng không <code>static</code>, lambda sẽ ngầm giữ tham chiếu tới <code>this</code>. <code>Cleaner</code> giữ tham chiếu mạnh tới tác vụ, tác vụ lại giữ tham chiếu mạnh ngược về <code>this</code> — tạo thành một vòng giữ bất tử gây rò rỉ bộ nhớ! Hãy luôn đặt trạng thái cần dọn vào một <strong>lớp lồng <code>static</code></strong> (như <code>ReleaseAction</code> ở trên) không hề chạm vào thực thể lớp ngoài.</p></div>

<h3>5. Chặng 17 → 21 → 25 (và 26/27): lộ trình "Integrity by Default" và những rủi ro âm thầm của thư viện</h3>
<p>Một khi dự án đã chạy mượt trên Java 17, việc nâng tiếp lên <strong>21 LTS</strong> và <strong>25 LTS</strong> (GA ngày 16/9/2025) có ít lỗi biên dịch hơn rất nhiều so với chặng 8 → 17. Tuy vậy, riêng chặng <strong>17 → 21</strong> vẫn có những thay đổi runtime và deprecation rất cụ thể mà bạn cần kiểm tra trước khi coi là "nâng nhẹ không vỡ":</p>
<ul>
<li><strong>JDK 18 — UTF-8 trở thành bộ mã ký tự mặc định (JEP 400):</strong> các API bỏ qua tham số <code>Charset</code> (như <code>new String(bytes)</code>, <code>FileReader</code>, <code>InputStreamReader</code>) đồng loạt chuyển sang UTF-8, làm thay đổi hành vi trên Windows hoặc môi trường không dùng locale UTF-8.</li>
<li><strong>JDK 18 — Security Manager bị chặn mặc định (nối tiếp JEP 411):</strong> gọi <code>System.setSecurityManager(...)</code> nay ném <code>UnsupportedOperationException</code> trừ khi truyền <code>-Djava.security.manager=allow</code> (đã kiểm chứng ở Demo 3A).</li>
<li><strong>JDK 18 — Finalization bị deprecate chờ gỡ (JEP 421):</strong> đánh dấu chờ gỡ <code>Object.finalize()</code> và bổ sung cờ <code>--finalization=disabled</code> để kiểm thử độ sẵn sàng (đã kiểm chứng ở Demo 3B).</li>
<li><strong>JDK 20 — <code>Thread.stop()</code> bị vô hiệu hoá ở runtime &amp; <code>new URL(String)</code> bị deprecate:</strong> <code>Thread.stop()</code> vẫn biên dịch được để giữ tương thích nhị phân nhưng cứ gọi lúc chạy là ném <code>UnsupportedOperationException</code>, còn các hàm dựng chuỗi của <code>URL</code> bị deprecate để chuyển sang <code>URI.create(...).toURL()</code> (cả hai đã kiểm chứng ở Demo 2).</li>
</ul>

<p>Ngoài các điểm thay đổi cụ thể của chặng 17 → 21 kể trên, sợi chỉ đỏ xuyên suốt từ JDK 21 tới JDK 26 là sáng kiến kiến trúc mang tên <strong>Integrity by Default (toàn vẹn mặc định)</strong> của OpenJDK.</p>

<p>Liên tưởng đời thường: hãy hình dung một kho ngân hàng trước đây để mặc các nhà thầu bảo trì tự chui qua ống thông gió vào trong lúc nào họ thích (tự nạp agent động, chọc thẳng con trỏ bộ nhớ bằng <code>Unsafe</code>, gọi mã C/JNI tuỳ tiện, hay dùng reflection sửa đổi trường <code>final</code>). Integrity by Default <em>không</em> cấm nhà thầu làm việc — nó chỉ đặt lại một quy tắc công bằng: <strong>chỉ chủ toà nhà (người vận hành khi khởi động JVM) mới có quyền cấp thẻ đi cửa phụ qua cờ dòng lệnh tường minh</strong>, chứ không để một tệp JAR gián tiếp nằm sâu ba tầng trong cây phụ thuộc tự ý làm ngầm.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">21</span><div class="lz-nbody"><div class="lz-ntitle">JDK 21 LTS (GA 9/2023) — JEP 451 cảnh báo nạp agent động &amp; Virtual Threads (JEP 444)</div><div class="lz-nsub">Các thư viện tự gắn Java agent lúc đang chạy (như Mockito 5 / ByteBuddy agent hay profiler gắn động) nay bị in cảnh báo nhiều dòng; nạp tường minh bằng <code>-javaagent:...</code> lúc khởi động sạch hoàn toàn. Virtual Threads (luồng ảo) và Generational ZGC (JEP 439) chính thức lên sản phẩm.</div></div></div>
<div class="lz-node"><span class="lz-badge">24</span><div class="lz-nbody"><div class="lz-ntitle">JDK 24 — JEP 486, 498, 472, 491 &amp; 490</div><div class="lz-nsub">Vô hiệu hoá vĩnh viễn Security Manager (JEP 486); in cảnh báo khi gọi các phương thức truy cập bộ nhớ của <code>sun.misc.Unsafe</code> (JEP 498 — chuyển sang <code>VarHandle</code> / FFM API JEP 454); chuẩn bị hạn chế JNI (JEP 472); gỡ ZGC chế độ không thế hệ (JEP 490); và <strong>JEP 491 gỡ bỏ việc <code>synchronized</code> ghim (pin) virtual thread</strong> — tháo gỡ nút thắt lớn nhất khiến nhiều đội chần chừ dùng luồng ảo trên JDK 21!</div></div></div>
<div class="lz-node"><span class="lz-badge">25</span><div class="lz-nbody"><div class="lz-ntitle">JDK 25 LTS (GA 9/2025) — JEP 506, 512, 519, 514/515 &amp; 521</div><div class="lz-nsub">Gom toàn bộ nâng cấp JDK 22–25 vào một bản LTS: virtual thread hết bị ghim bởi <code>synchronized</code> (JEP 491), <code>ScopedValue</code> chính thức (JEP 506), Compact Object Headers thành tính năng sản phẩm (JEP 519), AOT class loading/profiling cải tiến (JEP 483/514/515) và Generational Shenandoah (JEP 521).</div></div></div>
<div class="lz-node"><span class="lz-badge">26–27</span><div class="lz-nbody"><div class="lz-ntitle">JDK 26 (3/2026) &amp; JDK 27 (9/2026) — JEP 500, 504, 523 &amp; 534</div><div class="lz-nsub">JDK 26 cảnh báo khi reflection sửa đổi trường <code>final</code> (JEP 500 — mở đường cho JIT tin tưởng tuyệt đối vào <code>final</code>) và gỡ Applet API (JEP 504). JDK 27 đặt G1 làm GC mặc định ở mọi môi trường (JEP 523) và bật mặc định Compact Object Headers (JEP 534).</div></div></div>
</div>

<p>Hãy chứng minh tận tay các cơ chế này trên JDK 21. Trước hết là <strong>JEP 451 (Nạp agent động)</strong>: khi một thư viện APM hay test tự gắn agent lúc chạy qua <code>agentmain</code>, JDK 21 in cảnh báo 4 dòng và bản JDK tương lai sẽ chặn trừ khi truyền <code>-XX:+EnableDynamicAgentLoading</code>. Cách làm sạch sẽ, bền lâu cho tương lai là nạp agent <strong>tường minh lúc khởi động</strong> bằng <code>-javaagent:...</code> (gọi <code>premain</code>), đồng thời bật <code>-XX:-EnableDynamicAgentLoading</code> trên CI để bắt mọi thư viện còn cố tự gắn lén. Lưu ý thêm ở nhánh <code>dynamic</code> bên dưới (<code>DynamicAttachDemo</code> gọi <code>VirtualMachine.attach(selfPid)</code>): từ JDK 9 trở lên, HotSpot mặc định <strong>cấm một JVM tự attach vào chính PID của mình</strong> (ném <code>java.io.IOException: Can not attach to current VM</code>) để ngăn thư viện tự ý can thiệp bytecode tiến trình của nó; ta phải truyền <code>-Djdk.attach.allowAttachSelf=true</code> để tái hiện cảnh tự gắn (ngoài đời, các thư viện như ByteBuddy/Mockito từng lách bằng cách bật tiến trình phụ ngắn hạn để gắn ngược vào JVM chính — đó là lý do JEP 451 phải cảnh báo với <em>mọi</em> lần nạp agent động):</p>
<pre><code class="language-java"><span class="tok-comment">// 04-agent/MiniProbeAgent.java — premain tường minh (sạch) so với agentmain nạp động (bị JEP 451 cảnh báo)</span>
import java.lang.instrument.Instrumentation;

public class MiniProbeAgent {
    public static void premain(String args, Instrumentation inst) {
        System.out.println("[MiniProbeAgent] premain nap tuong minh qua -javaagent (so lop da nap = "
                + inst.getAllLoadedClasses().length + ")");
    }

    public static void agentmain(String args, Instrumentation inst) {
        System.out.println("[MiniProbeAgent] agentmain nap dong luc dang chay (so lop da nap = "
                + inst.getAllLoadedClasses().length + ")");
    }
}</code></pre>
<pre><code class="language-bash"><span class="tok-comment"># 1. Nạp agent tường minh lúc khởi động bằng -javaagent: không một cảnh báo trên JDK 21+</span>
java -javaagent:build/demo4/mini-agent.jar -cp build/demo4 DynamicAttachDemo build/demo4/mini-agent.jar static

<span class="tok-comment"># 2. Nạp agent động lúc đang chạy: JDK 21 in cảnh báo 4 dòng theo JEP 451</span>
<span class="tok-comment"># (Cần -Djdk.attach.allowAttachSelf=true từ JDK 9+ chỉ vì demo tự attach vào đúng PID của chính nó)</span>
java -Djdk.attach.allowAttachSelf=true -cp build/demo4 DynamicAttachDemo build/demo4/mini-agent.jar dynamic

<span class="tok-comment"># 3. Kiểm tra công tắc CI nghiêm ngặt cấm nạp agent động</span>
java -XX:-EnableDynamicAgentLoading -XX:+PrintFlagsFinal -version 2&gt;&amp;1 | grep EnableDynamicAgentLoading</code></pre>
<div class="out">[MiniProbeAgent] premain nap tuong minh qua -javaagent (so lop da nap = 805)
JDK 21.0.9 | mode=static
Ung dung chay xong binh thuong.
JDK 21.0.9 | mode=dynamic
WARNING: A Java agent has been loaded dynamically (/Users/admin/Documents/claude-scratch-ae6/agy-a-java-core-chuyen-sau/chay/jvc-7-3-nang-cap-java/build/demo4/mini-agent.jar)
WARNING: If a serviceability tool is in use, please run with -XX:+EnableDynamicAgentLoading to hide this warning
WARNING: If a serviceability tool is in use, please run with -Djdk.instrument.traceUsage for more information
WARNING: Dynamic loading of agents will be disallowed by default in a future release
[MiniProbeAgent] agentmain nap dong luc dang chay (so lop da nap = 1090)
Ung dung chay xong binh thuong.
     bool EnableDynamicAgentLoading                = false                                     {product} {command line}</div>

<p>Thứ hai, hãy chạy Demo 4B (<code>04c-integrity-risks.java</code>) để thấy tận mắt hai hành vi <strong>vẫn chạy êm ru trên JDK 21</strong> nhưng nằm đúng tâm ngắm của <strong>JEP 498 (JDK 24)</strong> và <strong>JEP 500 (JDK 26)</strong> — và đối chiếu với <code>record</code> vốn đã khoá chặt trường <code>final</code> ngay từ JDK 16:</p>
<pre><code class="language-java"><span class="tok-comment">// 04c-integrity-risks.java — Còn êm trên JDK 21, nhưng là mục tiêu siết ở JEP 498 (JDK 24) &amp; JEP 500 (JDK 26)</span>
import java.lang.reflect.Field;
import java.nio.ByteBuffer;
import sun.misc.Unsafe;

class IntegrityRisksDemo {
    static final class CacheLimit {
        private final int maxEntries;
        CacheLimit(int maxEntries) { this.maxEntries = maxEntries; }
        int maxEntries() { return maxEntries; }
    }

    record SafeCacheLimit(int maxEntries) {}

    public static void main(String[] args) throws Exception {
        System.out.println("=== 1. sun.misc.Unsafe memory-access (JEP 498 canh bao tu JDK 24) ===");
        Field uf = Unsafe.class.getDeclaredField("theUnsafe");
        uf.setAccessible(true);
        Unsafe unsafe = (Unsafe) uf.get(null);
        long addr = unsafe.allocateMemory(8);
        try {
            unsafe.putLong(addr, 0xCAFE_BABEL);
            long val = unsafe.getLong(addr);
            System.out.printf("Unsafe off-heap read = 0x%X (thay the chuan: ByteBuffer.allocateDirect / FFM API JEP 454)%n", val);
        } finally {
            unsafe.freeMemory(addr);
        }

        ByteBuffer direct = ByteBuffer.allocateDirect(8);
        direct.putLong(0, 0xCAFE_BABEL);
        System.out.printf("Direct ByteBuffer read = 0x%X%n", direct.getLong(0));

        System.out.println("&#92;n=== 2. Sua truong final bang reflection (JEP 500 canh bao tu JDK 26) ===");
        CacheLimit regular = new CacheLimit(1000);
        Field maxField = CacheLimit.class.getDeclaredField("maxEntries");
        maxField.setAccessible(true);
        maxField.setInt(regular, 999999);
        System.out.println("Lop thuong: final maxEntries bi doi thanh = " + regular.maxEntries());

        SafeCacheLimit rec = new SafeCacheLimit(1000);
        Field recField = SafeCacheLimit.class.getDeclaredField("maxEntries");
        recField.setAccessible(true);
        try {
            recField.setInt(rec, 999999);
            System.out.println("Record bi doi = " + rec.maxEntries());
        } catch (IllegalAccessException e) {
            System.out.println("Record tu JDK 16 da CHONG sua final: " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }
}</code></pre>
<div class="out">=== 1. sun.misc.Unsafe memory-access (JEP 498 canh bao tu JDK 24) ===
Unsafe off-heap read = 0xCAFEBABE (thay the chuan: ByteBuffer.allocateDirect / FFM API JEP 454)
Direct ByteBuffer read = 0xCAFEBABE

=== 2. Sua truong final bang reflection (JEP 500 canh bao tu JDK 26) ===
Lop thuong: final maxEntries bi doi thanh = 999999
Record tu JDK 16 da CHONG sua final: IllegalAccessException: Can not set final int field IntegrityRisksDemo$SafeCacheLimit.maxEntries to (int)999999</div>

<p><strong>Bên trong JVM — vì sao JEP 500 còn mang lại lợi ích hiệu năng:</strong> chính vì reflection trước nay vẫn sửa đổi được trường <code>private final</code> trên lớp thường (như <code>CacheLimit.maxEntries</code> bị bẻ từ <code>1000</code> thành <code>999999</code> ở trên!), trình biên dịch C2 JIT <em>không dám</em> constant-fold (gấp hằng số) các trường <code>final</code> của lớp thường. Từ JDK 16, <code>record</code> cấm tuyệt đối việc dùng reflection sửa trường <code>final</code>, nhờ vậy HotSpot coi các thành phần của record là hằng đáng tin cậy để tối ưu mạnh tay. JEP 500 (JDK 26) mở rộng sự đảm bảo đó cho mọi lớp Java — đồng nghĩa các thư viện serialization/DI đời cũ hay chọc reflection ghi vào trường <code>final</code> thay vì gọi hàm dựng sẽ bắt đầu in cảnh báo từ JDK 26+.</p>

<p><strong>Những họ thư viện bên thứ ba nào hay đụng nội bộ JDK nhất trên chặng 17 → 21 → 25?</strong></p>
<table>
<thead><tr><th>Họ thư viện</th><th>Ví dụ quen thuộc</th><th>Vì sao đụng tới nội bộ JDK</th><th>Cách xử lý khi nâng</th></tr></thead>
<tbody>
<tr><td><strong>Sinh bytecode &amp; mock</strong></td><td>ByteBuddy, Mockito, CGLIB, ASM, JaCoCo</td><td>Đọc/sinh bytecode theo đúng <code>major_version</code>; Mockito 5 tự gắn động ByteBuddy agent.</td><td>Nâng phiên bản thư viện trước tiên; cấu hình agent Mockito tường minh qua <code>-javaagent</code> trong tham số Surefire/Gradle.</td></tr>
<tr><td><strong>Plugin trình biên dịch</strong></td><td>Lombok, MapStruct, Error Prone</td><td>Móc thẳng vào cây AST nội bộ của <code>jdk.compiler</code> vốn thay đổi giữa các phiên bản JDK.</td><td>Nâng plugin song song với bản JDK dùng để build (không bao giờ giữ Lombok cũ khi lên JDK mới).</td></tr>
<tr><td><strong>Serialization &amp; ORM</strong></td><td>Gson, Kryo, XStream, Hibernate</td><td>Phản chiếu sâu vào trường private của collection JDK hoặc sửa trường <code>final</code> lúc giải tuần tự.</td><td>Ưu tiên giải tuần tự qua hàm dựng (record, Jackson creator), nâng bản thư viện mới, dọn dần nợ <code>--add-opens</code>.</td></tr>
<tr><td><strong>Bộ nhớ ngoài heap / Native I/O</strong></td><td>Netty, Protobuf, Chronicle, RocksDB, gRPC</td><td>Dùng phương thức truy cập bộ nhớ của <code>sun.misc.Unsafe</code> hoặc thư viện C/JNI.</td><td>Theo dõi cảnh báo JEP 498 / JEP 472 trên nhánh CI JDK 24/25; nâng lên bản đã chuyển sang <code>VarHandle</code> / FFM API (JEP 454).</td></tr>
</tbody>
</table>

<h3>6. Multi-Release JAR (JEP 238): một tệp JAR phục vụ đồng thời nhiều phiên bản JDK</h3>
<p>Tình huống thực tế ở công ty: hệ thống có 15 microservice. Năm dịch vụ đã lên JDK 21, ba dịch vụ đang ở JDK 17, còn bảy dịch vụ cũ vẫn kẹt ở JDK 8 chờ ngân sách nâng cấp. Cả 15 dịch vụ đều dùng chung một thư viện nội bộ — ví dụ <code>ct-codec.jar</code> để mã hoá hex và tuần tự hoá khoá cho CTCache. Làm sao để dịch vụ JDK 17/21 dùng được <code>java.util.HexFormat</code> nhanh gọn có sẵn của JDK mà không làm gãy bảy dịch vụ Java 8 và cũng không phải duy trì hai nhánh Git song song?</p>

<p><strong>Multi-Release JAR (MR-JAR — tệp JAR đa phiên bản, JEP 238 từ Java 9)</strong> giải quyết bài toán này ngay bên trong một tệp nén duy nhất. JAR thường chỉ có một cây <code>.class</code> ở thư mục gốc. MR-JAR đặt thêm dòng <code>Multi-Release: true</code> trong <code>META-INF/MANIFEST.MF</code> và xếp các bản cài đặt theo phiên bản vào thư mục <code>META-INF/versions/&lt;N&gt;/</code>:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Chạy trên JDK 21</span><span class="lz-v">JVM tìm trong <code>META-INF/versions/21/</code> trước → thấy <code>ct/mrjar/HexEncoder.class</code> (major 65) → nạp bản này.</span></div>
<div class="lz-layer"><span class="lz-k">Chạy trên JDK 17–20</span><span class="lz-v">JVM bỏ qua <code>versions/21/</code>, tìm xuống <code>META-INF/versions/17/</code> → nạp <code>HexEncoder.class</code> (major 61, dùng <code>HexFormat</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Chạy trên JDK 8</span><span class="lz-v">Java 8 không hề biết khái niệm <code>Multi-Release</code> — nó bỏ qua hẳn <code>META-INF/versions/</code> và nạp <code>ct/mrjar/HexEncoder.class</code> ở thư mục gốc (major 52).</span></div>
</div>

<p>Hãy tự tay đóng gói, kiểm tra cấu trúc và chạy một MR-JAR thật gồm 3 phiên bản (nền Java 8 + JDK 17 + JDK 21) trong Demo 5 (<code>05-mrjar/</code>):</p>
<pre><code class="language-java"><span class="tok-comment">// src-base/ct/mrjar/HexEncoder.java (biên dịch với --release 8)</span>
package ct.mrjar;

public final class HexEncoder {
    private static final char[] DIGITS = "0123456789abcdef".toCharArray();
    public static String implName() { return "base (JDK 8 loop)"; }
    public static String toHex(byte[] data) {
        char[] out = new char[data.length * 2];
        for (int i = 0; i &lt; data.length; i++) {
            int v = data[i] &amp; 0xFF;
            out[i * 2] = DIGITS[v &gt;&gt;&gt; 4];
            out[i * 2 + 1] = DIGITS[v &amp; 0x0F];
        }
        return new String(out);
    }
}

<span class="tok-comment">// src-21/ct/mrjar/HexEncoder.java (biên dịch với --release 21, đặt ở META-INF/versions/21/)</span>
package ct.mrjar;

import java.util.HexFormat;

public final class HexEncoder {
    public static String implName() {
        return "META-INF/versions/21 (HexFormat on JDK " + Runtime.version().feature() + ")";
    }
    public static String toHex(byte[] data) { return HexFormat.of().formatHex(data); }
}</code></pre>
<pre><code class="language-bash"><span class="tok-comment"># Biên dịch bản gốc (major 52), v17 (major 61), v21 (major 65) rồi đóng vào MỘT tệp JAR</span>
javac --release 8 -d build/demo5/base 05-mrjar/src-base/ct/mrjar/*.java
javac --release 17 -d build/demo5/v17 05-mrjar/src-17/ct/mrjar/HexEncoder.java
javac --release 21 -d build/demo5/v21 05-mrjar/src-21/ct/mrjar/HexEncoder.java
jar --create --file build/demo5/ct-codec-mr.jar --main-class ct.mrjar.MrJarMain &#92;
    -C build/demo5/base . --release 17 -C build/demo5/v17 . --release 21 -C build/demo5/v21 .

jar tf build/demo5/ct-codec-mr.jar
unzip -p build/demo5/ct-codec-mr.jar META-INF/MANIFEST.MF
java -jar build/demo5/ct-codec-mr.jar</code></pre>
<div class="out">META-INF/
META-INF/MANIFEST.MF
ct/
ct/mrjar/
ct/mrjar/HexEncoder.class
ct/mrjar/MrJarMain.class
META-INF/versions/17/
META-INF/versions/17/ct/
META-INF/versions/17/ct/mrjar/
META-INF/versions/17/ct/mrjar/HexEncoder.class
META-INF/versions/21/
META-INF/versions/21/ct/
META-INF/versions/21/ct/mrjar/
META-INF/versions/21/ct/mrjar/HexEncoder.class
Manifest-Version: 1.0
Created-By: 21.0.9 (Homebrew)
Main-Class: ct.mrjar.MrJarMain
Multi-Release: true
Runtime JDK  = 21.0.9
Loaded impl  = META-INF/versions/21 (HexFormat on JDK 21)
Hex output   = 435443616368652d7632</div>

<p>Soi phiên bản tệp class (<code>major version</code>) nằm chung trong cùng tệp JAR đó và xem chuyện gì xảy ra khi chạy <code>jdeps</code> lên một MR-JAR mà quên cờ <code>--multi-release</code>:</p>
<pre><code class="language-bash">javap -v build/demo5/base/ct/mrjar/HexEncoder.class | grep "major version"
javap -v build/demo5/v17/ct/mrjar/HexEncoder.class | grep "major version"
javap -v build/demo5/v21/ct/mrjar/HexEncoder.class | grep "major version"
jdeps build/demo5/ct-codec-mr.jar
jdeps --multi-release 17 -v build/demo5/ct-codec-mr.jar | grep HexEncoder</code></pre>
<div class="out">  major version: 52
  major version: 61
  major version: 65
Error: ct-codec-mr.jar is a multi-release jar file but --multi-release option is not set
   17/ct.mrjar.HexEncoder                             -&gt; java.lang.Object                                   java.base
   17/ct.mrjar.HexEncoder                             -&gt; java.lang.String                                   java.base
   17/ct.mrjar.HexEncoder                             -&gt; java.util.HexFormat                                java.base
   ct.mrjar.MrJarMain                                 -&gt; 17/ct.mrjar.HexEncoder                             ct-codec-mr.jar</div>

<p>Đúng dòng lỗi <code>is a multi-release jar file but --multi-release option is not set</code> đó là chỗ hầu hết lập trình viên mới va vấp khi chạy <code>jdeps</code> lên một số thư viện lớn như Log4j 2 hay <code>jackson-core</code> (đều phát hành dạng MR-JAR). Truyền thêm <code>--multi-release 21</code> cho <code>jdeps</code> biết cần phân tích theo nhánh phiên bản nào.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — làm hỏng MR-JAR theo hai cách âm thầm: lệch API public và đóng gói fat JAR mất header.</strong> Thứ nhất, JEP 238 bắt buộc mọi lớp trong <code>META-INF/versions/N/</code> phải có <strong>cùng y hệt chữ ký API public</strong> với bản gốc (chỉ khác phần cài đặt bên trong — nếu bạn thêm một hàm <code>public</code> mới chỉ có trong <code>versions/21/</code>, bên gọi biên dịch trên JDK 21 sẽ nổ <code>NoSuchMethodError</code> khi chạy trên JDK 8/17). Thứ hai, khi dùng công cụ gộp fat JAR (uber-JAR như Maven Shade Plugin mà quên cấu hình <code>ManifestResourceTransformer</code> ghi lại <code>Multi-Release: true</code>), dòng header đó bị mất — JVM sẽ âm thầm bỏ qua mọi thư mục <code>META-INF/versions/*</code> và chạy hoàn toàn bằng bản dự phòng Java 8 cũ hơn (thậm chí chậm hơn hoặc thiếu bản sửa cho JDK mới).</p></div>

<h3>7. Kế hoạch nâng cấp từng bước có kiểm thử và ma trận CI nhiều JDK</h3>
<p>Đừng bao giờ làm một nhánh nâng cấp kiểu "nổ một phát ăn tất" kéo dài ba tuần vừa đổi JDK, vừa lên Spring Boot, vừa sửa cờ JVM, vừa đổi 200 lớp sang <code>record</code> trong cùng một Pull Request. Khi staging vỡ, bạn sẽ không biết thay đổi nào gây ra, và muốn quay lui runtime cũng đồng nghĩa vứt bỏ hàng tuần refactor. Thay vào đó, hãy chia thành sáu pha nhỏ, pha nào cũng gộp và triển khai độc lập được:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Pha 1</span><span class="lz-t">Kiểm kê tĩnh</span><span class="lz-d">Chạy <code>jdeps --jdk-internals --multi-release 21</code>, <code>jdeprscan --release 21 --for-removal</code> và rà mọi Dockerfile / Helm chart / script tìm cờ <code>-XX</code> cũ.</span></div>
<div class="lz-step"><span class="lz-k">Pha 2</span><span class="lz-t">Khoá test &amp; đo nền</span><span class="lz-d">Chắc chắn unit, integration và HTTP test xanh trên JDK cũ; chụp baseline (mốc nền) p95/p99 latency, RAM RSS và thời gian dừng GC.</span></div>
<div class="lz-step"><span class="lz-k">Pha 3</span><span class="lz-t">Nâng build &amp; thư viện</span><span class="lz-d">Nâng plugin Maven/Gradle và thư viện nền (Lombok, Jackson, Mockito, ByteBuddy, Netty) trong khi vẫn giữ nguyên <code>--release</code> và runtime cũ.</span></div>
<div class="lz-step"><span class="lz-k">Pha 4</span><span class="lz-t">CI đa JDK &amp; đổi runtime</span><span class="lz-d">Thêm JDK đích vào ma trận CI cạnh JDK cũ; chạy cờ siết tương lai (<code>--finalization=disabled</code>, <code>-XX:-EnableDynamicAgentLoading</code>); đổi JRE chạy bytecode cũ trước để lùi bản chỉ cần 1 dòng.</span></div>
<div class="lz-step"><span class="lz-k">Pha 5</span><span class="lz-t">Tăng <code>--release</code> &amp; trả nợ</span><span class="lz-d">Đặt <code>--release</code> mới + <code>maven-enforcer-plugin</code>, gỡ bớt <code>--add-opens</code> tạm, so số liệu JFR/GC ở staging với mốc Pha 2, triển khai canary (tung dần).</span></div>
<div class="lz-step"><span class="lz-k">Pha 6</span><span class="lz-t">Dùng tính năng mới</span><span class="lz-d">Chỉ trong các PR riêng sau khi production ổn định: áp dụng Virtual Threads (21), <code>ScopedValue</code> (25), Compact Object Headers (25), record và pattern matching.</span></div>
</div>

<p>Ở Pha 4, một <strong>ma trận CI nhiều JDK (multi-JDK CI matrix)</strong> giúp bạn có bằng chứng liên tục rằng cùng một mã nguồn chạy xanh trên cả bản LTS đang vận hành lẫn bản LTS đích — cộng thêm một job canary bật sẵn các cờ nghiêm ngặt của Integrity by Default để cảnh báo không bất ngờ đánh úp vào năm sau. Ví dụ cấu hình GitHub Actions <em>(tệp YAML minh hoạ CI — không chạy cục bộ ở đây)</em>:</p>
<pre><code class="language-yaml"><span class="tok-comment"># .github/workflows/jdk-matrix.yml — Ma trận CI kiểm thử nâng cấp nhiều JDK (minh hoạ)</span>
jobs:
  test-matrix:
    runs-on: ubuntu-latest
    strategy:
      fail-fast: false
      matrix:
        include:
          - java: '17'
            extra_opts: ''
          - java: '21'
            extra_opts: ''
          - java: '21'
            name: '21-future-strict'
            extra_opts: '--finalization=disabled -XX:-EnableDynamicAgentLoading -Djava.security.manager=disallow'
          - java: '25'
            extra_opts: '--finalization=disabled'
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: &#36;{{ matrix.java }}
      - name: Run full test suite with runtime flags
        env:
          JDK_JAVA_OPTIONS: &#36;{{ matrix.extra_opts }}
        run: ./mvnw -B clean verify</code></pre>

<p><strong>Góc bảo mật &amp; sự cố thật — quy trình build/test/deploy tự động và quản lý phụ thuộc quyết định tốc độ vá lỗ hổng:</strong> khi sự cố <strong>Log4Shell (<a href="https://nvd.nist.gov/vuln/detail/CVE-2021-44228" target="_blank" rel="noopener">CVE-2021-44228</a>, tháng 12/2021)</strong> bùng phát trên toàn hệ sinh thái Java, cần nói rõ là <em>nâng cấp JDK không phải điều kiện để vá Log4Shell</em> — bản vá Log4j 2.17.x chạy được trên Java 8, còn nhánh 2.12.x đã vá cho cả Java 7. Thứ thật sự chia rẽ các đội vá xong trong vài giờ với các đội vật lộn nhiều tuần là <strong>quy trình build/test/deploy tự động và cây phụ thuộc được quản lý sạch sẽ</strong>: thiếu chúng, nhiều tổ chức không dám nâng dù chỉ một tệp JAR nên buộc phải vá chắp tạm thời (như <code>-Dlog4j2.formatMsgNoLookups=true</code> hay tự tay xoá <code>JndiLookup.class</code> khỏi fat JAR) qua nhiều đợt cảnh báo liên tiếp. Về phía JDK, bản cập nhật mới hơn chỉ đóng vai trò <em>lớp giảm nhẹ một phần</em> — thuộc tính <code>com.sun.jndi.ldap.object.trustURLCodebase=false</code> trở thành mặc định từ JDK 8u191 / 11.0.1 giúp chặn nạp lớp từ xa qua LDAP (nhưng không chặn hết gadget cục bộ hay rò rỉ dữ liệu, nên vẫn bắt buộc phải vá Log4j). Giữ JDK cách bản LTS mới nhất không quá một bậc (17 → 21 → 25) củng cố chính kỷ luật kỹ thuật đó, đồng thời hưởng trọn các lớp cứng hoá nền tảng như bộ lọc deserialization (JEP 290/415), TLS 1.3 (JEP 332), tắt TLS 1.0/1.1 và Integrity by Default (JEP 451/486/498/500).</p>

<p><strong>So sánh ngắn với Node.js (dành cho bạn quen <a href="/courses/nodejs">Node.js</a>):</strong> nếu bạn từng nâng Node 14 → 20 → 22 (xem <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-4-node">Đọc code cũ 7.4 — Nâng cấp Node</a>), bạn biết điểm vỡ thường xoay quanh CommonJS vs ESM, mặc định mã hoá OpenSSL 3 và biên dịch lại addon C++ (<code>node-gyp</code>). Java có một lợi thế vận hành rất lớn và một độ phức tạp riêng: Java tách rời <strong>JDK biên dịch</strong>, <strong>mức bytecode (<code>--release</code>)</strong> và <strong>JVM chạy</strong>, nên bạn đổi container JRE trước mà giữ nguyên bytecode cũ (quay lui chỉ đúng 1 dòng Dockerfile), đồng thời thư viện có thể xuất bản một tệp Multi-Release JAR duy nhất phục vụ nhiều phiên bản runtime. Đổi lại, kho cờ JVM tồn tại lâu năm (<code>-XX</code>), các framework can thiệp bytecode (Lombok, Mockito, Hibernate) và hệ thống đóng gói module đòi hỏi bạn soát cả cờ runtime lẫn công cụ bytecode chứ không chỉ mỗi <code>package.json</code>.</p>

<h3>8. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Đi theo nhịp LTS 2 năm một cách đều đặn:</strong> các đội Java bài bản coi việc nâng LTS (17 → 21 → 25) là vệ sinh kỹ thuật định kỳ hằng năm thay vì đợi tới ngày framework ngừng hỗ trợ mới cuống cuồng viết lại.</li>
<li><strong>Coi dòng <code>WARNING:</code> của JVM là lỗi trên CI:</strong> thu thập toàn bộ cảnh báo stderr trong bộ test tích hợp (JEP 451 agent động, JEP 498 <code>Unsafe</code>, cờ <code>-XX</code> deprecated, API sắp gỡ). Cảnh báo hôm nay chính là lỗi sập container của bản LTS kế tiếp.</li>
<li><strong>Quản lý sổ nợ cho mọi cờ <code>--add-opens</code> và cờ mở cửa:</strong> không bao giờ ném chục dòng <code>--add-opens</code> vào Helm chart mà thiếu chú thích. Mỗi dòng phải ghi rõ tên thư viện nào đang cần, phiên bản bao nhiêu và mã ticket để xoá ngay khi thư viện ra bản vá.</li>
<li><strong>Triển khai canary + đối chiếu số đo JVM trước khi đẩy 100%:</strong> vì mặc định GC và cơ chế cấp phát thay đổi giữa các phiên bản, hãy so p99 latency (độ trễ phân vị 99), tốc độ cấp phát, thời gian dừng GC và RAM RSS giữa một pod canary chạy JDK mới với các pod nền chạy JDK cũ (bạn sẽ học đọc JFR, thread dump và heap dump thật sâu ở Chương 12).</li>
<li><strong>Kết nối tới Lab 7.4 và CTCache:</strong> ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-4-lab">Bài 7.4 — Lab Chương 7</a>, bạn sẽ kiểm kê và đóng gói bản dựng modular / multi-release cho dự án xuyên suốt <strong>CTCache</strong> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-14-1-ctcache-de-bai">Bài 14.1</a>) chạy sạch trên JDK 21 và sẵn sàng cho JDK 25+.</li>
</ul>

<div class="note-ct"><strong>Liên hệ vận hành thật (Docker trên VPS):</strong> giống như khi bạn ghim rõ phiên bản Node LTS và giới hạn bộ nhớ (<code>--max-old-space-size</code>) trong cấu hình Docker cho <code>cuongthai.com</code>, khi chạy dịch vụ Spring Boot / Java trong Docker trên VPS, hãy ghim tag ảnh JDK được bảo trì (vd <code>eclipse-temurin:21-jre-alpine</code> hoặc bản Debian slim), kiểm mọi cờ <code>JAVA_OPTS</code> bằng <code>java -XX:+PrintFlagsFinal -version</code> ngay trên ảnh đích, đổi cờ cũ <code>-XX:MaxRAMFraction</code> sang <code>-XX:MaxRAMPercentage</code>, và luôn chạy thử container cục bộ với cờ nghiêm ngặt trước khi đẩy lên máy chủ.</div>

<h3>9. Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Fresher / 1 năm] <code>jdeprscan</code> khác <code>jdeps --jdk-internals</code> ở chỗ nào, và khi nào dùng cờ <code>--for-removal</code>?</strong><br>
<em>Trả lời mẫu:</em> <code>jdeps --jdk-internals</code> quét các lời gọi tới API nội bộ không được hỗ trợ của JDK (như <code>sun.misc.Unsafe</code> hay <code>sun.security.*</code>) vốn bị chặn bởi đóng gói mạnh hoặc các JEP siết nội bộ. <code>jdeprscan</code> quét bytecode đối chiếu với danh mục API Java SE đã bị <code>@Deprecated</code> của phiên bản <code>--release</code> đích. Thêm cờ <code>--for-removal</code> giúp lọc riêng những API mang dấu <code>@Deprecated(forRemoval=true)</code> (như <code>Object.finalize()</code>, <code>System.getSecurityManager()</code>, <code>new Integer(int)</code>) để ưu tiên xử lý thứ thật sự sắp bị xoá.<br>
<em>Câu hỏi đào sâu "vì sao":</em> Vì sao <code>jdeprscan</code> vẫn phát hiện được lời gọi deprecated ngay cả khi lập trình viên đã gắn <code>@SuppressWarnings("removal")</code> hoặc nằm trong JAR bên thứ ba không có mã nguồn? Vì <code>@SuppressWarnings</code> có retention là <code>SOURCE</code> (bị xoá trước khi sinh bytecode), còn <code>jdeprscan</code> đọc thẳng bảng hằng và chữ ký hàm từ tệp <code>.class</code>.<br>
<em>Lỗi hay gặp:</em> Chỉ bật <code>javac -Xlint:deprecation</code> trên mã nguồn của mình mà quên quét các JAR bên thứ ba trong <code>lib/</code>.</li>

<li><strong>[1–2 năm] Một tệp JAR viết bằng Java 8 đang chạy ổn, ta không biên dịch lại mà chỉ đổi base image Docker sang JDK 21 — container chết ngay lúc khởi động. Hãy nêu ba nguyên nhân ở tầng runtime.</strong><br>
<em>Trả lời mẫu:</em> (1) Cờ <code>-XX</code> đã bị gỡ nằm trong <code>JAVA_OPTS</code> như <code>-XX:+UseConcMarkSweepGC</code> (CMS bị gỡ ở JDK 14), <code>-XX:MaxPermSize</code>, <code>-XX:+PrintGCDateStamps</code> hay <code>-XX:+UseBiasedLocking</code> khiến HotSpot thoát ngay với <code>Unrecognized VM option</code>. (2) Thiếu các lớp Java EE đã bị gỡ khỏi JDK 11 (JEP 320, vd <code>javax.xml.bind</code>) gây <code>NoClassDefFoundError</code>. (3) Thư viện phản chiếu sâu vào nội bộ JDK mà chưa có <code>--add-opens</code> nổ <code>InaccessibleObjectException</code> (JEP 403), hoặc gọi <code>System.setSecurityManager</code> nổ <code>UnsupportedOperationException</code>.<br>
<em>Câu hỏi đào sâu "vì sao":</em> Vì sao không nên "chữa cháy" bằng cách thêm <code>-XX:+IgnoreUnrecognizedVMOptions</code>? Vì cờ này âm thầm bỏ qua các cờ đã gỡ (khiến dịch vụ chạy bằng GC khác hẳn bạn tưởng) <em>đồng thời</em> nuốt luôn cả lỗi gõ sai chính tả ở các cờ sống còn như <code>-XX:MaxRAMPercentage</code> hay <code>-XX:+HeapDumpOnOutOfMemoryError</code>.<br>
<em>Lỗi hay gặp:</em> Tưởng rằng "Java tương thích ngược nên JAR cũ lúc nào cũng chạy được trên JRE mới". Định dạng bytecode thì tương thích ngược, nhưng cờ VM, module EE đã gỡ và cơ chế đóng gói mạnh thì không.</li>

<li><strong>[2–3 năm] Vì sao Java loại bỏ <code>finalize()</code> (JEP 421) và <code>SecurityManager</code> (JEP 411/486)? Khi bỏ <code>finalize()</code> để chuyển sang <code>Cleaner</code>, lỗi chết người nào dễ mắc nhất?</strong><br>
<em>Trả lời mẫu:</em> <code>SecurityManager</code> sinh ra cho Applet trình duyệt thập niên 1990, tốn chi phí bảo trì khổng lồ và đã được thay thế bằng cô lập ở tầng OS/container — bị deprecate ở JDK 17, cấm mặc định ở 18–23 và vô hiệu hoá vĩnh viễn ở JDK 24 (JEP 486). <code>finalize()</code> có thời điểm chạy bất định, tốn thêm chu kỳ GC, dễ làm nghẽn luồng <code>Finalizer</code> duy nhất, cho phép hồi sinh đối tượng và mở ra tấn công finalizer attack. Hướng chuyển đổi đúng là <code>AutoCloseable</code> + <code>try-with-resources</code> làm cơ chế đóng tất định, kèm <code>java.lang.ref.Cleaner</code> làm lưới an toàn dự phòng — và chạy test với <code>--finalization=disabled</code> để kiểm chứng.<br>
<em>Câu hỏi đào sâu "vì sao":</em> Lỗi số 1 khi chuyển <code>finalize()</code> sang <code>Cleaner</code> là gì? Truyền một lambda hoặc lớp lồng không <code>static</code> vô tình bắt <code>this</code> — khi đó <code>Cleaner</code> giữ tham chiếu mạnh tới tác vụ dọn, tác vụ lại giữ tham chiếu mạnh tới chính đối tượng cần dọn, nên đối tượng không bao giờ đạt trạng thái phantom-reachable và rò rỉ vĩnh viễn. Trạng thái dọn phải nằm trong lớp lồng <code>static</code>.<br>
<em>Lỗi hay gặp:</em> Dùng <code>Cleaner</code> thay thế cho <code>close()</code> thay vì coi nó là lưới dự phòng cuối cùng.</li>

<li><strong>[3–4 năm] Khi lập kế hoạch nâng hệ thống từ Java 17 lên 21 và chuẩn bị cho 25/26, "Integrity by Default" nghĩa là gì, các JEP nào tác động tới thư viện và CI, và vì sao <code>record</code> từ JDK 16 đã khác lớp thường ở chuyện trường <code>final</code>?</strong><br>
<em>Trả lời mẫu:</em> Integrity by Default nghĩa là thư viện không còn được âm thầm phá vỡ các bất biến của JVM (chọc bộ nhớ bằng <code>Unsafe</code>, tự gắn agent động, gọi JNI, sửa trường <code>final</code>) nếu người vận hành không cấp phép tường minh lúc khởi động JVM. Cụ thể: JEP 451 (JDK 21) cảnh báo nạp agent động (sửa bằng <code>-javaagent</code> tường minh và kiểm bằng <code>-XX:-EnableDynamicAgentLoading</code>); JEP 486 (24) vô hiệu hoá Security Manager; JEP 498 (24) cảnh báo phương thức truy cập bộ nhớ của <code>sun.misc.Unsafe</code>; JEP 472 (24) chuẩn bị hạn chế JNI; JEP 491 (JDK 24, nên có sẵn trong LTS 25) bỏ ghim <code>synchronized</code> trên virtual thread; và JEP 500 (26) cảnh báo sửa trường <code>final</code> bằng reflection. Từ JDK 16, <code>record</code> đã cấm sửa <code>final</code> bằng reflection để JIT tin tưởng gấp hằng số (constant folding), trong khi lớp thường vẫn cho reflection sửa được.<br>
<em>Câu hỏi đào sâu "vì sao":</em> Làm sao bắt sớm các rủi ro này trước khi đụng production trên JDK 25/26? Dựng ma trận CI đa JDK chạy đồng thời bản LTS hiện tại + bản LTS kế tiếp + một job canary bật <code>--finalization=disabled</code> và <code>-XX:-EnableDynamicAgentLoading</code>, đồng thời quét dòng <code>WARNING:</code> của JVM trong log test.<br>
<em>Lỗi hay gặp:</em> Nghĩ nâng 17 → 21 → 25 chỉ là "đổi mỗi số phiên bản trong pom.xml" rồi phớt lờ toàn bộ dòng cảnh báo JVM trong log build.</li>

<li><strong>[3–4 năm] Công ty có một SDK nội bộ dùng chung cho cả dịch vụ Java 8 cũ lẫn dịch vụ Java 21 mới. Làm sao tận dụng API mới của Java 17/21 mà vẫn xuất bản đúng một tệp JAR, và có rủi ro gì khi đóng gói?</strong><br>
<em>Trả lời mẫu:</em> Đóng gói dạng <strong>Multi-Release JAR (JEP 238)</strong>: biên dịch bản nền bằng <code>--release 8</code> ở gốc JAR, biên dịch bản ghi đè bằng <code>--release 17</code> / <code>21</code> đặt trong <code>META-INF/versions/17/</code> và <code>META-INF/versions/21/</code>, và ghi <code>Multi-Release: true</code> vào <code>META-INF/MANIFEST.MF</code>. Mọi lớp theo phiên bản phải giữ nguyên 100% chữ ký API public giống bản gốc.<br>
<em>Câu hỏi đào sâu "vì sao":</em> Hai lỗi công cụ build nào hay làm gãy MR-JAR ngoài đời? (1) Plugin gộp fat JAR (như Maven Shade) ghi đè làm mất dòng <code>Multi-Release: true</code> trong manifest, khiến JVM âm thầm bỏ qua mọi nhánh <code>META-INF/versions/</code> và chạy code Java 8 cũ. (2) Chạy <code>jdeps</code> thiếu cờ <code>--multi-release &lt;N&gt;</code> sẽ báo lỗi ngay lập tức.<br>
<em>Lỗi hay gặp:</em> Thêm phương thức <code>public</code> mới chỉ tồn tại trong <code>META-INF/versions/21/</code>, làm bên gọi nổ <code>NoSuchMethodError</code> khi chạy trên JDK 8 hoặc 17.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li><strong>Kiểm kê cờ JVM cũ:</strong> chạy <code>java -XX:+UseConcMarkSweepGC -version</code>, <code>java -XX:+UseBiasedLocking -version</code>, <code>java -XX:+PrintGCDetails -version</code> và <code>java -XX:MaxRAMFraction=2 -version</code> trên JDK 21. Phân loại từng cờ vào nhóm <em>Đã gỡ (Removed)</em> hay <em>Cảnh báo (Deprecated)</em> và ghi lại cờ thay thế chuẩn JDK 21 tương ứng.</li>
<li><strong>Chạy bộ đôi <code>jdeprscan</code> + <code>jdeps</code>:</strong> biên dịch <code>chay/jvc-7-3-nang-cap-java/02-ma-cu-ctcache.java</code>, chạy <code>jdeprscan --release 21 --for-removal</code> và <code>jdeps --jdk-internals</code> trên thư mục output. Sau đó tạo một bản sao, sửa hết mọi điểm <code>forRemoval=true</code> (dùng <code>Integer.valueOf</code>, <code>URI.create(...).toURL()</code>, bỏ <code>finalize()</code>, <code>getSecurityManager()</code>, <code>Thread.stop()</code>) rồi chạy lại <code>jdeprscan</code> tới khi sạch 0 cảnh báo.</li>
<li><strong>Kiểm thử JEP 421 và tự tái hiện bẫy <code>Cleaner</code>:</strong> chạy <code>chay/jvc-7-3-nang-cap-java/03b-finalization-vs-cleaner.java</code> hai lần: bình thường và với <code>java --finalization=disabled</code>. Tiếp theo, trên một bản sao hãy cố ý sửa <code>ModernBuffer</code> bằng cách thay <code>new ReleaseAction(name)</code> thành một lambda có gọi <code>this.toString()</code> — quan sát vì sao <code>Modern-QuenClose</code> không bao giờ còn được GC dọn nữa!</li>
<li><strong>Tự đóng gói &amp; soi MR-JAR:</strong> biên dịch ba phiên bản trong <code>chay/jvc-7-3-nang-cap-java/05-mrjar/</code> thành <code>ct-codec-mr.jar</code>, kiểm tra dòng <code>Multi-Release: true</code> trong <code>MANIFEST.MF</code>, chạy trên JDK 21 và so sánh <code>jdeps --multi-release base -v</code> với <code>jdeps --multi-release 21 -v</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> bản sửa của <code>02-ma-cu-ctcache.java</code> cho 0 dòng cảnh báo từ <code>jdeprscan --release 21</code>, bạn giải thích được từ output thật vì sao <code>--finalization=disabled</code> đảm bảo <code>finalize()</code> luôn bằng <code>0</code> trong khi <code>Modern-TryWithResources</code> luôn đóng tất định qua <code>close()</code> (còn số lần <code>Cleaner</code> cho <code>Modern-QuenClose</code> phụ thuộc lịch chạy GC), và lệnh <code>java -jar ct-codec-mr.jar</code> in đúng <code>Loaded impl = META-INF/versions/21 (HexFormat on JDK 21)</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">jdeprscan (công cụ quét API sắp bỏ)</span><span class="v">Công cụ đi kèm JDK quét bytecode <code>.class</code>/<code>.jar</code> tìm các lời gọi hoặc ghi đè API bị <code>@Deprecated</code> và <code>forRemoval=true</code>.</span></div>
<div class="kv"><span class="k">VM option lifecycle (vòng đời cờ JVM)</span><span class="v">Bốn giai đoạn gỡ bỏ cờ HotSpot: Active → Deprecated (cảnh báo) → Obsolete (vô hiệu + cảnh báo) → Expired/Removed (chặn khởi động).</span></div>
<div class="kv"><span class="k">Integrity by Default (toàn vẹn mặc định)</span><span class="v">Lộ trình OpenJDK (JDK 21–26+) yêu cầu cờ khởi động tường minh mỗi khi mã phá vỡ bất biến JVM (agent động, <code>Unsafe</code>, JNI, sửa trường <code>final</code>).</span></div>
<div class="kv"><span class="k">Finalization (cơ chế hàm huỷ — JEP 421)</span><span class="v">Cơ chế dọn dẹp cũ <code>Object.finalize()</code> đã đánh dấu chờ gỡ; kiểm thử sẵn sàng bằng <code>--finalization=disabled</code> và thay bằng <code>AutoCloseable</code> + <code>Cleaner</code>.</span></div>
<div class="kv"><span class="k">Cleaner (bộ dọn tham chiếu ma)</span><span class="v"><code>java.lang.ref.Cleaner</code> (JDK 9+) — lưới an toàn dọn tài nguyên dựa trên <code>PhantomReference</code>; tác vụ dọn phải đặt trong lớp <code>static</code> không giữ tham chiếu tới đối tượng gốc.</span></div>
<div class="kv"><span class="k">Security Manager (trình quản lý bảo mật — JEP 411/486)</span><span class="v">Cơ chế sandbox thời Applet bị deprecate ở JDK 17, cấm mặc định ở JDK 18–23 và vô hiệu hoá vĩnh viễn ở JDK 24.</span></div>
<div class="kv"><span class="k">Multi-Release JAR (tệp JAR đa phiên bản — JEP 238)</span><span class="v">Một tệp JAR có <code>Multi-Release: true</code> chứa lớp gốc cùng các bản ghi đè theo phiên bản trong <code>META-INF/versions/&lt;N&gt;/</code> dùng chung API public.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Một đợt nâng cấp Java gồm ba tầng độc lập — <strong>JDK biên dịch</strong>, <strong>mức bytecode <code>--release</code></strong> và <strong>JVM chạy + cờ <code>-XX</code></strong>; đổi và phát hành từng tầng một để mỗi bước lùi bản đều gọn nhẹ.</li>
<li>Chặng 8 → 17 va phải việc gỡ Java EE (JEP 320), đổi <code>javax</code> → <code>jakarta</code> (chỉ gói EE, không đụng <code>javax.sql</code>/<code>javax.crypto</code> của JDK) và đóng gói mạnh (JEP 396/403); còn ở tầng runtime, các cờ <code>-XX</code> đã gỡ (<code>UseConcMarkSweepGC</code>, <code>UseBiasedLocking</code>, <code>MaxPermSize</code>) làm chết container trước khi hàm <code>main()</code> chạy.</li>
<li>Luôn chạy <strong>cả hai</strong> công cụ <code>jdeprscan --release 21 --for-removal</code> và <code>jdeps --jdk-internals</code> trước khi nâng — chúng quét trực tiếp bytecode (kể cả JAR bên thứ ba) và phát hiện hai nhóm rủi ro khác nhau hoàn toàn.</li>
<li><code>SecurityManager</code> đã bị cấm mặc định ở JDK 21 và vô hiệu hoá vĩnh viễn ở JDK 24 (JEP 486); hãy kiểm thử độ sẵn sàng bỏ finalization ngay hôm nay bằng <code>--finalization=disabled</code> (JEP 421) và chuyển sang <code>AutoCloseable</code> + <code>Cleaner</code> dùng trạng thái <code>static</code>.</li>
<li>Chặng 17 → 21 → 25 → 26 xoay quanh <strong>Integrity by Default</strong> (JEP 451 agent động, JEP 498 <code>Unsafe</code>, JEP 472 JNI, JEP 500 sửa <code>final</code>), song hành với những cú hích hiệu năng lớn như bỏ ghim <code>synchronized</code> trên virtual thread (JEP 491) và <code>ScopedValue</code> (JEP 506).</li>
<li>Dùng <strong>Multi-Release JAR (JEP 238)</strong> khi một thư viện dùng chung phải phục vụ nhiều phiên bản JDK (giữ đúng <code>Multi-Release: true</code> và API public đồng nhất), và khoá an toàn mọi đợt nâng cấp bằng <strong>ma trận CI đa JDK</strong> cùng số đo nền ở staging.</li>
</ul>

<a class="link-card" href="https://openjdk.org/jeps/403" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">JEP 403 — Strongly Encapsulate JDK Internals</span><span class="lc-sub">Đặc tả chính thức của OpenJDK giải thích vì sao <code>--illegal-access</code> bị gỡ ở JDK 17 và cách dùng <code>--add-opens</code>.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/421" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">JEP 421 — Deprecate Finalization for Removal</span><span class="lc-sub">Phân tích kỹ thuật đầy đủ lý do khai tử <code>Object.finalize()</code>, cách kiểm thử với <code>--finalization=disabled</code> và chuyển sang <code>AutoCloseable</code> + <code>Cleaner</code>.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/projects/jdk/21/" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">OpenJDK — Dự án JDK 21 &amp; danh sách JEP</span><span class="lc-sub">Mục lục chính thức toàn bộ JEP của JDK 21 LTS gồm Virtual Threads (444), Generational ZGC (439) và JEP 451 (agent động).</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/specs/man/java.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu công cụ Oracle JDK 21 — lệnh java</span><span class="lc-sub">Hướng dẫn chính thức về cờ JVM, Unified Logging (<code>-Xlog</code>), <code>--finalization</code>, <code>--add-opens</code> và danh sách cờ deprecated/removed.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/troubleshoot/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Oracle JDK 21 Troubleshooting Guide</span><span class="lc-sub">Tài liệu chẩn đoán chính thức cho lỗi khởi động runtime, suy giảm GC/bộ nhớ và các cờ chẩn đoán khi nâng cấp.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.4 — 🧪 Lab 7: JDK 21 upgrades & JPMS + Milestone 7: Modular CTCache|||7.4 — 🧪 Lab 7: Nâng cấp JDK 21 & JPMS + Mốc 7: Đóng gói module CTCache",
      slug: "jvc-7-4-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 7: xử lý bốn phiếu sự cố thật về classfile Preview 65.65535 và cờ JVM cũ, đóng gói mạnh --add-opens và split package, kiểm toán jdeprscan/jdeps cùng bẫy Cleaner bắt this và chuẩn bị JEP 500, Multi-Release JAR mất header, rồi hoàn thiện Mốc dự án 7 đóng gói CTCache thành 3 module JPMS + ảnh jlink 28 MB chạy sạch trên JDK 21 kèm danh sách kiểm lên JDK 25.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.4 · Lab 7 &amp; Project Milestone 7</span>
<h2>Four incident tickets on JDK 21 upgrades, JPMS encapsulation, Cleaner leaks and Multi-Release JARs — then you package CTCache into 3 JPMS modules and a 28 MB jlink image</h2>
<p class="lead">Memorizing that Java 17 removed <code>--illegal-access</code> or that JDK 21 is an LTS release is only trivia; diagnosing a broken Docker startup script killed by removed <code>-XX</code> flags, proving why <code>--add-exports</code> fails where <code>--add-opens</code> succeeds, catching a <code>Cleaner</code> lambda that leaks <code>this</code> forever, and spotting a fat JAR that silently stripped <code>Multi-Release: true</code> is what separates a 3–4 year Java backend engineer. In this lab you triage four production-style upgrade tickets on real JDK 21 output, then ship <strong>Milestone 7 of CTCache</strong>: a cleanly encapsulated 3-module JPMS application audited with zero <code>jdeprscan</code>/<code>jdeps</code> warnings on JDK 21, packed into a 28 MB self-contained <code>jlink</code> runtime image, paired with a concrete checklist to upgrade smoothly to JDK 25 LTS.</p>

<div class="callout ok"><p>↪ Already covered earlier on this site: language syntax for <code>record</code>/<code>var</code>, <code>sealed</code>/pattern matching and introductory virtual threads in <a href="/courses/spring-boot/learn?lessonSlug=sb-1-1-record-var">Spring Boot 1.1</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-1-2-pattern-matching">Spring Boot 1.2</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-2-5-virtual-threads">Spring Boot 2.5</a> and <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs3-on">PRO192 CS.3</a>; step-by-step Java 8 → 17/Tomcat 10 (<code>javax</code> → <code>jakarta</code>) and OpenRewrite migration in <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-1-java-8-17">Legacy Refactor 7.1</a>, <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-2-spring-boot-3">7.2</a> and <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-5-lab">Lab 7.5</a>; and core Java/OOP interview fundamentals in <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">Interview Prep 4.5</a>. This lab synthesizes <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-1-tung-phien-ban">Lesson 7.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">Lesson 7.2</a> and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">Lesson 7.3</a> into hands-on runtime triage and CTCache Milestone 7.</p></div>

<h3>🎯 Scenario: FinLedger Pay team, week five of your Java backend internship</h3>
<p>You are in week five of your Java backend internship (OJT) on the <strong>FinLedger Pay</strong> reconciliation team. Their payment settlement engine has been running since the Java 8 era and is now moving its Docker containers onto <strong>JDK 21 LTS</strong> — while preparing a clean path to <strong>JDK 25 LTS</strong> next quarter. Think of upgrading a long-running Java service like relocating an active factory into a modern industrial park: legacy <code>-XX</code> JVM flags are like 110V switches removed from the new electrical panel (plugging them in trips the breaker before a single line of business code runs); JPMS modules are fire-rated walls with explicit doors (<code>exports</code> opens the front showroom, <code>opens</code> hands auditors a key to inspect private shelves, and a split package is two separate rooms stamped with the same room number); <code>jdeprscan</code> and <code>jdeps</code> are the pre-move safety inspectors; and a Multi-Release JAR plus <code>jlink</code> is standardized shipping crating that runs cleanly across generations while trimming a 331 MB full JDK directory down to a 28 MB custom runtime.</p>
<p>Monday morning drops four upgrade tickets into your queue. Your tech lead asks you to reproduce every failure on JDK 21 locally (using <code>javac</code>, <code>java</code>, <code>javap</code>, <code>jar</code>, <code>jdeprscan</code>, <code>jdeps</code> and <code>jlink</code>), verify the root cause directly against JDK 21 source code and bytecode, and deliver clean fixes — before packaging your own <strong>CTCache</strong> capstone project for Milestone 7.</p>

<h3>✅ Required deliverables (Lab part)</h3>
<ol>
<li>Reproduce and fix all four upgrade tickets inside <code>chay/jvc-7-4-lab/</code>: Ticket 1 (<code>01a-phieu1-doi-soat.java</code> &amp; <code>01b-phieu1-preview-scoped.java</code>), Ticket 2 (<code>02a-phieu2-bigdecimal-reflect.java</code> &amp; <code>02b-split/</code>), Ticket 3 (<code>03a-phieu3-kiem-toan-cu.java</code> &amp; <code>03b-phieu3-cleaner-va-integrity.java</code>) and Ticket 4 (<code>04-mrjar/</code>).</li>
<li>For each ticket, write your <strong>prediction on paper first</strong> (for example: which flags crash startup vs warn, whether <code>--add-exports</code> unblocks <code>setAccessible(true)</code>, how many times each <code>Cleaner</code> runs under <code>--finalization=disabled</code>, and which branch a broken fat JAR loads), then run the scripts on JDK 21 and compare.</li>
<li>Inspect real classfile headers (<code>javap -v</code>) proving <code>major 61.0</code> vs <code>65.0</code> vs Preview <code>65.65535</code>, and inspect <code>module-info.class</code> proving <code>0 exports</code>, <code>0 opens</code> and <code>1 provides ... with ...</code>.</li>
<li>Run both <code>jdeprscan --release 21 --for-removal</code> and <code>jdeps --jdk-internals</code> on legacy bytecode vs your clean Milestone 7 modular JARs to prove a 0-warning audit gate.</li>
<li>Ship <strong>Milestone 7</strong> of CTCache (or your registered capstone topic): 3 JPMS modules (<code>vn.ctcache.spi</code>, <code>vn.ctcache.engine</code>, <code>vn.ctcache.app</code>), verified under <code>--finalization=disabled -XX:-EnableDynamicAgentLoading</code>, packaged into a custom <code>jlink</code> runtime image, and documented in <code>docs/dong-goi-va-nang-cap-jdk.md</code>.</li>
</ol>

<h3>🧭 The Audit–Reproduce–Fix–Package workflow and the map of four tickets</h3>
<p>Runtime upgrade failures are deceptive: the compiler may stay completely silent while the JVM refuses to start in Docker, or an automated packaging step may silently fall back to an 8-year-old classfile. Follow this four-step discipline on every migration ticket:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Audit statically</span><span class="lz-d">Run <code>javap -v</code>, <code>jdeprscan --for-removal</code>, <code>jdeps --jdk-internals</code> and <code>jar --describe-module</code> before touching production scripts.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Reproduce on JDK 21</span><span class="lz-d">Trigger each startup crash, <code>InaccessibleObjectException</code>, <code>LayerInstantiationException</code> and silent MR-JAR fallback locally.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Fix the root cause</span><span class="lz-d">Replace removed flags, swap deep reflection for public APIs, move from <code>finalize()</code> to non-capturing <code>Cleaner</code> + <code>AutoCloseable</code>, and preserve <code>Multi-Release: true</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Package Milestone 7</span><span class="lz-d">Split CTCache into 3 JPMS modules with <code>ServiceLoader</code>, audit to zero warnings on JDK 21, build a 28 MB <code>jlink</code> runtime, and prepare a JDK 25 upgrade checklist.</span></div>
</div>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Ticket 1 — Preview classfile 65.65535 &amp; legacy JVM <code>-XX</code> flag crashes (7.1 + 7.3)</div><div class="lz-nsub">JEP 446 <code>ScopedValue</code> (preview in JDK 21, finalized in JDK 25 as JEP 506) stamping <code>minor 65535</code>, removed <code>UseConcMarkSweepGC</code>/<code>UseBiasedLocking</code>, deprecated <code>MaxRAMFraction</code>, and the dangerous <code>-XX:+IgnoreUnrecognizedVMOptions</code> trap.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ticket 2 — Strong encapsulation (<code>BigDecimal.intCompact</code>), split packages &amp; automatic modules (7.2)</div><div class="lz-nsub">Proving <code>--add-exports</code> fails on private reflection where <code>--add-opens</code> passes (and fixing with public API), reproducing <code>LayerInstantiationException</code> on split package <code>vn.finledger.common</code>, and inspecting derived automatic module names.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ticket 3 — <code>jdeprscan</code>/<code>jdeps</code> audit, <code>Cleaner</code> <code>this</code>-capture leak &amp; JEP 500 readiness (7.3)</div><div class="lz-nsub">Catching suppressed <code>forRemoval</code> APIs and <code>sun.misc.Unsafe</code>, proving why a <code>Cleaner</code> lambda capturing <code>this</code> runs 0 times under GC, testing <code>--finalization=disabled</code> (JEP 421), and contrasting <code>final</code> field mutation on regular classes vs <code>record</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Ticket 4 — Multi-Release JAR (JEP 238) silent fallback when fat-JAR strips the manifest (7.2 + 7.3)</div><div class="lz-nsub">Building a 3-version MR-JAR (JDK 8 base / JDK 17 <code>HexFormat</code> / JDK 21 <code>SequencedMap.reversed</code>), demonstrating silent fallback to JDK 8 when <code>Multi-Release: true</code> vanishes, and fixing <code>jdeps --multi-release 21</code>.</div></div></div>
</div>

<h3>▶️ Ticket 1 — "Container dies on startup with Unrecognized VM option, and staging throws UnsupportedClassVersionError 65.65535"</h3>
<p><strong>Symptom reported by ops:</strong> A teammate prototyped request context propagation using JDK 21's preview <code>ScopedValue</code> API (JEP 446 — preview in JDK 21, later finalized in JDK 25 as JEP 506) and compiled with <code>--enable-preview --release 21</code>. When the artifact landed on staging without <code>--enable-preview</code>, the JVM rejected the classfile immediately. Meanwhile, when ops tried booting the reconciliation container on JDK 21 using the old Java 8 <code>JAVA_OPTS</code> script (<code>-XX:+UseConcMarkSweepGC</code>, <code>-XX:+UseBiasedLocking</code>, <code>-XX:MaxRAMFraction=2</code>), the container exited with code <code>1</code> before <code>main()</code> ever ran — and someone proposed adding <code>-XX:+IgnoreUnrecognizedVMOptions</code> to "silence the crash".</p>
<pre><code class="language-java">// Excerpt from chay/jvc-7-4-lab/01b-phieu1-preview-scoped.java
class Phieu1PreviewScoped {
    // JEP 446 (Preview in JDK 21; finalized in JDK 25 by JEP 506)
    private static final ScopedValue&lt;String&gt; MA_GIAO_DICH = ScopedValue.newInstance();

    public static void main(String[] args) {
        ScopedValue.where(MA_GIAO_DICH, "FIN-2026-0091").run(() -&gt; {
            String ma = MA_GIAO_DICH.get();
            System.out.println("[Preview JDK 21 / JEP 446] Dang doi soat ma=" + ma);
        });
        System.out.println("Ngoai pham vi ScopedValue.isBound() = " + MA_GIAO_DICH.isBound());
    }
}</code></pre>
<pre><code class="language-bash">javac --release 17 -d chay/jvc-7-4-lab/build/p1-r17 chay/jvc-7-4-lab/01a-phieu1-doi-soat.java
javac --release 21 -d chay/jvc-7-4-lab/build/p1-r21 chay/jvc-7-4-lab/01a-phieu1-doi-soat.java
javac --release 21 --enable-preview -d chay/jvc-7-4-lab/build/p1-prev-noapi chay/jvc-7-4-lab/01a-phieu1-doi-soat.java
javac --release 21 --enable-preview -Xlint:preview -d chay/jvc-7-4-lab/build/p1-prev chay/jvc-7-4-lab/01b-phieu1-preview-scoped.java
javap -v ... | grep -E "minor version:|major version:"
java -cp chay/jvc-7-4-lab/build/p1-prev Phieu1PreviewScoped
java --enable-preview -cp chay/jvc-7-4-lab/build/p1-prev Phieu1PreviewScoped</code></pre>
<div class="out">--- release 17 ---
  minor version: 0
  major version: 61
--- release 21 ---
  minor version: 0
  major version: 65
--- release 21 + --enable-preview (khong dung API preview) ---
  minor version: 0
  major version: 65
--- release 21 + --enable-preview (co dung ScopedValue preview) ---
  minor version: 65535
  major version: 65
…
Error: LinkageError occurred while loading main class Phieu1PreviewScoped
	java.lang.UnsupportedClassVersionError: Preview features are not enabled for Phieu1PreviewScoped (class file version 65.65535). Try running with '--enable-preview'
…
[Preview JDK 21 / JEP 446] Dang doi soat ma=FIN-2026-0091
Ngoai pham vi ScopedValue.isBound() = false</div>

<p>Now run the JVM flag matrix on <code>Phieu1DoiSoat</code> (measured on the authoring machine: JDK 21.0.9, macOS arm64, 10 cores — same flag behavior on Linux Docker JDK 21):</p>
<pre><code class="language-bash">java -XX:+UseConcMarkSweepGC -cp chay/jvc-7-4-lab/build/p1-r21 Phieu1DoiSoat
java -XX:+UseBiasedLocking -cp chay/jvc-7-4-lab/build/p1-r21 Phieu1DoiSoat
java -XX:MaxRAMFraction=2 -cp chay/jvc-7-4-lab/build/p1-r21 Phieu1DoiSoat
java -XX:+IgnoreUnrecognizedVMOptions -XX:+UseConcMarkSweepGC -cp chay/jvc-7-4-lab/build/p1-r21 Phieu1DoiSoat
java -XX:+UseG1GC -XX:MaxRAMPercentage=75.0 -XX:-EnableDynamicAgentLoading -cp chay/jvc-7-4-lab/build/p1-r21 Phieu1DoiSoat</code></pre>
<div class="out">--- 1) Co CMS bi go (JEP 363) ---
Unrecognized VM option 'UseConcMarkSweepGC'
Error: Could not create the Java Virtual Machine.
Error: A fatal exception has occurred. Program will exit.
exit_code=1
--- 2) Co BiasedLocking (JEP 374 deprecate tu 15, da expired/go o 21) ---
Unrecognized VM option 'UseBiasedLocking'
Error: Could not create the Java Virtual Machine.
Error: A fatal exception has occurred. Program will exit.
exit_code=1
--- 3) Co MaxRAMFraction bi deprecated (in canh bao nhung van chay) ---
OpenJDK 64-Bit Server VM warning: Option MaxRAMFraction was deprecated in version 10.0 and will likely be removed in a future release.
Runtime.version() = 21.0.9 (feature=21)
java.vm.name      = OpenJDK 64-Bit Server VM
--- 4) Bay IgnoreUnrecognizedVMOptions voi CMS (nuot mat loi!) ---
Runtime.version() = 21.0.9 (feature=21)
java.vm.name      = OpenJDK 64-Bit Server VM
VM input args     = [-XX:+IgnoreUnrecognizedVMOptions, -XX:+UseConcMarkSweepGC]
Doi soat giao dich: OK
--- 5) Bo co chuan JDK 21 (sach 0 canh bao) ---
Runtime.version() = 21.0.9 (feature=21)
java.vm.name      = OpenJDK 64-Bit Server VM
VM input args     = [-XX:+UseG1GC, -XX:MaxRAMPercentage=75.0, -XX:-EnableDynamicAgentLoading]
Doi soat giao dich: OK</div>

<p>Look closely at what real execution proved: (1) Both <code>-XX:+UseConcMarkSweepGC</code> (removed in JDK 14 by JEP 363) and <code>-XX:+UseBiasedLocking</code> (deprecated in JDK 15 by JEP 374 and expired by JDK 21) are now <em>unrecognized</em> and kill the JVM immediately with <code>exit_code=1</code>. (2) <code>-XX:MaxRAMFraction=2</code> is still in the <em>deprecated</em> stage — it prints a warning and boots, so you should replace it now with <code>-XX:MaxRAMPercentage=75.0</code> before a future LTS removes it. (3) Notice that adding <code>-XX:-EnableDynamicAgentLoading</code> proactively tests JEP 451 (preparing to disallow dynamic agent attachment in future releases) cleanly with zero warnings!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Never silence broken flags with <code>-XX:+IgnoreUnrecognizedVMOptions</code>, and never ship preview bytecode (<code>minor 65535</code>) to production.</strong> As covered in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">Lesson 7.3</a>, Run 4 proves <code>-XX:+IgnoreUnrecognizedVMOptions</code> swallows removed flags and typos alike with zero warning. Meanwhile, look closely at the <code>javap -v</code> output above: since JDK 17 (JEP 12), <code>javac --enable-preview</code> only stamps <code>minor version: 65535</code> on classes that <em>actually use</em> a preview language feature or preview API (<code>Phieu1PreviewScoped</code> using <code>ScopedValue</code> gets <code>65.65535</code>, while <code>Phieu1DoiSoat</code> stays <code>65.0</code>). Any class stamped <code>65.65535</code> is locked strictly to JDK 21 (cannot even boot on JDK 25 without recompiling) and risks API withdrawal (like String Templates JEP 430) — wait for JDK 25 LTS (JEP 506) before adopting <code>ScopedValue</code> in production.</p></div>

<h3>▶️ Ticket 2 — "Legacy BigDecimal serializer crashes with InaccessibleObjectException, and moving to --module-path explodes with LayerInstantiationException"</h3>
<p><strong>Symptom reported by backend &amp; platform:</strong> First, an old fast-serializer in FinLedger reads the private field <code>java.math.BigDecimal.intCompact</code> via <code>setAccessible(true)</code>. A junior developer tried passing <code>--add-exports java.base/java.math=ALL-UNNAMED</code>, yet the service <em>still</em> crashed! Second, when the team converted <code>fin-core-1.4.0.jar</code> and <code>fin-audit-1.4.0.jar</code> to JPMS modules, both JARs accidentally contained classes inside the same package <code>vn.finledger.common</code> (a <strong>split package</strong>) — something that ran quietly on <code>-cp</code> for years, but blew up on <code>--module-path</code>. Finally, a third-party utility JAR <code>fin-legacy-hash-2.1.0.jar</code> had no <code>module-info.java</code> at all.</p>
<pre><code class="language-java">// Excerpt from chay/jvc-7-4-lab/02a-phieu2-bigdecimal-reflect.java
BigDecimal soTien = new BigDecimal("1250.50");
if ("safe".equals(mode)) {
    long giaTriKhongPhay = soTien.unscaledValue().longValueExact();
    System.out.println("[API CONG KHAI] unscaledValue=" + giaTriKhongPhay
            + ", scale=" + soTien.scale() + " (khong can --add-opens!)");
    return;
}
// Legacy deep reflection into java.base private internals (blocked since JDK 16/17):
Field f = BigDecimal.class.getDeclaredField("intCompact");
f.setAccessible(true);
long giaTriNoiBo = f.getLong(soTien);
System.out.println("[REFLECTION] Doc duoc BigDecimal.intCompact = " + giaTriNoiBo);</code></pre>
<pre><code class="language-bash">java chay/jvc-7-4-lab/02a-phieu2-bigdecimal-reflect.java
java --add-exports java.base/java.math=ALL-UNNAMED chay/jvc-7-4-lab/02a-phieu2-bigdecimal-reflect.java
java --add-opens java.base/java.math=ALL-UNNAMED chay/jvc-7-4-lab/02a-phieu2-bigdecimal-reflect.java
java chay/jvc-7-4-lab/02a-phieu2-bigdecimal-reflect.java safe</code></pre>
<div class="out">--- 2a-1) Chay mac dinh tren JDK 21 ---
Exception in thread "main" java.lang.reflect.InaccessibleObjectException: Unable to make field private final transient long java.math.BigDecimal.intCompact accessible: module java.base does not "opens java.math" to unnamed module @2145433b
	at java.base/java.lang.reflect.AccessibleObject.throwInaccessibleObjectException(AccessibleObject.java:391)
	at java.base/java.lang.reflect.AccessibleObject.checkCanSetAccessible(AccessibleObject.java:367)
--- 2a-2) Dung --add-exports (VAN LOI!) ---
Exception in thread "main" java.lang.reflect.InaccessibleObjectException: Unable to make field private final transient long java.math.BigDecimal.intCompact accessible: module java.base does not "opens java.math" to unnamed module @3ec300f1
	at java.base/java.lang.reflect.AccessibleObject.throwInaccessibleObjectException(AccessibleObject.java:391)
	at java.base/java.lang.reflect.AccessibleObject.checkCanSetAccessible(AccessibleObject.java:367)
--- 2a-3) Dung --add-opens (tam thoi cho thu vien cu) ---
[REFLECTION] Doc duoc BigDecimal.intCompact = 125050
--- 2a-4) Sua tan goc bang API cong khai (khong can co JVM) ---
[API CONG KHAI] unscaledValue=125050, scale=2 (khong can --add-opens!)</div>

<p>Now compare classpath vs module path on the split package <code>vn.finledger.common</code> and inspect the automatic module derived from <code>fin-legacy-hash-2.1.0.jar</code>:</p>
<pre><code class="language-bash">java -cp chay/jvc-7-4-lab/02b-split/mlib-loi/fin-core-1.4.0.jar:chay/jvc-7-4-lab/02b-split/mlib-loi/fin-audit-1.4.0.jar vn.finledger.common.BoKiemTra
java --module-path chay/jvc-7-4-lab/02b-split/mlib-loi --add-modules fin.core -m fin.audit/vn.finledger.common.BoKiemTra
java --module-path chay/jvc-7-4-lab/02b-split/mlib-sua -m fin.audit/vn.finledger.audit.internal.KiemToanChinh
jar --describe-module --file=chay/jvc-7-4-lab/02b-split/fin-legacy-hash-2.1.0.jar</code></pre>
<div class="out">--- 2b-1) Tren classpath (-cp): split package lot qua ---
Chay tren classpath: OK (split package bi che giau!)
--- 2b-2) Tren module path (--module-path): bi chan ngay luc dung boot layer ---
Error occurred during initialization of boot layer
java.lang.LayerInstantiationException: Package vn.finledger.common in both module fin.audit and module fin.core
--- 2b-3) Sau khi tach goi vn.finledger.audit.internal ---
[MODULE SACH] Kiem toan giao dich: 500000 VND | module=fin.audit
--- 2c) Automatic module suy ra tu ten file JAR cu ---
No module descriptor found. Derived automatic module.

fin.legacy.hash@2.1.0 automatic
requires java.base mandated
contains vn.finledger.legacy</div>

<p>Notice the exact diagnostic message in 2a-1 and 2a-2: <code>module java.base does not "opens java.math" to unnamed module</code>! Because <code>java.math</code> is <em>already</em> exported by <code>java.base</code> (that is why you can <code>import java.math.BigDecimal</code>), adding <code>--add-exports</code> changes nothing — <code>exports</code> grants access to <code>public</code> types/members only, whereas deep reflection (<code>setAccessible(true)</code> on <code>private</code> members) strictly requires <code>opens</code> (or <code>--add-opens</code> as a temporary bridge for third-party libraries you do not own). For your <em>own</em> code, replacing reflection with <code>soTien.unscaledValue().longValueExact()</code> removes the flag completely — and also avoids a silent bug when numbers exceed 18 digits (where <code>intCompact</code> holds the sentinel <code>Long.MIN_VALUE</code>!).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Relying on filename-derived automatic module names in published libraries.</strong> Look at 2c: because <code>fin-legacy-hash-2.1.0.jar</code> lacks both <code>module-info.class</code> and a <code>MANIFEST.MF</code> <code>Automatic-Module-Name</code> header, the JVM invented <code>fin.legacy.hash</code> from the filename. If a build script renames that JAR to <code>fin-hash-legacy-2.1.0.jar</code>, every downstream <code>requires fin.legacy.hash;</code> breaks! Whenever a library is not yet fully modularized, add <code>Automatic-Module-Name: vn.finledger.legacy.hash</code> to its <code>MANIFEST.MF</code> first, and never publish a module to Maven Central that <code>requires</code> an unnamed-filename automatic module.</p></div>

<h3>▶️ Ticket 3 — "Hidden deprecated APIs slip past @SuppressWarnings, a refactored Cleaner never runs, and JDK 26 JEP 500 looms"</h3>
<p><strong>Symptom reported by security &amp; QA:</strong> The legacy vault module <code>03a-phieu3-kiem-toan-cu.java</code> compiled cleanly with zero compiler warnings because a previous developer slapped <code>@SuppressWarnings({"deprecation", "removal"})</code> at the top of the class! Yet at runtime on JDK 21, <code>Thread.stop()</code> exploded with <code>UnsupportedOperationException</code>. Worse, when a teammate replaced <code>finalize()</code> with <code>java.lang.ref.Cleaner</code> inside <code>PhienCleanerBatThis</code>, heap profiling showed the cleanup callback ran <strong>0 times</strong> even after forced GC, leaking every session object forever.</p>
<pre><code class="language-bash">javac -d chay/jvc-7-4-lab/build/p3 chay/jvc-7-4-lab/03a-phieu3-kiem-toan-cu.java
jdeprscan --release 21 --for-removal chay/jvc-7-4-lab/build/p3
jdeps --jdk-internals chay/jvc-7-4-lab/build/p3
java -cp chay/jvc-7-4-lab/build/p3 Phieu3KiemToanCu</code></pre>
<div class="out">--- jdeprscan --release 21 --for-removal ---
Directory chay/jvc-7-4-lab/build/p3:
class Phieu3KiemToanCu uses deprecated method java/lang/Double::&lt;init&gt;(Ljava/lang/String;)V (forRemoval=true)
class Phieu3KiemToanCu uses deprecated method java/lang/Object::finalize()V (forRemoval=true)
class Phieu3KiemToanCu uses deprecated method java/lang/System::getSecurityManager()Ljava/lang/SecurityManager; (forRemoval=true)
class Phieu3KiemToanCu uses deprecated method java/lang/Thread::stop()V (forRemoval=true)
class Phieu3KiemToanCu overrides deprecated method java/lang/Object::finalize()V (forRemoval=true)
--- jdeps --jdk-internals ---
p3 -&gt; jdk.unsupported
   Phieu3KiemToanCu                                   -&gt; sun.misc.Unsafe                                    JDK internal API (jdk.unsupported)
…
JDK Internal API                         Suggested Replacement
----------------                         ---------------------
sun.misc.Unsafe                          See https://openjdk.org/jeps/260
--- Chay Phieu3KiemToanCu tren JDK 21 ---
tyGiaCu = 25400.5
SecurityManager = null
Unsafe pageSize = 16384
Thread.stop() tren JDK 21 nem: UnsupportedOperationException</div>

<p>Now look at the <code>Cleaner</code> leak and the JDK 26 Integrity-by-Default (JEP 500) test in <code>03b-phieu3-cleaner-va-integrity.java</code>:</p>
<pre><code class="language-java">// Excerpt from chay/jvc-7-4-lab/03b-phieu3-cleaner-va-integrity.java
// BUG: lambda reads this.ma -&gt; captures 'this' -&gt; Cleaner holds strong reference -&gt; NEVER GC'd!
PhienCleanerBatThis(String ma) {
    this.ma = ma;
    BO_DON.register(this, () -&gt; {
        if (this.ma != null) DEM_CLEANER_BAT_THIS.incrementAndGet();
    });
}

// FIX: static final Runnable holding only extracted state + AutoCloseable calling cleanable.clean()
static class PhienCleanerChuan implements AutoCloseable {
    private static final class TrangThaiDong implements Runnable {
        private final String ma;
        TrangThaiDong(String ma) { this.ma = ma; }
        @Override public void run() { DEM_CLEANER_CHUAN.incrementAndGet(); }
    }
    private final Cleaner.Cleanable cleanable;
    PhienCleanerChuan(String ma) { this.cleanable = BO_DON.register(this, new TrangThaiDong(ma)); }
    @Override public void close() { cleanable.clean(); } // idempotent: runs at most once
}</code></pre>
<pre><code class="language-bash">java chay/jvc-7-4-lab/03b-phieu3-cleaner-va-integrity.java
java --finalization=disabled chay/jvc-7-4-lab/03b-phieu3-cleaner-va-integrity.java</code></pre>
<div class="out">--- Chay mac dinh tren JDK 21 ---
=== 3a. So sanh finalize() vs Cleaner bat 'this' vs Cleaner chuan ===
Sau GC (khong goi close):
  PhienFinalizeCu     -&gt; so lan don = 1
  PhienCleanerBatThis -&gt; so lan don = 0 (0 vi lambda bat 'this'!)
  PhienCleanerChuan   -&gt; so lan don = 1
  AutoCloseable goi close() 2 lan -&gt; tang them dung 1 lan don

=== 3b. Chuan bi cho JEP 500 (JDK 26): sua truong final tren lop thuong vs record ===
  Lop thuong sau reflection setInt(999): hanMuc=999 (JDK 21 cho qua; JDK 26 JEP 500 se canh bao!)
  Record bi CHAN ngay tu JDK 16+: IllegalAccessException: Can not set final int field Phieu3CleanerVaIntegrity$CauHinhRecord.hanMuc to (int)999
--- Chay voi --finalization=disabled (JEP 421) ---
=== 3a. So sanh finalize() vs Cleaner bat 'this' vs Cleaner chuan ===
Sau GC (khong goi close):
  PhienFinalizeCu     -&gt; so lan don = 0
  PhienCleanerBatThis -&gt; so lan don = 0 (0 vi lambda bat 'this'!)
  PhienCleanerChuan   -&gt; so lan don = 1
  AutoCloseable goi close() 2 lan -&gt; tang them dung 1 lan don</div>

<p>Two crucial subtleties to remember from this output (measured on the authoring machine: JDK 21.0.9, macOS arm64, 10 cores — one run; remember that <code>System.gc()</code> is only a hint to the GC, so exact GC-triggered counts can vary across runs): (1) <code>jdeprscan</code> scans compiled <code>.class</code> bytecode directly, so <code>@SuppressWarnings("removal")</code> (which is <code>RetentionPolicy.SOURCE</code>) cannot hide a single deprecated-for-removal call or override from CI! (2) Running your test suite under <code>java --finalization=disabled</code> (JEP 421) immediately exposes any code still relying on <code>finalize()</code> before a future JDK removes finalization completely. Meanwhile, in 3b, mutating a <code>private final</code> field via reflection already throws <code>IllegalAccessException</code> on <code>record</code> classes (since JDK 16), and JEP 500 (JDK 26) will begin warning on regular classes too — part of OpenJDK's <em>Integrity by Default</em> roadmap alongside JEP 486 (permanently disabling <code>SecurityManager</code> in JDK 24) and JEP 498 (warning on <code>sun.misc.Unsafe</code> memory-access methods in JDK 24).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Registering a lambda or non-static inner class in <code>Cleaner.register(this, action)</code>.</strong> In <code>PhienCleanerBatThis</code>, reading <code>this.ma</code> inside the lambda keeps a strong reference to <code>this</code> inside <code>CleanerImpl</code>'s cleanable list, so GC can never reclaim it (0 runs even after forced GC; see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">Lesson 7.3</a> for full JEP 421 finalization mechanics). Always isolate raw state in a <code>private static final class</code> and rely on <code>AutoCloseable</code> + <code>try-with-resources</code> as the primary cleanup path.</p></div>

<h3>▶️ Ticket 4 — "Multi-Release JAR runs JDK 8 fallback code on JDK 21 after a fat-JAR repack, and jdeps fails"</h3>
<p><strong>Symptom reported by release engineering:</strong> FinLedger ships a shared token library <code>fin-token-mr.jar</code> used by both JDK 17 partner services and JDK 21 internal services. The library was carefully built as a <strong>Multi-Release JAR (JEP 238)</strong> with three bytecode variants of <code>vn.finledger.token.BoMaHoaToken</code>: a JDK 8 base loop, a JDK 17 branch using <code>java.util.HexFormat</code>, and a JDK 21 branch using <code>SequencedMap.reversed()</code> (JEP 431). Yet after a downstream service repacked dependencies into a fat JAR, JDK 21 silently executed the slow JDK 8 base branch! And when CI ran <code>jdeps --print-module-deps fin-token-mr.jar</code>, <code>jdeps</code> crashed with an error.</p>
<pre><code class="language-bash">javac --release 8  -d .../out-base .../src-base/vn/finledger/token/BoMaHoaToken.java
javac --release 17 -d .../out-17   .../src-17/vn/finledger/token/BoMaHoaToken.java
javac --release 21 -d .../out-21   .../src-21/vn/finledger/token/BoMaHoaToken.java
jar --create --file chay/jvc-7-4-lab/04-mrjar/fin-token-mr.jar --main-class vn.finledger.token.BoMaHoaToken -C .../out-base . --release 17 -C .../out-17 . --release 21 -C .../out-21 .
java -jar chay/jvc-7-4-lab/04-mrjar/fin-token-mr.jar
java -jar chay/jvc-7-4-lab/04-mrjar/fin-token-broken-fat.jar
jdeps --print-module-deps chay/jvc-7-4-lab/04-mrjar/fin-token-mr.jar
jdeps --multi-release 21 --print-module-deps chay/jvc-7-4-lab/04-mrjar/fin-token-mr.jar</code></pre>
<div class="out">--- 4a) Cau truc fin-token-mr.jar ---
META-INF/
META-INF/MANIFEST.MF
vn/
vn/finledger/
vn/finledger/token/
vn/finledger/token/BoMaHoaToken.class
META-INF/versions/17/
META-INF/versions/17/vn/
META-INF/versions/17/vn/finledger/
META-INF/versions/17/vn/finledger/token/
META-INF/versions/17/vn/finledger/token/BoMaHoaToken.class
META-INF/versions/21/
META-INF/versions/21/vn/
META-INF/versions/21/vn/finledger/
META-INF/versions/21/vn/finledger/token/
META-INF/versions/21/vn/finledger/token/BoMaHoaToken.class
--- 4b) MANIFEST.MF cua MR-JAR chuan ---
Manifest-Version: 1.0
Created-By: 21.0.9 (Homebrew)
Main-Class: vn.finledger.token.BoMaHoaToken
Multi-Release: true

--- 4c) Chay MR-JAR chuan tren JDK 21 ---
Runtime JDK  : 21.0.9
Nhanh MR-JAR : JDK-21 (HexFormat + SequencedMap.reversed)
Hex('FIN')   : 46494e
Dao nguoc    : [TX-03, TX-02, TX-01]
--- 4d) Chay fat-JAR mat header Multi-Release: true tren JDK 21 ---
Runtime JDK  : 21.0.9
Nhanh MR-JAR : JDK-8-base (vong lap thu cong)
Hex('FIN')   : 46494e
Dao nguoc    : [TX-03, TX-02, TX-01]
--- 4e) jdeps thieu --multi-release ---
Error: fin-token-mr.jar is a multi-release jar file but --multi-release option is not set
--- 4f) jdeps co --multi-release 21 ---
java.base</div>

<p>Compare 4c vs 4d: both JARs contain the exact same <code>META-INF/versions/17/</code> and <code>META-INF/versions/21/</code> classfiles, yet stripping the single line <code>Multi-Release: true</code> made JDK 21 silently load the Java 8 base branch with zero exceptions (see <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">Lesson 7.3</a> for full JEP 238 rules and Maven Shade / Gradle Shadow settings). Whenever you audit an MR-JAR with <code>jdeps</code>, pass <code>--multi-release 21</code> (or <code>17</code> / <code>base</code>) so <code>jdeps</code> resolves the exact target branch.</p>

<h3>💡 Hints — open one layer at a time</h3>
<p>Try diagnosing and fixing all four tickets yourself before reading the hints. Open Tier 1 for direction, Tier 2 for exact tools/flags, and Tier 3 to verify your fix plan.</p>
<div class="callout ok"><p><strong>Tier 1 — Direction of thought:</strong> (1) Check what <code>minor version</code> number JEP 12 stamps on preview classfiles, and ask why silencing unrecognized <code>-XX</code> flags hides configuration bugs. (2) Distinguish access to <code>public</code> types/members (<code>exports</code>) from reflective access to <code>private</code> members (<code>opens</code>), and ask why JPMS forbids two modules from owning the same package. (3) Ask what retention policy <code>@SuppressWarnings</code> has, what hidden reference a lambda reading <code>this.ma</code> captures, and how <code>record</code> fields differ from regular class <code>final</code> fields. (4) Check which single line in <code>META-INF/MANIFEST.MF</code> tells the JVM's <code>JarFile</code> loader to look inside <code>META-INF/versions/&lt;N&gt;/</code>.</p></div>
<div class="callout warn"><p><strong>Tier 2 — Exact JDK 21 commands &amp; flags:</strong> (1) <code>javap -v</code> (grep <code>major version</code> / <code>minor version</code>), <code>--enable-preview</code>, <code>-XX:+UseG1GC -XX:MaxRAMPercentage=75.0 -XX:-EnableDynamicAgentLoading</code>. (2) <code>--add-opens java.base/java.math=ALL-UNNAMED</code> vs <code>BigDecimal.unscaledValue()</code>, <code>jar --describe-module --file=...</code>, renaming the duplicate package. (3) <code>jdeprscan --release 21 --for-removal</code>, <code>jdeps --jdk-internals</code>, <code>java --finalization=disabled</code>, <code>private static final class ... implements Runnable</code>. (4) <code>jar --create ... --release 17 ... --release 21 ...</code>, <code>unzip -p ... META-INF/MANIFEST.MF</code>, <code>jdeps --multi-release 21 --print-module-deps</code>.</p></div>
<div class="callout danger"><p><strong>Tier 3 — Core fix blueprint:</strong> (1) Remove preview APIs from production bytecode (wait until finalized, e.g., <code>ScopedValue</code> in JDK 25 JEP 506); delete removed flags (<code>UseConcMarkSweepGC</code>, <code>UseBiasedLocking</code>), replace <code>MaxRAMFraction</code> with <code>MaxRAMPercentage</code>, and never use <code>-XX:+IgnoreUnrecognizedVMOptions</code>. (2) Replace <code>BigDecimal.intCompact</code> reflection with <code>unscaledValue()</code> + <code>scale()</code>; move colliding classes into distinct packages (<code>vn.finledger.audit.internal</code>); set <code>Automatic-Module-Name</code> in legacy JAR manifests. (3) Add <code>jdeprscan --for-removal</code>, <code>jdeps --jdk-internals</code> and <code>--finalization=disabled</code> to CI; refactor <code>Cleaner</code> actions into a <code>static final</code> state class + <code>AutoCloseable</code>; stop mutating <code>final</code> fields reflectively. (4) Configure fat-JAR/shade plugins to keep <code>Multi-Release: true</code> and pass <code>--multi-release 21</code> to <code>jdeps</code>.</p></div>

<h3>🔍 Inside the JVM &amp; JDK 21: source code and bytecode behind the four tickets</h3>
<p>Always verify upgrade rules directly against OpenJDK 21 source code and compiled bytecode rather than relying on blog summaries:</p>

<p><strong>1. Why <code>BigDecimal.intCompact</code> is doubly dangerous (<code>ngu-canh/jdk-src/BigDecimal.java</code>, lines 362–375):</strong> beyond triggering <code>InaccessibleObjectException</code> under JEP 403 strong encapsulation, OpenJDK's own source shows that <code>intCompact</code> is an internal optimization that only holds the true significand up to 18 decimal digits — for larger values it holds the sentinel <code>INFLATED = Long.MIN_VALUE</code>! Code reflecting on private fields breaks both on JDK upgrades and on edge-case business values:</p>
<pre><code class="language-java">// Excerpt from JDK 21: ngu-canh/jdk-src/BigDecimal.java (lines 362-375)
static final long INFLATED = Long.MIN_VALUE;

/**
 * If the absolute value of the significand of this BigDecimal is
 * less than or equal to {@code Long.MAX_VALUE}, the value can be
 * compactly stored in this field and used in computations.
 */
private final transient long intCompact;

// All 18-digit base ten strings fit into a long; not all 19-digit
// strings will
private static final int MAX_COMPACT_DIGITS = 18;</code></pre>

<p><strong>2. Why <code>Cleaner.register</code> leaks if <code>action</code> captures <code>this</code>, and why <code>clean()</code> is safe to call twice (<code>ngu-canh/jdk-src/Cleaner.java</code>, lines 221–239):</strong> inside <code>Cleaner.register(Object obj, Runnable action)</code>, OpenJDK wraps <code>obj</code> in a <code>PhantomCleanableRef</code> (a weak/phantom link) while keeping a <em>strong</em> reference to <code>action</code> inside the cleaner's internal list. If <code>action</code> holds a strong reference back to <code>obj</code> (via <code>this</code>), <code>obj</code> can never become phantom-reachable! Meanwhile, <code>Cleanable.clean()</code> guarantees the action runs <em>at most once</em> regardless of how many times <code>close()</code> is invoked:</p>
<pre><code class="language-java">// Excerpt from JDK 21: ngu-canh/jdk-src/Cleaner.java (lines 221-239)
public Cleanable register(Object obj, Runnable action) {
    Objects.requireNonNull(obj, "obj");
    Objects.requireNonNull(action, "action");
    return new CleanerImpl.PhantomCleanableRef(obj, this, action);
}

public interface Cleanable {
    /**
     * Unregisters the cleanable and invokes the cleaning action.
     * The cleanable's cleaning action is invoked at most once
     * regardless of the number of calls to {@code clean}.
     */
    void clean();
}</code></pre>

<p><strong>3. Bytecode proof of strong encapsulation &amp; <code>ServiceLoader</code> in our Milestone 7 <code>vn.ctcache.engine/module-info.class</code>:</strong> inspect the compiled <code>Module</code> attribute with <code>javap -v</code>. Notice <code>0 exports</code>, <code>0 opens</code>, <code>ACC_TRANSITIVE</code> on <code>vn.ctcache.spi</code>, and <code>1 provides vn/ctcache/spi/KhoLuuTru with vn/ctcache/engine/internal/KhoLruTrongBoNho</code> — this is the exact binary metadata the JVM enforces when blocking deep reflection into <code>vn.ctcache.engine.internal</code>:</p>
<pre><code class="language-bash">javap -v chay/jvc-7-4-lab/moc7-ctcache/build-mods/vn.ctcache.engine/module-info.class</code></pre>
<div class="out">Module:
  #6,0                                    // "vn.ctcache.engine"
  #0
  2                                       // requires
    #8,8000                                 // "java.base" ACC_MANDATED
    #10                                     // 21.0.9
    #11,20                                  // "vn.ctcache.spi" ACC_TRANSITIVE
    #0
  0                                       // exports
  0                                       // opens
  0                                       // uses
  1                                       // provides
    #13                                     // vn/ctcache/spi/KhoLuuTru with ... 1
      #15                                     // ... with vn/ctcache/engine/internal/KhoLruTrongBoNho</div>

<h3>📝 Grading rubric — 10 points total</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>How you earn full credit</th></tr></thead><tbody>
<tr><td>Ticket 1 — Versions, Preview &amp; JVM flags</td><td>2.0</td><td>Verifies <code>major 61.0</code>, <code>65.0</code> and Preview <code>65.65535</code> via <code>javap -v</code>, reproduces <code>UnsupportedClassVersionError</code> and removed-flag crashes (<code>UseConcMarkSweepGC</code>/<code>UseBiasedLocking</code>), exposes the <code>-XX:+IgnoreUnrecognizedVMOptions</code> trap, and boots cleanly with modern JDK 21 flags.</td></tr>
<tr><td>Ticket 2 — JPMS encapsulation &amp; split packages</td><td>2.0</td><td>Proves <code>--add-exports</code> fails on <code>BigDecimal.intCompact</code> while <code>--add-opens</code> passes, replaces reflection with <code>unscaledValue()</code>/<code>scale()</code>, reproduces and fixes <code>LayerInstantiationException</code> on split package <code>vn.finledger.common</code>, and explains automatic module derivation.</td></tr>
<tr><td>Ticket 3 — Static audit, Cleaner &amp; JDK 25/26 readiness</td><td>2.0</td><td>Runs <code>jdeprscan --for-removal</code> and <code>jdeps --jdk-internals</code>, proves <code>Cleaner</code> <code>this</code>-capture leaks (0 runs) vs <code>static final</code> + <code>AutoCloseable</code> under <code>--finalization=disabled</code>, and contrasts <code>final</code> reflection on regular classes vs <code>record</code>.</td></tr>
<tr><td>Ticket 4 — Multi-Release JAR &amp; jdeps</td><td>2.0</td><td>Builds a 3-release MR-JAR (8 / 17 / 21), proves silent fallback to JDK 8 when <code>Multi-Release: true</code> is stripped, and resolves dependencies cleanly with <code>jdeps --multi-release 21</code>.</td></tr>
<tr><td>Milestone 7 — Modular CTCache &amp; jlink</td><td>2.0</td><td>Splits CTCache into 3 JPMS modules with <code>ServiceLoader</code> and strong encapsulation, passes <code>jdeprscan</code>/<code>jdeps</code> with 0 warnings under <code>--finalization=disabled -XX:-EnableDynamicAgentLoading</code>, builds a working <code>jlink</code> image (~28 MB), and commits <code>docs/dong-goi-va-nang-cap-jdk.md</code>.</td></tr>
</tbody></table>

<h3>🚀 Stretch challenges</h3>
<ul>
<li><strong>Test a qualified export (<code>exports ... to</code>) vs <code>ServiceLoader</code>:</strong> add a fourth module <code>vn.ctcache.metrics</code> that needs internal LRU eviction stats from <code>vn.ctcache.engine</code> without exposing them to <code>vn.ctcache.app</code>. Compare using <code>exports vn.ctcache.engine.metrics to vn.ctcache.metrics;</code> versus defining a clean SPI interface in <code>vn.ctcache.spi</code>.</li>
<li><strong>Build a Multi-Release engine module inside CTCache:</strong> compile a base JDK 17 implementation of <code>khoaMoiNhat()</code> (copying keys and calling <code>Collections.reverse</code>) and a <code>META-INF/versions/21/</code> variant using <code>SequencedMap.reversed()</code> into one modular MR-JAR, then inspect it with <code>jdeps --multi-release 21</code>.</li>
<li><strong>Prepare a minimal multi-stage Dockerfile for CTCache:</strong> write a 2-stage Dockerfile (stage 1 uses a JDK 21 image to compile modules and run <code>jlink</code>; stage 2 copies only <code>/opt/ctcache-image</code> onto a slim Debian/Alpine runtime) and compare the resulting container image size qualitatively against shipping a full JDK image.</li>
</ul>

<h3>✅ Reference solutions (read only after finishing)</h3>
<p>After running all four tickets locally and verifying your predictions, cross-check your fixes against this summary (complete runnable files live in <code>chay/jvc-7-4-lab/</code> and can be replayed with <code>sh chay/jvc-7-4-lab/chay-phieu.sh</code>):</p>
<ul>
<li><strong>Ticket 1 fix:</strong> Never ship <code>--enable-preview</code> bytecode (<code>minor 65535</code>) to production — wait for finalized APIs (e.g., <code>ScopedValue</code> in JDK 25 LTS, JEP 506). Delete removed flags (<code>-XX:+UseConcMarkSweepGC</code>, <code>-XX:+UseBiasedLocking</code>), migrate <code>-XX:MaxRAMFraction</code> to <code>-XX:MaxRAMPercentage</code>, never hide crashes with <code>-XX:+IgnoreUnrecognizedVMOptions</code>, and proactively test with <code>-XX:-EnableDynamicAgentLoading</code> (JEP 451).</li>
<li><strong>Ticket 2 fix:</strong> Understand that <code>exports</code> exposes only <code>public</code> APIs whereas deep reflection (<code>setAccessible(true)</code>) requires <code>opens</code>. For internal application code, eliminate reflection completely (<code>BigDecimal.unscaledValue()</code> + <code>scale()</code>); reserve <code>--add-opens</code> strictly as tracked technical debt for third-party libraries awaiting an upgrade. Eliminate split packages by moving colliding classes into module-specific packages (<code>vn.finledger.audit.internal</code>), and set <code>Automatic-Module-Name</code> in legacy JAR manifests.</li>
<li><strong>Ticket 3 fix:</strong> Wire <code>jdeprscan --release 21 --for-removal</code>, <code>jdeps --jdk-internals</code> and <code>java --finalization=disabled</code> into CI so <code>@SuppressWarnings("removal")</code> never hides removal risks. Replace every <code>finalize()</code> with <code>AutoCloseable</code> + a <code>Cleaner</code> whose <code>Runnable</code> is a <code>private static final</code> class holding zero reference to <code>this</code>. Stop mutating <code>final</code> fields via reflection and prefer immutable <code>record</code> types ahead of JDK 26 JEP 500.</li>
<li><strong>Ticket 4 fix:</strong> Keep public API signatures identical across all branches of an MR-JAR, configure fat-JAR/shade plugins to preserve <code>Multi-Release: true</code> in <code>META-INF/MANIFEST.MF</code>, and always pass <code>--multi-release &lt;N&gt;</code> when running <code>jdeps</code> on an MR-JAR.</li>
</ul>

<h3>🛠 Project Milestone 7 — Modular JPMS packaging, 28 MB jlink runtime &amp; JDK 21 clean build with a JDK 25 checklist for CTCache</h3>
<p>This milestone applies all of Chapter 7 to the capstone topic you registered in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-8-bat-dau-tai-day">Lesson 0.8</a>. Up through <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-3-lab">Milestone 6</a>, CTCache has grown into a real system with immutable keys, custom LRU storage, annotation routing, NIO networking, persistence and Stream analytics — yet everything still lives in one flat classpath folder running on top of a 331 MB full JDK installation! Today you enforce clean architectural boundaries with <strong>3 JPMS modules</strong>, hide implementation internals behind <code>ServiceLoader</code>, audit to zero deprecation/internal-API warnings on JDK 21, shrink the runtime to <strong>28 MB</strong> with <code>jlink</code>, and write a concrete upgrade checklist for moving to <strong>JDK 25 LTS</strong>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Milestone 14 · Defense</span><span class="lz-v">Defend your full CTCache architecture, benchmark evidence and trade-offs</span></div>
<div class="lz-layer"><span class="lz-k">Milestones 8–13</span><span class="lz-v">Concurrency + TTL + virtual threads, JDK design patterns, JFR/thread/heap diagnostics, interview stories</span></div>
<div class="lz-layer"><span class="lz-k">Milestone 7 · Now</span><span class="lz-v">3 JPMS modules (<code>vn.ctcache.spi</code>, <code>vn.ctcache.engine</code>, <code>vn.ctcache.app</code>), <code>ServiceLoader</code> decoupling, 0-warning JDK 21 <code>jdeprscan</code>/<code>jdeps</code> audit, 28 MB <code>jlink</code> self-contained image &amp; JDK 25 upgrade checklist</span></div>
<div class="lz-layer"><span class="lz-k">Milestones 4–6</span><span class="lz-v"><code>@Lenh</code> + <code>MethodHandle</code> routing, JDK proxy metrics, NIO <code>Selector</code> TCP + snapshot/AOF, single-pass Stream analytics</span></div>
<div class="lz-layer"><span class="lz-k">Milestones 0–3</span><span class="lz-v">Repo setup, object memory audit, immutable keys/values, custom hash table &amp; LRU cache</span></div>
</div>

<h4>✅ Required</h4>
<ol>
<li>Split your project into at least <strong>3 JPMS modules</strong> with <code>module-info.java</code>: an API/SPI module (<code>vn.ctcache.spi</code> exporting only public contracts &amp; immutable <code>record</code> types), an implementation module (<code>vn.ctcache.engine</code> with <code>0 exports</code> and <code>0 opens</code>, exposing its engine strictly via <code>provides ... with ...</code>), and an application module (<code>vn.ctcache.app</code> consuming the SPI via <code>uses ...</code> and <code>ServiceLoader</code>).</li>
<li>Verify <strong>strong encapsulation at runtime</strong>: attempting <code>setAccessible(true)</code> from <code>vn.ctcache.app</code> onto a private field inside <code>vn.ctcache.engine.internal</code> must throw <code>InaccessibleObjectException</code>, and storage cleanup must use <code>AutoCloseable</code> + a non-capturing <code>static final</code> <code>Cleaner</code> (zero <code>finalize()</code>).</li>
<li>Pass a strict <strong>JDK 21 audit gate</strong> (preparing for JDK 25): boot with <code>java --finalization=disabled -XX:-EnableDynamicAgentLoading --module-path ... -m ...</code> with zero warnings, and pass both <code>jdeprscan --release 21 --for-removal</code> and <code>jdeps --jdk-internals</code> with zero findings. Remember that <code>jdeprscan --release 21</code> only detects removals through JDK 21 — when you test on a JDK 25 toolchain (or in CI), re-run <code>jdeprscan --release 25 --for-removal</code> to catch APIs deprecated or removed in JDK 22–25.</li>
<li>Run <code>jdeps --print-module-deps</code> plus <code>jlink --suggest-providers</code> and package a <strong>self-contained <code>jlink</code> image</strong> with a custom launcher (<code>--add-modules vn.ctcache.app,vn.ctcache.engine</code>, <code>--launcher ctcache=...</code>, <code>--strip-debug --no-man-pages --no-header-files --compress=zip-6</code>), verify the launcher executes cleanly, confirm <code>java.naming</code> is excluded, and measure the size drop vs your full JDK directory.</li>
<li>Write <code>docs/dong-goi-va-nang-cap-jdk.md</code> documenting your module graph, audit outputs, <code>jlink</code> size measurement, and your JDK 21 → JDK 25 LTS upgrade checklist (explicitly noting which checks must be re-run on JDK 25).</li>
</ol>

<h4>⭐ Stretch (optional)</h4>
<ul><li>Add a GitHub Actions workflow file testing your modular build against a JDK matrix (<code>21</code> and <code>25</code> Temurin), running <code>jdeprscan --release 25 --for-removal</code> on the JDK 25 leg plus a <code>--finalization=disabled -XX:-EnableDynamicAgentLoading</code> strict job so regressions are caught on every pull request.</li></ul>

<h4>🧭 What this milestone means for each topic</h4>
<table><thead><tr><th>Topic</th><th>3 JPMS modules &amp; ServiceLoader boundary</th><th>jlink image &amp; JDK 21 clean build / JDK 25 checklist</th></tr></thead><tbody>
<tr><td>CTCache (default)</td><td><code>vn.ctcache.spi</code> (<code>MucCache</code>, <code>KhoLuuTru</code>) · <code>vn.ctcache.engine</code> (hidden LRU + <code>Cleaner</code>) · <code>vn.ctcache.app</code> (CLI/server)</td><td><code>jlink</code> launcher <code>bin/ctcache</code> (~28 MB, 5 modules, no <code>java.naming</code>), clean under <code>--finalization=disabled</code> on JDK 21 + JDK 25 checklist</td></tr>
<tr><td>Durable job queue</td><td><code>spi</code> (<code>Job</code>, <code>JobStore</code>) · <code>wal</code> (hidden file-backed queue + <code>Cleaner</code>) · <code>worker</code> (CLI/runner)</td><td><code>jlink</code> runtime with only <code>java.base</code> + <code>java.logging</code>; 0 JDK 21 <code>jdeprscan</code>/<code>jdeps</code> warnings</td></tr>
<tr><td>Rate limiter</td><td><code>spi</code> (<code>QuotaRule</code>, <code>RateLimiter</code>) · <code>bucket</code> (hidden token-bucket engine) · <code>gateway</code> (server)</td><td>Minimal <code>jlink</code> image verified under strict JDK 21 flags with no <code>sun.misc.Unsafe</code> + JDK 25 checklist</td></tr>
<tr><td>Chat server</td><td><code>spi</code> (<code>Message</code>, <code>RoomBroker</code>) · <code>broker</code> (hidden room router) · <code>server</code> (NIO server)</td><td>Self-contained <code>jlink</code> launcher excluding unused JDK modules (<code>java.desktop</code>, <code>java.naming</code>)</td></tr>
<tr><td>Log analyzer</td><td><code>spi</code> (<code>LogEvent</code>, <code>LogParser</code>) · <code>nginx</code> (hidden nginx parser provider) · <code>cli</code> (analytics runner)</td><td>Tiny CLI binary image via <code>jlink</code> you can copy onto your VPS without installing a full JDK</td></tr>
<tr><td>Self-chosen</td><td>At least 3 clean modules (SPI + hidden implementation via <code>provides</code> + app via <code>uses</code>)</td><td>0-warning JDK 21 <code>jdeprscan</code>/<code>jdeps</code> gate, working <code>jlink</code> launcher, and JDK 25 upgrade checklist</td></tr>
</tbody></table>

<h4>▶️ Milestone 7 modular build &amp; jlink pipeline</h4>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Compile</span><span class="lz-t"><code>javac --release 21</code></span><span class="lz-d"><code>--module-source-path</code> compiles <code>vn.ctcache.spi</code>, <code>vn.ctcache.engine</code> and <code>vn.ctcache.app</code> with compile-time boundary checks.</span></div>
<div class="lz-step"><span class="lz-k">2. Modular JARs</span><span class="lz-t"><code>jar --create</code></span><span class="lz-d">Packages 3 versioned modular JARs into <code>mlib/</code>, each carrying its compiled <code>module-info.class</code>.</span></div>
<div class="lz-step"><span class="lz-k">3. Audit Gate</span><span class="lz-t"><code>jdeprscan</code> + <code>jdeps</code></span><span class="lz-d">Proves zero JDK 21 <code>forRemoval</code> APIs, zero JDK internals, and discovers the exact JDK modules needed (<code>java.base,java.logging</code>).</span></div>
<div class="lz-step"><span class="lz-k">4. Shrink &amp; Run</span><span class="lz-t"><code>jlink</code> → 28 MB</span><span class="lz-d">Assembles a 5-module self-contained image with <code>./bin/ctcache</code>, stripping <code>java.naming</code> and shrinking from the 331 MB full JDK directory to 28 MB.</span></div>
</div>

<p>Key module descriptors and engine structure from <code>chay/jvc-7-4-lab/moc7-ctcache/</code>:</p>
<pre><code class="language-java">// vn.ctcache.spi/module-info.java — public API contract only
module vn.ctcache.spi {
    exports vn.ctcache.spi;
}

// vn.ctcache.engine/module-info.java — 0 exports, 0 opens! Exposed only via ServiceLoader
module vn.ctcache.engine {
    requires transitive vn.ctcache.spi;
    provides vn.ctcache.spi.KhoLuuTru
        with vn.ctcache.engine.internal.KhoLruTrongBoNho;
}

// vn.ctcache.app/module-info.java — zero compile-time dependency on vn.ctcache.engine
module vn.ctcache.app {
    requires vn.ctcache.spi;
    requires java.logging;
    uses vn.ctcache.spi.KhoLuuTru;
}</code></pre>
<pre><code class="language-bash">sh chay/jvc-7-4-lab/chay-moc7.sh</code></pre>
<div class="out">--- 3a) Chay tren --module-path voi --finalization=disabled va -XX:-EnableDynamicAgentLoading ---
=== CTCache Moc 7: JPMS + jlink (chay sach JDK 21, checklist len 25) ===
Runtime JDK      : 21.0.9 (feature=21)
App module       : vn.ctcache.app
Boot layer size  : 48 modules
Provider nap qua ServiceLoader: CTCache-LRU-JPMS (module=vn.ctcache.engine)
GET session:u101 : Cường-FPTU
Tong so khoa     : 3
Khoa moi nhat    : [session:u101, order:ord9, rate:ip1]
Dong goi manh OK : InaccessibleObjectException (khong the setAccessible vao vn.ctcache.engine.internal)
Sau try-with-resources: kho.kichThuoc() = 0</div>

<p><strong>Why <code>jlink</code> must explicitly list <code>--add-modules vn.ctcache.app,vn.ctcache.engine</code>:</strong> look back at <code>vn.ctcache.app/module-info.java</code> — it only declares <code>requires vn.ctcache.spi</code> and <code>uses vn.ctcache.spi.KhoLuuTru</code>, with <em>no</em> <code>requires vn.ctcache.engine</code>! Likewise, <code>jdeps --print-module-deps</code> only inspects static JDK dependencies and prints <code>java.base,java.logging</code>. Because <code>jlink</code> does <em>not</em> perform service binding by default, passing only <code>--add-modules vn.ctcache.app</code> would omit <code>vn.ctcache.engine</code> and crash at runtime when <code>ServiceLoader</code> finds no provider. Use <code>jlink --suggest-providers vn.ctcache.spi.KhoLuuTru</code> to discover which provider modules satisfy a service; avoid blindly adding <code>--bind-services</code> for tiny images because it pulls in every provider across all linked JDK modules and inflates the runtime size — naming <code>vn.ctcache.app,vn.ctcache.engine</code> explicitly keeps the image minimal:</p>
<pre><code class="language-bash">jlink --module-path "$JDK_HOME/jmods:$M/mlib" --add-modules vn.ctcache.app,vn.ctcache.engine --launcher ctcache=vn.ctcache.app/vn.ctcache.app.CtCacheApp --strip-debug --no-man-pages --no-header-files --compress=zip-6 --output "$M/ctcache-image"</code></pre>
<p>Check the static audit gate (<code>05b-moc7-audit.txt</code>) and the self-contained <code>jlink</code> image output (<code>05c-moc7-jlink.txt</code>), measured on the authoring machine (JDK 21.0.9, macOS arm64, 10 cores — image sizes on Linux Docker will vary slightly by OS/architecture):</p>
<div class="out">--- 4a) jdeprscan --release 21 --for-removal ---
Jar file chay/jvc-7-4-lab/moc7-ctcache/mlib/vn.ctcache.spi-1.0.jar:
Jar file chay/jvc-7-4-lab/moc7-ctcache/mlib/vn.ctcache.engine-1.0.jar:
Jar file chay/jvc-7-4-lab/moc7-ctcache/mlib/vn.ctcache.app-1.0.jar:
--- 4b) jdeps --jdk-internals ---
--- 4c) jdeps --print-module-deps (chi cac module JDK) ---
java.base,java.logging
…
--- 5-0) Goi y provider qua jlink --suggest-providers ---
Suggested providers:
  vn.ctcache.engine provides vn.ctcache.spi.KhoLuuTru used by vn.ctcache.app
--- 5a) Chay anh tu chua ./ctcache-image/bin/ctcache ---
=== CTCache Moc 7: JPMS + jlink (chay sach JDK 21, checklist len 25) ===
Runtime JDK      : 21.0.9 (feature=21)
App module       : vn.ctcache.app
Boot layer size  : 5 modules
Provider nap qua ServiceLoader: CTCache-LRU-JPMS (module=vn.ctcache.engine)
GET session:u101 : Cường-FPTU
Tong so khoa     : 3
Khoa moi nhat    : [session:u101, order:ord9, rate:ip1]
Dong goi manh OK : InaccessibleObjectException (khong the setAccessible vao vn.ctcache.engine.internal)
Sau try-with-resources: kho.kichThuoc() = 0
--- 5b) Danh sach module trong anh jlink ---
java.base@21.0.9
java.logging@21.0.9
vn.ctcache.app
vn.ctcache.engine
vn.ctcache.spi
--- 5c) Kiem chung khong co java.naming (giam be mat tan cong JNDI) ---
java.naming not found
--- 5d) So sanh dung luong thu muc Full JDK 21.0.9 vs CTCache jlink image ---
Full JDK 21.0.9 dir : 331M
CTCache jlink image : 28M</div>

<p>Look at that transformation: on the local full JDK installation (where <code>du -sh</code> on the Homebrew JDK 21.0.9 directory measures <strong>331M</strong> — note that this is the full JDK folder on disk, not a Docker image), running <code>-m vn.ctcache.app</code> booted <strong>48 modules</strong>; after <code>jlink</code>, the self-contained <code>./ctcache-image/bin/ctcache</code> image holds just <strong>5 modules</strong> in <strong>28M</strong>, strips out <code>java.naming</code> (reducing attack surface for JNDI-based exploits as defense-in-depth), runs cleanly with zero warnings under <code>--finalization=disabled -XX:-EnableDynamicAgentLoading</code>, and passes <code>jdeprscan --release 21 --for-removal</code> + <code>jdeps --jdk-internals</code> with zero findings!</p>

<h4>▶️ Upgrade checklist for JDK 25 LTS — and a quick comparison with Node.js</h4>
<p>Because the authoring machine runs <strong>JDK 21.0.9</strong>, this lab verifies a clean JDK 21 build rather than running directly on JDK 25. Remember that <code>jdeprscan --release 21</code> does <em>not</em> flag APIs deprecated or removed in JDK 22–25 — so before cutting over to <strong>JDK 25 LTS</strong> (GA September 2025) in CI or production, install JDK 25, run your test suite there, and re-run <code>jdeprscan --release 25 --for-removal</code>. Our Milestone 7 codebase already clears the biggest forward-compatibility hurdles (zero <code>--enable-preview</code> bytecode, zero <code>SecurityManager</code> calls for JEP 486, zero <code>finalize()</code> for JEP 421, zero <code>sun.misc.Unsafe</code> memory calls for JEP 498, zero <code>final</code>-field mutation ahead of JDK 26 JEP 500, and zero dynamic agent self-attachment for JEP 451). When you do upgrade to JDK 25, be accurate about what changes automatically versus what requires opt-in or code changes: <strong><code>synchronized</code> virtual-thread unpinning (JEP 491, from JDK 24)</strong> works automatically with no code edits; <strong>Compact Object Headers (JEP 519)</strong> is an opt-in product flag (<code>-XX:+UseCompactObjectHeaders</code>); <strong>AOT class loading &amp; profiling (JEP 483/514/515)</strong> requires a training run to create and load an AOT cache; and <strong>Scoped Values (JEP 506)</strong> becomes finalized so you can adopt <code>ScopedValue</code> in new or refactored code (replacing <code>ThreadLocal</code>).</p>
<p>Comparing with <strong>Node.js</strong> (see <a href="/courses/nodejs/learn?lessonSlug=nodejs-1-5-module">Node.js 1.5 Modules</a> and <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-4-node">Legacy Refactor 7.4 Node upgrades</a>): Node's <code>package.json</code> <code>"exports"</code> field restricts which subpaths external packages can import, somewhat like JPMS <code>exports</code> — yet JavaScript has no runtime <code>opens</code> boundary against property inspection and no split-package graph check at boot. For deployment size, Node teams typically shrink Docker images via Alpine + multi-stage <code>npm prune --omit=dev</code> (or Node's Single Executable Applications), whereas Java teams use <code>jdeps --print-module-deps</code> + <code>jlink</code> inside a multi-stage Docker build to replace a full JDK (for reference, our local JDK 21 directory measures 331 MB) with a much smaller custom runtime containing only the JDK modules the app actually uses (28 MB for CTCache's 5-module image).</p>

<h4>📄 Deliverable document: <code>docs/dong-goi-va-nang-cap-jdk.md</code></h4>
<p>Commit a concise operational handover note covering five sections: (1) your 3-module dependency diagram (why <code>vn.ctcache.app</code> depends only on <code>vn.ctcache.spi</code> and why <code>jlink</code> explicitly lists <code>vn.ctcache.engine</code>); (2) exact commands and outputs for <code>jdeprscan --release 21 --for-removal</code> and <code>jdeps --jdk-internals</code> (0 warnings on JDK 21); (3) your <code>jlink</code> command, module list (5 modules) and before/after directory size comparison (<code>331M → 28M</code>); (4) your JDK 21 → JDK 25 LTS upgrade checklist (JEP 421, 451, 486, 491, 498, 500, 506, plus re-running <code>jdeprscan --release 25 --for-removal</code> on JDK 25); and (5) your rollback plan if a downstream container upgrade hits an unexpected runtime regression.</p>

<div class="callout ok"><p><strong>🎯 Done when (Milestone 7)</strong></p><ul><li>All 3 modules compile with <code>javac --release 21 --module-source-path</code> and run cleanly on JDK 21 under <code>--finalization=disabled -XX:-EnableDynamicAgentLoading</code>.</li><li><code>CtCacheApp</code> loads <code>KhoLruTrongBoNho</code> via <code>ServiceLoader</code> and proves <code>InaccessibleObjectException</code> when attempting reflection on <code>vn.ctcache.engine.internal</code>.</li><li><code>jdeprscan --release 21 --for-removal</code> and <code>jdeps --jdk-internals</code> report zero warnings/internals across all 3 modular JARs (and your checklist explicitly records re-running <code>jdeprscan --release 25 --for-removal</code> on JDK 25).</li><li><code>./ctcache-image/bin/ctcache</code> runs cleanly from the <code>jlink</code> output with <code>Boot layer size : 5 modules</code>, <code>java.naming not found</code>, and documented size savings in <code>docs/dong-goi-va-nang-cap-jdk.md</code>.</li></ul></div>

<h4>📤 Submit</h4>
<ul>
<li>Repository link + commit/tag completing Milestone 7 (e.g., <code>milestone-7</code>).</li>
<li>Terminal outputs for the strict module run, 0-warning audit gate, and <code>./ctcache-image/bin/ctcache</code> launcher + <code>du -sh</code> comparison.</li>
</ul>

<h3>💼 How production teams handle this</h3>
<p>For the full multi-JDK CI matrix and upgrade playbook, review <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">Lesson 7.3</a>; in Milestone 7 packaging specifically, teams enforce two extra rules:</p>
<ul>
<li><strong>Track every <code>--add-opens</code> like a security exception:</strong> even when Spring Boot apps run as fat JARs on the classpath, every <code>--add-opens</code> flag in a <code>Dockerfile</code> or Helm chart carries a ticket link and target library version so it gets deleted once Hibernate, Netty or Jackson is upgraded — and CI runs <code>jdeprscan --release 25</code> on the target JDK 25 image before promotion.</li>
<li><strong>Defense-in-depth with <code>jlink</code> + fast library patching:</strong> trimming unused JDK modules like <code>java.naming</code> (JNDI) or <code>java.desktop</code> shrinks container footprints and reduces attack surface, yet remember <strong>Log4Shell (CVE-2021-44228, Dec 2021)</strong> and <strong>Equifax (CVE-2017-5638, Apache Struts, 2017)</strong>: removing JDK modules is defense-in-depth, <em>never</em> a substitute for patching vulnerable dependencies promptly (Log4j 2.17.x patched Log4Shell even on Java 8).</li>
</ul>

<div class="note-ct"><p><strong>Real VPS note (like running services on <code>cuongthai.com</code>):</strong> when your VPS has limited RAM and disk space running Docker alongside PostgreSQL and nginx (see <a href="/courses/spring-boot/learn?lessonSlug=sb-17-1-dockerfile-spring">Spring Boot 17.1 Dockerfile</a> and <a href="/courses/docker">Docker</a>), replacing a full JDK inside your container (for reference, our local macOS JDK 21 directory alone measures 331 MB via <code>du -sh</code>, before even adding an OS base layer) with a multi-stage <code>jlink</code> custom JRE containing only the modules Spring Boot needs saves substantial disk space and image-layer cache while letting you deploy cleanly on JDK 21 LTS with <code>-XX:MaxRAMPercentage=75.0</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Forgetting dynamic <code>ServiceLoader</code> providers and TLS crypto modules when building a <code>jlink</code> image for a real Spring Boot fat JAR.</strong> Because <code>jdeps</code> is a <em>static</em> bytecode analyzer, it cannot see service providers loaded reflectively via <code>ServiceLoader</code> at runtime (such as <code>jdk.charsets</code> for non-UTF-8 encodings, or <code>jdk.crypto.ec</code> for elliptic-curve TLS/HTTPS on JDK ≤ 21 — note that from JDK 22 onward <code>jdk.crypto.ec</code> was merged into <code>java.base</code>). Always inspect <code>jlink --suggest-providers</code> (or test real HTTPS/DB/locale smoke tests inside the <code>jlink</code> container) before shipping to production!</p></div>

<h3>🎤 What interviewers will ask</h3>
<ol>
<li><strong>[Fresher] A teammate upgrades a Docker container from Java 8 to JDK 21, hits <code>Unrecognized VM option 'UseConcMarkSweepGC'</code>, and suggests adding <code>-XX:+IgnoreUnrecognizedVMOptions</code> so the container starts. Why should you reject that PR?</strong><br/>
<em>Model answer:</em> <code>-XX:+IgnoreUnrecognizedVMOptions</code> tells HotSpot to silently ignore <em>all</em> unknown or removed <code>-XX</code> flags — including genuine typos in critical memory/GC settings like <code>-XX:MaxRAMPercentge=75.0</code>. Instead of fixing the startup script, it hides configuration drift and leaves the service silently running on defaults (like 25% heap). The right fix is deleting removed flags (CMS was removed in JDK 14, JEP 363; Biased Locking expired by JDK 21 after JEP 374), adopting G1/ZGC explicitly, and replacing <code>MaxRAMFraction</code> with <code>MaxRAMPercentage</code>.<br/>
<em>"Why" follow-up:</em> Why did <code>-XX:MaxRAMFraction=2</code> still boot on JDK 21 while <code>-XX:+UseBiasedLocking</code> crashed startup? (HotSpot retires flags in four stages — Active → Deprecated → Obsolete → Expired/Removed: <code>MaxRAMFraction</code> is still Deprecated, so it warns and applies, whereas <code>UseBiasedLocking</code> and <code>UseConcMarkSweepGC</code> have reached Expired/Removed and abort VM initialization.)<br/>
<em>Common mistake:</em> Thinking <code>-XX:+IgnoreUnrecognizedVMOptions</code> only ignores flags from older JDK versions rather than masking typos in new flags too.</li>

<li><strong>[1–2 years] On JDK 21, a legacy serializer throws <code>InaccessibleObjectException</code> when calling <code>setAccessible(true)</code> on <code>BigDecimal.intCompact</code>. Why does adding <code>--add-exports java.base/java.math=ALL-UNNAMED</code> NOT fix it, and what is the proper fix?</strong><br/>
<em>Model answer:</em> <code>exports</code> (and <code>--add-exports</code>) only grants compile-time and runtime access to <code>public</code> types and members — and <code>java.math</code> is already exported by <code>java.base</code>. Calling <code>setAccessible(true)</code> on a <code>private</code> field requires deep-reflection permission, which is controlled by <code>opens</code> (<code>--add-opens java.base/java.math=ALL-UNNAMED</code>). However, <code>--add-opens</code> is only a temporary bridge for third-party libraries; for your own code, the real fix is using the public API (<code>unscaledValue()</code> and <code>scale()</code>), which also avoids internal sentinel values like <code>INFLATED = Long.MIN_VALUE</code> for numbers over 18 digits.<br/>
<em>"Why" follow-up:</em> Why did <code>--illegal-access=permit</code> stop working after JDK 16? (JEP 396 flipped the default to deny in JDK 16, and JEP 403 completely removed <code>--illegal-access</code> in JDK 17 — passing it on JDK 21 prints an "Ignoring option" warning and still throws <code>InaccessibleObjectException</code>.)<br/>
<em>Common mistake:</em> Confusing <code>--add-exports</code> and <code>--add-opens</code> or leaving <code>--add-opens</code> permanently on internal application code instead of fixing the root cause.</li>

<li><strong>[1–2 years] Your team migrates a resource holder from <code>finalize()</code> to <code>java.lang.ref.Cleaner</code>, yet memory usage climbs steadily and the cleanup action never runs unless <code>close()</code> is called manually. What bug should you look for immediately?</strong><br/>
<em>Model answer:</em> Check whether the <code>Runnable</code> passed to <code>Cleaner.register(this, action)</code> captures a strong reference to <code>this</code> — either through a lambda touching an instance field/method (like <code>this.ma</code>) or through a non-static inner class. Because <code>CleanerImpl</code> holds a strong reference to the <code>Runnable</code>, capturing <code>this</code> creates a strong reference cycle that prevents the outer object from ever becoming phantom-reachable, so GC can never reclaim it or trigger the cleaner. Fix it by putting only the raw resource handle inside a <code>private static final class</code> implementing <code>Runnable</code>, and still implementing <code>AutoCloseable</code> for deterministic cleanup.<br/>
<em>"Why" follow-up:</em> If <code>close()</code> calls <code>cleanable.clean()</code> twice (manually and then via <code>try-with-resources</code>), will the resource be closed twice? (No — <code>Cleaner.Cleanable.clean()</code> atomically unregisters itself and guarantees the cleaning action runs at most once.)<br/>
<em>Common mistake:</em> Assuming <code>Cleaner</code> replaces <code>try-with-resources</code> — <code>Cleaner</code> is strictly a backup safety net, never a substitute for deterministic <code>AutoCloseable.close()</code>.</li>

<li><strong>[3–4 years] You own a shared library shipped as a Multi-Release JAR (JDK 8 base + JDK 17 + JDK 21 branches) and are also asked to lead your company's JDK 21 → JDK 25 LTS upgrade. Name three silent pitfalls you would verify in CI before signing off.</strong><br/>
<em>Model answer:</em> First, verify that downstream fat-JAR/shade builds preserve <code>Multi-Release: true</code> in <code>META-INF/MANIFEST.MF</code> — stripping that single line causes JDK 21/25 to silently load the Java 8 base class with zero errors — and run <code>jdeps --multi-release 21</code> to audit each branch accurately. Second, run a strict CI job combining <code>jdeprscan --for-removal</code>, <code>jdeps --jdk-internals</code>, <code>java --finalization=disabled</code> and <code>-XX:-EnableDynamicAgentLoading</code> so <code>@SuppressWarnings("removal")</code> or silent dynamic Mockito/APM agents do not surprise you under OpenJDK's Integrity-by-Default JEPs (JEP 451, JEP 486 removing Security Manager in 24, JEP 498 warning on <code>sun.misc.Unsafe</code> in 24, and JEP 500 on <code>final</code> mutation in 26). Third, forbid <code>--enable-preview</code> bytecode (<code>minor 65535</code>) in production artifacts so you are never locked to a single JDK feature version or hit by a withdrawn preview API.<br/>
<em>"Why" follow-up:</em> In your modular <code>jlink</code> image, why did <code>jdeps --print-module-deps</code> miss an HTTPS crypto or charset failure that only showed up in staging? (Because <code>jdeps</code> inspects static bytecode references and cannot discover providers loaded dynamically via <code>ServiceLoader</code>; you must verify runtime smoke tests and check <code>jlink --suggest-providers</code> / <code>--bind-services</code>.)<br/>
<em>Common mistake:</em> Treating a green unit-test build with <code>javac --release 21</code> as full proof of upgrade readiness without testing runtime flags, packaging manifests, and strict Integrity-by-Default gates.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>sh chay/jvc-7-4-lab/chay-phieu.sh</code> and <code>sh chay/jvc-7-4-lab/chay-moc7.sh</code> on JDK 21 and inspect every generated <code>.txt</code> report in <code>chay/jvc-7-4-lab/</code>.</li>
<li>In <code>chay/jvc-7-4-lab/03b-phieu3-cleaner-va-integrity.java</code>, fix <code>PhienCleanerBatThis</code> by copying <code>String maCopy = this.ma;</code> into a local variable (or using a <code>static final</code> class) and re-run with <code>java --finalization=disabled</code> to verify that its counter jumps from <code>0</code> to <code>1</code>.</li>
<li>In <code>chay/jvc-7-4-lab/moc7-ctcache/src/vn.ctcache.app/vn/ctcache/app/CtCacheApp.java</code>, add a second <code>SET</code>/<code>GET</code> test or try adding <code>import vn.ctcache.engine.internal.KhoLruTrongBoNho;</code> and run <code>sh chay/jvc-7-4-lab/chay-moc7.sh</code> to see <code>javac</code> reject the illegal import at compile time before reverting it.</li>
<li>Write <code>docs/dong-goi-va-nang-cap-jdk.md</code> for your capstone repository, then test your Chapter 7 mastery with <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-5-quiz">Chapter 7 Quiz</a> before starting Concurrency in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-1-thread-vong-doi">Lesson 8.1</a>.</li>
</ol>
<p><strong>Done when:</strong> All four ticket scripts produce clean verified outputs on your machine, your fixed <code>Cleaner</code> runs under <code>--finalization=disabled</code>, <code>jdeprscan</code>/<code>jdeps</code> report zero warnings on Milestone 7 JARs, <code>./chay/jvc-7-4-lab/moc7-ctcache/ctcache-image/bin/ctcache</code> runs with <code>Boot layer size : 5 modules</code> and <code>java.naming not found</code>, and <code>docs/dong-goi-va-nang-cap-jdk.md</code> is complete.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Preview classfile (65.65535)</span><span class="v">The JEP 12 classfile minor version stamped on bytecode that actually uses a preview feature or preview API under <code>--enable-preview</code>, locking it to one exact JDK release and requiring <code>--enable-preview</code> at runtime.</span></div>
<div class="kv"><span class="k">Flag lifecycle (Deprecated → Obsolete → Expired)</span><span class="v">The HotSpot retirement pipeline: Deprecated warns and works, Obsolete warns and is ignored, Expired/Removed aborts JVM startup.</span></div>
<div class="kv"><span class="k">exports vs opens</span><span class="v">JPMS directives where <code>exports</code> exposes <code>public</code> APIs at compile/run time, while <code>opens</code> permits deep reflection (<code>setAccessible(true)</code>) at run time.</span></div>
<div class="kv"><span class="k">Split package</span><span class="v">Two named modules containing classes in the same package name — silently hidden on <code>-cp</code> but rejected by <code>LayerInstantiationException</code> on <code>--module-path</code>.</span></div>
<div class="kv"><span class="k">Automatic module</span><span class="v">A non-modular JAR placed on <code>--module-path</code> whose module name is derived from <code>Automatic-Module-Name</code> (preferred) or its filename (fragile).</span></div>
<div class="kv"><span class="k">Cleaner &amp; --finalization=disabled</span><span class="v"><code>java.lang.ref.Cleaner</code> replaces deprecated <code>finalize()</code> (JEP 421) using a phantom-reachable action that must never capture <code>this</code>.</span></div>
<div class="kv"><span class="k">Multi-Release JAR (JEP 238)</span><span class="v">A JAR with <code>Multi-Release: true</code> in <code>MANIFEST.MF</code> and <code>META-INF/versions/&lt;N&gt;/</code> overrides loaded automatically by newer JDKs.</span></div>
<div class="kv"><span class="k">jlink custom runtime (JEP 282)</span><span class="v">The JDK tool that links only the required JDK and application modules into a compact self-contained runtime image and launcher.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Never deploy <code>--enable-preview</code> bytecode (<code>minor 65535</code>) to production, and never mask removed <code>-XX</code> flags with <code>-XX:+IgnoreUnrecognizedVMOptions</code> — clean up flags explicitly and verify with <code>-XX:-EnableDynamicAgentLoading</code>.</li>
<li>Strong encapsulation (JEP 396/403) separates <code>exports</code> (public APIs) from <code>opens</code> (deep reflection); fix your own reflection with public APIs like <code>BigDecimal.unscaledValue()</code> and eliminate split packages before adopting <code>--module-path</code>.</li>
<li>Run <code>jdeprscan --for-removal</code>, <code>jdeps --jdk-internals</code> and <code>--finalization=disabled</code> in CI so <code>@SuppressWarnings</code> cannot hide removal risks, and always isolate <code>Cleaner</code> state in a <code>static final</code> class alongside <code>AutoCloseable</code>.</li>
<li>Preserve <code>Multi-Release: true</code> during fat-JAR packaging so JDK 21/25 never silently falls back to JDK 8 base classes, and always pass <code>--multi-release &lt;N&gt;</code> to <code>jdeps</code>.</li>
<li>In Milestone 7, CTCache is now cleanly encapsulated into 3 JPMS modules with <code>ServiceLoader</code>, passes zero-warning static audits, runs as a 28 MB self-contained <code>jlink</code> image without <code>java.naming</code>, and is ready for <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-5-quiz">Chapter 7 Quiz</a> and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-1-thread-vong-doi">Chapter 8</a>.</li>
</ul>

<a class="link-card" href="https://openjdk.org/projects/jdk/21/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">OpenJDK — JDK 21 Project &amp; JEP List</span><span class="lc-sub">Official list of all JDK 21 JEPs, including JEP 431 (Sequenced Collections), JEP 446 (Scoped Values preview) and JEP 451 (dynamic agent loading).</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/261" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">OpenJDK JEP 261 — Module System</span><span class="lc-sub">Authoritative reference for <code>module-info</code>, <code>--module-path</code>, automatic modules, split packages, <code>--add-exports</code> and <code>--add-opens</code>.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/403" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">OpenJDK JEP 403 — Strongly Encapsulate JDK Internals</span><span class="lc-sub">Why <code>--illegal-access</code> was removed in JDK 17 and how strong encapsulation protects internal JDK packages.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/282" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">OpenJDK JEP 282 — jlink: The Java Linker</span><span class="lc-sub">How <code>jlink</code> assembles a minimal custom runtime image and native launcher from modular JARs and JDK JMODs.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/421" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">OpenJDK JEP 421 — Deprecate Finalization for Removal</span><span class="lc-sub">Why <code>finalize()</code> is slated for removal, how to test with <code>--finalization=disabled</code>, and how to migrate safely to <code>AutoCloseable</code> + <code>Cleaner</code>.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.4 · Lab 7 &amp; Mốc dự án 7</span>
<h2>Bốn phiếu sự cố về nâng cấp JDK 21, đóng gói mạnh JPMS, rò rỉ Cleaner và Multi-Release JAR — rồi bạn đóng gói CTCache thành 3 module JPMS và ảnh jlink 28 MB</h2>
<p class="lead">Thuộc lòng rằng Java 17 gỡ <code>--illegal-access</code> hay JDK 21 là bản LTS (Long-Term Support — hỗ trợ dài hạn) mới chỉ là lý thuyết suông; tự tay gỡ một container Docker chết ngay lúc khởi động vì cờ <code>-XX</code> cũ, chứng minh tận mắt vì sao <code>--add-exports</code> vẫn nổ lỗi trong khi <code>--add-opens</code> qua được, bắt quả tang một lambda của <code>Cleaner</code> (bộ dọn tài nguyên thay <code>finalize()</code>) làm rò rỉ <code>this</code> vĩnh viễn, và phát hiện fat JAR âm thầm xoá mất <code>Multi-Release: true</code> mới là năng lực của kỹ sư Java backend mức 3–4 năm. Trong bài lab này, bạn xử lý bốn phiếu sự cố nâng cấp kiểu đi làm trên output JDK 21 thật, sau đó hoàn thiện <strong>Mốc dự án 7 của CTCache</strong>: ứng dụng JPMS (Java Platform Module System — hệ thống module của nền tảng Java) gồm 3 module đóng gói mạnh, quét sạch 0 cảnh báo <code>jdeprscan</code>/<code>jdeps</code> trên JDK 21, nén thành ảnh <code>jlink</code> tự chứa 28 MB và lập danh sách kiểm cụ thể để nâng lên JDK 25 LTS.</p>

<div class="callout ok"><p>↪ Đã học ở các bài trước trên web: cú pháp <code>record</code>/<code>var</code>, <code>sealed</code>/pattern matching (khớp mẫu) và nhập môn virtual thread (luồng ảo) ở <a href="/courses/spring-boot/learn?lessonSlug=sb-1-1-record-var">Spring Boot 1.1</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-1-2-pattern-matching">Spring Boot 1.2</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-2-5-virtual-threads">Spring Boot 2.5</a> và <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs3-on">PRO192 CS.3</a>; lộ trình di trú Java 8 → 17/Tomcat 10 (<code>javax</code> → <code>jakarta</code>) và OpenRewrite ở <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-1-java-8-17">Đọc code cũ &amp; Refactor 7.1</a>, <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-2-spring-boot-3">7.2</a> và <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-5-lab">Lab 7.5</a>; cùng nền tảng phỏng vấn Java/OOP ở <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">Phỏng vấn 4.5</a>. Bài lab này tổng hợp trọn vẹn <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-1-tung-phien-ban">Bài 7.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">Bài 7.2</a> và <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">Bài 7.3</a> vào xử lý sự cố runtime thực chiến và Mốc dự án 7 của CTCache.</p></div>

<h3>🎯 Bối cảnh: đội FinLedger Pay, tuần thứ năm đi thực tập Java backend</h3>
<p>Bạn đang ở tuần thứ năm kỳ thực tập Java backend (OJT) tại đội đối soát thanh toán <strong>FinLedger Pay</strong>. Động cơ đối soát giao dịch của họ chạy từ thời Java 8 và đang chuyển các container Docker lên <strong>JDK 21 LTS</strong> — đồng thời dọn đường sạch sẽ để lên <strong>JDK 25 LTS</strong> vào quý tới. Hãy liên tưởng việc nâng cấp một dịch vụ Java lâu năm giống như chuyển cả một nhà xưởng đang hoạt động sang khu công nghiệp chuẩn mới: các cờ JVM <code>-XX</code> cũ giống công tắc điện 110V đã bị tháo bỏ khỏi tủ điện mới (cắm vào là cầu dao sập ngay trước khi một dòng code nghiệp vụ nào kịp chạy); các module JPMS giống vách ngăn phòng cháy có cửa ra vào rõ ràng (<code>exports</code> mở cửa cho khách xem gian trưng bày công khai, <code>opens</code> cấp chìa khoá cho kiểm toán viên vào soi kệ riêng tư, còn <em>split package</em> — gói bị tách đôi — là hai phòng riêng biệt nhưng cùng đóng trùng một biển số phòng); <code>jdeprscan</code> và <code>jdeps</code> là đội kiểm định an toàn trước ngày dọn xưởng; còn Multi-Release JAR (JAR đa phiên bản) cộng với <code>jlink</code> là thùng kiện tiêu chuẩn hoá vừa chạy được trên nhiều đời dây chuyền vừa thu gọn thư mục JDK đầy đủ 331 MB xuống còn ảnh runtime tuỳ chỉnh 28 MB.</p>
<p>Sáng thứ Hai có bốn phiếu sự cố nâng cấp rơi vào hàng đợi của bạn. Anh tech lead yêu cầu bạn tái hiện từng lỗi trên JDK 21 cục bộ (bằng <code>javac</code>, <code>java</code>, <code>javap</code>, <code>jar</code>, <code>jdeprscan</code>, <code>jdeps</code> và <code>jlink</code>), đối chiếu nguyên nhân gốc với mã nguồn và bytecode JDK 21 thật, rồi sửa triệt để từng phiếu — trước khi đóng gói dự án xuyên suốt <strong>CTCache</strong> của bạn cho Mốc 7.</p>

<h3>✅ Yêu cầu bắt buộc (phần Lab)</h3>
<ol>
<li>Tái hiện và sửa sạch cả bốn phiếu sự cố nâng cấp trong <code>chay/jvc-7-4-lab/</code>: Phiếu 1 (<code>01a-phieu1-doi-soat.java</code> &amp; <code>01b-phieu1-preview-scoped.java</code>), Phiếu 2 (<code>02a-phieu2-bigdecimal-reflect.java</code> &amp; <code>02b-split/</code>), Phiếu 3 (<code>03a-phieu3-kiem-toan-cu.java</code> &amp; <code>03b-phieu3-cleaner-va-integrity.java</code>) và Phiếu 4 (<code>04-mrjar/</code>).</li>
<li>Với mỗi phiếu, viết ra giấy <strong>dự đoán trước khi chạy</strong> (ví dụ: cờ nào giết JVM lúc khởi động và cờ nào chỉ cảnh báo, liệu <code>--add-exports</code> có mở được <code>setAccessible(true)</code> không, mỗi kiểu <code>Cleaner</code> chạy mấy lần dưới <code>--finalization=disabled</code>, và fat JAR bị mất header sẽ nạp nhánh nào), rồi chạy kịch bản thật trên JDK 21 để đối chiếu.</li>
<li>Soi tiêu đề classfile thật bằng <code>javap -v</code> để chứng minh <code>major 61.0</code> vs <code>65.0</code> vs Preview <code>65.65535</code>, và soi <code>module-info.class</code> chứng minh <code>0 exports</code>, <code>0 opens</code> và <code>1 provides ... with ...</code>.</li>
<li>Chạy cả <code>jdeprscan --release 21 --for-removal</code> lẫn <code>jdeps --jdk-internals</code> trên mã cũ so với bộ modular JAR sạch của Mốc 7 để chứng minh cổng kiểm toán 0 cảnh báo.</li>
<li>Hoàn thiện <strong>Mốc dự án 7</strong> của CTCache (hoặc đề tài cuối khoá bạn đã đăng ký): 3 module JPMS (<code>vn.ctcache.spi</code>, <code>vn.ctcache.engine</code>, <code>vn.ctcache.app</code>), chạy sạch dưới cờ cứng <code>--finalization=disabled -XX:-EnableDynamicAgentLoading</code>, đóng gói thành ảnh runtime <code>jlink</code> tự chứa và ghi lại trong <code>docs/dong-goi-va-nang-cap-jdk.md</code>.</li>
</ol>

<h3>🧭 Quy trình Kiểm toán–Tái hiện–Sửa gốc–Đóng gói và bản đồ bốn phiếu</h3>
<p>Lỗi nâng cấp ở tầng runtime (môi trường thực thi) rất dễ đánh lừa: trình biên dịch có thể im thin thít không báo lỗi, nhưng lên Docker thì JVM từ chối khởi động, hoặc một bước đóng gói lại lặng lẽ rơi về bytecode từ thời Java 8. Hãy đi đúng 4 bước kỷ luật sau cho mọi phiếu nâng cấp:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Kiểm toán tĩnh</span><span class="lz-d">Chạy <code>javap -v</code>, <code>jdeprscan --for-removal</code>, <code>jdeps --jdk-internals</code> và <code>jar --describe-module</code> trước khi đụng vào script production.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tái hiện trên JDK 21</span><span class="lz-d">Chủ động kích hoạt từng lỗi chết lúc khởi động, <code>InaccessibleObjectException</code>, <code>LayerInstantiationException</code> và lỗi rơi nhánh MR-JAR ngay trên máy mình.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Sửa tận gốc</span><span class="lz-d">Gỡ cờ đã bỏ, thay reflection sâu bằng API công khai, đổi <code>finalize()</code> sang <code>Cleaner</code> không bắt <code>this</code> + <code>AutoCloseable</code>, và giữ nguyên <code>Multi-Release: true</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đóng gói Mốc 7</span><span class="lz-d">Tách CTCache thành 3 module JPMS nối bằng <code>ServiceLoader</code>, quét sạch 0 cảnh báo trên JDK 21, dựng ảnh <code>jlink</code> 28 MB và lập danh sách kiểm lên JDK 25.</span></div>
</div>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Phiếu 1 — Classfile Preview 65.65535 &amp; cờ JVM <code>-XX</code> cũ làm chết container (7.1 + 7.3)</div><div class="lz-nsub">JEP 446 <code>ScopedValue</code> (preview ở JDK 21, chính thức ở JDK 25 theo JEP 506) đóng dấu <code>minor 65535</code>, cờ bị gỡ <code>UseConcMarkSweepGC</code>/<code>UseBiasedLocking</code>, cờ deprecated <code>MaxRAMFraction</code> và bẫy nguy hiểm <code>-XX:+IgnoreUnrecognizedVMOptions</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Phiếu 2 — Đóng gói mạnh (<code>BigDecimal.intCompact</code>), split package &amp; automatic module (7.2)</div><div class="lz-nsub">Chứng minh <code>--add-exports</code> vẫn nổ lỗi reflection trong khi <code>--add-opens</code> qua được (và sửa gốc bằng API công khai), tái hiện <code>LayerInstantiationException</code> trên gói tách đôi <code>vn.finledger.common</code>, cùng cách JVM suy tên automatic module từ tên file JAR.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Phiếu 3 — Kiểm toán <code>jdeprscan</code>/<code>jdeps</code>, bẫy <code>Cleaner</code> bắt <code>this</code> &amp; chuẩn bị JEP 500 (7.3)</div><div class="lz-nsub">Bắt API <code>forRemoval</code> ẩn sau <code>@SuppressWarnings</code> và <code>sun.misc.Unsafe</code>, chứng minh lambda <code>Cleaner</code> bắt <code>this</code> chạy 0 lần dù ép GC, thử cờ <code>--finalization=disabled</code> (JEP 421) và đối chiếu sửa trường <code>final</code> giữa lớp thường vs <code>record</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Phiếu 4 — Multi-Release JAR (JEP 238) âm thầm rơi về JDK 8 khi fat JAR làm mất manifest (7.2 + 7.3)</div><div class="lz-nsub">Dựng MR-JAR 3 nhánh (JDK 8 gốc / JDK 17 <code>HexFormat</code> / JDK 21 <code>SequencedMap.reversed</code>), chứng minh chỉ mất 1 dòng <code>Multi-Release: true</code> là JDK 21 chạy lùi về JDK 8, và sửa lỗi <code>jdeps --multi-release 21</code>.</div></div></div>
</div>

<h3>▶️ Phiếu 1 — "Container chết ngay lúc khởi động vì Unrecognized VM option, còn staging nổ UnsupportedClassVersionError 65.65535"</h3>
<p><strong>Triệu chứng vận hành báo về:</strong> Một bạn trong đội thử nghiệm truyền ngữ cảnh giao dịch bằng API xem trước (preview) <code>ScopedValue</code> của JDK 21 (JEP 446 — preview ở JDK 21, về sau thành chính thức ở JDK 25 theo JEP 506) và biên dịch với <code>--enable-preview --release 21</code>. Khi đẩy tệp <code>.class</code> lên staging mà quên truyền <code>--enable-preview</code>, JVM từ chối nạp lớp ngay lập tức. Cùng lúc đó, khi bộ phận vận hành khởi động container đối soát trên JDK 21 bằng biến <code>JAVA_OPTS</code> cũ từ thời Java 8 (<code>-XX:+UseConcMarkSweepGC</code>, <code>-XX:+UseBiasedLocking</code>, <code>-XX:MaxRAMFraction=2</code>), container thoát với mã lỗi <code>1</code> trước cả khi vào <code>main()</code> — và có người đề xuất thêm <code>-XX:+IgnoreUnrecognizedVMOptions</code> để "dập tắt lỗi cho chạy được đã".</p>
<pre><code class="language-java">// Trich tu chay/jvc-7-4-lab/01b-phieu1-preview-scoped.java
class Phieu1PreviewScoped {
    // JEP 446 (Preview trong JDK 21; chinh thuc o JDK 25 theo JEP 506)
    private static final ScopedValue&lt;String&gt; MA_GIAO_DICH = ScopedValue.newInstance();

    public static void main(String[] args) {
        ScopedValue.where(MA_GIAO_DICH, "FIN-2026-0091").run(() -&gt; {
            String ma = MA_GIAO_DICH.get();
            System.out.println("[Preview JDK 21 / JEP 446] Dang doi soat ma=" + ma);
        });
        System.out.println("Ngoai pham vi ScopedValue.isBound() = " + MA_GIAO_DICH.isBound());
    }
}</code></pre>
<pre><code class="language-bash">javac --release 17 -d chay/jvc-7-4-lab/build/p1-r17 chay/jvc-7-4-lab/01a-phieu1-doi-soat.java
javac --release 21 -d chay/jvc-7-4-lab/build/p1-r21 chay/jvc-7-4-lab/01a-phieu1-doi-soat.java
javac --release 21 --enable-preview -d chay/jvc-7-4-lab/build/p1-prev-noapi chay/jvc-7-4-lab/01a-phieu1-doi-soat.java
javac --release 21 --enable-preview -Xlint:preview -d chay/jvc-7-4-lab/build/p1-prev chay/jvc-7-4-lab/01b-phieu1-preview-scoped.java
javap -v ... | grep -E "minor version:|major version:"
java -cp chay/jvc-7-4-lab/build/p1-prev Phieu1PreviewScoped
java --enable-preview -cp chay/jvc-7-4-lab/build/p1-prev Phieu1PreviewScoped</code></pre>
<div class="out">--- release 17 ---
  minor version: 0
  major version: 61
--- release 21 ---
  minor version: 0
  major version: 65
--- release 21 + --enable-preview (khong dung API preview) ---
  minor version: 0
  major version: 65
--- release 21 + --enable-preview (co dung ScopedValue preview) ---
  minor version: 65535
  major version: 65
…
Error: LinkageError occurred while loading main class Phieu1PreviewScoped
	java.lang.UnsupportedClassVersionError: Preview features are not enabled for Phieu1PreviewScoped (class file version 65.65535). Try running with '--enable-preview'
…
[Preview JDK 21 / JEP 446] Dang doi soat ma=FIN-2026-0091
Ngoai pham vi ScopedValue.isBound() = false</div>

<p>Giờ hãy chạy ma trận cờ JVM thật trên <code>Phieu1DoiSoat</code> (đo trên máy soạn: JDK 21.0.9, macOS arm64, 10 lõi — hành vi cờ HotSpot giống hệt trên Linux Docker JDK 21):</p>
<pre><code class="language-bash">java -XX:+UseConcMarkSweepGC -cp chay/jvc-7-4-lab/build/p1-r21 Phieu1DoiSoat
java -XX:+UseBiasedLocking -cp chay/jvc-7-4-lab/build/p1-r21 Phieu1DoiSoat
java -XX:MaxRAMFraction=2 -cp chay/jvc-7-4-lab/build/p1-r21 Phieu1DoiSoat
java -XX:+IgnoreUnrecognizedVMOptions -XX:+UseConcMarkSweepGC -cp chay/jvc-7-4-lab/build/p1-r21 Phieu1DoiSoat
java -XX:+UseG1GC -XX:MaxRAMPercentage=75.0 -XX:-EnableDynamicAgentLoading -cp chay/jvc-7-4-lab/build/p1-r21 Phieu1DoiSoat</code></pre>
<div class="out">--- 1) Co CMS bi go (JEP 363) ---
Unrecognized VM option 'UseConcMarkSweepGC'
Error: Could not create the Java Virtual Machine.
Error: A fatal exception has occurred. Program will exit.
exit_code=1
--- 2) Co BiasedLocking (JEP 374 deprecate tu 15, da expired/go o 21) ---
Unrecognized VM option 'UseBiasedLocking'
Error: Could not create the Java Virtual Machine.
Error: A fatal exception has occurred. Program will exit.
exit_code=1
--- 3) Co MaxRAMFraction bi deprecated (in canh bao nhung van chay) ---
OpenJDK 64-Bit Server VM warning: Option MaxRAMFraction was deprecated in version 10.0 and will likely be removed in a future release.
Runtime.version() = 21.0.9 (feature=21)
java.vm.name      = OpenJDK 64-Bit Server VM
--- 4) Bay IgnoreUnrecognizedVMOptions voi CMS (nuot mat loi!) ---
Runtime.version() = 21.0.9 (feature=21)
java.vm.name      = OpenJDK 64-Bit Server VM
VM input args     = [-XX:+IgnoreUnrecognizedVMOptions, -XX:+UseConcMarkSweepGC]
Doi soat giao dich: OK
--- 5) Bo co chuan JDK 21 (sach 0 canh bao) ---
Runtime.version() = 21.0.9 (feature=21)
java.vm.name      = OpenJDK 64-Bit Server VM
VM input args     = [-XX:+UseG1GC, -XX:MaxRAMPercentage=75.0, -XX:-EnableDynamicAgentLoading]
Doi soat giao dich: OK</div>

<p>Hãy nhìn kỹ ba sự thật rút ra từ lần chạy thật ở trên: (1) Cả <code>-XX:+UseConcMarkSweepGC</code> (bị gỡ từ JDK 14 theo JEP 363) lẫn <code>-XX:+UseBiasedLocking</code> (bị đánh dấu lỗi thời từ JDK 15 theo JEP 374 và đã hết hạn/gỡ bỏ ở JDK 21) đều trở thành cờ không nhận diện được và giết JVM ngay lập tức với <code>exit_code=1</code>. (2) <code>-XX:MaxRAMFraction=2</code> đang ở mức <em>deprecated</em> (đánh dấu lỗi thời) — nó in cảnh báo rồi vẫn khởi động, nên bạn cần thay ngay bằng <code>-XX:MaxRAMPercentage=75.0</code> trước khi một bản LTS sau gỡ hẳn. (3) Để ý lần chạy 5: bật sẵn <code>-XX:-EnableDynamicAgentLoading</code> giúp bạn kiểm thử chủ động JEP 451 (chuẩn bị cấm nạp agent động ở các bản tương lai) hoàn toàn sạch 0 cảnh báo!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Không bịt miệng cờ hỏng bằng <code>-XX:+IgnoreUnrecognizedVMOptions</code>, và không đưa bytecode preview (<code>minor 65535</code>) lên production.</strong> Như đã học ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">Bài 7.3</a>, lần chạy 4 chứng minh <code>-XX:+IgnoreUnrecognizedVMOptions</code> nuốt sạch cả cờ đã gỡ lẫn lỗi gõ nhầm mà không báo một lời. Đồng thời, nhìn kỹ output <code>javap -v</code> ở trên: từ JDK 17 (JEP 12), <code>javac --enable-preview</code> chỉ đóng dấu <code>minor version: 65535</code> lên những lớp <em>thật sự dùng</em> tính năng hoặc API preview (<code>Phieu1PreviewScoped</code> dùng <code>ScopedValue</code> bị đóng dấu <code>65.65535</code>, còn <code>Phieu1DoiSoat</code> vẫn giữ <code>65.0</code>). Bất kỳ lớp nào mang dấu <code>65.65535</code> đều bị khoá cứng vào đúng JDK 21 (không chạy được trên JDK 25 nếu không biên dịch lại) và chịu rủi ro API bị rút bỏ (như String Templates JEP 430) — hãy đợi lên JDK 25 LTS (JEP 506) rồi mới đưa <code>ScopedValue</code> vào production.</p></div>

<h3>▶️ Phiếu 2 — "Bộ tuần tự hoá BigDecimal cũ nổ InaccessibleObjectException, còn chuyển sang --module-path thì văng LayerInstantiationException"</h3>
<p><strong>Triệu chứng backend &amp; hạ tầng báo về:</strong> Thứ nhất, một bộ tuần tự hoá (serializer) viết tay từ lâu trong FinLedger dùng reflection gọi <code>setAccessible(true)</code> vào trường <code>private</code> <code>java.math.BigDecimal.intCompact</code>. Một bạn junior đã thử thêm <code>--add-exports java.base/java.math=ALL-UNNAMED</code> nhưng dịch vụ <em>vẫn nổ nguyên lỗi cũ</em>! Thứ hai, khi đội chuyển <code>fin-core-1.4.0.jar</code> và <code>fin-audit-1.4.0.jar</code> sang module JPMS, cả hai JAR vô tình cùng chứa lớp nằm trong gói <code>vn.finledger.common</code> (<strong>split package</strong> — gói tách đôi) — thứ đã lọt êm trên <code>-cp</code> suốt nhiều năm nhưng bị chặn đứng trên <code>--module-path</code>. Cuối cùng, một thư viện tiện ích cũ <code>fin-legacy-hash-2.1.0.jar</code> chưa hề có <code>module-info.java</code>.</p>
<pre><code class="language-java">// Trich tu chay/jvc-7-4-lab/02a-phieu2-bigdecimal-reflect.java
BigDecimal soTien = new BigDecimal("1250.50");
if ("safe".equals(mode)) {
    long giaTriKhongPhay = soTien.unscaledValue().longValueExact();
    System.out.println("[API CONG KHAI] unscaledValue=" + giaTriKhongPhay
            + ", scale=" + soTien.scale() + " (khong can --add-opens!)");
    return;
}
// Reflection sau vao truong private cua java.base (bi chan manh tu JDK 16/17):
Field f = BigDecimal.class.getDeclaredField("intCompact");
f.setAccessible(true);
long giaTriNoiBo = f.getLong(soTien);
System.out.println("[REFLECTION] Doc duoc BigDecimal.intCompact = " + giaTriNoiBo);</code></pre>
<pre><code class="language-bash">java chay/jvc-7-4-lab/02a-phieu2-bigdecimal-reflect.java
java --add-exports java.base/java.math=ALL-UNNAMED chay/jvc-7-4-lab/02a-phieu2-bigdecimal-reflect.java
java --add-opens java.base/java.math=ALL-UNNAMED chay/jvc-7-4-lab/02a-phieu2-bigdecimal-reflect.java
java chay/jvc-7-4-lab/02a-phieu2-bigdecimal-reflect.java safe</code></pre>
<div class="out">--- 2a-1) Chay mac dinh tren JDK 21 ---
Exception in thread "main" java.lang.reflect.InaccessibleObjectException: Unable to make field private final transient long java.math.BigDecimal.intCompact accessible: module java.base does not "opens java.math" to unnamed module @2145433b
	at java.base/java.lang.reflect.AccessibleObject.throwInaccessibleObjectException(AccessibleObject.java:391)
	at java.base/java.lang.reflect.AccessibleObject.checkCanSetAccessible(AccessibleObject.java:367)
--- 2a-2) Dung --add-exports (VAN LOI!) ---
Exception in thread "main" java.lang.reflect.InaccessibleObjectException: Unable to make field private final transient long java.math.BigDecimal.intCompact accessible: module java.base does not "opens java.math" to unnamed module @3ec300f1
	at java.base/java.lang.reflect.AccessibleObject.throwInaccessibleObjectException(AccessibleObject.java:391)
	at java.base/java.lang.reflect.AccessibleObject.checkCanSetAccessible(AccessibleObject.java:367)
--- 2a-3) Dung --add-opens (tam thoi cho thu vien cu) ---
[REFLECTION] Doc duoc BigDecimal.intCompact = 125050
--- 2a-4) Sua tan goc bang API cong khai (khong can co JVM) ---
[API CONG KHAI] unscaledValue=125050, scale=2 (khong can --add-opens!)</div>

<p>Giờ đối chiếu classpath (<code>-cp</code>) với module path (<code>--module-path</code>) trên gói tách đôi <code>vn.finledger.common</code> và xem automatic module (module tự động) suy ra từ tệp <code>fin-legacy-hash-2.1.0.jar</code>:</p>
<pre><code class="language-bash">java -cp chay/jvc-7-4-lab/02b-split/mlib-loi/fin-core-1.4.0.jar:chay/jvc-7-4-lab/02b-split/mlib-loi/fin-audit-1.4.0.jar vn.finledger.common.BoKiemTra
java --module-path chay/jvc-7-4-lab/02b-split/mlib-loi --add-modules fin.core -m fin.audit/vn.finledger.common.BoKiemTra
java --module-path chay/jvc-7-4-lab/02b-split/mlib-sua -m fin.audit/vn.finledger.audit.internal.KiemToanChinh
jar --describe-module --file=chay/jvc-7-4-lab/02b-split/fin-legacy-hash-2.1.0.jar</code></pre>
<div class="out">--- 2b-1) Tren classpath (-cp): split package lot qua ---
Chay tren classpath: OK (split package bi che giau!)
--- 2b-2) Tren module path (--module-path): bi chan ngay luc dung boot layer ---
Error occurred during initialization of boot layer
java.lang.LayerInstantiationException: Package vn.finledger.common in both module fin.audit and module fin.core
--- 2b-3) Sau khi tach goi vn.finledger.audit.internal ---
[MODULE SACH] Kiem toan giao dich: 500000 VND | module=fin.audit
--- 2c) Automatic module suy ra tu ten file JAR cu ---
No module descriptor found. Derived automatic module.

fin.legacy.hash@2.1.0 automatic
requires java.base mandated
contains vn.finledger.legacy</div>

<p>Hãy đọc kỹ thông báo lỗi ở 2a-1 và 2a-2: <code>module java.base does not "opens java.math" to unnamed module</code>! Gói <code>java.math</code> vốn <em>đã được</em> <code>java.base</code> khai báo <code>exports</code> sẵn rồi (nhờ vậy bạn mới <code>import java.math.BigDecimal</code> được), nên thêm <code>--add-exports</code> hoàn toàn vô tác dụng — <code>exports</code> chỉ mở cửa cho kiểu và thành viên <code>public</code>, còn reflection sâu (<code>setAccessible(true)</code> vào trường <code>private</code>) bắt buộc phải có <code>opens</code> (hoặc <code>--add-opens</code> làm cầu nối tạm cho thư viện bên thứ ba bạn chưa nâng kịp). Với mã của <em>chính mình</em>, thay reflection bằng <code>soTien.unscaledValue().longValueExact()</code> vừa xoá sạch cờ JVM, vừa tránh một lỗi âm thầm với số lớn hơn 18 chữ số (khi đó <code>intCompact</code> chỉ chứa giá trị đánh dấu <code>Long.MIN_VALUE</code>!).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Phụ thuộc vào tên automatic module suy từ tên tệp JAR trong thư viện phát hành công khai.</strong> Nhìn kết quả 2c: vì <code>fin-legacy-hash-2.1.0.jar</code> không có <code>module-info.class</code> lẫn dòng <code>Automatic-Module-Name</code> trong <code>MANIFEST.MF</code>, JVM tự bịa tên <code>fin.legacy.hash</code> từ tên tệp. Nếu một script build đổi tên tệp đó thành <code>fin-hash-legacy-2.1.0.jar</code>, mọi module cấp dưới viết <code>requires fin.legacy.hash;</code> sẽ vỡ ngay! Khi một thư viện chưa kịp module hoá đầy đủ, hãy thêm <code>Automatic-Module-Name: vn.finledger.legacy.hash</code> vào <code>MANIFEST.MF</code> trước, và đừng bao giờ xuất bản thư viện lên Maven Central có dòng <code>requires</code> trỏ tới automatic module suy từ tên tệp.</p></div>

<h3>▶️ Phiếu 3 — "API sắp bị gỡ lọt qua @SuppressWarnings, Cleaner mới refactor không bao giờ chạy, và JEP 500 của JDK 26 đang tới gần"</h3>
<p><strong>Triệu chứng bảo mật &amp; QA báo về:</strong> Mô-đun cũ <code>03a-phieu3-kiem-toan-cu.java</code> biên dịch êm ru 0 cảnh báo vì người viết trước gắn <code>@SuppressWarnings({"deprecation", "removal"})</code> lên đầu lớp! Nhưng lúc chạy thật trên JDK 21, <code>Thread.stop()</code> nổ ngay <code>UnsupportedOperationException</code>. Nặng hơn nữa, khi một bạn trong đội thay <code>finalize()</code> bằng <code>java.lang.ref.Cleaner</code> trong lớp <code>PhienCleanerBatThis</code>, đo heap cho thấy hàm dọn chạy đúng <strong>0 lần</strong> dù đã ép GC, gây rò rỉ mọi đối tượng phiên vĩnh viễn.</p>
<pre><code class="language-bash">javac -d chay/jvc-7-4-lab/build/p3 chay/jvc-7-4-lab/03a-phieu3-kiem-toan-cu.java
jdeprscan --release 21 --for-removal chay/jvc-7-4-lab/build/p3
jdeps --jdk-internals chay/jvc-7-4-lab/build/p3
java -cp chay/jvc-7-4-lab/build/p3 Phieu3KiemToanCu</code></pre>
<div class="out">--- jdeprscan --release 21 --for-removal ---
Directory chay/jvc-7-4-lab/build/p3:
class Phieu3KiemToanCu uses deprecated method java/lang/Double::&lt;init&gt;(Ljava/lang/String;)V (forRemoval=true)
class Phieu3KiemToanCu uses deprecated method java/lang/Object::finalize()V (forRemoval=true)
class Phieu3KiemToanCu uses deprecated method java/lang/System::getSecurityManager()Ljava/lang/SecurityManager; (forRemoval=true)
class Phieu3KiemToanCu uses deprecated method java/lang/Thread::stop()V (forRemoval=true)
class Phieu3KiemToanCu overrides deprecated method java/lang/Object::finalize()V (forRemoval=true)
--- jdeps --jdk-internals ---
p3 -&gt; jdk.unsupported
   Phieu3KiemToanCu                                   -&gt; sun.misc.Unsafe                                    JDK internal API (jdk.unsupported)
…
JDK Internal API                         Suggested Replacement
----------------                         ---------------------
sun.misc.Unsafe                          See https://openjdk.org/jeps/260
--- Chay Phieu3KiemToanCu tren JDK 21 ---
tyGiaCu = 25400.5
SecurityManager = null
Unsafe pageSize = 16384
Thread.stop() tren JDK 21 nem: UnsupportedOperationException</div>

<p>Giờ hãy xem tận mắt lỗi rò rỉ <code>Cleaner</code> và phép thử Integrity by Default (Toàn vẹn theo mặc định — JEP 500 JDK 26) trong <code>03b-phieu3-cleaner-va-integrity.java</code>:</p>
<pre><code class="language-java">// Trich tu chay/jvc-7-4-lab/03b-phieu3-cleaner-va-integrity.java
// LOI: lambda doc this.ma -&gt; bat 'this' -&gt; Cleaner giu tham chieu manh -&gt; GC KHONG BAO GIO don!
PhienCleanerBatThis(String ma) {
    this.ma = ma;
    BO_DON.register(this, () -&gt; {
        if (this.ma != null) DEM_CLEANER_BAT_THIS.incrementAndGet();
    });
}

// SUA: lop static final Runnable chi giu trang thai tach roi + AutoCloseable goi cleanable.clean()
static class PhienCleanerChuan implements AutoCloseable {
    private static final class TrangThaiDong implements Runnable {
        private final String ma;
        TrangThaiDong(String ma) { this.ma = ma; }
        @Override public void run() { DEM_CLEANER_CHUAN.incrementAndGet(); }
    }
    private final Cleaner.Cleanable cleanable;
    PhienCleanerChuan(String ma) { this.cleanable = BO_DON.register(this, new TrangThaiDong(ma)); }
    @Override public void close() { cleanable.clean(); } // idempotent: chay toi da 1 lan
}</code></pre>
<pre><code class="language-bash">java chay/jvc-7-4-lab/03b-phieu3-cleaner-va-integrity.java
java --finalization=disabled chay/jvc-7-4-lab/03b-phieu3-cleaner-va-integrity.java</code></pre>
<div class="out">--- Chay mac dinh tren JDK 21 ---
=== 3a. So sanh finalize() vs Cleaner bat 'this' vs Cleaner chuan ===
Sau GC (khong goi close):
  PhienFinalizeCu     -&gt; so lan don = 1
  PhienCleanerBatThis -&gt; so lan don = 0 (0 vi lambda bat 'this'!)
  PhienCleanerChuan   -&gt; so lan don = 1
  AutoCloseable goi close() 2 lan -&gt; tang them dung 1 lan don

=== 3b. Chuan bi cho JEP 500 (JDK 26): sua truong final tren lop thuong vs record ===
  Lop thuong sau reflection setInt(999): hanMuc=999 (JDK 21 cho qua; JDK 26 JEP 500 se canh bao!)
  Record bi CHAN ngay tu JDK 16+: IllegalAccessException: Can not set final int field Phieu3CleanerVaIntegrity$CauHinhRecord.hanMuc to (int)999
--- Chay voi --finalization=disabled (JEP 421) ---
=== 3a. So sanh finalize() vs Cleaner bat 'this' vs Cleaner chuan ===
Sau GC (khong goi close):
  PhienFinalizeCu     -&gt; so lan don = 0
  PhienCleanerBatThis -&gt; so lan don = 0 (0 vi lambda bat 'this'!)
  PhienCleanerChuan   -&gt; so lan don = 1
  AutoCloseable goi close() 2 lan -&gt; tang them dung 1 lan don</div>

<p>Hai điểm tinh tế cần nhớ từ output này (đo trên máy soạn: JDK 21.0.9, macOS arm64, 10 lõi — một lần chạy; lưu ý <code>System.gc()</code> chỉ là gợi ý cho GC nên số lần dọn kích hoạt bởi GC có thể khác nhau giữa các lần chạy): (1) <code>jdeprscan</code> quét thẳng bytecode <code>.class</code>, nên <code>@SuppressWarnings("removal")</code> (chỉ tồn tại ở mức mã nguồn <code>RetentionPolicy.SOURCE</code>) không thể giấu bất kỳ lời gọi hay hàm ghi đè sắp bị gỡ nào khỏi CI! (2) Chạy bộ test với cờ <code>java --finalization=disabled</code> (JEP 421) sẽ lập tức phơi bày mọi chỗ còn phụ thuộc <code>finalize()</code> trước khi bản JDK tương lai gỡ hẳn cơ chế này. Trong khi đó, ở phần 3b, việc sửa trường <code>private final</code> bằng reflection đã bị chặn sẵn trên <code>record</code> từ JDK 16+ bằng <code>IllegalAccessException</code>, và JEP 500 (JDK 26) sẽ bắt đầu cảnh báo cả trên lớp thường — nằm trong lộ trình <em>Integrity by Default</em> cùng JEP 486 (vô hiệu hoá vĩnh viễn <code>SecurityManager</code> ở JDK 24) và JEP 498 (cảnh báo phương thức truy cập bộ nhớ của <code>sun.misc.Unsafe</code> ở JDK 24).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đăng ký lambda hoặc lớp lồng không phải <code>static</code> vào <code>Cleaner.register(this, action)</code>.</strong> Trong <code>PhienCleanerBatThis</code>, việc đọc <code>this.ma</code> bên trong lambda khiến danh sách của <code>CleanerImpl</code> giữ tham chiếu mạnh tới <code>this</code> nên GC không bao giờ dọn được (chạy 0 lần dù đã ép GC; xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">Bài 7.3</a> để ôn chi tiết JEP 421). Luôn tách trạng thái thô sang một <code>private static final class</code> và dựa vào <code>AutoCloseable</code> + <code>try-with-resources</code> làm đường dọn chính.</p></div>

<h3>▶️ Phiếu 4 — "Multi-Release JAR âm thầm chạy lại mã Java 8 trên JDK 21 sau khi đóng fat JAR, còn jdeps thì báo lỗi"</h3>
<p><strong>Triệu chứng đội phát hành (release engineering) báo về:</strong> FinLedger cung cấp thư viện dùng chung <code>fin-token-mr.jar</code> cho cả dịch vụ đối tác đang chạy JDK 17 lẫn dịch vụ nội bộ đã lên JDK 21. Thư viện này được dựng cẩn thận thành <strong>Multi-Release JAR (JEP 238)</strong> gồm ba nhánh bytecode cho lớp <code>vn.finledger.token.BoMaHoaToken</code>: nhánh gốc JDK 8 dùng vòng lặp thủ công, nhánh JDK 17 dùng <code>java.util.HexFormat</code>, và nhánh JDK 21 dùng thêm <code>SequencedMap.reversed()</code> (JEP 431). Thế nhưng sau khi một dịch vụ đóng gói lại thành fat JAR, chạy trên JDK 21 nó lại lặng lẽ rơi về nhánh Java 8 cũ! Và khi CI chạy <code>jdeps --print-module-deps fin-token-mr.jar</code> thì <code>jdeps</code> báo lỗi ngay.</p>
<pre><code class="language-bash">javac --release 8  -d .../out-base .../src-base/vn/finledger/token/BoMaHoaToken.java
javac --release 17 -d .../out-17   .../src-17/vn/finledger/token/BoMaHoaToken.java
javac --release 21 -d .../out-21   .../src-21/vn/finledger/token/BoMaHoaToken.java
jar --create --file chay/jvc-7-4-lab/04-mrjar/fin-token-mr.jar --main-class vn.finledger.token.BoMaHoaToken -C .../out-base . --release 17 -C .../out-17 . --release 21 -C .../out-21 .
java -jar chay/jvc-7-4-lab/04-mrjar/fin-token-mr.jar
java -jar chay/jvc-7-4-lab/04-mrjar/fin-token-broken-fat.jar
jdeps --print-module-deps chay/jvc-7-4-lab/04-mrjar/fin-token-mr.jar
jdeps --multi-release 21 --print-module-deps chay/jvc-7-4-lab/04-mrjar/fin-token-mr.jar</code></pre>
<div class="out">--- 4a) Cau truc fin-token-mr.jar ---
META-INF/
META-INF/MANIFEST.MF
vn/
vn/finledger/
vn/finledger/token/
vn/finledger/token/BoMaHoaToken.class
META-INF/versions/17/
META-INF/versions/17/vn/
META-INF/versions/17/vn/finledger/
META-INF/versions/17/vn/finledger/token/
META-INF/versions/17/vn/finledger/token/BoMaHoaToken.class
META-INF/versions/21/
META-INF/versions/21/vn/
META-INF/versions/21/vn/finledger/
META-INF/versions/21/vn/finledger/token/
META-INF/versions/21/vn/finledger/token/BoMaHoaToken.class
--- 4b) MANIFEST.MF cua MR-JAR chuan ---
Manifest-Version: 1.0
Created-By: 21.0.9 (Homebrew)
Main-Class: vn.finledger.token.BoMaHoaToken
Multi-Release: true

--- 4c) Chay MR-JAR chuan tren JDK 21 ---
Runtime JDK  : 21.0.9
Nhanh MR-JAR : JDK-21 (HexFormat + SequencedMap.reversed)
Hex('FIN')   : 46494e
Dao nguoc    : [TX-03, TX-02, TX-01]
--- 4d) Chay fat-JAR mat header Multi-Release: true tren JDK 21 ---
Runtime JDK  : 21.0.9
Nhanh MR-JAR : JDK-8-base (vong lap thu cong)
Hex('FIN')   : 46494e
Dao nguoc    : [TX-03, TX-02, TX-01]
--- 4e) jdeps thieu --multi-release ---
Error: fin-token-mr.jar is a multi-release jar file but --multi-release option is not set
--- 4f) jdeps co --multi-release 21 ---
java.base</div>

<p>Đối chiếu 4c với 4d: cả hai tệp JAR chứa y hệt nhau các classfile trong <code>META-INF/versions/17/</code> và <code>META-INF/versions/21/</code>, nhưng chỉ mất đúng một dòng <code>Multi-Release: true</code> là JDK 21 âm thầm rơi về nhánh Java 8 gốc không một lời báo lỗi (xem <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">Bài 7.3</a> để đọc kỹ đặc tả JEP 238 và cấu hình Maven Shade / Gradle Shadow). Bất cứ khi nào quét MR-JAR bằng <code>jdeps</code>, luôn truyền <code>--multi-release 21</code> (hoặc <code>17</code> / <code>base</code>) để công cụ phân tích đúng nhánh.</p>

<h3>💡 Gợi ý — mở từng bậc một</h3>
<p>Hãy tự phân tích và sửa cả bốn phiếu trước khi đọc gợi ý. Chỉ xem Bậc 1 nếu bí hướng, Bậc 2 để xem đúng tên công cụ/cờ, và Bậc 3 để đối chiếu khung lời giải.</p>
<div class="callout ok"><p><strong>Bậc 1 — Hướng suy nghĩ:</strong> (1) Kiểm tra số <code>minor version</code> mà JEP 12 đóng dấu lên classfile preview, và tự hỏi vì sao bịt miệng các cờ <code>-XX</code> lạ lại che giấu lỗi cấu hình. (2) Phân biệt quyền truy cập kiểu/thành viên <code>public</code> (<code>exports</code>) với quyền reflection sâu vào thành viên <code>private</code> (<code>opens</code>), và lý do JPMS cấm hai module cùng sở hữu một tên gói. (3) Kiểm tra <code>RetentionPolicy</code> của <code>@SuppressWarnings</code>, tìm tham chiếu ẩn mà lambda đọc <code>this.ma</code> nắm giữ, và so sánh trường <code>final</code> của <code>record</code> với lớp thường. (4) Tìm đúng một dòng trong <code>META-INF/MANIFEST.MF</code> ra lệnh cho bộ nạp <code>JarFile</code> của JVM nhìn vào <code>META-INF/versions/&lt;N&gt;/</code>.</p></div>
<div class="callout warn"><p><strong>Bậc 2 — Đúng lệnh và cờ JDK 21:</strong> (1) <code>javap -v</code> (lọc <code>major version</code> / <code>minor version</code>), <code>--enable-preview</code>, <code>-XX:+UseG1GC -XX:MaxRAMPercentage=75.0 -XX:-EnableDynamicAgentLoading</code>. (2) <code>--add-opens java.base/java.math=ALL-UNNAMED</code> so với <code>BigDecimal.unscaledValue()</code>, <code>jar --describe-module --file=...</code>, đổi tên gói bị trùng. (3) <code>jdeprscan --release 21 --for-removal</code>, <code>jdeps --jdk-internals</code>, <code>java --finalization=disabled</code>, <code>private static final class ... implements Runnable</code>. (4) <code>jar --create ... --release 17 ... --release 21 ...</code>, <code>unzip -p ... META-INF/MANIFEST.MF</code>, <code>jdeps --multi-release 21 --print-module-deps</code>.</p></div>
<div class="callout danger"><p><strong>Bậc 3 — Khung lời giải cốt lõi:</strong> (1) Bỏ API preview khỏi bytecode production (đợi thành chính thức như <code>ScopedValue</code> ở JDK 25 JEP 506); xoá cờ đã gỡ (<code>UseConcMarkSweepGC</code>, <code>UseBiasedLocking</code>), đổi <code>MaxRAMFraction</code> sang <code>MaxRAMPercentage</code>, tuyệt đối không dùng <code>-XX:+IgnoreUnrecognizedVMOptions</code>. (2) Thay reflection <code>BigDecimal.intCompact</code> bằng <code>unscaledValue()</code> + <code>scale()</code>; dời lớp trùng sang gói riêng (<code>vn.finledger.audit.internal</code>); khai báo <code>Automatic-Module-Name</code> trong manifest JAR cũ. (3) Đưa <code>jdeprscan --for-removal</code>, <code>jdeps --jdk-internals</code> và <code>--finalization=disabled</code> vào CI; chuyển tác vụ <code>Cleaner</code> thành lớp <code>static final</code> + <code>AutoCloseable</code>; ngừng sửa trường <code>final</code> bằng reflection. (4) Cấu hình plugin fat-JAR/shade giữ <code>Multi-Release: true</code> và luôn truyền <code>--multi-release 21</code> cho <code>jdeps</code>.</p></div>

<h3>🔍 Bên trong JVM &amp; JDK 21: mã nguồn và bytecode chứng minh cả bốn phiếu</h3>
<p>Đừng bao giờ tin bài blog truyền miệng khi bạn có thể đọc thẳng mã nguồn OpenJDK 21 và bytecode biên dịch ngay trên máy mình:</p>

<p><strong>1. Vì sao chọc vào <code>BigDecimal.intCompact</code> nguy hiểm gấp đôi (<code>ngu-canh/jdk-src/BigDecimal.java</code>, dòng 362–375):</strong> ngoài việc văng <code>InaccessibleObjectException</code> dưới đóng gói mạnh JEP 403, chính mã nguồn OpenJDK cho thấy <code>intCompact</code> chỉ là một tối ưu nội bộ giữ phần trị số thật tối đa 18 chữ số thập phân — với số lớn hơn, nó chứa hằng đánh dấu <code>INFLATED = Long.MIN_VALUE</code>! Mã dùng reflection chọc vào trường riêng tư vừa vỡ khi nâng JDK vừa dễ sai nghiệp vụ ở trường hợp biên:</p>
<pre><code class="language-java">// Trich tu JDK 21: ngu-canh/jdk-src/BigDecimal.java (dong 362-375)
static final long INFLATED = Long.MIN_VALUE;

/**
 * If the absolute value of the significand of this BigDecimal is
 * less than or equal to {@code Long.MAX_VALUE}, the value can be
 * compactly stored in this field and used in computations.
 */
private final transient long intCompact;

// All 18-digit base ten strings fit into a long; not all 19-digit
// strings will
private static final int MAX_COMPACT_DIGITS = 18;</code></pre>

<p><strong>2. Vì sao <code>Cleaner.register</code> rò rỉ nếu <code>action</code> bắt <code>this</code>, và vì sao gọi <code>clean()</code> hai lần vẫn an toàn (<code>ngu-canh/jdk-src/Cleaner.java</code>, dòng 221–239):</strong> bên trong <code>Cleaner.register(Object obj, Runnable action)</code>, OpenJDK bọc <code>obj</code> bằng <code>PhantomCleanableRef</code> (tham chiếu bóng ma — phantom reference) trong khi giữ một <em>tham chiếu mạnh</em> tới <code>action</code> trong danh sách nội bộ của bộ dọn. Nếu <code>action</code> giữ ngược tham chiếu mạnh tới <code>obj</code> (qua <code>this</code>), <code>obj</code> không bao giờ đạt trạng thái phantom-reachable để GC thu dọn! Trong khi đó, <code>Cleanable.clean()</code> đảm bảo tác vụ dọn chạy <em>tối đa một lần</em> bất kể <code>close()</code> bị gọi bao nhiêu lần:</p>
<pre><code class="language-java">// Trich tu JDK 21: ngu-canh/jdk-src/Cleaner.java (dong 221-239)
public Cleanable register(Object obj, Runnable action) {
    Objects.requireNonNull(obj, "obj");
    Objects.requireNonNull(action, "action");
    return new CleanerImpl.PhantomCleanableRef(obj, this, action);
}

public interface Cleanable {
    /**
     * Unregisters the cleanable and invokes the cleaning action.
     * The cleanable's cleaning action is invoked at most once
     * regardless of the number of calls to {@code clean}.
     */
    void clean();
}</code></pre>

<p><strong>3. Bằng chứng bytecode của đóng gói mạnh &amp; <code>ServiceLoader</code> trong <code>vn.ctcache.engine/module-info.class</code> của Mốc 7:</strong> soi thuộc tính <code>Module</code> bằng <code>javap -v</code>. Nhìn rõ <code>0 exports</code>, <code>0 opens</code>, cờ <code>ACC_TRANSITIVE</code> trên <code>vn.ctcache.spi</code> và <code>1 provides vn/ctcache/spi/KhoLuuTru with vn/ctcache/engine/internal/KhoLruTrongBoNho</code> — đây chính là siêu dữ liệu nhị phân mà JVM dùng để chặn đứng mọi nỗ lực reflection vào gói <code>vn.ctcache.engine.internal</code>:</p>
<pre><code class="language-bash">javap -v chay/jvc-7-4-lab/moc7-ctcache/build-mods/vn.ctcache.engine/module-info.class</code></pre>
<div class="out">Module:
  #6,0                                    // "vn.ctcache.engine"
  #0
  2                                       // requires
    #8,8000                                 // "java.base" ACC_MANDATED
    #10                                     // 21.0.9
    #11,20                                  // "vn.ctcache.spi" ACC_TRANSITIVE
    #0
  0                                       // exports
  0                                       // opens
  0                                       // uses
  1                                       // provides
    #13                                     // vn/ctcache/spi/KhoLuuTru with ... 1
      #15                                     // ... with vn/ctcache/engine/internal/KhoLruTrongBoNho</div>

<h3>📝 Thang chấm điểm (Rubric) — tổng 10 điểm</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách đạt trọn điểm</th></tr></thead><tbody>
<tr><td>Phiếu 1 — Phiên bản, Preview &amp; cờ JVM</td><td>2,0</td><td>Kiểm chứng <code>major 61.0</code>, <code>65.0</code> và Preview <code>65.65535</code> bằng <code>javap -v</code>, tái hiện <code>UnsupportedClassVersionError</code> cùng lỗi cờ bị gỡ (<code>UseConcMarkSweepGC</code>/<code>UseBiasedLocking</code>), chỉ ra bẫy <code>-XX:+IgnoreUnrecognizedVMOptions</code> và khởi động sạch bằng bộ cờ JDK 21 chuẩn.</td></tr>
<tr><td>Phiếu 2 — Đóng gói mạnh JPMS &amp; split package</td><td>2,0</td><td>Chứng minh <code>--add-exports</code> vẫn lỗi với <code>BigDecimal.intCompact</code> trong khi <code>--add-opens</code> qua được, sửa tận gốc bằng <code>unscaledValue()</code>/<code>scale()</code>, tái hiện và sửa sạch <code>LayerInstantiationException</code> trên gói trùng <code>vn.finledger.common</code>, giải thích đúng cơ chế automatic module.</td></tr>
<tr><td>Phiếu 3 — Kiểm toán tĩnh, Cleaner &amp; sẵn sàng JDK 25/26</td><td>2,0</td><td>Chạy <code>jdeprscan --for-removal</code> và <code>jdeps --jdk-internals</code>, chứng minh <code>Cleaner</code> bắt <code>this</code> rò rỉ (0 lần dọn) vs lớp <code>static final</code> + <code>AutoCloseable</code> dưới <code>--finalization=disabled</code>, và phân tích khác biệt reflection trường <code>final</code> giữa lớp thường vs <code>record</code>.</td></tr>
<tr><td>Phiếu 4 — Multi-Release JAR &amp; jdeps</td><td>2,0</td><td>Dựng MR-JAR 3 nhánh (8 / 17 / 21), tái hiện lỗi rơi nhánh về JDK 8 khi mất <code>Multi-Release: true</code>, và phân tích phụ thuộc chuẩn bằng <code>jdeps --multi-release 21</code>.</td></tr>
<tr><td>Mốc dự án 7 — CTCache đa module &amp; jlink</td><td>2,0</td><td>Tách CTCache thành 3 module JPMS nối bằng <code>ServiceLoader</code> và đóng gói mạnh, qua cổng <code>jdeprscan</code>/<code>jdeps</code> 0 cảnh báo dưới <code>--finalization=disabled -XX:-EnableDynamicAgentLoading</code>, dựng ảnh <code>jlink</code> chạy thật (~28 MB) và nộp <code>docs/dong-goi-va-nang-cap-jdk.md</code>.</td></tr>
</tbody></table>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li><strong>So sánh <code>exports ... to</code> (xuất có chọn lọc) với <code>ServiceLoader</code>:</strong> thêm module thứ tư <code>vn.ctcache.metrics</code> cần đọc số liệu loại bỏ LRU bên trong <code>vn.ctcache.engine</code> mà không để lộ ra <code>vn.ctcache.app</code>. So sánh việc viết <code>exports vn.ctcache.engine.metrics to vn.ctcache.metrics;</code> với việc định nghĩa hẳn một giao diện SPI sạch trong <code>vn.ctcache.spi</code>.</li>
<li><strong>Dựng module động cơ dạng Multi-Release ngay trong CTCache:</strong> biên dịch nhánh gốc JDK 17 cho <code>khoaMoiNhat()</code> (chép danh sách rồi gọi <code>Collections.reverse</code>) cùng nhánh <code>META-INF/versions/21/</code> dùng <code>SequencedMap.reversed()</code> vào chung một modular MR-JAR, rồi kiểm lại bằng <code>jdeps --multi-release 21</code>.</li>
<li><strong>Viết Dockerfile hai tầng (multi-stage) tối giản cho CTCache:</strong> tầng 1 dùng ảnh JDK 21 để biên dịch module và chạy <code>jlink</code>; tầng 2 chỉ chép <code>/opt/ctcache-image</code> sang ảnh nền Debian/Alpine gọn nhẹ, rồi so sánh định tính mức tiết kiệm dung lượng container so với ảnh JDK đầy đủ.</li>
</ul>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Sau khi tự chạy cả bốn phiếu trên máy và kiểm chứng dự đoán, hãy đối chiếu cách sửa chuẩn dưới đây (toàn bộ mã chạy được nằm trong <code>chay/jvc-7-4-lab/</code> và có thể chạy lại bằng <code>sh chay/jvc-7-4-lab/chay-phieu.sh</code>):</p>
<ul>
<li><strong>Sửa Phiếu 1:</strong> Không đưa bytecode biên dịch kèm <code>--enable-preview</code> (<code>minor 65535</code>) lên production — đợi API lên chính thức (như <code>ScopedValue</code> ở JDK 25 LTS, JEP 506). Xoá sạch cờ đã bị gỡ (<code>-XX:+UseConcMarkSweepGC</code>, <code>-XX:+UseBiasedLocking</code>), đổi <code>-XX:MaxRAMFraction</code> sang <code>-XX:MaxRAMPercentage</code>, không dùng <code>-XX:+IgnoreUnrecognizedVMOptions</code> để che lỗi, và chủ động chạy thử với <code>-XX:-EnableDynamicAgentLoading</code> (JEP 451).</li>
<li><strong>Sửa Phiếu 2:</strong> Nhớ rõ <code>exports</code> chỉ mở API <code>public</code>, còn reflection sâu (<code>setAccessible(true)</code>) đòi hỏi <code>opens</code>. Với mã ứng dụng của mình, hãy bỏ hẳn reflection (dùng <code>BigDecimal.unscaledValue()</code> + <code>scale()</code>); chỉ giữ <code>--add-opens</code> như khoản nợ kỹ thuật có phiếu theo dõi cho thư viện bên thứ ba chờ nâng bản. Xoá split package bằng cách dời lớp trùng sang gói riêng của module (<code>vn.finledger.audit.internal</code>), và khai báo <code>Automatic-Module-Name</code> trong manifest của JAR cũ.</li>
<li><strong>Sửa Phiếu 3:</strong> Cắm <code>jdeprscan --release 21 --for-removal</code>, <code>jdeps --jdk-internals</code> và <code>java --finalization=disabled</code> vào CI để <code>@SuppressWarnings("removal")</code> không thể che giấu rủi ro gỡ bỏ. Thay mọi <code>finalize()</code> bằng <code>AutoCloseable</code> + <code>Cleaner</code> dùng lớp <code>private static final</code> tuyệt đối không giữ <code>this</code>. Ngừng sửa trường <code>final</code> bằng reflection và ưu tiên <code>record</code> bất biến trước JEP 500 (JDK 26).</li>
<li><strong>Sửa Phiếu 4:</strong> Giữ chữ ký API công khai giống hệt nhau giữa mọi nhánh MR-JAR, cấu hình plugin fat-JAR/shade giữ nguyên dòng <code>Multi-Release: true</code> trong <code>META-INF/MANIFEST.MF</code>, và luôn truyền <code>--multi-release &lt;N&gt;</code> khi chạy <code>jdeps</code> trên MR-JAR.</li>
</ul>

<h3>🛠 Mốc dự án 7 — Đóng gói module JPMS, dựng runtime jlink 28 MB &amp; chạy sạch JDK 21 kèm danh sách kiểm lên JDK 25 cho CTCache</h3>
<p>Mốc này áp toàn bộ kiến thức Chương 7 vào đề tài cuối khoá bạn đã đăng ký ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-8-bat-dau-tai-day">Bài 0.8</a>. Qua tới <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-3-lab">Mốc 6</a>, CTCache đã là một hệ thống thực thụ có khoá bất biến, kho LRU tự viết, định tuyến bằng annotation, mạng NIO, lưu đĩa và thống kê Stream — nhưng mọi lớp vẫn nằm chung một classpath phẳng chạy trên thư mục JDK đầy đủ nặng 331 MB! Hôm nay bạn dựng ranh giới kiến trúc chặt chẽ bằng <strong>3 module JPMS</strong>, giấu kín tầng cài đặt sau <code>ServiceLoader</code> (bộ nạp dịch vụ chuẩn của JDK), quét sạch 0 cảnh báo deprecation/nội bộ trên JDK 21, thu gọn runtime xuống <strong>28 MB</strong> bằng <code>jlink</code>, và lập danh sách kiểm cụ thể để nâng mượt lên <strong>JDK 25 LTS</strong>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mốc 14 · Bảo vệ</span><span class="lz-v">Bảo vệ toàn bộ kiến trúc CTCache, bằng chứng số đo và các đánh đổi thiết kế</span></div>
<div class="lz-layer"><span class="lz-k">Mốc 8–13</span><span class="lz-v">Đa luồng an toàn + TTL + virtual thread, mẫu thiết kế trong JDK, chẩn đoán JFR/thread/heap, kể chuyện phỏng vấn</span></div>
<div class="lz-layer"><span class="lz-k">Mốc 7 · Hiện tại</span><span class="lz-v">3 module JPMS (<code>vn.ctcache.spi</code>, <code>vn.ctcache.engine</code>, <code>vn.ctcache.app</code>), tách bằng <code>ServiceLoader</code>, quét sạch 0 cảnh báo JDK 21 <code>jdeprscan</code>/<code>jdeps</code>, ảnh tự chứa <code>jlink</code> 28 MB &amp; danh sách kiểm nâng lên JDK 25</span></div>
<div class="lz-layer"><span class="lz-k">Mốc 4–6</span><span class="lz-v">Định tuyến <code>@Lenh</code> + <code>MethodHandle</code>, proxy đo đạc, máy chủ TCP NIO <code>Selector</code> + snapshot/AOF, thống kê Stream một lượt</span></div>
<div class="lz-layer"><span class="lz-k">Mốc 0–3</span><span class="lz-v">Khởi tạo repo, đo bộ nhớ đối tượng, khoá/giá trị bất biến, bảng băm tự viết &amp; bộ nhớ đệm LRU</span></div>
</div>

<h4>✅ Yêu cầu bắt buộc</h4>
<ol>
<li>Tách dự án của bạn thành tối thiểu <strong>3 module JPMS</strong> có <code>module-info.java</code>: module API/SPI (<code>vn.ctcache.spi</code> chỉ <code>exports</code> hợp đồng công khai và các <code>record</code> bất biến), module cài đặt (<code>vn.ctcache.engine</code> có <code>0 exports</code> và <code>0 opens</code>, chỉ phơi bày động cơ qua <code>provides ... with ...</code>), và module ứng dụng (<code>vn.ctcache.app</code> nạp SPI qua <code>uses ...</code> và <code>ServiceLoader</code>).</li>
<li>Kiểm chứng <strong>đóng gói mạnh lúc chạy</strong>: thử gọi <code>setAccessible(true)</code> từ <code>vn.ctcache.app</code> vào trường <code>private</code> trong <code>vn.ctcache.engine.internal</code> phải ném <code>InaccessibleObjectException</code>, và việc dọn tài nguyên phải dùng <code>AutoCloseable</code> + <code>Cleaner</code> tách lớp <code>static final</code> (không còn <code>finalize()</code>).</li>
<li>Vượt qua <strong>cổng kiểm toán nghiêm ngặt trên JDK 21</strong> (và chuẩn bị lên JDK 25): khởi động bằng <code>java --finalization=disabled -XX:-EnableDynamicAgentLoading --module-path ... -m ...</code> sạch 0 cảnh báo, và cả <code>jdeprscan --release 21 --for-removal</code> lẫn <code>jdeps --jdk-internals</code> đều trả 0 phát hiện. Lưu ý <code>jdeprscan --release 21</code> chỉ bắt các API bị gỡ tính tới JDK 21 — khi chuyển sang bộ công cụ JDK 25 (hoặc trên CI), bạn bắt buộc phải chạy lại <code>jdeprscan --release 25 --for-removal</code> để bắt các API bị đánh dấu gỡ ở JDK 22–25.</li>
<li>Chạy <code>jdeps --print-module-deps</code> cùng <code>jlink --suggest-providers</code> và dựng <strong>ảnh <code>jlink</code> tự chứa</strong> kèm launcher riêng (<code>--add-modules vn.ctcache.app,vn.ctcache.engine</code>, <code>--launcher ctcache=...</code>, <code>--strip-debug --no-man-pages --no-header-files --compress=zip-6</code>), chạy thử launcher, xác nhận đã loại bỏ <code>java.naming</code> và đo mức giảm dung lượng so với thư mục Full JDK.</li>
<li>Viết tài liệu bàn giao <code>docs/dong-goi-va-nang-cap-jdk.md</code> ghi rõ đồ thị module, output kiểm toán, số đo dung lượng <code>jlink</code> và danh sách kiểm tra nâng cấp JDK 21 → JDK 25 LTS (ghi rõ các bước phải chạy lại trên JDK 25).</li>
</ol>

<h4>⭐ Nâng cao (tuỳ chọn)</h4>
<ul><li>Thêm tệp workflow GitHub Actions chạy kiểm thử bản đóng gói module trên ma trận nhiều JDK (Temurin <code>21</code> và <code>25</code>), chạy <code>jdeprscan --release 25 --for-removal</code> ở nhánh JDK 25 kèm một job nghiêm ngặt bật <code>--finalization=disabled -XX:-EnableDynamicAgentLoading</code> để bắt lỗi ngay trên từng PR.</li></ul>

<h4>🧭 Mốc này nghĩa là gì với từng đề tài</h4>
<table><thead><tr><th>Đề tài</th><th>Ranh giới 3 module JPMS &amp; ServiceLoader</th><th>Ảnh jlink &amp; chạy sạch JDK 21 / danh sách kiểm lên 25</th></tr></thead><tbody>
<tr><td>CTCache (gốc)</td><td><code>vn.ctcache.spi</code> (<code>MucCache</code>, <code>KhoLuuTru</code>) · <code>vn.ctcache.engine</code> (LRU ẩn + <code>Cleaner</code>) · <code>vn.ctcache.app</code> (CLI/máy chủ)</td><td>Launcher <code>jlink</code> <code>bin/ctcache</code> (~28 MB, 5 module, không có <code>java.naming</code>), chạy sạch dưới <code>--finalization=disabled</code> trên JDK 21 + danh sách kiểm lên 25</td></tr>
<tr><td>Hàng đợi việc bền</td><td><code>spi</code> (<code>Job</code>, <code>JobStore</code>) · <code>wal</code> (hàng đợi ghi tệp ẩn + <code>Cleaner</code>) · <code>worker</code> (CLI/chạy việc)</td><td>Runtime <code>jlink</code> chỉ gồm <code>java.base</code> + <code>java.logging</code>; 0 cảnh báo JDK 21 <code>jdeprscan</code>/<code>jdeps</code></td></tr>
<tr><td>Bộ giới hạn tốc độ</td><td><code>spi</code> (<code>QuotaRule</code>, <code>RateLimiter</code>) · <code>bucket</code> (động cơ token-bucket ẩn) · <code>gateway</code> (máy chủ)</td><td>Ảnh <code>jlink</code> tối giản kiểm chứng dưới bộ cờ nghiêm ngặt JDK 21, không dùng <code>sun.misc.Unsafe</code> + danh sách kiểm lên 25</td></tr>
<tr><td>Máy chủ chat</td><td><code>spi</code> (<code>Message</code>, <code>RoomBroker</code>) · <code>broker</code> (bộ định tuyến phòng ẩn) · <code>server</code> (máy chủ NIO)</td><td>Launcher <code>jlink</code> tự chứa loại bỏ hết module JDK thừa (<code>java.desktop</code>, <code>java.naming</code>)</td></tr>
<tr><td>Công cụ phân tích log</td><td><code>spi</code> (<code>LogEvent</code>, <code>LogParser</code>) · <code>nginx</code> (bộ phân tích log nginx ẩn) · <code>cli</code> (trình chạy báo cáo)</td><td>Bộ nhị phân CLI gọn nhẹ từ <code>jlink</code> chép thẳng lên VPS mà không cần cài cả JDK đầy đủ</td></tr>
<tr><td>Tự chọn</td><td>Tối thiểu 3 module sạch (SPI + cài đặt ẩn qua <code>provides</code> + app nạp qua <code>uses</code>)</td><td>Cổng <code>jdeprscan</code>/<code>jdeps</code> 0 cảnh báo trên JDK 21, launcher <code>jlink</code> chạy thật và danh sách kiểm lên JDK 25</td></tr>
</tbody></table>

<h4>▶️ Đường ống biên dịch đa module &amp; jlink của Mốc 7</h4>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Biên dịch</span><span class="lz-t"><code>javac --release 21</code></span><span class="lz-d"><code>--module-source-path</code> biên dịch <code>vn.ctcache.spi</code>, <code>vn.ctcache.engine</code> và <code>vn.ctcache.app</code> kèm kiểm soát ranh giới lúc biên dịch.</span></div>
<div class="lz-step"><span class="lz-k">2. Đóng JAR</span><span class="lz-t"><code>jar --create</code></span><span class="lz-d">Đóng 3 modular JAR có gắn phiên bản vào <code>mlib/</code>, mỗi tệp mang sẵn <code>module-info.class</code>.</span></div>
<div class="lz-step"><span class="lz-k">3. Kiểm toán</span><span class="lz-t"><code>jdeprscan</code> + <code>jdeps</code></span><span class="lz-d">Chứng minh 0 API <code>forRemoval</code> ở JDK 21, 0 API nội bộ JDK, và trích ra chính xác module JDK cần (<code>java.base,java.logging</code>).</span></div>
<div class="lz-step"><span class="lz-k">4. Thu gọn</span><span class="lz-t"><code>jlink</code> → 28 MB</span><span class="lz-d">Ghép ảnh tự chứa 5 module kèm lệnh chạy <code>./bin/ctcache</code>, loại <code>java.naming</code> và thu gọn từ thư mục JDK đầy đủ 331 MB xuống 28 MB.</span></div>
</div>

<p>Các tệp mô tả module cốt lõi trong <code>chay/jvc-7-4-lab/moc7-ctcache/</code>:</p>
<pre><code class="language-java">// vn.ctcache.spi/module-info.java — chi xuat hop dong API cong khai
module vn.ctcache.spi {
    exports vn.ctcache.spi;
}

// vn.ctcache.engine/module-info.java — 0 exports, 0 opens! Chi mo qua ServiceLoader
module vn.ctcache.engine {
    requires transitive vn.ctcache.spi;
    provides vn.ctcache.spi.KhoLuuTru
        with vn.ctcache.engine.internal.KhoLruTrongBoNho;
}

// vn.ctcache.app/module-info.java — khong phu thuoc compile-time vao vn.ctcache.engine
module vn.ctcache.app {
    requires vn.ctcache.spi;
    requires java.logging;
    uses vn.ctcache.spi.KhoLuuTru;
}</code></pre>
<pre><code class="language-bash">sh chay/jvc-7-4-lab/chay-moc7.sh</code></pre>
<div class="out">--- 3a) Chay tren --module-path voi --finalization=disabled va -XX:-EnableDynamicAgentLoading ---
=== CTCache Moc 7: JPMS + jlink (chay sach JDK 21, checklist len 25) ===
Runtime JDK      : 21.0.9 (feature=21)
App module       : vn.ctcache.app
Boot layer size  : 48 modules
Provider nap qua ServiceLoader: CTCache-LRU-JPMS (module=vn.ctcache.engine)
GET session:u101 : Cường-FPTU
Tong so khoa     : 3
Khoa moi nhat    : [session:u101, order:ord9, rate:ip1]
Dong goi manh OK : InaccessibleObjectException (khong the setAccessible vao vn.ctcache.engine.internal)
Sau try-with-resources: kho.kichThuoc() = 0</div>

<p><strong>Vì sao lệnh <code>jlink</code> bắt buộc phải ghi rõ <code>--add-modules vn.ctcache.app,vn.ctcache.engine</code>:</strong> nhìn lại <code>vn.ctcache.app/module-info.java</code> — module <code>app</code> chỉ khai báo <code>requires vn.ctcache.spi</code> và <code>uses vn.ctcache.spi.KhoLuuTru</code>, hoàn toàn <em>không</em> <code>requires vn.ctcache.engine</code>! Tương tự, <code>jdeps --print-module-deps</code> chỉ quét tham chiếu tĩnh tới các module JDK nên chỉ in ra <code>java.base,java.logging</code>. Vì mặc định <code>jlink</code> <em>không</em> tự ràng buộc dịch vụ (service binding), nếu bạn chỉ truyền <code>--add-modules vn.ctcache.app</code> thì <code>vn.ctcache.engine</code> sẽ bị bỏ sót và launcher nổ lỗi lúc chạy khi <code>ServiceLoader</code> không tìm thấy provider. Hãy dùng <code>jlink --suggest-providers vn.ctcache.spi.KhoLuuTru</code> để dò ra module cung cấp dịch vụ; tránh bật bừa <code>--bind-services</code> khi cần ảnh gọn nhẹ vì cờ đó kéo theo mọi provider của toàn bộ module JDK liên quan làm phình dung lượng — ghi tường minh <code>vn.ctcache.app,vn.ctcache.engine</code> giữ ảnh ở mức tối thiểu:</p>
<pre><code class="language-bash">jlink --module-path "$JDK_HOME/jmods:$M/mlib" --add-modules vn.ctcache.app,vn.ctcache.engine --launcher ctcache=vn.ctcache.app/vn.ctcache.app.CtCacheApp --strip-debug --no-man-pages --no-header-files --compress=zip-6 --output "$M/ctcache-image"</code></pre>
<p>Xem tiếp kết quả cổng kiểm toán tĩnh (<code>05b-moc7-audit.txt</code>) và ảnh <code>jlink</code> tự chứa (<code>05c-moc7-jlink.txt</code>), đo trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi — dung lượng trên Linux Docker sẽ chênh nhẹ theo hệ điều hành/kiến trúc CPU):</p>
<div class="out">--- 4a) jdeprscan --release 21 --for-removal ---
Jar file chay/jvc-7-4-lab/moc7-ctcache/mlib/vn.ctcache.spi-1.0.jar:
Jar file chay/jvc-7-4-lab/moc7-ctcache/mlib/vn.ctcache.engine-1.0.jar:
Jar file chay/jvc-7-4-lab/moc7-ctcache/mlib/vn.ctcache.app-1.0.jar:
--- 4b) jdeps --jdk-internals ---
--- 4c) jdeps --print-module-deps (chi cac module JDK) ---
java.base,java.logging
…
--- 5-0) Goi y provider qua jlink --suggest-providers ---
Suggested providers:
  vn.ctcache.engine provides vn.ctcache.spi.KhoLuuTru used by vn.ctcache.app
--- 5a) Chay anh tu chua ./ctcache-image/bin/ctcache ---
=== CTCache Moc 7: JPMS + jlink (chay sach JDK 21, checklist len 25) ===
Runtime JDK      : 21.0.9 (feature=21)
App module       : vn.ctcache.app
Boot layer size  : 5 modules
Provider nap qua ServiceLoader: CTCache-LRU-JPMS (module=vn.ctcache.engine)
GET session:u101 : Cường-FPTU
Tong so khoa     : 3
Khoa moi nhat    : [session:u101, order:ord9, rate:ip1]
Dong goi manh OK : InaccessibleObjectException (khong the setAccessible vao vn.ctcache.engine.internal)
Sau try-with-resources: kho.kichThuoc() = 0
--- 5b) Danh sach module trong anh jlink ---
java.base@21.0.9
java.logging@21.0.9
vn.ctcache.app
vn.ctcache.engine
vn.ctcache.spi
--- 5c) Kiem chung khong co java.naming (giam be mat tan cong JNDI) ---
java.naming not found
--- 5d) So sanh dung luong thu muc Full JDK 21.0.9 vs CTCache jlink image ---
Full JDK 21.0.9 dir : 331M
CTCache jlink image : 28M</div>

<p>Hãy nhìn sự thay đổi trước và sau: trên thư mục Full JDK cục bộ (nơi <code>du -sh</code> trên thư mục JDK 21.0.9 của Homebrew đo được <strong>331M</strong> — lưu ý đây là thư mục JDK đầy đủ trên đĩa, không phải dung lượng ảnh Docker), chạy <code>-m vn.ctcache.app</code> phải nạp tới <strong>48 module</strong>; sau khi qua <code>jlink</code>, ảnh tự chứa <code>./ctcache-image/bin/ctcache</code> chỉ còn đúng <strong>5 module</strong> trong <strong>28M</strong>, cắt bỏ hẳn <code>java.naming</code> (giảm bề mặt tấn công JNDI như một lớp phòng thủ chiều sâu), chạy êm 0 cảnh báo với <code>--finalization=disabled -XX:-EnableDynamicAgentLoading</code>, và vượt qua cả <code>jdeprscan --release 21 --for-removal</code> lẫn <code>jdeps --jdk-internals</code> với 0 phát hiện!</p>

<h4>▶️ Danh sách kiểm nâng lên JDK 25 LTS — và so sánh ngắn với Node.js</h4>
<p>Vì máy soạn đang cài <strong>JDK 21.0.9</strong>, bài lab này kiểm chứng bộ mã chạy sạch trên JDK 21 chứ chưa chạy trực tiếp trên JDK 25. Cần nhớ <code>jdeprscan --release 21</code> <em>không</em> bắt được các API bị đánh dấu gỡ ở JDK 22–25 — nên trước khi chuyển production hay CI sang <strong>JDK 25 LTS</strong> (GA tháng 9/2025), bạn phải cài JDK 25, chạy toàn bộ bộ test trên đó và chạy lại <code>jdeprscan --release 25 --for-removal</code>. Bộ mã Mốc 7 đã dọn sẵn các rào cản tương thích lớn nhất (0 bytecode <code>--enable-preview</code>, 0 lời gọi <code>SecurityManager</code> cho JEP 486, 0 <code>finalize()</code> cho JEP 421, 0 lời gọi bộ nhớ <code>sun.misc.Unsafe</code> cho JEP 498, 0 reflection sửa trường <code>final</code> trước JEP 500 ở JDK 26, và 0 tự nạp agent động cho JEP 451). Khi lên JDK 25, hãy phân biệt rạch ròi thứ có sẵn tự động với thứ phải bật cờ hoặc viết mã: <strong><code>synchronized</code> hết ghim virtual thread (JEP 491, từ JDK 24)</strong> có hiệu lực tự động không cần sửa mã; <strong>Compact Object Headers (JEP 519)</strong> cần chủ động bật cờ sản phẩm (<code>-XX:+UseCompactObjectHeaders</code>); <strong>AOT class loading &amp; profiling (JEP 483/514/515)</strong> cần bước chạy huấn luyện để tạo và nạp bộ nhớ đệm AOT; còn <strong>Scoped Values (JEP 506)</strong> trở thành API chính thức để bạn có thể viết hoặc di trú mã sang dùng <code>ScopedValue</code> (thay <code>ThreadLocal</code>).</p>
<p>So sánh ngắn với <strong>Node.js</strong> (xem <a href="/courses/nodejs/learn?lessonSlug=nodejs-1-5-module">Node.js 1.5 Module</a> và <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-4-node">Đọc code cũ &amp; Refactor 7.4 Nâng cấp Node</a>): trường <code>"exports"</code> trong <code>package.json</code> của Node chặn gói ngoài import sâu vào tệp nội bộ khá giống chỉ thị <code>exports</code> của JPMS — nhưng JavaScript không có rào chắn runtime kiểu <code>opens</code> chống soi thuộc tính đối tượng và cũng không kiểm tra đồ thị gói tách đôi (split package) lúc khởi động. Về dung lượng triển khai, đội Node thường cắt gọn ảnh Docker bằng Alpine + multi-stage <code>npm prune --omit=dev</code> (hoặc Single Executable Application), còn đội Java dùng <code>jdeps --print-module-deps</code> + <code>jlink</code> trong Dockerfile nhiều tầng để thay bộ JDK đầy đủ (để đối chiếu, riêng thư mục JDK 21 trên máy macOS đã nặng 331 MB) bằng một runtime tuỳ chỉnh gọn hơn nhiều, chỉ chứa đúng các module JDK mà ứng dụng thật sự dùng (28 MB cho ảnh 5 module của CTCache).</p>

<h4>📄 Tài liệu bàn giao: <code>docs/dong-goi-va-nang-cap-jdk.md</code></h4>
<p>Commit một bản ghi chú vận hành gọn gàng trong repo dự án gồm năm mục: (1) sơ đồ phụ thuộc 3 module (giải thích vì sao <code>vn.ctcache.app</code> chỉ phụ thuộc <code>vn.ctcache.spi</code> và vì sao lệnh <code>jlink</code> phải ghi rõ <code>vn.ctcache.engine</code>); (2) lệnh và output thật của <code>jdeprscan --release 21 --for-removal</code> và <code>jdeps --jdk-internals</code> (0 cảnh báo trên JDK 21); (3) lệnh <code>jlink</code>, danh sách 5 module và bảng so sánh dung lượng thư mục trước/sau (<code>331M → 28M</code>); (4) danh sách kiểm tra nâng cấp JDK 21 → JDK 25 LTS (JEP 421, 451, 486, 491, 498, 500, 506, kèm bước bắt buộc chạy lại <code>jdeprscan --release 25 --for-removal</code> trên JDK 25); và (5) kế hoạch quay lui (rollback) nếu container gặp sai lệch runtime ngoài dự kiến.</p>

<div class="callout ok"><p><strong>🎯 Đạt khi (Mốc dự án 7)</strong></p><ul><li>Cả 3 module biên dịch sạch bằng <code>javac --release 21 --module-source-path</code> và chạy sạch trên JDK 21 dưới <code>--finalization=disabled -XX:-EnableDynamicAgentLoading</code>.</li><li><code>CtCacheApp</code> nạp được <code>KhoLruTrongBoNho</code> qua <code>ServiceLoader</code> và chứng minh ném <code>InaccessibleObjectException</code> khi thử reflection vào <code>vn.ctcache.engine.internal</code>.</li><li><code>jdeprscan --release 21 --for-removal</code> và <code>jdeps --jdk-internals</code> báo 0 cảnh báo/nội bộ trên cả 3 modular JAR (và danh sách kiểm của bạn ghi rõ bước chạy lại <code>jdeprscan --release 25 --for-removal</code> trên máy/CI có JDK 25).</li><li><code>./ctcache-image/bin/ctcache</code> chạy sạch từ thư mục <code>jlink</code> với <code>Boot layer size : 5 modules</code>, <code>java.naming not found</code> và số liệu giảm dung lượng ghi trong <code>docs/dong-goi-va-nang-cap-jdk.md</code>.</li></ul></div>

<h4>📤 Nộp bài</h4>
<ul>
<li>Link repository + commit/tag hoàn thành Mốc 7 (ví dụ <code>milestone-7</code>).</li>
<li>Output terminal chứng minh lượt chạy cờ nghiêm ngặt, cổng kiểm toán 0 cảnh báo, và lượt chạy launcher <code>./ctcache-image/bin/ctcache</code> kèm bảng đo <code>du -sh</code>.</li>
</ul>

<h3>💼 Ở công ty làm thế nào</h3>
<p>Quy trình ma trận CI nhiều JDK và kế hoạch nâng cấp tổng thể đã học chi tiết ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">Bài 7.3</a>; riêng ở khâu đóng gói Mốc 7, các đội vận hành giữ thêm hai nguyên tắc:</p>
<ul>
<li><strong>Quản lý mọi dòng <code>--add-opens</code> như ngoại lệ bảo mật:</strong> dù ứng dụng Spring Boot thường vẫn chạy dạng fat JAR trên classpath, mọi cờ <code>--add-opens</code> trong <code>Dockerfile</code> hay Helm chart đều phải gắn mã ticket và phiên bản thư viện mục tiêu để xoá bỏ khi nâng Hibernate, Netty hay Jackson — đồng thời CI phải chạy <code>jdeprscan --release 25</code> trên đúng ảnh JDK 25 trước ngày cắt chuyển.</li>
<li><strong>Phòng thủ chiều sâu bằng <code>jlink</code> song song vá thư viện nhanh:</strong> cắt bỏ module JDK thừa như <code>java.naming</code> (JNDI) hay <code>java.desktop</code> giúp gọn container và thu hẹp bề mặt tấn công, nhưng hãy nhớ <strong>Log4Shell (CVE-2021-44228, tháng 12/2021)</strong> và <strong>Equifax (CVE-2017-5638, Apache Struts, 2017)</strong>: bỏ module JDK chỉ là lớp phòng thủ chiều sâu, <em>không bao giờ</em> thay thế việc vá lỗ hổng thư viện kịp thời (Log4j 2.17.x đã vá Log4Shell ngay trên Java 8).</li>
</ul>

<div class="note-ct"><p><strong>Góc vận hành VPS thật (như chạy dịch vụ trên <code>cuongthai.com</code>):</strong> khi VPS của bạn có RAM và ổ đĩa vừa phải, phải gánh Docker chạy cùng PostgreSQL và nginx (xem <a href="/courses/spring-boot/learn?lessonSlug=sb-17-1-dockerfile-spring">Spring Boot 17.1 Dockerfile</a> và <a href="/courses/docker">Docker</a>), việc thay bộ JDK đầy đủ bên trong container (để dễ hình dung, riêng thư mục JDK 21 trên máy macOS đã nặng 331 MB khi đo bằng <code>du -sh</code>, chưa tính tầng hệ điều hành của ảnh Docker) bằng một custom JRE dựng qua multi-stage <code>jlink</code> chỉ chứa các module Spring Boot thật sự cần giúp tiết kiệm đáng kể dung lượng ổ đĩa và tầng cache ảnh, đồng thời cấu hình gọn sạch trên JDK 21 LTS với <code>-XX:MaxRAMPercentage=75.0</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Quên các provider nạp động qua <code>ServiceLoader</code> và module mã hoá TLS khi dựng ảnh <code>jlink</code> cho fat JAR Spring Boot thật.</strong> Vì <code>jdeps</code> là công cụ phân tích bytecode <em>tĩnh</em>, nó không nhìn thấy các nhà cung cấp dịch vụ nạp động lúc chạy (như <code>jdk.charsets</code> cho các bảng mã ngoài UTF-8, hay <code>jdk.crypto.ec</code> cho mã hoá đường cong elliptic HTTPS/TLS trên JDK ≤ 21 — lưu ý từ JDK 22 trở đi <code>jdk.crypto.ec</code> đã được gộp vào <code>java.base</code>). Luôn kiểm bằng <code>jlink --suggest-providers</code> (và chạy smoke test gọi HTTPS/DB/locale thật bên trong container <code>jlink</code>) trước khi đẩy lên production!</p></div>

<h3>🎤 Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Fresher] Một bạn trong đội nâng container Docker từ Java 8 lên JDK 21, gặp lỗi <code>Unrecognized VM option 'UseConcMarkSweepGC'</code> và đề nghị thêm <code>-XX:+IgnoreUnrecognizedVMOptions</code> để container khởi động được. Vì sao bạn phải từ chối PR đó?</strong><br/>
<em>Câu trả lời mẫu:</em> <code>-XX:+IgnoreUnrecognizedVMOptions</code> bảo HotSpot âm thầm bỏ qua <em>mọi</em> cờ <code>-XX</code> không nhận ra — bao gồm cả lỗi gõ nhầm trên cờ bộ nhớ/GC quan trọng như <code>-XX:MaxRAMPercentge=75.0</code>. Thay vì dọn script khởi động, nó che giấu sai lệch cấu hình và làm dịch vụ lặng lẽ chạy với mặc định (chỉ 25% RAM heap). Cách đúng là xoá cờ đã gỡ (CMS bị gỡ ở JDK 14 theo JEP 363; Biased Locking đã hết hạn ở JDK 21 sau JEP 374), chọn G1/ZGC rõ ràng và đổi <code>MaxRAMFraction</code> sang <code>MaxRAMPercentage</code>.<br/>
<em>Câu hỏi đào sâu "vì sao":</em> Vì sao <code>-XX:MaxRAMFraction=2</code> vẫn chạy được trên JDK 21 còn <code>-XX:+UseBiasedLocking</code> lại làm chết JVM lúc khởi động? (HotSpot loại bỏ cờ qua 4 giai đoạn: Active → Deprecated → Obsolete → Expired/Removed: <code>MaxRAMFraction</code> đang ở Deprecated nên cảnh báo rồi vẫn áp dụng, còn <code>UseBiasedLocking</code> và <code>UseConcMarkSweepGC</code> đã sang Expired/Removed nên chặn khởi tạo JVM.)<br/>
<em>Lỗi hay gặp:</em> Tưởng <code>-XX:+IgnoreUnrecognizedVMOptions</code> chỉ bỏ qua cờ của JDK cũ chứ không nuốt luôn lỗi chính tả của cờ mới.</li>

<li><strong>[1–2 năm] Trên JDK 21, một bộ tuần tự hoá cũ nổ <code>InaccessibleObjectException</code> khi gọi <code>setAccessible(true)</code> vào <code>BigDecimal.intCompact</code>. Vì sao thêm <code>--add-exports java.base/java.math=ALL-UNNAMED</code> KHÔNG sửa được lỗi, và cách sửa chuẩn là gì?</strong><br/>
<em>Câu trả lời mẫu:</em> <code>exports</code> (và <code>--add-exports</code>) chỉ cấp quyền truy cập lúc biên dịch và lúc chạy cho các kiểu/thành viên <code>public</code> — mà <code>java.math</code> vốn đã được <code>java.base</code> export sẵn rồi. Gọi <code>setAccessible(true)</code> vào trường <code>private</code> cần quyền reflection sâu do <code>opens</code> kiểm soát (<code>--add-opens java.base/java.math=ALL-UNNAMED</code>). Tuy nhiên <code>--add-opens</code> chỉ là giải pháp tạm cho thư viện bên thứ ba; với mã của chính mình, cách sửa tận gốc là dùng API công khai (<code>unscaledValue()</code> và <code>scale()</code>), vừa bỏ được cờ JVM vừa tránh giá trị đánh dấu nội bộ <code>INFLATED = Long.MIN_VALUE</code> với số trên 18 chữ số.<br/>
<em>Câu hỏi đào sâu "vì sao":</em> Vì sao cờ <code>--illegal-access=permit</code> không còn tác dụng sau JDK 16? (JEP 396 đổi mặc định sang chặn ở JDK 16, và JEP 403 gỡ hoàn toàn <code>--illegal-access</code> ở JDK 17 — truyền cờ này trên JDK 21 chỉ in cảnh báo bỏ qua và vẫn nổ <code>InaccessibleObjectException</code>.)<br/>
<em>Lỗi hay gặp:</em> Nhầm giữa <code>--add-exports</code> và <code>--add-opens</code>, hoặc để <code>--add-opens</code> vĩnh viễn cho chính mã ứng dụng thay vì thay bằng API công khai.</li>

<li><strong>[1–2 năm] Đội bạn chuyển một lớp giữ tài nguyên từ <code>finalize()</code> sang <code>java.lang.ref.Cleaner</code>, nhưng RAM vẫn tăng dần và hàm dọn không bao giờ chạy trừ khi gọi <code>close()</code> bằng tay. Bạn sẽ kiểm lỗi nào đầu tiên?</strong><br/>
<em>Câu trả lời mẫu:</em> Kiểm xem <code>Runnable</code> truyền vào <code>Cleaner.register(this, action)</code> có vô tình giữ tham chiếu mạnh tới <code>this</code> hay không — do dùng lambda đọc trường/hàm thực thể (như <code>this.ma</code>) hoặc dùng lớp lồng không phải <code>static</code>. Vì <code>CleanerImpl</code> giữ tham chiếu mạnh tới <code>Runnable</code>, nếu <code>action</code> bắt <code>this</code> sẽ tạo thành vòng giữ mạnh khiến đối tượng không bao giờ đạt trạng thái phantom-reachable để GC thu dọn. Cách sửa là đưa phần tay nắm tài nguyên thô vào một <code>private static final class</code> cài <code>Runnable</code>, đồng thời vẫn cài <code>AutoCloseable</code> để đóng xác định.<br/>
<em>Câu hỏi đào sâu "vì sao":</em> Nếu <code>close()</code> gọi <code>cleanable.clean()</code> hai lần (một lần bằng tay và một lần khi thoát <code>try-with-resources</code>), tài nguyên có bị đóng hai lần không? (Không — <code>Cleaner.Cleanable.clean()</code> huỷ đăng ký một cách nguyên tử và đảm bảo hàm dọn chỉ chạy tối đa một lần.)<br/>
<em>Lỗi hay gặp:</em> Hiểu nhầm rằng có <code>Cleaner</code> rồi thì bỏ luôn <code>try-with-resources</code> — <code>Cleaner</code> chỉ là lưới an toàn dự phòng, không bao giờ thay thế <code>AutoCloseable.close()</code>.</li>

<li><strong>[3–4 năm] Bạn phụ trách một thư viện dùng chung phát hành dạng Multi-Release JAR (nhánh JDK 8 gốc + 17 + 21) và đồng thời dẫn dắt kế hoạch nâng cấp JDK 21 → JDK 25 LTS của công ty. Hãy nêu ba bẫy âm thầm bạn sẽ cài cổng kiểm trong CI trước khi ký duyệt.</strong><br/>
<em>Câu trả lời mẫu:</em> Thứ nhất, kiểm chứng mọi bước đóng fat-JAR/shade ở dịch vụ tiêu thụ phải giữ nguyên dòng <code>Multi-Release: true</code> trong <code>META-INF/MANIFEST.MF</code> — mất dòng này là JDK 21/25 âm thầm rơi về nhánh Java 8 không một lời báo lỗi — và chạy <code>jdeps --multi-release 21</code> để quét đúng nhánh. Thứ hai, thêm job CI nghiêm ngặt kết hợp <code>jdeprscan --for-removal</code>, <code>jdeps --jdk-internals</code>, <code>java --finalization=disabled</code> và <code>-XX:-EnableDynamicAgentLoading</code> để <code>@SuppressWarnings("removal")</code> hay các agent động (Mockito/APM) không làm vỡ bất ngờ theo lộ trình Integrity by Default (JEP 451, JEP 486 vô hiệu hoá Security Manager ở 24, JEP 498 cảnh báo <code>sun.misc.Unsafe</code> ở 24, và JEP 500 cảnh báo sửa trường <code>final</code> ở 26). Thứ ba, cấm tuyệt đối bytecode <code>--enable-preview</code> (<code>minor 65535</code>) trong bản phát hành để không bị khoá chặt vào một bản JDK duy nhất hoặc gặp API preview bị rút.<br/>
<em>Câu hỏi đào sâu "vì sao":</em> Với ảnh <code>jlink</code> của dịch vụ, vì sao <code>jdeps --print-module-deps</code> đã chạy xanh mà lên staging vẫn lỗi kết nối HTTPS hoặc bảng mã? (Vì <code>jdeps</code> chỉ phân tích tham chiếu bytecode tĩnh nên không thấy các provider nạp động qua <code>ServiceLoader</code>; cần kiểm bằng smoke test thật cùng <code>jlink --suggest-providers</code> / <code>--bind-services</code>.)<br/>
<em>Lỗi hay gặp:</em> Chỉ thấy unit test biên dịch <code>javac --release 21</code> xanh rồi kết luận đã sẵn sàng lên production mà bỏ qua cờ runtime, manifest đóng gói và cổng kiểm Integrity by Default.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>sh chay/jvc-7-4-lab/chay-phieu.sh</code> và <code>sh chay/jvc-7-4-lab/chay-moc7.sh</code> trên máy có JDK 21 và đọc từng tệp báo cáo <code>.txt</code> sinh ra trong <code>chay/jvc-7-4-lab/</code>.</li>
<li>Mở <code>chay/jvc-7-4-lab/03b-phieu3-cleaner-va-integrity.java</code>, sửa lớp <code>PhienCleanerBatThis</code> bằng cách chép <code>String maCopy = this.ma;</code> sang biến cục bộ (hoặc tách lớp <code>static final</code>) rồi chạy lại với <code>java --finalization=disabled</code> để kiểm chứng bộ đếm nhảy từ <code>0</code> lên <code>1</code>.</li>
<li>Mở <code>chay/jvc-7-4-lab/moc7-ctcache/src/vn.ctcache.app/vn/ctcache/app/CtCacheApp.java</code>, thử thêm dòng <code>import vn.ctcache.engine.internal.KhoLruTrongBoNho;</code> rồi chạy <code>sh chay/jvc-7-4-lab/chay-moc7.sh</code> để tận mắt thấy <code>javac</code> chặn đứng ngay lúc biên dịch, sau đó hoàn tác lại.</li>
<li>Hoàn thiện tài liệu <code>docs/dong-goi-va-nang-cap-jdk.md</code> trong repo dự án của bạn, rồi tự kiểm toàn Chương 7 ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-5-quiz">Kiểm tra Chương 7</a> trước khi bước sang phần Đa luồng ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-1-thread-vong-doi">Bài 8.1</a>.</li>
</ol>
<p><strong>Đạt khi:</strong> Toàn bộ bốn phiếu chạy ra output khớp dự đoán trên máy bạn, bản sửa <code>Cleaner</code> chạy được dưới <code>--finalization=disabled</code>, <code>jdeprscan</code>/<code>jdeps</code> báo 0 cảnh báo trên 3 JAR của Mốc 7, lệnh <code>./chay/jvc-7-4-lab/moc7-ctcache/ctcache-image/bin/ctcache</code> in <code>Boot layer size : 5 modules</code> cùng <code>java.naming not found</code>, và bạn đã hoàn tất <code>docs/dong-goi-va-nang-cap-jdk.md</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Preview classfile (classfile xem trước 65.65535)</span><span class="v">Số phiên bản phụ theo JEP 12 đóng dấu lên bytecode có sử dụng thật tính năng hoặc API preview khi biên dịch với <code>--enable-preview</code>, khoá chặt lớp vào đúng một bản JDK và đòi hỏi <code>--enable-preview</code> khi chạy.</span></div>
<div class="kv"><span class="k">Flag lifecycle (vòng đời cờ JVM: Deprecated → Obsolete → Expired)</span><span class="v">Lộ trình gỡ cờ của HotSpot: Deprecated cảnh báo và vẫn chạy, Obsolete cảnh báo và bỏ qua, Expired/Removed chặn khởi động JVM.</span></div>
<div class="kv"><span class="k">exports vs opens (xuất công khai vs mở cho reflection)</span><span class="v">Hai chỉ thị JPMS: <code>exports</code> mở API <code>public</code> lúc biên dịch và chạy, còn <code>opens</code> cấp quyền reflection sâu (<code>setAccessible(true)</code>) lúc chạy.</span></div>
<div class="kv"><span class="k">Split package (gói tách đôi)</span><span class="v">Hai module có tên cùng chứa các lớp thuộc chung một tên gói — bị che giấu trên <code>-cp</code> nhưng bị chặn bằng <code>LayerInstantiationException</code> trên <code>--module-path</code>.</span></div>
<div class="kv"><span class="k">Automatic module (module tự động)</span><span class="v">Tệp JAR cũ chưa có <code>module-info.java</code> khi đặt lên <code>--module-path</code>; tên module lấy từ <code>Automatic-Module-Name</code> (nên dùng) hoặc suy từ tên tệp (dễ gãy).</span></div>
<div class="kv"><span class="k">Cleaner &amp; --finalization=disabled (bộ dọn thay thế finalize)</span><span class="v"><code>java.lang.ref.Cleaner</code> thay thế <code>finalize()</code> bị đánh dấu gỡ bỏ (JEP 421) bằng tác vụ phantom-reachable tuyệt đối không được bắt <code>this</code>.</span></div>
<div class="kv"><span class="k">Multi-Release JAR (JAR đa phiên bản — JEP 238)</span><span class="v">Tệp JAR có <code>Multi-Release: true</code> trong <code>MANIFEST.MF</code> và thư mục <code>META-INF/versions/&lt;N&gt;/</code> để JDK đời mới tự nạp nhánh bytecode phù hợp.</span></div>
<div class="kv"><span class="k">jlink custom runtime (runtime tuỳ chỉnh bằng jlink — JEP 282)</span><span class="v">Công cụ của JDK ghép đúng các module JDK và module ứng dụng cần thiết thành một ảnh chạy tự chứa nhỏ gọn kèm trình khởi chạy riêng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Không bao giờ đưa bytecode <code>--enable-preview</code> (<code>minor 65535</code>) lên production và không dùng <code>-XX:+IgnoreUnrecognizedVMOptions</code> để che cờ <code>-XX</code> đã gỡ — hãy dọn sạch cờ cũ và kiểm thử chủ động với <code>-XX:-EnableDynamicAgentLoading</code>.</li>
<li>Đóng gói mạnh (JEP 396/403) tách bạch <code>exports</code> (API công khai) khỏi <code>opens</code> (reflection sâu); hãy sửa mã của mình sang API công khai như <code>BigDecimal.unscaledValue()</code> và xoá sạch gói tách đôi trước khi lên <code>--module-path</code>.</li>
<li>Cắm <code>jdeprscan --for-removal</code>, <code>jdeps --jdk-internals</code> và <code>--finalization=disabled</code> vào CI để <code>@SuppressWarnings</code> không giấu được rủi ro gỡ bỏ, và luôn tách trạng thái <code>Cleaner</code> vào lớp <code>static final</code> đi kèm <code>AutoCloseable</code>.</li>
<li>Giữ nguyên <code>Multi-Release: true</code> khi đóng fat JAR để JDK 21/25 không âm thầm rơi về nhánh Java 8, và luôn truyền <code>--multi-release &lt;N&gt;</code> khi quét MR-JAR bằng <code>jdeps</code>.</li>
<li>Hoàn thành Mốc dự án 7, CTCache đã được đóng gói mạnh thành 3 module JPMS nối qua <code>ServiceLoader</code>, sạch 0 cảnh báo kiểm toán tĩnh, chạy độc lập trong ảnh <code>jlink</code> 28 MB không chứa <code>java.naming</code> — sẵn sàng cho <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-5-quiz">Kiểm tra Chương 7</a> và <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-1-thread-vong-doi">Chương 8</a>.</li>
</ul>

<a class="link-card" href="https://openjdk.org/projects/jdk/21/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">OpenJDK — Dự án JDK 21 &amp; danh sách JEP</span><span class="lc-sub">Danh sách chính thức toàn bộ JEP trong JDK 21, gồm JEP 431 (Sequenced Collections), JEP 446 (Scoped Values preview) và JEP 451 (cấm nạp agent động).</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/261" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">OpenJDK JEP 261 — Hệ thống Module (JPMS)</span><span class="lc-sub">Đặc tả chính thức cho <code>module-info</code>, <code>--module-path</code>, automatic module, split package, <code>--add-exports</code> và <code>--add-opens</code>.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/403" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">OpenJDK JEP 403 — Đóng gói mạnh nội bộ JDK</span><span class="lc-sub">Lý do cờ <code>--illegal-access</code> bị gỡ ở JDK 17 và cách đóng gói mạnh bảo vệ các gói nội bộ của JDK.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/282" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">OpenJDK JEP 282 — jlink: Trình liên kết Java</span><span class="lc-sub">Cách <code>jlink</code> ghép các modular JAR và JMOD của JDK thành ảnh runtime tối giản kèm trình khởi chạy riêng.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/421" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">OpenJDK JEP 421 — Đánh dấu gỡ bỏ Finalization</span><span class="lc-sub">Vì sao <code>finalize()</code> sắp bị gỡ, cách kiểm thử với <code>--finalization=disabled</code> và cách di trú an toàn sang <code>AutoCloseable</code> + <code>Cleaner</code>.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.5 — Chapter 7 quiz|||7.5 — Kiểm tra Chương 7",
      slug: "jvc-7-5-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống về vòng đời LTS và đường băng Preview/Incubator/Experimental (JDK 8–27), SequencedMap/Helpful NPE, module-info (exports vs opens), split package và automatic module, đóng gói mạnh (--add-opens) và jlink/ServiceLoader, cờ HotSpot khi nâng cấp, jdeprscan/Security Manager/Cleaner, cùng Integrity by Default (JEP 500) và Multi-Release JAR.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.5 · Quiz</span>
<h2>Eight questions: can you navigate Java 8 → 27 releases, JPMS modules, strong encapsulation and runtime upgrades without breaking production?</h2>
<p class="lead">Chapter 7 zoomed out from single classes to the whole platform: how the 6-month cadence and LTS releases work from JDK 8 to JDK 27, how Preview (JEP 12), Incubator (JEP 11) and Experimental options stamp bytecode and gate startup, how JPMS enforces <code>exports</code> vs <code>opens</code>, split packages, automatic modules, strong encapsulation (JEP 396/403) and <code>jlink</code> custom runtimes, and what actually breaks at runtime when upgrading Java 8 → 17 → 21 → 25+ (HotSpot flag lifecycle, <code>jdeprscan</code>, Security Manager, <code>Cleaner</code> vs <code>finalize()</code>, Integrity by Default and Multi-Release JARs). These eight scenario questions follow the chapter order (7.1, 7.2, 7.3 and lab 7.4): read each setup, pick your answer, then verify against the real JDK 21 output.</p>
<div class="callout ok"><p>↪ Already covered at the basics/migration-script level in <a href="/courses/spring-boot/learn?lessonSlug=sb-1-1-record-var">Spring Boot 1.1</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-1-2-pattern-matching">1.2</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-2-5-virtual-threads">2.5</a>, <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs3-on">PRO192 CS.3</a> and <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-1-java-8-17">Legacy Code 7.1</a> / <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-2-spring-boot-3">7.2</a> / <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-3-openrewrite">7.3</a>: basic syntax of <code>record</code>/<code>sealed</code>/virtual threads, moving Java 8 → 17 and Spring Boot 2 → 3 (<code>javax</code> → <code>jakarta</code>) and OpenRewrite recipes. This quiz focuses strictly on the JVM-level release mechanics, JPMS internals, <code>jlink</code>, HotSpot runtime flags, <code>Cleaner</code>/Integrity by Default and MR-JAR traps built in Chapter 7.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can compute class file <code>major_version = 44 + N</code>, explain why JDK 17+ <code>javac --enable-preview</code> only stamps <code>minor 65535</code> on classes actually using preview features, and separate Preview (JEP 12) from Incubator (JEP 11, <code>minor 0</code>) and Experimental VM flags (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-1-tung-phien-ban">lesson 7.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-4-lab">lab 7.4</a>).</li>
<li>I can predict live-view mutations on <code>SequencedMap.reversed()</code> (JEP 431), read Helpful NPE messages (JEP 358), and accurately state the status of post-21 JEPs (JEP 430 withdrawn, JEP 491 in JDK 24, JEP 506 in JDK 25, JEP 519/534, and Structured Concurrency still Preview through JDK 27) (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-1-tung-phien-ban">lesson 7.1</a>).</li>
<li>I can distinguish <code>exports</code> from <code>opens</code> in <code>module-info.java</code>, explain why a <code>public</code> class in a non-exported package is inaccessible, and inspect <code>ACC_MODULE (0x8000)</code> / <code>super_class: #0</code> in <code>module-info.class</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">lesson 7.2</a>).</li>
<li>I can diagnose split packages (allowed on <code>-cp</code> in the unnamed module, fatal <code>LayerInstantiationException</code> at boot layer on <code>--module-path</code>), derive an automatic module name from a legacy JAR filename, and explain why <code>--illegal-access=permit</code> and <code>--add-exports</code> do NOT unlock deep reflection (only <code>--add-opens</code> does) (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">lesson 7.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-4-lab">lab 7.4</a>).</li>
<li>I know why <code>jdeps --print-module-deps</code> and <code>jlink --add-modules</code> miss <code>ServiceLoader</code> providers unless added explicitly via <code>jlink --suggest-providers</code> (or <code>--bind-services</code>), and how HotSpot flag lifecycles turn removed flags (<code>UseConcMarkSweepGC</code>, <code>UseBiasedLocking</code>) into startup crashes while <code>-XX:+IgnoreUnrecognizedVMOptions</code> hides them silently (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">7.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">7.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-4-lab">7.4</a>).</li>
<li>I can audit removal-targeted APIs with <code>jdeprscan --release 21 --for-removal</code> (even under <code>@SuppressWarnings("removal")</code>), replace <code>finalize()</code> safely with a non-capturing <code>Cleaner</code> + <code>AutoCloseable</code> (so objects become phantom-reachable), distinguish <code>final</code> mutation on ordinary classes vs trusted final <code>record</code> fields (Integrity by Default / JEP 500), and spot a broken Multi-Release fat JAR (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">lesson 7.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-4-lab">lab 7.4</a>).</li>
</ul>
<div class="kv-grid">
<div class="kv"><span class="k">Unnamed module</span><span class="v">The catch-all module (<code>getModule().isNamed() == false</code>) that holds every class loaded from the traditional <code>-cp</code> classpath (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">lesson 7.2</a>).</span></div>
<div class="kv"><span class="k">Boot layer</span><span class="v">The root <code>ModuleLayer</code> created by the JVM at startup containing JDK modules plus your <code>--module-path</code> modules (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">lesson 7.2</a>).</span></div>
<div class="kv"><span class="k">Phantom-reachable</span><span class="v">The GC state where an object has no strong, soft, or weak references left and has already been finalized — the exact moment <code>Cleaner</code> can run its cleanup action (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">lesson 7.3</a>).</span></div>
<div class="kv"><span class="k">Integrity by Default</span><span class="v">OpenJDK's long-term policy that unsafe operations (deep reflection, dynamic agents, JNI, <code>Unsafe</code>, mutating <code>final</code>) are restricted by default unless explicitly opted in at startup (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">lesson 7.3</a>).</span></div>
<div class="kv"><span class="k">Trusted final</span><span class="v">A <code>final</code> field (such as every <code>record</code> component since JDK 16) that the JVM forbids reflection from mutating, allowing JIT compilers to treat its value as a true constant (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">lesson 7.3</a>).</span></div>
</div>
<p>Time limit 12 minutes, 8 questions, 1 point each. Aim for 7/8; if you score 6 or less, reopen the lesson cited in each missed explanation, re-run the matching verification command in <code>chay/jvc-7-5-quiz/</code>, and check every line of output.</p>
<h3>Which question tests which lesson</h3>
<table>
<thead><tr><th>Question</th><th>Lesson</th><th>Topic</th></tr></thead>
<tbody>
<tr><td>1</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-1-tung-phien-ban">7.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-4-lab">7.4</a></td><td><code>major_version = 44 + N</code>, Preview (JEP 12, <code>minor 65535</code> only when used), Incubator (JEP 11, <code>minor 0</code>), Experimental VM flags</td></tr>
<tr><td>2</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-1-tung-phien-ban">7.1</a></td><td>JDK 21 runtime (<code>Runtime.version()</code>, UTF-8 JEP 400, <code>SequencedMap.reversed()</code> live view, Helpful NPE JEP 358) &amp; JDK 8–27 JEP map</td></tr>
<tr><td>3</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">7.2</a></td><td><code>module-info.java</code>: <code>exports</code> vs <code>opens</code>, sealed internal <code>public</code> class, <code>ACC_MODULE (0x8000)</code> and <code>super_class: #0</code></td></tr>
<tr><td>4</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">7.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-4-lab">7.4</a></td><td>Classpath (unnamed module) vs Module Path split package (<code>LayerInstantiationException</code>) and filename-derived automatic modules</td></tr>
<tr><td>5</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">7.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-4-lab">7.4</a></td><td>Strong Encapsulation JEP 396/403 (<code>--illegal-access</code> removed, <code>--add-exports</code> vs <code>--add-opens</code>) &amp; <code>jdeps</code>/<code>jlink</code> omitting <code>ServiceLoader</code> providers</td></tr>
<tr><td>6</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">7.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-4-lab">7.4</a></td><td>HotSpot flag lifecycle (CMS &amp; BiasedLocking exit 1, <code>MaxRAMFraction</code> deprecated, <code>IgnoreUnrecognizedVMOptions</code> trap, JEP 474/490 <code>ZGenerational</code>)</td></tr>
<tr><td>7</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">7.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-4-lab">7.4</a></td><td><code>jdeprscan --for-removal</code> vs <code>@SuppressWarnings</code>, <code>Thread.stop()</code> &amp; Security Manager, <code>--finalization=disabled</code> &amp; <code>Cleaner</code> capturing <code>this</code></td></tr>
<tr><td>8</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">7.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-4-lab">7.4</a></td><td>Integrity by Default (<code>final</code> on ordinary class vs <code>record</code>, JEP 500), Multi-Release JAR (JEP 238) lost manifest trap, <code>javax.*</code> SE vs Jakarta EE</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — the two most-missed questions: assuming <code>--add-exports</code> opens private fields or <code>jlink</code> auto-bundles <code>ServiceLoader</code> providers (Q5), and hiding removed JVM flags with <code>-XX:+IgnoreUnrecognizedVMOptions</code> (Q6).</strong> Think of JPMS encapsulation like a shop window versus a back-office key: <code>exports</code> lets outsiders see products on display (compile-time <code>public</code> types), whereas <code>opens</code> hands over the back-office key for deep reflection (<code>setAccessible(true)</code>). Passing <code>--add-exports java.base/java.util=ALL-UNNAMED</code> on JDK 21 changes nothing because <code>java.base</code> already exports <code>java.util</code> — only <code>--add-opens</code> unlocks <code>UUID.mostSigBits</code>, and the real fix is calling the public API <code>id.getMostSignificantBits()</code>. Meanwhile, <code>jdeps</code> reads static bytecode references only, so when <code>quiz.cli</code> uses <code>ServiceLoader</code> without statically importing <code>quiz.impl</code>, <code>jlink --add-modules quiz.cli</code> silently builds a working runtime with ZERO providers loaded unless you inspect <code>jlink --suggest-providers</code> and add <code>quiz.impl</code> explicitly. In question 6, slapping <code>-XX:+IgnoreUnrecognizedVMOptions</code> onto a Docker entrypoint is like unplugging the car's check-engine light: the container exits 0, silently drops <code>-XX:+UseConcMarkSweepGC</code> (and any future typo like <code>-XX:MaxRAMPercentge=75.0</code>), and runs on defaults (<code>UseG1GC=true</code>, <code>MaxRAMPercentage=25.0</code>). How to avoid both: audit every flag and reflection call explicitly, never ship <code>-XX:+IgnoreUnrecognizedVMOptions</code>, and run an integration smoke test inside every <code>jlink</code> image.</p></div>
<h3>The chapter in one line</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lesson 7.1</span><span class="lz-t">Java 8 → 27 releases</span><span class="lz-d">6-month cadence, LTS 8/11/17/21/25, JEP map to 27, Preview/Incubator/Experimental, JDK vendors and reading JEPs.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 7.2</span><span class="lz-t">JPMS module system</span><span class="lz-d"><code>module-info</code> (<code>requires</code>/<code>exports</code>/<code>opens</code>/<code>uses</code>), split packages, automatic modules, JEP 396/403, <code>jdeps</code> and <code>jlink</code>.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 7.3</span><span class="lz-t">Upgrading real projects</span><span class="lz-d">Runtime flag lifecycle, <code>jdeprscan</code>, Security Manager &amp; Finalization vs <code>Cleaner</code>, Integrity by Default, MR-JAR and 6-phase CI plan.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 7.4</span><span class="lz-t">Lab &amp; CTCache Milestone 7</span><span class="lz-d">Four FinLedger Pay upgrade tickets plus modularizing CTCache (<code>vn.ctcache.*</code>) into a 28 MB 5-module <code>jlink</code> runtime.</span></div>
</div>
<div class="callout warn">
<p><strong>Beyond the 8 questions — other core Chapter 7 topics to review:</strong></p>
<ul>
<li><strong>JDK vendors, licenses &amp; security lessons (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-1-tung-phien-ban">7.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">7.3</a>):</strong> Eclipse Temurin, Amazon Corretto, Azul Zulu, Microsoft Build of OpenJDK and Oracle JDK all build from OpenJDK, and each vendor decides its own LTS support window. Remember the two real-world security lessons accurately: Equifax 2017 (Apache Struts <code>CVE-2017-5638</code>) and Log4Shell (<code>CVE-2021-44228</code>, Dec 2021) were library-patching failures (Log4j 2.17.x patched Java 8 without forcing a JDK upgrade); stripping <code>java.naming</code> via <code>jlink</code> and upgrading JDK LTS are defense-in-depth layers, never substitutes for automated dependency patching.</li>
<li><strong>Java 8 → 17 startup killers &amp; <code>jdk.unsupported</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">7.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">7.3</a>):</strong> old scripts using <code>-Djava.endorsed.dirs</code>, <code>-Djava.ext.dirs</code>, <code>-Xbootclasspath/p</code>, or paths to <code>rt.jar</code>/<code>tools.jar</code> fail on JDK 17/21, and <code>TLSv1</code>/<code>TLSv1.1</code> are disabled by default in <code>conf/security/java.security</code>. Meanwhile <code>sun.misc.Unsafe</code> still runs on JDK 21 only because module <code>jdk.unsupported</code> explicitly exports/opens <code>sun.misc</code> — until JDK 24 (JEP 498) warns on its memory-access methods, alongside JEP 451 (dynamic agent loading warning, testable via <code>-XX:-EnableDynamicAgentLoading</code>) and JEP 472 (JNI restrictions).</li>
<li><strong>Six-phase upgrade plan &amp; multi-JDK CI matrix (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">7.3</a>):</strong> never mix runtime migration, <code>--release</code> bump and refactoring into new syntax in one giant PR. Separate them into testable steps: static audit (<code>jdeprscan</code>/<code>jdeps</code>) → lock tests &amp; baseline → upgrade build/dependencies → run on new JDK runtime in CI → raise <code>--release</code> &amp; canary → adopt new language features in separate PRs.</li>
<li><strong>Quick comparison with Node.js (<a href="/courses/nodejs">Node.js</a>, <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-4-node">Legacy Code 7.4</a>):</strong> Node.js follows its own OpenJS LTS cycle and uses <code>package.json</code> <code>"exports"</code> to hide internal files at module resolution time (while bundling/Docker Alpine shrinks deployment size). Java's JPMS enforces boundaries inside the JVM itself (both compile-time <code>exports</code> and runtime reflection <code>opens</code>), and <code>jlink</code> builds a minimal JDK runtime containing only the modules your app needs.</li>
</ul>
</div>
<h3>One shared question behind all eight</h3>
<p>Every question in this quiz checks the same senior-level reflex when maintaining or upgrading Java systems: <strong>what is the exact boundary enforced by <code>javac</code>, the module graph, or the HotSpot JVM at compile time versus startup versus runtime?</strong> Preview <code>minor 65535</code> refuses to load without <code>--enable-preview</code>; <code>opens</code> allows reflection yet fails <code>javac</code> imports; split packages pass on <code>-cp</code> yet crash boot layer on <code>--module-path</code>; <code>jlink</code> builds cleanly yet yields zero <code>ServiceLoader</code> providers if you forget the provider module; removed flags crash startup unless dangerously masked by <code>IgnoreUnrecognizedVMOptions</code>; <code>Cleaner</code> capturing <code>this</code> leaks silently forever; and a fat JAR missing <code>Multi-Release: true</code> silently runs Java 8 code on a JDK 21 server.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Classfile &amp; Language</span><span class="lz-v"><code>major = 44 + N</code>, Preview <code>65535</code> (JEP 12) vs Incubator <code>0</code> (JEP 11), UTF-8 (JEP 400), <code>SequencedMap</code> (JEP 431), Helpful NPE (JEP 358)</span></div>
<div class="lz-layer"><span class="lz-k">JPMS Module Graph</span><span class="lz-v"><code>exports</code> vs <code>opens</code>, <code>ACC_MODULE</code>, split packages, automatic modules, JEP 396/403 (<code>--add-opens</code>), <code>jdeps</code> &amp; <code>jlink</code></span></div>
<div class="lz-layer"><span class="lz-k">HotSpot Runtime &amp; Lifecycle</span><span class="lz-v">Active → Deprecated → Obsolete → Expired flags, <code>jdeprscan --for-removal</code>, Security Manager, <code>--finalization=disabled</code> &amp; <code>Cleaner</code></span></div>
<div class="lz-layer"><span class="lz-k">Integrity &amp; Packaging</span><span class="lz-v">JEP 451 / 486 / 498 / 500 (ordinary <code>final</code> vs <code>record</code>), Multi-Release JAR (JEP 238), <code>javax.*</code> SE vs Jakarta EE</span></div>
</div>
<p>Below are the source code and real outputs of all eight questions, in order from 1 to 8 (every program lives in <code>chay/jvc-7-5-quiz/</code>; re-run everything with <code>sh chay/jvc-7-5-quiz/chay.sh</code>). All outputs were copied verbatim from real runs on the author machine (JDK 21.0.9, macOS arm64, 10 cores — SIMD vector lanes in question 1 depend on CPU width and GC-triggered counts in question 7 depend on GC scheduling on your machine, while the core mechanisms stay identical).</p>
<p><strong>Question 1</strong> — Class file versions (<code>major = 44 + N</code>), Preview (JEP 12 <code>minor 65535</code> only on classes using preview features), Incubator (JEP 11 <code>minor 0</code>) and Experimental VM options. Source files: <code>chay/jvc-7-5-quiz/01a-thuong.java</code>, <code>01b-preview.java</code>, <code>01c-incubator.java</code></p>
<pre><code class="language-java">// 01a-thuong.java (no preview API used)
class Cau01Thuong {
    public static void main(String[] args) {
        System.out.println("Cau01Thuong: tinh nang chuan Java " + Runtime.version().feature());
    }
}

// 01b-preview.java (uses JEP 443 unnamed pattern '_' preview in JDK 21)
class Cau01DungPreview {
    record GiamGia(String ma, int phanTram) {}

    public static void main(String[] args) {
        Object o = new GiamGia("SALE20", 20);
        if (o instanceof GiamGia(_, int pt)) {
            System.out.println("Cau01DungPreview: phanTram=" + pt);
        }
    }
}

// 01c-incubator.java (uses jdk.incubator.vector, JEP 11)
import jdk.incubator.vector.IntVector;
import jdk.incubator.vector.VectorSpecies;

class Cau01IncubatorVector {
    static final VectorSpecies&lt;Integer&gt; SPECIES = IntVector.SPECIES_PREFERRED;

    public static void main(String[] args) {
        int lanes = SPECIES.length();
        int[] a = new int[lanes], b = new int[lanes], c = new int[lanes];
        for (int i = 0; i &lt; lanes; i++) { a[i] = i + 1; b[i] = (i + 1) * 10; }
        IntVector.fromArray(SPECIES, a, 0).add(IntVector.fromArray(SPECIES, b, 0)).intoArray(c, 0);
        System.out.println("Cau01IncubatorVector: lanes=" + lanes + " | c[0]=" + c[0] + " | c[1]=" + c[1]);
    }
}</code></pre>
<div class="out">1a. --release 17 (thuong) -&gt; minor version: 0 major version: 61
1b. --release 21 --enable-preview (khong dung preview) -&gt; minor version: 0 major version: 65
1c. --release 21 --enable-preview (co dung JEP 443 _) -&gt; minor version: 65535 major version: 65
1d. --add-modules jdk.incubator.vector -&gt; minor version: 0 major version: 65
--- Chay preview KHONG co --enable-preview ---
Error: LinkageError occurred while loading main class Cau01DungPreview
	java.lang.UnsupportedClassVersionError: Preview features are not enabled for Cau01DungPreview (class file version 65.65535). Try running with '--enable-preview'
--- Chay preview CO --enable-preview ---
Cau01DungPreview: phanTram=20
--- Chay incubator CO --add-modules ---
WARNING: Using incubator modules: jdk.incubator.vector
Cau01IncubatorVector: lanes=4 | c[0]=11 | c[1]=22
--- Chay -XX:+UseEpsilonGC thieu UnlockExperimentalVMOptions ---
Error: VM option 'UseEpsilonGC' is experimental and must be enabled via -XX:+UnlockExperimentalVMOptions.
Error: The unlock option must precede 'UseEpsilonGC'.</div>
<p>Only <code>Cau01DungPreview</code> gets <code>minor version: 65535</code> (binding it to JDK 21 + <code>--enable-preview</code>); both <code>Cau01Thuong</code> under <code>--enable-preview</code> and the Incubator class keep <code>minor version: 0</code>, while Experimental flags refuse startup unless preceded by <code>-XX:+UnlockExperimentalVMOptions</code>.</p>
<p><strong>Question 2</strong> — JDK 21 runtime APIs (<code>Runtime.version()</code>, UTF-8 JEP 400, <code>SequencedMap.reversed()</code> live view JEP 431, Helpful NPE JEP 358) paired with the JDK 8 → 27 JEP map. Command: <code>java chay/jvc-7-5-quiz/02-moc-jdk-va-jep.java</code></p>
<pre><code class="language-java">import java.nio.charset.Charset;
import java.util.LinkedHashMap;
import java.util.SequencedMap;

class Cau02MocJdkVaJep {
    static class DonHang { KhachHang khach; }
    static class KhachHang { String hangThe; }

    public static void main(String[] args) {
        System.out.println("1. feature=" + Runtime.version().feature()
                + " | defaultCharset=" + Charset.defaultCharset().name());

        SequencedMap&lt;String, Integer&gt; diem = new LinkedHashMap&lt;&gt;();
        diem.put("A", 1);
        diem.put("B", 2);
        diem.put("C", 3);
        SequencedMap&lt;String, Integer&gt; dao = diem.reversed();
        dao.putFirst("D", 4); // inserts at the tail of the original map
        System.out.println("2. reversed.putFirst -&gt; goc=" + diem + " | dao=" + dao);

        DonHang dh = new DonHang();
        try {
            System.out.println(dh.khach.hangThe.toUpperCase());
        } catch (NullPointerException e) {
            System.out.println("3. Helpful NPE -&gt; " + e.getMessage());
        }
    }
}</code></pre>
<div class="out">1. feature=21 | defaultCharset=UTF-8
2. reversed.putFirst -&gt; goc={A=1, B=2, C=3, D=4} | dao={D=4, C=3, B=2, A=1}
3. Helpful NPE -&gt; Cannot read field "hangThe" because "&lt;local3&gt;.khach" is null</div>
<p><code>reversed()</code> is a live view backed by <code>diem</code>, and Helpful NPE (default-on since JDK 15) names the exact null step. The table below separates the JDK 21 runtime checks executed on the author machine from the post-21 JEP milestones verified against official OpenJDK JEP specs (not executed locally because the author machine runs JDK 21.0.9):</p>
<table>
<thead><tr><th>JDK</th><th>JEP</th><th>Status</th><th>How verified</th></tr></thead>
<tbody>
<tr><td>JDK 21 (LTS)</td><td>JEP 400 / 431 / 358</td><td>Standard (UTF-8, <code>SequencedMap</code>, Helpful NPE)</td><td>Executed live in <code>02-moc-jdk-va-jep.java</code> on JDK 21.0.9</td></tr>
<tr><td>JDK 21</td><td>JEP 430 (String Templates)</td><td>Preview in 21, later <strong>withdrawn</strong> (removed from 23+)</td><td>Verified from OpenJDK JEP index (do not rely on it)</td></tr>
<tr><td>JDK 24</td><td>JEP 491</td><td>Standard: <code>synchronized</code> no longer pins virtual threads</td><td>OpenJDK JEP spec (not run on JDK 21.0.9 machine)</td></tr>
<tr><td>JDK 25 (LTS)</td><td>JEP 506</td><td>Standard: Scoped Values finalized</td><td>OpenJDK JEP spec (not run on JDK 21.0.9 machine)</td></tr>
<tr><td>JDK 25 → 27</td><td>JEP 519 → JEP 534</td><td>Compact Object Headers: opt-in product flag (25) → default-on (27)</td><td>OpenJDK JEP specs (not run on JDK 21.0.9 machine)</td></tr>
<tr><td>JDK 27</td><td>JEP 533</td><td>Structured Concurrency: still <strong>Preview</strong> (7th preview)</td><td>OpenJDK JEP spec (not run on JDK 21.0.9 machine)</td></tr>
</tbody>
</table>
<p><strong>Question 3</strong> — JPMS <code>exports</code> vs <code>opens</code>, unexported <code>public</code> class blocked by reflection, and <code>module-info.class</code> metadata. Source folder: <code>chay/jvc-7-5-quiz/03-modules/</code> &amp; <code>03-bad-import/</code></p>
<pre><code class="language-java">// kho.giao.dich/module-info.java
module kho.giao.dich {
    exports vn.quiz.gd.api;
    opens vn.quiz.gd.dulieu; // runtime deep reflection ONLY (not exported!)
    // vn.quiz.gd.mat (with public class KhoaBiMat) is neither exported nor opened
}

// kho.giao.dich — types returned via exported API factory
package vn.quiz.gd.dulieu;
public class HoSoMo { private final long soTien; public HoSoMo(long s) { this.soTien = s; } }

package vn.quiz.gd.mat;
public class KhoaBiMat { private final String maKhoa; public KhoaBiMat(String m) { this.maKhoa = m; } }

package vn.quiz.gd.api;
public class CongGiaoDich {
    public static Object taoHoSo() { return new vn.quiz.gd.dulieu.HoSoMo(500_000L); }
    public static Object taoKhoa() { return new vn.quiz.gd.mat.KhoaBiMat("SECRET-XYZ"); }
}

// kho.kiem.toan/module-info.java
module kho.kiem.toan {
    requires kho.giao.dich;
}

// kho.kiem.toan/vn/quiz/kt/Cau03KiemToan.java
Object hoSo = CongGiaoDich.taoHoSo(); // instance of vn.quiz.gd.dulieu.HoSoMo
Field fTien = hoSo.getClass().getDeclaredField("soTien");
fTien.setAccessible(true);
System.out.println("1. reflect opens (vn.quiz.gd.dulieu) -&gt; soTien=" + fTien.get(hoSo));

Object khoa = CongGiaoDich.taoKhoa(); // instance of vn.quiz.gd.mat.KhoaBiMat
Field fKhoa = khoa.getClass().getDeclaredField("maKhoa");
fKhoa.setAccessible(true); // throws InaccessibleObjectException!</code></pre>
<div class="out">--- Chay kho.kiem.toan ---
1. reflect opens (vn.quiz.gd.dulieu) -&gt; soTien=500000
2. reflect dong kin (vn.quiz.gd.mat) -&gt; InaccessibleObjectException
--- Thu javac import goi chi opens (khong exports) ---
chay/jvc-7-5-quiz/03-bad-import/kho.thu.dung/vn/quiz/thu/ThuImportOpens.java:3: error: package vn.quiz.gd.dulieu is not visible
import vn.quiz.gd.dulieu.HoSoMo;
                 ^
  (package vn.quiz.gd.dulieu is declared in module kho.giao.dich, which does not export it)
--- javap -v module-info.class (flags &amp; super_class) ---
  flags: (0x8000) ACC_MODULE
  super_class: #0</div>
<p><code>opens</code> lets frameworks inspect private fields at runtime while keeping the package hidden from compile-time <code>import</code>s; an unexported, unopened package rejects reflection even on <code>public</code> classes; and <code>module-info.class</code> carries <code>ACC_MODULE (0x8000)</code> with <code>super_class: #0</code>.</p>
<p><strong>Question 4</strong> — Split package on <code>-cp</code> vs <code>--module-path</code> and automatic module name derivation from a legacy JAR filename. Source folder: <code>chay/jvc-7-5-quiz/04-split/</code> &amp; <code>04-legacy/</code></p>
<pre><code class="language-java">// mod.don.hang exports vn.quiz.chung (MaDon.MA = "DH-2026-01")
// mod.van.chuyen exports vn.quiz.chung (MaVanDon.MA = "VD-2026-99")
class Cau04ChaySplit {
    public static void main(String[] args) {
        System.out.println("classpath OK -&gt; " + MaDon.MA + " + " + MaVanDon.MA
                + " | module=" + Cau04ChaySplit.class.getModule().isNamed());
    }
}
// Legacy JAR without module-info.class or Automatic-Module-Name: ct-ky-so-3.4.0.jar</code></pre>
<div class="out">--- 1. Chay split package tren -cp (classpath) ---
classpath OK -&gt; DH-2026-01 + VD-2026-99 | module=false
--- 2. Chay split package tren --module-path ---
Error occurred during initialization of boot layer
java.lang.LayerInstantiationException: Package vn.quiz.chung in both module mod.don.hang and module mod.van.chuyen
--- 3. jar --describe-module cho ct-ky-so-3.4.0.jar ---
No module descriptor found. Derived automatic module.
ct.ky.so@3.4.0 automatic
requires java.base mandated
contains vn.quiz.kyso</div>
<p>On <code>-cp</code> everything merges into one unnamed module (<code>module=false</code>), so split packages survive; on <code>--module-path</code>, duplicate packages crash boot layer with <code>LayerInstantiationException</code>, and a plain JAR becomes an automatic module named from its filename (<code>ct.ky.so@3.4.0</code>).</p>
<p><strong>Question 5</strong> — Strong Encapsulation (JEP 396/403) on <code>java.util.UUID.mostSigBits</code> plus <code>jdeps</code>/<code>jlink</code> omitting <code>ServiceLoader</code> providers. Source files: <code>chay/jvc-7-5-quiz/05a-phan-chieu-uuid.java</code> &amp; <code>05b-spi/</code></p>
<pre><code class="language-java">// 05a-phan-chieu-uuid.java
UUID id = UUID.fromString("123e4567-e89b-12d3-a456-426614174000");
Field f = UUID.class.getDeclaredField("mostSigBits");
f.setAccessible(true);
System.out.println("UUID.mostSigBits=" + f.getLong(id));

// 05b-spi: quiz.cli requires quiz.spi + uses vn.quiz.spi.BoThanhToan
//          quiz.impl requires quiz.spi + provides BoThanhToan with ThanhToanNoiDia
List&lt;String&gt; ds = ServiceLoader.load(BoThanhToan.class).stream()
        .map(p -&gt; p.get().tenCong())
        .toList();
System.out.println("ServiceLoader soProvider=" + ds.size() + " | ds=" + ds
        + " | bootModules=" + ModuleLayer.boot().modules().size());</code></pre>
<div class="out">--- 1a. Mac dinh JDK 21 ---
Bi chan: InaccessibleObjectException -&gt; Unable to make field private final long java.util.UUID.mostSigBits accessible: module java.base does not "opens java.util" to unnamed module @15db9742
--- 1b. --illegal-access=permit ---
OpenJDK 64-Bit Server VM warning: Ignoring option --illegal-access=permit; support was removed in 17.0
Bi chan: InaccessibleObjectException -&gt; Unable to make field private final long java.util.UUID.mostSigBits accessible: module java.base does not "opens java.util" to unnamed module @15db9742
--- 1c. --add-exports java.base/java.util=ALL-UNNAMED ---
Bi chan: InaccessibleObjectException -&gt; Unable to make field private final long java.util.UUID.mostSigBits accessible: module java.base does not "opens java.util" to unnamed module @a09ee92
--- 1d. --add-opens java.base/java.util=ALL-UNNAMED ---
UUID.mostSigBits=1314564453825188563
--- 2a. jdeps --print-module-deps tren quiz.cli.jar ---
java.base,quiz.spi
--- 2b. jlink --add-modules quiz.cli (thieu provider) ---
ServiceLoader soProvider=0 | ds=[] | bootModules=3
--- 2c. jlink --suggest-providers vn.quiz.spi.BoThanhToan ---
Suggested providers:
  quiz.impl provides vn.quiz.spi.BoThanhToan used by quiz.cli
--- 2d. jlink --add-modules quiz.cli,quiz.impl (du provider) ---
ServiceLoader soProvider=1 | ds=[NAPAS-LOCAL] | bootModules=4
--- 2e. jlink --add-modules quiz.cli --bind-services (keo them provider bac cau) ---
ServiceLoader soProvider=1 | ds=[NAPAS-LOCAL] | bootModules=48</div>
<p>Only <code>--add-opens</code> unlocks deep reflection (and calling public <code>id.getMostSignificantBits()</code> avoids reflection altogether). For <code>jlink</code>, passing <code>--bind-services</code> is an alternative to <code>--suggest-providers</code> that automatically binds providers for every service used by modules in the image (including <code>java.base</code> services) plus their transitive dependencies — in this demo it finds <code>NAPAS-LOCAL</code> yet bloats the runtime from <strong>4 modules to 48 modules</strong>, which is why production builds prefer <code>--suggest-providers</code> and explicit <code>--add-modules</code>.</p>
<p><strong>Question 6</strong> — HotSpot VM flag lifecycle when porting a Java 8 Dockerfile to JDK 21 (and JEP 474/490 <code>ZGenerational</code> in JDK 23–24). Commands executed in <code>chay/jvc-7-5-quiz/chay.sh</code>:</p>
<pre><code class="language-bash">java -XX:+UseConcMarkSweepGC -version
java -XX:+UseBiasedLocking -version
java -XX:MaxRAMFraction=2 -version
java -XX:+IgnoreUnrecognizedVMOptions -XX:+UseConcMarkSweepGC -XX:+PrintFlagsFinal -version</code></pre>
<div class="out">--- 1. -XX:+UseConcMarkSweepGC ---
Unrecognized VM option 'UseConcMarkSweepGC'
Error: Could not create the Java Virtual Machine.
exit=1
--- 2. -XX:+UseBiasedLocking ---
Unrecognized VM option 'UseBiasedLocking'
Error: Could not create the Java Virtual Machine.
exit=1
--- 3. -XX:MaxRAMFraction=2 ---
OpenJDK 64-Bit Server VM warning: Option MaxRAMFraction was deprecated in version 10.0 and will likely be removed in a future release.
openjdk version "21.0.9" 2025-10-21
exit=0
--- 4. -XX:+IgnoreUnrecognizedVMOptions -XX:+UseConcMarkSweepGC ---
   double MaxRAMPercentage                         = 25.000000                                 {product} {default}
     bool UseG1GC                                  = true                                      {product} {ergonomic}
openjdk version "21.0.9" 2025-10-21</div>
<p>Both CMS (JEP 363) and BiasedLocking (JEP 374) are already expired/removed on JDK 21 (exit 1), <code>MaxRAMFraction</code> is deprecated (exit 0 with warning — replace with <code>-XX:MaxRAMPercentage</code>), and <code>IgnoreUnrecognizedVMOptions</code> dangerously masks dead flags. For <code>-XX:+/-ZGenerational</code>, the lifecycle moved in stages: <strong>JDK 23 JEP 474</strong> (generational ZGC default, flag <em>deprecated</em>) → <strong>JDK 24 JEP 490</strong> (non-generational ZGC removed, flag <em>obsolete</em>: warns and is ignored without crashing startup) → future release expires/removes the flag (verified from JEP 474/490 specs; not executed here because the author machine only has JDK 21.0.9).</p>
<p><strong>Question 7</strong> — <code>jdeprscan --release 21 --for-removal</code> despite <code>@SuppressWarnings("removal")</code>, <code>Thread.stop()</code> &amp; Security Manager on JDK 21, and <code>--finalization=disabled</code> vs <code>Cleaner</code> capturing <code>this</code>. Source files: <code>chay/jvc-7-5-quiz/07a-ma-cu-audit.java</code> &amp; <code>07b-cleaner-vs-finalize.java</code></p>
<pre><code class="language-java">// 07a-ma-cu-audit.java (@SuppressWarnings("removal") has RetentionPolicy.SOURCE)
class Cau07KhoKetNoiCu {
    @SuppressWarnings("removal")
    @Override protected void finalize() throws Throwable { super.finalize(); }

    @SuppressWarnings("removal")
    public static void main(String[] args) {
        System.out.println("1. getSecurityManager -&gt; " + System.getSecurityManager());
        try { System.setSecurityManager(new SecurityManager()); }
        catch (UnsupportedOperationException e) { System.out.println("2. setSecurityManager -&gt; " + e.getClass().getSimpleName()); }
        try { Thread.currentThread().stop(); }
        catch (UnsupportedOperationException e) { System.out.println("3. Thread.stop() -&gt; " + e.getClass().getSimpleName()); }
    }
}

// 07b-cleaner-vs-finalize.java — wrong Cleaner (captures 'this') vs right Cleaner (static state)
static class TaiNguyenCleanerSai {
    final String ten = "BAT-THIS";
    final Cleaner.Cleanable cleanable;
    TaiNguyenCleanerSai() {
        // BUG: lambda reads this.ten -&gt; captures strong reference to 'this'
        this.cleanable = CLEANER.register(this, () -&gt; {
            if (this.ten != null) demCleanerSai.incrementAndGet();
        });
    }
}

static class TaiNguyenCleanerDung implements AutoCloseable {
    static final class TrangThaiDon implements Runnable { // static nested: NO reference to 'this'
        @Override public void run() { demCleanerDung.incrementAndGet(); }
    }
    private final Cleaner.Cleanable cleanable;
    TaiNguyenCleanerDung() { this.cleanable = CLEANER.register(this, new TrangThaiDon()); }
    @Override public void close() { cleanable.clean(); } // idempotent: runs at most once
}</code></pre>
<div class="out">--- 1a. jdeprscan --release 21 --for-removal (bat chap @SuppressWarnings) ---
class Cau07KhoKetNoiCu uses deprecated class java/lang/SecurityManager (forRemoval=true)
class Cau07KhoKetNoiCu uses deprecated method java/lang/Object::finalize()V (forRemoval=true)
class Cau07KhoKetNoiCu uses deprecated method java/lang/System::getSecurityManager()Ljava/lang/SecurityManager; (forRemoval=true)
class Cau07KhoKetNoiCu uses deprecated method java/lang/System::setSecurityManager(Ljava/lang/SecurityManager;)V (forRemoval=true)
class Cau07KhoKetNoiCu uses deprecated method java/lang/Thread::stop()V (forRemoval=true)
class Cau07KhoKetNoiCu overrides deprecated method java/lang/Object::finalize()V (forRemoval=true)
--- 1b. Chay Cau07KhoKetNoiCu tren JDK 21 ---
1. getSecurityManager -&gt; null
2. setSecurityManager -&gt; UnsupportedOperationException
3. Thread.stop() -&gt; UnsupportedOperationException
--- 2a. Cleaner vs Finalize (mac dinh JDK 21) ---
finalize=1 | cleanerSai=0 | cleanerDung=2
--- 2b. Cleaner vs Finalize (--finalization=disabled) ---
finalize=0 | cleanerSai=0 | cleanerDung=2</div>
<p>Why does <code>TaiNguyenCleanerSai</code> leak forever? <code>Cleaner</code> holds a strong reference to the registered lambda, and the lambda holds a strong reference to <code>this</code> (via <code>this.ten</code>), so GC can never collect the object and it never becomes phantom-reachable. By mechanism, <strong>three values are guaranteed</strong>: <code>cleanerSai=0</code>, calling <code>close()</code> twice only adds <code>+1</code> (because <code>Cleanable.clean()</code> runs at most once), and <code>--finalization=disabled</code> guarantees <code>finalize=0</code>; meanwhile GC-triggered backup counts depend on <code>System.gc()</code> scheduling (typically yielding <code>finalize=1</code> and <code>cleanerDung=2</code> on default JDK 21, as observed in the author run above). Note also the Security Manager timeline: JEP 411 (JDK 17) deprecated it for removal; from JDK 18 (<code>JDK-8270380</code>) <code>setSecurityManager</code> throws <code>UnsupportedOperationException</code> by default without <code>-Djava.security.manager=allow</code>; JEP 486 (JDK 24) disabled it permanently.</p>
<p><strong>Question 8</strong> — Integrity by Default (mutating <code>private final</code> on ordinary class vs <code>record</code>, JEP 500), Multi-Release JAR (JEP 238) fat-JAR manifest loss trap, and Java SE <code>javax.*</code> vs Jakarta EE. Source files: <code>chay/jvc-7-5-quiz/08a-integrity-final.java</code>, <code>08b-mrjar/</code> &amp; <code>08c-javax-se.java</code></p>
<pre><code class="language-java">// 08a-integrity-final.java
static class HanMucThuong {
    private final int toiDa;
    HanMucThuong(int toiDa) { this.toiDa = toiDa; }
    int layToiDa() { return toiDa; }
}
record HanMucRecord(int toiDa) {}
// Mutate both via Field.setAccessible(true) + setInt(obj, 999)

// 08b-mrjar: quiz-ma-hoa-mr.jar (has Multi-Release: true)
//         vs quiz-ma-hoa-mat-manifest.jar (repacked without Multi-Release: true)

// 08c-javax-se.java — Java SE javax.* packages stay in JDK; EE javax.servlet moved to jakarta.servlet
for (String name : new String[]{"javax.sql.DataSource", "javax.crypto.Cipher",
        "javax.net.ssl.SSLContext", "javax.servlet.Servlet"}) {
    Class&lt;?&gt; c = Class.forName(name); // prints JDK module, or throws ClassNotFoundException for javax.servlet
}</code></pre>
<div class="out">--- 1. Reflection sua truong private final: class thuong vs record ---
1. class thuong (final) -&gt; f1.getInt=999 | layToiDa=999
2. record (final) -&gt; IllegalAccessException: Can not set final int field Cau08IntegrityFinal$HanMucRecord.toiDa to (int)999
--- 2a. Chay MR-JAR dung (co Multi-Release: true) ---
NHANH-JDK21:0aff
--- 2b. Chay fat JAR mat header Multi-Release: true ---
NHANH-JDK8:0aff
--- 2c. jdeps KHONG co --multi-release ---
Error: quiz-ma-hoa-mr.jar is a multi-release jar file but --multi-release option is not set
--- 2d. jdeps CO --multi-release 21 ---
java.base
--- 3. javax.* SE trong JDK 21 so voi javax.servlet (Jakarta EE) ---
javax.sql.DataSource -&gt; JDK module: java.sql
javax.crypto.Cipher -&gt; JDK module: java.base
javax.net.ssl.SSLContext -&gt; JDK module: java.base
javax.servlet.Servlet -&gt; ClassNotFoundException (Jakarta EE -&gt; jakarta.servlet)</div>
<p><code>record</code> fields have been trusted final since JDK 16 (already rejecting reflection), ordinary class <code>final</code> fields remain mutable on JDK 21 until JEP 500 (JDK 26) prepares to lock them down, and dropping <code>Multi-Release: true</code> silently downgrades an MR-JAR to its JDK 8 base classes with zero error. Finally, as shown in part 3 (and detailed in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">lesson 7.3</a>), Java SE packages like <code>javax.sql</code>, <code>javax.crypto</code>, and <code>javax.net.ssl</code> still live inside standard JDK modules and must stay <code>javax.*</code>, whereas Enterprise packages like <code>javax.servlet</code> moved to <code>jakarta.servlet</code>.</p>
<h3>At work &amp; what interviewers probe ("why?")</h3>
<div class="note-ct">
<p><strong>Production failure modes behind Chapter 7:</strong></p>
<ul>
<li><strong>Copy-pasted Java 8 Dockerfiles masking dead flags on VPS/cloud:</strong> for example, suppose a team migrating a Dockerized Java 8 service to JDK 21 hits <code>Unrecognized VM option 'UseConcMarkSweepGC'</code>, adds <code>-XX:+IgnoreUnrecognizedVMOptions</code> to get a green deploy quickly, and misses a typo like <code>-XX:MaxRAMPercentge=75.0</code> — leaving the container silently running on defaults (<code>UseG1GC=true</code>, <code>MaxRAMPercentage=25.0</code>, question 6).</li>
<li><strong><code>jlink</code> images crashing only on the first HTTPS or SPI call:</strong> building a slim runtime from <code>jdeps --print-module-deps</code> passes unit tests, then fails in staging because <code>ServiceLoader</code> providers were omitted (question 5) or because <code>jdk.crypto.ec</code> was missing for TLS on JDK ≤ 21 (from JDK 22 it was folded into <code>java.base</code>).</li>
<li><strong>Fat JAR builds silently downgrading Multi-Release JAR libraries to Java 8 code:</strong> when Maven Shade or custom repackaging omits <code>Multi-Release: true</code> from <code>MANIFEST.MF</code>, versioned directories inside MR-JAR dependencies sit unused — for example, Log4j 2 ships <code>META-INF/versions/9/</code> to use <code>StackWalker</code> instead of slower Java 8 caller lookup, and libraries like Jackson place <code>module-info.class</code> under <code>META-INF/versions/9/</code> — so the JVM silently falls back to the base Java 8 classes without logging any error (question 8).</li>
</ul>
</div>
<h4>Inside JDK 21: three source-code proofs behind Q4 &amp; Q7</h4>
<p>Rather than memorizing rules, inspect the exact JDK 21.0.9 source lines that reject split packages at boot-layer creation (from JDK 21.0.9 <code>src.zip</code>: <code>java.base/jdk/internal/module/ModuleBootstrap.java</code>; custom layers run the matching check in <code>ModuleLayer.checkForDuplicatePkgs</code>), mark <code>finalize()</code> for removal, and guarantee idempotent <code>Cleaner.Cleanable.clean()</code> (the last two in <code>ngu-canh/jdk-src/</code>):</p>
<pre><code class="language-java">// 1) Q4 — JDK 21.0.9 src.zip: java.base/jdk/internal/module/ModuleBootstrap.java (lines 512-530)
private static void checkSplitPackages(Configuration cf,
                                       Function&lt;String, ClassLoader&gt; clf) {
    Map&lt;String, String&gt; packageToModule = new HashMap&lt;&gt;();
    for (ResolvedModule resolvedModule : cf.modules()) {
        ModuleDescriptor descriptor = resolvedModule.reference().descriptor();
        String name = descriptor.name();
        ClassLoader loader = clf.apply(name);
        if (loader == null || loader instanceof BuiltinClassLoader) {
            for (String p : descriptor.packages()) {
                String other = packageToModule.putIfAbsent(p, name);
                if (other != null) {
                    String msg = "Package " + p + " in both module "
                                 + name + " and module " + other;
                    throw new LayerInstantiationException(msg);
                }
            }
        }
    }
}

// 2) Q7 — ngu-canh/jdk-src/Object.java (lines 591-592): why jdeprscan --for-removal flags finalize()
@Deprecated(since="9", forRemoval=true)
protected void finalize() throws Throwable { }

// 3) Q7 — ngu-canh/jdk-src/Cleaner.java (lines 221-239): PhantomCleanableRef &amp; at-most-once clean()
public Cleanable register(Object obj, Runnable action) {
    Objects.requireNonNull(obj, "obj");
    Objects.requireNonNull(action, "action");
    return new CleanerImpl.PhantomCleanableRef(obj, this, action);
}
public interface Cleanable {
    void clean(); // unregisters and runs action AT MOST ONCE regardless of repeated calls
}</code></pre>
<ul>
<li><strong>"Why didn't <code>javac --release 21 --enable-preview</code> stamp <code>minor 65535</code> onto every class in our module, and why is shipping preview bytecode to production still risky?"</strong> — <em>Model answer:</em> Since JDK 17 (updated JEP 12), <code>javac</code> only stamps <code>minor 65535</code> onto classes that actually reference a preview language feature or API (<code>Cau01DungPreview</code> in Q1, not <code>Cau01Thuong</code>). Even so, any class stamped <code>65.65535</code> requires <code>--enable-preview</code> at runtime AND only loads on that exact feature release (21) — upgrading to JDK 25 forces recompilation, and preview APIs can still change or even be withdrawn (like String Templates JEP 430).</li>
<li><strong>"Why does <code>-cp</code> allow split packages while <code>--module-path</code> rejects them at startup — and why can a <code>jlink</code> image built from <code>jdeps</code> still load zero <code>ServiceLoader</code> providers?"</strong> — <em>Model answer:</em> On <code>-cp</code>, every JAR is merged into the application class loader's single unnamed module, so JPMS does not enforce per-module package ownership. On <code>--module-path</code>, named modules require every package in a layer/loader to belong to exactly one module, verified at boot-layer creation by <code>ModuleBootstrap.checkSplitPackages</code> (throwing <code>LayerInstantiationException</code> before <code>main()</code> runs). Separately, <code>jdeps</code> inspects static bytecode references only — it never sees dynamic <code>ServiceLoader</code> implementations declared via <code>provides ... with ...</code> — so <code>jlink --add-modules</code> omits them until you discover them with <code>jlink --suggest-providers</code> and list them explicitly (preferable to <code>--bind-services</code>, which pulls transitive providers for every service used in the image: 48 modules vs 4 in Q5).</li>
<li><strong>"If a library already needs reflection into <code>java.base</code>, why did <code>--add-exports</code> fail and what is the long-term fix?"</strong> — <em>Model answer:</em> <code>--add-exports</code> only exposes <code>public</code> types/members of a package (and <code>java.base</code> already exports <code>java.util</code>); calling <code>setAccessible(true)</code> on a <code>private</code> field requires <code>--add-opens</code>. Long-term, treat every <code>--add-opens</code> flag as tracked technical debt: upgrade the library (or replace reflection with public APIs like <code>UUID.getMostSignificantBits()</code>) and remove the flag once CI stays green without it.</li>
<li><strong>"Why did <code>jdeprscan --release 21 --for-removal</code> still report warnings after a developer added <code>@SuppressWarnings("removal")</code> to make Maven build logs quiet?"</strong> — <em>Model answer:</em> <code>@SuppressWarnings</code> has <code>RetentionPolicy.SOURCE</code>, so it only silences <code>javac</code> warnings and is discarded before <code>.class</code> files are emitted. Because <code>jdeprscan</code> inspects compiled bytecode, it sees every removal-targeted call and override — making it a reliable CI gate against hidden deprecation debt. <em>Follow-up — "What if we also want to verify readiness for JDK 25?"</em>: running <code>--release 21</code> only knows deprecations up to JDK 21; you must re-run <code>jdeprscan --release 25 --for-removal</code> on a JDK 25 toolchain to catch APIs deprecated or removed in JDK 22–25.</li>
<li><strong>"What if a teammate initializes <code>private final int toiDa = 100;</code> inline instead of in the constructor, and then mutates it via reflection on JDK 21?"</strong> — <em>Model answer:</em> A primitive or <code>String</code> <code>final</code> field initialized with a compile-time constant expression (JLS §15.29) can be inlined directly by <code>javac</code> into callers (<code>layToiDa()</code> returns bytecode constant <code>100</code> even while <code>Field.getInt()</code> reads <code>999</code>!). For constructor-initialized <code>final</code> fields, JIT compilers still hesitate to constant-fold because reflection can mutate them — which is exactly why JEP 500 (JDK 26) prepares to make <code>final</code> truly final, matching what <code>record</code> already enforces since JDK 16.</li>
<li><strong>"When upgrading a production Java 8 service to JDK 21/25, why do senior engineers separate changing the JDK runtime from bumping <code>--release</code> and from rewriting code with new syntax?"</strong> — <em>Model answer:</em> Separating steps isolates blast radius and keeps rollback trivial. First run existing Java 8/17 bytecode on the JDK 21 runtime (surfacing JVM flags, JEP 403 reflection, TLS/CLDR shifts and removed APIs without touching source syntax). Only after production stabilizes do you raise <code>--release 21</code>, and only in separate PRs do you adopt records, pattern matching, or virtual threads — so a business-logic bug never gets tangled with a platform upgrade.</li>
</ul>
<p>Next: Chapter 8 opens the concurrency track with <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-1-thread-vong-doi">lesson 8.1</a> — Thread life cycle: the six states seen in <code>jstack</code>, interruption, daemon threads and <code>join</code>.</p>
<p>📌 Read on in the official OpenJDK specifications and JEPs behind these questions:</p>
<a class="link-card" href="https://openjdk.org/projects/jdk/21/" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">OpenJDK JDK 21 Project &amp; JEP List</span><span class="lc-sub">Official release index of JDK 21 LTS JEPs (431, 439, 444, 451...) behind questions 1 and 2.</span></span></a>
<a class="link-card" href="https://openjdk.org/jeps/12" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">OpenJDK JEP 12 — Preview Features</span><span class="lc-sub">Official rules on --enable-preview, minor version 65535 stamping and exact release binding behind question 1.</span></span></a>
<a class="link-card" href="https://openjdk.org/jeps/261" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">OpenJDK JEP 261 — Module System</span><span class="lc-sub">Module path, unnamed/automatic modules, exports vs opens, split packages and ServiceLoader behind questions 3–5.</span></span></a>
<a class="link-card" href="https://openjdk.org/jeps/403" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">OpenJDK JEP 403 — Strongly Encapsulate JDK Internals</span><span class="lc-sub">Removal of --illegal-access in JDK 17 and the move to explicit --add-opens behind question 5.</span></span></a>
<a class="link-card" href="https://openjdk.org/jeps/421" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">OpenJDK JEP 421 — Deprecate Finalization for Removal</span><span class="lc-sub">Why finalize() is deprecated for removal, how --finalization=disabled works and migrating to Cleaner behind question 7.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.5 · Kiểm tra</span>
<h2>Tám câu: bạn có điều hướng được phiên bản Java 8 → 27, module JPMS, đóng gói mạnh và nâng cấp runtime mà không làm vỡ production không?</h2>
<p class="lead">Chương 7 lùi ra khỏi từng lớp riêng lẻ để nhìn toàn bộ nền tảng: nhịp phát hành 6 tháng và các bản LTS (Long-Term Support — hỗ trợ dài hạn) từ JDK 8 tới JDK 27, cách đường băng Preview (JEP 12), Incubator (JEP 11) và Experimental đóng dấu bytecode hay chặn khởi động, cách JPMS (Java Platform Module System — hệ thống module Java) áp đặt <code>exports</code> so với <code>opens</code>, split package (gói bị chia đôi), automatic module (module tự động), đóng gói mạnh (JEP 396/403) và ảnh runtime gọn bằng <code>jlink</code>, cùng những thứ thật sự vỡ ở tầng runtime khi nâng cấp Java 8 → 17 → 21 → 25+ (vòng đời cờ HotSpot, <code>jdeprscan</code>, Security Manager, <code>Cleaner</code> so với <code>finalize()</code>, Integrity by Default và Multi-Release JAR). Tám câu tình huống này đi đúng thứ tự chương (7.1, 7.2, 7.3 và lab 7.4): đọc từng bối cảnh, chọn đáp án, rồi đối chiếu với output chạy thật trên JDK 21.</p>
<div class="callout ok"><p>↪ Đã học phần nền và kịch bản nâng cấp ở <a href="/courses/spring-boot/learn?lessonSlug=sb-1-1-record-var">Spring Boot 1.1</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-1-2-pattern-matching">1.2</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-2-5-virtual-threads">2.5</a>, <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs3-on">PRO192 CS.3</a> và <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-1-java-8-17">Đọc mã cũ 7.1</a> / <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-2-spring-boot-3">7.2</a> / <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-3-openrewrite">7.3</a>: cú pháp cơ bản của <code>record</code>/<code>sealed</code>/virtual thread, di trú Java 8 → 17, Spring Boot 2 → 3 (<code>javax</code> → <code>jakarta</code>) và recipe OpenRewrite. Bài kiểm tra này chỉ tập trung vào cơ chế phiên bản ở tầng JVM, bên trong JPMS, <code>jlink</code>, cờ runtime HotSpot, <code>Cleaner</code>/Integrity by Default và bẫy MR-JAR đã đi sâu ở Chương 7.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi tính được <code>major_version = 44 + N</code> của tệp class, giải thích được vì sao từ JDK 17+ <code>javac --enable-preview</code> chỉ đóng dấu <code>minor 65535</code> lên lớp thật sự dùng tính năng preview, và phân biệt rạch ròi Preview (JEP 12) với Incubator (JEP 11, <code>minor 0</code>) cùng cờ Experimental (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-1-tung-phien-ban">bài 7.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-4-lab">lab 7.4</a>).</li>
<li>Tôi đoán đúng hành vi sửa góc nhìn sống (live view) trên <code>SequencedMap.reversed()</code> (JEP 431), đọc được thông điệp Helpful NPE (JEP 358), và nêu đúng trạng thái các JEP hậu 21 (JEP 430 bị rút, JEP 491 ở JDK 24, JEP 506 ở JDK 25, JEP 519/534, và Structured Concurrency vẫn Preview tới JDK 27) (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-1-tung-phien-ban">bài 7.1</a>).</li>
<li>Tôi phân biệt được <code>exports</code> với <code>opens</code> trong <code>module-info.java</code>, giải thích được vì sao lớp <code>public</code> trong gói không export vẫn bị chặn, và đọc được <code>ACC_MODULE (0x8000)</code> / <code>super_class: #0</code> trong <code>module-info.class</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">bài 7.2</a>).</li>
<li>Tôi chẩn đoán được split package (chạy được trên <code>-cp</code> trong unnamed module, nổ <code>LayerInstantiationException</code> ở boot layer trên <code>--module-path</code>), suy ra tên automatic module từ tên tệp JAR cũ, và biết vì sao <code>--illegal-access=permit</code> lẫn <code>--add-exports</code> đều KHÔNG mở reflection sâu (chỉ <code>--add-opens</code> làm được) (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">bài 7.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-4-lab">lab 7.4</a>).</li>
<li>Tôi biết vì sao <code>jdeps --print-module-deps</code> và <code>jlink --add-modules</code> bỏ sót provider của <code>ServiceLoader</code> trừ khi thêm tường minh qua <code>jlink --suggest-providers</code> (hoặc <code>--bind-services</code>), và cách vòng đời cờ HotSpot làm cờ đã gỡ (<code>UseConcMarkSweepGC</code>, <code>UseBiasedLocking</code>) vỡ lúc khởi động trong khi <code>-XX:+IgnoreUnrecognizedVMOptions</code> âm thầm che giấu chúng (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">7.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">7.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-4-lab">7.4</a>).</li>
<li>Tôi kiểm toán được API sắp gỡ bằng <code>jdeprscan --release 21 --for-removal</code> (kể cả khi có <code>@SuppressWarnings("removal")</code>), thay <code>finalize()</code> an toàn bằng <code>Cleaner</code> không bắt <code>this</code> + <code>AutoCloseable</code> (để đối tượng chuyển sang phantom-reachable), phân biệt sửa trường <code>final</code> trên lớp thường với trường trusted final của <code>record</code> (Integrity by Default / JEP 500), và bắt được lỗi fat JAR mất header Multi-Release (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">bài 7.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-4-lab">lab 7.4</a>).</li>
</ul>
<div class="kv-grid">
<div class="kv"><span class="k">Unnamed module (module không tên)</span><span class="v">Module gom chung (<code>getModule().isNamed() == false</code>) chứa mọi lớp được nạp từ classpath <code>-cp</code> truyền thống (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">bài 7.2</a>).</span></div>
<div class="kv"><span class="k">Boot layer (tầng khởi động)</span><span class="v"><code>ModuleLayer</code> gốc mà JVM dựng ngay lúc khởi động, chứa các module JDK cùng các module bạn đưa vào <code>--module-path</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">bài 7.2</a>).</span></div>
<div class="kv"><span class="k">Phantom-reachable (khả đạt ảo)</span><span class="v">Trạng thái GC khi đối tượng không còn tham chiếu mạnh/mềm/yếu nào và đã xong finalization — đúng thời điểm <code>Cleaner</code> được phép chạy tác vụ dọn (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">bài 7.3</a>).</span></div>
<div class="kv"><span class="k">Integrity by Default (toàn vẹn mặc định)</span><span class="v">Chủ trương dài hạn của OpenJDK: các thao tác thiếu an toàn (reflection sâu, nạp agent động, JNI, <code>Unsafe</code>, sửa trường <code>final</code>) bị siết mặc định trừ khi khai báo tường minh lúc khởi động (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">bài 7.3</a>).</span></div>
<div class="kv"><span class="k">Trusted final (final tin cậy)</span><span class="v">Trường <code>final</code> (như mọi thành phần của <code>record</code> từ JDK 16) mà JVM cấm reflection sửa đổi, giúp JIT yên tâm coi giá trị của nó là hằng thật (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">bài 7.3</a>).</span></div>
</div>
<p>Thời gian 12 phút, 8 câu, mỗi câu 1 điểm. Hãy nhắm 7/8; nếu được 6 điểm trở xuống, mở lại bài ghi trong lời giải thích của từng câu sai, chạy lại lệnh kiểm chứng tương ứng trong <code>chay/jvc-7-5-quiz/</code> rồi đối chiếu từng dòng output.</p>
<h3>Câu nào kiểm bài nào</h3>
<table>
<thead><tr><th>Câu</th><th>Bài</th><th>Chủ đề</th></tr></thead>
<tbody>
<tr><td>1</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-1-tung-phien-ban">7.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-4-lab">7.4</a></td><td><code>major_version = 44 + N</code>, Preview (JEP 12, <code>minor 65535</code> chỉ khi có dùng), Incubator (JEP 11, <code>minor 0</code>), cờ Experimental</td></tr>
<tr><td>2</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-1-tung-phien-ban">7.1</a></td><td>Runtime JDK 21 (<code>Runtime.version()</code>, UTF-8 JEP 400, <code>SequencedMap.reversed()</code> góc nhìn sống, Helpful NPE JEP 358) &amp; bản đồ JEP 8–27</td></tr>
<tr><td>3</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">7.2</a></td><td><code>module-info.java</code>: <code>exports</code> so với <code>opens</code>, lớp <code>public</code> nằm trong gói đóng kín, <code>ACC_MODULE (0x8000)</code> và <code>super_class: #0</code></td></tr>
<tr><td>4</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">7.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-4-lab">7.4</a></td><td>Classpath (unnamed module) so với Module Path gặp split package (<code>LayerInstantiationException</code>) và automatic module suy từ tên JAR</td></tr>
<tr><td>5</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">7.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-4-lab">7.4</a></td><td>Đóng gói mạnh JEP 396/403 (<code>--illegal-access</code> bị gỡ, <code>--add-exports</code> vs <code>--add-opens</code>) &amp; <code>jdeps</code>/<code>jlink</code> bỏ sót provider của <code>ServiceLoader</code></td></tr>
<tr><td>6</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">7.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-4-lab">7.4</a></td><td>Vòng đời cờ HotSpot (CMS &amp; BiasedLocking exit 1, <code>MaxRAMFraction</code> deprecated, bẫy <code>IgnoreUnrecognizedVMOptions</code>, JEP 474/490 <code>ZGenerational</code>)</td></tr>
<tr><td>7</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">7.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-4-lab">7.4</a></td><td><code>jdeprscan --for-removal</code> bất chấp <code>@SuppressWarnings</code>, <code>Thread.stop()</code> &amp; Security Manager, <code>--finalization=disabled</code> &amp; bẫy <code>Cleaner</code> bắt <code>this</code></td></tr>
<tr><td>8</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">7.3</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-4-lab">7.4</a></td><td>Integrity by Default (<code>final</code> trên lớp thường so với <code>record</code>, JEP 500), bẫy Multi-Release JAR (JEP 238) mất manifest, ranh giới <code>javax.*</code> SE vs Jakarta EE</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — hai câu hay sai nhất: tưởng <code>--add-exports</code> mở được trường private hoặc <code>jlink</code> tự gom provider <code>ServiceLoader</code> (Câu 5), và che cờ JVM đã gỡ bằng <code>-XX:+IgnoreUnrecognizedVMOptions</code> (Câu 6).</strong> Hãy hình dung đóng gói JPMS như tủ kính trưng bày so với chìa khoá phòng kho: <code>exports</code> cho người ngoài nhìn sản phẩm trưng bày (kiểu <code>public</code> lúc biên dịch), còn <code>opens</code> mới trao chìa khoá phòng kho để phản chiếu sâu (<code>setAccessible(true)</code>). Truyền <code>--add-exports java.base/java.util=ALL-UNNAMED</code> trên JDK 21 không đổi được gì vì <code>java.base</code> vốn đã export <code>java.util</code> sẵn — chỉ <code>--add-opens</code> mới mở được <code>UUID.mostSigBits</code>, và cách sửa tận gốc là gọi API công khai <code>id.getMostSignificantBits()</code>. Đồng thời, <code>jdeps</code> chỉ đọc tham chiếu tĩnh trong bytecode, nên khi <code>quiz.cli</code> dùng <code>ServiceLoader</code> mà không import tĩnh <code>quiz.impl</code>, lệnh <code>jlink --add-modules quiz.cli</code> âm thầm dựng ra một runtime chạy êm nhưng có ĐÚNG 0 provider trừ khi bạn tra bằng <code>jlink --suggest-providers</code> rồi thêm tường minh <code>quiz.impl</code>. Ở câu 6, nhét <code>-XX:+IgnoreUnrecognizedVMOptions</code> vào entrypoint Docker giống như rút bóng đèn báo lỗi động cơ trên ô tô: container thoát mã 0, âm thầm nuốt <code>-XX:+UseConcMarkSweepGC</code> (cùng mọi lỗi gõ nhầm sau này như <code>-XX:MaxRAMPercentge=75.0</code>) rồi chạy bằng mặc định (<code>UseG1GC=true</code>, <code>MaxRAMPercentage=25.0</code>). Cách tránh cả hai: kiểm kê tường minh từng cờ JVM và từng chỗ reflection, tuyệt đối không đưa <code>-XX:+IgnoreUnrecognizedVMOptions</code> lên production, và luôn chạy smoke test tích hợp ngay bên trong ảnh <code>jlink</code>.</p></div>
<h3>Mạch Chương 7 trong một dòng</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bài 7.1</span><span class="lz-t">Java 8 → 27 từng phiên bản</span><span class="lz-d">Nhịp 6 tháng, LTS 8/11/17/21/25, bản đồ JEP tới 27, Preview/Incubator/Experimental, nhà phân phối JDK và đọc trang JEP.</span></div>
<div class="lz-step"><span class="lz-k">Bài 7.2</span><span class="lz-t">Hệ thống module JPMS</span><span class="lz-d"><code>module-info</code> (<code>requires</code>/<code>exports</code>/<code>opens</code>/<code>uses</code>), split package, automatic module, JEP 396/403, <code>jdeps</code> và <code>jlink</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bài 7.3</span><span class="lz-t">Nâng cấp dự án thật</span><span class="lz-d">Vòng đời cờ runtime, <code>jdeprscan</code>, Security Manager &amp; Finalization vs <code>Cleaner</code>, Integrity by Default, MR-JAR và kế hoạch CI 6 pha.</span></div>
<div class="lz-step"><span class="lz-k">Bài 7.4</span><span class="lz-t">Lab &amp; Mốc dự án 7 CTCache</span><span class="lz-d">Bốn phiếu nâng cấp FinLedger Pay cộng thêm đóng gói module CTCache (<code>vn.ctcache.*</code>) thành ảnh runtime <code>jlink</code> 5 module 28 MB.</span></div>
</div>
<div class="callout warn">
<p><strong>Ôn thêm không có trong 8 câu — các ý quan trọng khác của Chương 7:</strong></p>
<ul>
<li><strong>Nhà phân phối JDK, giấy phép &amp; bài học bảo mật (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-1-tung-phien-ban">7.1</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">7.3</a>):</strong> Eclipse Temurin, Amazon Corretto, Azul Zulu, Microsoft Build of OpenJDK và Oracle JDK đều xây từ mã nguồn OpenJDK, và mỗi nhà phân phối tự quyết thời hạn hỗ trợ LTS riêng. Nhớ đúng hai bài học bảo mật thực tế: Equifax 2017 (Apache Struts <code>CVE-2017-5638</code>) và Log4Shell (<code>CVE-2021-44228</code>, 12/2021) là bài học vá thư viện (Log4j 2.17.x vá ngay trên Java 8 mà không đòi nâng JDK); gỡ <code>java.naming</code> bằng <code>jlink</code> hay nâng JDK LTS là lớp phòng thủ chiều sâu, không thay thế quy trình vá phụ thuộc tự động.</li>
<li><strong>Sát thủ khởi động chặng 8 → 17 &amp; ngoại lệ <code>jdk.unsupported</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-2-jpms-module">7.2</a>, <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">7.3</a>):</strong> script cũ dùng <code>-Djava.endorsed.dirs</code>, <code>-Djava.ext.dirs</code>, <code>-Xbootclasspath/p</code> hay trỏ vào <code>rt.jar</code>/<code>tools.jar</code> sẽ gãy trên JDK 17/21, và <code>TLSv1</code>/<code>TLSv1.1</code> bị tắt mặc định trong <code>conf/security/java.security</code>. Trong khi đó <code>sun.misc.Unsafe</code> còn chạy trên JDK 21 chỉ nhờ module <code>jdk.unsupported</code> mở ngoại lệ <code>sun.misc</code> — tới JDK 24 (JEP 498) sẽ cảnh báo các hàm truy cập bộ nhớ, song song với JEP 451 (cảnh báo nạp agent động, kiểm thử bằng <code>-XX:-EnableDynamicAgentLoading</code>) và JEP 472 (siết JNI).</li>
<li><strong>Kế hoạch nâng cấp 6 pha &amp; ma trận CI đa JDK (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">7.3</a>):</strong> đừng trộn đổi runtime, nâng <code>--release</code> và viết lại cú pháp mới vào cùng một PR khổng lồ. Tách thành từng chặng kiểm được: kiểm kê tĩnh (<code>jdeprscan</code>/<code>jdeps</code>) → khoá test &amp; baseline → nâng build/phụ thuộc → chạy trên runtime JDK mới trong CI → nâng <code>--release</code> &amp; canary → áp tính năng ngôn ngữ mới ở PR riêng.</li>
<li><strong>So sánh nhanh với Node.js (<a href="/courses/nodejs">Node.js</a>, <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-7-4-node">Đọc mã cũ 7.4</a>):</strong> Node.js có chu kỳ LTS của OpenJS và dùng trường <code>"exports"</code> trong <code>package.json</code> để ẩn tệp nội bộ ở bước phân giải module (còn thu gọn triển khai bằng bundler/Docker Alpine). JPMS của Java áp đặt ranh giới ngay bên trong JVM (cả <code>exports</code> lúc biên dịch lẫn <code>opens</code> cho reflection lúc chạy), còn <code>jlink</code> đóng gói hẳn một bản runtime JDK tối thiểu chỉ chứa các module ứng dụng thật sự cần.</li>
</ul>
</div>
<h3>Một câu hỏi chung sau cả tám câu</h3>
<p>Cả tám câu trong bài kiểm tra này đều đo cùng một phản xạ của kỹ sư Java 3–4 năm khi bảo trì hoặc nâng cấp hệ thống: <strong>ranh giới chính xác mà <code>javac</code>, đồ thị module hay HotSpot JVM đang siết ở lúc biên dịch so với lúc khởi động và lúc chạy là gì?</strong> Bytecode Preview mang <code>minor 65535</code> từ chối nạp nếu thiếu <code>--enable-preview</code>; <code>opens</code> mở được reflection nhưng bị <code>javac</code> chặn <code>import</code>; split package chạy êm trên <code>-cp</code> nhưng làm vỡ boot layer trên <code>--module-path</code>; <code>jlink</code> dựng sạch nhưng ra 0 provider <code>ServiceLoader</code> nếu quên thêm module cài đặt; cờ đã gỡ làm chết khởi động trừ khi bị <code>IgnoreUnrecognizedVMOptions</code> che giấu nguy hiểm; <code>Cleaner</code> bắt <code>this</code> rò rỉ âm thầm vĩnh viễn; và một fat JAR rơi mất <code>Multi-Release: true</code> âm thầm chạy code Java 8 ngay trên máy chủ JDK 21.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tệp class &amp; Ngôn ngữ</span><span class="lz-v"><code>major = 44 + N</code>, Preview <code>65535</code> (JEP 12) vs Incubator <code>0</code> (JEP 11), UTF-8 (JEP 400), <code>SequencedMap</code> (JEP 431), Helpful NPE (JEP 358)</span></div>
<div class="lz-layer"><span class="lz-k">Đồ thị module JPMS</span><span class="lz-v"><code>exports</code> vs <code>opens</code>, <code>ACC_MODULE</code>, split package, automatic module, JEP 396/403 (<code>--add-opens</code>), <code>jdeps</code> &amp; <code>jlink</code></span></div>
<div class="lz-layer"><span class="lz-k">Runtime HotSpot &amp; Vòng đời</span><span class="lz-v">Cờ Active → Deprecated → Obsolete → Expired, <code>jdeprscan --for-removal</code>, Security Manager, <code>--finalization=disabled</code> &amp; <code>Cleaner</code></span></div>
<div class="lz-layer"><span class="lz-k">Toàn vẹn &amp; Đóng gói</span><span class="lz-v">JEP 451 / 486 / 498 / 500 (<code>final</code> lớp thường vs <code>record</code>), Multi-Release JAR (JEP 238), ranh giới <code>javax.*</code> SE vs Jakarta EE</span></div>
</div>
<p>Dưới đây là mã nguồn và output chạy thật của cả tám câu, theo đúng thứ tự từ 1 tới 8 (mọi chương trình nằm trong <code>chay/jvc-7-5-quiz/</code>; chạy lại toàn bộ bằng <code>sh chay/jvc-7-5-quiz/chay.sh</code>). Mọi khối output đều được chép nguyên văn từ lần chạy thật trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi — số làn SIMD ở câu 1 phụ thuộc phần cứng CPU và số lần kích hoạt GC ở câu 7 phụ thuộc lịch GC trên máy bạn, còn cơ chế cốt lõi là giống hệt).</p>
<p><strong>Câu 1</strong> — Phiên bản tệp class (<code>major = 44 + N</code>), Preview (JEP 12 <code>minor 65535</code> chỉ trên lớp có dùng preview), Incubator (JEP 11 <code>minor 0</code>) và cờ VM Experimental. Các tệp nguồn: <code>chay/jvc-7-5-quiz/01a-thuong.java</code>, <code>01b-preview.java</code>, <code>01c-incubator.java</code></p>
<pre><code class="language-java">// 01a-thuong.java (khong dung API preview)
class Cau01Thuong {
    public static void main(String[] args) {
        System.out.println("Cau01Thuong: tinh nang chuan Java " + Runtime.version().feature());
    }
}

// 01b-preview.java (dung bien vo danh '_' JEP 443 preview tren JDK 21)
class Cau01DungPreview {
    record GiamGia(String ma, int phanTram) {}

    public static void main(String[] args) {
        Object o = new GiamGia("SALE20", 20);
        if (o instanceof GiamGia(_, int pt)) {
            System.out.println("Cau01DungPreview: phanTram=" + pt);
        }
    }
}

// 01c-incubator.java (dung jdk.incubator.vector, JEP 11)
import jdk.incubator.vector.IntVector;
import jdk.incubator.vector.VectorSpecies;

class Cau01IncubatorVector {
    static final VectorSpecies&lt;Integer&gt; SPECIES = IntVector.SPECIES_PREFERRED;

    public static void main(String[] args) {
        int lanes = SPECIES.length();
        int[] a = new int[lanes], b = new int[lanes], c = new int[lanes];
        for (int i = 0; i &lt; lanes; i++) { a[i] = i + 1; b[i] = (i + 1) * 10; }
        IntVector.fromArray(SPECIES, a, 0).add(IntVector.fromArray(SPECIES, b, 0)).intoArray(c, 0);
        System.out.println("Cau01IncubatorVector: lanes=" + lanes + " | c[0]=" + c[0] + " | c[1]=" + c[1]);
    }
}</code></pre>
<div class="out">1a. --release 17 (thuong) -&gt; minor version: 0 major version: 61
1b. --release 21 --enable-preview (khong dung preview) -&gt; minor version: 0 major version: 65
1c. --release 21 --enable-preview (co dung JEP 443 _) -&gt; minor version: 65535 major version: 65
1d. --add-modules jdk.incubator.vector -&gt; minor version: 0 major version: 65
--- Chay preview KHONG co --enable-preview ---
Error: LinkageError occurred while loading main class Cau01DungPreview
	java.lang.UnsupportedClassVersionError: Preview features are not enabled for Cau01DungPreview (class file version 65.65535). Try running with '--enable-preview'
--- Chay preview CO --enable-preview ---
Cau01DungPreview: phanTram=20
--- Chay incubator CO --add-modules ---
WARNING: Using incubator modules: jdk.incubator.vector
Cau01IncubatorVector: lanes=4 | c[0]=11 | c[1]=22
--- Chay -XX:+UseEpsilonGC thieu UnlockExperimentalVMOptions ---
Error: VM option 'UseEpsilonGC' is experimental and must be enabled via -XX:+UnlockExperimentalVMOptions.
Error: The unlock option must precede 'UseEpsilonGC'.</div>
<p>Chỉ <code>Cau01DungPreview</code> nhận dấu <code>minor version: 65535</code> (trói chặt vào JDK 21 + <code>--enable-preview</code>); cả <code>Cau01Thuong</code> biên dịch dưới <code>--enable-preview</code> lẫn lớp Incubator đều giữ <code>minor version: 0</code>, còn cờ Experimental từ chối khởi động trừ khi đặt <code>-XX:+UnlockExperimentalVMOptions</code> ở phía trước.</p>
<p><strong>Câu 2</strong> — API runtime JDK 21 (<code>Runtime.version()</code>, UTF-8 JEP 400, góc nhìn sống <code>SequencedMap.reversed()</code> JEP 431, Helpful NPE JEP 358) ghép cùng bản đồ JEP JDK 8 → 27. Lệnh: <code>java chay/jvc-7-5-quiz/02-moc-jdk-va-jep.java</code></p>
<pre><code class="language-java">import java.nio.charset.Charset;
import java.util.LinkedHashMap;
import java.util.SequencedMap;

class Cau02MocJdkVaJep {
    static class DonHang { KhachHang khach; }
    static class KhachHang { String hangThe; }

    public static void main(String[] args) {
        System.out.println("1. feature=" + Runtime.version().feature()
                + " | defaultCharset=" + Charset.defaultCharset().name());

        SequencedMap&lt;String, Integer&gt; diem = new LinkedHashMap&lt;&gt;();
        diem.put("A", 1);
        diem.put("B", 2);
        diem.put("C", 3);
        SequencedMap&lt;String, Integer&gt; dao = diem.reversed();
        dao.putFirst("D", 4); // chen vao cuoi map goc
        System.out.println("2. reversed.putFirst -&gt; goc=" + diem + " | dao=" + dao);

        DonHang dh = new DonHang();
        try {
            System.out.println(dh.khach.hangThe.toUpperCase());
        } catch (NullPointerException e) {
            System.out.println("3. Helpful NPE -&gt; " + e.getMessage());
        }
    }
}</code></pre>
<div class="out">1. feature=21 | defaultCharset=UTF-8
2. reversed.putFirst -&gt; goc={A=1, B=2, C=3, D=4} | dao={D=4, C=3, B=2, A=1}
3. Helpful NPE -&gt; Cannot read field "hangThe" because "&lt;local3&gt;.khach" is null</div>
<p><code>reversed()</code> là góc nhìn sống (live view) trỏ thẳng vào <code>diem</code>, còn Helpful NPE (bật mặc định từ JDK 15) gọi đích danh trường bị <code>null</code>. Bảng dưới đây tách bạch phần API JDK 21 đã chạy thật trên máy soạn với các mốc JEP hậu 21 chỉ đối chiếu từ đặc tả chính thức OpenJDK (chưa chạy được trên máy soạn vì chỉ cài JDK 21.0.9):</p>
<table>
<thead><tr><th>JDK</th><th>JEP</th><th>Trạng thái</th><th>Kiểm bằng cách nào</th></tr></thead>
<tbody>
<tr><td>JDK 21 (LTS)</td><td>JEP 400 / 431 / 358</td><td>Chính thức (UTF-8, <code>SequencedMap</code>, Helpful NPE)</td><td>Chạy thật trong <code>02-moc-jdk-va-jep.java</code> trên JDK 21.0.9</td></tr>
<tr><td>JDK 21</td><td>JEP 430 (String Templates)</td><td>Preview ở 21, về sau <strong>bị rút</strong> (không còn từ 23+)</td><td>Tra mục lục JEP OpenJDK (không phụ thuộc vào nó)</td></tr>
<tr><td>JDK 24</td><td>JEP 491</td><td>Chính thức: <code>synchronized</code> hết ghim virtual thread</td><td>Tra đặc tả JEP OpenJDK (chưa chạy trên máy JDK 21.0.9)</td></tr>
<tr><td>JDK 25 (LTS)</td><td>JEP 506</td><td>Chính thức: Scoped Values hoàn thiện</td><td>Tra đặc tả JEP OpenJDK (chưa chạy trên máy JDK 21.0.9)</td></tr>
<tr><td>JDK 25 → 27</td><td>JEP 519 → JEP 534</td><td>Compact Object Headers: cờ product bật tay (25) → mặc định (27)</td><td>Tra đặc tả JEP OpenJDK (chưa chạy trên máy JDK 21.0.9)</td></tr>
<tr><td>JDK 27</td><td>JEP 533</td><td>Structured Concurrency: vẫn là <strong>Preview</strong> (lần 7)</td><td>Tra đặc tả JEP OpenJDK (chưa chạy trên máy JDK 21.0.9)</td></tr>
</tbody>
</table>
<p><strong>Câu 3</strong> — JPMS <code>exports</code> so với <code>opens</code>, lớp <code>public</code> đóng kín bị chặn phản chiếu, và siêu dữ liệu <code>module-info.class</code>. Thư mục nguồn: <code>chay/jvc-7-5-quiz/03-modules/</code> &amp; <code>03-bad-import/</code></p>
<pre><code class="language-java">// kho.giao.dich/module-info.java
module kho.giao.dich {
    exports vn.quiz.gd.api;
    opens vn.quiz.gd.dulieu; // CHI mo reflection luc chay (khong exports!)
    // vn.quiz.gd.mat (chua lop public KhoaBiMat) khong exports cung khong opens
}

// kho.giao.dich — hai lop tra ve qua ham factory trong goi da exports
package vn.quiz.gd.dulieu;
public class HoSoMo { private final long soTien; public HoSoMo(long s) { this.soTien = s; } }

package vn.quiz.gd.mat;
public class KhoaBiMat { private final String maKhoa; public KhoaBiMat(String m) { this.maKhoa = m; } }

package vn.quiz.gd.api;
public class CongGiaoDich {
    public static Object taoHoSo() { return new vn.quiz.gd.dulieu.HoSoMo(500_000L); }
    public static Object taoKhoa() { return new vn.quiz.gd.mat.KhoaBiMat("SECRET-XYZ"); }
}

// kho.kiem.toan/module-info.java
module kho.kiem.toan {
    requires kho.giao.dich;
}

// kho.kiem.toan/vn/quiz/kt/Cau03KiemToan.java
Object hoSo = CongGiaoDich.taoHoSo(); // the hien cua vn.quiz.gd.dulieu.HoSoMo
Field fTien = hoSo.getClass().getDeclaredField("soTien");
fTien.setAccessible(true);
System.out.println("1. reflect opens (vn.quiz.gd.dulieu) -&gt; soTien=" + fTien.get(hoSo));

Object khoa = CongGiaoDich.taoKhoa(); // the hien cua vn.quiz.gd.mat.KhoaBiMat
Field fKhoa = khoa.getClass().getDeclaredField("maKhoa");
fKhoa.setAccessible(true); // no InaccessibleObjectException!</code></pre>
<div class="out">--- Chay kho.kiem.toan ---
1. reflect opens (vn.quiz.gd.dulieu) -&gt; soTien=500000
2. reflect dong kin (vn.quiz.gd.mat) -&gt; InaccessibleObjectException
--- Thu javac import goi chi opens (khong exports) ---
chay/jvc-7-5-quiz/03-bad-import/kho.thu.dung/vn/quiz/thu/ThuImportOpens.java:3: error: package vn.quiz.gd.dulieu is not visible
import vn.quiz.gd.dulieu.HoSoMo;
                 ^
  (package vn.quiz.gd.dulieu is declared in module kho.giao.dich, which does not export it)
--- javap -v module-info.class (flags &amp; super_class) ---
  flags: (0x8000) ACC_MODULE
  super_class: #0</div>
<p><code>opens</code> cho phép framework soi trường <code>private</code> lúc chạy mà vẫn ẩn gói khỏi lệnh <code>import</code> lúc biên dịch; gói không export lẫn không open chặn reflection ngay cả trên lớp <code>public</code>; và <code>module-info.class</code> mang cờ <code>ACC_MODULE (0x8000)</code> cùng <code>super_class: #0</code>.</p>
<p><strong>Câu 4</strong> — Split package trên <code>-cp</code> so với <code>--module-path</code> và cách suy tên automatic module từ tên tệp JAR cũ. Thư mục nguồn: <code>chay/jvc-7-5-quiz/04-split/</code> &amp; <code>04-legacy/</code></p>
<pre><code class="language-java">// mod.don.hang export vn.quiz.chung (MaDon.MA = "DH-2026-01")
// mod.van.chuyen export vn.quiz.chung (MaVanDon.MA = "VD-2026-99")
class Cau04ChaySplit {
    public static void main(String[] args) {
        System.out.println("classpath OK -&gt; " + MaDon.MA + " + " + MaVanDon.MA
                + " | module=" + Cau04ChaySplit.class.getModule().isNamed());
    }
}
// JAR cu khong co module-info.class lan Automatic-Module-Name: ct-ky-so-3.4.0.jar</code></pre>
<div class="out">--- 1. Chay split package tren -cp (classpath) ---
classpath OK -&gt; DH-2026-01 + VD-2026-99 | module=false
--- 2. Chay split package tren --module-path ---
Error occurred during initialization of boot layer
java.lang.LayerInstantiationException: Package vn.quiz.chung in both module mod.don.hang and module mod.van.chuyen
--- 3. jar --describe-module cho ct-ky-so-3.4.0.jar ---
No module descriptor found. Derived automatic module.
ct.ky.so@3.4.0 automatic
requires java.base mandated
contains vn.quiz.kyso</div>
<p>Trên <code>-cp</code> mọi thứ gom vào cùng một unnamed module (<code>module=false</code>) nên split package chạy qua; trên <code>--module-path</code>, hai module trùng gói làm vỡ boot layer với <code>LayerInstantiationException</code>, còn JAR thường thành automatic module mang tên suy từ chính tên tệp (<code>ct.ky.so@3.4.0</code>).</p>
<p><strong>Câu 5</strong> — Đóng gói mạnh (JEP 396/403) trên <code>java.util.UUID.mostSigBits</code> cộng thêm <code>jdeps</code>/<code>jlink</code> bỏ sót provider của <code>ServiceLoader</code>. Tệp nguồn: <code>chay/jvc-7-5-quiz/05a-phan-chieu-uuid.java</code> &amp; <code>05b-spi/</code></p>
<pre><code class="language-java">// 05a-phan-chieu-uuid.java
UUID id = UUID.fromString("123e4567-e89b-12d3-a456-426614174000");
Field f = UUID.class.getDeclaredField("mostSigBits");
f.setAccessible(true);
System.out.println("UUID.mostSigBits=" + f.getLong(id));

// 05b-spi: quiz.cli requires quiz.spi + uses vn.quiz.spi.BoThanhToan
//          quiz.impl requires quiz.spi + provides BoThanhToan with ThanhToanNoiDia
List&lt;String&gt; ds = ServiceLoader.load(BoThanhToan.class).stream()
        .map(p -&gt; p.get().tenCong())
        .toList();
System.out.println("ServiceLoader soProvider=" + ds.size() + " | ds=" + ds
        + " | bootModules=" + ModuleLayer.boot().modules().size());</code></pre>
<div class="out">--- 1a. Mac dinh JDK 21 ---
Bi chan: InaccessibleObjectException -&gt; Unable to make field private final long java.util.UUID.mostSigBits accessible: module java.base does not "opens java.util" to unnamed module @15db9742
--- 1b. --illegal-access=permit ---
OpenJDK 64-Bit Server VM warning: Ignoring option --illegal-access=permit; support was removed in 17.0
Bi chan: InaccessibleObjectException -&gt; Unable to make field private final long java.util.UUID.mostSigBits accessible: module java.base does not "opens java.util" to unnamed module @15db9742
--- 1c. --add-exports java.base/java.util=ALL-UNNAMED ---
Bi chan: InaccessibleObjectException -&gt; Unable to make field private final long java.util.UUID.mostSigBits accessible: module java.base does not "opens java.util" to unnamed module @a09ee92
--- 1d. --add-opens java.base/java.util=ALL-UNNAMED ---
UUID.mostSigBits=1314564453825188563
--- 2a. jdeps --print-module-deps tren quiz.cli.jar ---
java.base,quiz.spi
--- 2b. jlink --add-modules quiz.cli (thieu provider) ---
ServiceLoader soProvider=0 | ds=[] | bootModules=3
--- 2c. jlink --suggest-providers vn.quiz.spi.BoThanhToan ---
Suggested providers:
  quiz.impl provides vn.quiz.spi.BoThanhToan used by quiz.cli
--- 2d. jlink --add-modules quiz.cli,quiz.impl (du provider) ---
ServiceLoader soProvider=1 | ds=[NAPAS-LOCAL] | bootModules=4
--- 2e. jlink --add-modules quiz.cli --bind-services (keo them provider bac cau) ---
ServiceLoader soProvider=1 | ds=[NAPAS-LOCAL] | bootModules=48</div>
<p>Chỉ <code>--add-opens</code> mở được reflection sâu (và gọi API công khai <code>id.getMostSignificantBits()</code> bỏ hẳn nhu cầu reflection). Với <code>jlink</code>, truyền <code>--bind-services</code> là phương án thay thế <code>--suggest-providers</code> giúp tự nạp mọi provider của các service mà các module trong ảnh dùng (kể cả service của <code>java.base</code>) kèm phụ thuộc bắc cầu — trên mẫu này nó tìm được <code>NAPAS-LOCAL</code> nhưng làm ảnh phình từ <strong>4 module lên tới 48 module</strong>, nên trên production vẫn ưu tiên tra bằng <code>--suggest-providers</code> rồi thêm tường minh <code>--add-modules</code>.</p>
<p><strong>Câu 6</strong> — Vòng đời cờ HotSpot khi bê Dockerfile Java 8 sang JDK 21 (và JEP 474/490 <code>ZGenerational</code> trên JDK 23–24). Các lệnh chạy trong <code>chay/jvc-7-5-quiz/chay.sh</code>:</p>
<pre><code class="language-bash">java -XX:+UseConcMarkSweepGC -version
java -XX:+UseBiasedLocking -version
java -XX:MaxRAMFraction=2 -version
java -XX:+IgnoreUnrecognizedVMOptions -XX:+UseConcMarkSweepGC -XX:+PrintFlagsFinal -version</code></pre>
<div class="out">--- 1. -XX:+UseConcMarkSweepGC ---
Unrecognized VM option 'UseConcMarkSweepGC'
Error: Could not create the Java Virtual Machine.
exit=1
--- 2. -XX:+UseBiasedLocking ---
Unrecognized VM option 'UseBiasedLocking'
Error: Could not create the Java Virtual Machine.
exit=1
--- 3. -XX:MaxRAMFraction=2 ---
OpenJDK 64-Bit Server VM warning: Option MaxRAMFraction was deprecated in version 10.0 and will likely be removed in a future release.
openjdk version "21.0.9" 2025-10-21
exit=0
--- 4. -XX:+IgnoreUnrecognizedVMOptions -XX:+UseConcMarkSweepGC ---
   double MaxRAMPercentage                         = 25.000000                                 {product} {default}
     bool UseG1GC                                  = true                                      {product} {ergonomic}
openjdk version "21.0.9" 2025-10-21</div>
<p>Cả CMS (JEP 363) lẫn BiasedLocking (JEP 374) đều đã hết hạn/bị gỡ trên JDK 21 (exit 1), <code>MaxRAMFraction</code> ở trạng thái deprecated (exit 0 kèm cảnh báo — đổi sang <code>-XX:MaxRAMPercentage</code>), và <code>IgnoreUnrecognizedVMOptions</code> âm thầm che cờ chết cực nguy hiểm. Với <code>-XX:+/-ZGenerational</code>, cờ đổi trạng thái theo từng nấc: <strong>JDK 23 JEP 474</strong> (bật mặc định ZGC thế hệ và <em>deprecated</em> cờ) → <strong>JDK 24 JEP 490</strong> (gỡ ZGC không thế hệ và chuyển cờ sang <em>obsolete</em>: cảnh báo rồi bỏ qua, không làm vỡ khởi động) → bản sau hết hạn/gỡ hẳn (đối chiếu từ đặc tả JEP 474/490; chưa chạy được trên máy soạn vì chỉ có JDK 21.0.9).</p>
<p><strong>Câu 7</strong> — <code>jdeprscan --release 21 --for-removal</code> bất chấp <code>@SuppressWarnings("removal")</code>, <code>Thread.stop()</code> &amp; Security Manager trên JDK 21, và <code>--finalization=disabled</code> so với <code>Cleaner</code> bắt <code>this</code>. Tệp nguồn: <code>chay/jvc-7-5-quiz/07a-ma-cu-audit.java</code> &amp; <code>07b-cleaner-vs-finalize.java</code></p>
<pre><code class="language-java">// 07a-ma-cu-audit.java (@SuppressWarnings("removal") mang RetentionPolicy.SOURCE)
class Cau07KhoKetNoiCu {
    @SuppressWarnings("removal")
    @Override protected void finalize() throws Throwable { super.finalize(); }

    @SuppressWarnings("removal")
    public static void main(String[] args) {
        System.out.println("1. getSecurityManager -&gt; " + System.getSecurityManager());
        try { System.setSecurityManager(new SecurityManager()); }
        catch (UnsupportedOperationException e) { System.out.println("2. setSecurityManager -&gt; " + e.getClass().getSimpleName()); }
        try { Thread.currentThread().stop(); }
        catch (UnsupportedOperationException e) { System.out.println("3. Thread.stop() -&gt; " + e.getClass().getSimpleName()); }
    }
}

// 07b-cleaner-vs-finalize.java — Cleaner sai (bat 'this') so voi Cleaner dung (trang thai static)
static class TaiNguyenCleanerSai {
    final String ten = "BAT-THIS";
    final Cleaner.Cleanable cleanable;
    TaiNguyenCleanerSai() {
        // LOI: lambda doc this.ten -&gt; bat tham chieu manh toi chinh 'this'
        this.cleanable = CLEANER.register(this, () -&gt; {
            if (this.ten != null) demCleanerSai.incrementAndGet();
        });
    }
}

static class TaiNguyenCleanerDung implements AutoCloseable {
    static final class TrangThaiDon implements Runnable { // lop long static: KHONG giu 'this'
        @Override public void run() { demCleanerDung.incrementAndGet(); }
    }
    private final Cleaner.Cleanable cleanable;
    TaiNguyenCleanerDung() { this.cleanable = CLEANER.register(this, new TrangThaiDon()); }
    @Override public void close() { cleanable.clean(); } // idempotent: chay toi da 1 lan
}</code></pre>
<div class="out">--- 1a. jdeprscan --release 21 --for-removal (bat chap @SuppressWarnings) ---
class Cau07KhoKetNoiCu uses deprecated class java/lang/SecurityManager (forRemoval=true)
class Cau07KhoKetNoiCu uses deprecated method java/lang/Object::finalize()V (forRemoval=true)
class Cau07KhoKetNoiCu uses deprecated method java/lang/System::getSecurityManager()Ljava/lang/SecurityManager; (forRemoval=true)
class Cau07KhoKetNoiCu uses deprecated method java/lang/System::setSecurityManager(Ljava/lang/SecurityManager;)V (forRemoval=true)
class Cau07KhoKetNoiCu uses deprecated method java/lang/Thread::stop()V (forRemoval=true)
class Cau07KhoKetNoiCu overrides deprecated method java/lang/Object::finalize()V (forRemoval=true)
--- 1b. Chay Cau07KhoKetNoiCu tren JDK 21 ---
1. getSecurityManager -&gt; null
2. setSecurityManager -&gt; UnsupportedOperationException
3. Thread.stop() -&gt; UnsupportedOperationException
--- 2a. Cleaner vs Finalize (mac dinh JDK 21) ---
finalize=1 | cleanerSai=0 | cleanerDung=2
--- 2b. Cleaner vs Finalize (--finalization=disabled) ---
finalize=0 | cleanerSai=0 | cleanerDung=2</div>
<p>Vì sao <code>TaiNguyenCleanerSai</code> rò rỉ vĩnh viễn? <code>Cleaner</code> giữ tham chiếu mạnh tới lambda đã đăng ký, còn lambda lại giữ tham chiếu mạnh tới <code>this</code> (qua <code>this.ten</code>), nên GC không bao giờ thu hồi được đối tượng để nó chuyển sang phantom-reachable. Theo cơ chế, <strong>ba kết quả là chắc chắn</strong>: <code>cleanerSai=0</code>, gọi <code>close()</code> hai lần chỉ cộng <code>+1</code> (vì <code>Cleanable.clean()</code> chạy tối đa 1 lần), và <code>--finalization=disabled</code> đảm bảo <code>finalize=0</code>; còn số lần dọn dự phòng nhờ GC phụ thuộc lịch chạy <code>System.gc()</code> (mặc định thường ra <code>finalize=1</code> và <code>cleanerDung=2</code> trên JDK 21, như lần chạy thật ở trên). Về Security Manager: JEP 411 (JDK 17) deprecate để gỡ; từ JDK 18 (<code>JDK-8270380</code>) <code>setSecurityManager</code> mặc định ném <code>UnsupportedOperationException</code> khi thiếu <code>-Djava.security.manager=allow</code>; JEP 486 (JDK 24) gỡ/vô hiệu hoá hẳn.</p>
<p><strong>Câu 8</strong> — Integrity by Default (sửa trường <code>private final</code> trên lớp thường so với <code>record</code>, JEP 500), bẫy Multi-Release JAR (JEP 238) mất header manifest khi gộp fat JAR, và ranh giới <code>javax.*</code> Java SE so với Jakarta EE. Tệp nguồn: <code>chay/jvc-7-5-quiz/08a-integrity-final.java</code>, <code>08b-mrjar/</code> &amp; <code>08c-javax-se.java</code></p>
<pre><code class="language-java">// 08a-integrity-final.java
static class HanMucThuong {
    private final int toiDa;
    HanMucThuong(int toiDa) { this.toiDa = toiDa; }
    int layToiDa() { return toiDa; }
}
record HanMucRecord(int toiDa) {}
// Sua ca hai bang Field.setAccessible(true) + setInt(obj, 999)

// 08b-mrjar: quiz-ma-hoa-mr.jar (co Multi-Release: true)
//         so voi quiz-ma-hoa-mat-manifest.jar (gop lai lam roi Multi-Release: true)

// 08c-javax-se.java — cac goi javax.* Java SE con trong JDK; javax.servlet da thanh jakarta.servlet
for (String ten : new String[]{"javax.sql.DataSource", "javax.crypto.Cipher",
        "javax.net.ssl.SSLContext", "javax.servlet.Servlet"}) {
    Class&lt;?&gt; c = Class.forName(ten); // in module JDK, hoac no ClassNotFoundException voi javax.servlet
}</code></pre>
<div class="out">--- 1. Reflection sua truong private final: class thuong vs record ---
1. class thuong (final) -&gt; f1.getInt=999 | layToiDa=999
2. record (final) -&gt; IllegalAccessException: Can not set final int field Cau08IntegrityFinal$HanMucRecord.toiDa to (int)999
--- 2a. Chay MR-JAR dung (co Multi-Release: true) ---
NHANH-JDK21:0aff
--- 2b. Chay fat JAR mat header Multi-Release: true ---
NHANH-JDK8:0aff
--- 2c. jdeps KHONG co --multi-release ---
Error: quiz-ma-hoa-mr.jar is a multi-release jar file but --multi-release option is not set
--- 2d. jdeps CO --multi-release 21 ---
java.base
--- 3. javax.* SE trong JDK 21 so voi javax.servlet (Jakarta EE) ---
javax.sql.DataSource -&gt; JDK module: java.sql
javax.crypto.Cipher -&gt; JDK module: java.base
javax.net.ssl.SSLContext -&gt; JDK module: java.base
javax.servlet.Servlet -&gt; ClassNotFoundException (Jakarta EE -&gt; jakarta.servlet)</div>
<p>Trường của <code>record</code> đã là trusted final từ JDK 16 (chặn reflection ngay lập tức), trường <code>final</code> của lớp thường vẫn bị sửa trên JDK 21 cho tới khi JEP 500 (JDK 26) chuẩn bị khoá chặt, và rơi mất dòng <code>Multi-Release: true</code> khiến MR-JAR âm thầm tụt về lớp gốc JDK 8 mà không báo một dòng lỗi nào. Cuối cùng, như phần 3 cho thấy (và chi tiết ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-7-3-nang-cap-java">bài 7.3</a>), các gói Java SE như <code>javax.sql</code>, <code>javax.crypto</code> và <code>javax.net.ssl</code> vẫn nằm trong module chuẩn của JDK nên phải giữ nguyên <code>javax.*</code>, còn gói Enterprise như <code>javax.servlet</code> đã chuyển sang <code>jakarta.servlet</code>.</p>
<h3>Ở công ty &amp; câu phỏng vấn viên sẽ đào sâu ("vì sao?")</h3>
<div class="note-ct">
<p><strong>Ba kiểu sự cố production đứng sau Chương 7:</strong></p>
<ul>
<li><strong>Dockerfile Java 8 sao chép thẳng lên VPS/cloud rồi che cờ chết:</strong> ví dụ, giả sử một nhóm nâng dịch vụ Java 8 chạy trong Docker lên JDK 21 gặp <code>Unrecognized VM option 'UseConcMarkSweepGC'</code>, bèn thêm <code>-XX:+IgnoreUnrecognizedVMOptions</code> để deploy xanh nhanh, rồi bỏ sót lỗi gõ nhầm như <code>-XX:MaxRAMPercentge=75.0</code> — khiến container âm thầm chạy bằng mặc định (<code>UseG1GC=true</code>, <code>MaxRAMPercentage=25.0</code>, câu 6).</li>
<li><strong>Ảnh <code>jlink</code> chỉ vỡ ở lời gọi HTTPS hoặc SPI đầu tiên trên staging:</strong> dựng runtime gọn từ <code>jdeps --print-module-deps</code> qua hết unit test, rồi lên staging mới nổ vì thiếu module provider của <code>ServiceLoader</code> (câu 5) hoặc thiếu <code>jdk.crypto.ec</code> cho TLS trên JDK ≤ 21 (từ JDK 22 đã gộp vào <code>java.base</code>).</li>
<li><strong>Build fat JAR âm thầm đẩy các thư viện Multi-Release JAR về code Java 8:</strong> khi cấu hình Maven Shade hoặc bước gộp JAR làm rơi dòng <code>Multi-Release: true</code> khỏi <code>MANIFEST.MF</code>, các thư mục theo phiên bản bên trong phụ thuộc MR-JAR sẽ bị bỏ qua hoàn toàn — ví dụ Log4j 2 có <code>META-INF/versions/9/</code> dùng <code>StackWalker</code> thay cho cách dò stack chậm hơn trên Java 8, hay thư viện như Jackson đặt <code>module-info.class</code> trong <code>META-INF/versions/9/</code> — nên JVM âm thầm rơi về lớp gốc Java 8 mà không in bất kỳ lỗi nào (câu 8).</li>
</ul>
</div>
<h4>Bên trong JDK 21: ba bằng chứng mã nguồn sau Câu 4 &amp; 7</h4>
<p>Thay vì học thuộc lòng quy tắc, hãy đọc thẳng các dòng mã JDK 21.0.9 thật chặn split package lúc dựng boot layer (trích từ <code>src.zip</code> JDK 21.0.9: <code>java.base/jdk/internal/module/ModuleBootstrap.java</code>; layer tuỳ biến chạy bước kiểm tương ứng ở <code>ModuleLayer.checkForDuplicatePkgs</code>), gắn cờ gỡ <code>finalize()</code> và bảo đảm tính idempotent của <code>Cleaner.Cleanable.clean()</code> (hai đoạn sau nằm trong <code>ngu-canh/jdk-src/</code>):</p>
<pre><code class="language-java">// 1) Câu 4 — JDK 21.0.9 src.zip: java.base/jdk/internal/module/ModuleBootstrap.java (dòng 512-530)
private static void checkSplitPackages(Configuration cf,
                                       Function&lt;String, ClassLoader&gt; clf) {
    Map&lt;String, String&gt; packageToModule = new HashMap&lt;&gt;();
    for (ResolvedModule resolvedModule : cf.modules()) {
        ModuleDescriptor descriptor = resolvedModule.reference().descriptor();
        String name = descriptor.name();
        ClassLoader loader = clf.apply(name);
        if (loader == null || loader instanceof BuiltinClassLoader) {
            for (String p : descriptor.packages()) {
                String other = packageToModule.putIfAbsent(p, name);
                if (other != null) {
                    String msg = "Package " + p + " in both module "
                                 + name + " and module " + other;
                    throw new LayerInstantiationException(msg);
                }
            }
        }
    }
}

// 2) Câu 7 — ngu-canh/jdk-src/Object.java (dòng 591-592): vì sao jdeprscan --for-removal bắt finalize()
@Deprecated(since="9", forRemoval=true)
protected void finalize() throws Throwable { }

// 3) Câu 7 — ngu-canh/jdk-src/Cleaner.java (dòng 221-239): PhantomCleanableRef và clean() chạy tối đa 1 lần
public Cleanable register(Object obj, Runnable action) {
    Objects.requireNonNull(obj, "obj");
    Objects.requireNonNull(action, "action");
    return new CleanerImpl.PhantomCleanableRef(obj, this, action);
}
public interface Cleanable {
    void clean(); // huỷ đăng ký và chạy tác vụ dọn TỐI ĐA MỘT LẦN bất kể gọi lặp lại
}</code></pre>
<ul>
<li><strong>"Vì sao <code>javac --release 21 --enable-preview</code> không đóng dấu <code>minor 65535</code> lên mọi lớp trong module, và vì sao đưa bytecode preview lên production vẫn rủi ro?"</strong> — <em>Trả lời mẫu:</em> Từ JDK 17 (cập nhật JEP 12), <code>javac</code> chỉ đóng dấu <code>minor 65535</code> lên những lớp thật sự chạm vào tính năng/API preview (<code>Cau01DungPreview</code> ở Câu 1, không phải <code>Cau01Thuong</code>). Tuy vậy, hễ có lớp mang <code>65.65535</code> thì lúc chạy bắt buộc phải bật <code>--enable-preview</code> VÀ lớp đó chỉ nạp được trên đúng phiên bản 21 — nâng lên JDK 25 buộc phải biên dịch lại, chưa kể API preview có thể đổi chữ ký hoặc bị rút hẳn (như String Templates JEP 430).</li>
<li><strong>"Vì sao <code>-cp</code> cho phép split package còn <code>--module-path</code> lại chặn ngay lúc khởi động — và vì sao ảnh <code>jlink</code> dựng từ <code>jdeps</code> vẫn có thể nạp 0 provider <code>ServiceLoader</code>?"</strong> — <em>Trả lời mẫu:</em> Trên <code>-cp</code>, mọi JAR đều được gom vào đúng một unnamed module của application class loader nên JPMS không kiểm quyền sở hữu gói theo từng module. Ngược lại, các named module trên <code>--module-path</code> bắt buộc mỗi gói trong cùng layer/loader chỉ thuộc đúng một module, được <code>ModuleBootstrap.checkSplitPackages</code> kiểm ngay lúc dựng boot layer (ném <code>LayerInstantiationException</code> trước khi <code>main()</code> kịp chạy). Riêng với <code>jlink</code>, <code>jdeps</code> chỉ phân tích tĩnh tham chiếu trong bytecode nên không thấy lớp cài đặt <code>ServiceLoader</code> khai báo qua <code>provides ... with ...</code>; vì vậy <code>jlink --add-modules</code> sẽ bỏ sót chúng cho tới khi bạn tra bằng <code>jlink --suggest-providers</code> rồi thêm tường minh (gọn hơn <code>--bind-services</code> vốn kéo theo các provider bắc cầu của mọi service trong ảnh: 48 module so với 4 ở Câu 5).</li>
<li><strong>"Nếu một thư viện cũ cần phản chiếu vào <code>java.base</code>, vì sao truyền <code>--add-exports</code> vẫn thất bại và hướng xử lý lâu dài là gì?"</strong> — <em>Trả lời mẫu:</em> <code>--add-exports</code> chỉ mở kiểu/thành viên <code>public</code> của một gói (mà <code>java.base</code> vốn đã export <code>java.util</code> sẵn); gọi <code>setAccessible(true)</code> vào trường <code>private</code> bắt buộc cần <code>--add-opens</code>. Về lâu dài, xem mọi dòng <code>--add-opens</code> là nợ kỹ thuật phải ghi sổ: nâng bản thư viện mới (hoặc thay reflection bằng API công khai như <code>UUID.getMostSignificantBits()</code>) rồi gỡ cờ ngay khi CI chạy xanh không cần nó.</li>
<li><strong>"Vì sao <code>jdeprscan --release 21 --for-removal</code> vẫn báo lỗi sau khi lập trình viên gắn <code>@SuppressWarnings("removal")</code> cho log build Maven êm ru?"</strong> — <em>Trả lời mẫu:</em> <code>@SuppressWarnings</code> mang <code>RetentionPolicy.SOURCE</code> nên chỉ tắt cảnh báo của <code>javac</code> rồi bị vứt bỏ trước khi ghi tệp <code>.class</code>. Vì <code>jdeprscan</code> quét trực tiếp bytecode đã biên dịch nên nó vẫn phát hiện đủ mọi lời gọi và hàm ghi đè sắp bị gỡ — rất tốt để làm cổng chặn trên CI. <em>Đào sâu — "Nếu muốn kiểm tra sẵn sàng lên JDK 25 thì sao?"</em>: cờ <code>--release 21</code> chỉ biết các API bị gỡ tới bản 21; bạn phải chạy lại <code>jdeprscan --release 25 --for-removal</code> bằng bộ công cụ JDK 25 để bắt thêm những API bị deprecate hoặc gỡ trong chặng 22–25.</li>
<li><strong>"Nếu đồng nghiệp gán cứng <code>private final int toiDa = 100;</code> ngay ở khai báo trường thay vì trong constructor, rồi dùng reflection đổi thành 999 trên JDK 21 thì sao?"</strong> — <em>Trả lời mẫu:</em> Trường <code>final</code> kiểu nguyên thuỷ hoặc <code>String</code> khởi tạo bằng biểu thức hằng lúc biên dịch (JLS §15.29) có thể bị <code>javac</code> thế thẳng hằng số vào chỗ đọc (<code>layToiDa()</code> trả hằng bytecode <code>100</code> dù <code>Field.getInt()</code> đọc ra <code>999</code>!). Còn với trường <code>final</code> gán trong constructor, trình biên dịch JIT vẫn ngại hằng hoá vì reflection có thể sửa ngầm — đó là lý do JEP 500 (JDK 26) chuẩn bị biến <code>final</code> thành bất biến thật, giống cơ chế mà <code>record</code> đã áp từ JDK 16.</li>
<li><strong>"Khi nâng một dịch vụ Java 8 trên production lên JDK 21/25, vì sao kỹ sư có kinh nghiệm tách riêng bước đổi runtime JDK khỏi bước nâng <code>--release</code> và bước viết lại cú pháp mới?"</strong> — <em>Trả lời mẫu:</em> Tách bước giúp cô lập bán kính ảnh hưởng và rollback dễ dàng. Bước đầu chạy chính bytecode cũ trên runtime JDK 21 để lộ sạch lỗi cờ JVM, đóng gói mạnh JEP 403, TLS/CLDR hay API bị gỡ mà chưa đụng dòng code nghiệp vụ nào. Chỉ khi production đã chạy ổn định mới nâng <code>--release 21</code>, và chỉ ở các PR riêng mới refactor sang <code>record</code>, pattern matching hay virtual thread — để lỗi nghiệp vụ không bao giờ trộn lẫn với lỗi nâng nền tảng.</li>
</ul>
<p>Tiếp theo: Chương 8 mở mảng đa luồng với <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-1-thread-vong-doi">bài 8.1</a> — Vòng đời Thread: sáu trạng thái nhìn bằng <code>jstack</code>, giao thức <code>interrupt</code>, luồng daemon và <code>join</code>.</p>
<p>📌 Đọc thêm trong đặc tả và các JEP chính thức của OpenJDK đứng sau bộ câu hỏi này:</p>
<a class="link-card" href="https://openjdk.org/projects/jdk/21/" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">OpenJDK JDK 21 Project &amp; Danh sách JEP</span><span class="lc-sub">Mục lục chính thức các JEP của bản JDK 21 LTS (431, 439, 444, 451...) đứng sau câu 1 và 2.</span></span></a>
<a class="link-card" href="https://openjdk.org/jeps/12" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">OpenJDK JEP 12 — Preview Features</span><span class="lc-sub">Quy tắc chính thức về --enable-preview, dấu minor version 65535 và ràng buộc phiên bản đứng sau câu 1.</span></span></a>
<a class="link-card" href="https://openjdk.org/jeps/261" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">OpenJDK JEP 261 — Module System</span><span class="lc-sub">Module path, unnamed/automatic module, exports so với opens, split package và ServiceLoader đứng sau câu 3–5.</span></span></a>
<a class="link-card" href="https://openjdk.org/jeps/403" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">OpenJDK JEP 403 — Strongly Encapsulate JDK Internals</span><span class="lc-sub">Gỡ cờ --illegal-access ở JDK 17 và chuyển sang mở tường minh bằng --add-opens đứng sau câu 5.</span></span></a>
<a class="link-card" href="https://openjdk.org/jeps/421" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">OpenJDK JEP 421 — Deprecate Finalization for Removal</span><span class="lc-sub">Vì sao finalize() bị đánh dấu sắp gỡ, cách chạy --finalization=disabled và chuyển sang Cleaner đứng sau câu 7.</span></span></a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "On JDK 21, a build compiles four files: (1a) Cau01Thuong (no preview features) with javac --release 17; (1b) Cau01Thuong with javac --release 21 --enable-preview; (1c) Cau01DungPreview (uses JEP 443 unnamed pattern '_') with javac --release 21 --enable-preview; (1d) Cau01IncubatorVector (uses jdk.incubator.vector) with --add-modules jdk.incubator.vector. Then someone runs Cau01DungPreview WITHOUT --enable-preview, and runs java -XX:+UseEpsilonGC -version WITHOUT -XX:+UnlockExperimentalVMOptions. What does the real JDK 21 run show?|||Trên JDK 21, bản build biên dịch bốn trường hợp: (1a) Cau01Thuong (không dùng tính năng preview) với javac --release 17; (1b) Cau01Thuong với javac --release 21 --enable-preview; (1c) Cau01DungPreview (dùng biến vô danh '_' JEP 443) với javac --release 21 --enable-preview; (1d) Cau01IncubatorVector (dùng jdk.incubator.vector) với --add-modules jdk.incubator.vector. Sau đó chạy Cau01DungPreview KHÔNG có --enable-preview, và chạy java -XX:+UseEpsilonGC -version KHÔNG có -XX:+UnlockExperimentalVMOptions. Lần chạy thật trên JDK 21 cho thấy gì?",
            "options": [
              "1a=61.0, 1b=65.65535 (because --enable-preview stamps every compiled class), 1c=65.65535, 1d=65.65535 (incubator also stamps 65535); running 1c fails with UnsupportedClassVersionError; EpsilonGC prints a warning and starts|||1a=61.0, 1b=65.65535 (vì --enable-preview đóng dấu mọi lớp biên dịch), 1c=65.65535, 1d=65.65535 (incubator cũng đóng dấu 65535); chạy 1c nổ UnsupportedClassVersionError; EpsilonGC in cảnh báo rồi vẫn chạy",
              "1a=61.0, 1b=65.0 (no preview API used), 1c=65.65535, 1d=65.0 (incubator stays minor 0); running 1c without --enable-preview throws UnsupportedClassVersionError; EpsilonGC refuses to start until -XX:+UnlockExperimentalVMOptions precedes it|||1a=61.0, 1b=65.0 (không dùng API preview), 1c=65.65535, 1d=65.0 (incubator giữ minor 0); chạy 1c thiếu --enable-preview nổ UnsupportedClassVersionError; EpsilonGC từ chối khởi động trừ khi đặt -XX:+UnlockExperimentalVMOptions trước nó",
              "1a=61.0, 1b=65.0, 1c=65.0 (minor 65535 is only stamped for incubator modules), 1d=65.65535; running 1c without --enable-preview prints phanTram=20 with a warning; EpsilonGC fails with Unrecognized VM option|||1a=61.0, 1b=65.0, 1c=65.0 (minor 65535 chỉ đóng dấu cho module incubator), 1d=65.65535; chạy 1c thiếu --enable-preview vẫn in phanTram=20 kèm cảnh báo; EpsilonGC nổ Unrecognized VM option",
              "1a=55.0 (44+11), 1b=65.0, 1c=65.65535, 1d=65.0; running 1c without --enable-preview throws ClassNotFoundException; EpsilonGC starts normally on JDK 21 because JEP 318 made it a standard product flag|||1a=55.0 (44+11), 1b=65.0, 1c=65.65535, 1d=65.0; chạy 1c thiếu --enable-preview nổ ClassNotFoundException; EpsilonGC chạy bình thường trên JDK 21 vì JEP 318 đã biến nó thành cờ product chuẩn"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (real run: chay/jvc-7-5-quiz/01-phien-ban-duong-bang.txt, JDK 21.0.9). (1) Java class file major_version equals 44 + N (17 -> 61, 21 -> 65). Since JDK 17 (updated JEP 12), compiling with --enable-preview ONLY stamps minor_version = 65535 (0xFFFF) on classes that actually use a preview language feature or API: Cau01Thuong stays 65.0, whereas Cau01DungPreview (using JEP 443 '_') is stamped 65.65535 and fails with UnsupportedClassVersionError if run without --enable-preview. (2) Incubator modules (JEP 11, e.g. jdk.incubator.vector) live in separate jdk.incubator.* modules opt-in via --add-modules, keeping minor_version = 0 (65.0) while printing a warning at compile and runtime. (3) Experimental VM flags like -XX:+UseEpsilonGC (JEP 318) refuse to start the JVM unless -XX:+UnlockExperimentalVMOptions appears BEFORE the experimental flag (lesson 7.1, lab 7.4). A is the tempting one: many engineers remember the pre-JDK-17 rule where --enable-preview stamped every compiled class and assume incubator modules also use minor 65535. In practice: never ship --enable-preview to production because minor 65535 binds the bytecode strictly to that exact JDK feature release (upgrading 21 -> 25 forces recompilation).|||B đúng (chạy thật: chay/jvc-7-5-quiz/01-phien-ban-duong-bang.txt, JDK 21.0.9). (1) Số phiên bản tệp class theo công thức major_version = 44 + N (17 -> 61, 21 -> 65). Từ JDK 17 (cập nhật JEP 12), biên dịch với --enable-preview CHỈ đóng dấu minor_version = 65535 (0xFFFF) lên những lớp thật sự dùng tính năng/API preview: Cau01Thuong giữ nguyên 65.0, còn Cau01DungPreview (dùng '_' JEP 443) mang 65.65535 và nổ UnsupportedClassVersionError nếu chạy thiếu --enable-preview. (2) Module ươm tạo Incubator (JEP 11, vd jdk.incubator.vector) nằm ở module jdk.incubator.* phải bật bằng --add-modules, vẫn giữ minor_version = 0 (65.0) và in cảnh báo lúc biên dịch lẫn lúc chạy. (3) Cờ VM thử nghiệm Experimental như -XX:+UseEpsilonGC (JEP 318) chặn luôn khởi động JVM nếu không đặt -XX:+UnlockExperimentalVMOptions ở TRƯỚC nó (bài 7.1, lab 7.4). A là phương án hấp dẫn nhất: nhiều kỹ sư nhớ quy tắc trước JDK 17 (đóng 65535 lên mọi lớp) và tưởng module incubator cũng dùng 65535. Thực tế: tuyệt đối không đưa --enable-preview lên production vì dấu 65535 trói chặt bytecode vào đúng phiên bản JDK đó (lên 25 bắt buộc phải biên dịch lại)."
          },
          {
            "question": "In Cau02MocJdkVaJep on JDK 21: (1) main prints Runtime.version().feature() and Charset.defaultCharset(); (2) a LinkedHashMap {A=1, B=2, C=3} creates dao = diem.reversed() and calls dao.putFirst(\"D\", 4); (3) main accesses dh.khach.hangThe.toUpperCase() where dh.khach is null. Paired with the real JDK 8 -> 27 release map, which answer is completely accurate?|||Trong Cau02MocJdkVaJep trên JDK 21: (1) main in Runtime.version().feature() và Charset.defaultCharset(); (2) một LinkedHashMap {A=1, B=2, C=3} tạo dao = diem.reversed() rồi gọi dao.putFirst(\"D\", 4); (3) main truy cập dh.khach.hangThe.toUpperCase() khi dh.khach bằng null. Ghép cùng bản đồ phiên bản JDK 8 -> 27 thật, đáp án nào chính xác hoàn toàn?",
            "options": [
              "feature=21, defaultCharset=UTF-8; dao.putFirst throws UnsupportedOperationException because reversed() returns an unmodifiable snapshot; Helpful NPE was default-on since JDK 14; String Templates (JEP 430) became official in JDK 23|||feature=21, defaultCharset=UTF-8; dao.putFirst ném UnsupportedOperationException vì reversed() trả bản chụp không sửa được; Helpful NPE mặc định bật từ JDK 14; String Templates (JEP 430) chính thức ở JDK 23",
              "feature=21, defaultCharset=UTF-8; reversed().putFirst(\"D\",4) puts D at the END of goc ({A=1, B=2, C=3, D=4}); Helpful NPE names \"<local3>.khach\"; Structured Concurrency became official in JDK 25 alongside Scoped Values (JEP 506)|||feature=21, defaultCharset=UTF-8; reversed().putFirst(\"D\",4) chèn D vào CUỐI goc ({A=1, B=2, C=3, D=4}); Helpful NPE chỉ rõ \"<local3>.khach\"; Structured Concurrency chính thức ở JDK 25 cùng Scoped Values (JEP 506)",
              "feature=21, defaultCharset=ISO-8859-1 on macOS; reversed().putFirst(\"D\",4) copies goc into a separate map leaving goc={A=1, B=2, C=3}; Compact Object Headers (JEP 519) is enabled by default in JDK 25 LTS|||feature=21, defaultCharset=ISO-8859-1 trên macOS; reversed().putFirst(\"D\",4) chép goc sang map riêng nên goc vẫn {A=1, B=2, C=3}; Compact Object Headers (JEP 519) bật mặc định ngay từ JDK 25 LTS",
              "feature=21, defaultCharset=UTF-8 (JEP 400); reversed().putFirst(\"D\",4) mutates the live view so goc={A=1, B=2, C=3, D=4} and dao={D=4, C=3, B=2, A=1}; Helpful NPE names \"<local3>.khach\"; LTS releases are 8/11/17/21/25, String Templates (JEP 430) was withdrawn, JEP 491 unpins synchronized in JDK 24, Scoped Values (JEP 506) finalized in JDK 25, and Structured Concurrency stays Preview through JDK 27|||feature=21, defaultCharset=UTF-8 (JEP 400); reversed().putFirst(\"D\",4) sửa trực tiếp góc nhìn sống nên goc={A=1, B=2, C=3, D=4} và dao={D=4, C=3, B=2, A=1}; Helpful NPE chỉ rõ \"<local3>.khach\"; các bản LTS là 8/11/17/21/25, String Templates (JEP 430) đã bị rút, JEP 491 hết ghim synchronized ở JDK 24, Scoped Values (JEP 506) chính thức ở JDK 25, còn Structured Concurrency vẫn Preview tới JDK 27"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (real run: chay/jvc-7-5-quiz/02-moc-jdk-va-jep.txt, JDK 21.0.9, cross-checked against OpenJDK JDK 8-27 JEPs). (1) JDK 18's JEP 400 standardized Charset.defaultCharset() to UTF-8 across OSes (note: console System.out still follows stdout.encoding / native.encoding). (2) JDK 21's SequencedMap.reversed() (JEP 431) returns a LIVE reverse-ordered view backed by the original map, NOT a copy — so calling dao.putFirst(\"D\", 4) inserts D at the tail of goc ({A=1, B=2, C=3, D=4}). (3) Helpful NPE (JEP 358, introduced opt-in in JDK 14 and default-on since JDK 15) pinpoints: Cannot read field \"hangThe\" because \"<local3>.khach\" is null. (4) Post-21 status verified on openjdk.org: LTS = 8/11/17/21/25 (each vendor sets its own LTS support duration); JEP 430 String Templates was withdrawn after JDK 21 preview; JEP 491 unpinned synchronized on virtual threads in JDK 24; JEP 506 finalized Scoped Values in JDK 25 LTS; Compact Object Headers is an opt-in product flag in JDK 25 (JEP 519) and default-on in JDK 27 (JEP 534); Structured Concurrency remains Preview through JDK 27 (JEP 533) (lesson 7.1). B is the tempting one: it predicts every runtime output of Cau02MocJdkVaJep accurately, yet falsely assumes Structured Concurrency finalized together with Scoped Values in JDK 25 — a very common interview trap!|||D đúng (chạy thật: chay/jvc-7-5-quiz/02-moc-jdk-va-jep.txt, JDK 21.0.9, đối chiếu trang JEP OpenJDK 8–27). (1) JEP 400 ở JDK 18 chuẩn hoá Charset.defaultCharset() thành UTF-8 trên mọi HĐH (lưu ý luồng console System.out vẫn theo stdout.encoding / native.encoding). (2) SequencedMap.reversed() của JDK 21 (JEP 431) trả về GÓC NHÌN SỐNG (live view) ngược chiều trỏ thẳng vào map gốc, KHÔNG phải bản sao — nên dao.putFirst(\"D\", 4) chèn D vào cuối goc ({A=1, B=2, C=3, D=4}). (3) Helpful NPE (JEP 358, thêm vào ở JDK 14 mặc định tắt và bật mặc định từ JDK 15) gọi đích danh: Cannot read field \"hangThe\" because \"<local3>.khach\" is null. (4) Trạng thái hậu 21 đã kiểm trên openjdk.org: LTS gồm 8/11/17/21/25 (thời hạn hỗ trợ do từng nhà phân phối tự quyết); String Templates JEP 430 đã bị rút sau bản preview JDK 21; JEP 491 gỡ ghim synchronized trên virtual thread ở JDK 24; JEP 506 đưa Scoped Values thành chính thức ở JDK 25 LTS; Compact Object Headers ở JDK 25 (JEP 519) là cờ product phải bật tay và tới JDK 27 (JEP 534) mới bật mặc định; còn Structured Concurrency tới JDK 27 (JEP 533) vẫn là Preview (bài 7.1). B là phương án hấp dẫn nhất: đoán đúng trọn vẹn output chạy thật của Cau02MocJdkVaJep nhưng nhầm rằng Structured Concurrency đã chính thức cùng Scoped Values ở JDK 25 — bẫy phỏng vấn cực hay gặp!"
          },
          {
            "question": "Module kho.giao.dich declares ONLY: exports vn.quiz.gd.api; and opens vn.quiz.gd.dulieu; while keeping package vn.quiz.gd.mat (with public class KhoaBiMat) neither exported nor opened. Module kho.kiem.toan requires kho.giao.dich and runs deep reflection (setAccessible(true)) on private fields of HoSoMo (in vn.quiz.gd.dulieu) and KhoaBiMat (in vn.quiz.gd.mat). Meanwhile module kho.thu.dung tries to compile 'import vn.quiz.gd.dulieu.HoSoMo;'. What happens on JDK 21?|||Module kho.giao.dich CHỈ khai báo: exports vn.quiz.gd.api; và opens vn.quiz.gd.dulieu; còn gói vn.quiz.gd.mat (chứa lớp public KhoaBiMat) không exports cũng không opens. Module kho.kiem.toan khai báo requires kho.giao.dich rồi dùng reflection sâu (setAccessible(true)) đọc trường private của HoSoMo (thuộc vn.quiz.gd.dulieu) và KhoaBiMat (thuộc vn.quiz.gd.mat). Đồng thời module kho.thu.dung thử biên dịch 'import vn.quiz.gd.dulieu.HoSoMo;'. Chuyện gì xảy ra trên JDK 21?",
            "options": [
              "Reflection on HoSoMo succeeds (soTien=500000); reflection on KhoaBiMat throws InaccessibleObjectException even though KhoaBiMat is public; javac rejects 'import vn.quiz.gd.dulieu.HoSoMo' because opens grants runtime reflection ONLY, not compile-time access; module-info.class has ACC_MODULE (0x8000) and super_class: #0|||Reflection vào HoSoMo thành công (soTien=500000); reflection vào KhoaBiMat nổ InaccessibleObjectException dù KhoaBiMat là public; javac chặn 'import vn.quiz.gd.dulieu.HoSoMo' vì opens CHỈ mở reflection lúc chạy chứ không cho import lúc biên dịch; module-info.class mang cờ ACC_MODULE (0x8000) và super_class: #0",
              "Reflection on HoSoMo succeeds (soTien=500000); reflection on KhoaBiMat succeeds because KhoaBiMat is declared public; javac allows 'import vn.quiz.gd.dulieu.HoSoMo' because opens implies exports; module-info.class extends java.lang.Module|||Reflection vào HoSoMo thành công (soTien=500000); reflection vào KhoaBiMat thành công vì KhoaBiMat khai báo public; javac cho phép 'import vn.quiz.gd.dulieu.HoSoMo' vì opens kéo theo exports; module-info.class kế thừa java.lang.Module",
              "Reflection on HoSoMo throws InaccessibleObjectException because vn.quiz.gd.dulieu was not exported; reflection on KhoaBiMat also throws InaccessibleObjectException; javac rejects 'import vn.quiz.gd.dulieu.HoSoMo'; module-info.class has ACC_MODULE (0x8000)|||Reflection vào HoSoMo nổ InaccessibleObjectException vì vn.quiz.gd.dulieu không được exports; reflection vào KhoaBiMat cũng nổ InaccessibleObjectException; javac chặn 'import vn.quiz.gd.dulieu.HoSoMo'; module-info.class mang cờ ACC_MODULE (0x8000)",
              "Reflection on both HoSoMo and KhoaBiMat succeeds because kho.kiem.toan declared 'requires kho.giao.dich'; javac rejects 'import vn.quiz.gd.dulieu.HoSoMo'; module-info.class is compiled as a plain interface with ACC_INTERFACE (0x0200)|||Reflection vào cả HoSoMo lẫn KhoaBiMat đều thành công vì kho.kiem.toan đã khai báo 'requires kho.giao.dich'; javac chặn 'import vn.quiz.gd.dulieu.HoSoMo'; module-info.class được biên dịch thành interface thường với ACC_INTERFACE (0x0200)"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (real run: chay/jvc-7-5-quiz/03-exports-va-opens.txt, JDK 21.0.9). Under JPMS (JEP 261), 'public' no longer means 'visible to the entire JVM' — it only means public within the module unless the package is exposed in module-info.java: (1) 'exports pkg' exposes public types at compile time and runtime (no deep reflection into private members); (2) 'opens pkg' grants runtime deep reflection (including setAccessible(true) on private fields like HoSoMo.soTien = 500000) WITHOUT making the package visible to javac imports (javac reports: package vn.quiz.gd.dulieu is declared in module kho.giao.dich, which does not export it); (3) an unexported, unopened package like vn.quiz.gd.mat is sealed off completely — setAccessible(true) throws InaccessibleObjectException even on a public class. (4) Inspecting module-info.class via javap -v reveals flags: (0x8000) ACC_MODULE and super_class: #0 (it does NOT extend java.lang.Object or java.lang.Module) (lesson 7.2). C is the tempting one: developers frequently assume a package must be both exported and opened before reflection can touch it — in fact, frameworks like Jackson/Hibernate only need 'opens' for entity/DTO packages you want to keep off your public compile-time API.|||A đúng (chạy thật: chay/jvc-7-5-quiz/03-exports-va-opens.txt, JDK 21.0.9). Trong JPMS (JEP 261), từ khoá 'public' không còn đồng nghĩa với 'cả JVM đều thấy' — nó chỉ công khai bên trong module trừ khi gói được mở trong module-info.java: (1) 'exports pkg' mở kiểu public cho biên dịch và lúc chạy (không mở reflection sâu vào trường private); (2) 'opens pkg' mở reflection sâu lúc chạy (kể cả setAccessible(true) đọc HoSoMo.soTien = 500000) NHƯNG KHÔNG cho phép import lúc biên dịch (javac báo: package vn.quiz.gd.dulieu is declared in module kho.giao.dich, which does not export it); (3) gói không exports cũng không opens như vn.quiz.gd.mat bị khoá kín hoàn toàn — setAccessible(true) nổ InaccessibleObjectException ngay cả với lớp public. (4) Soi module-info.class bằng javap -v thấy flags: (0x8000) ACC_MODULE và super_class: #0 (không kế thừa java.lang.Object hay java.lang.Module) (bài 7.2). C là phương án hấp dẫn nhất: nhiều người nghĩ phải vừa exports vừa opens thì reflection mới chạy được — thực tế với entity/DTO cho Hibernate/Jackson mà không muốn lộ ra API biên dịch, chỉ cần khai báo 'opens' là đủ."
          },
          {
            "question": "Two modular directories mod.don.hang and mod.van.chuyen BOTH export the exact same package vn.quiz.chung (holding MaDon and MaVanDon respectively). Separately, a plain legacy JAR without module-info.class or an Automatic-Module-Name manifest entry is named ct-ky-so-3.4.0.jar. What happens when Cau04ChaySplit runs (1) on -cp, (2) on --module-path with --add-modules mod.don.hang,mod.van.chuyen, and (3) when jar --describe-module inspects ct-ky-so-3.4.0.jar?|||Hai module mod.don.hang và mod.van.chuyen CÙNG export đúng một gói vn.quiz.chung (lần lượt chứa MaDon và MaVanDon). Riêng rẽ, một tệp JAR cũ không có module-info.class lẫn dòng Automatic-Module-Name trong manifest được đặt tên ct-ky-so-3.4.0.jar. Chuyện gì xảy ra khi chạy Cau04ChaySplit (1) trên -cp, (2) trên --module-path kèm --add-modules mod.don.hang,mod.van.chuyen, và (3) khi dùng jar --describe-module soi ct-ky-so-3.4.0.jar?",
            "options": [
              "Both -cp and --module-path succeed because MaDon and MaVanDon have distinct simple class names; jar --describe-module fails with an error because ct-ky-so-3.4.0.jar has no module-info.class|||Cả -cp lẫn --module-path đều chạy thành công vì MaDon và MaVanDon khác tên lớp; jar --describe-module báo lỗi vì ct-ky-so-3.4.0.jar không có module-info.class",
              "-cp throws LayerInstantiationException because JDK 21 forbids split packages everywhere; --module-path also throws LayerInstantiationException; ct-ky-so-3.4.0.jar becomes automatic module ct_ky_so_3_4_0|||-cp nổ LayerInstantiationException vì JDK 21 cấm split package ở mọi nơi; --module-path cũng nổ LayerInstantiationException; ct-ky-so-3.4.0.jar trở thành automatic module ct_ky_so_3_4_0",
              "-cp runs fine inside the unnamed module (module=false, prints DH-2026-01 + VD-2026-99); --module-path fails at boot layer with LayerInstantiationException (Package vn.quiz.chung in both modules); ct-ky-so-3.4.0.jar derives automatic module ct.ky.so@3.4.0 automatic|||-cp chạy êm trong unnamed module (module=false, in DH-2026-01 + VD-2026-99); --module-path vỡ ngay boot layer với LayerInstantiationException (Package vn.quiz.chung in both modules); ct-ky-so-3.4.0.jar tự suy ra automatic module ct.ky.so@3.4.0 automatic",
              "-cp runs fine; --module-path loads whichever JAR appears first on the module path and shadows the second module silently; ct-ky-so-3.4.0.jar derives automatic module vn.quiz.kyso from its package name|||-cp chạy êm; --module-path nạp JAR đứng trước trên module path rồi âm thầm che bóng module thứ hai; ct-ky-so-3.4.0.jar tự suy tên automatic module vn.quiz.kyso theo tên gói bên trong"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (real run: chay/jvc-7-5-quiz/04-split-va-automatic.txt, JDK 21.0.9). (1) On -cp (classpath), every JAR and directory is placed into the ClassLoader's single unnamed module (getModule().isNamed() == false), so split packages are still allowed for backward compatibility (Cau04ChaySplit prints DH-2026-01 + VD-2026-99). (2) On --module-path, JPMS enforces strict package uniqueness per ClassLoader/boot layer: even when the two classes have different names, sharing package vn.quiz.chung triggers java.lang.LayerInstantiationException: Package vn.quiz.chung in both module mod.don.hang and module mod.van.chuyen before main() ever executes! (3) A plain JAR placed on --module-path becomes an automatic module: without an Automatic-Module-Name manifest header, JPMS derives the module name from the JAR filename by stripping the trailing version (-3.4.0) and turning non-alphanumerics into dots -> ct.ky.so@3.4.0 automatic (lesson 7.2, lab 7.4). D is the tempting one: engineers used to classpath shadowing assume --module-path silently picks the first JAR, or guess the automatic module name comes from the Java package inside the JAR instead of the JAR filename. In practice: never publish a library relying on filename-derived automatic module names (add Automatic-Module-Name in MANIFEST.MF), and watch for split packages when adopting --module-path in legacy Maven projects.|||C đúng (chạy thật: chay/jvc-7-5-quiz/04-split-va-automatic.txt, JDK 21.0.9). (1) Trên -cp (classpath), mọi JAR và thư mục được gom vào đúng một unnamed module của ClassLoader (getModule().isNamed() == false), nên split package vẫn chạy êm để giữ tương thích ngược (Cau04ChaySplit in DH-2026-01 + VD-2026-99). (2) Trên --module-path, JPMS ép quy tắc mỗi gói chỉ thuộc về ĐÚNG MỘT module trên cùng ClassLoader/boot layer: dù hai lớp khác tên nhau, hễ trùng gói vn.quiz.chung là JVM ném ngay java.lang.LayerInstantiationException: Package vn.quiz.chung in both module mod.don.hang and module mod.van.chuyen trước khi main() kịp chạy! (3) Một JAR cũ đặt lên --module-path trở thành automatic module: khi thiếu dòng Automatic-Module-Name trong MANIFEST.MF, JPMS suy tên module từ chính tên tệp JAR bằng cách cắt đuôi phiên bản (-3.4.0) và đổi dấu gạch ngang thành dấu chấm -> ct.ky.so@3.4.0 automatic (bài 7.2, lab 7.4). D là phương án hấp dẫn nhất: người quen kiểu che bóng (shadowing) của classpath hay tưởng --module-path cũng chọn JAR đứng trước, hoặc đoán tên automatic module lấy từ tên gói Java bên trong chứ không phải tên tệp JAR. Thực tế: khi phát hành thư viện chưa có module-info.java, hãy thêm Automatic-Module-Name vào MANIFEST.MF thay vì phó mặc tên tệp, và rà split package trước khi chuyển sang --module-path."
          },
          {
            "question": "Part 1: Cau05PhanChieuUuid calls setAccessible(true) on private field java.util.UUID.mostSigBits on JDK 21 under four launches: (1a) default, (1b) --illegal-access=permit, (1c) --add-exports java.base/java.util=ALL-UNNAMED, (1d) --add-opens java.base/java.util=ALL-UNNAMED. Part 2: Module quiz.cli requires quiz.spi and uses vn.quiz.spi.BoThanhToan (implemented by quiz.impl via provides ... with ...). You run jdeps --print-module-deps on quiz.cli.jar and build a jlink image with --add-modules quiz.cli. What does the real JDK 21 run show?|||Phần 1: Cau05PhanChieuUuid gọi setAccessible(true) vào trường private java.util.UUID.mostSigBits trên JDK 21 với bốn cách chạy: (1a) mặc định, (1b) --illegal-access=permit, (1c) --add-exports java.base/java.util=ALL-UNNAMED, (1d) --add-opens java.base/java.util=ALL-UNNAMED. Phần 2: Module quiz.cli khai báo requires quiz.spi và uses vn.quiz.spi.BoThanhToan (do quiz.impl cài đặt bằng provides ... with ...). Bạn chạy jdeps --print-module-deps trên quiz.cli.jar rồi dựng ảnh jlink bằng --add-modules quiz.cli. Lần chạy thật trên JDK 21 cho thấy gì?",
            "options": [
              "1a fails, 1b succeeds with a warning (permit still works on JDK 21), 1c succeeds, 1d succeeds; jlink --add-modules quiz.cli automatically pulls in quiz.impl so ServiceLoader finds 1 provider|||1a thất bại, 1b thành công kèm cảnh báo (permit vẫn chạy trên JDK 21), 1c thành công, 1d thành công; jlink --add-modules quiz.cli tự kéo quiz.impl vào nên ServiceLoader tìm thấy 1 provider",
              "1a fails, 1b fails (removed in 17.0), 1c succeeds because java.util is exported, 1d succeeds; jdeps prints java.base,quiz.spi,quiz.impl and jlink finds 1 provider|||1a thất bại, 1b thất bại (đã gỡ ở 17.0), 1c thành công vì java.util được export, 1d thành công; jdeps in java.base,quiz.spi,quiz.impl và jlink tìm thấy 1 provider",
              "1a, 1b, 1c, 1d ALL fail because JEP 403 permanently blocked reflection on java.base even with --add-opens; jlink --add-modules quiz.cli finds 0 providers until --bind-services is passed|||1a, 1b, 1c, 1d ĐỀU thất bại vì JEP 403 khoá vĩnh viễn reflection vào java.base kể cả khi có --add-opens; jlink --add-modules quiz.cli tìm thấy 0 provider cho tới khi thêm --bind-services",
              "1a fails (InaccessibleObjectException); 1b prints 'support was removed in 17.0' and still fails; 1c STILL fails (exports does not grant deep reflection); ONLY 1d (--add-opens) reads mostSigBits; jdeps prints only java.base,quiz.spi, so jlink --add-modules quiz.cli yields soProvider=0 until you explicitly add quiz.impl (found via jlink --suggest-providers)|||1a nổ InaccessibleObjectException; 1b báo 'support was removed in 17.0' và vẫn nổ; 1c VẪN nổ (exports không mở reflection sâu); CHỈ 1d (--add-opens) đọc được mostSigBits; jdeps chỉ in java.base,quiz.spi nên jlink --add-modules quiz.cli ra soProvider=0 cho tới khi thêm tường minh quiz.impl (tra bằng jlink --suggest-providers)"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (real run: chay/jvc-7-5-quiz/05-encap-va-jlink.txt, JDK 21.0.9). (1) Strong Encapsulation moved from default-blocked in JDK 16 (JEP 396) to removing --illegal-access altogether in JDK 17 (JEP 403): on JDK 21, passing --illegal-access=permit prints 'Ignoring option --illegal-access=permit; support was removed in 17.0' and still throws InaccessibleObjectException. Passing --add-exports does NOT help either (in fact java.base ALREADY exports java.util!) because setAccessible(true) on a private field requires the package to be OPENED via --add-opens java.base/java.util=ALL-UNNAMED (and the real fix in code is calling the public API id.getMostSignificantBits()). (2) jdeps performs static bytecode analysis: quiz.cli only references quiz.spi, so jdeps prints 'java.base,quiz.spi' and never sees quiz.impl. Likewise, jlink does NOT bind ServiceLoader providers by default to keep runtime images small, so --add-modules quiz.cli builds a 3-module image where ServiceLoader finds soProvider=0! Run jlink --suggest-providers vn.quiz.spi.BoThanhToan to discover quiz.impl and list --add-modules quiz.cli,quiz.impl (soProvider=1, 4 modules). An alternative is passing --bind-services, which binds providers of every service used by modules in the image (including java.base services) plus their transitive dependencies — in this demo it also yields soProvider=1, yet inflates the image from 4 to 48 modules (lesson 7.2, lab 7.4). B is the tempting one: developers frequently confuse --add-exports with --add-opens and assume jdeps/jlink auto-discovers ServiceLoader implementations.|||D đúng (chạy thật: chay/jvc-7-5-quiz/05-encap-va-jlink.txt, JDK 21.0.9). (1) Đóng gói mạnh đi từ chặn mặc định ở JDK 16 (JEP 396) tới gỡ bỏ hẳn --illegal-access ở JDK 17 (JEP 403): trên JDK 21, truyền --illegal-access=permit chỉ nhận cảnh báo 'Ignoring option --illegal-access=permit; support was removed in 17.0' rồi vẫn nổ InaccessibleObjectException. Truyền --add-exports cũng KHÔNG giúp ích gì (thực tế java.base vốn ĐÃ exports java.util sẵn!) vì setAccessible(true) lên trường private đòi hỏi gói phải được OPENS bằng --add-opens java.base/java.util=ALL-UNNAMED (và cách sửa tận gốc là gọi API công khai id.getMostSignificantBits()). (2) jdeps phân tích tĩnh bytecode: quiz.cli chỉ nhắc tới quiz.spi nên jdeps in đúng 'java.base,quiz.spi', không thấy quiz.impl. Tương tự, jlink mặc định KHÔNG tự nạp các provider của ServiceLoader để giữ ảnh gọn, nên --add-modules quiz.cli dựng ảnh 3 module có soProvider=0! Hãy chạy jlink --suggest-providers vn.quiz.spi.BoThanhToan để tìm quiz.impl rồi liệt kê tường minh --add-modules quiz.cli,quiz.impl (ra soProvider=1, 4 module). Phương án thay thế --suggest-providers là dùng --bind-services: cờ này tự kéo mọi provider của các service mà các module trong ảnh sử dụng (kể cả service của java.base) kèm phụ thuộc bắc cầu — chạy thật trên mẫu này cũng ra soProvider=1 nhưng phình ảnh từ 4 lên tới 48 module (bài 7.2, lab 7.4). B là phương án hấp dẫn nhất: nhiều người nhầm --add-exports với --add-opens và tưởng jdeps/jlink tự quét ra lớp cài đặt ServiceLoader."
          },
          {
            "question": "A legacy Java 8 Dockerfile is ported directly to JDK 21. On JDK 21.0.9, four startup flag tests are run: (1) -XX:+UseConcMarkSweepGC; (2) -XX:+UseBiasedLocking; (3) -XX:MaxRAMFraction=2; (4) -XX:+IgnoreUnrecognizedVMOptions -XX:+UseConcMarkSweepGC. Also, what happens in JDK 24 (JEP 490) if a startup script still carries -XX:+ZGenerational?|||Một Dockerfile Java 8 cũ được bê nguyên cờ sang JDK 21. Trên JDK 21.0.9, chạy thử bốn nhóm cờ khởi động: (1) -XX:+UseConcMarkSweepGC; (2) -XX:+UseBiasedLocking; (3) -XX:MaxRAMFraction=2; (4) -XX:+IgnoreUnrecognizedVMOptions -XX:+UseConcMarkSweepGC. Ngoài ra, trên JDK 24 (JEP 490), chuyện gì xảy ra nếu script khởi động vẫn còn giữ -XX:+ZGenerational?",
            "options": [
              "(1) and (2) both exit 1 with Unrecognized VM option; (3) prints a deprecation warning and starts (exit 0); (4) exits 0 by silently swallowing the dead CMS flag while running default UseG1GC=true; in JDK 24 (JEP 490), -XX:+ZGenerational becomes obsolete (warns and is ignored while running generational ZGC, does NOT crash startup)|||(1) và (2) đều thoát mã 1 với Unrecognized VM option; (3) in cảnh báo deprecated và vẫn chạy (exit 0); (4) thoát 0 do âm thầm nuốt cờ CMS đã chết trong khi chạy mặc định UseG1GC=true; trên JDK 24 (JEP 490), -XX:+ZGenerational thành obsolete (in cảnh báo và bỏ qua, chạy ZGC thế hệ, KHÔNG làm vỡ khởi động)",
              "(1) exits 1 (CMS removed in JDK 14), while (2) only prints a deprecation warning on JDK 21 because biased locking was deprecated in JDK 15; (3) exits 1; (4) falls back to ParallelGC; in JDK 24, -XX:+ZGenerational exits 1 with Unrecognized VM option|||(1) thoát mã 1 (CMS gỡ ở JDK 14), còn (2) chỉ in cảnh báo deprecated trên JDK 21 vì biased locking mới bị deprecate ở JDK 15; (3) thoát mã 1; (4) lùi về ParallelGC; trên JDK 24, -XX:+ZGenerational thoát mã 1 với Unrecognized VM option",
              "(1), (2) and (3) all print deprecation warnings yet start with exit 0 for backward compatibility; (4) simply silences the warning text while still enabling CMS; in JDK 24, -XX:+ZGenerational has no effect and prints no warning|||(1), (2) và (3) đều chỉ in cảnh báo deprecated rồi vẫn chạy với exit 0 để tương thích ngược; (4) chỉ tắt dòng chữ cảnh báo nhưng vẫn bật CMS; trên JDK 24, -XX:+ZGenerational không có tác dụng và không in cảnh báo",
              "(1) and (2) exit 1; (3) prints a warning and starts; (4) rejects -XX:+UseConcMarkSweepGC anyway because IgnoreUnrecognizedVMOptions only ignores typos, never removed GC flags; in JDK 24, -XX:+ZGenerational exits 1|||(1) và (2) thoát mã 1; (3) in cảnh báo rồi chạy; (4) vẫn chặn -XX:+UseConcMarkSweepGC vì IgnoreUnrecognizedVMOptions chỉ bỏ qua lỗi gõ nhầm chứ không bỏ qua cờ GC đã gỡ; trên JDK 24, -XX:+ZGenerational thoát mã 1"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (real run: chay/jvc-7-5-quiz/06-co-jvm-nang-cap.txt, JDK 21.0.9). HotSpot flags follow a four-stage lifecycle: Active -> Deprecated (warns, still takes effect) -> Obsolete (warns, ignored, still starts) -> Expired/Removed (Unrecognized VM option, JVM exits 1). (1) CMS was removed in JDK 14 (JEP 363) and (2) UseBiasedLocking was deprecated in JDK 15 (JEP 374) and already expired/removed by JDK 21 — BOTH crash startup with exit=1! (3) MaxRAMFraction was deprecated in JDK 10 (replaced by MaxRAMPercentage), so on JDK 21 it prints a warning and still starts (exit=0). (4) Adding -XX:+IgnoreUnrecognizedVMOptions as a 'quick fix' is a notorious production trap: it exits 0, hides the dead CMS flag AND any future flag typo (like -XX:MaxRAMPercentge=75.0), leaving your container silently on defaults (UseG1GC=true, MaxRAMPercentage=25.0). (5) For -XX:+/-ZGenerational, the transition went through distinct stages: JDK 23 (JEP 474) switched ZGC to generational mode by default and deprecated the flag; JDK 24 (JEP 490) removed non-generational ZGC and moved -XX:+/-ZGenerational to Obsolete (logs a warning and is ignored while ZGC runs in generational mode rather than crashing startup), before a future release expires/removes it (verified from JEP 474/490 specs; not executed on the JDK 21.0.9 author machine) (lesson 7.3, lab 7.4). B is the tempting one: many people know UseBiasedLocking was deprecated in JDK 15 and assume it still merely warns on JDK 21, and assume JEP 490 immediately expired -XX:+ZGenerational. In practice: audit every JVM flag explicitly before upgrading, replace MaxRAMFraction with -XX:MaxRAMPercentage, and NEVER put -XX:+IgnoreUnrecognizedVMOptions in production scripts.|||A đúng (chạy thật: chay/jvc-7-5-quiz/06-co-jvm-nang-cap.txt, JDK 21.0.9). Cờ HotSpot đi qua vòng đời 4 bước: Active -> Deprecated (cảnh báo, vẫn có tác dụng) -> Obsolete (cảnh báo, bị bỏ qua, vẫn khởi động) -> Expired/Removed (Unrecognized VM option, JVM thoát mã 1). (1) CMS bị gỡ ở JDK 14 (JEP 363) và (2) UseBiasedLocking bị deprecate ở JDK 15 (JEP 374) rồi đã expired/gỡ trước JDK 21 — CẢ HAI đều làm JVM chết ngay lúc khởi động (exit=1)! (3) MaxRAMFraction bị deprecate từ JDK 10 (thay bằng MaxRAMPercentage), nên trên JDK 21 chỉ in cảnh báo rồi vẫn chạy (exit=0). (4) Thêm -XX:+IgnoreUnrecognizedVMOptions để 'chữa cháy' là bẫy production kinh điển: JVM thoát 0, âm thầm nuốt cả cờ CMS đã chết lẫn mọi lỗi gõ nhầm cờ sau này (vd -XX:MaxRAMPercentge=75.0), để container chạy ngầm với mặc định (UseG1GC=true, MaxRAMPercentage=25.0). (5) Với -XX:+/-ZGenerational, cờ đi qua đúng từng nấc: JDK 23 (JEP 474) bật mặc định ZGC thế hệ và deprecate cờ; JDK 24 (JEP 490) gỡ ZGC không thế hệ và chuyển -XX:+/-ZGenerational sang Obsolete (in cảnh báo và bị bỏ qua trong khi ZGC chạy chế độ thế hệ chứ không làm vỡ khởi động), trước khi bản sau hết hạn/gỡ hẳn (đối chiếu đặc tả JEP 474/490; chưa chạy được trên máy soạn vì chỉ có JDK 21.0.9) (bài 7.3, lab 7.4). B là phương án hấp dẫn nhất: nhiều người nhớ UseBiasedLocking bị deprecate ở JDK 15 nên tưởng lên JDK 21 vẫn chỉ cảnh báo, và tưởng JEP 490 lập tức làm -XX:+ZGenerational chết lúc khởi động. Thực tế: kiểm kê sạch mọi cờ JVM khi nâng cấp, thay MaxRAMFraction bằng -XX:MaxRAMPercentage, và TUYỆT ĐỐI không gắn -XX:+IgnoreUnrecognizedVMOptions lên production."
          },
          {
            "question": "Part 1: Cau07KhoKetNoiCu annotates finalize() and main() with @SuppressWarnings(\"removal\") while calling System.getSecurityManager(), System.setSecurityManager(new SecurityManager()), and Thread.currentThread().stop(). Part 2: Cau07CleanerVsFinalize discards three objects (TaiNguyenFinalize overriding finalize(), TaiNguyenCleanerSai registering () -> { if (this.ten != null) ... }, and unclosed TaiNguyenCleanerDung with a static nested Runnable), runs System.gc(), then closes a fourth TaiNguyenCleanerDung twice (explicit close() + try-with-resources) — tested under default JDK 21 and under java --finalization=disabled. Which statement accurately describes the mechanism and real JDK 21 run?|||Phần 1: Cau07KhoKetNoiCu gắn @SuppressWarnings(\"removal\") lên finalize() và main() khi gọi System.getSecurityManager(), System.setSecurityManager(new SecurityManager()) và Thread.currentThread().stop(). Phần 2: Cau07CleanerVsFinalize tạo rồi bỏ ba đối tượng (TaiNguyenFinalize ghi đè finalize(), TaiNguyenCleanerSai đăng ký () -> { if (this.ten != null) ... }, và một TaiNguyenCleanerDung dùng lớp lồng static quên gọi close()), gọi System.gc(), rồi đóng một TaiNguyenCleanerDung thứ tư hai lần (close() tường minh + try-with-resources) — chạy ở JDK 21 mặc định và với java --finalization=disabled. Nhận định nào mô tả chính xác cơ chế và lần chạy thật trên JDK 21?",
            "options": [
              "jdeprscan --release 21 --for-removal prints 0 findings because @SuppressWarnings(\"removal\") suppresses them; setSecurityManager and Thread.stop() succeed with warnings; under --finalization=disabled both finalize and Cleaner drop to 0|||jdeprscan --release 21 --for-removal in 0 phát hiện vì @SuppressWarnings(\"removal\") đã ẩn hết; setSecurityManager và Thread.stop() chạy kèm cảnh báo; dưới --finalization=disabled cả finalize lẫn Cleaner đều về 0",
              "jdeprscan --release 21 --for-removal STILL flags all uses & overrides (since @SuppressWarnings has SOURCE retention); both setSecurityManager (without allow) and Thread.stop() throw UnsupportedOperationException; cleanerSai is guaranteed 0 (lambda captures this) and double close() only adds +1 (typically finalize=1 | cleanerSai=0 | cleanerDung=2 on default JDK 21 when GC collects the unclosed objects, while --finalization=disabled guarantees finalize=0 and Cleaner keeps working)|||jdeprscan --release 21 --for-removal VẪN bắt đủ mọi lời gọi và ghi đè (vì @SuppressWarnings chỉ có retention SOURCE); cả setSecurityManager (thiếu allow) lẫn Thread.stop() đều nổ UnsupportedOperationException; chắc chắn cleanerSai=0 (lambda bắt this) và gọi close() hai lần chỉ +1 (mặc định thường ra finalize=1 | cleanerSai=0 | cleanerDung=2 khi GC thu hồi đối tượng quên đóng, còn --finalization=disabled đảm bảo finalize=0 trong khi Cleaner vẫn chạy)",
              "jdeprscan catches all uses & overrides; setSecurityManager throws UnsupportedOperationException while Thread.stop() throws ThreadDeath; default run prints finalize=1 | cleanerSai=1 | cleanerDung=3 (double close runs clean() twice)|||jdeprscan bắt đủ mọi lời gọi và ghi đè; setSecurityManager nổ UnsupportedOperationException còn Thread.stop() ném ThreadDeath; chạy mặc định ra finalize=1 | cleanerSai=1 | cleanerDung=3 (đóng 2 lần gọi clean() 2 lần)",
              "jdeprscan catches only method calls (not finalize() overrides); setSecurityManager throws SecurityException; cleanerSai stays 0; --finalization=disabled throws UnsupportedOperationException as soon as a class overrides finalize()|||jdeprscan chỉ bắt lời gọi hàm (không bắt ghi đè finalize()); setSecurityManager nổ SecurityException; cleanerSai bằng 0; --finalization=disabled ném UnsupportedOperationException ngay khi có lớp ghi đè finalize()"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (real run: chay/jvc-7-5-quiz/07-depr-va-cleaner.txt, JDK 21.0.9). Guaranteed by mechanism: cleanerSai is ALWAYS 0, calling close() twice increments cleanerDung by only +1, and --finalization=disabled guarantees finalize=0; GC-triggered backup counts (typically finalize=1 and +1 extra for the unclosed TaiNguyenCleanerDung -> cleanerDung=2) depend on System.gc() scheduling. (1) @SuppressWarnings has RetentionPolicy.SOURCE, so it disappears from .class bytecode; jdeprscan --release 21 --for-removal scans compiled bytecode and still flags SecurityManager, Object::finalize() (both uses AND overrides), getSecurityManager, setSecurityManager, and Thread::stop(). (2) For Security Manager: JEP 411 (JDK 17) deprecated it for removal; starting in JDK 18 (JDK-8270380), System.setSecurityManager() throws UnsupportedOperationException by default unless -Djava.security.manager=allow is passed; JEP 486 (JDK 24) permanently disabled it. Meanwhile Thread.stop() throws UnsupportedOperationException since JDK 20 (no longer ThreadDeath!). (3) In TaiNguyenCleanerSai, the Cleaner holds a strong reference to the lambda and the lambda captures a strong reference to 'this' (via this.ten), so GC can never collect the object and it never becomes phantom-reachable -> cleanerSai is ALWAYS 0 and leaks memory! By contrast, TaiNguyenCleanerDung uses a static nested TrangThaiDon (no 'this' capture) and implements AutoCloseable calling cleanable.clean(), which Cleaner.Cleanable guarantees runs AT MOST ONCE (so calling close() twice adds only +1; when GC collects the unclosed backup instance, cleanerDung typically reaches 2). Under --finalization=disabled (JEP 421, JDK 18), JVM skips finalize() (guaranteed finalize=0) while Cleaner keeps working unaffected (typically cleanerDung=2) (lesson 7.3, lab 7.4). C is the tempting one: many Java 8 veterans remember Thread.stop() throwing ThreadDeath and forget both the lambda-capturing-this trap in Cleaner and Cleanable.clean()'s idempotency.|||B đúng (chạy thật: chay/jvc-7-5-quiz/07-depr-va-cleaner.txt, JDK 21.0.9). Các giá trị chắc chắn theo cơ chế gồm: cleanerSai LUÔN bằng 0, gọi close() hai lần chỉ tăng cleanerDung đúng +1, và --finalization=disabled đảm bảo finalize=0; còn số lần dọn dự phòng nhờ GC (mặc định thường là finalize=1 và +1 thêm từ TaiNguyenCleanerDung quên đóng -> cleanerDung=2) phụ thuộc lịch chạy System.gc(). (1) @SuppressWarnings mang RetentionPolicy.SOURCE nên biến mất khỏi tệp .class; jdeprscan --release 21 --for-removal quét bytecode đã biên dịch nên vẫn bắt đủ SecurityManager, Object::finalize() (cả lời gọi lẫn ghi đè), getSecurityManager, setSecurityManager và Thread::stop(). (2) Về Security Manager: JEP 411 (JDK 17) deprecate để gỡ; từ JDK 18 (JDK-8270380), System.setSecurityManager() mặc định ném UnsupportedOperationException nếu thiếu -Djava.security.manager=allow; tới JDK 24 (JEP 486) bị gỡ/vô hiệu hoá hẳn. Đồng thời Thread.stop() ném UnsupportedOperationException từ JDK 20 (không còn ném ThreadDeath!). (3) Trong TaiNguyenCleanerSai, Cleaner giữ tham chiếu mạnh tới lambda còn lambda bắt tham chiếu mạnh tới 'this' (qua this.ten), nên GC không bao giờ thu hồi được đối tượng để nó thành phantom-reachable -> cleanerSai LUÔN bằng 0 và rò rỉ bộ nhớ! Ngược lại, TaiNguyenCleanerDung dùng lớp lồng static TrangThaiDon (không bắt this) và cài AutoCloseable gọi cleanable.clean(), mà hợp đồng Cleaner.Cleanable đảm bảo chạy TỐI ĐA MỘT LẦN (đóng 2 lần chỉ +1; khi GC thu hồi thêm đối tượng quên đóng thì cleanerDung thường đạt 2). Với --finalization=disabled (JEP 421, JDK 18), JVM bỏ qua finalize() (chắc chắn finalize=0) trong khi Cleaner vẫn chạy bình thường (thường ra cleanerDung=2) (bài 7.3, lab 7.4). C là phương án hấp dẫn nhất: nhiều người quen Java 8 nhớ Thread.stop() ném ThreadDeath và quên mất bẫy lambda bắt this trong Cleaner cũng như tính idempotent của Cleanable.clean()."
          },
          {
            "question": "Part 1: On JDK 21, Cau08IntegrityFinal uses reflection (setAccessible(true) + setInt(999)) on a private final int field of ordinary class HanMucThuong(100) vs record HanMucRecord(100). Part 2: A Multi-Release JAR quiz-ma-hoa-mr.jar (JEP 238) holds a JDK 8 base BoMaHex and a META-INF/versions/21/ BoMaHex; a build script repacks its files into quiz-ma-hoa-mat-manifest.jar without copying 'Multi-Release: true' into MANIFEST.MF, and jdeps runs on quiz-ma-hoa-mr.jar without --multi-release. Part 3: During a Java 8 -> 21 upgrade, which javax.* packages must stay javax.*?|||Phần 1: Trên JDK 21, Cau08IntegrityFinal dùng reflection (setAccessible(true) + setInt(999)) lên trường private final int của lớp thường HanMucThuong(100) so với record HanMucRecord(100). Phần 2: Một Multi-Release JAR quiz-ma-hoa-mr.jar (JEP 238) chứa BoMaHex gốc JDK 8 và bản META-INF/versions/21/; script đóng gói chép lại các tệp vào quiz-ma-hoa-mat-manifest.jar nhưng làm rơi dòng 'Multi-Release: true' khỏi MANIFEST.MF, và chạy jdeps lên quiz-ma-hoa-mr.jar mà thiếu --multi-release. Phần 3: Khi nâng Java 8 -> 21, các gói javax.* nào phải giữ nguyên javax.*?",
            "options": [
              "Both HanMucThuong and HanMucRecord are mutated to 999 on JDK 21 (blocked only from JDK 26 JEP 500); the broken fat JAR crashes with InvalidJarException; ALL javax.* packages must be renamed to jakarta.*|||Cả HanMucThuong lẫn HanMucRecord đều bị sửa thành 999 trên JDK 21 (chỉ bị chặn từ JDK 26 JEP 500); fat JAR mất header nổ InvalidJarException; MỌI gói javax.* đều phải đổi thành jakarta.*",
              "HanMucThuong throws IllegalAccessException while HanMucRecord is mutated to 999; the broken fat JAR still loads META-INF/versions/21/ automatically because the directory exists; jdeps picks version 21 automatically; javax.servlet stays javax.*|||HanMucThuong nổ IllegalAccessException còn HanMucRecord bị sửa thành 999; fat JAR mất header vẫn tự nạp META-INF/versions/21/ miễn thư mục tồn tại; jdeps tự chọn bản 21; javax.servlet giữ nguyên javax.*",
              "HanMucThuong is mutated to 999 on JDK 21 (JEP 500 in JDK 26 prepares to warn/restrict), whereas HanMucRecord ALREADY throws IllegalAccessException (trusted final since JDK 16); the valid MR-JAR runs NHANH-JDK21:0aff while the fat JAR missing 'Multi-Release: true' silently falls back to NHANH-JDK8:0aff; jdeps errors unless --multi-release is passed; Java SE packages like javax.sql, javax.crypto, javax.net.ssl stay javax.*|||HanMucThuong bị sửa thành 999 trên JDK 21 (JEP 500 ở JDK 26 chuẩn bị cảnh báo/siết), còn HanMucRecord ĐÃ nổ IllegalAccessException (trusted final từ JDK 16); MR-JAR chuẩn chạy NHANH-JDK21:0aff còn fat JAR mất 'Multi-Release: true' âm thầm rơi về NHANH-JDK8:0aff; jdeps báo lỗi nếu thiếu --multi-release; các gói Java SE như javax.sql, javax.crypto, javax.net.ssl giữ nguyên javax.*",
              "Both HanMucThuong and HanMucRecord throw IllegalAccessException on JDK 21; the broken fat JAR silently falls back to NHANH-JDK8:0aff; jdeps scans only the base JDK 8 classes without error; javax.sql and javax.crypto stay javax.*|||Cả HanMucThuong lẫn HanMucRecord đều nổ IllegalAccessException trên JDK 21; fat JAR mất header âm thầm rơi về NHANH-JDK8:0aff; jdeps tự quét bản gốc JDK 8 không báo lỗi; javax.sql và javax.crypto giữ nguyên javax.*"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (real run: chay/jvc-7-5-quiz/08-integrity-va-mrjar.txt, JDK 21.0.9). (1) Under Integrity by Default, record components have been 'trusted final' since JDK 16 (records became official in JEP 395), so reflection mutation already throws IllegalAccessException: Can not set final int field ...; by contrast, an ordinary class's private final field initialized in the constructor can still be mutated to 999 on JDK 21 — which is why JDK 26 introduces JEP 500 (Prepare to Make Final Mean Final) to warn and eventually lock down final fields for JIT constant folding and integrity. (2) For a Multi-Release JAR (JEP 238, JDK 9), the JVM ONLY looks inside META-INF/versions/<N>/ if MANIFEST.MF contains 'Multi-Release: true'. When Maven Shade or a naive uber-JAR repack drops that header, quiz-ma-hoa-mat-manifest.jar does NOT throw an error — it silently degrades to the JDK 8 base class (NHANH-JDK8:0aff)! And jdeps refuses to guess on an MR-JAR unless you pass --multi-release 21 (or base). (3) Blindly find-and-replacing javax. -> jakarta. breaks compilation because Java SE packages shipped inside the JDK (javax.sql, javax.crypto, javax.net.ssl, javax.xml.parsers, javax.naming, javax.management) stay javax.* — only Enterprise/Jakarta EE packages (servlet, persistence, validation, mail, xml.bind...) moved to jakarta.* (lesson 7.3, lab 7.4). A is the tempting one: many developers hear about JEP 500 in JDK 26 and assume records could also be mutated via reflection on JDK 21, or think a broken MR-JAR manifest fails loudly instead of silently regressing to Java 8 code.|||C đúng (chạy thật: chay/jvc-7-5-quiz/08-integrity-va-mrjar.txt, JDK 21.0.9). (1) Theo lộ trình Integrity by Default (toàn vẹn mặc định), các trường của record đã là 'trusted final' từ JDK 16 (JEP 395), nên reflection sửa trường record ĐÃ nổ IllegalAccessException: Can not set final int field ...; ngược lại, trường private final của lớp thường gán qua constructor vẫn bị sửa thành 999 trên JDK 21 — đó là lý do JDK 26 đưa ra JEP 500 (Prepare to Make Final Mean Final) nhằm cảnh báo rồi khoá chặt trường final phục vụ hằng hoá JIT và tính toàn vẹn. (2) Với Multi-Release JAR (JEP 238, JDK 9), JVM CHỈ đọc META-INF/versions/<N>/ khi MANIFEST.MF có dòng 'Multi-Release: true'. Khi Maven Shade hoặc bước gộp fat JAR làm rơi dòng đó, quiz-ma-hoa-mat-manifest.jar KHÔNG hề báo lỗi — nó âm thầm rơi về lớp gốc JDK 8 (NHANH-JDK8:0aff)! Còn jdeps sẽ báo lỗi từ chối đoán phiên bản nếu bạn không truyền --multi-release 21 (hoặc base). (3) Tìm-và-thay mù quáng javax. -> jakarta. sẽ làm gãy biên dịch vì các gói Java SE nằm sẵn trong JDK (javax.sql, javax.crypto, javax.net.ssl, javax.xml.parsers, javax.naming, javax.management) vẫn giữ nguyên javax.* — chỉ các gói Java EE/Jakarta EE (servlet, persistence, validation, mail, xml.bind...) mới đổi sang jakarta.* (bài 7.3, lab 7.4). A là phương án hấp dẫn nhất: nhiều người nghe nói tới JEP 500 ở JDK 26 nên tưởng record trên JDK 21 cũng sửa bằng reflection được, hoặc tưởng fat JAR mất header Multi-Release sẽ báo lỗi ồn ào thay vì âm thầm tụt về code Java 8."
          }
        ]
      },
    },
  ],
};
