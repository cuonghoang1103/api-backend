/**
 * PRF192 — 🧪 Lab 5 — Modular LabFlow Toolkit: Functions, Prototypes, Scope & Call Stack / 🧪 Lab 5 — Tách module cho LabFlow: Hàm, Prototype, Scope & Ngăn xếp
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-prf192/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (soat/prf192-lab-5.v*.md). Ghép bằng ghep-lab-academy.mjs 2026-12-06T22:49.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-prf192/chay/prf192-lab-5/. SINH LẠI bằng ghep.mjs của làn — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 5 — Modular LabFlow Toolkit: Functions, Prototypes, Scope & Call Stack|||🧪 Lab 5 — Tách module cho LabFlow: Hàm, Prototype, Scope & Ngăn xếp",
  slug: "prf192-lab-5",
  type: 'EXERCISE',
  description: "Buổi luyện thực hành kiểu đề PE chấm máy cho Chương 5 PRF192: 5 bài C tách hàm cho LabFlow, thí nghiệm đo thật Data/Stack/static/shadowing, máy chấm cham.sh và nhiệm vụ cứu 6 lỗi kinh điển bằng bảng vết đa khung.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Practical Lab · Functions &amp; Modularity (PE Drill)</span>
<h2>Break LabFlow into clean C modules: functions, prototypes, call stack, scope &amp; debugging</h2>
<p class="lead">Packing an entire program into one 200-line <code>main()</code> still compiles — until a machine-graded 85-minute Practical Exam (PE) or a real team ticket asks you to reuse logic, trace a multi-function call, or explain why <code>swap(a, b)</code> left your variables untouched. In this hands-on lab, you will decompose four LabFlow console utilities into high-cohesion, low-coupling C functions, inspect real Data vs. Stack addresses in RAM, and rescue a broken teammate file with 6 classic Chapter 5 bugs.</p>

<h3>🎬 Scenario</h3>
<p>Two real goals meet here. First, your <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-final-exam-pe">PRF192 Practical Exam (PE)</a> runs 85 minutes (30% of the course, coursework grade) and evaluates CLO2–CLO8 under machine grading — specifically <strong>CLO4</strong>: decomposing tasks into functions with proper prototypes, definitions, arguments, return values, and a menu loop. Second, your team is expanding the console prototype of <strong>LabFlow</strong> (FPTU lab room booking and IoT device lending). After Lab 4, every utility is still stuffed inside <code>main()</code>; before moving to pointers (Chapter 6) and arrays/structs (Chapter 8), you must refactor each feature into clean, reusable modules.</p>
<p>Review all Chapter 5 foundation lessons before starting: <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-0a-slides-module-cohesion-coupling">5.0a — Modules, structured design, cohesion &amp; coupling</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-0b-slides-ham-c-prototype">5.0b — Defining, calling &amp; prototyping C functions</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-0c-slides-stack-scope-walkthrough">5.0c — Call stack, pass by value, scope &amp; walkthroughs</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-1-module">5.1 — Modular thinking</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-2-ham">5.2 — Functions &amp; parameters</a>, and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-3-scope">5.3 — Variable scope &amp; built-in vs. user-defined functions</a>. This lab uses brand-new LabFlow scenarios and does <strong>not</strong> repeat <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-workshop2">Workshop 2</a> (complete Workshop 2 separately for extra menu-function practice). Estimated time: <strong>75–90 minutes</strong>.</p>

<div class="callout ok"><p><strong>Everyday mental models before you code:</strong></p>
<ul>
<li><strong>High cohesion &amp; low coupling:</strong> Think of a restaurant kitchen divided into stations — one chef washes, one chops, one cooks (<em>one verb per station = functional cohesion</em>), passing ingredients on clean trays (<em>parameters &amp; return values = data coupling</em>) instead of everyone reaching into one shared pot (<em>global variables = common coupling</em>).</li>
<li><strong>Pass by value &amp; stack frame:</strong> Calling a C function hands the callee a <strong>photocopy</strong> of your loan slip, never the original. The callee can scribble all over its photocopy inside its own stack frame; when the function returns, that photocopy is shredded and your original variable in <code>main()</code> is untouched.</li>
<li><strong>Local <code>static</code> variable:</strong> Think of a ticket-numbering stamp locked inside one counter's drawer. Between customers it remembers the last number (<em>extent = whole program</em>), yet no other counter can reach into that drawer and tamper with it (<em>scope = inside that function only</em>).</li>
</ul></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1 · q1.c</span><span class="lz-t">Circuit power module</span><span class="lz-d">4 prototypes above <code>main</code>, <code>double</code> math, function calling function, loop reuse.</span></div>
<div class="lz-step"><span class="lz-k">Task 2 · q2.c</span><span class="lz-t">LabFlow date validator</span><span class="lz-d">3-layer decomposition (<code>isLeapYear</code> → <code>daysInMonth</code> → <code>dayOfYear</code>) with the true leap-year rule.</span></div>
<div class="lz-step"><span class="lz-k">Task 3 · q3.c</span><span class="lz-t">IoT diagnostic menu</span><span class="lz-d"><code>do-while</code> menu dispatching <code>gcd</code>/<code>lcm</code> (overflow-safe), <code>isPrime</code>/<code>printFirstPrimes</code>, and <code>isPowerOf2</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 4 · q4.c + probe</span><span class="lz-t">Static IDs &amp; RAM probe</span><span class="lz-d">Local <code>static</code> sequence without globals + live Data/Stack, pass-by-value, and shadowing experiment.</span></div>
<div class="lz-step"><span class="lz-k">Task 5 · q5.c</span><span class="lz-t">6-bug rescue &amp; trace</span><span class="lz-d">Fix 3 compiler-caught errors/warnings (Wave 1), then trace 3 silent logic bugs with a multi-frame table (Wave 2).</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>By the end of this lab, you can verify each of these core Chapter 5 skills:</p>
<ul>
<li>I can apply the noun/verb analysis method to break a PE problem into cohesive functions with clear prototypes (including parameter names and <code>(void)</code> for parameterless functions) and zero global variables.</li>
<li>I can build multi-level function calls (<code>calcTotalResistance</code> → <code>calcParallel</code>, <code>dayOfYear</code> → <code>daysInMonth</code> → <code>isLeapYear</code>, <code>lcm</code> → <code>gcd</code>) and keep <code>main()</code> short like a table of contents.</li>
<li>I can explain and demonstrate <strong>pass by value</strong>, <strong>stack frame push/pop</strong>, <strong>extent vs. scope</strong> (<code>auto</code> vs. <code>static</code> local vs. global), and <strong>variable shadowing</strong> using real memory addresses and outputs.</li>
<li>I can diagnose compiler errors/warnings (missing prototype, <code>return</code> value inside <code>void</code>, missing <code>return</code> in non-void under <code>-Wall -Wextra</code>) and build a <strong>multi-frame walkthrough table</strong> to catch silent bugs (integer division, swapped argument positions, pass-by-value swap failure).</li>
</ul>
<div class="callout ok"><p><strong>Done when (whole lab):</strong></p><ul>
<li>All five task files <code>q1.c</code>–<code>q5.c</code> and <code>stack_probe.c</code> compile cleanly with <code>-std=c11 -Wall -Wextra</code> (<strong>0 errors, 0 warnings</strong>) and contain <strong>no global variables</strong> in <code>q1.c</code>–<code>q5.c</code>.</li>
<li>Running <code>bash cham.sh</code> reports <code>KET QUA: 16/16 test DAT</code> (on Windows without Git Bash: all 5 executables <code>q1.exe</code>–<code>q5.exe</code> compile with 0 warnings and match all 16 <code>tests&#92;*.ans</code> files line by line via <code>fc</code> — see Setup below).</li>
<li>Running <code>./stack_probe</code> confirms all 4 live observations (Data vs. Stack addresses, 4 distinct addresses in <code>brokenSwap</code>, <code>auto=1</code> vs. <code>static=1..3</code>, and <code>g_level</code> preserved at <code>100</code> after <code>showShadow()</code>).</li>
</ul></div>

<h3>🧰 Setup</h3>
<p>You need a C11 compiler (Dev-C++ / MinGW-w64 or VS Code + MinGW-w64 on Windows, Xcode Command Line Tools <code>gcc</code>/<code>clang</code> on macOS, or GCC on Linux). If your compiler is not installed yet, follow <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-0-5-cai-dat-moi-truong">Lesson 0.5 — Installing Dev-C++ / VS Code</a> and verify <code>gcc --version</code>.</p>
<p class="note-ct">All reference solutions, compiler diagnostics, and outputs in this lab were compiled and executed for real on the authoring machine (macOS arm64, Apple clang 21.0.0, where <code>gcc</code> maps to clang). On Windows GCC/MinGW (Dev-C++) or Linux GCC, error/warning wording differs and some diagnostics may appear in a different order — if a warning looks different on GCC, rely on reading the code carefully and building your trace table. Note also: when redirecting input with <code>&lt; tests/q1-1.in</code>, typed input is <em>not</em> echoed on screen; when typing manually, you will see your own keystrokes too. This lab stays strictly within Chapter 5 (only <code>&lt;stdio.h&gt;</code>; no pointer modification, no <code>&lt;math.h&gt;</code>, no arrays, no strings, no files — those arrive in Chapters 6–10).</p>

<p><strong>Step 1 — Create the entire starter kit in your terminal</strong> (macOS Terminal, Linux Terminal, or <strong>Git Bash</strong> on Windows). Copy and run this single command block — it creates <code>khoi-dau/</code> containing <code>cham.sh</code>, <code>q1.c</code>–<code>q5.c</code>, <code>stack_probe.c</code>, and all 16 test pairs (<code>tests/q1-1.in</code>..<code>q5-3.ans</code>):</p>
<pre><code class="language-bash">mkdir -p khoi-dau/tests &amp;&amp; cd khoi-dau
cat &gt; cham.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
# May cham nho kieu PE cho Lab chuong 5 (chay tren macOS / Linux / Git Bash Windows)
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
#include &lt;stdio.h&gt;

/* TODO 1: Khai bao 4 nguyen mau ham (prototype) co ten tham so ro rang:
 *   int isValidCircuit(double r1, double r2, double rLoad, double v);
 *   double calcParallel(double r1, double r2);
 *   double calcTotalResistance(double r1, double r2, double rLoad);
 *   double calcPower(double v, double totalR);
 */

int main(void) {
    int n, i;
    int validCount = 0;

    if (scanf("%d", &amp;n) != 1 || n &lt; 1 || n &gt; 50) {
        return 0;
    }

    for (i = 1; i &lt;= n; i++) {
        double r1, r2, rLoad, v;
        if (scanf("%lf %lf %lf %lf", &amp;r1, &amp;r2, &amp;rLoad, &amp;v) != 4) {
            break;
        }

        /* TODO 2: Goi isValidCircuit(r1, r2, rLoad, v).
         * - Neu tra ve 0: in "Case %d: INVALID&#92;n"
         * - Neu tra ve 1: tang validCount, tinh totalR, current = v / totalR, power,
         *   roi in "Case %d: R=%.2f I=%.2f P=%.2f&#92;n"
         */
        (void)r1;
        (void)r2;
        (void)rLoad;
        (void)v;
    }

    printf("Valid circuits: %d/%d&#92;n", validCount, n);
    return 0;
}

/* TODO 3: Dinh nghia 4 ham ben duoi main (khong dung bien toan cuc, khong scanf/printf ben trong ham tinh) */
EOF
cat &gt; q2.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;

/* Prototype san theo quy tac phong cach Chuong 5 */
int isLeapYear(int y);
int daysInMonth(int m, int y);
int isValidDate(int d, int m, int y);
int dayOfYear(int d, int m, int y);

int main(void) {
    int d, m, y, duration;

    if (scanf("%d %d %d %d", &amp;d, &amp;m, &amp;y, &amp;duration) != 4) {
        return 0;
    }

    /* TODO 1: Neu !isValidDate(d, m, y) hoac duration &lt; 1 || duration &gt; 30:
     * in "INVALID_BOOKING&#92;n" va return 0;
     * Nguoc lai tinh doy = dayOfYear(d, m, y), totalDays = isLeapYear(y) ? 366 : 365,
     * daysLeft = totalDays - doy, va in 4 dong theo dung dac ta.
     */
    (void)d;
    (void)m;
    (void)y;
    (void)duration;

    return 0;
}

int isLeapYear(int y) {
    /* TODO 2: Cong thuc nam nhuan DUNG (canh giac 1900 khong nhuan, 2000 nhuan) */
    (void)y;
    return 0;
}

int daysInMonth(int m, int y) {
    /* TODO 3: Tra 28/29 cho thang 2 (goi isLeapYear), 30 cho 4/6/9/11, 31 cho thang con lai, 0 neu m ngoai 1..12 */
    (void)m;
    (void)y;
    return 0;
}

int isValidDate(int d, int m, int y) {
    /* TODO 4: Kiem y &gt;= 1, 1 &lt;= m &lt;= 12, 1 &lt;= d &lt;= daysInMonth(m, y) */
    (void)d;
    (void)m;
    (void)y;
    return 0;
}

int dayOfYear(int d, int m, int y) {
    /* TODO 5: Cong so ngay cua cac thang 1..(m-1) bang cach goi daysInMonth(i, y), roi cong d */
    (void)d;
    (void)m;
    (void)y;
    return 0;
}
EOF
cat &gt; q3.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;

int gcd(int a, int b);
int lcm(int a, int b);
int isPrime(int value);
void printFirstPrimes(int k);
int isPowerOf2(int n);

int main(void) {
    int choice = 0;

    do {
        if (scanf("%d", &amp;choice) != 1) {
            choice = 0;
        } else {
            switch (choice) {
                case 1: {
                    int a, b;
                    if (scanf("%d %d", &amp;a, &amp;b) != 2) {
                        choice = 0;
                    } else {
                        /* TODO 1: Kiem a &lt;= 0 || b &lt;= 0 -&gt; "INVALID_INPUT&#92;n", nguoc lai in "GCD=%d LCM=%d&#92;n" */
                        (void)a;
                        (void)b;
                    }
                    break;
                }
                case 2: {
                    int k;
                    if (scanf("%d", &amp;k) != 1) {
                        choice = 0;
                    } else {
                        /* TODO 2: Kiem k &lt; 1 || k &gt; 50 -&gt; "INVALID_INPUT&#92;n", nguoc lai goi printFirstPrimes(k) */
                        (void)k;
                    }
                    break;
                }
                case 3: {
                    int n;
                    if (scanf("%d", &amp;n) != 1) {
                        choice = 0;
                    } else {
                        /* TODO 3: Goi isPowerOf2(n) -&gt; in "POWER_OF_2&#92;n" hoac "NOT_POWER_OF_2&#92;n" */
                        (void)n;
                    }
                    break;
                }
                case 0:
                    printf("BYE&#92;n");
                    break;
                default:
                    printf("INVALID_CHOICE&#92;n");
                    break;
            }
        }
    } while (choice != 0);

    return 0;
}

int gcd(int a, int b) {
    /* TODO 4: Thuat toan Euclid */
    (void)a;
    (void)b;
    return 1;
}

int lcm(int a, int b) {
    /* TODO 5: Chia truoc nhan sau de tranh tran int */
    (void)a;
    (void)b;
    return 0;
}

int isPrime(int value) {
    /* TODO 6: Tra 0 neu value &lt; 2; kiem uoc i*i &lt;= value */
    (void)value;
    return 0;
}

void printFirstPrimes(int k) {
    /* TODO 7: In k so nguyen to dau cach nhau dung 1 dau cach, KHONG co dau cach thua cuoi dong, ket thuc bang '&#92;n' */
    (void)k;
}

int isPowerOf2(int n) {
    /* TODO 8: Chan n &gt; 0 va dung (n &amp; (n - 1)) == 0 (chu y cap ngoac quanh phep &amp;) */
    (void)n;
    return 0;
}
EOF
cat &gt; q4.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;

/* KHONG duoc khai bao bien toan cuc trong bai nay! */
int nextSessionId(void);
int clampScore(int val, int minVal, int maxVal);
int applyDelta(int score, int delta);
void printSession(int id, int before, int after);

int main(void) {
    int initScore;
    int score;
    int delta;
    int sessionCount = 0;

    if (scanf("%d", &amp;initScore) != 1) {
        return 0;
    }

    /* TODO 1: Kep initScore vao [0, 100] bang clampScore */
    score = initScore;

    while (scanf("%d", &amp;delta) == 1 &amp;&amp; delta != 0) {
        /* TODO 2:
         * - Lay ma phien moi bang nextSessionId()
         * - Luu oldScore = score
         * - Cap nhat score = applyDelta(score, delta)
         * - Goi printSession(id, oldScore, score)
         * - Tang sessionCount
         */
    }

    printf("Summary: sessions=%d final_score=%d&#92;n", sessionCount, score);
    return 0;
}

int nextSessionId(void) {
    /* TODO 3: Dung bien cuc bo static khoi tao 1000, tang 1 moi lan goi va tra ve */
    return 1000;
}

int clampScore(int val, int minVal, int maxVal) {
    /* TODO 4: Kep val trong [minVal, maxVal] */
    (void)minVal;
    (void)maxVal;
    return val;
}

int applyDelta(int score, int delta) {
    /* TODO 5: Goi clampScore(score + delta, 0, 100) */
    (void)delta;
    return score;
}

void printSession(int id, int before, int after) {
    /* TODO 6: In "Session #%d: %d -&gt; %d&#92;n" */
    (void)id;
    (void)before;
    (void)after;
}
EOF
cat &gt; stack_probe.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;

/* Chuong trinh thi nghiem Nhiem vu 4B: quan sat Data vs Stack, Pass by Value,
 * auto vs static va Shadowing ("Local first, Global later").
 * Khong can sua ma - bien dich va chay:
 *   gcc -std=c11 -Wall -Wextra -o stack_probe stack_probe.c &amp;&amp; ./stack_probe
 */

int g_level = 100;

void inspectFrame(int param) {
    int localVar = param + 1;
    printf("  inside inspectFrame: &amp;param=%p &amp;localVar=%p&#92;n",
           (void *)&amp;param, (void *)&amp;localVar);
}

void brokenSwap(int a, int b) {
    int temp = a;
    a = b;
    b = temp;
    printf("  inside brokenSwap : a=%d b=%d (&amp;a=%p &amp;b=%p)&#92;n",
           a, b, (void *)&amp;a, (void *)&amp;b);
}

int countAuto(void) {
    int c = 0;
    c++;
    return c;
}

int countStatic(void) {
    static int c = 0;
    c++;
    return c;
}

void showShadow(void) {
    int g_level = 7; /* che bien toan cuc ben trong showShadow */
    printf("  inside showShadow : g_level=%d (local wins)&#92;n", g_level);
}

int main(void) {
    int mainVal = 42;
    int a = 5, b = 8;
    int i;

    printf("[1] Memory segments (Data vs Stack):&#92;n");
    printf("  main: &amp;g_level=%p (Data) &amp;mainVal=%p (Stack)&#92;n",
           (void *)&amp;g_level, (void *)&amp;mainVal);
    inspectFrame(mainVal);

    printf("[2] Pass by value (brokenSwap):&#92;n");
    printf("  before brokenSwap : a=%d b=%d (&amp;a=%p &amp;b=%p)&#92;n",
           a, b, (void *)&amp;a, (void *)&amp;b);
    brokenSwap(a, b);
    printf("  after  brokenSwap : a=%d b=%d (unchanged in main)&#92;n", a, b);

    printf("[3] Extent (auto vs static):&#92;n");
    for (i = 1; i &lt;= 3; i++) {
        printf("  call %d: auto=%d static=%d&#92;n", i, countAuto(), countStatic());
    }

    printf("[4] Scope &amp; Shadowing (Local first, Global later):&#92;n");
    printf("  before showShadow : g_level=%d&#92;n", g_level);
    showShadow();
    printf("  after  showShadow : g_level=%d (global untouched)&#92;n", g_level);

    return 0;
}
EOF
cat &gt; q5.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;

/* Tep hong co y cho Nhiem vu 5: chua 6 loi kinh dien Chuong 5.
 * Hay bien dich voi -std=c11 -Wall -Wextra de chan Dot 1,
 * sau do chay bash cham.sh q5 va dung bang vet da khung de san Dot 2.
 * Luu y: tren GCC/Dev-C++, cau chu loi/canh bao co the khac Apple clang.
 */

int weightedScore(int core, int bonus, int penalty);
void trySwap(int a, int b);
void printReport(double avg, int weighted, int lowVal, int highVal);

int main(void) {
    int core, bonus, penalty;
    int lowVal, highVal;
    double avg;
    int weighted;

    if (scanf("%d %d %d", &amp;core, &amp;bonus, &amp;penalty) != 3) {
        return 0;
    }

    avg = avgThree(core, bonus, penalty);
    weighted = weightedScore(bonus, core, penalty);

    lowVal = core;
    highVal = penalty;
    if (lowVal &gt; highVal) {
        trySwap(lowVal, highVal);
    }

    printReport(avg, weighted, lowVal, highVal);
    return 0;
}

double avgThree(int a, int b, int c) {
    return (a + b + c) / 3;
}

int weightedScore(int core, int bonus, int penalty) {
    int result = (2 * core + bonus - penalty) / 3;
    (void)result;
}

void trySwap(int a, int b) {
    int temp = a;
    a = b;
    b = temp;
}

