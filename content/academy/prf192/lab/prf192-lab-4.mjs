/**
 * PRF192 — 🧪 Lab 4 — Control flow PE drill for LabFlow: branching, loops & debugging / 🧪 Lab 4 — Luyện PE cấu trúc điều khiển LabFlow: rẽ nhánh, vòng lặp & gỡ lỗi
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-prf192/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (soat/prf192-lab-4.v*.md). Ghép bằng ghep-lab-academy.mjs 2026-12-06T22:49.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-prf192/chay/prf192-lab-4/. SINH LẠI bằng ghep.mjs của làn — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 4 — Control flow PE drill for LabFlow: branching, loops & debugging|||🧪 Lab 4 — Luyện PE cấu trúc điều khiển LabFlow: rẽ nhánh, vòng lặp & gỡ lỗi",
  slug: "prf192-lab-4",
  type: 'EXERCISE',
  description: "Buổi luyện thực hành kiểu đề PE chấm máy cho Chương 4 PRF192: 5 bài C chạy thật trên bối cảnh LabFlow kèm máy chấm cham.sh, bảng vết và nhiệm vụ bắt 5 lỗi kinh điển.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Practical Lab · Control Flow (PE Drill)</span>
<h2>Control flow under machine grading: build, trace, and debug five LabFlow tools in C</h2>
<p class="lead">Reading slides on <code>if</code>, <code>switch</code>, and loops feels easy until an 85-minute machine-graded Practical Exam (PE) rejects your code for one trailing space or a hidden off-by-one bug. In this hands-on lab, you will build four LabFlow console utilities from starter templates, diagnose and fix five classic bugs in a broken teammate file using compiler warnings and a trace table, and verify every case with a local PE-style grader.</p>

<h3>🎬 Scenario</h3>
<p>Two deadlines are coming up at the same time. First, your <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-final-exam-pe">PRF192 Practical Exam (PE)</a> is 85 minutes long, worth 30% of the course (coursework grade), and checks CLO2–CLO8 under machine grading — where output is compared character by character against expected answers. Second, your team is prototyping console logic for <strong>LabFlow</strong> (the FPTU lab booking and IoT equipment lending project), and you need clean, rock-solid control flow before you even touch functions (Chapter 5) or arrays (Chapter 8).</p>
<p>Before starting, make sure you have reviewed all Chapter 4 foundations: <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-0a-slides-cau-truc-re-nhanh">4.0a — Structured programming, pseudocode, flowcharts &amp; branching</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-0b-slides-vong-lap">4.0b — Loops, break &amp; flags</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-0c-slides-phong-cach-walkthrough-debug">4.0c — Coding style, trace tables &amp; debugging</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-1-re-nhanh">4.1 — if / else / switch</a>, and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-2-vong-lap">4.2 — for / while / do-while</a>. This lab uses brand-new scenarios and does <strong>not</strong> repeat <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-workshop1">Workshop 1</a> (you should still complete Workshop 1 separately for extra drills). Estimated time: <strong>75–90 minutes</strong>.</p>

<div class="callout ok"><p><strong>Everyday mental model before you code:</strong> Think of <code>if / else if</code> as a gatekeeper checking rules top-to-bottom and opening the first matching door; <code>switch</code> as an elevator button panel (forget <code>break</code> and the elevator opens at floor 3 then slides straight through floors 4 and 5); <code>for</code> as doing 20 exact push-ups, <code>while</code> as jogging until it rains (0 steps if it is already raining), and <code>do-while</code> as a vending machine menu that must appear at least once. A <strong>flag variable</strong> is a “FOUND” sign placed at the loop entrance so you walk out the front door instead of jumping out a window with <code>break</code>.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1 · q1.c</span><span class="lz-t">Progressive late-fee tiers</span><span class="lz-d"><code>else if</code> ladder, boundary validation, <code>long</code> money math, and ternary <code>?:</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 2 · q2.c</span><span class="lz-t">Device code router</span><span class="lz-d"><code>switch</code> on <code>char</code>, intentional case stacking, <code>default</code>, and nested <code>if</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 3 · q3.c</span><span class="lz-t">IoT sensor log scan</span><span class="lz-d"><code>while</code> with sentinel <code>-999</code>, flag variables instead of <code>break</code>/<code>continue</code>, safe max init.</span></div>
<div class="lz-step"><span class="lz-k">Task 4 · q4.c</span><span class="lz-t">Inventory menu &amp; grid</span><span class="lz-d"><code>do-while</code> + <code>switch</code> + nested <code>for</code> without trailing spaces.</span></div>
<div class="lz-step"><span class="lz-k">Task 5 · q5.c</span><span class="lz-t">Incident &amp; trace debug</span><span class="lz-d">Read <code>-Wall -Wextra</code> warnings, build a trace table, fix 5 classic Chapter 4 bugs.</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>After finishing this lab, you can honestly check off these skills:</p>
<ul>
<li>I can translate progressive tier rules and discrete command codes into bug-free <code>if / else if</code> ladders and <code>switch</code> blocks without accidental fall-through.</li>
<li>I can pick the right loop (<code>for</code>, <code>while</code>, or <code>do-while</code>) and use sentinel values plus flag variables to keep the single-entry, single-exit rule from structured programming.</li>
<li>I can format output to exact PE machine-grading specifications (no stray trailing spaces, exact decimals with <code>%.2f</code>, exact newlines).</li>
<li>I can diagnose compiler warnings under <code>-Wall -Wextra</code> (such as <code>-Wdangling-else</code>, <code>-Wparentheses</code>, and <code>-Wempty-body</code> observed on Apple clang) and build a manual trace table (walkthrough) to catch bugs that warnings may miss (such as a stray semicolon after <code>for</code> on some compilers, off-by-one errors, and integer division).</li>
</ul>
<div class="callout ok"><p><strong>Done when (whole lab):</strong></p><ul>
<li>All five files <code>q1.c</code> through <code>q5.c</code> compile cleanly with <code>-std=c11 -Wall -Wextra</code> (<strong>0 errors, 0 warnings</strong>) and all 5 bugs in <code>q5.c</code> are fixed.</li>
<li>Running <code>bash cham.sh</code> reports <code>KET QUA: 15/15 test DAT</code>.</li>
<li>None of your loops rely on <code>goto</code>, <code>continue</code>, or <code>break</code> outside <code>switch</code>, and you have completed the trace tables for Task 3 and Task 5 by hand.</li>
</ul></div>

<h3>🧰 Setup</h3>
<p>You need a C11 compiler (Dev-C++ / MinGW-w64 or VS Code + MinGW-w64 on Windows, Xcode Command Line Tools <code>gcc</code>/<code>clang</code> on macOS, or GCC on Linux). If you have not installed one yet, follow <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-0-5-cai-dat-moi-truong">Lesson 0.5 — Installing Dev-C++ / VS Code</a> first and check <code>gcc --version</code>.</p>
<p class="note-ct">All reference code, warning logs, and outputs in this lab were compiled and run for real on the authoring machine (macOS arm64, Apple clang 21.0.0, where <code>gcc</code> invokes clang). On Windows GCC/MinGW (Dev-C++) or Linux GCC, warning wording differs and <strong>there may be NO warning for the stray semicolon <code>;</code> after <code>for (...);</code></strong> — if you do not see that warning, catch the bug by reading the code carefully and tracing it with a trace table. Note also: when running with input redirection (<code>./q1 &lt; tests/q1-1.in</code>), typed input is <em>not</em> echoed on screen; when you type manually in a terminal, you will also see your own keystrokes.</p>
<p><strong>Step 1 — Build the complete starter kit directly in your terminal</strong> (macOS Terminal, Linux Terminal, or <strong>Git Bash</strong> on Windows). Copy and run this single command block — it creates <code>khoi-dau/</code> containing all five starter files (<code>q1.c</code>–<code>q5.c</code>), the local PE-style grader (<code>cham.sh</code>), and all 15 test pairs (<code>tests/q1-1.in</code>..<code>q5-3.ans</code>):</p>
<pre><code class="language-bash">mkdir -p khoi-dau/tests &amp;&amp; cd khoi-dau
cat &gt; cham.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
# May cham nho kieu PE cho Lab chuong 4 (chay tren macOS / Linux / Git Bash Windows)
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
        echo "  [LOI BIEN DICH]"
        cat "$WARN_FILE"
        rm -f "$WARN_FILE"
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
            echo "  [TREO] $name (vuot 5 giay - kha nang vong lap vo han)"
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
 * Lab chuong 4 - Nhiem vu 1 (q1.c): Tinh phi qua han luy tien LabFlow
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q1 q1.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    long hours;
    long fee = 0;

    if (scanf("%ld", &amp;hours) != 1) {
        return 1;
    }

    /*
     * TODO:
     * 1. Neu hours &lt; 0 -&gt; in "INVALID&#92;n"
     * 2. Neu hours == 0 -&gt; in "Fee: 0 VND (On time)&#92;n"
     * 3. Neu hours &gt; 0 -&gt; tinh phi luy tien theo 4 bac:
     *    - Gio 1..3  : 5000 VND/gio
     *    - Gio 4..8  : 8000 VND/gio
     *    - Gio 9..24 : 12000 VND/gio
     *    - Tu gio 25 : 20000 VND/gio
     *    Dung toan tu ba ngoi (?:) chon nhan:
     *    fee &gt;= 100000 -&gt; "Warning", nguoc lai -&gt; "Normal"
     *    In: "Fee: %ld VND (%s)&#92;n"
     */

    (void)fee;
    return 0;
}
EOF
cat &gt; q2.c &lt;&lt;'EOF'
/*
 * Lab chuong 4 - Nhiem vu 2 (q2.c): Bo dinh tuyen ma thiet bi bang switch
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q2 q2.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    char code;
    int qty;

    /* Chu y dau cach truoc %c de bo qua khoang trang/xuong dong thua */
    if (scanf(" %c %d", &amp;code, &amp;qty) != 2) {
        return 1;
    }

    /*
     * TODO: Dung switch(code) de xu ly (khong phan biet hoa/thuong bang
     * cach xep chong case):
     * - 's' / 'S': nhom SENSOR, coc 50000/cai, toi da 10
     * - 'b' / 'B': nhom BOARD,  coc 150000/cai, toi da 5
     * - 'p' / 'P': nhom POWER,  coc 100000/cai, toi da 4
     * - default  : in "UNKNOWN_CODE&#92;n"
     *
     * Trong moi nhom hop le:
     * - Neu qty &lt;= 0 || qty &gt; limit -&gt; in "INVALID_QTY&#92;n"
     * - Nguoc lai -&gt; in "GROUP: %s | QTY: %d | DEPOSIT: %ld VND&#92;n"
     */

    (void)code;
    (void)qty;
    return 0;
}
EOF
cat &gt; q3.c &lt;&lt;'EOF'
/*
 * Lab chuong 4 - Nhiem vu 3 (q3.c): Quet log nhiet do voi sentinel &amp; bien co
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q3 q3.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int temp;
    int validCount = 0;
    int noiseCount = 0;
    long totalTemp = 0;
    int maxTemp = 0;
    int hasOverheat = 0;
    int firstOverheatPos = -1;
    int firstOverheatVal = 0;
    int stop = 0;

    /*
     * TODO:
     * Doc lan luot cac so nguyen temp. Kiem tra (scanf != 1 || temp == -999)
     * TRUOC khi kiem tra mien hop le [-40, 120] de -999 khong bi dem la nhieu.
     * Khong dung break/continue; dung bien co stop.
     * - Neu temp trong [-40, 120]: hop le
     *   + tang validCount, cong totalTemp
     *   + cap nhat maxTemp (luu y mau hop le DAU TIEN!)
     *   + neu temp &gt;= 75 va !hasOverheat: bat co, luu vi tri dem tu 1 trong
     *     CAC MAU HOP LE (khong tinh mau nhieu) va gia tri temp
     * - Nguoc lai: tang noiseCount
     *
     * In ket qua:
     * - Neu validCount == 0: in "NO_VALID_DATA&#92;n"
     * - Nguoc lai in 3 dong:
     *   Valid: &lt;validCount&gt; | Noise: &lt;noiseCount&gt;
     *   Avg: &lt;trung binh %.2f&gt; | Max: &lt;maxTemp&gt;
     *   First overheat: #&lt;pos&gt; (&lt;val&gt; C)   [hoac: First overheat: NONE]
     */

    (void)temp;
    (void)validCount;
    (void)noiseCount;
    (void)totalTemp;
    (void)maxTemp;
    (void)hasOverheat;
    (void)firstOverheatPos;
    (void)firstOverheatVal;
    (void)stop;
    return 0;
}
EOF
cat &gt; q4.c &lt;&lt;'EOF'
/*
 * Lab chuong 4 - Nhiem vu 4 (q4.c): Menu kho thiet bi + bang luoi phong lab
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q4 q4.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int stock = 10;
    int choice = -1;

    /*
     * TODO: Dung vong lap do ... while (choice != 0):
     * Doc choice (neu scanf("%d", &amp;choice) != 1 thi dat choice = 0 va dung).
     * Luu y: neu doc qty (case 1/2) hoac rows/cols (case 3) that bai, dat
     * choice = 0 va thoat im lang vong lap (khong in dong EXIT).
     * Dung switch(choice):
     * - case 1: doc qty; neu qty &lt;= 0 -&gt; "INVALID_QTY&#92;n";
     *           else if qty &gt; stock -&gt; "NOT_ENOUGH (stock: %d)&#92;n";
     *           else -&gt; tru stock, in "BORROWED %d | STOCK: %d&#92;n"
     * - case 2: doc qty; neu qty &lt;= 0 -&gt; "INVALID_QTY&#92;n";
     *           else -&gt; cong stock, in "RETURNED %d | STOCK: %d&#92;n"
     * - case 3: doc rows, cols; neu rows &lt; 1 || rows &gt; 5 || cols &lt; 1 || cols &gt; 5
     *           -&gt; "INVALID_SIZE&#92;n";
     *           else -&gt; dung 2 vong for long nhau in luoi R&lt;i&gt;C&lt;j&gt;
     *           (KHONG thua dau cach cuoi dong!)
     * - case 0: in "EXIT | FINAL_STOCK: %d&#92;n"
     * - default: in "INVALID_CHOICE&#92;n"
     */

    (void)stock;
    (void)choice;
    return 0;
}
EOF
cat &gt; q5.c &lt;&lt;'EOF'
/*
 * Lab chuong 4 - Nhiem vu 5 (q5.c): BAT LOI &amp; SUA SU CO
 * Ma nay CO Y chua 5 loi kinh dien cua Chuong 4 (bat -Wall -Wextra de xem canh bao;
 * tren GCC/Dev-C++ co the khong bao dau ';' sau for - tim them bang bang vet).
 *
 * Yeu cau DUNG cua de:
 *   Nhap n (neu n &lt;= 0 in "INVALID_N&#92;n" va dung).
 *   Sau do nhap n so nguyen mins (so phut cua moi luot muon).
 *   - mins &gt; 0: luot hop le -&gt; tang count, cong total += mins;
 *               neu mins &gt;= 60 thi tang longCount.
 *   - mins &lt;= 0: luot khong hop le -&gt; tang skipped.
 *   In dung 4 dong:
 *     Valid sessions: &lt;count&gt;
 *     Skipped: &lt;skipped&gt;
 *     Long sessions (&gt;= 60m): &lt;longCount&gt;
 *     Average minutes: &lt;avg %.2f&gt;   (neu count == 0 thi in 0.00)
 */
#include &lt;stdio.h&gt;

int main(void) {
    int n, i, mins;
    int count = 0;
    int skipped = 0;
    int longCount = 0;
    int total = 0;

    if (scanf("%d", &amp;n) != 1 || n &lt;= 0) {
        printf("INVALID_N&#92;n");
        return 0;
    }

    for (i = 1; i &lt; n; i++); {
        scanf("%d", &amp;mins);
        if (mins &gt; 0)
            if (mins &gt;= 60)
                longCount++;
        else
            skipped++;
        if (mins &gt; 0) {
            count++;
            total += mins;
        }
    }

    printf("Valid sessions: %d&#92;n", count);
    printf("Skipped: %d&#92;n", skipped);
    printf("Long sessions (&gt;= 60m): %d&#92;n", longCount);

    if (count = 1) {
        double avg = (double)(total / count);
        printf("Average minutes: %.2f&#92;n", avg);
    } else {
        printf("Average minutes: 0.00&#92;n");
    }

    return 0;
}
EOF
cat &gt; tests/q1-1.in &lt;&lt;'EOF'
5
EOF
cat &gt; tests/q1-1.ans &lt;&lt;'EOF'
Fee: 31000 VND (Normal)
EOF
cat &gt; tests/q1-2.in &lt;&lt;'EOF'
26
EOF
cat &gt; tests/q1-2.ans &lt;&lt;'EOF'
Fee: 287000 VND (Warning)
EOF
cat &gt; tests/q1-3.in &lt;&lt;'EOF'
0
EOF
cat &gt; tests/q1-3.ans &lt;&lt;'EOF'
Fee: 0 VND (On time)
EOF
cat &gt; tests/q1-4.in &lt;&lt;'EOF'
-4
EOF
cat &gt; tests/q1-4.ans &lt;&lt;'EOF'
INVALID
EOF
cat &gt; tests/q2-1.in &lt;&lt;'EOF'
s 4
EOF
cat &gt; tests/q2-1.ans &lt;&lt;'EOF'
GROUP: SENSOR | QTY: 4 | DEPOSIT: 200000 VND
EOF
cat &gt; tests/q2-2.in &lt;&lt;'EOF'
B 6
EOF
cat &gt; tests/q2-2.ans &lt;&lt;'EOF'
INVALID_QTY
EOF
cat &gt; tests/q2-3.in &lt;&lt;'EOF'
x 2
EOF
cat &gt; tests/q2-3.ans &lt;&lt;'EOF'
UNKNOWN_CODE
EOF
cat &gt; tests/q3-1.in &lt;&lt;'EOF'
28 32 76 150 81 40 -999
EOF
cat &gt; tests/q3-1.ans &lt;&lt;'EOF'
Valid: 5 | Noise: 1
Avg: 51.40 | Max: 81
First overheat: #3 (76 C)
EOF
cat &gt; tests/q3-2.in &lt;&lt;'EOF'
-10 -5 -2 -999
EOF
cat &gt; tests/q3-2.ans &lt;&lt;'EOF'
Valid: 3 | Noise: 0
Avg: -5.67 | Max: -2
First overheat: NONE
EOF
cat &gt; tests/q3-3.in &lt;&lt;'EOF'
200 -50 -999
EOF
cat &gt; tests/q3-3.ans &lt;&lt;'EOF'
NO_VALID_DATA
EOF
cat &gt; tests/q4-1.in &lt;&lt;'EOF'
1 4
1 8
2 2
9
0
EOF
cat &gt; tests/q4-1.ans &lt;&lt;'EOF'
BORROWED 4 | STOCK: 6
NOT_ENOUGH (stock: 6)
RETURNED 2 | STOCK: 8
INVALID_CHOICE
EXIT | FINAL_STOCK: 8
EOF
cat &gt; tests/q4-2.in &lt;&lt;'EOF'
3 2 3
3 0 4
0
EOF
cat &gt; tests/q4-2.ans &lt;&lt;'EOF'
R1C1 R1C2 R1C3
R2C1 R2C2 R2C3
INVALID_SIZE
EXIT | FINAL_STOCK: 10
EOF
cat &gt; tests/q5-1.in &lt;&lt;'EOF'
3
45 90 0
EOF
cat &gt; tests/q5-1.ans &lt;&lt;'EOF'
Valid sessions: 2
Skipped: 1
Long sessions (&gt;= 60m): 1
Average minutes: 67.50
EOF
cat &gt; tests/q5-2.in &lt;&lt;'EOF'
2
0 -15
EOF
cat &gt; tests/q5-2.ans &lt;&lt;'EOF'
Valid sessions: 0
Skipped: 2
Long sessions (&gt;= 60m): 0
Average minutes: 0.00
EOF
cat &gt; tests/q5-3.in &lt;&lt;'EOF'
0
EOF
cat &gt; tests/q5-3.ans &lt;&lt;'EOF'
INVALID_N
EOF
chmod +x cham.sh</code></pre>
<p><strong>Windows without Git Bash (Dev-C++ / Notepad):</strong> Create a folder named <code>khoi-dau</code> and a subfolder <code>tests</code> inside it, then copy each block between <code>cat &gt; filename &lt;&lt;'EOF'</code> and <code>EOF</code> above into the matching file (save C files with the exact <code>.c</code> extension, not <code>.cpp</code> or <code>.c.txt</code>, and save test files inside <code>tests/</code>). Compile each file in Dev-C++ (turn on <code>-std=c11 -Wall -Wextra</code> under <em>Tools → Compiler Options</em>) or Command Prompt, then run and compare manually: in Command Prompt, run <code>q1.exe &lt; tests&#92;q1-1.in &gt; my.out</code> followed by <code>fc my.out tests&#92;q1-1.ans</code> (or type the numbers from <code>.in</code> and compare character by character against <code>.ans</code>).</p>
<p><strong>Step 2 — Verify the starter folder layout inside <code>khoi-dau/</code>:</strong></p>
<pre><code class="language-text">khoi-dau/
├── cham.sh          # local PE-style grader (compiles, runs tests, diffs output)
├── q1.c             # starter template with TODO (Task 1)
├── q2.c             # starter template with TODO (Task 2)
├── q3.c             # starter template with TODO (Task 3)
├── q4.c             # starter template with TODO (Task 4)
├── q5.c             # deliberately broken file with 5 bugs (Task 5)
└── tests/
    ├── q1-1.in  q1-1.ans  ...  q1-4.in  q1-4.ans
    ├── q2-1.in  q2-1.ans  ...  q2-3.in  q2-3.ans
    ├── q3-1.in  q3-1.ans  ...  q3-3.in  q3-3.ans
    ├── q4-1.in  q4-1.ans  q4-2.in  q4-2.ans
    └── q5-1.in  q5-1.ans  ...  q5-3.in  q5-3.ans</code></pre>

