/**
 * PRF192 — 🧪 Lab 2 — Variables, data types, ASCII & formatted scanf/printf (PE drill) / 🧪 Lab 2 — Biến, kiểu dữ liệu, ASCII & nhập/xuất scanf/printf (luyện PE)
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-prf192/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (soat/prf192-lab-2.v*.md). Ghép bằng ghep-lab-academy.mjs 2026-12-06T22:49.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-prf192/chay/prf192-lab-2/. SINH LẠI bằng ghep.mjs của làn — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 2 — Variables, data types, ASCII & formatted scanf/printf (PE drill)|||🧪 Lab 2 — Biến, kiểu dữ liệu, ASCII & nhập/xuất scanf/printf (luyện PE)",
  slug: "prf192-lab-2",
  type: 'EXERCISE',
  description: "Buổi luyện thực hành kiểu đề PE chấm máy cho Chương 2 PRF192: 5 bài C trên bối cảnh LabFlow kèm máy chấm cham.sh (13 test), khảo sát sizeof/bù 2/IEEE-754/ASLR bằng type_probe.c, và chẩn đoán 6 lỗi kinh điển Chương 2.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Practical Lab · Variables, Data Types &amp; Formatted I/O (PE Drill)</span>
<h2>Store the right type, read the right address, print the exact format: Chapter 2 PE drill on LabFlow</h2>
<p class="lead">Almost every "tricky" Practical Exam (PE) failure in Chapter 2 comes from one of six quiet C rules: integer division silently dropping decimals, forgetting <code>&amp;</code> in <code>scanf</code>, using <code>%f</code> instead of <code>%lf</code> for a <code>double</code>, leaving a stray newline in the input buffer before <code>%c</code>, choosing a 32-bit signed <code>int</code> for numbers above <code>INT_MAX</code> (<code>2,147,483,647</code>), or writing a sloppy <code>#define</code> macro. In this hands-on lab, you will build four LabFlow console utilities from PE-style starter templates, extend and run a live probe to measure real type sizes, two's complement bits, IEEE-754 rounding, and RAM addresses on your machine, and rescue a teammate's broken IoT fee calculator packed with six classic Chapter 2 bugs.</p>

<h3>🎬 Scenario</h3>
<p>In <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-1">Lab 1</a>, your team verified that the LabFlow C prototype compiles cleanly and exits with code <code>0</code>. Now it is week 2, and real numbers are flowing into <strong>LabFlow</strong> (the FPTU lab booking and IoT equipment lending system): room usage minutes, student headcounts, uppercase zone badges, 10-digit hardware asset IDs above 2.1 billion, bitmask status flags, and temperature sensor readings. Meanwhile, the <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-final-exam-pe">PRF192 Practical Exam (PE)</a> (85 minutes, 30% of the course, coursework column, CLO2–CLO8) directly tests <strong>CLO2</strong> — declarations, data types, expressions, casting, and exact <code>scanf</code>/<code>printf</code> specifiers — under an automated output grader where one extra space or a wrong decimal digit costs the test. To make things urgent, a teammate just pushed <code>q5.c</code> for IoT kit fee billing, and it will not even compile.</p>
<p>Before starting, make sure you have reviewed all five Chapter 2 foundations: <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-0a-slides-bien-kieu-du-lieu">2.0a — Variables, data types &amp; memory representation (slides 1–22)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-0b-slides-literal-hang-nhap-xuat">2.0b — Declarations, literals, named constants &amp; formatted I/O (slides 23–44)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-1-bien-hang">2.1 — Variables &amp; constants</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-2-kieu-du-lieu">2.2 — Data types &amp; memory storage</a>, and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-3-scanf-printf">2.3 — Input/output with scanf &amp; printf</a>. Estimated time: <strong>70–90 minutes</strong>.</p>

<div class="callout ok"><p><strong>Everyday mental models before you touch the keyboard:</strong></p>
<ul>
<li><strong>Variable &amp; Data Type (Labelled box):</strong> A variable is a rented locker in RAM with a name tag; its data type is the shape of the locker. An <code>int</code> locker holds whole numbers only (putting <code>90 / 60</code> inside throws away the <code>.5</code>); a <code>signed char</code> 1-byte locker only fits <code>-128..127</code> (note: whether plain <code>char</code> is signed <code>-128..127</code> or unsigned <code>0..255</code> depends on the platform).</li>
<li><strong><code>scanf("%d", &amp;x)</code> vs. <code>printf("%d", x)</code> (Delivery address vs. reading aloud):</strong> <code>scanf</code> must write new bytes <em>into</em> your locker, so you hand it your home address (<code>&amp;x</code>) like giving a courier your street address. <code>printf</code> only reads the value to announce it on screen, so a copy of <code>x</code> is enough (no <code>&amp;</code>).</li>
<li><strong>Input buffer &amp; the <code>" %c"</code> trap (Mailbox at the gate):</strong> When you type <code>204</code> and press <code>Enter</code>, the keyboard drops <code>'2'</code>, <code>'0'</code>, <code>'4'</code>, and <code>'&#92;n'</code> into the input buffer. <code>%d</code> reads <code>204</code> and leaves <code>'&#92;n'</code> sitting in the mailbox. Numeric specifiers skip leading whitespace, but plain <code>%c</code> grabs that leftover <code>'&#92;n'</code> immediately unless you write a leading space: <code>" %c"</code>.</li>
<li><strong>Conversion specifiers (Translators):</strong> The keyboard and screen only speak <em>characters</em> (ASCII), while the CPU only computes on <em>binary numbers</em>. Specifiers (<code>%d</code>, <code>%u</code>, <code>%lf</code>, <code>%c</code>, <code>%X</code>) are the translators between the two worlds.</li>
</ul></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1 · q1.c</span><span class="lz-t">Constants &amp; integer division</span><span class="lz-d">Use <code>const</code>, parenthesised <code>#define</code>, casting to avoid <code>int / int</code> truncation, <code>%.2f</code>, and <code>%%</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 2 · q2.c</span><span class="lz-t">ASCII math &amp; <code>" %c"</code> buffer</span><span class="lz-d">Read mixed <code>int</code> and <code>char</code> safely across newlines, shift case by <code>+32</code>, and decode <code>'0'..'9'</code> via <code>- '0'</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 3 · q3.c</span><span class="lz-t"><code>unsigned</code>, bases &amp; escapes</span><span class="lz-d">Handle asset IDs above <code>INT_MAX</code> with <code>%u</code>, print <code>%d/%o/%X</code>, align columns, and escape <code>&#92;&#92;</code> and <code>&#92;"</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 4 · q4.c + probe</span><span class="lz-t">Assignment &amp; memory probe</span><span class="lz-d">Prove one-way right-to-left copy with <code>%lf</code>, then observe real <code>sizeof</code>, <code>&lt;limits.h&gt;</code>, 2's complement, and IEEE-754.</span></div>
<div class="lz-step"><span class="lz-k">Task 5 · q5.c</span><span class="lz-t">Incident: 6 Chapter 2 bugs</span><span class="lz-d">Triage and fix 6 classic Chapter 2 bugs across compiler errors, warnings, and silent runtime/output failures.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Keyboard (ASCII)</span><span class="lz-v">Pressing <code>2</code>, <code>0</code>, <code>4</code>, <code>Enter</code> puts four character bytes (<code>50</code>, <code>48</code>, <code>52</code>, <code>10</code>) into the <code>stdin</code> input buffer.</span></div>
<div class="lz-layer"><span class="lz-k">2. scanf + &amp;address</span><span class="lz-v"><code>scanf</code> translates characters into binary according to the format string (<code>%d</code>, <code>%lf</code>, <code>" %c"</code>) and writes them to the RAM address <code>&amp;var</code>.</span></div>
<div class="lz-layer"><span class="lz-k">3. RAM (Binary + Type)</span><span class="lz-v">Every variable occupies <code>sizeof(type)</code> bytes: integers in two's complement (or unsigned), reals in IEEE-754, <code>char</code> as 1-byte ASCII code.</span></div>
<div class="lz-layer"><span class="lz-k">4. ALU / FPU</span><span class="lz-v">Integer operators run in the integer ALU (truncating <code>int / int</code>); floating-point operators run in the FPU (requiring at least one <code>double</code>/<code>float</code> operand).</span></div>
<div class="lz-layer"><span class="lz-k">5. printf → Screen</span><span class="lz-v"><code>printf</code> converts binary values back into characters using exact width/precision (<code>%5d</code>, <code>%10.2f</code>) and escape sequences (<code>&#92;n</code>, <code>&#92;&#92;</code>, <code>&#92;"</code>).</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>After finishing this lab, you can honestly check off these core Chapter 2 skills:</p>
<ul>
<li>I can declare, initialise, and name variables consistently (<code>camelCase</code>, valid identifiers, no C keywords) and explain the difference between <code>const</code> and <code>#define</code> (macro replacement).</li>
<li>I can choose safe numeric types (<code>int</code>, <code>unsigned int</code>, <code>double</code>, <code>char</code>) using <code>sizeof</code> and <code>&lt;limits.h&gt;</code>, and prevent integer division truncation by casting before dividing.</li>
<li>I can perform ASCII character arithmetic (<code>c + 32</code>, <code>c - 'A' + 1</code>, <code>c - '0'</code>) and avoid the leftover-newline trap with <code>scanf(" %c", &amp;ch)</code>.</li>
<li>I can format aligned multi-base output (<code>%u</code>, <code>%d</code>, <code>%o</code>, <code>%X</code>, <code>%5d</code>, <code>%10.2f</code>, <code>%%</code>) and print literal backslashes and quotes (<code>&#92;&#92;</code>, <code>&#92;"</code>) accurately for a PE machine grader.</li>
<li>I can diagnose and fix six classic Chapter 2 bugs across compiler errors, <code>-Wall -Wextra</code> warnings, exit-code failures, and silent wrong-output diffs.</li>
</ul>
<div class="callout ok"><p><strong>Done when (whole lab):</strong></p><ul>
<li>All five programs <code>q1.c</code> through <code>q5.c</code> (plus <code>type_probe.c</code>) compile cleanly with <code>gcc -std=c11 -Wall -Wextra</code> producing <strong>0 errors and 0 warnings</strong>.</li>
<li>Running <code>bash cham.sh</code> passes <strong>13/13 tests</strong> (<code>KET QUA: 13/13 test DAT</code>).</li>
<li>You have extended <code>type_probe.c</code> with <code>sizeof(long long)</code> and <code>sizeof(3.14f)</code>, run <code>./type_probe</code> twice in Task 4B, recorded your machine's measured sizes/outputs (<code>0xF5</code> as <code>245</code> vs. <code>-11</code>, <code>float</code> precision loss vs. <code>double</code>, <code>0.1 + 0.2 == 0.3</code> evaluating to <code>0</code>), and read the printed RAM addresses across both runs.</li>
<li>You have diagnosed and fixed all six Chapter 2 bugs in <code>q5.c</code> in Task 5 without running undefined-behavior code (missing <code>&amp;</code>).</li>
</ul></div>

<h3>🧰 Setup</h3>
<p>You need a C11 compiler: <strong>Dev-C++</strong> (MinGW/TDM-GCC) or <strong>VS Code + MinGW-w64</strong> on Windows, Xcode Command Line Tools (<code>gcc</code>/<code>clang</code>) on macOS, or GCC on Linux. If you have not installed one yet, follow <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-0-5-cai-dat-moi-truong">Lesson 0.5 — Installing Dev-C++ / VS Code</a> first and check <code>gcc --version</code>.</p>
<p class="note-ct">All code, compiler diagnostics, probe measurements, and outputs in this lab were compiled and run for real on the authoring machine (<strong>macOS arm64, Apple clang 21.0.0</strong>, where <code>gcc</code> invokes clang). On Windows with <strong>GCC/MinGW (Dev-C++)</strong> or Linux GCC, warning wording will differ and some clang warnings may not appear — if a warning does not appear on GCC, audit every <code>scanf</code> and division line by hand. Also note: on macOS arm64 <code>sizeof(long)</code> is <code>8</code> bytes, whereas on Windows MinGW64 it is typically <code>4</code> bytes, and the range of plain <code>char</code> also varies by platform (<code>-128..127</code> on macOS/x86 Windows vs. <code>0..255</code> on ARM Linux/Raspberry Pi); to stay 100% portable across older MinGW builds, this lab avoids <code>%zu</code> and <code>%lld</code> by casting <code>(int)sizeof(...)</code> with <code>%d</code> and using <code>unsigned int</code> with <code>%u</code>. Finally, when redirecting input (<code>./q1 &lt; tests/q1-1.in</code>), typed characters are not echoed on screen; when typing manually, you will see both your input and the output.</p>

<p><strong>Step 1 — Build the complete starter kit directly in your terminal</strong> (macOS Terminal, Linux Terminal, or <strong>Git Bash</strong> on Windows). Copy and run this single command block — it creates <code>prf192-lab-2/</code> with every starter file (<code>q1.c</code>–<code>q5.c</code>, <code>type_probe.c</code>), the local PE grader (<code>cham.sh</code>), and all 13 test pairs (<code>tests/*.in</code> and <code>tests/*.ans</code>):</p>
<pre><code class="language-bash">mkdir -p prf192-lab-2/tests &amp;&amp; cd prf192-lab-2
cat &gt; cham.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
# May cham nho kieu PE cho Lab chuong 2 (chay tren macOS / Linux / Git Bash Windows)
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
 * Lab chuong 2 - Nhiem vu 1 (q1.c): Phieu tinh phi phong lab LabFlow
 * Luyen: const, #define co ngoac, tranh bay chia nguyen, printf %.2f va %%
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q1 q1.c
 */
#include &lt;stdio.h&gt;

/* TODO: Dinh nghia macro MINUTES_PER_HOUR bang (60.0) (khong dau =, khong dau ;) */

int main(void) {
    /* TODO: Khai bao hang const double HOURLY_RATE = 25000.0 va VAT_RATE = 0.08 */
    int totalMinutes = 0;
    int numStudents = 1;

    if (scanf("%d %d", &amp;totalMinutes, &amp;numStudents) != 2) {
        return 1;
    }

    /*
     * TODO:
     * 1. Tinh hours = (double)totalMinutes / MINUTES_PER_HOUR (tranh chia nguyen!)
     * 2. Tinh subtotal = hours * HOURLY_RATE
     * 3. Tinh totalFee = subtotal * (1.0 + VAT_RATE)
     * 4. Tinh perStudent = totalFee / numStudents
     * 5. In dung 4 dong (moi dong ket thuc bang '&#92;n', dung %% de in dau %):
     *    Duration: &lt;hours %.2f&gt; hours
     *    Subtotal: &lt;subtotal %.2f&gt; VND
     *    Total (incl. 8% VAT): &lt;totalFee %.2f&gt; VND
     *    Per student: &lt;perStudent %.2f&gt; VND
     */

    (void)totalMinutes;
    (void)numStudents;
    return 0;
}
EOF
cat &gt; q2.c &lt;&lt;'EOF'
/*
 * Lab chuong 2 - Nhiem vu 2 (q2.c): Giai ma the thiet bi LabFlow (ASCII &amp; bo dem scanf)
 * Luyen: char la so nguyen ASCII, '0'/'A'/'a', scanf(" %c", &amp;ch) tranh ENTER sot
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q2 q2.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int labId = 0;
    char zoneUpper = 'A';
    char slotDigit = '0';

    /*
     * TODO 1: Doc labId (int), zoneUpper (char), slotDigit (char) bang scanf.
     * Chu y: dat dau cach truoc %c (" %c") de bo qua ky tu '&#92;n' con sot trong bo dem!
     * Kiem tra gia tri tra ve cua scanf; neu doc thieu thi return 1;
     */

    /*
     * TODO 2:
     * 1. Tinh zoneLower = (char)(zoneUpper + 32)
     * 2. Tinh zoneRank  = zoneUpper - 'A' + 1
     * 3. Tinh slotValue = slotDigit - '0'
     * 4. Tinh slotCode  = labId * 10 + slotValue
     * 5. In dung 3 dong:
     *    Zone: &lt;zoneUpper&gt; (ASCII &lt;ma&gt;) -&gt; lower: &lt;zoneLower&gt; (ASCII &lt;ma&gt;), rank: &lt;zoneRank&gt;
     *    Digit char: '&lt;slotDigit&gt;' (ASCII &lt;ma&gt;) -&gt; numeric value: &lt;slotValue&gt;
     *    Slot code: &lt;slotCode&gt;
     */

    (void)labId;
    (void)zoneUpper;
    (void)slotDigit;
    return 0;
}
EOF
cat &gt; q3.c &lt;&lt;'EOF'
/*
 * Lab chuong 2 - Nhiem vu 3 (q3.c): Bang hoa don &amp; duong dan log LabFlow
 * Luyen: unsigned int (%u), da he co so (%d/%o/%X), can cot printf, escape sequence
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q3 q3.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    unsigned int assetId = 0U;
    int statusFlags = 0;
    double unitPrice = 0.0;
    int qty = 0;

    /*
     * TODO 1: Doc 4 gia tri assetId (%u), statusFlags (%d), unitPrice (%lf), qty (%d)
     * bang scanf; neu doc duoi 4 gia tri thi return 1;
     */

    /*
     * TODO 2:
     * 1. Tinh total = unitPrice * qty
     * 2. In dung 5 dong (can cot: qty dung %5d, unitPrice va total dung %10.2f):
     *    Asset ID: &lt;assetId&gt;
     *    Flags: dec=&lt;dec&gt; | oct=&lt;oct&gt; | hex=&lt;HEX&gt;
     *    Table: |&lt;qty %5d&gt;|&lt;unitPrice %10.2f&gt;|&lt;total %10.2f&gt;|
     *    Quote: "LabFlow" (100% verified)
     *    Log path: C:&#92;LabFlow&#92;new&#92;table.txt
     */

    (void)assetId;
    (void)statusFlags;
    (void)unitPrice;
    (void)qty;
    return 0;
}
EOF
cat &gt; q4.c &lt;&lt;'EOF'
/*
 * Lab chuong 2 - Nhiem vu 4A (q4.c): Hieu chinh nhiet do cam bien LabFlow
 * Luyen: phep gan mot chieu (sao chep phai -&gt; trai), double (%lf), tranh chia nguyen 9/5
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q4 q4.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    double tempC = 0.0;
    double offsetC = 0.0;

    /*
     * TODO 1: Doc tempC va offsetC bang scanf("%lf %lf", &amp;tempC, &amp;offsetC).
     * Neu scanf != 2 thi return 1;
     */

    /*
     * TODO 2:
     * 1. Sao chep: double originalC = tempC;
     * 2. Cap nhat: tempC = tempC + offsetC; (originalC KHONG doi theo tempC)
     * 3. Doi do F: originalF = originalC * 9.0 / 5.0 + 32.0
     *              adjustedF = tempC * 9.0 / 5.0 + 32.0
     * 4. Tinh deltaF = adjustedF - originalF
     * 5. In dung 4 dong (tat ca dung %.2f):
     *    Original: &lt;originalC&gt; C
     *    Adjusted: &lt;tempC&gt; C
     *    Fahrenheit: &lt;adjustedF&gt; F
     *    Delta F: &lt;deltaF&gt; F
     */

    (void)tempC;
    (void)offsetC;
    return 0;
}
EOF
cat &gt; q5.c &lt;&lt;'EOF'
/*
 * Lab chuong 2 - Nhiem vu 5 (q5.c): Phieu muon kit IoT LabFlow (CO SAN 6 LOI CHUONG 2!)
 * Nhiem vu: chan doan va sua du 6 loi de bien dich 0 canh bao va dat 2/2 test.
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q5 q5.c
 */
#include &lt;stdio.h&gt;
#define DISCOUNT_RATIO 1/5;

int main(void) {
    int room = 0;
    char tier = '?';
    Double rate = 0.0;
    int hours = 0;
    int members = 1;

    if (scanf("%d", room) != 1) {
        return 1;
    }
    if (scanf("%c", &amp;tier) != 1) {
        return 1;
    }
    if (scanf("%f", &amp;rate) != 1) {
        return 1;
    }
    if (scanf("%d %d", &amp;hours, &amp;members) != 2) {
        return 1;
    }

    double grossCost = rate * hours;
    double discount = DISCOUNT_RATIO * grossCost;
    double netCost = grossCost - discount;
    double avgHours = hours / members;

    printf("Room: DE-%d | Tier: %c&#92;n", room, tier);
    printf("Gross: %.2f | Discount (20%%): %.2f&#92;n", grossCost, discount);
    printf("Net: %.2f | Avg hours/member: %.2f&#92;n", netCost, avgHours);

    return 0;
}
EOF
cat &gt; type_probe.c &lt;&lt;'EOF'
/*
 * Lab chuong 2 - Nhiem vu 4B (type_probe.c): Khao sat kich thuoc, mien gia tri, bu 2 &amp; IEEE-754
 * Bien dich: gcc -std=c11 -Wall -Wextra -o type_probe type_probe.c
 * Chay:      ./type_probe
 */
#include &lt;stdio.h&gt;
#include &lt;limits.h&gt;

