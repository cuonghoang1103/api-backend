/**
 * java-core-chuyen-sau — Chapter 2 — Data types, String and immutability / Chương 2 — Kiểu dữ liệu, String và tính bất biến
 * Soạn: Claude Sonnet 5.5 (claude -p, gói Max) theo scratchpad agy-a-java-core-chuyen-sau/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật JDK 21, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-11-30T11:39. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 2 — Data types, String and immutability|||Chương 2 — Kiểu dữ liệu, String và tính bất biến",
  description: "Những bẫy ở tầng kiểu dữ liệu mà phỏng vấn nào cũng hỏi.",
  lessons: [
    {
      title: "2.1 — Primitives and wrappers: the Integer cache, autoboxing, overflow, floating point and BigDecimal|||2.1 — Kiểu nguyên thuỷ và lớp bao: Integer cache, autoboxing, tràn số, số thực và BigDecimal",
      slug: "jvc-2-1-primitive-wrapper",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu tràn số im lặng, Integer cache và bẫy ==, unboxing ra NullPointerException, IEEE 754 (0.1 + 0.2) và BigDecimal (equals khác compareTo, làm tròn tiền) bằng bytecode, mã nguồn JDK 21 và output chạy thật.",
      // tiêu đề Gemini đề xuất (chưa dùng): 2.1 — Primitives and wrappers: Integer cache, autoboxing, overflow, floats, BigDecimal|||2.1 — Kiểu nguyên thuỷ và lớp bao: Integer cache, autoboxing, tràn số, số thực, BigDecimal
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.1 · Primitives and wrappers</span>
<h2>Java's number types have an easy-going surface and a strict inside: overflow raises no error, the Integer cache only covers −128 to 127, 0.1 + 0.2 is not 0.3, and BigDecimal 2.0 does not equal 2.00</h2>
<p class="lead">In PRO192 you learned that <code>int</code> is a whole number and <code>Integer</code> is its "wrapper class". This lesson goes one level down: <strong>what the machine does when a number leaves its range</strong> (no error!), <strong>why <code>==</code> on two <code>Integer</code>s is sometimes true and sometimes false</strong> (read the real <code>IntegerCache</code> source in the JDK), <strong>where a NullPointerException comes from when your code has no dot at all</strong>, <strong>what a <code>double</code> really is inside</strong>, and <strong>how to use BigDecimal for money correctly</strong>. Every number and output line below comes from a program that really ran — you can retype all of it.</p>

<h3>What you will be able to do</h3>
<ul>
<li>Say exactly which range <code>byte/short/char/int/long</code> can hold, and <strong>predict the result</strong> when a calculation overflows (including <code>Math.abs(Integer.MIN_VALUE)</code>, <code>(byte) 200</code>, <code>(lo + hi) / 2</code>).</li>
<li>Use <code>Math.addExact</code>/<code>multiplyExact</code>/<code>toIntExact</code> to turn silent overflow into a loud error.</li>
<li>Open <code>javap -c</code> and see the compiler insert <code>Integer.valueOf</code> and <code>intValue</code>; read <code>IntegerCache</code> in the JDK 21 source and explain why <code>127 == 127</code> is true but <code>128 == 128</code> is false.</li>
<li>Point at the <strong>hidden</strong> places where unboxing throws an NPE (the <code>? :</code> operator, <code>switch</code>, the for-each loop) and read the "helpful NPE" message to find the null variable.</li>
<li>Explain <code>0.1 + 0.2 = 0.30000000000000004</code> from the 64 bits of a <code>double</code>, and know how <code>NaN</code>, <code>-0.0</code> and <code>Infinity</code> behave in comparisons.</li>
<li>Write money/VAT code with <code>BigDecimal</code> (create from a string, <code>setScale</code> + explicit <code>RoundingMode</code>), and know why <code>equals</code> differs from <code>compareTo</code> and makes keys "disappear" from a <code>HashMap</code>/<code>HashSet</code>.</li>
</ul>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-slide-pro5-1">PRO192 — 1.E Numbers and Strings: wrapper classes, Math, auto boxing/unboxing</a> (each primitive has a wrapper class; Java converts between them automatically — autoboxing/unboxing) and <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs4-on">PRO192 — CS.4 object-contract exercises</a> (VAT rounding, "never <code>double</code> for money", "never <code>==</code> on wrappers"). This lesson does <strong>not repeat</strong> those rules; it shows you <strong>why</strong>, using bytecode, JDK source and real program output.</p></div>

<h3>1. The big picture: eight primitive types, eight "envelopes"</h3>
<p>Analogy: a <strong>primitive type</strong> is <strong>cash in your wallet</strong> — right in your hand, ready to use. A <strong>wrapper class</strong> is <strong>a banknote put in a named envelope</strong> — you have to walk to where the envelope is stored (the heap), open it to get the money, and <strong>the envelope may be empty (<code>null</code>)</strong>. You need an envelope when you want to put a number into a <code>List</code>, a <code>Map</code> or generics (they only accept objects), or to express "no value yet".</p>
<table>
<thead><tr><th>Type</th><th>Bits</th><th>Range</th><th>Wrapper</th><th>Cached objects</th></tr></thead>
<tbody>
<tr><td><code>byte</code></td><td>8</td><td>−128 … 127</td><td><code>Byte</code></td><td>all 256 values</td></tr>
<tr><td><code>short</code></td><td>16</td><td>−32,768 … 32,767</td><td><code>Short</code></td><td>−128 … 127</td></tr>
<tr><td><code>char</code></td><td>16 (unsigned)</td><td>0 … 65,535</td><td><code>Character</code></td><td>0 … 127</td></tr>
<tr><td><code>int</code></td><td>32</td><td>−2,147,483,648 … 2,147,483,647</td><td><code>Integer</code></td><td>−128 … 127 (upper bound adjustable)</td></tr>
<tr><td><code>long</code></td><td>64</td><td>≈ ±9.22 × 10<sup>18</sup></td><td><code>Long</code></td><td>−128 … 127</td></tr>
<tr><td><code>float</code></td><td>32</td><td>IEEE 754 single-precision real</td><td><code>Float</code></td><td>no cache</td></tr>
<tr><td><code>double</code></td><td>64</td><td>IEEE 754 double-precision real</td><td><code>Double</code></td><td>no cache</td></tr>
<tr><td><code>boolean</code></td><td>(not specified by the JVM)</td><td><code>true</code>/<code>false</code></td><td><code>Boolean</code></td><td>just two objects, <code>TRUE</code> and <code>FALSE</code></td></tr>
</tbody>
</table>
<p>You will <strong>verify the last column yourself with a program</strong> in section 3 (no need to trust this table). The "Bits" column for integers is a fixed constant of the language (JLS §4.2) — unlike C/C++, where <code>int</code> can change with the machine. Two differences in where values live: a local <code>int</code> sits directly in the stack frame (4 bytes, lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-3-vung-nho-doi-tuong">1.3</a>); an <code>Integer</code> variable only holds a <strong>reference</strong> to a 16-byte object on the heap. Note: the JLS only guarantees this for Integer/Short/Byte/Character/Boolean; the Long cache is JDK behaviour, do not depend on it.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">int n = 7</span><span class="lz-t">Cash in the wallet</span><span class="lz-d">The value 7 sits right in a slot of the stack frame. No allocation, can never be null.</span></div>
<div class="lz-step"><span class="lz-k">Integer m = 7</span><span class="lz-t">The envelope</span><span class="lz-d">The slot holds an address; the address points to an <code>Integer</code> object on the heap (12-byte header + 4-byte <code>value</code> field = 16 bytes).</span></div>
<div class="lz-step"><span class="lz-k">Integer k = null</span><span class="lz-t">The empty envelope</span><span class="lz-d">The slot holds the address of "nothing". Legal — but opening it (unboxing) is a NullPointerException.</span></div>
</div>

<h3>2. Step-by-step run (1): sizes and overflow — Java raises no error when a number "wraps around"</h3>
<p>Analogy: a <strong>motorbike odometer</strong> has six digits; at 999999 it clicks over to 000000 and reports no error. <code>int</code> is the same, except the "odometer" has 32 bits and its smallest and largest values are −2,147,483,648 and 2,147,483,647. Java <strong>deliberately throws no exception</strong> when integer arithmetic overflows (JLS §4.2.2, and §15.17.1, §15.18.2: integer operations just keep the low-order bits). Type these lines inside a <code>class Thu { public static void main(String[] a) { … } }</code> and run <code>java Thu.java</code>:</p>
<pre><code class="language-java">        int max = Integer.MAX_VALUE;
        System.out.println("MAX_VALUE + 1        = " + (max + 1));
        System.out.println("MIN_VALUE - 1        = " + (Integer.MIN_VALUE - 1));
        System.out.println("-MIN_VALUE           = " + (-Integer.MIN_VALUE));
        System.out.println("Math.abs(MIN_VALUE)  = " + Math.abs(Integer.MIN_VALUE));
        System.out.println("(byte) 200           = " + (byte) 200);
        System.out.println("(short) 40000        = " + (short) 40000);
        System.out.println("(char) -1 -&gt; int     = " + (int) (char) -1);
        System.out.println("(int) 3_000_000_000L = " + (int) 3_000_000_000L);
        int msPerDay = 24 * 60 * 60 * 1000;
        System.out.println("ms/ngay x 30 (int)   = " + (msPerDay * 30));
        System.out.println("ms/ngay x 30 (long)  = " + (msPerDay * 30L));
        System.out.println("30 ngay * ms (sai)   = " + (30 * 24 * 60 * 60 * 1000 * 1000));
        long saiLong = 30 * 24 * 60 * 60 * 1000 * 1000;
        System.out.println("gan vao long van sai = " + saiLong);
…
        int lo = 1_500_000_000, hi = 2_000_000_000;
        System.out.println("(lo + hi) / 2        = " + ((lo + hi) / 2));
        System.out.println("lo + (hi - lo) / 2   = " + (lo + (hi - lo) / 2));
        System.out.println("(lo + hi) &gt;&gt;&gt; 1      = " + ((lo + hi) &gt;&gt;&gt; 1));
…
        byte b = 120;
        b += 10;
        System.out.println("byte b = 120; b += 10  -&gt; " + b);
        int i = 10;
        i *= 1.5;
        System.out.println("int i = 10; i *= 1.5   -&gt; " + i);
        System.out.println("7 / 2 = " + (7 / 2) + "   -7 / 2 = " + (-7 / 2) + "   -7 % 3 = " + (-7 % 3) + "   floorMod(-7, 3) = " + Math.floorMod(-7, 3));</code></pre>
<p>Result (measured on the authoring machine — JDK 21.0.9, macOS arm64, 10 cores; the lines below <strong>do not depend on the machine</strong> because they are integers):</p>
<div class="out">byte    8 bit   -128 .. 127
short   16 bit  -32768 .. 32767
char    16 bit  0 .. 65535
int     32 bit  -2147483648 .. 2147483647
long    64 bit  -9223372036854775808 .. 9223372036854775807
float   32 bit  max 3.4028235E38
double  64 bit  max 1.7976931348623157E308
boolean: Java khong cho phep (int) true
---- tran so (khong bao loi) ----
MAX_VALUE + 1        = -2147483648
MIN_VALUE - 1        = 2147483647
-MIN_VALUE           = -2147483648
Math.abs(MIN_VALUE)  = -2147483648
(byte) 200           = -56
(short) 40000        = -25536
(char) -1 -&gt; int     = 65535
(int) 3_000_000_000L = -1294967296
ms/ngay x 30 (int)   = -1702967296
ms/ngay x 30 (long)  = 2592000000
30 ngay * ms (sai)   = 2134720512
gan vao long van sai = 2134720512
---- trung binh hai so ----
(lo + hi) / 2        = -397483648
lo + (hi - lo) / 2   = 1750000000
(lo + hi) &gt;&gt;&gt; 1      = 1750000000
---- toan tu ghep va phep chia ----
byte b = 120; b += 10  -&gt; -126
int i = 10; i *= 1.5   -&gt; 15
7 / 2 = 3   -7 / 2 = -3   -7 % 3 = -1   floorMod(-7, 3) = 2</div>
<p>Read line by line to learn the rules:</p>
<ul>
<li><strong><code>MAX_VALUE + 1</code> becomes <code>MIN_VALUE</code></strong>: exactly the odometer picture. In two's complement the most negative number has <strong>one more value</strong> than the largest positive (−2<sup>31</sup> versus 2<sup>31</sup> − 1), so <strong><code>-MIN_VALUE</code> and <code>Math.abs(MIN_VALUE)</code> are still negative</strong> — there is no positive counterpart to hold them. A classic interview question.</li>
<li><strong>Narrowing casts</strong> such as <code>(byte) 200</code> simply <strong>keep the low 8 bits</strong>: 200 = 11001000 in binary, read as signed it is −56. <code>(short) 40000</code> = −25536 (= 40000 − 65536); <code>(int) 3_000_000_000L</code> = −1294967296 (= 3 billion − 2<sup>32</sup>). A cast <strong>never</strong> throws.</li>
<li><strong>The <code>int</code> arithmetic finishes first, then widens to <code>long</code></strong>: <code>msPerDay * 30</code> overflows (−1702967296) while <code>msPerDay * 30L</code> is right (2,592,000,000). The line <code>long saiLong = 30 * 24 * 60 * 60 * 1000 * 1000</code> assigned to a <code>long</code> is <strong>still wrong</strong>, because the right-hand side is all <code>int</code> and overflowed before the assignment. Fix: add <code>L</code> to the <strong>first</strong> operand (<code>30L * 24 * …</code>).</li>
<li><strong>Compound operators <code>+=</code>, <code>*=</code> contain a hidden cast</strong> (JLS §15.26.2): <code>b += 10</code> with <code>byte b = 120</code> gives −126 (130 is cut), <code>i *= 1.5</code> with <code>int i = 10</code> gives 15 (computed as <code>double</code>, then truncated). Writing <code>b = b + 10</code> <strong>does not compile</strong> — the one place the compiler complains.</li>
<li><strong>Division and remainder with negatives</strong>: <code>-7 / 2 = -3</code> (truncates toward 0, not −4), <code>-7 % 3 = -1</code> (sign follows the dividend). When you need a non-negative remainder (wrap-around array index, hashing) use <code>Math.floorMod(-7, 3) = 2</code>.</li>
<li><strong><code>Math.xxxExact</code></strong> turns overflow into <code>ArithmeticException("integer overflow")</code> — use it for money, quantities, sizes, time.</li>
<li><strong>Unsigned</strong>: Java has no <code>unsigned int</code>. To read a byte as 0…255 use <code>b &amp; 0xFF</code> or <code>Byte.toUnsignedInt(b)</code>; <code>&gt;&gt;&gt;</code> is the right shift that does <em>not</em> extend the sign (<code>-1 &gt;&gt;&gt; 28 = 15</code>), while <code>&gt;&gt;</code> keeps it. The shift distance of an <code>int</code> uses only its low 5 bits, so <code>1 &lt;&lt; 32 = 1</code>.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">2,147,483,647</span><span class="lz-t">MAX_VALUE = 0111…1</span><span class="lz-d">Sign bit 0, the other 31 bits all 1.</span></div>
<div class="lz-step"><span class="lz-k">+ 1</span><span class="lz-t">Ordinary binary addition</span><span class="lz-d">The carry ripples through all 31 low bits and "flips" the sign bit to 1.</span></div>
<div class="lz-step"><span class="lz-k">−2,147,483,648</span><span class="lz-t">MIN_VALUE = 1000…0</span><span class="lz-d">No error flag, no exception — the program carries on with a wrong number.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — (lo + hi) / 2 and Math.abs(MIN_VALUE).</strong> With <code>lo = 1,500,000,000</code>, <code>hi = 2,000,000,000</code>, <code>(lo + hi) / 2</code> gives <strong>−397483648</strong> (line 23 above). This is the classic bug of binary search and merge sort written with <code>int</code> when the array is big enough. Fix with <code>lo + (hi - lo) / 2</code> or <code>(lo + hi) &gt;&gt;&gt; 1</code> (both give 1,750,000,000). Likewise <code>Math.abs(x) % n</code> used to pick a hash bucket produces a negative number when <code>x == Integer.MIN_VALUE</code> — use <code>Math.floorMod(x, n)</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — the comparator <code>(a, b) -&gt; a - b</code> (and <code>compareTo</code> returning <code>this.x - o.x</code>).</strong> The difference of two <code>int</code>s is also <code>int</code> arithmetic, so it also overflows: <code>Integer.MIN_VALUE - 1</code> gives <strong>+2147483647</strong> (positive!), so the comparator says "MIN_VALUE is greater than 1" and the sort comes out in the wrong order <strong>without any error</strong>. With small data the tests stay green; it breaks only with extreme values or large numbers of opposite sign. The right way: <code>Integer.compare(a, b)</code> (or <code>Comparator.comparingInt</code>). Try it (<code>java ComparatorTru.java</code>):</p></div>
<pre><code class="language-java">import java.util.Arrays;

class ComparatorTru {
    public static void main(String[] args) {
        int x = Integer.MIN_VALUE, y = 1;
        System.out.println("x - y = " + (x - y));
        Integer[] v = {1, Integer.MIN_VALUE, 5, 0};
        Arrays.sort(v, (p, q) -&gt; p - q);
        System.out.println("(p, q) -&gt; p - q  : " + Arrays.toString(v));
        Integer[] w = {1, Integer.MIN_VALUE, 5, 0};
        Arrays.sort(w, Integer::compare);
        System.out.println("Integer::compare : " + Arrays.toString(w));
        System.out.println("compare(MIN, 1)  = " + Integer.compare(x, y));
    }
}</code></pre>
<div class="out">x - y = 2147483647
(p, q) -&gt; p - q  : [0, 1, 5, -2147483648]
Integer::compare : [-2147483648, 0, 1, 5]
compare(MIN, 1)  = -1</div>
<p>Line 2 is wrong (<code>-2147483648</code> is pushed to the end), line 3 is right — same array, same sorting algorithm; only the comparison differs. Same family as the <code>(lo + hi) / 2</code> trap above: <code>int</code> subtraction/addition on unbounded data is a source of silent overflow.</p>
<p><strong>Real situation:</strong> Vietnamese dong has no fractional part, so many people store it in an <code>int</code>. But 2<sup>31</sup> − 1 is only about 2.147 <strong>billion</strong> dong — running revenue totals by month or year, or the total value of the orders in a period, can easily exceed that. In <code>10-thuc-hanh-hoa-don.java</code> in the Practice section you will see 1,200,000 pens at 1,999 cents come out <strong>negative</strong>. Rule: amounts of money, running totals, time in milliseconds, ids → <code>long</code> (or <code>BigDecimal</code>), and add/multiply with <code>Math.xxxExact</code> when unsure.</p>
<div class="callout warn"><p>Overflow and narrowing conversions are not only exercises: they have caused serious failures in real software (the 1996 Ariane 5 rocket is often cited; that software was written in Ada, not Java). The lesson applies to every language: <strong>a narrowing conversion without a range check is a design decision, not a small detail</strong>.</p></div>
<div class="callout ok"><p><strong>Compared with Node.js:</strong> JavaScript has only one number type — <code>double</code> — so <code>2147483647 + 1</code> gives 2147483648 (no <code>int</code> overflow), but in exchange integers are exact only up to <code>2^53 − 1</code> (see the output in section 6). Only bitwise operators (<code>|</code>, <code>&amp;</code>) force 32 bits: <code>2**31 | 0</code> = −2147483648. Java has <code>int</code>, <code>long</code>… so behaviour is predictable, but you must choose the right type yourself.</p></div>

<h3>3. Wrapper classes and autoboxing: the compiler calls <code>valueOf</code> and <code>intValue</code> for you</h3>
<p><strong>Autoboxing</strong> and <strong>unboxing</strong> are how Java 5 hides conversion between <code>int</code> and <code>Integer</code>. But there is no magic: <strong>the compiler writes extra method calls</strong>. Compile the code below, then look at the bytecode (how to read <code>javap</code>: lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-1-bytecode-javap">1.1</a>):</p>
<pre><code class="language-java">import java.util.ArrayList;
import java.util.List;

class BayBoxing {
    static Integer tong(Integer a, Integer b) {
        return a + b;
    }

    static int dem(List&lt;Integer&gt; ds) {
        int n = 0;
        for (Integer v : ds) {
            n += v;
        }
        return n;
    }

    static String tamGiac(boolean f) {
        Integer p = 1000, q = 1000;
        if (p &lt;= q &amp;&amp; p &gt;= q &amp;&amp; p != q) {
            return "p &lt;= q, p &gt;= q va p != q cung dung";
        }
        return "khong xay ra";
    }

    static void xoa() {
        List&lt;Integer&gt; ds = new ArrayList&lt;&gt;(List.of(10, 20, 30, 1));
        ds.remove(1);
        System.out.println("remove(1)               -&gt; " + ds);
        ds.remove(Integer.valueOf(1));
        System.out.println("remove(Integer.valueOf(1)) -&gt; " + ds);
    }

    public static void main(String[] args) {
        System.out.println(tamGiac(true));
        xoa();
        System.out.println("tong = " + tong(1000, 2000));
        System.out.println("dem  = " + dem(List.of(1, 2, 3)));
    }
}</code></pre>
<p>Command: <code>javac -g -d build BayBoxing.java &amp;&amp; javap -c -p -cp build BayBoxing</code>. The part for method <code>tong</code>:</p>
<div class="out">  static java.lang.Integer tong(java.lang.Integer, java.lang.Integer);
    Code:
       0: aload_0
       1: invokevirtual #7                  // Method java/lang/Integer.intValue:()I
       4: aload_1
       5: invokevirtual #7                  // Method java/lang/Integer.intValue:()I
       8: iadd
       9: invokestatic  #13                 // Method java/lang/Integer.valueOf:(I)Ljava/lang/Integer;
      12: areturn</div>
<p><code>a + b</code> on two <code>Integer</code>s is compiled to: <code>a.intValue()</code>, <code>b.intValue()</code>, integer add (<code>iadd</code>), then <strong><code>Integer.valueOf(int)</code></strong> to box the result. Every such convenience is a method call and possibly a new object.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Integer c = 128</span><span class="lz-d">The compiler rewrites it as <code>Integer c = Integer.valueOf(128)</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">valueOf checks the range</span><span class="lz-d">Is 128 inside [<code>low</code>, <code>high</code>] = [−128, 127]?</span></div>
<div class="lz-step"><span class="lz-k">Step 3a</span><span class="lz-t">Inside → take it from the array</span><span class="lz-d">Returns the ready-made object <code>cache[i + 128]</code> — everyone asking for 100 gets the <strong>same</strong> object.</span></div>
<div class="lz-step"><span class="lz-k">Step 3b</span><span class="lz-t">Outside → new Integer</span><span class="lz-d">Every call creates a <strong>new</strong> 16-byte object on the heap.</span></div>
</div>

<h4>Inside the JDK: IntegerCache</h4>
<p>This is the real code in JDK 21's <code>Integer.java</code> (class <code>IntegerCache</code>, lines 1009–1058, and method <code>valueOf(int)</code>, lines 1079–1084 — with comment lines and the CDS-loading part trimmed):</p>
<pre><code class="language-java">    private static final class IntegerCache {
        static final int low = -128;
        static final int high;
…
        static {
            // high value may be configured by property
            int h = 127;
            String integerCacheHighPropValue =
                VM.getSavedProperty("java.lang.Integer.IntegerCache.high");
            if (integerCacheHighPropValue != null) {
                try {
                    h = Math.max(parseInt(integerCacheHighPropValue), 127);
                    // Maximum array size is Integer.MAX_VALUE
                    h = Math.min(h, Integer.MAX_VALUE - (-low) -1);
                } catch( NumberFormatException nfe) {
                    // If the property cannot be parsed into an int, ignore it.
                }
            }
            high = h;
…
            cache = archivedCache;
            // range [-128, 127] must be interned (JLS7 5.1.7)
            assert IntegerCache.high &gt;= 127;
…
    @IntrinsicCandidate
    public static Integer valueOf(int i) {
        if (i &gt;= IntegerCache.low &amp;&amp; i &lt;= IntegerCache.high)
            return IntegerCache.cache[i + (-IntegerCache.low)];
        return new Integer(i);
    }</code></pre>
<p>Notice three things:</p>
<ol>
<li><code>low = -128</code> is a <strong>hard constant</strong>; <code>high</code> defaults to <code>127</code> (<code>int h = 127</code>) but is <strong>read from the system property</strong> <code>java.lang.Integer.IntegerCache.high</code> — the property that HotSpot's <code>-XX:AutoBoxCacheMax=&lt;n&gt;</code> flag sets for you. <code>Math.max(…, 127)</code> guarantees nobody can lower the bound below 127.</li>
<li>The comment near the end of the code: <em>"range [-128, 127] must be interned (JLS7 5.1.7)"</em> — <strong>the language specification requires</strong> every JVM to cache this range for <code>Integer</code> (JLS §5.1.7, for a constant boxed value). So <code>127 == 127</code> being true is guaranteed behaviour; outside the range it "may or may not be cached" — you must not depend on it. <strong>What is guaranteed:</strong> JLS §5.1.7 only guarantees <code>==</code> for <code>Boolean</code>, <code>Byte</code>, <code>Character</code> (up to <code>&#92;u007f</code>) and <code>Integer</code>/<code>Short</code> in −128…127, when the boxed value is a constant; <strong>the <code>Long</code> cache is JDK behaviour</strong> (measurable in the output below, but not guaranteed by the specification) — do not depend on it.</li>
<li><code>valueOf</code> is a <strong>range check + array lookup</strong> (<code>cache[i + 128]</code>), fast; but outside the range it is <code>new Integer(i)</code> — one allocation.</li>
</ol>

<h4>Step-by-step run (2): 127 and 128 — then look into the cache array yourself</h4>
<p>The full program (small, so shown entirely; class <code>IntegerCacheDemo</code> in file <code>02-integer-cache.java</code>):</p>
<pre><code class="language-java">import java.lang.reflect.Field;

class IntegerCacheDemo {
    public static void main(String[] args) throws Exception {
        Integer a = 127, b = 127;
        Integer c = 128, d = 128;
        System.out.println("127 == 127 : " + (a == b));
        System.out.println("128 == 128 : " + (c == d));
        System.out.println("128 equals 128 : " + c.equals(d));
        System.out.println("-128 == -128 : " + (Integer.valueOf(-128) == Integer.valueOf(-128)));
        System.out.println("-129 == -129 : " + (Integer.valueOf(-129) == Integer.valueOf(-129)));
        System.out.println("c == 128 (mot ben la int): " + (c == 128));
        System.out.println("---- cac lop bao khac ----");
        System.out.println("Byte   127: " + (Byte.valueOf((byte) 127) == Byte.valueOf((byte) 127)) + "  -128: " + (Byte.valueOf((byte) -128) == Byte.valueOf((byte) -128)));
        System.out.println("Short  127: " + (Short.valueOf((short) 127) == Short.valueOf((short) 127)) + "  128: " + (Short.valueOf((short) 128) == Short.valueOf((short) 128)));
        System.out.println("Long   127: " + (Long.valueOf(127) == Long.valueOf(127)) + "  128: " + (Long.valueOf(128) == Long.valueOf(128)));
        System.out.println("Char   127: " + (Character.valueOf((char) 127) == Character.valueOf((char) 127)) + "  128: " + (Character.valueOf((char) 128) == Character.valueOf((char) 128)));
        System.out.println("Bool   true: " + (Boolean.valueOf(true) == Boolean.valueOf(true)));
        System.out.println("Double 1.0: " + (Double.valueOf(1.0) == Double.valueOf(1.0)) + "   Float 1.0f: " + (Float.valueOf(1.0f) == Float.valueOf(1.0f)));
        System.out.println("---- Long.equals(Integer) ----");
        Long l = 127L;
        System.out.println("l.equals(127)  : " + l.equals(127));
        System.out.println("l.equals(127L) : " + l.equals(127L));
        System.out.println("l == 127       : " + (l == 127));
        System.out.println("---- nhin vao IntegerCache bang reflection ----");
        Class&lt;?&gt; cls = Class.forName("java.lang.Integer$IntegerCache");
        Field fh = cls.getDeclaredField("high");
        fh.setAccessible(true);
        Field fc = cls.getDeclaredField("cache");
        fc.setAccessible(true);
        Integer[] cache = (Integer[]) fc.get(null);
        System.out.println("IntegerCache.high = " + fh.get(null) + ", cache.length = " + cache.length);
        System.out.println("cache[0] = " + cache[0] + ", cache[" + (cache.length - 1) + "] = " + cache[cache.length - 1]);
        System.out.println("cache[128 + 5] == Integer.valueOf(5) : " + (cache[133] == Integer.valueOf(5)));
        Integer x = 1000, y = 1000;
        System.out.println("1000 == 1000 : " + (x == y));
    }
}</code></pre>
<p>Command (<code>--add-opens</code> is needed because reflection into <code>java.base</code> has been blocked since JDK 16–17, JEP 396/403):</p>
<pre><code class="language-bash">java --add-opens java.base/java.lang=ALL-UNNAMED IntegerCacheDemo.java</code></pre>
<div class="out">127 == 127 : true
128 == 128 : false
128 equals 128 : true
-128 == -128 : true
-129 == -129 : false
c == 128 (mot ben la int): true
---- cac lop bao khac ----
Byte   127: true  -128: true
Short  127: true  128: false
Long   127: true  128: false
Char   127: true  128: false
Bool   true: true
Double 1.0: false   Float 1.0f: false
---- Long.equals(Integer) ----
l.equals(127)  : false
l.equals(127L) : true
l == 127       : true
---- nhin vao IntegerCache bang reflection ----
IntegerCache.high = 127, cache.length = 256
cache[0] = -128, cache[255] = 127
cache[128 + 5] == Integer.valueOf(5) : true
1000 == 1000 : false</div>
<p>Without <code>--add-opens</code> the last part is blocked, as you learned (lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-1-doc-ma-nguon-jdk">0.1</a> explains the flag):</p>
<div class="out">Exception in thread "main" java.lang.reflect.InaccessibleObjectException: Unable to make field static final int java.lang.Integer$IntegerCache.high accessible: module java.base does not "ope</div>
<p>From the output we get a real table (not one from a book):</p>
<ul>
<li><code>Integer</code> −128 and 127 are the same object; −129 and 128 are <strong>a new object every time</strong>. <code>cache.length = 256</code>, <code>cache[0] = −128</code>, <code>cache[255] = 127</code>.</li>
<li><code>Byte</code>: <code>-128</code> and <code>127</code> are the same object (<code>Byte</code> has only 256 values so all are cached). <code>Short</code>, <code>Long</code>, <code>Character</code>: 127 is the same object, 128 is not. <code>Boolean.valueOf(true)</code> is always <code>Boolean.TRUE</code>. <code>Double</code>/<code>Float</code>: <strong>never cached</strong> — <code>Double.valueOf(1.0) == Double.valueOf(1.0)</code> is <code>false</code>.</li>
<li><code>c == 128</code> (one side is an <code>int</code>) is <strong>true</strong>: when one operand is a primitive numeric type the compiler <strong>unboxes</strong> the other side and compares values (JLS §15.21.1). So <code>Integer c = 1000; c == 1000</code> is true, while <code>c == d</code> on two <code>Integer</code>s compares addresses.</li>
<li><code>Long l = 127L; l.equals(127)</code> is <strong>false</strong>: a bare <code>127</code> is an <code>int</code>, boxed to <code>Integer</code>, and <code>Long.equals</code> accepts only a <code>Long</code>. Likewise <code>Map&lt;Long, X&gt;.get(1)</code> returns <code>null</code> even though key <code>1L</code> is present.</li>
</ul>
<p>The HotSpot flag can change the upper bound. Run the same program with <code>-XX:AutoBoxCacheMax=1000</code>:</p>
<pre><code class="language-bash">java --add-opens java.base/java.lang=ALL-UNNAMED -XX:AutoBoxCacheMax=1000 IntegerCacheDemo.java</code></pre>
<div class="out">---- nhin vao IntegerCache bang reflection ----
IntegerCache.high = 1000, cache.length = 1129
cache[0] = -128, cache[1128] = 1000
cache[128 + 5] == Integer.valueOf(5) : true
1000 == 1000 : true</div>
<p><code>cache.length = 1129</code> = 128 + 1000 + 1 elements, and <code>1000 == 1000</code> is now <strong>true</strong>. Do not treat this as a trick: it only shows the mechanism, and your code must not depend on one run's flags. The cache is deliberately small — small numbers appear everywhere (indexes, status codes, quantities 1–5), so reusing one object saves memory and allocation.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — == on two Integer/Long/Short (and Character too).</strong> Your tests with 5 and 100 are green because those values are in the cache; in production a quantity of 500, an id of 1000 or a large <code>Long</code> id makes <code>==</code> false — a bug that only appears with real data. Rule: compare wrappers with <code>equals</code> (or <code>Objects.equals(a, b)</code> when null is possible), or unbox to <code>int</code> first; use <code>a == b</code> on two references only when you <em>deliberately</em> ask "same object?".</p></div>
<p>Two more traps that come with autoboxing deserve to be seen with your own eyes. <strong>The "triangle" trap</strong>: with <code>Integer p = 1000, q = 1000</code>, the expression <code>p &lt;= q &amp;&amp; p &gt;= q &amp;&amp; p != q</code> is <strong>true on all three parts</strong> — because <code>&lt;=</code> and <code>&gt;=</code> unbox and compare numbers, while <code>!=</code> compares addresses. The bytecode confirms it: the first two tests are <code>if_icmpgt</code>/<code>if_icmplt</code> (compare <code>int</code>) after <code>intValue</code>, and the last is <code>if_acmpeq</code> (compare <strong>a</strong>ddresses/references):</p>
<div class="out">  static java.lang.String tamGiac(boolean);
    Code:
       0: sipush        1000
       3: invokestatic  #13                 // Method java/lang/Integer.valueOf:(I)Ljava/lang/Integer;
       6: astore_1
       7: sipush        1000
      10: invokestatic  #13                 // Method java/lang/Integer.valueOf:(I)Ljava/lang/Integer;
      13: astore_2
      14: aload_1
      15: invokevirtual #7                  // Method java/lang/Integer.intValue:()I
      18: aload_2
      19: invokevirtual #7                  // Method java/lang/Integer.intValue:()I
      22: if_icmpgt     44
      25: aload_1
      26: invokevirtual #7                  // Method java/lang/Integer.intValue:()I
      29: aload_2
      30: invokevirtual #7                  // Method java/lang/Integer.intValue:()I
      33: if_icmplt     44
      36: aload_1
      37: aload_2
      38: if_acmpeq     44
      41: ldc           #33                 // String p &lt;= q, p &gt;= q va p != q cung dung
      43: areturn
      44: ldc           #35                 // String khong xay ra
      46: areturn
</div>
<p>Running the program, the first output line confirms all three parts hold at once:</p>
<div class="out">p &lt;= q, p &gt;= q va p != q cung dung</div>
<p><strong>The <code>List.remove</code> trap</strong>: with <code>List&lt;Integer&gt; ds = [10, 20, 30, 1]</code>, <code>ds.remove(1)</code> is <code>remove(int index)</code> — it removes the element at <strong>position</strong> 1 (the number 20), not the value 1; to remove the value you must write <code>ds.remove(Integer.valueOf(1))</code>:</p>
<div class="out">remove(1)               -&gt; [10, 30, 1]
remove(Integer.valueOf(1)) -&gt; [10, 30]</div>
<p>(Element 20 disappears the first time; the value 1 the second time.)</p>
<p><strong>Performance and threading trap of wrappers.</strong> <code>Integer count = 0; count++</code> is rewritten as <code>count = Integer.valueOf(count.intValue() + 1)</code>: every increment unboxes, adds, then boxes into a new object (a real allocation outside the cache range) — slow in a hot loop (measurements in section 5). If that variable is shared between threads it is also a <strong>race condition</strong>: two threads both read 5, both create a box 6, both write — one count is lost; <code>volatile</code> does not help because read-compute-write is not atomic. Use <code>AtomicInteger</code>/<code>AtomicLong</code>, or <code>LongAdder</code> when many threads write heavily; and never <code>synchronized</code> on an <code>Integer</code> itself (the warning right below; the locking mechanism is in lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-3-synchronized-ben-trong">8.3</a>).</p>
<h4>The compiler warns too — if you turn warnings on</h4>
<p>The constructor <code>new Integer(…)</code> is marked "for removal", and since JDK 16 <em>value-based</em> classes (wrappers, <code>Optional</code>, <code>LocalDate</code>…) also produce a warning when used with <code>synchronized</code> (JEP 390). The file <code>CanhBao.java</code>:</p>
<pre><code class="language-java">class CanhBao {
    static void khoa() {
        Integer lock = 5;
        synchronized (lock) {
            System.out.println("dang giu khoa tren mot Integer");
        }
    }

    public static void main(String[] args) {
        Integer moi = new Integer(7);
        khoa();
    }
}</code></pre>
<p>Compile it with <code>javac -Xlint:all CanhBao.java</code>:</p>
<div class="out">CanhBao.java:4: warning: [synchronization] attempt to synchronize on an instance of a value-based class
        synchronized (lock) {
        ^
CanhBao.java:10: warning: [removal] Integer(int) in Integer has been deprecated and marked for removal
        Integer moi = new Integer(7);
                      ^
2 warnings</div>
<p>The first warning (<code>CanhBao.java:4</code>, <code>[synchronization]</code>): <code>Integer lock = 5</code> comes from the cache, so <strong>everyone in the JVM locks the same object</strong> — two unrelated pieces of code block each other (details in lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-3-synchronized-ben-trong">8.3</a>). The second warning (<code>CanhBao.java:10</code>, <code>[removal]</code>): <code>new Integer(7)</code> always creates a <strong>new</strong> object, defeating the cache, and the constructor is marked for removal — use <code>Integer.valueOf(7)</code> or autoboxing.</p>

<h3>4. Unboxing: NullPointerException when the code "has no dot"</h3>
<p>Unboxing is a hidden <code>x.intValue()</code>. An empty envelope (<code>null</code>) means calling <code>intValue()</code> on <code>null</code> → <strong>NullPointerException</strong>, even though your source line has <strong>no dot at all</strong>. The easiest way to see it: an order list with <code>Integer soLuong</code> read from an SQL column that allows NULL. Run 14 situations (one per line; <code>thu(…)</code> prints the exception type or "ran fine"):</p>
<pre><code class="language-java">import java.util.HashMap;
import java.util.Map;

class UnboxingNpe {
    record Don(String ma, Integer soLuong, Double giam) {}

    static void thu(String nhan, Runnable r) {
        try {
            r.run();
            System.out.println(nhan + " -&gt; chay xong, khong loi");
        } catch (RuntimeException e) {
            System.out.println(nhan + " -&gt; " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }

    static Integer tim(boolean co) {
        return co ? 1 : null;
    }

    public static void main(String[] args) {
        Map&lt;String, Integer&gt; kho = new HashMap&lt;&gt;();
        kho.put("ao", 3);
        Don don = new Don("D01", null, null);
        boolean f = false;
        Integer rong = null;

        thu("A  int n = kho.get(&#92;"quan&#92;")", () -&gt; { int n = kho.get("quan"); });
        thu("B  don.soLuong() + 1", () -&gt; { int n = don.soLuong() + 1; });
        thu("C  double g = don.giam()", () -&gt; { double g = don.giam(); });
        thu("D  rong == 0", () -&gt; { boolean b = rong == 0; });
        thu("E  Integer x = f ? 1 : null", () -&gt; { Integer x = f ? 1 : null; System.out.println("   x = " + x); });
        thu("F  Integer y = f ? 1 : rong", () -&gt; { Integer y = f ? 1 : rong; System.out.println("   y = " + y); });
        thu("G  switch (rong)", () -&gt; { switch (rong) { case 1: break; default: break; } });
        thu("H  for (int v : listCoNull)", () -&gt; { for (int v : java.util.Arrays.asList(1, null, 3)) { } });
        thu("I  rong.equals(1)", () -&gt; { rong.equals(1); });
        thu("J  Integer.valueOf(1).equals(rong)", () -&gt; System.out.println("   " + Integer.valueOf(1).equals(rong)));
        thu("K  java.util.Objects.equals(rong, 1)", () -&gt; System.out.println("   " + java.util.Objects.equals(rong, 1)));
        thu("L  kho.getOrDefault(&#92;"quan&#92;", 0)", () -&gt; System.out.println("   " + kho.getOrDefault("quan", 0)));
        thu("M  kho.merge(&#92;"quan&#92;", 1, Integer::sum)", () -&gt; { kho.merge("quan", 1, Integer::sum); System.out.println("   " + kho); });
        thu("N  tim(false) + 1", () -&gt; { int z = tim(false) + 1; });
    }
}</code></pre>
<p>Run with <code>java UnboxingNpe.java</code> (JDK 21):</p>
<div class="out">A  int n = kho.get("quan") -&gt; NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because the return value of "java.util.Map.get(Object)" is null
B  don.soLuong() + 1 -&gt; NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because the return value of "UnboxingNpe$Don.soLuong()" is null
C  double g = don.giam() -&gt; NullPointerException: Cannot invoke "java.lang.Double.doubleValue()" because the return value of "UnboxingNpe$Don.giam()" is null
D  rong == 0 -&gt; NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because "&lt;parameter1&gt;" is null
   x = null
E  Integer x = f ? 1 : null -&gt; chay xong, khong loi
F  Integer y = f ? 1 : rong -&gt; NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because "&lt;parameter2&gt;" is null
G  switch (rong) -&gt; NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because "&lt;parameter1&gt;" is null
H  for (int v : listCoNull) -&gt; NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because the return value of "java.util.Iterator.next()" is null
I  rong.equals(1) -&gt; NullPointerException: Cannot invoke "java.lang.Integer.equals(Object)" because "&lt;parameter1&gt;" is null
   false
J  Integer.valueOf(1).equals(rong) -&gt; chay xong, khong loi
   false
K  java.util.Objects.equals(rong, 1) -&gt; chay xong, khong loi
   0
L  kho.getOrDefault("quan", 0) -&gt; chay xong, khong loi
   {quan=1, ao=3}
M  kho.merge("quan", 1, Integer::sum) -&gt; chay xong, khong loi
N  tim(false) + 1 -&gt; NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because the return value of "UnboxingNpe.tim(boolean)" is null</div>
<ul>
<li><strong>A, B, C</strong>: assigning/adding from <code>Map.get</code>, or from an <code>Integer</code>/<code>Double</code> field of a <code>record</code> that is null → NPE. <code>Map.get</code> returning <code>null</code> for a missing key is <strong>perfectly normal</strong>, so <code>int n = map.get(k)</code> is a time bomb.</li>
<li><strong>D, G</strong>: comparing <code>rong == 0</code> (one side is <code>int</code> so it unboxes) and <code>switch (rong)</code> on a null <code>Integer</code> → NPE.</li>
<li><strong>E and F — the <code>? :</code> operator</strong>: <code>f ? 1 : null</code> has type <code>Integer</code> (one side is <code>null</code>) so it <strong>runs</strong> and gives <code>null</code>. But <code>f ? 1 : rong</code> (<code>int</code> with <code>Integer</code>) has type <code>int</code> by JLS §15.25, so the result is always unboxed to <code>int</code>; with <code>f = false</code> the <code>rong</code> branch (null) is selected → NPE. Two lines that look almost the same, one blows up and one does not.</li>
<li><strong>H</strong>: <code>for (int v : listWithNull)</code> unboxes each element — a single <code>null</code> element blows up the loop midway. <strong>N</strong>: the result of a method returning <code>Integer</code> plus 1.</li>
<li><strong>I</strong>: <code>rong.equals(1)</code> calls a method on <code>null</code> → NPE (not unboxing, same kind of bug). Two <strong>safe</strong> forms: <strong>J</strong> <code>Integer.valueOf(1).equals(rong)</code> or <strong>K</strong> <code>Objects.equals(rong, 1)</code> both give <code>false</code> with no error.</li>
<li><strong>L, M</strong>: <code>getOrDefault("quan", 0)</code> and <code>merge("quan", 1, Integer::sum)</code> handle a missing key properly without <code>if (get(k) == null)</code>.</li>
</ul>
<p><strong>Reading the "helpful NullPointerException" message.</strong> Since JDK 14 (JEP 358; on JDK 21 it is on by default — the output above proves it) the message says <em>which call</em> and <em>why it is null</em>: <code>Cannot invoke "java.lang.Integer.intValue()" because the return value of "java.util.Map.get(Object)" is null</code> — read it as "you called intValue() on the result of Map.get, and that result is null". Turn the feature off with <code>-XX:-ShowCodeDetailsInExceptionMessages</code> and only a bare <code>null</code> remains:</p>
<div class="out">A  int n = kho.get("quan") -&gt; NullPointerException: null
B  don.soLuong() + 1 -&gt; NullPointerException: null
C  double g = don.giam() -&gt; NullPointerException: null
D  rong == 0 -&gt; NullPointerException: null</div>
<p>Notice that lines D, F and G in the default run say <code>"&lt;parameter1&gt;"</code> (F says <code>&lt;parameter2&gt;</code>) instead of a variable name. The reason in this demo: the variable <code>rong</code> is <strong>captured</strong> by the lambda, so the compiler turns it into a <strong>synthetic parameter</strong> of the lambda method; and <strong>variable/parameter names survive in the <code>.class</code> file only when compiled with <code>-g</code></strong>. In ordinary code (no lambda) without <code>-g</code>, a local variable shows up as <code>&lt;local1&gt;</code>, <code>&lt;local4&gt;</code>… (the number is the local-variable slot index). Compile with <code>javac -g</code> and run the compiled class and you see the real name (Maven/Gradle builds use <code>-g</code> by default):</p>
<div class="out">D  rong == 0 -&gt; NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because "rong" is null</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Integer is "an int that can be null", so do not use it when you do not need it.</strong> An <code>Integer</code> field in an entity/DTO allows "no data" — but every reader must handle null. Rule: local variables, parameters and fields that always have a value → <code>int</code>/<code>long</code>/<code>double</code>; use a wrapper only when <strong>null has business meaning</strong> (a NULL column, an optional JSON field) and read it with <code>getOrDefault</code>, <code>Objects.requireNonNullElse(x, 0)</code> or <code>Optional</code> (see <a href="/courses/spring-boot/learn?lessonSlug=sb-2-2-optional">Spring Boot — 2.2 Optional and null safety</a>).</p></div>

<h3>5. The price of the "envelope": measuring allocated bytes</h3>
<p>A box is not free: every <code>Long</code>/<code>Integer</code> outside the cache is an object (sizes: lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-3-vung-nho-doi-tuong">1.3</a>). The program below sums 10 million numbers in four ways and asks the JVM <strong>how many bytes this thread allocated</strong> (using <code>com.sun.management.ThreadMXBean.getThreadAllocatedBytes</code>):</p>
<pre><code class="language-java">import java.lang.management.ManagementFactory;
import java.util.ArrayList;
import java.util.List;

class ChiPhiBoxing {
    static final com.sun.management.ThreadMXBean TM = (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();

    static long cap() {
        return TM.getThreadAllocatedBytes(Thread.currentThread().threadId());
    }

    static long tongNguyenThuy(int n) {
        long sum = 0L;
        for (int i = 0; i &lt; n; i++) sum += i;
        return sum;
    }

    static long tongBoxing(int n) {
        Long sum = 0L;
        for (int i = 0; i &lt; n; i++) sum += i;
        return sum;
    }

    static long tongList(int n) {
        List&lt;Integer&gt; ds = new ArrayList&lt;&gt;();
        for (int i = 0; i &lt; n; i++) ds.add(i);
        long s = 0;
        for (int v : ds) s += v;
        return s;
    }

    static long tongMang(int n) {
        int[] a = new int[n];
        for (int i = 0; i &lt; n; i++) a[i] = i;
        long s = 0;
        for (int v : a) s += v;
        return s;
    }

    static void do1(String ten, java.util.function.IntToLongFunction f, int n) {
        for (int k = 0; k &lt; 5; k++) f.applyAsLong(n);
        long b0 = cap(), t0 = System.nanoTime();
        long kq = f.applyAsLong(n);
        long t1 = System.nanoTime(), b1 = cap();
        System.out.println(String.format("%-14s ket qua %-12d cap phat %12d byte   %6d ms", ten, kq, b1 - b0, (t1 - t0) / 1_000_000));
    }

    public static void main(String[] args) {
        int n = 10_000_000;
        System.out.println("n = " + n);
        do1("long sum", ChiPhiBoxing::tongNguyenThuy, n);
        do1("Long sum", ChiPhiBoxing::tongBoxing, n);
        do1("int[]", ChiPhiBoxing::tongMang, n);
        do1("List&lt;Integer&gt;", ChiPhiBoxing::tongList, n);
    }
}</code></pre>
<p>Run in three JIT modes (measured on the authoring machine — JDK 21.0.9, macOS arm64, 10 cores; <strong>byte counts are stable, milliseconds are not</strong>, and your machine will differ):</p>
<pre><code class="language-bash">java -Xmx512m ChiPhiBoxing.java              # default (JIT on)
java -Xint -Xmx512m ChiPhiBoxing.java        # interpreter only, no JIT
java -XX:-DoEscapeAnalysis -Xmx512m ChiPhiBoxing.java   # escape analysis off</code></pre>
<div class="out">n = 10000000
long sum       ket qua 49999995000000 cap phat            0 byte        3 ms
Long sum       ket qua 49999995000000 cap phat    119999808 byte       19 ms
int[]          ket qua 49999995000000 cap phat     40000016 byte        9 ms
List&lt;Integer&gt;  ket qua 49999995000000 cap phat    326140440 byte      215 ms</div>
<div class="out">Long sum       ket qua 49999995000000 cap phat    239999616 byte      997 ms</div>
<div class="out">Long sum       ket qua 49999995000000 cap phat    239999616 byte       16 ms</div>
<ul>
<li><code>long sum</code> on primitives: <strong>0 bytes</strong> allocated.</li>
<li><code>Long sum</code>: with <strong>no JIT</strong> (<code>-Xint</code>) or <strong>escape analysis off</strong> it is 239,999,616 bytes ≈ <strong>24 bytes × 10 million iterations</strong> — a new <code>Long</code> per iteration (12-byte header + 8-byte value, rounded to 24). In the default mode only 119,999,808 bytes remain: the C2 compiler removed <strong>some</strong> of the intermediate boxes (escape analysis — lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-5-jit">1.5</a>). Do not count on it: it changes with JVM version and loop shape.</li>
<li><code>int[]</code>: 40,000,016 bytes = 16-byte array header + 4 × 10 million.</li>
<li><code>List&lt;Integer&gt;</code> with 10 million elements: 326,140,440 bytes, ≈ <strong>32.6 bytes per number</strong> — the 16-byte <code>Integer</code> object, a 4-byte reference slot in the <code>ArrayList</code> array, and the old arrays left behind at every growth (<code>ArrayList</code>: lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-1-arraylist-iterator">3.1</a>), against 4 bytes in an <code>int[]</code>. That is why large data stores (or a cache like this course's CTCache) measure the size per record before choosing a type.</li>
</ul>
<p>Practical rule: hot loops and large arrays use <code>int[]</code>/<code>long[]</code> or <code>IntStream</code>/<code>LongStream</code>; multi-threaded counters use <code>LongAdder</code>/<code>AtomicLong</code>; a <code>Map&lt;String, Integer&gt;</code> counting keywords or holding small numbers is fine, because of the cache and the data size. <strong>Measure before optimising</strong>.</p>

<h3>6. IEEE 754: 0.1 + 0.2 is not 0.3 — and that is not a Java bug</h3>
<p>Analogy: you want to write 1/3 on paper in decimal: 0.3333… — it never ends, so you must <strong>cut it off at some digit</strong> and accept a tiny error. The number 0.1 in <strong>binary</strong> is the same: 1/10 is an infinite repeating fraction (0.000110011001100…). A <code>double</code> has exactly 64 bits so it must cut, and <strong>every language that uses IEEE 754 — Java, JavaScript, Python, C — gives the same result</strong>.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1 bit</span><div class="lz-nbody"><div class="lz-ntitle">Sign</div><div class="lz-nsub">0 = positive, 1 = negative. For example −2.0 has this bit set to 1.</div></div></div>
<div class="lz-node"><span class="lz-badge">11 bits</span><div class="lz-nbody"><div class="lz-ntitle">Exponent</div><div class="lz-nsub">The power of 2, offset by 1023 (a "bias" so negative powers can be stored). 1.0 has exponent 01111111111 = 1023 → 2<sup>0</sup>.</div></div></div>
<div class="lz-node"><span class="lz-badge">52 bits</span><div class="lz-nbody"><div class="lz-ntitle">Fraction (mantissa)</div><div class="lz-nsub">The binary digits after the point of "1.xxxx". Value = (−1)<sup>sign</sup> × 1.fraction × 2<sup>(exponent−1023)</sup>. 52 bits ≈ 15–17 significant decimal digits.</div></div></div>
</div>
<p>Type these lines (the <code>bits</code> function uses <code>Double.doubleToLongBits</code> and prints binary, split into three parts):</p>
<pre><code class="language-java">    static String bits(double d) {
        long b = Double.doubleToLongBits(d);
        String s = String.format("%64s", Long.toBinaryString(b)).replace(' ', '0');
        return s.substring(0, 1) + " " + s.substring(1, 12) + " " + s.substring(12);
    }
…
        System.out.println("0.1 + 0.2          = " + (0.1 + 0.2));
        System.out.println("0.1 + 0.2 == 0.3   : " + (0.1 + 0.2 == 0.3));
        System.out.println("0.1f + 0.2f == 0.3f: " + (0.1f + 0.2f == 0.3f));
        System.out.println("1.1 * 3            = " + (1.1 * 3));
…
        double tong = 0;
        for (int i = 0; i &lt; 10; i++) tong += 0.1;
        System.out.println("0.1 cong 10 lan    = " + tong + "   == 1.0 : " + (tong == 1.0));
…
        System.out.println("1.0   " + bits(1.0));
        System.out.println("0.5   " + bits(0.5));
        System.out.println("0.1   " + bits(0.1));
        System.out.println("0.2   " + bits(0.2));
        System.out.println("0.3   " + bits(0.3));
        System.out.println("-2.0  " + bits(-2.0));
…
        System.out.println("new BigDecimal(0.1) = " + new BigDecimal(0.1));
        System.out.println("new BigDecimal(0.2) = " + new BigDecimal(0.2));
        System.out.println("new BigDecimal(0.3) = " + new BigDecimal(0.3));
        System.out.println("0.1 + 0.2 that su   = " + new BigDecimal(0.1 + 0.2));</code></pre>
<p>Run with <code>java Ieee754.java</code>, first part and bit layout:</p>
<div class="out">0.1 + 0.2          = 0.30000000000000004
0.1 + 0.2 == 0.3   : false
0.1f + 0.2f == 0.3f: true
1.1 * 3            = 3.3000000000000003
0.1 + 0.7          = 0.7999999999999999   (int)((0.1+0.7)*10) = 7
0.1 cong 10 lan    = 0.9999999999999999   == 1.0 : false
---- bo 64 bit: dau | mu (11) | phan thap phan (52) ----
1.0   0 01111111111 0000000000000000000000000000000000000000000000000000
0.5   0 01111111110 0000000000000000000000000000000000000000000000000000
0.1   0 01111111011 1001100110011001100110011001100110011001100110011010
0.2   0 01111111100 1001100110011001100110011001100110011001100110011010
0.3   0 01111111101 0011001100110011001100110011001100110011001100110011
-2.0  1 10000000000 0000000000000000000000000000000000000000000000000000</div>
<p>Look at the <code>0.1</code> line: the fraction is <code>1001 1001 1001 …</code> repeating and then cut off, the last bit rounded up to <code>…1010</code>. The <code>0.5</code> line is clean (all zeros) because 0.5 = 2<sup>−1</sup> is represented exactly. <strong>Only sums of powers of 2 (0.5; 0.25; 0.75…) are exact</strong>; most "nice" decimals are not. The value a <code>double</code> 0.1 <em>really</em> holds, printed with <code>new BigDecimal(double)</code> (no rounding):</p>
<div class="out">---- gia tri THAT cua double 0.1, 0.2, 0.3 ----
new BigDecimal(0.1) = 0.1000000000000000055511151231257827021181583404541015625
new BigDecimal(0.2) = 0.200000000000000011102230246251565404236316680908203125
new BigDecimal(0.3) = 0.299999999999999988897769753748434595763683319091796875
0.1 + 0.2 that su   = 0.3000000000000000444089209850062616169452667236328125</div>
<p>So <code>0.1</code> in the machine is 0.1000000000000000055…, <code>0.2</code> is 0.2000000000000000111…; added they give <strong>0.3000000000000000444…</strong>, while the <code>double</code> nearest 0.3 is 0.29999999999999998889…. The two differ by <strong>exactly one step (1 ulp)</strong> so <code>==</code> is false, and <code>Double.toString</code> prints the shortest string that still tells this number apart from its neighbours: <code>0.30000000000000004</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read "0.1" in the source</span><span class="lz-d">The compiler converts it to the nearest <code>double</code>: 0.1000000000000000055…</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Add two binary numbers</span><span class="lz-d">0.1000…055 + 0.2000…111 = 0.3000…166 (mathematically exact).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Round to the nearest double</span><span class="lz-d">The result must again fit the 64-bit grid → 0.3000000000000000444… (≠ the double of 0.3).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Print</span><span class="lz-d"><code>Double.toString</code> picks the shortest string that identifies this number: <code>0.30000000000000004</code>.</span></div>
</div>
<p>The rest of the floating-point family (later output of the same program):</p>
<div class="out">---- khoang cach giua hai so lien ke ----
Math.ulp(1.0)   = 2.220446049250313E-16
Math.ulp(1e6)   = 1.1641532182693481E-10
Math.ulp(1e16)  = 2.0
2^53 + 1 (long)    = 9007199254740993   sang double = 9007199254740992
(float) 16777217   = 16777216
---- gia tri dac biet ----
1 / 0.0 = Infinity   -1 / 0.0 = -Infinity   0.0 / 0.0 = NaN
NaN == NaN : false   Double.valueOf(NaN).equals(NaN) : true   isNaN : true
0.0 == -0.0 : true   Double.valueOf(0.0).equals(-0.0) : false   Double.compare(0.0, -0.0) = 1
HashSet&lt;Double&gt; them hai NaN -&gt; size 1
1 / 0 (int) -&gt; ArithmeticException: / by zero
(int) NaN = 0   (int) 1e20 = 2147483647   (long) -1e30 = -9223372036854775808
Double.MIN_VALUE = 4.9E-324   Double.MAX_VALUE + 1 == MAX : true
---- so sanh voi sai so ----
Math.abs(x - y) = 5.551115123125783E-17   &lt; 1e-9 : true
float 0.1f nhu double = 0.10000000149011612</div>
<ul>
<li><strong>The grid gets sparser as numbers grow</strong>: the gap between neighbours (<code>Math.ulp</code>) is 2.2 × 10<sup>−16</sup> at 1.0 but <strong>2.0 at 10<sup>16</sup></strong>. A whole number larger than 2<sup>53</sup> converted to <code>double</code> loses precision: 2<sup>53</sup> + 1 = 9007199254740993 becomes …992. With <code>float</code> (24-bit fraction) it happens from 16,777,217. This is why <strong>64-bit ids should not travel through <code>double</code></strong> (and why Node.js rounds a Snowflake id received as a number: see the Node output below).</li>
<li><strong><code>NaN</code> (not a number)</strong>: <code>NaN == NaN</code> is <code>false</code>, but <code>Double.valueOf(NaN).equals(NaN)</code> is <code>true</code> (so <code>HashSet</code> works: two <code>NaN</code>s give one element). To test: <code>Double.isNaN(x)</code>.</li>
<li><strong><code>-0.0</code></strong>: <code>0.0 == -0.0</code> is <code>true</code> but <code>equals</code> is <code>false</code> and <code>Double.compare(0.0, -0.0)</code> is 1 — two comparison rules, same consequence as <code>BigDecimal</code> in the next section.</li>
<li><strong>Floating-point division by 0 throws nothing</strong> (gives <code>Infinity</code>/<code>NaN</code>), while <code>int</code> division by 0 throws <code>ArithmeticException: / by zero</code>.</li>
<li><strong>Casting <code>double</code> → <code>int</code>/<code>long</code> "saturates"</strong>, it does not wrap: <code>(int) NaN = 0</code>, <code>(int) 1e20 = 2147483647</code>, <code>(long) -1e30 = Long.MIN_VALUE</code>.</li>
<li><strong>Comparing with a tolerance</strong>: <code>Math.abs(x - y) &lt; 1e-9</code> gives <code>true</code>. There is no tolerance that is "right for every case" — choose it by the size of your data (a relative tolerance when numbers are very large).</li>
</ul>
<p><strong>And <code>0.1f + 0.2f == 0.3f</code> giving <code>true</code>?</strong> Do not conclude that <code>float</code> is more accurate. <code>float</code> has only 24 significand bits, so it rounds <strong>more coarsely</strong> than <code>double</code> (53 bits): the sum 0.1f + 0.2f is rounded to exactly the same <code>float</code> as <code>0.3f</code>, i.e. the errors on the two sides happen to cancel. Change a few numbers and it is gone (<code>0.1f + 0.6f == 0.7f</code> gives <code>false</code>):</p>
<pre><code class="language-java">    public static void main(String[] args) {
        System.out.println("0.1f + 0.2f == 0.3f : " + (0.1f + 0.2f == 0.3f));
        System.out.println("0.1f + 0.6f == 0.7f : " + (0.1f + 0.6f == 0.7f));
        System.out.println("0.1 + 0.2 == 0.3    : " + (0.1 + 0.2 == 0.3));
    }</code></pre>
<div class="out">0.1f + 0.2f == 0.3f : true
0.1f + 0.6f == 0.7f : false
0.1 + 0.2 == 0.3    : false</div>
<p>Since <strong>JDK 17</strong> (JEP 306) all floating-point arithmetic follows the "strict" IEEE 754 semantics, so the <code>strictfp</code> keyword you may meet in Java 8 material has become redundant.</p>
<div class="callout ok"><p><strong>Compared with Node.js</strong> — run <code>09-node-so-sanh.js</code> (Node v26.8.1):</p>
<div class="out">0.1 + 0.2        = 0.30000000000000004
0.1 + 0.2 === 0.3: false
typeof 1, 1.5    = number number (chi co mot kieu so: double)
MAX_SAFE_INTEGER = 9007199254740991
2**53, 2**53 + 1 = 9007199254740992 9007199254740992
2**31 | 0        = -2147483648 (toan tu bit ep ve int32)
2147483647 + 1   = 2147483648 (khong tran, vi la double)
9007199254740993n + 2n = 9007199254740995n (BigInt, chinh xac)
0.1 * 3          = 0.30000000000000004  Number(0.1).toFixed(20) = 0.10000000000000000555
Object.is(NaN, NaN) = true  NaN === NaN = false
(1.005).toFixed(2) = 1.00
JSON.stringify({id: 9007199254740993}) = {"id":9007199254740992}</div>
<p>The same <code>0.30000000000000004</code>; <code>Number.MAX_SAFE_INTEGER</code> is 2<sup>53</sup> − 1 and <code>9007199254740993</code> goes through <code>JSON.parse</code> as …992 (a large id sent as a JSON number corrupts the data — Java's <code>long</code> holds it fine, so APIs often return the id as a <strong>string</strong> when the client is JavaScript). JS <code>BigInt</code> is close to Java's <code>BigInteger</code>; an exact decimal number JS does not have built in (Java has <code>BigDecimal</code>). One small detail: <code>(1.005).toFixed(2)</code> gives <code>1.00</code> — the money-rounding trap exists in both languages, and the next section fixes it.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — using double/float for money, or comparing floating-point numbers with ==.</strong> Adding 0.1 ten times gives <code>0.9999999999999999</code> (line 6 of the output), <code>1.1 * 3 = 3.3000000000000003</code>, and <code>(int) ((0.1 + 0.7) * 10)</code> gives <strong>7</strong> instead of 8. Each tiny step is off by 10<sup>−16</sup>, but <code>==</code>, <code>if (total == 100.0)</code>, an <code>int</code> cast or <code>Math.floor</code> turns that tiny error into a wrong decision. <code>double</code> suits science, graphics, statistics — places where relative error is acceptable; it does not suit account balances, invoices, exchange rates.</p></div>

<h3>7. BigDecimal: exact decimal numbers, and what they cost</h3>
<p><strong><code>BigDecimal</code></strong> (arbitrary-precision decimal number) stores a number as <strong>unscaled value × 10<sup>−scale</sup></strong>. The number 2.00 is <code>unscaledValue = 200</code>, <code>scale = 2</code>; the number 2.0 is 20 and 1. The two are <strong>equal mathematically but different in how they are written</strong> — like "2 tons" and "2,000 kg" on two different invoices. Look at the JDK 21 source (<code>BigDecimal.java</code>, fields at lines 331–371: <code>intVal</code> of type <code>BigInteger</code>, <code>scale</code>, and <code>intCompact</code> — a <code>long</code> copy for speed when the number is small):</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">unscaledValue (a big integer)</div><div class="lz-nsub">"2.00" → 200; "2.0" → 20; "19.99" → 1999. Kept in <code>intCompact</code> (<code>long</code>) when it fits, otherwise in <code>intVal</code> (<code>BigInteger</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">scale (digits after the point)</div><div class="lz-nsub">"2.00" → 2; "2.0" → 1; "1e3" → −3 (the exponent may be negative).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Value = unscaledValue × 10<sup>−scale</sup></div><div class="lz-nsub">Immutable: <code>a.add(b)</code> returns a <strong>new</strong> object, <code>a</code> does not change — writing <code>a.add(b);</code> without assigning loses the result.</div></div></div>
</div>
<p>And here are the real <code>equals</code>, <code>hashCode</code>, <code>compareTo</code> of JDK 21:</p>
<pre><code class="language-java">    public boolean equals(Object x) {
        if (!(x instanceof BigDecimal xDec))
            return false;
        if (x == this)
            return true;
        if (scale != xDec.scale)
            return false;
        long s = this.intCompact;
        long xs = xDec.intCompact;
        if (s != INFLATED) {
            if (xs == INFLATED)
                xs = compactValFor(xDec.intVal);
            return xs == s;
        } else if (xs != INFLATED)
            return xs == compactValFor(this.intVal);
…
    public int hashCode() {
        if (intCompact != INFLATED) {
            long val2 = (intCompact &lt; 0)? -intCompact : intCompact;
            int temp = (int)( ((int)(val2 &gt;&gt;&gt; 32)) * 31  +
                              (val2 &amp; LONG_MASK));
            return 31*((intCompact &lt; 0) ?-temp:temp) + scale;
        } else
            return 31*intVal.hashCode() + scale;
    }
…
    public int compareTo(BigDecimal val) {
        // Quick path for equal scale and non-inflated case.
        if (scale == val.scale) {
            long xs = intCompact;
            long ys = val.intCompact;
            if (xs != INFLATED &amp;&amp; ys != INFLATED)
                return xs != ys ? ((xs &gt; ys) ? 1 : -1) : 0;
        }</code></pre>
<p>Notes on the names in the code above: <code>intCompact</code> is the unscaled value when it <strong>fits in a <code>long</code></strong> (the fast path). If the number is too large for a <code>long</code>, then <code>intCompact == INFLATED</code> (<code>INFLATED</code> is a marker value equal to <code>Long.MIN_VALUE</code>), meaning "do not read <code>intCompact</code>; the data is in <code>intVal</code> (a <code>BigInteger</code>)". <code>compactValFor(intVal)</code> converts the <code>BigInteger</code> to a <code>long</code> if it fits (otherwise returns <code>INFLATED</code>) so it can be compared with the other number; <code>LONG_MASK</code> (<code>0xffffffffL</code>) takes the low 32 bits of a <code>long</code> as an unsigned number when mixing into the hash.</p>
<p>Two things to read from the code: <code>equals</code> contains <code>if (scale != xDec.scale) return false;</code> — <strong>a different scale means different</strong>; and <code>hashCode</code> contains <code>+ scale</code>. <code>compareTo</code> compares the <strong>mathematical value</strong> (after aligning scales, in the part below the method). The <code>Comparable</code> contract explicitly allows <code>compareTo</code> to be inconsistent with <code>equals</code> — <code>BigDecimal</code> is the Javadoc's own example. Try it (<code>java TienBac.java</code>):</p>
<pre><code class="language-java">        System.out.println("---- ba cach tao 0.1 ----");
        System.out.println("new BigDecimal(0.1)      = " + new BigDecimal(0.1));
        System.out.println("BigDecimal.valueOf(0.1)  = " + BigDecimal.valueOf(0.1));
        System.out.println("new BigDecimal(&#92;"0.1&#92;")    = " + new BigDecimal("0.1"));
        BigDecimal t = new BigDecimal("0.1").add(new BigDecimal("0.2"));
        System.out.println("&#92;"0.1&#92;" + &#92;"0.2&#92;" == &#92;"0.3&#92;" : " + t.equals(new BigDecimal("0.3")));
        System.out.println("---- equals khac compareTo ----");
        BigDecimal a = new BigDecimal("2.0"), b = new BigDecimal("2.00");
        System.out.println("scale 2.0 = " + a.scale() + ", unscaledValue = " + a.unscaledValue() + "   |   scale 2.00 = " + b.scale() + ", unscaledValue = " + b.unscaledValue());
        System.out.println("equals    : " + a.equals(b));
        System.out.println("compareTo : " + a.compareTo(b));
        System.out.println("hashCode  : " + a.hashCode() + " vs " + b.hashCode());
        Set&lt;BigDecimal&gt; hs = new HashSet&lt;&gt;(java.util.List.of(a));
        System.out.println("HashSet chua 2.0, contains(2.00) : " + hs.contains(b));
        Set&lt;BigDecimal&gt; ts = new TreeSet&lt;&gt;(java.util.List.of(a));
        System.out.println("TreeSet chua 2.0, contains(2.00) : " + ts.contains(b));
        ts.add(b);
        System.out.println("TreeSet them 2.00 -&gt; size " + ts.size() + "   |   HashSet them 2.00 -&gt; size " + addSize(hs, b));
        Map&lt;BigDecimal, String&gt; m = new HashMap&lt;&gt;();
        m.put(new BigDecimal("1.5"), "mot ruoi");
        System.out.println("HashMap.get(1.50) = " + m.get(new BigDecimal("1.50")));
        System.out.println("stripTrailingZeros: 2.00 -&gt; " + b.stripTrailingZeros() + "   equals 2 : " + b.stripTrailingZeros().equals(new BigDecimal("2")));
        BigDecimal tram = new BigDecimal("100");
        System.out.println("100.stripTrailingZeros() = " + tram.stripTrailingZeros() + "   toPlainString = " + tram.stripTrailingZeros().toPlainString());</code></pre>
<div class="out">---- ba cach tao 0.1 ----
new BigDecimal(0.1)      = 0.1000000000000000055511151231257827021181583404541015625
BigDecimal.valueOf(0.1)  = 0.1
new BigDecimal("0.1")    = 0.1
"0.1" + "0.2" == "0.3" : true
---- equals khac compareTo ----
scale 2.0 = 1, unscaledValue = 20   |   scale 2.00 = 2, unscaledValue = 200
equals    : false
compareTo : 0
hashCode  : 621 vs 6202
HashSet chua 2.0, contains(2.00) : false
TreeSet chua 2.0, contains(2.00) : true
TreeSet them 2.00 -&gt; size 1   |   HashSet them 2.00 -&gt; size 2
HashMap.get(1.50) = null
stripTrailingZeros: 2.00 -&gt; 2   equals 2 : true
100.stripTrailingZeros() = 1E+2   toPlainString = 100</div>
<ul>
<li><strong>Three ways to create 0.1</strong>: <code>new BigDecimal(0.1)</code> takes the <strong>true value</strong> of the <code>double</code> (0.1000000000000000055…) — not what you want. <code>BigDecimal.valueOf(0.1)</code> goes through <code>Double.toString</code> and gives "0.1" (JDK: <code>new BigDecimal(Double.toString(val))</code>). <code>new BigDecimal("0.1")</code> is exact. <strong>Always create from a string</strong> (taken from JSON, an input box, a DB column), or <code>valueOf(long)</code>, or <code>valueOf(double)</code> when you are forced to accept a <code>double</code>.</li>
<li><strong><code>equals</code> false, <code>compareTo</code> zero</strong> for 2.0 and 2.00; <code>hashCode</code> 621 versus 6202. Chain reaction: <strong><code>HashSet</code>/<code>HashMap</code> cannot find the key</strong> (<code>contains(2.00)</code> false, <code>get(1.50)</code> returns <code>null</code> although key 1.5 is there) because both <code>hashCode</code> and <code>equals</code> differ; <strong><code>TreeSet</code>/<code>TreeMap</code> treat them as one</strong> (they use only <code>compareTo</code>): adding 2.00 to a set that has 2.0 stays at size 1, while <code>HashSet</code> grows to size 2. Same data type, two structures, two answers — the source of the "orders vanish when grouped by price" bug (continued in lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-3-hop-dong-doi-tuong">2.3</a> on <code>compareTo</code> consistent with <code>equals</code>).</li>
<li><strong>Normalise</strong> with <code>stripTrailingZeros()</code> (2.00 → 2, and then <code>equals</code> returns <code>true</code>) — but <code>100.stripTrailingZeros()</code> gives <code>1E+2</code> (negative scale). For screens/JSON use <code>toPlainString()</code> = <code>100</code>. A <code>BigDecimal</code> map key should be normalised (same scale) before <code>put</code>/<code>get</code>.</li>
</ul>
<h4>Rounding money: <code>setScale</code> and <code>RoundingMode</code></h4>
<p>If you cut digits you must <strong>say how to cut</strong>. <code>RoundingMode</code> has eight modes; five are common, shown on negative numbers too (real output):</p>
<div class="out">---- lam tron ve so nguyen (scale 0) ----
gia tri HALF_UP  HALF_EVEN  DOWN   CEILING  FLOOR 
2.5     3        2          2      3        2     
3.5     4        4          3      4        3     
-2.5    -3       -2         -2     -2       -3    
-3.5    -4       -4         -3     -3       -4    
2.4     2        2          2      3        2     
---- lam tron ve 2 chu so thap phan ----
1.005  HALF_UP 1.01  HALF_EVEN 1.00  | double: Math.round(x*100)/100.0 = 1.0, %.2f = 1.01
1.015  HALF_UP 1.02  HALF_EVEN 1.02  | double: Math.round(x*100)/100.0 = 1.01, %.2f = 1.02
1.025  HALF_UP 1.03  HALF_EVEN 1.02  | double: Math.round(x*100)/100.0 = 1.02, %.2f = 1.03
2.675  HALF_UP 2.68  HALF_EVEN 2.68  | double: Math.round(x*100)/100.0 = 2.68, %.2f = 2.68</div>
<ul>
<li><strong>HALF_UP</strong> ("school rounding"): .5 goes away from zero: 2.5 → 3 and −2.5 → −3. <strong>HALF_EVEN</strong> ("banker's rounding"): .5 goes to the nearest even digit: 2.5 → 2, 3.5 → 4 — when adding many numbers the error does not pile up on one side. The two modes differ exactly on the .5 case — the product's <strong>accounting rule or contract</strong> chooses the mode, not the programmer's feeling.</li>
<li><strong>DOWN</strong> cuts toward 0; <strong>CEILING</strong> rounds toward +∞; <strong>FLOOR</strong> toward −∞ (differs from DOWN for negatives: −2.5 DOWN → −2 but FLOOR → −3).</li>
<li>Versus <code>double</code>: <code>1.005</code> HALF_UP with <code>BigDecimal</code> gives <strong>1.01</strong>, while <code>Math.round(1.005 * 100) / 100.0</code> gives <strong>1.0</strong> — because the <code>double</code> 1.005 is really 1.00499999999999989…; <code>String.format("%.2f", 1.005)</code> gives 1.01 again (that result depends on how <code>Formatter</code> works, not something to rely on — the first two columns show one number, two ways of rounding, two answers). With <code>BigDecimal</code> and an explicit <code>RoundingMode</code> the result does not depend on luck.</li>
</ul>
<p>Division and allocation — the rest of the output:</p>
<div class="out">setScale(1) khong chi che do: Rounding necessary
---- chia ----
1 / 3 khong chi cach lam tron: Non-terminating decimal expansion; no exact representable decimal result.
1 / 3, 5 chu so thap phan   = 0.33333
1 / 3, MathContext(5)       = 0.33333
1 / 8 (chia het)            = 0.125
---- hoa don: VND (khong le) va USD (2 le) ----
VAT 8% cua 19990      = 1599.20 (scale 2)  -&gt; setScale(0, HALF_UP) = 1599
3 x 19.99 x 8.25%   = 4.947525  -&gt; 4.95
chia 100.00 cho 3 nguoi: moi nguoi 33.33, du 0.01 (phai co noi nhan so du)
---- tien bang long don vi nho nhat ----
1999 xu x 3 = 5997 xu = 59.97
---- gioi han cua BigDecimal ----
BigDecimal("1e3") = 1E+3   toPlainString = 1000   scale = -3</div>
<ul>
<li><code>setScale(1)</code> without a mode when rounding is needed → <code>ArithmeticException: Rounding necessary</code>. <code>1 / 3</code> without a rounding rule → <code>ArithmeticException: Non-terminating decimal expansion</code> (an endless decimal) — both are <strong>deliberate</strong>: Java refuses to "guess" rounding. For money write <code>divide(x, scale, RoundingMode)</code>; for scientific work use <code>divide(x, new MathContext(5))</code> (5 <em>significant digits</em>).</li>
<li>8% VAT on 19,990 dong is 1599.20 → <code>setScale(0, HALF_UP)</code> = 1599 (dong has no fractional part). USD invoice: 3 × 19.99 × 8.25% = 4.947525 → <strong>4.95</strong>. Round <strong>once at the end</strong> of each line or invoice according to the business rule; do not round in the middle and then add.</li>
<li><strong>Splitting 100.00 among 3 people</strong>: 33.33 each, <strong>remainder 0.01</strong>. The parts must add up to exactly the original total — you need a rule for who gets the remainder (first person, last person…). This is the "allocation" problem of money software; skip it and the books drift by one cent at a time.</li>
<li><strong>The third way</strong>: store money in a <code>long</code> in the <strong>smallest unit</strong> (cents, or dong for VND): <code>1999 × 3 = 5997</code> cents, printed as 59.97. Very fast, no error, easy to store in a <code>BIGINT</code> column; good when you only add/subtract/multiply whole numbers. Money with percentage tax, exchange rates, interest → <code>BigDecimal</code> (and a <code>NUMERIC(p, s)</code> column in the database — see the <a href="/courses/postgresql">PostgreSQL course</a>).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — BigDecimal has four ways to "shoot your own foot".</strong> (1) <code>new BigDecimal(0.1)</code> — takes a <code>double</code> that is already wrong; use a string. (2) <code>a.equals(b)</code> to compare amounts — 2.0 ≠ 2.00; use <code>a.compareTo(b) == 0</code>. (3) <code>divide</code> without a scale/rounding — blows up with <code>ArithmeticException</code> in production when the result is an endless decimal. (4) <code>BigDecimal</code> is immutable: <code>total.add(x);</code> without assigning leaves <code>total</code> unchanged. One more: a <code>BigDecimal</code> as a <code>HashMap</code> key must have its scale normalised (<code>setScale(2, …)</code>) first.</p></div>

<h3>How companies do it</h3>
<ul>
<li><strong>Code review</strong>: catch (a) <code>==</code> between wrappers/<code>Long</code> ids; (b) <code>double</code>/<code>float</code> for money, prices, exchange rates; (c) <code>int</code> for VND totals, ids, time in milliseconds; (d) <code>new BigDecimal(double)</code>; (e) <code>equals</code> to compare money; (f) a narrowing cast <code>(int) someLong</code> with no check. Static-analysis tools (SpotBugs, SonarQube, Error Prone — depending on what the team installs) often have rules for some of these patterns; do not rely on them alone.</li>
<li><strong>Data model</strong>: a money column is <code>NUMERIC(p, s)</code>, the entity field is <code>BigDecimal</code> with <code>precision</code>/<code>scale</code> declared; the rounding rule is written in the business document and <strong>lives in exactly one class</strong> (for example <code>Money</code>), not scattered <code>setScale</code> calls. In DTOs use <code>Integer</code>/<code>Long</code> only for fields that are truly nullable.</li>
<li><strong>JSON and APIs</strong>: numbers larger than 2<sup>53</sup> (Snowflake ids, very large balances) are returned as strings for JavaScript clients; money should travel through the API as a string or in the smallest unit, together with a currency code.</li>
<li><strong>Compiler flags</strong>: turn on <code>-Xlint:all</code> (and <code>-g</code>) in the build to see the <code>new Integer</code> and <code>synchronized</code>-on-value-based warnings and to get variable names in helpful NPEs.</li>
<li><strong>Testing</strong>: test money at boundary values: <code>0</code>, <code>-1</code>, numbers with three decimals ending exactly in .5, <code>Integer.MAX_VALUE</code>/<code>Long.MAX_VALUE</code>, and 127/128 when you need to touch the cache.</li>
</ul>
<div class="note-ct"><p><strong>Link to the course project CTCache:</strong> the cache server will store the expiry time (TTL) as a <code>long</code> in milliseconds (not <code>int</code> — you saw why in section 2) and the <code>hit/miss</code> counters in a <code>LongAdder</code>. Keys/values are immutable types; if you allow <code>BigDecimal</code> keys you must normalise the scale — the chapter 2 project milestone (lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-4-lab">2.4</a>) will ask for exactly that.</p></div>

<h3>What the interviewer will ask</h3>
<p><strong>1. (Fresher)</strong> "<code>Integer a = 127, b = 127; Integer c = 128, d = 128;</code> — what do <code>a == b</code> and <code>c == d</code> give? Why?"</p>
<p><em>Model answer:</em> <code>a == b</code> is true, <code>c == d</code> is false. Autoboxing calls <code>Integer.valueOf</code>, which returns a ready-made object from <code>IntegerCache</code> for −128…127 and creates a new object outside that range; <code>==</code> on two references compares addresses. <em>Follow-up "why":</em> "Can the cache range change, and who requires −128…127?" → JLS §5.1.7 only guarantees this range for <code>Integer</code>/<code>Short</code>/<code>Byte</code>/<code>Character</code>/<code>Boolean</code> (for constant values); the <code>Long</code> cache is JDK behaviour, do not depend on it; the upper bound of <code>Integer</code> can be changed with <code>-XX:AutoBoxCacheMax</code> (property <code>java.lang.Integer.IntegerCache.high</code>), the lower bound is fixed; code must not depend on it. <em>Common mistake:</em> answering "because Integer is a constant so it is cached" or "128 compares values so it is true"; or not knowing the fix (<code>equals</code>).</p>
<p><strong>2. (1–2 years)</strong> "Why is <code>0.1 + 0.2 != 0.3</code>? What do you use to compute money?"</p>
<p><em>Model answer:</em> <code>double</code> follows binary IEEE 754; 0.1 and 0.2 have no finite binary representation so each is cut, and the sum is 1 ulp away from 0.3. For money use <code>BigDecimal</code> created from a string + <code>setScale</code> with an explicit <code>RoundingMode</code>, or a <code>long</code> in the smallest unit. <em>Follow-up:</em> "How does <code>BigDecimal.valueOf(0.1)</code> differ from <code>new BigDecimal(0.1)</code>?" → the first goes through <code>Double.toString</code> and gives "0.1"; the second takes the true binary value 0.1000000000000000055…. <em>Common mistake:</em> saying "use float to be more exact" or "rounding to 2 digits fixes everything".</p>
<p><strong>3. (1–2 years)</strong> "<code>int count = map.get(key);</code> works on your machine and throws an NPE in production. Why? How do you fix it?"</p>
<p><em>Model answer:</em> <code>Map.get</code> returns a null <code>Integer</code> when the key is missing; assigning it to an <code>int</code> calls <code>intValue()</code> on null. Fix with <code>getOrDefault</code>, <code>merge</code>, or an explicit null check. <em>Follow-up:</em> "How do <code>flag ? 1 : null</code> and <code>flag ? 1 : boxedNull</code> differ?" → the type of the conditional operator per JLS §15.25: <code>int</code> with <code>Integer</code> gives <code>int</code>, so it unboxes. <em>Common mistake:</em> catching <code>NullPointerException</code> instead of fixing the root; forgetting that the helpful NPE message (JDK 14+) names the exact null expression.</p>
<p><strong>4. (3–4 years)</strong> "<code>new BigDecimal("2.0").equals(new BigDecimal("2.00"))</code> — what is the result? What follows for HashMap and TreeMap?"</p>
<p><em>Model answer:</em> false because <code>equals</code> compares the <code>scale</code> too; <code>compareTo</code> returns 0. <code>HashMap</code>/<code>HashSet</code> use <code>hashCode</code> + <code>equals</code> so they see two different keys; <code>TreeMap</code>/<code>TreeSet</code> use <code>compareTo</code> so they see one key — two structures, two answers. Handling: normalise the scale or <code>stripTrailingZeros</code> before using it as a key, or compare with <code>compareTo</code>. <em>Follow-up:</em> "Why did the JDK not make <code>equals</code> treat them as equal?" → because 2.0 and 2.00 carry a <strong>different precision</strong> (two significant digits versus three), so the Javadoc treats them as two different values — <code>BigDecimal</code> is "a value together with its precision". Changing <code>equals</code> now would break backward compatibility with running code (<code>HashMap</code> keys, stored comparison results). Comparing by mathematical value is already provided by <code>compareTo</code>. <em>Common mistake:</em> not knowing that <code>stripTrailingZeros</code> gives <code>1E+2</code> for 100 and forgetting <code>toPlainString</code>.</p>
<p><strong>5. (3–4 years)</strong> "Why does <code>Math.abs(Integer.MIN_VALUE)</code> return a negative number? Where in real code can you get hit?"</p>
<p><em>Model answer:</em> two's complement has one more negative number than positive (−2<sup>31</sup> has no +2<sup>31</sup> counterpart in 32 bits), so negating it overflows back to itself. You get hit with <code>Math.abs(hash) % n</code> to pick a shard/bucket, or <code>Math.abs(random.nextInt())</code>; fix with <code>Math.floorMod</code> or <code>Math.absExact</code> (throws). <em>Follow-up:</em> "What is wrong with <code>(lo + hi) / 2</code>? Why does <code>&gt;&gt;&gt; 1</code> cure it?" → the sum overflows to a negative; <code>&gt;&gt;&gt;</code> treats the 32 bits as unsigned so 3.5 billion halves to 1.75 billion. <em>Common mistake:</em> thinking only <code>abs</code> is a problem and not realising that all <code>int</code> multiplication/addition overflows silently.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Type file <code>HoaDon.java</code> (or take <code>10-thuc-hanh-hoa-don.java</code> from the lesson's run folder) — an invoice program with <strong>four deliberate bugs</strong>. Run <code>java HoaDon.java</code> and compare with the buggy output.</li>
<li>Fix bug A (<code>cungSoLuong</code> compares Integers with <code>==</code>) so 500 and 500 give <code>true</code>.</li>
<li>Fix bug B: the total of 0.10 + 0.20 + 0.30 must print <code>0.60</code> — use <code>BigDecimal</code> created from strings (change the input array to <code>String[]</code>).</li>
<li>Fix bug C: <code>tongXu("but", 1_200_000)</code> must give <code>2398800000</code> (switch to <code>long</code>) and use <code>Math.multiplyExact</code> so other overflows throw instead of staying silent.</li>
<li>Fix bug D: an item missing from the price table throws <code>IllegalArgumentException("mon khong co: tui")</code> instead of an NPE.</li>
</ol>
<p><strong>Done when:</strong> the output shows <code>A … true</code> for both lines, line B prints <code>0.60</code>, line C prints <code>2398800000 xu</code>, line D prints the <code>IllegalArgumentException</code> message; and you can explain each bug in one sentence that points to JDK source or bytecode.</p></div>
<p>Output of the <strong>unfixed</strong> version to compare against:</p>
<div class="out">A  cungSoLuong(100, 100) = true
A  cungSoLuong(500, 500) = false
B  tong 3 mon 0.10 + 0.20 + 0.30 = 0.6000000000000001
C  100000 but = 199900000 xu
C  1200000 but = -1896167296 xu
D  NPE: Cannot invoke "java.lang.Integer.intValue()" because the return value of "java.util.Map.get(Object)" is null</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">primitive type</span><span class="v">A number/character/logical type that stores the value directly; not an object, can never be null.</span></div>
<div class="kv"><span class="k">wrapper class</span><span class="v">The object class matching a primitive (<code>Integer</code> for <code>int</code>…); can be null.</span></div>
<div class="kv"><span class="k">autoboxing / unboxing</span><span class="v">The compiler inserts <code>valueOf</code> / <code>intValue</code> to convert between a primitive and its wrapper.</span></div>
<div class="kv"><span class="k">IntegerCache</span><span class="v">An array of 256 <code>Integer</code> objects from −128 to 127 shared by the whole JVM; the upper bound is adjustable.</span></div>
<div class="kv"><span class="k">overflow</span><span class="v">A result beyond the type's range; for Java integers only the low bits are kept and no error is raised.</span></div>
<div class="kv"><span class="k">two's complement</span><span class="v">How signed integers are represented; the negative range has one more value than the positive range.</span></div>
<div class="kv"><span class="k">IEEE 754</span><span class="v">The binary floating-point standard: 1 sign bit, an exponent, a fraction; <code>double</code> = 64 bits.</span></div>
<div class="kv"><span class="k">ulp (unit in the last place)</span><span class="v">The gap between a <code>double</code> and its neighbour; it grows as numbers grow.</span></div>
<div class="kv"><span class="k">NaN (not a number)</span><span class="v">A special <code>double</code>/<code>float</code> value; <code>NaN == NaN</code> is false, <code>equals</code> is true.</span></div>
<div class="kv"><span class="k">scale / unscaled value</span><span class="v">The two fields of <code>BigDecimal</code>: number = unscaled × 10<sup>−scale</sup>; <code>equals</code> compares both.</span></div>
<div class="kv"><span class="k">RoundingMode</span><span class="v">The rule for cutting digits: HALF_UP, HALF_EVEN, DOWN, CEILING, FLOOR…</span></div>
<div class="kv"><span class="k">helpful NullPointerException</span><span class="v">An NPE message that names the null variable/call (JEP 358, JDK 14).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Java integers overflow <strong>silently</strong> (MAX + 1 = MIN, <code>Math.abs(MIN_VALUE)</code> is negative, narrowing casts cut bits); use <code>long</code> and <code>Math.xxxExact</code> for money, counting, time.</li>
<li>Autoboxing is a <code>Integer.valueOf</code>/<code>intValue</code> call inserted by the compiler; <code>IntegerCache</code> holds only −128…127 (upper bound adjustable), so <code>==</code> on wrappers is a trap — use <code>equals</code>.</li>
<li>Unboxing a null wrapper throws an NPE in many hidden places (<code>Map.get</code>, <code>? :</code>, <code>switch</code>, for-each); read the helpful NPE and use <code>getOrDefault</code>/<code>Objects.equals</code>.</li>
<li><code>double</code> is 64-bit binary IEEE 754: 0.1 is inexact, the grid gets sparser with size, <code>NaN</code> and <code>-0.0</code> have their own comparison rules — never use it for money, compare with a tolerance.</li>
<li><code>BigDecimal</code> = unscaled × 10<sup>−scale</sup>: create from a string, <code>equals</code> compares the scale while <code>compareTo</code> compares the value, so <code>HashMap</code> and <code>TreeMap</code> give different answers; always round with a <code>RoundingMode</code>.</li>
<li>Money: <code>BigDecimal</code> + <code>NUMERIC</code>, or a <code>long</code> in the smallest unit; the rounding and remainder-allocation rules are decided by the business and live in one place only.</li>
</ul>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JLS chapter 5 — Conversions and Contexts</span><span class="lc-sub">The specification of boxing (§5.1.7), unboxing (§5.1.8) and narrowing (§5.1.3) — the source of every "why" in this lesson.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JLS chapter 4 — Types, Values, and Variables</span><span class="lc-sub">The ranges of the primitive types (§4.2) and the rules for floating-point values.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">BigDecimal Javadoc (Java 21)</span><span class="lc-sub">Read the class description: scale, <code>equals</code> compares the scale, <code>compareTo</code> is inconsistent with <code>equals</code>.</span></span>
</a>
<a class="link-card" href="https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/lang/Integer.java" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Integer.java in OpenJDK</span><span class="lc-sub">Find the <code>IntegerCache</code> class and the <code>valueOf(int)</code> method and read them yourself.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/358" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">JEP 358 — Helpful NullPointerExceptions</span><span class="lc-sub">Why an NPE message can say which variable is null.</span></span>
</a>
<a class="link-card" href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-2-string-ben-trong">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson 2.2 — String from the inside</span><span class="lc-sub">Another "almost primitive" type with its own pool and cache.</span></span>
</a>

</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.1 · Kiểu nguyên thuỷ và lớp bao</span>
<h2>Kiểu số trong Java có "mặt ngoài" dễ tính và "mặt trong" khắt khe: tràn số không báo lỗi, Integer chỉ được cache từ −128 đến 127, 0.1 + 0.2 khác 0.3, và BigDecimal 2.0 không equals 2.00</h2>
<p class="lead">Ở PRO192 bạn đã biết <code>int</code> là số nguyên và <code>Integer</code> là "lớp bao" của nó. Bài này đi xuống tầng dưới: <strong>máy làm gì khi số vượt khỏi phạm vi</strong> (không báo lỗi!), <strong>vì sao <code>==</code> trên hai <code>Integer</code> lúc đúng lúc sai</strong> (đọc thẳng mã nguồn <code>IntegerCache</code> của JDK), <strong>NullPointerException đến từ đâu khi code không hề có dấu chấm</strong>, <strong>bên trong một số <code>double</code> thật sự là gì</strong>, và <strong>dùng BigDecimal cho tiền thế nào cho đúng</strong>. Mọi con số và dòng output dưới đây ra từ chương trình đã chạy thật — bạn gõ lại được hết.</p>

<h3>Học xong bài này bạn làm được gì</h3>
<ul>
<li>Nói chính xác <code>byte/short/char/int/long</code> chứa được dải nào, và <strong>dự đoán trước kết quả</strong> khi phép tính tràn (kể cả <code>Math.abs(Integer.MIN_VALUE)</code>, <code>(byte) 200</code>, <code>(lo + hi) / 2</code>).</li>
<li>Dùng <code>Math.addExact</code>/<code>multiplyExact</code>/<code>toIntExact</code> để biến tràn số im lặng thành lỗi ồn ào.</li>
<li>Mở <code>javap -c</code> thấy trình biên dịch tự chèn <code>Integer.valueOf</code> và <code>intValue</code>; đọc <code>IntegerCache</code> trong mã JDK 21 và giải thích <code>127 == 127</code> đúng nhưng <code>128 == 128</code> sai.</li>
<li>Chỉ ra những chỗ <strong>ẩn</strong> unboxing ném NPE (kể cả toán tử <code>? :</code>, <code>switch</code>, vòng <code>for-each</code>) và đọc thông báo "helpful NPE" để tìm đúng biến null.</li>
<li>Giải thích <code>0.1 + 0.2 = 0.30000000000000004</code> bằng 64 bit của <code>double</code>, biết <code>NaN</code>, <code>-0.0</code>, <code>Infinity</code> hành xử ra sao khi so sánh.</li>
<li>Viết đoạn tính tiền/VAT bằng <code>BigDecimal</code> (tạo từ chuỗi, <code>setScale</code> + <code>RoundingMode</code> rõ ràng), biết vì sao <code>equals</code> khác <code>compareTo</code> và nó làm <code>HashMap</code>/<code>HashSet</code> "mất" khoá.</li>
</ul>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-slide-pro5-1">PRO192 — 1.E Numbers and Strings: lớp bao, Math, tự đóng/mở hộp</a> (mỗi kiểu nguyên thuỷ có một lớp bao; Java tự chuyển qua lại — autoboxing/unboxing) và <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs4-on">PRO192 — CS.4 bài tập hợp đồng đối tượng</a> (làm tròn VAT, "không dùng <code>double</code> cho tiền", "không <code>==</code> trên wrapper"). Bài này <strong>không nhắc lại</strong> các câu quy tắc đó; nó cho bạn thấy <strong>vì sao</strong> bằng bytecode, mã nguồn JDK và output chạy thật.</p></div>

<h3>1. Bức tranh: tám kiểu nguyên thuỷ, tám "phong bì"</h3>
<p>Liên tưởng: <strong>kiểu nguyên thuỷ (primitive type)</strong> là <strong>tờ tiền mặt trong ví</strong> — nằm ngay trong tay, dùng liền. <strong>Lớp bao (wrapper class)</strong> là <strong>tờ tiền được bỏ vào một phong bì có ghi tên</strong> — phải đi tới chỗ cất phong bì (heap), mở phong bì mới lấy được tiền, và <strong>phong bì có thể rỗng (<code>null</code>)</strong>. Cần phong bì khi bạn muốn đưa số vào <code>List</code>, <code>Map</code>, generics (chúng chỉ nhận đối tượng), hoặc muốn biểu diễn "chưa có giá trị".</p>
<table>
<thead><tr><th>Kiểu</th><th>Số bit</th><th>Phạm vi</th><th>Lớp bao</th><th>Đối tượng được cache</th></tr></thead>
<tbody>
<tr><td><code>byte</code></td><td>8</td><td>−128 … 127</td><td><code>Byte</code></td><td>cả 256 giá trị</td></tr>
<tr><td><code>short</code></td><td>16</td><td>−32.768 … 32.767</td><td><code>Short</code></td><td>−128 … 127</td></tr>
<tr><td><code>char</code></td><td>16 (không dấu)</td><td>0 … 65.535</td><td><code>Character</code></td><td>0 … 127</td></tr>
<tr><td><code>int</code></td><td>32</td><td>−2.147.483.648 … 2.147.483.647</td><td><code>Integer</code></td><td>−128 … 127 (chỉnh được cận trên)</td></tr>
<tr><td><code>long</code></td><td>64</td><td>≈ ±9,22 × 10<sup>18</sup></td><td><code>Long</code></td><td>−128 … 127</td></tr>
<tr><td><code>float</code></td><td>32</td><td>số thực IEEE 754 đơn</td><td><code>Float</code></td><td>không cache</td></tr>
<tr><td><code>double</code></td><td>64</td><td>số thực IEEE 754 kép</td><td><code>Double</code></td><td>không cache</td></tr>
<tr><td><code>boolean</code></td><td>(JVM không quy định)</td><td><code>true</code>/<code>false</code></td><td><code>Boolean</code></td><td>chỉ hai đối tượng <code>TRUE</code>, <code>FALSE</code></td></tr>
</tbody>
</table>
<p>Cột cuối bạn sẽ <strong>tự kiểm chứng bằng chương trình</strong> ở mục 3 (không cần tin bảng này). Cột "Số bit" của số nguyên là hằng cố định của ngôn ngữ (JLS §4.2) — khác C/C++, nơi <code>int</code> có thể thay đổi theo máy. Hai điều khác biệt cần nhớ về chỗ chứa: một biến <code>int</code> cục bộ nằm thẳng trong khung ngăn xếp (4 byte, bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-3-vung-nho-doi-tuong">1.3</a>); một biến <code>Integer</code> chỉ chứa <strong>tham chiếu</strong> tới một đối tượng 16 byte trên heap. Lưu ý: JLS chỉ bảo đảm cho Integer/Short/Byte/Character/Boolean; Long cache là hành vi của JDK, đừng dựa vào.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">int n = 7</span><span class="lz-t">Tờ tiền trong ví</span><span class="lz-d">Giá trị 7 nằm ngay trong ô của khung ngăn xếp. Không cấp phát, không thể null.</span></div>
<div class="lz-step"><span class="lz-k">Integer m = 7</span><span class="lz-t">Phong bì</span><span class="lz-d">Ô trong khung chứa địa chỉ; địa chỉ trỏ tới một đối tượng <code>Integer</code> trên heap (header 12 byte + trường <code>value</code> 4 byte = 16 byte).</span></div>
<div class="lz-step"><span class="lz-k">Integer k = null</span><span class="lz-t">Phong bì rỗng</span><span class="lz-d">Ô chứa địa chỉ "không có gì". Hợp lệ — nhưng mở ra (unboxing) là NullPointerException.</span></div>
</div>

<h3>2. Chạy thử (1): kích thước và tràn số — Java không báo lỗi khi số "quay vòng"</h3>
<p>Liên tưởng: <strong>công-tơ-mét xe máy</strong> có sáu chữ số, chạy tới 999999 thì kêu tách một cái rồi về 000000 — nó không báo lỗi gì. <code>int</code> cũng thế, chỉ là "đồng hồ" gồm 32 bit và số nhỏ nhất, lớn nhất là −2.147.483.648 và 2.147.483.647. Java <strong>cố ý không ném ngoại lệ</strong> khi số nguyên tràn (JLS §4.2.2 và §15.17.1, §15.18.2: phép toán trên số nguyên chỉ giữ lại các bit thấp). Gõ các dòng sau vào một <code>class Thu { public static void main(String[] a) { … } }</code> rồi <code>java Thu.java</code>:</p>
<pre><code class="language-java">        int max = Integer.MAX_VALUE;
        System.out.println("MAX_VALUE + 1        = " + (max + 1));
        System.out.println("MIN_VALUE - 1        = " + (Integer.MIN_VALUE - 1));
        System.out.println("-MIN_VALUE           = " + (-Integer.MIN_VALUE));
        System.out.println("Math.abs(MIN_VALUE)  = " + Math.abs(Integer.MIN_VALUE));
        System.out.println("(byte) 200           = " + (byte) 200);
        System.out.println("(short) 40000        = " + (short) 40000);
        System.out.println("(char) -1 -&gt; int     = " + (int) (char) -1);
        System.out.println("(int) 3_000_000_000L = " + (int) 3_000_000_000L);
        int msPerDay = 24 * 60 * 60 * 1000;
        System.out.println("ms/ngay x 30 (int)   = " + (msPerDay * 30));
        System.out.println("ms/ngay x 30 (long)  = " + (msPerDay * 30L));
        System.out.println("30 ngay * ms (sai)   = " + (30 * 24 * 60 * 60 * 1000 * 1000));
        long saiLong = 30 * 24 * 60 * 60 * 1000 * 1000;
        System.out.println("gan vao long van sai = " + saiLong);
…
        int lo = 1_500_000_000, hi = 2_000_000_000;
        System.out.println("(lo + hi) / 2        = " + ((lo + hi) / 2));
        System.out.println("lo + (hi - lo) / 2   = " + (lo + (hi - lo) / 2));
        System.out.println("(lo + hi) &gt;&gt;&gt; 1      = " + ((lo + hi) &gt;&gt;&gt; 1));
…
        byte b = 120;
        b += 10;
        System.out.println("byte b = 120; b += 10  -&gt; " + b);
        int i = 10;
        i *= 1.5;
        System.out.println("int i = 10; i *= 1.5   -&gt; " + i);
        System.out.println("7 / 2 = " + (7 / 2) + "   -7 / 2 = " + (-7 / 2) + "   -7 % 3 = " + (-7 % 3) + "   floorMod(-7, 3) = " + Math.floorMod(-7, 3));</code></pre>
<p>Kết quả (đo trên máy soạn — JDK 21.0.9, macOS arm64, 10 lõi; các dòng dưới <strong>không phụ thuộc máy</strong> vì là số nguyên):</p>
<div class="out">byte    8 bit   -128 .. 127
short   16 bit  -32768 .. 32767
char    16 bit  0 .. 65535
int     32 bit  -2147483648 .. 2147483647
long    64 bit  -9223372036854775808 .. 9223372036854775807
float   32 bit  max 3.4028235E38
double  64 bit  max 1.7976931348623157E308
boolean: Java khong cho phep (int) true
---- tran so (khong bao loi) ----
MAX_VALUE + 1        = -2147483648
MIN_VALUE - 1        = 2147483647
-MIN_VALUE           = -2147483648
Math.abs(MIN_VALUE)  = -2147483648
(byte) 200           = -56
(short) 40000        = -25536
(char) -1 -&gt; int     = 65535
(int) 3_000_000_000L = -1294967296
ms/ngay x 30 (int)   = -1702967296
ms/ngay x 30 (long)  = 2592000000
30 ngay * ms (sai)   = 2134720512
gan vao long van sai = 2134720512
---- trung binh hai so ----
(lo + hi) / 2        = -397483648
lo + (hi - lo) / 2   = 1750000000
(lo + hi) &gt;&gt;&gt; 1      = 1750000000
---- toan tu ghep va phep chia ----
byte b = 120; b += 10  -&gt; -126
int i = 10; i *= 1.5   -&gt; 15
7 / 2 = 3   -7 / 2 = -3   -7 % 3 = -1   floorMod(-7, 3) = 2</div>
<p>Đọc từng dòng để hiểu quy tắc:</p>
<ul>
<li><strong><code>MAX_VALUE + 1</code> thành <code>MIN_VALUE</code></strong>: đúng hình ảnh công-tơ-mét. Trong "bù hai" (two's complement) số âm lớn nhất có <strong>một giá trị nhiều hơn</strong> số dương lớn nhất (−2<sup>31</sup> so với 2<sup>31</sup> − 1), nên <strong><code>-MIN_VALUE</code> và <code>Math.abs(MIN_VALUE)</code> vẫn âm</strong> — không có số dương tương ứng để chứa. Đây là câu hỏi phỏng vấn kinh điển.</li>
<li><strong>Ép kiểu thu hẹp (narrowing)</strong> như <code>(byte) 200</code> chỉ <strong>giữ lại 8 bit thấp</strong>: 200 = 11001000 trong nhị phân, đọc như số có dấu thì là −56. <code>(short) 40000</code> = −25536 (= 40000 − 65536); <code>(int) 3_000_000_000L</code> = −1294967296 (= 3 tỷ − 2<sup>32</sup>). Ép kiểu <strong>không bao giờ</strong> ném lỗi.</li>
<li><strong>Phép tính <code>int</code> xong rồi mới "nới" sang <code>long</code></strong>: <code>msPerDay * 30</code> tràn (−1702967296) còn <code>msPerDay * 30L</code> đúng (2.592.000.000). Dòng <code>long saiLong = 30 * 24 * 60 * 60 * 1000 * 1000</code> gán vào <code>long</code> <strong>vẫn sai</strong> vì vế phải toàn <code>int</code> nên đã tràn trước khi gán. Sửa: thêm <code>L</code> vào <strong>một</strong> toán hạng đầu tiên (<code>30L * 24 * …</code>).</li>
<li><strong>Toán tử ghép <code>+=</code>, <code>*=</code> có ép kiểu ngầm</strong> (JLS §15.26.2): <code>b += 10</code> với <code>byte b = 120</code> cho −126 (130 bị cắt), <code>i *= 1.5</code> với <code>int i = 10</code> cho 15 (tính bằng <code>double</code> rồi cắt phần thập phân). Viết <code>b = b + 10</code> thì <strong>không biên dịch</strong> — chỗ duy nhất bạn thấy trình biên dịch phàn nàn.</li>
<li><strong>Chia và dư với số âm</strong>: <code>-7 / 2 = -3</code> (cắt về 0, không phải −4), <code>-7 % 3 = -1</code> (dấu theo số bị chia). Cần "dư không âm" (chỉ số mảng vòng, băm) thì dùng <code>Math.floorMod(-7, 3) = 2</code>.</li>
<li><strong><code>Math.xxxExact</code></strong> biến tràn thành <code>ArithmeticException("integer overflow")</code> — dùng cho tiền, số lượng, kích thước, thời gian.</li>
<li><strong>Không dấu</strong>: Java không có <code>unsigned int</code>. Cần đọc byte như 0…255 thì <code>b &amp; 0xFF</code> hoặc <code>Byte.toUnsignedInt(b)</code>; <code>&gt;&gt;&gt;</code> là dịch phải <em>không</em> mở rộng dấu (<code>-1 &gt;&gt;&gt; 28 = 15</code>), còn <code>&gt;&gt;</code> giữ dấu. Số bit dịch của <code>int</code> chỉ lấy 5 bit thấp nên <code>1 &lt;&lt; 32 = 1</code>.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">2.147.483.647</span><span class="lz-t">MAX_VALUE = 0111…1</span><span class="lz-d">Bit dấu 0, 31 bit còn lại đều 1.</span></div>
<div class="lz-step"><span class="lz-k">+ 1</span><span class="lz-t">Cộng nhị phân bình thường</span><span class="lz-d">Nhớ dây chuyền lan hết 31 bit thấp và "lật" bit dấu thành 1.</span></div>
<div class="lz-step"><span class="lz-k">−2.147.483.648</span><span class="lz-t">MIN_VALUE = 1000…0</span><span class="lz-d">Không cờ lỗi, không ngoại lệ — chương trình đi tiếp với số sai.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — (lo + hi) / 2 và Math.abs(MIN_VALUE).</strong> Với <code>lo = 1.500.000.000</code>, <code>hi = 2.000.000.000</code>, <code>(lo + hi) / 2</code> ra <strong>−397483648</strong> (dòng 23 ở trên). Đây là lỗi kinh điển của tìm kiếm nhị phân và merge sort viết bằng <code>int</code> khi mảng đủ lớn. Sửa bằng <code>lo + (hi - lo) / 2</code> hoặc <code>(lo + hi) &gt;&gt;&gt; 1</code> (cả hai cho 1.750.000.000). Tương tự, <code>Math.abs(x) % n</code> để chọn "ô băm" sẽ ra số âm khi <code>x == Integer.MIN_VALUE</code> — dùng <code>Math.floorMod(x, n)</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — comparator <code>(a, b) -&gt; a - b</code> (và <code>compareTo</code> trả <code>this.x - o.x</code>).</strong> Hiệu hai <code>int</code> cũng là một phép tính <code>int</code> nên cũng tràn: <code>Integer.MIN_VALUE - 1</code> ra <strong>+2147483647</strong> (dương!) nên comparator nói "MIN_VALUE lớn hơn 1" và sắp xếp ra thứ tự sai mà <strong>không báo lỗi</strong>. Với dữ liệu nhỏ test vẫn xanh; chỉ vỡ khi có số cực trị hoặc trái dấu rất lớn. Cách đúng: <code>Integer.compare(a, b)</code> (hoặc <code>Comparator.comparingInt</code>). Chạy thử (<code>java ComparatorTru.java</code>):</p></div>
<pre><code class="language-java">import java.util.Arrays;

class ComparatorTru {
    public static void main(String[] args) {
        int x = Integer.MIN_VALUE, y = 1;
        System.out.println("x - y = " + (x - y));
        Integer[] v = {1, Integer.MIN_VALUE, 5, 0};
        Arrays.sort(v, (p, q) -&gt; p - q);
        System.out.println("(p, q) -&gt; p - q  : " + Arrays.toString(v));
        Integer[] w = {1, Integer.MIN_VALUE, 5, 0};
        Arrays.sort(w, Integer::compare);
        System.out.println("Integer::compare : " + Arrays.toString(w));
        System.out.println("compare(MIN, 1)  = " + Integer.compare(x, y));
    }
}</code></pre>
<div class="out">x - y = 2147483647
(p, q) -&gt; p - q  : [0, 1, 5, -2147483648]
Integer::compare : [-2147483648, 0, 1, 5]
compare(MIN, 1)  = -1</div>
<p>Dòng 2 sai (<code>-2147483648</code> bị đẩy xuống cuối), dòng 3 đúng — cùng một mảng, cùng một thuật toán sắp xếp; chỉ khác cách so. Cùng họ với bẫy <code>(lo + hi) / 2</code> ở trên: phép trừ/cộng <code>int</code> trên dữ liệu không bị chặn là nguồn tràn số im lặng.</p>
<p><strong>Tình huống thật:</strong> tiền Việt Nam đồng không có phần lẻ nên nhiều bạn lưu bằng <code>int</code>. Nhưng 2<sup>31</sup> − 1 chỉ khoảng 2,147 <strong>tỷ</strong> đồng — tổng doanh thu cộng dồn theo tháng/năm hoặc tổng giá trị đơn trong một kỳ rất dễ vượt ngưỡng đó. Trong <code>10-thuc-hanh-hoa-don.java</code> ở mục Thực hành bạn sẽ thấy 1.200.000 cây bút giá 1.999 xu ra <strong>số âm</strong>. Quy tắc: số tiền, số lượng cộng dồn, thời gian tính bằng mili-giây, id → <code>long</code> (hoặc <code>BigDecimal</code>), và cộng/nhân bằng <code>Math.xxxExact</code> khi không chắc.</p>
<div class="callout warn"><p>Tràn số và ép kiểu thu hẹp không chỉ là bài tập: chúng từng gây lỗi nghiêm trọng trong phần mềm thật (vụ tên lửa Ariane 5 năm 1996 hay được dẫn làm ví dụ; phần mềm đó viết bằng Ada, không phải Java). Bài học áp dụng cho mọi ngôn ngữ: <strong>ép kiểu thu hẹp không kiểm tra phạm vi là một quyết định thiết kế, không phải chi tiết nhỏ</strong>.</p></div>
<div class="callout ok"><p><strong>So với Node.js:</strong> JavaScript chỉ có một kiểu số — <code>double</code> — nên <code>2147483647 + 1</code> ra 2147483648 (không tràn kiểu <code>int</code>), nhưng đổi lại số nguyên chỉ chính xác tới <code>2^53 − 1</code> (xem output ở mục 6). Chỉ các toán tử bit (<code>|</code>, <code>&amp;</code>) mới ép về 32 bit: <code>2**31 | 0</code> = −2147483648. Java có đủ <code>int</code>, <code>long</code>… nên hành vi dự đoán được nhưng bạn phải tự chọn kiểu đúng.</p></div>

<h3>3. Lớp bao và autoboxing: trình biên dịch tự gọi <code>valueOf</code> và <code>intValue</code></h3>
<p><strong>Autoboxing</strong> (tự đóng hộp) và <strong>unboxing</strong> (tự mở hộp) là cách Java 5 che đi chuyện chuyển giữa <code>int</code> và <code>Integer</code>. Nhưng không có phép màu: <strong>trình biên dịch viết thêm lời gọi hàm</strong>. Biên dịch đoạn sau rồi xem bytecode (cách đọc <code>javap</code>: bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-1-bytecode-javap">1.1</a>):</p>
<pre><code class="language-java">import java.util.ArrayList;
import java.util.List;

class BayBoxing {
    static Integer tong(Integer a, Integer b) {
        return a + b;
    }

    static int dem(List&lt;Integer&gt; ds) {
        int n = 0;
        for (Integer v : ds) {
            n += v;
        }
        return n;
    }

    static String tamGiac(boolean f) {
        Integer p = 1000, q = 1000;
        if (p &lt;= q &amp;&amp; p &gt;= q &amp;&amp; p != q) {
            return "p &lt;= q, p &gt;= q va p != q cung dung";
        }
        return "khong xay ra";
    }

    static void xoa() {
        List&lt;Integer&gt; ds = new ArrayList&lt;&gt;(List.of(10, 20, 30, 1));
        ds.remove(1);
        System.out.println("remove(1)               -&gt; " + ds);
        ds.remove(Integer.valueOf(1));
        System.out.println("remove(Integer.valueOf(1)) -&gt; " + ds);
    }

    public static void main(String[] args) {
        System.out.println(tamGiac(true));
        xoa();
        System.out.println("tong = " + tong(1000, 2000));
        System.out.println("dem  = " + dem(List.of(1, 2, 3)));
    }
}</code></pre>
<p>Lệnh: <code>javac -g -d build BayBoxing.java &amp;&amp; javap -c -p -cp build BayBoxing</code>. Phần của hàm <code>tong</code>:</p>
<div class="out">  static java.lang.Integer tong(java.lang.Integer, java.lang.Integer);
    Code:
       0: aload_0
       1: invokevirtual #7                  // Method java/lang/Integer.intValue:()I
       4: aload_1
       5: invokevirtual #7                  // Method java/lang/Integer.intValue:()I
       8: iadd
       9: invokestatic  #13                 // Method java/lang/Integer.valueOf:(I)Ljava/lang/Integer;
      12: areturn</div>
<p>Hàm <code>a + b</code> trên hai <code>Integer</code> bị dịch thành: <code>a.intValue()</code>, <code>b.intValue()</code>, cộng số nguyên (<code>iadd</code>), rồi <strong><code>Integer.valueOf(int)</code></strong> để đóng hộp kết quả. Mỗi lần "tiện tay" như vậy là một lời gọi hàm và có thể là một đối tượng mới.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Integer c = 128</span><span class="lz-d">Trình biên dịch viết lại thành <code>Integer c = Integer.valueOf(128)</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">valueOf kiểm tra dải</span><span class="lz-d">128 có nằm trong [<code>low</code>, <code>high</code>] = [−128, 127] không?</span></div>
<div class="lz-step"><span class="lz-k">Bước 3a</span><span class="lz-t">Trong dải → lấy từ mảng</span><span class="lz-d">Trả đúng đối tượng có sẵn <code>cache[i + 128]</code> — mọi nơi xin 100 đều nhận <strong>cùng một</strong> đối tượng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3b</span><span class="lz-t">Ngoài dải → new Integer</span><span class="lz-d">Mỗi lần gọi tạo một đối tượng 16 byte <strong>mới</strong> trên heap.</span></div>
</div>

<h4>Bên trong JDK: IntegerCache</h4>
<p>Đây là mã thật trong <code>Integer.java</code> của JDK 21 (lớp <code>IntegerCache</code>, dòng 1009–1058, và hàm <code>valueOf(int)</code>, dòng 1079–1084 — rút gọn các dòng chú thích và phần nạp từ CDS):</p>
<pre><code class="language-java">    private static final class IntegerCache {
        static final int low = -128;
        static final int high;
…
        static {
            // high value may be configured by property
            int h = 127;
            String integerCacheHighPropValue =
                VM.getSavedProperty("java.lang.Integer.IntegerCache.high");
            if (integerCacheHighPropValue != null) {
                try {
                    h = Math.max(parseInt(integerCacheHighPropValue), 127);
                    // Maximum array size is Integer.MAX_VALUE
                    h = Math.min(h, Integer.MAX_VALUE - (-low) -1);
                } catch( NumberFormatException nfe) {
                    // If the property cannot be parsed into an int, ignore it.
                }
            }
            high = h;
…
            cache = archivedCache;
            // range [-128, 127] must be interned (JLS7 5.1.7)
            assert IntegerCache.high &gt;= 127;
…
    @IntrinsicCandidate
    public static Integer valueOf(int i) {
        if (i &gt;= IntegerCache.low &amp;&amp; i &lt;= IntegerCache.high)
            return IntegerCache.cache[i + (-IntegerCache.low)];
        return new Integer(i);
    }</code></pre>
<p>Đọc kỹ ba điều:</p>
<ol>
<li><code>low = -128</code> là <strong>hằng cứng</strong>; <code>high</code> mặc định là <code>127</code> (<code>int h = 127</code>) nhưng <strong>đọc được từ thuộc tính hệ thống</strong> <code>java.lang.Integer.IntegerCache.high</code> — thuộc tính này chính là thứ cờ <code>-XX:AutoBoxCacheMax=&lt;n&gt;</code> của HotSpot đặt giúp. Hàm <code>Math.max(…, 127)</code> đảm bảo không ai hạ cận xuống dưới 127.</li>
<li>Dòng chú thích cuối trong mã: <em>"range [-128, 127] must be interned (JLS7 5.1.7)"</em> — <strong>đặc tả ngôn ngữ buộc</strong> mọi JVM phải cache dải này cho <code>Integer</code> (JLS §5.1.7, với giá trị đóng hộp là hằng). Vì vậy <code>127 == 127</code> đúng là hành vi được bảo đảm; còn ngoài dải thì "có thể cache hoặc không" — bạn không được dựa vào. <strong>Phạm vi bảo đảm:</strong> JLS §5.1.7 chỉ bảo đảm <code>==</code> cho <code>Boolean</code>, <code>Byte</code>, <code>Character</code> (đến <code>&#92;u007f</code>) và <code>Integer</code>/<code>Short</code> trong −128…127, khi giá trị đóng hộp là hằng; <strong>cache của <code>Long</code> là hành vi của JDK</strong> (đo được ở output dưới nhưng không do đặc tả bảo đảm) — đừng dựa vào.</li>
<li><code>valueOf</code> là một phép <strong>kiểm dải + tra mảng</strong> (<code>cache[i + 128]</code>), nhanh; nhưng ngoài dải là <code>new Integer(i)</code> — một lần cấp phát.</li>
</ol>

<h4>Chạy thử (2): 127 và 128 — rồi tự nhìn vào mảng cache</h4>
<p>Chương trình đầy đủ (bài nhỏ nên đưa hết; lớp <code>IntegerCacheDemo</code> trong tệp <code>02-integer-cache.java</code>):</p>
<pre><code class="language-java">import java.lang.reflect.Field;

class IntegerCacheDemo {
    public static void main(String[] args) throws Exception {
        Integer a = 127, b = 127;
        Integer c = 128, d = 128;
        System.out.println("127 == 127 : " + (a == b));
        System.out.println("128 == 128 : " + (c == d));
        System.out.println("128 equals 128 : " + c.equals(d));
        System.out.println("-128 == -128 : " + (Integer.valueOf(-128) == Integer.valueOf(-128)));
        System.out.println("-129 == -129 : " + (Integer.valueOf(-129) == Integer.valueOf(-129)));
        System.out.println("c == 128 (mot ben la int): " + (c == 128));
        System.out.println("---- cac lop bao khac ----");
        System.out.println("Byte   127: " + (Byte.valueOf((byte) 127) == Byte.valueOf((byte) 127)) + "  -128: " + (Byte.valueOf((byte) -128) == Byte.valueOf((byte) -128)));
        System.out.println("Short  127: " + (Short.valueOf((short) 127) == Short.valueOf((short) 127)) + "  128: " + (Short.valueOf((short) 128) == Short.valueOf((short) 128)));
        System.out.println("Long   127: " + (Long.valueOf(127) == Long.valueOf(127)) + "  128: " + (Long.valueOf(128) == Long.valueOf(128)));
        System.out.println("Char   127: " + (Character.valueOf((char) 127) == Character.valueOf((char) 127)) + "  128: " + (Character.valueOf((char) 128) == Character.valueOf((char) 128)));
        System.out.println("Bool   true: " + (Boolean.valueOf(true) == Boolean.valueOf(true)));
        System.out.println("Double 1.0: " + (Double.valueOf(1.0) == Double.valueOf(1.0)) + "   Float 1.0f: " + (Float.valueOf(1.0f) == Float.valueOf(1.0f)));
        System.out.println("---- Long.equals(Integer) ----");
        Long l = 127L;
        System.out.println("l.equals(127)  : " + l.equals(127));
        System.out.println("l.equals(127L) : " + l.equals(127L));
        System.out.println("l == 127       : " + (l == 127));
        System.out.println("---- nhin vao IntegerCache bang reflection ----");
        Class&lt;?&gt; cls = Class.forName("java.lang.Integer$IntegerCache");
        Field fh = cls.getDeclaredField("high");
        fh.setAccessible(true);
        Field fc = cls.getDeclaredField("cache");
        fc.setAccessible(true);
        Integer[] cache = (Integer[]) fc.get(null);
        System.out.println("IntegerCache.high = " + fh.get(null) + ", cache.length = " + cache.length);
        System.out.println("cache[0] = " + cache[0] + ", cache[" + (cache.length - 1) + "] = " + cache[cache.length - 1]);
        System.out.println("cache[128 + 5] == Integer.valueOf(5) : " + (cache[133] == Integer.valueOf(5)));
        Integer x = 1000, y = 1000;
        System.out.println("1000 == 1000 : " + (x == y));
    }
}</code></pre>
<p>Lệnh (cần <code>--add-opens</code> vì reflection vào <code>java.base</code> bị chặn từ JDK 16–17, JEP 396/403):</p>
<pre><code class="language-bash">java --add-opens java.base/java.lang=ALL-UNNAMED IntegerCacheDemo.java</code></pre>
<div class="out">127 == 127 : true
128 == 128 : false
128 equals 128 : true
-128 == -128 : true
-129 == -129 : false
c == 128 (mot ben la int): true
---- cac lop bao khac ----
Byte   127: true  -128: true
Short  127: true  128: false
Long   127: true  128: false
Char   127: true  128: false
Bool   true: true
Double 1.0: false   Float 1.0f: false
---- Long.equals(Integer) ----
l.equals(127)  : false
l.equals(127L) : true
l == 127       : true
---- nhin vao IntegerCache bang reflection ----
IntegerCache.high = 127, cache.length = 256
cache[0] = -128, cache[255] = 127
cache[128 + 5] == Integer.valueOf(5) : true
1000 == 1000 : false</div>
<p>Chưa thêm <code>--add-opens</code> thì phần cuối bị chặn đúng như đã học (bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-1-doc-ma-nguon-jdk">0.1</a> nói cách dùng cờ này):</p>
<div class="out">Exception in thread "main" java.lang.reflect.InaccessibleObjectException: Unable to make field static final int java.lang.Integer$IntegerCache.high accessible: module java.base does not "ope</div>
<p>Từ output rút ra bảng thật (không phải bảng trong sách):</p>
<ul>
<li><code>Integer</code> −128 và 127 cùng đối tượng; −129 và 128 thì <strong>mỗi lần một đối tượng mới</strong>. <code>cache.length = 256</code>, <code>cache[0] = −128</code>, <code>cache[255] = 127</code>.</li>
<li><code>Byte</code>: <code>-128</code> và <code>127</code> cùng đối tượng (<code>Byte</code> chỉ có 256 giá trị nên cache hết). <code>Short</code>, <code>Long</code>, <code>Character</code>: 127 cùng đối tượng, 128 thì không. <code>Boolean.valueOf(true)</code> luôn là <code>Boolean.TRUE</code>. <code>Double</code>/<code>Float</code>: <strong>không bao giờ cache</strong> — <code>Double.valueOf(1.0) == Double.valueOf(1.0)</code> là <code>false</code>.</li>
<li><code>c == 128</code> (một vế là <code>int</code>) <strong>đúng</strong>: khi một toán hạng là kiểu số nguyên thuỷ, trình biên dịch <strong>mở hộp</strong> vế còn lại và so giá trị (JLS §15.21.1). Cho nên <code>Integer c = 1000; c == 1000</code> là đúng, còn <code>c == d</code> hai <code>Integer</code> là so địa chỉ.</li>
<li><code>Long l = 127L; l.equals(127)</code> <strong>sai</strong>: <code>127</code> trần là <code>int</code>, được đóng hộp thành <code>Integer</code>, và <code>Long.equals</code> chỉ chấp nhận <code>Long</code>. Tương tự <code>Map&lt;Long, X&gt;.get(1)</code> trả về <code>null</code> dù khoá <code>1L</code> có trong map.</li>
</ul>
<p>Cờ HotSpot đổi được cận trên. Chạy lại cùng chương trình với <code>-XX:AutoBoxCacheMax=1000</code>:</p>
<pre><code class="language-bash">java --add-opens java.base/java.lang=ALL-UNNAMED -XX:AutoBoxCacheMax=1000 IntegerCacheDemo.java</code></pre>
<div class="out">---- nhin vao IntegerCache bang reflection ----
IntegerCache.high = 1000, cache.length = 1129
cache[0] = -128, cache[1128] = 1000
cache[128 + 5] == Integer.valueOf(5) : true
1000 == 1000 : true</div>
<p><code>cache.length = 1129</code> = 128 + 1000 + 1 phần tử, và <code>1000 == 1000</code> giờ <strong>đúng</strong>. Đừng coi đây là mẹo: nó chỉ cho thấy cơ chế, còn mã của bạn không được phụ thuộc vào cờ của một lần chạy. Chủ ý của cache là nhỏ — vì các số bé xuất hiện nhiều (chỉ số, mã trạng thái, số lượng 1–5) nên tái dùng một đối tượng tiết kiệm bộ nhớ và việc cấp phát.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — == trên hai Integer/Long/Short (và cả Character).</strong> Test của bạn với giá trị 5, 100 đều xanh vì nằm trong cache; sang production có số lượng 500, id 1000 hoặc <code>Long</code> id lớn thì <code>==</code> sai — lỗi chỉ lộ ở dữ liệu thật. Quy tắc: so wrapper bằng <code>equals</code> (hoặc <code>Objects.equals(a, b)</code> khi có thể null), hoặc mở hộp ra <code>int</code> trước; so sánh <code>a == b</code> hai tham chiếu chỉ khi bạn <em>cố ý</em> hỏi "cùng đối tượng?".</p></div>
<p>Hai bẫy đi kèm autoboxing đáng thấy bằng mắt. <strong>Bẫy "tam giác"</strong>: với <code>Integer p = 1000, q = 1000</code>, biểu thức <code>p &lt;= q &amp;&amp; p &gt;= q &amp;&amp; p != q</code> là <strong>đúng cả ba</strong> — vì <code>&lt;=</code> và <code>&gt;=</code> mở hộp rồi so số, còn <code>!=</code> so địa chỉ. Bytecode xác nhận: hai lệnh đầu là <code>if_icmpgt</code>/<code>if_icmplt</code> (so <code>int</code>) sau <code>intValue</code>, lệnh cuối là <code>if_acmpeq</code> (so <strong>a</strong>ddress/tham chiếu):</p>
<div class="out">  static java.lang.String tamGiac(boolean);
    Code:
       0: sipush        1000
       3: invokestatic  #13                 // Method java/lang/Integer.valueOf:(I)Ljava/lang/Integer;
       6: astore_1
       7: sipush        1000
      10: invokestatic  #13                 // Method java/lang/Integer.valueOf:(I)Ljava/lang/Integer;
      13: astore_2
      14: aload_1
      15: invokevirtual #7                  // Method java/lang/Integer.intValue:()I
      18: aload_2
      19: invokevirtual #7                  // Method java/lang/Integer.intValue:()I
      22: if_icmpgt     44
      25: aload_1
      26: invokevirtual #7                  // Method java/lang/Integer.intValue:()I
      29: aload_2
      30: invokevirtual #7                  // Method java/lang/Integer.intValue:()I
      33: if_icmplt     44
      36: aload_1
      37: aload_2
      38: if_acmpeq     44
      41: ldc           #33                 // String p &lt;= q, p &gt;= q va p != q cung dung
      43: areturn
      44: ldc           #35                 // String khong xay ra
      46: areturn
</div>
<p>Chạy chương trình, dòng đầu của output xác nhận cả ba vế đúng cùng lúc:</p>
<div class="out">p &lt;= q, p &gt;= q va p != q cung dung</div>
<p><strong>Bẫy <code>List.remove</code></strong>: với <code>List&lt;Integer&gt; ds = [10, 20, 30, 1]</code>, <code>ds.remove(1)</code> là <code>remove(int index)</code> — xoá phần tử ở <strong>vị trí</strong> 1 (số 20), không xoá giá trị 1; muốn xoá giá trị phải viết <code>ds.remove(Integer.valueOf(1))</code>:</p>
<div class="out">remove(1)               -&gt; [10, 30, 1]
remove(Integer.valueOf(1)) -&gt; [10, 30]</div>
<p>(Phần tử 20 biến mất ở lần đầu; giá trị 1 ở lần hai.)</p>
<p><strong>Bẫy hiệu năng và đa luồng của wrapper.</strong> <code>Integer count = 0; count++</code> được viết lại thành <code>count = Integer.valueOf(count.intValue() + 1)</code>: mỗi lần tăng là mở hộp, cộng, rồi đóng hộp ra đối tượng mới (ngoài dải cache là một lần cấp phát thật) — chậm trong vòng lặp nóng (số đo ở mục 5). Nếu biến đó dùng chung giữa nhiều luồng thì còn là <strong>race condition</strong>: hai luồng cùng đọc 5, cùng tạo hộp 6, cùng ghi — mất một lần đếm; <code>volatile</code> cũng không cứu vì đọc-tính-ghi không nguyên tử. Dùng <code>AtomicInteger</code>/<code>AtomicLong</code>, hoặc <code>LongAdder</code> khi nhiều luồng cùng ghi dồn dập; và đừng bao giờ <code>synchronized</code> trên chính một <code>Integer</code> (cảnh báo ngay dưới đây; cơ chế khoá ở bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-3-synchronized-ben-trong">8.3</a>).</p>
<h4>Trình biên dịch cũng cảnh báo — nếu bạn bật cảnh báo</h4>
<p>Hàm tạo <code>new Integer(…)</code> bị đánh dấu "sẽ bị gỡ", và từ JDK 16 các lớp <em>value-based</em> (lớp bao, <code>Optional</code>, <code>LocalDate</code>…) có thêm cảnh báo khi đem ra <code>synchronized</code> (JEP 390). Tệp <code>CanhBao.java</code>:</p>
<pre><code class="language-java">class CanhBao {
    static void khoa() {
        Integer lock = 5;
        synchronized (lock) {
            System.out.println("dang giu khoa tren mot Integer");
        }
    }

    public static void main(String[] args) {
        Integer moi = new Integer(7);
        khoa();
    }
}</code></pre>
<p>Biên dịch bằng <code>javac -Xlint:all CanhBao.java</code>:</p>
<div class="out">CanhBao.java:4: warning: [synchronization] attempt to synchronize on an instance of a value-based class
        synchronized (lock) {
        ^
CanhBao.java:10: warning: [removal] Integer(int) in Integer has been deprecated and marked for removal
        Integer moi = new Integer(7);
                      ^
2 warnings</div>
<p>Cảnh báo thứ nhất (<code>CanhBao.java:4</code>, <code>[synchronization]</code>): <code>Integer lock = 5</code> lấy từ cache nên <strong>mọi nơi trong JVM khoá cùng một đối tượng</strong> — hai đoạn code không liên quan chặn nhau (chi tiết ở bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-3-synchronized-ben-trong">8.3</a>). Cảnh báo thứ hai (<code>CanhBao.java:10</code>, <code>[removal]</code>): <code>new Integer(7)</code> luôn tạo đối tượng <strong>mới</strong>, phá cache, và hàm tạo này bị đánh dấu sẽ gỡ — dùng <code>Integer.valueOf(7)</code> hoặc autoboxing.</p>

<h3>4. Unboxing: NullPointerException khi code "không có dấu chấm"</h3>
<p>Mở hộp là <code>x.intValue()</code> ngầm. Hộp rỗng (<code>null</code>) thì gọi <code>intValue()</code> trên <code>null</code> → <strong>NullPointerException</strong>, dù trong dòng code của bạn <strong>không hề có dấu chấm nào</strong>. Cách dễ thấy: danh sách đơn hàng có <code>Integer soLuong</code> lấy từ cột SQL cho phép NULL. Chạy 14 tình huống (mỗi tình huống một dòng, <code>thu(…)</code> in ra loại ngoại lệ hoặc "chạy xong"):</p>
<pre><code class="language-java">import java.util.HashMap;
import java.util.Map;

class UnboxingNpe {
    record Don(String ma, Integer soLuong, Double giam) {}

    static void thu(String nhan, Runnable r) {
        try {
            r.run();
            System.out.println(nhan + " -&gt; chay xong, khong loi");
        } catch (RuntimeException e) {
            System.out.println(nhan + " -&gt; " + e.getClass().getSimpleName() + ": " + e.getMessage());
        }
    }

    static Integer tim(boolean co) {
        return co ? 1 : null;
    }

    public static void main(String[] args) {
        Map&lt;String, Integer&gt; kho = new HashMap&lt;&gt;();
        kho.put("ao", 3);
        Don don = new Don("D01", null, null);
        boolean f = false;
        Integer rong = null;

        thu("A  int n = kho.get(&#92;"quan&#92;")", () -&gt; { int n = kho.get("quan"); });
        thu("B  don.soLuong() + 1", () -&gt; { int n = don.soLuong() + 1; });
        thu("C  double g = don.giam()", () -&gt; { double g = don.giam(); });
        thu("D  rong == 0", () -&gt; { boolean b = rong == 0; });
        thu("E  Integer x = f ? 1 : null", () -&gt; { Integer x = f ? 1 : null; System.out.println("   x = " + x); });
        thu("F  Integer y = f ? 1 : rong", () -&gt; { Integer y = f ? 1 : rong; System.out.println("   y = " + y); });
        thu("G  switch (rong)", () -&gt; { switch (rong) { case 1: break; default: break; } });
        thu("H  for (int v : listCoNull)", () -&gt; { for (int v : java.util.Arrays.asList(1, null, 3)) { } });
        thu("I  rong.equals(1)", () -&gt; { rong.equals(1); });
        thu("J  Integer.valueOf(1).equals(rong)", () -&gt; System.out.println("   " + Integer.valueOf(1).equals(rong)));
        thu("K  java.util.Objects.equals(rong, 1)", () -&gt; System.out.println("   " + java.util.Objects.equals(rong, 1)));
        thu("L  kho.getOrDefault(&#92;"quan&#92;", 0)", () -&gt; System.out.println("   " + kho.getOrDefault("quan", 0)));
        thu("M  kho.merge(&#92;"quan&#92;", 1, Integer::sum)", () -&gt; { kho.merge("quan", 1, Integer::sum); System.out.println("   " + kho); });
        thu("N  tim(false) + 1", () -&gt; { int z = tim(false) + 1; });
    }
}</code></pre>
<p>Chạy bằng <code>java UnboxingNpe.java</code> (JDK 21):</p>
<div class="out">A  int n = kho.get("quan") -&gt; NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because the return value of "java.util.Map.get(Object)" is null
B  don.soLuong() + 1 -&gt; NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because the return value of "UnboxingNpe$Don.soLuong()" is null
C  double g = don.giam() -&gt; NullPointerException: Cannot invoke "java.lang.Double.doubleValue()" because the return value of "UnboxingNpe$Don.giam()" is null
D  rong == 0 -&gt; NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because "&lt;parameter1&gt;" is null
   x = null
E  Integer x = f ? 1 : null -&gt; chay xong, khong loi
F  Integer y = f ? 1 : rong -&gt; NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because "&lt;parameter2&gt;" is null
G  switch (rong) -&gt; NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because "&lt;parameter1&gt;" is null
H  for (int v : listCoNull) -&gt; NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because the return value of "java.util.Iterator.next()" is null
I  rong.equals(1) -&gt; NullPointerException: Cannot invoke "java.lang.Integer.equals(Object)" because "&lt;parameter1&gt;" is null
   false
J  Integer.valueOf(1).equals(rong) -&gt; chay xong, khong loi
   false
K  java.util.Objects.equals(rong, 1) -&gt; chay xong, khong loi
   0
L  kho.getOrDefault("quan", 0) -&gt; chay xong, khong loi
   {quan=1, ao=3}
M  kho.merge("quan", 1, Integer::sum) -&gt; chay xong, khong loi
N  tim(false) + 1 -&gt; NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because the return value of "UnboxingNpe.tim(boolean)" is null</div>
<ul>
<li><strong>A, B, C</strong>: gán/cộng từ <code>Map.get</code>, từ trường <code>Integer</code>/<code>Double</code> của <code>record</code> đang là null → NPE. <code>Map.get</code> trả <code>null</code> khi thiếu khoá <strong>là chuyện bình thường</strong>, nên <code>int n = map.get(k)</code> là bom hẹn giờ.</li>
<li><strong>D, G</strong>: so <code>rong == 0</code> (một vế <code>int</code> nên mở hộp) và <code>switch (rong)</code> trên <code>Integer</code> null → NPE.</li>
<li><strong>E và F — toán tử <code>? :</code></strong>: <code>f ? 1 : null</code> có kiểu <code>Integer</code> (một vế là <code>null</code>) nên <strong>chạy được</strong>, ra <code>null</code>. Nhưng <code>f ? 1 : rong</code> (<code>int</code> với <code>Integer</code>) có kiểu <code>int</code> theo luật JLS §15.25, nên kết quả luôn được mở hộp thành <code>int</code>; với <code>f = false</code> nhánh <code>rong</code> (null) được chọn → NPE. Hai dòng nhìn gần giống nhau mà một cái nổ, một cái không.</li>
<li><strong>H</strong>: <code>for (int v : listCoNull)</code> mở hộp từng phần tử — một phần tử <code>null</code> làm vòng lặp nổ giữa chừng. <strong>N</strong>: kết quả của hàm trả <code>Integer</code> cộng với 1.</li>
<li><strong>I</strong>: <code>rong.equals(1)</code> gọi hàm trên <code>null</code> → NPE (khác unboxing, cùng loại lỗi). Hai cách viết <strong>an toàn</strong>: <strong>J</strong> <code>Integer.valueOf(1).equals(rong)</code> hoặc <strong>K</strong> <code>Objects.equals(rong, 1)</code> đều ra <code>false</code> không lỗi.</li>
<li><strong>L, M</strong>: <code>getOrDefault("quan", 0)</code> và <code>merge("quan", 1, Integer::sum)</code> xử lý khoá thiếu đúng cách mà không cần <code>if (get(k) == null)</code>.</li>
</ul>
<p><strong>Đọc thông báo "helpful NullPointerException".</strong> Từ JDK 14 (JEP 358; trên JDK 21 mặc định đã bật — output ở trên chứng minh) thông báo nói <em>gọi hàm gì</em> và <em>vì sao null</em>: <code>Cannot invoke "java.lang.Integer.intValue()" because the return value of "java.util.Map.get(Object)" is null</code> — đọc là "bạn gọi intValue() lên kết quả của Map.get, mà kết quả đó null". Tắt tính năng bằng <code>-XX:-ShowCodeDetailsInExceptionMessages</code> thì chỉ còn <code>null</code> trơ trọi:</p>
<div class="out">A  int n = kho.get("quan") -&gt; NullPointerException: null
B  don.soLuong() + 1 -&gt; NullPointerException: null
C  double g = don.giam() -&gt; NullPointerException: null
D  rong == 0 -&gt; NullPointerException: null</div>
<p>Chú ý dòng D, F và G ở bản chạy mặc định ghi <code>"&lt;parameter1&gt;"</code> (F là <code>&lt;parameter2&gt;</code>) thay vì tên biến. Lý do ở demo này: biến <code>rong</code> được lambda <strong>bắt</strong> (capture) nên trình biên dịch biến nó thành <strong>tham số tổng hợp</strong> của phương thức lambda; và <strong>tên biến/tham số chỉ còn trong tệp <code>.class</code> khi biên dịch với <code>-g</code></strong>. Ở code thường (không lambda) mà không có <code>-g</code>, biến cục bộ hiện thành <code>&lt;local1&gt;</code>, <code>&lt;local4&gt;</code>… (số là chỉ số ô biến cục bộ). Biên dịch bằng <code>javac -g</code> rồi chạy lớp đã biên dịch thì thấy tên thật (build của Maven/Gradle mặc định có <code>-g</code>):</p>
<div class="out">D  rong == 0 -&gt; NullPointerException: Cannot invoke "java.lang.Integer.intValue()" because "rong" is null</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Integer là "int có thể null" nên đừng dùng khi không cần.</strong> Trường <code>Integer</code> trong entity/DTO cho phép "không có dữ liệu" — nhưng mọi nơi đọc nó phải xử lý null. Quy tắc: biến cục bộ, tham số, trường luôn có giá trị → <code>int</code>/<code>long</code>/<code>double</code>; chỉ dùng wrapper khi <strong>null có nghĩa nghiệp vụ</strong> (cột NULL, trường tuỳ chọn trong JSON) và đọc bằng <code>getOrDefault</code>, <code>Objects.requireNonNullElse(x, 0)</code> hoặc <code>Optional</code> (xem <a href="/courses/spring-boot/learn?lessonSlug=sb-2-2-optional">Spring Boot — 2.2 Optional và an toàn null</a>).</p></div>

<h3>5. Cái giá của "phong bì": đo byte được cấp phát</h3>
<p>Hộp không miễn phí: mỗi <code>Long</code>/<code>Integer</code> ngoài cache là một đối tượng (kích thước: bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-3-vung-nho-doi-tuong">1.3</a>). Chương trình dưới cộng 10 triệu số theo bốn cách và hỏi JVM <strong>luồng này đã cấp phát bao nhiêu byte</strong> (dùng <code>com.sun.management.ThreadMXBean.getThreadAllocatedBytes</code>):</p>
<pre><code class="language-java">import java.lang.management.ManagementFactory;
import java.util.ArrayList;
import java.util.List;

class ChiPhiBoxing {
    static final com.sun.management.ThreadMXBean TM = (com.sun.management.ThreadMXBean) ManagementFactory.getThreadMXBean();

    static long cap() {
        return TM.getThreadAllocatedBytes(Thread.currentThread().threadId());
    }

    static long tongNguyenThuy(int n) {
        long sum = 0L;
        for (int i = 0; i &lt; n; i++) sum += i;
        return sum;
    }

    static long tongBoxing(int n) {
        Long sum = 0L;
        for (int i = 0; i &lt; n; i++) sum += i;
        return sum;
    }

    static long tongList(int n) {
        List&lt;Integer&gt; ds = new ArrayList&lt;&gt;();
        for (int i = 0; i &lt; n; i++) ds.add(i);
        long s = 0;
        for (int v : ds) s += v;
        return s;
    }

    static long tongMang(int n) {
        int[] a = new int[n];
        for (int i = 0; i &lt; n; i++) a[i] = i;
        long s = 0;
        for (int v : a) s += v;
        return s;
    }

    static void do1(String ten, java.util.function.IntToLongFunction f, int n) {
        for (int k = 0; k &lt; 5; k++) f.applyAsLong(n);
        long b0 = cap(), t0 = System.nanoTime();
        long kq = f.applyAsLong(n);
        long t1 = System.nanoTime(), b1 = cap();
        System.out.println(String.format("%-14s ket qua %-12d cap phat %12d byte   %6d ms", ten, kq, b1 - b0, (t1 - t0) / 1_000_000));
    }

    public static void main(String[] args) {
        int n = 10_000_000;
        System.out.println("n = " + n);
        do1("long sum", ChiPhiBoxing::tongNguyenThuy, n);
        do1("Long sum", ChiPhiBoxing::tongBoxing, n);
        do1("int[]", ChiPhiBoxing::tongMang, n);
        do1("List&lt;Integer&gt;", ChiPhiBoxing::tongList, n);
    }
}</code></pre>
<p>Chạy ba lần với ba chế độ JIT khác nhau (đo trên máy soạn — JDK 21.0.9, macOS arm64, 10 lõi; <strong>số byte ổn định, số mili-giây thì không</strong> và máy bạn sẽ khác):</p>
<pre><code class="language-bash">java -Xmx512m ChiPhiBoxing.java              # mặc định (JIT bật)
java -Xint -Xmx512m ChiPhiBoxing.java        # chỉ thông dịch, không JIT
java -XX:-DoEscapeAnalysis -Xmx512m ChiPhiBoxing.java   # tắt phân tích thoát</code></pre>
<div class="out">n = 10000000
long sum       ket qua 49999995000000 cap phat            0 byte        3 ms
Long sum       ket qua 49999995000000 cap phat    119999808 byte       19 ms
int[]          ket qua 49999995000000 cap phat     40000016 byte        9 ms
List&lt;Integer&gt;  ket qua 49999995000000 cap phat    326140440 byte      215 ms</div>
<div class="out">Long sum       ket qua 49999995000000 cap phat    239999616 byte      997 ms</div>
<div class="out">Long sum       ket qua 49999995000000 cap phat    239999616 byte       16 ms</div>
<ul>
<li><code>long sum</code> trên nguyên thuỷ: <strong>0 byte</strong> cấp phát.</li>
<li><code>Long sum</code>: khi <strong>không JIT</strong> (<code>-Xint</code>) hoặc <strong>tắt escape analysis</strong> là 239.999.616 byte ≈ <strong>24 byte × 10 triệu vòng</strong> — mỗi vòng một đối tượng <code>Long</code> mới (header 12 + 8 byte giá trị, làm tròn 24). Ở chế độ mặc định chỉ còn 119.999.808 byte: trình biên dịch C2 đã loại bỏ <strong>một phần</strong> các hộp trung gian (kỹ thuật phân tích thoát — bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-5-jit">1.5</a>). Đừng trông cậy vào điều đó: nó đổi theo phiên bản JVM và hình dạng vòng lặp.</li>
<li><code>int[]</code>: 40.000.016 byte = 16 byte header mảng + 4 × 10 triệu.</li>
<li><code>List&lt;Integer&gt;</code> 10 triệu phần tử: 326.140.440 byte, ≈ <strong>32,6 byte mỗi số</strong> — gồm đối tượng <code>Integer</code> 16 byte, ô tham chiếu 4 byte trong mảng của <code>ArrayList</code> và các mảng cũ bị bỏ lại mỗi lần tăng sức chứa (<code>ArrayList</code>: bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-1-arraylist-iterator">3.1</a>), so với 4 byte của <code>int[]</code>. Đây là lý do kho dữ liệu lớn (hoặc bộ cache như CTCache của khoá này) đo kích thước theo bản ghi trước khi chọn kiểu.</li>
</ul>
<p>Quy tắc thực chiến: vòng lặp nóng và mảng lớn dùng <code>int[]</code>/<code>long[]</code> hoặc <code>IntStream</code>/<code>LongStream</code>; bộ đếm đa luồng dùng <code>LongAdder</code>/<code>AtomicLong</code>; <code>Map&lt;String, Integer&gt;</code> đếm từ khoá hay đọc số nhỏ thì cứ dùng, vì cache và độ lớn dữ liệu cho phép. <strong>Đo rồi mới tối ưu</strong>.</p>

<h3>6. IEEE 754: 0.1 + 0.2 không bằng 0.3 — và đó không phải lỗi của Java</h3>
<p>Liên tưởng: bạn muốn viết 1/3 ra giấy bằng thập phân: 0,3333… — không bao giờ hết, buộc phải <strong>cắt ở một chữ số nào đó</strong> và chấp nhận sai số nhỏ. Số 0,1 trong <strong>hệ nhị phân</strong> cũng thế: 1/10 là phân số vô hạn tuần hoàn (0,000110011001100…). <code>double</code> có đúng 64 bit nên phải cắt, và <strong>mọi ngôn ngữ dùng IEEE 754 — Java, JavaScript, Python, C — cho cùng một kết quả</strong>.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1 bit</span><div class="lz-nbody"><div class="lz-ntitle">Dấu (sign)</div><div class="lz-nsub">0 = dương, 1 = âm. Ví dụ −2.0 có bit này bằng 1.</div></div></div>
<div class="lz-node"><span class="lz-badge">11 bit</span><div class="lz-nbody"><div class="lz-ntitle">Số mũ (exponent)</div><div class="lz-nsub">Số mũ của 2, lệch thêm 1023 ("thiên vị" để biểu diễn mũ âm). 1.0 có mũ 01111111111 = 1023 → 2<sup>0</sup>.</div></div></div>
<div class="lz-node"><span class="lz-badge">52 bit</span><div class="lz-nbody"><div class="lz-ntitle">Phần định trị (fraction/mantissa)</div><div class="lz-nsub">Các chữ số nhị phân sau dấu phẩy của "1,xxxx". Giá trị = (−1)<sup>dấu</sup> × 1,phần-định-trị × 2<sup>(mũ−1023)</sup>. 52 bit ≈ 15–17 chữ số thập phân có nghĩa.</div></div></div>
</div>
<p>Gõ các dòng sau (hàm <code>bits</code> dùng <code>Double.doubleToLongBits</code> rồi in nhị phân, tách ba phần):</p>
<pre><code class="language-java">    static String bits(double d) {
        long b = Double.doubleToLongBits(d);
        String s = String.format("%64s", Long.toBinaryString(b)).replace(' ', '0');
        return s.substring(0, 1) + " " + s.substring(1, 12) + " " + s.substring(12);
    }
…
        System.out.println("0.1 + 0.2          = " + (0.1 + 0.2));
        System.out.println("0.1 + 0.2 == 0.3   : " + (0.1 + 0.2 == 0.3));
        System.out.println("0.1f + 0.2f == 0.3f: " + (0.1f + 0.2f == 0.3f));
        System.out.println("1.1 * 3            = " + (1.1 * 3));
…
        double tong = 0;
        for (int i = 0; i &lt; 10; i++) tong += 0.1;
        System.out.println("0.1 cong 10 lan    = " + tong + "   == 1.0 : " + (tong == 1.0));
…
        System.out.println("1.0   " + bits(1.0));
        System.out.println("0.5   " + bits(0.5));
        System.out.println("0.1   " + bits(0.1));
        System.out.println("0.2   " + bits(0.2));
        System.out.println("0.3   " + bits(0.3));
        System.out.println("-2.0  " + bits(-2.0));
…
        System.out.println("new BigDecimal(0.1) = " + new BigDecimal(0.1));
        System.out.println("new BigDecimal(0.2) = " + new BigDecimal(0.2));
        System.out.println("new BigDecimal(0.3) = " + new BigDecimal(0.3));
        System.out.println("0.1 + 0.2 that su   = " + new BigDecimal(0.1 + 0.2));</code></pre>
<p>Chạy bằng <code>java Ieee754.java</code>, phần đầu và bố cục bit:</p>
<div class="out">0.1 + 0.2          = 0.30000000000000004
0.1 + 0.2 == 0.3   : false
0.1f + 0.2f == 0.3f: true
1.1 * 3            = 3.3000000000000003
0.1 + 0.7          = 0.7999999999999999   (int)((0.1+0.7)*10) = 7
0.1 cong 10 lan    = 0.9999999999999999   == 1.0 : false
---- bo 64 bit: dau | mu (11) | phan thap phan (52) ----
1.0   0 01111111111 0000000000000000000000000000000000000000000000000000
0.5   0 01111111110 0000000000000000000000000000000000000000000000000000
0.1   0 01111111011 1001100110011001100110011001100110011001100110011010
0.2   0 01111111100 1001100110011001100110011001100110011001100110011010
0.3   0 01111111101 0011001100110011001100110011001100110011001100110011
-2.0  1 10000000000 0000000000000000000000000000000000000000000000000000</div>
<p>Nhìn dòng <code>0.1</code>: phần định trị là <code>1001 1001 1001 …</code> lặp đi lặp lại rồi bị cắt, bit cuối làm tròn lên thành <code>…1010</code>. Dòng <code>0.5</code> thì sạch (0 toàn bộ) vì 0,5 = 2<sup>−1</sup> biểu diễn đúng. <strong>Chỉ những số là tổng của các luỹ thừa 2 (0,5; 0,25; 0,75…) mới chính xác</strong>; hầu hết số thập phân "đẹp" thì không. Giá trị <em>thật sự</em> mà <code>double</code> 0,1 đang chứa, in bằng <code>new BigDecimal(double)</code> (không làm tròn):</p>
<div class="out">---- gia tri THAT cua double 0.1, 0.2, 0.3 ----
new BigDecimal(0.1) = 0.1000000000000000055511151231257827021181583404541015625
new BigDecimal(0.2) = 0.200000000000000011102230246251565404236316680908203125
new BigDecimal(0.3) = 0.299999999999999988897769753748434595763683319091796875
0.1 + 0.2 that su   = 0.3000000000000000444089209850062616169452667236328125</div>
<p>Vậy <code>0.1</code> trong máy là 0,1000000000000000055…, <code>0.2</code> là 0,2000000000000000111…; cộng lại cho <strong>0,3000000000000000444…</strong>, trong khi số <code>double</code> gần 0,3 nhất lại là 0,29999999999999998889…. Hai số đó <strong>khác nhau đúng một bước (1 ulp)</strong> nên <code>==</code> sai, và <code>Double.toString</code> in số rút gọn ngắn nhất còn phân biệt được nó với các số lân cận: <code>0.30000000000000004</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc "0.1" trong mã</span><span class="lz-d">Trình biên dịch đổi sang <code>double</code> gần nhất: 0,1000000000000000055…</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Cộng hai số nhị phân</span><span class="lz-d">0,1000…055 + 0,2000…111 = 0,3000…166 (chính xác về toán học).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Làm tròn về số double gần nhất</span><span class="lz-d">Kết quả lại phải khớp lưới 64 bit → 0,3000000000000000444… (≠ double của 0,3).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">In ra</span><span class="lz-d"><code>Double.toString</code> chọn chuỗi ngắn nhất xác định đúng số này: <code>0.30000000000000004</code>.</span></div>
</div>
<p>Những điều còn lại của họ số thực (output phần sau của cùng chương trình):</p>
<div class="out">---- khoang cach giua hai so lien ke ----
Math.ulp(1.0)   = 2.220446049250313E-16
Math.ulp(1e6)   = 1.1641532182693481E-10
Math.ulp(1e16)  = 2.0
2^53 + 1 (long)    = 9007199254740993   sang double = 9007199254740992
(float) 16777217   = 16777216
---- gia tri dac biet ----
1 / 0.0 = Infinity   -1 / 0.0 = -Infinity   0.0 / 0.0 = NaN
NaN == NaN : false   Double.valueOf(NaN).equals(NaN) : true   isNaN : true
0.0 == -0.0 : true   Double.valueOf(0.0).equals(-0.0) : false   Double.compare(0.0, -0.0) = 1
HashSet&lt;Double&gt; them hai NaN -&gt; size 1
1 / 0 (int) -&gt; ArithmeticException: / by zero
(int) NaN = 0   (int) 1e20 = 2147483647   (long) -1e30 = -9223372036854775808
Double.MIN_VALUE = 4.9E-324   Double.MAX_VALUE + 1 == MAX : true
---- so sanh voi sai so ----
Math.abs(x - y) = 5.551115123125783E-17   &lt; 1e-9 : true
float 0.1f nhu double = 0.10000000149011612</div>
<ul>
<li><strong>Lưới số thưa dần khi số lớn dần</strong>: khoảng cách hai số kề nhau (<code>Math.ulp</code>) là 2,2 × 10<sup>−16</sup> ở 1,0 nhưng <strong>2,0 ở 10<sup>16</sup></strong>. Số nguyên lớn hơn 2<sup>53</sup> đổi sang <code>double</code> là mất độ chính xác: 2<sup>53</sup> + 1 = 9007199254740993 trở thành …992. Với <code>float</code> (24 bit định trị) chuyện này xảy ra từ 16.777.217. Đây là lý do <strong>id 64 bit không nên đi qua <code>double</code></strong> (nên khi Node.js nhận id Snowflake dạng số nó làm tròn mất: xem output Node bên dưới).</li>
<li><strong><code>NaN</code> (không phải số)</strong>: <code>NaN == NaN</code> là <code>false</code>, nhưng <code>Double.valueOf(NaN).equals(NaN)</code> là <code>true</code> (để <code>HashSet</code> hoạt động: hai <code>NaN</code> chỉ ra một phần tử). Muốn kiểm: <code>Double.isNaN(x)</code>.</li>
<li><strong><code>-0.0</code></strong>: <code>0.0 == -0.0</code> là <code>true</code> nhưng <code>equals</code> là <code>false</code> và <code>Double.compare(0.0, -0.0)</code> là 1 — hai quy tắc so sánh khác nhau, cùng hậu quả như <code>BigDecimal</code> ở mục sau.</li>
<li><strong>Chia số thực cho 0 không ném lỗi</strong> (cho <code>Infinity</code>/<code>NaN</code>), còn chia <code>int</code> cho 0 ném <code>ArithmeticException: / by zero</code>.</li>
<li><strong>Ép <code>double</code> → <code>int</code>/<code>long</code> "bão hoà"</strong>, không quay vòng: <code>(int) NaN = 0</code>, <code>(int) 1e20 = 2147483647</code>, <code>(long) -1e30 = Long.MIN_VALUE</code>.</li>
<li><strong>So sánh có dung sai</strong>: <code>Math.abs(x - y) &lt; 1e-9</code> cho <code>true</code>. Ngưỡng không có giá trị "đúng cho mọi lúc" — chọn theo độ lớn của dữ liệu (dung sai tương đối khi số rất lớn).</li>
</ul>
<p><strong>Còn <code>0.1f + 0.2f == 0.3f</code> ra <code>true</code>?</strong> Đừng kết luận <code>float</code> chính xác hơn. <code>float</code> chỉ có 24 bit định trị nên làm tròn <strong>thô hơn</strong> <code>double</code> (53 bit): tổng 0,1f + 0,2f bị làm tròn về đúng cùng số <code>float</code> với <code>0.3f</code>, tức sai số hai phía vô tình triệt tiêu nhau. Đổi vài số khác là hết (<code>0.1f + 0.6f == 0.7f</code> ra <code>false</code>):</p>
<pre><code class="language-java">    public static void main(String[] args) {
        System.out.println("0.1f + 0.2f == 0.3f : " + (0.1f + 0.2f == 0.3f));
        System.out.println("0.1f + 0.6f == 0.7f : " + (0.1f + 0.6f == 0.7f));
        System.out.println("0.1 + 0.2 == 0.3    : " + (0.1 + 0.2 == 0.3));
    }</code></pre>
<div class="out">0.1f + 0.2f == 0.3f : true
0.1f + 0.6f == 0.7f : false
0.1 + 0.2 == 0.3    : false</div>
<p>Từ <strong>JDK 17</strong> (JEP 306) mọi phép tính số thực đều theo ngữ nghĩa "strict" như IEEE 754, nên từ khoá <code>strictfp</code> bạn có thể gặp trong tài liệu Java 8 trở thành thừa.</p>
<div class="callout ok"><p><strong>So với Node.js</strong> — chạy <code>09-node-so-sanh.js</code> (Node v26.8.1):</p>
<div class="out">0.1 + 0.2        = 0.30000000000000004
0.1 + 0.2 === 0.3: false
typeof 1, 1.5    = number number (chi co mot kieu so: double)
MAX_SAFE_INTEGER = 9007199254740991
2**53, 2**53 + 1 = 9007199254740992 9007199254740992
2**31 | 0        = -2147483648 (toan tu bit ep ve int32)
2147483647 + 1   = 2147483648 (khong tran, vi la double)
9007199254740993n + 2n = 9007199254740995n (BigInt, chinh xac)
0.1 * 3          = 0.30000000000000004  Number(0.1).toFixed(20) = 0.10000000000000000555
Object.is(NaN, NaN) = true  NaN === NaN = false
(1.005).toFixed(2) = 1.00
JSON.stringify({id: 9007199254740993}) = {"id":9007199254740992}</div>
<p>Cùng <code>0.30000000000000004</code>; <code>Number.MAX_SAFE_INTEGER</code> là 2<sup>53</sup> − 1 và <code>9007199254740993</code> đi qua <code>JSON.parse</code> thành …992 (id lớn qua JSON số làm hỏng dữ liệu — Java <code>long</code> chứa đủ, nên API hay trả id dạng <strong>chuỗi</strong> khi client là JavaScript). <code>BigInt</code> của JS gần với <code>BigInteger</code> của Java; còn "số thập phân đúng" thì JS không có sẵn (Java có <code>BigDecimal</code>). Một chi tiết nhỏ: <code>(1.005).toFixed(2)</code> ra <code>1.00</code> — cái bẫy làm tròn tiền ở cả hai ngôn ngữ, và mục sau sẽ sửa nó.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng double/float cho tiền, hoặc so sánh số thực bằng ==.</strong> Cộng 0,1 mười lần ra <code>0.9999999999999999</code> (dòng 6 của output), <code>1.1 * 3 = 3.3000000000000003</code>, <code>(int) ((0.1 + 0.7) * 10)</code> ra <strong>7</strong> thay vì 8. Mỗi phép nhỏ chỉ lệch 10<sup>−16</sup>, nhưng <code>==</code>, <code>if (tong == 100.0)</code>, ép <code>int</code> hay <code>Math.floor</code> sẽ biến lệch nhỏ thành quyết định sai. <code>double</code> hợp với khoa học, đồ hoạ, thống kê — những nơi sai số tương đối chấp nhận được; không hợp với số dư tài khoản, hoá đơn, tỷ giá.</p></div>

<h3>7. BigDecimal: số thập phân chính xác, và cái giá của nó</h3>
<p><strong><code>BigDecimal</code></strong> (số thập phân độ chính xác tuỳ ý) lưu một số dưới dạng <strong>giá trị không tỷ lệ (unscaled value) × 10<sup>−scale</sup></strong>. Số 2.00 là <code>unscaledValue = 200</code>, <code>scale = 2</code>; số 2.0 là 20 và 1. Hai số <strong>bằng nhau về toán học nhưng khác nhau về cách ghi</strong> — giống "2 tấn" và "2.000 kg" ghi trên hai tờ hoá đơn khác nhau. Nhìn vào mã JDK 21 (<code>BigDecimal.java</code>, các trường ở dòng 331–371: <code>intVal</code> kiểu <code>BigInteger</code>, <code>scale</code>, và <code>intCompact</code> — bản <code>long</code> để tăng tốc khi số nhỏ):</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">unscaledValue (số nguyên lớn)</div><div class="lz-nsub">"2.00" → 200; "2.0" → 20; "19.99" → 1999. Lưu trong <code>intCompact</code> (<code>long</code>) khi vừa, ngược lại trong <code>intVal</code> (<code>BigInteger</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">scale (số chữ số sau dấu phẩy)</div><div class="lz-nsub">"2.00" → 2; "2.0" → 1; "1e3" → −3 (số mũ có thể âm).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Giá trị = unscaledValue × 10<sup>−scale</sup></div><div class="lz-nsub">Bất biến (immutable): <code>a.add(b)</code> trả đối tượng <strong>mới</strong>, <code>a</code> không đổi — viết <code>a.add(b);</code> mà không gán lại là mất kết quả.</div></div></div>
</div>
<p>Và đây là <code>equals</code>, <code>hashCode</code>, <code>compareTo</code> thật của JDK 21:</p>
<pre><code class="language-java">    public boolean equals(Object x) {
        if (!(x instanceof BigDecimal xDec))
            return false;
        if (x == this)
            return true;
        if (scale != xDec.scale)
            return false;
        long s = this.intCompact;
        long xs = xDec.intCompact;
        if (s != INFLATED) {
            if (xs == INFLATED)
                xs = compactValFor(xDec.intVal);
            return xs == s;
        } else if (xs != INFLATED)
            return xs == compactValFor(this.intVal);
…
    public int hashCode() {
        if (intCompact != INFLATED) {
            long val2 = (intCompact &lt; 0)? -intCompact : intCompact;
            int temp = (int)( ((int)(val2 &gt;&gt;&gt; 32)) * 31  +
                              (val2 &amp; LONG_MASK));
            return 31*((intCompact &lt; 0) ?-temp:temp) + scale;
        } else
            return 31*intVal.hashCode() + scale;
    }
…
    public int compareTo(BigDecimal val) {
        // Quick path for equal scale and non-inflated case.
        if (scale == val.scale) {
            long xs = intCompact;
            long ys = val.intCompact;
            if (xs != INFLATED &amp;&amp; ys != INFLATED)
                return xs != ys ? ((xs &gt; ys) ? 1 : -1) : 0;
        }</code></pre>
<p>Chú thích các tên trong mã trên: <code>intCompact</code> là giá trị không tỷ lệ khi nó <strong>vừa trong một <code>long</code></strong> (đường nhanh). Nếu số quá lớn để vừa trong <code>long</code> thì <code>intCompact == INFLATED</code> (<code>INFLATED</code> là giá trị đánh dấu, bằng <code>Long.MIN_VALUE</code>) nghĩa là "đừng đọc <code>intCompact</code>, dữ liệu nằm trong <code>intVal</code> (một <code>BigInteger</code>)". <code>compactValFor(intVal)</code> đổi <code>BigInteger</code> về <code>long</code> nếu vừa (không vừa thì trả <code>INFLATED</code>) để so với số kia; <code>LONG_MASK</code> (<code>0xffffffffL</code>) lấy 32 bit thấp của một <code>long</code> như số không dấu khi trộn vào mã băm.</p>
<p>Hai điều đọc ra từ mã: <code>equals</code> có dòng <code>if (scale != xDec.scale) return false;</code> — <strong>khác scale là khác nhau</strong>; và <code>hashCode</code> có <code>+ scale</code>. Còn <code>compareTo</code> so <strong>giá trị toán học</strong> (sau khi cân scale, phần phía dưới hàm). Hợp đồng của <code>Comparable</code> ghi rõ <code>compareTo</code> không bắt buộc nhất quán với <code>equals</code> — <code>BigDecimal</code> là ví dụ của chính Javadoc. Chạy thử (<code>java TienBac.java</code>):</p>
<pre><code class="language-java">        System.out.println("---- ba cach tao 0.1 ----");
        System.out.println("new BigDecimal(0.1)      = " + new BigDecimal(0.1));
        System.out.println("BigDecimal.valueOf(0.1)  = " + BigDecimal.valueOf(0.1));
        System.out.println("new BigDecimal(&#92;"0.1&#92;")    = " + new BigDecimal("0.1"));
        BigDecimal t = new BigDecimal("0.1").add(new BigDecimal("0.2"));
        System.out.println("&#92;"0.1&#92;" + &#92;"0.2&#92;" == &#92;"0.3&#92;" : " + t.equals(new BigDecimal("0.3")));
        System.out.println("---- equals khac compareTo ----");
        BigDecimal a = new BigDecimal("2.0"), b = new BigDecimal("2.00");
        System.out.println("scale 2.0 = " + a.scale() + ", unscaledValue = " + a.unscaledValue() + "   |   scale 2.00 = " + b.scale() + ", unscaledValue = " + b.unscaledValue());
        System.out.println("equals    : " + a.equals(b));
        System.out.println("compareTo : " + a.compareTo(b));
        System.out.println("hashCode  : " + a.hashCode() + " vs " + b.hashCode());
        Set&lt;BigDecimal&gt; hs = new HashSet&lt;&gt;(java.util.List.of(a));
        System.out.println("HashSet chua 2.0, contains(2.00) : " + hs.contains(b));
        Set&lt;BigDecimal&gt; ts = new TreeSet&lt;&gt;(java.util.List.of(a));
        System.out.println("TreeSet chua 2.0, contains(2.00) : " + ts.contains(b));
        ts.add(b);
        System.out.println("TreeSet them 2.00 -&gt; size " + ts.size() + "   |   HashSet them 2.00 -&gt; size " + addSize(hs, b));
        Map&lt;BigDecimal, String&gt; m = new HashMap&lt;&gt;();
        m.put(new BigDecimal("1.5"), "mot ruoi");
        System.out.println("HashMap.get(1.50) = " + m.get(new BigDecimal("1.50")));
        System.out.println("stripTrailingZeros: 2.00 -&gt; " + b.stripTrailingZeros() + "   equals 2 : " + b.stripTrailingZeros().equals(new BigDecimal("2")));
        BigDecimal tram = new BigDecimal("100");
        System.out.println("100.stripTrailingZeros() = " + tram.stripTrailingZeros() + "   toPlainString = " + tram.stripTrailingZeros().toPlainString());</code></pre>
<div class="out">---- ba cach tao 0.1 ----
new BigDecimal(0.1)      = 0.1000000000000000055511151231257827021181583404541015625
BigDecimal.valueOf(0.1)  = 0.1
new BigDecimal("0.1")    = 0.1
"0.1" + "0.2" == "0.3" : true
---- equals khac compareTo ----
scale 2.0 = 1, unscaledValue = 20   |   scale 2.00 = 2, unscaledValue = 200
equals    : false
compareTo : 0
hashCode  : 621 vs 6202
HashSet chua 2.0, contains(2.00) : false
TreeSet chua 2.0, contains(2.00) : true
TreeSet them 2.00 -&gt; size 1   |   HashSet them 2.00 -&gt; size 2
HashMap.get(1.50) = null
stripTrailingZeros: 2.00 -&gt; 2   equals 2 : true
100.stripTrailingZeros() = 1E+2   toPlainString = 100</div>
<ul>
<li><strong>Ba cách tạo 0.1</strong>: <code>new BigDecimal(0.1)</code> lấy <strong>giá trị thật</strong> của <code>double</code> (0,1000000000000000055…) — sai điều bạn muốn. <code>BigDecimal.valueOf(0.1)</code> đi qua <code>Double.toString</code> nên ra "0.1" (JDK: <code>new BigDecimal(Double.toString(val))</code>). <code>new BigDecimal("0.1")</code> chính xác tuyệt đối. <strong>Luôn tạo từ chuỗi</strong> (lấy từ JSON, từ ô nhập, từ cột DB), hoặc <code>valueOf(long)</code>, hoặc <code>valueOf(double)</code> khi bắt buộc nhận <code>double</code>.</li>
<li><strong><code>equals</code> sai, <code>compareTo</code> bằng 0</strong> cho 2.0 và 2.00; <code>hashCode</code> 621 so với 6202. Hệ quả dây chuyền: <strong><code>HashSet</code>/<code>HashMap</code> không tìm thấy khoá</strong> (<code>contains(2.00)</code> false, <code>get(1.50)</code> ra <code>null</code> dù có khoá 1.5) vì cả <code>hashCode</code> lẫn <code>equals</code> đều khác; <strong><code>TreeSet</code>/<code>TreeMap</code> lại coi chúng là một</strong> (chỉ dùng <code>compareTo</code>): thêm 2.00 vào set đã có 2.0 vẫn size 1, trong khi <code>HashSet</code> lên size 2. Cùng kiểu dữ liệu, hai cấu trúc cho hai đáp án — nguồn của lỗi "mất đơn hàng khi gộp theo giá" (xem tiếp bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-3-hop-dong-doi-tuong">2.3</a> về <code>compareTo</code> nhất quán với <code>equals</code>).</li>
<li><strong>Chuẩn hoá</strong> bằng <code>stripTrailingZeros()</code> (2.00 → 2, lúc đó <code>equals</code> trả <code>true</code>) — nhưng <code>100.stripTrailingZeros()</code> ra <code>1E+2</code> (scale âm). In ra màn hình/JSON dùng <code>toPlainString()</code> = <code>100</code>. Một khoá HashMap kiểu <code>BigDecimal</code> nên được chuẩn hoá (cùng scale) trước khi <code>put</code>/<code>get</code>.</li>
</ul>
<h4>Làm tròn tiền: <code>setScale</code> và <code>RoundingMode</code></h4>
<p>Cắt bớt chữ số thì phải <strong>nói rõ cắt kiểu nào</strong>. <code>RoundingMode</code> có tám chế độ; năm chế độ hay gặp, xem trên số âm cho chắc (output chạy thật):</p>
<div class="out">---- lam tron ve so nguyen (scale 0) ----
gia tri HALF_UP  HALF_EVEN  DOWN   CEILING  FLOOR 
2.5     3        2          2      3        2     
3.5     4        4          3      4        3     
-2.5    -3       -2         -2     -2       -3    
-3.5    -4       -4         -3     -3       -4    
2.4     2        2          2      3        2     
---- lam tron ve 2 chu so thap phan ----
1.005  HALF_UP 1.01  HALF_EVEN 1.00  | double: Math.round(x*100)/100.0 = 1.0, %.2f = 1.01
1.015  HALF_UP 1.02  HALF_EVEN 1.02  | double: Math.round(x*100)/100.0 = 1.01, %.2f = 1.02
1.025  HALF_UP 1.03  HALF_EVEN 1.02  | double: Math.round(x*100)/100.0 = 1.02, %.2f = 1.03
2.675  HALF_UP 2.68  HALF_EVEN 2.68  | double: Math.round(x*100)/100.0 = 2.68, %.2f = 2.68</div>
<ul>
<li><strong>HALF_UP</strong> ("làm tròn học sinh"): .5 đi ra xa số 0: 2,5 → 3 và −2,5 → −3. <strong>HALF_EVEN</strong> ("làm tròn của ngân hàng"): .5 đi về số chẵn gần nhất: 2,5 → 2, 3,5 → 4 — cộng nhiều con số thì sai số không dồn một phía. Hai chế độ cho kết quả khác nhau chính ở trường hợp đúng .5 — <strong>quy định kế toán/hợp đồng của sản phẩm</strong> chọn chế độ nào, không phải lập trình viên chọn theo cảm tính.</li>
<li><strong>DOWN</strong> cắt về 0; <strong>CEILING</strong> làm tròn về +∞; <strong>FLOOR</strong> về −∞ (khác DOWN với số âm: −2,5 DOWN → −2 còn FLOOR → −3).</li>
<li>So với <code>double</code>: <code>1.005</code> HALF_UP bằng <code>BigDecimal</code> cho <strong>1.01</strong>, còn <code>Math.round(1.005 * 100) / 100.0</code> cho <strong>1.0</strong> — vì <code>double</code> 1.005 thật ra là 1.00499999999999989…; <code>String.format("%.2f", 1.005)</code> lại ra 1.01 (kết quả này tuỳ cách <code>Formatter</code> xử lý, không phải điều bạn nên dựa vào — hai dòng đầu cho thấy cùng một số, hai cách làm tròn, hai đáp án). Dùng <code>BigDecimal</code> với <code>RoundingMode</code> rõ ràng thì kết quả không phụ thuộc may rủi như vậy.</li>
</ul>
<p>Chia và phân bổ — phần của bộ output còn lại:</p>
<div class="out">setScale(1) khong chi che do: Rounding necessary
---- chia ----
1 / 3 khong chi cach lam tron: Non-terminating decimal expansion; no exact representable decimal result.
1 / 3, 5 chu so thap phan   = 0.33333
1 / 3, MathContext(5)       = 0.33333
1 / 8 (chia het)            = 0.125
---- hoa don: VND (khong le) va USD (2 le) ----
VAT 8% cua 19990      = 1599.20 (scale 2)  -&gt; setScale(0, HALF_UP) = 1599
3 x 19.99 x 8.25%   = 4.947525  -&gt; 4.95
chia 100.00 cho 3 nguoi: moi nguoi 33.33, du 0.01 (phai co noi nhan so du)
---- tien bang long don vi nho nhat ----
1999 xu x 3 = 5997 xu = 59.97
---- gioi han cua BigDecimal ----
BigDecimal("1e3") = 1E+3   toPlainString = 1000   scale = -3</div>
<ul>
<li><code>setScale(1)</code> không kèm chế độ khi cần làm tròn → <code>ArithmeticException: Rounding necessary</code>. <code>1 / 3</code> không kèm cách làm tròn → <code>ArithmeticException: Non-terminating decimal expansion</code> (số thập phân vô hạn) — cả hai là <strong>cố ý</strong>: Java không cho "tự đoán" làm tròn. Cho tiền hãy viết <code>divide(x, scale, RoundingMode)</code>; cho tính toán khoa học dùng <code>divide(x, new MathContext(5))</code> (5 <em>chữ số có nghĩa</em>).</li>
<li>VAT 8% của 19.990 đồng là 1599,20 → <code>setScale(0, HALF_UP)</code> = 1599 (đồng không có phần lẻ). Hoá đơn USD: 3 × 19,99 × 8,25% = 4,947525 → <strong>4,95</strong>. Làm tròn <strong>một lần ở cuối</strong> mỗi dòng hoặc mỗi hoá đơn theo quy tắc nghiệp vụ, đừng làm tròn trung gian rồi cộng.</li>
<li><strong>Chia 100,00 cho 3 người</strong>: 33,33 mỗi người, <strong>dư 0,01</strong>. Tổng các phần phải bằng đúng tổng ban đầu — phải có quy tắc ai nhận phần dư (người đầu tiên, người cuối cùng…). Đó là bài toán "phân bổ" (allocation) của phần mềm tiền; không làm thì sổ sách lệch từng xu.</li>
<li><strong>Cách thứ ba</strong>: lưu tiền bằng <code>long</code> theo <strong>đơn vị nhỏ nhất</strong> (xu, hoặc đồng với VND): <code>1999 × 3 = 5997</code> xu, in ra 59,97. Rất nhanh, không sai số, dễ lưu vào cột <code>BIGINT</code>; hợp khi chỉ cộng/trừ/nhân số nguyên. Tiền có thuế phần trăm, tỷ giá, lãi → <code>BigDecimal</code> (và cột <code>NUMERIC(p, s)</code> trong cơ sở dữ liệu — xem <a href="/courses/postgresql">khoá PostgreSQL</a>).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — BigDecimal có bốn cách "tự bắn vào chân".</strong> (1) <code>new BigDecimal(0.1)</code> — nhận <code>double</code> đã sai sẵn; dùng chuỗi. (2) <code>a.equals(b)</code> để so số tiền — 2.0 ≠ 2.00; dùng <code>a.compareTo(b) == 0</code>. (3) <code>divide</code> không kèm scale/làm tròn — nổ <code>ArithmeticException</code> ở production khi gặp chia ra số vô hạn. (4) <code>BigDecimal</code> bất biến: <code>total.add(x);</code> không gán lại thì <code>total</code> không đổi. Thêm một ý: <code>BigDecimal</code> làm khoá của <code>HashMap</code> thì phải chuẩn hoá scale (<code>setScale(2, …)</code>) trước.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Review code</strong>: bắt (a) <code>==</code> giữa các wrapper/<code>Long</code> id; (b) <code>double</code>/<code>float</code> cho tiền, giá, tỷ giá; (c) <code>int</code> cho tiền VND tổng, id, thời gian tính mili-giây; (d) <code>new BigDecimal(double)</code>; (e) <code>equals</code> để so tiền; (f) ép kiểu thu hẹp <code>(int) someLong</code> không kiểm. Công cụ phân tích tĩnh (SpotBugs, SonarQube, Error Prone — tuỳ nhóm cài) thường có luật cho một số mẫu này; đừng chỉ dựa vào chúng.</li>
<li><strong>Mô hình dữ liệu</strong>: cột tiền là <code>NUMERIC(p, s)</code>, entity là <code>BigDecimal</code> với <code>precision</code>/<code>scale</code> khai báo; quy tắc làm tròn ghi trong tài liệu nghiệp vụ và <strong>nằm ở một lớp duy nhất</strong> (ví dụ <code>Money</code>), không rải <code>setScale</code> khắp nơi. Trong DTO, chỉ dùng <code>Integer</code>/<code>Long</code> cho trường thật sự nullable.</li>
<li><strong>JSON và API</strong>: số lớn hơn 2<sup>53</sup> (id Snowflake, số dư rất lớn) trả về dạng chuỗi cho client JavaScript; tiền nên đi qua API dạng chuỗi hoặc dạng đơn vị nhỏ nhất, kèm mã tiền tệ.</li>
<li><strong>Cờ biên dịch</strong>: bật <code>-Xlint:all</code> (và <code>-g</code>) trong build để thấy cảnh báo <code>new Integer</code>, <code>synchronized</code> trên value-based và có tên biến trong helpful NPE.</li>
<li><strong>Kiểm thử</strong>: kiểm thử số tiền ở các giá trị biên: <code>0</code>, <code>-1</code>, số có 3 chữ số thập phân đúng .5, <code>Integer.MAX_VALUE</code>/<code>Long.MAX_VALUE</code>, và cả các số 127/128 khi cần chạm cache.</li>
</ul>
<div class="note-ct"><p><strong>Liên hệ dự án CTCache của khoá:</strong> máy chủ cache sẽ lưu thời điểm hết hạn (TTL) bằng <code>long</code> mili-giây (không phải <code>int</code> — đã thấy vì sao ở mục 2) và bộ đếm <code>hit/miss</code> bằng <code>LongAdder</code>. Khoá/giá trị là kiểu bất biến; nếu bạn cho phép khoá <code>BigDecimal</code> thì phải chuẩn hoá scale — Mốc dự án chương 2 (bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-4-lab">2.4</a>) sẽ đòi đúng chuyện này.</p></div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Fresher)</strong> "<code>Integer a = 127, b = 127; Integer c = 128, d = 128;</code> — <code>a == b</code> và <code>c == d</code> cho kết quả gì? Vì sao?"</p>
<p><em>Trả lời mẫu:</em> <code>a == b</code> là true, <code>c == d</code> là false. Autoboxing gọi <code>Integer.valueOf</code>, hàm này trả đối tượng có sẵn trong <code>IntegerCache</code> cho −128…127, còn ngoài dải thì tạo đối tượng mới; <code>==</code> trên hai tham chiếu so địa chỉ. <em>Đào sâu "vì sao":</em> "Dải cache có đổi được không, và ai bắt buộc −128…127?" → JLS §5.1.7 chỉ bảo đảm dải này cho <code>Integer</code>/<code>Short</code>/<code>Byte</code>/<code>Character</code>/<code>Boolean</code> (với giá trị là hằng); cache của <code>Long</code> là hành vi của JDK, đừng dựa vào; cận trên của <code>Integer</code> đổi được bằng <code>-XX:AutoBoxCacheMax</code> (thuộc tính <code>java.lang.Integer.IntegerCache.high</code>), cận dưới cố định; mã không được phụ thuộc. <em>Lỗi hay gặp:</em> trả lời "vì Integer là hằng nên cache" hoặc "128 so sánh giá trị nên đúng"; hoặc không nói được cách sửa (<code>equals</code>).</p>
<p><strong>2. (1–2 năm)</strong> "Vì sao <code>0.1 + 0.2 != 0.3</code>? Tính tiền thì dùng gì?"</p>
<p><em>Trả lời mẫu:</em> <code>double</code> theo IEEE 754 nhị phân; 0,1 và 0,2 không có biểu diễn hữu hạn nên mỗi số bị cắt, tổng lệch 1 ulp so với 0,3. Tiền dùng <code>BigDecimal</code> tạo từ chuỗi + <code>setScale</code> và <code>RoundingMode</code> rõ ràng, hoặc <code>long</code> đơn vị nhỏ nhất. <em>Đào sâu:</em> "<code>BigDecimal.valueOf(0.1)</code> khác <code>new BigDecimal(0.1)</code> chỗ nào?" → cái trước đi qua <code>Double.toString</code> ra "0.1"; cái sau lấy giá trị nhị phân thật 0,1000000000000000055…. <em>Lỗi hay gặp:</em> nói "dùng float cho chính xác hơn" hoặc "làm tròn 2 chữ số là hết lỗi".</p>
<p><strong>3. (1–2 năm)</strong> "<code>int count = map.get(key);</code> chạy ổn trên máy bạn, lên production thì NPE. Vì sao? Sửa thế nào?"</p>
<p><em>Trả lời mẫu:</em> <code>Map.get</code> trả <code>Integer</code> null khi thiếu khoá; gán sang <code>int</code> gọi <code>intValue()</code> trên null. Sửa bằng <code>getOrDefault</code>, <code>merge</code>, hoặc kiểm null tường minh. <em>Đào sâu:</em> "<code>flag ? 1 : null</code> và <code>flag ? 1 : boxedNull</code> khác nhau thế nào?" → kiểu của toán tử điều kiện theo JLS §15.25: <code>int</code> với <code>Integer</code> ra <code>int</code> nên mở hộp. <em>Lỗi hay gặp:</em> bắt <code>NullPointerException</code> thay vì sửa gốc; quên rằng thông báo helpful NPE (JDK 14+) nói rõ biểu thức nào null.</p>
<p><strong>4. (3–4 năm)</strong> "<code>new BigDecimal("2.0").equals(new BigDecimal("2.00"))</code> — kết quả? Hậu quả với HashMap và TreeMap?"</p>
<p><em>Trả lời mẫu:</em> false vì <code>equals</code> so cả <code>scale</code>; <code>compareTo</code> trả 0. <code>HashMap</code>/<code>HashSet</code> dùng <code>hashCode</code> + <code>equals</code> nên coi là hai khoá khác nhau; <code>TreeMap</code>/<code>TreeSet</code> dùng <code>compareTo</code> nên coi là một khoá — hai cấu trúc cho hai đáp án. Cách xử lý: chuẩn hoá scale hoặc <code>stripTrailingZeros</code> rồi mới làm khoá, hoặc so bằng <code>compareTo</code>. <em>Đào sâu:</em> "Tại sao JDK không sửa <code>equals</code> cho bằng nhau?" → vì 2.0 và 2.00 mang <strong>độ chính xác (precision) khác nhau</strong> (hai chữ số có nghĩa so với ba), nên Javadoc coi chúng là hai giá trị khác nhau — <code>BigDecimal</code> là "giá trị kèm độ chính xác". Đổi <code>equals</code> bây giờ sẽ phá tương thích ngược với mã đang chạy (khoá <code>HashMap</code>, kết quả so sánh đã lưu). Việc so theo giá trị toán học thì <code>compareTo</code> đã có sẵn. <em>Lỗi hay gặp:</em> không biết <code>stripTrailingZeros</code> trả <code>1E+2</code> cho 100 và quên <code>toPlainString</code>.</p>
<p><strong>5. (3–4 năm)</strong> "Vì sao <code>Math.abs(Integer.MIN_VALUE)</code> trả về số âm? Chỗ nào trong code thật có thể dính?"</p>
<p><em>Trả lời mẫu:</em> bù hai có một số âm nhiều hơn số dương (−2<sup>31</sup> không có đối ứng +2<sup>31</sup> trong 32 bit), nên đảo dấu tràn về chính nó. Dính khi dùng <code>Math.abs(hash) % n</code> chọn shard/bucket, hay <code>Math.abs(random.nextInt())</code>; sửa bằng <code>Math.floorMod</code> hoặc <code>Math.absExact</code> (ném lỗi). <em>Đào sâu:</em> "<code>(lo + hi) / 2</code> có lỗi gì? Vì sao <code>&gt;&gt;&gt; 1</code> chữa được?" → tổng tràn thành số âm; <code>&gt;&gt;&gt;</code> coi 32 bit là không dấu nên 3,5 tỷ chia đôi được 1,75 tỷ. <em>Lỗi hay gặp:</em> nghĩ chỉ <code>abs</code> là có vấn đề, mà không nhận ra toàn bộ phép nhân/cộng <code>int</code> đều tràn im lặng.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Gõ tệp <code>HoaDon.java</code> (hoặc lấy <code>10-thuc-hanh-hoa-don.java</code> trong thư mục chạy của bài) — chương trình tính hoá đơn có <strong>bốn lỗi cố ý</strong>. Chạy <code>java HoaDon.java</code> và đối chiếu output lỗi.</li>
<li>Sửa lỗi A (<code>cungSoLuong</code> so <code>==</code> trên Integer) để 500 và 500 cho <code>true</code>.</li>
<li>Sửa lỗi B: tổng 0,10 + 0,20 + 0,30 phải in <code>0.60</code> — dùng <code>BigDecimal</code> tạo từ chuỗi (đổi mảng đầu vào thành <code>String[]</code>).</li>
<li>Sửa lỗi C: <code>tongXu("but", 1_200_000)</code> phải ra <code>2398800000</code> (đổi sang <code>long</code>) và dùng <code>Math.multiplyExact</code> để các tràn khác ném lỗi thay vì im lặng.</li>
<li>Sửa lỗi D: món không có trong bảng giá ném <code>IllegalArgumentException("mon khong co: tui")</code> thay vì NPE.</li>
</ol>
<p><strong>Đạt khi:</strong> output là <code>A … true</code> cho cả hai lần, dòng B in <code>0.60</code>, dòng C in <code>2398800000 xu</code>, dòng D in thông điệp của <code>IllegalArgumentException</code>; và bạn giải thích được từng lỗi bằng một câu có dẫn mã nguồn JDK hoặc bytecode.</p></div>
<p>Output của bản <strong>chưa sửa</strong> để bạn đối chiếu:</p>
<div class="out">A  cungSoLuong(100, 100) = true
A  cungSoLuong(500, 500) = false
B  tong 3 mon 0.10 + 0.20 + 0.30 = 0.6000000000000001
C  100000 but = 199900000 xu
C  1200000 but = -1896167296 xu
D  NPE: Cannot invoke "java.lang.Integer.intValue()" because the return value of "java.util.Map.get(Object)" is null</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">primitive type (kiểu nguyên thuỷ)</span><span class="v">Kiểu số/ký tự/logic lưu thẳng giá trị, không phải đối tượng, không thể null.</span></div>
<div class="kv"><span class="k">wrapper class (lớp bao)</span><span class="v">Lớp đối tượng ứng với một kiểu nguyên thuỷ (<code>Integer</code> cho <code>int</code>…), có thể null.</span></div>
<div class="kv"><span class="k">autoboxing / unboxing (tự đóng/mở hộp)</span><span class="v">Trình biên dịch tự chèn <code>valueOf</code> / <code>intValue</code> để đổi qua lại giữa kiểu nguyên thuỷ và lớp bao.</span></div>
<div class="kv"><span class="k">IntegerCache (bộ nhớ đệm Integer)</span><span class="v">Mảng 256 đối tượng <code>Integer</code> từ −128 đến 127 dùng chung toàn JVM; cận trên chỉnh được.</span></div>
<div class="kv"><span class="k">overflow (tràn số)</span><span class="v">Kết quả vượt dải kiểu; với số nguyên Java chỉ giữ các bit thấp và không báo lỗi.</span></div>
<div class="kv"><span class="k">two's complement (số bù hai)</span><span class="v">Cách biểu diễn số nguyên có dấu; dải âm nhiều hơn dải dương một giá trị.</span></div>
<div class="kv"><span class="k">IEEE 754</span><span class="v">Chuẩn số thực nhị phân: 1 bit dấu, số mũ, phần định trị; <code>double</code> = 64 bit.</span></div>
<div class="kv"><span class="k">ulp (unit in the last place — bước nhỏ nhất)</span><span class="v">Khoảng cách giữa một số <code>double</code> và số kề nó; lớn dần khi số lớn dần.</span></div>
<div class="kv"><span class="k">NaN (not a number — không phải số)</span><span class="v">Giá trị đặc biệt của <code>double</code>/<code>float</code>; <code>NaN == NaN</code> là false, <code>equals</code> là true.</span></div>
<div class="kv"><span class="k">scale / unscaled value (độ chia / giá trị không tỷ lệ)</span><span class="v">Hai trường của <code>BigDecimal</code>: số = unscaled × 10<sup>−scale</sup>; <code>equals</code> so cả hai.</span></div>
<div class="kv"><span class="k">RoundingMode (chế độ làm tròn)</span><span class="v">Quy tắc cắt chữ số: HALF_UP, HALF_EVEN, DOWN, CEILING, FLOOR…</span></div>
<div class="kv"><span class="k">helpful NullPointerException (NPE có giải thích)</span><span class="v">Thông báo NPE nêu biến/lời gọi nào null (JEP 358, JDK 14).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Số nguyên Java tràn <strong>im lặng</strong> (MAX + 1 = MIN, <code>Math.abs(MIN_VALUE)</code> âm, ép kiểu thu hẹp cắt bit); dùng <code>long</code> và <code>Math.xxxExact</code> cho tiền, đếm, thời gian.</li>
<li>Autoboxing là lời gọi <code>Integer.valueOf</code>/<code>intValue</code> do trình biên dịch chèn; <code>IntegerCache</code> chỉ chứa −128…127 (cận trên chỉnh được) nên <code>==</code> trên wrapper là bẫy — dùng <code>equals</code>.</li>
<li>Unboxing một wrapper null ném NPE ở nhiều chỗ ẩn (<code>Map.get</code>, <code>? :</code>, <code>switch</code>, for-each); đọc helpful NPE và dùng <code>getOrDefault</code>/<code>Objects.equals</code>.</li>
<li><code>double</code> là 64 bit IEEE 754 nhị phân: 0,1 không chính xác, lưới thưa dần khi số lớn, <code>NaN</code> và <code>-0.0</code> có luật so sánh riêng — không dùng cho tiền, so sánh có dung sai.</li>
<li><code>BigDecimal</code> = unscaled × 10<sup>−scale</sup>: tạo từ chuỗi, <code>equals</code> so cả scale còn <code>compareTo</code> so giá trị, nên <code>HashMap</code> và <code>TreeMap</code> cho đáp án khác nhau; làm tròn luôn kèm <code>RoundingMode</code>.</li>
<li>Tiền: <code>BigDecimal</code> + <code>NUMERIC</code> hoặc <code>long</code> đơn vị nhỏ nhất; quy tắc làm tròn và phân bổ phần dư do nghiệp vụ quyết định và nằm ở một chỗ duy nhất.</li>
</ul>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JLS chương 5 — Conversions and Contexts</span><span class="lc-sub">Đặc tả boxing (§5.1.7), unboxing (§5.1.8) và thu hẹp (§5.1.3) — nguồn của mọi câu "vì sao" trong bài.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-4.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JLS chương 4 — Types, Values, and Variables</span><span class="lc-sub">Dải của các kiểu nguyên thuỷ (§4.2) và quy tắc số thực dấu phẩy động.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Javadoc BigDecimal (Java 21)</span><span class="lc-sub">Đọc phần mô tả lớp: scale, <code>equals</code> so cả scale, <code>compareTo</code> không nhất quán với <code>equals</code>.</span></span>
</a>
<a class="link-card" href="https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/lang/Integer.java" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Integer.java trong OpenJDK</span><span class="lc-sub">Tìm lớp <code>IntegerCache</code> và hàm <code>valueOf(int)</code> để tự đọc.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/358" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">JEP 358 — Helpful NullPointerExceptions</span><span class="lc-sub">Vì sao thông báo NPE nói được biến nào null.</span></span>
</a>
<a class="link-card" href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-2-string-ben-trong">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo 2.2 — String từ bên trong</span><span class="lc-sub">Một kiểu "gần như nguyên thuỷ" khác có pool và cache riêng.</span></span>
</a>

</div>
`,
    },
    {
      title: "2.2 — String from the inside: immutability, the string pool, compact strings and concatenation|||2.2 — String từ bên trong: bất biến, string pool, compact strings và nối chuỗi",
      slug: "jvc-2-2-string-ben-trong",
      type: "LESSON",
      isFreePreview: true,
      description: "Mở nắp String: bố cục byte[] + coder + hash, vì sao bất biến, string pool và intern, Compact Strings (JEP 254), nối chuỗi bằng invokedynamic (JEP 280), StringBuilder và StringBuffer, và độ dài Unicode/emoji — mọi điều kiểm bằng chương trình chạy thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.2 · String from the inside</span>
<h2>Inside, a String is just a byte array nobody can modify: it lives in a shared pool, shrinks to 1 byte per character, is concatenated with invokedynamic — and length() does not count "letters" the way your eyes do</h2>
<p class="lead">In PRO192 you used <code>String</code> every day: <code>equals</code>, <code>substring</code>, <code>+</code>. This lesson opens the lid: <strong>what a String really consists of in memory</strong>, why the JDK forces it to be immutable, <strong>what the "string pool" is and where it lives</strong>, why Java 9 changed how characters are stored, what the <code>+</code> operator is compiled into, and why <code>"😀".length()</code> equals 2. Every claim has a program you can run yourself — you do not have to trust the text.</p>

<h3>What you will be able to do</h3>
<ul>
<li>Draw the layout of a <code>String</code> (object + <code>byte[]</code> array + <code>coder</code> + <code>hash</code>) and <strong>read the exact lines of <code>String.java</code></strong> that prove it.</li>
<li>Explain <strong>five reasons</strong> String is immutable, and <em>show what happens</em> if someone secretly mutates the inner array (a HashMap "loses" a key, one word changes everywhere).</li>
<li>Predict the result of <code>==</code> between strings (literal, <code>new String</code>, <code>intern()</code>, constant concatenation, variable concatenation) and explain it with the "pool" instead of memorizing.</li>
<li>Describe <strong>Compact Strings (JEP 254, Java 9)</strong> and how much it saves (measured: 147 bytes versus 243 bytes for a 100-character string), and why <strong>a single "ệ"</strong> makes the whole string cost twice as much.</li>
<li>Open <code>javap -c</code> and see <code>invokedynamic makeConcatWithConstants</code> (JEP 280, Java 9) instead of the Java 8 <code>StringBuilder</code>; know why <code>s += x</code> in a loop is still slow.</li>
<li>Choose between <code>StringBuilder</code> and <code>StringBuffer</code>, count the "length" of a string with emoji or Vietnamese text correctly (code unit, code point, grapheme), and normalize Unicode before comparing.</li>
</ul>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-slide-pro5-1">PRO192 — 1.E Numbers and Strings</a> and mentioned in passing in <a href="/courses/spring-boot/learn?lessonSlug=sb-1-2-pattern-matching">Spring Boot — 1.2</a>: using the String methods (<code>equals</code>, <code>substring</code>, <code>indexOf</code>…), String is immutable so every "edit" produces a new string, and text blocks <code>"""…"""</code> for multi-line strings. This lesson <strong>does not repeat how to use them</strong> — it goes one level down: memory layout, the pool, how bytes are stored, the bytecode of the <code>+</code> operator, and Unicode length.</p></div>

<h3>1. The big picture: a String is two objects, not one</h3>
<p>Analogy: <strong>a student ID card</strong>. The plastic card (the <code>String</code> object) holds only a few small facts and <em>points</em> to the full file (the <code>byte[]</code> array holding the characters). From outside you see "one card", but memory holds two things. These are the real fields of <code>java.lang.String</code> in JDK 21 (excerpt from <code>String.java</code>):</p>
<pre><code class="language-java">    @Stable
    private final byte[] value;
…
    private final byte coder;
…
    private int hash; // Default to 0
…
    private boolean hashIsZero; // Default to false;</code></pre>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">local variable <code>s</code></span><span class="lz-v">lives in the stack frame; holds only a reference (address) to the String object</span></div>
<div class="lz-layer"><span class="lz-k"><code>String</code> object (heap)</span><span class="lz-v">header + <code>value</code> (reference to the array) + <code>coder</code> (1 byte: 0 = LATIN1, 1 = UTF16) + <code>hash</code> (a cached int) + <code>hashIsZero</code> (a flag)</span></div>
<div class="lz-layer"><span class="lz-k"><code>byte[]</code> array (heap)</span><span class="lz-v">array header + the character bytes: 1 byte per character if LATIN1, 2 bytes per character if UTF16</span></div>
</div>
<p>The header layout, 8-byte alignment and compressed oops were covered in lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-3-vung-nho-doi-tuong">1.3</a>. By that layout, a String object weighs <strong>24 bytes</strong> by default (12-byte header + 4-byte <code>value</code> + 4-byte <code>hash</code> + 1-byte <code>coder</code> + 1-byte <code>hashIsZero</code> = 22, rounded up to 24). You will <em>measure</em> this number in section 10 with <code>jcmd</code>.</p>

<h3>2. Run it (1): look inside a String</h3>
<p>The program below uses reflection (lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-2-reflection-methodhandle">4.2</a> teaches it properly) to read the private fields of <code>String</code>. JDK 9+ blocks this by default (the module system), so you must add the <code>--add-opens</code> flag. Type it into <code>01-ben-trong-string.java</code>:</p>
<pre><code class="language-java">import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.HashMap;
import java.util.Map;

class BenTrongString {
    static Object truong(String s, String ten) throws Exception {
        Field f = String.class.getDeclaredField(ten);
        f.setAccessible(true);
        return f.get(s);
    }

    static String lay() { return "cuong"; }   // mot cho khac trong chuong trinh cung viet "cuong"

    public static void main(String[] args) throws Exception {
        System.out.println("== Cac truong cua java.lang.String (JDK 21) ==");
        for (Field f : String.class.getDeclaredFields()) {
            if (!Modifier.isStatic(f.getModifiers()))
                System.out.println(Modifier.toString(f.getModifiers()) + " " + f.getType().getSimpleName() + " " + f.getName());
        }

        String s = "cuong";
        byte[] value = (byte[]) truong(s, "value");
        System.out.println("&#92;n== Nhin vao &#92;"cuong&#92;" ==");
        System.out.println("value.length = " + value.length + ", coder = " + truong(s, "coder")
                + ", hash(truoc) = " + truong(s, "hash"));
        System.out.println("hashCode() = " + s.hashCode() + ", hash(sau) = " + truong(s, "hash"));

        System.out.println("&#92;n== Neu DUOC sua mang value (chi lam duoc nho --add-opens) ==");
        Map&lt;String, Integer&gt; map = new HashMap&lt;&gt;();
        map.put(s, 1);
        String tuHang = "cuong";                // cung mot doi tuong trong pool voi s
        System.out.println("truoc: s=" + s + ", tuHang=" + tuHang + ", lay()=" + lay() + ", s==tuHang " + (s == tuHang));
        value[0] = (byte) 'C';                  // sua tai cho: cuong -&gt; Cuong
        System.out.println("sau  : s=" + s + ", tuHang=" + tuHang + ", lay()=" + lay());
        System.out.println("s.hashCode() van = " + s.hashCode() + " (da luu trong truong hash)");
        String cu = new String(new char[] {'c', 'u', 'o', 'n', 'g'});   // chuoi MOI, noi dung chu cu
        String moi = new String(new char[] {'C', 'u', 'o', 'n', 'g'});  // chuoi MOI, noi dung chu moi
        System.out.println("map.get(literal &#92;"cuong&#92;") = " + map.get("cuong") + "   &lt;- literal cung la doi tuong da bi sua, nen == thang");
        System.out.println("map.get(chuoi moi &#92;"cuong&#92;") = " + map.get(cu) + "   &lt;- hash cu khop ngan, nhung equals(&#92;"Cuong&#92;") sai");
        System.out.println("map.get(chuoi moi &#92;"Cuong&#92;") = " + map.get(moi) + "   &lt;- hash cua &#92;"Cuong&#92;" = " + moi.hashCode() + ", nhay sang ngan khac");
    }
}</code></pre>
<p>Run it <strong>without</strong> the flag and the JDK refuses — that is exactly the fence that protects immutability:</p>
<pre><code class="language-bash">java 01-ben-trong-string.java</code></pre>
<div class="out">Exception in thread "main" java.lang.reflect.InaccessibleObjectException: Unable to make field private final byte[] java.lang.String.value accessible: module java.base does not "opens java.lang" to unnamed module @13e39c73
	at java.base/java.lang.reflect.AccessibleObject.throwInaccessibleObjectException(AccessibleObject.java:391)
	at java.base/java.lang.reflect.AccessibleObject.checkCanSetAccessible(AccessibleObject.java:367)
	at java.base/java.lang.reflect.AccessibleObject.checkCanSetAccessible(AccessibleObject.java:315)</div>
<p>Run it with the <code>java.lang</code> module opened to your code:</p>
<pre><code class="language-bash">java --add-opens java.base/java.lang=ALL-UNNAMED 01-ben-trong-string.java</code></pre>
<div class="out">== Cac truong cua java.lang.String (JDK 21) ==
private final byte[] value
private final byte coder
private int hash
private boolean hashIsZero

== Nhin vao "cuong" ==
value.length = 5, coder = 0, hash(truoc) = 0
hashCode() = 95024310, hash(sau) = 95024310</div>
<p>Reading the result: <code>"cuong"</code> has <code>value.length = 5</code> and <code>coder = 0</code> (LATIN1: 1 byte per character). At first <code>hash = 0</code> — <strong>the hashCode has not been computed yet</strong>; the first call to <code>hashCode()</code> computes it and stores it in the <code>hash</code> field. Later calls return the stored value immediately. This is the real JDK 21 code:</p>
<pre><code class="language-java">    public int hashCode() {
        // The hash or hashIsZero fields are subject to a benign data race,
        // making it crucial to ensure that any observable result of the
        // calculation in this method stays correct under any possible read of
        // these fields. Necessary restrictions to allow this to be correct
        // without explicit memory fences or similar concurrency primitives is
        // that we can ever only write to one of these two fields for a given
        // String instance, and that the computation is idempotent and derived
        // from immutable state
        int h = hash;
        if (h == 0 &amp;&amp; !hashIsZero) {
            h = isLatin1() ? StringLatin1.hashCode(value)
                           : StringUTF16.hashCode(value);
            if (h == 0) {
                hashIsZero = true;
            } else {
                hash = h;
            }
        }
        return h;</code></pre>
<p>Two things to notice. <strong>(1)</strong> The hash formula is <code>s[0]·31<sup>n−1</sup> + … + s[n−1]</code>; because the string never changes, the result never changes and <em>may be stored</em>. <strong>(2)</strong> The extra <code>hashIsZero</code> flag lets a string whose real hash is 0 (for example the empty string) avoid being recomputed every time. The comment in the code calls this a "benign data race": two threads may both compute it, but both get the same number, so no lock is needed.</p>

<h3>3. Why String is immutable — five reasons, and what happens if it were <em>not</em></h3>
<p>Analogy: <strong>a pre-printed receipt</strong>. The whole class holds photocopies of one receipt; if someone writes over the original, every photocopy "changes" with it, and the stamped copy at the accounting office no longer matches. A receipt that must change is <em>reprinted</em>. String does exactly that.</p>
<div class="kv-grid">
<div class="kv"><span class="k">1. Safe sharing (the pool)</span><span class="v">Thousands of places in a program that write "cuong" can point to ONE object. Sharing is only safe if nobody can change it.</span></div>
<div class="kv"><span class="k">2. Cached hash, usable as a HashMap key</span><span class="v">The hash is computed once and remembered (section 2). That is only valid if the content never changes — otherwise the key sits in the wrong bucket.</span></div>
<div class="kv"><span class="k">3. Free thread safety</span><span class="v">An object that never changes can be read by many threads at once with no <code>synchronized</code> and no lock.</span></div>
<div class="kv"><span class="k">4. Security: check, then use</span><span class="v">File paths, class names to load, URLs and user names are <em>checked</em> and then <em>used</em>. If the string could change between the two steps, the check would be meaningless.</span></div>
<div class="kv"><span class="k">5. The JVM can optimize aggressively</span><span class="v">When a String is itself a constant (a literal or a <code>static final</code> field), the JIT may treat its contents as constant too and fold them into the compiled code. <code>@Stable</code> (see the excerpt in section 1) is a JDK-internal annotation that permits this for an array field; ordinary code cannot use it.</span></div>
</div>
<p>The "what if" part we simply run. The last part of <code>01-ben-trong-string.java</code> uses <code>--add-opens</code> to <strong>secretly modify the <code>value</code> array</strong> of <code>"cuong"</code> into <code>"Cuong"</code> (first character becomes <code>'C'</code>) after it was already put into a <code>HashMap</code>. Look at the second half of the output:</p>
<div class="out">== Neu DUOC sua mang value (chi lam duoc nho --add-opens) ==
truoc: s=cuong, tuHang=cuong, lay()=cuong, s==tuHang true
sau  : s=Cuong, tuHang=Cuong, lay()=Cuong
s.hashCode() van = 95024310 (da luu trong truong hash)
map.get(literal "cuong") = 1   &lt;- literal cung la doi tuong da bi sua, nen == thang
map.get(chuoi moi "cuong") = null   &lt;- hash cu khop ngan, nhung equals("Cuong") sai
map.get(chuoi moi "Cuong") = null   &lt;- hash cua "Cuong" = 65471638, nhay sang ngan khac</div>
<p>Read it line by line; these are three disasters in a row:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">One word changes EVERYWHERE</div><div class="lz-nsub">Because <code>s</code>, <code>tuHang</code> and <code>lay()</code> all point to ONE object in the pool, all three became <code>Cuong</code>. Editing one place broke the whole program.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">The old hash is "frozen"</div><div class="lz-nsub">The <code>hash</code> field still holds 95024310 (the hash of <code>cuong</code>), although the content is now <code>Cuong</code> (real hash 65471638).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">The HashMap "loses" the key</div><div class="lz-nsub">Looking up with a fresh "cuong": right bucket but <code>equals</code> fails ⇒ <code>null</code>. Looking up with a fresh "Cuong": the real hash differs ⇒ another bucket ⇒ <code>null</code>. The key is still inside the map but there is no way left to get it out (lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-2-hashmap-ben-trong">3.2</a> explains the buckets; lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-3-hop-dong-doi-tuong">2.3</a> teaches the same failure with your own key classes).</div></div></div>
</div>
<p>(The line <code>map.get(literal "cuong") = 1</code> is only right because the literal <code>"cuong"</code> is now <em>the very same</em> mutated object, so <code>==</code> wins at once without looking at the hash.) <strong>Compared with Node.js</strong>: JavaScript strings are immutable too — <code>t[0] = "C"</code> raises no error but does nothing (run in <code>08-node-chuoi.js</code>, result in section 9). Most modern languages chose this for the same reasons.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "String is immutable" does not mean the variable <code>s</code> cannot change.</strong> <code>String s = "a"; s = "b";</code> is legal: you change the <em>reference</em> <code>s</code> to another object; the <code>"a"</code> object stays intact. Conversely <code>final String s</code> only forbids reassigning the variable, while immutability is a property of the <em>object</em>. They are different things; interviewers love to blur them.</p></div>

<h3>What does <code>substring</code> do? — immutability in an interview classic</h3>
<p>You have used <code>substring</code> since PRO192, but how does it run? Before Java 7u6, a substring <strong>shared the parent's character array</strong> (it only stored an offset and a count). Cheap, but a leak: keeping a 3-character piece of a 1 GB string kept the whole 1 GB array alive. Since 7u6 (2012) <code>substring</code> <strong>copies</strong> just the bytes it needs, so the big array can be collected. Immutability is what made the old sharing safe; the copy is the price of not leaking. To see it, read <code>String.substring</code> → <code>StringLatin1.newString</code> in <code>jdk-src</code>: it ends in <code>Arrays.copyOfRange</code>. Run <code>13-substring.java</code>:</p>
<div class="out">lon.length()=10000003 value.length=10000003
con=KET length()=3 value.length=3
chung mang value voi chuoi lon? false</div>
<p>The 3-character piece has a 3-byte array of its own, not the same array as the 10-million-byte parent. Deeper question: <em>"how much memory does a substring of a 1 GB string keep?"</em> — on Java 7u6+ only its own few bytes (plus the object header); on Java 6 and earlier, the whole 1 GB.</p>

<h3>A real incident: thousands of keys with the same hash bring a server down (CVE-2011-4858, 2011)</h3>
<p>Because a String's hash comes from a fixed formula everybody knows, an attacker can <em>craft</em> many different strings with the same hash. The classic example: <code>"Aa"</code> and <code>"BB"</code> both hash to 2112 (because 65·31 + 97 = 66·31 + 66 = 2112). Concatenating blocks of "Aa"/"BB" gives 2<sup>k</sup> strings with the same hash. In 2011 the vulnerability <strong>CVE-2011-4858</strong> recorded that Apache Tomcat (the 5.5, 6.x and 7.x lines before the fix) computed hashes of form parameters without protection against predictable collisions, so a remote attacker could send many crafted parameters to <strong>exhaust the CPU (denial of service)</strong>. Each parameter is a key in a HashMap; all of them land in the same bucket, so every insertion must be compared with every earlier key.</p>
<p>Redo a small version in <code>07-va-cham-hash.java</code>: 16,384 strings with the same hash, put into a <code>HashMap</code> with two key types — <code>String</code> (which is <code>Comparable</code>) and a "raw" record that is not <code>Comparable</code> but uses the same hash:</p>
<pre><code class="language-bash">java 07-va-cham-hash.java</code></pre>
<div class="out">"Aa".hashCode() = 2112, "BB".hashCode() = 2112
"AaAa" = 2031744, "AaBB" = 2031744, "BBAa" = 2031744, "BBBB" = 2031744
so chuoi sinh ra = 16384, so gia tri hashCode khac nhau = 1
lan 1: put 16384 khoa cung hash -&gt; khoa String (Comparable): 10 ms | khoa tho (khong Comparable): 1219 ms
lan 2: put 16384 khoa cung hash -&gt; khoa String (Comparable): 4 ms | khoa tho (khong Comparable): 1186 ms</div>
<p>A gap of hundreds of times (measured on the author's machine (JDK 21.0.9, macOS arm64, 10 cores) — your numbers will differ, the trend will not). The reason: since Java 8, when a bucket holds too many entries, <code>HashMap</code> turns the list into a <strong>red-black tree</strong> (treeify, lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-2-hashmap-ben-trong">3.2</a>) and can use String's <code>compareTo</code> to navigate the tree. A non-<code>Comparable</code> key gets no such help. <strong>Lesson:</strong> when user data decides the keys of a hash table, an attacker can make it slow; cap the number of parameters/keys accepted from outside and prefer <code>Comparable</code> keys.</p>

<h3>4. The string pool: a "shared cabinet" of constant strings</h3>
<p>Analogy: <strong>the class's shared document cabinet</strong>. Whenever you need "the house rules", you do not print a new copy — you go to the cabinet and take the one copy that exists. Everyone who needs the same text takes that same copy. That is the <em>string pool</em>: the JVM keeps a hash table called the <strong>StringTable</strong>, and each distinct constant string content has only <em>one</em> representative object.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · compile time</span><span class="lz-t">The literal goes into the .class constant pool</span><span class="lz-d">javac records <code>"cuongthai"</code> as a <code>CONSTANT_String</code> entry in the <code>.class</code> file (lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-1-bytecode-javap">1.1</a>).</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · first run</span><span class="lz-t">The <code>ldc</code> instruction resolves that entry</span><span class="lz-d">The JVM looks in the StringTable: is there a string with the same content? No ⇒ create an object on the heap and record it in the table.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · every later time</span><span class="lz-t">All literals with the same content share it</span><span class="lz-d">In any class, <code>"cuongthai"</code> yields the same object ⇒ <code>==</code> is <code>true</code>.</span></div>
<div class="lz-step"><span class="lz-k">Exception</span><span class="lz-t"><code>new String(…)</code>, <code>StringBuilder</code>, reading a file…</span><span class="lz-d">Creates a NEW object on the heap; it joins the pool only if you call <code>intern()</code>.</span></div>
</div>
<p>Run <code>02-pool-intern.java</code>. Before running, <strong>guess every line</strong>, then compare with the output:</p>
<pre><code class="language-java">class PoolIntern {
    static final String HANG = "ab";          // hang compile-time
    static String khongFinal = "a";           // khong phai hang

    public static void main(String[] args) {
        String a = "cuongthai";
        String b = "cuongthai";
        String c = new String("cuongthai");
        String d = c.intern();
        System.out.println("a == b            : " + (a == b)        + "   (hai literal cung noi dung -&gt; cung 1 doi tuong trong pool)");
        System.out.println("a == c            : " + (a == c)        + "  (new String luon tao doi tuong MOI tren heap)");
        System.out.println("a.equals(c)       : " + a.equals(c));
        System.out.println("a == c.intern()   : " + (a == d)        + "   (intern tra ve ban trong pool)");

        System.out.println("&#92;n-- ghep chuoi: luc bien dich hay luc chay? --");
        String x = "a" + "b";                  // hang -&gt; javac gop san thanh "ab"
        final String fa = "a";
        String y = fa + "b";                   // fa la final + hang -&gt; van la hang
        String nf = khongFinal;
        String z = nf + "b";                   // bien thuong -&gt; tinh luc chay
        System.out.println("&#92;"a&#92;" + &#92;"b&#92;" == HANG          : " + (x == HANG));
        System.out.println("fa(final) + &#92;"b&#92;" == HANG     : " + (y == HANG));
        System.out.println("nf(khong final) + &#92;"b&#92;" == HANG: " + (z == HANG));
        System.out.println("z.intern() == HANG           : " + (z.intern() == HANG));

        System.out.println("&#92;n-- ket qua cua StringBuilder.toString() khong tu vao pool --");
        String t = new StringBuilder("cuong").append("thai").toString();
        System.out.println("t.equals(a) = " + t.equals(a) + ", t == a = " + (t == a) + ", t.intern() == a = " + (t.intern() == a));

        System.out.println("&#92;n-- so sanh noi dung: dung equals --");
        String user = new String("ADMIN");
        System.out.println("user == &#92;"ADMIN&#92;"      : " + (user == "ADMIN"));
        System.out.println("&#92;"ADMIN&#92;".equals(user) : " + "ADMIN".equals(user));
    }
}</code></pre>
<pre><code class="language-bash">java 02-pool-intern.java</code></pre>
<div class="out">a == b            : true   (hai literal cung noi dung -&gt; cung 1 doi tuong trong pool)
a == c            : false  (new String luon tao doi tuong MOI tren heap)
a.equals(c)       : true
a == c.intern()   : true   (intern tra ve ban trong pool)

-- ghep chuoi: luc bien dich hay luc chay? --
"a" + "b" == HANG          : true
fa(final) + "b" == HANG     : true
nf(khong final) + "b" == HANG: false
z.intern() == HANG           : true

-- ket qua cua StringBuilder.toString() khong tu vao pool --
t.equals(a) = true, t == a = false, t.intern() == a = true

-- so sanh noi dung: dung equals --
user == "ADMIN"      : false
"ADMIN".equals(user) : true</div>
<p>Explanation in order:</p>
<ul>
<li><code>a == b</code> is <code>true</code>: two literals with the same content ⇒ one object in the pool (JLS §3.10.5: string literals are "interned").</li>
<li><code>a == c</code> is <code>false</code>: <code>new String("cuongthai")</code> always allocates a new object (it only <em>shares the byte array</em> with the original: see the constructor <code>String(String original)</code> in <code>String.java</code>, the line <code>this.value = original.value</code>). <code>c.intern()</code> returns the pooled object, so it is <code>== a</code>.</li>
<li><code>"a" + "b" == HANG</code> is <code>true</code>: both sides are a <strong>constant expression</strong> (JLS §15.29), so <strong>javac concatenates them at compile time</strong> into <code>"ab"</code>. <code>final String fa = "a"</code> with a constant value is also a "constant variable" (JLS §4.12.4) ⇒ folded too.</li>
<li><code>nf + "b" == HANG</code> is <code>false</code>: <code>nf</code> is an ordinary variable, so the concatenation runs <em>at run time</em> and creates a new object outside the pool. Calling <code>.intern()</code> brings it back to the pooled object.</li>
<li>The result of <code>StringBuilder.toString()</code> is also a new object ⇒ <code>t == a</code> is <code>false</code> although <code>equals</code> is <code>true</code>.</li>
</ul>
<p>Here is the official description of <code>intern()</code> from the JDK 21 source (<code>String.java</code>) — note that it is a <code>native</code> method: the implementation lives inside the JVM (C++), not in Java:</p>
<pre><code class="language-java">     * When the intern method is invoked, if the pool already contains a
     * string equal to this {@code String} object as determined by
     * the {@link #equals(Object)} method, then the string from the pool is
     * returned. Otherwise, this {@code String} object is added to the
     * pool and a reference to this {@code String} object is returned.
     * &lt;p&gt;
     * It follows that for any two strings {@code s} and {@code t},
     * {@code s.intern() == t.intern()} is {@code true}
     * if and only if {@code s.equals(t)} is {@code true}.
     * &lt;p&gt;
     * All literal strings and string-valued constant expressions are
     * interned. String literals are defined in section {@jls 3.10.5} of the
     * &lt;cite&gt;The Java Language Specification&lt;/cite&gt;.
     *
     * @return  a string that has the same contents as this string, but is
     *          guaranteed to be from a pool of unique strings.
     */
    public native String intern();</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — comparing strings with <code>==</code> "works on my machine".</strong> In a LAB211 exercise or an SWP391 project, <code>if (role == "ADMIN")</code> may work when you type the literal yourself to test, then be wrong <em>the moment</em> the string comes from a form, a file, JSON or a database (a new object, not through the pool). The line <code>user == "ADMIN"</code> in the output above is <code>false</code> although <code>equals</code> is <code>true</code>. Always use <code>"ADMIN".equals(user)</code> (literal on the left, so no NullPointerException) or <code>Objects.equals</code>.</p></div>

<h3>5. Run it (2): where the pool lives, does it clean itself, is intern worth it</h3>
<p>A common question: "does the string pool live in the heap or in metaspace?" Since Java 7 the string objects in the pool are <strong>ordinary objects on the heap</strong> (before that they were in the PermGen area); only the hash table, the StringTable, is managed by the JVM. Evidence you can run: <code>jcmd &lt;pid&gt; VM.stringtable</code> prints StringTable statistics. The program <code>10-stringtable.java</code> interns 100,000 strings and then asks <code>jcmd</code> (calling it on itself):</p>
<pre><code class="language-bash">java 10-stringtable.java</code></pre>
<div class="out">-- luc moi khoi dong --
Number of buckets       :     65536 =    524288 bytes, each 8
Number of entries       :      3341 =     53456 bytes, each 16
-- sau intern 100.000 chuoi (con giu) --
Number of buckets       :     65536 =    524288 bytes, each 8
Number of entries       :    103347 =   1653552 bytes, each 16
-- bo tham chieu + System.gc() --
Number of buckets       :     65536 =    524288 bytes, each 8
Number of entries       :      3334 =     53344 bytes, each 16</div>
<p>Two takeaways. <strong>(1)</strong> The table has 65,536 buckets (exactly the default of the <code>-XX:StringTableSize</code> flag in JDK 21 — check with <code>java -XX:+PrintFlagsFinal -version | grep StringTableSize</code>). <strong>(2)</strong> When nobody holds a reference any more and the GC runs, <strong>the entries disappear from the pool</strong> (103,347 → 3,334 entries): the pool does not keep strings alive forever; a string stays only while something else points to it.</p>
<p>So is calling <code>intern()</code> to save memory worth it? Experiment <code>09-intern-bo-nho.java</code>: 300,000 "status" lines with only 5 distinct values, each created like when reading from a file/DB (a new object per line), with and without <code>intern()</code>:</p>
<pre><code class="language-bash">java -Xmx256m 09-intern-bo-nho.java khong
java -Xmx256m 09-intern-bo-nho.java intern</code></pre>
<div class="out">khong intern  : 16500 KB cho 300000 chuoi (so doi tuong khac nhau theo == : 300000)
co intern()   : 1969 KB cho 300000 chuoi (so doi tuong khac nhau theo == : 5)</div>
<p>With heavily repeated data, <code>intern()</code> cuts the memory for the strings from about 16.5 MB to about 2 MB (one run, including the <code>ArrayList</code> array holding 300,000 references). But every call is a lookup in a JVM-wide hash table; for strings that do <em>not</em> repeat (order codes, UUIDs) it only adds work and adds entries to the table. A more modern way is to let the GC help: the <strong><code>-XX:+UseStringDeduplication</code> flag</strong> (G1, lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">1.4</a>) makes a background GC thread find strings that are different objects but have the same content and lets them share one <code>byte[]</code> array — without changing your code. The flag exists in JDK 21 (verified with <code>-XX:+PrintFlagsFinal</code>, off by default); the saving depends on your data, so measure on your own system.</p>
<div class="callout warn"><p><strong>Note:</strong> Do not sprinkle <code>intern()</code> through application code "for speed". Use it when (a) you <em>measured</em> millions of duplicate strings occupying the heap, and (b) the set of distinct values is small and bounded (province codes, status names). For an unbounded set (user-typed names), do not.</p></div>

<h3>6. Compact Strings (Java 9): the same text in half the memory</h3>
<p>Before Java 9, String stored a <code>char[]</code>: <strong>every character was always 2 bytes</strong>, even though a letter in <code>a</code>–<code>z</code> needs only 1. Surveys showed most strings in real programs contain only Latin-1 characters (ISO-8859-1: codes U+0000 to U+00FF, including English letters, <code>é</code>, <code>ñ</code>, <code>ü</code>…), so half of the array was wasted zero bytes. <strong>JEP 254 — Compact Strings</strong> (JDK 9) changed that: the array became <code>byte[]</code> with a <code>coder</code> field. Analogy: <strong>packing a suitcase</strong> — if the whole trip needs only small items, use a small suitcase; one bulky item forces the whole trip into the big one.</p>
<p>Real code in <code>String.java</code>: the length is derived from the array length shifted by <code>coder</code>, and "is it Latin-1?" is checked with <code>coder</code> plus the constant <code>COMPACT_STRINGS</code> (default <code>true</code>, switch off with <code>-XX:-CompactStrings</code>):</p>
<pre><code class="language-java">    public int length() {
        return value.length &gt;&gt; coder();
    }</code></pre>
<pre><code class="language-java">    boolean isLatin1() {
        return COMPACT_STRINGS &amp;&amp; coder == LATIN1;
    }

    @Native static final byte LATIN1 = 0;
    @Native static final byte UTF16  = 1;
</code></pre>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">All characters ≤ U+00FF</span><span class="lz-v"><code>coder = 0</code> (LATIN1): 1 byte per character ⇒ <code>value.length == length()</code></span></div>
<div class="lz-layer"><span class="lz-k">AT LEAST ONE character &gt; U+00FF</span><span class="lz-v"><code>coder = 1</code> (UTF16): the whole string uses 2 bytes per character ⇒ <code>value.length == 2 × length()</code></span></div>
<div class="lz-layer"><span class="lz-k"><code>length()</code> = <code>value.length &gt;&gt; coder</code></span><span class="lz-v">shift right by 0 or 1 bit: divide by 1 or by 2; every other method also branches on <code>isLatin1()</code></span></div>
</div>
<p>Run <code>03-compact-strings.java</code> (it reads <code>coder</code> and the array length by reflection, then measures the memory of 200,000 strings of 100 characters):</p>
<pre><code class="language-bash">java --add-opens java.base/java.lang=ALL-UNNAMED 03-compact-strings.java</code></pre>
<div class="out">"hello"                    length=5   coder=0 (LATIN1) value.length=5
"héllo" (e acute)          length=5   coder=0 (LATIN1) value.length=5
"Việt" (e + dau nang+mu)   length=4   coder=1 (UTF16 ) value.length=8
"Viet Nam" (khong dau)     length=8   coder=0 (LATIN1) value.length=8
"giá 5€" (euro)            length=6   coder=1 (UTF16 ) value.length=12
emoji                      length=2   coder=1 (UTF16 ) value.length=4
99 chu a                   length=99  coder=0 (LATIN1) value.length=99
99 chu a + 1 chu ệ         length=100 coder=1 (UTF16 ) value.length=200

-- do bo nho: 200.000 chuoi, moi chuoi 100 ky tu --
coder cua chuoi dau = 0  -&gt; moi chuoi ~ 147 byte (do 1 lan chay)
giu[0].length() = 100</div>
<p>Observations for Vietnamese learners: <code>"Viet Nam"</code> without diacritics is LATIN1, but <code>"Việt"</code> with <code>ệ</code> (U+1EC7) makes the whole string UTF16 (8 bytes for 4 characters). <code>é</code> (U+00E9) is still Latin-1, while <code>€</code> (U+20AC) and emoji are not. The last block is the <strong>"what if"</strong>: 99 letters <code>a</code> + <em>one</em> letter <code>ệ</code> makes the array jump from 99 to 200 bytes. And the memory measurement: each 100-character string is ~147 bytes. Check by arithmetic: a 24-byte object (section 1) + an array (16-byte array header + 100 data bytes = 116, rounded up to 120) + a 4-byte reference slot in the <code>String[]</code> array = 148 ≈ 147. Now switch the feature off:</p>
<pre><code class="language-bash">java -XX:-CompactStrings --add-opens java.base/java.lang=ALL-UNNAMED 03-compact-strings.java</code></pre>
<div class="out">-- do bo nho: 200.000 chuoi, moi chuoi 100 ky tu --
coder cua chuoi dau = 1  -&gt; moi chuoi ~ 243 byte (do 1 lan chay)
giu[0].length() = 100</div>
<p>243 bytes versus 147 bytes: <strong>about 40% saved for all-Latin-1 data</strong> (each string costs 100 array bytes instead of 200) — one run on the author's machine; yours will differ by a few bytes because of alignment and the GC. This is why a service handling English logs/JSON got lighter after moving to Java 9+ without changing a line of code. Conversely, with accented Vietnamese text many strings fall into UTF16 and get <em>no</em> benefit. <strong>Compared with Node.js:</strong> V8 also distinguishes one-byte and two-byte strings for the same purpose (not measured in this lesson).</p>
<div class="callout ok"><p><strong>Do not confuse three layers of "encoding":</strong> (1) <em>inside Java memory</em>: Latin-1 or UTF-16 as above — you never see it except through reflection; (2) <em>when writing to a file/network</em>: your choice, usually UTF-8 (lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">5.2</a>); (3) the <em>Unicode concept</em> (code point) — section 9. The "UTF-8 bytes" column in section 9 is layer (2), not memory.</p></div>

<h3>7. String concatenation: what is the + operator compiled into?</h3>
<p>Analogy: <strong>a cashier printing a receipt</strong>. The old way (Java 1–8): she takes a scrap sheet (<code>StringBuilder</code>), copies each piece onto it, then copies it again onto a clean receipt. The new way (Java 9+): she <em>measures the total length first</em>, takes exactly one sheet of the right size and fills it in once. And if every piece is pre-printed text (constants), the print shop <em>joins them in advance</em> and she does nothing. Below we look at each level with <code>javap -c</code> (lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-1-bytecode-javap">1.1</a>).</p>
<pre><code class="language-java">class NoiChuoi {
    static String ghep(String ten, int tuoi) {
        return "Xin chao " + ten + ", " + tuoi + " tuoi";
    }
    static String hang() {
        return "abc" + 1 + 'x' + true;       // toan hang -&gt; javac gop luc bien dich
    }
    static String vong(int n) {
        String s = "";
        for (int i = 0; i &lt; n; i++) s += i;  // moi vong tao mot chuoi moi
        return s;
    }
    public static void main(String[] args) {
        System.out.println(ghep("Cuong", 21));
        System.out.println(hang());
        System.out.println(vong(5));
    }
}</code></pre>
<pre><code class="language-bash">javac -d build 04-noi-chuoi.java
javap -c -p -cp build NoiChuoi</code></pre>
<div class="out">  static java.lang.String ghep(java.lang.String, int);
    Code:
       0: aload_0
       1: iload_1
       2: invokedynamic #7,  0              // InvokeDynamic #0:makeConcatWithConstants:(Ljava/lang/String;I)Ljava/lang/String;
       7: areturn

  static java.lang.String hang();
    Code:
       0: ldc           #11                 // String abc1xtrue
       2: areturn

  static java.lang.String vong(int);
    Code:
       0: ldc           #13                 // String
       2: astore_1
       3: iconst_0
       4: istore_2
       5: iload_2
       6: iload_0
       7: if_icmpge     24
      10: aload_1
      11: iload_2
      12: invokedynamic #15,  0             // InvokeDynamic #1:makeConcatWithConstants:(Ljava/lang/String;I)Ljava/lang/String;
      17: astore_1
      18: iinc          2, 1
      21: goto          5
      24: aload_1
      25: areturn</div>
<p>Three methods, three fates:</p>
<ul>
<li><code>ghep</code>: a single <strong><code>invokedynamic … makeConcatWithConstants</code></strong> instruction — no more <code>new StringBuilder</code>/<code>append</code>.</li>
<li><code>hang</code>: <code>"abc" + 1 + 'x' + true</code> is all constants ⇒ javac joins it in advance into <code>ldc "abc1xtrue"</code> — no concatenation instruction at run time.</li>
<li><code>vong</code>: still an <code>invokedynamic</code> <em>in every loop iteration</em>, each iteration creating a new String.</li>
</ul>
<p>The "recipe" of the concatenation sits in the <code>BootstrapMethods</code> part of the class file (<code>javap -v</code>): the character <code>&#92;u0001</code> marks where an argument goes; the rest is constant text:</p>
<div class="out">BootstrapMethods:
  0: #57 REF_invokeStatic java/lang/invoke/StringConcatFactory.makeConcatWithConstants:(Ljava/lang/invoke/MethodHandles$Lookup;Ljava/lang/String;Ljava/lang/invoke/MethodType;Ljava/lang/String;[Ljava/lang/Object;)Ljava/lang/invoke/CallSite;
    Method arguments:
      #53 Xin chao &#92;u0001, &#92;u0001 tuoi
  1: #57 REF_invokeStatic java/lang/invoke/StringConcatFactory.makeConcatWithConstants:(Ljava/lang/invoke/MethodHandles$Lookup;Ljava/lang/String;Ljava/lang/invoke/MethodType;Ljava/lang/String;[Ljava/lang/Object;)Ljava/lang/invoke/CallSite;
    Method arguments:
      #55 &#92;u0001&#92;u0001</div>
<p>For comparison, compile the same file with <code>--release 8</code> (the JDK 21 javac generating Java 8-style bytecode) — this is how Java 8 did it:</p>
<pre><code class="language-bash">javac --release 8 -d build8 04-noi-chuoi.java
javap -c -p -cp build8 NoiChuoi</code></pre>
<div class="out">  static java.lang.String ghep(java.lang.String, int);
    Code:
       0: new           #7                  // class java/lang/StringBuilder
       3: dup
       4: invokespecial #9                  // Method java/lang/StringBuilder."&lt;init&gt;":()V
       7: ldc           #10                 // String Xin chao
       9: invokevirtual #12                 // Method java/lang/StringBuilder.append:(Ljava/lang/String;)Ljava/lang/StringBuilder;
      12: aload_0
      13: invokevirtual #12                 // Method java/lang/StringBuilder.append:(Ljava/lang/String;)Ljava/lang/StringBuilder;
      16: ldc           #16                 // String ,
      18: invokevirtual #12                 // Method java/lang/StringBuilder.append:(Ljava/lang/String;)Ljava/lang/StringBuilder;
      21: iload_1
      22: invokevirtual #18                 // Method java/lang/StringBuilder.append:(I)Ljava/lang/StringBuilder;
      25: ldc           #21                 // String  tuoi
      27: invokevirtual #12                 // Method java/lang/StringBuilder.append:(Ljava/lang/String;)Ljava/lang/StringBuilder;
      30: invokevirtual #23                 // Method java/lang/StringBuilder.toString:()Ljava/lang/String;
      33: areturn</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Java 1 → 8</span><span class="lz-t">javac inserts a StringBuilder</span><span class="lz-d">The way of joining is "nailed" into the bytecode. To get something faster you must recompile every program with a newer javac.</span></div>
<div class="lz-step"><span class="lz-k">Java 9+ (JEP 280)</span><span class="lz-t">javac writes only a "recipe"</span><span class="lz-d"><code>invokedynamic</code> + <code>StringConcatFactory.makeConcatWithConstants</code>; the real joining is chosen by the JDK at run time.</span></div>
<div class="lz-step"><span class="lz-k">First run</span><span class="lz-t">The bootstrap links the call site</span><span class="lz-d">The JVM calls the bootstrap method and gets back a <code>MethodHandle</code> already assembled for the argument types; later calls run straight through it.</span></div>
<div class="lz-step"><span class="lz-k">Every concatenation</span><span class="lz-t">Measure length + coder, allocate exactly 1 array</span><span class="lz-d">No spare scratch array like <code>StringBuilder</code>; the result fits byte for byte.</span></div>
</div>
<p><strong>Why did Java 9 change it?</strong> According to JEP 280, the goal is to stop nailing <code>StringBuilder</code> into the bytecode, so later JDKs can optimize by themselves and programs already compiled with Java 9 need no recompiling. (Lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-1-lambda-ben-trong">6.1</a> will show that lambdas use the same <code>invokedynamic</code> mechanism.)</p>
<h4>Inside the JDK: "measure first, fill once"</h4>
<p>The strategy code of <code>StringConcatFactory</code> is not in the source bundle that comes with this lesson, but the "family" of helper functions in <code>StringConcatHelper</code> is, and <code>String.concat</code> uses them directly. The function <code>simpleConcat</code> is the small version for two strings: <code>mix</code> adds up the length and coder of each piece into ONE <code>long</code> number (upper half is the coder, lower half is the length), <code>newArray</code> allocates an exactly sized <code>byte[]</code>, <code>prepend</code> fills it from the end to the start, and <code>newString</code> wraps it as a String:</p>
<pre><code class="language-java">    @ForceInline
    static String simpleConcat(Object first, Object second) {
        String s1 = stringOf(first);
        String s2 = stringOf(second);
        if (s1.isEmpty()) {
            // newly created string required, see JLS 15.18.1
            return new String(s2);
        }
        if (s2.isEmpty()) {
            // newly created string required, see JLS 15.18.1
            return new String(s1);
        }
        // start "mixing" in length and coder or arguments, order is not
        // important
        long indexCoder = mix(initialCoder(), s1);
        indexCoder = mix(indexCoder, s2);
        byte[] buf = newArray(indexCoder);
        // prepend each argument in reverse order, since we prepending
        // from the end of the byte array
        indexCoder = prepend(indexCoder, buf, s2);
        indexCoder = prepend(indexCoder, buf, s1);
        return newString(buf, indexCoder);
    }

    /**
     * Produce a String from a concatenation of single argument, which we
     * end up using for trivial concatenations like {@code "" + arg}.</code></pre>
<p>Notice two points: (a) if one side is empty, the JDK still calls <code>new String(...)</code> so that it always returns a new object, as JLS §15.18.1 requires; (b) because <code>mix</code> looks at the <code>coder</code> of every piece, a single UTF16 piece makes the whole result UTF16 (matching section 6). Want to <em>see with your own eyes</em> that Java 9+ no longer has a <code>StringBuilder</code>? The program <code>04f-stack.java</code> makes an object print a stack trace inside its <code>toString()</code> when it is joined into a string. Compile it two ways and compare:</p>
<pre><code class="language-java">class DauVet {
    static class Lan {
        @Override public String toString() {
            StackTraceElement[] st = new Throwable().getStackTrace();
            for (int i = 0; i &lt; Math.min(st.length, 6); i++) System.out.println("   " + st[i]);
            return "&lt;lan&gt;";
        }
    }
    public static void main(String[] args) {
        String s = "ket qua: " + new Lan() + "!";
        System.out.println(s);
    }
}</code></pre>
<pre><code class="language-bash">javac -d build9 04f-stack.java &amp;&amp; java -cp build9 DauVet
javac --release 8 -d build8 04f-stack.java &amp;&amp; java -cp build8 DauVet</code></pre>
<div class="out">   DauVet$Lan.toString(04f-stack.java:4)
   java.base/java.lang.String.valueOf(String.java:4465)
   DauVet.main(04f-stack.java:10)
ket qua: &lt;lan&gt;!</div>
<div class="out">   DauVet$Lan.toString(04f-stack.java:4)
   java.base/java.lang.String.valueOf(String.java:4465)
   java.base/java.lang.StringBuilder.append(StringBuilder.java:173)
   DauVet.main(04f-stack.java:10)
ket qua: &lt;lan&gt;!</div>
<p>The Java 8 build has an extra <code>StringBuilder.append</code> frame between <code>main</code> and <code>String.valueOf</code>; the Java 9+ build has no <code>StringBuilder</code> frame at all — the joining was already wired through <code>invokedynamic</code> (I only describe what can be observed; the exact strategy inside <code>StringConcatFactory</code> is outside the source bundle shipped with this lesson).</p>
<h4>But s += x in a loop is still slow</h4>
<p>JEP 280 makes <em>one concatenation</em> faster; it does not remove the fact that every loop iteration creates a new String and <strong>copies everything</strong> built so far. Run <code>04e-vong-noi.java</code> (compare <code>s += "x"</code> with <code>StringBuilder</code>, timed with <code>System.nanoTime</code>):</p>
<pre><code class="language-bash">java 04e-vong-noi.java</code></pre>
<div class="out">n=20000   s += "x":    19 ms | StringBuilder:   0 ms
n=40000   s += "x":    51 ms | StringBuilder:   0 ms
n=80000   s += "x":   185 ms | StringBuilder:   0 ms
n=160000  s += "x":   597 ms | StringBuilder:   0 ms</div>
<p>Doubling the iterations makes the time grow <em>roughly threefold</em> (19 → 51 → 185 → 597 ms): the sign of O(n²), because iteration <em>i</em> copies <em>i</em> bytes. <code>StringBuilder</code> copies each byte about once (plus a few array growths, section 8) so it measures 0 ms (rounded down to milliseconds). (One run, already warmed up; lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-5-jit">1.5</a> explains why timing Java needs a "warm-up". Precise measurement needs JMH — this snippet does not use JMH so treat it as a trend.)</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — the evaluation order of <code>+</code>.</strong> <code>+</code> goes left to right: it concatenates only once one side is a String; before that it is numeric addition. Run <code>11-bay-noi-chuoi.java</code>:</p></div>
<div class="out">1 + 2 + "3"        = 33
"1" + 2 + 3        = 123
'a' + 1 + "x"      = 98x
"x" + 'a' + 1      = xa1
c + c + "!"        = 194!
"" + c + c + "!"   = aa!
"ten: " + n (null) = ten: null
(char) ('a' + 1)     = b
s += 1 + 2           = abc3
s = s + 1 + 2        = abc12</div>
<p><code>1 + 2 + "3"</code> is <code>"33"</code> (1+2 is added first), while <code>"1" + 2 + 3</code> is <code>"123"</code>. The nastiest: <code>'a' + 1 + "x"</code> gives <code>98x</code> because <code>char + int</code> is numeric addition (the code of 'a' is 97). To be safe, start with an empty string: <code>"" + c + c</code>. And <code>"ten: " + null</code> does not fail; it prints the word <code>null</code> — easy to slip into an email or a log unnoticed.</p>

<h3>8. StringBuilder and StringBuffer: the editable buffers</h3>
<p>When you need to join or edit many times, you use an "editable string". Analogy: <strong>a whiteboard</strong> — write and erase freely; <code>String</code> is <strong>a printed photo of the board</strong>. <code>StringBuilder</code> and <code>StringBuffer</code> both extend <code>AbstractStringBuilder</code> (the same <code>byte[]</code> array + <code>coder</code> + <code>count</code> as String); the only difference is that <code>StringBuffer</code> declares every method <code>synchronized</code> (since Java 1.0), while <code>StringBuilder</code> (since Java 5, per <code>@since 1.5</code> in the source) does not. Run <code>05-builder-buffer.java</code>:</p>
<pre><code class="language-java">import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.concurrent.atomic.AtomicInteger;

class BuilderBuffer {
    static Object tr(Object o, String ten) throws Exception {
        Class&lt;?&gt; c = Class.forName("java.lang.AbstractStringBuilder");
        Field f = c.getDeclaredField(ten); f.setAccessible(true); return f.get(o);
    }

    public static void main(String[] args) throws Exception {
        System.out.println("== synchronized? ==");
        for (Class&lt;?&gt; c : new Class&lt;?&gt;[] {StringBuilder.class, StringBuffer.class})
            System.out.println(c.getSimpleName() + ".append(String) synchronized = "
                    + Modifier.isSynchronized(c.getMethod("append", String.class).getModifiers()));

        System.out.println("&#92;n== suc chua tang the nao? (append tung ky tu) ==");
        StringBuilder sb = new StringBuilder();
        int cu = sb.capacity();
        System.out.print("capacity ban dau = " + cu);
        for (int i = 0; i &lt; 300; i++) {
            sb.append('x');
            if (sb.capacity() != cu) { System.out.print(" -&gt; " + sb.capacity() + " (khi length=" + sb.length() + ")"); cu = sb.capacity(); }
        }
        System.out.println();
        System.out.println("new StringBuilder(&#92;"abc&#92;").capacity() = " + new StringBuilder("abc").capacity());

        System.out.println("&#92;n== Latin1 -&gt; UTF16: builder tu 'phinh' ==");
        StringBuilder b = new StringBuilder("hello");
        System.out.println("truoc: coder=" + tr(b, "coder") + " value.length=" + ((byte[]) tr(b, "value")).length);
        b.append('&#92;u1ec7');
        System.out.println("sau  : coder=" + tr(b, "coder") + " value.length=" + ((byte[]) tr(b, "value")).length + " length()=" + b.length());

        System.out.println("&#92;n== 4 luong cung append (mot lan chay, ket qua se khac may ban) ==");
        final int LUONG = 4, LAN = 50_000;
        for (CharSequence kieu : new CharSequence[] {new StringBuilder(), new StringBuffer()}) {
            AtomicInteger loi = new AtomicInteger();
            Thread[] ts = new Thread[LUONG];
            for (int t = 0; t &lt; LUONG; t++) {
                ts[t] = new Thread(() -&gt; {
                    for (int i = 0; i &lt; LAN; i++) {
                        try {
                            if (kieu instanceof StringBuilder s) s.append('a'); else ((StringBuffer) kieu).append('a');
                        } catch (RuntimeException e) { loi.incrementAndGet(); }
                    }
                });
                ts[t].start();
            }
            for (Thread t : ts) t.join();
            System.out.println(kieu.getClass().getSimpleName() + ": mong " + (LUONG * LAN) + " ky tu, thuc te length=" + kieu.length() + ", ngoai le=" + loi.get());
        }

        System.out.println("&#92;n== StringBuffer an toan tung lenh, KHONG an toan ca cum lenh ==");
        StringBuffer sf = new StringBuffer();
        Thread[] ts = new Thread[2];
        for (int t = 0; t &lt; 2; t++) {
            final char ch = (char) ('A' + t);
            ts[t] = new Thread(() -&gt; { for (int i = 0; i &lt; 20000; i++) { sf.append(ch).append(ch); } });
            ts[t].start();
        }
        for (Thread t : ts) t.join();
        int le = 0;                               // so cap chu "le": moi lan append 2 chu giong nhau phai di thanh cap
        String s = sf.toString();
        int i = 0;
        while (i &lt; s.length() - 1) { if (s.charAt(i) == s.charAt(i + 1)) i += 2; else { le++; i += 1; } }
        System.out.println("length=" + s.length() + " (dung: 80000), so cho cap 'AA'/'BB' bi chen ngang = " + le);
    }
}</code></pre>
<pre><code class="language-bash">java --add-opens java.base/java.lang=ALL-UNNAMED 05-builder-buffer.java</code></pre>
<div class="out">== synchronized? ==
StringBuilder.append(String) synchronized = false
StringBuffer.append(String) synchronized = true

== suc chua tang the nao? (append tung ky tu) ==
capacity ban dau = 16 -&gt; 34 (khi length=17) -&gt; 70 (khi length=35) -&gt; 142 (khi length=71) -&gt; 286 (khi length=143) -&gt; 574 (khi length=287)
new StringBuilder("abc").capacity() = 19

== Latin1 -&gt; UTF16: builder tu 'phinh' ==
truoc: coder=0 value.length=21
sau  : coder=1 value.length=42 length()=6</div>
<p><strong>How capacity grows.</strong> The default is 16; every time it fills up, the array is reallocated at roughly <em>double plus 2</em> (16 → 34 → 70 → 142…). <code>new StringBuilder("abc").capacity()</code> is 19 = string length + 16. Every growth means allocating a new array and copying — so if you know the size in advance (for example building ~5,000 characters of JSON) use <code>new StringBuilder(5000)</code>. The real code:</p>
<pre><code class="language-java">    private void ensureCapacityInternal(int minimumCapacity) {
        // overflow-conscious code
        int oldCapacity = value.length &gt;&gt; coder;
        if (minimumCapacity - oldCapacity &gt; 0) {
            value = Arrays.copyOf(value,
                    newCapacity(minimumCapacity) &lt;&lt; coder);
        }
    }

    /**
…
    private int newCapacity(int minCapacity) {
        int oldLength = value.length;
        int newLength = minCapacity &lt;&lt; coder;
        int growth = newLength - oldLength;
        int length = ArraysSupport.newLength(oldLength, growth, oldLength + (2 &lt;&lt; coder));
        if (length == Integer.MAX_VALUE) {
            throw new OutOfMemoryError("Required length exceeds implementation limit");
        }
        return length &gt;&gt; coder;
    }
</code></pre>
<p><strong>"Inflating" the coder too.</strong> A builder that is Latin-1 and receives one non-Latin-1 character calls <code>inflate()</code>: allocates a double-size array and switches fully to UTF16 (output: <code>coder=0 value.length=21</code> → <code>coder=1 value.length=42</code>). And <code>toString()</code> always <strong>copies</strong> the array into a new String so the String stays immutable even if the builder keeps being edited:</p>
<pre><code class="language-java">    @Override
    @IntrinsicCandidate
    public String toString() {
        // Create a copy, don't share the array
        return new String(this);</code></pre>
<p><strong>What about two threads writing?</strong> The last two parts of <code>05-builder-buffer.java</code> run four threads appending to <em>one</em> object, then two threads doing <code>append(ch).append(ch)</code>:</p>
<div class="out">== 4 luong cung append (mot lan chay, ket qua se khac may ban) ==
StringBuilder: mong 200000 ky tu, thuc te length=53150, ngoai le=0
StringBuffer: mong 200000 ky tu, thuc te length=200000, ngoai le=0

== StringBuffer an toan tung lenh, KHONG an toan ca cum lenh ==
length=80000 (dung: 80000), so cho cap 'AA'/'BB' bi chen ngang = 5077</div>
<ul>
<li><code>StringBuilder</code> shared between threads: <strong>characters are lost</strong> (53,150 instead of 200,000 in this run) — two threads read <code>count</code> and both write over the same slot. The exact number differs each run; this is a "data race", explained in lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-3-synchronized-ben-trong">8.3</a> and chapter 8.</li>
<li><code>StringBuffer</code>: all 200,000 characters — each <code>append</code> call is atomic.</li>
<li>But <code>sf.append(ch).append(ch)</code> is <em>two</em> calls: between them the other thread cuts in (5,077 "AA/BB" pairs were split in this run). <strong>"Safe per call" is not "safe per operation".</strong></li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "use StringBuffer to be safe".</strong> StringBuffer is more expensive (every call takes a lock) and still cannot rescue an operation made of several calls. Practical rule: a local variable that only one thread sees ⇒ <code>StringBuilder</code> (99% of cases). Several threads writing into one buffer ⇒ lock the whole operation yourself, or give each thread its own builder and merge. <code>StringBuffer</code> mostly survives in old code.</p></div>

<h3>9. Unicode length and emoji: what does length() count?</h3>
<p>Analogy: <strong>a Lego model</strong>. You see "one car" (a <em>grapheme cluster</em> — what the human eye counts as 1 character). It is really assembled from several pieces (<em>code points</em> — Unicode numbers written U+xxxx). Each piece is stored by Java in one or two 16-bit memory cells (<em>code units</em> — UTF-16 units, which is exactly the <code>char</code> type). And when written to a file/network, each piece becomes 1–4 UTF-8 bytes.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Grapheme (display cluster)</span><span class="lz-v">what your eyes see as "one letter": 👨‍👩‍👧 or ệ. Count with <code>java.text.BreakIterator</code></span></div>
<div class="lz-layer"><span class="lz-k">Code point (Unicode number)</span><span class="lz-v">U+1F600, U+1EC7…; can be glued with the "glue" character ZWJ (U+200D) or combining marks. Count with <code>codePointCount</code> / <code>codePoints()</code></span></div>
<div class="lz-layer"><span class="lz-k">UTF-16 code unit (<code>char</code>)</span><span class="lz-v">a code point ≥ U+10000 needs <em>two</em> chars (a surrogate pair). <code>length()</code> and <code>charAt</code> work at this layer</span></div>
<div class="lz-layer"><span class="lz-k">UTF-8 byte</span><span class="lz-v">what really travels over the network/to disk: 1–4 bytes per code point. Count with <code>getBytes(UTF_8).length</code></span></div>
</div>
<p>Run <code>06-unicode.java</code> to see all four layers for each example (the table of numbers is at the top of the output):</p>
<pre><code class="language-java">import java.nio.charset.StandardCharsets;
import java.text.BreakIterator;
import java.text.Normalizer;
import java.util.Locale;

class UnicodeDoDai {
    static int cum(String s) {
        BreakIterator it = BreakIterator.getCharacterInstance(Locale.ROOT);
        it.setText(s);
        int n = 0;
        while (it.next() != BreakIterator.DONE) n++;
        return n;
    }
    static void soi(String nhan, String s) {
        System.out.printf("%-22s length()=%-2d codePointCount=%-2d graphemes=%-2d UTF-8 bytes=%-2d%n",
                nhan, s.length(), s.codePointCount(0, s.length()), cum(s), s.getBytes(StandardCharsets.UTF_8).length);
    }
    static String hex(String s) {
        StringBuilder b = new StringBuilder();
        s.chars().forEach(c -&gt; b.append(String.format("U+%04X ", c)));
        return b.toString().trim();
    }

    public static void main(String[] args) {
        soi("&#92;"A&#92;"", "A");
        soi("&#92;"&#92;u1ec7&#92;" (dung san)", "&#92;u1ec7");
        soi("&#92;"e&#92;"+dau nang+dau mu", "e&#92;u0323&#92;u0302");
        soi("smiley U+1F600", "&#92;ud83d&#92;ude00");
        soi("co Viet Nam (2 ky tu)", "&#92;ud83c&#92;uddfb&#92;ud83c&#92;uddf3");
        soi("gia dinh (ZWJ)", "&#92;ud83d&#92;udc68&#92;u200d&#92;ud83d&#92;udc69&#92;u200d&#92;ud83d&#92;udc67");
        soi("thumbs up + da nau", "&#92;ud83d&#92;udc4d&#92;ud83c&#92;udffd");

        String smiley = "&#92;ud83d&#92;ude00";
        System.out.println("&#92;n-- cat / dao / duyet --");
        System.out.println("smiley.charAt(0) la gi: " + hex(smiley.substring(0, 1)) + " (nua cap thay the, khong in duoc)");
        System.out.println("smiley.codePointAt(0)  = U+" + Integer.toHexString(smiley.codePointAt(0)).toUpperCase());
        System.out.println("Character.isSurrogate(smiley.charAt(0)) = " + Character.isSurrogate(smiley.charAt(0)));
        String s = "a" + smiley + "b";
        System.out.println("reverse(a + smiley + b) -&gt; " + hex(new StringBuilder(s).reverse().toString()));
        System.out.println("chars()      dem = " + s.chars().count() + ", codePoints() dem = " + s.codePoints().count());

        System.out.println("&#92;n-- cung mot chu 'e dau nang+mu', hai cach luu --");
        String dung = "&#92;u1ec7", rieng = "e&#92;u0323&#92;u0302";
        System.out.println("dung.equals(rieng) = " + dung.equals(rieng));
        System.out.println("dung  : " + hex(dung) + " | rieng : " + hex(rieng));
        String nfc = Normalizer.normalize(rieng, Normalizer.Form.NFC);
        String nfd = Normalizer.normalize(dung, Normalizer.Form.NFD);
        System.out.println("NFC(rieng).equals(dung) = " + nfc.equals(dung) + " | NFD(dung) = " + hex(nfd));

        System.out.println("&#92;n-- hoa/thuong khong luon giu do dai --");
        System.out.println("&#92;"stra&#92;u00dfe&#92;".toUpperCase() = " + "stra&#92;u00dfe".toUpperCase(Locale.ROOT) + " (length " + "stra&#92;u00dfe".length() + " -&gt; " + "stra&#92;u00dfe".toUpperCase(Locale.ROOT).length() + ")");
        System.out.println("&#92;"TITLE&#92;".toLowerCase(tr-TR) = " + hex("TITLE".toLowerCase(Locale.forLanguageTag("tr-TR")).substring(0, 5)) + " ; ROOT = " + "TITLE".toLowerCase(Locale.ROOT));
    }
}</code></pre>
<pre><code class="language-bash">java 06-unicode.java</code></pre>
<div class="out">"A"                    length()=1  codePointCount=1  graphemes=1  UTF-8 bytes=1 
"ệ" (dung san)         length()=1  codePointCount=1  graphemes=1  UTF-8 bytes=3 
"e"+dau nang+dau mu    length()=3  codePointCount=3  graphemes=1  UTF-8 bytes=5 
smiley U+1F600         length()=2  codePointCount=1  graphemes=1  UTF-8 bytes=4 
co Viet Nam (2 ky tu)  length()=4  codePointCount=2  graphemes=1  UTF-8 bytes=8 
gia dinh (ZWJ)         length()=8  codePointCount=5  graphemes=1  UTF-8 bytes=18
thumbs up + da nau     length()=4  codePointCount=2  graphemes=1  UTF-8 bytes=8 </div>
<p>Examples worth remembering: <code>"😀"</code> has <code>length() = 2</code> but only 1 code point; the <strong>Vietnam flag</strong> is <em>two</em> code points (two "regional indicator letters" joined) = 4 code units = 8 UTF-8 bytes; the <strong>family emoji</strong> 👨‍👩‍👧 is 5 code points (3 people + 2 ZWJ glue characters) = <code>length() = 8</code> = 18 bytes, yet for the user it is <em>one</em> symbol — the <code>BreakIterator</code> of JDK 21.0.9 counts exactly 1 (older JDKs may count differently; not measured). The precomposed <code>ệ</code> is 1 code unit and 3 UTF-8 bytes; the "decomposed" form <code>e</code> + dot-below + circumflex is 3 code points that look <em>identical</em>. The rest of the output:</p>
<div class="out">
-- cat / dao / duyet --
smiley.charAt(0) la gi: U+D83D (nua cap thay the, khong in duoc)
smiley.codePointAt(0)  = U+1F600
Character.isSurrogate(smiley.charAt(0)) = true
reverse(a + smiley + b) -&gt; U+0062 U+D83D U+DE00 U+0061
chars()      dem = 4, codePoints() dem = 3

-- cung mot chu 'e dau nang+mu', hai cach luu --
dung.equals(rieng) = false
dung  : U+1EC7 | rieng : U+0065 U+0323 U+0302
NFC(rieng).equals(dung) = true | NFD(dung) = U+0065 U+0323 U+0302

-- hoa/thuong khong luon giu do dai --
"straße".toUpperCase() = STRASSE (length 6 -&gt; 7)
"TITLE".toLowerCase(tr-TR) = U+0074 U+0131 U+0074 U+006C U+0065 ; ROOT = title</div>
<ul>
<li><strong>Cutting inside a surrogate pair</strong>: <code>smiley.substring(0, 1)</code> takes only the first half <code>U+D83D</code> — it cannot be printed and comes out as <code>?</code> or a broken glyph. <code>StringBuilder.reverse()</code> <em>does</em> know about surrogate pairs (the result keeps <code>U+D83D U+DE00</code> together), but not about glued clusters (reversing the family emoji scatters its pieces).</li>
<li><strong>Two ways to store the same letter</strong>: precomposed and decomposed <code>"ệ"</code> have <code>equals</code> = <code>false</code>. Normalizing with <code>Normalizer.normalize(s, Form.NFC)</code> (merge to the precomposed form) makes them equal. For Vietnamese, normalize to NFC when you receive data from a search box, a file or text pasted from another source, before comparing, indexing or checking duplicates.</li>
<li><strong>Upper/lower case does not keep the length</strong>: <code>"straße".toUpperCase()</code> becomes <code>STRASSE</code> (6 → 7 characters). And <code>"TITLE".toLowerCase()</code> under the Turkish locale (<code>tr-TR</code>) gives the dotless <code>ı</code> (U+0131), not <code>i</code> — a classic bug when comparing key or command names. For identifiers, column names and headers: always <code>toLowerCase(Locale.ROOT)</code>.</li>
</ul>
<p><strong>Compared with Node.js</strong> (<code>08-node-chuoi.js</code>): JavaScript also uses UTF-16, so the same "trap" exists; <code>[...s]</code> iterates by code point, while <code>Intl.Segmenter</code> counts display clusters.</p>
<pre><code class="language-bash">node 08-node-chuoi.js</code></pre>
<div class="out">'😀'.length            = 2
[...'😀'].length       = 1
codePointAt(0) hex     = 1f600
family .length         = 8 , [...family].length = 5
Intl.Segmenter graphemes = 1
t[0]='C' khong doi gi  =&gt; cuong
'ệ' dựng sẵn == tổ hợp  = false , sau normalize('NFC') = true</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — using <code>length()</code> to limit "the number of characters" a user types.</strong> Bean Validation <code>@Size(max = 10)</code> counts with the string's <code>length()</code>: a name with 5 emoji counts as 10. Meanwhile PostgreSQL's <code>VARCHAR(n)</code> column counts characters (code points), and many APIs limit by <em>bytes</em>. Three ways of counting ⇒ three results; decide exactly "limit by what" and measure with the right function (<code>codePointCount</code> or <code>getBytes</code>) at the system boundary.</p></div>

<h3>10. How it is done at a company</h3>
<ul>
<li><strong>Code review — rules you can check by eye:</strong> no <code>==</code>/<code>!=</code> on String (static analysis tools such as SonarQube or IntelliJ inspections catch this); literal on the left of <code>equals</code>; no <code>s += …</code> in big loops (use <code>StringBuilder</code>, <code>String.join</code> or <code>Collectors.joining</code>); when mixing numbers/chars in an expression, start with a string.</li>
<li><strong>Logging:</strong> use SLF4J placeholders <code>log.debug("user {} login", id)</code> instead of <code>"user " + id + " login"</code>: when DEBUG is off the concatenation does not run (and the argument's toString is not called).</li>
<li><strong>Passwords/secrets:</strong> an immutable String means you <em>cannot erase</em> its content after use; it stays in the heap until the GC cleans it and can end up in a heap dump or core dump. That is why sensitive APIs (for example <code>Console.readPassword()</code>) return a <code>char[]</code> so you can overwrite it after use. In a Spring Boot service, never log a whole string containing a token.</li>
<li><strong>Observing memory:</strong> when the heap swells, run <code>jcmd &lt;pid&gt; GC.class_histogram</code>. In string-heavy services <code>[B</code> (byte arrays) and <code>java.lang.String</code> are usually at the top. Run <code>12-histogram.java</code> to see the pattern (300,000 strings):
<pre><code class="language-bash">java -Xmx512m 12-histogram.java</code></pre>
<div class="out"> num     #instances         #bytes  class name (module)
-------------------------------------------------------
   1:        316456       25163784  [B (java.base@21.0.9)
   2:        316165        7587960  java.lang.String (java.base@21.0.9)
   3:          2623        1671704  [Ljava.lang.Object; (java.base@21.0.9)</div>
A neat number: <code>7,587,960 ÷ 316,165 = 24</code> bytes per String object — exactly the number computed in section 1. The <code>[B</code> arrays take about three times as much. If it reaches the top because of <em>many identical strings</em>, that is when to consider <code>-XX:+UseStringDeduplication</code> (section 5) on G1.</li>
<li><strong>A Spring Boot service in Docker on a VPS:</strong> strings are everywhere (JSON, SQL, headers). Turn on JFR or look at a histogram before "optimizing String"; most services have their bottleneck in queries/network, not in String. Optimize only after measuring.</li>
<li><strong>Team conventions:</strong> normalize input from outside (forms, files, APIs) with <code>strip()</code> (understands Unicode whitespace, unlike <code>trim()</code> which handles only codes ≤ U+0020) + NFC + a length limit <em>before</em> storing.</li>
</ul>

<h3>11. What the interviewer will ask</h3>
<p><strong>Fresher</strong></p>
<ul>
<li><em>"How do String, StringBuilder and StringBuffer differ?"</em> — Model answer: String is immutable; StringBuilder is mutable, unsynchronized, fast; StringBuffer is mutable with every method <code>synchronized</code>. <strong>Follow-up:</strong> "Is StringBuffer really thread-safe for <code>append(a).append(b)</code>?" — No: each call is safe, the pair is not (demo in section 8). <strong>Common mistake:</strong> answering "StringBuffer is safer so always use it".</li>
<li><em>"How does <code>==</code> differ from <code>equals</code> for String?"</em> — <code>==</code> compares references, <code>equals</code> compares content; identical literals share one pooled object so <code>==</code> is sometimes true. <strong>Follow-up:</strong> "Why is <code>new String("a") == "a"</code> false?" <strong>Mistake:</strong> saying "<code>==</code> compares the string value".</li>
</ul>
<p><strong>1–2 years</strong></p>
<ul>
<li><em>"How many objects does <code>String s = new String("abc")</code> create?"</em> — At most two: the literal <code>"abc"</code> (in the pool, if not already there) and the new heap object; the new object shares the byte array with the literal. <strong>Follow-up:</strong> "What if the literal is already in the pool? And in which memory area does the pool sit?" — only one new object; the pool is on the heap since Java 7. <strong>Mistake:</strong> saying "always two" or "the pool is in PermGen/Metaspace".</li>
<li><em>"<code>String a = "x" + "y"</code> and <code>b = x + "y"</code> (x is a variable) — is <code>a == "xy"</code>? is <code>b == "xy"</code>?"</em> — a: <code>true</code> (constants, javac folds them); b: <code>false</code> (concatenated at run time) — unless <code>x</code> is a <code>final</code> constant. <strong>Follow-up:</strong> "Prove it with a tool" — <code>javap -c</code> shows <code>ldc "xy"</code> for a and <code>invokedynamic</code> for b.</li>
</ul>
<p><strong>3–4 years</strong></p>
<ul>
<li><em>"Why is String immutable? What is the price?"</em> — Pool/sharing, cached hash, thread safety, security, JIT optimization. The price: every "edit" creates a new object (concatenation in a loop is O(n²)), and sensitive data cannot be wiped from memory ⇒ <code>char[]</code> for passwords. <strong>Follow-up:</strong> "What if the array could be changed by reflection?" — the cached hash makes a HashMap key go missing; one literal changes everywhere (demo in section 3). <strong>Mistake:</strong> only saying "for thread safety".</li>
<li><em>"What are Compact Strings? What changes in memory?"</em> — JEP 254, Java 9: <code>byte[]</code> + <code>coder</code>; all Latin-1 means 1 byte per character, a single non-Latin-1 character means the whole string uses 2 bytes per character. <strong>Follow-up:</strong> "Does a service handling accented Vietnamese benefit?" — only for strings without characters like ệ, ạ, ư; accented strings fall into UTF16. The flag <code>-XX:-CompactStrings</code> switches it off. <strong>Mistake:</strong> saying "Java 9 switched to UTF-8".</li>
<li><em>"What bytecode does Java 9+ generate for <code>a + b + c</code>? Why the change?"</em> — <code>invokedynamic</code> to <code>StringConcatFactory.makeConcatWithConstants</code> with a recipe; the JDK picks the strategy at run time (measure the length first, allocate one array); already-compiled code benefits from newer JDK optimizations (JEP 280). <strong>Follow-up:</strong> "So is <code>s += x</code> in a loop no longer slow?" — No, it is still O(n²) because each iteration copies everything. <strong>Mistake:</strong> "Java 9 still uses StringBuilder but faster".</li>
<li><em>"What is <code>"😀".length()</code>? How do you count the characters the user sees?"</em> — 2 (two UTF-16 code units); <code>codePointCount</code> gives code points; for display clusters use <code>BreakIterator</code> (flags and the family emoji join several code points). <strong>Follow-up:</strong> "Are precomposed and decomposed <code>"é"</code> equal? What do you do?" — no; normalize with Normalizer NFC. <strong>Mistake:</strong> saying "length() counts characters".</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create a folder and copy <code>02-pool-intern.java</code>. <strong>Before running</strong>, write on paper your <code>true/false</code> answer for every comparison line, then run <code>java 02-pool-intern.java</code> and count how many you guessed right. For each wrong line, find the matching explanation in section 4.</li>
<li>In the same file add the line <code>final String fb = new String("a");</code> and compare <code>(fb + "b") == "ab"</code>. Guess first, run again, and explain why <code>final</code> here does <em>not</em> make it a constant.</li>
<li>Run <code>java --add-opens java.base/java.lang=ALL-UNNAMED 03-compact-strings.java</code>. Print the <code>coder</code> of "Thái" and of "Cường" (or run <code>13-substring.java</code>, which does exactly this) to see the boundary; then try <em>your own full name</em> with and without diacritics. Note which characters flip it to <code>coder=1</code> and the difference in <code>value.length</code>.</li>
<li>Run <code>javac -d build 04-noi-chuoi.java</code> then <code>javap -c -p -cp build NoiChuoi</code>. Find the exact <code>invokedynamic</code> instruction in <code>ghep</code>; also run <code>javac --release 8 -d build8 …</code> and count the <code>append</code> calls in the Java 8 version.</li>
<li>Run <code>java 06-unicode.java</code>, then add a line <code>soi("your name", "…")</code> with your own name (with diacritics) and an emoji. Record the 4 numbers.</li>
</ol><p><strong>Done when:</strong> (a) you guessed at least 9 of 11 lines in step 1 or can explain each wrong one; (b) step 3 shows that "Thái" has <code>coder=0</code> (Latin-1 letters such as à, á, â, ã, é, ê, ì, í, ò, ó, ô, õ, ù, ú, ý stay 1 byte each), while "Cường" has <code>coder=1</code> with <code>value.length</code> double <code>length()</code> — only a name containing at least one character outside Latin-1 (ă, đ, ơ, ư, ạ, ả, ệ, ờ…) becomes UTF16; (c) you found <code>invokedynamic</code> in step 4 and showed that the Java 8 version has 5 <code>append</code> calls; (d) step 5 gives a <code>length()</code> different from <code>codePointCount</code> for your emoji.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Immutable</span><span class="v">An object whose content cannot change after creation; to "edit" it you must create a new object.</span></div>
<div class="kv"><span class="k">String pool / StringTable</span><span class="v">The JVM hash table that keeps ONE representative object for each constant string content.</span></div>
<div class="kv"><span class="k">intern</span><span class="v">A method that returns the canonical object in the pool for that content, adding it if missing.</span></div>
<div class="kv"><span class="k">Compact Strings (JEP 254)</span><span class="v">String stores <code>byte[]</code> + <code>coder</code>: 1 byte per character if all Latin-1, otherwise 2 bytes per character.</span></div>
<div class="kv"><span class="k">Latin-1 (code range U+0000–U+00FF)</span><span class="v">The one-byte character range; has <code>é</code>, but not <code>ệ</code>, <code>€</code> or emoji.</span></div>
<div class="kv"><span class="k">invokedynamic</span><span class="v">A bytecode instruction that lets the JVM link how to perform an operation at run time; used for string concatenation (JEP 280) and lambdas.</span></div>
<div class="kv"><span class="k">Code unit / code point / grapheme</span><span class="v">Three layers of counting "length": a 16-bit cell, a U+xxxx number, and what the human eye sees as one character.</span></div>
<div class="kv"><span class="k">Surrogate pair</span><span class="v">Two <code>char</code>s representing one code point ≥ U+10000 (such as emoji).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A String is a 24-byte object (by default) pointing to a <code>byte[]</code>, with a cached <code>coder</code> and <code>hash</code>; it is immutable for pool sharing, cached hash, thread safety, security and the JIT.</li>
<li>Literals and constant expressions are "interned" into the pool (on the heap, cleaned when nothing points to them); <code>new String</code>, run-time concatenation and <code>StringBuilder.toString()</code> give new objects ⇒ use only <code>equals</code>.</li>
<li>Compact Strings (Java 9): all-Latin-1 text costs 1 byte per character (measured: 147 versus 243 bytes); a single character like ệ turns the whole string into 2 bytes per character.</li>
<li>The <code>+</code> operator becomes <code>invokedynamic makeConcatWithConstants</code> (Java 9+, JEP 280) or is folded by javac; in a loop it is still O(n²) ⇒ use <code>StringBuilder</code>.</li>
<li><code>StringBuilder</code> is the default; <code>StringBuffer</code> only locks each call and cannot save a multi-call operation; a builder grows its capacity to about double plus 2.</li>
<li><code>length()</code> counts UTF-16 code units, not "letters": emoji = 2, a flag = 4, a family = 8; use <code>codePointCount</code>, <code>BreakIterator</code> and <code>Normalizer</code> when you need the user's meaning.</li>
</ul>

<a class="link-card" href="https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/lang/String.java" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">String.java — OpenJDK source</span><span class="lc-sub">Read the value/coder/hash fields, hashCode, intern and the isLatin1() branches that this lesson excerpted.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/254" target="_blank" rel="noopener">
  <span class="lc-ico">🧬</span>
  <span class="lc-body"><span class="lc-title">JEP 254 — Compact Strings</span><span class="lc-sub">The reasoning, design and risks of changing how String is stored in Java 9.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/280" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">JEP 280 — Indify String Concatenation</span><span class="lc-sub">Why javac stopped generating StringBuilder and uses invokedynamic to join strings.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html#jls-3.10.5" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">JLS §3.10.5 — String Literals</span><span class="lc-sub">The official specification: string literals are interned; see also §15.18.1 and §15.29 for concatenation and constant expressions.</span></span>
</a>
<a class="link-card" href="https://nvd.nist.gov/vuln/detail/CVE-2011-4858" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">CVE-2011-4858 (NVD)</span><span class="lc-sub">The record of the hash-collision vulnerability in Apache Tomcat described in the incident section.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Javadoc java.lang.String (Java 21)</span><span class="lc-sub">The official description of UTF-16, code points, intern and the codePoint* methods.</span></span>
</a>

</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.2 · String từ bên trong</span>
<h2>String bên trong chỉ là một mảng byte không ai sửa được: nằm chung trong pool, tự co về 1 byte/ký tự, được nối bằng invokedynamic — và length() không đếm "chữ" như mắt bạn thấy</h2>
<p class="lead">Ở PRO192 bạn đã dùng <code>String</code> hằng ngày: <code>equals</code>, <code>substring</code>, <code>+</code>. Bài này mở nắp nó ra: <strong>một String thật sự gồm những gì trong bộ nhớ</strong>, vì sao JDK bắt nó bất biến, <strong>"string pool" là gì và nằm ở đâu</strong>, vì sao Java 9 đổi cách lưu ký tự, dấu <code>+</code> được biên dịch thành gì, và vì sao <code>"😀".length()</code> bằng 2. Mọi điều đều có chương trình chạy thật để bạn tự kiểm — không phải tin lời bài viết.</p>

<h3>Học xong bạn làm được gì</h3>
<ul>
<li>Vẽ được bố cục một <code>String</code> (đối tượng + mảng <code>byte[]</code> + <code>coder</code> + <code>hash</code>) và <strong>đọc đúng các dòng trong <code>String.java</code></strong> chứng minh điều đó.</li>
<li>Giải thích <strong>năm lý do</strong> String bất biến, và <em>chỉ ra chuyện gì xảy ra</em> nếu ai đó lén sửa được mảng bên trong (HashMap "mất" khoá, một chữ đổi ở mọi nơi).</li>
<li>Đoán đúng kết quả <code>==</code> giữa các chuỗi (literal, <code>new String</code>, <code>intern()</code>, ghép hằng, ghép biến) và giải thích bằng "pool" thay vì học thuộc.</li>
<li>Nói được <strong>Compact Strings (JEP 254, Java 9)</strong> tiết kiệm bao nhiêu (đo thật: 147 byte so với 243 byte cho chuỗi 100 ký tự) và vì sao <strong>một chữ "ệ"</strong> làm cả chuỗi tốn gấp đôi.</li>
<li>Mở <code>javap -c</code> và thấy <code>invokedynamic makeConcatWithConstants</code> (JEP 280, Java 9) thay cho <code>StringBuilder</code> của Java 8; biết vì sao <code>s += x</code> trong vòng lặp vẫn chậm.</li>
<li>Chọn đúng <code>StringBuilder</code> hay <code>StringBuffer</code>, đếm đúng "độ dài" chuỗi có emoji/tiếng Việt (code unit, code point, grapheme), và chuẩn hoá Unicode khi so sánh.</li>
</ul>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-slide-pro5-1">PRO192 — 1.E Numbers and Strings</a> và nhắc qua ở <a href="/courses/spring-boot/learn?lessonSlug=sb-1-2-pattern-matching">Spring Boot — 1.2</a>: dùng các phương thức của String (<code>equals</code>, <code>substring</code>, <code>indexOf</code>…), String bất biến nên mỗi lần "sửa" là ra chuỗi mới, và text block <code>"""…"""</code> để viết chuỗi nhiều dòng. Bài này <strong>không lặp lại cách dùng</strong> — nó đi xuống tầng dưới: bố cục bộ nhớ, pool, cách lưu byte, bytecode của dấu <code>+</code> và độ dài Unicode.</p></div>

<h3>1. Bức tranh: một String là hai đối tượng chứ không phải một</h3>
<p>Liên tưởng: <strong>một tấm thẻ sinh viên</strong>. Thẻ nhựa (đối tượng <code>String</code>) chỉ ghi vài thông tin nhỏ và <em>trỏ</em> tới hồ sơ chi tiết (mảng <code>byte[]</code> chứa các ký tự). Nhìn từ ngoài bạn chỉ thấy "một thẻ", nhưng trong bộ nhớ có hai vật. Đây là các trường thật của lớp <code>java.lang.String</code> trong JDK 21 (trích <code>String.java</code>):</p>
<pre><code class="language-java">    @Stable
    private final byte[] value;
…
    private final byte coder;
…
    private int hash; // Default to 0
…
    private boolean hashIsZero; // Default to false;</code></pre>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">biến cục bộ <code>s</code></span><span class="lz-v">nằm trong khung ngăn xếp; chỉ giữ một tham chiếu (địa chỉ) tới đối tượng String</span></div>
<div class="lz-layer"><span class="lz-k">đối tượng <code>String</code> (heap)</span><span class="lz-v">header + <code>value</code> (tham chiếu tới mảng) + <code>coder</code> (1 byte: 0 = LATIN1, 1 = UTF16) + <code>hash</code> (số nguyên lưu sẵn) + <code>hashIsZero</code> (cờ)</span></div>
<div class="lz-layer"><span class="lz-k">mảng <code>byte[]</code> (heap)</span><span class="lz-v">header mảng + các byte ký tự: 1 byte/ký tự nếu LATIN1, 2 byte/ký tự nếu UTF16</span></div>
</div>
<p>Bố cục header, căn lề 8 byte, con trỏ nén (compressed oops) bạn đã thấy ở bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-3-vung-nho-doi-tuong">1.3</a>. Tính theo bố cục đó, đối tượng String mặc định nặng <strong>24 byte</strong> (12 byte header + 4 byte <code>value</code> + 4 byte <code>hash</code> + 1 byte <code>coder</code> + 1 byte <code>hashIsZero</code> = 22, căn lên 24). Bạn sẽ <em>đo</em> con số này ở mục 10 bằng <code>jcmd</code>.</p>

<h3>2. Chạy thử (1): nhìn vào bên trong một String</h3>
<p>Chương trình dưới dùng reflection (bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-2-reflection-methodhandle">4.2</a> sẽ dạy kỹ) để đọc các trường private của <code>String</code>. JDK 9+ chặn việc này theo mặc định (hệ thống module), nên phải thêm cờ <code>--add-opens</code>. Gõ vào tệp <code>01-ben-trong-string.java</code>:</p>
<pre><code class="language-java">import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.HashMap;
import java.util.Map;

class BenTrongString {
    static Object truong(String s, String ten) throws Exception {
        Field f = String.class.getDeclaredField(ten);
        f.setAccessible(true);
        return f.get(s);
    }

    static String lay() { return "cuong"; }   // mot cho khac trong chuong trinh cung viet "cuong"

    public static void main(String[] args) throws Exception {
        System.out.println("== Cac truong cua java.lang.String (JDK 21) ==");
        for (Field f : String.class.getDeclaredFields()) {
            if (!Modifier.isStatic(f.getModifiers()))
                System.out.println(Modifier.toString(f.getModifiers()) + " " + f.getType().getSimpleName() + " " + f.getName());
        }

        String s = "cuong";
        byte[] value = (byte[]) truong(s, "value");
        System.out.println("&#92;n== Nhin vao &#92;"cuong&#92;" ==");
        System.out.println("value.length = " + value.length + ", coder = " + truong(s, "coder")
                + ", hash(truoc) = " + truong(s, "hash"));
        System.out.println("hashCode() = " + s.hashCode() + ", hash(sau) = " + truong(s, "hash"));

        System.out.println("&#92;n== Neu DUOC sua mang value (chi lam duoc nho --add-opens) ==");
        Map&lt;String, Integer&gt; map = new HashMap&lt;&gt;();
        map.put(s, 1);
        String tuHang = "cuong";                // cung mot doi tuong trong pool voi s
        System.out.println("truoc: s=" + s + ", tuHang=" + tuHang + ", lay()=" + lay() + ", s==tuHang " + (s == tuHang));
        value[0] = (byte) 'C';                  // sua tai cho: cuong -&gt; Cuong
        System.out.println("sau  : s=" + s + ", tuHang=" + tuHang + ", lay()=" + lay());
        System.out.println("s.hashCode() van = " + s.hashCode() + " (da luu trong truong hash)");
        String cu = new String(new char[] {'c', 'u', 'o', 'n', 'g'});   // chuoi MOI, noi dung chu cu
        String moi = new String(new char[] {'C', 'u', 'o', 'n', 'g'});  // chuoi MOI, noi dung chu moi
        System.out.println("map.get(literal &#92;"cuong&#92;") = " + map.get("cuong") + "   &lt;- literal cung la doi tuong da bi sua, nen == thang");
        System.out.println("map.get(chuoi moi &#92;"cuong&#92;") = " + map.get(cu) + "   &lt;- hash cu khop ngan, nhung equals(&#92;"Cuong&#92;") sai");
        System.out.println("map.get(chuoi moi &#92;"Cuong&#92;") = " + map.get(moi) + "   &lt;- hash cua &#92;"Cuong&#92;" = " + moi.hashCode() + ", nhay sang ngan khac");
    }
}</code></pre>
<p>Chạy <strong>không</strong> có cờ thì JDK từ chối — đó chính là hàng rào bảo vệ tính bất biến:</p>
<pre><code class="language-bash">java 01-ben-trong-string.java</code></pre>
<div class="out">Exception in thread "main" java.lang.reflect.InaccessibleObjectException: Unable to make field private final byte[] java.lang.String.value accessible: module java.base does not "opens java.lang" to unnamed module @13e39c73
	at java.base/java.lang.reflect.AccessibleObject.throwInaccessibleObjectException(AccessibleObject.java:391)
	at java.base/java.lang.reflect.AccessibleObject.checkCanSetAccessible(AccessibleObject.java:367)
	at java.base/java.lang.reflect.AccessibleObject.checkCanSetAccessible(AccessibleObject.java:315)</div>
<p>Chạy có cờ mở module <code>java.lang</code> cho đoạn mã của bạn:</p>
<pre><code class="language-bash">java --add-opens java.base/java.lang=ALL-UNNAMED 01-ben-trong-string.java</code></pre>
<div class="out">== Cac truong cua java.lang.String (JDK 21) ==
private final byte[] value
private final byte coder
private int hash
private boolean hashIsZero

== Nhin vao "cuong" ==
value.length = 5, coder = 0, hash(truoc) = 0
hashCode() = 95024310, hash(sau) = 95024310</div>
<p>Đọc kết quả: <code>"cuong"</code> có <code>value.length = 5</code> và <code>coder = 0</code> (LATIN1: 1 byte/ký tự). Lúc đầu <code>hash = 0</code> — <strong>hashCode chưa được tính</strong>; gọi <code>hashCode()</code> lần đầu mới tính và lưu vào trường <code>hash</code>. Lần sau trả ngay giá trị đã lưu. Đây là mã thật của JDK 21:</p>
<pre><code class="language-java">    public int hashCode() {
        // The hash or hashIsZero fields are subject to a benign data race,
        // making it crucial to ensure that any observable result of the
        // calculation in this method stays correct under any possible read of
        // these fields. Necessary restrictions to allow this to be correct
        // without explicit memory fences or similar concurrency primitives is
        // that we can ever only write to one of these two fields for a given
        // String instance, and that the computation is idempotent and derived
        // from immutable state
        int h = hash;
        if (h == 0 &amp;&amp; !hashIsZero) {
            h = isLatin1() ? StringLatin1.hashCode(value)
                           : StringUTF16.hashCode(value);
            if (h == 0) {
                hashIsZero = true;
            } else {
                hash = h;
            }
        }
        return h;</code></pre>
<p>Hai điều đáng để ý trong mã. <strong>(1)</strong> Công thức hash là <code>s[0]·31<sup>n−1</sup> + … + s[n−1]</code>; vì chuỗi không đổi nên kết quả không bao giờ đổi và <em>được phép lưu lại</em>. <strong>(2)</strong> Có thêm cờ <code>hashIsZero</code> để chuỗi có hash thật sự bằng 0 (ví dụ chuỗi rỗng) cũng không bị tính lại mỗi lần. Chú thích trong mã nói rõ đây là "benign data race" (đua dữ liệu vô hại): hai luồng có thể cùng tính, nhưng cả hai ra cùng một số, nên không cần khoá.</p>

<h3>3. Vì sao String bất biến — năm lý do, và chuyện gì xảy ra nếu nó <em>không</em> bất biến</h3>
<p>Liên tưởng: <strong>tờ biên lai in sẵn</strong>. Cả lớp cùng giữ bản photo của một biên lai; nếu ai đó viết đè lên bản gốc thì mọi bản photo đều "đổi" theo, còn tờ giấy đã đóng dấu ở phòng kế toán thì sai khớp. Biên lai muốn sửa phải <em>in tờ mới</em>. String làm đúng như vậy.</p>
<div class="kv-grid">
<div class="kv"><span class="k">1. Chia sẻ an toàn (pool)</span><span class="v">Hàng nghìn nơi trong chương trình viết "cuong" có thể trỏ chung MỘT đối tượng. Chia sẻ chỉ an toàn khi không ai sửa được nó.</span></div>
<div class="kv"><span class="k">2. Hash lưu sẵn, làm khoá HashMap</span><span class="v">Hash chỉ tính một lần rồi nhớ (mục 2). Chỉ đúng nếu nội dung không đổi — nếu không, khoá nằm sai ngăn.</span></div>
<div class="kv"><span class="k">3. An toàn đa luồng miễn phí</span><span class="v">Đối tượng không đổi thì nhiều luồng đọc cùng lúc không cần <code>synchronized</code>, không cần khoá.</span></div>
<div class="kv"><span class="k">4. Bảo mật: kiểm tra rồi mới dùng</span><span class="v">Đường dẫn tệp, tên lớp cần nạp, URL, tên người dùng được <em>kiểm tra</em> rồi mới <em>dùng</em>. Nếu chuỗi đổi được giữa hai bước, kiểm tra thành vô nghĩa.</span></div>
<div class="kv"><span class="k">5. JVM tối ưu mạnh tay</span><span class="v">Khi chính String là hằng (literal, hoặc trường <code>static final</code>), JIT có thể coi nội dung của nó là hằng và gấp luôn vào mã đã biên dịch. <code>@Stable</code> (xem trích mục 1) là chú thích nội bộ của JDK cho phép điều đó với trường mảng; mã của bạn không dùng được nó.</span></div>
</div>
<p>Phần "nếu… thì sao" thì làm thật luôn. Đoạn cuối của <code>01-ben-trong-string.java</code> dùng <code>--add-opens</code> để <strong>sửa lén mảng <code>value</code></strong> của <code>"cuong"</code> thành <code>"Cuong"</code> (ký tự đầu thành <code>'C'</code>) sau khi đã nhét nó vào <code>HashMap</code>. Nhìn nửa sau của output:</p>
<div class="out">== Neu DUOC sua mang value (chi lam duoc nho --add-opens) ==
truoc: s=cuong, tuHang=cuong, lay()=cuong, s==tuHang true
sau  : s=Cuong, tuHang=Cuong, lay()=Cuong
s.hashCode() van = 95024310 (da luu trong truong hash)
map.get(literal "cuong") = 1   &lt;- literal cung la doi tuong da bi sua, nen == thang
map.get(chuoi moi "cuong") = null   &lt;- hash cu khop ngan, nhung equals("Cuong") sai
map.get(chuoi moi "Cuong") = null   &lt;- hash cua "Cuong" = 65471638, nhay sang ngan khac</div>
<p>Đọc từng dòng, đây là ba thảm hoạ liền nhau:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Một chữ đổi ở MỌI nơi</div><div class="lz-nsub">Vì <code>s</code>, <code>tuHang</code> và <code>lay()</code> cùng trỏ MỘT đối tượng trong pool, cả ba đều thành <code>Cuong</code>. Sửa một chỗ làm hỏng toàn chương trình.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Hash cũ bị "đóng băng"</div><div class="lz-nsub">Trường <code>hash</code> vẫn giữ 95024310 (hash của <code>cuong</code>), dù nội dung giờ là <code>Cuong</code> (hash thật 65471638).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">HashMap "mất" khoá</div><div class="lz-nsub">Tìm bằng chuỗi mới "cuong": đúng ngăn nhưng <code>equals</code> sai ⇒ <code>null</code>. Tìm bằng chuỗi mới "Cuong": hash thật khác ⇒ sang ngăn khác ⇒ <code>null</code>. Khoá còn nằm trong map nhưng không còn cách nào lấy ra (bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-2-hashmap-ben-trong">3.2</a> giải thích ngăn; bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-3-hop-dong-doi-tuong">2.3</a> dạy lỗi tương tự với khoá tự định nghĩa).</div></div></div>
</div>
<p>(Dòng <code>map.get(literal "cuong") = 1</code> chỉ đúng vì literal <code>"cuong"</code> bây giờ <em>chính là</em> đối tượng đã bị sửa nên <code>==</code> thắng ngay, không cần xét hash.) <strong>So với Node.js</strong>: chuỗi JavaScript cũng bất biến — <code>t[0] = "C"</code> không báo lỗi nhưng cũng không làm gì (chạy ở <code>08-node-chuoi.js</code>, kết quả ở mục 9). Hầu hết ngôn ngữ hiện đại đều chọn như vậy vì cùng các lý do trên.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "String bất biến" không có nghĩa biến <code>s</code> không đổi được.</strong> <code>String s = "a"; s = "b";</code> hợp lệ: bạn đổi <em>tham chiếu</em> <code>s</code> sang đối tượng khác; đối tượng <code>"a"</code> vẫn nguyên. Ngược lại <code>final String s</code> chỉ cấm gán lại biến, còn bất biến là tính chất của <em>đối tượng</em>. Hai chuyện khác nhau; phỏng vấn hay hỏi gộp.</p></div>

<h3><code>substring</code> chạy thế nào? — câu phỏng vấn kinh điển về bất biến</h3>
<p>Bạn dùng <code>substring</code> từ PRO192, nhưng nó chạy ra sao? Trước Java 7u6, chuỗi con <strong>dùng chung mảng ký tự của chuỗi gốc</strong> (chỉ lưu thêm vị trí đầu và độ dài). Rẻ, nhưng rò bộ nhớ: giữ một mẩu 3 ký tự của chuỗi 1 GB là giữ sống cả mảng 1 GB. Từ 7u6 (2012) <code>substring</code> <strong>chép</strong> đúng phần byte cần dùng, nên mảng lớn được thu dọn. Chính tính bất biến khiến kiểu chia sẻ cũ an toàn; chép là cái giá để không rò. Muốn thấy tận mắt, đọc <code>String.substring</code> → <code>StringLatin1.newString</code> trong <code>jdk-src</code>: nó kết thúc bằng <code>Arrays.copyOfRange</code>. Chạy <code>13-substring.java</code>:</p>
<div class="out">lon.length()=10000003 value.length=10000003
con=KET length()=3 value.length=3
chung mang value voi chuoi lon? false</div>
<p>Mẩu 3 ký tự có mảng 3 byte riêng, không phải mảng 10 triệu byte của chuỗi gốc. Câu đào sâu: <em>"chuỗi con của chuỗi 1 GB giữ bao nhiêu bộ nhớ?"</em> — Java 7u6+ chỉ vài byte của chính nó (cộng tiêu đề đối tượng); Java 6 trở về trước thì giữ cả 1 GB.</p>

<h3>Sự cố thật: hàng nghìn khoá cùng hash làm sập máy chủ (CVE-2011-4858, năm 2011)</h3>
<p>Vì hash của String được tính bằng một công thức cố định ai cũng biết, kẻ tấn công có thể <em>chế sẵn</em> nhiều chuỗi khác nhau nhưng cùng hash. Ví dụ kinh điển: <code>"Aa"</code> và <code>"BB"</code> cùng hash 2112 (vì 65·31 + 97 = 66·31 + 66 = 2112). Ghép các khối "Aa"/"BB" với nhau cho ra 2<sup>k</sup> chuỗi cùng hash. Năm 2011, lỗ hổng <strong>CVE-2011-4858</strong> ghi nhận rằng Apache Tomcat (các bản 5.5, 6.x, 7.x trước khi vá) tính hash cho tham số form mà không chống va chạm được dự đoán trước, nên kẻ tấn công từ xa gửi nhiều tham số được chế sẵn để <strong>làm CPU quá tải (từ chối dịch vụ)</strong>. Mỗi tham số là một khoá trong HashMap; tất cả rơi vào cùng một ngăn nên mỗi lần chèn phải so với mọi khoá trước đó.</p>
<p>Làm lại thí nghiệm nhỏ trong <code>07-va-cham-hash.java</code>: 16.384 chuỗi cùng hash, nhét vào <code>HashMap</code> bằng hai kiểu khoá — <code>String</code> (có <code>Comparable</code>) và một record "thô" không <code>Comparable</code> nhưng dùng cùng hash:</p>
<pre><code class="language-bash">java 07-va-cham-hash.java</code></pre>
<div class="out">"Aa".hashCode() = 2112, "BB".hashCode() = 2112
"AaAa" = 2031744, "AaBB" = 2031744, "BBAa" = 2031744, "BBBB" = 2031744
so chuoi sinh ra = 16384, so gia tri hashCode khac nhau = 1
lan 1: put 16384 khoa cung hash -&gt; khoa String (Comparable): 10 ms | khoa tho (khong Comparable): 1219 ms
lan 2: put 16384 khoa cung hash -&gt; khoa String (Comparable): 4 ms | khoa tho (khong Comparable): 1186 ms</div>
<p>Chênh lệch hàng trăm lần (đo trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi) — máy bạn sẽ khác con số, nhưng không khác xu hướng). Lý do: từ Java 8, khi một ngăn có quá nhiều phần tử, <code>HashMap</code> đổi danh sách thành <strong>cây đỏ-đen</strong> (treeify, bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-2-hashmap-ben-trong">3.2</a>) và dùng được <code>compareTo</code> của String để định hướng trong cây. Khoá không <code>Comparable</code> không được hưởng điều đó. <strong>Bài học:</strong> dữ liệu người dùng quyết định khoá của bảng băm ⇒ kẻ xấu có thể khiến nó chậm; hãy giới hạn số tham số/khoá nhận từ ngoài và dùng khoá <code>Comparable</code>.</p>

<h3>4. String pool: "kho dùng chung" các chuỗi hằng</h3>
<p>Liên tưởng: <strong>tủ tài liệu chung của lớp</strong>. Mỗi khi cần "bản nội quy", bạn không in thêm bản mới — bạn ra tủ lấy đúng một bản đã có. Ai cần cùng nội dung đều lấy chính bản đó. Đó là <em>string pool</em> (bể chuỗi): JVM giữ một bảng băm gọi là <strong>StringTable</strong>, mỗi nội dung chuỗi hằng chỉ có <em>một</em> đối tượng đại diện.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · biên dịch</span><span class="lz-t">Literal vào constant pool của tệp .class</span><span class="lz-d">javac ghi <code>"cuongthai"</code> thành một mục kiểu <code>CONSTANT_String</code> trong tệp <code>.class</code> (bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-1-bytecode-javap">1.1</a>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · lần chạy đầu</span><span class="lz-t">Lệnh <code>ldc</code> phân giải mục đó</span><span class="lz-d">JVM tra StringTable: có chuỗi cùng nội dung chưa? Chưa ⇒ tạo đối tượng trên heap, ghi vào bảng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · các lần sau</span><span class="lz-t">Mọi literal cùng nội dung trỏ chung</span><span class="lz-d">Ở bất kỳ lớp nào, <code>"cuongthai"</code> đều ra cùng một đối tượng ⇒ <code>==</code> là <code>true</code>.</span></div>
<div class="lz-step"><span class="lz-k">Ngoại lệ</span><span class="lz-t"><code>new String(…)</code>, <code>StringBuilder</code>, đọc file…</span><span class="lz-d">Tạo đối tượng MỚI trên heap, không vào pool trừ khi bạn gọi <code>intern()</code>.</span></div>
</div>
<p>Chạy <code>02-pool-intern.java</code>. Trước khi chạy, <strong>đoán từng dòng</strong>, rồi so với output:</p>
<pre><code class="language-java">class PoolIntern {
    static final String HANG = "ab";          // hang compile-time
    static String khongFinal = "a";           // khong phai hang

    public static void main(String[] args) {
        String a = "cuongthai";
        String b = "cuongthai";
        String c = new String("cuongthai");
        String d = c.intern();
        System.out.println("a == b            : " + (a == b)        + "   (hai literal cung noi dung -&gt; cung 1 doi tuong trong pool)");
        System.out.println("a == c            : " + (a == c)        + "  (new String luon tao doi tuong MOI tren heap)");
        System.out.println("a.equals(c)       : " + a.equals(c));
        System.out.println("a == c.intern()   : " + (a == d)        + "   (intern tra ve ban trong pool)");

        System.out.println("&#92;n-- ghep chuoi: luc bien dich hay luc chay? --");
        String x = "a" + "b";                  // hang -&gt; javac gop san thanh "ab"
        final String fa = "a";
        String y = fa + "b";                   // fa la final + hang -&gt; van la hang
        String nf = khongFinal;
        String z = nf + "b";                   // bien thuong -&gt; tinh luc chay
        System.out.println("&#92;"a&#92;" + &#92;"b&#92;" == HANG          : " + (x == HANG));
        System.out.println("fa(final) + &#92;"b&#92;" == HANG     : " + (y == HANG));
        System.out.println("nf(khong final) + &#92;"b&#92;" == HANG: " + (z == HANG));
        System.out.println("z.intern() == HANG           : " + (z.intern() == HANG));

        System.out.println("&#92;n-- ket qua cua StringBuilder.toString() khong tu vao pool --");
        String t = new StringBuilder("cuong").append("thai").toString();
        System.out.println("t.equals(a) = " + t.equals(a) + ", t == a = " + (t == a) + ", t.intern() == a = " + (t.intern() == a));

        System.out.println("&#92;n-- so sanh noi dung: dung equals --");
        String user = new String("ADMIN");
        System.out.println("user == &#92;"ADMIN&#92;"      : " + (user == "ADMIN"));
        System.out.println("&#92;"ADMIN&#92;".equals(user) : " + "ADMIN".equals(user));
    }
}</code></pre>
<pre><code class="language-bash">java 02-pool-intern.java</code></pre>
<div class="out">a == b            : true   (hai literal cung noi dung -&gt; cung 1 doi tuong trong pool)
a == c            : false  (new String luon tao doi tuong MOI tren heap)
a.equals(c)       : true
a == c.intern()   : true   (intern tra ve ban trong pool)

-- ghep chuoi: luc bien dich hay luc chay? --
"a" + "b" == HANG          : true
fa(final) + "b" == HANG     : true
nf(khong final) + "b" == HANG: false
z.intern() == HANG           : true

-- ket qua cua StringBuilder.toString() khong tu vao pool --
t.equals(a) = true, t == a = false, t.intern() == a = true

-- so sanh noi dung: dung equals --
user == "ADMIN"      : false
"ADMIN".equals(user) : true</div>
<p>Giải thích theo thứ tự:</p>
<ul>
<li><code>a == b</code> là <code>true</code>: hai literal cùng nội dung ⇒ một đối tượng trong pool (JLS §3.10.5: literal chuỗi được "intern").</li>
<li><code>a == c</code> là <code>false</code>: <code>new String("cuongthai")</code> luôn cấp đối tượng mới (chỉ <em>dùng chung mảng byte</em> với bản gốc: xem hàm tạo <code>String(String original)</code> ở <code>String.java</code>, dòng <code>this.value = original.value</code>). <code>c.intern()</code> thì trả về đối tượng trong pool nên <code>== a</code>.</li>
<li><code>"a" + "b" == HANG</code> là <code>true</code>: cả hai vế là <strong>biểu thức hằng</strong> (JLS §15.29) nên <strong>javac tự ghép lúc biên dịch</strong> thành <code>"ab"</code>. <code>final String fa = "a"</code> với giá trị hằng cũng là "biến hằng" (JLS §4.12.4) ⇒ cũng ghép sẵn.</li>
<li><code>nf + "b" == HANG</code> là <code>false</code>: <code>nf</code> là biến thường nên phép ghép chạy <em>lúc chạy</em>, tạo đối tượng mới ngoài pool. Gọi <code>.intern()</code> mới đưa về đúng đối tượng pool.</li>
<li>Kết quả của <code>StringBuilder.toString()</code> cũng là đối tượng mới ⇒ <code>t == a</code> là <code>false</code> dù <code>equals</code> là <code>true</code>.</li>
</ul>
<p>Đây là phần mô tả chính thức của <code>intern()</code> trong mã nguồn JDK 21 (<code>String.java</code>) — để ý nó là hàm <code>native</code>, cài đặt nằm trong JVM (C++) chứ không phải Java:</p>
<pre><code class="language-java">     * When the intern method is invoked, if the pool already contains a
     * string equal to this {@code String} object as determined by
     * the {@link #equals(Object)} method, then the string from the pool is
     * returned. Otherwise, this {@code String} object is added to the
     * pool and a reference to this {@code String} object is returned.
     * &lt;p&gt;
     * It follows that for any two strings {@code s} and {@code t},
     * {@code s.intern() == t.intern()} is {@code true}
     * if and only if {@code s.equals(t)} is {@code true}.
     * &lt;p&gt;
     * All literal strings and string-valued constant expressions are
     * interned. String literals are defined in section {@jls 3.10.5} of the
     * &lt;cite&gt;The Java Language Specification&lt;/cite&gt;.
     *
     * @return  a string that has the same contents as this string, but is
     *          guaranteed to be from a pool of unique strings.
     */
    public native String intern();</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — so sánh chuỗi bằng <code>==</code> "chạy đúng ở máy em".</strong> Trong bài LAB211 hay đồ án SWP391, <code>if (role == "ADMIN")</code> có thể chạy đúng khi bạn tự gõ literal để thử, rồi <em>sai ngay khi</em> chuỗi đến từ form, file, JSON hay cơ sở dữ liệu (đối tượng mới, không qua pool). Dòng <code>user == "ADMIN"</code> ở output trên là <code>false</code> dù <code>equals</code> là <code>true</code>. Luôn dùng <code>"ADMIN".equals(user)</code> (đặt literal bên trái để không dính NullPointerException) hoặc <code>Objects.equals</code>.</p></div>

<h3>5. Chạy thử (2): pool nằm ở đâu, có tự dọn không, intern có đáng dùng không</h3>
<p>Câu hỏi hay gặp: "string pool nằm ở heap hay metaspace?" Từ Java 7 trở đi, các đối tượng chuỗi trong pool là <strong>đối tượng bình thường trên heap</strong> (trước đó nằm ở vùng PermGen); chỉ bảng băm StringTable do JVM quản lý. Bằng chứng chạy thật: <code>jcmd &lt;pid&gt; VM.stringtable</code> in thống kê StringTable. Chương trình <code>10-stringtable.java</code> intern 100.000 chuỗi rồi hỏi <code>jcmd</code> (tự gọi vào chính nó):</p>
<pre><code class="language-bash">java 10-stringtable.java</code></pre>
<div class="out">-- luc moi khoi dong --
Number of buckets       :     65536 =    524288 bytes, each 8
Number of entries       :      3341 =     53456 bytes, each 16
-- sau intern 100.000 chuoi (con giu) --
Number of buckets       :     65536 =    524288 bytes, each 8
Number of entries       :    103347 =   1653552 bytes, each 16
-- bo tham chieu + System.gc() --
Number of buckets       :     65536 =    524288 bytes, each 8
Number of entries       :      3334 =     53344 bytes, each 16</div>
<p>Hai điều rút ra. <strong>(1)</strong> Bảng có 65.536 ngăn (đúng mặc định cờ <code>-XX:StringTableSize</code> của JDK 21 — kiểm bằng <code>java -XX:+PrintFlagsFinal -version | grep StringTableSize</code>). <strong>(2)</strong> Khi không còn ai giữ tham chiếu và GC chạy, <strong>mục trong pool biến mất</strong> (103.347 → 3.334 mục): pool không giữ chuỗi sống mãi, chuỗi chỉ ở lại khi còn nơi khác trỏ vào.</p>
<p>Vậy gọi <code>intern()</code> để tiết kiệm bộ nhớ có đáng không? Thí nghiệm <code>09-intern-bo-nho.java</code>: 300.000 dòng "trạng thái" chỉ có 5 giá trị khác nhau, mỗi dòng tạo như khi đọc từ file/DB (một đối tượng mới mỗi dòng), có và không <code>intern()</code>:</p>
<pre><code class="language-bash">java -Xmx256m 09-intern-bo-nho.java khong
java -Xmx256m 09-intern-bo-nho.java intern</code></pre>
<div class="out">khong intern  : 16500 KB cho 300000 chuoi (so doi tuong khac nhau theo == : 300000)
co intern()   : 1969 KB cho 300000 chuoi (so doi tuong khac nhau theo == : 5)</div>
<p>Với dữ liệu lặp nhiều, <code>intern()</code> cắt bộ nhớ cho chuỗi từ ~16,5 MB xuống ~2 MB (một lần chạy, gồm cả mảng <code>ArrayList</code> chứa 300.000 tham chiếu). Nhưng mỗi lần gọi là một lần tra bảng băm toàn JVM; với chuỗi <em>không lặp</em> (mã đơn hàng, UUID) nó chỉ thêm việc và thêm mục vào bảng. Cách hiện đại hơn là để GC làm giúp: <strong>cờ <code>-XX:+UseStringDeduplication</code></strong> (G1, bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">1.4</a>) cho luồng nền của GC tìm các chuỗi khác đối tượng nhưng cùng nội dung và cho chúng dùng chung mảng <code>byte[]</code> — bạn không phải sửa mã. Bản thân cờ này có trong JDK 21 (kiểm bằng <code>-XX:+PrintFlagsFinal</code>, mặc định tắt); mức tiết kiệm phụ thuộc dữ liệu nên hãy đo trên hệ thống của bạn.</p>
<div class="callout warn"><p><strong>Lưu ý:</strong> Đừng rải <code>intern()</code> vào mã ứng dụng "cho nhanh". Dùng khi (a) bạn <em>đo</em> thấy hàng triệu chuỗi trùng nhau chiếm heap, và (b) tập giá trị khác nhau nhỏ, bị chặn (mã tỉnh thành, tên trạng thái). Với tập không giới hạn (tên người dùng nhập vào) thì đừng.</p></div>

<h3>6. Compact Strings (Java 9): cùng một chữ, một nửa bộ nhớ</h3>
<p>Trước Java 9, String lưu bằng <code>char[]</code>: <strong>mỗi ký tự luôn 2 byte</strong>, dù chữ chỉ là <code>a</code>–<code>z</code> chỉ cần 1 byte. Khảo sát cho thấy phần lớn chuỗi trong chương trình thật chỉ gồm ký tự Latin-1 (ISO-8859-1: mã U+0000 đến U+00FF, gồm chữ cái tiếng Anh, <code>é</code>, <code>ñ</code>, <code>ü</code>…) nên một nửa mảng là byte 0 phí phạm. <strong>JEP 254 — Compact Strings</strong> (JDK 9) đổi: mảng thành <code>byte[]</code> kèm trường <code>coder</code>. Liên tưởng: <strong>hành lý xếp vali</strong> — nếu cả chuyến chỉ có đồ nhỏ thì dùng vali nhỏ; chỉ cần một món cồng kềnh là phải đổi cả chuyến sang vali to.</p>
<p>Mã thật trong <code>String.java</code>: độ dài suy ra từ độ dài mảng dịch bit theo <code>coder</code>, và "có phải Latin-1 không" kiểm bằng <code>coder</code> cùng hằng <code>COMPACT_STRINGS</code> (mặc định <code>true</code>, tắt được bằng <code>-XX:-CompactStrings</code>):</p>
<pre><code class="language-java">    public int length() {
        return value.length &gt;&gt; coder();
    }</code></pre>
<pre><code class="language-java">    boolean isLatin1() {
        return COMPACT_STRINGS &amp;&amp; coder == LATIN1;
    }

    @Native static final byte LATIN1 = 0;
    @Native static final byte UTF16  = 1;
</code></pre>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mọi ký tự ≤ U+00FF</span><span class="lz-v"><code>coder = 0</code> (LATIN1): mỗi ký tự 1 byte ⇒ <code>value.length == length()</code></span></div>
<div class="lz-layer"><span class="lz-k">Có ÍT NHẤT MỘT ký tự &gt; U+00FF</span><span class="lz-v"><code>coder = 1</code> (UTF16): cả chuỗi 2 byte/ký tự ⇒ <code>value.length == 2 × length()</code></span></div>
<div class="lz-layer"><span class="lz-k"><code>length()</code> = <code>value.length &gt;&gt; coder</code></span><span class="lz-v">dịch phải 0 hoặc 1 bit: chia 1 hoặc chia 2; mọi phương thức khác cũng rẽ nhánh theo <code>isLatin1()</code></span></div>
</div>
<p>Chạy <code>03-compact-strings.java</code> (đọc <code>coder</code> và độ dài mảng bằng reflection, rồi đo bộ nhớ 200.000 chuỗi dài 100 ký tự):</p>
<pre><code class="language-bash">java --add-opens java.base/java.lang=ALL-UNNAMED 03-compact-strings.java</code></pre>
<div class="out">"hello"                    length=5   coder=0 (LATIN1) value.length=5
"héllo" (e acute)          length=5   coder=0 (LATIN1) value.length=5
"Việt" (e + dau nang+mu)   length=4   coder=1 (UTF16 ) value.length=8
"Viet Nam" (khong dau)     length=8   coder=0 (LATIN1) value.length=8
"giá 5€" (euro)            length=6   coder=1 (UTF16 ) value.length=12
emoji                      length=2   coder=1 (UTF16 ) value.length=4
99 chu a                   length=99  coder=0 (LATIN1) value.length=99
99 chu a + 1 chu ệ         length=100 coder=1 (UTF16 ) value.length=200

-- do bo nho: 200.000 chuoi, moi chuoi 100 ky tu --
coder cua chuoi dau = 0  -&gt; moi chuoi ~ 147 byte (do 1 lan chay)
giu[0].length() = 100</div>
<p>Quan sát cho người học tiếng Việt: <code>"Viet Nam"</code> không dấu là LATIN1, nhưng <code>"Việt"</code> có <code>ệ</code> (U+1EC7) thì cả chuỗi thành UTF16 (8 byte cho 4 ký tự). <code>é</code> (U+00E9) vẫn Latin-1, còn <code>€</code> (U+20AC) và emoji thì không. Dòng cuối của khối là <strong>"nếu… thì sao"</strong>: 99 chữ <code>a</code> + <em>một</em> chữ <code>ệ</code> làm mảng nhảy từ 99 lên 200 byte. Và đo bộ nhớ: mỗi chuỗi 100 ký tự ~147 byte. Kiểm tra bằng phép tính: đối tượng 24 byte (mục 1) + mảng (16 byte header mảng + 100 byte dữ liệu = 116, căn lên 120) + 4 byte ô tham chiếu trong mảng <code>String[]</code> = 148 ≈ 147. Bây giờ tắt tính năng:</p>
<pre><code class="language-bash">java -XX:-CompactStrings --add-opens java.base/java.lang=ALL-UNNAMED 03-compact-strings.java</code></pre>
<div class="out">-- do bo nho: 200.000 chuoi, moi chuoi 100 ky tu --
coder cua chuoi dau = 1  -&gt; moi chuoi ~ 243 byte (do 1 lan chay)
giu[0].length() = 100</div>
<p>243 byte so với 147 byte: <strong>tiết kiệm gần 40% cho dữ liệu toàn Latin-1</strong> (mỗi chuỗi tốn 100 byte mảng thay vì 200) — một lần chạy trên máy soạn, máy bạn sẽ lệch vài byte vì phụ thuộc căn lề và GC. Đây là lý do một dịch vụ chuyên xử lý log/JSON tiếng Anh nhẹ hơn hẳn sau khi lên Java 9+ mà không sửa dòng mã nào. Ngược lại với văn bản tiếng Việt có dấu, nhiều chuỗi sẽ rơi vào UTF16 và <em>không</em> được hưởng lợi. <strong>So với Node.js:</strong> V8 cũng phân biệt chuỗi một byte và hai byte cho cùng mục đích (mình không đo ở bài này).</p>
<div class="callout ok"><p><strong>Đừng nhầm ba lớp "bảng mã":</strong> (1) <em>trong bộ nhớ Java</em>: Latin-1 hoặc UTF-16 như trên — bạn không bao giờ thấy, trừ qua reflection; (2) <em>lúc ghi ra file/mạng</em>: do bạn chọn, thường UTF-8 (bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-5-2-io-serialization">5.2</a>); (3) <em>khái niệm Unicode</em> (code point) — mục 9. Cột "UTF-8 bytes" ở mục 9 là lớp (2), không phải bộ nhớ.</p></div>

<h3>7. Nối chuỗi: dấu + được biên dịch thành gì?</h3>
<p>Liên tưởng: <strong>cô thủ quỹ in phiếu thu</strong>. Cách cũ (Java 1–8): cô lấy một tờ nháp (<code>StringBuilder</code>), chép từng mảnh vào, rồi chép lại ra phiếu sạch. Cách mới (Java 9+): cô <em>đo trước tổng độ dài</em>, lấy đúng một tờ giấy vừa khít, điền một lần. Và nếu tất cả mảnh đều là chữ in sẵn (hằng), phòng in <em>ghép sẵn từ trước</em>, cô không phải làm gì. Dưới đây là từng mức, xem bằng <code>javap -c</code> (bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-1-bytecode-javap">1.1</a>).</p>
<pre><code class="language-java">class NoiChuoi {
    static String ghep(String ten, int tuoi) {
        return "Xin chao " + ten + ", " + tuoi + " tuoi";
    }
    static String hang() {
        return "abc" + 1 + 'x' + true;       // toan hang -&gt; javac gop luc bien dich
    }
    static String vong(int n) {
        String s = "";
        for (int i = 0; i &lt; n; i++) s += i;  // moi vong tao mot chuoi moi
        return s;
    }
    public static void main(String[] args) {
        System.out.println(ghep("Cuong", 21));
        System.out.println(hang());
        System.out.println(vong(5));
    }
}</code></pre>
<pre><code class="language-bash">javac -d build 04-noi-chuoi.java
javap -c -p -cp build NoiChuoi</code></pre>
<div class="out">  static java.lang.String ghep(java.lang.String, int);
    Code:
       0: aload_0
       1: iload_1
       2: invokedynamic #7,  0              // InvokeDynamic #0:makeConcatWithConstants:(Ljava/lang/String;I)Ljava/lang/String;
       7: areturn

  static java.lang.String hang();
    Code:
       0: ldc           #11                 // String abc1xtrue
       2: areturn

  static java.lang.String vong(int);
    Code:
       0: ldc           #13                 // String
       2: astore_1
       3: iconst_0
       4: istore_2
       5: iload_2
       6: iload_0
       7: if_icmpge     24
      10: aload_1
      11: iload_2
      12: invokedynamic #15,  0             // InvokeDynamic #1:makeConcatWithConstants:(Ljava/lang/String;I)Ljava/lang/String;
      17: astore_1
      18: iinc          2, 1
      21: goto          5
      24: aload_1
      25: areturn</div>
<p>Ba phương thức, ba số phận:</p>
<ul>
<li><code>ghep</code>: một lệnh <strong><code>invokedynamic … makeConcatWithConstants</code></strong> duy nhất — không còn <code>new StringBuilder</code>/<code>append</code>.</li>
<li><code>hang</code>: <code>"abc" + 1 + 'x' + true</code> toàn hằng ⇒ javac ghép sẵn thành <code>ldc "abc1xtrue"</code> — không có lệnh nối nào lúc chạy.</li>
<li><code>vong</code>: vẫn <code>invokedynamic</code> <em>ở mỗi vòng lặp</em>, mỗi vòng tạo một String mới.</li>
</ul>
<p>"Công thức" của phép nối nằm ở phần <code>BootstrapMethods</code> của tệp class (<code>javap -v</code>): ký tự <code>&#92;u0001</code> là chỗ đặt đối số; chữ còn lại là hằng:</p>
<div class="out">BootstrapMethods:
  0: #57 REF_invokeStatic java/lang/invoke/StringConcatFactory.makeConcatWithConstants:(Ljava/lang/invoke/MethodHandles$Lookup;Ljava/lang/String;Ljava/lang/invoke/MethodType;Ljava/lang/String;[Ljava/lang/Object;)Ljava/lang/invoke/CallSite;
    Method arguments:
      #53 Xin chao &#92;u0001, &#92;u0001 tuoi
  1: #57 REF_invokeStatic java/lang/invoke/StringConcatFactory.makeConcatWithConstants:(Ljava/lang/invoke/MethodHandles$Lookup;Ljava/lang/String;Ljava/lang/invoke/MethodType;Ljava/lang/String;[Ljava/lang/Object;)Ljava/lang/invoke/CallSite;
    Method arguments:
      #55 &#92;u0001&#92;u0001</div>
<p>Để so sánh, biên dịch cùng tệp với <code>--release 8</code> (javac của JDK 21 sinh bytecode kiểu Java 8) — đây là cách Java 8 làm:</p>
<pre><code class="language-bash">javac --release 8 -d build8 04-noi-chuoi.java
javap -c -p -cp build8 NoiChuoi</code></pre>
<div class="out">  static java.lang.String ghep(java.lang.String, int);
    Code:
       0: new           #7                  // class java/lang/StringBuilder
       3: dup
       4: invokespecial #9                  // Method java/lang/StringBuilder."&lt;init&gt;":()V
       7: ldc           #10                 // String Xin chao
       9: invokevirtual #12                 // Method java/lang/StringBuilder.append:(Ljava/lang/String;)Ljava/lang/StringBuilder;
      12: aload_0
      13: invokevirtual #12                 // Method java/lang/StringBuilder.append:(Ljava/lang/String;)Ljava/lang/StringBuilder;
      16: ldc           #16                 // String ,
      18: invokevirtual #12                 // Method java/lang/StringBuilder.append:(Ljava/lang/String;)Ljava/lang/StringBuilder;
      21: iload_1
      22: invokevirtual #18                 // Method java/lang/StringBuilder.append:(I)Ljava/lang/StringBuilder;
      25: ldc           #21                 // String  tuoi
      27: invokevirtual #12                 // Method java/lang/StringBuilder.append:(Ljava/lang/String;)Ljava/lang/StringBuilder;
      30: invokevirtual #23                 // Method java/lang/StringBuilder.toString:()Ljava/lang/String;
      33: areturn</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Java 1 → 8</span><span class="lz-t">javac chèn StringBuilder</span><span class="lz-d">Cách ghép được "đóng đinh" vào bytecode. Muốn nhanh hơn phải biên dịch lại mọi chương trình bằng javac mới.</span></div>
<div class="lz-step"><span class="lz-k">Java 9+ (JEP 280)</span><span class="lz-t">javac chỉ ghi "công thức"</span><span class="lz-d"><code>invokedynamic</code> + <code>StringConcatFactory.makeConcatWithConstants</code>; cách ghép thật do JDK chọn lúc chạy.</span></div>
<div class="lz-step"><span class="lz-k">Lần chạy đầu</span><span class="lz-t">Bootstrap nối vị trí gọi (call site)</span><span class="lz-d">JVM gọi hàm bootstrap, nhận về một <code>MethodHandle</code> ghép sẵn theo kiểu đối số; các lần sau chạy thẳng.</span></div>
<div class="lz-step"><span class="lz-k">Mỗi lần ghép</span><span class="lz-t">Đo độ dài + coder rồi cấp đúng 1 mảng</span><span class="lz-d">Không có mảng tạm dư như <code>StringBuilder</code>; kết quả khít từng byte.</span></div>
</div>
<p><strong>Vì sao Java 9 đổi?</strong> Theo JEP 280, mục tiêu là bỏ việc "đóng đinh" <code>StringBuilder</code> vào bytecode, để các JDK sau tự tối ưu mà chương trình đã biên dịch từ Java 9 không cần biên dịch lại. (Bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-6-1-lambda-ben-trong">6.1</a> sẽ cho thấy lambda dùng cùng cơ chế <code>invokedynamic</code>.)</p>
<h4>Góc bên trong JDK: cách ghép "đo trước, điền một lần"</h4>
<p>Mã chiến lược của <code>StringConcatFactory</code> không có trong bộ mã nguồn đi kèm bài, nhưng cùng "họ" hàm trợ giúp <code>StringConcatHelper</code> thì có, và <code>String.concat</code> dùng chúng trực tiếp. Hàm <code>simpleConcat</code> là phiên bản thu nhỏ cho hai chuỗi: <code>mix</code> cộng dồn độ dài và coder của từng mảnh vào MỘT số <code>long</code> (nửa trên là coder, nửa dưới là độ dài), <code>newArray</code> cấp đúng mảng <code>byte[]</code> khít, <code>prepend</code> điền từ cuối về đầu, <code>newString</code> bọc thành String:</p>
<pre><code class="language-java">    @ForceInline
    static String simpleConcat(Object first, Object second) {
        String s1 = stringOf(first);
        String s2 = stringOf(second);
        if (s1.isEmpty()) {
            // newly created string required, see JLS 15.18.1
            return new String(s2);
        }
        if (s2.isEmpty()) {
            // newly created string required, see JLS 15.18.1
            return new String(s1);
        }
        // start "mixing" in length and coder or arguments, order is not
        // important
        long indexCoder = mix(initialCoder(), s1);
        indexCoder = mix(indexCoder, s2);
        byte[] buf = newArray(indexCoder);
        // prepend each argument in reverse order, since we prepending
        // from the end of the byte array
        indexCoder = prepend(indexCoder, buf, s2);
        indexCoder = prepend(indexCoder, buf, s1);
        return newString(buf, indexCoder);
    }

    /**
     * Produce a String from a concatenation of single argument, which we
     * end up using for trivial concatenations like {@code "" + arg}.</code></pre>
<p>Chú ý hai điểm: (a) nếu một vế rỗng, JDK vẫn <code>new String(...)</code> để luôn trả đối tượng mới đúng JLS §15.18.1; (b) vì <code>mix</code> nhìn cả <code>coder</code> của từng mảnh, chỉ cần một mảnh UTF16 là cả kết quả UTF16 (khớp mục 6). Muốn <em>thấy bằng mắt</em> rằng Java 9+ không còn <code>StringBuilder</code>? Chương trình <code>04f-stack.java</code> cho một đối tượng in dấu vết ngăn xếp ngay trong <code>toString()</code> khi nó bị ghép vào chuỗi. Biên dịch hai kiểu rồi so:</p>
<pre><code class="language-java">class DauVet {
    static class Lan {
        @Override public String toString() {
            StackTraceElement[] st = new Throwable().getStackTrace();
            for (int i = 0; i &lt; Math.min(st.length, 6); i++) System.out.println("   " + st[i]);
            return "&lt;lan&gt;";
        }
    }
    public static void main(String[] args) {
        String s = "ket qua: " + new Lan() + "!";
        System.out.println(s);
    }
}</code></pre>
<pre><code class="language-bash">javac -d build9 04f-stack.java &amp;&amp; java -cp build9 DauVet
javac --release 8 -d build8 04f-stack.java &amp;&amp; java -cp build8 DauVet</code></pre>
<div class="out">   DauVet$Lan.toString(04f-stack.java:4)
   java.base/java.lang.String.valueOf(String.java:4465)
   DauVet.main(04f-stack.java:10)
ket qua: &lt;lan&gt;!</div>
<div class="out">   DauVet$Lan.toString(04f-stack.java:4)
   java.base/java.lang.String.valueOf(String.java:4465)
   java.base/java.lang.StringBuilder.append(StringBuilder.java:173)
   DauVet.main(04f-stack.java:10)
ket qua: &lt;lan&gt;!</div>
<p>Bản Java 8 có thêm khung <code>StringBuilder.append</code> chen giữa <code>main</code> và <code>String.valueOf</code>; bản Java 9+ không còn khung <code>StringBuilder</code> nào — việc ghép đã được JVM nối sẵn qua <code>invokedynamic</code> (mình chỉ mô tả điều quan sát được; chiến lược cụ thể bên trong <code>StringConcatFactory</code> nằm ngoài bộ mã nguồn kèm bài này).</p>
<h4>Nhưng s += x trong vòng lặp vẫn chậm</h4>
<p>JEP 280 làm <em>một phép nối</em> nhanh hơn, không làm hết chuyện mỗi vòng lặp sinh một String mới và <strong>chép lại toàn bộ</strong> phần đã có. Chạy <code>04e-vong-noi.java</code> (so <code>s += "x"</code> với <code>StringBuilder</code>, đo bằng <code>System.nanoTime</code>):</p>
<pre><code class="language-bash">java 04e-vong-noi.java</code></pre>
<div class="out">n=20000   s += "x":    19 ms | StringBuilder:   0 ms
n=40000   s += "x":    51 ms | StringBuilder:   0 ms
n=80000   s += "x":   185 ms | StringBuilder:   0 ms
n=160000  s += "x":   597 ms | StringBuilder:   0 ms</div>
<p>Gấp đôi số vòng thì thời gian tăng <em>gấp khoảng ba</em> lần (19 → 51 → 185 → 597 ms): dấu hiệu O(n²), vì vòng thứ <em>i</em> chép <em>i</em> byte. <code>StringBuilder</code> chỉ chép mỗi byte khoảng một lần (cộng vài lần phình mảng, mục 8) nên còn đo ra 0 ms (làm tròn xuống mili-giây). (Một lần chạy, đã khởi động nóng; bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-5-jit">1.5</a> giải thích vì sao đo thời gian Java cần "làm nóng". Đo chính xác hơn cần JMH — đoạn này không dùng JMH nên chỉ xem là xu hướng.)</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thứ tự tính của dấu <code>+</code>.</strong> <code>+</code> đi từ trái sang phải: chỉ khi một vế là String thì mới nối, còn trước đó là cộng số. Chạy <code>11-bay-noi-chuoi.java</code>:</p></div>
<div class="out">1 + 2 + "3"        = 33
"1" + 2 + 3        = 123
'a' + 1 + "x"      = 98x
"x" + 'a' + 1      = xa1
c + c + "!"        = 194!
"" + c + c + "!"   = aa!
"ten: " + n (null) = ten: null
(char) ('a' + 1)     = b
s += 1 + 2           = abc3
s = s + 1 + 2        = abc12</div>
<p><code>1 + 2 + "3"</code> là <code>"33"</code> (cộng 1+2 trước), còn <code>"1" + 2 + 3</code> là <code>"123"</code>. Nguy hiểm nhất: <code>'a' + 1 + "x"</code> ra <code>98x</code> vì <code>char + int</code> là phép cộng số (mã của 'a' là 97). Muốn chắc, mở đầu bằng chuỗi rỗng: <code>"" + c + c</code>. Và <code>"ten: " + null</code> không lỗi mà ra chữ <code>null</code> — dễ lọt vào email/log mà không ai để ý.</p>

<h3>8. StringBuilder, StringBuffer: bộ đệm sửa được</h3>
<p>Khi cần ghép/sửa nhiều lần, ta dùng một "chuỗi có thể sửa". Liên tưởng: <strong>bảng trắng</strong> — viết xoá thoải mái; còn <code>String</code> là <strong>ảnh chụp bảng đã in</strong>. <code>StringBuilder</code> và <code>StringBuffer</code> đều kế thừa <code>AbstractStringBuilder</code> (cùng mảng <code>byte[]</code> + <code>coder</code> + <code>count</code> như String); khác biệt duy nhất là <code>StringBuffer</code> khai báo mọi phương thức <code>synchronized</code> (có từ Java 1.0), còn <code>StringBuilder</code> (từ Java 5, theo <code>@since 1.5</code> trong mã) thì không. Chạy <code>05-builder-buffer.java</code>:</p>
<pre><code class="language-java">import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.concurrent.atomic.AtomicInteger;

class BuilderBuffer {
    static Object tr(Object o, String ten) throws Exception {
        Class&lt;?&gt; c = Class.forName("java.lang.AbstractStringBuilder");
        Field f = c.getDeclaredField(ten); f.setAccessible(true); return f.get(o);
    }

    public static void main(String[] args) throws Exception {
        System.out.println("== synchronized? ==");
        for (Class&lt;?&gt; c : new Class&lt;?&gt;[] {StringBuilder.class, StringBuffer.class})
            System.out.println(c.getSimpleName() + ".append(String) synchronized = "
                    + Modifier.isSynchronized(c.getMethod("append", String.class).getModifiers()));

        System.out.println("&#92;n== suc chua tang the nao? (append tung ky tu) ==");
        StringBuilder sb = new StringBuilder();
        int cu = sb.capacity();
        System.out.print("capacity ban dau = " + cu);
        for (int i = 0; i &lt; 300; i++) {
            sb.append('x');
            if (sb.capacity() != cu) { System.out.print(" -&gt; " + sb.capacity() + " (khi length=" + sb.length() + ")"); cu = sb.capacity(); }
        }
        System.out.println();
        System.out.println("new StringBuilder(&#92;"abc&#92;").capacity() = " + new StringBuilder("abc").capacity());

        System.out.println("&#92;n== Latin1 -&gt; UTF16: builder tu 'phinh' ==");
        StringBuilder b = new StringBuilder("hello");
        System.out.println("truoc: coder=" + tr(b, "coder") + " value.length=" + ((byte[]) tr(b, "value")).length);
        b.append('&#92;u1ec7');
        System.out.println("sau  : coder=" + tr(b, "coder") + " value.length=" + ((byte[]) tr(b, "value")).length + " length()=" + b.length());

        System.out.println("&#92;n== 4 luong cung append (mot lan chay, ket qua se khac may ban) ==");
        final int LUONG = 4, LAN = 50_000;
        for (CharSequence kieu : new CharSequence[] {new StringBuilder(), new StringBuffer()}) {
            AtomicInteger loi = new AtomicInteger();
            Thread[] ts = new Thread[LUONG];
            for (int t = 0; t &lt; LUONG; t++) {
                ts[t] = new Thread(() -&gt; {
                    for (int i = 0; i &lt; LAN; i++) {
                        try {
                            if (kieu instanceof StringBuilder s) s.append('a'); else ((StringBuffer) kieu).append('a');
                        } catch (RuntimeException e) { loi.incrementAndGet(); }
                    }
                });
                ts[t].start();
            }
            for (Thread t : ts) t.join();
            System.out.println(kieu.getClass().getSimpleName() + ": mong " + (LUONG * LAN) + " ky tu, thuc te length=" + kieu.length() + ", ngoai le=" + loi.get());
        }

        System.out.println("&#92;n== StringBuffer an toan tung lenh, KHONG an toan ca cum lenh ==");
        StringBuffer sf = new StringBuffer();
        Thread[] ts = new Thread[2];
        for (int t = 0; t &lt; 2; t++) {
            final char ch = (char) ('A' + t);
            ts[t] = new Thread(() -&gt; { for (int i = 0; i &lt; 20000; i++) { sf.append(ch).append(ch); } });
            ts[t].start();
        }
        for (Thread t : ts) t.join();
        int le = 0;                               // so cap chu "le": moi lan append 2 chu giong nhau phai di thanh cap
        String s = sf.toString();
        int i = 0;
        while (i &lt; s.length() - 1) { if (s.charAt(i) == s.charAt(i + 1)) i += 2; else { le++; i += 1; } }
        System.out.println("length=" + s.length() + " (dung: 80000), so cho cap 'AA'/'BB' bi chen ngang = " + le);
    }
}</code></pre>
<pre><code class="language-bash">java --add-opens java.base/java.lang=ALL-UNNAMED 05-builder-buffer.java</code></pre>
<div class="out">== synchronized? ==
StringBuilder.append(String) synchronized = false
StringBuffer.append(String) synchronized = true

== suc chua tang the nao? (append tung ky tu) ==
capacity ban dau = 16 -&gt; 34 (khi length=17) -&gt; 70 (khi length=35) -&gt; 142 (khi length=71) -&gt; 286 (khi length=143) -&gt; 574 (khi length=287)
new StringBuilder("abc").capacity() = 19

== Latin1 -&gt; UTF16: builder tu 'phinh' ==
truoc: coder=0 value.length=21
sau  : coder=1 value.length=42 length()=6</div>
<p><strong>Sức chứa tăng thế nào.</strong> Mặc định 16; mỗi lần đầy, mảng được cấp lại với kích thước xấp xỉ <em>gấp đôi cộng 2</em> (16 → 34 → 70 → 142…). <code>new StringBuilder("abc").capacity()</code> là 19 = độ dài chuỗi + 16. Mỗi lần phình là một lần cấp mảng mới và chép — nên nếu biết trước cỡ (ví dụ dựng JSON ~ 5.000 ký tự) hãy dùng <code>new StringBuilder(5000)</code>. Mã thật:</p>
<pre><code class="language-java">    private void ensureCapacityInternal(int minimumCapacity) {
        // overflow-conscious code
        int oldCapacity = value.length &gt;&gt; coder;
        if (minimumCapacity - oldCapacity &gt; 0) {
            value = Arrays.copyOf(value,
                    newCapacity(minimumCapacity) &lt;&lt; coder);
        }
    }

    /**
…
    private int newCapacity(int minCapacity) {
        int oldLength = value.length;
        int newLength = minCapacity &lt;&lt; coder;
        int growth = newLength - oldLength;
        int length = ArraysSupport.newLength(oldLength, growth, oldLength + (2 &lt;&lt; coder));
        if (length == Integer.MAX_VALUE) {
            throw new OutOfMemoryError("Required length exceeds implementation limit");
        }
        return length &gt;&gt; coder;
    }
</code></pre>
<p><strong>"Phình" cả về coder.</strong> Builder đang Latin-1 mà <code>append</code> một ký tự ngoài Latin-1 thì <code>inflate()</code>: cấp mảng gấp đôi và chuyển hẳn sang UTF16 (output: <code>coder=0 value.length=21</code> → <code>coder=1 value.length=42</code>). Và <code>toString()</code> luôn <strong>chép</strong> mảng ra String mới để String giữ được tính bất biến dù builder còn bị sửa tiếp:</p>
<pre><code class="language-java">    @Override
    @IntrinsicCandidate
    public String toString() {
        // Create a copy, don't share the array
        return new String(this);</code></pre>
<p><strong>Còn hai luồng cùng ghi?</strong> Hai phần cuối của <code>05-builder-buffer.java</code> chạy bốn luồng cùng <code>append</code> vào <em>một</em> đối tượng, rồi hai luồng cùng <code>append(ch).append(ch)</code>:</p>
<div class="out">== 4 luong cung append (mot lan chay, ket qua se khac may ban) ==
StringBuilder: mong 200000 ky tu, thuc te length=53150, ngoai le=0
StringBuffer: mong 200000 ky tu, thuc te length=200000, ngoai le=0

== StringBuffer an toan tung lenh, KHONG an toan ca cum lenh ==
length=80000 (dung: 80000), so cho cap 'AA'/'BB' bi chen ngang = 5077</div>
<ul>
<li><code>StringBuilder</code> dùng chung giữa luồng: <strong>mất ký tự</strong> (53.150 thay vì 200.000 trong lần chạy này) — hai luồng cùng đọc <code>count</code> rồi cùng ghi đè một ô. Số cụ thể khác mỗi lần chạy; đúng là "đua dữ liệu" (data race), bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-3-synchronized-ben-trong">8.3</a> và chương 8 giải thích.</li>
<li><code>StringBuffer</code>: đủ 200.000 ký tự — từng lệnh <code>append</code> là nguyên tử.</li>
<li>Nhưng <code>sf.append(ch).append(ch)</code> là <em>hai</em> lệnh: giữa chúng luồng kia chen vào (5.077 chỗ "AA/BB" bị tách trong lần chạy này). <strong>"An toàn từng lệnh" chưa phải "an toàn cả thao tác".</strong></li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "dùng StringBuffer cho chắc ăn".</strong> StringBuffer đắt hơn (mỗi lệnh phải khoá) mà vẫn không cứu được thao tác gồm nhiều lệnh. Quy tắc thực tế: biến cục bộ, chỉ một luồng thấy ⇒ <code>StringBuilder</code> (99% trường hợp). Cần nhiều luồng cùng ghi vào một buffer ⇒ tự khoá cả thao tác, hoặc mỗi luồng một builder rồi ghép. <code>StringBuffer</code> chủ yếu còn lại trong mã cũ.</p></div>

<h3>9. Độ dài chuỗi Unicode và emoji: length() đếm cái gì?</h3>
<p>Liên tưởng: <strong>một món đồ Lego</strong>. Bạn thấy "một chiếc xe" (<em>grapheme cluster</em> — cụm hiển thị, thứ mắt người coi là 1 ký tự). Thật ra nó ghép từ nhiều mảnh (<em>code point</em> — mã Unicode, ghi U+xxxx). Mỗi mảnh lại được Java cất bằng một hoặc hai ô nhớ 16 bit (<em>code unit</em> — đơn vị mã UTF-16, đúng là kiểu <code>char</code>). Và khi ghi ra file/mạng, mỗi mảnh thành 1–4 byte UTF-8.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Grapheme (cụm hiển thị)</span><span class="lz-v">cái mắt bạn thấy là "một chữ": 👨‍👩‍👧 hay ệ. Đếm bằng <code>java.text.BreakIterator</code></span></div>
<div class="lz-layer"><span class="lz-k">Code point (mã Unicode)</span><span class="lz-v">U+1F600, U+1EC7…; ghép được bằng ký tự "keo" ZWJ (U+200D) hoặc dấu kết hợp. Đếm bằng <code>codePointCount</code> / <code>codePoints()</code></span></div>
<div class="lz-layer"><span class="lz-k">Code unit UTF-16 (<code>char</code>)</span><span class="lz-v">code point ≥ U+10000 cần <em>hai</em> char (cặp thay thế — surrogate pair). <code>length()</code> và <code>charAt</code> làm việc ở tầng này</span></div>
<div class="lz-layer"><span class="lz-k">Byte UTF-8</span><span class="lz-v">cái thật sự đi qua mạng/ra đĩa: 1–4 byte mỗi code point. Đếm bằng <code>getBytes(UTF_8).length</code></span></div>
</div>
<p>Chạy <code>06-unicode.java</code> để thấy cả bốn tầng của từng ví dụ (bảng số liệu ở đầu output):</p>
<pre><code class="language-java">import java.nio.charset.StandardCharsets;
import java.text.BreakIterator;
import java.text.Normalizer;
import java.util.Locale;

class UnicodeDoDai {
    static int cum(String s) {
        BreakIterator it = BreakIterator.getCharacterInstance(Locale.ROOT);
        it.setText(s);
        int n = 0;
        while (it.next() != BreakIterator.DONE) n++;
        return n;
    }
    static void soi(String nhan, String s) {
        System.out.printf("%-22s length()=%-2d codePointCount=%-2d graphemes=%-2d UTF-8 bytes=%-2d%n",
                nhan, s.length(), s.codePointCount(0, s.length()), cum(s), s.getBytes(StandardCharsets.UTF_8).length);
    }
    static String hex(String s) {
        StringBuilder b = new StringBuilder();
        s.chars().forEach(c -&gt; b.append(String.format("U+%04X ", c)));
        return b.toString().trim();
    }

    public static void main(String[] args) {
        soi("&#92;"A&#92;"", "A");
        soi("&#92;"&#92;u1ec7&#92;" (dung san)", "&#92;u1ec7");
        soi("&#92;"e&#92;"+dau nang+dau mu", "e&#92;u0323&#92;u0302");
        soi("smiley U+1F600", "&#92;ud83d&#92;ude00");
        soi("co Viet Nam (2 ky tu)", "&#92;ud83c&#92;uddfb&#92;ud83c&#92;uddf3");
        soi("gia dinh (ZWJ)", "&#92;ud83d&#92;udc68&#92;u200d&#92;ud83d&#92;udc69&#92;u200d&#92;ud83d&#92;udc67");
        soi("thumbs up + da nau", "&#92;ud83d&#92;udc4d&#92;ud83c&#92;udffd");

        String smiley = "&#92;ud83d&#92;ude00";
        System.out.println("&#92;n-- cat / dao / duyet --");
        System.out.println("smiley.charAt(0) la gi: " + hex(smiley.substring(0, 1)) + " (nua cap thay the, khong in duoc)");
        System.out.println("smiley.codePointAt(0)  = U+" + Integer.toHexString(smiley.codePointAt(0)).toUpperCase());
        System.out.println("Character.isSurrogate(smiley.charAt(0)) = " + Character.isSurrogate(smiley.charAt(0)));
        String s = "a" + smiley + "b";
        System.out.println("reverse(a + smiley + b) -&gt; " + hex(new StringBuilder(s).reverse().toString()));
        System.out.println("chars()      dem = " + s.chars().count() + ", codePoints() dem = " + s.codePoints().count());

        System.out.println("&#92;n-- cung mot chu 'e dau nang+mu', hai cach luu --");
        String dung = "&#92;u1ec7", rieng = "e&#92;u0323&#92;u0302";
        System.out.println("dung.equals(rieng) = " + dung.equals(rieng));
        System.out.println("dung  : " + hex(dung) + " | rieng : " + hex(rieng));
        String nfc = Normalizer.normalize(rieng, Normalizer.Form.NFC);
        String nfd = Normalizer.normalize(dung, Normalizer.Form.NFD);
        System.out.println("NFC(rieng).equals(dung) = " + nfc.equals(dung) + " | NFD(dung) = " + hex(nfd));

        System.out.println("&#92;n-- hoa/thuong khong luon giu do dai --");
        System.out.println("&#92;"stra&#92;u00dfe&#92;".toUpperCase() = " + "stra&#92;u00dfe".toUpperCase(Locale.ROOT) + " (length " + "stra&#92;u00dfe".length() + " -&gt; " + "stra&#92;u00dfe".toUpperCase(Locale.ROOT).length() + ")");
        System.out.println("&#92;"TITLE&#92;".toLowerCase(tr-TR) = " + hex("TITLE".toLowerCase(Locale.forLanguageTag("tr-TR")).substring(0, 5)) + " ; ROOT = " + "TITLE".toLowerCase(Locale.ROOT));
    }
}</code></pre>
<pre><code class="language-bash">java 06-unicode.java</code></pre>
<div class="out">"A"                    length()=1  codePointCount=1  graphemes=1  UTF-8 bytes=1 
"ệ" (dung san)         length()=1  codePointCount=1  graphemes=1  UTF-8 bytes=3 
"e"+dau nang+dau mu    length()=3  codePointCount=3  graphemes=1  UTF-8 bytes=5 
smiley U+1F600         length()=2  codePointCount=1  graphemes=1  UTF-8 bytes=4 
co Viet Nam (2 ky tu)  length()=4  codePointCount=2  graphemes=1  UTF-8 bytes=8 
gia dinh (ZWJ)         length()=8  codePointCount=5  graphemes=1  UTF-8 bytes=18
thumbs up + da nau     length()=4  codePointCount=2  graphemes=1  UTF-8 bytes=8 </div>
<p>Ví dụ đáng nhớ: <code>"😀"</code> có <code>length() = 2</code> nhưng chỉ 1 code point; <strong>cờ Việt Nam</strong> là <em>hai</em> code point (hai "chữ cái khu vực" ghép lại) = 4 code unit = 8 byte UTF-8; <strong>emoji gia đình</strong> 👨‍👩‍👧 là 5 code point (3 người + 2 ký tự keo ZWJ) = <code>length() = 8</code> = 18 byte, nhưng đối với người dùng là <em>một</em> biểu tượng — <code>BreakIterator</code> của JDK 21.0.9 đếm đúng 1 (bản JDK cũ hơn có thể đếm khác, mình không đo). Chữ <code>ệ</code> dựng sẵn là 1 code unit, 3 byte UTF-8; còn dạng "tổ hợp" <code>e</code> + dấu nặng + dấu mũ là 3 code point trông <em>giống hệt</em>. Phần còn lại của output:</p>
<div class="out">
-- cat / dao / duyet --
smiley.charAt(0) la gi: U+D83D (nua cap thay the, khong in duoc)
smiley.codePointAt(0)  = U+1F600
Character.isSurrogate(smiley.charAt(0)) = true
reverse(a + smiley + b) -&gt; U+0062 U+D83D U+DE00 U+0061
chars()      dem = 4, codePoints() dem = 3

-- cung mot chu 'e dau nang+mu', hai cach luu --
dung.equals(rieng) = false
dung  : U+1EC7 | rieng : U+0065 U+0323 U+0302
NFC(rieng).equals(dung) = true | NFD(dung) = U+0065 U+0323 U+0302

-- hoa/thuong khong luon giu do dai --
"straße".toUpperCase() = STRASSE (length 6 -&gt; 7)
"TITLE".toLowerCase(tr-TR) = U+0074 U+0131 U+0074 U+006C U+0065 ; ROOT = title</div>
<ul>
<li><strong>Cắt giữa cặp thay thế</strong>: <code>smiley.substring(0, 1)</code> chỉ lấy nửa đầu <code>U+D83D</code> — không in được, ra dấu <code>?</code> hoặc ký tự lỗi. <code>StringBuilder.reverse()</code> thì <em>biết</em> cặp thay thế (kết quả giữ <code>U+D83D U+DE00</code> nguyên cặp), nhưng không biết các cụm ghép (đảo emoji gia đình sẽ tung các mảnh ra).</li>
<li><strong>Hai cách lưu cùng một chữ</strong>: <code>"ệ"</code> dựng sẵn và tổ hợp có <code>equals</code> = <code>false</code>. Chuẩn hoá bằng <code>Normalizer.normalize(s, Form.NFC)</code> (gộp về dạng dựng sẵn) thì bằng nhau. Với tiếng Việt, hãy chuẩn hoá NFC khi nhận dữ liệu từ ô tìm kiếm, file hoặc dán từ nguồn khác trước khi so sánh/đánh chỉ mục/kiểm tra trùng.</li>
<li><strong>Hoa/thường không giữ độ dài</strong>: <code>"straße".toUpperCase()</code> thành <code>STRASSE</code> (6 → 7 ký tự). Và <code>"TITLE".toLowerCase()</code> dưới locale Thổ Nhĩ Kỳ (<code>tr-TR</code>) cho chữ <code>ı</code> (U+0131 không chấm) chứ không phải <code>i</code> — lỗi kinh điển khi so tên khoá/lệnh. Với định danh, tên cột, tên header: luôn <code>toLowerCase(Locale.ROOT)</code>.</li>
</ul>
<p><strong>So với Node.js</strong> (<code>08-node-chuoi.js</code>): JavaScript cũng dùng UTF-16 nên cùng một "bẫy"; <code>[...s]</code> duyệt theo code point, còn <code>Intl.Segmenter</code> đếm cụm hiển thị.</p>
<pre><code class="language-bash">node 08-node-chuoi.js</code></pre>
<div class="out">'😀'.length            = 2
[...'😀'].length       = 1
codePointAt(0) hex     = 1f600
family .length         = 8 , [...family].length = 5
Intl.Segmenter graphemes = 1
t[0]='C' khong doi gi  =&gt; cuong
'ệ' dựng sẵn == tổ hợp  = false , sau normalize('NFC') = true</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng <code>length()</code> để giới hạn "số ký tự" người dùng nhập.</strong> Bean Validation <code>@Size(max = 10)</code> đếm bằng <code>length()</code> của chuỗi: tên có 5 emoji bị tính là 10. Ngược lại cột <code>VARCHAR(n)</code> của PostgreSQL đếm theo ký tự (code point), còn nhiều API hạn chế theo <em>byte</em>. Ba cách đếm ⇒ ba kết quả; hãy xác định rõ "giới hạn theo cái gì" và đo bằng đúng hàm (<code>codePointCount</code> hoặc <code>getBytes</code>) ở biên hệ thống.</p></div>

<h3>10. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Review code — quy tắc có thể kiểm bằng mắt:</strong> không <code>==</code>/<code>!=</code> cho String (công cụ phân tích tĩnh như SonarQube hoặc cảnh báo của IntelliJ bắt được lỗi này); literal đứng bên trái <code>equals</code>; không <code>s += …</code> trong vòng lặp lớn (dùng <code>StringBuilder</code>, <code>String.join</code> hoặc <code>Collectors.joining</code>); ghép biểu thức hỗn hợp số/char thì bắt đầu bằng chuỗi.</li>
<li><strong>Log:</strong> dùng placeholder của SLF4J <code>log.debug("user {} login", id)</code> thay vì <code>"user " + id + " login"</code>: khi mức DEBUG tắt, phép ghép không phải chạy (hàm toString của đối số cũng không bị gọi).</li>
<li><strong>Mật khẩu/khoá bí mật:</strong> String bất biến nghĩa là <em>không thể xoá</em> nội dung sau khi dùng; nó nằm trong heap cho tới khi GC dọn và có thể lọt vào heap dump hay core dump. Vì vậy API nhạy cảm (ví dụ <code>Console.readPassword()</code>) trả về <code>char[]</code> để bạn tự ghi đè sau khi dùng. Trong dịch vụ Spring Boot, đừng log nguyên chuỗi chứa token.</li>
<li><strong>Quan sát bộ nhớ:</strong> khi heap phình, chạy <code>jcmd &lt;pid&gt; GC.class_histogram</code>. Trong dịch vụ nhiều chuỗi, <code>[B</code> (mảng byte) và <code>java.lang.String</code> thường đứng đầu bảng. Chạy <code>12-histogram.java</code> để thấy dạng đó (300.000 chuỗi):
<pre><code class="language-bash">java -Xmx512m 12-histogram.java</code></pre>
<div class="out"> num     #instances         #bytes  class name (module)
-------------------------------------------------------
   1:        316456       25163784  [B (java.base@21.0.9)
   2:        316165        7587960  java.lang.String (java.base@21.0.9)
   3:          2623        1671704  [Ljava.lang.Object; (java.base@21.0.9)</div>
Con số nhỏ gọn: <code>7.587.960 ÷ 316.165 = 24</code> byte mỗi đối tượng String — đúng con số tính ở mục 1. Mảng <code>[B</code> chiếm nhiều gấp ba lần. Nếu lọt vào top vì <em>nhiều chuỗi trùng nhau</em>, đó là lúc cân nhắc <code>-XX:+UseStringDeduplication</code> (mục 5) trên G1.</li>
<li><strong>Dịch vụ Spring Boot trong Docker trên VPS:</strong> chuỗi ở khắp nơi (JSON, SQL, header). Bật JFR hoặc xem histogram trước khi "tối ưu String"; phần lớn dịch vụ không có điểm nghẽn ở String mà ở truy vấn/mạng. Chỉ tối ưu sau khi đo.</li>
<li><strong>Quy ước nhóm:</strong> nhập từ ngoài (form, file, API) → chuẩn hoá <code>strip()</code> (hiểu khoảng trắng Unicode, khác <code>trim()</code> chỉ lo mã ≤ U+0020) + NFC + giới hạn độ dài <em>trước</em> khi lưu.</li>
</ul>

<h3>11. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Fresher</strong></p>
<ul>
<li><em>"String, StringBuilder, StringBuffer khác nhau thế nào?"</em> — Mẫu: String bất biến; StringBuilder sửa được, không đồng bộ, nhanh; StringBuffer sửa được, mọi phương thức <code>synchronized</code>. <strong>Đào sâu:</strong> "StringBuffer có thực sự thread-safe cho <code>append(a).append(b)</code>?" — Không: từng lệnh an toàn, cả cụm thì không (demo mục 8). <strong>Lỗi hay gặp:</strong> trả lời "StringBuffer an toàn hơn nên cứ dùng".</li>
<li><em>"<code>==</code> khác <code>equals</code> với String?"</em> — <code>==</code> so tham chiếu, <code>equals</code> so nội dung; literal giống nhau dùng chung đối tượng trong pool nên <code>==</code> đôi khi đúng. <strong>Đào sâu:</strong> "Vì sao <code>new String("a") == "a"</code> là false?" <strong>Lỗi:</strong> nói "<code>==</code> so sánh giá trị chuỗi".</li>
</ul>
<p><strong>1–2 năm</strong></p>
<ul>
<li><em>"<code>String s = new String("abc")</code> tạo bao nhiêu đối tượng?"</em> — Tối đa hai: literal <code>"abc"</code> (trong pool, nếu chưa có) và đối tượng mới trên heap; đối tượng mới dùng chung mảng byte với literal. <strong>Đào sâu:</strong> "Nếu literal đã có sẵn trong pool thì sao? Và chuỗi đó nằm ở vùng nhớ nào?" — chỉ còn một đối tượng mới; pool nằm trên heap từ Java 7. <strong>Lỗi:</strong> nói "luôn hai" hoặc "pool nằm ở PermGen/Metaspace".</li>
<li><em>"<code>String a = "x" + "y"</code> và <code>b = x + "y"</code> (x là biến) — <code>a == "xy"</code>? <code>b == "xy"</code>?"</em> — a: <code>true</code> (hằng, javac ghép sẵn); b: <code>false</code> (ghép lúc chạy) — trừ khi <code>x</code> là <code>final</code> gán hằng. <strong>Đào sâu:</strong> "Chứng minh bằng công cụ" — <code>javap -c</code> thấy <code>ldc "xy"</code> với a, <code>invokedynamic</code> với b.</li>
</ul>
<p><strong>3–4 năm</strong></p>
<ul>
<li><em>"Vì sao String bất biến? Cái giá phải trả là gì?"</em> — Pool/chia sẻ, hash lưu sẵn, an toàn luồng, bảo mật, JIT tối ưu. Giá: mỗi lần "sửa" tạo đối tượng mới (nối trong vòng lặp O(n²)), và không xoá được dữ liệu nhạy cảm khỏi bộ nhớ ⇒ <code>char[]</code> cho mật khẩu. <strong>Đào sâu:</strong> "Nếu sửa được mảng bằng reflection thì sao?" — hash cũ lưu sẵn làm khoá HashMap thất lạc; một literal đổi ở mọi nơi (demo mục 3). <strong>Lỗi:</strong> chỉ nói "để thread-safe".</li>
<li><em>"Compact Strings là gì? Có gì đổi trong bộ nhớ?"</em> — JEP 254, Java 9: <code>byte[]</code> + <code>coder</code>; toàn Latin-1 thì 1 byte/ký tự, có một ký tự ngoài Latin-1 thì cả chuỗi 2 byte/ký tự. <strong>Đào sâu:</strong> "Dịch vụ xử lý tiếng Việt có dấu có hưởng lợi không?" — chỉ với chuỗi không chứa ký tự như ệ, ạ, ư; chuỗi có dấu rơi vào UTF16. Có cờ <code>-XX:-CompactStrings</code> để tắt. <strong>Lỗi:</strong> nói "Java 9 chuyển sang UTF-8".</li>
<li><em>"Java 9+ dịch <code>a + b + c</code> ra bytecode gì? Vì sao đổi?"</em> — <code>invokedynamic</code> tới <code>StringConcatFactory.makeConcatWithConstants</code> kèm công thức; JDK chọn chiến lược lúc chạy (đo trước độ dài, cấp một mảng); mã đã biên dịch được hưởng tối ưu của JDK mới (JEP 280). <strong>Đào sâu:</strong> "Vậy <code>s += x</code> trong vòng lặp có hết chậm?" — không, vẫn O(n²) vì mỗi vòng chép lại toàn bộ. <strong>Lỗi:</strong> "Java 9 vẫn dùng StringBuilder nhưng nhanh hơn".</li>
<li><em>"<code>"😀".length()</code> bằng mấy? Làm sao đếm đúng số ký tự người dùng thấy?"</em> — 2 (hai code unit UTF-16); <code>codePointCount</code> cho code point; muốn cụm hiển thị dùng <code>BreakIterator</code> (cờ, emoji gia đình ghép nhiều code point). <strong>Đào sâu:</strong> "<code>"é"</code> dựng sẵn và tổ hợp có equals không? Xử lý?" — không; chuẩn hoá Normalizer NFC. <strong>Lỗi:</strong> nói "length() đếm ký tự".</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo thư mục, chép <code>02-pool-intern.java</code>. <strong>Trước khi chạy</strong>, viết ra giấy đáp án <code>true/false</code> cho từng dòng so sánh, rồi chạy <code>java 02-pool-intern.java</code> và đếm số dòng bạn đoán đúng. Dòng nào sai, tìm câu giải thích tương ứng ở mục 4.</li>
<li>Trong cùng tệp, thêm dòng <code>final String fb = new String("a");</code> rồi so sánh <code>(fb + "b") == "ab"</code>. Đoán trước, chạy lại, và giải thích tại sao <code>final</code> ở đây <em>không</em> làm nó thành hằng.</li>
<li>Chạy <code>java --add-opens java.base/java.lang=ALL-UNNAMED 03-compact-strings.java</code>. In <code>coder</code> của "Thái" và của "Cường" (hoặc chạy <code>13-substring.java</code>, đã làm đúng việc này) để thấy ranh giới; rồi thử <em>tên đầy đủ của bạn</em> có dấu và không dấu. Ghi lại chữ nào làm nó nhảy sang <code>coder=1</code> và chênh lệch <code>value.length</code>.</li>
<li>Chạy <code>javac -d build 04-noi-chuoi.java</code> rồi <code>javap -c -p -cp build NoiChuoi</code>. Tìm đúng lệnh <code>invokedynamic</code> trong <code>ghep</code>; chạy thêm <code>javac --release 8 -d build8 …</code> và đếm số lần <code>append</code> trong bản Java 8.</li>
<li>Chạy <code>java 06-unicode.java</code> rồi thêm một dòng <code>soi("tên bạn", "…")</code> với tên của bạn (có dấu) và một emoji. Ghi lại 4 con số.</li>
</ol><p><strong>Đạt khi:</strong> (a) bạn đoán đúng ít nhất 9/11 dòng bước 1 hoặc giải thích được từng dòng sai; (b) bước 3 cho thấy "Thái" có <code>coder=0</code> (các chữ Latin-1 như à, á, â, ã, é, ê, ì, í, ò, ó, ô, õ, ù, ú, ý vẫn 1 byte mỗi chữ), còn "Cường" có <code>coder=1</code> và <code>value.length</code> gấp đôi <code>length()</code> — chỉ tên chứa ít nhất một chữ ngoài Latin-1 (ă, đ, ơ, ư, ạ, ả, ệ, ờ…) mới thành UTF16; (c) bạn tìm thấy <code>invokedynamic</code> ở bước 4 và chỉ ra bản Java 8 có 5 lệnh <code>append</code>; (d) bước 5 cho ra <code>length()</code> khác <code>codePointCount</code> với emoji của bạn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Immutable (bất biến)</span><span class="v">Đối tượng không đổi nội dung sau khi tạo; muốn "sửa" phải tạo đối tượng mới.</span></div>
<div class="kv"><span class="k">String pool / StringTable (bể chuỗi)</span><span class="v">Bảng băm của JVM giữ MỘT đối tượng đại diện cho mỗi nội dung chuỗi hằng.</span></div>
<div class="kv"><span class="k">intern (đưa vào/lấy từ bể)</span><span class="v">Phương thức trả về đối tượng chuẩn trong pool cho nội dung đó, thêm vào nếu chưa có.</span></div>
<div class="kv"><span class="k">Compact Strings (chuỗi nén, JEP 254)</span><span class="v">String lưu <code>byte[]</code> + <code>coder</code>: 1 byte/ký tự nếu toàn Latin-1, ngược lại 2 byte/ký tự.</span></div>
<div class="kv"><span class="k">Latin-1 (bảng mã U+0000–U+00FF)</span><span class="v">Dải ký tự một byte; có <code>é</code>, không có <code>ệ</code>, <code>€</code>, emoji.</span></div>
<div class="kv"><span class="k">invokedynamic (gọi động)</span><span class="v">Lệnh bytecode để JVM tự nối cách thực hiện lúc chạy; dùng cho nối chuỗi (JEP 280) và lambda.</span></div>
<div class="kv"><span class="k">Code unit / code point / grapheme (đơn vị mã / mã Unicode / cụm hiển thị)</span><span class="v">Ba tầng đếm "độ dài": ô 16 bit, mã U+xxxx, và thứ mắt người coi là một ký tự.</span></div>
<div class="kv"><span class="k">Surrogate pair (cặp thay thế)</span><span class="v">Hai <code>char</code> biểu diễn một code point ≥ U+10000 (như emoji).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Một String là đối tượng 24 byte (mặc định) trỏ tới một <code>byte[]</code>, kèm <code>coder</code> và <code>hash</code> lưu sẵn; bất biến vì chia sẻ pool, hash lưu sẵn, an toàn luồng, bảo mật và JIT.</li>
<li>Literal và biểu thức hằng được "intern" vào pool (trên heap, tự dọn khi không ai trỏ); <code>new String</code>, ghép lúc chạy và <code>StringBuilder.toString()</code> cho đối tượng mới ⇒ chỉ dùng <code>equals</code>.</li>
<li>Compact Strings (Java 9): toàn Latin-1 thì 1 byte/ký tự (đo: 147 so với 243 byte), một ký tự như ệ làm cả chuỗi thành 2 byte/ký tự.</li>
<li>Dấu <code>+</code> thành <code>invokedynamic makeConcatWithConstants</code> (Java 9+, JEP 280) hoặc được javac gấp hằng; trong vòng lặp vẫn O(n²) ⇒ dùng <code>StringBuilder</code>.</li>
<li><code>StringBuilder</code> là mặc định; <code>StringBuffer</code> chỉ khoá từng lệnh, không cứu được thao tác nhiều lệnh; builder tăng sức chứa ≈ gấp đôi + 2.</li>
<li><code>length()</code> đếm code unit UTF-16, không phải "chữ": emoji = 2, cờ = 4, gia đình = 8; dùng <code>codePointCount</code>, <code>BreakIterator</code>, <code>Normalizer</code> khi cần đúng nghĩa người dùng.</li>
</ul>

<a class="link-card" href="https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/lang/String.java" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">String.java — mã nguồn OpenJDK</span><span class="lc-sub">Đọc trực tiếp các trường value/coder/hash, hashCode, intern và các nhánh isLatin1() mà bài đã trích.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/254" target="_blank" rel="noopener">
  <span class="lc-ico">🧬</span>
  <span class="lc-body"><span class="lc-title">JEP 254 — Compact Strings</span><span class="lc-sub">Lý do, thiết kế và rủi ro khi đổi cách lưu String ở Java 9.</span></span>
</a>
<a class="link-card" href="https://openjdk.org/jeps/280" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">JEP 280 — Indify String Concatenation</span><span class="lc-sub">Vì sao javac thôi sinh StringBuilder và dùng invokedynamic để nối chuỗi.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-3.html#jls-3.10.5" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">JLS §3.10.5 — String Literals</span><span class="lc-sub">Đặc tả chính thức: literal chuỗi được intern; xem thêm §15.18.1 và §15.29 cho phép nối và biểu thức hằng.</span></span>
</a>
<a class="link-card" href="https://nvd.nist.gov/vuln/detail/CVE-2011-4858" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">CVE-2011-4858 (NVD)</span><span class="lc-sub">Hồ sơ lỗ hổng va chạm hash trong Apache Tomcat đã kể ở phần sự cố.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/String.html" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Javadoc java.lang.String (Java 21)</span><span class="lc-sub">Mô tả chính thức về UTF-16, code point, intern và các phương thức codePoint*.</span></span>
</a>

</div>
`,
    },
    {
      title: "2.3 — Object contracts beyond the basics: equals, hashCode, compareTo, mutable keys and safe immutable classes|||2.3 — Hợp đồng đối tượng nâng cao: equals, hashCode, compareTo, khoá thay đổi được và lớp bất biến an toàn",
      slug: "jvc-2-3-hop-dong-doi-tuong",
      type: "LESSON",
      isFreePreview: true,
      description: "Xem tận mắt vì sao TreeSet làm mất phần tử, nút ma trong HashMap khi khoá bị sửa, Java pass-by-value qua bytecode, bản sao phòng thủ đúng thứ tự và lớp lồng giữ lớp ngoài sống mãi.",
      // tiêu đề Gemini đề xuất (chưa dùng): 2.3 — Object contracts: equals, hashCode, compareTo, mutable keys, safe immutables|||2.3 — Hợp đồng đối tượng: equals, hashCode, compareTo, khoá đổi được, lớp bất biến an toàn
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.3 · Object contracts beyond the basics</span>
<h2>An object makes three promises: "I am equal", "I hash the same" and "I sort before/after you" — break one of them and a collection will quietly lose your data</h2>
<p class="lead">In PRO192 and Spring Boot you learned: override <code>equals</code> and you must override <code>hashCode</code>. This lesson goes three steps further, the ones interviewers for 3–4 years of experience like to ask: <strong>when <code>compareTo</code> and <code>equals</code> "disagree"</strong> (and <code>TreeSet</code> silently throws elements away), <strong>what happens inside <code>HashMap</code> when a key is mutated after <code>put</code></strong>, <strong>what "Java is pass-by-value" means for a reference</strong>, and <strong>how to write an "immutable" class that really cannot be broken</strong> (defensive copies, nested classes that hold the outer instance). Every claim comes with a program you can run and a JDK 21 source excerpt you can check.</p>

<h3>What you will be able to do</h3>
<ul>
<li>Say exactly <strong>who decides "these two keys are one"</strong> in <code>HashMap</code> (hash, then <code>equals</code>) and in <code>TreeMap</code> (only <code>compareTo</code>/<code>Comparator</code>, <em>never</em> <code>equals</code>), and prove it by counting how many times <code>equals</code> is called.</li>
<li>Explain why <code>BigDecimal</code>, a <code>Comparator</code> that compares a single field, or a "close enough counts as equal" comparator makes <code>TreeSet</code> lose elements or makes <code>sort</code> throw <code>Comparison method violates its general contract!</code>.</li>
<li><strong>See with your own eyes</strong> which bucket a <code>HashMap</code> node sits in, and which old <code>hash</code> it carries, after its key was mutated; know the 6 behaviours (get, containsKey, remove, iteration, put again, <code>removeIf</code>…) and the way out.</li>
<li>Answer "Is Java pass-by-value or pass-by-reference?" with <strong>bytecode</strong> (<code>astore_0</code>) instead of memorised words.</li>
<li>Write an <strong>actually safe</strong> immutable class: copy in and out, <em>copy first and validate afterwards</em>, avoid <code>clone()</code> on non-<code>final</code> parameters, never let <code>this</code> escape the constructor.</li>
<li>Explain when a nested class (<em>inner class</em>) keeps its outer object alive forever (<code>this$0</code>), measure it with <code>WeakReference</code>, and why the JDK writes <code>static class Node</code> and not an inner class.</li>
</ul>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/spring-boot/learn?lessonSlug=sb-1-5-collections">Spring Boot — 1.5 Collections</a> and <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-ham-bam">CSD201 — 7.2 Hash functions and the hashCode/equals contract</a>: the contract "if <code>a.equals(b)</code> then the hashes are equal", a forgotten <code>hashCode</code> makes a Set keep duplicates, and mutating a key after adding it makes <code>contains</code> return false. <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs4-on">PRO192 — CS.4</a> teaches the five rules of <code>equals</code>, defensive copies in and out, and that <code>unmodifiableList</code> is a view while <code>List.copyOf</code> is a copy; <a href="/courses/spring-boot/learn?lessonSlug=sb-1-1-record-var">Spring Boot — 1.1</a> shows that records are only shallowly immutable; lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-1-primitive-wrapper">2.1</a> showed that <code>BigDecimal("2.0")</code> is not <code>equals</code> to <code>2.00</code>. This lesson <strong>does not repeat</strong> any of that: we look <em>inside</em> <code>HashMap</code> and <code>TreeMap</code>, at cases those lessons did not touch (a sort that throws a contract error, a "ghost" node in a hash table, the order of check-then-copy, a fooled <code>clone()</code>, <code>this</code> escaping a constructor, nested classes holding the outer class).</p></div>

<h3>0. Setup and step-by-step runs</h3>
<p>You need JDK 21 (<code>java -version</code> must print 21). Create an empty folder, retype each program of the lesson (one class per file, <strong>not</strong> <code>public</code>, because the file name starts with a digit), and run them in order. Running a single source file with <code>java Name.java</code> needs no <code>javac</code> (JEP 330, Java 11). Only file 03 needs the <code>--add-opens</code> flag, because it uses reflection (lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-2-reflection-methodhandle">4.2</a> teaches it properly) to look inside <code>HashMap</code>.</p>
<pre><code class="language-bash">java 01-compare-equals.java                 # section 2: compareTo and equals disagree
java 02-so-sanh-gan-bang.java               # section 2: contract-breaking comparator, sort throws
java --add-opens java.base/java.util=ALL-UNNAMED 03-khoa-doi.java   # section 3: a mutated key inside HashMap
java 04-pass-by-value.java                  # section 4: passing arguments
node 04-pass-by-sharing.js                  # section 4: compare with Node.js
java 05-ban-sao-phong-thu.java              # section 5: defensive copies
java 06-record-nong.java                    # section 5: a record holding an array / List
java 07-this-thoat.java                     # section 5: this escaping the constructor
java 08-lop-long.java                       # section 6: nested class holding the outer class
java 09-kiem-hop-dong.java                  # Practice: the contract checker</code></pre>
<p>Every output in the lesson is copied verbatim from a real run on the authoring machine (JDK 21.0.9, macOS arm64, 10 cores) — yours will differ where timing or the garbage collector is involved, but the conclusions (true/false, number of elements, null or not) must match. Variable names and printed strings are written without diacritics to avoid terminal encoding problems.</p>

<h3>1. The big picture: three promises and two ways to "recognise the same key"</h3>
<p>Analogy: <strong>a school library</strong>. There are two ways to find a book. Way one (<code>HashMap</code>): the librarian reads the <em>slip number</em> to know which shelf row to walk to, then compares the books in that row one by one: "is this exactly the book?". Way two (<code>TreeMap</code>): books are sorted alphabetically; the librarian compares "does this book come before or after that one" to go left or right, and when <em>neither book comes before the other</em> they are treated as the same book. The two ways rely on <strong>two different promises</strong> from the object:</p>
<div class="kv-grid">
<div class="kv"><span class="k"><code>hashCode()</code> (hash code)</span><span class="v">the "slip number" that picks the bucket; promise: two objects that are <code>equals</code> have equal hash codes, and the hash code does not change while the object is a key.</span></div>
<div class="kv"><span class="k"><code>equals()</code> (equality)</span><span class="v">"is it exactly this book?"; promise: reflexive, symmetric, transitive, consistent, and <code>equals(null)</code> is false.</span></div>
<div class="kv"><span class="k"><code>compareTo()</code> / <code>Comparator</code> (ordering)</span><span class="v">"who comes first"; promise: flips sign when you swap the arguments, is transitive, and two "equal" objects compare the same way against every third object.</span></div>
</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">HashMap.put / get</span><span class="lz-t">hashCode → bucket → equals</span><span class="lz-d">Pick the bucket with <code>hash &amp; (n-1)</code>, then inside the bucket compare the stored hash and call <code>equals</code>. Never calls <code>compareTo</code> (unless the bucket has become a tree).</span></div>
<div class="lz-step"><span class="lz-k">TreeMap.put / get</span><span class="lz-t">compareTo → left/right</span><span class="lz-d">Walk down the red-black tree with <code>compareTo</code>/<code>compare</code>; a result of 0 means "this key already exists". <strong>Never</strong> calls <code>equals</code> or <code>hashCode</code>.</span></div>
<div class="lz-step"><span class="lz-k">List.contains / indexOf</span><span class="lz-t">equals only</span><span class="lz-d">Scan every element and call <code>equals</code>. No hash code, no order.</span></div>
</div>
<p>Two notes for what follows. A <code>record</code> generates <code>equals</code>/<code>hashCode</code> from <em>every component</em>: each component is compared with that component's own <code>equals</code> (an array component is compared by <em>reference</em>, not by contents — exactly the trap in section 5.2); <code>record Gia</code> in section 2.1 relies on this. For a hand-written class, the standard <code>hashCode</code> hashes exactly the fields that <code>equals</code> uses: <code>return Objects.hash(ten, gia);</code> (<code>java.util.Objects</code>) — the two methods must match field for field.</p>
<p>An important consequence: <strong>for the same data, three structures can give three different answers</strong> if the object says "equal" in three different senses. The next two sections show you that with numbers.</p>

<h3>2. compareTo consistent with equals — and when it is not</h3>
<p>The Javadoc of <code>Comparable</code> says: it is strongly recommended (but not required) that <code>(x.compareTo(y) == 0) == x.equals(y)</code>. A class that does <em>not</em> follow this has an "ordering inconsistent with equals", and the Javadoc warns: a sorted set/map still behaves well <em>according to its own ordering</em>, but it <strong>no longer obeys the general contract of <code>Set</code>/<code>Map</code></strong> (which is defined in terms of <code>equals</code>). <code>BigDecimal</code> is the example the JDK itself writes in its documentation (lesson 2.1 showed that <code>2.0</code> differs from <code>2.00</code>). Here we dig into the <em>mechanism</em> and the <em>consequences</em>.</p>

<h3>2.1 Run it (1): three suppliers, one price</h3>
<p>Real situation: an outsourcing company imports price lists from three suppliers; the same price 19.9, but each sends it in a different form (<code>"19.90"</code>, <code>"19.9"</code>, <code>"19.900"</code>). You put them into a <code>Set</code> to remove duplicates. Type <code>01-compare-equals.java</code>:</p>
<pre><code class="language-java">import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

class CompareEquals {
    // Lop dem so lan equals duoc goi (hashCode luon bang nhau de ep HashSet phai goi equals)
    static class Dem {
        static int equalsGoi = 0;
        final int id;
        Dem(int id) { this.id = id; }
        @Override public boolean equals(Object o) { equalsGoi++; return o instanceof Dem d &amp;&amp; d.id == id; }
        @Override public int hashCode() { return 7; }
    }

    record SinhVien(String ma, String ten, double gpa) {}

    // Gia da chuan hoa: equals va compareTo cung mot ngon ngu
    record Gia(BigDecimal v) implements Comparable&lt;Gia&gt; {
        Gia { v = v.setScale(2, RoundingMode.HALF_UP); }
        @Override public int compareTo(Gia o) { return v.compareTo(o.v); }
    }

    public static void main(String[] args) {
        System.out.println("== A. ba nha cung cap bao cung mot gia ==");
        List&lt;BigDecimal&gt; bao = List.of(new BigDecimal("19.90"), new BigDecimal("19.9"), new BigDecimal("19.900"));
        Set&lt;BigDecimal&gt; hs = new HashSet&lt;&gt;(bao);
        Set&lt;BigDecimal&gt; ts = new TreeSet&lt;&gt;(bao);
        System.out.println("HashSet size = " + hs.size() + "   TreeSet size = " + ts.size());
        System.out.println("TreeSet giu lai: " + ts + "  (phan tu DAU TIEN thang, cac phan tu 'bang' sau bi bo)");
        TreeMap&lt;BigDecimal, String&gt; tm = new TreeMap&lt;&gt;();
        tm.put(new BigDecimal("19.90"), "NCC-A");
        String cu = tm.put(new BigDecimal("19.900"), "NCC-B");
        System.out.println("TreeMap sau 2 put: " + tm + "  put thu hai tra ve gia tri cu = " + cu);
        System.out.println("List.contains(19.9) = " + bao.subList(0, 1).contains(new BigDecimal("19.9"))
                + "   TreeSet.contains(19.9) = " + ts.contains(new BigDecimal("19.9")));

        System.out.println("== B. TreeSet khong bao gio goi equals ==");
        Dem.equalsGoi = 0;
        Set&lt;Dem&gt; dh = new HashSet&lt;&gt;();
        for (int i = 0; i &lt; 5; i++) dh.add(new Dem(i));
        System.out.println("HashSet 5 phan tu cung hashCode: equals duoc goi " + Dem.equalsGoi + " lan");
        Comparator&lt;Dem&gt; theoId = (a, b) -&gt; Integer.compare(a.id, b.id);
        Dem.equalsGoi = 0;
        Set&lt;Dem&gt; dt = new TreeSet&lt;&gt;(theoId);
        for (int i = 0; i &lt; 5; i++) dt.add(new Dem(i));
        System.out.println("TreeSet 5 phan tu               : equals duoc goi " + Dem.equalsGoi + " lan");

        System.out.println("== C. comparator chi so mot truong lam mat phan tu ==");
        List&lt;SinhVien&gt; ds = List.of(new SinhVien("SE1", "An", 8.5), new SinhVien("SE2", "Binh", 8.5), new SinhVien("SE3", "Chi", 9.0));
        Set&lt;SinhVien&gt; theoGpa = new TreeSet&lt;&gt;(Comparator.comparingDouble(SinhVien::gpa));
        theoGpa.addAll(ds);
        System.out.println("chi comparingDouble(gpa): " + theoGpa.size() + " nguoi -&gt; " + theoGpa.stream().map(SinhVien::ten).toList());
        Set&lt;SinhVien&gt; du = new TreeSet&lt;&gt;(Comparator.comparingDouble(SinhVien::gpa).thenComparing(SinhVien::ma));
        du.addAll(ds);
        System.out.println("them thenComparing(ma)  : " + du.size() + " nguoi -&gt; " + du.stream().map(SinhVien::ten).toList());

        System.out.println("== D. chuan hoa o bien gioi: record Gia ==");
        Set&lt;Gia&gt; gh = new HashSet&lt;&gt;(), gt = new TreeSet&lt;&gt;();
        for (String s : new String[] {"19.90", "19.9", "19.900"}) { gh.add(new Gia(new BigDecimal(s))); gt.add(new Gia(new BigDecimal(s))); }
        System.out.println("HashSet&lt;Gia&gt; = " + gh.size() + "   TreeSet&lt;Gia&gt; = " + gt.size() + "   (equals va compareTo da dong y)");
        System.out.println(new Gia(new BigDecimal("19.9")).equals(new Gia(new BigDecimal("19.900"))));
    }
}</code></pre>
<p>Run <code>java 01-compare-equals.java</code>:</p>
<div class="out">== A. ba nha cung cap bao cung mot gia ==
HashSet size = 3   TreeSet size = 1
TreeSet giu lai: [19.90]  (phan tu DAU TIEN thang, cac phan tu 'bang' sau bi bo)
TreeMap sau 2 put: {19.90=NCC-B}  put thu hai tra ve gia tri cu = NCC-A
List.contains(19.9) = false   TreeSet.contains(19.9) = true
== B. TreeSet khong bao gio goi equals ==
HashSet 5 phan tu cung hashCode: equals duoc goi 10 lan
TreeSet 5 phan tu               : equals duoc goi 0 lan
== C. comparator chi so mot truong lam mat phan tu ==
chi comparingDouble(gpa): 2 nguoi -&gt; [An, Chi]
them thenComparing(ma)  : 3 nguoi -&gt; [An, Binh, Chi]
== D. chuan hoa o bien gioi: record Gia ==
HashSet&lt;Gia&gt; = 1   TreeSet&lt;Gia&gt; = 1   (equals va compareTo da dong y)
true</div>
<ul>
<li><strong>A.</strong> <code>HashSet</code> keeps 3 elements (<code>equals</code> treats different scales as different), <code>TreeSet</code> keeps 1. The <em>first</em> element in stays; later "equal" ones are dropped. With <code>TreeMap</code>, the second <code>put</code> <strong>replaces the value</strong> (<code>NCC-A</code> → <code>NCC-B</code>) but <strong>keeps the old key</strong> <code>19.90</code>. And <code>List.contains</code> (which uses <code>equals</code>) returns false for <code>19.9</code> while <code>TreeSet.contains</code> returns true: <em>the same question, two answers</em>.</li>
<li><strong>B.</strong> Five objects with the same <code>hashCode</code> in a <code>HashSet</code> make <code>equals</code> run <strong>10 times</strong> (0+1+2+3+4: every new element is compared with every element already in the bucket). The same five objects in a <code>TreeSet</code>: <strong>0 times</strong>. <code>TreeSet</code> does not know what <code>equals</code> is.</li>
<li><strong>C.</strong> A comparator on a single field (<code>gpa</code>) turns two different students (both 8.5) into "one person": <code>Binh</code> is lost. Adding <code>thenComparing(ma)</code> (a unique key) gives all 3 people. This is the most common real-life mistake: sort by score, then use a <code>TreeSet</code> "to remove duplicates".</li>
<li><strong>D.</strong> The root fix: <strong>normalise at the boundary</strong>. The record <code>Gia</code> forces <code>scale</code> to 2 in its canonical constructor, so <code>equals</code> (a record compares component by component) and <code>compareTo</code> speak the same language: both sets have 1 element.</li>
</ul>

<h3>2.2 Inside the JDK: nowhere in <code>TreeMap.put</code> is equals called</h3>
<p>Excerpt from <code>TreeMap.java</code> (JDK 21), method <code>put(K, V, boolean)</code>:</p>
<pre><code class="language-java">    private V put(K key, V value, boolean replaceOld) {
        Entry&lt;K,V&gt; t = root;
        if (t == null) {
            addEntryToEmptyMap(key, value);
            return null;
        }
        int cmp;
        Entry&lt;K,V&gt; parent;
        // split comparator and comparable paths
        Comparator&lt;? super K&gt; cpr = comparator;
        if (cpr != null) {
            do {
                parent = t;
                cmp = cpr.compare(key, t.key);
                if (cmp &lt; 0)
                    t = t.left;
                else if (cmp &gt; 0)
                    t = t.right;
                else {
                    V oldValue = t.value;
                    if (replaceOld || oldValue == null) {
                        t.value = value;
                    }
                    return oldValue;
                }
            } while (t != null);</code></pre>
<p>Read closely: <code>cmp = cpr.compare(key, t.key)</code>; <code>cmp &lt; 0</code> goes left, <code>&gt; 0</code> goes right, <code>== 0</code> <strong>overwrites the value of the existing node</strong> (<code>t.value = value</code>) and returns the old value — the node's key is <em>not replaced</em>. That is exactly the behaviour you saw on the line "TreeMap sau 2 put". The <code>compare</code> helper chooses between the two sources (<code>TreeMap.java</code> line 1603):</p>
<pre><code class="language-java">    final int compare(Object k1, Object k2) {
        return comparator==null ? ((Comparable&lt;? super K&gt;)k1).compareTo((K)k2)
            : comparator.compare((K)k1, (K)k2);
    }</code></pre>
<p>And <code>BigDecimal</code> says it about itself in its own source (<code>BigDecimal.java</code>, the <code>@apiNote</code> at the top of the class):</p>
<pre><code class="language-java"> * @apiNote Care should be exercised if {@code BigDecimal} objects are
 * used as keys in a {@link java.util.SortedMap SortedMap} or elements
 * in a {@link java.util.SortedSet SortedSet} since {@code
 * BigDecimal}'s &lt;i&gt;{@linkplain compareTo(BigDecimal) natural
 * ordering}&lt;/i&gt; is &lt;em&gt;inconsistent with equals&lt;/em&gt;.  See {@link
 * Comparable}, {@link java.util.SortedMap} or {@link
 * java.util.SortedSet} for more information.</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — using a <code>TreeSet</code> "to remove duplicates" with a comparator that is not a unique key.</strong> It <em>does not report an error</em>; it quietly throws elements away. Rule: the comparator of a <code>TreeSet</code>/<code>TreeMap</code> must end with a <strong>unique</strong> key (<code>thenComparing(ma)</code>), or the object must be normalised so that <code>equals</code> and <code>compareTo</code> agree (the record <code>Gia</code>). Need to de-duplicate by one field but keep everything? Use a <code>Map</code> grouped by that field, not a <code>TreeSet</code>.</p></div>

<h3>2.3 Run it (2): a "close enough counts as equal" comparator</h3>
<p>An idea that sounds reasonable: prices that differ by less than 10 count as equal (a tolerance). It is <strong>not transitive</strong>: 100 ≈ 108 and 108 ≈ 116, yet 100 &lt; 116. The <code>Comparator</code> contract demands: if <code>compare(x, y) == 0</code> then <code>compare(x, z)</code> and <code>compare(y, z)</code> must have the same sign for every <code>z</code>. Type <code>02-so-sanh-gan-bang.java</code>:</p>
<pre><code class="language-java">import java.util.*;

class SoSanhGanBang {
    // "gan bang thi coi nhu bang" (dung sai 10): nghe hop ly nhung KHONG bac cau
    static final Comparator&lt;Integer&gt; DUNG_SAI = (a, b) -&gt; Math.abs(a - b) &lt;= 10 ? 0 : Integer.compare(a, b);

    public static void main(String[] args) {
        System.out.println("== 1. bac cau bi vo ==");
        System.out.println("compare(100,108) = " + DUNG_SAI.compare(100, 108));
        System.out.println("compare(108,116) = " + DUNG_SAI.compare(108, 116));
        System.out.println("compare(100,116) = " + DUNG_SAI.compare(100, 116) + "   &lt;- 100 ~ 108 ~ 116 nhung 100 &lt; 116");

        System.out.println("== 2. TreeSet voi comparator do ==");
        TreeSet&lt;Integer&gt; ts = new TreeSet&lt;&gt;(DUNG_SAI);
        for (int x : new int[] {100, 116, 108}) ts.add(x);
        System.out.println("them 100,116,108 -&gt; " + ts + "  contains(108) = " + ts.contains(108) + "   contains(116) = " + ts.contains(116));
        TreeSet&lt;Integer&gt; ts2 = new TreeSet&lt;&gt;(DUNG_SAI);
        for (int x : new int[] {108, 100, 116}) ts2.add(x);
        System.out.println("them 108,100,116 -&gt; " + ts2 + "   (cung 3 so, doi thu tu them -&gt; ket qua khac)");

        System.out.println("== 3. sort danh sach dai: 1000 so ngau nhien trong [0,100), 20 hat giong ==");
        int loi = 0; String thongBao = null; String khung = null;
        for (int seed = 0; seed &lt; 20; seed++) {
            Random r = new Random(seed);
            List&lt;Integer&gt; dai = new ArrayList&lt;&gt;();
            for (int i = 0; i &lt; 1000; i++) dai.add(r.nextInt(100));
            try {
                dai.sort(DUNG_SAI);
            } catch (IllegalArgumentException e) {
                loi++; thongBao = e.getClass().getSimpleName() + ": " + e.getMessage();
                khung = e.getStackTrace()[0] + "  &lt;- khung tren cung cua stack trace";
            }
        }
        System.out.println("so lan sort nem loi: " + loi + "/20");
        System.out.println(thongBao);
        System.out.println(khung);
        List&lt;Integer&gt; ngan = new ArrayList&lt;&gt;(List.of(100, 116, 108));
        ngan.sort(DUNG_SAI);
        System.out.println("sort 3 phan tu (duoi 32) -&gt; " + ngan + "  (khong bao loi, ket qua van vo nghia)");
    }
}</code></pre>
<p>Run <code>java 02-so-sanh-gan-bang.java</code>:</p>
<div class="out">== 1. bac cau bi vo ==
compare(100,108) = 0
compare(108,116) = 0
compare(100,116) = -1   &lt;- 100 ~ 108 ~ 116 nhung 100 &lt; 116
== 2. TreeSet voi comparator do ==
them 100,116,108 -&gt; [100, 116]  contains(108) = true   contains(116) = true
them 108,100,116 -&gt; [108]   (cung 3 so, doi thu tu them -&gt; ket qua khac)
== 3. sort danh sach dai: 1000 so ngau nhien trong [0,100), 20 hat giong ==
so lan sort nem loi: 20/20
IllegalArgumentException: Comparison method violates its general contract!
java.base/java.util.TimSort.mergeHi(TimSort.java:903)  &lt;- khung tren cung cua stack trace
sort 3 phan tu (duoi 32) -&gt; [100, 116, 108]  (khong bao loi, ket qua van vo nghia)</div>
<ul>
<li><strong>Part 1:</strong> the three <code>compare</code> calls themselves prove the violation: <code>100 ~ 108</code>, <code>108 ~ 116</code> yet <code>100 &lt; 116</code>.</li>
<li><strong>Part 2:</strong> with a <code>TreeSet</code>, <strong>the same three numbers added in a different order give a different result</strong> (<code>[100, 116]</code> versus <code>[108]</code>). A result that depends on insertion order is a sure sign of a broken comparator.</li>
<li><strong>Part 3:</strong> 1000 random numbers, 20 different seeds: <code>sort</code> throws <code>IllegalArgumentException: Comparison method violates its general contract!</code> in all 20/20 runs; the top frame of the stack trace is in <code>java.util.TimSort.mergeHi</code> — the sorting algorithm noticed the contradiction while merging two runs. A short list (3 elements) <strong>reports nothing</strong> and still produces a meaningless order: the JDK <em>may</em> detect the problem, it does not <em>promise</em> to. That is why this bug so often "only happens in production", when the data is long enough.</li>
</ul>
<div class="note-ct"><p><strong>A real story (Java 7).</strong> Since Java 7, <code>Arrays.sort</code> and <code>Collections.sort</code> for objects use the TimSort algorithm, and the Java 7 release notes state that the new algorithm may throw <code>IllegalArgumentException</code> when it detects a comparator that violates its contract. After upgrading from Java 6, many applications started to hit <code>Comparison method violates its general contract!</code> in production: the broken comparator had been there all along, but the old sort ran "silently" and merely produced a wrong order. (This lesson only claims what the Java 7 release notes let you verify, and names no specific application.)</p>
<p><strong>The attacker angle.</strong> If the values fed to a comparator come from users (a floating-point <code>NaN</code>, a tolerance, arbitrary keys), an attacker can deliberately send data that makes <code>sort</code> throw (every request returns 500) or pushes their own record to the top through a meaningless order. Defence: a total, transitive comparator (<code>Double.compare</code>, round the key first) and input validation at the boundary.</p></div>
<div class="callout warn"><p>Three ways to break the <code>Comparator</code> contract that appear in real code: <strong>(1)</strong> a tolerance as above; <strong>(2)</strong> comparing numbers by subtraction or casting <code>(int)</code> (lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-1-primitive-wrapper">2.1</a> already showed the overflowing subtraction comparator); <strong>(3)</strong> inconsistent <code>null</code> handling ("null equals everything"). The right tools: <code>Comparator.comparing(...)</code>, <code>Comparator.nullsFirst(...)</code>, <code>Integer.compare</code>, and if you really need a tolerance then <strong>round the key first</strong> (bucket it: <code>x / 10</code>) and only then compare — rounding is a function, so it is transitive for free.</p></div>

<h3>3. A key mutated after it entered a HashMap: the "ghost" node</h3>
<p>Analogy: <strong>leaving a bag in a locker</strong> filed by the <em>name written on the slip</em>. You leave the bag when the slip says "role=admin"; the locker room puts it in the row computed from those words. Then you edit the slip to "role=admin, active=true". When you come back, the attendant computes the row from the <em>new slip</em> — and walks to a different row. The bag is still in the old row, <strong>but nobody will ever look there again</strong>. In sb-1-5 you saw the result "contains = false, size = 1". Now we <em>open the lockers</em>.</p>
<p>The <code>Map</code> Javadoc says it plainly: if the value of a key changes in a way that affects <code>equals</code> while it is a key, <strong>the behaviour of the map is "not specified"</strong> — that is, you may not rely on anything. The following shows what JDK 21 actually does.</p>

<h3>3.1 Inside the JDK: the node stores <code>hash</code>, and <code>getNode</code> trusts it</h3>
<p>Every <code>HashMap</code> node stores <strong>the spread hash from the moment of <code>put</code></strong> (field <code>final int hash</code>); it is never recomputed. And when looking up, <code>getNode</code> compares <code>first.hash == hash</code> <em>before</em> calling <code>equals</code> (<code>HashMap.java</code>, <code>Node</code> lines 281–285, <code>getNode</code> lines 573–590):</p>
<pre><code class="language-java">    static class Node&lt;K,V&gt; implements Map.Entry&lt;K,V&gt; {
        final int hash;
        final K key;
        V value;
        Node&lt;K,V&gt; next;
…
    final Node&lt;K,V&gt; getNode(Object key) {
        Node&lt;K,V&gt;[] tab; Node&lt;K,V&gt; first, e; int n, hash; K k;
        if ((tab = table) != null &amp;&amp; (n = tab.length) &gt; 0 &amp;&amp;
            (first = tab[(n - 1) &amp; (hash = hash(key))]) != null) {
            if (first.hash == hash &amp;&amp; // always check first node
                ((k = first.key) == key || (key != null &amp;&amp; key.equals(k))))
                return first;
            if ((e = first.next) != null) {
                if (first instanceof TreeNode)
                    return ((TreeNode&lt;K,V&gt;)first).getTreeNode(hash, key);
                do {
                    if (e.hash == hash &amp;&amp;
                        ((k = e.key) == key || (key != null &amp;&amp; key.equals(k))))
                        return e;
                } while ((e = e.next) != null);
            }
        }
        return null;</code></pre>
<p>Consequence: a lookup needs <strong>both</strong> conditions — (1) the <em>current</em> hash of the key must lead to the right bucket, and (2) the current hash must equal the <em>stored</em> hash. A mutated key breaks at least one of the two.</p>

<h3>3.2 Run it (3): open the lockers</h3>
<p>The key is an <code>ArrayList&lt;String&gt;</code> — the filter set of a query-result cache (a common situation when you write your own cache for a Spring Boot service running in Docker). <code>ArrayList.hashCode</code> is computed from the <em>contents</em>, so adding an element changes the hash. The program uses reflection to read the <code>table</code> array and each <code>Node</code> to print the bucket and the stored <code>hash</code> (method <code>soi</code>). Type <code>03-khoa-doi.java</code> and run it with <code>--add-opens</code>:</p>
<p>The program is fairly dense, so read it as six parts (each prints a heading line <code>== n. … ==</code>). Three helpers come first: <code>bang</code> reads the <code>table</code> array by reflection, <code>spread</code> copies the bit-mixing step of <code>HashMap.hash()</code>, and <code>soi</code> prints every node. Each part proves one thing:</p>
<ol>
<li><strong>Part 1:</strong> mutating the key after <code>put</code> makes <code>get</code>, <code>containsKey</code> and <code>remove</code> miss, although the node is still in the table.</li>
<li><strong>Part 2:</strong> mutating it back makes it findable again — the current hash matches the stored hash once more.</li>
<li><strong>Part 3:</strong> a node in the right bucket whose stored hash differs still misses — comparing the hash is the second condition.</li>
<li><strong>Part 4:</strong> <code>put</code> with the changed key creates a second node.</li>
<li><strong>Part 5:</strong> <code>Iterator.remove</code>/<code>removeIf</code> can remove the ghost node because they use the stored hash.</li>
<li><strong>Part 6:</strong> a separate block about <code>TreeSet</code> with the local class <code>Mon</code> (declared inside <code>main</code> for brevity): the same disease in a tree instead of a hash table. You can read it after the first five parts.</li>
</ol>
<pre><code class="language-java">import java.lang.reflect.Field;
import java.util.*;

class KhoaDoi {
    // ---- nhin vao HashMap bang reflection (can --add-opens java.base/java.util=ALL-UNNAMED) ----
    static Object[] bang(HashMap&lt;?, ?&gt; m) throws Exception {
        Field f = HashMap.class.getDeclaredField("table");
        f.setAccessible(true);
        return (Object[]) f.get(m);
    }
    static int spread(Object key) { int h = key.hashCode(); return h ^ (h &gt;&gt;&gt; 16); }   // y het HashMap.hash()

    // in vi tri that cua moi nut: ngan so may, hash da LUU trong nut
    static void soi(String nhan, HashMap&lt;?, ?&gt; m) throws Exception {
        Object[] t = bang(m);
        Class&lt;?&gt; nodeCls = Class.forName("java.util.HashMap$Node");
        Field fh = nodeCls.getDeclaredField("hash"), fk = nodeCls.getDeclaredField("key"), fn = nodeCls.getDeclaredField("next");
        fh.setAccessible(true); fk.setAccessible(true); fn.setAccessible(true);
        for (int i = 0; i &lt; t.length; i++)
            for (Object e = t[i]; e != null; e = fn.get(e))
                System.out.println(nhan + ": nut nam o ngan " + i + ", hash luu trong nut = " + fh.get(e)
                        + ", khoa luc nay = " + fk.get(e));
    }

    public static void main(String[] args) throws Exception {
        System.out.println("== 1. khoa la ArrayList bo loc, bi them phan tu sau khi put ==");
        HashMap&lt;List&lt;String&gt;, String&gt; cache = new HashMap&lt;&gt;();
        List&lt;String&gt; bo = new ArrayList&lt;&gt;(List.of("role=admin"));
        cache.put(bo, "ket-qua-123");
        soi("truoc", cache);
        System.out.println("get(bo) = " + cache.get(bo));
        bo.add("active=true");                                   // &lt;- sua khoa DANG nam trong map
        soi("sau  ", cache);
        System.out.println("hash cu = " + spread(List.of("role=admin")) + ", hash moi cua khoa = " + spread(bo)
                + " -&gt; ngan moi (n=16) = " + (spread(bo) &amp; 15));
        System.out.println("get(chinh bo)            = " + cache.get(bo));
        System.out.println("containsKey(chinh bo)    = " + cache.containsKey(bo));
        System.out.println("get(list noi dung moi)   = " + cache.get(new ArrayList&lt;&gt;(List.of("role=admin", "active=true"))));
        System.out.println("get(list noi dung cu)    = " + cache.get(new ArrayList&lt;&gt;(List.of("role=admin"))));
        System.out.println("remove(chinh bo)         = " + cache.remove(bo) + ", size = " + cache.size());
        System.out.println("duyet map van thay nut   = " + cache);

        System.out.println("== 2. sua tro lai thi tim lai duoc ==");
        bo.remove("active=true");
        System.out.println("get(bo) = " + cache.get(bo));

        System.out.println("== 3. hash moi roi cung ngan van khong tim thay ==");
        bo.add("active=true");
        int ngan = spread(List.of("role=admin")) &amp; 15;
        for (int i = 0; i &lt; 1000; i++) {
            bo.set(1, "x" + i);
            if ((spread(bo) &amp; 15) == ngan &amp;&amp; spread(bo) != spread(List.of("role=admin"))) {
                System.out.println("tim thay noi dung " + bo + " co ngan = " + (spread(bo) &amp; 15) + " (cung ngan " + ngan + "), hash khac hash luu");
                break;
            }
        }
        System.out.println("get(bo) = " + cache.get(bo) + "   &lt;- nut nam dung ngan, nhung getNode so e.hash == hash truoc nen bo qua");

        System.out.println("== 4. put lai cung doi tuong -&gt; hai nut ==");
        cache.put(bo, "ket-qua-456");
        System.out.println("size = " + cache.size() + ", get(bo) = " + cache.get(bo));
        soi("sau put", cache);

        System.out.println("== 5. loi thoat: Iterator.remove dung hash DA LUU ==");
        boolean xoa = cache.keySet().removeIf(k -&gt; k == bo);
        System.out.println("removeIf(k == bo) = " + xoa + ", size = " + cache.size());

        System.out.println("== 6. TreeSet voi phan tu doi gia tri dung de so sanh ==");
        class Mon { String ten; int gia; Mon(String t, int g) { ten = t; gia = g; } public String toString() { return ten + ":" + gia; } }
        TreeSet&lt;Mon&gt; menu = new TreeSet&lt;&gt;(Comparator.comparingInt((Mon m) -&gt; m.gia));
        Mon pho = new Mon("pho", 50), com = new Mon("com", 40), bun = new Mon("bun", 60);
        menu.add(pho); menu.add(com); menu.add(bun);
        System.out.println("menu = " + menu + "  contains(bun) = " + menu.contains(bun));
        bun.gia = 10;                                           // bun re nhat nhung van nam o nhanh phai
        System.out.println("sau khi bun.gia = 10: menu = " + menu + "  contains(bun) = " + menu.contains(bun)
                + ", first() = " + menu.first() + ", remove(bun) = " + menu.remove(bun));
        System.out.println("contains(pho) = " + menu.contains(pho) + ", contains(com) = " + menu.contains(com));
    }
}</code></pre>
<div class="out">== 1. khoa la ArrayList bo loc, bi them phan tu sau khi put ==
truoc: nut nam o ngan 5, hash luu trong nut = 835862677, khoa luc nay = [role=admin]
get(bo) = ket-qua-123
sau  : nut nam o ngan 5, hash luu trong nut = 835862677, khoa luc nay = [role=admin, active=true]
hash cu = 835862677, hash moi cua khoa = -940409748 -&gt; ngan moi (n=16) = 12
get(chinh bo)            = null
containsKey(chinh bo)    = false
get(list noi dung moi)   = null
get(list noi dung cu)    = null
remove(chinh bo)         = null, size = 1
duyet map van thay nut   = {[role=admin, active=true]=ket-qua-123}
== 2. sua tro lai thi tim lai duoc ==
get(bo) = ket-qua-123
== 3. hash moi roi cung ngan van khong tim thay ==
tim thay noi dung [role=admin, x18] co ngan = 5 (cung ngan 5), hash khac hash luu
get(bo) = null   &lt;- nut nam dung ngan, nhung getNode so e.hash == hash truoc nen bo qua
== 4. put lai cung doi tuong -&gt; hai nut ==
size = 2, get(bo) = ket-qua-456
sau put: nut nam o ngan 5, hash luu trong nut = 835862677, khoa luc nay = [role=admin, x18]
sau put: nut nam o ngan 5, hash luu trong nut = 142444613, khoa luc nay = [role=admin, x18]
== 5. loi thoat: Iterator.remove dung hash DA LUU ==
removeIf(k == bo) = true, size = 0
== 6. TreeSet voi phan tu doi gia tri dung de so sanh ==
menu = [com:40, pho:50, bun:60]  contains(bun) = true
sau khi bun.gia = 10: menu = [com:40, pho:50, bun:10]  contains(bun) = false, first() = com:40, remove(bun) = false
contains(pho) = true, contains(com) = true</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · put</span><span class="lz-t">hash 835862677 → bucket 5</span><span class="lz-d">The node records <code>hash</code> = 835862677 and the key = a reference to <code>bo</code>. A normal lookup returns <code>ket-qua-123</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · mutate the key</span><span class="lz-t">bo.add("active=true")</span><span class="lz-d">The same object (nobody touched the map) but <code>hashCode()</code> is now −940409748 → bucket 12. The node is still in bucket 5 with the old hash.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · get / remove</span><span class="lz-t">walk to bucket 12 → empty</span><span class="lz-d"><code>get</code>, <code>containsKey</code> and <code>remove</code> all compute the bucket from the new hash, find nothing, and return <code>null</code>/<code>false</code>/<code>null</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · but…</span><span class="lz-t">size = 1, iteration still sees it</span><span class="lz-d">The node is still in the table: <code>size()</code> is still 1, <code>toString</code>/for-each still print it. It is a <strong>ghost node</strong>: present, but unreachable by key.</span></div>
</div>
<ul>
<li><strong>Part 1:</strong> all <em>four</em> ways of looking up fail — even looking up with <em>the key object itself</em>, even with a list holding the new contents <em>or</em> the old contents (old contents have the old hash → right bucket 5, but <code>equals</code> against the current key <code>[role=admin, active=true]</code> is false). There is no "correct" way to ask.</li>
<li><strong>Part 2:</strong> <em>changing the contents back</em> makes it findable again (the hash matches the stored one).</li>
<li><strong>Part 3:</strong> deliberately finding new contents that <em>land in the same bucket 5</em> (<code>[role=admin, x18]</code>) is <strong>still</strong> not found: the node is in the right bucket but <code>e.hash == hash</code> is false so <code>getNode</code> skips it — exactly the line <code>first.hash == hash</code> in the excerpt above.</li>
<li><strong>Part 4:</strong> <code>put</code> again with the changed key does not overwrite the old node (it cannot find one to overwrite) but creates a <strong>second node in the same bucket 5</strong>, <code>size = 2</code>, and <em>both nodes point at the same key object</em>. The map now holds "one key twice".</li>
<li><strong>Part 5:</strong> the way out: <code>keySet().removeIf(...)</code>, <code>entrySet().removeIf(...)</code> or <code>Iterator.remove()</code> removes both nodes. Why? <code>HashIterator.remove</code> calls <code>removeNode(p.hash, p.key, …)</code> with <strong>the hash stored in the node</strong>, <code>p.hash</code> (<code>HashMap.java</code> lines 1614–1623), not recomputed from the key.</li>
<li><strong>Part 6:</strong> <code>TreeSet</code> breaks too, in a different way: <code>bun.gia</code> goes from 60 down to 10, but the node still sits in the right branch. <code>contains(bun)</code> starts at the root, compares 10 with 50, goes left, finds nothing; <code>first()</code> still returns <code>com:40</code> although <code>bun:10</code> is smaller. Other elements (<code>pho</code>, <code>com</code>) are still found. The tree is "out of order" and nobody knows.</li>
</ul>
<p><strong>What if…?</strong> If the cache lives for a month and some code mutates keys after storing them, each such event leaves a ghost node that <em>nobody can remove by key</em>: the heap grows, <code>size()</code> grows, yet <code>get</code> always misses, so the "cache hit rate" gauge falls. The symptom looks like a memory leak (see lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">12.4</a> on heap dumps) and is hard to find because everything "looks normal" in a small test.</p>
<p><strong>The attacker angle.</strong> Keys of a <code>Map</code>/<code>Set</code> often come from user input: a bean/DTO sent by the client (JSON bound to a mutable object) that then sits in a cache, whitelist or blacklist. If that object is still mutated after <code>put</code>, the node stays in the old bucket. Example: a bad actor is added to a <code>blacklist</code> (a <code>Set</code>), then mutates their own object, to which they still hold a reference — <code>blacklist.contains(...)</code> returns false, a permission check by key lets them through, while the ghost node still sits in memory. Defence: immutable keys (<code>record</code> of immutable types, strings) and <strong>copy on put</strong> (<code>new Key(List.copyOf(filters))</code>) so the caller cannot keep a reference to the key.</p>
<div class="callout ok"><p><strong>Compared with Node.js.</strong> A JavaScript <code>Map</code> compares keys <em>by identity</em> (address), not by content. So mutating an array key does <em>not</em> lose the entry (the line <code>Map.get(bo) sau khi sua khoa</code> below still returns the result), but in exchange you can <em>never</em> look it up with "another array that has the same contents" (<code>undefined</code>). Java chose the opposite — compare by content — so you must keep the content still.</p></div>
<div class="out">Map.get(bo) sau khi sua khoa = ket-qua-123
Map.get(mang noi dung giong) = undefined</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I only change a field that has nothing to do with <code>equals</code>, so it is safe."</strong> True only if that field really is not in <code>equals</code>/<code>hashCode</code>. But for <code>List</code>, <code>Set</code>, <code>record</code>, Lombok <code>@Data</code> and JPA entities, <em>every</em> field takes part. The safe rule: <strong>keys of a Map/Set are immutable types</strong> (<code>String</code>, <code>Long</code>, a <code>record</code> of immutable types, <code>List.copyOf(...)</code>). Forced to use a mutable object as a key? Copy it at <code>put</code> time (<code>new ArrayList&lt;&gt;(bo)</code>) or: remove → mutate → add back (in exactly that order).</p></div>

<h3>4. Pass-by-value of a reference</h3>
<p>The classic interview question: "Does Java pass arguments by value or by reference?" The correct answer: <strong>always by value</strong>. For object types, the <em>value</em> that is passed is <strong>a copy of the reference</strong> (the address). Analogy: <strong>photocopying a home address</strong>. Hand a repairer a slip with your home address: the repairer can go and <em>fix the house</em> (the object changes, and you see it), but if the repairer tears up their own slip and writes another address, <em>your slip does not change</em>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">frame of <code>main</code></span><span class="lz-v">local variable <code>h</code> = address <code>0x…A</code> (points to <code>Hop(3)</code> on the heap)</span></div>
<div class="lz-layer"><span class="lz-k">frame of <code>doiHop</code></span><span class="lz-v">parameter <code>h</code> = a <em>copy</em> of address <code>0x…A</code> (also points to <code>Hop(3)</code>). The statement <code>h = new Hop(-1)</code> only changes this copy to <code>0x…B</code>.</span></div>
<div class="lz-layer"><span class="lz-k">heap</span><span class="lz-v"><code>Hop(3)</code> at <code>0x…A</code> is untouched; the new <code>Hop(-1)</code> at <code>0x…B</code> is held by nobody after the method returns.</span></div>
</div>
<p>Type <code>04-pass-by-value.java</code> and run it:</p>
<pre><code class="language-java">import java.util.Arrays;

class PassByValue {
    static class Hop { int soBi; Hop(int n) { soBi = n; } public String toString() { return "Hop(" + soBi + ")"; } }

    static void tang(int x) { x = x + 1; }

    static void doiRuot(Hop h) { h.soBi = 99; }                    // lan theo dia chi, sua DOI TUONG

    static void doiHop(Hop h) { h = new Hop(-1); }                 // chi sua BAN SAO cua tham chieu

    static void doiHopVaCheck(Hop h, Hop goc) {
        System.out.println("  trong ham, truoc khi gan: h == goc ? " + (h == goc));
        h = new Hop(-1);
        System.out.println("  trong ham, sau khi gan : h == goc ? " + (h == goc));
    }

    static void swap(Hop a, Hop b) { Hop t = a; a = b; b = t; }

    static void nhanDoi(int[] m) { for (int i = 0; i &lt; m.length; i++) m[i] *= 2; }

    static void thayMang(int[] m) { m = new int[] {7, 7, 7}; }

    static void themChu(StringBuilder sb) { sb.append("!"); }
    static void thayChu(StringBuilder sb) { sb = new StringBuilder("moi"); }
    static void noiChuoi(String s) { s = s + "!"; }

    public static void main(String[] args) {
        int n = 5; tang(n);
        System.out.println("primitive: n = " + n);

        Hop h = new Hop(3);
        doiRuot(h);
        System.out.println("doiRuot : " + h);
        h = new Hop(3);
        doiHop(h);
        System.out.println("doiHop  : " + h);
        doiHopVaCheck(h, h);

        Hop a = new Hop(1), b = new Hop(2);
        swap(a, b);
        System.out.println("swap    : a = " + a + ", b = " + b);

        int[] m = {1, 2, 3};
        nhanDoi(m);
        System.out.println("nhanDoi : " + Arrays.toString(m));
        thayMang(m);
        System.out.println("thayMang: " + Arrays.toString(m));

        StringBuilder sb = new StringBuilder("chu");
        themChu(sb);
        System.out.println("themChu : " + sb);
        thayChu(sb);
        System.out.println("thayChu : " + sb);
        String s = "chu"; noiChuoi(s);
        System.out.println("String  : " + s);
    }
}</code></pre>
<div class="out">primitive: n = 5
doiRuot : Hop(99)
doiHop  : Hop(3)
  trong ham, truoc khi gan: h == goc ? true
  trong ham, sau khi gan : h == goc ? false
swap    : a = Hop(1), b = Hop(2)
nhanDoi : [2, 4, 6]
thayMang: [2, 4, 6]
themChu : chu!
thayChu : chu!
String  : chu</div>
<ul>
<li><code>doiRuot</code> changes <code>h.soBi</code> → the outside sees <code>Hop(99)</code> (two references to one object). <code>doiHop</code> assigns <code>h</code> to a new object → the outside still sees <code>Hop(3)</code>. The two <code>h == goc</code> lines show <code>true</code> before the assignment and <code>false</code> after it.</li>
<li><code>swap</code> cannot swap: it only swaps two <em>copies</em>. This is the proof of "there is no pass-by-reference" that interviewers like best.</li>
<li>Arrays: changing an element (<code>nhanDoi</code>) takes effect, assigning a new array (<code>thayMang</code>) does not. <code>StringBuilder</code> is identical: <code>append</code> takes effect, <code>sb = new …</code> does not. <code>String</code> does not change because it is immutable (lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-2-string-ben-trong">2.2</a>): <code>s = s + "!"</code> only reassigns the copy.</li>
</ul>
<h3>4.1 Look at the bytecode: <code>astore_0</code> only touches the frame of the running method</h3>
<p>Compile and look at the bytecode: <code>javac -d build 04-pass-by-value.java</code> and <code>javap -c -p -cp build PassByValue</code> (lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-1-bytecode-javap">1.1</a> teaches reading javap). The relevant parts:</p>
<p>Two instructions to know before reading: <code>aload_n</code> pushes the value in local variable slot n onto the top of the <em>operand stack</em>; <code>astore_n</code> pops the top of the stack and writes it into slot n. Each method call has its own table of variable slots (a <em>frame</em>), so slot 0 of one method is not slot 0 of another.</p>
<div class="out">  static void doiRuot(PassByValue$Hop);
    Code:
       0: aload_0
       1: bipush        99
       3: putfield      #7                  // Field PassByValue$Hop.soBi:I
       6: return
…
  static void doiHop(PassByValue$Hop);
    Code:
       0: new           #8                  // class PassByValue$Hop
       3: dup
       4: iconst_m1
       5: invokespecial #13                 // Method PassByValue$Hop."&lt;init&gt;":(I)V
       8: astore_0
       9: return
…
      54: astore_2
      55: aload_2
      56: invokestatic  #67                 // Method doiHop:(LPassByValue$Hop;)V</div>
<p>Read in order: in <code>doiRuot</code>, <code>aload_0</code> loads the parameter's reference and <code>putfield</code> writes into <strong>the object</strong> that the reference points to — real data on the heap changes. In <code>doiHop</code>, <code>new … dup … invokespecial</code> creates a new object, and then <code>astore_0</code> writes that address into <strong>local variable slot 0 of the current frame</strong> — the slot that holds the copy of the reference. At the call site (<code>main</code>), <code>aload_2</code> pushes the <em>value</em> of variable <code>h</code> onto the operand stack and <code>invokestatic</code> follows: the new frame receives a copy. No instruction lets a callee write into the caller's variable slot — so "pass-by-reference" <em>cannot</em> exist in Java.</p>
<div class="callout ok"><p><strong>Compared with Node.js.</strong> JavaScript gives the identical result (output <code>04c-node.txt</code>): <code>doiRuot</code> changes the object, <code>doiHop</code> and <code>swap</code> do not. People call it <em>"call by sharing"</em>, but for Java the standard wording is "pass-by-value, where the value is a reference". The two languages follow the same rule, so you only learn it once.</p></div>
<div class="out">doiRuot : { soBi: 99 }
doiHop  : { soBi: 3 }
swap    : a = { soBi: 1 } , b = { soBi: 2 }</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — answering "Java passes objects by reference".</strong> It sounds right because you can change the data, but it is wrong and loses points: if it were real pass-by-reference, <code>swap(a, b)</code> would change the caller's <code>a</code> and <code>b</code>. Say instead: "it passes by value; for objects the value is a copy of the reference; so changing the <em>contents</em> of the object is visible, reassigning the parameter is not".</p></div>

<h3>5. Defensive copies and safe immutable classes</h3>
<p>From section 4 it follows immediately: if an "immutable" class receives a <code>Date</code> or a <code>List</code> and <em>keeps that very reference</em>, the caller still holds the "address slip" of the inner object and can change it. <code>final</code> only locks the <em>slot that holds the address</em>, not the <em>house</em>. PRO192 CS.4 already taught "copy in, copy out"; here we run a new example and go into the <em>subtle</em> places that the usual checklist misses.</p>

<h3>5.1 Run it (4): an "immutable" discount code broken from three sides</h3>
<p>Situation: a promotion service has a class <code>MaGiamGiaNgay</code> with a start/end date (type <code>java.util.Date</code>, <em>mutable</em>) and a list of allowed customers. Version 1 only has <code>final</code> and no setters. Version 2 makes copies. Type <code>05-ban-sao-phong-thu.java</code>:</p>
<pre><code class="language-java">import java.util.*;

class BanSaoPhongThu {
    // ---- phien ban 1: "bat bien" chi o ve ngoai (final + khong setter) ----
    static final class MaGiamGiaNgay {
        private final Date tu, den;
        private final List&lt;String&gt; khachDuocDung;
        MaGiamGiaNgay(Date tu, Date den, List&lt;String&gt; khach) {
            if (tu.after(den)) throw new IllegalArgumentException("tu &gt; den");
            this.tu = tu; this.den = den; this.khachDuocDung = khach;
        }
        Date tu() { return tu; }
        Date den() { return den; }
        List&lt;String&gt; khach() { return khachDuocDung; }
        boolean hopLe(Date luc, String user) { return !luc.before(tu) &amp;&amp; !luc.after(den) &amp;&amp; khachDuocDung.contains(user); }
    }

    // ---- phien ban 2: sao chep VAO, sao chep RA, kiem tra tren BAN SAO ----
    static final class MaGiamGiaAnToan {
        private final Date tu, den;
        private final List&lt;String&gt; khachDuocDung;
        MaGiamGiaAnToan(Date tu, Date den, List&lt;String&gt; khach) {
            this.tu = new Date(tu.getTime());            // sao chep TRUOC
            this.den = new Date(den.getTime());
            this.khachDuocDung = List.copyOf(khach);
            if (this.tu.after(this.den)) throw new IllegalArgumentException("tu &gt; den");   // kiem tra SAU, tren ban sao
        }
        Date tu() { return new Date(tu.getTime()); }
        Date den() { return new Date(den.getTime()); }
        List&lt;String&gt; khach() { return khachDuocDung; }   // da bat bien
        boolean hopLe(Date luc, String user) { return !luc.before(tu) &amp;&amp; !luc.after(den) &amp;&amp; khachDuocDung.contains(user); }
    }

    // ---- ke tan cong thu 1: lop con cua Date tra gia tri KHAC o lan goi thu hai ----
    static class DateLanLuot extends Date {
        final long[] dayGiaTri; int lan = 0;
        DateLanLuot(long... v) { super(v[0]); dayGiaTri = v; }
        @Override public long getTime() { return dayGiaTri[Math.min(lan++, dayGiaTri.length - 1)]; }
    }

    // ---- ke tan cong thu 2: ghi de clone() de tra ve chinh no ----
    static class DateClone extends Date {
        DateClone(long t) { super(t); }
        @Override public Object clone() { return this; }
    }

    public static void main(String[] args) {
        long ngay = 24L * 3600 * 1000;
        Date t0 = new Date(0), t1 = new Date(10 * ngay);
        List&lt;String&gt; khach = new ArrayList&lt;&gt;(List.of("cuong"));

        System.out.println("== 1. final + khong setter chua du ==");
        MaGiamGiaNgay v1 = new MaGiamGiaNgay(t0, t1, khach);
        khach.add("ke-la-mat");                      // nguoi goi tu sua List cua minh
        System.out.println("hopLe(ngay 3, ke-la-mat) = " + v1.hopLe(new Date(3 * ngay), "ke-la-mat") + "   &lt;- danh sach khach bi lat qua cua");
        t1.setTime(-5 * ngay);                       // nguoi goi tu sua Date cua minh
        System.out.println("den (sau khi nguoi goi sua) = " + v1.den().getTime() / ngay + " ngay, tu = " + v1.tu().getTime() / ngay + " ngay");
        v1.tu().setTime(100 * ngay);                 // getter tra thang tham chieu ben trong
        System.out.println("sau v1.tu().setTime(100 ngay): tu = " + v1.tu().getTime() / ngay + " ngay (&gt; den!)");

        System.out.println("== 2. ban an toan ==");
        t0 = new Date(0); t1 = new Date(10 * ngay); khach = new ArrayList&lt;&gt;(List.of("cuong"));
        MaGiamGiaAnToan v2 = new MaGiamGiaAnToan(t0, t1, khach);
        t1.setTime(-5 * ngay); khach.add("ke-la-mat");
        v2.tu().setTime(100 * ngay);
        System.out.println("den = " + v2.den().getTime() / ngay + ", tu = " + v2.tu().getTime() / ngay
                + ", hopLe(ngay 3, ke-la-mat) = " + v2.hopLe(new Date(3 * ngay), "ke-la-mat"));
        try { v2.khach().add("x"); } catch (UnsupportedOperationException e) { System.out.println("khach().add -&gt; UnsupportedOperationException"); }

        System.out.println("== 3. kiem tra roi MOI sao chep: bi lach giua hai buoc ==");
        Date den = new Date(10 * ngay);
        Date tu = new DateLanLuot(1 * ngay, 50 * ngay);           // lan doc dau: 1 ngay, lan doc sau: 50 ngay
        if (tu.getTime() &gt; den.getTime()) throw new IllegalArgumentException("tu &gt; den");   // doc lan 1 = 1 ngay: QUA
        Date daSaoChep = new Date(tu.getTime());                  // doc lan 2 = 50 ngay
        System.out.println("kiem tra (kieu sai): qua.  Ban sao luu: tu = " + daSaoChep.getTime() / ngay + " ngay, den = " + den.getTime() / ngay + " ngay  -&gt; bat bien bi pha");
        MaGiamGiaAnToan v3 = new MaGiamGiaAnToan(new DateLanLuot(1 * ngay, 50 * ngay), den, List.of());
        System.out.println("MaGiamGiaAnToan (copy truoc, kiem sau): tu luu = " + v3.tu().getTime() / ngay + " ngay, den = " + v3.den().getTime() / ngay + " ngay  -&gt; cai da kiem la cai da luu");

        System.out.println("== 4. clone() tren tham so cua lop khong final ==");
        Date bad = new DateClone(0);
        Object copy = bad.clone();
        System.out.println("(Date) bad.clone() == bad ? " + (copy == bad) + "   &lt;- 'ban sao' la chinh no");
        Date ban = new Date(bad.getTime());
        System.out.println("new Date(bad.getTime()) == bad ? " + (ban == bad) + ", getClass = " + ban.getClass().getSimpleName());
        int[] mang = {1, 2, 3};
        System.out.println("int[].clone() == mang ? " + (mang.clone() == mang) + "   (mang khong the bi lop con ghi de -&gt; clone() an toan)");
    }
}</code></pre>
<div class="out">== 1. final + khong setter chua du ==
hopLe(ngay 3, ke-la-mat) = true   &lt;- danh sach khach bi lat qua cua
den (sau khi nguoi goi sua) = -5 ngay, tu = 0 ngay
sau v1.tu().setTime(100 ngay): tu = 100 ngay (&gt; den!)
== 2. ban an toan ==
den = 10, tu = 0, hopLe(ngay 3, ke-la-mat) = false
khach().add -&gt; UnsupportedOperationException
== 3. kiem tra roi MOI sao chep: bi lach giua hai buoc ==
kiem tra (kieu sai): qua.  Ban sao luu: tu = 50 ngay, den = 10 ngay  -&gt; bat bien bi pha
MaGiamGiaAnToan (copy truoc, kiem sau): tu luu = 1 ngay, den = 10 ngay  -&gt; cai da kiem la cai da luu
== 4. clone() tren tham so cua lop khong final ==
(Date) bad.clone() == bad ? true   &lt;- 'ban sao' la chinh no
new Date(bad.getTime()) == bad ? false, getClass = Date
int[].clone() == mang ? false   (mang khong the bi lop con ghi de -&gt; clone() an toan)</div>
<ul>
<li><strong>Part 1 (the "final + no setter" version):</strong> the caller does <code>khach.add("ke-la-mat")</code> on <em>their own</em> list → a stranger can use the code. They do <code>t1.setTime(-5 * ngay)</code> → the end date becomes −5. The getter returns the internal reference directly, so <code>v1.tu().setTime(100 * ngay)</code> even changes the start date. Finally <code>tu = 100 &gt; den = -5</code>: <strong>the invariant "start ≤ end" is broken</strong>, although the constructor checked it at the beginning.</li>
<li><strong>Part 2 (the safe version):</strong> all three attacks are neutralised: <code>den = 10, tu = 0</code>, <code>ke-la-mat</code> is rejected, and <code>khach().add</code> throws <code>UnsupportedOperationException</code> (because <code>List.copyOf</code> returns an immutable list).</li>
<li><strong>Part 3 — "check, then copy" is a subtle bug.</strong> The constructor receives a <code>Date</code>, reads <code>getTime()</code> to validate (1 day ≤ 10 days: pass), then reads it again to copy — but the attacker passes a subclass of <code>Date</code> that returns a different value on the second read (50 days). Result: the value that was <em>checked</em> differs from the value that was <em>stored</em>. In a real program this is a race between two threads (<em>TOCTOU: time-of-check to time-of-use</em>); the demo uses a subclass to reproduce it <em>100% repeatably</em>. The right way (<code>MaGiamGiaAnToan</code>): <strong>copy first, validate the copy</strong> → "what was checked is what was stored" (1 day, 10 days).</li>
<li><strong>Part 4 — do not call <code>clone()</code> on a parameter whose class is not <code>final</code>.</strong> <code>Date</code> is not final, so an attacker writes <code>DateClone</code> overriding <code>clone()</code> to return <em>itself</em>: the "copy" is <code>== bad</code>, that is, not a copy at all. Using <code>new Date(bad.getTime())</code> (copying through the constructor of the concrete class <code>Date</code>) gives a real new <code>Date</code>. Arrays are the exception: <code>mang.clone()</code> is always safe, because an array type cannot be overridden by a subclass.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Copy in, first of all</span><span class="lz-d">Every mutable parameter: copy it at the very top of the constructor, using the constructor of the concrete class (not <code>clone()</code> on a non-final type).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Validate the copy</span><span class="lz-d">Check every invariant (start ≤ end, not null…) on <em>your own fields</em>, not on the parameters.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Copy out, or return an immutable type</span><span class="lz-d">Getters return a copy (<code>new Date(...)</code>) or an immutable type (<code>List.copyOf</code>, <code>Instant</code>). Do not return the field itself.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Copy deep when needed</span><span class="lz-d"><code>List.copyOf</code> only copies the <em>list</em>, not the <em>elements</em>: mutable elements can still be changed from outside (section 5.2).</span></div>
</div>

<h3>5.2 Run it (5): a record is only shallowly immutable too</h3>
<p>Lesson <a href="/courses/spring-boot/learn?lessonSlug=sb-1-1-record-var">Spring Boot 1.1</a> already showed that a record holding a <code>List</code> can still be changed from outside, and the <code>List.copyOf</code> fix. Here are two places nobody has touched yet: an <strong>array</strong> as a component (the accessor returns the array itself!) and <strong>shallow copying of elements</strong>. Type <code>06-record-nong.java</code>:</p>
<pre><code class="language-java">import java.util.*;

class RecordNong {
    // record "bat bien" nhung cac thanh phan la mang / List cua nguoi khac
    record DonHang(String ma, List&lt;String&gt; mon, int[] soLuong) {}

    // record an toan: sao chep o constructor chinh tac + chan accessor tra thang mang
    record DonHangAnToan(String ma, List&lt;String&gt; mon, int[] soLuong) {
        DonHangAnToan {
            mon = List.copyOf(mon);
            soLuong = soLuong.clone();
        }
        @Override public int[] soLuong() { return soLuong.clone(); }
    }

    static class Ghi { String s; Ghi(String s) { this.s = s; } public String toString() { return s; } }
    record DongGhi(List&lt;Ghi&gt; cacGhi) { DongGhi { cacGhi = List.copyOf(cacGhi); } }

    public static void main(String[] args) {
        System.out.println("== 1. record chi bat bien o muc truong, khong o muc noi dung ==");
        List&lt;String&gt; mon = new ArrayList&lt;&gt;(List.of("pho", "tra da"));
        int[] sl = {1, 2};
        DonHang d = new DonHang("D1", mon, sl);
        mon.add("banh quay"); sl[0] = 99;
        System.out.println(d.mon() + " " + Arrays.toString(d.soLuong()));
        d.soLuong()[1] = -7;
        System.out.println("sau d.soLuong()[1] = -7: " + Arrays.toString(sl));
        System.out.println("equals hai don co mang giong het nhau: " + new DonHang("D1", mon, new int[] {1, 2}).equals(new DonHang("D1", mon, new int[] {1, 2})));

        System.out.println("== 2. ban an toan ==");
        List&lt;String&gt; mon2 = new ArrayList&lt;&gt;(List.of("pho", "tra da"));
        int[] sl2 = {1, 2};
        DonHangAnToan a = new DonHangAnToan("D1", mon2, sl2);
        mon2.add("banh quay"); sl2[0] = 99; a.soLuong()[1] = -7;
        System.out.println(a.mon() + " " + Arrays.toString(a.soLuong()));
        try { a.mon().add("x"); } catch (UnsupportedOperationException e) { System.out.println("a.mon().add -&gt; UnsupportedOperationException"); }
        System.out.println("equals hai don mang giong nhau: " + new DonHangAnToan("D1", mon2, new int[] {1, 2}).equals(new DonHangAnToan("D1", mon2, new int[] {1, 2}))
                + "  (mang so sanh bang tham chieu nen equals van false)");

        System.out.println("== 3. List.copyOf chi sao chep NONG ==");
        List&lt;Ghi&gt; goc = new ArrayList&lt;&gt;(List.of(new Ghi("a"), new Ghi("b")));
        DongGhi dg = new DongGhi(goc);
        goc.add(new Ghi("c"));
        goc.get(0).s = "A-bi-sua";
        System.out.println("dg.cacGhi() = " + dg.cacGhi() + "  (them 'c' khong vao, nhung phan tu cu van la CUNG doi tuong)");
        System.out.println("copyOf tra ve cung doi tuong neu da la list bat bien: " + (List.copyOf(dg.cacGhi()) == dg.cacGhi()));
    }
}</code></pre>
<div class="out">== 1. record chi bat bien o muc truong, khong o muc noi dung ==
[pho, tra da, banh quay] [99, 2]
sau d.soLuong()[1] = -7: [99, -7]
equals hai don co mang giong het nhau: false
== 2. ban an toan ==
[pho, tra da] [1, 2]
a.mon().add -&gt; UnsupportedOperationException
equals hai don mang giong nhau: false  (mang so sanh bang tham chieu nen equals van false)
== 3. List.copyOf chi sao chep NONG ==
dg.cacGhi() = [A-bi-sua, b]  (them 'c' khong vao, nhung phan tu cu van la CUNG doi tuong)
copyOf tra ve cung doi tuong neu da la list bat bien: true</div>
<ul>
<li><strong>Part 1:</strong> after creating the order, the caller adds to the <code>List</code> and changes <code>sl[0]</code> — the order sees both (<code>[99, 2]</code>). More important: <code>d.soLuong()[1] = -7</code> changes the <em>inner array</em>, because the record's generated accessor returns the array reference itself. Two orders with identical arrays are still <code>equals</code> = <code>false</code> (arrays compare by reference) — a record holding an array is almost always wrong.</li>
<li><strong>Part 2:</strong> the compact constructor copies with <code>List.copyOf</code> and <code>soLuong.clone()</code>, and we <em>override the accessor</em> to return a copy → both holes are closed. (But <code>equals</code> on the array is still false: if you need content comparison, use <code>List&lt;Integer&gt;</code> instead of an array.)</li>
<li><strong>Part 3:</strong> <code>List.copyOf(goc)</code> does not receive the extra <code>'c'</code> (the list was copied), but <code>goc.get(0).s = "A-bi-sua"</code> shows up in the copy because both lists point to <em>the same <code>Ghi</code> objects</em>. For real immutability the elements must be immutable too (a record/<code>String</code>) or be deep-copied one by one. Last line: <code>List.copyOf</code> of a list that is <em>already</em> immutable returns the very same list — no extra memory.</li>
</ul>

<h3>5.3 Run it (6): <code>this</code> escaping the constructor</h3>
<p>An immutable class has one more hole: <strong>letting <code>this</code> leak out before the <code>final</code> fields are assigned</strong>. Two common routes: the constructor calls a method that a subclass may override, and the constructor registers <code>this</code> in a list/listener itself. Type <code>07-this-thoat.java</code>:</p>
<pre><code class="language-java">class ThisThoat {
    static class Goc {
        Goc() { khoiTao(); }                          // goi phuong thuc co the bi ghi de trong constructor
        void khoiTao() { }
    }
    static class Con extends Goc {
        private final String ten;
        private final int[] dayDu = new int[3];
        Con(String ten) { super(); this.ten = ten; }
        @Override void khoiTao() {
            System.out.println("  khoiTao() duoc goi: ten = " + ten + ", dayDu = " + dayDu);
        }
        String ten() { return ten; }
    }

    static final java.util.List&lt;Object&gt; DANG_KY = new java.util.ArrayList&lt;&gt;();
    static class NguoiLang {
        final String ten;
        NguoiLang(String ten) {
            DANG_KY.add(this);                        // 'this' chay ra ngoai khi doi tuong chua xong
            System.out.println("  ben ngoai da thay doi tuong: ten = " + ((NguoiLang) DANG_KY.get(0)).ten);
            this.ten = ten;
        }
    }

    public static void main(String[] args) {
        System.out.println("== 1. ghi de phuong thuc ma constructor cha goi ==");
        Con c = new Con("cuong");
        System.out.println("  sau constructor: ten = " + c.ten());
        System.out.println("== 2. dang ky this truoc khi gan truong final ==");
        NguoiLang n = new NguoiLang("lan");
        System.out.println("  sau constructor: ten = " + n.ten);
    }
}</code></pre>
<div class="out">== 1. ghi de phuong thuc ma constructor cha goi ==
  khoiTao() duoc goi: ten = null, dayDu = null
  sau constructor: ten = cuong
== 2. dang ky this truoc khi gan truong final ==
  ben ngoai da thay doi tuong: ten = null
  sau constructor: ten = lan</div>
<p>The field <code>ten</code> is declared <code>final</code>, yet an outsider reads <code>null</code>, and <code>dayDu</code> (initialised right at its declaration with <code>= new int[3]</code>) is <code>null</code> too: <strong>the field initialisers of the subclass run <em>after</em> the superclass constructor</strong>. Likewise, registering <code>this</code> before the line <code>this.ten = ten</code> makes "ben ngoai" (the outside) see <code>ten = null</code>. If "the outside" is another thread it is even worse: the <em>final field semantics</em> of the Java Memory Model (JLS §17.5, lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-2-jmm-happens-before">8.2</a>) only protect you when the reference does <em>not leak</em> before the constructor finishes.</p>
<p>Since JDK 21 the compiler has the flag <code>-Xlint:this-escape</code> that warns about exactly this (only for classes/constructors that an outside subclass could use, i.e. <code>public</code>/<code>protected</code>). Compile the file <code>lint/Goc.java</code> (a <code>public Goc</code> class whose <code>public</code> constructor calls <code>protected void khoiTao()</code>):</p>
<pre><code class="language-java">public class Goc {
    public Goc() { khoiTao(); }
    protected void khoiTao() { }
}</code></pre>
<pre><code class="language-bash">javac -Xlint:this-escape -d build lint/Goc.java</code></pre>
<div class="out">chay/jvc-2-3-hop-dong-doi-tuong/lint/Goc.java:2: warning: [this-escape] possible 'this' escape before subclass is fully initialized
    public Goc() { khoiTao(); }
                          ^
1 warning</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I made every field <code>final</code> and wrote no setters, so it is immutable."</strong> There are at least five holes left: (1) a mutable parameter is kept as it is; (2) a getter returns the field directly; (3) check before copy; (4) elements inside are mutable; (5) <code>this</code> escapes the constructor — and a sixth if the class is not <code>final</code> and a subclass can override getters/<code>clone</code>. The cheapest way to close them all: use ready-made immutable types (<code>String</code>, <code>Instant</code>, <code>LocalDate</code>, <code>BigDecimal</code>, a record made of those) and mark the class <code>final</code> (or make it a <code>record</code>).</p></div>

<h3>6. Nested classes that hold the outer reference</h3>
<p>Java has four kinds of nested classes; two of them make memory leaks easy: the <strong>inner class</strong> (declared inside another class without <code>static</code>) and the <strong>anonymous class</strong>. Every object of an inner class "belongs to" one specific outer object, so the compiler hides <strong>a field referencing the outer object</strong> named <code>this$0</code> (<em>synthetic</em>: generated by the compiler, not in your source). Analogy: <strong>a student card tied by a string to the bag of the whole class</strong> — whoever holds the card drags the whole bag along.</p>

<h3>6.1 Inside the JDK: why <code>Node</code> is <code>static</code> and <code>Itr</code> is not</h3>
<p>The JDK chooses deliberately. <code>HashMap.Node</code> only needs its own data, so it is declared <code>static class Node</code> (<code>HashMap.java</code> line 281). The iterator of <code>ArrayList</code> needs to read the parent list's <code>elementData</code> and <code>modCount</code>, so it is an inner class and uses the syntax <code>ArrayList.this.elementData</code> (<code>ArrayList.java</code> lines 1035 and 1053), whereas <code>SubList</code> (line 1194) is <code>static</code> and keeps an explicit <code>root</code> field:</p>
<pre><code class="language-java">    private class Itr implements Iterator&lt;E&gt; {
…
            Object[] elementData = ArrayList.this.elementData;</code></pre>
<p>The two lines <code>private class Itr</code> and <code>ArrayList.this.elementData</code> are exactly the "string": every <code>Itr</code> holds the whole parent list. For an iterator (short-lived) that is fine. For a listener registered in a long-lived static list it is not.</p>

<h3>6.2 Run it (7): who keeps the outer object alive?</h3>
<p>Each attempt: create a <code>BoNho</code> (holding an 8 MB array), create a <code>Runnable</code> from it, put it into a long-lived <code>static</code> list, then drop the reference with <code>b = null</code> and ask a <code>WeakReference</code> (a reference that does not keep the object alive; if the object is garbage collected, <code>get()</code> returns null — see lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">1.4</a>) whether the outer object is still alive. The first part of <code>08-lop-long.java</code> (the classes) and the test part:</p>
<pre><code class="language-java">    static class BoNho {
        final byte[] lon = new byte[8 * 1024 * 1024];            // "cai nang" cua doi tuong ngoai
        final String ten;
        BoNho(String ten) { this.ten = ten; }

        class DocTen implements Runnable {                          // lop TRONG (inner): dung ten cua doi tuong ngoai
            public void run() { System.out.println("doc ten = " + ten); }
        }
        class KhongDung implements Runnable {                       // inner nhung KHONG dung gi cua ngoai
            public void run() { System.out.println("khong dung gi"); }
        }
        static class LongTinh implements Runnable {                 // static nested: khong co tham chieu ngoai
            final String ten2;
            LongTinh(String t) { ten2 = t; }
            public void run() { System.out.println("long tinh " + ten2); }
        }

        Runnable taoInner() { return new DocTen(); }
        Runnable taoKhongDung() { return new KhongDung(); }
        Runnable taoStatic() { return new LongTinh(ten); }
        Runnable taoLambdaDungThis() { return () -&gt; System.out.println("lambda dung ten = " + ten); }
        Runnable taoLambdaKhongDung() { String t = ten; return () -&gt; System.out.println("lambda chi dung ban sao " + t); }
        Runnable taoAnonymous() { return new Runnable() { public void run() { System.out.println("anonymous khong dung gi"); } }; }
    }

    static void truong(Class&lt;?&gt; c) {
…

        System.out.println("== 2. ai giu doi tuong ngoai song? ==");
        String[] cach = {"inner", "inner khong dung", "static nested", "lambda dung this", "lambda chi ban sao", "anonymous khong dung"};
        for (String c : cach) {
            BoNho b = new BoNho("b-" + c);
            Runnable r = switch (c) {
                case "inner" -&gt; b.taoInner();
                case "inner khong dung" -&gt; b.taoKhongDung();
                case "static nested" -&gt; b.taoStatic();
                case "lambda dung this" -&gt; b.taoLambdaDungThis();
                case "lambda chi ban sao" -&gt; b.taoLambdaKhongDung();
                default -&gt; b.taoAnonymous();
            };
            GIU_LAI.add(r);
            WeakReference&lt;BoNho&gt; ref = new WeakReference&lt;&gt;(b);
            b = null;                                               // doi tuong ngoai khong con ai khac giu
            daBiThuHoi(String.format("%-22s", c), ref);
            GIU_LAI.clear();
        }
    }
}</code></pre>
<div class="out">== 1. truong an ==
DocTen co cac truong: this$0(synthetic)
KhongDung co cac truong:
LongTinh co cac truong: ten2
== 2. ai giu doi tuong ngoai song? ==
inner                 : doi tuong ngoai VAN con song (bi giu boi runnable)
inner khong dung      : doi tuong ngoai DA bi GC thu hoi
static nested         : doi tuong ngoai DA bi GC thu hoi
lambda dung this      : doi tuong ngoai VAN con song (bi giu boi runnable)
lambda chi ban sao    : doi tuong ngoai DA bi GC thu hoi
anonymous khong dung  : doi tuong ngoai DA bi GC thu hoi</div>
<ul>
<li><strong>Part 1:</strong> reflection shows that the inner class <code>DocTen</code> (which uses the outer <code>ten</code>) has a <code>this$0</code> field (synthetic). The inner class <code>KhongDung</code> (which uses nothing of the outer object) has <strong>no field at all</strong>; the <code>static</code> class <code>LongTinh</code> has only its own field.</li>
<li><strong>Part 2:</strong> two cases keep the outer object <em>alive</em>: an inner class that uses the outer object, and a lambda that uses <code>ten</code> of <code>this</code> (a lambda that uses a member of the outer object captures <code>this</code>). In the other four cases the outer object (with its 8 MB) is garbage collected. A lambda that only uses the <em>local copy</em> <code>t</code> holds nothing.</li>
<li>The results were the same in two consecutive runs; <code>System.gc()</code> is only a "hint", so on your machine it may need a few more rounds — the code already loops at most 10 times.</li>
</ul>
<h3>6.3 A detail that is easy to get wrong: newer compilers drop the unneeded field</h3>
<p>The line "inner khong dung" above says "collected" because <code>javac</code> in JDK 21 <em>omits</em> the <code>this$0</code> field when the inner class does not use the outer object. That is not always so. Compile the same file in two ways and run <code>javap -p</code>:</p>
<div class="out">$ javac -d build21 08b-khong-dung-ngoai.java   (JDK 21)
Compiled from "08b-khong-dung-ngoai.java"
class Ngoai$Dung implements java.lang.Runnable {
  final Ngoai this$0;
  Ngoai$Dung(Ngoai);
  public void run();
}
Compiled from "08b-khong-dung-ngoai.java"
class Ngoai$KhongDung implements java.lang.Runnable {
  Ngoai$KhongDung(Ngoai);
  public void run();
}
Compiled from "08b-khong-dung-ngoai.java"
class Ngoai$LongTinh implements java.lang.Runnable {
  Ngoai$LongTinh();
  public void run();
}

$ javac --release 8 -d build8 08b-khong-dung-ngoai.java
Compiled from "08b-khong-dung-ngoai.java"
class Ngoai$Dung implements java.lang.Runnable {
  final Ngoai this$0;
  Ngoai$Dung(Ngoai);
  public void run();
}
Compiled from "08b-khong-dung-ngoai.java"
class Ngoai$KhongDung implements java.lang.Runnable {
  final Ngoai this$0;
  Ngoai$KhongDung(Ngoai);
  public void run();
}
Compiled from "08b-khong-dung-ngoai.java"
class Ngoai$LongTinh implements java.lang.Runnable {
  Ngoai$LongTinh();
  public void run();
}</div>
<p>With the default <code>javac</code> of JDK 21, <code>Ngoai$KhongDung</code> has no <code>this$0</code>. With <code>--release 8</code> (targeting Java 8, the PRO192 exam environment) the field is <strong>still there</strong> although the class does not use it. Practical meaning: <em>do not rely on "the compiler surely optimised it"</em>. Code runs on many JDKs, libraries were compiled long ago, and an inner class that later starts using the outer object brings the string back. The safe default: <strong>declare it <code>static</code> unless you truly need the outer object</strong>. (From which JDK version <code>javac</code> started dropping it, this lesson does not claim; it only claims what was measured above.)</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — an anonymous listener/callback registered into something long-lived.</strong> <code>eventBus.register(new Runnable() { … uses a field of this … })</code>, or a lambda calling <code>this.xyz()</code> registered into a <code>static List</code>, a scheduler, a global cache: the outer object (the whole screen, the whole service, all its buffers) lives until you <em>unregister</em>. How to avoid it: copy the values you need into local variables first (like the lambda with <code>t</code> above), use a <code>static</code> class with explicit parameters, and always provide a way to unregister. That string also makes <strong>serialization</strong> of an inner class drag the outer object along.</p></div>

<h3>7. How it is done at a company</h3>
<ul>
<li><strong>Code review — a three-line checklist for every new class:</strong> (1) is it used as a <code>Map</code> key / <code>Set</code> element? if so, is it immutable, and do <code>equals</code>/<code>hashCode</code> use the same fields? (2) is it put in a <code>TreeSet</code>/<code>TreeMap</code>/<code>sort</code>? does the comparator end with a unique key? (3) does the constructor copy mutable parameters, have <code>final</code> fields, and call overridable methods?</li>
<li><strong>A cache key is a record or a joined string.</strong> With Spring's <code>@Cacheable</code> the default key is built from the <em>method parameters</em> — if a parameter is a mutable <code>List</code>/DTO that something else changes after the call, you land in section 3 (not run here; see the Spring Cache documentation). A team convention that works: the cache key is a <code>record Key(...)</code> containing only immutable types.</li>
<li><strong>JPA entities / DTOs:</strong> Lombok <code>@Data</code> on an entity generates <code>equals</code>/<code>hashCode</code> from every field — exactly the section 3 bug if the entity sits in a <code>HashSet</code> (see the warning in sb-1-5 again). Common convention: DTOs are <code>record</code>s; entities use <code>equals</code> on a business key or the id (it depends on the team).</li>
<li><strong>Tooling:</strong> turn on <code>-Xlint:all</code> in the build (it includes <code>this-escape</code> from JDK 21); static analysis in the IDE/CI (IntelliJ inspections, SpotBugs, Error Prone) usually has rules for "overrides <code>equals</code> without <code>hashCode</code>" and "subtraction comparator" — enable them and read the warnings instead of switching them off (this lesson does not run those tools here).</li>
<li><strong>Debugging a ghost node:</strong> <code>size()</code> grows while the cache hit rate drops, and <code>get</code> of a key you just <code>put</code> returns <code>null</code>. Trace it: take a heap histogram/heap dump (lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">12.4</a>) and look for a growing <code>HashMap$Node</code>; run a test with the key wrapped in <code>List.copyOf</code> so an <code>UnsupportedOperationException</code> points at the code that mutates the key.</li>
<li><strong>Listeners and callbacks:</strong> always pair <code>register</code>/<code>unregister</code>, and in code review ask "what does this object keep alive?" whenever you see an anonymous class or a lambda inside something long-lived (see also ThreadLocal in pools, lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-5-threadlocal-scopedvalue">9.5</a>).</li>
</ul>

<h3>8. What the interviewer will ask</h3>
<p><strong>Question 1 (fresher) — "Does Java pass arguments by value or by reference? Write <code>swap(Hop a, Hop b)</code> and say whether it works."</strong><br>
<em>Model answer:</em> always by value; for objects the value is a copy of the reference. <code>swap</code> only swaps two copies, so the caller sees no change.<br>
<em>Follow-up:</em> "Then why can a method change <code>h.soBi</code> and the outside sees it?" — because two references point to one object on the heap; <code>putfield</code> writes into the object, while <code>astore</code> only writes into a variable slot of the current frame.<br>
<em>Common mistake:</em> saying "objects are by reference, primitives are by value".</p>
<p><strong>Question 2 (1–2 years) — "A <code>HashMap</code> key is mutated after <code>put</code>: what does <code>get</code> return, what is <code>size</code>, and can you remove it?"</strong><br>
<em>Model answer:</em> <code>get</code>/<code>containsKey</code>/<code>remove(key)</code> miss (null/false) because the bucket is computed from the new hash; <code>size</code> still counts the old node; the node sits in the old bucket as a "ghost node"; putting the contents back makes it findable again; <code>Iterator.remove</code>/<code>removeIf</code> can remove it.<br>
<em>Follow-up:</em> "Why can <code>Iterator.remove</code> remove it but <code>remove(key)</code> cannot?" — the node stores its <code>hash</code>; <code>HashIterator.remove</code> uses the stored <code>p.hash</code>, whereas <code>remove(key)</code> recomputes <code>hash(key)</code>. And "what if the new contents land in the old bucket?" — still a miss, because <code>getNode</code> compares <code>e.hash == hash</code> first.<br>
<em>Common mistake:</em> saying "it gets overwritten" or "it throws ConcurrentModificationException".</p>
<p><strong>Question 3 (1–2 years) — "Two students with the same GPA 8.5 go into a <code>TreeSet</code> with a comparator on GPA: how many remain? Does <code>TreeSet</code> call <code>equals</code>?"</strong><br>
<em>Model answer:</em> one remains; <code>TreeSet</code> (through <code>TreeMap.put</code>) only uses <code>compare</code>/<code>compareTo</code>, and <code>== 0</code> means "already present". Fix: <code>thenComparing(ma)</code>.<br>
<em>Follow-up:</em> "So how does <code>BigDecimal</code> differ in a <code>HashSet</code> and in a <code>TreeSet</code>, and where does the JDK warn about it?" — <code>equals</code> compares the scale as well, <code>compareTo</code> does not; the <code>@apiNote</code> at the top of <code>BigDecimal</code> and the <code>Comparable</code> Javadoc talk about "inconsistent with equals". The practical cure: normalise the scale at the boundary.<br>
<em>Common mistake:</em> saying "TreeSet uses equals to remove duplicates".</p>
<p><strong>Question 4 (3–4 years) — "What is 'Comparison method violates its general contract!' and why does it only happen sometimes?"</strong><br>
<em>Model answer:</em> a comparator violates the contract (not antisymmetric/transitive/not consistent); the sorting algorithm <code>TimSort</code> detects it while merging runs. Short lists often never reach the detecting branch and only certain data triggers it — hence "only in production".<br>
<em>Follow-up:</em> "Give an example of a comparator that looks reasonable but is wrong, and fix it." — a tolerance ("within 10 counts as equal") is not transitive; fix it by rounding the key into buckets and comparing those, or sort by the exact value and group afterwards. Also: "what if the comparator depends on time or an outside variable?" — that violates consistency, the same kind of bug.<br>
<em>Common mistake:</em> catching <code>IllegalArgumentException</code> and ignoring it (swallowing the error only hides data that was sorted in the wrong order).</p>
<p><strong>Question 5 (3–4 years) — "How do an inner class, an anonymous class and a lambda differ in keeping the outer object? Give a memory-leak example."</strong><br>
<em>Model answer:</em> inner and anonymous classes (in an instance context) by default <strong>always</strong> get a <code>this$0</code> field, whether or not they use the outer object; newer <code>javac</code> drops it when it is unused (measured on JDK 21; <code>--release 8</code> still keeps it); a lambda only captures <code>this</code> when its body uses a member of <code>this</code>. Leak: registering an anonymous listener in a static list and never unregistering — the outer object and its data live forever. Fix: a <code>static</code> class, copy local variables, unregister.<br>
<em>Follow-up:</em> "Why does the JDK declare <code>HashMap.Node</code> as <code>static</code>?" — a node needs only its own data; if it were not static, every node (millions of them) would cost an extra pointer of 4 bytes and would hold the whole map. (The 4 bytes depend on compressed oops, see lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-3-vung-nho-doi-tuong">1.3</a>.)<br>
<em>Common mistake:</em> confusing "a lambda is an anonymous class": a lambda does not generate <code>this$0</code>, and <code>this</code> inside a lambda is the <code>this</code> of the enclosing class, not of the lambda itself.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>09-kiem-hop-dong.java</code> (a contract checker: reflexive, symmetric, transitive, <code>equals(null)</code>, hashCode, <code>compareTo</code> sign flip and consistency with <code>equals</code>). Note which lines say "dat" (pass) and which say "LOI" (error) and why.</li>
<li>Add your own class <code>SinhVienLop</code> (fields <code>ma</code>, <code>ten</code>; <code>equals</code>/<code>hashCode</code> on <code>ma</code>; <code>compareTo</code> on <code>ten</code>) and call <code>check("SinhVienLop", a, b, c)</code> with two students that have the <em>same id and different names</em>. Observe the line "compareTo KHONG nhat quan".</li>
<li>Change <code>compareTo</code> to <code>ten</code> then <code>ma</code> (or compare <code>ma</code> first) and rerun until it prints "dat". Then put 3 students with the same name and different ids into a <code>TreeSet</code> and see all 3.</li>
<li>In <code>03-khoa-doi.java</code>, replace <code>bo</code> with <code>List.of("role=admin")</code> and try <code>bo.add(...)</code>: write down the exception and how it detected the mistake early.</li>
<li>Run <code>javac -Xlint:this-escape</code> on a <code>public</code> class whose constructor calls a <code>protected</code> method of itself.</li>
</ol><p><strong>Done when:</strong> (a) <code>09-kiem-hop-dong.java</code> prints "LOI" for your first <code>SinhVienLop</code> and "dat" for the fixed one; (b) the <code>TreeSet</code> of 3 same-name students has size = 3; (c) step 4 prints <code>UnsupportedOperationException</code>; (d) <code>javac</code> prints exactly one <code>[this-escape]</code> warning.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">equals/hashCode contract</span><span class="v">Two objects that are <code>equals</code> have equal hash codes; the hash code does not change while the object is a key.</span></div>
<div class="kv"><span class="k">consistent with equals</span><span class="v"><code>compareTo(...) == 0</code> holds exactly when <code>equals(...)</code> holds; <code>BigDecimal</code> is not consistent.</span></div>
<div class="kv"><span class="k">transitivity</span><span class="v">If a ≈ b and b ≈ c then a ≈ c; a "tolerance" comparator breaks this property.</span></div>
<div class="kv"><span class="k">pass-by-value</span><span class="v">The method receives a copy of the value; for objects the value is a copy of the reference.</span></div>
<div class="kv"><span class="k">defensive copy</span><span class="v">Copying a mutable parameter or return value so outsiders cannot keep a reference to your internals.</span></div>
<div class="kv"><span class="k">shallow copy</span><span class="v">Copies the container but keeps the elements inside as they are; <code>List.copyOf</code> is shallow.</span></div>
<div class="kv"><span class="k">TOCTOU (time-of-check to time-of-use)</span><span class="v">A value changes between the check and the use; the cure is to copy first and validate the copy.</span></div>
<div class="kv"><span class="k">inner class / this$0</span><span class="v">A non-<code>static</code> nested class carries a hidden field referencing the outer object, keeping it alive.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><code>HashMap</code> recognises keys by hash then <code>equals</code>; <code>TreeMap</code> only by <code>compareTo</code>/<code>Comparator</code> and <em>never</em> calls <code>equals</code> — so the two structures can give different answers on the same data.</li>
<li>A comparator must end with a unique key and must be transitive; a "tolerance" or a one-field comparator makes <code>TreeSet</code> lose elements and makes <code>sort</code> throw <code>Comparison method violates its general contract!</code> — sometimes only for long enough data.</li>
<li>A key mutated after <code>put</code> leaves a <strong>ghost node</strong> in the <code>HashMap</code> (<code>size</code> still counts it, <code>get</code>/<code>remove(key)</code> miss) because the node stores the old <code>hash</code>; only <code>Iterator.remove</code>/<code>removeIf</code> can remove it. Use immutable keys.</li>
<li>Java is always pass-by-value: an object parameter is a copy of the reference; <code>astore</code> only writes into the current frame, which is why <code>swap</code> does not work.</li>
<li>A safe immutable class: <strong>copy first, validate the copy</strong>, copy out, copy deep when needed, no <code>clone()</code> on parameters of non-final classes, no <code>this</code> escaping the constructor; a record is only shallowly immutable too.</li>
<li>An inner class or a lambda that uses <code>this</code> keeps the outer object alive (<code>this$0</code>); declare nested classes <code>static</code> by default, like <code>HashMap.Node</code>.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Comparable.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Javadoc: Comparable (Java 21)</span><span class="lc-sub">Read the part about "ordering inconsistent with equals" and what it means for sorted sets/maps.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Javadoc: Map (Java 21)</span><span class="lc-sub">The warning about mutable keys: behaviour is not specified when a key changes in a way that affects equals.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">JLS chapter 8: Classes (Java 21)</span><span class="lc-sub">Section 8.1.3 on inner classes and the enclosing instance; constructor initialisation rules.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">JLS chapter 17: Threads and Locks (Java 21)</span><span class="lc-sub">Section 17.5 "final field semantics": why a reference must not escape the constructor.</span></span>
</a>
<a class="link-card" href="https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/HashMap.java" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">HashMap.java source (OpenJDK)</span><span class="lc-sub">Find <code>getNode</code>, <code>putVal</code>, <code>HashIterator.remove</code> yourself and compare with the excerpts in the lesson.</span></span>
</a>

</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.3 · Hợp đồng đối tượng nâng cao</span>
<h2>Một đối tượng có ba lời hứa: "bằng nhau", "băm giống nhau" và "đứng trước/sau nhau" — hứa lệch một lời, collection sẽ im lặng làm mất dữ liệu của bạn</h2>
<p class="lead">Ở PRO192 và Spring Boot bạn đã biết: ghi đè <code>equals</code> thì phải ghi đè <code>hashCode</code>. Bài này đi tiếp ba bước mà phỏng vấn 3–4 năm hay hỏi: <strong>khi nào <code>compareTo</code> và <code>equals</code> "cãi nhau"</strong> (và <code>TreeSet</code> lặng lẽ vứt phần tử), <strong>chuyện gì xảy ra bên trong <code>HashMap</code> khi khoá bị sửa sau khi đã <code>put</code></strong>, <strong>"Java truyền theo giá trị" nghĩa là gì với một tham chiếu</strong>, và <strong>làm sao viết lớp "bất biến" mà thật sự không ai bẻ được</strong> (bản sao phòng thủ, lớp lồng giữ lớp ngoài). Mọi điều đều có chương trình chạy thật và đoạn mã JDK 21 để bạn tự kiểm.</p>

<h3>Học xong bạn làm được gì</h3>
<ul>
<li>Nói đúng <strong>ai quyết định "hai khoá là một"</strong> trong <code>HashMap</code> (băm rồi <code>equals</code>) và trong <code>TreeMap</code> (chỉ <code>compareTo</code>/<code>Comparator</code>, <em>không bao giờ</em> gọi <code>equals</code>), và chứng minh bằng đếm số lần <code>equals</code> được gọi.</li>
<li>Giải thích vì sao <code>BigDecimal</code>, một <code>Comparator</code> chỉ so một trường, hay một comparator "gần bằng thì coi như bằng" làm <code>TreeSet</code> mất phần tử hoặc làm <code>sort</code> ném <code>Comparison method violates its general contract!</code>.</li>
<li><strong>Nhìn thấy tận mắt</strong> nút của <code>HashMap</code> nằm ở ngăn (<em>bucket</em>) nào, mang <code>hash</code> cũ nào, khi khoá đã bị sửa; biết 6 hành vi (get, containsKey, remove, duyệt, put lại, <code>removeIf</code>…) và cách thoát.</li>
<li>Trả lời được câu "Java pass-by-value hay pass-by-reference?" bằng <strong>bytecode</strong> (<code>astore_0</code>) chứ không bằng thuộc lòng.</li>
<li>Viết lớp bất biến <strong>an toàn</strong>: sao chép vào/ra, <em>sao chép trước rồi mới kiểm</em>, tránh <code>clone()</code> trên tham số không <code>final</code>, không để <code>this</code> thoát khỏi constructor.</li>
<li>Giải thích khi nào lớp lồng (<em>inner class</em>) giữ đối tượng ngoài sống mãi (<code>this$0</code>), đo bằng <code>WeakReference</code>, và vì sao JDK dùng <code>static class Node</code> chứ không phải lớp trong.</li>
</ul>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/spring-boot/learn?lessonSlug=sb-1-5-collections">Spring Boot — 1.5 Collections</a> và <a href="/courses/data-structures-and-algorithms/learn?lessonSlug=csd201-ham-bam">CSD201 — 7.2 Hàm băm &amp; giao ước hashCode/equals</a>: giao ước "<code>a.equals(b)</code> thì hash bằng nhau", quên <code>hashCode</code> làm Set giữ bản trùng, và sửa khoá sau khi thêm làm <code>contains</code> trả false. <a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs4-on">PRO192 — CS.4</a> dạy năm luật của <code>equals</code>, sao chép phòng vệ vào/ra, <code>unmodifiableList</code> là view còn <code>List.copyOf</code> là bản sao; <a href="/courses/spring-boot/learn?lessonSlug=sb-1-1-record-var">Spring Boot — 1.1</a> cho thấy record chỉ bất biến nông; bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-1-primitive-wrapper">2.1</a> cho thấy <code>BigDecimal("2.0")</code> khác <code>2.00</code> khi so bằng <code>equals</code>. Bài này <strong>không dạy lại</strong> mấy điều đó: ta xem <em>bên trong</em> <code>HashMap</code> và <code>TreeMap</code>, những ca mà các bài trên chưa chạm (sort ném lỗi hợp đồng, nút "ma" trong bảng băm, thứ tự kiểm-rồi-sao-chép, <code>clone()</code> bị lừa, <code>this</code> thoát constructor, lớp lồng giữ lớp ngoài).</p></div>

<h3>0. Chuẩn bị và chạy thử từng bước</h3>
<p>Máy bạn cần JDK 21 (<code>java -version</code> phải ra 21). Tạo thư mục trống, gõ lại từng chương trình trong bài (mỗi tệp một lớp, <strong>không</strong> <code>public</code> vì tên tệp bắt đầu bằng số), rồi chạy theo thứ tự. Chạy tệp đơn bằng <code>java Ten.java</code> không cần <code>javac</code> (JEP 330, Java 11). Chỉ tệp 03 cần cờ <code>--add-opens</code> vì nó dùng reflection (lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-4-2-reflection-methodhandle">4.2</a> dạy kỹ) để nhìn vào bên trong <code>HashMap</code>.</p>
<pre><code class="language-bash">java 01-compare-equals.java                 # mục 2: compareTo và equals cãi nhau
java 02-so-sanh-gan-bang.java               # mục 2: comparator vi phạm hợp đồng, sort ném lỗi
java --add-opens java.base/java.util=ALL-UNNAMED 03-khoa-doi.java   # mục 3: khoá bị sửa trong HashMap
java 04-pass-by-value.java                  # mục 4: truyền tham số
node 04-pass-by-sharing.js                  # mục 4: so với Node.js
java 05-ban-sao-phong-thu.java              # mục 5: bản sao phòng thủ
java 06-record-nong.java                    # mục 5: record chứa mảng / List
java 07-this-thoat.java                     # mục 5: this thoát constructor
java 08-lop-long.java                       # mục 6: lớp lồng giữ lớp ngoài
java 09-kiem-hop-dong.java                  # phần Thực hành: bộ kiểm hợp đồng</code></pre>
<p>Mọi output trong bài chép nguyên từ lần chạy thật trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi) — máy bạn sẽ khác ở những chỗ phụ thuộc thời gian hay bộ thu gom rác, nhưng các kết luận (đúng/sai, số phần tử, null hay không) phải giống. Tên biến và chuỗi in ra viết không dấu để tránh lỗi mã hoá terminal.</p>

<h3>1. Bức tranh: ba lời hứa, và hai cách "nhận ra cùng một khoá"</h3>
<p>Liên tưởng: <strong>thư viện trường</strong>. Có hai cách tìm một cuốn sách. Cách một (<code>HashMap</code>): thủ thư nhìn <em>mã phiếu</em> để biết đi tới dãy tủ số mấy, rồi ở tủ đó so từng cuốn xem "có đúng là cuốn này không". Cách hai (<code>TreeMap</code>): sách xếp theo thứ tự ABC; thủ thư so "cuốn này đứng trước hay sau cuốn kia" để đi trái hoặc phải, và hễ <em>không cuốn nào đứng trước cuốn nào</em> thì coi là cùng một cuốn. Hai cách dùng <strong>hai lời hứa khác nhau</strong> của đối tượng:</p>
<div class="kv-grid">
<div class="kv"><span class="k"><code>hashCode()</code> (mã băm)</span><span class="v">"số phiếu" để chọn ngăn (<em>bucket</em>); hứa: hai đối tượng <code>equals</code> thì mã băm bằng nhau, và mã băm không đổi khi đối tượng đang làm khoá.</span></div>
<div class="kv"><span class="k"><code>equals()</code> (bằng nhau)</span><span class="v">"đúng cuốn này chứ?"; hứa: phản xạ, đối xứng, bắc cầu, nhất quán, <code>equals(null)</code> là false.</span></div>
<div class="kv"><span class="k"><code>compareTo()</code> / <code>Comparator</code> (so thứ tự)</span><span class="v">"ai đứng trước ai"; hứa: đổi dấu khi đổi chỗ, bắc cầu, và hai đối tượng "bằng nhau" phải so ra cùng kết quả với mọi đối tượng thứ ba.</span></div>
</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">HashMap.put / get</span><span class="lz-t">hashCode → ngăn → equals</span><span class="lz-d">Chọn ngăn bằng <code>hash &amp; (n-1)</code>, rồi trong ngăn so mã băm đã lưu và gọi <code>equals</code>. Không bao giờ gọi <code>compareTo</code> (trừ khi ngăn đã thành cây).</span></div>
<div class="lz-step"><span class="lz-k">TreeMap.put / get</span><span class="lz-t">compareTo → trái/phải</span><span class="lz-d">Đi xuống cây đỏ-đen bằng <code>compareTo</code>/<code>compare</code>; kết quả 0 nghĩa là "đã có khoá này". <strong>Không bao giờ</strong> gọi <code>equals</code> hay <code>hashCode</code>.</span></div>
<div class="lz-step"><span class="lz-k">List.contains / indexOf</span><span class="lz-t">chỉ equals</span><span class="lz-d">Duyệt từng phần tử và gọi <code>equals</code>. Không có mã băm, không có thứ tự.</span></div>
</div>
<p>Hai chú thích cho phần sau. <code>record</code> tự sinh <code>equals</code>/<code>hashCode</code> theo <em>mọi thành phần</em>: so từng thành phần bằng <code>equals</code> của chính thành phần đó (thành phần là mảng thì chỉ so <em>tham chiếu</em>, không so nội dung — đúng cái bẫy ở mục 5.2); <code>record Gia</code> ở mục 2.1 dựa vào điều này. Với lớp thường tự viết, <code>hashCode</code> chuẩn là băm đúng những trường mà <code>equals</code> dùng: <code>return Objects.hash(ten, gia);</code> (<code>java.util.Objects</code>) — hai bên phải khớp từng trường.</p>
<p>Hệ quả quan trọng: <strong>cùng một tập dữ liệu, ba cấu trúc có thể cho ba đáp án khác nhau</strong> nếu đối tượng nói "bằng nhau" theo ba nghĩa khác nhau. Hai mục tiếp theo cho bạn thấy điều đó bằng số.</p>

<h3>2. compareTo nhất quán với equals — và khi nó không nhất quán</h3>
<p>Javadoc của <code>Comparable</code> viết: rất khuyến khích (nhưng không bắt buộc) <code>(x.compareTo(y) == 0) == x.equals(y)</code>. Lớp nào <em>không</em> theo thì gọi là "thứ tự không nhất quán với equals", và Javadoc cảnh báo: tập/bản đồ có thứ tự vẫn chạy đúng <em>theo thứ tự của nó</em>, nhưng <strong>không còn tuân hợp đồng của <code>Set</code>/<code>Map</code></strong> (là hợp đồng nói theo <code>equals</code>). Chính <code>BigDecimal</code> là ví dụ mà JDK tự ghi trong tài liệu của nó (bài 2.1 đã cho thấy <code>2.0</code> khác <code>2.00</code>). Ở đây ta đào sâu cái <em>cơ chế</em> và <em>hậu quả</em>.</p>

<h3>2.1 Chạy thử (1): ba nhà cung cấp, một mức giá</h3>
<p>Tình huống thật: công ty outsourcing nhập bảng giá từ ba nhà cung cấp; cùng một mức 19,9 nhưng mỗi bên gửi một kiểu (<code>"19.90"</code>, <code>"19.9"</code>, <code>"19.900"</code>). Bạn gom vào <code>Set</code> để khử trùng. Gõ <code>01-compare-equals.java</code>:</p>
<pre><code class="language-java">import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

class CompareEquals {
    // Lop dem so lan equals duoc goi (hashCode luon bang nhau de ep HashSet phai goi equals)
    static class Dem {
        static int equalsGoi = 0;
        final int id;
        Dem(int id) { this.id = id; }
        @Override public boolean equals(Object o) { equalsGoi++; return o instanceof Dem d &amp;&amp; d.id == id; }
        @Override public int hashCode() { return 7; }
    }

    record SinhVien(String ma, String ten, double gpa) {}

    // Gia da chuan hoa: equals va compareTo cung mot ngon ngu
    record Gia(BigDecimal v) implements Comparable&lt;Gia&gt; {
        Gia { v = v.setScale(2, RoundingMode.HALF_UP); }
        @Override public int compareTo(Gia o) { return v.compareTo(o.v); }
    }

    public static void main(String[] args) {
        System.out.println("== A. ba nha cung cap bao cung mot gia ==");
        List&lt;BigDecimal&gt; bao = List.of(new BigDecimal("19.90"), new BigDecimal("19.9"), new BigDecimal("19.900"));
        Set&lt;BigDecimal&gt; hs = new HashSet&lt;&gt;(bao);
        Set&lt;BigDecimal&gt; ts = new TreeSet&lt;&gt;(bao);
        System.out.println("HashSet size = " + hs.size() + "   TreeSet size = " + ts.size());
        System.out.println("TreeSet giu lai: " + ts + "  (phan tu DAU TIEN thang, cac phan tu 'bang' sau bi bo)");
        TreeMap&lt;BigDecimal, String&gt; tm = new TreeMap&lt;&gt;();
        tm.put(new BigDecimal("19.90"), "NCC-A");
        String cu = tm.put(new BigDecimal("19.900"), "NCC-B");
        System.out.println("TreeMap sau 2 put: " + tm + "  put thu hai tra ve gia tri cu = " + cu);
        System.out.println("List.contains(19.9) = " + bao.subList(0, 1).contains(new BigDecimal("19.9"))
                + "   TreeSet.contains(19.9) = " + ts.contains(new BigDecimal("19.9")));

        System.out.println("== B. TreeSet khong bao gio goi equals ==");
        Dem.equalsGoi = 0;
        Set&lt;Dem&gt; dh = new HashSet&lt;&gt;();
        for (int i = 0; i &lt; 5; i++) dh.add(new Dem(i));
        System.out.println("HashSet 5 phan tu cung hashCode: equals duoc goi " + Dem.equalsGoi + " lan");
        Comparator&lt;Dem&gt; theoId = (a, b) -&gt; Integer.compare(a.id, b.id);
        Dem.equalsGoi = 0;
        Set&lt;Dem&gt; dt = new TreeSet&lt;&gt;(theoId);
        for (int i = 0; i &lt; 5; i++) dt.add(new Dem(i));
        System.out.println("TreeSet 5 phan tu               : equals duoc goi " + Dem.equalsGoi + " lan");

        System.out.println("== C. comparator chi so mot truong lam mat phan tu ==");
        List&lt;SinhVien&gt; ds = List.of(new SinhVien("SE1", "An", 8.5), new SinhVien("SE2", "Binh", 8.5), new SinhVien("SE3", "Chi", 9.0));
        Set&lt;SinhVien&gt; theoGpa = new TreeSet&lt;&gt;(Comparator.comparingDouble(SinhVien::gpa));
        theoGpa.addAll(ds);
        System.out.println("chi comparingDouble(gpa): " + theoGpa.size() + " nguoi -&gt; " + theoGpa.stream().map(SinhVien::ten).toList());
        Set&lt;SinhVien&gt; du = new TreeSet&lt;&gt;(Comparator.comparingDouble(SinhVien::gpa).thenComparing(SinhVien::ma));
        du.addAll(ds);
        System.out.println("them thenComparing(ma)  : " + du.size() + " nguoi -&gt; " + du.stream().map(SinhVien::ten).toList());

        System.out.println("== D. chuan hoa o bien gioi: record Gia ==");
        Set&lt;Gia&gt; gh = new HashSet&lt;&gt;(), gt = new TreeSet&lt;&gt;();
        for (String s : new String[] {"19.90", "19.9", "19.900"}) { gh.add(new Gia(new BigDecimal(s))); gt.add(new Gia(new BigDecimal(s))); }
        System.out.println("HashSet&lt;Gia&gt; = " + gh.size() + "   TreeSet&lt;Gia&gt; = " + gt.size() + "   (equals va compareTo da dong y)");
        System.out.println(new Gia(new BigDecimal("19.9")).equals(new Gia(new BigDecimal("19.900"))));
    }
}</code></pre>
<p>Chạy <code>java 01-compare-equals.java</code>:</p>
<div class="out">== A. ba nha cung cap bao cung mot gia ==
HashSet size = 3   TreeSet size = 1
TreeSet giu lai: [19.90]  (phan tu DAU TIEN thang, cac phan tu 'bang' sau bi bo)
TreeMap sau 2 put: {19.90=NCC-B}  put thu hai tra ve gia tri cu = NCC-A
List.contains(19.9) = false   TreeSet.contains(19.9) = true
== B. TreeSet khong bao gio goi equals ==
HashSet 5 phan tu cung hashCode: equals duoc goi 10 lan
TreeSet 5 phan tu               : equals duoc goi 0 lan
== C. comparator chi so mot truong lam mat phan tu ==
chi comparingDouble(gpa): 2 nguoi -&gt; [An, Chi]
them thenComparing(ma)  : 3 nguoi -&gt; [An, Binh, Chi]
== D. chuan hoa o bien gioi: record Gia ==
HashSet&lt;Gia&gt; = 1   TreeSet&lt;Gia&gt; = 1   (equals va compareTo da dong y)
true</div>
<ul>
<li><strong>A.</strong> <code>HashSet</code> giữ 3 phần tử (<code>equals</code> coi scale khác nhau là khác nhau), <code>TreeSet</code> giữ 1. Phần tử <em>đầu tiên</em> vào thì ở lại; những phần tử "bằng" sau đó bị bỏ. Với <code>TreeMap</code>, lần <code>put</code> thứ hai <strong>thay giá trị</strong> (<code>NCC-A</code> → <code>NCC-B</code>) nhưng <strong>giữ khoá cũ</strong> <code>19.90</code>. Còn <code>List.contains</code> (dùng <code>equals</code>) trả false cho <code>19.9</code> trong khi <code>TreeSet.contains</code> trả true: <em>cùng một câu hỏi, hai đáp án</em>.</li>
<li><strong>B.</strong> Năm đối tượng cùng <code>hashCode</code> vào <code>HashSet</code> làm <code>equals</code> chạy <strong>10 lần</strong> (0+1+2+3+4: mỗi phần tử mới so với mọi phần tử đã có trong ngăn). Cùng năm đối tượng vào <code>TreeSet</code>: <strong>0 lần</strong>. <code>TreeSet</code> không biết <code>equals</code> là gì.</li>
<li><strong>C.</strong> Comparator chỉ so một trường (<code>gpa</code>) làm hai sinh viên khác nhau (cùng 8,5) thành "một người": mất <code>Binh</code>. Thêm <code>thenComparing(ma)</code> (một khoá duy nhất) thì đủ 3 người. Đây là lỗi phổ biến nhất ngoài đời: sắp xếp theo điểm rồi dùng luôn <code>TreeSet</code> để "khử trùng".</li>
<li><strong>D.</strong> Cách sửa gốc: <strong>chuẩn hoá ở biên giới</strong>. Record <code>Gia</code> ép <code>scale</code> về 2 ngay trong constructor chính tắc, nên <code>equals</code> (record so từng thành phần) và <code>compareTo</code> cùng nói một ngôn ngữ: cả hai tập đều 1 phần tử.</li>
</ul>

<h3>2.2 Bên trong JDK: <code>TreeMap.put</code> không có chỗ nào gọi equals</h3>
<p>Trích từ <code>TreeMap.java</code> (JDK 21), hàm <code>put(K, V, boolean)</code>:</p>
<pre><code class="language-java">    private V put(K key, V value, boolean replaceOld) {
        Entry&lt;K,V&gt; t = root;
        if (t == null) {
            addEntryToEmptyMap(key, value);
            return null;
        }
        int cmp;
        Entry&lt;K,V&gt; parent;
        // split comparator and comparable paths
        Comparator&lt;? super K&gt; cpr = comparator;
        if (cpr != null) {
            do {
                parent = t;
                cmp = cpr.compare(key, t.key);
                if (cmp &lt; 0)
                    t = t.left;
                else if (cmp &gt; 0)
                    t = t.right;
                else {
                    V oldValue = t.value;
                    if (replaceOld || oldValue == null) {
                        t.value = value;
                    }
                    return oldValue;
                }
            } while (t != null);</code></pre>
<p>Đọc kỹ: <code>cmp = cpr.compare(key, t.key)</code>; <code>cmp &lt; 0</code> đi trái, <code>&gt; 0</code> đi phải, <code>== 0</code> thì <strong>ghi đè giá trị của nút cũ</strong> (<code>t.value = value</code>) và trả giá trị cũ — khoá của nút <em>không bị thay</em>. Đó chính là hành vi bạn thấy ở dòng "TreeMap sau 2 put". Hàm <code>compare</code> chọn giữa hai nguồn (<code>TreeMap.java</code> dòng 1603):</p>
<pre><code class="language-java">    final int compare(Object k1, Object k2) {
        return comparator==null ? ((Comparable&lt;? super K&gt;)k1).compareTo((K)k2)
            : comparator.compare((K)k1, (K)k2);
    }</code></pre>
<p>Còn <code>BigDecimal</code> tự nói về mình trong chính mã nguồn (<code>BigDecimal.java</code>, chú thích <code>@apiNote</code> ở đầu lớp):</p>
<pre><code class="language-java"> * @apiNote Care should be exercised if {@code BigDecimal} objects are
 * used as keys in a {@link java.util.SortedMap SortedMap} or elements
 * in a {@link java.util.SortedSet SortedSet} since {@code
 * BigDecimal}'s &lt;i&gt;{@linkplain compareTo(BigDecimal) natural
 * ordering}&lt;/i&gt; is &lt;em&gt;inconsistent with equals&lt;/em&gt;.  See {@link
 * Comparable}, {@link java.util.SortedMap} or {@link
 * java.util.SortedSet} for more information.</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng <code>TreeSet</code> để "khử trùng" với comparator không phải khoá duy nhất.</strong> Nó <em>không báo lỗi</em>, chỉ lặng lẽ vứt phần tử. Quy tắc: comparator của <code>TreeSet</code>/<code>TreeMap</code> phải kết thúc bằng một khoá <strong>duy nhất</strong> (<code>thenComparing(ma)</code>), hoặc đối tượng phải được chuẩn hoá để <code>equals</code> và <code>compareTo</code> đồng ý (record <code>Gia</code>). Cần khử trùng theo một trường mà vẫn giữ mọi thứ? Dùng <code>Map</code> nhóm theo trường, đừng dùng <code>TreeSet</code>.</p></div>

<h3>2.3 Chạy thử (2): comparator "gần bằng thì coi như bằng"</h3>
<p>Một ý tưởng nghe hợp lý: giá chênh nhau dưới 10 thì coi như bằng nhau (dung sai). Nó <strong>không bắc cầu</strong>: 100 ≈ 108 và 108 ≈ 116, nhưng 100 &lt; 116. Hợp đồng của <code>Comparator</code> đòi: nếu <code>compare(x, y) == 0</code> thì <code>compare(x, z)</code> và <code>compare(y, z)</code> phải cùng dấu với mọi <code>z</code>. Gõ <code>02-so-sanh-gan-bang.java</code>:</p>
<pre><code class="language-java">import java.util.*;

class SoSanhGanBang {
    // "gan bang thi coi nhu bang" (dung sai 10): nghe hop ly nhung KHONG bac cau
    static final Comparator&lt;Integer&gt; DUNG_SAI = (a, b) -&gt; Math.abs(a - b) &lt;= 10 ? 0 : Integer.compare(a, b);

    public static void main(String[] args) {
        System.out.println("== 1. bac cau bi vo ==");
        System.out.println("compare(100,108) = " + DUNG_SAI.compare(100, 108));
        System.out.println("compare(108,116) = " + DUNG_SAI.compare(108, 116));
        System.out.println("compare(100,116) = " + DUNG_SAI.compare(100, 116) + "   &lt;- 100 ~ 108 ~ 116 nhung 100 &lt; 116");

        System.out.println("== 2. TreeSet voi comparator do ==");
        TreeSet&lt;Integer&gt; ts = new TreeSet&lt;&gt;(DUNG_SAI);
        for (int x : new int[] {100, 116, 108}) ts.add(x);
        System.out.println("them 100,116,108 -&gt; " + ts + "  contains(108) = " + ts.contains(108) + "   contains(116) = " + ts.contains(116));
        TreeSet&lt;Integer&gt; ts2 = new TreeSet&lt;&gt;(DUNG_SAI);
        for (int x : new int[] {108, 100, 116}) ts2.add(x);
        System.out.println("them 108,100,116 -&gt; " + ts2 + "   (cung 3 so, doi thu tu them -&gt; ket qua khac)");

        System.out.println("== 3. sort danh sach dai: 1000 so ngau nhien trong [0,100), 20 hat giong ==");
        int loi = 0; String thongBao = null; String khung = null;
        for (int seed = 0; seed &lt; 20; seed++) {
            Random r = new Random(seed);
            List&lt;Integer&gt; dai = new ArrayList&lt;&gt;();
            for (int i = 0; i &lt; 1000; i++) dai.add(r.nextInt(100));
            try {
                dai.sort(DUNG_SAI);
            } catch (IllegalArgumentException e) {
                loi++; thongBao = e.getClass().getSimpleName() + ": " + e.getMessage();
                khung = e.getStackTrace()[0] + "  &lt;- khung tren cung cua stack trace";
            }
        }
        System.out.println("so lan sort nem loi: " + loi + "/20");
        System.out.println(thongBao);
        System.out.println(khung);
        List&lt;Integer&gt; ngan = new ArrayList&lt;&gt;(List.of(100, 116, 108));
        ngan.sort(DUNG_SAI);
        System.out.println("sort 3 phan tu (duoi 32) -&gt; " + ngan + "  (khong bao loi, ket qua van vo nghia)");
    }
}</code></pre>
<p>Chạy <code>java 02-so-sanh-gan-bang.java</code>:</p>
<div class="out">== 1. bac cau bi vo ==
compare(100,108) = 0
compare(108,116) = 0
compare(100,116) = -1   &lt;- 100 ~ 108 ~ 116 nhung 100 &lt; 116
== 2. TreeSet voi comparator do ==
them 100,116,108 -&gt; [100, 116]  contains(108) = true   contains(116) = true
them 108,100,116 -&gt; [108]   (cung 3 so, doi thu tu them -&gt; ket qua khac)
== 3. sort danh sach dai: 1000 so ngau nhien trong [0,100), 20 hat giong ==
so lan sort nem loi: 20/20
IllegalArgumentException: Comparison method violates its general contract!
java.base/java.util.TimSort.mergeHi(TimSort.java:903)  &lt;- khung tren cung cua stack trace
sort 3 phan tu (duoi 32) -&gt; [100, 116, 108]  (khong bao loi, ket qua van vo nghia)</div>
<ul>
<li><strong>Mục 1:</strong> chính ba lệnh <code>compare</code> chứng minh vi phạm: <code>100 ~ 108</code>, <code>108 ~ 116</code> mà <code>100 &lt; 116</code>.</li>
<li><strong>Mục 2:</strong> với <code>TreeSet</code>, <strong>cùng ba số, đổi thứ tự thêm → kết quả khác</strong> (<code>[100, 116]</code> so với <code>[108]</code>). Kết quả phụ thuộc thứ tự là dấu hiệu chắc chắn của comparator hỏng.</li>
<li><strong>Mục 3:</strong> 1000 số ngẫu nhiên, 20 hạt giống khác nhau: <code>sort</code> ném <code>IllegalArgumentException: Comparison method violates its general contract!</code> cả 20/20 lần; khung trên cùng của stack trace nằm trong <code>java.util.TimSort.mergeHi</code> — thuật toán sắp xếp phát hiện ra mâu thuẫn khi trộn hai đoạn. Danh sách ngắn (3 phần tử) <strong>không báo lỗi gì</strong> mà vẫn ra thứ tự vô nghĩa: JDK chỉ <em>có thể</em> phát hiện, không <em>cam kết</em> phát hiện. Đây là lý do lỗi này hay "chỉ xảy ra ở production" khi dữ liệu đủ dài.</li>
</ul>
<div class="note-ct"><p><strong>Chuyện có thật (Java 7).</strong> Từ Java 7, <code>Arrays.sort</code> và <code>Collections.sort</code> cho đối tượng chuyển sang thuật toán TimSort, và ghi chú phát hành của Java 7 nói rõ thuật toán mới có thể ném <code>IllegalArgumentException</code> khi phát hiện comparator vi phạm hợp đồng. Sau khi nâng cấp từ Java 6, nhiều ứng dụng bắt đầu gặp <code>Comparison method violates its general contract!</code> ở production: comparator hỏng đã có từ trước, nhưng bản sắp xếp cũ chạy "im lặng" và chỉ cho ra thứ tự sai. (Bài chỉ khẳng định điều kiểm được qua release notes của Java 7, không nêu tên một ứng dụng cụ thể.)</p>
<p><strong>Góc kẻ xấu.</strong> Nếu giá trị đi vào comparator đến từ người dùng (số thực <code>NaN</code>, dung sai, khoá tuỳ ý), kẻ tấn công có thể cố tình gửi dữ liệu làm <code>sort</code> ném lỗi (request nào cũng 500) hoặc đẩy bản ghi của họ lên đầu danh sách nhờ thứ tự vô nghĩa. Phòng: comparator toàn phần và bắc cầu (<code>Double.compare</code>, làm tròn khoá trước) và kiểm đầu vào ở biên giới.</p></div>
<div class="callout warn"><p>Ba cách vi phạm hợp đồng <code>Comparator</code> hay gặp trong mã thật: <strong>(1)</strong> dung sai như trên; <strong>(2)</strong> so <code>double</code> bằng <code>-</code> hay ép <code>(int)</code> (bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-1-primitive-wrapper">2.1</a> đã cho thấy comparator trừ tràn số); <strong>(3)</strong> so có điều kiện <code>null</code> không nhất quán ("null thì coi bằng mọi thứ"). Cách đúng: <code>Comparator.comparing(...)</code>, <code>Comparator.nullsFirst(...)</code>, <code>Integer.compare</code>, và nếu cần dung sai thì <strong>làm tròn khoá trước</strong> (chia giỏ: <code>x / 10</code>) rồi mới so — làm tròn là một hàm, nên bắc cầu tự nhiên.</p></div>

<h3>3. Khoá bị sửa sau khi vào HashMap: nút "ma" trong bảng băm</h3>
<p>Liên tưởng: <strong>gửi cặp ở tủ đồ</strong> theo <em>tên ghi trên phiếu</em>. Bạn gửi cặp lúc phiếu ghi "role=admin", tủ xếp cặp vào ngăn (<em>bucket</em>) tính từ chữ đó. Rồi bạn tự sửa phiếu thành "role=admin, active=true". Quay lại lấy, thủ thư tính ngăn từ <em>phiếu mới</em> — đi tới ngăn khác. Cặp vẫn nằm ở ngăn cũ, <strong>nhưng không ai tìm tới đó nữa</strong>. Ở sb-1-5 bạn đã thấy kết quả "contains = false, size = 1". Giờ ta <em>mở tủ ra xem</em>.</p>
<p>Javadoc của <code>Map</code> nói thẳng: nếu giá trị của một khoá đổi theo cách ảnh hưởng tới <code>equals</code> khi nó đang là khoá, thì <strong>hành vi của map là "không được đặc tả"</strong> — tức là bạn không được hứa gì về nó. Phần dưới cho thấy hành vi thực tế của JDK 21.</p>

<h3>3.1 Bên trong JDK: nút lưu sẵn <code>hash</code>, và <code>getNode</code> tin vào nó</h3>
<p>Mỗi nút của <code>HashMap</code> lưu <strong>mã băm đã trộn tại lúc <code>put</code></strong> (trường <code>final int hash</code>), không tính lại. Và khi tra, <code>getNode</code> so <code>first.hash == hash</code> <em>trước</em> khi gọi <code>equals</code> (<code>HashMap.java</code>, <code>Node</code> dòng 281–285, <code>getNode</code> dòng 573–590):</p>
<pre><code class="language-java">    static class Node&lt;K,V&gt; implements Map.Entry&lt;K,V&gt; {
        final int hash;
        final K key;
        V value;
        Node&lt;K,V&gt; next;
…
    final Node&lt;K,V&gt; getNode(Object key) {
        Node&lt;K,V&gt;[] tab; Node&lt;K,V&gt; first, e; int n, hash; K k;
        if ((tab = table) != null &amp;&amp; (n = tab.length) &gt; 0 &amp;&amp;
            (first = tab[(n - 1) &amp; (hash = hash(key))]) != null) {
            if (first.hash == hash &amp;&amp; // always check first node
                ((k = first.key) == key || (key != null &amp;&amp; key.equals(k))))
                return first;
            if ((e = first.next) != null) {
                if (first instanceof TreeNode)
                    return ((TreeNode&lt;K,V&gt;)first).getTreeNode(hash, key);
                do {
                    if (e.hash == hash &amp;&amp;
                        ((k = e.key) == key || (key != null &amp;&amp; key.equals(k))))
                        return e;
                } while ((e = e.next) != null);
            }
        }
        return null;</code></pre>
<p>Hệ quả: tra cứu cần <strong>cả hai</strong> điều kiện — (1) tính ra đúng ngăn từ hash <em>hiện tại</em> của khoá, và (2) hash hiện tại bằng hash <em>đã lưu</em>. Khoá bị sửa làm hỏng ít nhất một trong hai.</p>

<h3>3.2 Chạy thử (3): mở tủ ra xem</h3>
<p>Khoá là <code>ArrayList&lt;String&gt;</code> — bộ lọc truy vấn của một cache kết quả (tình huống hay gặp khi bạn tự viết cache cho một dịch vụ Spring Boot chạy trong Docker). <code>ArrayList.hashCode</code> tính từ <em>nội dung</em>, nên thêm phần tử là đổi mã băm. Chương trình dùng reflection đọc mảng <code>table</code> và từng <code>Node</code> để in ngăn và <code>hash</code> đã lưu (hàm <code>soi</code>). Gõ <code>03-khoa-doi.java</code> rồi chạy với <code>--add-opens</code>:</p>
<p>Chương trình khá dày nên đọc theo sáu phần (mỗi phần in một dòng tiêu đề <code>== n. … ==</code>). Ba hàm phụ ở đầu: <code>bang</code> lấy mảng <code>table</code> bằng reflection, <code>spread</code> chép đúng bước trộn bit của <code>HashMap.hash()</code>, <code>soi</code> in từng nút. Mỗi phần chứng minh một điều:</p>
<ol>
<li><strong>Phần 1:</strong> sửa khoá sau <code>put</code> làm <code>get</code>, <code>containsKey</code>, <code>remove</code> trượt, dù nút vẫn nằm trong bảng.</li>
<li><strong>Phần 2:</strong> sửa ngược lại thì tìm lại được — vì hash hiện tại lại khớp hash đã lưu.</li>
<li><strong>Phần 3:</strong> nút nằm đúng ngăn mà hash khác hash đã lưu vẫn trượt — so hash là điều kiện thứ hai.</li>
<li><strong>Phần 4:</strong> <code>put</code> lại với khoá đã đổi tạo nút thứ hai.</li>
<li><strong>Phần 5:</strong> <code>Iterator.remove</code>/<code>removeIf</code> gỡ được nút ma nhờ dùng hash đã lưu.</li>
<li><strong>Phần 6:</strong> khối riêng về <code>TreeSet</code> với lớp cục bộ <code>Mon</code> (khai báo ngay trong <code>main</code> cho gọn): cùng bệnh nhưng ở cây, không phải bảng băm. Có thể đọc sau khi xong năm phần đầu.</li>
</ol>
<pre><code class="language-java">import java.lang.reflect.Field;
import java.util.*;

class KhoaDoi {
    // ---- nhin vao HashMap bang reflection (can --add-opens java.base/java.util=ALL-UNNAMED) ----
    static Object[] bang(HashMap&lt;?, ?&gt; m) throws Exception {
        Field f = HashMap.class.getDeclaredField("table");
        f.setAccessible(true);
        return (Object[]) f.get(m);
    }
    static int spread(Object key) { int h = key.hashCode(); return h ^ (h &gt;&gt;&gt; 16); }   // y het HashMap.hash()

    // in vi tri that cua moi nut: ngan so may, hash da LUU trong nut
    static void soi(String nhan, HashMap&lt;?, ?&gt; m) throws Exception {
        Object[] t = bang(m);
        Class&lt;?&gt; nodeCls = Class.forName("java.util.HashMap$Node");
        Field fh = nodeCls.getDeclaredField("hash"), fk = nodeCls.getDeclaredField("key"), fn = nodeCls.getDeclaredField("next");
        fh.setAccessible(true); fk.setAccessible(true); fn.setAccessible(true);
        for (int i = 0; i &lt; t.length; i++)
            for (Object e = t[i]; e != null; e = fn.get(e))
                System.out.println(nhan + ": nut nam o ngan " + i + ", hash luu trong nut = " + fh.get(e)
                        + ", khoa luc nay = " + fk.get(e));
    }

    public static void main(String[] args) throws Exception {
        System.out.println("== 1. khoa la ArrayList bo loc, bi them phan tu sau khi put ==");
        HashMap&lt;List&lt;String&gt;, String&gt; cache = new HashMap&lt;&gt;();
        List&lt;String&gt; bo = new ArrayList&lt;&gt;(List.of("role=admin"));
        cache.put(bo, "ket-qua-123");
        soi("truoc", cache);
        System.out.println("get(bo) = " + cache.get(bo));
        bo.add("active=true");                                   // &lt;- sua khoa DANG nam trong map
        soi("sau  ", cache);
        System.out.println("hash cu = " + spread(List.of("role=admin")) + ", hash moi cua khoa = " + spread(bo)
                + " -&gt; ngan moi (n=16) = " + (spread(bo) &amp; 15));
        System.out.println("get(chinh bo)            = " + cache.get(bo));
        System.out.println("containsKey(chinh bo)    = " + cache.containsKey(bo));
        System.out.println("get(list noi dung moi)   = " + cache.get(new ArrayList&lt;&gt;(List.of("role=admin", "active=true"))));
        System.out.println("get(list noi dung cu)    = " + cache.get(new ArrayList&lt;&gt;(List.of("role=admin"))));
        System.out.println("remove(chinh bo)         = " + cache.remove(bo) + ", size = " + cache.size());
        System.out.println("duyet map van thay nut   = " + cache);

        System.out.println("== 2. sua tro lai thi tim lai duoc ==");
        bo.remove("active=true");
        System.out.println("get(bo) = " + cache.get(bo));

        System.out.println("== 3. hash moi roi cung ngan van khong tim thay ==");
        bo.add("active=true");
        int ngan = spread(List.of("role=admin")) &amp; 15;
        for (int i = 0; i &lt; 1000; i++) {
            bo.set(1, "x" + i);
            if ((spread(bo) &amp; 15) == ngan &amp;&amp; spread(bo) != spread(List.of("role=admin"))) {
                System.out.println("tim thay noi dung " + bo + " co ngan = " + (spread(bo) &amp; 15) + " (cung ngan " + ngan + "), hash khac hash luu");
                break;
            }
        }
        System.out.println("get(bo) = " + cache.get(bo) + "   &lt;- nut nam dung ngan, nhung getNode so e.hash == hash truoc nen bo qua");

        System.out.println("== 4. put lai cung doi tuong -&gt; hai nut ==");
        cache.put(bo, "ket-qua-456");
        System.out.println("size = " + cache.size() + ", get(bo) = " + cache.get(bo));
        soi("sau put", cache);

        System.out.println("== 5. loi thoat: Iterator.remove dung hash DA LUU ==");
        boolean xoa = cache.keySet().removeIf(k -&gt; k == bo);
        System.out.println("removeIf(k == bo) = " + xoa + ", size = " + cache.size());

        System.out.println("== 6. TreeSet voi phan tu doi gia tri dung de so sanh ==");
        class Mon { String ten; int gia; Mon(String t, int g) { ten = t; gia = g; } public String toString() { return ten + ":" + gia; } }
        TreeSet&lt;Mon&gt; menu = new TreeSet&lt;&gt;(Comparator.comparingInt((Mon m) -&gt; m.gia));
        Mon pho = new Mon("pho", 50), com = new Mon("com", 40), bun = new Mon("bun", 60);
        menu.add(pho); menu.add(com); menu.add(bun);
        System.out.println("menu = " + menu + "  contains(bun) = " + menu.contains(bun));
        bun.gia = 10;                                           // bun re nhat nhung van nam o nhanh phai
        System.out.println("sau khi bun.gia = 10: menu = " + menu + "  contains(bun) = " + menu.contains(bun)
                + ", first() = " + menu.first() + ", remove(bun) = " + menu.remove(bun));
        System.out.println("contains(pho) = " + menu.contains(pho) + ", contains(com) = " + menu.contains(com));
    }
}</code></pre>
<div class="out">== 1. khoa la ArrayList bo loc, bi them phan tu sau khi put ==
truoc: nut nam o ngan 5, hash luu trong nut = 835862677, khoa luc nay = [role=admin]
get(bo) = ket-qua-123
sau  : nut nam o ngan 5, hash luu trong nut = 835862677, khoa luc nay = [role=admin, active=true]
hash cu = 835862677, hash moi cua khoa = -940409748 -&gt; ngan moi (n=16) = 12
get(chinh bo)            = null
containsKey(chinh bo)    = false
get(list noi dung moi)   = null
get(list noi dung cu)    = null
remove(chinh bo)         = null, size = 1
duyet map van thay nut   = {[role=admin, active=true]=ket-qua-123}
== 2. sua tro lai thi tim lai duoc ==
get(bo) = ket-qua-123
== 3. hash moi roi cung ngan van khong tim thay ==
tim thay noi dung [role=admin, x18] co ngan = 5 (cung ngan 5), hash khac hash luu
get(bo) = null   &lt;- nut nam dung ngan, nhung getNode so e.hash == hash truoc nen bo qua
== 4. put lai cung doi tuong -&gt; hai nut ==
size = 2, get(bo) = ket-qua-456
sau put: nut nam o ngan 5, hash luu trong nut = 835862677, khoa luc nay = [role=admin, x18]
sau put: nut nam o ngan 5, hash luu trong nut = 142444613, khoa luc nay = [role=admin, x18]
== 5. loi thoat: Iterator.remove dung hash DA LUU ==
removeIf(k == bo) = true, size = 0
== 6. TreeSet voi phan tu doi gia tri dung de so sanh ==
menu = [com:40, pho:50, bun:60]  contains(bun) = true
sau khi bun.gia = 10: menu = [com:40, pho:50, bun:10]  contains(bun) = false, first() = com:40, remove(bun) = false
contains(pho) = true, contains(com) = true</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · put</span><span class="lz-t">hash 835862677 → ngăn 5</span><span class="lz-d">Nút ghi lại <code>hash</code> = 835862677 và khoá = tham chiếu tới <code>bo</code>. Tra cứu bình thường ra <code>ket-qua-123</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · sửa khoá</span><span class="lz-t">bo.add("active=true")</span><span class="lz-d">Cùng một đối tượng (<em>không</em> ai đụng tới map) nhưng <code>hashCode()</code> giờ là −940409748 → ngăn 12. Nút vẫn ở ngăn 5 với hash cũ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · get / remove</span><span class="lz-t">đi tới ngăn 12 → rỗng</span><span class="lz-d"><code>get</code>, <code>containsKey</code>, <code>remove</code> đều tính ngăn từ hash mới, tìm không thấy, trả <code>null</code>/<code>false</code>/<code>null</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · nhưng…</span><span class="lz-t">size = 1, duyệt vẫn thấy</span><span class="lz-d">Nút vẫn nằm trong bảng: <code>size()</code> vẫn 1, <code>toString</code>/for-each vẫn in ra. Nó là một <strong>nút ma</strong>: có mặt nhưng không với tới bằng khoá.</span></div>
</div>
<ul>
<li><strong>Mục 1:</strong> cả <em>bốn</em> cách tìm đều hỏng — kể cả tra bằng <em>chính đối tượng khoá</em>, kể cả bằng list có nội dung mới <em>hoặc</em> nội dung cũ (nội dung cũ có hash cũ → đúng ngăn 5, nhưng <code>equals</code> với khoá hiện tại <code>[role=admin, active=true]</code> sai). Không có cách nào "đúng" để hỏi.</li>
<li><strong>Mục 2:</strong> <em>sửa ngược lại</em> nội dung như cũ thì tìm lại được (hash trùng hash đã lưu).</li>
<li><strong>Mục 3:</strong> cố tình tìm nội dung mới mà <em>rơi cùng ngăn 5</em> (<code>[role=admin, x18]</code>) vẫn <strong>không</strong> tìm thấy: nút nằm đúng ngăn nhưng <code>e.hash == hash</code> sai nên <code>getNode</code> bỏ qua nó — chính dòng <code>first.hash == hash</code> ở trích mã trên.</li>
<li><strong>Mục 4:</strong> <code>put</code> lại với khoá đã đổi không ghi đè nút cũ (không tìm thấy nút để ghi đè) mà tạo <strong>nút thứ hai cùng ngăn 5</strong>, <code>size = 2</code>, và <em>hai nút đều trỏ tới cùng một đối tượng khoá</em>. Map giờ chứa "một khoá hai lần".</li>
<li><strong>Mục 5:</strong> lối thoát: <code>keySet().removeIf(...)</code>, <code>entrySet().removeIf(...)</code> hay <code>Iterator.remove()</code> xoá được cả hai nút. Vì sao? <code>HashIterator.remove</code> gọi <code>removeNode(p.hash, p.key, …)</code> với <strong>hash đã lưu trong nút</strong> <code>p.hash</code> (<code>HashMap.java</code> dòng 1614–1623), không tính lại từ khoá.</li>
<li><strong>Mục 6:</strong> <code>TreeSet</code> cũng hỏng, theo cách khác: đổi <code>bun.gia</code> từ 60 xuống 10, nhưng nút vẫn nằm nhánh phải. <code>contains(bun)</code> đi từ gốc, so 10 với 50, rẽ trái, không thấy; <code>first()</code> vẫn trả <code>com:40</code> dù <code>bun:10</code> nhỏ hơn. Các phần tử khác (<code>pho</code>, <code>com</code>) vẫn tìm được. Cây đã "sai thứ tự" mà không ai biết.</li>
</ul>
<p><strong>Nếu… thì sao?</strong> Nếu cache sống một tháng và có đoạn mã sửa khoá sau khi lưu, mỗi lần như vậy để lại một nút ma <em>không ai xoá được bằng khoá</em>: heap tăng dần, <code>size()</code> tăng, mà <code>get</code> luôn trượt (miss) nên đồng hồ "tỉ lệ trúng cache" tụt. Triệu chứng giống rò bộ nhớ (xem bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">12.4</a> về heap dump) và rất khó dò vì mọi thứ "trông bình thường" khi chạy test nhỏ.</p>
<p><strong>Góc kẻ xấu.</strong> Khoá của <code>Map</code>/<code>Set</code> hay đến từ input người dùng: một bean/DTO do client gửi (JSON được gán vào đối tượng sửa được) rồi nằm trong cache, whitelist hoặc blacklist. Nếu đối tượng đó còn bị sửa sau khi đã <code>put</code>, nút nằm lại ở ngăn cũ. Ví dụ: kẻ xấu bị đưa vào <code>blacklist</code> (một <code>Set</code>) rồi sửa chính đối tượng của mình mà họ còn giữ tham chiếu — <code>blacklist.contains(...)</code> trả false, kiểm tra quyền tra theo khoá cho họ qua, trong khi nút ma vẫn nằm trong bộ nhớ. Phòng: khoá bất biến (<code>record</code> chứa kiểu bất biến, chuỗi) và <strong>chép khi put</strong> (<code>new Key(List.copyOf(filters))</code>) để người gọi không giữ được tham chiếu tới khoá.</p>
<div class="callout ok"><p><strong>So với Node.js.</strong> <code>Map</code> của JavaScript so khoá <em>theo danh tính</em> (địa chỉ), không theo nội dung. Nên sửa mảng khoá <em>không</em> làm mất nút (dòng <code>Map.get(bo) sau khi sua khoa</code> bên dưới vẫn ra kết quả), nhưng đổi lại <em>không</em> bao giờ tra được bằng "mảng khác có nội dung giống" (<code>undefined</code>). Java chọn ngược lại — so theo nội dung — nên bạn phải giữ nội dung đứng yên.</p></div>
<div class="out">Map.get(bo) sau khi sua khoa = ket-qua-123
Map.get(mang noi dung giong) = undefined</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "tôi chỉ sửa một trường không dính tới <code>equals</code>, vậy an toàn."</strong> Đúng nếu trường đó thật sự không nằm trong <code>equals</code>/<code>hashCode</code>. Nhưng với <code>List</code>, <code>Set</code>, <code>record</code>, <code>@Data</code> của Lombok, entity JPA: <em>mọi</em> trường đều tham gia. Quy tắc an toàn: <strong>khoá của Map/Set là kiểu bất biến</strong> (<code>String</code>, <code>Long</code>, <code>record</code> chứa kiểu bất biến, <code>List.copyOf(...)</code>). Phải dùng đối tượng sửa được làm khoá? Chép ngay khi <code>put</code> (<code>new ArrayList&lt;&gt;(bo)</code>) hoặc: xoá → sửa → thêm lại (đúng thứ tự đó).</p></div>

<h3>4. Pass-by-value của tham chiếu</h3>
<p>Câu hỏi phỏng vấn kinh điển: "Java truyền tham số theo giá trị hay theo tham chiếu?" Đáp án đúng: <strong>luôn theo giá trị</strong>. Với kiểu đối tượng, <em>giá trị</em> được truyền là <strong>bản sao của tham chiếu</strong> (địa chỉ). Liên tưởng: <strong>photo địa chỉ nhà</strong>. Đưa cho thợ một tờ giấy ghi địa chỉ nhà bạn: thợ có thể tới <em>sửa nhà</em> (đối tượng thay đổi, bạn thấy), nhưng nếu thợ xé tờ giấy của mình và viết địa chỉ khác, <em>tờ giấy của bạn không đổi</em>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">khung của <code>main</code></span><span class="lz-v">biến cục bộ <code>h</code> = địa chỉ <code>0x…A</code> (trỏ tới <code>Hop(3)</code> trên heap)</span></div>
<div class="lz-layer"><span class="lz-k">khung của <code>doiHop</code></span><span class="lz-v">tham số <code>h</code> = <em>bản sao</em> địa chỉ <code>0x…A</code> (cũng trỏ tới <code>Hop(3)</code>). Lệnh <code>h = new Hop(-1)</code> chỉ đổi bản sao này sang <code>0x…B</code>.</span></div>
<div class="lz-layer"><span class="lz-k">heap</span><span class="lz-v"><code>Hop(3)</code> ở <code>0x…A</code> không bị đụng tới; <code>Hop(-1)</code> mới ở <code>0x…B</code> không ai giữ sau khi hàm kết thúc.</span></div>
</div>
<p>Gõ <code>04-pass-by-value.java</code> và chạy:</p>
<pre><code class="language-java">import java.util.Arrays;

class PassByValue {
    static class Hop { int soBi; Hop(int n) { soBi = n; } public String toString() { return "Hop(" + soBi + ")"; } }

    static void tang(int x) { x = x + 1; }

    static void doiRuot(Hop h) { h.soBi = 99; }                    // lan theo dia chi, sua DOI TUONG

    static void doiHop(Hop h) { h = new Hop(-1); }                 // chi sua BAN SAO cua tham chieu

    static void doiHopVaCheck(Hop h, Hop goc) {
        System.out.println("  trong ham, truoc khi gan: h == goc ? " + (h == goc));
        h = new Hop(-1);
        System.out.println("  trong ham, sau khi gan : h == goc ? " + (h == goc));
    }

    static void swap(Hop a, Hop b) { Hop t = a; a = b; b = t; }

    static void nhanDoi(int[] m) { for (int i = 0; i &lt; m.length; i++) m[i] *= 2; }

    static void thayMang(int[] m) { m = new int[] {7, 7, 7}; }

    static void themChu(StringBuilder sb) { sb.append("!"); }
    static void thayChu(StringBuilder sb) { sb = new StringBuilder("moi"); }
    static void noiChuoi(String s) { s = s + "!"; }

    public static void main(String[] args) {
        int n = 5; tang(n);
        System.out.println("primitive: n = " + n);

        Hop h = new Hop(3);
        doiRuot(h);
        System.out.println("doiRuot : " + h);
        h = new Hop(3);
        doiHop(h);
        System.out.println("doiHop  : " + h);
        doiHopVaCheck(h, h);

        Hop a = new Hop(1), b = new Hop(2);
        swap(a, b);
        System.out.println("swap    : a = " + a + ", b = " + b);

        int[] m = {1, 2, 3};
        nhanDoi(m);
        System.out.println("nhanDoi : " + Arrays.toString(m));
        thayMang(m);
        System.out.println("thayMang: " + Arrays.toString(m));

        StringBuilder sb = new StringBuilder("chu");
        themChu(sb);
        System.out.println("themChu : " + sb);
        thayChu(sb);
        System.out.println("thayChu : " + sb);
        String s = "chu"; noiChuoi(s);
        System.out.println("String  : " + s);
    }
}</code></pre>
<div class="out">primitive: n = 5
doiRuot : Hop(99)
doiHop  : Hop(3)
  trong ham, truoc khi gan: h == goc ? true
  trong ham, sau khi gan : h == goc ? false
swap    : a = Hop(1), b = Hop(2)
nhanDoi : [2, 4, 6]
thayMang: [2, 4, 6]
themChu : chu!
thayChu : chu!
String  : chu</div>
<ul>
<li><code>doiRuot</code> đổi <code>h.soBi</code> → bên ngoài thấy <code>Hop(99)</code> (hai tham chiếu cùng trỏ một đối tượng). <code>doiHop</code> gán <code>h</code> sang đối tượng mới → bên ngoài vẫn <code>Hop(3)</code>. Hai dòng <code>h == goc</code> cho thấy <code>true</code> trước khi gán và <code>false</code> sau.</li>
<li><code>swap</code> không hoán đổi được: nó chỉ hoán đổi hai <em>bản sao</em>. Đây là cách chứng minh "không có pass-by-reference" mà người phỏng vấn thích nhất.</li>
<li>Mảng: sửa phần tử (<code>nhanDoi</code>) có hiệu lực, gán mảng mới (<code>thayMang</code>) thì không. <code>StringBuilder</code> giống hệt: <code>append</code> có hiệu lực, <code>sb = new …</code> thì không. <code>String</code> không đổi vì bất biến (bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-2-string-ben-trong">2.2</a>): <code>s = s + "!"</code> chỉ gán lại bản sao.</li>
</ul>
<h3>4.1 Nhìn bytecode: lệnh <code>astore_0</code> chỉ chạm vào khung của hàm đang chạy</h3>
<p>Biên dịch rồi xem bytecode: <code>javac -d build 04-pass-by-value.java</code> và <code>javap -c -p -cp build PassByValue</code> (lesson <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-1-bytecode-javap">1.1</a> dạy đọc javap). Các đoạn liên quan:</p>
<p>Hai lệnh cần biết trước khi đọc: <code>aload_n</code> nạp giá trị ở ô biến cục bộ số n lên đỉnh <em>ngăn xếp toán hạng</em> (operand stack); <code>astore_n</code> lấy giá trị ở đỉnh ngăn xếp ghi vào ô biến số n. Mỗi lời gọi hàm có một bảng ô biến riêng (một <em>khung</em>, frame), nên ô số 0 của hàm này không phải ô số 0 của hàm khác.</p>
<div class="out">  static void doiRuot(PassByValue$Hop);
    Code:
       0: aload_0
       1: bipush        99
       3: putfield      #7                  // Field PassByValue$Hop.soBi:I
       6: return
…
  static void doiHop(PassByValue$Hop);
    Code:
       0: new           #8                  // class PassByValue$Hop
       3: dup
       4: iconst_m1
       5: invokespecial #13                 // Method PassByValue$Hop."&lt;init&gt;":(I)V
       8: astore_0
       9: return
…
      54: astore_2
      55: aload_2
      56: invokestatic  #67                 // Method doiHop:(LPassByValue$Hop;)V</div>
<p>Đọc theo thứ tự: trong <code>doiRuot</code>, <code>aload_0</code> nạp tham chiếu của tham số, <code>putfield</code> ghi vào <strong>đối tượng</strong> mà tham chiếu trỏ tới — sửa dữ liệu thật trên heap. Trong <code>doiHop</code>, <code>new … dup … invokespecial</code> tạo đối tượng mới, rồi <code>astore_0</code> ghi địa chỉ đó vào <strong>ô biến cục bộ số 0 của khung hiện tại</strong> — ô chứa bản sao tham chiếu. Ở nơi gọi (<code>main</code>), <code>aload_2</code> nạp <em>giá trị</em> của biến <code>h</code> lên ngăn xếp toán hạng rồi <code>invokestatic</code>: khung mới nhận bản sao. Không có lệnh nào cho phép hàm gọi ghi vào ô biến của hàm bị gọi — nên "pass-by-reference" <em>không thể</em> tồn tại trong Java.</p>
<div class="callout ok"><p><strong>So với Node.js.</strong> JavaScript cho kết quả y hệt (output <code>04c-node.txt</code>): <code>doiRuot</code> đổi, <code>doiHop</code> và <code>swap</code> không đổi. Người ta gọi là <em>"call by sharing"</em> (chia sẻ), nhưng với Java thì cách nói chuẩn là "pass-by-value, mà giá trị là một tham chiếu". Hai ngôn ngữ cùng luật nên bạn chỉ cần học một lần.</p></div>
<div class="out">doiRuot : { soBi: 99 }
doiHop  : { soBi: 3 }
swap    : a = { soBi: 1 } , b = { soBi: 2 }</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — trả lời "Java truyền object bằng tham chiếu".</strong> Nghe đúng vì sửa được dữ liệu, nhưng sai và mất điểm: nếu là pass-by-reference thật thì <code>swap(a, b)</code> phải đổi được <code>a</code> và <code>b</code> của người gọi. Hãy nói: "truyền theo giá trị; với đối tượng, giá trị là bản sao của tham chiếu; nên sửa <em>nội dung</em> đối tượng thấy được, gán lại tham số thì không".</p></div>

<h3>5. Bản sao phòng thủ và lớp bất biến an toàn</h3>
<p>Từ mục 4 suy ra ngay: nếu một lớp "bất biến" nhận vào một <code>Date</code> hay <code>List</code> rồi <em>giữ chính tham chiếu đó</em>, thì người gọi vẫn cầm "tờ giấy địa chỉ" của đối tượng bên trong và sửa được nó. <code>final</code> chỉ khoá <em>ô chứa địa chỉ</em>, không khoá <em>ngôi nhà</em>. PRO192 CS.4 đã dạy "sao chép vào, sao chép ra"; ở đây ta chạy một ví dụ mới và đi vào các chỗ <em>tinh vi</em> mà checklist thông thường bỏ sót.</p>

<h3>5.1 Chạy thử (4): mã giảm giá "bất biến" bị phá từ ba phía</h3>
<p>Tình huống: dịch vụ khuyến mãi có lớp <code>MaGiamGiaNgay</code> với ngày bắt đầu/kết thúc (kiểu <code>java.util.Date</code>, <em>sửa được</em>) và danh sách khách được dùng. Phiên bản 1 chỉ có <code>final</code> và không setter. Phiên bản 2 sao chép. Gõ <code>05-ban-sao-phong-thu.java</code>:</p>
<pre><code class="language-java">import java.util.*;

class BanSaoPhongThu {
    // ---- phien ban 1: "bat bien" chi o ve ngoai (final + khong setter) ----
    static final class MaGiamGiaNgay {
        private final Date tu, den;
        private final List&lt;String&gt; khachDuocDung;
        MaGiamGiaNgay(Date tu, Date den, List&lt;String&gt; khach) {
            if (tu.after(den)) throw new IllegalArgumentException("tu &gt; den");
            this.tu = tu; this.den = den; this.khachDuocDung = khach;
        }
        Date tu() { return tu; }
        Date den() { return den; }
        List&lt;String&gt; khach() { return khachDuocDung; }
        boolean hopLe(Date luc, String user) { return !luc.before(tu) &amp;&amp; !luc.after(den) &amp;&amp; khachDuocDung.contains(user); }
    }

    // ---- phien ban 2: sao chep VAO, sao chep RA, kiem tra tren BAN SAO ----
    static final class MaGiamGiaAnToan {
        private final Date tu, den;
        private final List&lt;String&gt; khachDuocDung;
        MaGiamGiaAnToan(Date tu, Date den, List&lt;String&gt; khach) {
            this.tu = new Date(tu.getTime());            // sao chep TRUOC
            this.den = new Date(den.getTime());
            this.khachDuocDung = List.copyOf(khach);
            if (this.tu.after(this.den)) throw new IllegalArgumentException("tu &gt; den");   // kiem tra SAU, tren ban sao
        }
        Date tu() { return new Date(tu.getTime()); }
        Date den() { return new Date(den.getTime()); }
        List&lt;String&gt; khach() { return khachDuocDung; }   // da bat bien
        boolean hopLe(Date luc, String user) { return !luc.before(tu) &amp;&amp; !luc.after(den) &amp;&amp; khachDuocDung.contains(user); }
    }

    // ---- ke tan cong thu 1: lop con cua Date tra gia tri KHAC o lan goi thu hai ----
    static class DateLanLuot extends Date {
        final long[] dayGiaTri; int lan = 0;
        DateLanLuot(long... v) { super(v[0]); dayGiaTri = v; }
        @Override public long getTime() { return dayGiaTri[Math.min(lan++, dayGiaTri.length - 1)]; }
    }

    // ---- ke tan cong thu 2: ghi de clone() de tra ve chinh no ----
    static class DateClone extends Date {
        DateClone(long t) { super(t); }
        @Override public Object clone() { return this; }
    }

    public static void main(String[] args) {
        long ngay = 24L * 3600 * 1000;
        Date t0 = new Date(0), t1 = new Date(10 * ngay);
        List&lt;String&gt; khach = new ArrayList&lt;&gt;(List.of("cuong"));

        System.out.println("== 1. final + khong setter chua du ==");
        MaGiamGiaNgay v1 = new MaGiamGiaNgay(t0, t1, khach);
        khach.add("ke-la-mat");                      // nguoi goi tu sua List cua minh
        System.out.println("hopLe(ngay 3, ke-la-mat) = " + v1.hopLe(new Date(3 * ngay), "ke-la-mat") + "   &lt;- danh sach khach bi lat qua cua");
        t1.setTime(-5 * ngay);                       // nguoi goi tu sua Date cua minh
        System.out.println("den (sau khi nguoi goi sua) = " + v1.den().getTime() / ngay + " ngay, tu = " + v1.tu().getTime() / ngay + " ngay");
        v1.tu().setTime(100 * ngay);                 // getter tra thang tham chieu ben trong
        System.out.println("sau v1.tu().setTime(100 ngay): tu = " + v1.tu().getTime() / ngay + " ngay (&gt; den!)");

        System.out.println("== 2. ban an toan ==");
        t0 = new Date(0); t1 = new Date(10 * ngay); khach = new ArrayList&lt;&gt;(List.of("cuong"));
        MaGiamGiaAnToan v2 = new MaGiamGiaAnToan(t0, t1, khach);
        t1.setTime(-5 * ngay); khach.add("ke-la-mat");
        v2.tu().setTime(100 * ngay);
        System.out.println("den = " + v2.den().getTime() / ngay + ", tu = " + v2.tu().getTime() / ngay
                + ", hopLe(ngay 3, ke-la-mat) = " + v2.hopLe(new Date(3 * ngay), "ke-la-mat"));
        try { v2.khach().add("x"); } catch (UnsupportedOperationException e) { System.out.println("khach().add -&gt; UnsupportedOperationException"); }

        System.out.println("== 3. kiem tra roi MOI sao chep: bi lach giua hai buoc ==");
        Date den = new Date(10 * ngay);
        Date tu = new DateLanLuot(1 * ngay, 50 * ngay);           // lan doc dau: 1 ngay, lan doc sau: 50 ngay
        if (tu.getTime() &gt; den.getTime()) throw new IllegalArgumentException("tu &gt; den");   // doc lan 1 = 1 ngay: QUA
        Date daSaoChep = new Date(tu.getTime());                  // doc lan 2 = 50 ngay
        System.out.println("kiem tra (kieu sai): qua.  Ban sao luu: tu = " + daSaoChep.getTime() / ngay + " ngay, den = " + den.getTime() / ngay + " ngay  -&gt; bat bien bi pha");
        MaGiamGiaAnToan v3 = new MaGiamGiaAnToan(new DateLanLuot(1 * ngay, 50 * ngay), den, List.of());
        System.out.println("MaGiamGiaAnToan (copy truoc, kiem sau): tu luu = " + v3.tu().getTime() / ngay + " ngay, den = " + v3.den().getTime() / ngay + " ngay  -&gt; cai da kiem la cai da luu");

        System.out.println("== 4. clone() tren tham so cua lop khong final ==");
        Date bad = new DateClone(0);
        Object copy = bad.clone();
        System.out.println("(Date) bad.clone() == bad ? " + (copy == bad) + "   &lt;- 'ban sao' la chinh no");
        Date ban = new Date(bad.getTime());
        System.out.println("new Date(bad.getTime()) == bad ? " + (ban == bad) + ", getClass = " + ban.getClass().getSimpleName());
        int[] mang = {1, 2, 3};
        System.out.println("int[].clone() == mang ? " + (mang.clone() == mang) + "   (mang khong the bi lop con ghi de -&gt; clone() an toan)");
    }
}</code></pre>
<div class="out">== 1. final + khong setter chua du ==
hopLe(ngay 3, ke-la-mat) = true   &lt;- danh sach khach bi lat qua cua
den (sau khi nguoi goi sua) = -5 ngay, tu = 0 ngay
sau v1.tu().setTime(100 ngay): tu = 100 ngay (&gt; den!)
== 2. ban an toan ==
den = 10, tu = 0, hopLe(ngay 3, ke-la-mat) = false
khach().add -&gt; UnsupportedOperationException
== 3. kiem tra roi MOI sao chep: bi lach giua hai buoc ==
kiem tra (kieu sai): qua.  Ban sao luu: tu = 50 ngay, den = 10 ngay  -&gt; bat bien bi pha
MaGiamGiaAnToan (copy truoc, kiem sau): tu luu = 1 ngay, den = 10 ngay  -&gt; cai da kiem la cai da luu
== 4. clone() tren tham so cua lop khong final ==
(Date) bad.clone() == bad ? true   &lt;- 'ban sao' la chinh no
new Date(bad.getTime()) == bad ? false, getClass = Date
int[].clone() == mang ? false   (mang khong the bi lop con ghi de -&gt; clone() an toan)</div>
<ul>
<li><strong>Mục 1 (bản "final + không setter"):</strong> người gọi <code>khach.add("ke-la-mat")</code> trên danh sách của <em>chính họ</em> → người lạ dùng được mã. Họ <code>t1.setTime(-5 * ngay)</code> → ngày kết thúc thành −5. Getter trả thẳng tham chiếu nội bộ nên <code>v1.tu().setTime(100 * ngay)</code> sửa luôn ngày bắt đầu. Cuối cùng <code>tu = 100 &gt; den = -5</code>: <strong>bất biến (invariant) "bắt đầu ≤ kết thúc" đã bị phá</strong>, dù constructor có kiểm lúc đầu.</li>
<li><strong>Mục 2 (bản an toàn):</strong> cả ba cách phá đều vô hiệu: <code>den = 10, tu = 0</code>, <code>ke-la-mat</code> bị từ chối, <code>khach().add</code> ném <code>UnsupportedOperationException</code> (vì <code>List.copyOf</code> trả danh sách bất biến).</li>
<li><strong>Mục 3 — thứ tự "kiểm rồi mới chép" là lỗi tinh vi.</strong> Constructor nhận <code>Date</code>, đọc <code>getTime()</code> để kiểm (1 ngày ≤ 10 ngày: qua), rồi đọc lần nữa để chép — nhưng kẻ tấn công truyền vào một lớp con của <code>Date</code> trả giá trị khác ở lần đọc thứ hai (50 ngày). Kết quả: giá trị <em>đã kiểm</em> khác giá trị <em>đã lưu</em>. Trong chương trình thật đây là cuộc đua giữa hai luồng (<em>TOCTOU: time-of-check to time-of-use</em> — kiểm lúc này, dùng lúc khác); demo dùng lớp con để tái hiện <em>có thể lặp lại 100%</em>. Cách đúng (<code>MaGiamGiaAnToan</code>): <strong>chép trước, kiểm trên bản chép</strong> → "cái đã kiểm là cái đã lưu" (1 ngày, 10 ngày).</li>
<li><strong>Mục 4 — đừng gọi <code>clone()</code> trên tham số của lớp không <code>final</code>.</strong> <code>Date</code> không final, nên kẻ tấn công viết <code>DateClone</code> ghi đè <code>clone()</code> trả về <em>chính nó</em>: "bản sao" <code>== bad</code> là <code>true</code>, tức không phải bản sao. Dùng <code>new Date(bad.getTime())</code> (chép bằng constructor của lớp cụ thể <code>Date</code>) thì đúng là một <code>Date</code> mới. Riêng mảng thì <code>mang.clone()</code> luôn an toàn, vì kiểu mảng không thể bị lớp con ghi đè.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chép vào, trước hết</span><span class="lz-d">Mọi tham số kiểu sửa được: chép ngay đầu constructor, bằng constructor của lớp cụ thể (không <code>clone()</code> trên kiểu không final).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm trên bản chép</span><span class="lz-d">Mọi điều kiện bất biến (từ ≤ đến, khác null…) kiểm trên <em>trường của chính mình</em>, không trên tham số.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chép ra, hoặc trả kiểu bất biến</span><span class="lz-d">Getter trả bản chép (<code>new Date(...)</code>) hoặc kiểu bất biến (<code>List.copyOf</code>, <code>Instant</code>). Đừng trả thẳng trường.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chép sâu khi cần</span><span class="lz-d"><code>List.copyOf</code> chỉ chép <em>danh sách</em>, không chép <em>phần tử</em>: phần tử sửa được vẫn bị sửa từ ngoài (mục 5.2).</span></div>
</div>

<h3>5.2 Chạy thử (5): record cũng chỉ bất biến nông</h3>
<p>Bài <a href="/courses/spring-boot/learn?lessonSlug=sb-1-1-record-var">Spring Boot 1.1</a> đã cho thấy record chứa <code>List</code> vẫn bị sửa từ ngoài và cách sửa <code>List.copyOf</code>. Ở đây thêm hai chỗ chưa ai chạm: <strong>mảng</strong> làm thành phần (accessor trả thẳng mảng!) và <strong>chép nông phần tử</strong>. Gõ <code>06-record-nong.java</code>:</p>
<pre><code class="language-java">import java.util.*;

class RecordNong {
    // record "bat bien" nhung cac thanh phan la mang / List cua nguoi khac
    record DonHang(String ma, List&lt;String&gt; mon, int[] soLuong) {}

    // record an toan: sao chep o constructor chinh tac + chan accessor tra thang mang
    record DonHangAnToan(String ma, List&lt;String&gt; mon, int[] soLuong) {
        DonHangAnToan {
            mon = List.copyOf(mon);
            soLuong = soLuong.clone();
        }
        @Override public int[] soLuong() { return soLuong.clone(); }
    }

    static class Ghi { String s; Ghi(String s) { this.s = s; } public String toString() { return s; } }
    record DongGhi(List&lt;Ghi&gt; cacGhi) { DongGhi { cacGhi = List.copyOf(cacGhi); } }

    public static void main(String[] args) {
        System.out.println("== 1. record chi bat bien o muc truong, khong o muc noi dung ==");
        List&lt;String&gt; mon = new ArrayList&lt;&gt;(List.of("pho", "tra da"));
        int[] sl = {1, 2};
        DonHang d = new DonHang("D1", mon, sl);
        mon.add("banh quay"); sl[0] = 99;
        System.out.println(d.mon() + " " + Arrays.toString(d.soLuong()));
        d.soLuong()[1] = -7;
        System.out.println("sau d.soLuong()[1] = -7: " + Arrays.toString(sl));
        System.out.println("equals hai don co mang giong het nhau: " + new DonHang("D1", mon, new int[] {1, 2}).equals(new DonHang("D1", mon, new int[] {1, 2})));

        System.out.println("== 2. ban an toan ==");
        List&lt;String&gt; mon2 = new ArrayList&lt;&gt;(List.of("pho", "tra da"));
        int[] sl2 = {1, 2};
        DonHangAnToan a = new DonHangAnToan("D1", mon2, sl2);
        mon2.add("banh quay"); sl2[0] = 99; a.soLuong()[1] = -7;
        System.out.println(a.mon() + " " + Arrays.toString(a.soLuong()));
        try { a.mon().add("x"); } catch (UnsupportedOperationException e) { System.out.println("a.mon().add -&gt; UnsupportedOperationException"); }
        System.out.println("equals hai don mang giong nhau: " + new DonHangAnToan("D1", mon2, new int[] {1, 2}).equals(new DonHangAnToan("D1", mon2, new int[] {1, 2}))
                + "  (mang so sanh bang tham chieu nen equals van false)");

        System.out.println("== 3. List.copyOf chi sao chep NONG ==");
        List&lt;Ghi&gt; goc = new ArrayList&lt;&gt;(List.of(new Ghi("a"), new Ghi("b")));
        DongGhi dg = new DongGhi(goc);
        goc.add(new Ghi("c"));
        goc.get(0).s = "A-bi-sua";
        System.out.println("dg.cacGhi() = " + dg.cacGhi() + "  (them 'c' khong vao, nhung phan tu cu van la CUNG doi tuong)");
        System.out.println("copyOf tra ve cung doi tuong neu da la list bat bien: " + (List.copyOf(dg.cacGhi()) == dg.cacGhi()));
    }
}</code></pre>
<div class="out">== 1. record chi bat bien o muc truong, khong o muc noi dung ==
[pho, tra da, banh quay] [99, 2]
sau d.soLuong()[1] = -7: [99, -7]
equals hai don co mang giong het nhau: false
== 2. ban an toan ==
[pho, tra da] [1, 2]
a.mon().add -&gt; UnsupportedOperationException
equals hai don mang giong nhau: false  (mang so sanh bang tham chieu nen equals van false)
== 3. List.copyOf chi sao chep NONG ==
dg.cacGhi() = [A-bi-sua, b]  (them 'c' khong vao, nhung phan tu cu van la CUNG doi tuong)
copyOf tra ve cung doi tuong neu da la list bat bien: true</div>
<ul>
<li><strong>Mục 1:</strong> sau khi tạo đơn, người gọi thêm vào <code>List</code> và sửa <code>sl[0]</code> — đơn thấy cả hai (<code>[99, 2]</code>). Quan trọng hơn: <code>d.soLuong()[1] = -7</code> sửa <em>mảng bên trong</em> vì accessor sinh sẵn của record trả đúng tham chiếu mảng. Hai đơn có mảng giống hệt vẫn <code>equals</code> = <code>false</code> (mảng so bằng tham chiếu) — record chứa mảng gần như luôn là sai.</li>
<li><strong>Mục 2:</strong> constructor gọn (<em>compact constructor</em>) chép <code>List.copyOf</code> và <code>soLuong.clone()</code>, và ta <em>ghi đè accessor</em> trả bản chép → cả hai lỗ đều bịt. (Nhưng <code>equals</code> theo mảng vẫn false: nếu cần so nội dung, dùng <code>List&lt;Integer&gt;</code> thay mảng.)</li>
<li><strong>Mục 3:</strong> <code>List.copyOf(goc)</code> không nhận thêm <code>'c'</code> (bản sao danh sách), nhưng <code>goc.get(0).s = "A-bi-sua"</code> hiện trong bản sao vì hai danh sách trỏ <em>cùng các đối tượng <code>Ghi</code></em>. Muốn bất biến thật: phần tử cũng phải bất biến (record/<code>String</code>), hoặc chép sâu từng phần tử. Dòng cuối: <code>List.copyOf</code> của một danh sách <em>đã</em> bất biến trả về chính nó — không tốn bộ nhớ.</li>
</ul>

<h3>5.3 Chạy thử (6): <code>this</code> thoát khỏi constructor</h3>
<p>Lớp bất biến còn một lỗ nữa: <strong>để <code>this</code> lọt ra ngoài trước khi các trường <code>final</code> được gán</strong>. Hai đường hay gặp: constructor gọi phương thức có thể bị lớp con ghi đè, và constructor tự đăng ký <code>this</code> vào danh sách/listener. Gõ <code>07-this-thoat.java</code>:</p>
<pre><code class="language-java">class ThisThoat {
    static class Goc {
        Goc() { khoiTao(); }                          // goi phuong thuc co the bi ghi de trong constructor
        void khoiTao() { }
    }
    static class Con extends Goc {
        private final String ten;
        private final int[] dayDu = new int[3];
        Con(String ten) { super(); this.ten = ten; }
        @Override void khoiTao() {
            System.out.println("  khoiTao() duoc goi: ten = " + ten + ", dayDu = " + dayDu);
        }
        String ten() { return ten; }
    }

    static final java.util.List&lt;Object&gt; DANG_KY = new java.util.ArrayList&lt;&gt;();
    static class NguoiLang {
        final String ten;
        NguoiLang(String ten) {
            DANG_KY.add(this);                        // 'this' chay ra ngoai khi doi tuong chua xong
            System.out.println("  ben ngoai da thay doi tuong: ten = " + ((NguoiLang) DANG_KY.get(0)).ten);
            this.ten = ten;
        }
    }

    public static void main(String[] args) {
        System.out.println("== 1. ghi de phuong thuc ma constructor cha goi ==");
        Con c = new Con("cuong");
        System.out.println("  sau constructor: ten = " + c.ten());
        System.out.println("== 2. dang ky this truoc khi gan truong final ==");
        NguoiLang n = new NguoiLang("lan");
        System.out.println("  sau constructor: ten = " + n.ten);
    }
}</code></pre>
<div class="out">== 1. ghi de phuong thuc ma constructor cha goi ==
  khoiTao() duoc goi: ten = null, dayDu = null
  sau constructor: ten = cuong
== 2. dang ky this truoc khi gan truong final ==
  ben ngoai da thay doi tuong: ten = null
  sau constructor: ten = lan</div>
<p>Trường <code>ten</code> khai báo <code>final</code> mà người ngoài đọc thấy <code>null</code>, và <code>dayDu</code> (khởi tạo ngay <code>= new int[3]</code>) cũng <code>null</code>: <strong>bộ khởi tạo trường của lớp con chạy <em>sau</em> constructor lớp cha</strong>. Tương tự, đăng ký <code>this</code> trước dòng <code>this.ten = ten</code> khiến "ben ngoai" thấy <code>ten = null</code>. Nếu "bên ngoài" là một luồng khác thì còn tệ hơn: luật <em>final field semantics</em> của Java Memory Model (JLS §17.5, bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-8-2-jmm-happens-before">8.2</a>) chỉ bảo vệ khi tham chiếu <em>không rò</em> trước khi constructor kết thúc.</p>
<p>Từ JDK 21 trình biên dịch có cờ <code>-Xlint:this-escape</code> cảnh báo đúng lỗi này (chỉ với lớp/constructor có thể bị lớp con bên ngoài dùng, tức <code>public</code>/<code>protected</code>). Biên dịch tệp <code>lint/Goc.java</code> (lớp <code>public Goc</code> có constructor <code>public</code> gọi <code>protected void khoiTao()</code>):</p>
<pre><code class="language-java">public class Goc {
    public Goc() { khoiTao(); }
    protected void khoiTao() { }
}</code></pre>
<pre><code class="language-bash">javac -Xlint:this-escape -d build lint/Goc.java</code></pre>
<div class="out">chay/jvc-2-3-hop-dong-doi-tuong/lint/Goc.java:2: warning: [this-escape] possible 'this' escape before subclass is fully initialized
    public Goc() { khoiTao(); }
                          ^
1 warning</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "tôi đã làm <code>final</code> mọi trường, không setter, vậy là bất biến."</strong> Còn ít nhất năm lỗ: (1) tham số sửa được được giữ nguyên; (2) getter trả thẳng trường; (3) kiểm trước chép sau; (4) phần tử bên trong sửa được; (5) <code>this</code> thoát constructor — thêm một lỗ thứ sáu nếu lớp không <code>final</code> và để lớp con ghi đè getter/<code>clone</code>. Cách rẻ nhất để đóng hết: dùng kiểu bất biến sẵn có (<code>String</code>, <code>Instant</code>, <code>LocalDate</code>, <code>BigDecimal</code>, record gồm các kiểu đó) và đánh dấu lớp <code>final</code> (hoặc <code>record</code>).</p></div>

<h3>6. Lớp lồng giữ tham chiếu lớp ngoài</h3>
<p>Java có bốn loại lớp lồng; hai loại làm bạn dễ rò bộ nhớ: <strong>lớp trong</strong> (<em>inner class</em>: khai báo trong lớp khác, không <code>static</code>) và lớp <strong>ẩn danh</strong> (<em>anonymous class</em>). Mỗi đối tượng của lớp trong luôn "thuộc về" một đối tượng ngoài cụ thể, nên trình biên dịch giấu sẵn <strong>một trường tham chiếu tới đối tượng ngoài</strong> tên <code>this$0</code> (<em>synthetic</em>: do trình biên dịch sinh, không có trong mã bạn viết). Liên tưởng: <strong>thẻ sinh viên dán dây buộc vào cặp của cả lớp</strong> — ai giữ thẻ thì kéo theo cả cặp.</p>

<h3>6.1 Bên trong JDK: vì sao <code>Node</code> là <code>static</code> còn <code>Itr</code> thì không</h3>
<p>JDK chọn có chủ ý. <code>HashMap.Node</code> chỉ cần dữ liệu của chính nó, nên khai báo <code>static class Node</code> (<code>HashMap.java</code> dòng 281). Còn iterator của <code>ArrayList</code> cần đọc <code>elementData</code> và <code>modCount</code> của danh sách mẹ, nên là lớp trong và dùng cú pháp <code>ArrayList.this.elementData</code> (<code>ArrayList.java</code> dòng 1035 và 1053), trong khi <code>SubList</code> (dòng 1194) lại <code>static</code> và tự giữ <code>root</code> rõ ràng:</p>
<pre><code class="language-java">    private class Itr implements Iterator&lt;E&gt; {
…
            Object[] elementData = ArrayList.this.elementData;</code></pre>
<p>Hai dòng <code>private class Itr</code> và <code>ArrayList.this.elementData</code> chính là "dây buộc": mỗi <code>Itr</code> giữ cả danh sách mẹ. Với iterator (sống ngắn) thì ổn. Còn với một listener đăng ký vào danh sách static sống lâu thì không.</p>

<h3>6.2 Chạy thử (7): ai giữ đối tượng ngoài sống?</h3>
<p>Mỗi lần thử: tạo một <code>BoNho</code> (giữ mảng 8 MB), tạo một <code>Runnable</code> từ nó, bỏ vào danh sách <code>static</code> sống lâu, rồi bỏ tham chiếu <code>b = null</code> và hỏi <code>WeakReference</code> (tham chiếu yếu: không giữ đối tượng sống; nếu đối tượng bị GC thì <code>get()</code> trả null — xem bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-4-gc-chuyen-sau">1.4</a>) xem đối tượng ngoài còn sống không. Phần đầu <code>08-lop-long.java</code> (các lớp) và phần thử:</p>
<pre><code class="language-java">    static class BoNho {
        final byte[] lon = new byte[8 * 1024 * 1024];            // "cai nang" cua doi tuong ngoai
        final String ten;
        BoNho(String ten) { this.ten = ten; }

        class DocTen implements Runnable {                          // lop TRONG (inner): dung ten cua doi tuong ngoai
            public void run() { System.out.println("doc ten = " + ten); }
        }
        class KhongDung implements Runnable {                       // inner nhung KHONG dung gi cua ngoai
            public void run() { System.out.println("khong dung gi"); }
        }
        static class LongTinh implements Runnable {                 // static nested: khong co tham chieu ngoai
            final String ten2;
            LongTinh(String t) { ten2 = t; }
            public void run() { System.out.println("long tinh " + ten2); }
        }

        Runnable taoInner() { return new DocTen(); }
        Runnable taoKhongDung() { return new KhongDung(); }
        Runnable taoStatic() { return new LongTinh(ten); }
        Runnable taoLambdaDungThis() { return () -&gt; System.out.println("lambda dung ten = " + ten); }
        Runnable taoLambdaKhongDung() { String t = ten; return () -&gt; System.out.println("lambda chi dung ban sao " + t); }
        Runnable taoAnonymous() { return new Runnable() { public void run() { System.out.println("anonymous khong dung gi"); } }; }
    }

    static void truong(Class&lt;?&gt; c) {
…

        System.out.println("== 2. ai giu doi tuong ngoai song? ==");
        String[] cach = {"inner", "inner khong dung", "static nested", "lambda dung this", "lambda chi ban sao", "anonymous khong dung"};
        for (String c : cach) {
            BoNho b = new BoNho("b-" + c);
            Runnable r = switch (c) {
                case "inner" -&gt; b.taoInner();
                case "inner khong dung" -&gt; b.taoKhongDung();
                case "static nested" -&gt; b.taoStatic();
                case "lambda dung this" -&gt; b.taoLambdaDungThis();
                case "lambda chi ban sao" -&gt; b.taoLambdaKhongDung();
                default -&gt; b.taoAnonymous();
            };
            GIU_LAI.add(r);
            WeakReference&lt;BoNho&gt; ref = new WeakReference&lt;&gt;(b);
            b = null;                                               // doi tuong ngoai khong con ai khac giu
            daBiThuHoi(String.format("%-22s", c), ref);
            GIU_LAI.clear();
        }
    }
}</code></pre>
<div class="out">== 1. truong an ==
DocTen co cac truong: this$0(synthetic)
KhongDung co cac truong:
LongTinh co cac truong: ten2
== 2. ai giu doi tuong ngoai song? ==
inner                 : doi tuong ngoai VAN con song (bi giu boi runnable)
inner khong dung      : doi tuong ngoai DA bi GC thu hoi
static nested         : doi tuong ngoai DA bi GC thu hoi
lambda dung this      : doi tuong ngoai VAN con song (bi giu boi runnable)
lambda chi ban sao    : doi tuong ngoai DA bi GC thu hoi
anonymous khong dung  : doi tuong ngoai DA bi GC thu hoi</div>
<ul>
<li><strong>Mục 1:</strong> reflection thấy lớp trong <code>DocTen</code> (dùng <code>ten</code> của ngoài) có trường <code>this$0</code> (synthetic). Lớp trong <code>KhongDung</code> (không dùng gì của ngoài) <strong>không có trường nào</strong>; lớp <code>static LongTinh</code> chỉ có trường của riêng nó.</li>
<li><strong>Mục 2:</strong> hai trường hợp giữ đối tượng ngoài <em>sống</em>: lớp trong có dùng ngoài, và lambda dùng <code>ten</code> của <code>this</code> (lambda dùng thành viên của đối tượng ngoài giữ <code>this</code>). Bốn trường hợp còn lại: đối tượng ngoài (kèm 8 MB) bị GC thu hồi. Lambda chỉ dùng <em>bản sao cục bộ</em> <code>t</code> thì không giữ gì.</li>
<li>Kết quả giống nhau qua hai lần chạy liên tiếp; <code>System.gc()</code> chỉ là "gợi ý", nên máy bạn có thể cần thêm vài vòng — phần mã đã lặp tối đa 10 vòng.</li>
</ul>
<h3>6.3 Một chi tiết hay bị nhầm: trình biên dịch mới bỏ trường thừa</h3>
<p>Dòng "inner khong dung" ở trên ra "đã bị thu hồi" vì <code>javac</code> trong JDK 21 <em>bỏ</em> trường <code>this$0</code> khi lớp trong không dùng tới đối tượng ngoài. Không phải lúc nào cũng vậy. Biên dịch cùng một tệp bằng hai cách rồi <code>javap -p</code>:</p>
<div class="out">$ javac -d build21 08b-khong-dung-ngoai.java   (JDK 21)
Compiled from "08b-khong-dung-ngoai.java"
class Ngoai$Dung implements java.lang.Runnable {
  final Ngoai this$0;
  Ngoai$Dung(Ngoai);
  public void run();
}
Compiled from "08b-khong-dung-ngoai.java"
class Ngoai$KhongDung implements java.lang.Runnable {
  Ngoai$KhongDung(Ngoai);
  public void run();
}
Compiled from "08b-khong-dung-ngoai.java"
class Ngoai$LongTinh implements java.lang.Runnable {
  Ngoai$LongTinh();
  public void run();
}

$ javac --release 8 -d build8 08b-khong-dung-ngoai.java
Compiled from "08b-khong-dung-ngoai.java"
class Ngoai$Dung implements java.lang.Runnable {
  final Ngoai this$0;
  Ngoai$Dung(Ngoai);
  public void run();
}
Compiled from "08b-khong-dung-ngoai.java"
class Ngoai$KhongDung implements java.lang.Runnable {
  final Ngoai this$0;
  Ngoai$KhongDung(Ngoai);
  public void run();
}
Compiled from "08b-khong-dung-ngoai.java"
class Ngoai$LongTinh implements java.lang.Runnable {
  Ngoai$LongTinh();
  public void run();
}</div>
<p>Với <code>javac</code> của JDK 21 mặc định, <code>Ngoai$KhongDung</code> không có <code>this$0</code>. Với <code>--release 8</code> (nhắm tới Java 8, môi trường thi PRO192) trường đó <strong>vẫn còn</strong> dù lớp không dùng. Ý nghĩa thực tế: <em>đừng dựa vào việc "chắc trình biên dịch tối ưu rồi"</em>. Mã chạy trên nhiều JDK, thư viện biên dịch từ lâu, hay lớp lồng dùng ngoài sau này sửa đổi đều làm dây buộc xuất hiện lại. Mặc định an toàn: <strong>khai báo <code>static</code> trừ khi thật sự cần đối tượng ngoài</strong>. (Con số "từ phiên bản JDK nào javac bắt đầu bỏ" bài không khẳng định; chỉ khẳng định điều đo được ở trên.)</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — listener/callback ẩn danh đăng ký vào thứ sống lâu.</strong> <code>eventBus.register(new Runnable() { … dùng field của this … })</code>, hay lambda gọi <code>this.xyz()</code> đăng ký vào một <code>static List</code>, một bộ lập lịch, một cache toàn cục: đối tượng ngoài (cả màn hình, cả service, cả bộ đệm của nó) sống đến khi bạn <em>huỷ đăng ký</em>. Cách tránh: chép giá trị cần dùng vào biến cục bộ trước (như lambda <code>t</code> ở trên), dùng lớp <code>static</code> + tham số rõ ràng, và luôn có đường huỷ đăng ký. Cái dây buộc này còn khiến <strong>tuần tự hoá</strong> (serialization) lớp trong kéo theo cả đối tượng ngoài.</p></div>

<h3>7. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Review code — checklist ba dòng cho mỗi lớp mới:</strong> (1) có dùng làm khoá <code>Map</code>/phần tử <code>Set</code> không? nếu có, bất biến chưa, <code>equals</code>/<code>hashCode</code> cùng các trường chưa? (2) có đặt vào <code>TreeSet</code>/<code>TreeMap</code>/<code>sort</code> không? comparator kết thúc bằng khoá duy nhất chưa? (3) constructor có chép tham số sửa được, có <code>final</code>, có gọi phương thức overridable không?</li>
<li><strong>Khoá cache = record hoặc chuỗi ghép.</strong> Với <code>@Cacheable</code> của Spring, khoá mặc định được dựng từ <em>tham số của method</em> — nếu tham số là một <code>List</code>/DTO sửa được và có chỗ khác sửa nó sau khi gọi, bạn rơi đúng mục 3 (chưa chạy ở đây; xem tài liệu Spring Cache). Quy ước nhóm hay dùng: khoá cache là <code>record Key(...)</code> chỉ chứa kiểu bất biến.</li>
<li><strong>Entity JPA / DTO:</strong> <code>@Data</code> của Lombok trên entity sinh <code>equals</code>/<code>hashCode</code> theo mọi trường — đúng lỗi mục 3 nếu entity nằm trong <code>HashSet</code> (xem lại cảnh báo trong sb-1-5). Quy ước thường gặp: DTO là <code>record</code>; entity thì <code>equals</code> theo khoá nghiệp vụ hoặc id (tuỳ nhóm).</li>
<li><strong>Công cụ:</strong> bật <code>-Xlint:all</code> (có <code>this-escape</code> từ JDK 21) trong build; công cụ phân tích tĩnh trong IDE/CI (IntelliJ inspection, SpotBugs, Error Prone) thường có luật cho "ghi đè <code>equals</code> mà thiếu <code>hashCode</code>" và "comparator trừ số" — hãy bật và đọc cảnh báo thay vì tắt (bài không chạy các công cụ này ở đây).</li>
<li><strong>Debug khi nghi nút ma:</strong> <code>size()</code> tăng mà tỉ lệ trúng cache giảm, <code>get</code> của khoá vừa <code>put</code> trả <code>null</code>. Dò: lấy heap histogram/heap dump (bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-12-4-heap-dump-ro-ri">12.4</a>), tìm <code>HashMap$Node</code> lớn dần; chạy test với khoá là <code>List.copyOf</code> để thấy <code>UnsupportedOperationException</code> chỉ chỗ đang sửa khoá.</li>
<li><strong>Listener và callback:</strong> luôn có cặp <code>register</code>/<code>unregister</code>, và code review hỏi "đối tượng này giữ cái gì sống?" mỗi khi thấy lớp ẩn danh hoặc lambda trong thứ sống lâu (xem thêm ThreadLocal trong pool ở bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-9-5-threadlocal-scopedvalue">9.5</a>).</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Câu 1 (fresher) — "Java truyền tham số theo giá trị hay tham chiếu? Viết <code>swap(Hop a, Hop b)</code> và nói nó có chạy không."</strong><br>
<em>Trả lời mẫu:</em> luôn theo giá trị; với đối tượng, giá trị là bản sao của tham chiếu. <code>swap</code> chỉ hoán đổi hai bản sao nên người gọi không thấy thay đổi.<br>
<em>Đào sâu:</em> "Vậy vì sao hàm sửa được <code>h.soBi</code> mà bên ngoài thấy?" — vì hai tham chiếu cùng trỏ một đối tượng trên heap; <code>putfield</code> ghi vào đối tượng, còn <code>astore</code> chỉ ghi vào ô biến của khung hiện tại.<br>
<em>Lỗi hay gặp:</em> nói "đối tượng thì tham chiếu, kiểu nguyên thuỷ thì giá trị".</p>
<p><strong>Câu 2 (1–2 năm) — "Khoá của <code>HashMap</code> bị sửa sau khi <code>put</code>: <code>get</code> ra gì, <code>size</code> bao nhiêu, và có xoá được không?"</strong><br>
<em>Trả lời mẫu:</em> <code>get</code>/<code>containsKey</code>/<code>remove(key)</code> trượt (null/false) vì tính ngăn từ hash mới; <code>size</code> vẫn tính nút cũ; nút nằm ở ngăn cũ như "nút ma"; đưa nội dung về như cũ thì tìm lại được; <code>Iterator.remove</code>/<code>removeIf</code> xoá được.<br>
<em>Đào sâu:</em> "Vì sao <code>Iterator.remove</code> xoá được còn <code>remove(key)</code> thì không?" — nút lưu sẵn <code>hash</code>; <code>HashIterator.remove</code> dùng <code>p.hash</code> đã lưu, <code>remove(key)</code> tính lại <code>hash(key)</code>. Và "nếu nội dung mới rơi đúng ngăn cũ thì sao?" — vẫn trượt vì <code>getNode</code> so <code>e.hash == hash</code> trước.<br>
<em>Lỗi hay gặp:</em> nói "bị ghi đè" hoặc "ném ConcurrentModificationException".</p>
<p><strong>Câu 3 (1–2 năm) — "Hai sinh viên cùng GPA 8,5 vào <code>TreeSet</code> với comparator theo GPA: còn mấy người? <code>TreeSet</code> có gọi <code>equals</code> không?"</strong><br>
<em>Trả lời mẫu:</em> còn một; <code>TreeSet</code> (qua <code>TreeMap.put</code>) chỉ dùng <code>compare</code>/<code>compareTo</code>, <code>== 0</code> nghĩa là "đã có". Sửa: <code>thenComparing(ma)</code>.<br>
<em>Đào sâu:</em> "Vậy <code>BigDecimal</code> trong <code>HashSet</code> và <code>TreeSet</code> khác nhau thế nào, và JDK cảnh báo ở đâu?" — <code>equals</code> so cả scale, <code>compareTo</code> thì không; <code>@apiNote</code> ở đầu lớp <code>BigDecimal</code> và Javadoc <code>Comparable</code> nói về "inconsistent with equals". Cách chữa thực tế: chuẩn hoá scale ở biên giới.<br>
<em>Lỗi hay gặp:</em> nói "TreeSet dùng equals để khử trùng".</p>
<p><strong>Câu 4 (3–4 năm) — "'Comparison method violates its general contract!' là gì, vì sao chỉ xảy ra đôi lúc?"</strong><br>
<em>Trả lời mẫu:</em> comparator vi phạm hợp đồng (không đối xứng/bắc cầu/không nhất quán), thuật toán sắp xếp <code>TimSort</code> phát hiện khi trộn các đoạn. Danh sách ngắn thường không chạm nhánh phát hiện, dữ liệu nào đó mới kích hoạt — nên lỗi "chỉ ở production".<br>
<em>Đào sâu:</em> "Cho ví dụ comparator hợp lý nhưng sai, và sửa thế nào?" — dung sai ("chênh dưới 10 coi như bằng") không bắc cầu; sửa bằng làm tròn khoá thành giỏ rồi so, hoặc sort theo giá trị chính xác rồi gom nhóm sau. Thêm: "nếu comparator trả kết quả phụ thuộc thời gian/biến ngoài thì sao?" — vi phạm nhất quán, cùng kiểu lỗi.<br>
<em>Lỗi hay gặp:</em> bắt <code>IllegalArgumentException</code> rồi bỏ qua (nuốt lỗi chỉ che đi dữ liệu đã sắp sai thứ tự).</p>
<p><strong>Câu 5 (3–4 năm) — "Lớp trong, lớp ẩn danh, lambda khác nhau thế nào về việc giữ đối tượng ngoài? Cho ví dụ rò bộ nhớ."</strong><br>
<em>Trả lời mẫu:</em> lớp trong và lớp ẩn danh (trong ngữ cảnh instance) mặc định <strong>luôn</strong> được compile kèm trường <code>this$0</code>, dù có dùng đối tượng ngoài hay không; <code>javac</code> mới bỏ trường này khi không dùng tới (đo được trên JDK 21; <code>--release 8</code> vẫn giữ); lambda chỉ giữ <code>this</code> khi thân lambda dùng thành viên của <code>this</code>. Rò: đăng ký listener ẩn danh vào danh sách static mà không huỷ — đối tượng ngoài và dữ liệu của nó sống mãi. Sửa: lớp <code>static</code>, chép biến cục bộ, huỷ đăng ký.<br>
<em>Đào sâu:</em> "Vì sao JDK khai báo <code>HashMap.Node</code> là <code>static</code>?" — nút chỉ cần dữ liệu của nó; nếu không static, mỗi nút (hàng triệu) tốn thêm 4 byte con trỏ và giữ cả map. (Số 4 byte phụ thuộc compressed oops, xem bài <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-3-vung-nho-doi-tuong">1.3</a>.)<br>
<em>Lỗi hay gặp:</em> nhầm "lambda là lớp ẩn danh": lambda không sinh <code>this$0</code>, và <code>this</code> trong lambda là <code>this</code> của lớp bao ngoài, không phải của chính lambda.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>09-kiem-hop-dong.java</code> (bộ kiểm hợp đồng: phản xạ, đối xứng, bắc cầu, <code>equals(null)</code>, hashCode, <code>compareTo</code> đổi dấu và nhất quán với <code>equals</code>). Ghi lại dòng nào "dat", dòng nào "LOI" và lý do.</li>
<li>Thêm lớp <code>SinhVienLop</code> của riêng bạn (trường <code>ma</code>, <code>ten</code>; <code>equals</code>/<code>hashCode</code> theo <code>ma</code>; <code>compareTo</code> theo <code>ten</code>) rồi gọi <code>check("SinhVienLop", a, b, c)</code> với hai sinh viên <em>cùng mã khác tên</em>. Quan sát dòng "compareTo KHONG nhat quan".</li>
<li>Sửa <code>compareTo</code> thành <code>ten</code> rồi <code>ma</code> (hoặc so <code>ma</code> trước) và chạy lại đến khi in "dat". Rồi đưa 3 sinh viên cùng tên khác mã vào <code>TreeSet</code> để thấy đủ 3.</li>
<li>Trong <code>03-khoa-doi.java</code>, thay <code>bo</code> bằng <code>List.of("role=admin")</code> và thử <code>bo.add(...)</code>: ghi lại exception và dòng đã phát hiện lỗi sớm như thế nào.</li>
<li>Chạy <code>javac -Xlint:this-escape</code> trên một lớp <code>public</code> có constructor gọi phương thức <code>protected</code> của chính nó.</li>
</ol><p><strong>Đạt khi:</strong> (a) <code>09-kiem-hop-dong.java</code> in "LOI" cho <code>SinhVienLop</code> bản đầu và "dat" cho bản sửa; (b) <code>TreeSet</code> của 3 sinh viên cùng tên có size = 3; (c) bước 4 in <code>UnsupportedOperationException</code>; (d) <code>javac</code> in đúng một cảnh báo <code>[this-escape]</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">equals/hashCode contract (giao ước bằng nhau và mã băm)</span><span class="v">Hai đối tượng <code>equals</code> thì mã băm bằng nhau; mã băm không đổi khi đang làm khoá.</span></div>
<div class="kv"><span class="k">consistent with equals (nhất quán với equals)</span><span class="v"><code>compareTo(...) == 0</code> đúng khi và chỉ khi <code>equals(...)</code> đúng; <code>BigDecimal</code> không nhất quán.</span></div>
<div class="kv"><span class="k">transitivity (tính bắc cầu)</span><span class="v">Nếu a ≈ b và b ≈ c thì a ≈ c; comparator "dung sai" làm vỡ tính chất này.</span></div>
<div class="kv"><span class="k">pass-by-value (truyền theo giá trị)</span><span class="v">Hàm nhận bản sao của giá trị; với đối tượng, giá trị là bản sao của tham chiếu.</span></div>
<div class="kv"><span class="k">defensive copy (bản sao phòng thủ)</span><span class="v">Chép tham số/giá trị trả về kiểu sửa được để người ngoài không giữ được tham chiếu bên trong.</span></div>
<div class="kv"><span class="k">shallow copy (sao chép nông)</span><span class="v">Chép bản thân vùng chứa nhưng giữ nguyên các phần tử bên trong; <code>List.copyOf</code> là nông.</span></div>
<div class="kv"><span class="k">TOCTOU (kiểm lúc này, dùng lúc khác)</span><span class="v">Giá trị đổi giữa lúc kiểm tra và lúc dùng; cách chữa là chép trước rồi kiểm trên bản chép.</span></div>
<div class="kv"><span class="k">inner class / this$0 (lớp trong / trường ẩn trỏ ra ngoài)</span><span class="v">Lớp trong không <code>static</code> mang trường ẩn tham chiếu đối tượng ngoài, giữ nó sống.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><code>HashMap</code> nhận ra khoá bằng băm rồi <code>equals</code>; <code>TreeMap</code> chỉ bằng <code>compareTo</code>/<code>Comparator</code> và <em>không bao giờ</em> gọi <code>equals</code> — nên hai cấu trúc có thể cho hai đáp án trên cùng dữ liệu.</li>
<li>Comparator phải kết thúc bằng khoá duy nhất và phải bắc cầu; "dung sai" hay so một trường làm <code>TreeSet</code> mất phần tử và làm <code>sort</code> ném <code>Comparison method violates its general contract!</code> — đôi khi chỉ với dữ liệu đủ dài.</li>
<li>Khoá bị sửa sau <code>put</code> để lại <strong>nút ma</strong> trong <code>HashMap</code> (<code>size</code> vẫn đếm, <code>get</code>/<code>remove(key)</code> trượt) vì nút lưu <code>hash</code> cũ; chỉ <code>Iterator.remove</code>/<code>removeIf</code> gỡ được. Dùng khoá bất biến.</li>
<li>Java luôn pass-by-value: tham số đối tượng là bản sao của tham chiếu; <code>astore</code> chỉ ghi vào khung hiện tại nên <code>swap</code> không chạy.</li>
<li>Lớp bất biến an toàn: <strong>chép trước, kiểm trên bản chép</strong>, chép ra, chép sâu khi cần, không <code>clone()</code> tham số của lớp không final, không để <code>this</code> thoát constructor; record cũng chỉ bất biến nông.</li>
<li>Lớp trong/lambda dùng <code>this</code> giữ đối tượng ngoài sống (<code>this$0</code>); mặc định khai báo lớp lồng <code>static</code>, như <code>HashMap.Node</code>.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/Comparable.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Javadoc: Comparable (Java 21)</span><span class="lc-sub">Đọc phần nói về "ordering inconsistent with equals" và hệ quả với sorted set/map.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Map.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Javadoc: Map (Java 21)</span><span class="lc-sub">Câu cảnh báo về khoá thay đổi được: hành vi không được đặc tả khi khoá đổi theo cách ảnh hưởng equals.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-8.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">JLS chương 8: Classes (Java 21)</span><span class="lc-sub">Mục 8.1.3 về lớp trong và đối tượng ngoài ("immediately enclosing instance"); mục khởi tạo constructor.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">JLS chương 17: Threads and Locks (Java 21)</span><span class="lc-sub">Mục 17.5 "final field semantics": vì sao tham chiếu không được rò khỏi constructor.</span></span>
</a>
<a class="link-card" href="https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/HashMap.java" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn HashMap.java (OpenJDK)</span><span class="lc-sub">Tự tìm <code>getNode</code>, <code>putVal</code>, <code>HashIterator.remove</code> và đối chiếu với các trích đoạn trong bài.</span></span>
</a>

</div>
`,
    },
    {
      title: "2.4 — 🧪 Lab 2: Four data-type tickets + Milestone 2: immutable key and value types|||2.4 — 🧪 Lab 2: Bốn phiếu lỗi kiểu dữ liệu + Mốc 2: kiểu khoá và giá trị bất biến",
      slug: "jvc-2-4-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 2: chẩn đoán bốn phiếu lỗi (tràn số, so sánh chuỗi, khoá HashMap bị sửa, lớp bất biến giả) bằng đoán–chạy–đối chiếu, rồi dựng hai kiểu Khoa và GiaTri bất biến cho CTCache kèm bộ kiểm hợp đồng và số đo bộ nhớ.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.4 · Chapter 2 lab + Project milestone 2</span>
<h2>Four tickets at the data-type layer that the machine settles by simply running — then you build immutable key and value types for CTCache</h2>
<p class="lead">You receive four "incident tickets" from an invoicing service: numbers that are wrong because of overflow and rounding, string comparisons that are right one day and wrong the next, a <code>HashMap</code> key that "disappears", and a "immutable" money class that anyone can break. Each ticket can only be solved with the tool of one chapter 2 lesson. When you finish, you own a diagnosis report backed by evidence and <strong>Project milestone 2</strong>: two immutable types, <code>Khoa</code> (key) and <code>GiaTri</code> (value), for your own cache, with a contract checker and a memory measurement that you predict first and measure second.</p>

<h3>🎯 Scenario: the invoicing service, Monday morning</h3>
<p>A hypothetical but very common situation on an OJT (on-the-job internship) at an outsourcing company: you join a team that keeps a Spring Boot service running in Docker on a VPS, and your first job is "clear four old tickets". The mentor gives one instruction: "Do not guess and then patch at random. For each ticket write down <em>what you think</em>, run the machine, then write down <em>what the machine says</em>. Wherever the two differ, that is what you have not understood yet." A 3–4 year interview works the same way: the interviewer shows a symptom and waits to see whether you can <em>prove</em> the cause or only recite.</p>
<div class="callout ok"><p>↪ Already learned in chapter 2 (each lesson gives a tool this lab reuses, not re-teaches):</p><ul>
<li><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-1-primitive-wrapper">2.1 Primitives and wrappers</a>: <code>int</code> overflows without any error; an <code>Integer</code> in −128..127 is shared so <code>==</code> works, outside that range it does not; <code>double</code> cannot represent 0.1 exactly; <code>BigDecimal.equals</code> compares the <em>scale</em> (digits after the decimal point) too.</li>
<li><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-2-string-ben-trong">2.2 String from the inside</a>: string constants live in the string pool; concatenation with <code>+</code> compiles to <code>invokedynamic</code>; <code>length()</code> counts UTF-16 units, not "visible letters".</li>
<li><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-3-hop-dong-doi-tuong">2.3 Object contracts</a>: <code>equals</code>, <code>hashCode</code>, <code>compareTo</code> must agree; a key changed after <code>put</code> leaves an "orphan" node; defensive copies on the way in and on the way out.</li></ul></div>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-6-lab">lesson 1.6</a>: the rhythm "guess → run → compare → explain" and how to measure one entry with a formula and then with <code>GC.class_histogram</code>. This lab reuses exactly that rhythm. Elsewhere on the site PRO192 also has an exercise about hunting <code>equals</code> bugs and immutable invoices (<a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs4-on">CS.4</a>); this lab differs in that you must <em>prove it with a checking program</em> instead of only reading code and spotting the fault.</p></div>

<h3>✅ Required (the Lab part)</h3>
<ol>
<li>Create a folder <code>lab2/</code>, copy (or retype) the four programs of the four tickets and a file <code>bien-ban.md</code> (your report).</li>
<li><strong>Before running each ticket</strong>, fill in the column "My guess" in <code>bien-ban.md</code> (table in the next section). Never edit that column after running.</li>
<li>Ticket 1: explain the five wrong numbers (1a–1e) in exactly one sentence each, stating <em>which operation overflows at which step</em>.</li>
<li>Ticket 2: predict five <code>==</code> comparisons between strings, then prove them with <code>javap -c</code> instead of memory: which line loads a constant directly, which line calls <code>invokedynamic</code>.</li>
<li>Ticket 3: say exactly why the three <code>get</code> calls after the key edit all return <code>null</code> even though <code>size</code> is still 1; point out two paths through which an "immutable" class gets broken; explain why <code>doiTen</code> cannot change the caller's variable.</li>
<li>Ticket 4: fix the classes <code>Tien</code> and <code>HoaDon</code> until the contract checker prints <code>dat</code> (pass) on every line. The checker is given; you must not edit it.</li>
<li>Do <strong>🛠 Project milestone 2</strong> (last part) for your own topic and submit it as described in "Submit".</li>
</ol>

<h3>🧭 The routine you repeat four times, and the map of four tickets</h3>
<p>The "guess" step sounds redundant but it is the most valuable one. If you only run and read the result, your brain nods at everything ("ah, of course"). If the guess is written on paper first, the mismatch stands out like an ink stain, and that is where you really learn.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Guess in words</span><span class="lz-d">Write in <code>bien-ban.md</code>: "I think it prints …, because …". One sentence with a concrete number or line name.</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Run once, keep the output untouched</span><span class="lz-d">Save to a <code>.txt</code> file. Do not retype the result by hand; copy from the file.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Compare line by line</span><span class="lz-d">Mark match / mismatch. A mismatch is good news: you just found a wrong assumption.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Explain with evidence</span><span class="lz-d">Point at a <code>javap</code> line, a line of JDK source, or a line of output. "I think so" is not evidence.</span></div></div>
<table><thead><tr><th>Ticket</th><th>Chapter 2 lesson reused</th><th>The question</th><th>My guess (fill in before running)</th></tr></thead><tbody>
<tr><td>1</td><td>2.1 primitives</td><td>Five numbers in the report are wrong: which calculation overflows or rounds, and where?</td><td>…</td></tr>
<tr><td>2</td><td>2.2 String</td><td>Five <code>==</code> comparisons between strings: which are <code>true</code>? What does <code>javap</code> show for each?</td><td>…</td></tr>
<tr><td>3</td><td>2.3 object contracts</td><td>Can a key still be found after it is modified? Where does an "immutable" class get broken?</td><td>…</td></tr>
<tr><td>4</td><td>2.1 + 2.3</td><td>Which contract do <code>Tien</code> and <code>HoaDon</code> violate? How do you fix them?</td><td>…</td></tr>
</tbody></table>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Ticket 1 — "the weekly report shows odd numbers" (lesson 2.1)</div><div class="lz-nsub">Tools: run the program, compute the overflow by hand. Evidence: negative <code>int</code> values, <code>equals</code> versus <code>compareTo</code>.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ticket 2 — "== is right sometimes, wrong other times" (lesson 2.2)</div><div class="lz-nsub">Tool: <code>javap -c</code>. Evidence: the instruction <code>ldc</code> (load a constant) versus <code>invokedynamic</code> (concatenate at run time).</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ticket 3 — "the key vanishes, the immutable class is broken" (lesson 2.3)</div><div class="lz-nsub">Tools: run + read <code>HashMap.getNode</code> in the JDK source. Evidence: comparing the <code>hash</code> stored inside the node.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Ticket 4 — rewrite <code>Tien</code>, <code>HoaDon</code> (lessons 2.1 + 2.3)</div><div class="lz-nsub">Tool: the contract checker you are given. Evidence: every line prints <code>dat</code>.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">🛠 Project milestone 2 — immutable key and value types for CTCache</div><div class="lz-nsub">Tools: the checker, "break it" experiments, <code>Runtime</code>, <code>jcmd GC.class_histogram</code>. Evidence: prediction against measurement.</div></div></div></div>
<p class="note-ct">Every output in this lesson comes from a real run on the authoring machine (JDK 21.0.9, macOS arm64, 10 cores); yours will differ in times and in a few small numbers, but the results shown here (overflow, <code>==</code>, contracts) are deterministic and do not depend on the machine; only the byte count of an entry depends on the JVM and the compressed-oops flag (lesson 1.3), not on the machine. Text inside the output is deliberately written without Vietnamese diacritics so it does not depend on the terminal encoding.</p>

<h3>▶️ Ticket 1 — "the weekly report shows odd numbers": five calculations</h3>
<p><strong>A situation often seen in a team:</strong> the weekly report has five numbers that make accounting write back. The program below gathers five pieces of "innocent-looking" code taken from real services of this kind: a discount code's validity period, comparing order ids taken from a list, adding small money amounts, the middle index of a binary search, and a line total. <strong>Guess first</strong>: which lines print a number you did not expect, and why.</p>
<pre><code class="language-java">import java.math.BigDecimal;
import java.util.*;

/** Lab 2, phieu 1: nam "con so sai" trong bao cao tuan. Doan truoc, chay sau. */
class PhieuSo {
    public static void main(String[] args) {
        // 1a. han dung voucher: 30 ngay doi ra mili giay
        int msSai = 1000 * 60 * 60 * 24 * 30;
        long msDung = 1000L * 60 * 60 * 24 * 30;
        System.out.println("1a  30 ngay = " + msSai + " ms (int)  |  " + msDung + " ms (long)");

        // 1b. ma don hang lay tu List&lt;Integer&gt;
        List&lt;Integer&gt; ids = List.of(100, 100, 1000, 1000);
        System.out.println("1b  ids[0]==ids[1]: " + (ids.get(0) == ids.get(1))
                + "   ids[2]==ids[3]: " + (ids.get(2) == ids.get(3))
                + "   ids[2].equals(ids[3]): " + ids.get(2).equals(ids.get(3)));

        // 1c. cong 10 lan gia 0,1
        double d = 0;
        BigDecimal b = BigDecimal.ZERO;
        for (int i = 0; i &lt; 10; i++) { d += 0.1; b = b.add(new BigDecimal("0.1")); }
        System.out.println("1c  double: " + d + "  (== 1.0 ? " + (d == 1.0) + ")");
        System.out.println("    BigDecimal: " + b + "  equals(&#92;"1.00&#92;") ? " + b.equals(new BigDecimal("1.00"))
                + "  compareTo(&#92;"1.00&#92;") = " + b.compareTo(new BigDecimal("1.00")));

        // 1d. phan tu giua cua tim kiem nhi phan
        int lo = 1_500_000_000, hi = 2_000_000_000;
        System.out.println("1d  (lo + hi) / 2 = " + (lo + hi) / 2 + "   (lo + hi) &gt;&gt;&gt; 1 = " + ((lo + hi) &gt;&gt;&gt; 1) + "   lo + (hi - lo) / 2 = " + (lo + (hi - lo) / 2));

        // 1e. thanh tien = don gia * so luong
        int donGia = 3_000_000, soLuong = 1000;
        long sai = donGia * soLuong;
        long dung = (long) donGia * soLuong;
        System.out.println("1e  donGia * soLuong gan vao long: " + sai + "  |  (long) donGia * soLuong: " + dung);
    }
}</code></pre>
<pre><code class="language-bash">java 01-phieu1-so.java</code></pre>
<div class="out">1a  30 ngay = -1702967296 ms (int)  |  2592000000 ms (long)
1b  ids[0]==ids[1]: true   ids[2]==ids[3]: false   ids[2].equals(ids[3]): true
1c  double: 0.9999999999999999  (== 1.0 ? false)
    BigDecimal: 1.0  equals("1.00") ? false  compareTo("1.00") = 0
1d  (lo + hi) / 2 = -397483648   (lo + hi) &gt;&gt;&gt; 1 = 1750000000   lo + (hi - lo) / 2 = 1750000000
1e  donGia * soLuong gan vao long: -1294967296  |  (long) donGia * soLuong: 3000000000</div>
<p>Go through the lines, one diagnosis sentence each:</p>
<ul>
<li><strong>1a</strong> — The constants in <code>1000 * 60 * 60 * 24 * 30</code> are all <code>int</code>, so the whole chain of multiplications runs in <code>int</code> and <em>wraps around</em> (overflows) <strong>before</strong> the assignment. The compiler says nothing. A single <code>1000L</code> turns the whole expression into <code>long</code>. A "negative" validity period means the code has expired the moment it is created.</li>
<li><strong>1b</strong> — <code>List.of(100, 100, 1000, 1000)</code> boxes automatically with <code>Integer.valueOf</code>: 100 lies in the cache range so the two elements are <em>the same object</em>; 1000 is outside it so they are two different objects. <code>==</code> compares addresses, <code>equals</code> compares values.</li>
<li><strong>1c</strong> — <code>0.1</code> has no exact binary representation, ten additions give <code>0.9999999999999999</code>. <code>BigDecimal</code> gives exactly <code>1.0</code>, but <code>equals("1.00")</code> is still <code>false</code> because scale 1 differs from scale 2; <code>compareTo</code> returns 0 because it compares the <em>value</em>.</li>
<li><strong>1d</strong> — <code>1 500 000 000 + 2 000 000 000 = 3 500 000 000</code> exceeds <code>Integer.MAX_VALUE</code> (2 147 483 647), so it wraps to a negative number and only then is divided by 2. Two safe ways: the unsigned shift <code>&gt;&gt;&gt; 1</code> (the addition still overflows but the high bit is read as unsigned so the result is right) or <code>lo + (hi - lo) / 2</code> (does not overflow when <code>0 ≤ lo ≤ hi</code>, as with array indexes).</li>
<li><strong>1e</strong> — <code>donGia * soLuong</code> is <code>int * int</code>: it overflows <em>before</em> widening to <code>long</code>. Cast one operand first: <code>(long) donGia * soLuong</code>.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — assigning to a <code>long</code> variable and thinking it is safe.</strong> The type of the destination variable does not decide which type the calculation runs in; the type of the <em>operands</em> does. Lines 1a and 1e both assign to or sit next to a <code>long</code> and are still broken. How to avoid it: cast one operand to the wider type <em>before</em> the operation, or use <code>Math.multiplyExact</code>/<code>addExact</code> so overflow becomes an <code>ArithmeticException</code> instead of a silently wrong number.</p></div>

<h3>▶️ Ticket 2 — "== is right sometimes, wrong other times": five strings, one bytecode</h3>
<p><strong>A situation often seen in a team:</strong> a colleague writes <code>if (loai == "java21")</code>, tries it on their machine and it works, pushes it and it fails when the value comes from a request. You must explain it with evidence, not with "strings need equals". The program below creates five string variables with the same content <code>java21</code> in five ways, then adds two experiments about length.</p>
<pre><code class="language-java">/** Lab 2, phieu 2: "== hay equals?" va do dai chuoi. Doan truoc, chay sau. */
class PhieuChuoi {
    static String ghep(String ten, int so, String hau) { return ten + "-" + so + "/" + hau; }

    public static void main(String[] args) {
        String s1 = "java21";
        String s2 = "java" + "21";            // hai hang chuoi
        String p = "java";
        String s3 = p + "21";                 // p la bien thuong
        final String q = "java";
        String s4 = q + "21";                 // q la bien final gan hang
        String s5 = new String("java21");
        System.out.println("2a  s1==s2: " + (s1 == s2) + "   s1==s3: " + (s1 == s3) + "   s1==s4: " + (s1 == s4)
                + "   s1==s5: " + (s1 == s5) + "   s1==s3.intern(): " + (s1 == s3.intern()) + "   s1.equals(s3): " + s1.equals(s3));

        String ten = "a😀b";         // a, mat cuoi, b
        System.out.println("2b  length = " + ten.length() + "   codePointCount = " + ten.codePointCount(0, ten.length()));
        String cat = ten.substring(0, 2);      // cat theo "ky tu"
        System.out.println("    substring(0, 2): length " + cat.length() + ", ky tu thu 2 la 0x" + Integer.toHexString(cat.charAt(1)) + " (nua dau cua cap thay the)");
        int diem = ten.offsetByCodePoints(0, 2);
        System.out.println("    cat theo code point: &#92;"" + ten.substring(0, diem) + "&#92;"  length " + ten.substring(0, diem).length());

        System.out.println("2c  ghep(&#92;"don&#92;", 7, &#92;"A&#92;") = " + ghep("don", 7, "A"));
    }
}</code></pre>
<p><strong>Guess first:</strong> in 2a, which comparisons are <code>true</code>? Then run:</p>
<pre><code class="language-bash">java 02-phieu2-chuoi.java</code></pre>
<div class="out">2a  s1==s2: true   s1==s3: false   s1==s4: true   s1==s5: false   s1==s3.intern(): true   s1.equals(s3): true
2b  length = 4   codePointCount = 3
    substring(0, 2): length 2, ky tu thu 2 la 0xd83d (nua dau cua cap thay the)
    cat theo code point: "a😀"  length 3
2c  ghep("don", 7, "A") = don-7/A</div>
<p>Guessing is not enough; look at the bytecode of <code>main</code> (keeping only the lines that load constants, concatenate and store variables, enough for the first five variables):</p>
<pre><code class="language-bash">javac -d build 02-phieu2-chuoi.java
javap -c -p -cp build PhieuChuoi | grep -E "ldc|invokedynamic|astore|aload"</code></pre>
<div class="out">       0: ldc           #11                 // String java21
       2: astore_1
       3: ldc           #11                 // String java21
       5: astore_2
       6: ldc           #13                 // String java
       8: astore_3
       9: aload_3
      10: invokedynamic #15,  0             // InvokeDynamic #1:makeConcatWithConstants:(Ljava/lang/String;)Ljava/lang/String;
      15: astore        4
      17: ldc           #11                 // String java21
      19: astore        5
      25: ldc           #11                 // String java21
      30: astore        6</div>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Offset 0 → <code>s1</code></span><span class="lz-t"><code>ldc "java21"</code></span><span class="lz-d">Loads the constant straight from the constant pool; the string lives in the string pool.</span></div><div class="lz-step"><span class="lz-k">Offset 3 → <code>s2</code></span><span class="lz-t"><code>ldc "java21"</code></span><span class="lz-d">The source says <code>"java" + "21"</code> but javac has already <em>merged</em> the two constants into <code>"java21"</code> at compile time: the same pool entry as <code>s1</code>.</span></div><div class="lz-step"><span class="lz-k">Offset 9–15 → <code>s3</code></span><span class="lz-t"><code>invokedynamic</code></span><span class="lz-d"><code>p</code> is an ordinary variable, so its value is only known at run time: concatenate at run time, creating a new <code>String</code> outside the pool.</span></div><div class="lz-step"><span class="lz-k">Offset 17 → <code>s4</code></span><span class="lz-t"><code>ldc "java21"</code></span><span class="lz-d"><code>q</code> is a <code>final</code> assigned a constant, so it is a <em>constant variable</em>: javac substitutes the value and merges, just like <code>s2</code>. The variable <code>q</code> does not even generate an instruction in the bytecode.</span></div><div class="lz-step"><span class="lz-k">Offset 21–30 → <code>s5</code></span><span class="lz-t"><code>new String(…)</code></span><span class="lz-d">Always creates a new object (the <code>new</code>, <code>dup</code>, <code>invokespecial</code> lines are filtered out of the excerpt), so <code>s1 == s5</code> is false.</span></div></div>
<p>For 2b and 2c: <code>"a😀b"</code> is 4 UTF-16 units long but only 3 <em>code points</em> (Unicode points), because the emoji lies outside the 16-bit range and takes a <em>surrogate pair</em>. Cutting with <code>substring(0, 2)</code> splits that pair: the second character is <code>0xd83d</code>, the first half of the pair, so no valid letter can be printed. A correct cut goes through <code>offsetByCodePoints</code>. As for 2c: three <code>+</code> signs and three variable operands give just <strong>one</strong> <code>invokedynamic</code> instruction (the mechanism of JEP 280, lesson 2.2); the Java 8 version generates a chain of <code>StringBuilder</code> calls.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I tried it and == works, so I will keep using it".</strong> Two string constants in the same program share a pool entry so <code>==</code> happens to be right; strings coming from a request, a file, a database or a run-time concatenation do not. How to avoid it: always use <code>equals</code> (or <code>"java21".equals(x)</code> so a null <code>x</code> causes no NPE); do not use <code>intern()</code> to "repair" <code>==</code>.</p></div>

<h3>▶️ Ticket 3 — "the key vanishes" and two "immutable" classes that get broken</h3>
<p><strong>A situation often seen in a team:</strong> the counter of discount-code uses lives in a <code>HashMap&lt;MaGiam, Integer&gt;</code>; another piece of code "normalizes" the code (turns <code>TET25</code> into <code>TET26</code>) on <em>the key object itself</em>. From that moment the usage counts are missing and nobody knows why. The program has three experiments: 3a a modified key, 3b two classes holding an array (one leaky, one sealed), 3c passing a reference into a function.</p>
<pre><code class="language-java">import java.util.*;

/** Lab 2, phieu 3: ba lo hong "bat bien gia". Doan truoc, chay sau. */
class PhieuKhoa {
    static class MaGiam {                          // khoa CO THE SUA
        String ma;
        MaGiam(String ma) { this.ma = ma; }
        @Override public boolean equals(Object o) { return o instanceof MaGiam m &amp;&amp; m.ma.equals(ma); }
        @Override public int hashCode() { return ma.hashCode(); }
        @Override public String toString() { return "MaGiam(" + ma + ")"; }
    }

    static class PhienLoi {                        // "bat bien" nhung ca hai dau deu ho
        private final int[] bac;
        PhienLoi(int[] bac) { this.bac = bac; }
        int[] bac() { return bac; }
    }
    static class PhienTot {
        private final int[] bac;
        PhienTot(int[] bac) { this.bac = bac.clone(); }
        int[] bac() { return bac.clone(); }
    }

    static void doiTen(StringBuilder sb) { sb.append("!"); sb = new StringBuilder("moi"); }

    public static void main(String[] args) {
        // 3a. khoa bi sua sau khi put
        Map&lt;MaGiam, Integer&gt; luot = new HashMap&lt;&gt;();
        MaGiam k = new MaGiam("TET25");
        luot.put(k, 100);
        k.ma = "TET26";
        System.out.println("3a  size = " + luot.size());
        System.out.println("    get(k da sua)            = " + luot.get(k));
        System.out.println("    get(MaGiam(&#92;"TET25&#92;"))     = " + luot.get(new MaGiam("TET25")));
        System.out.println("    get(MaGiam(&#92;"TET26&#92;"))     = " + luot.get(new MaGiam("TET26")));
        System.out.println("    duyet entrySet            = " + luot.entrySet());

        // 3b. mang ben trong lop "bat bien"
        int[] nguon = {1, 2, 3};
        PhienLoi loi = new PhienLoi(nguon);
        nguon[0] = 99;
        loi.bac()[1] = 77;
        System.out.println("3b  PhienLoi.bac = " + Arrays.toString(loi.bac()));
        int[] nguon2 = {1, 2, 3};
        PhienTot tot = new PhienTot(nguon2);
        nguon2[0] = 99;
        tot.bac()[1] = 77;
        System.out.println("    PhienTot.bac = " + Arrays.toString(tot.bac()));

        // 3c. truyen tham chieu vao ham
        StringBuilder sb = new StringBuilder("ten");
        doiTen(sb);
        System.out.println("3c  sau doiTen: " + sb);
    }
}</code></pre>
<p><strong>Guess first:</strong> after the key edit, what is <code>size</code> and what do the three <code>get</code> calls return? Then run:</p>
<pre><code class="language-bash">java 03-phieu3-khoa.java</code></pre>
<div class="out">3a  size = 1
    get(k da sua)            = null
    get(MaGiam("TET25"))     = null
    get(MaGiam("TET26"))     = null
    duyet entrySet            = [MaGiam(TET26)=100]
3b  PhienLoi.bac = [99, 77, 3]
    PhienTot.bac = [1, 2, 3]
3c  sau doiTen: ten!</div>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">At <code>put(k, 100)</code></span><span class="lz-t">The node stores <code>hash("TET25")</code></span><span class="lz-d">A <code>Node</code> has a <code>final int hash</code> field, written once and never recomputed.</span></div><div class="lz-step"><span class="lz-k">After <code>k.ma = "TET26"</code></span><span class="lz-t">The key object changes, the node does not</span><span class="lz-d">The node still sits in the bucket for the old hash and still holds <em>the same object</em> <code>k</code>, but <code>k.hashCode()</code> is now that of <code>TET26</code>.</span></div><div class="lz-step"><span class="lz-k"><code>get(k)</code> or <code>get(MaGiam("TET26"))</code></span><span class="lz-t">New hash, usually another bucket</span><span class="lz-d">The new hash usually lands in another bucket, where the node is not found at all. Even if it lands in the same bucket, the node is rejected because <code>first.hash != hash</code>: <code>null</code>.</span></div><div class="lz-step"><span class="lz-k"><code>get(MaGiam("TET25"))</code></span><span class="lz-t">Right bucket, wrong <code>equals</code></span><span class="lz-d">The hash matches the node, but <code>equals</code> compares the lookup key <code>TET25</code> with the stored key which is now <code>TET26</code>: <code>false</code>, so also <code>null</code>.</span></div></div>
<p>The result: the entry is still <em>inside</em> the map (<code>size = 1</code>, iteration still sees it) but can no longer be looked up, cannot be removed (<code>remove</code> goes the same way as <code>get</code>) and is not collected by the GC (the map still holds it): a small leak. For 3b, the class <code>PhienLoi</code> declares <code>private final int[] bac</code> yet leaks at both ends: whoever holds the source array can change the inside, and whoever calls <code>bac()</code> can change the inside; <code>final</code> only stops reassigning the <em>reference</em>, not changing the <em>array contents</em>. <code>PhienTot</code> copies on the way in and on the way out, so both edits have no effect. For 3c: the function receives a <strong>copy of the reference</strong>; <code>append</code> follows that copy to the very same object so the caller sees <code>ten!</code>; whereas <code>sb = new StringBuilder("moi")</code> only changes the copy so the caller does not see it.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "final means immutable".</strong> <code>final</code> on a reference field only forbids reassigning the field. If the object it points to is modifiable (array, <code>List</code>, <code>Date</code>, <code>StringBuilder</code>…) the class can still change through the entry door (constructor) and the exit door (getter). How to avoid it: copy on the way in, copy (or return an immutable version) on the way out, and verify with a program as in Ticket 4.</p></div>

<h3>▶️ Ticket 4 — rewrite <code>Tien</code> and <code>HoaDon</code> to pass the checker</h3>
<p><strong>A situation often seen in a team:</strong> the service's money class was written in a hurry: comparing "2.0 VND" and "2.00 VND" says "different", putting two amounts into a <code>TreeSet</code> makes one swallow the other, and an invoice that is already created still changes its total when someone edits the original list. You receive the faulty classes and a <strong>contract checker that is given</strong> (the parts <code>kiemTien</code>, <code>kiemCong</code>, <code>kiemHoaDon</code>); your job is to fix the two classes until every line prints <code>dat</code>.</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-3-hop-dong-doi-tuong">2.3</a>: two "equal" objects must have the same <code>hashCode</code>, and <code>compareTo(x) == 0</code> should go together with <code>equals(x)</code>. The checker below is the <em>machine version</em> of those rules; your job is to make the classes satisfy them.</p></div>
<pre><code class="language-java">import java.math.BigDecimal;
import java.util.*;

/** Lab 2, phieu 4 (ma khoi dau): lop Tien va HoaDon "tam duoc" -- bo kiem se chi ra no hong o dau. */
class TienLoi {
    // ---------- bo kiem hop dong (cho san, ban khong sua) ----------
    static void kiemTien(String nhan, Tien a, Tien b, Tien c, boolean kyVongBang) {
        List&lt;String&gt; loi = new ArrayList&lt;&gt;();
        if (!a.equals(a)) loi.add("khong phan xa");
        if (a.equals(b) != b.equals(a)) loi.add("khong doi xung");
        if (a.equals(b) &amp;&amp; b.equals(c) &amp;&amp; !a.equals(c)) loi.add("khong bac cau");
        if (a.equals(null)) loi.add("equals(null) tra true");
        if (a.equals(b) != kyVongBang) loi.add("equals(a, b) = " + a.equals(b) + ", ky vong " + kyVongBang);
        if (a.equals(b) &amp;&amp; a.hashCode() != b.hashCode()) loi.add("equals dung ma hashCode khac");
        if (Integer.signum(a.compareTo(b)) != -Integer.signum(b.compareTo(a))) loi.add("compareTo khong doi dau");
        if ((a.compareTo(b) == 0) != a.equals(b)) loi.add("compareTo (" + a.compareTo(b) + ") khong nhat quan voi equals (" + a.equals(b) + ")");
        System.out.println(String.format("%-34s", nhan) + (loi.isEmpty() ? "dat" : "LOI: " + String.join("; ", loi)));
    }

    static void kiemCong() {
        String ket;
        try { new Tien(new BigDecimal("1"), "VND").cong(new Tien(new BigDecimal("1"), "USD")); ket = "LOI: cong VND voi USD khong bi chan"; }
        catch (IllegalArgumentException e) { ket = "dat (" + e.getMessage() + ")"; }
        System.out.println(String.format("%-34s", "cong khac don vi") + ket);
    }

    static void kiemHoaDon() {
        List&lt;Tien&gt; nguon = new ArrayList&lt;&gt;(List.of(new Tien(new BigDecimal("10"), "VND"), new Tien(new BigDecimal("20"), "VND")));
        HoaDon h = new HoaDon("HD1", nguon);
        BigDecimal truoc = h.tong();
        nguon.add(new Tien(new BigDecimal("30"), "VND"));
        String a = h.tong().equals(truoc) ? "dat" : "LOI: nguon bi them 1 dong, tong doi " + truoc + " -&gt; " + h.tong();
        System.out.println(String.format("%-34s", "HoaDon: sua list nguon") + a);
        String b;
        try { h.dong().add(new Tien(new BigDecimal("5"), "VND")); b = "LOI: ben ngoai them duoc vao hoa don, tong = " + h.tong(); }
        catch (UnsupportedOperationException e) { b = "dat (UnsupportedOperationException)"; }
        System.out.println(String.format("%-34s", "HoaDon: dong().add(...)") + b);
    }

    // ---------- lop can sua ----------
    static final class Tien implements Comparable&lt;Tien&gt; {
        private final BigDecimal soTien;
        private final String donVi;
        Tien(BigDecimal soTien, String donVi) { this.soTien = soTien; this.donVi = donVi; }
        BigDecimal soTien() { return soTien; }
        String donVi() { return donVi; }
        Tien cong(Tien o) { return new Tien(soTien.add(o.soTien), donVi); }
        @Override public boolean equals(Object o) { return o instanceof Tien t &amp;&amp; t.soTien.equals(soTien) &amp;&amp; t.donVi.equals(donVi); }
        @Override public int hashCode() { return Objects.hash(soTien, donVi); }
        @Override public int compareTo(Tien o) { return soTien.compareTo(o.soTien); }
    }

    record HoaDon(String ma, List&lt;Tien&gt; dong) {
        BigDecimal tong() { return dong.stream().map(Tien::soTien).reduce(BigDecimal.ZERO, BigDecimal::add); }
    }

    public static void main(String[] args) {
        Tien a = new Tien(new BigDecimal("2.0"), "VND"), b = new Tien(new BigDecimal("2.00"), "VND"), c = new Tien(new BigDecimal("2.000"), "VND");
        kiemTien("2.0 / 2.00 / 2.000 VND", a, b, c, true);
        kiemTien("5 VND / 5 USD", new Tien(new BigDecimal("5"), "VND"), new Tien(new BigDecimal("5"), "USD"), new Tien(new BigDecimal("5"), "EUR"), false);
        kiemTien("1.5 VND / 1.50 VND (cung chuoi)", new Tien(new BigDecimal("1.5"), "VND"), new Tien(new BigDecimal("1.5"), "VND"), new Tien(new BigDecimal("1.5"), "VND"), true);
        kiemCong();
        kiemHoaDon();
    }
}</code></pre>
<pre><code class="language-bash">java 04-tien-loi.java</code></pre>
<div class="out">2.0 / 2.00 / 2.000 VND            LOI: equals(a, b) = false, ky vong true; compareTo (0) khong nhat quan voi equals (false)
5 VND / 5 USD                     LOI: compareTo (0) khong nhat quan voi equals (false)
1.5 VND / 1.50 VND (cung chuoi)   dat
cong khac don vi                  LOI: cong VND voi USD khong bi chan
HoaDon: sua list nguon            LOI: nguon bi them 1 dong, tong doi 30 -&gt; 60
HoaDon: dong().add(...)           LOI: ben ngoai them duoc vao hoa don, tong = 65</div>
<p>Six lines, four different faults. Read each <code>LOI</code> (error) line carefully before fixing (these are "symptoms", not yet "causes"):</p>
<table><thead><tr><th>Line</th><th>Symptom</th><th>Question for you to answer</th></tr></thead><tbody>
<tr><td><code>2.0 / 2.00 / 2.000 VND</code></td><td><code>equals</code> false, <code>compareTo</code> equal to 0</td><td>Why is <code>BigDecimal.equals</code> false while <code>compareTo</code> is right? Where do you normalize so it only has to be done once?</td></tr>
<tr><td><code>5 VND / 5 USD</code></td><td><code>compareTo</code> returns 0 for two different currencies</td><td>Which fields should the ordering include to agree with <code>equals</code>?</td></tr>
<tr><td><code>cong khac don vi</code></td><td>adding VND to USD is not blocked</td><td>Block it with which exception type, and where?</td></tr>
<tr><td><code>HoaDon: sua list nguon</code></td><td>the total changes after the invoice is created</td><td>Which entry door is open?</td></tr>
<tr><td><code>HoaDon: dong().add(...)</code></td><td>outsiders can add lines to the invoice</td><td>Which exit door is open?</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — editing the checker to turn it "green".</strong> When a line says <code>LOI</code>, the big temptation is to change the expectation in the checker. The checker here reflects a <em>business requirement</em> ("2.0 and 2.00 are the same amount of money"), not the code's preference. If you think the requirement is wrong, write it in the report and ask; do not edit silently. Grading runs the original checker.</p></div>

<h3>💡 Hints — open one level at a time</h3>
<p>Try it yourself first. Only read level 1 when stuck, then level 2, then level 3.</p>
<p><strong>Level 1 — direction.</strong> Ticket 1: for each expression ask "<em>what is the type of each operand, in which type does the calculation run, and does the result fit that type?</em>". Ticket 2: ask "<em>is this value already known at compile time or only at run time?</em>". Ticket 3: ask "<em>what information is recorded at <code>put</code> time and never recomputed?</em>". Ticket 4: read each <code>LOI</code> line and ask "<em>who should normalize or copy: the caller or the class itself?</em>" (answer: the class itself, at the entry door).</p>
<p><strong>Level 2 — tools.</strong> Ticket 1: try <code>Math.multiplyExact(donGia, soLuong)</code> and <code>Math.addExact(lo, hi)</code> to see an exception instead of a wrong number. Ticket 2: run <code>javap -c -p</code> and count the lines <code>ldc "java21"</code> against <code>invokedynamic</code>. Ticket 3: add a line printing <code>k.hashCode()</code> before and after the key edit, then read <code>HashMap.getNode</code> in the section "Inside the JVM/JDK". Ticket 4: <code>BigDecimal.setScale(int, RoundingMode)</code> and <code>List.copyOf</code>.</p>
<p><strong>Level 3 — close to the solution.</strong> Ticket 4: (1) in the constructor of <code>Tien</code> write <code>this.soTien = soTien.setScale(2, RoundingMode.HALF_UP)</code>; (2) <code>compareTo</code> compares <code>donVi</code> first, then <code>soTien</code>; (3) <code>cong</code> throws <code>IllegalArgumentException</code> if the <code>donVi</code> differ; (4) in <code>record HoaDon</code> add the compact constructor <code>HoaDon { dong = List.copyOf(dong); }</code>. Note that <code>HALF_UP</code> and scale 2 are <strong>conventions of this exercise</strong>, not laws of Java: real Vietnamese money is usually stored in the smallest unit as a <code>long</code> or with scale 0 (see 2.1).</p>

<h3>🔍 Inside the JVM/JDK: why the tickets give exactly these results</h3>
<p><strong>Ticket 3 lives in one function of <code>HashMap</code>.</strong> Quoted verbatim from <code>HashMap.java</code> (JDK 21), function <code>getNode</code>, lines 573–579, and the class <code>Node</code>, lines 281–285:</p>
<pre><code class="language-java">    final Node&lt;K,V&gt; getNode(Object key) {
        Node&lt;K,V&gt;[] tab; Node&lt;K,V&gt; first, e; int n, hash; K k;
        if ((tab = table) != null &amp;&amp; (n = tab.length) &gt; 0 &amp;&amp;
            (first = tab[(n - 1) &amp; (hash = hash(key))]) != null) {
            if (first.hash == hash &amp;&amp; // always check first node
                ((k = first.key) == key || (key != null &amp;&amp; key.equals(k))))
                return first;</code></pre>
<pre><code class="language-java">    static class Node&lt;K,V&gt; implements Map.Entry&lt;K,V&gt; {
        final int hash;
        final K key;
        V value;
        Node&lt;K,V&gt; next;</code></pre>
<p>Read these two pieces slowly: the bucket index <code>tab[(n - 1) &amp; (hash = hash(key))]</code> is computed from <code>key.hashCode()</code> <strong>of the key being looked up</strong>; the node found must also pass <code>first.hash == hash</code> where <code>hash</code> is a <code>final</code> field written when the node was created; finally <code>key.equals(k)</code> where <code>key</code> is the lookup key and <code>k</code> the stored key. Editing a key after <code>put</code> breaks <em>two</em> checks at once: the new hash usually points to another bucket (and even in the same bucket fails <code>first.hash == hash</code>), and the old hash makes <code>equals</code> false. That is exactly the four lines of 3a.</p>
<p><strong>Ticket 1c and Ticket 4 live in <code>BigDecimal.equals</code></strong> (<code>BigDecimal.java</code>, lines 3226–3232). The line <code>scale != xDec.scale</code> returns <code>false</code> <em>before comparing values</em>:</p>
<pre><code class="language-java">    public boolean equals(Object x) {
        if (!(x instanceof BigDecimal xDec))
            return false;
        if (x == this)
            return true;
        if (scale != xDec.scale)
            return false;</code></pre>
<p>That is why "2.0" (scale 1) and "2.00" (scale 2) are <em>not</em> <code>equals</code>, and their <code>hashCode</code> differs too (the <code>hashCode</code> of <code>BigDecimal</code> adds <code>scale</code> to the result: <code>31*… + scale</code>). To make "the same amount of money are equal" you must <strong>bring every value to one scale at the entry door</strong>, exactly as in the Ticket 4 solution.</p>
<p><strong>Ticket 4 (<code>HoaDon</code>) lives in <code>List.copyOf</code>.</strong> <code>ImmutableCollections.java</code>, function <code>listCopy</code>, lines 168–176:</p>
<pre><code class="language-java">    static &lt;E&gt; List&lt;E&gt; listCopy(Collection&lt;? extends E&gt; coll) {
        if (coll instanceof List12 || (coll instanceof ListN&lt;?&gt; c &amp;&amp; !c.allowNulls)) {
            return (List&lt;E&gt;)coll;
        } else if (coll.isEmpty()) { // implicit nullcheck of coll
            return List.of();
        } else {
            return (List&lt;E&gt;)List.of(coll.toArray());
        }
    }</code></pre>
<p>Two small details that interviewers like to ask: (1) if you already pass an immutable list from the JDK (the first branch) then <code>copyOf</code> <strong>returns it as it is</strong>, without copying — safe because nobody can change it; (2) every other case copies with <code>coll.toArray()</code> and builds a new list, and a <code>null</code> element causes a <code>NullPointerException</code>. This copy is <strong>shallow</strong>: the elements are still the old objects. <code>Tien</code> is immutable so that is harmless; if the elements were modifiable you would have to copy each element.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Layer 1 · <code>final</code> field</span><span class="lz-v">Stops reassigning the reference. Does not stop changing the content of the object it points to.</span></div><div class="lz-layer"><span class="lz-k">Layer 2 · copy on the way in</span><span class="lz-v">The constructor keeps a <em>copy</em> (<code>clone()</code>, <code>List.copyOf</code>) so a caller who keeps the original array/list cannot change the inside.</span></div><div class="lz-layer"><span class="lz-k">Layer 3 · copy (or immutable) on the way out</span><span class="lz-v">Getters return a copy or an immutable instance so the receiver cannot change the state.</span></div><div class="lz-layer"><span class="lz-k">Layer 4 · normalize at the entry door</span><span class="lz-v">All "same meaning" values go to one form (scale 2, NFC) so <code>equals</code> and <code>hashCode</code> match the business meaning.</span></div><div class="lz-layer"><span class="lz-k">Layer 5 · contract checker</span><span class="lz-v">A program that verifies the four layers above, run on every build, because a class that "looks immutable" differs from a class that "has been proven immutable".</span></div></div>

<h3>📝 Grading rubric — total 10 points</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>Passed when</th></tr></thead><tbody>
<tr><td>Ticket 1: five numbers</td><td>1</td><td>one correct sentence per number, pointing at which calculation overflows or <code>equals</code> differing from <code>compareTo</code>; the "My guess" column exists beforehand</td></tr>
<tr><td>Ticket 2: strings and bytecode</td><td>1.5</td><td>five <code>==</code> guessed beforehand; the correct offset of <code>ldc</code> or <code>invokedynamic</code> for each variable; the surrogate pair in 2b explained</td></tr>
<tr><td>Ticket 3: key and immutable class</td><td>1.5</td><td>the four lines of 3a explained with the <code>hash</code> stored in the node and <code>equals</code>; the two open doors of <code>PhienLoi</code> identified; 3c explained as "a copy of the reference"</td></tr>
<tr><td>Ticket 4: rewrite two classes</td><td>2</td><td>the original checker prints <code>dat</code> on all six lines; checker not edited; scale and rounding convention stated</td></tr>
<tr><td>🛠 Milestone 2: two types and checker</td><td>2</td><td>two immutable types with entry-door checks; the contract checker prints <code>dat</code>; ≥ 3 "break it" experiments showing the old version broken and the new one right</td></tr>
<tr><td>🛠 Milestone 2: memory</td><td>1</td><td>formula predicted first, table "predicted / measured / gap" for ≥ 2 variants, each variant in a fresh JVM</td></tr>
<tr><td>Report and honesty</td><td>1</td><td>"My guess" column untouched; every number noted with the JDK version; every gap recorded, none hidden</td></tr>
</tbody></table>

<h3>🚀 Extra challenge</h3>
<ul>
<li>Ticket 1: rewrite 1d and 1e with <code>Math.addExact</code>/<code>multiplyExact</code>, then add a deliberate test for both (catch <code>ArithmeticException</code>). Also try <code>(lo + hi) &gt;&gt;&gt; 1</code> with <code>lo</code> and <code>hi</code> both near <code>Integer.MAX_VALUE</code>: is the result still right, and why? (Hint: the sum must stay below 2<sup>32</sup>.)</li>
<li>Ticket 2: add to the program an "é" written in decomposed form (<code>e</code> + accent) and in composed form; compare <code>equals</code>, <code>length</code>, and see what <code>Normalizer.normalize(…, NFC)</code> does (lesson 2.2 covered normalization).</li>
<li>Ticket 3: turn <code>MaGiam</code> into a <code>record</code> — does the line <code>k.ma = "TET26"</code> still compile? Try it and describe the error message. (The 🧪 Practice section below does exactly this.)</li>
<li>Ticket 4: add <code>Tien.nhan(BigDecimal heSo)</code> and <code>Tien.chia(int phan)</code> that splits an invoice into <code>phan</code> parts <em>whose sum equals the original amount exactly</em> (see how the remainder is allocated in lesson 2.1). Add a line for it to the checker.</li>
<li>Milestone: add variant C — <code>GiaTri</code> holding a <code>String</code> instead of <code>byte[]</code> — and predict the byte count before measuring.</li>
</ul>

<h3>✅ Reference solution (read only after you finish)</h3>
<p>Compare it with <strong>your</strong> report, and stop at wherever they differ. The detailed explanations of Tickets 1–3 already sit right below each ticket's output; this is a condensed version for checking.</p>
<table><thead><tr><th>Ticket</th><th>Short answer</th><th>Evidence</th></tr></thead><tbody>
<tr><td>1a</td><td><code>-1702967296</code> (int) versus <code>2592000000</code> (long)</td><td>2 592 000 000 &gt; 2 147 483 647; subtracting 2<sup>32</sup> (4 294 967 296) gives exactly the printed negative number</td></tr>
<tr><td>1b</td><td><code>true</code>, <code>false</code>, <code>true</code></td><td>the −128..127 cache of <code>Integer.valueOf</code> (lesson 2.1)</td></tr>
<tr><td>1c</td><td><code>0.9999999999999999</code>; <code>BigDecimal</code> <code>1.0</code> but <code>equals("1.00")</code> false</td><td><code>BigDecimal.equals</code> line <code>scale != xDec.scale</code></td></tr>
<tr><td>1d</td><td><code>-397483648</code> (wrong) versus <code>1750000000</code></td><td>3 500 000 000 − 4 294 967 296 = −794 967 296, divided by 2</td></tr>
<tr><td>1e</td><td><code>-1294967296</code> versus <code>3000000000</code></td><td>3 000 000 000 − 4 294 967 296; <code>int * int</code> overflows before assignment</td></tr>
<tr><td>2a</td><td><code>true false true false true true</code></td><td><code>javap</code>: <code>s1</code>, <code>s2</code>, <code>s4</code> all <code>ldc</code> the same constant; <code>s3</code> is <code>invokedynamic</code>; <code>s5</code> is <code>new String</code></td></tr>
<tr><td>2b</td><td>4 units, 3 code points; <code>substring(0, 2)</code> splits the surrogate pair</td><td>the second character prints as <code>0xd83d</code></td></tr>
<tr><td>3a</td><td><code>size = 1</code>; all three <code>get</code> are <code>null</code>; iteration still sees the entry</td><td><code>HashMap.getNode</code>: <code>first.hash == hash</code> and <code>key.equals(k)</code></td></tr>
<tr><td>3b</td><td><code>[99, 77, 3]</code> versus <code>[1, 2, 3]</code></td><td><code>PhienTot</code> has <code>clone()</code> in the constructor and in the getter</td></tr>
<tr><td>3c</td><td><code>ten!</code></td><td>references are passed by value (lesson 2.3)</td></tr>
</tbody></table>
<p><strong>Ticket 4.</strong> The fixed classes (same checker as the faulty version, differing only below the comment "lời giải" — "solution"):</p>
<pre><code class="language-java">    // ---------- loi giai ----------
    static final class Tien implements Comparable&lt;Tien&gt; {
        private final BigDecimal soTien;     // luon scale 2
        private final String donVi;
        private Tien(BigDecimal soTien, String donVi) {
            this.soTien = soTien.setScale(2, RoundingMode.HALF_UP);   // chuan hoa MOT lan, o cua vao
            this.donVi = Objects.requireNonNull(donVi);
        }
        static Tien cua(String soTien, String donVi) { return new Tien(new BigDecimal(soTien), donVi); }
        BigDecimal soTien() { return soTien; }
        String donVi() { return donVi; }
        Tien cong(Tien o) {
            if (!donVi.equals(o.donVi)) throw new IllegalArgumentException("khac don vi: " + donVi + " va " + o.donVi);
            return new Tien(soTien.add(o.soTien), donVi);
        }
        @Override public boolean equals(Object o) { return o instanceof Tien t &amp;&amp; t.soTien.equals(soTien) &amp;&amp; t.donVi.equals(donVi); }
        @Override public int hashCode() { return Objects.hash(soTien, donVi); }
        @Override public int compareTo(Tien o) {
            int c = donVi.compareTo(o.donVi);                        // cung thu tu "don vi roi toi so tien"
            return c != 0 ? c : soTien.compareTo(o.soTien);
        }
    }

    record HoaDon(String ma, List&lt;Tien&gt; dong) {
        HoaDon { dong = List.copyOf(dong); }                          // sao chep VAO, bat bien
        BigDecimal tong() { return dong.stream().map(Tien::soTien).reduce(BigDecimal.ZERO, BigDecimal::add); }
    }</code></pre>
<pre><code class="language-bash">java 05-tien-giai.java</code></pre>
<div class="out">2.0 / 2.00 / 2.000 VND            dat
5 VND / 5 USD                     dat
1.5 VND / 1.50 VND (cung chuoi)   dat
cong khac don vi                  dat (khac don vi: VND va USD)
HoaDon: sua list nguon            dat
HoaDon: dong().add(...)           dat (UnsupportedOperationException)</div>
<p>Four design decisions, each fixing exactly one <code>LOI</code> line:</p>
<ul>
<li><strong>Normalize once at the entry door</strong> (<code>setScale(2, HALF_UP)</code> in the constructor): "2.0", "2.00", "2.000" all become <code>2.00</code>, so <code>equals</code>, <code>hashCode</code> and <code>compareTo</code> all say "equal". If you leave normalization to callers, sooner or later one place forgets. <code>HALF_UP</code> is also <em>silent rounding</em> when it receives 2.005; if the business wants to reject instead of round, use <code>setScale(2)</code> without a rounding mode: it throws <code>ArithmeticException</code> when rounding would be needed.</li>
<li><strong><code>compareTo</code> compares the currency first, then the amount</strong>: "5 VND" and "5 USD" are no longer equal, so <code>compareTo == 0</code> matches <code>equals</code>. The order between two different currencies is arbitrary (here alphabetical) as long as it is consistent; comparing <em>values</em> across two currencies needs an exchange rate and is not the job of <code>compareTo</code>.</li>
<li><strong><code>cong</code> blocks different currencies</strong> with <code>IllegalArgumentException</code>: a caller error (bad argument), not a system fault.</li>
<li><strong><code>HoaDon</code> copies on the way in with <code>List.copyOf</code></strong> in the compact constructor of the <code>record</code>. No copy is needed on the way out: the list is already immutable, <code>dong().add(...)</code> throws <code>UnsupportedOperationException</code>. And since <code>Tien</code> is immutable, the shallow copy is safe enough here.</li>
</ul>
<div class="callout warn"><p><strong>Note:</strong> a <code>dat</code> line only says "no fault seen in the situations the checker thought of", not "no fault exists". The checker above does not try concurrent threads, does not try <code>null</code> in every parameter, does not test that <code>hashCode</code> spreads evenly. To trust it more, add situations; in real life people use dedicated libraries for checking the <code>equals</code>/<code>hashCode</code> contract (not run here).</p></div>

<h3>🛠 Project milestone 2 — immutable key and value types for CTCache</h3>
<p>This part applies to the topic you registered in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-8-bat-dau-tai-day">lesson 0.8</a>. In milestone 1 you learned that one <code>String → String</code> entry costs 177 bytes. Now you decide the <strong>types of the key and of the value</strong>: they are no longer bare <code>String</code>s but two types of your own, immutable, self-checking at the entry door, and provable by a program. Milestone 3 will use exactly these two types as the key and value of your hash table (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-2-hashmap-ben-trong">lesson 3.2</a>).</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Milestone 14 · defence</span><span class="lz-v">answer a committee, including "why is your key immutable"</span></div><div class="lz-layer"><span class="lz-k">Milestones 3–13</span><span class="lz-v">hash table + LRU, annotations, TCP, streams, modules, concurrency, TTL, design patterns, measuring, telling the project</span></div><div class="lz-layer"><span class="lz-k">Milestone 2 · now</span><span class="lz-v">immutable key and value types, contract checker, re-measured memory</span></div><div class="lz-layer"><span class="lz-k">Milestone 1</span><span class="lz-v">one <code>String → String</code> entry costs 177 bytes (measured)</span></div><div class="lz-layer"><span class="lz-k">Milestone 0</span><span class="lz-v">project repository + a working V0 + the verified-claims table</span></div></div>
<h4>✅ Required</h4>
<ol>
<li>Write your topic's <strong>key type</strong>: immutable, <em>checked at the entry door</em> (null, empty, length, forbidden characters) and <em>normalized</em> (which step turns two "same meaning" spellings into one); correct <code>equals</code>/<code>hashCode</code>; <code>Comparable</code> if you need ordering.</li>
<li>Write the <strong>value type</strong>: immutable, copying on the way in and out if it holds an array or list; a <code>toString</code> that does not reveal the content.</li>
<li>Write a <strong>contract checker</strong> (like Ticket 4) for both types, printing <code>dat</code>/<code>LOI</code>, and ≥ 3 <strong>"break it" experiments</strong>: modify the source after creation, modify the returned value, use a modifiable type as a key. Each experiment has both the "old broken type" version and the "new correct type" version so you can see the difference.</li>
<li><strong>Predict then measure</strong> one entry again with the two new types (formula first, <code>Runtime</code> second, each variant in a fresh JVM), compare with the 177 bytes of milestone 1 and cross-check one class with <code>jcmd &lt;pid&gt; GC.class_histogram</code>.</li>
<li>Write <code>docs/kieu-du-lieu.md</code>: the key rules (length, characters, normalization) <strong>with reasons</strong>, a table "type → fields → why immutable", and the checker results.</li>
</ol>
<h4>⭐ Advanced (optional)</h4>
<ul><li>Change the key length limit from "250 UTF-16 units" to "250 UTF-8 bytes" (the encoding used on the wire in chapter 5), and write a test for a key with Vietnamese diacritics and an emoji to see that the two ways of counting differ.</li></ul>
<h4>🧭 What this milestone means for each topic</h4>
<table><thead><tr><th>Topic</th><th>Key / identifier type</th><th>Value / data type</th></tr></thead><tbody>
<tr><td>CTCache (original)</td><td><code>Khoa</code>: a string of 1..250 characters, no whitespace, NFC-normalized</td><td><code>GiaTri</code>: an immutable byte sequence (copy in/out)</td></tr>
<tr><td>Durable job queue</td><td><code>IdViec</code>: an immutable identifier (string or <code>long</code>), format-checked</td><td><code>NoiDungViec</code>: job type + payload bytes, copy in/out</td></tr>
<tr><td>Rate limiter</td><td><code>KhoaNguoiDung</code>: a normalized identifier (same person, two spellings, one key)</td><td><code>CauHinhXo</code>: an immutable record (refill rate, bucket capacity) checking positive values</td></tr>
<tr><td>Chat server</td><td><code>TenPhong</code>/<code>BietDanh</code>: character checks, case normalization by convention</td><td><code>TinNhan</code>: an immutable record (sender, <code>Instant</code>, content), holding no modifiable list</td></tr>
<tr><td>Log analysis tool</td><td><code>KhoaNhom</code>: for example (normalized path, status code)</td><td><code>DongLog</code>: an immutable record (timestamp, level, message)</td></tr>
<tr><td>Your own choice</td><td>The most important identifier type of your topic</td><td>The data type that crosses the most threads in your topic</td></tr>
</tbody></table>
<h4>▶️ Step 1: write the two types and the experiments</h4>
<p class="note-ct">All numbers below were measured on the authoring machine (JDK 21.0.9, macOS arm64, 10 cores). The code uses a <code>record</code> (a record type, JDK 16+) for the key so it gets correct <code>equals</code>/<code>hashCode</code> for free and every field is <code>private final</code>. The commands use <code>javac</code> because the measurement in step 3 needs the same classes <code>Khoa</code> and <code>GiaTri</code> in two programs.</p>
<pre><code class="language-java">import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.util.*;

/** Moc du an 2: kieu KHOA va kieu GIA TRI bat bien cua CTCache + thi nghiem chung minh. */

/** Khoa cua CTCache: chuoi khong rong, &lt;= 250 ky tu, khong khoang trang/ky tu dieu khien, chuan hoa NFC. */
record Khoa(String ten) implements Comparable&lt;Khoa&gt; {
    static final int TOI_DA = 250;
    Khoa {
        Objects.requireNonNull(ten, "khoa null");
        ten = Normalizer.normalize(ten, Normalizer.Form.NFC);
        if (ten.isEmpty() || ten.length() &gt; TOI_DA) throw new IllegalArgumentException("khoa phai dai 1.." + TOI_DA + " ky tu");
        if (ten.codePoints().anyMatch(c -&gt; Character.isWhitespace(c) || Character.isISOControl(c)))
            throw new IllegalArgumentException("khoa khong duoc chua khoang trang hay ky tu dieu khien");
    }
    @Override public int compareTo(Khoa o) { return ten.compareTo(o.ten); }
}

/** Gia tri cua CTCache: day byte bat bien. Sao chep khi vao, sao chep khi ra. */
final class GiaTri {
    private final byte[] byteGoc;
    GiaTri(byte[] b) { this.byteGoc = b.clone(); }                    // byte[] la kieu final -&gt; clone() an toan
    static GiaTri chu(String s) { return new GiaTri(s.getBytes(StandardCharsets.UTF_8)); }
    byte[] bytes() { return byteGoc.clone(); }
    int size() { return byteGoc.length; }
    String chu() { return new String(byteGoc, StandardCharsets.UTF_8); }
    @Override public boolean equals(Object o) { return o instanceof GiaTri g &amp;&amp; Arrays.equals(g.byteGoc, byteGoc); }
    @Override public int hashCode() { return Arrays.hashCode(byteGoc); }
    @Override public String toString() { return "GiaTri[" + byteGoc.length + " byte]"; }
}

class Moc2Kieu {
    static class KhoaDoi {                                            // phien ban "de dai": truong cong khai, sua duoc
        public String ten;
        KhoaDoi(String ten) { this.ten = ten; }
        @Override public boolean equals(Object o) { return o instanceof KhoaDoi k &amp;&amp; k.ten.equals(ten); }
        @Override public int hashCode() { return ten.hashCode(); }
    }

    static String thu(Runnable r) {
        try { r.run(); return "chap nhan"; } catch (RuntimeException e) { return e.getClass().getSimpleName() + ": " + e.getMessage(); }
    }

    public static void main(String[] args) {
        System.out.println("-- 1. ba cach lam khoa --");
        Map&lt;byte[], String&gt; m1 = new HashMap&lt;&gt;();
        m1.put("abc".getBytes(), "v");
        System.out.println("byte[] lam khoa:  get(byte[] cung noi dung) = " + m1.get("abc".getBytes()));

        Map&lt;KhoaDoi, String&gt; m2 = new HashMap&lt;&gt;();
        KhoaDoi kd = new KhoaDoi("user:1");
        m2.put(kd, "v");
        kd.ten = "user:2";
        System.out.println("KhoaDoi sua duoc: get(kd da sua) = " + m2.get(kd) + ", get(new KhoaDoi(&#92;"user:1&#92;")) = " + m2.get(new KhoaDoi("user:1")) + ", size = " + m2.size());

        Map&lt;Khoa, String&gt; m3 = new HashMap&lt;&gt;();
        m3.put(new Khoa("user:1"), "v");
        System.out.println("record Khoa:      get(new Khoa(&#92;"user:1&#92;")) = " + m3.get(new Khoa("user:1")));

        System.out.println("-- 2. cua vao cua Khoa --");
        System.out.println("null          -&gt; " + thu(() -&gt; new Khoa(null)));
        System.out.println("&#92;"&#92;"            -&gt; " + thu(() -&gt; new Khoa("")));
        System.out.println("&#92;"a b&#92;"         -&gt; " + thu(() -&gt; new Khoa("a b")));
        System.out.println("&#92;"a&#92;&#92;tb&#92;"        -&gt; " + thu(() -&gt; new Khoa("a&#92;tb")));
        System.out.println("251 ky tu     -&gt; " + thu(() -&gt; new Khoa("k".repeat(251))));
        System.out.println("250 ky tu     -&gt; " + thu(() -&gt; new Khoa("k".repeat(250))));
        Khoa nfc = new Khoa("Café"), nfd = new Khoa("Café");
        System.out.println("Cafe viet gop vs viet roi: length " + "Café".length() + " vs " + "Café".length() + ", Khoa bang nhau: " + nfc.equals(nfd) + ", length trong Khoa: " + nfd.ten().length());

        System.out.println("-- 3. GiaTri bat bien --");
        byte[] nguon = {1, 2, 3};
        GiaTri g = new GiaTri(nguon);
        nguon[0] = 99;
        byte[] ra = g.bytes();
        ra[1] = 77;
        System.out.println("sau khi sua mang nguon va mang tra ra: " + Arrays.toString(g.bytes()));
        System.out.println("hai GiaTri cung noi dung: equals = " + new GiaTri(new byte[]{1, 2, 3}).equals(g) + ", hashCode bang = " + (new GiaTri(new byte[]{1, 2, 3}).hashCode() == g.hashCode()));
        System.out.println("toString khong lo noi dung: " + GiaTri.chu("mat-khau-123"));

        System.out.println("-- 4. dung lam khoa trong TreeMap va HashSet --");
        TreeMap&lt;Khoa, Integer&gt; cay = new TreeMap&lt;&gt;();
        for (String s : List.of("b", "a", "c")) cay.put(new Khoa(s), s.charAt(0) - 'a');
        System.out.println("TreeMap&lt;Khoa, Integer&gt; = " + cay);
        Set&lt;GiaTri&gt; tap = new HashSet&lt;&gt;(List.of(GiaTri.chu("x"), GiaTri.chu("y")));
        System.out.println("HashSet&lt;GiaTri&gt;.contains(GiaTri.chu(&#92;"x&#92;")) = " + tap.contains(GiaTri.chu("x")));
    }
}</code></pre>
<pre><code class="language-bash">javac -d build 06-moc2-kieu.java
java -cp build Moc2Kieu</code></pre>
<div class="out">-- 1. ba cach lam khoa --
byte[] lam khoa:  get(byte[] cung noi dung) = null
KhoaDoi sua duoc: get(kd da sua) = null, get(new KhoaDoi("user:1")) = null, size = 1
record Khoa:      get(new Khoa("user:1")) = v
-- 2. cua vao cua Khoa --
null          -&gt; NullPointerException: khoa null
""            -&gt; IllegalArgumentException: khoa phai dai 1..250 ky tu
"a b"         -&gt; IllegalArgumentException: khoa khong duoc chua khoang trang hay ky tu dieu khien
"a&#92;tb"        -&gt; IllegalArgumentException: khoa khong duoc chua khoang trang hay ky tu dieu khien
251 ky tu     -&gt; IllegalArgumentException: khoa phai dai 1..250 ky tu
250 ky tu     -&gt; chap nhan
Cafe viet gop vs viet roi: length 4 vs 5, Khoa bang nhau: true, length trong Khoa: 4
-- 3. GiaTri bat bien --
sau khi sua mang nguon va mang tra ra: [1, 2, 3]
hai GiaTri cung noi dung: equals = true, hashCode bang = true
toString khong lo noi dung: GiaTri[12 byte]
-- 4. dung lam khoa trong TreeMap va HashSet --
TreeMap&lt;Khoa, Integer&gt; = {Khoa[ten=a]=0, Khoa[ten=b]=1, Khoa[ten=c]=2}
HashSet&lt;GiaTri&gt;.contains(GiaTri.chu("x")) = true</div>
<p>Read the output group by group:</p>
<ul>
<li><strong>Group 1 — three ways to make a key.</strong> A <code>byte[]</code> key can never be found with another array of the same content, because arrays use the <code>equals</code>/<code>hashCode</code> of <code>Object</code> (address comparison). <code>KhoaDoi</code> loses its key once modified (exactly as in Ticket 3). The record <code>Khoa</code> can be looked up because <code>equals</code> compares values and nobody can change <code>ten</code>.</li>
<li><strong>Group 2 — the entry door.</strong> Empty, too long, containing whitespace or control characters are all rejected with a clear message. The rule "no whitespace" is not a taste: in chapter 5 CTCache talks over a line-oriented text protocol such as <code>SET khoa giatri</code>; a key containing a space or a newline lets a client <em>inject a second command into the same line</em> or shift how the arguments are split — the same family of "data becomes command" faults you meet in many systems. Note the limit: <code>Character.isWhitespace</code> does <em>not</em> treat NBSP (U+00A0) or U+2007 as whitespace, so keys containing them pass this door. For a protocol that splits on space and <code>&#92;n</code>, blocking <code>' '</code>, <code>&#92;r</code> and <code>&#92;n</code> is enough; for a stricter door use <code>Character.isSpaceChar(c) || Character.isWhitespace(c)</code>. Which one to use is a <strong>convention of this project</strong> (the lab code keeps <code>isWhitespace</code>). The number 250 is a <strong>convention of this project</strong>, not a law of Java. The "Cafe" line: the same word "Café" written composed (4 units) and decomposed (5 units) becomes <em>the same key</em> thanks to NFC normalization (lesson 2.2).</li>
<li><strong>Group 3 — <code>GiaTri</code>.</strong> Modifying the source array or the returned array does not change the value; two <code>GiaTri</code> with the same content are <code>equals</code> and have the same <code>hashCode</code>; <code>toString</code> prints only the length, not the content, so logs do not leak passwords.</li>
<li><strong>Group 4</strong> — both types can be used as a <code>TreeMap</code> key (thanks to <code>Comparable</code>) and as <code>HashSet</code> elements without worrying about the contract.</li>
</ul>
<h4>▶️ Step 2: look at the bytecode of the two types</h4>
<pre><code class="language-bash">javap -p -cp build Khoa GiaTri</code></pre>
<div class="out">Compiled from "06-moc2-kieu.java"
final class Khoa extends java.lang.Record implements java.lang.Comparable&lt;Khoa&gt; {
  private final java.lang.String ten;
  static final int TOI_DA;
  Khoa(java.lang.String);
  public int compareTo(Khoa);
  public final java.lang.String toString();
  public final int hashCode();
  public final boolean equals(java.lang.Object);
  public java.lang.String ten();
  public int compareTo(java.lang.Object);
  private static boolean lambda$new$0(int);
}
Compiled from "06-moc2-kieu.java"
final class GiaTri {
  private final byte[] byteGoc;
  GiaTri(byte[]);
  static GiaTri chu(java.lang.String);
  byte[] bytes();
  int size();
  java.lang.String chu();
  public boolean equals(java.lang.Object);
  public int hashCode();
  public java.lang.String toString();
}</div>
<p>Reading it: <code>Khoa</code> is <code>final</code>, extends <code>java.lang.Record</code>, and the field <code>ten</code> is <code>private final</code>; the three methods <code>toString</code>, <code>hashCode</code>, <code>equals</code> are generated by the compiler. The line <code>public int compareTo(java.lang.Object)</code> is a <em>bridge method</em> inserted by <code>javac</code> so the class satisfies the raw <code>Comparable</code>; lesson 4.1 will read it closely. The line <code>lambda$new$0</code> is the lambda expression in the compact constructor. <code>GiaTri</code> is also <code>final</code> and its field <code>byteGoc</code> is <code>private final</code>, and <strong>no</strong> method returns that array directly: <code>bytes()</code> returns a <code>clone()</code>.</p>
<h4>▶️ Step 3: predict with a formula, then measure (each variant in a fresh JVM)</h4>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k"><code>HashMap.Node</code></span><span class="lz-v">12 header + hash 4 + key 4 + value 4 + next 4 = 28 → padded to <strong>32</strong> (as in milestone 1)</span></div><div class="lz-layer"><span class="lz-k">Key: record <code>Khoa</code> + <code>String</code> + <code>byte[]</code></span><span class="lz-v">record: 12 + 4 = 16; <code>String</code> 24; array 16 + 9 = 25 → 32; total <strong>72</strong> (milestone 1: a bare <code>String</code> key was 56)</span></div><div class="lz-layer"><span class="lz-k">Value: <code>GiaTri</code> + <code>byte[]</code></span><span class="lz-v"><code>GiaTri</code>: 12 + 4 = 16; array 16 + 35 = 51 → 56; total <strong>72</strong> (milestone 1: <code>String</code> 24 + array 56 = 80)</span></div><div class="lz-layer"><span class="lz-k">Share of the <code>table</code> array</span><span class="lz-v">524 288 slots × 4 bytes + 16 header, divided by 200 000 entries ≈ <strong>10</strong></span></div><div class="lz-layer"><span class="lz-k">Predicted total</span><span class="lz-v">32 + 72 + 72 + 10 = <strong>186</strong> bytes/entry (compared with 178 predicted and 177 measured for <code>String → String</code>)</span></div></div>
<pre><code class="language-bash">javac -d build 06-moc2-kieu.java 07-moc2-do-bo-nho.java
java -cp build -XX:+UseSerialGC -Xms512m -Xmx512m --add-opens java.base/java.util=ALL-UNNAMED DoKieu A
java -cp build -XX:+UseSerialGC -Xms512m -Xmx512m --add-opens java.base/java.util=ALL-UNNAMED DoKieu B</code></pre>
<div class="out">phuong an A: du doan 178 B/entry (chia bang 10), do duoc 177 B/entry, lech -1</div>
<div class="out">phuong an B: du doan 186 B/entry (chia bang 10), do duoc 186 B/entry, lech 0
 num     #instances         #bytes  class name (module)
   2:        201143        6436576  java.util.HashMap$Node (java.base@21.0.9)
   4:        200000        3200000  GiaTri
   5:        200000        3200000  Khoa
  10:          1567          50144  java.util.concurrent.ConcurrentHashMap$Node (java.base@21.0.9)
 341:             1             16  Khoa$$Lambda/0x0000008001000c30</div>
<p>Two runs, the first line of each (variant A is milestone 1 redone for a fair comparison). The formula predicts <strong>186</strong>, measured <strong>186</strong>; variant A predicted 178, measured 177. The difference between the two variants: the formula says +8 (key +16, value −8), the measurement says +9 (because the A measurement is off by −1 from its formula). The lower part of run B is <code>GC.class_histogram</code>: <code>Khoa</code> 3 200 000 bytes / 200 000 objects = <strong>16</strong>, <code>GiaTri</code> also 16, <code>HashMap$Node</code> 6 436 576 / 201 143 = <strong>32</strong> (201 143 includes our 200 000 plus background objects of the JDK). The last line is one 16-byte lambda object (one instance of a lambda class generated at run time), produced by the compact constructor of <code>Khoa</code> the first time it ran. The model and the tool agree, once more.</p>
<p><strong>The question "what about 5 million entries?"</strong>: 186 × 5 000 000 = 930 000 000 bytes for the table's objects alone (about 0.87 GiB), not counting the free room the garbage collector needs to work (lesson 1.4) and off-heap memory. A reasonable answer in <code>docs/bo-nho.md</code> is "needs a heap clearly larger than 0.87 GiB, start from a few GiB and re-measure with the GC log", not "exactly 0.87 GiB".</p>
<p><strong>Is wrapping the types expensive?</strong> In this scenario each entry costs 8–9 bytes more (two wrapper objects of 16 bytes, but <code>GiaTri</code> drops an intermediate <code>String</code>). What you get back is not measured in bytes: the key cannot be modified, the value does not leak, <code>equals</code> is correct with arrays. Note this is <em>one measured scenario</em> (Latin-1 strings, 200 000 entries, compressed oops on); if your keys differ, measure again instead of applying the number.</p>
<h4>▶️ Compare with Node.js (you run a Node web app)</h4>
<p>In JavaScript, <code>Map</code> compares object keys by <strong>identity</strong>, like <code>HashMap</code> with <code>byte[]</code> in Java; string keys compare by content. An object that people think "immutable" thanks to <code>Object.freeze</code> is only frozen <em>shallowly</em>:</p>
<pre><code class="language-javascript">// Doi chieu Node.js: khoa kieu doi tuong trong Map la theo DANH TINH, khoa la chuoi theo NOI DUNG. Chay: node 08-node-khoa.js
const m = new Map();
m.set([1, 2, 3], "mang");
console.log("Map, khoa la mang [1,2,3]: get([1,2,3]) =", m.get([1, 2, 3]));
const k = { id: 1 };
const m2 = new Map([[k, "doi tuong"]]);
k.id = 2;
console.log("Map, khoa la object da sua id: get(k) =", m2.get(k), "(van tim thay vi so sanh theo danh tinh)");
console.log("Map, khoa la object moi { id: 2 }: get =", m2.get({ id: 2 }));
const o = {};
o[[1, 2, 3]] = "ep thanh chuoi";
console.log("Object, khoa la mang -&gt; ten thuoc tinh:", JSON.stringify(Object.keys(o)));
console.log("'a' === 'a' + '' :", "a" === "a" + "", "| new String('a') === 'a' :", new String("a") === "a");
const s = Object.freeze({ ten: "x", bac: [1, 2] });
s.bac.push(3);
console.log("Object.freeze la nong: bac =", JSON.stringify(s.bac));</code></pre>
<div class="out">Map, khoa la mang [1,2,3]: get([1,2,3]) = undefined
Map, khoa la object da sua id: get(k) = doi tuong (van tim thay vi so sanh theo danh tinh)
Map, khoa la object moi { id: 2 }: get = undefined
Object, khoa la mang -&gt; ten thuoc tinh: ["1,2,3"]
'a' === 'a' + '' : true | new String('a') === 'a' : false
Object.freeze la nong: bac = [1,2,3]</div>
<p>Two lessons that match Java, one detail that differs: a <code>Map</code> with array/object keys compares by reference (so <code>get([1, 2, 3])</code> returns <code>undefined</code>); a modified object key can still be found because the JavaScript <code>Map</code> does not hash by content (unlike <code>HashMap</code>: in Ticket 3 you saw that a modified key is lost); and <code>Object.freeze</code> does not touch the array inside. Using an object as a property name coerces it to a string (<code>"1,2,3"</code>), a "by content" key that many Node programs use, with the risk that two different objects give the same string.</p>
<h4>💡 Hints for the milestone</h4>
<p><strong>Level 1:</strong> for each type, list <em>every path</em> through which outside code can touch its state (constructor, getter, public field, subclass, <code>toString</code>). <strong>Level 2:</strong> for each path write one "break it" experiment line (like group 3 of <code>Moc2Kieu</code>) and confirm the old type breaks and the new type holds. <strong>Level 3:</strong> write into <code>docs/kieu-du-lieu.md</code> the <em>reason</em> for each entry-door rule, because the defence committee at milestone 14 will ask "why 250, why forbid whitespace?" and the answer "it seemed reasonable" will not be enough.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — normalizing in a getter instead of in the constructor.</strong> If <code>Khoa</code> keeps the raw string and only normalizes when <code>equals</code> or <code>hashCode</code> is called, every comparison costs extra work and you will easily forget one place (<code>compareTo</code>, <code>toString</code>…). Normalize <strong>once in the constructor</strong> so every place sees the canonical form. And remember "immutable" is true only when <em>every</em> component is immutable: a <code>record</code> holding a <code>List</code> or an array can still be broken through that component (see 2.3).</p></div>
<h4>🎯 Done when</h4>
<ul><li>Both types of your topic are immutable, checked at the entry door, and your contract checker prints <code>dat</code> for both</li><li>There are ≥ 3 "break it" experiments, each with both the "old type broken" and "new type correct" outputs pasted into the README</li><li><code>docs/bo-nho.md</code> (updated from milestone 1) has a table "predicted / measured / gap" for ≥ 2 variants, each in a fresh JVM, with one <code>GC.class_histogram</code> line (total bytes divided by object count matches the formula)</li><li><code>docs/kieu-du-lieu.md</code> states the reason for each entry-door rule</li></ul>
<h4>📤 Submit</h4>
<ul><li>the repository link + commit/tag of this milestone (containing the two types, the checker, the measuring program, <code>docs/kieu-du-lieu.md</code>, <code>docs/bo-nho.md</code>)</li><li>paste into the README the output of one run of the checker and of the measurer, with the JDK version line</li></ul>
<p>Paste the repository link (and the commit or tag that completes this milestone) into the submission box below this lesson, tick the "Done when" items, then mark the milestone as done.</p>

<h3>💼 How it is done at a company</h3>
<ul>
<li><strong>Code review for "value classes".</strong> The reviewer asks six questions: which fields are <code>final</code> (and is any field an array, <code>List</code>, <code>Date</code>, <code>StringBuilder</code>)? Does the constructor copy? Does a getter return the internal structure directly? Do <code>equals</code>/<code>hashCode</code>/<code>compareTo</code> use the same set of fields? Are "same meaning" values normalized to one form? Does <code>toString</code> expose sensitive data?</li>
<li><strong>Static analysis tools.</strong> Many teams turn on SpotBugs (the warning patterns named <code>EI_EXPOSE_REP</code> and <code>EI_EXPOSE_REP2</code> are exactly "exposing internal representation" in a getter and in a constructor) or the IDE inspections; they catch exactly the kind of fault in Ticket 3. These tools are not run here; you switch them on in your own project.</li>
<li><strong>Money outside Java.</strong> Databases store money in <code>NUMERIC</code> columns (see the <a href="/courses/postgresql">PostgreSQL</a> course), not <code>float</code>. When JSON travels to a browser or Node, JSON numbers are usually read as <code>double</code>, so many APIs send money as a <strong>string</strong> or as an <strong>integer in the smallest unit</strong>; ask your team which convention is in use before you write anything.</li>
<li><strong>Cache keys and map keys.</strong> In real code, cache keys are usually <code>String</code>, <code>Long</code>, <code>UUID</code>, a <code>record</code> or an enum, rarely a hand-written modifiable class. That is not an aesthetic habit: they are already immutable, and immutability also allows sharing between threads without locks (lesson 8.2 covers it in detail).</li>
<li><strong>Contract tests.</strong> Instead of trusting "it is probably right", the team writes a small test like the checker in Ticket 4 for each important value class, or uses a dedicated library for checking the <code>equals</code>/<code>hashCode</code> contract (not run here).</li>
</ul>

<h3>🎤 The interviewer will ask</h3>
<p>The four questions below differ from the usual <code>equals</code>/<code>hashCode</code> ones in <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">the Java and OOP questions of the interview-prep course</a>: each one asks you to prove something with an experiment or with source code.</p>
<p><strong>1. (Fresher)</strong> "If you declare <code>final List&lt;String&gt; ds = new ArrayList&lt;&gt;();</code> is <code>ds</code> immutable?"</p>
<p><strong>Model answer:</strong> No. <code>final</code> locks the <em>variable</em> <code>ds</code> so it cannot point to another list, but the list's content can still be <code>add</code>ed and <code>remove</code>d freely. Real immutability needs an immutable type such as <code>List.of</code>/<code>List.copyOf</code> (trying <code>add</code> throws <code>UnsupportedOperationException</code>, exactly like the last line of Ticket 4). <strong>Deeper "why":</strong> "does <code>List.copyOf</code> always copy?" — No: if the argument is already an immutable JDK list it returns it unchanged (<code>ImmutableCollections.listCopy</code>), because nobody can change it, so sharing is safe. <strong>Common mistake:</strong> saying "final means constant", confusing an <em>immutable reference</em> with an <em>immutable object</em>.</p>
<p><strong>2. (1–2 years)</strong> "Class <code>Tien</code> contains a <code>BigDecimal</code>: how do you write <code>equals</code> and <code>hashCode</code> so that 2.0 and 2.00 are one amount?"</p>
<p><strong>Model answer:</strong> <code>BigDecimal.equals</code> compares the scale too so 2.0 differs from 2.00, while <code>compareTo</code> compares the value. The tidiest way is to <strong>normalize the scale in the constructor</strong> (for example <code>setScale(2, RoundingMode.HALF_UP)</code>) and then use the <code>equals</code>/<code>hashCode</code> of <code>BigDecimal</code> itself; make <code>compareTo</code> compare the same fields as <code>equals</code> (currency first, amount second). <strong>Deeper "why":</strong> "why not use <code>compareTo(...) == 0</code> inside <code>equals</code>?" — because the <code>hashCode</code> of <code>BigDecimal</code> depends on the scale, so two numbers that are "equal" by <code>compareTo</code> can have different <code>hashCode</code>, breaking the contract with <code>HashMap</code>. <strong>Common mistake:</strong> normalizing at the call site instead of inside the class; forgetting that <code>HALF_UP</code> is a business decision.</p>
<p><strong>3. (1–2 years)</strong> "Can you use <code>byte[]</code> as a <code>HashMap</code> key? If you need to, how?"</p>
<p><strong>Model answer:</strong> Syntactically yes, semantically wrong: arrays use the <code>equals</code>/<code>hashCode</code> of <code>Object</code> so they can only be found with <em>the very same array object</em> (group 1 of Milestone 2 gives <code>null</code>). The right way: wrap it in an immutable type that copies on the way in/out and uses <code>Arrays.equals</code>/<code>Arrays.hashCode</code> (like <code>GiaTri</code>), or switch to a type that already has a correct contract such as <code>String</code> or an immutable <code>List</code>. <strong>Deeper "why":</strong> "why copy on the way in, is wrapping not enough?" — because if you keep the caller's own array, they change it and the key "changes" inside the hash table, and you meet the orphan node of Ticket 3 again. <strong>Common mistake:</strong> wrapping without copying; or using <code>new String(bytes)</code> as a key, which corrupts binary data that is not valid text.</p>
<p><strong>4. (3–4 years)</strong> "How do you <em>prove</em> a class is immutable, and why does immutability help sharing between threads?"</p>
<p><strong>Model answer:</strong> Three layers of evidence: (1) read the code/<code>javap -p</code>: every field <code>final</code>, the class <code>final</code>, or every constructor <code>private</code> (plus a static factory), so nobody can subclass to add modifiable state (a package-private constructor is not enough: a class in the same package can still extend it); (2) check each component: arrays/lists/<code>Date</code> are copied in and out, and the other components are immutable too; (3) a test like Ticket 4 and Milestone 2: modify the source, modify the returned value, then see whether the state changed. About threads, JLS §17.5 ("final Field Semantics") guarantees that a thread that sees an object through an ordinary reference still sees <em>the <code>final</code> fields assigned in the constructor</em> with their correct values, provided <code>this</code> does not escape the constructor; there is no changing state so no lock is needed. <strong>Deeper "why":</strong> "what if the object is immutable but the reference to it is an ordinary field?" — the object is safe, but <em>publishing</em> the reference (whether another thread has seen that field assigned yet) still needs <code>volatile</code>, a lock or another safe publication (lesson 8.2). <strong>Common mistake:</strong> thinking "immutable" solves every concurrency problem; forgetting that a <code>record</code> is only <em>shallowly</em> immutable.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>03-phieu3-khoa.java</code> again and paste the 3a lines into your report.</li>
<li>Copy <code>09a-thuc-hanh-record.java</code> (turn <code>MaGiam</code> into <code>record MaGiam(String ma) {}</code>, drop the key-editing line) and run it: the key can be found even with a different object of the same value.</li>
<li>Copy <code>09b-thuc-hanh-loi.java</code> (the same record, with the line <code>k.ma = "TET26";</code> put back) and compile with <code>javac</code>: the compiler stops it at the start, before running.</li>
<li>Write one sentence on why the error in step 3 is a good thing: the fault moves from "silently wrong at run time" to "reported immediately at compile time".</li>
</ol><p><strong>Done when:</strong> step 2 prints exactly <code>get(k) = 100, get(new MaGiam("TET25")) = 100</code> and step 3 prints the message <code>cannot assign a value to final variable ma</code>.</p></div>
<p>The real output of the two steps (the path in the error message depends on where you put the file):</p>
<div class="out">get(k) = 100, get(new MaGiam("TET25")) = 100</div>
<div class="out">chay/jvc-2-4-lab/09b-thuc-hanh-loi.java:6: error: cannot assign a value to final variable ma
        k.ma = "TET26";
         ^
1 error</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Immutable</span><span class="v">An object whose state cannot change after creation, not even through a getter or a parameter that was passed in.</span></div>
<div class="kv"><span class="k">Defensive copy</span><span class="v">Copying modifiable data on the way in or out so outsiders cannot change the inside.</span></div>
<div class="kv"><span class="k">Normalization</span><span class="v">Bringing "same meaning" spellings to one form at the entry door (scale 2, NFC) so <code>equals</code> matches the business meaning.</span></div>
<div class="kv"><span class="k">Contract</span><span class="v">The rules that <code>equals</code>, <code>hashCode</code>, <code>compareTo</code> must follow so collections work correctly.</span></div>
<div class="kv"><span class="k">Surrogate pair</span><span class="v">Two UTF-16 units that together represent one character outside the 16-bit range, such as an emoji.</span></div>
<div class="kv"><span class="k">Constant variable</span><span class="v">A <code>final</code> variable assigned a constant expression; the compiler substitutes the value and merges constant concatenation.</span></div>
<div class="kv"><span class="k">Shallow copy</span><span class="v">Copies the object itself but the elements inside are still the old objects.</span></div>
<div class="kv"><span class="k">Scale</span><span class="v">The part of a <code>BigDecimal</code> that says how many decimal digits it has; <code>equals</code> compares it too.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A calculation runs in the type of its <em>operands</em>, not the type of the destination variable: <code>int * int</code> overflows before it is assigned to a <code>long</code>.</li>
<li><code>==</code> on strings is right only when both sides are the same object: constants merged at compile time are, run-time concatenations or <code>new String</code> are not; <code>javap</code> shows it at once.</li>
<li><code>HashMap</code> stores the <code>hash</code> in the node and compares <code>equals</code> on lookup; editing a key after <code>put</code> leaves the entry there but unreachable.</li>
<li><code>final</code> only locks the reference; real immutability needs copying in, copying (or returning an immutable version) out, and normalizing at the entry door.</li>
<li>A contract checker run by a machine replaces the belief "it is probably right"; but <code>dat</code> only means something for the situations the checker tried.</li>
<li>A structure you can see before you measure: the formula adds bytes to 186 bytes per <code>Khoa → GiaTri</code> entry, and the measurement agrees.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JLS 21 — Chapter 15: Expressions (including constant expressions and arithmetic operators)</span><span class="lc-sub">Read it to see the official rules for merging <code>"java" + "21"</code> at compile time and for overflowing arithmetic.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JLS 21 — Chapter 17: Threads and Locks (including the semantics of final fields)</span><span class="lc-sub">The source of the promise that an immutable object published through an ordinary reference still shows correct final fields.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Javadoc Java SE 21 — BigDecimal</span><span class="lc-sub">The official description of <code>equals</code> (compares the scale too), <code>compareTo</code>, <code>setScale</code> and the rounding modes.</span></span>
</a>
<a class="link-card" href="https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/HashMap.java" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">OpenJDK source — HashMap.java</span><span class="lc-sub">Open the function <code>getNode</code> and the class <code>Node</code> yourself to re-check what Ticket 3 says (line numbers on the master branch may differ from the 21.0.9 version used in this lesson).</span></span>
</a>

</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.4 · Lab chương 2 + Mốc dự án 2</span>
<h2>Bốn phiếu lỗi ở tầng kiểu dữ liệu mà chỉ cần chạy máy là phân xử xong — rồi bạn dựng khoá và giá trị bất biến cho CTCache</h2>
<p class="lead">Bạn nhận bốn "phiếu sự cố" của một dịch vụ hoá đơn: con số sai vì tràn và làm tròn, so sánh chuỗi lúc đúng lúc sai, khoá <code>HashMap</code> "biến mất", và một lớp tiền tệ "bất biến" mà ai cũng bẻ được. Mỗi phiếu chỉ giải được bằng đúng công cụ của một bài chương 2. Xong lab, bạn có một biên bản chẩn đoán có bằng chứng và <strong>Mốc dự án 2</strong>: hai kiểu <code>Khoa</code> và <code>GiaTri</code> bất biến cho cache của bạn, kèm bộ kiểm hợp đồng và số đo bộ nhớ dự đoán trước rồi đo thật.</p>

<h3>🎯 Bối cảnh: dịch vụ hoá đơn, sáng thứ Hai</h3>
<p>Tình huống giả định nhưng rất hay gặp khi đi OJT (thực tập tại doanh nghiệp) ở công ty outsourcing: bạn vào nhóm đang giữ một dịch vụ Spring Boot chạy trong Docker trên VPS, nhận việc đầu tiên là "dọn bốn phiếu lỗi cũ". Mentor chỉ dặn một câu: "Đừng đoán rồi vá bừa. Với mỗi phiếu, <em>ghi điều em nghĩ</em>, chạy máy, rồi ghi <em>điều máy nói</em>. Chỗ nào hai bên lệch là chỗ em chưa hiểu." Buổi phỏng vấn 3–4 năm cũng diễn ra y như vậy: người hỏi đưa một triệu chứng và chờ xem bạn <em>chứng minh</em> được nguyên nhân hay chỉ thuộc lòng.</p>
<div class="callout ok"><p>↪ Đã học ở chương 2 (mỗi bài đưa một công cụ mà lab này dùng lại, không dạy lại):</p><ul>
<li><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-1-primitive-wrapper">2.1 Kiểu nguyên thuỷ và lớp bao</a>: <code>int</code> tràn số mà không báo lỗi; <code>Integer</code> trong −128..127 được dùng chung nên <code>==</code> đúng, ngoài khoảng đó thì sai; <code>double</code> không biểu diễn đúng 0,1; <code>BigDecimal.equals</code> so cả <em>scale</em> (số chữ số sau dấu phẩy).</li>
<li><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-2-string-ben-trong">2.2 String từ bên trong</a>: hằng chuỗi nằm trong string pool; nối chuỗi bằng <code>+</code> biên dịch thành <code>invokedynamic</code>; <code>length()</code> đếm đơn vị UTF-16, không đếm "chữ nhìn thấy".</li>
<li><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-3-hop-dong-doi-tuong">2.3 Hợp đồng đối tượng</a>: <code>equals</code>, <code>hashCode</code>, <code>compareTo</code> phải nhất quán; khoá sửa sau khi <code>put</code> làm nút "mồ côi"; bản sao phòng thủ khi vào và khi ra.</li></ul></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-1-6-lab">bài 1.6</a>: nhịp "đoán → chạy → đối chiếu → giải thích" và cách đo một entry bằng công thức rồi bằng <code>GC.class_histogram</code>. Lab này dùng lại đúng nhịp đó. Ngoài web, PRO192 cũng có bài săn lỗi <code>equals</code> và hoá đơn bất biến (<a href="/courses/object-oriented-programming/learn?lessonSlug=pro192-cs4-on">CS.4</a>); lab này khác ở chỗ bạn phải <em>chứng minh bằng chương trình kiểm</em> chứ không chỉ đọc mã và thấy sai.</p></div>

<h3>✅ Yêu cầu bắt buộc (phần Lab)</h3>
<ol>
<li>Tạo thư mục <code>lab2/</code>, chép (hoặc gõ lại) bốn chương trình của bốn phiếu và một tệp <code>bien-ban.md</code>.</li>
<li><strong>Trước khi chạy mỗi phiếu</strong>, điền cột "Tôi đoán" trong <code>bien-ban.md</code> (bảng ở mục sau). Không sửa cột đó sau khi chạy.</li>
<li>Phiếu 1: giải thích năm con số sai (1a–1e) bằng đúng một câu mỗi con số, nêu rõ <em>phép tính nào tràn ở bước nào</em>.</li>
<li>Phiếu 2: dự đoán năm phép <code>==</code> giữa các chuỗi, rồi chứng minh bằng <code>javap -c</code> chứ không bằng thuộc lòng: dòng nào tải thẳng hằng, dòng nào gọi <code>invokedynamic</code>.</li>
<li>Phiếu 3: nói đúng vì sao ba lệnh <code>get</code> sau khi sửa khoá đều ra <code>null</code> dù <code>size</code> vẫn là 1; chỉ ra hai đường để lớp "bất biến" bị bẻ; giải thích vì sao <code>doiTen</code> không đổi được biến của nơi gọi.</li>
<li>Phiếu 4: sửa lớp <code>Tien</code> và <code>HoaDon</code> cho tới khi bộ kiểm hợp đồng in <code>dat</code> ở mọi dòng. Bộ kiểm cho sẵn, bạn không được sửa bộ kiểm.</li>
<li>Làm <strong>🛠 Mốc dự án 2</strong> (phần cuối) cho đề tài của bạn và nộp như mục "Nộp bài".</li>
</ol>

<h3>🧭 Quy trình bạn lặp bốn lần, và bản đồ bốn phiếu</h3>
<p>Bước "đoán" nghe thừa nhưng là bước giá trị nhất. Nếu chỉ chạy rồi đọc kết quả, đầu bạn sẽ gật gù với mọi thứ ("à đúng rồi"). Nếu đoán đã viết ra giấy, chỗ lệch nổi lên như vết mực, và đó mới là chỗ bạn học thật.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đoán bằng lời</span><span class="lz-d">Viết vào <code>bien-ban.md</code>: "tôi nghĩ nó in …, vì …". Một câu, có con số hoặc tên dòng cụ thể.</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chạy một lần, giữ nguyên output</span><span class="lz-d">Lưu ra tệp <code>.txt</code>, đừng gõ lại kết quả bằng tay; chép từ tệp.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">So từng dòng</span><span class="lz-d">Đánh dấu khớp / lệch. Lệch là tin tốt: bạn vừa tìm ra một giả định sai.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Giải thích bằng chứng cứ</span><span class="lz-d">Chỉ vào một dòng <code>javap</code>, một dòng mã JDK, hoặc một dòng output. "Em nghĩ vậy" không phải chứng cứ.</span></div></div>
<table><thead><tr><th>Phiếu</th><th>Bài chương 2 được dùng lại</th><th>Câu hỏi</th><th>Tôi đoán (điền trước khi chạy)</th></tr></thead><tbody>
<tr><td>1</td><td>2.1 kiểu nguyên thuỷ</td><td>Năm con số báo cáo ra sai: phép tính nào tràn hay làm tròn ở đâu?</td><td>…</td></tr>
<tr><td>2</td><td>2.2 String</td><td>Năm phép <code>==</code> giữa chuỗi: cái nào <code>true</code>? <code>javap</code> thấy gì ở mỗi cái?</td><td>…</td></tr>
<tr><td>3</td><td>2.3 hợp đồng đối tượng</td><td>Khoá bị sửa rồi còn tìm được không? Lớp "bất biến" bị bẻ ở đâu?</td><td>…</td></tr>
<tr><td>4</td><td>2.1 + 2.3</td><td>Lớp <code>Tien</code> và <code>HoaDon</code> vi phạm hợp đồng nào? Sửa thế nào?</td><td>…</td></tr>
</tbody></table>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Phiếu 1 — "báo cáo tuần ra số lạ" (bài 2.1)</div><div class="lz-nsub">Công cụ: chạy chương trình, cộng bằng tay phần tràn. Chứng cứ: giá trị <code>int</code> âm, <code>equals</code> so với <code>compareTo</code>.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Phiếu 2 — "== lúc đúng lúc sai" (bài 2.2)</div><div class="lz-nsub">Công cụ: <code>javap -c</code>. Chứng cứ: lệnh <code>ldc</code> (tải hằng) khác <code>invokedynamic</code> (nối lúc chạy).</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Phiếu 3 — "khoá biến mất, lớp bất biến bị bẻ" (bài 2.3)</div><div class="lz-nsub">Công cụ: chạy + đọc <code>HashMap.getNode</code> trong mã JDK. Chứng cứ: so sánh <code>hash</code> lưu sẵn trong nút.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Phiếu 4 — viết lại <code>Tien</code>, <code>HoaDon</code> (bài 2.1 + 2.3)</div><div class="lz-nsub">Công cụ: bộ kiểm hợp đồng cho sẵn. Chứng cứ: mọi dòng in <code>dat</code>.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">🛠 Mốc dự án 2 — kiểu khoá và giá trị bất biến của CTCache</div><div class="lz-nsub">Công cụ: bộ kiểm, thí nghiệm "phá", <code>Runtime</code>, <code>jcmd GC.class_histogram</code>. Chứng cứ: dự đoán so với số đo.</div></div></div></div>
<p class="note-ct">Mọi output trong bài là kết quả của lần chạy thật trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi); máy bạn sẽ khác ở thời gian và vài số nhỏ, nhưng các kết quả ở đây (tràn số, <code>==</code>, hợp đồng) là xác định, không phụ thuộc máy; riêng số byte một entry phụ thuộc JVM và cờ compressed oops (bài 1.3), không phụ thuộc máy. Văn bản trong output cố ý viết không dấu để không lệ thuộc bảng mã của terminal.</p>

<h3>▶️ Phiếu 1 — "báo cáo tuần ra số lạ": năm phép tính</h3>
<p><strong>Tình huống hay gặp trong nhóm:</strong> báo cáo tuần có năm con số khiến kế toán nhắn lại. Chương trình dưới đây gom năm đoạn mã "trông vô tội" từ mã thật của các dịch vụ kiểu này: hạn dùng mã giảm giá, so sánh mã đơn hàng lấy từ danh sách, cộng tiền lẻ, tìm vị trí giữa trong tìm kiếm nhị phân, và thành tiền. <strong>Đoán trước</strong>: dòng nào in số bạn không ngờ, và vì sao.</p>
<pre><code class="language-java">import java.math.BigDecimal;
import java.util.*;

/** Lab 2, phieu 1: nam "con so sai" trong bao cao tuan. Doan truoc, chay sau. */
class PhieuSo {
    public static void main(String[] args) {
        // 1a. han dung voucher: 30 ngay doi ra mili giay
        int msSai = 1000 * 60 * 60 * 24 * 30;
        long msDung = 1000L * 60 * 60 * 24 * 30;
        System.out.println("1a  30 ngay = " + msSai + " ms (int)  |  " + msDung + " ms (long)");

        // 1b. ma don hang lay tu List&lt;Integer&gt;
        List&lt;Integer&gt; ids = List.of(100, 100, 1000, 1000);
        System.out.println("1b  ids[0]==ids[1]: " + (ids.get(0) == ids.get(1))
                + "   ids[2]==ids[3]: " + (ids.get(2) == ids.get(3))
                + "   ids[2].equals(ids[3]): " + ids.get(2).equals(ids.get(3)));

        // 1c. cong 10 lan gia 0,1
        double d = 0;
        BigDecimal b = BigDecimal.ZERO;
        for (int i = 0; i &lt; 10; i++) { d += 0.1; b = b.add(new BigDecimal("0.1")); }
        System.out.println("1c  double: " + d + "  (== 1.0 ? " + (d == 1.0) + ")");
        System.out.println("    BigDecimal: " + b + "  equals(&#92;"1.00&#92;") ? " + b.equals(new BigDecimal("1.00"))
                + "  compareTo(&#92;"1.00&#92;") = " + b.compareTo(new BigDecimal("1.00")));

        // 1d. phan tu giua cua tim kiem nhi phan
        int lo = 1_500_000_000, hi = 2_000_000_000;
        System.out.println("1d  (lo + hi) / 2 = " + (lo + hi) / 2 + "   (lo + hi) &gt;&gt;&gt; 1 = " + ((lo + hi) &gt;&gt;&gt; 1) + "   lo + (hi - lo) / 2 = " + (lo + (hi - lo) / 2));

        // 1e. thanh tien = don gia * so luong
        int donGia = 3_000_000, soLuong = 1000;
        long sai = donGia * soLuong;
        long dung = (long) donGia * soLuong;
        System.out.println("1e  donGia * soLuong gan vao long: " + sai + "  |  (long) donGia * soLuong: " + dung);
    }
}</code></pre>
<pre><code class="language-bash">java 01-phieu1-so.java</code></pre>
<div class="out">1a  30 ngay = -1702967296 ms (int)  |  2592000000 ms (long)
1b  ids[0]==ids[1]: true   ids[2]==ids[3]: false   ids[2].equals(ids[3]): true
1c  double: 0.9999999999999999  (== 1.0 ? false)
    BigDecimal: 1.0  equals("1.00") ? false  compareTo("1.00") = 0
1d  (lo + hi) / 2 = -397483648   (lo + hi) &gt;&gt;&gt; 1 = 1750000000   lo + (hi - lo) / 2 = 1750000000
1e  donGia * soLuong gan vao long: -1294967296  |  (long) donGia * soLuong: 3000000000</div>
<p>Soi từng dòng, mỗi dòng một câu chẩn đoán:</p>
<ul>
<li><strong>1a</strong> — Ba hằng số <code>1000 * 60 * 60 * 24 * 30</code> đều là <code>int</code>, nên cả chuỗi phép nhân chạy trong <code>int</code> và <em>quay vòng</em> (tràn) <strong>trước</strong> khi gán. Trình biên dịch không báo gì. Chỉ cần một toán hạng là <code>1000L</code>, cả biểu thức thành <code>long</code>. Hạn dùng "âm" nghĩa là mã đã hết hạn ngay khi tạo.</li>
<li><strong>1b</strong> — <code>List.of(100, 100, 1000, 1000)</code> tự động đóng hộp bằng <code>Integer.valueOf</code>: 100 nằm trong vùng cache nên hai phần tử là <em>cùng một đối tượng</em>; 1000 ngoài vùng nên là hai đối tượng khác nhau. <code>==</code> so địa chỉ, <code>equals</code> so giá trị.</li>
<li><strong>1c</strong> — <code>0,1</code> không có biểu diễn nhị phân đúng, mười lần cộng cho <code>0.9999999999999999</code>. <code>BigDecimal</code> cho đúng <code>1.0</code>, nhưng <code>equals("1.00")</code> vẫn <code>false</code> vì scale 1 khác scale 2; <code>compareTo</code> trả 0 vì so <em>giá trị</em>.</li>
<li><strong>1d</strong> — <code>1 500 000 000 + 2 000 000 000 = 3 500 000 000</code> vượt <code>Integer.MAX_VALUE</code> (2 147 483 647), nên quay vòng thành số âm rồi mới chia 2. Hai cách an toàn: dịch bit không dấu <code>&gt;&gt;&gt; 1</code> (cộng vẫn tràn nhưng bit cao được đọc như không dấu nên kết quả đúng) hoặc <code>lo + (hi - lo) / 2</code> (không tràn khi <code>0 ≤ lo ≤ hi</code>, đúng với chỉ số mảng).</li>
<li><strong>1e</strong> — <code>donGia * soLuong</code> là <code>int * int</code>: tràn <em>trước</em> khi nới sang <code>long</code>. Ép một toán hạng trước: <code>(long) donGia * soLuong</code>.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gán vào biến <code>long</code> rồi tưởng đã an toàn.</strong> Kiểu của biến đích không quyết định phép tính chạy trong kiểu nào; kiểu của <em>toán hạng</em> mới quyết định. Dòng 1a và 1e đều gán vào <code>long</code> hoặc đặt cạnh <code>long</code> mà vẫn hỏng. Cách tránh: ép một toán hạng sang kiểu rộng <em>trước</em> phép tính, hoặc dùng <code>Math.multiplyExact</code>/<code>addExact</code> để tràn thành <code>ArithmeticException</code> thay vì số sai im lặng.</p></div>

<h3>▶️ Phiếu 2 — "== lúc đúng lúc sai": năm chuỗi, một bản bytecode</h3>
<p><strong>Tình huống hay gặp trong nhóm:</strong> một đồng nghiệp viết <code>if (loai == "java21")</code>, thử trên máy thấy chạy đúng, đẩy lên thì sai khi giá trị đến từ request. Bạn cần giải thích bằng chứng cứ, không bằng "chuỗi thì phải dùng equals". Chương trình dưới tạo năm biến chuỗi cùng nội dung <code>java21</code> bằng năm cách, rồi thêm hai thử nghiệm về độ dài.</p>
<pre><code class="language-java">/** Lab 2, phieu 2: "== hay equals?" va do dai chuoi. Doan truoc, chay sau. */
class PhieuChuoi {
    static String ghep(String ten, int so, String hau) { return ten + "-" + so + "/" + hau; }

    public static void main(String[] args) {
        String s1 = "java21";
        String s2 = "java" + "21";            // hai hang chuoi
        String p = "java";
        String s3 = p + "21";                 // p la bien thuong
        final String q = "java";
        String s4 = q + "21";                 // q la bien final gan hang
        String s5 = new String("java21");
        System.out.println("2a  s1==s2: " + (s1 == s2) + "   s1==s3: " + (s1 == s3) + "   s1==s4: " + (s1 == s4)
                + "   s1==s5: " + (s1 == s5) + "   s1==s3.intern(): " + (s1 == s3.intern()) + "   s1.equals(s3): " + s1.equals(s3));

        String ten = "a😀b";         // a, mat cuoi, b
        System.out.println("2b  length = " + ten.length() + "   codePointCount = " + ten.codePointCount(0, ten.length()));
        String cat = ten.substring(0, 2);      // cat theo "ky tu"
        System.out.println("    substring(0, 2): length " + cat.length() + ", ky tu thu 2 la 0x" + Integer.toHexString(cat.charAt(1)) + " (nua dau cua cap thay the)");
        int diem = ten.offsetByCodePoints(0, 2);
        System.out.println("    cat theo code point: &#92;"" + ten.substring(0, diem) + "&#92;"  length " + ten.substring(0, diem).length());

        System.out.println("2c  ghep(&#92;"don&#92;", 7, &#92;"A&#92;") = " + ghep("don", 7, "A"));
    }
}</code></pre>
<p><strong>Đoán trước:</strong> trong 2a, phép nào <code>true</code>? Rồi chạy:</p>
<pre><code class="language-bash">java 02-phieu2-chuoi.java</code></pre>
<div class="out">2a  s1==s2: true   s1==s3: false   s1==s4: true   s1==s5: false   s1==s3.intern(): true   s1.equals(s3): true
2b  length = 4   codePointCount = 3
    substring(0, 2): length 2, ky tu thu 2 la 0xd83d (nua dau cua cap thay the)
    cat theo code point: "a😀"  length 3
2c  ghep("don", 7, "A") = don-7/A</div>
<p>Chỉ đoán thì chưa đủ; xem bytecode của <code>main</code> (chỉ giữ các dòng tải hằng, nối chuỗi và lưu biến, đủ cho năm biến đầu):</p>
<pre><code class="language-bash">javac -d build 02-phieu2-chuoi.java
javap -c -p -cp build PhieuChuoi | grep -E "ldc|invokedynamic|astore|aload"</code></pre>
<div class="out">       0: ldc           #11                 // String java21
       2: astore_1
       3: ldc           #11                 // String java21
       5: astore_2
       6: ldc           #13                 // String java
       8: astore_3
       9: aload_3
      10: invokedynamic #15,  0             // InvokeDynamic #1:makeConcatWithConstants:(Ljava/lang/String;)Ljava/lang/String;
      15: astore        4
      17: ldc           #11                 // String java21
      19: astore        5
      25: ldc           #11                 // String java21
      30: astore        6</div>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Offset 0 → <code>s1</code></span><span class="lz-t"><code>ldc "java21"</code></span><span class="lz-d">Tải thẳng hằng từ constant pool; chuỗi nằm trong string pool.</span></div><div class="lz-step"><span class="lz-k">Offset 3 → <code>s2</code></span><span class="lz-t"><code>ldc "java21"</code></span><span class="lz-d">Mã nguồn viết <code>"java" + "21"</code> nhưng javac đã <em>gộp sẵn</em> hai hằng thành <code>"java21"</code> lúc biên dịch: cùng mục pool với <code>s1</code>.</span></div><div class="lz-step"><span class="lz-k">Offset 9–15 → <code>s3</code></span><span class="lz-t"><code>invokedynamic</code></span><span class="lz-d"><code>p</code> là biến thường nên giá trị chỉ biết lúc chạy: nối lúc chạy, tạo <code>String</code> mới ngoài pool.</span></div><div class="lz-step"><span class="lz-k">Offset 17 → <code>s4</code></span><span class="lz-t"><code>ldc "java21"</code></span><span class="lz-d"><code>q</code> là <code>final</code> được gán một hằng nên là <em>biến hằng</em> (constant variable): javac thay thẳng giá trị rồi gộp, giống <code>s2</code>. Biến <code>q</code> thậm chí không sinh lệnh nào trong bytecode.</span></div><div class="lz-step"><span class="lz-k">Offset 21–30 → <code>s5</code></span><span class="lz-t"><code>new String(…)</code></span><span class="lz-d">Luôn tạo đối tượng mới (các dòng <code>new</code>, <code>dup</code>, <code>invokespecial</code> đã lọc khỏi bản trích), nên <code>s1 == s5</code> sai.</span></div></div>
<p>Với 2b và 2c: <code>"a😀b"</code> dài 4 đơn vị UTF-16 nhưng chỉ 3 <em>code point</em> (điểm mã Unicode), vì emoji nằm ngoài vùng 16 bit nên chiếm một <em>cặp thay thế</em> (surrogate pair). Cắt <code>substring(0, 2)</code> chẻ đôi cặp đó: ký tự thứ hai là <code>0xd83d</code>, nửa đầu của cặp, nên không in ra được chữ nào hợp lệ. Cắt đúng chỗ phải đi qua <code>offsetByCodePoints</code>. Còn 2c: ba dấu <code>+</code> và ba toán hạng biến chỉ cho <strong>một</strong> lệnh <code>invokedynamic</code> (cơ chế của JEP 280, bài 2.2); bản Java 8 sinh chuỗi lệnh <code>StringBuilder</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "thử trên máy thấy == chạy đúng nên cứ dùng".</strong> Hai chuỗi hằng trong cùng chương trình dùng chung mục pool nên <code>==</code> tình cờ đúng; chuỗi đến từ request, tệp, cơ sở dữ liệu hay phép nối lúc chạy thì không. Cách tránh: luôn <code>equals</code> (hoặc <code>"java21".equals(x)</code> để không bị NPE khi <code>x</code> null); đừng dùng <code>intern()</code> để "chữa" <code>==</code>.</p></div>

<h3>▶️ Phiếu 3 — "khoá biến mất" và hai lớp "bất biến" bị bẻ</h3>
<p><strong>Tình huống hay gặp trong nhóm:</strong> bộ đếm lượt dùng mã giảm giá lưu trong <code>HashMap&lt;MaGiam, Integer&gt;</code>; một đoạn code khác "chuẩn hoá" mã (đổi <code>TET25</code> thành <code>TET26</code>) trên <em>chính đối tượng khoá</em>. Từ lúc đó đếm lượt thiếu và không ai biết vì sao. Chương trình có ba thí nghiệm: 3a khoá bị sửa, 3b hai lớp giữ mảng (một lớp hở, một lớp kín), 3c truyền tham chiếu vào hàm.</p>
<pre><code class="language-java">import java.util.*;

/** Lab 2, phieu 3: ba lo hong "bat bien gia". Doan truoc, chay sau. */
class PhieuKhoa {
    static class MaGiam {                          // khoa CO THE SUA
        String ma;
        MaGiam(String ma) { this.ma = ma; }
        @Override public boolean equals(Object o) { return o instanceof MaGiam m &amp;&amp; m.ma.equals(ma); }
        @Override public int hashCode() { return ma.hashCode(); }
        @Override public String toString() { return "MaGiam(" + ma + ")"; }
    }

    static class PhienLoi {                        // "bat bien" nhung ca hai dau deu ho
        private final int[] bac;
        PhienLoi(int[] bac) { this.bac = bac; }
        int[] bac() { return bac; }
    }
    static class PhienTot {
        private final int[] bac;
        PhienTot(int[] bac) { this.bac = bac.clone(); }
        int[] bac() { return bac.clone(); }
    }

    static void doiTen(StringBuilder sb) { sb.append("!"); sb = new StringBuilder("moi"); }

    public static void main(String[] args) {
        // 3a. khoa bi sua sau khi put
        Map&lt;MaGiam, Integer&gt; luot = new HashMap&lt;&gt;();
        MaGiam k = new MaGiam("TET25");
        luot.put(k, 100);
        k.ma = "TET26";
        System.out.println("3a  size = " + luot.size());
        System.out.println("    get(k da sua)            = " + luot.get(k));
        System.out.println("    get(MaGiam(&#92;"TET25&#92;"))     = " + luot.get(new MaGiam("TET25")));
        System.out.println("    get(MaGiam(&#92;"TET26&#92;"))     = " + luot.get(new MaGiam("TET26")));
        System.out.println("    duyet entrySet            = " + luot.entrySet());

        // 3b. mang ben trong lop "bat bien"
        int[] nguon = {1, 2, 3};
        PhienLoi loi = new PhienLoi(nguon);
        nguon[0] = 99;
        loi.bac()[1] = 77;
        System.out.println("3b  PhienLoi.bac = " + Arrays.toString(loi.bac()));
        int[] nguon2 = {1, 2, 3};
        PhienTot tot = new PhienTot(nguon2);
        nguon2[0] = 99;
        tot.bac()[1] = 77;
        System.out.println("    PhienTot.bac = " + Arrays.toString(tot.bac()));

        // 3c. truyen tham chieu vao ham
        StringBuilder sb = new StringBuilder("ten");
        doiTen(sb);
        System.out.println("3c  sau doiTen: " + sb);
    }
}</code></pre>
<p><strong>Đoán trước:</strong> sau khi sửa khoá, <code>size</code> bằng bao nhiêu và ba lệnh <code>get</code> trả gì? Rồi chạy:</p>
<pre><code class="language-bash">java 03-phieu3-khoa.java</code></pre>
<div class="out">3a  size = 1
    get(k da sua)            = null
    get(MaGiam("TET25"))     = null
    get(MaGiam("TET26"))     = null
    duyet entrySet            = [MaGiam(TET26)=100]
3b  PhienLoi.bac = [99, 77, 3]
    PhienTot.bac = [1, 2, 3]
3c  sau doiTen: ten!</div>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Lúc <code>put(k, 100)</code></span><span class="lz-t">Nút lưu <code>hash("TET25")</code></span><span class="lz-d">Nút <code>Node</code> có trường <code>final int hash</code>, ghi một lần, không bao giờ tính lại.</span></div><div class="lz-step"><span class="lz-k">Sau <code>k.ma = "TET26"</code></span><span class="lz-t">Đối tượng khoá đổi, nút thì không</span><span class="lz-d">Nút vẫn nằm ở ngăn theo hash cũ, vẫn giữ <em>cùng đối tượng</em> <code>k</code>, nhưng <code>k.hashCode()</code> bây giờ là của <code>TET26</code>.</span></div><div class="lz-step"><span class="lz-k"><code>get(k)</code> hoặc <code>get(MaGiam("TET26"))</code></span><span class="lz-t">Băm mới, thường là ngăn khác</span><span class="lz-d">Hash mới thường rơi vào ngăn khác, nơi không tìm ra nút. Kể cả trùng ngăn, nút vẫn bị loại vì <code>first.hash != hash</code>: <code>null</code>.</span></div><div class="lz-step"><span class="lz-k"><code>get(MaGiam("TET25"))</code></span><span class="lz-t">Đúng ngăn, sai <code>equals</code></span><span class="lz-d">Hash khớp nút, nhưng <code>equals</code> so khoá tra cứu <code>TET25</code> với khoá lưu giờ là <code>TET26</code>: <code>false</code>, nên cũng <code>null</code>.</span></div></div>
<p>Kết quả: mục vẫn <em>nằm trong</em> map (<code>size = 1</code>, duyệt vẫn thấy) nhưng không còn tra được, không xoá được (<code>remove</code> đi cùng đường với <code>get</code>) và không bị GC thu (map vẫn giữ nó): một rò rỉ nhỏ. Với 3b, lớp <code>PhienLoi</code> khai báo <code>private final int[] bac</code> mà vẫn thủng hai đầu: ai giữ mảng nguồn sửa được bên trong, ai gọi <code>bac()</code> cũng sửa được bên trong; <code>final</code> chỉ chặn việc gán lại <em>tham chiếu</em>, không chặn việc sửa <em>nội dung mảng</em>. <code>PhienTot</code> sao chép khi vào và khi ra nên cả hai lần sửa đều vô hiệu. Với 3c: hàm nhận một <strong>bản sao của tham chiếu</strong>; <code>append</code> đi theo bản sao đó tới đúng đối tượng nên nơi gọi thấy <code>ten!</code>; còn <code>sb = new StringBuilder("moi")</code> chỉ đổi bản sao nên nơi gọi không thấy.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "final nghĩa là bất biến".</strong> <code>final</code> trên trường tham chiếu chỉ cấm gán lại trường. Nếu đối tượng nó trỏ tới sửa được (mảng, <code>List</code>, <code>Date</code>, <code>StringBuilder</code>…) thì lớp vẫn đổi được qua cửa vào (hàm tạo) và cửa ra (getter). Cách tránh: sao chép khi vào, sao chép (hoặc trả bản bất biến) khi ra, và kiểm bằng chương trình như Phiếu 4.</p></div>

<h3>▶️ Phiếu 4 — viết lại <code>Tien</code> và <code>HoaDon</code> cho qua bộ kiểm</h3>
<p><strong>Tình huống hay gặp trong nhóm:</strong> lớp tiền tệ của dịch vụ được viết vội: so sánh hai khoản "2.0 VND" và "2.00 VND" cho kết quả "khác nhau", đưa hai khoản vào <code>TreeSet</code> thì khoản này nuốt khoản kia, và hoá đơn đã tạo xong vẫn đổi tổng khi ai đó sửa danh sách gốc. Bạn nhận lớp lỗi và một <strong>bộ kiểm hợp đồng cho sẵn</strong> (đoạn <code>kiemTien</code>, <code>kiemCong</code>, <code>kiemHoaDon</code>); nhiệm vụ là sửa hai lớp cho tới khi mọi dòng in <code>dat</code>.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-3-hop-dong-doi-tuong">2.3</a>: hai đối tượng "bằng nhau" phải cùng <code>hashCode</code>, và <code>compareTo(x) == 0</code> nên đi cùng <code>equals(x)</code>. Bộ kiểm dưới đây là bản <em>máy hoá</em> các luật đó; nhiệm vụ của bạn là làm cho lớp thoả chúng.</p></div>
<pre><code class="language-java">import java.math.BigDecimal;
import java.util.*;

/** Lab 2, phieu 4 (ma khoi dau): lop Tien va HoaDon "tam duoc" -- bo kiem se chi ra no hong o dau. */
class TienLoi {
    // ---------- bo kiem hop dong (cho san, ban khong sua) ----------
    static void kiemTien(String nhan, Tien a, Tien b, Tien c, boolean kyVongBang) {
        List&lt;String&gt; loi = new ArrayList&lt;&gt;();
        if (!a.equals(a)) loi.add("khong phan xa");
        if (a.equals(b) != b.equals(a)) loi.add("khong doi xung");
        if (a.equals(b) &amp;&amp; b.equals(c) &amp;&amp; !a.equals(c)) loi.add("khong bac cau");
        if (a.equals(null)) loi.add("equals(null) tra true");
        if (a.equals(b) != kyVongBang) loi.add("equals(a, b) = " + a.equals(b) + ", ky vong " + kyVongBang);
        if (a.equals(b) &amp;&amp; a.hashCode() != b.hashCode()) loi.add("equals dung ma hashCode khac");
        if (Integer.signum(a.compareTo(b)) != -Integer.signum(b.compareTo(a))) loi.add("compareTo khong doi dau");
        if ((a.compareTo(b) == 0) != a.equals(b)) loi.add("compareTo (" + a.compareTo(b) + ") khong nhat quan voi equals (" + a.equals(b) + ")");
        System.out.println(String.format("%-34s", nhan) + (loi.isEmpty() ? "dat" : "LOI: " + String.join("; ", loi)));
    }

    static void kiemCong() {
        String ket;
        try { new Tien(new BigDecimal("1"), "VND").cong(new Tien(new BigDecimal("1"), "USD")); ket = "LOI: cong VND voi USD khong bi chan"; }
        catch (IllegalArgumentException e) { ket = "dat (" + e.getMessage() + ")"; }
        System.out.println(String.format("%-34s", "cong khac don vi") + ket);
    }

    static void kiemHoaDon() {
        List&lt;Tien&gt; nguon = new ArrayList&lt;&gt;(List.of(new Tien(new BigDecimal("10"), "VND"), new Tien(new BigDecimal("20"), "VND")));
        HoaDon h = new HoaDon("HD1", nguon);
        BigDecimal truoc = h.tong();
        nguon.add(new Tien(new BigDecimal("30"), "VND"));
        String a = h.tong().equals(truoc) ? "dat" : "LOI: nguon bi them 1 dong, tong doi " + truoc + " -&gt; " + h.tong();
        System.out.println(String.format("%-34s", "HoaDon: sua list nguon") + a);
        String b;
        try { h.dong().add(new Tien(new BigDecimal("5"), "VND")); b = "LOI: ben ngoai them duoc vao hoa don, tong = " + h.tong(); }
        catch (UnsupportedOperationException e) { b = "dat (UnsupportedOperationException)"; }
        System.out.println(String.format("%-34s", "HoaDon: dong().add(...)") + b);
    }

    // ---------- lop can sua ----------
    static final class Tien implements Comparable&lt;Tien&gt; {
        private final BigDecimal soTien;
        private final String donVi;
        Tien(BigDecimal soTien, String donVi) { this.soTien = soTien; this.donVi = donVi; }
        BigDecimal soTien() { return soTien; }
        String donVi() { return donVi; }
        Tien cong(Tien o) { return new Tien(soTien.add(o.soTien), donVi); }
        @Override public boolean equals(Object o) { return o instanceof Tien t &amp;&amp; t.soTien.equals(soTien) &amp;&amp; t.donVi.equals(donVi); }
        @Override public int hashCode() { return Objects.hash(soTien, donVi); }
        @Override public int compareTo(Tien o) { return soTien.compareTo(o.soTien); }
    }

    record HoaDon(String ma, List&lt;Tien&gt; dong) {
        BigDecimal tong() { return dong.stream().map(Tien::soTien).reduce(BigDecimal.ZERO, BigDecimal::add); }
    }

    public static void main(String[] args) {
        Tien a = new Tien(new BigDecimal("2.0"), "VND"), b = new Tien(new BigDecimal("2.00"), "VND"), c = new Tien(new BigDecimal("2.000"), "VND");
        kiemTien("2.0 / 2.00 / 2.000 VND", a, b, c, true);
        kiemTien("5 VND / 5 USD", new Tien(new BigDecimal("5"), "VND"), new Tien(new BigDecimal("5"), "USD"), new Tien(new BigDecimal("5"), "EUR"), false);
        kiemTien("1.5 VND / 1.50 VND (cung chuoi)", new Tien(new BigDecimal("1.5"), "VND"), new Tien(new BigDecimal("1.5"), "VND"), new Tien(new BigDecimal("1.5"), "VND"), true);
        kiemCong();
        kiemHoaDon();
    }
}</code></pre>
<pre><code class="language-bash">java 04-tien-loi.java</code></pre>
<div class="out">2.0 / 2.00 / 2.000 VND            LOI: equals(a, b) = false, ky vong true; compareTo (0) khong nhat quan voi equals (false)
5 VND / 5 USD                     LOI: compareTo (0) khong nhat quan voi equals (false)
1.5 VND / 1.50 VND (cung chuoi)   dat
cong khac don vi                  LOI: cong VND voi USD khong bi chan
HoaDon: sua list nguon            LOI: nguon bi them 1 dong, tong doi 30 -&gt; 60
HoaDon: dong().add(...)           LOI: ben ngoai them duoc vao hoa don, tong = 65</div>
<p>Sáu dòng, bốn lỗi khác nhau. Đọc kỹ từng dòng <code>LOI</code> trước khi sửa (đây là "triệu chứng", chưa phải "nguyên nhân"):</p>
<table><thead><tr><th>Dòng</th><th>Triệu chứng</th><th>Câu hỏi để bạn tự trả lời</th></tr></thead><tbody>
<tr><td><code>2.0 / 2.00 / 2.000 VND</code></td><td><code>equals</code> sai, <code>compareTo</code> bằng 0</td><td>Vì sao <code>BigDecimal.equals</code> sai còn <code>compareTo</code> đúng? Chuẩn hoá ở đâu thì chỉ phải làm một lần?</td></tr>
<tr><td><code>5 VND / 5 USD</code></td><td><code>compareTo</code> trả 0 cho hai đơn vị khác nhau</td><td>Quan hệ thứ tự nên bao gồm trường nào cho khớp với <code>equals</code>?</td></tr>
<tr><td><code>cong khac don vi</code></td><td>cộng VND với USD không bị chặn</td><td>Chặn bằng loại ngoại lệ nào, ở đâu?</td></tr>
<tr><td><code>HoaDon: sua list nguon</code></td><td>tổng đổi sau khi tạo hoá đơn</td><td>Cửa vào nào bị hở?</td></tr>
<tr><td><code>HoaDon: dong().add(...)</code></td><td>bên ngoài thêm được dòng vào hoá đơn</td><td>Cửa ra nào bị hở?</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa bộ kiểm cho "xanh".</strong> Khi dòng báo <code>LOI</code>, cám dỗ lớn là chỉnh kỳ vọng trong bộ kiểm. Bộ kiểm ở đây phản ánh <em>yêu cầu nghiệp vụ</em> ("2.0 và 2.00 đồng là cùng một số tiền"), không phải ý thích của mã. Nếu bạn nghĩ yêu cầu sai thì ghi vào biên bản và hỏi, đừng sửa im lặng. Chấm điểm sẽ chạy bản bộ kiểm gốc.</p></div>

<h3>💡 Gợi ý — mở từng bậc một</h3>
<p>Hãy tự làm trước. Chỉ đọc bậc 1 khi bí, rồi mới tới bậc 2, bậc 3.</p>
<p><strong>Bậc 1 — hướng nghĩ.</strong> Phiếu 1: với mỗi biểu thức hỏi "<em>kiểu của từng toán hạng là gì, phép tính chạy trong kiểu nào, và kết quả có vừa kiểu đó không?</em>". Phiếu 2: hỏi "<em>giá trị này đã biết lúc biên dịch hay chỉ biết lúc chạy?</em>". Phiếu 3: hỏi "<em>thông tin nào được ghi lại lúc <code>put</code> và không bao giờ tính lại?</em>". Phiếu 4: đọc từng dòng <code>LOI</code> và hỏi "<em>ai là người nên chuẩn hoá hoặc sao chép: nơi gọi hay chính lớp?</em>" (đáp án: chính lớp, ở cửa vào).</p>
<p><strong>Bậc 2 — công cụ.</strong> Phiếu 1: thử <code>Math.multiplyExact(donGia, soLuong)</code> và <code>Math.addExact(lo, hi)</code> để thấy ngoại lệ thay cho số sai. Phiếu 2: chạy <code>javap -c -p</code> và đếm số dòng <code>ldc "java21"</code> so với <code>invokedynamic</code>. Phiếu 3: thêm một dòng in <code>k.hashCode()</code> trước và sau khi sửa khoá, rồi đọc <code>HashMap.getNode</code> ở mục "Bên trong JVM/JDK". Phiếu 4: <code>BigDecimal.setScale(int, RoundingMode)</code> và <code>List.copyOf</code>.</p>
<p><strong>Bậc 3 — gần lời giải.</strong> Phiếu 4: (1) trong hàm tạo của <code>Tien</code> viết <code>this.soTien = soTien.setScale(2, RoundingMode.HALF_UP)</code>; (2) <code>compareTo</code> so <code>donVi</code> trước, rồi mới <code>soTien</code>; (3) <code>cong</code> ném <code>IllegalArgumentException</code> nếu khác <code>donVi</code>; (4) trong <code>record HoaDon</code> thêm hàm tạo gọn <code>HoaDon { dong = List.copyOf(dong); }</code>. Lưu ý <code>HALF_UP</code> và scale 2 là <strong>quy ước của bài tập</strong>, không phải quy luật của Java: tiền Việt Nam thực tế thường lưu theo đơn vị nhỏ nhất bằng <code>long</code> hoặc scale 0 (xem 2.1).</p>

<h3>🔍 Bên trong JVM/JDK: vì sao các phiếu ra đúng kết quả đó</h3>
<p><strong>Phiếu 3 nằm trong một hàm của <code>HashMap</code>.</strong> Trích nguyên văn từ <code>HashMap.java</code> (JDK 21), hàm <code>getNode</code>, dòng 573–579, và lớp <code>Node</code>, dòng 281–285:</p>
<pre><code class="language-java">    final Node&lt;K,V&gt; getNode(Object key) {
        Node&lt;K,V&gt;[] tab; Node&lt;K,V&gt; first, e; int n, hash; K k;
        if ((tab = table) != null &amp;&amp; (n = tab.length) &gt; 0 &amp;&amp;
            (first = tab[(n - 1) &amp; (hash = hash(key))]) != null) {
            if (first.hash == hash &amp;&amp; // always check first node
                ((k = first.key) == key || (key != null &amp;&amp; key.equals(k))))
                return first;</code></pre>
<pre><code class="language-java">    static class Node&lt;K,V&gt; implements Map.Entry&lt;K,V&gt; {
        final int hash;
        final K key;
        V value;
        Node&lt;K,V&gt; next;</code></pre>
<p>Đọc chậm hai đoạn này: chỉ số ngăn <code>tab[(n - 1) &amp; (hash = hash(key))]</code> tính từ <code>key.hashCode()</code> <strong>của khoá đang tra</strong>; nút tìm được còn phải qua <code>first.hash == hash</code> với <code>hash</code> là trường <code>final</code> ghi lúc tạo nút; cuối cùng <code>key.equals(k)</code> với <code>key</code> là khoá tra cứu và <code>k</code> là khoá đã lưu. Sửa khoá sau <code>put</code> làm <em>hai</em> chốt lệch cùng lúc: băm mới thường trỏ sang ngăn khác (kể cả cùng ngăn cũng trượt <code>first.hash == hash</code>), và băm cũ thì <code>equals</code> sai. Đó chính là bốn dòng của 3a.</p>
<p><strong>Phiếu 1c và Phiếu 4 nằm trong <code>BigDecimal.equals</code></strong> (<code>BigDecimal.java</code>, dòng 3226–3232). Dòng <code>scale != xDec.scale</code> trả <code>false</code> <em>trước khi so giá trị</em>:</p>
<pre><code class="language-java">    public boolean equals(Object x) {
        if (!(x instanceof BigDecimal xDec))
            return false;
        if (x == this)
            return true;
        if (scale != xDec.scale)
            return false;</code></pre>
<p>Vì vậy "2.0" (scale 1) và "2.00" (scale 2) <em>không</em> <code>equals</code>, và <code>hashCode</code> của chúng cũng khác (hàm <code>hashCode</code> của <code>BigDecimal</code> cộng thêm <code>scale</code> vào kết quả: <code>31*… + scale</code>). Muốn "cùng số tiền thì bằng nhau" phải <strong>đưa mọi giá trị về một scale ở cửa vào</strong>, đúng như lời giải Phiếu 4.</p>
<p><strong>Phiếu 4 (<code>HoaDon</code>) nằm trong <code>List.copyOf</code>.</strong> <code>ImmutableCollections.java</code>, hàm <code>listCopy</code>, dòng 168–176:</p>
<pre><code class="language-java">    static &lt;E&gt; List&lt;E&gt; listCopy(Collection&lt;? extends E&gt; coll) {
        if (coll instanceof List12 || (coll instanceof ListN&lt;?&gt; c &amp;&amp; !c.allowNulls)) {
            return (List&lt;E&gt;)coll;
        } else if (coll.isEmpty()) { // implicit nullcheck of coll
            return List.of();
        } else {
            return (List&lt;E&gt;)List.of(coll.toArray());
        }
    }</code></pre>
<p>Hai chi tiết nhỏ mà phỏng vấn thích hỏi: (1) nếu bạn đã đưa một danh sách bất biến của JDK (nhánh đầu tiên) thì <code>copyOf</code> <strong>trả lại chính nó</strong>, không sao chép — an toàn vì nó không ai sửa được; (2) mọi trường hợp còn lại sao chép bằng <code>coll.toArray()</code> rồi dựng danh sách mới, và phần tử <code>null</code> làm ném <code>NullPointerException</code>. Bản sao này là <strong>nông</strong>: các phần tử vẫn là những đối tượng cũ. <code>Tien</code> bất biến nên chuyện đó vô hại; nếu phần tử sửa được, bạn phải sao chép từng phần tử.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Tầng 1 · trường <code>final</code></span><span class="lz-v">Chặn gán lại tham chiếu. Không chặn sửa nội dung của đối tượng nó trỏ tới.</span></div><div class="lz-layer"><span class="lz-k">Tầng 2 · sao chép khi vào</span><span class="lz-v">Hàm tạo giữ <em>bản sao</em> (<code>clone()</code>, <code>List.copyOf</code>) để người gọi giữ mảng/danh sách gốc cũng không sửa được bên trong.</span></div><div class="lz-layer"><span class="lz-k">Tầng 3 · sao chép (hoặc bất biến) khi ra</span><span class="lz-v">Getter trả bản sao hoặc một thể hiện bất biến, để người nhận không sửa được trạng thái.</span></div><div class="lz-layer"><span class="lz-k">Tầng 4 · chuẩn hoá ở cửa vào</span><span class="lz-v">Mọi giá trị "cùng nghĩa" về một dạng duy nhất (scale 2, NFC), để <code>equals</code> và <code>hashCode</code> khớp ý nghĩa nghiệp vụ.</span></div><div class="lz-layer"><span class="lz-k">Tầng 5 · bộ kiểm hợp đồng</span><span class="lz-v">Chương trình kiểm chứng bốn tầng trên, chạy mỗi lần build, vì lớp "trông bất biến" khác lớp "đã chứng minh bất biến".</span></div></div>

<h3>📝 Phiếu chấm (rubric) — tổng 10 điểm</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Đạt khi</th></tr></thead><tbody>
<tr><td>Phiếu 1: năm con số</td><td>1</td><td>mỗi con số một câu giải thích đúng, chỉ ra phép tính nào tràn hay <code>equals</code> khác <code>compareTo</code>; cột "Tôi đoán" có trước</td></tr>
<tr><td>Phiếu 2: chuỗi và bytecode</td><td>1,5</td><td>đoán trước năm phép <code>==</code>; chỉ ra đúng offset <code>ldc</code> hay <code>invokedynamic</code> của từng biến; giải thích cặp thay thế ở 2b</td></tr>
<tr><td>Phiếu 3: khoá và lớp bất biến</td><td>1,5</td><td>giải thích bốn dòng 3a bằng <code>hash</code> lưu trong nút và <code>equals</code>; chỉ ra hai cửa hở của <code>PhienLoi</code>; giải thích 3c bằng "bản sao của tham chiếu"</td></tr>
<tr><td>Phiếu 4: viết lại hai lớp</td><td>2</td><td>bộ kiểm gốc in <code>dat</code> ở cả sáu dòng; không sửa bộ kiểm; ghi rõ quy ước scale và làm tròn</td></tr>
<tr><td>🛠 Mốc dự án 2: hai kiểu và bộ kiểm</td><td>2</td><td>hai kiểu bất biến có kiểm ở cửa vào; bộ kiểm hợp đồng in <code>dat</code>; ≥ 3 thí nghiệm "phá" cho thấy bản cũ hỏng, bản mới đúng</td></tr>
<tr><td>🛠 Mốc dự án 2: bộ nhớ</td><td>1</td><td>công thức dự đoán trước, bảng "dự đoán / đo được / lệch" cho ≥ 2 phương án, mỗi phương án một JVM mới</td></tr>
<tr><td>Biên bản và trung thực</td><td>1</td><td>không sửa cột "Tôi đoán"; mọi số ghi kèm bản JDK; lệch nào cũng ghi, không giấu</td></tr>
</tbody></table>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Phiếu 1: viết lại 1d và 1e bằng <code>Math.addExact</code>/<code>multiplyExact</code>, rồi thêm một bài kiểm có chủ đích cho cả hai (bắt <code>ArithmeticException</code>). Thử thêm <code>(lo + hi) &gt;&gt;&gt; 1</code> với <code>lo</code> và <code>hi</code> đều gần <code>Integer.MAX_VALUE</code>: kết quả có còn đúng không, vì sao? (Gợi ý: tổng phải nhỏ hơn 2<sup>32</sup>.)</li>
<li>Phiếu 2: thêm vào chương trình một chuỗi "é" viết dạng tổ hợp (<code>e</code> + dấu sắc) và dạng gộp; so <code>equals</code>, <code>length</code>, và xem <code>Normalizer.normalize(…, NFC)</code> làm gì (bài 2.2 đã nói về chuẩn hoá).</li>
<li>Phiếu 3: đổi <code>MaGiam</code> thành <code>record</code> — dòng <code>k.ma = "TET26"</code> có còn biên dịch được không? Thử rồi mô tả thông báo lỗi. (Mục 🧪 Thực hành bên dưới làm đúng việc này.)</li>
<li>Phiếu 4: thêm <code>Tien.nhan(BigDecimal heSo)</code> và <code>Tien.chia(int phan)</code> chia hoá đơn thành <code>phan</code> phần mà <em>tổng các phần đúng bằng số gốc</em> (xem cách phân bổ phần dư ở bài 2.1). Viết thêm một dòng vào bộ kiểm cho nó.</li>
<li>Mốc dự án: thêm phương án C — <code>GiaTri</code> giữ <code>String</code> thay vì <code>byte[]</code> — và đoán trước số byte rồi đo.</li>
</ul>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Hãy so với biên bản của <strong>bạn</strong>, chỗ nào lệch thì dừng lại ở đó. Phần giải thích chi tiết của Phiếu 1–3 đã nằm ngay dưới output của từng phiếu; đây là bản tóm gọn để đối chiếu.</p>
<table><thead><tr><th>Phiếu</th><th>Đáp án ngắn</th><th>Chứng cứ</th></tr></thead><tbody>
<tr><td>1a</td><td><code>-1702967296</code> (int) so với <code>2592000000</code> (long)</td><td>2 592 000 000 &gt; 2 147 483 647; trừ 2<sup>32</sup> (4 294 967 296) ra số âm đúng như in</td></tr>
<tr><td>1b</td><td><code>true</code>, <code>false</code>, <code>true</code></td><td>cache −128..127 của <code>Integer.valueOf</code> (bài 2.1)</td></tr>
<tr><td>1c</td><td><code>0.9999999999999999</code>; <code>BigDecimal</code> <code>1.0</code> nhưng <code>equals("1.00")</code> sai</td><td><code>BigDecimal.equals</code> dòng <code>scale != xDec.scale</code></td></tr>
<tr><td>1d</td><td><code>-397483648</code> (sai) so với <code>1750000000</code></td><td>3 500 000 000 − 4 294 967 296 = −794 967 296, chia 2</td></tr>
<tr><td>1e</td><td><code>-1294967296</code> so với <code>3000000000</code></td><td>3 000 000 000 − 4 294 967 296; <code>int * int</code> tràn trước khi gán</td></tr>
<tr><td>2a</td><td><code>true false true false true true</code></td><td><code>javap</code>: <code>s1</code>, <code>s2</code>, <code>s4</code> đều <code>ldc</code> cùng hằng; <code>s3</code> là <code>invokedynamic</code>; <code>s5</code> là <code>new String</code></td></tr>
<tr><td>2b</td><td>4 đơn vị, 3 code point; <code>substring(0, 2)</code> chẻ cặp thay thế</td><td>ký tự thứ hai in ra <code>0xd83d</code></td></tr>
<tr><td>3a</td><td><code>size = 1</code>; ba <code>get</code> đều <code>null</code>; duyệt vẫn thấy mục</td><td><code>HashMap.getNode</code>: <code>first.hash == hash</code> và <code>key.equals(k)</code></td></tr>
<tr><td>3b</td><td><code>[99, 77, 3]</code> so với <code>[1, 2, 3]</code></td><td><code>PhienTot</code> có <code>clone()</code> ở hàm tạo và ở getter</td></tr>
<tr><td>3c</td><td><code>ten!</code></td><td>tham chiếu được truyền theo giá trị (bài 2.3)</td></tr>
</tbody></table>
<p><strong>Phiếu 4.</strong> Phần lớp đã sửa (cùng bộ kiểm với bản lỗi, chỉ khác phần dưới dòng chú thích "lời giải"):</p>
<pre><code class="language-java">    // ---------- loi giai ----------
    static final class Tien implements Comparable&lt;Tien&gt; {
        private final BigDecimal soTien;     // luon scale 2
        private final String donVi;
        private Tien(BigDecimal soTien, String donVi) {
            this.soTien = soTien.setScale(2, RoundingMode.HALF_UP);   // chuan hoa MOT lan, o cua vao
            this.donVi = Objects.requireNonNull(donVi);
        }
        static Tien cua(String soTien, String donVi) { return new Tien(new BigDecimal(soTien), donVi); }
        BigDecimal soTien() { return soTien; }
        String donVi() { return donVi; }
        Tien cong(Tien o) {
            if (!donVi.equals(o.donVi)) throw new IllegalArgumentException("khac don vi: " + donVi + " va " + o.donVi);
            return new Tien(soTien.add(o.soTien), donVi);
        }
        @Override public boolean equals(Object o) { return o instanceof Tien t &amp;&amp; t.soTien.equals(soTien) &amp;&amp; t.donVi.equals(donVi); }
        @Override public int hashCode() { return Objects.hash(soTien, donVi); }
        @Override public int compareTo(Tien o) {
            int c = donVi.compareTo(o.donVi);                        // cung thu tu "don vi roi toi so tien"
            return c != 0 ? c : soTien.compareTo(o.soTien);
        }
    }

    record HoaDon(String ma, List&lt;Tien&gt; dong) {
        HoaDon { dong = List.copyOf(dong); }                          // sao chep VAO, bat bien
        BigDecimal tong() { return dong.stream().map(Tien::soTien).reduce(BigDecimal.ZERO, BigDecimal::add); }
    }</code></pre>
<pre><code class="language-bash">java 05-tien-giai.java</code></pre>
<div class="out">2.0 / 2.00 / 2.000 VND            dat
5 VND / 5 USD                     dat
1.5 VND / 1.50 VND (cung chuoi)   dat
cong khac don vi                  dat (khac don vi: VND va USD)
HoaDon: sua list nguon            dat
HoaDon: dong().add(...)           dat (UnsupportedOperationException)</div>
<p>Bốn quyết định thiết kế, mỗi quyết định giải đúng một dòng <code>LOI</code>:</p>
<ul>
<li><strong>Chuẩn hoá một lần ở cửa vào</strong> (<code>setScale(2, HALF_UP)</code> trong hàm tạo): "2.0", "2.00", "2.000" đều thành <code>2.00</code>, nên <code>equals</code>, <code>hashCode</code> và <code>compareTo</code> cùng nói "bằng nhau". Nếu để người gọi tự chuẩn hoá, sớm muộn sẽ có một nơi quên. <code>HALF_UP</code> cũng là <em>làm tròn thầm lặng</em> khi nhận 2.005; nếu nghiệp vụ muốn từ chối thay vì làm tròn, dùng <code>setScale(2)</code> không kèm chế độ làm tròn: nó ném <code>ArithmeticException</code> khi cần làm tròn.</li>
<li><strong><code>compareTo</code> so đơn vị rồi mới so số tiền</strong>: "5 VND" và "5 USD" không còn bằng nhau, nên <code>compareTo == 0</code> khớp <code>equals</code>. Thứ tự giữa hai đơn vị khác nhau là tuỳ ý (ở đây theo chữ cái), miễn nhất quán; so sánh <em>giá trị</em> giữa hai tiền tệ cần tỷ giá, không phải việc của <code>compareTo</code>.</li>
<li><strong><code>cong</code> chặn khác đơn vị</strong> bằng <code>IllegalArgumentException</code>: lỗi của người gọi (đối số sai), không phải lỗi hệ thống.</li>
<li><strong><code>HoaDon</code> sao chép khi vào bằng <code>List.copyOf</code></strong> trong hàm tạo gọn của <code>record</code>. Không cần sao chép khi ra: danh sách đã bất biến, <code>dong().add(...)</code> ném <code>UnsupportedOperationException</code>. Và vì <code>Tien</code> bất biến nên bản sao nông ở đây đủ an toàn.</li>
</ul>
<div class="callout warn"><p><strong>Lưu ý:</strong> một dòng <code>dat</code> chỉ nói "không thấy lỗi trong những tình huống bộ kiểm nghĩ ra", không nói "không có lỗi". Bộ kiểm trên không thử luồng chạy song song, không thử <code>null</code> ở mọi tham số, không thử <code>hashCode</code> phân bố đều. Muốn tin hơn, thêm tình huống; ngoài đời người ta dùng thư viện kiểm hợp đồng <code>equals</code>/<code>hashCode</code> chuyên dụng (không chạy ở đây).</p></div>

<h3>🛠 Mốc dự án 2 — kiểu khoá và kiểu giá trị bất biến cho CTCache</h3>
<p>Phần này áp vào đề tài bạn đăng ký ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-0-8-bat-dau-tai-day">bài 0.8</a>. Ở mốc 1 bạn đã biết một entry <code>String → String</code> tốn 177 byte. Bây giờ bạn quyết định <strong>kiểu của khoá và của giá trị</strong>: chúng không còn là <code>String</code> trần mà là hai kiểu của riêng bạn, bất biến, tự kiểm ở cửa vào, và chứng minh được bằng chương trình. Mốc 3 sẽ dùng đúng hai kiểu này làm khoá và giá trị của bảng băm của bạn (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-2-hashmap-ben-trong">bài 3.2</a>).</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Mốc 14 · bảo vệ</span><span class="lz-v">trả lời hội đồng, kể cả "vì sao khoá của bạn bất biến"</span></div><div class="lz-layer"><span class="lz-k">Mốc 3–13</span><span class="lz-v">bảng băm + LRU, annotation, TCP, stream, module, đồng thời, TTL, mẫu thiết kế, đo, kể dự án</span></div><div class="lz-layer"><span class="lz-k">Mốc 2 · bây giờ</span><span class="lz-v">kiểu khoá và giá trị bất biến, bộ kiểm hợp đồng, đo lại bộ nhớ</span></div><div class="lz-layer"><span class="lz-k">Mốc 1</span><span class="lz-v">một entry <code>String → String</code> tốn 177 byte (đã đo)</span></div><div class="lz-layer"><span class="lz-k">Mốc 0</span><span class="lz-v">kho dự án + V0 chạy được + bảng kiểm chứng</span></div></div>
<h4>✅ Yêu cầu bắt buộc</h4>
<ol>
<li>Viết <strong>kiểu khoá</strong> của đề tài: bất biến, <em>kiểm ở cửa vào</em> (null, rỗng, độ dài, ký tự cấm) và <em>chuẩn hoá</em> (bước nào làm hai cách viết "cùng nghĩa" thành một); <code>equals</code>/<code>hashCode</code> đúng; <code>Comparable</code> nếu bạn cần thứ tự.</li>
<li>Viết <strong>kiểu giá trị</strong>: bất biến, sao chép khi vào và khi ra nếu giữ mảng hoặc danh sách; <code>toString</code> không để lộ nội dung.</li>
<li>Viết một <strong>bộ kiểm hợp đồng</strong> (như Phiếu 4) cho cả hai kiểu, in <code>dat</code>/<code>LOI</code>, và ≥ 3 <strong>thí nghiệm "phá"</strong>: sửa nguồn sau khi tạo, sửa giá trị trả ra, dùng kiểu sửa được làm khoá. Mỗi thí nghiệm có cả phiên bản "kiểu cũ hỏng" lẫn "kiểu mới đúng" để thấy khác biệt.</li>
<li><strong>Dự đoán rồi đo</strong> lại một entry với hai kiểu mới (công thức trước, <code>Runtime</code> sau, mỗi phương án một JVM mới), so với 177 byte của mốc 1 và đối chiếu một lớp bằng <code>jcmd &lt;pid&gt; GC.class_histogram</code>.</li>
<li>Viết <code>docs/kieu-du-lieu.md</code>: quy ước khoá (độ dài, ký tự, chuẩn hoá) <strong>kèm lý do</strong>, bảng "kiểu → trường → vì sao bất biến", và kết quả bộ kiểm.</li>
</ol>
<h4>⭐ Nâng cao (tuỳ chọn)</h4>
<ul><li>Đổi giới hạn độ dài khoá từ "250 đơn vị UTF-16" sang "250 byte UTF-8" (mã hoá đang dùng trên đường truyền ở chương 5), và viết một test cho khoá tiếng Việt có dấu và emoji để thấy hai cách đếm khác nhau.</li></ul>
<h4>🧭 Mốc này nghĩa là gì với từng đề tài</h4>
<table><thead><tr><th>Đề tài</th><th>Kiểu khoá / định danh</th><th>Kiểu giá trị / dữ liệu</th></tr></thead><tbody>
<tr><td>CTCache (gốc)</td><td><code>Khoa</code>: chuỗi 1..250 ký tự, không khoảng trắng, chuẩn hoá NFC</td><td><code>GiaTri</code>: dãy byte bất biến (sao chép vào/ra)</td></tr>
<tr><td>Hàng đợi việc bền</td><td><code>IdViec</code>: định danh bất biến (dạng chuỗi hoặc <code>long</code>), kiểm định dạng</td><td><code>NoiDungViec</code>: loại việc + dãy byte tải trọng, sao chép vào/ra</td></tr>
<tr><td>Bộ giới hạn tốc độ</td><td><code>KhoaNguoiDung</code>: định danh đã chuẩn hoá (cùng một người, hai cách viết, một khoá)</td><td><code>CauHinhXo</code>: record bất biến (tốc độ nạp, sức chứa xô) kiểm giá trị dương</td></tr>
<tr><td>Máy chủ chat</td><td><code>TenPhong</code>/<code>BietDanh</code>: kiểm ký tự, chuẩn hoá chữ hoa thường theo quy ước</td><td><code>TinNhan</code>: record bất biến (người gửi, <code>Instant</code>, nội dung), không giữ danh sách sửa được</td></tr>
<tr><td>Công cụ phân tích log</td><td><code>KhoaNhom</code>: ví dụ (đường dẫn đã chuẩn hoá, mã trạng thái)</td><td><code>DongLog</code>: record bất biến (thời điểm, mức, thông điệp)</td></tr>
<tr><td>Tự chọn</td><td>Kiểu định danh quan trọng nhất của đề tài</td><td>Kiểu dữ liệu đi qua nhiều luồng nhất của đề tài</td></tr>
</tbody></table>
<h4>▶️ Bước 1: viết hai kiểu và bộ thí nghiệm</h4>
<p class="note-ct">Mọi số liệu dưới đây đo trên máy soạn (JDK 21.0.9, macOS arm64, 10 lõi). Mã dùng <code>record</code> (kiểu bản ghi, JDK 16+) cho khoá để có <code>equals</code>/<code>hashCode</code> đúng sẵn và mọi trường là <code>private final</code>. Lệnh chạy bằng <code>javac</code> vì phép đo bước 3 cần cùng lớp <code>Khoa</code> và <code>GiaTri</code> ở hai chương trình.</p>
<pre><code class="language-java">import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.util.*;

/** Moc du an 2: kieu KHOA va kieu GIA TRI bat bien cua CTCache + thi nghiem chung minh. */

/** Khoa cua CTCache: chuoi khong rong, &lt;= 250 ky tu, khong khoang trang/ky tu dieu khien, chuan hoa NFC. */
record Khoa(String ten) implements Comparable&lt;Khoa&gt; {
    static final int TOI_DA = 250;
    Khoa {
        Objects.requireNonNull(ten, "khoa null");
        ten = Normalizer.normalize(ten, Normalizer.Form.NFC);
        if (ten.isEmpty() || ten.length() &gt; TOI_DA) throw new IllegalArgumentException("khoa phai dai 1.." + TOI_DA + " ky tu");
        if (ten.codePoints().anyMatch(c -&gt; Character.isWhitespace(c) || Character.isISOControl(c)))
            throw new IllegalArgumentException("khoa khong duoc chua khoang trang hay ky tu dieu khien");
    }
    @Override public int compareTo(Khoa o) { return ten.compareTo(o.ten); }
}

/** Gia tri cua CTCache: day byte bat bien. Sao chep khi vao, sao chep khi ra. */
final class GiaTri {
    private final byte[] byteGoc;
    GiaTri(byte[] b) { this.byteGoc = b.clone(); }                    // byte[] la kieu final -&gt; clone() an toan
    static GiaTri chu(String s) { return new GiaTri(s.getBytes(StandardCharsets.UTF_8)); }
    byte[] bytes() { return byteGoc.clone(); }
    int size() { return byteGoc.length; }
    String chu() { return new String(byteGoc, StandardCharsets.UTF_8); }
    @Override public boolean equals(Object o) { return o instanceof GiaTri g &amp;&amp; Arrays.equals(g.byteGoc, byteGoc); }
    @Override public int hashCode() { return Arrays.hashCode(byteGoc); }
    @Override public String toString() { return "GiaTri[" + byteGoc.length + " byte]"; }
}

class Moc2Kieu {
    static class KhoaDoi {                                            // phien ban "de dai": truong cong khai, sua duoc
        public String ten;
        KhoaDoi(String ten) { this.ten = ten; }
        @Override public boolean equals(Object o) { return o instanceof KhoaDoi k &amp;&amp; k.ten.equals(ten); }
        @Override public int hashCode() { return ten.hashCode(); }
    }

    static String thu(Runnable r) {
        try { r.run(); return "chap nhan"; } catch (RuntimeException e) { return e.getClass().getSimpleName() + ": " + e.getMessage(); }
    }

    public static void main(String[] args) {
        System.out.println("-- 1. ba cach lam khoa --");
        Map&lt;byte[], String&gt; m1 = new HashMap&lt;&gt;();
        m1.put("abc".getBytes(), "v");
        System.out.println("byte[] lam khoa:  get(byte[] cung noi dung) = " + m1.get("abc".getBytes()));

        Map&lt;KhoaDoi, String&gt; m2 = new HashMap&lt;&gt;();
        KhoaDoi kd = new KhoaDoi("user:1");
        m2.put(kd, "v");
        kd.ten = "user:2";
        System.out.println("KhoaDoi sua duoc: get(kd da sua) = " + m2.get(kd) + ", get(new KhoaDoi(&#92;"user:1&#92;")) = " + m2.get(new KhoaDoi("user:1")) + ", size = " + m2.size());

        Map&lt;Khoa, String&gt; m3 = new HashMap&lt;&gt;();
        m3.put(new Khoa("user:1"), "v");
        System.out.println("record Khoa:      get(new Khoa(&#92;"user:1&#92;")) = " + m3.get(new Khoa("user:1")));

        System.out.println("-- 2. cua vao cua Khoa --");
        System.out.println("null          -&gt; " + thu(() -&gt; new Khoa(null)));
        System.out.println("&#92;"&#92;"            -&gt; " + thu(() -&gt; new Khoa("")));
        System.out.println("&#92;"a b&#92;"         -&gt; " + thu(() -&gt; new Khoa("a b")));
        System.out.println("&#92;"a&#92;&#92;tb&#92;"        -&gt; " + thu(() -&gt; new Khoa("a&#92;tb")));
        System.out.println("251 ky tu     -&gt; " + thu(() -&gt; new Khoa("k".repeat(251))));
        System.out.println("250 ky tu     -&gt; " + thu(() -&gt; new Khoa("k".repeat(250))));
        Khoa nfc = new Khoa("Café"), nfd = new Khoa("Café");
        System.out.println("Cafe viet gop vs viet roi: length " + "Café".length() + " vs " + "Café".length() + ", Khoa bang nhau: " + nfc.equals(nfd) + ", length trong Khoa: " + nfd.ten().length());

        System.out.println("-- 3. GiaTri bat bien --");
        byte[] nguon = {1, 2, 3};
        GiaTri g = new GiaTri(nguon);
        nguon[0] = 99;
        byte[] ra = g.bytes();
        ra[1] = 77;
        System.out.println("sau khi sua mang nguon va mang tra ra: " + Arrays.toString(g.bytes()));
        System.out.println("hai GiaTri cung noi dung: equals = " + new GiaTri(new byte[]{1, 2, 3}).equals(g) + ", hashCode bang = " + (new GiaTri(new byte[]{1, 2, 3}).hashCode() == g.hashCode()));
        System.out.println("toString khong lo noi dung: " + GiaTri.chu("mat-khau-123"));

        System.out.println("-- 4. dung lam khoa trong TreeMap va HashSet --");
        TreeMap&lt;Khoa, Integer&gt; cay = new TreeMap&lt;&gt;();
        for (String s : List.of("b", "a", "c")) cay.put(new Khoa(s), s.charAt(0) - 'a');
        System.out.println("TreeMap&lt;Khoa, Integer&gt; = " + cay);
        Set&lt;GiaTri&gt; tap = new HashSet&lt;&gt;(List.of(GiaTri.chu("x"), GiaTri.chu("y")));
        System.out.println("HashSet&lt;GiaTri&gt;.contains(GiaTri.chu(&#92;"x&#92;")) = " + tap.contains(GiaTri.chu("x")));
    }
}</code></pre>
<pre><code class="language-bash">javac -d build 06-moc2-kieu.java
java -cp build Moc2Kieu</code></pre>
<div class="out">-- 1. ba cach lam khoa --
byte[] lam khoa:  get(byte[] cung noi dung) = null
KhoaDoi sua duoc: get(kd da sua) = null, get(new KhoaDoi("user:1")) = null, size = 1
record Khoa:      get(new Khoa("user:1")) = v
-- 2. cua vao cua Khoa --
null          -&gt; NullPointerException: khoa null
""            -&gt; IllegalArgumentException: khoa phai dai 1..250 ky tu
"a b"         -&gt; IllegalArgumentException: khoa khong duoc chua khoang trang hay ky tu dieu khien
"a&#92;tb"        -&gt; IllegalArgumentException: khoa khong duoc chua khoang trang hay ky tu dieu khien
251 ky tu     -&gt; IllegalArgumentException: khoa phai dai 1..250 ky tu
250 ky tu     -&gt; chap nhan
Cafe viet gop vs viet roi: length 4 vs 5, Khoa bang nhau: true, length trong Khoa: 4
-- 3. GiaTri bat bien --
sau khi sua mang nguon va mang tra ra: [1, 2, 3]
hai GiaTri cung noi dung: equals = true, hashCode bang = true
toString khong lo noi dung: GiaTri[12 byte]
-- 4. dung lam khoa trong TreeMap va HashSet --
TreeMap&lt;Khoa, Integer&gt; = {Khoa[ten=a]=0, Khoa[ten=b]=1, Khoa[ten=c]=2}
HashSet&lt;GiaTri&gt;.contains(GiaTri.chu("x")) = true</div>
<p>Đọc output từng nhóm:</p>
<ul>
<li><strong>Nhóm 1 — ba cách làm khoá.</strong> <code>byte[]</code> làm khoá không bao giờ tra được bằng mảng khác dù cùng nội dung, vì mảng dùng <code>equals</code>/<code>hashCode</code> của <code>Object</code> (so địa chỉ). <code>KhoaDoi</code> mất khoá khi bị sửa (đúng như Phiếu 3). Record <code>Khoa</code> tra được vì <code>equals</code> so giá trị và không ai sửa được <code>ten</code>.</li>
<li><strong>Nhóm 2 — cửa vào.</strong> Rỗng, quá dài, có khoảng trắng hay ký tự điều khiển đều bị chặn với thông báo rõ. Quy tắc "không khoảng trắng" không phải sở thích: ở chương 5 CTCache nói chuyện bằng một giao thức văn bản theo dòng như <code>SET khoa giatri</code>; một khoá chứa dấu cách hay xuống dòng cho phép một client <em>chèn thêm lệnh thứ hai vào cùng một dòng</em> hoặc làm lệch cách tách tham số — cùng họ lỗi "dữ liệu thành lệnh" mà bạn gặp ở nhiều hệ thống. Lưu ý giới hạn: <code>Character.isWhitespace</code> <em>không</em> coi NBSP (U+00A0) hay U+2007 là khoảng trắng, nên khoá chứa chúng vẫn qua cửa. Với giao thức tách theo dấu cách và <code>&#92;n</code>, chặn <code>' '</code>, <code>&#92;r</code>, <code>&#92;n</code> là đủ; muốn chặt hơn thì dùng <code>Character.isSpaceChar(c) || Character.isWhitespace(c)</code>. Chọn cách nào là <strong>quy ước của dự án này</strong> (mã lab giữ <code>isWhitespace</code>). Con số 250 là <strong>quy ước của dự án này</strong>, không phải luật của Java. Dòng "Cafe": cùng chữ "Café" viết gộp (4 đơn vị) và viết rời (5 đơn vị) trở thành <em>cùng một khoá</em> nhờ chuẩn hoá NFC (bài 2.2).</li>
<li><strong>Nhóm 3 — <code>GiaTri</code>.</strong> Sửa mảng nguồn hay mảng trả ra đều không làm đổi giá trị; hai <code>GiaTri</code> cùng nội dung <code>equals</code> và cùng <code>hashCode</code>; <code>toString</code> chỉ in độ dài, không in nội dung để log không lộ mật khẩu.</li>
<li><strong>Nhóm 4</strong> — hai kiểu dùng được làm khoá của <code>TreeMap</code> (nhờ <code>Comparable</code>) và phần tử của <code>HashSet</code> mà không phải lo hợp đồng.</li>
</ul>
<h4>▶️ Bước 2: nhìn bytecode của hai kiểu</h4>
<pre><code class="language-bash">javap -p -cp build Khoa GiaTri</code></pre>
<div class="out">Compiled from "06-moc2-kieu.java"
final class Khoa extends java.lang.Record implements java.lang.Comparable&lt;Khoa&gt; {
  private final java.lang.String ten;
  static final int TOI_DA;
  Khoa(java.lang.String);
  public int compareTo(Khoa);
  public final java.lang.String toString();
  public final int hashCode();
  public final boolean equals(java.lang.Object);
  public java.lang.String ten();
  public int compareTo(java.lang.Object);
  private static boolean lambda$new$0(int);
}
Compiled from "06-moc2-kieu.java"
final class GiaTri {
  private final byte[] byteGoc;
  GiaTri(byte[]);
  static GiaTri chu(java.lang.String);
  byte[] bytes();
  int size();
  java.lang.String chu();
  public boolean equals(java.lang.Object);
  public int hashCode();
  public java.lang.String toString();
}</div>
<p>Đọc: <code>Khoa</code> là <code>final</code>, kế thừa <code>java.lang.Record</code>, trường <code>ten</code> là <code>private final</code>; ba phương thức <code>toString</code>, <code>hashCode</code>, <code>equals</code> do trình biên dịch sinh. Dòng <code>public int compareTo(java.lang.Object)</code> là <em>bridge method</em> (phương thức cầu nối) do <code>javac</code> chèn để lớp thoả <code>Comparable</code> nguyên thuỷ; bài 4.1 sẽ đọc kỹ. Dòng <code>lambda$new$0</code> là biểu thức lambda trong hàm tạo gọn. <code>GiaTri</code> cũng <code>final</code> và trường <code>byteGoc</code> là <code>private final</code>, <strong>không có</strong> phương thức nào trả thẳng mảng đó: <code>bytes()</code> trả bản <code>clone()</code>.</p>
<h4>▶️ Bước 3: dự đoán bằng công thức, rồi đo (mỗi phương án một JVM mới)</h4>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k"><code>HashMap.Node</code></span><span class="lz-v">12 header + hash 4 + key 4 + value 4 + next 4 = 28 → đệm thành <strong>32</strong> (như mốc 1)</span></div><div class="lz-layer"><span class="lz-k">Khoá: record <code>Khoa</code> + <code>String</code> + <code>byte[]</code></span><span class="lz-v">record: 12 + 4 = 16; <code>String</code> 24; mảng 16 + 9 = 25 → 32; tổng <strong>72</strong> (mốc 1: khoá <code>String</code> trần là 56)</span></div><div class="lz-layer"><span class="lz-k">Giá trị: <code>GiaTri</code> + <code>byte[]</code></span><span class="lz-v"><code>GiaTri</code>: 12 + 4 = 16; mảng 16 + 35 = 51 → 56; tổng <strong>72</strong> (mốc 1: <code>String</code> 24 + mảng 56 = 80)</span></div><div class="lz-layer"><span class="lz-k">Phần chia của mảng <code>table</code></span><span class="lz-v">bảng 524 288 ô × 4 byte + header 16, chia 200 000 entry ≈ <strong>10</strong></span></div><div class="lz-layer"><span class="lz-k">Tổng dự đoán</span><span class="lz-v">32 + 72 + 72 + 10 = <strong>186</strong> byte/entry (so với 178 dự đoán và 177 đo của <code>String → String</code>)</span></div></div>
<pre><code class="language-bash">javac -d build 06-moc2-kieu.java 07-moc2-do-bo-nho.java
java -cp build -XX:+UseSerialGC -Xms512m -Xmx512m --add-opens java.base/java.util=ALL-UNNAMED DoKieu A
java -cp build -XX:+UseSerialGC -Xms512m -Xmx512m --add-opens java.base/java.util=ALL-UNNAMED DoKieu B</code></pre>
<div class="out">phuong an A: du doan 178 B/entry (chia bang 10), do duoc 177 B/entry, lech -1</div>
<div class="out">phuong an B: du doan 186 B/entry (chia bang 10), do duoc 186 B/entry, lech 0
 num     #instances         #bytes  class name (module)
   2:        201143        6436576  java.util.HashMap$Node (java.base@21.0.9)
   4:        200000        3200000  GiaTri
   5:        200000        3200000  Khoa
  10:          1567          50144  java.util.concurrent.ConcurrentHashMap$Node (java.base@21.0.9)
 341:             1             16  Khoa$$Lambda/0x0000008001000c30</div>
<p>Hai lần chạy, một dòng đầu mỗi lần (phương án A là mốc 1 làm lại để so cho công bằng). Công thức dự đoán <strong>186</strong>, đo được <strong>186</strong>; phương án A dự đoán 178, đo 177. Chênh giữa hai phương án: công thức nói +8 (khoá +16, giá trị −8), đo nói +9 (vì phép đo A lệch −1 so với công thức). Phần dưới của lần chạy B là <code>GC.class_histogram</code>: <code>Khoa</code> 3 200 000 byte / 200 000 đối tượng = <strong>16</strong>, <code>GiaTri</code> cũng 16, <code>HashMap$Node</code> 6 436 576 / 201 143 = <strong>32</strong> (201 143 gồm 200 000 của ta cộng đối tượng nền của JDK). Dòng cuối là một đối tượng lambda 16 byte (1 instance của lớp lambda sinh lúc chạy), do hàm tạo gọn của <code>Khoa</code> sinh ra lần đầu chạy. Mô hình và công cụ đồng ý với nhau, lần nữa.</p>
<p><strong>Câu hỏi "5 triệu entry thì sao?"</strong>: 186 × 5 000 000 = 930 000 000 byte cho riêng các đối tượng của bảng (khoảng 0,87 GiB), chưa tính khoảng trống mà bộ thu gom rác cần để làm việc (bài 1.4) và bộ nhớ ngoài heap. Một câu trả lời hợp lý trong <code>docs/bo-nho.md</code> là "cần heap rõ ràng lớn hơn 0,87 GiB, nên bắt đầu từ vài GiB và đo lại bằng log GC", chứ không phải "đúng 0,87 GiB".</p>
<p><strong>Bọc kiểu có đắt không?</strong> Trong kịch bản này mỗi entry tốn thêm 8–9 byte (hai đối tượng bọc 16 byte, nhưng <code>GiaTri</code> bỏ bớt một <code>String</code> trung gian). Cái bạn nhận lại không đo bằng byte: khoá không thể bị sửa, giá trị không bị lộ, <code>equals</code> đúng với mảng. Lưu ý đây là <em>một kịch bản đo</em> (chuỗi Latin-1, 200 000 entry, compressed oops bật); nếu khoá của bạn khác, hãy đo lại chứ đừng áp con số.</p>
<h4>▶️ So sánh với Node.js (bạn đang vận hành web Node)</h4>
<p>Trong JavaScript, <code>Map</code> so khoá kiểu đối tượng bằng <strong>danh tính</strong>, giống <code>HashMap</code> với <code>byte[]</code> trong Java; còn khoá chuỗi so theo nội dung. Đối tượng thường tưởng "bất biến" nhờ <code>Object.freeze</code> cũng chỉ đóng băng <em>nông</em>:</p>
<pre><code class="language-javascript">// Doi chieu Node.js: khoa kieu doi tuong trong Map la theo DANH TINH, khoa la chuoi theo NOI DUNG. Chay: node 08-node-khoa.js
const m = new Map();
m.set([1, 2, 3], "mang");
console.log("Map, khoa la mang [1,2,3]: get([1,2,3]) =", m.get([1, 2, 3]));
const k = { id: 1 };
const m2 = new Map([[k, "doi tuong"]]);
k.id = 2;
console.log("Map, khoa la object da sua id: get(k) =", m2.get(k), "(van tim thay vi so sanh theo danh tinh)");
console.log("Map, khoa la object moi { id: 2 }: get =", m2.get({ id: 2 }));
const o = {};
o[[1, 2, 3]] = "ep thanh chuoi";
console.log("Object, khoa la mang -&gt; ten thuoc tinh:", JSON.stringify(Object.keys(o)));
console.log("'a' === 'a' + '' :", "a" === "a" + "", "| new String('a') === 'a' :", new String("a") === "a");
const s = Object.freeze({ ten: "x", bac: [1, 2] });
s.bac.push(3);
console.log("Object.freeze la nong: bac =", JSON.stringify(s.bac));</code></pre>
<div class="out">Map, khoa la mang [1,2,3]: get([1,2,3]) = undefined
Map, khoa la object da sua id: get(k) = doi tuong (van tim thay vi so sanh theo danh tinh)
Map, khoa la object moi { id: 2 }: get = undefined
Object, khoa la mang -&gt; ten thuoc tinh: ["1,2,3"]
'a' === 'a' + '' : true | new String('a') === 'a' : false
Object.freeze la nong: bac = [1,2,3]</div>
<p>Hai bài học giống Java, một chi tiết khác: <code>Map</code> với khoá mảng/đối tượng so theo tham chiếu (nên <code>get([1, 2, 3])</code> trả <code>undefined</code>); khoá đối tượng bị sửa vẫn tra được vì <code>Map</code> của JavaScript không băm theo nội dung (khác <code>HashMap</code>: bạn thấy ở Phiếu 3 khoá sửa là mất); và <code>Object.freeze</code> không chạm vào mảng bên trong. Gán đối tượng vào làm tên thuộc tính thì bị ép thành chuỗi (<code>"1,2,3"</code>), một cách làm khoá "theo nội dung" mà nhiều người dùng ở Node, kèm rủi ro hai đối tượng khác nhau cho cùng một chuỗi.</p>
<h4>💡 Gợi ý cho Mốc dự án</h4>
<p><strong>Bậc 1:</strong> với từng kiểu, liệt kê <em>mọi đường</em> mà một đoạn mã bên ngoài có thể chạm tới trạng thái của nó (hàm tạo, getter, trường công khai, kiểu con, <code>toString</code>). <strong>Bậc 2:</strong> với mỗi đường, viết một dòng thí nghiệm "phá" (như 3 của <code>Moc2Kieu</code>) và xác nhận kiểu cũ hỏng, kiểu mới đúng. <strong>Bậc 3:</strong> ghi vào <code>docs/kieu-du-lieu.md</code> <em>lý do</em> của mỗi quy tắc cửa vào, vì hội đồng bảo vệ ở mốc 14 sẽ hỏi "vì sao 250, vì sao cấm khoảng trắng?" và câu trả lời "tôi thấy hợp lý" sẽ không đủ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chuẩn hoá ở getter thay vì ở hàm tạo.</strong> Nếu <code>Khoa</code> giữ chuỗi gốc rồi mới chuẩn hoá khi gọi <code>equals</code> hoặc <code>hashCode</code>, mỗi lần so sánh đều tốn thêm công và bạn rất dễ quên một chỗ (<code>compareTo</code>, <code>toString</code>…). Chuẩn hoá <strong>một lần ở hàm tạo</strong> rồi mọi nơi đều thấy dạng chuẩn. Và nhớ rằng "bất biến" chỉ đúng khi <em>mọi</em> thành phần bất biến: một <code>record</code> chứa <code>List</code> hay mảng vẫn bẻ được qua thành phần đó (xem 2.3).</p></div>
<h4>🎯 Đạt khi</h4>
<ul><li>Hai kiểu của đề tài đều bất biến, có kiểm ở cửa vào, và bộ kiểm hợp đồng của bạn in <code>dat</code> cho cả hai</li><li>Có ≥ 3 thí nghiệm "phá", mỗi thí nghiệm có cả bản "kiểu cũ hỏng" và "kiểu mới đúng" trong output dán vào README</li><li><code>docs/bo-nho.md</code> (cập nhật từ mốc 1) có bảng "dự đoán / đo được / lệch" cho ≥ 2 phương án, mỗi phương án một JVM mới, kèm một dòng <code>GC.class_histogram</code> (tổng byte chia số đối tượng khớp công thức)</li><li><code>docs/kieu-du-lieu.md</code> nêu lý do cho từng quy tắc cửa vào</li></ul>
<h4>📤 Nộp bài</h4>
<ul><li>link repo + commit/tag của mốc này (chứa hai kiểu, bộ kiểm, chương trình đo, <code>docs/kieu-du-lieu.md</code>, <code>docs/bo-nho.md</code>)</li><li>dán vào README output một lần chạy bộ kiểm và bộ đo, kèm dòng phiên bản JDK</li></ul>
<p>Dán link repo (và commit hoặc tag hoàn thành mốc này) vào khung nộp bài bên dưới bài này, tick các mục "Đạt khi", rồi đánh dấu mốc đã xong.</p>

<h3>💼 Ở công ty làm thế nào</h3>
<ul>
<li><strong>Review code cho "lớp giá trị".</strong> Người review hỏi sáu câu: trường nào <code>final</code> (và có trường nào là mảng, <code>List</code>, <code>Date</code>, <code>StringBuilder</code> không)? Hàm tạo có sao chép không? Getter có trả thẳng cấu trúc bên trong không? <code>equals</code>/<code>hashCode</code>/<code>compareTo</code> dùng cùng tập trường không? Giá trị "cùng nghĩa" có được chuẩn hoá về một dạng không? <code>toString</code> có lộ dữ liệu nhạy cảm không?</li>
<li><strong>Công cụ phân tích tĩnh.</strong> Nhiều nhóm bật SpotBugs (các mẫu cảnh báo tên <code>EI_EXPOSE_REP</code> và <code>EI_EXPOSE_REP2</code> chính là "lộ biểu diễn bên trong" ở getter và ở hàm tạo) hoặc kiểm tra của IDE; chúng bắt đúng loại lỗi của Phiếu 3. Công cụ này không chạy ở đây, bạn tự bật trên dự án của mình.</li>
<li><strong>Tiền ngoài Java.</strong> Cơ sở dữ liệu lưu tiền bằng cột <code>NUMERIC</code> (xem khoá <a href="/courses/postgresql">PostgreSQL</a>), không phải <code>float</code>. Khi JSON đi sang trình duyệt hay Node, số JSON thường bị đọc thành <code>double</code>, nên nhiều API gửi tiền dưới dạng <strong>chuỗi</strong> hoặc <strong>số nguyên theo đơn vị nhỏ nhất</strong>; hãy hỏi nhóm bạn quy ước nào đang dùng trước khi viết.</li>
<li><strong>Khoá cache và khoá map.</strong> Trong code thật, khoá cache thường là <code>String</code>, <code>Long</code>, <code>UUID</code>, <code>record</code> hoặc enum, hiếm khi là lớp tự viết sửa được. Đó không phải thói quen thẩm mỹ: chúng bất biến sẵn, và bất biến cũng cho phép chia sẻ giữa nhiều luồng mà không cần khoá (bài 8.2 nói chi tiết).</li>
<li><strong>Test hợp đồng.</strong> Thay vì tin "chắc là đúng", nhóm viết một test nhỏ giống bộ kiểm ở Phiếu 4 cho mỗi lớp giá trị quan trọng, hoặc dùng thư viện kiểm hợp đồng <code>equals</code>/<code>hashCode</code> chuyên dụng (không chạy ở đây).</li>
</ul>

<h3>🎤 Phỏng vấn viên sẽ hỏi</h3>
<p>Bốn câu dưới đây khác với các câu về <code>equals</code>/<code>hashCode</code> quen thuộc ở <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">phần câu hỏi Java và OOP của khoá chuẩn bị phỏng vấn</a>: mỗi câu đòi chứng minh bằng thí nghiệm hoặc mã nguồn.</p>
<p><strong>1. (Fresher)</strong> "Khai báo <code>final List&lt;String&gt; ds = new ArrayList&lt;&gt;();</code> thì <code>ds</code> có bất biến không?"</p>
<p><strong>Mẫu:</strong> Không. <code>final</code> khoá <em>biến</em> <code>ds</code> không được trỏ sang danh sách khác, còn nội dung danh sách vẫn <code>add</code>, <code>remove</code> thoải mái. Bất biến thật cần kiểu bất biến như <code>List.of</code>/<code>List.copyOf</code> (thử <code>add</code> sẽ ném <code>UnsupportedOperationException</code>, đúng như dòng cuối Phiếu 4). <strong>Đào sâu "vì sao":</strong> "<code>List.copyOf</code> luôn sao chép phải không?" — Không: nếu đối số đã là danh sách bất biến của JDK thì trả lại chính nó (<code>ImmutableCollections.listCopy</code>), vì không ai sửa được nên chia sẻ an toàn. <strong>Lỗi hay gặp:</strong> nói "final nghĩa là hằng", lẫn lộn <em>tham chiếu bất biến</em> với <em>đối tượng bất biến</em>.</p>
<p><strong>2. (1–2 năm)</strong> "Lớp <code>Tien</code> chứa <code>BigDecimal</code>: bạn viết <code>equals</code> và <code>hashCode</code> thế nào để 2.0 và 2.00 là một khoản?"</p>
<p><strong>Mẫu:</strong> <code>BigDecimal.equals</code> so cả scale nên 2.0 khác 2.00, còn <code>compareTo</code> so giá trị. Cách gọn nhất là <strong>chuẩn hoá scale trong hàm tạo</strong> (ví dụ <code>setScale(2, RoundingMode.HALF_UP)</code>) rồi dùng <code>equals</code>/<code>hashCode</code> của chính <code>BigDecimal</code>; cho <code>compareTo</code> so cùng tập trường với <code>equals</code> (đơn vị trước, số tiền sau). <strong>Đào sâu "vì sao":</strong> "sao không dùng <code>compareTo(...) == 0</code> trong <code>equals</code>?" — vì <code>hashCode</code> của <code>BigDecimal</code> lại phụ thuộc scale, nên hai số "bằng" theo <code>compareTo</code> có thể khác <code>hashCode</code>, phá hợp đồng với <code>HashMap</code>. <strong>Lỗi hay gặp:</strong> chuẩn hoá ở nơi gọi thay vì trong lớp; quên rằng <code>HALF_UP</code> là một quyết định nghiệp vụ.</p>
<p><strong>3. (1–2 năm)</strong> "Dùng <code>byte[]</code> làm khoá <code>HashMap</code> được không? Nếu cần thì làm thế nào?"</p>
<p><strong>Mẫu:</strong> Được về cú pháp nhưng sai về ý nghĩa: mảng dùng <code>equals</code>/<code>hashCode</code> của <code>Object</code> nên chỉ tra được bằng <em>chính đối tượng mảng đó</em> (output nhóm 1 của Mốc 2 cho <code>null</code>). Cách đúng: bọc trong một kiểu bất biến sao chép khi vào/ra và dùng <code>Arrays.equals</code>/<code>Arrays.hashCode</code> (như <code>GiaTri</code>), hoặc chuyển sang kiểu đã có hợp đồng đúng như <code>String</code> hay <code>List</code> bất biến. <strong>Đào sâu "vì sao":</strong> "vì sao phải sao chép khi vào, chỉ bọc không đủ sao?" — vì nếu giữ chính mảng của người gọi, họ sửa mảng thì khoá "đổi" bên trong bảng băm và bạn lại gặp nút mồ côi như Phiếu 3. <strong>Lỗi hay gặp:</strong> bọc nhưng không sao chép; hoặc dùng <code>new String(bytes)</code> làm khoá, làm hỏng dữ liệu nhị phân không phải văn bản hợp lệ.</p>
<p><strong>4. (3–4 năm)</strong> "Làm sao bạn <em>chứng minh</em> một lớp là bất biến, và vì sao bất biến giúp chia sẻ giữa các luồng?"</p>
<p><strong>Mẫu:</strong> Ba tầng chứng cứ: (1) đọc mã/<code>javap -p</code>: mọi trường <code>final</code>, lớp <code>final</code>, hoặc mọi hàm tạo <code>private</code> (kèm factory tĩnh), để không ai kế thừa thêm trạng thái sửa được (hàm tạo package-private chưa đủ: lớp cùng package vẫn kế thừa được); (2) kiểm từng thành phần: mảng/danh sách/<code>Date</code> được sao chép vào và ra, thành phần còn lại cũng bất biến; (3) test như Phiếu 4 và Mốc 2: sửa nguồn, sửa giá trị trả ra, rồi xem trạng thái có đổi không. Về luồng, JLS §17.5 ("final Field Semantics") đảm bảo rằng một luồng nhìn thấy đối tượng qua tham chiếu bình thường vẫn thấy <em>các trường <code>final</code> đã gán xong trong hàm tạo</em> đúng giá trị, miễn <code>this</code> không bị rò khỏi hàm tạo; không có trạng thái đổi nên không cần khoá. <strong>Đào sâu "vì sao":</strong> "nếu đối tượng bất biến nhưng tham chiếu tới nó là một trường thường thì sao?" — đối tượng thì an toàn, nhưng việc <em>công bố</em> tham chiếu (luồng khác có thấy trường đó đã được gán chưa) vẫn cần <code>volatile</code>, khoá hay công bố an toàn khác (bài 8.2). <strong>Lỗi hay gặp:</strong> tưởng "bất biến" tự giải quyết mọi vấn đề đồng thời; quên rằng <code>record</code> chỉ bất biến <em>nông</em>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy lại <code>03-phieu3-khoa.java</code> và dán dòng 3a vào biên bản.</li>
<li>Chép <code>09a-thuc-hanh-record.java</code> (đổi <code>MaGiam</code> thành <code>record MaGiam(String ma) {}</code>, bỏ dòng sửa khoá) và chạy: khoá tra được cả bằng đối tượng khác cùng giá trị.</li>
<li>Chép <code>09b-thuc-hanh-loi.java</code> (cùng record, thêm lại dòng <code>k.ma = "TET26";</code>) và biên dịch bằng <code>javac</code>: trình biên dịch chặn từ đầu, trước khi chạy.</li>
<li>Viết một câu giải thích vì sao lỗi ở bước 3 là điều tốt: lỗi chuyển từ "sai im lặng lúc chạy" sang "báo ngay lúc biên dịch".</li>
</ol><p><strong>Đạt khi:</strong> bước 2 in đúng <code>get(k) = 100, get(new MaGiam("TET25")) = 100</code> và bước 3 in thông báo <code>cannot assign a value to final variable ma</code>.</p></div>
<p>Output thật của hai bước (đường dẫn trong thông báo lỗi phụ thuộc nơi bạn đặt tệp):</p>
<div class="out">get(k) = 100, get(new MaGiam("TET25")) = 100</div>
<div class="out">chay/jvc-2-4-lab/09b-thuc-hanh-loi.java:6: error: cannot assign a value to final variable ma
        k.ma = "TET26";
         ^
1 error</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Immutable (bất biến)</span><span class="v">Đối tượng sau khi tạo xong thì không thể đổi trạng thái, kể cả qua getter hay tham số đã truyền vào.</span></div>
<div class="kv"><span class="k">Defensive copy (bản sao phòng thủ)</span><span class="v">Sao chép dữ liệu sửa được khi nhận vào hoặc trả ra để người ngoài không sửa được bên trong.</span></div>
<div class="kv"><span class="k">Normalization (chuẩn hoá)</span><span class="v">Đưa các cách viết "cùng nghĩa" về một dạng duy nhất ở cửa vào (scale 2, NFC) để <code>equals</code> khớp nghĩa nghiệp vụ.</span></div>
<div class="kv"><span class="k">Contract (hợp đồng)</span><span class="v">Các luật mà <code>equals</code>, <code>hashCode</code>, <code>compareTo</code> phải tuân theo để collection hoạt động đúng.</span></div>
<div class="kv"><span class="k">Surrogate pair (cặp thay thế)</span><span class="v">Hai đơn vị UTF-16 cùng biểu diễn một ký tự ngoài vùng 16 bit, ví dụ emoji.</span></div>
<div class="kv"><span class="k">Constant variable (biến hằng)</span><span class="v">Biến <code>final</code> gán bằng biểu thức hằng; trình biên dịch thay thẳng giá trị và gộp phép nối hằng.</span></div>
<div class="kv"><span class="k">Shallow copy (bản sao nông)</span><span class="v">Sao chép bản thân nhưng các phần tử bên trong vẫn là những đối tượng cũ.</span></div>
<div class="kv"><span class="k">Scale (số chữ số sau dấu phẩy)</span><span class="v">Phần của <code>BigDecimal</code> cho biết có bao nhiêu chữ số thập phân; <code>equals</code> so cả phần này.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Phép tính chạy trong kiểu của <em>toán hạng</em>, không phải kiểu của biến đích: <code>int * int</code> tràn trước khi gán vào <code>long</code>.</li>
<li><code>==</code> trên chuỗi chỉ đúng khi cả hai bên là cùng một đối tượng: hằng gộp lúc biên dịch thì có, chuỗi nối lúc chạy hoặc <code>new String</code> thì không; <code>javap</code> cho bạn thấy ngay.</li>
<li><code>HashMap</code> lưu sẵn <code>hash</code> trong nút và so <code>equals</code> khi tra; sửa khoá sau <code>put</code> làm mục còn đó mà không tra được.</li>
<li><code>final</code> chỉ khoá tham chiếu; bất biến thật cần sao chép khi vào, sao chép (hoặc trả bản bất biến) khi ra và chuẩn hoá ở cửa vào.</li>
<li>Một bộ kiểm hợp đồng chạy bằng máy thay cho niềm tin "chắc là đúng"; nhưng <code>dat</code> chỉ có nghĩa với các tình huống bộ kiểm đã thử.</li>
<li>Cấu trúc nhìn thấy trước khi đo: công thức cộng byte cho ra 186 byte một entry <code>Khoa → GiaTri</code>, và phép đo đồng ý.</li>
</ul>

<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JLS 21 — Chương 15: Biểu thức (có mục biểu thức hằng và toán tử số học)</span><span class="lc-sub">Đọc để thấy luật chính thức cho việc gộp <code>"java" + "21"</code> lúc biên dịch và cho phép tính tràn số.</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">JLS 21 — Chương 17: Luồng và khoá (có mục ngữ nghĩa của trường final)</span><span class="lc-sub">Nguồn gốc của lời hứa "đối tượng bất biến công bố qua tham chiếu thường vẫn thấy đúng trường final".</span></span>
</a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Javadoc Java SE 21 — BigDecimal</span><span class="lc-sub">Mô tả chính thức của <code>equals</code> (so cả scale), <code>compareTo</code>, <code>setScale</code> và các chế độ làm tròn.</span></span>
</a>
<a class="link-card" href="https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/java/util/HashMap.java" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn OpenJDK — HashMap.java</span><span class="lc-sub">Tự mở hàm <code>getNode</code> và lớp <code>Node</code> để kiểm lại điều Phiếu 3 nói (số dòng trên nhánh master có thể khác bản 21.0.9 trong bài).</span></span>
</a>

</div>
`,
    },
    {
      title: "2.5 — Chapter 2 quiz|||2.5 — Kiểm tra Chương 2",
      slug: "jvc-2-5-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống về Integer cache và mở hộp, String pool và Unicode, khoá bị sửa trong HashMap, TreeSet và equals, BigDecimal và bản sao phòng thủ, mỗi câu kèm chương trình chạy thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.5 · Quiz</span>
<h2>Eight questions: can you predict data types, String and immutable keys before you run them?</h2>
<p class="lead">Chapter 2 taught the traps at the data-type level: wrappers and the Integer cache, unboxing, the string pool, Unicode characters, keys mutated inside a HashMap, ordering that disagrees with equals, BigDecimal and immutable classes. These eight situation questions follow the lesson order (2.1 to 2.4). Read the code or the output, choose an answer, then compare with the explanation. Every explanation names the real program and output in the course folder, so you can run it yourself.</p>
<h3>Self-check before you start</h3>
<ul><li>I can explain why an <code>Integer</code> 127 compared with <code>==</code> gives true while 128 gives false, and why <code>Long.equals(127)</code> is false (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-1-primitive-wrapper">lesson 2.1</a>).</li><li>I can point at the line that silently unboxes and throws <code>NullPointerException</code>, even inside a <code>? :</code> operator (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-1-primitive-wrapper">lesson 2.1</a>).</li><li>I can tell a string constant folded at compile time from a string built at run time, and I know what <code>intern()</code> does (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-2-string-ben-trong">lesson 2.2</a>).</li><li>I can say that <code>length()</code> counts UTF-16 units, not the characters a user sees (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-2-string-ben-trong">lesson 2.2</a>).</li><li>I can predict what happens when a key is changed after <code>put</code> into a HashMap, and when a comparator disagrees with equals (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-3-hop-dong-doi-tuong">lesson 2.3</a>).</li><li>I can choose how to build a <code>BigDecimal</code> and the right defensive copy for an immutable value type (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-4-lab">lab 2.4</a>).</li></ul>
<p>Time limit 12 minutes, 8 questions, 1 point each. If you score 6 or less, reopen the lesson named in the explanation of every question you missed, then re-run the program named there and compare the output line by line.</p>
<h3>Which question tests which lesson</h3>
<table><thead><tr><th>Question</th><th>Lesson</th><th>Topic</th></tr></thead><tbody><tr><td>1</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-1-primitive-wrapper">2.1</a></td><td>Integer cache, <code>==</code> and <code>Long.equals(Integer)</code></td></tr><tr><td>2</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-1-primitive-wrapper">2.1</a></td><td>Hidden unboxing and the <code>? :</code> operator</td></tr><tr><td>3</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-2-string-ben-trong">2.2</a></td><td>String pool, constants folded at compile time, <code>intern()</code></td></tr><tr><td>4</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-2-string-ben-trong">2.2</a></td><td>String length: UTF-16, surrogate pairs, emoji</td></tr><tr><td>5</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-3-hop-dong-doi-tuong">2.3</a></td><td>A key mutated after it went into a HashMap (the ghost node)</td></tr><tr><td>6</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-3-hop-dong-doi-tuong">2.3</a></td><td>TreeSet with a comparator inconsistent with equals</td></tr><tr><td>7</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-4-lab">2.4</a></td><td>BigDecimal: built from double or string, scale, rounding money</td></tr><tr><td>8</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-4-lab">2.4</a></td><td>Defensive copies for an immutable value type (milestone 2)</td></tr></tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — the most-missed question: believing that a key already in a HashMap can always be found.</strong> In question 5 the entry is still in the map (size = 1, values() still prints the value) but no key finds it: the node stores the hash computed at put time (Objects.hash(101) = 132) and the changed key now hashes to 133. <code>get(p)</code> misses because the new hash differs from the hash stored in the node (equals is not even called); <code>get(new Phong(101))</code> misses because the hash matches but equals compares against the key that was changed to 102 and fails. No error, no exception, only data that disappears silently. How to avoid it: keys must be immutable, or copied before put. Run the question 5 program below and look at the last line: put the key back to its old value and the entry "comes alive" again.</p></div>
<p>Below are the source code and the real output of all eight questions, in the order of questions 1 to 8 (every program is in <code>chay/jvc-2-5-quiz/</code>). Each program runs with <code>java Name.java</code> (single-file source launcher, JDK 11 or later; the first class in the file is the one that runs). Output copied from a real run on the author machine — JDK 21.0.9, macOS arm64, 10 cores.</p>
<p><strong>Question 1</strong> — the Integer cache and <code>Long.equals(Integer)</code>:</p>
<pre><code class="language-java">class HopSo {
    public static void main(String[] args) {
        Integer a = 127, b = 127;
        Integer c = 128, d = 128;
        Long l = 127L;
        System.out.println("a == b          : " + (a == b));
        System.out.println("c == d          : " + (c == d));
        System.out.println("c.equals(d)     : " + c.equals(d));
        System.out.println("l.equals(127)   : " + l.equals(127));
        System.out.println("l.equals(127L)  : " + l.equals(127L));
    }
}</code></pre>
<div class="out">a == b          : true
c == d          : false
c.equals(d)     : true
l.equals(127)   : false
l.equals(127L)  : true</div>
<p><strong>Question 2</strong> — hidden unboxing (four lines A to D; try changing <code>0</code> to <code>Integer.valueOf(0)</code> on line C and watch the exception disappear):</p>
<pre><code class="language-java">import java.util.HashMap;
import java.util.Map;

class Diem {
    public static void main(String[] args) {
        Map&lt;String, Integer&gt; diem = new HashMap&lt;&gt;();
        diem.put("an", 8);
        boolean coDiem = args.length == 0;   // luon true khi chay khong doi so

        try { int d = diem.get("binh"); System.out.println("A: " + d); }
        catch (NullPointerException e) { System.out.println("A: NullPointerException"); }

        try { Integer x = diem.get("binh"); System.out.println("B: " + x); }
        catch (NullPointerException e) { System.out.println("B: NullPointerException"); }

        try { Integer z = coDiem ? diem.get("binh") : 0; System.out.println("C: " + z); }
        catch (NullPointerException e) { System.out.println("C: NullPointerException"); }

        try { Integer z = coDiem ? diem.get("binh") : Integer.valueOf(0); System.out.println("D: " + z); }
        catch (NullPointerException e) { System.out.println("D: NullPointerException"); }
    }
}</code></pre>
<div class="out">A: NullPointerException
B: null
C: NullPointerException
D: null</div>
<p><strong>Question 3</strong> — comparing strings. The first four output lines are <code>a == b</code>, <code>a == d</code>, <code>a == f</code> and <code>a == d.intern()</code>; the last line is <code>a.equals(d)</code>:</p>
<pre><code class="language-java">class HoChuoi {
    public static void main(String[] args) {
        String a = "java";
        String b = "ja" + "va";
        String c = "ja";
        String d = c + "va";
        final String e = "ja";
        String f = e + "va";
        System.out.println("a == b          : " + (a == b));
        System.out.println("a == d          : " + (a == d));
        System.out.println("a == f          : " + (a == f));
        System.out.println("a == d.intern() : " + (a == d.intern()));
        System.out.println("a.equals(d)     : " + a.equals(d));
    }
}</code></pre>
<div class="out">a == b          : true
a == d          : false
a == f          : true
a == d.intern() : true
a.equals(d)     : true</div>
<p>The bytecode of the class <code>HoChuoi</code> above confirms the reason: <code>"ja" + "va"</code> becomes a single <code>ldc</code> of the string "java", while <code>c + "va"</code> with a non-constant c becomes an <code>invokedynamic</code> (a dynamic call site; <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-2-string-ben-trong">lesson 2.2</a> explains it). The real command and output (<code>f</code> is also an <code>ldc</code> because <code>e</code> is <code>final</code>):</p>
<div class="out">$ javap -c -p -cp build HoChuoi | grep -E "ldc|invokedynamic|astore" | head -7
       0: ldc           #7                  // String java
       2: astore_1
       3: ldc           #7                  // String java
       5: astore_2
       6: ldc           #9                  // String ja
       8: astore_3
      10: invokedynamic #11,  0             // InvokeDynamic #0:makeConcatWithConstants:(Ljava/lang/String;)Ljava/lang/String;</div>
<p><strong>Question 4</strong> — string length with an emoji (the surrogate pair is written with the escapes <code>&#92;uD83D&#92;uDE00</code> so the source file does not depend on the file encoding):</p>
<pre><code class="language-java">class KyTu {
    public static void main(String[] args) {
        String ten = "a&#92;uD83D&#92;uDE00b";   // a, cap thay the cua U+1F600, b
        System.out.println("length()           = " + ten.length());
        System.out.println("codePointCount     = " + ten.codePointCount(0, ten.length()));
        System.out.println("charAt(1) (hex)    = " + Integer.toHexString(ten.charAt(1)));
        System.out.println("codePointAt(1) hex = " + Integer.toHexString(ten.codePointAt(1)));
        System.out.println("length() &lt;= 3 ?    = " + (ten.length() &lt;= 3));
        StringBuilder dao = new StringBuilder(ten).reverse();
        StringBuilder ra = new StringBuilder();
        dao.codePoints().forEach(cp -&gt; ra.append(Integer.toHexString(cp)).append(' '));
        System.out.println("reverse (code point) = " + ra.toString().trim());
    }
}</code></pre>
<div class="out">length()           = 4
codePointCount     = 3
charAt(1) (hex)    = d83d
codePointAt(1) hex = 1f600
length() &lt;= 3 ?    = false
reverse (code point) = 62 1f600 61</div>
<p><strong>Question 5</strong> — a key mutated after <code>put</code> (the program used in the Trap box above):</p>
<pre><code class="language-java">import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

class KhoaSua {
    public static void main(String[] args) {
        Map&lt;Phong, String&gt; chu = new HashMap&lt;&gt;();
        Phong p = new Phong(101);
        chu.put(p, "An");
        p.so = 102;                                   // sua khoa SAU khi put
        System.out.println("size                  = " + chu.size());
        System.out.println("get(p)                = " + chu.get(p));
        System.out.println("get(new Phong(101))   = " + chu.get(new Phong(101)));
        System.out.println("get(new Phong(102))   = " + chu.get(new Phong(102)));
        System.out.println("duyet                 = " + chu.values());
        p.so = 101;                                   // sua nguoc lai
        System.out.println("sau khi sua nguoc get(p) = " + chu.get(p));
    }
}

class Phong {
    int so;
    Phong(int so) { this.so = so; }
    @Override public boolean equals(Object o) { return o instanceof Phong q &amp;&amp; q.so == so; }
    @Override public int hashCode() { return Objects.hash(so); }
}</code></pre>
<div class="out">size                  = 1
get(p)                = null
get(new Phong(101))   = null
get(new Phong(102))   = null
duyet                 = [An]
sau khi sua nguoc get(p) = An</div>
<p><strong>Question 6</strong> — HashSet and TreeSet with a case-insensitive comparator:</p>
<pre><code class="language-java">import java.util.HashSet;
import java.util.Set;
import java.util.TreeSet;

class KhongPhanBiet {
    public static void main(String[] args) {
        String[] tag = {"Java", "JAVA", "java", "Kotlin"};
        Set&lt;String&gt; ha = new HashSet&lt;&gt;();
        Set&lt;String&gt; cay = new TreeSet&lt;&gt;(String.CASE_INSENSITIVE_ORDER);
        for (String t : tag) { ha.add(t); cay.add(t); }
        System.out.println("HashSet.size            = " + ha.size());
        System.out.println("TreeSet.size            = " + cay.size());
        System.out.println("TreeSet giu phan tu     = " + cay);
        System.out.println("TreeSet.contains(jAvA)  = " + cay.contains("jAvA"));
        System.out.println("HashSet.contains(jAvA)  = " + ha.contains("jAvA"));
        System.out.println("cay.equals(ha)          = " + cay.equals(ha));
        System.out.println("ha.equals(cay)          = " + ha.equals(cay));
    }
}</code></pre>
<div class="out">HashSet.size            = 4
TreeSet.size            = 2
TreeSet giu phan tu     = [Java, Kotlin]
TreeSet.contains(jAvA)  = true
HashSet.contains(jAvA)  = false
cay.equals(ha)          = false
ha.equals(cay)          = false</div>
<p><strong>Question 7</strong> — BigDecimal: built from double or string, scale, rounding money:</p>
<pre><code class="language-java">import java.math.BigDecimal;
import java.math.RoundingMode;

class Tien {
    public static void main(String[] args) {
        BigDecimal a = new BigDecimal(0.1);
        BigDecimal b = BigDecimal.valueOf(0.1);
        BigDecimal c = new BigDecimal("0.10");
        System.out.println("a.equals(b)       : " + a.equals(b));
        System.out.println("b.equals(c)       : " + b.equals(c));
        System.out.println("b.compareTo(c)==0 : " + (b.compareTo(c) == 0));
        System.out.println("scale a, b, c     : " + a.scale() + ", " + b.scale() + ", " + c.scale());
        System.out.println("a bat dau bang    : " + a.toString().substring(0, 22));
        BigDecimal vat = new BigDecimal("199.99").multiply(new BigDecimal("0.10"));
        System.out.println("vat tho           : " + vat + " (scale " + vat.scale() + ")");
        System.out.println("vat HALF_UP, 2    : " + vat.setScale(2, RoundingMode.HALF_UP));
        System.out.println("2.5 HALF_UP, 0    : " + new BigDecimal("2.5").setScale(0, RoundingMode.HALF_UP));
        System.out.println("2.5 HALF_EVEN, 0  : " + new BigDecimal("2.5").setScale(0, RoundingMode.HALF_EVEN));
    }
}</code></pre>
<div class="out">a.equals(b)       : false
b.equals(c)       : false
b.compareTo(c)==0 : true
scale a, b, c     : 55, 1, 2
a bat dau bang    : 0.10000000000000000555
vat tho           : 19.9990 (scale 4)
vat HALF_UP, 2    : 20.00
2.5 HALF_UP, 0    : 3
2.5 HALF_EVEN, 0  : 2</div>
<p><strong>Question 8</strong> — class A has only <code>final</code> on the field, class B copies the array at both doors (the constructor and the accessor):</p>
<pre><code class="language-java">import java.util.Arrays;

class GiaTriThu {
    public static void main(String[] args) {
        byte[] nguon = {1, 2, 3};
        GiaTriA a = new GiaTriA(nguon);
        GiaTriB b = new GiaTriB(nguon);
        int ha0 = a.hashCode(), hb0 = b.hashCode();
        nguon[0] = 9;                     // sua mang nguon sau khi tao
        a.bytes()[1] = 8;                 // sua mang lay tu accessor
        b.bytes()[1] = 8;
        System.out.println("A (final, khong chep): " + Arrays.toString(a.bytes()) + "  hash doi: " + (a.hashCode() != ha0));
        System.out.println("B (chep o ca hai dau): " + Arrays.toString(b.bytes()) + "  hash doi: " + (b.hashCode() != hb0));
        System.out.println("nguon sau cung       : " + Arrays.toString(nguon));
    }
}

final class GiaTriA {
    private final byte[] data;
    GiaTriA(byte[] data) { this.data = data; }
    byte[] bytes() { return data; }
    @Override public int hashCode() { return Arrays.hashCode(data); }
}

final class GiaTriB {
    private final byte[] data;
    GiaTriB(byte[] data) { this.data = data.clone(); }
    byte[] bytes() { return data.clone(); }
    @Override public int hashCode() { return Arrays.hashCode(data); }
}</code></pre>
<div class="out">A (final, khong chep): [9, 8, 3]  hash doi: true
B (chep o ca hai dau): [1, 2, 3]  hash doi: false
nguon sau cung       : [9, 8, 3]</div>
<h3>Chapter 2 topics the eight questions do not ask</h3>
<p>The eight questions follow the programs above, so some topics that come up often in interviews for 1–4 years of experience have no question of their own. Do not skip them; the table shows where to review:</p>
<table><thead><tr><th>Topic not in the quiz</th><th>Review in</th><th>What to remember</th></tr></thead><tbody><tr><td>Java is pass-by-value, also for references</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-3-hop-dong-doi-tuong">lesson 2.3</a></td><td>A method receives a copy of the reference: reassigning the parameter does not affect the caller, but changing the object through the reference does.</td></tr><tr><td><code>0.1 + 0.2</code> (IEEE 754) versus <code>BigDecimal</code></td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-1-primitive-wrapper">lesson 2.1</a></td><td>A double cannot represent 0.1 exactly; when money or measures must be exact, use BigDecimal built from a string.</td></tr><tr><td>Overflow and <code>Math.addExact</code></td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-1-primitive-wrapper">lesson 2.1</a></td><td>An int overflows silently into a negative number; addExact throws ArithmeticException instead of returning a wrong result.</td></tr><tr><td>Compact strings, <code>StringBuilder</code> versus <code>StringBuffer</code></td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-2-string-ben-trong">lesson 2.2</a></td><td>Both share the same byte array; StringBuffer differs only in that every method is synchronized.</td></tr><tr><td>A nested class holding a reference to the outer class</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-3-hop-dong-doi-tuong">lesson 2.3</a></td><td>A non-static nested class silently holds the outer instance, which can keep an object alive longer than intended; make it static if it does not need the outer one.</td></tr></tbody></table>
<p>The first three topics have a real program (<code>09-ngoai-quiz.java</code>). Predict each line before you look at the output: does <code>n</code> change, does <code>m[0]</code> change, what does <code>sb</code> print?</p>
<pre><code class="language-java">import java.math.BigDecimal;

class NgoaiQuiz {
    static void gan(int[] m, StringBuilder sb, int n) {
        n = 99;                 // chi doi ban sao cua n
        sb = new StringBuilder("moi");   // chi doi ban sao tham chieu
        m[0] = 99;              // nhung di theo tham chieu thi sua duoc doi tuong that
        sb.append("!");
    }

    public static void main(String[] args) {
        int n = 1;
        int[] m = {1};
        StringBuilder sb = new StringBuilder("cu");
        gan(m, sb, n);
        System.out.println("n = " + n + ", m[0] = " + m[0] + ", sb = " + sb);

        System.out.println("0.1 + 0.2 = " + (0.1 + 0.2) + "  (== 0.3 ? " + (0.1 + 0.2 == 0.3) + ")");
        BigDecimal t = new BigDecimal("0.1").add(new BigDecimal("0.2"));
        System.out.println("BigDecimal 0.1 + 0.2 = " + t + "  (equals 0.3 ? " + t.equals(new BigDecimal("0.3")) + ")");

        System.out.println("Integer.MAX_VALUE + 1 = " + (Integer.MAX_VALUE + 1));
        try { Math.addExact(Integer.MAX_VALUE, 1); }
        catch (ArithmeticException e) { System.out.println("addExact: " + e.getMessage()); }
    }
}</code></pre>
<div class="out">n = 1, m[0] = 99, sb = cu
0.1 + 0.2 = 0.30000000000000004  (== 0.3 ? false)
BigDecimal 0.1 + 0.2 = 0.3  (equals 0.3 ? true)
Integer.MAX_VALUE + 1 = -2147483648
addExact: integer overflow</div>
<p>The first line is the heart of pass-by-value: <code>n = 99</code> and <code>sb = new StringBuilder("moi")</code> only change local copies, so the caller still sees <code>n = 1</code> and <code>sb = cu</code>; <code>m[0] = 99</code> follows the reference to the same array, so the caller sees 99. None of the outputs above depends on timing or on the number of cores; only the offsets and constant-pool numbers in the javap lines may differ on another JDK build. All nine programs can be re-run with <code>sh chay/jvc-2-5-quiz/chay.sh</code>.</p>
<h3>The chapter in one line</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Lesson 2.1</span><span class="lz-t">Primitives and wrappers</span><span class="lz-d">Overflow, the Integer cache, hidden unboxing, IEEE 754, BigDecimal.</span></div><div class="lz-step"><span class="lz-k">Lesson 2.2</span><span class="lz-t">String from the inside</span><span class="lz-d">Immutability, the string pool, compact strings, concatenation, Unicode.</span></div><div class="lz-step"><span class="lz-k">Lesson 2.3</span><span class="lz-t">Object contracts</span><span class="lz-d">equals, hashCode, compareTo, mutated keys, defensive copies, nested classes.</span></div><div class="lz-step"><span class="lz-k">Lesson 2.4</span><span class="lz-t">Lab and milestone 2</span><span class="lz-d">Four bug tickets, immutable Khoa and GiaTri types for CTCache.</span></div></div>
<p>Next: Chapter 3 starts with <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-1-arraylist-iterator">lesson 3.1</a> — ArrayList, ArrayDeque and iterators from the inside; the HashMap hash table, where the immutable keys of this chapter pay off, follows in <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-2-hashmap-ben-trong">lesson 3.2</a>.</p>
<p>📌 Read on in the official sources behind these questions:</p>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html" target="_blank" rel="noopener"><span class="lc-ico">📗</span><span class="lc-body"><span class="lc-title">JLS SE 21, chapter 5: Conversions and Contexts</span><span class="lc-sub">§5.1.7 (boxing, the Integer cache) behind question 1 and §5.1.8 (unboxing) behind question 2.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.25" target="_blank" rel="noopener"><span class="lc-ico">📗</span><span class="lc-body"><span class="lc-title">JLS SE 21, §15.25: Conditional Operator ? :</span><span class="lc-sub">The type rule of the <code>? :</code> operator (one operand int, one Integer ⇒ type int) behind question 2.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc: java.math.BigDecimal</span><span class="lc-sub">Why equals compares the scale, and the RoundingMode values behind question 7.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeSet.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc: java.util.TreeSet</span><span class="lc-sub">The part about an ordering inconsistent with equals behind question 6.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.5 · Kiểm tra</span>
<h2>Tám câu: bạn đoán được kết quả của kiểu dữ liệu, String và khoá bất biến trước khi chạy chưa?</h2>
<p class="lead">Chương 2 đã dạy những bẫy ở tầng kiểu dữ liệu: lớp bao (wrapper) và Integer cache, mở hộp (unboxing), String pool, ký tự Unicode, khoá bị sửa trong HashMap, so sánh nhất quán với equals, BigDecimal và lớp bất biến. Tám câu tình huống này đi theo thứ tự bài (2.1 đến 2.4). Đọc đoạn mã hoặc output, chọn đáp án, rồi đối chiếu lời giải. Mỗi lời giải nêu rõ chương trình và output thật trong thư mục của khoá, nên bạn tự chạy lại được.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul><li>Tôi giải thích được vì sao <code>Integer</code> 127 so bằng <code>==</code> ra true còn 128 ra false, và vì sao <code>Long.equals(127)</code> ra false (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-1-primitive-wrapper">bài 2.1</a>).</li><li>Tôi chỉ ra được dòng nào ngầm mở hộp (unboxing: lấy giá trị nguyên thuỷ ra khỏi lớp bao) và ném <code>NullPointerException</code>, kể cả trong toán tử <code>? :</code> (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-1-primitive-wrapper">bài 2.1</a>).</li><li>Tôi phân biệt được chuỗi hằng gộp lúc biên dịch với chuỗi dựng lúc chạy, và biết <code>intern()</code> làm gì (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-2-string-ben-trong">bài 2.2</a>).</li><li>Tôi nói được <code>length()</code> đếm đơn vị UTF-16 chứ không đếm ký tự người dùng thấy (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-2-string-ben-trong">bài 2.2</a>).</li><li>Tôi dự đoán được điều xảy ra khi sửa khoá sau khi <code>put</code> vào HashMap, và khi comparator không nhất quán với equals (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-3-hop-dong-doi-tuong">bài 2.3</a>).</li><li>Tôi chọn được cách dựng <code>BigDecimal</code> và cách chép phòng thủ đúng cho kiểu giá trị bất biến (<a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-4-lab">lab 2.4</a>).</li></ul>
<p>Thời gian 12 phút, 8 câu, mỗi câu 1 điểm. Nếu được từ 6 điểm trở xuống, hãy mở lại bài được nêu trong lời giải của từng câu sai, rồi chạy lại chương trình được nêu ở đó và so output từng dòng.</p>
<h3>Câu nào kiểm bài nào</h3>
<table><thead><tr><th>Câu</th><th>Bài</th><th>Chủ đề</th></tr></thead><tbody><tr><td>1</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-1-primitive-wrapper">2.1</a></td><td>Integer cache, <code>==</code> và <code>Long.equals(Integer)</code></td></tr><tr><td>2</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-1-primitive-wrapper">2.1</a></td><td>Mở hộp ngầm và toán tử <code>? :</code></td></tr><tr><td>3</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-2-string-ben-trong">2.2</a></td><td>String pool, hằng gộp lúc biên dịch, <code>intern()</code></td></tr><tr><td>4</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-2-string-ben-trong">2.2</a></td><td>Độ dài chuỗi: UTF-16, cặp thay thế (surrogate pair), emoji</td></tr><tr><td>5</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-3-hop-dong-doi-tuong">2.3</a></td><td>Khoá bị sửa sau khi vào HashMap (nút ma)</td></tr><tr><td>6</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-3-hop-dong-doi-tuong">2.3</a></td><td>TreeSet với comparator không nhất quán với equals</td></tr><tr><td>7</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-4-lab">2.4</a></td><td>BigDecimal: dựng từ double hay chuỗi, scale, làm tròn tiền</td></tr><tr><td>8</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-4-lab">2.4</a></td><td>Bản sao phòng thủ cho kiểu giá trị bất biến (mốc dự án 2)</td></tr></tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — câu hay sai nhất: tin rằng khoá đã nằm trong HashMap thì tự nhiên "luôn tìm được".</strong> Ở câu 5, entry vẫn nằm trong map (size = 1, values() vẫn in ra giá trị) nhưng không khoá nào tìm ra nó: nút lưu sẵn hash tính lúc put (Objects.hash(101) = 132), còn khoá đã đổi nên hash mới là 133. <code>get(p)</code> trượt vì hash mới khác hash lưu trong nút (equals còn không được gọi tới); <code>get(new Phong(101))</code> trượt vì hash khớp nhưng equals so với khoá đã đổi thành 102 thì sai. Không có lỗi, không có ngoại lệ, chỉ có dữ liệu biến mất lặng lẽ. Cách tránh: khoá phải bất biến, hoặc chép khoá trước khi put. Hãy chạy chương trình câu 5 bên dưới và xem dòng cuối: đặt khoá về giá trị cũ thì entry "sống lại".</p></div>
<p>Dưới đây là mã nguồn và output thật của cả tám câu, theo đúng thứ tự câu 1 đến 8 (mọi chương trình nằm trong <code>chay/jvc-2-5-quiz/</code>). Mỗi chương trình chạy bằng <code>java Ten.java</code> (chạy tệp nguồn đơn, JDK 11 trở lên; lớp đứng đầu tệp là lớp được chạy). Output chép từ lần chạy thật trên máy soạn — JDK 21.0.9, macOS arm64, 10 lõi.</p>
<p><strong>Câu 1</strong> — Integer cache và <code>Long.equals(Integer)</code>:</p>
<pre><code class="language-java">class HopSo {
    public static void main(String[] args) {
        Integer a = 127, b = 127;
        Integer c = 128, d = 128;
        Long l = 127L;
        System.out.println("a == b          : " + (a == b));
        System.out.println("c == d          : " + (c == d));
        System.out.println("c.equals(d)     : " + c.equals(d));
        System.out.println("l.equals(127)   : " + l.equals(127));
        System.out.println("l.equals(127L)  : " + l.equals(127L));
    }
}</code></pre>
<div class="out">a == b          : true
c == d          : false
c.equals(d)     : true
l.equals(127)   : false
l.equals(127L)  : true</div>
<p><strong>Câu 2</strong> — mở hộp ngầm (bốn dòng A–D; thử đổi <code>0</code> thành <code>Integer.valueOf(0)</code> ở dòng C để thấy lỗi biến mất):</p>
<pre><code class="language-java">import java.util.HashMap;
import java.util.Map;

class Diem {
    public static void main(String[] args) {
        Map&lt;String, Integer&gt; diem = new HashMap&lt;&gt;();
        diem.put("an", 8);
        boolean coDiem = args.length == 0;   // luon true khi chay khong doi so

        try { int d = diem.get("binh"); System.out.println("A: " + d); }
        catch (NullPointerException e) { System.out.println("A: NullPointerException"); }

        try { Integer x = diem.get("binh"); System.out.println("B: " + x); }
        catch (NullPointerException e) { System.out.println("B: NullPointerException"); }

        try { Integer z = coDiem ? diem.get("binh") : 0; System.out.println("C: " + z); }
        catch (NullPointerException e) { System.out.println("C: NullPointerException"); }

        try { Integer z = coDiem ? diem.get("binh") : Integer.valueOf(0); System.out.println("D: " + z); }
        catch (NullPointerException e) { System.out.println("D: NullPointerException"); }
    }
}</code></pre>
<div class="out">A: NullPointerException
B: null
C: NullPointerException
D: null</div>
<p><strong>Câu 3</strong> — so sánh chuỗi. Bốn dòng đầu của output là <code>a == b</code>, <code>a == d</code>, <code>a == f</code> và <code>a == d.intern()</code>; dòng cuối là <code>a.equals(d)</code>:</p>
<pre><code class="language-java">class HoChuoi {
    public static void main(String[] args) {
        String a = "java";
        String b = "ja" + "va";
        String c = "ja";
        String d = c + "va";
        final String e = "ja";
        String f = e + "va";
        System.out.println("a == b          : " + (a == b));
        System.out.println("a == d          : " + (a == d));
        System.out.println("a == f          : " + (a == f));
        System.out.println("a == d.intern() : " + (a == d.intern()));
        System.out.println("a.equals(d)     : " + a.equals(d));
    }
}</code></pre>
<div class="out">a == b          : true
a == d          : false
a == f          : true
a == d.intern() : true
a.equals(d)     : true</div>
<p>Bytecode của lớp <code>HoChuoi</code> ở trên xác nhận lý do: <code>"ja" + "va"</code> thành đúng một lệnh <code>ldc</code> của chuỗi "java", còn <code>c + "va"</code> với c không phải hằng thành <code>invokedynamic</code> (lệnh gọi động; <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-2-string-ben-trong">bài 2.2</a> giải thích). Lệnh và output thật (<code>f</code> cũng là một <code>ldc</code> vì <code>e</code> là <code>final</code>):</p>
<div class="out">$ javap -c -p -cp build HoChuoi | grep -E "ldc|invokedynamic|astore" | head -7
       0: ldc           #7                  // String java
       2: astore_1
       3: ldc           #7                  // String java
       5: astore_2
       6: ldc           #9                  // String ja
       8: astore_3
      10: invokedynamic #11,  0             // InvokeDynamic #0:makeConcatWithConstants:(Ljava/lang/String;)Ljava/lang/String;</div>
<p><strong>Câu 4</strong> — độ dài chuỗi có emoji (cặp thay thế viết bằng mã thoát <code>&#92;uD83D&#92;uDE00</code> nên tệp nguồn không phụ thuộc bảng mã):</p>
<pre><code class="language-java">class KyTu {
    public static void main(String[] args) {
        String ten = "a&#92;uD83D&#92;uDE00b";   // a, cap thay the cua U+1F600, b
        System.out.println("length()           = " + ten.length());
        System.out.println("codePointCount     = " + ten.codePointCount(0, ten.length()));
        System.out.println("charAt(1) (hex)    = " + Integer.toHexString(ten.charAt(1)));
        System.out.println("codePointAt(1) hex = " + Integer.toHexString(ten.codePointAt(1)));
        System.out.println("length() &lt;= 3 ?    = " + (ten.length() &lt;= 3));
        StringBuilder dao = new StringBuilder(ten).reverse();
        StringBuilder ra = new StringBuilder();
        dao.codePoints().forEach(cp -&gt; ra.append(Integer.toHexString(cp)).append(' '));
        System.out.println("reverse (code point) = " + ra.toString().trim());
    }
}</code></pre>
<div class="out">length()           = 4
codePointCount     = 3
charAt(1) (hex)    = d83d
codePointAt(1) hex = 1f600
length() &lt;= 3 ?    = false
reverse (code point) = 62 1f600 61</div>
<p><strong>Câu 5</strong> — khoá bị sửa sau <code>put</code> (chương trình đã dùng ở hộp Bẫy phía trên):</p>
<pre><code class="language-java">import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

class KhoaSua {
    public static void main(String[] args) {
        Map&lt;Phong, String&gt; chu = new HashMap&lt;&gt;();
        Phong p = new Phong(101);
        chu.put(p, "An");
        p.so = 102;                                   // sua khoa SAU khi put
        System.out.println("size                  = " + chu.size());
        System.out.println("get(p)                = " + chu.get(p));
        System.out.println("get(new Phong(101))   = " + chu.get(new Phong(101)));
        System.out.println("get(new Phong(102))   = " + chu.get(new Phong(102)));
        System.out.println("duyet                 = " + chu.values());
        p.so = 101;                                   // sua nguoc lai
        System.out.println("sau khi sua nguoc get(p) = " + chu.get(p));
    }
}

class Phong {
    int so;
    Phong(int so) { this.so = so; }
    @Override public boolean equals(Object o) { return o instanceof Phong q &amp;&amp; q.so == so; }
    @Override public int hashCode() { return Objects.hash(so); }
}</code></pre>
<div class="out">size                  = 1
get(p)                = null
get(new Phong(101))   = null
get(new Phong(102))   = null
duyet                 = [An]
sau khi sua nguoc get(p) = An</div>
<p><strong>Câu 6</strong> — HashSet và TreeSet với comparator không phân biệt hoa thường:</p>
<pre><code class="language-java">import java.util.HashSet;
import java.util.Set;
import java.util.TreeSet;

class KhongPhanBiet {
    public static void main(String[] args) {
        String[] tag = {"Java", "JAVA", "java", "Kotlin"};
        Set&lt;String&gt; ha = new HashSet&lt;&gt;();
        Set&lt;String&gt; cay = new TreeSet&lt;&gt;(String.CASE_INSENSITIVE_ORDER);
        for (String t : tag) { ha.add(t); cay.add(t); }
        System.out.println("HashSet.size            = " + ha.size());
        System.out.println("TreeSet.size            = " + cay.size());
        System.out.println("TreeSet giu phan tu     = " + cay);
        System.out.println("TreeSet.contains(jAvA)  = " + cay.contains("jAvA"));
        System.out.println("HashSet.contains(jAvA)  = " + ha.contains("jAvA"));
        System.out.println("cay.equals(ha)          = " + cay.equals(ha));
        System.out.println("ha.equals(cay)          = " + ha.equals(cay));
    }
}</code></pre>
<div class="out">HashSet.size            = 4
TreeSet.size            = 2
TreeSet giu phan tu     = [Java, Kotlin]
TreeSet.contains(jAvA)  = true
HashSet.contains(jAvA)  = false
cay.equals(ha)          = false
ha.equals(cay)          = false</div>
<p><strong>Câu 7</strong> — BigDecimal: dựng từ double hay chuỗi, scale, làm tròn tiền:</p>
<pre><code class="language-java">import java.math.BigDecimal;
import java.math.RoundingMode;

class Tien {
    public static void main(String[] args) {
        BigDecimal a = new BigDecimal(0.1);
        BigDecimal b = BigDecimal.valueOf(0.1);
        BigDecimal c = new BigDecimal("0.10");
        System.out.println("a.equals(b)       : " + a.equals(b));
        System.out.println("b.equals(c)       : " + b.equals(c));
        System.out.println("b.compareTo(c)==0 : " + (b.compareTo(c) == 0));
        System.out.println("scale a, b, c     : " + a.scale() + ", " + b.scale() + ", " + c.scale());
        System.out.println("a bat dau bang    : " + a.toString().substring(0, 22));
        BigDecimal vat = new BigDecimal("199.99").multiply(new BigDecimal("0.10"));
        System.out.println("vat tho           : " + vat + " (scale " + vat.scale() + ")");
        System.out.println("vat HALF_UP, 2    : " + vat.setScale(2, RoundingMode.HALF_UP));
        System.out.println("2.5 HALF_UP, 0    : " + new BigDecimal("2.5").setScale(0, RoundingMode.HALF_UP));
        System.out.println("2.5 HALF_EVEN, 0  : " + new BigDecimal("2.5").setScale(0, RoundingMode.HALF_EVEN));
    }
}</code></pre>
<div class="out">a.equals(b)       : false
b.equals(c)       : false
b.compareTo(c)==0 : true
scale a, b, c     : 55, 1, 2
a bat dau bang    : 0.10000000000000000555
vat tho           : 19.9990 (scale 4)
vat HALF_UP, 2    : 20.00
2.5 HALF_UP, 0    : 3
2.5 HALF_EVEN, 0  : 2</div>
<p><strong>Câu 8</strong> — lớp A chỉ có <code>final</code> trên trường, lớp B chép mảng ở cả hai cửa (hàm dựng và hàm truy xuất):</p>
<pre><code class="language-java">import java.util.Arrays;

class GiaTriThu {
    public static void main(String[] args) {
        byte[] nguon = {1, 2, 3};
        GiaTriA a = new GiaTriA(nguon);
        GiaTriB b = new GiaTriB(nguon);
        int ha0 = a.hashCode(), hb0 = b.hashCode();
        nguon[0] = 9;                     // sua mang nguon sau khi tao
        a.bytes()[1] = 8;                 // sua mang lay tu accessor
        b.bytes()[1] = 8;
        System.out.println("A (final, khong chep): " + Arrays.toString(a.bytes()) + "  hash doi: " + (a.hashCode() != ha0));
        System.out.println("B (chep o ca hai dau): " + Arrays.toString(b.bytes()) + "  hash doi: " + (b.hashCode() != hb0));
        System.out.println("nguon sau cung       : " + Arrays.toString(nguon));
    }
}

final class GiaTriA {
    private final byte[] data;
    GiaTriA(byte[] data) { this.data = data; }
    byte[] bytes() { return data; }
    @Override public int hashCode() { return Arrays.hashCode(data); }
}

final class GiaTriB {
    private final byte[] data;
    GiaTriB(byte[] data) { this.data = data.clone(); }
    byte[] bytes() { return data.clone(); }
    @Override public int hashCode() { return Arrays.hashCode(data); }
}</code></pre>
<div class="out">A (final, khong chep): [9, 8, 3]  hash doi: true
B (chep o ca hai dau): [1, 2, 3]  hash doi: false
nguon sau cung       : [9, 8, 3]</div>
<h3>Chủ đề của chương 2 mà tám câu không hỏi</h3>
<p>Tám câu bám các chương trình ở trên, nên một số chủ đề hay gặp khi phỏng vấn vị trí 1–4 năm kinh nghiệm không có câu riêng. Đừng bỏ qua chúng; bảng dưới chỉ chỗ ôn:</p>
<table><thead><tr><th>Chủ đề không có trong quiz</th><th>Ôn ở</th><th>Điều cần nhớ</th></tr></thead><tbody><tr><td>Java truyền theo giá trị (pass-by-value) với tham chiếu</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-3-hop-dong-doi-tuong">bài 2.3</a></td><td>Hàm nhận bản sao của tham chiếu: gán lại tham số không ảnh hưởng người gọi, nhưng sửa đối tượng qua tham chiếu thì có.</td></tr><tr><td><code>0.1 + 0.2</code> (IEEE 754) so với <code>BigDecimal</code></td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-1-primitive-wrapper">bài 2.1</a></td><td>double không biểu diễn chính xác 0.1; tiền và số đo cần chính xác thì dùng BigDecimal dựng từ chuỗi.</td></tr><tr><td>Tràn số và <code>Math.addExact</code></td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-1-primitive-wrapper">bài 2.1</a></td><td>int tràn lặng lẽ sang số âm; addExact ném ArithmeticException thay vì cho kết quả sai.</td></tr><tr><td>Compact strings, <code>StringBuilder</code> so với <code>StringBuffer</code></td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-2-string-ben-trong">bài 2.2</a></td><td>Hai lớp dùng chung mảng byte; StringBuffer chỉ khác ở chỗ mọi phương thức đều synchronized.</td></tr><tr><td>Lớp lồng (nested class) giữ tham chiếu tới lớp ngoài</td><td><a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-2-3-hop-dong-doi-tuong">bài 2.3</a></td><td>Lớp lồng không static giữ ngầm tham chiếu lớp ngoài, có thể giữ đối tượng sống lâu hơn dự kiến; dùng static nếu không cần.</td></tr></tbody></table>
<p>Ba chủ đề đầu có chương trình chạy thật (<code>09-ngoai-quiz.java</code>). Tự dự đoán từng dòng trước khi xem output: <code>n</code> có đổi không, <code>m[0]</code> có đổi không, <code>sb</code> in ra gì?</p>
<pre><code class="language-java">import java.math.BigDecimal;

class NgoaiQuiz {
    static void gan(int[] m, StringBuilder sb, int n) {
        n = 99;                 // chi doi ban sao cua n
        sb = new StringBuilder("moi");   // chi doi ban sao tham chieu
        m[0] = 99;              // nhung di theo tham chieu thi sua duoc doi tuong that
        sb.append("!");
    }

    public static void main(String[] args) {
        int n = 1;
        int[] m = {1};
        StringBuilder sb = new StringBuilder("cu");
        gan(m, sb, n);
        System.out.println("n = " + n + ", m[0] = " + m[0] + ", sb = " + sb);

        System.out.println("0.1 + 0.2 = " + (0.1 + 0.2) + "  (== 0.3 ? " + (0.1 + 0.2 == 0.3) + ")");
        BigDecimal t = new BigDecimal("0.1").add(new BigDecimal("0.2"));
        System.out.println("BigDecimal 0.1 + 0.2 = " + t + "  (equals 0.3 ? " + t.equals(new BigDecimal("0.3")) + ")");

        System.out.println("Integer.MAX_VALUE + 1 = " + (Integer.MAX_VALUE + 1));
        try { Math.addExact(Integer.MAX_VALUE, 1); }
        catch (ArithmeticException e) { System.out.println("addExact: " + e.getMessage()); }
    }
}</code></pre>
<div class="out">n = 1, m[0] = 99, sb = cu
0.1 + 0.2 = 0.30000000000000004  (== 0.3 ? false)
BigDecimal 0.1 + 0.2 = 0.3  (equals 0.3 ? true)
Integer.MAX_VALUE + 1 = -2147483648
addExact: integer overflow</div>
<p>Dòng đầu là điểm mấu chốt của pass-by-value: <code>n = 99</code> và <code>sb = new StringBuilder("moi")</code> chỉ đổi bản sao cục bộ nên người gọi vẫn thấy <code>n = 1</code>, <code>sb = cu</code>; còn <code>m[0] = 99</code> đi theo tham chiếu tới cùng một mảng nên người gọi thấy 99. Các output trên không phụ thuộc thời gian hay số lõi; chỉ số offset và số hiệu trong constant pool ở dòng javap có thể khác nếu bạn dùng bản JDK khác. Cả chín chương trình chạy lại được bằng <code>sh chay/jvc-2-5-quiz/chay.sh</code>.</p>
<h3>Mạch chương trong một dòng</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bài 2.1</span><span class="lz-t">Kiểu nguyên thuỷ và lớp bao</span><span class="lz-d">Tràn số, Integer cache, mở hộp ngầm, IEEE 754, BigDecimal.</span></div><div class="lz-step"><span class="lz-k">Bài 2.2</span><span class="lz-t">String từ bên trong</span><span class="lz-d">Bất biến, string pool, compact strings, nối chuỗi, Unicode.</span></div><div class="lz-step"><span class="lz-k">Bài 2.3</span><span class="lz-t">Hợp đồng đối tượng</span><span class="lz-d">equals, hashCode, compareTo, khoá bị sửa, bản sao phòng thủ, lớp lồng.</span></div><div class="lz-step"><span class="lz-k">Bài 2.4</span><span class="lz-t">Lab và mốc dự án 2</span><span class="lz-d">Bốn phiếu lỗi, kiểu Khoa và GiaTri bất biến cho CTCache.</span></div></div>
<p>Tiếp theo: Chương 3 mở đầu bằng <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-1-arraylist-iterator">bài 3.1</a> — ArrayList, ArrayDeque và iterator từ bên trong; bảng băm HashMap, nơi các khoá bất biến của chương này phát huy tác dụng, đến ở <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-3-2-hashmap-ben-trong">bài 3.2</a>.</p>
<p>📌 Đọc tiếp các nguồn chính thức đứng sau những câu hỏi này:</p>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-5.html" target="_blank" rel="noopener"><span class="lc-ico">📗</span><span class="lc-body"><span class="lc-title">JLS SE 21, chapter 5: Conversions and Contexts</span><span class="lc-sub">§5.1.7 (boxing, Integer cache) đứng sau câu 1 và §5.1.8 (unboxing) đứng sau câu 2.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/javase/specs/jls/se21/html/jls-15.html#jls-15.25" target="_blank" rel="noopener"><span class="lc-ico">📗</span><span class="lc-body"><span class="lc-title">JLS SE 21, §15.25: Conditional Operator ? :</span><span class="lc-sub">Quy tắc kiểu của toán tử <code>? :</code> (một vế int, một vế Integer ⇒ kiểu int) đứng sau câu 2.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/math/BigDecimal.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc: java.math.BigDecimal</span><span class="lc-sub">Vì sao equals so cả scale, và các RoundingMode đứng sau câu 7.</span></span></a>
<a class="link-card" href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeSet.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Javadoc: java.util.TreeSet</span><span class="lc-sub">Phần nói về thứ tự không nhất quán với equals đứng sau câu 6.</span></span></a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Given Integer a = 127, b = 127; Integer c = 128, d = 128; Long l = 127L; what do a == b, c == d and l.equals(127) print, in this order?|||Cho Integer a = 127, b = 127; Integer c = 128, d = 128; Long l = 127L; thì a == b, c == d và l.equals(127) in ra gì, theo thứ tự đó?",
            "options": [
              "true, true, true: all three numbers are equal|||true, true, true: cả ba số đều bằng nhau",
              "true, false, true: equals widens the int 127 to long|||true, false, true: equals tự nới int 127 thành long",
              "true, false, false: the cache covers -128..127, and a Long never equals an Integer|||true, false, false: cache phủ -128..127, và một Long không bao giờ equals một Integer",
              "false, false, false: == on objects always compares addresses|||false, false, false: == trên đối tượng luôn so địa chỉ"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (real run: chay/jvc-2-5-quiz/01-hop-so.txt, JDK 21.0.9). Autoboxing calls Integer.valueOf, which returns the same cached object for -128..127, so a == b is true; 128 is outside the cache, so c and d are two different objects and c == d is false even though c.equals(d) is true. Long.equals(Object) first checks that the argument is a Long; the literal 127 is boxed to an Integer, so the answer is false, while l.equals(127L) is true. A is the tempting one: it treats == like a number comparison, which is only true inside the cache (lesson 2.1). Fix in practice: compare wrapper values with equals or unbox them explicitly, and put the L on every long literal.|||C đúng (chạy thật: chay/jvc-2-5-quiz/01-hop-so.txt, JDK 21.0.9). Autoboxing gọi Integer.valueOf, hàm này trả về cùng một đối tượng đã nhớ sẵn cho -128..127 nên a == b là true; 128 nằm ngoài cache nên c và d là hai đối tượng khác nhau, c == d là false dù c.equals(d) là true. Long.equals(Object) kiểm trước xem đối số có phải Long không; literal 127 được đóng hộp thành Integer nên kết quả false, còn l.equals(127L) là true. A là phương án hấp dẫn nhất: nó coi == như so sánh số, mà điều đó chỉ đúng trong vùng cache (bài 2.1). Cách xử lý thực tế: so giá trị lớp bao bằng equals hoặc mở hộp tường minh, và viết L sau mọi literal long."
          },
          {
            "question": "A map holds only \"an\" -> 8. Four lines run with Map<String,Integer> diem; boolean coDiem = true: (A) int d = diem.get(\"binh\"); (B) Integer x = diem.get(\"binh\"); (C) Integer z = coDiem ? diem.get(\"binh\") : 0; (D) Integer z = coDiem ? diem.get(\"binh\") : Integer.valueOf(0). Which lines throw NullPointerException?|||Map chỉ có \"an\" -> 8. Bốn dòng chạy với Map<String,Integer> diem; boolean coDiem = true: (A) int d = diem.get(\"binh\"); (B) Integer x = diem.get(\"binh\"); (C) Integer z = coDiem ? diem.get(\"binh\") : 0; (D) Integer z = coDiem ? diem.get(\"binh\") : Integer.valueOf(0). Những dòng nào ném NullPointerException?",
            "options": [
              "A and C|||A và C",
              "A only|||Chỉ A",
              "A, C and D|||A, C và D",
              "C only, because only the ternary has an unboxing|||Chỉ C, vì chỉ toán tử ba ngôi mới có mở hộp"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (real run: chay/jvc-2-5-quiz/02-diem.txt, JDK 21.0.9: A and C throw, B and D print null). Line A assigns a null Integer to an int, so the compiler inserts intValue() and the call on null throws. Line B keeps the wrapper type, so null is just a value. Line C is the hidden one: one operand of the ternary is an int (0), so the whole expression gets the type int, the Integer branch is unboxed, and the null explodes. In D both operands are Integer, the type stays Integer and nothing is unboxed. The option \"A, C and D\" is wrong exactly because of that; the last option forgets that A also unboxes (lesson 2.1). Fix in practice: getOrDefault, or write the other branch as Integer.valueOf(0).|||A đúng (chạy thật: chay/jvc-2-5-quiz/02-diem.txt, JDK 21.0.9: A và C ném lỗi, B và D in null). Dòng A gán một Integer null cho biến int nên trình biên dịch chèn intValue() và gọi trên null thì ném lỗi. Dòng B giữ kiểu lớp bao nên null chỉ là một giá trị. Dòng C là chỗ ẩn: một vế của toán tử ba ngôi là int (0) nên cả biểu thức mang kiểu int, nhánh Integer bị mở hộp và null nổ. Ở D cả hai vế đều là Integer, kiểu vẫn là Integer và không có mở hộp nào. Phương án \"A, C và D\" sai đúng vì điều đó; phương án cuối quên rằng A cũng mở hộp (bài 2.1). Cách xử lý thực tế: dùng getOrDefault, hoặc viết nhánh còn lại là Integer.valueOf(0)."
          },
          {
            "question": "String a = \"java\"; String b = \"ja\" + \"va\"; String c = \"ja\"; String d = c + \"va\"; final String e = \"ja\"; String f = e + \"va\"; What do a == b, a == d, a == f and a == d.intern() print?|||String a = \"java\"; String b = \"ja\" + \"va\"; String c = \"ja\"; String d = c + \"va\"; final String e = \"ja\"; String f = e + \"va\"; Các biểu thức a == b, a == d, a == f và a == d.intern() in ra gì?",
            "options": [
              "true, true, true, true: the contents are the same|||true, true, true, true: nội dung giống nhau",
              "true, false, false, true: only literals are pooled|||true, false, false, true: chỉ literal mới vào pool",
              "false, false, false, true: a + is always computed at run time|||false, false, false, true: dấu + luôn tính lúc chạy",
              "true, false, true, true: \"ja\" + \"va\" and the final e + \"va\" are constant expressions|||true, false, true, true: \"ja\" + \"va\" và e + \"va\" với e là final đều là biểu thức hằng"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (real run: chay/jvc-2-5-quiz/03-ho-chuoi.txt; bytecode: 03b-javap.txt). javac folds \"ja\" + \"va\" into the single constant \"java\" (an ldc of the same constant-pool entry as a), and because e is final and initialised with a constant, e + \"va\" is a constant expression too. But c is not final, so c + \"va\" is built at run time (an invokedynamic makeConcatWithConstants in the javap) as a new object: a == d is false although a.equals(d) is true. intern() returns the pooled \"java\", so the last comparison is true. B is the tempting one: it forgets that javac folds constants. Fix in practice: never compare strings with ==; use equals.|||D đúng (chạy thật: chay/jvc-2-5-quiz/03-ho-chuoi.txt; bytecode: 03b-javap.txt). javac gộp \"ja\" + \"va\" thành hằng \"java\" duy nhất (lệnh ldc cùng mục constant pool với a), và vì e là final khởi tạo bằng hằng nên e + \"va\" cũng là biểu thức hằng. Còn c không final, nên c + \"va\" được dựng lúc chạy (javap thấy invokedynamic makeConcatWithConstants) thành một đối tượng mới: a == d là false dù a.equals(d) là true. intern() trả về chuỗi \"java\" trong pool nên phép so cuối là true. B là phương án hấp dẫn nhất: nó quên rằng javac gộp hằng. Cách xử lý thực tế: đừng bao giờ so chuỗi bằng ==; dùng equals."
          },
          {
            "question": "A signup form allows a nickname of at most 3 characters and checks ten.length() <= 3. A user types \"a\", an emoji U+1F600, \"b\" (three characters on screen). What happens, and what does StringBuilder.reverse() do to that string?|||Form đăng ký cho phép biệt danh tối đa 3 ký tự và kiểm ten.length() <= 3. Người dùng gõ \"a\", một emoji U+1F600, \"b\" (ba ký tự trên màn hình). Chuyện gì xảy ra, và StringBuilder.reverse() làm gì với chuỗi đó?",
            "options": [
              "Accepted: length() is 3, because an emoji counts as one char|||Được chấp nhận: length() bằng 3, vì emoji tính là một char",
              "Rejected: length() is 4 (the emoji is two UTF-16 chars) while codePointCount is 3; reverse() keeps the pair together|||Bị từ chối: length() bằng 4 (emoji là hai char UTF-16) còn codePointCount bằng 3; reverse() giữ nguyên cặp",
              "Rejected: length() is 5, because the emoji takes four bytes in UTF-8|||Bị từ chối: length() bằng 5, vì emoji chiếm bốn byte trong UTF-8",
              "Accepted: length() is 3, but reverse() splits the pair and produces broken characters|||Được chấp nhận: length() bằng 3, nhưng reverse() tách cặp và tạo ký tự hỏng"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (real run: chay/jvc-2-5-quiz/04-ky-tu.txt, JDK 21.0.9: length() = 4, codePointCount = 3, charAt(1) = d83d, which is only the first half of the pair, codePointAt(1) = 1f600). length() counts UTF-16 units (chars), not bytes and not characters as a person sees them, and an emoji outside the Basic Multilingual Plane takes two chars. StringBuilder.reverse() treats a surrogate pair as one unit, so the output order is 62 1f600 61 (b, emoji, a). C confuses chars with UTF-8 bytes; A and D both miss the length of 4. Fix in practice: count with codePointCount, or BreakIterator when a user-perceived character can have several code points (lesson 2.2).|||B đúng (chạy thật: chay/jvc-2-5-quiz/04-ky-tu.txt, JDK 21.0.9: length() = 4, codePointCount = 3, charAt(1) = d83d, chỉ là nửa đầu của cặp, codePointAt(1) = 1f600). length() đếm đơn vị UTF-16 (char), không đếm byte và không đếm \"ký tự\" như người nhìn thấy; emoji nằm ngoài Basic Multilingual Plane chiếm hai char. StringBuilder.reverse() coi một cặp thay thế (surrogate pair) là một đơn vị nên thứ tự ra là 62 1f600 61 (b, emoji, a). C nhầm char với byte UTF-8; A và D đều bỏ sót độ dài 4. Cách xử lý thực tế: đếm bằng codePointCount, hoặc BreakIterator khi một ký tự người dùng thấy có thể gồm nhiều code point (bài 2.2)."
          },
          {
            "question": "class Phong has a mutable int so, with equals and hashCode based on so. You run: map.put(p, \"An\") with p.so = 101; then p.so = 102. What do map.size(), map.get(p), map.get(new Phong(101)) and map.values() give?|||Lớp Phong có trường int so sửa được, equals và hashCode dựa trên so. Bạn chạy: map.put(p, \"An\") khi p.so = 101; rồi p.so = 102. Các lệnh map.size(), map.get(p), map.get(new Phong(101)) và map.values() cho kết quả gì?",
            "options": [
              "1, \"An\", \"An\", [An]: the entry is still in its old bucket, so the old key finds it|||1, \"An\", \"An\", [An]: entry vẫn nằm ở ngăn cũ nên khoá cũ tìm thấy",
              "1, null, null, [An]: the entry is still there but no key finds it|||1, null, null, [An]: entry vẫn còn đó nhưng không khoá nào tìm thấy",
              "0, null, null, []: HashMap drops an entry whose key changed|||0, null, null, []: HashMap bỏ entry khi khoá đổi",
              "2, \"An\", null, [An, An]: put again at the new hash|||2, \"An\", null, [An, An]: tự put lại theo hash mới"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (real run: chay/jvc-2-5-quiz/05-khoa-sua.txt, JDK 21.0.9; the last line shows get(p) = An again once p.so is set back to 101). Each HashMap node stores the hash computed at put time (final int hash in HashMap.Node, see HashMap.java) and getNode compares that stored hash first. get(p) now computes the hash of 102 (133), which differs from the stored 132, so it misses before equals is reached; get(new Phong(101)) has the stored hash (132) but the equals against the changed key (now 102) fails. The entry still counts in size() and shows in values(): a ghost node. A is the tempting one: it forgets that getNode compares the stored hash first. The hash of the current key is Objects.hash(102) = 133, not the 132 stored at put time (key 101), so the lookup never reaches the old node and equals is not even called. Fix in practice: keys must be immutable (lesson 2.3, and the Key type of milestone 2.4).|||B đúng (chạy thật: chay/jvc-2-5-quiz/05-khoa-sua.txt, JDK 21.0.9; dòng cuối cho thấy get(p) = An trở lại khi đặt p.so về 101). Mỗi nút của HashMap lưu hash đã tính lúc put (final int hash trong HashMap.Node, xem HashMap.java) và getNode so hash đã lưu đó trước tiên. get(p) bây giờ tính hash của 102 (133), khác 132 đã lưu nên trượt trước khi tới equals; get(new Phong(101)) có hash đã lưu (132) nhưng phép equals với khoá đã bị sửa (nay là 102) thì sai. Entry vẫn được tính trong size() và hiện trong values(): một nút ma. A là phương án hấp dẫn nhất: nó quên rằng getNode so hash đã lưu trước tiên. Hash của khoá hiện tại là Objects.hash(102) = 133, khác 132 đã lưu lúc put (khoá 101), nên lookup không tới được nút cũ và equals còn không được gọi. Cách xử lý thực tế: khoá phải bất biến (bài 2.3, và kiểu Khoa của mốc dự án 2.4)."
          },
          {
            "question": "You add the tags \"Java\", \"JAVA\", \"java\", \"Kotlin\" in this order to a HashSet and to a TreeSet built with String.CASE_INSENSITIVE_ORDER. What are the two sizes, and what does contains(\"jAvA\") return for each?|||Bạn thêm lần lượt các tag \"Java\", \"JAVA\", \"java\", \"Kotlin\" vào một HashSet và một TreeSet tạo bằng String.CASE_INSENSITIVE_ORDER. Hai kích thước là bao nhiêu, và contains(\"jAvA\") trả về gì ở mỗi tập?",
            "options": [
              "4 and 4; contains is false for both|||4 và 4; contains là false ở cả hai",
              "2 and 2; contains is true for both|||2 và 2; contains là true ở cả hai",
              "4 and 2; contains is false for both, because contains always uses equals|||4 và 2; contains là false ở cả hai, vì contains luôn dùng equals",
              "4 and 2; false for the HashSet, true for the TreeSet, because the TreeSet decides by compare, not by equals|||4 và 2; false với HashSet, true với TreeSet, vì TreeSet quyết định bằng compare chứ không bằng equals"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (real run: chay/jvc-2-5-quiz/06-khong-phan-biet-hoa-thuong.txt, JDK 21.0.9: sizes 4 and 2, the TreeSet keeps [Java, Kotlin], contains is true for the TreeSet and false for the HashSet). A HashSet uses hashCode and equals, which tell \"Java\" and \"JAVA\" apart. A TreeSet never calls equals: two elements are the same when the comparator returns 0, and the first one added stays. The Javadoc of TreeSet and Comparable says this ordering is \"inconsistent with equals\", the set still behaves well-defined but no longer follows the general Set contract; the last two lines of the output show even cay.equals(ha) and ha.equals(cay) are false. C is the tempting one: it assumes every Set calls equals (lesson 2.3, and 2.1 for BigDecimal 2.0 and 2.00). Fix in practice: normalise the value (toLowerCase with a fixed locale) before it goes in, instead of hiding the rule in a comparator.|||D đúng (chạy thật: chay/jvc-2-5-quiz/06-khong-phan-biet-hoa-thuong.txt, JDK 21.0.9: kích thước 4 và 2, TreeSet giữ [Java, Kotlin], contains là true với TreeSet và false với HashSet). HashSet dùng hashCode và equals, hai thứ này phân biệt \"Java\" với \"JAVA\". TreeSet không bao giờ gọi equals: hai phần tử là một khi comparator trả về 0, và phần tử thêm vào trước được giữ lại. Javadoc của TreeSet và Comparable gọi thứ tự này là \"không nhất quán với equals\": tập vẫn chạy có định nghĩa rõ ràng nhưng không còn theo đúng hợp đồng chung của Set; hai dòng cuối của output cho thấy ngay cả cay.equals(ha) và ha.equals(cay) đều false. C là phương án hấp dẫn nhất: nó cho rằng mọi Set đều gọi equals (bài 2.3, và bài 2.1 với BigDecimal 2.0 và 2.00). Cách xử lý thực tế: chuẩn hoá giá trị (toLowerCase với locale cố định) trước khi cho vào, thay vì giấu luật trong comparator."
          },
          {
            "question": "a = new BigDecimal(0.1); b = BigDecimal.valueOf(0.1); c = new BigDecimal(\"0.10\"). What do a.equals(b), b.equals(c) and b.compareTo(c) == 0 print?|||a = new BigDecimal(0.1); b = BigDecimal.valueOf(0.1); c = new BigDecimal(\"0.10\"). Các biểu thức a.equals(b), b.equals(c) và b.compareTo(c) == 0 in ra gì?",
            "options": [
              "false, false, true: the scales are 55, 1 and 2, and equals compares the scale too|||false, false, true: scale lần lượt là 55, 1 và 2, và equals so cả scale",
              "false, true, true: valueOf(0.1) and \"0.10\" are the same number|||false, true, true: valueOf(0.1) và \"0.10\" là cùng một số",
              "true, true, true: all three are 0.1|||true, true, true: cả ba đều là 0.1",
              "true, false, true: both double constructors give the same value|||true, false, true: hai cách dựng từ double cho cùng giá trị"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (real run: chay/jvc-2-5-quiz/07-tien.txt, JDK 21.0.9: scale a, b, c = 55, 1, 2; a starts with 0.10000000000000000555). new BigDecimal(double) keeps the exact binary value of the double 0.1, which has 55 digits after the point; BigDecimal.valueOf(double) goes through Double.toString and gives 0.1 (scale 1). BigDecimal.equals requires the same unscaled value AND the same scale, so 0.1 (scale 1) is not equal to 0.10 (scale 2), while compareTo ignores the scale and returns 0. B is the tempting one: it says what we expect from maths, not what equals does. The same run shows the money step: 199.99 * 0.10 = 19.9990 (scale 4), setScale(2, HALF_UP) gives 20.00, and 2.5 rounds to 3 with HALF_UP but to 2 with HALF_EVEN (lessons 2.1 and 2.4). Fix in practice: build from strings, fix a scale, round explicitly.|||A đúng (chạy thật: chay/jvc-2-5-quiz/07-tien.txt, JDK 21.0.9: scale của a, b, c là 55, 1, 2; a bắt đầu bằng 0.10000000000000000555). new BigDecimal(double) giữ nguyên giá trị nhị phân chính xác của double 0.1, có 55 chữ số sau dấu phẩy; BigDecimal.valueOf(double) đi qua Double.toString và cho 0.1 (scale 1). BigDecimal.equals đòi cùng giá trị không scale VÀ cùng scale, nên 0.1 (scale 1) không equals 0.10 (scale 2), còn compareTo bỏ qua scale và trả 0. B là phương án hấp dẫn nhất: nó nói điều ta mong từ toán học, không phải điều equals làm. Cùng lần chạy đó cho bước tính tiền: 199.99 * 0.10 = 19.9990 (scale 4), setScale(2, HALF_UP) ra 20.00, và 2.5 làm tròn thành 3 với HALF_UP nhưng thành 2 với HALF_EVEN (bài 2.1 và 2.4). Cách xử lý thực tế: dựng từ chuỗi, cố định scale, làm tròn tường minh."
          },
          {
            "question": "In milestone 2 the value type holds private final byte[] data and a test (class A below) shows the array and the hash changed after construction. What is the smallest change that makes the class really immutable?|||Ở mốc dự án 2, kiểu giá trị giữ private final byte[] data và bộ kiểm (lớp A bên dưới) cho thấy mảng và hash đổi sau khi dựng. Thay đổi nhỏ nhất để lớp thật sự bất biến là gì?",
            "options": [
              "Mark the class and the accessor final: then the array cannot be changed|||Đánh dấu lớp và hàm truy xuất là final: khi đó mảng không đổi được",
              "Clone the array only in the constructor: the accessor may return the final field|||Chỉ chép mảng ở hàm dựng: hàm truy xuất được phép trả trường final",
              "Clone the array in the constructor AND in the accessor, and compute hashCode from the content|||Chép mảng ở hàm dựng VÀ ở hàm truy xuất, và tính hashCode từ nội dung",
              "Make the accessor synchronized so two threads cannot change the array together|||Cho hàm truy xuất synchronized để hai luồng không cùng sửa mảng"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (real run: chay/jvc-2-5-quiz/08-gia-tri.txt, JDK 21.0.9). In class A, final only fixes the reference: the constructor keeps the caller's array, so writing nguon[0] = 9 changes it, and the accessor hands out the same array, so a.bytes()[1] = 8 changes it too; the result is [9, 8, 3] and the hash moves. Class B copies on both doors and stays [1, 2, 3] with a stable hash. Copying only at the constructor (the second option) leaves the accessor door open; final on the class stops subclasses, not writes to the array; synchronized does not help because one single caller can still write after the method returned. Lesson 2.3 (defensive copies) and milestone 2.4.|||C đúng (chạy thật: chay/jvc-2-5-quiz/08-gia-tri.txt, JDK 21.0.9). Ở lớp A, final chỉ cố định tham chiếu: hàm dựng giữ mảng của người gọi nên viết nguon[0] = 9 là làm đổi nó, còn hàm truy xuất đưa ra chính mảng đó nên a.bytes()[1] = 8 cũng làm đổi nó; kết quả là [9, 8, 3] và hash dịch chuyển. Lớp B chép ở cả hai cửa và giữ [1, 2, 3] với hash ổn định. Chỉ chép ở hàm dựng (phương án thứ hai) thì cửa hàm truy xuất vẫn mở; final trên lớp chặn lớp con chứ không chặn việc ghi vào mảng; synchronized không giúp vì chỉ một người gọi cũng ghi được sau khi hàm đã trả về. Xem bài 2.3 (bản sao phòng thủ) và mốc dự án 2.4."
          }
        ]
      },
    },
  ],
};