<p><strong>Step 3 — Verify your compiler and run the starter kit before editing</strong> (if you open a new terminal later, run <code>cd khoi-dau</code> first; starter <code>q1.c</code>–<code>q4.c</code> compile cleanly and fail tests until you fill the <code>TODO</code> blocks):</p>
<pre><code class="language-bash">gcc --version
bash cham.sh q1 q2 q3 q4</code></pre>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">for</span><span class="lz-v">Use when the iteration count is known up front (e.g., <code>rows</code> by <code>cols</code> grid in Task 4, or reading <code>n</code> sessions in Task 5). Initialization, condition, and step sit together on one line.</span></div>
<div class="lz-layer"><span class="lz-k">while</span><span class="lz-v">Use when the loop might run 0 times or stops on a sentinel/flag (e.g., sensor stream ending with <code>-999</code> in Task 3). Check happens before the body.</span></div>
<div class="lz-layer"><span class="lz-k">do-while</span><span class="lz-v">Use when the body MUST run at least once (e.g., LabFlow warehouse menu in Task 4). Check happens at the bottom, and the trailing semicolon <code>;</code> is mandatory.</span></div>
</div>

<h3>🛠 Tasks</h3>
<p><strong>PE machine-grading I/O convention:</strong> Just like automated judges, do <strong>not</strong> print extra prompt text such as <code>"Enter hours: "</code> in <code>q1.c</code>–<code>q5.c</code>. Print <em>only</em> the exact specified lines so <code>diff</code> matches byte-for-byte. (When you write interactive tools for humans later, you will add prompts back.)</p>

<h4>Task 1 — Progressive overdue fee calculator (<code>q1.c</code>)</h4>
<p><strong>Why this task:</strong> Practises the progressive <code>else if</code> tier pattern, boundary validation, <code>long</code> arithmetic for money, and the ternary operator <code>?:</code> from <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-0a-slides-cau-truc-re-nhanh">4.0a (slides 16–20)</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-1-re-nhanh">4.1</a>.</p>
<p><strong>Specification:</strong> Read one integer <code>hours</code> (<code>long</code>) representing how many hours late a student returned an IoT kit to LabFlow:</p>
<ul>
<li>If <code>hours &lt; 0</code>: print <code>INVALID</code>.</li>
<li>If <code>hours == 0</code>: print <code>Fee: 0 VND (On time)</code>.</li>
<li>If <code>hours &gt; 0</code>: compute a <strong>progressive</strong> fee:
  <ul>
  <li>Hours 1–3: <code>5,000</code> VND/hour (full tier = <code>15,000</code>)</li>
  <li>Hours 4–8 (5 hours): <code>8,000</code> VND/hour (cumulative up to 8h = <code>55,000</code>)</li>
  <li>Hours 9–24 (16 hours): <code>12,000</code> VND/hour (cumulative up to 24h = <code>247,000</code>)</li>
  <li>Hour 25 onward: <code>20,000</code> VND/hour</li>
  </ul>
  Use the ternary operator <code>(fee &gt;= 100000L) ? "Warning" : "Normal"</code> to select the status tag and print <code>Fee: &lt;fee&gt; VND (&lt;status&gt;)</code>.
</li>
</ul>
<p>Sample inputs (<code>tests/q1-1.in</code> and <code>tests/q1-2.in</code>):</p>
<pre><code class="language-text"># tests/q1-1.in
5
# tests/q1-2.in
26</code></pre>
<p>Compile and grade Task 1:</p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q1 q1.c
./q1 &lt; tests/q1-1.in
./q1 &lt; tests/q1-2.in
bash cham.sh q1</code></pre>
<p>Expected outputs for <code>q1-1.in</code>, <code>q1-2.in</code>, <code>q1-3.in</code> (<code>0</code>), and <code>q1-4.in</code> (<code>-4</code>):</p>
<div class="out">Fee: 31000 VND (Normal)
Fee: 287000 VND (Warning)
Fee: 0 VND (On time)
INVALID</div>
<p><strong>Try-it-yourself boundary cases</strong> (the grader only covers 4 files, so manually test these tier cutoffs by typing them into <code>./q1</code>):</p>
<table>
<thead><tr><th>Input (<code>hours</code>)</th><th>Expected output</th><th>Boundary checked</th></tr></thead>
<tbody>
<tr><td><code>3</code></td><td><code>Fee: 15000 VND (Normal)</code></td><td>Upper edge of Tier 1</td></tr>
<tr><td><code>8</code></td><td><code>Fee: 55000 VND (Normal)</code></td><td>Upper edge of Tier 2</td></tr>
<tr><td><code>11</code></td><td><code>Fee: 91000 VND (Normal)</code></td><td>Just below <code>100000</code> Warning cutoff</td></tr>
<tr><td><code>12</code></td><td><code>Fee: 103000 VND (Warning)</code></td><td>First hour reaching <code>Warning</code></td></tr>
<tr><td><code>24</code></td><td><code>Fee: 247000 VND (Warning)</code></td><td>Upper edge of Tier 3</td></tr>
<tr><td><code>25</code></td><td><code>Fee: 267000 VND (Warning)</code></td><td>First hour of Tier 4 (<code>+20000</code>)</td></tr>
</tbody>
</table>
<p><strong>Done when:</strong> <code>bash cham.sh q1</code> passes <code>4/4</code> tests (<code>q1-1</code> through <code>q1-4</code>), your manual boundary table matches every row, and compilation has zero warnings.</p>