int main(void) {
    int i1 = 10;
    int i2 = 20;
    double d1 = 3.5;

    /* 1. Kich thuoc byte va mien gia tri tu &lt;limits.h&gt; */
    printf("=== 1. sizeof &amp; &lt;limits.h&gt; ===&#92;n");
    printf("char   : %d byte  (%d .. %d)&#92;n", (int)sizeof(char), CHAR_MIN, CHAR_MAX);
    printf("short  : %d byte  (%d .. %d)&#92;n", (int)sizeof(short), SHRT_MIN, SHRT_MAX);
    printf("int    : %d byte  (%d .. %d)&#92;n", (int)sizeof(int), INT_MIN, INT_MAX);
    printf("uint   : %d byte  (0 .. %u)&#92;n", (int)sizeof(unsigned int), UINT_MAX);
    printf("long   : %d byte&#92;n", (int)sizeof(long));
    printf("float  : %d byte&#92;n", (int)sizeof(float));
    printf("double : %d byte&#92;n", (int)sizeof(double));
    /* TODO (Phan B - Buoc 2): Du doan truoc, roi them 2 dong printf in (int)sizeof(long long) va (int)sizeof(3.14f) */

    /* 2. Cung mot day bit 1111 0101 (0xF5): unsigned char vs signed char (bu 2) */
    unsigned char rawUnsigned = 0xF5U;
    signed char rawSigned = (signed char)0xF5;
    printf("&#92;n=== 2. Same 8 bits 0xF5 (1111 0101) ===&#92;n");
    printf("unsigned char = %u&#92;n", (unsigned int)rawUnsigned);
    printf("signed char   = %d&#92;n", (int)rawSigned);

    /* 3. Do chinh xac float vs double &amp; bay 0.1 + 0.2 */
    float fBig = 123456789.0f;
    double dBig = 123456789.0;
    double sum = 0.1 + 0.2;
    printf("&#92;n=== 3. IEEE-754 precision ===&#92;n");
    printf("float  123456789.0f -&gt; %.1f&#92;n", fBig);
    printf("double 123456789.0  -&gt; %.1f&#92;n", dBig);
    printf("0.1 + 0.2           -&gt; %.17f (== 0.3? %d)&#92;n", sum, (sum == 0.3));

    /* 4. Dia chi RAM bang &amp; va %p (thuong doi moi lan chay neu bat ASLR) */
    printf("&#92;n=== 4. RAM addresses (&amp;) ===&#92;n");
    printf("i1=%d at %p (%d byte)&#92;n", i1, (void *)&amp;i1, (int)sizeof(i1));
    printf("i2=%d at %p (%d byte)&#92;n", i2, (void *)&amp;i2, (int)sizeof(i2));
    printf("d1=%.1f at %p (%d byte)&#92;n", d1, (void *)&amp;d1, (int)sizeof(d1));

    return 0;
}
EOF
cat &gt; tests/q1-1.ans &lt;&lt;'EOF'
Duration: 1.50 hours
Subtotal: 37500.00 VND
Total (incl. 8% VAT): 40500.00 VND
Per student: 10125.00 VND
EOF
cat &gt; tests/q1-1.in &lt;&lt;'EOF'
90 4
EOF
cat &gt; tests/q1-2.ans &lt;&lt;'EOF'
Duration: 0.75 hours
Subtotal: 18750.00 VND
Total (incl. 8% VAT): 20250.00 VND
Per student: 10125.00 VND
EOF
cat &gt; tests/q1-2.in &lt;&lt;'EOF'
45 2
EOF
cat &gt; tests/q1-3.ans &lt;&lt;'EOF'
Duration: 1.67 hours
Subtotal: 41666.67 VND
Total (incl. 8% VAT): 45000.00 VND
Per student: 15000.00 VND
EOF
cat &gt; tests/q1-3.in &lt;&lt;'EOF'
100 3
EOF
cat &gt; tests/q2-1.ans &lt;&lt;'EOF'
Zone: B (ASCII 66) -&gt; lower: b (ASCII 98), rank: 2
Digit char: '7' (ASCII 55) -&gt; numeric value: 7
Slot code: 2047
EOF
cat &gt; tests/q2-1.in &lt;&lt;'EOF'
204
B
7
EOF
cat &gt; tests/q2-2.ans &lt;&lt;'EOF'
Zone: A (ASCII 65) -&gt; lower: a (ASCII 97), rank: 1
Digit char: '0' (ASCII 48) -&gt; numeric value: 0
Slot code: 1050
EOF
cat &gt; tests/q2-2.in &lt;&lt;'EOF'
105
A
0
EOF
cat &gt; tests/q2-3.ans &lt;&lt;'EOF'
Zone: Z (ASCII 90) -&gt; lower: z (ASCII 122), rank: 26
Digit char: '9' (ASCII 57) -&gt; numeric value: 9
Slot code: 3189
EOF
cat &gt; tests/q2-3.in &lt;&lt;'EOF'
318
Z
9
EOF
cat &gt; tests/q3-1.ans &lt;&lt;'EOF'
Asset ID: 2345678901
Flags: dec=255 | oct=377 | hex=FF
Table: |    3|    125.50|    376.50|
Quote: "LabFlow" (100% verified)
Log path: C:&#92;LabFlow&#92;new&#92;table.txt
EOF
cat &gt; tests/q3-1.in &lt;&lt;'EOF'
2345678901 255 125.5 3
EOF
cat &gt; tests/q3-2.ans &lt;&lt;'EOF'
Asset ID: 3000000005
Flags: dec=65 | oct=101 | hex=41
Table: |   12|     49.25|    591.00|
Quote: "LabFlow" (100% verified)
Log path: C:&#92;LabFlow&#92;new&#92;table.txt
EOF
cat &gt; tests/q3-2.in &lt;&lt;'EOF'
3000000005 65 49.25 12
EOF
cat &gt; tests/q4-1.ans &lt;&lt;'EOF'
Original: 25.00 C
Adjusted: 27.50 C
Fahrenheit: 81.50 F
Delta F: 4.50 F
EOF
cat &gt; tests/q4-1.in &lt;&lt;'EOF'
25.0 2.5
EOF
cat &gt; tests/q4-2.ans &lt;&lt;'EOF'
Original: 0.00 C
Adjusted: -5.00 C
Fahrenheit: 23.00 F
Delta F: -9.00 F
EOF
cat &gt; tests/q4-2.in &lt;&lt;'EOF'
0.0 -5.0
EOF
cat &gt; tests/q4-3.ans &lt;&lt;'EOF'
Original: 36.50 C
Adjusted: 37.75 C
Fahrenheit: 99.95 F
Delta F: 2.25 F
EOF
cat &gt; tests/q4-3.in &lt;&lt;'EOF'
36.5 1.25
EOF
cat &gt; tests/q5-1.ans &lt;&lt;'EOF'
Room: DE-205 | Tier: A
Gross: 75000.00 | Discount (20%): 15000.00
Net: 60000.00 | Avg hours/member: 2.50
EOF
cat &gt; tests/q5-1.in &lt;&lt;'EOF'
205
A
15000.0
5 2
EOF
cat &gt; tests/q5-2.ans &lt;&lt;'EOF'
Room: DE-308 | Tier: S
Gross: 171503.50 | Discount (20%): 34300.70
Net: 137202.80 | Avg hours/member: 1.75
EOF
cat &gt; tests/q5-2.in &lt;&lt;'EOF'
308
S
24500.5
7 4
EOF</code></pre>

<div class="callout warn"><p><strong>Windows without Git Bash (Dev-C++ / CMD):</strong> We strongly recommend installing <strong>Git for Windows</strong> (which includes <strong>Git Bash</strong>) so you can run the single setup script above to generate all 13 test pairs automatically and run <code>bash cham.sh</code> for automated 13/13 grading (especially helpful for Task 5 Waves 2–3). If you must work without Git Bash:</p>
<ul>
<li><strong>Enable C11 &amp; warnings in Dev-C++:</strong> Pressing <code>F11</code> by default does <em>not</em> turn on <code>-Wall -Wextra</code>. Go to <strong>Tools → Compiler Options</strong>, tick <em>"Add the following commands when calling the compiler"</em>, enter <code>-std=c11 -Wall -Wextra</code>, and click OK.</li>
<li><strong>Create the starter &amp; test files:</strong> Create <code>prf192-lab-2</code> and <code>prf192-lab-2&#92;tests</code>. Save each <code>.c</code> file in Dev-C++ (<strong>File → New → Source File</strong>, strictly <code>.c</code>, never <code>.cpp</code> or <code>.c.txt</code>). For each of the 13 test pairs (<code>tests&#92;q1-1.in</code> / <code>.ans</code> through <code>q5-2.in</code> / <code>.ans</code>), copy the matching block from the script above into Notepad and save with <em>Save as type: All Files</em>.</li>
<li><strong>Compile &amp; diff automatically in CMD</strong> (from inside <code>prf192-lab-2</code>, instead of eyeballing screen output): run <code>gcc -std=c11 -Wall -Wextra -o q1.exe q1.c</code>, then <code>q1.exe &lt; tests&#92;q1-1.in &gt; out.txt</code>, check exit code with <code>echo %ERRORLEVEL%</code> (must be <code>0</code> — crucial for Task 5!), and compare exact output with <code>fc out.txt tests&#92;q1-1.ans</code> (<code>FC: no differences encountered</code> means PASS). Repeat for all 13 test pairs.</li>
</ul></div>

<p><strong>Step 2 — Verify your starter directory tree:</strong></p>
<pre><code class="language-text">prf192-lab-2/
├── cham.sh              # Local PE-style grader (13 tests for q1..q5)
├── q1.c                 # Task 1 starter (TODO: constants &amp; fee calculation)
├── q2.c                 # Task 2 starter (TODO: ASCII math &amp; scanf " %c")
├── q3.c                 # Task 3 starter (TODO: %u, %o/%X, column table &amp; escapes)
├── q4.c                 # Task 4A starter (TODO: right-to-left copy &amp; temp convert)
├── type_probe.c         # Task 4B memory/type probe (TODO: add long long &amp; 3.14f)
├── q5.c                 # Task 5 broken file (6 intentional Chapter 2 bugs)
└── tests/
    ├── q1-1.in/.ans ... q1-3.in/.ans
    ├── q2-1.in/.ans ... q2-3.in/.ans
    ├── q3-1.in/.ans, q3-2.in/.ans
    ├── q4-1.in/.ans ... q4-3.in/.ans
    └── q5-1.in/.ans, q5-2.in/.ans</code></pre>

<h3>🛠 Tasks</h3>
<p>Work through Tasks 1 to 5 in order. Do <strong>not</strong> print extra prompts like <code>"Nhap so: "</code> in <code>q1.c</code>–<code>q5.c</code> — machine-graded PE tests compare standard output character-by-character against <code>.ans</code>. Every <code>q*.c</code> file must end with <code>return 0;</code> on success (and <code>return 1;</code> only when <code>scanf</code> fails to read the required count).</p>

<h4>Task 1 — LabFlow room fee receipt with <code>const</code>, <code>#define</code>, and safe division (<code>q1.c</code>)</h4>
<p><strong>Why this task:</strong> Practises <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-1-bien-hang">Lesson 2.1</a> (variables, naming conventions, <code>const</code> vs. <code>#define</code>), <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-2-kieu-du-lieu">Lesson 2.2</a> (the integer division trap), and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-0b-slides-literal-hang-nhap-xuat">2.0b slides 34–38</a> (<code>#define</code> without <code>=</code> or <code>;</code>, parenthesised macro values, and printing a literal <code>%</code> with <code>%%</code>).</p>
<p><strong>What to do:</strong> Open <code>q1.c</code> and complete the <code>TODO</code> sections:</p>
<ol>
<li>Define the preprocessor macro <code>#define MINUTES_PER_HOUR (60.0)</code> right under <code>#include &lt;stdio.h&gt;</code> (no <code>=</code>, no trailing <code>;</code>).</li>
<li>Inside <code>main(void)</code>, declare two typed constants: <code>const double HOURLY_RATE = 25000.0;</code> and <code>const double VAT_RATE = 0.08;</code>.</li>
<li>After reading <code>totalMinutes</code> and <code>numStudents</code> (already provided), compute:
  <ul>
  <li><code>hours = (double)totalMinutes / MINUTES_PER_HOUR;</code> (casting prevents <code>int / int</code> truncation!)</li>
  <li><code>subtotal = hours * HOURLY_RATE;</code></li>
  <li><code>totalFee = subtotal * (1.0 + VAT_RATE);</code></li>
  <li><code>perStudent = totalFee / numStudents;</code></li>
  </ul>
</li>
<li>Print exactly 4 lines with 2 decimal places (<code>%.2f</code>), using <code>%%</code> to print the literal <code>%</code> sign in <code>8% VAT</code>, and remove the temporary <code>(void)</code> lines.</li>
</ol>
<p><strong>Sample input (<code>tests/q1-1.in</code>):</strong></p>
<pre><code class="language-text">90 4</code></pre>
<p><strong>Compile &amp; test command:</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q1 q1.c &amp;&amp; ./q1 &lt; tests/q1-1.in
bash cham.sh q1</code></pre>
<p><strong>Expected output for <code>tests/q1-1.in</code> (from real solution run):</strong></p>
<div class="out">Duration: 1.50 hours
Subtotal: 37500.00 VND
Total (incl. 8% VAT): 40500.00 VND
Per student: 10125.00 VND</div>
<p><strong>Done when:</strong> <code>q1.c</code> uses both <code>#define MINUTES_PER_HOUR (60.0)</code> and <code>const double</code>, compiles with 0 warnings, and <code>bash cham.sh q1</code> prints <code>KET QUA: 3/3 test DAT</code> (including <code>45 2</code> → <code>0.75 hours</code> and <code>100 3</code> → <code>1.67 hours</code>).</p>

<h4>Task 2 — LabFlow badge decoder: ASCII arithmetic &amp; the <code>" %c"</code> buffer rule (<code>q2.c</code>)</h4>
<p><strong>Why this task:</strong> Practises <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-0a-slides-bien-kieu-du-lieu">2.0a slides 19–20</a> (<code>char</code> is a small integer using ASCII anchors <code>'0'=48</code>, <code>'A'=65</code>, <code>'a'=97</code>, uppercase-to-lowercase offset <code>+32</code>, digit-char to number via <code>- '0'</code>) and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-0b-slides-literal-hang-nhap-xuat">2.0b slide 42</a> + <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-3-scanf-printf">Lesson 2.3</a> (why <code>scanf(" %c", &amp;ch)</code> needs a leading space when reading characters after a number). You do <em>not</em> need <code>&lt;ctype.h&gt;</code> (which comes in <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-2-math-ctype">Chapter 7</a>).</p>
<p><strong>What to do:</strong> Open <code>q2.c</code> and complete both <code>TODO</code> sections:</p>
<ol>
<li>Read <code>labId</code> (<code>int</code>), <code>zoneUpper</code> (uppercase letter <code>'A'..'Z'</code>), and <code>slotDigit</code> (digit character <code>'0'..'9'</code>) using <code>scanf</code> with <code>&amp;</code> and a leading space before each <code>%c</code> (<code>" %c"</code>). Check the return value and return <code>1</code> if reading fails. Notice that <code>tests/q2-1.in</code> puts the three values on <strong>three separate lines</strong> — if you forget the space before <code>%c</code>, <code>zoneUpper</code> will swallow the leftover <code>'&#92;n'</code>!</li>
<li>Compute:
  <ul>
  <li><code>zoneLower = (char)(zoneUpper + 32);</code></li>
  <li><code>zoneRank = zoneUpper - 'A' + 1;</code> (<code>'A'</code> → <code>1</code>, <code>'B'</code> → <code>2</code>, …, <code>'Z'</code> → <code>26</code>)</li>
  <li><code>slotValue = slotDigit - '0';</code> (turns <code>'7'</code>, ASCII 55, into integer <code>7</code>)</li>
  <li><code>slotCode = labId * 10 + slotValue;</code></li>
  </ul>
</li>
<li>Print the exact 3 lines shown below (note the single quotes around <code>'7'</code> and casting <code>(int)zoneUpper</code> when printing its ASCII code with <code>%d</code>), and remove the temporary <code>(void)</code> lines.</li>
</ol>
<p><strong>Sample input (<code>tests/q2-1.in</code>):</strong></p>
<pre><code class="language-text">204
B
7</code></pre>
<p><strong>Compile &amp; test command:</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q2 q2.c &amp;&amp; ./q2 &lt; tests/q2-1.in
bash cham.sh q2</code></pre>
<p><strong>Expected output for <code>tests/q2-1.in</code> (from real solution run):</strong></p>
<div class="out">Zone: B (ASCII 66) -&gt; lower: b (ASCII 98), rank: 2
Digit char: '7' (ASCII 55) -&gt; numeric value: 7
Slot code: 2047</div>
<p><strong>Done when:</strong> <code>q2.c</code> compiles with 0 warnings and <code>bash cham.sh q2</code> prints <code>KET QUA: 3/3 test DAT</code> (correctly decoding boundaries <code>A</code>/<code>0</code> and <code>Z</code>/<code>9</code> across multi-line inputs).</p>

<h4>Task 3 — Asset invoice table, multi-base flags &amp; Windows log path (<code>q3.c</code>)</h4>
<p><strong>Why this task:</strong> Practises <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-0a-slides-bien-kieu-du-lieu">2.0a slides 18 &amp; 21</a> (picking <code>unsigned int</code> when an ID like <code>2,345,678,901</code> exceeds <code>INT_MAX = 2,147,483,647</code>) and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-0b-slides-literal-hang-nhap-xuat">2.0b slides 33–34 &amp; 40</a> (escape sequences <code>&#92;&#92;</code> and <code>&#92;"</code>, printing a Windows path without breaking on <code>&#92;n</code> or <code>&#92;t</code>, base specifiers <code>%d</code>/<code>%o</code>/<code>%X</code>, and fixed-width column alignment <code>%5d</code> / <code>%10.2f</code>).</p>
<p><strong>What to do:</strong> Open <code>q3.c</code> and complete both <code>TODO</code> sections:</p>
<ol>
<li>Read four values on one line: <code>assetId</code> (<code>%u</code>), <code>statusFlags</code> (<code>%d</code>), <code>unitPrice</code> (<code>%lf</code> — remember <code>%lf</code> for <code>double</code> in <code>scanf</code>!), and <code>qty</code> (<code>%d</code>). Return <code>1</code> if <code>scanf</code> returns anything other than <code>4</code>.</li>
<li>Compute <code>total = unitPrice * qty;</code>.</li>
<li>Print exactly 5 lines:
  <ul>
  <li>Line 1: <code>Asset ID: %u&#92;n</code></li>
  <li>Line 2: <code>Flags: dec=%d | oct=%o | hex=%X&#92;n</code> (cast to <code>(unsigned int)statusFlags</code> to match the type <code>%o</code> and <code>%X</code> expect — a good habit, though omitting the cast produces no warning under <code>-Wall -Wextra</code> for positive values)</li>
  <li>Line 3: <code>Table: |%5d|%10.2f|%10.2f|&#92;n</code> (right-aligned in columns of width 5, 10, and 10)</li>
  <li>Line 4: <code>Quote: "LabFlow" (100% verified)</code> — escape the double quotes with <code>&#92;"</code> and the percent sign with <code>%%</code></li>
  <li>Line 5: <code>Log path: C:&#92;LabFlow&#92;new&#92;table.txt</code> — double every backslash (<code>&#92;&#92;</code>) so <code>&#92;n</code> and <code>&#92;t</code> are not treated as newline and tab!</li>
  </ul>
</li>
<li>Remove the temporary <code>(void)</code> lines once all four variables are used.</li>
</ol>
<p><strong>Sample input (<code>tests/q3-1.in</code>):</strong></p>
<pre><code class="language-text">2345678901 255 125.5 3</code></pre>
<p><strong>Compile &amp; test command:</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q3 q3.c &amp;&amp; ./q3 &lt; tests/q3-1.in
bash cham.sh q3</code></pre>
<p><strong>Expected output for <code>tests/q3-1.in</code> (from real solution run):</strong></p>
<div class="out">Asset ID: 2345678901
Flags: dec=255 | oct=377 | hex=FF
Table: |    3|    125.50|    376.50|
Quote: "LabFlow" (100% verified)
Log path: C:&#92;LabFlow&#92;new&#92;table.txt</div>
<p><strong>Done when:</strong> <code>q3.c</code> compiles with 0 warnings and <code>bash cham.sh q3</code> prints <code>KET QUA: 2/2 test DAT</code> (including <code>3000000005</code> without overflowing to a negative number, and <code>65</code> printing <code>oct=101 | hex=41</code>).</p>

<h4>Task 4 — Part A: One-way assignment &amp; sensor calibration (<code>q4.c</code>) · Part B: Live memory, two's complement &amp; IEEE-754 probe (<code>type_probe.c</code>)</h4>
<p><strong>Why this task:</strong> Part A practises <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-0b-slides-literal-hang-nhap-xuat">2.0b slides 26 &amp; 43</a> (assignment copies right-to-left once; mutating the source later does not change the copy) and avoids the classic <code>9 / 5</code> integer division bug in Celsius-to-Fahrenheit conversion. Part B lets you <em>see with your own eyes</em> the four memory truths from <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-0a-slides-bien-kieu-du-lieu">2.0a slides 8–22</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-0b-slides-literal-hang-nhap-xuat">2.0b slides 28 &amp; 44</a>.</p>
<p><strong>Part A — What to do in <code>q4.c</code>:</strong></p>
<ol>
<li>Read <code>tempC</code> and <code>offsetC</code> with <code>scanf("%lf %lf", &amp;tempC, &amp;offsetC)</code> (return <code>1</code> if <code>!= 2</code>).</li>
<li>Copy the initial value: <code>double originalC = tempC;</code>. Then update <code>tempC = tempC + offsetC;</code> (notice <code>originalC</code> keeps the pre-calibration reading!).</li>
<li>Convert both temperatures using floating-point literals: <code>originalF = originalC * 9.0 / 5.0 + 32.0;</code> and <code>adjustedF = tempC * 9.0 / 5.0 + 32.0;</code>, then compute <code>deltaF = adjustedF - originalF;</code>.</li>
<li>Print the 4 lines using <code>%.2f</code>, and remove the temporary <code>(void)</code> lines.</li>
</ol>
<p><strong>Sample input (<code>tests/q4-1.in</code>):</strong></p>
<pre><code class="language-text">25.0 2.5</code></pre>
<p><strong>Compile &amp; test Part A:</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q4 q4.c &amp;&amp; ./q4 &lt; tests/q4-1.in
bash cham.sh q4</code></pre>
<p><strong>Expected output for <code>tests/q4-1.in</code> (from real solution run):</strong></p>
<div class="out">Original: 25.00 C
Adjusted: 27.50 C
Fahrenheit: 81.50 F
Delta F: 4.50 F</div>

<p><strong>Part B — Predict, edit, and run <code>type_probe.c</code> twice to inspect your machine's real memory &amp; number formats:</strong></p>
<ol>
<li><strong>Predict on paper first:</strong> Before editing, write down your guess for <code>sizeof(long long)</code> and <code>sizeof(3.14f)</code> (vs. unsuffixed <code>sizeof(3.14)</code>) on your machine.</li>
<li><strong>Edit <code>type_probe.c</code> (find the <code>TODO</code> in Section 1):</strong> Add two <code>printf</code> lines right after <code>double</code> to print <code>(int)sizeof(long long)</code> and <code>(int)sizeof(3.14f)</code> (and compare with <code>(int)sizeof(3.14)</code>):
  <code>printf("llong  : %d byte&#92;n", (int)sizeof(long long));</code> and <code>printf("3.14f  : %d byte (vs 3.14 : %d byte)&#92;n", (int)sizeof(3.14f), (int)sizeof(3.14));</code>.</li>
<li><strong>Compile with 0 warnings and run twice:</strong></li>
</ol>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o type_probe type_probe.c
./type_probe
./type_probe</code></pre>
<p><strong>Real output measured on the authoring machine after Step 2 (macOS arm64, Apple clang 21.0.0 — <code>sizeof(long)</code>, the range of plain <code>char</code> which may be <code>0..255</code> on ARM Linux/Raspberry Pi, and RAM addresses <code>%p</code> will differ on your machine):</strong></p>
<div class="out">--- Run 1 ---
=== 1. sizeof &amp; &lt;limits.h&gt; ===
char   : 1 byte  (-128 .. 127)
short  : 2 byte  (-32768 .. 32767)
int    : 4 byte  (-2147483648 .. 2147483647)
uint   : 4 byte  (0 .. 4294967295)
long   : 8 byte
float  : 4 byte
double : 8 byte
llong  : 8 byte
3.14f  : 4 byte (vs 3.14 : 8 byte)

=== 2. Same 8 bits 0xF5 (1111 0101) ===
unsigned char = 245
signed char   = -11

=== 3. IEEE-754 precision ===
float  123456789.0f -&gt; 123456792.0
double 123456789.0  -&gt; 123456789.0
0.1 + 0.2           -&gt; 0.30000000000000004 (== 0.3? 0)

=== 4. RAM addresses (&amp;) ===
i1=10 at 0x16effdc98 (4 byte)
i2=20 at 0x16effdc94 (4 byte)
d1=3.5 at 0x16effdc88 (8 byte)
--- Run 2 ---
=== 1. sizeof &amp; &lt;limits.h&gt; ===
char   : 1 byte  (-128 .. 127)
short  : 2 byte  (-32768 .. 32767)
int    : 4 byte  (-2147483648 .. 2147483647)
uint   : 4 byte  (0 .. 4294967295)
long   : 8 byte
float  : 4 byte
double : 8 byte
llong  : 8 byte
3.14f  : 4 byte (vs 3.14 : 8 byte)

=== 2. Same 8 bits 0xF5 (1111 0101) ===
unsigned char = 245
signed char   = -11

=== 3. IEEE-754 precision ===
float  123456789.0f -&gt; 123456792.0
double 123456789.0  -&gt; 123456789.0
0.1 + 0.2           -&gt; 0.30000000000000004 (== 0.3? 0)

=== 4. RAM addresses (&amp;) ===
i1=10 at 0x16f1b1c98 (4 byte)
i2=20 at 0x16f1b1c94 (4 byte)
d1=3.5 at 0x16f1b1c88 (8 byte)</div>
<p>Read every block of that output carefully: (1) <code>sizeof(long)</code> is <code>8</code> bytes on macOS arm64 (typically <code>4</code> bytes on Windows MinGW64), <code>sizeof(long long)</code> is <code>8</code> bytes, <code>sizeof(3.14f)</code> is <code>4</code> bytes (<code>float</code> literal) while unsuffixed <code>3.14</code> is <code>8</code> bytes (<code>double</code>), and plain <code>char</code>'s range is also platform-dependent (<code>-128..127</code> here, or <code>0..255</code> on ARM Linux/Raspberry Pi) — never hardcode type sizes, always use <code>sizeof</code> and <code>&lt;limits.h&gt;</code> (notice why Task 3's <code>2345678901</code> exceeds <code>INT_MAX = 2147483647</code> and needed <code>unsigned int</code>); (2) the exact same 8 bits <code>0xF5</code> (<code>1111 0101</code>) mean <code>245</code> as <code>unsigned char</code> and <code>-11</code> as two's-complement <code>signed char</code>; (3) <code>float</code> loses accuracy on <code>123456789.0f</code> (becoming <code>123456792.0</code> after ~7 significant digits) while <code>double</code> stays exact, and <code>0.1 + 0.2</code> prints <code>0.30000000000000004</code> so <code>== 0.3</code> is <code>0</code> (false — in <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-2-math-ctype">Chapter 7</a> you will compare reals with <code>fabs(a - b) &lt; 1e-9</code>); (4) the hex addresses of <code>i1</code>, <code>i2</code>, <code>d1</code> typically change between Run 1 and Run 2 due to OS address randomisation (ASLR) — if both runs print identical addresses (e.g. Linux with ASLR disabled, older MinGW, or running inside <code>gdb</code>), your code is still completely fine.</p>
<p><strong>Done when:</strong> <code>bash cham.sh q4</code> prints <code>KET QUA: 3/3 test DAT</code>, AND you have added <code>sizeof(long long)</code> and <code>sizeof(3.14f)</code> to <code>type_probe.c</code> (0 warnings), run <code>./type_probe</code> twice, recorded your machine's measured values (<code>sizeof(long)</code>, <code>sizeof(long long)</code> = <code>8</code>, <code>sizeof(3.14f)</code> = <code>4</code>, <code>0xF5</code> printing <code>245</code> vs. <code>-11</code>, <code>0.1 + 0.2 == 0.3</code> printing <code>0</code>), and read the printed RAM addresses across both runs (if both runs show identical addresses, your machine has ASLR off/unsupported — still counts as done).</p>

