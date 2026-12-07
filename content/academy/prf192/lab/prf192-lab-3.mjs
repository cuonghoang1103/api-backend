/**
 * PRF192 — 🧪 Lab 3 — Operators, bitmasks, type casting & precedence (PE drill) / 🧪 Lab 3 — Toán tử, bitmask, ép kiểu & thứ tự ưu tiên (luyện PE)
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-prf192/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (soat/prf192-lab-3.v*.md). Ghép bằng ghep-lab-academy.mjs 2026-12-06T22:49.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-prf192/chay/prf192-lab-3/. SINH LẠI bằng ghep.mjs của làn — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 3 — Operators, bitmasks, type casting & precedence (PE drill)|||🧪 Lab 3 — Toán tử, bitmask, ép kiểu & thứ tự ưu tiên (luyện PE)",
  slug: "prf192-lab-3",
  type: 'EXERCISE',
  description: "Buổi luyện thực hành kiểu đề PE chấm máy cho Chương 3 PRF192: 5 bài C trên bối cảnh LabFlow kèm máy chấm cham.sh (14 test), thí nghiệm biểu thức sống expr_probe.c và chẩn đoán 6 lỗi kinh điển Chương 3.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Practical Lab · Expressions, Operators, Bitmasks &amp; Precedence (PE Drill)</span>
<h2>Read every expression like the ALU: Chapter 3 PE drill on LabFlow</h2>
<p class="lead">Almost every silent wrong answer in Chapter 3 comes from skipping two questions before typing an expression: <strong>which operator binds first</strong> (precedence and associativity), and <strong>what data type each operand has at that exact step</strong> (promotion and casting). In this Practical Exam (PE) style lab, you will build four LabFlow console utilities covering integer arithmetic on negative numbers, casting and compound assignment, short-circuit logic gates without <code>if</code>, and an 8-bit IoT device bitmask register; run a live expression probe on your machine; and rescue a teammate's broken <code>q5.c</code> containing six classic Chapter 3 bugs — including two silent bugs that compile with zero warnings.</p>

<h3>🎬 Scenario</h3>
<p>In <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-1">Lab 1</a> you verified the 4-stage C build pipeline, and in <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-2">Lab 2</a> you locked down safe data types, ASCII codes, and formatted <code>scanf</code>/<code>printf</code>. Now in week 3, <strong>LabFlow</strong> (the FPTU lab booking and IoT kit management system) needs real computation logic: splitting lending durations into hours/minutes/seconds, checking negative temperature deltas, rounding utilisation scores, validating student eligibility while avoiding division by zero when no labs are completed, and flipping individual bits in an 8-bit lab hardware control register. On top of that, the <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-final-exam-pe">PRF192 Practical Exam (PE)</a> (85 minutes, 30% coursework grade, CLO2–CLO8) directly tests <strong>CLO2</strong> (expressions, casting, operators, exact output under an automated grader). To raise the stakes, a teammate just submitted <code>q5.c</code> for kit approval — it fails to compile on the first try, and even after the compiler warnings disappear, its answers are still wrong.</p>
<p>Make sure you have reviewed all three Chapter 3 lessons first: <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-3-0-slides-bieu-thuc-toan-tu">3.0 — Lecture slides: Expressions, operators, mixed types &amp; precedence (slides 45–62)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-3-1-toan-tu">3.1 — Operator groups</a>, and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-3-2-uu-tien">3.2 — Type casting &amp; operator precedence</a>. Notice that full branching (<code>if/else if/switch</code>) and loops belong to <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-1-re-nhanh">Chapter 4</a> — here you will solve every business rule purely with Chapter 3 expressions! Estimated time: <strong>70–90 minutes</strong>.</p>

<div class="callout ok"><p><strong>Everyday mental models before you start coding:</strong></p>
<ul>
<li><strong>The ALU inside the CPU (A strict pocket calculator):</strong> Hardware Arithmetic Logic Units only implement three operator families — arithmetic, relational, and logical — and each circuit expects operands of the <em>same</em> type. When you mix <code>int</code> and <code>double</code>, the compiler inserts a real conversion step up the ladder (<code>char → int → long → float → double</code>) one operator at a time.</li>
<li><strong>Short-circuit evaluation <code>&amp;&amp;</code> / <code>||</code> (Two security doors in a row):</strong> In <code>completedLabs != 0 &amp;&amp; (double)totalPoints / completedLabs &gt;= 7.5</code>, if the outer door (<code>completedLabs != 0</code>) is locked (<code>0</code>), the guard stops immediately and never opens the inner door to step into a division-by-zero trap.</li>
<li><strong>Explicit cast placement (Pouring through a sieve):</strong> <code>(double)sum / count</code> widens <code>sum</code> <em>before</em> dividing so the decimals survive. <code>(double)(sum / count)</code> throws the decimal part away first (integer division) and then pours the truncated integer into a bigger cup — once information is discarded, no cast can bring it back.</li>
<li><strong>Bitmask register (A wall panel of 8 light switches):</strong> Packing device states into one <code>unsigned int</code> lets <code>flags | MASK</code> flip a switch ON, <code>flags &amp; ~MASK</code> flip it OFF, <code>flags ^ MASK</code> toggle it, and <code>(flags &amp; MASK) != 0</code> peek at whether it is ON — without touching any neighbour switch.</li>
</ul></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1 · q1.c</span><span class="lz-t">Arithmetic &amp; negative <code>/</code> <code>%</code></span><span class="lz-d">Split seconds and 3-digit tag codes with <code>/</code> and <code>%</code>, and verify C99/C11 truncation toward zero.</span></div>
<div class="lz-step"><span class="lz-k">Task 2 · q2.c</span><span class="lz-t">Casting, rounding &amp; <code>++</code></span><span class="lz-d">Cast before dividing, compare truncation vs. <code>(int)(x + 0.5)</code>, chain assignment, and separate <code>b++</code> from <code>++b</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 3 · q3.c</span><span class="lz-t">Logic gate &amp; short-circuit</span><span class="lz-d">Compute 0/1 flags without <code>if</code>, normalise with <code>!!x</code>, guard against <code>/ 0</code>, and sum criteria with <code>+=</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 4 · q4.c + probe</span><span class="lz-t">Bitmask register &amp; live lab</span><span class="lz-d">Control 4 IoT devices with <code>&amp; | ^ ~ &lt;&lt; &gt;&gt;</code>, then measure short-circuit, <code>&amp;</code> vs <code>&amp;&amp;</code>, and promotion in <code>expr_probe.c</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 5 · q5.c</span><span class="lz-t">Incident: 6 Chapter 3 bugs</span><span class="lz-d">Diagnose compiler errors, <code>-Wall -Wextra</code> warnings, and two silent diff bugs (<code>&amp;</code> vs <code>&amp;&amp;</code> and late cast).</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Parentheses &amp; Unary</span><span class="lz-v"><code>( )</code> always wins first; unary operators <code>!</code>, <code>~</code>, <code>++</code>, <code>--</code>, <code>(type)</code>, unary <code>+</code>/<code>-</code> bind tightly right-to-left.</span></div>
<div class="lz-layer"><span class="lz-k">2. Arithmetic &amp; Shift</span><span class="lz-v"><code>* / %</code> run left-to-right before binary <code>+ -</code>, followed by bit shifts <code>&lt;&lt; &gt;&gt;</code>. Each binary op promotes its lower operand locally.</span></div>
<div class="lz-layer"><span class="lz-k">3. Relational &amp; Equality</span><span class="lz-v"><code>&lt; &lt;= &gt; &gt;=</code> then <code>== !=</code> (left-to-right), returning <code>int</code> <code>1</code> or <code>0</code>. Chaining <code>a &lt;= x &lt;= b</code> does NOT mean math range!</span></div>
<div class="lz-layer"><span class="lz-k">4. Bitwise <code>&amp;</code> <code>^</code> <code>|</code></span><span class="lz-v">Sits <strong>below</strong> <code>==</code>/<code>!=</code> in C! Always write <code>(flags &amp; MASK) == MASK</code> or C parses it as <code>flags &amp; (MASK == MASK)</code>.</span></div>
<div class="lz-layer"><span class="lz-k">5. Logical &amp; Assignment</span><span class="lz-v"><code>&amp;&amp;</code> binds tighter than <code>||</code> (both short-circuit); assignment <code>= += -= *= /= %= &amp;= |= ^= &lt;&lt;= &gt;&gt;=</code> runs last, right-to-left, and narrows silently if the left variable has a lower type.</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>After finishing this lab, you should be able to verify these core Chapter 3 skills from scratch:</p>
<ul>
<li>I can decompose numbers with integer division <code>/</code> and modulo <code>%</code>, predict C99/C11 negative division/remainder results, and explain why <code>%</code> is illegal on <code>float</code>/<code>double</code>.</li>
<li>I can apply implicit type promotion rules step-by-step, place explicit casts <code>(double)</code> before lossy operations, round non-negative numbers with <code>(int)(x + 0.5)</code>, and use compound assignments and prefix/postfix <code>++</code> cleanly without undefined behaviour.</li>
<li>I can write safe relational and logical expressions that return <code>0</code>/<code>1</code>, normalise arbitrary truthy integers with <code>!!x</code>, avoid chained comparisons, and place division-by-zero guards on the left of <code>&amp;&amp;</code>.</li>
<li>I can manipulate hardware/status bitmasks with <code>&amp;</code>, <code>|</code>, <code>^</code>, <code>~</code>, <code>&lt;&lt;</code>, and <code>&gt;&gt;</code> on <code>unsigned int</code> with proper parentheses around bitwise tests.</li>
<li>I can triage a broken C file through both compiler diagnostics (<code>-Wall -Wextra</code>) and automated <code>diff</code> tests (<code>cham.sh</code>) to catch silent operator bugs.</li>
</ul>
<div class="callout ok"><p><strong>Done when (whole lab):</strong></p><ul>
<li>All five programs <code>q1.c</code> through <code>q5.c</code> and <code>expr_probe.c</code> compile cleanly with <code>gcc -std=c11 -Wall -Wextra</code> producing <strong>0 errors and 0 warnings</strong>.</li>
<li>Running <code>bash cham.sh</code> passes <strong>14/14 tests</strong> (<code>KET QUA: 14/14 test DAT</code>).</li>
<li>You have extended <code>expr_probe.c</code> with lines <code>[6]</code> and <code>[7]</code>, run <code>./expr_probe</code>, and verified all 7 measured lines on your machine.</li>
<li>You have diagnosed and fixed all 6 bugs in <code>q5.c</code> across Wave 1 (compiler errors/warnings) and Wave 2 (silent <code>diff</code> failures).</li>
</ul></div>

<h3>🧰 Setup</h3>
<p>You need a C11 compiler: <strong>Dev-C++</strong> (MinGW/TDM-GCC) or <strong>VS Code + MinGW-w64</strong> on Windows, Xcode Command Line Tools (<code>gcc</code>/<code>clang</code>) on macOS, or GCC on Linux. If you have not installed one yet, follow <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-0-5-cai-dat-moi-truong">Lesson 0.5 — Installing Dev-C++ / VS Code</a> first and check <code>gcc --version</code>.</p>
<p class="note-ct">Every C program, compiler diagnostic, probe printout, and grader run in this lab was executed for real on the authoring machine (<strong>macOS arm64, Apple clang 21.0.0</strong>, where <code>gcc</code> invokes clang). On Windows <strong>GCC/MinGW (Dev-C++)</strong> or Linux GCC, warning text will differ and some clang diagnostics (for example turning chained <code>18 &lt;= tempC &lt;= 28</code> into an error, or flagging <code>=-</code>) may appear differently or not at all — if a warning does not appear on GCC, inspect each expression by hand and rely on <code>cham.sh</code>. Also note: right-shifting a negative signed integer (<code>(-1) &gt;&gt; 1</code> in <code>expr_probe.c</code>) is classified as <em>implementation-defined</em> by the C standard (clang and GCC both perform arithmetic sign-preserving shift giving <code>-1</code>, which is why production bit code in <code>q4.c</code> uses <code>unsigned int</code>). When redirecting input (<code>./q1 &lt; tests/q1-1.in</code>), typed characters are not echoed on screen; when typing manually, you will see both your input and the output.</p>

<p><strong>Step 1 — Build the complete starter kit directly in your terminal</strong> (macOS Terminal, Linux Terminal, or <strong>Git Bash</strong> on Windows). Copy and run this single command block — it creates <code>prf192-lab-3/</code> containing every starter file (<code>q1.c</code>–<code>q5.c</code>, <code>expr_probe.c</code>), the local PE grader (<code>cham.sh</code>), and all 14 test pairs (<code>tests/*.in</code> and <code>tests/*.ans</code>):</p>
<pre><code class="language-bash">mkdir -p prf192-lab-3/tests &amp;&amp; cd prf192-lab-3
cat &gt; cham.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
# May cham nho kieu PE cho Lab chuong 3 (chay tren macOS / Linux / Git Bash Windows)
# Cach dung:
#   bash cham.sh        -&gt; cham tat ca q1..q5
#   bash cham.sh q1     -&gt; cham rieng q1

set -u

CC="&#36;{CC:-gcc}"
if [ "$#" -gt 0 ]; then
    TARGETS=("$@")
else
    TARGETS=(q1 q2 q3 q4 q5)
fi

PASS=0
TOTAL=0

for q in "&#36;{TARGETS[@]}"; do
    echo "=== $q ($q.c) ==="
    if [ ! -f "$q.c" ]; then
        echo "  [LOI] Khong tim thay tep $q.c"
        continue
    fi

    WARN_FILE=".&#36;{q}.warn.tmp"
    if ! "$CC" -std=c11 -Wall -Wextra -o "$q" "$q.c" 2&gt;"$WARN_FILE"; then
        echo "  [LOI BIEN DICH / LIEN KET]"
        cat "$WARN_FILE"
        rm -f "$WARN_FILE"
        for in_file in "tests/&#36;{q}"-*.in; do
            [ -f "$in_file" ] || continue
            TOTAL=$((TOTAL + 1))
        done
        continue
    fi

    if [ -s "$WARN_FILE" ]; then
        echo "  [CANH BAO -Wall -Wextra]"
        cat "$WARN_FILE"
    fi
    rm -f "$WARN_FILE"

    for in_file in "tests/&#36;{q}"-*.in; do
        [ -f "$in_file" ] || continue
        base="&#36;{in_file%.in}"
        ans_file="&#36;{base}.ans"
        name="$(basename "$base")"
        TOTAL=$((TOTAL + 1))

        out_tmp=".&#36;{name}.out.tmp"
        ans_tmp=".&#36;{name}.ans.tmp"
        diff_tmp=".&#36;{name}.diff.tmp"

        if command -v timeout &gt;/dev/null 2&gt;&amp;1; then
            timeout 5 "./$q" &lt; "$in_file" | tr -d '&#92;r' &gt; "$out_tmp"
            rc=&#36;{PIPESTATUS[0]}
        else
            "./$q" &lt; "$in_file" | tr -d '&#92;r' &gt; "$out_tmp"
            rc=&#36;{PIPESTATUS[0]}
        fi

        tr -d '&#92;r' &lt; "$ans_file" &gt; "$ans_tmp"

        if [ "$rc" -eq 124 ]; then
            echo "  [TREO] $name (vuot 5 giay)"
        elif [ "$rc" -ne 0 ]; then
            echo "  [SAI MA THOAT] $name (exit code = $rc, can return 0)"
        elif diff -u "$ans_tmp" "$out_tmp" &gt; "$diff_tmp"; then
            echo "  [DAT]  $name"
            PASS=$((PASS + 1))
        else
            echo "  [SAI]  $name"
            sed 's/^/         /' "$diff_tmp"
        fi

        rm -f "$out_tmp" "$ans_tmp" "$diff_tmp"
    done
done

echo "----------------------------------------"
echo "KET QUA: $PASS/$TOTAL test DAT"
if [ "$PASS" -eq "$TOTAL" ] &amp;&amp; [ "$TOTAL" -gt 0 ]; then
    exit 0
else
    exit 1
fi
EOF
cat &gt; q1.c &lt;&lt;'EOF'
/*
 * Lab chuong 3 - Nhiem vu 1 (q1.c): Bo chia ca &amp; tach ma the LabFlow
 * Luyen: toan tu so hoc /, %, tach gio/phut/giay, tach chu so, chia so am theo C99/C11
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q1 q1.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int totalSeconds = 0;
    int tagCode = 100;
    int tempDelta = 0;
    int step = 1;

    if (scanf("%d %d %d %d", &amp;totalSeconds, &amp;tagCode, &amp;tempDelta, &amp;step) != 4) {
        return 1;
    }

    /*
     * TODO:
     * 1. Tach totalSeconds thanh hours, minutes, seconds bang / va %
     *    (1 gio = 3600 giay, 1 phut = 60 giay).
     * 2. Tach tagCode (so nguyen 3 chu so 100..999) thanh d1 (tram), d2 (chuc), d3 (don vi),
     *    roi tinh checksum = (d1 + d2 + d3) % 10.
     * 3. Tinh thuong q = tempDelta / step, so du r = tempDelta % step,
     *    va kiem tra dang thuc identityOk = (tempDelta == q * step + r).
     * 4. In dung 3 dong (moi dong ket thuc bang '&#92;n'):
     *    Duration: &lt;hours&gt;h &lt;minutes&gt;m &lt;seconds&gt;s
     *    Tag digits: &lt;d1&gt;-&lt;d2&gt;-&lt;d3&gt; | Checksum: &lt;checksum&gt;
     *    Delta div: q=&lt;q&gt; r=&lt;r&gt; | Identity: &lt;identityOk&gt;
     */

    (void)totalSeconds;
    (void)tagCode;
    (void)tempDelta;
    (void)step;
    return 0;
}
EOF
cat &gt; q2.c &lt;&lt;'EOF'
/*
 * Lab chuong 3 - Nhiem vu 2 (q2.c): Tron kieu, ep kieu, gan rut gon &amp; ++ prefix/postfix
 * Luyen: (double) truoc khi chia, cat cut vs lam tron (int)(x + 0.5),
 *        chuoi gan phai-&gt;trai, += *= %=, b++ vs ++b (khong UB)
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q2 q2.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int usedSlots = 0;
    int totalSlots = 1;
    double rawScore = 0.0;
    int basePoints = 0;
    int bonusStep = 0;

    if (scanf("%d %d %lf %d %d", &amp;usedSlots, &amp;totalSlots, &amp;rawScore, &amp;basePoints, &amp;bonusStep) != 5) {
        return 1;
    }

    /*
     * TODO:
     * 1. Tinh ti le su dung phong lab utilPct = (double)usedSlots / totalSlots * 100.0
     *    (chu y dat (double) TRUOC phep chia!).
     * 2. Tinh truncScore = (int)rawScore va roundScore = (int)(rawScore + 0.5).
     * 3. Khai bao int a, b; va gan dong thoi bang chuoi gan phai-&gt;trai: a = b = basePoints;
     * 4. Cap nhat a lan luot bang toan tu gan rut gon:
     *    a += bonusStep;  -&gt;  a *= 2;  -&gt;  a %= 100;
     * 5. Tren bien b, tach rieng 2 cau lenh (TUYET DOI khong gop trong cung 1 printf):
     *    int snapPost = b++;
     *    int snapPre = ++b;
     * 6. In dung 4 dong:
     *    Utilization: &lt;utilPct %.2f&gt;%
     *    Score: trunc=&lt;truncScore&gt; round=&lt;roundScore&gt;
     *    Compound result: &lt;a&gt;
     *    Counter: post=&lt;snapPost&gt; pre=&lt;snapPre&gt; final=&lt;b&gt;
     */

    (void)usedSlots;
    (void)totalSlots;
    (void)rawScore;
    (void)basePoints;
    (void)bonusStep;
    return 0;
}
EOF
cat &gt; q3.c &lt;&lt;'EOF'
/*
 * Lab chuong 3 - Nhiem vu 3 (q3.c): Cong kiem duyet LabFlow bang bieu thuc quan he &amp; logic
 * Luyen: &lt; &lt;= &gt;= == !=, &amp;&amp; || !, chuan hoa !!x, doan mach (short-circuit) chong chia cho 0,
 *        cong bieu thuc 0/1 khong can dung if
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q3 q3.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int tempC = 0;
    int studentTier = 1;
    int hasWarning = 0;
    int completedLabs = 0;
    int totalPoints = 0;

    if (scanf("%d %d %d %d %d", &amp;tempC, &amp;studentTier, &amp;hasWarning, &amp;completedLabs, &amp;totalPoints) != 5) {
        return 1;
    }

    /*
     * TODO (KHONG dung if/else cho logic nghiep vu - chi dung bieu thuc quan he &amp; logic):
     * 1. tempSafe: 1 neu tempC nam trong doan [18, 28], nguoc lai 0.
     *    (KHONG viet 18 &lt;= tempC &lt;= 28!)
     * 2. cleanRecord: 1 neu hasWarning == 0 (dung !hasWarning).
     *    hasAlert: chuan hoa hasWarning ve dung 0 hoac 1 (dung !!hasWarning).
     * 3. avgOk: 1 neu completedLabs != 0 VA diem trung binh &gt;= 7.5.
     *    (PHAI dat completedLabs != 0 ben TRAI &amp;&amp; de doan mach chan chia cho 0!)
     * 4. checksPassed: dem so tieu chi dat trong 3 tieu chi (tempSafe, cleanRecord, avgOk)
     *    bang phep cong/gan rut gon +=.
     * 5. eligible: 1 neu tempSafe &amp;&amp; cleanRecord &amp;&amp; (studentTier &gt;= 2 || avgOk).
     * 6. In dung 3 dong:
     *    Temp safe: &lt;tempSafe&gt; | Alert flag: &lt;hasAlert&gt; | Avg ok: &lt;avgOk&gt;
     *    Checks passed: &lt;checksPassed&gt;/3
     *    Eligible: &lt;eligible&gt;
     */

    (void)tempC;
    (void)studentTier;
    (void)hasWarning;
    (void)completedLabs;
    (void)totalPoints;
    return 0;
}
EOF
cat &gt; q4.c &lt;&lt;'EOF'
/*
 * Lab chuong 3 - Nhiem vu 4A (q4.c): Thanh ghi bitmask 8-bit dieu khien phong lab LabFlow
 * Luyen: &amp; | ^ ~ &lt;&lt; &gt;&gt;, |= &amp;= ^= voi unsigned int, uu tien ngoac quanh (flags &amp; MASK),
 *        ~n == -n - 1 (bu 2)
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q4 q4.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    const unsigned int MASK_LIGHT = (1U &lt;&lt; 0); /* bit 0 = 1 */
    const unsigned int MASK_FAN   = (1U &lt;&lt; 1); /* bit 1 = 2 */
    const unsigned int MASK_LOCK  = (1U &lt;&lt; 2); /* bit 2 = 4 */
    const unsigned int MASK_ALARM = (1U &lt;&lt; 3); /* bit 3 = 8 */

    unsigned int flags = 0U;
    unsigned int packetVal = 0U;
    unsigned int shiftK = 0U;

    if (scanf("%u %u %u", &amp;flags, &amp;packetVal, &amp;shiftK) != 3) {
        return 1;
    }

    /*
     * TODO (flags nhap vao nam trong 0..15, chi dung 4 bit thap, khong can kiem tra mien):
     * 1. Kiem tra trang thai truoc khi doi:
     *    lightBefore = ((flags &amp; MASK_LIGHT) != 0U)
     *    lockBefore  = ((flags &amp; MASK_LOCK) != 0U)
     *    (Chu y: PHAI co ngoac quanh flags &amp; MASK vi &amp; uu tien THAP hon !=)
     * 2. Cap nhat flags tuan tu theo 3 thao tac bitmask:
     *    - Bat quat (bit 1):    flags |= MASK_FAN;
     *    - Tat coi bao (bit 3): flags &amp;= ~MASK_ALARM;
     *    - Lat den (bit 0):     flags ^= MASK_LIGHT;
     * 3. Tinh dich trai/phai (khong sua packetVal):
     *    mulPow2 = packetVal &lt;&lt; shiftK;
     *    divPow2 = packetVal &gt;&gt; shiftK;
     * 4. Tinh dao bit bu 2: inverted = ~((int)flags);
     * 5. In dung 4 dong:
     *    Before: light=&lt;lightBefore&gt; lock=&lt;lockBefore&gt;
     *    After flags: &lt;flags %u&gt; (hex: 0x&lt;flags %02X&gt;)
     *    Shift k=&lt;shiftK&gt;: left=&lt;mulPow2&gt; right=&lt;divPow2&gt; (orig=&lt;packetVal&gt;)
     *    Bitwise NOT (~after): &lt;inverted&gt;
     */

    (void)MASK_LIGHT;
    (void)MASK_FAN;
    (void)MASK_LOCK;
    (void)MASK_ALARM;
    (void)flags;
    (void)packetVal;
    (void)shiftK;
    return 0;
}
EOF
cat &gt; q5.c &lt;&lt;'EOF'
/*
 * Lab chuong 3 - Nhiem vu 5 (q5.c): Phieu xet duyet muon kit IoT (ban hong cua dong doi)
 * Nhiem vu: chan doan va sua du 6 loi kinh dien Chuong 3 de bien dich 0 canh bao va dat 2/2 test.
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q5 q5.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int scoreSum = 0;
    int quizCount = 1;
    int tempC = 0;
    int flags = 0;
    int penalty = 0;

    if (scanf("%d %d %d %d %d", &amp;scoreSum, &amp;quizCount, &amp;tempC, &amp;flags, &amp;penalty) != 5) {
        return 1;
    }

    /* Tinh nhom ban tu so du scoreSum chia 3 (0, 1 hoac 2) */
    double scoreDouble = scoreSum;
    int deskGroup = scoreDouble % 3;

    /* Tinh diem trung binh chinh xac dang so thuc */
    double avg = (double)(scoreSum / quizCount);

    /* Kiem tra nhiet do phong lab nam trong doan [18, 28] */
    int tempOk = (18 &lt;= tempC &lt;= 28);

    /* Kiem tra bit 2 (gia tri 4) cua flags dang bat */
    int sensorReady = (flags &amp; 4 == 4);

    /* Kiem tra dong thoi flags khac 0 VA tempOk khac 0 (tra ve 1 hoac 0) */
    int activeAndSafe = (flags &amp; tempOk);

    /* Tru diem phat penalty khoi scoreSum */
    int netScore = scoreSum;
    netScore =- penalty;

    printf("Desk group: %d | Avg: %.2f | Net: %d&#92;n", deskGroup, avg, netScore);
    printf("Temp ok: %d | Sensor ready: %d&#92;n", tempOk, sensorReady);
    printf("Active &amp; safe: %d&#92;n", activeAndSafe);

    return 0;
}
EOF
cat &gt; expr_probe.c &lt;&lt;'EOF'
/*
 * Lab chuong 3 - Nhiem vu 4B (expr_probe.c): Phong thi nghiem bieu thuc song
 * Tu chay tren may ban de nhin tan mat: doan mach, &amp; vs &amp;&amp;, thu tu tron kieu,
 * integer promotion, thu hep kieu, va dich phai so am.
 * Bien dich: gcc -std=c11 -Wall -Wextra -o expr_probe expr_probe.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    /* 1. Doan mach (short-circuit): ve phai khong he chay */
    int zero = 0;
    int one = 1;
    int i = 0;
    int r1 = (zero &amp;&amp; ++i);
    int j = 0;
    int r2 = (one || ++j);
    printf("[1] Short-circuit: (0 &amp;&amp; ++i) -&gt; r1=%d, i=%d | (1 || ++j) -&gt; r2=%d, j=%d&#92;n",
           r1, i, r2, j);

    /* 2. Bitwise (&amp;, |) khac han Logic (&amp;&amp;, ||) */
    int a = 2, b = 1, p = 4, q = 2;
    printf("[2] Bit vs Logic: 2 &amp; 1 = %d vs 2 &amp;&amp; 1 = %d | 4 | 2 = %d vs 4 || 2 = %d&#92;n",
           a &amp; b, a &amp;&amp; b, p | q, p || q);

    /* 3. Thu tu tron kieu cuc bo theo tung toan tu */
    printf("[3] Mixed order: 1/2*3.0 = %.2f vs 3.0*1/2 = %.2f&#92;n",
           1 / 2 * 3.0, 3.0 * 1 / 2);

    /* 4. Integer promotion (char + short -&gt; int) &amp; cat bit khi thu hep int -&gt; unsigned char */
    char c1 = 100;
    short s1 = 200;
    unsigned char truncated = (unsigned char)321;
    printf("[4] Promotion &amp; narrow: sizeof(c1+s1)=%d, val=%d | (unsigned char)321=%u ('%c')&#92;n",
           (int)sizeof(c1 + s1), c1 + s1, (unsigned int)truncated, (char)truncated);

    /* 5. Chia so am cat ve 0 vs dich phai so am (implementation-defined tren C, clang/gcc giu dau) */
    int neg = -1;
    printf("[5] Negative shift vs div: (-1)/2 = %d | (-1)&gt;&gt;1 = %d&#92;n",
           neg / 2, neg &gt;&gt; 1);

    /*
     * TODO (Nhiem vu 4B): Them 2 dong printf ben duoi de do them
     * (nho viet %% de in ky tu '%' trong chuoi dinh dang printf):
     *   [6] Left-to-right: 17 % 5 * 2 = &lt;ket qua&gt;
     *       vd: printf("[6] Left-to-right: 17 %% 5 * 2 = %d&#92;n", 17 % 5 * 2);
     *   [7] C99 neg div/mod: (-7)/2 = &lt;ket qua&gt;, (-7)%2 = &lt;ket qua&gt;, 7%(-2) = &lt;ket qua&gt;
     */

    return 0;
}
EOF
cat &gt; tests/q1-1.in &lt;&lt;'EOF'
3665 489 -7 2
EOF
cat &gt; tests/q1-1.ans &lt;&lt;'EOF'
Duration: 1h 1m 5s
Tag digits: 4-8-9 | Checksum: 1
Delta div: q=-3 r=-1 | Identity: 1
EOF
cat &gt; tests/q1-2.in &lt;&lt;'EOF'
7320 905 7 -2
EOF
cat &gt; tests/q1-2.ans &lt;&lt;'EOF'
Duration: 2h 2m 0s
Tag digits: 9-0-5 | Checksum: 4
Delta div: q=-3 r=1 | Identity: 1
EOF
cat &gt; tests/q1-3.in &lt;&lt;'EOF'
59 100 0 5
EOF
cat &gt; tests/q1-3.ans &lt;&lt;'EOF'
Duration: 0h 0m 59s
Tag digits: 1-0-0 | Checksum: 1
Delta div: q=0 r=0 | Identity: 1
EOF
cat &gt; tests/q2-1.in &lt;&lt;'EOF'
3 8 7.65 12 5
EOF
cat &gt; tests/q2-1.ans &lt;&lt;'EOF'
Utilization: 37.50%
Score: trunc=7 round=8
Compound result: 34
Counter: post=12 pre=14 final=14
EOF
cat &gt; tests/q2-2.in &lt;&lt;'EOF'
7 20 3.49 48 15
EOF
cat &gt; tests/q2-2.ans &lt;&lt;'EOF'
Utilization: 35.00%
Score: trunc=3 round=3
Compound result: 26
Counter: post=48 pre=50 final=50
EOF
cat &gt; tests/q2-3.in &lt;&lt;'EOF'
5 5 9.50 0 3
EOF
cat &gt; tests/q2-3.ans &lt;&lt;'EOF'
Utilization: 100.00%
Score: trunc=9 round=10
Compound result: 6
Counter: post=0 pre=2 final=2
EOF
cat &gt; tests/q3-1.in &lt;&lt;'EOF'
24 1 0 4 31
EOF
cat &gt; tests/q3-1.ans &lt;&lt;'EOF'
Temp safe: 1 | Alert flag: 0 | Avg ok: 1
Checks passed: 3/3
Eligible: 1
EOF
cat &gt; tests/q3-2.in &lt;&lt;'EOF'
22 2 0 0 0
EOF
cat &gt; tests/q3-2.ans &lt;&lt;'EOF'
Temp safe: 1 | Alert flag: 0 | Avg ok: 0
Checks passed: 2/3
Eligible: 1
EOF
cat &gt; tests/q3-3.in &lt;&lt;'EOF'
31 3 -5 2 15
EOF
cat &gt; tests/q3-3.ans &lt;&lt;'EOF'
Temp safe: 0 | Alert flag: 1 | Avg ok: 1
Checks passed: 1/3
Eligible: 0
EOF
cat &gt; tests/q4-1.in &lt;&lt;'EOF'
12 13 2
EOF
cat &gt; tests/q4-1.ans &lt;&lt;'EOF'
Before: light=0 lock=1
After flags: 7 (hex: 0x07)
Shift k=2: left=52 right=3 (orig=13)
Bitwise NOT (~after): -8
EOF
cat &gt; tests/q4-2.in &lt;&lt;'EOF'
9 65 3
EOF
cat &gt; tests/q4-2.ans &lt;&lt;'EOF'
Before: light=1 lock=0
After flags: 2 (hex: 0x02)
Shift k=3: left=520 right=8 (orig=65)
Bitwise NOT (~after): -3
EOF
cat &gt; tests/q4-3.in &lt;&lt;'EOF'
5 20 0
EOF
cat &gt; tests/q4-3.ans &lt;&lt;'EOF'
Before: light=1 lock=1
After flags: 6 (hex: 0x06)
Shift k=0: left=20 right=20 (orig=20)
Bitwise NOT (~after): -7
EOF
cat &gt; tests/q5-1.in &lt;&lt;'EOF'
15 2 22 4 3
EOF
cat &gt; tests/q5-1.ans &lt;&lt;'EOF'
Desk group: 0 | Avg: 7.50 | Net: 12
Temp ok: 1 | Sensor ready: 1
Active &amp; safe: 1
EOF
cat &gt; tests/q5-2.in &lt;&lt;'EOF'
17 2 35 6 5
EOF
cat &gt; tests/q5-2.ans &lt;&lt;'EOF'
Desk group: 2 | Avg: 8.50 | Net: 12
Temp ok: 0 | Sensor ready: 1
Active &amp; safe: 0
EOF
chmod +x cham.sh</code></pre>