<h4>Task 2 — Equipment code router with <code>switch</code> (<code>q2.c</code>)</h4>
<p><strong>Why this task:</strong> Practises discrete selection using <code>switch</code> on a <code>char</code>, intentional case stacking for lowercase/uppercase without needing <code>&lt;ctype.h&gt;</code> (which comes later in <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-2-math-ctype">Chapter 7</a>), <code>default</code> handling, nested <code>if</code> inside a <code>case</code>, and the leading space in <code>scanf(" %c %d", ...)</code> from <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-0a-slides-cau-truc-re-nhanh">4.0a (slides 21–23)</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-1-re-nhanh">4.1</a>.</p>
<p><strong>Specification:</strong> Read a one-letter device code <code>char code</code> and an integer quantity <code>int qty</code> using <code>scanf(" %c %d", &amp;code, &amp;qty)</code>:</p>
<ul>
<li><code>'s'</code> or <code>'S'</code> → group <code>SENSOR</code>, deposit <code>50,000</code> VND/unit, max allowed <code>10</code> units.</li>
<li><code>'b'</code> or <code>'B'</code> → group <code>BOARD</code>, deposit <code>150,000</code> VND/unit, max allowed <code>5</code> units.</li>
<li><code>'p'</code> or <code>'P'</code> → group <code>POWER</code>, deposit <code>100,000</code> VND/unit, max allowed <code>4</code> units.</li>
<li>Any other code (<code>default</code>) → print <code>UNKNOWN_CODE</code>.</li>
<li>For a valid code, if <code>qty &lt;= 0 || qty &gt; limit</code> → print <code>INVALID_QTY</code>; otherwise print <code>GROUP: &lt;group&gt; | QTY: &lt;qty&gt; | DEPOSIT: &lt;deposit&gt; VND</code> (use <code>long</code> for <code>deposit</code>).</li>
</ul>
<p>Sample inputs (<code>tests/q2-1.in</code>, <code>tests/q2-2.in</code>, <code>tests/q2-3.in</code>):</p>
<pre><code class="language-text"># q2-1.in
s 4
# q2-2.in
B 6
# q2-3.in
x 2</code></pre>
<p>Expected outputs:</p>
<div class="out">GROUP: SENSOR | QTY: 4 | DEPOSIT: 200000 VND
INVALID_QTY
UNKNOWN_CODE</div>
<p><strong>Try-it-yourself boundary cases</strong> (<code>cham.sh q2</code> only runs 3 files — manually run <code>./q2</code> on these extra boundary cases including <code>qty == 0</code>, <code>qty == limit + 1</code>, and <code>p</code>/<code>P</code>):</p>
<table>
<thead><tr><th>Input (<code>code qty</code>)</th><th>Expected output</th><th>Boundary checked</th></tr></thead>
<tbody>
<tr><td><code>s 0</code></td><td><code>INVALID_QTY</code></td><td>Lower bound <code>qty == 0</code></td></tr>
<tr><td><code>s 10</code></td><td><code>GROUP: SENSOR | QTY: 10 | DEPOSIT: 500000 VND</code></td><td>Exact limit for <code>SENSOR</code></td></tr>
<tr><td><code>s 11</code></td><td><code>INVALID_QTY</code></td><td><code>qty == limit + 1</code> for <code>SENSOR</code></td></tr>
<tr><td><code>p 4</code></td><td><code>GROUP: POWER | QTY: 4 | DEPOSIT: 400000 VND</code></td><td>Lowercase <code>'p'</code> at exact limit</td></tr>
<tr><td><code>P 4</code></td><td><code>GROUP: POWER | QTY: 4 | DEPOSIT: 400000 VND</code></td><td>Uppercase <code>'P'</code> case stacking</td></tr>
<tr><td><code>p 5</code></td><td><code>INVALID_QTY</code></td><td><code>qty == limit + 1</code> for <code>POWER</code></td></tr>
</tbody>
</table>
<p><strong>Done when:</strong> <code>bash cham.sh q2</code> passes <code>3/3</code> tests, every boundary row above matches, compilation has zero warnings, and every non-empty <code>case</code> ends cleanly with <code>break;</code>.</p>

<h4>Task 3 — Sensor temperature log scanner with sentinel &amp; flags (<code>q3.c</code>)</h4>
<p><strong>Why this task:</strong> Practises variable loops with a <strong>sentinel value</strong>, replacing <code>break</code> and <code>continue</code> with <strong>flag variables</strong> and <code>if</code> blocks to honour the single-entry, single-exit principle, and initializing a running maximum from the first valid element (never <code>0</code>!) from <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-0b-slides-vong-lap">4.0b (slides 25–26, 33, 36–40)</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-2-vong-lap">4.2</a>.</p>
<p><strong>Specification:</strong> A LabFlow server-room IoT probe streams integer temperatures (in Celsius) ending with the sentinel <code>-999</code> (which stops input and must <em>not</em> be counted):</p>
<ul>
<li><strong>Mandatory check order:</strong> Stop reading using a flag <code>int stop = 0;</code> when <code>scanf("%d", &amp;temp) != 1 || temp == -999</code> (do not use <code>break</code>). You <strong>must</strong> check <code>temp == -999</code> <em>before</em> checking the valid range <code>[-40, 120]</code> — because <code>-999</code> lies outside <code>[-40, 120]</code>, checking the range first would wrongly count the sentinel as sensor noise!</li>
<li><strong>Valid range vs. noise:</strong> Valid range is <code>-40 &lt;= temp &lt;= 120</code>. Any value outside this range (other than <code>-999</code>) is sensor noise: increment <code>noiseCount</code> and skip it using <code>if / else</code> (do not use <code>continue</code>).</li>
<li><strong>Statistics &amp; 1-based valid position:</strong> Among valid samples only, count <code>validCount</code>, sum <code>totalTemp</code>, track <code>maxTemp</code> (must work even if all valid temperatures are negative!), and record the <strong>first</strong> overheating sample (<code>temp &gt;= 75</code>) using a flag <code>int hasOverheat = 0;</code>. Store its <strong>1-based position counted among valid samples only</strong> (<code>firstOverheatPos = validCount</code>, <em>excluding</em> noise samples) and its value (<code>firstOverheatVal</code>), without overwriting on later spikes.
  <br><em>Concrete example on <code>28 32 76 150 81 40 -999</code>:</em> <code>28</code> → valid <code>#1</code>, <code>32</code> → valid <code>#2</code>, <code>76</code> → valid <code>#3</code> (first overheat, so <code>#3 (76 C)</code>), <code>150</code> → noise (outside <code>[-40, 120]</code>, so it is <strong>not</strong> numbered and does not increment <code>validCount</code>), <code>81</code> → valid <code>#4</code> (not <code>#5</code>, and ignored for <code>firstOverheat</code> since the flag is already set), <code>40</code> → valid <code>#5</code>, <code>-999</code> → stop. Even if noise <code>150</code> had appeared <em>before</em> <code>76</code> (e.g., <code>28 150 32 76 ...</code>), <code>150</code> would still be excluded from the count so <code>76</code> remains <code>#3 (76 C)</code>, not <code>#4</code>.</li>
<li>If <code>validCount == 0</code>, print <code>NO_VALID_DATA</code>. Otherwise print exactly 3 lines:
  <code>Valid: &lt;validCount&gt; | Noise: &lt;noiseCount&gt;</code>,
  <code>Avg: &lt;avg %.2f&gt; | Max: &lt;maxTemp&gt;</code>, and
  <code>First overheat: #&lt;pos&gt; (&lt;val&gt; C)</code> (or <code>First overheat: NONE</code> if <code>!hasOverheat</code>).</li>
</ul>
<p><strong>Mini hand-trace check (cold-storage incident — predict before running!):</strong> Before running test 2, suppose someone initialized <code>int maxTemp = 0;</code> and only wrote <code>if (temp &gt; maxTemp) maxTemp = temp;</code>. Trace the 3 negative samples <code>-10 -5 -2</code> (followed by <code>-999</code>) by hand in the table below and predict both the buggy output and the correct output <em>before</em> you run <code>./q3 &lt; tests/q3-2.in</code> (then also invent one custom negative sequence such as <code>-35 -12 -40 -999</code>, predict its output on paper, and run <code>./q3</code> to verify):</p>
<table>
<thead><tr><th>Sample</th><th><code>temp</code></th><th>Buggy <code>maxTemp</code> (init <code>0</code>)</th><th>Fixed <code>maxTemp</code> (init at <code>validCount == 1</code>)</th></tr></thead>
<tbody>
<tr><td>1</td><td><code>-10</code></td><td><code>0</code> (<code>-10 &gt; 0</code> is false!)</td><td><code>?</code> (fill by hand)</td></tr>
<tr><td>2</td><td><code>-5</code></td><td><code>?</code></td><td><code>?</code></td></tr>
<tr><td>3</td><td><code>-2</code></td><td><code>?</code></td><td><code>?</code></td></tr>
</tbody>
</table>
<p>Sample inputs (<code>tests/q3-1.in</code> and <code>tests/q3-2.in</code> — notice test 2 has all negative numbers!):</p>
<pre><code class="language-text"># q3-1.in
28 32 76 150 81 40 -999
# q3-2.in
-10 -5 -2 -999</code></pre>
<p>Expected outputs for <code>q3-1.in</code> and <code>q3-2.in</code>:</p>
<div class="out">Valid: 5 | Noise: 1
Avg: 51.40 | Max: 81
First overheat: #3 (76 C)</div>
<div class="out">Valid: 3 | Noise: 0
Avg: -5.67 | Max: -2
First overheat: NONE</div>
<p><strong>Done when:</strong> <code>bash cham.sh q3</code> passes <code>3/3</code> tests (including <code>q3-3.in</code> returning <code>NO_VALID_DATA</code>) without using <code>break</code> or <code>continue</code>.</p>

<h4>Task 4 — LabFlow inventory menu &amp; room slot grid (<code>q4.c</code>)</h4>
<p><strong>Why this task:</strong> Practises the classic <code>do-while</code> menu loop combined with <code>switch</code> (remember: <code>break</code> leaves <code>switch</code>, not <code>do-while</code>!), plus nested <code>for</code> loops with strict indentation and zero trailing spaces — see <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-0b-slides-vong-lap">4.0b (slides 31, 35)</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-0c-slides-phong-cach-walkthrough-debug">4.0c (slide 44)</a>. In <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-2-ham">Chapter 5</a>, you will extract each menu case into its own function.</p>
<p><strong>Specification:</strong> Start with <code>int stock = 10;</code>. Repeat in a <code>do { ... } while (choice != 0);</code> loop, reading an integer <code>choice</code> (if <code>scanf("%d", &amp;choice) != 1</code>, set <code>choice = 0</code> so the program never hangs on EOF):</p>
<ul>
<li><code>1</code> (Borrow): read <code>qty</code>. If <code>qty &lt;= 0</code> print <code>INVALID_QTY</code>; else if <code>qty &gt; stock</code> print <code>NOT_ENOUGH (stock: &lt;stock&gt;)</code>; else subtract <code>stock -= qty</code> and print <code>BORROWED &lt;qty&gt; | STOCK: &lt;stock&gt;</code>.</li>
<li><code>2</code> (Return): read <code>qty</code>. If <code>qty &lt;= 0</code> print <code>INVALID_QTY</code>; else add <code>stock += qty</code> and print <code>RETURNED &lt;qty&gt; | STOCK: &lt;stock&gt;</code>.</li>
<li><code>3</code> (Print lab slot grid): read <code>rows</code> and <code>cols</code>. If either is outside <code>1..5</code>, print <code>INVALID_SIZE</code>. Otherwise use nested <code>for</code> loops to print <code>rows</code> lines of <code>cols</code> labels formatted as <code>R1C1 R1C2 ...</code> with a single space <em>between</em> columns and <strong>no trailing space</strong> at the end of any line.</li>
<li><code>0</code> (Exit): print <code>EXIT | FINAL_STOCK: &lt;stock&gt;</code> and end the loop.</li>
<li>Any other number (<code>default</code>): print <code>INVALID_CHOICE</code>.</li>
<li><strong>Truncated-input guard:</strong> If reading <code>qty</code> (in cases 1–2) or <code>rows</code>/<code>cols</code> (in case 3) fails (<code>scanf</code> returns fewer values than expected), set <code>choice = 0</code> and exit the loop silently <strong>without</strong> printing the <code>EXIT | FINAL_STOCK</code> line (unlike entering <code>case 0</code>).</li>
</ul>
<p>Sample inputs (<code>tests/q4-1.in</code> and <code>tests/q4-2.in</code>):</p>
<pre><code class="language-text"># q4-1.in
1 4
1 8
2 2
9
0
# q4-2.in
3 2 3
3 0 4
0</code></pre>
<p>Expected outputs:</p>
<div class="out">BORROWED 4 | STOCK: 6
NOT_ENOUGH (stock: 6)
RETURNED 2 | STOCK: 8
INVALID_CHOICE
EXIT | FINAL_STOCK: 8</div>
<div class="out">R1C1 R1C2 R1C3
R2C1 R2C2 R2C3
INVALID_SIZE
EXIT | FINAL_STOCK: 10</div>
<p><strong>Done when:</strong> <code>bash cham.sh q4</code> passes <code>2/2</code> tests with zero warnings and zero trailing spaces on the grid lines.</p>

<h4>Task 5 — 🚨 Incident &amp; debugging: fix five classic bugs using warnings and a trace table (<code>q5.c</code>)</h4>
<p><strong>Why this task:</strong> On real projects and in PE exams, finding why code prints the wrong number is just as important as writing code from scratch. This task directly practises <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-0c-slides-phong-cach-walkthrough-debug">4.0c (slides 47–59: compiler warnings, manual walkthrough / trace table, and the four error types)</a> — and previews <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-n1-1-debug">N1.1 — Debugging</a>.</p>
<p><strong>The incident:</strong> A teammate pushed <code>khoi-dau/q5.c</code> to compute daily LabFlow lending stats: read <code>n</code> (if <code>n &lt;= 0</code> print <code>INVALID_N</code> and exit), then read <code>n</code> integer durations <code>mins</code>. Positive values (<code>mins &gt; 0</code>) increment <code>count</code>, add to <code>total</code>, and if <code>mins &gt;= 60</code> increment <code>longCount</code>. Non-positive values (<code>mins &lt;= 0</code>) increment <code>skipped</code>. Finally print <code>Valid sessions</code>, <code>Skipped</code>, <code>Long sessions (&gt;= 60m)</code>, and <code>Average minutes</code> (<code>%.2f</code>, or <code>0.00</code> when <code>count == 0</code>).</p>
<p>Open <code>khoi-dau/q5.c</code> in your editor (lines 1–17 are the header comment, so <code>for</code> is on line <strong>32</strong>, <code>else</code> on line <strong>37</strong>, and <code>if (count = 1)</code> on line <strong>49</strong> — exact line numbers are shown on the left below so you can match them directly against the compiler log):</p>
<pre><code class="language-c">/* Lines 1-17 in khoi-dau/q5.c: header specification comment */
18 | #include &lt;stdio.h&gt;
19 |
20 | int main(void) {
21 |     int n, i, mins;
22 |     int count = 0;
23 |     int skipped = 0;
24 |     int longCount = 0;
25 |     int total = 0;
26 |
27 |     if (scanf("%d", &amp;n) != 1 || n &lt;= 0) {
28 |         printf("INVALID_N&#92;n");
29 |         return 0;
30 |     }
31 |
32 |     for (i = 1; i &lt; n; i++); {
33 |         scanf("%d", &amp;mins);
34 |         if (mins &gt; 0)
35 |             if (mins &gt;= 60)
36 |                 longCount++;
37 |         else
38 |             skipped++;
39 |         if (mins &gt; 0) {
40 |             count++;
41 |             total += mins;
42 |         }
43 |     }
44 |
45 |     printf("Valid sessions: %d&#92;n", count);
46 |     printf("Skipped: %d&#92;n", skipped);
47 |     printf("Long sessions (&gt;= 60m): %d&#92;n", longCount);
48 |
49 |     if (count = 1) {
50 |         double avg = (double)(total / count);
51 |         printf("Average minutes: %.2f&#92;n", avg);
52 |     } else {
53 |         printf("Average minutes: 0.00&#92;n");
54 |     }
55 |
56 |     return 0;
57 | }</code></pre>

<p><strong>Step 1 — Compile with warnings turned on and run on <code>tests/q5-1.in</code> (<code>3</code> then <code>45 90 0</code>):</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q5 q5.c
./q5 &lt; tests/q5-1.in</code></pre>
<p>Actual compiler warning output on Apple clang 21.0.0 (3 warnings, shown in the exact order printed — clang prints line 32 after lines 37 and 49 because empty-body analysis runs in a later pass). <strong>Note for GCC/MinGW (Dev-C++):</strong> warning wording differs on GCC/Dev-C++, and there may be <strong>no</strong> warning for the stray semicolon <code>;</code> after <code>for</code> on line 32 — if you do not see it, catch it by reading the code carefully and tracing it in Step 2:</p>
<div class="out">q5.c:37:9: warning: add explicit braces to avoid dangling else [-Wdangling-else]
   37 |         else
      |         ^
q5.c:49:15: warning: using the result of an assignment as a condition without parentheses [-Wparentheses]
   49 |     if (count = 1) {
      |         ~~~~~~^~~
q5.c:32:28: warning: for loop has empty body [-Wempty-body]
   32 |     for (i = 1; i &lt; n; i++); {
      |                            ^
3 warnings generated.</div>
<p>Actual broken runtime output on <code>tests/q5-1.in</code> (<code>3</code>, then <code>45 90 0</code>):</p>
<div class="out">Valid sessions: 1
Skipped: 1
Long sessions (&gt;= 60m): 0
Average minutes: 45.00</div>

<p><strong>Step 2 — Fill in the trace table (walkthrough) on the broken code with input <code>3</code> / <code>45 90 0</code>:</strong> Row 1 is filled as an example. Copy this table onto paper and fill every <code>?</code> cell yourself to explain why the broken program printed <code>Valid: 1, Skipped: 1, Long: 0, Avg: 45.00</code> (do not peek at Hint 2 until you finish!):</p>
<table>
<thead><tr><th>Step</th><th><code>i</code></th><th><code>mins</code></th><th>What the CPU actually executes</th><th><code>count</code></th><th><code>skipped</code></th><th><code>longCount</code></th><th><code>total</code></th></tr></thead>
<tbody>
<tr><td>1</td><td>1 → 2 → 3</td><td>—</td><td><code>for (i = 1; i &lt; 3; i++);</code> runs an EMPTY body twice, exits with <code>i = 3</code></td><td>0</td><td>0</td><td>0</td><td>0</td></tr>
<tr><td>2</td><td><code>?</code></td><td><code>?</code></td><td>Block <code>{ ... }</code> runs ONCE after the loop; which input does <code>scanf</code> read?</td><td><code>?</code></td><td><code>?</code></td><td><code>?</code></td><td><code>?</code></td></tr>
<tr><td>3</td><td><code>?</code></td><td><code>?</code></td><td>Lines 34–38: which <code>if</code> does the dangling <code>else</code> bind to? What changes?</td><td><code>?</code></td><td><code>?</code></td><td><code>?</code></td><td><code>?</code></td></tr>
<tr><td>4</td><td><code>?</code></td><td><code>?</code></td><td>Lines 39–42: what does the second <code>if (mins &gt; 0)</code> update?</td><td><code>?</code></td><td><code>?</code></td><td><code>?</code></td><td><code>?</code></td></tr>
<tr><td>5</td><td>—</td><td>—</td><td>Lines 49–54: what does <code>if (count = 1)</code> do to <code>count</code> and <code>avg</code>?</td><td><code>?</code></td><td><code>?</code></td><td><code>?</code></td><td><code>?</code></td></tr>
</tbody>
</table>
<p><strong>Step 3 — Fix the first 3 bugs, then hunt the remaining 2 silent bugs yourself:</strong> First, remove the stray semicolon <code>;</code> on line 32, fix the assignment on line 49 (<code>count &gt; 0</code> instead of <code>count = 1</code>), and fix the dangling <code>else</code> on lines 34–42 with explicit braces. <strong>Careful with the dangling <code>else</code>:</strong> <code>else</code> must belong to the outer <code>if (mins &gt; 0)</code> (so <code>skipped++</code> runs only when <code>mins &lt;= 0</code>, not when <code>0 &lt; mins &lt; 60</code>); merge the two <code>if (mins &gt; 0)</code> blocks into one <code>if (mins &gt; 0) { ... } else { skipped++; }</code>.</p>
<p>Now recompile and run <code>./q5 &lt; tests/q5-1.in</code> (<code>3</code> / <code>45 90 0</code>) again. <strong>Two silent bugs remain</strong> (<code>-Wall -Wextra</code> on Apple clang emits 0 warnings for them!). Trace your updated code on <code>3 / 45 90 0</code> to find both bugs: (a) why does the loop stop after reading only 2 durations instead of 3, and (b) once all 3 durations are read, why is <code>Average minutes</code> still off by <code>0.50</code>? Only open <strong>Hint 2</strong> (completed trace table + bug categories) or <strong>Hint 3</strong> after you try finding them yourself.</p>
<p>Expected output after fixing all 5 bugs on <code>tests/q5-1.in</code> (<code>3</code> / <code>45 90 0</code>):</p>
<div class="out">Valid sessions: 2
Skipped: 1
Long sessions (&gt;= 60m): 1
Average minutes: 67.50</div>
<p><strong>Done when:</strong> All 5 bugs in <code>q5.c</code> are fixed, <code>bash cham.sh q5</code> passes <code>3/3</code> tests (including <code>q5-2.in</code> where all sessions are invalid and average must print <code>0.00</code> without dividing by zero), and compiling with <code>-std=c11 -Wall -Wextra</code> produces 0 warnings (note: on GCC/Dev-C++ the stray <code>;</code> after <code>for</code> may not trigger a warning, so "0 warnings" alone is not enough — passing <code>3/3</code> tests in <code>cham.sh q5</code> confirms all 5 fixes).</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting the leading space in <code>scanf(" %c", &amp;code)</code> or skipping <code>scanf</code> return-value checks.</strong> Unlike <code>%d</code>, <code>%c</code> does <em>not</em> skip leftover whitespace or newline characters in the input buffer, so <code>code</code> silently captures <code>'&#92;n'</code> or <code>' '</code> and jumps straight into <code>default:</code>. Worse, if someone types letters where <code>scanf("%d", &amp;x)</code> expects a number and you do not check <code>scanf(...) != 1</code>, <code>scanf</code> reads nothing, the unread characters stay stuck in the input buffer, and your <code>while</code>/<code>do-while</code> loop spins forever (<code>cham.sh</code> aborts after 5 seconds and reports <code>[TREO]</code>). Always write <code>scanf(" %c", ...)</code> and check <code>scanf</code>'s return count.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — initializing <code>maxTemp = 0</code> instead of the first valid sample.</strong> On test <code>q3-1.in</code> (all positive temperatures), <code>maxTemp = 0</code> looks completely correct. The moment you hit test <code>q3-2.in</code> (<code>-10 -5 -2 -999</code>, cold-storage sensor), your program prints <code>Max: 0</code> — a temperature that never existed in the input! Always initialize <code>maxTemp</code> when <code>validCount == 1</code>.</p></div>

<ul>
<li><strong>Symptom:</strong> Task 4 prints <code>R1C1 R1C2 R1C3 </code> and <code>cham.sh</code> marks <code>[SAI]</code> even though the grid looks identical on screen.<br><strong>Cause:</strong> A trailing space after the last column (<code>printf("R%dC%d ", r, c);</code>). Machine graders compare every byte.<br><strong>Fix:</strong> Print a space <em>before</em> columns 2..N: <code>if (c &gt; 1) printf(" "); printf("R%dC%d", r, c);</code>.</li>
<li><strong>Symptom:</strong> Task 1 gives wrong totals for <code>hours = 5</code> or <code>hours = 26</code> (e.g., multiplying all 26 hours by <code>20000</code>).<br><strong>Cause:</strong> Treating a progressive (tiered) table as a flat rate, or reversing the order of <code>else if</code> branches (putting <code>hours &lt;= 24</code> before <code>hours &lt;= 3</code>).<br><strong>Fix:</strong> Pre-compute full-tier subtotals (<code>15000</code>, <code>55000</code>, <code>247000</code>) and check thresholds strictly from smallest to largest.</li>
<li><strong>Symptom:</strong> Task 2 prints two lines for a single input (e.g., both <code>SENSOR</code> and <code>BOARD</code>).<br><strong>Cause:</strong> Missing <code>break;</code> at the end of a <code>case</code> causes unintentional fall-through.<br><strong>Fix:</strong> End every action <code>case</code> with <code>break;</code>; only omit <code>break</code> when stacking empty case labels like <code>case 's': case 'S':</code>, and add a <code>/* fall through */</code> comment.</li>
<li><strong>Symptom:</strong> An average computed from two <code>int</code> totals prints <code>.00</code> (e.g., <code>5 / 2</code> prints <code>2.00</code> instead of <code>2.50</code>) even though the variable is <code>double</code>.<br><strong>Cause:</strong> Writing <code>(double)(sum / count)</code> casts <em>after</em> integer division has already discarded the fractional part.<br><strong>Fix:</strong> Cast one operand <em>before</em> dividing: <code>(double)sum / count</code>.</li>
</ul>

<h3>💡 Hints</h3>
<p>Try solving each task yourself first. Open one hint layer at a time only when you get stuck.</p>

<details><summary>Hint 1 — Pseudocode and choosing the right control structure</summary>
<p>Before typing C, write three lines of pseudocode per task (just like slides 4.0a and 4.0b):</p>
<ul>
<li><strong>q1.c:</strong> Check invalid (<code>&lt; 0</code>) → zero (<code>== 0</code>) → positive tiers (<code>&lt;= 3</code>, <code>&lt;= 8</code>, <code>&lt;= 24</code>, <code>else</code>). Pick the label with <code>?:</code>.</li>
<li><strong>q2.c:</strong> Branch on discrete <code>char</code> values → <code>switch (code)</code>. Stack <code>case 's':</code> directly above <code>case 'S':</code> so both run the same block.</li>
<li><strong>q3.c:</strong> Unknown number of readings, could stop immediately on <code>-999</code> → <code>while (!stop)</code>. Check <code>-999</code> before the valid range, and use <code>if / else if / else</code> instead of <code>break</code>/<code>continue</code>.</li>
<li><strong>q4.c:</strong> Menu must read at least one command → <code>do { ... } while (choice != 0);</code> with a <code>switch (choice)</code> inside.</li>
<li><strong>q5.c:</strong> Fix every compiler warning from <code>-Wall -Wextra</code> first (on GCC/Dev-C++, wording differs and there may be no warning for the stray <code>;</code> after <code>for</code> on line 32, so inspect line 32 by hand as well), then fill in the trace table for <code>3 / 45 90 0</code> to catch the remaining silent bugs.</li>
</ul>
</details>

<details><summary>Hint 2 — Boundary cases, completed Task 5 trace table &amp; silent bug categories</summary>
<ul>
<li><strong>q1.c boundaries:</strong> Test <code>0</code>, <code>-4</code>, <code>3</code> (<code>15000</code>), <code>8</code> (<code>55000</code>), <code>11</code>/<code>12</code> (<code>100000</code> cutoff), <code>24</code> (<code>247000</code>), and <code>25</code> (<code>267000</code>).</li>
<li><strong>q2.c boundaries:</strong> <code>qty == 0</code>, <code>qty &lt; 0</code>, or <code>qty == limit + 1</code> must all print <code>INVALID_QTY</code>. Use <code>(long)qty * 150000L</code> to avoid <code>int</code> overflow on huge quantities.</li>
<li><strong>q3.c boundaries:</strong> Guard <code>validCount == 0</code> before dividing for the average, and initialize <code>maxTemp</code> when <code>validCount == 1</code> (not <code>0</code>).</li>
<li><strong>q4.c boundaries:</strong> In <code>case 3</code>, validate <code>rows &lt; 1 || rows &gt; 5 || cols &lt; 1 || cols &gt; 5</code> before entering the nested <code>for</code> loops; if reading <code>qty</code>/<code>rows</code>/<code>cols</code> fails, set <code>choice = 0</code> without printing <code>EXIT</code>.</li>
<li><strong>q5.c — Completed trace table on the broken file (input <code>3</code> / <code>45 90 0</code>):</strong></li>
</ul>
<table>
<thead><tr><th>Step</th><th><code>i</code></th><th><code>mins</code></th><th>What the CPU actually executes</th><th><code>count</code></th><th><code>skipped</code></th><th><code>longCount</code></th><th><code>total</code></th></tr></thead>
<tbody>
<tr><td>1</td><td>1 → 2 → 3</td><td>—</td><td><code>for (i = 1; i &lt; 3; i++);</code> runs an EMPTY body twice, exits with <code>i = 3</code></td><td>0</td><td>0</td><td>0</td><td>0</td></tr>
<tr><td>2</td><td>3</td><td>45</td><td>Block <code>{ ... }</code> runs ONCE; reads only <code>45</code> (never reads <code>90</code> or <code>0</code>!)</td><td>0</td><td>0</td><td>0</td><td>0</td></tr>
<tr><td>3</td><td>3</td><td>45</td><td><code>mins &gt; 0</code> true → <code>mins &gt;= 60</code> false → dangling <code>else</code> attaches to inner <code>if</code> and runs <code>skipped++</code>!</td><td>0</td><td>1</td><td>0</td><td>0</td></tr>
<tr><td>4</td><td>3</td><td>45</td><td>Second <code>if (mins &gt; 0)</code> runs → <code>count = 1</code>, <code>total = 45</code></td><td>1</td><td>1</td><td>0</td><td>45</td></tr>
<tr><td>5</td><td>—</td><td>—</td><td><code>if (count = 1)</code> overwrites <code>count</code> to <code>1</code> (always true!), computes <code>45 / 1 = 45.00</code></td><td>1</td><td>1</td><td>0</td><td>45</td></tr>
</tbody>
</table>
<p><strong>The 2 silent bugs in <code>q5.c</code> (classified per Lesson 4.0c):</strong></p>
<ul>
<li><strong>Bug 4 — Off-by-one logic error:</strong> <code>for (i = 1; i &lt; n; i++)</code> runs only <code>n - 1</code> times and skips the <code>n</code>-th input (with <code>n = 3</code>, it never reads <code>0</code>). Fix the condition to <code>i &lt;= n</code>.</li>
<li><strong>Bug 5 — Semantic integer-division error:</strong> <code>(double)(total / count)</code> divides two <code>int</code> values first (<code>135 / 2</code> truncates to <code>67</code>, printing <code>67.00</code> instead of <code>67.50</code>). Fix to <code>(double)total / count</code> so conversion happens <em>before</em> division.</li>
</ul>
</details>

<details><summary>Hint 3 — Near-solution code skeletons for the tricky parts</summary>
<p>Key logic patterns (fill in the remaining cases and output formats yourself):</p>
<pre><code class="language-c">/* q3.c — single-exit sentinel loop with flags (no break/continue) */
while (!stop) {
    if (scanf("%d", &amp;temp) != 1 || temp == -999) {
        stop = 1;
    } else if (temp &gt;= -40 &amp;&amp; temp &lt;= 120) {
        validCount++;
        totalTemp += temp;
        if (validCount == 1 || temp &gt; maxTemp) {
            maxTemp = temp;
        }
        if (temp &gt;= 75 &amp;&amp; !hasOverheat) {
            hasOverheat = 1;
            firstOverheatPos = validCount;
            firstOverheatVal = temp;
        }
    } else {
        noiseCount++;
    }
}

/* q4.c — nested for grid with zero trailing spaces */
for (r = 1; r &lt;= rows; r++) {
    for (c = 1; c &lt;= cols; c++) {
        if (c &gt; 1) {
            printf(" ");
        }
        printf("R%dC%d", r, c);
    }
    printf("&#92;n");
}</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<p>Grade yourself honestly using <code>bash cham.sh</code> plus a quick code-style review against Chapter 4 guidelines:</p>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 (<code>q1.c</code>): progressive <code>else if</code> tiers + <code>?:</code> + boundaries</td><td>1.5</td><td><code>bash cham.sh q1</code> shows <code>4/4</code> DAT; uses <code>long</code> and ternary <code>?:</code>.</td></tr>
<tr><td>Task 2 (<code>q2.c</code>): <code>switch</code> on <code>char</code> + stacked cases + <code>default</code></td><td>1.5</td><td><code>bash cham.sh q2</code> shows <code>3/3</code> DAT; no unintended fall-through.</td></tr>
<tr><td>Task 3 (<code>q3.c</code>): sentinel loop + flags + negative-safe max</td><td>2</td><td><code>bash cham.sh q3</code> shows <code>3/3</code> DAT; no <code>break</code>/<code>continue</code>; handles all-negative and no-valid-data cases.</td></tr>
<tr><td>Task 4 (<code>q4.c</code>): <code>do-while</code> menu + nested <code>for</code> grid</td><td>2</td><td><code>bash cham.sh q4</code> shows <code>2/2</code> DAT; zero trailing spaces; terminates cleanly on <code>0</code> or EOF.</td></tr>
<tr><td>Task 5 (<code>q5.c</code>): all 5 bugs diagnosed &amp; fixed + trace table</td><td>2</td><td><code>bash cham.sh q5</code> shows <code>3/3</code> DAT with 0 warnings; you can explain all 5 bugs and trace <code>3 / 45 90 0</code>.</td></tr>
<tr><td>Code style &amp; clean build (<code>-std=c11 -Wall -Wextra</code>)</td><td>1</td><td>0 warnings across all 5 files; consistent indentation, clear camelCase names, single-entry/single-exit loops.</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td><strong>All 15/15 tests green and clean build</strong></td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>All five reference solutions below were compiled and graded with <code>-std=c11 -Wall -Wextra</code>.</p>

<p><strong>1. <code>q1.c</code> — why we pre-compute cumulative tier bases (<code>15000L</code>, <code>55000L</code>, <code>247000L</code>):</strong> each tier charges only the hours <em>inside</em> that band; storing the completed lower-tier totals as <code>long</code> constants prevents recalculation mistakes and 32-bit <code>int</code> overflow on large hour values.</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;

int main(void) {
    long hours;
    long fee = 0;

    if (scanf("%ld", &amp;hours) != 1) {
        return 1;
    }

    if (hours &lt; 0) {
        printf("INVALID&#92;n");
    } else if (hours == 0) {
        printf("Fee: 0 VND (On time)&#92;n");
    } else {
        if (hours &lt;= 3) {
            fee = hours * 5000L;
        } else if (hours &lt;= 8) {
            fee = 15000L + (hours - 3) * 8000L;
        } else if (hours &lt;= 24) {
            fee = 55000L + (hours - 8) * 12000L;
        } else {
            fee = 247000L + (hours - 24) * 20000L;
        }

        printf("Fee: %ld VND (%s)&#92;n", fee, (fee &gt;= 100000L) ? "Warning" : "Normal");
    }

    return 0;
}</code></pre>

<p><strong>2. <code>q2.c</code> — why case stacking works without <code>&lt;ctype.h&gt;</code>:</strong> an empty <code>case 's':</code> intentionally falls into <code>case 'S':</code> (documented with <code>/* fall through */</code>), while every body ends with <code>break;</code>.</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;

int main(void) {
    char code;
    int qty;
    long deposit;

    if (scanf(" %c %d", &amp;code, &amp;qty) != 2) {
        return 1;
    }

    switch (code) {
        case 's':
            /* fall through */
        case 'S':
            if (qty &lt;= 0 || qty &gt; 10) {
                printf("INVALID_QTY&#92;n");
            } else {
                deposit = (long)qty * 50000L;
                printf("GROUP: SENSOR | QTY: %d | DEPOSIT: %ld VND&#92;n", qty, deposit);
            }
            break;

        case 'b':
            /* fall through */
        case 'B':
            if (qty &lt;= 0 || qty &gt; 5) {
                printf("INVALID_QTY&#92;n");
            } else {
                deposit = (long)qty * 150000L;
                printf("GROUP: BOARD | QTY: %d | DEPOSIT: %ld VND&#92;n", qty, deposit);
            }
            break;

        case 'p':
            /* fall through */
        case 'P':
            if (qty &lt;= 0 || qty &gt; 4) {
                printf("INVALID_QTY&#92;n");
            } else {
                deposit = (long)qty * 100000L;
                printf("GROUP: POWER | QTY: %d | DEPOSIT: %ld VND&#92;n", qty, deposit);
            }
            break;

        default:
            printf("UNKNOWN_CODE&#92;n");
            break;
    }

    return 0;
}</code></pre>

<p><strong>3. <code>q3.c</code> — why two flags (<code>stop</code> and <code>hasOverheat</code>):</strong> <code>stop</code> gives the loop one clean exit condition (no <code>break</code>), while <code>hasOverheat</code> locks in the <em>first</em> overheating event without overwriting it later.</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;

int main(void) {
    int temp;
    int validCount = 0;
    int noiseCount = 0;
    long totalTemp = 0;
    int maxTemp = 0;
    int hasOverheat = 0;
    int firstOverheatPos = -1;
    int firstOverheatVal = 0;
    int stop = 0;

    while (!stop) {
        if (scanf("%d", &amp;temp) != 1 || temp == -999) {
            stop = 1;
        } else if (temp &gt;= -40 &amp;&amp; temp &lt;= 120) {
            validCount++;
            totalTemp += temp;

            if (validCount == 1 || temp &gt; maxTemp) {
                maxTemp = temp;
            }

            if (temp &gt;= 75 &amp;&amp; !hasOverheat) {
                hasOverheat = 1;
                firstOverheatPos = validCount;
                firstOverheatVal = temp;
            }
        } else {
            noiseCount++;
        }
    }

    if (validCount == 0) {
        printf("NO_VALID_DATA&#92;n");
    } else {
        double avgTemp = (double)totalTemp / validCount;
        printf("Valid: %d | Noise: %d&#92;n", validCount, noiseCount);
        printf("Avg: %.2f | Max: %d&#92;n", avgTemp, maxTemp);
        if (hasOverheat) {
            printf("First overheat: #%d (%d C)&#92;n", firstOverheatPos, firstOverheatVal);
        } else {
            printf("First overheat: NONE&#92;n");
        }
    }

    return 0;
}</code></pre>

<p><strong>4. <code>q4.c</code> — why braces <code>{ ... }</code> inside <code>case 1</code>/<code>2</code>/<code>3</code>:</strong> C requires a block around local variable declarations directly after a <code>case</code> label, and keeping <code>qty</code>/<code>rows</code>/<code>cols</code> local avoids polluting outer scope.</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;

int main(void) {
    int stock = 10;
    int choice = -1;

    do {
        if (scanf("%d", &amp;choice) != 1) {
            choice = 0;
        }

        switch (choice) {
            case 1: {
                int qty;
                if (scanf("%d", &amp;qty) != 1) {
                    choice = 0;
                } else if (qty &lt;= 0) {
                    printf("INVALID_QTY&#92;n");
                } else if (qty &gt; stock) {
                    printf("NOT_ENOUGH (stock: %d)&#92;n", stock);
                } else {
                    stock -= qty;
                    printf("BORROWED %d | STOCK: %d&#92;n", qty, stock);
                }
                break;
            }

            case 2: {
                int qty;
                if (scanf("%d", &amp;qty) != 1) {
                    choice = 0;
                } else if (qty &lt;= 0) {
                    printf("INVALID_QTY&#92;n");
                } else {
                    stock += qty;
                    printf("RETURNED %d | STOCK: %d&#92;n", qty, stock);
                }
                break;
            }

            case 3: {
                int rows, cols, r, c;
                if (scanf("%d %d", &amp;rows, &amp;cols) != 2) {
                    choice = 0;
                } else if (rows &lt; 1 || rows &gt; 5 || cols &lt; 1 || cols &gt; 5) {
                    printf("INVALID_SIZE&#92;n");
                } else {
                    for (r = 1; r &lt;= rows; r++) {
                        for (c = 1; c &lt;= cols; c++) {
                            if (c &gt; 1) {
                                printf(" ");
                            }
                            printf("R%dC%d", r, c);
                        }
                        printf("&#92;n");
                    }
                }
                break;
            }

            case 0:
                printf("EXIT | FINAL_STOCK: %d&#92;n", stock);
                break;

            default:
                printf("INVALID_CHOICE&#92;n");
                break;
        }
    } while (choice != 0);

    return 0;
}</code></pre>

<p><strong>5. <code>q5.c</code> — all 5 bugs fixed cleanly (no <code>break</code>, 0 warnings):</strong> removed stray <code>;</code>, changed <code>i &lt; n</code> to <code>i &lt;= n</code>, merged the two <code>if (mins &gt; 0)</code> checks with explicit braces so <code>else { skipped++; }</code> belongs to the outer <code>mins &gt; 0</code>, replaced <code>count = 1</code> with <code>count &gt; 0</code>, and cast <code>(double)total / count</code> before division.</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;

int main(void) {
    int n, i, mins;
    int count = 0;
    int skipped = 0;
    int longCount = 0;
    int total = 0;
    int stop = 0;

    if (scanf("%d", &amp;n) != 1 || n &lt;= 0) {
        printf("INVALID_N&#92;n");
        return 0;
    }

    for (i = 1; i &lt;= n &amp;&amp; !stop; i++) {
        if (scanf("%d", &amp;mins) != 1) {
            stop = 1;
        } else {
            if (mins &gt; 0) {
                count++;
                total += mins;
                if (mins &gt;= 60) {
                    longCount++;
                }
            } else {
                skipped++;
            }
        }
    }

    printf("Valid sessions: %d&#92;n", count);
    printf("Skipped: %d&#92;n", skipped);
    printf("Long sessions (&gt;= 60m): %d&#92;n", longCount);

    if (count &gt; 0) {
        double avg = (double)total / count;
        printf("Average minutes: %.2f&#92;n", avg);
    } else {
        printf("Average minutes: 0.00&#92;n");
    }

    return 0;
}</code></pre>

<p><strong>Actual output of running <code>bash cham.sh</code> with all 5 reference solutions inside <code>khoi-dau/</code>:</strong></p>
<div class="out">=== q1 (q1.c) ===
  [DAT]  q1-1
  [DAT]  q1-2
  [DAT]  q1-3
  [DAT]  q1-4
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
=== q5 (q5.c) ===
  [DAT]  q5-1
  [DAT]  q5-2
  [DAT]  q5-3
----------------------------------------
KET QUA: 15/15 test DAT</div>
</details>

<h3>🚀 Extra challenge</h3>
<p>Finished early and want PE-top-score sharpness? Try these three upgrades without using arrays or custom functions:</p>
<ol>
<li><strong>Daily cap &amp; student discount in <code>q1.c</code>:</strong> Read a second input <code>int isMember</code> (<code>0</code> or <code>1</code>). Members get 10% off the computed fee, and the maximum payable fee is capped at <code>500,000</code> VND. <strong>Done when:</strong> <code>hours = 100, isMember = 0</code> prints <code>500000 VND</code> (not <code>1767000</code>), and <code>hours = 5, isMember = 1</code> prints <code>27900 VND</code>.</li>
<li><strong>Longest overheating streak in <code>q3.c</code>:</strong> Track the longest run of <em>consecutive</em> valid readings with <code>temp &gt;= 75</code> (a noise reading does <em>not</em> break the streak, only a valid reading <code>&lt; 75</code> resets <code>currentStreak = 0</code>). <strong>Done when:</strong> input <code>28 32 76 150 81 40 -999</code> reports <code>Max streak: 2</code> using only scalar variables (no arrays).</li>
<li><strong>Bad-input recovery in <code>q4.c</code>:</strong> If someone types <code>abc</code> instead of a menu number, drain the rest of the bad line before reading the next command using the one-line buffer-flush pattern <code>while ((ch = getchar()) != '&#92;n' &amp;&amp; ch != EOF) { }</code> (<code>getchar()</code> from <code>&lt;stdio.h&gt;</code> reads one character at a time and returns <code>int</code> — not <code>char</code> — so it can hold every character plus the standard end-of-file constant <code>EOF</code>), print <code>INVALID_CHOICE</code>, and keep the menu alive instead of exiting. <strong>Done when:</strong> typing <code>abc</code> followed by <code>1 2</code> then <code>0</code> prints <code>INVALID_CHOICE</code>, borrows 2 kits, and exits cleanly with <code>FINAL_STOCK: 8</code>.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>Every bug you hunted in Task 5 shows up in production systems — just with higher stakes. On <strong>cuongthai.com</strong>, an incident on 18/08/2026 proved the exact same rule as <code>q5.c</code>: <em>a green build does not mean the program behaves right</em> (the Docker image built cleanly with the wrong base Dockerfile, then crashed in a restart loop causing 7 minutes of 502 errors). Similarly, cuongthai.com's AI rate limiter and cost circuit-breakers are literally chained <code>if / else if</code> guards plus flag states running before every request, and every IoT firmware loop (see <a href="/courses/nhung-iot-chuyen-sau">Embedded &amp; IoT</a>) relies on sentinel/flag loops that must never hang. For systematic bug hunting later, see <a href="/courses/debug-co-phuong-phap">Debugging Methodically</a>.</p>
<p><strong>Three common fresher / OJT interview questions on Chapter 4:</strong></p>
<ul>
<li><strong>Q1: What is the difference between <code>while</code> and <code>do-while</code>? Give a real example where choosing the wrong one causes a bug.</strong><br><em>Sample answer:</em> <code>while</code> checks the condition before the first iteration (0 or more runs); <code>do-while</code> checks after (1 or more runs). Using <code>do-while</code> to process a sensor stream when the very first value is already the sentinel <code>-999</code> would wrongly process <code>-999</code> if you do not guard it, whereas a menu or password retry needs <code>do-while</code> so it prompts at least once.</li>
<li><strong>Q2: Why does <code>if (x = 0)</code> compile in C, and how do teams prevent this bug?</strong><br><em>Sample answer:</em> In C, an assignment is an expression whose value is the assigned value, and any non-zero integer is true while 0 is false. So <code>if (x = 0)</code> silently overwrites <code>x</code> to <code>0</code> and always takes the <code>else</code> branch. Teams prevent it by compiling with <code>-Wall -Wextra</code> (which triggers <code>-Wparentheses</code>) and treating warnings as errors in CI.</li>
<li><strong>Q3: Why can't you <code>switch</code> on a <code>double</code> or a string in C, and what happens if you forget <code>break</code>?</strong><br><em>Sample answer:</em> <code>switch</code> only accepts integral types (<code>int</code>, <code>char</code>, <code>enum</code>) because floating-point equality is imprecise and compilers lower <code>switch</code> to integer comparisons or jump tables. Forgetting <code>break</code> causes fall-through: execution keeps running straight into the next <code>case</code> labels until it hits a <code>break</code> or the closing brace.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Structured programming</span><span class="v">Building every program strictly from sequence, selection, and iteration blocks, each with one entry point and one exit point.</span></div>
<div class="kv"><span class="k">Fall-through</span><span class="v">In a <code>switch</code>, execution continuing from one <code>case</code> into the next when <code>break;</code> is omitted (bug by accident, useful only when stacking empty labels).</span></div>
<div class="kv"><span class="k">Dangling else</span><span class="v">Ambiguity in nested <code>if</code> statements without braces; C always binds <code>else</code> to the nearest unmatched <code>if</code> regardless of indentation.</span></div>
<div class="kv"><span class="k">Sentinel value</span><span class="v">A special end-of-input marker (such as <code>-999</code>) that tells a variable loop when to stop and must not be mixed into calculations.</span></div>
<div class="kv"><span class="k">Flag variable (flagging)</span><span class="v">A 0/1 status variable (like <code>hasOverheat</code> or <code>stop</code>) that records an event so a loop exits cleanly through its condition instead of <code>break</code>.</span></div>
<div class="kv"><span class="k">Trace table (walkthrough)</span><span class="v">A row-by-row paper record of variable changes, branch decisions, and printed output used to verify logic by hand.</span></div>
<div class="kv"><span class="k">Off-by-one error</span><span class="v">A classic loop boundary bug (like <code>i &lt; n</code> instead of <code>i &lt;= n</code>) that runs one time too few or too many.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Progressive ranges belong in an ordered <code>if / else if / else</code> ladder; discrete integer or <code>char</code> commands belong in <code>switch</code> with explicit <code>break;</code> and <code>default:</code>.</li>
<li>Pick <code>for</code> for known counts, <code>while</code> for 0-or-more sentinel streams, and <code>do-while</code> for 1-or-more menus; use flag variables to preserve one-entry, one-exit control flow.</li>
<li>Under PE machine grading, exact formatting matters: no stray prompts, no trailing spaces on grid rows, and always verify against a diff-based grader like <code>cham.sh</code>.</li>
<li>Always compile with <code>-std=c11 -Wall -Wextra</code> so the compiler flags classic mistakes automatically (on Apple clang this catches <code>-Wdangling-else</code>, <code>-Wparentheses</code>, and <code>-Wempty-body</code>; on GCC/Dev-C++ wording differs and a stray <code>;</code> after <code>for</code> may not trigger a warning), then use a trace table and careful code reading to catch whatever warnings miss (stray <code>;</code>, off-by-one errors, integer division).</li>
<li>Next steps: complete <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-workshop1">Workshop 1</a>, take <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-quiz">Quiz 4</a>, or practise extra C drills directly in the browser on <a href="/code-lab/c?ref=%2Fcourses%2Fprogramming-fundamentals%2Flearn&amp;reflabel=PRF192%20%E2%80%94%20C%C6%A1%20s%E1%BB%9F%20l%E1%BA%ADp%20tr%C3%ACnh">Code Lab C</a>.</li>
</ul>

<a class="link-card" href="https://en.cppreference.com/w/c" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">cppreference — C Language Reference</span><span class="lc-sub">Authoritative C11 reference for if, switch, for, while, do-while, and operator precedence.</span></span>
</a>
<a class="link-card" href="https://gcc.gnu.org/onlinedocs/gcc/Warning-Options.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GCC Manual — Warning Options (-Wall, -Wextra)</span><span class="lc-sub">See exactly which bug classes -Wall and -Wextra catch automatically before you even run your program.</span></span>
</a>
<a class="link-card" href="https://en.cppreference.com/w/c/io/fscanf" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">cppreference — scanf / fscanf specification</span><span class="lc-sub">Explains whitespace handling for %c vs %d and why checking scanf's return value prevents infinite loops.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài Lab thực hành · Cấu trúc điều khiển (Luyện PE)</span>
<h2>Cấu trúc điều khiển dưới máy chấm: tự tay xây, chạy vết và gỡ lỗi 5 công cụ LabFlow bằng C</h2>
<p class="lead">Đọc slide về <code>if</code>, <code>switch</code> và vòng lặp trông rất nhẹ nhàng — cho tới khi bài thi thực hành PE (Practical Exam) 85 phút chấm bằng máy gạch sai bài của bạn chỉ vì thừa một dấu cách cuối dòng hay lệch một đơn vị ở điều kiện vòng lặp. Trong buổi lab thực chiến này, bạn sẽ tự tay viết 4 tiện ích dòng lệnh cho hệ thống LabFlow từ khung khởi đầu, chẩn đoán và sửa 5 lỗi kinh điển trong một tệp hỏng của đồng đội bằng cảnh báo biên dịch cùng bảng vết, rồi tự chấm toàn bộ bằng máy chấm nhỏ ngay trên máy mình.</p>

<h3>🎬 Bối cảnh</h3>
<p>Hai cột mốc thực tế đang chờ ngay trước mắt bạn. Thứ nhất, bài <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-final-exam-pe">PE — Thi thực hành PRF192</a> kéo dài 85 phút, chiếm 30% điểm môn (cột quá trình), kiểm tra CLO2–CLO8 theo dạng máy chấm tự động — đối chiếu từng ký tự đầu ra với đáp án mẫu. Thứ hai, nhóm bạn đang dựng bản nháp công cụ console (cửa sổ dòng lệnh) cho <strong>LabFlow</strong> (dự án đặt phòng lab và mượn thiết bị IoT ở FPTU), cần bộ xử lý luồng điều khiển chắc tay trước khi sang Chương 5 (hàm) và Chương 8 (mảng).</p>
<p>Trước khi gõ dòng mã đầu tiên, hãy đảm bảo bạn đã xem hết các bài nền của Chương 4: <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-0a-slides-cau-truc-re-nhanh">4.0a — Lập trình có cấu trúc, mã giả, lưu đồ &amp; rẽ nhánh</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-0b-slides-vong-lap">4.0b — Vòng lặp, break &amp; biến cờ</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-0c-slides-phong-cach-walkthrough-debug">4.0c — Phong cách lập trình, bảng vết &amp; gỡ lỗi</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-1-re-nhanh">4.1 — Rẽ nhánh: if / else / switch</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-2-vong-lap">4.2 — Vòng lặp: for / while / do-while</a>. Đề lab này hoàn toàn mới, <strong>không</strong> lặp lại <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-workshop1">Workshop 1</a> (bạn vẫn nên làm thêm Workshop 1 để rèn phản xạ). Thời lượng dự kiến: <strong>75–90 phút</strong>.</p>

<div class="callout ok"><p><strong>Liên tưởng đời thường để nhớ trước khi code:</strong> Hãy hình dung <code>if / else if</code> như anh bảo vệ kiểm từng điều kiện từ trên xuống, khớp luật nào là mở ngay cửa đó; <code>switch</code> như bảng nút bấm thang máy (quên <code>break</code> là thang máy mở cửa tầng 3 rồi không chịu dừng, trôi tuột xuống tầng 4, tầng 5); <code>for</code> như hít đất đúng 20 cái (biết trước số lần), <code>while</code> như chạy bộ chừng nào trời chưa mưa (đang mưa sẵn thì không chạy bước nào), còn <code>do-while</code> như máy bán hàng tự động — bắt buộc hiện menu ít nhất 1 lần rồi mới hỏi bạn có chọn tiếp không. Còn <strong>biến cờ (flag variable)</strong> giống tấm biển "ĐÃ TÌM THẤY" đặt ở cửa vòng lặp để bạn đi ra đàng hoàng qua cửa chính thay vì nhảy qua cửa sổ bằng <code>break</code>.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiệm vụ 1 · q1.c</span><span class="lz-t">Tính phí quá hạn bậc thang</span><span class="lz-d">Chuỗi <code>else if</code> luỹ tiến, kiểm biên, tính tiền bằng <code>long</code> và toán tử ba ngôi <code>?:</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2 · q2.c</span><span class="lz-t">Định tuyến mã thiết bị</span><span class="lz-d"><code>switch</code> trên <code>char</code>, xếp chồng <code>case</code> cố ý, <code>default</code> và <code>if</code> lồng trong <code>case</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 3 · q3.c</span><span class="lz-t">Quét log cảm biến IoT</span><span class="lz-d"><code>while</code> với giá trị canh <code>-999</code>, dùng biến cờ thay <code>break</code>/<code>continue</code>, khởi tạo <code>max</code> an toàn.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 4 · q4.c</span><span class="lz-t">Menu kho &amp; bảng lưới phòng</span><span class="lz-d"><code>do-while</code> + <code>switch</code> + vòng <code>for</code> lồng nhau không thừa dấu cách cuối dòng.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 5 · q5.c</span><span class="lz-t">Bắt lỗi &amp; dựng bảng vết</span><span class="lz-d">Đọc cảnh báo <code>-Wall -Wextra</code>, chạy tay bằng bảng vết, sửa trọn 5 lỗi kinh điển Chương 4.</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Làm xong bài lab này, bạn có thể tự tin tick đủ 4 kỹ năng cốt lõi:</p>
<ul>
<li>Tôi tự chuyển được bảng phí luỹ tiến và mã lệnh rời rạc sang chuỗi <code>if / else if</code> và khối <code>switch</code> chính xác, không bị trôi nhánh (fall-through) ngoài ý muốn.</li>
<li>Tôi chọn đúng loại vòng lặp (<code>for</code>, <code>while</code>, <code>do-while</code>) và biết dùng giá trị canh (sentinel) cùng biến cờ (flag) để giữ quy tắc một lối vào – một lối ra của lập trình có cấu trúc.</li>
<li>Tôi định dạng được đầu ra khớp từng ký tự với đặc tả kiểu đề PE chấm máy (không thừa dấu cách cuối dòng, đúng số chữ số thập phân <code>%.2f</code>, đúng ký tự xuống dòng).</li>
<li>Tôi đọc hiểu được cảnh báo trình biên dịch khi bật <code>-Wall -Wextra</code> (như <code>-Wdangling-else</code>, <code>-Wparentheses</code> và <code>-Wempty-body</code> ghi nhận trên Apple clang) và tự kẻ bảng vết (trace table) để bắt các lỗi mà cảnh báo có thể bỏ qua (như dấu <code>;</code> sau <code>for</code> trên một số trình biên dịch, lỗi lệch một đơn vị và lỗi chia số nguyên).</li>
</ul>
<div class="callout ok"><p><strong>Đạt khi (toàn bộ lab):</strong></p><ul>
<li>Cả 5 tệp <code>q1.c</code> đến <code>q5.c</code> biên dịch sạch với cờ <code>-std=c11 -Wall -Wextra</code> (<strong>0 lỗi, 0 cảnh báo</strong>) và đã sửa đủ 5 lỗi trong <code>q5.c</code>.</li>
<li>Chạy <code>bash cham.sh</code> báo <code>KET QUA: 15/15 test DAT</code>.</li>
<li>Không vòng lặp nào dùng <code>goto</code>, <code>continue</code> hay <code>break</code> ngoài <code>switch</code>, và bạn đã tự điền bảng vết cho Nhiệm vụ 3 và Nhiệm vụ 5.</li>
</ul></div>

<h3>🧰 Chuẩn bị</h3>
<p>Bạn cần một trình biên dịch C chuẩn C11 (Windows dùng Dev-C++ / MinGW-w64 hoặc VS Code + MinGW-w64; macOS dùng <code>gcc</code>/<code>clang</code> qua Command Line Tools; Linux dùng GCC). Nếu chưa cài, hãy xem trước <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-0-5-cai-dat-moi-truong">Bài 0.5 — Cài đặt &amp; sử dụng Dev-C++ / VS Code</a> và kiểm tra bằng lệnh <code>gcc --version</code>.</p>
<p class="note-ct">Toàn bộ mã lời giải, cảnh báo biên dịch và kết quả trong bài đã được biên dịch và chạy thật trên máy soạn (macOS arm64, Apple clang 21.0.0 — trên máy này lệnh <code>gcc</code> trỏ tới clang). Trên GCC/MinGW (Dev-C++ trên Windows) hoặc GCC trên Linux, câu chữ cảnh báo sẽ khác và <strong>có thể KHÔNG có cảnh báo cho dấu <code>;</code> lạc sau <code>for (...);</code></strong> — nếu không thấy cảnh báo đó, hãy bắt lỗi bằng bảng vết và đọc kỹ mã nguồn. Lưu ý thêm: khi chạy lệnh chuyển hướng đầu vào (<code>./q1 &lt; tests/q1-1.in</code>), chữ trong tệp đầu vào sẽ <em>không</em> hiện lên màn hình; còn khi bạn tự gõ tay ở terminal thì màn hình sẽ hiện cả phần bạn gõ.</p>
<p><strong>Bước 1 — Dựng trọn bộ khởi đầu trực tiếp trên terminal</strong> (Terminal của macOS/Linux, hoặc <strong>Git Bash</strong> trên Windows). Chép và chạy duy nhất khối lệnh dưới đây — lệnh sẽ tự tạo thư mục <code>khoi-dau/</code> chứa đủ 5 tệp khởi đầu (<code>q1.c</code>–<code>q5.c</code>), máy chấm nhỏ <code>cham.sh</code> và toàn bộ 15 cặp test (<code>tests/q1-1.in</code>..<code>q5-3.ans</code>):</p>
<pre><code class="language-bash">mkdir -p khoi-dau/tests &amp;&amp; cd khoi-dau
cat &gt; cham.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
# May cham nho kieu PE cho Lab chuong 4 (chay tren macOS / Linux / Git Bash Windows)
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
        echo "  [LOI BIEN DICH]"
        cat "$WARN_FILE"
        rm -f "$WARN_FILE"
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
            echo "  [TREO] $name (vuot 5 giay - kha nang vong lap vo han)"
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
 * Lab chuong 4 - Nhiem vu 1 (q1.c): Tinh phi qua han luy tien LabFlow
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q1 q1.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    long hours;
    long fee = 0;

    if (scanf("%ld", &amp;hours) != 1) {
        return 1;
    }

    /*
     * TODO:
     * 1. Neu hours &lt; 0 -&gt; in "INVALID&#92;n"
     * 2. Neu hours == 0 -&gt; in "Fee: 0 VND (On time)&#92;n"
     * 3. Neu hours &gt; 0 -&gt; tinh phi luy tien theo 4 bac:
     *    - Gio 1..3  : 5000 VND/gio
     *    - Gio 4..8  : 8000 VND/gio
     *    - Gio 9..24 : 12000 VND/gio
     *    - Tu gio 25 : 20000 VND/gio
     *    Dung toan tu ba ngoi (?:) chon nhan:
     *    fee &gt;= 100000 -&gt; "Warning", nguoc lai -&gt; "Normal"
     *    In: "Fee: %ld VND (%s)&#92;n"
     */

    (void)fee;
    return 0;
}
EOF
cat &gt; q2.c &lt;&lt;'EOF'
/*
 * Lab chuong 4 - Nhiem vu 2 (q2.c): Bo dinh tuyen ma thiet bi bang switch
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q2 q2.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    char code;
    int qty;

    /* Chu y dau cach truoc %c de bo qua khoang trang/xuong dong thua */
    if (scanf(" %c %d", &amp;code, &amp;qty) != 2) {
        return 1;
    }

    /*
     * TODO: Dung switch(code) de xu ly (khong phan biet hoa/thuong bang
     * cach xep chong case):
     * - 's' / 'S': nhom SENSOR, coc 50000/cai, toi da 10
     * - 'b' / 'B': nhom BOARD,  coc 150000/cai, toi da 5
     * - 'p' / 'P': nhom POWER,  coc 100000/cai, toi da 4
     * - default  : in "UNKNOWN_CODE&#92;n"
     *
     * Trong moi nhom hop le:
     * - Neu qty &lt;= 0 || qty &gt; limit -&gt; in "INVALID_QTY&#92;n"
     * - Nguoc lai -&gt; in "GROUP: %s | QTY: %d | DEPOSIT: %ld VND&#92;n"
     */

    (void)code;
    (void)qty;
    return 0;
}
EOF
cat &gt; q3.c &lt;&lt;'EOF'
/*
 * Lab chuong 4 - Nhiem vu 3 (q3.c): Quet log nhiet do voi sentinel &amp; bien co
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q3 q3.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int temp;
    int validCount = 0;
    int noiseCount = 0;
    long totalTemp = 0;
    int maxTemp = 0;
    int hasOverheat = 0;
    int firstOverheatPos = -1;
    int firstOverheatVal = 0;
    int stop = 0;

    /*
     * TODO:
     * Doc lan luot cac so nguyen temp. Kiem tra (scanf != 1 || temp == -999)
     * TRUOC khi kiem tra mien hop le [-40, 120] de -999 khong bi dem la nhieu.
     * Khong dung break/continue; dung bien co stop.
     * - Neu temp trong [-40, 120]: hop le
     *   + tang validCount, cong totalTemp
     *   + cap nhat maxTemp (luu y mau hop le DAU TIEN!)
     *   + neu temp &gt;= 75 va !hasOverheat: bat co, luu vi tri dem tu 1 trong
     *     CAC MAU HOP LE (khong tinh mau nhieu) va gia tri temp
     * - Nguoc lai: tang noiseCount
     *
     * In ket qua:
     * - Neu validCount == 0: in "NO_VALID_DATA&#92;n"
     * - Nguoc lai in 3 dong:
     *   Valid: &lt;validCount&gt; | Noise: &lt;noiseCount&gt;
     *   Avg: &lt;trung binh %.2f&gt; | Max: &lt;maxTemp&gt;
     *   First overheat: #&lt;pos&gt; (&lt;val&gt; C)   [hoac: First overheat: NONE]
     */

    (void)temp;
    (void)validCount;
    (void)noiseCount;
    (void)totalTemp;
    (void)maxTemp;
    (void)hasOverheat;
    (void)firstOverheatPos;
    (void)firstOverheatVal;
    (void)stop;
    return 0;
}
EOF
cat &gt; q4.c &lt;&lt;'EOF'
/*
 * Lab chuong 4 - Nhiem vu 4 (q4.c): Menu kho thiet bi + bang luoi phong lab
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q4 q4.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int stock = 10;
    int choice = -1;

    /*
     * TODO: Dung vong lap do ... while (choice != 0):
     * Doc choice (neu scanf("%d", &amp;choice) != 1 thi dat choice = 0 va dung).
     * Luu y: neu doc qty (case 1/2) hoac rows/cols (case 3) that bai, dat
     * choice = 0 va thoat im lang vong lap (khong in dong EXIT).
     * Dung switch(choice):
     * - case 1: doc qty; neu qty &lt;= 0 -&gt; "INVALID_QTY&#92;n";
     *           else if qty &gt; stock -&gt; "NOT_ENOUGH (stock: %d)&#92;n";
     *           else -&gt; tru stock, in "BORROWED %d | STOCK: %d&#92;n"
     * - case 2: doc qty; neu qty &lt;= 0 -&gt; "INVALID_QTY&#92;n";
     *           else -&gt; cong stock, in "RETURNED %d | STOCK: %d&#92;n"
     * - case 3: doc rows, cols; neu rows &lt; 1 || rows &gt; 5 || cols &lt; 1 || cols &gt; 5
     *           -&gt; "INVALID_SIZE&#92;n";
     *           else -&gt; dung 2 vong for long nhau in luoi R&lt;i&gt;C&lt;j&gt;
     *           (KHONG thua dau cach cuoi dong!)
     * - case 0: in "EXIT | FINAL_STOCK: %d&#92;n"
     * - default: in "INVALID_CHOICE&#92;n"
     */

    (void)stock;
    (void)choice;
    return 0;
}
EOF
cat &gt; q5.c &lt;&lt;'EOF'
/*
 * Lab chuong 4 - Nhiem vu 5 (q5.c): BAT LOI &amp; SUA SU CO
 * Ma nay CO Y chua 5 loi kinh dien cua Chuong 4 (bat -Wall -Wextra de xem canh bao;
 * tren GCC/Dev-C++ co the khong bao dau ';' sau for - tim them bang bang vet).
 *
 * Yeu cau DUNG cua de:
 *   Nhap n (neu n &lt;= 0 in "INVALID_N&#92;n" va dung).
 *   Sau do nhap n so nguyen mins (so phut cua moi luot muon).
 *   - mins &gt; 0: luot hop le -&gt; tang count, cong total += mins;
 *               neu mins &gt;= 60 thi tang longCount.
 *   - mins &lt;= 0: luot khong hop le -&gt; tang skipped.
 *   In dung 4 dong:
 *     Valid sessions: &lt;count&gt;
 *     Skipped: &lt;skipped&gt;
 *     Long sessions (&gt;= 60m): &lt;longCount&gt;
 *     Average minutes: &lt;avg %.2f&gt;   (neu count == 0 thi in 0.00)
 */