void printReport(double avg, int weighted, int lowVal, int highVal) {
    printf("Average: %.2f&#92;n", avg);
    printf("Weighted: %d&#92;n", weighted);
    printf("Range(core, penalty): %d..%d&#92;n", lowVal, highVal);
    return 0;
}
EOF
cat &gt; tests/q1-1.ans &lt;&lt;'EOF'
Case 1: R=6.00 I=2.00 P=24.00
Case 2: R=11.67 I=2.06 P=49.37
Case 3: INVALID
Valid circuits: 2/3
EOF
cat &gt; tests/q1-1.in &lt;&lt;'EOF'
3
6 6 3 12
10 20 5 24
0 10 5 12
EOF
cat &gt; tests/q1-2.ans &lt;&lt;'EOF'
Case 1: R=5.00 I=2.00 P=20.00
Case 2: R=10.00 I=2.00 P=40.00
Valid circuits: 2/2
EOF
cat &gt; tests/q1-2.in &lt;&lt;'EOF'
2
12 4 2 10
8 8 6 20
EOF
cat &gt; tests/q1-3.ans &lt;&lt;'EOF'
Case 1: INVALID
Case 2: INVALID
Valid circuits: 0/2
EOF
cat &gt; tests/q1-3.in &lt;&lt;'EOF'
2
-5 10 2 12
6 6 3 0
EOF
cat &gt; tests/q2-1.ans &lt;&lt;'EOF'
Leap year: YES
Day of year: 60
Days left in year: 306
Crosses year end: NO
EOF
cat &gt; tests/q2-1.in &lt;&lt;'EOF'
29 2 2024 5
EOF
cat &gt; tests/q2-2.ans &lt;&lt;'EOF'
INVALID_BOOKING
EOF
cat &gt; tests/q2-2.in &lt;&lt;'EOF'
29 2 1900 3
EOF
cat &gt; tests/q2-3.ans &lt;&lt;'EOF'
Leap year: YES
Day of year: 360
Days left in year: 6
Crosses year end: YES
EOF
cat &gt; tests/q2-3.in &lt;&lt;'EOF'
25 12 2000 10
EOF
cat &gt; tests/q2-4.ans &lt;&lt;'EOF'
INVALID_BOOKING
EOF
cat &gt; tests/q2-4.in &lt;&lt;'EOF'
31 4 2025 2
EOF
cat &gt; tests/q3-1.ans &lt;&lt;'EOF'
GCD=12 LCM=720
2 3 5 7 11
POWER_OF_2
NOT_POWER_OF_2
BYE
EOF
cat &gt; tests/q3-1.in &lt;&lt;'EOF'
1 48 180
2 5
3 16
3 12
0
EOF
cat &gt; tests/q3-2.ans &lt;&lt;'EOF'
GCD=10000 LCM=300000
INVALID_INPUT
2
INVALID_INPUT
NOT_POWER_OF_2
POWER_OF_2
POWER_OF_2
INVALID_CHOICE
BYE
EOF
cat &gt; tests/q3-2.in &lt;&lt;'EOF'
1 50000 60000
1 -4 10
2 1
2 0
3 0
3 1
3 1024
9
0
EOF
cat &gt; tests/q3-3.ans &lt;&lt;'EOF'
2 3 5 7 11 13 17 19 23 29
BYE
EOF
cat &gt; tests/q3-3.in &lt;&lt;'EOF'
2 10
0
EOF
cat &gt; tests/q4-1.ans &lt;&lt;'EOF'
Session #1001: 80 -&gt; 95
Session #1002: 95 -&gt; 100
Session #1003: 100 -&gt; 70
Summary: sessions=3 final_score=70
EOF
cat &gt; tests/q4-1.in &lt;&lt;'EOF'
80
15 10 -30 0
EOF
cat &gt; tests/q4-2.ans &lt;&lt;'EOF'
Session #1001: 10 -&gt; 0
Session #1002: 0 -&gt; 5
Summary: sessions=2 final_score=5
EOF
cat &gt; tests/q4-2.in &lt;&lt;'EOF'
10
-25 5 0
EOF
cat &gt; tests/q4-3.ans &lt;&lt;'EOF'
Summary: sessions=0 final_score=100
EOF
cat &gt; tests/q4-3.in &lt;&lt;'EOF'
120
0
EOF
cat &gt; tests/q5-1.ans &lt;&lt;'EOF'
Average: 61.67
Weighted: 61
Range(core, penalty): 40..80
EOF
cat &gt; tests/q5-1.in &lt;&lt;'EOF'
80 65 40
EOF
cat &gt; tests/q5-2.ans &lt;&lt;'EOF'
Average: 6.00
Weighted: 3
Range(core, penalty): 5..7
EOF
cat &gt; tests/q5-2.in &lt;&lt;'EOF'
5 6 7
EOF
cat &gt; tests/q5-3.ans &lt;&lt;'EOF'
Average: 75.67
Weighted: 66
Range(core, penalty): 62..95
EOF
cat &gt; tests/q5-3.in &lt;&lt;'EOF'
95 70 62
EOF</code></pre>

<p><strong>On Windows without Git Bash (Dev-C++ / Command Prompt):</strong> Create folder <code>khoi-dau</code> and subfolder <code>khoi-dau&#92;tests</code>, then create each file above in Dev-C++ or Notepad and paste its exact content between <code>&lt;&lt;'EOF'</code> and <code>EOF</code>. You do <em>not</em> have to type the 16 test cases by hand: compile with <code>gcc -std=c11 -Wall -Wextra -o q1.exe q1.c</code>, then redirect input/output and compare automatically with Windows <code>fc</code>, for example: <code>q1.exe &lt; tests&#92;q1-1.in &gt; out.txt &amp; fc out.txt tests&#92;q1-1.ans</code> (repeat for each <code>qX-k.in</code> / <code>qX-k.ans</code> pair). <strong>Done-when equivalent on Windows without Git Bash:</strong> wherever a task says <code>bash cham.sh qX</code> prints <code>KET QUA: n/n test DAT</code> (or <code>16/16 test DAT</code> overall), you pass when <code>gcc -std=c11 -Wall -Wextra</code> reports 0 errors and 0 warnings and <code>fc</code> reports <code>no differences encountered</code> on every test pair for that task (all 16 pairs for the whole lab).</p>

<p><strong>Starter directory layout:</strong></p>
<pre><code class="language-text">khoi-dau/
├── cham.sh            # Local PE-style grader (compile -std=c11 -Wall -Wextra + diff)
├── q1.c               # Task 1: LabFlow circuit resistance &amp; power (4 functions)
├── q2.c               # Task 2: LabFlow booking date &amp; leap-year validator (4 functions)
├── q3.c               # Task 3: IoT diagnostic do-while menu (5 functions)
├── q4.c               # Task 4A: Static session ID &amp; trust score (4 functions, no globals)
├── stack_probe.c      # Task 4B: Live RAM segments, pass-by-value, static &amp; shadowing lab
├── q5.c               # Task 5: Broken teammate file (6 classic Chapter 5 bugs)
└── tests/             # 16 test pairs (q1-1..q1-3, q2-1..q2-4, q3-1..q3-3, q4-1..q4-3, q5-1..q5-3)</code></pre>