<p><strong>Windows without Git Bash (Dev-C++ / Notepad):</strong> Create a folder named <code>prf192-lab-3</code> and a subfolder <code>tests</code> inside it. Copy each file block between <code>cat &gt; filename &lt;&lt;'EOF'</code> and <code>EOF</code> above into the matching file (save <code>.c</code> files with the exact <code>.c</code> extension, not <code>.cpp</code> or <code>.c.txt</code>). Compile each file in Dev-C++ (with <code>-std=c11 -Wall -Wextra</code> in Compiler Options), type the numbers from <code>tests/qX-Y.in</code> when running, and compare every character of your screen output against <code>tests/qX-Y.ans</code>.</p>

<p><strong>Step 2 — Verify the starter folder tree:</strong></p>
<pre><code class="language-text">prf192-lab-3/
|-- cham.sh              (local PE-style auto-grader)
|-- q1.c                 (Task 1: shift splitter, digit checksum, negative / and %)
|-- q2.c                 (Task 2: type casting, rounding, compound assignment, ++/--)
|-- q3.c                 (Task 3: relational/logical gate &amp; short-circuit division guard)
|-- q4.c                 (Task 4A: 8-bit IoT device bitmask register &amp; bit shifts)
|-- expr_probe.c         (Task 4B: live expression lab — short-circuit, &amp; vs &amp;&amp;, narrowing)
|-- q5.c                 (Task 5: broken teammate code packed with 6 Chapter 3 bugs)
&#96;-- tests/
    |-- q1-1.in, q1-1.ans ... q1-3.in, q1-3.ans
    |-- q2-1.in, q2-1.ans ... q2-3.in, q2-3.ans
    |-- q3-1.in, q3-1.ans ... q3-3.in, q3-3.ans
    |-- q4-1.in, q4-1.ans ... q4-3.in, q4-3.ans
    &#96;-- q5-1.in, q5-1.ans, q5-2.in, q5-2.ans</code></pre>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Shift splitter, 3-digit tag checksum &amp; negative <code>/</code> <code>%</code> (<code>q1.c</code>)</h4>
<p><strong>What to do:</strong> Complete <code>q1.c</code> to read four integers <code>totalSeconds</code>, <code>tagCode</code> (3-digit cabinet code <code>100..999</code>), <code>tempDelta</code> (may be negative), and <code>step</code> (non-zero, may be negative). Decompose <code>totalSeconds</code> into <code>hours</code>, <code>minutes</code>, and <code>seconds</code>; split <code>tagCode</code> into hundreds/tens/units digits <code>d1</code>, <code>d2</code>, <code>d3</code> and compute <code>checksum = (d1 + d2 + d3) % 10</code>; compute <code>q = tempDelta / step</code>, <code>r = tempDelta % step</code>, and check the C99/C11 division identity <code>identityOk = (tempDelta == q * step + r)</code>.</p>
<p><strong>Why this matters:</strong> Practises binary arithmetic operators <code>/</code> and <code>%</code> (<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-3-0-slides-bieu-thuc-toan-tu">Lesson 3.0, slides 47–48</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-3-1-toan-tu">Lesson 3.1</a>). In PE exams, time conversion and digit extraction with <code>/ 10</code> and <code>% 10</code> appear repeatedly, and C99/C11 truncation toward zero (<code>-7 / 2 == -3</code>, <code>-7 % 2 == -1</code>, <code>7 % -2 == 1</code>) is a favourite theory and trace question.</p>
<p><strong>Sample inputs</strong> (<code>tests/q1-1.in</code> and <code>tests/q1-2.in</code>):</p>
<pre><code class="language-text">Test q1-1: 3665 489 -7 2
Test q1-2: 7320 905 7 -2</code></pre>
<p><strong>Compile &amp; test commands:</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q1 q1.c &amp;&amp; ./q1 &lt; tests/q1-1.in
bash cham.sh q1</code></pre>
<p><strong>Expected output for <code>q1-1.in</code></strong> (from a real run; when typing manually your input line also appears on screen):</p>
<div class="out">Duration: 1h 1m 5s
Tag digits: 4-8-9 | Checksum: 1
Delta div: q=-3 r=-1 | Identity: 1</div>
<p><strong>Expected output for <code>q1-2.in</code>:</strong></p>
<div class="out">Duration: 2h 2m 0s
Tag digits: 9-0-5 | Checksum: 4
Delta div: q=-3 r=1 | Identity: 1</div>
<p><strong>Done when:</strong> <code>q1.c</code> compiles with 0 warnings under <code>-std=c11 -Wall -Wextra</code>, <code>bash cham.sh q1</code> prints <code>KET QUA: 3/3 test DAT</code>, and you can explain why <code>-7 % 2</code> is <code>-1</code> while <code>7 % -2</code> is <code>1</code> (the sign of <code>%</code> follows the left operand).</p>

<h4>Task 2 — Mixed types, cast placement, rounding, compound assignment &amp; <code>++</code> (<code>q2.c</code>)</h4>
<p><strong>What to do:</strong> Complete <code>q2.c</code> to read <code>usedSlots</code> (<code>int</code>), <code>totalSlots</code> (<code>int &gt; 0</code>), <code>rawScore</code> (<code>double &gt;= 0</code>), <code>basePoints</code> (<code>int</code>), and <code>bonusStep</code> (<code>int</code>). Compute: (1) lab utilisation percentage <code>utilPct = (double)usedSlots / totalSlots * 100.0</code>; (2) truncated score <code>truncScore = (int)rawScore</code> vs. rounded score <code>roundScore = (int)(rawScore + 0.5)</code>; (3) chained right-to-left assignment <code>a = b = basePoints;</code> followed by compound updates <code>a += bonusStep;</code>, <code>a *= 2;</code>, <code>a %= 100;</code>; and (4) postfix vs. prefix increment on <code>b</code> in two separate statements: <code>int snapPost = b++;</code> then <code>int snapPre = ++b;</code>.</p>
<p><strong>Why this matters:</strong> Directly drills <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-3-0-slides-bieu-thuc-toan-tu">Lesson 3.0 (slides 49, 54–59)</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-3-2-uu-tien">Lesson 3.2</a>. Notice how placing <code>(double)</code> on <code>usedSlots</code> prevents <code>3 / 8 * 100.0</code> from collapsing to <code>0.00%</code>, how <code>(int)rawScore</code> truncates rather than rounds (<code>7.65 → 7</code>), and why keeping <code>b++</code> and <code>++b</code> in separate statements avoids undefined behaviour (UB) such as <code>printf("%d %d", b++, ++b)</code>.</p>
<p><strong>Sample inputs</strong> (<code>tests/q2-1.in</code> and <code>tests/q2-2.in</code>):</p>
<pre><code class="language-text">Test q2-1: 3 8 7.65 12 5
Test q2-2: 7 20 3.49 48 15</code></pre>
<p><strong>Compile &amp; test commands:</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q2 q2.c &amp;&amp; ./q2 &lt; tests/q2-1.in
bash cham.sh q2</code></pre>
<p><strong>Expected output for <code>q2-1.in</code>:</strong></p>
<div class="out">Utilization: 37.50%
Score: trunc=7 round=8
Compound result: 34
Counter: post=12 pre=14 final=14</div>
<p><strong>Expected output for <code>q2-2.in</code>:</strong></p>
<div class="out">Utilization: 35.00%
Score: trunc=3 round=3
Compound result: 26
Counter: post=48 pre=50 final=50</div>
<p><strong>Done when:</strong> <code>bash cham.sh q2</code> prints <code>KET QUA: 3/3 test DAT</code> with 0 warnings, and you can trace why <code>snapPost</code> is <code>12</code> while <code>snapPre</code> and <code>final</code> are both <code>14</code> (in <code>q2-1</code>).</p>

<h4>Task 3 — Eligibility gate using relational/logical expressions &amp; short-circuit guard (<code>q3.c</code>)</h4>
<p><strong>What to do:</strong> Complete <code>q3.c</code> <strong>without writing any <code>if</code>/<code>else</code> for the business rules</strong> — use only Chapter 3 relational and logical expressions that evaluate to <code>int</code> <code>1</code> or <code>0</code>. Read <code>tempC</code>, <code>studentTier</code>, <code>hasWarning</code> (<code>0</code> = clean, any non-zero integer including negative numbers = warning), <code>completedLabs</code> (<code>&gt;= 0</code>, may be <code>0</code>!), and <code>totalPoints</code>. Compute: (1) <code>tempSafe</code> = temperature inside <code>[18, 28]</code> using <code>&amp;&amp;</code>; (2) <code>cleanRecord = !hasWarning</code> and <code>hasAlert = !!hasWarning</code> (normalising any non-zero value like <code>-5</code> to exactly <code>1</code>); (3) <code>avgOk</code> = at least 1 completed lab AND average <code>&gt;= 7.5</code> using short-circuit order <code>completedLabs != 0 &amp;&amp; (double)totalPoints / completedLabs &gt;= 7.5</code>; (4) <code>checksPassed</code> by adding the three <code>0</code>/<code>1</code> results with <code>+=</code>; and (5) <code>eligible = (tempSafe &amp;&amp; cleanRecord &amp;&amp; (studentTier &gt;= 2 || avgOk))</code>.</p>
<p><strong>Why this matters:</strong> Drills <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-3-0-slides-bieu-thuc-toan-tu">Lesson 3.0 (slides 50–51, 60)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-3-1-toan-tu">3.1</a>, and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-3-2-uu-tien">3.2</a>. Test <code>q3-2</code> passes <code>completedLabs = 0</code> to verify your short-circuit guard; test <code>q3-3</code> passes <code>tempC = 31</code> and <code>hasWarning = -5</code> to catch both chained-comparison bugs (<code>18 &lt;= 31 &lt;= 28</code> falsely gives <code>1</code>!) and un-normalised flags (printing <code>-5</code> instead of <code>1</code>). Notice also the parentheses around <code>(studentTier &gt;= 2 || avgOk)</code> because <code>&amp;&amp;</code> has higher precedence than <code>||</code>.</p>
<p><strong>Sample inputs</strong> (all three tests <code>tests/q3-1.in</code> .. <code>tests/q3-3.in</code>):</p>
<pre><code class="language-text">Test q3-1: 24 1 0 4 31
Test q3-2: 22 2 0 0 0
Test q3-3: 31 3 -5 2 15</code></pre>
<p><strong>Compile &amp; test commands:</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q3 q3.c &amp;&amp; ./q3 &lt; tests/q3-2.in
bash cham.sh q3</code></pre>
<p><strong>Expected output for <code>q3-1.in</code>:</strong></p>
<div class="out">Temp safe: 1 | Alert flag: 0 | Avg ok: 1
Checks passed: 3/3
Eligible: 1</div>
<p><strong>Expected output for <code>q3-2.in</code> (short-circuit check with <code>completedLabs = 0</code>):</strong></p>
<div class="out">Temp safe: 1 | Alert flag: 0 | Avg ok: 0
Checks passed: 2/3
Eligible: 1</div>
<p><strong>Expected output for <code>q3-3.in</code> (range &amp; negative non-zero flag check):</strong></p>
<div class="out">Temp safe: 0 | Alert flag: 1 | Avg ok: 1
Checks passed: 1/3
Eligible: 0</div>
<p><strong>Done when:</strong> <code>bash cham.sh q3</code> prints <code>KET QUA: 3/3 test DAT</code> with 0 warnings and zero extra <code>if</code> statements inside the business logic.</p>

<h4>Task 4 — 8-bit IoT device bitmask register (<code>q4.c</code>) &amp; live expression lab (<code>expr_probe.c</code>)</h4>
<p><strong>Part 4A (<code>q4.c</code>):</strong> LabFlow's IoT controller packs 4 room devices into the low 4 bits of an <code>unsigned int flags</code> register: bit 0 = <code>LIGHT</code> (<code>1U &lt;&lt; 0</code>), bit 1 = <code>FAN</code> (<code>1U &lt;&lt; 1</code>), bit 2 = <code>LOCK</code> (<code>1U &lt;&lt; 2</code>), bit 3 = <code>ALARM</code> (<code>1U &lt;&lt; 3</code>). Read three unsigned integers <code>flags</code>, <code>packetVal</code>, and <code>shiftK</code> (<code>0..4</code>). Input <code>flags</code> lies in <code>0..15</code> (only the low 4 bits of the 8-bit register are used), and no range checking or 8-bit masking is required. Check <code>lightBefore</code> and <code>lockBefore</code> (remembering parentheses around <code>flags &amp; MASK</code>!), then sequentially turn ON the fan (<code>|=</code>), turn OFF the alarm (<code>&amp;= ~</code>), and toggle the light (<code>^=</code>). Compute <code>packetVal &lt;&lt; shiftK</code> and <code>packetVal &gt;&gt; shiftK</code> without modifying <code>packetVal</code>, and compute two's complement bitwise NOT <code>~((int)flags)</code> (confirming <code>~n == -n - 1</code>).</p>
<p><strong>Part 4B (<code>expr_probe.c</code>):</strong> Open <code>expr_probe.c</code>, read experiments <code>[1]</code>–<code>[5]</code>, and add the two <code>printf</code> statements requested in the <code>TODO</code> comment for <code>[6]</code> and <code>[7]</code>. Because <code>printf</code> interprets a single <code>%</code> as a format specifier, escape every literal percent sign as <code>%%</code> — for example, write line <code>[6]</code> as <code>printf("[6] Left-to-right: 17 %% 5 * 2 = %d&#92;n", 17 % 5 * 2);</code>, and follow the same pattern for line <code>[7]</code> using the format string <code>"[7] C99 neg div/mod: (-7)/2 = %d, (-7)%%2 = %d, 7%%(-2) = %d&#92;n"</code> with <code>(-7) / 2</code>, <code>(-7) % 2</code>, and <code>7 % (-2)</code>. Compile and run <code>./expr_probe</code> to witness every subtle Chapter 3 rule live on your own machine.</p>
<p><strong>Why this matters:</strong> Drills <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-3-0-slides-bieu-thuc-toan-tu">Lesson 3.0 (slides 52–53, 55–58, 60–61)</a>. Bitmasks are the daily language of embedded/IoT firmware, OS file permissions, and network packet headers, and running <code>expr_probe.c</code> makes short-circuiting, integer promotion (<code>sizeof(char + short) == 4</code>), and narrowing truncation (<code>(unsigned char)321 == 65 == 'A'</code>) concrete.</p>
<p><strong>Sample inputs for <code>q4.c</code></strong> (<code>tests/q4-1.in</code> and <code>tests/q4-2.in</code>):</p>
<pre><code class="language-text">Test q4-1: 12 13 2
Test q4-2: 9 65 3</code></pre>
<p><strong>Compile &amp; test commands:</strong></p>
<pre><code class="language-bash">bash cham.sh q4
gcc -std=c11 -Wall -Wextra -o expr_probe expr_probe.c &amp;&amp; ./expr_probe</code></pre>
<p><strong>Expected output for <code>q4-1.in</code>:</strong></p>
<div class="out">Before: light=0 lock=1
After flags: 7 (hex: 0x07)
Shift k=2: left=52 right=3 (orig=13)
Bitwise NOT (~after): -8</div>
<p><strong>Expected output for <code>q4-2.in</code>:</strong></p>
<div class="out">Before: light=1 lock=0
After flags: 2 (hex: 0x02)
Shift k=3: left=520 right=8 (orig=65)
Bitwise NOT (~after): -3</div>
<p><strong>Expected output of <code>./expr_probe</code></strong> (measured on authoring machine: macOS arm64, Apple clang 21.0.0; line <code>[5]</code> <code>(-1)&gt;&gt;1</code> is implementation-defined in C and gives <code>-1</code> on clang/GCC):</p>
<div class="out">[1] Short-circuit: (0 &amp;&amp; ++i) -&gt; r1=0, i=0 | (1 || ++j) -&gt; r2=1, j=0
[2] Bit vs Logic: 2 &amp; 1 = 0 vs 2 &amp;&amp; 1 = 1 | 4 | 2 = 6 vs 4 || 2 = 1
[3] Mixed order: 1/2*3.0 = 0.00 vs 3.0*1/2 = 1.50
[4] Promotion &amp; narrow: sizeof(c1+s1)=4, val=300 | (unsigned char)321=65 ('A')
[5] Negative shift vs div: (-1)/2 = 0 | (-1)&gt;&gt;1 = -1
[6] Left-to-right: 17 % 5 * 2 = 4
[7] C99 neg div/mod: (-7)/2 = -3, (-7)%2 = -1, 7%(-2) = 1</div>
<p><strong>Done when:</strong> <code>bash cham.sh q4</code> prints <code>KET QUA: 3/3 test DAT</code> with 0 warnings, and <code>./expr_probe</code> compiles with 0 warnings and prints all 7 lines <code>[1]</code>–<code>[7]</code> matching the values above.</p>

