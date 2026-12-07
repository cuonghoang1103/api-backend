/**
 * PRF192 — 🧪 Lab 7 — C Standard Library & Safe Formatted I/O: math, ctype, time, scanf/printf / 🧪 Lab 7 — Thư viện chuẩn C & Nhập/xuất an toàn: math, ctype, time, scanf/printf
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-prf192/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (soat/prf192-lab-7.v*.md). Ghép bằng ghep-lab-academy.mjs 2026-12-06T22:49.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-prf192/chay/prf192-lab-7/. SINH LẠI bằng ghep.mjs của làn — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 7 — C Standard Library & Safe Formatted I/O: math, ctype, time, scanf/printf|||🧪 Lab 7 — Thư viện chuẩn C & Nhập/xuất an toàn: math, ctype, time, scanf/printf",
  slug: "prf192-lab-7",
  type: 'EXERCISE',
  description: "Buổi luyện thực hành kiểu đề PE chấm máy cho Chương 7 PRF192: 6 bài C luyện stdlib.h (abs/labs/srand/rand trong khoảng [a,b] và [lo,hi]), math.h, ctype.h, getchar/putchar, kiểm tra dữ liệu vào (clear, getInt, getDouble, %*c) và bảng printf định dạng cho LabFlow, thí nghiệm đo thật rand/srand và clock() vs difftime() với lib_probe.c, máy chấm cham.sh và cứu 6 lỗi kinh điển Chương 7.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Practical Lab · C Standard Library &amp; Safe Formatted I/O (PE Drill)</span>
<h2>Master the C standard library and bullet-proof terminal I/O for LabFlow: math.h, ctype.h, stdlib.h, time.h, scanf &amp; printf</h2>
<p class="lead">In <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-6">Lab 6</a>, you controlled memory directly with pointers and the Heap. Chapter 7 unlocks the pre-built C toolbox — <code>&lt;stdlib.h&gt;</code>, <code>&lt;math.h&gt;</code>, <code>&lt;time.h&gt;</code>, and <code>&lt;ctype.h&gt;</code> — and tackles the #1 silent killer in machine-graded PE exams: <strong>buffered input validation</strong> and <strong>pixel-exact formatted output</strong>. In this PE drill, you will build five LabFlow diagnostic, booking, and random-range tools, measure <code>rand()</code>/<code>srand()</code> and <code>clock()</code> vs. <code>difftime()</code> live with <code>lib_probe.c</code>, and rescue a teammate's broken file packed with 6 classic Chapter 7 traps.</p>

<h3>🎬 Scenario</h3>
<p>Two real deadlines drive this lab. First, your <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-final-exam-pe">PRF192 Practical Exam (PE)</a> (85 minutes, 30% coursework weight, machine-graded by exact text output) directly tests <strong>CLO6</strong>: using <code>stdlib.h</code>, <code>math.h</code>, <code>ctype.h</code>, and <code>time.h</code>, reading messy keyboard/stdin data cleanly, and formatting tables down to the exact decimal digit and space. Second, your <strong>LabFlow</strong> hardware console now has to calculate cabinet power budgets, sanitize raw serial badge lines character by character, reject typo-filled operator inputs without hanging, and print multi-base aligned telemetry reports.</p>
<p>Read all five Chapter 7 foundation lessons before coding: <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-0a-slides-thu-vien-chuan">7.0a — stdlib.h, math.h, time.h &amp; ctype.h (slides 1–30)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-0b-slides-nhap-lieu-kiem-tra">7.0b — Input buffer, getchar, scanf &amp; input validation (slides 31–54)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-0c-slides-xuat-dinh-dang">7.0c — putchar, printf &amp; formatted output (slides 55–65)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-1-stdlib-time">7.1 — stdlib.h &amp; time.h</a>, and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-2-math-ctype">7.2 — math.h &amp; ctype.h · formatted I/O</a>. Chapter 7 has no built-in Workshop, so this lab is your primary hands-on PE rehearsal before <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-progress-test-1">Progress Test 1</a>. Estimated duration: <strong>75–90 minutes</strong>.</p>

<div class="callout ok"><p><strong>Everyday mental models before you touch the keyboard:</strong></p>
<ul>
<li><strong>Header (<code>.h</code>) vs. compiled library binary:</strong> A header file is the <strong>restaurant menu</strong> — it tells the compiler what dishes exist and what arguments they expect. The library binary (such as <code>libm</code> linked with <code>-lm</code> on Linux) is the <strong>kitchen</strong> that actually cooks the machine code at link time. Missing <code>#include</code> = compile error; missing <code>-lm</code> = linker error.</li>
<li><strong>Input buffer (<code>stdin</code>):</strong> Think of a <strong>cafeteria order rail (FIFO queue)</strong> sitting between your fingers and your variables. Pressing <strong>ENTER</strong> drops the whole line — including the newline ticket <code>'&#92;n'</code> (ASCII 10) — onto the rail. <code>scanf</code> and <code>getchar</code> NEVER read the keyboard; they pull tickets off that rail. Almost every "skipped input" bug is just a leftover <code>'&#92;n'</code> waiting on the rail!</li>
<li><strong>Output buffer (<code>stdout</code>):</strong> Think of an <strong>email Outbox</strong>. <code>printf</code> drafts characters into the Outbox; hitting <code>'&#92;n'</code> (or filling the buffer, or exiting cleanly) clicks <em>Send</em>. If a program crashes before flushing, the draft in the Outbox vanishes.</li>
<li><strong><code>rand()</code> and <code>srand(seed)</code>:</strong> Not a physical dice roll — it is a <strong>deterministic playlist</strong>. The seed picks the starting track number. Same seed ⇒ identical sequence every time; reseeding with <code>time(NULL)</code> inside a fast loop restarts track #X on every single iteration!</li>
</ul></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1 · q1.c</span><span class="lz-t">stdlib.h &amp; math.h</span><span class="lz-d"><code>abs</code>/<code>labs</code>/<code>fabs</code>, 4 rounding modes on negatives, <code>ceil</code> pack count, domain-checked <code>sqrt</code>, <code>pow</code>, <code>log</code>/<code>log2</code>, <code>exp</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 2 · q2.c</span><span class="lz-t">getchar, putchar &amp; ctype.h</span><span class="lz-d">Stream-process a serial badge line using <code>int c</code>, <code>EOF</code> guard, <code>isdigit</code>/<code>isupper</code>/<code>islower</code>/<code>isblank</code>/<code>isalnum</code>, <code>toupper</code>/<code>tolower</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 3 · q3.c</span><span class="lz-t">Input validation</span><span class="lz-d">Portable <code>clear()</code>, bullet-proof <code>getInt</code>/<code>getDouble</code> rejecting bad chars, trailing chars, out-of-range &amp; <code>EOF</code>, plus <code>%d/%d/%d%*c%c</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 4 · q4.c + probe</span><span class="lz-t">Formatted table &amp; live probe</span><span class="lz-d">Dynamic width/precision (<code>%*s</code>, <code>%+*.*f</code>), <code>%o</code>/<code>%X</code>, <code>%%</code>, <code>printf</code> return value + live <code>rand</code>/<code>clock</code>/<code>difftime</code> probe.</span></div>
<div class="lz-step"><span class="lz-k">Task 5 · q5.c</span><span class="lz-t">6-bug rescue (2 waves)</span><span class="lz-d">Wave 1 catches compiler errors/warnings (missing <code>&lt;ctype.h&gt;</code>, <code>%f</code> on <code>double</code>, <code>abs(double)</code>, ignored <code>toupper</code>); Wave 2 catches 2 silent runtime bugs via <code>diff -u</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 6 · q6.c</span><span class="lz-t">srand &amp; rand ranges</span><span class="lz-d">Write and auto-grade inclusive <code>[a, b]</code> integer &amp; <code>[lo, hi]</code> real random generators using OS-independent invariants.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · User &amp; Hardware</span><span class="lz-v">Keyboard presses and terminal screen (slow physical I/O; Backspace edits characters before ENTER).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Stream Buffers (stdin / stdout)</span><span class="lz-v">FIFO character queues owned by the OS/C runtime. Pressing ENTER pushes <code>'&#92;n'</code> into <code>stdin</code>; printing <code>'&#92;n'</code> flushes <code>stdout</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · stdio.h Gatekeepers</span><span class="lz-v"><code>getchar()</code>/<code>putchar()</code> handle 1 raw <code>int</code> char (or <code>EOF</code>); <code>scanf()</code>/<code>printf()</code> convert text according to format specifiers and return field/char counts.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · Standard Library Toolbox</span><span class="lz-v"><code>stdlib.h</code> (<code>abs</code>, <code>labs</code>, <code>rand</code>, <code>srand</code>), <code>math.h</code> (<code>fabs</code>, <code>floor</code>/<code>ceil</code>/<code>round</code>/<code>trunc</code>, <code>sqrt</code>, <code>pow</code>, <code>log</code>, <code>exp</code>), <code>time.h</code> (<code>time</code>, <code>difftime</code>, <code>clock</code>), <code>ctype.h</code> (<code>is*</code>, <code>to*</code>).</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>After finishing this lab, you can demonstrate five core Chapter 7 competencies:</p>
<ul>
<li>I can select the exact header and function matching each data type (<code>abs</code>/<code>labs</code> in <code>&lt;stdlib.h&gt;</code> vs. <code>fabs</code> in <code>&lt;math.h&gt;</code>), guard math domains before calling <code>sqrt</code>/<code>log</code>, and link with <code>-lm</code>.</li>
<li>I can process character streams safely without arrays by reading into <code>int c = getchar()</code>, checking <code>c != EOF</code>, classifying with <code>&lt;ctype.h&gt;</code> (without comparing <code>== 1</code>), and capturing return values of <code>toupper</code>/<code>tolower</code>.</li>
<li>I can build reusable, EOF-safe input validators (<code>clear()</code>, <code>getInt</code>, <code>getDouble</code>) that distinguish invalid characters, trailing characters (<code>7.5</code> for an <code>int</code>), out-of-range values, and <code>EOF</code> — without ever using non-standard <code>fflush(stdin)</code>.</li>
<li>I can format aligned multi-base tables with <code>printf</code> flags (<code>-</code>, <code>0</code>, <code>+</code>), dynamic width/precision (<code>*</code>), <code>%o</code>/<code>%X</code>/<code>%%</code>, <code>putchar</code> borders, and <code>printf</code>'s returned character count.</li>
<li>I can seed and bound pseudo-random numbers properly (<code>srand((unsigned)time(NULL))</code> once), benchmark CPU work with <code>clock() / CLOCKS_PER_SEC</code> vs. <code>difftime()</code>, and diagnose 6 classic Chapter 7 bugs across compiler warnings and grader diffs.</li>
</ul>

<div class="callout ok"><p><strong>Done when (whole lab):</strong></p><ul>
<li>All six tasks <code>q1.c</code>–<code>q6.c</code> and <code>lib_probe.c</code> compile cleanly under <code>-std=c11 -Wall -Wextra -lm</code> with <strong>0 errors and 0 warnings</strong>, using only Chapters 1–7 features (no arrays, structs, <code>string.h</code>, or <code>FILE*</code> — those come in <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-1-mang-1-chieu">Chapter 8</a>–<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-1-file">Chapter 10</a>).</li>
<li>Running <code>bash cham.sh</code> prints <code>KET QUA: 18/18 test DAT</code> (on macOS/Linux, <code>SANITIZE=1 bash cham.sh</code> also passes <code>18/18</code> with zero sanitizer errors).</li>
<li>Running <code>./lib_probe</code> verifies all platform-independent invariants: <code>FIXED_SEED_MATCH = YES</code>, <code>ALL_EQUAL=YES</code> on same-second reseed, <code>BOUNDS_HIT=YES</code> on <code>[6, 100]</code>, <code>RANGE_OK=YES</code> on <code>[3.0, 100.0]</code>, <code>CLOCKS_PER_SEC &gt; 0</code>, <code>isblank('&#92;n')=0</code>, and <code>isspace('&#92;n')=1</code>.</li>
<li>Zero non-portable shortcuts anywhere in your code: no <code>fflush(stdin)</code>, no <code>gets</code>, no <code>conio.h</code>, no <code>system("pause")</code>.</li>
</ul></div>

<h3>🧰 Setup</h3>
<p>You need a C11 compiler (Dev-C++ / MinGW-w64 or VS Code + MinGW-w64 on Windows, Apple clang via <code>gcc</code>/<code>clang</code> on macOS, or GCC on Linux). If not installed yet, follow <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-0-5-cai-dat-moi-truong">Lesson 0.5 — Installing Dev-C++ / VS Code</a>.</p>
<p class="note-ct"><strong>Authoring environment &amp; portability notes:</strong> Every command, compiler diagnostic, and expected output in this lab was compiled and run for real on the authoring machine (<strong>macOS arm64, Apple clang 21.0.0</strong>, where <code>gcc</code> invokes clang). Keep three cross-platform facts in mind: (1) On Windows GCC/MinGW (Dev-C++) or Linux GCC, compiler warning wording differs and warnings such as <code>-Wabsolute-value</code> or <code>-Wunused-value</code> may not appear — never rely solely on compiler warnings; always run <code>cham.sh</code> and read your code line by line; (2) On Linux GCC, <code>-lm</code> at the end of the compile command is <em>mandatory</em> for <code>&lt;math.h&gt;</code> functions (<code>cham.sh</code> includes it automatically); (3) <code>RAND_MAX</code>, raw <code>rand()</code> numbers, <code>CLOCKS_PER_SEC</code>, <code>time(NULL)</code>, and CPU seconds in <code>lib_probe.c</code> vary by OS and CPU — that is why <code>q1</code>–<code>q6</code> never put raw <code>rand()</code> or <code>%e</code> exponent strings into <code>diff</code> tests (instead, <code>q6</code> verifies OS-independent invariants such as <code>IN_RANGE=YES</code>, <code>HIT_BOUNDS=YES</code>, and <code>HAS_INTERIOR=YES</code>). Finally, when redirecting input with <code>&lt; tests/q1-1.in</code>, stdin characters are <em>not</em> echoed to the terminal; when typing manually, you will see your typed characters as well.</p>

<p><strong>Starter directory layout:</strong></p>
<pre><code class="language-text">khoi-dau/
├── cham.sh
├── q1.c
├── q2.c
├── q3.c
├── q4.c
├── q5.c
├── q6.c
├── lib_probe.c
└── tests/
    ├── q1-1.in  q1-1.ans  q1-2.in  q1-2.ans  q1-3.in  q1-3.ans
    ├── q2-1.in  q2-1.ans  q2-2.in  q2-2.ans  q2-3.in  q2-3.ans
    ├── q3-1.in  q3-1.ans  q3-2.in  q3-2.ans  q3-3.in  q3-3.ans
    ├── q4-1.in  q4-1.ans  q4-2.in  q4-2.ans  q4-3.in  q4-3.ans
    ├── q5-1.in  q5-1.ans  q5-2.in  q5-2.ans  q5-3.in  q5-3.ans
    └── q6-1.in  q6-1.ans  q6-2.in  q6-2.ans  q6-3.in  q6-3.ans</code></pre>

<p><strong>Step 1 — Build the entire starter kit locally</strong> (macOS Terminal, Linux Terminal, or <strong>Git Bash</strong> on Windows). Copy and run this single command block — it creates <code>khoi-dau/</code> with <code>cham.sh</code>, <code>q1.c</code>–<code>q6.c</code>, <code>lib_probe.c</code>, and all 18 test pairs (using <code>printf</code> for <code>q2-1.in</code> and <code>q2-3.in</code> so the Tab byte <code>'&#92;t'</code> and blank line survive copy-paste intact):</p>
<pre><code class="language-bash">mkdir -p khoi-dau/tests &amp;&amp; cd khoi-dau
cat &gt; cham.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
# May cham nho kieu PE cho Lab chuong 7 (chay tren macOS / Linux / Git Bash Windows)
# Cach dung:
#   bash cham.sh                -&gt; cham tat ca q1..q6 (chuan C11 + -Wall -Wextra + -lm)
#   bash cham.sh q1             -&gt; cham rieng q1
#   SANITIZE=1 bash cham.sh     -&gt; bat them -g -fsanitize=address,undefined (macOS / Linux)

set -u

CC="&#36;{CC:-gcc}"
SANITIZE="&#36;{SANITIZE:-0}"

if [ "$#" -gt 0 ]; then
    TARGETS=("$@")
else
    TARGETS=(q1 q2 q3 q4 q5 q6)
fi

TIMEOUT_CMD=""
if command -v timeout &gt;/dev/null 2&gt;&amp;1; then
    TIMEOUT_CMD="timeout"
elif command -v gtimeout &gt;/dev/null 2&gt;&amp;1; then
    TIMEOUT_CMD="gtimeout"
fi

CFLAGS=(-std=c11 -Wall -Wextra)
if [ "$SANITIZE" = "1" ]; then
    CFLAGS+=(-g -fsanitize=address,undefined)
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
    if ! "$CC" "&#36;{CFLAGS[@]}" -o "$q" "$q.c" -lm 2&gt;"$WARN_FILE"; then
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
        err_tmp=".&#36;{name}.err.tmp"
        ans_tmp=".&#36;{name}.ans.tmp"
        diff_tmp=".&#36;{name}.diff.tmp"

        if [ -n "$TIMEOUT_CMD" ]; then
            "$TIMEOUT_CMD" 5 "./$q" &lt; "$in_file" 2&gt;"$err_tmp" | tr -d '&#92;r' &gt; "$out_tmp"
            rc=&#36;{PIPESTATUS[0]}
        else
            "./$q" &lt; "$in_file" 2&gt;"$err_tmp" | tr -d '&#92;r' &gt; "$out_tmp"
            rc=&#36;{PIPESTATUS[0]}
        fi

        tr -d '&#92;r' &lt; "$ans_file" &gt; "$ans_tmp"

        if [ "$rc" -eq 124 ]; then
            echo "  [TREO] $name (vuot 5 giay - kha nang vong lap vo han / quen chan EOF)"
        elif [ "$rc" -ne 0 ]; then
            echo "  [SAP]  $name (ma thoat $rc - kha nang loi bo nho/ASan)"
            sed 's/^/         /' "$err_tmp"
        elif diff -u "$ans_tmp" "$out_tmp" &gt; "$diff_tmp"; then
            echo "  [DAT]  $name"
            PASS=$((PASS + 1))
        else
            echo "  [SAI]  $name"
            sed 's/^/         /' "$diff_tmp"
        fi

        rm -f "$out_tmp" "$err_tmp" "$ans_tmp" "$diff_tmp"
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
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;
#include &lt;math.h&gt;

static double cleanZero(double x) {
    return (x == 0.0) ? 0.0 : x;
}

int main(void) {
    int deltaTemp;
    long deltaTicks;
    double rawOffset, watts, packCap, baseGain, exponent;

    if (scanf("%d %ld", &amp;deltaTemp, &amp;deltaTicks) != 2) {
        return 0;
    }
    if (scanf("%lf %lf %lf %lf %lf",
              &amp;rawOffset, &amp;watts, &amp;packCap, &amp;baseGain, &amp;exponent) != 5) {
        return 0;
    }

    /* TODO 1: Neu watts &lt;= 0 || packCap &lt;= 0 || baseGain &lt;= 0 -&gt; in "INVALID_INPUT&#92;n" va return 0 */

    /* TODO 2: Tinh gia tri tuyet doi dung ham theo kieu:
       - abs(deltaTemp)   -&gt; int    (stdlib.h)
       - labs(deltaTicks) -&gt; long   (stdlib.h)
       - fabs(rawOffset)  -&gt; double (math.h)
       In: ABS: int=%d long=%ld double=%.2f&#92;n */

    /* TODO 3: Tinh 4 kieu lam tron cua rawOffset (dung cleanZero tranh -0):
       floor, ceil, round, trunc
       In: ROUND(%.2f): floor=%.0f ceil=%.0f round=%.0f trunc=%.0f&#92;n */

    /* TODO 4: Tinh so goi pin can mua: packs = (int)ceil(watts / packCap)
       In: PACKS: %d&#92;n */

    /* TODO 5: Kiem tra mien xac dinh truoc khi goi sqrt(rawOffset):
       - rawOffset &gt;= 0.0 -&gt; in "SQRT: %.4f&#92;n"
       - rawOffset &lt; 0.0  -&gt; in "SQRT: DOMAIN_ERR&#92;n" */

    /* TODO 6: Tinh va in:
       - POW: %.4f&#92;n                (pow(baseGain, exponent) — KHONG dung toan tu ^)
       - LOG: ln=%.4f log2=%.4f&#92;n   (log(watts) va log(watts) / log(2.0))
       - EXP: %.4f&#92;n                (exp(-0.1 * (double)packs)) */

    (void)cleanZero;
    return 0;
}
EOF
cat &gt; q2.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;ctype.h&gt;

int main(void) {
    int c; /* BAT BUOC kieu int de chua duoc EOF (-1) */
    int uppers = 0, lowers = 0, digits = 0, blanks = 0, others = 0;
    int alnums = 0, digitSum = 0;

    printf("NORM: [");
    /* TODO: Doc tung ky tu cho den '&#92;n' hoac EOF bang:
       while ((c = getchar()) != '&#92;n' &amp;&amp; c != EOF)
       Trong vong lap:
       1. Neu isalnum(c) -&gt; tang alnums
       2. Phan loai bang chuoi if / else if (KHONG so sanh == 1):
          - isupper(c): tang uppers, in putchar(tolower(c))
          - islower(c): tang lowers, in putchar(toupper(c))
          - isdigit(c): tang digits, cong (c - '0') vao digitSum, in putchar(c)
          - isblank(c): tang blanks, in putchar('_')
          - else:       tang others (khong in) */
    (void)c;
    putchar(']');
    putchar('&#92;n');

    printf("COUNTS: upper=%d lower=%d digit=%d blank=%d other=%d&#92;n",
           uppers, lowers, digits, blanks, others);
    printf("ALNUM: %d | DIGIT_SUM: %d&#92;n", alnums, digitSum);

    return 0;
}
EOF
cat &gt; q3.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;ctype.h&gt;

void clear(void);
int getInt(int min, int max, int *outVal);
int getDouble(double lower, double upper, double *outVal);
int isLeapYear(int y);
int daysInMonth(int m, int y);
int isValidDate(int d, int m, int y);

int main(void) {
    int room = 0;
    double power = 0.0;
    int d = 0, m = 0, y = 0;
    char tier = '&#92;0';
    char after = '&#92;n';

    if (!getInt(1, 20, &amp;room)) {
        return 0;
    }
    if (!getDouble(0.50, 12.50, &amp;power)) {
        return 0;
    }

    /* TODO 1: Doc dong "dd/mm/yyyy T" bang scanf("%d/%d/%d%*c%c%c", &amp;d, &amp;m, &amp;y, &amp;tier, &amp;after)
       - Neu count == EOF -&gt; in "End of input!&#92;n" va return 0
       - Neu count &lt; 4 || (count == 5 &amp;&amp; after != '&#92;n') -&gt; in "INVALID_BOOKING&#92;n" va return 0
       - Doi tier sang chu hoa bang toupper((unsigned char)tier)
       - Kiem tra isValidDate(d, m, y) va tier thuoc {'H', 'M', 'L'}; sai -&gt; "INVALID_BOOKING&#92;n"
       - Hop le -&gt; in:
         BOOKING OK | Room: %02d | Power: %.2f kW | Date: %02d/%02d/%04d | Tier: %c&#92;n */
    (void)d; (void)m; (void)y; (void)tier; (void)after;

    return 0;
}

void clear(void) {
    /* TODO 2: Don sach bo dem toi '&#92;n' HOAC EOF (KHONG dung fflush(stdin)) */
}

int getInt(int min, int max, int *outVal) {
    /* TODO 3: Dung vong lap + scanf("%d%c", &amp;value, &amp;lastChar):
       - count == EOF -&gt; in "End of input!&#92;n", return 0
       - count == 0   -&gt; in "No input accepted!&#92;n", clear()
       - count == 1 || lastChar != '&#92;n' -&gt; in "Trailing characters!&#92;n", clear() neu count == 2
       - value &lt; min || value &gt; max     -&gt; in "Out of range!&#92;n" (KHONG clear())
       - hop le -&gt; *outVal = value; return 1 */
    (void)min; (void)max; (void)outVal;
    return 0;
}

int getDouble(double lower, double upper, double *outVal) {
    /* TODO 4: Tuong tu getInt nhung dung double va "%lf%c" */
    (void)lower; (void)upper; (void)outVal;
    return 0;
}

int isLeapYear(int y) {
    return (y % 400 == 0) || (y % 4 == 0 &amp;&amp; y % 100 != 0);
}

int daysInMonth(int m, int y) {
    switch (m) {
        case 1: case 3: case 5: case 7: case 8: case 10: case 12:
            return 31;
        case 4: case 6: case 9: case 11:
            return 30;
        case 2:
            return isLeapYear(y) ? 29 : 28;
        default:
            return 0;
    }
}

int isValidDate(int d, int m, int y) {
    if (y &lt; 1 || m &lt; 1 || m &gt; 12) {
        return 0;
    }
    return d &gt;= 1 &amp;&amp; d &lt;= daysInMonth(m, y);
}
EOF
cat &gt; q4.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;math.h&gt;

void printBorder(int len) {
    /* TODO 1: Dung putchar('-') in len dau gach ngang roi putchar('&#92;n') */
    (void)len;
}

int main(void) {
    int n, colW, prec;
    if (scanf("%d %d %d", &amp;n, &amp;colW, &amp;prec) != 3) {
        return 0;
    }
    if (n &lt; 1 || colW &lt; 6 || colW &gt; 18 || prec &lt; 0 || prec &gt; 6) {
        printf("INVALID_CONFIG&#92;n");
        return 0;
    }

    /* TODO 2: In dong tieu de bang va luu gia tri tra ve cua printf vao headerLen:
       int headerLen = printf("| %-6s | %-4s | %5s | %5s | %4s | %*s | %7s |&#92;n",
                              "ID", "CODE", "DEC", "OCT", "HEX", colW, "DELTA", "EFF");
       Goi printBorder(headerLen - 1); */

    /* TODO 3: Lap n dong, moi dong doc: int id, char code, unsigned int raw, double delta, double eff
       bang scanf("%d %c %u %lf %lf", ...) — chu y dau cach truoc %c!
       Cong fabs(delta) vao sumAbs, luu lastCode = code, va in:
       printf("| LF-%03d | %4c | %5u | %5o | %4X | %+*.*f | %6.1f%% |&#92;n", ...); */

    /* TODO 4: In duong ke duoi bang printBorder(headerLen - 1), roi in 2 dong tong ket:
       printf("ROWS: %d | HEADER_CHARS: %d | SUM_ABS: %.2f&#92;n", n, headerLen, sumAbs);
       printf("LAST_CODE: %c | DEC: %d | HEX: %xh&#92;n",
              lastCode, (int)(unsigned char)lastCode, (unsigned int)(unsigned char)lastCode);
       (truyen lastCode cho %c, (int)(unsigned char)lastCode cho %d,
        va (unsigned int)(unsigned char)lastCode cho %x vi %x yeu cau kieu unsigned) */

    return 0;
}
EOF
cat &gt; q5.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;
#include &lt;math.h&gt;

/* Tep q5.c bi hong cua dong doi Minh — chua 6 loi kinh dien Chuong 7!
   Nhiem vu: dung -std=c11 -Wall -Wextra, bash cham.sh q5 va doc ma de tim &amp; sua du 6 loi. */

int main(void) {
    int id, base, exponent;
    double volt = 0.0;
    char mode = '?';

    if (scanf("%d %f %d %d", &amp;id, &amp;volt, &amp;base, &amp;exponent) != 4) {
        return 0;
    }

    if (scanf("%c", &amp;mode) != 1) {
        return 0;
    }

    double absVolt = abs(volt);
    int gain = base ^ exponent;
    toupper((unsigned char)mode);

    printf("NODE #%02d | |V|=%.2f | GAIN=%d | MODE=%c&#92;n",
           id, absVolt, gain, mode);
    return 0;
}
EOF
cat &gt; q6.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

/* LabFlow random range generator &amp; verifier (stdlib.h: srand, rand, RAND_MAX)
   Input:
     Line 1: unsigned int seed, int a, int b, int draws
     Line 2: double lo, double hi
   If a &gt; b || lo &gt;= hi || draws &lt; 1 -&gt; print "INVALID_RANGE&#92;n" and exit.
   Otherwise print 3 lines verifying:
     1) Fixed-seed reproducibility (srand(seed) twice produces identical 3-number draw in [a, b])
     2) Integer range [a, b] over 'draws' calls: a + rand() % (b + 1 - a)
     3) Real range [lo, hi] over 'draws' calls: lo + ((double)rand() / RAND_MAX * (hi - lo)) */

int main(void) {
    unsigned int seed;
    int a, b, draws;
    double lo, hi;

    if (scanf("%u %d %d %d", &amp;seed, &amp;a, &amp;b, &amp;draws) != 4) {
        return 0;
    }
    if (scanf("%lf %lf", &amp;lo, &amp;hi) != 2) {
        return 0;
    }
    if (a &gt; b || lo &gt;= hi || draws &lt; 1) {
        printf("INVALID_RANGE&#92;n");
        return 0;
    }

    /* TODO 1: Kiem tinh lap lai cua cung hat giong (seed):
       - Goi srand(seed), sinh 3 so nguyen trong [a, b] bang cong thuc: a + rand() % (b + 1 - a)
       - Goi lai srand(seed), sinh tiep 3 so nguyen trong [a, b] cung cong thuc do
       - In: printf("SEED_REPEAT: %s&#92;n", (x1 == y1 &amp;&amp; x2 == y2 &amp;&amp; x3 == y3) ? "YES" : "NO"); */

    /* TODO 2: Goi srand(seed) MOT LAN truoc vong lap 'draws' luot sinh so nguyen r trong [a, b]:
       - Kiem moi r deu thoa a &lt;= r &amp;&amp; r &lt;= b (intInRange)
       - Theo doi co cham bien duoi (r == a -&gt; hitMin = 1) va bien tren (r == b -&gt; hitMax = 1)
       - In: printf("INT_RANGE [%d, %d] (%d draws): IN_RANGE=%s | HIT_BOUNDS=%s&#92;n", ...); */

    /* TODO 3: Tiep tuc (KHONG goi srand trong vong lap!) chay 'draws' luot sinh so thuc v trong [lo, hi]
       bang cong thuc: lo + ((double)rand() / RAND_MAX * (hi - lo))
       - Kiem moi v deu thoa lo &lt;= v &amp;&amp; v &lt;= hi (realInRange)
       - Theo doi co it nhat mot gia tri nam han ben trong (v &gt; lo &amp;&amp; v &lt; hi -&gt; hasInterior = 1)
       - In: printf("REAL_RANGE [%.2f, %.2f] (%d draws): IN_RANGE=%s | HAS_INTERIOR=%s&#92;n", ...); */

    return 0;
}
EOF
cat &gt; lib_probe.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;
#include &lt;math.h&gt;
#include &lt;time.h&gt;
#include &lt;ctype.h&gt;

/* Thi nghiem do that: rand/srand, time.h (clock vs difftime), %e/%g, isblank vs isspace */