#include &lt;stdio.h&gt;

int main(void) {
    int n, i, mins;
    int count = 0;
    int skipped = 0;
    int longCount = 0;
    int total = 0;

    if (scanf("%d", &amp;n) != 1 || n &lt;= 0) {
        printf("INVALID_N&#92;n");
        return 0;
    }

    for (i = 1; i &lt; n; i++); {
        scanf("%d", &amp;mins);
        if (mins &gt; 0)
            if (mins &gt;= 60)
                longCount++;
        else
            skipped++;
        if (mins &gt; 0) {
            count++;
            total += mins;
        }
    }

    printf("Valid sessions: %d&#92;n", count);
    printf("Skipped: %d&#92;n", skipped);
    printf("Long sessions (&gt;= 60m): %d&#92;n", longCount);

    if (count = 1) {
        double avg = (double)(total / count);
        printf("Average minutes: %.2f&#92;n", avg);
    } else {
        printf("Average minutes: 0.00&#92;n");
    }

    return 0;
}
EOF
cat &gt; tests/q1-1.in &lt;&lt;'EOF'
5
EOF
cat &gt; tests/q1-1.ans &lt;&lt;'EOF'
Fee: 31000 VND (Normal)
EOF
cat &gt; tests/q1-2.in &lt;&lt;'EOF'
26
EOF
cat &gt; tests/q1-2.ans &lt;&lt;'EOF'
Fee: 287000 VND (Warning)
EOF
cat &gt; tests/q1-3.in &lt;&lt;'EOF'
0
EOF
cat &gt; tests/q1-3.ans &lt;&lt;'EOF'
Fee: 0 VND (On time)
EOF
cat &gt; tests/q1-4.in &lt;&lt;'EOF'
-4
EOF
cat &gt; tests/q1-4.ans &lt;&lt;'EOF'
INVALID
EOF
cat &gt; tests/q2-1.in &lt;&lt;'EOF'
s 4
EOF
cat &gt; tests/q2-1.ans &lt;&lt;'EOF'
GROUP: SENSOR | QTY: 4 | DEPOSIT: 200000 VND
EOF
cat &gt; tests/q2-2.in &lt;&lt;'EOF'
B 6
EOF
cat &gt; tests/q2-2.ans &lt;&lt;'EOF'
INVALID_QTY
EOF
cat &gt; tests/q2-3.in &lt;&lt;'EOF'
x 2
EOF
cat &gt; tests/q2-3.ans &lt;&lt;'EOF'
UNKNOWN_CODE
EOF
cat &gt; tests/q3-1.in &lt;&lt;'EOF'
28 32 76 150 81 40 -999
EOF
cat &gt; tests/q3-1.ans &lt;&lt;'EOF'
Valid: 5 | Noise: 1
Avg: 51.40 | Max: 81
First overheat: #3 (76 C)
EOF
cat &gt; tests/q3-2.in &lt;&lt;'EOF'
-10 -5 -2 -999
EOF
cat &gt; tests/q3-2.ans &lt;&lt;'EOF'
Valid: 3 | Noise: 0
Avg: -5.67 | Max: -2
First overheat: NONE
EOF
cat &gt; tests/q3-3.in &lt;&lt;'EOF'
200 -50 -999
EOF
cat &gt; tests/q3-3.ans &lt;&lt;'EOF'
NO_VALID_DATA
EOF
cat &gt; tests/q4-1.in &lt;&lt;'EOF'
1 4
1 8
2 2
9
0
EOF
cat &gt; tests/q4-1.ans &lt;&lt;'EOF'
BORROWED 4 | STOCK: 6
NOT_ENOUGH (stock: 6)
RETURNED 2 | STOCK: 8
INVALID_CHOICE
EXIT | FINAL_STOCK: 8
EOF
cat &gt; tests/q4-2.in &lt;&lt;'EOF'
3 2 3
3 0 4
0
EOF
cat &gt; tests/q4-2.ans &lt;&lt;'EOF'
R1C1 R1C2 R1C3
R2C1 R2C2 R2C3
INVALID_SIZE
EXIT | FINAL_STOCK: 10
EOF
cat &gt; tests/q5-1.in &lt;&lt;'EOF'
3
45 90 0
EOF
cat &gt; tests/q5-1.ans &lt;&lt;'EOF'
Valid sessions: 2
Skipped: 1
Long sessions (&gt;= 60m): 1
Average minutes: 67.50
EOF
cat &gt; tests/q5-2.in &lt;&lt;'EOF'
2
0 -15
EOF
cat &gt; tests/q5-2.ans &lt;&lt;'EOF'
Valid sessions: 0
Skipped: 2
Long sessions (&gt;= 60m): 0
Average minutes: 0.00
EOF
cat &gt; tests/q5-3.in &lt;&lt;'EOF'
0
EOF
cat &gt; tests/q5-3.ans &lt;&lt;'EOF'
INVALID_N
EOF
chmod +x cham.sh</code></pre>
<p><strong>Windows không có Git Bash (Dev-C++ / Notepad):</strong> Tự tạo thư mục <code>khoi-dau</code> và thư mục con <code>tests</code> bên trong, rồi mở Dev-C++ hoặc Notepad chép từng đoạn nằm giữa <code>cat &gt; tên-tệp &lt;&lt;'EOF'</code> và <code>EOF</code> ở trên lưu vào đúng tên tệp tương ứng (lưu tệp C đúng đuôi <code>.c</code>, tránh <code>.cpp</code> hay <code>.c.txt</code>, và đặt các tệp <code>.in</code>/<code>.ans</code> vào <code>tests/</code>). Biên dịch từng bài trong Dev-C++ (bật cờ <code>-std=c11 -Wall -Wextra</code> trong <em>Tools → Compiler Options</em>) hoặc Command Prompt, sau đó chấm tay: trên Command Prompt chạy <code>q1.exe &lt; tests&#92;q1-1.in &gt; my.out</code> rồi đối chiếu bằng <code>fc my.out tests&#92;q1-1.ans</code> (hoặc tự gõ dữ liệu từ <code>.in</code> và so từng ký tự màn hình với tệp <code>.ans</code>).</p>
<p><strong>Bước 2 — Kiểm tra cây thư mục khởi đầu <code>khoi-dau/</code>:</strong></p>
<pre><code class="language-text">khoi-dau/
├── cham.sh          # máy chấm nhỏ kiểu PE (biên dịch, chạy test, so diff)
├── q1.c             # khung khởi đầu có TODO (Nhiệm vụ 1)
├── q2.c             # khung khởi đầu có TODO (Nhiệm vụ 2)
├── q3.c             # khung khởi đầu có TODO (Nhiệm vụ 3)
├── q4.c             # khung khởi đầu có TODO (Nhiệm vụ 4)
├── q5.c             # tệp cố ý chứa 5 lỗi để bạn sửa (Nhiệm vụ 5)
└── tests/
    ├── q1-1.in  q1-1.ans  ...  q1-4.in  q1-4.ans
    ├── q2-1.in  q2-1.ans  ...  q2-3.in  q2-3.ans
    ├── q3-1.in  q3-1.ans  ...  q3-3.in  q3-3.ans
    ├── q4-1.in  q4-1.ans  q4-2.in  q4-2.ans
    └── q5-1.in  q5-1.ans  ...  q5-3.in  q5-3.ans</code></pre>