<h4>Task 5 — Production incident: diagnose &amp; fix 6 classic Chapter 3 bugs (<code>q5.c</code>)</h4>
<p><strong>What to do:</strong> A teammate pushed <code>q5.c</code> to evaluate kit-borrowing approval from five integers (<code>scoreSum quizCount tempC flags penalty</code>), and it is broken in <strong>six distinct Chapter 3 ways</strong>. Do NOT guess blindly — triage it in two disciplined waves:</p>
<ol>
<li><strong>Wave 1 (Compiler errors + <code>-Wall -Wextra</code> warnings):</strong> Compile the starter <code>q5.c</code> with <code>gcc -std=c11 -Wall -Wextra -o q5 q5.c</code>. Read the diagnostics carefully to find and fix the illegal <code>%</code> on <code>double</code> (compute <code>scoreSum % 3</code> and delete the now-unused line <code>double scoreDouble = scoreSum;</code> so <code>-Wall</code> does not emit <code>-Wunused-variable</code>), the chained comparison <code>18 &lt;= tempC &lt;= 28</code>, the missing parentheses in <code>flags &amp; 4 == 4</code>, and the reversed compound assignment <code>=-</code>. (Note: on Windows GCC/MinGW, wording differs and some of these may appear as warnings or not appear at all — read every line of <code>q5.c</code> carefully if GCC stays quiet.)</li>
<li><strong>Wave 2 (Zero warnings — yet still wrong!):</strong> After fixing those four issues (including removing the unused <code>scoreDouble</code> line), <code>q5.c</code> compiles with <strong>0 errors and 0 warnings</strong>! Run <code>bash cham.sh q5</code> and inspect the <code>diff</code> output: you will catch the remaining <strong>two silent Chapter 3 bugs</strong> (wrong cast placement <code>(double)(scoreSum / quizCount)</code> dropping <code>.50</code>, and bitwise <code>&amp;</code> instead of logical <code>&amp;&amp;</code> making <code>4 &amp; 1 == 0</code>!). Fix both and re-run <code>bash cham.sh q5</code>.</li>
</ol>
<p><strong>Why this matters:</strong> Exactly like the real 18/08/2026 outage on <strong>cuongthai.com</strong> ("a green build does not mean the software works"), a C file with zero compiler warnings can still compute completely wrong numbers when you confuse <code>&amp;</code> with <code>&amp;&amp;</code> or cast after integer division. You need both compiler warnings AND automated test diffs.</p>
<p><strong>Sample inputs</strong> (<code>tests/q5-1.in</code> and <code>tests/q5-2.in</code>):</p>
<pre><code class="language-text">Test q5-1: 15 2 22 4 3
Test q5-2: 17 2 35 6 5</code></pre>
<p><strong>Diagnostic &amp; verification commands:</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q5 q5.c
bash cham.sh q5</code></pre>
<p><strong>Real Wave 1 compiler output on starter <code>q5.c</code></strong> (measured on authoring machine: macOS arm64, Apple clang 21.0.0 — GCC/MinGW wording will differ):</p>
<div class="out">q5.c:21:33: error: invalid operands to binary expression ('double' and 'int')
   21 |     int deskGroup = scoreDouble % 3;
      |                     ~~~~~~~~~~~ ^ ~
q5.c:27:31: error: chained comparison 'X &lt;= Y &lt;= Z' does not behave the same as a mathematical expression [-Wparentheses]
   27 |     int tempOk = (18 &lt;= tempC &lt;= 28);
      |                               ^
q5.c:30:30: warning: &amp; has lower precedence than ==; == will be evaluated first [-Wparentheses]
   30 |     int sensorReady = (flags &amp; 4 == 4);
      |                              ^~~~~~~~
q5.c:30:30: note: place parentheses around the '==' expression to silence this warning
   30 |     int sensorReady = (flags &amp; 4 == 4);
      |                              ^       
      |                                (     )
q5.c:30:30: note: place parentheses around the &amp; expression to evaluate it first
   30 |     int sensorReady = (flags &amp; 4 == 4);
      |                              ^
      |                        (        )
q5.c:37:14: warning: use of unary operator that may be intended as compound assignment (-=)
   37 |     netScore =- penalty;
      |              ^~
q5.c:27:31: warning: result of comparison of constant 28 with boolean expression is always true [-Wtautological-constant-out-of-range-compare]
   27 |     int tempOk = (18 &lt;= tempC &lt;= 28);
      |                   ~~~~~~~~~~~ ^  ~~
3 warnings and 2 errors generated.</div>
<p><strong>Real Wave 2 <code>cham.sh q5</code> output after fixing the 4 flagged bugs</strong> (0 warnings, yet 2 silent bugs caught by <code>diff</code>):</p>
<div class="out">=== q5 (q5.c) ===
  [SAI]  q5-1
         --- .q5-1.ans.tmp	2026-12-07 02:08:12
         +++ .q5-1.out.tmp	2026-12-07 02:08:12
         @@ -1,3 +1,3 @@
         -Desk group: 0 | Avg: 7.50 | Net: 12
         +Desk group: 0 | Avg: 7.00 | Net: 12
          Temp ok: 1 | Sensor ready: 1
         -Active &amp; safe: 1
         +Active &amp; safe: 0
  [SAI]  q5-2
         --- .q5-2.ans.tmp	2026-12-07 02:08:12
         +++ .q5-2.out.tmp	2026-12-07 02:08:12
         @@ -1,3 +1,3 @@
         -Desk group: 2 | Avg: 8.50 | Net: 12
         +Desk group: 2 | Avg: 8.00 | Net: 12
          Temp ok: 0 | Sensor ready: 1
          Active &amp; safe: 0
----------------------------------------
KET QUA: 0/2 test DAT</div>
<p><strong>Expected output after fixing all 6 bugs (<code>q5-1.in</code> then <code>q5-2.in</code>):</strong></p>
<div class="out">Desk group: 0 | Avg: 7.50 | Net: 12
Temp ok: 1 | Sensor ready: 1
Active &amp; safe: 1</div>
<div class="out">Desk group: 2 | Avg: 8.50 | Net: 12
Temp ok: 0 | Sensor ready: 1
Active &amp; safe: 0</div>
<p><strong>Done when:</strong> <code>q5.c</code> compiles with <strong>0 errors and 0 warnings</strong> under <code>-std=c11 -Wall -Wextra</code>, <code>bash cham.sh q5</code> prints <code>KET QUA: 2/2 test DAT</code>, and running <code>bash cham.sh</code> across the whole folder passes <strong>14/14 tests</strong>.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — Bitwise <code>&amp;</code> has LOWER precedence than <code>==</code>, and confusing <code>&amp;</code> with <code>&amp;&amp;</code> silently breaks security checks.</strong> Writing <code>flags &amp; 4 == 4</code> is parsed by C as <code>flags &amp; (4 == 4)</code> = <code>flags &amp; 1</code>, checking bit 0 instead of bit 2! Likewise, writing <code>4 &amp; 1</code> evaluates to <code>0</code> whereas <code>4 &amp;&amp; 1</code> evaluates to <code>1</code>. <em>Security angle:</em> in C/C++ access-control checks or IoT firmware permission registers, forgetting parentheses around <code>(flags &amp; ADMIN_MASK) == ADMIN_MASK</code> or writing a chained check <code>0 &lt;= role &lt;= 2</code> can make an authorisation check evaluate to the wrong bit or always-true (<code>1</code>), letting an attacker bypass privilege restrictions silently. Always wrap bitwise masks in parentheses and double-check single <code>&amp;</code>/<code>|</code> versus double <code>&amp;&amp;</code>/<code>||</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Casting AFTER integer division or chaining comparisons like school algebra.</strong> Writing <code>(double)(scoreSum / quizCount)</code> performs integer division first (<code>15 / 2 = 7</code>) and only converts the already-truncated <code>7</code> to <code>7.00</code>. Similarly, <code>18 &lt;= tempC &lt;= 28</code> parses left-to-right as <code>(18 &lt;= tempC) &lt;= 28</code>; because <code>(18 &lt;= tempC)</code> is always <code>0</code> or <code>1</code>, comparing it with <code>&lt;= 28</code> is <em>always true (1)</em> even when <code>tempC</code> is <code>35</code> or <code>-100</code>! Fix: cast an operand <em>before</em> dividing (<code>(double)scoreSum / quizCount</code>) and split range checks with <code>&amp;&amp;</code> (<code>18 &lt;= tempC &amp;&amp; tempC &lt;= 28</code>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Modifying the same variable twice in one expression or shifting by an out-of-range count (Undefined Behaviour).</strong> Writing <code>i = i++ + ++i;</code>, <code>printf("%d %d", b++, ++b);</code>, <code>x &lt;&lt; 32</code> on a 32-bit <code>int</code>, or <code>1 &lt;&lt; 31</code> on a signed 32-bit <code>int</code> invokes <strong>undefined behaviour (UB)</strong> — different compilers or optimisation flags can produce different results, or even strip away safety checks. Fix: put each <code>++</code>/<code>--</code> modification in its own statement, use <code>unsigned int</code> (<code>1U &lt;&lt; k</code>) for bitmasks, and keep shift counts strictly in <code>0..31</code> for 32-bit unsigned integers.</p></div>

<ul>
<li><strong>Using <code>%</code> on <code>float</code> or <code>double</code>:</strong> <em>Symptom:</em> compiler error <code>invalid operands to binary expression ('double' and 'int')</code>. <em>Cause:</em> C's remainder operator <code>%</code> is only defined for integer types. <em>Fix:</em> compute remainders on integer operands (for floating-point remainders, <code>fmod()</code> in <code>&lt;math.h&gt;</code> comes in <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-2-math-ctype">Chapter 7</a>).</li>
<li><strong>Typing <code>x =- penalty;</code> instead of <code>x -= penalty;</code>:</strong> <em>Symptom:</em> output suddenly becomes negative (<code>-3</code> instead of <code>12</code>). <em>Cause:</em> <code>=-</code> is assignment <code>=</code> followed by unary minus <code>-</code>, overwriting <code>x</code> with <code>-penalty</code> instead of subtracting. <em>Fix:</em> put the operator first (<code>-=</code>) and keep spaces around binary operators.</li>
<li><strong>Reversing short-circuit order:</strong> <em>Symptom:</em> undefined behaviour (UB) when <code>completedLabs == 0</code>: some machines terminate abruptly (for example <code>SIGFPE</code> on x86), while others produce a garbage value (for example arm64/Apple Silicon) — no machine gives a trustworthy result. <em>Cause:</em> putting <code>totalPoints / completedLabs &gt;= 7</code> on the <em>left</em> of <code>&amp;&amp;</code> executes integer division by zero before checking <code>completedLabs != 0</code>. <em>Fix:</em> always place the safety guard on the left of <code>&amp;&amp;</code>.</li>
<li><strong>Expecting <code>n &lt;&lt; 1</code> to modify <code>n</code>:</strong> <em>Symptom:</em> <code>n</code> stays unchanged after shifting. <em>Cause:</em> <code>&lt;&lt;</code> and <code>&gt;&gt;</code> return a new value and leave operands untouched. <em>Fix:</em> assign the result back (<code>n = n &lt;&lt; 1;</code> or <code>n &lt;&lt;= 1;</code>).</li>
</ul>

<h3>💡 Hints</h3>
<p>Try solving each task yourself first. Open one hint layer at a time only if you get stuck.</p>
<details><summary>Hint 1 — Mental checklist for every task (direction only)</summary>
<ul>
<li><strong>Task 1 (<code>q1.c</code>):</strong> One hour has <code>3600</code> seconds; after removing full hours with <code>% 3600</code>, divide by <code>60</code> for minutes and use <code>% 60</code> for leftover seconds. For a 3-digit number, <code>/ 100</code> gives hundreds, <code>/ 10 % 10</code> gives tens, and <code>% 10</code> gives units.</li>
<li><strong>Task 2 (<code>q2.c</code>):</strong> Cast <code>usedSlots</code> to <code>double</code> before dividing. Remember <code>(int)rawScore</code> drops decimals while adding <code>0.5</code> before casting rounds non-negative values. Put <code>b++</code> and <code>++b</code> on two separate lines so order of evaluation is 100% defined.</li>
<li><strong>Task 3 (<code>q3.c</code>):</strong> Every comparison returns <code>1</code> or <code>0</code>, so you can store it directly in an <code>int</code> and add three of them with <code>+=</code>. Double negation <code>!!x</code> converts any non-zero integer (even <code>-5</code>) into <code>1</code> and keeps <code>0</code> as <code>0</code>.</li>
<li><strong>Task 4 (<code>q4.c</code> &amp; <code>expr_probe.c</code>):</strong> Bitmask quartet: check = <code>(flags &amp; MASK) != 0U</code>, set = <code>|=</code>, clear = <code>&amp;= ~</code>, toggle = <code>^=</code>. In <code>expr_probe.c</code>, remember to print a literal percent sign with <code>%%</code>.</li>
<li><strong>Task 5 (<code>q5.c</code>):</strong> Fix the 4 issues flagged in Wave 1 first, then run <code>bash cham.sh q5</code> to see exactly which two lines of output are still off in Wave 2.</li>
</ul>
</details>

<details><summary>Hint 2 — Key formulas and the 6 bugs in q5.c</summary>
<ul>
<li><strong>Task 1:</strong> <code>hours = totalSeconds / 3600;</code>, <code>minutes = (totalSeconds % 3600) / 60;</code>, <code>seconds = totalSeconds % 60;</code>, <code>identityOk = (tempDelta == q * step + r);</code>.</li>
<li><strong>Task 2:</strong> <code>utilPct = (double)usedSlots / totalSlots * 100.0;</code>, <code>a = b = basePoints;</code>, then <code>a += bonusStep; a *= 2; a %= 100;</code>.</li>
<li><strong>Task 3:</strong> <code>avgOk = (completedLabs != 0 &amp;&amp; (double)totalPoints / completedLabs &gt;= 7.5);</code> and <code>eligible = (tempSafe &amp;&amp; cleanRecord &amp;&amp; (studentTier &gt;= 2 || avgOk));</code>.</li>
<li><strong>Task 4:</strong> <code>flags |= MASK_FAN; flags &amp;= ~MASK_ALARM; flags ^= MASK_LIGHT;</code> and <code>inverted = ~((int)flags);</code>. Format hex with <code>0x%02X</code>.</li>
<li><strong>Task 5 (all 6 bugs):</strong> (1) <code>scoreDouble % 3</code> → replace with <code>scoreSum % 3</code> and delete the unused line <code>double scoreDouble = scoreSum;</code> (keeping it triggers <code>-Wunused-variable</code>); (2) <code>18 &lt;= tempC &lt;= 28</code> → <code>18 &lt;= tempC &amp;&amp; tempC &lt;= 28</code>; (3) <code>flags &amp; 4 == 4</code> → <code>(flags &amp; 4) == 4</code>; (4) <code>flags &amp; tempOk</code> → <code>flags &amp;&amp; tempOk</code>; (5) <code>(double)(scoreSum / quizCount)</code> → <code>(double)scoreSum / quizCount</code>; (6) <code>netScore =- penalty;</code> → <code>netScore -= penalty;</code>.</li>
</ul>
</details>

<details><summary>Hint 3 — Near-solution skeleton for Tasks 3 &amp; 4</summary>
<p>Check your expression structure in <code>q3.c</code> and <code>q4.c</code> against this skeleton before opening the full reference solution:</p>
<pre><code class="language-c">/* q3.c core logic (zero if/else needed) */
int tempSafe = (tempC &gt;= 18 &amp;&amp; tempC &lt;= 28);
int cleanRecord = !hasWarning;
int hasAlert = !!hasWarning;
int avgOk = (completedLabs != 0 &amp;&amp; (double)totalPoints / completedLabs &gt;= 7.5);
int checksPassed = 0;
checksPassed += tempSafe;
checksPassed += cleanRecord;
checksPassed += avgOk;
int eligible = (tempSafe &amp;&amp; cleanRecord &amp;&amp; (studentTier &gt;= 2 || avgOk));

/* q4.c bitmask sequence */
int lightBefore = ((flags &amp; MASK_LIGHT) != 0U);
int lockBefore  = ((flags &amp; MASK_LOCK) != 0U);
flags |= MASK_FAN;
flags &amp;= ~MASK_ALARM;
flags ^= MASK_LIGHT;</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead>
<tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr>
</thead>
<tbody>
<tr><td>Task 1 (<code>q1.c</code>): time split, 3-digit checksum &amp; negative <code>/</code> <code>%</code> identity</td><td>1.5</td><td><code>bash cham.sh q1</code> prints <code>3/3 test DAT</code> with 0 warnings</td></tr>
<tr><td>Task 2 (<code>q2.c</code>): casting, truncation vs. rounding, compound ops &amp; <code>++</code></td><td>1.5</td><td><code>bash cham.sh q2</code> prints <code>3/3 test DAT</code>; <code>b++</code> and <code>++b</code> are in separate statements</td></tr>
<tr><td>Task 3 (<code>q3.c</code>): relational/logical flags, <code>!!x</code> &amp; short-circuit guard</td><td>2</td><td><code>bash cham.sh q3</code> prints <code>3/3 test DAT</code> (including <code>completedLabs = 0</code>) without using <code>if</code> for business logic</td></tr>
<tr><td>Task 4 (<code>q4.c</code> + <code>expr_probe.c</code>): 8-bit bitmask register &amp; live expression probe</td><td>2</td><td><code>bash cham.sh q4</code> prints <code>3/3 test DAT</code>; <code>./expr_probe</code> compiles cleanly and prints all 7 lines <code>[1]</code>–<code>[7]</code></td></tr>
<tr><td>Task 5 (<code>q5.c</code>): incident triage &amp; fixing all 6 Chapter 3 bugs</td><td>2</td><td><code>bash cham.sh q5</code> prints <code>2/2 test DAT</code> with 0 errors and 0 warnings</td></tr>
<tr><td>Clean C11 style &amp; portability</td><td>1</td><td>All 6 <code>.c</code> files compile cleanly under <code>-std=c11 -Wall -Wextra</code>; 4-space indentation, explicit parentheses, no UB or Windows-only headers</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td><code>bash cham.sh</code> reports <code>KET QUA: 14/14 test DAT</code></td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p><strong>1. Reference <code>q1.c</code>:</strong> Uses integer division and modulo cleanly; the identity expression <code>(tempDelta == q * step + r)</code> demonstrates how C99/C11 defines negative <code>/</code> and <code>%</code> together by truncating toward zero.</p>
<pre><code class="language-c">/*
 * Lab chuong 3 - Loi giai Nhiem vu 1 (q1.c): Bo chia ca &amp; tach ma the LabFlow
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q1 q1.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int totalSeconds = 0;
    int tagCode = 100;
    int tempDelta = 0;
    int step = 1;

    if (scanf("%d %d %d %d", &amp;totalSeconds, &amp;tagCode, &amp;tempDelta, &amp;step) != 4) {
        return 1;
    }

    int hours = totalSeconds / 3600;
    int minutes = (totalSeconds % 3600) / 60;
    int seconds = totalSeconds % 60;

    int d1 = tagCode / 100;
    int d2 = (tagCode / 10) % 10;
    int d3 = tagCode % 10;
    int checksum = (d1 + d2 + d3) % 10;

    int q = tempDelta / step;
    int r = tempDelta % step;
    int identityOk = (tempDelta == q * step + r);

    printf("Duration: %dh %dm %ds&#92;n", hours, minutes, seconds);
    printf("Tag digits: %d-%d-%d | Checksum: %d&#92;n", d1, d2, d3, checksum);
    printf("Delta div: q=%d r=%d | Identity: %d&#92;n", q, r, identityOk);

    return 0;
}</code></pre>

<p><strong>2. Reference <code>q2.c</code>:</strong> Casts <code>usedSlots</code> before dividing so decimals survive; chains <code>a = b = basePoints</code> right-to-left; isolates <code>b++</code> and <code>++b</code> into two separate statements so there is zero undefined behaviour.</p>
<pre><code class="language-c">/*
 * Lab chuong 3 - Loi giai Nhiem vu 2 (q2.c): Tron kieu, ep kieu, gan rut gon &amp; ++ prefix/postfix
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q2 q2.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int usedSlots = 0;
    int totalSlots = 1;
    double rawScore = 0.0;
    int basePoints = 0;
    int bonusStep = 0;

    if (scanf("%d %d %lf %d %d", &amp;usedSlots, &amp;totalSlots, &amp;rawScore, &amp;basePoints, &amp;bonusStep) != 5) {
        return 1;
    }

    double utilPct = (double)usedSlots / totalSlots * 100.0;
    int truncScore = (int)rawScore;
    int roundScore = (int)(rawScore + 0.5);

    int a = 0;
    int b = 0;
    a = b = basePoints;

    a += bonusStep;
    a *= 2;
    a %= 100;

    int snapPost = b++;
    int snapPre = ++b;

    printf("Utilization: %.2f%%&#92;n", utilPct);
    printf("Score: trunc=%d round=%d&#92;n", truncScore, roundScore);
    printf("Compound result: %d&#92;n", a);
    printf("Counter: post=%d pre=%d final=%d&#92;n", snapPost, snapPre, b);

    return 0;
}</code></pre>

<p><strong>3. Reference <code>q3.c</code>:</strong> Solves every eligibility rule with pure Chapter 3 expressions; places <code>completedLabs != 0</code> on the left of <code>&amp;&amp;</code> to guarantee short-circuit protection; uses <code>!!hasWarning</code> to normalise any non-zero value to <code>1</code>; wraps <code>(studentTier &gt;= 2 || avgOk)</code> so <code>&amp;&amp;</code> does not bind tighter than intended.</p>
<pre><code class="language-c">/*
 * Lab chuong 3 - Loi giai Nhiem vu 3 (q3.c): Cong kiem duyet LabFlow bang bieu thuc quan he &amp; logic
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q3 q3.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int tempC = 0;
    int studentTier = 1;
    int hasWarning = 0;
    int completedLabs = 0;
    int totalPoints = 0;

    if (scanf("%d %d %d %d %d", &amp;tempC, &amp;studentTier, &amp;hasWarning, &amp;completedLabs, &amp;totalPoints) != 5) {
        return 1;
    }

    int tempSafe = (tempC &gt;= 18 &amp;&amp; tempC &lt;= 28);
    int cleanRecord = !hasWarning;
    int hasAlert = !!hasWarning;
    int avgOk = (completedLabs != 0 &amp;&amp; (double)totalPoints / completedLabs &gt;= 7.5);

    int checksPassed = 0;
    checksPassed += tempSafe;
    checksPassed += cleanRecord;
    checksPassed += avgOk;

    int eligible = (tempSafe &amp;&amp; cleanRecord &amp;&amp; (studentTier &gt;= 2 || avgOk));

    printf("Temp safe: %d | Alert flag: %d | Avg ok: %d&#92;n", tempSafe, hasAlert, avgOk);
    printf("Checks passed: %d/3&#92;n", checksPassed);
    printf("Eligible: %d&#92;n", eligible);

    return 0;
}</code></pre>

<p><strong>4A. Reference <code>q4.c</code>:</strong> Uses <code>unsigned int</code> and <code>1U &lt;&lt; k</code> constants so every shift and mask is 100% portable and well-defined; parenthesises <code>(flags &amp; MASK) != 0U</code> because <code>&amp;</code> has lower precedence than <code>!=</code>.</p>
<pre><code class="language-c">/*
 * Lab chuong 3 - Loi giai Nhiem vu 4A (q4.c): Thanh ghi bitmask 8-bit dieu khien phong lab LabFlow
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q4 q4.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    const unsigned int MASK_LIGHT = (1U &lt;&lt; 0); /* bit 0 = 1 */
    const unsigned int MASK_FAN   = (1U &lt;&lt; 1); /* bit 1 = 2 */
    const unsigned int MASK_LOCK  = (1U &lt;&lt; 2); /* bit 2 = 4 */
    const unsigned int MASK_ALARM = (1U &lt;&lt; 3); /* bit 3 = 8 */

    unsigned int flags = 0U;
    unsigned int packetVal = 0U;
    unsigned int shiftK = 0U;

    if (scanf("%u %u %u", &amp;flags, &amp;packetVal, &amp;shiftK) != 3) {
        return 1;
    }

    int lightBefore = ((flags &amp; MASK_LIGHT) != 0U);
    int lockBefore = ((flags &amp; MASK_LOCK) != 0U);

    flags |= MASK_FAN;
    flags &amp;= ~MASK_ALARM;
    flags ^= MASK_LIGHT;

    unsigned int mulPow2 = packetVal &lt;&lt; shiftK;
    unsigned int divPow2 = packetVal &gt;&gt; shiftK;
    int inverted = ~((int)flags);

    printf("Before: light=%d lock=%d&#92;n", lightBefore, lockBefore);
    printf("After flags: %u (hex: 0x%02X)&#92;n", flags, flags);
    printf("Shift k=%u: left=%u right=%u (orig=%u)&#92;n", shiftK, mulPow2, divPow2, packetVal);
    printf("Bitwise NOT (~after): %d&#92;n", inverted);

    return 0;
}</code></pre>