int main(void) {
    int i;

    printf("[1] RAND_MAX &amp; fixed seed&#92;n");
    printf("  RAND_MAX = %d&#92;n", RAND_MAX);

    int seqA1, seqA2, seqA3, seqB1, seqB2, seqB3;
    srand(42U);
    seqA1 = rand(); seqA2 = rand(); seqA3 = rand();
    srand(42U);
    seqB1 = rand(); seqB2 = rand(); seqB3 = rand();
    printf("  srand(42) run1 = %d, %d, %d&#92;n", seqA1, seqA2, seqA3);
    printf("  srand(42) run2 = %d, %d, %d&#92;n", seqB1, seqB2, seqB3);
    printf("  FIXED_SEED_MATCH = %s&#92;n",
           (seqA1 == seqB1 &amp;&amp; seqA2 == seqB2 &amp;&amp; seqA3 == seqB3) ? "YES" : "NO");

    int firstBad = -1, allSame = 1;
    time_t fixedSec = time(NULL);
    for (i = 0; i &lt; 5; i++) {
        srand((unsigned int)fixedSec);
        int v = rand() % 100;
        if (i == 0) {
            firstBad = v;
        } else if (v != firstBad) {
            allSame = 0;
        }
    }
    printf("  Reseed same-second loop -&gt; value=%d, ALL_EQUAL=%s&#92;n",
           firstBad, allSame ? "YES" : "NO");

    printf("[2] Range stress test (200,000 draws)&#92;n");
    srand((unsigned int)time(NULL));
    int a = 6, b = 100;
    int minInt = b + 1, maxInt = a - 1;
    for (i = 0; i &lt; 200000; i++) {
        int r = a + rand() % (b + 1 - a);
        if (r &lt; minInt) minInt = r;
        if (r &gt; maxInt) maxInt = r;
    }
    printf("  Int [6, 100]: min=%d max=%d -&gt; BOUNDS_HIT=%s&#92;n",
           minInt, maxInt, (minInt == 6 &amp;&amp; maxInt == 100) ? "YES" : "NO");

    double lo = 3.0, hi = 100.0;
    double minD = hi + 1.0, maxD = lo - 1.0;
    for (i = 0; i &lt; 200000; i++) {
        double x = lo + ((double)rand() / RAND_MAX * (hi - lo));
        if (x &lt; minD) minD = x;
        if (x &gt; maxD) maxD = x;
    }
    double brokenD = lo + ((double)(rand() / RAND_MAX) * (hi - lo));
    printf("  Real [3.0, 100.0]: min=%.2f max=%.2f -&gt; RANGE_OK=%s&#92;n",
           minD, maxD, (minD &gt;= lo &amp;&amp; maxD &lt;= hi) ? "YES" : "NO");
    printf("  Broken cast (double)(rand()/RAND_MAX) sample: %.2f&#92;n", brokenD);

    printf("[3] time.h: CLOCKS_PER_SEC, clock() vs difftime()&#92;n");
    printf("  CLOCKS_PER_SEC = %ld&#92;n", (long)CLOCKS_PER_SEC);
    printf("  sizeof(time_t) = %d | sizeof(clock_t) = %d&#92;n",
           (int)sizeof(time_t), (int)sizeof(clock_t));
    printf("  now epoch = %ld&#92;n", (long)time(NULL));

    const long N = 20000000L;
    time_t t1 = time(NULL);
    clock_t c1 = clock();
    double sumMul = 0.0;
    for (long k = 1; k &lt;= N; k++) {
        double d = (double)k * 0.0001;
        sumMul += d * d;
    }
    clock_t c2 = clock();
    time_t t2 = time(NULL);

    clock_t c3 = clock();
    double sumPow = 0.0;
    for (long k = 1; k &lt;= N; k++) {
        double d = (double)k * 0.0001;
        sumPow += pow(d, 2.0);
    }
    clock_t c4 = clock();

    printf("  x*x     (%ld ops): difftime=%.0fs | clock=%.6fs (ticks=%ld, chk=%.2e)&#92;n",
           N, difftime(t2, t1), (double)(c2 - c1) / CLOCKS_PER_SEC, (long)(c2 - c1), sumMul);
    printf("  pow(x,2)(%ld ops): clock=%.6fs (ticks=%ld, chk=%.2e)&#92;n",
           N, (double)(c4 - c3) / CLOCKS_PER_SEC, (long)(c4 - c3), sumPow);

    printf("[4] printf %%f/%%e/%%g &amp; ctype isblank vs isspace&#92;n");
    printf("  1234567.0 -&gt; %%f=%.2f | %%e=%.2e | %%g=%g&#92;n",
           1234567.0, 1234567.0, 1234567.0);
    printf("  isblank(' ')=%d isblank('&#92;&#92;t')=%d isblank('&#92;&#92;n')=%d&#92;n",
           isblank(' ') != 0, isblank('&#92;t') != 0, isblank('&#92;n') != 0);
    printf("  isspace(' ')=%d isspace('&#92;&#92;n')=%d isspace('&#92;&#92;r')=%d&#92;n",
           isspace(' ') != 0, isspace('&#92;n') != 0, isspace('&#92;r') != 0);

    return 0;
}
EOF
cat &gt; tests/q1-1.ans &lt;&lt;'EOF'
ABS: int=12 long=1500000000 double=2.60
ROUND(-2.60): floor=-3 ceil=-2 round=-3 trunc=-2
PACKS: 17
SQRT: DOMAIN_ERR
POW: 1953.1250
LOG: ln=5.0938 log2=7.3487
EXP: 0.1827
EOF
cat &gt; tests/q1-1.in &lt;&lt;'EOF'
-12 -1500000000
-2.6 163.0 10.0 12.5 3.0
EOF
cat &gt; tests/q1-2.ans &lt;&lt;'EOF'
ABS: int=0 long=24 double=16.30
ROUND(16.30): floor=16 ceil=17 round=16 trunc=16
PACKS: 2
SQRT: 4.0373
POW: 1024.0000
LOG: ln=3.6889 log2=5.3219
EXP: 0.8187
EOF
cat &gt; tests/q1-2.in &lt;&lt;'EOF'
0 -24
16.3 40.0 20.0 2.0 10.0
EOF
cat &gt; tests/q1-3.ans &lt;&lt;'EOF'
INVALID_INPUT
EOF
cat &gt; tests/q1-3.in &lt;&lt;'EOF'
5 100
15.7 -5.0 10.0 2.0 3.0
EOF
cat &gt; tests/q2-1.ans &lt;&lt;'EOF'
NORM: [lAB07_rOOMb2_ok]
COUNTS: upper=5 lower=5 digit=3 blank=2 other=4
ALNUM: 13 | DIGIT_SUM: 9
EOF
printf 'Lab-07: Room_B2&#92;tOK!&#92;n' &gt; tests/q2-1.in
cat &gt; tests/q2-2.ans &lt;&lt;'EOF'
NORM: [prf192_3_Az09]
COUNTS: upper=4 lower=1 digit=6 blank=2 other=3
ALNUM: 11 | DIGIT_SUM: 24
EOF
cat &gt; tests/q2-2.in &lt;&lt;'EOF'
PRF192 #3, aZ09?
EOF
cat &gt; tests/q2-3.ans &lt;&lt;'EOF'
NORM: []
COUNTS: upper=0 lower=0 digit=0 blank=0 other=0
ALNUM: 0 | DIGIT_SUM: 0
EOF
printf '&#92;n' &gt; tests/q2-3.in
cat &gt; tests/q3-1.ans &lt;&lt;'EOF'
No input accepted!
Trailing characters!
Out of range!
No input accepted!
Trailing characters!
Out of range!
BOOKING OK | Room: 08 | Power: 7.25 kW | Date: 29/02/2024 | Tier: H
EOF
cat &gt; tests/q3-1.in &lt;&lt;'EOF'
test7
7.5
25
8
abc
3.5x
20.0
7.25
29/02/2024 h
EOF
cat &gt; tests/q3-2.ans &lt;&lt;'EOF'
INVALID_BOOKING
EOF
cat &gt; tests/q3-2.in &lt;&lt;'EOF'
1
0.50
29/02/2023 M
EOF
cat &gt; tests/q3-3.ans &lt;&lt;'EOF'
No input accepted!
End of input!
EOF
cat &gt; tests/q3-3.in &lt;&lt;'EOF'
bad_room
EOF
cat &gt; tests/q4-1.ans &lt;&lt;'EOF'
| ID     | CODE |   DEC |   OCT |  HEX |      DELTA |     EFF |
---------------------------------------------------------------
| LF-007 |    O |   255 |   377 |   FF |      +3.14 |   98.5% |
| LF-012 |    W |    42 |    52 |   2A |     -12.50 |   76.4% |
| LF-105 |    E |  4095 |  7777 |  FFF |      +0.00 |  100.0% |
---------------------------------------------------------------
ROWS: 3 | HEADER_CHARS: 64 | SUM_ABS: 15.64
LAST_CODE: E | DEC: 69 | HEX: 45h
EOF
cat &gt; tests/q4-1.in &lt;&lt;'EOF'
3 10 2
7 O 255 3.14159 98.5
12 W 42 -12.5 76.36
105 E 4095 0.0 100.0
EOF
cat &gt; tests/q4-2.ans &lt;&lt;'EOF'
| ID     | CODE |   DEC |   OCT |  HEX |        DELTA |     EFF |
-----------------------------------------------------------------
| LF-001 |    A |    65 |   101 |   41 |    +4321.988 |   50.0% |
| LF-9999 |    B |   100 |   144 |   64 |       -0.125 |   99.9% |
-----------------------------------------------------------------
ROWS: 2 | HEADER_CHARS: 66 | SUM_ABS: 4322.11
LAST_CODE: B | DEC: 66 | HEX: 42h
EOF
cat &gt; tests/q4-2.in &lt;&lt;'EOF'
2 12 3
1 A 65 4321.9876 50.0
9999 B 100 -0.125 99.94
EOF
cat &gt; tests/q4-3.ans &lt;&lt;'EOF'
INVALID_CONFIG
EOF
cat &gt; tests/q4-3.in &lt;&lt;'EOF'
0 10 2
EOF
cat &gt; tests/q5-1.ans &lt;&lt;'EOF'
NODE #07 | |V|=12.75 | GAIN=8 | MODE=A
EOF
cat &gt; tests/q5-1.in &lt;&lt;'EOF'
7 -12.75 2 3
a
EOF
cat &gt; tests/q5-2.ans &lt;&lt;'EOF'
NODE #15 | |V|=0.50 | GAIN=81 | MODE=Z
EOF
cat &gt; tests/q5-2.in &lt;&lt;'EOF'
15 -0.50 3 4
z
EOF
cat &gt; tests/q5-3.ans &lt;&lt;'EOF'
NODE #03 | |V|=4.25 | GAIN=1 | MODE=M
EOF
cat &gt; tests/q5-3.in &lt;&lt;'EOF'
3 4.25 5 0
M
EOF
cat &gt; tests/q6-1.ans &lt;&lt;'EOF'
SEED_REPEAT: YES
INT_RANGE [1, 6] (2000 draws): IN_RANGE=YES | HIT_BOUNDS=YES
REAL_RANGE [3.00, 10.00] (2000 draws): IN_RANGE=YES | HAS_INTERIOR=YES
EOF
cat &gt; tests/q6-1.in &lt;&lt;'EOF'
42 1 6 2000
3.0 10.0
EOF
cat &gt; tests/q6-2.ans &lt;&lt;'EOF'
SEED_REPEAT: YES
INT_RANGE [-5, 5] (3000 draws): IN_RANGE=YES | HIT_BOUNDS=YES
REAL_RANGE [-2.50, 4.50] (3000 draws): IN_RANGE=YES | HAS_INTERIOR=YES
EOF
cat &gt; tests/q6-2.in &lt;&lt;'EOF'
2026 -5 5 3000
-2.5 4.5
EOF
cat &gt; tests/q6-3.ans &lt;&lt;'EOF'
INVALID_RANGE
EOF
cat &gt; tests/q6-3.in &lt;&lt;'EOF'
7 10 5 1000
1.0 5.0
EOF
chmod +x cham.sh</code></pre>