<p><strong>Bước 3 — Kiểm tra trình biên dịch và chạy thử bộ khởi đầu trước khi sửa</strong> (nếu mở lại cửa sổ terminal mới, nhớ chạy <code>cd khoi-dau</code> trước; các khung <code>q1.c</code>–<code>q4.c</code> đã biên dịch sạch và báo <code>[SAI]</code> cho tới khi bạn điền phần <code>TODO</code>):</p>
<pre><code class="language-bash">gcc --version
bash cham.sh q1 q2 q3 q4</code></pre>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">for</span><span class="lz-v">Dùng khi biết trước số lần lặp (như lưới <code>rows</code> × <code>cols</code> ở Nhiệm vụ 4, hay đọc đúng <code>n</code> lượt ở Nhiệm vụ 5). Khởi tạo, điều kiện và bước nhảy nằm gọn trên một dòng.</span></div>
<div class="lz-layer"><span class="lz-k">while</span><span class="lz-v">Dùng khi số lượt chưa biết trước, có thể lặp 0 lần hoặc dừng theo giá trị canh/biến cờ (như luồng cảm biến kết thúc bằng <code>-999</code> ở Nhiệm vụ 3). Kiểm tra điều kiện trước khi vào thân.</span></div>
<div class="lz-layer"><span class="lz-k">do-while</span><span class="lz-v">Dùng khi thân lặp BẮT BUỘC chạy ít nhất 1 lần (như menu kho LabFlow ở Nhiệm vụ 4). Kiểm tra ở cuối và bắt buộc có dấu chấm phẩy <code>;</code> sau ngoặc đóng.</span></div>
</div>

<h3>🛠 Các nhiệm vụ</h3>
<p><strong>Quy ước nhập/xuất kiểu PE máy chấm:</strong> Giống các đề thi chấm tự động, bạn <strong>không</strong> in thêm lời nhắc như <code>"Nhap so gio: "</code> trong <code>q1.c</code>–<code>q5.c</code>. Chỉ in <em>đúng</em> các dòng theo đặc tả để lệnh <code>diff</code> khớp từng byte. (Khi làm ứng dụng cho người dùng gõ tay sau này bạn mới thêm lời nhắc.)</p>