<p><strong>4B. Reference <code>expr_probe.c</code>:</strong> Uses variables instead of bare literals for logical tests so <code>-Wall -Wextra</code> stays completely clean (0 warnings), and adds lines <code>[6]</code> and <code>[7]</code>.</p>
<pre><code class="language-c">/*
 * Lab chuong 3 - Loi giai Nhiem vu 4B (expr_probe.c): Phong thi nghiem bieu thuc song
 * Bien dich: gcc -std=c11 -Wall -Wextra -o expr_probe expr_probe.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    /* 1. Doan mach (short-circuit): ve phai khong he chay */
    int zero = 0;
    int one = 1;
    int i = 0;
    int r1 = (zero &amp;&amp; ++i);
    int j = 0;
    int r2 = (one || ++j);
    printf("[1] Short-circuit: (0 &amp;&amp; ++i) -&gt; r1=%d, i=%d | (1 || ++j) -&gt; r2=%d, j=%d&#92;n",
           r1, i, r2, j);

    /* 2. Bitwise (&amp;, |) khac han Logic (&amp;&amp;, ||) */
    int a = 2, b = 1, p = 4, q = 2;
    printf("[2] Bit vs Logic: 2 &amp; 1 = %d vs 2 &amp;&amp; 1 = %d | 4 | 2 = %d vs 4 || 2 = %d&#92;n",
           a &amp; b, a &amp;&amp; b, p | q, p || q);

    /* 3. Thu tu tron kieu cuc bo theo tung toan tu */
    printf("[3] Mixed order: 1/2*3.0 = %.2f vs 3.0*1/2 = %.2f&#92;n",
           1 / 2 * 3.0, 3.0 * 1 / 2);

    /* 4. Integer promotion (char + short -&gt; int) &amp; cat bit khi thu hep int -&gt; unsigned char */
    char c1 = 100;
    short s1 = 200;
    unsigned char truncated = (unsigned char)321;
    printf("[4] Promotion &amp; narrow: sizeof(c1+s1)=%d, val=%d | (unsigned char)321=%u ('%c')&#92;n",
           (int)sizeof(c1 + s1), c1 + s1, (unsigned int)truncated, (char)truncated);

    /* 5. Chia so am cat ve 0 vs dich phai so am (implementation-defined tren C, clang/gcc giu dau) */
    int neg = -1;
    printf("[5] Negative shift vs div: (-1)/2 = %d | (-1)&gt;&gt;1 = %d&#92;n",
           neg / 2, neg &gt;&gt; 1);

    /* 6. Tinh ket hop trai-&gt;phai cua % va * */
    printf("[6] Left-to-right: 17 %% 5 * 2 = %d&#92;n", 17 % 5 * 2);

    /* 7. Quy tac cat ve 0 tren so am trong C99/C11 */
    printf("[7] C99 neg div/mod: (-7)/2 = %d, (-7)%%2 = %d, 7%%(-2) = %d&#92;n",
           (-7) / 2, (-7) % 2, 7 % (-2));

    return 0;
}</code></pre>