<p><strong>Quick check of <code>cham.sh</code>:</strong> Run <code>bash cham.sh q1</code> before editing anything — it should compile cleanly and fail tests because the <code>TODO</code> blocks are not implemented yet. Now work through Tasks 1 to 5 in order.</p>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Module decomposition for LabFlow power circuits (<code>q1.c</code>)</h4>
<p><strong>Why this task:</strong> Practises the 4-step module identification process and functional cohesion / data coupling from <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-0a-slides-module-cohesion-coupling">5.0a</a> plus prototype placement, <code>double</code> return values, and calling a function repeatedly inside a loop from <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-0b-slides-ham-c-prototype">5.0b (slides 28–45)</a>. Instead of mixing <code>scanf</code>/<code>printf</code> inside math helpers (the anti-pattern on slide 15), every calculation function receives pure inputs via parameters and returns one result.</p>
<p><strong>Specification:</strong> A LabFlow IoT bench power circuit has two parallel resistors <code>r1</code>, <code>r2</code> (Ohm) connected in series with a load resistor <code>rLoad</code> (Ohm) under supply voltage <code>v</code> (Volt). Given <code>n</code> circuits (<code>1 &lt;= n &lt;= 50</code>), read <code>n</code> lines of four <code>double</code> values <code>r1 r2 rLoad v</code>. You <strong>must</strong> declare prototypes above <code>main</code> (with parameter names) and define these 4 functions below <code>main</code>:</p>
<ul>
<li><code>int isValidCircuit(double r1, double r2, double rLoad, double v)</code> — returns <code>1</code> if all four values are strictly greater than <code>0.0</code>, else <code>0</code> (following the Chapter 5 testing convention: check every FALSE case and return <code>0</code>, otherwise return <code>1</code>).</li>
<li><code>double calcParallel(double r1, double r2)</code> — returns equivalent parallel resistance <code>(r1 * r2) / (r1 + r2)</code> (equivalent to <code>1.0 / (1.0/r1 + 1.0/r2)</code> for positive resistances).</li>
<li><code>double calcTotalResistance(double r1, double r2, double rLoad)</code> — calls <code>calcParallel(r1, r2)</code> and adds <code>rLoad</code>.</li>
<li><code>double calcPower(double v, double totalR)</code> — returns power <code>(v * v) / totalR</code>.</li>
</ul>
<p>For each circuit <code>i</code> (from <code>1</code> to <code>n</code>), if invalid print <code>Case %d: INVALID</code>; if valid compute <code>totalR</code>, <code>I = v / totalR</code>, and <code>P = calcPower(v, totalR)</code> and print <code>Case %d: R=%.2f I=%.2f P=%.2f</code>. Finish with <code>Valid circuits: %d/%d</code>. Do not use any global variable.</p>
<p><strong>Sample input (<code>tests/q1-1.in</code>):</strong></p>
<pre><code class="language-text">3
6 6 3 12
10 20 5 24
0 10 5 12</code></pre>
<p><strong>Expected output (real run of reference solution):</strong></p>
<div class="out">Case 1: R=6.00 I=2.00 P=24.00
Case 2: R=11.67 I=2.06 P=49.37
Case 3: INVALID
Valid circuits: 2/3</div>
<p><strong>Compile &amp; grade command:</strong></p>
<pre><code class="language-bash">bash cham.sh q1</code></pre>
<p><strong>Done when:</strong> <code>bash cham.sh q1</code> prints <code>KET QUA: 3/3 test DAT</code> with 0 compiler warnings (on Windows without Git Bash: 0 warnings and all 3 outputs match <code>tests&#92;q1-1.ans</code>..<code>q1-3.ans</code> via <code>fc</code>), all 4 prototypes appear above <code>main</code>, and none of the 4 helper functions calls <code>scanf</code> or <code>printf</code>.</p>

<h4>Task 2 — Multi-layer LabFlow booking date validator (<code>q2.c</code>)</h4>
<p><strong>Why this task:</strong> Practises multi-level function calls (<code>main</code> → <code>isValidDate</code> / <code>dayOfYear</code> → <code>daysInMonth</code> → <code>isLeapYear</code>) from <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-0c-slides-stack-scope-walkthrough">5.0c (slide 68)</a> and guards you against a real bug printed on slide 68 (the wrong leap-year formula that misclassifies century years like <code>1900</code>).</p>
<p><strong>Specification:</strong> Read four integers <code>d m y duration</code> (day, month, year — note Vietnamese <strong>d m y</strong> order, not US <code>m d y</code>! — plus loan length <code>duration</code> in days). Implement the 4 prototyped functions below <code>main</code>:</p>
<ul>
<li><code>int isLeapYear(int y)</code> — returns <code>1</code> if <code>(y % 4 == 0 &amp;&amp; y % 100 != 0) || (y % 400 == 0)</code>, else <code>0</code>.</li>
<li><code>int daysInMonth(int m, int y)</code> — returns <code>0</code> if <code>m &lt; 1 || m &gt; 12</code>; <code>29</code> or <code>28</code> for month <code>2</code> by calling <code>isLeapYear(y)</code>; <code>30</code> for months <code>4, 6, 9, 11</code>; and <code>31</code> otherwise.</li>
<li><code>int isValidDate(int d, int m, int y)</code> — returns <code>1</code> only when <code>y &gt;= 1</code>, <code>1 &lt;= m &lt;= 12</code>, and <code>1 &lt;= d &lt;= daysInMonth(m, y)</code>.</li>
<li><code>int dayOfYear(int d, int m, int y)</code> — sums <code>daysInMonth(i, y)</code> for <code>i = 1..m-1</code> and adds <code>d</code>.</li>
</ul>
<p>In <code>main()</code>: if <code>!isValidDate(d, m, y) || duration &lt; 1 || duration &gt; 30</code>, print <code>INVALID_BOOKING</code> and exit. Otherwise compute <code>totalDays = isLeapYear(y) ? 366 : 365</code>, <code>doy = dayOfYear(d, m, y)</code>, <code>daysLeft = totalDays - doy</code>, and print 4 exact lines (where <code>Crosses year end</code> is <code>YES</code> if <code>doy + duration &gt; totalDays</code>, else <code>NO</code>).</p>
<p><strong>Sample input 1 (<code>tests/q2-1.in</code>) and output:</strong></p>
<pre><code class="language-text">29 2 2024 5</code></pre>
<div class="out">Leap year: YES
Day of year: 60
Days left in year: 306
Crosses year end: NO</div>
<p><strong>Sample input 2 — century year trap (<code>tests/q2-2.in</code>) and output:</strong></p>
<pre><code class="language-text">29 2 1900 3</code></pre>
<div class="out">INVALID_BOOKING</div>
<p><strong>Sample input 3 — year-end crossing in 2000 (<code>tests/q2-3.in</code>) and output:</strong></p>
<pre><code class="language-text">25 12 2000 10</code></pre>
<div class="out">Leap year: YES
Day of year: 360
Days left in year: 6
Crosses year end: YES</div>
<p><strong>Done when:</strong> <code>bash cham.sh q2</code> prints <code>KET QUA: 4/4 test DAT</code> with 0 warnings (on Windows without Git Bash: 0 warnings and all 4 outputs match <code>tests&#92;q2-1.ans</code>..<code>q2-4.ans</code> via <code>fc</code>), rejecting <code>29 2 1900</code> while accepting <code>25 12 2000</code>.</p>

<h4>Task 3 — LabFlow IoT diagnostic menu dispatching 5 functions (<code>q3.c</code>)</h4>
<p><strong>Why this task:</strong> Directly drills <strong>CLO4</strong> for the PE: a clean <code>do-while</code> menu in <code>main()</code> that dispatches to small cohesive functions (without calling <code>main()</code> recursively — style rule 4 on slide 48), while combining Euclid's <code>gcd</code>/overflow-safe <code>lcm</code> (<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-0c-slides-stack-scope-walkthrough">5.0c slide 59</a>), prime checking &amp; listing without trailing spaces (<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-0c-slides-stack-scope-walkthrough">slides 57–58</a>), and bitwise power-of-2 detection with proper parentheses and <code>n &gt; 0</code> guard (<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-0c-slides-stack-scope-walkthrough">slide 67</a>).</p>
<p><strong>Specification:</strong> Repeatedly read an integer command <code>choice</code> inside a <code>do-while (choice != 0)</code> loop:</p>
<ul>
<li><code>1</code> — Maintenance sync: read two integers <code>a b</code>. If <code>a &lt;= 0 || b &lt;= 0</code> print <code>INVALID_INPUT</code>; else print <code>GCD=%d LCM=%d</code> using <code>gcd(a, b)</code> and <code>lcm(a, b) = a / gcd(a, b) * b</code> (divide BEFORE multiply so <code>50000</code> and <code>60000</code> do not overflow 32-bit <code>int</code>!).</li>
<li><code>2</code> — Prime sensor IDs: read <code>k</code>. If <code>k &lt; 1 || k &gt; 50</code> print <code>INVALID_INPUT</code>; else call <code>printFirstPrimes(k)</code> (which calls <code>isPrime(value)</code> with loop bound <code>i * i &lt;= value</code>) to print the first <code>k</code> primes separated by a single space and <strong>no trailing space or comma</strong> at end of line.</li>
<li><code>3</code> — Firmware buffer size check: read <code>n</code>. Call <code>isPowerOf2(n)</code> returning <code>n &gt; 0 &amp;&amp; (n &amp; (n - 1)) == 0</code> (note the inner parentheses because <code>==</code> binds tighter than <code>&amp;</code>, and <code>n &gt; 0</code> rejects the false positive at <code>n = 0</code>!). Print <code>POWER_OF_2</code> or <code>NOT_POWER_OF_2</code>.</li>
<li><code>0</code> — Print <code>BYE</code> and exit the loop. Any other choice prints <code>INVALID_CHOICE</code>.</li>
<li><strong>End of input (EOF) or incomplete command:</strong> If input ends (EOF) or <code>scanf</code> fails mid-command before reading <code>0</code>, exit the loop and terminate silently without printing anything further (do not print <code>BYE</code>).</li>
</ul>
<p><strong>Sample input 1 (<code>tests/q3-1.in</code>) and expected output:</strong></p>
<pre><code class="language-text">1 48 180
2 5
3 16
3 12
0</code></pre>
<div class="out">GCD=12 LCM=720
2 3 5 7 11
POWER_OF_2
NOT_POWER_OF_2
BYE</div>
<p><strong>Sample input 2 — overflow &amp; boundary check (<code>tests/q3-2.in</code>) and expected output:</strong></p>
<pre><code class="language-text">1 50000 60000
1 -4 10
2 1
2 0
3 0
3 1
3 1024
9
0</code></pre>
<div class="out">GCD=10000 LCM=300000
INVALID_INPUT
2
INVALID_INPUT
NOT_POWER_OF_2
POWER_OF_2
POWER_OF_2
INVALID_CHOICE
BYE</div>
<p><strong>Done when:</strong> <code>bash cham.sh q3</code> prints <code>KET QUA: 3/3 test DAT</code> with 0 warnings (on Windows without Git Bash: 0 warnings and all 3 outputs match <code>tests&#92;q3-1.ans</code>..<code>q3-3.ans</code> via <code>fc</code>), including <code>GCD=10000 LCM=300000</code> for <code>50000 60000</code> and <code>NOT_POWER_OF_2</code> for <code>0</code>.</p>

<h4>Task 4A — Static local session counter &amp; pass-by-value state updates (<code>q4.c</code>)</h4>
<p><strong>Why this task:</strong> Practises <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-0c-slides-stack-scope-walkthrough">5.0c (slides 60–63)</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-3-scope">5.3 — Scope</a>: how to keep state across function calls using a <strong>local <code>static</code> variable</strong> (whole-program extent, function-only scope) with <strong>zero global variables</strong>, and how to update a variable cleanly under pass-by-value by returning the new value (<code>score = applyDelta(score, delta);</code>) before learning pointers in <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-2-pass-by-reference">Chapter 6</a>.</p>
<p><strong>Specification:</strong> Read an initial student trust score <code>initScore</code> and clamp it into <code>[0, 100]</code> using <code>clampScore(initScore, 0, 100)</code>. Then read integer events <code>delta</code> until the sentinel value <code>0</code> (end-of-input marker) or EOF. For each non-zero <code>delta</code>: obtain a sequential ID starting at <code>1001</code> via <code>int nextSessionId(void)</code> (using <code>static int seq = 1000;</code> — <strong>no global variables allowed</strong>), update <code>score = applyDelta(score, delta)</code>, and print <code>Session #%d: %d -&gt; %d</code> via <code>printSession(id, oldScore, score)</code>. After the loop, print <code>Summary: sessions=%d final_score=%d</code>.</p>
<p><strong>Sample input (<code>tests/q4-1.in</code>) and expected output:</strong></p>
<pre><code class="language-text">80
15 10 -30 0</code></pre>
<div class="out">Session #1001: 80 -&gt; 95
Session #1002: 95 -&gt; 100
Session #1003: 100 -&gt; 70
Summary: sessions=3 final_score=70</div>
<p><strong>Done when:</strong> <code>bash cham.sh q4</code> prints <code>KET QUA: 3/3 test DAT</code> with 0 warnings (on Windows without Git Bash: 0 warnings and all 3 outputs match <code>tests&#92;q4-1.ans</code>..<code>q4-3.ans</code> via <code>fc</code>) and zero global variables in <code>q4.c</code>.</p>

<h4>Task 4B — Live memory lab: Data vs. Stack, Pass by Value, <code>static</code> &amp; Shadowing (<code>stack_probe.c</code>)</h4>
<p><strong>Why this task:</strong> You should <em>see</em> the call stack rather than memorize slides. Before running <code>stack_probe.c</code>, review the 4 memory segments from <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-0c-slides-stack-scope-walkthrough">5.0c (slides 50–53, 61–64)</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-2-ham">5.2</a>:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Code segment</span><span class="lz-v">Machine instructions of <code>main()</code>, <code>inspectFrame()</code>, <code>brokenSwap()</code> — read-only while running.</span></div>
<div class="lz-layer"><span class="lz-k">Data segment</span><span class="lz-v">Global variables (<code>g_level</code>) and local <code>static</code> variables (<code>seq</code>, <code>c</code>) — allocated at start, auto-initialized to 0, live until program exits.</span></div>
<div class="lz-layer"><span class="lz-k">Heap</span><span class="lz-v">Dynamic memory requested manually with <code>malloc</code>/<code>free</code> (studied in Chapter 6 and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-n2-1-stack-heap">Advanced N2</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Stack segment</span><span class="lz-v">Call frames pushed on each function call (parameters, local auto variables, return address) and popped on <code>return</code> — why pass-by-value copies vanish!</span></div>
</div>

<p><strong>Run the probe:</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o stack_probe stack_probe.c &amp;&amp; ./stack_probe</code></pre>
<p><strong>Real output (measured on authoring machine: macOS arm64, Apple clang 21.0.0 — hex addresses will differ on your machine due to OS layout &amp; ASLR):</strong></p>
<div class="out">[1] Memory segments (Data vs Stack):
  main: &amp;g_level=0x102908000 (Data) &amp;mainVal=0x16d4fda38 (Stack)
  inside inspectFrame: &amp;param=0x16d4fd9bc &amp;localVar=0x16d4fd9b8
[2] Pass by value (brokenSwap):
  before brokenSwap : a=5 b=8 (&amp;a=0x16d4fda34 &amp;b=0x16d4fda30)
  inside brokenSwap : a=8 b=5 (&amp;a=0x16d4fd9bc &amp;b=0x16d4fd9b8)
  after  brokenSwap : a=5 b=8 (unchanged in main)
[3] Extent (auto vs static):
  call 1: auto=1 static=1
  call 2: auto=1 static=2
  call 3: auto=1 static=3
[4] Scope &amp; Shadowing (Local first, Global later):
  before showShadow : g_level=100
  inside showShadow : g_level=7 (local wins)
  after  showShadow : g_level=100 (global untouched)</div>
<p><strong>Look closely at 4 observations in that sample output (measured at <code>-O0</code> on macOS arm64):</strong> (1) in this run, <code>&amp;g_level</code> (<code>0x1029...</code>, Data) sits far away from <code>&amp;mainVal</code> (<code>0x16d4...</code>, Stack) — having Data and Stack live in separate, widely spaced address ranges is a common OS layout behavior rather than an absolute guarantee, and exact hex prefixes on Windows/Linux will differ; (2) in this run, <code>brokenSwap</code> happened to reuse the same stack addresses (<code>...9bc</code>, <code>...9b8</code>) freed when <code>inspectFrame</code> returned — illustrating stack push/pop — while its <code>a, b</code> live at completely different addresses from <code>main</code>'s <code>a, b</code> (<code>...a34</code>, <code>...a30</code>), so <code>main</code> stays <code>a=5 b=8</code> (on your machine, <code>brokenSwap</code> and <code>inspectFrame</code> may not reuse the exact same addresses; you only need the 4 addresses in section <code>[2]</code> to be pairwise distinct); (3) <code>countAuto</code> resets to <code>1</code> every call while <code>countStatic</code> climbs <code>1 → 2 → 3</code>; (4) inside <code>showShadow</code>, the local <code>int g_level = 7</code> shadows the global (“Local first, Global later”), leaving global <code>g_level = 100</code> untouched.</p>
<p><strong>Done when:</strong> <code>stack_probe</code> compiles with 0 warnings, runs cleanly, prints 4 distinct addresses in section <code>[2]</code> with <code>after brokenSwap : a=5 b=8</code>, prints <code>auto=1 static=3</code> on call 3, and prints <code>100</code> → <code>7</code> → <code>100</code> in section <code>[4]</code>.</p>

<h4>Task 5 — Incident rescue: fix 6 classic Chapter 5 bugs &amp; build a multi-frame trace table (<code>q5.c</code>)</h4>
<p><strong>Why this task:</strong> On real teams and in PE exams, half your time goes to reading compiler errors and tracing code that builds cleanly yet outputs wrong numbers. This task combines <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-0b-slides-ham-c-prototype">5.0b (prototypes, <code>void</code>, missing <code>return</code>, integer division)</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-0c-slides-stack-scope-walkthrough">5.0c (positional argument matching, pass by value, multi-frame walkthrough on slide 66)</a>.</p>
<p><strong>Specification:</strong> Given three integers <code>core bonus penalty</code>, <code>q5.c</code> must print:</p>
<ul>
<li><code>Average: %.2f</code> — floating-point average of the three integers (<code>/ 3.0</code>).</li>
<li><code>Weighted: %d</code> — integer formula <code>(2 * core + bonus - penalty) / 3</code> (exact integer division, left to right).</li>
<li><code>Range(core, penalty): %d..%d</code> — the pair <code>(core, penalty)</code> ordered from smaller to larger (<code>lowVal &lt;= highVal</code>).</li>
</ul>
<p><strong>Step 1 — Wave 1A (run the compiler as-is):</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q5 q5.c</code></pre>
<p><strong>Real compiler output on authoring machine (Apple clang 21.0.0 — GCC/MinGW wording differs):</strong></p>
<div class="out">q5.c:23:11: error: call to undeclared function 'avgThree'; ISO C99 and later do not support implicit function declarations [-Wimplicit-function-declaration]
   23 |     avg = avgThree(core, bonus, penalty);
      |           ^
q5.c:36:8: error: conflicting types for 'avgThree'
   36 | double avgThree(int a, int b, int c) {
      |        ^
q5.c:23:11: note: previous implicit declaration is here
   23 |     avg = avgThree(core, bonus, penalty);
      |           ^
q5.c:55:5: error: void function 'printReport' should not return a value [-Wreturn-mismatch]
   55 |     return 0;
      |     ^      ~
3 errors generated.</div>
<p>Fix those two compiler diagnostics first (Bug 1: add prototype <code>double avgThree(int a, int b, int c);</code> above <code>main</code>; Bug 2: remove <code>return 0;</code> inside <code>void printReport</code>). On GCC/MinGW (such as Dev-C++), these may appear as <em>warnings</em> rather than hard errors (for example, returning a value in a <code>void</code> function, or an implicit-declaration warning with <code>conflicting types</code>); you must still fix both because the pass criterion is <strong>0 errors, 0 warnings</strong>.</p>
<p><strong>Step 2 — Wave 1B (compile again BEFORE running!):</strong> Never skip re-compiling after clearing Wave 1A — a new warning surfaces now that the compiler finishes control-flow analysis:</p>
<div class="out">q5.c:38:1: warning: non-void function does not return a value [-Wreturn-type]
   38 | }
      | ^
1 warning generated.</div>
<p><strong>CRITICAL:</strong> Do <strong>not</strong> run the binary while Bug 3 (missing <code>return result;</code> in <code>weightedScore</code>) exists — falling off the end of a non-void function whose return value is used is <strong>Undefined Behavior (UB)</strong> and prints garbage that varies across machines/compilers. Fix Bug 3 immediately by replacing <code>(void)result;</code> with <code>return result;</code>.</p>
<p><strong>Step 3 — Wave 2 (clean build, still wrong! Run <code>bash cham.sh q5</code>):</strong></p>
<div class="out">=== q5 (q5.c) ===
  [SAI]  q5-1
         --- .q5-1.ans.tmp	2026-12-07 02:30:28
         +++ .q5-1.out.tmp	2026-12-07 02:30:28
         @@ -1,3 +1,3 @@
         -Average: 61.67
         -Weighted: 61
         -Range(core, penalty): 40..80
         +Average: 61.00
         +Weighted: 56
         +Range(core, penalty): 80..40
  [DAT]  q5-2
  [SAI]  q5-3
         --- .q5-3.ans.tmp	2026-12-07 02:30:28
         +++ .q5-3.out.tmp	2026-12-07 02:30:28
         @@ -1,3 +1,3 @@
         -Average: 75.67
         -Weighted: 66
         -Range(core, penalty): 62..95
         +Average: 75.00
         +Weighted: 57
         +Range(core, penalty): 95..62
----------------------------------------
KET QUA: 1/3 test DAT</div>
<p>Notice a deadly testing lesson: <strong><code>q5-2</code> (<code>5 6 7</code>) accidentally PASSED</strong> even with 3 bugs still alive (because <code>(5+6+7)</code> is divisible by 3, <code>(2*5+6-7)/3 == (2*6+5-7)/3 == 3</code> under integer division, and <code>5 &lt; 7</code> needed no swap)! Only <code>q5-1</code> (<code>80 65 40</code>) and <code>q5-3</code> exposed all 3 silent bugs.</p>
<p><strong>Step 4 — Multi-frame walkthrough table on <code>80 65 40</code> (catch Bugs 4, 5, 6 by hand):</strong></p>
<table>
<thead><tr><th>Step</th><th><code>main</code> frame</th><th>Callee frame</th><th>What went wrong (Bug #)</th></tr></thead>
<tbody>
<tr><td>1. Input</td><td><code>core=80, bonus=65, penalty=40</code></td><td>—</td><td>Clean input</td></tr>
<tr><td>2. <code>avgThree(80, 65, 40)</code></td><td>frozen</td><td><code>a=80, b=65, c=40</code> → <code>185 / 3 = 61</code></td><td><strong>Bug 4:</strong> integer division <code>/ 3</code> truncated <code>61.67</code> to <code>61.00</code> (must use <code>/ 3.0</code>)</td></tr>
<tr><td>3. <code>weightedScore(bonus, core, penalty)</code></td><td>frozen</td><td><code>core=65, bonus=80, penalty=40</code> → <code>(130+80-40)/3 = 56</code></td><td><strong>Bug 5:</strong> arguments matched by <strong>position</strong>, not name — swapped <code>bonus, core</code> gave <code>56</code> instead of <code>61</code>!</td></tr>
<tr><td>4. <code>trySwap(lowVal, highVal)</code></td><td><code>lowVal=80, highVal=40</code></td><td><code>a=80, b=40</code> → swaps copies to <code>a=40, b=80</code> → frame popped!</td><td><strong>Bug 6:</strong> pass by value never modifies <code>main</code>; replace with <code>minOfTwo(core, penalty)</code> &amp; <code>maxOfTwo(core, penalty)</code></td></tr>
</tbody>
</table>
<p>Fix Bugs 4, 5, and 6 (replace <code>trySwap</code> with <code>minOfTwo</code> and <code>maxOfTwo</code> so we stay strictly inside Chapter 5 without pointers — remember to add prototypes for both new functions above <code>main</code>, and you can remove the old <code>trySwap</code> prototype), then re-run <code>bash cham.sh q5</code>.</p>
<p><strong>Sample input (<code>tests/q5-1.in</code>) and expected output after all 6 fixes:</strong></p>
<pre><code class="language-text">80 65 40</code></pre>
<div class="out">Average: 61.67
Weighted: 61
Range(core, penalty): 40..80</div>
<p><strong>Done when:</strong> <code>gcc -std=c11 -Wall -Wextra -o q5 q5.c</code> finishes with 0 errors and 0 warnings, and <code>bash cham.sh q5</code> prints <code>KET QUA: 3/3 test DAT</code> (on Windows without Git Bash: all 3 outputs match <code>tests&#92;q5-1.ans</code>..<code>q5-3.ans</code> via <code>fc</code>).</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — Missing prototypes, <code>f()</code> vs. <code>f(void)</code>, and forgotten <code>return</code>.</strong> Calling a function defined below <code>main</code> without a prototype fails in C99/C11 with <code>undeclared function</code> (or <code>conflicting types</code> for <code>double</code>). Writing <code>int nextSessionId()</code> without <code>void</code> disables parameter-count checking in C11, letting mistaken calls like <code>nextSessionId(1, 2)</code> slip past the compiler; always write <code>(void)</code>. And forgetting <code>return</code> in a non-void function is Undefined Behavior — always compile with <code>-Wall -Wextra</code> and never ignore <code>-Wreturn-type</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Expecting <code>swap(a, b)</code> to change caller variables, or “fixing” it with globals.</strong> C passes arguments <em>strictly by value</em>. Modifying parameters inside a function only edits temporary stack copies that disappear on <code>return</code>. Do <strong>not</strong> “fix” this by making variables global — that creates Common Coupling, breaks reusability, and causes hidden order-dependent bugs. In Chapter 5, return the computed value (<code>score = applyDelta(score, delta);</code> or <code>minOfTwo</code>/<code>maxOfTwo</code>); in <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-2-pass-by-reference">Chapter 6</a>, you will learn how to pass addresses with pointers.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Variable shadowing (“Local first, Global later”) and confusing <code>scope</code> with <code>extent</code>.</strong> Declaring <code>int g_level = 7;</code> inside a function does <em>not</em> update the global <code>g_level</code> — it creates a brand-new local variable that hides the global until the closing brace. Likewise, <code>scope</code> is where a name is visible in source code (compile-time check), whereas <code>extent</code> is how long its RAM lives at runtime (<code>auto</code> = one call; <code>static</code>/global = entire program). Enable <code>-Wshadow</code> if you ever work in a codebase that still uses globals.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Leap-year bug from slide 68, bitwise precedence in <code>isPowerOf2</code>, and recursive <code>main()</code> (security &amp; stability angle).</strong> (1) Never copy the buggy formula <code>(y%4==0 &amp;&amp; y%400!=0) || (y%100==0)</code> — it falsely calls <code>1900</code> and <code>2100</code> leap years; always use <code>(y % 4 == 0 &amp;&amp; y % 100 != 0) || (y % 400 == 0)</code>. (2) Writing <code>n &amp; (n - 1) == 0</code> without parentheses evaluates <code>(n - 1) == 0</code> first because <code>==</code> has higher precedence than <code>&amp;</code>; always wrap <code>(n &amp; (n - 1)) == 0</code> and guard <code>n &gt; 0</code>. (3) Never restart a menu by calling <code>main()</code> recursively: each call pushes a new stack frame until the stack overflows and crashes the process (in real servers or embedded firmware, attacker-triggered unbounded recursion causes a Denial-of-Service crash). Always use a <code>do-while</code> loop.</p></div>

<h3>💡 Hints</h3>
<p>Try each task on your own first. Open only one hint level at a time if you get stuck:</p>
<details><summary>Hint 1 — Architectural direction (design before typing)</summary>
<ul>
<li><strong>Task 1:</strong> Put all 4 prototypes at the top of <code>q1.c</code> right after <code>#include &lt;stdio.h&gt;</code>. Keep <code>scanf</code> and <code>printf</code> inside <code>main()</code> only; let <code>calcTotalResistance</code> call <code>calcParallel</code>.</li>
<li><strong>Task 2:</strong> Think in layers: <code>isLeapYear</code> knows only leap-year math; <code>daysInMonth</code> is the <em>only</em> function that asks <code>isLeapYear</code>; <code>isValidDate</code> and <code>dayOfYear</code> both delegate month lengths to <code>daysInMonth</code>.</li>
<li><strong>Task 3:</strong> For <code>lcm</code>, divide by <code>gcd</code> first: <code>a / gcd(a, b) * b</code> (exact integer division since <code>gcd</code> divides <code>a</code>). For <code>printFirstPrimes</code>, print a leading space <em>before</em> every prime except the first (<code>if (count &gt; 0) printf(" ");</code>) so there is zero trailing space.</li>
<li><strong>Task 4A:</strong> Inside <code>nextSessionId(void)</code>, declare <code>static int seq = 1000;</code> — the initializer <code>= 1000</code> runs once for the entire program lifetime.</li>
<li><strong>Task 5:</strong> Fix Wave 1A and Wave 1B first so <code>q5.c</code> builds with 0 warnings; then trace input <code>80 65 40</code> line by line across frames to spot the 3 remaining silent bugs.</li>
</ul>
</details>

<details><summary>Hint 2 — Key formulas and edge-case guards</summary>
<ul>
<li><strong>Task 1:</strong> Check <code>if (r1 &lt;= 0.0 || r2 &lt;= 0.0 || rLoad &lt;= 0.0 || v &lt;= 0.0) return 0;</code> inside <code>isValidCircuit</code> so <code>calcParallel</code> never divides by zero.</li>
<li><strong>Task 2:</strong> In <code>dayOfYear(int d, int m, int y)</code>, loop <code>for (i = 1; i &lt; m; i++) total += daysInMonth(i, y);</code> then <code>return total + d;</code>. Notice <code>i &lt; m</code> (strictly less than <code>m</code>), not <code>i &lt;= m</code>!</li>
<li><strong>Task 3:</strong> In <code>isPrime(int value)</code>, reject <code>value &lt; 2</code> first, then test <code>for (i = 2; i * i &lt;= value; i++)</code> (must be <code>&lt;=</code> so perfect squares like <code>9</code> or <code>25</code> are caught!). In <code>isPowerOf2(int n)</code>, write <code>return n &gt; 0 &amp;&amp; (n &amp; (n - 1)) == 0;</code>.</li>
<li><strong>Task 4A:</strong> Remember <code>main()</code> must also clamp <code>initScore</code> before the loop: <code>score = clampScore(initScore, 0, 100);</code> (otherwise test <code>q4-3</code> with <code>120</code> and immediate <code>0</code> will output <code>120</code> instead of <code>100</code>!).</li>
<li><strong>Task 5:</strong> Replace <code>trySwap</code> with two small functional helpers: <code>int minOfTwo(int a, int b)</code> and <code>int maxOfTwo(int a, int b)</code>, then assign <code>lowVal = minOfTwo(core, penalty); highVal = maxOfTwo(core, penalty);</code> — remember to add prototypes for both new functions above <code>main</code> (and you can remove the <code>trySwap</code> prototype), otherwise placing them below <code>main</code> triggers Bug 1 again.</li>
</ul>
</details>

<details><summary>Hint 3 — Near-solution skeletons for the trickiest functions</summary>
<pre><code class="language-c">/* Task 2: dayOfYear */
int dayOfYear(int d, int m, int y) {
    int i, total = 0;
    for (i = 1; i &lt; m; i++) {
        total += daysInMonth(i, y);
    }
    return total + d;
}

/* Task 3: gcd, lcm, printFirstPrimes */
int gcd(int a, int b) {
    while (b != 0) {
        int r = a % b;
        a = b;
        b = r;
    }
    return a;
}
int lcm(int a, int b) { return a / gcd(a, b) * b; }

/* Task 4A: static local counter */
int nextSessionId(void) {
    static int seq = 1000;
    seq++;
    return seq;
}</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<p>Grade yourself strictly as a PE machine grader would — total must equal 10 points:</p>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 (<code>q1.c</code>): 4 prototypes above <code>main</code>, high cohesion (no I/O in helpers), passes all tests</td><td>2</td><td><code>bash cham.sh q1</code> reports <code>3/3 test DAT</code>, 0 warnings, 0 globals</td></tr>
<tr><td>Task 2 (<code>q2.c</code>): 4 layered date helpers, true leap-year formula (1900 vs. 2000), passes all tests</td><td>2</td><td><code>bash cham.sh q2</code> reports <code>4/4 test DAT</code>, 0 warnings</td></tr>
<tr><td>Task 3 (<code>q3.c</code>): <code>do-while</code> menu + 5 functions, overflow-safe <code>lcm</code>, no trailing space in primes, safe <code>isPowerOf2</code></td><td>2</td><td><code>bash cham.sh q3</code> reports <code>3/3 test DAT</code>, 0 warnings</td></tr>
<tr><td>Task 4A (<code>q4.c</code>): local <code>static</code> counter + pass-by-value updates, zero globals + Task 4B (<code>stack_probe.c</code>) verified</td><td>1.5</td><td><code>bash cham.sh q4</code> reports <code>3/3 test DAT</code> and <code>./stack_probe</code> output verified</td></tr>
<tr><td>Task 5 (<code>q5.c</code>): all 6 bugs fixed (Wave 1A/1B + Wave 2), multi-frame trace table understood</td><td>1.5</td><td><code>bash cham.sh q5</code> reports <code>3/3 test DAT</code>, 0 warnings</td></tr>
<tr><td>Chapter 5 coding style (6 rules of slide 48: prototypes with param names, <code>(void)</code>, no globals, clean indentation)</td><td>1</td><td>Inspect all 5 files: 0 warnings under <code>-std=c11 -Wall -Wextra</code>, <code>bash cham.sh</code> = <code>16/16 test DAT</code></td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td><strong>All 16/16 automated tests pass (or all 16 pairs match via <code>fc</code> on Windows) + 0 warnings</strong></td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p><strong>1. Reference <code>q1.c</code></strong> — Every helper performs one verb (functional cohesion) and talks strictly through parameters and return values (data coupling). Checking <code>isValidCircuit</code> first guarantees <code>r1 + r2 &gt; 0</code> and <code>totalR &gt; 0</code>, preventing division by zero.</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;

int isValidCircuit(double r1, double r2, double rLoad, double v);
double calcParallel(double r1, double r2);
double calcTotalResistance(double r1, double r2, double rLoad);
double calcPower(double v, double totalR);

int main(void) {
    int n, i;
    int validCount = 0;

    if (scanf("%d", &amp;n) != 1 || n &lt; 1 || n &gt; 50) {
        return 0;
    }

    for (i = 1; i &lt;= n; i++) {
        double r1, r2, rLoad, v;
        if (scanf("%lf %lf %lf %lf", &amp;r1, &amp;r2, &amp;rLoad, &amp;v) != 4) {
            break;
        }

        if (!isValidCircuit(r1, r2, rLoad, v)) {
            printf("Case %d: INVALID&#92;n", i);
        } else {
            double totalR = calcTotalResistance(r1, r2, rLoad);
            double current = v / totalR;
            double power = calcPower(v, totalR);
            validCount++;
            printf("Case %d: R=%.2f I=%.2f P=%.2f&#92;n", i, totalR, current, power);
        }
    }

    printf("Valid circuits: %d/%d&#92;n", validCount, n);
    return 0;
}

int isValidCircuit(double r1, double r2, double rLoad, double v) {
    if (r1 &lt;= 0.0 || r2 &lt;= 0.0 || rLoad &lt;= 0.0 || v &lt;= 0.0) {
        return 0;
    }
    return 1;
}

double calcParallel(double r1, double r2) {
    return (r1 * r2) / (r1 + r2);
}

double calcTotalResistance(double r1, double r2, double rLoad) {
    return calcParallel(r1, r2) + rLoad;
}

double calcPower(double v, double totalR) {
    return (v * v) / totalR;
}</code></pre>

<p><strong>2. Reference <code>q2.c</code></strong> — Leap-year logic lives in exactly one place (<code>isLeapYear</code>). <code>daysInMonth</code> guards invalid months, so <code>isValidDate</code> and <code>dayOfYear</code> stay tiny and readable.</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;

int isLeapYear(int y);
int daysInMonth(int m, int y);
int isValidDate(int d, int m, int y);
int dayOfYear(int d, int m, int y);

int main(void) {
    int d, m, y, duration;
    int leap, doy, totalDays, daysLeft;

    if (scanf("%d %d %d %d", &amp;d, &amp;m, &amp;y, &amp;duration) != 4) {
        return 0;
    }

    if (!isValidDate(d, m, y) || duration &lt; 1 || duration &gt; 30) {
        printf("INVALID_BOOKING&#92;n");
        return 0;
    }

    leap = isLeapYear(y);
    doy = dayOfYear(d, m, y);
    totalDays = leap ? 366 : 365;
    daysLeft = totalDays - doy;

    printf("Leap year: %s&#92;n", leap ? "YES" : "NO");
    printf("Day of year: %d&#92;n", doy);
    printf("Days left in year: %d&#92;n", daysLeft);
    printf("Crosses year end: %s&#92;n", (doy + duration &gt; totalDays) ? "YES" : "NO");
    return 0;
}

int isLeapYear(int y) {
    return (y % 4 == 0 &amp;&amp; y % 100 != 0) || (y % 400 == 0);
}

int daysInMonth(int m, int y) {
    if (m &lt; 1 || m &gt; 12) {
        return 0;
    }
    if (m == 2) {
        return isLeapYear(y) ? 29 : 28;
    }
    if (m == 4 || m == 6 || m == 9 || m == 11) {
        return 30;
    }
    return 31;
}

int isValidDate(int d, int m, int y) {
    if (y &lt; 1) {
        return 0;
    }
    if (m &lt; 1 || m &gt; 12) {
        return 0;
    }
    if (d &lt; 1 || d &gt; daysInMonth(m, y)) {
        return 0;
    }
    return 1;
}

int dayOfYear(int d, int m, int y) {
    int i;
    int total = 0;
    for (i = 1; i &lt; m; i++) {
        total += daysInMonth(i, y);
    }
    return total + d;
}</code></pre>

<p><strong>3. Reference <code>q3.c</code></strong> — <code>main()</code> acts as a clean dispatcher using <code>do-while</code> + <code>switch</code> (never calling <code>main()</code> recursively). <code>lcm</code> divides before multiplying so <code>50000 / 10000 * 60000 = 300000</code> never overflows <code>int</code>; <code>printFirstPrimes</code> prints a space <em>before</em> elements after the first so there is no trailing space.</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;

int gcd(int a, int b);
int lcm(int a, int b);
int isPrime(int value);
void printFirstPrimes(int k);
int isPowerOf2(int n);

int main(void) {
    int choice = 0;

    do {
        if (scanf("%d", &amp;choice) != 1) {
            choice = 0;
        } else {
            switch (choice) {
                case 1: {
                    int a, b;
                    if (scanf("%d %d", &amp;a, &amp;b) != 2) {
                        choice = 0;
                    } else if (a &lt;= 0 || b &lt;= 0) {
                        printf("INVALID_INPUT&#92;n");
                    } else {
                        printf("GCD=%d LCM=%d&#92;n", gcd(a, b), lcm(a, b));
                    }
                    break;
                }
                case 2: {
                    int k;
                    if (scanf("%d", &amp;k) != 1) {
                        choice = 0;
                    } else if (k &lt; 1 || k &gt; 50) {
                        printf("INVALID_INPUT&#92;n");
                    } else {
                        printFirstPrimes(k);
                    }
                    break;
                }
                case 3: {
                    int n;
                    if (scanf("%d", &amp;n) != 1) {
                        choice = 0;
                    } else if (isPowerOf2(n)) {
                        printf("POWER_OF_2&#92;n");
                    } else {
                        printf("NOT_POWER_OF_2&#92;n");
                    }
                    break;
                }
                case 0:
                    printf("BYE&#92;n");
                    break;
                default:
                    printf("INVALID_CHOICE&#92;n");
                    break;
            }
        }
    } while (choice != 0);

    return 0;
}

int gcd(int a, int b) {
    while (b != 0) {
        int r = a % b;
        a = b;
        b = r;
    }
    return a;
}

int lcm(int a, int b) {
    return a / gcd(a, b) * b;
}

int isPrime(int value) {
    int i;
    if (value &lt; 2) {
        return 0;
    }
    for (i = 2; i * i &lt;= value; i++) {
        if (value % i == 0) {
            return 0;
        }
    }
    return 1;
}

void printFirstPrimes(int k) {
    int count = 0;
    int value = 2;
    while (count &lt; k) {
        if (isPrime(value)) {
            if (count &gt; 0) {
                printf(" ");
            }
            printf("%d", value);
            count++;
        }
        value++;
    }
    printf("&#92;n");
}

int isPowerOf2(int n) {
    return n &gt; 0 &amp;&amp; (n &amp; (n - 1)) == 0;
}</code></pre>

<p><strong>4. Reference <code>q4.c</code></strong> — <code>static int seq = 1000;</code> gives whole-program extent with function-only scope, eliminating globals completely. Under pass-by-value, <code>score = applyDelta(score, delta);</code> makes every state change explicit on the caller line.</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;

int nextSessionId(void);
int clampScore(int val, int minVal, int maxVal);
int applyDelta(int score, int delta);
void printSession(int id, int before, int after);

int main(void) {
    int initScore;
    int score;
    int delta;
    int sessionCount = 0;

    if (scanf("%d", &amp;initScore) != 1) {
        return 0;
    }

    score = clampScore(initScore, 0, 100);

    while (scanf("%d", &amp;delta) == 1 &amp;&amp; delta != 0) {
        int id = nextSessionId();
        int oldScore = score;
        score = applyDelta(score, delta);
        printSession(id, oldScore, score);
        sessionCount++;
    }

    printf("Summary: sessions=%d final_score=%d&#92;n", sessionCount, score);
    return 0;
}

int nextSessionId(void) {
    static int seq = 1000;
    seq++;
    return seq;
}

int clampScore(int val, int minVal, int maxVal) {
    if (val &lt; minVal) {
        return minVal;
    }
    if (val &gt; maxVal) {
        return maxVal;
    }
    return val;
}

int applyDelta(int score, int delta) {
    return clampScore(score + delta, 0, 100);
}

void printSession(int id, int before, int after) {
    printf("Session #%d: %d -&gt; %d&#92;n", id, before, after);
}</code></pre>

<p><strong>5. Reference <code>q5.c</code></strong> — All 6 bugs resolved: prototype added for <code>avgThree</code>, illegal <code>return 0;</code> removed from <code>void printReport</code>, missing <code>return result;</code> restored in <code>weightedScore</code>, floating division <code>/ 3.0</code> used in <code>avgThree</code>, argument order fixed to <code>weightedScore(core, bonus, penalty)</code>, and broken pass-by-value <code>trySwap</code> replaced with functional helpers <code>minOfTwo</code> and <code>maxOfTwo</code>.</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;

double avgThree(int a, int b, int c);
int weightedScore(int core, int bonus, int penalty);
int minOfTwo(int a, int b);
int maxOfTwo(int a, int b);
void printReport(double avg, int weighted, int lowVal, int highVal);

int main(void) {
    int core, bonus, penalty;
    int lowVal, highVal;
    double avg;
    int weighted;

    if (scanf("%d %d %d", &amp;core, &amp;bonus, &amp;penalty) != 3) {
        return 0;
    }

    avg = avgThree(core, bonus, penalty);
    weighted = weightedScore(core, bonus, penalty);
    lowVal = minOfTwo(core, penalty);
    highVal = maxOfTwo(core, penalty);

    printReport(avg, weighted, lowVal, highVal);
    return 0;
}

double avgThree(int a, int b, int c) {
    return (a + b + c) / 3.0;
}

int weightedScore(int core, int bonus, int penalty) {
    int result = (2 * core + bonus - penalty) / 3;
    return result;
}

int minOfTwo(int a, int b) {
    return (a &lt; b) ? a : b;
}

int maxOfTwo(int a, int b) {
    return (a &gt; b) ? a : b;
}

void printReport(double avg, int weighted, int lowVal, int highVal) {
    printf("Average: %.2f&#92;n", avg);
    printf("Weighted: %d&#92;n", weighted);
    printf("Range(core, penalty): %d..%d&#92;n", lowVal, highVal);
}</code></pre>

<p><strong>Real output when running <code>bash cham.sh</code> across all 5 reference files:</strong></p>
<div class="out">=== q1 (q1.c) ===
  [DAT]  q1-1
  [DAT]  q1-2
  [DAT]  q1-3
=== q2 (q2.c) ===
  [DAT]  q2-1
  [DAT]  q2-2
  [DAT]  q2-3
  [DAT]  q2-4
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
----------------------------------------
KET QUA: 16/16 test DAT</div>
</details>

<h3>🚀 Extra challenge</h3>
<p>Finished early and want to push toward a top PE score and real multi-file C engineering? Try these 3 upgrades:</p>
<ol>
<li><strong>Split <code>q3.c</code> into a real header + two <code>.c</code> files (preview of <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-0b-slides-ham-c-prototype">5.0b slides 45–47</a> &amp; <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-n4-1-du-an-c">Advanced N4</a>):</strong> Move the 5 prototypes into <code>labflow_math.h</code> (protected with <code>#ifndef LABFLOW_MATH_H</code> / <code>#define LABFLOW_MATH_H</code> / <code>#endif</code>) and their bodies into <code>labflow_math.c</code>; keep only <code>main()</code> + <code>#include "labflow_math.h"</code> in <code>main_q3.c</code>. Run <code>gcc -E main_q3.c | grep -n -B1 -A8 "isPowerOf2"</code> (or put <code>#include "labflow_math.h"</code> before <code>&lt;stdio.h&gt;</code> and run <code>gcc -E main_q3.c | head -n 40</code>) and look for the verbatim prototype line <code>int isPowerOf2(int n);</code> pasted directly by the preprocessor right before <code>main()</code>, then link with <code>gcc -std=c11 -Wall -Wextra -o q3_multi main_q3.c labflow_math.c</code>. <strong>Done when:</strong> <code>./q3_multi &lt; tests/q3-1.in</code> matches <code>tests/q3-1.ans</code> byte for byte with 0 warnings.</li>
<li><strong>Add a <code>nextDate</code> preview to <code>q2.c</code>:</strong> Write a function <code>void printReturnDate(int d, int m, int y, int duration)</code> that advances the date day by day using <code>daysInMonth(m, y)</code> (rolling over month 12 into January of <code>y + 1</code>) and prints the exact return date <code>Return date: %02d/%02d/%04d</code>. <strong>Done when:</strong> input <code>25 12 2000 10</code> prints <code>Return date: 04/01/2001</code> and <code>28 2 2024 2</code> prints <code>Return date: 01/03/2024</code>.</li>
<li><strong>Resettable session counter in <code>q4.c</code> without globals:</strong> Redesign <code>int nextSessionId(int reset)</code> — or even better, avoid control coupling (slide 20)! Think: why does passing a <code>reset</code> flag introduce <em>control coupling</em>, and how would you redesign it cleanly once you learn pointers in Chapter 6? <strong>Done when:</strong> you can explain in 2 sentences why a <code>int *seq</code> parameter owned by <code>main()</code> lets you run two independent counters simultaneously while a <code>static</code> variable inside the function can only track one global sequence.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>Modularity, cohesion, and coupling are not textbook buzzwords — they are the daily survival rules of production backends and embedded systems. On <strong>cuongthai.com</strong>, the AI gateway keeps a single “task → model” routing table instead of hardcoding model names inside every feature (low coupling: swapping a model changes one config entry, not ten modules), and the real <strong>18/08/2026</strong> incident (wrong Dockerfile base built green yet crashed in production for ~7 minutes with HTTP 502) proved the exact same lesson as Wave 2 of <code>q5.c</code>: <em>a green compile never proves your logic is right without automated tests</em>. In embedded/IoT firmware (see <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-n2-1-stack-heap">Advanced N2</a> and <a href="/courses/nhung-iot-chuyen-sau">Electronics, Embedded &amp; IoT</a>), stack RAM is tiny (often only a few kilobytes), so understanding stack frames and avoiding accidental recursion is mandatory. To deepen these architecture and debugging habits, explore <a href="/courses/software-architecture">Software Architecture</a> and <a href="/courses/debug-co-phuong-phap">Debugging Methodically</a>.</p>
<p><strong>Three common fresher / OJT interview questions on Chapter 5:</strong></p>
<ul>
<li><strong>Q1: What is the difference between pass by value and pass by reference? Which one does C use?</strong><br><em>Sample answer:</em> C uses <strong>pass by value only</strong>: every argument's value is copied into the callee's stack frame, so modifying a parameter never changes the caller's variable. To simulate pass by reference and mutate caller data (such as a real <code>swap</code>), you pass a variable's memory address (a pointer — still copied by value) and dereference it inside the function.</li>
<li><strong>Q2: Explain High Cohesion and Low Coupling with a concrete code example.</strong><br><em>Sample answer:</em> High cohesion means one function does one focused job (e.g., <code>isValidDate</code> only validates a date and returns <code>1</code>/<code>0</code> without doing <code>scanf</code> or <code>printf</code>). Low coupling means functions communicate only through explicit parameters and return values instead of shared global variables, so you can reuse or unit-test each function independently.</li>
<li><strong>Q3: How do <code>scope</code> and <code>extent</code> (lifetime) differ? Give one C example where they do not match.</strong><br><em>Sample answer:</em> <code>Scope</code> is the compile-time region of source code where a variable name is visible; <code>extent</code> is how long its memory exists at runtime. A local <code>static</code> variable (like <code>static int seq = 1000;</code> in <code>nextSessionId</code>) proves they are independent: its <strong>scope</strong> is local to that function, yet its <strong>extent</strong> spans the entire program in the Data segment.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Module / Function</span><span class="v">A named, reusable unit of code carrying out one specific task; in C, every module is implemented as a function.</span></div>
<div class="kv"><span class="k">Functional cohesion</span><span class="v">The highest cohesion level: every statement in a function serves one single verb-phrase task, with no unrelated I/O mixed in.</span></div>
<div class="kv"><span class="k">Data coupling</span><span class="v">The lowest, cleanest coupling level: functions exchange only plain values through parameters and return values, without globals or control flags.</span></div>
<div class="kv"><span class="k">Function prototype</span><span class="v">A declaration of a function's header ending in <code>;</code> placed before calls so the compiler can verify return type, argument count, and types.</span></div>
<div class="kv"><span class="k">Parameter vs. Argument</span><span class="v">Parameters are local variables declared in the function header; arguments are the actual values passed at the call site, matched strictly by position.</span></div>
<div class="kv"><span class="k">Stack frame &amp; Pass by value</span><span class="v">The temporary Stack memory block pushed for each call holding copied arguments, local variables, and return address, then popped on <code>return</code>.</span></div>
<div class="kv"><span class="k">Extent vs. Scope</span><span class="v">Extent is runtime memory lifetime (Data = whole program, Stack = one call); scope is the source-code region where a name is visible.</span></div>
<div class="kv"><span class="k">Variable shadowing</span><span class="v">When an inner local variable shares a name with an outer/global variable and hides it (“Local first, Global later”).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Design before coding: extract nouns into typed variables and complex verbs into small, single-purpose functions; leave trivial I/O to <code>&lt;stdio.h&gt;</code> and keep <code>main()</code> short as the coordinator.</li>
<li>Follow the 6 Chapter 5 style rules: declare prototypes above <code>main</code> with parameter names, specify return types explicitly, write <code>(void)</code> for parameterless functions, never call <code>main()</code> recursively, avoid global variables, and compile with <code>-std=c11 -Wall -Wextra</code>.</li>
<li>Remember C passes arguments strictly by value into fresh stack frames; use <code>return</code> to send results back in Chapter 5, and use local <code>static</code> when a function needs private memory across calls.</li>
<li>Never trust a green build or a single lucky test case (like <code>q5-2</code>): test edge cases (<code>1900</code> vs. <code>2000</code>, <code>0</code> in <code>isPowerOf2</code>, <code>50000 60000</code> in <code>lcm</code>) and trace bugs with a multi-frame walkthrough table.</li>
<li>Next steps: complete <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-workshop2">Workshop 2</a>, take <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-quiz">Quiz Chapter 5</a>, practise in the browser on <a href="/code-lab/c?ref=%2Fcourses%2Fprogramming-fundamentals%2Flearn&amp;reflabel=PRF192%20%E2%80%94%20C%C6%A1%20s%E1%BB%9F%20l%E1%BA%ADp%20tr%C3%ACnh">Code Lab C</a>, and get ready for pointers in <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-2-pass-by-reference">Chapter 6</a> and standard libraries in <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-0a-slides-thu-vien-chuan">Chapter 7</a>.</li>
</ul>

<a class="link-card" href="https://en.cppreference.com/w/c" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">cppreference — C11 Language Reference</span><span class="lc-sub">Official reference for C function declarations, prototypes, storage duration (auto/static), and scope rules.</span></span>
</a>
<a class="link-card" href="https://gcc.gnu.org/onlinedocs/gcc/Warning-Options.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GCC Manual — Warning Options (-Wall, -Wextra, -Wshadow)</span><span class="lc-sub">Reference for compiler flags that catch missing return statements, implicit declarations, and variable shadowing.</span></span>
</a>
<a class="link-card" href="https://en.cppreference.com/w/c/io/fscanf" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">cppreference — scanf / fscanf Specification</span><span class="lc-sub">Check %lf vs. %f conversion specifiers and return-value validation when feeding inputs into your functions.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Lab thực hành · Hàm &amp; Module (Luyện PE)</span>
<h2>Tách LabFlow thành các module C gọn sạch: hàm, prototype, ngăn xếp lời gọi, phạm vi &amp; săn lỗi</h2>
<p class="lead">Nhồi cả chương trình vào một hàm <code>main()</code> dài 200 dòng vẫn biên dịch được — cho tới khi bài thi thực hành PE 85 phút chấm bằng máy (hoặc một phiếu việc ngoài công ty) yêu cầu bạn tái sử dụng hàm, chạy tay lời gọi nhiều hàm lồng nhau, hay giải thích vì sao <code>swap(a, b)</code> không hề đổi giá trị biến gốc. Trong bài lab làm tay này, bạn sẽ tách 4 công cụ console của LabFlow thành các hàm kết dính cao – ghép nối thấp, đo tận mắt địa chỉ Data và Stack trong RAM, rồi giải cứu một tệp hỏng của đồng đội mang 6 lỗi kinh điển Chương 5.</p>

<h3>🎬 Bối cảnh</h3>
<p>Hai mục tiêu thực tế giao nhau ngay tại chương này. Thứ nhất, bài thi <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-final-exam-pe">PE — Thi thực hành PRF192</a> dài 85 phút (30% điểm môn, cột điểm quá trình) kiểm tra CLO2–CLO8 theo dạng máy chấm output từng ký tự — trong đó <strong>CLO4</strong> chấm trực tiếp kỹ năng chia việc thành hàm: khai báo nguyên mẫu (prototype), định nghĩa, lời gọi, tham số, giá trị trả về và vòng lặp menu. Thứ hai, nhóm đồ án của bạn đang mở rộng bản console của <strong>LabFlow</strong> (hệ thống đặt phòng lab và mượn thiết bị IoT tại FPTU). Sau Lab 4, mọi chức năng vẫn nằm dồn trong <code>main()</code>; trước khi sang con trỏ (Chương 6) và mảng/struct (Chương 8), bạn phải tách từng tính năng thành các module độc lập, dễ kiểm thử.</p>
<p>Trước khi bắt tay làm, hãy chắc chắn bạn đã học hết nền tảng Chương 5: <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-0a-slides-module-cohesion-coupling">5.0a — Module, thiết kế cấu trúc, cohesion &amp; coupling</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-0b-slides-ham-c-prototype">5.0b — Định nghĩa, gọi và khai báo nguyên mẫu hàm C</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-0c-slides-stack-scope-walkthrough">5.0c — Ngăn xếp lời gọi, truyền theo giá trị, phạm vi biến &amp; chạy tay hàm</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-1-module">5.1 — Module &amp; tư duy chia nhỏ</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-2-ham">5.2 — Định nghĩa &amp; gọi hàm · tham số</a>, và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-3-scope">5.3 — Phạm vi biến (scope) · hàm dựng sẵn vs tự định nghĩa</a>. Lab này dùng tình huống LabFlow hoàn toàn mới, <strong>không</strong> lặp lại đề <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-workshop2">Workshop 2</a> (bạn vẫn nên làm thêm Workshop 2 riêng để tăng phản xạ viết menu). Thời lượng dự kiến: <strong>75–90 phút</strong>.</p>

<div class="callout ok"><p><strong>Liên tưởng đời thường trước khi gõ mã:</strong></p>
<ul>
<li><strong>Cohesion (độ kết dính) cao &amp; Coupling (độ ghép nối) thấp:</strong> Hãy tưởng tượng một gian bếp chia theo từng trạm — người rửa, người thái, người nấu (<em>mỗi trạm đúng một động từ = kết dính theo chức năng</em>), chuyền nguyên liệu qua khay sạch (<em>tham số &amp; giá trị trả về = ghép nối dữ liệu</em>) thay vì cả bếp cùng thò tay vào một nồi chung (<em>biến toàn cục = ghép nối dùng chung</em>).</li>
<li><strong>Pass by value (truyền theo giá trị) &amp; Stack frame (khung ngăn xếp):</strong> Gọi một hàm trong C giống như đưa cho nhân viên quầy một <strong>bản photocopy</strong> phiếu mượn chứ không bao giờ đưa tờ gốc. Nhân viên có thể gạch xoá thoải mái trên tờ photo trong khung ngăn xếp của họ; xong việc tờ photo bị huỷ (gỡ khung stack) và tờ gốc trong tay <code>main()</code> vẫn nguyên vẹn.</li>
<li><strong>Biến cục bộ <code>static</code> (tĩnh):</strong> Giống một con dấu bấm số thứ tự cất trong ngăn tủ có khoá của riêng quầy phát phiếu. Qua từng lượt khách con dấu vẫn nhớ số lần trước (<em>extent = sống suốt chương trình</em>), nhưng các quầy khác không mở tủ sửa trộm được (<em>scope = chỉ nhìn thấy trong hàm đó</em>).</li>
</ul></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiệm vụ 1 · q1.c</span><span class="lz-t">Module mạch nguồn</span><span class="lz-d">4 prototype trên <code>main</code>, tính <code>double</code>, hàm gọi hàm, tái dùng trong vòng lặp.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2 · q2.c</span><span class="lz-t">Kiểm lịch LabFlow</span><span class="lz-d">Phân tầng 3 lớp (<code>isLeapYear</code> → <code>daysInMonth</code> → <code>dayOfYear</code>) bằng công thức năm nhuận đúng.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 3 · q3.c</span><span class="lz-t">Menu chẩn đoán IoT</span><span class="lz-d">Menu <code>do-while</code> gọi <code>gcd</code>/<code>lcm</code> (chống tràn số), <code>isPrime</code>/<code>printFirstPrimes</code> và <code>isPowerOf2</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 4 · q4.c + probe</span><span class="lz-t">Mã static &amp; đo RAM</span><span class="lz-d">Cấp mã phiên bằng <code>static</code> không biến toàn cục + thí nghiệm thật Data/Stack, pass-by-value và shadowing.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 5 · q5.c</span><span class="lz-t">Cứu 6 lỗi &amp; bảng vết</span><span class="lz-d">Sửa 3 lỗi/cảnh báo biên dịch (Đợt 1), rồi lập bảng vết đa khung săn 3 lỗi logic im lặng (Đợt 2).</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Hoàn thành bài lab này, bạn có thể tự kiểm chứng từng kỹ năng cốt lõi của Chương 5:</p>
<ul>
<li>Tôi biết áp dụng phương pháp phân tích danh từ / động từ để tách bài toán PE thành các hàm kết dính cao, khai báo đủ prototype (có tên tham số và <code>(void)</code> khi không có tham số) và không dùng biến toàn cục.</li>
<li>Tôi viết được chuỗi hàm gọi hàm nhiều tầng (<code>calcTotalResistance</code> → <code>calcParallel</code>, <code>dayOfYear</code> → <code>daysInMonth</code> → <code>isLeapYear</code>, <code>lcm</code> → <code>gcd</code>) và giữ hàm <code>main()</code> ngắn gọn như một mục lục.</li>
<li>Tôi giải thích và tự chạy chứng minh được <strong>truyền theo giá trị (pass by value)</strong>, cơ chế <strong>đẩy/gỡ khung ngăn xếp (stack frame)</strong>, sự khác nhau giữa <strong>extent (thời gian sống)</strong> và <strong>scope (phạm vi)</strong> (<code>auto</code> vs <code>static</code> cục bộ vs toàn cục), cùng luật <strong>che biến (shadowing)</strong> qua địa chỉ RAM thật.</li>
<li>Tôi đọc và sửa được lỗi/cảnh báo biên dịch (thiếu prototype, trả giá trị trong hàm <code>void</code>, quên <code>return</code> ở hàm non-void với <code>-Wall -Wextra</code>) và dựng được <strong>bảng vết đa khung (multi-frame walkthrough)</strong> để bắt lỗi im lặng (chia nguyên, đảo vị trí đối số, <code>swap</code> hỏng do truyền theo giá trị).</li>
</ul>
<div class="callout ok"><p><strong>Đạt khi (cả bài lab):</strong></p><ul>
<li>Cả 5 tệp nhiệm vụ <code>q1.c</code>–<code>q5.c</code> và <code>stack_probe.c</code> biên dịch sạch với <code>-std=c11 -Wall -Wextra</code> (<strong>0 lỗi, 0 cảnh báo</strong>) và <code>q1.c</code>–<code>q5.c</code> <strong>không dùng bất kỳ biến toàn cục nào</strong>.</li>
<li>Chạy <code>bash cham.sh</code> in ra <code>KET QUA: 16/16 test DAT</code> (trên Windows không có Git Bash: cả 5 tệp <code>q1.exe</code>–<code>q5.exe</code> đều biên dịch 0 cảnh báo và khớp từng dòng toàn bộ 16 tệp <code>tests&#92;*.ans</code> bằng lệnh <code>fc</code> — xem mục Chuẩn bị bên dưới).</li>
<li>Chạy <code>./stack_probe</code> xác nhận đủ 4 hiện tượng thực nghiệm (địa chỉ Data vs Stack, 4 địa chỉ đôi một khác nhau trong <code>brokenSwap</code>, <code>auto=1</code> so với <code>static=1..3</code>, và biến toàn cục <code>g_level</code> vẫn là <code>100</code> sau <code>showShadow()</code>).</li>
</ul></div>

<h3>🧰 Chuẩn bị</h3>
<p>Bạn cần một trình biên dịch C11 (Dev-C++ / MinGW-w64 hoặc VS Code + MinGW-w64 trên Windows, Xcode Command Line Tools <code>gcc</code>/<code>clang</code> trên macOS, hoặc GCC trên Linux). Nếu chưa cài, hãy làm theo <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-0-5-cai-dat-moi-truong">Bài 0.5 — Cài đặt &amp; sử dụng DevC++ / VS Code</a> rồi kiểm tra <code>gcc --version</code>.</p>
<p class="note-ct">Toàn bộ mã lời giải, nhật ký cảnh báo và output trong bài đã được biên dịch và chạy THẬT trên máy soạn (macOS arm64, Apple clang 21.0.0 — lệnh <code>gcc</code> trên máy này trỏ về clang). Trên Windows GCC/MinGW (Dev-C++) hoặc Linux GCC, câu chữ thông báo lỗi/cảnh báo sẽ khác và có thể xuất hiện theo thứ tự khác — nếu không thấy đúng câu chữ như bản clang, hãy bắt lỗi bằng cách đọc kỹ mã và dựng bảng vết. Lưu ý thêm: khi chạy chuyển hướng đầu vào bằng <code>&lt; tests/q1-1.in</code>, dữ liệu bạn nhập <em>không</em> hiện lại trên màn hình; khi gõ tay trực tiếp trong terminal, màn hình sẽ hiện thêm phần chữ bạn gõ. Bài lab giữ chặt trong phạm vi Chương 5 (chỉ dùng <code>&lt;stdio.h&gt;</code>; chưa sửa biến bằng con trỏ, chưa dùng <code>&lt;math.h&gt;</code>, mảng, chuỗi hay tệp tin — các phần đó sẽ học từ Chương 6 tới Chương 10).</p>

<p><strong>Bước 1 — Dựng trọn bộ khởi đầu ngay trong terminal</strong> (Terminal macOS, Terminal Linux, hoặc <strong>Git Bash</strong> trên Windows). Chép và chạy đúng một khối lệnh này — nó tạo thư mục <code>khoi-dau/</code> chứa máy chấm <code>cham.sh</code>, các tệp khởi đầu <code>q1.c</code>–<code>q5.c</code>, <code>stack_probe.c</code> và toàn bộ 16 cặp test (<code>tests/q1-1.in</code>..<code>q5-3.ans</code>):</p>
<pre><code class="language-bash">mkdir -p khoi-dau/tests &amp;&amp; cd khoi-dau
cat &gt; cham.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
# May cham nho kieu PE cho Lab chuong 5 (chay tren macOS / Linux / Git Bash Windows)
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
#include &lt;stdio.h&gt;

/* TODO 1: Khai bao 4 nguyen mau ham (prototype) co ten tham so ro rang:
 *   int isValidCircuit(double r1, double r2, double rLoad, double v);
 *   double calcParallel(double r1, double r2);
 *   double calcTotalResistance(double r1, double r2, double rLoad);
 *   double calcPower(double v, double totalR);
 */

int main(void) {
    int n, i;
    int validCount = 0;

    if (scanf("%d", &amp;n) != 1 || n &lt; 1 || n &gt; 50) {
        return 0;
    }

    for (i = 1; i &lt;= n; i++) {
        double r1, r2, rLoad, v;
        if (scanf("%lf %lf %lf %lf", &amp;r1, &amp;r2, &amp;rLoad, &amp;v) != 4) {
            break;
        }

        /* TODO 2: Goi isValidCircuit(r1, r2, rLoad, v).
         * - Neu tra ve 0: in "Case %d: INVALID&#92;n"
         * - Neu tra ve 1: tang validCount, tinh totalR, current = v / totalR, power,
         *   roi in "Case %d: R=%.2f I=%.2f P=%.2f&#92;n"
         */
        (void)r1;
        (void)r2;
        (void)rLoad;
        (void)v;
    }

    printf("Valid circuits: %d/%d&#92;n", validCount, n);
    return 0;
}

/* TODO 3: Dinh nghia 4 ham ben duoi main (khong dung bien toan cuc, khong scanf/printf ben trong ham tinh) */
EOF
cat &gt; q2.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;

/* Prototype san theo quy tac phong cach Chuong 5 */
int isLeapYear(int y);
int daysInMonth(int m, int y);
int isValidDate(int d, int m, int y);
int dayOfYear(int d, int m, int y);

int main(void) {
    int d, m, y, duration;

    if (scanf("%d %d %d %d", &amp;d, &amp;m, &amp;y, &amp;duration) != 4) {
        return 0;
    }

    /* TODO 1: Neu !isValidDate(d, m, y) hoac duration &lt; 1 || duration &gt; 30:
     * in "INVALID_BOOKING&#92;n" va return 0;
     * Nguoc lai tinh doy = dayOfYear(d, m, y), totalDays = isLeapYear(y) ? 366 : 365,
     * daysLeft = totalDays - doy, va in 4 dong theo dung dac ta.
     */
    (void)d;
    (void)m;
    (void)y;
    (void)duration;

    return 0;
}

int isLeapYear(int y) {
    /* TODO 2: Cong thuc nam nhuan DUNG (canh giac 1900 khong nhuan, 2000 nhuan) */
    (void)y;
    return 0;
}

int daysInMonth(int m, int y) {
    /* TODO 3: Tra 28/29 cho thang 2 (goi isLeapYear), 30 cho 4/6/9/11, 31 cho thang con lai, 0 neu m ngoai 1..12 */
    (void)m;
    (void)y;
    return 0;
}

int isValidDate(int d, int m, int y) {
    /* TODO 4: Kiem y &gt;= 1, 1 &lt;= m &lt;= 12, 1 &lt;= d &lt;= daysInMonth(m, y) */
    (void)d;
    (void)m;
    (void)y;
    return 0;
}

int dayOfYear(int d, int m, int y) {
    /* TODO 5: Cong so ngay cua cac thang 1..(m-1) bang cach goi daysInMonth(i, y), roi cong d */
    (void)d;
    (void)m;
    (void)y;
    return 0;
}
EOF
cat &gt; q3.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;

int gcd(int a, int b);
int lcm(int a, int b);
int isPrime(int value);
void printFirstPrimes(int k);
int isPowerOf2(int n);

int main(void) {
    int choice = 0;

    do {
        if (scanf("%d", &amp;choice) != 1) {
            choice = 0;
        } else {
            switch (choice) {
                case 1: {
                    int a, b;
                    if (scanf("%d %d", &amp;a, &amp;b) != 2) {
                        choice = 0;
                    } else {
                        /* TODO 1: Kiem a &lt;= 0 || b &lt;= 0 -&gt; "INVALID_INPUT&#92;n", nguoc lai in "GCD=%d LCM=%d&#92;n" */
                        (void)a;
                        (void)b;
                    }
                    break;
                }
                case 2: {
                    int k;
                    if (scanf("%d", &amp;k) != 1) {
                        choice = 0;
                    } else {
                        /* TODO 2: Kiem k &lt; 1 || k &gt; 50 -&gt; "INVALID_INPUT&#92;n", nguoc lai goi printFirstPrimes(k) */
                        (void)k;
                    }
                    break;
                }
                case 3: {
                    int n;
                    if (scanf("%d", &amp;n) != 1) {
                        choice = 0;
                    } else {
                        /* TODO 3: Goi isPowerOf2(n) -&gt; in "POWER_OF_2&#92;n" hoac "NOT_POWER_OF_2&#92;n" */
                        (void)n;
                    }
                    break;
                }
                case 0:
                    printf("BYE&#92;n");
                    break;
                default:
                    printf("INVALID_CHOICE&#92;n");
                    break;
            }
        }
    } while (choice != 0);

    return 0;
}

int gcd(int a, int b) {
    /* TODO 4: Thuat toan Euclid */
    (void)a;
    (void)b;
    return 1;
}

int lcm(int a, int b) {
    /* TODO 5: Chia truoc nhan sau de tranh tran int */
    (void)a;
    (void)b;
    return 0;
}

int isPrime(int value) {
    /* TODO 6: Tra 0 neu value &lt; 2; kiem uoc i*i &lt;= value */
    (void)value;
    return 0;
}

void printFirstPrimes(int k) {
    /* TODO 7: In k so nguyen to dau cach nhau dung 1 dau cach, KHONG co dau cach thua cuoi dong, ket thuc bang '&#92;n' */
    (void)k;
}

int isPowerOf2(int n) {
    /* TODO 8: Chan n &gt; 0 va dung (n &amp; (n - 1)) == 0 (chu y cap ngoac quanh phep &amp;) */
    (void)n;
    return 0;
}
EOF
cat &gt; q4.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;

/* KHONG duoc khai bao bien toan cuc trong bai nay! */
int nextSessionId(void);
int clampScore(int val, int minVal, int maxVal);
int applyDelta(int score, int delta);
void printSession(int id, int before, int after);

int main(void) {
    int initScore;
    int score;
    int delta;
    int sessionCount = 0;

    if (scanf("%d", &amp;initScore) != 1) {
        return 0;
    }

    /* TODO 1: Kep initScore vao [0, 100] bang clampScore */
    score = initScore;

    while (scanf("%d", &amp;delta) == 1 &amp;&amp; delta != 0) {
        /* TODO 2:
         * - Lay ma phien moi bang nextSessionId()
         * - Luu oldScore = score
         * - Cap nhat score = applyDelta(score, delta)
         * - Goi printSession(id, oldScore, score)
         * - Tang sessionCount
         */
    }

    printf("Summary: sessions=%d final_score=%d&#92;n", sessionCount, score);
    return 0;
}

int nextSessionId(void) {
    /* TODO 3: Dung bien cuc bo static khoi tao 1000, tang 1 moi lan goi va tra ve */
    return 1000;
}

int clampScore(int val, int minVal, int maxVal) {
    /* TODO 4: Kep val trong [minVal, maxVal] */
    (void)minVal;
    (void)maxVal;
    return val;
}

int applyDelta(int score, int delta) {
    /* TODO 5: Goi clampScore(score + delta, 0, 100) */
    (void)delta;
    return score;
}

void printSession(int id, int before, int after) {
    /* TODO 6: In "Session #%d: %d -&gt; %d&#92;n" */
    (void)id;
    (void)before;
    (void)after;
}
EOF
cat &gt; stack_probe.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;

/* Chuong trinh thi nghiem Nhiem vu 4B: quan sat Data vs Stack, Pass by Value,
 * auto vs static va Shadowing ("Local first, Global later").
 * Khong can sua ma - bien dich va chay:
 *   gcc -std=c11 -Wall -Wextra -o stack_probe stack_probe.c &amp;&amp; ./stack_probe
 */

int g_level = 100;

void inspectFrame(int param) {
    int localVar = param + 1;
    printf("  inside inspectFrame: &amp;param=%p &amp;localVar=%p&#92;n",
           (void *)&amp;param, (void *)&amp;localVar);
}

void brokenSwap(int a, int b) {
    int temp = a;
    a = b;
    b = temp;
    printf("  inside brokenSwap : a=%d b=%d (&amp;a=%p &amp;b=%p)&#92;n",
           a, b, (void *)&amp;a, (void *)&amp;b);
}

int countAuto(void) {
    int c = 0;
    c++;
    return c;
}

int countStatic(void) {
    static int c = 0;
    c++;
    return c;
}

void showShadow(void) {
    int g_level = 7; /* che bien toan cuc ben trong showShadow */
    printf("  inside showShadow : g_level=%d (local wins)&#92;n", g_level);
}

int main(void) {
    int mainVal = 42;
    int a = 5, b = 8;
    int i;

    printf("[1] Memory segments (Data vs Stack):&#92;n");
    printf("  main: &amp;g_level=%p (Data) &amp;mainVal=%p (Stack)&#92;n",
           (void *)&amp;g_level, (void *)&amp;mainVal);
    inspectFrame(mainVal);

    printf("[2] Pass by value (brokenSwap):&#92;n");
    printf("  before brokenSwap : a=%d b=%d (&amp;a=%p &amp;b=%p)&#92;n",
           a, b, (void *)&amp;a, (void *)&amp;b);
    brokenSwap(a, b);
    printf("  after  brokenSwap : a=%d b=%d (unchanged in main)&#92;n", a, b);

    printf("[3] Extent (auto vs static):&#92;n");
    for (i = 1; i &lt;= 3; i++) {
        printf("  call %d: auto=%d static=%d&#92;n", i, countAuto(), countStatic());
    }

    printf("[4] Scope &amp; Shadowing (Local first, Global later):&#92;n");
    printf("  before showShadow : g_level=%d&#92;n", g_level);
    showShadow();
    printf("  after  showShadow : g_level=%d (global untouched)&#92;n", g_level);

    return 0;
}
EOF
cat &gt; q5.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;

/* Tep hong co y cho Nhiem vu 5: chua 6 loi kinh dien Chuong 5.
 * Hay bien dich voi -std=c11 -Wall -Wextra de chan Dot 1,
 * sau do chay bash cham.sh q5 va dung bang vet da khung de san Dot 2.
 * Luu y: tren GCC/Dev-C++, cau chu loi/canh bao co the khac Apple clang.
 */

int weightedScore(int core, int bonus, int penalty);
void trySwap(int a, int b);
void printReport(double avg, int weighted, int lowVal, int highVal);

int main(void) {
    int core, bonus, penalty;
    int lowVal, highVal;
    double avg;
    int weighted;

    if (scanf("%d %d %d", &amp;core, &amp;bonus, &amp;penalty) != 3) {
        return 0;
    }

    avg = avgThree(core, bonus, penalty);
    weighted = weightedScore(bonus, core, penalty);

    lowVal = core;
    highVal = penalty;
    if (lowVal &gt; highVal) {
        trySwap(lowVal, highVal);
    }

    printReport(avg, weighted, lowVal, highVal);
    return 0;
}

double avgThree(int a, int b, int c) {
    return (a + b + c) / 3;
}

int weightedScore(int core, int bonus, int penalty) {
    int result = (2 * core + bonus - penalty) / 3;
    (void)result;
}

void trySwap(int a, int b) {
    int temp = a;
    a = b;
    b = temp;
}

void printReport(double avg, int weighted, int lowVal, int highVal) {
    printf("Average: %.2f&#92;n", avg);
    printf("Weighted: %d&#92;n", weighted);
    printf("Range(core, penalty): %d..%d&#92;n", lowVal, highVal);
    return 0;
}
EOF
cat &gt; tests/q1-1.ans &lt;&lt;'EOF'
Case 1: R=6.00 I=2.00 P=24.00
Case 2: R=11.67 I=2.06 P=49.37
Case 3: INVALID
Valid circuits: 2/3
EOF
cat &gt; tests/q1-1.in &lt;&lt;'EOF'
3
6 6 3 12
10 20 5 24
0 10 5 12
EOF
cat &gt; tests/q1-2.ans &lt;&lt;'EOF'
Case 1: R=5.00 I=2.00 P=20.00
Case 2: R=10.00 I=2.00 P=40.00
Valid circuits: 2/2
EOF
cat &gt; tests/q1-2.in &lt;&lt;'EOF'
2
12 4 2 10
8 8 6 20
EOF
cat &gt; tests/q1-3.ans &lt;&lt;'EOF'
Case 1: INVALID
Case 2: INVALID
Valid circuits: 0/2
EOF
cat &gt; tests/q1-3.in &lt;&lt;'EOF'
2
-5 10 2 12
6 6 3 0
EOF
cat &gt; tests/q2-1.ans &lt;&lt;'EOF'
Leap year: YES
Day of year: 60
Days left in year: 306
Crosses year end: NO
EOF
cat &gt; tests/q2-1.in &lt;&lt;'EOF'
29 2 2024 5
EOF
cat &gt; tests/q2-2.ans &lt;&lt;'EOF'
INVALID_BOOKING
EOF
cat &gt; tests/q2-2.in &lt;&lt;'EOF'
29 2 1900 3
EOF
cat &gt; tests/q2-3.ans &lt;&lt;'EOF'
Leap year: YES
Day of year: 360
Days left in year: 6
Crosses year end: YES
EOF
cat &gt; tests/q2-3.in &lt;&lt;'EOF'
25 12 2000 10
EOF
cat &gt; tests/q2-4.ans &lt;&lt;'EOF'
INVALID_BOOKING
EOF
cat &gt; tests/q2-4.in &lt;&lt;'EOF'
31 4 2025 2
EOF
cat &gt; tests/q3-1.ans &lt;&lt;'EOF'
GCD=12 LCM=720
2 3 5 7 11
POWER_OF_2
NOT_POWER_OF_2
BYE
EOF
cat &gt; tests/q3-1.in &lt;&lt;'EOF'
1 48 180
2 5
3 16
3 12
0
EOF
cat &gt; tests/q3-2.ans &lt;&lt;'EOF'
GCD=10000 LCM=300000
INVALID_INPUT
2
INVALID_INPUT
NOT_POWER_OF_2
POWER_OF_2
POWER_OF_2
INVALID_CHOICE
BYE
EOF
cat &gt; tests/q3-2.in &lt;&lt;'EOF'
1 50000 60000
1 -4 10
2 1
2 0
3 0
3 1
3 1024
9
0
EOF
cat &gt; tests/q3-3.ans &lt;&lt;'EOF'
2 3 5 7 11 13 17 19 23 29
BYE
EOF
cat &gt; tests/q3-3.in &lt;&lt;'EOF'
2 10
0
EOF
cat &gt; tests/q4-1.ans &lt;&lt;'EOF'
Session #1001: 80 -&gt; 95
Session #1002: 95 -&gt; 100
Session #1003: 100 -&gt; 70
Summary: sessions=3 final_score=70
EOF
cat &gt; tests/q4-1.in &lt;&lt;'EOF'
80
15 10 -30 0
EOF
cat &gt; tests/q4-2.ans &lt;&lt;'EOF'
Session #1001: 10 -&gt; 0
Session #1002: 0 -&gt; 5
Summary: sessions=2 final_score=5
EOF
cat &gt; tests/q4-2.in &lt;&lt;'EOF'
10
-25 5 0
EOF
cat &gt; tests/q4-3.ans &lt;&lt;'EOF'
Summary: sessions=0 final_score=100
EOF
cat &gt; tests/q4-3.in &lt;&lt;'EOF'
120
0
EOF
cat &gt; tests/q5-1.ans &lt;&lt;'EOF'
Average: 61.67
Weighted: 61
Range(core, penalty): 40..80
EOF
cat &gt; tests/q5-1.in &lt;&lt;'EOF'
80 65 40
EOF
cat &gt; tests/q5-2.ans &lt;&lt;'EOF'
Average: 6.00
Weighted: 3
Range(core, penalty): 5..7
EOF
cat &gt; tests/q5-2.in &lt;&lt;'EOF'
5 6 7
EOF
cat &gt; tests/q5-3.ans &lt;&lt;'EOF'
Average: 75.67
Weighted: 66
Range(core, penalty): 62..95
EOF
cat &gt; tests/q5-3.in &lt;&lt;'EOF'
95 70 62
EOF</code></pre>

<p><strong>Trên Windows không có Git Bash (Dev-C++ / Command Prompt):</strong> Tạo thư mục <code>khoi-dau</code> và thư mục con <code>khoi-dau&#92;tests</code>, rồi mở Dev-C++ hoặc Notepad tạo từng tệp và dán nguyên nội dung nằm giữa <code>&lt;&lt;'EOF'</code> và <code>EOF</code>. Bạn <em>không</em> cần gõ tay 16 bộ test: biên dịch bằng <code>gcc -std=c11 -Wall -Wextra -o q1.exe q1.c</code>, rồi chuyển hướng dữ liệu và so sánh tự động từng dòng với tệp đáp án bằng lệnh <code>fc</code> trong Command Prompt, ví dụ: <code>q1.exe &lt; tests&#92;q1-1.in &gt; out.txt &amp; fc out.txt tests&#92;q1-1.ans</code> (lặp lại cho từng cặp <code>qX-k.in</code> / <code>qX-k.ans</code>). <strong>Nhánh “Đạt khi” cho Windows không có Git Bash:</strong> ở mọi chỗ bài ghi <code>bash cham.sh qX</code> in <code>KET QUA: n/n test DAT</code> (hoặc <code>16/16 test DAT</code> ở mục chung), bạn đạt khi biên dịch với <code>-std=c11 -Wall -Wextra</code> cho 0 lỗi, 0 cảnh báo và lệnh <code>fc</code> báo không có khác biệt (<code>FC: no differences encountered</code>) cho từng cặp test của nhiệm vụ đó (đủ 16 cặp cho cả bài lab).</p>

<p><strong>Cây thư mục khởi đầu:</strong></p>
<pre><code class="language-text">khoi-dau/
├── cham.sh            # May cham nho kieu PE (bien dich -std=c11 -Wall -Wextra + diff)
├── q1.c               # Nhiem vu 1: Module mach nguon LabFlow (4 ham)
├── q2.c               # Nhiem vu 2: Kiem lich dat phong &amp; nam nhuan LabFlow (4 ham)
├── q3.c               # Nhiem vu 3: Menu chan doan IoT dung do-while (5 ham)
├── q4.c               # Nhiem vu 4A: Cap ma phien static &amp; diem tin cay (4 ham, 0 bien toan cuc)
├── stack_probe.c      # Nhiem vu 4B: Thi nghiem Data/Stack, pass-by-value, static &amp; shadowing
├── q5.c               # Nhiem vu 5: Tep hong cua dong doi (6 loi kinh dien Chuong 5)
└── tests/             # 16 cap test (q1-1..q1-3, q2-1..q2-4, q3-1..q3-3, q4-1..q4-3, q5-1..q5-3)</code></pre>

<p><strong>Kiểm tra nhanh <code>cham.sh</code>:</strong> Chạy thử <code>bash cham.sh q1</code> trước khi sửa mã — máy chấm sẽ biên dịch được và báo <code>SAI</code> vì các chỗ <code>TODO</code> chưa viết. Giờ làm lần lượt từ Nhiệm vụ 1 đến Nhiệm vụ 5.</p>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Tách module tính điện trở &amp; công suất nguồn LabFlow (<code>q1.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Luyện quy trình 4 bước nhận diện module, độ kết dính theo chức năng (functional cohesion) và ghép nối dữ liệu (data coupling) từ <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-0a-slides-module-cohesion-coupling">5.0a</a>, kết hợp đặt nguyên mẫu (prototype) trên <code>main</code>, kiểu trả về <code>double</code> và gọi lặp lại một hàm nhiều lần trong vòng lặp từ <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-0b-slides-ham-c-prototype">5.0b (slide 28–45)</a>. Thay vì trộn <code>scanf</code>/<code>printf</code> vào trong hàm tính toán (phản mẫu ở slide 15), mọi hàm tính chỉ nhận tham số và trả về đúng một kết quả.</p>
<p><strong>Đặc tả đề bài:</strong> Một mạch cấp nguồn bàn thử IoT của LabFlow gồm hai điện trở mắc song song <code>r1</code>, <code>r2</code> (Ohm) nối tiếp với điện trở tải <code>rLoad</code> (Ohm) dưới điện áp <code>v</code> (Volt). Cho số nguyên <code>n</code> (<code>1 &lt;= n &lt;= 50</code>), tiếp theo là <code>n</code> dòng gồm 4 số thực <code>double</code>: <code>r1 r2 rLoad v</code>. Bạn <strong>bắt buộc</strong> khai báo đủ 4 nguyên mẫu (có ghi tên tham số) ở trên <code>main</code> và định nghĩa 4 hàm bên dưới <code>main</code>:</p>
<ul>
<li><code>int isValidCircuit(double r1, double r2, double rLoad, double v)</code> — trả về <code>1</code> nếu cả 4 giá trị đều lớn hơn hẳn <code>0.0</code>, ngược lại trả về <code>0</code> (đúng quy ước hàm kiểm tra Chương 5: xét mọi ca SAI trả <code>0</code>, còn lại trả <code>1</code>).</li>
<li><code>double calcParallel(double r1, double r2)</code> — trả về điện trở tương đương mắc song song <code>(r1 * r2) / (r1 + r2)</code> (tương đương <code>1.0 / (1.0/r1 + 1.0/r2)</code> với điện trở dương).</li>
<li><code>double calcTotalResistance(double r1, double r2, double rLoad)</code> — <strong>hàm gọi hàm</strong>: gọi <code>calcParallel(r1, r2)</code> rồi cộng <code>rLoad</code>.</li>
<li><code>double calcPower(double v, double totalR)</code> — trả về công suất <code>(v * v) / totalR</code>.</li>
</ul>
<p>Với từng bộ mạch <code>i</code> (từ <code>1</code> đến <code>n</code>): nếu không hợp lệ in <code>Case %d: INVALID</code>; nếu hợp lệ tính <code>totalR</code>, <code>I = v / totalR</code> và <code>P = calcPower(v, totalR)</code> rồi in <code>Case %d: R=%.2f I=%.2f P=%.2f</code>. Dòng cuối in <code>Valid circuits: %d/%d</code>. Không dùng biến toàn cục.</p>
<p><strong>Dữ liệu vào mẫu (<code>tests/q1-1.in</code>):</strong></p>
<pre><code class="language-text">3
6 6 3 12
10 20 5 24
0 10 5 12</code></pre>
<p><strong>Output mong đợi (chạy thật từ lời giải):</strong></p>
<div class="out">Case 1: R=6.00 I=2.00 P=24.00
Case 2: R=11.67 I=2.06 P=49.37
Case 3: INVALID
Valid circuits: 2/3</div>
<p><strong>Lệnh biên dịch &amp; chấm thử:</strong></p>
<pre><code class="language-bash">bash cham.sh q1</code></pre>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q1</code> in <code>KET QUA: 3/3 test DAT</code> với 0 cảnh báo (trên Windows không có Git Bash: 0 cảnh báo và cả 3 output khớp từng dòng với <code>tests&#92;q1-1.ans</code>..<code>q1-3.ans</code> qua <code>fc</code>), cả 4 prototype nằm trên <code>main</code>, và không hàm tính nào gọi <code>scanf</code> hay <code>printf</code>.</p>

<h4>Nhiệm vụ 2 — Bộ kiểm tra lịch đặt phòng LabFlow phân tầng nhiều lớp (<code>q2.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Luyện thiết kế hàm gọi hàm 3 tầng (<code>main</code> → <code>isValidDate</code> / <code>dayOfYear</code> → <code>daysInMonth</code> → <code>isLeapYear</code>) theo <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-0c-slides-stack-scope-walkthrough">5.0c (slide 68)</a>, đồng thời rèn phản xạ tự kiểm công thức và tránh lỗi công thức năm nhuận bị in sai ngay trên slide 68 (lỗi nhận nhầm năm tròn thế kỷ <code>1900</code> là năm nhuận).</p>
<p><strong>Đặc tả đề bài:</strong> Nhập 4 số nguyên <code>d m y duration</code> (ngày, tháng, năm — chú ý thứ tự <strong>d m y</strong> kiểu Việt Nam, khác với <code>m d y</code> kiểu Mỹ trên slide 68! — và số ngày mượn <code>duration</code>). Hoàn thiện 4 hàm đã có prototype bên dưới <code>main</code>:</p>
<ul>
<li><code>int isLeapYear(int y)</code> — trả <code>1</code> nếu <code>(y % 4 == 0 &amp;&amp; y % 100 != 0) || (y % 400 == 0)</code>, ngược lại <code>0</code>.</li>
<li><code>int daysInMonth(int m, int y)</code> — trả <code>0</code> nếu <code>m &lt; 1 || m &gt; 12</code>; trả <code>29</code> hoặc <code>28</code> cho tháng <code>2</code> bằng cách gọi <code>isLeapYear(y)</code>; trả <code>30</code> cho các tháng <code>4, 6, 9, 11</code>; và <code>31</code> cho các tháng còn lại.</li>
<li><code>int isValidDate(int d, int m, int y)</code> — chỉ trả <code>1</code> khi <code>y &gt;= 1</code>, <code>1 &lt;= m &lt;= 12</code> và <code>1 &lt;= d &lt;= daysInMonth(m, y)</code>.</li>
<li><code>int dayOfYear(int d, int m, int y)</code> — cộng dồn <code>daysInMonth(i, y)</code> với <code>i = 1..m-1</code> rồi cộng thêm <code>d</code>.</li>
</ul>
<p>Trong <code>main()</code>: nếu <code>!isValidDate(d, m, y) || duration &lt; 1 || duration &gt; 30</code> thì in <code>INVALID_BOOKING</code> rồi kết thúc. Ngược lại tính <code>totalDays = isLeapYear(y) ? 366 : 365</code>, <code>doy = dayOfYear(d, m, y)</code>, <code>daysLeft = totalDays - doy</code> và in đúng 4 dòng theo mẫu (trong đó <code>Crosses year end</code> là <code>YES</code> nếu <code>doy + duration &gt; totalDays</code>, ngược lại là <code>NO</code>).</p>
<p><strong>Dữ liệu vào 1 (<code>tests/q2-1.in</code>) và output mong đợi:</strong></p>
<pre><code class="language-text">29 2 2024 5</code></pre>
<div class="out">Leap year: YES
Day of year: 60
Days left in year: 306
Crosses year end: NO</div>
<p><strong>Dữ liệu vào 2 — bẫy năm tròn thế kỷ 1900 (<code>tests/q2-2.in</code>) và output mong đợi:</strong></p>
<pre><code class="language-text">29 2 1900 3</code></pre>
<div class="out">INVALID_BOOKING</div>
<p><strong>Dữ liệu vào 3 — phiếu mượn vắt qua năm mới năm 2000 (<code>tests/q2-3.in</code>) và output mong đợi:</strong></p>
<pre><code class="language-text">25 12 2000 10</code></pre>
<div class="out">Leap year: YES
Day of year: 360
Days left in year: 6
Crosses year end: YES</div>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q2</code> in <code>KET QUA: 4/4 test DAT</code> với 0 cảnh báo (trên Windows không có Git Bash: 0 cảnh báo và cả 4 output khớp <code>tests&#92;q2-1.ans</code>..<code>q2-4.ans</code> qua <code>fc</code>), từ chối <code>29 2 1900</code> và chấp nhận <code>25 12 2000</code>.</p>

<h4>Nhiệm vụ 3 — Menu chẩn đoán thiết bị IoT LabFlow gọi 5 hàm riêng (<code>q3.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Luyện trực tiếp chuẩn đầu ra <strong>CLO4</strong> cho đề PE: viết vòng lặp menu <code>do-while</code> gọn gàng trong <code>main()</code> điều phối sang các hàm chuyên biệt (tuyệt đối không gọi đệ quy <code>main()</code> — luật phong cách 4 trên slide 48), đồng thời thực chiến thuật toán Euclid <code>gcd</code> và <code>lcm</code> chống tràn số (<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-0c-slides-stack-scope-walkthrough">5.0c slide 59</a>), kiểm tra và liệt kê số nguyên tố không thừa dấu cách cuối dòng (<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-0c-slides-stack-scope-walkthrough">slide 57–58</a>), cùng phép kiểm luỹ thừa của 2 bằng toán tử bit (<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-0c-slides-stack-scope-walkthrough">slide 67</a>).</p>
<p><strong>Đặc tả đề bài:</strong> Lặp đọc mã lệnh nguyên <code>choice</code> trong vòng <code>do-while (choice != 0)</code>:</p>
<ul>
<li><code>1</code> — Đồng bộ chu kỳ bảo trì: đọc hai số nguyên <code>a b</code>. Nếu <code>a &lt;= 0 || b &lt;= 0</code> in <code>INVALID_INPUT</code>; ngược lại in <code>GCD=%d LCM=%d</code> bằng <code>gcd(a, b)</code> và <code>lcm(a, b) = a / gcd(a, b) * b</code> (CHIA trước rồi mới NHÂN để cặp <code>50000 60000</code> không làm tràn kiểu <code>int</code> 32-bit!).</li>
<li><code>2</code> — Danh sách mã cảm biến nguyên tố: đọc <code>k</code>. Nếu <code>k &lt; 1 || k &gt; 50</code> in <code>INVALID_INPUT</code>; ngược lại gọi <code>printFirstPrimes(k)</code> (hàm này gọi <code>isPrime(value)</code> với cận vòng lặp <code>i * i &lt;= value</code>) in <code>k</code> số nguyên tố đầu tiên cách nhau đúng 1 dấu cách và <strong>không có dấu cách hay dấu phẩy thừa ở cuối dòng</strong>.</li>
<li><code>3</code> — Kiểm tra kích thước bộ đệm firmware: đọc <code>n</code>. Gọi <code>isPowerOf2(n)</code> trả về <code>n &gt; 0 &amp;&amp; (n &amp; (n - 1)) == 0</code> (bắt buộc bọc ngoặc quanh phép <code>&amp;</code> vì <code>==</code> có độ ưu tiên cao hơn <code>&amp;</code>, và chặn <code>n &gt; 0</code> để tránh dương tính giả tại <code>n = 0</code>!). In <code>POWER_OF_2</code> hoặc <code>NOT_POWER_OF_2</code>.</li>
<li><code>0</code> — In <code>BYE</code> và thoát vòng lặp. Mọi lựa chọn khác in <code>INVALID_CHOICE</code>.</li>
<li><strong>Hết dữ liệu / lỗi đọc giữa lệnh:</strong> Nếu hết dữ liệu (EOF) hoặc <code>scanf</code> thất bại giữa một lệnh trước khi gặp <code>0</code> thì kết thúc vòng lặp ngay, không in gì thêm (không in <code>BYE</code>).</li>
</ul>
<p><strong>Dữ liệu vào 1 (<code>tests/q3-1.in</code>) và output mong đợi:</strong></p>
<pre><code class="language-text">1 48 180
2 5
3 16
3 12
0</code></pre>
<div class="out">GCD=12 LCM=720
2 3 5 7 11
POWER_OF_2
NOT_POWER_OF_2
BYE</div>
<p><strong>Dữ liệu vào 2 — kiểm tràn số &amp; các ca biên (<code>tests/q3-2.in</code>) và output mong đợi:</strong></p>
<pre><code class="language-text">1 50000 60000
1 -4 10
2 1
2 0
3 0
3 1
3 1024
9
0</code></pre>
<div class="out">GCD=10000 LCM=300000
INVALID_INPUT
2
INVALID_INPUT
NOT_POWER_OF_2
POWER_OF_2
POWER_OF_2
INVALID_CHOICE
BYE</div>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q3</code> in <code>KET QUA: 3/3 test DAT</code> với 0 cảnh báo (trên Windows không có Git Bash: 0 cảnh báo và cả 3 output khớp <code>tests&#92;q3-1.ans</code>..<code>q3-3.ans</code> qua <code>fc</code>), ra đúng <code>GCD=10000 LCM=300000</code> cho <code>50000 60000</code> và <code>NOT_POWER_OF_2</code> cho <code>0</code>.</p>

<h4>Nhiệm vụ 4A — Cấp mã phiên bằng <code>static</code> cục bộ &amp; cập nhật điểm theo giá trị (<code>q4.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Luyện trực tiếp <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-0c-slides-stack-scope-walkthrough">5.0c (slide 60–63)</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-3-scope">5.3 — Phạm vi biến</a>: cách lưu trạng thái qua nhiều lần gọi hàm bằng <strong>biến cục bộ <code>static</code></strong> (sống suốt chương trình nhưng tầm nhìn đóng kín trong hàm) mà <strong>không dùng biến toàn cục</strong>, và cách cập nhật biến an toàn dưới cơ chế truyền theo giá trị bằng lệnh gán kết quả trả về (<code>score = applyDelta(score, delta);</code>) trước khi sang con trỏ ở <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-2-pass-by-reference">Chương 6</a>.</p>
<p><strong>Đặc tả đề bài:</strong> Nhập điểm tin cậy ban đầu <code>initScore</code> và kẹp vào đoạn <code>[0, 100]</code> bằng <code>clampScore(initScore, 0, 100)</code>. Sau đó đọc liên tiếp các số nguyên <code>delta</code> cho tới khi gặp giá trị <code>0</code> (sentinel — giá trị báo hiệu kết thúc) hoặc hết dữ liệu. Với mỗi <code>delta</code> khác <code>0</code>: lấy mã phiên tăng dần bắt đầu từ <code>1001</code> qua <code>int nextSessionId(void)</code> (dùng <code>static int seq = 1000;</code> — <strong>cấm khai biến toàn cục</strong>), cập nhật <code>score = applyDelta(score, delta)</code>, rồi gọi <code>printSession(id, oldScore, score)</code> in <code>Session #%d: %d -&gt; %d</code>. Sau vòng lặp in <code>Summary: sessions=%d final_score=%d</code>.</p>
<p><strong>Dữ liệu vào mẫu (<code>tests/q4-1.in</code>) và output mong đợi:</strong></p>
<pre><code class="language-text">80
15 10 -30 0</code></pre>
<div class="out">Session #1001: 80 -&gt; 95
Session #1002: 95 -&gt; 100
Session #1003: 100 -&gt; 70
Summary: sessions=3 final_score=70</div>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q4</code> in <code>KET QUA: 3/3 test DAT</code> với 0 cảnh báo (trên Windows không có Git Bash: 0 cảnh báo và cả 3 output khớp <code>tests&#92;q4-1.ans</code>..<code>q4-3.ans</code> qua <code>fc</code>) và không có biến toàn cục nào trong <code>q4.c</code>.</p>

<h4>Nhiệm vụ 4B — Phòng thí nghiệm RAM: Data vs Stack, Truyền theo giá trị, <code>static</code> &amp; Che biến (<code>stack_probe.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Bạn cần <em>nhìn tận mắt</em> ngăn xếp lời gọi hoạt động ra sao thay vì học vẹt slide. Trước khi chạy <code>stack_probe.c</code>, hãy nhìn lại 4 phân đoạn bộ nhớ của chương trình C trong <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-0c-slides-stack-scope-walkthrough">5.0c (slide 50–53, 61–64)</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-2-ham">5.2</a>:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Code segment (Đoạn mã)</span><span class="lz-v">Chứa lệnh máy của <code>main()</code>, <code>inspectFrame()</code>, <code>brokenSwap()</code> — chỉ đọc khi chạy.</span></div>
<div class="lz-layer"><span class="lz-k">Data segment (Đoạn dữ liệu)</span><span class="lz-v">Chứa biến toàn cục (<code>g_level</code>) và biến cục bộ <code>static</code> (<code>seq</code>, <code>c</code>) — cấp lúc khởi động, tự khởi tạo bằng 0, sống tới khi chương trình kết thúc.</span></div>
<div class="lz-layer"><span class="lz-k">Heap (Vùng cấp phát động)</span><span class="lz-v">Bộ nhớ xin và trả thủ công bằng <code>malloc</code>/<code>free</code> (sẽ học ở Chương 6 và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-n2-1-stack-heap">Nâng cao N2</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Stack segment (Ngăn xếp)</span><span class="lz-v">Các khung lời gọi (stack frame) đẩy lên mỗi khi gọi hàm (chứa tham số, biến cục bộ tự động, địa chỉ trở về) và gỡ đi khi <code>return</code> — lý do bản sao truyền theo giá trị biến mất!</span></div>
</div>

<p><strong>Biên dịch và chạy chương trình thí nghiệm:</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o stack_probe stack_probe.c &amp;&amp; ./stack_probe</code></pre>
<p><strong>Output chạy thật (đo trên máy soạn: macOS arm64, Apple clang 21.0.0 — các địa chỉ thập lục phân trên máy bạn sẽ khác do hệ điều hành và cơ chế ngẫu nhiên hoá địa chỉ ASLR):</strong></p>
<div class="out">[1] Memory segments (Data vs Stack):
  main: &amp;g_level=0x102908000 (Data) &amp;mainVal=0x16d4fda38 (Stack)
  inside inspectFrame: &amp;param=0x16d4fd9bc &amp;localVar=0x16d4fd9b8
[2] Pass by value (brokenSwap):
  before brokenSwap : a=5 b=8 (&amp;a=0x16d4fda34 &amp;b=0x16d4fda30)
  inside brokenSwap : a=8 b=5 (&amp;a=0x16d4fd9bc &amp;b=0x16d4fd9b8)
  after  brokenSwap : a=5 b=8 (unchanged in main)
[3] Extent (auto vs static):
  call 1: auto=1 static=1
  call 2: auto=1 static=2
  call 3: auto=1 static=3
[4] Scope &amp; Shadowing (Local first, Global later):
  before showShadow : g_level=100
  inside showShadow : g_level=7 (local wins)
  after  showShadow : g_level=100 (global untouched)</div>
<p><strong>Đọc kỹ 4 hiện tượng trong bản đo mẫu trên (biên dịch ở <code>-O0</code> trên macOS arm64):</strong> (1) ở lần đo này, <code>&amp;g_level</code> (<code>0x1029...</code>, đoạn Data) nằm tách rất xa <code>&amp;mainVal</code> (<code>0x16d4...</code>, đoạn Stack) — việc Data và Stack tách xa nhau chỉ là hiện tượng thường gặp trên hệ điều hành hiện đại chứ không phải điều chắc chắn, và dạng tiền tố địa chỉ trên Windows/Linux sẽ khác; (2) ở lần đo này, <code>brokenSwap</code> tình cờ nhận lại cặp địa chỉ (<code>...9bc</code>, <code>...9b8</code>) mà khung <code>inspectFrame</code> vừa trả lại khi kết thúc — minh hoạ cho thao tác đẩy/gỡ khung ngăn xếp — đồng thời <code>a, b</code> của <code>brokenSwap</code> nằm ở địa chỉ hoàn toàn khác <code>a, b</code> của <code>main</code> (<code>...a34</code>, <code>...a30</code>), nên về tới <code>main</code> vẫn là <code>a=5 b=8</code> (trên máy bạn có thể không trùng với <code>inspectFrame</code>; chỉ cần 4 địa chỉ ở mục <code>[2]</code> đôi một khác nhau là đủ); (3) <code>countAuto</code> lần nào cũng đặt lại về <code>1</code> còn <code>countStatic</code> tăng <code>1 → 2 → 3</code>; (4) bên trong <code>showShadow</code>, biến cục bộ <code>int g_level = 7</code> che biến toàn cục (luật “Local first, Global later”), nên ra khỏi hàm <code>g_level</code> toàn cục vẫn nguyên là <code>100</code>.</p>
<p><strong>Đạt khi:</strong> <code>stack_probe</code> biên dịch 0 cảnh báo, chạy in ra 4 địa chỉ đôi một khác nhau ở mục <code>[2]</code> kèm <code>after brokenSwap : a=5 b=8</code>, in <code>auto=1 static=3</code> ở lượt gọi 3, và in chuỗi <code>100</code> → <code>7</code> → <code>100</code> ở mục <code>[4]</code>.</p>

<h4>Nhiệm vụ 5 — Giải cứu sự cố: sửa 6 lỗi kinh điển Chương 5 &amp; lập bảng vết đa khung (<code>q5.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Khi đi làm lẫn khi thi PE, một nửa thời gian của bạn là đọc lỗi biên dịch và lần vết đoạn mã biên dịch xanh nhưng in ra số sai. Nhiệm vụ này tổng hợp <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-0b-slides-ham-c-prototype">5.0b (prototype, <code>void</code>, quên <code>return</code>, chia nguyên)</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-0c-slides-stack-scope-walkthrough">5.0c (khớp đối số theo vị trí, truyền theo giá trị, chạy tay bảng vết đa khung ở slide 66)</a>.</p>
<p><strong>Đặc tả đề bài:</strong> Nhập 3 số nguyên <code>core bonus penalty</code>, chương trình <code>q5.c</code> phải in ra:</p>
<ul>
<li><code>Average: %.2f</code> — trung bình số thực của 3 số (<code>/ 3.0</code>).</li>
<li><code>Weighted: %d</code> — công thức chia nguyên <code>(2 * core + bonus - penalty) / 3</code> (tính từ trái sang phải).</li>
<li><code>Range(core, penalty): %d..%d</code> — cặp <code>(core, penalty)</code> đã sắp theo thứ tự tăng dần (<code>lowVal &lt;= highVal</code>).</li>
</ul>
<p><strong>Bước 1 — Đợt 1A (biên dịch nguyên bản khởi đầu):</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q5 q5.c</code></pre>
<p><strong>Output lỗi thật trên máy soạn (Apple clang 21.0.0 — trên GCC/Dev-C++ câu chữ sẽ khác):</strong></p>
<div class="out">q5.c:23:11: error: call to undeclared function 'avgThree'; ISO C99 and later do not support implicit function declarations [-Wimplicit-function-declaration]
   23 |     avg = avgThree(core, bonus, penalty);
      |           ^
q5.c:36:8: error: conflicting types for 'avgThree'
   36 | double avgThree(int a, int b, int c) {
      |        ^
q5.c:23:11: note: previous implicit declaration is here
   23 |     avg = avgThree(core, bonus, penalty);
      |           ^
q5.c:55:5: error: void function 'printReport' should not return a value [-Wreturn-mismatch]
   55 |     return 0;
      |     ^      ~
3 errors generated.</div>
<p>Hãy sửa hai chỗ báo lỗi này trước (Lỗi 1: thêm prototype <code>double avgThree(int a, int b, int c);</code> lên trên <code>main</code>; Lỗi 2: xoá câu <code>return 0;</code> lạc trong hàm <code>void printReport</code>). Trên GCC/MinGW (như Dev-C++), có thể chỉ là <em>cảnh báo</em> chứ không phải lỗi (ví dụ <code>return</code> có giá trị trong hàm <code>void</code>, hoặc cảnh báo thiếu prototype kèm <code>conflicting types</code>); vẫn phải sửa cả hai chỗ vì tiêu chí đạt là <strong>0 lỗi, 0 cảnh báo</strong>.</p>
<p><strong>Bước 2 — Đợt 1B (biên dịch lại TRƯỚC khi chạy!):</strong> Đừng vội chạy ngay sau khi sửa xong Đợt 1A — lúc này trình biên dịch mới đi tiếp vào bước phân tích luồng điều khiển và báo thêm một cảnh báo chí mạng:</p>
<div class="out">q5.c:38:1: warning: non-void function does not return a value [-Wreturn-type]
   38 | }
      | ^
1 warning generated.</div>
<p><strong>QUAN TRỌNG:</strong> Tuyệt đối <strong>không</strong> chạy tệp nhị phân khi còn Lỗi 3 (quên <code>return result;</code> trong hàm <code>int weightedScore</code>) — rơi ra khỏi hàm non-void rồi đem dùng giá trị trả về là <strong>hành vi không xác định (Undefined Behavior — UB)</strong>, kết quả sẽ ra rác khác nhau tuỳ máy và trình biên dịch. Sửa ngay Lỗi 3 bằng cách thay <code>(void)result;</code> thành <code>return result;</code>.</p>
<p><strong>Bước 3 — Đợt 2 (biên dịch 0 lỗi 0 cảnh báo nhưng vẫn sai! Chạy <code>bash cham.sh q5</code>):</strong></p>
<div class="out">=== q5 (q5.c) ===
  [SAI]  q5-1
         --- .q5-1.ans.tmp	2026-12-07 02:30:28
         +++ .q5-1.out.tmp	2026-12-07 02:30:28
         @@ -1,3 +1,3 @@
         -Average: 61.67
         -Weighted: 61
         -Range(core, penalty): 40..80
         +Average: 61.00
         +Weighted: 56
         +Range(core, penalty): 80..40
  [DAT]  q5-2
  [SAI]  q5-3
         --- .q5-3.ans.tmp	2026-12-07 02:30:28
         +++ .q5-3.out.tmp	2026-12-07 02:30:28
         @@ -1,3 +1,3 @@
         -Average: 75.67
         -Weighted: 66
         -Range(core, penalty): 62..95
         +Average: 75.00
         +Weighted: 57
         +Range(core, penalty): 95..62
----------------------------------------
KET QUA: 1/3 test DAT</div>
<p>Hãy chú ý một bài học kiểm thử cực đắt giá: <strong><code>q5-2</code> (<code>5 6 7</code>) vô tình ĐẠT</strong> dù chương trình vẫn còn nguyên 3 lỗi! Lý do là <code>5 + 6 + 7 = 18</code> chia hết cho 3, hai biểu thức <code>(2*5+6-7)/3</code> và <code>(2*6+5-7)/3</code> tình cờ cùng chia nguyên ra <code>3</code>, và <code>5 &lt; 7</code> không chạm tới nhánh hoán đổi. Chỉ tới khi chạy <code>q5-1</code> (<code>80 65 40</code>) và <code>q5-3</code> thì cả 3 lỗi im lặng mới lộ mặt.</p>
<p><strong>Bước 4 — Lập bảng vết đa khung trên bộ số <code>80 65 40</code> (bắt tay Lỗi 4, 5, 6):</strong></p>
<table>
<thead><tr><th>Bước</th><th>Khung <code>main</code></th><th>Khung hàm được gọi</th><th>Lỗi vừa lộ diện (Lỗi #)</th></tr></thead>
<tbody>
<tr><td>1. Nhập liệu</td><td><code>core=80, bonus=65, penalty=40</code></td><td>—</td><td>Dữ liệu vào đúng</td></tr>
<tr><td>2. <code>avgThree(80, 65, 40)</code></td><td>đóng băng chờ</td><td><code>a=80, b=65, c=40</code> → <code>185 / 3 = 61</code></td><td><strong>Lỗi 4:</strong> chia nguyên <code>/ 3</code> cắt cụt <code>61.67</code> thành <code>61.00</code> (phải đổi thành <code>/ 3.0</code>)</td></tr>
<tr><td>3. <code>weightedScore(bonus, core, penalty)</code></td><td>đóng băng chờ</td><td><code>core=65, bonus=80, penalty=40</code> → <code>(130+80-40)/3 = 56</code></td><td><strong>Lỗi 5:</strong> đối số khớp theo <strong>VỊ TRÍ</strong> chứ không theo tên — đảo <code>bonus, core</code> ra <code>56</code> thay vì <code>61</code>!</td></tr>
<tr><td>4. <code>trySwap(lowVal, highVal)</code></td><td><code>lowVal=80, highVal=40</code></td><td><code>a=80, b=40</code> → đổi bản sao thành <code>a=40, b=80</code> → gỡ khung!</td><td><strong>Lỗi 6:</strong> truyền theo giá trị không sửa được biến của <code>main</code>; thay bằng <code>minOfTwo(core, penalty)</code> và <code>maxOfTwo(core, penalty)</code></td></tr>
</tbody>
</table>
<p>Sửa dứt điểm Lỗi 4, 5, 6 (thay <code>trySwap</code> bằng hai hàm trả giá trị <code>minOfTwo</code> và <code>maxOfTwo</code> để giữ trọn trong Chương 5 chưa dùng con trỏ — nhớ thêm prototype cho hai hàm mới lên trên <code>main</code> và có thể xoá prototype <code>trySwap</code>), rồi chạy lại <code>bash cham.sh q5</code>.</p>
<p><strong>Dữ liệu vào (<code>tests/q5-1.in</code>) và output mong đợi sau khi sửa đủ 6 lỗi:</strong></p>
<pre><code class="language-text">80 65 40</code></pre>
<div class="out">Average: 61.67
Weighted: 61
Range(core, penalty): 40..80</div>
<p><strong>Đạt khi:</strong> <code>gcc -std=c11 -Wall -Wextra -o q5 q5.c</code> báo 0 lỗi 0 cảnh báo, và <code>bash cham.sh q5</code> in <code>KET QUA: 3/3 test DAT</code> (trên Windows không có Git Bash: cả 3 output khớp <code>tests&#92;q5-1.ans</code>..<code>q5-3.ans</code> qua <code>fc</code>).</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Quên prototype, viết <code>f()</code> thay vì <code>f(void)</code> và bỏ sót <code>return</code>.</strong> Gọi hàm định nghĩa phía dưới <code>main</code> mà thiếu nguyên mẫu sẽ lỗi ngay ở C99/C11 (<code>undeclared function</code> hoặc <code>conflicting types</code> với hàm trả <code>double</code>). Khai báo <code>int nextSessionId()</code> không có <code>void</code> sẽ tắt bước kiểm số lượng đối số trong C11, để lọt cả lời gọi sai như <code>nextSessionId(1, 2)</code>; luôn viết rõ <code>(void)</code>. Và quên câu <code>return</code> trong hàm non-void là hành vi không xác định (UB) — luôn biên dịch với <code>-Wall -Wextra</code> và không bao giờ bỏ qua cảnh báo <code>-Wreturn-type</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin rằng <code>swap(a, b)</code> sửa được biến gốc, hoặc “chữa cháy” bằng biến toàn cục.</strong> C chỉ có duy nhất cơ chế <em>truyền theo giá trị (pass by value)</em>. Sửa tham số bên trong hàm chỉ tác động lên bản sao tạm trên ngăn xếp rồi mất sạch khi hàm <code>return</code>. Đừng “chữa cháy” bằng cách kéo biến ra thành biến toàn cục — cách đó gây ghép nối dùng chung (Common Coupling), phá hỏng khả năng tái sử dụng và sinh lỗi ẩn phụ thuộc thứ tự gọi. Ở Chương 5, hãy trả giá trị mới về cho nơi gọi gán lại (<code>score = applyDelta(score, delta);</code> hoặc <code>minOfTwo</code>/<code>maxOfTwo</code>); sang <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-2-pass-by-reference">Chương 6</a> bạn sẽ học cách truyền địa chỉ qua con trỏ.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Che biến (shadowing: “Local first, Global later”) và đánh đồng <code>scope</code> với <code>extent</code>.</strong> Khai báo <code>int g_level = 7;</code> bên trong hàm <em>không</em> cập nhật biến toàn cục <code>g_level</code> — nó sinh ra một biến cục bộ mới che lấp biến toàn cục cho tới dấu ngoặc nhọn đóng. Tương tự, <code>scope</code> (phạm vi) là vùng mã nguồn được phép viết tên biến (kiểm lúc biên dịch), còn <code>extent</code> (thời gian sống) là khoảng thời gian ô nhớ tồn tại lúc chạy (<code>auto</code> = một lời gọi; <code>static</code>/toàn cục = suốt chương trình). Nếu sau này phải sửa dự án cũ có biến toàn cục, hãy bật thêm cờ <code>-Wshadow</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Công thức năm nhuận sai trên slide 68, thứ tự ưu tiên bit trong <code>isPowerOf2</code> và gọi đệ quy <code>main()</code> (góc độ ổn định &amp; bảo mật).</strong> (1) Tuyệt đối không chép công thức sai <code>(y%4==0 &amp;&amp; y%400!=0) || (y%100==0)</code> vì nó nhận nhầm <code>1900</code> và <code>2100</code> là năm nhuận; luôn dùng <code>(y % 4 == 0 &amp;&amp; y % 100 != 0) || (y % 400 == 0)</code>. (2) Viết <code>n &amp; (n - 1) == 0</code> thiếu ngoặc sẽ tính <code>(n - 1) == 0</code> trước vì <code>==</code> ưu tiên cao hơn <code>&amp;</code>; phải bọc <code>(n &amp; (n - 1)) == 0</code> và chặn <code>n &gt; 0</code>. (3) Không bao giờ lặp menu bằng cách gọi đệ quy <code>main()</code>: mỗi lần gọi chồng thêm một khung ngăn xếp cho tới khi tràn stack (stack overflow) làm sập chương trình (trong máy chủ thực tế hay firmware nhúng, kẻ xấu gửi đầu vào kích hoạt đệ quy không dừng có thể đánh sập dịch vụ — tấn công từ chối dịch vụ DoS). Luôn dùng vòng lặp <code>do-while</code>.</p></div>

<h3>💡 Gợi ý</h3>
<p>Hãy tự tay làm trước. Chỉ mở từng bậc gợi ý một khi thật sự bị kẹt:</p>
<details><summary>Gợi ý 1 — Hướng thiết kế trước khi gõ mã</summary>
<ul>
<li><strong>Nhiệm vụ 1:</strong> Đặt đủ 4 prototype ngay sau <code>#include &lt;stdio.h&gt;</code>. Giữ toàn bộ <code>scanf</code> và <code>printf</code> trong <code>main()</code>; để <code>calcTotalResistance</code> gọi lại <code>calcParallel</code>.</li>
<li><strong>Nhiệm vụ 2:</strong> Chia rõ trách nhiệm theo tầng: chỉ <code>isLeapYear</code> biết luật năm nhuận; chỉ <code>daysInMonth</code> gọi <code>isLeapYear</code>; cả <code>isValidDate</code> và <code>dayOfYear</code> đều hỏi số ngày của tháng qua <code>daysInMonth</code>.</li>
<li><strong>Nhiệm vụ 3:</strong> Với <code>lcm</code>, chia trước cho <code>gcd</code>: <code>a / gcd(a, b) * b</code> (luôn chia hết vì <code>gcd</code> là ước của <code>a</code>). Với <code>printFirstPrimes</code>, in dấu cách <em>trước</em> mọi số nguyên tố từ số thứ hai trở đi (<code>if (count &gt; 0) printf(" ");</code>) để tuyệt đối không thừa dấu cách cuối dòng.</li>
<li><strong>Nhiệm vụ 4A:</strong> Bên trong <code>nextSessionId(void)</code>, khai báo <code>static int seq = 1000;</code> — phép khởi tạo <code>= 1000</code> chỉ chạy đúng một lần cho cả vòng đời chương trình.</li>
<li><strong>Nhiệm vụ 5:</strong> Dọn sạch Đợt 1A và Đợt 1B để <code>q5.c</code> biên dịch 0 cảnh báo trước, rồi lập bảng vết tay với bộ số <code>80 65 40</code> qua từng khung gọi hàm để lộ 3 lỗi im lặng còn lại.</li>
</ul>
</details>

<details><summary>Gợi ý 2 — Công thức then chốt và chốt chặn ca biên</summary>
<ul>
<li><strong>Nhiệm vụ 1:</strong> Trong <code>isValidCircuit</code>, viết <code>if (r1 &lt;= 0.0 || r2 &lt;= 0.0 || rLoad &lt;= 0.0 || v &lt;= 0.0) return 0;</code> để đảm bảo <code>calcParallel</code> và phép chia <code>v / totalR</code> không bao giờ chia cho 0.</li>
<li><strong>Nhiệm vụ 2:</strong> Trong <code>dayOfYear(int d, int m, int y)</code>, chạy vòng lặp <code>for (i = 1; i &lt; m; i++) total += daysInMonth(i, y);</code> rồi <code>return total + d;</code>. Để ý cận là <code>i &lt; m</code> (chặt), không phải <code>i &lt;= m</code>!</li>
<li><strong>Nhiệm vụ 3:</strong> Trong <code>isPrime(int value)</code>, chặn <code>value &lt; 2</code> trước, sau đó lặp <code>for (i = 2; i * i &lt;= value; i++)</code> (phải có dấu <code>=</code> để bắt các số chính phương như <code>9</code> hay <code>25</code>!). Trong <code>isPowerOf2(int n)</code>, viết <code>return n &gt; 0 &amp;&amp; (n &amp; (n - 1)) == 0;</code>.</li>
<li><strong>Nhiệm vụ 4A:</strong> Đừng quên kẹp <code>initScore</code> ngay trước vòng <code>while</code>: <code>score = clampScore(initScore, 0, 100);</code> (nếu quên, test <code>q4-3</code> nhập <code>120</code> rồi <code>0</code> ngay sẽ in <code>120</code> thay vì <code>100</code>!).</li>
<li><strong>Nhiệm vụ 5:</strong> Thay <code>trySwap</code> bằng hai hàm nhỏ có giá trị trả về: <code>int minOfTwo(int a, int b)</code> và <code>int maxOfTwo(int a, int b)</code>, rồi gán <code>lowVal = minOfTwo(core, penalty); highVal = maxOfTwo(core, penalty);</code> — nhớ thêm prototype cho hai hàm mới ở trên <code>main</code> (và có thể xoá prototype <code>trySwap</code>), nếu không khi đặt hai hàm dưới <code>main</code> bạn sẽ gặp lại đúng Lỗi 1.</li>
</ul>
</details>

<details><summary>Gợi ý 3 — Khung gần lời giải cho các hàm dễ nhầm nhất</summary>
<pre><code class="language-c">/* Nhiem vu 2: dayOfYear */
int dayOfYear(int d, int m, int y) {
    int i, total = 0;
    for (i = 1; i &lt; m; i++) {
        total += daysInMonth(i, y);
    }
    return total + d;
}

/* Nhiem vu 3: gcd, lcm, printFirstPrimes */
int gcd(int a, int b) {
    while (b != 0) {
        int r = a % b;
        a = b;
        b = r;
    }
    return a;
}
int lcm(int a, int b) { return a / gcd(a, b) * b; }

/* Nhiem vu 4A: bien dem cuc bo static */
int nextSessionId(void) {
    static int seq = 1000;
    seq++;
    return seq;
}</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<p>Tự chấm nghiêm ngặt đúng như máy chấm PE — tổng cộng đúng 10 điểm:</p>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 (<code>q1.c</code>): 4 prototype trên <code>main</code>, cohesion cao (không I/O trong hàm tính), qua đủ test</td><td>2</td><td><code>bash cham.sh q1</code> báo <code>3/3 test DAT</code>, 0 cảnh báo, 0 biến toàn cục</td></tr>
<tr><td>Nhiệm vụ 2 (<code>q2.c</code>): 4 hàm ngày phân tầng, công thức năm nhuận đúng (1900 vs 2000), qua đủ test</td><td>2</td><td><code>bash cham.sh q2</code> báo <code>4/4 test DAT</code>, 0 cảnh báo</td></tr>
<tr><td>Nhiệm vụ 3 (<code>q3.c</code>): menu <code>do-while</code> + 5 hàm, <code>lcm</code> chống tràn số, in số nguyên tố không thừa dấu cách, <code>isPowerOf2</code> an toàn</td><td>2</td><td><code>bash cham.sh q3</code> báo <code>3/3 test DAT</code>, 0 cảnh báo</td></tr>
<tr><td>Nhiệm vụ 4A (<code>q4.c</code>): bộ đếm <code>static</code> cục bộ + cập nhật theo giá trị, 0 biến toàn cục + chạy kiểm 4B (<code>stack_probe.c</code>)</td><td>1.5</td><td><code>bash cham.sh q4</code> báo <code>3/3 test DAT</code> và kiểm đủ 4 mục của <code>./stack_probe</code></td></tr>
<tr><td>Nhiệm vụ 5 (<code>q5.c</code>): sửa sạch 6 lỗi (Đợt 1A/1B + Đợt 2), nắm vững bảng vết đa khung</td><td>1.5</td><td><code>bash cham.sh q5</code> báo <code>3/3 test DAT</code>, 0 cảnh báo</td></tr>
<tr><td>Phong cách Chương 5 (6 luật slide 48: prototype có tên tham số, <code>(void)</code>, không biến toàn cục, thụt lề sạch)</td><td>1</td><td>Soát cả 5 tệp: 0 cảnh báo với <code>-std=c11 -Wall -Wextra</code>, <code>bash cham.sh</code> = <code>16/16 test DAT</code></td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td><strong>Đạt đủ 16/16 test tự động (hoặc khớp đủ 16 cặp bằng <code>fc</code> trên Windows) + 0 cảnh báo</strong></td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p><strong>1. Lời giải <code>q1.c</code></strong> — Mỗi hàm làm đúng một động từ (functional cohesion) và chỉ trao đổi qua tham số cùng giá trị trả về (data coupling). Kiểm tra <code>isValidCircuit</code> trước giúp đảm bảo <code>r1 + r2 &gt; 0</code> và <code>totalR &gt; 0</code>, chặn triệt để lỗi chia cho 0.</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;

int isValidCircuit(double r1, double r2, double rLoad, double v);
double calcParallel(double r1, double r2);
double calcTotalResistance(double r1, double r2, double rLoad);
double calcPower(double v, double totalR);

int main(void) {
    int n, i;
    int validCount = 0;

    if (scanf("%d", &amp;n) != 1 || n &lt; 1 || n &gt; 50) {
        return 0;
    }

    for (i = 1; i &lt;= n; i++) {
        double r1, r2, rLoad, v;
        if (scanf("%lf %lf %lf %lf", &amp;r1, &amp;r2, &amp;rLoad, &amp;v) != 4) {
            break;
        }

        if (!isValidCircuit(r1, r2, rLoad, v)) {
            printf("Case %d: INVALID&#92;n", i);
        } else {
            double totalR = calcTotalResistance(r1, r2, rLoad);
            double current = v / totalR;
            double power = calcPower(v, totalR);
            validCount++;
            printf("Case %d: R=%.2f I=%.2f P=%.2f&#92;n", i, totalR, current, power);
        }
    }

    printf("Valid circuits: %d/%d&#92;n", validCount, n);
    return 0;
}

int isValidCircuit(double r1, double r2, double rLoad, double v) {
    if (r1 &lt;= 0.0 || r2 &lt;= 0.0 || rLoad &lt;= 0.0 || v &lt;= 0.0) {
        return 0;
    }
    return 1;
}

double calcParallel(double r1, double r2) {
    return (r1 * r2) / (r1 + r2);
}

double calcTotalResistance(double r1, double r2, double rLoad) {
    return calcParallel(r1, r2) + rLoad;
}

double calcPower(double v, double totalR) {
    return (v * v) / totalR;
}</code></pre>

<p><strong>2. Lời giải <code>q2.c</code></strong> — Quy tắc năm nhuận nằm duy nhất ở <code>isLeapYear</code>. Hàm <code>daysInMonth</code> tự chặn tháng sai, nhờ vậy <code>isValidDate</code> và <code>dayOfYear</code> rất ngắn gọn và dễ đọc.</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;

int isLeapYear(int y);
int daysInMonth(int m, int y);
int isValidDate(int d, int m, int y);
int dayOfYear(int d, int m, int y);

int main(void) {
    int d, m, y, duration;
    int leap, doy, totalDays, daysLeft;

    if (scanf("%d %d %d %d", &amp;d, &amp;m, &amp;y, &amp;duration) != 4) {
        return 0;
    }

    if (!isValidDate(d, m, y) || duration &lt; 1 || duration &gt; 30) {
        printf("INVALID_BOOKING&#92;n");
        return 0;
    }

    leap = isLeapYear(y);
    doy = dayOfYear(d, m, y);
    totalDays = leap ? 366 : 365;
    daysLeft = totalDays - doy;

    printf("Leap year: %s&#92;n", leap ? "YES" : "NO");
    printf("Day of year: %d&#92;n", doy);
    printf("Days left in year: %d&#92;n", daysLeft);
    printf("Crosses year end: %s&#92;n", (doy + duration &gt; totalDays) ? "YES" : "NO");
    return 0;
}

int isLeapYear(int y) {
    return (y % 4 == 0 &amp;&amp; y % 100 != 0) || (y % 400 == 0);
}

int daysInMonth(int m, int y) {
    if (m &lt; 1 || m &gt; 12) {
        return 0;
    }
    if (m == 2) {
        return isLeapYear(y) ? 29 : 28;
    }
    if (m == 4 || m == 6 || m == 9 || m == 11) {
        return 30;
    }
    return 31;
}

int isValidDate(int d, int m, int y) {
    if (y &lt; 1) {
        return 0;
    }
    if (m &lt; 1 || m &gt; 12) {
        return 0;
    }
    if (d &lt; 1 || d &gt; daysInMonth(m, y)) {
        return 0;
    }
    return 1;
}

int dayOfYear(int d, int m, int y) {
    int i;
    int total = 0;
    for (i = 1; i &lt; m; i++) {
        total += daysInMonth(i, y);
    }
    return total + d;
}</code></pre>

<p><strong>3. Lời giải <code>q3.c</code></strong> — <code>main()</code> đóng vai điều phối sạch sẽ bằng <code>do-while</code> + <code>switch</code> (không gọi đệ quy <code>main()</code>). Hàm <code>lcm</code> chia trước rồi nhân sau nên <code>50000 / 10000 * 60000 = 300000</code> không tràn <code>int</code>; <code>printFirstPrimes</code> in dấu cách <em>trước</em> các số sau số đầu nên tuyệt đối không thừa dấu cách cuối dòng.</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;

int gcd(int a, int b);
int lcm(int a, int b);
int isPrime(int value);
void printFirstPrimes(int k);
int isPowerOf2(int n);

int main(void) {
    int choice = 0;

    do {
        if (scanf("%d", &amp;choice) != 1) {
            choice = 0;
        } else {
            switch (choice) {
                case 1: {
                    int a, b;
                    if (scanf("%d %d", &amp;a, &amp;b) != 2) {
                        choice = 0;
                    } else if (a &lt;= 0 || b &lt;= 0) {
                        printf("INVALID_INPUT&#92;n");
                    } else {
                        printf("GCD=%d LCM=%d&#92;n", gcd(a, b), lcm(a, b));
                    }
                    break;
                }
                case 2: {
                    int k;
                    if (scanf("%d", &amp;k) != 1) {
                        choice = 0;
                    } else if (k &lt; 1 || k &gt; 50) {
                        printf("INVALID_INPUT&#92;n");
                    } else {
                        printFirstPrimes(k);
                    }
                    break;
                }
                case 3: {
                    int n;
                    if (scanf("%d", &amp;n) != 1) {
                        choice = 0;
                    } else if (isPowerOf2(n)) {
                        printf("POWER_OF_2&#92;n");
                    } else {
                        printf("NOT_POWER_OF_2&#92;n");
                    }
                    break;
                }
                case 0:
                    printf("BYE&#92;n");
                    break;
                default:
                    printf("INVALID_CHOICE&#92;n");
                    break;
            }
        }
    } while (choice != 0);

    return 0;
}

int gcd(int a, int b) {
    while (b != 0) {
        int r = a % b;
        a = b;
        b = r;
    }
    return a;
}

int lcm(int a, int b) {
    return a / gcd(a, b) * b;
}

int isPrime(int value) {
    int i;
    if (value &lt; 2) {
        return 0;
    }
    for (i = 2; i * i &lt;= value; i++) {
        if (value % i == 0) {
            return 0;
        }
    }
    return 1;
}

void printFirstPrimes(int k) {
    int count = 0;
    int value = 2;
    while (count &lt; k) {
        if (isPrime(value)) {
            if (count &gt; 0) {
                printf(" ");
            }
            printf("%d", value);
            count++;
        }
        value++;
    }
    printf("&#92;n");
}

int isPowerOf2(int n) {
    return n &gt; 0 &amp;&amp; (n &amp; (n - 1)) == 0;
}</code></pre>

<p><strong>4. Lời giải <code>q4.c</code></strong> — <code>static int seq = 1000;</code> cho thời gian sống suốt chương trình nhưng phạm vi khép kín trong hàm, xoá sổ hoàn toàn biến toàn cục. Với cơ chế truyền theo giá trị, dòng <code>score = applyDelta(score, delta);</code> làm mọi thay đổi trạng thái hiện rõ ngay tại nơi gọi.</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;

int nextSessionId(void);
int clampScore(int val, int minVal, int maxVal);
int applyDelta(int score, int delta);
void printSession(int id, int before, int after);

int main(void) {
    int initScore;
    int score;
    int delta;
    int sessionCount = 0;

    if (scanf("%d", &amp;initScore) != 1) {
        return 0;
    }

    score = clampScore(initScore, 0, 100);

    while (scanf("%d", &amp;delta) == 1 &amp;&amp; delta != 0) {
        int id = nextSessionId();
        int oldScore = score;
        score = applyDelta(score, delta);
        printSession(id, oldScore, score);
        sessionCount++;
    }

    printf("Summary: sessions=%d final_score=%d&#92;n", sessionCount, score);
    return 0;
}

int nextSessionId(void) {
    static int seq = 1000;
    seq++;
    return seq;
}

int clampScore(int val, int minVal, int maxVal) {
    if (val &lt; minVal) {
        return minVal;
    }
    if (val &gt; maxVal) {
        return maxVal;
    }
    return val;
}

int applyDelta(int score, int delta) {
    return clampScore(score + delta, 0, 100);
}

void printSession(int id, int before, int after) {
    printf("Session #%d: %d -&gt; %d&#92;n", id, before, after);
}</code></pre>

<p><strong>5. Lời giải <code>q5.c</code></strong> — Đã giải quyết đủ 6 lỗi: thêm prototype cho <code>avgThree</code>, bỏ <code>return 0;</code> sai luật trong <code>void printReport</code>, bổ sung <code>return result;</code> cho <code>weightedScore</code>, sửa chia thực <code>/ 3.0</code> trong <code>avgThree</code>, trả đúng thứ tự đối số <code>weightedScore(core, bonus, penalty)</code>, và thay hàm <code>trySwap</code> hỏng vì truyền theo giá trị bằng hai hàm <code>minOfTwo</code> và <code>maxOfTwo</code>.</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;

double avgThree(int a, int b, int c);
int weightedScore(int core, int bonus, int penalty);
int minOfTwo(int a, int b);
int maxOfTwo(int a, int b);
void printReport(double avg, int weighted, int lowVal, int highVal);

int main(void) {
    int core, bonus, penalty;
    int lowVal, highVal;
    double avg;
    int weighted;

    if (scanf("%d %d %d", &amp;core, &amp;bonus, &amp;penalty) != 3) {
        return 0;
    }

    avg = avgThree(core, bonus, penalty);
    weighted = weightedScore(core, bonus, penalty);
    lowVal = minOfTwo(core, penalty);
    highVal = maxOfTwo(core, penalty);

    printReport(avg, weighted, lowVal, highVal);
    return 0;
}

double avgThree(int a, int b, int c) {
    return (a + b + c) / 3.0;
}

int weightedScore(int core, int bonus, int penalty) {
    int result = (2 * core + bonus - penalty) / 3;
    return result;
}

int minOfTwo(int a, int b) {
    return (a &lt; b) ? a : b;
}

int maxOfTwo(int a, int b) {
    return (a &gt; b) ? a : b;
}

void printReport(double avg, int weighted, int lowVal, int highVal) {
    printf("Average: %.2f&#92;n", avg);
    printf("Weighted: %d&#92;n", weighted);
    printf("Range(core, penalty): %d..%d&#92;n", lowVal, highVal);
}</code></pre>

<p><strong>Output chạy thật khi chạy <code>bash cham.sh</code> với cả 5 tệp lời giải:</strong></p>
<div class="out">=== q1 (q1.c) ===
  [DAT]  q1-1
  [DAT]  q1-2
  [DAT]  q1-3
=== q2 (q2.c) ===
  [DAT]  q2-1
  [DAT]  q2-2
  [DAT]  q2-3
  [DAT]  q2-4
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
----------------------------------------
KET QUA: 16/16 test DAT</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<p>Làm xong sớm và muốn rèn mức điểm PE tối đa lẫn kỹ năng tổ chức mã nhiều tệp như dự án thật? Thử 3 nâng cấp dưới đây:</p>
<ol>
<li><strong>Tách <code>q3.c</code> thành header <code>.h</code> và hai tệp <code>.c</code> (xem trước <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-0b-slides-ham-c-prototype">5.0b slide 45–47</a> &amp; <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-n4-1-du-an-c">Nâng cao N4</a>):</strong> Chuyển 5 prototype sang <code>labflow_math.h</code> (bọc chốt chống lặp <code>#ifndef LABFLOW_MATH_H</code> / <code>#define LABFLOW_MATH_H</code> / <code>#endif</code>) và thân 5 hàm sang <code>labflow_math.c</code>; giữ lại <code>main()</code> + <code>#include "labflow_math.h"</code> trong <code>main_q3.c</code>. Chạy <code>gcc -E main_q3.c | grep -n -B1 -A8 "isPowerOf2"</code> (hoặc đặt <code>#include "labflow_math.h"</code> lên trước <code>&lt;stdio.h&gt;</code> rồi chạy <code>gcc -E main_q3.c | head -n 40</code>) và tìm dòng prototype <code>int isPowerOf2(int n);</code> xuất hiện nguyên văn ngay trước <code>main()</code> do bộ tiền xử lý dán vào, rồi liên kết bằng <code>gcc -std=c11 -Wall -Wextra -o q3_multi main_q3.c labflow_math.c</code>. <strong>Đạt khi:</strong> <code>./q3_multi &lt; tests/q3-1.in</code> khớp từng byte với <code>tests/q3-1.ans</code> và 0 cảnh báo.</li>
<li><strong>Tính ngày trả thiết bị cụ thể trong <code>q2.c</code>:</strong> Viết thêm hàm <code>void printReturnDate(int d, int m, int y, int duration)</code> tăng dần từng ngày dựa trên <code>daysInMonth(m, y)</code> (tự chuyển qua tháng 1 năm <code>y + 1</code> khi hết tháng 12) rồi in <code>Return date: %02d/%02d/%04d</code>. <strong>Đạt khi:</strong> đầu vào <code>25 12 2000 10</code> in <code>Return date: 04/01/2001</code> và <code>28 2 2024 2</code> in <code>Return date: 01/03/2024</code>.</li>
<li><strong>Suy nghĩ về giới hạn của <code>static</code> cục bộ trong <code>q4.c</code>:</strong> Nếu muốn đặt lại bộ đếm <code>seq</code> về <code>1000</code> mà thêm tham số cờ <code>int nextSessionId(int reset)</code>, vì sao cách này lại vô tình tạo ra <em>control coupling (ghép nối điều khiển)</em> (slide 20)? Và khi sang Chương 6 (Con trỏ), truyền một tham số <code>int *seq</code> do <code>main()</code> giữ sẽ giải quyết thế nào? <strong>Đạt khi:</strong> bạn diễn đạt được trong 2 câu lý do biến <code>static</code> chỉ chạy được một chuỗi đếm duy nhất cho cả chương trình, còn truyền tham số giúp chạy song song nhiều bộ đếm độc lập.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Chia module, kết dính cao và ghép nối thấp không phải lý thuyết để thi xong là quên — đó là luật sống còn mỗi ngày ở dự án backend và hệ thống nhúng. Trên chính <strong>cuongthai.com</strong>, cổng AI tách riêng một bảng định tuyến “việc → model” (thay đổi bằng biến môi trường) thay vì ghi cứng tên model vào từng tính năng (ghép nối thấp: đổi model chỉ đụng đúng 1 chỗ), còn sự cố thật ngày <strong>18/08/2026</strong> (dựng nhầm Dockerfile nhưng build vẫn xanh rồi lên production mới sập 502 khoảng 7 phút) chính là bài học ngoài đời của Đợt 2 trong <code>q5.c</code>: <em>biên dịch xanh tuyệt đối không chứng minh logic đúng nếu thiếu kiểm thử tự động</em>. Ở mảng nhúng/IoT (xem <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-n2-1-stack-heap">Nâng cao N2</a> và <a href="/courses/nhung-iot-chuyen-sau">Lập trình Nhúng &amp; IoT</a>), vùng nhớ Stack chỉ rộng vài kilobyte nên hiểu cơ chế stack frame và tránh gọi đệ quy vô ý là kỹ năng bắt buộc. Để đi sâu hơn về kiến trúc và gỡ lỗi chuyên nghiệp, bạn có thể xem thêm <a href="/courses/software-architecture">Kiến trúc phần mềm</a> và <a href="/courses/debug-co-phuong-phap">Debug có phương pháp</a>.</p>
<p><strong>Ba câu phỏng vấn fresher / OJT hay hỏi về Chương 5:</strong></p>
<ul>
<li><strong>Câu 1: Pass by value (truyền theo giá trị) khác pass by reference (truyền theo tham chiếu) thế nào? Ngôn ngữ C dùng cơ chế nào?</strong><br><em>Trả lời mẫu:</em> C <strong>chỉ dùng truyền theo giá trị</strong>: giá trị của từng đối số được sao chép vào khung ngăn xếp (stack frame) của hàm được gọi, nên sửa tham số không bao giờ làm đổi biến ở nơi gọi. Muốn hàm sửa được biến gốc (như hàm <code>swap</code> thật), ta phải truyền địa chỉ biến đó (con trỏ — bản thân địa chỉ vẫn được chép theo giá trị) rồi giải tham chiếu bên trong hàm.</li>
<li><strong>Câu 2: Giải thích High Cohesion (kết dính cao) và Low Coupling (ghép nối thấp) bằng một ví dụ mã cụ thể.</strong><br><em>Trả lời mẫu:</em> Kết dính cao nghĩa là mỗi hàm làm trọn một việc cụ thể (ví dụ <code>isValidDate</code> chỉ kiểm tra ngày hợp lệ rồi trả <code>1</code>/<code>0</code>, không gộp <code>scanf</code> hay <code>printf</code>). Ghép nối thấp nghĩa là các hàm chỉ giao tiếp qua tham số và giá trị trả về, không phụ thuộc biến toàn cục, nhờ đó dễ tái sử dụng và kiểm thử độc lập từng hàm.</li>
<li><strong>Câu 3: <code>Scope</code> (phạm vi) khác <code>extent</code> (thời gian sống) ở điểm nào? Nêu một ví dụ trong C mà hai khái niệm này không trùng nhau.</strong><br><em>Trả lời mẫu:</em> <code>Scope</code> là vùng mã nguồn mà tên biến hợp lệ (kiểm lúc biên dịch); <code>extent</code> là khoảng thời gian ô nhớ của biến tồn tại lúc chạy. Biến cục bộ <code>static</code> (như <code>static int seq = 1000;</code> trong <code>nextSessionId</code>) là ví dụ kinh điển: <strong>scope</strong> chỉ nằm bên trong hàm đó, nhưng <strong>extent</strong> kéo dài suốt thời gian chạy chương trình trong đoạn Data.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Module / Function (Module / Hàm)</span><span class="v">Một mảnh chương trình có tên, tái sử dụng được để làm một việc cụ thể; trong C mọi module được cài đặt bằng hàm.</span></div>
<div class="kv"><span class="k">Functional cohesion (Kết dính theo chức năng)</span><span class="v">Mức kết dính cao nhất: mọi dòng lệnh trong hàm phục vụ đúng một cụm động từ, không trộn nhập/xuất hay việc phụ khác.</span></div>
<div class="kv"><span class="k">Data coupling (Ghép nối dữ liệu)</span><span class="v">Mức ghép nối thấp và sạch nhất: các hàm chỉ trao đổi giá trị qua tham số và <code>return</code>, không dùng biến toàn cục hay cờ chọn nhánh.</span></div>
<div class="kv"><span class="k">Function prototype (Nguyên mẫu hàm)</span><span class="v">Phần đầu hàm kết thúc bằng dấu <code>;</code> đặt trước chỗ gọi để trình biên dịch kiểm kiểu trả về, số lượng và kiểu đối số.</span></div>
<div class="kv"><span class="k">Parameter vs. Argument (Tham số và Đối số)</span><span class="v">Tham số là biến khai báo ở đầu hàm; đối số là giá trị truyền vào lúc gọi, luôn được ghép cặp nghiêm ngặt theo vị trí.</span></div>
<div class="kv"><span class="k">Stack frame &amp; Pass by value (Khung ngăn xếp &amp; Truyền theo giá trị)</span><span class="v">Khối nhớ tạm đẩy lên Stack mỗi khi gọi hàm để chứa bản sao đối số, biến cục bộ và địa chỉ trở về, rồi bị gỡ bỏ khi <code>return</code>.</span></div>
<div class="kv"><span class="k">Extent vs. Scope (Thời gian sống và Phạm vi)</span><span class="v">Extent là tuổi thọ ô nhớ lúc chạy (Data = cả chương trình, Stack = một lời gọi); scope là đoạn mã nguồn được phép gọi tên biến.</span></div>
<div class="kv"><span class="k">Variable shadowing (Che biến)</span><span class="v">Khi biến cục bộ bên trong trùng tên với biến ở ngoài/toàn cục và che lấp nó theo luật “cục bộ trước, toàn cục sau”.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Thiết kế trước khi gõ mã: nhặt danh từ thành biến đúng kiểu, nhặt động từ phức tạp thành hàm riêng làm đúng một việc; để việc nhập/xuất cơ bản cho <code>&lt;stdio.h&gt;</code> và giữ <code>main()</code> ngắn gọn làm hàm điều phối.</li>
<li>Tuân thủ 6 luật phong cách Chương 5: khai báo prototype có tên tham số trên <code>main</code>, ghi rõ kiểu trả về, viết <code>(void)</code> cho hàm không tham số, không gọi đệ quy <code>main()</code>, tránh biến toàn cục và luôn biên dịch bằng <code>-std=c11 -Wall -Wextra</code>.</li>
<li>Nhớ rõ C chỉ truyền theo giá trị vào các khung ngăn xếp riêng; ở Chương 5 hãy trả kết quả qua <code>return</code>, và dùng biến cục bộ <code>static</code> khi hàm cần nhớ trạng thái riêng qua nhiều lượt gọi.</li>
<li>Đừng tin mù quáng vào một lần biên dịch xanh hay một bộ test may mắn (như <code>q5-2</code>): luôn thử các ca biên (<code>1900</code> vs <code>2000</code>, <code>0</code> trong <code>isPowerOf2</code>, <code>50000 60000</code> trong <code>lcm</code>) và dựng bảng vết đa khung để săn lỗi im lặng.</li>
<li>Bước tiếp theo: làm thêm <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-workshop2">Workshop 2</a>, làm bài kiểm tra <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-5-quiz">Quiz chương 5</a>, luyện thêm trên trình duyệt tại <a href="/code-lab/c?ref=%2Fcourses%2Fprogramming-fundamentals%2Flearn&amp;reflabel=PRF192%20%E2%80%94%20C%C6%A1%20s%E1%BB%9F%20l%E1%BA%ADp%20tr%C3%ACnh">Code Lab C</a>, rồi sẵn sàng sang con trỏ ở <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-2-pass-by-reference">Chương 6</a> và thư viện chuẩn ở <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-7-0a-slides-thu-vien-chuan">Chương 7</a>.</li>
</ul>

<a class="link-card" href="https://en.cppreference.com/w/c" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">cppreference — Tài liệu chuẩn ngôn ngữ C11</span><span class="lc-sub">Tra cứu chính thức về khai báo hàm, nguyên mẫu (prototype), thời gian lưu trữ (auto/static) và quy tắc phạm vi trong C.</span></span>
</a>
<a class="link-card" href="https://gcc.gnu.org/onlinedocs/gcc/Warning-Options.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GCC Manual — Các cờ cảnh báo (-Wall, -Wextra, -Wshadow)</span><span class="lc-sub">Danh sách cờ cảnh báo giúp trình biên dịch tự bắt hộ lỗi quên return, thiếu khai báo hàm và che biến.</span></span>
</a>
<a class="link-card" href="https://en.cppreference.com/w/c/io/fscanf" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">cppreference — Đặc tả hàm scanf / fscanf</span><span class="lc-sub">Tra cứu đặc tả %lf so với %f và cách kiểm tra giá trị trả về của scanf trước khi truyền dữ liệu vào hàm.</span></span>
</a>
</div>
`,
};
