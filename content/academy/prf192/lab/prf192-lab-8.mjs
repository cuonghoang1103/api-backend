/**
 * PRF192 — 🧪 Lab 8 — Arrays, Search, Sort, Matrices & Structs for LabFlow / 🧪 Lab 8 — Mảng, Tìm kiếm, Sắp xếp, Ma trận & Struct cho LabFlow
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-prf192/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (soat/prf192-lab-8.v*.md). Ghép bằng ghep-lab-academy.mjs 2026-12-06T22:49.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-prf192/chay/prf192-lab-8/. SINH LẠI bằng ghep.mjs của làn — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 8 — Arrays, Search, Sort, Matrices & Structs for LabFlow|||🧪 Lab 8 — Mảng, Tìm kiếm, Sắp xếp, Ma trận & Struct cho LabFlow",
  slug: "prf192-lab-8",
  type: 'EXERCISE',
  description: "Buổi luyện thực hành kiểu đề PE chấm máy cho Chương 8 PRF192: 6 bài C luyện mảng 1 chiều động (calloc/realloc, nhập canh 0), tìm kiếm tuyến tính/nhị phân, Selection Sort & Bubble Sort có cờ, CRUD mảng số thực giữ nguyên vị trí, ma trận 2 chiều, mảng struct lồng nhau cho kho thiết bị LabFlow, thí nghiệm đo thật suy biến mảng/row-major/padding với mem_probe.c, máy chấm cham.sh và cứu 6 lỗi kinh điển Chương 8.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Practical Lab · Arrays, Search, Sort, Matrices &amp; Structs (PE Drill)</span>
<h2>Build LabFlow's collections engine in C: dynamic 1D arrays, search &amp; sort, 2D matrices, nested structs &amp; 6-bug rescue</h2>
<p class="lead">Up through <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-7">Lab 7</a>, your programs handled one scalar variable at a time. Chapter 8 unlocks <strong>contiguous storage</strong> — 1D arrays, search and sort algorithms, 2D matrices, and <code>struct</code> records — which makes up <strong>CLO7</strong>, one of the heaviest sections of the 85-minute PRF192 Practical Exam (PE). In this PE drill, you will build five auto-graded LabFlow modules (<code>q1.c</code>–<code>q5.c</code>), run live RAM measurements with <code>mem_probe.c</code>, and rescue a broken teammate file packed with 6 classic Chapter 8 bugs (<code>q6.c</code>).</p>

<h3>🎬 Scenario</h3>
<p>Two concrete deadlines shape this session. First, your <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-final-exam-pe">PRF192 Practical Exam (PE)</a> (85 minutes, 30% coursework weight, machine-graded by exact text output) directly evaluates <strong>CLO7</strong>: 1D and 2D arrays, linear search, selection sort, structs, and arrays of structs. Second, your <strong>LabFlow</strong> console app (the lab-room booking and equipment-borrowing system from your SWP391 project path) now has to handle real batches of data: variable-length sensor bursts grown with <code>realloc</code>, searchable/sortable equipment tag lists, a voltage calibration queue with deletion and order-preserving views, a room-by-slot wattage matrix, and an equipment inventory of nested structs.</p>
<p>Review all Chapter 8 foundation lessons before starting: <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-0a-slides-mang-mot-chieu">8.0a — 1D arrays &amp; array parameters (slides 1–24)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-0b-slides-tim-kiem-sap-xep-ma-tran">8.0b — Search, sort, case study &amp; 2D arrays (slides 25–50)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-0c-slides-struct">8.0c — Struct, array of structs &amp; struct parameters (slides 51–70)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-1-mang-1-chieu">8.1 — 1D arrays</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-2-ma-tran">8.2 — 2D matrices</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-3-tim-sap-xep">8.3 — Basic search &amp; sort</a>, and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-4-struct">8.4 — Struct</a>. Note: Chapter 8 also includes <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-workshop3">Workshop 3 — Student list with struct array</a>; this lab does <strong>not</strong> repeat Workshop 3's student problem — do Workshop 3 separately as extra practice on <a href="/code-lab/c?ref=%2Fcourses%2Fprogramming-fundamentals%2Flearn&amp;reflabel=PRF192%20%E2%80%94%20C%C6%A1%20s%E1%BB%9F%20l%E1%BA%ADp%20tr%C3%ACnh">Code Lab C</a>. Estimated duration: <strong>80–100 minutes</strong>.</p>

<div class="callout ok"><p><strong>Everyday mental models for Chapter 8's hardest ideas:</strong></p>
<ul>
<li><strong>1D array (contiguous storage):</strong> Picture a <strong>row of identical gym lockers numbered starting at 0</strong>, bolted wall-to-wall with zero gaps. Because every locker has the exact same width <code>s</code>, finding locker <code>i</code> takes one jump — <code>base + i * s</code> — never a walk down the hallway. Step past locker <code>n - 1</code> (e.g., <code>a[n]</code>) and you are breaking into someone else's wall!</li>
<li><strong>2D matrix (row-major layout):</strong> Picture a <strong>multi-shelf locker rack flattened into one long row in RAM</strong>: all of row 0 sits first, immediately followed by row 1, then row 2. That is why a C function receiving a 2D array <em>must</em> know the column count — without <code>cols</code>, C cannot compute <code>(i * cols + j)</code> to jump to row <code>i</code>.</li>
<li><strong><code>struct</code> vs. parallel arrays:</strong> Parallel arrays (<code>id[]</code>, <code>name[]</code>, <code>value[]</code>) are like tearing one equipment card into three separate paper stacks — sort one stack and forget another, and every label silently mismatches its price. A <code>struct</code> keeps every field inside <strong>one sealed folder</strong>: one assignment <code>tmp = arr[i]</code> moves the whole record atomically.</li>
<li><strong>Struct padding (alignment):</strong> Think of <strong>foam inserts inside a shipping box</strong> so heavy 8-byte items (<code>double</code>) land on clean 8-byte boundaries that the CPU reads in one stroke. Sorting fields from largest to smallest eliminates wasted foam.</li>
</ul></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1 · q1.c</span><span class="lz-t">Dynamic 1D &amp; Sentinel</span><span class="lz-d">Read until <code>0</code> via <code>a[(*pn)++]</code>, guard empty &amp; negative max, grow with <code>calloc</code>/<code>realloc</code> + pointer arithmetic.</span></div>
<div class="lz-step"><span class="lz-k">Task 2 · q2.c</span><span class="lz-t">Search &amp; Sort Lab</span><span class="lz-d"><code>first/lastLinearSearch</code>, instrumented <code>ascSelectionSort</code> vs. <code>ascBubbleSortOpt</code>, and <code>binarySearch</code> on sorted copy.</span></div>
<div class="lz-step"><span class="lz-k">Task 3 · q3.c</span><span class="lz-t">Array CRUD &amp; Filter</span><span class="lz-d"><code>addValue</code>, epsilon <code>double</code> search, <code>removeFirst</code>, consecutive-safe <code>removeAll</code>, range filter, order-preserving sort.</span></div>
<div class="lz-step"><span class="lz-k">Task 4 · q4.c + probe</span><span class="lz-t">2D Matrix &amp; RAM Probe</span><span class="lz-d">Row/col sums, max coordinates, <code>r×c → c×r</code> transpose + live <code>mem_probe.c</code> verifying decay, row-major, <code>int **</code>, padding.</span></div>
<div class="lz-step"><span class="lz-k">Task 5 · q5.c</span><span class="lz-t">Nested Struct Inventory</span><span class="lz-d"><code>Equipment</code> with nested <code>DueDate</code>, safe spaced input, pointer update (<code>-&gt;</code>), struct-swap sort, strict <code>&gt;</code> filter.</span></div>
<div class="lz-step"><span class="lz-k">Task 6 · q6.c</span><span class="lz-t">6-Bug Rescue (2 Waves)</span><span class="lz-d">Wave 1 fixes 4 compile-time traps (missing <code>;</code>, <code>*p.x</code>, <code>sizeof</code> decay, <code>char[] =</code>); Wave 2 fixes 2 silent runtime bugs.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · Contiguous RAM</span><span class="lz-v">1D address <code>base + i * sizeof(T)</code>; 2D row-major <code>base + (i * COLS + j) * sizeof(T)</code>; struct field offsets with alignment padding.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Ownership &amp; Lifetime</span><span class="lz-v">Stack arrays (<code>int a[MAXN]</code>, fixed size, auto-freed) vs. Heap arrays (<code>calloc</code>, temp-safe <code>realloc</code>, mandatory <code>free</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Function Boundaries</span><span class="lz-v">Arrays decay to pointers (<code>int *a</code>, always pass <code>n</code>, use <code>const</code> for read-only); structs pass by value (copy) unless you pass <code>T *</code> / <code>const T *</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · Core Algorithms</span><span class="lz-v">Linear &amp; binary search (return <code>0..n-1</code> or <code>-1</code>), selection &amp; flagged bubble sort, shift-left deletion, matrix traversal &amp; transpose.</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>By the end of this lab, you will be able to demonstrate five core Chapter 8 PE competencies:</p>
<ul>
<li>I can read sentinel-terminated 1D arrays safely (<code>a[(*pn)++] = x</code>, empty-array guard, <code>max = *a</code> for negatives), resize Heap arrays safely via <code>calloc</code> + temp-pointer <code>realloc</code> + <code>free</code>, and access elements via pointer arithmetic <code>*(a + i)</code>.</li>
<li>I can implement and instrument <code>firstLinearSearch</code>, <code>lastLinearSearch</code>, <code>binarySearch</code> (with overflow-safe midpoint <code>i + (j - i) / 2</code>), <code>ascSelectionSort</code>, and early-exit <code>ascBubbleSortOpt</code>, and explain their comparison/swap trade-offs.</li>
<li>I can perform capacity-checked insertion, left-shift deletion (<code>removeFirst</code> and adjacent-duplicate-safe <code>removeAll</code>), epsilon-based <code>double</code> search (<code>fabs(a[i] - x) &lt; 1e-9</code>), and order-preserving sorted printing using a temporary copy.</li>
<li>I can pass 2D matrices cleanly to functions (<code>int g[][MAX_C]</code>), compute row/column aggregates, find first row-major max coordinates, transpose rectangular matrices, and verify array decay, row-major offsets, dynamic <code>int **</code> cleanup, and struct padding in RAM.</li>
<li>I can model real entities with nested <code>typedef struct</code> types, read spaced text fields safely, mutate records via struct pointers (<code>-&gt;</code>), sort struct arrays by swapping whole records, and diagnose 6 classic Chapter 8 compile-time and runtime bugs.</li>
</ul>

<div class="callout ok"><p><strong>Done when (whole lab):</strong></p><ul>
<li>All six files <code>q1.c</code>–<code>q6.c</code> and <code>mem_probe.c</code> compile under <code>-std=c11 -Wall -Wextra -lm</code> with <strong>0 errors and 0 warnings</strong>.</li>
<li>Running <code>bash cham.sh</code> inside <code>khoi-dau/</code> prints <code>KET QUA: 18/18 test DAT</code> (and on macOS/Linux, <code>SANITIZE=1 bash cham.sh</code> also passes <code>18/18</code> with zero AddressSanitizer/UBSan errors).</li>
<li>After completing <code>TODO 4B-1</code> and <code>TODO 4B-2</code> in <code>mem_probe.c</code>, running <code>./mem_probe</code> prints <code>YES</code> on all five platform-independent checks: <code>DECAY_PROVED = YES</code>, <code>ROW_MAJOR_MATCH = YES</code>, <code>DYNAMIC_2D_OK = YES</code>, <code>REORDER_SAVES_BYTES = YES</code>, and <code>STRUCT_SEMANTICS_OK = YES</code>.</li>
<li>Zero non-portable or banned shortcuts: no <code>gets</code>, no <code>fflush(stdin)</code>, no <code>conio.h</code>, no <code>system("pause")</code>, no <code>%zu</code>/<code>%lld</code>.</li>
</ul></div>

<h3>🧰 Setup</h3>
<p>You need a C11 compiler (Dev-C++ / MinGW-w64 or VS Code + MinGW-w64 on Windows, Apple clang via <code>gcc</code>/<code>clang</code> on macOS, or GCC on Linux). If not installed yet, follow <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-0-5-cai-dat-moi-truong">Lesson 0.5 — Installing Dev-C++ / VS Code</a>.</p>
<p class="note-ct"><strong>Authoring environment &amp; cross-platform notes:</strong> Every command, compiler diagnostic, and expected output in this lab was compiled and run for real on the authoring machine (<strong>macOS arm64, Apple clang 21.0.0</strong>, where <code>gcc</code> invokes clang). Keep three platform facts in mind: (1) On Windows GCC/MinGW (Dev-C++) or Linux GCC, compiler error/warning wording differs and some clang-specific warnings (such as <code>-Wsizeof-pointer-div</code>) may look different or not appear — never depend solely on compiler warnings; always run <code>cham.sh</code> and trace your loops by hand; (2) <code>q3.c</code> and <code>q5.c</code> use <code>fabs</code> from <code>&lt;math.h&gt;</code>, so Linux GCC requires <code>-lm</code> at the end of the compile command (<code>cham.sh</code> adds <code>-lm</code> automatically); (3) In <code>mem_probe.c</code>, <code>sizeof(int *)</code> and <code>sizeof(dm)</code> are <code>8</code> bytes on 64-bit systems (or <code>4</code> bytes on 32-bit MinGW), so "Done when" checks only the five platform-independent <code>= YES</code> invariants; notice also that <code>mem_probe.c</code> deliberately does <em>not</em> subtract <code>(char *)dm[1] - (char *)dm[0]</code>, because subtracting pointers from two separate <code>calloc</code> allocations is Undefined Behavior in C11. When redirecting input with <code>&lt; tests/q1-1.in</code>, stdin characters are <em>not</em> echoed on screen; when typing interactively, you will also see what you type.</p>

<p><strong>Starter directory layout:</strong></p>
<pre><code class="language-text">khoi-dau/
├── cham.sh
├── q1.c
├── q2.c
├── q3.c
├── q4.c
├── q5.c
├── q6.c
├── mem_probe.c
└── tests/
    ├── q1-1.in  q1-1.ans  q1-2.in  q1-2.ans  q1-3.in  q1-3.ans
    ├── q2-1.in  q2-1.ans  q2-2.in  q2-2.ans  q2-3.in  q2-3.ans
    ├── q3-1.in  q3-1.ans  q3-2.in  q3-2.ans  q3-3.in  q3-3.ans
    ├── q4-1.in  q4-1.ans  q4-2.in  q4-2.ans  q4-3.in  q4-3.ans
    ├── q5-1.in  q5-1.ans  q5-2.in  q5-2.ans  q5-3.in  q5-3.ans
    └── q6-1.in  q6-1.ans  q6-2.in  q6-2.ans  q6-3.in  q6-3.ans</code></pre>

<p><strong>Step 1 — Build the entire starter kit locally</strong> (macOS Terminal, Linux Terminal, or <strong>Git Bash</strong> on Windows). Copy and run this single command block — it creates <code>khoi-dau/</code> containing <code>cham.sh</code>, <code>q1.c</code>–<code>q6.c</code>, <code>mem_probe.c</code>, and all 18 test pairs (<code>.in</code> + <code>.ans</code>):</p>
<pre><code class="language-bash">mkdir -p khoi-dau/tests &amp;&amp; cd khoi-dau
cat &gt; cham.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
# May cham nho kieu PE cho Lab chuong 8 (chay tren macOS / Linux / Git Bash Windows)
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

#define MAX_INIT 100

void inputUntilZero(int *a, int *pn);
void inputTail(int *a, int count);
int findMax(const int *a, int n);
void printForward(const int *a, int n);
void printReverse(const int *a, int n);
void printEven(const int *a, int n);

int main(void) {
    int initBuf[MAX_INIT];
    int n = 0;

    inputUntilZero(initBuf, &amp;n);

    printf("INITIAL_COUNT: %d&#92;n", n);
    if (n == 0) {
        printf("INITIAL_MAX: NONE&#92;n");
    } else {
        printf("INITIAL_MAX: %d&#92;n", findMax(initBuf, n));
    }
    printf("INITIAL_ARRAY: ");
    printForward(initBuf, n);
    printf("&#92;n");
    printf("INITIAL_REVERSE: ");
    printReverse(initBuf, n);
    printf("&#92;n");
    printf("INITIAL_EVEN: ");
    printEven(initBuf, n);
    printf("&#92;n");

    int *arr = NULL;
    if (n &gt; 0) {
        /* TODO 1: cap phat dong dung n phan tu int bang calloc, kiem NULL,
           roi chep initBuf sang arr bang so hoc con tro *(arr + i) */
    }

    int extra = 0;
    if (scanf("%d", &amp;extra) != 1 || extra &lt;= 0) {
        printf("RESIZE: SKIPPED&#92;n");
        free(arr);
        arr = NULL;
        return 0;
    }

    /* TODO 2: tinh newSize = n + extra, goi realloc qua bien tam tmp,
       kiem NULL (giai phong arr truoc khi return 1), gan arr = tmp,
       goi inputTail(arr + n, extra), in RESIZE / UPDATED_ARRAY / UPDATED_MAX,
       cuoi cung free(arr); arr = NULL; */

    free(arr);
    arr = NULL;
    return 0;
}

void inputUntilZero(int *a, int *pn) {
    /* TODO 3: dat *pn = 0; doc so nguyen cho toi khi gap 0 hoac *pn == MAX_INIT;
       luu gia tri khac 0 bang a[(*pn)++] = x; (chu y cap ngoac quanh *pn) */
    (void)a;
    *pn = 0;
}

void inputTail(int *a, int count) {
    /* TODO 4: doc count so nguyen vao a + i bang so hoc con tro (KHONG dung &amp;) */
    (void)a;
    (void)count;
}

int findMax(const int *a, int n) {
    /* TODO 5: khoi tao best = *a (KHONG khoi tao 0!), duyet i = 1..n-1 */
    (void)a;
    (void)n;
    return 0;
}

void printForward(const int *a, int n) {
    /* TODO 6: neu n == 0 in "(empty)"; nguoc lai in *(a + i) cach nhau 1 dau cach */
    (void)a;
    (void)n;
}

void printReverse(const int *a, int n) {
    /* TODO 7: neu n == 0 in "(empty)"; nguoc lai duyet nguoc tu n-1 ve 0 */
    (void)a;
    (void)n;
}

void printEven(const int *a, int n) {
    /* TODO 8: in cac so chan (*(a + i) % 2 == 0) cach nhau 1 dau cach; neu khong co in "(none)" */
    (void)a;
    (void)n;
}
EOF
cat &gt; q2.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;

#define MAX_N 100

int firstLinearSearch(int x, const int a[], int n, int *cmpCount);
int lastLinearSearch(int x, const int a[], int n, int *cmpCount);
void ascSelectionSort(int *a, int n, int *cmpCount, int *swapCount);
void ascBubbleSortOpt(int *a, int n, int *cmpCount, int *swapCount, int *passCount);
int binarySearch(int x, const int a[], int n, int *probeCount);
void printArray(const int a[], int n);

int main(void) {
    int n = 0;
    int orig[MAX_N];
    int sel[MAX_N];
    int bub[MAX_N];
    int keyLin = 0, keyBin = 0;

    if (scanf("%d", &amp;n) != 1 || n &lt; 1 || n &gt; MAX_N) {
        return 1;
    }
    for (int i = 0; i &lt; n; i++) {
        if (scanf("%d", &amp;orig[i]) != 1) {
            return 1;
        }
        sel[i] = orig[i];
        bub[i] = orig[i];
    }
    if (scanf("%d %d", &amp;keyLin, &amp;keyBin) != 2) {
        return 1;
    }

    int firstCmp = 0, lastCmp = 0;
    int firstIdx = firstLinearSearch(keyLin, orig, n, &amp;firstCmp);
    int lastIdx = lastLinearSearch(keyLin, orig, n, &amp;lastCmp);

    int selCmp = 0, selSwap = 0;
    ascSelectionSort(sel, n, &amp;selCmp, &amp;selSwap);

    int bubCmp = 0, bubSwap = 0, bubPass = 0;
    ascBubbleSortOpt(bub, n, &amp;bubCmp, &amp;bubSwap, &amp;bubPass);

    int match = 1;
    for (int i = 0; i &lt; n; i++) {
        if (sel[i] != bub[i]) {
            match = 0;
            break;
        }
    }

    int probes = 0;
    int binIdx = binarySearch(keyBin, sel, n, &amp;probes);

    printf("ORIGINAL: ");
    printArray(orig, n);
    printf("&#92;n");
    printf("LINEAR_FIRST: idx=%d cmp=%d&#92;n", firstIdx, firstCmp);
    printf("LINEAR_LAST: idx=%d cmp=%d&#92;n", lastIdx, lastCmp);
    printf("SORTED: ");
    printArray(sel, n);
    printf("&#92;n");
    printf("BUBBLE_MATCH: %s&#92;n", match ? "YES" : "NO");
    printf("SELECTION: cmp=%d swap=%d&#92;n", selCmp, selSwap);
    printf("BUBBLE_OPT: cmp=%d swap=%d passes=%d&#92;n", bubCmp, bubSwap, bubPass);
    printf("BINARY_ON_SORTED: idx=%d probes=%d&#92;n", binIdx, probes);

    return 0;
}

int firstLinearSearch(int x, const int a[], int n, int *cmpCount) {
    /* TODO 1: duyet tu 0 den n-1, tang (*cmpCount)++ moi lan so sanh; tra chi so hoac -1 */
    (void)x;
    (void)a;
    (void)n;
    *cmpCount = 0;
    return -1;
}

int lastLinearSearch(int x, const int a[], int n, int *cmpCount) {
    /* TODO 2: duyet nguoc tu n-1 ve 0, tang (*cmpCount)++ moi lan so sanh; tra chi so hoac -1 */
    (void)x;
    (void)a;
    (void)n;
    *cmpCount = 0;
    return -1;
}

void ascSelectionSort(int *a, int n, int *cmpCount, int *swapCount) {
    /* TODO 3: Selection Sort tang dan (tim minIndex trong i..n-1, chi doi cho khi minIndex &gt; i);
       dem so phep so sanh va so lan doi cho */
    (void)a;
    (void)n;
    *cmpCount = 0;
    *swapCount = 0;
}

void ascBubbleSortOpt(int *a, int n, int *cmpCount, int *swapCount, int *passCount) {
    /* TODO 4: Bubble Sort dung chieu slide truong (j tu n-1 ve i+1, doi neu a[j] &lt; a[j-1])
       co co swapped de dung som khi da sap; dem cmp, swap va passes */
    (void)a;
    (void)n;
    *cmpCount = 0;
    *swapCount = 0;
    *passCount = 0;
}

int binarySearch(int x, const int a[], int n, int *probeCount) {
    /* TODO 5: Binary Search tren mang da sap tang; dung c = i + (j - i) / 2;
       tang (*probeCount)++ moi luot do; tra chi so hoac -1 */
    (void)x;
    (void)a;
    (void)n;
    *probeCount = 0;
    return -1;
}

void printArray(const int a[], int n) {
    for (int i = 0; i &lt; n; i++) {
        if (i &gt; 0) {
            printf(" ");
        }
        printf("%d", a[i]);
    }
}
EOF
cat &gt; q3.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;math.h&gt;

#define MAX_SIZE 8
#define EPS 1e-9

int addValue(double a[], int *pn, double x);
int searchValue(const double a[], int n, double x);
int removeFirst(double a[], int *pn, double x);
int removeAll(double a[], int *pn, double x);
void printArray(const double a[], int n);
void printSorted(const double a[], int n, int desc);
void printInRange(const double a[], int n, double lo, double hi);

int main(void) {
    double a[MAX_SIZE];
    int n = 0;
    int choice = 0;

    while (scanf("%d", &amp;choice) == 1) {
        if (choice &lt; 1 || choice &gt; 8) {
            printf("QUIT&#92;n");
            break;
        }
        switch (choice) {
            case 1: {
                double x = 0.0;
                if (scanf("%lf", &amp;x) != 1) {
                    return 0;
                }
                if (addValue(a, &amp;n, x)) {
                    printf("ADDED %.2f (n=%d)&#92;n", x, n);
                } else {
                    printf("FULL&#92;n");
                }
                break;
            }
            case 2: {
                double x = 0.0;
                if (scanf("%lf", &amp;x) != 1) {
                    return 0;
                }
                int pos = searchValue(a, n, x);
                if (pos &gt;= 0) {
                    printf("FOUND %.2f at %d&#92;n", x, pos);
                } else {
                    printf("NOT_FOUND %.2f&#92;n", x);
                }
                break;
            }
            case 3: {
                double x = 0.0;
                if (scanf("%lf", &amp;x) != 1) {
                    return 0;
                }
                if (removeFirst(a, &amp;n, x)) {
                    printf("REMOVED_FIRST %.2f (n=%d)&#92;n", x, n);
                } else {
                    printf("NOT_FOUND %.2f&#92;n", x);
                }
                break;
            }
            case 4: {
                double x = 0.0;
                if (scanf("%lf", &amp;x) != 1) {
                    return 0;
                }
                int cnt = removeAll(a, &amp;n, x);
                if (cnt &gt; 0) {
                    printf("REMOVED_ALL %.2f count=%d (n=%d)&#92;n", x, cnt, n);
                } else {
                    printf("NOT_FOUND %.2f&#92;n", x);
                }
                break;
            }
            case 5:
                printf("STORED: ");
                printArray(a, n);
                printf("&#92;n");
                break;
            case 6:
                printf("ASC: ");
                printSorted(a, n, 0);
                printf("&#92;n");
                break;
            case 7:
                printf("DESC: ");
                printSorted(a, n, 1);
                printf("&#92;n");
                break;
            case 8: {
                double lo = 0.0, hi = 0.0;
                if (scanf("%lf %lf", &amp;lo, &amp;hi) != 2) {
                    return 0;
                }
                printf("RANGE [%.2f, %.2f]: ", lo, hi);
                printInRange(a, n, lo, hi);
                printf("&#92;n");
                break;
            }
            default:
                break;
        }
    }

    return 0;
}

int addValue(double a[], int *pn, double x) {
    /* TODO 1: neu *pn &gt;= MAX_SIZE tra 0; nguoc lai ghi a[*pn] = x; (*pn)++; tra 1 */
    (void)a;
    (void)pn;
    (void)x;
    return 0;
}

int searchValue(const double a[], int n, double x) {
    /* TODO 2: tim tuyen tinh so thuc bang fabs(a[i] - x) &lt; EPS (KHONG dung ==) */
    (void)a;
    (void)n;
    (void)x;
    return -1;
}

int removeFirst(double a[], int *pn, double x) {
    /* TODO 3: dung lai searchValue; neu thay thi don trai a[i] = a[i + 1], (*pn)--, tra 1 */
    (void)a;
    (void)pn;
    (void)x;
    return 0;
}

int removeAll(double a[], int *pn, double x) {
    /* TODO 4: xoa MOI ban sao khop fabs(a[i] - x) &lt; EPS;
       CHI tang i khi KHONG xoa (tranh bo sot 2 phan tu trung nam lien nhau!) */
    (void)a;
    (void)pn;
    (void)x;
    return 0;
}

void printArray(const double a[], int n) {
    if (n == 0) {
        printf("(empty)");
        return;
    }
    for (int i = 0; i &lt; n; i++) {
        if (i &gt; 0) {
            printf(" ");
        }
        printf("%.2f", a[i]);
    }
}

void printSorted(const double a[], int n, int desc) {
    /* TODO 5: chep a sang mang tam temp[MAX_SIZE], sap tang (desc == 0) hoac giam (desc != 0),
       roi goi printArray(temp, n) — TUYET DOI khong sua mang a goc */
    (void)a;
    (void)n;
    (void)desc;
}

void printInRange(const double a[], int n, double lo, double hi) {
    /* TODO 6: in cac phan tu trong [lo - EPS, hi + EPS] theo dung thu tu luu;
       neu khong co phan tu nao in "(none)" */
    (void)a;
    (void)n;
    (void)lo;
    (void)hi;
}
EOF
cat &gt; q4.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;

#define MAX_R 20
#define MAX_C 20

void inputMatrix(int g[][MAX_C], int r, int c);
void printMatrix(const int g[][MAX_C], int r, int c);
int sumMatrix(const int g[][MAX_C], int r, int c);
void computeRowSums(const int g[][MAX_C], int r, int c, int outSums[]);
void computeColSums(const int g[][MAX_C], int r, int c, int outSums[]);
int findMaxCell(const int g[][MAX_C], int r, int c, int *outRow, int *outCol);
void transposeMatrix(const int src[][MAX_C], int dst[][MAX_C], int r, int c);

int main(void) {
    int r = 0, c = 0;
    int grid[MAX_R][MAX_C];
    int trans[MAX_C][MAX_R];
    int rowSums[MAX_R];
    int colSums[MAX_C];

    if (scanf("%d %d", &amp;r, &amp;c) != 2 || r &lt; 1 || r &gt; MAX_R || c &lt; 1 || c &gt; MAX_C) {
        return 1;
    }

    inputMatrix(grid, r, c);

    printf("MATRIX %dx%d:&#92;n", r, c);
    printMatrix(grid, r, c);

    printf("TOTAL: %d&#92;n", sumMatrix(grid, r, c));

    computeRowSums(grid, r, c, rowSums);
    printf("ROW_SUMS:");
    for (int i = 0; i &lt; r; i++) {
        printf(" %d", rowSums[i]);
    }
    printf("&#92;n");

    computeColSums(grid, r, c, colSums);
    printf("COL_SUMS:");
    for (int j = 0; j &lt; c; j++) {
        printf(" %d", colSums[j]);
    }
    printf("&#92;n");

    int maxR = 0, maxC = 0;
    int maxVal = findMaxCell(grid, r, c, &amp;maxR, &amp;maxC);
    printf("MAX_CELL: %d at (%d, %d)&#92;n", maxVal, maxR, maxC);

    transposeMatrix(grid, trans, r, c);
    printf("TRANSPOSE %dx%d:&#92;n", c, r);
    printMatrix(trans, c, r);

    return 0;
}

void inputMatrix(int g[][MAX_C], int r, int c) {
    /* TODO 1: hai vong lap long nhau (hang i truoc, cot j sau) doc &amp;g[i][j] */
    (void)g;
    (void)r;
    (void)c;
}

void printMatrix(const int g[][MAX_C], int r, int c) {
    /* TODO 2: in moi phan tu bang "%5d", het hang thi printf("&#92;n") */
    (void)g;
    (void)r;
    (void)c;
}

int sumMatrix(const int g[][MAX_C], int r, int c) {
    /* TODO 3: cong tat ca r * c phan tu va tra ve tong */
    (void)g;
    (void)r;
    (void)c;
    return 0;
}

void computeRowSums(const int g[][MAX_C], int r, int c, int outSums[]) {
    /* TODO 4: tinh tong tung hang i luu vao outSums[i] */
    (void)g;
    (void)r;
    (void)c;
    (void)outSums;
}

void computeColSums(const int g[][MAX_C], int r, int c, int outSums[]) {
    /* TODO 5: tinh tong tung cot j luu vao outSums[j] */
    (void)g;
    (void)r;
    (void)c;
    (void)outSums;
}

int findMaxCell(const int g[][MAX_C], int r, int c, int *outRow, int *outCol) {
    /* TODO 6: khoi tao best = g[0][0], *outRow = 0, *outCol = 0;
       duyet theo hang (row-major), chi cap nhat khi g[i][j] &gt; best (ngat) */
    (void)g;
    (void)r;
    (void)c;
    *outRow = 0;
    *outCol = 0;
    return 0;
}

void transposeMatrix(const int src[][MAX_C], int dst[][MAX_C], int r, int c) {
    /* TODO 7: chuyen vi src (r x c) sang dst (c x r): dst[j][i] = src[i][j] */
    (void)src;
    (void)dst;
    (void)r;
    (void)c;
}
EOF
cat &gt; q5.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;math.h&gt;

#define MAX_ITEMS 50
#define EPS 1e-9

typedef struct {
    int day;
    int month;
    int year;
} DueDate;

typedef struct {
    int id;
    char category[20];
    char name[40];
    DueDate checkedDate;
    double value;
} Equipment;

void clearLine(void);
void inputEquipment(Equipment arr[], int n);
int findById(const Equipment arr[], int n, int targetId);
void adjustValue(Equipment *eq, double delta);
void sortByValueDesc(Equipment arr[], int n);
void printOne(const Equipment *eq);
void printAll(const Equipment arr[], int n);
int printExpensive(const Equipment arr[], int n, double threshold);

int main(void) {
    int n = 0;
    Equipment items[MAX_ITEMS];

    if (scanf("%d", &amp;n) != 1 || n &lt; 1 || n &gt; MAX_ITEMS) {
        return 1;
    }
    clearLine();

    inputEquipment(items, n);

    int targetId = 0;
    double deltaValue = 0.0;
    double minValue = 0.0;
    if (scanf("%d %lf %lf", &amp;targetId, &amp;deltaValue, &amp;minValue) != 3) {
        return 1;
    }

    int idx = findById(items, n, targetId);
    if (idx &gt;= 0) {
        adjustValue(&amp;items[idx], deltaValue);
        printf("UPDATED: id=%d new_value=%.2f&#92;n", items[idx].id, items[idx].value);
    } else {
        printf("UPDATED: NOT_FOUND&#92;n");
    }

    sortByValueDesc(items, n);

    printf("SORTED_INVENTORY:&#92;n");
    printAll(items, n);

    printf("ABOVE %.2f:&#92;n", minValue);
    int aboveCount = printExpensive(items, n, minValue);
    if (aboveCount == 0) {
        printf("(none)&#92;n");
    }
    printf("ABOVE_COUNT: %d&#92;n", aboveCount);

    return 0;
}

void clearLine(void) {
    int c;
    while ((c = getchar()) != '&#92;n' &amp;&amp; c != EOF) {
    }
}

void inputEquipment(Equipment arr[], int n) {
    /* TODO 1: doc lan luot id (+ clearLine), category ("%19[^&#92;n]" khong &amp;, + clearLine),
       name ("%39[^&#92;n]" khong &amp;, + clearLine), checkedDate (day month year),
       value ("%lf", + clearLine) */
    (void)arr;
    (void)n;
}

int findById(const Equipment arr[], int n, int targetId) {
    /* TODO 2: tim tuyen tinh theo arr[i].id == targetId; tra chi so hoac -1 */
    (void)arr;
    (void)n;
    (void)targetId;
    return -1;
}

void adjustValue(Equipment *eq, double delta) {
    /* TODO 3: cong delta vao eq-&gt;value qua con tro struct */
    (void)eq;
    (void)delta;
}

void sortByValueDesc(Equipment arr[], int n) {
    /* TODO 4: Selection Sort theo value GIAM DAN; neu bang nhau (fabs &lt;= EPS) thi id TANG DAN;
       hoan doi nguyen struct bang Equipment tmp = arr[i]; */
    (void)arr;
    (void)n;
}

void printOne(const Equipment *eq) {
    /* TODO 5: in 1 dong dung khuon:
       "%-5d | %-12s | %-22s | %02d/%02d/%04d | %8.2f&#92;n" bang toan tu -&gt; */
    (void)eq;
}

void printAll(const Equipment arr[], int n) {
    for (int i = 0; i &lt; n; i++) {
        printOne(&amp;arr[i]);
    }
}

int printExpensive(const Equipment arr[], int n, double threshold) {
    /* TODO 6: in cac thiet bi co arr[i].value &gt; threshold (so sanh NGAT &gt;) va tra ve so luong */
    (void)arr;
    (void)n;
    (void)threshold;
    return 0;
}
EOF
cat &gt; q6.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

#define MAX_NODES 30
#define MAX_CODES 30

typedef struct {
    int id;
    char label[24];
    int reading;
} SensorNode

void applyOffset(SensorNode *p, int offset) {
    *p.reading += offset;
}

void applyCalibration(SensorNode s, int delta) {
    s.reading += delta;
}

int sumReadings(const int arr[], int n) {
    int len = (int)(sizeof(arr) / sizeof(arr[0]));
    int total = 0;
    for (int i = 0; i &lt; len; i++) {
        total += arr[i];
    }
    return total;
}

void purgeCode(int arr[], int *pn, int target) {
    for (int i = 0; i &lt; *pn; i++) {
        if (arr[i] == target) {
            for (int j = i; j &lt; *pn - 1; j++) {
                arr[j] = arr[j + 1];
            }
            (*pn)--;
        }
    }
}

int main(void) {
    int n = 0;
    SensorNode nodes[MAX_NODES];
    int readings[MAX_NODES];

    if (scanf("%d", &amp;n) != 1 || n &lt; 1 || n &gt; MAX_NODES) {
        return 1;
    }
    for (int i = 0; i &lt; n; i++) {
        if (scanf("%d %23s %d", &amp;nodes[i].id, nodes[i].label, &amp;nodes[i].reading) != 3) {
            return 1;
        }
    }

    int offset = 0, calDelta = 0;
    if (scanf("%d %d", &amp;offset, &amp;calDelta) != 2) {
        return 1;
    }

    applyOffset(&amp;nodes[0], offset);
    if (nodes[0].reading &gt;= 0) {
        nodes[0].label = "CALIBRATED";
    } else {
        nodes[0].label = "CHECK";
    }

    for (int i = 0; i &lt; n; i++) {
        applyCalibration(nodes[i], calDelta);
        readings[i] = nodes[i].reading;
    }

    int m = 0, badCode = 0;
    int codes[MAX_CODES];
    if (scanf("%d", &amp;m) != 1 || m &lt; 1 || m &gt; MAX_CODES) {
        return 1;
    }
    for (int i = 0; i &lt; m; i++) {
        if (scanf("%d", &amp;codes[i]) != 1) {
            return 1;
        }
    }
    if (scanf("%d", &amp;badCode) != 1) {
        return 1;
    }

    purgeCode(codes, &amp;m, badCode);

    printf("NODES:&#92;n");
    for (int i = 0; i &lt; n; i++) {
        printf("%d %s %d&#92;n", nodes[i].id, nodes[i].label, nodes[i].reading);
    }
    printf("READING_SUM: %d&#92;n", sumReadings(readings, n));
    printf("CLEAN_CODES (%d):", m);
    if (m == 0) {
        printf(" (empty)");
    } else {
        for (int i = 0; i &lt; m; i++) {
            printf(" %d", codes[i]);
        }
    }
    printf("&#92;n");

    return 0;
}
EOF
cat &gt; mem_probe.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;
#include &lt;stddef.h&gt;
#include &lt;string.h&gt;

typedef struct {
    char flagA;
    double value;
    char flagB;
} BadLayout;

typedef struct {
    double value;
    char flagA;
    char flagB;
} GoodLayout;

typedef struct {
    char name[16];
    int count;
} CounterItem;

static int decayedParamSize(int arr[]) {
    /* Co y do kich thuoc tham so mang bi suy bien thanh con tro */
    int *p = arr;
    return (int)sizeof(p);
}

