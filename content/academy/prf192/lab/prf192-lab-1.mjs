/**
 * PRF192 — 🧪 Lab 1 — First C programs, 4-stage build pipeline & compiler error triage / 🧪 Lab 1 — Chương trình C đầu tiên, dây chuyền biên dịch 4 bước & đọc lỗi biên dịch
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-prf192/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (soat/prf192-lab-1.v*.md). Ghép bằng ghep-lab-academy.mjs 2026-12-06T22:49.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-prf192/chay/prf192-lab-1/. SINH LẠI bằng ghep.mjs của làn — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 1 — First C programs, 4-stage build pipeline & compiler error triage|||🧪 Lab 1 — Chương trình C đầu tiên, dây chuyền biên dịch 4 bước & đọc lỗi biên dịch",
  slug: "prf192-lab-1",
  type: 'EXERCISE',
  description: "Buổi luyện thực hành kiểu đề PE chấm máy cho Chương 1 PRF192: 5 bài C trên bối cảnh LabFlow kèm máy chấm cham.sh, chạy tay dây chuyền -E/-S/-c/link, quan sát sizeof & địa chỉ RAM, và sửa 6 lỗi biên dịch/liên kết kinh điển.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Practical Lab · First C Programs &amp; Build Pipeline (PE Drill)</span>
<h2>From C source to running binary: master the 4-stage pipeline, exact PE output, and compiler error triage</h2>
<p class="lead">Reading Chapter 1 slides makes compiling C look like one button click — until your first Practical Exam (PE) rejects a file that fails to link, loses points over a missing newline, or leaves you staring at a wall of red compiler errors. In this hands-on lab, you will build four LabFlow console utilities from PE-style starter templates, step manually through all four compilation stages (<code>-E</code>, <code>-S</code>, <code>-c</code>, link), inspect real byte sizes and RAM addresses on your machine, and rescue a broken teammate file with six classic Chapter 1 bugs.</p>

<h3>🎬 Scenario</h3>
<p>It is week 1 of PRF192, and two real goals sit ahead of you. First, the <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-final-exam-pe">PRF192 Practical Exam (PE)</a> is an 85-minute, machine-graded exam (30% of the course, coursework column, checking CLO2–CLO8) where your C code is compiled and judged character-by-character against expected output — one stray space or a non-zero exit code fails a test. Second, your team is bootstrapping the C console/firmware prototype for <strong>LabFlow</strong> (the FPTU lab booking and IoT equipment lending project), and a teammate just pushed a broken report file that refuses to compile.</p>
<p>Before starting, make sure you have reviewed all five Chapter 1 foundations: <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-0a-slides-nhap-mon-lap-trinh">1.0a — Programming basics, hardware, data units &amp; memory addressing (slides 1–23)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-0b-slides-bien-dich-cau-truc-c">1.0b — Languages, 4-stage compiler &amp; C program structure (slides 24–45)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-1-lap-trinh-la-gi">1.1 — What is programming?</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-2-phat-trien-phan-mem">1.2 — Software development steps &amp; compile vs. interpret</a>, and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-3-cau-truc-chuong-trinh-c">1.3 — Structure of a C program</a>. Estimated time: <strong>60–80 minutes</strong>.</p>

<div class="callout ok"><p><strong>Everyday mental models before you touch the keyboard:</strong></p>
<ul>
<li><strong>Compiler vs. Interpreter:</strong> A <em>compiler</em> (C) translates an entire technical manual into your language once so you can read it at top speed forever — but if the author edits one page, you must reprint the book (recompile!). An <em>interpreter</em> (Python) is a live translator reading one sentence at a time during every meeting.</li>
<li><strong>The 4-stage compilation pipeline (P-C-A-L):</strong> Think of publishing a book: <em>Preprocessing</em> (<code>-E</code> → <code>.i</code>) tapes appendices (<code>#include</code>) into the manuscript and erases sticky-note comments; <em>Compiling</em> (<code>-S</code> → <code>.s</code>) translates prose into printing-press instructions (assembly); <em>Assembling</em> (<code>-c</code> → <code>.o</code>) stamps metal binary plates; <em>Linking</em> binds your plates together with the standard library (<code>stdio</code>) into a finished book you can run.</li>
<li><strong>Data vs. Information:</strong> Eight light bulbs showing <code>0100 0001</code> are raw <em>data</em>. Read as a decimal number, they mean <code>65</code>; read through the ASCII table, they mean the letter <code>'A'</code>. The bits never changed — the <em>interpretation</em> (format specifier / type) created the <em>information</em>.</li>
</ul></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1 · q1.c</span><span class="lz-t">Check-in ticket &amp; exit code</span><span class="lz-d">4 components of a C file, exact PE <code>printf</code> formatting, and <code>return 0</code> vs. <code>return 1</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 2 · q2.c</span><span class="lz-t">Data vs. Information &amp; KB</span><span class="lz-d">Print the same byte as <code>%d</code> and <code>%c</code>, and convert KB to bytes (<code>×1024</code>) and bits (<code>×8</code>).</span></div>
<div class="lz-step"><span class="lz-k">Task 3 · q3.c</span><span class="lz-t">4-stage build pipeline</span><span class="lz-d">Compute 3-sample latency average and manually run <code>-E</code> → <code>-S</code> → <code>-c</code> → link.</span></div>
<div class="lz-step"><span class="lz-k">Task 4 · q4.c + probe.c</span><span class="lz-t">Memory budget &amp; RAM probe</span><span class="lz-d">Translate a 4-step algorithm to C, then observe real <code>sizeof</code> and ASLR RAM addresses.</span></div>
<div class="lz-step"><span class="lz-k">Task 5 · q5.c</span><span class="lz-t">Incident: 6 Chapter 1 bugs</span><span class="lz-d">Diagnose preprocessor, syntax, linker, and exit-code failures wave by wave.</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>After finishing this lab, you can honestly check off these core Chapter 1 skills:</p>
<ul>
<li>I can write, indent, compile, and run a standard C11 program (<code>#include &lt;stdio.h&gt;</code>, <code>int main(void)</code>, statements ending with <code>;</code>, <code>return 0;</code>) from the command line and verify its exit code.</li>
<li>I can explain and demonstrate with real files how <code>.c → .i → .s → .o → executable</code> works, including comment removal during preprocessing.</li>
<li>I can distinguish raw data from interpreted information (<code>%d</code> vs. <code>%c</code>), compute binary memory units using <code>1024</code> (never <code>1000</code>), and inspect platform-dependent <code>sizeof</code> values and RAM addresses (<code>&amp;x</code>).</li>
<li>I can read compiler and linker error messages (<code>file:line:col: error:</code>) calmly, separate Stage 2 compile errors from Stage 4 linker errors, and fix six classic Chapter 1 mistakes without guessing.</li>
</ul>
<div class="callout ok"><p><strong>Done when (whole lab):</strong></p><ul>
<li>All five programs <code>q1.c</code> through <code>q5.c</code> (plus <code>probe.c</code>) compile cleanly with <code>gcc -std=c11 -Wall -Wextra</code> producing <strong>0 errors and 0 warnings</strong>.</li>
<li>Running <code>bash cham.sh</code> passes <strong>12/12 tests</strong> (<code>KET QUA: 12/12 test DAT</code>).</li>
<li>You have generated and inspected <code>q3.i</code>, <code>q3.s</code>, and <code>q3.o</code> in Task 3, run <code>./probe</code> twice in Task 4B, and fixed all 6 bugs in <code>q5.c</code> in Task 5.</li>
</ul></div>

<h3>🧰 Setup</h3>
<p>You need a C11 compiler on your machine: <strong>Dev-C++</strong> (MinGW/TDM-GCC) or <strong>VS Code + MinGW-w64</strong> on Windows, Xcode Command Line Tools (<code>gcc</code>/<code>clang</code>) on macOS, or GCC on Linux. If you have not installed a compiler yet, complete <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-0-5-cai-dat-moi-truong">Lesson 0.5 — Installing Dev-C++ / VS Code</a> first, then confirm your compiler works with <code>gcc --version</code>.</p>
<p class="note-ct">All code, compiler errors, pipeline counts, and outputs in this lab were compiled and run for real on the authoring machine (<strong>macOS arm64, Apple clang 21.0.0</strong>, where <code>gcc</code> invokes clang). On Windows with <strong>GCC/MinGW (Dev-C++)</strong> or Linux GCC, warning/error wording will differ and some clang warnings may not appear — if a warning does not show up on GCC, inspect your code line by line and follow the 4 compilation stages. Also remember: when redirecting input from a file (<code>./q1 &lt; tests/q1-1.in</code>), typed characters are <em>not</em> echoed on screen; when you type manually in a terminal, you will see both your input and the program output.</p>

<p><strong>Step 1 — Build the complete starter kit directly in your terminal</strong> (macOS Terminal, Linux Terminal, or <strong>Git Bash</strong> on Windows). Copy and run this single script — it creates the <code>prf192-lab-1/</code> folder with all starter files (<code>q1.c</code>–<code>q5.c</code>, <code>probe.c</code>), the local PE-style grader (<code>cham.sh</code>), and all 12 test pairs (<code>tests/*.in</code> and <code>tests/*.ans</code>):</p>
<pre><code class="language-bash">mkdir -p prf192-lab-1/tests &amp;&amp; cd prf192-lab-1
cat &gt; cham.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
# May cham nho kieu PE cho Lab chuong 1 (chay tren macOS / Linux / Git Bash Windows)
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
 * Lab chuong 1 - Nhiem vu 1 (q1.c): Phieu check-in phong lab LabFlow
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q1 q1.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int roomCode;

    if (scanf("%d", &amp;roomCode) != 1) {
        return 1;
    }

    /*
     * TODO: In ra dung 4 dong (moi dong ket thuc bang '&#92;n', khong thua dau cach):
     * === LABFLOW CHECK-IN ===
     * Room: DE-&lt;roomCode&gt;
     * Course: PRF192 (C11)
     * Status: READY
     */

    (void)roomCode;
    return 0;
}
EOF
cat &gt; q2.c &lt;&lt;'EOF'
/*
 * Lab chuong 1 - Nhiem vu 2 (q2.c): Du lieu vs Thong tin &amp; Don vi bo nho
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q2 q2.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int code;
    long kilobytes;

    if (scanf("%d %ld", &amp;code, &amp;kilobytes) != 2) {
        return 1;
    }

    /*
     * TODO:
     * 1. Tinh bytes = kilobytes * 1024L va bits = bytes * 8L
     * 2. In dung 3 dong:
     *    Raw data (decimal): &lt;code&gt;
     *    Information (ASCII): &lt;ky tu ASCII cua code dung %c&gt;
     *    Buffer: &lt;kilobytes&gt; KB = &lt;bytes&gt; bytes (&lt;bits&gt; bits)
     */

    (void)code;
    (void)kilobytes;
    return 0;
}
EOF
cat &gt; q3.c &lt;&lt;'EOF'
/*
 * Lab chuong 1 - Nhiem vu 3 (q3.c): Do tre trung binh &amp; Day chuyen bien dich 4 buoc
 * LABFLOW_PIPELINE_MARKER (comment nay se bien mat sau buoc tien xu ly -E)
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q3 q3.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    double s1, s2, s3;
    double avg;

    if (scanf("%lf %lf %lf", &amp;s1, &amp;s2, &amp;s3) != 3) {
        return 1;
    }

    /*
     * TODO:
     * 1. Tinh avg = (s1 + s2 + s3) / 3.0;
     * 2. In dung 2 dong (so thuc 2 chu so thap phan %.2f):
     *    Samples: &lt;s1&gt;, &lt;s2&gt;, &lt;s3&gt;
     *    Average latency: &lt;avg&gt; ms
     */

    (void)s1;
    (void)s2;
    (void)s3;
    (void)avg;
    return 0;
}
EOF
cat &gt; q4.c &lt;&lt;'EOF'
/*
 * Lab chuong 1 - Nhiem vu 4 (q4.c): Uoc tinh bo nho log thiet bi LabFlow
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q4 q4.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    long numDevices;
    long recordsPerDay;
    long bytesPerRecord;

    if (scanf("%ld %ld %ld", &amp;numDevices, &amp;recordsPerDay, &amp;bytesPerRecord) != 3) {
        return 1;
    }

    /*
     * TODO:
     * 1. Tinh totalBytes = numDevices * recordsPerDay * bytesPerRecord;
     * 2. Tinh totalBits  = totalBytes * 8L;
     * 3. Tinh sizeKB     = (double)totalBytes / 1024.0;
     * 4. Tinh sizeMB     = sizeKB / 1024.0;
     * 5. In dung 3 dong:
     *    Total: &lt;totalBytes&gt; bytes (&lt;totalBits&gt; bits)
     *    Size KB: &lt;sizeKB %.2f&gt; KB
     *    Size MB: &lt;sizeMB %.2f&gt; MB
     */

    (void)numDevices;
    (void)recordsPerDay;
    (void)bytesPerRecord;
    return 0;
}
EOF
cat &gt; probe.c &lt;&lt;'EOF'
/*
 * Lab chuong 1 - Nhiem vu 4B (probe.c): Quan sat sizeof va dia chi RAM
 * Bien dich: gcc -std=c11 -Wall -Wextra -o probe probe.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int sensorId = 101;
    int sampleCount = 240;

    printf("sizeof(char)   = %d byte&#92;n", (int)sizeof(char));
    printf("sizeof(int)    = %d bytes&#92;n", (int)sizeof(int));
    printf("sizeof(long)   = %d bytes&#92;n", (int)sizeof(long));
    printf("sizeof(double) = %d bytes&#92;n", (int)sizeof(double));
    printf("sizeof(void *) = %d bytes&#92;n", (int)sizeof(void *));
    printf("sensorId    value = %d | address = %p&#92;n", sensorId, (void *)&amp;sensorId);
    printf("sampleCount value = %d | address = %p&#92;n", sampleCount, (void *)&amp;sampleCount);
    return 0;
}
EOF
cat &gt; q5.c &lt;&lt;'EOF'
/*
 * Lab chuong 1 - Nhiem vu 5 (q5.c): Bao cao thiet bi LabFlow
 * Tep nay do dong doi gui len nhung BI LOI (6 loi kinh dien Chuong 1).
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q5 q5.c
 */

/* Tam an ghi chu cu: /* v1.0 - nhap 2 so nguyen */ cap nhat cho LabFlow */

int Main(void) {
    int totalKits;
    int borrowedKits;
    int availableKits;

    if (scanf("%d %d", &amp;totalKits, &amp;borrowedKits) != 2) {
        return 1;
    }

    availableKits = totalKits - borrowedKits;

    Printf("=== LABFLOW DAILY REPORT ===&#92;n");
    printf("Total: %d | Borrowed: %d&#92;n", totalKits, borrowedKits)
    printf("Available: %d&#92;n", availableKits);

    return 1;
}
EOF
cat &gt; tests/q1-1.in &lt;&lt;'EOF'
204
EOF
cat &gt; tests/q1-1.ans &lt;&lt;'EOF'
=== LABFLOW CHECK-IN ===
Room: DE-204
Course: PRF192 (C11)
Status: READY
EOF
cat &gt; tests/q1-2.in &lt;&lt;'EOF'
405
EOF
cat &gt; tests/q1-2.ans &lt;&lt;'EOF'
=== LABFLOW CHECK-IN ===
Room: DE-405
Course: PRF192 (C11)
Status: READY
EOF
cat &gt; tests/q2-1.in &lt;&lt;'EOF'
65 4
EOF
cat &gt; tests/q2-1.ans &lt;&lt;'EOF'
Raw data (decimal): 65
Information (ASCII): A
Buffer: 4 KB = 4096 bytes (32768 bits)
EOF
cat &gt; tests/q2-2.in &lt;&lt;'EOF'
84 16
EOF
cat &gt; tests/q2-2.ans &lt;&lt;'EOF'
Raw data (decimal): 84
Information (ASCII): T
Buffer: 16 KB = 16384 bytes (131072 bits)
EOF
cat &gt; tests/q2-3.in &lt;&lt;'EOF'
48 1
EOF
cat &gt; tests/q2-3.ans &lt;&lt;'EOF'
Raw data (decimal): 48
Information (ASCII): 0
Buffer: 1 KB = 1024 bytes (8192 bits)
EOF
cat &gt; tests/q3-1.in &lt;&lt;'EOF'
12.5 15.0 17.5
EOF
cat &gt; tests/q3-1.ans &lt;&lt;'EOF'
Samples: 12.50, 15.00, 17.50
Average latency: 15.00 ms
EOF
cat &gt; tests/q3-2.in &lt;&lt;'EOF'
8.2 9.4 10.6
EOF
cat &gt; tests/q3-2.ans &lt;&lt;'EOF'
Samples: 8.20, 9.40, 10.60
Average latency: 9.40 ms
EOF
cat &gt; tests/q3-3.in &lt;&lt;'EOF'
10 15 22
EOF
cat &gt; tests/q3-3.ans &lt;&lt;'EOF'
Samples: 10.00, 15.00, 22.00
Average latency: 15.67 ms
EOF
cat &gt; tests/q4-1.in &lt;&lt;'EOF'
10 256 200
EOF
cat &gt; tests/q4-1.ans &lt;&lt;'EOF'
Total: 512000 bytes (4096000 bits)
Size KB: 500.00 KB
Size MB: 0.49 MB
EOF
cat &gt; tests/q4-2.in &lt;&lt;'EOF'
32 512 128
EOF
cat &gt; tests/q4-2.ans &lt;&lt;'EOF'
Total: 2097152 bytes (16777216 bits)
Size KB: 2048.00 KB
Size MB: 2.00 MB
EOF
cat &gt; tests/q5-1.in &lt;&lt;'EOF'
25 9
EOF
cat &gt; tests/q5-1.ans &lt;&lt;'EOF'
=== LABFLOW DAILY REPORT ===
Total: 25 | Borrowed: 9
Available: 16
EOF
cat &gt; tests/q5-2.in &lt;&lt;'EOF'
40 40
EOF
cat &gt; tests/q5-2.ans &lt;&lt;'EOF'
=== LABFLOW DAILY REPORT ===
Total: 40 | Borrowed: 40
Available: 0
EOF
chmod +x cham.sh</code></pre>