<p><strong>5. Reference <code>q5.c</code></strong> — summary of all 6 bugs fixed across Wave 1 and Wave 2:</p>
<ul>
<li><strong>Bug 1 (Wave 1 error):</strong> <code>scoreDouble % 3</code> used <code>%</code> on a <code>double</code>. Fixed to <code>scoreSum % 3</code> and deleted the now-unused <code>double scoreDouble = scoreSum;</code> line so <code>-Wall</code> stays at 0 warnings.</li>
<li><strong>Bug 2 (Wave 1 error/warning):</strong> <code>18 &lt;= tempC &lt;= 28</code> chained comparisons left-to-right, always returning <code>1</code>. Fixed to <code>18 &lt;= tempC &amp;&amp; tempC &lt;= 28</code>.</li>
<li><strong>Bug 3 (Wave 1 warning):</strong> <code>flags &amp; 4 == 4</code> evaluated <code>4 == 4</code> first (<code>flags &amp; 1</code>). Fixed to <code>(flags &amp; 4) == 4</code>.</li>
<li><strong>Bug 4 (Wave 2 silent diff):</strong> <code>flags &amp; tempOk</code> used bitwise <code>&amp;</code> so <code>4 &amp; 1</code> gave <code>0</code>. Fixed to <code>flags &amp;&amp; tempOk</code>.</li>
<li><strong>Bug 5 (Wave 2 silent diff):</strong> <code>(double)(scoreSum / quizCount)</code> cast too late after integer division dropped <code>.50</code>. Fixed to <code>(double)scoreSum / quizCount</code>.</li>
<li><strong>Bug 6 (Wave 1 warning):</strong> <code>netScore =- penalty;</code> assigned <code>-penalty</code> instead of subtracting. Fixed to <code>netScore -= penalty;</code>.</li>
</ul>
<pre><code class="language-c">/*
 * Lab chuong 3 - Loi giai Nhiem vu 5 (q5.c): Phieu xet duyet muon kit IoT (da sua du 6 loi)
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q5 q5.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int scoreSum = 0;
    int quizCount = 1;
    int tempC = 0;
    int flags = 0;
    int penalty = 0;

    if (scanf("%d %d %d %d %d", &amp;scoreSum, &amp;quizCount, &amp;tempC, &amp;flags, &amp;penalty) != 5) {
        return 1;
    }

    int deskGroup = scoreSum % 3;
    double avg = (double)scoreSum / quizCount;
    int tempOk = (18 &lt;= tempC &amp;&amp; tempC &lt;= 28);
    int sensorReady = ((flags &amp; 4) == 4);
    int activeAndSafe = (flags &amp;&amp; tempOk);

    int netScore = scoreSum;
    netScore -= penalty;

    printf("Desk group: %d | Avg: %.2f | Net: %d&#92;n", deskGroup, avg, netScore);
    printf("Temp ok: %d | Sensor ready: %d&#92;n", tempOk, sensorReady);
    printf("Active &amp; safe: %d&#92;n", activeAndSafe);

    return 0;
}</code></pre>

<p><strong>Full grader run on the reference solution</strong> (measured on authoring machine: macOS arm64, Apple clang 21.0.0):</p>
<pre><code class="language-bash">bash cham.sh</code></pre>
<div class="out">=== q1 (q1.c) ===
  [DAT]  q1-1
  [DAT]  q1-2
  [DAT]  q1-3
=== q2 (q2.c) ===
  [DAT]  q2-1
  [DAT]  q2-2
  [DAT]  q2-3
=== q3 (q3.c) ===
  [DAT]  q3-1
  [DAT]  q3-2
  [DAT]  q3-3
=== q4 (q4.c) ===
  [DAT]  q4-1
  [DAT]  q4-2
  [DAT]  q4-3
=== q5 (q5.c) ===
  [DAT]  q5-1
  [DAT]  q5-2
----------------------------------------
KET QUA: 14/14 test DAT</div>
<p><strong>Why these design choices:</strong> Every variable is initialised at declaration, every <code>scanf</code> checks its return count, every bitwise operation uses <code>unsigned int</code> with explicit parentheses, every cast occurs before lossy division, and every side-effect operator (<code>++</code>) stands in its own statement — zero warnings and zero UB across clang, Linux GCC, and Windows MinGW.</p>
</details>

<h3>🚀 Extra challenge</h3>
<p>Passed 14/14? Push deeper without leaving Chapter 3 (still no loops needed):</p>
<ol>
<li><strong>Pack RGB colour channels into one 24-bit integer and unpack them back:</strong> Write a small program <code>rgb_pack.c</code> that reads three integers <code>r</code>, <code>g</code>, <code>b</code> (each in <code>0..255</code>), packs them into <code>unsigned int rgb = ((unsigned int)r &lt;&lt; 16) | ((unsigned int)g &lt;&lt; 8) | (unsigned int)b;</code>, prints <code>rgb</code> as <code>#%06X</code>, and then unpacks <code>r2 = (rgb &gt;&gt; 16) &amp; 0xFFU</code>, <code>g2 = (rgb &gt;&gt; 8) &amp; 0xFFU</code>, <code>b2 = rgb &amp; 0xFFU</code>. <em>Done when:</em> input <code>255 128 16</code> prints <code>#FF8010</code> and unpacks back to <code>255 128 16</code> with 0 warnings.</li>
<li><strong>Round negative numbers symmetrically without <code>&lt;math.h&gt;</code>:</strong> Notice that <code>(int)(x + 0.5)</code> works for <code>x &gt;= 0</code>, but for <code>x = -3.7</code> it gives <code>(int)(-3.2) = -3</code> instead of <code>-4</code>! Using only Chapter 3 relational expressions (or the ternary operator <code>?:</code> mentioned on slide 60), write an expression that adds <code>+0.5</code> when <code>x &gt;= 0</code> and <code>-0.5</code> when <code>x &lt; 0</code>. <em>Done when:</em> your test program prints <code>3.7 -&gt; 4</code>, <code>3.4 -&gt; 3</code>, <code>-3.7 -&gt; -4</code>, and <code>-3.4 -&gt; -3</code>.</li>
<li><strong>Inspect mixed-type expression promotion with <code>sizeof</code>:</strong> Write a 12-line probe replicating slide 58's expression <code>3*n + 620*t - 3*x</code> (with <code>int n = 3; long t = 123; double x = 5.3;</code>) and print <code>(int)sizeof(...)</code> of each sub-expression (<code>3*n</code>, <code>620*t</code>, <code>3*n + 620*t</code>, and the whole expression) alongside its final value <code>76253.10</code>. <em>Done when:</em> you see the intermediate sizes climb step-by-step from <code>sizeof(int)</code> to <code>sizeof(long)</code> to <code>sizeof(double)</code> (8 bytes) on your machine.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p><strong>Where this shows up on the job:</strong> Chapter 3 operators are not just exam trivia — they sit right inside production code across C, Java, and Node.js/TypeScript. On <strong>cuongthai.com</strong>, the AI gateway and rate-limiter evaluate short-circuit guard expressions before dividing usage totals or reading optional fields, and the 18/08/2026 production outage proved the exact lesson of Task 5: a green build with zero errors still fails in production unless automated checks verify real output behaviour. In embedded/IoT firmware (and Linux system programming), hardware control registers and file permission flags (<code>O_RDWR | O_CREAT</code>, <code>chmod 0755</code>) are manipulated every day with the exact <code>|=</code>, <code>&amp;= ~</code>, <code>^=</code>, and <code>(flags &amp; MASK) != 0</code> idioms you built in <code>q4.c</code>.</p>
<p><strong>3 common fresher interview questions (with crisp answers):</strong></p>
<ol>
<li><strong>"What is the difference between <code>&amp;</code> and <code>&amp;&amp;</code> in C?"</strong>
  <br><em>Sample answer:</em> <code>&amp;</code> is bitwise AND — it evaluates both operands and combines them bit-by-bit (<code>2 &amp; 1 == 0</code>), has no short-circuiting, and has lower precedence than <code>==</code>. <code>&amp;&amp;</code> is logical AND — it treats zero as false and any non-zero as true, returns <code>1</code> or <code>0</code> (<code>2 &amp;&amp; 1 == 1</code>), and short-circuits immediately if the left operand is <code>0</code>.</li>
<li><strong>"Why does <code>i = i++ + ++i;</code> have no valid answer in C, and what is the difference between <code>y = x++;</code> and <code>y = ++x;</code>?"</strong>
  <br><em>Sample answer:</em> In separate statements, <code>y = x++</code> returns the old value of <code>x</code> then increments <code>x</code>, whereas <code>y = ++x</code> increments <code>x</code> first then returns the new value. Modifying the same variable more than once in one expression without a sequence point (<code>i = i++ + ++i</code>) is undefined behaviour — the C standard allows any output, so production code must split modifications into separate statements.</li>
<li><strong>"Why is <code>(double)(a / b)</code> wrong when averaging two integers, and why does <code>if (n != 0 &amp;&amp; sum / n &gt;= 5)</code> avoid division by zero when <code>n == 0</code>?"</strong>
  <br><em>Sample answer:</em> Type promotion happens locally per operator: inside <code>(a / b)</code> both operands are <code>int</code>, so integer division already truncates the fractional part before <code>(double)</code> runs; you must cast an operand first: <code>(double)a / b</code>. In <code>n != 0 &amp;&amp; sum / n &gt;= 5</code>, <code>&amp;&amp;</code> short-circuits when the left side is false (<code>0</code>), so <code>sum / n</code> is never evaluated when <code>n == 0</code>.</li>
</ol>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Expression &amp; ALU</span><span class="v">A valid combination of constants, variables, operators, and functions yielding one value; executed by the CPU's Arithmetic Logic Unit.</span></div>
<div class="kv"><span class="k">Implicit type promotion</span><span class="v">Automatic local widening of the lower-ranked operand along <code>char → int → long → float → double</code> before a binary operator executes.</span></div>
<div class="kv"><span class="k">Explicit type cast</span><span class="v">Unary operator <code>(type)operand</code> that temporarily converts a value for that operation without modifying the original variable.</span></div>
<div class="kv"><span class="k">Truncation vs. Rounding</span><span class="v">Converting <code>double</code> to <code>int</code> drops decimals toward zero (<code>3.99 → 3</code>, <code>-3.99 → -3</code>); rounding non-negative numbers requires <code>(int)(x + 0.5)</code>.</span></div>
<div class="kv"><span class="k">Short-circuit evaluation</span><span class="v"><code>&amp;&amp;</code> stops when the left side is <code>0</code>; <code>||</code> stops when the left side is non-zero — skipping the right side and protecting against <code>/ 0</code>.</span></div>
<div class="kv"><span class="k">Bitmask &amp; Bitwise operators</span><span class="v">Operating bit-by-bit (<code>&amp; | ^ ~ &lt;&lt; &gt;&gt;</code>) on an <code>unsigned</code> integer to test, set, clear, or toggle packed hardware/status flags.</span></div>
<div class="kv"><span class="k">Precedence &amp; Associativity</span><span class="v">Precedence decides which operator binds first; associativity breaks ties (<code>* / %</code> and relational go left-to-right; unary and assignment go right-to-left).</span></div>
<div class="kv"><span class="k">Compound assignment &amp; lvalue</span><span class="v">Shorthand operators (<code>+= -= *= /= %= &amp;= |= ^= &lt;&lt;= &gt;&gt;=</code>) that require an assignable variable (lvalue) on the left.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Evaluate every C expression with two questions in order: <strong>which operator binds first?</strong> (precedence &amp; associativity) and <strong>what type is each operand at that step?</strong> (local promotion &amp; casting).</li>
<li>Cast <em>before</em> integer division (<code>(double)a / b</code>), keep <code>%</code> strictly for integers, remember C99/C11 negative division truncates toward zero, and never modify the same variable twice in one expression.</li>
<li>Use relational and logical operators cleanly: avoid chained <code>a &lt;= x &lt;= b</code>, normalise truthy flags with <code>!!x</code>, and always put division-by-zero guards on the left of <code>&amp;&amp;</code>.</li>
<li>Use <code>unsigned int</code> for bitmasks and shifts, and ALWAYS wrap bitwise tests in parentheses (<code>(flags &amp; MASK) == MASK</code>) because <code>&amp;</code> sits below <code>==</code>.</li>
<li>Next step: lock in Chapter 3 with <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-3-quiz">Quiz Chapter 3</a>, then move on to <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-1-re-nhanh">Chapter 4 — Control structures</a>. To explore ALU circuits, embedded registers, or systematic debugging later, check out <a href="/courses/computer-organization-and-architecture">Computer Organization &amp; Architecture (CEA)</a>, <a href="/courses/nhung-iot-chuyen-sau">Electronics, Embedded Programming &amp; IoT</a>, and <a href="/courses/debug-co-phuong-phap">Debugging Methodically</a>.</li>
</ul>
<a class="link-card codelab" href="/code-lab/c?ref=%2Fcourses%2Fprogramming-fundamentals%2Flearn&amp;reflabel=PRF192%20%E2%80%94%20C%C6%A1%20s%E1%BB%9F%20l%E1%BA%ADp%20tr%C3%ACnh" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Practice in browser: Code Lab C (PRF192)</span><span class="lc-sub">Drill more C expression and operator exercises directly in the browser grader whenever you want quick PE practice.</span></span>
</a>
<a class="link-card" href="https://en.cppreference.com/w/c" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">cppreference — C Language Reference</span><span class="lc-sub">Authoritative C11 reference for operator precedence, integer promotions, usual arithmetic conversions, and bitwise semantics.</span></span>
</a>
<a class="link-card" href="https://en.cppreference.com/w/c/io/fscanf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">cppreference — scanf / fscanf Format Specifiers</span><span class="lc-sub">Verify %d, %u, %lf, and return-value checks when reading mixed numeric inputs in PE tasks.</span></span>
</a>
<a class="link-card" href="https://gcc.gnu.org/onlinedocs/gcc/Warning-Options.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GCC Documentation — Warning Options (-Wall -Wextra)</span><span class="lc-sub">Reference for -Wparentheses and related flags that catch precedence bugs like flags &amp; 4 == 4 before you submit.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Lab thực hành · Biểu thức, toán tử, bitmask &amp; thứ tự ưu tiên (Luyện PE)</span>
<h2>Đọc mọi biểu thức như ALU: buổi luyện PE Chương 3 trên LabFlow</h2>
<p class="lead">Gần như mọi đáp án sai âm thầm trong Chương 3 đều bắt nguồn từ việc bỏ qua hai câu hỏi trước khi gõ biểu thức: <strong>toán tử nào kết hợp trước</strong> (thứ tự ưu tiên và tính kết hợp), và <strong>mỗi toán hạng mang kiểu gì ngay tại bước đó</strong> (nâng cấp kiểu và ép kiểu). Trong buổi lab kiểu đề thi thực hành PE (Practical Exam — thi thực hành chấm máy) này, bạn sẽ tự tay viết 4 tiện ích dòng lệnh cho LabFlow phủ trọn số học số nguyên âm, ép kiểu &amp; gán rút gọn, cổng kiểm duyệt logic đoản mạch không cần <code>if</code>, và thanh ghi cờ bit 8-bit điều khiển thiết bị IoT; chạy phòng thí nghiệm biểu thức sống ngay trên máy mình; và giải cứu tệp <code>q5.c</code> của đồng đội đang dính 6 lỗi kinh điển Chương 3 — trong đó có 2 lỗi im lặng biên dịch 0 cảnh báo.</p>

<h3>🎬 Bối cảnh</h3>
<p>Ở <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-1">Lab 1</a> bạn đã nắm dây chuyền biên dịch 4 bước của C, còn ở <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-2">Lab 2</a> bạn đã làm chủ kiểu dữ liệu, bảng mã ASCII và nhập/xuất định dạng <code>scanf</code>/<code>printf</code>. Sang tuần 3, hệ thống <strong>LabFlow</strong> (đặt phòng lab và mượn thiết bị IoT tại FPTU) cần các phép tính nghiệp vụ thật: tách thời lượng mượn thành giờ/phút/giây, xử lý độ lệch nhiệt độ âm, làm tròn điểm hiệu suất, xét duyệt điều kiện mượn kit an toàn kể cả khi sinh viên mới chưa hoàn thành buổi lab nào (tránh chia cho 0), và bật/tắt/lật từng bit trong thanh ghi phần cứng 8-bit của phòng lab. Song song đó, bài <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-final-exam-pe">PE — Thi thực hành PRF192</a> (85 phút, 30% cột điểm quá trình, CLO2–CLO8) chấm trực tiếp <strong>CLO2</strong> (biểu thức, ép kiểu, toán tử, định dạng xuất chính xác bằng máy chấm). Gấp hơn nữa: đồng đội vừa gửi tệp <code>q5.c</code> xét duyệt mượn kit — vừa biên dịch đã đỏ lòm lỗi, mà kể cả sau khi sửa hết cảnh báo trình biên dịch, kết quả in ra vẫn sai.</p>
<p>Trước khi gõ mã, hãy chắc chắn bạn đã xem hết cả 3 bài nền của Chương 3: <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-3-0-slides-bieu-thuc-toan-tu">3.0 — Slide bài giảng: Biểu thức, toán tử, trộn kiểu &amp; thứ tự ưu tiên (slide 45–62)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-3-1-toan-tu">3.1 — Các nhóm toán tử</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-3-2-uu-tien">3.2 — Ép kiểu &amp; thứ tự ưu tiên</a>. Lưu ý: rẽ nhánh đầy đủ (<code>if/else if/switch</code>) và vòng lặp sẽ học kỹ ở <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-1-re-nhanh">Chương 4</a> — ở lab này bạn sẽ giải trọn nghiệp vụ chỉ bằng biểu thức Chương 3! Thời lượng dự kiến: <strong>70–90 phút</strong>.</p>

<div class="callout ok"><p><strong>Liên tưởng đời thường trước khi chạm bàn phím:</strong></p>
<ul>
<li><strong>ALU (Arithmetic Logic Unit — khối số học và logic) trong CPU (Chiếc máy tính bỏ túi khó tính):</strong> Mạch phần cứng ALU chỉ làm đúng 3 họ phép toán (số học, quan hệ, logic), và mỗi mạch chỉ nhận hai toán hạng <em>cùng kiểu</em>. Khi bạn trộn <code>int</code> với <code>double</code>, trình biên dịch chèn một lệnh chuyển đổi leo cầu thang (<code>char → int → long → float → double</code>) cho từng toán tử một.</li>
<li><strong>Đoản mạch (short-circuit) của <code>&amp;&amp;</code> / <code>||</code> (Hai lớp cửa an ninh nối tiếp):</strong> Trong <code>completedLabs != 0 &amp;&amp; (double)totalPoints / completedLabs &gt;= 7.5</code>, nếu cửa ngoài (<code>completedLabs != 0</code>) đã khoá (bằng <code>0</code>), bảo vệ dừng ngay lập tức — không bao giờ mở cửa trong để bước vào hố chia cho 0.</li>
<li><strong>Vị trí ép kiểu tường minh (Rót nước qua phễu lọc):</strong> <code>(double)sum / count</code> nâng <code>sum</code> sang số thực <em>trước</em> khi chia nên giữ nguyên phần thập phân. Còn <code>(double)(sum / count)</code> đổ bỏ phần lẻ trước (chia nguyên) rồi mới rót cái số nguyên cụt đuôi sang bình to hơn — dữ liệu đã đổ đi thì không phép ép kiểu nào lấy lại được.</li>
<li><strong>Thanh ghi cờ bit — Bitmask (Bảng 8 công tắc đèn trên tường phòng lab):</strong> Gói trạng thái thiết bị vào một số <code>unsigned int</code> giúp <code>flags | MASK</code> bật một công tắc, <code>flags &amp; ~MASK</code> gạt tắt nó, <code>flags ^ MASK</code> đảo trạng thái (đang tắt thành bật, đang bật thành tắt), còn <code>(flags &amp; MASK) != 0</code> liếc xem công tắc đó có đang bật không — hoàn toàn không đụng các công tắc bên cạnh.</li>
</ul></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiệm vụ 1 · q1.c</span><span class="lz-t">Số học &amp; <code>/</code> <code>%</code> số âm</span><span class="lz-d">Tách giây và mã thẻ 3 chữ số bằng <code>/</code> và <code>%</code>, kiểm chứng quy tắc cắt về 0 của C99/C11.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2 · q2.c</span><span class="lz-t">Ép kiểu, làm tròn &amp; <code>++</code></span><span class="lz-d">Ép kiểu trước khi chia, so cắt cụt với <code>(int)(x + 0.5)</code>, chuỗi gán phải→trái và tách riêng <code>b++</code> với <code>++b</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 3 · q3.c</span><span class="lz-t">Cổng logic &amp; đoản mạch</span><span class="lz-d">Tính cờ 0/1 không cần <code>if</code>, chuẩn hoá <code>!!x</code>, chặn chia cho 0 bằng đoản mạch và cộng tiêu chí với <code>+=</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 4 · q4.c + probe</span><span class="lz-t">Bitmask 8-bit &amp; thí nghiệm</span><span class="lz-d">Điều khiển 4 thiết bị IoT bằng <code>&amp; | ^ ~ &lt;&lt; &gt;&gt;</code>, rồi tự đo đoản mạch, <code>&amp;</code> vs <code>&amp;&amp;</code> và nâng kiểu trong <code>expr_probe.c</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 5 · q5.c</span><span class="lz-t">Sự cố: 6 lỗi Chương 3</span><span class="lz-d">Chẩn đoán lỗi biên dịch, cảnh báo <code>-Wall -Wextra</code> và 2 lỗi im lặng (<code>&amp;</code> vs <code>&amp;&amp;</code>, ép kiểu quá muộn) bằng <code>diff</code>.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Ngoặc &amp; Một ngôi</span><span class="lz-v"><code>( )</code> luôn thắng trước; các toán tử một ngôi <code>!</code>, <code>~</code>, <code>++</code>, <code>--</code>, <code>(kiểu)</code>, <code>+</code>/<code>-</code> một ngôi kết hợp chặt từ phải sang trái.</span></div>
<div class="lz-layer"><span class="lz-k">2. Số học &amp; Dịch bit</span><span class="lz-v"><code>* / %</code> chạy trái→phải trước <code>+ -</code> hai ngôi, tiếp theo là dịch bit <code>&lt;&lt; &gt;&gt;</code>. Mỗi phép toán hai ngôi nâng kiểu cục bộ cho toán hạng thấp hơn.</span></div>
<div class="lz-layer"><span class="lz-k">3. Quan hệ &amp; Bằng/Khác</span><span class="lz-v"><code>&lt; &lt;= &gt; &gt;=</code> rồi <code>== !=</code> (trái→phải), trả về <code>int</code> <code>1</code> hoặc <code>0</code>. Nối chuỗi <code>a &lt;= x &lt;= b</code> KHÔNG mang nghĩa đoạn toán học!</span></div>
<div class="lz-layer"><span class="lz-k">4. Toán tử bit <code>&amp;</code> <code>^</code> <code>|</code></span><span class="lz-v">Nằm <strong>dưới</strong> <code>==</code>/<code>!=</code> trong C! Luôn viết <code>(flags &amp; MASK) == MASK</code>, nếu thiếu ngoặc C hiểu thành <code>flags &amp; (MASK == MASK)</code>.</span></div>
<div class="lz-layer"><span class="lz-k">5. Logic &amp; Phép gán</span><span class="lz-v"><code>&amp;&amp;</code> chặt hơn <code>||</code> (cả hai đều đoản mạch); gán <code>= += -= *= /= %= &amp;= |= ^= &lt;&lt;= &gt;&gt;=</code> chạy cuối cùng, phải→trái, và âm thầm cắt bớt nếu vế trái kiểu thấp hơn.</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Hoàn thành lab này, bạn có thể tự tin tick đủ 5 kỹ năng cốt lõi Chương 3:</p>
<ul>
<li>Tôi tách được thời gian, tách chữ số bằng <code>/</code> và <code>%</code>, tính tay đúng chia/lấy dư số âm theo chuẩn C99/C11 và giải thích được vì sao <code>%</code> bị cấm trên <code>float</code>/<code>double</code>.</li>
<li>Tôi áp dụng đúng quy tắc nâng kiểu cục bộ từng bước, đặt phép ép kiểu tường minh <code>(double)</code> trước phép chia, phân biệt cắt cụt <code>(int)x</code> với làm tròn <code>(int)(x + 0.5)</code>, dùng chuỗi gán/gán rút gọn và tách <code>b++</code>/<code>++b</code> sạch không UB.</li>
<li>Tôi viết được biểu thức quan hệ và logic trả về <code>0</code>/<code>1</code>, chuẩn hoá mọi số khác 0 thành <code>1</code> bằng <code>!!x</code>, tránh bẫy nối chuỗi so sánh, và đặt chốt chống chia cho 0 ở bên trái <code>&amp;&amp;</code>.</li>
<li>Tôi bật, tắt, lật, kiểm tra cờ và dịch bit trên thanh ghi <code>unsigned int</code> bằng <code>&amp;</code>, <code>|</code>, <code>^</code>, <code>~</code>, <code>&lt;&lt;</code>, <code>&gt;&gt;</code> kèm ngoặc tròn đúng chỗ.</li>
<li>Tôi chẩn đoán và sửa được một tệp C hỏng qua đủ hai lớp kiểm: cảnh báo trình biên dịch (<code>-Wall -Wextra</code>) và máy chấm <code>diff</code> (<code>cham.sh</code>) để tóm gọn các lỗi im lặng.</li>
</ul>
<div class="callout ok"><p><strong>Đạt khi (cả lab):</strong></p><ul>
<li>Cả 5 bài <code>q1.c</code>–<code>q5.c</code> và <code>expr_probe.c</code> biên dịch sạch với <code>gcc -std=c11 -Wall -Wextra</code> cho <strong>0 lỗi và 0 cảnh báo</strong>.</li>
<li>Chạy <code>bash cham.sh</code> đạt <strong>14/14 test</strong> (<code>KET QUA: 14/14 test DAT</code>).</li>
<li>Bạn đã bổ sung hai dòng <code>[6]</code> và <code>[7]</code> vào <code>expr_probe.c</code>, chạy <code>./expr_probe</code> và kiểm chứng đủ 7 dòng đo thật trên máy mình.</li>
<li>Bạn đã chẩn đoán và sửa đủ 6 lỗi Chương 3 trong <code>q5.c</code> qua cả Đợt 1 (lỗi/cảnh báo biên dịch) và Đợt 2 (2 lỗi im lặng lộ ra qua <code>diff</code>).</li>
</ul></div>

<h3>🧰 Chuẩn bị</h3>
<p>Bạn cần trình biên dịch C11: <strong>Dev-C++</strong> (MinGW/TDM-GCC) hoặc <strong>VS Code + MinGW-w64</strong> trên Windows, Xcode Command Line Tools (<code>gcc</code>/<code>clang</code>) trên macOS, hoặc GCC trên Linux. Nếu máy chưa cài, làm theo <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-0-5-cai-dat-moi-truong">Bài 0.5 — Cài đặt &amp; sử dụng DevC++ / VS Code</a> trước và kiểm tra <code>gcc --version</code>.</p>
<p class="note-ct">Mọi đoạn mã, thông báo lỗi biên dịch, kết quả thí nghiệm và output máy chấm trong bài đều đã chạy thật trên máy soạn (<strong>macOS arm64, Apple clang 21.0.0</strong>, nơi lệnh <code>gcc</code> thực chất gọi clang). Trên Windows dùng <strong>GCC/MinGW (Dev-C++)</strong> hoặc Linux GCC, câu chữ cảnh báo sẽ khác và một số cảnh báo của clang (ví dụ nâng lỗi <code>18 &lt;= tempC &lt;= 28</code> thành error, hoặc cảnh báo <code>=-</code>) có thể hiện khác hoặc không hiện — nếu không thấy trên GCC, hãy đọc soát từng biểu thức bằng mắt và dùng <code>cham.sh</code> để bắt lỗi. Ngoài ra, dịch phải số nguyên có dấu âm (<code>(-1) &gt;&gt; 1</code> ở dòng <code>[5]</code> của <code>expr_probe.c</code>) được chuẩn C xếp là <em>implementation-defined</em> (phụ thuộc trình biên dịch; clang và GCC đều dịch số học giữ bit dấu nên cho <code>-1</code> — đó là lý do mã bitmask thực chiến ở <code>q4.c</code> luôn dùng <code>unsigned int</code>). Khi chuyển hướng dữ liệu vào (<code>./q1 &lt; tests/q1-1.in</code>), các số trong tệp sẽ không in lại lên màn hình; khi bạn tự gõ tay trên bàn phím, màn hình sẽ hiện cả chữ bạn gõ lẫn output.</p>

<p><strong>Bước 1 — Dựng trọn bộ khởi đầu ngay trong terminal</strong> (Terminal macOS/Linux, hoặc <strong>Git Bash</strong> trên Windows). Chép và chạy đúng một khối lệnh bên dưới — nó tạo thư mục <code>prf192-lab-3/</code> chứa đủ toàn bộ tệp khởi đầu (<code>q1.c</code>–<code>q5.c</code>, <code>expr_probe.c</code>), máy chấm nhỏ kiểu PE (<code>cham.sh</code>) và đủ 14 cặp test (<code>tests/*.in</code> và <code>tests/*.ans</code>):</p>
<pre><code class="language-bash">mkdir -p prf192-lab-3/tests &amp;&amp; cd prf192-lab-3
cat &gt; cham.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
# May cham nho kieu PE cho Lab chuong 3 (chay tren macOS / Linux / Git Bash Windows)
# Cach dung:
#   bash cham.sh        -&gt; cham tat ca q1..q5
#   bash cham.sh q1     -&gt; cham rieng q1

set -u

CC="&#36;{CC:-gcc}"
if [ "$#" -gt 0 ]; then
    TARGETS=("$@")
else
    TARGETS=(q1 q2 q3 q4 q5)
fi

PASS=0
TOTAL=0

for q in "&#36;{TARGETS[@]}"; do
    echo "=== $q ($q.c) ==="
    if [ ! -f "$q.c" ]; then
        echo "  [LOI] Khong tim thay tep $q.c"
        continue
    fi

    WARN_FILE=".&#36;{q}.warn.tmp"
    if ! "$CC" -std=c11 -Wall -Wextra -o "$q" "$q.c" 2&gt;"$WARN_FILE"; then
        echo "  [LOI BIEN DICH / LIEN KET]"
        cat "$WARN_FILE"
        rm -f "$WARN_FILE"
        for in_file in "tests/&#36;{q}"-*.in; do
            [ -f "$in_file" ] || continue
            TOTAL=$((TOTAL + 1))
        done
        continue
    fi

    if [ -s "$WARN_FILE" ]; then
        echo "  [CANH BAO -Wall -Wextra]"
        cat "$WARN_FILE"
    fi
    rm -f "$WARN_FILE"

    for in_file in "tests/&#36;{q}"-*.in; do
        [ -f "$in_file" ] || continue
        base="&#36;{in_file%.in}"
        ans_file="&#36;{base}.ans"
        name="$(basename "$base")"
        TOTAL=$((TOTAL + 1))

        out_tmp=".&#36;{name}.out.tmp"
        ans_tmp=".&#36;{name}.ans.tmp"
        diff_tmp=".&#36;{name}.diff.tmp"

        if command -v timeout &gt;/dev/null 2&gt;&amp;1; then
            timeout 5 "./$q" &lt; "$in_file" | tr -d '&#92;r' &gt; "$out_tmp"
            rc=&#36;{PIPESTATUS[0]}
        else
            "./$q" &lt; "$in_file" | tr -d '&#92;r' &gt; "$out_tmp"
            rc=&#36;{PIPESTATUS[0]}
        fi

        tr -d '&#92;r' &lt; "$ans_file" &gt; "$ans_tmp"

        if [ "$rc" -eq 124 ]; then
            echo "  [TREO] $name (vuot 5 giay)"
        elif [ "$rc" -ne 0 ]; then
            echo "  [SAI MA THOAT] $name (exit code = $rc, can return 0)"
        elif diff -u "$ans_tmp" "$out_tmp" &gt; "$diff_tmp"; then
            echo "  [DAT]  $name"
            PASS=$((PASS + 1))
        else
            echo "  [SAI]  $name"
            sed 's/^/         /' "$diff_tmp"
        fi

        rm -f "$out_tmp" "$ans_tmp" "$diff_tmp"
    done
done

echo "----------------------------------------"
echo "KET QUA: $PASS/$TOTAL test DAT"
if [ "$PASS" -eq "$TOTAL" ] &amp;&amp; [ "$TOTAL" -gt 0 ]; then
    exit 0
else
    exit 1
fi
EOF
cat &gt; q1.c &lt;&lt;'EOF'
/*
 * Lab chuong 3 - Nhiem vu 1 (q1.c): Bo chia ca &amp; tach ma the LabFlow
 * Luyen: toan tu so hoc /, %, tach gio/phut/giay, tach chu so, chia so am theo C99/C11
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q1 q1.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int totalSeconds = 0;
    int tagCode = 100;
    int tempDelta = 0;
    int step = 1;

    if (scanf("%d %d %d %d", &amp;totalSeconds, &amp;tagCode, &amp;tempDelta, &amp;step) != 4) {
        return 1;
    }

    /*
     * TODO:
     * 1. Tach totalSeconds thanh hours, minutes, seconds bang / va %
     *    (1 gio = 3600 giay, 1 phut = 60 giay).
     * 2. Tach tagCode (so nguyen 3 chu so 100..999) thanh d1 (tram), d2 (chuc), d3 (don vi),
     *    roi tinh checksum = (d1 + d2 + d3) % 10.
     * 3. Tinh thuong q = tempDelta / step, so du r = tempDelta % step,
     *    va kiem tra dang thuc identityOk = (tempDelta == q * step + r).
     * 4. In dung 3 dong (moi dong ket thuc bang '&#92;n'):
     *    Duration: &lt;hours&gt;h &lt;minutes&gt;m &lt;seconds&gt;s
     *    Tag digits: &lt;d1&gt;-&lt;d2&gt;-&lt;d3&gt; | Checksum: &lt;checksum&gt;
     *    Delta div: q=&lt;q&gt; r=&lt;r&gt; | Identity: &lt;identityOk&gt;
     */

    (void)totalSeconds;
    (void)tagCode;
    (void)tempDelta;
    (void)step;
    return 0;
}
EOF
cat &gt; q2.c &lt;&lt;'EOF'
/*
 * Lab chuong 3 - Nhiem vu 2 (q2.c): Tron kieu, ep kieu, gan rut gon &amp; ++ prefix/postfix
 * Luyen: (double) truoc khi chia, cat cut vs lam tron (int)(x + 0.5),
 *        chuoi gan phai-&gt;trai, += *= %=, b++ vs ++b (khong UB)
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q2 q2.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int usedSlots = 0;
    int totalSlots = 1;
    double rawScore = 0.0;
    int basePoints = 0;
    int bonusStep = 0;

    if (scanf("%d %d %lf %d %d", &amp;usedSlots, &amp;totalSlots, &amp;rawScore, &amp;basePoints, &amp;bonusStep) != 5) {
        return 1;
    }

    /*
     * TODO:
     * 1. Tinh ti le su dung phong lab utilPct = (double)usedSlots / totalSlots * 100.0
     *    (chu y dat (double) TRUOC phep chia!).
     * 2. Tinh truncScore = (int)rawScore va roundScore = (int)(rawScore + 0.5).
     * 3. Khai bao int a, b; va gan dong thoi bang chuoi gan phai-&gt;trai: a = b = basePoints;
     * 4. Cap nhat a lan luot bang toan tu gan rut gon:
     *    a += bonusStep;  -&gt;  a *= 2;  -&gt;  a %= 100;
     * 5. Tren bien b, tach rieng 2 cau lenh (TUYET DOI khong gop trong cung 1 printf):
     *    int snapPost = b++;
     *    int snapPre = ++b;
     * 6. In dung 4 dong:
     *    Utilization: &lt;utilPct %.2f&gt;%
     *    Score: trunc=&lt;truncScore&gt; round=&lt;roundScore&gt;
     *    Compound result: &lt;a&gt;
     *    Counter: post=&lt;snapPost&gt; pre=&lt;snapPre&gt; final=&lt;b&gt;
     */

    (void)usedSlots;
    (void)totalSlots;
    (void)rawScore;
    (void)basePoints;
    (void)bonusStep;
    return 0;
}
EOF
cat &gt; q3.c &lt;&lt;'EOF'
/*
 * Lab chuong 3 - Nhiem vu 3 (q3.c): Cong kiem duyet LabFlow bang bieu thuc quan he &amp; logic
 * Luyen: &lt; &lt;= &gt;= == !=, &amp;&amp; || !, chuan hoa !!x, doan mach (short-circuit) chong chia cho 0,
 *        cong bieu thuc 0/1 khong can dung if
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q3 q3.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int tempC = 0;
    int studentTier = 1;
    int hasWarning = 0;
    int completedLabs = 0;
    int totalPoints = 0;

    if (scanf("%d %d %d %d %d", &amp;tempC, &amp;studentTier, &amp;hasWarning, &amp;completedLabs, &amp;totalPoints) != 5) {
        return 1;
    }

    /*
     * TODO (KHONG dung if/else cho logic nghiep vu - chi dung bieu thuc quan he &amp; logic):
     * 1. tempSafe: 1 neu tempC nam trong doan [18, 28], nguoc lai 0.
     *    (KHONG viet 18 &lt;= tempC &lt;= 28!)
     * 2. cleanRecord: 1 neu hasWarning == 0 (dung !hasWarning).
     *    hasAlert: chuan hoa hasWarning ve dung 0 hoac 1 (dung !!hasWarning).
     * 3. avgOk: 1 neu completedLabs != 0 VA diem trung binh &gt;= 7.5.
     *    (PHAI dat completedLabs != 0 ben TRAI &amp;&amp; de doan mach chan chia cho 0!)
     * 4. checksPassed: dem so tieu chi dat trong 3 tieu chi (tempSafe, cleanRecord, avgOk)
     *    bang phep cong/gan rut gon +=.
     * 5. eligible: 1 neu tempSafe &amp;&amp; cleanRecord &amp;&amp; (studentTier &gt;= 2 || avgOk).
     * 6. In dung 3 dong:
     *    Temp safe: &lt;tempSafe&gt; | Alert flag: &lt;hasAlert&gt; | Avg ok: &lt;avgOk&gt;
     *    Checks passed: &lt;checksPassed&gt;/3
     *    Eligible: &lt;eligible&gt;
     */

    (void)tempC;
    (void)studentTier;
    (void)hasWarning;
    (void)completedLabs;
    (void)totalPoints;
    return 0;
}
EOF
cat &gt; q4.c &lt;&lt;'EOF'
/*
 * Lab chuong 3 - Nhiem vu 4A (q4.c): Thanh ghi bitmask 8-bit dieu khien phong lab LabFlow
 * Luyen: &amp; | ^ ~ &lt;&lt; &gt;&gt;, |= &amp;= ^= voi unsigned int, uu tien ngoac quanh (flags &amp; MASK),
 *        ~n == -n - 1 (bu 2)
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q4 q4.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    const unsigned int MASK_LIGHT = (1U &lt;&lt; 0); /* bit 0 = 1 */
    const unsigned int MASK_FAN   = (1U &lt;&lt; 1); /* bit 1 = 2 */
    const unsigned int MASK_LOCK  = (1U &lt;&lt; 2); /* bit 2 = 4 */
    const unsigned int MASK_ALARM = (1U &lt;&lt; 3); /* bit 3 = 8 */

    unsigned int flags = 0U;
    unsigned int packetVal = 0U;
    unsigned int shiftK = 0U;

    if (scanf("%u %u %u", &amp;flags, &amp;packetVal, &amp;shiftK) != 3) {
        return 1;
    }

    /*
     * TODO (flags nhap vao nam trong 0..15, chi dung 4 bit thap, khong can kiem tra mien):
     * 1. Kiem tra trang thai truoc khi doi:
     *    lightBefore = ((flags &amp; MASK_LIGHT) != 0U)
     *    lockBefore  = ((flags &amp; MASK_LOCK) != 0U)
     *    (Chu y: PHAI co ngoac quanh flags &amp; MASK vi &amp; uu tien THAP hon !=)
     * 2. Cap nhat flags tuan tu theo 3 thao tac bitmask:
     *    - Bat quat (bit 1):    flags |= MASK_FAN;
     *    - Tat coi bao (bit 3): flags &amp;= ~MASK_ALARM;
     *    - Lat den (bit 0):     flags ^= MASK_LIGHT;
     * 3. Tinh dich trai/phai (khong sua packetVal):
     *    mulPow2 = packetVal &lt;&lt; shiftK;
     *    divPow2 = packetVal &gt;&gt; shiftK;
     * 4. Tinh dao bit bu 2: inverted = ~((int)flags);
     * 5. In dung 4 dong:
     *    Before: light=&lt;lightBefore&gt; lock=&lt;lockBefore&gt;
     *    After flags: &lt;flags %u&gt; (hex: 0x&lt;flags %02X&gt;)
     *    Shift k=&lt;shiftK&gt;: left=&lt;mulPow2&gt; right=&lt;divPow2&gt; (orig=&lt;packetVal&gt;)
     *    Bitwise NOT (~after): &lt;inverted&gt;
     */

    (void)MASK_LIGHT;
    (void)MASK_FAN;
    (void)MASK_LOCK;
    (void)MASK_ALARM;
    (void)flags;
    (void)packetVal;
    (void)shiftK;
    return 0;
}
EOF
cat &gt; q5.c &lt;&lt;'EOF'
/*
 * Lab chuong 3 - Nhiem vu 5 (q5.c): Phieu xet duyet muon kit IoT (ban hong cua dong doi)
 * Nhiem vu: chan doan va sua du 6 loi kinh dien Chuong 3 de bien dich 0 canh bao va dat 2/2 test.
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q5 q5.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int scoreSum = 0;
    int quizCount = 1;
    int tempC = 0;
    int flags = 0;
    int penalty = 0;

    if (scanf("%d %d %d %d %d", &amp;scoreSum, &amp;quizCount, &amp;tempC, &amp;flags, &amp;penalty) != 5) {
        return 1;
    }

    /* Tinh nhom ban tu so du scoreSum chia 3 (0, 1 hoac 2) */
    double scoreDouble = scoreSum;
    int deskGroup = scoreDouble % 3;

    /* Tinh diem trung binh chinh xac dang so thuc */
    double avg = (double)(scoreSum / quizCount);

    /* Kiem tra nhiet do phong lab nam trong doan [18, 28] */
    int tempOk = (18 &lt;= tempC &lt;= 28);

    /* Kiem tra bit 2 (gia tri 4) cua flags dang bat */
    int sensorReady = (flags &amp; 4 == 4);

    /* Kiem tra dong thoi flags khac 0 VA tempOk khac 0 (tra ve 1 hoac 0) */
    int activeAndSafe = (flags &amp; tempOk);

    /* Tru diem phat penalty khoi scoreSum */
    int netScore = scoreSum;
    netScore =- penalty;

    printf("Desk group: %d | Avg: %.2f | Net: %d&#92;n", deskGroup, avg, netScore);
    printf("Temp ok: %d | Sensor ready: %d&#92;n", tempOk, sensorReady);
    printf("Active &amp; safe: %d&#92;n", activeAndSafe);

    return 0;
}
EOF
cat &gt; expr_probe.c &lt;&lt;'EOF'
/*
 * Lab chuong 3 - Nhiem vu 4B (expr_probe.c): Phong thi nghiem bieu thuc song
 * Tu chay tren may ban de nhin tan mat: doan mach, &amp; vs &amp;&amp;, thu tu tron kieu,
 * integer promotion, thu hep kieu, va dich phai so am.
 * Bien dich: gcc -std=c11 -Wall -Wextra -o expr_probe expr_probe.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    /* 1. Doan mach (short-circuit): ve phai khong he chay */
    int zero = 0;
    int one = 1;
    int i = 0;
    int r1 = (zero &amp;&amp; ++i);
    int j = 0;
    int r2 = (one || ++j);
    printf("[1] Short-circuit: (0 &amp;&amp; ++i) -&gt; r1=%d, i=%d | (1 || ++j) -&gt; r2=%d, j=%d&#92;n",
           r1, i, r2, j);

    /* 2. Bitwise (&amp;, |) khac han Logic (&amp;&amp;, ||) */
    int a = 2, b = 1, p = 4, q = 2;
    printf("[2] Bit vs Logic: 2 &amp; 1 = %d vs 2 &amp;&amp; 1 = %d | 4 | 2 = %d vs 4 || 2 = %d&#92;n",
           a &amp; b, a &amp;&amp; b, p | q, p || q);

    /* 3. Thu tu tron kieu cuc bo theo tung toan tu */
    printf("[3] Mixed order: 1/2*3.0 = %.2f vs 3.0*1/2 = %.2f&#92;n",
           1 / 2 * 3.0, 3.0 * 1 / 2);

    /* 4. Integer promotion (char + short -&gt; int) &amp; cat bit khi thu hep int -&gt; unsigned char */
    char c1 = 100;
    short s1 = 200;
    unsigned char truncated = (unsigned char)321;
    printf("[4] Promotion &amp; narrow: sizeof(c1+s1)=%d, val=%d | (unsigned char)321=%u ('%c')&#92;n",
           (int)sizeof(c1 + s1), c1 + s1, (unsigned int)truncated, (char)truncated);

    /* 5. Chia so am cat ve 0 vs dich phai so am (implementation-defined tren C, clang/gcc giu dau) */
    int neg = -1;
    printf("[5] Negative shift vs div: (-1)/2 = %d | (-1)&gt;&gt;1 = %d&#92;n",
           neg / 2, neg &gt;&gt; 1);

    /*
     * TODO (Nhiem vu 4B): Them 2 dong printf ben duoi de do them
     * (nho viet %% de in ky tu '%' trong chuoi dinh dang printf):
     *   [6] Left-to-right: 17 % 5 * 2 = &lt;ket qua&gt;
     *       vd: printf("[6] Left-to-right: 17 %% 5 * 2 = %d&#92;n", 17 % 5 * 2);
     *   [7] C99 neg div/mod: (-7)/2 = &lt;ket qua&gt;, (-7)%2 = &lt;ket qua&gt;, 7%(-2) = &lt;ket qua&gt;
     */

    return 0;
}
EOF
cat &gt; tests/q1-1.in &lt;&lt;'EOF'
3665 489 -7 2
EOF
cat &gt; tests/q1-1.ans &lt;&lt;'EOF'
Duration: 1h 1m 5s
Tag digits: 4-8-9 | Checksum: 1
Delta div: q=-3 r=-1 | Identity: 1
EOF
cat &gt; tests/q1-2.in &lt;&lt;'EOF'
7320 905 7 -2
EOF
cat &gt; tests/q1-2.ans &lt;&lt;'EOF'
Duration: 2h 2m 0s
Tag digits: 9-0-5 | Checksum: 4
Delta div: q=-3 r=1 | Identity: 1
EOF
cat &gt; tests/q1-3.in &lt;&lt;'EOF'
59 100 0 5
EOF
cat &gt; tests/q1-3.ans &lt;&lt;'EOF'
Duration: 0h 0m 59s
Tag digits: 1-0-0 | Checksum: 1
Delta div: q=0 r=0 | Identity: 1
EOF
cat &gt; tests/q2-1.in &lt;&lt;'EOF'
3 8 7.65 12 5
EOF
cat &gt; tests/q2-1.ans &lt;&lt;'EOF'
Utilization: 37.50%
Score: trunc=7 round=8
Compound result: 34
Counter: post=12 pre=14 final=14
EOF
cat &gt; tests/q2-2.in &lt;&lt;'EOF'
7 20 3.49 48 15
EOF
cat &gt; tests/q2-2.ans &lt;&lt;'EOF'
Utilization: 35.00%
Score: trunc=3 round=3
Compound result: 26
Counter: post=48 pre=50 final=50
EOF
cat &gt; tests/q2-3.in &lt;&lt;'EOF'
5 5 9.50 0 3
EOF
cat &gt; tests/q2-3.ans &lt;&lt;'EOF'
Utilization: 100.00%
Score: trunc=9 round=10
Compound result: 6
Counter: post=0 pre=2 final=2
EOF
cat &gt; tests/q3-1.in &lt;&lt;'EOF'
24 1 0 4 31
EOF
cat &gt; tests/q3-1.ans &lt;&lt;'EOF'
Temp safe: 1 | Alert flag: 0 | Avg ok: 1
Checks passed: 3/3
Eligible: 1
EOF
cat &gt; tests/q3-2.in &lt;&lt;'EOF'
22 2 0 0 0
EOF
cat &gt; tests/q3-2.ans &lt;&lt;'EOF'
Temp safe: 1 | Alert flag: 0 | Avg ok: 0
Checks passed: 2/3
Eligible: 1
EOF
cat &gt; tests/q3-3.in &lt;&lt;'EOF'
31 3 -5 2 15
EOF
cat &gt; tests/q3-3.ans &lt;&lt;'EOF'
Temp safe: 0 | Alert flag: 1 | Avg ok: 1
Checks passed: 1/3
Eligible: 0
EOF
cat &gt; tests/q4-1.in &lt;&lt;'EOF'
12 13 2
EOF
cat &gt; tests/q4-1.ans &lt;&lt;'EOF'
Before: light=0 lock=1
After flags: 7 (hex: 0x07)
Shift k=2: left=52 right=3 (orig=13)
Bitwise NOT (~after): -8
EOF
cat &gt; tests/q4-2.in &lt;&lt;'EOF'
9 65 3
EOF
cat &gt; tests/q4-2.ans &lt;&lt;'EOF'
Before: light=1 lock=0
After flags: 2 (hex: 0x02)
Shift k=3: left=520 right=8 (orig=65)
Bitwise NOT (~after): -3
EOF
cat &gt; tests/q4-3.in &lt;&lt;'EOF'
5 20 0
EOF
cat &gt; tests/q4-3.ans &lt;&lt;'EOF'
Before: light=1 lock=1
After flags: 6 (hex: 0x06)
Shift k=0: left=20 right=20 (orig=20)
Bitwise NOT (~after): -7
EOF
cat &gt; tests/q5-1.in &lt;&lt;'EOF'
15 2 22 4 3
EOF
cat &gt; tests/q5-1.ans &lt;&lt;'EOF'
Desk group: 0 | Avg: 7.50 | Net: 12
Temp ok: 1 | Sensor ready: 1
Active &amp; safe: 1
EOF
cat &gt; tests/q5-2.in &lt;&lt;'EOF'
17 2 35 6 5
EOF
cat &gt; tests/q5-2.ans &lt;&lt;'EOF'
Desk group: 2 | Avg: 8.50 | Net: 12
Temp ok: 0 | Sensor ready: 1
Active &amp; safe: 0
EOF
chmod +x cham.sh</code></pre>