static void bumpByValue(CounterItem item) {
    item.count += 10;
    strcpy(item.name, "CHANGED");
}

static void bumpByPointer(CounterItem *item) {
    item-&gt;count += 10;
    strcpy(item-&gt;name, "CHANGED");
}

int main(void) {
    printf("=== [1] Array decay (main vs function parameter) ===&#92;n");
    int a[10] = {10, 20, 30, 40, 50, 60, 70, 80, 90, 100};
    int sizeInMain = (int)sizeof(a);
    int elemSize = (int)sizeof(a[0]);
    int paramSize = decayedParamSize(a);
    printf("sizeof(a) in main    = %d bytes (%d elements)&#92;n", sizeInMain, sizeInMain / elemSize);
    printf("sizeof(int*) in func = %d bytes (WRONG count = %d)&#92;n", paramSize, paramSize / elemSize);
    printf("DECAY_PROVED         = %s&#92;n&#92;n", (paramSize &lt; sizeInMain) ? "YES" : "NO");

    printf("=== [2] Static 2D matrix row-major layout (int m[3][5]) ===&#92;n");
    int m[3][5] = {
        {1, 7, 6, 3, 7},
        {2, -9, 2, 5, 8},
        {-5, 40, 0, 5, 9}
    };
    int rowStride = (int)((char *)(m + 1) - (char *)m);
    int elemStride = (int)((char *)(m[0] + 1) - (char *)m[0]);
    int allMatch = 1;
    for (int i = 0; i &lt; 3; i++) {
        for (int j = 0; j &lt; 5; j++) {
            long realOff = (long)((char *)&amp;m[i][j] - (char *)m);
            /* TODO 4B-1: Thay -1 bang cong thuc do lech row-major (tinh theo byte)
             *            cua o m[i][j] trong ma tran 3x5 kieu int (so cot = 5).
             *            Khi viet dung, ROW_MAJOR_MATCH se doi tu NO sang YES. */
            long formulaOff = -1;
            if (realOff != formulaOff) {
                allMatch = 0;
            }
        }
    }
    printf("sizeof(m)=%d  row_stride=%d bytes  elem_stride=%d bytes&#92;n",
           (int)sizeof(m), rowStride, elemStride);
    printf("m[1][3]=%d  *(*(m+1)+3)=%d  offset(1,3)=%ld bytes&#92;n",
           m[1][3], *(*(m + 1) + 3), (long)((char *)&amp;m[1][3] - (char *)m));
    printf("ROW_MAJOR_MATCH      = %s&#92;n&#92;n", allMatch ? "YES" : "NO");

    printf("=== [3] Dynamic 2D matrix (int **dm, row+1 calloc) ===&#92;n");
    int rows = 3, cols = 5;
    int **dm = (int **)calloc((size_t)rows, sizeof(int *));
    if (dm == NULL) {
        return 1;
    }
    int zeroInitOk = 1;
    for (int i = 0; i &lt; rows; i++) {
        dm[i] = (int *)calloc((size_t)cols, sizeof(int));
        if (dm[i] == NULL) {
            for (int k = 0; k &lt; i; k++) {
                free(dm[k]);
            }
            free(dm);
            return 1;
        }
        for (int j = 0; j &lt; cols; j++) {
            if (dm[i][j] != 0) {
                zeroInitOk = 0;
            }
            dm[i][j] = i * 10 + j;
        }
    }
    /* Chuan C11: moi dm[i] la 1 khoi Heap doc lap, KHONG lay (char *)dm[1] - (char *)dm[0] (UB).
     * Chi kiem tra cac phep hop le: dm[i] != NULL, doc lai dung i*10+j, cac hang khac dia chi, va free dung thu tu. */
    int cellsOk = 0;
    /* TODO 4B-2: Dat cellsOk = 1, sau do duyet toan bo i = 0..rows-1, j = 0..cols-1:
     *            neu dm[i] == NULL hoac dm[i][j] != i * 10 + j thi dat cellsOk = 0.
     *            Khi viet dung, DYNAMIC_2D_OK se doi tu NO sang YES. */
    int distinctRows = (dm[0] != dm[1] &amp;&amp; dm[1] != dm[2] &amp;&amp; dm[0] != dm[2]);
    int inRowStride = (int)((char *)(dm[1] + 1) - (char *)dm[1]);
    printf("dm[1][3]=%d  sizeof(dm)=%d (pointer!)  in_row_stride=%d bytes  rows_distinct=%s&#92;n",
           dm[1][3], (int)sizeof(dm), inRowStride, distinctRows ? "YES" : "NO");
    int freedRows = 0;
    for (int i = 0; i &lt; rows; i++) {
        free(dm[i]);
        dm[i] = NULL;
        freedRows++;
    }
    free(dm);
    dm = NULL;
    int dynamic2dOk = (zeroInitOk &amp;&amp; cellsOk &amp;&amp; distinctRows &amp;&amp; inRowStride == (int)sizeof(int) &amp;&amp; freedRows == rows &amp;&amp; dm == NULL);
    printf("DYNAMIC_2D_OK        = %s&#92;n&#92;n", dynamic2dOk ? "YES" : "NO");

    printf("=== [4] Struct padding &amp; field ordering (offsetof) ===&#92;n");
    printf("BadLayout  {char, double, char}: sizeof=%d  offsets=(%d, %d, %d)&#92;n",
           (int)sizeof(BadLayout),
           (int)offsetof(BadLayout, flagA),
           (int)offsetof(BadLayout, value),
           (int)offsetof(BadLayout, flagB));
    printf("GoodLayout {double, char, char}: sizeof=%d  offsets=(%d, %d, %d)&#92;n",
           (int)sizeof(GoodLayout),
           (int)offsetof(GoodLayout, value),
           (int)offsetof(GoodLayout, flagA),
           (int)offsetof(GoodLayout, flagB));
    printf("REORDER_SAVES_BYTES  = %s&#92;n&#92;n", (sizeof(GoodLayout) &lt; sizeof(BadLayout)) ? "YES" : "NO");

    printf("=== [5] Struct copy (=) &amp; pass-by-value vs pass-by-pointer ===&#92;n");
    CounterItem orig = {"LabA", 5};
    CounterItem copy = orig;
    copy.count = 99;
    printf("After copy=orig; copy.count=99 -&gt; orig=%s/%d  copy=%s/%d&#92;n",
           orig.name, orig.count, copy.name, copy.count);
    bumpByValue(orig);
    printf("After bumpByValue(orig)        -&gt; orig=%s/%d&#92;n", orig.name, orig.count);
    int valueProtected = (orig.count == 5 &amp;&amp; strcmp(orig.name, "LabA") == 0);
    bumpByPointer(&amp;orig);
    printf("After bumpByPointer(&amp;orig)     -&gt; orig=%s/%d&#92;n", orig.name, orig.count);
    int ptrUpdated = (orig.count == 15 &amp;&amp; strcmp(orig.name, "CHANGED") == 0);
    printf("STRUCT_SEMANTICS_OK  = %s&#92;n", (valueProtected &amp;&amp; ptrUpdated) ? "YES" : "NO");

    return 0;
}
EOF
cat &gt; tests/q1-1.in &lt;&lt;'EOF'
3 -5 8 1 -2 7 0
3
12 0 -4
EOF
cat &gt; tests/q1-1.ans &lt;&lt;'EOF'
INITIAL_COUNT: 6
INITIAL_MAX: 8
INITIAL_ARRAY: 3 -5 8 1 -2 7
INITIAL_REVERSE: 7 -2 1 8 -5 3
INITIAL_EVEN: 8 -2
RESIZE: 6 -&gt; 9
UPDATED_ARRAY: 3 -5 8 1 -2 7 12 0 -4
UPDATED_MAX: 12
EOF
cat &gt; tests/q1-2.in &lt;&lt;'EOF'
-15 -3 -27 -8 -1 0
0
EOF
cat &gt; tests/q1-2.ans &lt;&lt;'EOF'
INITIAL_COUNT: 5
INITIAL_MAX: -1
INITIAL_ARRAY: -15 -3 -27 -8 -1
INITIAL_REVERSE: -1 -8 -27 -3 -15
INITIAL_EVEN: -8
RESIZE: SKIPPED
EOF
cat &gt; tests/q1-3.in &lt;&lt;'EOF'
0
2
-6 9
EOF
cat &gt; tests/q1-3.ans &lt;&lt;'EOF'
INITIAL_COUNT: 0
INITIAL_MAX: NONE
INITIAL_ARRAY: (empty)
INITIAL_REVERSE: (empty)
INITIAL_EVEN: (none)
RESIZE: 0 -&gt; 2
UPDATED_ARRAY: -6 9
UPDATED_MAX: 9
EOF
cat &gt; tests/q2-1.in &lt;&lt;'EOF'
8
105 102 108 102 101 109 102 104
102 108
EOF
cat &gt; tests/q2-1.ans &lt;&lt;'EOF'
ORIGINAL: 105 102 108 102 101 109 102 104
LINEAR_FIRST: idx=1 cmp=2
LINEAR_LAST: idx=6 cmp=2
SORTED: 101 102 102 102 104 105 108 109
BUBBLE_MATCH: YES
SELECTION: cmp=28 swap=5
BUBBLE_OPT: cmp=27 swap=13 passes=6
BINARY_ON_SORTED: idx=6 probes=3
EOF
cat &gt; tests/q2-2.in &lt;&lt;'EOF'
6
10 20 30 40 50 60
40 35
EOF
cat &gt; tests/q2-2.ans &lt;&lt;'EOF'
ORIGINAL: 10 20 30 40 50 60
LINEAR_FIRST: idx=3 cmp=4
LINEAR_LAST: idx=3 cmp=3
SORTED: 10 20 30 40 50 60
BUBBLE_MATCH: YES
SELECTION: cmp=15 swap=0
BUBBLE_OPT: cmp=5 swap=0 passes=1
BINARY_ON_SORTED: idx=-1 probes=3
EOF
cat &gt; tests/q2-3.in &lt;&lt;'EOF'
5
50 40 30 20 10
99 10
EOF
cat &gt; tests/q2-3.ans &lt;&lt;'EOF'
ORIGINAL: 50 40 30 20 10
LINEAR_FIRST: idx=-1 cmp=5
LINEAR_LAST: idx=-1 cmp=5
SORTED: 10 20 30 40 50
BUBBLE_MATCH: YES
SELECTION: cmp=10 swap=2
BUBBLE_OPT: cmp=10 swap=10 passes=4
BINARY_ON_SORTED: idx=0 probes=2
EOF
cat &gt; tests/q3-1.in &lt;&lt;'EOF'
1 4.50
1 3.30
1 3.30
1 3.30
1 1.20
1 5.00
5
6
7
5
2 3.30
3 3.30
5
4 3.30
5
8 1.50 5.00
0
EOF
cat &gt; tests/q3-1.ans &lt;&lt;'EOF'
ADDED 4.50 (n=1)
ADDED 3.30 (n=2)
ADDED 3.30 (n=3)
ADDED 3.30 (n=4)
ADDED 1.20 (n=5)
ADDED 5.00 (n=6)
STORED: 4.50 3.30 3.30 3.30 1.20 5.00
ASC: 1.20 3.30 3.30 3.30 4.50 5.00
DESC: 5.00 4.50 3.30 3.30 3.30 1.20
STORED: 4.50 3.30 3.30 3.30 1.20 5.00
FOUND 3.30 at 1
REMOVED_FIRST 3.30 (n=5)
STORED: 4.50 3.30 3.30 1.20 5.00
REMOVED_ALL 3.30 count=2 (n=3)
STORED: 4.50 1.20 5.00
RANGE [1.50, 5.00]: 4.50 5.00
QUIT
EOF
cat &gt; tests/q3-2.in &lt;&lt;'EOF'
1 1.10
1 2.20
1 3.30
1 4.40
1 5.50
1 6.60
1 7.70
1 8.80
1 9.90
2 9.99
3 9.99
8 10.00 20.00
5
9
EOF
cat &gt; tests/q3-2.ans &lt;&lt;'EOF'
ADDED 1.10 (n=1)
ADDED 2.20 (n=2)
ADDED 3.30 (n=3)
ADDED 4.40 (n=4)
ADDED 5.50 (n=5)
ADDED 6.60 (n=6)
ADDED 7.70 (n=7)
ADDED 8.80 (n=8)
FULL
NOT_FOUND 9.99
NOT_FOUND 9.99
RANGE [10.00, 20.00]: (none)
STORED: 1.10 2.20 3.30 4.40 5.50 6.60 7.70 8.80
QUIT
EOF
cat &gt; tests/q3-3.in &lt;&lt;'EOF'
5
6
8 0.00 5.00
3 2.50
4 2.50
1 2.50
1 4.25
3 4.25
5
4 2.50
5
0
EOF
cat &gt; tests/q3-3.ans &lt;&lt;'EOF'
STORED: (empty)
ASC: (empty)
RANGE [0.00, 5.00]: (none)
NOT_FOUND 2.50
NOT_FOUND 2.50
ADDED 2.50 (n=1)
ADDED 4.25 (n=2)
REMOVED_FIRST 4.25 (n=1)
STORED: 2.50
REMOVED_ALL 2.50 count=1 (n=0)
STORED: (empty)
QUIT
EOF
cat &gt; tests/q4-1.in &lt;&lt;'EOF'
2 3
12 -4 18
7 25 10
EOF
cat &gt; tests/q4-1.ans &lt;&lt;'EOF'
MATRIX 2x3:
   12   -4   18
    7   25   10
TOTAL: 68
ROW_SUMS: 26 42
COL_SUMS: 19 21 28
MAX_CELL: 25 at (1, 1)
TRANSPOSE 3x2:
   12    7
   -4   25
   18   10
EOF
cat &gt; tests/q4-2.in &lt;&lt;'EOF'
3 3
-12 -3 -9
-20 -7 -5
-15 -4 -3
EOF
cat &gt; tests/q4-2.ans &lt;&lt;'EOF'
MATRIX 3x3:
  -12   -3   -9
  -20   -7   -5
  -15   -4   -3
TOTAL: -78
ROW_SUMS: -24 -32 -22
COL_SUMS: -47 -14 -17
MAX_CELL: -3 at (0, 1)
TRANSPOSE 3x3:
  -12  -20  -15
   -3   -7   -4
   -9   -5   -3
EOF
cat &gt; tests/q4-3.in &lt;&lt;'EOF'
1 4
100 -5 0 42
EOF
cat &gt; tests/q4-3.ans &lt;&lt;'EOF'
MATRIX 1x4:
  100   -5    0   42
TOTAL: 137
ROW_SUMS: 137
COL_SUMS: 100 -5 0 42
MAX_CELL: 100 at (0, 0)
TRANSPOSE 4x1:
  100
   -5
    0
   42
EOF
cat &gt; tests/q5-1.in &lt;&lt;'EOF'
4
1001
Test Bench
Rigol DS1054Z Scope
15 11 2026
450.20
1002
Power Unit
Keysight DC Supply
03 09 2026
420.00
1003
Micro Kit
ESP32 Dev Board Pack
28 10 2026
125.60
1004
Logic Tool
Saleae Logic Pro 8
09 12 2026
500.00
1002 120.25 500.00
EOF
cat &gt; tests/q5-1.ans &lt;&lt;'EOF'
UPDATED: id=1002 new_value=540.25
SORTED_INVENTORY:
1002  | Power Unit   | Keysight DC Supply     | 03/09/2026 |   540.25
1004  | Logic Tool   | Saleae Logic Pro 8     | 09/12/2026 |   500.00
1001  | Test Bench   | Rigol DS1054Z Scope    | 15/11/2026 |   450.20
1003  | Micro Kit    | ESP32 Dev Board Pack   | 28/10/2026 |   125.60
ABOVE 500.00:
1002  | Power Unit   | Keysight DC Supply     | 03/09/2026 |   540.25
ABOVE_COUNT: 1
EOF
cat &gt; tests/q5-2.in &lt;&lt;'EOF'
3
205
Sensor Kit
Thermal Camera Mini
12 08 2026
300.00
201
Sensor Kit
Lidar Scanner V2
05 07 2026
300.00
203
Cable Pack
USB-C Analyzer Set
19 06 2026
85.40
999 50.00 900.00
EOF
cat &gt; tests/q5-2.ans &lt;&lt;'EOF'
UPDATED: NOT_FOUND
SORTED_INVENTORY:
201   | Sensor Kit   | Lidar Scanner V2       | 05/07/2026 |   300.00
205   | Sensor Kit   | Thermal Camera Mini    | 12/08/2026 |   300.00
203   | Cable Pack   | USB-C Analyzer Set     | 19/06/2026 |    85.40
ABOVE 900.00:
(none)
ABOVE_COUNT: 0
EOF
cat &gt; tests/q5-3.in &lt;&lt;'EOF'
1
301
Meter
Fluke 117 Multimeter
01 12 2026
220.00
301 -20.00 150.00
EOF
cat &gt; tests/q5-3.ans &lt;&lt;'EOF'
UPDATED: id=301 new_value=200.00
SORTED_INVENTORY:
301   | Meter        | Fluke 117 Multimeter   | 01/12/2026 |   200.00
ABOVE 150.00:
301   | Meter        | Fluke 117 Multimeter   | 01/12/2026 |   200.00
ABOVE_COUNT: 1
EOF
cat &gt; tests/q6-1.in &lt;&lt;'EOF'
3
101 NODE_A 40
102 NODE_B 25
103 NODE_C 20
10 5
7
10 99 99 20 99 30 99
99
EOF
cat &gt; tests/q6-1.ans &lt;&lt;'EOF'
NODES:
101 CALIBRATED 55
102 NODE_B 30
103 NODE_C 25
READING_SUM: 110
CLEAN_CODES (3): 10 20 30
EOF
cat &gt; tests/q6-2.in &lt;&lt;'EOF'
4
201 MAIN_S 30
202 SUB_1 12
203 SUB_2 8
204 SUB_3 15
-50 -2
5
7 7 7 7 7
7
EOF
cat &gt; tests/q6-2.ans &lt;&lt;'EOF'
NODES:
201 CHECK -22
202 SUB_1 10
203 SUB_2 6
204 SUB_3 13
READING_SUM: 7
CLEAN_CODES (0): (empty)
EOF
cat &gt; tests/q6-3.in &lt;&lt;'EOF'
2
301 ALPHA 0
302 BETA 5
0 10
4
1 2 3 4
8
EOF
cat &gt; tests/q6-3.ans &lt;&lt;'EOF'
NODES:
301 CALIBRATED 10
302 BETA 15
READING_SUM: 25
CLEAN_CODES (4): 1 2 3 4
EOF
chmod +x cham.sh</code></pre>

<p><strong>Windows users without Git Bash (Dev-C++ / Command Prompt):</strong> Create a folder named <code>khoi-dau</code> and a subfolder <code>tests</code>, then create each <code>.c</code>, <code>.in</code>, and <code>.ans</code> file with Dev-C++ or Notepad and paste the exact content between <code>&lt;&lt;'EOF'</code> and <code>EOF</code> above. Compile in Dev-C++ (with <code>-std=c11 -Wall -Wextra</code> in Compiler Options) or Command Prompt (<code>gcc -std=c11 -Wall -Wextra -o q1.exe q1.c -lm</code>), run <code>q1.exe &lt; tests&#92;q1-1.in</code>, and compare line by line against <code>tests&#92;q1-1.ans</code>.</p>

<h3>🛠 Tasks</h3>
<p>Work through Tasks 1 to 6 in order inside <code>khoi-dau/</code>. After finishing each task, grade it immediately with <code>bash cham.sh qN</code> before moving to the next one.</p>

<h4>Task 1 — Dynamic 1D array: sentinel input, negative-safe max &amp; <code>realloc</code> tail fill (<code>q1.c</code>)</h4>
<p><strong>Why this task:</strong> Consolidates the entire 1D array foundation from <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-0a-slides-mang-mot-chieu">8.0a (slides 1–24)</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-1-mang-1-chieu">8.1</a>: sentinel-terminated input via <code>int *pn</code> (<code>a[(*pn)++] = x</code>), protecting against empty arrays (<code>n == 0</code>) and all-negative data (<code>best = *a</code>, never <code>0</code>), allocating exact Heap memory with <code>calloc</code>, expanding safely with a temporary pointer on <code>realloc</code>, and filling only the newly appended slice with <code>inputTail(arr + n, extra)</code> using pointer arithmetic.</p>
<p><strong>Exact specification:</strong></p>
<ul>
<li><strong>Input:</strong> Line 1 contains space-separated integers terminated by sentinel <code>0</code> (the sentinel <code>0</code> stops Phase 1 and is <em>not</em> stored; at most <code>100</code> values before <code>0</code>). Line 2 contains an integer <code>extra</code> (<code>&gt;= 0</code>). If <code>extra &gt; 0</code>, Line 3 contains <code>extra</code> additional integers (these <em>may</em> include <code>0</code> or negative numbers).</li>
<li><strong>Output:</strong> Print <code>INITIAL_COUNT: &lt;n&gt;</code>, <code>INITIAL_MAX: &lt;max or NONE&gt;</code>, <code>INITIAL_ARRAY: &lt;elements or (empty)&gt;</code>, <code>INITIAL_REVERSE: &lt;elements or (empty)&gt;</code>, <code>INITIAL_EVEN: &lt;even elements or (none)&gt;</code> (separated by a single space, no trailing space). For Phase 2: if <code>extra &lt;= 0</code>, print <code>RESIZE: SKIPPED</code>; otherwise grow the dynamic array to <code>n + extra</code> via temp-safe <code>realloc</code>, read the tail into <code>arr + n</code>, and print <code>RESIZE: &lt;old&gt; -&gt; &lt;new&gt;</code>, <code>UPDATED_ARRAY: ...</code>, and <code>UPDATED_MAX: &lt;max&gt;</code>. Always <code>free(arr)</code> before exiting.</li>
</ul>
<p><strong>Sample input (<code>tests/q1-1.in</code>) and expected output:</strong></p>
<pre><code class="language-text">3 -5 8 1 -2 7 0
3
12 0 -4</code></pre>
<div class="out">INITIAL_COUNT: 6
INITIAL_MAX: 8
INITIAL_ARRAY: 3 -5 8 1 -2 7
INITIAL_REVERSE: 7 -2 1 8 -5 3
INITIAL_EVEN: 8 -2
RESIZE: 6 -&gt; 9
UPDATED_ARRAY: 3 -5 8 1 -2 7 12 0 -4
UPDATED_MAX: 12</div>
<p><strong>Edge test 2 — all negative values &amp; skipped resize (<code>tests/q1-2.in</code>):</strong></p>
<pre><code class="language-text">-15 -3 -27 -8 -1 0
0</code></pre>
<div class="out">INITIAL_COUNT: 5
INITIAL_MAX: -1
INITIAL_ARRAY: -15 -3 -27 -8 -1
INITIAL_REVERSE: -1 -8 -27 -3 -15
INITIAL_EVEN: -8
RESIZE: SKIPPED</div>
<p><strong>Edge test 3 — immediate sentinel <code>0</code>, then grow <code>0 -&gt; 2</code> (<code>tests/q1-3.in</code>):</strong></p>
<pre><code class="language-text">0
2
-6 9</code></pre>
<div class="out">INITIAL_COUNT: 0
INITIAL_MAX: NONE
INITIAL_ARRAY: (empty)
INITIAL_REVERSE: (empty)
INITIAL_EVEN: (none)
RESIZE: 0 -&gt; 2
UPDATED_ARRAY: -6 9
UPDATED_MAX: 9</div>
<p><strong>Command to test:</strong></p>
<pre><code class="language-bash">bash cham.sh q1</code></pre>
<p><strong>Done when:</strong> <code>bash cham.sh q1</code> prints <code>[DAT]</code> for <code>q1-1</code>, <code>q1-2</code>, and <code>q1-3</code> with 0 warnings, and every access in <code>findMax</code>/<code>printForward</code>/<code>printReverse</code>/<code>printEven</code> uses pointer arithmetic <code>*(a + i)</code> on <code>const int *a</code>.</p>

<h4>Task 2 — Search &amp; sort comparator: Linear, Selection, Flagged Bubble &amp; Binary Search (<code>q2.c</code>)</h4>
<p><strong>Why this task:</strong> Practises <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-0b-slides-tim-kiem-sap-xep-ma-tran">8.0b (slides 25–34)</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-3-tim-sap-xep">8.3</a> by turning textbook algorithms into measurable instruments. Instead of only eyeing the sorted output, you count real comparisons, swaps, passes, and binary probes — seeing firsthand why Selection Sort minimizes swaps while flagged Bubble Sort finishes an already-sorted list in 1 pass.</p>
<p><strong>Exact specification:</strong></p>
<ul>
<li><strong>Input:</strong> Line 1: <code>n</code> (<code>1..100</code>). Line 2: <code>n</code> integer asset tags. Line 3: two integers <code>keyLin</code> (searched on <code>orig</code>) and <code>keyBin</code> (searched on sorted array <code>sel</code>).</li>
<li><strong>Required algorithms:</strong>
  <ul>
    <li><code>firstLinearSearch</code> (forward <code>0..n-1</code>) and <code>lastLinearSearch</code> (backward <code>n-1..0</code>): increment <code>(*cmpCount)++</code> on each comparison; return index or <code>-1</code>.</li>
    <li><code>ascSelectionSort</code>: find <code>minIndex</code> in <code>i..n-1</code>, increment <code>(*cmpCount)++</code> per inner comparison, swap ONLY when <code>minIndex &gt; i</code> and increment <code>(*swapCount)++</code>.</li>
    <li><code>ascBubbleSortOpt</code>: use the exact course slide direction (<code>j = n - 1</code> down to <code>i + 1</code>, swap if <code>a[j] &lt; a[j - 1]</code>) WITH early-exit flag <code>swapped</code>; increment <code>(*passCount)++</code> at the start of each outer pass, <code>(*cmpCount)++</code> per comparison, <code>(*swapCount)++</code> per swap.</li>
    <li><code>binarySearch</code> on sorted <code>sel[]</code>: <code>while (i &lt;= j)</code>, <code>c = i + (j - i) / 2</code>, increment <code>(*probeCount)++</code> per probe, update <code>j = c - 1</code> or <code>i = c + 1</code>, return index or <code>-1</code>.</li>
  </ul>
</li>
<li><strong>Important:</strong> Never mutate <code>orig[]</code>; sort the two copies <code>sel[]</code> and <code>bub[]</code> so <code>BUBBLE_MATCH: YES</code> verifies both sorts agree.</li>
</ul>
<p><strong>Sample input (<code>tests/q2-1.in</code>) and expected output:</strong></p>
<pre><code class="language-text">8
105 102 108 102 101 109 102 104
102 108</code></pre>
<div class="out">ORIGINAL: 105 102 108 102 101 109 102 104
LINEAR_FIRST: idx=1 cmp=2
LINEAR_LAST: idx=6 cmp=2
SORTED: 101 102 102 102 104 105 108 109
BUBBLE_MATCH: YES
SELECTION: cmp=28 swap=5
BUBBLE_OPT: cmp=27 swap=13 passes=6
BINARY_ON_SORTED: idx=6 probes=3</div>
<p><strong>Already-sorted input (<code>tests/q2-2.in</code> — notice <code>passes=1</code> on <code>BUBBLE_OPT</code> vs <code>cmp=15</code> on <code>SELECTION</code>):</strong></p>
<pre><code class="language-text">6
10 20 30 40 50 60
40 35</code></pre>
<div class="out">ORIGINAL: 10 20 30 40 50 60
LINEAR_FIRST: idx=3 cmp=4
LINEAR_LAST: idx=3 cmp=3
SORTED: 10 20 30 40 50 60
BUBBLE_MATCH: YES
SELECTION: cmp=15 swap=0
BUBBLE_OPT: cmp=5 swap=0 passes=1
BINARY_ON_SORTED: idx=-1 probes=3</div>
<p><strong>Command to test:</strong></p>
<pre><code class="language-bash">bash cham.sh q2</code></pre>
<p><strong>Done when:</strong> <code>bash cham.sh q2</code> passes all 3 tests (<code>q2-1</code> duplicates, <code>q2-2</code> already sorted + missing binary key, <code>q2-3</code> reverse sorted showing Selection's 2 swaps vs. Bubble's 10 swaps) with <code>BUBBLE_MATCH: YES</code>.</p>

<h4>Task 3 — Command-driven array CRUD &amp; floating-point filter (<code>q3.c</code>)</h4>
<p><strong>Why this task:</strong> Combines the two capstone array exercises from <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-0b-slides-tim-kiem-sap-xep-ma-tran">8.0b (Case Study slides 35–44 &amp; Exercise 4 slide 45)</a> into one machine-graded voltage calibration queue for LabFlow: capacity-guarded insertion (<code>MAX_SIZE = 8</code>), epsilon comparison for <code>double</code> (<code>fabs(a[i] - x) &lt; EPS</code>), left-shift deletion, the famous adjacent-duplicate trap in <code>removeAll</code>, range filtering, and <strong>order-preserving</strong> ascending/descending views via a temporary copy.</p>
<p><strong>Exact specification:</strong></p>
<ul>
<li><strong>Commands (read until invalid command outside <code>1..8</code> or <code>EOF</code>):</strong>
  <ul>
    <li><code>1 x</code> → <code>addValue(a, &amp;n, x)</code>: print <code>ADDED %.2f (n=%d)</code> or <code>FULL</code> when <code>n == 8</code>.</li>
    <li><code>2 x</code> → <code>searchValue(a, n, x)</code> using <code>fabs(a[i] - x) &lt; 1e-9</code>: print <code>FOUND %.2f at %d</code> or <code>NOT_FOUND %.2f</code>.</li>
    <li><code>3 x</code> → <code>removeFirst(a, &amp;n, x)</code> reusing <code>searchValue</code> + left shift: print <code>REMOVED_FIRST %.2f (n=%d)</code> or <code>NOT_FOUND %.2f</code>.</li>
    <li><code>4 x</code> → <code>removeAll(a, &amp;n, x)</code> (only increment <code>i</code> in the <code>else</code> branch!): print <code>REMOVED_ALL %.2f count=%d (n=%d)</code> or <code>NOT_FOUND %.2f</code>.</li>
    <li><code>5</code> → print <code>STORED: ...</code> (or <code>(empty)</code>).</li>
    <li><code>6</code> / <code>7</code> → copy <code>a</code> into <code>temp[MAX_SIZE]</code>, sort ascending (<code>6</code>) or descending (<code>7</code>), print <code>ASC: ...</code> / <code>DESC: ...</code> — <strong>never alter <code>a[]</code></strong>.</li>
    <li><code>8 lo hi</code> → print <code>RANGE [%.2f, %.2f]: ...</code> (values with <code>a[i] &gt;= lo - EPS &amp;&amp; a[i] &lt;= hi + EPS</code> in stored order, or <code>(none)</code>).</li>
    <li>Any integer outside <code>1..8</code> → print <code>QUIT</code> and stop.</li>
  </ul>
</li>
</ul>
<p><strong>Sample input (<code>tests/q3-1.in</code>) and expected output:</strong></p>
<pre><code class="language-text">1 4.50
1 3.30
1 3.30
1 3.30
1 1.20
1 5.00
5
6
7
5
2 3.30
3 3.30
5
4 3.30
5
8 1.50 5.00
0</code></pre>
<div class="out">ADDED 4.50 (n=1)
ADDED 3.30 (n=2)
ADDED 3.30 (n=3)
ADDED 3.30 (n=4)
ADDED 1.20 (n=5)
ADDED 5.00 (n=6)
STORED: 4.50 3.30 3.30 3.30 1.20 5.00
ASC: 1.20 3.30 3.30 3.30 4.50 5.00
DESC: 5.00 4.50 3.30 3.30 3.30 1.20
STORED: 4.50 3.30 3.30 3.30 1.20 5.00
FOUND 3.30 at 1
REMOVED_FIRST 3.30 (n=5)
STORED: 4.50 3.30 3.30 1.20 5.00
REMOVED_ALL 3.30 count=2 (n=3)
STORED: 4.50 1.20 5.00
RANGE [1.50, 5.00]: 4.50 5.00
QUIT</div>
<p><strong>Command to test:</strong></p>
<pre><code class="language-bash">bash cham.sh q3</code></pre>
<p><strong>Done when:</strong> <code>bash cham.sh q3</code> passes <code>q3-1</code> (consecutive <code>3.30</code> removal + order preserved after <code>6</code>/<code>7</code>), <code>q3-2</code> (hitting <code>FULL</code> at 9th item + quitting on <code>9</code>), and <code>q3-3</code> (empty-array calls + removing last element <code>pos == n - 1</code>).</p>

<h4>Task 4 — 2D Matrix LabFlow power grid (<code>q4.c</code>) + live RAM &amp; padding probe (<code>mem_probe.c</code>)</h4>
<p><strong>Why this task:</strong> Covers <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-0b-slides-tim-kiem-sap-xep-ma-tran">8.0b (slides 46–50)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-2-ma-tran">8.2</a>, and the memory layout guarantees from <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-0c-slides-struct">8.0c (slides 57–64)</a>. Part 4A drills nested loops, explicit column parameter <code>int g[][MAX_C]</code>, aligned <code>%5d</code> printing, negative-safe max coordinates, and rectangular transpose; Part 4B lets you <em>see</em> array decay, row-major strides, dynamic <code>int **</code> rows, and struct alignment padding in real memory.</p>
<p><strong>Part 4A — Exact specification for <code>q4.c</code>:</strong></p>
<ul>
<li><strong>Input:</strong> Line 1: <code>r c</code> (<code>1..20</code>). Next <code>r</code> lines: <code>c</code> integers per line (room wattage / calibration offsets, may be negative).</li>
<li><strong>Output:</strong>
  <ul>
    <li><code>MATRIX &lt;r&gt;x&lt;c&gt;:</code> followed by <code>r</code> lines, each cell printed with <code>%5d</code>.</li>
    <li><code>TOTAL: &lt;sum&gt;</code>, <code>ROW_SUMS: s0 s1 ...</code>, <code>COL_SUMS: c0 c1 ...</code>.</li>
    <li><code>MAX_CELL: &lt;val&gt; at (&lt;row&gt;, &lt;col&gt;)</code> (initialized to <code>g[0][0]</code>; strict <code>&gt;</code> so the first row-major tie wins).</li>
    <li><code>TRANSPOSE &lt;c&gt;x&lt;r&gt;:</code> followed by <code>c</code> lines of <code>r</code> integers with <code>%5d</code> (note: <code>dst[j][i] = src[i][j]</code>).</li>
  </ul>
</li>
</ul>
<p><strong>Sample input (<code>tests/q4-1.in</code>) and expected output:</strong></p>
<pre><code class="language-text">2 3
12 -4 18
7 25 10</code></pre>
<div class="out">MATRIX 2x3:
   12   -4   18
    7   25   10
TOTAL: 68
ROW_SUMS: 26 42
COL_SUMS: 19 21 28
MAX_CELL: 25 at (1, 1)
TRANSPOSE 3x2:
   12    7
   -4   25
   18   10</div>
<p><strong>All-negative tie test (<code>tests/q4-2.in</code>):</strong></p>
<pre><code class="language-text">3 3
-12 -3 -9
-20 -7 -5
-15 -4 -3</code></pre>
<div class="out">MATRIX 3x3:
  -12   -3   -9
  -20   -7   -5
  -15   -4   -3
TOTAL: -78
ROW_SUMS: -24 -32 -22
COL_SUMS: -47 -14 -17
MAX_CELL: -3 at (0, 1)
TRANSPOSE 3x3:
  -12  -20  -15
   -3   -7   -4
   -9   -5   -3</div>
<p><strong>Part 4B — Predict &amp; complete the live memory probe (<code>mem_probe.c</code>):</strong> Before running <code>mem_probe.c</code>, inspect <code>BadLayout { char flagA; double value; char flagB; }</code> vs. <code>GoodLayout { double value; char flagA; char flagB; }</code> in the file and <strong>predict</strong> their <code>sizeof(...)</code> and field offsets on a 64-bit machine. Then complete the two short TODOs inside <code>khoi-dau/mem_probe.c</code> (before editing, the starter intentionally prints <code>ROW_MAJOR_MATCH = NO</code> and <code>DYNAMIC_2D_OK = NO</code>):</p>
<ul>
<li><strong><code>TODO 4B-1</code> (Section <code>[2]</code>):</strong> Replace <code>long formulaOff = -1;</code> with the row-major byte offset formula for <code>m[i][j]</code> in <code>int m[3][5]</code> so all 15 cells match and <code>ROW_MAJOR_MATCH</code> turns <code>YES</code>.</li>
<li><strong><code>TODO 4B-2</code> (Section <code>[3]</code>):</strong> Verify that every row pointer <code>dm[i]</code> is non-<code>NULL</code> and every cell reads back <code>i * 10 + j</code> (<code>cellsOk</code>), so <code>DYNAMIC_2D_OK</code> is computed from real allocation/readback/cleanup checks and turns <code>YES</code>. Note on C11 rules: each row <code>dm[i]</code> comes from a separate <code>calloc</code> call, so subtracting <code>(char *)dm[1] - (char *)dm[0]</code> is <strong>Undefined Behavior</strong> in C11 — instead, section <code>[3]</code> checks only well-defined C11 properties (<code>dm[i] != NULL</code>, readback values, within-row stride <code>(char *)(dm[1] + 1) - (char *)dm[1]</code>, distinct row pointers <code>dm[0] != dm[1]</code>, and row-first <code>free</code>).</li>
</ul>
<p>Compile and run <code>mem_probe.c</code> (on macOS/Linux you can also add <code>-g -fsanitize=address,undefined</code> to confirm zero Heap leaks), then compare Section <code>[4]</code> against your <code>BadLayout</code>/<code>GoodLayout</code> prediction:</p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o mem_probe mem_probe.c &amp;&amp; ./mem_probe</code></pre>
<p><strong>Measured output on the authoring machine after completing <code>TODO 4B-1</code> &amp; <code>TODO 4B-2</code> (macOS arm64, Apple clang 21.0.0 — on 32-bit MinGW, <code>sizeof(int*)</code> and <code>sizeof(dm)</code> will be <code>4</code>):</strong></p>
<div class="out">=== [1] Array decay (main vs function parameter) ===
sizeof(a) in main    = 40 bytes (10 elements)
sizeof(int*) in func = 8 bytes (WRONG count = 2)
DECAY_PROVED         = YES

=== [2] Static 2D matrix row-major layout (int m[3][5]) ===
sizeof(m)=60  row_stride=20 bytes  elem_stride=4 bytes
m[1][3]=5  *(*(m+1)+3)=5  offset(1,3)=32 bytes
ROW_MAJOR_MATCH      = YES

=== [3] Dynamic 2D matrix (int **dm, row+1 calloc) ===
dm[1][3]=13  sizeof(dm)=8 (pointer!)  in_row_stride=4 bytes  rows_distinct=YES
DYNAMIC_2D_OK        = YES