<h4>Nhiệm vụ 1 — Tính phí quá hạn luỹ tiến thiết bị LabFlow (<code>q1.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Luyện mẫu chuỗi <code>else if</code> tính giá bậc thang luỹ tiến, kiểm tra giá trị biên, dùng kiểu <code>long</code> cho tiền để tránh tràn số nguyên, và dùng toán tử ba ngôi (ternary operator) <code>?:</code> đã học ở <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-0a-slides-cau-truc-re-nhanh">4.0a (slide 16–20)</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-1-re-nhanh">4.1</a>.</p>
<p><strong>Đặc tả:</strong> Nhập 1 số nguyên <code>hours</code> (<code>long</code>) là số giờ sinh viên trả trễ bộ kit IoT của LabFlow:</p>
<ul>
<li>Nếu <code>hours &lt; 0</code>: in <code>INVALID</code>.</li>
<li>Nếu <code>hours == 0</code>: in <code>Fee: 0 VND (On time)</code>.</li>
<li>Nếu <code>hours &gt; 0</code>: tính phí theo 4 bậc <strong>luỹ tiến</strong>:
  <ul>
  <li>Giờ thứ 1–3: <code>5.000</code> VND/giờ (đủ bậc = <code>15.000</code>)</li>
  <li>Giờ thứ 4–8 (5 giờ): <code>8.000</code> VND/giờ (tổng dồn tới giờ 8 = <code>55.000</code>)</li>
  <li>Giờ thứ 9–24 (16 giờ): <code>12.000</code> VND/giờ (tổng dồn tới giờ 24 = <code>247.000</code>)</li>
  <li>Từ giờ thứ 25 trở đi: <code>20.000</code> VND/giờ</li>
  </ul>
  Dùng toán tử ba ngôi <code>(fee &gt;= 100000L) ? "Warning" : "Normal"</code> để chọn nhãn và in đúng dòng <code>Fee: &lt;fee&gt; VND (&lt;nhãn&gt;)</code>.
</li>
</ul>
<p>Dữ liệu vào mẫu (<code>tests/q1-1.in</code> và <code>tests/q1-2.in</code>):</p>
<pre><code class="language-text"># tests/q1-1.in
5
# tests/q1-2.in
26</code></pre>
<p>Biên dịch và chấm riêng Nhiệm vụ 1:</p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q1 q1.c
./q1 &lt; tests/q1-1.in
./q1 &lt; tests/q1-2.in
bash cham.sh q1</code></pre>
<p>Output mong đợi ứng với <code>q1-1.in</code>, <code>q1-2.in</code>, <code>q1-3.in</code> (<code>0</code>) và <code>q1-4.in</code> (<code>-4</code>):</p>
<div class="out">Fee: 31000 VND (Normal)
Fee: 287000 VND (Warning)
Fee: 0 VND (On time)
INVALID</div>
<p><strong>Bảng tự thử các ca biên</strong> (máy chấm chỉ chạy 4 tệp test, bạn hãy chạy <code>./q1</code> và gõ tay 6 mốc chuyển bậc dưới đây để chắc chắn không lệch biên):</p>
<table>
<thead><tr><th>Đầu vào (<code>hours</code>)</th><th>Output mong đợi</th><th>Ca biên đang kiểm</th></tr></thead>
<tbody>
<tr><td><code>3</code></td><td><code>Fee: 15000 VND (Normal)</code></td><td>Mốc cuối Bậc 1</td></tr>
<tr><td><code>8</code></td><td><code>Fee: 55000 VND (Normal)</code></td><td>Mốc cuối Bậc 2</td></tr>
<tr><td><code>11</code></td><td><code>Fee: 91000 VND (Normal)</code></td><td>Ngay dưới ngưỡng <code>100000</code></td></tr>
<tr><td><code>12</code></td><td><code>Fee: 103000 VND (Warning)</code></td><td>Giờ đầu tiên chuyển sang <code>Warning</code></td></tr>
<tr><td><code>24</code></td><td><code>Fee: 247000 VND (Warning)</code></td><td>Mốc cuối Bậc 3</td></tr>
<tr><td><code>25</code></td><td><code>Fee: 267000 VND (Warning)</code></td><td>Giờ đầu tiên của Bậc 4 (<code>+20000</code>)</td></tr>
</tbody>
</table>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q1</code> báo đạt <code>4/4</code> test (<code>q1-1</code> đến <code>q1-4</code>), tự thử khớp đủ 6 ca biên trên và không có cảnh báo biên dịch nào.</p>

<h4>Nhiệm vụ 2 — Bộ định tuyến mã thiết bị bằng <code>switch</code> (<code>q2.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Luyện chọn theo giá trị rời rạc bằng <code>switch</code> trên kiểu <code>char</code>, xếp chồng <code>case</code> để gom chữ thường/chữ hoa mà chưa cần thư viện <code>&lt;ctype.h&gt;</code> (sẽ học ở <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-2-math-ctype">Chương 7</a>), xử lý <code>default</code>, lồng <code>if</code> trong <code>case</code>, và bẫy dấu cách trước <code>%c</code> trong <code>scanf(" %c %d", ...)</code> từ <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-0a-slides-cau-truc-re-nhanh">4.0a (slide 21–23)</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-1-re-nhanh">4.1</a>.</p>
<p><strong>Đặc tả:</strong> Đọc 1 ký tự mã nhóm <code>char code</code> và 1 số nguyên <code>int qty</code> bằng <code>scanf(" %c %d", &amp;code, &amp;qty)</code>:</p>
<ul>
<li><code>'s'</code> hoặc <code>'S'</code> → nhóm <code>SENSOR</code>, đặt cọc <code>50.000</code> VND/cái, mượn tối đa <code>10</code> cái.</li>
<li><code>'b'</code> hoặc <code>'B'</code> → nhóm <code>BOARD</code>, đặt cọc <code>150.000</code> VND/cái, mượn tối đa <code>5</code> cái.</li>
<li><code>'p'</code> hoặc <code>'P'</code> → nhóm <code>POWER</code>, đặt cọc <code>100.000</code> VND/cái, mượn tối đa <code>4</code> cái.</li>
<li>Mọi ký tự khác (<code>default</code>) → in <code>UNKNOWN_CODE</code>.</li>
<li>Với mã hợp lệ, nếu <code>qty &lt;= 0 || qty &gt; limit</code> → in <code>INVALID_QTY</code>; ngược lại in <code>GROUP: &lt;nhóm&gt; | QTY: &lt;qty&gt; | DEPOSIT: &lt;tổng cọc&gt; VND</code> (dùng <code>long</code> cho tiền cọc).</li>
</ul>
<p>Dữ liệu vào mẫu (<code>tests/q2-1.in</code>, <code>tests/q2-2.in</code>, <code>tests/q2-3.in</code>):</p>
<pre><code class="language-text"># q2-1.in
s 4
# q2-2.in
B 6
# q2-3.in
x 2</code></pre>
<p>Output mong đợi:</p>
<div class="out">GROUP: SENSOR | QTY: 4 | DEPOSIT: 200000 VND
INVALID_QTY
UNKNOWN_CODE</div>
<p><strong>Bảng tự thử các ca biên</strong> (<code>cham.sh q2</code> chỉ kiểm 3 tệp test — bạn hãy chạy <code>./q2</code> và gõ tay thêm 6 ca biên sau để kiểm kỹ <code>qty == 0</code>, <code>qty == limit + 1</code> và nhánh <code>p</code>/<code>P</code>):</p>
<table>
<thead><tr><th>Đầu vào (<code>code qty</code>)</th><th>Output mong đợi</th><th>Ca biên đang kiểm</th></tr></thead>
<tbody>
<tr><td><code>s 0</code></td><td><code>INVALID_QTY</code></td><td>Biên dưới <code>qty == 0</code></td></tr>
<tr><td><code>s 10</code></td><td><code>GROUP: SENSOR | QTY: 10 | DEPOSIT: 500000 VND</code></td><td>Đúng trần của <code>SENSOR</code></td></tr>
<tr><td><code>s 11</code></td><td><code>INVALID_QTY</code></td><td><code>qty == limit + 1</code> của <code>SENSOR</code></td></tr>
<tr><td><code>p 4</code></td><td><code>GROUP: POWER | QTY: 4 | DEPOSIT: 400000 VND</code></td><td>Chữ thường <code>'p'</code> đúng trần</td></tr>
<tr><td><code>P 4</code></td><td><code>GROUP: POWER | QTY: 4 | DEPOSIT: 400000 VND</code></td><td>Chữ hoa <code>'P'</code> xếp chồng <code>case</code></td></tr>
<tr><td><code>p 5</code></td><td><code>INVALID_QTY</code></td><td><code>qty == limit + 1</code> của <code>POWER</code></td></tr>
</tbody>
</table>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q2</code> báo đạt <code>3/3</code> test, tự thử khớp đủ 6 ca biên trên với 0 cảnh báo, và mọi nhánh <code>case</code> có thân đều kết thúc bằng <code>break;</code>.</p>

<h4>Nhiệm vụ 3 — Quét log nhiệt độ cảm biến bằng giá trị canh &amp; biến cờ (<code>q3.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Luyện vòng lặp biến thiên với <strong>giá trị canh (sentinel value)</strong>, thay <code>break</code> và <code>continue</code> bằng <strong>biến cờ (flag variable)</strong> và <code>if</code> để giữ đúng nguyên tắc một lối vào – một lối ra, đồng thời khởi tạo giá trị lớn nhất từ mẫu hợp lệ đầu tiên (không bao giờ gán <code>0</code>!) theo <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-0b-slides-vong-lap">4.0b (slide 25–26, 33, 36–40)</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-2-vong-lap">4.2</a>.</p>
<p><strong>Đặc tả:</strong> Cảm biến phòng máy chủ của LabFlow gửi dãy số nguyên nhiệt độ (độ C), kết thúc khi gặp giá trị canh <code>-999</code> (chỉ báo dừng, <em>không</em> tính vào thống kê):</p>
<ul>
<li><strong>Thứ tự kiểm tra bắt buộc:</strong> Dừng vòng lặp bằng biến cờ <code>int stop = 0;</code> khi <code>scanf("%d", &amp;temp) != 1 || temp == -999</code> (không dùng <code>break</code>). Bạn <strong>phải</strong> kiểm tra <code>temp == -999</code> <em>trước</em> khi kiểm miền hợp lệ <code>[-40, 120]</code> — vì <code>-999</code> cũng nằm ngoài <code>[-40, 120]</code>, nếu kiểm miền hợp lệ trước thì giá trị canh sẽ bị đếm nhầm thành nhiễu!</li>
<li><strong>Miền hợp lệ và nhiễu:</strong> Miền hợp lệ là <code>-40 &lt;= temp &lt;= 120</code>. Mọi giá trị ngoài miền (khác <code>-999</code>) là nhiễu cảm biến: tăng <code>noiseCount</code> và bỏ qua bằng <code>if / else</code> (không dùng <code>continue</code>).</li>
<li><strong>Thống kê &amp; vị trí đếm từ 1 chỉ tính các mẫu hợp lệ:</strong> Trong các mẫu hợp lệ, đếm <code>validCount</code>, cộng dồn <code>totalTemp</code>, tìm lớn nhất <code>maxTemp</code> (phải đúng cả khi mọi mẫu đều là số âm!), và ghi nhận lần quá nhiệt <strong>đầu tiên</strong> (<code>temp &gt;= 75</code>) bằng biến cờ <code>int hasOverheat = 0;</code>. Lưu <strong>vị trí đếm từ 1 chỉ trong các mẫu hợp lệ</strong> (<code>firstOverheatPos = validCount</code>, <em>không</em> tính mẫu nhiễu) và giá trị (<code>firstOverheatVal</code>), không ghi đè ở các mẫu quá nhiệt về sau.
  <br><em>Ví dụ minh hoạ trên <code>28 32 76 150 81 40 -999</code>:</em> <code>28</code> → mẫu hợp lệ <code>#1</code>, <code>32</code> → <code>#2</code>, <code>76</code> → <code>#3</code> (quá nhiệt đầu tiên ⇒ <code>#3 (76 C)</code>), <code>150</code> → nhiễu (ngoài <code>[-40, 120]</code> nên <strong>không</strong> được đánh số và không tăng <code>validCount</code>), <code>81</code> → mẫu hợp lệ <code>#4</code> (không phải <code>#5</code>, và cũng không ghi đè <code>firstOverheat</code> vì cờ đã bật), <code>40</code> → <code>#5</code>, <code>-999</code> → dừng. Kể cả nếu mẫu nhiễu <code>150</code> xuất hiện <em>trước</em> <code>76</code> (ví dụ <code>28 150 32 76 ...</code>), <code>150</code> vẫn không được đếm vào vị trí nên <code>76</code> vẫn là <code>#3 (76 C)</code> chứ không phải <code>#4</code>.</li>
<li>Nếu <code>validCount == 0</code>, in <code>NO_VALID_DATA</code>. Ngược lại in đúng 3 dòng:
  <code>Valid: &lt;validCount&gt; | Noise: &lt;noiseCount&gt;</code>,
  <code>Avg: &lt;trung bình %.2f&gt; | Max: &lt;maxTemp&gt;</code>, và
  <code>First overheat: #&lt;pos&gt; (&lt;val&gt; C)</code> (hoặc <code>First overheat: NONE</code> nếu <code>!hasOverheat</code>).</li>
</ul>
<p><strong>Bước chạy tay ngắn (tình huống kho lạnh — tự dự đoán trước khi chạy!):</strong> Trước khi chạy test 2, giả sử một bạn khởi tạo <code>int maxTemp = 0;</code> rồi chỉ viết <code>if (temp &gt; maxTemp) maxTemp = temp;</code>. Hãy chạy tay 3 mẫu âm <code>-10 -5 -2</code> (kết thúc bằng <code>-999</code>) vào bảng nhỏ dưới đây để thấy vì sao <code>maxTemp = 0</code> sai, tự dự đoán output của bản sai lẫn bản đúng <em>trước khi</em> chạy <code>./q3 &lt; tests/q3-2.in</code> (sau đó thử tự nghĩ thêm một bộ số âm riêng như <code>-35 -12 -40 -999</code>, dự đoán trên giấy rồi chạy <code>./q3</code> để đối chiếu):</p>
<table>
<thead><tr><th>Mẫu</th><th><code>temp</code></th><th><code>maxTemp</code> sai (khởi tạo <code>0</code>)</th><th><code>maxTemp</code> đúng (khởi tạo lúc <code>validCount == 1</code>)</th></tr></thead>
<tbody>
<tr><td>1</td><td><code>-10</code></td><td><code>0</code> (vì <code>-10 &gt; 0</code> sai!)</td><td><code>?</code> (tự điền)</td></tr>
<tr><td>2</td><td><code>-5</code></td><td><code>?</code></td><td><code>?</code></td></tr>
<tr><td>3</td><td><code>-2</code></td><td><code>?</code></td><td><code>?</code></td></tr>
</tbody>
</table>
<p>Dữ liệu vào mẫu (<code>tests/q3-1.in</code> và <code>tests/q3-2.in</code> — chú ý test 2 toàn số âm!):</p>
<pre><code class="language-text"># q3-1.in
28 32 76 150 81 40 -999
# q3-2.in
-10 -5 -2 -999</code></pre>
<p>Output mong đợi ứng với <code>q3-1.in</code> và <code>q3-2.in</code>:</p>
<div class="out">Valid: 5 | Noise: 1
Avg: 51.40 | Max: 81
First overheat: #3 (76 C)</div>
<div class="out">Valid: 3 | Noise: 0
Avg: -5.67 | Max: -2
First overheat: NONE</div>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q3</code> báo đạt <code>3/3</code> test (kể cả <code>q3-3.in</code> in <code>NO_VALID_DATA</code>) và không dùng <code>break</code> hay <code>continue</code>.</p>

<h4>Nhiệm vụ 4 — Menu kho thiết bị LabFlow &amp; bảng lưới phòng lab (<code>q4.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Luyện khuôn menu kinh điển <code>do-while</code> kết hợp <code>switch</code> (nhớ rằng <code>break</code> chỉ thoát <code>switch</code>, không thoát <code>do-while</code>!), cộng vòng lặp <code>for</code> lồng nhau có thụt lề sạch và không thừa dấu cách cuối dòng — xem <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-0b-slides-vong-lap">4.0b (slide 31, 35)</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-0c-slides-phong-cach-walkthrough-debug">4.0c (slide 44)</a>. Sang <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-2-ham">Chương 5</a>, bạn sẽ tách từng nhánh menu này thành các hàm riêng.</p>
<p><strong>Đặc tả:</strong> Khởi tạo <code>int stock = 10;</code>. Lặp trong <code>do { ... } while (choice != 0);</code>, đọc số nguyên <code>choice</code> (nếu <code>scanf("%d", &amp;choice) != 1</code> thì gán <code>choice = 0</code> để chương trình không treo khi hết dữ liệu EOF):</p>
<ul>
<li><code>1</code> (Mượn): đọc <code>qty</code>. Nếu <code>qty &lt;= 0</code> in <code>INVALID_QTY</code>; ngược lại nếu <code>qty &gt; stock</code> in <code>NOT_ENOUGH (stock: &lt;stock&gt;)</code>; ngược lại trừ <code>stock -= qty</code> và in <code>BORROWED &lt;qty&gt; | STOCK: &lt;stock&gt;</code>.</li>
<li><code>2</code> (Trả): đọc <code>qty</code>. Nếu <code>qty &lt;= 0</code> in <code>INVALID_QTY</code>; ngược lại cộng <code>stock += qty</code> và in <code>RETURNED &lt;qty&gt; | STOCK: &lt;stock&gt;</code>.</li>
<li><code>3</code> (In bảng lưới khung phòng): đọc <code>rows</code> và <code>cols</code>. Nếu một trong hai nằm ngoài <code>1..5</code> thì in <code>INVALID_SIZE</code>. Ngược lại dùng hai vòng <code>for</code> lồng nhau in <code>rows</code> dòng, mỗi dòng <code>cols</code> mã ô dạng <code>R1C1 R1C2 ...</code>, giữa các cột cách nhau đúng 1 dấu cách và <strong>không thừa dấu cách cuối dòng</strong>.</li>
<li><code>0</code> (Thoát): in <code>EXIT | FINAL_STOCK: &lt;stock&gt;</code> và thoát vòng lặp.</li>
<li>Mọi số khác (<code>default</code>): in <code>INVALID_CHOICE</code>.</li>
<li><strong>Chặn dữ liệu bị cắt ngang:</strong> Nếu đọc <code>qty</code> (ở nhánh 1–2) hoặc <code>rows</code>/<code>cols</code> (ở nhánh 3) thất bại (<code>scanf</code> trả về ít hơn số biến cần đọc), đặt <code>choice = 0</code> và thoát im lặng vòng lặp, <strong>không</strong> in dòng <code>EXIT | FINAL_STOCK</code> (khác với khi vào nhánh <code>case 0</code>).</li>
</ul>
<p>Dữ liệu vào mẫu (<code>tests/q4-1.in</code> và <code>tests/q4-2.in</code>):</p>
<pre><code class="language-text"># q4-1.in
1 4
1 8
2 2
9
0
# q4-2.in
3 2 3
3 0 4
0</code></pre>
<p>Output mong đợi:</p>
<div class="out">BORROWED 4 | STOCK: 6
NOT_ENOUGH (stock: 6)
RETURNED 2 | STOCK: 8
INVALID_CHOICE
EXIT | FINAL_STOCK: 8</div>
<div class="out">R1C1 R1C2 R1C3
R2C1 R2C2 R2C3
INVALID_SIZE
EXIT | FINAL_STOCK: 10</div>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q4</code> báo đạt <code>2/2</code> test, 0 cảnh báo và các dòng lưới không thừa dấu cách cuối dòng.</p>

<h4>Nhiệm vụ 5 — 🚨 Bắt lỗi &amp; sửa sự cố: săn 5 lỗi kinh điển bằng cảnh báo và bảng vết (<code>q5.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Đi làm cũng như đi thi PE, tìm ra vì sao đoạn code in sai số quan trọng không kém tự viết từ đầu. Nhiệm vụ này luyện thẳng <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-0c-slides-phong-cach-walkthrough-debug">4.0c (slide 47–59: cảnh báo biên dịch, chạy tay bằng bảng vết walkthrough và 4 loại lỗi)</a> — đồng thời mở đường cho bài <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-n1-1-debug">N1.1 — Đọc lỗi &amp; gỡ lỗi</a>.</p>
<p><strong>Sự cố:</strong> Một bạn cùng nhóm đẩy lên tệp <code>khoi-dau/q5.c</code> thống kê các lượt mượn LabFlow trong ngày: nhập <code>n</code> (nếu <code>n &lt;= 0</code> in <code>INVALID_N</code> rồi dừng), sau đó nhập <code>n</code> số nguyên <code>mins</code> (số phút). Giá trị dương (<code>mins &gt; 0</code>) thì tăng <code>count</code>, cộng <code>total</code>, và nếu <code>mins &gt;= 60</code> tăng <code>longCount</code>. Giá trị không dương (<code>mins &lt;= 0</code>) thì tăng <code>skipped</code>. Cuối cùng in <code>Valid sessions</code>, <code>Skipped</code>, <code>Long sessions (&gt;= 60m)</code> và <code>Average minutes</code> (<code>%.2f</code>, nếu <code>count == 0</code> in <code>0.00</code>).</p>
<p>Hãy mở tệp <code>khoi-dau/q5.c</code> trong trình soạn thảo (dòng 1–17 là khối chú thích đầu tệp, nên <code>for</code> nằm ở dòng <strong>32</strong>, <code>else</code> ở dòng <strong>37</strong> và <code>if (count = 1)</code> ở dòng <strong>49</strong> — số dòng thật được in kèm bên trái dưới đây để bạn đối chiếu thẳng với log biên dịch):</p>
<pre><code class="language-c">/* Dong 1-17 trong khoi-dau/q5.c: khoi chu thich dac ta dau tep */
18 | #include &lt;stdio.h&gt;
19 |
20 | int main(void) {
21 |     int n, i, mins;
22 |     int count = 0;
23 |     int skipped = 0;
24 |     int longCount = 0;
25 |     int total = 0;
26 |
27 |     if (scanf("%d", &amp;n) != 1 || n &lt;= 0) {
28 |         printf("INVALID_N&#92;n");
29 |         return 0;
30 |     }
31 |
32 |     for (i = 1; i &lt; n; i++); {
33 |         scanf("%d", &amp;mins);
34 |         if (mins &gt; 0)
35 |             if (mins &gt;= 60)
36 |                 longCount++;
37 |         else
38 |             skipped++;
39 |         if (mins &gt; 0) {
40 |             count++;
41 |             total += mins;
42 |         }
43 |     }
44 |
45 |     printf("Valid sessions: %d&#92;n", count);
46 |     printf("Skipped: %d&#92;n", skipped);
47 |     printf("Long sessions (&gt;= 60m): %d&#92;n", longCount);
48 |
49 |     if (count = 1) {
50 |         double avg = (double)(total / count);
51 |         printf("Average minutes: %.2f&#92;n", avg);
52 |     } else {
53 |         printf("Average minutes: 0.00&#92;n");
54 |     }
55 |
56 |     return 0;
57 | }</code></pre>

<p><strong>Bước 1 — Bật cảnh báo biên dịch rồi chạy thử với <code>tests/q5-1.in</code> (<code>3</code> rồi <code>45 90 0</code>):</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q5 q5.c
./q5 &lt; tests/q5-1.in</code></pre>
<p>Output cảnh báo chạy thật trên Apple clang 21.0.0 (3 cảnh báo, giữ đúng thứ tự trình biên dịch in ra — clang in dòng 32 sau dòng 37 và 49 vì bước kiểm tra thân rỗng chạy ở lượt phân tích sau). <strong>Lưu ý cho GCC/MinGW (Dev-C++):</strong> trên GCC/Dev-C++ câu chữ cảnh báo sẽ khác và có thể <strong>KHÔNG</strong> có cảnh báo cho dấu <code>;</code> lạc sau <code>for</code> ở dòng 32 — nếu không thấy, hãy bắt lỗi bằng cách đọc kỹ mã nguồn và lập bảng vết ở Bước 2:</p>
<div class="out">q5.c:37:9: warning: add explicit braces to avoid dangling else [-Wdangling-else]
   37 |         else
      |         ^
q5.c:49:15: warning: using the result of an assignment as a condition without parentheses [-Wparentheses]
   49 |     if (count = 1) {
      |         ~~~~~~^~~
q5.c:32:28: warning: for loop has empty body [-Wempty-body]
   32 |     for (i = 1; i &lt; n; i++); {
      |                            ^
3 warnings generated.</div>
<p>Output sai chạy thật trên <code>tests/q5-1.in</code> (<code>3</code>, rồi <code>45 90 0</code>):</p>
<div class="out">Valid sessions: 1
Skipped: 1
Long sessions (&gt;= 60m): 0
Average minutes: 45.00</div>

<p><strong>Bước 2 — Tự điền bảng vết (trace table) trên bản hỏng với đầu vào <code>3</code> / <code>45 90 0</code>:</strong> Bước 1 đã điền mẫu. Bạn hãy kẻ bảng này ra giấy và tự điền tất cả các ô <code>?</code> để giải thích vì sao chương trình hỏng lại in <code>Valid: 1, Skipped: 1, Long: 0, Avg: 45.00</code> (chỉ mở Gợi ý 2 đối chiếu sau khi tự điền xong!):</p>
<table>
<thead><tr><th>Bước</th><th><code>i</code></th><th><code>mins</code></th><th>Máy tính THỰC SỰ đang làm gì</th><th><code>count</code></th><th><code>skipped</code></th><th><code>longCount</code></th><th><code>total</code></th></tr></thead>
<tbody>
<tr><td>1</td><td>1 → 2 → 3</td><td>—</td><td><code>for (i = 1; i &lt; 3; i++);</code> chạy thân RỖNG 2 lượt, thoát vòng lặp với <code>i = 3</code></td><td>0</td><td>0</td><td>0</td><td>0</td></tr>
<tr><td>2</td><td><code>?</code></td><td><code>?</code></td><td>Khối <code>{ ... }</code> chạy ĐÚNG 1 LẦN sau vòng lặp; <code>scanf</code> chỉ đọc số nào?</td><td><code>?</code></td><td><code>?</code></td><td><code>?</code></td><td><code>?</code></td></tr>
<tr><td>3</td><td><code>?</code></td><td><code>?</code></td><td>Dòng 34–38: nhánh <code>else</code> lơ lửng gắn vào câu <code>if</code> nào? Biến nào tăng?</td><td><code>?</code></td><td><code>?</code></td><td><code>?</code></td><td><code>?</code></td></tr>
<tr><td>4</td><td><code>?</code></td><td><code>?</code></td><td>Dòng 39–42: câu <code>if (mins &gt; 0)</code> thứ hai cập nhật những biến nào?</td><td><code>?</code></td><td><code>?</code></td><td><code>?</code></td><td><code>?</code></td></tr>
<tr><td>5</td><td>—</td><td>—</td><td>Dòng 49–54: <code>if (count = 1)</code> làm gì với <code>count</code> và giá trị <code>avg</code>?</td><td><code>?</code></td><td><code>?</code></td><td><code>?</code></td><td><code>?</code></td></tr>
</tbody>
</table>
<p><strong>Bước 3 — Sửa 3 lỗi đầu rồi tự săn nốt 2 lỗi thầm lặng:</strong> Trước tiên, hãy xoá dấu <code>;</code> lạc ở dòng 32, sửa phép gán ở dòng 49 (đổi <code>count = 1</code> thành <code>count &gt; 0</code>) và đóng ngoặc nhọn sửa <code>dangling else</code> ở dòng 34–42. <strong>Chú ý khi sửa <code>dangling else</code>:</strong> nhánh <code>else</code> phải ứng với câu <code>if (mins &gt; 0)</code> bên <em>ngoài</em> (tức <code>mins &lt;= 0</code> thì <code>skipped++</code>, tránh bọc nhầm vào nhánh trong khiến <code>0 &lt; mins &lt; 60</code> cũng bị tính là <code>skipped</code>); gọn nhất là gộp hai câu <code>if (mins &gt; 0)</code> làm một khối <code>if (mins &gt; 0) { ... } else { skipped++; }</code>.</p>
<p>Bây giờ hãy biên dịch lại và chạy <code>./q5 &lt; tests/q5-1.in</code> (<code>3</code> / <code>45 90 0</code>). <strong>Vẫn còn 2 lỗi thầm lặng</strong> (bật <code>-Wall -Wextra</code> trên Apple clang không hề báo cảnh báo nào cho chúng!). Hãy nhìn vào đoạn code vừa sửa và chạy tay bảng vết cho <code>3 / 45 90 0</code> để tự tìm ra chúng: (a) vì sao vòng lặp mới đọc 2 lượt đã dừng thay vì đủ 3 lượt, và (b) sau khi đọc đủ cả 3 lượt rồi, vì sao <code>Average minutes</code> vẫn lệch mất <code>0.50</code>? Chỉ mở <strong>Gợi ý 2</strong> (bảng vết đầy đủ + phân loại 2 lỗi) hoặc <strong>Gợi ý 3</strong> sau khi bạn đã tự dò.</p>
<p>Output mong đợi sau khi sửa đủ 5 lỗi trên <code>tests/q5-1.in</code> (<code>3</code> / <code>45 90 0</code>):</p>
<div class="out">Valid sessions: 2
Skipped: 1
Long sessions (&gt;= 60m): 1
Average minutes: 67.50</div>
<p><strong>Đạt khi:</strong> Sửa đủ cả 5 lỗi trong <code>q5.c</code>, <code>bash cham.sh q5</code> đạt <code>3/3</code> test (kể cả <code>q5-2.in</code> toàn số không dương phải in <code>0.00</code> mà không chia cho 0), và biên dịch với <code>-std=c11 -Wall -Wextra</code> không còn cảnh báo (lưu ý: trên GCC/Dev-C++ có thể không có cảnh báo cho dấu <code>;</code> sau <code>for</code>, nên riêng "0 cảnh báo" chưa đủ kiểm — đạt đủ <code>3/3</code> test của <code>cham.sh q5</code> mới xác nhận đã sửa hết cả 5 lỗi).</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên dấu cách trước <code>%c</code> trong <code>scanf(" %c", &amp;code)</code> hoặc bỏ qua giá trị trả về của <code>scanf</code>.</strong> Khác với <code>%d</code>, chỉ định <code>%c</code> <em>không</em> bỏ qua khoảng trắng hay dấu xuống dòng <code>'&#92;n'</code> còn sót trong bộ đệm nhập, nên <code>code</code> âm thầm đọc nhầm ký tự trắng rồi nhảy thẳng vào <code>default:</code>. Nguy hiểm hơn: nếu nhập chữ cái thay vì số vào chỗ <code>scanf("%d", &amp;x)</code> mà bạn không kiểm <code>scanf(...) != 1</code>, <code>scanf</code> không đọc được gì, các ký tự lỗi nằm lì trong bộ đệm khiến vòng <code>while</code>/<code>do-while</code> quay vô tận (<code>cham.sh</code> sẽ dừng ở 5 giây và báo <code>[TREO]</code>). Hãy luôn viết <code>scanf(" %c", ...)</code> và kiểm giá trị trả về của <code>scanf</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — khởi tạo <code>maxTemp = 0</code> thay vì gán bằng mẫu hợp lệ đầu tiên.</strong> Trên test <code>q3-1.in</code> (toàn nhiệt độ dương), gán <code>maxTemp = 0</code> trông hoàn toàn đúng. Tới khi gặp test <code>q3-2.in</code> (<code>-10 -5 -2 -999</code>, cảm biến kho lạnh), chương trình sẽ in <code>Max: 0</code> — một nhiệt độ chưa từng xuất hiện trong đầu vào! Luôn khởi tạo <code>maxTemp</code> khi <code>validCount == 1</code>.</p></div>

<ul>
<li><strong>Triệu chứng:</strong> Nhiệm vụ 4 in <code>R1C1 R1C2 R1C3 </code> nhìn bằng mắt thấy giống hệt nhưng <code>cham.sh</code> vẫn báo <code>[SAI]</code>.<br><strong>Nguyên nhân:</strong> Thừa một dấu cách ở cuối mỗi hàng do viết <code>printf("R%dC%d ", r, c);</code>. Máy chấm PE so từng byte.<br><strong>Cách sửa:</strong> In dấu cách <em>trước</em> cột thứ 2 trở đi: <code>if (c &gt; 1) printf(" "); printf("R%dC%d", r, c);</code>.</li>
<li><strong>Triệu chứng:</strong> Nhiệm vụ 1 tính sai tiền khi <code>hours = 5</code> hoặc <code>hours = 26</code> (ví dụ nhân cả 26 giờ với <code>20000</code>).<br><strong>Nguyên nhân:</strong> Nhầm bảng giá luỹ tiến thành đơn giá phẳng, hoặc viết đảo thứ tự <code>else if</code> (đặt <code>hours &lt;= 24</code> lên trước <code>hours &lt;= 3</code>).<br><strong>Cách sửa:</strong> Tính sẵn tổng dồn của các bậc đầy (<code>15000</code>, <code>55000</code>, <code>247000</code>) và kiểm mốc tăng dần từ nhỏ tới lớn.</li>
<li><strong>Triệu chứng:</strong> Nhiệm vụ 2 in ra hai dòng cho một lần nhập (ví dụ vừa in <code>SENSOR</code> vừa in <code>BOARD</code>).<br><strong>Nguyên nhân:</strong> Quên <code>break;</code> ở cuối <code>case</code> gây trôi nhánh (fall-through) ngoài ý muốn.<br><strong>Cách sửa:</strong> Kết thúc mọi nhánh xử lý bằng <code>break;</code>; chỉ bỏ <code>break</code> khi cố ý xếp chồng nhãn rỗng như <code>case 's': case 'S':</code> và ghi chú <code>/* fall through */</code>.</li>
<li><strong>Triệu chứng:</strong> Giá trị trung bình tính từ hai biến <code>int</code> cứ in <code>.00</code> (ví dụ <code>5 / 2</code> ra <code>2.00</code> thay vì <code>2.50</code>) dù đã lưu vào biến <code>double</code>.<br><strong>Nguyên nhân:</strong> Viết <code>(double)(sum / count)</code> là ép kiểu <em>sau khi</em> phép chia nguyên đã cắt bỏ phần thập phân.<br><strong>Cách sửa:</strong> Ép kiểu một toán hạng <em>trước</em> khi chia: <code>(double)sum / count</code>.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Hãy tự giải trước. Chỉ mở từng tầng gợi ý một khi thật sự bị kẹt.</p>

<details><summary>Gợi ý 1 — Mã giả và chọn đúng cấu trúc điều khiển</summary>
<p>Trước khi gõ C, hãy viết 3 dòng mã giả cho từng bài (giống slide 4.0a và 4.0b):</p>
<ul>
<li><strong>q1.c:</strong> Kiểm tra không hợp lệ (<code>&lt; 0</code>) → bằng 0 (<code>== 0</code>) → 4 bậc dương (<code>&lt;= 3</code>, <code>&lt;= 8</code>, <code>&lt;= 24</code>, <code>else</code>). Chọn nhãn bằng <code>?:</code>.</li>
<li><strong>q2.c:</strong> Rẽ theo từng ký tự rời rạc → dùng <code>switch (code)</code>. Xếp <code>case 's':</code> ngay trên <code>case 'S':</code> để dùng chung khối xử lý.</li>
<li><strong>q3.c:</strong> Không biết trước số mẫu, có thể dừng ngay ở <code>-999</code> → dùng <code>while (!stop)</code>. Kiểm <code>-999</code> trước miền hợp lệ, lọc nhiễu bằng <code>if / else if / else</code> thay vì <code>break</code>/<code>continue</code>.</li>
<li><strong>q4.c:</strong> Menu phải đọc ít nhất một lệnh → dùng <code>do { ... } while (choice != 0);</code> với <code>switch (choice)</code> ở trong.</li>
<li><strong>q5.c:</strong> Sửa hết các cảnh báo khi bật <code>-Wall -Wextra</code> trước (trên GCC/Dev-C++ câu chữ khác và có thể không báo dấu <code>;</code> sau <code>for</code> ở dòng 32, nên nhớ tự soi thêm dòng 32 khi đọc mã), rồi điền bảng vết cho bộ <code>3 / 45 90 0</code> để tóm các lỗi thầm lặng còn lại.</li>
</ul>
</details>

<details><summary>Gợi ý 2 — Trường hợp biên, bảng vết đầy đủ Nhiệm vụ 5 &amp; phân loại 2 lỗi thầm lặng</summary>
<ul>
<li><strong>Biên của q1.c:</strong> Kiểm thử kỹ các mốc <code>0</code>, <code>-4</code>, <code>3</code> (<code>15000</code>), <code>8</code> (<code>55000</code>), <code>11</code>/<code>12</code> (ngưỡng <code>100000</code>), <code>24</code> (<code>247000</code>) và <code>25</code> (<code>267000</code>).</li>
<li><strong>Biên của q2.c:</strong> Nếu <code>qty == 0</code>, <code>qty &lt; 0</code> hay <code>qty == limit + 1</code> đều phải in <code>INVALID_QTY</code>. Ép <code>(long)qty * 150000L</code> để tránh tràn <code>int</code>.</li>
<li><strong>Biên của q3.c:</strong> Luôn chặn <code>validCount == 0</code> trước khi chia tính trung bình, và khởi tạo <code>maxTemp</code> lúc <code>validCount == 1</code> (không phải <code>0</code>).</li>
<li><strong>Biên của q4.c:</strong> Ở <code>case 3</code>, kiểm <code>rows &lt; 1 || rows &gt; 5 || cols &lt; 1 || cols &gt; 5</code> trước khi chạy hai vòng <code>for</code>; nếu đọc <code>qty</code>/<code>rows</code>/<code>cols</code> thất bại thì đặt <code>choice = 0</code> mà không in <code>EXIT</code>.</li>
<li><strong>q5.c — Bảng vết đầy đủ trên bản hỏng (đầu vào <code>3</code> / <code>45 90 0</code>):</strong></li>
</ul>
<table>
<thead><tr><th>Bước</th><th><code>i</code></th><th><code>mins</code></th><th>Máy tính THỰC SỰ đang làm gì</th><th><code>count</code></th><th><code>skipped</code></th><th><code>longCount</code></th><th><code>total</code></th></tr></thead>
<tbody>
<tr><td>1</td><td>1 → 2 → 3</td><td>—</td><td><code>for (i = 1; i &lt; 3; i++);</code> chạy thân RỖNG 2 lượt, thoát vòng lặp với <code>i = 3</code></td><td>0</td><td>0</td><td>0</td><td>0</td></tr>
<tr><td>2</td><td>3</td><td>45</td><td>Khối <code>{ ... }</code> chạy ĐÚNG 1 LẦN; chỉ đọc mỗi số <code>45</code> (bỏ quên <code>90</code> và <code>0</code>!)</td><td>0</td><td>0</td><td>0</td><td>0</td></tr>
<tr><td>3</td><td>3</td><td>45</td><td><code>mins &gt; 0</code> đúng → <code>mins &gt;= 60</code> sai → <code>else</code> lơ lửng gắn vào <code>if</code> trong, chạy <code>skipped++</code>!</td><td>0</td><td>1</td><td>0</td><td>0</td></tr>
<tr><td>4</td><td>3</td><td>45</td><td>Câu <code>if (mins &gt; 0)</code> thứ hai chạy → <code>count = 1</code>, <code>total = 45</code></td><td>1</td><td>1</td><td>0</td><td>45</td></tr>
<tr><td>5</td><td>—</td><td>—</td><td><code>if (count = 1)</code> ghi đè <code>count</code> thành <code>1</code> (luôn đúng!), tính <code>45 / 1 = 45.00</code></td><td>1</td><td>1</td><td>0</td><td>45</td></tr>
</tbody>
</table>
<p><strong>Đáp án 2 lỗi thầm lặng trong <code>q5.c</code> (phân loại theo Bài 4.0c):</strong></p>
<ul>
<li><strong>Lỗi 4 — Lỗi logic lệch một đơn vị (off-by-one):</strong> <code>for (i = 1; i &lt; n; i++)</code> chỉ chạy <code>n - 1</code> lượt và bỏ sót số thứ <code>n</code> (với <code>n = 3</code> sẽ không bao giờ đọc số <code>0</code>). Sửa điều kiện thành <code>i &lt;= n</code>.</li>
<li><strong>Lỗi 5 — Lỗi ngữ nghĩa chia số nguyên (integer division):</strong> <code>(double)(total / count)</code> chia hai số <code>int</code> trước (<code>135 / 2</code> bị cắt thành <code>67</code> nên in <code>67.00</code> thay vì <code>67.50</code>). Sửa thành <code>(double)total / count</code> để ép kiểu <em>trước</em> khi chia.</li>
</ul>
</details>

<details><summary>Gợi ý 3 — Khung mã gần lời giải cho hai đoạn dễ vấp nhất</summary>
<p>Hai mẫu luồng điều khiển cốt lõi (các nhánh còn lại và định dạng in bạn tự hoàn thiện):</p>
<pre><code class="language-c">/* q3.c — vong lap gia tri canh mot loi ra bang bien co (khong break/continue) */
while (!stop) {
    if (scanf("%d", &amp;temp) != 1 || temp == -999) {
        stop = 1;
    } else if (temp &gt;= -40 &amp;&amp; temp &lt;= 120) {
        validCount++;
        totalTemp += temp;
        if (validCount == 1 || temp &gt; maxTemp) {
            maxTemp = temp;
        }
        if (temp &gt;= 75 &amp;&amp; !hasOverheat) {
            hasOverheat = 1;
            firstOverheatPos = validCount;
            firstOverheatVal = temp;
        }
    } else {
        noiseCount++;
    }
}

/* q4.c — hai vong for long nhau in luoi khong thua dau cach cuoi dong */
for (r = 1; r &lt;= rows; r++) {
    for (c = 1; c &lt;= cols; c++) {
        if (c &gt; 1) {
            printf(" ");
        }
        printf("R%dC%d", r, c);
    }
    printf("&#92;n");
}</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<p>Tự chấm nghiêm túc bằng <code>bash cham.sh</code> kết hợp soát phong cách theo quy tắc Chương 4:</p>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 (<code>q1.c</code>): chuỗi <code>else if</code> luỹ tiến + <code>?:</code> + kiểm biên</td><td>1.5</td><td><code>bash cham.sh q1</code> đạt <code>4/4</code> test; dùng <code>long</code> và toán tử <code>?:</code>.</td></tr>
<tr><td>Nhiệm vụ 2 (<code>q2.c</code>): <code>switch</code> trên <code>char</code> + xếp chồng <code>case</code> + <code>default</code></td><td>1.5</td><td><code>bash cham.sh q2</code> đạt <code>3/3</code> test; không trôi nhánh ngoài ý muốn.</td></tr>
<tr><td>Nhiệm vụ 3 (<code>q3.c</code>): vòng lặp sentinel + biến cờ + <code>max</code> an toàn số âm</td><td>2</td><td><code>bash cham.sh q3</code> đạt <code>3/3</code> test; không dùng <code>break</code>/<code>continue</code>; chạy đúng bộ toàn âm và bộ rỗng.</td></tr>
<tr><td>Nhiệm vụ 4 (<code>q4.c</code>): menu <code>do-while</code> + lưới <code>for</code> lồng nhau</td><td>2</td><td><code>bash cham.sh q4</code> đạt <code>2/2</code> test; không thừa dấu cách cuối dòng; dừng gọn ở <code>0</code> hoặc EOF.</td></tr>
<tr><td>Nhiệm vụ 5 (<code>q5.c</code>): bắt &amp; sửa đủ 5 lỗi + bảng vết</td><td>2</td><td><code>bash cham.sh q5</code> đạt <code>3/3</code> test với 0 cảnh báo; giải thích được cả 5 lỗi và chạy vết được bộ <code>3 / 45 90 0</code>.</td></tr>
<tr><td>Phong cách mã &amp; biên dịch sạch (<code>-std=c11 -Wall -Wextra</code>)</td><td>1</td><td>0 cảnh báo ở cả 5 tệp; thụt lề nhất quán, tên biến camelCase rõ nghĩa, vòng lặp một lối ra.</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td><strong>15/15 test xanh và biên dịch sạch hoàn toàn</strong></td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Cả 5 tệp lời giải đầy đủ dưới đây đã được biên dịch và chạy chấm thật với <code>-std=c11 -Wall -Wextra</code>.</p>

<p><strong>1. <code>q1.c</code> — vì sao tính sẵn các hằng tổng dồn (<code>15000L</code>, <code>55000L</code>, <code>247000L</code>):</strong> mỗi bậc chỉ tính cho số giờ nằm <em>trong</em> bậc đó; dùng hậu tố <code>L</code> cùng kiểu <code>long</code> giúp công thức ngắn gọn, khó nhầm và tránh tràn <code>int</code> 32 bit khi số giờ lớn.</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;

int main(void) {
    long hours;
    long fee = 0;

    if (scanf("%ld", &amp;hours) != 1) {
        return 1;
    }

    if (hours &lt; 0) {
        printf("INVALID&#92;n");
    } else if (hours == 0) {
        printf("Fee: 0 VND (On time)&#92;n");
    } else {
        if (hours &lt;= 3) {
            fee = hours * 5000L;
        } else if (hours &lt;= 8) {
            fee = 15000L + (hours - 3) * 8000L;
        } else if (hours &lt;= 24) {
            fee = 55000L + (hours - 8) * 12000L;
        } else {
            fee = 247000L + (hours - 24) * 20000L;
        }

        printf("Fee: %ld VND (%s)&#92;n", fee, (fee &gt;= 100000L) ? "Warning" : "Normal");
    }

    return 0;
}</code></pre>

<p><strong>2. <code>q2.c</code> — vì sao xếp chồng <code>case</code> chạy tốt mà chưa cần <code>&lt;ctype.h&gt;</code>:</strong> nhánh rỗng <code>case 's':</code> cố ý rơi xuống <code>case 'S':</code> (có chú thích <code>/* fall through */</code>), còn mọi nhánh xử lý đều kết thúc bằng <code>break;</code>.</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;

int main(void) {
    char code;
    int qty;
    long deposit;

    if (scanf(" %c %d", &amp;code, &amp;qty) != 2) {
        return 1;
    }

    switch (code) {
        case 's':
            /* fall through */
        case 'S':
            if (qty &lt;= 0 || qty &gt; 10) {
                printf("INVALID_QTY&#92;n");
            } else {
                deposit = (long)qty * 50000L;
                printf("GROUP: SENSOR | QTY: %d | DEPOSIT: %ld VND&#92;n", qty, deposit);
            }
            break;

        case 'b':
            /* fall through */
        case 'B':
            if (qty &lt;= 0 || qty &gt; 5) {
                printf("INVALID_QTY&#92;n");
            } else {
                deposit = (long)qty * 150000L;
                printf("GROUP: BOARD | QTY: %d | DEPOSIT: %ld VND&#92;n", qty, deposit);
            }
            break;

        case 'p':
            /* fall through */
        case 'P':
            if (qty &lt;= 0 || qty &gt; 4) {
                printf("INVALID_QTY&#92;n");
            } else {
                deposit = (long)qty * 100000L;
                printf("GROUP: POWER | QTY: %d | DEPOSIT: %ld VND&#92;n", qty, deposit);
            }
            break;

        default:
            printf("UNKNOWN_CODE&#92;n");
            break;
    }

    return 0;
}</code></pre>

<p><strong>3. <code>q3.c</code> — vì sao dùng hai biến cờ (<code>stop</code> và <code>hasOverheat</code>):</strong> <code>stop</code> giúp vòng lặp có đúng một lối ra ở điều kiện <code>while (!stop)</code> (không cần <code>break</code>), còn <code>hasOverheat</code> khoá chặt lần quá nhiệt <em>đầu tiên</em> để các lần sau không ghi đè mất.</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;

int main(void) {
    int temp;
    int validCount = 0;
    int noiseCount = 0;
    long totalTemp = 0;
    int maxTemp = 0;
    int hasOverheat = 0;
    int firstOverheatPos = -1;
    int firstOverheatVal = 0;
    int stop = 0;

    while (!stop) {
        if (scanf("%d", &amp;temp) != 1 || temp == -999) {
            stop = 1;
        } else if (temp &gt;= -40 &amp;&amp; temp &lt;= 120) {
            validCount++;
            totalTemp += temp;

            if (validCount == 1 || temp &gt; maxTemp) {
                maxTemp = temp;
            }

            if (temp &gt;= 75 &amp;&amp; !hasOverheat) {
                hasOverheat = 1;
                firstOverheatPos = validCount;
                firstOverheatVal = temp;
            }
        } else {
            noiseCount++;
        }
    }

    if (validCount == 0) {
        printf("NO_VALID_DATA&#92;n");
    } else {
        double avgTemp = (double)totalTemp / validCount;
        printf("Valid: %d | Noise: %d&#92;n", validCount, noiseCount);
        printf("Avg: %.2f | Max: %d&#92;n", avgTemp, maxTemp);
        if (hasOverheat) {
            printf("First overheat: #%d (%d C)&#92;n", firstOverheatPos, firstOverheatVal);
        } else {
            printf("First overheat: NONE&#92;n");
        }
    }

    return 0;
}</code></pre>

<p><strong>4. <code>q4.c</code> — vì sao bọc <code>{ ... }</code> trong <code>case 1</code>/<code>2</code>/<code>3</code>:</strong> chuẩn C11 không cho khai báo biến cục bộ ngay sau nhãn <code>case</code> nếu không có khối <code>{ ... }</code>, đồng thời giữ <code>qty</code>/<code>rows</code>/<code>cols</code> cục bộ đúng nhánh nào cần.</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;

int main(void) {
    int stock = 10;
    int choice = -1;

    do {
        if (scanf("%d", &amp;choice) != 1) {
            choice = 0;
        }

        switch (choice) {
            case 1: {
                int qty;
                if (scanf("%d", &amp;qty) != 1) {
                    choice = 0;
                } else if (qty &lt;= 0) {
                    printf("INVALID_QTY&#92;n");
                } else if (qty &gt; stock) {
                    printf("NOT_ENOUGH (stock: %d)&#92;n", stock);
                } else {
                    stock -= qty;
                    printf("BORROWED %d | STOCK: %d&#92;n", qty, stock);
                }
                break;
            }

            case 2: {
                int qty;
                if (scanf("%d", &amp;qty) != 1) {
                    choice = 0;
                } else if (qty &lt;= 0) {
                    printf("INVALID_QTY&#92;n");
                } else {
                    stock += qty;
                    printf("RETURNED %d | STOCK: %d&#92;n", qty, stock);
                }
                break;
            }

            case 3: {
                int rows, cols, r, c;
                if (scanf("%d %d", &amp;rows, &amp;cols) != 2) {
                    choice = 0;
                } else if (rows &lt; 1 || rows &gt; 5 || cols &lt; 1 || cols &gt; 5) {
                    printf("INVALID_SIZE&#92;n");
                } else {
                    for (r = 1; r &lt;= rows; r++) {
                        for (c = 1; c &lt;= cols; c++) {
                            if (c &gt; 1) {
                                printf(" ");
                            }
                            printf("R%dC%d", r, c);
                        }
                        printf("&#92;n");
                    }
                }
                break;
            }

            case 0:
                printf("EXIT | FINAL_STOCK: %d&#92;n", stock);
                break;

            default:
                printf("INVALID_CHOICE&#92;n");
                break;
        }
    } while (choice != 0);

    return 0;
}</code></pre>

<p><strong>5. <code>q5.c</code> — đã sửa gọn cả 5 lỗi (không dùng <code>break</code>, 0 cảnh báo):</strong> bỏ dấu <code>;</code> lạc, đổi <code>i &lt; n</code> thành <code>i &lt;= n</code>, gộp hai <code>if (mins &gt; 0)</code> và đóng ngoặc nhọn rõ ràng để <code>else { skipped++; }</code> gắn vào <code>if (mins &gt; 0)</code> ngoài, sửa <code>count = 1</code> thành <code>count &gt; 0</code>, và ép kiểu <code>(double)total / count</code> trước khi chia.</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;

int main(void) {
    int n, i, mins;
    int count = 0;
    int skipped = 0;
    int longCount = 0;
    int total = 0;
    int stop = 0;

    if (scanf("%d", &amp;n) != 1 || n &lt;= 0) {
        printf("INVALID_N&#92;n");
        return 0;
    }

    for (i = 1; i &lt;= n &amp;&amp; !stop; i++) {
        if (scanf("%d", &amp;mins) != 1) {
            stop = 1;
        } else {
            if (mins &gt; 0) {
                count++;
                total += mins;
                if (mins &gt;= 60) {
                    longCount++;
                }
            } else {
                skipped++;
            }
        }
    }

    printf("Valid sessions: %d&#92;n", count);
    printf("Skipped: %d&#92;n", skipped);
    printf("Long sessions (&gt;= 60m): %d&#92;n", longCount);

    if (count &gt; 0) {
        double avg = (double)total / count;
        printf("Average minutes: %.2f&#92;n", avg);
    } else {
        printf("Average minutes: 0.00&#92;n");
    }

    return 0;
}</code></pre>

<p><strong>Output chạy thật khi chạy <code>bash cham.sh</code> với cả 5 tệp lời giải đặt trong <code>khoi-dau/</code>:</strong></p>
<div class="out">=== q1 (q1.c) ===
  [DAT]  q1-1
  [DAT]  q1-2
  [DAT]  q1-3
  [DAT]  q1-4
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
=== q5 (q5.c) ===
  [DAT]  q5-1
  [DAT]  q5-2
  [DAT]  q5-3
----------------------------------------
KET QUA: 15/15 test DAT</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<p>Làm xong sớm và muốn rèn phản xạ lấy điểm tối đa PE? Hãy thử 3 bản nâng cấp dưới đây mà vẫn chưa dùng mảng hay hàm tự định nghĩa:</p>
<ol>
<li><strong>Trần tối đa &amp; ưu đãi thành viên cho <code>q1.c</code>:</strong> Nhập thêm một biến <code>int isMember</code> (<code>0</code> hoặc <code>1</code>). Thành viên được giảm 10% phí đã tính, và tổng phí tối đa bị chặn trần ở <code>500.000</code> VND. <strong>Đạt khi:</strong> nhập <code>100 0</code> in <code>500000 VND</code> (không phải <code>1767000</code>), còn nhập <code>5 1</code> in <code>27900 VND</code>.</li>
<li><strong>Chuỗi quá nhiệt liên tiếp dài nhất cho <code>q3.c</code>:</strong> Tính độ dài chuỗi các mẫu hợp lệ <em>liên tiếp</em> có <code>temp &gt;= 75</code> (mẫu nhiễu không làm gãy chuỗi; chỉ khi gặp mẫu hợp lệ <code>&lt; 75</code> mới đặt lại <code>currentStreak = 0</code>). <strong>Đạt khi:</strong> đầu vào <code>28 32 76 150 81 40 -999</code> in thêm <code>Max streak: 2</code> mà chỉ dùng biến đơn, không dùng mảng.</li>
<li><strong>Phục hồi khi gõ nhầm chữ trong <code>q4.c</code>:</strong> Nếu người dùng gõ <code>abc</code> thay vì số chọn menu, hãy xả sạch phần còn lại của dòng hỏng trước khi đọc tiếp bằng mẫu một dòng <code>while ((ch = getchar()) != '&#92;n' &amp;&amp; ch != EOF) { }</code> (hàm <code>getchar()</code> trong <code>&lt;stdio.h&gt;</code> đọc từng ký tự một và trả về <code>int</code> — không dùng <code>char</code> — để chứa được mọi ký tự lẫn hằng chuẩn báo hết luồng <code>EOF</code>), in <code>INVALID_CHOICE</code> rồi quay lại chờ lệnh tiếp thay vì thoát. <strong>Đạt khi:</strong> nhập <code>abc</code> rồi <code>1 2</code> rồi <code>0</code> sẽ in <code>INVALID_CHOICE</code>, mượn được 2 bộ kit và thoát với <code>FINAL_STOCK: 8</code>.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Mọi lỗi bạn vừa săn ở Nhiệm vụ 5 đều xuất hiện ngoài thực tế — chỉ khác là trả giá bằng downtime (thời gian chết hệ thống). Trên chính <strong>cuongthai.com</strong>, sự cố ngày 18/08/2026 đã chứng minh đúng bài học của <code>q5.c</code>: <em>build xanh không có nghĩa là chương trình chạy đúng</em> (ảnh Docker dựng xanh bằng nhầm Dockerfile, lên production mới khởi động lại vô tận khiến API chết 502 khoảng 7 phút). Tương tự, bộ chốt chi phí và chống spam yêu cầu AI trên cuongthai.com bản chất là chuỗi điều kiện <code>if / else if</code> cùng các biến cờ trạng thái chạy trước mỗi yêu cầu, còn firmware IoT (xem thêm khoá <a href="/courses/nhung-iot-chuyen-sau">Lập trình Nhúng &amp; IoT</a>) luôn dựa vào vòng lặp có cờ thoát an toàn để không bao giờ treo thiết bị. Để rèn quy trình săn lỗi bài bản khi đi làm, bạn có thể học thêm <a href="/courses/debug-co-phuong-phap">Debug có phương pháp</a>.</p>
<p><strong>Ba câu phỏng vấn fresher / OJT hay hỏi về Chương 4:</strong></p>
<ul>
<li><strong>Câu 1: <code>while</code> khác <code>do-while</code> ở đâu? Nêu ví dụ thật mà chọn nhầm sẽ gây lỗi.</strong><br><em>Trả lời mẫu:</em> <code>while</code> kiểm điều kiện trước khi chạy thân (0 hoặc nhiều lần); <code>do-while</code> kiểm sau (ít nhất 1 lần). Dùng <code>do-while</code> để đọc luồng cảm biến khi phần tử đầu tiên đã là giá trị canh <code>-999</code> sẽ xử lý nhầm <code>-999</code> nếu không chặn, trong khi menu hoặc vòng nhập lại mật khẩu cần <code>do-while</code> để luôn hiện ít nhất một lần.</li>
<li><strong>Câu 2: Vì sao <code>if (x = 0)</code> vẫn biên dịch được trong C, và đội ngũ đi làm chặn lỗi này thế nào?</strong><br><em>Trả lời mẫu:</em> Trong C, phép gán cũng là một biểu thức mang giá trị vừa gán, và số khác 0 là đúng còn 0 là sai. Do đó <code>if (x = 0)</code> âm thầm ghi đè <code>x</code> thành <code>0</code> rồi luôn rẽ vào nhánh <code>else</code>. Đội ngũ chặn bằng cách biên dịch với <code>-Wall -Wextra</code> (bật cảnh báo <code>-Wparentheses</code>) và coi cảnh báo là lỗi trong quy trình CI.</li>
<li><strong>Câu 3: Vì sao không dùng được <code>switch</code> với <code>double</code> hay chuỗi trong C, và quên <code>break</code> gây ra chuyện gì?</strong><br><em>Trả lời mẫu:</em> <code>switch</code> chỉ nhận kiểu nguyên (<code>int</code>, <code>char</code>, <code>enum</code>) vì so bằng trên số thực thiếu chính xác và trình biên dịch chuyển <code>switch</code> thành phép so nguyên hoặc bảng nhảy. Quên <code>break</code> gây fall-through (trôi nhánh): luồng chạy thẳng qua các nhãn <code>case</code> tiếp theo cho tới khi gặp <code>break</code> hoặc hết khối <code>switch</code>.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Structured programming (Lập trình có cấu trúc)</span><span class="v">Tổ chức mọi chương trình chỉ từ 3 khối tuần tự, rẽ nhánh và lặp — mỗi khối có đúng một lối vào và một lối ra.</span></div>
<div class="kv"><span class="k">Fall-through (Trôi nhánh)</span><span class="v">Trong <code>switch</code>, luồng thực thi chạy tiếp xuống các <code>case</code> phía dưới khi thiếu <code>break;</code> (thường là lỗi, chỉ cố ý dùng khi xếp chồng nhãn rỗng).</span></div>
<div class="kv"><span class="k">Dangling else (else lơ lửng)</span><span class="v">Sự nhập nhằng khi <code>if</code> lồng nhau không có ngoặc nhọn; C luôn gắn <code>else</code> vào <code>if</code> gần nhất còn trống, bất chấp thụt lề.</span></div>
<div class="kv"><span class="k">Sentinel value (Giá trị canh)</span><span class="v">Giá trị đặc biệt đánh dấu hết dữ liệu đầu vào (như <code>-999</code>) để dừng vòng lặp biến thiên và không được trộn vào phép tính.</span></div>
<div class="kv"><span class="k">Flag variable (Biến cờ)</span><span class="v">Biến trạng thái 0/1 (như <code>hasOverheat</code>, <code>stop</code>) ghi lại sự kiện vừa xảy ra để vòng lặp tự thoát qua điều kiện thay vì dùng <code>break</code>.</span></div>
<div class="kv"><span class="k">Trace table / Walkthrough (Bảng vết / chạy tay)</span><span class="v">Bảng ghi từng bước sự thay đổi của mọi biến, kết quả điều kiện và dòng in ra để kiểm chứng logic trên giấy.</span></div>
<div class="kv"><span class="k">Off-by-one error (Lỗi lệch một đơn vị)</span><span class="v">Lỗi biên vòng lặp kinh điển (như viết <code>i &lt; n</code> thay vì <code>i &lt;= n</code>) làm thân lặp thiếu hoặc thừa đúng một lượt.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Khoảng giá trị luỹ tiến dùng chuỗi <code>if / else if / else</code> xếp theo thứ tự tăng dần; mã lệnh nguyên hoặc <code>char</code> rời rạc dùng <code>switch</code> có đủ <code>break;</code> và <code>default:</code>.</li>
<li>Chọn <code>for</code> khi biết trước số lần, <code>while</code> cho luồng dữ liệu có giá trị canh (có thể 0 lượt), và <code>do-while</code> cho menu (ít nhất 1 lượt); dùng biến cờ giữ nguyên tắc một lối vào – một lối ra.</li>
<li>Khi luyện thi PE chấm máy, định dạng đầu ra phải chính xác từng byte: không in lời nhắc thừa, không thừa dấu cách cuối dòng, và luôn kiểm lại bằng máy chấm kiểu <code>cham.sh</code>.</li>
<li>Luôn biên dịch với <code>-std=c11 -Wall -Wextra</code> để trình biên dịch tự bắt sớm các lỗi kinh điển (trên Apple clang bắt được <code>-Wdangling-else</code>, <code>-Wparentheses</code> và <code>-Wempty-body</code>; trên GCC/Dev-C++ câu chữ khác và có thể không có cảnh báo cho dấu <code>;</code> sau <code>for</code>), rồi dùng bảng vết và đọc kỹ mã để săn các lỗi còn lọt (dấu <code>;</code> lạc, lệch một đơn vị, chia nguyên).</li>
<li>Bước tiếp theo: làm thêm <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-workshop1">Workshop 1</a>, làm bài kiểm tra <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-quiz">Quiz chương 4</a>, hoặc luyện thêm trên trình duyệt tại <a href="/code-lab/c?ref=%2Fcourses%2Fprogramming-fundamentals%2Flearn&amp;reflabel=PRF192%20%E2%80%94%20C%C6%A1%20s%E1%BB%9F%20l%E1%BA%ADp%20tr%C3%ACnh">Code Lab C</a>.</li>
</ul>

<a class="link-card" href="https://en.cppreference.com/w/c" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">cppreference — Tài liệu chuẩn ngôn ngữ C</span><span class="lc-sub">Tra cứu chính thức chuẩn C11 cho if, switch, for, while, do-while và thứ tự ưu tiên toán tử.</span></span>
</a>
<a class="link-card" href="https://gcc.gnu.org/onlinedocs/gcc/Warning-Options.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GCC Manual — Các cờ cảnh báo (-Wall, -Wextra)</span><span class="lc-sub">Xem danh sách đầy đủ các nhóm lỗi mà -Wall và -Wextra tự bắt hộ bạn ngay lúc biên dịch.</span></span>
</a>
<a class="link-card" href="https://en.cppreference.com/w/c/io/fscanf" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">cppreference — Đặc tả hàm scanf / fscanf</span><span class="lc-sub">Giải thích cách %c và %d xử lý khoảng trắng và vì sao luôn phải kiểm giá trị trả về của scanf.</span></span>
</a>
</div>
`,
};