<p><strong>Nếu dùng Windows không có Git Bash (chỉ có Dev-C++ / Notepad):</strong> Tạo thủ công thư mục <code>prf192-lab-3</code> và thư mục con <code>tests</code> bên trong. Mở Dev-C++ hoặc Notepad, tạo từng tệp đúng tên nằm sau <code>cat &gt; tên_tệp &lt;&lt;'EOF'</code> rồi dán phần nội dung tới trước dòng <code>EOF</code> (nhớ lưu đúng đuôi <code>.c</code>, không lưu thành <code>.cpp</code> hay <code>.c.txt</code>). Trong Dev-C++, bật cờ <code>-std=c11 -Wall -Wextra</code> ở Compiler Options, chạy chương trình, gõ tay đúng dãy số trong <code>tests/qX-Y.in</code> rồi so từng ký tự kết quả với <code>tests/qX-Y.ans</code>.</p>

<p><strong>Bước 2 — Kiểm tra cây thư mục khởi đầu:</strong></p>
<pre><code class="language-text">prf192-lab-3/
|-- cham.sh              (local PE-style auto-grader)
|-- q1.c                 (Task 1: shift splitter, digit checksum, negative / and %)
|-- q2.c                 (Task 2: type casting, rounding, compound assignment, ++/--)
|-- q3.c                 (Task 3: relational/logical gate &amp; short-circuit division guard)
|-- q4.c                 (Task 4A: 8-bit IoT device bitmask register &amp; bit shifts)
|-- expr_probe.c         (Task 4B: live expression lab — short-circuit, &amp; vs &amp;&amp;, narrowing)
|-- q5.c                 (Task 5: broken teammate code packed with 6 Chapter 3 bugs)
&#96;-- tests/
    |-- q1-1.in, q1-1.ans ... q1-3.in, q1-3.ans
    |-- q2-1.in, q2-1.ans ... q2-3.in, q2-3.ans
    |-- q3-1.in, q3-1.ans ... q3-3.in, q3-3.ans
    |-- q4-1.in, q4-1.ans ... q4-3.in, q4-3.ans
    &#96;-- q5-1.in, q5-1.ans, q5-2.in, q5-2.ans</code></pre>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Bộ chia ca, tách mã thẻ 3 chữ số &amp; chia số âm <code>/</code> <code>%</code> (<code>q1.c</code>)</h4>
<p><strong>Việc phải làm:</strong> Hoàn thiện <code>q1.c</code> để đọc 4 số nguyên <code>totalSeconds</code> (tổng giây mượn kit, <code>&gt;= 0</code>), <code>tagCode</code> (mã tủ 3 chữ số <code>100..999</code>), <code>tempDelta</code> (độ lệch nhiệt độ, có thể âm), và <code>step</code> (bước chia khác 0, có thể âm). Tách <code>totalSeconds</code> thành <code>hours</code>, <code>minutes</code>, <code>seconds</code>; tách <code>tagCode</code> thành 3 chữ số <code>d1</code> (trăm), <code>d2</code> (chục), <code>d3</code> (đơn vị) rồi tính <code>checksum = (d1 + d2 + d3) % 10</code>; tính thương <code>q = tempDelta / step</code>, số dư <code>r = tempDelta % step</code> và kiểm tra đẳng thức chia của C99/C11: <code>identityOk = (tempDelta == q * step + r)</code>.</p>
<p><strong>Vì sao làm bước này:</strong> Luyện trực tiếp toán tử số học <code>/</code> và <code>%</code> trong <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-3-0-slides-bieu-thuc-toan-tu">Bài 3.0 (slide 47–48)</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-3-1-toan-tu">Bài 3.1</a>. Đổi giây ra giờ/phút/giây và tách chữ số bằng <code>/ 10</code>, <code>% 10</code> xuất hiện liên tục trong đề PE, còn quy tắc cắt về phía 0 trên số âm (<code>-7 / 2 == -3</code>, <code>-7 % 2 == -1</code>, <code>7 % -2 == 1</code>) là câu bẫy kinh điển ở cả bài chạy tay lẫn thi trắc nghiệm.</p>
<p><strong>Dữ liệu vào mẫu</strong> (<code>tests/q1-1.in</code> và <code>tests/q1-2.in</code>):</p>
<pre><code class="language-text">Test q1-1: 3665 489 -7 2
Test q1-2: 7320 905 7 -2</code></pre>
<p><strong>Lệnh biên dịch &amp; kiểm thử:</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q1 q1.c &amp;&amp; ./q1 &lt; tests/q1-1.in
bash cham.sh q1</code></pre>
<p><strong>Output mong đợi cho <code>q1-1.in</code></strong> (chép từ lần chạy thật; khi bạn tự gõ tay trên bàn phím thì dòng số nhập cũng hiện trên màn hình):</p>
<div class="out">Duration: 1h 1m 5s
Tag digits: 4-8-9 | Checksum: 1
Delta div: q=-3 r=-1 | Identity: 1</div>
<p><strong>Output mong đợi cho <code>q1-2.in</code>:</strong></p>
<div class="out">Duration: 2h 2m 0s
Tag digits: 9-0-5 | Checksum: 4
Delta div: q=-3 r=1 | Identity: 1</div>
<p><strong>Đạt khi:</strong> <code>q1.c</code> biên dịch 0 cảnh báo với <code>-std=c11 -Wall -Wextra</code>, <code>bash cham.sh q1</code> in <code>KET QUA: 3/3 test DAT</code>, và bạn giải thích được vì sao <code>-7 % 2</code> ra <code>-1</code> còn <code>7 % -2</code> ra <code>1</code> (dấu của <code>%</code> đi theo toán hạng bên trái).</p>

<h4>Nhiệm vụ 2 — Trộn kiểu, vị trí ép kiểu, làm tròn, gán rút gọn &amp; <code>++</code> (<code>q2.c</code>)</h4>
<p><strong>Việc phải làm:</strong> Hoàn thiện <code>q2.c</code> để đọc <code>usedSlots</code> (<code>int</code>), <code>totalSlots</code> (<code>int &gt; 0</code>), <code>rawScore</code> (<code>double &gt;= 0</code>), <code>basePoints</code> (<code>int</code>) và <code>bonusStep</code> (<code>int</code>). Tính: (1) tỉ lệ sử dụng phòng lab <code>utilPct = (double)usedSlots / totalSlots * 100.0</code>; (2) điểm cắt phần thập phân <code>truncScore = (int)rawScore</code> so với điểm làm tròn <code>roundScore = (int)(rawScore + 0.5)</code>; (3) chuỗi gán phải→trái <code>a = b = basePoints;</code> rồi cập nhật <code>a</code> tuần tự bằng gán rút gọn <code>a += bonusStep;</code>, <code>a *= 2;</code>, <code>a %= 100;</code>; và (4) tăng hậu tố vs tiền tố trên <code>b</code> trong hai câu lệnh riêng biệt: <code>int snapPost = b++;</code> rồi <code>int snapPre = ++b;</code>.</p>
<p><strong>Vì sao làm bước này:</strong> Luyện trọn bộ kiến thức trộn kiểu, cắt cụt vs làm tròn, gán rút gọn và <code>++</code> trong <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-3-0-slides-bieu-thuc-toan-tu">Bài 3.0 (slide 49, 54–59)</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-3-2-uu-tien">Bài 3.2</a>. Để ý rằng đặt <code>(double)</code> ngay trước <code>usedSlots</code> chặn đứng lỗi <code>3 / 8 * 100.0</code> tụt về <code>0.00%</code>, <code>(int)rawScore</code> cắt cụt chứ không làm tròn (<code>7.65 → 7</code>), và tách <code>b++</code> với <code>++b</code> ra hai câu lệnh riêng giúp tránh hành vi không xác định (UB — undefined behaviour) như <code>printf("%d %d", b++, ++b)</code>.</p>
<p><strong>Dữ liệu vào mẫu</strong> (<code>tests/q2-1.in</code> và <code>tests/q2-2.in</code>):</p>
<pre><code class="language-text">Test q2-1: 3 8 7.65 12 5
Test q2-2: 7 20 3.49 48 15</code></pre>
<p><strong>Lệnh biên dịch &amp; kiểm thử:</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q2 q2.c &amp;&amp; ./q2 &lt; tests/q2-1.in
bash cham.sh q2</code></pre>
<p><strong>Output mong đợi cho <code>q2-1.in</code>:</strong></p>
<div class="out">Utilization: 37.50%
Score: trunc=7 round=8
Compound result: 34
Counter: post=12 pre=14 final=14</div>
<p><strong>Output mong đợi cho <code>q2-2.in</code>:</strong></p>
<div class="out">Utilization: 35.00%
Score: trunc=3 round=3
Compound result: 26
Counter: post=48 pre=50 final=50</div>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q2</code> in <code>KET QUA: 3/3 test DAT</code> với 0 cảnh báo, và bạn tự giải thích được vì sao ở <code>q2-1</code> thì <code>snapPost</code> là <code>12</code> còn <code>snapPre</code> và <code>final</code> cùng là <code>14</code>.</p>

<h4>Nhiệm vụ 3 — Cổng kiểm duyệt bằng biểu thức quan hệ, logic &amp; đoản mạch (<code>q3.c</code>)</h4>
<p><strong>Việc phải làm:</strong> Hoàn thiện <code>q3.c</code> <strong>KHÔNG viết thêm bất kỳ <code>if</code>/<code>else</code> nào cho phần nghiệp vụ</strong> — chỉ dùng biểu thức quan hệ và logic Chương 3 trả về số <code>int</code> <code>1</code> hoặc <code>0</code>. Đọc <code>tempC</code>, <code>studentTier</code>, <code>hasWarning</code> (<code>0</code> = sạch, mọi số khác 0 kể cả số âm = đang có cảnh báo), <code>completedLabs</code> (<code>&gt;= 0</code>, có thể bằng <code>0</code>!), và <code>totalPoints</code>. Tính: (1) <code>tempSafe</code> = nhiệt độ trong đoạn <code>[18, 28]</code> bằng <code>&amp;&amp;</code>; (2) <code>cleanRecord = !hasWarning</code> và <code>hasAlert = !!hasWarning</code> (chuẩn hoá mọi số khác 0 như <code>-5</code> về đúng <code>1</code>); (3) <code>avgOk</code> = đã học ít nhất 1 buổi VÀ điểm trung bình <code>&gt;= 7.5</code> bằng thứ tự đoản mạch <code>completedLabs != 0 &amp;&amp; (double)totalPoints / completedLabs &gt;= 7.5</code>; (4) <code>checksPassed</code> = cộng dồn 3 lá cờ <code>0</code>/<code>1</code> bằng <code>+=</code>; và (5) <code>eligible = (tempSafe &amp;&amp; cleanRecord &amp;&amp; (studentTier &gt;= 2 || avgOk))</code>.</p>
<p><strong>Vì sao làm bước này:</strong> Luyện trọn <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-3-0-slides-bieu-thuc-toan-tu">Bài 3.0 (slide 50–51, 60)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-3-1-toan-tu">Bài 3.1</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-3-2-uu-tien">Bài 3.2</a>. Test <code>q3-2</code> cố ý đưa <code>completedLabs = 0</code> để thử chốt đoản mạch chống chia cho 0; test <code>q3-3</code> đưa <code>tempC = 31</code> và <code>hasWarning = -5</code> để tóm ngay lỗi nối chuỗi so sánh (<code>18 &lt;= 31 &lt;= 28</code> trả <code>1</code> sai!) và lỗi quên chuẩn hoá <code>!!</code> (in ra <code>-5</code> thay vì <code>1</code>). Chú ý cặp ngoặc quanh <code>(studentTier &gt;= 2 || avgOk)</code> vì <code>&amp;&amp;</code> có độ ưu tiên cao hơn <code>||</code>.</p>
<p><strong>Dữ liệu vào mẫu</strong> (cả 3 test <code>tests/q3-1.in</code> .. <code>tests/q3-3.in</code>):</p>
<pre><code class="language-text">Test q3-1: 24 1 0 4 31
Test q3-2: 22 2 0 0 0
Test q3-3: 31 3 -5 2 15</code></pre>
<p><strong>Lệnh biên dịch &amp; kiểm thử:</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q3 q3.c &amp;&amp; ./q3 &lt; tests/q3-2.in
bash cham.sh q3</code></pre>
<p><strong>Output mong đợi cho <code>q3-1.in</code>:</strong></p>
<div class="out">Temp safe: 1 | Alert flag: 0 | Avg ok: 1
Checks passed: 3/3
Eligible: 1</div>
<p><strong>Output mong đợi cho <code>q3-2.in</code> (kiểm chốt đoản mạch khi <code>completedLabs = 0</code>):</strong></p>
<div class="out">Temp safe: 1 | Alert flag: 0 | Avg ok: 0
Checks passed: 2/3
Eligible: 1</div>
<p><strong>Output mong đợi cho <code>q3-3.in</code> (kiểm đoạn nhiệt độ &amp; cờ âm khác 0):</strong></p>
<div class="out">Temp safe: 0 | Alert flag: 1 | Avg ok: 1
Checks passed: 1/3
Eligible: 0</div>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q3</code> in <code>KET QUA: 3/3 test DAT</code> với 0 cảnh báo và không dùng thêm câu lệnh <code>if</code> nào trong phần tính nghiệp vụ.</p>

<h4>Nhiệm vụ 4 — Thanh ghi bitmask 8-bit phòng lab (<code>q4.c</code>) &amp; thí nghiệm biểu thức sống (<code>expr_probe.c</code>)</h4>
<p><strong>Phần 4A (<code>q4.c</code>):</strong> Bộ điều khiển IoT của LabFlow gói 4 thiết bị phòng lab vào 4 bit thấp của một biến <code>unsigned int flags</code>: bit 0 = Đèn <code>LIGHT</code> (<code>1U &lt;&lt; 0</code>), bit 1 = Quạt <code>FAN</code> (<code>1U &lt;&lt; 1</code>), bit 2 = Khoá cửa <code>LOCK</code> (<code>1U &lt;&lt; 2</code>), bit 3 = Còi báo động <code>ALARM</code> (<code>1U &lt;&lt; 3</code>). Đọc 3 số không dấu <code>flags</code>, <code>packetVal</code>, <code>shiftK</code> (<code>0..4</code>). Giá trị <code>flags</code> nhập vào nằm trong <code>0..15</code> (chỉ dùng 4 bit thấp của thanh ghi 8-bit), và đề không yêu cầu kiểm tra miền hay che mặt nạ về <code>0..255</code>. Kiểm tra <code>lightBefore</code> và <code>lockBefore</code> (nhớ bọc ngoặc quanh <code>flags &amp; MASK</code>!), rồi cập nhật tuần tự: bật quạt (<code>|=</code>), tắt còi báo động (<code>&amp;= ~</code>), lật đèn (<code>^=</code>). Tính <code>packetVal &lt;&lt; shiftK</code> và <code>packetVal &gt;&gt; shiftK</code> (giữ nguyên <code>packetVal</code> gốc), cuối cùng tính đảo bit bù 2 <code>~((int)flags)</code> (kiểm chứng quy tắc <code>~n == -n - 1</code>).</p>
<p><strong>Phần 4B (<code>expr_probe.c</code>):</strong> Mở <code>expr_probe.c</code>, đọc 5 thí nghiệm có sẵn <code>[1]</code>–<code>[5]</code>, rồi bổ sung 2 dòng <code>printf</code> theo hướng dẫn trong <code>TODO</code> cho <code>[6]</code> và <code>[7]</code>. Vì <code>printf</code> hiểu một dấu <code>%</code> đơn là mã định dạng, mọi dấu phần trăm cần in ra chữ phải viết thành <code>%%</code> — ví dụ dòng <code>[6]</code> viết là <code>printf("[6] Left-to-right: 17 %% 5 * 2 = %d&#92;n", 17 % 5 * 2);</code>, và làm tương tự cho dòng <code>[7]</code> với chuỗi định dạng <code>"[7] C99 neg div/mod: (-7)/2 = %d, (-7)%%2 = %d, 7%%(-2) = %d&#92;n"</code> kèm 3 biểu thức <code>(-7) / 2</code>, <code>(-7) % 2</code>, <code>7 % (-2)</code>. Biên dịch và chạy <code>./expr_probe</code> để tận mắt chứng kiến từng quy tắc tinh vi của Chương 3 chạy thật trên máy bạn.</p>
<p><strong>Vì sao làm bước này:</strong> Luyện trọn <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-3-0-slides-bieu-thuc-toan-tu">Bài 3.0 (slide 52–53, 55–58, 60–61)</a>. Bitmask là ngôn ngữ hằng ngày trong lập trình nhúng/IoT, quyền tệp hệ điều hành và tiêu đề gói tin mạng; còn chạy <code>expr_probe.c</code> giúp bạn nhìn tận mắt đoản mạch chặn <code>++i</code>, nâng cấp số nguyên (integer promotion: <code>sizeof(char + short) == 4</code>), và cắt bit khi thu hẹp kiểu (<code>(unsigned char)321 == 65 == 'A'</code>).</p>
<p><strong>Dữ liệu vào mẫu cho <code>q4.c</code></strong> (<code>tests/q4-1.in</code> và <code>tests/q4-2.in</code>):</p>
<pre><code class="language-text">Test q4-1: 12 13 2
Test q4-2: 9 65 3</code></pre>
<p><strong>Lệnh biên dịch &amp; kiểm thử:</strong></p>
<pre><code class="language-bash">bash cham.sh q4
gcc -std=c11 -Wall -Wextra -o expr_probe expr_probe.c &amp;&amp; ./expr_probe</code></pre>
<p><strong>Output mong đợi cho <code>q4-1.in</code>:</strong></p>
<div class="out">Before: light=0 lock=1
After flags: 7 (hex: 0x07)
Shift k=2: left=52 right=3 (orig=13)
Bitwise NOT (~after): -8</div>
<p><strong>Output mong đợi cho <code>q4-2.in</code>:</strong></p>
<div class="out">Before: light=1 lock=0
After flags: 2 (hex: 0x02)
Shift k=3: left=520 right=8 (orig=65)
Bitwise NOT (~after): -3</div>
<p><strong>Output mong đợi của <code>./expr_probe</code></strong> (đo trên máy soạn: macOS arm64, Apple clang 21.0.0; dòng <code>[5]</code> <code>(-1)&gt;&gt;1</code> thuộc loại phụ thuộc trình biên dịch theo chuẩn C và cho <code>-1</code> trên clang/GCC):</p>
<div class="out">[1] Short-circuit: (0 &amp;&amp; ++i) -&gt; r1=0, i=0 | (1 || ++j) -&gt; r2=1, j=0
[2] Bit vs Logic: 2 &amp; 1 = 0 vs 2 &amp;&amp; 1 = 1 | 4 | 2 = 6 vs 4 || 2 = 1
[3] Mixed order: 1/2*3.0 = 0.00 vs 3.0*1/2 = 1.50
[4] Promotion &amp; narrow: sizeof(c1+s1)=4, val=300 | (unsigned char)321=65 ('A')
[5] Negative shift vs div: (-1)/2 = 0 | (-1)&gt;&gt;1 = -1
[6] Left-to-right: 17 % 5 * 2 = 4
[7] C99 neg div/mod: (-7)/2 = -3, (-7)%2 = -1, 7%(-2) = 1</div>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q4</code> in <code>KET QUA: 3/3 test DAT</code> với 0 cảnh báo, và <code>./expr_probe</code> biên dịch 0 cảnh báo, in đủ 7 dòng <code>[1]</code>–<code>[7]</code> khớp các giá trị trên.</p>