=== [4] Struct padding &amp; field ordering (offsetof) ===
BadLayout  {char, double, char}: sizeof=24  offsets=(0, 8, 16)
GoodLayout {double, char, char}: sizeof=16  offsets=(0, 8, 9)
REORDER_SAVES_BYTES  = YES

=== [5] Struct copy (=) &amp; pass-by-value vs pass-by-pointer ===
After copy=orig; copy.count=99 -&gt; orig=LabA/5  copy=LabA/99
After bumpByValue(orig)        -&gt; orig=LabA/5
After bumpByPointer(&amp;orig)     -&gt; orig=CHANGED/15
STRUCT_SEMANTICS_OK  = YES</div>
<p><strong>Done when:</strong> <code>bash cham.sh q4</code> passes <code>q4-1</code> (<code>2x3 -&gt; 3x2</code>), <code>q4-2</code> (all negatives + tie), and <code>q4-3</code> (<code>1x4 -&gt; 4x1</code>); AND after completing <code>TODO 4B-1</code> &amp; <code>TODO 4B-2</code>, <code>./mem_probe</code> compiles with 0 warnings, prints <code>YES</code> for all five invariants (<code>DECAY_PROVED</code>, <code>ROW_MAJOR_MATCH</code>, <code>DYNAMIC_2D_OK</code>, <code>REORDER_SAVES_BYTES</code>, <code>STRUCT_SEMANTICS_OK</code>), and you have checked your <code>sizeof(BadLayout)</code> vs. <code>sizeof(GoodLayout)</code> prediction.</p>

<h4>Task 5 — Array of nested structs: LabFlow equipment inventory (<code>q5.c</code>)</h4>
<p><strong>Why this task:</strong> Synthesizes <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-0c-slides-struct">8.0c (slides 51–70)</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-4-struct">8.4</a> in a fresh LabFlow domain (distinct from <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-workshop3">Workshop 3</a>): nested struct <code>DueDate</code> inside <code>Equipment</code>, reading spaced lines safely with <code>clearLine()</code> + width-limited <code>%19[^&#92;n]</code>/<code>%39[^&#92;n]</code> (never <code>&amp;</code> before <code>char[]</code>), updating a record via pointer <code>Equipment *eq</code> (<code>-&gt;</code>), sorting an array of structs by swapping entire structs with <code>=</code>, and strict <code>&gt;</code> threshold filtering.</p>
<p><strong>Exact specification:</strong></p>
<ul>
<li><strong>Input:</strong> Line 1: <code>n</code> (<code>1..50</code>). Next, <code>n</code> blocks of 5 lines each: (1) <code>id</code> (<code>int</code>), (2) <code>category</code> (spaced text, max 19 chars), (3) <code>name</code> (spaced text, max 39 chars), (4) <code>day month year</code> (3 <code>int</code>s), (5) <code>value</code> (<code>double</code>). Final line: <code>targetId deltaValue minValue</code>.</li>
<li><strong>Processing &amp; Output:</strong>
  <ol>
    <li>Search <code>targetId</code> with <code>findById</code>. If found, call <code>adjustValue(&amp;items[idx], deltaValue)</code> and print <code>UPDATED: id=&lt;id&gt; new_value=&lt;%.2f&gt;</code>; else print <code>UPDATED: NOT_FOUND</code>.</li>
    <li>Sort <code>items</code> in-place with <code>sortByValueDesc</code>: <code>value</code> <strong>descending</strong>; if tied (<code>fabs(a - b) &lt;= 1e-9</code>), smaller <code>id</code> first. Swap whole <code>Equipment</code> records via <code>Equipment tmp = arr[i];</code>.</li>
    <li>Print <code>SORTED_INVENTORY:</code> then every item via <code>printOne(const Equipment *eq)</code> using exact format <code>"%-5d | %-12s | %-22s | %02d/%02d/%04d | %8.2f&#92;n"</code>.</li>
    <li>Print <code>ABOVE %.2f:</code> then every item with <strong>strictly</strong> <code>arr[i].value &gt; minValue</code> (if none, print <code>(none)</code>), followed by <code>ABOVE_COUNT: &lt;cnt&gt;</code>.</li>
  </ol>
</li>
</ul>
<p><strong>Sample input (<code>tests/q5-1.in</code>) and expected output:</strong></p>
<pre><code class="language-text">4
1001
Test Bench
Rigol DS1054Z Scope
15 11 2026
450.20
1002
Power Unit
Keysight DC Supply
03 09 2026
420.00
1003
Micro Kit
ESP32 Dev Board Pack
28 10 2026
125.60
1004
Logic Tool
Saleae Logic Pro 8
09 12 2026
500.00
1002 120.25 500.00</code></pre>
<div class="out">UPDATED: id=1002 new_value=540.25
SORTED_INVENTORY:
1002  | Power Unit   | Keysight DC Supply     | 03/09/2026 |   540.25
1004  | Logic Tool   | Saleae Logic Pro 8     | 09/12/2026 |   500.00
1001  | Test Bench   | Rigol DS1054Z Scope    | 15/11/2026 |   450.20
1003  | Micro Kit    | ESP32 Dev Board Pack   | 28/10/2026 |   125.60
ABOVE 500.00:
1002  | Power Unit   | Keysight DC Supply     | 03/09/2026 |   540.25
ABOVE_COUNT: 1</div>
<p><strong>Command to test:</strong></p>
<pre><code class="language-bash">bash cham.sh q5</code></pre>
<p><strong>Done when:</strong> <code>bash cham.sh q5</code> passes <code>q5-1</code> (notice <code>1004</code> with exact <code>500.00</code> is excluded by strict <code>&gt; 500.00</code>), <code>q5-2</code> (value tie-breaker by <code>id</code> ascending + <code>NOT_FOUND</code> + empty filter), and <code>q5-3</code> (<code>n = 1</code> edge case).</p>

<h4>Task 6 — Incident rescue: hunt 6 classic Chapter 8 bugs in 2 waves (<code>q6.c</code>)</h4>
<p><strong>Why this task:</strong> On a real team (and in your last 15 minutes of a PE exam), fixing broken C code fast matters more than writing from scratch. Your teammate Minh pushed <code>q6.c</code> (LabFlow Sensor Batch Cleaner &amp; Calibrator), and it fails in <strong>two waves</strong> — echoing the real <strong>cuongthai.com</strong> production incident on 18/08/2026 ("a green build does not mean the program works").</p>
<p><strong>Wave 1 — Compile the broken starter file and read every error/warning:</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q6 q6.c</code></pre>
<p><strong>Real output on the authoring machine (Apple clang 21.0.0 — on Windows GCC/MinGW wording will differ and some warnings may differ; read the code line by line too):</strong></p>
<div class="out">q6.c:11:13: error: expected ';' after top level declarator
   11 | } SensorNode
      |             ^
      |             ;
q6.c:14:7: error: member reference type 'SensorNode *' is a pointer; did you mean to use '-&gt;'?
   14 |     *p.reading += offset;
      |      ~^
      |       -&gt;
q6.c:14:5: error: indirection requires pointer operand ('int' invalid)
   14 |     *p.reading += offset;
      |     ^~~~~~~~~~
q6.c:22:27: warning: sizeof on array function parameter will return size of 'const int *' instead of 'const int[]' [-Wsizeof-array-argument]
   22 |     int len = (int)(sizeof(arr) / sizeof(arr[0]));
      |                           ^