<div class="callout warn"><p><strong>Windows users without Git Bash (Dev-C++ / Notepad only):</strong> Create a folder named <code>khoi-dau</code> and a subfolder <code>tests</code>, then create each <code>q1.c</code>–<code>q6.c</code>, <code>lib_probe.c</code>, and test file by pasting the exact contents between each <code>&lt;&lt;'EOF'</code> and <code>EOF</code> above. For <code>tests/q2-1.in</code>, type <code>Lab-07: Room_B2</code>, press the <strong>Tab</strong> key once (not spaces!), then type <code>OK!</code> and press Enter. For <code>tests/q2-3.in</code>, save a single blank line. In Dev-C++, compile each file with C11 enabled and compare your console output visually against the corresponding <code>.ans</code> file (or run from Command Prompt using <code>q1.exe &lt; tests&#92;q1-1.in</code>).</p></div>

<h3>🛠 Tasks</h3>
<p>Complete Tasks 1 through 6 in order. After each task, run <code>bash cham.sh qN</code> to verify all 3 test cases before moving on. Just like machine-graded PE exams, <code>q1</code>–<code>q6</code> do <strong>not</strong> print interactive prompts — print only the exact output lines specified.</p>

<h4>Task 1 — LabFlow power-cabinet calculator (<code>q1.c</code>: <code>stdlib.h</code> &amp; <code>math.h</code>)</h4>
<p><strong>Why this task:</strong> Practises <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-0a-slides-thu-vien-chuan">7.0a (slides 5–6, 12–15)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-1-stdlib-time">7.1</a>, and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-2-math-ctype">7.2</a>: picking the right absolute-value function per type, distinguishing all four rounding modes on negative numbers, guarding <code>sqrt</code>/<code>log</code> domains against <code>NaN</code>, and using <code>pow</code>/<code>log</code>/<code>exp</code>.</p>
<p><strong>Specification:</strong> Read two lines from <code>stdin</code>: line 1 has <code>int deltaTemp</code> and <code>long deltaTicks</code>; line 2 has five <code>double</code> values: <code>rawOffset</code>, <code>watts</code>, <code>packCap</code>, <code>baseGain</code>, <code>exponent</code>.</p>
<ul>
<li>If <code>watts &lt;= 0.0 || packCap &lt;= 0.0 || baseGain &lt;= 0.0</code>, print <code>INVALID_INPUT</code> and exit.</li>
<li>Otherwise compute and print exactly 7 lines:
  <ol>
    <li><code>ABS: int=%d long=%ld double=%.2f</code> using <code>abs(deltaTemp)</code>, <code>labs(deltaTicks)</code>, and <code>fabs(rawOffset)</code>.</li>
    <li><code>ROUND(%.2f): floor=%.0f ceil=%.0f round=%.0f trunc=%.0f</code> on <code>rawOffset</code> (pass each rounded result through the provided <code>cleanZero()</code> helper so negative zero never prints as <code>-0</code>).</li>
    <li><code>PACKS: %d</code> where <code>packs = (int)ceil(watts / packCap)</code> (whole battery packs needed).</li>
    <li><code>SQRT: %.4f</code> if <code>rawOffset &gt;= 0.0</code>, otherwise <code>SQRT: DOMAIN_ERR</code> (never call <code>sqrt</code> on a negative number!).</li>
    <li><code>POW: %.4f</code> using <code>pow(baseGain, exponent)</code>.</li>
    <li><code>LOG: ln=%.4f log2=%.4f</code> using <code>log(watts)</code> and change-of-base <code>log(watts) / log(2.0)</code>.</li>
    <li><code>EXP: %.4f</code> using <code>exp(-0.1 * (double)packs)</code>.</li>
  </ol>
</li>
</ul>
<p><strong>Sample input (<code>tests/q1-1.in</code>):</strong></p>
<pre><code class="language-text">-12 -1500000000
-2.6 163.0 10.0 12.5 3.0</code></pre>
<p><strong>Expected output (real solution run on <code>tests/q1-1.in</code>):</strong></p>
<div class="out">ABS: int=12 long=1500000000 double=2.60
ROUND(-2.60): floor=-3 ceil=-2 round=-3 trunc=-2
PACKS: 17
SQRT: DOMAIN_ERR
POW: 1953.1250
LOG: ln=5.0938 log2=7.3487
EXP: 0.1827</div>
<p><strong>Sample input (<code>tests/q1-2.in</code>) &amp; expected output:</strong></p>
<pre><code class="language-text">0 -24
16.3 40.0 20.0 2.0 10.0</code></pre>
<div class="out">ABS: int=0 long=24 double=16.30
ROUND(16.30): floor=16 ceil=17 round=16 trunc=16
PACKS: 2
SQRT: 4.0373
POW: 1024.0000
LOG: ln=3.6889 log2=5.3219
EXP: 0.8187</div>
<p><strong>Sample input (<code>tests/q1-3.in</code>) &amp; expected output:</strong></p>
<pre><code class="language-text">5 100
15.7 -5.0 10.0 2.0 3.0</code></pre>
<div class="out">INVALID_INPUT</div>
<p><strong>Compile &amp; grade command:</strong></p>
<pre><code class="language-bash">bash cham.sh q1</code></pre>
<p><strong>Done when:</strong> <code>q1.c</code> compiles cleanly with <code>-std=c11 -Wall -Wextra -lm</code> and <code>bash cham.sh q1</code> passes <code>3/3</code> tests (including negative rounding on <code>-2.6</code>, <code>SQRT: DOMAIN_ERR</code>, and <code>INVALID_INPUT</code>).</p>

<h4>Task 2 — Character-by-character badge line sanitizer (<code>q2.c</code>: <code>getchar</code>, <code>putchar</code> &amp; <code>ctype.h</code>)</h4>
<p><strong>Why this task:</strong> Practises <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-0a-slides-thu-vien-chuan">7.0a (slides 19–29)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-0b-slides-nhap-lieu-kiem-tra">7.0b (slides 35, 40)</a>, and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-0c-slides-xuat-dinh-dang">7.0c (slide 57)</a>: streaming characters with <code>int c = getchar()</code> without needing Chapter 8–9 arrays, avoiding the <code>c = getchar() != '&#92;n'</code> precedence bug, using <code>isblank</code> vs. <code>isalnum</code>, and emitting normalized text with <code>putchar</code>.</p>
<p><strong>Specification:</strong> Read one line from <code>stdin</code> until <code>'&#92;n'</code> or <code>EOF</code> using <code>while ((c = getchar()) != '&#92;n' &amp;&amp; c != EOF)</code> (variable <code>c</code> MUST be <code>int</code>). Print <code>NORM: [</code> before the loop and <code>]&#92;n</code> after the loop. For every character <code>c</code>:</p>
<ul>
<li>If <code>isalnum(c)</code> is nonzero, increment <code>alnums</code> (remember: <code>'_'</code> is NOT alphanumeric!).</li>
<li>Classify using a mutually exclusive <code>if / else if / else</code> chain (never compare <code>== 1</code>!):
  <ul>
    <li><code>isupper(c)</code>: increment <code>uppers</code> and emit <code>putchar(tolower(c))</code>.</li>
    <li><code>islower(c)</code>: increment <code>lowers</code> and emit <code>putchar(toupper(c))</code>.</li>
    <li><code>isdigit(c)</code>: increment <code>digits</code>, add <code>(c - '0')</code> to <code>digitSum</code>, and emit <code>putchar(c)</code>.</li>
    <li><code>isblank(c)</code>: increment <code>blanks</code> (catches both space <code>' '</code> and tab <code>'&#92;t'</code>) and emit <code>putchar('_')</code>.</li>
    <li><code>else</code>: increment <code>others</code> and emit nothing.</li>
  </ul>
</li>
<li>After closing the bracket, print the two summary lines: <code>COUNTS: upper=%d lower=%d digit=%d blank=%d other=%d</code> and <code>ALNUM: %d | DIGIT_SUM: %d</code>.</li>
</ul>
<p><strong>Sample input (<code>tests/q2-1.in</code> — <code>&lt;TAB&gt;</code> represents one Tab character <code>'&#92;t'</code>):</strong></p>
<pre><code class="language-text">Lab-07: Room_B2&lt;TAB&gt;OK!</code></pre>
<p><strong>Expected output (real solution run on <code>tests/q2-1.in</code>):</strong></p>
<div class="out">NORM: [lAB07_rOOMb2_ok]
COUNTS: upper=5 lower=5 digit=3 blank=2 other=4
ALNUM: 13 | DIGIT_SUM: 9</div>
<p><strong>Sample input (<code>tests/q2-2.in</code>) &amp; expected output:</strong></p>
<pre><code class="language-text">PRF192 #3, aZ09?</code></pre>
<div class="out">NORM: [prf192_3_Az09]
COUNTS: upper=4 lower=1 digit=6 blank=2 other=3
ALNUM: 11 | DIGIT_SUM: 24</div>
<p><strong>Expected output on empty line (<code>tests/q2-3.in</code>):</strong></p>
<div class="out">NORM: []
COUNTS: upper=0 lower=0 digit=0 blank=0 other=0
ALNUM: 0 | DIGIT_SUM: 0</div>
<p><strong>Compile &amp; grade command:</strong></p>
<pre><code class="language-bash">bash cham.sh q2</code></pre>
<p><strong>Done when:</strong> <code>bash cham.sh q2</code> passes <code>3/3</code> tests, including Tab normalization in <code>q2-1</code> and the empty-line boundary case in <code>q2-3</code>.</p>

<h4>Task 3 — Bullet-proof LabFlow booking validator (<code>q3.c</code>: <code>clear()</code>, <code>getInt</code>, <code>getDouble</code>, custom delimiter &amp; <code>%*c</code>)</h4>
<p><strong>Why this task:</strong> Practises the centerpiece of <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-0b-slides-nhap-lieu-kiem-tra">7.0b (slides 36–53)</a>: draining the input buffer portably with <code>clear()</code>, inspecting <code>scanf</code>'s return count, rejecting trailing characters (like <code>7.5</code> for an <code>int</code> or <code>3.5x</code> for a <code>double</code>), closing the slide-52 <code>EOF</code> infinite-loop vulnerability, and combining custom delimiters (<code>/</code>) with assignment suppression (<code>%*c</code>).</p>
<p><strong>Specification:</strong> Complete <code>clear()</code>, <code>getInt(int min, int max, int *outVal)</code>, <code>getDouble(double lower, double upper, double *outVal)</code>, and the final booking line in <code>main()</code>:</p>
<ol>
<li><code>clear(void)</code>: read and discard characters with <code>int ch; while ((ch = getchar()) != '&#92;n' &amp;&amp; ch != EOF) {}</code>. Never call <code>fflush(stdin)</code>.</li>
<li><code>getInt(1, 20, &amp;room)</code> and <code>getDouble(0.50, 12.50, &amp;power)</code>: loop with <code>count = scanf("%d%c", &amp;value, &amp;lastChar)</code> (and <code>"%lf%c"</code> for <code>double</code>). Check in this exact priority order:
  <ul>
    <li><code>count == EOF</code> → print <code>End of input!</code> and return <code>0</code> (stops infinite loop!).</li>
    <li><code>count == 0</code> → print <code>No input accepted!</code> and call <code>clear()</code>.</li>
    <li><code>count == 1 || lastChar != '&#92;n'</code> → print <code>Trailing characters!</code> and call <code>clear()</code> if <code>count == 2</code>.</li>
    <li><code>value &lt; min || value &gt; max</code> → print <code>Out of range!</code> (do <strong>not</strong> call <code>clear()</code> — <code>'&#92;n'</code> was already consumed!).</li>
    <li>Otherwise store <code>*outVal = value;</code> and return <code>1</code>.</li>
  </ul>
</li>
<li>Line after valid room &amp; power: read <code>dd/mm/yyyy T</code> using <code>count = scanf("%d/%d/%d%*c%c%c", &amp;d, &amp;m, &amp;y, &amp;tier, &amp;after)</code>. Notice <code>%*c</code> consumes the single separator space without incrementing <code>count</code> (so a valid line returns <code>5</code> with <code>after == '&#92;n'</code>, or <code>4</code> if EOF follows immediately). If <code>count == EOF</code>, print <code>End of input!</code>. If <code>count &lt; 4 || (count == 5 &amp;&amp; after != '&#92;n')</code>, or <code>!isValidDate(d, m, y)</code>, or <code>toupper((unsigned char)tier)</code> is not one of <code>'H'</code>, <code>'M'</code>, <code>'L'</code>, print <code>INVALID_BOOKING</code>. Otherwise print:<br><code>BOOKING OK | Room: %02d | Power: %.2f kW | Date: %02d/%02d/%04d | Tier: %c</code></li>
</ol>
<p><strong>Sample input (<code>tests/q3-1.in</code> — full 6-error gauntlet + leap-year booking):</strong></p>
<pre><code class="language-text">test7
7.5
25
8
abc
3.5x
20.0
7.25
29/02/2024 h</code></pre>
<p><strong>Expected output (real solution run on <code>tests/q3-1.in</code>):</strong></p>
<div class="out">No input accepted!
Trailing characters!
Out of range!
No input accepted!
Trailing characters!
Out of range!
BOOKING OK | Room: 08 | Power: 7.25 kW | Date: 29/02/2024 | Tier: H</div>
<p><strong>Sample input (<code>tests/q3-2.in</code> — boundary values + non-leap 29/02/2023) &amp; expected output:</strong></p>
<pre><code class="language-text">1
0.50
29/02/2023 M</code></pre>
<div class="out">INVALID_BOOKING</div>
<p><strong>Sample input (<code>tests/q3-3.in</code> — immediate EOF after invalid input) &amp; expected output:</strong></p>
<pre><code class="language-text">bad_room</code></pre>
<div class="out">No input accepted!
End of input!</div>
<p><strong>Compile &amp; grade command:</strong></p>
<pre><code class="language-bash">bash cham.sh q3</code></pre>
<p><strong>Done when:</strong> <code>bash cham.sh q3</code> passes <code>3/3</code> tests quickly without hanging (proving your <code>EOF</code> guard works on <code>q3-3</code>). <em>macOS note:</em> <code>cham.sh</code> prints <code>[TREO]</code> after 5 seconds only when <code>timeout</code> (Linux / Git Bash) or <code>gtimeout</code> (macOS Homebrew <code>coreutils</code>) is installed. Default macOS ships without <code>timeout</code>, so if you forget the <code>EOF</code> guard, <code>cham.sh</code> will hang indefinitely instead of printing <code>[TREO]</code> — press <strong>Ctrl+C</strong> if nothing appears after a few seconds (that hang itself is the missing-<code>EOF</code> bug). Optionally install GNU coreutils with <code>brew install coreutils</code> (<code>cham.sh</code> auto-detects <code>gtimeout</code>; for manual terminal tests you can also set <code>alias timeout=gtimeout</code>).</p>

<h4>Task 4 — Multi-base formatted report (<code>q4.c</code>) + live random &amp; clock probe (<code>lib_probe.c</code>)</h4>
<p><strong>Why this task:</strong> Part A practises <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-0c-slides-xuat-dinh-dang">7.0c (slides 56–64)</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-2-math-ctype">7.2</a> (<code>printf</code> flags, minimum width, dynamic <code>*</code> width/precision, <code>%o</code>/<code>%X</code>, <code>%%</code>, <code>putchar</code>, and <code>printf</code>'s returned character count). Part B practises <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-0a-slides-thu-vien-chuan">7.0a (slides 7–11, 16–18, 22, 26)</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-1-stdlib-time">7.1</a> by measuring <code>rand()</code>/<code>srand()</code> and <code>clock()</code> vs. <code>difftime()</code> live on your own machine.</p>
<p><strong>Part 4A — <code>q4.c</code> specification:</strong> Read line 1: <code>int n, colW, prec</code>. If <code>n &lt; 1 || colW &lt; 6 || colW &gt; 18 || prec &lt; 0 || prec &gt; 6</code>, print <code>INVALID_CONFIG</code> and exit. Otherwise:</p>
<ul>
<li>Print the header row and capture its exact length in <code>headerLen</code>:<br><code>int headerLen = printf("| %-6s | %-4s | %5s | %5s | %4s | %*s | %7s |&#92;n", "ID", "CODE", "DEC", "OCT", "HEX", colW, "DELTA", "EFF");</code></li>
<li>Call <code>printBorder(headerLen - 1)</code> (subtract <code>1</code> for <code>'&#92;n'</code>), implemented using a <code>putchar('-')</code> loop + <code>putchar('&#92;n')</code>.</li>
<li>Loop <code>n</code> times reading <code>int id, char code, unsigned int raw, double delta, double eff</code> with <code>scanf("%d %c %u %lf %lf", ...)</code> (note the leading space before <code>%c</code>!). Accumulate <code>sumAbs += fabs(delta)</code>, save <code>lastCode = code</code>, and print:<br><code>printf("| LF-%03d | %4c | %5u | %5o | %4X | %+*.*f | %6.1f%% |&#92;n", id, code, raw, raw, raw, colW, prec, delta, eff);</code></li>
<li>Print the bottom border <code>printBorder(headerLen - 1)</code>, then two summary lines:<br><code>ROWS: %d | HEADER_CHARS: %d | SUM_ABS: %.2f</code><br><code>LAST_CODE: %c | DEC: %d | HEX: %xh</code> — pass <code>lastCode</code> for <code>%c</code>, <code>(int)(unsigned char)lastCode</code> for <code>%d</code>, and <code>(unsigned int)(unsigned char)lastCode</code> for <code>%x</code> (<code>%x</code> requires an <code>unsigned int</code>, and casting through <code>unsigned char</code> first prevents sign-extension on platforms where <code>char</code> is signed).</li>
</ul>
<p><strong>Sample input (<code>tests/q4-1.in</code>) &amp; expected output:</strong></p>
<pre><code class="language-text">3 10 2
7 O 255 3.14159 98.5
12 W 42 -12.5 76.36
105 E 4095 0.0 100.0</code></pre>
<div class="out">| ID     | CODE |   DEC |   OCT |  HEX |      DELTA |     EFF |
---------------------------------------------------------------
| LF-007 |    O |   255 |   377 |   FF |      +3.14 |   98.5% |
| LF-012 |    W |    42 |    52 |   2A |     -12.50 |   76.4% |
| LF-105 |    E |  4095 |  7777 |  FFF |      +0.00 |  100.0% |
---------------------------------------------------------------
ROWS: 3 | HEADER_CHARS: 64 | SUM_ABS: 15.64
LAST_CODE: E | DEC: 69 | HEX: 45h</div>
<p><strong>Sample input (<code>tests/q4-2.in</code> — notice <code>LF-9999</code> overflows width 3 without truncation!) &amp; expected output:</strong></p>
<pre><code class="language-text">2 12 3
1 A 65 4321.9876 50.0
9999 B 100 -0.125 99.94</code></pre>
<div class="out">| ID     | CODE |   DEC |   OCT |  HEX |        DELTA |     EFF |
-----------------------------------------------------------------
| LF-001 |    A |    65 |   101 |   41 |    +4321.988 |   50.0% |
| LF-9999 |    B |   100 |   144 |   64 |       -0.125 |   99.9% |
-----------------------------------------------------------------
ROWS: 2 | HEADER_CHARS: 66 | SUM_ABS: 4322.11
LAST_CODE: B | DEC: 66 | HEX: 42h</div>
<p><strong>Part 4B — Compile and run <code>lib_probe.c</code> (at <code>-O0</code> so the compiler does not optimize away the benchmark loops):</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -O0 -o lib_probe lib_probe.c -lm &amp;&amp; ./lib_probe</code></pre>
<p><strong>Real output measured on the authoring machine (macOS arm64, Apple clang 21.0.0 — your <code>RAND_MAX</code>, random numbers, <code>CLOCKS_PER_SEC</code>, <code>now epoch</code>, and CPU seconds will differ on your machine!):</strong></p>
<div class="out">[1] RAND_MAX &amp; fixed seed
  RAND_MAX = 2147483647
  srand(42) run1 = 705894, 1126542223, 1579310009
  srand(42) run2 = 705894, 1126542223, 1579310009
  FIXED_SEED_MATCH = YES
  Reseed same-second loop -&gt; value=11, ALL_EQUAL=YES
[2] Range stress test (200,000 draws)
  Int [6, 100]: min=6 max=100 -&gt; BOUNDS_HIT=YES
  Real [3.0, 100.0]: min=3.00 max=100.00 -&gt; RANGE_OK=YES
  Broken cast (double)(rand()/RAND_MAX) sample: 3.00
[3] time.h: CLOCKS_PER_SEC, clock() vs difftime()
  CLOCKS_PER_SEC = 1000000
  sizeof(time_t) = 8 | sizeof(clock_t) = 8
  now epoch = 1796591133
  x*x     (20000000 ops): difftime=0s | clock=0.071908s (ticks=71908, chk=2.67e+13)
  pow(x,2)(20000000 ops): clock=0.198417s (ticks=198417, chk=2.67e+13)
[4] printf %f/%e/%g &amp; ctype isblank vs isspace
  1234567.0 -&gt; %f=1234567.00 | %e=1.23e+06 | %g=1.23457e+06
  isblank(' ')=1 isblank('&#92;t')=1 isblank('&#92;n')=0
  isspace(' ')=1 isspace('&#92;n')=1 isspace('&#92;r')=1</div>
<p>Look closely at Section <code>[3]</code> above: on the authoring machine, 20 million iterations of <code>x * x</code> took <code>0.071908s</code> while <code>pow(x, 2.0)</code> took <code>0.198417s</code> (~2.8× slower), AND <code>difftime</code> reported <code>0s</code> because it only resolves whole seconds while <code>clock()</code> measured exact microsecond ticks! Also check Section <code>[2]</code>: the broken cast <code>(double)(rand() / RAND_MAX)</code> collapsed straight to <code>3.00</code> because integer division happened <em>inside</em> the parentheses.</p>
<p><strong>Done when:</strong> <code>bash cham.sh q4</code> passes <code>3/3</code> tests, AND running <code>./lib_probe</code> prints <code>FIXED_SEED_MATCH = YES</code>, <code>ALL_EQUAL=YES</code>, <code>BOUNDS_HIT=YES</code>, <code>RANGE_OK=YES</code>, <code>CLOCKS_PER_SEC &gt; 0</code>, <code>isblank('&#92;n')=0</code>, and <code>isspace('&#92;n')=1</code>. (Because <code>lib_probe.c</code> is pre-written to measure machine-dependent values, you will write and auto-grade your own <code>srand</code>/<code>rand</code> range generator in <strong>Task 6 — <code>q6.c</code></strong> below.)</p>

<h4>Task 5 — Incident rescue: fix 6 classic Chapter 7 bugs in teammate Minh's <code>q5.c</code> (2 diagnostic waves)</h4>
<p><strong>Why this task:</strong> On the job and in PE exams, finding subtle library and buffer bugs in existing code is harder than writing fresh code. Your teammate Minh wrote <code>q5.c</code> to read line 1 (<code>id volt base exponent</code>) and line 2 (one letter <code>mode</code>), then print <code>NODE #%02d | |V|=%.2f | GAIN=%d | MODE=%c</code> where <code>|V|</code> is the exact floating-point absolute value, <code>GAIN</code> is <code>base</code> raised to <code>exponent</code> (<code>pow(base, exponent)</code>), and <code>MODE</code> is uppercase. Minh says: <em>"It compiled on an old setup, but the numbers look crazy and the mode letter disappeared!"</em></p>
<p><strong>Wave 1 — Compile broken <code>q5.c</code> with strict C11 warnings first (do NOT edit blindly):</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q5 q5.c -lm</code></pre>
<p><strong>Real Wave 1 compiler output on the authoring machine (Apple clang 21.0.0 — on GCC/MinGW wording differs and some warnings may not appear, so always audit the code manually too):</strong></p>
<div class="out">q5.c:13:35: warning: format specifies type 'float *' but the argument has type 'double *' [-Wformat]
   13 |     if (scanf("%d %f %d %d", &amp;id, &amp;volt, &amp;base, &amp;exponent) != 4) {
      |                   ~~              ^~~~~
      |                   %lf
q5.c:21:22: warning: using integer absolute value function 'abs' when argument is of floating point type [-Wabsolute-value]
   21 |     double absVolt = abs(volt);
      |                      ^
q5.c:21:22: note: use function 'fabs' instead
   21 |     double absVolt = abs(volt);
      |                      ^~~
      |                      fabs
q5.c:23:5: error: call to undeclared library function 'toupper' with type 'int (int)'; ISO C99 and later do not support implicit function declarations [-Wimplicit-function-declaration]
   23 |     toupper((unsigned char)mode);
      |     ^
q5.c:23:5: note: include the header &lt;ctype.h&gt; or explicitly provide a declaration for 'toupper'
q5.c:23:5: warning: ignoring return value of function declared with pure attribute [-Wunused-value]
   23 |     toupper((unsigned char)mode);
      |     ^~~~~~~ ~~~~~~~~~~~~~~~~~~~
3 warnings and 1 error generated.</div>
<p>Fix every compiler error and warning from Wave 1 (4 bugs are visible right in the log above — or fewer on GCC, so check headers, <code>scanf</code> specifiers, <code>abs</code> vs. <code>fabs</code>, and return-value assignment!). Then recompile cleanly with <strong>0 errors and 0 warnings</strong>.</p>
<p><strong>Wave 2 — "Green build does NOT mean working program!" Run the grader:</strong></p>
<pre><code class="language-bash">bash cham.sh q5</code></pre>
<p><strong>Real Wave 2 grader output after fixing only the 4 Wave 1 compiler issues (0 warnings, yet 0/3 tests pass! Note: on your machine the timestamps on the <code>---</code>/<code>+++</code> lines — where <code>.q5-1.ans.tmp</code> is the CR-stripped copy of <code>tests/q5-1.ans</code> and <code>.q5-1.out.tmp</code> is your program's output — will differ; focus on the <code>-</code> expected vs. <code>+</code> actual lines):</strong></p>
<div class="out">=== q5 (q5.c) ===
  [SAI]  q5-1
         --- .q5-1.ans.tmp	2026-12-07 04:19:33
         +++ .q5-1.out.tmp	2026-12-07 04:19:33
         @@ -1 +1,2 @@
         -NODE #07 | |V|=12.75 | GAIN=8 | MODE=A
         +NODE #07 | |V|=12.75 | GAIN=1 | MODE=
         +
  [SAI]  q5-2
         --- .q5-2.ans.tmp	2026-12-07 04:19:33
         +++ .q5-2.out.tmp	2026-12-07 04:19:33
         @@ -1 +1,2 @@
         -NODE #15 | |V|=0.50 | GAIN=81 | MODE=Z
         +NODE #15 | |V|=0.50 | GAIN=7 | MODE=
         +
  [SAI]  q5-3
         --- .q5-3.ans.tmp	2026-12-07 04:19:33
         +++ .q5-3.out.tmp	2026-12-07 04:19:33
         @@ -1 +1,2 @@
         -NODE #03 | |V|=4.25 | GAIN=1 | MODE=M
         +NODE #03 | |V|=4.25 | GAIN=5 | MODE=
         +
----------------------------------------
KET QUA: 0/3 test DAT</div>
<p>Look at that <code>diff -u</code>: <code>GAIN</code> is <code>1</code> instead of <code>8</code> (for <code>2</code> and <code>3</code>), <code>7</code> instead of <code>81</code> (for <code>3</code> and <code>4</code>), and <code>MODE=</code> prints a blank line instead of <code>A</code>! That exposes the <strong>2 silent bugs</strong> that no C11 warning caught: (1) <code>scanf("%c", &amp;mode)</code> swallowed the leftover <code>'&#92;n'</code> sitting in the input buffer from line 1, and (2) <code>base ^ exponent</code> is bitwise XOR, NOT exponentiation! Fix both cleanly (using <code>" %c"</code> or <code>clear()</code> — never <code>fflush(stdin)</code> — and <code>(int)round(pow((double)base, (double)exponent))</code>).</p>
<p><strong>Sample input (<code>tests/q5-1.in</code>) &amp; expected output after fixing all 6 bugs:</strong></p>
<pre><code class="language-text">7 -12.75 2 3
a</code></pre>
<div class="out">NODE #07 | |V|=12.75 | GAIN=8 | MODE=A</div>
<p><strong>Done when:</strong> <code>q5.c</code> compiles with <strong>0 errors and 0 warnings</strong> under <code>-std=c11 -Wall -Wextra -lm</code>, all 6 bugs are fixed cleanly, and <code>bash cham.sh q5</code> passes <code>3/3</code> tests.</p>

<h4>Task 6 — LabFlow random range generator &amp; verifier (<code>q6.c</code>: <code>srand</code>, <code>rand</code>, <code>[a, b]</code> &amp; <code>[lo, hi]</code>)</h4>
<p><strong>Why this task:</strong> Practises the core hands-on skill of <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-1-stdlib-time">Lesson 7.1</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-0a-slides-thu-vien-chuan">7.0a (slides 7–11)</a> by having <em>you</em> implement <code>srand</code> + <code>rand</code> range formulas and auto-grade them with <code>cham.sh</code>. Because raw <code>rand()</code> outputs differ across macOS (Apple libc), Linux (glibc), and Windows (MinGW/MSVCRT), <code>q6.c</code> prints OS-independent invariant flags (<code>SEED_REPEAT</code>, <code>IN_RANGE</code>, <code>HIT_BOUNDS</code>, <code>HAS_INTERIOR</code>) that still immediately catch every classic bug: forgetting <code>srand</code>, omitting <code>+ 1</code> in <code>b + 1 - a</code> (so <code>b</code> is never reached ⇒ <code>HIT_BOUNDS=NO</code>), or writing <code>(double)(rand() / RAND_MAX)</code> (integer division collapses values to endpoints ⇒ <code>HAS_INTERIOR=NO</code>).</p>
<p><strong>Specification:</strong> Read two lines from <code>stdin</code>: line 1 has <code>unsigned int seed</code>, <code>int a</code>, <code>int b</code>, <code>int draws</code>; line 2 has <code>double lo</code>, <code>double hi</code>.</p>
<ul>
<li>If <code>a &gt; b || lo &gt;= hi || draws &lt; 1</code>, print <code>INVALID_RANGE</code> and exit.</li>
<li>Otherwise print exactly 3 lines:
  <ol>
    <li><strong>Fixed-seed repeatability:</strong> Call <code>srand(seed)</code> and draw 3 integers in <code>[a, b]</code> using <code>a + rand() % (b + 1 - a)</code>. Call <code>srand(seed)</code> again and draw 3 more integers with the same formula. Print <code>SEED_REPEAT: YES</code> if all three pairs match (else <code>NO</code>).</li>
    <li><strong>Inclusive integer range <code>[a, b]</code>:</strong> Call <code>srand(seed)</code> <em>once</em> before a loop of <code>draws</code> iterations generating <code>r = a + rand() % (b + 1 - a)</code>. Track whether every draw satisfies <code>a &lt;= r &amp;&amp; r &lt;= b</code> (<code>IN_RANGE</code>) and whether both endpoints <code>a</code> and <code>b</code> are hit at least once (<code>HIT_BOUNDS</code>). Print:<br><code>INT_RANGE [%d, %d] (%d draws): IN_RANGE=%s | HIT_BOUNDS=%s</code></li>
    <li><strong>Real range <code>[lo, hi]</code>:</strong> Continuing without reseeding inside the loop, run <code>draws</code> iterations generating <code>v = lo + ((double)rand() / RAND_MAX * (hi - lo))</code>. Track whether every draw satisfies <code>lo &lt;= v &amp;&amp; v &lt;= hi</code> (<code>IN_RANGE</code>) and whether at least one draw falls strictly inside <code>lo &lt; v &amp;&amp; v &lt; hi</code> (<code>HAS_INTERIOR</code>). Print:<br><code>REAL_RANGE [%.2f, %.2f] (%d draws): IN_RANGE=%s | HAS_INTERIOR=%s</code></li>
  </ol>
</li>
</ul>
<p><strong>Sample input (<code>tests/q6-1.in</code>) &amp; expected output:</strong></p>
<pre><code class="language-text">42 1 6 2000
3.0 10.0</code></pre>
<div class="out">SEED_REPEAT: YES
INT_RANGE [1, 6] (2000 draws): IN_RANGE=YES | HIT_BOUNDS=YES
REAL_RANGE [3.00, 10.00] (2000 draws): IN_RANGE=YES | HAS_INTERIOR=YES</div>
<p><strong>Sample input (<code>tests/q6-2.in</code> — negative-to-positive range) &amp; expected output:</strong></p>
<pre><code class="language-text">2026 -5 5 3000
-2.5 4.5</code></pre>
<div class="out">SEED_REPEAT: YES
INT_RANGE [-5, 5] (3000 draws): IN_RANGE=YES | HIT_BOUNDS=YES
REAL_RANGE [-2.50, 4.50] (3000 draws): IN_RANGE=YES | HAS_INTERIOR=YES</div>
<p><strong>Sample input (<code>tests/q6-3.in</code> — invalid range) &amp; expected output:</strong></p>
<pre><code class="language-text">7 10 5 1000
1.0 5.0</code></pre>
<div class="out">INVALID_RANGE</div>
<p><strong>Compile &amp; grade command:</strong></p>
<pre><code class="language-bash">bash cham.sh q6 &amp;&amp; bash cham.sh</code></pre>
<p><strong>Done when:</strong> <code>bash cham.sh q6</code> passes <code>3/3</code> tests with 0 warnings, and running <code>bash cham.sh</code> across the whole lab outputs <code>KET QUA: 18/18 test DAT</code>.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — Using <code>fflush(stdin)</code> to clear the input buffer.</strong> It works in Windows Dev-C++/MSVC as a proprietary extension, so students think it is valid C. In ISO C11, <code>fflush</code> on an input stream is <strong>undefined behavior</strong> — on macOS and Linux it does literally nothing, leaving <code>'&#92;n'</code> in the buffer and breaking your program on the grader. Always write a portable <code>clear()</code> loop with <code>getchar()</code> and <code>!= EOF</code>, or use <code>" %c"</code> when skipping whitespace before <code>%c</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Copying <code>%f</code> from <code>printf</code> into <code>scanf</code> for a <code>double</code> (or mixing up <code>abs</code> and <code>fabs</code>).</strong> In <code>printf</code>, <code>float</code> promotes to <code>double</code> so <code>%f</code> and <code>%lf</code> behave identically. In <code>scanf</code>, pointers do NOT promote: <code>%f</code> writes a 4-byte <code>float</code> into an 8-byte <code>double</code> and silently corrupts it while still returning <code>1</code>! Likewise, calling <code>abs(-2.7)</code> truncates <code>-2.7</code> to integer <code>2</code> instead of <code>2.7</code> (<code>abs</code> lives in <code>&lt;stdlib.h&gt;</code>; <code>fabs</code> lives in <code>&lt;math.h&gt;</code>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Writing <code>while (c = getchar() != '&#92;n')</code> without inner parentheses or without <code>&amp;&amp; c != EOF</code>.</strong> Because <code>!=</code> has higher precedence than <code>=</code>, C parses it as <code>c = (getchar() != '&#92;n')</code>, storing <code>1</code> on every character instead of the character itself! And omitting <code>&amp;&amp; c != EOF</code> (or declaring <code>char c</code> instead of <code>int c</code>) causes an infinite loop when redirected input ends without a newline.</p></div>

<ul>
<li><strong>Symptom:</strong> Linker prints <code>undefined reference to 'sqrt'</code> or <code>'pow'</code> on Linux even though <code>#include &lt;math.h&gt;</code> is present.<br><strong>Cause:</strong> Header only supplies prototypes at compile time; the math library binary (<code>libm</code>) must be linked separately on Linux.<br><strong>Fix:</strong> Put <code>-lm</code> at the <em>end</em> of the compile command: <code>gcc -std=c11 -Wall -Wextra q1.c -o q1 -lm</code>.</li>
<li><strong>Symptom:</strong> Random numbers in <code>[a, b]</code> never produce <code>b</code>, or random doubles always equal <code>a</code>.<br><strong>Cause:</strong> Writing <code>rand() % (b - a)</code> misses <code>+ 1</code>; writing <code>(double)(rand() / RAND_MAX)</code> performs integer division first (always <code>0</code> except when <code>rand() == RAND_MAX</code>).<br><strong>Fix:</strong> Use <code>a + rand() % (b + 1 - a)</code> for integers and <code>a + ((double)rand() / RAND_MAX * (b - a))</code> for doubles — and call <code>srand((unsigned)time(NULL))</code> <em>once</em> before the loop.</li>
<li><strong>Symptom:</strong> Validation loop hangs forever on <code>q3-3.in</code> or prints <code>No input accepted!</code> infinitely (on Linux/Git Bash <code>cham.sh</code> prints <code>[TREO]</code> after 5 seconds; on default macOS without <code>timeout</code>, <code>cham.sh</code> simply sits frozen with no output).<br><strong>Cause:</strong> Either forgetting <code>clear()</code> after <code>count == 0</code> (invalid characters stay stuck in <code>stdin</code> forever), or forgetting to check <code>count == EOF</code> before branching on <code>lastChar</code>.<br><strong>Fix:</strong> On macOS, if <code>cham.sh q3</code> produces no output after a few seconds, press <strong>Ctrl+C</strong> — that hang IS the missing-<code>EOF</code> bug (you can optionally run <code>brew install coreutils</code> so <code>cham.sh</code> auto-detects <code>gtimeout</code>, or set <code>alias timeout=gtimeout</code> in your interactive shell). In code, check <code>count == EOF</code> first and return immediately; call EOF-safe <code>clear()</code> in both the <code>count == 0</code> and trailing-character branches, and NEVER call <code>clear()</code> in the out-of-range branch.</li>
<li><strong>Symptom:</strong> <code>if (isdigit(c) == 1)</code> works on one compiler and fails on Linux glibc, or <code>toupper(c);</code> leaves <code>c</code> unchanged.<br><strong>Cause:</strong> <code>&lt;ctype.h&gt;</code> classifiers return <em>any nonzero int</em> for true (glibc returns bitmasks like <code>2048</code>), and <code>toupper</code>/<code>tolower</code> return the converted value without modifying their argument.<br><strong>Fix:</strong> Write <code>if (isdigit(c))</code> and <code>c = (char)toupper((unsigned char)c);</code>.</li>
</ul>

<h3>💡 Hints</h3>
<p>Try solving each task on your own first. Open Hint 1 only when stuck, then Hint 2, then Hint 3.</p>

<details><summary>Hint 1 — Direction &amp; which standard function fits each task</summary>
<ul>
<li><strong>Task 1 (<code>q1.c</code>):</strong> Check the domain guard (<code>watts &lt;= 0 || packCap &lt;= 0 || baseGain &lt;= 0</code>) right after reading input. Pair <code>int → abs</code>, <code>long → labs</code>, <code>double → fabs</code>. Compute <code>log2(x)</code> via <code>log(x) / log(2.0)</code> and check <code>rawOffset &gt;= 0.0</code> before calling <code>sqrt</code>.</li>
<li><strong>Task 2 (<code>q2.c</code>):</strong> Print <code>NORM: [</code> first, loop with <code>while ((c = getchar()) != '&#92;n' &amp;&amp; c != EOF)</code>, count <code>isalnum(c)</code> separately (since it overlaps letters and digits), then run one <code>if / else if / else</code> chain for upper/lower/digit/blank/other.</li>
<li><strong>Task 3 (<code>q3.c</code>):</strong> Model <code>getInt</code> and <code>getDouble</code> directly on slides 51–53, adding the <code>count == EOF</code> check at the top and returning <code>1</code> (success) or <code>0</code> (EOF) while writing the valid number through <code>*outVal</code>.</li>
<li><strong>Task 4 (<code>q4.c</code>):</strong> Capture <code>int headerLen = printf(...)</code>! Because the header ends with <code>'&#92;n'</code>, the visible dash width is <code>headerLen - 1</code>. Put a leading space in <code>scanf("%d %c %u %lf %lf", ...)</code> so <code>%c</code> skips whitespace.</li>
<li><strong>Task 5 (<code>q5.c</code>):</strong> List all 6 bugs on paper across two groups: 4 compiler-visible issues (missing header, <code>scanf</code> format mismatch, <code>abs</code> vs. <code>fabs</code>, unassigned return value) + 2 silent runtime bugs that trigger zero compiler warnings and only show up when you run <code>bash cham.sh q5</code> and inspect the <code>diff -u</code> output.</li>
<li><strong>Task 6 (<code>q6.c</code>):</strong> Seed with <code>srand(seed)</code> (never inside the draw loop!), compute <code>span = b + 1 - a</code> for inclusive integers, and cast <code>(double)rand()</code> <em>before</em> dividing by <code>RAND_MAX</code> for real numbers.</li>
</ul>
</details>

<details><summary>Hint 2 — Key formulas, specifiers &amp; exact edge-case handling</summary>
<ul>
<li><strong>Task 1:</strong> Why <code>cleanZero(ceil(rawOffset))</code>? In IEEE-754 floating point, <code>ceil(-0.4)</code> or <code>trunc(-0.4)</code> produces negative zero (<code>-0.0</code>), which <code>printf("%.0f")</code> prints as <code>-0</code>. Testing <code>(x == 0.0) ? 0.0 : x</code> normalizes <code>-0.0</code> to <code>+0.0</code>.</li>
<li><strong>Task 2:</strong> Remember <code>digitSum += (c - '0')</code> converts ASCII digit <code>'7'</code> (55) to integer <code>7</code>. And since <code>c</code> comes straight from <code>getchar()</code> and we already checked <code>c != EOF</code>, <code>c</code> is guaranteed to be a non-negative <code>unsigned char</code> value — completely safe for every <code>&lt;ctype.h&gt;</code> function!</li>
<li><strong>Task 3:</strong> On line 3 (<code>29/02/2024 h</code>), <code>scanf("%d/%d/%d%*c%c%c", &amp;d, &amp;m, &amp;y, &amp;tier, &amp;after)</code> has 6 specifiers, but <code>%*c</code> suppresses assignment, so the maximum return value is <code>5</code> (or <code>4</code> if the file ends right after <code>h</code> without a trailing newline). Reject when <code>count &lt; 4 || (count == 5 &amp;&amp; after != '&#92;n')</code>.</li>
<li><strong>Task 4:</strong> Dynamic format specifiers pass their integers <em>before</em> the value: <code>printf("%*s", colW, "DELTA")</code> and <code>printf("%+*.*f", colW, prec, delta)</code>. To print a literal percent sign, double it: <code>%6.1f%%</code>. For the final summary line <code>LAST_CODE: %c | DEC: %d | HEX: %xh</code>, pass <code>lastCode</code> for <code>%c</code>, <code>(int)(unsigned char)lastCode</code> for <code>%d</code>, and <code>(unsigned int)(unsigned char)lastCode</code> for <code>%x</code> so <code>%x</code> receives an unsigned type cleanly.</li>
<li><strong>Task 5:</strong> The 2 silent Wave 2 runtime bugs are: (a) <code>scanf("%c", &amp;mode)</code> consumes the leftover <code>'&#92;n'</code> from line 1 (use <code>" %c"</code>), and (b) <code>base ^ exponent</code> is bitwise XOR, not exponentiation. Why use <code>(int)round(pow((double)base, (double)exponent))</code> instead of plain <code>(int)pow(...)</code>? Because floating-point <code>pow(5.0, 2.0)</code> on some libraries can return <code>24.999999999999996</code>, which <code>(int)</code> would truncate to <code>24</code>! <code>round()</code> prevents that classic off-by-one truncation.</li>
<li><strong>Task 6:</strong> If <code>HIT_BOUNDS</code> prints <code>NO</code>, check whether you forgot <code>+ 1</code> in <code>b + 1 - a</code> (or accidentally put <code>srand(seed)</code> inside the loop). If <code>HAS_INTERIOR</code> prints <code>NO</code>, check whether you wrote <code>(double)(rand() / RAND_MAX)</code> (integer division inside parentheses always yields <code>0</code> or <code>1</code>!).</li>
</ul>
</details>

<details><summary>Hint 3 — Near-solution skeletons for the trickiest functions (<code>getInt</code>, <code>q4</code> format string, <code>q5</code> fixes, <code>q6</code> loops)</summary>
<p><strong><code>getInt</code> core loop (<code>q3.c</code>):</strong></p>
<pre><code class="language-c">for (;;) {
    count = scanf("%d%c", &amp;value, &amp;lastChar);
    if (count == EOF) {
        printf("End of input!&#92;n");
        return 0;
    } else if (count == 0) {
        printf("No input accepted!&#92;n");
        clear();
    } else if (count == 1 || lastChar != '&#92;n') {
        printf("Trailing characters!&#92;n");
        if (count == 2) clear();
    } else if (value &lt; min || value &gt; max) {
        printf("Out of range!&#92;n");
    } else {
        *outVal = value;
        return 1;
    }
}</code></pre>
<p><strong>Exact <code>q4.c</code> row &amp; footer formats:</strong></p>
<pre><code class="language-c">int headerLen = printf("| %-6s | %-4s | %5s | %5s | %4s | %*s | %7s |&#92;n",
                       "ID", "CODE", "DEC", "OCT", "HEX", colW, "DELTA", "EFF");
printBorder(headerLen - 1);
/* inside loop: */
printf("| LF-%03d | %4c | %5u | %5o | %4X | %+*.*f | %6.1f%% |&#92;n",
       id, code, raw, raw, raw, colW, prec, delta, eff);</code></pre>
<p><strong>The 6 exact fixes in <code>q5.c</code>:</strong> (1) add <code>#include &lt;ctype.h&gt;</code>; (2) change <code>%f</code> to <code>%lf</code> in <code>scanf</code>; (3) change <code>abs(volt)</code> to <code>fabs(volt)</code>; (4) assign <code>mode = (char)toupper((unsigned char)mode);</code>; (5) change <code>scanf("%c", &amp;mode)</code> to <code>scanf(" %c", &amp;mode)</code>; (6) replace <code>base ^ exponent</code> with <code>(int)round(pow((double)base, (double)exponent))</code>.</p>
<p><strong>Core random range loops (<code>q6.c</code>):</strong></p>
<pre><code class="language-c">int span = b + 1 - a;
srand(seed);
for (i = 0; i &lt; draws; i++) {
    int r = a + rand() % span;
    if (r &lt; a || r &gt; b) intInRange = 0;
    if (r == a) hitMin = 1;
    if (r == b) hitMax = 1;
}
for (i = 0; i &lt; draws; i++) {
    double v = lo + ((double)rand() / RAND_MAX * (hi - lo));
    if (v &lt; lo || v &gt; hi) realInRange = 0;
    if (v &gt; lo &amp;&amp; v &lt; hi) hasInterior = 1;
}</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 (<code>q1.c</code>): <code>abs</code>/<code>labs</code>/<code>fabs</code>, 4 rounding modes, <code>ceil</code> packs, guarded <code>sqrt</code>, <code>pow</code>, <code>log</code>/<code>log2</code>, <code>exp</code></td><td>1.5</td><td><code>bash cham.sh q1</code> outputs <code>3/3</code> DAT (<code>q1-1</code>..<code>q1-3</code>)</td></tr>
<tr><td>Task 2 (<code>q2.c</code>): <code>int c = getchar()</code> + <code>EOF</code> guard, <code>ctype.h</code> classifiers &amp; case toggle, <code>putchar</code></td><td>1.5</td><td><code>bash cham.sh q2</code> outputs <code>3/3</code> DAT (including Tab in <code>q2-1</code> &amp; empty line in <code>q2-3</code>)</td></tr>
<tr><td>Task 3 (<code>q3.c</code>): portable <code>clear()</code>, EOF-safe <code>getInt</code>/<code>getDouble</code>, <code>%d/%d/%d%*c%c</code> &amp; leap-year date check</td><td>2</td><td><code>bash cham.sh q3</code> outputs <code>3/3</code> DAT without hanging; zero <code>fflush(stdin)</code></td></tr>
<tr><td>Task 4A (<code>q4.c</code>): dynamic <code>%*s</code>/<code>%+*.*f</code>, <code>%03d</code>, <code>%o</code>/<code>%X</code>, <code>%%</code>, <code>putchar</code> border from <code>printf</code> return value</td><td>1.5</td><td><code>bash cham.sh q4</code> outputs <code>3/3</code> DAT (exact alignment &amp; <code>HEADER_CHARS</code>)</td></tr>
<tr><td>Task 4B (<code>lib_probe.c</code>): live verification of <code>RAND_MAX</code>, same-second reseed, <code>clock()</code> vs. <code>difftime()</code>, <code>isblank</code>/<code>isspace</code></td><td>0.5</td><td>Compile with <code>-O0 -lm</code> and run <code>./lib_probe</code>; all invariant flags print <code>YES</code> / expected <code>0/1</code></td></tr>
<tr><td>Task 5 (<code>q5.c</code>): diagnose &amp; fix all 6 classic Chapter 7 bugs across Wave 1 &amp; Wave 2</td><td>1.5</td><td><code>bash cham.sh q5</code> outputs <code>3/3</code> DAT with 0 warnings</td></tr>
<tr><td>Task 6 (<code>q6.c</code>): implement <code>srand</code> + <code>rand</code> inclusive <code>[a, b]</code> integer &amp; <code>[lo, hi]</code> real range generators</td><td>1</td><td><code>bash cham.sh q6</code> outputs <code>3/3</code> DAT (<code>SEED_REPEAT</code>, <code>IN_RANGE</code>, <code>HIT_BOUNDS</code>, <code>HAS_INTERIOR</code>)</td></tr>
<tr><td>Clean C11 build hygiene: <code>-std=c11 -Wall -Wextra -lm</code>, 0 warnings, no non-portable/UB shortcuts</td><td>0.5</td><td><code>bash cham.sh</code> prints <code>KET QUA: 18/18 test DAT</code> with zero <code>[CANH BAO]</code> blocks</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>Full pass = 10/10</td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p><strong><code>q1.c</code> — Power-cabinet calculations (<code>stdlib.h</code> &amp; <code>math.h</code>):</strong></p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;
#include &lt;math.h&gt;

static double cleanZero(double x) {
    return (x == 0.0) ? 0.0 : x;
}

int main(void) {
    int deltaTemp;
    long deltaTicks;
    double rawOffset, watts, packCap, baseGain, exponent;

    if (scanf("%d %ld", &amp;deltaTemp, &amp;deltaTicks) != 2) {
        return 0;
    }
    if (scanf("%lf %lf %lf %lf %lf",
              &amp;rawOffset, &amp;watts, &amp;packCap, &amp;baseGain, &amp;exponent) != 5) {
        return 0;
    }
    if (watts &lt;= 0.0 || packCap &lt;= 0.0 || baseGain &lt;= 0.0) {
        printf("INVALID_INPUT&#92;n");
        return 0;
    }

    int absTemp = abs(deltaTemp);
    long absTicks = labs(deltaTicks);
    double absOffset = fabs(rawOffset);

    double fVal = cleanZero(floor(rawOffset));
    double cVal = cleanZero(ceil(rawOffset));
    double rVal = cleanZero(round(rawOffset));
    double tVal = cleanZero(trunc(rawOffset));

    int packs = (int)ceil(watts / packCap);
    double pVal = pow(baseGain, exponent);
    double lnVal = log(watts);
    double log2Val = log(watts) / log(2.0);
    double decayVal = exp(-0.1 * (double)packs);

    printf("ABS: int=%d long=%ld double=%.2f&#92;n", absTemp, absTicks, absOffset);
    printf("ROUND(%.2f): floor=%.0f ceil=%.0f round=%.0f trunc=%.0f&#92;n",
           rawOffset, fVal, cVal, rVal, tVal);
    printf("PACKS: %d&#92;n", packs);
    if (rawOffset &gt;= 0.0) {
        printf("SQRT: %.4f&#92;n", sqrt(rawOffset));
    } else {
        printf("SQRT: DOMAIN_ERR&#92;n");
    }
    printf("POW: %.4f&#92;n", pVal);
    printf("LOG: ln=%.4f log2=%.4f&#92;n", lnVal, log2Val);
    printf("EXP: %.4f&#92;n", decayVal);

    return 0;
}</code></pre>

<p><strong><code>q2.c</code> — Character-by-character stream sanitizer (<code>getchar</code>, <code>putchar</code>, <code>ctype.h</code>):</strong></p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;ctype.h&gt;

int main(void) {
    int c;
    int uppers = 0, lowers = 0, digits = 0, blanks = 0, others = 0;
    int alnums = 0, digitSum = 0;

    printf("NORM: [");
    while ((c = getchar()) != '&#92;n' &amp;&amp; c != EOF) {
        if (isalnum(c)) {
            alnums++;
        }

        if (isupper(c)) {
            uppers++;
            putchar(tolower(c));
        } else if (islower(c)) {
            lowers++;
            putchar(toupper(c));
        } else if (isdigit(c)) {
            digits++;
            digitSum += (c - '0');
            putchar(c);
        } else if (isblank(c)) {
            blanks++;
            putchar('_');
        } else {
            others++;
        }
    }
    putchar(']');
    putchar('&#92;n');

    printf("COUNTS: upper=%d lower=%d digit=%d blank=%d other=%d&#92;n",
           uppers, lowers, digits, blanks, others);
    printf("ALNUM: %d | DIGIT_SUM: %d&#92;n", alnums, digitSum);

    return 0;
}</code></pre>

<p><strong><code>q3.c</code> — Bullet-proof booking input validator (<code>clear</code>, <code>getInt</code>, <code>getDouble</code>, <code>%*c</code>):</strong></p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;ctype.h&gt;

void clear(void);
int getInt(int min, int max, int *outVal);
int getDouble(double lower, double upper, double *outVal);
int isLeapYear(int y);
int daysInMonth(int m, int y);
int isValidDate(int d, int m, int y);

int main(void) {
    int room = 0;
    double power = 0.0;
    int d = 0, m = 0, y = 0;
    char tier = '&#92;0';
    char after = '&#92;n';

    if (!getInt(1, 20, &amp;room)) {
        return 0;
    }
    if (!getDouble(0.50, 12.50, &amp;power)) {
        return 0;
    }

    int count = scanf("%d/%d/%d%*c%c%c", &amp;d, &amp;m, &amp;y, &amp;tier, &amp;after);
    if (count == EOF) {
        printf("End of input!&#92;n");
        return 0;
    }
    if (count &lt; 4 || (count == 5 &amp;&amp; after != '&#92;n')) {
        printf("INVALID_BOOKING&#92;n");
        return 0;
    }

    int upTier = toupper((unsigned char)tier);
    if (!isValidDate(d, m, y) ||
        (upTier != 'H' &amp;&amp; upTier != 'M' &amp;&amp; upTier != 'L')) {
        printf("INVALID_BOOKING&#92;n");
        return 0;
    }

    printf("BOOKING OK | Room: %02d | Power: %.2f kW | Date: %02d/%02d/%04d | Tier: %c&#92;n",
           room, power, d, m, y, upTier);
    return 0;
}

void clear(void) {
    int ch;
    while ((ch = getchar()) != '&#92;n' &amp;&amp; ch != EOF) {
    }
}

int getInt(int min, int max, int *outVal) {
    int value = 0;
    int count;
    char lastChar = '&#92;n';

    for (;;) {
        count = scanf("%d%c", &amp;value, &amp;lastChar);
        if (count == EOF) {
            printf("End of input!&#92;n");
            return 0;
        } else if (count == 0) {
            printf("No input accepted!&#92;n");
            clear();
        } else if (count == 1 || lastChar != '&#92;n') {
            printf("Trailing characters!&#92;n");
            if (count == 2) {
                clear();
            }
        } else if (value &lt; min || value &gt; max) {
            printf("Out of range!&#92;n");
        } else {
            *outVal = value;
            return 1;
        }
    }
}

int getDouble(double lower, double upper, double *outVal) {
    double value = 0.0;
    int count;
    char lastChar = '&#92;n';

    for (;;) {
        count = scanf("%lf%c", &amp;value, &amp;lastChar);
        if (count == EOF) {
            printf("End of input!&#92;n");
            return 0;
        } else if (count == 0) {
            printf("No input accepted!&#92;n");
            clear();
        } else if (count == 1 || lastChar != '&#92;n') {
            printf("Trailing characters!&#92;n");
            if (count == 2) {
                clear();
            }
        } else if (value &lt; lower || value &gt; upper) {
            printf("Out of range!&#92;n");
        } else {
            *outVal = value;
            return 1;
        }
    }
}

int isLeapYear(int y) {
    return (y % 400 == 0) || (y % 4 == 0 &amp;&amp; y % 100 != 0);
}

int daysInMonth(int m, int y) {
    switch (m) {
        case 1: case 3: case 5: case 7: case 8: case 10: case 12:
            return 31;
        case 4: case 6: case 9: case 11:
            return 30;
        case 2:
            return isLeapYear(y) ? 29 : 28;
        default:
            return 0;
    }
}

int isValidDate(int d, int m, int y) {
    if (y &lt; 1 || m &lt; 1 || m &gt; 12) {
        return 0;
    }
    return d &gt;= 1 &amp;&amp; d &lt;= daysInMonth(m, y);
}</code></pre>

<p><strong><code>q4.c</code> — Dynamic formatted multi-base telemetry table (<code>printf</code> &amp; <code>putchar</code>):</strong></p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;math.h&gt;

void printBorder(int len) {
    int i;
    for (i = 0; i &lt; len; i++) {
        putchar('-');
    }
    putchar('&#92;n');
}

int main(void) {
    int n, colW, prec;
    if (scanf("%d %d %d", &amp;n, &amp;colW, &amp;prec) != 3) {
        return 0;
    }
    if (n &lt; 1 || colW &lt; 6 || colW &gt; 18 || prec &lt; 0 || prec &gt; 6) {
        printf("INVALID_CONFIG&#92;n");
        return 0;
    }

    int headerLen = printf("| %-6s | %-4s | %5s | %5s | %4s | %*s | %7s |&#92;n",
                           "ID", "CODE", "DEC", "OCT", "HEX", colW, "DELTA", "EFF");
    int borderLen = headerLen - 1;
    printBorder(borderLen);

    double sumAbs = 0.0;
    char lastCode = '?';
    int i;
    for (i = 0; i &lt; n; i++) {
        int id;
        char code;
        unsigned int raw;
        double delta, eff;
        if (scanf("%d %c %u %lf %lf", &amp;id, &amp;code, &amp;raw, &amp;delta, &amp;eff) != 5) {
            return 0;
        }
        sumAbs += fabs(delta);
        lastCode = code;
        printf("| LF-%03d | %4c | %5u | %5o | %4X | %+*.*f | %6.1f%% |&#92;n",
               id, code, raw, raw, raw, colW, prec, delta, eff);
    }

    printBorder(borderLen);
    printf("ROWS: %d | HEADER_CHARS: %d | SUM_ABS: %.2f&#92;n", n, headerLen, sumAbs);
    printf("LAST_CODE: %c | DEC: %d | HEX: %xh&#92;n",
           lastCode, (int)(unsigned char)lastCode, (unsigned int)(unsigned char)lastCode);
    return 0;
}</code></pre>

<p><strong><code>q5.c</code> — All 6 classic Chapter 7 bugs fixed cleanly:</strong></p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;
#include &lt;math.h&gt;
#include &lt;ctype.h&gt;

/* Phien ban da sua sach ca 6 loi kinh dien Chuong 7 */

int main(void) {
    int id, base, exponent;
    double volt = 0.0;
    char mode = '?';

    if (scanf("%d %lf %d %d", &amp;id, &amp;volt, &amp;base, &amp;exponent) != 4) {
        return 0;
    }

    if (scanf(" %c", &amp;mode) != 1) {
        return 0;
    }

    double absVolt = fabs(volt);
    int gain = (int)round(pow((double)base, (double)exponent));
    mode = (char)toupper((unsigned char)mode);

    printf("NODE #%02d | |V|=%.2f | GAIN=%d | MODE=%c&#92;n",
           id, absVolt, gain, mode);
    return 0;
}</code></pre>

<p><strong><code>q6.c</code> — Random range generator &amp; OS-independent invariant verifier (<code>stdlib.h</code>):</strong></p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

int main(void) {
    unsigned int seed;
    int a, b, draws;
    double lo, hi;

    if (scanf("%u %d %d %d", &amp;seed, &amp;a, &amp;b, &amp;draws) != 4) {
        return 0;
    }
    if (scanf("%lf %lf", &amp;lo, &amp;hi) != 2) {
        return 0;
    }
    if (a &gt; b || lo &gt;= hi || draws &lt; 1) {
        printf("INVALID_RANGE&#92;n");
        return 0;
    }

    int span = b + 1 - a;
    int x1, x2, x3, y1, y2, y3;
    srand(seed);
    x1 = a + rand() % span;
    x2 = a + rand() % span;
    x3 = a + rand() % span;

    srand(seed);
    y1 = a + rand() % span;
    y2 = a + rand() % span;
    y3 = a + rand() % span;

    int seedOk = (x1 == y1 &amp;&amp; x2 == y2 &amp;&amp; x3 == y3);
    printf("SEED_REPEAT: %s&#92;n", seedOk ? "YES" : "NO");

    srand(seed);
    int intInRange = 1, hitMin = 0, hitMax = 0;
    int i;
    for (i = 0; i &lt; draws; i++) {
        int r = a + rand() % span;
        if (r &lt; a || r &gt; b) {
            intInRange = 0;
        }
        if (r == a) {
            hitMin = 1;
        }
        if (r == b) {
            hitMax = 1;
        }
    }
    printf("INT_RANGE [%d, %d] (%d draws): IN_RANGE=%s | HIT_BOUNDS=%s&#92;n",
           a, b, draws,
           intInRange ? "YES" : "NO",
           (hitMin &amp;&amp; hitMax) ? "YES" : "NO");

    int realInRange = 1, hasInterior = 0;
    for (i = 0; i &lt; draws; i++) {
        double v = lo + ((double)rand() / RAND_MAX * (hi - lo));
        if (v &lt; lo || v &gt; hi) {
            realInRange = 0;
        }
        if (v &gt; lo &amp;&amp; v &lt; hi) {
            hasInterior = 1;
        }
    }
    printf("REAL_RANGE [%.2f, %.2f] (%d draws): IN_RANGE=%s | HAS_INTERIOR=%s&#92;n",
           lo, hi, draws,
           realInRange ? "YES" : "NO",
           hasInterior ? "YES" : "NO");

    return 0;
}</code></pre>

<p><strong>Real grader output (standard C11 + <code>-Wall -Wextra -lm</code>):</strong></p>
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
  [DAT]  q5-3
=== q6 (q6.c) ===
  [DAT]  q6-1
  [DAT]  q6-2
  [DAT]  q6-3
----------------------------------------
KET QUA: 18/18 test DAT</div>

<p><strong>Real grader output with AddressSanitizer + UBSan (<code>SANITIZE=1 bash cham.sh</code> on macOS arm64, Apple clang 21.0.0):</strong></p>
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
  [DAT]  q5-3
=== q6 (q6.c) ===
  [DAT]  q6-1
  [DAT]  q6-2
  [DAT]  q6-3
----------------------------------------
KET QUA: 18/18 test DAT</div>

<p><strong>Why each key design decision matters:</strong></p>
<ul>
<li><strong>Keeping <code>deltaTicks</code> inside 32-bit <code>long</code> range in tests:</strong> On macOS/Linux 64-bit, <code>long</code> is 8 bytes, whereas on Windows MinGW/Dev-C++ (LLP64), <code>long</code> is 4 bytes (max <code>2,147,483,647</code>). Keeping test values like <code>-1500000000</code> inside 32-bit signed range guarantees identical output across Windows, macOS, and Linux.</li>
<li><strong>Grading <code>rand()</code>/<code>srand()</code> via invariants in <code>q6.c</code> &amp; separating raw probes into <code>lib_probe.c</code>:</strong> Because <code>rand()</code> uses different PRNG formulas and <code>RAND_MAX</code> across Apple libc, glibc, and Windows MSVCRT — and <code>%e</code> prints <code>e+001</code> on old Windows MSVCRT vs. <code>e+01</code> on macOS/Linux — <code>q6.c</code> checks OS-independent invariants (<code>SEED_REPEAT</code>, <code>IN_RANGE</code>, <code>HIT_BOUNDS</code>, <code>HAS_INTERIOR</code>) so <code>cham.sh</code> auto-grades your random range code reliably on every OS, while <code>lib_probe.c</code> displays live raw measurements.</li>
<li><strong>Using <code>(unsigned char)tier</code> before <code>toupper()</code>:</strong> In C11, passing a negative signed <code>char</code> (other than <code>EOF</code>) to any <code>&lt;ctype.h&gt;</code> function is undefined behavior. Casting <code>(unsigned char)</code> makes <code>toupper</code>/<code>tolower</code>/<code>is*</code> 100% safe on every platform.</li>
<li><strong>Calling <code>clear()</code> only when garbage remains in <code>stdin</code>:</strong> In <code>getInt</code>/<code>getDouble</code>, the <code>Out of range!</code> branch intentionally omits <code>clear()</code> because <code>lastChar == '&#92;n'</code> proves the entire line was already consumed; calling <code>clear()</code> there would block waiting for an extra empty Enter!</li>
</ul>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
<li><strong>Extend <code>q3.c</code> with trailing-whitespace tolerance:</strong> Currently, typing <code>8   </code> (valid integer followed by spaces before Enter) triggers <code>Trailing characters!</code> because <code>%c</code> reads <code>' '</code>. Modify <code>getInt</code> so that after reading <code>lastChar</code>, if <code>isblank((unsigned char)lastChar)</code>, you loop skipping any further <code>isblank</code> chars until seeing either <code>'&#92;n'</code> (accept!) or a non-blank char (reject as <code>Trailing characters!</code> and call <code>clear()</code>). <strong>Done when:</strong> <code>8   &#92;n</code> is accepted, <code>8 x&#92;n</code> is still rejected, and all original <code>q3-1</code>..<code>q3-3</code> tests still pass.</li>
<li><strong>Monte-Carlo estimation of &pi; using <code>rand()</code> + <code>clock()</code>:</strong> Write a standalone file <code>pi_mc.c</code> that seeds once with <code>srand((unsigned)time(NULL))</code>, draws <code>N = 5,000,000</code> random points <code>(x, y)</code> in <code>[0.0, 1.0]</code> using <code>(double)rand() / RAND_MAX</code>, counts how many satisfy <code>x*x + y*y &lt;= 1.0</code>, estimates <code>pi = 4.0 * inside / N</code>, and prints both the estimate, its absolute error <code>fabs(pi - 3.141592653589793)</code>, and CPU time via <code>clock() / CLOCKS_PER_SEC</code>. <strong>Done when:</strong> Compiles cleanly with <code>-std=c11 -Wall -Wextra -lm</code> and outputs an estimate within <code>0.01</code> of <code>3.14159</code>.</li>
<li><strong>Build an interactive 3-option LabFlow Console Menu (like slides 64–65):</strong> Write <code>menu_lab7.c</code> with a <code>do ... while (choice != 3)</code> menu driven by your <code>getInt(1, 3, &amp;choice)</code>: option 1 checks a date and prints formatted <code>%02d/%02d/%04d</code>, option 2 computes compound energy/bank growth with <code>pow(1 + rate, months)</code> validated via <code>getDouble</code>, option 3 exits cleanly — and survives both <code>abc</code> typos and <code>Ctrl+D</code>/<code>Ctrl+Z</code> (<code>EOF</code>) without hanging. <strong>Done when:</strong> Typing invalid letters, out-of-range numbers, and closing stdin with <code>EOF</code> all exit or reprompt gracefully with 0 warnings.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p><strong>How this lab maps to real engineering work:</strong> Even if your primary stack is Node.js / TypeScript / Java backend (like <code>cuongthai.com</code>), the discipline from Chapter 7 shows up every day: (1) <strong>"Green build does not mean working software"</strong> — just as <code>cuongthai.com</code> learned during the 18/08/2026 deployment incident (when a backend image built cleanly with the wrong base OS and crashed on startup), Wave 2 of <code>q5.c</code> compiled with 0 warnings yet failed 3/3 tests; (2) <strong>Never trust raw user input</strong> — validating types, trailing garbage, bounds, and <code>EOF</code> in C is the low-level ancestor of Zod/DTO schema validation in Express/NestJS; (3) <strong>Security awareness (<a href="/courses/web-security">Web Security</a>)</strong> — never pass user-controlled strings as the format argument to <code>printf(userInput)</code> (<strong>format string vulnerability</strong>, allowing attackers to leak/corrupt stack memory via <code>%x</code>/<code>%n</code>; always write <code>printf("%s", userInput)</code>), and never use <code>rand()</code> seeded by <code>time(NULL)</code> for OTPs, passwords, or session tokens because an attacker knowing the second can replay the exact sequence! In embedded/IoT (<a href="/courses/nhung-iot-chuyen-sau">Embedded &amp; IoT</a>) and structured logging (<a href="/courses/log-tu-a-den-z">Logs A–Z</a>), fixed-width formatted output and stream parsers are daily bread.</p>
<p><strong>3 classic fresher / OJT interview questions:</strong></p>
<ol>
<li><strong>Q: Why does <code>scanf("%c", &amp;c)</code> right after <code>scanf("%d", &amp;n)</code> seem to "skip" input, and why shouldn't you fix it with <code>fflush(stdin)</code>?</strong><br>
<em>Sample answer:</em> <code>scanf("%d", &amp;n)</code> stops before the trailing <code>'&#92;n'</code> left by pressing Enter. Unlike <code>%d</code>, <code>%c</code> does NOT skip leading whitespace, so it immediately consumes that <code>'&#92;n'</code> (ASCII 10). Calling <code>fflush(stdin)</code> is undefined behavior in ISO C (works only as a Windows/MSVC extension and does nothing on Linux/macOS). Portable fixes are <code>scanf(" %c", &amp;c)</code> for skipping whitespace, <code>%*c</code> to discard one character, or a <code>while ((ch = getchar()) != '&#92;n' &amp;&amp; ch != EOF);</code> buffer-clearing loop.</li>
<li><strong>Q: Why must the variable receiving <code>getchar()</code> be declared as <code>int</code> instead of <code>char</code>?</strong><br>
<em>Sample answer:</em> <code>getchar()</code> must represent all 256 possible byte values (<code>0..255</code>) <em>plus</em> a distinct out-of-band sentinel <code>EOF</code> (typically <code>-1</code>). A <code>char</code> only has 256 values, so storing <code>getchar()</code> in a <code>char</code> either mistakes a valid byte <code>0xFF</code> for <code>EOF</code> (on signed <code>char</code>) or converts <code>EOF</code> to <code>255</code> so <code>c != EOF</code> is always true and loops forever (on unsigned <code>char</code> platforms like ARM Linux).</li>
<li><strong>Q: Why should you never use <code>rand()</code> seeded with <code>srand(time(NULL))</code> for security tokens, and what happens if you put <code>srand(time(NULL))</code> inside a loop?</strong><br>
<em>Sample answer:</em> <code>rand()</code> is a deterministic pseudo-random formula — knowing the seed reproduces the entire sequence, and <code>time(NULL)</code> only changes once per second (easily guessed). Putting <code>srand(time(NULL))</code> inside a fast loop resets the generator to the exact same seed on every iteration within the same second, printing the same number repeatedly.</li>
</ol>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Standard library header &amp; linker (<code>.h</code> &amp; <code>-lm</code>)</span><span class="v">The <code>.h</code> file provides prototypes at compile time; the compiled binary (e.g., <code>libm</code> via <code>-lm</code> on Linux) supplies machine code at link time.</span></div>
<div class="kv"><span class="k">Buffered input stream (<code>stdin</code>)</span><span class="v">A FIFO queue holding keystrokes until ENTER appends <code>'&#92;n'</code>; <code>getchar</code> and <code>scanf</code> read this queue, never the keyboard directly.</span></div>
<div class="kv"><span class="k">EOF (End of File)</span><span class="v">An <code>int</code> sentinel (<code>-1</code>) returned by <code>getchar</code>/<code>scanf</code> when input ends permanently (Ctrl+D on macOS/Linux, Ctrl+Z on Windows).</span></div>
<div class="kv"><span class="k">Assignment suppression (<code>%*c</code>)</span><span class="v">A <code>scanf</code> specifier with <code>*</code> that reads and discards one character without storing it and without incrementing <code>scanf</code>'s return count.</span></div>
<div class="kv"><span class="k">Conversion specifier &amp; flags</span><span class="v">Format directives (<code>%[flags][width][.precision][size]conv</code>) controlling alignment (<code>-</code>), zero-padding (<code>0</code>), signs (<code>+</code>), bases (<code>%o</code>, <code>%X</code>), and types.</span></div>
<div class="kv"><span class="k">PRNG &amp; Seed (<code>rand</code> / <code>srand</code>)</span><span class="v">Pseudo-Random Number Generator: a deterministic formula producing values in <code>0..RAND_MAX</code> from a starting seed set once via <code>srand</code>.</span></div>
<div class="kv"><span class="k">CPU time vs. wall time (<code>clock_t</code> vs. <code>time_t</code>)</span><span class="v"><code>clock() / CLOCKS_PER_SEC</code> measures fine-grained CPU work; <code>time(NULL)</code> and <code>difftime</code> measure whole-second calendar time since 1970.</span></div>
<div class="kv"><span class="k">Format string vulnerability</span><span class="v">Security bug caused by passing untrusted text as the format string (<code>printf(s)</code> instead of <code>printf("%s", s)</code>), letting <code>%</code> specifiers read/write stack memory.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Keep the four Chapter 7 drawers straight: <code>&lt;stdlib.h&gt;</code> (<code>abs</code>, <code>labs</code>, <code>rand</code>, <code>srand</code> — plus <code>atoi</code> when you learn strings in <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-1-chuoi">Chapter 9</a>), <code>&lt;math.h&gt;</code> (<code>fabs</code>, <code>floor</code>/<code>ceil</code>/<code>round</code>/<code>trunc</code>, <code>sqrt</code>, <code>pow</code>, <code>log</code>, <code>exp</code> + <code>-lm</code>), <code>&lt;time.h&gt;</code> (<code>time</code>, <code>difftime</code>, <code>clock</code>, <code>CLOCKS_PER_SEC</code>), and <code>&lt;ctype.h&gt;</code> (<code>is*</code> returning nonzero, <code>to*</code> returning converted char).</li>
<li>Always think in terms of the <strong>input buffer queue</strong>: read <code>getchar()</code> into <code>int</code>, check <code>EOF</code> first, inspect <code>scanf</code>'s return count, and clear leftovers with portable <code>clear()</code> or <code>" %c"</code> / <code>%*c</code> — never <code>fflush(stdin)</code>.</li>
<li>Respect <code>scanf</code> vs. <code>printf</code> differences: in <code>scanf</code>, <code>double *</code> strictly requires <code>%lf</code>; in <code>printf</code>, width is always a <em>minimum</em>, flags come before width, and <code>printf</code> returns the exact character count written.</li>
<li>Seed <code>srand((unsigned)time(NULL))</code> exactly once before calling <code>rand()</code>, never forget <code>+ 1</code> for inclusive integer ranges or <code>(double)</code> before division for real ranges, and measure performance with <code>clock()</code> rather than guessing.</li>
<li>Next steps: test yourself on <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-progress-test-1">Progress Test 1</a>, practise extra drills on <a href="/code-lab/c?ref=%2Fcourses%2Fprogramming-fundamentals%2Flearn&amp;reflabel=PRF192%20%E2%80%94%20C%C6%A1%20s%E1%BB%9F%20l%E1%BA%ADp%20tr%C3%ACnh">PRF192 C Code Lab</a>, review <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-n1-1-debug">Lesson N1.1 — Debugging</a> &amp; <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-n1-2-loi-kinh-dien">Lesson N1.2 — 10 Classic C Bugs</a> (and <a href="/courses/debug-co-phuong-phap">Debugging Methodically</a>), then move into <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-1-mang-1-chieu">Chapter 8 — Arrays &amp; Structs</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-1-file">Chapter 10 — Files</a> (where every <code>scanf</code>/<code>printf</code> rule returns as <code>fscanf</code>/<code>fprintf</code>!).</li>
</ul>

<a class="link-card" href="https://en.cppreference.com/w/c" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">cppreference — C Standard Library Reference (C11)</span><span class="lc-sub">Official reference for &lt;stdlib.h&gt;, &lt;math.h&gt;, &lt;time.h&gt;, &lt;ctype.h&gt;, prototypes, return values, and domain errors.</span></span>
</a>
<a class="link-card" href="https://en.cppreference.com/w/c/io/fscanf" target="_blank" rel="noopener">
  <span class="lc-ico">📥</span>
  <span class="lc-body"><span class="lc-title">cppreference — scanf / fscanf family</span><span class="lc-sub">Complete specification of conversion specifiers, whitespace skipping, assignment suppression (%*c), and return values.</span></span>
</a>
<a class="link-card" href="https://en.cppreference.com/w/c/io/fprintf" target="_blank" rel="noopener">
  <span class="lc-ico">📤</span>
  <span class="lc-body"><span class="lc-title">cppreference — printf / fprintf family</span><span class="lc-sub">Exact grammar of flags (-, 0, +), minimum width, precision, dynamic * arguments, and length modifiers.</span></span>
</a>
<a class="link-card" href="https://gcc.gnu.org/onlinedocs/gcc/Warning-Options.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">GCC Manual — Warning Options (-Wall, -Wextra, -Wformat)</span><span class="lc-sub">How compiler warnings catch mismatched scanf/printf format specifiers and implicit declarations before runtime.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Lab thực hành · Thư viện chuẩn C &amp; Nhập/xuất có kiểm tra và định dạng (Luyện PE)</span>
<h2>Làm chủ thư viện chuẩn C và nhập/xuất an toàn cho LabFlow: math.h, ctype.h, stdlib.h, time.h, scanf &amp; printf</h2>
<p class="lead">Ở <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-6">Lab chương 6</a>, bạn đã tự tay điều khiển bộ nhớ bằng con trỏ và vùng nhớ động (Heap). Chương 7 mở khoá bộ hộp đồ nghề dựng sẵn của C — <code>&lt;stdlib.h&gt;</code>, <code>&lt;math.h&gt;</code>, <code>&lt;time.h&gt;</code>, <code>&lt;ctype.h&gt;</code> — đồng thời xử lý "sát thủ thầm lặng" số một trong đề thi thực hành PE chấm máy: <strong>kiểm tra dữ liệu vào qua bộ đệm (buffered input validation)</strong> và <strong>xuất định dạng chính xác từng ký tự (formatted output)</strong>. Trong buổi luyện PE này, bạn sẽ xây 5 tiện ích kiểm định, đặt phòng và sinh số ngẫu nhiên theo khoảng cho LabFlow, đo thật <code>rand()</code>/<code>srand()</code> và <code>clock()</code> vs. <code>difftime()</code> bằng <code>lib_probe.c</code>, rồi cứu một tệp mã hỏng của đồng đội chứa 6 cái bẫy kinh điển Chương 7.</p>

<h3>🎬 Bối cảnh</h3>
<p>Hai mục tiêu thực tế dẫn dắt buổi lab này. Thứ nhất, bài <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-final-exam-pe">PE — Thi thực hành PRF192</a> (85 phút, chiếm 30% cột điểm quá trình, chấm máy theo đúng văn bản in ra) kiểm trực tiếp <strong>CLO6</strong>: dùng thành thạo <code>stdlib.h</code>, <code>math.h</code>, <code>ctype.h</code>, <code>time.h</code>, đọc dữ liệu vào sạch sẽ và canh bảng định dạng không lệch một dấu cách hay một chữ số thập phân. Thứ hai, bản mẫu console <strong>LabFlow</strong> từ <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-6">Lab 6</a> giờ cần tính công suất tủ điện, làm sạch luồng quẹt thẻ từng ký tự, chặn mọi kiểu gõ nhầm của nhân viên vận hành mà không bị treo, và in bảng giám sát đa cơ số thẳng tắp.</p>
<p>Đọc hết cả năm bài nền của Chương 7 trước khi gõ mã: <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-0a-slides-thu-vien-chuan">7.0a — Slide: stdlib.h, math.h, time.h và ctype.h (slide 1–30)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-0b-slides-nhap-lieu-kiem-tra">7.0b — Slide: Bộ đệm nhập, getchar, scanf &amp; kiểm tra dữ liệu vào (slide 31–54)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-0c-slides-xuat-dinh-dang">7.0c — Slide: putchar, printf &amp; xuất có định dạng (slide 55–65)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-1-stdlib-time">7.1 — stdlib.h &amp; time.h</a>, và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-2-math-ctype">7.2 — math.h &amp; ctype.h · nhập/xuất định dạng</a>. Chương 7 chưa có Workshop sẵn trên web, nên lab này là buổi tổng duyệt thực chiến trước khi bạn bước vào <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-progress-test-1">Progress Test 1</a>. Thời lượng dự kiến: <strong>75–90 phút</strong>.</p>

<div class="callout ok"><p><strong>Liên tưởng đời thường cần nhớ trước khi chạm bàn phím:</strong></p>
<ul>
<li><strong>Tệp tiêu đề (<code>.h</code> — header) vs. tệp nhị phân thư viện (library binary):</strong> Tệp <code>.h</code> giống như <strong>tờ thực đơn ở quán ăn</strong> — nói cho trình biên dịch biết món gì tồn tại và cần truyền tham số kiểu gì. Tệp nhị phân (như <code>libm</code> khi gắn cờ <code>-lm</code> trên Linux) mới là <strong>nhà bếp</strong> đưa ra mã máy thật ở bước liên kết (link). Quên <code>#include</code> ⇒ lỗi biên dịch; quên <code>-lm</code> trên Linux ⇒ lỗi liên kết.</li>
<li><strong>Bộ đệm nhập (<code>stdin</code> — input buffer):</strong> Hãy hình dung một <strong>thanh kẹp phiếu gọi món xếp hàng (vào trước ra trước)</strong> nằm giữa bàn phím và biến của bạn. Khi bạn bấm <strong>ENTER</strong>, cả dòng chữ — <em>kể cả tờ phiếu xuống dòng <code>'&#92;n'</code> (mã ASCII 10)</em> — được kẹp lên thanh đó. <code>scanf</code> và <code>getchar</code> KHÔNG BAO GIỜ chạm vào bàn phím; chúng chỉ rút phiếu trên thanh kẹp. Gần như mọi lỗi "chương trình bỏ qua lần nhập tiếp theo" chỉ là một tờ <code>'&#92;n'</code> còn sót lại trên thanh!</li>
<li><strong>Bộ đệm xuất (<code>stdout</code> — output buffer):</strong> Giống như <strong>hộp thư đi (Outbox)</strong>. <code>printf</code> soạn ký tự bỏ vào hộp thư đi; gặp <code>'&#92;n'</code> (hoặc đầy bộ đệm, hoặc thoát bình thường) mới bấm <em>Gửi</em> ra màn hình. Chương trình sập trước lúc xả thì dòng chữ trong hộp thư đi biến mất luôn.</li>
<li><strong><code>rand()</code> và <code>srand(seed)</code>:</strong> Không phải tung xúc xắc thật mà là một <strong>danh sách phát cố định (playlist)</strong>. Hạt giống (seed) là số thứ tự bài bắt đầu phát. Cùng hạt giống ⇒ phát y hệt một dãy số; đặt <code>srand(time(NULL))</code> trong vòng lặp nhanh giống như cứ một mili-giây lại bấm tua về đúng đầu bài số X ⇒ mọi vòng lặp ra cùng một số!</li>
</ul></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiệm vụ 1 · q1.c</span><span class="lz-t">stdlib.h &amp; math.h</span><span class="lz-d"><code>abs</code>/<code>labs</code>/<code>fabs</code>, 4 kiểu làm tròn số âm, <code>ceil</code> tính gói pin, chặn miền <code>sqrt</code>, <code>pow</code>, <code>log</code>/<code>log2</code>, <code>exp</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2 · q2.c</span><span class="lz-t">getchar, putchar &amp; ctype.h</span><span class="lz-d">Lọc dòng quẹt thẻ từng ký tự bằng <code>int c</code>, chặn <code>EOF</code>, <code>isdigit</code>/<code>isupper</code>/<code>islower</code>/<code>isblank</code>/<code>isalnum</code>, <code>toupper</code>/<code>tolower</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 3 · q3.c</span><span class="lz-t">Kiểm tra dữ liệu vào</span><span class="lz-d">Hàm <code>clear()</code> khả chuyển, <code>getInt</code>/<code>getDouble</code> chặn chữ sai, ký tự thừa, ngoài khoảng &amp; <code>EOF</code>, cộng <code>%d/%d/%d%*c%c</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 4 · q4.c + probe</span><span class="lz-t">Bảng định dạng &amp; đo thật</span><span class="lz-d">Rộng/chính xác động (<code>%*s</code>, <code>%+*.*f</code>), <code>%o</code>/<code>%X</code>, <code>%%</code>, giá trị trả về của <code>printf</code> + đo thật <code>rand</code>/<code>clock</code>/<code>difftime</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 5 · q5.c</span><span class="lz-t">Cứu 6 lỗi (2 đợt)</span><span class="lz-d">Đợt 1 bắt lỗi/cảnh báo biên dịch (thiếu <code>&lt;ctype.h&gt;</code>, <code>%f</code> cho <code>double</code>, <code>abs(double)</code>, quên gán <code>toupper</code>); Đợt 2 lộ 2 lỗi chạy ngầm qua <code>diff -u</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 6 · q6.c</span><span class="lz-t">Sinh khoảng srand &amp; rand</span><span class="lz-d">Tự viết và chấm máy bộ sinh số nguyên <code>[a, b]</code> &amp; số thực <code>[lo, hi]</code> qua các cờ bất biến độc lập hệ điều hành.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Người dùng &amp; Thiết bị</span><span class="lz-v">Bàn phím và màn hình terminal (I/O vật lý chậm; phím Backspace sửa trực tiếp trước khi bấm ENTER).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Bộ đệm dòng (stdin / stdout)</span><span class="lz-v">Hàng đợi ký tự do hệ điều hành/thư viện C giữ. Bấm ENTER đẩy <code>'&#92;n'</code> vào <code>stdin</code>; in <code>'&#92;n'</code> xả <code>stdout</code> ra màn hình.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Cửa ngõ stdio.h</span><span class="lz-v"><code>getchar()</code>/<code>putchar()</code> xử lý 1 ký tự thô kiểu <code>int</code> (hoặc <code>EOF</code>); <code>scanf()</code>/<code>printf()</code> chuyển đổi theo đặc tả và trả về số trường / số ký tự.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Hộp đồ nghề chuẩn C</span><span class="lz-v"><code>stdlib.h</code> (<code>abs</code>, <code>labs</code>, <code>rand</code>, <code>srand</code>), <code>math.h</code> (<code>fabs</code>, <code>floor</code>/<code>ceil</code>/<code>round</code>/<code>trunc</code>, <code>sqrt</code>, <code>pow</code>, <code>log</code>, <code>exp</code>), <code>time.h</code> (<code>time</code>, <code>difftime</code>, <code>clock</code>), <code>ctype.h</code> (<code>is*</code>, <code>to*</code>).</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Hoàn thành lab này, bạn chứng minh được năm kỹ năng cốt lõi của Chương 7:</p>
<ul>
<li>Tôi chọn đúng header và đúng hàm theo kiểu dữ liệu (<code>abs</code>/<code>labs</code> ở <code>&lt;stdlib.h&gt;</code> so với <code>fabs</code> ở <code>&lt;math.h&gt;</code>), biết chặn miền xác định trước khi gọi <code>sqrt</code>/<code>log</code>, và gắn cờ liên kết <code>-lm</code>.</li>
<li>Tôi xử lý được luồng ký tự mà không cần mảng bằng cách đọc vào <code>int c = getchar()</code>, kiểm <code>c != EOF</code>, phân loại bằng <code>&lt;ctype.h&gt;</code> (không so <code>== 1</code>), và gán lại giá trị trả về của <code>toupper</code>/<code>tolower</code>.</li>
<li>Tôi viết được bộ kiểm tra dữ liệu vào dùng lại được, an toàn với <code>EOF</code> (<code>clear()</code>, <code>getInt</code>, <code>getDouble</code>) — phân biệt rạch ròi chữ sai, ký tự thừa (<code>7.5</code> cho số nguyên), ngoài khoảng và hết dữ liệu, tuyệt đối không dùng <code>fflush(stdin)</code> ngoài chuẩn.</li>
<li>Tôi in được bảng dữ liệu thẳng cột bằng cờ <code>printf</code> (<code>-</code>, <code>0</code>, <code>+</code>), độ rộng/độ chính xác động (<code>*</code>), cơ số <code>%o</code>/<code>%X</code>, dấu <code>%%</code>, đường kẻ <code>putchar</code> và giá trị trả về của <code>printf</code>.</li>
<li>Tôi gieo hạt &amp; giới hạn khoảng số giả ngẫu nhiên đúng công thức (<code>srand((unsigned)time(NULL))</code> một lần), đo hiệu năng bằng <code>clock() / CLOCKS_PER_SEC</code> so với <code>difftime()</code>, và bắt gọn 6 lỗi Chương 7 qua hai đợt chẩn đoán.</li>
</ul>

<div class="callout ok"><p><strong>Đạt khi (cả lab):</strong></p><ul>
<li>Cả sáu bài <code>q1.c</code>–<code>q6.c</code> và <code>lib_probe.c</code> biên dịch sạch với <code>-std=c11 -Wall -Wextra -lm</code> (<strong>0 lỗi, 0 cảnh báo</strong>) và chỉ dùng kiến thức Chương 1–7 (chưa dùng mảng, struct, <code>string.h</code> hay <code>FILE*</code> — sẽ học ở <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-1-mang-1-chieu">Chương 8</a>–<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-1-file">Chương 10</a>).</li>
<li>Chạy <code>bash cham.sh</code> in ra <code>KET QUA: 18/18 test DAT</code> (trên macOS/Linux, <code>SANITIZE=1 bash cham.sh</code> cũng đạt <code>18/18</code> không lỗi ASan/UBSan).</li>
<li>Chạy <code>./lib_probe</code> xác nhận đủ các bất biến không phụ thuộc máy: <code>FIXED_SEED_MATCH = YES</code>, <code>ALL_EQUAL=YES</code> khi gieo lại trong cùng một giây, <code>BOUNDS_HIT=YES</code> trên <code>[6, 100]</code>, <code>RANGE_OK=YES</code> trên <code>[3.0, 100.0]</code>, <code>CLOCKS_PER_SEC &gt; 0</code>, <code>isblank('&#92;n')=0</code> và <code>isspace('&#92;n')=1</code>.</li>
<li>Không dùng mẹo ngoài chuẩn trong mã: không <code>fflush(stdin)</code>, không <code>gets</code>, không <code>conio.h</code>, không <code>system("pause")</code>.</li>
</ul></div>

<h3>🧰 Chuẩn bị</h3>
<p>Bạn cần trình biên dịch C11 (Dev-C++ / MinGW-w64 hoặc VS Code + MinGW-w64 trên Windows; Apple clang qua lệnh <code>gcc</code>/<code>clang</code> trên macOS; GCC trên Linux). Chưa cài thì làm theo <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-0-5-cai-dat-moi-truong">Bài 0.5 — Cài đặt &amp; sử dụng DevC++ / VS Code</a>.</p>
<p class="note-ct"><strong>Ghi chú môi trường máy soạn &amp; tính khả chuyển:</strong> Mọi lời giải, thông báo cảnh báo biên dịch và output mong đợi dưới đây đều đã chạy THẬT trên máy soạn (<strong>macOS arm64, Apple clang 21.0.0</strong>, nơi lệnh <code>gcc</code> gọi clang). Có ba điểm khác biệt cần lưu ý trên máy bạn: (1) Trên GCC/MinGW (Dev-C++) ở Windows hoặc GCC ở Linux, câu chữ cảnh báo khác và một số cảnh báo như <code>-Wabsolute-value</code> hay <code>-Wunused-value</code> có thể không hiện — đừng bao giờ chỉ trông vào cảnh báo, hãy luôn chạy <code>cham.sh</code> và đọc mã; (2) Trên Linux GCC, cờ <code>-lm</code> đặt ở cuối lệnh biên dịch là <em>bắt buộc</em> khi dùng <code>&lt;math.h&gt;</code> (<code>cham.sh</code> đã gắn sẵn); (3) Các giá trị <code>RAND_MAX</code>, dãy số thô của <code>rand()</code>, <code>CLOCKS_PER_SEC</code>, <code>now epoch</code> và số giây CPU trong <code>lib_probe.c</code> phụ thuộc hệ điều hành/CPU — vì vậy <code>q1</code>–<code>q6</code> không đưa số ngẫu nhiên thô hay định dạng <code>%e</code> vào tệp <code>.ans</code> chấm bằng <code>diff</code> (thay vào đó, <code>q6</code> kiểm tra các cờ bất biến độc lập hệ điều hành như <code>IN_RANGE=YES</code>, <code>HIT_BOUNDS=YES</code> và <code>HAS_INTERIOR=YES</code>). Cuối cùng, khi chạy chuyển hướng <code>&lt; tests/q1-1.in</code>, chữ dữ liệu vào KHÔNG hiện lại trên màn hình; khi tự gõ tay thì màn hình sẽ hiện cả chữ bạn gõ.</p>

<p><strong>Cây thư mục khởi đầu:</strong></p>
<pre><code class="language-text">khoi-dau/
├── cham.sh
├── q1.c
├── q2.c
├── q3.c
├── q4.c
├── q5.c
├── q6.c
├── lib_probe.c
└── tests/
    ├── q1-1.in  q1-1.ans  q1-2.in  q1-2.ans  q1-3.in  q1-3.ans
    ├── q2-1.in  q2-1.ans  q2-2.in  q2-2.ans  q2-3.in  q2-3.ans
    ├── q3-1.in  q3-1.ans  q3-2.in  q3-2.ans  q3-3.in  q3-3.ans
    ├── q4-1.in  q4-1.ans  q4-2.in  q4-2.ans  q4-3.in  q4-3.ans
    ├── q5-1.in  q5-1.ans  q5-2.in  q5-2.ans  q5-3.in  q5-3.ans
    └── q6-1.in  q6-1.ans  q6-2.in  q6-2.ans  q6-3.in  q6-3.ans</code></pre>

<p><strong>Bước 1 — Dựng trọn bộ khởi đầu trên máy bạn</strong> (Terminal macOS, Linux hoặc <strong>Git Bash</strong> trên Windows). Chép và chạy đúng MỘT khối lệnh dưới đây — nó tự tạo thư mục <code>khoi-dau/</code> gồm <code>cham.sh</code>, <code>q1.c</code>–<code>q6.c</code>, <code>lib_probe.c</code> và đủ 18 cặp test (riêng <code>q2-1.in</code> và <code>q2-3.in</code> dùng <code>printf</code> để phím Tab <code>'&#92;t'</code> và dòng trống không bị biến dạng khi dán):</p>
<pre><code class="language-bash">mkdir -p khoi-dau/tests &amp;&amp; cd khoi-dau
cat &gt; cham.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
# May cham nho kieu PE cho Lab chuong 7 (chay tren macOS / Linux / Git Bash Windows)
# Cach dung:
#   bash cham.sh                -&gt; cham tat ca q1..q6 (chuan C11 + -Wall -Wextra + -lm)
#   bash cham.sh q1             -&gt; cham rieng q1
#   SANITIZE=1 bash cham.sh     -&gt; bat them -g -fsanitize=address,undefined (macOS / Linux)

set -u

CC="&#36;{CC:-gcc}"
SANITIZE="&#36;{SANITIZE:-0}"

if [ "$#" -gt 0 ]; then
    TARGETS=("$@")
else
    TARGETS=(q1 q2 q3 q4 q5 q6)
fi

TIMEOUT_CMD=""
if command -v timeout &gt;/dev/null 2&gt;&amp;1; then
    TIMEOUT_CMD="timeout"
elif command -v gtimeout &gt;/dev/null 2&gt;&amp;1; then
    TIMEOUT_CMD="gtimeout"
fi

CFLAGS=(-std=c11 -Wall -Wextra)
if [ "$SANITIZE" = "1" ]; then
    CFLAGS+=(-g -fsanitize=address,undefined)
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
    if ! "$CC" "&#36;{CFLAGS[@]}" -o "$q" "$q.c" -lm 2&gt;"$WARN_FILE"; then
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
        err_tmp=".&#36;{name}.err.tmp"
        ans_tmp=".&#36;{name}.ans.tmp"
        diff_tmp=".&#36;{name}.diff.tmp"

        if [ -n "$TIMEOUT_CMD" ]; then
            "$TIMEOUT_CMD" 5 "./$q" &lt; "$in_file" 2&gt;"$err_tmp" | tr -d '&#92;r' &gt; "$out_tmp"
            rc=&#36;{PIPESTATUS[0]}
        else
            "./$q" &lt; "$in_file" 2&gt;"$err_tmp" | tr -d '&#92;r' &gt; "$out_tmp"
            rc=&#36;{PIPESTATUS[0]}
        fi

        tr -d '&#92;r' &lt; "$ans_file" &gt; "$ans_tmp"

        if [ "$rc" -eq 124 ]; then
            echo "  [TREO] $name (vuot 5 giay - kha nang vong lap vo han / quen chan EOF)"
        elif [ "$rc" -ne 0 ]; then
            echo "  [SAP]  $name (ma thoat $rc - kha nang loi bo nho/ASan)"
            sed 's/^/         /' "$err_tmp"
        elif diff -u "$ans_tmp" "$out_tmp" &gt; "$diff_tmp"; then
            echo "  [DAT]  $name"
            PASS=$((PASS + 1))
        else
            echo "  [SAI]  $name"
            sed 's/^/         /' "$diff_tmp"
        fi

        rm -f "$out_tmp" "$err_tmp" "$ans_tmp" "$diff_tmp"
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
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;
#include &lt;math.h&gt;

static double cleanZero(double x) {
    return (x == 0.0) ? 0.0 : x;
}

int main(void) {
    int deltaTemp;
    long deltaTicks;
    double rawOffset, watts, packCap, baseGain, exponent;

    if (scanf("%d %ld", &amp;deltaTemp, &amp;deltaTicks) != 2) {
        return 0;
    }
    if (scanf("%lf %lf %lf %lf %lf",
              &amp;rawOffset, &amp;watts, &amp;packCap, &amp;baseGain, &amp;exponent) != 5) {
        return 0;
    }

    /* TODO 1: Neu watts &lt;= 0 || packCap &lt;= 0 || baseGain &lt;= 0 -&gt; in "INVALID_INPUT&#92;n" va return 0 */

    /* TODO 2: Tinh gia tri tuyet doi dung ham theo kieu:
       - abs(deltaTemp)   -&gt; int    (stdlib.h)
       - labs(deltaTicks) -&gt; long   (stdlib.h)
       - fabs(rawOffset)  -&gt; double (math.h)
       In: ABS: int=%d long=%ld double=%.2f&#92;n */

    /* TODO 3: Tinh 4 kieu lam tron cua rawOffset (dung cleanZero tranh -0):
       floor, ceil, round, trunc
       In: ROUND(%.2f): floor=%.0f ceil=%.0f round=%.0f trunc=%.0f&#92;n */

    /* TODO 4: Tinh so goi pin can mua: packs = (int)ceil(watts / packCap)
       In: PACKS: %d&#92;n */

    /* TODO 5: Kiem tra mien xac dinh truoc khi goi sqrt(rawOffset):
       - rawOffset &gt;= 0.0 -&gt; in "SQRT: %.4f&#92;n"
       - rawOffset &lt; 0.0  -&gt; in "SQRT: DOMAIN_ERR&#92;n" */

    /* TODO 6: Tinh va in:
       - POW: %.4f&#92;n                (pow(baseGain, exponent) — KHONG dung toan tu ^)
       - LOG: ln=%.4f log2=%.4f&#92;n   (log(watts) va log(watts) / log(2.0))
       - EXP: %.4f&#92;n                (exp(-0.1 * (double)packs)) */

    (void)cleanZero;
    return 0;
}
EOF
cat &gt; q2.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;ctype.h&gt;

int main(void) {
    int c; /* BAT BUOC kieu int de chua duoc EOF (-1) */
    int uppers = 0, lowers = 0, digits = 0, blanks = 0, others = 0;
    int alnums = 0, digitSum = 0;

    printf("NORM: [");
    /* TODO: Doc tung ky tu cho den '&#92;n' hoac EOF bang:
       while ((c = getchar()) != '&#92;n' &amp;&amp; c != EOF)
       Trong vong lap:
       1. Neu isalnum(c) -&gt; tang alnums
       2. Phan loai bang chuoi if / else if (KHONG so sanh == 1):
          - isupper(c): tang uppers, in putchar(tolower(c))
          - islower(c): tang lowers, in putchar(toupper(c))
          - isdigit(c): tang digits, cong (c - '0') vao digitSum, in putchar(c)
          - isblank(c): tang blanks, in putchar('_')
          - else:       tang others (khong in) */
    (void)c;
    putchar(']');
    putchar('&#92;n');

    printf("COUNTS: upper=%d lower=%d digit=%d blank=%d other=%d&#92;n",
           uppers, lowers, digits, blanks, others);
    printf("ALNUM: %d | DIGIT_SUM: %d&#92;n", alnums, digitSum);

    return 0;
}
EOF
cat &gt; q3.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;ctype.h&gt;

void clear(void);
int getInt(int min, int max, int *outVal);
int getDouble(double lower, double upper, double *outVal);
int isLeapYear(int y);
int daysInMonth(int m, int y);
int isValidDate(int d, int m, int y);

int main(void) {
    int room = 0;
    double power = 0.0;
    int d = 0, m = 0, y = 0;
    char tier = '&#92;0';
    char after = '&#92;n';

    if (!getInt(1, 20, &amp;room)) {
        return 0;
    }
    if (!getDouble(0.50, 12.50, &amp;power)) {
        return 0;
    }

    /* TODO 1: Doc dong "dd/mm/yyyy T" bang scanf("%d/%d/%d%*c%c%c", &amp;d, &amp;m, &amp;y, &amp;tier, &amp;after)
       - Neu count == EOF -&gt; in "End of input!&#92;n" va return 0
       - Neu count &lt; 4 || (count == 5 &amp;&amp; after != '&#92;n') -&gt; in "INVALID_BOOKING&#92;n" va return 0
       - Doi tier sang chu hoa bang toupper((unsigned char)tier)
       - Kiem tra isValidDate(d, m, y) va tier thuoc {'H', 'M', 'L'}; sai -&gt; "INVALID_BOOKING&#92;n"
       - Hop le -&gt; in:
         BOOKING OK | Room: %02d | Power: %.2f kW | Date: %02d/%02d/%04d | Tier: %c&#92;n */
    (void)d; (void)m; (void)y; (void)tier; (void)after;

    return 0;
}

void clear(void) {
    /* TODO 2: Don sach bo dem toi '&#92;n' HOAC EOF (KHONG dung fflush(stdin)) */
}

int getInt(int min, int max, int *outVal) {
    /* TODO 3: Dung vong lap + scanf("%d%c", &amp;value, &amp;lastChar):
       - count == EOF -&gt; in "End of input!&#92;n", return 0
       - count == 0   -&gt; in "No input accepted!&#92;n", clear()
       - count == 1 || lastChar != '&#92;n' -&gt; in "Trailing characters!&#92;n", clear() neu count == 2
       - value &lt; min || value &gt; max     -&gt; in "Out of range!&#92;n" (KHONG clear())
       - hop le -&gt; *outVal = value; return 1 */
    (void)min; (void)max; (void)outVal;
    return 0;
}

int getDouble(double lower, double upper, double *outVal) {
    /* TODO 4: Tuong tu getInt nhung dung double va "%lf%c" */
    (void)lower; (void)upper; (void)outVal;
    return 0;
}

int isLeapYear(int y) {
    return (y % 400 == 0) || (y % 4 == 0 &amp;&amp; y % 100 != 0);
}

int daysInMonth(int m, int y) {
    switch (m) {
        case 1: case 3: case 5: case 7: case 8: case 10: case 12:
            return 31;
        case 4: case 6: case 9: case 11:
            return 30;
        case 2:
            return isLeapYear(y) ? 29 : 28;
        default:
            return 0;
    }
}

int isValidDate(int d, int m, int y) {
    if (y &lt; 1 || m &lt; 1 || m &gt; 12) {
        return 0;
    }
    return d &gt;= 1 &amp;&amp; d &lt;= daysInMonth(m, y);
}
EOF
cat &gt; q4.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;math.h&gt;

void printBorder(int len) {
    /* TODO 1: Dung putchar('-') in len dau gach ngang roi putchar('&#92;n') */
    (void)len;
}

int main(void) {
    int n, colW, prec;
    if (scanf("%d %d %d", &amp;n, &amp;colW, &amp;prec) != 3) {
        return 0;
    }
    if (n &lt; 1 || colW &lt; 6 || colW &gt; 18 || prec &lt; 0 || prec &gt; 6) {
        printf("INVALID_CONFIG&#92;n");
        return 0;
    }

    /* TODO 2: In dong tieu de bang va luu gia tri tra ve cua printf vao headerLen:
       int headerLen = printf("| %-6s | %-4s | %5s | %5s | %4s | %*s | %7s |&#92;n",
                              "ID", "CODE", "DEC", "OCT", "HEX", colW, "DELTA", "EFF");
       Goi printBorder(headerLen - 1); */

    /* TODO 3: Lap n dong, moi dong doc: int id, char code, unsigned int raw, double delta, double eff
       bang scanf("%d %c %u %lf %lf", ...) — chu y dau cach truoc %c!
       Cong fabs(delta) vao sumAbs, luu lastCode = code, va in:
       printf("| LF-%03d | %4c | %5u | %5o | %4X | %+*.*f | %6.1f%% |&#92;n", ...); */

    /* TODO 4: In duong ke duoi bang printBorder(headerLen - 1), roi in 2 dong tong ket:
       printf("ROWS: %d | HEADER_CHARS: %d | SUM_ABS: %.2f&#92;n", n, headerLen, sumAbs);
       printf("LAST_CODE: %c | DEC: %d | HEX: %xh&#92;n",
              lastCode, (int)(unsigned char)lastCode, (unsigned int)(unsigned char)lastCode);
       (truyen lastCode cho %c, (int)(unsigned char)lastCode cho %d,
        va (unsigned int)(unsigned char)lastCode cho %x vi %x yeu cau kieu unsigned) */

    return 0;
}
EOF
cat &gt; q5.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;
#include &lt;math.h&gt;

/* Tep q5.c bi hong cua dong doi Minh — chua 6 loi kinh dien Chuong 7!
   Nhiem vu: dung -std=c11 -Wall -Wextra, bash cham.sh q5 va doc ma de tim &amp; sua du 6 loi. */

int main(void) {
    int id, base, exponent;
    double volt = 0.0;
    char mode = '?';

    if (scanf("%d %f %d %d", &amp;id, &amp;volt, &amp;base, &amp;exponent) != 4) {
        return 0;
    }

    if (scanf("%c", &amp;mode) != 1) {
        return 0;
    }

    double absVolt = abs(volt);
    int gain = base ^ exponent;
    toupper((unsigned char)mode);

    printf("NODE #%02d | |V|=%.2f | GAIN=%d | MODE=%c&#92;n",
           id, absVolt, gain, mode);
    return 0;
}
EOF
cat &gt; q6.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

/* LabFlow random range generator &amp; verifier (stdlib.h: srand, rand, RAND_MAX)
   Input:
     Line 1: unsigned int seed, int a, int b, int draws
     Line 2: double lo, double hi
   If a &gt; b || lo &gt;= hi || draws &lt; 1 -&gt; print "INVALID_RANGE&#92;n" and exit.
   Otherwise print 3 lines verifying:
     1) Fixed-seed reproducibility (srand(seed) twice produces identical 3-number draw in [a, b])
     2) Integer range [a, b] over 'draws' calls: a + rand() % (b + 1 - a)
     3) Real range [lo, hi] over 'draws' calls: lo + ((double)rand() / RAND_MAX * (hi - lo)) */

int main(void) {
    unsigned int seed;
    int a, b, draws;
    double lo, hi;

    if (scanf("%u %d %d %d", &amp;seed, &amp;a, &amp;b, &amp;draws) != 4) {
        return 0;
    }
    if (scanf("%lf %lf", &amp;lo, &amp;hi) != 2) {
        return 0;
    }
    if (a &gt; b || lo &gt;= hi || draws &lt; 1) {
        printf("INVALID_RANGE&#92;n");
        return 0;
    }

    /* TODO 1: Kiem tinh lap lai cua cung hat giong (seed):
       - Goi srand(seed), sinh 3 so nguyen trong [a, b] bang cong thuc: a + rand() % (b + 1 - a)
       - Goi lai srand(seed), sinh tiep 3 so nguyen trong [a, b] cung cong thuc do
       - In: printf("SEED_REPEAT: %s&#92;n", (x1 == y1 &amp;&amp; x2 == y2 &amp;&amp; x3 == y3) ? "YES" : "NO"); */

    /* TODO 2: Goi srand(seed) MOT LAN truoc vong lap 'draws' luot sinh so nguyen r trong [a, b]:
       - Kiem moi r deu thoa a &lt;= r &amp;&amp; r &lt;= b (intInRange)
       - Theo doi co cham bien duoi (r == a -&gt; hitMin = 1) va bien tren (r == b -&gt; hitMax = 1)
       - In: printf("INT_RANGE [%d, %d] (%d draws): IN_RANGE=%s | HIT_BOUNDS=%s&#92;n", ...); */

    /* TODO 3: Tiep tuc (KHONG goi srand trong vong lap!) chay 'draws' luot sinh so thuc v trong [lo, hi]
       bang cong thuc: lo + ((double)rand() / RAND_MAX * (hi - lo))
       - Kiem moi v deu thoa lo &lt;= v &amp;&amp; v &lt;= hi (realInRange)
       - Theo doi co it nhat mot gia tri nam han ben trong (v &gt; lo &amp;&amp; v &lt; hi -&gt; hasInterior = 1)
       - In: printf("REAL_RANGE [%.2f, %.2f] (%d draws): IN_RANGE=%s | HAS_INTERIOR=%s&#92;n", ...); */

    return 0;
}
EOF
cat &gt; lib_probe.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;
#include &lt;math.h&gt;
#include &lt;time.h&gt;
#include &lt;ctype.h&gt;

/* Thi nghiem do that: rand/srand, time.h (clock vs difftime), %e/%g, isblank vs isspace */

int main(void) {
    int i;

    printf("[1] RAND_MAX &amp; fixed seed&#92;n");
    printf("  RAND_MAX = %d&#92;n", RAND_MAX);

    int seqA1, seqA2, seqA3, seqB1, seqB2, seqB3;
    srand(42U);
    seqA1 = rand(); seqA2 = rand(); seqA3 = rand();
    srand(42U);
    seqB1 = rand(); seqB2 = rand(); seqB3 = rand();
    printf("  srand(42) run1 = %d, %d, %d&#92;n", seqA1, seqA2, seqA3);
    printf("  srand(42) run2 = %d, %d, %d&#92;n", seqB1, seqB2, seqB3);
    printf("  FIXED_SEED_MATCH = %s&#92;n",
           (seqA1 == seqB1 &amp;&amp; seqA2 == seqB2 &amp;&amp; seqA3 == seqB3) ? "YES" : "NO");

    int firstBad = -1, allSame = 1;
    time_t fixedSec = time(NULL);
    for (i = 0; i &lt; 5; i++) {
        srand((unsigned int)fixedSec);
        int v = rand() % 100;
        if (i == 0) {
            firstBad = v;
        } else if (v != firstBad) {
            allSame = 0;
        }
    }
    printf("  Reseed same-second loop -&gt; value=%d, ALL_EQUAL=%s&#92;n",
           firstBad, allSame ? "YES" : "NO");

    printf("[2] Range stress test (200,000 draws)&#92;n");
    srand((unsigned int)time(NULL));
    int a = 6, b = 100;
    int minInt = b + 1, maxInt = a - 1;
    for (i = 0; i &lt; 200000; i++) {
        int r = a + rand() % (b + 1 - a);
        if (r &lt; minInt) minInt = r;
        if (r &gt; maxInt) maxInt = r;
    }
    printf("  Int [6, 100]: min=%d max=%d -&gt; BOUNDS_HIT=%s&#92;n",
           minInt, maxInt, (minInt == 6 &amp;&amp; maxInt == 100) ? "YES" : "NO");

    double lo = 3.0, hi = 100.0;
    double minD = hi + 1.0, maxD = lo - 1.0;
    for (i = 0; i &lt; 200000; i++) {
        double x = lo + ((double)rand() / RAND_MAX * (hi - lo));
        if (x &lt; minD) minD = x;
        if (x &gt; maxD) maxD = x;
    }
    double brokenD = lo + ((double)(rand() / RAND_MAX) * (hi - lo));
    printf("  Real [3.0, 100.0]: min=%.2f max=%.2f -&gt; RANGE_OK=%s&#92;n",
           minD, maxD, (minD &gt;= lo &amp;&amp; maxD &lt;= hi) ? "YES" : "NO");
    printf("  Broken cast (double)(rand()/RAND_MAX) sample: %.2f&#92;n", brokenD);

    printf("[3] time.h: CLOCKS_PER_SEC, clock() vs difftime()&#92;n");
    printf("  CLOCKS_PER_SEC = %ld&#92;n", (long)CLOCKS_PER_SEC);
    printf("  sizeof(time_t) = %d | sizeof(clock_t) = %d&#92;n",
           (int)sizeof(time_t), (int)sizeof(clock_t));
    printf("  now epoch = %ld&#92;n", (long)time(NULL));

    const long N = 20000000L;
    time_t t1 = time(NULL);
    clock_t c1 = clock();
    double sumMul = 0.0;
    for (long k = 1; k &lt;= N; k++) {
        double d = (double)k * 0.0001;
        sumMul += d * d;
    }
    clock_t c2 = clock();
    time_t t2 = time(NULL);

    clock_t c3 = clock();
    double sumPow = 0.0;
    for (long k = 1; k &lt;= N; k++) {
        double d = (double)k * 0.0001;
        sumPow += pow(d, 2.0);
    }
    clock_t c4 = clock();

    printf("  x*x     (%ld ops): difftime=%.0fs | clock=%.6fs (ticks=%ld, chk=%.2e)&#92;n",
           N, difftime(t2, t1), (double)(c2 - c1) / CLOCKS_PER_SEC, (long)(c2 - c1), sumMul);
    printf("  pow(x,2)(%ld ops): clock=%.6fs (ticks=%ld, chk=%.2e)&#92;n",
           N, (double)(c4 - c3) / CLOCKS_PER_SEC, (long)(c4 - c3), sumPow);

    printf("[4] printf %%f/%%e/%%g &amp; ctype isblank vs isspace&#92;n");
    printf("  1234567.0 -&gt; %%f=%.2f | %%e=%.2e | %%g=%g&#92;n",
           1234567.0, 1234567.0, 1234567.0);
    printf("  isblank(' ')=%d isblank('&#92;&#92;t')=%d isblank('&#92;&#92;n')=%d&#92;n",
           isblank(' ') != 0, isblank('&#92;t') != 0, isblank('&#92;n') != 0);
    printf("  isspace(' ')=%d isspace('&#92;&#92;n')=%d isspace('&#92;&#92;r')=%d&#92;n",
           isspace(' ') != 0, isspace('&#92;n') != 0, isspace('&#92;r') != 0);

    return 0;
}
EOF
cat &gt; tests/q1-1.ans &lt;&lt;'EOF'
ABS: int=12 long=1500000000 double=2.60
ROUND(-2.60): floor=-3 ceil=-2 round=-3 trunc=-2
PACKS: 17
SQRT: DOMAIN_ERR
POW: 1953.1250
LOG: ln=5.0938 log2=7.3487
EXP: 0.1827
EOF
cat &gt; tests/q1-1.in &lt;&lt;'EOF'
-12 -1500000000
-2.6 163.0 10.0 12.5 3.0
EOF
cat &gt; tests/q1-2.ans &lt;&lt;'EOF'
ABS: int=0 long=24 double=16.30
ROUND(16.30): floor=16 ceil=17 round=16 trunc=16
PACKS: 2
SQRT: 4.0373
POW: 1024.0000
LOG: ln=3.6889 log2=5.3219
EXP: 0.8187
EOF
cat &gt; tests/q1-2.in &lt;&lt;'EOF'
0 -24
16.3 40.0 20.0 2.0 10.0
EOF
cat &gt; tests/q1-3.ans &lt;&lt;'EOF'
INVALID_INPUT
EOF
cat &gt; tests/q1-3.in &lt;&lt;'EOF'
5 100
15.7 -5.0 10.0 2.0 3.0
EOF
cat &gt; tests/q2-1.ans &lt;&lt;'EOF'
NORM: [lAB07_rOOMb2_ok]
COUNTS: upper=5 lower=5 digit=3 blank=2 other=4
ALNUM: 13 | DIGIT_SUM: 9
EOF
printf 'Lab-07: Room_B2&#92;tOK!&#92;n' &gt; tests/q2-1.in
cat &gt; tests/q2-2.ans &lt;&lt;'EOF'
NORM: [prf192_3_Az09]
COUNTS: upper=4 lower=1 digit=6 blank=2 other=3
ALNUM: 11 | DIGIT_SUM: 24
EOF
cat &gt; tests/q2-2.in &lt;&lt;'EOF'
PRF192 #3, aZ09?
EOF
cat &gt; tests/q2-3.ans &lt;&lt;'EOF'
NORM: []
COUNTS: upper=0 lower=0 digit=0 blank=0 other=0
ALNUM: 0 | DIGIT_SUM: 0
EOF
printf '&#92;n' &gt; tests/q2-3.in
cat &gt; tests/q3-1.ans &lt;&lt;'EOF'
No input accepted!
Trailing characters!
Out of range!
No input accepted!
Trailing characters!
Out of range!
BOOKING OK | Room: 08 | Power: 7.25 kW | Date: 29/02/2024 | Tier: H
EOF
cat &gt; tests/q3-1.in &lt;&lt;'EOF'
test7
7.5
25
8
abc
3.5x
20.0
7.25
29/02/2024 h
EOF
cat &gt; tests/q3-2.ans &lt;&lt;'EOF'
INVALID_BOOKING
EOF
cat &gt; tests/q3-2.in &lt;&lt;'EOF'
1
0.50
29/02/2023 M
EOF
cat &gt; tests/q3-3.ans &lt;&lt;'EOF'
No input accepted!
End of input!
EOF
cat &gt; tests/q3-3.in &lt;&lt;'EOF'
bad_room
EOF
cat &gt; tests/q4-1.ans &lt;&lt;'EOF'
| ID     | CODE |   DEC |   OCT |  HEX |      DELTA |     EFF |
---------------------------------------------------------------
| LF-007 |    O |   255 |   377 |   FF |      +3.14 |   98.5% |
| LF-012 |    W |    42 |    52 |   2A |     -12.50 |   76.4% |
| LF-105 |    E |  4095 |  7777 |  FFF |      +0.00 |  100.0% |
---------------------------------------------------------------
ROWS: 3 | HEADER_CHARS: 64 | SUM_ABS: 15.64
LAST_CODE: E | DEC: 69 | HEX: 45h
EOF
cat &gt; tests/q4-1.in &lt;&lt;'EOF'
3 10 2
7 O 255 3.14159 98.5
12 W 42 -12.5 76.36
105 E 4095 0.0 100.0
EOF
cat &gt; tests/q4-2.ans &lt;&lt;'EOF'
| ID     | CODE |   DEC |   OCT |  HEX |        DELTA |     EFF |
-----------------------------------------------------------------
| LF-001 |    A |    65 |   101 |   41 |    +4321.988 |   50.0% |
| LF-9999 |    B |   100 |   144 |   64 |       -0.125 |   99.9% |
-----------------------------------------------------------------
ROWS: 2 | HEADER_CHARS: 66 | SUM_ABS: 4322.11
LAST_CODE: B | DEC: 66 | HEX: 42h
EOF
cat &gt; tests/q4-2.in &lt;&lt;'EOF'
2 12 3
1 A 65 4321.9876 50.0
9999 B 100 -0.125 99.94
EOF
cat &gt; tests/q4-3.ans &lt;&lt;'EOF'
INVALID_CONFIG
EOF
cat &gt; tests/q4-3.in &lt;&lt;'EOF'
0 10 2
EOF
cat &gt; tests/q5-1.ans &lt;&lt;'EOF'
NODE #07 | |V|=12.75 | GAIN=8 | MODE=A
EOF
cat &gt; tests/q5-1.in &lt;&lt;'EOF'
7 -12.75 2 3
a
EOF
cat &gt; tests/q5-2.ans &lt;&lt;'EOF'
NODE #15 | |V|=0.50 | GAIN=81 | MODE=Z
EOF
cat &gt; tests/q5-2.in &lt;&lt;'EOF'
15 -0.50 3 4
z
EOF
cat &gt; tests/q5-3.ans &lt;&lt;'EOF'
NODE #03 | |V|=4.25 | GAIN=1 | MODE=M
EOF
cat &gt; tests/q5-3.in &lt;&lt;'EOF'
3 4.25 5 0
M
EOF
cat &gt; tests/q6-1.ans &lt;&lt;'EOF'
SEED_REPEAT: YES
INT_RANGE [1, 6] (2000 draws): IN_RANGE=YES | HIT_BOUNDS=YES
REAL_RANGE [3.00, 10.00] (2000 draws): IN_RANGE=YES | HAS_INTERIOR=YES
EOF
cat &gt; tests/q6-1.in &lt;&lt;'EOF'
42 1 6 2000
3.0 10.0
EOF
cat &gt; tests/q6-2.ans &lt;&lt;'EOF'
SEED_REPEAT: YES
INT_RANGE [-5, 5] (3000 draws): IN_RANGE=YES | HIT_BOUNDS=YES
REAL_RANGE [-2.50, 4.50] (3000 draws): IN_RANGE=YES | HAS_INTERIOR=YES
EOF
cat &gt; tests/q6-2.in &lt;&lt;'EOF'
2026 -5 5 3000
-2.5 4.5
EOF
cat &gt; tests/q6-3.ans &lt;&lt;'EOF'
INVALID_RANGE
EOF
cat &gt; tests/q6-3.in &lt;&lt;'EOF'
7 10 5 1000
1.0 5.0
EOF
chmod +x cham.sh</code></pre>

<div class="callout warn"><p><strong>Người dùng Windows không cài Git Bash (chỉ có Dev-C++ / Notepad):</strong> Tạo thư mục <code>khoi-dau</code> và thư mục con <code>tests</code>, rồi tạo từng tệp <code>q1.c</code>–<code>q6.c</code>, <code>lib_probe.c</code> và các tệp <code>.in</code>/<code>.ans</code> bằng cách dán đúng nội dung nằm giữa <code>&lt;&lt;'EOF'</code> và <code>EOF</code> ở trên. Riêng <code>tests/q2-1.in</code>, hãy gõ <code>Lab-07: Room_B2</code> rồi nhấn đúng 1 phím <strong>Tab</strong> (không phải dấu cách!), gõ tiếp <code>OK!</code> rồi Enter; tệp <code>tests/q2-3.in</code> chỉ gồm 1 dòng trống. Trong Dev-C++, biên dịch từng tệp ở chế độ C11 rồi chạy từ Command Prompt bằng <code>q1.exe &lt; tests&#92;q1-1.in</code> và so từng dòng với tệp <code>.ans</code> tương ứng.</p></div>

<h3>🛠 Các nhiệm vụ</h3>
<p>Làm lần lượt từ Nhiệm vụ 1 tới Nhiệm vụ 6. Xong bài nào chạy ngay <code>bash cham.sh qN</code> để kiểm đủ 3 bộ test rồi mới sang bài tiếp. Giống khuôn đề PE chấm máy, các bài <code>q1</code>–<code>q6</code> <strong>không</strong> in câu nhắc nhập — chỉ in đúng các dòng kết quả theo đặc tả.</p>

<h4>Nhiệm vụ 1 — Bộ tính kỹ thuật tủ điện LabFlow (<code>q1.c</code>: <code>stdlib.h</code> &amp; <code>math.h</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Luyện <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-0a-slides-thu-vien-chuan">Bài 7.0a (slide 5–6, 12–15)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-1-stdlib-time">Bài 7.1</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-2-math-ctype">Bài 7.2</a>: chọn đúng hàm trị tuyệt đối theo kiểu dữ liệu, phân biệt rạch ròi 4 hàm làm tròn trên số âm, chặn miền xác định của <code>sqrt</code>/<code>log</code> để tránh <code>NaN</code>, và dùng <code>pow</code>/<code>log</code>/<code>exp</code>.</p>
<p><strong>Đặc tả:</strong> Đọc 2 dòng từ <code>stdin</code>: dòng 1 gồm <code>int deltaTemp</code> và <code>long deltaTicks</code>; dòng 2 gồm 5 số thực <code>double</code>: <code>rawOffset</code>, <code>watts</code>, <code>packCap</code>, <code>baseGain</code>, <code>exponent</code>.</p>
<ul>
<li>Nếu <code>watts &lt;= 0.0 || packCap &lt;= 0.0 || baseGain &lt;= 0.0</code>, in <code>INVALID_INPUT</code> rồi kết thúc.</li>
<li>Ngược lại tính và in đúng 7 dòng:
  <ol>
    <li><code>ABS: int=%d long=%ld double=%.2f</code> bằng <code>abs(deltaTemp)</code>, <code>labs(deltaTicks)</code> và <code>fabs(rawOffset)</code>.</li>
    <li><code>ROUND(%.2f): floor=%.0f ceil=%.0f round=%.0f trunc=%.0f</code> cho <code>rawOffset</code> (đưa qua hàm <code>cleanZero()</code> có sẵn để tránh in ra <code>-0</code>).</li>
    <li><code>PACKS: %d</code> với <code>packs = (int)ceil(watts / packCap)</code> (số gói pin nguyên tối thiểu cần mua).</li>
    <li><code>SQRT: %.4f</code> nếu <code>rawOffset &gt;= 0.0</code>, ngược lại in <code>SQRT: DOMAIN_ERR</code> (tuyệt đối không gọi <code>sqrt</code> cho số âm!).</li>
    <li><code>POW: %.4f</code> bằng <code>pow(baseGain, exponent)</code>.</li>
    <li><code>LOG: ln=%.4f log2=%.4f</code> bằng <code>log(watts)</code> và công thức đổi cơ số <code>log(watts) / log(2.0)</code>.</li>
    <li><code>EXP: %.4f</code> bằng <code>exp(-0.1 * (double)packs)</code>.</li>
  </ol>
</li>
</ul>
<p><strong>Dữ liệu vào mẫu (<code>tests/q1-1.in</code>):</strong></p>
<pre><code class="language-text">-12 -1500000000
-2.6 163.0 10.0 12.5 3.0</code></pre>
<p><strong>Output mong đợi (chép từ lần chạy thật của lời giải trên <code>tests/q1-1.in</code>):</strong></p>
<div class="out">ABS: int=12 long=1500000000 double=2.60
ROUND(-2.60): floor=-3 ceil=-2 round=-3 trunc=-2
PACKS: 17
SQRT: DOMAIN_ERR
POW: 1953.1250
LOG: ln=5.0938 log2=7.3487
EXP: 0.1827</div>
<p><strong>Dữ liệu vào (<code>tests/q1-2.in</code>) &amp; output mong đợi:</strong></p>
<pre><code class="language-text">0 -24
16.3 40.0 20.0 2.0 10.0</code></pre>
<div class="out">ABS: int=0 long=24 double=16.30
ROUND(16.30): floor=16 ceil=17 round=16 trunc=16
PACKS: 2
SQRT: 4.0373
POW: 1024.0000
LOG: ln=3.6889 log2=5.3219
EXP: 0.8187</div>
<p><strong>Dữ liệu vào (<code>tests/q1-3.in</code>) &amp; output mong đợi:</strong></p>
<pre><code class="language-text">5 100
15.7 -5.0 10.0 2.0 3.0</code></pre>
<div class="out">INVALID_INPUT</div>
<p><strong>Lệnh biên dịch &amp; chấm:</strong></p>
<pre><code class="language-bash">bash cham.sh q1</code></pre>
<p><strong>Đạt khi:</strong> <code>q1.c</code> biên dịch sạch với <code>-std=c11 -Wall -Wextra -lm</code> và <code>bash cham.sh q1</code> đạt <code>3/3</code> test (bao gồm 4 hàm làm tròn số âm <code>-2.6</code>, nhánh <code>SQRT: DOMAIN_ERR</code> và nhánh <code>INVALID_INPUT</code>).</p>

<h4>Nhiệm vụ 2 — Bộ lọc luồng quẹt thẻ từng ký tự (<code>q2.c</code>: <code>getchar</code>, <code>putchar</code> &amp; <code>ctype.h</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Luyện <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-0a-slides-thu-vien-chuan">Bài 7.0a (slide 19–29)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-0b-slides-nhap-lieu-kiem-tra">Bài 7.0b (slide 35, 40)</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-0c-slides-xuat-dinh-dang">Bài 7.0c (slide 57)</a>: xử lý dòng chữ trực tiếp trên luồng mà chưa cần mảng (Chương 8–9), tránh bẫy ưu tiên toán tử <code>c = getchar() != '&#92;n'</code>, dùng chuẩn <code>isblank</code>/<code>isalnum</code> và xuất từng ký tự bằng <code>putchar</code>.</p>
<p><strong>Đặc tả:</strong> Đọc một dòng từ <code>stdin</code> tới <code>'&#92;n'</code> hoặc <code>EOF</code> bằng <code>while ((c = getchar()) != '&#92;n' &amp;&amp; c != EOF)</code> (biến <code>c</code> BẮT BUỘC kiểu <code>int</code>). In <code>NORM: [</code> trước vòng lặp và <code>]&#92;n</code> sau vòng lặp. Với mỗi ký tự <code>c</code>:</p>
<ul>
<li>Nếu <code>isalnum(c)</code> khác 0 thì tăng <code>alnums</code> (nhớ: dấu gạch dưới <code>'_'</code> KHÔNG phải alphanumeric!).</li>
<li>Phân loại bằng một chuỗi <code>if / else if / else</code> loại trừ lẫn nhau (tuyệt đối không viết <code>== 1</code>!):
  <ul>
    <li><code>isupper(c)</code>: tăng <code>uppers</code>, xuất <code>putchar(tolower(c))</code>.</li>
    <li><code>islower(c)</code>: tăng <code>lowers</code>, xuất <code>putchar(toupper(c))</code>.</li>
    <li><code>isdigit(c)</code>: tăng <code>digits</code>, cộng <code>(c - '0')</code> vào <code>digitSum</code>, xuất <code>putchar(c)</code>.</li>
    <li><code>isblank(c)</code>: tăng <code>blanks</code> (bắt cả dấu cách <code>' '</code> và tab <code>'&#92;t'</code>), xuất <code>putchar('_')</code>.</li>
    <li><code>else</code>: tăng <code>others</code> và không in ra.</li>
  </ul>
</li>
<li>Sau khi đóng ngoặc vuông, in hai dòng tổng kết: <code>COUNTS: upper=%d lower=%d digit=%d blank=%d other=%d</code> và <code>ALNUM: %d | DIGIT_SUM: %d</code>.</li>
</ul>
<p><strong>Dữ liệu vào mẫu (<code>tests/q2-1.in</code> — ký hiệu <code>&lt;TAB&gt;</code> là đúng 1 phím Tab <code>'&#92;t'</code>):</strong></p>
<pre><code class="language-text">Lab-07: Room_B2&lt;TAB&gt;OK!</code></pre>
<p><strong>Output mong đợi (chạy thật trên <code>tests/q2-1.in</code>):</strong></p>
<div class="out">NORM: [lAB07_rOOMb2_ok]
COUNTS: upper=5 lower=5 digit=3 blank=2 other=4
ALNUM: 13 | DIGIT_SUM: 9</div>
<p><strong>Dữ liệu vào (<code>tests/q2-2.in</code>) &amp; output mong đợi:</strong></p>
<pre><code class="language-text">PRF192 #3, aZ09?</code></pre>
<div class="out">NORM: [prf192_3_Az09]
COUNTS: upper=4 lower=1 digit=6 blank=2 other=3
ALNUM: 11 | DIGIT_SUM: 24</div>
<p><strong>Output mong đợi với dòng trống (<code>tests/q2-3.in</code>):</strong></p>
<div class="out">NORM: []
COUNTS: upper=0 lower=0 digit=0 blank=0 other=0
ALNUM: 0 | DIGIT_SUM: 0</div>
<p><strong>Lệnh biên dịch &amp; chấm:</strong></p>
<pre><code class="language-bash">bash cham.sh q2</code></pre>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q2</code> đạt <code>3/3</code> test, kể cả chuẩn hoá ký tự Tab ở <code>q2-1</code> và trường hợp biên dòng trống ở <code>q2-3</code>.</p>

<h4>Nhiệm vụ 3 — Bộ nhập liệu đặt phòng chống phá cho LabFlow (<code>q3.c</code>: <code>clear()</code>, <code>getInt</code>, <code>getDouble</code>, dấu tách &amp; <code>%*c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Luyện trọng tâm của <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-0b-slides-nhap-lieu-kiem-tra">Bài 7.0b (slide 36–53)</a>: dọn bộ đệm khả chuyển bằng <code>clear()</code>, đọc giá trị trả về của <code>scanf</code>, bắt ký tự thừa phía sau (như <code>7.5</code> cho <code>int</code> hay <code>3.5x</code> cho <code>double</code>), vá lỗ hổng lặp vô hạn khi gặp <code>EOF</code> của slide 52, và kết hợp dấu tách tự đặt (<code>/</code>) với <code>%*c</code>.</p>
<p><strong>Đặc tả:</strong> Hoàn thiện <code>clear()</code>, <code>getInt(int min, int max, int *outVal)</code>, <code>getDouble(double lower, double upper, double *outVal)</code> và phần đọc dòng ngày/mức ưu tiên trong <code>main()</code>:</p>
<ol>
<li><code>clear(void)</code>: dọn sạch tới hết dòng hoặc hết luồng bằng <code>int ch; while ((ch = getchar()) != '&#92;n' &amp;&amp; ch != EOF) {}</code>. Cấm dùng <code>fflush(stdin)</code>.</li>
<li><code>getInt(1, 20, &amp;room)</code> và <code>getDouble(0.50, 12.50, &amp;power)</code>: lặp với <code>count = scanf("%d%c", &amp;value, &amp;lastChar)</code> (và <code>"%lf%c"</code> cho <code>double</code>). Kiểm đúng thứ tự ưu tiên sau:
  <ul>
    <li><code>count == EOF</code> → in <code>End of input!</code> rồi <code>return 0</code> (chặn lặp vô hạn!).</li>
    <li><code>count == 0</code> → in <code>No input accepted!</code> rồi gọi <code>clear()</code>.</li>
    <li><code>count == 1 || lastChar != '&#92;n'</code> → in <code>Trailing characters!</code> và gọi <code>clear()</code> nếu <code>count == 2</code>.</li>
    <li><code>value &lt; min || value &gt; max</code> → in <code>Out of range!</code> (<strong>KHÔNG</strong> gọi <code>clear()</code> vì <code>'&#92;n'</code> đã bị tiêu thụ hết!).</li>
    <li>Hợp lệ → ghi <code>*outVal = value;</code> rồi <code>return 1</code>.</li>
  </ul>
</li>
<li>Dòng sau khi đã có phòng &amp; công suất hợp lệ: đọc <code>dd/mm/yyyy T</code> bằng <code>count = scanf("%d/%d/%d%*c%c%c", &amp;d, &amp;m, &amp;y, &amp;tier, &amp;after)</code>. Chú ý <code>%*c</code> nuốt 1 dấu cách ngăn giữa ngày và hạng mà KHÔNG cộng vào <code>count</code> (nên dòng hợp lệ trả <code>5</code> với <code>after == '&#92;n'</code>, hoặc <code>4</code> nếu gặp EOF ngay sau chữ cái hạng). Nếu <code>count == EOF</code> → in <code>End of input!</code>. Nếu <code>count &lt; 4 || (count == 5 &amp;&amp; after != '&#92;n')</code>, hoặc <code>!isValidDate(d, m, y)</code>, hoặc <code>toupper((unsigned char)tier)</code> không thuộc <code>'H'</code>, <code>'M'</code>, <code>'L'</code> → in <code>INVALID_BOOKING</code>. Ngược lại in:<br><code>BOOKING OK | Room: %02d | Power: %.2f kW | Date: %02d/%02d/%04d | Tier: %c</code></li>
</ol>
<p><strong>Dữ liệu vào mẫu (<code>tests/q3-1.in</code> — đủ 6 kiểu gõ nhầm + ngày năm nhuận):</strong></p>
<pre><code class="language-text">test7
7.5
25
8
abc
3.5x
20.0
7.25
29/02/2024 h</code></pre>
<p><strong>Output mong đợi (chạy thật trên <code>tests/q3-1.in</code>):</strong></p>
<div class="out">No input accepted!
Trailing characters!
Out of range!
No input accepted!
Trailing characters!
Out of range!
BOOKING OK | Room: 08 | Power: 7.25 kW | Date: 29/02/2024 | Tier: H</div>
<p><strong>Dữ liệu vào (<code>tests/q3-2.in</code> — giá trị biên + ngày 29/02/2023 không nhuận) &amp; output mong đợi:</strong></p>
<pre><code class="language-text">1
0.50
29/02/2023 M</code></pre>
<div class="out">INVALID_BOOKING</div>
<p><strong>Dữ liệu vào (<code>tests/q3-3.in</code> — hết dữ liệu EOF ngay sau dòng sai) &amp; output mong đợi:</strong></p>
<pre><code class="language-text">bad_room</code></pre>
<div class="out">No input accepted!
End of input!</div>
<p><strong>Lệnh biên dịch &amp; chấm:</strong></p>
<pre><code class="language-bash">bash cham.sh q3</code></pre>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q3</code> đạt <code>3/3</code> test nhanh gọn không bị treo (chứng minh chốt chặn <code>EOF</code> ở <code>q3-3</code> chạy đúng). <em>Lưu ý cho macOS:</em> <code>cham.sh</code> chỉ báo <code>[TREO]</code> sau 5 giây khi máy có sẵn lệnh <code>timeout</code> (Linux / Git Bash) hoặc <code>gtimeout</code> (macOS cài Homebrew <code>coreutils</code>). macOS mặc định không có <code>timeout</code>, nên nếu quên chặn <code>EOF</code> thì <code>cham.sh</code> sẽ đứng treo vô hạn thay vì in <code>[TREO]</code> — nếu sau vài giây chưa thấy kết quả, hãy bấm <strong>Ctrl+C</strong>, đó chính là lỗi quên chặn <code>EOF</code>! Bạn có thể cài thêm <code>brew install coreutils</code> (<code>cham.sh</code> tự nhận <code>gtimeout</code>; khi chạy tay trên terminal cũng có thể đặt <code>alias timeout=gtimeout</code>).</p>

<h4>Nhiệm vụ 4 — Bảng giám sát đa cơ số (<code>q4.c</code>) + thí nghiệm đo thật <code>rand</code> &amp; <code>clock</code> (<code>lib_probe.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Phần 4A luyện <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-0c-slides-xuat-dinh-dang">Bài 7.0c (slide 56–64)</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-2-math-ctype">Bài 7.2</a> (cờ <code>printf</code>, độ rộng tối thiểu, độ rộng/chính xác động <code>*</code>, hệ <code>%o</code>/<code>%X</code>, dấu <code>%%</code>, <code>putchar</code> và giá trị trả về của <code>printf</code>). Phần 4B luyện <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-0a-slides-thu-vien-chuan">Bài 7.0a (slide 7–11, 16–18, 22, 26)</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-1-stdlib-time">Bài 7.1</a> bằng cách chạy đo thật <code>rand()</code>/<code>srand()</code> và <code>clock()</code> vs. <code>difftime()</code> ngay trên máy bạn.</p>
<p><strong>Phần 4A — Đặc tả <code>q4.c</code>:</strong> Đọc dòng 1: <code>int n, colW, prec</code>. Nếu <code>n &lt; 1 || colW &lt; 6 || colW &gt; 18 || prec &lt; 0 || prec &gt; 6</code>, in <code>INVALID_CONFIG</code> rồi kết thúc. Ngược lại:</p>
<ul>
<li>In dòng tiêu đề và giữ lại giá trị trả về của <code>printf</code> vào <code>headerLen</code>:<br><code>int headerLen = printf("| %-6s | %-4s | %5s | %5s | %4s | %*s | %7s |&#92;n", "ID", "CODE", "DEC", "OCT", "HEX", colW, "DELTA", "EFF");</code></li>
<li>Gọi <code>printBorder(headerLen - 1)</code> (trừ <code>1</code> cho ký tự <code>'&#92;n'</code>), tự cài bằng vòng lặp <code>putchar('-')</code> rồi <code>putchar('&#92;n')</code>.</li>
<li>Lặp <code>n</code> dòng, mỗi dòng đọc <code>int id, char code, unsigned int raw, double delta, double eff</code> bằng <code>scanf("%d %c %u %lf %lf", ...)</code> (chú ý dấu cách trước <code>%c</code>!). Cộng <code>fabs(delta)</code> vào <code>sumAbs</code>, lưu <code>lastCode = code</code>, rồi in:<br><code>printf("| LF-%03d | %4c | %5u | %5o | %4X | %+*.*f | %6.1f%% |&#92;n", id, code, raw, raw, raw, colW, prec, delta, eff);</code></li>
<li>In đường kẻ dưới <code>printBorder(headerLen - 1)</code>, rồi in hai dòng tổng kết:<br><code>ROWS: %d | HEADER_CHARS: %d | SUM_ABS: %.2f</code><br><code>LAST_CODE: %c | DEC: %d | HEX: %xh</code> — truyền <code>lastCode</code> cho <code>%c</code>, <code>(int)(unsigned char)lastCode</code> cho <code>%d</code>, và <code>(unsigned int)(unsigned char)lastCode</code> cho <code>%x</code> (vì <code>%x</code> yêu cầu kiểu <code>unsigned int</code>, còn ép qua <code>unsigned char</code> trước giúp tránh mở rộng bit dấu trên máy có <code>char</code> mang dấu).</li>
</ul>
<p><strong>Dữ liệu vào mẫu (<code>tests/q4-1.in</code>) &amp; output mong đợi:</strong></p>
<pre><code class="language-text">3 10 2
7 O 255 3.14159 98.5
12 W 42 -12.5 76.36
105 E 4095 0.0 100.0</code></pre>
<div class="out">| ID     | CODE |   DEC |   OCT |  HEX |      DELTA |     EFF |
---------------------------------------------------------------
| LF-007 |    O |   255 |   377 |   FF |      +3.14 |   98.5% |
| LF-012 |    W |    42 |    52 |   2A |     -12.50 |   76.4% |
| LF-105 |    E |  4095 |  7777 |  FFF |      +0.00 |  100.0% |
---------------------------------------------------------------
ROWS: 3 | HEADER_CHARS: 64 | SUM_ABS: 15.64
LAST_CODE: E | DEC: 69 | HEX: 45h</div>
<p><strong>Dữ liệu vào (<code>tests/q4-2.in</code> — để ý <code>LF-9999</code> tự nở rộng chứ không bị cắt khi vượt độ rộng 3!) &amp; output mong đợi:</strong></p>
<pre><code class="language-text">2 12 3
1 A 65 4321.9876 50.0
9999 B 100 -0.125 99.94</code></pre>
<div class="out">| ID     | CODE |   DEC |   OCT |  HEX |        DELTA |     EFF |
-----------------------------------------------------------------
| LF-001 |    A |    65 |   101 |   41 |    +4321.988 |   50.0% |
| LF-9999 |    B |   100 |   144 |   64 |       -0.125 |   99.9% |
-----------------------------------------------------------------
ROWS: 2 | HEADER_CHARS: 66 | SUM_ABS: 4322.11
LAST_CODE: B | DEC: 66 | HEX: 42h</div>
<p><strong>Phần 4B — Biên dịch và chạy <code>lib_probe.c</code> (dùng <code>-O0</code> để trình biên dịch không tối ưu hoá xoá mất vòng lặp đo):</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -O0 -o lib_probe lib_probe.c -lm &amp;&amp; ./lib_probe</code></pre>
<p><strong>Output đo thật trên máy soạn (macOS arm64, Apple clang 21.0.0 — các con số <code>RAND_MAX</code>, dãy <code>rand()</code>, <code>CLOCKS_PER_SEC</code>, <code>now epoch</code> và số giây CPU trên máy bạn sẽ khác!):</strong></p>
<div class="out">[1] RAND_MAX &amp; fixed seed
  RAND_MAX = 2147483647
  srand(42) run1 = 705894, 1126542223, 1579310009
  srand(42) run2 = 705894, 1126542223, 1579310009
  FIXED_SEED_MATCH = YES
  Reseed same-second loop -&gt; value=11, ALL_EQUAL=YES
[2] Range stress test (200,000 draws)
  Int [6, 100]: min=6 max=100 -&gt; BOUNDS_HIT=YES
  Real [3.0, 100.0]: min=3.00 max=100.00 -&gt; RANGE_OK=YES
  Broken cast (double)(rand()/RAND_MAX) sample: 3.00
[3] time.h: CLOCKS_PER_SEC, clock() vs difftime()
  CLOCKS_PER_SEC = 1000000
  sizeof(time_t) = 8 | sizeof(clock_t) = 8
  now epoch = 1796591133
  x*x     (20000000 ops): difftime=0s | clock=0.071908s (ticks=71908, chk=2.67e+13)
  pow(x,2)(20000000 ops): clock=0.198417s (ticks=198417, chk=2.67e+13)
[4] printf %f/%e/%g &amp; ctype isblank vs isspace
  1234567.0 -&gt; %f=1234567.00 | %e=1.23e+06 | %g=1.23457e+06
  isblank(' ')=1 isblank('&#92;t')=1 isblank('&#92;n')=0
  isspace(' ')=1 isspace('&#92;n')=1 isspace('&#92;r')=1</div>
<p>Nhìn kỹ mục <code>[3]</code> ở trên: trên máy soạn, 20 triệu phép tính <code>x * x</code> mất <code>0.071908s</code> trong khi <code>pow(x, 2.0)</code> mất <code>0.198417s</code> (chậm hơn gần 2,8 lần), đồng thời <code>difftime</code> báo tròn <code>0s</code> vì chỉ đếm theo giây nguyên còn <code>clock()</code> đo mịn tới từng micro-giây! Nhìn thêm mục <code>[2]</code>: phép ép kiểu sai <code>(double)(rand() / RAND_MAX)</code> sập thẳng về <code>3.00</code> do phép chia nguyên đã diễn ra bên trong ngoặc.</p>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q4</code> đạt <code>3/3</code> test, VÀ chạy <code>./lib_probe</code> in ra <code>FIXED_SEED_MATCH = YES</code>, <code>ALL_EQUAL=YES</code>, <code>BOUNDS_HIT=YES</code>, <code>RANGE_OK=YES</code>, <code>CLOCKS_PER_SEC &gt; 0</code>, <code>isblank('&#92;n')=0</code> và <code>isspace('&#92;n')=1</code>. (Vì <code>lib_probe.c</code> được viết sẵn để đo các giá trị phụ thuộc máy, bạn sẽ tự tay cài đặt và chấm máy công thức <code>srand</code>/<code>rand</code> trong khoảng ở <strong>Nhiệm vụ 6 — <code>q6.c</code></strong> bên dưới.)</p>

<h4>Nhiệm vụ 5 — Bắt lỗi &amp; cứu mã đồng đội: 6 lỗi kinh điển Chương 7 trong <code>q5.c</code> (2 đợt chẩn đoán)</h4>
<p><strong>Vì sao làm bước này:</strong> Khi đi làm và khi thi PE, săn lỗi thư viện và lỗi bộ đệm trong mã có sẵn khó hơn viết mới rất nhiều. Đồng đội Minh viết <code>q5.c</code> để đọc dòng 1 (<code>id volt base exponent</code>) và dòng 2 (1 chữ cái <code>mode</code>), rồi in <code>NODE #%02d | |V|=%.2f | GAIN=%d | MODE=%c</code> trong đó <code>|V|</code> là trị tuyệt đối số thực, <code>GAIN</code> là luỹ thừa <code>base</code> mũ <code>exponent</code> (<code>pow(base, exponent)</code>) và <code>MODE</code> luôn viết hoa. Minh nhắn: <em>"Em thử trên máy cũ thấy chạy mà số ra kỳ lắm, chữ mode thì biến đâu mất!"</em></p>
<p><strong>Đợt 1 — Biên dịch <code>q5.c</code> hỏng với cờ cảnh báo nghiêm ngặt trước (đừng sửa mò):</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q5 q5.c -lm</code></pre>
<p><strong>Output biên dịch Đợt 1 chạy thật trên máy soạn (Apple clang 21.0.0 — trên GCC/MinGW câu chữ sẽ khác và có thể không hiện đủ mọi cảnh báo này, nên luôn đọc mã kiểm thêm):</strong></p>
<div class="out">q5.c:13:35: warning: format specifies type 'float *' but the argument has type 'double *' [-Wformat]
   13 |     if (scanf("%d %f %d %d", &amp;id, &amp;volt, &amp;base, &amp;exponent) != 4) {
      |                   ~~              ^~~~~
      |                   %lf
q5.c:21:22: warning: using integer absolute value function 'abs' when argument is of floating point type [-Wabsolute-value]
   21 |     double absVolt = abs(volt);
      |                      ^
q5.c:21:22: note: use function 'fabs' instead
   21 |     double absVolt = abs(volt);
      |                      ^~~
      |                      fabs
q5.c:23:5: error: call to undeclared library function 'toupper' with type 'int (int)'; ISO C99 and later do not support implicit function declarations [-Wimplicit-function-declaration]
   23 |     toupper((unsigned char)mode);
      |     ^
q5.c:23:5: note: include the header &lt;ctype.h&gt; or explicitly provide a declaration for 'toupper'
q5.c:23:5: warning: ignoring return value of function declared with pure attribute [-Wunused-value]
   23 |     toupper((unsigned char)mode);
      |     ^~~~~~~ ~~~~~~~~~~~~~~~~~~~
3 warnings and 1 error generated.</div>
<p>Sửa sạch toàn bộ lỗi và cảnh báo của Đợt 1 (4 lỗi lộ ngay trên log ở trên — hoặc ít hơn nếu dùng GCC, nên tự kiểm đủ header, đặc tả <code>scanf</code>, <code>abs</code> vs. <code>fabs</code> và phép gán lại kết quả <code>toupper</code>!). Sau đó biên dịch lại cho tới khi <strong>0 lỗi, 0 cảnh báo</strong>.</p>
<p><strong>Đợt 2 — "Biên dịch xanh KHÔNG có nghĩa là chạy đúng!" Chạy máy chấm:</strong></p>
<pre><code class="language-bash">bash cham.sh q5</code></pre>
<p><strong>Output máy chấm Đợt 2 chạy thật sau khi mới sửa 4 lỗi biên dịch Đợt 1 (0 cảnh báo nhưng vẫn trượt 0/3 test! Lưu ý: trên máy bạn, dấu thời gian ở các dòng tiêu đề <code>---</code>/<code>+++</code> — nơi <code>.q5-1.ans.tmp</code> là bản sao đã bỏ <code>&#92;r</code> của <code>tests/q5-1.ans</code> và <code>.q5-1.out.tmp</code> là kết quả chương trình bạn in ra — sẽ khác; phần cần nhìn là các dòng bắt đầu bằng <code>-</code> mong đợi và <code>+</code> thực tế):</strong></p>
<div class="out">=== q5 (q5.c) ===
  [SAI]  q5-1
         --- .q5-1.ans.tmp	2026-12-07 04:19:33
         +++ .q5-1.out.tmp	2026-12-07 04:19:33
         @@ -1 +1,2 @@
         -NODE #07 | |V|=12.75 | GAIN=8 | MODE=A
         +NODE #07 | |V|=12.75 | GAIN=1 | MODE=
         +
  [SAI]  q5-2
         --- .q5-2.ans.tmp	2026-12-07 04:19:33
         +++ .q5-2.out.tmp	2026-12-07 04:19:33
         @@ -1 +1,2 @@
         -NODE #15 | |V|=0.50 | GAIN=81 | MODE=Z
         +NODE #15 | |V|=0.50 | GAIN=7 | MODE=
         +
  [SAI]  q5-3
         --- .q5-3.ans.tmp	2026-12-07 04:19:33
         +++ .q5-3.out.tmp	2026-12-07 04:19:33
         @@ -1 +1,2 @@
         -NODE #03 | |V|=4.25 | GAIN=1 | MODE=M
         +NODE #03 | |V|=4.25 | GAIN=5 | MODE=
         +
----------------------------------------
KET QUA: 0/3 test DAT</div>
<p>Nhìn vào bảng <code>diff -u</code> kia: <code>GAIN</code> ra <code>1</code> thay vì <code>8</code> (với <code>2</code> và <code>3</code>), ra <code>7</code> thay vì <code>81</code> (với <code>3</code> và <code>4</code>), còn <code>MODE=</code> bị rớt xuống một dòng trống thay vì in chữ <code>A</code>! Hai lỗi thầm lặng không cảnh báo nào bắt được đã lộ nguyên hình: (1) <code>scanf("%c", &amp;mode)</code> nuốt luôn ký tự <code>'&#92;n'</code> thừa từ dòng 1, và (2) <code>base ^ exponent</code> là phép XOR theo bit chứ không phải luỹ thừa! Hãy sửa gọn cả hai (dùng <code>" %c"</code> hoặc <code>clear()</code> — cấm <code>fflush(stdin)</code> — và <code>(int)round(pow((double)base, (double)exponent))</code>).</p>
<p><strong>Dữ liệu vào mẫu (<code>tests/q5-1.in</code>) &amp; output mong đợi sau khi sửa đủ 6 lỗi:</strong></p>
<pre><code class="language-text">7 -12.75 2 3
a</code></pre>
<div class="out">NODE #07 | |V|=12.75 | GAIN=8 | MODE=A</div>
<p><strong>Đạt khi:</strong> <code>q5.c</code> biên dịch <strong>0 lỗi, 0 cảnh báo</strong> với <code>-std=c11 -Wall -Wextra -lm</code>, sửa sạch cả 6 lỗi, và chạy <code>bash cham.sh q5</code> đạt <code>3/3</code> test.</p>

<h4>Nhiệm vụ 6 — Bộ sinh &amp; kiểm chuẩn số ngẫu nhiên LabFlow (<code>q6.c</code>: <code>srand</code>, <code>rand</code>, khoảng <code>[a, b]</code> &amp; <code>[lo, hi]</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Luyện trực tiếp kỹ năng cốt lõi của <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-1-stdlib-time">Bài 7.1</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-0a-slides-thu-vien-chuan">Bài 7.0a (slide 7–11)</a> bằng cách để <em>chính bạn</em> tự viết mã <code>srand</code> + <code>rand</code> sinh số trong khoảng rồi chấm tự động bằng <code>cham.sh</code>. Vì dãy số thô của <code>rand()</code> khác nhau giữa macOS (Apple libc), Linux (glibc) và Windows (MinGW/MSVCRT), <code>q6.c</code> in ra các cờ bất biến không phụ thuộc hệ điều hành (<code>SEED_REPEAT</code>, <code>IN_RANGE</code>, <code>HIT_BOUNDS</code>, <code>HAS_INTERIOR</code>) nhưng vẫn bắt trúng ngay mọi lỗi kinh điển: quên <code>srand</code>, thiếu <code>+ 1</code> trong <code>b + 1 - a</code> (không bao giờ chạm <code>b</code> ⇒ <code>HIT_BOUNDS=NO</code>), hoặc viết <code>(double)(rand() / RAND_MAX)</code> (chia nguyên làm mọi số sập về hai đầu mút ⇒ <code>HAS_INTERIOR=NO</code>).</p>
<p><strong>Đặc tả:</strong> Đọc 2 dòng từ <code>stdin</code>: dòng 1 gồm <code>unsigned int seed</code>, <code>int a</code>, <code>int b</code>, <code>int draws</code>; dòng 2 gồm <code>double lo</code>, <code>double hi</code>.</p>
<ul>
<li>Nếu <code>a &gt; b || lo &gt;= hi || draws &lt; 1</code>, in <code>INVALID_RANGE</code> rồi kết thúc.</li>
<li>Ngược lại in đúng 3 dòng:
  <ol>
    <li><strong>Tính lặp lại cùng hạt giống:</strong> Gọi <code>srand(seed)</code> và sinh 3 số nguyên trong <code>[a, b]</code> bằng công thức <code>a + rand() % (b + 1 - a)</code>. Gọi lại <code>srand(seed)</code> lần thứ hai và sinh tiếp 3 số theo đúng công thức đó. In <code>SEED_REPEAT: YES</code> nếu cả 3 cặp trùng nhau (ngược lại <code>NO</code>).</li>
    <li><strong>Khoảng nguyên đóng <code>[a, b]</code>:</strong> Gọi <code>srand(seed)</code> <em>một lần</em> trước vòng lặp <code>draws</code> lượt sinh <code>r = a + rand() % (b + 1 - a)</code>. Kiểm mọi lượt đều thoả <code>a &lt;= r &amp;&amp; r &lt;= b</code> (<code>IN_RANGE</code>) và kiểm đã chạm đủ cả biên dưới <code>a</code> lẫn biên trên <code>b</code> ít nhất một lần (<code>HIT_BOUNDS</code>). In:<br><code>INT_RANGE [%d, %d] (%d draws): IN_RANGE=%s | HIT_BOUNDS=%s</code></li>
    <li><strong>Khoảng thực <code>[lo, hi]</code>:</strong> Tiếp tục (tuyệt đối không gọi lại <code>srand</code> trong vòng lặp!) chạy <code>draws</code> lượt sinh <code>v = lo + ((double)rand() / RAND_MAX * (hi - lo))</code>. Kiểm mọi lượt thoả <code>lo &lt;= v &amp;&amp; v &lt;= hi</code> (<code>IN_RANGE</code>) và có ít nhất một giá trị nằm hẳn bên trong <code>lo &lt; v &amp;&amp; v &lt; hi</code> (<code>HAS_INTERIOR</code>). In:<br><code>REAL_RANGE [%.2f, %.2f] (%d draws): IN_RANGE=%s | HAS_INTERIOR=%s</code></li>
  </ol>
</li>
</ul>
<p><strong>Dữ liệu vào mẫu (<code>tests/q6-1.in</code>) &amp; output mong đợi:</strong></p>
<pre><code class="language-text">42 1 6 2000
3.0 10.0</code></pre>
<div class="out">SEED_REPEAT: YES
INT_RANGE [1, 6] (2000 draws): IN_RANGE=YES | HIT_BOUNDS=YES
REAL_RANGE [3.00, 10.00] (2000 draws): IN_RANGE=YES | HAS_INTERIOR=YES</div>
<p><strong>Dữ liệu vào (<code>tests/q6-2.in</code> — khoảng âm sang dương) &amp; output mong đợi:</strong></p>
<pre><code class="language-text">2026 -5 5 3000
-2.5 4.5</code></pre>
<div class="out">SEED_REPEAT: YES
INT_RANGE [-5, 5] (3000 draws): IN_RANGE=YES | HIT_BOUNDS=YES
REAL_RANGE [-2.50, 4.50] (3000 draws): IN_RANGE=YES | HAS_INTERIOR=YES</div>
<p><strong>Dữ liệu vào (<code>tests/q6-3.in</code> — khoảng sai) &amp; output mong đợi:</strong></p>
<pre><code class="language-text">7 10 5 1000
1.0 5.0</code></pre>
<div class="out">INVALID_RANGE</div>
<p><strong>Lệnh biên dịch &amp; chấm:</strong></p>
<pre><code class="language-bash">bash cham.sh q6 &amp;&amp; bash cham.sh</code></pre>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q6</code> đạt <code>3/3</code> test với 0 cảnh báo, và chạy <code>bash cham.sh</code> toàn lab in ra <code>KET QUA: 18/18 test DAT</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dùng <code>fflush(stdin)</code> để dọn bộ đệm nhập.</strong> Hàm này chạy được trên Dev-C++/MSVC ở Windows nhờ phần mở rộng riêng của Microsoft nên nhiều bạn tưởng là chuẩn C. Theo chuẩn ISO C11, gọi <code>fflush</code> trên luồng nhập là <strong>hành vi không xác định (UB)</strong> — trên macOS và Linux nó không làm gì cả, ký tự <code>'&#92;n'</code> vẫn nằm nguyên trong bộ đệm và làm rớt test trên máy chấm. Luôn dùng vòng lặp <code>clear()</code> với <code>getchar()</code> có chặn <code>!= EOF</code>, hoặc dùng <code>" %c"</code> khi cần bỏ qua khoảng trắng trước <code>%c</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bê nguyên <code>%f</code> từ <code>printf</code> sang <code>scanf</code> cho biến <code>double</code> (hoặc nhầm <code>abs</code> với <code>fabs</code>).</strong> Trong <code>printf</code>, <code>float</code> tự nâng kiểu lên <code>double</code> nên <code>%f</code> và <code>%lf</code> như nhau. Trong <code>scanf</code>, truyền qua con trỏ KHÔNG có nâng kiểu: <code>%f</code> ghi 4 byte của <code>float</code> vào ô nhớ 8 byte của <code>double</code> làm hỏng dữ liệu trong im lặng mà vẫn trả về <code>1</code>! Tương tự, gọi <code>abs(-2.7)</code> ép về số nguyên và trả ra <code>2</code> thay vì <code>2.7</code> (<code>abs</code> nằm ở <code>&lt;stdlib.h&gt;</code>; <code>fabs</code> nằm ở <code>&lt;math.h&gt;</code>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Viết <code>while (c = getchar() != '&#92;n')</code> thiếu ngoặc trong hoặc thiếu <code>&amp;&amp; c != EOF</code>.</strong> Vì <code>!=</code> có độ ưu tiên cao hơn <code>=</code>, C hiểu thành <code>c = (getchar() != '&#92;n')</code> nên <code>c</code> luôn nhận số <code>1</code> thay vì mã ký tự! Còn quên <code>&amp;&amp; c != EOF</code> (hoặc khai <code>char c</code> thay vì <code>int c</code>) sẽ làm chương trình treo vòng lặp vô hạn ngay khi dữ liệu vào kết thúc mà không có phím Enter.</p></div>

<ul>
<li><strong>Triệu chứng:</strong> Trình liên kết báo <code>undefined reference to 'sqrt'</code> hoặc <code>'pow'</code> trên Linux dù đã có <code>#include &lt;math.h&gt;</code>.<br><strong>Nguyên nhân:</strong> Tệp header chỉ khai báo nguyên mẫu lúc biên dịch; mã máy của thư viện toán (<code>libm</code>) trên Linux nằm tách riêng và phải được liên kết tường minh.<br><strong>Cách sửa:</strong> Thêm <code>-lm</code> vào <em>cuối</em> lệnh biên dịch: <code>gcc -std=c11 -Wall -Wextra q1.c -o q1 -lm</code>.</li>
<li><strong>Triệu chứng:</strong> Số ngẫu nhiên trong <code>[a, b]</code> không bao giờ chạm tới <code>b</code>, hoặc số thực ngẫu nhiên lúc nào cũng bằng <code>a</code>.<br><strong>Nguyên nhân:</strong> Viết <code>rand() % (b - a)</code> bị lệch 1 (thiếu <code>+ 1</code>); viết <code>(double)(rand() / RAND_MAX)</code> bị chia nguyên trước trong ngoặc (luôn bằng <code>0</code>).<br><strong>Cách sửa:</strong> Dùng <code>a + rand() % (b + 1 - a)</code> cho số nguyên và <code>a + ((double)rand() / RAND_MAX * (b - a))</code> cho số thực — và chỉ gọi <code>srand((unsigned)time(NULL))</code> <em>một lần</em> trước vòng lặp.</li>
<li><strong>Triệu chứng:</strong> Vòng lặp kiểm tra nhập treo vô hạn ở <code>q3-3.in</code> hoặc in liên hồi <code>No input accepted!</code> (trên Linux/Git Bash máy chấm <code>cham.sh</code> sẽ báo <code>[TREO]</code> sau 5 giây; còn trên macOS mặc định không có <code>timeout</code>, <code>cham.sh</code> sẽ đứng im mãi không hiện gì).<br><strong>Nguyên nhân:</strong> Quên gọi <code>clear()</code> ở nhánh <code>count == 0</code> (mấy chữ sai nằm lì trong bộ đệm mãi), hoặc quên kiểm <code>count == EOF</code> trước khi xét <code>lastChar</code>.<br><strong>Cách sửa:</strong> Trên macOS, nếu chạy <code>cham.sh q3</code> mà vài giây không thấy kết quả thì bấm <strong>Ctrl+C</strong> — chính hiện tượng treo đó là lỗi quên chặn <code>EOF</code> (có thể cài thêm <code>brew install coreutils</code> để <code>cham.sh</code> tự nhận <code>gtimeout</code>, hoặc dùng thêm <code>alias timeout=gtimeout</code> khi thử tay trong terminal). Trong mã, kiểm <code>count == EOF</code> ngay nhánh đầu tiên và thoát; gọi <code>clear()</code> có chặn <code>EOF</code> ở nhánh <code>count == 0</code> và nhánh ký tự thừa, tuyệt đối KHÔNG gọi <code>clear()</code> ở nhánh ngoài khoảng.</li>
<li><strong>Triệu chứng:</strong> <code>if (isdigit(c) == 1)</code> chạy được ở máy này nhưng sai trên Linux glibc, hoặc gọi <code>toupper(c);</code> xong chữ vẫn không đổi hoa.<br><strong>Nguyên nhân:</strong> Các hàm <code>is*</code> của <code>&lt;ctype.h&gt;</code> chỉ hứa trả về <em>số khác 0</em> (glibc trả mặt nạ bit như <code>2048</code>), còn <code>toupper</code>/<code>tolower</code> trả về giá trị mới chứ không tự sửa biến truyền vào.<br><strong>Cách sửa:</strong> Viết <code>if (isdigit(c))</code> và <code>c = (char)toupper((unsigned char)c);</code>.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Hãy tự giải trước. Kẹt mới mở Gợi ý 1, rồi tới 2, rồi mới tới 3.</p>

<details><summary>Gợi ý 1 — Hướng nghĩ &amp; chọn đúng hàm thư viện cho từng nhiệm vụ</summary>
<ul>
<li><strong>Nhiệm vụ 1 (<code>q1.c</code>):</strong> Chặn miền dữ liệu (<code>watts &lt;= 0 || packCap &lt;= 0 || baseGain &lt;= 0</code>) ngay sau khi đọc. Ghép đúng cặp <code>int → abs</code>, <code>long → labs</code>, <code>double → fabs</code>. Tính <code>log2(x)</code> bằng <code>log(x) / log(2.0)</code> và kiểm <code>rawOffset &gt;= 0.0</code> trước khi gọi <code>sqrt</code>.</li>
<li><strong>Nhiệm vụ 2 (<code>q2.c</code>):</strong> In <code>NORM: [</code> trước, lặp <code>while ((c = getchar()) != '&#92;n' &amp;&amp; c != EOF)</code>, đếm riêng <code>isalnum(c)</code> (vì nó gộp cả chữ cái và chữ số), rồi dùng một chuỗi <code>if / else if / else</code> cho chữ hoa / chữ thường / chữ số / khoảng trống ngang / ký tự khác.</li>
<li><strong>Nhiệm vụ 3 (<code>q3.c</code>):</strong> Dựng <code>getInt</code> và <code>getDouble</code> theo đúng khung slide 51–53, bổ sung nhánh <code>count == EOF</code> lên đầu và trả về <code>1</code> (thành công) hoặc <code>0</code> (hết dữ liệu) đồng thời ghi kết quả hợp lệ qua con trỏ <code>*outVal</code>.</li>
<li><strong>Nhiệm vụ 4 (<code>q4.c</code>):</strong> Hứng giá trị trả về <code>int headerLen = printf(...)</code>! Vì dòng tiêu đề kết thúc bằng <code>'&#92;n'</code>, độ dài đường kẻ gạch ngang đúng bằng <code>headerLen - 1</code>. Nhớ đặt dấu cách trước <code>%c</code> trong <code>scanf("%d %c %u %lf %lf", ...)</code>.</li>
<li><strong>Nhiệm vụ 5 (<code>q5.c</code>):</strong> Chia 6 lỗi ra giấy thành hai nhóm: 4 lỗi trình biên dịch soi ra được (thiếu header, lệch đặc tả <code>scanf</code>, <code>abs</code> vs. <code>fabs</code>, quên gán giá trị trả về) + 2 lỗi chạy ngầm chỉ lộ khi chạy <code>bash cham.sh q5</code> và đọc <code>diff -u</code>, không có cảnh báo biên dịch nào.</li>
<li><strong>Nhiệm vụ 6 (<code>q6.c</code>):</strong> Gieo hạt bằng <code>srand(seed)</code> (tuyệt đối không đặt trong vòng lặp rút số!), tính <code>span = b + 1 - a</code> cho khoảng nguyên đóng, và ép kiểu <code>(double)rand()</code> <em>trước</em> khi chia cho <code>RAND_MAX</code> ở khoảng thực.</li>
</ul>
</details>

<details><summary>Gợi ý 2 — Công thức, đặc tả và các tình huống biên quan trọng</summary>
<ul>
<li><strong>Nhiệm vụ 1:</strong> Vì sao cần <code>cleanZero(ceil(rawOffset))</code>? Theo chuẩn số thực IEEE-754, <code>ceil(-0.4)</code> hoặc <code>trunc(-0.4)</code> ra số không âm <code>-0.0</code>, khi in <code>%.0f</code> sẽ hiện <code>-0</code>. Kiểm tra <code>(x == 0.0) ? 0.0 : x</code> chuẩn hoá nó về <code>0.0</code>.</li>
<li><strong>Nhiệm vụ 2:</strong> Nhớ mẹo <code>digitSum += (c - '0')</code> đổi ký tự <code>'7'</code> (mã 55) về số <code>7</code>. Do <code>c</code> lấy thẳng từ <code>getchar()</code> và đã kiểm <code>c != EOF</code>, <code>c</code> luôn là giá trị <code>unsigned char</code> không âm — hoàn toàn an toàn khi truyền vào mọi hàm <code>&lt;ctype.h&gt;</code>.</li>
<li><strong>Nhiệm vụ 3:</strong> Ở dòng 3 (<code>29/02/2024 h</code>), chuỗi <code>scanf("%d/%d/%d%*c%c%c", &amp;d, &amp;m, &amp;y, &amp;tier, &amp;after)</code> có 6 đặc tả nhưng <code>%*c</code> không gán biến nên giá trị trả về tối đa là <code>5</code> (hoặc <code>4</code> nếu tệp kết thúc ngay sau chữ <code>h</code> không có dấu xuống dòng). Từ chối khi <code>count &lt; 4 || (count == 5 &amp;&amp; after != '&#92;n')</code>.</li>
<li><strong>Nhiệm vụ 4:</strong> Với độ rộng/chính xác động, truyền các số nguyên kích thước <em>trước</em> giá trị cần in: <code>printf("%*s", colW, "DELTA")</code> và <code>printf("%+*.*f", colW, prec, delta)</code>. Để in một dấu phần trăm nguyên văn thì gõ hai dấu: <code>%6.1f%%</code>. Ở dòng tổng kết <code>LAST_CODE: %c | DEC: %d | HEX: %xh</code>, truyền <code>lastCode</code> cho <code>%c</code>, <code>(int)(unsigned char)lastCode</code> cho <code>%d</code>, và <code>(unsigned int)(unsigned char)lastCode</code> cho <code>%x</code> để đúng kiểu không dấu mà <code>%x</code> yêu cầu.</li>
<li><strong>Nhiệm vụ 5:</strong> 2 lỗi chạy ngầm của Đợt 2 là: (a) <code>scanf("%c", &amp;mode)</code> nuốt ký tự <code>'&#92;n'</code> thừa từ dòng 1 (đổi thành <code>" %c"</code>), và (b) <code>base ^ exponent</code> là toán tử XOR theo bit chứ không phải luỹ thừa. Vì sao nên viết <code>(int)round(pow((double)base, (double)exponent))</code> thay vì ép thẳng <code>(int)pow(...)</code>? Vì trên một số thư viện toán, <code>pow(5.0, 2.0)</code> có thể trả <code>24.999999999999996</code> và ép <code>(int)</code> sẽ chặt cụt thành <code>24</code>! Gọi <code>round()</code> tránh trọn lỗi lệch 1 này.</li>
<li><strong>Nhiệm vụ 6:</strong> Nếu <code>HIT_BOUNDS</code> ra <code>NO</code>, kiểm lại xem bạn có quên <code>+ 1</code> trong <code>b + 1 - a</code> (hoặc lỡ đặt <code>srand(seed)</code> bên trong vòng lặp) không. Nếu <code>HAS_INTERIOR</code> ra <code>NO</code>, kiểm xem bạn có viết <code>(double)(rand() / RAND_MAX)</code> khiến phép chia nguyên trong ngoặc luôn ra <code>0</code> hoặc <code>1</code> không!</li>
</ul>
</details>

<details><summary>Gợi ý 3 — Khung gần lời giải cho những đoạn dễ vấp nhất (<code>getInt</code>, định dạng <code>q4</code>, 6 chỗ sửa <code>q5</code>, vòng lặp <code>q6</code>)</summary>
<p><strong>Vòng lặp lõi của <code>getInt</code> (<code>q3.c</code>):</strong></p>
<pre><code class="language-c">for (;;) {
    count = scanf("%d%c", &amp;value, &amp;lastChar);
    if (count == EOF) {
        printf("End of input!&#92;n");
        return 0;
    } else if (count == 0) {
        printf("No input accepted!&#92;n");
        clear();
    } else if (count == 1 || lastChar != '&#92;n') {
        printf("Trailing characters!&#92;n");
        if (count == 2) clear();
    } else if (value &lt; min || value &gt; max) {
        printf("Out of range!&#92;n");
    } else {
        *outVal = value;
        return 1;
    }
}</code></pre>
<p><strong>Chuỗi định dạng chính xác của <code>q4.c</code>:</strong></p>
<pre><code class="language-c">int headerLen = printf("| %-6s | %-4s | %5s | %5s | %4s | %*s | %7s |&#92;n",
                       "ID", "CODE", "DEC", "OCT", "HEX", colW, "DELTA", "EFF");
printBorder(headerLen - 1);
/* ben trong vong lap: */
printf("| LF-%03d | %4c | %5u | %5o | %4X | %+*.*f | %6.1f%% |&#92;n",
       id, code, raw, raw, raw, colW, prec, delta, eff);</code></pre>
<p><strong>Đủ 6 chỗ cần sửa trong <code>q5.c</code>:</strong> (1) thêm <code>#include &lt;ctype.h&gt;</code>; (2) đổi <code>%f</code> thành <code>%lf</code> trong <code>scanf</code>; (3) đổi <code>abs(volt)</code> thành <code>fabs(volt)</code>; (4) gán lại <code>mode = (char)toupper((unsigned char)mode);</code>; (5) đổi <code>scanf("%c", &amp;mode)</code> thành <code>scanf(" %c", &amp;mode)</code>; (6) thay <code>base ^ exponent</code> bằng <code>(int)round(pow((double)base, (double)exponent))</code>.</p>
<p><strong>Hai vòng lặp lõi sinh số ngẫu nhiên (<code>q6.c</code>):</strong></p>
<pre><code class="language-c">int span = b + 1 - a;
srand(seed);
for (i = 0; i &lt; draws; i++) {
    int r = a + rand() % span;
    if (r &lt; a || r &gt; b) intInRange = 0;
    if (r == a) hitMin = 1;
    if (r == b) hitMax = 1;
}
for (i = 0; i &lt; draws; i++) {
    double v = lo + ((double)rand() / RAND_MAX * (hi - lo));
    if (v &lt; lo || v &gt; hi) realInRange = 0;
    if (v &gt; lo &amp;&amp; v &lt; hi) hasInterior = 1;
}</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 (<code>q1.c</code>): <code>abs</code>/<code>labs</code>/<code>fabs</code>, 4 hàm làm tròn, <code>ceil</code> gói pin, chặn miền <code>sqrt</code>, <code>pow</code>, <code>log</code>/<code>log2</code>, <code>exp</code></td><td>1.5</td><td><code>bash cham.sh q1</code> đạt <code>3/3</code> DAT (<code>q1-1</code>..<code>q1-3</code>)</td></tr>
<tr><td>Nhiệm vụ 2 (<code>q2.c</code>): <code>int c = getchar()</code> + chặn <code>EOF</code>, phân loại <code>ctype.h</code> &amp; đảo hoa/thường, <code>putchar</code></td><td>1.5</td><td><code>bash cham.sh q2</code> đạt <code>3/3</code> DAT (gồm Tab ở <code>q2-1</code> &amp; dòng trống ở <code>q2-3</code>)</td></tr>
<tr><td>Nhiệm vụ 3 (<code>q3.c</code>): <code>clear()</code> khả chuyển, <code>getInt</code>/<code>getDouble</code> chặn <code>EOF</code>, <code>%d/%d/%d%*c%c</code> &amp; kiểm ngày nhuận</td><td>2</td><td><code>bash cham.sh q3</code> đạt <code>3/3</code> DAT không bị treo; không dùng <code>fflush(stdin)</code></td></tr>
<tr><td>Nhiệm vụ 4A (<code>q4.c</code>): <code>%*s</code>/<code>%+*.*f</code>, <code>%03d</code>, <code>%o</code>/<code>%X</code>, <code>%%</code>, đường kẻ <code>putchar</code> theo giá trị trả về của <code>printf</code></td><td>1.5</td><td><code>bash cham.sh q4</code> đạt <code>3/3</code> DAT (đúng canh cột &amp; <code>HEADER_CHARS</code>)</td></tr>
<tr><td>Nhiệm vụ 4B (<code>lib_probe.c</code>): đo thật <code>RAND_MAX</code>, lỗi gieo lại cùng giây, <code>clock()</code> vs. <code>difftime()</code>, <code>isblank</code>/<code>isspace</code></td><td>0.5</td><td>Biên dịch với <code>-O0 -lm</code> và chạy <code>./lib_probe</code>; mọi cờ bất biến ra <code>YES</code> và <code>0/1</code> đúng</td></tr>
<tr><td>Nhiệm vụ 5 (<code>q5.c</code>): chẩn đoán &amp; sửa sạch cả 6 lỗi kinh điển Chương 7 qua Đợt 1 và Đợt 2</td><td>1.5</td><td><code>bash cham.sh q5</code> đạt <code>3/3</code> DAT và 0 cảnh báo</td></tr>
<tr><td>Nhiệm vụ 6 (<code>q6.c</code>): tự viết bộ sinh số ngẫu nhiên <code>srand</code> + <code>rand</code> trong khoảng <code>[a, b]</code> và <code>[lo, hi]</code></td><td>1</td><td><code>bash cham.sh q6</code> đạt <code>3/3</code> DAT (<code>SEED_REPEAT</code>, <code>IN_RANGE</code>, <code>HIT_BOUNDS</code>, <code>HAS_INTERIOR</code>)</td></tr>
<tr><td>Kỷ luật biên dịch C11 sạch: <code>-std=c11 -Wall -Wextra -lm</code>, 0 cảnh báo, không mẹo ngoài chuẩn/UB</td><td>0.5</td><td><code>bash cham.sh</code> in <code>KET QUA: 18/18 test DAT</code> không có khối <code>[CANH BAO]</code> nào</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Đạt trọn vẹn = 10/10</td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p><strong><code>q1.c</code> — Tính toán tủ điện LabFlow (<code>stdlib.h</code> &amp; <code>math.h</code>):</strong></p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;
#include &lt;math.h&gt;

static double cleanZero(double x) {
    return (x == 0.0) ? 0.0 : x;
}

int main(void) {
    int deltaTemp;
    long deltaTicks;
    double rawOffset, watts, packCap, baseGain, exponent;

    if (scanf("%d %ld", &amp;deltaTemp, &amp;deltaTicks) != 2) {
        return 0;
    }
    if (scanf("%lf %lf %lf %lf %lf",
              &amp;rawOffset, &amp;watts, &amp;packCap, &amp;baseGain, &amp;exponent) != 5) {
        return 0;
    }
    if (watts &lt;= 0.0 || packCap &lt;= 0.0 || baseGain &lt;= 0.0) {
        printf("INVALID_INPUT&#92;n");
        return 0;
    }

    int absTemp = abs(deltaTemp);
    long absTicks = labs(deltaTicks);
    double absOffset = fabs(rawOffset);

    double fVal = cleanZero(floor(rawOffset));
    double cVal = cleanZero(ceil(rawOffset));
    double rVal = cleanZero(round(rawOffset));
    double tVal = cleanZero(trunc(rawOffset));

    int packs = (int)ceil(watts / packCap);
    double pVal = pow(baseGain, exponent);
    double lnVal = log(watts);
    double log2Val = log(watts) / log(2.0);
    double decayVal = exp(-0.1 * (double)packs);

    printf("ABS: int=%d long=%ld double=%.2f&#92;n", absTemp, absTicks, absOffset);
    printf("ROUND(%.2f): floor=%.0f ceil=%.0f round=%.0f trunc=%.0f&#92;n",
           rawOffset, fVal, cVal, rVal, tVal);
    printf("PACKS: %d&#92;n", packs);
    if (rawOffset &gt;= 0.0) {
        printf("SQRT: %.4f&#92;n", sqrt(rawOffset));
    } else {
        printf("SQRT: DOMAIN_ERR&#92;n");
    }
    printf("POW: %.4f&#92;n", pVal);
    printf("LOG: ln=%.4f log2=%.4f&#92;n", lnVal, log2Val);
    printf("EXP: %.4f&#92;n", decayVal);

    return 0;
}</code></pre>

<p><strong><code>q2.c</code> — Bộ lọc dòng quẹt thẻ từng ký tự (<code>getchar</code>, <code>putchar</code>, <code>ctype.h</code>):</strong></p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;ctype.h&gt;

int main(void) {
    int c;
    int uppers = 0, lowers = 0, digits = 0, blanks = 0, others = 0;
    int alnums = 0, digitSum = 0;

    printf("NORM: [");
    while ((c = getchar()) != '&#92;n' &amp;&amp; c != EOF) {
        if (isalnum(c)) {
            alnums++;
        }

        if (isupper(c)) {
            uppers++;
            putchar(tolower(c));
        } else if (islower(c)) {
            lowers++;
            putchar(toupper(c));
        } else if (isdigit(c)) {
            digits++;
            digitSum += (c - '0');
            putchar(c);
        } else if (isblank(c)) {
            blanks++;
            putchar('_');
        } else {
            others++;
        }
    }
    putchar(']');
    putchar('&#92;n');

    printf("COUNTS: upper=%d lower=%d digit=%d blank=%d other=%d&#92;n",
           uppers, lowers, digits, blanks, others);
    printf("ALNUM: %d | DIGIT_SUM: %d&#92;n", alnums, digitSum);

    return 0;
}</code></pre>

<p><strong><code>q3.c</code> — Bộ nhập liệu đặt phòng chống phá (<code>clear</code>, <code>getInt</code>, <code>getDouble</code>, <code>%*c</code>):</strong></p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;ctype.h&gt;

void clear(void);
int getInt(int min, int max, int *outVal);
int getDouble(double lower, double upper, double *outVal);
int isLeapYear(int y);
int daysInMonth(int m, int y);
int isValidDate(int d, int m, int y);

int main(void) {
    int room = 0;
    double power = 0.0;
    int d = 0, m = 0, y = 0;
    char tier = '&#92;0';
    char after = '&#92;n';

    if (!getInt(1, 20, &amp;room)) {
        return 0;
    }
    if (!getDouble(0.50, 12.50, &amp;power)) {
        return 0;
    }

    int count = scanf("%d/%d/%d%*c%c%c", &amp;d, &amp;m, &amp;y, &amp;tier, &amp;after);
    if (count == EOF) {
        printf("End of input!&#92;n");
        return 0;
    }
    if (count &lt; 4 || (count == 5 &amp;&amp; after != '&#92;n')) {
        printf("INVALID_BOOKING&#92;n");
        return 0;
    }

    int upTier = toupper((unsigned char)tier);
    if (!isValidDate(d, m, y) ||
        (upTier != 'H' &amp;&amp; upTier != 'M' &amp;&amp; upTier != 'L')) {
        printf("INVALID_BOOKING&#92;n");
        return 0;
    }

    printf("BOOKING OK | Room: %02d | Power: %.2f kW | Date: %02d/%02d/%04d | Tier: %c&#92;n",
           room, power, d, m, y, upTier);
    return 0;
}

void clear(void) {
    int ch;
    while ((ch = getchar()) != '&#92;n' &amp;&amp; ch != EOF) {
    }
}

int getInt(int min, int max, int *outVal) {
    int value = 0;
    int count;
    char lastChar = '&#92;n';

    for (;;) {
        count = scanf("%d%c", &amp;value, &amp;lastChar);
        if (count == EOF) {
            printf("End of input!&#92;n");
            return 0;
        } else if (count == 0) {
            printf("No input accepted!&#92;n");
            clear();
        } else if (count == 1 || lastChar != '&#92;n') {
            printf("Trailing characters!&#92;n");
            if (count == 2) {
                clear();
            }
        } else if (value &lt; min || value &gt; max) {
            printf("Out of range!&#92;n");
        } else {
            *outVal = value;
            return 1;
        }
    }
}

int getDouble(double lower, double upper, double *outVal) {
    double value = 0.0;
    int count;
    char lastChar = '&#92;n';

    for (;;) {
        count = scanf("%lf%c", &amp;value, &amp;lastChar);
        if (count == EOF) {
            printf("End of input!&#92;n");
            return 0;
        } else if (count == 0) {
            printf("No input accepted!&#92;n");
            clear();
        } else if (count == 1 || lastChar != '&#92;n') {
            printf("Trailing characters!&#92;n");
            if (count == 2) {
                clear();
            }
        } else if (value &lt; lower || value &gt; upper) {
            printf("Out of range!&#92;n");
        } else {
            *outVal = value;
            return 1;
        }
    }
}

int isLeapYear(int y) {
    return (y % 400 == 0) || (y % 4 == 0 &amp;&amp; y % 100 != 0);
}

int daysInMonth(int m, int y) {
    switch (m) {
        case 1: case 3: case 5: case 7: case 8: case 10: case 12:
            return 31;
        case 4: case 6: case 9: case 11:
            return 30;
        case 2:
            return isLeapYear(y) ? 29 : 28;
        default:
            return 0;
    }
}

int isValidDate(int d, int m, int y) {
    if (y &lt; 1 || m &lt; 1 || m &gt; 12) {
        return 0;
    }
    return d &gt;= 1 &amp;&amp; d &lt;= daysInMonth(m, y);
}</code></pre>

<p><strong><code>q4.c</code> — Bảng giám sát đa cơ số có định dạng động (<code>printf</code> &amp; <code>putchar</code>):</strong></p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;math.h&gt;

void printBorder(int len) {
    int i;
    for (i = 0; i &lt; len; i++) {
        putchar('-');
    }
    putchar('&#92;n');
}

int main(void) {
    int n, colW, prec;
    if (scanf("%d %d %d", &amp;n, &amp;colW, &amp;prec) != 3) {
        return 0;
    }
    if (n &lt; 1 || colW &lt; 6 || colW &gt; 18 || prec &lt; 0 || prec &gt; 6) {
        printf("INVALID_CONFIG&#92;n");
        return 0;
    }

    int headerLen = printf("| %-6s | %-4s | %5s | %5s | %4s | %*s | %7s |&#92;n",
                           "ID", "CODE", "DEC", "OCT", "HEX", colW, "DELTA", "EFF");
    int borderLen = headerLen - 1;
    printBorder(borderLen);

    double sumAbs = 0.0;
    char lastCode = '?';
    int i;
    for (i = 0; i &lt; n; i++) {
        int id;
        char code;
        unsigned int raw;
        double delta, eff;
        if (scanf("%d %c %u %lf %lf", &amp;id, &amp;code, &amp;raw, &amp;delta, &amp;eff) != 5) {
            return 0;
        }
        sumAbs += fabs(delta);
        lastCode = code;
        printf("| LF-%03d | %4c | %5u | %5o | %4X | %+*.*f | %6.1f%% |&#92;n",
               id, code, raw, raw, raw, colW, prec, delta, eff);
    }

    printBorder(borderLen);
    printf("ROWS: %d | HEADER_CHARS: %d | SUM_ABS: %.2f&#92;n", n, headerLen, sumAbs);
    printf("LAST_CODE: %c | DEC: %d | HEX: %xh&#92;n",
           lastCode, (int)(unsigned char)lastCode, (unsigned int)(unsigned char)lastCode);
    return 0;
}</code></pre>

<p><strong><code>q5.c</code> — Đã sửa sạch toàn bộ 6 lỗi kinh điển Chương 7:</strong></p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;
#include &lt;math.h&gt;
#include &lt;ctype.h&gt;

/* Phien ban da sua sach ca 6 loi kinh dien Chuong 7 */

int main(void) {
    int id, base, exponent;
    double volt = 0.0;
    char mode = '?';

    if (scanf("%d %lf %d %d", &amp;id, &amp;volt, &amp;base, &amp;exponent) != 4) {
        return 0;
    }

    if (scanf(" %c", &amp;mode) != 1) {
        return 0;
    }

    double absVolt = fabs(volt);
    int gain = (int)round(pow((double)base, (double)exponent));
    mode = (char)toupper((unsigned char)mode);

    printf("NODE #%02d | |V|=%.2f | GAIN=%d | MODE=%c&#92;n",
           id, absVolt, gain, mode);
    return 0;
}</code></pre>

<p><strong><code>q6.c</code> — Bộ sinh số ngẫu nhiên theo khoảng &amp; kiểm cờ bất biến độc lập hệ điều hành (<code>stdlib.h</code>):</strong></p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

int main(void) {
    unsigned int seed;
    int a, b, draws;
    double lo, hi;

    if (scanf("%u %d %d %d", &amp;seed, &amp;a, &amp;b, &amp;draws) != 4) {
        return 0;
    }
    if (scanf("%lf %lf", &amp;lo, &amp;hi) != 2) {
        return 0;
    }
    if (a &gt; b || lo &gt;= hi || draws &lt; 1) {
        printf("INVALID_RANGE&#92;n");
        return 0;
    }

    int span = b + 1 - a;
    int x1, x2, x3, y1, y2, y3;
    srand(seed);
    x1 = a + rand() % span;
    x2 = a + rand() % span;
    x3 = a + rand() % span;

    srand(seed);
    y1 = a + rand() % span;
    y2 = a + rand() % span;
    y3 = a + rand() % span;

    int seedOk = (x1 == y1 &amp;&amp; x2 == y2 &amp;&amp; x3 == y3);
    printf("SEED_REPEAT: %s&#92;n", seedOk ? "YES" : "NO");

    srand(seed);
    int intInRange = 1, hitMin = 0, hitMax = 0;
    int i;
    for (i = 0; i &lt; draws; i++) {
        int r = a + rand() % span;
        if (r &lt; a || r &gt; b) {
            intInRange = 0;
        }
        if (r == a) {
            hitMin = 1;
        }
        if (r == b) {
            hitMax = 1;
        }
    }
    printf("INT_RANGE [%d, %d] (%d draws): IN_RANGE=%s | HIT_BOUNDS=%s&#92;n",
           a, b, draws,
           intInRange ? "YES" : "NO",
           (hitMin &amp;&amp; hitMax) ? "YES" : "NO");

    int realInRange = 1, hasInterior = 0;
    for (i = 0; i &lt; draws; i++) {
        double v = lo + ((double)rand() / RAND_MAX * (hi - lo));
        if (v &lt; lo || v &gt; hi) {
            realInRange = 0;
        }
        if (v &gt; lo &amp;&amp; v &lt; hi) {
            hasInterior = 1;
        }
    }
    printf("REAL_RANGE [%.2f, %.2f] (%d draws): IN_RANGE=%s | HAS_INTERIOR=%s&#92;n",
           lo, hi, draws,
           realInRange ? "YES" : "NO",
           hasInterior ? "YES" : "NO");

    return 0;
}</code></pre>

<p><strong>Output máy chấm thật (chuẩn C11 + <code>-Wall -Wextra -lm</code>):</strong></p>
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
  [DAT]  q5-3
=== q6 (q6.c) ===
  [DAT]  q6-1
  [DAT]  q6-2
  [DAT]  q6-3
----------------------------------------
KET QUA: 18/18 test DAT</div>

<p><strong>Output máy chấm thật bật AddressSanitizer + UBSan (<code>SANITIZE=1 bash cham.sh</code> trên macOS arm64, Apple clang 21.0.0):</strong></p>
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
  [DAT]  q5-3
=== q6 (q6.c) ===
  [DAT]  q6-1
  [DAT]  q6-2
  [DAT]  q6-3
----------------------------------------
KET QUA: 18/18 test DAT</div>

<p><strong>Giải thích vì sao từng quyết định thiết kế lại quan trọng:</strong></p>
<ul>
<li><strong>Giữ <code>deltaTicks</code> trong miền <code>long</code> 32-bit ở bộ test:</strong> Trên macOS/Linux 64-bit, <code>long</code> rộng 8 byte, còn trên Windows MinGW/Dev-C++ (LLP64), <code>long</code> chỉ 4 byte (tối đa <code>2.147.483.647</code>). Dùng giá trị như <code>-1500000000</code> đảm bảo mã chạy ra kết quả giống hệt nhau trên cả Windows, macOS và Linux.</li>
<li><strong>Chấm <code>rand()</code>/<code>srand()</code> qua cờ bất biến trong <code>q6.c</code> &amp; tách đo thô sang <code>lib_probe.c</code>:</strong> Vì <code>rand()</code> dùng công thức và <code>RAND_MAX</code> khác nhau giữa Apple libc, glibc và MSVCRT Windows — và <code>%e</code> in số mũ 3 chữ số (<code>e+001</code>) trên MinGW đời cũ so với 2 chữ số (<code>e+01</code>) trên macOS/Linux — nên <code>q6.c</code> kiểm tra các cờ bất biến độc lập máy (<code>SEED_REPEAT</code>, <code>IN_RANGE</code>, <code>HIT_BOUNDS</code>, <code>HAS_INTERIOR</code>) giúp <code>cham.sh</code> chấm tự động mã sinh số ngẫu nhiên chính xác trên mọi hệ điều hành, còn <code>lib_probe.c</code> minh hoạ các số đo thô trực tiếp trên máy bạn.</li>
<li><strong>Ép kiểu <code>(unsigned char)tier</code> trước khi gọi <code>toupper()</code>:</strong> Theo chuẩn C11, truyền một <code>char</code> có dấu mang giá trị âm (khác <code>EOF</code>) vào hàm <code>&lt;ctype.h&gt;</code> là hành vi không xác định (UB). Ép sang <code>(unsigned char)</code> giúp lời gọi an toàn tuyệt đối trên mọi nền tảng.</li>
<li><strong>Chỉ gọi <code>clear()</code> khi thật sự còn rác trong <code>stdin</code>:</strong> Trong <code>getInt</code>/<code>getDouble</code>, nhánh <code>Out of range!</code> cố ý không gọi <code>clear()</code> vì muốn đi tới nhánh đó thì <code>lastChar</code> đã phải bằng <code>'&#92;n'</code> (cả dòng đã được nuốt sạch); gọi thêm <code>clear()</code> ở đó sẽ khiến chương trình đứng chờ người dùng bấm thêm một phím Enter vô nghĩa!</li>
</ul>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
<li><strong>Nâng cấp <code>q3.c</code> để chấp nhận khoảng trắng thừa cuối dòng:</strong> Hiện tại gõ <code>8   </code> (số nguyên đúng kèm vài dấu cách trước Enter) sẽ bị báo <code>Trailing characters!</code> vì <code>%c</code> đọc trúng dấu cách <code>' '</code>. Hãy sửa <code>getInt</code>: sau khi đọc <code>lastChar</code>, nếu <code>isblank((unsigned char)lastChar)</code> thì lặp bỏ qua các ký tự <code>isblank</code> tiếp theo cho tới khi gặp <code>'&#92;n'</code> (chấp nhận!) hoặc gặp ký tự khác (báo <code>Trailing characters!</code> rồi gọi <code>clear()</code>). <strong>Đạt khi:</strong> Gõ <code>8   &#92;n</code> được chấp nhận, gõ <code>8 x&#92;n</code> vẫn bị chặn, và cả 3 test gốc <code>q3-1</code>..<code>q3-3</code> đều đạt.</li>
<li><strong>Ước lượng số &pi; bằng phương pháp Monte-Carlo với <code>rand()</code> + <code>clock()</code>:</strong> Viết tệp riêng <code>pi_mc.c</code> gieo hạt một lần bằng <code>srand((unsigned)time(NULL))</code>, tung <code>N = 5.000.000</code> điểm ngẫu nhiên <code>(x, y)</code> trong <code>[0.0, 1.0]</code> bằng <code>(double)rand() / RAND_MAX</code>, đếm số điểm thoả <code>x*x + y*y &lt;= 1.0</code>, ước lượng <code>pi = 4.0 * inside / N</code>, rồi in kết quả, sai số <code>fabs(pi - 3.141592653589793)</code> và thời gian CPU bằng <code>clock() / CLOCKS_PER_SEC</code>. <strong>Đạt khi:</strong> Biên dịch sạch với <code>-std=c11 -Wall -Wextra -lm</code> và ước lượng lệch không quá <code>0.01</code> so với <code>3.14159</code>.</li>
<li><strong>Dựng chương trình Menu LabFlow 3 lựa chọn (như slide 64–65):</strong> Viết tệp <code>menu_lab7.c</code> dùng vòng lặp <code>do ... while (choice != 3)</code> đọc lựa chọn bằng chính hàm <code>getInt(1, 3, &amp;choice)</code>: mục 1 kiểm tra ngày hợp lệ và in <code>%02d/%02d/%04d</code>, mục 2 tính lãi kép/tăng trưởng năng lượng bằng <code>pow(1 + rate, months)</code> có kiểm dữ liệu bằng <code>getDouble</code>, mục 3 thoát êm — chịu được cả gõ chữ <code>abc</code> lẫn <code>Ctrl+D</code>/<code>Ctrl+Z</code> (<code>EOF</code>) mà không treo. <strong>Đạt khi:</strong> Thử gõ chữ sai, số ngoài khoảng và đóng luồng <code>EOF</code> đều phản hồi gọn gàng, 0 cảnh báo biên dịch.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p><strong>Lab này ứng với việc gì khi đi làm:</strong> Ngay cả khi hướng chính của bạn là backend Node.js / TypeScript / Java (như hệ thống <code>cuongthai.com</code>), tư duy của Chương 7 xuất hiện hằng ngày: (1) <strong>"Build xanh không có nghĩa là chạy đúng"</strong> — hệt bài học từ sự cố deploy thật ngày 18/08/2026 trên <code>cuongthai.com</code> (dựng nhầm ảnh nền Alpine nhưng Prisma cần glibc ⇒ build xanh rồi API sập 502), ở Đợt 2 của <code>q5.c</code> chương trình biên dịch 0 cảnh báo mà vẫn sai 3/3 test; (2) <strong>Không bao giờ tin dữ liệu người dùng nhập</strong> — kiểm kiểu, chặn ký tự thừa, chặn ngoài khoảng và xử lý <code>EOF</code> trong C chính là phiên bản gốc của lớp validate schema (Zod/DTO) trong Express/NestJS; (3) <strong>Góc bảo mật (<a href="/courses/web-security">Web Security</a>)</strong> — tuyệt đối không đưa chuỗi người dùng nhập làm chuỗi định dạng <code>printf(userInput)</code> (<strong>lỗ hổng chuỗi định dạng — format string vulnerability</strong>, kẻ xấu chèn <code>%x</code>/<code>%n</code> để đọc trộm hoặc ghi đè bộ nhớ Stack; luôn viết <code>printf("%s", userInput)</code>), và tuyệt đối không dùng <code>rand()</code> gieo bằng <code>time(NULL)</code> để sinh mã OTP, mật khẩu hay session token vì kẻ tấn công biết giây tạo mã sẽ sinh lại đúng chuỗi đó! Ở mảng nhúng/IoT (<a href="/courses/nhung-iot-chuyen-sau">Nhúng &amp; IoT chuyên sâu</a>) và đọc/xuất log (<a href="/courses/log-tu-a-den-z">Đọc &amp; làm chủ Log A–Z</a>), phân tích luồng ký tự và định dạng cột cố định là việc làm mỗi ngày.</p>
<p><strong>3 câu phỏng vấn fresher / OJT cực hay gặp:</strong></p>
<ol>
<li><strong>Hỏi: Vì sao gọi <code>scanf("%c", &amp;c)</code> ngay sau <code>scanf("%d", &amp;n)</code> hay bị "bỏ qua" lần nhập, và vì sao không được sửa bằng <code>fflush(stdin)</code>?</strong><br>
<em>Trả lời mẫu:</em> <code>scanf("%d", &amp;n)</code> dừng lại trước ký tự xuống dòng <code>'&#92;n'</code> do phím Enter để lại trong bộ đệm. Khác <code>%d</code>, đặc tả <code>%c</code> KHÔNG bỏ qua khoảng trắng đứng đầu nên nó nuốt ngay <code>'&#92;n'</code> (mã 10) mà không chờ người dùng gõ. <code>fflush(stdin)</code> là hành vi không xác định theo chuẩn ISO C (chỉ chạy nhờ phần mở rộng riêng trên Windows/MSVC, sang Linux/macOS thì vô tác dụng). Cách sửa chuẩn là <code>scanf(" %c", &amp;c)</code>, <code>%*c</code>, hoặc vòng lặp <code>while ((ch = getchar()) != '&#92;n' &amp;&amp; ch != EOF);</code>.</li>
<li><strong>Hỏi: Vì sao biến hứng kết quả của <code>getchar()</code> bắt buộc phải khai kiểu <code>int</code> chứ không phải <code>char</code>?</strong><br>
<em>Trả lời mẫu:</em> <code>getchar()</code> cần trả được đủ 256 giá trị byte (<code>0..255</code>) <em>cộng thêm</em> một giá trị canh ngoài luồng là <code>EOF</code> (thường là <code>-1</code>). Một biến <code>char</code> chỉ chứa được 256 giá trị, nên nếu dùng <code>char</code> thì hoặc byte hợp lệ <code>0xFF</code> bị nhầm thành <code>EOF</code> (trên nền tảng <code>char</code> có dấu), hoặc <code>EOF</code> biến thành <code>255</code> khiến điều kiện <code>c != EOF</code> luôn đúng và lặp vô hạn (trên nền tảng <code>char</code> không dấu như ARM Linux).</li>
<li><strong>Hỏi: Vì sao không được dùng <code>rand()</code> gieo bằng <code>srand(time(NULL))</code> để tạo mã bảo mật, và chuyện gì xảy ra nếu đặt <code>srand(time(NULL))</code> bên trong vòng lặp?</strong><br>
<em>Trả lời mẫu:</em> <code>rand()</code> là bộ sinh giả ngẫu nhiên theo công thức tất định — biết hạt giống là đoán ra toàn bộ dãy số, mà <code>time(NULL)</code> chỉ đổi mỗi giây nên rất dễ dò. Nếu đặt <code>srand(time(NULL))</code> trong một vòng lặp chạy nhanh, mọi vòng rơi vào cùng một giây đều nhận chung một hạt giống và sinh ra liên tiếp cùng một con số giống hệt nhau.</li>
</ol>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Header &amp; Linker (tệp tiêu đề &amp; trình liên kết)</span><span class="v">Tệp <code>.h</code> cung cấp nguyên mẫu hàm lúc biên dịch; trình liên kết ghép mã máy từ thư viện (như <code>-lm</code> cho <code>math.h</code> trên Linux) lúc tạo tệp chạy.</span></div>
<div class="kv"><span class="k">Buffered input stream (luồng nhập có đệm — <code>stdin</code>)</span><span class="v">Hàng đợi ký tự giữ dữ liệu bạn gõ cho tới khi bấm ENTER (đẩy thêm <code>'&#92;n'</code>); <code>getchar</code> và <code>scanf</code> chỉ đọc hàng đợi này.</span></div>
<div class="kv"><span class="k">EOF — End of File (hết dữ liệu vào)</span><span class="v">Hằng số kiểu <code>int</code> (<code>-1</code>) mà <code>getchar</code>/<code>scanf</code> trả về khi dòng nhập kết thúc hẳn (Ctrl+D trên macOS/Linux, Ctrl+Z trên Windows).</span></div>
<div class="kv"><span class="k">Assignment suppression (chặn gán — <code>%*c</code>)</span><span class="v">Đặc tả <code>scanf</code> có dấu <code>*</code> để đọc và vứt đi một ký tự mà không cần biến chứa và không tăng giá trị trả về của <code>scanf</code>.</span></div>
<div class="kv"><span class="k">Conversion specifier &amp; flags (đặc tả chuyển đổi &amp; cờ định dạng)</span><span class="v">Cú pháp <code>%[cờ][rộng][.chính_xác][cỡ]chuyển_đổi</code> điều khiển căn lề (<code>-</code>), đệm số 0 (<code>0</code>), dấu (<code>+</code>), hệ cơ số (<code>%o</code>, <code>%X</code>) và kiểu dữ liệu.</span></div>
<div class="kv"><span class="k">PRNG &amp; Seed (bộ sinh giả ngẫu nhiên &amp; hạt giống)</span><span class="v">Công thức tất định sinh số trong <code>0..RAND_MAX</code> từ một hạt giống ban đầu đặt một lần bằng <code>srand()</code>.</span></div>
<div class="kv"><span class="k">CPU time vs. Wall time (<code>clock_t</code> vs. <code>time_t</code>)</span><span class="v"><code>clock() / CLOCKS_PER_SEC</code> đo mịn lượng thời gian CPU chạy mã; <code>time(NULL)</code> và <code>difftime</code> đo thời gian lịch làm tròn theo giây nguyên từ 1/1/1970.</span></div>
<div class="kv"><span class="k">Format string vulnerability (lỗ hổng chuỗi định dạng)</span><span class="v">Lỗi bảo mật khi đưa chuỗi người dùng thẳng vào <code>printf(s)</code> thay vì <code>printf("%s", s)</code>, cho phép kẻ xấu chèn <code>%x</code>/<code>%n</code> đọc hoặc phá Stack.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Nhớ gọn 4 ngăn kéo thư viện chuẩn Chương 7: <code>&lt;stdlib.h&gt;</code> (<code>abs</code>, <code>labs</code>, <code>rand</code>, <code>srand</code> — thêm <code>atoi</code> khi học chuỗi ở <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-1-chuoi">Chương 9</a>), <code>&lt;math.h&gt;</code> (<code>fabs</code>, <code>floor</code>/<code>ceil</code>/<code>round</code>/<code>trunc</code>, <code>sqrt</code>, <code>pow</code>, <code>log</code>, <code>exp</code> + cờ <code>-lm</code>), <code>&lt;time.h&gt;</code> (<code>time</code>, <code>difftime</code>, <code>clock</code>, <code>CLOCKS_PER_SEC</code>), và <code>&lt;ctype.h&gt;</code> (nhóm <code>is*</code> trả khác 0, nhóm <code>to*</code> trả ký tự đã đổi).</li>
<li>Luôn nghĩ theo <strong>hàng đợi bộ đệm nhập</strong>: hứng <code>getchar()</code> bằng <code>int</code>, chặn <code>EOF</code> đầu tiên, kiểm giá trị trả về của <code>scanf</code>, và dọn rác bằng <code>clear()</code> khả chuyển hoặc <code>" %c"</code> / <code>%*c</code> — tuyệt đối không dùng <code>fflush(stdin)</code>.</li>
<li>Phân biệt rõ <code>scanf</code> và <code>printf</code>: trong <code>scanf</code>, biến <code>double</code> bắt buộc dùng <code>%lf</code>; trong <code>printf</code>, độ rộng luôn là <em>tối thiểu</em> (không cắt số), cờ luôn đứng trước độ rộng, và <code>printf</code> trả về đúng số ký tự đã gửi.</li>
<li>Chỉ gieo hạt <code>srand((unsigned)time(NULL))</code> đúng một lần trước vòng lặp, nhớ cộng <code>+ 1</code> khi sinh số nguyên trong <code>[a, b]</code>, nhớ ép kiểu <code>(double)</code> trước phép chia khi sinh số thực và khi đổi nhịp <code>clock()</code> sang giây.</li>
<li>Bước tiếp theo: làm <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-progress-test-1">Progress Test 1</a> để kiểm tra tổng hợp, luyện thêm trên <a href="/code-lab/c?ref=%2Fcourses%2Fprogramming-fundamentals%2Flearn&amp;reflabel=PRF192%20%E2%80%94%20C%C6%A1%20s%E1%BB%9F%20l%E1%BA%ADp%20tr%C3%ACnh">Code Lab C của PRF192</a>, đọc sâu hơn ở <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-n1-1-debug">Bài N1.1 — Gỡ lỗi bằng printf</a> &amp; <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-n1-2-loi-kinh-dien">Bài N1.2 — 10 lỗi C kinh điển</a> (cùng khoá <a href="/courses/debug-co-phuong-phap">Debug có phương pháp</a>), rồi tiến vào <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-1-mang-1-chieu">Chương 8 — Mảng &amp; Struct</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-1-file">Chương 10 — Tệp tin</a> (nơi toàn bộ kỹ năng <code>scanf</code>/<code>printf</code> quay lại dưới tên <code>fscanf</code>/<code>fprintf</code>!).</li>
</ul>

<a class="link-card" href="https://en.cppreference.com/w/c" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">cppreference — Tài liệu chuẩn thư viện C (C11)</span><span class="lc-sub">Tra cứu chính thức nguyên mẫu, giá trị trả về và lỗi miền xác định của &lt;stdlib.h&gt;, &lt;math.h&gt;, &lt;time.h&gt; và &lt;ctype.h&gt;.</span></span>
</a>
<a class="link-card" href="https://en.cppreference.com/w/c/io/fscanf" target="_blank" rel="noopener">
  <span class="lc-ico">📥</span>
  <span class="lc-body"><span class="lc-title">cppreference — Họ hàm scanf / fscanf</span><span class="lc-sub">Đặc tả đầy đủ về conversion specifier, quy tắc bỏ khoảng trắng, chặn gán %*c và giá trị trả về.</span></span>
</a>
<a class="link-card" href="https://en.cppreference.com/w/c/io/fprintf" target="_blank" rel="noopener">
  <span class="lc-ico">📤</span>
  <span class="lc-body"><span class="lc-title">cppreference — Họ hàm printf / fprintf</span><span class="lc-sub">Văn phạm chi tiết của cờ định dạng (-, 0, +), độ rộng tối thiểu, độ chính xác, tham số động * và bộ bổ nghĩa cỡ.</span></span>
</a>
<a class="link-card" href="https://gcc.gnu.org/onlinedocs/gcc/Warning-Options.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Sổ tay GCC — Các cờ cảnh báo (-Wall, -Wextra, -Wformat)</span><span class="lc-sub">Cách bật cảnh báo trình biên dịch để bắt sớm lỗi lệch kiểu scanf/printf và lỗi thiếu header trước khi chạy.</span></span>
</a>
</div>
`,
};