<h4>Nhiệm vụ 5 — Sự cố thực chiến: chẩn đoán &amp; sửa 6 lỗi kinh điển Chương 3 (<code>q5.c</code>)</h4>
<p><strong>Việc phải làm:</strong> Đồng đội vừa đẩy lên tệp <code>q5.c</code> tính phiếu xét duyệt mượn kit IoT từ 5 số nguyên (<code>scoreSum quizCount tempC flags penalty</code>), nhưng tệp này dính tới <strong>6 lỗi kinh điển của Chương 3</strong>. Đừng sửa mò — hãy chẩn đoán có bài bản qua hai đợt:</p>
<ol>
<li><strong>Đợt 1 (Lỗi biên dịch + cảnh báo <code>-Wall -Wextra</code>):</strong> Biên dịch nguyên bản <code>q5.c</code> bằng <code>gcc -std=c11 -Wall -Wextra -o q5 q5.c</code>. Đọc kỹ từng dòng báo lỗi để tìm và sửa 4 lỗi: dùng <code>%</code> trên <code>double</code> (đổi sang <code>scoreSum % 3</code> và xoá luôn dòng thừa <code>double scoreDouble = scoreSum;</code> để không dính cảnh báo <code>-Wunused-variable</code>), nối chuỗi so sánh <code>18 &lt;= tempC &lt;= 28</code>, thiếu ngoặc quanh <code>flags &amp; 4 == 4</code>, và gõ ngược gán rút gọn thành <code>=-</code>. (Lưu ý: trên GCC/MinGW câu chữ sẽ khác và một số lỗi có thể chỉ là cảnh báo hoặc không hiện — nếu GCC không báo, hãy tự đọc soát từng dòng <code>q5.c</code>!)</li>
<li><strong>Đợt 2 (0 lỗi, 0 cảnh báo — nhưng đáp án VẪN SAI!):</strong> Sau khi sửa 4 lỗi trên (kèm xoá dòng biến thừa <code>scoreDouble</code>), <code>q5.c</code> biên dịch sạch <strong>0 lỗi và 0 cảnh báo</strong>! Hãy chạy <code>bash cham.sh q5</code> và đọc bảng <code>diff</code>: bạn sẽ tóm gọn <strong>2 lỗi im lặng còn lại</strong> (ép kiểu quá muộn <code>(double)(scoreSum / quizCount)</code> làm mất <code>.50</code>, và nhầm <code>&amp;</code> với <code>&amp;&amp;</code> làm <code>4 &amp; 1 == 0</code>!). Sửa nốt cả hai rồi chạy lại <code>bash cham.sh q5</code>.</li>
</ol>
<p><strong>Vì sao làm bước này:</strong> Giống hệt bài học từ sự cố thật ngày 18/08/2026 của <strong>cuongthai.com</strong> ("build xanh không đồng nghĩa phần mềm chạy đúng"), một tệp C biên dịch 0 cảnh báo vẫn có thể tính sai hoàn toàn khi bạn nhầm <code>&amp;</code> với <code>&amp;&amp;</code> hoặc ép kiểu sau khi đã chia nguyên. Muốn an toàn phải có đủ cả hai lớp: cảnh báo trình biên dịch VÀ bộ test tự động so <code>diff</code>.</p>
<p><strong>Dữ liệu vào mẫu</strong> (<code>tests/q5-1.in</code> và <code>tests/q5-2.in</code>):</p>
<pre><code class="language-text">Test q5-1: 15 2 22 4 3
Test q5-2: 17 2 35 6 5</code></pre>
<p><strong>Lệnh chẩn đoán &amp; kiểm thử:</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q5 q5.c
bash cham.sh q5</code></pre>
<p><strong>Output biên dịch Đợt 1 chạy thật trên bản khởi đầu <code>q5.c</code></strong> (đo trên máy soạn: macOS arm64, Apple clang 21.0.0 — trên GCC/MinGW câu chữ sẽ khác):</p>
<div class="out">q5.c:21:33: error: invalid operands to binary expression ('double' and 'int')
   21 |     int deskGroup = scoreDouble % 3;
      |                     ~~~~~~~~~~~ ^ ~
q5.c:27:31: error: chained comparison 'X &lt;= Y &lt;= Z' does not behave the same as a mathematical expression [-Wparentheses]
   27 |     int tempOk = (18 &lt;= tempC &lt;= 28);
      |                               ^
q5.c:30:30: warning: &amp; has lower precedence than ==; == will be evaluated first [-Wparentheses]
   30 |     int sensorReady = (flags &amp; 4 == 4);
      |                              ^~~~~~~~
q5.c:30:30: note: place parentheses around the '==' expression to silence this warning
   30 |     int sensorReady = (flags &amp; 4 == 4);
      |                              ^       
      |                                (     )
q5.c:30:30: note: place parentheses around the &amp; expression to evaluate it first
   30 |     int sensorReady = (flags &amp; 4 == 4);
      |                              ^
      |                        (        )
q5.c:37:14: warning: use of unary operator that may be intended as compound assignment (-=)
   37 |     netScore =- penalty;
      |              ^~
q5.c:27:31: warning: result of comparison of constant 28 with boolean expression is always true [-Wtautological-constant-out-of-range-compare]
   27 |     int tempOk = (18 &lt;= tempC &lt;= 28);
      |                   ~~~~~~~~~~~ ^  ~~
3 warnings and 2 errors generated.</div>
<p><strong>Output <code>cham.sh q5</code> Đợt 2 chạy thật sau khi sửa 4 lỗi có cảnh báo</strong> (0 cảnh báo biên dịch, nhưng <code>diff</code> lôi ra 2 lỗi im lặng):</p>
<div class="out">=== q5 (q5.c) ===
  [SAI]  q5-1
         --- .q5-1.ans.tmp	2026-12-07 02:08:12
         +++ .q5-1.out.tmp	2026-12-07 02:08:12
         @@ -1,3 +1,3 @@
         -Desk group: 0 | Avg: 7.50 | Net: 12
         +Desk group: 0 | Avg: 7.00 | Net: 12
          Temp ok: 1 | Sensor ready: 1
         -Active &amp; safe: 1
         +Active &amp; safe: 0
  [SAI]  q5-2
         --- .q5-2.ans.tmp	2026-12-07 02:08:12
         +++ .q5-2.out.tmp	2026-12-07 02:08:12
         @@ -1,3 +1,3 @@
         -Desk group: 2 | Avg: 8.50 | Net: 12
         +Desk group: 2 | Avg: 8.00 | Net: 12
          Temp ok: 0 | Sensor ready: 1
          Active &amp; safe: 0
----------------------------------------
KET QUA: 0/2 test DAT</div>
<p><strong>Output mong đợi sau khi sửa đủ 6 lỗi (<code>q5-1.in</code> rồi <code>q5-2.in</code>):</strong></p>
<div class="out">Desk group: 0 | Avg: 7.50 | Net: 12
Temp ok: 1 | Sensor ready: 1
Active &amp; safe: 1</div>
<div class="out">Desk group: 2 | Avg: 8.50 | Net: 12
Temp ok: 0 | Sensor ready: 1
Active &amp; safe: 0</div>
<p><strong>Đạt khi:</strong> <code>q5.c</code> biên dịch <strong>0 lỗi và 0 cảnh báo</strong> với <code>-std=c11 -Wall -Wextra</code>, <code>bash cham.sh q5</code> in <code>KET QUA: 2/2 test DAT</code>, và chạy <code>bash cham.sh</code> cho cả thư mục đạt <strong>14/14 test</strong>.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Toán tử bit <code>&amp;</code> có độ ưu tiên THẤP HƠN <code>==</code>, và nhầm <code>&amp;</code> với <code>&amp;&amp;</code> có thể làm thủng cổng kiểm tra quyền.</strong> Khi bạn viết <code>flags &amp; 4 == 4</code>, C hiểu là <code>flags &amp; (4 == 4)</code> = <code>flags &amp; 1</code>, tức là kiểm tra nhầm bit 0 thay vì bit 2! Tương tự, <code>4 &amp; 1</code> cho <code>0</code> trong khi <code>4 &amp;&amp; 1</code> cho <code>1</code>. <em>Góc bảo mật / kẻ xấu:</em> trong mã C/C++ kiểm tra quyền (authorization check) hoặc thanh ghi quyền firmware IoT, chỉ cần quên cặp ngoặc quanh <code>(flags &amp; ADMIN_MASK) == ADMIN_MASK</code> hoặc viết nối chuỗi <code>0 &lt;= role &lt;= 2</code> là cổng kiểm tra có thể xét nhầm bit hoặc luôn trả về <code>1</code> (đúng) — cho phép kẻ xấu vượt mặt kiểm tra quyền mà không hề kích hoạt lỗi lúc chạy! Cách phòng: luôn bọc ngoặc quanh mọi phép toán bit khi so sánh và soát kỹ từng dấu <code>&amp;</code>/<code>|</code> đơn với <code>&amp;&amp;</code>/<code>||</code> đôi.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ép kiểu SAU khi đã chia nguyên, và nối chuỗi so sánh kiểu toán học phổ thông.</strong> Viết <code>(double)(scoreSum / quizCount)</code> thực hiện chia nguyên trước (<code>15 / 2 = 7</code>) rồi mới đổi số <code>7</code> đã bị cắt cụt sang <code>7.00</code>. Tương tự, <code>18 &lt;= tempC &lt;= 28</code> chạy từ trái sang phải thành <code>(18 &lt;= tempC) &lt;= 28</code>; vì kết quả <code>(18 &lt;= tempC)</code> chỉ có thể là <code>0</code> hoặc <code>1</code> nên so <code>&lt;= 28</code> <em>luôn đúng (1)</em> kể cả khi <code>tempC = 35</code> hay <code>-100</code>! Cách sửa: ép kiểu một toán hạng <em>trước</em> khi chia (<code>(double)scoreSum / quizCount</code>) và tách điều kiện đoạn bằng <code>&amp;&amp;</code> (<code>18 &lt;= tempC &amp;&amp; tempC &lt;= 28</code>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đổi cùng một biến hai lần trong một biểu thức hoặc dịch bit quá số bit của kiểu (Hành vi không xác định — UB).</strong> Viết <code>i = i++ + ++i;</code>, <code>printf("%d %d", b++, ++b);</code>, dịch <code>x &lt;&lt; 32</code> trên <code>int</code> 32-bit, hoặc <code>1 &lt;&lt; 31</code> trên <code>int</code> có dấu đều là <strong>hành vi không xác định (Undefined Behaviour — UB)</strong>: mỗi trình biên dịch hay mức tối ưu hoá có thể cho đáp số khác nhau, thậm chí trình biên dịch được quyền tối ưu xoá luôn nhánh kiểm tra an toàn của bạn. Cách sửa: tách mỗi phép <code>++</code>/<code>--</code> thành câu lệnh riêng, luôn dùng <code>unsigned int</code> (<code>1U &lt;&lt; k</code>) cho mặt nạ bit và giữ số bit dịch trong <code>0..31</code>.</p></div>

<ul>
<li><strong>Dùng <code>%</code> trên <code>float</code> hoặc <code>double</code>:</strong> <em>Triệu chứng:</em> lỗi biên dịch <code>invalid operands to binary expression ('double' and 'int')</code>. <em>Nguyên nhân:</em> toán tử lấy dư <code>%</code> trong C chỉ định nghĩa cho số nguyên. <em>Cách sửa:</em> tính số dư trên biến nguyên (muốn lấy dư số thực sẽ có hàm <code>fmod()</code> trong <code>&lt;math.h&gt;</code> ở <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-2-math-ctype">Chương 7</a>).</li>
<li><strong>Gõ ngược <code>x =- penalty;</code> thay vì <code>x -= penalty;</code>:</strong> <em>Triệu chứng:</em> kết quả đột ngột thành số âm (<code>-3</code> thay vì <code>12</code>). <em>Nguyên nhân:</em> <code>=-</code> là dấu gán <code>=</code> đi kèm dấu trừ một ngôi <code>-</code>, ghi đè <code>-penalty</code> vào <code>x</code> thay vì trừ đi. <em>Cách sửa:</em> đặt dấu phép toán trước dấu bằng (<code>-=</code>) và luôn có khoảng trắng quanh toán tử hai ngôi.</li>
<li><strong>Đặt ngược thứ tự đoản mạch:</strong> <em>Triệu chứng:</em> hành vi không xác định (UB) khi <code>completedLabs == 0</code>: có máy bị dừng đột ngột (ví dụ <code>SIGFPE</code> trên x86), có máy ra số rác (như arm64/Apple Silicon) — không máy nào cho kết quả đáng tin. <em>Nguyên nhân:</em> đặt <code>totalPoints / completedLabs &gt;= 7</code> ở bên <em>trái</em> <code>&amp;&amp;</code> khiến phép chia nguyên cho 0 chạy trước khi kịp kiểm tra <code>completedLabs != 0</code>. <em>Cách sửa:</em> luôn đặt chốt bảo vệ ở bên trái <code>&amp;&amp;</code>.</li>
<li><strong>Tưởng <code>n &lt;&lt; 1</code> tự sửa biến <code>n</code>:</strong> <em>Triệu chứng:</em> in <code>n</code> ra vẫn thấy giá trị cũ. <em>Nguyên nhân:</em> <code>&lt;&lt;</code> và <code>&gt;&gt;</code> chỉ sinh ra giá trị mới, không chạm vào toán hạng gốc. <em>Cách sửa:</em> gán lại bằng <code>n = n &lt;&lt; 1;</code> hoặc <code>n &lt;&lt;= 1;</code>.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Hãy tự làm trước. Chỉ mở từng tầng gợi ý một khi thật sự bị kẹt.</p>
<details><summary>Gợi ý 1 — Hướng nghĩ cho từng nhiệm vụ (chưa lộ mã)</summary>
<ul>
<li><strong>Nhiệm vụ 1 (<code>q1.c</code>):</strong> Một giờ có <code>3600</code> giây; sau khi lấy phần dư <code>% 3600</code>, chia <code>60</code> ra phút và <code>% 60</code> ra giây lẻ. Với số 3 chữ số, <code>/ 100</code> ra hàng trăm, <code>/ 10 % 10</code> ra hàng chục và <code>% 10</code> ra hàng đơn vị.</li>
<li><strong>Nhiệm vụ 2 (<code>q2.c</code>):</strong> Ép <code>usedSlots</code> sang <code>double</code> trước khi chia. Nhớ rằng <code>(int)rawScore</code> cắt cụt, còn cộng thêm <code>0.5</code> trước khi ép <code>(int)</code> sẽ làm tròn số không âm. Đặt <code>b++</code> và <code>++b</code> trên hai dòng lệnh riêng để thứ tự tính xác định 100%.</li>
<li><strong>Nhiệm vụ 3 (<code>q3.c</code>):</strong> Mọi phép so sánh đều trả về <code>1</code> hoặc <code>0</code>, nên bạn lưu thẳng vào biến <code>int</code> rồi cộng 3 biến đó bằng <code>+=</code>. Phủ định hai lần <code>!!x</code> biến mọi số khác 0 (kể cả <code>-5</code>) thành đúng <code>1</code> và giữ nguyên <code>0</code>.</li>
<li><strong>Nhiệm vụ 4 (<code>q4.c</code> &amp; <code>expr_probe.c</code>):</strong> Bộ tứ bitmask: kiểm tra = <code>(flags &amp; MASK) != 0U</code>, bật = <code>|=</code>, tắt = <code>&amp;= ~</code>, lật = <code>^=</code>. Trong <code>expr_probe.c</code>, nhớ dùng <code>%%</code> để in dấu phần trăm.</li>
<li><strong>Nhiệm vụ 5 (<code>q5.c</code>):</strong> Sửa hết 4 lỗi bị báo ở Đợt 1 trước, rồi chạy <code>bash cham.sh q5</code> để nhìn đúng 2 dòng output còn lệch ở Đợt 2.</li>
</ul>
</details>

<details><summary>Gợi ý 2 — Công thức xương sống &amp; danh sách 6 lỗi trong q5.c</summary>
<ul>
<li><strong>Nhiệm vụ 1:</strong> <code>hours = totalSeconds / 3600;</code>, <code>minutes = (totalSeconds % 3600) / 60;</code>, <code>seconds = totalSeconds % 60;</code>, <code>identityOk = (tempDelta == q * step + r);</code>.</li>
<li><strong>Nhiệm vụ 2:</strong> <code>utilPct = (double)usedSlots / totalSlots * 100.0;</code>, <code>a = b = basePoints;</code>, sau đó <code>a += bonusStep; a *= 2; a %= 100;</code>.</li>
<li><strong>Nhiệm vụ 3:</strong> <code>avgOk = (completedLabs != 0 &amp;&amp; (double)totalPoints / completedLabs &gt;= 7.5);</code> và <code>eligible = (tempSafe &amp;&amp; cleanRecord &amp;&amp; (studentTier &gt;= 2 || avgOk));</code>.</li>
<li><strong>Nhiệm vụ 4:</strong> <code>flags |= MASK_FAN; flags &amp;= ~MASK_ALARM; flags ^= MASK_LIGHT;</code> và <code>inverted = ~((int)flags);</code>. In hệ 16 hai chữ số bằng <code>0x%02X</code>.</li>
<li><strong>Nhiệm vụ 5 (đủ 6 lỗi):</strong> (1) <code>scoreDouble % 3</code> → sửa thành <code>scoreSum % 3</code> và xoá luôn dòng thừa <code>double scoreDouble = scoreSum;</code> (nếu giữ lại sẽ bị cảnh báo <code>-Wunused-variable</code>); (2) <code>18 &lt;= tempC &lt;= 28</code> → <code>18 &lt;= tempC &amp;&amp; tempC &lt;= 28</code>; (3) <code>flags &amp; 4 == 4</code> → <code>(flags &amp; 4) == 4</code>; (4) <code>flags &amp; tempOk</code> → <code>flags &amp;&amp; tempOk</code>; (5) <code>(double)(scoreSum / quizCount)</code> → <code>(double)scoreSum / quizCount</code>; (6) <code>netScore =- penalty;</code> → <code>netScore -= penalty;</code>.</li>
</ul>
</details>

<details><summary>Gợi ý 3 — Khung gần lời giải cho Nhiệm vụ 3 &amp; 4</summary>
<p>Đối chiếu cấu trúc biểu thức trong <code>q3.c</code> và <code>q4.c</code> với đoạn khung sau trước khi mở lời giải đầy đủ:</p>
<pre><code class="language-c">/* Phan tinh chinh cua q3.c (khong dung if/else) */
int tempSafe = (tempC &gt;= 18 &amp;&amp; tempC &lt;= 28);
int cleanRecord = !hasWarning;
int hasAlert = !!hasWarning;
int avgOk = (completedLabs != 0 &amp;&amp; (double)totalPoints / completedLabs &gt;= 7.5);
int checksPassed = 0;
checksPassed += tempSafe;
checksPassed += cleanRecord;
checksPassed += avgOk;
int eligible = (tempSafe &amp;&amp; cleanRecord &amp;&amp; (studentTier &gt;= 2 || avgOk));

/* Chuoi thao tac bitmask trong q4.c */
int lightBefore = ((flags &amp; MASK_LIGHT) != 0U);
int lockBefore  = ((flags &amp; MASK_LOCK) != 0U);
flags |= MASK_FAN;
flags &amp;= ~MASK_ALARM;
flags ^= MASK_LIGHT;</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead>
<tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr>
</thead>
<tbody>
<tr><td>Nhiệm vụ 1 (<code>q1.c</code>): tách giờ/phút/giây, mã thẻ 3 chữ số &amp; chia số âm <code>/</code> <code>%</code></td><td>1.5</td><td><code>bash cham.sh q1</code> in <code>3/3 test DAT</code>, 0 cảnh báo</td></tr>
<tr><td>Nhiệm vụ 2 (<code>q2.c</code>): ép kiểu, cắt cụt vs làm tròn, gán rút gọn &amp; <code>++</code></td><td>1.5</td><td><code>bash cham.sh q2</code> in <code>3/3 test DAT</code>; tách riêng <code>b++</code> và <code>++b</code> thành 2 lệnh</td></tr>
<tr><td>Nhiệm vụ 3 (<code>q3.c</code>): cờ quan hệ/logic, <code>!!x</code> &amp; chốt đoản mạch</td><td>2</td><td><code>bash cham.sh q3</code> in <code>3/3 test DAT</code> (kể cả <code>completedLabs = 0</code>), không dùng <code>if</code> cho nghiệp vụ</td></tr>
<tr><td>Nhiệm vụ 4 (<code>q4.c</code> + <code>expr_probe.c</code>): thanh ghi bitmask 8-bit &amp; thí nghiệm sống</td><td>2</td><td><code>bash cham.sh q4</code> in <code>3/3 test DAT</code>; <code>./expr_probe</code> biên dịch sạch và in đủ 7 dòng <code>[1]</code>–<code>[7]</code></td></tr>
<tr><td>Nhiệm vụ 5 (<code>q5.c</code>): chẩn đoán &amp; sửa đủ 6 lỗi kinh điển Chương 3</td><td>2</td><td><code>bash cham.sh q5</code> in <code>2/2 test DAT</code>, 0 lỗi và 0 cảnh báo</td></tr>
<tr><td>Phong cách C11 sạch &amp; tính khả chuyển</td><td>1</td><td>Cả 6 tệp <code>.c</code> biên dịch sạch với <code>-std=c11 -Wall -Wextra</code>; thụt lề 4 dấu cách, đặt ngoặc rõ ý, không UB, không thư viện riêng Windows</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td><code>bash cham.sh</code> báo <code>KET QUA: 14/14 test DAT</code></td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p><strong>1. Lời giải <code>q1.c</code>:</strong> Dùng chia nguyên và lấy dư sạch sẽ; biểu thức đẳng thức <code>(tempDelta == q * step + r)</code> chứng minh cách C99/C11 định nghĩa đồng bộ <code>/</code> và <code>%</code> trên số âm theo hướng cắt về 0.</p>
<pre><code class="language-c">/*
 * Lab chuong 3 - Loi giai Nhiem vu 1 (q1.c): Bo chia ca &amp; tach ma the LabFlow
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q1 q1.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int totalSeconds = 0;
    int tagCode = 100;
    int tempDelta = 0;
    int step = 1;

    if (scanf("%d %d %d %d", &amp;totalSeconds, &amp;tagCode, &amp;tempDelta, &amp;step) != 4) {
        return 1;
    }

    int hours = totalSeconds / 3600;
    int minutes = (totalSeconds % 3600) / 60;
    int seconds = totalSeconds % 60;

    int d1 = tagCode / 100;
    int d2 = (tagCode / 10) % 10;
    int d3 = tagCode % 10;
    int checksum = (d1 + d2 + d3) % 10;

    int q = tempDelta / step;
    int r = tempDelta % step;
    int identityOk = (tempDelta == q * step + r);

    printf("Duration: %dh %dm %ds&#92;n", hours, minutes, seconds);
    printf("Tag digits: %d-%d-%d | Checksum: %d&#92;n", d1, d2, d3, checksum);
    printf("Delta div: q=%d r=%d | Identity: %d&#92;n", q, r, identityOk);

    return 0;
}</code></pre>

<p><strong>2. Lời giải <code>q2.c</code>:</strong> Ép <code>usedSlots</code> sang <code>double</code> trước khi chia để giữ phần thập phân; chuỗi gán <code>a = b = basePoints</code> chạy phải→trái; tách <code>b++</code> và <code>++b</code> thành hai câu lệnh riêng nên hoàn toàn không có UB.</p>
<pre><code class="language-c">/*
 * Lab chuong 3 - Loi giai Nhiem vu 2 (q2.c): Tron kieu, ep kieu, gan rut gon &amp; ++ prefix/postfix
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q2 q2.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int usedSlots = 0;
    int totalSlots = 1;
    double rawScore = 0.0;
    int basePoints = 0;
    int bonusStep = 0;

    if (scanf("%d %d %lf %d %d", &amp;usedSlots, &amp;totalSlots, &amp;rawScore, &amp;basePoints, &amp;bonusStep) != 5) {
        return 1;
    }

    double utilPct = (double)usedSlots / totalSlots * 100.0;
    int truncScore = (int)rawScore;
    int roundScore = (int)(rawScore + 0.5);

    int a = 0;
    int b = 0;
    a = b = basePoints;

    a += bonusStep;
    a *= 2;
    a %= 100;

    int snapPost = b++;
    int snapPre = ++b;

    printf("Utilization: %.2f%%&#92;n", utilPct);
    printf("Score: trunc=%d round=%d&#92;n", truncScore, roundScore);
    printf("Compound result: %d&#92;n", a);
    printf("Counter: post=%d pre=%d final=%d&#92;n", snapPost, snapPre, b);

    return 0;
}</code></pre>

<p><strong>3. Lời giải <code>q3.c</code>:</strong> Giải trọn điều kiện xét duyệt bằng biểu thức Chương 3 thuần tuý; đặt <code>completedLabs != 0</code> bên trái <code>&amp;&amp;</code> để đoản mạch chặn chia cho 0; dùng <code>!!hasWarning</code> chuẩn hoá mọi số khác 0 thành <code>1</code>; bọc ngoặc <code>(studentTier &gt;= 2 || avgOk)</code> để <code>&amp;&amp;</code> không nuốt sai nhánh.</p>
<pre><code class="language-c">/*
 * Lab chuong 3 - Loi giai Nhiem vu 3 (q3.c): Cong kiem duyet LabFlow bang bieu thuc quan he &amp; logic
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q3 q3.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int tempC = 0;
    int studentTier = 1;
    int hasWarning = 0;
    int completedLabs = 0;
    int totalPoints = 0;

    if (scanf("%d %d %d %d %d", &amp;tempC, &amp;studentTier, &amp;hasWarning, &amp;completedLabs, &amp;totalPoints) != 5) {
        return 1;
    }

    int tempSafe = (tempC &gt;= 18 &amp;&amp; tempC &lt;= 28);
    int cleanRecord = !hasWarning;
    int hasAlert = !!hasWarning;
    int avgOk = (completedLabs != 0 &amp;&amp; (double)totalPoints / completedLabs &gt;= 7.5);

    int checksPassed = 0;
    checksPassed += tempSafe;
    checksPassed += cleanRecord;
    checksPassed += avgOk;

    int eligible = (tempSafe &amp;&amp; cleanRecord &amp;&amp; (studentTier &gt;= 2 || avgOk));

    printf("Temp safe: %d | Alert flag: %d | Avg ok: %d&#92;n", tempSafe, hasAlert, avgOk);
    printf("Checks passed: %d/3&#92;n", checksPassed);
    printf("Eligible: %d&#92;n", eligible);

    return 0;
}</code></pre>

<p><strong>4A. Lời giải <code>q4.c</code>:</strong> Dùng <code>unsigned int</code> và hằng <code>1U &lt;&lt; k</code> để mọi phép dịch và mặt nạ bit xác định 100% trên mọi nền tảng; bọc ngoặc <code>(flags &amp; MASK) != 0U</code> vì <code>&amp;</code> ưu tiên thấp hơn <code>!=</code>.</p>
<pre><code class="language-c">/*
 * Lab chuong 3 - Loi giai Nhiem vu 4A (q4.c): Thanh ghi bitmask 8-bit dieu khien phong lab LabFlow
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q4 q4.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    const unsigned int MASK_LIGHT = (1U &lt;&lt; 0); /* bit 0 = 1 */
    const unsigned int MASK_FAN   = (1U &lt;&lt; 1); /* bit 1 = 2 */
    const unsigned int MASK_LOCK  = (1U &lt;&lt; 2); /* bit 2 = 4 */
    const unsigned int MASK_ALARM = (1U &lt;&lt; 3); /* bit 3 = 8 */

    unsigned int flags = 0U;
    unsigned int packetVal = 0U;
    unsigned int shiftK = 0U;

    if (scanf("%u %u %u", &amp;flags, &amp;packetVal, &amp;shiftK) != 3) {
        return 1;
    }

    int lightBefore = ((flags &amp; MASK_LIGHT) != 0U);
    int lockBefore = ((flags &amp; MASK_LOCK) != 0U);

    flags |= MASK_FAN;
    flags &amp;= ~MASK_ALARM;
    flags ^= MASK_LIGHT;

    unsigned int mulPow2 = packetVal &lt;&lt; shiftK;
    unsigned int divPow2 = packetVal &gt;&gt; shiftK;
    int inverted = ~((int)flags);

    printf("Before: light=%d lock=%d&#92;n", lightBefore, lockBefore);
    printf("After flags: %u (hex: 0x%02X)&#92;n", flags, flags);
    printf("Shift k=%u: left=%u right=%u (orig=%u)&#92;n", shiftK, mulPow2, divPow2, packetVal);
    printf("Bitwise NOT (~after): %d&#92;n", inverted);

    return 0;
}</code></pre>

<p><strong>4B. Lời giải <code>expr_probe.c</code>:</strong> Đưa toán hạng vào biến thay vì hằng trần trong phép logic để biên dịch <code>-Wall -Wextra</code> sạch 0 cảnh báo, và bổ sung hai dòng <code>[6]</code>, <code>[7]</code>.</p>
<pre><code class="language-c">/*
 * Lab chuong 3 - Loi giai Nhiem vu 4B (expr_probe.c): Phong thi nghiem bieu thuc song
 * Bien dich: gcc -std=c11 -Wall -Wextra -o expr_probe expr_probe.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    /* 1. Doan mach (short-circuit): ve phai khong he chay */
    int zero = 0;
    int one = 1;
    int i = 0;
    int r1 = (zero &amp;&amp; ++i);
    int j = 0;
    int r2 = (one || ++j);
    printf("[1] Short-circuit: (0 &amp;&amp; ++i) -&gt; r1=%d, i=%d | (1 || ++j) -&gt; r2=%d, j=%d&#92;n",
           r1, i, r2, j);

    /* 2. Bitwise (&amp;, |) khac han Logic (&amp;&amp;, ||) */
    int a = 2, b = 1, p = 4, q = 2;
    printf("[2] Bit vs Logic: 2 &amp; 1 = %d vs 2 &amp;&amp; 1 = %d | 4 | 2 = %d vs 4 || 2 = %d&#92;n",
           a &amp; b, a &amp;&amp; b, p | q, p || q);

    /* 3. Thu tu tron kieu cuc bo theo tung toan tu */
    printf("[3] Mixed order: 1/2*3.0 = %.2f vs 3.0*1/2 = %.2f&#92;n",
           1 / 2 * 3.0, 3.0 * 1 / 2);

    /* 4. Integer promotion (char + short -&gt; int) &amp; cat bit khi thu hep int -&gt; unsigned char */
    char c1 = 100;
    short s1 = 200;
    unsigned char truncated = (unsigned char)321;
    printf("[4] Promotion &amp; narrow: sizeof(c1+s1)=%d, val=%d | (unsigned char)321=%u ('%c')&#92;n",
           (int)sizeof(c1 + s1), c1 + s1, (unsigned int)truncated, (char)truncated);

    /* 5. Chia so am cat ve 0 vs dich phai so am (implementation-defined tren C, clang/gcc giu dau) */
    int neg = -1;
    printf("[5] Negative shift vs div: (-1)/2 = %d | (-1)&gt;&gt;1 = %d&#92;n",
           neg / 2, neg &gt;&gt; 1);

    /* 6. Tinh ket hop trai-&gt;phai cua % va * */
    printf("[6] Left-to-right: 17 %% 5 * 2 = %d&#92;n", 17 % 5 * 2);

    /* 7. Quy tac cat ve 0 tren so am trong C99/C11 */
    printf("[7] C99 neg div/mod: (-7)/2 = %d, (-7)%%2 = %d, 7%%(-2) = %d&#92;n",
           (-7) / 2, (-7) % 2, 7 % (-2));

    return 0;
}</code></pre>