q6.c:21:27: note: declared here
   21 | int sumReadings(const int arr[], int n) {
      |                           ^
q6.c:22:33: warning: 'sizeof (arr)' will return the size of the pointer, not the array itself [-Wsizeof-pointer-div]
   22 |     int len = (int)(sizeof(arr) / sizeof(arr[0]));
      |                     ~~~~~~~~~~~ ^
q6.c:21:27: note: pointer 'arr' declared here
   21 | int sumReadings(const int arr[], int n) {
      |                           ^
q6.c:21:38: warning: unused parameter 'n' [-Wunused-parameter]
   21 | int sumReadings(const int arr[], int n) {
      |                                      ^
q6.c:62:24: error: array type 'char[24]' is not assignable
   62 |         nodes[0].label = "CALIBRATED";
      |         ~~~~~~~~~~~~~~ ^
q6.c:64:24: error: array type 'char[24]' is not assignable
   64 |         nodes[0].label = "CHECK";
      |         ~~~~~~~~~~~~~~ ^
3 warnings and 5 errors generated.</div>
<p>Look closely at Wave 1: you have <strong>4 compile-time bugs</strong> (1 missing <code>;</code> after a <code>struct</code>, 1 operator-precedence error <code>*p.reading</code>, 1 array-decay <code>sizeof(arr)/sizeof(arr[0])</code> trap inside <code>sumReadings</code>, and 1 illegal <code>char[] = "..."</code> string assignment). Fix ONLY those 4 bugs first so <code>q6.c</code> compiles with <strong>0 errors and 0 warnings</strong>.</p>
<p><strong>Wave 2 — Run the grader after your build turns green:</strong></p>
<pre><code class="language-bash">bash cham.sh q6</code></pre>
<p><strong>Real output after fixing Wave 1 (0 warnings, yet 0/3 tests pass!):</strong> Note when reading <code>diff -u</code>: the two header lines <code>--- .q6-1.ans.tmp ...</code> and <code>+++ .q6-1.out.tmp ...</code> display your machine's local timestamp (your date/time will differ from <code>2026-12-07 04:31:16</code> — that is normal); compare only the <code>-</code> (expected) and <code>+</code> (actual) lines below them.</p>
<div class="out">=== q6 (q6.c) ===
  [SAI]  q6-1
         --- .q6-1.ans.tmp	2026-12-07 04:31:16
         +++ .q6-1.out.tmp	2026-12-07 04:31:16
         @@ -1,6 +1,6 @@
          NODES:
         -101 CALIBRATED 55
         -102 NODE_B 30
         -103 NODE_C 25
         -READING_SUM: 110
         -CLEAN_CODES (3): 10 20 30
         +101 CALIBRATED 50
         +102 NODE_B 25
         +103 NODE_C 20
         +READING_SUM: 95
         +CLEAN_CODES (4): 10 99 20 30
  [SAI]  q6-2
         --- .q6-2.ans.tmp	2026-12-07 04:31:16
         +++ .q6-2.out.tmp	2026-12-07 04:31:16
         @@ -1,7 +1,7 @@
          NODES:
         -201 CHECK -22
         -202 SUB_1 10
         -203 SUB_2 6
         -204 SUB_3 13
         -READING_SUM: 7
         -CLEAN_CODES (0): (empty)
         +201 CHECK -20
         +202 SUB_1 12
         +203 SUB_2 8
         +204 SUB_3 15
         +READING_SUM: 15
         +CLEAN_CODES (2): 7 7
  [SAI]  q6-3
         --- .q6-3.ans.tmp	2026-12-07 04:31:16
         +++ .q6-3.out.tmp	2026-12-07 04:31:16
         @@ -1,5 +1,5 @@
          NODES:
         -301 CALIBRATED 10
         -302 BETA 15
         -READING_SUM: 25
         +301 CALIBRATED 0
         +302 BETA 5
         +READING_SUM: 5
          CLEAN_CODES (4): 1 2 3 4
----------------------------------------
KET QUA: 0/3 test DAT</div>
<p>Read the <code>diff -u</code> clues like a detective: (a) why did <code>101 CALIBRATED 50</code>, <code>102 NODE_B 25</code>, and <code>103 NODE_C 20</code> miss <code>calDelta = 5</code> even though <code>applyCalibration</code> ran? (b) why did <code>purgeCode</code> leave a leftover <code>99</code> in <code>q6-1</code> and two leftover <code>7</code>s in <code>q6-2</code>? Diagnose and fix both silent runtime bugs (Bug 5 &amp; Bug 6), then re-run <code>bash cham.sh q6</code>.</p>
<p><strong>Expected output for <code>tests/q6-1.in</code> after fixing all 6 bugs:</strong></p>
<pre><code class="language-text">3
101 NODE_A 40
102 NODE_B 25
103 NODE_C 20
10 5
7
10 99 99 20 99 30 99
99</code></pre>
<div class="out">NODES:
101 CALIBRATED 55
102 NODE_B 30
103 NODE_C 25
READING_SUM: 110
CLEAN_CODES (3): 10 20 30</div>
<p><strong>Final verification for the whole lab:</strong></p>
<pre><code class="language-bash">bash cham.sh
SANITIZE=1 bash cham.sh</code></pre>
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
<p><strong>Done when:</strong> <code>q6.c</code> compiles with 0 warnings, <code>bash cham.sh</code> prints <code>KET QUA: 18/18 test DAT</code>, and on macOS/Linux <code>SANITIZE=1 bash cham.sh</code> also prints <code>KET QUA: 18/18 test DAT</code> with zero sanitizer findings.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — Treating <code>sizeof(a) / sizeof(a[0])</code> as valid inside a function.</strong> As soon as an array enters a function parameter (<code>int a[]</code>), it decays into a pointer (<code>int *a</code>). On 64-bit machines, <code>sizeof(a) / sizeof(a[0])</code> silently evaluates to <code>8 / 4 = 2</code>, so your loop processes only the first 2 elements of a 100-element array without crashing! Fix: always pass <code>int n</code> alongside the array, and compile with <code>-Wall -Wextra</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Incrementing <code>i++</code> after shifting elements left in <code>removeAll</code>.</strong> When you delete <code>a[i]</code> by shifting <code>a[i+1..n-1]</code> left, a brand-new element drops into slot <code>i</code>. If your <code>for</code> header still runs <code>i++</code>, you step right over that new element — silently missing the second value in any adjacent pair like <code>99 99</code>. Fix: leave the third clause of <code>for (int i = 0; i &lt; *pn; )</code> empty and put <code>i++</code> strictly inside the <code>else</code> branch.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Security angle: buffer overflow from unguarded indices or unbounded <code>scanf</code>.</strong> Writing <code>a[n]</code> (<code>for (i = 0; i &lt;= n; i++)</code>) or reading into <code>char name[40]</code> with raw <code>scanf("%[^&#92;n]", name)</code> without a width limit lets input spill past the array onto adjacent stack variables or return addresses — the exact root cause of classic stack/heap buffer overflow attacks in C firmware and servers. Fix: always enforce <code>i &lt; n</code>, guard <code>*pn &lt; MAX_SIZE</code>, put width limits like <code>%39[^&#92;n]</code> (size minus 1 for <code>'&#92;0'</code>), and test with <code>-fsanitize=address,undefined</code>.</p></div>

<ul>
<li><strong>Initializing <code>max = 0</code> instead of <code>a[0]</code>:</strong> Symptom: on all-negative data (<code>q1-2</code>, <code>q4-2</code>), your program prints <code>0</code> — a number not even in the array. Cause: <code>0</code> beats every negative value. Fix: guard <code>n == 0</code> first, then seed <code>best = a[0]</code> (or <code>g[0][0]</code>).</li>
<li><strong>Writing <code>*pn++</code> instead of <code>(*pn)++</code>:</strong> Symptom: array count stays <code>0</code> or program crashes/corrupts stack. Cause: postfix <code>++</code> has higher precedence than unary <code>*</code>, so <code>*pn++</code> advances the <em>pointer</em> instead of incrementing the integer it points to. Fix: always wrap <code>(*pn)++</code> in parentheses.</li>
<li><strong>Forgetting <code>&amp;</code> or adding extra <code>&amp;</code> on struct fields in <code>scanf</code>:</strong> Symptom: crash on <code>id</code>/<code>value</code> or compiler warning <code>char (*)[20]</code> on strings. Cause: scalar fields (<code>&amp;arr[i].id</code>, <code>&amp;arr[i].value</code>) need <code>&amp;</code>, while <code>char[]</code> fields (<code>arr[i].category</code>) already decay to <code>char *</code>. Fix: use <code>&amp;</code> on numbers, NO <code>&amp;</code> on <code>char[]</code>.</li>
<li><strong>Comparing structs with <code>==</code> or <code>memcmp</code>:</strong> Symptom: <code>a == b</code> fails to compile; <code>memcmp(&amp;a, &amp;b, sizeof(a))</code> says two identical structs differ! Cause: compiler inserts uninitialized padding bytes between/after fields. Fix: compare field-by-field (and use <code>strcmp</code> for <code>char[]</code>, <code>fabs</code> for <code>double</code>).</li>
<li><strong>Using <code>a = realloc(a, ...)</code> directly without a temp pointer:</strong> Symptom: memory leak if allocation fails. Cause: when <code>realloc</code> fails it returns <code>NULL</code> while leaving the old block allocated — overwriting <code>a</code> destroys your only pointer to <code>free</code> it. Fix: always assign to <code>tmp</code> first.</li>
</ul>

<h3>💡 Hints</h3>
<p>Try solving each task on your own first. Open Hint 1 for direction, Hint 2 for structure, and Hint 3 only when stuck on a stubborn detail.</p>

<details><summary>Hint 1 — Direction and design checklist (q1–q6)</summary>
<ul>
<li><strong>q1:</strong> Keep Phase 1 simple with <code>initBuf[MAX_INIT]</code> and <code>inputUntilZero(initBuf, &amp;n)</code>. Only allocate Heap memory with <code>calloc</code> if <code>n &gt; 0</code>; remember that in standard C, <code>realloc(NULL, size)</code> behaves identically to <code>malloc(size)</code>, which makes growing from <code>0 -&gt; 2</code> (<code>q1-3</code>) work automatically!</li>
<li><strong>q2:</strong> Make two untouched copies <code>sel[]</code> and <code>bub[]</code> of <code>orig[]</code> right after reading input. Double-check Bubble Sort's loop direction: the FPTU slide bubbles the <em>smallest</em> element leftward using <code>for (int j = n - 1; j &gt; i; j--)</code>.</li>
<li><strong>q3:</strong> Reuse <code>searchValue</code> inside <code>removeFirst</code>. For commands <code>6</code> and <code>7</code>, declare a local <code>double temp[MAX_SIZE]</code> inside <code>printSorted</code>, copy <code>n</code> items, sort <code>temp</code>, and print <code>temp</code>.</li>
<li><strong>q4 &amp; <code>mem_probe.c</code>:</strong> Notice <code>transposeMatrix</code> writes <code>dst[j][i] = src[i][j]</code> and then <code>main</code> calls <code>printMatrix(trans, c, r)</code> with swapped dimensions <code>c, r</code>. In <code>mem_probe.c</code>, row-major flattens <code>i</code> full rows of 5 ints plus <code>j</code> elements, multiplied by <code>sizeof(int)</code>; for <code>TODO 4B-2</code>, start with <code>cellsOk = 1;</code> and set it to <code>0</code> if any <code>dm[i] == NULL</code> or <code>dm[i][j] != i * 10 + j</code>.</li>
<li><strong>q5:</strong> After <code>scanf("%d", &amp;n)</code> and after every numeric field preceding a <code>%[^&#92;n]</code> line, call <code>clearLine()</code> so the leftover <code>'&#92;n'</code> does not cause <code>%[^&#92;n]</code> to fail immediately.</li>
<li><strong>q6:</strong> Fix Wave 1's 4 compile errors/warnings first until <code>gcc -std=c11 -Wall -Wextra -o q6 q6.c</code> prints nothing at all. Only then run <code>bash cham.sh q6</code> and read the <code>diff -u</code> lines to spot the 2 remaining logic bugs.</li>
</ul>
</details>

<details><summary>Hint 2 — Key function signatures and critical lines</summary>
<ul>
<li><strong>q1 (<code>realloc</code> &amp; tail input):</strong> <code>int *tmp = (int *)realloc(arr, (size_t)newSize * sizeof(int)); if (tmp == NULL) { free(arr); return 1; } arr = tmp; inputTail(arr + n, extra);</code></li>
<li><strong>q2 (<code>ascBubbleSortOpt</code>):</strong> Set <code>int swapped = 0; (*passCount)++;</code> at the top of each outer iteration <code>i = 0..n-2</code>; inside the inner loop <code>j = n - 1</code> down to <code>i + 1</code>, increment <code>(*cmpCount)++</code> before <code>if (a[j] &lt; a[j - 1])</code>; after the inner loop, <code>if (!swapped) break;</code>.</li>
<li><strong>q3 (<code>removeAll</code>):</strong> <code>for (int i = 0; i &lt; *pn; ) { if (fabs(a[i] - x) &lt; EPS) { /* shift left &amp; (*pn)-- &amp; count++ */ } else { i++; } }</code>.</li>
<li><strong>q5 (tie-breaker in <code>sortByValueDesc</code>):</strong> Element <code>j</code> beats <code>best</code> if <code>arr[j].value &gt; arr[best].value + EPS</code> OR <code>(fabs(arr[j].value - arr[best].value) &lt;= EPS &amp;&amp; arr[j].id &lt; arr[best].id)</code>.</li>
<li><strong>q6 (Wave 2 bugs):</strong> Look at <code>applyCalibration(SensorNode s, int delta)</code> — it receives a <em>copy</em>, not a pointer! And look at <code>for (int i = 0; i &lt; *pn; i++)</code> in <code>purgeCode</code> — it advances <code>i</code> even when a deletion shifted the next element into index <code>i</code>!</li>
</ul>
</details>

<details><summary>Hint 3 — Exact fixes for the trickiest edge cases</summary>
<ul>
<li><strong>q1 trailing spaces &amp; <code>q1-3</code>:</strong> Never print a space after the last element — print <code>if (i &gt; 0) printf(" ");</code> before each element (and for <code>printReverse</code>, <code>if (i &lt; n - 1) printf(" ");</code>; for <code>printEven</code>, track <code>int printed = 0;</code> and print space when <code>printed &gt; 0</code>).</li>
<li><strong>q2 <code>binarySearch</code>:</strong> <code>int i = 0, j = n - 1; while (i &lt;= j) { int c = i + (j - i) / 2; (*probeCount)++; if (x == a[c]) return c; if (x &lt; a[c]) j = c - 1; else i = c + 1; } return -1;</code>.</li>
<li><strong>q5 <code>inputEquipment</code>:</strong> Initialize <code>arr[i].category[0] = '&#92;0';</code> before <code>scanf("%19[^&#92;n]", arr[i].category); clearLine();</code> and same for <code>name</code> (<code>%39[^&#92;n]</code>). Call <code>clearLine()</code> after <code>id</code> and after <code>value</code> (note: <code>scanf("%d %d %d", ...)</code> leaves whitespace before <code>%lf</code>, and <code>%lf</code> skips leading whitespace automatically, then <code>clearLine()</code> clears the newline after <code>value</code>).</li>
<li><strong>q6 all 6 fixes:</strong> (1) Add <code>;</code> after <code>} SensorNode;</code>; (2) Replace <code>*p.reading += offset;</code> with <code>p-&gt;reading += offset;</code>; (3) Replace <code>sizeof(arr)/sizeof(arr[0])</code> with parameter <code>n</code>; (4) Use <code>strcpy(nodes[0].label, "CALIBRATED")</code> / <code>"CHECK"</code>; (5) Change <code>applyCalibration(SensorNode *s, int delta)</code> with <code>s-&gt;reading += delta;</code> and pass <code>&amp;nodes[i]</code>; (6) Remove <code>i++</code> from <code>purgeCode</code>'s <code>for</code> header and put <code>else { i++; }</code>.</li>
</ul>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<p>Grade your own submission strictly — just like a PE machine grader, zero partial credit for code that fails to compile.</p>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 (<code>q1.c</code>): sentinel input, negative/empty guards, <code>calloc</code>/<code>realloc</code> + pointer arithmetic</td><td>1.5</td><td><code>bash cham.sh q1</code> passes 3/3 tests, 0 warnings, temp-safe <code>realloc</code> &amp; <code>free</code></td></tr>
<tr><td>Task 2 (<code>q2.c</code>): Linear first/last, Selection vs. Flagged Bubble, Binary Search</td><td>1.5</td><td><code>bash cham.sh q2</code> passes 3/3 tests, <code>BUBBLE_MATCH: YES</code>, exact cmp/swap/pass/probe counts</td></tr>
<tr><td>Task 3 (<code>q3.c</code>): CRUD queue, <code>fabs</code> search, adjacent-safe <code>removeAll</code>, order-preserving sort</td><td>1.5</td><td><code>bash cham.sh q3</code> passes 3/3 tests, <code>STORED</code> unchanged after commands <code>6</code> and <code>7</code></td></tr>
<tr><td>Task 4 (<code>q4.c</code> + <code>mem_probe.c</code>): 2D matrix ops, transpose, row-major &amp; dynamic 2D checks</td><td>1.5</td><td><code>bash cham.sh q4</code> passes 3/3 tests AND after completing <code>TODO 4B-1</code>/<code>4B-2</code>, <code>./mem_probe</code> prints 5/5 <code>= YES</code> (plus verify your <code>sizeof(BadLayout)</code> prediction)</td></tr>
<tr><td>Task 5 (<code>q5.c</code>): Nested struct <code>Equipment</code>, spaced input, <code>-&gt;</code> update, struct sort &amp; strict <code>&gt;</code> filter</td><td>2</td><td><code>bash cham.sh q5</code> passes 3/3 tests with exact column alignment and tie-breaker</td></tr>
<tr><td>Task 6 (<code>q6.c</code>): All 6 bugs fixed across Wave 1 &amp; Wave 2 + clean C11 / ASan</td><td>2</td><td><code>bash cham.sh</code> prints <code>18/18 test DAT</code>, 0 warnings under <code>-std=c11 -Wall -Wextra</code> (and <code>SANITIZE=1</code> clean on macOS/Linux)</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>Pass threshold: &gt;= 8.0 points and 0 compile warnings</td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>All six reference files (<code>q1.c</code>–<code>q6.c</code>) plus completed <code>mem_probe.c</code> live in <code>chay/prf192-lab-8/giai/</code> and were compiled with <code>-std=c11 -Wall -Wextra -lm</code> (0 warnings) and tested under both standard mode and <code>SANITIZE=1</code> (<code>-g -fsanitize=address,undefined</code>) on the authoring machine (macOS arm64, Apple clang 21.0.0).</p>

<p><strong>1. Reference <code>q1.c</code> — Why it works:</strong> Uses <code>initBuf</code> to discover <code>n</code> safely, guards <code>n == 0</code> before ever calling <code>findMax</code>, initializes <code>best = *a</code> for negative inputs, copies into exact-sized Heap memory with <code>calloc</code>, grows safely through <code>tmp = realloc(...)</code> (which also handles <code>arr == NULL</code> when <code>n == 0</code>), and reads only the newly added tail via <code>inputTail(arr + n, extra)</code>.</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

#define MAX_INIT 100

void inputUntilZero(int *a, int *pn);
void inputTail(int *a, int count);
int findMax(const int *a, int n);
void printForward(const int *a, int n);
void printReverse(const int *a, int n);
void printEven(const int *a, int n);

int main(void) {
    int initBuf[MAX_INIT];
    int n = 0;

    inputUntilZero(initBuf, &amp;n);

    printf("INITIAL_COUNT: %d&#92;n", n);
    if (n == 0) {
        printf("INITIAL_MAX: NONE&#92;n");
    } else {
        printf("INITIAL_MAX: %d&#92;n", findMax(initBuf, n));
    }
    printf("INITIAL_ARRAY: ");
    printForward(initBuf, n);
    printf("&#92;n");
    printf("INITIAL_REVERSE: ");
    printReverse(initBuf, n);
    printf("&#92;n");
    printf("INITIAL_EVEN: ");
    printEven(initBuf, n);
    printf("&#92;n");

    int *arr = NULL;
    if (n &gt; 0) {
        arr = (int *)calloc((size_t)n, sizeof(int));
        if (arr == NULL) {
            return 1;
        }
        for (int i = 0; i &lt; n; i++) {
            *(arr + i) = *(initBuf + i);
        }
    }

    int extra = 0;
    if (scanf("%d", &amp;extra) != 1 || extra &lt;= 0) {
        printf("RESIZE: SKIPPED&#92;n");
        free(arr);
        arr = NULL;
        return 0;
    }

    int newSize = n + extra;
    int *tmp = (int *)realloc(arr, (size_t)newSize * sizeof(int));
    if (tmp == NULL) {
        free(arr);
        arr = NULL;
        return 1;
    }
    arr = tmp;

    inputTail(arr + n, extra);
    printf("RESIZE: %d -&gt; %d&#92;n", n, newSize);
    n = newSize;

    printf("UPDATED_ARRAY: ");
    printForward(arr, n);
    printf("&#92;n");
    printf("UPDATED_MAX: %d&#92;n", findMax(arr, n));

    free(arr);
    arr = NULL;
    return 0;
}

void inputUntilZero(int *a, int *pn) {
    *pn = 0;
    int x = 0;
    do {
        if (scanf("%d", &amp;x) != 1) {
            break;
        }
        if (x != 0) {
            a[(*pn)++] = x;
        }
    } while (x != 0 &amp;&amp; *pn &lt; MAX_INIT);
}

void inputTail(int *a, int count) {
    for (int i = 0; i &lt; count; i++) {
        if (scanf("%d", a + i) != 1) {
            break;
        }
    }
}

int findMax(const int *a, int n) {
    int best = *a;
    for (int i = 1; i &lt; n; i++) {
        if (*(a + i) &gt; best) {
            best = *(a + i);
        }
    }
    return best;
}

void printForward(const int *a, int n) {
    if (n == 0) {
        printf("(empty)");
        return;
    }
    for (int i = 0; i &lt; n; i++) {
        if (i &gt; 0) {
            printf(" ");
        }
        printf("%d", *(a + i));
    }
}

void printReverse(const int *a, int n) {
    if (n == 0) {
        printf("(empty)");
        return;
    }
    for (int i = n - 1; i &gt;= 0; i--) {
        if (i &lt; n - 1) {
            printf(" ");
        }
        printf("%d", *(a + i));
    }
}

void printEven(const int *a, int n) {
    int printed = 0;
    for (int i = 0; i &lt; n; i++) {
        if (*(a + i) % 2 == 0) {
            if (printed &gt; 0) {
                printf(" ");
            }
            printf("%d", *(a + i));
            printed++;
        }
    }
    if (printed == 0) {
        printf("(none)");
    }
}</code></pre>

<p><strong>2. Reference <code>q2.c</code> — Why it works:</strong> Copies <code>orig</code> into <code>sel</code> and <code>bub</code> so the original array stays intact; implements Selection Sort with <code>if (minIndex &gt; i)</code> to avoid useless self-swaps; implements Bubble Sort in the exact course-slide direction (<code>j = n - 1</code> down to <code>i + 1</code>) with early exit via <code>swapped</code>; and uses overflow-safe <code>i + (j - i) / 2</code> in <code>binarySearch</code>.</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;

#define MAX_N 100

int firstLinearSearch(int x, const int a[], int n, int *cmpCount);
int lastLinearSearch(int x, const int a[], int n, int *cmpCount);
void ascSelectionSort(int *a, int n, int *cmpCount, int *swapCount);
void ascBubbleSortOpt(int *a, int n, int *cmpCount, int *swapCount, int *passCount);
int binarySearch(int x, const int a[], int n, int *probeCount);
void printArray(const int a[], int n);

int main(void) {
    int n = 0;
    int orig[MAX_N];
    int sel[MAX_N];
    int bub[MAX_N];
    int keyLin = 0, keyBin = 0;

    if (scanf("%d", &amp;n) != 1 || n &lt; 1 || n &gt; MAX_N) {
        return 1;
    }
    for (int i = 0; i &lt; n; i++) {
        if (scanf("%d", &amp;orig[i]) != 1) {
            return 1;
        }
        sel[i] = orig[i];
        bub[i] = orig[i];
    }
    if (scanf("%d %d", &amp;keyLin, &amp;keyBin) != 2) {
        return 1;
    }

    int firstCmp = 0, lastCmp = 0;
    int firstIdx = firstLinearSearch(keyLin, orig, n, &amp;firstCmp);
    int lastIdx = lastLinearSearch(keyLin, orig, n, &amp;lastCmp);

    int selCmp = 0, selSwap = 0;
    ascSelectionSort(sel, n, &amp;selCmp, &amp;selSwap);

    int bubCmp = 0, bubSwap = 0, bubPass = 0;
    ascBubbleSortOpt(bub, n, &amp;bubCmp, &amp;bubSwap, &amp;bubPass);

    int match = 1;
    for (int i = 0; i &lt; n; i++) {
        if (sel[i] != bub[i]) {
            match = 0;
            break;
        }
    }

    int probes = 0;
    int binIdx = binarySearch(keyBin, sel, n, &amp;probes);

    printf("ORIGINAL: ");
    printArray(orig, n);
    printf("&#92;n");
    printf("LINEAR_FIRST: idx=%d cmp=%d&#92;n", firstIdx, firstCmp);
    printf("LINEAR_LAST: idx=%d cmp=%d&#92;n", lastIdx, lastCmp);
    printf("SORTED: ");
    printArray(sel, n);
    printf("&#92;n");
    printf("BUBBLE_MATCH: %s&#92;n", match ? "YES" : "NO");
    printf("SELECTION: cmp=%d swap=%d&#92;n", selCmp, selSwap);
    printf("BUBBLE_OPT: cmp=%d swap=%d passes=%d&#92;n", bubCmp, bubSwap, bubPass);
    printf("BINARY_ON_SORTED: idx=%d probes=%d&#92;n", binIdx, probes);

    return 0;
}

int firstLinearSearch(int x, const int a[], int n, int *cmpCount) {
    *cmpCount = 0;
    for (int i = 0; i &lt; n; i++) {
        (*cmpCount)++;
        if (a[i] == x) {
            return i;
        }
    }
    return -1;
}

int lastLinearSearch(int x, const int a[], int n, int *cmpCount) {
    *cmpCount = 0;
    for (int i = n - 1; i &gt;= 0; i--) {
        (*cmpCount)++;
        if (a[i] == x) {
            return i;
        }
    }
    return -1;
}

void ascSelectionSort(int *a, int n, int *cmpCount, int *swapCount) {
    *cmpCount = 0;
    *swapCount = 0;
    for (int i = 0; i &lt; n - 1; i++) {
        int minIndex = i;
        for (int j = i + 1; j &lt; n; j++) {
            (*cmpCount)++;
            if (a[minIndex] &gt; a[j]) {
                minIndex = j;
            }
        }
        if (minIndex &gt; i) {
            int t = a[minIndex];
            a[minIndex] = a[i];
            a[i] = t;
            (*swapCount)++;
        }
    }
}

void ascBubbleSortOpt(int *a, int n, int *cmpCount, int *swapCount, int *passCount) {
    *cmpCount = 0;
    *swapCount = 0;
    *passCount = 0;
    for (int i = 0; i &lt; n - 1; i++) {
        int swapped = 0;
        (*passCount)++;
        for (int j = n - 1; j &gt; i; j--) {
            (*cmpCount)++;
            if (a[j] &lt; a[j - 1]) {
                int t = a[j];
                a[j] = a[j - 1];
                a[j - 1] = t;
                (*swapCount)++;
                swapped = 1;
            }
        }
        if (!swapped) {
            break;
        }
    }
}

int binarySearch(int x, const int a[], int n, int *probeCount) {
    *probeCount = 0;
    int i = 0, j = n - 1;
    while (i &lt;= j) {
        int c = i + (j - i) / 2;
        (*probeCount)++;
        if (x == a[c]) {
            return c;
        }
        if (x &lt; a[c]) {
            j = c - 1;
        } else {
            i = c + 1;
        }
    }
    return -1;
}

void printArray(const int a[], int n) {
    for (int i = 0; i &lt; n; i++) {
        if (i &gt; 0) {
            printf(" ");
        }
        printf("%d", a[i]);
    }
}</code></pre>

<p><strong>3. Reference <code>q3.c</code> — Why it works:</strong> Guards <code>*pn &gt;= MAX_SIZE</code> on insert; replaces fragile <code>==</code> on <code>double</code> with <code>fabs(a[i] - x) &lt; EPS</code>; keeps <code>i</code> stationary whenever <code>removeAll</code> deletes an element so adjacent duplicates are never skipped; and clones into <code>double temp[MAX_SIZE]</code> in <code>printSorted</code> to preserve original positions.</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;math.h&gt;

#define MAX_SIZE 8
#define EPS 1e-9

int addValue(double a[], int *pn, double x);
int searchValue(const double a[], int n, double x);
int removeFirst(double a[], int *pn, double x);
int removeAll(double a[], int *pn, double x);
void printArray(const double a[], int n);
void printSorted(const double a[], int n, int desc);
void printInRange(const double a[], int n, double lo, double hi);

int main(void) {
    double a[MAX_SIZE];
    int n = 0;
    int choice = 0;

    while (scanf("%d", &amp;choice) == 1) {
        if (choice &lt; 1 || choice &gt; 8) {
            printf("QUIT&#92;n");
            break;
        }
        switch (choice) {
            case 1: {
                double x = 0.0;
                if (scanf("%lf", &amp;x) != 1) {
                    return 0;
                }
                if (addValue(a, &amp;n, x)) {
                    printf("ADDED %.2f (n=%d)&#92;n", x, n);
                } else {
                    printf("FULL&#92;n");
                }
                break;
            }
            case 2: {
                double x = 0.0;
                if (scanf("%lf", &amp;x) != 1) {
                    return 0;
                }
                int pos = searchValue(a, n, x);
                if (pos &gt;= 0) {
                    printf("FOUND %.2f at %d&#92;n", x, pos);
                } else {
                    printf("NOT_FOUND %.2f&#92;n", x);
                }
                break;
            }
            case 3: {
                double x = 0.0;
                if (scanf("%lf", &amp;x) != 1) {
                    return 0;
                }
                if (removeFirst(a, &amp;n, x)) {
                    printf("REMOVED_FIRST %.2f (n=%d)&#92;n", x, n);
                } else {
                    printf("NOT_FOUND %.2f&#92;n", x);
                }
                break;
            }
            case 4: {
                double x = 0.0;
                if (scanf("%lf", &amp;x) != 1) {
                    return 0;
                }
                int cnt = removeAll(a, &amp;n, x);
                if (cnt &gt; 0) {
                    printf("REMOVED_ALL %.2f count=%d (n=%d)&#92;n", x, cnt, n);
                } else {
                    printf("NOT_FOUND %.2f&#92;n", x);
                }
                break;
            }
            case 5:
                printf("STORED: ");
                printArray(a, n);
                printf("&#92;n");
                break;
            case 6:
                printf("ASC: ");
                printSorted(a, n, 0);
                printf("&#92;n");
                break;
            case 7:
                printf("DESC: ");
                printSorted(a, n, 1);
                printf("&#92;n");
                break;
            case 8: {
                double lo = 0.0, hi = 0.0;
                if (scanf("%lf %lf", &amp;lo, &amp;hi) != 2) {
                    return 0;
                }
                printf("RANGE [%.2f, %.2f]: ", lo, hi);
                printInRange(a, n, lo, hi);
                printf("&#92;n");
                break;
            }
            default:
                break;
        }
    }

    return 0;
}

int addValue(double a[], int *pn, double x) {
    if (*pn &gt;= MAX_SIZE) {
        return 0;
    }
    a[*pn] = x;
    (*pn)++;
    return 1;
}

int searchValue(const double a[], int n, double x) {
    for (int i = 0; i &lt; n; i++) {
        if (fabs(a[i] - x) &lt; EPS) {
            return i;
        }
    }
    return -1;
}

int removeFirst(double a[], int *pn, double x) {
    int pos = searchValue(a, *pn, x);
    if (pos == -1) {
        return 0;
    }
    for (int i = pos; i &lt; *pn - 1; i++) {
        a[i] = a[i + 1];
    }
    (*pn)--;
    return 1;
}

int removeAll(double a[], int *pn, double x) {
    int count = 0;
    for (int i = 0; i &lt; *pn; ) {
        if (fabs(a[i] - x) &lt; EPS) {
            for (int j = i; j &lt; *pn - 1; j++) {
                a[j] = a[j + 1];
            }
            (*pn)--;
            count++;
        } else {
            i++;
        }
    }
    return count;
}

void printArray(const double a[], int n) {
    if (n == 0) {
        printf("(empty)");
        return;
    }
    for (int i = 0; i &lt; n; i++) {
        if (i &gt; 0) {
            printf(" ");
        }
        printf("%.2f", a[i]);
    }
}

void printSorted(const double a[], int n, int desc) {
    if (n == 0) {
        printf("(empty)");
        return;
    }
    double temp[MAX_SIZE];
    for (int i = 0; i &lt; n; i++) {
        temp[i] = a[i];
    }
    for (int i = 0; i &lt; n - 1; i++) {
        int best = i;
        for (int j = i + 1; j &lt; n; j++) {
            if ((!desc &amp;&amp; temp[j] &lt; temp[best]) || (desc &amp;&amp; temp[j] &gt; temp[best])) {
                best = j;
            }
        }
        if (best != i) {
            double t = temp[i];
            temp[i] = temp[best];
            temp[best] = t;
        }
    }
    printArray(temp, n);
}

void printInRange(const double a[], int n, double lo, double hi) {
    int count = 0;
    for (int i = 0; i &lt; n; i++) {
        if (a[i] &gt;= lo - EPS &amp;&amp; a[i] &lt;= hi + EPS) {
            if (count &gt; 0) {
                printf(" ");
            }
            printf("%.2f", a[i]);
            count++;
        }
    }
    if (count == 0) {
        printf("(none)");
    }
}</code></pre>

<p><strong>4. Reference <code>q4.c</code> — Why it works:</strong> Passes the compile-time column bound <code>MAX_C</code> cleanly in every prototype (avoiding stack-overflow risks of unchecked VLAs), initializes <code>findMaxCell</code> to <code>g[0][0]</code> with strict <code>&gt;</code> for deterministic row-major ties, and maps <code>dst[j][i] = src[i][j]</code> for rectangular transposes.</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;

#define MAX_R 20
#define MAX_C 20

void inputMatrix(int g[][MAX_C], int r, int c);
void printMatrix(const int g[][MAX_C], int r, int c);
int sumMatrix(const int g[][MAX_C], int r, int c);
void computeRowSums(const int g[][MAX_C], int r, int c, int outSums[]);
void computeColSums(const int g[][MAX_C], int r, int c, int outSums[]);
int findMaxCell(const int g[][MAX_C], int r, int c, int *outRow, int *outCol);
void transposeMatrix(const int src[][MAX_C], int dst[][MAX_C], int r, int c);

int main(void) {
    int r = 0, c = 0;
    int grid[MAX_R][MAX_C];
    int trans[MAX_C][MAX_R];
    int rowSums[MAX_R];
    int colSums[MAX_C];

    if (scanf("%d %d", &amp;r, &amp;c) != 2 || r &lt; 1 || r &gt; MAX_R || c &lt; 1 || c &gt; MAX_C) {
        return 1;
    }

    inputMatrix(grid, r, c);

    printf("MATRIX %dx%d:&#92;n", r, c);
    printMatrix(grid, r, c);

    printf("TOTAL: %d&#92;n", sumMatrix(grid, r, c));

    computeRowSums(grid, r, c, rowSums);
    printf("ROW_SUMS:");
    for (int i = 0; i &lt; r; i++) {
        printf(" %d", rowSums[i]);
    }
    printf("&#92;n");

    computeColSums(grid, r, c, colSums);
    printf("COL_SUMS:");
    for (int j = 0; j &lt; c; j++) {
        printf(" %d", colSums[j]);
    }
    printf("&#92;n");

    int maxR = 0, maxC = 0;
    int maxVal = findMaxCell(grid, r, c, &amp;maxR, &amp;maxC);
    printf("MAX_CELL: %d at (%d, %d)&#92;n", maxVal, maxR, maxC);

    transposeMatrix(grid, trans, r, c);
    printf("TRANSPOSE %dx%d:&#92;n", c, r);
    printMatrix(trans, c, r);

    return 0;
}

void inputMatrix(int g[][MAX_C], int r, int c) {
    for (int i = 0; i &lt; r; i++) {
        for (int j = 0; j &lt; c; j++) {
            scanf("%d", &amp;g[i][j]);
        }
    }
}

void printMatrix(const int g[][MAX_C], int r, int c) {
    for (int i = 0; i &lt; r; i++) {
        for (int j = 0; j &lt; c; j++) {
            printf("%5d", g[i][j]);
        }
        printf("&#92;n");
    }
}

int sumMatrix(const int g[][MAX_C], int r, int c) {
    int sum = 0;
    for (int i = 0; i &lt; r; i++) {
        for (int j = 0; j &lt; c; j++) {
            sum += g[i][j];
        }
    }
    return sum;
}

void computeRowSums(const int g[][MAX_C], int r, int c, int outSums[]) {
    for (int i = 0; i &lt; r; i++) {
        int s = 0;
        for (int j = 0; j &lt; c; j++) {
            s += g[i][j];
        }
        outSums[i] = s;
    }
}

void computeColSums(const int g[][MAX_C], int r, int c, int outSums[]) {
    for (int j = 0; j &lt; c; j++) {
        int s = 0;
        for (int i = 0; i &lt; r; i++) {
            s += g[i][j];
        }
        outSums[j] = s;
    }
}

int findMaxCell(const int g[][MAX_C], int r, int c, int *outRow, int *outCol) {
    int best = g[0][0];
    *outRow = 0;
    *outCol = 0;
    for (int i = 0; i &lt; r; i++) {
        for (int j = 0; j &lt; c; j++) {
            if (g[i][j] &gt; best) {
                best = g[i][j];
                *outRow = i;
                *outCol = j;
            }
        }
    }
    return best;
}

void transposeMatrix(const int src[][MAX_C], int dst[][MAX_C], int r, int c) {
    for (int i = 0; i &lt; r; i++) {
        for (int j = 0; j &lt; c; j++) {
            dst[j][i] = src[i][j];
        }
    }
}</code></pre>

<p><strong>4B. Reference <code>mem_probe.c</code> — Why it works:</strong> Completes <code>TODO 4B-1</code> with <code>(long)((i * 5 + j) * (int)sizeof(int))</code> and <code>TODO 4B-2</code> by verifying every <code>dm[i] != NULL</code> and every cell <code>dm[i][j] == i * 10 + j</code> before computing <code>DYNAMIC_2D_OK</code> from real conditions — with zero C11 Undefined Behavior (no cross-allocation pointer subtraction).</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;
#include &lt;stddef.h&gt;
#include &lt;string.h&gt;

typedef struct {
    char flagA;
    double value;
    char flagB;
} BadLayout;

typedef struct {
    double value;
    char flagA;
    char flagB;
} GoodLayout;

typedef struct {
    char name[16];
    int count;
} CounterItem;

static int decayedParamSize(int arr[]) {
    /* Co y do kich thuoc tham so mang bi suy bien thanh con tro */
    int *p = arr;
    return (int)sizeof(p);
}

static void bumpByValue(CounterItem item) {
    item.count += 10;
    strcpy(item.name, "CHANGED");
}

static void bumpByPointer(CounterItem *item) {
    item-&gt;count += 10;
    strcpy(item-&gt;name, "CHANGED");
}

int main(void) {
    printf("=== [1] Array decay (main vs function parameter) ===&#92;n");
    int a[10] = {10, 20, 30, 40, 50, 60, 70, 80, 90, 100};
    int sizeInMain = (int)sizeof(a);
    int elemSize = (int)sizeof(a[0]);
    int paramSize = decayedParamSize(a);
    printf("sizeof(a) in main    = %d bytes (%d elements)&#92;n", sizeInMain, sizeInMain / elemSize);
    printf("sizeof(int*) in func = %d bytes (WRONG count = %d)&#92;n", paramSize, paramSize / elemSize);
    printf("DECAY_PROVED         = %s&#92;n&#92;n", (paramSize &lt; sizeInMain) ? "YES" : "NO");

    printf("=== [2] Static 2D matrix row-major layout (int m[3][5]) ===&#92;n");
    int m[3][5] = {
        {1, 7, 6, 3, 7},
        {2, -9, 2, 5, 8},
        {-5, 40, 0, 5, 9}
    };
    int rowStride = (int)((char *)(m + 1) - (char *)m);
    int elemStride = (int)((char *)(m[0] + 1) - (char *)m[0]);
    int allMatch = 1;
    for (int i = 0; i &lt; 3; i++) {
        for (int j = 0; j &lt; 5; j++) {
            long realOff = (long)((char *)&amp;m[i][j] - (char *)m);
            long formulaOff = (long)((i * 5 + j) * (int)sizeof(int));
            if (realOff != formulaOff) {
                allMatch = 0;
            }
        }
    }
    printf("sizeof(m)=%d  row_stride=%d bytes  elem_stride=%d bytes&#92;n",
           (int)sizeof(m), rowStride, elemStride);
    printf("m[1][3]=%d  *(*(m+1)+3)=%d  offset(1,3)=%ld bytes&#92;n",
           m[1][3], *(*(m + 1) + 3), (long)((char *)&amp;m[1][3] - (char *)m));
    printf("ROW_MAJOR_MATCH      = %s&#92;n&#92;n", allMatch ? "YES" : "NO");

    printf("=== [3] Dynamic 2D matrix (int **dm, row+1 calloc) ===&#92;n");
    int rows = 3, cols = 5;
    int **dm = (int **)calloc((size_t)rows, sizeof(int *));
    if (dm == NULL) {
        return 1;
    }
    int zeroInitOk = 1;
    for (int i = 0; i &lt; rows; i++) {
        dm[i] = (int *)calloc((size_t)cols, sizeof(int));
        if (dm[i] == NULL) {
            for (int k = 0; k &lt; i; k++) {
                free(dm[k]);
            }
            free(dm);
            return 1;
        }
        for (int j = 0; j &lt; cols; j++) {
            if (dm[i][j] != 0) {
                zeroInitOk = 0;
            }
            dm[i][j] = i * 10 + j;
        }
    }
    /* Chuan C11: moi dm[i] la 1 khoi Heap doc lap, KHONG lay (char *)dm[1] - (char *)dm[0] (UB).
     * Chi kiem tra cac phep hop le: dm[i] != NULL, doc lai dung i*10+j, cac hang khac dia chi, va free dung thu tu. */
    int cellsOk = 1;
    for (int i = 0; i &lt; rows; i++) {
        if (dm[i] == NULL) {
            cellsOk = 0;
        } else {
            for (int j = 0; j &lt; cols; j++) {
                if (dm[i][j] != i * 10 + j) {
                    cellsOk = 0;
                }
            }
        }
    }
    int distinctRows = (dm[0] != dm[1] &amp;&amp; dm[1] != dm[2] &amp;&amp; dm[0] != dm[2]);
    int inRowStride = (int)((char *)(dm[1] + 1) - (char *)dm[1]);
    printf("dm[1][3]=%d  sizeof(dm)=%d (pointer!)  in_row_stride=%d bytes  rows_distinct=%s&#92;n",
           dm[1][3], (int)sizeof(dm), inRowStride, distinctRows ? "YES" : "NO");
    int freedRows = 0;
    for (int i = 0; i &lt; rows; i++) {
        free(dm[i]);
        dm[i] = NULL;
        freedRows++;
    }
    free(dm);
    dm = NULL;
    int dynamic2dOk = (zeroInitOk &amp;&amp; cellsOk &amp;&amp; distinctRows &amp;&amp; inRowStride == (int)sizeof(int) &amp;&amp; freedRows == rows &amp;&amp; dm == NULL);
    printf("DYNAMIC_2D_OK        = %s&#92;n&#92;n", dynamic2dOk ? "YES" : "NO");

    printf("=== [4] Struct padding &amp; field ordering (offsetof) ===&#92;n");
    printf("BadLayout  {char, double, char}: sizeof=%d  offsets=(%d, %d, %d)&#92;n",
           (int)sizeof(BadLayout),
           (int)offsetof(BadLayout, flagA),
           (int)offsetof(BadLayout, value),
           (int)offsetof(BadLayout, flagB));
    printf("GoodLayout {double, char, char}: sizeof=%d  offsets=(%d, %d, %d)&#92;n",
           (int)sizeof(GoodLayout),
           (int)offsetof(GoodLayout, value),
           (int)offsetof(GoodLayout, flagA),
           (int)offsetof(GoodLayout, flagB));
    printf("REORDER_SAVES_BYTES  = %s&#92;n&#92;n", (sizeof(GoodLayout) &lt; sizeof(BadLayout)) ? "YES" : "NO");

    printf("=== [5] Struct copy (=) &amp; pass-by-value vs pass-by-pointer ===&#92;n");
    CounterItem orig = {"LabA", 5};
    CounterItem copy = orig;
    copy.count = 99;
    printf("After copy=orig; copy.count=99 -&gt; orig=%s/%d  copy=%s/%d&#92;n",
           orig.name, orig.count, copy.name, copy.count);
    bumpByValue(orig);
    printf("After bumpByValue(orig)        -&gt; orig=%s/%d&#92;n", orig.name, orig.count);
    int valueProtected = (orig.count == 5 &amp;&amp; strcmp(orig.name, "LabA") == 0);
    bumpByPointer(&amp;orig);
    printf("After bumpByPointer(&amp;orig)     -&gt; orig=%s/%d&#92;n", orig.name, orig.count);
    int ptrUpdated = (orig.count == 15 &amp;&amp; strcmp(orig.name, "CHANGED") == 0);
    printf("STRUCT_SEMANTICS_OK  = %s&#92;n", (valueProtected &amp;&amp; ptrUpdated) ? "YES" : "NO");

    return 0;
}</code></pre>

<p><strong>5. Reference <code>q5.c</code> — Why it works:</strong> Combines nested <code>DueDate</code> inside <code>Equipment</code>, drains newlines cleanly via EOF-safe <code>clearLine()</code>, passes <code>const Equipment *</code> to <code>printOne</code> (copying an 8-byte pointer instead of the whole struct), mutates via <code>eq-&gt;value += delta</code>, swaps complete structs atomically during Selection Sort, and enforces strict <code>&gt;</code> in <code>printExpensive</code>.</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;math.h&gt;

#define MAX_ITEMS 50
#define EPS 1e-9

typedef struct {
    int day;
    int month;
    int year;
} DueDate;

typedef struct {
    int id;
    char category[20];
    char name[40];
    DueDate checkedDate;
    double value;
} Equipment;

void clearLine(void);
void inputEquipment(Equipment arr[], int n);
int findById(const Equipment arr[], int n, int targetId);
void adjustValue(Equipment *eq, double delta);
void sortByValueDesc(Equipment arr[], int n);
void printOne(const Equipment *eq);
void printAll(const Equipment arr[], int n);
int printExpensive(const Equipment arr[], int n, double threshold);

int main(void) {
    int n = 0;
    Equipment items[MAX_ITEMS];

    if (scanf("%d", &amp;n) != 1 || n &lt; 1 || n &gt; MAX_ITEMS) {
        return 1;
    }
    clearLine();

    inputEquipment(items, n);

    int targetId = 0;
    double deltaValue = 0.0;
    double minValue = 0.0;
    if (scanf("%d %lf %lf", &amp;targetId, &amp;deltaValue, &amp;minValue) != 3) {
        return 1;
    }

    int idx = findById(items, n, targetId);
    if (idx &gt;= 0) {
        adjustValue(&amp;items[idx], deltaValue);
        printf("UPDATED: id=%d new_value=%.2f&#92;n", items[idx].id, items[idx].value);
    } else {
        printf("UPDATED: NOT_FOUND&#92;n");
    }

    sortByValueDesc(items, n);

    printf("SORTED_INVENTORY:&#92;n");
    printAll(items, n);

    printf("ABOVE %.2f:&#92;n", minValue);
    int aboveCount = printExpensive(items, n, minValue);
    if (aboveCount == 0) {
        printf("(none)&#92;n");
    }
    printf("ABOVE_COUNT: %d&#92;n", aboveCount);

    return 0;
}

void clearLine(void) {
    int c;
    while ((c = getchar()) != '&#92;n' &amp;&amp; c != EOF) {
    }
}

void inputEquipment(Equipment arr[], int n) {
    for (int i = 0; i &lt; n; i++) {
        scanf("%d", &amp;arr[i].id);
        clearLine();
        arr[i].category[0] = '&#92;0';
        scanf("%19[^&#92;n]", arr[i].category);
        clearLine();
        arr[i].name[0] = '&#92;0';
        scanf("%39[^&#92;n]", arr[i].name);
        clearLine();
        scanf("%d %d %d",
              &amp;arr[i].checkedDate.day,
              &amp;arr[i].checkedDate.month,
              &amp;arr[i].checkedDate.year);
        scanf("%lf", &amp;arr[i].value);
        clearLine();
    }
}

int findById(const Equipment arr[], int n, int targetId) {
    for (int i = 0; i &lt; n; i++) {
        if (arr[i].id == targetId) {
            return i;
        }
    }
    return -1;
}

void adjustValue(Equipment *eq, double delta) {
    eq-&gt;value += delta;
}

void sortByValueDesc(Equipment arr[], int n) {
    for (int i = 0; i &lt; n - 1; i++) {
        int best = i;
        for (int j = i + 1; j &lt; n; j++) {
            int better = 0;
            if (arr[j].value &gt; arr[best].value + EPS) {
                better = 1;
            } else if (fabs(arr[j].value - arr[best].value) &lt;= EPS &amp;&amp; arr[j].id &lt; arr[best].id) {
                better = 1;
            }
            if (better) {
                best = j;
            }
        }
        if (best != i) {
            Equipment tmp = arr[i];
            arr[i] = arr[best];
            arr[best] = tmp;
        }
    }
}

void printOne(const Equipment *eq) {
    printf("%-5d | %-12s | %-22s | %02d/%02d/%04d | %8.2f&#92;n",
           eq-&gt;id,
           eq-&gt;category,
           eq-&gt;name,
           eq-&gt;checkedDate.day,
           eq-&gt;checkedDate.month,
           eq-&gt;checkedDate.year,
           eq-&gt;value);
}

void printAll(const Equipment arr[], int n) {
    for (int i = 0; i &lt; n; i++) {
        printOne(&amp;arr[i]);
    }
}

int printExpensive(const Equipment arr[], int n, double threshold) {
    int count = 0;
    for (int i = 0; i &lt; n; i++) {
        if (arr[i].value &gt; threshold) {
            printOne(&amp;arr[i]);
            count++;
        }
    }
    return count;
}</code></pre>

<p><strong>6. Reference <code>q6.c</code> — Why all 6 bugs are gone:</strong> (1) Restored <code>;</code> after <code>} SensorNode;</code>; (2) Fixed <code>*p.reading</code> to <code>p-&gt;reading</code>; (3) Replaced decayed <code>sizeof(arr)/sizeof(arr[0])</code> with parameter <code>n</code>; (4) Replaced illegal array assignment with <code>strcpy</code>; (5) Changed <code>applyCalibration</code> to accept <code>SensorNode *s</code> and passed <code>&amp;nodes[i]</code>; (6) Moved <code>i++</code> into <code>purgeCode</code>'s <code>else</code> branch.</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

#define MAX_NODES 30
#define MAX_CODES 30

typedef struct {
    int id;
    char label[24];
    int reading;
} SensorNode;

void applyOffset(SensorNode *p, int offset) {
    p-&gt;reading += offset;
}

void applyCalibration(SensorNode *s, int delta) {
    s-&gt;reading += delta;
}

int sumReadings(const int arr[], int n) {
    int total = 0;
    for (int i = 0; i &lt; n; i++) {
        total += arr[i];
    }
    return total;
}

void purgeCode(int arr[], int *pn, int target) {
    for (int i = 0; i &lt; *pn; ) {
        if (arr[i] == target) {
            for (int j = i; j &lt; *pn - 1; j++) {
                arr[j] = arr[j + 1];
            }
            (*pn)--;
        } else {
            i++;
        }
    }
}

int main(void) {
    int n = 0;
    SensorNode nodes[MAX_NODES];
    int readings[MAX_NODES];

    if (scanf("%d", &amp;n) != 1 || n &lt; 1 || n &gt; MAX_NODES) {
        return 1;
    }
    for (int i = 0; i &lt; n; i++) {
        if (scanf("%d %23s %d", &amp;nodes[i].id, nodes[i].label, &amp;nodes[i].reading) != 3) {
            return 1;
        }
    }

    int offset = 0, calDelta = 0;
    if (scanf("%d %d", &amp;offset, &amp;calDelta) != 2) {
        return 1;
    }

    applyOffset(&amp;nodes[0], offset);
    if (nodes[0].reading &gt;= 0) {
        strcpy(nodes[0].label, "CALIBRATED");
    } else {
        strcpy(nodes[0].label, "CHECK");
    }

    for (int i = 0; i &lt; n; i++) {
        applyCalibration(&amp;nodes[i], calDelta);
        readings[i] = nodes[i].reading;
    }

    int m = 0, badCode = 0;
    int codes[MAX_CODES];
    if (scanf("%d", &amp;m) != 1 || m &lt; 1 || m &gt; MAX_CODES) {
        return 1;
    }
    for (int i = 0; i &lt; m; i++) {
        if (scanf("%d", &amp;codes[i]) != 1) {
            return 1;
        }
    }
    if (scanf("%d", &amp;badCode) != 1) {
        return 1;
    }

    purgeCode(codes, &amp;m, badCode);

    printf("NODES:&#92;n");
    for (int i = 0; i &lt; n; i++) {
        printf("%d %s %d&#92;n", nodes[i].id, nodes[i].label, nodes[i].reading);
    }
    printf("READING_SUM: %d&#92;n", sumReadings(readings, n));
    printf("CLEAN_CODES (%d):", m);
    if (m == 0) {
        printf(" (empty)");
    } else {
        for (int i = 0; i &lt; m; i++) {
            printf(" %d", codes[i]);
        }
    }
    printf("&#92;n");

    return 0;
}</code></pre>

<p><strong>Real grader output (standard <code>bash cham.sh</code> and <code>SANITIZE=1 bash cham.sh</code>):</strong></p>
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
</details>

<h3>🚀 Extra challenge</h3>
<p>Finished <code>18/18</code> with time to spare? Push into real engineering territory:</p>
<ol>
<li><strong>O(n) two-pointer compaction for <code>removeAll</code> (upgrade <code>q3.c</code>):</strong> The textbook nested-shift <code>removeAll</code> costs up to <code>O(n²)</code> moves when removing many items. Rewrite <code>removeAll</code> using a single pass with two indices (<code>readIdx</code> and <code>writeIdx</code>) and zero nested loops. <strong>Done when:</strong> <code>bash cham.sh q3</code> still passes <code>3/3</code> and your function has only ONE <code>for</code> loop.</li>
<li><strong>Dynamic 2D matrix <code>int **</code> with full <code>NULL</code> rollback (upgrade <code>q4.c</code>):</strong> Replace <code>int grid[MAX_R][MAX_C]</code> with heap-allocated <code>int **grid</code> (<code>r + 1</code> <code>calloc</code> calls) and <code>int **trans</code> (<code>c + 1</code> <code>calloc</code> calls), freeing rows before the outer pointer in reverse order. <strong>Done when:</strong> <code>SANITIZE=1 bash cham.sh q4</code> passes <code>3/3</code> with zero memory errors and handles arbitrary <code>r, c</code>.</li>
<li><strong>Interactive LabFlow inventory menu + multi-key sort (upgrade <code>q5.c</code>):</strong> Add a command menu to <code>q5.c</code> supporting Add equipment, Search by ID, Remove by ID (shifting structs left), Sort by <code>checkedDate</code> (year → month → day), and Sort by <code>name</code> (using <code>strcmp</code>, previewing <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-2-string-h">Lesson 9.2</a>). <strong>Done when:</strong> sorting by date puts <code>05/07/2026</code> before <code>12/08/2026</code> and deleting an item shrinks <code>n</code> without corrupting neighboring records.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>In real software jobs — whether writing C/C++ firmware in <a href="/courses/nhung-iot-chuyen-sau">Embedded &amp; IoT</a>, optimizing databases and search engines in <a href="/courses/data-structures-and-algorithms">Data Structures &amp; Algorithms (CSD201)</a>, or working with typed arrays and buffers in Node.js/Java — contiguous memory layout and cache locality directly dictate throughput. Even in TypeScript/Java, knowing why <code>ArrayList</code> doubles its backing array (<code>realloc</code>), why binary search requires sorted keys, and why removing inside a loop skips elements saves hours of production debugging (and connects to <a href="/courses/debug-co-phuong-phap">Debugging Methodically</a>).</p>
<ul>
<li><strong>Interview Q1: Why does <code>sizeof(arr) / sizeof(arr[0])</code> work in <code>main()</code> but fail inside a helper function?</strong><br><em>Sample answer:</em> In C, an array passed to a function undergoes <em>array decay</em> and becomes a pointer to its first element (<code>T *</code>). Inside the function, <code>sizeof(arr)</code> returns the pointer size (8 bytes on 64-bit), not the array byte size — so you must always pass the length <code>n</code> separately.</li>
<li><strong>Interview Q2: When would you pick Selection Sort vs. Bubble Sort with a <code>swapped</code> flag, and why do you need sorted data for Binary Search?</strong><br><em>Sample answer:</em> Both are <code>O(n²)</code> comparisons in the worst case, but Selection Sort performs at most <code>n - 1</code> swaps (useful when writing/swapping large structs is expensive), whereas flagged Bubble Sort exits early in <code>O(n)</code> on nearly sorted input. Binary Search discards half the search space per probe by comparing against the middle element — if the array is unsorted, discarding either half can throw away the target silently.</li>
<li><strong>Interview Q3: Why is <code>sizeof(struct { char a; double b; char c; })</code> equal to 24 bytes instead of 10, and why can't you compare two structs with <code>==</code> or <code>memcmp</code>?</strong><br><em>Sample answer:</em> The compiler inserts alignment padding bytes so <code>double b</code> starts on an 8-byte boundary (offset 8) and the struct total rounds up to a multiple of 8 (24 bytes) for aligned struct arrays; reordering to <code>{ double b; char a; char c; }</code> shrinks it to 16 bytes. C forbids <code>==</code> on structs and <code>memcmp</code> is unsafe because padding bytes can hold uninitialized garbage even when all fields are equal.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Contiguous storage</span><span class="v">A single unbroken block of RAM where element <code>i</code> sits at <code>base + i * sizeof(T)</code> with zero gaps between elements.</span></div>
<div class="kv"><span class="k">Array decay</span><span class="v">Automatic conversion of an array name into a pointer to element 0 when passed to a function, discarding its total length.</span></div>
<div class="kv"><span class="k">Sentinel value</span><span class="v">A special terminator input (like <code>0</code> in <code>q1.c</code>) that signals "stop reading" rather than being stored as data.</span></div>
<div class="kv"><span class="k">Row-major order</span><span class="v">C's 2D memory layout where all elements of row 0 come first, followed by row 1, making <code>m[i][j]</code> sit at <code>(i * COLS + j)</code>.</span></div>
<div class="kv"><span class="k">Struct (record)</span><span class="v">A user-defined composite type grouping fields of potentially different types into one value copyable with <code>=</code>.</span></div>
<div class="kv"><span class="k">Padding &amp; alignment</span><span class="v">Extra bytes inserted by the compiler inside/after a struct so each field lands on a CPU-friendly address multiple.</span></div>
<div class="kv"><span class="k">Member access (<code>.</code> vs <code>-&gt;</code>)</span><span class="v">Dot <code>s.field</code> accesses a struct variable directly; arrow <code>p-&gt;field</code> is shorthand for <code>(*p).field</code> through a pointer.</span></div>
<div class="kv"><span class="k">Order preservation</span><span class="v">Printing sorted results from a temporary copy (<code>temp[]</code>) so the stored array's original order stays untouched.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>1D arrays give <code>O(1)</code> indexed access via <code>base + i * sizeof(T)</code>, but never check bounds — always enforce <code>0..n-1</code>, pass <code>n</code> explicitly across functions, initialize <code>max = a[0]</code>, and resize dynamic arrays through a temp pointer on <code>realloc</code>.</li>
<li>Every search function returns an index <code>0..n-1</code> or <code>-1</code>; Binary Search needs sorted data and safe midpoints (<code>i + (j - i) / 2</code>); Selection Sort caps swaps at <code>n - 1</code> while flagged Bubble Sort stops early on sorted data.</li>
<li>In array CRUD, deleting all matches must NOT increment <code>i</code> on a shift, floating-point equality must use <code>fabs(a - b) &lt; EPS</code>, and order-preserving views must sort a temporary copy.</li>
<li>2D static matrices lie flat in row-major order (requiring explicit column count in function parameters), whereas dynamic <code>int **</code> matrices allocate <code>row + 1</code> blocks and must be freed from the inside out.</li>
<li><code>struct</code> values copy cleanly with <code>=</code> (including embedded <code>char[]</code>) and pass by value unless you pass a pointer (<code>-&gt;</code>); finish Chapter 8 with <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-workshop3">Workshop 3</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-quiz">Chapter 8 Quiz</a>, then move on to <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-1-chuoi">Chapter 9 — Strings</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-1-file">Chapter 10 — Files</a>.</li>
</ul>

<a class="link-card" href="https://en.cppreference.com/w/c" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">cppreference — C Language Reference (Arrays &amp; Structs)</span><span class="lc-sub">Official reference for C11 array declaration, pointer decay, struct alignment, and standard library contracts.</span></span>
</a>
<a class="link-card" href="https://en.cppreference.com/w/c/memory" target="_blank" rel="noopener">
  <span class="lc-ico">🧠</span>
  <span class="lc-body"><span class="lc-title">cppreference — Dynamic Memory Management (calloc, realloc, free)</span><span class="lc-sub">Check exact C11 rules for calloc zero-initialization, realloc(NULL, size), failure handling, and free.</span></span>
</a>
<a class="link-card" href="https://gcc.gnu.org/onlinedocs/gcc/Warning-Options.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GCC Manual — Warning Options (-Wall, -Wextra)</span><span class="lc-sub">Understand the compiler warning flags that catch decayed sizeof, unused parameters, and format mismatches early.</span></span>
</a>
<a class="link-card" href="https://clang.llvm.org/docs/AddressSanitizer.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Clang Documentation — AddressSanitizer (ASan)</span><span class="lc-sub">Learn how -fsanitize=address detects out-of-bounds array accesses and heap bugs that C silently hides.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Lab thực hành · Mảng, Tìm kiếm, Sắp xếp, Ma trận &amp; Struct (Luyện PE)</span>
<h2>Xây lõi quản lý dữ liệu nhóm cho LabFlow bằng C: mảng 1 chiều động, tìm kiếm &amp; sắp xếp, ma trận 2 chiều, struct lồng nhau &amp; cứu 6 lỗi</h2>
<p class="lead">Tới hết <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-7">Lab chương 7</a>, chương trình của bạn chủ yếu xử lý từng biến đơn lẻ. Chương 8 mở khoá <strong>lưu trữ liền kề (contiguous storage)</strong> — mảng 1 chiều, thuật toán tìm kiếm và sắp xếp, ma trận 2 chiều, và kiểu bản ghi <code>struct</code> — cũng chính là <strong>CLO7</strong>, một trong những phần chiếm điểm nặng nhất của bài thi thực hành PE 85 phút môn PRF192. Trong buổi luyện PE này, bạn sẽ tự viết 5 module chấm tự động cho LabFlow (<code>q1.c</code>–<code>q5.c</code>), đo thật bộ nhớ RAM bằng <code>mem_probe.c</code>, và giải cứu tệp mã hỏng của đồng đội chứa 6 lỗi kinh điển Chương 8 (<code>q6.c</code>).</p>

<h3>🎬 Bối cảnh</h3>
<p>Có hai việc thực tế thúc bạn làm thật chắc buổi lab này. Thứ nhất, bài <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-final-exam-pe">PE — Thi thực hành PRF192</a> (85 phút, 30% điểm quá trình, máy chấm tự động theo từng ký tự output) kiểm trực tiếp <strong>CLO7</strong>: mảng 1 chiều và 2 chiều, tìm kiếm tuyến tính (linear search), sắp xếp chọn (selection sort), <code>struct</code> và mảng <code>struct</code>. Thứ hai, ứng dụng console <strong>LabFlow</strong> (hệ thống đặt phòng lab và mượn thiết bị xuyên suốt đồ án SWP391) giờ phải xử lý hàng loạt dữ liệu cùng lúc: lô đọc cảm biến độ dài không biết trước nới rộng bằng <code>realloc</code>, danh sách mã thiết bị cần tìm/sắp xếp, hàng đợi điện áp hiệu chuẩn cần thêm/xoá mà vẫn giữ thứ tự gốc khi in sắp xếp, ma trận công suất phòng × khung giờ, và kho thiết bị lưu bằng mảng <code>struct</code> lồng nhau.</p>
<p>Hãy đọc hết các bài nền Chương 8 trước khi gõ mã: <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-0a-slides-mang-mot-chieu">8.0a — Slide bài giảng: Mảng 1 chiều &amp; tham số hàm (slide 1–24)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-0b-slides-tim-kiem-sap-xep-ma-tran">8.0b — Slide bài giảng: Tìm kiếm, sắp xếp, case study &amp; mảng 2 chiều (slide 25–50)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-0c-slides-struct">8.0c — Slide bài giảng: Struct, mảng struct &amp; tham số struct (slide 51–70)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-1-mang-1-chieu">8.1 — Mảng một chiều</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-2-ma-tran">8.2 — Ma trận (mảng 2 chiều)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-3-tim-sap-xep">8.3 — Tìm kiếm &amp; sắp xếp cơ bản</a>, và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-4-struct">8.4 — Struct: dữ liệu phức hợp</a>. Lưu ý: Chương 8 có sẵn <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-workshop3">Workshop 3 — Quản lý danh sách sinh viên</a>; bài lab này <strong>không</strong> lặp lại đề sinh viên đó — hãy làm thêm Workshop 3 như bài luyện phụ trên <a href="/code-lab/c?ref=%2Fcourses%2Fprogramming-fundamentals%2Flearn&amp;reflabel=PRF192%20%E2%80%94%20C%C6%A1%20s%E1%BB%9F%20l%E1%BA%ADp%20tr%C3%ACnh">Code Lab C</a>. Thời lượng dự kiến: <strong>80–100 phút</strong>.</p>

<div class="callout ok"><p><strong>Liên tưởng đời thường cho những ý khó nhất của Chương 8:</strong></p>
<ul>
<li><strong>Mảng 1 chiều (lưu trữ liền kề — contiguous storage):</strong> Hãy hình dung một <strong>dãy tủ gửi đồ cùng kích cỡ đánh số từ 0</strong>, đặt sát vách nhau không có khe hở. Vì mỗi tủ rộng đúng <code>s</code> byte như nhau, muốn mở tủ số <code>i</code> chỉ cần nhảy đúng một bước tính <code>địa_chỉ_đầu + i × s</code> chứ không phải đi dò từng tủ. Bước quá tủ <code>n - 1</code> (ví dụ ghi vào <code>a[n]</code>) là đang đập sang vách tủ nhà hàng xóm!</li>
<li><strong>Ma trận 2 chiều (xếp theo hàng — row-major):</strong> Hãy hình dung một <strong>kệ tủ nhiều tầng được trải phẳng thành một dãy dài duy nhất trong RAM</strong>: hết toàn bộ hàng 0 rồi mới nối tiếp hàng 1, rồi hàng 2. Chính vì vậy hàm C nhận ma trận 2 chiều <em>bắt buộc</em> phải biết số cột — thiếu số cột, C không thể tính công thức <code>(i × số_cột + j)</code> để nhảy sang hàng <code>i</code>.</li>
<li><strong><code>struct</code> (bản ghi) so với mảng song song (parallel arrays):</strong> Dùng 3 mảng rời (<code>id[]</code>, <code>name[]</code>, <code>value[]</code>) giống như xé hồ sơ một thiết bị thành 3 chồng giấy rời — xáo một chồng khi sắp xếp mà quên xáo chồng kia là mã máy lệch sang giá máy khác một cách âm thầm. <code>struct</code> gom mọi trường vào <strong>một bìa hồ sơ khép kín</strong>: một phép gán <code>tmp = arr[i]</code> dời trọn bộ cả mã, tên, ngày kiểm định lẫn giá trị.</li>
<li><strong>Byte đệm canh hàng (padding &amp; alignment) trong <code>struct</code>:</strong> Giống như <strong>miếng xốp chêm trong thùng hàng</strong> để món nặng 8 byte (như <code>double</code>) rơi đúng vạch chia 8 byte giúp CPU bốc trọn trong một nhịp đọc. Xếp các trường từ lớn tới nhỏ giúp bỏ bớt xốp thừa và giảm dung lượng <code>struct</code>.</li>
</ul></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiệm vụ 1 · q1.c</span><span class="lz-t">Mảng 1D động &amp; Canh 0</span><span class="lz-d">Nhập tới khi gặp <code>0</code> bằng <code>a[(*pn)++]</code>, chặn mảng rỗng &amp; số âm, nới rộng bằng <code>calloc</code>/<code>realloc</code> + số học con trỏ.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2 · q2.c</span><span class="lz-t">Tìm kiếm &amp; Sắp xếp</span><span class="lz-d"><code>first/lastLinearSearch</code>, đo phép so sánh/đổi chỗ của <code>ascSelectionSort</code> vs <code>ascBubbleSortOpt</code>, và <code>binarySearch</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 3 · q3.c</span><span class="lz-t">CRUD &amp; Lọc số thực</span><span class="lz-d"><code>addValue</code>, tìm số thực bằng <code>fabs</code>, <code>removeFirst</code>, <code>removeAll</code> không sót phần tử kề, lọc khoảng, in sắp giữ nguyên gốc.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 4 · q4.c + probe</span><span class="lz-t">Ma trận 2D &amp; Đo RAM</span><span class="lz-d">Tổng hàng/cột, toạ độ max, chuyển vị <code>r×c → c×r</code> + chạy <code>mem_probe.c</code> đo suy biến mảng, row-major, <code>int **</code>, padding.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 5 · q5.c</span><span class="lz-t">Kho thiết bị Struct</span><span class="lz-d"><code>Equipment</code> lồng <code>DueDate</code>, nhập chuỗi có dấu cách an toàn, sửa qua con trỏ (<code>-&gt;</code>), sắp xếp đổi nguyên struct, lọc ngặt <code>&gt;</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 6 · q6.c</span><span class="lz-t">Cứu 6 lỗi (2 đợt)</span><span class="lz-d">Đợt 1 diệt 4 lỗi biên dịch (thiếu <code>;</code>, <code>*p.x</code>, <code>sizeof</code> suy biến, <code>char[] =</code>); Đợt 2 bắt 2 lỗi chạy ngầm qua <code>diff -u</code>.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · RAM liền kề</span><span class="lz-v">Mảng 1D: <code>base + i × sizeof(T)</code>; Ma trận 2D (row-major): <code>base + (i × SỐ_CỘT + j) × sizeof(T)</code>; Struct: độ lệch từng trường + byte đệm canh hàng.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Vùng nhớ &amp; Vòng đời</span><span class="lz-v">Mảng tĩnh trên Stack (<code>int a[MAXN]</code>, chốt cỡ lúc biên dịch, tự giải phóng) so với mảng động trên Heap (<code>calloc</code>, <code>realloc</code> qua biến tạm, bắt buộc <code>free</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Qua cửa hàm</span><span class="lz-v">Mảng suy biến thành con trỏ (<code>int *a</code>, luôn truyền kèm <code>n</code>, thêm <code>const</code> khi chỉ đọc); <code>struct</code> truyền theo giá trị (sao chép) trừ khi truyền con trỏ <code>T *</code> / <code>const T *</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Thuật toán cốt lõi</span><span class="lz-v">Tìm tuyến tính &amp; tìm nhị phân (trả <code>0..n-1</code> hoặc <code>-1</code>), sắp xếp chọn &amp; nổi bọt có cờ, dồn trái khi xoá, duyệt &amp; chuyển vị ma trận.</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Hoàn thành bài lab này, bạn tự làm được 5 năng lực trọng tâm của Chương 8 cho kỳ thi PE:</p>
<ul>
<li>Tôi viết được hàm nhập mảng kết thúc bằng giá trị canh (sentinel) <code>0</code> (<code>a[(*pn)++] = x</code>), xử lý an toàn mảng rỗng và mảng toàn số âm (<code>best = *a</code>), cấp phát/nới rộng mảng động bằng <code>calloc</code> + <code>realloc</code> qua biến tạm + <code>free</code>, và duyệt mảng bằng số học con trỏ <code>*(a + i)</code>.</li>
<li>Tôi tự cài đặt và đo đạc được <code>firstLinearSearch</code>, <code>lastLinearSearch</code>, <code>binarySearch</code> (với điểm giữa chống tràn <code>i + (j - i) / 2</code>), <code>ascSelectionSort</code> và <code>ascBubbleSortOpt</code> dừng sớm, giải thích được sự đánh đổi giữa số phép so sánh và số lần đổi chỗ.</li>
<li>Tôi làm chủ đầy đủ thao tác CRUD (thêm/tìm/xoá/in) trên mảng số thực: chặn đầy mảng <code>MAX_SIZE</code>, tìm số thực có sai số <code>fabs(a[i] - x) &lt; 1e-9</code>, xoá phần tử đầu và xoá tất cả không bỏ sót phần tử trùng đứng kề nhau, lọc khoảng, và in tăng/giảm dần bằng mảng tạm để giữ nguyên thứ tự gốc.</li>
<li>Tôi truyền được ma trận 2 chiều vào hàm đúng chuẩn (<code>int g[][MAX_C]</code>), tính tổng hàng/cột, tìm toạ độ phần tử lớn nhất theo thứ tự hàng, chuyển vị ma trận chữ nhật, và tự kiểm chứng trong RAM hiện tượng suy biến mảng (array decay), bố trí row-major, ma trận động <code>int **</code> và byte đệm <code>struct</code>.</li>
<li>Tôi thiết kế được <code>typedef struct</code> lồng nhau, nhập chuỗi có dấu cách an toàn không dính phím Enter thừa, cập nhật bản ghi qua con trỏ (<code>-&gt;</code>), sắp xếp mảng struct bằng hoán đổi nguyên khối <code>=</code>, và tự chẩn đoán 6 lỗi Chương 8 kinh điển qua cảnh báo biên dịch lẫn <code>diff</code>.</li>
</ul>

<div class="callout ok"><p><strong>Đạt khi (toàn bộ lab):</strong></p><ul>
<li>Cả 6 tệp <code>q1.c</code>–<code>q6.c</code> và <code>mem_probe.c</code> biên dịch bằng <code>-std=c11 -Wall -Wextra -lm</code> đạt <strong>0 lỗi và 0 cảnh báo</strong>.</li>
<li>Chạy <code>bash cham.sh</code> trong thư mục <code>khoi-dau/</code> in ra <code>KET QUA: 18/18 test DAT</code> (trên macOS/Linux, chạy thêm <code>SANITIZE=1 bash cham.sh</code> cũng đạt <code>18/18</code> và không có lỗi bộ nhớ từ ASan/UBSan).</li>
<li>Sau khi hoàn thành <code>TODO 4B-1</code> và <code>TODO 4B-2</code> trong <code>mem_probe.c</code>, chạy <code>./mem_probe</code> in ra <code>YES</code> cho đủ 5 bất biến độc lập hệ điều hành: <code>DECAY_PROVED = YES</code>, <code>ROW_MAJOR_MATCH = YES</code>, <code>DYNAMIC_2D_OK = YES</code>, <code>REORDER_SAVES_BYTES = YES</code>, và <code>STRUCT_SEMANTICS_OK = YES</code>.</li>
<li>Tuyệt đối không dùng các lệnh cấm/lệ thuộc Windows trong lời giải: không <code>gets</code>, không <code>fflush(stdin)</code>, không <code>conio.h</code>, không <code>system("pause")</code>, không in <code>%zu</code>/<code>%lld</code>.</li>
</ul></div>

<h3>🧰 Chuẩn bị</h3>
<p>Bạn cần trình biên dịch C11 (Dev-C++ / MinGW-w64 hoặc VS Code + MinGW-w64 trên Windows, Apple clang qua lệnh <code>gcc</code>/<code>clang</code> trên macOS, hoặc GCC trên Linux). Nếu máy chưa cài, xem lại <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-0-5-cai-dat-moi-truong">Bài 0.5 — Cài đặt &amp; sử dụng DevC++ / VS Code</a>.</p>
<p class="note-ct"><strong>Ghi chú máy soạn &amp; khả chuyển (portability):</strong> Mọi lệnh, thông báo lỗi biên dịch và output mong đợi trong bài đều đã được biên dịch và chạy thật trên máy soạn (<strong>macOS arm64, Apple clang 21.0.0</strong>, nơi lệnh <code>gcc</code> cũng gọi clang). Hãy nhớ ba điểm khác biệt giữa các máy: (1) Trên Windows GCC/MinGW (Dev-C++) hoặc Linux GCC, câu chữ lỗi/cảnh báo sẽ khác và một số cảnh báo đặc thù của clang (như <code>-Wsizeof-pointer-div</code>) có thể khác hoặc không hiện — đừng bao giờ chỉ trông vào cảnh báo biên dịch, hãy luôn chạy <code>cham.sh</code> và đọc mã/lập bảng vết; (2) <code>q3.c</code> và <code>q5.c</code> dùng hàm <code>fabs</code> của <code>&lt;math.h&gt;</code>, nên trên Linux GCC bắt buộc có cờ <code>-lm</code> ở cuối lệnh biên dịch (<code>cham.sh</code> đã gắn sẵn <code>-lm</code>); (3) Trong <code>mem_probe.c</code>, kích thước con trỏ <code>sizeof(int *)</code> và <code>sizeof(dm)</code> là <code>8</code> byte trên máy 64-bit (hoặc <code>4</code> byte trên MinGW 32-bit), nên mục "Đạt khi" chỉ kiểm 5 cờ <code>= YES</code> độc lập hệ máy; lưu ý thêm <code>mem_probe.c</code> cố ý <em>không</em> tính hiệu <code>(char *)dm[1] - (char *)dm[0]</code> vì trừ hai con trỏ từ hai lần <code>calloc</code> khác nhau là hành vi không xác định (Undefined Behavior) theo chuẩn C11. Ngoài ra, khi chạy chuyển hướng <code>&lt; tests/q1-1.in</code>, chữ dữ liệu vào sẽ <em>không</em> hiện trên màn hình; khi bạn tự gõ tay bằng bàn phím, màn hình sẽ hiện xen kẽ cả chữ bạn gõ.</p>

<p><strong>Cây thư mục bộ khởi đầu:</strong></p>
<pre><code class="language-text">khoi-dau/
├── cham.sh
├── q1.c
├── q2.c
├── q3.c
├── q4.c
├── q5.c
├── q6.c
├── mem_probe.c
└── tests/
    ├── q1-1.in  q1-1.ans  q1-2.in  q1-2.ans  q1-3.in  q1-3.ans
    ├── q2-1.in  q2-1.ans  q2-2.in  q2-2.ans  q2-3.in  q2-3.ans
    ├── q3-1.in  q3-1.ans  q3-2.in  q3-2.ans  q3-3.in  q3-3.ans
    ├── q4-1.in  q4-1.ans  q4-2.in  q4-2.ans  q4-3.in  q4-3.ans
    ├── q5-1.in  q5-1.ans  q5-2.in  q5-2.ans  q5-3.in  q5-3.ans
    └── q6-1.in  q6-1.ans  q6-2.in  q6-2.ans  q6-3.in  q6-3.ans</code></pre>

<p><strong>Bước 1 — Dựng trọn bộ khởi đầu ngay trên máy bạn</strong> (dùng Terminal trên macOS/Linux, hoặc <strong>Git Bash</strong> trên Windows). Sao chép và chạy duy nhất khối lệnh sau — nó sẽ tạo thư mục <code>khoi-dau/</code> chứa <code>cham.sh</code>, <code>q1.c</code>–<code>q6.c</code>, <code>mem_probe.c</code> và đủ 18 cặp test (<code>.in</code> + <code>.ans</code>):</p>
<pre><code class="language-bash">mkdir -p khoi-dau/tests &amp;&amp; cd khoi-dau
cat &gt; cham.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
# May cham nho kieu PE cho Lab chuong 8 (chay tren macOS / Linux / Git Bash Windows)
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

#define MAX_INIT 100

void inputUntilZero(int *a, int *pn);
void inputTail(int *a, int count);
int findMax(const int *a, int n);
void printForward(const int *a, int n);
void printReverse(const int *a, int n);
void printEven(const int *a, int n);

int main(void) {
    int initBuf[MAX_INIT];
    int n = 0;

    inputUntilZero(initBuf, &amp;n);

    printf("INITIAL_COUNT: %d&#92;n", n);
    if (n == 0) {
        printf("INITIAL_MAX: NONE&#92;n");
    } else {
        printf("INITIAL_MAX: %d&#92;n", findMax(initBuf, n));
    }
    printf("INITIAL_ARRAY: ");
    printForward(initBuf, n);
    printf("&#92;n");
    printf("INITIAL_REVERSE: ");
    printReverse(initBuf, n);
    printf("&#92;n");
    printf("INITIAL_EVEN: ");
    printEven(initBuf, n);
    printf("&#92;n");

    int *arr = NULL;
    if (n &gt; 0) {
        /* TODO 1: cap phat dong dung n phan tu int bang calloc, kiem NULL,
           roi chep initBuf sang arr bang so hoc con tro *(arr + i) */
    }

    int extra = 0;
    if (scanf("%d", &amp;extra) != 1 || extra &lt;= 0) {
        printf("RESIZE: SKIPPED&#92;n");
        free(arr);
        arr = NULL;
        return 0;
    }

    /* TODO 2: tinh newSize = n + extra, goi realloc qua bien tam tmp,
       kiem NULL (giai phong arr truoc khi return 1), gan arr = tmp,
       goi inputTail(arr + n, extra), in RESIZE / UPDATED_ARRAY / UPDATED_MAX,
       cuoi cung free(arr); arr = NULL; */

    free(arr);
    arr = NULL;
    return 0;
}

void inputUntilZero(int *a, int *pn) {
    /* TODO 3: dat *pn = 0; doc so nguyen cho toi khi gap 0 hoac *pn == MAX_INIT;
       luu gia tri khac 0 bang a[(*pn)++] = x; (chu y cap ngoac quanh *pn) */
    (void)a;
    *pn = 0;
}

void inputTail(int *a, int count) {
    /* TODO 4: doc count so nguyen vao a + i bang so hoc con tro (KHONG dung &amp;) */
    (void)a;
    (void)count;
}

int findMax(const int *a, int n) {
    /* TODO 5: khoi tao best = *a (KHONG khoi tao 0!), duyet i = 1..n-1 */
    (void)a;
    (void)n;
    return 0;
}

void printForward(const int *a, int n) {
    /* TODO 6: neu n == 0 in "(empty)"; nguoc lai in *(a + i) cach nhau 1 dau cach */
    (void)a;
    (void)n;
}

void printReverse(const int *a, int n) {
    /* TODO 7: neu n == 0 in "(empty)"; nguoc lai duyet nguoc tu n-1 ve 0 */
    (void)a;
    (void)n;
}

void printEven(const int *a, int n) {
    /* TODO 8: in cac so chan (*(a + i) % 2 == 0) cach nhau 1 dau cach; neu khong co in "(none)" */
    (void)a;
    (void)n;
}
EOF
cat &gt; q2.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;

#define MAX_N 100

int firstLinearSearch(int x, const int a[], int n, int *cmpCount);
int lastLinearSearch(int x, const int a[], int n, int *cmpCount);
void ascSelectionSort(int *a, int n, int *cmpCount, int *swapCount);
void ascBubbleSortOpt(int *a, int n, int *cmpCount, int *swapCount, int *passCount);
int binarySearch(int x, const int a[], int n, int *probeCount);
void printArray(const int a[], int n);

int main(void) {
    int n = 0;
    int orig[MAX_N];
    int sel[MAX_N];
    int bub[MAX_N];
    int keyLin = 0, keyBin = 0;

    if (scanf("%d", &amp;n) != 1 || n &lt; 1 || n &gt; MAX_N) {
        return 1;
    }
    for (int i = 0; i &lt; n; i++) {
        if (scanf("%d", &amp;orig[i]) != 1) {
            return 1;
        }
        sel[i] = orig[i];
        bub[i] = orig[i];
    }
    if (scanf("%d %d", &amp;keyLin, &amp;keyBin) != 2) {
        return 1;
    }

    int firstCmp = 0, lastCmp = 0;
    int firstIdx = firstLinearSearch(keyLin, orig, n, &amp;firstCmp);
    int lastIdx = lastLinearSearch(keyLin, orig, n, &amp;lastCmp);

    int selCmp = 0, selSwap = 0;
    ascSelectionSort(sel, n, &amp;selCmp, &amp;selSwap);

    int bubCmp = 0, bubSwap = 0, bubPass = 0;
    ascBubbleSortOpt(bub, n, &amp;bubCmp, &amp;bubSwap, &amp;bubPass);

    int match = 1;
    for (int i = 0; i &lt; n; i++) {
        if (sel[i] != bub[i]) {
            match = 0;
            break;
        }
    }

    int probes = 0;
    int binIdx = binarySearch(keyBin, sel, n, &amp;probes);

    printf("ORIGINAL: ");
    printArray(orig, n);
    printf("&#92;n");
    printf("LINEAR_FIRST: idx=%d cmp=%d&#92;n", firstIdx, firstCmp);
    printf("LINEAR_LAST: idx=%d cmp=%d&#92;n", lastIdx, lastCmp);
    printf("SORTED: ");
    printArray(sel, n);
    printf("&#92;n");
    printf("BUBBLE_MATCH: %s&#92;n", match ? "YES" : "NO");
    printf("SELECTION: cmp=%d swap=%d&#92;n", selCmp, selSwap);
    printf("BUBBLE_OPT: cmp=%d swap=%d passes=%d&#92;n", bubCmp, bubSwap, bubPass);
    printf("BINARY_ON_SORTED: idx=%d probes=%d&#92;n", binIdx, probes);

    return 0;
}

int firstLinearSearch(int x, const int a[], int n, int *cmpCount) {
    /* TODO 1: duyet tu 0 den n-1, tang (*cmpCount)++ moi lan so sanh; tra chi so hoac -1 */
    (void)x;
    (void)a;
    (void)n;
    *cmpCount = 0;
    return -1;
}

int lastLinearSearch(int x, const int a[], int n, int *cmpCount) {
    /* TODO 2: duyet nguoc tu n-1 ve 0, tang (*cmpCount)++ moi lan so sanh; tra chi so hoac -1 */
    (void)x;
    (void)a;
    (void)n;
    *cmpCount = 0;
    return -1;
}

void ascSelectionSort(int *a, int n, int *cmpCount, int *swapCount) {
    /* TODO 3: Selection Sort tang dan (tim minIndex trong i..n-1, chi doi cho khi minIndex &gt; i);
       dem so phep so sanh va so lan doi cho */
    (void)a;
    (void)n;
    *cmpCount = 0;
    *swapCount = 0;
}

void ascBubbleSortOpt(int *a, int n, int *cmpCount, int *swapCount, int *passCount) {
    /* TODO 4: Bubble Sort dung chieu slide truong (j tu n-1 ve i+1, doi neu a[j] &lt; a[j-1])
       co co swapped de dung som khi da sap; dem cmp, swap va passes */
    (void)a;
    (void)n;
    *cmpCount = 0;
    *swapCount = 0;
    *passCount = 0;
}

int binarySearch(int x, const int a[], int n, int *probeCount) {
    /* TODO 5: Binary Search tren mang da sap tang; dung c = i + (j - i) / 2;
       tang (*probeCount)++ moi luot do; tra chi so hoac -1 */
    (void)x;
    (void)a;
    (void)n;
    *probeCount = 0;
    return -1;
}

void printArray(const int a[], int n) {
    for (int i = 0; i &lt; n; i++) {
        if (i &gt; 0) {
            printf(" ");
        }
        printf("%d", a[i]);
    }
}
EOF
cat &gt; q3.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;math.h&gt;

#define MAX_SIZE 8
#define EPS 1e-9

int addValue(double a[], int *pn, double x);
int searchValue(const double a[], int n, double x);
int removeFirst(double a[], int *pn, double x);
int removeAll(double a[], int *pn, double x);
void printArray(const double a[], int n);
void printSorted(const double a[], int n, int desc);
void printInRange(const double a[], int n, double lo, double hi);

int main(void) {
    double a[MAX_SIZE];
    int n = 0;
    int choice = 0;

    while (scanf("%d", &amp;choice) == 1) {
        if (choice &lt; 1 || choice &gt; 8) {
            printf("QUIT&#92;n");
            break;
        }
        switch (choice) {
            case 1: {
                double x = 0.0;
                if (scanf("%lf", &amp;x) != 1) {
                    return 0;
                }
                if (addValue(a, &amp;n, x)) {
                    printf("ADDED %.2f (n=%d)&#92;n", x, n);
                } else {
                    printf("FULL&#92;n");
                }
                break;
            }
            case 2: {
                double x = 0.0;
                if (scanf("%lf", &amp;x) != 1) {
                    return 0;
                }
                int pos = searchValue(a, n, x);
                if (pos &gt;= 0) {
                    printf("FOUND %.2f at %d&#92;n", x, pos);
                } else {
                    printf("NOT_FOUND %.2f&#92;n", x);
                }
                break;
            }
            case 3: {
                double x = 0.0;
                if (scanf("%lf", &amp;x) != 1) {
                    return 0;
                }
                if (removeFirst(a, &amp;n, x)) {
                    printf("REMOVED_FIRST %.2f (n=%d)&#92;n", x, n);
                } else {
                    printf("NOT_FOUND %.2f&#92;n", x);
                }
                break;
            }
            case 4: {
                double x = 0.0;
                if (scanf("%lf", &amp;x) != 1) {
                    return 0;
                }
                int cnt = removeAll(a, &amp;n, x);
                if (cnt &gt; 0) {
                    printf("REMOVED_ALL %.2f count=%d (n=%d)&#92;n", x, cnt, n);
                } else {
                    printf("NOT_FOUND %.2f&#92;n", x);
                }
                break;
            }
            case 5:
                printf("STORED: ");
                printArray(a, n);
                printf("&#92;n");
                break;
            case 6:
                printf("ASC: ");
                printSorted(a, n, 0);
                printf("&#92;n");
                break;
            case 7:
                printf("DESC: ");
                printSorted(a, n, 1);
                printf("&#92;n");
                break;
            case 8: {
                double lo = 0.0, hi = 0.0;
                if (scanf("%lf %lf", &amp;lo, &amp;hi) != 2) {
                    return 0;
                }
                printf("RANGE [%.2f, %.2f]: ", lo, hi);
                printInRange(a, n, lo, hi);
                printf("&#92;n");
                break;
            }
            default:
                break;
        }
    }

    return 0;
}

int addValue(double a[], int *pn, double x) {
    /* TODO 1: neu *pn &gt;= MAX_SIZE tra 0; nguoc lai ghi a[*pn] = x; (*pn)++; tra 1 */
    (void)a;
    (void)pn;
    (void)x;
    return 0;
}

int searchValue(const double a[], int n, double x) {
    /* TODO 2: tim tuyen tinh so thuc bang fabs(a[i] - x) &lt; EPS (KHONG dung ==) */
    (void)a;
    (void)n;
    (void)x;
    return -1;
}

int removeFirst(double a[], int *pn, double x) {
    /* TODO 3: dung lai searchValue; neu thay thi don trai a[i] = a[i + 1], (*pn)--, tra 1 */
    (void)a;
    (void)pn;
    (void)x;
    return 0;
}

int removeAll(double a[], int *pn, double x) {
    /* TODO 4: xoa MOI ban sao khop fabs(a[i] - x) &lt; EPS;
       CHI tang i khi KHONG xoa (tranh bo sot 2 phan tu trung nam lien nhau!) */
    (void)a;
    (void)pn;
    (void)x;
    return 0;
}

void printArray(const double a[], int n) {
    if (n == 0) {
        printf("(empty)");
        return;
    }
    for (int i = 0; i &lt; n; i++) {
        if (i &gt; 0) {
            printf(" ");
        }
        printf("%.2f", a[i]);
    }
}

void printSorted(const double a[], int n, int desc) {
    /* TODO 5: chep a sang mang tam temp[MAX_SIZE], sap tang (desc == 0) hoac giam (desc != 0),
       roi goi printArray(temp, n) — TUYET DOI khong sua mang a goc */
    (void)a;
    (void)n;
    (void)desc;
}

void printInRange(const double a[], int n, double lo, double hi) {
    /* TODO 6: in cac phan tu trong [lo - EPS, hi + EPS] theo dung thu tu luu;
       neu khong co phan tu nao in "(none)" */
    (void)a;
    (void)n;
    (void)lo;
    (void)hi;
}
EOF
cat &gt; q4.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;

#define MAX_R 20
#define MAX_C 20

void inputMatrix(int g[][MAX_C], int r, int c);
void printMatrix(const int g[][MAX_C], int r, int c);
int sumMatrix(const int g[][MAX_C], int r, int c);
void computeRowSums(const int g[][MAX_C], int r, int c, int outSums[]);
void computeColSums(const int g[][MAX_C], int r, int c, int outSums[]);
int findMaxCell(const int g[][MAX_C], int r, int c, int *outRow, int *outCol);
void transposeMatrix(const int src[][MAX_C], int dst[][MAX_C], int r, int c);

int main(void) {
    int r = 0, c = 0;
    int grid[MAX_R][MAX_C];
    int trans[MAX_C][MAX_R];
    int rowSums[MAX_R];
    int colSums[MAX_C];

    if (scanf("%d %d", &amp;r, &amp;c) != 2 || r &lt; 1 || r &gt; MAX_R || c &lt; 1 || c &gt; MAX_C) {
        return 1;
    }

    inputMatrix(grid, r, c);

    printf("MATRIX %dx%d:&#92;n", r, c);
    printMatrix(grid, r, c);

    printf("TOTAL: %d&#92;n", sumMatrix(grid, r, c));

    computeRowSums(grid, r, c, rowSums);
    printf("ROW_SUMS:");
    for (int i = 0; i &lt; r; i++) {
        printf(" %d", rowSums[i]);
    }
    printf("&#92;n");

    computeColSums(grid, r, c, colSums);
    printf("COL_SUMS:");
    for (int j = 0; j &lt; c; j++) {
        printf(" %d", colSums[j]);
    }
    printf("&#92;n");

    int maxR = 0, maxC = 0;
    int maxVal = findMaxCell(grid, r, c, &amp;maxR, &amp;maxC);
    printf("MAX_CELL: %d at (%d, %d)&#92;n", maxVal, maxR, maxC);

    transposeMatrix(grid, trans, r, c);
    printf("TRANSPOSE %dx%d:&#92;n", c, r);
    printMatrix(trans, c, r);

    return 0;
}

void inputMatrix(int g[][MAX_C], int r, int c) {
    /* TODO 1: hai vong lap long nhau (hang i truoc, cot j sau) doc &amp;g[i][j] */
    (void)g;
    (void)r;
    (void)c;
}

void printMatrix(const int g[][MAX_C], int r, int c) {
    /* TODO 2: in moi phan tu bang "%5d", het hang thi printf("&#92;n") */
    (void)g;
    (void)r;
    (void)c;
}

int sumMatrix(const int g[][MAX_C], int r, int c) {
    /* TODO 3: cong tat ca r * c phan tu va tra ve tong */
    (void)g;
    (void)r;
    (void)c;
    return 0;
}

void computeRowSums(const int g[][MAX_C], int r, int c, int outSums[]) {
    /* TODO 4: tinh tong tung hang i luu vao outSums[i] */
    (void)g;
    (void)r;
    (void)c;
    (void)outSums;
}

void computeColSums(const int g[][MAX_C], int r, int c, int outSums[]) {
    /* TODO 5: tinh tong tung cot j luu vao outSums[j] */
    (void)g;
    (void)r;
    (void)c;
    (void)outSums;
}

int findMaxCell(const int g[][MAX_C], int r, int c, int *outRow, int *outCol) {
    /* TODO 6: khoi tao best = g[0][0], *outRow = 0, *outCol = 0;
       duyet theo hang (row-major), chi cap nhat khi g[i][j] &gt; best (ngat) */
    (void)g;
    (void)r;
    (void)c;
    *outRow = 0;
    *outCol = 0;
    return 0;
}

void transposeMatrix(const int src[][MAX_C], int dst[][MAX_C], int r, int c) {
    /* TODO 7: chuyen vi src (r x c) sang dst (c x r): dst[j][i] = src[i][j] */
    (void)src;
    (void)dst;
    (void)r;
    (void)c;
}
EOF
cat &gt; q5.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;math.h&gt;

#define MAX_ITEMS 50
#define EPS 1e-9

typedef struct {
    int day;
    int month;
    int year;
} DueDate;

typedef struct {
    int id;
    char category[20];
    char name[40];
    DueDate checkedDate;
    double value;
} Equipment;

void clearLine(void);
void inputEquipment(Equipment arr[], int n);
int findById(const Equipment arr[], int n, int targetId);
void adjustValue(Equipment *eq, double delta);
void sortByValueDesc(Equipment arr[], int n);
void printOne(const Equipment *eq);
void printAll(const Equipment arr[], int n);
int printExpensive(const Equipment arr[], int n, double threshold);

int main(void) {
    int n = 0;
    Equipment items[MAX_ITEMS];

    if (scanf("%d", &amp;n) != 1 || n &lt; 1 || n &gt; MAX_ITEMS) {
        return 1;
    }
    clearLine();

    inputEquipment(items, n);

    int targetId = 0;
    double deltaValue = 0.0;
    double minValue = 0.0;
    if (scanf("%d %lf %lf", &amp;targetId, &amp;deltaValue, &amp;minValue) != 3) {
        return 1;
    }

    int idx = findById(items, n, targetId);
    if (idx &gt;= 0) {
        adjustValue(&amp;items[idx], deltaValue);
        printf("UPDATED: id=%d new_value=%.2f&#92;n", items[idx].id, items[idx].value);
    } else {
        printf("UPDATED: NOT_FOUND&#92;n");
    }

    sortByValueDesc(items, n);

    printf("SORTED_INVENTORY:&#92;n");
    printAll(items, n);

    printf("ABOVE %.2f:&#92;n", minValue);
    int aboveCount = printExpensive(items, n, minValue);
    if (aboveCount == 0) {
        printf("(none)&#92;n");
    }
    printf("ABOVE_COUNT: %d&#92;n", aboveCount);

    return 0;
}

void clearLine(void) {
    int c;
    while ((c = getchar()) != '&#92;n' &amp;&amp; c != EOF) {
    }
}

void inputEquipment(Equipment arr[], int n) {
    /* TODO 1: doc lan luot id (+ clearLine), category ("%19[^&#92;n]" khong &amp;, + clearLine),
       name ("%39[^&#92;n]" khong &amp;, + clearLine), checkedDate (day month year),
       value ("%lf", + clearLine) */
    (void)arr;
    (void)n;
}

int findById(const Equipment arr[], int n, int targetId) {
    /* TODO 2: tim tuyen tinh theo arr[i].id == targetId; tra chi so hoac -1 */
    (void)arr;
    (void)n;
    (void)targetId;
    return -1;
}

void adjustValue(Equipment *eq, double delta) {
    /* TODO 3: cong delta vao eq-&gt;value qua con tro struct */
    (void)eq;
    (void)delta;
}

void sortByValueDesc(Equipment arr[], int n) {
    /* TODO 4: Selection Sort theo value GIAM DAN; neu bang nhau (fabs &lt;= EPS) thi id TANG DAN;
       hoan doi nguyen struct bang Equipment tmp = arr[i]; */
    (void)arr;
    (void)n;
}

void printOne(const Equipment *eq) {
    /* TODO 5: in 1 dong dung khuon:
       "%-5d | %-12s | %-22s | %02d/%02d/%04d | %8.2f&#92;n" bang toan tu -&gt; */
    (void)eq;
}

void printAll(const Equipment arr[], int n) {
    for (int i = 0; i &lt; n; i++) {
        printOne(&amp;arr[i]);
    }
}

int printExpensive(const Equipment arr[], int n, double threshold) {
    /* TODO 6: in cac thiet bi co arr[i].value &gt; threshold (so sanh NGAT &gt;) va tra ve so luong */
    (void)arr;
    (void)n;
    (void)threshold;
    return 0;
}
EOF
cat &gt; q6.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

#define MAX_NODES 30
#define MAX_CODES 30

typedef struct {
    int id;
    char label[24];
    int reading;
} SensorNode

void applyOffset(SensorNode *p, int offset) {
    *p.reading += offset;
}

void applyCalibration(SensorNode s, int delta) {
    s.reading += delta;
}

int sumReadings(const int arr[], int n) {
    int len = (int)(sizeof(arr) / sizeof(arr[0]));
    int total = 0;
    for (int i = 0; i &lt; len; i++) {
        total += arr[i];
    }
    return total;
}

void purgeCode(int arr[], int *pn, int target) {
    for (int i = 0; i &lt; *pn; i++) {
        if (arr[i] == target) {
            for (int j = i; j &lt; *pn - 1; j++) {
                arr[j] = arr[j + 1];
            }
            (*pn)--;
        }
    }
}

int main(void) {
    int n = 0;
    SensorNode nodes[MAX_NODES];
    int readings[MAX_NODES];

    if (scanf("%d", &amp;n) != 1 || n &lt; 1 || n &gt; MAX_NODES) {
        return 1;
    }
    for (int i = 0; i &lt; n; i++) {
        if (scanf("%d %23s %d", &amp;nodes[i].id, nodes[i].label, &amp;nodes[i].reading) != 3) {
            return 1;
        }
    }

    int offset = 0, calDelta = 0;
    if (scanf("%d %d", &amp;offset, &amp;calDelta) != 2) {
        return 1;
    }

    applyOffset(&amp;nodes[0], offset);
    if (nodes[0].reading &gt;= 0) {
        nodes[0].label = "CALIBRATED";
    } else {
        nodes[0].label = "CHECK";
    }

    for (int i = 0; i &lt; n; i++) {
        applyCalibration(nodes[i], calDelta);
        readings[i] = nodes[i].reading;
    }

    int m = 0, badCode = 0;
    int codes[MAX_CODES];
    if (scanf("%d", &amp;m) != 1 || m &lt; 1 || m &gt; MAX_CODES) {
        return 1;
    }
    for (int i = 0; i &lt; m; i++) {
        if (scanf("%d", &amp;codes[i]) != 1) {
            return 1;
        }
    }
    if (scanf("%d", &amp;badCode) != 1) {
        return 1;
    }

    purgeCode(codes, &amp;m, badCode);

    printf("NODES:&#92;n");
    for (int i = 0; i &lt; n; i++) {
        printf("%d %s %d&#92;n", nodes[i].id, nodes[i].label, nodes[i].reading);
    }
    printf("READING_SUM: %d&#92;n", sumReadings(readings, n));
    printf("CLEAN_CODES (%d):", m);
    if (m == 0) {
        printf(" (empty)");
    } else {
        for (int i = 0; i &lt; m; i++) {
            printf(" %d", codes[i]);
        }
    }
    printf("&#92;n");

    return 0;
}
EOF
cat &gt; mem_probe.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;
#include &lt;stddef.h&gt;
#include &lt;string.h&gt;

typedef struct {
    char flagA;
    double value;
    char flagB;
} BadLayout;

typedef struct {
    double value;
    char flagA;
    char flagB;
} GoodLayout;

typedef struct {
    char name[16];
    int count;
} CounterItem;

static int decayedParamSize(int arr[]) {
    /* Co y do kich thuoc tham so mang bi suy bien thanh con tro */
    int *p = arr;
    return (int)sizeof(p);
}

static void bumpByValue(CounterItem item) {
    item.count += 10;
    strcpy(item.name, "CHANGED");
}

static void bumpByPointer(CounterItem *item) {
    item-&gt;count += 10;
    strcpy(item-&gt;name, "CHANGED");
}

int main(void) {
    printf("=== [1] Array decay (main vs function parameter) ===&#92;n");
    int a[10] = {10, 20, 30, 40, 50, 60, 70, 80, 90, 100};
    int sizeInMain = (int)sizeof(a);
    int elemSize = (int)sizeof(a[0]);
    int paramSize = decayedParamSize(a);
    printf("sizeof(a) in main    = %d bytes (%d elements)&#92;n", sizeInMain, sizeInMain / elemSize);
    printf("sizeof(int*) in func = %d bytes (WRONG count = %d)&#92;n", paramSize, paramSize / elemSize);
    printf("DECAY_PROVED         = %s&#92;n&#92;n", (paramSize &lt; sizeInMain) ? "YES" : "NO");

    printf("=== [2] Static 2D matrix row-major layout (int m[3][5]) ===&#92;n");
    int m[3][5] = {
        {1, 7, 6, 3, 7},
        {2, -9, 2, 5, 8},
        {-5, 40, 0, 5, 9}
    };
    int rowStride = (int)((char *)(m + 1) - (char *)m);
    int elemStride = (int)((char *)(m[0] + 1) - (char *)m[0]);
    int allMatch = 1;
    for (int i = 0; i &lt; 3; i++) {
        for (int j = 0; j &lt; 5; j++) {
            long realOff = (long)((char *)&amp;m[i][j] - (char *)m);
            /* TODO 4B-1: Thay -1 bang cong thuc do lech row-major (tinh theo byte)
             *            cua o m[i][j] trong ma tran 3x5 kieu int (so cot = 5).
             *            Khi viet dung, ROW_MAJOR_MATCH se doi tu NO sang YES. */
            long formulaOff = -1;
            if (realOff != formulaOff) {
                allMatch = 0;
            }
        }
    }
    printf("sizeof(m)=%d  row_stride=%d bytes  elem_stride=%d bytes&#92;n",
           (int)sizeof(m), rowStride, elemStride);
    printf("m[1][3]=%d  *(*(m+1)+3)=%d  offset(1,3)=%ld bytes&#92;n",
           m[1][3], *(*(m + 1) + 3), (long)((char *)&amp;m[1][3] - (char *)m));
    printf("ROW_MAJOR_MATCH      = %s&#92;n&#92;n", allMatch ? "YES" : "NO");

    printf("=== [3] Dynamic 2D matrix (int **dm, row+1 calloc) ===&#92;n");
    int rows = 3, cols = 5;
    int **dm = (int **)calloc((size_t)rows, sizeof(int *));
    if (dm == NULL) {
        return 1;
    }
    int zeroInitOk = 1;
    for (int i = 0; i &lt; rows; i++) {
        dm[i] = (int *)calloc((size_t)cols, sizeof(int));
        if (dm[i] == NULL) {
            for (int k = 0; k &lt; i; k++) {
                free(dm[k]);
            }
            free(dm);
            return 1;
        }
        for (int j = 0; j &lt; cols; j++) {
            if (dm[i][j] != 0) {
                zeroInitOk = 0;
            }
            dm[i][j] = i * 10 + j;
        }
    }
    /* Chuan C11: moi dm[i] la 1 khoi Heap doc lap, KHONG lay (char *)dm[1] - (char *)dm[0] (UB).
     * Chi kiem tra cac phep hop le: dm[i] != NULL, doc lai dung i*10+j, cac hang khac dia chi, va free dung thu tu. */
    int cellsOk = 0;
    /* TODO 4B-2: Dat cellsOk = 1, sau do duyet toan bo i = 0..rows-1, j = 0..cols-1:
     *            neu dm[i] == NULL hoac dm[i][j] != i * 10 + j thi dat cellsOk = 0.
     *            Khi viet dung, DYNAMIC_2D_OK se doi tu NO sang YES. */
    int distinctRows = (dm[0] != dm[1] &amp;&amp; dm[1] != dm[2] &amp;&amp; dm[0] != dm[2]);
    int inRowStride = (int)((char *)(dm[1] + 1) - (char *)dm[1]);
    printf("dm[1][3]=%d  sizeof(dm)=%d (pointer!)  in_row_stride=%d bytes  rows_distinct=%s&#92;n",
           dm[1][3], (int)sizeof(dm), inRowStride, distinctRows ? "YES" : "NO");
    int freedRows = 0;
    for (int i = 0; i &lt; rows; i++) {
        free(dm[i]);
        dm[i] = NULL;
        freedRows++;
    }
    free(dm);
    dm = NULL;
    int dynamic2dOk = (zeroInitOk &amp;&amp; cellsOk &amp;&amp; distinctRows &amp;&amp; inRowStride == (int)sizeof(int) &amp;&amp; freedRows == rows &amp;&amp; dm == NULL);
    printf("DYNAMIC_2D_OK        = %s&#92;n&#92;n", dynamic2dOk ? "YES" : "NO");

    printf("=== [4] Struct padding &amp; field ordering (offsetof) ===&#92;n");
    printf("BadLayout  {char, double, char}: sizeof=%d  offsets=(%d, %d, %d)&#92;n",
           (int)sizeof(BadLayout),
           (int)offsetof(BadLayout, flagA),
           (int)offsetof(BadLayout, value),
           (int)offsetof(BadLayout, flagB));
    printf("GoodLayout {double, char, char}: sizeof=%d  offsets=(%d, %d, %d)&#92;n",
           (int)sizeof(GoodLayout),
           (int)offsetof(GoodLayout, value),
           (int)offsetof(GoodLayout, flagA),
           (int)offsetof(GoodLayout, flagB));
    printf("REORDER_SAVES_BYTES  = %s&#92;n&#92;n", (sizeof(GoodLayout) &lt; sizeof(BadLayout)) ? "YES" : "NO");

    printf("=== [5] Struct copy (=) &amp; pass-by-value vs pass-by-pointer ===&#92;n");
    CounterItem orig = {"LabA", 5};
    CounterItem copy = orig;
    copy.count = 99;
    printf("After copy=orig; copy.count=99 -&gt; orig=%s/%d  copy=%s/%d&#92;n",
           orig.name, orig.count, copy.name, copy.count);
    bumpByValue(orig);
    printf("After bumpByValue(orig)        -&gt; orig=%s/%d&#92;n", orig.name, orig.count);
    int valueProtected = (orig.count == 5 &amp;&amp; strcmp(orig.name, "LabA") == 0);
    bumpByPointer(&amp;orig);
    printf("After bumpByPointer(&amp;orig)     -&gt; orig=%s/%d&#92;n", orig.name, orig.count);
    int ptrUpdated = (orig.count == 15 &amp;&amp; strcmp(orig.name, "CHANGED") == 0);
    printf("STRUCT_SEMANTICS_OK  = %s&#92;n", (valueProtected &amp;&amp; ptrUpdated) ? "YES" : "NO");

    return 0;
}
EOF
cat &gt; tests/q1-1.in &lt;&lt;'EOF'
3 -5 8 1 -2 7 0
3
12 0 -4
EOF
cat &gt; tests/q1-1.ans &lt;&lt;'EOF'
INITIAL_COUNT: 6
INITIAL_MAX: 8
INITIAL_ARRAY: 3 -5 8 1 -2 7
INITIAL_REVERSE: 7 -2 1 8 -5 3
INITIAL_EVEN: 8 -2
RESIZE: 6 -&gt; 9
UPDATED_ARRAY: 3 -5 8 1 -2 7 12 0 -4
UPDATED_MAX: 12
EOF
cat &gt; tests/q1-2.in &lt;&lt;'EOF'
-15 -3 -27 -8 -1 0
0
EOF
cat &gt; tests/q1-2.ans &lt;&lt;'EOF'
INITIAL_COUNT: 5
INITIAL_MAX: -1
INITIAL_ARRAY: -15 -3 -27 -8 -1
INITIAL_REVERSE: -1 -8 -27 -3 -15
INITIAL_EVEN: -8
RESIZE: SKIPPED
EOF
cat &gt; tests/q1-3.in &lt;&lt;'EOF'
0
2
-6 9
EOF
cat &gt; tests/q1-3.ans &lt;&lt;'EOF'
INITIAL_COUNT: 0
INITIAL_MAX: NONE
INITIAL_ARRAY: (empty)
INITIAL_REVERSE: (empty)
INITIAL_EVEN: (none)
RESIZE: 0 -&gt; 2
UPDATED_ARRAY: -6 9
UPDATED_MAX: 9
EOF
cat &gt; tests/q2-1.in &lt;&lt;'EOF'
8
105 102 108 102 101 109 102 104
102 108
EOF
cat &gt; tests/q2-1.ans &lt;&lt;'EOF'
ORIGINAL: 105 102 108 102 101 109 102 104
LINEAR_FIRST: idx=1 cmp=2
LINEAR_LAST: idx=6 cmp=2
SORTED: 101 102 102 102 104 105 108 109
BUBBLE_MATCH: YES
SELECTION: cmp=28 swap=5
BUBBLE_OPT: cmp=27 swap=13 passes=6
BINARY_ON_SORTED: idx=6 probes=3
EOF
cat &gt; tests/q2-2.in &lt;&lt;'EOF'
6
10 20 30 40 50 60
40 35
EOF
cat &gt; tests/q2-2.ans &lt;&lt;'EOF'
ORIGINAL: 10 20 30 40 50 60
LINEAR_FIRST: idx=3 cmp=4
LINEAR_LAST: idx=3 cmp=3
SORTED: 10 20 30 40 50 60
BUBBLE_MATCH: YES
SELECTION: cmp=15 swap=0
BUBBLE_OPT: cmp=5 swap=0 passes=1
BINARY_ON_SORTED: idx=-1 probes=3
EOF
cat &gt; tests/q2-3.in &lt;&lt;'EOF'
5
50 40 30 20 10
99 10
EOF
cat &gt; tests/q2-3.ans &lt;&lt;'EOF'
ORIGINAL: 50 40 30 20 10
LINEAR_FIRST: idx=-1 cmp=5
LINEAR_LAST: idx=-1 cmp=5
SORTED: 10 20 30 40 50
BUBBLE_MATCH: YES
SELECTION: cmp=10 swap=2
BUBBLE_OPT: cmp=10 swap=10 passes=4
BINARY_ON_SORTED: idx=0 probes=2
EOF
cat &gt; tests/q3-1.in &lt;&lt;'EOF'
1 4.50
1 3.30
1 3.30
1 3.30
1 1.20
1 5.00
5
6
7
5
2 3.30
3 3.30
5
4 3.30
5
8 1.50 5.00
0
EOF
cat &gt; tests/q3-1.ans &lt;&lt;'EOF'
ADDED 4.50 (n=1)
ADDED 3.30 (n=2)
ADDED 3.30 (n=3)
ADDED 3.30 (n=4)
ADDED 1.20 (n=5)
ADDED 5.00 (n=6)
STORED: 4.50 3.30 3.30 3.30 1.20 5.00
ASC: 1.20 3.30 3.30 3.30 4.50 5.00
DESC: 5.00 4.50 3.30 3.30 3.30 1.20
STORED: 4.50 3.30 3.30 3.30 1.20 5.00
FOUND 3.30 at 1
REMOVED_FIRST 3.30 (n=5)
STORED: 4.50 3.30 3.30 1.20 5.00
REMOVED_ALL 3.30 count=2 (n=3)
STORED: 4.50 1.20 5.00
RANGE [1.50, 5.00]: 4.50 5.00
QUIT
EOF
cat &gt; tests/q3-2.in &lt;&lt;'EOF'
1 1.10
1 2.20
1 3.30
1 4.40
1 5.50
1 6.60
1 7.70
1 8.80
1 9.90
2 9.99
3 9.99
8 10.00 20.00
5
9
EOF
cat &gt; tests/q3-2.ans &lt;&lt;'EOF'
ADDED 1.10 (n=1)
ADDED 2.20 (n=2)
ADDED 3.30 (n=3)
ADDED 4.40 (n=4)
ADDED 5.50 (n=5)
ADDED 6.60 (n=6)
ADDED 7.70 (n=7)
ADDED 8.80 (n=8)
FULL
NOT_FOUND 9.99
NOT_FOUND 9.99
RANGE [10.00, 20.00]: (none)
STORED: 1.10 2.20 3.30 4.40 5.50 6.60 7.70 8.80
QUIT
EOF
cat &gt; tests/q3-3.in &lt;&lt;'EOF'
5
6
8 0.00 5.00
3 2.50
4 2.50
1 2.50
1 4.25
3 4.25
5
4 2.50
5
0
EOF
cat &gt; tests/q3-3.ans &lt;&lt;'EOF'
STORED: (empty)
ASC: (empty)
RANGE [0.00, 5.00]: (none)
NOT_FOUND 2.50
NOT_FOUND 2.50
ADDED 2.50 (n=1)
ADDED 4.25 (n=2)
REMOVED_FIRST 4.25 (n=1)
STORED: 2.50
REMOVED_ALL 2.50 count=1 (n=0)
STORED: (empty)
QUIT
EOF
cat &gt; tests/q4-1.in &lt;&lt;'EOF'
2 3
12 -4 18
7 25 10
EOF
cat &gt; tests/q4-1.ans &lt;&lt;'EOF'
MATRIX 2x3:
   12   -4   18
    7   25   10
TOTAL: 68
ROW_SUMS: 26 42
COL_SUMS: 19 21 28
MAX_CELL: 25 at (1, 1)
TRANSPOSE 3x2:
   12    7
   -4   25
   18   10
EOF
cat &gt; tests/q4-2.in &lt;&lt;'EOF'
3 3
-12 -3 -9
-20 -7 -5
-15 -4 -3
EOF
cat &gt; tests/q4-2.ans &lt;&lt;'EOF'
MATRIX 3x3:
  -12   -3   -9
  -20   -7   -5
  -15   -4   -3
TOTAL: -78
ROW_SUMS: -24 -32 -22
COL_SUMS: -47 -14 -17
MAX_CELL: -3 at (0, 1)
TRANSPOSE 3x3:
  -12  -20  -15
   -3   -7   -4
   -9   -5   -3
EOF
cat &gt; tests/q4-3.in &lt;&lt;'EOF'
1 4
100 -5 0 42
EOF
cat &gt; tests/q4-3.ans &lt;&lt;'EOF'
MATRIX 1x4:
  100   -5    0   42
TOTAL: 137
ROW_SUMS: 137
COL_SUMS: 100 -5 0 42
MAX_CELL: 100 at (0, 0)
TRANSPOSE 4x1:
  100
   -5
    0
   42
EOF
cat &gt; tests/q5-1.in &lt;&lt;'EOF'
4
1001
Test Bench
Rigol DS1054Z Scope
15 11 2026
450.20
1002
Power Unit
Keysight DC Supply
03 09 2026
420.00
1003
Micro Kit
ESP32 Dev Board Pack
28 10 2026
125.60
1004
Logic Tool
Saleae Logic Pro 8
09 12 2026
500.00
1002 120.25 500.00
EOF
cat &gt; tests/q5-1.ans &lt;&lt;'EOF'
UPDATED: id=1002 new_value=540.25
SORTED_INVENTORY:
1002  | Power Unit   | Keysight DC Supply     | 03/09/2026 |   540.25
1004  | Logic Tool   | Saleae Logic Pro 8     | 09/12/2026 |   500.00
1001  | Test Bench   | Rigol DS1054Z Scope    | 15/11/2026 |   450.20
1003  | Micro Kit    | ESP32 Dev Board Pack   | 28/10/2026 |   125.60
ABOVE 500.00:
1002  | Power Unit   | Keysight DC Supply     | 03/09/2026 |   540.25
ABOVE_COUNT: 1
EOF
cat &gt; tests/q5-2.in &lt;&lt;'EOF'
3
205
Sensor Kit
Thermal Camera Mini
12 08 2026
300.00
201
Sensor Kit
Lidar Scanner V2
05 07 2026
300.00
203
Cable Pack
USB-C Analyzer Set
19 06 2026
85.40
999 50.00 900.00
EOF
cat &gt; tests/q5-2.ans &lt;&lt;'EOF'
UPDATED: NOT_FOUND
SORTED_INVENTORY:
201   | Sensor Kit   | Lidar Scanner V2       | 05/07/2026 |   300.00
205   | Sensor Kit   | Thermal Camera Mini    | 12/08/2026 |   300.00
203   | Cable Pack   | USB-C Analyzer Set     | 19/06/2026 |    85.40
ABOVE 900.00:
(none)
ABOVE_COUNT: 0
EOF
cat &gt; tests/q5-3.in &lt;&lt;'EOF'
1
301
Meter
Fluke 117 Multimeter
01 12 2026
220.00
301 -20.00 150.00
EOF
cat &gt; tests/q5-3.ans &lt;&lt;'EOF'
UPDATED: id=301 new_value=200.00
SORTED_INVENTORY:
301   | Meter        | Fluke 117 Multimeter   | 01/12/2026 |   200.00
ABOVE 150.00:
301   | Meter        | Fluke 117 Multimeter   | 01/12/2026 |   200.00
ABOVE_COUNT: 1
EOF
cat &gt; tests/q6-1.in &lt;&lt;'EOF'
3
101 NODE_A 40
102 NODE_B 25
103 NODE_C 20
10 5
7
10 99 99 20 99 30 99
99
EOF
cat &gt; tests/q6-1.ans &lt;&lt;'EOF'
NODES:
101 CALIBRATED 55
102 NODE_B 30
103 NODE_C 25
READING_SUM: 110
CLEAN_CODES (3): 10 20 30
EOF
cat &gt; tests/q6-2.in &lt;&lt;'EOF'
4
201 MAIN_S 30
202 SUB_1 12
203 SUB_2 8
204 SUB_3 15
-50 -2
5
7 7 7 7 7
7
EOF
cat &gt; tests/q6-2.ans &lt;&lt;'EOF'
NODES:
201 CHECK -22
202 SUB_1 10
203 SUB_2 6
204 SUB_3 13
READING_SUM: 7
CLEAN_CODES (0): (empty)
EOF
cat &gt; tests/q6-3.in &lt;&lt;'EOF'
2
301 ALPHA 0
302 BETA 5
0 10
4
1 2 3 4
8
EOF
cat &gt; tests/q6-3.ans &lt;&lt;'EOF'
NODES:
301 CALIBRATED 10
302 BETA 15
READING_SUM: 25
CLEAN_CODES (4): 1 2 3 4
EOF
chmod +x cham.sh</code></pre>

<p><strong>Cách làm trên Windows nếu chưa cài Git Bash (Dev-C++ / Command Prompt):</strong> Tạo thư mục <code>khoi-dau</code> và thư mục con <code>tests</code> bên trong, rồi mở Dev-C++ hoặc Notepad tạo từng tệp <code>.c</code>, <code>.in</code>, <code>.ans</code> và dán đúng phần nội dung nằm giữa <code>&lt;&lt;'EOF'</code> và <code>EOF</code> ở khối trên. Biên dịch bằng Dev-C++ (bật <code>-std=c11 -Wall -Wextra</code> trong Compiler Options) hoặc Command Prompt (<code>gcc -std=c11 -Wall -Wextra -o q1.exe q1.c -lm</code>), chạy <code>q1.exe &lt; tests&#92;q1-1.in</code> rồi đối chiếu từng dòng bằng mắt với tệp <code>tests&#92;q1-1.ans</code>.</p>

<h3>🛠 Các nhiệm vụ</h3>
<p>Làm lần lượt từ Nhiệm vụ 1 đến Nhiệm vụ 6 ngay trong thư mục <code>khoi-dau/</code>. Xong câu nào chạy <code>bash cham.sh qN</code> chấm câu đó ngay rồi mới sang câu kế tiếp.</p>

<h4>Nhiệm vụ 1 — Mảng 1 chiều động: nhập canh <code>0</code>, tìm max an toàn số âm &amp; nới rộng bằng <code>realloc</code> (<code>q1.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Luyện trọn bộ kỹ năng mảng 1 chiều ở <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-0a-slides-mang-mot-chieu">8.0a (slide 1–24)</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-1-mang-1-chieu">8.1</a>: nhập dừng bằng giá trị canh (sentinel) <code>0</code> qua tham số con trỏ <code>int *pn</code> với lệnh <code>a[(*pn)++] = x</code>, vá lỗi mảng rỗng (<code>n == 0</code>) và lỗi mảng toàn số âm (<code>best = *a</code> thay vì <code>0</code>), cấp phát Heap vừa khít bằng <code>calloc</code>, nới rộng an toàn bằng <code>realloc</code> qua biến tạm <code>tmp</code>, và nhập riêng phần đuôi mới vào <code>arr + n</code> bằng số học con trỏ (pointer arithmetic).</p>
<p><strong>Đặc tả I/O chính xác:</strong></p>
<ul>
<li><strong>Dữ liệu vào:</strong> Dòng 1 gồm dãy số nguyên kết thúc bởi số canh <code>0</code> (số <code>0</code> dùng để dừng Đợt 1 và <em>không</em> được lưu vào mảng; tối đa <code>100</code> phần tử trước số <code>0</code>). Dòng 2 là số nguyên <code>extra</code> (<code>&gt;= 0</code>, số phần tử cảm biến gửi bổ sung). Nếu <code>extra &gt; 0</code>, Dòng 3 chứa đúng <code>extra</code> số nguyên (đợt bổ sung này <em>được phép</em> chứa số <code>0</code> hoặc số âm).</li>
<li><strong>Dữ liệu ra:</strong> In <code>INITIAL_COUNT: &lt;n&gt;</code>, <code>INITIAL_MAX: &lt;max hoặc NONE&gt;</code>, <code>INITIAL_ARRAY: &lt;các phần tử hoặc (empty)&gt;</code>, <code>INITIAL_REVERSE: &lt;ngược lại hoặc (empty)&gt;</code>, <code>INITIAL_EVEN: &lt;các số chẵn hoặc (none)&gt;</code> (các số cách nhau đúng 1 dấu cách, không thừa dấu cách cuối dòng). Sang Đợt 2: nếu <code>extra &lt;= 0</code> in <code>RESIZE: SKIPPED</code>; ngược lại nới mảng động lên <code>n + extra</code> bằng <code>realloc</code> qua biến tạm, gọi <code>inputTail(arr + n, extra)</code>, rồi in <code>RESIZE: &lt;cũ&gt; -&gt; &lt;mới&gt;</code>, <code>UPDATED_ARRAY: ...</code>, <code>UPDATED_MAX: &lt;max&gt;</code>. Luôn gọi <code>free(arr)</code> trước khi kết thúc.</li>
</ul>
<p><strong>Dữ liệu vào mẫu (<code>tests/q1-1.in</code>) và output mong đợi:</strong></p>
<pre><code class="language-text">3 -5 8 1 -2 7 0
3
12 0 -4</code></pre>
<div class="out">INITIAL_COUNT: 6
INITIAL_MAX: 8
INITIAL_ARRAY: 3 -5 8 1 -2 7
INITIAL_REVERSE: 7 -2 1 8 -5 3
INITIAL_EVEN: 8 -2
RESIZE: 6 -&gt; 9
UPDATED_ARRAY: 3 -5 8 1 -2 7 12 0 -4
UPDATED_MAX: 12</div>
<p><strong>Ca biên 2 — toàn số âm &amp; không nới rộng (<code>tests/q1-2.in</code>):</strong></p>
<pre><code class="language-text">-15 -3 -27 -8 -1 0
0</code></pre>
<div class="out">INITIAL_COUNT: 5
INITIAL_MAX: -1
INITIAL_ARRAY: -15 -3 -27 -8 -1
INITIAL_REVERSE: -1 -8 -27 -3 -15
INITIAL_EVEN: -8
RESIZE: SKIPPED</div>
<p><strong>Ca biên 3 — gặp ngay số canh <code>0</code>, sau đó nới <code>0 -&gt; 2</code> (<code>tests/q1-3.in</code>):</strong></p>
<pre><code class="language-text">0
2
-6 9</code></pre>
<div class="out">INITIAL_COUNT: 0
INITIAL_MAX: NONE
INITIAL_ARRAY: (empty)
INITIAL_REVERSE: (empty)
INITIAL_EVEN: (none)
RESIZE: 0 -&gt; 2
UPDATED_ARRAY: -6 9
UPDATED_MAX: 9</div>
<p><strong>Lệnh tự chấm:</strong></p>
<pre><code class="language-bash">bash cham.sh q1</code></pre>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q1</code> in <code>[DAT]</code> cho cả 3 test <code>q1-1</code>, <code>q1-2</code>, <code>q1-3</code> với 0 cảnh báo, và các hàm đọc (<code>findMax</code>, <code>printForward</code>, <code>printReverse</code>, <code>printEven</code>) đều dùng tham số <code>const int *a</code> cùng biểu thức con trỏ <code>*(a + i)</code>.</p>

<h4>Nhiệm vụ 2 — So sánh tìm kiếm &amp; sắp xếp: Tuyến tính, Chọn, Nổi bọt có cờ &amp; Nhị phân (<code>q2.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Luyện trực tiếp <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-0b-slides-tim-kiem-sap-xep-ma-tran">8.0b (slide 25–34)</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-3-tim-sap-xep">8.3</a>. Thay vì chỉ thấy mảng đã sắp xếp, bạn gắn bộ đếm số phép so sánh (comparisons), số lần đổi chỗ (swaps), số lượt chạy (passes) và số lần dò nhị phân (probes) — thấy tận mắt vì sao Selection Sort ít đổi chỗ hơn còn Bubble Sort có cờ dừng ngay sau 1 lượt trên mảng đã sắp.</p>
<p><strong>Đặc tả I/O chính xác:</strong></p>
<ul>
<li><strong>Dữ liệu vào:</strong> Dòng 1: <code>n</code> (<code>1..100</code>). Dòng 2: <code>n</code> mã thẻ thiết bị (số nguyên). Dòng 3: hai số nguyên <code>keyLin</code> (tìm tuyến tính trên mảng gốc <code>orig</code>) và <code>keyBin</code> (tìm nhị phân trên mảng đã sắp <code>sel</code>).</li>
<li><strong>Yêu cầu thuật toán:</strong>
  <ul>
    <li><code>firstLinearSearch</code> (duyệt xuôi <code>0..n-1</code>) và <code>lastLinearSearch</code> (duyệt ngược <code>n-1..0</code>): tăng <code>(*cmpCount)++</code> mỗi phép so sánh; trả về chỉ số hoặc <code>-1</code>.</li>
    <li><code>ascSelectionSort</code>: tìm <code>minIndex</code> trong đoạn <code>i..n-1</code>, tăng <code>(*cmpCount)++</code> mỗi lần so sánh trong vòng trong, CHỈ đổi chỗ khi <code>minIndex &gt; i</code> và tăng <code>(*swapCount)++</code>.</li>
    <li><code>ascBubbleSortOpt</code>: viết đúng chiều slide trường (<code>j = n - 1</code> giảm về <code>i + 1</code>, đổi chỗ nếu <code>a[j] &lt; a[j - 1]</code>) CÓ cờ <code>swapped</code> để <code>break</code> sớm; tăng <code>(*passCount)++</code> ở đầu mỗi lượt ngoài, <code>(*cmpCount)++</code> mỗi phép so sánh, <code>(*swapCount)++</code> mỗi lần đổi chỗ.</li>
    <li><code>binarySearch</code> trên mảng đã sắp <code>sel[]</code>: <code>while (i &lt;= j)</code>, tính giữa chống tràn <code>c = i + (j - i) / 2</code>, tăng <code>(*probeCount)++</code> mỗi lần dò, cập nhật <code>j = c - 1</code> hoặc <code>i = c + 1</code>, trả về chỉ số hoặc <code>-1</code>.</li>
  </ul>
</li>
<li><strong>Lưu ý:</strong> Không sửa mảng <code>orig[]</code>; sắp xếp riêng hai bản sao <code>sel[]</code> và <code>bub[]</code> để dòng <code>BUBBLE_MATCH: YES</code> xác nhận cả hai thuật toán ra cùng kết quả.</li>
</ul>
<p><strong>Dữ liệu vào mẫu (<code>tests/q2-1.in</code>) và output mong đợi:</strong></p>
<pre><code class="language-text">8
105 102 108 102 101 109 102 104
102 108</code></pre>
<div class="out">ORIGINAL: 105 102 108 102 101 109 102 104
LINEAR_FIRST: idx=1 cmp=2
LINEAR_LAST: idx=6 cmp=2
SORTED: 101 102 102 102 104 105 108 109
BUBBLE_MATCH: YES
SELECTION: cmp=28 swap=5
BUBBLE_OPT: cmp=27 swap=13 passes=6
BINARY_ON_SORTED: idx=6 probes=3</div>
<p><strong>Ca mảng đã sắp sẵn (<code>tests/q2-2.in</code> — để ý <code>BUBBLE_OPT</code> chỉ tốn <code>passes=1</code> và <code>cmp=5</code> so với <code>cmp=15</code> của <code>SELECTION</code>):</strong></p>
<pre><code class="language-text">6
10 20 30 40 50 60
40 35</code></pre>
<div class="out">ORIGINAL: 10 20 30 40 50 60
LINEAR_FIRST: idx=3 cmp=4
LINEAR_LAST: idx=3 cmp=3
SORTED: 10 20 30 40 50 60
BUBBLE_MATCH: YES
SELECTION: cmp=15 swap=0
BUBBLE_OPT: cmp=5 swap=0 passes=1
BINARY_ON_SORTED: idx=-1 probes=3</div>
<p><strong>Lệnh tự chấm:</strong></p>
<pre><code class="language-bash">bash cham.sh q2</code></pre>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q2</code> qua cả 3 test (<code>q2-1</code> có giá trị trùng, <code>q2-2</code> mảng đã sắp + khoá nhị phân không tồn tại, <code>q2-3</code> mảng ngược cho thấy Selection chỉ đổi chỗ 2 lần so với 10 lần của Bubble) với <code>BUBBLE_MATCH: YES</code>.</p>

<h4>Nhiệm vụ 3 — Quản lý mảng số thực kiểu menu lệnh (CRUD) &amp; lọc khoảng (<code>q3.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Gộp trọn hai bài tổng hợp nặng ký nhất của <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-0b-slides-tim-kiem-sap-xep-ma-tran">8.0b (Case Study slide 35–44 &amp; Exercise 4 slide 45)</a> thành hàng đợi hiệu chuẩn điện áp LabFlow có máy chấm: thêm phần tử có chặn tràn sức chứa (<code>MAX_SIZE = 8</code>), tìm số thực bằng sai số <code>fabs(a[i] - x) &lt; EPS</code> (tránh lỗi <code>==</code> trên <code>double</code>), xoá đầu tiên bằng dồn trái, xoá tất cả không bỏ sót hai phần tử trùng đứng sát nhau, lọc theo đoạn <code>[lo, hi]</code>, và in tăng/giảm dần <strong>giữ nguyên thứ tự lưu</strong> nhờ mảng tạm.</p>
<p><strong>Đặc tả lệnh &amp; I/O chính xác:</strong></p>
<ul>
<li><strong>Các mã lệnh (đọc liên tục cho tới khi gặp số ngoài <code>1..8</code> hoặc <code>EOF</code>):</strong>
  <ul>
    <li><code>1 x</code> → <code>addValue(a, &amp;n, x)</code>: in <code>ADDED %.2f (n=%d)</code> hoặc <code>FULL</code> khi <code>n == 8</code>.</li>
    <li><code>2 x</code> → <code>searchValue(a, n, x)</code> dùng <code>fabs(a[i] - x) &lt; 1e-9</code>: in <code>FOUND %.2f at %d</code> hoặc <code>NOT_FOUND %.2f</code>.</li>
    <li><code>3 x</code> → <code>removeFirst(a, &amp;n, x)</code> gọi lại <code>searchValue</code> rồi dồn trái: in <code>REMOVED_FIRST %.2f (n=%d)</code> hoặc <code>NOT_FOUND %.2f</code>.</li>
    <li><code>4 x</code> → <code>removeAll(a, &amp;n, x)</code> (chỉ tăng <code>i++</code> trong nhánh <code>else</code>!): in <code>REMOVED_ALL %.2f count=%d (n=%d)</code> hoặc <code>NOT_FOUND %.2f</code>.</li>
    <li><code>5</code> → in <code>STORED: ...</code> (hoặc <code>(empty)</code>).</li>
    <li><code>6</code> / <code>7</code> → chép <code>a</code> sang <code>temp[MAX_SIZE]</code>, sắp tăng (<code>6</code>) hoặc giảm (<code>7</code>), in <code>ASC: ...</code> / <code>DESC: ...</code> — <strong>tuyệt đối không làm đổi mảng <code>a[]</code></strong>.</li>
    <li><code>8 lo hi</code> → in <code>RANGE [%.2f, %.2f]: ...</code> (các giá trị thoả <code>a[i] &gt;= lo - EPS &amp;&amp; a[i] &lt;= hi + EPS</code> theo đúng thứ tự đang lưu, hoặc <code>(none)</code>).</li>
    <li>Bất kỳ số nguyên nào ngoài <code>1..8</code> → in <code>QUIT</code> và dừng.</li>
  </ul>
</li>
</ul>
<p><strong>Dữ liệu vào mẫu (<code>tests/q3-1.in</code>) và output mong đợi:</strong></p>
<pre><code class="language-text">1 4.50
1 3.30
1 3.30
1 3.30
1 1.20
1 5.00
5
6
7
5
2 3.30
3 3.30
5
4 3.30
5
8 1.50 5.00
0</code></pre>
<div class="out">ADDED 4.50 (n=1)
ADDED 3.30 (n=2)
ADDED 3.30 (n=3)
ADDED 3.30 (n=4)
ADDED 1.20 (n=5)
ADDED 5.00 (n=6)
STORED: 4.50 3.30 3.30 3.30 1.20 5.00
ASC: 1.20 3.30 3.30 3.30 4.50 5.00
DESC: 5.00 4.50 3.30 3.30 3.30 1.20
STORED: 4.50 3.30 3.30 3.30 1.20 5.00
FOUND 3.30 at 1
REMOVED_FIRST 3.30 (n=5)
STORED: 4.50 3.30 3.30 1.20 5.00
REMOVED_ALL 3.30 count=2 (n=3)
STORED: 4.50 1.20 5.00
RANGE [1.50, 5.00]: 4.50 5.00
QUIT</div>
<p><strong>Lệnh tự chấm:</strong></p>
<pre><code class="language-bash">bash cham.sh q3</code></pre>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q3</code> đạt <code>3/3</code>: <code>q3-1</code> (xoá sạch hai số <code>3.30</code> đứng liền nhau + mảng <code>STORED</code> y nguyên sau lệnh <code>6</code>/<code>7</code>), <code>q3-2</code> (chạm <code>FULL</code> ở phần tử thứ 9 + thoát bằng lệnh <code>9</code>), và <code>q3-3</code> (thao tác trên mảng rỗng + xoá phần tử cuối <code>pos == n - 1</code>).</p>

<h4>Nhiệm vụ 4 — Ma trận công suất phòng lab 2 chiều (<code>q4.c</code>) + Đo RAM &amp; byte đệm trực tiếp (<code>mem_probe.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Luyện trọn <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-0b-slides-tim-kiem-sap-xep-ma-tran">8.0b (slide 46–50)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-2-ma-tran">8.2</a> và cơ chế bộ nhớ ở <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-0c-slides-struct">8.0c (slide 57–64)</a>. Phần 4A luyện vòng lặp lồng nhau, khai báo tham số ma trận rõ số cột <code>int g[][MAX_C]</code>, canh cột <code>%5d</code>, tìm toạ độ phần tử lớn nhất trên dữ liệu âm và chuyển vị ma trận chữ nhật; Phần 4B cho bạn <em>nhìn tận mắt</em> trong RAM hiện tượng suy biến mảng, bố trí row-major, ma trận động <code>int **</code> và byte đệm canh hàng <code>struct</code>.</p>
<p><strong>Phần 4A — Đặc tả I/O cho <code>q4.c</code>:</strong></p>
<ul>
<li><strong>Dữ liệu vào:</strong> Dòng 1: <code>r c</code> (<code>1..20</code>). Tiếp theo là <code>r</code> dòng, mỗi dòng <code>c</code> số nguyên (công suất / độ lệch hiệu chuẩn theo từng phòng × ca trực, có thể âm).</li>
<li><strong>Dữ liệu ra:</strong>
  <ul>
    <li><code>MATRIX &lt;r&gt;x&lt;c&gt;:</code> kèm <code>r</code> dòng, mỗi ô in đúng định dạng <code>%5d</code>.</li>
    <li><code>TOTAL: &lt;tổng&gt;</code>, <code>ROW_SUMS: s0 s1 ...</code>, <code>COL_SUMS: c0 c1 ...</code>.</li>
    <li><code>MAX_CELL: &lt;giá_trị&gt; at (&lt;hàng&gt;, &lt;cột&gt;)</code> (khởi tạo bằng <code>g[0][0]</code>; so sánh ngặt <code>&gt;</code> để nếu hoà thì lấy ô xuất hiện đầu tiên theo thứ tự hàng).</li>
    <li><code>TRANSPOSE &lt;c&gt;x&lt;r&gt;:</code> kèm <code>c</code> dòng, mỗi dòng <code>r</code> số in bằng <code>%5d</code> (gán <code>dst[j][i] = src[i][j]</code>).</li>
  </ul>
</li>
</ul>
<p><strong>Dữ liệu vào mẫu (<code>tests/q4-1.in</code>) và output mong đợi:</strong></p>
<pre><code class="language-text">2 3
12 -4 18
7 25 10</code></pre>
<div class="out">MATRIX 2x3:
   12   -4   18
    7   25   10
TOTAL: 68
ROW_SUMS: 26 42
COL_SUMS: 19 21 28
MAX_CELL: 25 at (1, 1)
TRANSPOSE 3x2:
   12    7
   -4   25
   18   10</div>
<p><strong>Ca biên toàn số âm &amp; hoà giá trị lớn nhất (<code>tests/q4-2.in</code>):</strong></p>
<pre><code class="language-text">3 3
-12 -3 -9
-20 -7 -5
-15 -4 -3</code></pre>
<div class="out">MATRIX 3x3:
  -12   -3   -9
  -20   -7   -5
  -15   -4   -3
TOTAL: -78
ROW_SUMS: -24 -32 -22
COL_SUMS: -47 -14 -17
MAX_CELL: -3 at (0, 1)
TRANSPOSE 3x3:
  -12  -20  -15
   -3   -7   -4
   -9   -5   -3</div>
<p><strong>Phần 4B — Dự đoán &amp; hoàn thiện bộ đo RAM thực nghiệm (<code>mem_probe.c</code>):</strong> Trước khi chạy <code>mem_probe.c</code>, hãy mở tệp nhìn cấu trúc <code>BadLayout { char flagA; double value; char flagB; }</code> so với <code>GoodLayout { double value; char flagA; char flagB; }</code> và <strong>tự dự đoán</strong> <code>sizeof(BadLayout)</code>, <code>sizeof(GoodLayout)</code> cùng độ lệch từng trường trên máy 64-bit. Sau đó hoàn thành 2 mục TODO ngắn trong <code>khoi-dau/mem_probe.c</code> (khi chưa sửa, bản khởi đầu cố ý in <code>ROW_MAJOR_MATCH = NO</code> và <code>DYNAMIC_2D_OK = NO</code>):</p>
<ul>
<li><strong><code>TODO 4B-1</code> (Mục <code>[2]</code>):</strong> Thay <code>long formulaOff = -1;</code> bằng công thức độ lệch row-major (tính theo byte) của ô <code>m[i][j]</code> trong <code>int m[3][5]</code> sao cho cả 15 ô khớp nhau và <code>ROW_MAJOR_MATCH</code> chuyển thành <code>YES</code>.</li>
<li><strong><code>TODO 4B-2</code> (Mục <code>[3]</code>):</strong> Tự kiểm tra mọi con trỏ hàng <code>dm[i] != NULL</code> và mọi ô đọc lại đúng <code>i * 10 + j</code> (<code>cellsOk</code>), để cờ <code>DYNAMIC_2D_OK</code> được tính từ điều kiện thật (cấp phát, đọc lại dữ liệu, giải phóng từng hàng) rồi mới chuyển thành <code>YES</code>. Lưu ý chuẩn C11: mỗi hàng <code>dm[i]</code> đến từ một lần gọi <code>calloc</code> độc lập, nên phép trừ <code>(char *)dm[1] - (char *)dm[0]</code> là <strong>hành vi không xác định (Undefined Behavior)</strong> theo chuẩn C11 — vì vậy mục <code>[3]</code> không trừ hai con trỏ khác khối mà chỉ kiểm các phép đo hợp chuẩn C11 (<code>dm[i] != NULL</code>, đọc lại giá trị, khoảng cách trong cùng một hàng <code>(char *)(dm[1] + 1) - (char *)dm[1]</code>, các hàng khác địa chỉ <code>dm[0] != dm[1]</code>, và <code>free</code> từng hàng trước khi <code>free(dm)</code>).</li>
</ul>
<p>Biên dịch và chạy <code>mem_probe.c</code> (trên macOS/Linux có thể thêm <code>-g -fsanitize=address,undefined</code> để xác nhận không rò rỉ Heap), rồi đối chiếu Mục <code>[4]</code> với dự đoán <code>BadLayout</code>/<code>GoodLayout</code> của bạn:</p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o mem_probe mem_probe.c &amp;&amp; ./mem_probe</code></pre>
<p><strong>Output đo thật trên máy soạn sau khi làm xong <code>TODO 4B-1</code> &amp; <code>TODO 4B-2</code> (macOS arm64, Apple clang 21.0.0 — trên MinGW 32-bit, cột <code>sizeof(int*)</code> và <code>sizeof(dm)</code> sẽ là <code>4</code>):</strong></p>
<div class="out">=== [1] Array decay (main vs function parameter) ===
sizeof(a) in main    = 40 bytes (10 elements)
sizeof(int*) in func = 8 bytes (WRONG count = 2)
DECAY_PROVED         = YES

=== [2] Static 2D matrix row-major layout (int m[3][5]) ===
sizeof(m)=60  row_stride=20 bytes  elem_stride=4 bytes
m[1][3]=5  *(*(m+1)+3)=5  offset(1,3)=32 bytes
ROW_MAJOR_MATCH      = YES

=== [3] Dynamic 2D matrix (int **dm, row+1 calloc) ===
dm[1][3]=13  sizeof(dm)=8 (pointer!)  in_row_stride=4 bytes  rows_distinct=YES
DYNAMIC_2D_OK        = YES

=== [4] Struct padding &amp; field ordering (offsetof) ===
BadLayout  {char, double, char}: sizeof=24  offsets=(0, 8, 16)
GoodLayout {double, char, char}: sizeof=16  offsets=(0, 8, 9)
REORDER_SAVES_BYTES  = YES

=== [5] Struct copy (=) &amp; pass-by-value vs pass-by-pointer ===
After copy=orig; copy.count=99 -&gt; orig=LabA/5  copy=LabA/99
After bumpByValue(orig)        -&gt; orig=LabA/5
After bumpByPointer(&amp;orig)     -&gt; orig=CHANGED/15
STRUCT_SEMANTICS_OK  = YES</div>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q4</code> qua cả 3 test <code>q4-1</code> (<code>2x3 -&gt; 3x2</code>), <code>q4-2</code> (toàn số âm + hoà max), <code>q4-3</code> (<code>1x4 -&gt; 4x1</code>); VÀ sau khi hoàn thành <code>TODO 4B-1</code> &amp; <code>TODO 4B-2</code>, <code>./mem_probe</code> biên dịch 0 cảnh báo, in ra <code>YES</code> ở đủ 5 dòng kiểm chứng bất biến (<code>DECAY_PROVED</code>, <code>ROW_MAJOR_MATCH</code>, <code>DYNAMIC_2D_OK</code>, <code>REORDER_SAVES_BYTES</code>, <code>STRUCT_SEMANTICS_OK</code>), đồng thời bạn đã đối chiếu xong dự đoán <code>sizeof(BadLayout)</code> so với <code>sizeof(GoodLayout)</code>.</p>

<h4>Nhiệm vụ 5 — Mảng struct lồng nhau: Kho thiết bị LabFlow (<code>q5.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Tổng hợp toàn bộ <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-0c-slides-struct">8.0c (slide 51–70)</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-4-struct">8.4</a> trong bài toán mới của LabFlow (không trùng đề sinh viên của <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-workshop3">Workshop 3</a>): <code>struct</code> lồng nhau (<code>DueDate</code> nằm trong <code>Equipment</code>), nhập dòng văn bản có dấu cách an toàn bằng <code>clearLine()</code> + giới hạn độ rộng <code>%19[^&#92;n]</code>/<code>%39[^&#92;n]</code> (không viết dấu <code>&amp;</code> trước mảng <code>char[]</code>), cập nhật giá trị qua con trỏ <code>Equipment *eq</code> (dùng toán tử <code>-&gt;</code>), sắp xếp mảng struct bằng hoán đổi nguyên khối <code>=</code>, và lọc theo ngưỡng ngặt <code>&gt;</code>.</p>
<p><strong>Đặc tả I/O chính xác:</strong></p>
<ul>
<li><strong>Dữ liệu vào:</strong> Dòng 1: <code>n</code> (<code>1..50</code>). Tiếp theo là <code>n</code> khối thiết bị, mỗi khối 5 dòng: (1) <code>id</code> (<code>int</code>), (2) <code>category</code> (chuỗi có thể có dấu cách, tối đa 19 ký tự), (3) <code>name</code> (chuỗi có dấu cách, tối đa 39 ký tự), (4) <code>day month year</code> (3 số nguyên), (5) <code>value</code> (<code>double</code>). Dòng cuối: <code>targetId deltaValue minValue</code>.</li>
<li><strong>Xử lý &amp; dữ liệu ra:</strong>
  <ol>
    <li>Tìm <code>targetId</code> bằng <code>findById</code>. Nếu thấy, gọi <code>adjustValue(&amp;items[idx], deltaValue)</code> và in <code>UPDATED: id=&lt;id&gt; new_value=&lt;%.2f&gt;</code>; nếu không thấy, in <code>UPDATED: NOT_FOUND</code>.</li>
    <li>Sắp xếp trực tiếp mảng <code>items</code> bằng <code>sortByValueDesc</code>: theo <code>value</code> <strong>giảm dần</strong>; nếu bằng nhau (<code>fabs(a - b) &lt;= 1e-9</code>) thì xếp theo <code>id</code> <strong>tăng dần</strong>. Hoán đổi nguyên cả bản ghi bằng <code>Equipment tmp = arr[i];</code>.</li>
    <li>In tiêu đề <code>SORTED_INVENTORY:</code> rồi in từng thiết bị bằng <code>printOne(const Equipment *eq)</code> đúng khuôn <code>"%-5d | %-12s | %-22s | %02d/%02d/%04d | %8.2f&#92;n"</code>.</li>
    <li>In tiêu đề <code>ABOVE %.2f:</code> rồi in các thiết bị có giá trị <strong>lớn hơn hẳn</strong> <code>minValue</code> (<code>arr[i].value &gt; minValue</code>; nếu không có cái nào thì in <code>(none)</code>), cuối cùng in <code>ABOVE_COUNT: &lt;số_lượng&gt;</code>.</li>
  </ol>
</li>
</ul>
<p><strong>Dữ liệu vào mẫu (<code>tests/q5-1.in</code>) và output mong đợi:</strong></p>
<pre><code class="language-text">4
1001
Test Bench
Rigol DS1054Z Scope
15 11 2026
450.20
1002
Power Unit
Keysight DC Supply
03 09 2026
420.00
1003
Micro Kit
ESP32 Dev Board Pack
28 10 2026
125.60
1004
Logic Tool
Saleae Logic Pro 8
09 12 2026
500.00
1002 120.25 500.00</code></pre>
<div class="out">UPDATED: id=1002 new_value=540.25
SORTED_INVENTORY:
1002  | Power Unit   | Keysight DC Supply     | 03/09/2026 |   540.25
1004  | Logic Tool   | Saleae Logic Pro 8     | 09/12/2026 |   500.00
1001  | Test Bench   | Rigol DS1054Z Scope    | 15/11/2026 |   450.20
1003  | Micro Kit    | ESP32 Dev Board Pack   | 28/10/2026 |   125.60
ABOVE 500.00:
1002  | Power Unit   | Keysight DC Supply     | 03/09/2026 |   540.25
ABOVE_COUNT: 1</div>
<p><strong>Lệnh tự chấm:</strong></p>
<pre><code class="language-bash">bash cham.sh q5</code></pre>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q5</code> qua đủ 3 test: <code>q5-1</code> (để ý mã <code>1004</code> có đúng <code>500.00</code> bị loại vì điều kiện <code>&gt; 500.00</code> là so sánh ngặt), <code>q5-2</code> (hoà giá trị <code>300.00</code> xếp mã <code>201</code> trước <code>205</code> + <code>NOT_FOUND</code> + lọc ra <code>(none)</code>), và <code>q5-3</code> (ca biên <code>n = 1</code>).</p>

<h4>Nhiệm vụ 6 — Bắt lỗi &amp; cứu sự cố: diệt 6 lỗi kinh điển Chương 8 qua 2 đợt (<code>q6.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Đi làm nhóm (và trong 15 phút cuối phòng thi PE), kỹ năng đọc lỗi và cứu mã hỏng quan trọng không kém viết mã mới. Đồng đội Minh vừa đẩy tệp <code>q6.c</code> (công cụ dọn mã lỗi &amp; hiệu chuẩn cảm biến LabFlow) và nó hỏng theo <strong>2 đợt</strong> — hệt bài học sự cố thật ngày 18/08/2026 của <strong>cuongthai.com</strong> ("build xanh không có nghĩa là chạy được").</p>
<p><strong>Đợt 1 — Biên dịch tệp khởi đầu hỏng và đọc từng dòng báo lỗi/cảnh báo:</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q6 q6.c</code></pre>
<p><strong>Output chạy thật trên máy soạn (Apple clang 21.0.0 — trên Windows GCC/MinGW câu chữ khác và một số cảnh báo có thể không giống hệt; hãy kết hợp đọc kỹ mã nguồn):</strong></p>
<div class="out">q6.c:11:13: error: expected ';' after top level declarator
   11 | } SensorNode
      |             ^
      |             ;
q6.c:14:7: error: member reference type 'SensorNode *' is a pointer; did you mean to use '-&gt;'?
   14 |     *p.reading += offset;
      |      ~^
      |       -&gt;
q6.c:14:5: error: indirection requires pointer operand ('int' invalid)
   14 |     *p.reading += offset;
      |     ^~~~~~~~~~
q6.c:22:27: warning: sizeof on array function parameter will return size of 'const int *' instead of 'const int[]' [-Wsizeof-array-argument]
   22 |     int len = (int)(sizeof(arr) / sizeof(arr[0]));
      |                           ^
q6.c:21:27: note: declared here
   21 | int sumReadings(const int arr[], int n) {
      |                           ^
q6.c:22:33: warning: 'sizeof (arr)' will return the size of the pointer, not the array itself [-Wsizeof-pointer-div]
   22 |     int len = (int)(sizeof(arr) / sizeof(arr[0]));
      |                     ~~~~~~~~~~~ ^
q6.c:21:27: note: pointer 'arr' declared here
   21 | int sumReadings(const int arr[], int n) {
      |                           ^
q6.c:21:38: warning: unused parameter 'n' [-Wunused-parameter]
   21 | int sumReadings(const int arr[], int n) {
      |                                      ^
q6.c:62:24: error: array type 'char[24]' is not assignable
   62 |         nodes[0].label = "CALIBRATED";
      |         ~~~~~~~~~~~~~~ ^
q6.c:64:24: error: array type 'char[24]' is not assignable
   64 |         nodes[0].label = "CHECK";
      |         ~~~~~~~~~~~~~~ ^
3 warnings and 5 errors generated.</div>
<p>Nhìn kỹ Đợt 1: có đúng <strong>4 lỗi ở lúc biên dịch</strong> (1 lỗi thiếu dấu <code>;</code> sau định nghĩa <code>struct</code>, 1 lỗi ưu tiên toán tử <code>*p.reading</code>, 1 lỗi <code>sizeof(arr)/sizeof(arr[0])</code> sau suy biến mảng trong <code>sumReadings</code>, và 1 lỗi gán thẳng <code>char[] = "..."</code>). Hãy sửa trước đúng 4 lỗi đó sao cho <code>q6.c</code> biên dịch đạt <strong>0 lỗi và 0 cảnh báo</strong>.</p>
<p><strong>Đợt 2 — Chạy máy chấm ngay khi build vừa xanh:</strong></p>
<pre><code class="language-bash">bash cham.sh q6</code></pre>
<p><strong>Output chạy thật sau khi sửa xong Đợt 1 (0 cảnh báo nhưng trượt cả 3/3 test!):</strong> Lưu ý khi đọc <code>diff -u</code>: hai dòng tiêu đề <code>--- .q6-1.ans.tmp ...</code> và <code>+++ .q6-1.out.tmp ...</code> chỉ in ngày giờ của máy đang chạy (máy bạn sẽ hiện giờ khác <code>2026-12-07 04:31:16</code> — hoàn toàn bình thường); chỉ cần so các dòng bắt đầu bằng <code>-</code> (đáp án đúng) và <code>+</code> (output thực tế của bài bạn) ở bên dưới.</p>
<div class="out">=== q6 (q6.c) ===
  [SAI]  q6-1
         --- .q6-1.ans.tmp	2026-12-07 04:31:16
         +++ .q6-1.out.tmp	2026-12-07 04:31:16
         @@ -1,6 +1,6 @@
          NODES:
         -101 CALIBRATED 55
         -102 NODE_B 30
         -103 NODE_C 25
         -READING_SUM: 110
         -CLEAN_CODES (3): 10 20 30
         +101 CALIBRATED 50
         +102 NODE_B 25
         +103 NODE_C 20
         +READING_SUM: 95
         +CLEAN_CODES (4): 10 99 20 30
  [SAI]  q6-2
         --- .q6-2.ans.tmp	2026-12-07 04:31:16
         +++ .q6-2.out.tmp	2026-12-07 04:31:16
         @@ -1,7 +1,7 @@
          NODES:
         -201 CHECK -22
         -202 SUB_1 10
         -203 SUB_2 6
         -204 SUB_3 13
         -READING_SUM: 7
         -CLEAN_CODES (0): (empty)
         +201 CHECK -20
         +202 SUB_1 12
         +203 SUB_2 8
         +204 SUB_3 15
         +READING_SUM: 15
         +CLEAN_CODES (2): 7 7
  [SAI]  q6-3
         --- .q6-3.ans.tmp	2026-12-07 04:31:16
         +++ .q6-3.out.tmp	2026-12-07 04:31:16
         @@ -1,5 +1,5 @@
          NODES:
         -301 CALIBRATED 10
         -302 BETA 15
         -READING_SUM: 25
         +301 CALIBRATED 0
         +302 BETA 5
         +READING_SUM: 5
          CLEAN_CODES (4): 1 2 3 4
----------------------------------------
KET QUA: 0/3 test DAT</div>
<p>Đọc dấu vết <code>diff -u</code> như một kỹ sư trực sự cố: (a) vì sao <code>101 CALIBRATED 50</code>, <code>102 NODE_B 25</code> và <code>103 NODE_C 20</code> đều hụt đúng <code>calDelta = 5</code> dù <code>applyCalibration</code> đã được gọi? (b) vì sao <code>purgeCode</code> lại bỏ sót một số <code>99</code> ở <code>q6-1</code> và tới hai số <code>7</code> ở <code>q6-2</code>? Hãy tìm và vá nốt 2 lỗi chạy ngầm này (Lỗi 5 &amp; Lỗi 6), rồi chạy lại <code>bash cham.sh q6</code>.</p>
<p><strong>Output mong đợi cho <code>tests/q6-1.in</code> sau khi diệt đủ 6 lỗi:</strong></p>
<pre><code class="language-text">3
101 NODE_A 40
102 NODE_B 25
103 NODE_C 20
10 5
7
10 99 99 20 99 30 99
99</code></pre>
<div class="out">NODES:
101 CALIBRATED 55
102 NODE_B 30
103 NODE_C 25
READING_SUM: 110
CLEAN_CODES (3): 10 20 30</div>
<p><strong>Kiểm tra tổng toàn bộ lab:</strong></p>
<pre><code class="language-bash">bash cham.sh
SANITIZE=1 bash cham.sh</code></pre>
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
<p><strong>Đạt khi:</strong> <code>q6.c</code> biên dịch 0 cảnh báo, <code>bash cham.sh</code> in <code>KET QUA: 18/18 test DAT</code>, và trên macOS/Linux <code>SANITIZE=1 bash cham.sh</code> cũng đạt <code>KET QUA: 18/18 test DAT</code> sạch lỗi bộ nhớ.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dùng <code>sizeof(a) / sizeof(a[0])</code> bên trong hàm phụ.</strong> Ngay khi mảng đi qua cửa hàm dưới dạng tham số (<code>int a[]</code>), nó suy biến (array decay) thành con trỏ <code>int *a</code>. Trên máy 64-bit, <code>sizeof(a) / sizeof(a[0])</code> âm thầm tính ra <code>8 / 4 = 2</code>, khiến vòng lặp chỉ xử lý đúng 2 phần tử đầu trong mảng 100 phần tử mà không hề báo sập! Cách tránh: luôn truyền kèm <code>int n</code> và luôn biên dịch với <code>-Wall -Wextra</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tăng <code>i++</code> sau khi vừa dồn trái phần tử trong <code>removeAll</code>.</strong> Khi xoá <code>a[i]</code> bằng cách trượt đoạn <code>a[i+1..n-1]</code> sang trái, một phần tử MỚI vừa rơi xuống đúng ô <code>i</code>. Nếu đầu vòng <code>for</code> vẫn có <code>i++</code>, bạn nhảy vọt qua phần tử mới đó — bỏ sót sạch số thứ hai trong mọi cặp trùng đứng sát nhau như <code>99 99</code>. Cách tránh: để trống vế thứ ba <code>for (int i = 0; i &lt; *pn; )</code> và chỉ đặt <code>i++</code> trong nhánh <code>else</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Góc bảo mật: tràn bộ đệm (buffer overflow) từ lệch biên mảng hoặc <code>scanf</code> không giới hạn độ rộng.</strong> Viết <code>for (i = 0; i &lt;= n; i++)</code> chạm vào <code>a[n]</code> hay viết <code>scanf("%[^&#92;n]", name)</code> không ghi giới hạn kích thước cho mảng <code>char name[40]</code> sẽ làm dữ liệu tràn ra ngoài khối nhớ, đè sang biến hàng xóm hoặc địa chỉ trả về trên Stack — đây chính là lỗ hổng tràn bộ đệm (stack/heap buffer overflow) kinh điển mà kẻ xấu khai thác trên firmware IoT và dịch vụ C. Cách phòng: luôn kiểm chặt <code>i &lt; n</code>, kiểm <code>*pn &lt; MAX_SIZE</code>, luôn ghi giới hạn độ rộng như <code>%39[^&#92;n]</code> (chừa 1 byte cho <code>'&#92;0'</code>), và bật <code>-fsanitize=address,undefined</code> khi kiểm thử.</p></div>

<ul>
<li><strong>Khởi tạo <code>max = 0</code> thay vì <code>a[0]</code>:</strong> Triệu chứng: gặp mảng toàn số âm (<code>q1-2</code>, <code>q4-2</code>), chương trình in <code>0</code> dù số 0 không tồn tại trong dữ liệu. Nguyên nhân: số <code>0</code> lớn hơn mọi số âm. Cách sửa: chặn riêng ca rỗng <code>n == 0</code>, sau đó luôn gieo mầm bằng <code>best = a[0]</code> (hoặc <code>g[0][0]</code>).</li>
<li><strong>Viết <code>*pn++</code> thay vì <code>(*pn)++</code>:</strong> Triệu chứng: biến đếm số phần tử mãi bằng <code>0</code> hoặc chương trình sập/hỏng ngăn xếp. Nguyên nhân: toán tử <code>++</code> hậu tố ưu tiên cao hơn <code>*</code> một ngôi, nên <code>*pn++</code> dịch <em>con trỏ</em> sang ô khác thay vì tăng giá trị mà nó trỏ tới. Cách sửa: luôn bọc ngoặc tròn <code>(*pn)++</code>.</li>
<li><strong>Quên dấu <code>&amp;</code> hoặc viết thừa dấu <code>&amp;</code> khi <code>scanf</code> vào trường <code>struct</code>:</strong> Triệu chứng: sập khi đọc <code>id</code>/<code>value</code> hoặc cảnh báo sai kiểu <code>char (*)[20]</code> khi đọc chuỗi. Nguyên nhân: trường số (<code>&amp;arr[i].id</code>, <code>&amp;arr[i].value</code>) bắt buộc có <code>&amp;</code>, còn trường mảng ký tự (<code>arr[i].category</code>) vốn đã suy biến thành địa chỉ <code>char *</code>. Cách sửa: số có <code>&amp;</code>, mảng <code>char[]</code> không có <code>&amp;</code>.</li>
<li><strong>So sánh hai <code>struct</code> bằng <code>==</code> hoặc <code>memcmp</code>:</strong> Triệu chứng: <code>a == b</code> không biên dịch nổi; <code>memcmp(&amp;a, &amp;b, sizeof(a))</code> báo hai <code>struct</code> giống hệt nhau là "khác nhau". Nguyên nhân: trình biên dịch chèn byte đệm (padding) chứa rác giữa/cuối các trường. Cách sửa: luôn so sánh từng trường (dùng <code>strcmp</code> cho chuỗi, <code>fabs</code> cho số thực).</li>
<li><strong>Gán thẳng <code>a = realloc(a, ...)</code> không qua biến tạm:</strong> Triệu chứng: rò rỉ bộ nhớ (memory leak) khi cấp phát thất bại. Nguyên nhân: <code>realloc</code> thất bại trả về <code>NULL</code> nhưng khối cũ vẫn đang chiếm Heap — ghi đè trực tiếp lên <code>a</code> làm mất luôn địa chỉ để gọi <code>free</code>. Cách sửa: luôn nhận kết quả vào con trỏ tạm <code>tmp</code> rồi kiểm <code>tmp != NULL</code> trước khi gán lại cho <code>a</code>.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Hãy tự làm trước. Kẹt ở đâu mở Gợi ý 1 để xem hướng nghĩ, rồi mới mở Gợi ý 2 và Gợi ý 3.</p>

<details><summary>Gợi ý 1 — Hướng nghĩ và dàn ý kiểm tra (q1–q6)</summary>
<ul>
<li><strong>q1:</strong> Ở Đợt 1 cứ dùng <code>initBuf[MAX_INIT]</code> cùng <code>inputUntilZero(initBuf, &amp;n)</code> để biết chính xác <code>n</code>. Chỉ gọi <code>calloc</code> khi <code>n &gt; 0</code>; nhớ một quy tắc rất tiện của chuẩn C: <code>realloc(NULL, size)</code> hoạt động y hệt <code>malloc(size)</code>, nhờ vậy ca biên <code>0 -&gt; 2</code> ở <code>q1-3</code> chạy trơn tru mà không cần viết nhánh riêng!</li>
<li><strong>q2:</strong> Tạo sẵn hai bản sao <code>sel[]</code> và <code>bub[]</code> từ <code>orig[]</code> ngay sau khi nhập. Kiểm lại chiều chạy của Bubble Sort: bản slide trường sủi phần tử <em>nhỏ nhất</em> về bên trái bằng vòng trong <code>for (int j = n - 1; j &gt; i; j--)</code>.</li>
<li><strong>q3:</strong> Gọi lại <code>searchValue</code> bên trong <code>removeFirst</code> cho gọn. Ở lệnh <code>6</code> và <code>7</code>, khai mảng cục bộ <code>double temp[MAX_SIZE]</code> trong <code>printSorted</code>, chép <code>n</code> phần tử sang, sắp trên <code>temp</code> rồi in.</li>
<li><strong>q4 &amp; <code>mem_probe.c</code>:</strong> Để ý <code>transposeMatrix</code> ghi <code>dst[j][i] = src[i][j]</code> và sau đó <code>main</code> gọi <code>printMatrix(trans, c, r)</code> với số hàng và số cột đã đảo thành <code>c, r</code>. Trong <code>mem_probe.c</code>, row-major trải phẳng <code>i</code> hàng đủ 5 số nguyên cộng thêm <code>j</code> ô rồi nhân <code>sizeof(int)</code>; ở <code>TODO 4B-2</code>, khởi tạo <code>cellsOk = 1;</code> rồi gán về <code>0</code> nếu có bất kỳ <code>dm[i] == NULL</code> hoặc <code>dm[i][j] != i * 10 + j</code>.</li>
<li><strong>q5:</strong> Ngay sau <code>scanf("%d", &amp;n)</code> và sau mỗi trường số đứng trước dòng chuỗi <code>%[^&#92;n]</code>, phải gọi <code>clearLine()</code> để nuốt sạch ký tự <code>'&#92;n'</code> thừa.</li>
<li><strong>q6:</strong> Diệt xong 4 lỗi biên dịch Đợt 1 trước cho tới khi <code>gcc -std=c11 -Wall -Wextra -o q6 q6.c</code> im lặng hoàn toàn. Sau đó chạy <code>bash cham.sh q6</code> và soi <code>diff -u</code> để lộ mặt 2 lỗi logic còn lại.</li>
</ul>
</details>

<details><summary>Gợi ý 2 — Khung mã và các dòng then chốt</summary>
<ul>
<li><strong>q1 (<code>realloc</code> &amp; nhập đuôi):</strong> <code>int *tmp = (int *)realloc(arr, (size_t)newSize * sizeof(int)); if (tmp == NULL) { free(arr); return 1; } arr = tmp; inputTail(arr + n, extra);</code></li>
<li><strong>q2 (<code>ascBubbleSortOpt</code>):</strong> Đặt <code>int swapped = 0; (*passCount)++;</code> ở đầu mỗi lượt ngoài <code>i = 0..n-2</code>; trong vòng trong <code>j = n - 1</code> về <code>i + 1</code>, tăng <code>(*cmpCount)++</code> trước lệnh <code>if (a[j] &lt; a[j - 1])</code>; hết vòng trong thì <code>if (!swapped) break;</code>.</li>
<li><strong>q3 (<code>removeAll</code>):</strong> <code>for (int i = 0; i &lt; *pn; ) { if (fabs(a[i] - x) &lt; EPS) { /* don trai, (*pn)--, count++ */ } else { i++; } }</code>.</li>
<li><strong>q5 (phá hoà trong <code>sortByValueDesc</code>):</strong> Phần tử <code>j</code> đứng trước <code>best</code> khi <code>arr[j].value &gt; arr[best].value + EPS</code> HOẶC <code>(fabs(arr[j].value - arr[best].value) &lt;= EPS &amp;&amp; arr[j].id &lt; arr[best].id)</code>.</li>
<li><strong>q6 (2 lỗi Đợt 2):</strong> Soi hàm <code>applyCalibration(SensorNode s, int delta)</code> — nó đang nhận <em>bản sao</em> thay vì con trỏ! Và soi vòng <code>for (int i = 0; i &lt; *pn; i++)</code> trong <code>purgeCode</code> — nó vẫn chạy <code>i++</code> kể cả khi vừa xoá và dồn phần tử kế tiếp về đúng ô <code>i</code>!</li>
</ul>
</details>

<details><summary>Gợi ý 3 — Chi tiết gần lời giải cho các chỗ dễ vướng</summary>
<ul>
<li><strong>q1 tránh dấu cách thừa cuối dòng:</strong> Đừng in <code>"%d "</code> mù quáng — hãy in <code>if (i &gt; 0) printf(" ");</code> trước số (với <code>printReverse</code> là <code>if (i &lt; n - 1) printf(" ");</code>; với <code>printEven</code> dùng biến <code>int printed = 0;</code> và chỉ in dấu cách khi <code>printed &gt; 0</code>).</li>
<li><strong>q2 <code>binarySearch</code>:</strong> <code>int i = 0, j = n - 1; while (i &lt;= j) { int c = i + (j - i) / 2; (*probeCount)++; if (x == a[c]) return c; if (x &lt; a[c]) j = c - 1; else i = c + 1; } return -1;</code>.</li>
<li><strong>q5 <code>inputEquipment</code>:</strong> Đặt sẵn <code>arr[i].category[0] = '&#92;0';</code> trước <code>scanf("%19[^&#92;n]", arr[i].category); clearLine();</code> và tương tự cho <code>name</code> (<code>%39[^&#92;n]</code>). Gọi <code>clearLine()</code> sau <code>id</code> và sau <code>value</code> (còn giữa <code>%d %d %d</code> và <code>%lf</code> thì <code>%lf</code> tự bỏ qua khoảng trắng/xuống dòng).</li>
<li><strong>q6 đủ 6 chỗ sửa:</strong> (1) Thêm <code>;</code> sau <code>} SensorNode;</code>; (2) Sửa <code>*p.reading += offset;</code> thành <code>p-&gt;reading += offset;</code>; (3) Thay <code>sizeof(arr)/sizeof(arr[0])</code> bằng tham số <code>n</code>; (4) Thay gán chuỗi trực tiếp bằng <code>strcpy(nodes[0].label, "CALIBRATED")</code> / <code>"CHECK"</code>; (5) Đổi <code>applyCalibration(SensorNode *s, int delta)</code> sửa <code>s-&gt;reading += delta;</code> và gọi <code>applyCalibration(&amp;nodes[i], calDelta)</code>; (6) Bỏ <code>i++</code> khỏi đầu <code>for</code> trong <code>purgeCode</code> và chuyển vào <code>else { i++; }</code>.</li>
</ul>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<p>Tự chấm nghiêm túc theo đúng chuẩn phòng thi PE — tệp nào không biên dịch được coi như 0 điểm phần đó.</p>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 (<code>q1.c</code>): nhập canh 0, chặn rỗng/số âm, <code>calloc</code>/<code>realloc</code> &amp; số học con trỏ</td><td>1.5</td><td><code>bash cham.sh q1</code> đạt 3/3 test, 0 cảnh báo, <code>realloc</code> qua biến tạm &amp; có <code>free</code></td></tr>
<tr><td>Nhiệm vụ 2 (<code>q2.c</code>): tìm tuyến tính đầu/cuối, Selection vs Bubble có cờ, tìm nhị phân</td><td>1.5</td><td><code>bash cham.sh q2</code> đạt 3/3 test, <code>BUBBLE_MATCH: YES</code>, đúng từng bộ đếm cmp/swap/pass/probe</td></tr>
<tr><td>Nhiệm vụ 3 (<code>q3.c</code>): hàng đợi CRUD, tìm <code>fabs</code>, <code>removeAll</code> không sót, in sắp giữ nguyên gốc</td><td>1.5</td><td><code>bash cham.sh q3</code> đạt 3/3 test, <code>STORED</code> không đổi sau lệnh <code>6</code> và <code>7</code></td></tr>
<tr><td>Nhiệm vụ 4 (<code>q4.c</code> + <code>mem_probe.c</code>): thao tác ma trận 2 chiều, chuyển vị, kiểm offset row-major &amp; ma trận động</td><td>1.5</td><td><code>bash cham.sh q4</code> đạt 3/3 test VÀ sau khi hoàn thành <code>TODO 4B-1</code>/<code>4B-2</code>, <code>./mem_probe</code> in 5/5 dòng <code>= YES</code> (kèm đối chiếu dự đoán <code>sizeof(BadLayout)</code>)</td></tr>
<tr><td>Nhiệm vụ 5 (<code>q5.c</code>): <code>Equipment</code> lồng <code>DueDate</code>, nhập dấu cách an toàn, sửa qua <code>-&gt;</code>, sắp &amp; lọc ngặt <code>&gt;</code></td><td>2</td><td><code>bash cham.sh q5</code> đạt 3/3 test, đúng canh cột và quy tắc phá hoà theo <code>id</code></td></tr>
<tr><td>Nhiệm vụ 6 (<code>q6.c</code>): diệt đủ 6 lỗi Đợt 1 + Đợt 2 &amp; sạch chuẩn C11 / ASan</td><td>2</td><td><code>bash cham.sh</code> in <code>18/18 test DAT</code>, 0 cảnh báo với <code>-std=c11 -Wall -Wextra</code> (và sạch <code>SANITIZE=1</code> trên macOS/Linux)</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Mức đạt khuyến nghị: &gt;= 8.0 điểm và 0 cảnh báo biên dịch</td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Cả 6 tệp lời giải (<code>q1.c</code>–<code>q6.c</code>) cùng <code>mem_probe.c</code> hoàn chỉnh nằm tại <code>chay/prf192-lab-8/giai/</code>, đã biên dịch sạch bằng <code>-std=c11 -Wall -Wextra -lm</code> (0 cảnh báo) và chạy qua đủ 18/18 test ở cả chế độ thường lẫn <code>SANITIZE=1</code> (<code>-g -fsanitize=address,undefined</code>) trên máy soạn (macOS arm64, Apple clang 21.0.0).</p>

<p><strong>1. Lời giải <code>q1.c</code> — Vì sao viết vậy:</strong> Dùng <code>initBuf</code> để đếm <code>n</code> an toàn, chặn <code>n == 0</code> trước khi gọi <code>findMax</code>, gieo mầm <code>best = *a</code> để chạy đúng mảng toàn số âm, cấp phát Heap vừa khít bằng <code>calloc</code>, nới rộng qua biến tạm <code>tmp = realloc(...)</code> (xử lý tự động cả ca <code>arr == NULL</code> khi <code>n == 0</code>), và chỉ đọc phần đuôi mới bằng <code>inputTail(arr + n, extra)</code>.</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

#define MAX_INIT 100

void inputUntilZero(int *a, int *pn);
void inputTail(int *a, int count);
int findMax(const int *a, int n);
void printForward(const int *a, int n);
void printReverse(const int *a, int n);
void printEven(const int *a, int n);

int main(void) {
    int initBuf[MAX_INIT];
    int n = 0;

    inputUntilZero(initBuf, &amp;n);

    printf("INITIAL_COUNT: %d&#92;n", n);
    if (n == 0) {
        printf("INITIAL_MAX: NONE&#92;n");
    } else {
        printf("INITIAL_MAX: %d&#92;n", findMax(initBuf, n));
    }
    printf("INITIAL_ARRAY: ");
    printForward(initBuf, n);
    printf("&#92;n");
    printf("INITIAL_REVERSE: ");
    printReverse(initBuf, n);
    printf("&#92;n");
    printf("INITIAL_EVEN: ");
    printEven(initBuf, n);
    printf("&#92;n");

    int *arr = NULL;
    if (n &gt; 0) {
        arr = (int *)calloc((size_t)n, sizeof(int));
        if (arr == NULL) {
            return 1;
        }
        for (int i = 0; i &lt; n; i++) {
            *(arr + i) = *(initBuf + i);
        }
    }

    int extra = 0;
    if (scanf("%d", &amp;extra) != 1 || extra &lt;= 0) {
        printf("RESIZE: SKIPPED&#92;n");
        free(arr);
        arr = NULL;
        return 0;
    }

    int newSize = n + extra;
    int *tmp = (int *)realloc(arr, (size_t)newSize * sizeof(int));
    if (tmp == NULL) {
        free(arr);
        arr = NULL;
        return 1;
    }
    arr = tmp;

    inputTail(arr + n, extra);
    printf("RESIZE: %d -&gt; %d&#92;n", n, newSize);
    n = newSize;

    printf("UPDATED_ARRAY: ");
    printForward(arr, n);
    printf("&#92;n");
    printf("UPDATED_MAX: %d&#92;n", findMax(arr, n));

    free(arr);
    arr = NULL;
    return 0;
}

void inputUntilZero(int *a, int *pn) {
    *pn = 0;
    int x = 0;
    do {
        if (scanf("%d", &amp;x) != 1) {
            break;
        }
        if (x != 0) {
            a[(*pn)++] = x;
        }
    } while (x != 0 &amp;&amp; *pn &lt; MAX_INIT);
}

void inputTail(int *a, int count) {
    for (int i = 0; i &lt; count; i++) {
        if (scanf("%d", a + i) != 1) {
            break;
        }
    }
}

int findMax(const int *a, int n) {
    int best = *a;
    for (int i = 1; i &lt; n; i++) {
        if (*(a + i) &gt; best) {
            best = *(a + i);
        }
    }
    return best;
}

void printForward(const int *a, int n) {
    if (n == 0) {
        printf("(empty)");
        return;
    }
    for (int i = 0; i &lt; n; i++) {
        if (i &gt; 0) {
            printf(" ");
        }
        printf("%d", *(a + i));
    }
}

void printReverse(const int *a, int n) {
    if (n == 0) {
        printf("(empty)");
        return;
    }
    for (int i = n - 1; i &gt;= 0; i--) {
        if (i &lt; n - 1) {
            printf(" ");
        }
        printf("%d", *(a + i));
    }
}

void printEven(const int *a, int n) {
    int printed = 0;
    for (int i = 0; i &lt; n; i++) {
        if (*(a + i) % 2 == 0) {
            if (printed &gt; 0) {
                printf(" ");
            }
            printf("%d", *(a + i));
            printed++;
        }
    }
    if (printed == 0) {
        printf("(none)");
    }
}</code></pre>

<p><strong>2. Lời giải <code>q2.c</code> — Vì sao viết vậy:</strong> Sao chép <code>orig</code> sang <code>sel</code> và <code>bub</code> để mảng gốc không bao giờ bị xáo; dùng chốt <code>if (minIndex &gt; i)</code> trong Selection Sort tránh tự đổi chỗ vô ích; cài đặt Bubble Sort đúng chiều slide trường (<code>j = n - 1</code> về <code>i + 1</code>) kèm cờ <code>swapped</code> dừng sớm; và tính điểm giữa <code>i + (j - i) / 2</code> chống tràn số nguyên trong <code>binarySearch</code>.</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;

#define MAX_N 100

int firstLinearSearch(int x, const int a[], int n, int *cmpCount);
int lastLinearSearch(int x, const int a[], int n, int *cmpCount);
void ascSelectionSort(int *a, int n, int *cmpCount, int *swapCount);
void ascBubbleSortOpt(int *a, int n, int *cmpCount, int *swapCount, int *passCount);
int binarySearch(int x, const int a[], int n, int *probeCount);
void printArray(const int a[], int n);

int main(void) {
    int n = 0;
    int orig[MAX_N];
    int sel[MAX_N];
    int bub[MAX_N];
    int keyLin = 0, keyBin = 0;

    if (scanf("%d", &amp;n) != 1 || n &lt; 1 || n &gt; MAX_N) {
        return 1;
    }
    for (int i = 0; i &lt; n; i++) {
        if (scanf("%d", &amp;orig[i]) != 1) {
            return 1;
        }
        sel[i] = orig[i];
        bub[i] = orig[i];
    }
    if (scanf("%d %d", &amp;keyLin, &amp;keyBin) != 2) {
        return 1;
    }

    int firstCmp = 0, lastCmp = 0;
    int firstIdx = firstLinearSearch(keyLin, orig, n, &amp;firstCmp);
    int lastIdx = lastLinearSearch(keyLin, orig, n, &amp;lastCmp);

    int selCmp = 0, selSwap = 0;
    ascSelectionSort(sel, n, &amp;selCmp, &amp;selSwap);

    int bubCmp = 0, bubSwap = 0, bubPass = 0;
    ascBubbleSortOpt(bub, n, &amp;bubCmp, &amp;bubSwap, &amp;bubPass);

    int match = 1;
    for (int i = 0; i &lt; n; i++) {
        if (sel[i] != bub[i]) {
            match = 0;
            break;
        }
    }

    int probes = 0;
    int binIdx = binarySearch(keyBin, sel, n, &amp;probes);

    printf("ORIGINAL: ");
    printArray(orig, n);
    printf("&#92;n");
    printf("LINEAR_FIRST: idx=%d cmp=%d&#92;n", firstIdx, firstCmp);
    printf("LINEAR_LAST: idx=%d cmp=%d&#92;n", lastIdx, lastCmp);
    printf("SORTED: ");
    printArray(sel, n);
    printf("&#92;n");
    printf("BUBBLE_MATCH: %s&#92;n", match ? "YES" : "NO");
    printf("SELECTION: cmp=%d swap=%d&#92;n", selCmp, selSwap);
    printf("BUBBLE_OPT: cmp=%d swap=%d passes=%d&#92;n", bubCmp, bubSwap, bubPass);
    printf("BINARY_ON_SORTED: idx=%d probes=%d&#92;n", binIdx, probes);

    return 0;
}

int firstLinearSearch(int x, const int a[], int n, int *cmpCount) {
    *cmpCount = 0;
    for (int i = 0; i &lt; n; i++) {
        (*cmpCount)++;
        if (a[i] == x) {
            return i;
        }
    }
    return -1;
}

int lastLinearSearch(int x, const int a[], int n, int *cmpCount) {
    *cmpCount = 0;
    for (int i = n - 1; i &gt;= 0; i--) {
        (*cmpCount)++;
        if (a[i] == x) {
            return i;
        }
    }
    return -1;
}

void ascSelectionSort(int *a, int n, int *cmpCount, int *swapCount) {
    *cmpCount = 0;
    *swapCount = 0;
    for (int i = 0; i &lt; n - 1; i++) {
        int minIndex = i;
        for (int j = i + 1; j &lt; n; j++) {
            (*cmpCount)++;
            if (a[minIndex] &gt; a[j]) {
                minIndex = j;
            }
        }
        if (minIndex &gt; i) {
            int t = a[minIndex];
            a[minIndex] = a[i];
            a[i] = t;
            (*swapCount)++;
        }
    }
}

void ascBubbleSortOpt(int *a, int n, int *cmpCount, int *swapCount, int *passCount) {
    *cmpCount = 0;
    *swapCount = 0;
    *passCount = 0;
    for (int i = 0; i &lt; n - 1; i++) {
        int swapped = 0;
        (*passCount)++;
        for (int j = n - 1; j &gt; i; j--) {
            (*cmpCount)++;
            if (a[j] &lt; a[j - 1]) {
                int t = a[j];
                a[j] = a[j - 1];
                a[j - 1] = t;
                (*swapCount)++;
                swapped = 1;
            }
        }
        if (!swapped) {
            break;
        }
    }
}

int binarySearch(int x, const int a[], int n, int *probeCount) {
    *probeCount = 0;
    int i = 0, j = n - 1;
    while (i &lt;= j) {
        int c = i + (j - i) / 2;
        (*probeCount)++;
        if (x == a[c]) {
            return c;
        }
        if (x &lt; a[c]) {
            j = c - 1;
        } else {
            i = c + 1;
        }
    }
    return -1;
}

void printArray(const int a[], int n) {
    for (int i = 0; i &lt; n; i++) {
        if (i &gt; 0) {
            printf(" ");
        }
        printf("%d", a[i]);
    }
}</code></pre>

<p><strong>3. Lời giải <code>q3.c</code> — Vì sao viết vậy:</strong> Chặn tràn mảng bằng <code>*pn &gt;= MAX_SIZE</code>; thay <code>==</code> dễ sai trên số thực bằng <code>fabs(a[i] - x) &lt; EPS</code>; giữ nguyên <code>i</code> khi vừa xoá trong <code>removeAll</code> để không bỏ sót các phần tử trùng kề nhau; và chép sang mảng tạm <code>double temp[MAX_SIZE]</code> trong <code>printSorted</code> để giữ nguyên vị trí lưu gốc.</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;math.h&gt;

#define MAX_SIZE 8
#define EPS 1e-9

int addValue(double a[], int *pn, double x);
int searchValue(const double a[], int n, double x);
int removeFirst(double a[], int *pn, double x);
int removeAll(double a[], int *pn, double x);
void printArray(const double a[], int n);
void printSorted(const double a[], int n, int desc);
void printInRange(const double a[], int n, double lo, double hi);

int main(void) {
    double a[MAX_SIZE];
    int n = 0;
    int choice = 0;

    while (scanf("%d", &amp;choice) == 1) {
        if (choice &lt; 1 || choice &gt; 8) {
            printf("QUIT&#92;n");
            break;
        }
        switch (choice) {
            case 1: {
                double x = 0.0;
                if (scanf("%lf", &amp;x) != 1) {
                    return 0;
                }
                if (addValue(a, &amp;n, x)) {
                    printf("ADDED %.2f (n=%d)&#92;n", x, n);
                } else {
                    printf("FULL&#92;n");
                }
                break;
            }
            case 2: {
                double x = 0.0;
                if (scanf("%lf", &amp;x) != 1) {
                    return 0;
                }
                int pos = searchValue(a, n, x);
                if (pos &gt;= 0) {
                    printf("FOUND %.2f at %d&#92;n", x, pos);
                } else {
                    printf("NOT_FOUND %.2f&#92;n", x);
                }
                break;
            }
            case 3: {
                double x = 0.0;
                if (scanf("%lf", &amp;x) != 1) {
                    return 0;
                }
                if (removeFirst(a, &amp;n, x)) {
                    printf("REMOVED_FIRST %.2f (n=%d)&#92;n", x, n);
                } else {
                    printf("NOT_FOUND %.2f&#92;n", x);
                }
                break;
            }
            case 4: {
                double x = 0.0;
                if (scanf("%lf", &amp;x) != 1) {
                    return 0;
                }
                int cnt = removeAll(a, &amp;n, x);
                if (cnt &gt; 0) {
                    printf("REMOVED_ALL %.2f count=%d (n=%d)&#92;n", x, cnt, n);
                } else {
                    printf("NOT_FOUND %.2f&#92;n", x);
                }
                break;
            }
            case 5:
                printf("STORED: ");
                printArray(a, n);
                printf("&#92;n");
                break;
            case 6:
                printf("ASC: ");
                printSorted(a, n, 0);
                printf("&#92;n");
                break;
            case 7:
                printf("DESC: ");
                printSorted(a, n, 1);
                printf("&#92;n");
                break;
            case 8: {
                double lo = 0.0, hi = 0.0;
                if (scanf("%lf %lf", &amp;lo, &amp;hi) != 2) {
                    return 0;
                }
                printf("RANGE [%.2f, %.2f]: ", lo, hi);
                printInRange(a, n, lo, hi);
                printf("&#92;n");
                break;
            }
            default:
                break;
        }
    }

    return 0;
}

int addValue(double a[], int *pn, double x) {
    if (*pn &gt;= MAX_SIZE) {
        return 0;
    }
    a[*pn] = x;
    (*pn)++;
    return 1;
}

int searchValue(const double a[], int n, double x) {
    for (int i = 0; i &lt; n; i++) {
        if (fabs(a[i] - x) &lt; EPS) {
            return i;
        }
    }
    return -1;
}

int removeFirst(double a[], int *pn, double x) {
    int pos = searchValue(a, *pn, x);
    if (pos == -1) {
        return 0;
    }
    for (int i = pos; i &lt; *pn - 1; i++) {
        a[i] = a[i + 1];
    }
    (*pn)--;
    return 1;
}

int removeAll(double a[], int *pn, double x) {
    int count = 0;
    for (int i = 0; i &lt; *pn; ) {
        if (fabs(a[i] - x) &lt; EPS) {
            for (int j = i; j &lt; *pn - 1; j++) {
                a[j] = a[j + 1];
            }
            (*pn)--;
            count++;
        } else {
            i++;
        }
    }
    return count;
}

void printArray(const double a[], int n) {
    if (n == 0) {
        printf("(empty)");
        return;
    }
    for (int i = 0; i &lt; n; i++) {
        if (i &gt; 0) {
            printf(" ");
        }
        printf("%.2f", a[i]);
    }
}

void printSorted(const double a[], int n, int desc) {
    if (n == 0) {
        printf("(empty)");
        return;
    }
    double temp[MAX_SIZE];
    for (int i = 0; i &lt; n; i++) {
        temp[i] = a[i];
    }
    for (int i = 0; i &lt; n - 1; i++) {
        int best = i;
        for (int j = i + 1; j &lt; n; j++) {
            if ((!desc &amp;&amp; temp[j] &lt; temp[best]) || (desc &amp;&amp; temp[j] &gt; temp[best])) {
                best = j;
            }
        }
        if (best != i) {
            double t = temp[i];
            temp[i] = temp[best];
            temp[best] = t;
        }
    }
    printArray(temp, n);
}

void printInRange(const double a[], int n, double lo, double hi) {
    int count = 0;
    for (int i = 0; i &lt; n; i++) {
        if (a[i] &gt;= lo - EPS &amp;&amp; a[i] &lt;= hi + EPS) {
            if (count &gt; 0) {
                printf(" ");
            }
            printf("%.2f", a[i]);
            count++;
        }
    }
    if (count == 0) {
        printf("(none)");
    }
}</code></pre>

<p><strong>4. Lời giải <code>q4.c</code> — Vì sao viết vậy:</strong> Truyền rõ cận cột <code>MAX_C</code> ở mọi nguyên mẫu hàm (khả chuyển C11 và tránh nguy cơ tràn Stack của VLA khi người dùng nhập số quá lớn), gieo mầm <code>findMaxCell</code> bằng <code>g[0][0]</code> với điều kiện ngặt <code>&gt;</code> để thắng theo thứ tự hàng, và ánh xạ <code>dst[j][i] = src[i][j]</code> cho chuyển vị chữ nhật.</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;

#define MAX_R 20
#define MAX_C 20

void inputMatrix(int g[][MAX_C], int r, int c);
void printMatrix(const int g[][MAX_C], int r, int c);
int sumMatrix(const int g[][MAX_C], int r, int c);
void computeRowSums(const int g[][MAX_C], int r, int c, int outSums[]);
void computeColSums(const int g[][MAX_C], int r, int c, int outSums[]);
int findMaxCell(const int g[][MAX_C], int r, int c, int *outRow, int *outCol);
void transposeMatrix(const int src[][MAX_C], int dst[][MAX_C], int r, int c);

int main(void) {
    int r = 0, c = 0;
    int grid[MAX_R][MAX_C];
    int trans[MAX_C][MAX_R];
    int rowSums[MAX_R];
    int colSums[MAX_C];

    if (scanf("%d %d", &amp;r, &amp;c) != 2 || r &lt; 1 || r &gt; MAX_R || c &lt; 1 || c &gt; MAX_C) {
        return 1;
    }

    inputMatrix(grid, r, c);

    printf("MATRIX %dx%d:&#92;n", r, c);
    printMatrix(grid, r, c);

    printf("TOTAL: %d&#92;n", sumMatrix(grid, r, c));

    computeRowSums(grid, r, c, rowSums);
    printf("ROW_SUMS:");
    for (int i = 0; i &lt; r; i++) {
        printf(" %d", rowSums[i]);
    }
    printf("&#92;n");

    computeColSums(grid, r, c, colSums);
    printf("COL_SUMS:");
    for (int j = 0; j &lt; c; j++) {
        printf(" %d", colSums[j]);
    }
    printf("&#92;n");

    int maxR = 0, maxC = 0;
    int maxVal = findMaxCell(grid, r, c, &amp;maxR, &amp;maxC);
    printf("MAX_CELL: %d at (%d, %d)&#92;n", maxVal, maxR, maxC);

    transposeMatrix(grid, trans, r, c);
    printf("TRANSPOSE %dx%d:&#92;n", c, r);
    printMatrix(trans, c, r);

    return 0;
}

void inputMatrix(int g[][MAX_C], int r, int c) {
    for (int i = 0; i &lt; r; i++) {
        for (int j = 0; j &lt; c; j++) {
            scanf("%d", &amp;g[i][j]);
        }
    }
}

void printMatrix(const int g[][MAX_C], int r, int c) {
    for (int i = 0; i &lt; r; i++) {
        for (int j = 0; j &lt; c; j++) {
            printf("%5d", g[i][j]);
        }
        printf("&#92;n");
    }
}

int sumMatrix(const int g[][MAX_C], int r, int c) {
    int sum = 0;
    for (int i = 0; i &lt; r; i++) {
        for (int j = 0; j &lt; c; j++) {
            sum += g[i][j];
        }
    }
    return sum;
}

void computeRowSums(const int g[][MAX_C], int r, int c, int outSums[]) {
    for (int i = 0; i &lt; r; i++) {
        int s = 0;
        for (int j = 0; j &lt; c; j++) {
            s += g[i][j];
        }
        outSums[i] = s;
    }
}

void computeColSums(const int g[][MAX_C], int r, int c, int outSums[]) {
    for (int j = 0; j &lt; c; j++) {
        int s = 0;
        for (int i = 0; i &lt; r; i++) {
            s += g[i][j];
        }
        outSums[j] = s;
    }
}

int findMaxCell(const int g[][MAX_C], int r, int c, int *outRow, int *outCol) {
    int best = g[0][0];
    *outRow = 0;
    *outCol = 0;
    for (int i = 0; i &lt; r; i++) {
        for (int j = 0; j &lt; c; j++) {
            if (g[i][j] &gt; best) {
                best = g[i][j];
                *outRow = i;
                *outCol = j;
            }
        }
    }
    return best;
}

void transposeMatrix(const int src[][MAX_C], int dst[][MAX_C], int r, int c) {
    for (int i = 0; i &lt; r; i++) {
        for (int j = 0; j &lt; c; j++) {
            dst[j][i] = src[i][j];
        }
    }
}</code></pre>

<p><strong>4B. Lời giải <code>mem_probe.c</code> — Vì sao viết vậy:</strong> Hoàn thành <code>TODO 4B-1</code> bằng <code>(long)((i * 5 + j) * (int)sizeof(int))</code> và <code>TODO 4B-2</code> bằng vòng kiểm tra mọi <code>dm[i] != NULL</code> cùng <code>dm[i][j] == i * 10 + j</code> để tính cờ <code>DYNAMIC_2D_OK</code> từ điều kiện thật — sạch hoàn toàn lỗi chuẩn C11 (không trừ con trỏ giữa hai lần cấp phát khác nhau).</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;
#include &lt;stddef.h&gt;
#include &lt;string.h&gt;

typedef struct {
    char flagA;
    double value;
    char flagB;
} BadLayout;

typedef struct {
    double value;
    char flagA;
    char flagB;
} GoodLayout;

typedef struct {
    char name[16];
    int count;
} CounterItem;

static int decayedParamSize(int arr[]) {
    /* Co y do kich thuoc tham so mang bi suy bien thanh con tro */
    int *p = arr;
    return (int)sizeof(p);
}

static void bumpByValue(CounterItem item) {
    item.count += 10;
    strcpy(item.name, "CHANGED");
}

static void bumpByPointer(CounterItem *item) {
    item-&gt;count += 10;
    strcpy(item-&gt;name, "CHANGED");
}

int main(void) {
    printf("=== [1] Array decay (main vs function parameter) ===&#92;n");
    int a[10] = {10, 20, 30, 40, 50, 60, 70, 80, 90, 100};
    int sizeInMain = (int)sizeof(a);
    int elemSize = (int)sizeof(a[0]);
    int paramSize = decayedParamSize(a);
    printf("sizeof(a) in main    = %d bytes (%d elements)&#92;n", sizeInMain, sizeInMain / elemSize);
    printf("sizeof(int*) in func = %d bytes (WRONG count = %d)&#92;n", paramSize, paramSize / elemSize);
    printf("DECAY_PROVED         = %s&#92;n&#92;n", (paramSize &lt; sizeInMain) ? "YES" : "NO");

    printf("=== [2] Static 2D matrix row-major layout (int m[3][5]) ===&#92;n");
    int m[3][5] = {
        {1, 7, 6, 3, 7},
        {2, -9, 2, 5, 8},
        {-5, 40, 0, 5, 9}
    };
    int rowStride = (int)((char *)(m + 1) - (char *)m);
    int elemStride = (int)((char *)(m[0] + 1) - (char *)m[0]);
    int allMatch = 1;
    for (int i = 0; i &lt; 3; i++) {
        for (int j = 0; j &lt; 5; j++) {
            long realOff = (long)((char *)&amp;m[i][j] - (char *)m);
            long formulaOff = (long)((i * 5 + j) * (int)sizeof(int));
            if (realOff != formulaOff) {
                allMatch = 0;
            }
        }
    }
    printf("sizeof(m)=%d  row_stride=%d bytes  elem_stride=%d bytes&#92;n",
           (int)sizeof(m), rowStride, elemStride);
    printf("m[1][3]=%d  *(*(m+1)+3)=%d  offset(1,3)=%ld bytes&#92;n",
           m[1][3], *(*(m + 1) + 3), (long)((char *)&amp;m[1][3] - (char *)m));
    printf("ROW_MAJOR_MATCH      = %s&#92;n&#92;n", allMatch ? "YES" : "NO");

    printf("=== [3] Dynamic 2D matrix (int **dm, row+1 calloc) ===&#92;n");
    int rows = 3, cols = 5;
    int **dm = (int **)calloc((size_t)rows, sizeof(int *));
    if (dm == NULL) {
        return 1;
    }
    int zeroInitOk = 1;
    for (int i = 0; i &lt; rows; i++) {
        dm[i] = (int *)calloc((size_t)cols, sizeof(int));
        if (dm[i] == NULL) {
            for (int k = 0; k &lt; i; k++) {
                free(dm[k]);
            }
            free(dm);
            return 1;
        }
        for (int j = 0; j &lt; cols; j++) {
            if (dm[i][j] != 0) {
                zeroInitOk = 0;
            }
            dm[i][j] = i * 10 + j;
        }
    }
    /* Chuan C11: moi dm[i] la 1 khoi Heap doc lap, KHONG lay (char *)dm[1] - (char *)dm[0] (UB).
     * Chi kiem tra cac phep hop le: dm[i] != NULL, doc lai dung i*10+j, cac hang khac dia chi, va free dung thu tu. */
    int cellsOk = 1;
    for (int i = 0; i &lt; rows; i++) {
        if (dm[i] == NULL) {
            cellsOk = 0;
        } else {
            for (int j = 0; j &lt; cols; j++) {
                if (dm[i][j] != i * 10 + j) {
                    cellsOk = 0;
                }
            }
        }
    }
    int distinctRows = (dm[0] != dm[1] &amp;&amp; dm[1] != dm[2] &amp;&amp; dm[0] != dm[2]);
    int inRowStride = (int)((char *)(dm[1] + 1) - (char *)dm[1]);
    printf("dm[1][3]=%d  sizeof(dm)=%d (pointer!)  in_row_stride=%d bytes  rows_distinct=%s&#92;n",
           dm[1][3], (int)sizeof(dm), inRowStride, distinctRows ? "YES" : "NO");
    int freedRows = 0;
    for (int i = 0; i &lt; rows; i++) {
        free(dm[i]);
        dm[i] = NULL;
        freedRows++;
    }
    free(dm);
    dm = NULL;
    int dynamic2dOk = (zeroInitOk &amp;&amp; cellsOk &amp;&amp; distinctRows &amp;&amp; inRowStride == (int)sizeof(int) &amp;&amp; freedRows == rows &amp;&amp; dm == NULL);
    printf("DYNAMIC_2D_OK        = %s&#92;n&#92;n", dynamic2dOk ? "YES" : "NO");

    printf("=== [4] Struct padding &amp; field ordering (offsetof) ===&#92;n");
    printf("BadLayout  {char, double, char}: sizeof=%d  offsets=(%d, %d, %d)&#92;n",
           (int)sizeof(BadLayout),
           (int)offsetof(BadLayout, flagA),
           (int)offsetof(BadLayout, value),
           (int)offsetof(BadLayout, flagB));
    printf("GoodLayout {double, char, char}: sizeof=%d  offsets=(%d, %d, %d)&#92;n",
           (int)sizeof(GoodLayout),
           (int)offsetof(GoodLayout, value),
           (int)offsetof(GoodLayout, flagA),
           (int)offsetof(GoodLayout, flagB));
    printf("REORDER_SAVES_BYTES  = %s&#92;n&#92;n", (sizeof(GoodLayout) &lt; sizeof(BadLayout)) ? "YES" : "NO");

    printf("=== [5] Struct copy (=) &amp; pass-by-value vs pass-by-pointer ===&#92;n");
    CounterItem orig = {"LabA", 5};
    CounterItem copy = orig;
    copy.count = 99;
    printf("After copy=orig; copy.count=99 -&gt; orig=%s/%d  copy=%s/%d&#92;n",
           orig.name, orig.count, copy.name, copy.count);
    bumpByValue(orig);
    printf("After bumpByValue(orig)        -&gt; orig=%s/%d&#92;n", orig.name, orig.count);
    int valueProtected = (orig.count == 5 &amp;&amp; strcmp(orig.name, "LabA") == 0);
    bumpByPointer(&amp;orig);
    printf("After bumpByPointer(&amp;orig)     -&gt; orig=%s/%d&#92;n", orig.name, orig.count);
    int ptrUpdated = (orig.count == 15 &amp;&amp; strcmp(orig.name, "CHANGED") == 0);
    printf("STRUCT_SEMANTICS_OK  = %s&#92;n", (valueProtected &amp;&amp; ptrUpdated) ? "YES" : "NO");

    return 0;
}</code></pre>

<p><strong>5. Lời giải <code>q5.c</code> — Vì sao viết vậy:</strong> Lồng <code>DueDate</code> trong <code>Equipment</code>, dọn bộ đệm bằng <code>clearLine()</code> có chặn <code>EOF</code>, truyền <code>const Equipment *</code> cho <code>printOne</code> (chỉ tốn 8 byte con trỏ thay vì chép cả struct), sửa giá trị qua <code>eq-&gt;value += delta</code>, hoán đổi nguyên bản ghi bằng phép gán <code>=</code> khi sắp xếp, và giữ so sánh ngặt <code>&gt;</code> trong <code>printExpensive</code>.</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;math.h&gt;

#define MAX_ITEMS 50
#define EPS 1e-9

typedef struct {
    int day;
    int month;
    int year;
} DueDate;

typedef struct {
    int id;
    char category[20];
    char name[40];
    DueDate checkedDate;
    double value;
} Equipment;

void clearLine(void);
void inputEquipment(Equipment arr[], int n);
int findById(const Equipment arr[], int n, int targetId);
void adjustValue(Equipment *eq, double delta);
void sortByValueDesc(Equipment arr[], int n);
void printOne(const Equipment *eq);
void printAll(const Equipment arr[], int n);
int printExpensive(const Equipment arr[], int n, double threshold);

int main(void) {
    int n = 0;
    Equipment items[MAX_ITEMS];

    if (scanf("%d", &amp;n) != 1 || n &lt; 1 || n &gt; MAX_ITEMS) {
        return 1;
    }
    clearLine();

    inputEquipment(items, n);

    int targetId = 0;
    double deltaValue = 0.0;
    double minValue = 0.0;
    if (scanf("%d %lf %lf", &amp;targetId, &amp;deltaValue, &amp;minValue) != 3) {
        return 1;
    }

    int idx = findById(items, n, targetId);
    if (idx &gt;= 0) {
        adjustValue(&amp;items[idx], deltaValue);
        printf("UPDATED: id=%d new_value=%.2f&#92;n", items[idx].id, items[idx].value);
    } else {
        printf("UPDATED: NOT_FOUND&#92;n");
    }

    sortByValueDesc(items, n);

    printf("SORTED_INVENTORY:&#92;n");
    printAll(items, n);

    printf("ABOVE %.2f:&#92;n", minValue);
    int aboveCount = printExpensive(items, n, minValue);
    if (aboveCount == 0) {
        printf("(none)&#92;n");
    }
    printf("ABOVE_COUNT: %d&#92;n", aboveCount);

    return 0;
}

void clearLine(void) {
    int c;
    while ((c = getchar()) != '&#92;n' &amp;&amp; c != EOF) {
    }
}

void inputEquipment(Equipment arr[], int n) {
    for (int i = 0; i &lt; n; i++) {
        scanf("%d", &amp;arr[i].id);
        clearLine();
        arr[i].category[0] = '&#92;0';
        scanf("%19[^&#92;n]", arr[i].category);
        clearLine();
        arr[i].name[0] = '&#92;0';
        scanf("%39[^&#92;n]", arr[i].name);
        clearLine();
        scanf("%d %d %d",
              &amp;arr[i].checkedDate.day,
              &amp;arr[i].checkedDate.month,
              &amp;arr[i].checkedDate.year);
        scanf("%lf", &amp;arr[i].value);
        clearLine();
    }
}

int findById(const Equipment arr[], int n, int targetId) {
    for (int i = 0; i &lt; n; i++) {
        if (arr[i].id == targetId) {
            return i;
        }
    }
    return -1;
}

void adjustValue(Equipment *eq, double delta) {
    eq-&gt;value += delta;
}

void sortByValueDesc(Equipment arr[], int n) {
    for (int i = 0; i &lt; n - 1; i++) {
        int best = i;
        for (int j = i + 1; j &lt; n; j++) {
            int better = 0;
            if (arr[j].value &gt; arr[best].value + EPS) {
                better = 1;
            } else if (fabs(arr[j].value - arr[best].value) &lt;= EPS &amp;&amp; arr[j].id &lt; arr[best].id) {
                better = 1;
            }
            if (better) {
                best = j;
            }
        }
        if (best != i) {
            Equipment tmp = arr[i];
            arr[i] = arr[best];
            arr[best] = tmp;
        }
    }
}

void printOne(const Equipment *eq) {
    printf("%-5d | %-12s | %-22s | %02d/%02d/%04d | %8.2f&#92;n",
           eq-&gt;id,
           eq-&gt;category,
           eq-&gt;name,
           eq-&gt;checkedDate.day,
           eq-&gt;checkedDate.month,
           eq-&gt;checkedDate.year,
           eq-&gt;value);
}

void printAll(const Equipment arr[], int n) {
    for (int i = 0; i &lt; n; i++) {
        printOne(&amp;arr[i]);
    }
}

int printExpensive(const Equipment arr[], int n, double threshold) {
    int count = 0;
    for (int i = 0; i &lt; n; i++) {
        if (arr[i].value &gt; threshold) {
            printOne(&amp;arr[i]);
            count++;
        }
    }
    return count;
}</code></pre>

<p><strong>6. Lời giải <code>q6.c</code> — Đủ 6 điểm đã vá:</strong> (1) Thêm dấu <code>;</code> sau <code>} SensorNode;</code>; (2) Đổi <code>*p.reading</code> thành <code>p-&gt;reading</code>; (3) Thay <code>sizeof(arr)/sizeof(arr[0])</code> bằng tham số <code>n</code>; (4) Thay phép gán mảng bằng <code>strcpy</code>; (5) Đổi <code>applyCalibration</code> nhận con trỏ <code>SensorNode *s</code> và truyền <code>&amp;nodes[i]</code>; (6) Chuyển <code>i++</code> vào nhánh <code>else</code> trong <code>purgeCode</code>.</p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

#define MAX_NODES 30
#define MAX_CODES 30

typedef struct {
    int id;
    char label[24];
    int reading;
} SensorNode;

void applyOffset(SensorNode *p, int offset) {
    p-&gt;reading += offset;
}

void applyCalibration(SensorNode *s, int delta) {
    s-&gt;reading += delta;
}

int sumReadings(const int arr[], int n) {
    int total = 0;
    for (int i = 0; i &lt; n; i++) {
        total += arr[i];
    }
    return total;
}

void purgeCode(int arr[], int *pn, int target) {
    for (int i = 0; i &lt; *pn; ) {
        if (arr[i] == target) {
            for (int j = i; j &lt; *pn - 1; j++) {
                arr[j] = arr[j + 1];
            }
            (*pn)--;
        } else {
            i++;
        }
    }
}

int main(void) {
    int n = 0;
    SensorNode nodes[MAX_NODES];
    int readings[MAX_NODES];

    if (scanf("%d", &amp;n) != 1 || n &lt; 1 || n &gt; MAX_NODES) {
        return 1;
    }
    for (int i = 0; i &lt; n; i++) {
        if (scanf("%d %23s %d", &amp;nodes[i].id, nodes[i].label, &amp;nodes[i].reading) != 3) {
            return 1;
        }
    }

    int offset = 0, calDelta = 0;
    if (scanf("%d %d", &amp;offset, &amp;calDelta) != 2) {
        return 1;
    }

    applyOffset(&amp;nodes[0], offset);
    if (nodes[0].reading &gt;= 0) {
        strcpy(nodes[0].label, "CALIBRATED");
    } else {
        strcpy(nodes[0].label, "CHECK");
    }

    for (int i = 0; i &lt; n; i++) {
        applyCalibration(&amp;nodes[i], calDelta);
        readings[i] = nodes[i].reading;
    }

    int m = 0, badCode = 0;
    int codes[MAX_CODES];
    if (scanf("%d", &amp;m) != 1 || m &lt; 1 || m &gt; MAX_CODES) {
        return 1;
    }
    for (int i = 0; i &lt; m; i++) {
        if (scanf("%d", &amp;codes[i]) != 1) {
            return 1;
        }
    }
    if (scanf("%d", &amp;badCode) != 1) {
        return 1;
    }

    purgeCode(codes, &amp;m, badCode);

    printf("NODES:&#92;n");
    for (int i = 0; i &lt; n; i++) {
        printf("%d %s %d&#92;n", nodes[i].id, nodes[i].label, nodes[i].reading);
    }
    printf("READING_SUM: %d&#92;n", sumReadings(readings, n));
    printf("CLEAN_CODES (%d):", m);
    if (m == 0) {
        printf(" (empty)");
    } else {
        for (int i = 0; i &lt; m; i++) {
            printf(" %d", codes[i]);
        }
    }
    printf("&#92;n");

    return 0;
}</code></pre>

<p><strong>Output máy chấm chạy thật (chế độ thường <code>bash cham.sh</code> và <code>SANITIZE=1 bash cham.sh</code>):</strong></p>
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
</details>

<h3>🚀 Thử thách thêm</h3>
<p>Đạt <code>18/18</code> sớm? Hãy thử 3 bài nâng cấp sát thực tế đi làm:</p>
<ol>
<li><strong>Nén mảng một lượt O(n) bằng 2 chỉ số cho <code>removeAll</code> (nâng cấp <code>q3.c</code>):</strong> Cách dồn trái lồng vòng lặp tốn tới <code>O(n²)</code> phép gán nếu xoá nhiều phần tử. Viết lại <code>removeAll</code> chỉ dùng <strong>một vòng lặp duy nhất</strong> với hai chỉ số <code>readIdx</code> (đọc) và <code>writeIdx</code> (ghi). <strong>Đạt khi:</strong> <code>bash cham.sh q3</code> vẫn đạt <code>3/3</code> và hàm <code>removeAll</code> không còn vòng <code>for</code> lồng bên trong.</li>
<li><strong>Ma trận động 2 chiều <code>int **</code> có thu hồi an toàn khi lỗi <code>NULL</code> (nâng cấp <code>q4.c</code>):</strong> Thay <code>int grid[MAX_R][MAX_C]</code> bằng cấp phát động <code>int **grid</code> (<code>r + 1</code> lần <code>calloc</code>) và <code>int **trans</code> (<code>c + 1</code> lần <code>calloc</code>), giải phóng từng hàng trước rồi mới <code>free(grid)</code>. <strong>Đạt khi:</strong> <code>SANITIZE=1 bash cham.sh q4</code> đạt <code>3/3</code> với 0 lỗi rò rỉ/bộ nhớ và chạy được với mọi <code>r, c</code>.</li>
<li><strong>Menu quản lý kho LabFlow &amp; sắp xếp theo nhiều tiêu chí (nâng cấp <code>q5.c</code>):</strong> Bổ sung menu cho <code>q5.c</code> gồm Thêm thiết bị, Tìm theo ID, Xoá theo ID (dồn trái mảng struct), Sắp xếp theo ngày kiểm định <code>checkedDate</code> (năm → tháng → ngày), và Sắp xếp theo tên <code>name</code> (dùng <code>strcmp</code>, mở đường sang <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-2-string-h">Bài 9.2</a>). <strong>Đạt khi:</strong> sắp theo ngày xếp <code>05/07/2026</code> trước <code>12/08/2026</code> và xoá một thiết bị giảm <code>n</code> mà không làm lệch bản ghi còn lại.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Khi đi làm — dù bạn viết firmware C/C++ trong <a href="/courses/nhung-iot-chuyen-sau">Nhúng &amp; IoT chuyên sâu</a>, tối ưu cấu trúc dữ liệu ở <a href="/courses/data-structures-and-algorithms">Cấu trúc dữ liệu &amp; Giải thuật (CSD201)</a>, hay làm việc với mảng/Buffer trong Node.js và Java — việc hiểu bộ nhớ liền kề và tính cục bộ cache (cache locality) quyết định trực tiếp hiệu năng. Kể cả ở TypeScript/Java, hiểu vì sao <code>ArrayList</code> nhân đôi mảng nền (giống <code>realloc</code>), vì sao tìm nhị phân buộc dữ liệu phải đã sắp, và vì sao vừa duyệt vừa xoá hay bỏ sót phần tử sẽ giúp bạn tránh rất nhiều lỗi production khó tìm (xem thêm <a href="/courses/debug-co-phuong-phap">Gỡ lỗi có phương pháp</a>).</p>
<ul>
<li><strong>Câu phỏng vấn 1: Vì sao <code>sizeof(arr) / sizeof(arr[0])</code> chạy đúng trong <code>main()</code> nhưng sai khi đưa vào hàm phụ?</strong><br><em>Trả lời mẫu:</em> Trong C, khi truyền mảng vào hàm, tên mảng bị suy biến (array decay) thành con trỏ trỏ tới phần tử đầu tiên (<code>T *</code>). Bên trong hàm, <code>sizeof(arr)</code> trả về kích thước con trỏ (8 byte trên máy 64-bit) chứ không phải kích thước cả mảng, nên luôn phải truyền thêm tham số độ dài <code>n</code>.</li>
<li><strong>Câu phỏng vấn 2: Khi nào chọn Selection Sort, khi nào chọn Bubble Sort có cờ <code>swapped</code>, và vì sao Binary Search bắt buộc mảng đã sắp?</strong><br><em>Trả lời mẫu:</em> Cả hai đều tốn <code>O(n²)</code> phép so sánh ở trường hợp xấu nhất, nhưng Selection Sort chỉ đổi chỗ tối đa <code>n - 1</code> lần (lợi khi mỗi lần hoán đổi struct lớn rất tốn kém), còn Bubble Sort có cờ dừng sớm trong <code>O(n)</code> nếu mảng gần như đã sắp. Binary Search loại bỏ một nửa không gian tìm kiếm ở mỗi bước dựa vào so sánh với phần tử giữa — nếu mảng chưa sắp, việc bỏ một nửa có thể vứt luôn phần tử cần tìm mà không báo lỗi.</li>
<li><strong>Câu phỏng vấn 3: Vì sao <code>sizeof(struct { char a; double b; char c; })</code> ra 24 byte thay vì 10 byte, và vì sao không so sánh hai <code>struct</code> bằng <code>==</code> hay <code>memcmp</code>?</strong><br><em>Trả lời mẫu:</em> Trình biên dịch chèn byte đệm canh hàng (padding) để <code>double b</code> bắt đầu tại độ lệch chia hết cho 8 (offset 8) và làm tròn tổng cỡ struct thành bội của 8 (24 byte) nhằm canh thẳng hàng khi lập mảng struct; xếp lại thành <code>{ double b; char a; char c; }</code> giảm xuống còn 16 byte. C cấm <code>==</code> trên struct và <code>memcmp</code> không an toàn vì các byte đệm có thể chứa rác khác nhau dù mọi trường dữ liệu bằng hệt nhau.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Contiguous storage (Lưu trữ liền kề)</span><span class="v">Một khối RAM liên tục không có khe hở, giúp tính thẳng địa chỉ phần tử <code>i</code> bằng <code>base + i × sizeof(T)</code>.</span></div>
<div class="kv"><span class="k">Array decay (Suy biến mảng)</span><span class="v">Tên mảng tự chuyển thành con trỏ trỏ tới phần tử đầu khi truyền vào hàm, làm mất thông tin tổng kích thước mảng.</span></div>
<div class="kv"><span class="k">Sentinel value (Giá trị canh)</span><span class="v">Giá trị đặc biệt (như số <code>0</code> trong <code>q1.c</code>) dùng để báo hiệu dừng nhập chứ không lưu thành dữ liệu.</span></div>
<div class="kv"><span class="k">Row-major order (Lưu theo hàng)</span><span class="v">Cách C trải phẳng mảng 2 chiều trong RAM: hết toàn bộ hàng 0 tới hàng 1, nên <code>m[i][j]</code> nằm tại độ lệch <code>(i × SỐ_CỘT + j)</code>.</span></div>
<div class="kv"><span class="k">Struct / Record (Cấu trúc / Bản ghi)</span><span class="v">Kiểu dữ liệu do người dùng định nghĩa gom nhiều trường có thể khác kiểu thành một khối sao chép được bằng <code>=</code>.</span></div>
<div class="kv"><span class="k">Padding &amp; alignment (Byte đệm &amp; canh hàng)</span><span class="v">Các byte trống trình biên dịch chèn thêm để mỗi trường nằm đúng bội số địa chỉ tối ưu cho CPU.</span></div>
<div class="kv"><span class="k">Member access (Truy cập trường <code>.</code> vs <code>-&gt;</code>)</span><span class="v">Dấu chấm <code>s.trường</code> dùng với biến struct; mũi tên <code>p-&gt;trường</code> là viết gọn của <code>(*p).trường</code> dùng với con trỏ struct.</span></div>
<div class="kv"><span class="k">Order preservation (Giữ nguyên thứ tự gốc)</span><span class="v">Chép mảng sang bản tạm <code>temp[]</code> trước khi sắp xếp để in, giữ nguyên vị trí các phần tử trong mảng đang lưu.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Mảng 1 chiều cho truy cập <code>O(1)</code> theo công thức <code>base + i × sizeof(T)</code> nhưng C không tự kiểm biên — luôn giữ vòng lặp <code>0..n-1</code>, truyền kèm <code>n</code> vào hàm, khởi tạo <code>max = a[0]</code>, và nới rộng mảng động bằng <code>realloc</code> qua biến tạm.</li>
<li>Mọi hàm tìm kiếm tuân hợp đồng trả về chỉ số <code>0..n-1</code> hoặc <code>-1</code>; tìm nhị phân yêu cầu mảng đã sắp và điểm giữa chống tràn <code>i + (j - i) / 2</code>; Selection Sort tối ưu số lần đổi chỗ còn Bubble Sort có cờ dừng sớm khi mảng đã sắp.</li>
<li>Trong các thao tác CRUD trên mảng: <code>removeAll</code> tuyệt đối không tăng <code>i</code> khi vừa dồn xoá, so sánh số thực phải dùng <code>fabs(a - b) &lt; EPS</code>, và in sắp xếp giữ nguyên vị trí phải thao tác trên mảng tạm.</li>
<li>Ma trận tĩnh 2 chiều trải phẳng theo hàng (row-major, nên hàm bắt buộc khai số cột), còn ma trận động <code>int **</code> cấp phát <code>row + 1</code> khối và phải giải phóng từng hàng trước khi <code>free</code> mảng con trỏ.</li>
<li><code>struct</code> chép nguyên khối bằng <code>=</code> (kể cả mảng <code>char[]</code> bên trong) và truyền vào hàm theo giá trị trừ khi truyền con trỏ (<code>-&gt;</code>); hoàn tất Chương 8 bằng cách làm thêm <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-workshop3">Workshop 3</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-quiz">Quiz chương 8</a>, rồi bước sang <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-1-chuoi">Chương 9 — Chuỗi</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-1-file">Chương 10 — Tệp tin</a>.</li>
</ul>

<a class="link-card" href="https://en.cppreference.com/w/c" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">cppreference — Tài liệu chuẩn ngôn ngữ C (Mảng &amp; Struct)</span><span class="lc-sub">Tra cứu quy tắc chuẩn C11 về khai báo mảng, suy biến con trỏ, canh hàng struct và thư viện chuẩn.</span></span>
</a>
<a class="link-card" href="https://en.cppreference.com/w/c/memory" target="_blank" rel="noopener">
  <span class="lc-ico">🧠</span>
  <span class="lc-body"><span class="lc-title">cppreference — Quản lý bộ nhớ động (calloc, realloc, free)</span><span class="lc-sub">Xem đặc tả chính xác về khởi tạo 0 của calloc, hành vi realloc(NULL, size), xử lý lỗi NULL và giải phóng bộ nhớ.</span></span>
</a>
<a class="link-card" href="https://gcc.gnu.org/onlinedocs/gcc/Warning-Options.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu GCC — Tuỳ chọn cảnh báo (-Wall, -Wextra)</span><span class="lc-sub">Hiểu các cờ cảnh báo giúp bắt sớm lỗi sizeof trên tham số mảng, biến chưa dùng và sai định dạng.</span></span>
</a>
<a class="link-card" href="https://clang.llvm.org/docs/AddressSanitizer.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Clang — AddressSanitizer (ASan)</span><span class="lc-sub">Tìm hiểu cách -fsanitize=address phát hiện lỗi tràn mảng và lỗi bộ nhớ Heap mà C âm thầm bỏ qua.</span></span>
</a>
</div>
`,
};