<h4>Task 5 — Incident triage: rescue the broken IoT kit fee calculator (<code>q5.c</code> — 6 classic Chapter 2 bugs)</h4>
<p><strong>Why this task:</strong> In real work (and under 85-minute PE pressure), reading compiler diagnostics, obeying <code>-Wall -Wextra</code> warnings, and tracking down <em>silent</em> bugs that produce zero warnings is the skill that saves your grade. This starter <code>q5.c</code> contains <strong>six classic Chapter 2 bugs</strong>: some are caught immediately by the compiler, while three silent bugs only surface when you run tests and inspect exit codes and <code>diff</code> output.</p>
<p><strong>Step 1 — Compile the broken starter file first (do NOT run it yet!):</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q5 q5.c</code></pre>
<p><strong>Real compiler output on the authoring machine (macOS arm64, Apple clang 21.0.0 — on GCC/MinGW wording will differ and some warnings may look different; if GCC omits a warning, audit every <code>scanf</code> call line by line):</strong></p>
<div class="out">q5.c:12:5: error: use of undeclared identifier 'Double'; did you mean 'double'?
   12 |     Double rate = 0.0;
      |     ^~~~~~
      |     double
q5.c:16:21: warning: format specifies type 'int *' but the argument has type 'int' [-Wformat]
   16 |     if (scanf("%d", room) != 1) {
      |                ~~   ^~~~
q5.c:22:21: warning: format specifies type 'float *' but the argument has type 'double *' [-Wformat]
   22 |     if (scanf("%f", &amp;rate) != 1) {
      |                ~~   ^~~~~
      |                %lf
q5.c:30:38: error: indirection requires pointer operand ('double' invalid)
   30 |     double discount = DISCOUNT_RATIO * grossCost;
      |                                      ^ ~~~~~~~~~
2 warnings and 2 errors generated.</div>
<div class="callout danger"><p><strong>Do NOT execute a binary that still has a missing <code>&amp;</code> in <code>scanf</code>!</strong> Writing into an uninitialised or arbitrary integer interpreted as a memory address is <strong>Undefined Behavior (UB)</strong> — depending on the OS and compiler, it may crash immediately (segmentation fault) or corrupt memory silently. Always fix all <code>scanf</code> address and format mismatches before running.</p></div>
<p><strong>Step 2 — Diagnose and fix all 6 bugs in waves:</strong></p>
<ol>
<li>Fix the two compile errors first (why is <code>Double</code> rejected, and why does line 30 complain about <code>* grossCost</code> when the real root cause is on the <code>#define</code> line at the top?).</li>
<li>Fix the two <code>scanf</code> warnings (missing <code>&amp;</code> on <code>room</code>, and <code>%f</code> vs. <code>%lf</code> on <code>double rate</code>).</li>
<li>Now run <code>bash cham.sh q5</code> — even with <strong>0 errors and 0 warnings</strong>, it will still fail! There are still <strong>3 silent bugs</strong> left: use the exit code and <code>diff</code> output to hunt them down.</li>
</ol>
<p><strong>Sample input (<code>tests/q5-1.in</code>):</strong></p>
<pre><code class="language-text">205
A
15000.0
5 2</code></pre>
<p><strong>Expected output for <code>tests/q5-1.in</code> once all 6 bugs are fixed (from real solution run):</strong></p>
<div class="out">Room: DE-205 | Tier: A
Gross: 75000.00 | Discount (20%): 15000.00
Net: 60000.00 | Avg hours/member: 2.50</div>
<p><strong>Done when:</strong> <code>q5.c</code> compiles with <code>gcc -std=c11 -Wall -Wextra</code> with <strong>0 errors and 0 warnings</strong>, <code>bash cham.sh q5</code> passes <code>2/2</code>, and running the full grader <code>bash cham.sh</code> prints <code>KET QUA: 13/13 test DAT</code>.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — Forgetting <code>&amp;</code> in <code>scanf</code> or using <code>%f</code> for a <code>double</code>.</strong> <code>scanf("%d", room)</code> passes the <em>value</em> of <code>room</code> (e.g., <code>0</code>) as a memory address instead of its location <code>&amp;room</code>, causing Undefined Behavior (usually an instant crash). Likewise, <code>scanf("%f", &amp;rate)</code> writes a 4-byte <code>float</code> bit pattern into an 8-byte <code>double</code> locker, corrupting the number silently. Always compile with <code>-Wall -Wextra</code> and check every <code>scanf</code> line: <code>%d</code> → <code>&amp;int</code>, <code>%u</code> → <code>&amp;unsigned int</code>, <code>%f</code> → <code>&amp;float</code>, <code>%lf</code> → <code>&amp;double</code>, <code>" %c"</code> → <code>&amp;char</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Buffer overflow with unbounded <code>scanf("%s", name)</code> and silent integer overflow.</strong> Beyond PE typos, these exact Chapter 2 rules sit behind decades of real security vulnerabilities: unbounded <code>scanf("%s", buf)</code> keeps writing past the end of a character buffer if an attacker feeds a long input (always cap the width, e.g., <code>scanf("%19s", buf)</code> for a 20-byte buffer — covered in <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-3-scanf-printf">Lesson 2.3</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-1-chuoi">Chapter 9</a>). Similarly, signed <code>int</code> arithmetic (such as addition or multiplication) that exceeds <code>INT_MAX</code> (<code>2,147,483,647</code>) is <strong>Undefined Behavior (UB)</strong> in C, while assigning an out-of-range integer value to a signed <code>int</code> produces an <strong>implementation-defined</strong> result — typically wrapping around to a negative number on two's-complement hardware (and reading an out-of-range number with <code>scanf("%d")</code> is also UB). Attackers have repeatedly exploited signed overflow and wrap-around to bypass size or balance checks.</p></div>

<table>
<thead><tr><th>Symptom</th><th>Root cause</th><th>How to fix</th></tr></thead>
<tbody>
<tr><td><code>q1</code> prints <code>Duration: 1.00 hours</code> for <code>90</code> minutes, or <code>q4</code> gets wrong Fahrenheit</td><td>Integer division (<code>90 / 60 == 1</code>, <code>9 / 5 == 1</code>) ran before assignment to <code>double</code>.</td><td>Make at least one operand floating-point before dividing: <code>(double)totalMinutes / 60.0</code> and <code>9.0 / 5.0</code>.</td></tr>
<tr><td><code>q2</code> or <code>q5</code> exits with code <code>1</code> or prints a blank/newline for <code>char</code></td><td><code>scanf("%c", &amp;ch)</code> read the leftover <code>'&#92;n'</code> sitting in <code>stdin</code> after the previous number, shifting all later reads out of sync.</td><td>Always put a leading space before <code>%c</code>: <code>scanf(" %c", &amp;ch);</code>. Never put <code>&#92;n</code> at the end of a <code>scanf</code> format string!</td></tr>
<tr><td><code>#define</code> causes a bizarre syntax error on a different line, or evaluates to <code>0</code></td><td>Added a semicolon at the end (<code>#define K 1/5;</code>) or omitted parentheses and decimal points (<code>1/5</code> = integer <code>0</code>).</td><td>No <code>=</code>, no <code>;</code>, wrap expressions in parentheses, and use floating literals: <code>#define DISCOUNT_RATIO (1.0 / 5.0)</code> — or prefer <code>const double</code>.</td></tr>
<tr><td><code>q3</code> breaks the Windows path onto multiple lines with tabs</td><td>Unescaped backslashes in <code>"C:&#92;LabFlow&#92;new&#92;table.txt"</code> turned <code>&#92;n</code> into newline and <code>&#92;t</code> into tab.</td><td>Double every backslash inside string literals: <code>"C:&#92;&#92;LabFlow&#92;&#92;new&#92;&#92;table.txt"</code>, and write <code>%%</code> for a literal <code>%</code>.</td></tr>
<tr><td>Writing <code>int id = 012;</code> prints <code>10</code> instead of <code>12</code></td><td>A leading zero tells C the literal is <strong>octal</strong> (base 8: <code>1*8 + 2 = 10</code>) with zero compiler warnings!</td><td>Never pad decimal integers with leading zeros in C source code.</td></tr>
<tr><td><code>int a, b = 0;</code> produces garbage in <code>a</code></td><td>The <code>= 0</code> initialiser attaches <em>only</em> to <code>b</code>; local variable <code>a</code> stays uninitialised (garbage bits).</td><td>Declare and initialise one variable per line: <code>int a = 0;</code> and <code>int b = 0;</code>.</td></tr>
</tbody>
</table>

<h3>💡 Hints</h3>
<p>Try solving each task on your own first. Open one hint level at a time only when stuck.</p>
<details><summary>Hint 1 — Thinking direction for each task</summary>
<ul>
<li><strong>Task 1:</strong> Put <code>#define MINUTES_PER_HOUR (60.0)</code> at file scope (above <code>main</code>), and <code>const double</code> inside <code>main</code>. Cast <code>(double)totalMinutes</code> before dividing, and remember <code>8%% VAT</code> inside <code>printf</code>.</li>
<li><strong>Task 2:</strong> Use three <code>scanf</code> conversions — <code>%d</code>, then <code>" %c"</code>, then <code>" %c"</code> — checking the return count. Since ASCII digits and uppercase letters are contiguous, <code>zoneUpper + 32</code> gives lowercase, <code>zoneUpper - 'A' + 1</code> gives rank <code>1..26</code>, and <code>slotDigit - '0'</code> gives <code>0..9</code>.</li>
<li><strong>Task 3:</strong> Use <code>%u</code> for <code>assetId</code> and <code>%lf</code> for <code>unitPrice</code> in <code>scanf</code>. For the table row, check column widths carefully: <code>|%5d|%10.2f|%10.2f|</code> with no extra spaces next to the vertical bars. Escape quotes with <code>&#92;"</code> and every backslash with <code>&#92;&#92;</code>.</li>
<li><strong>Task 4:</strong> Save <code>originalC = tempC;</code> <em>before</em> updating <code>tempC = tempC + offsetC;</code>. Never write <code>9 / 5</code> — write <code>9.0 / 5.0</code>. In Part B, cast <code>(int)sizeof(long long)</code> and <code>(int)sizeof(3.14f)</code> so <code>%d</code> works portably on MinGW too.</li>
<li><strong>Task 5:</strong> Work in three waves: (Wave 1) fix the 2 compile errors and 2 <code>-Wformat</code> warnings; (Wave 2) run <code>bash cham.sh q5</code> to catch the input-buffer exit failure; (Wave 3) read the <code>diff</code> lines to spot the two silent integer-division bugs.</li>
</ul>
</details>
<details><summary>Hint 2 — Format snippets (Tasks 1–4) &amp; Wave 2 diagnosis of q5.c</summary>
<pre><code class="language-c">/* Task 1 */
#define MINUTES_PER_HOUR (60.0)
double hours = (double)totalMinutes / MINUTES_PER_HOUR;
printf("Total (incl. 8%% VAT): %.2f VND&#92;n", totalFee);

/* Task 2 */
if (scanf("%d", &amp;labId) != 1 ||
    scanf(" %c", &amp;zoneUpper) != 1 ||
    scanf(" %c", &amp;slotDigit) != 1) { return 1; }
char zoneLower = (char)(zoneUpper + 32);
int zoneRank = zoneUpper - 'A' + 1;
int slotValue = slotDigit - '0';

/* Task 3 */
printf("Flags: dec=%d | oct=%o | hex=%X&#92;n",
       statusFlags, (unsigned int)statusFlags, (unsigned int)statusFlags);
printf("Table: |%5d|%10.2f|%10.2f|&#92;n", qty, unitPrice, total);
printf("Log path: C:&#92;&#92;LabFlow&#92;&#92;new&#92;&#92;table.txt&#92;n");

/* Task 4 */
double originalC = tempC;
tempC = tempC + offsetC;
double adjustedF = tempC * 9.0 / 5.0 + 32.0;</code></pre>
<p><strong>Task 5 — Wave 2 (after fixing <code>Double</code> → <code>double</code>, removing <code>;</code> from <code>#define</code>, adding <code>&amp;room</code>, and changing <code>%f</code> → <code>%lf</code>):</strong> Now <code>q5.c</code> compiles with <strong>0 errors and 0 warnings</strong>, yet <code>bash cham.sh q5</code> fails like this (measured for real on Apple clang 21.0.0):</p>
<div class="out">=== q5 (q5.c) ===
  [SAI MA THOAT] q5-1 (exit code = 1, can return 0)
  [SAI MA THOAT] q5-2 (exit code = 1, can return 0)
----------------------------------------
KET QUA: 0/2 test DAT</div>
<p><strong>Why exit code <code>1</code> with zero output?</strong> Trace the input buffer on <code>tests/q5-1.in</code>: <code>scanf("%d", &amp;room)</code> reads <code>205</code> and leaves <code>'&#92;n'</code> behind; then <code>scanf("%c", &amp;tier)</code> (no leading space!) swallows that <code>'&#92;n'</code>; next, <code>scanf("%lf", &amp;rate)</code> sees the letter <code>'A'</code> sitting in the buffer, fails to parse a number, returns <code>0 != 1</code>, and immediately executes <code>return 1;</code>! Fix it by changing <code>"%c"</code> to <code>" %c"</code>.</p>
</details>
<details><summary>Hint 3 — Wave 3 diff of q5.c &amp; final pre-submission checklist</summary>
<p><strong>Task 5 — Wave 3 (after fixing <code>" %c"</code>):</strong> Now the program exits with <code>0</code> and prints 3 lines, but <code>bash cham.sh q5</code> still reveals two silent arithmetic bugs (measured for real):</p>
<div class="out">=== q5 (q5.c) ===
  [SAI]  q5-1
         --- .q5-1.ans.tmp	2026-12-06 23:12:30
         +++ .q5-1.out.tmp	2026-12-06 23:12:30
         @@ -1,3 +1,3 @@
          Room: DE-205 | Tier: A
         -Gross: 75000.00 | Discount (20%): 15000.00
         -Net: 60000.00 | Avg hours/member: 2.50
         +Gross: 75000.00 | Discount (20%): 0.00
         +Net: 75000.00 | Avg hours/member: 2.00
  [SAI]  q5-2
         --- .q5-2.ans.tmp	2026-12-06 23:12:30
         +++ .q5-2.out.tmp	2026-12-06 23:12:30
         @@ -1,3 +1,3 @@
          Room: DE-308 | Tier: S
         -Gross: 171503.50 | Discount (20%): 34300.70
         -Net: 137202.80 | Avg hours/member: 1.75
         +Gross: 171503.50 | Discount (20%): 0.00
         +Net: 171503.50 | Avg hours/member: 1.00
----------------------------------------
KET QUA: 0/2 test DAT</div>
<p>Look at the two <code>+</code> lines in the diff: (1) <code>Discount (20%): 0.00</code> because <code>#define DISCOUNT_RATIO 1/5</code> expands textually into <code>1/5 * grossCost</code>, and since <code>/</code> and <code>*</code> evaluate left-to-right, integer division <code>1/5</code> produces <code>0</code> before multiplying! Change it to <code>#define DISCOUNT_RATIO (1.0 / 5.0)</code>. (2) <code>Avg hours/member: 2.00</code> instead of <code>2.50</code> (and <code>1.00</code> instead of <code>1.75</code>) because <code>hours / members</code> divides two <code>int</code>s! Change it to <code>(double)hours / members</code>. Finally, remove all unused <code>(void)...;</code> placeholders in <code>q1.c</code>–<code>q4.c</code>.</p>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<p>Grade yourself honestly before opening the reference solution. Total is exactly <strong>10 points</strong>.</p>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 (<code>q1.c</code>): <code>const</code>, parenthesised <code>#define</code>, safe float division, <code>%.2f</code> &amp; <code>%%</code></td><td>1.5</td><td><code>bash cham.sh q1</code> passes <code>3/3</code> (including <code>100 3</code> → <code>1.67 hours</code>).</td></tr>
<tr><td>Task 2 (<code>q2.c</code>): ASCII arithmetic (<code>+32</code>, <code>-'A'+1</code>, <code>-'0'</code>) &amp; <code>scanf(" %c")</code></td><td>1.5</td><td><code>bash cham.sh q2</code> passes <code>3/3</code> across multi-line inputs including <code>A/0</code> and <code>Z/9</code>.</td></tr>
<tr><td>Task 3 (<code>q3.c</code>): <code>unsigned int</code> (<code>%u</code>), <code>%d/%o/%X</code>, fixed columns &amp; <code>&#92;&#92;</code>/<code>&#92;"</code> escapes</td><td>1.5</td><td><code>bash cham.sh q3</code> passes <code>2/2</code> with IDs above <code>INT_MAX</code> and intact Windows path.</td></tr>
<tr><td>Task 4 (<code>q4.c</code> + <code>type_probe.c</code>): one-way copy, <code>%lf</code>, <code>9.0/5.0</code> + live memory/IEEE-754 probe</td><td>2</td><td><code>bash cham.sh q4</code> passes <code>3/3</code>; edited <code>type_probe.c</code> to print <code>sizeof(long long)</code> and <code>sizeof(3.14f)</code> (0 warnings), ran it twice, and recorded 4 measured values on your machine: <code>sizeof(long)</code>, <code>sizeof(long long)</code>, <code>sizeof(3.14f)</code>, and <code>0xF5</code> (<code>245</code>/<code>-11</code>) + <code>0.1+0.2==0.3</code> (<code>0</code>).</td></tr>
<tr><td>Task 5 (<code>q5.c</code>): diagnosed and fixed all 6 classic Chapter 2 bugs cleanly</td><td>2.5</td><td><code>bash cham.sh q5</code> passes <code>2/2</code> with 0 errors, 0 warnings, and exit code <code>0</code>.</td></tr>
<tr><td>Clean C11 style, consistent naming &amp; 0 warnings across all files</td><td>1</td><td>All <code>q1.c</code>–<code>q5.c</code> compile cleanly with <code>-std=c11 -Wall -Wextra</code>, 4-space indent, initialized variables, no <code>gets</code>/<code>conio.h</code>/<code>%lld</code>/<code>%zu</code>.</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td><code>bash cham.sh</code> prints <code>KET QUA: 13/13 test DAT</code>.</td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p><strong>1. Solution <code>q1.c</code></strong> — separates a parenthesised macro (<code>MINUTES_PER_HOUR</code>) from typed <code>const double</code> rates, casts <code>(double)totalMinutes</code> before division, and prints <code>%</code> via <code>%%</code>:</p>
<pre><code class="language-c">/*
 * Lab chuong 2 - Loi giai Nhiem vu 1 (q1.c): Phieu tinh phi phong lab LabFlow
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q1 q1.c
 */
#include &lt;stdio.h&gt;

#define MINUTES_PER_HOUR (60.0)

int main(void) {
    const double HOURLY_RATE = 25000.0;
    const double VAT_RATE = 0.08;
    int totalMinutes = 0;
    int numStudents = 1;

    if (scanf("%d %d", &amp;totalMinutes, &amp;numStudents) != 2) {
        return 1;
    }

    double hours = (double)totalMinutes / MINUTES_PER_HOUR;
    double subtotal = hours * HOURLY_RATE;
    double totalFee = subtotal * (1.0 + VAT_RATE);
    double perStudent = totalFee / numStudents;

    printf("Duration: %.2f hours&#92;n", hours);
    printf("Subtotal: %.2f VND&#92;n", subtotal);
    printf("Total (incl. 8%% VAT): %.2f VND&#92;n", totalFee);
    printf("Per student: %.2f VND&#92;n", perStudent);

    return 0;
}</code></pre>

<p><strong>2. Solution <code>q2.c</code></strong> — uses <code>" %c"</code> to skip leftover newlines in <code>stdin</code> and computes lowercase, alphabet rank, and numeric value directly via ASCII arithmetic:</p>
<pre><code class="language-c">/*
 * Lab chuong 2 - Loi giai Nhiem vu 2 (q2.c): Giai ma the thiet bi LabFlow (ASCII &amp; bo dem scanf)
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q2 q2.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int labId = 0;
    char zoneUpper = 'A';
    char slotDigit = '0';

    if (scanf("%d", &amp;labId) != 1 ||
        scanf(" %c", &amp;zoneUpper) != 1 ||
        scanf(" %c", &amp;slotDigit) != 1) {
        return 1;
    }

    char zoneLower = (char)(zoneUpper + 32);
    int zoneRank = zoneUpper - 'A' + 1;
    int slotValue = slotDigit - '0';
    int slotCode = labId * 10 + slotValue;

    printf("Zone: %c (ASCII %d) -&gt; lower: %c (ASCII %d), rank: %d&#92;n",
           zoneUpper, (int)zoneUpper, zoneLower, (int)zoneLower, zoneRank);
    printf("Digit char: '%c' (ASCII %d) -&gt; numeric value: %d&#92;n",
           slotDigit, (int)slotDigit, slotValue);
    printf("Slot code: %d&#92;n", slotCode);

    return 0;
}</code></pre>

<p><strong>3. Solution <code>q3.c</code></strong> — uses <code>unsigned int</code> (<code>%u</code>) so 10-digit IDs above <code>2,147,483,647</code> stay portable across 32/64-bit compilers without <code>%lld</code>, casts <code>statusFlags</code> to <code>unsigned int</code> for <code>%o</code>/<code>%X</code>, aligns columns with <code>%5d</code> and <code>%10.2f</code>, and escapes quotes and backslashes properly:</p>
<pre><code class="language-c">/*
 * Lab chuong 2 - Loi giai Nhiem vu 3 (q3.c): Bang hoa don &amp; duong dan log LabFlow
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q3 q3.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    unsigned int assetId = 0U;
    int statusFlags = 0;
    double unitPrice = 0.0;
    int qty = 0;

    if (scanf("%u %d %lf %d", &amp;assetId, &amp;statusFlags, &amp;unitPrice, &amp;qty) != 4) {
        return 1;
    }

    double total = unitPrice * qty;

    printf("Asset ID: %u&#92;n", assetId);
    printf("Flags: dec=%d | oct=%o | hex=%X&#92;n",
           statusFlags, (unsigned int)statusFlags, (unsigned int)statusFlags);
    printf("Table: |%5d|%10.2f|%10.2f|&#92;n", qty, unitPrice, total);
    printf("Quote: &#92;"LabFlow&#92;" (100%% verified)&#92;n");
    printf("Log path: C:&#92;&#92;LabFlow&#92;&#92;new&#92;&#92;table.txt&#92;n");

    return 0;
}</code></pre>

<p><strong>4. Solution <code>q4.c</code></strong> — copies <code>tempC</code> into <code>originalC</code> before updating <code>tempC</code> to prove right-to-left independent copy, reads both values with <code>%lf</code>, and avoids <code>9 / 5</code> truncation (and in Part B <code>type_probe.c</code>, add <code>printf("llong  : %d byte&#92;n", (int)sizeof(long long));</code> and <code>printf("3.14f  : %d byte (vs 3.14 : %d byte)&#92;n", (int)sizeof(3.14f), (int)sizeof(3.14));</code> right after the <code>double</code> line):</p>
<pre><code class="language-c">/*
 * Lab chuong 2 - Loi giai Nhiem vu 4A (q4.c): Hieu chinh nhiet do cam bien LabFlow
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q4 q4.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    double tempC = 0.0;
    double offsetC = 0.0;

    if (scanf("%lf %lf", &amp;tempC, &amp;offsetC) != 2) {
        return 1;
    }

    double originalC = tempC;
    tempC = tempC + offsetC;

    double originalF = originalC * 9.0 / 5.0 + 32.0;
    double adjustedF = tempC * 9.0 / 5.0 + 32.0;
    double deltaF = adjustedF - originalF;

    printf("Original: %.2f C&#92;n", originalC);
    printf("Adjusted: %.2f C&#92;n", tempC);
    printf("Fahrenheit: %.2f F&#92;n", adjustedF);
    printf("Delta F: %.2f F&#92;n", deltaF);

    return 0;
}</code></pre>

<p><strong>5. Solution <code>q5.c</code></strong> — summary of all 6 bugs fixed across 3 waves:</p>
<ul>
<li><strong>Bug 1 (Macro, line 7):</strong> <code>#define DISCOUNT_RATIO 1/5;</code> had both a trailing semicolon (causing <code>* grossCost</code> to parse as pointer indirection on line 30) and integer division <code>1/5 == 0</code>. Fixed to <code>#define DISCOUNT_RATIO (1.0 / 5.0)</code>.</li>
<li><strong>Bug 2 (Case sensitivity, line 12):</strong> <code>Double</code> had a capital <code>D</code>; C keywords are strictly lowercase. Fixed to <code>double</code>.</li>
<li><strong>Bug 3 (Missing <code>&amp;</code>, line 16):</strong> <code>scanf("%d", room)</code> passed a value instead of an address (UB/crash). Fixed to <code>&amp;room</code>.</li>
<li><strong>Bug 4 (Input buffer, line 19):</strong> <code>scanf("%c", &amp;tier)</code> swallowed the leftover <code>'&#92;n'</code> after <code>room</code>, causing <code>scanf("%lf", &amp;rate)</code> to fail on <code>'A'</code> and exit with code <code>1</code>. Fixed to <code>" %c"</code>.</li>
<li><strong>Bug 5 (Wrong format specifier, line 22):</strong> <code>scanf("%f", &amp;rate)</code> expects <code>float *</code>, not <code>double *</code>. Fixed to <code>%lf</code>.</li>
<li><strong>Bug 6 (Integer division, line 32):</strong> <code>hours / members</code> truncated <code>5 / 2</code> to <code>2</code> and <code>7 / 4</code> to <code>1</code>. Fixed to <code>(double)hours / members</code>.</li>
</ul>
<pre><code class="language-c">/*
 * Lab chuong 2 - Loi giai Nhiem vu 5 (q5.c): Phieu muon kit IoT LabFlow (da sua du 6 loi)
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q5 q5.c
 */
#include &lt;stdio.h&gt;
#define DISCOUNT_RATIO (1.0 / 5.0)

int main(void) {
    int room = 0;
    char tier = '?';
    double rate = 0.0;
    int hours = 0;
    int members = 1;

    if (scanf("%d", &amp;room) != 1) {
        return 1;
    }
    if (scanf(" %c", &amp;tier) != 1) {
        return 1;
    }
    if (scanf("%lf", &amp;rate) != 1) {
        return 1;
    }
    if (scanf("%d %d", &amp;hours, &amp;members) != 2) {
        return 1;
    }

    double grossCost = rate * hours;
    double discount = DISCOUNT_RATIO * grossCost;
    double netCost = grossCost - discount;
    double avgHours = (double)hours / members;

    printf("Room: DE-%d | Tier: %c&#92;n", room, tier);
    printf("Gross: %.2f | Discount (20%%): %.2f&#92;n", grossCost, discount);
    printf("Net: %.2f | Avg hours/member: %.2f&#92;n", netCost, avgHours);

    return 0;
}</code></pre>

<p><strong>Full grader run on all reference solutions (real output measured on macOS arm64, Apple clang 21.0.0):</strong></p>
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
=== q4 (q4.c) ===
  [DAT]  q4-1
  [DAT]  q4-2
  [DAT]  q4-3
=== q5 (q5.c) ===
  [DAT]  q5-1
  [DAT]  q5-2
----------------------------------------
KET QUA: 13/13 test DAT</div>
<p><strong>Why these design choices matter:</strong> Every variable is initialised at declaration (never reading stack garbage), every <code>scanf</code> return count is checked (robustness), no Windows-only extensions (<code>conio.h</code>, <code>system("pause")</code>, <code>gets</code>) appear anywhere, and portable specifiers (<code>%d</code>, <code>%u</code>, <code>%lf</code>/<code>%f</code>, <code>%c</code>) avoid MinGW <code>%zu</code>/<code>%lld</code> quirks.</p>
</details>

<h3>🚀 Extra challenge</h3>
<p>Scored 13/13? Try three harder Chapter 2 experiments (still using only Chapter 2 concepts — no loops needed):</p>
<ol>
<li><strong>Trigger and inspect real <code>const</code> protection vs. <code>#define</code> expansion:</strong> In a temporary file <code>const_test.c</code>, declare <code>const double VAT = 0.08;</code> and try writing <code>VAT = 0.10;</code> — read the compile error that protects you (then remove or comment out that illegal line). Next, define <code>#define BAD_HALF 1/2</code>, add <code>int x = BAD_HALF * 10;</code> inside <code>main</code>, print <code>x</code> with <code>printf</code> (observe it prints <code>0</code>!), and run <code>gcc -E const_test.c | tail -n 20</code> to see with your own eyes how <code>BAD_HALF * 10</code> expands into raw text <code>1/2 * 10</code>. <em>Done when:</em> your program prints <code>0</code>, you see <code>int x = 1/2 * 10;</code> in the <code>gcc -E</code> output, and you can explain in one sentence why <code>const</code> catches errors at compile time with type checking while <code>#define</code> is blind text substitution.</li>
<li><strong>Witness the octal literal trap &amp; <code>'5'</code> vs. <code>5</code>:</strong> Write a 10-line program <code>octal_demo.c</code> that prints <code>int a = 010;</code>, <code>int b = 0x10;</code>, <code>int c = 10;</code>, and compares <code>'5' + '5'</code> (<code>106</code>) against <code>('5' - '0') + ('5' - '0')</code> (<code>10</code>). Compile with <code>-std=c11 -Wall -Wextra</code> and notice that <code>010</code> produces <strong>zero warnings</strong> even though beginners expect ten! <em>Done when:</em> your program outputs <code>8</code>, <code>16</code>, <code>10</code>, <code>106</code>, and <code>10</code> and you can explain every number.</li>
<li><strong>Reproduce <code>int</code> overflow safely with <code>unsigned</code> wrap-around:</strong> Because signed integer overflow is Undefined Behavior in C, test well-defined <strong>unsigned</strong> wrap-around instead: declare <code>unsigned int maxId = UINT_MAX;</code> (from <code>&lt;limits.h&gt;</code>) and print <code>maxId</code> and <code>maxId + 1U</code> with <code>%u</code>, plus <code>0U - 1U</code>. <em>Done when:</em> you observe <code>4294967295</code> wrapping cleanly to <code>0</code> and <code>0U - 1U</code> wrapping to <code>4294967295</code>, and explain why comparing signed <code>-1 &lt; 1U</code> in C evaluates to <code>0</code> (false).</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p><strong>How Chapter 2 shows up in real engineering:</strong> Choosing the wrong numeric type or trusting floating-point equality causes real production bugs across every stack — not just C! On <strong>cuongthai.com</strong>, the AI gateway tracks daily token quotas and estimated cost ceilings per user and per day; and in Node.js/TypeScript + PostgreSQL backends (and Spring Boot/Java), engineers never store money in binary IEEE-754 <code>float</code>/<code>double</code> because <code>0.1 + 0.2 !== 0.3</code> (the exact phenomenon you just measured in <code>type_probe.c</code>!) — they store money as exact integer cents/VND or PostgreSQL <code>NUMERIC</code>/<code>DECIMAL</code>. Likewise, in embedded/IoT firmware written in C, picking <code>unsigned char</code> vs. <code>signed char</code> for sensor registers (<code>0xF5</code> = <code>245</code> vs. <code>-11</code>) and respecting 32-bit vs. 64-bit widths makes the difference between an accurate reading and a broken device.</p>
<p><strong>3 common fresher interview questions (with concise model answers):</strong></p>
<ol>
<li><strong>"What is the difference between <code>const</code> and <code>#define</code> in C?"</strong>
  <br><em>Model answer:</em> <code>#define</code> is a preprocessor directive that performs blind text replacement before compilation — it has no type, no memory address, no scope rules, and can break operator precedence if unparenthesised. <code>const</code> declares a real typed read-only variable with scope, size, and address, checked by the compiler and visible in a debugger.</li>
<li><strong>"Why does <code>0.1 + 0.2 == 0.3</code> evaluate to false in C (and JavaScript/Java), and how do you handle it?"</strong>
  <br><em>Model answer:</em> <code>float</code> and <code>double</code> store numbers in binary IEEE-754 floating-point, where <code>0.1</code> is a repeating binary fraction (just like <code>1/3</code> in base 10), leaving a tiny rounding error (<code>0.30000000000000004</code>). Never compare floats with <code>==</code> — check tolerance <code>fabs(a - b) &lt; 1e-9</code> (Chapter 7), and store exact money/counts using integers or decimal types.</li>
<li><strong>"Why does <code>scanf</code> require <code>&amp;x</code> while <code>printf</code> takes <code>x</code>, and why does <code>scanf("%c", &amp;ch)</code> skip input after a number?"</strong>
  <br><em>Model answer:</em> C passes arguments by value. <code>printf</code> only reads the copy of <code>x</code>, whereas <code>scanf</code> must write into <code>x</code>'s memory locker, so it needs the address <code>&amp;x</code>. After reading a number, the <code>Enter</code> key (<code>'&#92;n'</code>) remains in <code>stdin</code>; unlike <code>%d</code>, plain <code>%c</code> does not skip whitespace, so it reads that <code>'&#92;n'</code> immediately unless you write <code>" %c"</code>.</li>
</ol>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Variable &amp; Initialisation</span><span class="v">A named memory locker whose value can change; uninitialised local variables hold stack garbage until assigned.</span></div>
<div class="kv"><span class="k">const vs. #define (Macro)</span><span class="v"><code>const</code> creates a typed read-only variable checked by the compiler; <code>#define</code> is text substitution done by the preprocessor.</span></div>
<div class="kv"><span class="k">Integer division</span><span class="v">Dividing two integers (<code>int / int</code>) truncates the fractional part; cast at least one operand to <code>double</code> first.</span></div>
<div class="kv"><span class="k">Two's complement</span><span class="v">Standard binary encoding for signed negative integers (invert all bits and add 1), giving a single zero and asymmetric range (<code>-128..127</code>).</span></div>
<div class="kv"><span class="k">IEEE-754 floating-point</span><span class="v">Binary scientific notation for <code>float</code> (~7 significant digits) and <code>double</code> (~15–16 digits); cannot represent <code>0.1</code> exactly.</span></div>
<div class="kv"><span class="k">ASCII code</span><span class="v">7-bit table mapping integers <code>0..127</code> to characters (<code>'0'=48</code>, <code>'A'=65</code>, <code>'a'=97</code>, space <code>=32</code>), making <code>char</code> an arithmetic integer type.</span></div>
<div class="kv"><span class="k">Conversion specifier</span><span class="v">Format code (<code>%d</code>, <code>%u</code>, <code>%lf</code>, <code>%f</code>, <code>%c</code>, <code>%o</code>, <code>%X</code>) telling <code>scanf</code>/<code>printf</code> how to translate between characters and binary.</span></div>
<div class="kv"><span class="k">Input buffer (stdin)</span><span class="v">Queue holding typed characters until read; leftover <code>'&#92;n'</code> after numbers breaks plain <code>%c</code> unless skipped with <code>" %c"</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Always initialise variables at declaration, keep one consistent naming style (<code>camelCase</code> or <code>snake_case</code>), prefer <code>const</code> for typed constants, and wrap <code>#define</code> expressions in parentheses with no <code>=</code> or <code>;</code>.</li>
<li>Pick types by range and precision: <code>int</code> for normal counts, <code>unsigned int</code> (or <code>long long</code>) when exceeding <code>2,147,483,647</code>, <code>double</code> by default for measurements, and <code>char</code> for 1-byte ASCII characters.</li>
<li>Prevent silent Chapter 2 bugs: cast before dividing integers, always pass <code>&amp;</code> to <code>scanf</code>, use <code>%lf</code> for <code>double</code> in <code>scanf</code>, always write <code>" %c"</code> with a leading space, and escape <code>&#92;&#92;</code>, <code>&#92;"</code>, and <code>%%</code> in <code>printf</code>.</li>
<li>Compiler errors catch syntax/macro breaks, <code>-Wall -Wextra</code> catches format/address mismatches, and automated diff testing (<code>cham.sh</code>) catches silent buffer and arithmetic bugs — you need all three layers.</li>
<li>Next step: take <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-quiz">Chapter 2 Quiz</a> to lock in the concepts, then move on to <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-3-1-toan-tu">Chapter 3 — Expressions &amp; operators</a>. To go deeper on binary representation, debugging, or hardware registers later, explore <a href="/courses/computer-organization-and-architecture">Computer Organization &amp; Architecture (CEA)</a>, <a href="/courses/debug-co-phuong-phap">Debugging Methodically</a>, and <a href="/courses/nhung-iot-chuyen-sau">Embedded Programming &amp; IoT</a>.</li>
</ul>
<a class="link-card codelab" href="/code-lab/c?ref=%2Fcourses%2Fprogramming-fundamentals%2Flearn&amp;reflabel=PRF192%20%E2%80%94%20C%C6%A1%20s%E1%BB%9F%20l%E1%BA%ADp%20tr%C3%ACnh" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Practice in browser: Code Lab C (PRF192)</span><span class="lc-sub">Drill more C input/output and arithmetic exercises directly in the browser whenever you want quick repetition.</span></span>
</a>
<a class="link-card" href="https://en.cppreference.com/w/c/io/fscanf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">cppreference — scanf / fscanf format specifiers</span><span class="lc-sub">Official C11 reference for every conversion specifier (%d, %u, %lf, %c), whitespace handling, and return values.</span></span>
</a>
<a class="link-card" href="https://en.cppreference.com/w/c" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">cppreference — C Language Standard Reference</span><span class="lc-sub">Authoritative lookup for C arithmetic types, &lt;limits.h&gt;, integer literals, escape sequences, and const vs. macros.</span></span>
</a>
<a class="link-card" href="https://gcc.gnu.org/onlinedocs/gcc/Warning-Options.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GCC Manual — Warning Options (-Wall -Wextra)</span><span class="lc-sub">Explains -Wformat and other warnings that catch missing &amp; or %f/%lf mismatches before you submit to a PE grader.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Lab thực hành · Biến, kiểu dữ liệu &amp; nhập/xuất định dạng (Luyện PE)</span>
<h2>Chọn đúng kiểu, đưa đúng địa chỉ, in đúng từng ký tự: buổi luyện PE Chương 2 trên LabFlow</h2>
<p class="lead">Gần như mọi ca mất điểm "oan" ở bài thi thực hành PE Chương 2 đều xuất phát từ sáu quy tắc âm thầm của C: chia hai số nguyên làm rơi mất phần thập phân, quên dấu <code>&amp;</code> trong <code>scanf</code>, gõ nhầm <code>%f</code> thay vì <code>%lf</code> cho <code>double</code>, để phím Enter nằm kẹt trong bộ đệm trước <code>%c</code>, chọn nhầm <code>int</code> 32-bit cho con số vượt <code>INT_MAX</code> (<code>2.147.483.647</code>), hoặc viết macro <code>#define</code> sai cú pháp. Trong buổi lab tự tay làm này, bạn sẽ viết bốn tiện ích console của hệ thống LabFlow từ khung đề kiểu PE, chỉnh sửa và chạy chương trình tự đo trên máy thật kích thước kiểu, bù 2, sai số dấu chấm động IEEE-754 và địa chỉ RAM, rồi cứu một tệp tính phí mượn kit IoT bị đồng đội làm hỏng với đúng sáu lỗi kinh điển Chương 2.</p>

<h3>🎬 Bối cảnh</h3>
<p>Ở <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-1">Lab chương 1</a>, đội bạn đã dựng xong khung C biên dịch sạch và kiểm soát mã thoát <code>0</code>. Sang tuần 2, hệ thống <strong>LabFlow</strong> (dự án đặt phòng lab và mượn thiết bị IoT tại FPTU) bắt đầu nhận dữ liệu thật: số phút sử dụng phòng, số sinh viên chia phí, mã khu vực dạng ký tự hoa, mã tài sản 10 chữ số lớn hơn 2,1 tỉ, cờ trạng thái nhị phân và nhiệt độ cảm biến. Cùng lúc đó, bài <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-final-exam-pe">PE — Thi thực hành PRF192</a> (85 phút, 30% điểm môn, cột điểm quá trình, CLO2–CLO8) chấm trực tiếp chuẩn đầu ra <strong>CLO2</strong> — khai báo, kiểu dữ liệu, biểu thức, ép kiểu và <code>scanf</code>/<code>printf</code> đúng chỉ định — bằng máy chấm so từng ký tự (lệch một dấu cách hay một chữ số lẻ là rớt test). Gấp hơn nữa: một bạn cùng nhóm vừa đẩy tệp <code>q5.c</code> tính phí mượn kit IoT nhưng biên dịch báo lỗi đỏ hàng loạt.</p>
<p>Trước khi bắt đầu, hãy chắc chắn bạn đã học đủ năm bài nền Chương 2: <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-0a-slides-bien-kieu-du-lieu">2.0a — Slide bài giảng: Biến, kiểu dữ liệu &amp; cách bộ nhớ biểu diễn giá trị (slide 1–22)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-0b-slides-literal-hang-nhap-xuat">2.0b — Slide bài giảng: Khai báo biến, literal, hằng có tên &amp; nhập/xuất định dạng (slide 23–44)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-1-bien-hang">2.1 — Biến &amp; hằng số</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-2-kieu-du-lieu">2.2 — Kiểu dữ liệu &amp; cách bộ nhớ lưu trữ</a>, và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-3-scanf-printf">2.3 — Nhập/xuất với scanf &amp; printf</a>. Thời lượng dự kiến: <strong>70–90 phút</strong>.</p>

<div class="callout ok"><p><strong>Bốn liên tưởng đời thường cần giữ trong đầu trước khi gõ mã:</strong></p>
<ul>
<li><strong>Biến &amp; Kiểu dữ liệu (Chiếc hộp có dán nhãn):</strong> Biến giống một ngăn tủ thuê trong RAM có dán nhãn tên; kiểu dữ liệu là hình dạng chiếc hộp. Hộp <code>int</code> chỉ đựng số nguyên (bỏ <code>90 / 60</code> vào là cắt bỏ mất phần <code>.5</code>); hộp <code>signed char</code> 1 byte chỉ đựng được từ <code>-128</code> tới <code>127</code> (lưu ý: kiểu <code>char</code> trần có dấu <code>-128..127</code> hay không dấu <code>0..255</code> phụ thuộc vào nền tảng máy).</li>
<li><strong><code>scanf("%d", &amp;x)</code> vs <code>printf("%d", x)</code> (Đưa địa chỉ nhà vs đọc to lên loa):</strong> <code>scanf</code> phải đặt đồ mới <em>vào đúng ngăn tủ</em> của bạn nên bạn phải đưa <strong>địa chỉ nhà (<code>&amp;x</code>)</strong> cho người giao hàng; còn <code>printf</code> chỉ cần đọc bản sao giá trị (<code>x</code>) lên màn hình nên không cần <code>&amp;</code>.</li>
<li><strong>Bộ đệm nhập (input buffer) &amp; bẫy <code>" %c"</code> (Hộp thư đầu ngõ):</strong> Khi bạn gõ <code>204</code> rồi bấm <code>Enter</code>, bàn phím bỏ vào hộp thư 4 ký tự <code>'2'</code>, <code>'0'</code>, <code>'4'</code> và <code>'&#92;n'</code>. Lệnh <code>%d</code> lấy <code>204</code> đi và để lại phong bì <code>'&#92;n'</code> trong hộp thư. Các mã đọc số tự biết bước qua khoảng trắng, nhưng <code>%c</code> trần sẽ vơ ngay cái <code>'&#92;n'</code> còn sót đó trừ khi bạn đặt một dấu cách phía trước: <code>" %c"</code>.</li>
<li><strong>Đặc tả chuyển đổi (conversion specifier — người phiên dịch):</strong> Bàn phím và màn hình chỉ nói tiếng <em>ký tự</em> (ASCII), còn CPU chỉ tính trên <em>số nhị phân</em>. Các mã <code>%d</code>, <code>%u</code>, <code>%lf</code>, <code>%c</code>, <code>%X</code> chính là người phiên dịch giữa hai thế giới đó.</li>
</ul></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiệm vụ 1 · q1.c</span><span class="lz-t">Hằng số &amp; bẫy chia nguyên</span><span class="lz-d">Dùng <code>const</code>, <code>#define</code> bọc ngoặc, ép kiểu tránh <code>int / int</code>, in <code>%.2f</code> và dấu <code>%%</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2 · q2.c</span><span class="lz-t">Số học ASCII &amp; bẫy <code>" %c"</code></span><span class="lz-d">Đọc xen kẽ <code>int</code>/<code>char</code> qua nhiều dòng an toàn, đổi hoa→thường bằng <code>+32</code>, đổi chữ số bằng <code>- '0'</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 3 · q3.c</span><span class="lz-t"><code>unsigned</code>, đa cơ số &amp; escape</span><span class="lz-d">Lưu mã tài sản vượt <code>INT_MAX</code> bằng <code>%u</code>, in <code>%d/%o/%X</code>, canh cột cố định, thoát <code>&#92;&#92;</code> và <code>&#92;"</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 4 · q4.c + probe</span><span class="lz-t">Phép gán &amp; đo RAM thật</span><span class="lz-d">Chứng minh phép gán chép một chiều phải→trái với <code>%lf</code>, rồi đo thật <code>sizeof</code>, bù 2 và IEEE-754.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 5 · q5.c</span><span class="lz-t">Sự cố: 6 lỗi Chương 2</span><span class="lz-d">Chẩn đoán và sửa 6 lỗi kinh điển Chương 2 từ lỗi biên dịch, cảnh báo tới lỗi chạy âm thầm.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Bàn phím (ASCII)</span><span class="lz-v">Bấm <code>2</code>, <code>0</code>, <code>4</code>, <code>Enter</code> đưa bốn byte ký tự (<code>50</code>, <code>48</code>, <code>52</code>, <code>10</code>) vào bộ đệm nhập <code>stdin</code>.</span></div>
<div class="lz-layer"><span class="lz-k">2. scanf + địa chỉ &amp;</span><span class="lz-v"><code>scanf</code> phiên dịch ký tự sang nhị phân theo chuỗi định dạng (<code>%d</code>, <code>%lf</code>, <code>" %c"</code>) rồi ghi vào địa chỉ RAM <code>&amp;bien</code>.</span></div>
<div class="lz-layer"><span class="lz-k">3. RAM (Nhị phân + Kiểu)</span><span class="lz-v">Mỗi biến chiếm <code>sizeof(kieu)</code> byte: số nguyên lưu bù 2 (hoặc không dấu), số thực lưu IEEE-754, <code>char</code> lưu mã ASCII 1 byte.</span></div>
<div class="lz-layer"><span class="lz-k">4. ALU / FPU</span><span class="lz-v">Phép toán nguyên chạy trong ALU số nguyên (cắt phần lẻ khi chia <code>int / int</code>); phép toán thực chạy trong FPU (cần ít nhất một toán hạng <code>double</code>/<code>float</code>).</span></div>
<div class="lz-layer"><span class="lz-k">5. printf → Màn hình</span><span class="lz-v"><code>printf</code> dịch ngược nhị phân thành ký tự với đúng độ rộng/độ chính xác (<code>%5d</code>, <code>%10.2f</code>) và chuỗi thoát (<code>&#92;n</code>, <code>&#92;&#92;</code>, <code>&#92;"</code>).</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Hoàn thành bài lab này, bạn có thể tự tin đánh dấu đạt năm kỹ năng cốt lõi của Chương 2:</p>
<ul>
<li>Tôi khai báo, khởi tạo và đặt tên biến nhất quán (<code>camelCase</code>, đúng 5 quy tắc, không trùng 32 từ khoá C) và phân biệt rõ <code>const</code> với <code>#define</code> (thay thế macro — macro replacement).</li>
<li>Tôi chọn đúng kiểu dữ liệu (<code>int</code>, <code>unsigned int</code>, <code>double</code>, <code>char</code>) dựa trên <code>sizeof</code> và <code>&lt;limits.h&gt;</code>, đồng thời tránh được bẫy chia nguyên bằng cách ép kiểu trước khi chia.</li>
<li>Tôi vận dụng được số học ký tự ASCII (<code>c + 32</code>, <code>c - 'A' + 1</code>, <code>c - '0'</code>) và tránh hoàn toàn bẫy phím Enter còn sót bằng <code>scanf(" %c", &amp;ch)</code>.</li>
<li>Tôi định dạng được đầu ra canh cột, đa hệ cơ số (<code>%u</code>, <code>%d</code>, <code>%o</code>, <code>%X</code>, <code>%5d</code>, <code>%10.2f</code>, <code>%%</code>) và in đúng dấu gạch chéo ngược/ngoặc kép (<code>&#92;&#92;</code>, <code>&#92;"</code>) theo đúng yêu cầu máy chấm PE.</li>
<li>Tôi chẩn đoán và sửa trọn vẹn sáu lỗi kinh điển Chương 2 qua cả lỗi biên dịch, cảnh báo <code>-Wall -Wextra</code>, lỗi mã thoát và sai lệch đầu ra âm thầm.</li>
</ul>
<div class="callout ok"><p><strong>Đạt khi (toàn bộ lab):</strong></p><ul>
<li>Cả năm chương trình <code>q1.c</code> tới <code>q5.c</code> (cùng <code>type_probe.c</code>) biên dịch sạch với <code>gcc -std=c11 -Wall -Wextra</code> cho ra <strong>0 lỗi và 0 cảnh báo</strong>.</li>
<li>Chạy <code>bash cham.sh</code> đạt đủ <strong>13/13 test</strong> (<code>KET QUA: 13/13 test DAT</code>).</li>
<li>Bạn đã sửa <code>type_probe.c</code> in thêm <code>sizeof(long long)</code> và <code>sizeof(3.14f)</code>, chạy <code>./type_probe</code> 2 lần ở Nhiệm vụ 4B, ghi lại các con số đo thật trên máy mình (<code>0xF5</code> cho ra <code>245</code> và <code>-11</code>, sai số <code>float</code> so với <code>double</code>, biểu thức <code>0.1 + 0.2 == 0.3</code> ra <code>0</code>) và đã đọc địa chỉ RAM ở cả hai lần chạy.</li>
<li>Bạn đã chẩn đoán và sửa đủ 6 lỗi Chương 2 trong <code>q5.c</code> ở Nhiệm vụ 5 mà không chạy mã có hành vi không xác định (quên <code>&amp;</code>).</li>
</ul></div>

<h3>🧰 Chuẩn bị</h3>
<p>Bạn cần một trình biên dịch chuẩn C11 trên máy: <strong>Dev-C++</strong> (MinGW/TDM-GCC) hoặc <strong>VS Code + MinGW-w64</strong> trên Windows, Xcode Command Line Tools (<code>gcc</code>/<code>clang</code>) trên macOS, hoặc GCC trên Linux. Nếu chưa cài, làm theo <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-0-5-cai-dat-moi-truong">Bài 0.5 — Cài đặt &amp; sử dụng DevC++ / VS Code</a> trước rồi kiểm tra bằng <code>gcc --version</code>.</p>
<p class="note-ct">Toàn bộ mã, thông báo lỗi biên dịch, kết quả đo và output trong bài đều được biên dịch và chạy THẬT trên máy soạn (<strong>macOS arm64, Apple clang 21.0.0</strong>, nơi lệnh <code>gcc</code> gọi clang). Trên máy bạn dùng <strong>GCC/MinGW (Dev-C++ Windows)</strong> hay Linux GCC, câu chữ cảnh báo/lỗi sẽ khác và một số cảnh báo có thể không hiện giống clang — nếu GCC không báo, hãy tự rà từng dòng <code>scanf</code> và phép chia theo hướng dẫn. Ngoài ra, trên macOS arm64 <code>sizeof(long)</code> là <code>8</code> byte còn trên Windows MinGW64 thường là <code>4</code> byte, và khoảng giá trị của <code>char</code> trần cũng đổi theo nền tảng (<code>-128..127</code> trên macOS/Windows x86, hoặc <code>0..255</code> trên ARM Linux/Raspberry Pi); để chạy đồng nhất trên cả MinGW đời cũ, bài lab không dùng <code>%zu</code> hay <code>%lld</code> mà ép <code>(int)sizeof(...)</code> in <code>%d</code> và dùng <code>unsigned int</code> in <code>%u</code>. Cuối cùng, khi chạy bằng chuyển hướng đầu vào (<code>./q1 &lt; tests/q1-1.in</code>), chữ trong tệp đầu vào sẽ <em>không</em> hiện lên màn hình; khi bạn gõ tay trực tiếp thì màn hình sẽ hiện cả chữ bạn gõ lẫn kết quả chương trình.</p>

<p><strong>Bước 1 — Dựng trọn bộ khởi đầu trực tiếp trong terminal</strong> (Terminal trên macOS/Linux, hoặc <strong>Git Bash</strong> trên Windows). Chép và chạy MỘT khối lệnh duy nhất bên dưới — nó tạo thư mục <code>prf192-lab-2/</code> chứa đầy đủ các tệp khung (<code>q1.c</code>–<code>q5.c</code>, <code>type_probe.c</code>), máy chấm nhỏ kiểu PE (<code>cham.sh</code>) và toàn bộ 13 cặp test (<code>tests/*.in</code>, <code>tests/*.ans</code>):</p>
<pre><code class="language-bash">mkdir -p prf192-lab-2/tests &amp;&amp; cd prf192-lab-2
cat &gt; cham.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
# May cham nho kieu PE cho Lab chuong 2 (chay tren macOS / Linux / Git Bash Windows)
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
 * Lab chuong 2 - Nhiem vu 1 (q1.c): Phieu tinh phi phong lab LabFlow
 * Luyen: const, #define co ngoac, tranh bay chia nguyen, printf %.2f va %%
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q1 q1.c
 */
#include &lt;stdio.h&gt;

/* TODO: Dinh nghia macro MINUTES_PER_HOUR bang (60.0) (khong dau =, khong dau ;) */

int main(void) {
    /* TODO: Khai bao hang const double HOURLY_RATE = 25000.0 va VAT_RATE = 0.08 */
    int totalMinutes = 0;
    int numStudents = 1;

    if (scanf("%d %d", &amp;totalMinutes, &amp;numStudents) != 2) {
        return 1;
    }

    /*
     * TODO:
     * 1. Tinh hours = (double)totalMinutes / MINUTES_PER_HOUR (tranh chia nguyen!)
     * 2. Tinh subtotal = hours * HOURLY_RATE
     * 3. Tinh totalFee = subtotal * (1.0 + VAT_RATE)
     * 4. Tinh perStudent = totalFee / numStudents
     * 5. In dung 4 dong (moi dong ket thuc bang '&#92;n', dung %% de in dau %):
     *    Duration: &lt;hours %.2f&gt; hours
     *    Subtotal: &lt;subtotal %.2f&gt; VND
     *    Total (incl. 8% VAT): &lt;totalFee %.2f&gt; VND
     *    Per student: &lt;perStudent %.2f&gt; VND
     */

    (void)totalMinutes;
    (void)numStudents;
    return 0;
}
EOF
cat &gt; q2.c &lt;&lt;'EOF'
/*
 * Lab chuong 2 - Nhiem vu 2 (q2.c): Giai ma the thiet bi LabFlow (ASCII &amp; bo dem scanf)
 * Luyen: char la so nguyen ASCII, '0'/'A'/'a', scanf(" %c", &amp;ch) tranh ENTER sot
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q2 q2.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int labId = 0;
    char zoneUpper = 'A';
    char slotDigit = '0';

    /*
     * TODO 1: Doc labId (int), zoneUpper (char), slotDigit (char) bang scanf.
     * Chu y: dat dau cach truoc %c (" %c") de bo qua ky tu '&#92;n' con sot trong bo dem!
     * Kiem tra gia tri tra ve cua scanf; neu doc thieu thi return 1;
     */

    /*
     * TODO 2:
     * 1. Tinh zoneLower = (char)(zoneUpper + 32)
     * 2. Tinh zoneRank  = zoneUpper - 'A' + 1
     * 3. Tinh slotValue = slotDigit - '0'
     * 4. Tinh slotCode  = labId * 10 + slotValue
     * 5. In dung 3 dong:
     *    Zone: &lt;zoneUpper&gt; (ASCII &lt;ma&gt;) -&gt; lower: &lt;zoneLower&gt; (ASCII &lt;ma&gt;), rank: &lt;zoneRank&gt;
     *    Digit char: '&lt;slotDigit&gt;' (ASCII &lt;ma&gt;) -&gt; numeric value: &lt;slotValue&gt;
     *    Slot code: &lt;slotCode&gt;
     */

    (void)labId;
    (void)zoneUpper;
    (void)slotDigit;
    return 0;
}
EOF
cat &gt; q3.c &lt;&lt;'EOF'
/*
 * Lab chuong 2 - Nhiem vu 3 (q3.c): Bang hoa don &amp; duong dan log LabFlow
 * Luyen: unsigned int (%u), da he co so (%d/%o/%X), can cot printf, escape sequence
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q3 q3.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    unsigned int assetId = 0U;
    int statusFlags = 0;
    double unitPrice = 0.0;
    int qty = 0;

    /*
     * TODO 1: Doc 4 gia tri assetId (%u), statusFlags (%d), unitPrice (%lf), qty (%d)
     * bang scanf; neu doc duoi 4 gia tri thi return 1;
     */

    /*
     * TODO 2:
     * 1. Tinh total = unitPrice * qty
     * 2. In dung 5 dong (can cot: qty dung %5d, unitPrice va total dung %10.2f):
     *    Asset ID: &lt;assetId&gt;
     *    Flags: dec=&lt;dec&gt; | oct=&lt;oct&gt; | hex=&lt;HEX&gt;
     *    Table: |&lt;qty %5d&gt;|&lt;unitPrice %10.2f&gt;|&lt;total %10.2f&gt;|
     *    Quote: "LabFlow" (100% verified)
     *    Log path: C:&#92;LabFlow&#92;new&#92;table.txt
     */

    (void)assetId;
    (void)statusFlags;
    (void)unitPrice;
    (void)qty;
    return 0;
}
EOF
cat &gt; q4.c &lt;&lt;'EOF'
/*
 * Lab chuong 2 - Nhiem vu 4A (q4.c): Hieu chinh nhiet do cam bien LabFlow
 * Luyen: phep gan mot chieu (sao chep phai -&gt; trai), double (%lf), tranh chia nguyen 9/5
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q4 q4.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    double tempC = 0.0;
    double offsetC = 0.0;

    /*
     * TODO 1: Doc tempC va offsetC bang scanf("%lf %lf", &amp;tempC, &amp;offsetC).
     * Neu scanf != 2 thi return 1;
     */

    /*
     * TODO 2:
     * 1. Sao chep: double originalC = tempC;
     * 2. Cap nhat: tempC = tempC + offsetC; (originalC KHONG doi theo tempC)
     * 3. Doi do F: originalF = originalC * 9.0 / 5.0 + 32.0
     *              adjustedF = tempC * 9.0 / 5.0 + 32.0
     * 4. Tinh deltaF = adjustedF - originalF
     * 5. In dung 4 dong (tat ca dung %.2f):
     *    Original: &lt;originalC&gt; C
     *    Adjusted: &lt;tempC&gt; C
     *    Fahrenheit: &lt;adjustedF&gt; F
     *    Delta F: &lt;deltaF&gt; F
     */

    (void)tempC;
    (void)offsetC;
    return 0;
}
EOF
cat &gt; q5.c &lt;&lt;'EOF'
/*
 * Lab chuong 2 - Nhiem vu 5 (q5.c): Phieu muon kit IoT LabFlow (CO SAN 6 LOI CHUONG 2!)
 * Nhiem vu: chan doan va sua du 6 loi de bien dich 0 canh bao va dat 2/2 test.
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q5 q5.c
 */
#include &lt;stdio.h&gt;
#define DISCOUNT_RATIO 1/5;

int main(void) {
    int room = 0;
    char tier = '?';
    Double rate = 0.0;
    int hours = 0;
    int members = 1;

    if (scanf("%d", room) != 1) {
        return 1;
    }
    if (scanf("%c", &amp;tier) != 1) {
        return 1;
    }
    if (scanf("%f", &amp;rate) != 1) {
        return 1;
    }
    if (scanf("%d %d", &amp;hours, &amp;members) != 2) {
        return 1;
    }

    double grossCost = rate * hours;
    double discount = DISCOUNT_RATIO * grossCost;
    double netCost = grossCost - discount;
    double avgHours = hours / members;

    printf("Room: DE-%d | Tier: %c&#92;n", room, tier);
    printf("Gross: %.2f | Discount (20%%): %.2f&#92;n", grossCost, discount);
    printf("Net: %.2f | Avg hours/member: %.2f&#92;n", netCost, avgHours);

    return 0;
}
EOF
cat &gt; type_probe.c &lt;&lt;'EOF'
/*
 * Lab chuong 2 - Nhiem vu 4B (type_probe.c): Khao sat kich thuoc, mien gia tri, bu 2 &amp; IEEE-754
 * Bien dich: gcc -std=c11 -Wall -Wextra -o type_probe type_probe.c
 * Chay:      ./type_probe
 */
#include &lt;stdio.h&gt;
#include &lt;limits.h&gt;

int main(void) {
    int i1 = 10;
    int i2 = 20;
    double d1 = 3.5;

    /* 1. Kich thuoc byte va mien gia tri tu &lt;limits.h&gt; */
    printf("=== 1. sizeof &amp; &lt;limits.h&gt; ===&#92;n");
    printf("char   : %d byte  (%d .. %d)&#92;n", (int)sizeof(char), CHAR_MIN, CHAR_MAX);
    printf("short  : %d byte  (%d .. %d)&#92;n", (int)sizeof(short), SHRT_MIN, SHRT_MAX);
    printf("int    : %d byte  (%d .. %d)&#92;n", (int)sizeof(int), INT_MIN, INT_MAX);
    printf("uint   : %d byte  (0 .. %u)&#92;n", (int)sizeof(unsigned int), UINT_MAX);
    printf("long   : %d byte&#92;n", (int)sizeof(long));
    printf("float  : %d byte&#92;n", (int)sizeof(float));
    printf("double : %d byte&#92;n", (int)sizeof(double));
    /* TODO (Phan B - Buoc 2): Du doan truoc, roi them 2 dong printf in (int)sizeof(long long) va (int)sizeof(3.14f) */

    /* 2. Cung mot day bit 1111 0101 (0xF5): unsigned char vs signed char (bu 2) */
    unsigned char rawUnsigned = 0xF5U;
    signed char rawSigned = (signed char)0xF5;
    printf("&#92;n=== 2. Same 8 bits 0xF5 (1111 0101) ===&#92;n");
    printf("unsigned char = %u&#92;n", (unsigned int)rawUnsigned);
    printf("signed char   = %d&#92;n", (int)rawSigned);

    /* 3. Do chinh xac float vs double &amp; bay 0.1 + 0.2 */
    float fBig = 123456789.0f;
    double dBig = 123456789.0;
    double sum = 0.1 + 0.2;
    printf("&#92;n=== 3. IEEE-754 precision ===&#92;n");
    printf("float  123456789.0f -&gt; %.1f&#92;n", fBig);
    printf("double 123456789.0  -&gt; %.1f&#92;n", dBig);
    printf("0.1 + 0.2           -&gt; %.17f (== 0.3? %d)&#92;n", sum, (sum == 0.3));

    /* 4. Dia chi RAM bang &amp; va %p (thuong doi moi lan chay neu bat ASLR) */
    printf("&#92;n=== 4. RAM addresses (&amp;) ===&#92;n");
    printf("i1=%d at %p (%d byte)&#92;n", i1, (void *)&amp;i1, (int)sizeof(i1));
    printf("i2=%d at %p (%d byte)&#92;n", i2, (void *)&amp;i2, (int)sizeof(i2));
    printf("d1=%.1f at %p (%d byte)&#92;n", d1, (void *)&amp;d1, (int)sizeof(d1));

    return 0;
}
EOF
cat &gt; tests/q1-1.ans &lt;&lt;'EOF'
Duration: 1.50 hours
Subtotal: 37500.00 VND
Total (incl. 8% VAT): 40500.00 VND
Per student: 10125.00 VND
EOF
cat &gt; tests/q1-1.in &lt;&lt;'EOF'
90 4
EOF
cat &gt; tests/q1-2.ans &lt;&lt;'EOF'
Duration: 0.75 hours
Subtotal: 18750.00 VND
Total (incl. 8% VAT): 20250.00 VND
Per student: 10125.00 VND
EOF
cat &gt; tests/q1-2.in &lt;&lt;'EOF'
45 2
EOF
cat &gt; tests/q1-3.ans &lt;&lt;'EOF'
Duration: 1.67 hours
Subtotal: 41666.67 VND
Total (incl. 8% VAT): 45000.00 VND
Per student: 15000.00 VND
EOF
cat &gt; tests/q1-3.in &lt;&lt;'EOF'
100 3
EOF
cat &gt; tests/q2-1.ans &lt;&lt;'EOF'
Zone: B (ASCII 66) -&gt; lower: b (ASCII 98), rank: 2
Digit char: '7' (ASCII 55) -&gt; numeric value: 7
Slot code: 2047
EOF
cat &gt; tests/q2-1.in &lt;&lt;'EOF'
204
B
7
EOF
cat &gt; tests/q2-2.ans &lt;&lt;'EOF'
Zone: A (ASCII 65) -&gt; lower: a (ASCII 97), rank: 1
Digit char: '0' (ASCII 48) -&gt; numeric value: 0
Slot code: 1050
EOF
cat &gt; tests/q2-2.in &lt;&lt;'EOF'
105
A
0
EOF
cat &gt; tests/q2-3.ans &lt;&lt;'EOF'
Zone: Z (ASCII 90) -&gt; lower: z (ASCII 122), rank: 26
Digit char: '9' (ASCII 57) -&gt; numeric value: 9
Slot code: 3189
EOF
cat &gt; tests/q2-3.in &lt;&lt;'EOF'
318
Z
9
EOF
cat &gt; tests/q3-1.ans &lt;&lt;'EOF'
Asset ID: 2345678901
Flags: dec=255 | oct=377 | hex=FF
Table: |    3|    125.50|    376.50|
Quote: "LabFlow" (100% verified)
Log path: C:&#92;LabFlow&#92;new&#92;table.txt
EOF
cat &gt; tests/q3-1.in &lt;&lt;'EOF'
2345678901 255 125.5 3
EOF
cat &gt; tests/q3-2.ans &lt;&lt;'EOF'
Asset ID: 3000000005
Flags: dec=65 | oct=101 | hex=41
Table: |   12|     49.25|    591.00|
Quote: "LabFlow" (100% verified)
Log path: C:&#92;LabFlow&#92;new&#92;table.txt
EOF
cat &gt; tests/q3-2.in &lt;&lt;'EOF'
3000000005 65 49.25 12
EOF
cat &gt; tests/q4-1.ans &lt;&lt;'EOF'
Original: 25.00 C
Adjusted: 27.50 C
Fahrenheit: 81.50 F
Delta F: 4.50 F
EOF
cat &gt; tests/q4-1.in &lt;&lt;'EOF'
25.0 2.5
EOF
cat &gt; tests/q4-2.ans &lt;&lt;'EOF'
Original: 0.00 C
Adjusted: -5.00 C
Fahrenheit: 23.00 F
Delta F: -9.00 F
EOF
cat &gt; tests/q4-2.in &lt;&lt;'EOF'
0.0 -5.0
EOF
cat &gt; tests/q4-3.ans &lt;&lt;'EOF'
Original: 36.50 C
Adjusted: 37.75 C
Fahrenheit: 99.95 F
Delta F: 2.25 F
EOF
cat &gt; tests/q4-3.in &lt;&lt;'EOF'
36.5 1.25
EOF
cat &gt; tests/q5-1.ans &lt;&lt;'EOF'
Room: DE-205 | Tier: A
Gross: 75000.00 | Discount (20%): 15000.00
Net: 60000.00 | Avg hours/member: 2.50
EOF
cat &gt; tests/q5-1.in &lt;&lt;'EOF'
205
A
15000.0
5 2
EOF
cat &gt; tests/q5-2.ans &lt;&lt;'EOF'
Room: DE-308 | Tier: S
Gross: 171503.50 | Discount (20%): 34300.70
Net: 137202.80 | Avg hours/member: 1.75
EOF
cat &gt; tests/q5-2.in &lt;&lt;'EOF'
308
S
24500.5
7 4
EOF</code></pre>

<div class="callout warn"><p><strong>Nếu bạn dùng Windows không có Git Bash (Dev-C++ / CMD):</strong> Rất khuyến nghị cài <strong>Git for Windows</strong> (có sẵn <strong>Git Bash</strong>) để chạy một lệnh duy nhất tạo đủ 13 cặp test và dùng <code>bash cham.sh</code> chấm tự động 13/13 (đặc biệt tiện cho Nhiệm vụ 5 Đợt 2–3). Nếu bắt buộc làm không có Git Bash:</p>
<ul>
<li><strong>Bật cờ chuẩn C11 &amp; cảnh báo trong Dev-C++:</strong> Bấm <code>F11</code> mặc định <em>không</em> có <code>-Wall -Wextra</code>. Vào <strong>Tools → Compiler Options</strong>, tick ô <em>"Add the following commands when calling the compiler"</em>, thêm <code>-std=c11 -Wall -Wextra</code> rồi bấm OK.</li>
<li><strong>Tạo các tệp mã và 13 cặp test:</strong> Tự tạo thư mục <code>prf192-lab-2</code> và thư mục con <code>prf192-lab-2&#92;tests</code>. Tạo từng tệp <code>.c</code> trong Dev-C++ (<strong>File → New → Source File</strong>, lưu ĐÚNG đuôi <code>.c</code>, không lưu <code>.cpp</code> hay <code>.c.txt</code>). Với 13 cặp tệp test (<code>tests&#92;q1-1.in</code> / <code>.ans</code> tới <code>q5-2.in</code> / <code>.ans</code>), chép từng khối tương ứng ở trên vào Notepad rồi lưu với <em>Save as type: All Files</em>.</li>
<li><strong>Biên dịch và so kết quả tự động bằng CMD</strong> (mở CMD trong thư mục <code>prf192-lab-2</code> thay vì so mắt): chạy <code>gcc -std=c11 -Wall -Wextra -o q1.exe q1.c</code>, sau đó <code>q1.exe &lt; tests&#92;q1-1.in &gt; out.txt</code>, kiểm tra mã thoát bằng <code>echo %ERRORLEVEL%</code> (phải là <code>0</code> — rất quan trọng ở Nhiệm vụ 5!), rồi so khớp từng ký tự bằng <code>fc out.txt tests&#92;q1-1.ans</code> (ra <code>FC: no differences encountered</code> là ĐẠT). Lặp lại cho đủ 13 cặp test.</li>
</ul></div>

<p><strong>Bước 2 — Kiểm tra lại cây thư mục khởi đầu:</strong></p>
<pre><code class="language-text">prf192-lab-2/
├── cham.sh              # May cham nho kieu PE (13 test cho q1..q5)
├── q1.c                 # Khung Nhiem vu 1 (TODO: hang so &amp; tinh phi)
├── q2.c                 # Khung Nhiem vu 2 (TODO: so hoc ASCII &amp; scanf " %c")
├── q3.c                 # Khung Nhiem vu 3 (TODO: %u, %o/%X, canh cot &amp; escape)
├── q4.c                 # Khung Nhiem vu 4A (TODO: phep gan mot chieu &amp; doi nhiet do)
├── type_probe.c         # Nhiem vu 4B: chuong trinh do kieu/bo nho (TODO: them long long &amp; 3.14f)
├── q5.c                 # Nhiem vu 5: tep hong chua san 6 loi kinh dien Chuong 2
└── tests/
    ├── q1-1.in/.ans ... q1-3.in/.ans
    ├── q2-1.in/.ans ... q2-3.in/.ans
    ├── q3-1.in/.ans, q3-2.in/.ans
    ├── q4-1.in/.ans ... q4-3.in/.ans
    └── q5-1.in/.ans, q5-2.in/.ans</code></pre>

<h3>🛠 Các nhiệm vụ</h3>
<p>Làm lần lượt từ Nhiệm vụ 1 tới Nhiệm vụ 5. Với máy chấm kiểu PE, <strong>không</strong> in thêm dòng nhắc kiểu <code>"Nhap so: "</code> trong <code>q1.c</code>–<code>q5.c</code> vì máy chấm so từng ký tự đầu ra với tệp <code>.ans</code>. Mọi tệp <code>q*.c</code> phải kết thúc bằng <code>return 0;</code> khi chạy đúng (và chỉ <code>return 1;</code> khi <code>scanf</code> đọc thiếu dữ liệu).</p>

<h4>Nhiệm vụ 1 — Phiếu tính phí phòng lab bằng <code>const</code>, <code>#define</code> và tránh bẫy chia nguyên (<code>q1.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Luyện trực tiếp <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-1-bien-hang">Bài 2.1</a> (khai báo biến, quy tắc đặt tên, hằng <code>const</code> vs <code>#define</code>), <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-2-kieu-du-lieu">Bài 2.2</a> (bẫy chia số nguyên) và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-0b-slides-literal-hang-nhap-xuat">2.0b slide 34–38</a> (<code>#define</code> không dấu <code>=</code>, không dấu <code>;</code>, bọc ngoặc giá trị macro, và in dấu phần trăm thật bằng <code>%%</code>).</p>
<p><strong>Việc phải làm:</strong> Mở <code>q1.c</code> và hoàn thiện các chỗ <code>TODO</code>:</p>
<ol>
<li>Định nghĩa macro tiền xử lý <code>#define MINUTES_PER_HOUR (60.0)</code> ngay dưới <code>#include &lt;stdio.h&gt;</code> (không có dấu <code>=</code>, không có dấu <code>;</code> ở cuối).</li>
<li>Trong <code>main(void)</code>, khai báo hai hằng có kiểu: <code>const double HOURLY_RATE = 25000.0;</code> và <code>const double VAT_RATE = 0.08;</code>.</li>
<li>Sau lệnh <code>scanf</code> đã viết sẵn (đọc <code>totalMinutes</code> và <code>numStudents</code>), tính:
  <ul>
  <li><code>hours = (double)totalMinutes / MINUTES_PER_HOUR;</code> (ép kiểu trước khi chia để không bị cắt cụt như <code>90 / 60 == 1</code>!)</li>
  <li><code>subtotal = hours * HOURLY_RATE;</code></li>
  <li><code>totalFee = subtotal * (1.0 + VAT_RATE);</code></li>
  <li><code>perStudent = totalFee / numStudents;</code></li>
  </ul>
</li>
<li>In đúng 4 dòng với 2 chữ số thập phân (<code>%.2f</code>), dùng <code>%%</code> để in chữ <code>8% VAT</code>, rồi xoá hai dòng <code>(void)</code> tạm.</li>
</ol>
<p><strong>Dữ liệu vào mẫu (<code>tests/q1-1.in</code>):</strong></p>
<pre><code class="language-text">90 4</code></pre>
<p><strong>Lệnh biên dịch và tự kiểm:</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q1 q1.c &amp;&amp; ./q1 &lt; tests/q1-1.in
bash cham.sh q1</code></pre>
<p><strong>Output mong đợi với <code>tests/q1-1.in</code> (chép từ lần chạy thật của lời giải):</strong></p>
<div class="out">Duration: 1.50 hours
Subtotal: 37500.00 VND
Total (incl. 8% VAT): 40500.00 VND
Per student: 10125.00 VND</div>
<p><strong>Đạt khi:</strong> <code>q1.c</code> dùng đủ <code>#define MINUTES_PER_HOUR (60.0)</code> và <code>const double</code>, biên dịch 0 cảnh báo, và <code>bash cham.sh q1</code> in <code>KET QUA: 3/3 test DAT</code> (gồm cả <code>45 2</code> → <code>0.75 hours</code> và <code>100 3</code> → <code>1.67 hours</code>).</p>

<h4>Nhiệm vụ 2 — Giải mã thẻ thiết bị LabFlow bằng số học ASCII &amp; bẫy bộ đệm <code>" %c"</code> (<code>q2.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Luyện <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-0a-slides-bien-kieu-du-lieu">2.0a slide 19–20</a> (<code>char</code> thực chất là số nguyên nhỏ theo bảng mã ASCII với 4 mốc neo <code>'0'=48</code>, <code>'A'=65</code>, <code>'a'=97</code>, khoảng cách hoa–thường <code>+32</code>, đổi ký tự chữ số sang số bằng <code>- '0'</code>) và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-0b-slides-literal-hang-nhap-xuat">2.0b slide 42</a> + <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-3-scanf-printf">Bài 2.3</a> (vì sao phải đặt dấu cách trước <code>%c</code> trong <code>scanf(" %c", &amp;ch)</code> sau khi đọc số). Bạn <em>không</em> cần thư viện <code>&lt;ctype.h&gt;</code> (sẽ học ở <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-2-math-ctype">Chương 7</a>).</p>
<p><strong>Việc phải làm:</strong> Mở <code>q2.c</code> và điền cả hai mục <code>TODO</code>:</p>
<ol>
<li>Đọc <code>labId</code> (<code>int</code>), <code>zoneUpper</code> (chữ cái IN HOA <code>'A'..'Z'</code>) và <code>slotDigit</code> (ký tự chữ số <code>'0'..'9'</code>) bằng <code>scanf</code> có dấu <code>&amp;</code> và có dấu cách đứng trước mỗi <code>%c</code> (<code>" %c"</code>). Kiểm tra giá trị trả về của <code>scanf</code>, nếu đọc thiếu thì <code>return 1;</code>. Để ý tệp <code>tests/q2-1.in</code> đặt ba giá trị trên <strong>ba dòng riêng</strong> — nếu thiếu dấu cách trước <code>%c</code>, <code>zoneUpper</code> sẽ nuốt ngay phím xuống dòng <code>'&#92;n'</code>!</li>
<li>Tính toán:
  <ul>
  <li><code>zoneLower = (char)(zoneUpper + 32);</code></li>
  <li><code>zoneRank = zoneUpper - 'A' + 1;</code> (<code>'A'</code> → <code>1</code>, <code>'B'</code> → <code>2</code>, …, <code>'Z'</code> → <code>26</code>)</li>
  <li><code>slotValue = slotDigit - '0';</code> (đổi ký tự <code>'7'</code> mã 55 thành số nguyên <code>7</code>)</li>
  <li><code>slotCode = labId * 10 + slotValue;</code></li>
  </ul>
</li>
<li>In đúng 3 dòng như mẫu bên dưới (chú ý cặp nháy đơn quanh <code>'7'</code> và ép <code>(int)zoneUpper</code> khi in mã ASCII bằng <code>%d</code>), rồi xoá các dòng <code>(void)</code> tạm.</li>
</ol>
<p><strong>Dữ liệu vào mẫu (<code>tests/q2-1.in</code>):</strong></p>
<pre><code class="language-text">204
B
7</code></pre>
<p><strong>Lệnh biên dịch và tự kiểm:</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q2 q2.c &amp;&amp; ./q2 &lt; tests/q2-1.in
bash cham.sh q2</code></pre>
<p><strong>Output mong đợi với <code>tests/q2-1.in</code> (chép từ lần chạy thật của lời giải):</strong></p>
<div class="out">Zone: B (ASCII 66) -&gt; lower: b (ASCII 98), rank: 2
Digit char: '7' (ASCII 55) -&gt; numeric value: 7
Slot code: 2047</div>
<p><strong>Đạt khi:</strong> <code>q2.c</code> biên dịch 0 cảnh báo và <code>bash cham.sh q2</code> in <code>KET QUA: 3/3 test DAT</code> (xử lý đúng cả hai biên <code>A</code>/<code>0</code> và <code>Z</code>/<code>9</code> trên dữ liệu nhiều dòng).</p>

<h4>Nhiệm vụ 3 — Bảng hoá đơn canh cột, cờ đa hệ cơ số &amp; đường dẫn log Windows (<code>q3.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Luyện <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-0a-slides-bien-kieu-du-lieu">2.0a slide 18 &amp; 21</a> (chọn <code>unsigned int</code> khi mã tài sản như <code>2.345.678.901</code> vượt quá <code>INT_MAX = 2.147.483.647</code>) và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-0b-slides-literal-hang-nhap-xuat">2.0b slide 33–34 &amp; 40</a> (chuỗi thoát escape sequence <code>&#92;&#92;</code>, <code>&#92;"</code> để in đường dẫn Windows không bị vỡ vì <code>&#92;n</code>/<code>&#92;t</code>, in đa cơ số <code>%d</code>/<code>%o</code>/<code>%X</code>, và canh cột cố định <code>%5d</code> / <code>%10.2f</code>).</p>
<p><strong>Việc phải làm:</strong> Mở <code>q3.c</code> và hoàn thiện cả hai mục <code>TODO</code>:</p>
<ol>
<li>Đọc bốn giá trị trên cùng một dòng: <code>assetId</code> (<code>%u</code>), <code>statusFlags</code> (<code>%d</code>), <code>unitPrice</code> (<code>%lf</code> — nhớ <code>%lf</code> cho <code>double</code> trong <code>scanf</code>!) và <code>qty</code> (<code>%d</code>). Nếu <code>scanf</code> trả về khác <code>4</code> thì <code>return 1;</code>.</li>
<li>Tính <code>total = unitPrice * qty;</code>.</li>
<li>In đúng 5 dòng:
  <ul>
  <li>Dòng 1: <code>Asset ID: %u&#92;n</code></li>
  <li>Dòng 2: <code>Flags: dec=%d | oct=%o | hex=%X&#92;n</code> (ép sang <code>(unsigned int)statusFlags</code> cho đúng kiểu mà <code>%o</code> và <code>%X</code> mong đợi — thói quen tốt, không ép cũng không có cảnh báo với giá trị dương)</li>
  <li>Dòng 3: <code>Table: |%5d|%10.2f|%10.2f|&#92;n</code> (canh phải trong 3 cột rộng lần lượt 5, 10, 10 ký tự)</li>
  <li>Dòng 4: <code>Quote: "LabFlow" (100% verified)</code> — thoát dấu ngoặc kép bằng <code>&#92;"</code> và dấu phần trăm bằng <code>%%</code></li>
  <li>Dòng 5: <code>Log path: C:&#92;LabFlow&#92;new&#92;table.txt</code> — nhân đôi mọi dấu gạch chéo ngược thành <code>&#92;&#92;</code> để <code>&#92;n</code> và <code>&#92;t</code> không bị biến thành xuống dòng và tab!</li>
  </ul>
</li>
<li>Xoá các dòng <code>(void)</code> tạm sau khi đã dùng đủ cả bốn biến.</li>
</ol>
<p><strong>Dữ liệu vào mẫu (<code>tests/q3-1.in</code>):</strong></p>
<pre><code class="language-text">2345678901 255 125.5 3</code></pre>
<p><strong>Lệnh biên dịch và tự kiểm:</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q3 q3.c &amp;&amp; ./q3 &lt; tests/q3-1.in
bash cham.sh q3</code></pre>
<p><strong>Output mong đợi với <code>tests/q3-1.in</code> (chép từ lần chạy thật của lời giải):</strong></p>
<div class="out">Asset ID: 2345678901
Flags: dec=255 | oct=377 | hex=FF
Table: |    3|    125.50|    376.50|
Quote: "LabFlow" (100% verified)
Log path: C:&#92;LabFlow&#92;new&#92;table.txt</div>
<p><strong>Đạt khi:</strong> <code>q3.c</code> biên dịch 0 cảnh báo và <code>bash cham.sh q3</code> in <code>KET QUA: 2/2 test DAT</code> (in đúng mã <code>3000000005</code> không bị tràn sang âm, và <code>65</code> ra đúng <code>oct=101 | hex=41</code>).</p>

<h4>Nhiệm vụ 4 — Phần A: Phép gán một chiều &amp; hiệu chỉnh nhiệt độ (<code>q4.c</code>) · Phần B: Khảo sát thật <code>sizeof</code>, bù 2 &amp; IEEE-754 (<code>type_probe.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Phần A luyện <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-0b-slides-literal-hang-nhap-xuat">2.0b slide 26 &amp; 43</a> (phép gán <code>=</code> sao chép một lần từ phải sang trái; sửa biến gốc về sau không làm đổi biến đã sao chép) và tránh bẫy chia nguyên <code>9 / 5</code> khi đổi độ C sang độ F. Phần B giúp bạn <em>tận mắt chứng kiến</em> bốn sự thật bộ nhớ trong <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-0a-slides-bien-kieu-du-lieu">2.0a slide 8–22</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-0b-slides-literal-hang-nhap-xuat">2.0b slide 28 &amp; 44</a>.</p>
<p><strong>Phần A — Việc phải làm trong <code>q4.c</code>:</strong></p>
<ol>
<li>Đọc <code>tempC</code> và <code>offsetC</code> bằng <code>scanf("%lf %lf", &amp;tempC, &amp;offsetC)</code> (trả <code>1</code> nếu <code>!= 2</code>).</li>
<li>Sao chép giá trị ban đầu: <code>double originalC = tempC;</code>. Sau đó cập nhật <code>tempC = tempC + offsetC;</code> (để ý <code>originalC</code> vẫn giữ nguyên giá trị trước hiệu chỉnh!).</li>
<li>Đổi cả hai sang độ F bằng literal thực: <code>originalF = originalC * 9.0 / 5.0 + 32.0;</code> và <code>adjustedF = tempC * 9.0 / 5.0 + 32.0;</code>, rồi tính <code>deltaF = adjustedF - originalF;</code>.</li>
<li>In đúng 4 dòng với <code>%.2f</code>, rồi xoá các dòng <code>(void)</code> tạm.</li>
</ol>
<p><strong>Dữ liệu vào mẫu (<code>tests/q4-1.in</code>):</strong></p>
<pre><code class="language-text">25.0 2.5</code></pre>
<p><strong>Lệnh biên dịch và tự kiểm Phần A:</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q4 q4.c &amp;&amp; ./q4 &lt; tests/q4-1.in
bash cham.sh q4</code></pre>
<p><strong>Output mong đợi với <code>tests/q4-1.in</code> (chép từ lần chạy thật của lời giải):</strong></p>
<div class="out">Original: 25.00 C
Adjusted: 27.50 C
Fahrenheit: 81.50 F
Delta F: 4.50 F</div>

<p><strong>Phần B — Dự đoán, sửa rồi chạy <code>type_probe.c</code> hai lần liên tiếp để soi tận mắt bộ nhớ và số học trên máy bạn:</strong></p>
<ol>
<li><strong>Dự đoán ra giấy trước:</strong> Trước khi sửa mã, hãy tự đoán xem <code>sizeof(long long)</code> và <code>sizeof(3.14f)</code> (so với <code>sizeof(3.14)</code> không có hậu tố <code>f</code>) ra mấy byte trên máy mình.</li>
<li><strong>Sửa <code>type_probe.c</code> (tìm dòng <code>TODO</code> ở Mục 1):</strong> Thêm hai dòng <code>printf</code> ngay sau dòng <code>double</code> để in <code>(int)sizeof(long long)</code> và <code>(int)sizeof(3.14f)</code> (so sánh luôn với <code>(int)sizeof(3.14)</code>):
  <code>printf("llong  : %d byte&#92;n", (int)sizeof(long long));</code> và <code>printf("3.14f  : %d byte (vs 3.14 : %d byte)&#92;n", (int)sizeof(3.14f), (int)sizeof(3.14));</code>.</li>
<li><strong>Biên dịch 0 cảnh báo và chạy hai lần liên tiếp:</strong></li>
</ol>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o type_probe type_probe.c
./type_probe
./type_probe</code></pre>
<p><strong>Output chạy thật đo trên máy soạn sau Bước 2 (macOS arm64, Apple clang 21.0.0 — <code>sizeof(long)</code>, khoảng của <code>char</code> cũng đổi theo nền tảng và có thể là <code>0..255</code> trên ARM Linux/Raspberry Pi, và địa chỉ RAM <code>%p</code> trên máy bạn sẽ khác):</strong></p>
<div class="out">--- Run 1 ---
=== 1. sizeof &amp; &lt;limits.h&gt; ===
char   : 1 byte  (-128 .. 127)
short  : 2 byte  (-32768 .. 32767)
int    : 4 byte  (-2147483648 .. 2147483647)
uint   : 4 byte  (0 .. 4294967295)
long   : 8 byte
float  : 4 byte
double : 8 byte
llong  : 8 byte
3.14f  : 4 byte (vs 3.14 : 8 byte)

=== 2. Same 8 bits 0xF5 (1111 0101) ===
unsigned char = 245
signed char   = -11

=== 3. IEEE-754 precision ===
float  123456789.0f -&gt; 123456792.0
double 123456789.0  -&gt; 123456789.0
0.1 + 0.2           -&gt; 0.30000000000000004 (== 0.3? 0)

=== 4. RAM addresses (&amp;) ===
i1=10 at 0x16effdc98 (4 byte)
i2=20 at 0x16effdc94 (4 byte)
d1=3.5 at 0x16effdc88 (8 byte)
--- Run 2 ---
=== 1. sizeof &amp; &lt;limits.h&gt; ===
char   : 1 byte  (-128 .. 127)
short  : 2 byte  (-32768 .. 32767)
int    : 4 byte  (-2147483648 .. 2147483647)
uint   : 4 byte  (0 .. 4294967295)
long   : 8 byte
float  : 4 byte
double : 8 byte
llong  : 8 byte
3.14f  : 4 byte (vs 3.14 : 8 byte)

=== 2. Same 8 bits 0xF5 (1111 0101) ===
unsigned char = 245
signed char   = -11

=== 3. IEEE-754 precision ===
float  123456789.0f -&gt; 123456792.0
double 123456789.0  -&gt; 123456789.0
0.1 + 0.2           -&gt; 0.30000000000000004 (== 0.3? 0)

=== 4. RAM addresses (&amp;) ===
i1=10 at 0x16f1b1c98 (4 byte)
i2=20 at 0x16f1b1c94 (4 byte)
d1=3.5 at 0x16f1b1c88 (8 byte)</div>
<p>Hãy đọc kỹ từng khối trong output trên: (1) <code>sizeof(long)</code> là <code>8</code> byte trên macOS arm64 (trên Windows MinGW64 thường là <code>4</code> byte), <code>sizeof(long long)</code> là <code>8</code> byte, <code>sizeof(3.14f)</code> là <code>4</code> byte (literal kiểu <code>float</code>) trong khi <code>3.14</code> không có hậu tố là <code>8</code> byte (<code>double</code>), và khoảng của <code>char</code> trần cũng đổi theo nền tảng (<code>-128..127</code> ở đây, hoặc <code>0..255</code> trên ARM Linux/Raspberry Pi) — đừng đoán cứng kích thước, luôn hỏi <code>sizeof</code> và <code>&lt;limits.h&gt;</code> (để ý luôn vì sao mã <code>2345678901</code> ở Nhiệm vụ 3 vượt <code>INT_MAX = 2147483647</code> nên buộc dùng <code>unsigned int</code>); (2) đúng cùng một chuỗi 8 bit <code>0xF5</code> (<code>1111 0101</code>) nhưng đọc kiểu <code>unsigned char</code> ra <code>245</code> còn đọc kiểu <code>signed char</code> bù 2 lại ra <code>-11</code>; (3) <code>float</code> mất chính xác ngay với <code>123456789.0f</code> (thành <code>123456792.0</code> sau ~7 chữ số có nghĩa) trong khi <code>double</code> giữ nguyên vẹn, và <code>0.1 + 0.2</code> thực chất là <code>0.30000000000000004</code> khiến <code>== 0.3</code> trả về <code>0</code> (sai — tới <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-2-math-ctype">Chương 7</a> bạn sẽ so sánh số thực bằng <code>fabs(a - b) &lt; 1e-9</code>); (4) địa chỉ thập lục phân của <code>i1</code>, <code>i2</code>, <code>d1</code> thường đổi giữa Lần 1 và Lần 2 do cơ chế ngẫu nhiên hoá địa chỉ (ASLR) của hệ điều hành — nếu máy bạn in hai lần giống hệt nhau (ví dụ Linux tắt ASLR, MinGW đời cũ hoặc chạy trong <code>gdb</code>) thì mã của bạn vẫn hoàn toàn đúng.</p>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q4</code> in <code>KET QUA: 3/3 test DAT</code>, VÀ bạn đã sửa <code>type_probe.c</code> in thêm <code>sizeof(long long)</code> và <code>sizeof(3.14f)</code> (0 cảnh báo), chạy <code>./type_probe</code> 2 lần, ghi lại đúng các kết quả đo trên máy mình (<code>sizeof(long)</code>, <code>sizeof(long long)</code> = <code>8</code>, <code>sizeof(3.14f)</code> = <code>4</code>, <code>0xF5</code> ra <code>245</code> / <code>-11</code>, <code>0.1 + 0.2 == 0.3</code> ra <code>0</code>) và đã đọc được hai lần in địa chỉ RAM (nếu hai lần giống nhau thì máy đang tắt/không có ASLR — vẫn tính đạt).</p>

<h4>Nhiệm vụ 5 — Bắt lỗi sự cố: cứu tệp tính phí mượn kit IoT LabFlow (<code>q5.c</code> — 6 lỗi kinh điển Chương 2)</h4>
<p><strong>Vì sao làm bước này:</strong> Khi đi làm (và dưới áp lực 85 phút phòng thi PE), biết đọc thông báo lỗi biên dịch, nghe cảnh báo <code>-Wall -Wextra</code> và lần ra các lỗi <em>âm thầm không hề có cảnh báo</em> chính là kỹ năng cứu cả bài. Tệp <code>q5.c</code> khởi đầu chứa đúng <strong>sáu lỗi kinh điển Chương 2</strong>: một số bị trình biên dịch bắt ngay, còn ba lỗi âm thầm chỉ lộ ra khi bạn chạy kiểm thử và đối chiếu mã thoát cùng kết quả <code>diff</code>.</p>
<p><strong>Bước 1 — Biên dịch thử tệp khởi đầu hỏng trước (tuyệt đối CHƯA chạy tệp thực thi):</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q5 q5.c</code></pre>
<p><strong>Output lỗi chạy thật đo trên máy soạn (macOS arm64, Apple clang 21.0.0 — trên GCC/MinGW câu chữ sẽ khác và có thể không hiện cảnh báo giống hệt; nếu không thấy cảnh báo trên GCC, hãy tự soát từng dòng <code>scanf</code> bằng mắt):</strong></p>
<div class="out">q5.c:12:5: error: use of undeclared identifier 'Double'; did you mean 'double'?
   12 |     Double rate = 0.0;
      |     ^~~~~~
      |     double
q5.c:16:21: warning: format specifies type 'int *' but the argument has type 'int' [-Wformat]
   16 |     if (scanf("%d", room) != 1) {
      |                ~~   ^~~~
q5.c:22:21: warning: format specifies type 'float *' but the argument has type 'double *' [-Wformat]
   22 |     if (scanf("%f", &amp;rate) != 1) {
      |                ~~   ^~~~~
      |                %lf
q5.c:30:38: error: indirection requires pointer operand ('double' invalid)
   30 |     double discount = DISCOUNT_RATIO * grossCost;
      |                                      ^ ~~~~~~~~~
2 warnings and 2 errors generated.</div>
<div class="callout danger"><p><strong>Không chạy chương trình khi còn thiếu dấu <code>&amp;</code> trong <code>scanf</code>!</strong> Đưa giá trị số nguyên (như <code>0</code>) làm địa chỉ ghi cho <code>scanf</code> là <strong>hành vi không xác định (Undefined Behavior — UB)</strong>: tuỳ hệ điều hành và trình biên dịch, chương trình có thể sập ngay (segmentation fault) hoặc âm thầm ghi hỏng vùng nhớ khác. Luôn sửa sạch mọi lỗi địa chỉ và đặc tả <code>scanf</code> trước khi chạy.</p></div>
<p><strong>Bước 2 — Chẩn đoán và sửa đủ 6 lỗi theo từng đợt:</strong></p>
<ol>
<li>Sửa hai lỗi biên dịch trước (vì sao <code>Double</code> bị từ chối, và vì sao dòng 30 báo lỗi lạ ở dấu <code>* grossCost</code> dù thủ phạm thật sự nằm ở dòng <code>#define</code> trên cùng?).</li>
<li>Sửa tiếp hai cảnh báo của <code>scanf</code> (quên dấu <code>&amp;</code> trước <code>room</code>, và gõ <code>%f</code> thay vì <code>%lf</code> cho biến <code>double rate</code>).</li>
<li>Bây giờ chạy <code>bash cham.sh q5</code> — dù biên dịch đã <strong>0 lỗi, 0 cảnh báo</strong>, bài vẫn rớt! Vẫn còn <strong>3 lỗi âm thầm</strong>: hãy dùng mã thoát và kết quả <code>diff</code> để lần ra từng lỗi.</li>
</ol>
<p><strong>Dữ liệu vào mẫu (<code>tests/q5-1.in</code>):</strong></p>
<pre><code class="language-text">205
A
15000.0
5 2</code></pre>
<p><strong>Output mong đợi với <code>tests/q5-1.in</code> sau khi sửa đủ 6 lỗi (chép từ lần chạy thật của lời giải):</strong></p>
<div class="out">Room: DE-205 | Tier: A
Gross: 75000.00 | Discount (20%): 15000.00
Net: 60000.00 | Avg hours/member: 2.50</div>
<p><strong>Đạt khi:</strong> <code>q5.c</code> biên dịch bằng <code>gcc -std=c11 -Wall -Wextra</code> đạt <strong>0 lỗi, 0 cảnh báo</strong>, <code>bash cham.sh q5</code> đạt <code>2/2</code>, và chạy toàn bộ <code>bash cham.sh</code> in <code>KET QUA: 13/13 test DAT</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Quên dấu <code>&amp;</code> trong <code>scanf</code> hoặc gõ nhầm <code>%f</code> cho biến <code>double</code>.</strong> Viết <code>scanf("%d", room)</code> là truyền <em>giá trị</em> của <code>room</code> (ví dụ <code>0</code>) làm địa chỉ RAM thay vì vị trí thật <code>&amp;room</code>, gây hành vi không xác định (thường sập chương trình ngay lập tức). Tương tự, <code>scanf("%f", &amp;rate)</code> chỉ ghi 4 byte kiểu <code>float</code> vào ngăn tủ 8 byte của <code>double</code>, làm hỏng hoàn toàn con số. Luôn biên dịch với <code>-Wall -Wextra</code> và kiểm thuộc lòng từng cặp của <code>scanf</code>: <code>%d</code> → <code>&amp;int</code>, <code>%u</code> → <code>&amp;unsigned int</code>, <code>%f</code> → <code>&amp;float</code>, <code>%lf</code> → <code>&amp;double</code>, <code>" %c"</code> → <code>&amp;char</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tràn bộ đệm với <code>scanf("%s", name)</code> không giới hạn độ rộng &amp; tràn số nguyên (góc an toàn/hacker).</strong> Ngoài mất điểm PE, đúng hai quy tắc của Chương 2 này đứng sau hàng chục năm lỗ hổng bảo mật nghiêm trọng: <code>scanf("%s", buf)</code> không giới hạn độ dài sẽ ghi tràn ra khỏi mảng ký tự nếu kẻ xấu gửi chuỗi dài bất thường — luôn giới hạn độ rộng như <code>scanf("%19s", buf)</code> cho mảng 20 byte (<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-3-scanf-printf">Bài 2.3</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-1-chuoi">Chương 9</a>). Tương tự, phép toán <code>int</code> có dấu (như cộng, nhân) vượt <code>INT_MAX</code> (<code>2.147.483.647</code>) là <strong>hành vi không xác định (UB)</strong> trong C; còn gán giá trị ngoài miền cho <code>int</code> cho kết quả <strong>do trình biên dịch định nghĩa (implementation-defined)</strong>, thường quay vòng sang số âm trên phần cứng bù 2 (còn đọc số vượt miền bằng <code>scanf("%d")</code> cũng là UB). Kẻ tấn công từng nhiều lần lợi dụng tràn số nguyên và quay vòng âm để vượt qua chốt kiểm tra số dư hoặc kích thước bộ đệm.</p></div>

<table>
<thead><tr><th>Triệu chứng</th><th>Nguyên nhân</th><th>Cách sửa</th></tr></thead>
<tbody>
<tr><td><code>q1</code> in <code>Duration: 1.00 hours</code> khi nhập <code>90</code> phút, hoặc <code>q4</code> ra sai độ F</td><td>Phép chia số nguyên (<code>90 / 60 == 1</code>, <code>9 / 5 == 1</code>) chạy trước khi gán sang <code>double</code> nên bị cắt mất phần lẻ.</td><td>Đổi ít nhất một toán hạng sang số thực trước khi chia: <code>(double)totalMinutes / 60.0</code> và <code>9.0 / 5.0</code>.</td></tr>
<tr><td><code>q2</code> hoặc <code>q5</code> thoát mã <code>1</code> hoặc in ký tự rỗng/gãy dòng</td><td><code>scanf("%c", &amp;ch)</code> đọc ngay phím <code>'&#92;n'</code> còn sót trong <code>stdin</code> sau số phía trước, làm lệch toàn bộ các lệnh đọc sau.</td><td>Luôn đặt một dấu cách trước <code>%c</code>: <code>scanf(" %c", &amp;ch);</code>. Tuyệt đối không đặt <code>&#92;n</code> cuối chuỗi định dạng của <code>scanf</code>!</td></tr>
<tr><td><code>#define</code> gây lỗi cú pháp khó hiểu ở dòng khác, hoặc ra kết quả <code>0</code></td><td>Gõ thừa dấu <code>;</code> cuối macro (<code>#define K 1/5;</code>) hoặc thiếu ngoặc tròn và thiếu <code>.0</code> (<code>1/5</code> = số nguyên <code>0</code>).</td><td>Không <code>=</code>, không <code>;</code>, bọc ngoặc quanh biểu thức và dùng số thực: <code>#define DISCOUNT_RATIO (1.0 / 5.0)</code> — hoặc ưu tiên <code>const double</code>.</td></tr>
<tr><td><code>q3</code> làm đường dẫn Windows vỡ thành nhiều dòng có tab</td><td>Dấu gạch chéo ngược trần trong <code>"C:&#92;LabFlow&#92;new&#92;table.txt"</code> biến <code>&#92;n</code> thành xuống dòng và <code>&#92;t</code> thành tab.</td><td>Nhân đôi mọi dấu gạch chéo ngược: <code>"C:&#92;&#92;LabFlow&#92;&#92;new&#92;&#92;table.txt"</code>, và viết <code>%%</code> để in dấu <code>%</code> thật.</td></tr>
<tr><td>Viết <code>int id = 012;</code> lại in ra <code>10</code> thay vì <code>12</code></td><td>Số <code>0</code> đứng đầu âm thầm báo cho C đây là số <strong>bát phân</strong> (hệ 8: <code>1×8 + 2 = 10</code>) mà không hề có cảnh báo!</td><td>Không bao giờ viết số <code>0</code> đệm đầu cho số nguyên thập phân trong mã C.</td></tr>
<tr><td><code>int a, b = 0;</code> nhưng biến <code>a</code> chứa số rác ngẫu nhiên</td><td>Phần <code>= 0</code> chỉ khởi tạo duy nhất cho <code>b</code>; biến cục bộ <code>a</code> vẫn chưa được gán giá trị.</td><td>Khai báo và khởi tạo mỗi biến trên một dòng riêng: <code>int a = 0;</code> và <code>int b = 0;</code>.</td></tr>
</tbody>
</table>

<h3>💡 Gợi ý</h3>
<p>Tự làm trước. Kẹt ở đâu hãy mở từng bậc gợi ý một, đừng nhảy thẳng xuống lời giải.</p>
<details><summary>Gợi ý 1 — Hướng nghĩ cho từng nhiệm vụ</summary>
<ul>
<li><strong>Nhiệm vụ 1:</strong> Đặt <code>#define MINUTES_PER_HOUR (60.0)</code> ở đầu tệp (trên <code>main</code>), và hai hằng <code>const double</code> bên trong <code>main</code>. Ép <code>(double)totalMinutes</code> trước khi chia, và nhớ gõ <code>8%% VAT</code> trong <code>printf</code>.</li>
<li><strong>Nhiệm vụ 2:</strong> Dùng ba lượt chuyển đổi <code>scanf</code> — <code>%d</code>, rồi <code>" %c"</code>, rồi <code>" %c"</code> — nhớ kiểm tra số lượng đọc được. Vì bảng ASCII xếp chữ hoa và chữ số liên tiếp, <code>zoneUpper + 32</code> ra chữ thường, <code>zoneUpper - 'A' + 1</code> ra thứ tự <code>1..26</code>, còn <code>slotDigit - '0'</code> ra giá trị số <code>0..9</code>.</li>
<li><strong>Nhiệm vụ 3:</strong> Dùng <code>%u</code> cho <code>assetId</code> và <code>%lf</code> cho <code>unitPrice</code> trong <code>scanf</code>. Với dòng bảng, kiểm kỹ đúng độ rộng <code>|%5d|%10.2f|%10.2f|</code> không thừa dấu cách quanh gạch đứng <code>|</code>. Thoát ngoặc kép bằng <code>&#92;"</code> và nhân đôi mọi dấu gạch chéo ngược thành <code>&#92;&#92;</code>.</li>
<li><strong>Nhiệm vụ 4:</strong> Lưu <code>originalC = tempC;</code> <em>trước</em> khi cập nhật <code>tempC = tempC + offsetC;</code>. Tuyệt đối không viết <code>9 / 5</code> — phải viết <code>9.0 / 5.0</code>. Ở Phần B, nhớ ép <code>(int)sizeof(long long)</code> và <code>(int)sizeof(3.14f)</code> để in bằng <code>%d</code> chạy chuẩn trên cả MinGW.</li>
<li><strong>Nhiệm vụ 5:</strong> Chia làm 3 đợt: (Đợt 1) sửa 2 lỗi biên dịch và 2 cảnh báo <code>-Wformat</code>; (Đợt 2) chạy <code>bash cham.sh q5</code> để phát hiện lỗi bộ đệm gây sai mã thoát; (Đợt 3) đọc từng dòng <code>diff</code> để tóm hai lỗi chia nguyên âm thầm.</li>
</ul>
</details>
<details><summary>Gợi ý 2 — Mảnh cú pháp (Nhiệm vụ 1–4) &amp; chẩn đoán Đợt 2 của q5.c</summary>
<pre><code class="language-c">/* Nhiem vu 1 */
#define MINUTES_PER_HOUR (60.0)
double hours = (double)totalMinutes / MINUTES_PER_HOUR;
printf("Total (incl. 8%% VAT): %.2f VND&#92;n", totalFee);

/* Nhiem vu 2 */
if (scanf("%d", &amp;labId) != 1 ||
    scanf(" %c", &amp;zoneUpper) != 1 ||
    scanf(" %c", &amp;slotDigit) != 1) { return 1; }
char zoneLower = (char)(zoneUpper + 32);
int zoneRank = zoneUpper - 'A' + 1;
int slotValue = slotDigit - '0';

/* Nhiem vu 3 */
printf("Flags: dec=%d | oct=%o | hex=%X&#92;n",
       statusFlags, (unsigned int)statusFlags, (unsigned int)statusFlags);
printf("Table: |%5d|%10.2f|%10.2f|&#92;n", qty, unitPrice, total);
printf("Log path: C:&#92;&#92;LabFlow&#92;&#92;new&#92;&#92;table.txt&#92;n");

/* Nhiem vu 4 */
double originalC = tempC;
tempC = tempC + offsetC;
double adjustedF = tempC * 9.0 / 5.0 + 32.0;</code></pre>
<p><strong>Nhiệm vụ 5 — Đợt 2 (sau khi sửa <code>Double</code> → <code>double</code>, xoá dấu <code>;</code> ở <code>#define</code>, thêm <code>&amp;room</code> và đổi <code>%f</code> → <code>%lf</code>):</strong> Lúc này <code>q5.c</code> biên dịch ra <strong>0 lỗi, 0 cảnh báo</strong>, nhưng <code>bash cham.sh q5</code> vẫn đánh rớt (đo thật trên Apple clang 21.0.0):</p>
<div class="out">=== q5 (q5.c) ===
  [SAI MA THOAT] q5-1 (exit code = 1, can return 0)
  [SAI MA THOAT] q5-2 (exit code = 1, can return 0)
----------------------------------------
KET QUA: 0/2 test DAT</div>
<p><strong>Vì sao mã thoát là <code>1</code> và không in dòng nào?</strong> Hãy lần theo bộ đệm nhập với <code>tests/q5-1.in</code>: <code>scanf("%d", &amp;room)</code> đọc <code>205</code> rồi bỏ lại <code>'&#92;n'</code>; lệnh kế tiếp <code>scanf("%c", &amp;tier)</code> (không có dấu cách!) vơ ngay cái <code>'&#92;n'</code> đó; tới lệnh <code>scanf("%lf", &amp;rate)</code>, thứ đầu tiên nó chạm phải trong bộ đệm lại là chữ <code>'A'</code> (không phải số thực!) nên trả về <code>0 != 1</code> và thoát ngay bằng <code>return 1;</code>! Sửa <code>"%c"</code> thành <code>" %c"</code> là hết kẹt.</p>
</details>
<details><summary>Gợi ý 3 — Log Đợt 3 của q5.c &amp; danh sách rà soát cuối</summary>
<p><strong>Nhiệm vụ 5 — Đợt 3 (sau khi sửa <code>" %c"</code>):</strong> Giờ chương trình thoát mã <code>0</code> và in đủ 3 dòng, nhưng <code>bash cham.sh q5</code> phanh phui nốt hai lỗi tính toán âm thầm (đo thật):</p>
<div class="out">=== q5 (q5.c) ===
  [SAI]  q5-1
         --- .q5-1.ans.tmp	2026-12-06 23:12:30
         +++ .q5-1.out.tmp	2026-12-06 23:12:30
         @@ -1,3 +1,3 @@
          Room: DE-205 | Tier: A
         -Gross: 75000.00 | Discount (20%): 15000.00
         -Net: 60000.00 | Avg hours/member: 2.50
         +Gross: 75000.00 | Discount (20%): 0.00
         +Net: 75000.00 | Avg hours/member: 2.00
  [SAI]  q5-2
         --- .q5-2.ans.tmp	2026-12-06 23:12:30
         +++ .q5-2.out.tmp	2026-12-06 23:12:30
         @@ -1,3 +1,3 @@
          Room: DE-308 | Tier: S
         -Gross: 171503.50 | Discount (20%): 34300.70
         -Net: 137202.80 | Avg hours/member: 1.75
         +Gross: 171503.50 | Discount (20%): 0.00
         +Net: 171503.50 | Avg hours/member: 1.00
----------------------------------------
KET QUA: 0/2 test DAT</div>
<p>Soi hai dòng dấu <code>+</code> trong kết quả <code>diff</code>: (1) <code>Discount (20%): 0.00</code> vì <code>#define DISCOUNT_RATIO 1/5</code> bung nguyên văn thành <code>1/5 * grossCost</code>; phép <code>/</code> và <code>*</code> chạy từ trái sang phải nên chia nguyên <code>1/5</code> ra <code>0</code> trước khi nhân! Hãy đổi thành <code>#define DISCOUNT_RATIO (1.0 / 5.0)</code>. (2) <code>Avg hours/member: 2.00</code> thay vì <code>2.50</code> (và <code>1.00</code> thay vì <code>1.75</code>) vì <code>hours / members</code> chia hai số <code>int</code>! Đổi thành <code>(double)hours / members</code>. Cuối cùng, nhớ xoá các dòng <code>(void)...;</code> tạm ở <code>q1.c</code>–<code>q4.c</code>.</p>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<p>Tự chấm nghiêm túc trước khi mở lời giải. Tổng đúng <strong>10 điểm</strong>.</p>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 (<code>q1.c</code>): <code>const</code>, <code>#define</code> bọc ngoặc, tránh chia nguyên, <code>%.2f</code> &amp; <code>%%</code></td><td>1.5</td><td><code>bash cham.sh q1</code> đạt <code>3/3</code> (gồm cả <code>100 3</code> → <code>1.67 hours</code>).</td></tr>
<tr><td>Nhiệm vụ 2 (<code>q2.c</code>): số học ASCII (<code>+32</code>, <code>-'A'+1</code>, <code>-'0'</code>) &amp; bẫy <code>scanf(" %c")</code></td><td>1.5</td><td><code>bash cham.sh q2</code> đạt <code>3/3</code> trên dữ liệu nhiều dòng kể cả biên <code>A/0</code> và <code>Z/9</code>.</td></tr>
<tr><td>Nhiệm vụ 3 (<code>q3.c</code>): <code>unsigned int</code> (<code>%u</code>), <code>%d/%o/%X</code>, canh cột &amp; thoát <code>&#92;&#92;</code>/<code>&#92;"</code></td><td>1.5</td><td><code>bash cham.sh q3</code> đạt <code>2/2</code> với mã vượt <code>INT_MAX</code> và đường dẫn Windows nguyên vẹn.</td></tr>
<tr><td>Nhiệm vụ 4 (<code>q4.c</code> + <code>type_probe.c</code>): phép gán một chiều, <code>%lf</code>, <code>9.0/5.0</code> + đo thật bộ nhớ/IEEE-754</td><td>2</td><td><code>bash cham.sh q4</code> đạt <code>3/3</code>; đã sửa <code>type_probe.c</code> in thêm <code>sizeof(long long)</code> và <code>sizeof(3.14f)</code> (0 cảnh báo), chạy 2 lần và ghi đúng 4 kết quả đo trên máy mình: <code>sizeof(long)</code>, <code>sizeof(long long)</code>, <code>sizeof(3.14f)</code>, và <code>0xF5</code> (<code>245</code>/<code>-11</code>) + <code>0.1+0.2==0.3</code> (<code>0</code>).</td></tr>
<tr><td>Nhiệm vụ 5 (<code>q5.c</code>): chẩn đoán và sửa sạch đủ 6 lỗi kinh điển Chương 2</td><td>2.5</td><td><code>bash cham.sh q5</code> đạt <code>2/2</code> với 0 lỗi, 0 cảnh báo và mã thoát <code>0</code>.</td></tr>
<tr><td>Phong cách C11 sạch, đặt tên nhất quán &amp; 0 cảnh báo toàn bài</td><td>1</td><td>Cả <code>q1.c</code>–<code>q5.c</code> biên dịch sạch với <code>-std=c11 -Wall -Wextra</code>, thụt lề 4 dấu cách, khởi tạo đủ biến, không dùng <code>gets</code>/<code>conio.h</code>/<code>%lld</code>/<code>%zu</code>.</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td><code>bash cham.sh</code> in <code>KET QUA: 13/13 test DAT</code>.</td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p><strong>1. Lời giải <code>q1.c</code></strong> — tách rõ macro bọc ngoặc (<code>MINUTES_PER_HOUR</code>) với hằng có kiểu <code>const double</code>, ép <code>(double)totalMinutes</code> trước khi chia và in <code>%</code> bằng <code>%%</code>:</p>
<pre><code class="language-c">/*
 * Lab chuong 2 - Loi giai Nhiem vu 1 (q1.c): Phieu tinh phi phong lab LabFlow
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q1 q1.c
 */
#include &lt;stdio.h&gt;

#define MINUTES_PER_HOUR (60.0)

int main(void) {
    const double HOURLY_RATE = 25000.0;
    const double VAT_RATE = 0.08;
    int totalMinutes = 0;
    int numStudents = 1;

    if (scanf("%d %d", &amp;totalMinutes, &amp;numStudents) != 2) {
        return 1;
    }

    double hours = (double)totalMinutes / MINUTES_PER_HOUR;
    double subtotal = hours * HOURLY_RATE;
    double totalFee = subtotal * (1.0 + VAT_RATE);
    double perStudent = totalFee / numStudents;

    printf("Duration: %.2f hours&#92;n", hours);
    printf("Subtotal: %.2f VND&#92;n", subtotal);
    printf("Total (incl. 8%% VAT): %.2f VND&#92;n", totalFee);
    printf("Per student: %.2f VND&#92;n", perStudent);

    return 0;
}</code></pre>

<p><strong>2. Lời giải <code>q2.c</code></strong> — dùng <code>" %c"</code> để nuốt sạch phím xuống dòng còn sót trong <code>stdin</code> và tính chữ thường, thứ tự chữ cái cùng giá trị số trực tiếp bằng số học ASCII:</p>
<pre><code class="language-c">/*
 * Lab chuong 2 - Loi giai Nhiem vu 2 (q2.c): Giai ma the thiet bi LabFlow (ASCII &amp; bo dem scanf)
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q2 q2.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int labId = 0;
    char zoneUpper = 'A';
    char slotDigit = '0';

    if (scanf("%d", &amp;labId) != 1 ||
        scanf(" %c", &amp;zoneUpper) != 1 ||
        scanf(" %c", &amp;slotDigit) != 1) {
        return 1;
    }

    char zoneLower = (char)(zoneUpper + 32);
    int zoneRank = zoneUpper - 'A' + 1;
    int slotValue = slotDigit - '0';
    int slotCode = labId * 10 + slotValue;

    printf("Zone: %c (ASCII %d) -&gt; lower: %c (ASCII %d), rank: %d&#92;n",
           zoneUpper, (int)zoneUpper, zoneLower, (int)zoneLower, zoneRank);
    printf("Digit char: '%c' (ASCII %d) -&gt; numeric value: %d&#92;n",
           slotDigit, (int)slotDigit, slotValue);
    printf("Slot code: %d&#92;n", slotCode);

    return 0;
}</code></pre>

<p><strong>3. Lời giải <code>q3.c</code></strong> — dùng <code>unsigned int</code> (<code>%u</code>) để mã 10 chữ số vượt <code>2.147.483.647</code> chạy khả chuyển trên cả 32/64-bit mà không cần <code>%lld</code>, ép <code>statusFlags</code> sang <code>unsigned int</code> khi in <code>%o</code>/<code>%X</code>, canh cột <code>%5d</code> và <code>%10.2f</code>, đồng thời thoát chuẩn dấu ngoặc kép và gạch chéo ngược:</p>
<pre><code class="language-c">/*
 * Lab chuong 2 - Loi giai Nhiem vu 3 (q3.c): Bang hoa don &amp; duong dan log LabFlow
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q3 q3.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    unsigned int assetId = 0U;
    int statusFlags = 0;
    double unitPrice = 0.0;
    int qty = 0;

    if (scanf("%u %d %lf %d", &amp;assetId, &amp;statusFlags, &amp;unitPrice, &amp;qty) != 4) {
        return 1;
    }

    double total = unitPrice * qty;

    printf("Asset ID: %u&#92;n", assetId);
    printf("Flags: dec=%d | oct=%o | hex=%X&#92;n",
           statusFlags, (unsigned int)statusFlags, (unsigned int)statusFlags);
    printf("Table: |%5d|%10.2f|%10.2f|&#92;n", qty, unitPrice, total);
    printf("Quote: &#92;"LabFlow&#92;" (100%% verified)&#92;n");
    printf("Log path: C:&#92;&#92;LabFlow&#92;&#92;new&#92;&#92;table.txt&#92;n");

    return 0;
}</code></pre>

<p><strong>4. Lời giải <code>q4.c</code></strong> — sao chép <code>tempC</code> sang <code>originalC</code> trước khi cập nhật <code>tempC</code> để chứng minh phép gán sao chép độc lập từ phải sang trái, đọc bằng <code>%lf</code> và tránh bẫy <code>9 / 5</code> (còn ở Phần B <code>type_probe.c</code>, thêm <code>printf("llong  : %d byte&#92;n", (int)sizeof(long long));</code> và <code>printf("3.14f  : %d byte (vs 3.14 : %d byte)&#92;n", (int)sizeof(3.14f), (int)sizeof(3.14));</code> ngay sau dòng <code>double</code>):</p>
<pre><code class="language-c">/*
 * Lab chuong 2 - Loi giai Nhiem vu 4A (q4.c): Hieu chinh nhiet do cam bien LabFlow
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q4 q4.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    double tempC = 0.0;
    double offsetC = 0.0;

    if (scanf("%lf %lf", &amp;tempC, &amp;offsetC) != 2) {
        return 1;
    }

    double originalC = tempC;
    tempC = tempC + offsetC;

    double originalF = originalC * 9.0 / 5.0 + 32.0;
    double adjustedF = tempC * 9.0 / 5.0 + 32.0;
    double deltaF = adjustedF - originalF;

    printf("Original: %.2f C&#92;n", originalC);
    printf("Adjusted: %.2f C&#92;n", tempC);
    printf("Fahrenheit: %.2f F&#92;n", adjustedF);
    printf("Delta F: %.2f F&#92;n", deltaF);

    return 0;
}</code></pre>

<p><strong>5. Lời giải <code>q5.c</code></strong> — tổng kết đủ 6 lỗi đã sửa qua 3 đợt:</p>
<ul>
<li><strong>Lỗi 1 (Macro, dòng 7):</strong> <code>#define DISCOUNT_RATIO 1/5;</code> vừa thừa dấu <code>;</code> (làm <code>* grossCost</code> ở dòng 30 bị hiểu nhầm thành toán tử giải tham chiếu con trỏ) vừa dính chia nguyên <code>1/5 == 0</code>. Sửa thành <code>#define DISCOUNT_RATIO (1.0 / 5.0)</code>.</li>
<li><strong>Lỗi 2 (Hoa/thường từ khoá, dòng 12):</strong> <code>Double</code> viết hoa chữ <code>D</code> trong khi mọi từ khoá C đều viết thường. Sửa thành <code>double</code>.</li>
<li><strong>Lỗi 3 (Quên <code>&amp;</code>, dòng 16):</strong> <code>scanf("%d", room)</code> truyền giá trị thay vì địa chỉ (UB/crash). Sửa thành <code>&amp;room</code>.</li>
<li><strong>Lỗi 4 (Bộ đệm nhập, dòng 19):</strong> <code>scanf("%c", &amp;tier)</code> nuốt nhầm <code>'&#92;n'</code> sau <code>room</code>, làm <code>scanf("%lf", &amp;rate)</code> đụng chữ <code>'A'</code> và thoát mã <code>1</code>. Sửa thành <code>" %c"</code>.</li>
<li><strong>Lỗi 5 (Sai đặc tả, dòng 22):</strong> <code>scanf("%f", &amp;rate)</code> chờ <code>float *</code> chứ không phải <code>double *</code>. Sửa thành <code>%lf</code>.</li>
<li><strong>Lỗi 6 (Chia nguyên, dòng 32):</strong> <code>hours / members</code> cắt cụt <code>5 / 2</code> thành <code>2</code> và <code>7 / 4</code> thành <code>1</code>. Sửa thành <code>(double)hours / members</code>.</li>
</ul>
<pre><code class="language-c">/*
 * Lab chuong 2 - Loi giai Nhiem vu 5 (q5.c): Phieu muon kit IoT LabFlow (da sua du 6 loi)
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q5 q5.c
 */
#include &lt;stdio.h&gt;
#define DISCOUNT_RATIO (1.0 / 5.0)

int main(void) {
    int room = 0;
    char tier = '?';
    double rate = 0.0;
    int hours = 0;
    int members = 1;

    if (scanf("%d", &amp;room) != 1) {
        return 1;
    }
    if (scanf(" %c", &amp;tier) != 1) {
        return 1;
    }
    if (scanf("%lf", &amp;rate) != 1) {
        return 1;
    }
    if (scanf("%d %d", &amp;hours, &amp;members) != 2) {
        return 1;
    }

    double grossCost = rate * hours;
    double discount = DISCOUNT_RATIO * grossCost;
    double netCost = grossCost - discount;
    double avgHours = (double)hours / members;

    printf("Room: DE-%d | Tier: %c&#92;n", room, tier);
    printf("Gross: %.2f | Discount (20%%): %.2f&#92;n", grossCost, discount);
    printf("Net: %.2f | Avg hours/member: %.2f&#92;n", netCost, avgHours);

    return 0;
}</code></pre>

<p><strong>Chạy máy chấm toàn bộ lời giải (output chạy thật đo trên máy soạn: macOS arm64, Apple clang 21.0.0):</strong></p>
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
=== q4 (q4.c) ===
  [DAT]  q4-1
  [DAT]  q4-2
  [DAT]  q4-3
=== q5 (q5.c) ===
  [DAT]  q5-1
  [DAT]  q5-2
----------------------------------------
KET QUA: 13/13 test DAT</div>
<p><strong>Vì sao chọn cách viết này:</strong> Mọi biến cục bộ đều được khởi tạo ngay lúc khai báo (không bao giờ đọc rác trên stack), mọi lời gọi <code>scanf</code> đều kiểm tra số lượng đọc được (bền vững), không dùng bất kỳ hàm phụ thuộc Windows nào (<code>conio.h</code>, <code>system("pause")</code>, <code>gets</code>), và chỉ dùng các đặc tả khả chuyển (<code>%d</code>, <code>%u</code>, <code>%lf</code>/<code>%f</code>, <code>%c</code>) để chạy nhất quán trên cả macOS clang, Linux GCC lẫn Windows MinGW/Dev-C++.</p>
</details>

<h3>🚀 Thử thách thêm</h3>
<p>Đã đạt 13/13? Thử thêm 3 thí nghiệm sâu hơn đúng phạm vi Chương 2 (chưa cần dùng vòng lặp Chương 4):</p>
<ol>
<li><strong>Tự kiểm chứng hàng rào <code>const</code> so với bung chữ <code>#define</code>:</strong> Tạo tệp tạm <code>const_test.c</code>, khai báo <code>const double VAT = 0.08;</code> rồi cố gán <code>VAT = 0.10;</code> để đọc thông báo lỗi biên dịch bảo vệ bạn (sau đó xoá hoặc chú thích dòng gán lỗi đó). Tiếp theo, định nghĩa <code>#define BAD_HALF 1/2</code>, viết <code>int x = BAD_HALF * 10;</code> trong <code>main</code>, in <code>x</code> bằng <code>printf</code> (sẽ thấy ra <code>0</code>!), rồi chạy <code>gcc -E const_test.c | tail -n 20</code> để tận mắt thấy <code>BAD_HALF * 10</code> bị bung trần thành chữ <code>1/2 * 10</code>. <em>Đạt khi:</em> chương trình in ra <code>0</code>, bạn thấy dòng <code>int x = 1/2 * 10;</code> ở cuối kết quả <code>gcc -E</code>, và giải thích gọn trong một câu vì sao <code>const</code> bắt lỗi kiểu ngay lúc biên dịch còn <code>#define</code> chỉ dán văn bản mù.</li>
<li><strong>Chứng kiến bẫy số bát phân <code>010</code> và sự khác nhau giữa <code>'5'</code> với <code>5</code>:</strong> Viết chương trình 10 dòng <code>octal_demo.c</code> in ra <code>int a = 010;</code>, <code>int b = 0x10;</code>, <code>int c = 10;</code>, và so <code>'5' + '5'</code> (<code>106</code>) với <code>('5' - '0') + ('5' - '0')</code> (<code>10</code>). Biên dịch với <code>-std=c11 -Wall -Wextra</code> và để ý <code>010</code> biên dịch <strong>không một lời cảnh báo</strong> dù người mới hay tưởng đó là số 10! <em>Đạt khi:</em> chương trình in ra đúng <code>8</code>, <code>16</code>, <code>10</code>, <code>106</code>, <code>10</code> và bạn giải thích được từng số.</li>
<li><strong>Thử quay vòng (wrap-around) an toàn trên kiểu <code>unsigned</code>:</strong> Vì tràn số nguyên có dấu là hành vi không xác định (UB) trong C, hãy thí nghiệm hiện tượng quay vòng có định nghĩa rõ ràng của kiểu không dấu: khai báo <code>unsigned int maxId = UINT_MAX;</code> (từ <code>&lt;limits.h&gt;</code>), in <code>maxId</code>, <code>maxId + 1U</code> và <code>0U - 1U</code> bằng <code>%u</code>. <em>Đạt khi:</em> bạn thấy tận mắt <code>4294967295</code> quay vòng về <code>0</code> và <code>0U - 1U</code> nhảy lên <code>4294967295</code>, đồng thời giải thích được vì sao phép so <code>-1 &lt; 1U</code> trong C lại cho kết quả <code>0</code> (sai).</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p><strong>Lab này ứng với việc gì khi đi làm:</strong> Chọn sai kiểu số hoặc tin vào phép so sánh <code>==</code> trên số thực gây ra những lỗi sản phẩm rất đắt giá ở mọi ngôn ngữ, không riêng gì C. Chính trên <strong>cuongthai.com</strong>, cổng AI phải theo dõi hạn mức token và trần chi phí ước lượng theo ngày/theo người dùng; còn trong backend Node.js/TypeScript + PostgreSQL (và Spring Boot/Java), kỹ sư không bao giờ lưu tiền tệ bằng số thực dấu chấm động nhị phân IEEE-754 (<code>float</code>/<code>double</code>) vì đúng cái sai số <code>0.1 + 0.2 !== 0.3</code> bạn vừa đo tận mắt ở <code>type_probe.c</code> — tiền luôn lưu bằng số nguyên ở đơn vị nhỏ nhất (đồng/xu) hoặc kiểu <code>NUMERIC</code>/<code>DECIMAL</code> của PostgreSQL. Ở mảng nhúng/IoT viết bằng C, chọn đúng <code>unsigned char</code> hay <code>signed char</code> cho thanh ghi cảm biến (<code>0xF5</code> = <code>245</code> hay <code>-11</code>) và nắm chắc kích thước kiểu giữa hệ 32-bit và 64-bit quyết định thiết bị đọc đúng hay sai dữ liệu phần cứng.</p>
<p><strong>3 câu phỏng vấn fresher hay gặp (kèm hướng trả lời gọn):</strong></p>
<ol>
<li><strong>"Khác nhau giữa <code>const</code> và <code>#define</code> trong C là gì?"</strong>
  <br><em>Trả lời mẫu:</em> <code>#define</code> là chỉ thị tiền xử lý thay thế văn bản thuần tuý trước khi biên dịch — không có kiểu, không chiếm RAM, không có địa chỉ, không theo phạm vi hàm và dễ dính bẫy thứ tự ưu tiên toán tử nếu quên ngoặc tròn. <code>const</code> là biến chỉ đọc thật có kiểu, có kích thước, có phạm vi, được trình biên dịch kiểm tra kiểu và xem được trong trình gỡ lỗi.</li>
<li><strong>"Vì sao <code>0.1 + 0.2 == 0.3</code> lại sai trong C (và cả JavaScript/Java), và cách xử lý đúng là gì?"</strong>
  <br><em>Trả lời mẫu:</em> <code>float</code> và <code>double</code> lưu số thực theo chuẩn nhị phân IEEE-754; số <code>0.1</code> là phân số tuần hoàn vô hạn trong hệ nhị phân (giống <code>1/3</code> trong hệ thập phân) nên bị làm tròn thành <code>0.30000000000000004</code>. Không bao giờ so sánh số thực bằng <code>==</code> — hãy so theo sai số cho phép <code>fabs(a - b) &lt; 1e-9</code> (Chương 7), còn tiền bạc/số đếm chính xác thì lưu bằng kiểu nguyên hoặc kiểu thập phân <code>DECIMAL</code>.</li>
<li><strong>"Vì sao <code>scanf</code> cần dấu <code>&amp;x</code> còn <code>printf</code> chỉ cần <code>x</code>, và tại sao <code>scanf("%c", &amp;ch)</code> hay bị bỏ qua sau khi nhập số?"</strong>
  <br><em>Trả lời mẫu:</em> C truyền tham số theo giá trị. <code>printf</code> chỉ đọc bản sao của <code>x</code> để in ra, còn <code>scanf</code> cần ghi đè dữ liệu mới vào đúng ô nhớ của <code>x</code> nên bắt buộc phải truyền địa chỉ <code>&amp;x</code>. Sau khi nhập số và bấm Enter, ký tự <code>'&#92;n'</code> vẫn nằm lại trong bộ đệm <code>stdin</code>; khác với <code>%d</code>, mã <code>%c</code> trần không bỏ qua khoảng trắng nên ăn luôn <code>'&#92;n'</code> trừ khi viết có dấu cách phía trước: <code>" %c"</code>.</li>
</ol>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Variable &amp; Initialisation (Biến &amp; Khởi tạo)</span><span class="v">Ô nhớ có tên chứa giá trị đổi được; biến cục bộ chưa khởi tạo chứa giá trị rác từ bộ nhớ cũ cho tới khi được gán.</span></div>
<div class="kv"><span class="k">const vs #define (Hằng có kiểu vs Macro)</span><span class="v"><code>const</code> tạo biến chỉ đọc có kiểu được trình biên dịch kiểm tra; <code>#define</code> là thay thế văn bản ở bước tiền xử lý.</span></div>
<div class="kv"><span class="k">Integer division (Chia số nguyên)</span><span class="v">Phép chia hai số nguyên (<code>int / int</code>) cắt bỏ phần thập phân; phải ép ít nhất một toán hạng sang <code>double</code> trước khi chia.</span></div>
<div class="kv"><span class="k">Two's complement (Mã bù 2)</span><span class="v">Cách mã hoá số nguyên âm chuẩn (lật mọi bit rồi cộng 1), chỉ có một số 0 và miền lệch một suất (<code>-128..127</code>).</span></div>
<div class="kv"><span class="k">IEEE-754 floating-point (Số dấu chấm động)</span><span class="v">Ký pháp khoa học nhị phân cho <code>float</code> (~7 chữ số có nghĩa) và <code>double</code> (~15–16 chữ số); không biểu diễn chính xác được <code>0.1</code>.</span></div>
<div class="kv"><span class="k">ASCII (Bảng mã ký tự chuẩn)</span><span class="v">Bảng mã 7-bit ánh xạ số <code>0..127</code> sang ký tự (<code>'0'=48</code>, <code>'A'=65</code>, <code>'a'=97</code>, dấu cách <code>=32</code>), biến <code>char</code> thành kiểu nguyên nhỏ.</span></div>
<div class="kv"><span class="k">Conversion specifier (Đặc tả chuyển đổi)</span><span class="v">Mã định dạng (<code>%d</code>, <code>%u</code>, <code>%lf</code>, <code>%f</code>, <code>%c</code>, <code>%o</code>, <code>%X</code>) hướng dẫn <code>scanf</code>/<code>printf</code> dịch giữa ký tự và nhị phân.</span></div>
<div class="kv"><span class="k">Input buffer — stdin (Bộ đệm nhập)</span><span class="v">Hàng đợi giữ các phím đã gõ chờ chương trình đọc; phím <code>'&#92;n'</code> sót sau khi nhập số làm hỏng <code>%c</code> trần nếu không viết <code>" %c"</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Luôn khởi tạo biến ngay lúc khai báo, giữ một quy ước đặt tên nhất quán (<code>camelCase</code> hoặc <code>snake_case</code>), ưu tiên <code>const</code> cho hằng có kiểu và luôn bọc ngoặc quanh biểu thức <code>#define</code> (không dấu <code>=</code>, không dấu <code>;</code>).</li>
<li>Chọn kiểu theo miền giá trị và độ chính xác: <code>int</code> cho số đếm thường, <code>unsigned int</code> (hoặc <code>long long</code>) khi vượt <code>2.147.483.647</code>, <code>double</code> làm mặc định cho phép đo số thực, và <code>char</code> cho ký tự ASCII 1 byte.</li>
<li>Chặn đứng các bẫy âm thầm Chương 2: ép kiểu trước khi chia hai số nguyên, luôn truyền <code>&amp;</code> vào <code>scanf</code>, dùng <code>%lf</code> cho <code>double</code> trong <code>scanf</code>, luôn viết <code>" %c"</code> có dấu cách, và thoát <code>&#92;&#92;</code>, <code>&#92;"</code>, <code>%%</code> trong <code>printf</code>.</li>
<li>Lỗi biên dịch chặn sai cú pháp/macro, <code>-Wall -Wextra</code> bắt sai đặc tả/quên <code>&amp;</code>, còn máy chấm <code>diff</code> (<code>cham.sh</code>) lôi ra lỗi bộ đệm và chia nguyên âm thầm — cần đủ cả ba lớp bảo vệ.</li>
<li>Bước tiếp theo: làm ngay <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-quiz">Quiz chương 2</a> để chốt lý thuyết, rồi chuyển sang <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-3-1-toan-tu">Chương 3 — Biểu thức &amp; toán tử</a>. Sau này muốn đào sâu biểu diễn nhị phân, phương pháp gỡ lỗi hay lập trình thanh ghi phần cứng, bạn có thể xem thêm <a href="/courses/computer-organization-and-architecture">Kiến trúc &amp; Tổ chức Máy tính (CEA)</a>, <a href="/courses/debug-co-phuong-phap">Gỡ lỗi có phương pháp</a> và <a href="/courses/nhung-iot-chuyen-sau">Điện tử, Lập trình Nhúng &amp; IoT</a>.</li>
</ul>
<a class="link-card codelab" href="/code-lab/c?ref=%2Fcourses%2Fprogramming-fundamentals%2Flearn&amp;reflabel=PRF192%20%E2%80%94%20C%C6%A1%20s%E1%BB%9F%20l%E1%BA%ADp%20tr%C3%ACnh" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Thực hành trên trình duyệt: Code Lab C (PRF192)</span><span class="lc-sub">Luyện thêm các bài nhập/xuất và tính toán C chạy thẳng trên trình duyệt bất cứ khi nào muốn ôn nhanh.</span></span>
</a>
<a class="link-card" href="https://en.cppreference.com/w/c/io/fscanf" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">cppreference — Đặc tả định dạng scanf / fscanf</span><span class="lc-sub">Tài liệu chuẩn C11 giải thích chính xác mọi mã %d, %u, %lf, %c, cách xử lý khoảng trắng và giá trị trả về.</span></span>
</a>
<a class="link-card" href="https://en.cppreference.com/w/c" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">cppreference — Tài liệu chuẩn ngôn ngữ C</span><span class="lc-sub">Tra cứu chính thống về các kiểu số học, &lt;limits.h&gt;, literal số, chuỗi thoát escape sequence và const/macro.</span></span>
</a>
<a class="link-card" href="https://gcc.gnu.org/onlinedocs/gcc/Warning-Options.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu GCC — Các cờ cảnh báo (-Wall -Wextra)</span><span class="lc-sub">Giải thích -Wformat và các cảnh báo giúp bắt sớm lỗi quên &amp; hay nhầm %f/%lf trước khi nộp bài cho máy chấm PE.</span></span>
</a>
</div>
`,
};