<p><strong>5. Lời giải <code>q5.c</code></strong> — tổng kết đủ 6 lỗi đã sửa qua Đợt 1 và Đợt 2:</p>
<ul>
<li><strong>Lỗi 1 (Đợt 1 — lỗi biên dịch):</strong> <code>scoreDouble % 3</code> dùng <code>%</code> trên <code>double</code>. Sửa thành <code>scoreSum % 3</code> và xoá luôn dòng khai báo thừa <code>double scoreDouble = scoreSum;</code> để không phát sinh cảnh báo <code>-Wunused-variable</code>.</li>
<li><strong>Lỗi 2 (Đợt 1 — lỗi/cảnh báo):</strong> <code>18 &lt;= tempC &lt;= 28</code> nối chuỗi so sánh trái→phải nên luôn ra <code>1</code>. Sửa thành <code>18 &lt;= tempC &amp;&amp; tempC &lt;= 28</code>.</li>
<li><strong>Lỗi 3 (Đợt 1 — cảnh báo):</strong> <code>flags &amp; 4 == 4</code> tính <code>4 == 4</code> trước (thành <code>flags &amp; 1</code>). Sửa thành <code>(flags &amp; 4) == 4</code>.</li>
<li><strong>Lỗi 4 (Đợt 2 — sai im lặng):</strong> <code>flags &amp; tempOk</code> dùng <code>&amp;</code> bit nên <code>4 &amp; 1</code> ra <code>0</code>. Sửa thành <code>flags &amp;&amp; tempOk</code>.</li>
<li><strong>Lỗi 5 (Đợt 2 — sai im lặng):</strong> <code>(double)(scoreSum / quizCount)</code> ép kiểu quá muộn sau chia nguyên nên mất <code>.50</code>. Sửa thành <code>(double)scoreSum / quizCount</code>.</li>
<li><strong>Lỗi 6 (Đợt 1 — cảnh báo):</strong> <code>netScore =- penalty;</code> gán <code>-penalty</code> thay vì trừ. Sửa thành <code>netScore -= penalty;</code>.</li>
</ul>
<pre><code class="language-c">/*
 * Lab chuong 3 - Loi giai Nhiem vu 5 (q5.c): Phieu xet duyet muon kit IoT (da sua du 6 loi)
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q5 q5.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int scoreSum = 0;
    int quizCount = 1;
    int tempC = 0;
    int flags = 0;
    int penalty = 0;

    if (scanf("%d %d %d %d %d", &amp;scoreSum, &amp;quizCount, &amp;tempC, &amp;flags, &amp;penalty) != 5) {
        return 1;
    }

    int deskGroup = scoreSum % 3;
    double avg = (double)scoreSum / quizCount;
    int tempOk = (18 &lt;= tempC &amp;&amp; tempC &lt;= 28);
    int sensorReady = ((flags &amp; 4) == 4);
    int activeAndSafe = (flags &amp;&amp; tempOk);

    int netScore = scoreSum;
    netScore -= penalty;

    printf("Desk group: %d | Avg: %.2f | Net: %d&#92;n", deskGroup, avg, netScore);
    printf("Temp ok: %d | Sensor ready: %d&#92;n", tempOk, sensorReady);
    printf("Active &amp; safe: %d&#92;n", activeAndSafe);

    return 0;
}</code></pre>

<p><strong>Chạy máy chấm toàn bộ lời giải</strong> (đo trên máy soạn: macOS arm64, Apple clang 21.0.0):</p>
<pre><code class="language-bash">bash cham.sh</code></pre>
<div class="out">=== q1 (q1.c) ===
  [DAT]  q1-1
  [DAT]  q1-2
  [DAT]  q1-3
=== q2 (q2.c) ===
  [DAT]  q2-1
  [DAT]  q2-2
  [DAT]  q2-3
=== q3 (q3.c) ===
  [DAT]  q3-1
  [DAT]  q3-2
  [DAT]  q3-3
=== q4 (q4.c) ===
  [DAT]  q4-1
  [DAT]  q4-2
  [DAT]  q4-3
=== q5 (q5.c) ===
  [DAT]  q5-1
  [DAT]  q5-2
----------------------------------------
KET QUA: 14/14 test DAT</div>
<p><strong>Vì sao chọn cách viết này:</strong> Mọi biến cục bộ đều khởi tạo ngay lúc khai báo, mọi <code>scanf</code> đều kiểm tra số lượng đọc được, mọi thao tác bit đều dùng <code>unsigned int</code> kèm ngoặc tròn rõ ràng, mọi phép ép kiểu đặt trước phép chia gây mất mát, và mọi toán tử gây tác dụng phụ (<code>++</code>) đứng riêng câu lệnh — bảo đảm 0 cảnh báo, 0 UB trên cả clang macOS, Linux GCC lẫn Windows MinGW/Dev-C++.</p>
</details>

<h3>🚀 Thử thách thêm</h3>
<p>Đã đạt 14/14? Thử thêm 3 bài sâu hơn đúng phạm vi Chương 3 (vẫn chưa cần vòng lặp):</p>
<ol>
<li><strong>Gói màu RGB vào một số nguyên 24-bit rồi bung ngược lại:</strong> Viết chương trình <code>rgb_pack.c</code> đọc 3 số nguyên <code>r</code>, <code>g</code>, <code>b</code> (mỗi số trong <code>0..255</code>), gói thành <code>unsigned int rgb = ((unsigned int)r &lt;&lt; 16) | ((unsigned int)g &lt;&lt; 8) | (unsigned int)b;</code>, in mã màu <code>#%06X</code>, rồi tách ngược lại <code>r2 = (rgb &gt;&gt; 16) &amp; 0xFFU</code>, <code>g2 = (rgb &gt;&gt; 8) &amp; 0xFFU</code>, <code>b2 = rgb &amp; 0xFFU</code>. <em>Đạt khi:</em> nhập <code>255 128 16</code> in ra <code>#FF8010</code> và tách lại đúng <code>255 128 16</code> với 0 cảnh báo.</li>
<li><strong>Làm tròn đối xứng cho cả số âm không cần <code>&lt;math.h&gt;</code>:</strong> Để ý rằng <code>(int)(x + 0.5)</code> chỉ đúng với <code>x &gt;= 0</code>, còn với <code>x = -3.7</code> nó ra <code>(int)(-3.2) = -3</code> thay vì <code>-4</code>! Chỉ dùng biểu thức Chương 3 (hoặc toán tử ba ngôi <code>?:</code> trong bảng ưu tiên slide 60), hãy viết công thức cộng <code>+0.5</code> khi <code>x &gt;= 0</code> và cộng <code>-0.5</code> khi <code>x &lt; 0</code>. <em>Đạt khi:</em> chương trình thử nghiệm in ra đúng <code>3.7 -&gt; 4</code>, <code>3.4 -&gt; 3</code>, <code>-3.7 -&gt; -4</code> và <code>-3.4 -&gt; -3</code>.</li>
<li><strong>Soi từng nấc nâng kiểu của biểu thức trộn kiểu bằng <code>sizeof</code>:</strong> Viết chương trình 12 dòng dựng lại đúng biểu thức slide 58: <code>3*n + 620*t - 3*x</code> (với <code>int n = 3; long t = 123; double x = 5.3;</code>), in <code>(int)sizeof(...)</code> của từng cụm con (<code>3*n</code>, <code>620*t</code>, <code>3*n + 620*t</code>, và cả biểu thức) cùng kết quả cuối <code>76253.10</code>. <em>Đạt khi:</em> bạn thấy kích thước kết quả trung gian leo từng bậc từ <code>sizeof(int)</code> lên <code>sizeof(long)</code> rồi lên <code>sizeof(double)</code> (8 byte) ngay trên máy mình.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p><strong>Lab này ứng với việc gì khi đi làm:</strong> Các toán tử Chương 3 không chỉ để qua bài thi — chúng chạy mỗi giây trong sản phẩm thật ở cả C, Java lẫn Node.js/TypeScript. Trên <strong>cuongthai.com</strong>, cổng AI và bộ giới hạn tần suất (rate-limiter) dùng biểu thức đoản mạch để chặn chia cho 0 và bảo vệ kiểm tra trước khi đọc trường dữ liệu tuỳ chọn; còn sự cố thật ngày 18/08/2026 trên cuongthai.com chứng minh đúng bài học của Nhiệm vụ 5: build xanh không lỗi không có nghĩa là phần mềm chạy đúng nếu thiếu lớp kiểm thử tự động kiểm tra output thật. Ở mảng lập trình nhúng/IoT và hệ thống Linux, mọi thanh ghi điều khiển phần cứng hay cờ mở tệp (<code>O_RDWR | O_CREAT</code>, quyền <code>0755</code>) đều thao tác hằng ngày bằng đúng bộ tứ <code>|=</code>, <code>&amp;= ~</code>, <code>^=</code>, và <code>(flags &amp; MASK) != 0</code> mà bạn vừa viết ở <code>q4.c</code>.</p>
<p><strong>3 câu phỏng vấn fresher hay gặp (kèm hướng trả lời gọn):</strong></p>
<ol>
<li><strong>"Khác nhau giữa <code>&amp;</code> và <code>&amp;&amp;</code> trong C là gì?"</strong>
  <br><em>Trả lời mẫu:</em> <code>&amp;</code> là phép AND theo từng bit — luôn tính cả hai vế, không đoản mạch, ghép từng cặp bit tương ứng (<code>2 &amp; 1 == 0</code>), và có độ ưu tiên thấp hơn <code>==</code>. <code>&amp;&amp;</code> là phép AND logic — coi 0 là sai và khác 0 là đúng, luôn trả về <code>1</code> hoặc <code>0</code> (<code>2 &amp;&amp; 1 == 1</code>), và đoản mạch dừng ngay nếu vế trái bằng <code>0</code>.</li>
<li><strong>"Vì sao <code>i = i++ + ++i;</code> không có đáp án đúng trong C, và <code>y = x++;</code> khác gì <code>y = ++x;</code>?"</strong>
  <br><em>Trả lời mẫu:</em> Khi đứng ở câu lệnh sạch, <code>y = x++</code> lấy giá trị cũ của <code>x</code> rồi mới tăng <code>x</code> lên 1, còn <code>y = ++x</code> tăng <code>x</code> trước rồi mới trả giá trị mới. Việc sửa cùng một biến hơn một lần trong cùng một biểu thức (<code>i = i++ + ++i</code>) là hành vi không xác định (UB) — chuẩn C cho phép ra kết quả bất kỳ, nên mã thực tế phải tách thành các câu lệnh riêng.</li>
<li><strong>"Vì sao <code>(double)(a / b)</code> sai khi tính trung bình hai số nguyên, và tại sao <code>if (n != 0 &amp;&amp; sum / n &gt;= 5)</code> không bị lỗi chia cho 0 khi <code>n == 0</code>?"</strong>
  <br><em>Trả lời mẫu:</em> Nâng cấp kiểu xảy ra cục bộ cho từng toán tử: bên trong <code>(a / b)</code> hai toán hạng đều là <code>int</code> nên phép chia nguyên đã cắt bỏ phần thập phân trước khi <code>(double)</code> chạy; muốn đúng phải ép một toán hạng trước khi chia: <code>(double)a / b</code>. Còn trong <code>n != 0 &amp;&amp; sum / n &gt;= 5</code>, toán tử <code>&amp;&amp;</code> đoản mạch dừng ngay khi vế trái bằng <code>0</code> nên vế phải <code>sum / n</code> hoàn toàn không được thực thi khi <code>n == 0</code>.</li>
</ol>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Expression &amp; ALU (Biểu thức &amp; Khối số học-logic)</span><span class="v">Tổ hợp hợp lệ của hằng, biến, toán tử và hàm trả về đúng một giá trị; được thực thi bởi mạch ALU trong CPU.</span></div>
<div class="kv"><span class="k">Implicit type promotion (Nâng kiểu ngầm định)</span><span class="v">Trình biên dịch tự động nâng toán hạng bậc thấp lên bậc cao theo cầu thang <code>char → int → long → float → double</code> trước mỗi phép toán hai ngôi.</span></div>
<div class="kv"><span class="k">Explicit type cast (Ép kiểu tường minh)</span><span class="v">Toán tử một ngôi <code>(kiểu)toán_hạng</code> đổi kiểu tạm thời cho đúng phép toán đó mà không làm thay đổi biến gốc.</span></div>
<div class="kv"><span class="k">Truncation vs. Rounding (Cắt cụt vs Làm tròn)</span><span class="v">Chuyển <code>double</code> sang <code>int</code> cắt bỏ phần lẻ về phía 0 (<code>3.99 → 3</code>, <code>-3.99 → -3</code>); muốn làm tròn số không âm dùng <code>(int)(x + 0.5)</code>.</span></div>
<div class="kv"><span class="k">Short-circuit evaluation (Đánh giá đoản mạch)</span><span class="v"><code>&amp;&amp;</code> dừng ngay khi vế trái bằng <code>0</code>; <code>||</code> dừng ngay khi vế trái khác <code>0</code> — bỏ qua vế phải và giúp chặn lỗi chia cho 0.</span></div>
<div class="kv"><span class="k">Bitmask &amp; Bitwise operators (Mặt nạ bit &amp; Toán tử bit)</span><span class="v">Thao tác trên từng bit (<code>&amp; | ^ ~ &lt;&lt; &gt;&gt;</code>) của số <code>unsigned</code> để kiểm tra, bật, tắt hoặc lật các lá cờ trạng thái phần cứng.</span></div>
<div class="kv"><span class="k">Precedence &amp; Associativity (Ưu tiên &amp; Tính kết hợp)</span><span class="v">Độ ưu tiên quyết định toán tử nào chạy trước; tính kết hợp phá hoà cùng bậc (<code>* / %</code> và quan hệ đi trái→phải; một ngôi và gán đi phải→trái).</span></div>
<div class="kv"><span class="k">Compound assignment &amp; lvalue (Gán rút gọn &amp; Vế trái gán được)</span><span class="v">Nhóm gán gộp phép toán (<code>+= -= *= /= %= &amp;= |= ^= &lt;&lt;= &gt;&gt;=</code>), luôn đòi hỏi một biến chứa được giá trị (lvalue) ở bên trái.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Đọc mọi biểu thức C theo đúng hai câu hỏi: <strong>toán tử nào kết hợp trước?</strong> (ưu tiên &amp; tính kết hợp) rồi <strong>hai toán hạng của nó kiểu gì?</strong> (nâng kiểu cục bộ &amp; ép kiểu).</li>
<li>Ép kiểu <em>trước</em> phép chia nguyên (<code>(double)a / b</code>), chỉ dùng <code>%</code> trên số nguyên, nhớ quy tắc chia/dư số âm cắt về 0 của C99/C11, và tuyệt đối không sửa cùng một biến hai lần trong cùng một biểu thức.</li>
<li>Viết điều kiện sạch: cấm nối chuỗi <code>a &lt;= x &lt;= b</code>, chuẩn hoá cờ khác 0 bằng <code>!!x</code>, và luôn đặt chốt kiểm chia cho 0 bên trái <code>&amp;&amp;</code>.</li>
<li>Dùng <code>unsigned int</code> cho bitmask/dịch bit, và LUÔN bọc ngoặc tròn quanh phép kiểm bit (<code>(flags &amp; MASK) == MASK</code>) vì <code>&amp;</code> nằm dưới <code>==</code>.</li>
<li>Bước tiếp theo: làm ngay <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-3-quiz">Quiz chương 3</a> để chốt lý thuyết, rồi bước sang <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-1-re-nhanh">Chương 4 — Cấu trúc điều khiển</a>. Sau này muốn đào sâu mạch ALU, thanh ghi nhúng hay kỹ năng gỡ lỗi có phương pháp, bạn có thể xem thêm <a href="/courses/computer-organization-and-architecture">Kiến trúc &amp; Tổ chức Máy tính (CEA)</a>, <a href="/courses/nhung-iot-chuyen-sau">Điện tử, Lập trình Nhúng &amp; IoT</a> và <a href="/courses/debug-co-phuong-phap">Gỡ lỗi có phương pháp</a>.</li>
</ul>
<a class="link-card codelab" href="/code-lab/c?ref=%2Fcourses%2Fprogramming-fundamentals%2Flearn&amp;reflabel=PRF192%20%E2%80%94%20C%C6%A1%20s%E1%BB%9F%20l%E1%BA%ADp%20tr%C3%ACnh" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Thực hành trên trình duyệt: Code Lab C (PRF192)</span><span class="lc-sub">Luyện thêm các bài biểu thức và toán tử C chạy thẳng trên trình duyệt bất cứ khi nào muốn ôn nhanh cho PE.</span></span>
</a>
<a class="link-card" href="https://en.cppreference.com/w/c" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">cppreference — Tài liệu chuẩn ngôn ngữ C</span><span class="lc-sub">Tài liệu chuẩn C11 chính thống về bảng thứ tự ưu tiên toán tử, nâng cấp số nguyên, chuyển kiểu số học và toán tử bit.</span></span>
</a>
<a class="link-card" href="https://en.cppreference.com/w/c/io/fscanf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">cppreference — Đặc tả định dạng scanf / fscanf</span><span class="lc-sub">Tra cứu nhanh %d, %u, %lf và cách kiểm tra giá trị trả về khi đọc nhiều kiểu số trong đề PE.</span></span>
</a>
<a class="link-card" href="https://gcc.gnu.org/onlinedocs/gcc/Warning-Options.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu GCC — Các cờ cảnh báo (-Wall -Wextra)</span><span class="lc-sub">Giải thích -Wparentheses và các cảnh báo giúp bắt sớm lỗi ưu tiên toán tử như flags &amp; 4 == 4 trước khi nộp bài.</span></span>
</a>
</div>
`,
};