<div class="callout warn"><p><strong>Windows without Git Bash (Dev-C++ / Command Prompt):</strong> Create a short path folder without spaces such as <code>C:&#92;prf192&#92;lab1</code> and a subfolder <code>tests</code> inside it. For each file in the script above (<code>q1.c</code>–<code>q5.c</code>, <code>probe.c</code>, and every <code>tests&#92;*.in</code> / <code>tests&#92;*.ans</code>), create it in Dev-C++ (<em>File → New → Source File</em>, save with exact <code>.c</code> extension, never <code>.cpp</code>) or Notepad (<em>Save as type: All Files</em> so Windows does not secretly append <code>.txt</code>), paste the exact content between <code>EOF</code> markers, then compile and check in Command Prompt:</p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q1.exe q1.c
q1.exe &lt; tests&#92;q1-1.in &gt; my.out
echo %ERRORLEVEL%
fc my.out tests&#92;q1-1.ans</code></pre>
<p>Check <code>echo %ERRORLEVEL%</code> <strong>immediately after</strong> running <code>q1.exe</code> (in <code>cmd.exe</code>, <code>%ERRORLEVEL%</code> always holds the exit code of the immediately preceding command — running it after <code>fc</code> would only show <code>fc</code>'s status and miss a wrong <code>return 1;</code> such as Bug 6 in <code>q5.c</code>). A test passes only when <code>echo %ERRORLEVEL%</code> prints <code>0</code> first <strong>and</strong> <code>fc</code> then reports <code>FC: no differences encountered</code>.</p></div>

<p>After running the setup script, your directory layout inside <code>prf192-lab-1/</code> looks like this:</p>
<pre><code class="language-text">prf192-lab-1/
├── cham.sh          # local PE-style grader (compiles, checks exit code 0, diffs output)
├── q1.c             # starter template with TODO (Task 1)
├── q2.c             # starter template with TODO (Task 2)
├── q3.c             # starter template with TODO (Task 3)
├── q4.c             # starter template with TODO (Task 4A)
├── probe.c          # ready-to-run sizeof &amp; RAM address inspector (Task 4B)
├── q5.c             # deliberately broken teammate file with 6 bugs (Task 5)
└── tests/
    ├── q1-1.in  q1-1.ans  q1-2.in  q1-2.ans
    ├── q2-1.in  q2-1.ans  q2-2.in  q2-2.ans  q2-3.in  q2-3.ans
    ├── q3-1.in  q3-1.ans  q3-2.in  q3-2.ans  q3-3.in  q3-3.ans
    ├── q4-1.in  q4-1.ans  q4-2.in  q4-2.ans
    └── q5-1.in  q5-1.ans  q5-2.in  q5-2.ans</code></pre>

<p>Verify your compiler and run a baseline check on the starter templates before editing anything (<code>q1.c</code>–<code>q4.c</code> compile cleanly with 0 warnings and fail all 10 tests until you fill the <code>TODO</code> blocks):</p>
<pre><code class="language-bash">gcc --version
bash cham.sh q1 q2 q3 q4</code></pre>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Preprocessing (<code>-E</code> → <code>.i</code>)</span><span class="lz-v">Pure text step: pastes <code>#include &lt;stdio.h&gt;</code> into your file, expands macros, and strips all comments (<code>/* */</code> and <code>//</code>). Still plain C text, now hundreds of lines long.</span></div>
<div class="lz-layer"><span class="lz-k">2. Compiling (<code>-S</code> → <code>.s</code>)</span><span class="lz-v">Checks C syntax &amp; semantics (missing <code>;</code>, undeclared names) and translates preprocessed C into human-readable CPU assembly instructions.</span></div>
<div class="lz-layer"><span class="lz-k">3. Assembling (<code>-c</code> → <code>.o</code>)</span><span class="lz-v">Converts assembly mnemonics into binary machine code (opcodes + operands) stored in an object file; library calls like <code>printf</code> remain blank placeholders.</span></div>
<div class="lz-layer"><span class="lz-k">4. Linking (<code>gcc q.o -o q</code>)</span><span class="lz-v">Combines your <code>.o</code> file with the C standard library, resolves <code>printf</code>/<code>scanf</code>, and wires <code>main</code> as the program entry point. Missing <code>main</code> fails right here.</span></div>
<div class="lz-layer"><span class="lz-k">5. Execution (<code>./q</code>)</span><span class="lz-v">Outside the 4 build stages: the OS loads the binary into RAM, CPU executes instructions sequentially from <code>main</code>, and receives the exit status from <code>return 0;</code>.</span></div>
</div>

<h3>🛠 Tasks</h3>
<p><strong>PE machine-grading I/O rule:</strong> Just like the automated PE judge, do <strong>not</strong> print extra prompt sentences such as <code>"Enter room code: "</code> in <code>q1.c</code>–<code>q5.c</code>. Print <em>only</em> the exact specified lines with a newline <code>&#92;n</code> at the end of every line and no trailing spaces. Note that starter files already provide the <code>scanf</code> input block (you will learn variable types and <code>scanf</code> in depth in <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-3-scanf-printf">Chapter 2</a>); focus here on Chapter 1 program structure, exact output, build stages, data representation, and error diagnosis.</p>

<h4>Task 1 — LabFlow check-in ticket &amp; OS exit codes (<code>q1.c</code>)</h4>
<p><strong>Why this task:</strong> Practises the four mandatory parts of a C program (<code>#include &lt;stdio.h&gt;</code>, <code>int main(void)</code>, sequential statements ending in <code>;</code> inside <code>&#123; &#125;</code>, and <code>return 0;</code>), clean 4-space indentation, and verifying OS exit codes from <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-1-lap-trinh-la-gi">1.1</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-3-cau-truc-chuong-trinh-c">1.3</a>, and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-0b-slides-bien-dich-cau-truc-c">1.0b (slides 24, 38–39, 44)</a>.</p>
<p><strong>Specification:</strong> Starter <code>q1.c</code> already reads an integer <code>roomCode</code> (and returns exit code <code>1</code> if input is not a valid integer — the robustness pattern from <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-0a-slides-nhap-mon-lap-trinh">1.0a slide 11</a>). Replace the <code>TODO</code> block (and remove <code>(void)roomCode;</code>) so the program prints <strong>exactly 4 lines</strong>, each ending with <code>&#92;n</code>:</p>
<ul>
<li>Line 1: <code>=== LABFLOW CHECK-IN ===</code></li>
<li>Line 2: <code>Room: DE-&lt;roomCode&gt;</code> (using <code>%d</code>)</li>
<li>Line 3: <code>Course: PRF192 (C11)</code></li>
<li>Line 4: <code>Status: READY</code></li>
</ul>
<p>Sample inputs (<code>tests/q1-1.in</code> and <code>tests/q1-2.in</code>):</p>
<pre><code class="language-text"># tests/q1-1.in
204
# tests/q1-2.in
405</code></pre>
<p>Compile, run both tests, and inspect how the OS sees <code>return 0;</code> vs. <code>return 1;</code>:</p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q1 q1.c
./q1 &lt; tests/q1-1.in
./q1 &lt; tests/q1-2.in
./q1 &lt; tests/q1-1.in &gt;/dev/null; echo "exit_ok=$?"
printf 'abc&#92;n' | ./q1; echo "exit_err=$?"
bash cham.sh q1</code></pre>
<p><strong>On Windows Command Prompt (without Git Bash):</strong> Unix syntax such as <code>/dev/null</code>, <code>printf</code>, and <code>$?</code> is not recognized in <code>cmd.exe</code>. Instead, run <code>q1.exe &lt; tests&#92;q1-1.in</code> followed immediately by <code>echo %ERRORLEVEL%</code> (expect <code>0</code>), and test invalid input with <code>echo abc | q1.exe</code> followed immediately by <code>echo %ERRORLEVEL%</code> (expect <code>1</code>).</p>
<p>Expected outputs for <code>q1-1.in</code>, <code>q1-2.in</code>, and the exit-code check:</p>
<div class="out">=== LABFLOW CHECK-IN ===
Room: DE-204
Course: PRF192 (C11)
Status: READY</div>
<div class="out">=== LABFLOW CHECK-IN ===
Room: DE-405
Course: PRF192 (C11)
Status: READY</div>
<div class="out">exit_ok=0
exit_err=1</div>
<p><strong>Done when:</strong> <code>bash cham.sh q1</code> passes <code>2/2</code> tests (or on Windows CMD, both tests match with <code>fc</code>) with 0 compiler warnings, valid input produces exit code <code>0</code>, and invalid text input (<code>abc</code>) produces exit code <code>1</code>.</p>

<h4>Task 2 — Data vs. Information &amp; binary memory units (<code>q2.c</code>)</h4>
<p><strong>Why this task:</strong> Turns two of the most tested ideas in <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-0a-slides-nhap-mon-lap-trinh">1.0a (slides 5, 18, 21)</a> into running C code: (1) the exact same byte value produces different <em>information</em> when interpreted as an integer (<code>%d</code>) versus an ASCII character (<code>%c</code>), and (2) memory units jump by <code>1024</code> (<code>2^10</code>), never <code>1000</code>, with <code>1 byte = 8 bits</code>.</p>
<p><strong>Specification:</strong> Starter <code>q2.c</code> reads two values: an integer ASCII byte code <code>code</code> and a buffer size <code>kilobytes</code> (<code>long</code>). Complete the <code>TODO</code> block to compute <code>long bytes = kilobytes * 1024L;</code> and <code>long bits = bytes * 8L;</code>, then print exactly 3 lines:</p>
<ul>
<li>Line 1: <code>Raw data (decimal): &lt;code&gt;</code> (using <code>%d</code>)</li>
<li>Line 2: <code>Information (ASCII): &lt;char&gt;</code> (using <code>%c</code> on the <em>same</em> variable <code>code</code>)</li>
<li>Line 3: <code>Buffer: &lt;kilobytes&gt; KB = &lt;bytes&gt; bytes (&lt;bits&gt; bits)</code> (using <code>%ld</code>)</li>
</ul>
<p>Sample inputs (<code>tests/q2-1.in</code>, <code>tests/q2-2.in</code>, and <code>tests/q2-3.in</code> — notice <code>48</code> is the ASCII character <code>'0'</code>, not the numeric zero!):</p>
<pre><code class="language-text"># tests/q2-1.in
65 4
# tests/q2-2.in
84 16
# tests/q2-3.in
48 1</code></pre>
<p>Compile and grade Task 2:</p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q2 q2.c
./q2 &lt; tests/q2-1.in
bash cham.sh q2</code></pre>
<p>Expected outputs for <code>q2-1.in</code>, <code>q2-2.in</code>, and <code>q2-3.in</code>:</p>
<div class="out">Raw data (decimal): 65
Information (ASCII): A
Buffer: 4 KB = 4096 bytes (32768 bits)</div>
<div class="out">Raw data (decimal): 84
Information (ASCII): T
Buffer: 16 KB = 16384 bytes (131072 bits)</div>
<div class="out">Raw data (decimal): 48
Information (ASCII): 0
Buffer: 1 KB = 1024 bytes (8192 bits)</div>
<p><strong>Done when:</strong> <code>bash cham.sh q2</code> passes <code>3/3</code> tests with 0 warnings, and you can explain why byte <code>48</code> prints <code>0</code> under <code>%c</code> and why <code>1 KB</code> equals <code>1024</code> bytes (<code>8192</code> bits), not <code>1000</code>.</p>

<h4>Task 3 — Walk the 4-stage compilation pipeline by hand (<code>q3.c</code>)</h4>
<p><strong>Why this task:</strong> In <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-2-phat-trien-phan-mem">1.2</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-0b-slides-bien-dich-cau-truc-c">1.0b (slides 31–33, 37, 43)</a>, the 4-stage pipeline <code>.c → .i → .s → .o → executable</code> is the #1 theory concept of Chapter 1. Instead of memorizing slide bullet points, you will write a LabFlow sensor-latency average program (mirroring the 3-number average algorithm in <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-0a-slides-nhap-mon-lap-trinh">1.0a slide 7</a>) and run each of the four build tools yourself.</p>
<p><strong>Part A — Implement <code>q3.c</code>:</strong> Starter <code>q3.c</code> reads three floating-point latencies <code>s1</code>, <code>s2</code>, <code>s3</code> (<code>double</code>) and contains the comment marker <code>LABFLOW_PIPELINE_MARKER</code> at the top. Compute <code>avg = (s1 + s2 + s3) / 3.0;</code> and print exactly 2 lines with 2 decimal places (<code>%.2f</code>):</p>
<ul>
<li>Line 1: <code>Samples: &lt;s1&gt;, &lt;s2&gt;, &lt;s3&gt;</code></li>
<li>Line 2: <code>Average latency: &lt;avg&gt; ms</code></li>
</ul>
<p>Sample inputs (<code>tests/q3-1.in</code>, <code>tests/q3-2.in</code>, <code>tests/q3-3.in</code>):</p>
<pre><code class="language-text"># tests/q3-1.in
12.5 15.0 17.5
# tests/q3-2.in
8.2 9.4 10.6
# tests/q3-3.in
10 15 22</code></pre>
<p>Compile and grade Part A first to verify <code>q3.c</code> before stepping through the manual 4-stage pipeline:</p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q3 q3.c
./q3 &lt; tests/q3-1.in
bash cham.sh q3</code></pre>
<p>Expected outputs for the three test files:</p>
<div class="out">Samples: 12.50, 15.00, 17.50
Average latency: 15.00 ms</div>
<div class="out">Samples: 8.20, 9.40, 10.60
Average latency: 9.40 ms</div>
<div class="out">Samples: 10.00, 15.00, 22.00
Average latency: 15.67 ms</div>

<p><strong>Part B — Execute all 4 compilation stages manually and inspect the intermediate files:</strong></p>
<pre><code class="language-bash">gcc -std=c11 -E q3.c -o q3.i          # Stage 1: Preprocessing (.c -&gt; .i)
gcc -std=c11 -S q3.i -o q3.s          # Stage 2: Compiling (.i -&gt; .s assembly)
gcc -std=c11 -c q3.s -o q3.o          # Stage 3: Assembling (.s -&gt; .o binary object)
gcc q3.o -o q3_pipe                   # Stage 4: Linking (.o + libc -&gt; executable)
wc -l q3.c q3.i q3.s
echo "grep marker in q3.c: $(grep -c LABFLOW_PIPELINE_MARKER q3.c)"
echo "grep marker in q3.i: $(grep -c LABFLOW_PIPELINE_MARKER q3.i || true)"
./q3_pipe &lt; tests/q3-1.in</code></pre>
<p><strong>On Windows Command Prompt / Dev-C++ (without Git Bash):</strong> The four <code>gcc</code> commands (<code>-E</code>, <code>-S</code>, <code>-c</code>, and <code>gcc q3.o -o q3_pipe.exe</code>) work identically, while Unix utilities <code>wc</code> and <code>grep</code> are not built into <code>cmd.exe</code>. Instead, open <code>q3.i</code> and <code>q3.s</code> in Dev-C++ or VS Code to inspect their line counts and search (<code>Ctrl+F</code>) for <code>LABFLOW_PIPELINE_MARKER</code> — or run <code>find /c "LABFLOW_PIPELINE_MARKER" q3.c</code> and <code>find /c "LABFLOW_PIPELINE_MARKER" q3.i</code> in Command Prompt — then run <code>q3_pipe.exe &lt; tests&#92;q3-1.in</code>.</p>
<p>Real output measured on the authoring machine (macOS arm64, Apple clang 21.0.0 — your line counts in <code>q3.i</code> and <code>q3.s</code> will differ by OS header files and CPU architecture, because Windows MinGW / Linux headers have different lengths, but <code>q3.i</code> will always jump to hundreds of lines and <code>grep</code> on <code>q3.i</code> will always be <code>0</code>):</p>
<div class="out">      22 q3.c
     588 q3.i
      76 q3.s
     686 total
grep marker in q3.c: 1
grep marker in q3.i: 0
Samples: 12.50, 15.00, 17.50
Average latency: 15.00 ms</div>
<p>Look closely at what just happened: your tiny 22-line <code>q3.c</code> ballooned to 588 lines in <code>q3.i</code> because the preprocessor pasted <code>&lt;stdio.h&gt;</code> straight into the top of the file, and <code>LABFLOW_PIPELINE_MARKER</code> dropped from <code>1</code> to <code>0</code> because comments never even reach Stage 2! (You will revisit multi-file linking and Makefiles in <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-n4-1-du-an-c">N4.1 — Multi-file C projects</a>.)</p>
<p><strong>Done when:</strong> <code>bash cham.sh q3</code> passes <code>3/3</code> tests (or <code>fc</code> + <code>%ERRORLEVEL% == 0</code> on Windows CMD) with 0 warnings, all four intermediate/output files (<code>q3.i</code>, <code>q3.s</code>, <code>q3.o</code>, <code>q3_pipe</code> / <code>q3_pipe.exe</code>) exist, you have confirmed <code>LABFLOW_PIPELINE_MARKER</code> is no longer in <code>q3.i</code> (using <code>grep</code>, <code>find /c</code>, or opening the file in an editor), and <code>./q3_pipe &lt; tests/q3-1.in</code> (Windows CMD: <code>q3_pipe.exe &lt; tests&#92;q3-1.in</code>) prints <code>Average latency: 15.00 ms</code>.</p>

<h4>Task 4 — Algorithm to C (<code>q4.c</code>) + Real Hardware &amp; RAM Probe (<code>probe.c</code>)</h4>
<p><strong>Why this task:</strong> Combines the 5-step development workflow (<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-2-phat-trien-phan-mem">1.2</a>) with memory units, portability (<code>sizeof</code>), and unique byte addressing (<code>&amp;x</code> and <code>%p</code>) from <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-0a-slides-nhap-mon-lap-trinh">1.0a (slides 10, 19–21)</a>.</p>
<p><strong>Part A — LabFlow daily log storage estimator (<code>q4.c</code>):</strong> Before coding, read the 4-step algorithm:</p>
<ol>
<li>Read three positive <code>long</code> integers: <code>numDevices</code>, <code>recordsPerDay</code>, and <code>bytesPerRecord</code> (already read in starter <code>q4.c</code>).</li>
<li>Compute <code>totalBytes = numDevices * recordsPerDay * bytesPerRecord;</code> and <code>totalBits = totalBytes * 8L;</code>.</li>
<li>Convert to binary kilobytes and megabytes using <code>1024.0</code> (floating-point division, not integer division!): <code>sizeKB = (double)totalBytes / 1024.0;</code> and <code>sizeMB = sizeKB / 1024.0;</code>.</li>
<li>Print exactly 3 lines:
  <code>Total: &lt;totalBytes&gt; bytes (&lt;totalBits&gt; bits)</code>,
  <code>Size KB: &lt;sizeKB %.2f&gt; KB</code>, and
  <code>Size MB: &lt;sizeMB %.2f&gt; MB</code>.</li>
</ol>
<p>Sample inputs (<code>tests/q4-1.in</code> and <code>tests/q4-2.in</code>):</p>
<pre><code class="language-text"># tests/q4-1.in
10 256 200
# tests/q4-2.in
32 512 128</code></pre>
<p>Expected outputs:</p>
<div class="out">Total: 512000 bytes (4096000 bits)
Size KB: 500.00 KB
Size MB: 0.49 MB</div>
<div class="out">Total: 2097152 bytes (16777216 bits)
Size KB: 2048.00 KB
Size MB: 2.00 MB</div>

<p><strong>Part B — Observe real byte sizes and RAM addresses on your machine (<code>probe.c</code>):</strong> Compile and run the ready-made <code>probe.c</code> <strong>twice</strong> back-to-back (on Windows CMD: compile with <code>-o probe.exe</code> and run <code>probe.exe</code> twice):</p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o probe probe.c
echo "--- Run 1 ---" &amp;&amp; ./probe
echo "--- Run 2 ---" &amp;&amp; ./probe</code></pre>
<p>Real output measured on the authoring machine (macOS arm64, Apple clang 21.0.0 — your <code>sizeof(long)</code>, <code>sizeof(void *)</code>, and hex addresses <em>will differ</em> on Windows/Linux and on every run):</p>
<div class="out">--- Run 1 ---
sizeof(char)   = 1 byte
sizeof(int)    = 4 bytes
sizeof(long)   = 8 bytes
sizeof(double) = 8 bytes
sizeof(void *) = 8 bytes
sensorId    value = 101 | address = 0x16cf25758
sampleCount value = 240 | address = 0x16cf25754
--- Run 2 ---
sizeof(char)   = 1 byte
sizeof(int)    = 4 bytes
sizeof(long)   = 8 bytes
sizeof(double) = 8 bytes
sizeof(void *) = 8 bytes
sensorId    value = 101 | address = 0x16bde5758
sampleCount value = 240 | address = 0x16bde5754</div>
<p>Inspect three real hardware facts proven right in front of your eyes:</p>
<ul>
<li><strong>Portability (<code>1.0a</code> slides 10 &amp; 19):</strong> On macOS/Linux 64-bit, <code>sizeof(long)</code> is <code>8</code> bytes, whereas on 64-bit Windows (MinGW), <code>sizeof(long)</code> is <code>4</code> bytes! Never hardcode type sizes — always ask with <code>sizeof</code>.</li>
<li><strong>Unique byte addressing (<code>1.0a</code> slide 21):</strong> <code>sensorId</code> (<code>0x16cf25758</code>) and <code>sampleCount</code> (<code>0x16cf25754</code>) sit at <em>different</em> RAM addresses, 4 bytes apart (matching <code>sizeof(int) = 4</code>). You will master <code>&amp;</code> and pointers in <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-1-con-tro">Chapter 6</a>.</li>
<li><strong>Why addresses changed between Run 1 and Run 2:</strong> Modern operating systems apply <strong>ASLR (Address Space Layout Randomization)</strong> — shuffling memory addresses on every launch so attackers cannot jump directly to a hardcoded RAM address during memory-corruption exploits!</li>
</ul>
<p><strong>Done when:</strong> <code>bash cham.sh q4</code> passes <code>2/2</code> tests with 0 warnings, and running <code>./probe</code> twice confirms <code>sizeof(char) == 1</code> and two distinct hex addresses for <code>sensorId</code> and <code>sampleCount</code>.</p>

<h4>Task 5 — 🚨 Incident &amp; debugging: fix six classic Chapter 1 bugs wave by wave (<code>q5.c</code>)</h4>
<p><strong>Why this task:</strong> On real teams and during the PE exam, fixing broken code fast matters just as much as writing new code. This task directly trains reading <code>file:line:col: error:</code> diagnostics, separating Stage 1/2 compiler errors from Stage 4 linker errors, and checking exit codes (<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-0b-slides-bien-dich-cau-truc-c">1.0b slides 31, 37, 39, 43–44</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-1-lap-trinh-la-gi">1.1</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-3-cau-truc-chuong-trinh-c">1.3</a>, previewing <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-n1-1-debug">N1.1 — Debugging</a>).</p>
<p><strong>The incident:</strong> A teammate submitted <code>q5.c</code> for LabFlow's daily equipment report (read <code>totalKits</code> and <code>borrowedKits</code>, compute <code>availableKits = totalKits - borrowedKits</code>, print a 3-line report, and exit with status <code>0</code>). It fails to build. Here is <code>q5.c</code> with exact line numbers:</p>
<pre><code class="language-c"> 1 | /*
 2 |  * Lab chuong 1 - Nhiem vu 5 (q5.c): Bao cao thiet bi LabFlow
 3 |  * Tep nay do dong doi gui len nhung BI LOI (6 loi kinh dien Chuong 1).
 4 |  * Bien dich: gcc -std=c11 -Wall -Wextra -o q5 q5.c
 5 |  */
 6 | 
 7 | /* Tam an ghi chu cu: /* v1.0 - nhap 2 so nguyen */ cap nhat cho LabFlow */
 8 | 
 9 | int Main(void) {
10 |     int totalKits;
11 |     int borrowedKits;
12 |     int availableKits;
13 | 
14 |     if (scanf("%d %d", &amp;totalKits, &amp;borrowedKits) != 2) {
15 |         return 1;
16 |     }
17 | 
18 |     availableKits = totalKits - borrowedKits;
19 | 
20 |     Printf("=== LABFLOW DAILY REPORT ===&#92;n");
21 |     printf("Total: %d | Borrowed: %d&#92;n", totalKits, borrowedKits)
22 |     printf("Available: %d&#92;n", availableKits);
23 | 
24 |     return 1;
25 | }</code></pre>

<p><strong>Wave 1 — Compile the broken starter file as-is:</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q5 q5.c</code></pre>
<p>Real output on Apple clang 21.0.0 (on GCC/MinGW wording differs, but it also breaks on line 7):</p>
<div class="out">q5.c:7:23: warning: '/*' within block comment [-Wcomment]
    7 | /* Tam an ghi chu cu: /* v1.0 - nhap 2 so nguyen */ cap nhat cho LabFlow */
      |                       ^
q5.c:7:53: error: unknown type name 'cap'
    7 | /* Tam an ghi chu cu: /* v1.0 - nhap 2 so nguyen */ cap nhat cho LabFlow */
      |                                                     ^
q5.c:7:61: error: expected ';' after top level declarator
    7 | /* Tam an ghi chu cu: /* v1.0 - nhap 2 so nguyen */ cap nhat cho LabFlow */
      |                                                             ^
      |                                                             ;
1 warning and 2 errors generated.</div>
<p><strong>Your debugging mission (6 bugs across 4 waves):</strong> Follow the <strong>golden rule</strong> — always fix the <em>first</em> error from the top, save, and recompile! Fixing Wave 1 unlocks the rest of the file and reveals further errors wave by wave:</p>
<ul>
<li><strong>Wave 1 (Stage 1 — Preprocessing):</strong> a block-comment rule violation that leaks plain text into Stage 2 before the compiler even inspects the function body.</li>
<li><strong>Wave 2 (Stage 2 — Compiling):</strong> 3 classic declaration/syntax mistakes (missing standard header, wrong capitalization, missing statement terminator).</li>
<li><strong>Wave 3 (Stage 4 — Linking):</strong> Stage 2 passes with zero syntax errors, yet the linker fails because the program's entry point is missing.</li>
<li><strong>Wave 4 (Runtime / Grader check):</strong> the binary builds cleanly and prints the expected 3 lines, yet <code>bash cham.sh q5</code> (or checking <code>echo %ERRORLEVEL%</code> right after <code>q5.exe</code> on Windows CMD) rejects the exit status.</li>
</ul>
<p>Diagnose and fix each wave yourself first — only open <strong>Hint 2</strong> and <strong>Hint 3</strong> below if you get stuck on a wave and want to compare your compiler output against the real Wave 2–4 logs.</p>

<p>Expected outputs for <code>tests/q5-1.in</code> (<code>25 9</code>) and <code>tests/q5-2.in</code> (<code>40 40</code>) once all 6 bugs are fixed:</p>
<div class="out">=== LABFLOW DAILY REPORT ===
Total: 25 | Borrowed: 9
Available: 16</div>
<div class="out">=== LABFLOW DAILY REPORT ===
Total: 40 | Borrowed: 40
Available: 0</div>
<p><strong>Done when:</strong> All 6 bugs in <code>q5.c</code> are fixed, <code>gcc -std=c11 -Wall -Wextra -o q5 q5.c</code> produces 0 errors and 0 warnings, and running <code>bash cham.sh</code> reports <code>KET QUA: 12/12 test DAT</code>.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — Editing <code>.c</code> and re-running the old binary without recompiling.</strong> Because C is a <em>compiled</em> language (<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-2-phat-trien-phan-mem">1.2</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-0b-slides-bien-dich-cau-truc-c">1.0b slide 43</a>), saving <code>q1.c</code> does <strong>not</strong> update <code>./q1</code> (or <code>q1.exe</code>). Students edit a typo, forget to save or forget to run <code>gcc</code> again, run the stale executable, see the exact same wrong output, and think "C is broken!". Fix: always <strong>Save → Compile → Run</strong> (or run <code>bash cham.sh q1</code>, which always recompiles first).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Saving a C file as <code>.cpp</code> or <code>.c.txt</code>, or writing code in Word/Google Docs.</strong> Saving as <code>q1.cpp</code> makes Dev-C++ invoke the C++ compiler, which follows different rules than strict C11 on the PE judge. Saving from Notepad without selecting <em>All Files</em> creates <code>q1.c.txt</code>, causing <code>No such file or directory</code> when you run <code>gcc q1.c</code>. Copying from Word replaces straight quotes <code>"</code> with curly quotes <code>“ ”</code>, triggering bizarre syntax errors. Fix: turn on file extensions in File Explorer, use VS Code or Dev-C++ with <code>.c</code>, and always use plain straight quotes.</p></div>
<table>
<thead><tr><th>Symptom</th><th>Root cause</th><th>How to fix</th></tr></thead>
<tbody>
<tr><td><code>gcc: error: q1.c: No such file or directory</code></td><td>Terminal is in the wrong folder (e.g., home directory instead of <code>prf192-lab-1</code>), or file is named <code>q1.c.txt</code>.</td><td>Run <code>pwd</code> and <code>ls</code> (Windows CMD: <code>cd</code> and <code>dir</code>), then <code>cd</code> into <code>prf192-lab-1</code> and check exact filenames.</td></tr>
<tr><td><code>[SAI]</code> in <code>cham.sh</code> even though text looks identical</td><td>Missing trailing <code>&#92;n</code>, extra space at end of line, wrong letter case (<code>Ready</code> vs. <code>READY</code>), or extra prompt text like <code>"Nhap: "</code>.</td><td>Read the <code>diff</code> lines starting with <code>-</code> (expected) vs. <code>+</code> (yours) carefully and match every single character.</td></tr>
<tr><td><code>q2</code> prints <code>4000 bytes</code> instead of <code>4096 bytes</code></td><td>Multiplied by decimal SI <code>1000</code> instead of binary memory unit <code>1024</code> (<code>2^10</code>).</td><td>Always use <code>1024</code> (<code>1024L</code> / <code>1024.0</code>) for RAM/buffer KB and MB calculations in PRF192.</td></tr>
<tr><td><code>q4</code> prints <code>Size MB: 0.00 MB</code> for <code>512000</code> bytes</td><td>Divided integers (<code>totalBytes / 1024</code>) before converting to <code>double</code>, truncating the fractional part!</td><td>Cast first: <code>(double)totalBytes / 1024.0</code>, then <code>sizeKB / 1024.0</code> (you will study integer division deeply in Chapter 2–3).</td></tr>
<tr><td><code>[SAI MA THOAT] exit code = 1</code> even though output matches</td><td><code>main()</code> ended with <code>return 1;</code> instead of <code>return 0;</code> (or input failed).</td><td>Return <code>0</code> on normal completion; reserve non-zero values like <code>1</code> strictly for errors.</td></tr>
</tbody>
</table>

<h3>💡 Hints</h3>
<p>Try each task yourself first. Open one hint layer at a time only if you get stuck.</p>
<details><summary>Hint 1 — Mental checklist before coding each file</summary>
<ul>
<li><strong>Task 1:</strong> Count the 4 lines carefully: exact <code>===</code> (three equals signs on each side, one space around <code>LABFLOW CHECK-IN</code>), <code>DE-%d</code> with no space after the hyphen, and <code>&#92;n</code> at the end of all 4 <code>printf</code> calls.</li>
<li><strong>Task 2:</strong> You do <em>not</em> need a second variable to print the ASCII letter — reuse the exact same variable <code>code</code> with the <code>%c</code> format specifier so <code>printf</code> interprets that byte as an ASCII character, and compute bytes/bits with <code>1024L</code> and <code>8L</code>.</li>
<li><strong>Task 3:</strong> Divide by <code>3.0</code> (not integer <code>3</code>) and print with <code>%.2f</code>. For Part B, run the four commands <code>-E</code>, <code>-S</code>, <code>-c</code>, and link in exact order.</li>
<li><strong>Task 4:</strong> Keep <code>totalBytes</code> and <code>totalBits</code> as <code>long</code> (print with <code>%ld</code>), and compute <code>sizeKB</code>/<code>sizeMB</code> as <code>double</code> using <code>1024.0</code> (print with <code>%.2f</code>).</li>
<li><strong>Task 5:</strong> Fix errors from top to bottom and recompile after every fix — do not try to read error #10 before fixing error #1! Keep an eye on non-nesting <code>/* */</code> comments, the required <code>stdio.h</code> header, C case sensitivity (both function calls and the entry point), missing semicolons, and the final exit code.</li>
</ul>
</details>
<details><summary>Hint 2 — Exact printf formats (Tasks 1–4) &amp; Task 5 Wave 1–2 diagnosis</summary>
<pre><code class="language-c">/* Task 1 */
printf("=== LABFLOW CHECK-IN ===&#92;n");
printf("Room: DE-%d&#92;n", roomCode);

/* Task 2 */
bytes = kilobytes * 1024L;
bits = bytes * 8L;
printf("Information (ASCII): %c&#92;n", code);
printf("Buffer: %ld KB = %ld bytes (%ld bits)&#92;n", kilobytes, bytes, bits);

/* Task 3 */
avg = (s1 + s2 + s3) / 3.0;
printf("Samples: %.2f, %.2f, %.2f&#92;n", s1, s2, s3);

/* Task 4 */
sizeKB = (double)totalBytes / 1024.0;
sizeMB = sizeKB / 1024.0;</code></pre>
<p><strong>Task 5 — Wave 1 (Bug 1, line 7):</strong> C block comments <code>/* */</code> <em>do not nest</em> (<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-0b-slides-bien-dich-cau-truc-c">1.0b slide 37</a>). The preprocessor closed the comment at the <strong>first</strong> <code>*/</code>, leaking <code>cap nhat cho LabFlow */</code> into Stage 2 as broken C code. Remove the inner <code>/* ... */</code> delimiters and recompile to uncover <strong>Wave 2</strong> (measured on Apple clang 21.0.0):</p>
<div class="out">q5.c:14:9: error: call to undeclared library function 'scanf' with type 'int (const char *restrict, ...)'; ISO C99 and later do not support implicit function declarations [-Wimplicit-function-declaration]
   14 |     if (scanf("%d %d", &amp;totalKits, &amp;borrowedKits) != 2) {
      |         ^
q5.c:14:9: note: include the header &lt;stdio.h&gt; or explicitly provide a declaration for 'scanf'
q5.c:20:5: error: call to undeclared function 'Printf'; ISO C99 and later do not support implicit function declarations [-Wimplicit-function-declaration]
   20 |     Printf("=== LABFLOW DAILY REPORT ===&#92;n");
      |     ^
q5.c:21:5: error: call to undeclared library function 'printf' with type 'int (const char *, ...)'; ISO C99 and later do not support implicit function declarations [-Wimplicit-function-declaration]
   21 |     printf("Total: %d | Borrowed: %d&#92;n", totalKits, borrowedKits)
      |     ^
q5.c:21:5: note: include the header &lt;stdio.h&gt; or explicitly provide a declaration for 'printf'
q5.c:21:66: error: expected ';' after expression
   21 |     printf("Total: %d | Borrowed: %d&#92;n", totalKits, borrowedKits)
      |                                                                  ^
      |                                                                  ;
4 errors generated.</div>
<p><strong>Wave 2 diagnosis (Bugs 2, 3, 4):</strong> (2) add <code>#include &lt;stdio.h&gt;</code> at the top of <code>q5.c</code> so <code>scanf</code> and <code>printf</code> are declared; (3) change <code>Printf</code> to lowercase <code>printf</code> on line 20; (4) add the missing semicolon <code>;</code> at the end of line 21 (note: clang points to the end of line 21, while some other compilers point to the start of line 22 — always inspect both lines!).</p>
</details>
<details><summary>Hint 3 — Task 5 Wave 3–4 logs &amp; final clean-up checklist</summary>
<p><strong>Wave 3 (Bug 5 — Stage 4 Linker error):</strong> Once Bugs 1–4 are fixed, Stage 2 passes cleanly, yet compilation still fails at <strong>Stage 4 (Linking)</strong> (measured on Apple clang 21.0.0):</p>
<div class="out">Undefined symbols for architecture arm64:
  "_main", referenced from:
      &lt;initial-undefines&gt;
ld: symbol(s) not found for architecture arm64
clang: error: linker command failed with exit code 1 (use -v to see invocation)</div>
<p>Look at <code>ld: symbol(s) not found</code> for <code>_main</code> (on Windows/Linux GCC the linker prints a different linker error message with the same meaning: the <code>main</code> entry point is missing). Stage 2 succeeded because <code>int Main(void)</code> is a valid function name, but the linker specifically looks for lowercase <code>main</code>. Rename <code>Main</code> → <code>main</code> on line 9 and recompile.</p>
<p><strong>Wave 4 (Bug 6 — Wrong OS exit code):</strong> Now <code>q5.c</code> compiles with 0 warnings and prints the right 3 lines, yet <code>bash cham.sh q5</code> still fails:</p>
<div class="out">=== q5 (q5.c) ===
  [SAI MA THOAT] q5-1 (exit code = 1, can return 0)
  [SAI MA THOAT] q5-2 (exit code = 1, can return 0)
----------------------------------------
KET QUA: 0/2 test DAT</div>
<p>Line 24 ends with <code>return 1;</code> even on normal completion! Change the final <code>return 1;</code> to <code>return 0;</code> (keep the <code>return 1;</code> inside the <code>if (scanf(...) != 2)</code> guard — that one handles invalid input!). Also remember to delete any unused <code>(void)var;</code> lines in <code>q1.c</code>–<code>q4.c</code> once you use those variables.</p>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<p>Self-grade strictly before checking the reference solution. Total = <strong>10 points</strong>.</p>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-verify</th></tr></thead>
<tbody>
<tr><td>Task 1 (<code>q1.c</code>): 4-part C structure, exact 4-line output &amp; exit codes <code>0</code>/<code>1</code></td><td>1.5</td><td><code>bash cham.sh q1</code> passes <code>2/2</code>; invalid text input returns exit code <code>1</code>.</td></tr>
<tr><td>Task 2 (<code>q2.c</code>): <code>%d</code> vs. <code>%c</code> interpretation &amp; binary <code>1024</code>/<code>8</code> conversion</td><td>1.5</td><td><code>bash cham.sh q2</code> passes <code>3/3</code> (including ASCII <code>48 → '0'</code>).</td></tr>
<tr><td>Task 3 (<code>q3.c</code>): Latency average + manual 4-stage pipeline (<code>.i</code>, <code>.s</code>, <code>.o</code>, binary)</td><td>2</td><td><code>bash cham.sh q3</code> passes <code>3/3</code>; <code>q3.i</code>/<code>q3.s</code>/<code>q3.o</code> created and comment marker removed in <code>q3.i</code>.</td></tr>
<tr><td>Task 4 (<code>q4.c</code> + <code>probe.c</code>): Log memory calculator + <code>sizeof</code> &amp; ASLR observation</td><td>1.5</td><td><code>bash cham.sh q4</code> passes <code>2/2</code>; <code>./probe</code> run twice confirming <code>sizeof(char) == 1</code> and distinct addresses.</td></tr>
<tr><td>Task 5 (<code>q5.c</code>): All 6 classic Chapter 1 bugs diagnosed and fixed</td><td>2.5</td><td><code>bash cham.sh q5</code> passes <code>2/2</code> with 0 errors, 0 warnings, and exit code <code>0</code>.</td></tr>
<tr><td>Clean C11 style &amp; zero warnings across all files</td><td>1</td><td>All <code>q1.c</code>–<code>q5.c</code> compile with <code>-std=c11 -Wall -Wextra</code> cleanly, 4-space indentation, no <code>void main()</code> or <code>system("pause")</code>.</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td><code>bash cham.sh</code> outputs <code>KET QUA: 12/12 test DAT</code>.</td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p><strong>1. Reference <code>q1.c</code></strong> — clean 4-part structure, <code>int main(void)</code>, exact 4 lines with <code>&#92;n</code>, and <code>return 0;</code> for normal completion (<code>return 1;</code> only when <code>scanf</code> fails):</p>
<pre><code class="language-c">/*
 * Lab chuong 1 - Loi giai Nhiem vu 1 (q1.c): Phieu check-in phong lab LabFlow
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q1 q1.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int roomCode;

    if (scanf("%d", &amp;roomCode) != 1) {
        return 1;
    }

    printf("=== LABFLOW CHECK-IN ===&#92;n");
    printf("Room: DE-%d&#92;n", roomCode);
    printf("Course: PRF192 (C11)&#92;n");
    printf("Status: READY&#92;n");

    return 0;
}</code></pre>

<p><strong>2. Reference <code>q2.c</code></strong> — reuses the same <code>int code</code> with <code>%d</code> and <code>%c</code> to prove Data vs. Information, and uses <code>1024L</code> and <code>8L</code> so intermediate arithmetic stays in <code>long</code>:</p>
<pre><code class="language-c">/*
 * Lab chuong 1 - Loi giai Nhiem vu 2 (q2.c): Du lieu vs Thong tin &amp; Don vi bo nho
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q2 q2.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int code;
    long kilobytes;
    long bytes;
    long bits;

    if (scanf("%d %ld", &amp;code, &amp;kilobytes) != 2) {
        return 1;
    }

    bytes = kilobytes * 1024L;
    bits = bytes * 8L;

    printf("Raw data (decimal): %d&#92;n", code);
    printf("Information (ASCII): %c&#92;n", code);
    printf("Buffer: %ld KB = %ld bytes (%ld bits)&#92;n", kilobytes, bytes, bits);

    return 0;
}</code></pre>

<p><strong>3. Reference <code>q3.c</code></strong> — divides by <code>3.0</code> (floating-point) and preserves the comment marker so you can verify preprocessor stripping in <code>q3.i</code>:</p>
<pre><code class="language-c">/*
 * Lab chuong 1 - Loi giai Nhiem vu 3 (q3.c): Do tre trung binh &amp; Day chuyen 4 buoc
 * LABFLOW_PIPELINE_MARKER (comment nay se bien mat sau buoc tien xu ly -E)
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q3 q3.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    double s1, s2, s3;
    double avg;

    if (scanf("%lf %lf %lf", &amp;s1, &amp;s2, &amp;s3) != 3) {
        return 1;
    }

    avg = (s1 + s2 + s3) / 3.0;

    printf("Samples: %.2f, %.2f, %.2f&#92;n", s1, s2, s3);
    printf("Average latency: %.2f ms&#92;n", avg);

    return 0;
}</code></pre>

<p><strong>4. Reference <code>q4.c</code></strong> — keeps byte/bit totals in <code>long</code> and casts to <code>double</code> <em>before</em> dividing by <code>1024.0</code> to prevent integer truncation:</p>
<pre><code class="language-c">/*
 * Lab chuong 1 - Loi giai Nhiem vu 4 (q4.c): Uoc tinh bo nho log thiet bi LabFlow
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q4 q4.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    long numDevices;
    long recordsPerDay;
    long bytesPerRecord;
    long totalBytes;
    long totalBits;
    double sizeKB;
    double sizeMB;

    if (scanf("%ld %ld %ld", &amp;numDevices, &amp;recordsPerDay, &amp;bytesPerRecord) != 3) {
        return 1;
    }

    totalBytes = numDevices * recordsPerDay * bytesPerRecord;
    totalBits = totalBytes * 8L;
    sizeKB = (double)totalBytes / 1024.0;
    sizeMB = sizeKB / 1024.0;

    printf("Total: %ld bytes (%ld bits)&#92;n", totalBytes, totalBits);
    printf("Size KB: %.2f KB&#92;n", sizeKB);
    printf("Size MB: %.2f MB&#92;n", sizeMB);

    return 0;
}</code></pre>

<p><strong>5. Reference <code>q5.c</code></strong> — complete 4-wave diagnosis of all 6 classic Chapter 1 bugs:</p>
<ul>
<li><strong>Wave 1 — Bug 1 (Stage 1 Preprocessing, line 7):</strong> nested <code>/* ... /* ... */ ... */</code> comment closed early at the first <code>*/</code>, leaking <code>cap nhat cho LabFlow */</code> into Stage 2. Fix: remove the inner <code>/* */</code> delimiters.</li>
<li><strong>Wave 2 — Bug 2 (Stage 2 Compiling, top of file):</strong> missing <code>#include &lt;stdio.h&gt;</code> left <code>scanf</code> and <code>printf</code> undeclared. Fix: add <code>#include &lt;stdio.h&gt;</code>.</li>
<li><strong>Wave 2 — Bug 3 (Stage 2 Compiling, line 20):</strong> <code>Printf</code> capitalized in a case-sensitive language. Fix: change to lowercase <code>printf</code>.</li>
<li><strong>Wave 2 — Bug 4 (Stage 2 Compiling, line 21):</strong> missing semicolon <code>;</code> at the end of the <code>printf</code> statement. Fix: append <code>;</code>.</li>
<li><strong>Wave 3 — Bug 5 (Stage 4 Linking, line 9):</strong> <code>int Main(void)</code> passed Stage 2 as an ordinary function, but the linker failed because the <code>main</code> entry point is missing (on Apple clang <code>_main</code> is not found; on Windows/Linux GCC the linker prints a different linker error message with the same meaning: the <code>main</code> entry point is missing). Fix: rename <code>Main</code> → <code>main</code>.</li>
<li><strong>Wave 4 — Bug 6 (Runtime / Exit code, line 24):</strong> final <code>return 1;</code> signaled failure to the OS/grader even on valid runs. Fix: change line 24 to <code>return 0;</code> while keeping <code>return 1;</code> inside the <code>if (scanf(...) != 2)</code> guard.</li>
</ul>
<pre><code class="language-c">/*
 * Lab chuong 1 - Loi giai Nhiem vu 5 (q5.c): Bao cao thiet bi LabFlow (da sua 6 loi)
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q5 q5.c
 */
#include &lt;stdio.h&gt;

/* v1.0 - nhap 2 so nguyen, cap nhat cho LabFlow */

int main(void) {
    int totalKits;
    int borrowedKits;
    int availableKits;

    if (scanf("%d %d", &amp;totalKits, &amp;borrowedKits) != 2) {
        return 1;
    }

    availableKits = totalKits - borrowedKits;

    printf("=== LABFLOW DAILY REPORT ===&#92;n");
    printf("Total: %d | Borrowed: %d&#92;n", totalKits, borrowedKits);
    printf("Available: %d&#92;n", availableKits);

    return 0;
}</code></pre>

<p><strong>Full grader run on the reference solution (real output measured on the authoring machine: macOS arm64, Apple clang 21.0.0):</strong></p>
<pre><code class="language-bash">bash cham.sh</code></pre>
<div class="out">=== q1 (q1.c) ===
  [DAT]  q1-1
  [DAT]  q1-2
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
----------------------------------------
KET QUA: 12/12 test DAT</div>
<p><strong>Why these decisions matter:</strong> Every program uses standard <code>int main(void)</code> (never non-standard <code>void main()</code>), checks <code>scanf</code> return values (robustness from <code>1.0a</code> slide 11), avoids platform-only calls like <code>conio.h</code> or <code>system("pause")</code> (portability from <code>1.0a</code> slide 10), and avoids <code>%zu</code>/<code>%lld</code> by printing <code>(int)sizeof(...)</code> with <code>%d</code> and <code>long</code> with <code>%ld</code> so the code behaves identically across macOS clang, Linux GCC, and Windows MinGW/Dev-C++.</p>
</details>

<h3>🚀 Extra challenge</h3>
<p>Already got 12/12? Push further with three real-world Chapter 1 challenges (no Chapter 2+ loops required):</p>
<ol>
<li><strong>Inspect real assembly instructions in <code>q3.s</code>:</strong> Open <code>q3.s</code> generated in Task 3 and locate the <code>main</code> label and the instruction calling the print function (on the authoring machine — macOS arm64, Apple clang 21.0.0 — these appear as <code>_main:</code> and <code>bl _printf</code>; on Windows MinGW or Linux GCC the label, call instruction, and print symbol name differ depending on the CPU architecture and C library). Next, compile two separate assembly files to compare no optimization against speed optimization: <code>gcc -std=c11 -O0 -S q3.c -o q3_O0.s</code> and <code>gcc -std=c11 -O2 -S q3.c -o q3_O2.s</code> (note: <code>-O2</code> optimizes for speed rather than line count, so depending on your compiler <code>q3_O2.s</code> may be shorter or longer than <code>q3_O0.s</code>). <em>Done when:</em> you can point to the <code>main</code> label, the instruction calling the print function, and 1–2 concrete differences between <code>q3_O0.s</code> and <code>q3_O2.s</code>.</li>
<li><strong>Prove "compiled binary is stale until rebuilt":</strong> Edit <code>q1.c</code> so Line 4 prints <code>Status: STANDBY</code>, save the file, and run <code>./q1 &lt; tests/q1-1.in</code> <em>without</em> recompiling. Confirm it still prints <code>READY</code>. Now recompile and run again to see <code>STANDBY</code> (then restore <code>READY</code> so <code>cham.sh</code> stays 12/12). <em>Done when:</em> you have observed the stale-binary effect firsthand and restored <code>12/12</code>.</li>
<li><strong>Trigger and recognize a Stage 1 (Preprocessor) error:</strong> Temporarily copy <code>q1.c</code> to <code>bad_header.c</code>, change <code>#include &lt;stdio.h&gt;</code> to <code>#include &lt;stdio_missing.h&gt;</code>, and compile it. Compare that Stage 1 error message against the Stage 2 syntax error and Stage 4 linker error from Task 5. <em>Done when:</em> you can tell at a glance whether an error belongs to Stage 1 (Preprocessor), Stage 2 (Compiler), or Stage 4 (Linker).</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p><strong>Where this shows up on the job:</strong> Even if your main stack is Node.js, Java, or Spring Boot, understanding compiled binaries, exit codes, and platform compatibility saves you from real production outages. On <strong>cuongthai.com (18/08/2026)</strong>, the backend Docker image was accidentally built with the wrong Dockerfile (Alpine Linux using <code>musl</code> C library while the compiled Prisma query engine expected <code>glibc</code>) — the build succeeded, deploy succeeded, and then the backend crashed in a restart loop causing ~7 minutes of 502 downtime! That is Chapter 1's <strong>Portability</strong> rule (<code>platform = CPU + OS/libc</code>) hitting production in real life. Likewise, every CI/CD pipeline (GitHub Actions, Docker healthchecks, shell scripts) checks process <strong>exit codes</strong> (<code>0</code> = green build, non-zero = red build), and embedded/IoT firmware teams spend daily work inspecting <code>.i</code>/<code>.s</code>/<code>.o</code> build artifacts and linker errors.</p>
<p><strong>3 common fresher interview questions (and crisp answers):</strong></p>
<ol>
<li><strong>"What happens behind the scenes when you run <code>gcc main.c -o app</code>?"</strong>
  <br><em>Sample answer:</em> Four stages run in order: (1) <strong>Preprocessing</strong> (<code>-E</code> → <code>.i</code>) expands <code>#include</code>/macros and strips comments; (2) <strong>Compiling</strong> (<code>-S</code> → <code>.s</code>) checks syntax/semantics and translates C to CPU assembly; (3) <strong>Assembling</strong> (<code>-c</code> → <code>.o</code>) turns assembly into binary machine code; (4) <strong>Linking</strong> merges <code>.o</code> files with libraries like <code>libc</code>, resolves symbols like <code>printf</code>, and outputs the executable starting at <code>main</code>.</li>
<li><strong>"How do you tell a compile error apart from a linker error?"</strong>
  <br><em>Sample answer:</em> A compile error happens in Stage 2 inside a single source file — syntax mistakes (missing <code>;</code>), type mismatches, or undeclared names. A linker error happens in Stage 4 after object files are already built — the name was declared, so compiling passed, but no object file or library provided the actual body (for example, missing <code>main</code> or forgetting to link a library).</li>
<li><strong>"Why does <code>main()</code> return <code>0</code>, and why do RAM addresses printed with <code>%p</code> change on every run?"</strong>
  <br><em>Sample answer:</em> <code>return 0;</code> tells the operating system and scripts/CI runners that the process finished successfully (non-zero indicates an error). Addresses change across runs because modern OSes enable <strong>ASLR</strong> (Address Space Layout Randomization) to make memory-corruption exploits much harder by preventing attackers from predicting fixed RAM addresses.</li>
</ol>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Compiler (Trình biên dịch)</span><span class="v">Translates the entire source program into native machine code before execution (e.g., C); errors are caught before any line runs.</span></div>
<div class="kv"><span class="k">Interpreter (Trình thông dịch)</span><span class="v">Executes source code directly step-by-step via a runtime program without producing a standalone native binary.</span></div>
<div class="kv"><span class="k">Preprocessor (Bộ tiền xử lý)</span><span class="v">Stage 1 of C build (<code>-E</code>): expands <code>#include</code> headers, substitutes macros, and removes all comments to produce <code>.i</code>.</span></div>
<div class="kv"><span class="k">Linker (Trình liên kết)</span><span class="v">Stage 4 of C build: merges <code>.o</code> object files with library code, resolves external symbols, and wires <code>main</code> as the entry point.</span></div>
<div class="kv"><span class="k">Data vs. Information</span><span class="v">Data is raw stored bits/values (e.g., <code>0100 0001</code>); Information is the meaning produced when interpreted by a type/encoding (<code>65</code> vs. <code>'A'</code>).</span></div>
<div class="kv"><span class="k">Byte &amp; Word</span><span class="v">A byte (8 bits) is the smallest addressable unit of RAM; a word (32 or 64 bits today) is the natural register width processed by the CPU.</span></div>
<div class="kv"><span class="k">Exit code (Mã thoát)</span><span class="v">Integer returned by <code>main()</code> to the OS: <code>0</code> means success, non-zero (e.g., <code>1</code>) signals an error to scripts and graders.</span></div>
<div class="kv"><span class="k">Portability (Tính khả chuyển)</span><span class="v">Ability of a program to build and run across platforms (CPU + OS) with minimal changes by following standard C and using <code>sizeof</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Every clean C11 program has four core parts: <code>#include &lt;stdio.h&gt;</code>, <code>int main(void)</code>, sequential statements ending with <code>;</code> inside <code>&#123; &#125;</code>, and <code>return 0;</code> — indented cleanly with 4 spaces.</li>
<li>C is a compiled, case-sensitive language whose build pipeline runs in four fixed stages: <code>.c → .i</code> (Preprocessing) <code>→ .s</code> (Compiling) <code>→ .o</code> (Assembling) <code>→ executable</code> (Linking). Always save and recompile after every edit.</li>
<li>Same bits, different interpretation: <code>%d</code> reads an integer while <code>%c</code> reads an ASCII character; memory sizes scale by <code>1024</code> (<code>2^10</code>), and type sizes should be queried via <code>sizeof</code> rather than guessed.</li>
<li>When debugging compiler output, fix the <strong>first</strong> error from the top, watch for non-nesting <code>/* */</code> comments and missing semicolons on the line above, and distinguish Stage 2 syntax errors from Stage 4 linker errors (<code>Main</code> vs. <code>main</code>).</li>
<li>Next steps: test your theory with <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-quiz">Chapter 1 Quiz</a>, then move on to <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-1-bien-hang">Chapter 2 — Variables, Data Types &amp; I/O</a>. For deeper hardware/OS internals later, explore <a href="/courses/computer-organization-and-architecture">Computer Organization &amp; Architecture</a>, <a href="/courses/operating-systems-for-developers">Operating Systems for Developers</a>, and <a href="/courses/linux-bash">Linux &amp; Bash</a>.</li>
</ul>
<a class="link-card codelab" href="/code-lab/c?ref=%2Fcourses%2Fprogramming-fundamentals%2Flearn&amp;reflabel=PRF192%20%E2%80%94%20C%C6%A1%20s%E1%BB%9F%20l%E1%BA%ADp%20tr%C3%ACnh" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Practice in Browser: Code Lab C (PRF192)</span><span class="lc-sub">Run extra C exercises directly in your browser whenever you want quick drills without switching terminals.</span></span>
</a>
<a class="link-card" href="https://en.cppreference.com/w/c" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">cppreference — C Language Reference</span><span class="lc-sub">Authoritative C11 reference for standard headers, main() signature, sizeof, and formatted I/O specifiers.</span></span>
</a>
<a class="link-card" href="https://gcc.gnu.org/onlinedocs/gcc/Warning-Options.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GCC Documentation — Warning Options (-Wall -Wextra)</span><span class="lc-sub">Official guide explaining what -Wall and -Wextra catch early so you stop bugs before they reach the PE grader.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Lab thực hành · Chương trình C đầu tiên &amp; dây chuyền biên dịch (Luyện PE)</span>
<h2>Từ mã nguồn C tới tệp chạy thật: làm chủ dây chuyền 4 bước, output chuẩn PE và đọc lỗi biên dịch</h2>
<p class="lead">Đọc slide Chương 1 thấy việc biên dịch C có vẻ chỉ là một cú bấm nút — cho tới khi bài thi thực hành PE (Practical Exam — thi thực hành) từ chối bài làm vì lỗi liên kết, trừ điểm vì thiếu một dấu xuống dòng, hoặc khiến bạn đứng hình trước cả trang chữ đỏ từ trình biên dịch. Trong bài lab làm tay này, bạn sẽ hoàn thiện bốn chương trình nhỏ cho hệ thống <strong>LabFlow</strong> theo đúng khuôn đề PE chấm máy, tự tay chạy từng mắt xích của dây chuyền biên dịch 4 bước (<code>-E</code>, <code>-S</code>, <code>-c</code>, liên kết), nhìn tận mắt kích thước byte (<code>sizeof</code>) và địa chỉ RAM thật trên máy mình, rồi cứu một tệp C hỏng từ đồng đội chứa đúng 6 lỗi kinh điển của Chương 1.</p>

<h3>🎬 Bối cảnh</h3>
<p>Tuần đầu tiên của môn PRF192, trước mắt bạn có hai mục tiêu rất thực tế. Thứ nhất, bài <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-final-exam-pe">PE — Thi thực hành PRF192</a> kéo dài 85 phút (chiếm 30% điểm môn, cột điểm quá trình, kiểm CLO2–CLO8) chấm bằng máy theo kết quả in ra — thừa một dấu cách, thiếu một dấu xuống dòng hay trả sai mã thoát đều mất điểm câu đó. Thứ hai, nhóm bạn đang dựng bộ công cụ console/firmware (phần mềm nhúng) ban đầu bằng C cho dự án <strong>LabFlow</strong> (hệ thống đặt phòng lab và mượn thiết bị IoT ở FPTU), và một bạn trong nhóm vừa gửi lên tệp báo cáo bị lỗi không biên dịch nổi.</p>
<p>Trước khi bắt đầu, hãy chắc chắn bạn đã xem qua đủ 5 bài nền của Chương 1: <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-0a-slides-nhap-mon-lap-trinh">1.0a — Slide bài giảng: Lập trình là gì · phần cứng, đơn vị dữ liệu &amp; đánh địa chỉ (slide 1–23)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-0b-slides-bien-dich-cau-truc-c">1.0b — Slide bài giảng: Ngôn ngữ, trình biên dịch 4 bước &amp; cấu trúc chương trình C (slide 24–45)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-1-lap-trinh-la-gi">1.1 — Lập trình là gì? Máy tính chạy chương trình ra sao</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-2-phat-trien-phan-mem">1.2 — Các bước phát triển phần mềm · biên dịch vs thông dịch</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-3-cau-truc-chuong-trinh-c">1.3 — Cấu trúc một chương trình C</a>. Thời lượng dự kiến: <strong>60–80 phút</strong>.</p>

<div class="callout ok"><p><strong>Liên tưởng đời thường trước khi đặt tay lên bàn phím:</strong></p>
<ul>
<li><strong>Biên dịch (compiler) vs Thông dịch (interpreter):</strong> <em>Trình biên dịch</em> (C) giống như dịch trọn một cuốn sổ tay kỹ thuật sang tiếng Việt một lần, in thành sách rồi từ đó đọc với tốc độ tối đa — nhưng hễ tác giả sửa một dòng thì phải in lại sách (biên dịch lại!). <em>Trình thông dịch</em> (Python) giống người phiên dịch ngồi trong cuộc họp, dịch miệng từng câu, họp lần sau lại phải dịch lại từ đầu.</li>
<li><strong>Dây chuyền biên dịch 4 bước (P-C-A-L):</strong> Hãy hình dung quy trình xuất bản sách: <em>Tiền xử lý</em> (Preprocessing, <code>-E</code> → <code>.i</code>) là dán toàn bộ phụ lục <code>#include</code> vào bản thảo và gạch bỏ mọi ghi chú nháp (comment); <em>Biên dịch</em> (Compiling, <code>-S</code> → <code>.s</code>) là chuyển bản thảo sang lệnh kỹ thuật cho máy in (hợp ngữ — assembly); <em>Hợp dịch</em> (Assembling, <code>-c</code> → <code>.o</code>) là đúc thành bản kẽm nhị phân; <em>Liên kết</em> (Linking) là đóng gáy kèm bộ chữ chuẩn (<code>stdio</code>) thành cuốn sách hoàn chỉnh chạy được.</li>
<li><strong>Dữ liệu (Data) vs Thông tin (Information):</strong> Tám bóng đèn bật/tắt <code>0100 0001</code> là <em>dữ liệu thô</em>. Nhìn theo bảng số thập phân thì nó là <code>65</code>; nhìn theo bảng mã chữ ASCII thì nó là chữ <code>'A'</code>. Các bit không hề đổi — chính <em>cách diễn giải</em> (kiểu dữ liệu / đặc tả định dạng) mới biến dữ liệu thành <em>thông tin</em>.</li>
</ul></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiệm vụ 1 · q1.c</span><span class="lz-t">Phiếu check-in &amp; mã thoát</span><span class="lz-d">4 thành phần chương trình C, định dạng <code>printf</code> chuẩn PE và <code>return 0</code> vs <code>return 1</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2 · q2.c</span><span class="lz-t">Dữ liệu vs Thông tin &amp; KB</span><span class="lz-d">In cùng một byte bằng <code>%d</code> và <code>%c</code>, đổi KB ra byte (<code>×1024</code>) và bit (<code>×8</code>).</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 3 · q3.c</span><span class="lz-t">Dây chuyền biên dịch 4 bước</span><span class="lz-d">Tính độ trễ trung bình 3 mẫu và tự tay chạy từng bước <code>-E</code> → <code>-S</code> → <code>-c</code> → liên kết.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 4 · q4.c + probe.c</span><span class="lz-t">Ước tính bộ nhớ &amp; soi RAM</span><span class="lz-d">Chuyển thuật toán 4 bước thành C, rồi quan sát <code>sizeof</code> và địa chỉ RAM thật.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 5 · q5.c</span><span class="lz-t">Sự cố: 6 lỗi Chương 1</span><span class="lz-d">Chẩn đoán từng đợt lỗi tiền xử lý, cú pháp, liên kết và mã thoát trên tệp đồng đội gửi.</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Làm xong lab này, bạn có thể tự tin tick đủ 4 kỹ năng nền tảng của Chương 1:</p>
<ul>
<li>Tôi viết, thụt lề, biên dịch và chạy được một chương trình C11 chuẩn (<code>#include &lt;stdio.h&gt;</code>, <code>int main(void)</code>, câu lệnh kết thúc bằng <code>;</code>, <code>return 0;</code>) ngay trên cửa sổ dòng lệnh (terminal) và kiểm tra được mã thoát (exit code).</li>
<li>Tôi giải thích và chứng minh được bằng tệp thật cách dây chuyền <code>.c → .i → .s → .o → tệp chạy</code> hoạt động, kể cả việc bộ tiền xử lý xoá sạch comment.</li>
<li>Tôi phân biệt được dữ liệu thô với thông tin (<code>%d</code> vs <code>%c</code>), tính đúng đơn vị bộ nhớ theo bội số <code>1024</code> (không nhầm sang <code>1000</code>), và tự đo được <code>sizeof</code> cùng địa chỉ RAM (<code>&amp;x</code>) trên máy mình.</li>
<li>Tôi bình tĩnh đọc được thông báo lỗi biên dịch và lỗi liên kết dạng <code>tệp:dòng:cột: error:</code>, phân biệt lỗi ở bước 2 (Compiling) với lỗi ở bước 4 (Linking), và sửa gọn 6 lỗi kinh điển của Chương 1 mà không đoán mò.</li>
</ul>
<div class="callout ok"><p><strong>Đạt khi (cả lab):</strong></p><ul>
<li>Cả 5 tệp <code>q1.c</code> tới <code>q5.c</code> (và <code>probe.c</code>) biên dịch sạch bằng <code>gcc -std=c11 -Wall -Wextra</code> với <strong>0 lỗi và 0 cảnh báo</strong>.</li>
<li>Chạy <code>bash cham.sh</code> báo <strong>12/12 test đạt</strong> (<code>KET QUA: 12/12 test DAT</code>).</li>
<li>Bạn đã tự tạo và soi các tệp trung gian <code>q3.i</code>, <code>q3.s</code>, <code>q3.o</code> ở Nhiệm vụ 3, chạy <code>./probe</code> hai lần ở Nhiệm vụ 4B, và sửa đủ cả 6 lỗi trong <code>q5.c</code> ở Nhiệm vụ 5.</li>
</ul></div>

<h3>🧰 Chuẩn bị</h3>
<p>Bạn cần một trình biên dịch C11 trên máy: <strong>Dev-C++</strong> (đi kèm MinGW/TDM-GCC) hoặc <strong>VS Code + MinGW-w64</strong> trên Windows, Xcode Command Line Tools (<code>gcc</code>/<code>clang</code>) trên macOS, hoặc GCC trên Linux. Nếu chưa cài, hãy làm xong <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-0-5-cai-dat-moi-truong">Bài 0.5 — Cài đặt &amp; sử dụng DevC++ / VS Code</a> trước, rồi mở terminal gõ <code>gcc --version</code> để chắc chắn máy đã nhận trình biên dịch.</p>
<p class="note-ct">Toàn bộ mã mẫu, thông báo lỗi, số dòng tệp trung gian và output trong bài này được biên dịch và chạy THẬT trên máy soạn (<strong>macOS arm64, Apple clang 21.0.0</strong> — lệnh <code>gcc</code> trên máy này gọi clang). Trên Windows dùng <strong>GCC/MinGW (Dev-C++)</strong> hoặc Linux GCC, câu chữ cảnh báo/lỗi sẽ khác và có thể không hiện một số cảnh báo giống clang — nếu không thấy cảnh báo đó trên GCC, bạn vẫn bắt được lỗi bằng cách đọc mã từng dòng và kiểm theo 4 bước biên dịch. Ngoài ra lưu ý: khi chạy bằng chuyển hướng đầu vào (<code>./q1 &lt; tests/q1-1.in</code>), chữ trong tệp đầu vào sẽ <em>không</em> hiện trên màn hình; khi bạn gõ tay trực tiếp trên terminal thì màn hình sẽ hiện cả chữ bạn gõ lẫn output của chương trình.</p>

<p><strong>Bước 1 — Dựng trọn bộ khởi đầu ngay trên máy bạn</strong> (dùng Terminal trên macOS/Linux, hoặc <strong>Git Bash</strong> trên Windows). Chép nguyên khối lệnh dưới đây rồi dán vào terminal — nó sẽ tự tạo thư mục <code>prf192-lab-1/</code> chứa đủ <code>q1.c</code>–<code>q5.c</code>, <code>probe.c</code>, máy chấm nhỏ <code>cham.sh</code> và toàn bộ 12 cặp test <code>tests/*.in</code> + <code>tests/*.ans</code>:</p>
<pre><code class="language-bash">mkdir -p prf192-lab-1/tests &amp;&amp; cd prf192-lab-1
cat &gt; cham.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
# May cham nho kieu PE cho Lab chuong 1 (chay tren macOS / Linux / Git Bash Windows)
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
 * Lab chuong 1 - Nhiem vu 1 (q1.c): Phieu check-in phong lab LabFlow
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q1 q1.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int roomCode;

    if (scanf("%d", &amp;roomCode) != 1) {
        return 1;
    }

    /*
     * TODO: In ra dung 4 dong (moi dong ket thuc bang '&#92;n', khong thua dau cach):
     * === LABFLOW CHECK-IN ===
     * Room: DE-&lt;roomCode&gt;
     * Course: PRF192 (C11)
     * Status: READY
     */

    (void)roomCode;
    return 0;
}
EOF
cat &gt; q2.c &lt;&lt;'EOF'
/*
 * Lab chuong 1 - Nhiem vu 2 (q2.c): Du lieu vs Thong tin &amp; Don vi bo nho
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q2 q2.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int code;
    long kilobytes;

    if (scanf("%d %ld", &amp;code, &amp;kilobytes) != 2) {
        return 1;
    }

    /*
     * TODO:
     * 1. Tinh bytes = kilobytes * 1024L va bits = bytes * 8L
     * 2. In dung 3 dong:
     *    Raw data (decimal): &lt;code&gt;
     *    Information (ASCII): &lt;ky tu ASCII cua code dung %c&gt;
     *    Buffer: &lt;kilobytes&gt; KB = &lt;bytes&gt; bytes (&lt;bits&gt; bits)
     */

    (void)code;
    (void)kilobytes;
    return 0;
}
EOF
cat &gt; q3.c &lt;&lt;'EOF'
/*
 * Lab chuong 1 - Nhiem vu 3 (q3.c): Do tre trung binh &amp; Day chuyen bien dich 4 buoc
 * LABFLOW_PIPELINE_MARKER (comment nay se bien mat sau buoc tien xu ly -E)
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q3 q3.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    double s1, s2, s3;
    double avg;

    if (scanf("%lf %lf %lf", &amp;s1, &amp;s2, &amp;s3) != 3) {
        return 1;
    }

    /*
     * TODO:
     * 1. Tinh avg = (s1 + s2 + s3) / 3.0;
     * 2. In dung 2 dong (so thuc 2 chu so thap phan %.2f):
     *    Samples: &lt;s1&gt;, &lt;s2&gt;, &lt;s3&gt;
     *    Average latency: &lt;avg&gt; ms
     */

    (void)s1;
    (void)s2;
    (void)s3;
    (void)avg;
    return 0;
}
EOF
cat &gt; q4.c &lt;&lt;'EOF'
/*
 * Lab chuong 1 - Nhiem vu 4 (q4.c): Uoc tinh bo nho log thiet bi LabFlow
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q4 q4.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    long numDevices;
    long recordsPerDay;
    long bytesPerRecord;

    if (scanf("%ld %ld %ld", &amp;numDevices, &amp;recordsPerDay, &amp;bytesPerRecord) != 3) {
        return 1;
    }

    /*
     * TODO:
     * 1. Tinh totalBytes = numDevices * recordsPerDay * bytesPerRecord;
     * 2. Tinh totalBits  = totalBytes * 8L;
     * 3. Tinh sizeKB     = (double)totalBytes / 1024.0;
     * 4. Tinh sizeMB     = sizeKB / 1024.0;
     * 5. In dung 3 dong:
     *    Total: &lt;totalBytes&gt; bytes (&lt;totalBits&gt; bits)
     *    Size KB: &lt;sizeKB %.2f&gt; KB
     *    Size MB: &lt;sizeMB %.2f&gt; MB
     */

    (void)numDevices;
    (void)recordsPerDay;
    (void)bytesPerRecord;
    return 0;
}
EOF
cat &gt; probe.c &lt;&lt;'EOF'
/*
 * Lab chuong 1 - Nhiem vu 4B (probe.c): Quan sat sizeof va dia chi RAM
 * Bien dich: gcc -std=c11 -Wall -Wextra -o probe probe.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int sensorId = 101;
    int sampleCount = 240;

    printf("sizeof(char)   = %d byte&#92;n", (int)sizeof(char));
    printf("sizeof(int)    = %d bytes&#92;n", (int)sizeof(int));
    printf("sizeof(long)   = %d bytes&#92;n", (int)sizeof(long));
    printf("sizeof(double) = %d bytes&#92;n", (int)sizeof(double));
    printf("sizeof(void *) = %d bytes&#92;n", (int)sizeof(void *));
    printf("sensorId    value = %d | address = %p&#92;n", sensorId, (void *)&amp;sensorId);
    printf("sampleCount value = %d | address = %p&#92;n", sampleCount, (void *)&amp;sampleCount);
    return 0;
}
EOF
cat &gt; q5.c &lt;&lt;'EOF'
/*
 * Lab chuong 1 - Nhiem vu 5 (q5.c): Bao cao thiet bi LabFlow
 * Tep nay do dong doi gui len nhung BI LOI (6 loi kinh dien Chuong 1).
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q5 q5.c
 */

/* Tam an ghi chu cu: /* v1.0 - nhap 2 so nguyen */ cap nhat cho LabFlow */

int Main(void) {
    int totalKits;
    int borrowedKits;
    int availableKits;

    if (scanf("%d %d", &amp;totalKits, &amp;borrowedKits) != 2) {
        return 1;
    }

    availableKits = totalKits - borrowedKits;

    Printf("=== LABFLOW DAILY REPORT ===&#92;n");
    printf("Total: %d | Borrowed: %d&#92;n", totalKits, borrowedKits)
    printf("Available: %d&#92;n", availableKits);

    return 1;
}
EOF
cat &gt; tests/q1-1.in &lt;&lt;'EOF'
204
EOF
cat &gt; tests/q1-1.ans &lt;&lt;'EOF'
=== LABFLOW CHECK-IN ===
Room: DE-204
Course: PRF192 (C11)
Status: READY
EOF
cat &gt; tests/q1-2.in &lt;&lt;'EOF'
405
EOF
cat &gt; tests/q1-2.ans &lt;&lt;'EOF'
=== LABFLOW CHECK-IN ===
Room: DE-405
Course: PRF192 (C11)
Status: READY
EOF
cat &gt; tests/q2-1.in &lt;&lt;'EOF'
65 4
EOF
cat &gt; tests/q2-1.ans &lt;&lt;'EOF'
Raw data (decimal): 65
Information (ASCII): A
Buffer: 4 KB = 4096 bytes (32768 bits)
EOF
cat &gt; tests/q2-2.in &lt;&lt;'EOF'
84 16
EOF
cat &gt; tests/q2-2.ans &lt;&lt;'EOF'
Raw data (decimal): 84
Information (ASCII): T
Buffer: 16 KB = 16384 bytes (131072 bits)
EOF
cat &gt; tests/q2-3.in &lt;&lt;'EOF'
48 1
EOF
cat &gt; tests/q2-3.ans &lt;&lt;'EOF'
Raw data (decimal): 48
Information (ASCII): 0
Buffer: 1 KB = 1024 bytes (8192 bits)
EOF
cat &gt; tests/q3-1.in &lt;&lt;'EOF'
12.5 15.0 17.5
EOF
cat &gt; tests/q3-1.ans &lt;&lt;'EOF'
Samples: 12.50, 15.00, 17.50
Average latency: 15.00 ms
EOF
cat &gt; tests/q3-2.in &lt;&lt;'EOF'
8.2 9.4 10.6
EOF
cat &gt; tests/q3-2.ans &lt;&lt;'EOF'
Samples: 8.20, 9.40, 10.60
Average latency: 9.40 ms
EOF
cat &gt; tests/q3-3.in &lt;&lt;'EOF'
10 15 22
EOF
cat &gt; tests/q3-3.ans &lt;&lt;'EOF'
Samples: 10.00, 15.00, 22.00
Average latency: 15.67 ms
EOF
cat &gt; tests/q4-1.in &lt;&lt;'EOF'
10 256 200
EOF
cat &gt; tests/q4-1.ans &lt;&lt;'EOF'
Total: 512000 bytes (4096000 bits)
Size KB: 500.00 KB
Size MB: 0.49 MB
EOF
cat &gt; tests/q4-2.in &lt;&lt;'EOF'
32 512 128
EOF
cat &gt; tests/q4-2.ans &lt;&lt;'EOF'
Total: 2097152 bytes (16777216 bits)
Size KB: 2048.00 KB
Size MB: 2.00 MB
EOF
cat &gt; tests/q5-1.in &lt;&lt;'EOF'
25 9
EOF
cat &gt; tests/q5-1.ans &lt;&lt;'EOF'
=== LABFLOW DAILY REPORT ===
Total: 25 | Borrowed: 9
Available: 16
EOF
cat &gt; tests/q5-2.in &lt;&lt;'EOF'
40 40
EOF
cat &gt; tests/q5-2.ans &lt;&lt;'EOF'
=== LABFLOW DAILY REPORT ===
Total: 40 | Borrowed: 40
Available: 0
EOF
chmod +x cham.sh</code></pre>

<div class="callout warn"><p><strong>Dành cho bạn dùng Windows KHÔNG có Git Bash (Dev-C++ / Command Prompt):</strong> Hãy tạo một thư mục đường dẫn ngắn, không dấu cách như <code>C:&#92;prf192&#92;lab1</code> và tạo thư mục con <code>tests</code> bên trong. Với mỗi tệp trong khối lệnh trên (<code>q1.c</code>–<code>q5.c</code>, <code>probe.c</code> và từng tệp <code>tests&#92;*.in</code>, <code>tests&#92;*.ans</code>), tạo tệp bằng Dev-C++ (<em>File → New → Source File</em>, lưu đúng đuôi <code>.c</code>, không lưu <code>.cpp</code>) hoặc Notepad (chọn <em>Save as type: All Files</em> để Windows không tự gắn thêm đuôi <code>.txt</code>), dán đúng phần nội dung nằm giữa hai mốc <code>EOF</code>, rồi biên dịch và đối chiếu kết quả bằng Command Prompt:</p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q1.exe q1.c
q1.exe &lt; tests&#92;q1-1.in &gt; my.out
echo %ERRORLEVEL%
fc my.out tests&#92;q1-1.ans</code></pre>
<p>Hãy chạy <code>echo %ERRORLEVEL%</code> <strong>ngay sau dòng</strong> chạy <code>q1.exe</code> (trong <code>cmd.exe</code>, <code>%ERRORLEVEL%</code> lưu mã thoát của lệnh chạy ngay sát trước đó — gõ sau <code>fc</code> sẽ chỉ in mã thoát của <code>fc</code> và bỏ lọt lỗi trả nhầm <code>return 1;</code> như Lỗi 6 ở <code>q5.c</code>). Test chỉ ĐẠT khi <code>echo %ERRORLEVEL%</code> in <code>0</code> trước <strong>rồi</strong> <code>fc</code> báo <code>FC: no differences encountered</code>.</p></div>

<p>Sau khi dựng xong, cây thư mục trong <code>prf192-lab-1/</code> sẽ có đúng cấu trúc sau:</p>
<pre><code class="language-text">prf192-lab-1/
├── cham.sh          # máy chấm nhỏ kiểu PE (biên dịch, kiểm mã thoát 0, so diff output)
├── q1.c             # khung khởi đầu có TODO (Nhiệm vụ 1)
├── q2.c             # khung khởi đầu có TODO (Nhiệm vụ 2)
├── q3.c             # khung khởi đầu có TODO (Nhiệm vụ 3)
├── q4.c             # khung khởi đầu có TODO (Nhiệm vụ 4A)
├── probe.c          # công cụ soi sizeof &amp; địa chỉ RAM chạy sẵn (Nhiệm vụ 4B)
├── q5.c             # tệp đồng đội gửi cố ý hỏng 6 lỗi (Nhiệm vụ 5)
└── tests/
    ├── q1-1.in  q1-1.ans  q1-2.in  q1-2.ans
    ├── q2-1.in  q2-1.ans  q2-2.in  q2-2.ans  q2-3.in  q2-3.ans
    ├── q3-1.in  q3-1.ans  q3-2.in  q3-2.ans  q3-3.in  q3-3.ans
    ├── q4-1.in  q4-1.ans  q4-2.in  q4-2.ans
    └── q5-1.in  q5-1.ans  q5-2.in  q5-2.ans</code></pre>

<p>Kiểm tra trình biên dịch và chạy thử bộ khung ban đầu trước khi sửa mã (<code>q1.c</code>–<code>q4.c</code> biên dịch sạch 0 cảnh báo nhưng chưa có lệnh in nên sẽ báo SAI cả 10 test cho tới khi bạn điền các khối <code>TODO</code>):</p>
<pre><code class="language-bash">gcc --version
bash cham.sh q1 q2 q3 q4</code></pre>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Tiền xử lý (<code>-E</code> → <code>.i</code>)</span><span class="lz-v">Thao tác văn bản thuần tuý: dán nội dung <code>#include &lt;stdio.h&gt;</code> vào đầu tệp, thay macro và xoá sạch mọi comment (<code>/* */</code>, <code>//</code>). Kết quả vẫn là chữ C nhưng phình lên hàng trăm dòng.</span></div>
<div class="lz-layer"><span class="lz-k">2. Biên dịch (<code>-S</code> → <code>.s</code>)</span><span class="lz-v">Kiểm tra cú pháp &amp; ngữ nghĩa C (thiếu <code>;</code>, gọi tên chưa khai báo) rồi dịch mã C đã tiền xử lý sang hợp ngữ (assembly) theo đúng dòng CPU đích.</span></div>
<div class="lz-layer"><span class="lz-k">3. Hợp dịch (<code>-c</code> → <code>.o</code>)</span><span class="lz-v">Chuyển hợp ngữ thành mã máy nhị phân (opcode + toán hạng) lưu trong tệp đối tượng (object file); lời gọi hàm thư viện như <code>printf</code> tạm để chỗ trống.</span></div>
<div class="lz-layer"><span class="lz-k">4. Liên kết (<code>gcc q.o -o q</code>)</span><span class="lz-v">Ghép tệp <code>.o</code> của bạn với thư viện chuẩn C, điền địa chỉ thật cho <code>printf</code>/<code>scanf</code> và gắn điểm khởi động vào hàm <code>main</code>. Thiếu <code>main</code> sẽ vỡ ngay tại bước này.</span></div>
<div class="lz-layer"><span class="lz-k">5. Thực thi (<code>./q</code>)</span><span class="lz-v">Nằm ngoài 4 bước dịch: hệ điều hành nạp tệp chạy vào RAM, CPU chạy tuần tự từng lệnh từ <code>main</code> rồi nhận mã trạng thái kết thúc từ <code>return 0;</code>.</span></div>
</div>

<h3>🛠 Các nhiệm vụ</h3>
<p><strong>Quy ước I/O chấm máy kiểu PE:</strong> Giống máy chấm tự động, bạn <strong>KHÔNG</strong> in thêm lời nhắc kiểu <code>"Nhap ma phong: "</code> trong <code>q1.c</code>–<code>q5.c</code>. Chỉ in <em>đúng từng dòng</em> theo đặc tả, mỗi dòng kết thúc bằng <code>&#92;n</code> và không thừa dấu cách ở cuối dòng. Khung khởi đầu đã viết sẵn phần đọc đầu vào bằng <code>scanf</code> (bạn sẽ học kỹ kiểu dữ liệu và <code>scanf</code> ở <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-3-scanf-printf">Chương 2</a>); ở lab này hãy tập trung trọn vẹn vào kỹ năng Chương 1: cấu trúc chương trình C, output chuẩn từng ký tự, dây chuyền 4 bước, biểu diễn dữ liệu và đọc lỗi biên dịch.</p>

<h4>Nhiệm vụ 1 — Phiếu check-in LabFlow &amp; mã thoát hệ điều hành (<code>q1.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Luyện tay đủ 4 thành phần bắt buộc của một chương trình C (<code>#include &lt;stdio.h&gt;</code>, <code>int main(void)</code>, các câu lệnh kết thúc bằng <code>;</code> trong cặp <code>&#123; &#125;</code>, và <code>return 0;</code>), thụt lề 4 dấu cách gọn gàng, và tận mắt thấy mã thoát (exit code) gửi về hệ điều hành từ <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-1-lap-trinh-la-gi">bài 1.1</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-3-cau-truc-chuong-trinh-c">bài 1.3</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-0b-slides-bien-dich-cau-truc-c">slide 1.0b (slide 24, 38–39, 44)</a>.</p>
<p><strong>Đặc tả đề bài:</strong> Tệp khung <code>q1.c</code> đã đọc sẵn số nguyên <code>roomCode</code> (và trả mã thoát <code>1</code> nếu đầu vào không phải số — đúng mẫu tăng độ bền vững (robustness) ở <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-0a-slides-nhap-mon-lap-trinh">slide 1.0a slide 11</a>). Hãy thay khối <code>TODO</code> (và bỏ dòng <code>(void)roomCode;</code>) để in ra <strong>đúng 4 dòng</strong>, mỗi dòng kết thúc bằng <code>&#92;n</code>:</p>
<ul>
<li>Dòng 1: <code>=== LABFLOW CHECK-IN ===</code></li>
<li>Dòng 2: <code>Room: DE-&lt;roomCode&gt;</code> (dùng đặc tả <code>%d</code>)</li>
<li>Dòng 3: <code>Course: PRF192 (C11)</code></li>
<li>Dòng 4: <code>Status: READY</code></li>
</ul>
<p>Dữ liệu vào mẫu (<code>tests/q1-1.in</code> và <code>tests/q1-2.in</code>):</p>
<pre><code class="language-text"># tests/q1-1.in
204
# tests/q1-2.in
405</code></pre>
<p>Biên dịch, chạy cả hai test và kiểm tra cách hệ điều hành nhận <code>return 0;</code> so với <code>return 1;</code>:</p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q1 q1.c
./q1 &lt; tests/q1-1.in
./q1 &lt; tests/q1-2.in
./q1 &lt; tests/q1-1.in &gt;/dev/null; echo "exit_ok=$?"
printf 'abc&#92;n' | ./q1; echo "exit_err=$?"
bash cham.sh q1</code></pre>
<p><strong>Trên Windows Command Prompt (không có Git Bash):</strong> Các cú pháp Unix như <code>/dev/null</code>, <code>printf</code>, <code>$?</code> không chạy được trong <code>cmd.exe</code>. Thay vào đó, hãy chạy <code>q1.exe &lt; tests&#92;q1-1.in</code> rồi gõ ngay <code>echo %ERRORLEVEL%</code> (kỳ vọng <code>0</code>), và kiểm tra đầu vào lỗi bằng <code>echo abc | q1.exe</code> rồi gõ ngay <code>echo %ERRORLEVEL%</code> (kỳ vọng <code>1</code>).</p>
<p>Output mong đợi cho <code>q1-1.in</code>, <code>q1-2.in</code> và lệnh kiểm tra mã thoát:</p>
<div class="out">=== LABFLOW CHECK-IN ===
Room: DE-204
Course: PRF192 (C11)
Status: READY</div>
<div class="out">=== LABFLOW CHECK-IN ===
Room: DE-405
Course: PRF192 (C11)
Status: READY</div>
<div class="out">exit_ok=0
exit_err=1</div>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q1</code> đạt <code>2/2</code> test (hoặc trên Windows CMD cả 2 test khớp bằng <code>fc</code>) với 0 cảnh báo biên dịch, đầu vào hợp lệ cho mã thoát <code>0</code>, và đầu vào chữ (<code>abc</code>) cho mã thoát <code>1</code>.</p>

<h4>Nhiệm vụ 2 — Dữ liệu vs Thông tin &amp; đổi đơn vị bộ nhớ nhị phân (<code>q2.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Biến hai ý hay bị hỏi nhất của <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-0a-slides-nhap-mon-lap-trinh">slide 1.0a (slide 5, 18, 21)</a> thành chương trình chạy thật: (1) cùng một con số byte nhưng diễn giải bằng <code>%d</code> ra số nguyên, bằng <code>%c</code> ra ký tự ASCII, và (2) đơn vị bộ nhớ nhảy theo bước <code>1024</code> (<code>2^10</code>), tuyệt đối không dùng <code>1000</code>, với <code>1 byte = 8 bit</code>.</p>
<p><strong>Đặc tả đề bài:</strong> Tệp khung <code>q2.c</code> đọc sẵn hai giá trị: mã byte ASCII <code>code</code> (<code>int</code>) và kích thước vùng đệm <code>kilobytes</code> (<code>long</code>). Hãy hoàn thiện khối <code>TODO</code> để tính <code>long bytes = kilobytes * 1024L;</code> và <code>long bits = bytes * 8L;</code>, sau đó in đúng 3 dòng:</p>
<ul>
<li>Dòng 1: <code>Raw data (decimal): &lt;code&gt;</code> (in bằng <code>%d</code>)</li>
<li>Dòng 2: <code>Information (ASCII): &lt;ký tự&gt;</code> (in bằng <code>%c</code> trên <em>chính</em> biến <code>code</code> đó)</li>
<li>Dòng 3: <code>Buffer: &lt;kilobytes&gt; KB = &lt;bytes&gt; bytes (&lt;bits&gt; bits)</code> (in bằng <code>%ld</code>)</li>
</ul>
<p>Dữ liệu vào mẫu (<code>tests/q2-1.in</code>, <code>tests/q2-2.in</code>, <code>tests/q2-3.in</code> — để ý mã <code>48</code> là ký tự chữ số <code>'0'</code> trong bảng ASCII, không phải con số <code>0</code>!):</p>
<pre><code class="language-text"># tests/q2-1.in
65 4
# tests/q2-2.in
84 16
# tests/q2-3.in
48 1</code></pre>
<p>Biên dịch và chấm Nhiệm vụ 2:</p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q2 q2.c
./q2 &lt; tests/q2-1.in
bash cham.sh q2</code></pre>
<p>Output mong đợi cho <code>q2-1.in</code>, <code>q2-2.in</code> và <code>q2-3.in</code>:</p>
<div class="out">Raw data (decimal): 65
Information (ASCII): A
Buffer: 4 KB = 4096 bytes (32768 bits)</div>
<div class="out">Raw data (decimal): 84
Information (ASCII): T
Buffer: 16 KB = 16384 bytes (131072 bits)</div>
<div class="out">Raw data (decimal): 48
Information (ASCII): 0
Buffer: 1 KB = 1024 bytes (8192 bits)</div>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q2</code> đạt <code>3/3</code> test với 0 cảnh báo, và bạn tự giải thích được vì sao byte <code>48</code> in ra chữ <code>0</code> khi dùng <code>%c</code> cũng như vì sao <code>1 KB = 1024 bytes (8192 bits)</code> chứ không phải <code>1000</code>.</p>

<h4>Nhiệm vụ 3 — Tự tay đi trọn dây chuyền biên dịch 4 bước (<code>q3.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Trong <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-2-phat-trien-phan-mem">bài 1.2</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-0b-slides-bien-dich-cau-truc-c">slide 1.0b (slide 31–33, 37, 43)</a>, dây chuyền 4 bước <code>.c → .i → .s → .o → tệp chạy</code> là phần trọng tâm nhất của Chương 1. Thay vì học vẹt trên giấy, bạn sẽ hoàn thiện chương trình tính độ trễ trung bình 3 mẫu cảm biến LabFlow (cùng cấu trúc thuật toán tính trung bình 3 số ở <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-0a-slides-nhap-mon-lap-trinh">slide 1.0a slide 7</a>) rồi tự tay gọi từng công cụ trong dây chuyền.</p>
<p><strong>Phần A — Hoàn thiện <code>q3.c</code>:</strong> Khung khởi đầu <code>q3.c</code> đã đọc sẵn ba số thực độ trễ <code>s1</code>, <code>s2</code>, <code>s3</code> (<code>double</code>) và đặt sẵn dấu <code>LABFLOW_PIPELINE_MARKER</code> trong phần comment đầu tệp. Hãy tính <code>avg = (s1 + s2 + s3) / 3.0;</code> rồi in đúng 2 dòng lấy 2 chữ số thập phân (<code>%.2f</code>):</p>
<ul>
<li>Dòng 1: <code>Samples: &lt;s1&gt;, &lt;s2&gt;, &lt;s3&gt;</code></li>
<li>Dòng 2: <code>Average latency: &lt;avg&gt; ms</code></li>
</ul>
<p>Dữ liệu vào mẫu (<code>tests/q3-1.in</code>, <code>tests/q3-2.in</code>, <code>tests/q3-3.in</code>):</p>
<pre><code class="language-text"># tests/q3-1.in
12.5 15.0 17.5
# tests/q3-2.in
8.2 9.4 10.6
# tests/q3-3.in
10 15 22</code></pre>
<p>Biên dịch và chấm Phần A trước để chắc chắn <code>q3.c</code> chạy đúng rồi mới đi từng bước dây chuyền ở Phần B:</p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q3 q3.c
./q3 &lt; tests/q3-1.in
bash cham.sh q3</code></pre>
<p>Output mong đợi cho 3 bộ test:</p>
<div class="out">Samples: 12.50, 15.00, 17.50
Average latency: 15.00 ms</div>
<div class="out">Samples: 8.20, 9.40, 10.60
Average latency: 9.40 ms</div>
<div class="out">Samples: 10.00, 15.00, 22.00
Average latency: 15.67 ms</div>

<p><strong>Phần B — Chạy thủ công đủ 4 bước biên dịch và kiểm tra các tệp trung gian:</strong></p>
<pre><code class="language-bash">gcc -std=c11 -E q3.c -o q3.i          # Buoc 1: Tien xu ly (.c -&gt; .i)
gcc -std=c11 -S q3.i -o q3.s          # Buoc 2: Bien dich (.i -&gt; .s hop ngu)
gcc -std=c11 -c q3.s -o q3.o          # Buoc 3: Hop dich (.s -&gt; .o ma may nhi phan)
gcc q3.o -o q3_pipe                   # Buoc 4: Lien ket (.o + thu vien -&gt; tep chay)
wc -l q3.c q3.i q3.s
echo "grep marker in q3.c: $(grep -c LABFLOW_PIPELINE_MARKER q3.c)"
echo "grep marker in q3.i: $(grep -c LABFLOW_PIPELINE_MARKER q3.i || true)"
./q3_pipe &lt; tests/q3-1.in</code></pre>
<p><strong>Trên Windows Command Prompt / Dev-C++ (không có Git Bash):</strong> Bốn lệnh <code>gcc</code> (<code>-E</code>, <code>-S</code>, <code>-c</code> và <code>gcc q3.o -o q3_pipe.exe</code>) chạy y hệt, còn hai lệnh Unix <code>wc</code> và <code>grep</code> không có sẵn trong <code>cmd.exe</code>. Thay vào đó, hãy mở <code>q3.i</code> và <code>q3.s</code> trong Dev-C++ hoặc VS Code để xem số dòng và tìm (<code>Ctrl+F</code>) chữ <code>LABFLOW_PIPELINE_MARKER</code> — hoặc gõ <code>find /c "LABFLOW_PIPELINE_MARKER" q3.c</code> và <code>find /c "LABFLOW_PIPELINE_MARKER" q3.i</code> trong Command Prompt — rồi chạy <code>q3_pipe.exe &lt; tests&#92;q3-1.in</code>.</p>
<p>Output đo thật trên máy soạn (macOS arm64, Apple clang 21.0.0 — số dòng trong <code>q3.i</code> và <code>q3.s</code> trên máy bạn sẽ khác tuỳ header hệ điều hành và kiến trúc CPU Windows/Linux, nhưng <code>q3.i</code> luôn phình lên hàng trăm dòng và kết quả <code>grep</code> trên <code>q3.i</code> luôn bằng <code>0</code>):</p>
<div class="out">      22 q3.c
     588 q3.i
      76 q3.s
     686 total
grep marker in q3.c: 1
grep marker in q3.i: 0
Samples: 12.50, 15.00, 17.50
Average latency: 15.00 ms</div>
<p>Nhìn kỹ những con số vừa hiện ra: tệp <code>q3.c</code> vỏn vẹn 22 dòng đã nở thành 588 dòng ở <code>q3.i</code> vì bộ tiền xử lý dán trọn <code>&lt;stdio.h&gt;</code> vào đầu tệp, còn chữ <code>LABFLOW_PIPELINE_MARKER</code> tụt từ <code>1</code> xuống <code>0</code> chứng minh comment biến mất hoàn toàn trước khi bước 2 bắt đầu! (Sau này ở <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-n4-1-du-an-c">bài N4.1 — Nhiều file, header guard &amp; Makefile</a>, bạn sẽ dùng lại đúng dây chuyền này cho dự án nhiều tệp.)</p>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q3</code> đạt <code>3/3</code> test (hoặc <code>fc</code> + <code>%ERRORLEVEL% == 0</code> trên Windows CMD) với 0 cảnh báo, có đủ 4 tệp <code>q3.i</code>, <code>q3.s</code>, <code>q3.o</code>, <code>q3_pipe</code> (<code>q3_pipe.exe</code> trên Windows), bạn đã xác nhận <code>LABFLOW_PIPELINE_MARKER</code> không còn trong <code>q3.i</code> (bằng <code>grep</code>, <code>find /c</code> hoặc mở tệp tìm trong trình soạn thảo), và <code>./q3_pipe &lt; tests/q3-1.in</code> (Windows CMD: <code>q3_pipe.exe &lt; tests&#92;q3-1.in</code>) in <code>Average latency: 15.00 ms</code>.</p>

<h4>Nhiệm vụ 4 — Từ thuật toán sang C (<code>q4.c</code>) + Soi <code>sizeof</code> &amp; địa chỉ RAM thật (<code>probe.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Kết hợp quy trình 5 bước phát triển phần mềm (<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-2-phat-trien-phan-mem">bài 1.2</a>) với tính khả chuyển (portability — <code>sizeof</code>) và đánh địa chỉ duy nhất theo từng byte (<code>&amp;x</code>, <code>%p</code>) từ <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-0a-slides-nhap-mon-lap-trinh">slide 1.0a (slide 10, 19–21)</a>.</p>
<p><strong>Phần A — Bộ ước tính dung lượng log hằng ngày cho LabFlow (<code>q4.c</code>):</strong> Đọc kỹ thuật toán 4 bước trước khi gõ mã:</p>
<ol>
<li>Đọc 3 số nguyên dương kiểu <code>long</code>: <code>numDevices</code> (số thiết bị), <code>recordsPerDay</code> (số bản ghi/ngày/thiết bị) và <code>bytesPerRecord</code> (số byte/bản ghi) — đã có sẵn trong khung <code>q4.c</code>.</li>
<li>Tính <code>totalBytes = numDevices * recordsPerDay * bytesPerRecord;</code> và <code>totalBits = totalBytes * 8L;</code>.</li>
<li>Đổi sang KB và MB nhị phân bằng <code>1024.0</code> (phép chia số thực, tránh mất phần thập phân do chia số nguyên!): <code>sizeKB = (double)totalBytes / 1024.0;</code> và <code>sizeMB = sizeKB / 1024.0;</code>.</li>
<li>In ra đúng 3 dòng:
  <code>Total: &lt;totalBytes&gt; bytes (&lt;totalBits&gt; bits)</code>,
  <code>Size KB: &lt;sizeKB %.2f&gt; KB</code> và
  <code>Size MB: &lt;sizeMB %.2f&gt; MB</code>.</li>
</ol>
<p>Dữ liệu vào mẫu (<code>tests/q4-1.in</code> và <code>tests/q4-2.in</code>):</p>
<pre><code class="language-text"># tests/q4-1.in
10 256 200
# tests/q4-2.in
32 512 128</code></pre>
<p>Output mong đợi:</p>
<div class="out">Total: 512000 bytes (4096000 bits)
Size KB: 500.00 KB
Size MB: 0.49 MB</div>
<div class="out">Total: 2097152 bytes (16777216 bits)
Size KB: 2048.00 KB
Size MB: 2.00 MB</div>

<p><strong>Phần B — Tận mắt soi kích thước kiểu dữ liệu và địa chỉ RAM thật trên máy bạn (<code>probe.c</code>):</strong> Biên dịch và chạy tệp <code>probe.c</code> có sẵn <strong>2 lần liên tiếp</strong> (trên Windows CMD: biên dịch với <code>-o probe.exe</code> rồi chạy <code>probe.exe</code> hai lần):</p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o probe probe.c
echo "--- Run 1 ---" &amp;&amp; ./probe
echo "--- Run 2 ---" &amp;&amp; ./probe</code></pre>
<p>Output đo thật trên máy soạn (macOS arm64, Apple clang 21.0.0 — giá trị <code>sizeof(long)</code>, <code>sizeof(void *)</code> và dãy địa chỉ hex trên máy bạn <em>sẽ khác</em> tuỳ hệ điều hành và đổi ở mỗi lần chạy):</p>
<div class="out">--- Run 1 ---
sizeof(char)   = 1 byte
sizeof(int)    = 4 bytes
sizeof(long)   = 8 bytes
sizeof(double) = 8 bytes
sizeof(void *) = 8 bytes
sensorId    value = 101 | address = 0x16cf25758
sampleCount value = 240 | address = 0x16cf25754
--- Run 2 ---
sizeof(char)   = 1 byte
sizeof(int)    = 4 bytes
sizeof(long)   = 8 bytes
sizeof(double) = 8 bytes
sizeof(void *) = 8 bytes
sensorId    value = 101 | address = 0x16bde5758
sampleCount value = 240 | address = 0x16bde5754</div>
<p>Ba sự thật phần cứng hiện ra ngay trước mắt bạn:</p>
<ul>
<li><strong>Tính khả chuyển (Portability — <code>1.0a</code> slide 10 &amp; 19):</strong> Trên macOS/Linux 64-bit, <code>sizeof(long)</code> là <code>8</code> byte, trong khi trên Windows 64-bit (MinGW), <code>sizeof(long)</code> chỉ là <code>4</code> byte! Đừng bao giờ viết cứng kích thước kiểu — luôn hỏi máy bằng <code>sizeof</code>.</li>
<li><strong>Mỗi byte một địa chỉ duy nhất (<code>1.0a</code> slide 21):</strong> <code>sensorId</code> (<code>0x16cf25758</code>) và <code>sampleCount</code> (<code>0x16cf25754</code>) nằm ở hai địa chỉ RAM <em>khác nhau</em>, cách nhau đúng 4 byte (khớp <code>sizeof(int) = 4</code>). Bạn sẽ làm chủ toán tử <code>&amp;</code> và con trỏ ở <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-1-con-tro">Chương 6</a>.</li>
<li><strong>Vì sao địa chỉ đổi giữa Lần 1 và Lần 2 (góc bảo mật):</strong> Hệ điều hành hiện đại bật <strong>ASLR (Address Space Layout Randomization — ngẫu nhiên hoá bố cục không gian địa chỉ)</strong> để mỗi lần chạy chương trình nằm ở vùng nhớ khác nhau — chặn kẻ xấu lợi dụng lỗi bộ nhớ nhảy thẳng tới một địa chỉ RAM cố định viết sẵn trong mã độc!</li>
</ul>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q4</code> đạt <code>2/2</code> test với 0 cảnh báo, và chạy <code>./probe</code> hai lần thấy <code>sizeof(char) == 1</code> cùng hai địa chỉ hex khác nhau cho <code>sensorId</code> và <code>sampleCount</code>.</p>

<h4>Nhiệm vụ 5 — 🚨 Bắt lỗi / sửa sự cố: giải cứu tệp <code>q5.c</code> dính 6 lỗi kinh điển Chương 1</h4>
<p><strong>Vì sao làm bước này:</strong> Đi làm hay đi thi PE, khả năng đọc log đỏ và sửa mã hỏng nhanh quan trọng ngang việc viết mã mới. Nhiệm vụ này luyện thẳng kỹ năng đọc thông báo <code>tệp:dòng:cột: error:</code>, phân biệt lỗi bước 1–2 (tiền xử lý / biên dịch) với lỗi bước 4 (liên kết) và kiểm tra mã thoát (<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-0b-slides-bien-dich-cau-truc-c">slide 1.0b slide 31, 37, 39, 43–44</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-1-lap-trinh-la-gi">1.1</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-3-cau-truc-chuong-trinh-c">1.3</a>, mở đường cho <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-n1-1-debug">bài N1.1 — Đọc thông báo lỗi &amp; debug</a>).</p>
<p><strong>Tình huống sự cố:</strong> Một bạn cùng nhóm đẩy tệp <code>q5.c</code> làm báo cáo thiết bị hằng ngày cho LabFlow (đọc <code>totalKits</code> và <code>borrowedKits</code>, tính <code>availableKits = totalKits - borrowedKits</code>, in báo cáo 3 dòng rồi thoát mã <code>0</code>) nhưng không biên dịch được. Đây là nội dung <code>q5.c</code> kèm đúng số dòng:</p>
<pre><code class="language-c"> 1 | /*
 2 |  * Lab chuong 1 - Nhiem vu 5 (q5.c): Bao cao thiet bi LabFlow
 3 |  * Tep nay do dong doi gui len nhung BI LOI (6 loi kinh dien Chuong 1).
 4 |  * Bien dich: gcc -std=c11 -Wall -Wextra -o q5 q5.c
 5 |  */
 6 | 
 7 | /* Tam an ghi chu cu: /* v1.0 - nhap 2 so nguyen */ cap nhat cho LabFlow */
 8 | 
 9 | int Main(void) {
10 |     int totalKits;
11 |     int borrowedKits;
12 |     int availableKits;
13 | 
14 |     if (scanf("%d %d", &amp;totalKits, &amp;borrowedKits) != 2) {
15 |         return 1;
16 |     }
17 | 
18 |     availableKits = totalKits - borrowedKits;
19 | 
20 |     Printf("=== LABFLOW DAILY REPORT ===&#92;n");
21 |     printf("Total: %d | Borrowed: %d&#92;n", totalKits, borrowedKits)
22 |     printf("Available: %d&#92;n", availableKits);
23 | 
24 |     return 1;
25 | }</code></pre>

<p><strong>Đợt 1 — Biên dịch nguyên bản tệp hỏng để đọc dòng lỗi đầu tiên:</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q5 q5.c</code></pre>
<p>Output thật trên Apple clang 21.0.0 (trên GCC/MinGW câu chữ thông báo khác đi đôi chút nhưng cũng vấp ngay tại dòng 7):</p>
<div class="out">q5.c:7:23: warning: '/*' within block comment [-Wcomment]
    7 | /* Tam an ghi chu cu: /* v1.0 - nhap 2 so nguyen */ cap nhat cho LabFlow */
      |                       ^
q5.c:7:53: error: unknown type name 'cap'
    7 | /* Tam an ghi chu cu: /* v1.0 - nhap 2 so nguyen */ cap nhat cho LabFlow */
      |                                                     ^
q5.c:7:61: error: expected ';' after top level declarator
    7 | /* Tam an ghi chu cu: /* v1.0 - nhap 2 so nguyen */ cap nhat cho LabFlow */
      |                                                             ^
      |                                                             ;
1 warning and 2 errors generated.</div>
<p><strong>Nhiệm vụ chẩn đoán của bạn (6 lỗi trải qua 4 đợt):</strong> Áp dụng <strong>quy tắc vàng</strong> — luôn sửa lỗi <em>đầu tiên</em> từ trên xuống, lưu tệp rồi biên dịch lại! Sửa xong Đợt 1 sẽ mở khoá phần thân tệp và làm lộ dần các đợt lỗi tiếp theo:</p>
<ul>
<li><strong>Đợt 1 (Bước 1 — Tiền xử lý):</strong> một lỗi quy tắc comment khối làm rò văn bản thường sang Bước 2 trước khi trình biên dịch kịp đọc vào thân hàm.</li>
<li><strong>Đợt 2 (Bước 2 — Biên dịch):</strong> 3 lỗi khai báo/cú pháp kinh điển (thiếu tệp tiêu đề chuẩn, viết sai hoa/thường, thiếu dấu kết thúc câu lệnh).</li>
<li><strong>Đợt 3 (Bước 4 — Liên kết):</strong> Bước 2 qua sạch không còn lỗi cú pháp, nhưng trình liên kết vẫn báo hỏng vì thiếu điểm khởi động của chương trình.</li>
<li><strong>Đợt 4 (Khi chạy / Kiểm tra máy chấm):</strong> biên dịch thành công và in đúng 3 dòng, nhưng <code>bash cham.sh q5</code> (hoặc gõ <code>echo %ERRORLEVEL%</code> ngay sau <code>q5.exe</code> trên Windows CMD) vẫn đánh rớt vì sai mã thoát.</li>
</ul>
<p>Hãy tự chẩn đoán và sửa lần lượt từng đợt trước — chỉ mở <strong>Gợi ý 2</strong> và <strong>Gợi ý 3</strong> bên dưới nếu bạn bị kẹt ở một đợt nào đó và muốn đối chiếu log lỗi Đợt 2–4 thật.</p>

<p>Output mong đợi cho <code>tests/q5-1.in</code> (<code>25 9</code>) và <code>tests/q5-2.in</code> (<code>40 40</code>) sau khi sửa đủ 6 lỗi:</p>
<div class="out">=== LABFLOW DAILY REPORT ===
Total: 25 | Borrowed: 9
Available: 16</div>
<div class="out">=== LABFLOW DAILY REPORT ===
Total: 40 | Borrowed: 40
Available: 0</div>
<p><strong>Đạt khi:</strong> Sửa sạch cả 6 lỗi trong <code>q5.c</code>, lệnh <code>gcc -std=c11 -Wall -Wextra -o q5 q5.c</code> ra 0 lỗi và 0 cảnh báo, và chạy <code>bash cham.sh</code> báo <code>KET QUA: 12/12 test DAT</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Sửa tệp <code>.c</code> xong chạy lại tệp thực thi cũ mà QUÊN biên dịch lại.</strong> Vì C là ngôn ngữ <em>biên dịch</em> (<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-2-phat-trien-phan-mem">1.2</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-0b-slides-bien-dich-cau-truc-c">1.0b slide 43</a>), bấm Lưu trên <code>q1.c</code> KHÔNG tự cập nhật tệp chạy <code>./q1</code> (hay <code>q1.exe</code>). Nhiều bạn sửa lỗi rồi quên lưu hoặc quên gõ lại <code>gcc</code>, chạy lại thấy kết quả y hệt cũ liền tưởng "trình biên dịch bị điên". Cách tránh: luôn thuộc nằm lòng vòng <strong>Lưu → Biên dịch → Chạy</strong> (hoặc gọi <code>bash cham.sh q1</code> vì script luôn tự biên dịch lại trước khi chấm).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Lưu tệp đuôi <code>.cpp</code> hoặc <code>.c.txt</code>, hoặc gõ code trong Word/Google Docs.</strong> Lưu thành <code>q1.cpp</code> khiến Dev-C++ gọi trình biên dịch C++ áp bộ luật khác chuẩn C11 của phòng thi PE. Lưu từ Notepad mà quên chọn <em>All Files</em> sẽ thành <code>q1.c.txt</code>, làm <code>gcc q1.c</code> báo <code>No such file or directory</code>. Dán từ Word biến ngoặc kép thẳng <code>"</code> thành ngoặc cong <code>“ ”</code> gây lỗi cú pháp rất khó hiểu. Cách tránh: bật hiển thị phần mở rộng tệp trên máy, viết bằng VS Code hoặc Dev-C++ với đuôi <code>.c</code> và chỉ dùng dấu nháy thẳng.</p></div>
<table>
<thead><tr><th>Triệu chứng</th><th>Nguyên nhân</th><th>Cách sửa</th></tr></thead>
<tbody>
<tr><td><code>gcc: error: q1.c: No such file or directory</code></td><td>Terminal đang đứng sai thư mục (chưa vào <code>prf192-lab-1</code>) hoặc tệp bị lưu thành <code>q1.c.txt</code>.</td><td>Gõ <code>pwd</code> và <code>ls</code> (Windows CMD: <code>cd</code> và <code>dir</code>), <code>cd</code> vào đúng thư mục <code>prf192-lab-1</code> rồi kiểm lại tên tệp.</td></tr>
<tr><td><code>cham.sh</code> báo <code>[SAI]</code> dù nhìn mắt thấy chữ giống hệt</td><td>Thiếu <code>&#92;n</code> cuối dòng, thừa dấu cách cuối dòng, sai hoa/thường (<code>Ready</code> vs <code>READY</code>) hoặc lỡ in thêm chuỗi nhắc <code>"Nhap: "</code>.</td><td>Đọc kỹ phần <code>diff</code>: dòng bắt đầu bằng <code>-</code> là đáp án chuẩn, dòng <code>+</code> là chữ chương trình bạn in ra — khớp lại từng ký tự.</td></tr>
<tr><td><code>q2</code> in <code>4000 bytes</code> thay vì <code>4096 bytes</code></td><td>Nhân theo hệ thập phân <code>1000</code> thay vì đơn vị bộ nhớ nhị phân <code>1024</code> (<code>2^10</code>).</td><td>Luôn dùng <code>1024</code> (<code>1024L</code> / <code>1024.0</code>) khi đổi KB và MB bộ nhớ trong PRF192.</td></tr>
<tr><td><code>q4</code> in <code>Size MB: 0.00 MB</code> với <code>512000</code> bytes</td><td>Chia hai số nguyên (<code>totalBytes / 1024</code>) trước khi đổi sang <code>double</code> nên bị cắt cụt phần lẻ!</td><td>Ép kiểu trước khi chia: <code>(double)totalBytes / 1024.0</code> rồi <code>sizeKB / 1024.0</code> (bẫy chia nguyên sẽ học kỹ ở Chương 2–3).</td></tr>
<tr><td><code>[SAI MA THOAT] exit code = 1</code> dù output đúng y chang</td><td>Cuối <code>main()</code> viết nhầm <code>return 1;</code> thay vì <code>return 0;</code> (hoặc <code>scanf</code> đọc lỗi).</td><td>Trả <code>0</code> khi chạy thành công; chỉ dùng giá trị khác <code>0</code> như <code>1</code> cho nhánh báo lỗi.</td></tr>
</tbody>
</table>

<h3>💡 Gợi ý</h3>
<p>Tự làm trước. Kẹt ở đâu hãy mở từng bậc gợi ý một, đừng nhảy thẳng xuống lời giải.</p>
<details><summary>Gợi ý 1 — Hướng nghĩ cho từng nhiệm vụ</summary>
<ul>
<li><strong>Nhiệm vụ 1:</strong> Đếm kỹ 4 dòng: đúng 3 dấu <code>=</code> mỗi bên (có 1 dấu cách quanh chữ <code>LABFLOW CHECK-IN</code>), <code>DE-%d</code> dính liền sau dấu gạch nối, và mỗi câu <code>printf</code> đều có <code>&#92;n</code> ở cuối.</li>
<li><strong>Nhiệm vụ 2:</strong> Không cần tạo biến thứ hai để in ký tự ASCII — chỉ cần dùng lại chính biến <code>code</code> với đặc tả <code>%c</code> để <code>printf</code> diễn giải byte đó theo bảng mã ASCII, và đổi KB sang byte/bit bằng <code>1024L</code> và <code>8L</code>.</li>
<li><strong>Nhiệm vụ 3:</strong> Nhớ chia cho <code>3.0</code> (số thực) và in bằng <code>%.2f</code>. Ở Phần B, chạy đúng thứ tự 4 lệnh <code>-E</code>, <code>-S</code>, <code>-c</code>, rồi liên kết.</li>
<li><strong>Nhiệm vụ 4:</strong> Giữ <code>totalBytes</code> và <code>totalBits</code> ở kiểu <code>long</code> (in <code>%ld</code>), còn <code>sizeKB</code>/<code>sizeMB</code> dùng <code>double</code> chia cho <code>1024.0</code> (in <code>%.2f</code>).</li>
<li><strong>Nhiệm vụ 5:</strong> Sửa từ lỗi ĐẦU TIÊN ở trên cùng, lưu lại rồi biên dịch lại — đừng cố đọc lỗi thứ 10 khi lỗi thứ 1 còn chưa sửa! Hãy để ý comment khối <code>/* */</code> không lồng được, tệp tiêu đề <code>stdio.h</code>, tính phân biệt hoa/thường (cả lời gọi hàm lẫn điểm khởi động), dấu chấm phẩy bị thiếu và mã thoát cuối hàm.</li>
</ul>
</details>
<details><summary>Gợi ý 2 — Mẫu định dạng printf (Nhiệm vụ 1–4) &amp; chẩn đoán Đợt 1–2 của q5.c</summary>
<pre><code class="language-c">/* Nhiem vu 1 */
printf("=== LABFLOW CHECK-IN ===&#92;n");
printf("Room: DE-%d&#92;n", roomCode);

/* Nhiem vu 2 */
bytes = kilobytes * 1024L;
bits = bytes * 8L;
printf("Information (ASCII): %c&#92;n", code);
printf("Buffer: %ld KB = %ld bytes (%ld bits)&#92;n", kilobytes, bytes, bits);

/* Nhiem vu 3 */
avg = (s1 + s2 + s3) / 3.0;
printf("Samples: %.2f, %.2f, %.2f&#92;n", s1, s2, s3);

/* Nhiem vu 4 */
sizeKB = (double)totalBytes / 1024.0;
sizeMB = sizeKB / 1024.0;</code></pre>
<p><strong>Nhiệm vụ 5 — Đợt 1 (Lỗi 1, dòng 7):</strong> Comment khối <code>/* */</code> trong C <em>không lồng vào nhau được</em> (<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-0b-slides-bien-dich-cau-truc-c">1.0b slide 37</a>). Bộ tiền xử lý đóng comment ngay tại dấu <code>*/</code> <strong>đầu tiên</strong>, khiến cụm chữ <code>cap nhat cho LabFlow */</code> rò sang Bước 2 thành mã C hỏng. Bỏ cặp <code>/* ... */</code> lồng bên trong rồi biên dịch lại, bạn sẽ thấy <strong>Đợt 2</strong> (đo thật trên Apple clang 21.0.0):</p>
<div class="out">q5.c:14:9: error: call to undeclared library function 'scanf' with type 'int (const char *restrict, ...)'; ISO C99 and later do not support implicit function declarations [-Wimplicit-function-declaration]
   14 |     if (scanf("%d %d", &amp;totalKits, &amp;borrowedKits) != 2) {
      |         ^
q5.c:14:9: note: include the header &lt;stdio.h&gt; or explicitly provide a declaration for 'scanf'
q5.c:20:5: error: call to undeclared function 'Printf'; ISO C99 and later do not support implicit function declarations [-Wimplicit-function-declaration]
   20 |     Printf("=== LABFLOW DAILY REPORT ===&#92;n");
      |     ^
q5.c:21:5: error: call to undeclared library function 'printf' with type 'int (const char *, ...)'; ISO C99 and later do not support implicit function declarations [-Wimplicit-function-declaration]
   21 |     printf("Total: %d | Borrowed: %d&#92;n", totalKits, borrowedKits)
      |     ^
q5.c:21:5: note: include the header &lt;stdio.h&gt; or explicitly provide a declaration for 'printf'
q5.c:21:66: error: expected ';' after expression
   21 |     printf("Total: %d | Borrowed: %d&#92;n", totalKits, borrowedKits)
      |                                                                  ^
      |                                                                  ;
4 errors generated.</div>
<p><strong>Chẩn đoán Đợt 2 (Lỗi 2, 3, 4):</strong> (2) thêm <code>#include &lt;stdio.h&gt;</code> ở đầu <code>q5.c</code> để khai báo <code>scanf</code> và <code>printf</code>; (3) sửa <code>Printf</code> viết hoa ở dòng 20 thành <code>printf</code>; (4) thêm dấu chấm phẩy <code>;</code> ở cuối dòng 21 (lưu ý: clang chỉ ngay cuối dòng 21, còn một số trình biên dịch khác có thể báo ở đầu dòng 22 — luôn ngó cả dòng báo lỗi lẫn dòng ngay phía trên!).</p>
</details>
<details><summary>Gợi ý 3 — Log Đợt 3–4 của q5.c &amp; danh sách soát cuối</summary>
<p><strong>Đợt 3 (Lỗi 5 — Lỗi liên kết Bước 4):</strong> Sau khi sửa xong Lỗi 1–4, Bước 2 qua sạch nhưng biên dịch vẫn hỏng ở <strong>Bước 4 (Liên kết — Linking)</strong> (đo thật trên Apple clang 21.0.0):</p>
<div class="out">Undefined symbols for architecture arm64:
  "_main", referenced from:
      &lt;initial-undefines&gt;
ld: symbol(s) not found for architecture arm64
clang: error: linker command failed with exit code 1 (use -v to see invocation)</div>
<p>Nhìn dòng <code>ld: symbol(s) not found</code> đối với <code>_main</code> (trên Windows/Linux GCC trình liên kết in câu chữ khác nhưng cùng một ý: thiếu điểm khởi động <code>main</code>). Bước 2 qua trót lọt vì <code>int Main(void)</code> vẫn là tên hàm hợp lệ, nhưng trình liên kết chỉ tìm đúng chữ thường <code>main</code>. Đổi <code>Main</code> → <code>main</code> ở dòng 9 rồi biên dịch lại.</p>
<p><strong>Đợt 4 (Lỗi 6 — Trả sai mã thoát):</strong> Giờ <code>q5.c</code> biên dịch 0 cảnh báo và in đúng 3 dòng, nhưng <code>bash cham.sh q5</code> vẫn đánh rớt:</p>
<div class="out">=== q5 (q5.c) ===
  [SAI MA THOAT] q5-1 (exit code = 1, can return 0)
  [SAI MA THOAT] q5-2 (exit code = 1, can return 0)
----------------------------------------
KET QUA: 0/2 test DAT</div>
<p>Dòng 24 đang trả <code>return 1;</code> ngay cả khi chạy bình thường! Hãy đổi <code>return 1;</code> ở cuối hàm thành <code>return 0;</code> (giữ nguyên <code>return 1;</code> bên trong nhánh <code>if (scanf(...) != 2)</code> vì nhánh đó xử lý lỗi nhập!). Ở <code>q1.c</code>–<code>q4.c</code>, nhớ xoá các dòng <code>(void)...;</code> thừa sau khi bạn đã dùng các biến đó.</p>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<p>Tự chấm nghiêm túc trước khi mở lời giải. Tổng đúng <strong>10 điểm</strong>.</p>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 (<code>q1.c</code>): cấu trúc 4 thành phần, in đúng 4 dòng &amp; mã thoát <code>0</code>/<code>1</code></td><td>1.5</td><td><code>bash cham.sh q1</code> đạt <code>2/2</code>; nhập chữ trả mã thoát <code>1</code>.</td></tr>
<tr><td>Nhiệm vụ 2 (<code>q2.c</code>): diễn giải <code>%d</code> vs <code>%c</code> &amp; đổi đơn vị nhị phân <code>1024</code>/<code>8</code></td><td>1.5</td><td><code>bash cham.sh q2</code> đạt <code>3/3</code> (gồm cả ASCII <code>48 → '0'</code>).</td></tr>
<tr><td>Nhiệm vụ 3 (<code>q3.c</code>): trung bình độ trễ + tự chạy dây chuyền 4 bước (<code>.i</code>, <code>.s</code>, <code>.o</code>, tệp chạy)</td><td>2</td><td><code>bash cham.sh q3</code> đạt <code>3/3</code>; tạo đủ <code>q3.i</code>/<code>q3.s</code>/<code>q3.o</code> và kiểm chứng marker biến mất trong <code>q3.i</code>.</td></tr>
<tr><td>Nhiệm vụ 4 (<code>q4.c</code> + <code>probe.c</code>): ước tính dung lượng log + quan sát <code>sizeof</code> &amp; ASLR</td><td>1.5</td><td><code>bash cham.sh q4</code> đạt <code>2/2</code>; chạy <code>./probe</code> 2 lần xác nhận <code>sizeof(char) == 1</code> và hai địa chỉ khác nhau.</td></tr>
<tr><td>Nhiệm vụ 5 (<code>q5.c</code>): chẩn đoán và sửa đủ 6 lỗi kinh điển Chương 1</td><td>2.5</td><td><code>bash cham.sh q5</code> đạt <code>2/2</code> với 0 lỗi, 0 cảnh báo và mã thoát <code>0</code>.</td></tr>
<tr><td>Phong cách C11 sạch &amp; 0 cảnh báo trên toàn bộ bài</td><td>1</td><td>Cả <code>q1.c</code>–<code>q5.c</code> biên dịch sạch với <code>-std=c11 -Wall -Wextra</code>, thụt lề 4 dấu cách, không dùng <code>void main()</code> hay <code>system("pause")</code>.</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td><code>bash cham.sh</code> in <code>KET QUA: 12/12 test DAT</code>.</td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p><strong>1. Lời giải <code>q1.c</code></strong> — đủ 4 thành phần chuẩn, dùng <code>int main(void)</code>, mỗi dòng kết thúc bằng <code>&#92;n</code> và trả <code>0</code> khi thành công (chỉ trả <code>1</code> khi <code>scanf</code> đọc thất bại):</p>
<pre><code class="language-c">/*
 * Lab chuong 1 - Loi giai Nhiem vu 1 (q1.c): Phieu check-in phong lab LabFlow
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q1 q1.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int roomCode;

    if (scanf("%d", &amp;roomCode) != 1) {
        return 1;
    }

    printf("=== LABFLOW CHECK-IN ===&#92;n");
    printf("Room: DE-%d&#92;n", roomCode);
    printf("Course: PRF192 (C11)&#92;n");
    printf("Status: READY&#92;n");

    return 0;
}</code></pre>

<p><strong>2. Lời giải <code>q2.c</code></strong> — dùng lại đúng biến <code>code</code> cho cả <code>%d</code> và <code>%c</code> để chứng minh Dữ liệu vs Thông tin, dùng hằng <code>1024L</code> và <code>8L</code> để phép nhân giữ nguyên độ rộng kiểu <code>long</code>:</p>
<pre><code class="language-c">/*
 * Lab chuong 1 - Loi giai Nhiem vu 2 (q2.c): Du lieu vs Thong tin &amp; Don vi bo nho
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q2 q2.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    int code;
    long kilobytes;
    long bytes;
    long bits;

    if (scanf("%d %ld", &amp;code, &amp;kilobytes) != 2) {
        return 1;
    }

    bytes = kilobytes * 1024L;
    bits = bytes * 8L;

    printf("Raw data (decimal): %d&#92;n", code);
    printf("Information (ASCII): %c&#92;n", code);
    printf("Buffer: %ld KB = %ld bytes (%ld bits)&#92;n", kilobytes, bytes, bits);

    return 0;
}</code></pre>

<p><strong>3. Lời giải <code>q3.c</code></strong> — chia cho <code>3.0</code> để giữ phần thập phân và giữ nguyên comment đánh dấu để kiểm chứng bước tiền xử lý <code>-E</code>:</p>
<pre><code class="language-c">/*
 * Lab chuong 1 - Loi giai Nhiem vu 3 (q3.c): Do tre trung binh &amp; Day chuyen 4 buoc
 * LABFLOW_PIPELINE_MARKER (comment nay se bien mat sau buoc tien xu ly -E)
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q3 q3.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    double s1, s2, s3;
    double avg;

    if (scanf("%lf %lf %lf", &amp;s1, &amp;s2, &amp;s3) != 3) {
        return 1;
    }

    avg = (s1 + s2 + s3) / 3.0;

    printf("Samples: %.2f, %.2f, %.2f&#92;n", s1, s2, s3);
    printf("Average latency: %.2f ms&#92;n", avg);

    return 0;
}</code></pre>

<p><strong>4. Lời giải <code>q4.c</code></strong> — lưu tổng byte/bit bằng <code>long</code> và ép kiểu sang <code>double</code> <em>trước</em> khi chia cho <code>1024.0</code> để tránh lỗi chia số nguyên bị cắt cụt:</p>
<pre><code class="language-c">/*
 * Lab chuong 1 - Loi giai Nhiem vu 4 (q4.c): Uoc tinh bo nho log thiet bi LabFlow
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q4 q4.c
 */
#include &lt;stdio.h&gt;

int main(void) {
    long numDevices;
    long recordsPerDay;
    long bytesPerRecord;
    long totalBytes;
    long totalBits;
    double sizeKB;
    double sizeMB;

    if (scanf("%ld %ld %ld", &amp;numDevices, &amp;recordsPerDay, &amp;bytesPerRecord) != 3) {
        return 1;
    }

    totalBytes = numDevices * recordsPerDay * bytesPerRecord;
    totalBits = totalBytes * 8L;
    sizeKB = (double)totalBytes / 1024.0;
    sizeMB = sizeKB / 1024.0;

    printf("Total: %ld bytes (%ld bits)&#92;n", totalBytes, totalBits);
    printf("Size KB: %.2f KB&#92;n", sizeKB);
    printf("Size MB: %.2f MB&#92;n", sizeMB);

    return 0;
}</code></pre>

<p><strong>5. Lời giải <code>q5.c</code></strong> — tổng hợp chẩn đoán đủ 6 lỗi kinh điển Chương 1 qua 4 đợt:</p>
<ul>
<li><strong>Đợt 1 — Lỗi 1 (Bước 1 Tiền xử lý, dòng 7):</strong> comment lồng <code>/* ... /* ... */ ... */</code> đóng sớm ở dấu <code>*/</code> đầu tiên, làm rò <code>cap nhat cho LabFlow */</code> sang Bước 2. Cách sửa: bỏ cặp <code>/* */</code> lồng bên trong.</li>
<li><strong>Đợt 2 — Lỗi 2 (Bước 2 Biên dịch, đầu tệp):</strong> thiếu <code>#include &lt;stdio.h&gt;</code> khiến <code>scanf</code> và <code>printf</code> chưa được khai báo. Cách sửa: thêm <code>#include &lt;stdio.h&gt;</code>.</li>
<li><strong>Đợt 2 — Lỗi 3 (Bước 2 Biên dịch, dòng 20):</strong> <code>Printf</code> viết hoa chữ <code>P</code> trong ngôn ngữ phân biệt hoa/thường. Cách sửa: đổi thành chữ thường <code>printf</code>.</li>
<li><strong>Đợt 2 — Lỗi 4 (Bước 2 Biên dịch, dòng 21):</strong> thiếu dấu chấm phẩy <code>;</code> ở cuối câu lệnh <code>printf</code>. Cách sửa: thêm <code>;</code>.</li>
<li><strong>Đợt 3 — Lỗi 5 (Bước 4 Liên kết, dòng 9):</strong> <code>int Main(void)</code> qua được Bước 2 như một hàm thường, nhưng trình liên kết báo hỏng vì thiếu điểm khởi động <code>main</code> (trên Apple clang báo không thấy <code>_main</code>; trên Windows/Linux GCC trình liên kết in câu chữ khác nhưng cùng một ý: thiếu điểm khởi động <code>main</code>). Cách sửa: đổi <code>Main</code> → <code>main</code>.</li>
<li><strong>Đợt 4 — Lỗi 6 (Khi chạy / Mã thoát, dòng 24):</strong> câu lệnh cuối hàm trả <code>return 1;</code> báo thất bại cho hệ điều hành/máy chấm dù đầu ra đúng. Cách sửa: đổi dòng 24 thành <code>return 0;</code>, giữ nguyên <code>return 1;</code> trong nhánh kiểm lỗi <code>if (scanf(...) != 2)</code>.</li>
</ul>
<pre><code class="language-c">/*
 * Lab chuong 1 - Loi giai Nhiem vu 5 (q5.c): Bao cao thiet bi LabFlow (da sua 6 loi)
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q5 q5.c
 */
#include &lt;stdio.h&gt;

/* v1.0 - nhap 2 so nguyen, cap nhat cho LabFlow */

int main(void) {
    int totalKits;
    int borrowedKits;
    int availableKits;

    if (scanf("%d %d", &amp;totalKits, &amp;borrowedKits) != 2) {
        return 1;
    }

    availableKits = totalKits - borrowedKits;

    printf("=== LABFLOW DAILY REPORT ===&#92;n");
    printf("Total: %d | Borrowed: %d&#92;n", totalKits, borrowedKits);
    printf("Available: %d&#92;n", availableKits);

    return 0;
}</code></pre>

<p><strong>Chạy máy chấm toàn bộ lời giải (output chạy thật đo trên máy soạn: macOS arm64, Apple clang 21.0.0):</strong></p>
<pre><code class="language-bash">bash cham.sh</code></pre>
<div class="out">=== q1 (q1.c) ===
  [DAT]  q1-1
  [DAT]  q1-2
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
----------------------------------------
KET QUA: 12/12 test DAT</div>
<p><strong>Vì sao chọn cách viết này:</strong> Mọi tệp đều dùng chuẩn <code>int main(void)</code> (tránh <code>void main()</code> sai chuẩn), kiểm tra giá trị trả về của <code>scanf</code> (bền vững — <code>1.0a</code> slide 11), không dùng hàm chỉ chạy trên Windows như <code>conio.h</code> hay <code>system("pause")</code> (khả chuyển — <code>1.0a</code> slide 10), và tránh <code>%zu</code>/<code>%lld</code> bằng cách ép <code>(int)sizeof(...)</code> in <code>%d</code> cùng <code>long</code> in <code>%ld</code> để chạy nhất quán trên cả macOS clang, Linux GCC lẫn Windows MinGW/Dev-C++.</p>
</details>

<h3>🚀 Thử thách thêm</h3>
<p>Đã đạt 12/12? Thử sức thêm 3 thử thách thực chiến đúng tầm Chương 1 (chưa cần dùng vòng lặp Chương 4):</p>
<ol>
<li><strong>Đọc thẳng lệnh hợp ngữ trong <code>q3.s</code>:</strong> Mở tệp <code>q3.s</code> vừa sinh ở Nhiệm vụ 3, tìm nhãn <code>main</code> và dòng lệnh gọi hàm in (trên máy soạn macOS arm64 với Apple clang 21.0.0, chúng hiện dưới dạng <code>_main:</code> và <code>bl _printf</code>; trên Windows MinGW hoặc Linux GCC tên nhãn, lệnh gọi và tên hàm in sẽ khác tuỳ kiến trúc CPU và thư viện C). Tiếp theo, sinh hai tệp hợp ngữ riêng để so sánh bản không tối ưu với bản tối ưu tốc độ: <code>gcc -std=c11 -O0 -S q3.c -o q3_O0.s</code> và <code>gcc -std=c11 -O2 -S q3.c -o q3_O2.s</code> (lưu ý: <code>-O2</code> tối ưu tốc độ chứ không nhất thiết giảm số dòng nên tuỳ trình biên dịch, <code>q3_O2.s</code> có thể ngắn hơn hoặc dài hơn <code>q3_O0.s</code>). <em>Đạt khi:</em> bạn chỉ ra được nhãn <code>main</code>, dòng lệnh gọi hàm in cùng 1–2 khác biệt cụ thể giữa <code>q3_O0.s</code> và <code>q3_O2.s</code>.</li>
<li><strong>Tự tái hiện bẫy "tệp thực thi cũ":</strong> Sửa dòng 4 của <code>q1.c</code> thành <code>Status: STANDBY</code>, lưu tệp rồi chạy <code>./q1 &lt; tests/q1-1.in</code> <em>mà không biên dịch lại</em>. Quan sát thấy nó vẫn in <code>READY</code>. Sau đó biên dịch lại và chạy để thấy <code>STANDBY</code> (nhớ sửa lại <code>READY</code> để <code>cham.sh</code> vẫn đạt 12/12). <em>Đạt khi:</em> bạn tự chứng kiến hiện tượng tệp chạy cũ và khôi phục lại <code>12/12</code>.</li>
<li><strong>Gây thử lỗi Bước 1 (Tiền xử lý):</strong> Sao chép tạm <code>q1.c</code> sang <code>bad_header.c</code>, đổi <code>#include &lt;stdio.h&gt;</code> thành <code>#include &lt;stdio_missing.h&gt;</code> rồi biên dịch. So sánh câu báo lỗi Bước 1 này với lỗi cú pháp Bước 2 và lỗi liên kết Bước 4 ở Nhiệm vụ 5. <em>Đạt khi:</em> nhìn thông báo lỗi là bạn phân loại ngay được nó hỏng ở Bước 1 (Tiền xử lý), Bước 2 (Biên dịch) hay Bước 4 (Liên kết).</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p><strong>Lab này ứng với việc gì khi đi làm:</strong> Dù chuyên ngành chính của bạn là Node.js, Java hay Spring Boot, việc nắm chắc tệp nhị phân biên dịch, mã thoát tiến trình và tính khả chuyển nền tảng giúp bạn tránh những sự cố rất đắt giá ngoài đời thật. Chính trên <strong>cuongthai.com (ngày 18/08/2026)</strong>, ảnh Docker backend từng bị dựng nhầm Dockerfile (nền Alpine Linux dùng thư viện C <code>musl</code> trong khi engine Prisma đã biên dịch cần <code>glibc</code>) — build xanh, đẩy ảnh xanh, rồi backend khởi động lại liên tục khiến <strong>API chết 502 khoảng 7 phút</strong>! Đó chính là bài học <strong>Tính khả chuyển (Portability: nền tảng = CPU + HĐH/thư viện hệ thống)</strong> của Chương 1 đập thẳng vào production. Tương tự, mọi hệ thống CI/CD (GitHub Actions, healthcheck của Docker, script triển khai) đều quyết định bước chạy ĐẠT hay RỚT dựa vào <strong>mã thoát (exit code)</strong> <code>0</code> hay khác <code>0</code>; còn đội lập trình nhúng/IoT thì làm việc hằng ngày với các tệp trung gian <code>.i</code>/<code>.s</code>/<code>.o</code> và lỗi liên kết.</p>
<p><strong>3 câu phỏng vấn fresher hay gặp (kèm hướng trả lời gọn):</strong></p>
<ol>
<li><strong>"Chuyện gì xảy ra phía sau khi bạn gõ <code>gcc main.c -o app</code>?"</strong>
  <br><em>Trả lời mẫu:</em> Trải qua 4 bước theo thứ tự: (1) <strong>Tiền xử lý</strong> (<code>-E</code> → <code>.i</code>) dán header <code>#include</code>, thay macro, xoá comment; (2) <strong>Biên dịch</strong> (<code>-S</code> → <code>.s</code>) kiểm cú pháp/ngữ nghĩa và dịch C sang hợp ngữ; (3) <strong>Hợp dịch</strong> (<code>-c</code> → <code>.o</code>) dịch hợp ngữ sang mã máy nhị phân; (4) <strong>Liên kết</strong> ghép các tệp <code>.o</code> với thư viện chuẩn như <code>libc</code>, nối lời gọi hàm như <code>printf</code> và gắn điểm vào tại <code>main</code> để ra tệp thực thi.</li>
<li><strong>"Phân biệt lỗi biên dịch (compile error) với lỗi liên kết (linker error) thế nào?"</strong>
  <br><em>Trả lời mẫu:</em> Lỗi biên dịch xảy ra ở Bước 2 trong phạm vi một tệp nguồn — như sai cú pháp (thiếu <code>;</code>), sai kiểu, gọi tên chưa khai báo. Lỗi liên kết xảy ra ở Bước 4 sau khi tệp đối tượng <code>.o</code> đã tạo xong — tên hàm có khai báo nên bước 2 qua được, nhưng không có tệp <code>.o</code> hay thư viện nào cung cấp phần thân thật của hàm đó (ví dụ thiếu <code>main</code> hoặc quên liên kết thư viện).</li>
<li><strong>"Vì sao <code>main()</code> trả về <code>0</code>, và tại sao địa chỉ RAM in bằng <code>%p</code> lại đổi ở mỗi lần chạy?"</strong>
  <br><em>Trả lời mẫu:</em> <code>return 0;</code> báo với hệ điều hành và các script tự động/CI rằng chương trình kết thúc thành công (giá trị khác 0 báo lỗi). Địa chỉ đổi mỗi lần chạy vì hệ điều hành hiện đại bật <strong>ASLR</strong> (ngẫu nhiên hoá bố cục địa chỉ) để kẻ tấn công không đoán trước được địa chỉ cố định trong RAM khi khai thác lỗi bộ nhớ.</li>
</ol>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Compiler (Trình biên dịch)</span><span class="v">Công cụ dịch toàn bộ mã nguồn sang mã máy trước khi chạy (như C); bắt lỗi cú pháp trước khi bất kỳ dòng nào thực thi.</span></div>
<div class="kv"><span class="k">Interpreter (Trình thông dịch)</span><span class="v">Công cụ đọc và thực thi mã nguồn từng bước qua chương trình chạy nền, không tạo tệp nhị phân độc lập.</span></div>
<div class="kv"><span class="k">Preprocessor (Bộ tiền xử lý)</span><span class="v">Bước 1 của dây chuyền C (<code>-E</code>): dán tệp <code>#include</code>, thay macro và xoá sạch comment để tạo tệp <code>.i</code>.</span></div>
<div class="kv"><span class="k">Linker (Trình liên kết)</span><span class="v">Bước 4 của dây chuyền C: ghép tệp đối tượng <code>.o</code> với mã thư viện, điền địa chỉ hàm và chốt <code>main</code> làm điểm khởi động.</span></div>
<div class="kv"><span class="k">Data vs Information (Dữ liệu vs Thông tin)</span><span class="v">Dữ liệu là các bit/giá trị thô (vd <code>0100 0001</code>); Thông tin là ý nghĩa sinh ra khi áp cách diễn giải/kiểu (<code>65</code> hay <code>'A'</code>).</span></div>
<div class="kv"><span class="k">Byte &amp; Word (Byte &amp; Từ máy)</span><span class="v">Byte (8 bit) là đơn vị đánh địa chỉ nhỏ nhất của RAM; từ máy (32 hoặc 64 bit hiện nay) là độ rộng thanh ghi tự nhiên của CPU.</span></div>
<div class="kv"><span class="k">Exit code (Mã thoát)</span><span class="v">Số nguyên <code>main()</code> trả về hệ điều hành: <code>0</code> là thành công, khác <code>0</code> (vd <code>1</code>) báo lỗi cho script và máy chấm.</span></div>
<div class="kv"><span class="k">Portability (Tính khả chuyển)</span><span class="v">Khả năng chương trình biên dịch và chạy trên nhiều nền tảng (CPU + HĐH) với ít sửa đổi nhất nhờ tuân thủ chuẩn C và dùng <code>sizeof</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Một chương trình C11 chuẩn gồm 4 thành phần: <code>#include &lt;stdio.h&gt;</code>, <code>int main(void)</code>, các câu lệnh kết thúc bằng <code>;</code> nằm trong <code>&#123; &#125;</code>, và <code>return 0;</code> — thụt lề thống nhất 4 dấu cách.</li>
<li>C là ngôn ngữ biên dịch, phân biệt chữ hoa/thường và chạy qua 4 bước cố định: <code>.c → .i</code> (Tiền xử lý) <code>→ .s</code> (Biên dịch) <code>→ .o</code> (Hợp dịch) <code>→ tệp chạy</code> (Liên kết). Sửa mã xong luôn phải lưu và biên dịch lại.</li>
<li>Cùng một dãy bit nhưng khác cách đọc sẽ ra thông tin khác nhau (<code>%d</code> vs <code>%c</code>); đơn vị bộ nhớ tính theo bội số <code>1024</code> (<code>2^10</code>), và kích thước kiểu phải hỏi bằng <code>sizeof</code> chứ không đoán cứng.</li>
<li>Khi gặp lỗi đỏ: luôn sửa lỗi <strong>đầu tiên</strong> từ trên xuống, cảnh giác với comment <code>/* */</code> lồng nhau và dấu <code>;</code> thiếu ở dòng phía trên, đồng thời tách bạch lỗi cú pháp Bước 2 với lỗi liên kết Bước 4 (<code>Main</code> vs <code>main</code>).</li>
<li>Bước tiếp theo: làm ngay <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-1-quiz">Quiz chương 1</a> để chốt lý thuyết, rồi chuyển sang <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-2-1-bien-hang">Chương 2 — Biến, kiểu dữ liệu &amp; nhập/xuất</a>. Sau này muốn đào sâu phần cứng và hệ điều hành, bạn có thể xem thêm <a href="/courses/computer-organization-and-architecture">Kiến trúc &amp; Tổ chức Máy tính (CEA)</a>, <a href="/courses/operating-systems-for-developers">Hệ điều hành cho Lập trình viên</a> và <a href="/courses/linux-bash">Linux &amp; Bash</a>.</li>
</ul>
<a class="link-card codelab" href="/code-lab/c?ref=%2Fcourses%2Fprogramming-fundamentals%2Flearn&amp;reflabel=PRF192%20%E2%80%94%20C%C6%A1%20s%E1%BB%9F%20l%E1%BA%ADp%20tr%C3%ACnh" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Thực hành trên trình duyệt: Code Lab C (PRF192)</span><span class="lc-sub">Luyện thêm các bài C chạy thẳng trên trình duyệt bất cứ lúc nào cần ôn nhanh cú pháp mà không cần mở terminal.</span></span>
</a>
<a class="link-card" href="https://en.cppreference.com/w/c" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">cppreference — Tài liệu chuẩn ngôn ngữ C</span><span class="lc-sub">Tra cứu chính thống về chuẩn C11, các tệp tiêu đề chuẩn, hàm main(), toán tử sizeof và định dạng nhập/xuất.</span></span>
</a>
<a class="link-card" href="https://gcc.gnu.org/onlinedocs/gcc/Warning-Options.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu GCC — Các cờ cảnh báo (-Wall -Wextra)</span><span class="lc-sub">Giải thích chính thức những lỗi mà -Wall và -Wextra bắt sớm giúp bạn chặn bug trước khi nộp cho máy chấm PE.</span></span>
</a>
</div>
`,
};
