/**
 * PRF192 — 🧪 Lab 6 — LabFlow Pointers & Heap: &, *, malloc/calloc/realloc/free & ASan / 🧪 Lab 6 — Con trỏ & Heap cho LabFlow: &, *, malloc/calloc/realloc/free & ASan
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-prf192/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (soat/prf192-lab-6.v*.md). Ghép bằng ghep-lab-academy.mjs 2026-12-06T22:49.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-prf192/chay/prf192-lab-6/. SINH LẠI bằng ghep.mjs của làn — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 6 — LabFlow Pointers & Heap: &, *, malloc/calloc/realloc/free & ASan|||🧪 Lab 6 — Con trỏ & Heap cho LabFlow: &, *, malloc/calloc/realloc/free & ASan",
  slug: "prf192-lab-6",
  type: 'EXERCISE',
  description: "Buổi luyện thực hành kiểu đề PE chấm máy cho Chương 6 PRF192: 5 bài C luyện con trỏ, truyền tham số địa chỉ, số học con trỏ, malloc/calloc/realloc/free cho LabFlow, thí nghiệm đo thật 4 vùng RAM ptr_probe.c, máy chấm cham.sh và cứu 6 lỗi kinh điển bằng -Wall -Wextra + AddressSanitizer.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Practical Lab · Pointers &amp; Dynamic Memory (PE Drill)</span>
<h2>Control LabFlow memory directly: pointers, pass by reference, pointer arithmetic, malloc/calloc/realloc/free &amp; ASan</h2>
<p class="lead">In Lab 5, you watched <code>brokenSwap(a, b)</code> fail in front of your eyes because C copies every argument by value. Chapter 6 hands you the one mechanism C gives you to reach across stack frames and request memory at runtime: <strong>pointers</strong> and the <strong>Heap</strong>. In this machine-graded PE drill, you will build four LabFlow sensor/access utilities using <code>&amp;</code>, <code>*</code>, double pointers, pointer arithmetic, <code>malloc</code>, <code>calloc</code>, <code>realloc</code>, and <code>free</code>, measure all four RAM segments live with <code>ptr_probe.c</code>, and rescue a broken teammate file containing 6 classic memory bugs using <code>-Wall -Wextra</code> and AddressSanitizer.</p>

<h3>🎬 Scenario</h3>
<p>Two concrete goals drive this session. First, your <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-final-exam-pe">PRF192 Practical Exam (PE)</a> is an 85-minute machine-graded test (30% of the course, coursework grade) covering CLO2–CLO8 — specifically <strong>CLO5</strong>: using <code>&amp;</code> and <code>*</code>, passing addresses so functions modify caller variables, and managing dynamic memory with <code>malloc</code>/<code>free</code> without crashing or misformatting a single space. Second, your <strong>LabFlow</strong> IoT prototype from <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-5">Lab 5</a> now has to process variable-length sensor batches and live lab door-badge streams whose size is unknown at compile time.</p>
<p>Read all five Chapter 6 foundation lessons before coding: <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-0a-slides-con-tro-co-ban">6.0a — Pointers, &amp;, * &amp; pointer arithmetic (slides 1–18)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-0b-slides-con-tro-cap-phat-dong">6.0b — Pointers as parameters &amp; malloc/calloc/realloc/free (slides 19–35)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-1-con-tro">6.1 — What is a pointer? &amp; and *</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-2-pass-by-reference">6.2 — Pointers as parameters (pass by reference)</a>, and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-3-malloc">6.3 — Dynamic allocation: malloc &amp; free</a>. Chapter 6 has no built-in Workshop, so this lab is your primary hands-on PE training ground for pointers. Estimated duration: <strong>75–90 minutes</strong>.</p>

<div class="callout ok"><p><strong>Everyday mental models before you touch the keyboard:</strong></p>
<ul>
<li><strong>Variable vs. Pointer:</strong> A variable is a numbered <strong>storage locker</strong> holding an item. A pointer is a <strong>sticky note</strong> with a locker number written on it. <code>&amp;x</code> reads the number painted on locker <code>x</code>; <code>*p</code> walks to the locker written on note <code>p</code> and opens it.</li>
<li><strong>Pass by reference:</strong> Calling <code>scanf("%d", &amp;x)</code> hands the delivery courier your <strong>street address</strong> so they can drop the package inside your house. Calling <code>swapInt(&amp;a, &amp;b)</code> hands the function the locker numbers of <code>a</code> and <code>b</code> instead of photocopying their contents.</li>
<li><strong><code>malloc</code> / <code>calloc</code> / <code>realloc</code> / <code>free</code>:</strong> Renting extra warehouse bays at runtime. <code>malloc</code> hands you a raw bay still full of the previous tenant's junk (uninitialized); <code>calloc</code> sweeps every byte to zero first; <code>realloc</code> resizes your lease — and may move your goods to a brand-new building (a new address!); <code>free</code> returns the key. Forgetting to return the key is a <strong>memory leak</strong>; sneaking back in after returning the key is <strong>use-after-free</strong>.</li>
</ul></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1 · q1.c</span><span class="lz-t">Pass by reference &amp; int**</span><span class="lz-d"><code>swapInt</code>, <code>sort3Asc</code>, 2-level pointer <code>applyBonus</code>, and multi-return <code>splitPackets</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 2 · q2.c</span><span class="lz-t">malloc &amp; pointer math</span><span class="lz-d">Runtime-sized <code>double</code> buffer, <code>scanf("%lf", p)</code>, pure pointer traversal (no <code>[]</code>), <code>pMin - start</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 3 · q3.c</span><span class="lz-t">calloc &amp; growing realloc</span><span class="lz-d">Zero-initialized room counter via <code>calloc</code> + auto-doubling swipe log via safe temporary <code>realloc</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 4 · q4.c + probe</span><span class="lz-t">Two-pointer filter &amp; RAM probe</span><span class="lz-d">In-place filter/reverse + shrinking <code>realloc</code>, paired with live 4-segment &amp; little-endian measurements.</span></div>
<div class="lz-step"><span class="lz-k">Task 5 · q5.c</span><span class="lz-t">6-bug rescue with ASan</span><span class="lz-d">Wave 1 catches 2 compiler bugs (<code>-Wall -Wextra</code>); Wave 2 uses ASan, grader diffs, and manual audit to uncover the remaining 4 bugs.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Code segment</span><span class="lz-v">Compiled machine instructions of <code>main</code> and helper functions (read-only; address taken with <code>&amp;main</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Data segment</span><span class="lz-v">Global and <code>static</code> variables such as <code>g_maxNodes</code> — alive for the entire program run.</span></div>
<div class="lz-layer"><span class="lz-k">Heap (typically grows upward ↑)</span><span class="lz-v">Unnamed blocks rented via <code>malloc</code>/<code>calloc</code>/<code>realloc</code> — stay alive across function returns until you call <code>free</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Stack (typically grows downward ↓)</span><span class="lz-v">Local variables and pointer variables themselves (<code>double *samples</code> lives here, holding a Heap address) — destroyed automatically on <code>return</code>.</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>After completing this lab, you can prove five essential Chapter 6 skills:</p>
<ul>
<li>I can write functions that modify caller variables and return multiple outputs via pointer parameters (<code>int *</code>, <code>double *</code>) and update a target through a two-level pointer (<code>int **</code>).</li>
<li>I can allocate runtime-sized memory with <code>malloc</code> and zero-initialized counters with <code>calloc</code>, always checking <code>== NULL</code> and always multiplying by <code>sizeof(Type)</code>.</li>
<li>I can traverse, scan, filter, and reverse dynamic buffers using pointer arithmetic (<code>p + i</code>, <code>p++</code>, <code>*p++</code>, <code>p2 - p1</code>) and valid pointer comparisons (<code>p &lt; end</code>, <code>left &lt; right</code>).</li>
<li>I can grow or shrink a Heap block safely using <code>realloc</code> through a temporary pointer (<code>tmp</code>) and release every block exactly once with <code>free(p); p = NULL;</code>.</li>
<li>I can diagnose classic pointer and memory bugs in two passes: compiler diagnostics (<code>-std=c11 -Wall -Wextra</code>) followed by runtime sanitizers (<code>-g -fsanitize=address,undefined</code>) and manual leak auditing.</li>
</ul>

<div class="callout ok"><p><strong>Done when (whole lab):</strong></p><ul>
<li>All five tasks <code>q1.c</code>–<code>q5.c</code> and <code>ptr_probe.c</code> compile cleanly with <code>-std=c11 -Wall -Wextra</code> (<strong>0 errors, 0 warnings</strong>) and follow strict C11 (only <code>&lt;stdio.h&gt;</code> and <code>&lt;stdlib.h&gt;</code>).</li>
<li>Running <code>bash cham.sh</code> outputs <code>KET QUA: 15/15 test DAT</code> (on macOS/Linux, <code>SANITIZE=1 bash cham.sh</code> also outputs <code>KET QUA: 15/15 test DAT</code> with zero AddressSanitizer/UBSan errors).</li>
<li>Running <code>./ptr_probe</code> confirms all 5 live measurements (4 distinct memory regions, identical pointer sizes vs. distinct base-type sizes, 1/4/8 byte steps, <code>(*p)++</code> vs. <code>*p++</code>, and byte-level mutation <code>515</code> → <code>512</code>).</li>
<li>Every <code>malloc</code>/<code>calloc</code> call across <code>q2.c</code>–<code>q5.c</code> checks <code>NULL</code> and pairs with a matching <code>free(p); p = NULL;</code> on every exit path.</li>
</ul></div>

<h3>🧰 Setup</h3>
<p>You need a C11 compiler (Dev-C++ / MinGW-w64 or VS Code + MinGW-w64 on Windows, Apple clang via <code>gcc</code>/<code>clang</code> on macOS, or GCC on Linux). If you do not have one yet, set it up with <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-0-5-cai-dat-moi-truong">Lesson 0.5 — Installing Dev-C++ / VS Code</a>.</p>
<p class="note-ct"><strong>Authoring environment &amp; portability notes:</strong> All solutions, compiler diagnostics, ASan logs, and expected outputs below were compiled and run for real on the authoring machine (<strong>macOS arm64, Apple clang 21.0.0</strong>, where <code>gcc</code> invokes clang). Your machine may differ in three ways: (1) On Windows GCC/MinGW (Dev-C++) or Linux GCC, compiler warning wording and line notes differ — if a warning looks different, diagnose by reading the code and running tests; (2) Older Windows MinGW/Dev-C++ toolchains may not support <code>-fsanitize=address</code> — use the default <code>bash cham.sh</code> mode there and verify memory safety via code audit, WSL, or Linux/macOS; (3) On macOS arm64, Apple clang's ASan catches buffer overflows, use-after-free, and double-free, while <code>detect_leaks</code> is unsupported on this platform — so you must still audit every <code>malloc</code>/<code>free</code> pair by eye. Finally, when piping input with <code>&lt; tests/q1-1.in</code>, typed characters are <em>not</em> echoed on screen; when typing manually, you will see your own input too.</p>

<p><strong>Starter directory layout:</strong></p>
<pre><code class="language-text">khoi-dau/
├── cham.sh
├── q1.c
├── q2.c
├── q3.c
├── q4.c
├── q5.c
├── ptr_probe.c
└── tests/
    ├── q1-1.in  q1-1.ans  q1-2.in  q1-2.ans  q1-3.in  q1-3.ans
    ├── q2-1.in  q2-1.ans  q2-2.in  q2-2.ans  q2-3.in  q2-3.ans
    ├── q3-1.in  q3-1.ans  q3-2.in  q3-2.ans  q3-3.in  q3-3.ans
    ├── q4-1.in  q4-1.ans  q4-2.in  q4-2.ans  q4-3.in  q4-3.ans
    └── q5-1.in  q5-1.ans  q5-2.in  q5-2.ans  q5-3.in  q5-3.ans</code></pre>

<p><strong>Step 1 — Build the entire starter kit locally</strong> (macOS Terminal, Linux Terminal, or <strong>Git Bash</strong> on Windows). Copy and run this single command block — it creates <code>khoi-dau/</code> with <code>cham.sh</code>, <code>q1.c</code>–<code>q5.c</code>, <code>ptr_probe.c</code>, and all 15 test pairs (<code>tests/q1-1.in</code>..<code>q5-3.ans</code>):</p>
<pre><code class="language-bash">mkdir -p khoi-dau/tests &amp;&amp; cd khoi-dau
cat &gt; cham.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
# May cham nho kieu PE cho Lab chuong 6 (chay tren macOS / Linux / Git Bash Windows)
# Cach dung:
#   bash cham.sh                -&gt; cham tat ca q1..q5 (chuan C11 + -Wall -Wextra)
#   bash cham.sh q1             -&gt; cham rieng q1
#   SANITIZE=1 bash cham.sh     -&gt; bat them -g -fsanitize=address,undefined (macOS / Linux)

set -u

CC="&#36;{CC:-gcc}"
SANITIZE="&#36;{SANITIZE:-0}"

if [ "$#" -gt 0 ]; then
    TARGETS=("$@")
else
    TARGETS=(q1 q2 q3 q4 q5)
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
    if ! "$CC" "&#36;{CFLAGS[@]}" -o "$q" "$q.c" 2&gt;"$WARN_FILE"; then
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

        if command -v timeout &gt;/dev/null 2&gt;&amp;1; then
            timeout 5 "./$q" &lt; "$in_file" 2&gt;"$err_tmp" | tr -d '&#92;r' &gt; "$out_tmp"
            rc=&#36;{PIPESTATUS[0]}
        else
            "./$q" &lt; "$in_file" 2&gt;"$err_tmp" | tr -d '&#92;r' &gt; "$out_tmp"
            rc=&#36;{PIPESTATUS[0]}
        fi

        tr -d '&#92;r' &lt; "$ans_file" &gt; "$ans_tmp"

        if [ "$rc" -eq 124 ]; then
            echo "  [TREO] $name (vuot 5 giay - kha nang vong lap vo han)"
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

/* TODO 1: Khai bao 4 nguyen mau ham (prototype):
 *   void swapInt(int *px, int *py);
 *   void sort3Asc(int *pa, int *pb, int *pc);
 *   void applyBonus(int **ppMax, int delta);
 *   void splitPackets(int total, int step, int *fullPacks, int *leftover);
 */

int main(void) {
    int a, b, c, step, delta;
    int packs = 0, rem = 0;
    int *pMax = NULL;

    if (scanf("%d %d %d %d %d", &amp;a, &amp;b, &amp;c, &amp;step, &amp;delta) != 5 || step &lt;= 0) {
        return 0;
    }

    /* TODO 2:
     * 1. Goi sort3Asc(&amp;a, &amp;b, &amp;c) de sap xep tang dan truc tiep tren a, b, c.
     * 2. In dong 1: printf("Sorted: %d %d %d&#92;n", a, b, c);
     * 3. Cho pMax tro vao c (gia tri lon nhat), roi goi applyBonus(&amp;pMax, delta).
     * 4. In dong 2: printf("After bonus: %d&#92;n", c);
     * 5. Tinh total = a + b + c, goi splitPackets(total, step, &amp;packs, &amp;rem).
     * 6. In dong 3: printf("Total: %d | Packs: %d | Leftover: %d&#92;n", total, packs, rem);
     */
    (void)packs;
    (void)rem;
    (void)pMax;

    return 0;
}

/* TODO 3: Dinh nghia 4 ham ben duoi main */
EOF
cat &gt; q2.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

void analyzeSamples(const double *start, int n, int *minIdx, int *maxIdx, double *avg);
int countAbove(const double *start, int n, double threshold);

int main(void) {
    int n;
    double threshold;

    if (scanf("%d %lf", &amp;n, &amp;threshold) != 2) {
        return 0;
    }
    if (n &lt;= 0) {
        printf("INVALID_COUNT&#92;n");
        return 0;
    }

    /* TODO 1: Cap phat dong mang n so double bang malloc((size_t)n * sizeof(double)).
     * Kiem tra NULL: neu NULL thi in "ALLOC_FAILED&#92;n" va return 1.
     */
    double *samples = NULL;

    /* TODO 2: Doc n so thuc bang so hoc con tro (KHONG dung toan tu chi so mang va KHONG dung &amp;p):
     * for (double *p = samples; p &lt; samples + n; p++) { ... scanf("%lf", p) ... }
     */

    /* TODO 3: Goi analyzeSamples(samples, n, &amp;minIdx, &amp;maxIdx, &amp;avg)
     * va cnt = countAbove(samples, n, threshold), roi in 3 dong theo dac ta:
     *   Min: %.2f at index %d
     *   Max: %.2f at index %d
     *   Avg: %.2f | Above threshold: %d
     * (truy cap gia tri min/max bang *(samples + minIdx) va *(samples + maxIdx))
     */

    /* TODO 4: Giai phong bo nho dong va gan samples = NULL */
    (void)samples;
    (void)threshold;
    return 0;
}

void analyzeSamples(const double *start, int n, int *minIdx, int *maxIdx, double *avg) {
    /* TODO 5: Duyet bang con tro p tu start den start + n (KHONG dung toan tu chi so mang).
     * Giu con tro pMin, pMax; tinh *minIdx = (int)(pMin - start),
     * *maxIdx = (int)(pMax - start), va *avg = sum / n.
     */
    (void)start;
    (void)n;
    (void)minIdx;
    (void)maxIdx;
    (void)avg;
}

int countAbove(const double *start, int n, double threshold) {
    /* TODO 6: Duyet bang *p++ de dem so phan tu lon hon han threshold (KHONG dung toan tu chi so mang) */
    (void)start;
    (void)n;
    (void)threshold;
    return 0;
}
EOF
cat &gt; q3.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

int main(void) {
    int k;
    if (scanf("%d", &amp;k) != 1 || k &lt; 1 || k &gt; 50) {
        return 0;
    }

    /* TODO 1: Dung calloc((size_t)(k + 1), sizeof(int)) cap phat bang tan suat freq
     * (moi o tu dong bang 0). Kiem tra NULL.
     */
    int *freq = NULL;

    /* TODO 2: Dung malloc cap phat mang dong log voi suc chua ban dau cap = 2,
     * len = 0, ignored = 0, resizeCount = 0. Kiem tra NULL (nho free(freq) neu that bai).
     */
    int *log = NULL;
    int cap = 2;
    int len = 0;
    int ignored = 0;
    int resizeCount = 0;

    /* TODO 3: Doc vong lap ma phong room den khi gap 0 (hoac het input):
     * - Neu room &lt; 1 || room &gt; k: tang ignored, continue.
     * - Neu len == cap: tang gap doi newCap = cap * 2, goi realloc qua bien tam tmp!
     *   Neu tmp == NULL: free(log), free(freq), return 1.
     *   Nguoc lai: log = tmp; cap = newCap; resizeCount++;
     * - Luu log[len++] = room; va tang freq[room]++.
     */

    /* TODO 4: In ket qua dung dinh dang:
     *   Events: %d | Ignored: %d | Resizes: %d | FinalCap: %d
     *   Log: ... (hoac "Log: EMPTY" neu len == 0; khong du dau cach cuoi dong)
     *   Room 1: ... den Room k: ...
     */

    /* TODO 5: Giai phong ca log va freq, gan ca hai ve NULL */
    (void)freq;
    (void)log;
    (void)cap;
    (void)len;
    (void)ignored;
    (void)resizeCount;
    return 0;
}
EOF
cat &gt; q4.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

void filterPositive(int *arr, int *pLen);
void reverseInPlace(int *arr, int len);

int main(void) {
    int n, i;
    if (scanf("%d", &amp;n) != 1 || n &lt; 1 || n &gt; 500) {
        return 0;
    }

    int *arr = (int *)malloc((size_t)n * sizeof(int));
    if (arr == NULL) {
        printf("ALLOC_FAILED&#92;n");
        return 1;
    }

    for (i = 0; i &lt; n; i++) {
        if (scanf("%d", arr + i) != 1) {
            free(arr);
            arr = NULL;
            return 0;
        }
    }

    /* TODO 1: Dat len = n; goi filterPositive(arr, &amp;len);
     * Neu len &gt; 0: thu nho bo nho bang realloc an toan qua bien tam tmp,
     * roi goi reverseInPlace(arr, len);
     */

    /* TODO 2: In 2 dong dung dac ta:
     *   Kept: %d/%d
     *   Reversed: ... (hoac "Reversed: EMPTY" neu len == 0)
     */

    free(arr);
    arr = NULL;
    return 0;
}

void filterPositive(int *arr, int *pLen) {
    /* TODO 3: Dung 2 con tro readPtr va writePtr cung chay tu arr den arr + *pLen.
     * Phan tu &gt; 0 thi chep sang *writePtr va tang writePtr.
     * Cuoi ham cap nhat *pLen = (int)(writePtr - arr).
     */
    (void)arr;
    (void)pLen;
}

void reverseInPlace(int *arr, int len) {
    /* TODO 4: Neu len &lt;= 1 thi return ngay (tranh tinh arr - 1).
     * Dung 2 con tro left = arr, right = arr + len - 1;
     * lap while (left &lt; right) hoan doi *left va *right, roi left++, right--.
     */
    (void)arr;
    (void)len;
}
EOF
cat &gt; q5.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

/* LabFlow sensor load report — teammate draft (contains 6 pointer/memory bugs) */

int *getDefaultCap(void) {
    int cap = 100;
    return &amp;cap;
}

void swapBad(int *a, int *b) {
    int *tmp = a;
    a = b;
    b = tmp;
}

int main(void) {
    int n, i;
    if (scanf("%d", &amp;n) != 1 || n &lt; 2 || n &gt; 100) {
        return 0;
    }

    int *arr = (int *)malloc((size_t)n);

    for (i = 0; i &lt; n; i++) {
        scanf("%d", arr + i);
    }

    int *pFirst, pLast;
    pFirst = &amp;arr[0];
    pLast = &amp;arr[n - 1];
    swapBad(pFirst, pLast);

    int *peak = (int *)malloc(sizeof(int));
    *peak = arr[0];
    int sum = 0;
    for (i = 0; i &lt; n; i++) {
        if (arr[i] &gt; *peak) {
            *peak = arr[i];
        }
        sum += arr[i];
    }

    int *capPtr = getDefaultCap();
    int limit = *capPtr;

    free(arr);

    printf("After swap: first=%d last=%d&#92;n", arr[0], arr[n - 1]);
    printf("Max: %d | Sum: %d&#92;n", *peak, sum);
    printf("Status: %s&#92;n", (sum &gt; limit) ? "OVER_CAP" : "OK");

    return 0;
}
EOF
cat &gt; ptr_probe.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

/* Thi nghiem thuc te Chuong 6: quan sat 4 vung RAM, sizeof, buoc nhay, (*p)++ vs *p++, little-endian */
const int g_maxNodes = 64;

int main(void) {
    int localA = 10;
    int localB = 20;
    int *h1 = (int *)malloc(sizeof(int));
    int *h2 = (int *)malloc(sizeof(int));
    int *h3 = (int *)malloc(sizeof(int));
    if (h1 == NULL || h2 == NULL || h3 == NULL) {
        free(h1);
        free(h2);
        free(h3);
        return 1;
    }

    printf("[1] 4 memory segments (addresses differ on every run/machine)&#92;n");
    printf("  Code  (&amp;main)       = %p&#92;n", (void *)&amp;main);
    printf("  Data  (&amp;g_maxNodes) = %p&#92;n", (void *)&amp;g_maxNodes);
    printf("  Stack (&amp;localA)     = %p&#92;n", (void *)&amp;localA);
    printf("  Stack (&amp;localB)     = %p&#92;n", (void *)&amp;localB);
    printf("  Stack (&amp;h1 var)     = %p&#92;n", (void *)&amp;h1);
    printf("  Heap  (h1 block)    = %p&#92;n", (void *)h1);
    printf("  Heap  (h2 block)    = %p&#92;n", (void *)h2);
    printf("  Heap  (h3 block)    = %p&#92;n", (void *)h3);

    char c = 'A';
    int n = 42;
    double d = 3.5;
    char *pc = &amp;c;
    int *pi = &amp;n;
    double *pd = &amp;d;

    printf("&#92;n[2] sizeof(pointer) vs sizeof(*pointer)&#92;n");
    printf("  sizeof(char*)=%d sizeof(int*)=%d sizeof(double*)=%d&#92;n",
           (int)sizeof(pc), (int)sizeof(pi), (int)sizeof(pd));
    printf("  sizeof(*pc)=%d   sizeof(*pi)=%d  sizeof(*pd)=%d&#92;n",
           (int)sizeof(*pc), (int)sizeof(*pi), (int)sizeof(*pd));

    printf("&#92;n[3] Pointer arithmetic step (p + 1 minus p in bytes)&#92;n");
    printf("  char* step=%d | int* step=%d | double* step=%d&#92;n",
           (int)((char *)(pc + 1) - (char *)pc),
           (int)((char *)(pi + 1) - (char *)pi),
           (int)((char *)(pd + 1) - (char *)pd));

    int box[2] = {10, 50};
    int *p = box;
    int v1 = (*p)++;
    p = box;
    int v2 = *p++;
    printf("&#92;n[4] (*p)++ vs *p++ on box={10, 50}&#92;n");
    printf("  (*p)++ -&gt; v1=%d, box[0]=%d (value changed)&#92;n", v1, box[0]);
    printf("  *p++   -&gt; v2=%d, now *p=%d, p - box=%d (pointer moved)&#92;n",
           v2, *p, (int)(p - box));

    int val = 515; /* 515 = 2 * 256 + 3 -&gt; low byte = 3, next byte = 2 */
    unsigned char *bp = (unsigned char *)&amp;val;
    printf("&#92;n[5] Byte view via (unsigned char *) on val=515&#92;n");
    printf("  before: val=%d, byte0=%u, byte1=%u&#92;n", val, (unsigned)bp[0], (unsigned)bp[1]);
    *bp = 0; /* clear ONLY byte at lowest address */
    printf("  after *bp = 0: val=%d&#92;n", val);

    free(h1); h1 = NULL;
    free(h2); h2 = NULL;
    free(h3); h3 = NULL;
    return 0;
}
EOF
cat &gt; tests/q1-1.ans &lt;&lt;'EOF'
Sorted: 120 310 450
After bonus: 470
Total: 900 | Packs: 9 | Leftover: 0
EOF
cat &gt; tests/q1-1.in &lt;&lt;'EOF'
450 120 310 100 20
EOF
cat &gt; tests/q1-2.ans &lt;&lt;'EOF'
Sorted: 15 90 90
After bonus: 105
Total: 210 | Packs: 5 | Leftover: 10
EOF
cat &gt; tests/q1-2.in &lt;&lt;'EOF'
90 90 15 40 15
EOF
cat &gt; tests/q1-3.ans &lt;&lt;'EOF'
Sorted: 600 850 1200
After bonus: 1200
Total: 2650 | Packs: 10 | Leftover: 150
EOF
cat &gt; tests/q1-3.in &lt;&lt;'EOF'
1200 850 600 250 0
EOF
cat &gt; tests/q2-1.ans &lt;&lt;'EOF'
Min: 21.80 at index 2
Max: 29.40 at index 3
Avg: 25.18 | Above threshold: 2
EOF
cat &gt; tests/q2-1.in &lt;&lt;'EOF'
5 25.0
23.5 26.2 21.8 29.4 25.0
EOF
cat &gt; tests/q2-2.ans &lt;&lt;'EOF'
Min: 31.00 at index 0
Max: 31.00 at index 0
Avg: 31.00 | Above threshold: 4
EOF
cat &gt; tests/q2-2.in &lt;&lt;'EOF'
4 30.0
31.0 31.0 31.0 31.0
EOF
cat &gt; tests/q2-3.ans &lt;&lt;'EOF'
INVALID_COUNT
EOF
cat &gt; tests/q2-3.in &lt;&lt;'EOF'
0 20.0
EOF
cat &gt; tests/q3-1.ans &lt;&lt;'EOF'
Events: 6 | Ignored: 1 | Resizes: 2 | FinalCap: 8
Log: 1 2 1 3 1 2
Room 1: 3
Room 2: 2
Room 3: 1
EOF
cat &gt; tests/q3-1.in &lt;&lt;'EOF'
3
1 2 1 5 3 1 2 0
EOF
cat &gt; tests/q3-2.ans &lt;&lt;'EOF'
Events: 0 | Ignored: 2 | Resizes: 0 | FinalCap: 2
Log: EMPTY
Room 1: 0
Room 2: 0
Room 3: 0
Room 4: 0
EOF
cat &gt; tests/q3-2.in &lt;&lt;'EOF'
4
9 -1 0
EOF
cat &gt; tests/q3-3.ans &lt;&lt;'EOF'
Events: 2 | Ignored: 0 | Resizes: 0 | FinalCap: 2
Log: 2 2
Room 1: 0
Room 2: 2
EOF
cat &gt; tests/q3-3.in &lt;&lt;'EOF'
2
2 2 0
EOF
cat &gt; tests/q4-1.ans &lt;&lt;'EOF'
Kept: 4/6
Reversed: 412 309 204 101
EOF
cat &gt; tests/q4-1.in &lt;&lt;'EOF'
6
101 -5 204 0 309 412
EOF
cat &gt; tests/q4-2.ans &lt;&lt;'EOF'
Kept: 0/4
Reversed: EMPTY
EOF
cat &gt; tests/q4-2.in &lt;&lt;'EOF'
4
0 -1 -99 0
EOF
cat &gt; tests/q4-3.ans &lt;&lt;'EOF'
Kept: 1/1
Reversed: 77
EOF
cat &gt; tests/q4-3.in &lt;&lt;'EOF'
1
77
EOF
cat &gt; tests/q5-1.ans &lt;&lt;'EOF'
After swap: first=40 last=10
Max: 40 | Sum: 105
Status: OVER_CAP
EOF
cat &gt; tests/q5-1.in &lt;&lt;'EOF'
4
10 30 25 40
EOF
cat &gt; tests/q5-2.ans &lt;&lt;'EOF'
After swap: first=10 last=15
Max: 20 | Sum: 45
Status: OK
EOF
cat &gt; tests/q5-2.in &lt;&lt;'EOF'
3
15 20 10
EOF
cat &gt; tests/q5-3.ans &lt;&lt;'EOF'
After swap: first=50 last=50
Max: 50 | Sum: 100
Status: OK
EOF
cat &gt; tests/q5-3.in &lt;&lt;'EOF'
2
50 50
EOF</code></pre>

<p><strong>Step 2 — Verify <code>gcc</code> before running <code>bash cham.sh</code>:</strong> On Windows, Dev-C++/MinGW is often <em>not</em> on Git Bash's <code>PATH</code>, so <code>bash cham.sh</code> may fail with <code>gcc: command not found</code>. Check <code>gcc --version</code> in Terminal / Git Bash first; if it is missing, either add your MinGW <code>bin</code> directory to <code>PATH</code> or pass the compiler path via <code>CC=&lt;path-to-gcc&gt; bash cham.sh</code> (adjust the path to match your machine):</p>
<pre><code class="language-bash">gcc --version
# Windows Git Bash — if "gcc: command not found":
# Option A: add MinGW bin to PATH for this session (or permanently in Windows Environment Variables)
export PATH="/c/Program Files (x86)/Dev-Cpp/MinGW64/bin:$PATH"
# Option B: pass gcc directly to cham.sh without changing PATH
CC="/c/Program Files (x86)/Dev-Cpp/MinGW64/bin/gcc.exe" bash cham.sh</code></pre>

<p><strong>Windows without Git Bash (Dev-C++ / Command Prompt):</strong> Create a folder named <code>khoi-dau</code> and a subfolder <code>tests</code>, then create each <code>.c</code>, <code>.in</code>, and <code>.ans</code> file using Dev-C++ or Notepad and paste the exact contents from the block above (do not include the <code>cat &gt; … &lt;&lt;'EOF'</code> and <code>EOF</code> wrapper lines). Compile and compare outputs in Command Prompt like this:</p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q1.exe q1.c
q1.exe &lt; tests&#92;q1-1.in &gt; my_q1-1.out
fc tests&#92;q1-1.ans my_q1-1.out</code></pre>

<h3>🛠 Tasks</h3>

<h4>Task 1 — LabFlow sensor priority dispatcher: pass by reference &amp; two-level pointer (<code>q1.c</code>)</h4>
<p><strong>Why this task matters:</strong> In <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-1-con-tro">Lesson 6.1</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-2-pass-by-reference">Lesson 6.2</a>, and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-0a-slides-con-tro-co-ban">Slides 6.0a (9–11)</a> / <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-0b-slides-con-tro-cap-phat-dong">6.0b (22–23)</a>, you learned two core reasons pointers exist in C: modifying caller variables directly and returning more than one value from a single function. You also saw two-level pointers (<code>int **</code>, slide 11), which become indispensable whenever a function accesses a caller's pointer.</p>
<p><strong>Problem specification (PE format):</strong> A LabFlow IoT node reports three integer voltage readings <code>a</code>, <code>b</code>, <code>c</code> (in mV), a packet size <code>step</code> (<code>step &gt; 0</code>), and a calibration adjustment <code>delta</code>. Complete <code>q1.c</code> with four functions (prototypes above <code>main</code>, definitions below <code>main</code>):</p>
<ul>
<li><code>void swapInt(int *px, int *py)</code> — swaps the two caller integers directly via <code>*px</code> and <code>*py</code>.</li>
<li><code>void sort3Asc(int *pa, int *pb, int *pc)</code> — sorts <code>*pa &lt;= *pb &lt;= *pc</code> in place by calling <code>swapInt</code> (no arrays).</li>
<li><code>void applyBonus(int **ppMax, int delta)</code> — adds <code>delta</code> to the integer pointed to by <code>*ppMax</code> using double dereference (<code>**ppMax += delta;</code>).</li>
<li><code>void splitPackets(int total, int step, int *fullPacks, int *leftover)</code> — writes <code>total / step</code> into <code>*fullPacks</code> and <code>total % step</code> into <code>*leftover</code>.</li>
</ul>
<p>In <code>main()</code>: call <code>sort3Asc(&amp;a, &amp;b, &amp;c)</code>, print line 1; set <code>pMax = &amp;c;</code> and call <code>applyBonus(&amp;pMax, delta)</code>, print line 2; compute <code>total = a + b + c</code>, call <code>splitPackets(total, step, &amp;packs, &amp;rem)</code>, and print line 3.</p>
<p><strong>Sample input (<code>tests/q1-1.in</code>):</strong></p>
<pre><code class="language-text">450 120 310 100 20</code></pre>
<p><strong>Expected output (run on solution):</strong></p>
<div class="out">Sorted: 120 310 450
After bonus: 470
Total: 900 | Packs: 9 | Leftover: 0</div>
<p><strong>Run &amp; grade:</strong></p>
<pre><code class="language-bash">bash cham.sh q1</code></pre>
<p><strong>Done when:</strong> <code>q1.c</code> compiles with 0 warnings under <code>-std=c11 -Wall -Wextra</code>, uses no arrays or global variables, uses <code>**ppMax</code> inside <code>applyBonus</code>, and passes <code>3/3</code> tests (<code>q1-1</code>..<code>q1-3</code>).</p>

<h4>Task 2 — Runtime-sized temperature batch with <code>malloc</code> &amp; pure pointer arithmetic (<code>q2.c</code>)</h4>
<p><strong>Why this task matters:</strong> <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-3-malloc">Lesson 6.3</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-0b-slides-con-tro-cap-phat-dong">Slides 6.0b (25–26, 31–33)</a> show why <code>malloc</code> exists: the sample count <code>n</code> arrives only at runtime. Meanwhile, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-0a-slides-con-tro-co-ban">Slides 6.0a (16–18)</a> teach pointer arithmetic (<code>p + i</code>, <code>*p++</code>, <code>p2 - p1</code>) and valid pointer comparisons (<code>p &lt; end</code>). To make pointer arithmetic second nature before <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-1-mang-1-chieu">Chapter 8 arrays</a>, complete <code>q2.c</code> <strong>without writing any <code>[</code> or <code>]</code> brackets</strong>.</p>
<p><strong>Problem specification (PE format):</strong> Input line 1 contains integer <code>n</code> and real number <code>threshold</code>. If <code>n &lt;= 0</code>, print <code>INVALID_COUNT</code> and exit cleanly without calling <code>malloc</code>. Otherwise, allocate <code>(double *)malloc((size_t)n * sizeof(double))</code>, check <code>NULL</code> (print <code>ALLOC_FAILED</code> and return <code>1</code> if failed), read <code>n</code> doubles using <code>scanf("%lf", p)</code> (notice: <strong>no <code>&amp;</code></strong>, because <code>p</code> is already a <code>double *</code> address!), then implement:</p>
<ul>
<li><code>void analyzeSamples(const double *start, int n, int *minIdx, int *maxIdx, double *avg)</code> — walk <code>p</code> from <code>start</code> to <code>start + n</code>, track <code>pMin</code> and <code>pMax</code> (updating only on strict <code>&lt;</code> / <code>&gt;</code> so ties keep the first index), compute indices by pointer subtraction <code>(int)(pMin - start)</code> and <code>(int)(pMax - start)</code>, and store <code>*avg = sum / n</code>.</li>
<li><code>int countAbove(const double *start, int n, double threshold)</code> — walk with <code>*p++</code> and count elements strictly greater than <code>threshold</code>.</li>
</ul>
<p>Print values with <code>%.2f</code> and release memory with <code>free(samples); samples = NULL;</code>.</p>
<p><strong>Sample input 1 (<code>tests/q2-1.in</code>) and edge input 3 (<code>tests/q2-3.in</code>):</strong></p>
<pre><code class="language-text">5 25.0
23.5 26.2 21.8 29.4 25.0</code></pre>
<div class="out">Min: 21.80 at index 2
Max: 29.40 at index 3
Avg: 25.18 | Above threshold: 2</div>
<pre><code class="language-text">0 20.0</code></pre>
<div class="out">INVALID_COUNT</div>
<p><strong>Run &amp; grade:</strong></p>
<pre><code class="language-bash">bash cham.sh q2</code></pre>
<p><strong>Done when:</strong> <code>q2.c</code> code (excluding comments) uses zero subscript operators <code>[]</code>, passes <code>p</code> directly to <code>scanf("%lf", p)</code>, checks <code>samples == NULL</code>, frees and sets <code>samples = NULL</code>, and passes <code>3/3</code> tests (including <code>SANITIZE=1 bash cham.sh q2</code> on macOS/Linux).</p>

<h4>Task 3 — LabFlow door-badge stream: zeroed counters via <code>calloc</code> &amp; auto-growing log via <code>realloc</code> (<code>q3.c</code>)</h4>
<p><strong>Why this task matters:</strong> <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-0b-slides-con-tro-cap-phat-dong">Slides 6.0b (27–29, 33)</a> introduce the other two dynamic memory workhorses: <code>calloc(count, elemSize)</code> (guarantees all bytes start at zero — perfect for frequency tables) and <code>realloc(ptr, newBytes)</code> (resizes an existing Heap block when an input stream has unknown length, and may relocate the block to a new address).</p>
<p><strong>Problem specification (PE format):</strong> Line 1 gives the number of lab rooms <code>k</code> (<code>1 &lt;= k &lt;= 50</code>). Subsequent integers are room IDs swiped at the gate, terminated by sentinel <code>0</code> (you do <em>not</em> know how many swipes will arrive):</p>
<ul>
<li>Allocate frequency table <code>freq</code> with <code>(int *)calloc((size_t)(k + 1), sizeof(int))</code> so <code>freq[1..k]</code> are guaranteed to start at <code>0</code>. Check <code>NULL</code>.</li>
<li>Allocate dynamic swipe buffer <code>log</code> with initial capacity <code>cap = 2</code> via <code>malloc</code>. Check <code>NULL</code> (if it fails, <code>free(freq)</code> before returning <code>1</code>!).</li>
<li>For each integer <code>room != 0</code>: if <code>room &lt; 1 || room &gt; k</code>, increment <code>ignored</code> and skip it. Otherwise, if <code>len == cap</code>, double the capacity (<code>newCap = cap * 2</code>) and call <code>int *tmp = (int *)realloc(log, (size_t)newCap * sizeof(int));</code>. Only after verifying <code>tmp != NULL</code> do you assign <code>log = tmp; cap = newCap; resizeCount++;</code>. Append <code>log[len++] = room;</code> and increment <code>freq[room]++;</code>.</li>
<li>Print output in this exact format:
<ul>
<li>Line 1 (summary): <code>Events: &lt;len&gt; | Ignored: &lt;ignored&gt; | Resizes: &lt;resizeCount&gt; | FinalCap: &lt;cap&gt;</code> — where <code>Events</code> (<code>len</code>) is the number of <strong>valid</strong> swipes (<code>1 &lt;= room &lt;= k</code>, <em>excluding</em> ignored IDs and sentinel <code>0</code>); <code>Ignored</code> (<code>ignored</code>) is the count of out-of-range IDs (<code>room &lt; 1 || room &gt; k</code>, excluding sentinel <code>0</code>); <code>Resizes</code> (<code>resizeCount</code>) is how many times <code>realloc</code> doubled <code>log</code> (<code>0</code> if valid swipes never exceeded initial <code>cap = 2</code>); and <code>FinalCap</code> (<code>cap</code>) is the final capacity of <code>log</code> (starts at <code>2</code>, doubles <code>2 → 4 → 8 → …</code> on each resize).</li>
<li>Line 2 (swipe history): <code>Log: &lt;log[0]&gt; &lt;log[1]&gt; …</code> separated by single spaces with no trailing space. When <code>len == 0</code> (including when the stream contains <strong>only sentinel <code>0</code></strong>, or only invalid IDs followed by <code>0</code>), print <code>Log: EMPTY</code> (with <code>Events: 0</code>, <code>Resizes: 0</code>, <code>FinalCap: 2</code>).</li>
<li>Lines 3..<code>k + 2</code>: <code>Room 1: &lt;freq[1]&gt;</code> through <code>Room k: &lt;freq[k]&gt;</code>.</li>
</ul>
Free both <code>log</code> and <code>freq</code> and set both to <code>NULL</code>.</li>
</ul>
<p><strong>Sample input (<code>tests/q3-1.in</code>):</strong></p>
<pre><code class="language-text">3
1 2 1 5 3 1 2 0</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">Events: 6 | Ignored: 1 | Resizes: 2 | FinalCap: 8
Log: 1 2 1 3 1 2
Room 1: 3
Room 2: 2
Room 3: 1</div>
<p><strong>Run &amp; grade:</strong></p>
<pre><code class="language-bash">bash cham.sh q3</code></pre>
<p><strong>Done when:</strong> <code>q3.c</code> uses <code>calloc</code> for <code>freq</code>, grows <code>log</code> safely through a temporary variable <code>tmp</code> in <code>realloc</code>, frees both Heap blocks on every path, and passes <code>3/3</code> tests under both normal and <code>SANITIZE=1</code> runs.</p>

<h4>Task 4 — Two-pointer in-place filter/reverse (<code>q4.c</code>) + live 4-segment &amp; endianness probe (<code>ptr_probe.c</code>)</h4>
<p><strong>Why this task matters:</strong> Real C systems avoid unnecessary extra allocations by transforming buffers <strong>in place</strong> with two pointers, then trimming unused tail memory with a shrinking <code>realloc</code>. Meanwhile, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-0a-slides-con-tro-co-ban">Slides 6.0a (4–6, 8, 14–19)</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-0b-slides-con-tro-cap-phat-dong">6.0b (30)</a> ask you to <em>see</em> RAM addresses, pointer sizes, stride steps, <code>(*p)++</code> vs. <code>*p++</code>, and little-endian byte layout with your own eyes.</p>
<p><strong>Part 4A — Complete <code>q4.c</code> (machine-graded):</strong> Read <code>n</code> (<code>1 &lt;= n &lt;= 500</code>) and <code>n</code> device IDs into a dynamic <code>int</code> buffer (already allocated in starter). Implement two pointer-based functions:</p>
<ul>
<li><code>void filterPositive(int *arr, int *pLen)</code> — keep only IDs <code>&gt; 0</code> in place using <code>readPtr</code> and <code>writePtr</code> scanning up to <code>arr + *pLen</code>; store the surviving count in <code>*pLen = (int)(writePtr - arr);</code>.</li>
<li><code>void reverseInPlace(int *arr, int len)</code> — if <code>len &lt;= 1</code>, return immediately (preventing undefined behavior from forming <code>arr - 1</code> when <code>len == 0</code>!). Otherwise swap <code>*left</code> and <code>*right</code> while <code>left &lt; right</code>, moving <code>left++</code> and <code>right--</code>.</li>
</ul>
<p>In <code>main()</code>: after filtering, if <code>len &gt; 0</code>, shrink the block safely via a temporary pointer <code>tmp = (int *)realloc(arr, (size_t)len * sizeof(int))</code>, then call <code>reverseInPlace(arr, len)</code>. Print <code>Kept: &lt;len&gt;/&lt;n&gt;</code> and <code>Reversed: …</code> (or <code>Reversed: EMPTY</code>).</p>
<p><strong>Sample input (<code>tests/q4-1.in</code>) and expected output:</strong></p>
<pre><code class="language-text">6
101 -5 204 0 309 412</code></pre>
<div class="out">Kept: 4/6
Reversed: 412 309 204 101</div>
<p><strong>Part 4B — Run <code>ptr_probe.c</code> and inspect real memory behavior:</strong> Compile and run the ready-made probe program:</p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o ptr_probe ptr_probe.c &amp;&amp; ./ptr_probe</code></pre>
<p><strong>Actual output on the authoring machine (macOS arm64, Apple clang 21.0.0 — your hex addresses in <code>[1]</code> will differ on every run, and <code>sizeof(T*)</code> will be <code>4</code> instead of <code>8</code> if you use 32-bit MinGW):</strong></p>
<div class="out">[1] 4 memory segments (addresses differ on every run/machine)
  Code  (&amp;main)       = 0x1045804b0
  Data  (&amp;g_maxNodes) = 0x1045808d8
  Stack (&amp;localA)     = 0x16b87dc68
  Stack (&amp;localB)     = 0x16b87dc64
  Stack (&amp;h1 var)     = 0x16b87dc58
  Heap  (h1 block)    = 0x104c493c0
  Heap  (h2 block)    = 0x104c493d0
  Heap  (h3 block)    = 0x104c493e0

[2] sizeof(pointer) vs sizeof(*pointer)
  sizeof(char*)=8 sizeof(int*)=8 sizeof(double*)=8
  sizeof(*pc)=1   sizeof(*pi)=4  sizeof(*pd)=8

[3] Pointer arithmetic step (p + 1 minus p in bytes)
  char* step=1 | int* step=4 | double* step=8

[4] (*p)++ vs *p++ on box={10, 50}
  (*p)++ -&gt; v1=10, box[0]=11 (value changed)
  *p++   -&gt; v2=11, now *p=50, p - box=1 (pointer moved)

[5] Byte view via (unsigned char *) on val=515
  before: val=515, byte0=3, byte1=2
  after *bp = 0: val=512</div>
<p>Look closely at all five blocks: (1) In this sample run, <code>Code</code> and <code>Data</code> cluster near each other, the <code>Stack</code> addresses decrease (<code>…c68 → …c64 → …c58</code>), and the three <code>Heap</code> blocks increase by 16 bytes (<code>…3c0 → …3d0 → …3e0</code>) — <strong>note that this is the allocator's behavior on the authoring machine (standard C and Windows MinGW do not guarantee Stack/Heap growth direction or 16-byte spacing, so your machine may differ)</strong>; what matters is recognizing that <code>Code</code>, <code>Data</code>, <code>Stack</code>, and <code>Heap</code> sit in distinct address regions, and that the pointer variable <code>&amp;h1</code> lives on the <strong>Stack</strong> while the <code>h1</code> block it points to lives on the <strong>Heap</strong>; (2) every pointer type has the exact same size (<code>8</code> bytes on 64-bit), whereas <code>sizeof(*p)</code> reflects the base type (<code>1, 4, 8</code>); (3) <code>p + 1</code> jumps by <code>sizeof(*p)</code> bytes; (4) <code>(*p)++</code> increments data (<code>10 → 11</code>) while <code>*p++</code> advances the pointer to <code>50</code>; (5) clearing only the lowest-addressed byte of <code>515 = 2*256 + 3</code> via <code>(unsigned char *)&amp;val</code> turns <code>515</code> into <code>512</code>, proving little-endian storage without violating C strict aliasing.</p>
<p><strong>Done when:</strong> <code>bash cham.sh q4</code> passes <code>3/3</code> tests (and <code>SANITIZE=1 bash cham.sh q4</code> passes on macOS/Linux), and running <code>./ptr_probe</code> shows matching pointer sizes in <code>[2]</code>, steps <code>1 | 4 | 8</code> in <code>[3]</code>, <code>v1=10, box[0]=11</code> vs. <code>v2=11, now *p=50</code> in <code>[4]</code>, and <code>515 → 512</code> in <code>[5]</code>.</p>

<h4>Task 5 — Incident rescue: hunt and fix 6 classic pointer/memory bugs in <code>q5.c</code> (2-wave diagnosis)</h4>
<p><strong>Why this task matters:</strong> In <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-3-malloc">Lesson 6.3</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-0b-slides-con-tro-cap-phat-dong">Slide 6.0b (33)</a>, you learned a hard truth about C: <strong>the compiler cannot catch most Heap bugs</strong>. A program that compiles with 0 warnings can still overflow Heap memory, read freed bytes, silently fail to swap, and leak RAM. Professional C engineers diagnose in two waves: compiler warnings first, then AddressSanitizer (ASan) + test cases + manual ownership audit.</p>
<p><strong>Target specification for <code>q5.c</code>:</strong> Read <code>n</code> (<code>2 &lt;= n &lt;= 100</code>) and <code>n</code> integer power-load readings into a dynamic array, swap the first and last readings in place, find the maximum (stored in dynamic <code>peak</code>) and total <code>sum</code>, compare <code>sum</code> against the default cap <code>100</code>, print the 3-line report, and release all Heap memory cleanly.</p>
<p><strong>Wave 1 — Compile starter <code>q5.c</code> with strict warnings:</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q5 q5.c</code></pre>
<p><strong>Actual Wave 1 output on Apple clang 21.0.0 (on GCC/MinGW wording differs and some diagnostics may change — always read the code lines too):</strong></p>
<div class="out">q5.c:8:13: warning: address of stack memory associated with local variable 'cap' returned [-Wreturn-stack-address]
    8 |     return &amp;cap;
      |             ^~~
q5.c:31:11: error: incompatible pointer to integer conversion assigning to 'int' from 'int *'; remove &amp; [-Wint-conversion]
   31 |     pLast = &amp;arr[n - 1];
      |           ^ ~~~~~~~~~~~
q5.c:32:21: error: incompatible integer to pointer conversion passing 'int' to parameter of type 'int *'; take the address with &amp; [-Wint-conversion]
   32 |     swapBad(pFirst, pLast);
      |                     ^~~~~
      |                     &amp;
q5.c:11:27: note: passing argument to parameter 'b' here
   11 | void swapBad(int *a, int *b) {
      |                           ^
1 warning and 2 errors generated.</div>
<p><strong>Your diagnosis (Bugs 1 &amp; 2):</strong> What warning and what errors does the compiler report, on which lines of <code>q5.c</code>, and <em>why</em>? Look carefully before accepting the compiler's mechanical quick-fix note (<code>remove &amp;</code>) — does it solve the real bug or make it worse? Diagnose both bugs yourself and fix <code>q5.c</code> so it compiles with <strong>0 errors and 0 warnings</strong> before running Wave 2A.</p>
<p><strong>Wave 2A — After fixing Bugs 1 &amp; 2, <code>q5.c</code> compiles with 0 warnings — now run it under AddressSanitizer:</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -g -fsanitize=address,undefined -o q5 q5.c
./q5 &lt; tests/q5-1.in</code></pre>
<p><strong>Actual Wave 2A ASan output (authoring machine, shadow-byte map trimmed with <code>…</code>):</strong></p>
<p><em>Note on line numbers:</em> In the Wave 2A/2B logs below (<code>q5.c:20/23</code> and <code>q5.c:51/53</code>), line numbers shifted relative to starter <code>q5.c</code> (where <code>malloc</code> is on line 23 and <code>free</code> is on line 47) after Bugs 1 &amp; 2 were edited. Line numbers on your machine will also shift by a few lines depending on how you edit — always locate the site by the function name in the stack trace (<code>main q5.c:&lt;line&gt;</code>) and the call shown just above it.</p>
<div class="out">=================================================================
==50876==ERROR: AddressSanitizer: heap-buffer-overflow on address 0x602000000974 at pc 0x000102a91fe0 bp 0x00016dd55800 sp 0x00016dd54f80
WRITE of size 4 at 0x602000000974 thread T0
    #0 0x000102a91fdc in scanf_common(void*, int, bool, char const*, char*)+0x7cc (libclang_rt.asan_osx_dynamic.dylib:arm64e+0x1dfdc)
    #1 0x000102a92490 in scanf+0x68 (libclang_rt.asan_osx_dynamic.dylib:arm64e+0x1e490)
    #2 0x0001020a8bd8 in main q5.c:23
    #3 0x00018c83cd78 in start+0x19f8 (dyld:arm64e+0x31d78)

0x602000000974 is located 0 bytes after 4-byte region [0x602000000970,0x602000000974)
allocated by thread T0 here:
    #0 0x000102ab5274 in malloc+0x78 (libclang_rt.asan_osx_dynamic.dylib:arm64e+0x41274)
    #1 0x0001020a8ad8 in main q5.c:20
    #2 0x00018c83cd78 in start+0x19f8 (dyld:arm64e+0x31d78)

SUMMARY: AddressSanitizer: heap-buffer-overflow q5.c:23 in main
…</div>
<p><strong>Your diagnosis (Bug 3):</strong> What error type does ASan report, which two lines in <code>main</code> does the stack trace link together (allocation vs. failing <code>WRITE</code> inside <code>scanf</code>), and <em>why</em> was the allocated region only 4 bytes when <code>n = 4</code>? Write your fix for Bug 3, then recompile and re-run.</p>
<p><strong>Wave 2B — Recompile with ASan and run again:</strong></p>
<div class="out">=================================================================
==50893==ERROR: AddressSanitizer: heap-use-after-free on address 0x602000000970 at pc 0x000100231574 bp 0x00016fbcd850 sp 0x00016fbcd848
READ of size 4 at 0x602000000970 thread T0
    #0 0x000100231570 in main q5.c:53
    #1 0x00018c83cd78 in start+0x19f8 (dyld:arm64e+0x31d78)

0x602000000970 is located 0 bytes inside of 16-byte region [0x602000000970,0x602000000980)
freed by thread T0 here:
    #0 0x000100b95368 in free+0x7c (libclang_rt.asan_osx_dynamic.dylib:arm64e+0x41368)
    #1 0x0001002314e4 in main q5.c:51
    #2 0x00018c83cd78 in start+0x19f8 (dyld:arm64e+0x31d78)

previously allocated by thread T0 here:
    #0 0x000100b95274 in malloc+0x78 (libclang_rt.asan_osx_dynamic.dylib:arm64e+0x41274)
    #1 0x000100230adc in main q5.c:20
    #2 0x00018c83cd78 in start+0x19f8 (dyld:arm64e+0x31d78)

SUMMARY: AddressSanitizer: heap-use-after-free q5.c:53 in main
…</div>
<p><strong>Your diagnosis (Bug 4):</strong> What error does ASan report now? Follow the three events in the stack trace (<code>previously allocated</code> → <code>freed</code> → failing <code>READ</code> at <code>main q5.c:&lt;line&gt;</code>): why did this happen, and how should you restructure the block lifetime to fix Bug 4?</p>
<p><strong>Wave 2C — Now ASan is completely clean, so run the PE grader:</strong></p>
<pre><code class="language-bash">SANITIZE=1 bash cham.sh q5</code></pre>
<div class="out">=== q5 (q5.c) ===
  [SAI]  q5-1
         --- .q5-1.ans.tmp	2026-12-07 03:47:32
         +++ .q5-1.out.tmp	2026-12-07 03:47:32
         @@ -1,3 +1,3 @@
         -After swap: first=40 last=10
         +After swap: first=10 last=40
          Max: 40 | Sum: 105
          Status: OVER_CAP
  [SAI]  q5-2
         --- .q5-2.ans.tmp	2026-12-07 03:47:32
         +++ .q5-2.out.tmp	2026-12-07 03:47:32
         @@ -1,3 +1,3 @@
         -After swap: first=10 last=15
         +After swap: first=15 last=10
          Max: 20 | Sum: 45
          Status: OK
  [DAT]  q5-3
----------------------------------------
KET QUA: 1/3 test DAT</div>
<p><strong>Your diagnosis (Bugs 5 &amp; 6):</strong> First, inspect the diff above: notice the sneaky trap where <code>q5-3</code> (input <code>50 50</code>) <strong>passes</strong> while <code>q5-1</code> and <code>q5-2</code> fail on line 1. Why did <code>q5-3</code> mask <strong>Bug 5</strong>, what is wrong inside the helper function in <code>q5.c</code>, and how do you fix it? Second, remember that ASan on macOS arm64 (and toolchains without LeakSanitizer) does not detect silent leaks, and small test cases never force <code>malloc</code> to return <code>NULL</code>: perform a manual ownership audit on <em>every</em> <code>malloc</code> in <code>q5.c</code> to find and fix <strong>Bug 6</strong> (missing safety checks and unreleased memory). If you get stuck after trying on your own, check <strong>Hint 2</strong> (root causes) and <strong>Hint 3</strong> (concrete fixes) below.</p>
<p><strong>Expected output of fixed <code>q5.c</code> on <code>tests/q5-1.in</code>:</strong></p>
<pre><code class="language-text">4
10 30 25 40</code></pre>
<div class="out">After swap: first=40 last=10
Max: 40 | Sum: 105
Status: OVER_CAP</div>
<p><strong>Done when:</strong> All 6 bugs are fixed, <code>q5.c</code> compiles with 0 warnings, and <code>bash cham.sh</code> (plus <code>SANITIZE=1 bash cham.sh</code> on macOS/Linux) reports <code>KET QUA: 15/15 test DAT</code>.</p>

<h3>⚠️ Common mistakes</h3>
<table>
<thead><tr><th>Symptom</th><th>Root cause</th><th>How to fix</th></tr></thead>
<tbody>
<tr><td><code>incompatible pointer to integer conversion</code> on the second variable</td><td>Writing <code>int *p, q;</code> — in C, <code>*</code> binds to the variable name, so <code>q</code> is a plain <code>int</code>.</td><td>Declare one pointer per line (<code>int *p = NULL;</code> / <code>int *q = NULL;</code>) or repeat <code>*</code> before every name (<code>int *p, *q;</code>).</td></tr>
<tr><td><code>scanf</code> crashes or corrupts the pointer when reading into Heap memory</td><td>Writing <code>scanf("%lf", &amp;p)</code> when <code>p</code> is already a <code>double *</code> from <code>malloc</code> — <code>&amp;p</code> overwrites the pointer variable on the Stack!</td><td>Pass <code>p</code> directly (<code>scanf("%lf", p)</code> or <code>scanf("%lf", p + i)</code>). Only use <code>&amp;</code> on plain variables or indexed elements (<code>&amp;arr[i]</code>).</td></tr>
<tr><td>ASan reports <code>heap-buffer-overflow</code> after 4 bytes</td><td>Calling <code>malloc(n)</code> instead of <code>malloc((size_t)n * sizeof(int))</code> — <code>malloc</code> counts <em>bytes</em>, not elements.</td><td>Always multiply by <code>sizeof(Type)</code> (or <code>sizeof(*ptr)</code>), and check <code>if (ptr == NULL)</code> immediately.</td></tr>
<tr><td>Function compiles cleanly but caller variables never change</td><td>Swapping local pointers (<code>a = b;</code>) instead of dereferenced values (<code>*a = *b;</code>), or forgetting <code>&amp;</code> at the call site.</td><td>Inside pass-by-reference helpers, every read/write to caller data must go through <code>*</code>.</td></tr>
<tr><td>Crash inside <code>free()</code> or ASan <code>attempting double-free</code> / <code>heap-use-after-free</code></td><td>Calling <code>free(p)</code> twice, freeing a moved pointer after <code>p++</code>, freeing a Stack address <code>free(&amp;x)</code>, or reading <code>p[0]</code> after <code>free(p)</code>.</td><td>Always keep the base pointer unchanged, call <code>free(p)</code> once only after final use, and immediately write <code>p = NULL;</code> (<code>free(NULL)</code> is guaranteed safe).</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Writing <code>log = (int *)realloc(log, newSize);</code> directly.</strong> If <code>realloc</code> fails and returns <code>NULL</code>, the original Heap block is <em>not</em> freed — yet you just overwrote the only pointer holding its address, causing an instant memory leak plus a NULL dereference on the next line. Always capture the return value in a temporary pointer (<code>int *tmp = (int *)realloc(log, ...);</code>), handle <code>tmp == NULL</code> by freeing <code>log</code>, and only then assign <code>log = tmp;</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Confusing <code>(*p)++</code> with <code>*p++</code> and forgetting security impact.</strong> Because postfix <code>++</code> has higher precedence than unary <code>*</code>, <code>*p++</code> reads <code>*p</code> and <em>advances the pointer</em>, while <code>(*p)++</code> increments the <em>value stored at <code>p</code></em>. Even more seriously in production systems: <code>heap-buffer-overflow</code>, <code>heap-use-after-free</code>, and <code>double-free</code> are not harmless homework bugs — attackers exploit them for remote code execution (RCE) in browsers, OS kernels, and IoT firmware. Likewise, a memory leak that looks invisible in a 1-second class exercise will slowly consume RAM on a long-running service until the OS kernel kills the process (OOM <code>Exited (137)</code> — just like the real 6 GB VPS out-of-memory kills documented on <code>cuongthai.com</code>).</p></div>

<h3>💡 Hints</h3>
<details><summary>Hint 1 — Mental picture &amp; paper memory map before typing</summary>
<p>Before touching code, draw a two-column table on paper: <strong>Address</strong> on the left, <strong>Value</strong> on the right.</p>
<ul>
<li><strong>For <code>q1.c</code>:</strong> Draw <code>a</code>, <code>b</code>, <code>c</code> in <code>main</code>'s frame, then draw arrows from <code>pa</code>, <code>pb</code>, <code>pc</code> pointing down into them. For <code>applyBonus(&amp;pMax, delta)</code>, draw two hops: <code>ppMax → pMax → c</code>. One <code>*</code> lands on <code>pMax</code>; two <code>**</code> land on <code>c</code>.</li>
<li><strong>For <code>q2.c</code> &amp; <code>q4.c</code>:</strong> Remember <code>arr[i]</code> is just syntactic sugar for <code>*(arr + i)</code>, and <code>&amp;arr[i]</code> is identical to <code>arr + i</code>. Subtracting two pointers into the same block (<code>pMin - start</code>) already divides by <code>sizeof(*start)</code> to give the element index.</li>
<li><strong>For <code>q3.c</code>:</strong> Trace capacity growth on <code>q3-1.in</code> (6 valid swipes): start <code>cap=2</code> → 1st, 2nd fit → 3rd triggers resize #1 (<code>cap=4</code>) → 4th fits → 5th triggers resize #2 (<code>cap=8</code>) → 6th fits → <code>Resizes: 2 | FinalCap: 8</code>.</li>
</ul>
</details>

<details><summary>Hint 2 — Function skeletons &amp; safe allocation order</summary>
<p>Check these key patterns against your draft:</p>
<ul>
<li><strong><code>sort3Asc</code> (<code>q1.c</code>):</strong> Three comparisons suffice: if <code>*pa &gt; *pb</code> swap <code>pa, pb</code>; if <code>*pb &gt; *pc</code> swap <code>pb, pc</code>; if <code>*pa &gt; *pb</code> swap <code>pa, pb</code>. Notice inside <code>sort3Asc</code>, <code>pa</code> is <em>already</em> an <code>int *</code>, so pass <code>swapInt(pa, pb)</code> — NOT <code>&amp;pa</code>!</li>
<li><strong><code>countAbove</code> (<code>q2.c</code>):</strong> Keep <code>const double *p = start; const double *end = start + n;</code> and loop <code>while (p &lt; end) { if (*p++ &gt; threshold) cnt++; }</code>.</li>
<li><strong><code>q3.c</code> allocation cleanup:</strong> If the second allocation (<code>log</code>) fails, free <code>freq</code> before returning <code>1</code>. If <code>realloc</code> fails, free both <code>log</code> and <code>freq</code> before returning <code>1</code>.</li>
<li><strong><code>q5.c</code> diagnosis — root causes of all 6 bugs:</strong>
<ul>
<li><em>Bug 1 (Wave 1, starter line 29):</em> <code>int *pFirst, pLast;</code> declares <code>pLast</code> as a plain <code>int</code> instead of <code>int *</code> (ignore the compiler's mechanical <code>remove &amp;</code> hint — the declaration is what is wrong).</li>
<li><em>Bug 2 (Wave 1, starter line 8):</em> <code>getDefaultCap()</code> returns <code>&amp;cap</code>, the address of a local Stack variable destroyed upon return (dangling Stack pointer).</li>
<li><em>Bug 3 (Wave 2A, <code>heap-buffer-overflow</code>):</em> <code>malloc((size_t)n)</code> requests only <code>n</code> bytes (4 bytes for <code>n = 4</code> — room for one <code>int</code>), so writing <code>arr + 1</code> in <code>scanf</code> overflows the Heap block.</li>
<li><em>Bug 4 (Wave 2B, <code>heap-use-after-free</code>):</em> <code>free(arr)</code> is called <em>before</em> <code>printf</code> reads <code>arr[0]</code> and <code>arr[n - 1]</code>.</li>
<li><em>Bug 5 (Wave 2C, diff mismatch):</em> <code>swapBad</code> swaps two local pointer copies (<code>a = b;</code>) instead of the values at <code>*a</code> and <code>*b</code>; <code>q5-3</code> (<code>50 50</code>) passes only because both ends are equal.</li>
<li><em>Bug 6 (Manual ownership audit):</em> missing <code>== NULL</code> checks for both <code>arr</code> and <code>peak</code>, plus forgetting <code>free(peak); peak = NULL;</code> (a 4-byte leak invisible to macOS arm64 ASan).</li>
</ul>
</li>
</ul>
</details>

<details><summary>Hint 3 — Near-solution snippets for the trickiest spots</summary>
<p><strong>Safe <code>realloc</code> doubling in <code>q3.c</code>:</strong></p>
<pre><code class="language-c">if (len == cap) {
    int newCap = cap * 2;
    int *tmp = (int *)realloc(log, (size_t)newCap * sizeof(int));
    if (tmp == NULL) {
        printf("ALLOC_FAILED&#92;n");
        free(log);  log  = NULL;
        free(freq); freq = NULL;
        return 1;
    }
    log = tmp;
    cap = newCap;
    resizeCount++;
}</code></pre>
<p><strong>Two-pointer in-place filter in <code>q4.c</code>:</strong></p>
<pre><code class="language-c">int *readPtr = arr;
int *writePtr = arr;
int *end = arr + *pLen;
while (readPtr &lt; end) {
    if (*readPtr &gt; 0) {
        *writePtr = *readPtr;
        writePtr++;
    }
    readPtr++;
}
*pLen = (int)(writePtr - arr);</code></pre>
<p><strong>Exact fixes for all 6 bugs in <code>q5.c</code>:</strong></p>
<ul>
<li><strong>Bug 1:</strong> Change <code>int *pFirst, pLast;</code> to <code>int *pFirst = &amp;arr[0];</code> and <code>int *pLast = &amp;arr[n - 1];</code> (one pointer per line, or <code>int *pFirst, *pLast;</code>).</li>
<li><strong>Bug 2:</strong> Refactor <code>int *getDefaultCap(void)</code> into <code>void getDefaultCap(int *outCap) { *outCap = 100; }</code> and call <code>getDefaultCap(&amp;limit);</code> in <code>main</code>.</li>
<li><strong>Bug 3:</strong> Change <code>malloc((size_t)n)</code> to <code>(int *)malloc((size_t)n * sizeof(int))</code>.</li>
<li><strong>Bug 4:</strong> Move <code>free(arr); arr = NULL;</code> below all three <code>printf</code> lines.</li>
<li><strong>Bug 5:</strong> Replace <code>swapBad</code> with <code>void swapInt(int *a, int *b) { int tmp = *a; *a = *b; *b = tmp; }</code>.</li>
<li><strong>Bug 6:</strong> Immediately check <code>if (arr == NULL)</code> and <code>if (peak == NULL)</code> (freeing <code>arr</code> if <code>peak</code> fails), and add <code>free(peak); peak = NULL;</code> after printing.</li>
</ul>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 (<code>q1.c</code>): <code>swapInt</code>, <code>sort3Asc</code>, <code>applyBonus(int **)</code>, <code>splitPackets</code></td><td>1.5</td><td><code>bash cham.sh q1</code> passes <code>3/3</code>, 0 warnings, no arrays/globals, uses <code>**ppMax</code>.</td></tr>
<tr><td>Task 2 (<code>q2.c</code>): <code>malloc</code> + <code>NULL</code> check + pure pointer math (no <code>[]</code>) + <code>free</code></td><td>2</td><td><code>bash cham.sh q2</code> passes <code>3/3</code> (including <code>INVALID_COUNT</code>), zero <code>[]</code> subscript operators in code (excluding comments), ASan clean.</td></tr>
<tr><td>Task 3 (<code>q3.c</code>): <code>calloc</code> frequency table + safe temporary-pointer <code>realloc</code> + dual <code>free</code></td><td>2</td><td><code>bash cham.sh q3</code> passes <code>3/3</code>, uses <code>tmp = realloc(...)</code>, frees both <code>log</code> &amp; <code>freq</code> on all paths.</td></tr>
<tr><td>Task 4 (<code>q4.c</code> + <code>ptr_probe.c</code>): two-pointer filter/reverse + shrink <code>realloc</code> + 5 live RAM observations</td><td>2</td><td><code>bash cham.sh q4</code> passes <code>3/3</code> (handles <code>len == 0</code> without UB) and <code>./ptr_probe</code> prints all 5 sections cleanly.</td></tr>
<tr><td>Task 5 (<code>q5.c</code>): rescue all 6 pointer/memory bugs + 0 warnings + ASan clean</td><td>2.5</td><td><code>bash cham.sh</code> &amp; <code>SANITIZE=1 bash cham.sh</code> both report <code>KET QUA: 15/15 test DAT</code> with 0 warnings and all allocations freed + set to <code>NULL</code>.</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>Full PE readiness on Chapter 6 (CLO5) with verified memory safety.</td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p><strong><code>q1.c</code> — Pass by reference &amp; two-level pointer:</strong></p>
<pre><code class="language-c">#include &lt;stdio.h&gt;

void swapInt(int *px, int *py);
void sort3Asc(int *pa, int *pb, int *pc);
void applyBonus(int **ppMax, int delta);
void splitPackets(int total, int step, int *fullPacks, int *leftover);

int main(void) {
    int a, b, c, step, delta;
    int packs = 0, rem = 0;
    int *pMax = NULL;

    if (scanf("%d %d %d %d %d", &amp;a, &amp;b, &amp;c, &amp;step, &amp;delta) != 5 || step &lt;= 0) {
        return 0;
    }

    sort3Asc(&amp;a, &amp;b, &amp;c);
    printf("Sorted: %d %d %d&#92;n", a, b, c);

    pMax = &amp;c;
    applyBonus(&amp;pMax, delta);
    printf("After bonus: %d&#92;n", c);

    int total = a + b + c;
    splitPackets(total, step, &amp;packs, &amp;rem);
    printf("Total: %d | Packs: %d | Leftover: %d&#92;n", total, packs, rem);

    return 0;
}

void swapInt(int *px, int *py) {
    int tmp = *px;
    *px = *py;
    *py = tmp;
}

void sort3Asc(int *pa, int *pb, int *pc) {
    if (*pa &gt; *pb) {
        swapInt(pa, pb);
    }
    if (*pb &gt; *pc) {
        swapInt(pb, pc);
    }
    if (*pa &gt; *pb) {
        swapInt(pa, pb);
    }
}

void applyBonus(int **ppMax, int delta) {
    **ppMax += delta;
}

void splitPackets(int total, int step, int *fullPacks, int *leftover) {
    *fullPacks = total / step;
    *leftover = total % step;
}</code></pre>

<p><strong><code>q2.c</code> — Runtime <code>malloc</code> &amp; pure pointer arithmetic:</strong></p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

void analyzeSamples(const double *start, int n, int *minIdx, int *maxIdx, double *avg);
int countAbove(const double *start, int n, double threshold);

int main(void) {
    int n;
    double threshold;

    if (scanf("%d %lf", &amp;n, &amp;threshold) != 2) {
        return 0;
    }
    if (n &lt;= 0) {
        printf("INVALID_COUNT&#92;n");
        return 0;
    }

    double *samples = (double *)malloc((size_t)n * sizeof(double));
    if (samples == NULL) {
        printf("ALLOC_FAILED&#92;n");
        return 1;
    }

    for (double *p = samples; p &lt; samples + n; p++) {
        if (scanf("%lf", p) != 1) {
            free(samples);
            samples = NULL;
            return 0;
        }
    }

    int minIdx = 0;
    int maxIdx = 0;
    double avg = 0.0;
    analyzeSamples(samples, n, &amp;minIdx, &amp;maxIdx, &amp;avg);
    int cnt = countAbove(samples, n, threshold);

    printf("Min: %.2f at index %d&#92;n", *(samples + minIdx), minIdx);
    printf("Max: %.2f at index %d&#92;n", *(samples + maxIdx), maxIdx);
    printf("Avg: %.2f | Above threshold: %d&#92;n", avg, cnt);

    free(samples);
    samples = NULL;
    return 0;
}

void analyzeSamples(const double *start, int n, int *minIdx, int *maxIdx, double *avg) {
    const double *end = start + n;
    const double *pMin = start;
    const double *pMax = start;
    double sum = 0.0;

    for (const double *p = start; p &lt; end; p++) {
        if (*p &lt; *pMin) {
            pMin = p;
        }
        if (*p &gt; *pMax) {
            pMax = p;
        }
        sum += *p;
    }

    *minIdx = (int)(pMin - start);
    *maxIdx = (int)(pMax - start);
    *avg = sum / n;
}

int countAbove(const double *start, int n, double threshold) {
    const double *p = start;
    const double *end = start + n;
    int cnt = 0;

    while (p &lt; end) {
        if (*p++ &gt; threshold) {
            cnt++;
        }
    }
    return cnt;
}</code></pre>

<p><strong><code>q3.c</code> — <code>calloc</code> frequency table &amp; safe doubling <code>realloc</code>:</strong></p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

int main(void) {
    int k;
    if (scanf("%d", &amp;k) != 1 || k &lt; 1 || k &gt; 50) {
        return 0;
    }

    int *freq = (int *)calloc((size_t)(k + 1), sizeof(int));
    if (freq == NULL) {
        printf("ALLOC_FAILED&#92;n");
        return 1;
    }

    int cap = 2;
    int len = 0;
    int ignored = 0;
    int resizeCount = 0;
    int *log = (int *)malloc((size_t)cap * sizeof(int));
    if (log == NULL) {
        printf("ALLOC_FAILED&#92;n");
        free(freq);
        freq = NULL;
        return 1;
    }

    int room;
    while (scanf("%d", &amp;room) == 1 &amp;&amp; room != 0) {
        if (room &lt; 1 || room &gt; k) {
            ignored++;
            continue;
        }

        if (len == cap) {
            int newCap = cap * 2;
            int *tmp = (int *)realloc(log, (size_t)newCap * sizeof(int));
            if (tmp == NULL) {
                printf("ALLOC_FAILED&#92;n");
                free(log);
                log = NULL;
                free(freq);
                freq = NULL;
                return 1;
            }
            log = tmp;
            cap = newCap;
            resizeCount++;
        }

        log[len++] = room;
        freq[room]++;
    }

    printf("Events: %d | Ignored: %d | Resizes: %d | FinalCap: %d&#92;n",
           len, ignored, resizeCount, cap);

    if (len == 0) {
        printf("Log: EMPTY&#92;n");
    } else {
        printf("Log:");
        for (int i = 0; i &lt; len; i++) {
            printf(" %d", log[i]);
        }
        printf("&#92;n");
    }

    for (int i = 1; i &lt;= k; i++) {
        printf("Room %d: %d&#92;n", i, freq[i]);
    }

    free(log);
    log = NULL;
    free(freq);
    freq = NULL;
    return 0;
}</code></pre>

<p><strong><code>q4.c</code> — Two-pointer filter, shrinking <code>realloc</code> &amp; in-place reverse:</strong></p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

void filterPositive(int *arr, int *pLen);
void reverseInPlace(int *arr, int len);

int main(void) {
    int n, i;
    if (scanf("%d", &amp;n) != 1 || n &lt; 1 || n &gt; 500) {
        return 0;
    }

    int *arr = (int *)malloc((size_t)n * sizeof(int));
    if (arr == NULL) {
        printf("ALLOC_FAILED&#92;n");
        return 1;
    }

    for (i = 0; i &lt; n; i++) {
        if (scanf("%d", arr + i) != 1) {
            free(arr);
            arr = NULL;
            return 0;
        }
    }

    int len = n;
    filterPositive(arr, &amp;len);

    if (len &gt; 0) {
        int *tmp = (int *)realloc(arr, (size_t)len * sizeof(int));
        if (tmp != NULL) {
            arr = tmp;
        }
        reverseInPlace(arr, len);
    }

    printf("Kept: %d/%d&#92;n", len, n);
    if (len == 0) {
        printf("Reversed: EMPTY&#92;n");
    } else {
        printf("Reversed:");
        for (i = 0; i &lt; len; i++) {
            printf(" %d", *(arr + i));
        }
        printf("&#92;n");
    }

    free(arr);
    arr = NULL;
    return 0;
}

void filterPositive(int *arr, int *pLen) {
    int *readPtr = arr;
    int *writePtr = arr;
    int *end = arr + *pLen;

    while (readPtr &lt; end) {
        if (*readPtr &gt; 0) {
            *writePtr = *readPtr;
            writePtr++;
        }
        readPtr++;
    }
    *pLen = (int)(writePtr - arr);
}

void reverseInPlace(int *arr, int len) {
    if (len &lt;= 1) {
        return;
    }
    int *left = arr;
    int *right = arr + len - 1;

    while (left &lt; right) {
        int tmp = *left;
        *left = *right;
        *right = tmp;
        left++;
        right--;
    }
}</code></pre>

<p><strong><code>q5.c</code> — All 6 pointer/memory bugs fixed cleanly:</strong></p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

/* Phien ban da sua sach ca 6 loi kinh dien Chuong 6 */

void getDefaultCap(int *outCap) {
    *outCap = 100;
}

void swapInt(int *a, int *b) {
    int tmp = *a;
    *a = *b;
    *b = tmp;
}

int main(void) {
    int n, i;
    if (scanf("%d", &amp;n) != 1 || n &lt; 2 || n &gt; 100) {
        return 0;
    }

    int *arr = (int *)malloc((size_t)n * sizeof(int));
    if (arr == NULL) {
        printf("ALLOC_FAILED&#92;n");
        return 1;
    }

    for (i = 0; i &lt; n; i++) {
        if (scanf("%d", arr + i) != 1) {
            free(arr);
            arr = NULL;
            return 0;
        }
    }

    int *pFirst = &amp;arr[0];
    int *pLast = &amp;arr[n - 1];
    swapInt(pFirst, pLast);

    int *peak = (int *)malloc(sizeof(int));
    if (peak == NULL) {
        printf("ALLOC_FAILED&#92;n");
        free(arr);
        arr = NULL;
        return 1;
    }

    *peak = arr[0];
    int sum = 0;
    for (i = 0; i &lt; n; i++) {
        if (arr[i] &gt; *peak) {
            *peak = arr[i];
        }
        sum += arr[i];
    }

    int limit = 0;
    getDefaultCap(&amp;limit);

    printf("After swap: first=%d last=%d&#92;n", arr[0], arr[n - 1]);
    printf("Max: %d | Sum: %d&#92;n", *peak, sum);
    printf("Status: %s&#92;n", (sum &gt; limit) ? "OVER_CAP" : "OK");

    free(peak);
    peak = NULL;
    free(arr);
    arr = NULL;
    return 0;
}</code></pre>

<p><strong>Verified grader output (normal C11 + <code>-Wall -Wextra</code>):</strong></p>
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
----------------------------------------
KET QUA: 15/15 test DAT</div>
<p><strong>Verified grader output under AddressSanitizer + UBSan (<code>SANITIZE=1 bash cham.sh</code> on macOS arm64, Apple clang 21.0.0):</strong></p>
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
----------------------------------------
KET QUA: 15/15 test DAT</div>
<p><strong>Why each design choice matters:</strong></p>
<ul>
<li><strong><code>const double *start</code> in <code>q2.c</code>:</strong> Marking read-only pointer parameters <code>const</code> lets the compiler block accidental writes inside analysis functions — good C engineering habit from day one.</li>
<li><strong>Casting <code>(int)(pMin - start)</code> and <code>(int)sizeof(...)</code>:</strong> Pointer differences have type <code>ptrdiff_t</code> and <code>sizeof</code> has type <code>size_t</code>; printing them via <code>%zu</code>/<code>%td</code> can misprint on legacy Windows MinGW toolchains, so casting to <code>int</code> and printing <code>%d</code> stays 100% portable for bounded lab sizes.</li>
<li><strong>Guarding <code>if (len &lt;= 1) return;</code> in <code>reverseInPlace</code>:</strong> When <code>len == 0</code>, computing <code>arr + len - 1</code> produces an address before the start of the allocation — which is undefined behavior in C even if never dereferenced. Checking <code>len &lt;= 1</code> eliminates that UB completely.</li>
<li><strong>Pairing <code>free(p); p = NULL;</code> everywhere:</strong> <code>free</code> returns the Heap block to the allocator without changing <code>p</code>. Setting <code>p = NULL</code> immediately turns any accidental second <code>free(p)</code> into a harmless no-op and makes accidental dereference crash loudly instead of silently corrupting memory.</li>
</ul>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
<li><strong>Refactor <code>q3.c</code> append logic into a function using <code>int **</code>:</strong> Move the capacity-check + <code>realloc</code> + append logic out of <code>main()</code> into <code>int appendEvent(int **pLog, int *pLen, int *pCap, int *pResizes, int room)</code> that returns <code>1</code> on success and <code>0</code> on allocation failure. Notice why <code>pLog</code> <em>must</em> be <code>int **</code>: if <code>realloc</code> moves the block to a new address, the function must update <code>main()</code>'s pointer variable! <strong>Done when:</strong> <code>SANITIZE=1 bash cham.sh q3</code> still passes <code>3/3</code> with 0 warnings.</li>
<li><strong>Catch <code>realloc</code> relocating a block in real time:</strong> Write a small experiment <code>realloc_watch.c</code> that starts with <code>cap = 2</code> ints, loops doubling capacity up to <code>65536</code>, and prints the old and new <code>%p</code> address on each step plus <code>MOVED</code> whenever <code>tmp != buf</code> — while verifying the very first element <code>buf[0]</code> stayed intact after every move. <strong>Done when:</strong> You observe at least one <code>MOVED</code> line with <code>buf[0]</code> preserved and clean ASan exit.</li>
<li><strong>Controlled ASan drill on <code>double-free</code> vs. <code>free(NULL)</code>:</strong> On a scratch file <code>uaf_drill.c</code> (outside <code>q1..q5</code>), allocate one <code>int</code>, call <code>free(p);</code> twice without <code>p = NULL;</code>, and observe ASan catching <code>attempting double-free</code>; then add <code>p = NULL;</code> between the two calls and confirm ASan passes cleanly. <strong>Done when:</strong> You see both the crash trace and the clean pass after adding <code>p = NULL;</code>.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p><strong>Where this shows up on the job:</strong> If you work on IoT/embedded firmware (<a href="/courses/nhung-iot-chuyen-sau">Embedded &amp; IoT</a>), OS internals (<a href="/courses/operating-systems-for-developers">Operating Systems for Developers</a>), or native C/C++ libraries, pointers and manual Heap ownership are daily life. Even in your primary Node.js / TypeScript / Java backend track, understanding Stack vs. Heap explains why objects are passed by reference (copying the reference address), why V8/JVM garbage collection exists, and why retaining references to dead objects leaks Heap until the container gets OOM-killed (<code>Exited (137)</code> on a 6 GB VPS like <code>cuongthai.com</code>). And in <a href="/courses/dsa-interview">DSA</a>, linked lists, trees, and graphs are literally structs wired together with pointers.</p>
<p><strong>3 common fresher / OJT interview questions:</strong></p>
<ol>
<li><strong>Q: What is the difference between Stack and Heap, and why is returning <code>&amp;local</code> a bug?</strong><br>
<em>Sample answer:</em> Local variables live in the function's Stack frame, which is reclaimed as soon as the function returns — returning <code>&amp;local</code> creates a dangling pointer whose bytes will soon be overwritten by the next function call. Heap memory (<code>malloc</code>/<code>calloc</code>) outlives the function until explicitly released with <code>free</code>.</li>
<li><strong>Q: How do <code>malloc</code>, <code>calloc</code>, and <code>realloc</code> differ, and why is <code>p = realloc(p, n)</code> dangerous?</strong><br>
<em>Sample answer:</em> <code>malloc(bytes)</code> allocates raw uninitialized bytes; <code>calloc(count, size)</code> allocates and zeroes every byte; <code>realloc(ptr, newBytes)</code> resizes a block and may relocate it to a new address while copying old data. Assigning directly back to <code>p</code> leaks the old block if <code>realloc</code> fails and returns <code>NULL</code>, so we always assign to a temporary pointer first.</li>
<li><strong>Q: Why does <code>-Wall -Wextra</code> not catch memory leaks or heap overflows, and how do teams catch them in production?</strong><br>
<em>Sample answer:</em> Because dynamic sizes and allocation lifetimes happen at runtime, not compile time. Real C/C++ teams run tests under AddressSanitizer/UBSan (<code>-fsanitize=address,undefined</code>) and Valgrind in CI (<a href="/courses/debug-co-phuong-phap">Debugging Methodically</a>) to catch out-of-bounds accesses, use-after-free, double-free, and leaks before merging.</li>
</ol>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Pointer</span><span class="v">A variable whose value is the memory address of another variable or Heap block.</span></div>
<div class="kv"><span class="k">Address-of (&amp;) &amp; Dereference (*)</span><span class="v"><code>&amp;x</code> obtains the address of <code>x</code>; <code>*p</code> accesses the data stored at address <code>p</code>.</span></div>
<div class="kv"><span class="k">Pass by reference (simulated)</span><span class="v">Passing a variable's address into a function so the function can modify the caller's original data via <code>*</code>.</span></div>
<div class="kv"><span class="k">Pointer arithmetic</span><span class="v">Adding/subtracting an integer <code>i</code> moves a pointer by <code>i * sizeof(baseType)</code> bytes, not <code>i</code> bytes.</span></div>
<div class="kv"><span class="k">Heap vs. Stack</span><span class="v">Stack holds automatic local variables tied to function lifetime; Heap holds dynamic blocks managed manually with <code>malloc</code>/<code>free</code>.</span></div>
<div class="kv"><span class="k">Dangling pointer</span><span class="v">A pointer still holding an address whose memory was already freed or whose Stack frame already returned.</span></div>
<div class="kv"><span class="k">Memory leak</span><span class="v">Allocated Heap memory that is no longer reachable or never passed to <code>free</code>, steadily draining RAM.</span></div>
<div class="kv"><span class="k">AddressSanitizer (ASan)</span><span class="v">A compiler runtime detector (<code>-fsanitize=address</code>) that aborts immediately with exact line numbers on heap overflows, use-after-free, and double-free.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><code>&amp;</code> gets the address, <code>*</code> follows the address, and <code>int **</code> follows two hops — always check whether an expression refers to the <em>address</em> (<code>p</code>) or the <em>data at that address</em> (<code>*p</code>).</li>
<li>Pointer arithmetic scales automatically by <code>sizeof(*p)</code>; distinguish <code>(*p)++</code> (modifies data) from <code>*p++</code> (advances pointer), and remember <code>p2 - p1</code> counts elements inside the same block.</li>
<li>Use <code>malloc</code> for raw runtime buffers, <code>calloc</code> when you need guaranteed zeros, and <code>realloc</code> via a temporary pointer <code>tmp</code> when resizing.</li>
<li>Follow the golden Heap discipline: check <code>== NULL</code> on every allocation, pair every allocation with one <code>free(p)</code>, and immediately write <code>p = NULL;</code> — then verify with <code>-Wall -Wextra</code> and ASan.</li>
<li>Next steps: test your recall with <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-quiz">Chapter 6 Quiz</a>, practise extra exercises on <a href="/code-lab/c?ref=%2Fcourses%2Fprogramming-fundamentals%2Flearn&amp;reflabel=PRF192%20%E2%80%94%20C%C6%A1%20s%E1%BB%9F%20l%E1%BA%ADp%20tr%C3%ACnh">PRF192 Code Lab C</a>, and explore deeper memory topics in <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-n2-1-stack-heap">N2.1 — Stack vs. Heap</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-n3-1-con-tro-nang-cao">N3.1 — Advanced Pointers</a>, and upcoming <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-1-mang-1-chieu">Chapter 8 — Arrays</a> / <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-1-chuoi">Chapter 9 — Strings</a>.</li>
</ul>

<a class="link-card" href="https://en.cppreference.com/w/c/memory" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">cppreference — C Dynamic Memory Management</span><span class="lc-sub">Official reference for malloc, calloc, realloc, and free prototypes, edge cases (size 0, NULL), and undefined-behavior rules.</span></span>
</a>
<a class="link-card" href="https://clang.llvm.org/docs/AddressSanitizer.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Clang Documentation — AddressSanitizer (ASan)</span><span class="lc-sub">Official guide to -fsanitize=address: how ASan catches heap-buffer-overflow, use-after-free, and double-free in C programs.</span></span>
</a>
<a class="link-card" href="https://gcc.gnu.org/onlinedocs/gcc/Warning-Options.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">GCC Manual — Warning Options (-Wall, -Wextra)</span><span class="lc-sub">Reference for compiler warning flags that catch pointer-type mismatches and returning local stack addresses at compile time.</span></span>
</a>
<a class="link-card" href="https://en.cppreference.com/w/c" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">cppreference — C Language Reference (C11)</span><span class="lc-sub">Complete standard C reference covering pointer declarations, operator precedence, and standard library headers.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Lab thực hành · Con trỏ &amp; Bộ nhớ động (Luyện PE)</span>
<h2>Làm chủ bộ nhớ LabFlow bằng con trỏ: &amp;, *, truyền địa chỉ, malloc/calloc/realloc/free &amp; ASan</h2>
<p class="lead">Ở Lab 5, bạn đã tận mắt thấy hàm <code>brokenSwap(a, b)</code> bó tay vì C luôn chép đối số theo giá trị (pass by value). Chương 6 trao cho bạn cơ chế duy nhất trong C để xuyên qua khung ngăn xếp sửa biến gốc và xin thêm bộ nhớ lúc đang chạy: <strong>con trỏ (pointer)</strong> và vùng nhớ <strong>Heap</strong>. Trong buổi luyện kiểu đề PE máy chấm này, bạn sẽ tự tay viết 4 tiện ích cho hệ thống LabFlow bằng <code>&amp;</code>, <code>*</code>, con trỏ hai cấp, số học con trỏ, <code>malloc</code>, <code>calloc</code>, <code>realloc</code>, <code>free</code>, tự đo 4 vùng RAM thật qua <code>ptr_probe.c</code>, và giải cứu một tệp mã đồng đội chứa 6 lỗi bộ nhớ kinh điển bằng <code>-Wall -Wextra</code> kết hợp AddressSanitizer.</p>

<h3>🎬 Bối cảnh</h3>
<p>Hai mục tiêu thực tế gặp nhau ở buổi lab này. Thứ nhất, bài <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-final-exam-pe">thi thực hành PE môn PRF192</a> kéo dài 85 phút (30% điểm môn, cột điểm quá trình) chấm bằng máy (thừa một dấu cách là mất điểm) kiểm tra CLO2–CLO8 — trong đó <strong>CLO5</strong> kiểm trực tiếp con trỏ: toán tử <code>&amp;</code> và <code>*</code>, truyền theo địa chỉ để hàm sửa biến của nơi gọi, và cấp phát động <code>malloc</code>/<code>free</code>. Thứ hai, bản mẫu console <strong>LabFlow</strong> (đặt phòng lab và thu dữ liệu cảm biến IoT FPTU) từ <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-5">Lab 5</a> giờ cần nhận các lô mẫu đo và luồng quẹt thẻ ra vào có số lượng chỉ biết <em>lúc chạy</em> — không thể khai báo cứng số biến lúc biên dịch nữa.</p>
<p>Hãy đọc kỹ toàn bộ 5 bài nền Chương 6 trước khi bắt đầu: <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-0a-slides-con-tro-co-ban">6.0a — Slide: Con trỏ là gì, &amp; và *, số học con trỏ (slide 1–18)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-0b-slides-con-tro-cap-phat-dong">6.0b — Slide: Con trỏ làm tham số &amp; malloc/calloc/realloc/free (slide 19–35)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-1-con-tro">6.1 — Con trỏ là gì? Toán tử &amp; và *</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-2-pass-by-reference">6.2 — Con trỏ làm tham số (pass by reference)</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-3-malloc">6.3 — Cấp phát động: malloc &amp; free</a>. Chương 6 chưa có Workshop sẵn, nên lab này chính là buổi tập dượt tay thật trước PE của bạn. Thời lượng dự kiến: <strong>75–90 phút</strong>.</p>

<div class="callout ok"><p><strong>Liên tưởng đời thường để hiểu ngay không cần học vẹt:</strong></p>
<ul>
<li><strong>Biến vs. Con trỏ:</strong> Biến là một <strong>tủ gửi đồ có đánh số</strong> đựng giá trị bên trong. Con trỏ (pointer) là một <strong>tờ giấy ghi số tủ</strong>. Toán tử <code>&amp;x</code> là nhìn số dán trên cánh tủ <code>x</code>; toán tử <code>*p</code> (dereference — giải tham chiếu) là đi tới đúng cánh tủ ghi trên tờ giấy <code>p</code> rồi mở cửa lấy/đổi đồ bên trong.</li>
<li><strong>Truyền theo địa chỉ (pass by reference):</strong> Gọi <code>scanf("%d", &amp;x)</code> giống như đưa <strong>địa chỉ nhà</strong> cho người giao hàng để họ bỏ gói hàng vào đúng phòng của bạn. Gọi <code>swapInt(&amp;a, &amp;b)</code> là đưa chìa khoá kèm số tủ <code>a</code>, <code>b</code> cho hàm thay vì gửi hai tấm ảnh chụp cái tủ.</li>
<li><strong><code>malloc</code> / <code>calloc</code> / <code>realloc</code> / <code>free</code>:</strong> Thuê thêm tủ kho ngoài bãi (Heap) khi số đồ nhiều bất ngờ. <code>malloc</code> giao tủ trống nhưng <em>chưa quét dọn</em> (vẫn còn rác người thuê trước); <code>calloc</code> quét sạch toàn bộ về 0 trước khi giao; <code>realloc</code> đổi sang dãy tủ cỡ mới — nếu dãy cũ hết chỗ mở rộng, quản lý kho sẽ <em>dời đồ sang khu nhà mới</em> (trả về địa chỉ mới!); <code>free</code> là trả tủ. Thuê mà quên trả = <strong>rò rỉ bộ nhớ (memory leak)</strong>; trả rồi vẫn lẻn vào mở = <strong>dùng sau khi giải phóng (use-after-free)</strong>.</li>
</ul></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiệm vụ 1 · q1.c</span><span class="lz-t">Truyền địa chỉ &amp; int**</span><span class="lz-d"><code>swapInt</code>, <code>sort3Asc</code>, con trỏ 2 cấp <code>applyBonus</code> và hàm trả 2 kết quả <code>splitPackets</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2 · q2.c</span><span class="lz-t">malloc &amp; số học con trỏ</span><span class="lz-d">Xin mảng <code>double</code> lúc chạy, <code>scanf("%lf", p)</code>, duyệt thuần con trỏ (cấm <code>[]</code>), hiệu <code>pMin - start</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 3 · q3.c</span><span class="lz-t">calloc &amp; realloc tự phình</span><span class="lz-d">Bảng đếm phòng bằng <code>calloc</code> (sạch 0) + nhật ký quẹt thẻ tự nhân đôi bằng <code>realloc</code> qua biến tạm.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 4 · q4.c + probe</span><span class="lz-t">Hai con trỏ &amp; đo RAM</span><span class="lz-d">Lọc/đảo tại chỗ + thu gọn <code>realloc</code>, kết hợp đo thật 4 vùng RAM, bước nhảy và little-endian.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 5 · q5.c</span><span class="lz-t">Cứu 6 lỗi bằng ASan</span><span class="lz-d">Đợt 1 bắt 2 lỗi biên dịch (<code>-Wall -Wextra</code>); Đợt 2 dùng ASan, máy chấm và rà tay tìm 4 lỗi còn lại.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Phân đoạn Code (Code segment)</span><span class="lz-v">Chứa mã máy của <code>main</code> và các hàm (chỉ đọc; lấy địa chỉ bằng <code>&amp;main</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Phân đoạn Data (Data segment)</span><span class="lz-v">Chứa biến toàn cục và <code>static</code> như <code>g_maxNodes</code> — sống trọn đời chương trình.</span></div>
<div class="lz-layer"><span class="lz-k">Vùng Heap (thường mọc đi lên ↑)</span><span class="lz-v">Các khối nhớ không tên do <code>malloc</code>/<code>calloc</code>/<code>realloc</code> cấp — vẫn sống sau khi hàm kết thúc cho tới khi bạn gọi <code>free</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Vùng Stack (thường mọc đi xuống ↓)</span><span class="lz-v">Chứa biến cục bộ và <em>chính biến con trỏ</em> (<code>double *samples</code> nằm ở đây, bên trong chứa địa chỉ của khối trên Heap) — tự huỷ khi hàm <code>return</code>.</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Làm xong buổi lab này, bạn tự kiểm chứng được 5 kỹ năng cốt lõi của Chương 6:</p>
<ul>
<li>Tôi viết được hàm sửa thẳng biến của nơi gọi và trả nhiều kết quả cùng lúc qua tham số con trỏ (<code>int *</code>, <code>double *</code>), đồng thời biết thao tác qua con trỏ hai cấp (<code>int **</code>).</li>
<li>Tôi cấp phát được vùng nhớ có kích thước nhập lúc chạy bằng <code>malloc</code> và bảng đếm sạch 0 bằng <code>calloc</code>, luôn nhân đúng <code>sizeof(Kiểu)</code> và luôn kiểm <code>== NULL</code>.</li>
<li>Tôi duyệt, nhập, lọc và đảo ngược vùng nhớ động bằng số học con trỏ (<code>p + i</code>, <code>p++</code>, <code>*p++</code>, <code>p2 - p1</code>) và phép so sánh con trỏ hợp lệ trong cùng khối (<code>p &lt; end</code>, <code>left &lt; right</code>).</li>
<li>Tôi nới rộng hoặc thu gọn khối Heap an toàn bằng <code>realloc</code> qua biến tạm (<code>tmp</code>) và thu hồi đúng một lần bằng cặp lệnh <code>free(p); p = NULL;</code>.</li>
<li>Tôi chẩn đoán được lỗi con trỏ và bộ nhớ theo 2 đợt: cảnh báo trình biên dịch (<code>-std=c11 -Wall -Wextra</code>) kết hợp công cụ bắt lỗi bộ nhớ lúc chạy (<code>-g -fsanitize=address,undefined</code>) và rà tay từng cặp <code>malloc</code>/<code>free</code>.</li>
</ul>

<div class="callout ok"><p><strong>Đạt khi (cả lab):</strong></p><ul>
<li>Cả 5 bài <code>q1.c</code>–<code>q5.c</code> và <code>ptr_probe.c</code> biên dịch sạch với <code>-std=c11 -Wall -Wextra</code> (<strong>0 lỗi, 0 cảnh báo</strong>), chỉ dùng <code>&lt;stdio.h&gt;</code> và <code>&lt;stdlib.h&gt;</code> (đúng phạm vi Chương 6).</li>
<li>Chạy <code>bash cham.sh</code> in đúng <code>KET QUA: 15/15 test DAT</code> (trên macOS/Linux, chạy thêm <code>SANITIZE=1 bash cham.sh</code> cũng đạt <code>KET QUA: 15/15 test DAT</code> và không nổ lỗi AddressSanitizer/UBSan nào).</li>
<li>Chạy <code>./ptr_probe</code> xác nhận đủ 5 quan sát sống (4 vùng nhớ tách biệt, kích thước mọi con trỏ bằng nhau vs. <code>sizeof(*p)</code> khác nhau, bước nhảy <code>1 | 4 | 8</code>, phân biệt <code>(*p)++</code> với <code>*p++</code>, và đổi byte thấp <code>515</code> → <code>512</code>).</li>
<li>Mọi lời gọi <code>malloc</code>/<code>calloc</code> trong <code>q2.c</code>–<code>q5.c</code> đều có kiểm <code>NULL</code> và đều có cặp <code>free(p); p = NULL;</code> trên mọi nhánh thoát.</li>
</ul></div>

<h3>🧰 Chuẩn bị</h3>
<p>Bạn cần trình biên dịch C11 (Dev-C++ / MinGW-w64 hoặc VS Code + MinGW-w64 trên Windows; Xcode Command Line Tools <code>gcc</code>/<code>clang</code> trên macOS; GCC trên Linux). Nếu máy chưa cài, xem lại <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-0-5-cai-dat-moi-truong">Bài 0.5 — Cài đặt Dev-C++ / VS Code</a>.</p>
<p class="note-ct"><strong>Ghi chú máy soạn &amp; khác biệt trình biên dịch:</strong> Mọi lời giải, thông báo lỗi biên dịch, log AddressSanitizer và output mong đợi trong bài đều đã biên dịch và chạy THẬT trên máy soạn (<strong>macOS arm64, Apple clang 21.0.0</strong>, nơi lệnh <code>gcc</code> trỏ tới clang). Trên máy bạn sẽ có ba khác biệt bình thường: (1) Trên Windows GCC/MinGW (Dev-C++) hoặc Linux GCC, câu chữ cảnh báo khác và có thể không hiện đúng cảnh báo giống clang — nếu không thấy, hãy bắt lỗi bằng đọc mã và chạy test; (2) Một số bản MinGW/Dev-C++ đời cũ trên Windows chưa hỗ trợ cờ <code>-fsanitize=address</code> — khi đó bạn chạy chế độ mặc định <code>bash cham.sh</code> và rà lỗi bộ nhớ bằng mắt / bảng vết (hoặc chạy thử thêm trên WSL / Linux / macOS); (3) Trên macOS arm64, ASan của Apple clang bắt rất chuẩn lỗi tràn Heap, use-after-free và double-free nhưng chưa hỗ trợ <code>detect_leaks</code> — vì thế bạn vẫn phải rà tay từng cặp <code>malloc</code>/<code>free</code>. Lưu ý thêm: khi chuyển hướng đầu vào bằng <code>&lt; tests/q1-1.in</code>, chữ nhập vào <em>không</em> hiện trên màn hình; khi bạn tự gõ tay thì màn hình sẽ hiện thêm phần bạn gõ.</p>

<p><strong>Cây thư mục bộ khởi đầu:</strong></p>
<pre><code class="language-text">khoi-dau/
├── cham.sh
├── q1.c
├── q2.c
├── q3.c
├── q4.c
├── q5.c
├── ptr_probe.c
└── tests/
    ├── q1-1.in  q1-1.ans  q1-2.in  q1-2.ans  q1-3.in  q1-3.ans
    ├── q2-1.in  q2-1.ans  q2-2.in  q2-2.ans  q2-3.in  q2-3.ans
    ├── q3-1.in  q3-1.ans  q3-2.in  q3-2.ans  q3-3.in  q3-3.ans
    ├── q4-1.in  q4-1.ans  q4-2.in  q4-2.ans  q4-3.in  q4-3.ans
    └── q5-1.in  q5-1.ans  q5-2.in  q5-2.ans  q5-3.in  q5-3.ans</code></pre>

<p><strong>Bước 1 — Dựng trọn bộ khởi đầu trên máy bạn</strong> (mở Terminal trên macOS/Linux, hoặc <strong>Git Bash</strong> trên Windows). Chép và chạy MỘT khối lệnh duy nhất bên dưới — nó tạo sẵn thư mục <code>khoi-dau/</code> gồm <code>cham.sh</code>, <code>q1.c</code>–<code>q5.c</code>, <code>ptr_probe.c</code> và toàn bộ 15 cặp test (<code>tests/q1-1.in</code>..<code>q5-3.ans</code>):</p>
<pre><code class="language-bash">mkdir -p khoi-dau/tests &amp;&amp; cd khoi-dau
cat &gt; cham.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
# May cham nho kieu PE cho Lab chuong 6 (chay tren macOS / Linux / Git Bash Windows)
# Cach dung:
#   bash cham.sh                -&gt; cham tat ca q1..q5 (chuan C11 + -Wall -Wextra)
#   bash cham.sh q1             -&gt; cham rieng q1
#   SANITIZE=1 bash cham.sh     -&gt; bat them -g -fsanitize=address,undefined (macOS / Linux)

set -u

CC="&#36;{CC:-gcc}"
SANITIZE="&#36;{SANITIZE:-0}"

if [ "$#" -gt 0 ]; then
    TARGETS=("$@")
else
    TARGETS=(q1 q2 q3 q4 q5)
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
    if ! "$CC" "&#36;{CFLAGS[@]}" -o "$q" "$q.c" 2&gt;"$WARN_FILE"; then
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

        if command -v timeout &gt;/dev/null 2&gt;&amp;1; then
            timeout 5 "./$q" &lt; "$in_file" 2&gt;"$err_tmp" | tr -d '&#92;r' &gt; "$out_tmp"
            rc=&#36;{PIPESTATUS[0]}
        else
            "./$q" &lt; "$in_file" 2&gt;"$err_tmp" | tr -d '&#92;r' &gt; "$out_tmp"
            rc=&#36;{PIPESTATUS[0]}
        fi

        tr -d '&#92;r' &lt; "$ans_file" &gt; "$ans_tmp"

        if [ "$rc" -eq 124 ]; then
            echo "  [TREO] $name (vuot 5 giay - kha nang vong lap vo han)"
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

/* TODO 1: Khai bao 4 nguyen mau ham (prototype):
 *   void swapInt(int *px, int *py);
 *   void sort3Asc(int *pa, int *pb, int *pc);
 *   void applyBonus(int **ppMax, int delta);
 *   void splitPackets(int total, int step, int *fullPacks, int *leftover);
 */

int main(void) {
    int a, b, c, step, delta;
    int packs = 0, rem = 0;
    int *pMax = NULL;

    if (scanf("%d %d %d %d %d", &amp;a, &amp;b, &amp;c, &amp;step, &amp;delta) != 5 || step &lt;= 0) {
        return 0;
    }

    /* TODO 2:
     * 1. Goi sort3Asc(&amp;a, &amp;b, &amp;c) de sap xep tang dan truc tiep tren a, b, c.
     * 2. In dong 1: printf("Sorted: %d %d %d&#92;n", a, b, c);
     * 3. Cho pMax tro vao c (gia tri lon nhat), roi goi applyBonus(&amp;pMax, delta).
     * 4. In dong 2: printf("After bonus: %d&#92;n", c);
     * 5. Tinh total = a + b + c, goi splitPackets(total, step, &amp;packs, &amp;rem).
     * 6. In dong 3: printf("Total: %d | Packs: %d | Leftover: %d&#92;n", total, packs, rem);
     */
    (void)packs;
    (void)rem;
    (void)pMax;

    return 0;
}

/* TODO 3: Dinh nghia 4 ham ben duoi main */
EOF
cat &gt; q2.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

void analyzeSamples(const double *start, int n, int *minIdx, int *maxIdx, double *avg);
int countAbove(const double *start, int n, double threshold);

int main(void) {
    int n;
    double threshold;

    if (scanf("%d %lf", &amp;n, &amp;threshold) != 2) {
        return 0;
    }
    if (n &lt;= 0) {
        printf("INVALID_COUNT&#92;n");
        return 0;
    }

    /* TODO 1: Cap phat dong mang n so double bang malloc((size_t)n * sizeof(double)).
     * Kiem tra NULL: neu NULL thi in "ALLOC_FAILED&#92;n" va return 1.
     */
    double *samples = NULL;

    /* TODO 2: Doc n so thuc bang so hoc con tro (KHONG dung toan tu chi so mang va KHONG dung &amp;p):
     * for (double *p = samples; p &lt; samples + n; p++) { ... scanf("%lf", p) ... }
     */

    /* TODO 3: Goi analyzeSamples(samples, n, &amp;minIdx, &amp;maxIdx, &amp;avg)
     * va cnt = countAbove(samples, n, threshold), roi in 3 dong theo dac ta:
     *   Min: %.2f at index %d
     *   Max: %.2f at index %d
     *   Avg: %.2f | Above threshold: %d
     * (truy cap gia tri min/max bang *(samples + minIdx) va *(samples + maxIdx))
     */

    /* TODO 4: Giai phong bo nho dong va gan samples = NULL */
    (void)samples;
    (void)threshold;
    return 0;
}

void analyzeSamples(const double *start, int n, int *minIdx, int *maxIdx, double *avg) {
    /* TODO 5: Duyet bang con tro p tu start den start + n (KHONG dung toan tu chi so mang).
     * Giu con tro pMin, pMax; tinh *minIdx = (int)(pMin - start),
     * *maxIdx = (int)(pMax - start), va *avg = sum / n.
     */
    (void)start;
    (void)n;
    (void)minIdx;
    (void)maxIdx;
    (void)avg;
}

int countAbove(const double *start, int n, double threshold) {
    /* TODO 6: Duyet bang *p++ de dem so phan tu lon hon han threshold (KHONG dung toan tu chi so mang) */
    (void)start;
    (void)n;
    (void)threshold;
    return 0;
}
EOF
cat &gt; q3.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

int main(void) {
    int k;
    if (scanf("%d", &amp;k) != 1 || k &lt; 1 || k &gt; 50) {
        return 0;
    }

    /* TODO 1: Dung calloc((size_t)(k + 1), sizeof(int)) cap phat bang tan suat freq
     * (moi o tu dong bang 0). Kiem tra NULL.
     */
    int *freq = NULL;

    /* TODO 2: Dung malloc cap phat mang dong log voi suc chua ban dau cap = 2,
     * len = 0, ignored = 0, resizeCount = 0. Kiem tra NULL (nho free(freq) neu that bai).
     */
    int *log = NULL;
    int cap = 2;
    int len = 0;
    int ignored = 0;
    int resizeCount = 0;

    /* TODO 3: Doc vong lap ma phong room den khi gap 0 (hoac het input):
     * - Neu room &lt; 1 || room &gt; k: tang ignored, continue.
     * - Neu len == cap: tang gap doi newCap = cap * 2, goi realloc qua bien tam tmp!
     *   Neu tmp == NULL: free(log), free(freq), return 1.
     *   Nguoc lai: log = tmp; cap = newCap; resizeCount++;
     * - Luu log[len++] = room; va tang freq[room]++.
     */

    /* TODO 4: In ket qua dung dinh dang:
     *   Events: %d | Ignored: %d | Resizes: %d | FinalCap: %d
     *   Log: ... (hoac "Log: EMPTY" neu len == 0; khong du dau cach cuoi dong)
     *   Room 1: ... den Room k: ...
     */

    /* TODO 5: Giai phong ca log va freq, gan ca hai ve NULL */
    (void)freq;
    (void)log;
    (void)cap;
    (void)len;
    (void)ignored;
    (void)resizeCount;
    return 0;
}
EOF
cat &gt; q4.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

void filterPositive(int *arr, int *pLen);
void reverseInPlace(int *arr, int len);

int main(void) {
    int n, i;
    if (scanf("%d", &amp;n) != 1 || n &lt; 1 || n &gt; 500) {
        return 0;
    }

    int *arr = (int *)malloc((size_t)n * sizeof(int));
    if (arr == NULL) {
        printf("ALLOC_FAILED&#92;n");
        return 1;
    }

    for (i = 0; i &lt; n; i++) {
        if (scanf("%d", arr + i) != 1) {
            free(arr);
            arr = NULL;
            return 0;
        }
    }

    /* TODO 1: Dat len = n; goi filterPositive(arr, &amp;len);
     * Neu len &gt; 0: thu nho bo nho bang realloc an toan qua bien tam tmp,
     * roi goi reverseInPlace(arr, len);
     */

    /* TODO 2: In 2 dong dung dac ta:
     *   Kept: %d/%d
     *   Reversed: ... (hoac "Reversed: EMPTY" neu len == 0)
     */

    free(arr);
    arr = NULL;
    return 0;
}

void filterPositive(int *arr, int *pLen) {
    /* TODO 3: Dung 2 con tro readPtr va writePtr cung chay tu arr den arr + *pLen.
     * Phan tu &gt; 0 thi chep sang *writePtr va tang writePtr.
     * Cuoi ham cap nhat *pLen = (int)(writePtr - arr).
     */
    (void)arr;
    (void)pLen;
}

void reverseInPlace(int *arr, int len) {
    /* TODO 4: Neu len &lt;= 1 thi return ngay (tranh tinh arr - 1).
     * Dung 2 con tro left = arr, right = arr + len - 1;
     * lap while (left &lt; right) hoan doi *left va *right, roi left++, right--.
     */
    (void)arr;
    (void)len;
}
EOF
cat &gt; q5.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

/* LabFlow sensor load report — teammate draft (contains 6 pointer/memory bugs) */

int *getDefaultCap(void) {
    int cap = 100;
    return &amp;cap;
}

void swapBad(int *a, int *b) {
    int *tmp = a;
    a = b;
    b = tmp;
}

int main(void) {
    int n, i;
    if (scanf("%d", &amp;n) != 1 || n &lt; 2 || n &gt; 100) {
        return 0;
    }

    int *arr = (int *)malloc((size_t)n);

    for (i = 0; i &lt; n; i++) {
        scanf("%d", arr + i);
    }

    int *pFirst, pLast;
    pFirst = &amp;arr[0];
    pLast = &amp;arr[n - 1];
    swapBad(pFirst, pLast);

    int *peak = (int *)malloc(sizeof(int));
    *peak = arr[0];
    int sum = 0;
    for (i = 0; i &lt; n; i++) {
        if (arr[i] &gt; *peak) {
            *peak = arr[i];
        }
        sum += arr[i];
    }

    int *capPtr = getDefaultCap();
    int limit = *capPtr;

    free(arr);

    printf("After swap: first=%d last=%d&#92;n", arr[0], arr[n - 1]);
    printf("Max: %d | Sum: %d&#92;n", *peak, sum);
    printf("Status: %s&#92;n", (sum &gt; limit) ? "OVER_CAP" : "OK");

    return 0;
}
EOF
cat &gt; ptr_probe.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

/* Thi nghiem thuc te Chuong 6: quan sat 4 vung RAM, sizeof, buoc nhay, (*p)++ vs *p++, little-endian */
const int g_maxNodes = 64;

int main(void) {
    int localA = 10;
    int localB = 20;
    int *h1 = (int *)malloc(sizeof(int));
    int *h2 = (int *)malloc(sizeof(int));
    int *h3 = (int *)malloc(sizeof(int));
    if (h1 == NULL || h2 == NULL || h3 == NULL) {
        free(h1);
        free(h2);
        free(h3);
        return 1;
    }

    printf("[1] 4 memory segments (addresses differ on every run/machine)&#92;n");
    printf("  Code  (&amp;main)       = %p&#92;n", (void *)&amp;main);
    printf("  Data  (&amp;g_maxNodes) = %p&#92;n", (void *)&amp;g_maxNodes);
    printf("  Stack (&amp;localA)     = %p&#92;n", (void *)&amp;localA);
    printf("  Stack (&amp;localB)     = %p&#92;n", (void *)&amp;localB);
    printf("  Stack (&amp;h1 var)     = %p&#92;n", (void *)&amp;h1);
    printf("  Heap  (h1 block)    = %p&#92;n", (void *)h1);
    printf("  Heap  (h2 block)    = %p&#92;n", (void *)h2);
    printf("  Heap  (h3 block)    = %p&#92;n", (void *)h3);

    char c = 'A';
    int n = 42;
    double d = 3.5;
    char *pc = &amp;c;
    int *pi = &amp;n;
    double *pd = &amp;d;

    printf("&#92;n[2] sizeof(pointer) vs sizeof(*pointer)&#92;n");
    printf("  sizeof(char*)=%d sizeof(int*)=%d sizeof(double*)=%d&#92;n",
           (int)sizeof(pc), (int)sizeof(pi), (int)sizeof(pd));
    printf("  sizeof(*pc)=%d   sizeof(*pi)=%d  sizeof(*pd)=%d&#92;n",
           (int)sizeof(*pc), (int)sizeof(*pi), (int)sizeof(*pd));

    printf("&#92;n[3] Pointer arithmetic step (p + 1 minus p in bytes)&#92;n");
    printf("  char* step=%d | int* step=%d | double* step=%d&#92;n",
           (int)((char *)(pc + 1) - (char *)pc),
           (int)((char *)(pi + 1) - (char *)pi),
           (int)((char *)(pd + 1) - (char *)pd));

    int box[2] = {10, 50};
    int *p = box;
    int v1 = (*p)++;
    p = box;
    int v2 = *p++;
    printf("&#92;n[4] (*p)++ vs *p++ on box={10, 50}&#92;n");
    printf("  (*p)++ -&gt; v1=%d, box[0]=%d (value changed)&#92;n", v1, box[0]);
    printf("  *p++   -&gt; v2=%d, now *p=%d, p - box=%d (pointer moved)&#92;n",
           v2, *p, (int)(p - box));

    int val = 515; /* 515 = 2 * 256 + 3 -&gt; low byte = 3, next byte = 2 */
    unsigned char *bp = (unsigned char *)&amp;val;
    printf("&#92;n[5] Byte view via (unsigned char *) on val=515&#92;n");
    printf("  before: val=%d, byte0=%u, byte1=%u&#92;n", val, (unsigned)bp[0], (unsigned)bp[1]);
    *bp = 0; /* clear ONLY byte at lowest address */
    printf("  after *bp = 0: val=%d&#92;n", val);

    free(h1); h1 = NULL;
    free(h2); h2 = NULL;
    free(h3); h3 = NULL;
    return 0;
}
EOF
cat &gt; tests/q1-1.ans &lt;&lt;'EOF'
Sorted: 120 310 450
After bonus: 470
Total: 900 | Packs: 9 | Leftover: 0
EOF
cat &gt; tests/q1-1.in &lt;&lt;'EOF'
450 120 310 100 20
EOF
cat &gt; tests/q1-2.ans &lt;&lt;'EOF'
Sorted: 15 90 90
After bonus: 105
Total: 210 | Packs: 5 | Leftover: 10
EOF
cat &gt; tests/q1-2.in &lt;&lt;'EOF'
90 90 15 40 15
EOF
cat &gt; tests/q1-3.ans &lt;&lt;'EOF'
Sorted: 600 850 1200
After bonus: 1200
Total: 2650 | Packs: 10 | Leftover: 150
EOF
cat &gt; tests/q1-3.in &lt;&lt;'EOF'
1200 850 600 250 0
EOF
cat &gt; tests/q2-1.ans &lt;&lt;'EOF'
Min: 21.80 at index 2
Max: 29.40 at index 3
Avg: 25.18 | Above threshold: 2
EOF
cat &gt; tests/q2-1.in &lt;&lt;'EOF'
5 25.0
23.5 26.2 21.8 29.4 25.0
EOF
cat &gt; tests/q2-2.ans &lt;&lt;'EOF'
Min: 31.00 at index 0
Max: 31.00 at index 0
Avg: 31.00 | Above threshold: 4
EOF
cat &gt; tests/q2-2.in &lt;&lt;'EOF'
4 30.0
31.0 31.0 31.0 31.0
EOF
cat &gt; tests/q2-3.ans &lt;&lt;'EOF'
INVALID_COUNT
EOF
cat &gt; tests/q2-3.in &lt;&lt;'EOF'
0 20.0
EOF
cat &gt; tests/q3-1.ans &lt;&lt;'EOF'
Events: 6 | Ignored: 1 | Resizes: 2 | FinalCap: 8
Log: 1 2 1 3 1 2
Room 1: 3
Room 2: 2
Room 3: 1
EOF
cat &gt; tests/q3-1.in &lt;&lt;'EOF'
3
1 2 1 5 3 1 2 0
EOF
cat &gt; tests/q3-2.ans &lt;&lt;'EOF'
Events: 0 | Ignored: 2 | Resizes: 0 | FinalCap: 2
Log: EMPTY
Room 1: 0
Room 2: 0
Room 3: 0
Room 4: 0
EOF
cat &gt; tests/q3-2.in &lt;&lt;'EOF'
4
9 -1 0
EOF
cat &gt; tests/q3-3.ans &lt;&lt;'EOF'
Events: 2 | Ignored: 0 | Resizes: 0 | FinalCap: 2
Log: 2 2
Room 1: 0
Room 2: 2
EOF
cat &gt; tests/q3-3.in &lt;&lt;'EOF'
2
2 2 0
EOF
cat &gt; tests/q4-1.ans &lt;&lt;'EOF'
Kept: 4/6
Reversed: 412 309 204 101
EOF
cat &gt; tests/q4-1.in &lt;&lt;'EOF'
6
101 -5 204 0 309 412
EOF
cat &gt; tests/q4-2.ans &lt;&lt;'EOF'
Kept: 0/4
Reversed: EMPTY
EOF
cat &gt; tests/q4-2.in &lt;&lt;'EOF'
4
0 -1 -99 0
EOF
cat &gt; tests/q4-3.ans &lt;&lt;'EOF'
Kept: 1/1
Reversed: 77
EOF
cat &gt; tests/q4-3.in &lt;&lt;'EOF'
1
77
EOF
cat &gt; tests/q5-1.ans &lt;&lt;'EOF'
After swap: first=40 last=10
Max: 40 | Sum: 105
Status: OVER_CAP
EOF
cat &gt; tests/q5-1.in &lt;&lt;'EOF'
4
10 30 25 40
EOF
cat &gt; tests/q5-2.ans &lt;&lt;'EOF'
After swap: first=10 last=15
Max: 20 | Sum: 45
Status: OK
EOF
cat &gt; tests/q5-2.in &lt;&lt;'EOF'
3
15 20 10
EOF
cat &gt; tests/q5-3.ans &lt;&lt;'EOF'
After swap: first=50 last=50
Max: 50 | Sum: 100
Status: OK
EOF
cat &gt; tests/q5-3.in &lt;&lt;'EOF'
2
50 50
EOF</code></pre>

<p><strong>Bước 2 — Kiểm tra <code>gcc</code> trước khi chạy <code>bash cham.sh</code>:</strong> Trên Windows, Dev-C++/MinGW thường <em>không</em> có sẵn trong <code>PATH</code> của Git Bash, nên chạy <code>bash cham.sh</code> có thể báo <code>gcc: command not found</code>. Hãy gõ <code>gcc --version</code> trong Terminal / Git Bash để kiểm tra trước; nếu báo không thấy, bạn có hai cách xử lý: thêm thư mục <code>bin</code> của MinGW vào <code>PATH</code>, hoặc truyền thẳng đường dẫn <code>gcc</code> bằng <code>CC=&lt;đường dẫn gcc&gt; bash cham.sh</code> (đổi đường dẫn cho khớp máy bạn):</p>
<pre><code class="language-bash">gcc --version
# Git Bash trên Windows — nếu báo "gcc: command not found":
# Cách A: thêm thư mục bin của MinGW vào PATH cho phiên hiện tại (hoặc thêm cố định trong Environment Variables của Windows)
export PATH="/c/Program Files (x86)/Dev-Cpp/MinGW64/bin:$PATH"
# Cách B: truyền thẳng đường dẫn gcc cho cham.sh mà không cần sửa PATH
CC="/c/Program Files (x86)/Dev-Cpp/MinGW64/bin/gcc.exe" bash cham.sh</code></pre>

<p><strong>Nếu bạn dùng Windows không có Git Bash (Dev-C++ / Command Prompt):</strong> Tạo thư mục <code>khoi-dau</code> và thư mục con <code>tests</code> bằng File Explorer, sau đó tạo từng tệp <code>.c</code>, <code>.in</code>, <code>.ans</code> bằng Dev-C++ hoặc Notepad và dán đúng phần nội dung bên trong từng cặp <code>cat &gt; … &lt;&lt;'EOF'</code> … <code>EOF</code> ở trên (không dán dòng <code>cat</code> và <code>EOF</code>). Biên dịch và so kết quả bằng <code>fc</code> trong Command Prompt:</p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q1.exe q1.c
q1.exe &lt; tests&#92;q1-1.in &gt; my_q1-1.out
fc tests&#92;q1-1.ans my_q1-1.out</code></pre>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Bộ điều phối cảm biến LabFlow: truyền địa chỉ &amp; con trỏ hai cấp (<code>q1.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Ở <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-1-con-tro">Bài 6.1</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-2-pass-by-reference">Bài 6.2</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-0a-slides-con-tro-co-ban">Slide 6.0a (slide 9–11)</a> / <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-0b-slides-con-tro-cap-phat-dong">6.0b (slide 22–23)</a>, bạn đã học hai lý do đứng đầu khiến con trỏ tồn tại trong C: sửa trực tiếp biến gốc của nơi gọi và trả về nhiều hơn một giá trị từ cùng một hàm. Slide 11 cũng giới thiệu <strong>con trỏ hai cấp</strong> (<code>int **</code>) — bước đệm quan trọng để hàm thao tác được trên con trỏ của nơi gọi.</p>
<p><strong>Đặc tả đề bài (kiểu PE):</strong> Một trạm IoT của LabFlow gửi về 3 mức điện áp nguyên <code>a</code>, <code>b</code>, <code>c</code> (mV), kích thước mỗi gói <code>step</code> (<code>step &gt; 0</code>) và mức hiệu chuẩn <code>delta</code>. Hoàn thiện <code>q1.c</code> gồm 4 hàm (khai báo nguyên mẫu trên <code>main</code>, định nghĩa dưới <code>main</code>):</p>
<ul>
<li><code>void swapInt(int *px, int *py)</code> — hoán đổi trực tiếp hai biến gốc qua <code>*px</code> và <code>*py</code>.</li>
<li><code>void sort3Asc(int *pa, int *pb, int *pc)</code> — sắp xếp tăng dần <code>*pa &lt;= *pb &lt;= *pc</code> ngay trên 3 biến gốc bằng cách gọi <code>swapInt</code> (không dùng mảng).</li>
<li><code>void applyBonus(int **ppMax, int delta)</code> — dùng con trỏ hai cấp để cộng <code>delta</code> vào giá trị mà con trỏ cấp 1 đang trỏ tới (<code>**ppMax += delta;</code>).</li>
<li><code>void splitPackets(int total, int step, int *fullPacks, int *leftover)</code> — trả đồng thời 2 kết quả qua tham số đầu ra: <code>*fullPacks = total / step;</code> và <code>*leftover = total % step;</code>.</li>
</ul>
<p>Trong <code>main()</code>: gọi <code>sort3Asc(&amp;a, &amp;b, &amp;c)</code> rồi in dòng 1; cho <code>pMax = &amp;c;</code> rồi gọi <code>applyBonus(&amp;pMax, delta)</code> và in dòng 2; tính <code>total = a + b + c</code>, gọi <code>splitPackets(total, step, &amp;packs, &amp;rem)</code> rồi in dòng 3.</p>
<p><strong>Dữ liệu vào mẫu (<code>tests/q1-1.in</code>):</strong></p>
<pre><code class="language-text">450 120 310 100 20</code></pre>
<p><strong>Output mong đợi (chạy thật từ lời giải):</strong></p>
<div class="out">Sorted: 120 310 450
After bonus: 470
Total: 900 | Packs: 9 | Leftover: 0</div>
<p><strong>Lệnh tự chấm:</strong></p>
<pre><code class="language-bash">bash cham.sh q1</code></pre>
<p><strong>Đạt khi:</strong> <code>q1.c</code> biên dịch 0 cảnh báo với <code>-std=c11 -Wall -Wextra</code>, không dùng mảng hay biến toàn cục, dùng đúng <code>**ppMax</code> trong <code>applyBonus</code>, và đạt <code>3/3</code> test (<code>q1-1</code>..<code>q1-3</code>).</p>

<h4>Nhiệm vụ 2 — Lô mẫu nhiệt độ kích thước động với <code>malloc</code> &amp; số học con trỏ thuần (<code>q2.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-3-malloc">Bài 6.3</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-0b-slides-con-tro-cap-phat-dong">Slide 6.0b (slide 25–26, 31–33)</a> chỉ rõ giá trị của <code>malloc</code>: số lượng phần tử <code>n</code> chỉ có lúc chạy. Song song đó, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-0a-slides-con-tro-co-ban">Slide 6.0a (slide 16–18)</a> dạy số học con trỏ (<code>p + i</code>, <code>*p++</code>, <code>p2 - p1</code>) và so sánh con trỏ cùng khối (<code>p &lt; end</code>). Để nắm chắc bản chất <code>a[i] == *(a + i)</code> trước khi sang <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-1-mang-1-chieu">Chương 8 — Mảng</a>, bài này yêu cầu bạn viết <code>q2.c</code> <strong>KHÔNG dùng cặp ngoặc vuông <code>[]</code></strong>.</p>
<p><strong>Đặc tả đề bài (kiểu PE):</strong> Dòng 1 nhập số nguyên <code>n</code> và ngưỡng số thực <code>threshold</code>. Nếu <code>n &lt;= 0</code>, in <code>INVALID_COUNT</code> rồi dừng ngay (không gọi <code>malloc</code> với số 0 hoặc âm). Ngược lại, xin khối nhớ <code>(double *)malloc((size_t)n * sizeof(double))</code>, kiểm tra <code>NULL</code> (nếu <code>NULL</code> in <code>ALLOC_FAILED</code> và <code>return 1</code>), đọc <code>n</code> số thực bằng <code>scanf("%lf", p)</code> (để ý: <strong>KHÔNG có dấu <code>&amp;</code></strong> vì <code>p</code> vốn đã là địa chỉ <code>double *</code> — đúng như slide 31!), sau đó cài đặt 2 hàm:</p>
<ul>
<li><code>void analyzeSamples(const double *start, int n, int *minIdx, int *maxIdx, double *avg)</code> — cho con trỏ <code>p</code> chạy từ <code>start</code> tới <code>end = start + n</code>, giữ <code>pMin</code> và <code>pMax</code> (chỉ đổi khi nhỏ hơn hẳn <code>&lt;</code> hoặc lớn hơn hẳn <code>&gt;</code> để giữ vị trí đầu tiên nếu bằng nhau), tính chỉ số bằng hiệu hai con trỏ <code>(int)(pMin - start)</code> và <code>(int)(pMax - start)</code>, và gán <code>*avg = sum / n</code>.</li>
<li><code>int countAbove(const double *start, int n, double threshold)</code> — duyệt bằng <code>*p++</code> để đếm bao nhiêu mẫu lớn hơn hẳn <code>threshold</code>.</li>
</ul>
<p>In số thực định dạng <code>%.2f</code> (lấy giá trị bằng <code>*(samples + minIdx)</code>, <code>*(samples + maxIdx)</code>), cuối cùng <code>free(samples); samples = NULL;</code>.</p>
<p><strong>Dữ liệu vào mẫu 1 (<code>tests/q2-1.in</code>) và test biên 3 (<code>tests/q2-3.in</code>):</strong></p>
<pre><code class="language-text">5 25.0
23.5 26.2 21.8 29.4 25.0</code></pre>
<div class="out">Min: 21.80 at index 2
Max: 29.40 at index 3
Avg: 25.18 | Above threshold: 2</div>
<pre><code class="language-text">0 20.0</code></pre>
<div class="out">INVALID_COUNT</div>
<p><strong>Lệnh tự chấm:</strong></p>
<pre><code class="language-bash">bash cham.sh q2</code></pre>
<p><strong>Đạt khi:</strong> mã nguồn (bỏ chú thích) trong <code>q2.c</code> không dùng toán tử chỉ số <code>[]</code>, truyền thẳng <code>p</code> vào <code>scanf("%lf", p)</code>, có kiểm tra <code>NULL</code>, giải phóng và gán <code>samples = NULL</code>, và đạt <code>3/3</code> test (kèm <code>SANITIZE=1 bash cham.sh q2</code> sạch trên macOS/Linux).</p>

<h4>Nhiệm vụ 3 — Luồng quẹt thẻ phòng LabFlow: bảng đếm <code>calloc</code> &amp; nhật ký tự phình bằng <code>realloc</code> (<code>q3.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-0b-slides-con-tro-cap-phat-dong">Slide 6.0b (slide 27–29, 33)</a> dạy hai công cụ cấp phát động cực hữu ích còn lại: <code>calloc(số_phần_tử, cỡ_một_phần_tử)</code> đảm bảo mọi byte đều bằng 0 ngay từ đầu (rất hợp cho mảng đếm tần suất), và <code>realloc(con_trỏ_cũ, tổng_byte_mới)</code> giúp mở rộng vùng nhớ khi không hề biết trước tổng số lượt dữ liệu sẽ đổ vào.</p>
<p><strong>Đặc tả đề bài (kiểu PE):</strong> Dòng 1 nhập số phòng lab <code>k</code> (<code>1 &lt;= k &lt;= 50</code>). Các số nguyên tiếp theo là mã phòng sinh viên quẹt thẻ, kết thúc khi gặp số <code>0</code> (sentinel — không biết trước số lượt quẹt):</p>
<ul>
<li>Cấp phát bảng tần suất <code>freq</code> bằng <code>(int *)calloc((size_t)(k + 1), sizeof(int))</code> để <code>freq[1..k]</code> được chuẩn C đảm bảo bằng <code>0</code>. Kiểm tra <code>NULL</code>.</li>
<li>Cấp phát mảng động <code>log</code> với sức chứa ban đầu <code>cap = 2</code> bằng <code>malloc</code>. Kiểm tra <code>NULL</code> (nếu thất bại nhớ <code>free(freq)</code> trước khi thoát!).</li>
<li>Với mỗi mã <code>room != 0</code>: nếu <code>room &lt; 1 || room &gt; k</code> thì tăng <code>ignored</code> rồi bỏ qua. Ngược lại, nếu <code>len == cap</code>, nhân đôi sức chứa <code>newCap = cap * 2</code> và gọi <code>int *tmp = (int *)realloc(log, (size_t)newCap * sizeof(int));</code>. Chỉ khi <code>tmp != NULL</code> mới gán <code>log = tmp; cap = newCap; resizeCount++;</code> (nếu <code>tmp == NULL</code> thì giải phóng cả <code>log</code> lẫn <code>freq</code> rồi <code>return 1</code>). Ghi <code>log[len++] = room;</code> và tăng <code>freq[room]++;</code>.</li>
<li>In kết quả đúng định dạng từng dòng:
<ul>
<li>Dòng 1 (tổng hợp): <code>Events: &lt;len&gt; | Ignored: &lt;ignored&gt; | Resizes: &lt;resizeCount&gt; | FinalCap: &lt;cap&gt;</code> — trong đó <code>Events</code> (<code>len</code>) là số lượt quẹt <strong>hợp lệ</strong> (<code>1 &lt;= room &lt;= k</code>, <em>không tính</em> các mã bị bỏ qua và không tính sentinel <code>0</code>); <code>Ignored</code> (<code>ignored</code>) là số mã ngoài phạm vi (<code>room &lt; 1 || room &gt; k</code>, không tính sentinel <code>0</code>); <code>Resizes</code> (<code>resizeCount</code>) là số lần <code>realloc</code> nhân đôi sức chứa <code>log</code> (bằng <code>0</code> nếu số lượt hợp lệ không vượt quá sức chứa ban đầu <code>cap = 2</code>); còn <code>FinalCap</code> (<code>cap</code>) là sức chứa cuối cùng của <code>log</code> (khởi đầu <code>2</code>, mỗi lần nới tăng gấp đôi <code>2 → 4 → 8 → …</code>).</li>
<li>Dòng 2 (nhật ký quẹt): <code>Log: &lt;log[0]&gt; &lt;log[1]&gt; …</code> cách nhau đúng một dấu cách và không thừa dấu cách cuối dòng. Khi <code>len == 0</code> (bao gồm cả trường hợp đầu vào <strong>chỉ có sentinel <code>0</code></strong>, hoặc chỉ toàn mã không hợp lệ rồi kết thúc bằng <code>0</code>), in <code>Log: EMPTY</code> (với <code>Events: 0</code>, <code>Resizes: 0</code>, <code>FinalCap: 2</code>).</li>
<li>Các dòng tiếp theo: <code>Room 1: &lt;freq[1]&gt;</code> tới <code>Room k: &lt;freq[k]&gt;</code>.</li>
</ul>
Cuối cùng giải phóng cả <code>log</code> và <code>freq</code> rồi gán <code>NULL</code>.</li>
</ul>
<p><strong>Dữ liệu vào mẫu (<code>tests/q3-1.in</code>):</strong></p>
<pre><code class="language-text">3
1 2 1 5 3 1 2 0</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">Events: 6 | Ignored: 1 | Resizes: 2 | FinalCap: 8
Log: 1 2 1 3 1 2
Room 1: 3
Room 2: 2
Room 3: 1</div>
<p><strong>Lệnh tự chấm:</strong></p>
<pre><code class="language-bash">bash cham.sh q3</code></pre>
<p><strong>Đạt khi:</strong> <code>q3.c</code> dùng <code>calloc</code> cho <code>freq</code>, nới rộng <code>log</code> an toàn qua biến tạm <code>tmp</code> của <code>realloc</code>, giải phóng đủ cả 2 khối Heap trên mọi nhánh thoát, và đạt <code>3/3</code> test cả bản thường lẫn <code>SANITIZE=1</code>.</p>

<h4>Nhiệm vụ 4 — Lọc &amp; đảo tại chỗ bằng hai con trỏ (<code>q4.c</code>) + thí nghiệm đo thật 4 vùng RAM (<code>ptr_probe.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Phần mềm C thực chiến hạn chế cấp mảng phụ thừa bằng cách xử lý <strong>tại chỗ (in-place)</strong> với kỹ thuật hai con trỏ rồi thu gọn vùng nhớ bằng <code>realloc</code>. Đồng thời, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-0a-slides-con-tro-co-ban">Slide 6.0a (slide 4–6, 8, 14–19)</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-0b-slides-con-tro-cap-phat-dong">6.0b (slide 30)</a> đòi hỏi bạn tận mắt quan sát 4 phân đoạn RAM, kích thước con trỏ, bước nhảy <code>p+1</code>, sự khác biệt giữa <code>(*p)++</code> và <code>*p++</code>, và cách lưu byte little-endian.</p>
<p><strong>Phần 4A — Hoàn thiện <code>q4.c</code> (chấm bằng máy):</strong> Chương trình đọc <code>n</code> (<code>1 &lt;= n &lt;= 500</code>) và <code>n</code> mã thiết bị vào mảng động đã cấp sẵn. Bạn viết 2 hàm dùng kỹ thuật hai con trỏ:</p>
<ul>
<li><code>void filterPositive(int *arr, int *pLen)</code> — dùng hai con trỏ <code>readPtr</code> và <code>writePtr</code> chạy từ <code>arr</code> tới <code>arr + *pLen</code>; phần tử nào <code>&gt; 0</code> thì chép sang <code>*writePtr</code> và tăng <code>writePtr</code>; cuối hàm cập nhật <code>*pLen = (int)(writePtr - arr);</code>.</li>
<li><code>void reverseInPlace(int *arr, int len)</code> — nếu <code>len &lt;= 1</code> thì <code>return</code> ngay (chặn lỗi hành vi không xác định UB khi tính <code>arr - 1</code> lúc <code>len == 0</code>!). Ngược lại đặt <code>left = arr</code>, <code>right = arr + len - 1</code>, lặp <code>while (left &lt; right)</code> hoán đổi <code>*left</code> với <code>*right</code> rồi <code>left++; right--;</code>.</li>
</ul>
<p>Trong <code>main()</code>: sau khi lọc, nếu <code>len &gt; 0</code> thì thu gọn khối nhớ về đúng <code>len</code> phần tử bằng <code>realloc</code> qua biến tạm <code>tmp</code>, rồi gọi <code>reverseInPlace(arr, len)</code>. In <code>Kept: &lt;len&gt;/&lt;n&gt;</code> và <code>Reversed: …</code> (hoặc <code>Reversed: EMPTY</code>).</p>
<p><strong>Dữ liệu vào mẫu (<code>tests/q4-1.in</code>) và output mong đợi:</strong></p>
<pre><code class="language-text">6
101 -5 204 0 309 412</code></pre>
<div class="out">Kept: 4/6
Reversed: 412 309 204 101</div>
<p><strong>Phần 4B — Biên dịch và chạy thí nghiệm <code>ptr_probe.c</code>:</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o ptr_probe ptr_probe.c &amp;&amp; ./ptr_probe</code></pre>
<p><strong>Output đo thật trên máy soạn (macOS arm64, Apple clang 21.0.0 — địa chỉ hex ở mục <code>[1]</code> trên máy bạn sẽ khác theo từng lần chạy do cơ chế ASLR, và <code>sizeof(T*)</code> sẽ là <code>4</code> thay vì <code>8</code> nếu bạn dùng MinGW 32-bit):</strong></p>
<div class="out">[1] 4 memory segments (addresses differ on every run/machine)
  Code  (&amp;main)       = 0x1045804b0
  Data  (&amp;g_maxNodes) = 0x1045808d8
  Stack (&amp;localA)     = 0x16b87dc68
  Stack (&amp;localB)     = 0x16b87dc64
  Stack (&amp;h1 var)     = 0x16b87dc58
  Heap  (h1 block)    = 0x104c493c0
  Heap  (h2 block)    = 0x104c493d0
  Heap  (h3 block)    = 0x104c493e0

[2] sizeof(pointer) vs sizeof(*pointer)
  sizeof(char*)=8 sizeof(int*)=8 sizeof(double*)=8
  sizeof(*pc)=1   sizeof(*pi)=4  sizeof(*pd)=8

[3] Pointer arithmetic step (p + 1 minus p in bytes)
  char* step=1 | int* step=4 | double* step=8

[4] (*p)++ vs *p++ on box={10, 50}
  (*p)++ -&gt; v1=10, box[0]=11 (value changed)
  *p++   -&gt; v2=11, now *p=50, p - box=1 (pointer moved)

[5] Byte view via (unsigned char *) on val=515
  before: val=515, byte0=3, byte1=2
  after *bp = 0: val=512</div>
<p>Đọc kỹ 5 phát hiện từ màn hình chạy thật: (1) Trong bản chạy mẫu này, <code>Code</code> và <code>Data</code> nằm gần nhau, các biến <code>Stack</code> có địa chỉ giảm dần (<code>…c68 → …c64 → …c58</code>), còn ba khối <code>Heap</code> tăng dần cách nhau 16 byte (<code>…3c0 → …3d0 → …3e0</code>) — <strong>lưu ý đây chỉ là hành vi của bộ cấp phát trên máy soạn (chuẩn C và bộ cấp phát MinGW trên Windows không đảm bảo chiều tăng/giảm hay khoảng cách 16 byte; máy bạn có thể khác)</strong>; điều cốt lõi cần nhận ra là <code>Code</code>, <code>Data</code>, <code>Stack</code> và <code>Heap</code> nằm ở các vùng địa chỉ khác nhau, đồng thời biến con trỏ <code>&amp;h1</code> nằm trên <strong>Stack</strong> còn khối nhớ <code>h1</code> nó trỏ tới nằm trên <strong>Heap</strong>; (2) mọi con trỏ đều cùng kích thước (<code>8</code> byte trên máy 64-bit) nhưng <code>sizeof(*p)</code> là <code>1, 4, 8</code> theo kiểu cơ sở; (3) <code>p + 1</code> nhảy đúng <code>1, 4, 8</code> byte; (4) <code>(*p)++</code> tăng giá trị (<code>10 → 11</code>) còn <code>*p++</code> dịch con trỏ sang <code>50</code>; (5) dùng <code>(unsigned char *)&amp;val</code> xoá đúng byte thấp nhất của <code>515 = 2*256 + 3</code> làm <code>val</code> tụt còn <code>512</code> — chứng minh lưu trữ little-endian hợp chuẩn C.</p>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q4</code> đạt <code>3/3</code> test (và <code>SANITIZE=1 bash cham.sh q4</code> xanh trên macOS/Linux), đồng thời chạy <code>./ptr_probe</code> thấy 3 kích thước con trỏ ở <code>[2]</code> bằng nhau, bước nhảy <code>1 | 4 | 8</code> ở <code>[3]</code>, kết quả <code>[4]</code> khớp <code>v1=10, box[0]=11</code> vs. <code>v2=11, now *p=50</code>, và mục <code>[5]</code> đổi <code>515 → 512</code>.</p>

<h4>Nhiệm vụ 5 — Bắt lỗi &amp; giải cứu sự cố: săn 6 lỗi con trỏ/bộ nhớ kinh điển trong <code>q5.c</code> (chẩn đoán 2 đợt)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-3-malloc">Bài 6.3</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-0b-slides-con-tro-cap-phat-dong">Slide 6.0b (slide 33)</a> nhấn mạnh một sự thật khắc nghiệt của C: <strong>trình biên dịch không thấy được phần lớn lỗi Heap</strong>. Một tệp C biên dịch 0 cảnh báo vẫn có thể tràn Heap, đọc vùng nhớ đã trả, hoán đổi hụt trong im lặng và rò rỉ RAM. Lập trình viên C chuyên nghiệp luôn chẩn đoán theo 2 đợt: siết <code>-Wall -Wextra</code> trước, rồi bật AddressSanitizer (<code>-g -fsanitize=address,undefined</code>) kết hợp bộ test và rà tay quyền sở hữu bộ nhớ.</p>
<p><strong>Đặc tả chuẩn của <code>q5.c</code>:</strong> Đọc <code>n</code> (<code>2 &lt;= n &lt;= 100</code>) và <code>n</code> chỉ số tải điện vào mảng động <code>arr</code>, hoán đổi phần tử đầu và cuối tại chỗ, tìm giá trị lớn nhất (cất vào biến động <code>peak</code>) cùng tổng <code>sum</code>, so sánh <code>sum</code> với trần mặc định <code>100</code>, in báo cáo 3 dòng rồi giải phóng sạch toàn bộ bộ nhớ động.</p>
<p><strong>Đợt 1 — Biên dịch bản khởi đầu <code>q5.c</code> với <code>-std=c11 -Wall -Wextra</code>:</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q5 q5.c</code></pre>
<p><strong>Output Đợt 1 đo thật trên Apple clang 21.0.0 (trên GCC/MinGW câu chữ khác và có thể không hiện cảnh báo giống hệt — hãy đọc soát trực tiếp mã nguồn và chạy test):</strong></p>
<div class="out">q5.c:8:13: warning: address of stack memory associated with local variable 'cap' returned [-Wreturn-stack-address]
    8 |     return &amp;cap;
      |             ^~~
q5.c:31:11: error: incompatible pointer to integer conversion assigning to 'int' from 'int *'; remove &amp; [-Wint-conversion]
   31 |     pLast = &amp;arr[n - 1];
      |           ^ ~~~~~~~~~~~
q5.c:32:21: error: incompatible integer to pointer conversion passing 'int' to parameter of type 'int *'; take the address with &amp; [-Wint-conversion]
   32 |     swapBad(pFirst, pLast);
      |                     ^~~~~
      |                     &amp;
q5.c:11:27: note: passing argument to parameter 'b' here
   11 | void swapBad(int *a, int *b) {
      |                           ^
1 warning and 2 errors generated.</div>
<p><strong>Tự chẩn đoán (Lỗi 1 &amp; Lỗi 2):</strong> Trình biên dịch báo cảnh báo gì và báo lỗi gì, ở dòng nào trong <code>q5.c</code>, và <em>vì sao</em>? Khoan vội làm theo gợi ý máy móc <code>remove &amp;</code> của trình biên dịch — hãy tự kiểm tra xem gợi ý đó có đúng bản chất lỗi không. Tự ghi nguyên nhân gốc của Lỗi 1 &amp; Lỗi 2 và viết cách sửa sao cho <code>q5.c</code> biên dịch <strong>0 lỗi, 0 cảnh báo</strong> rồi mới sang Đợt 2A.</p>
<p><strong>Đợt 2A — Sau khi sửa Lỗi 1 &amp; Lỗi 2, <code>q5.c</code> biên dịch 0 lỗi 0 cảnh báo! Bật AddressSanitizer chạy thử <code>tests/q5-1.in</code>:</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -g -fsanitize=address,undefined -o q5 q5.c
./q5 &lt; tests/q5-1.in</code></pre>
<p><strong>Output Đợt 2A chạy thật trên máy soạn (đã cắt gọn bảng shadow bytes cuối bằng <code>…</code>):</strong></p>
<p><em>Lưu ý về số dòng:</em> Trong log ASan Đợt 2A/2B bên dưới (<code>q5.c:20/23</code> và <code>q5.c:51/53</code>), số dòng đã dịch so với tệp khởi đầu <code>q5.c</code> (nơi <code>malloc</code> ở dòng 23 và <code>free</code> ở dòng 47) sau khi sửa Lỗi 1–2. Số dòng trên máy bạn cũng sẽ lệch vài dòng tuỳ cách sửa — hãy tìm đúng vị trí theo tên hàm trong stack trace (<code>main q5.c:&lt;dòng&gt;</code>) và lời gọi hàm ngay phía trên nó.</p>
<div class="out">=================================================================
==50876==ERROR: AddressSanitizer: heap-buffer-overflow on address 0x602000000974 at pc 0x000102a91fe0 bp 0x00016dd55800 sp 0x00016dd54f80
WRITE of size 4 at 0x602000000974 thread T0
    #0 0x000102a91fdc in scanf_common(void*, int, bool, char const*, char*)+0x7cc (libclang_rt.asan_osx_dynamic.dylib:arm64e+0x1dfdc)
    #1 0x000102a92490 in scanf+0x68 (libclang_rt.asan_osx_dynamic.dylib:arm64e+0x1e490)
    #2 0x0001020a8bd8 in main q5.c:23
    #3 0x00018c83cd78 in start+0x19f8 (dyld:arm64e+0x31d78)

0x602000000974 is located 0 bytes after 4-byte region [0x602000000970,0x602000000974)
allocated by thread T0 here:
    #0 0x000102ab5274 in malloc+0x78 (libclang_rt.asan_osx_dynamic.dylib:arm64e+0x41274)
    #1 0x0001020a8ad8 in main q5.c:20
    #2 0x00018c83cd78 in start+0x19f8 (dyld:arm64e+0x31d78)

SUMMARY: AddressSanitizer: heap-buffer-overflow q5.c:23 in main
…</div>
<p><strong>Tự chẩn đoán (Lỗi 3):</strong> ASan báo lỗi gì, stack trace chỉ ra hai vị trí nào trong <code>main</code> (nơi <code>malloc</code> cấp phát và nơi <code>scanf</code> thực hiện phép ghi <code>WRITE</code>), và <em>vì sao</em> vùng nhớ cấp phát lại chỉ có <code>4</code> byte khi <code>n = 4</code>? Tự viết cách sửa Lỗi 3 rồi biên dịch và chạy lại.</p>
<p><strong>Đợt 2B — Biên dịch lại với ASan và chạy tiếp <code>tests/q5-1.in</code>:</strong></p>
<div class="out">=================================================================
==50893==ERROR: AddressSanitizer: heap-use-after-free on address 0x602000000970 at pc 0x000100231574 bp 0x00016fbcd850 sp 0x00016fbcd848
READ of size 4 at 0x602000000970 thread T0
    #0 0x000100231570 in main q5.c:53
    #1 0x00018c83cd78 in start+0x19f8 (dyld:arm64e+0x31d78)

0x602000000970 is located 0 bytes inside of 16-byte region [0x602000000970,0x602000000980)
freed by thread T0 here:
    #0 0x000100b95368 in free+0x7c (libclang_rt.asan_osx_dynamic.dylib:arm64e+0x41368)
    #1 0x0001002314e4 in main q5.c:51
    #2 0x00018c83cd78 in start+0x19f8 (dyld:arm64e+0x31d78)

previously allocated by thread T0 here:
    #0 0x000100b95274 in malloc+0x78 (libclang_rt.asan_osx_dynamic.dylib:arm64e+0x41274)
    #1 0x000100230adc in main q5.c:20
    #2 0x00018c83cd78 in start+0x19f8 (dyld:arm64e+0x31d78)

SUMMARY: AddressSanitizer: heap-use-after-free q5.c:53 in main
…</div>
<p><strong>Tự chẩn đoán (Lỗi 4):</strong> ASan báo loại lỗi nào? Lần theo đúng 3 mốc thời gian trong stack trace (<code>previously allocated</code> → <code>freed</code> → phép đọc <code>READ</code> lỗi tại <code>main q5.c:&lt;dòng&gt;</code>): vì sao lỗi này xảy ra và bạn cần sắp xếp lại vòng đời khối nhớ ra sao để sửa Lỗi 4?</p>
<p><strong>Đợt 2C — Lúc này ASan đã xanh hoàn toàn, chạy máy chấm <code>cham.sh q5</code>:</strong></p>
<pre><code class="language-bash">SANITIZE=1 bash cham.sh q5</code></pre>
<div class="out">=== q5 (q5.c) ===
  [SAI]  q5-1
         --- .q5-1.ans.tmp	2026-12-07 03:47:32
         +++ .q5-1.out.tmp	2026-12-07 03:47:32
         @@ -1,3 +1,3 @@
         -After swap: first=40 last=10
         +After swap: first=10 last=40
          Max: 40 | Sum: 105
          Status: OVER_CAP
  [SAI]  q5-2
         --- .q5-2.ans.tmp	2026-12-07 03:47:32
         +++ .q5-2.out.tmp	2026-12-07 03:47:32
         @@ -1,3 +1,3 @@
         -After swap: first=10 last=15
         +After swap: first=15 last=10
          Max: 20 | Sum: 45
          Status: OK
  [DAT]  q5-3
----------------------------------------
KET QUA: 1/3 test DAT</div>
<p><strong>Tự chẩn đoán (Lỗi 5 &amp; Lỗi 6):</strong> Trước hết, nhìn diff ở trên: có một chi tiết cực hiểm là test <code>q5-3</code> (đầu vào <code>50 50</code>) <strong>vô tình ĐẠT</strong> trong khi <code>q5-1</code> và <code>q5-2</code> sai ở dòng 1. Vì sao <code>q5-3</code> che giấu <strong>Lỗi 5</strong>, hàm phụ trong <code>q5.c</code> sai ở điểm nào và cách sửa ra sao? Tiếp theo, nhớ rằng ASan trên macOS arm64 (và các bộ công cụ không có LeakSanitizer) không báo rò rỉ bộ nhớ, còn test nhỏ không bao giờ làm <code>malloc</code> trả <code>NULL</code>: hãy rà tay từng lời gọi <code>malloc</code> trong <code>q5.c</code> để tìm và sửa nốt <strong>Lỗi 6</strong> (thiếu kiểm tra an toàn và thiếu thu hồi bộ nhớ). Nếu tự làm mà bị kẹt, hãy mở <strong>Gợi ý 2</strong> (nguyên nhân gốc) và <strong>Gợi ý 3</strong> (cách sửa cụ thể) bên dưới.</p>
<p><strong>Output đúng của <code>q5.c</code> sau khi cứu cả 6 lỗi trên <code>tests/q5-1.in</code>:</strong></p>
<pre><code class="language-text">4
10 30 25 40</code></pre>
<div class="out">After swap: first=40 last=10
Max: 40 | Sum: 105
Status: OVER_CAP</div>
<p><strong>Đạt khi:</strong> Sửa sạch cả 6 lỗi, <code>q5.c</code> biên dịch 0 cảnh báo, và <code>bash cham.sh</code> (cùng <code>SANITIZE=1 bash cham.sh</code> trên macOS/Linux) in <code>KET QUA: 15/15 test DAT</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<table>
<thead><tr><th>Triệu chứng</th><th>Nguyên nhân gốc</th><th>Cách sửa</th></tr></thead>
<tbody>
<tr><td>Lỗi <code>incompatible pointer to integer conversion</code> ở biến thứ hai</td><td>Khai báo <code>int *p, q;</code> — trong C dấu <code>*</code> bám theo tên biến nên <code>q</code> là <code>int</code> thường, không phải con trỏ.</td><td>Mỗi con trỏ khai một dòng riêng (<code>int *p = NULL;</code> / <code>int *q = NULL;</code>) hoặc lặp dấu <code>*</code> trước từng tên (<code>int *p, *q;</code>).</td></tr>
<tr><td><code>scanf</code> sập chương trình hoặc làm hỏng con trỏ khi đọc vào vùng Heap</td><td>Gõ quen tay <code>scanf("%lf", &amp;p)</code> khi <code>p</code> đã là con trỏ <code>double *</code> từ <code>malloc</code> — <code>&amp;p</code> ghi đè lên chính biến con trỏ trên Stack!</td><td>Truyền thẳng <code>p</code> (<code>scanf("%lf", p)</code> hoặc <code>scanf("%lf", p + i)</code>). Chỉ dùng <code>&amp;</code> với biến thường hoặc phần tử đã lấy chỉ số (<code>&amp;arr[i]</code>).</td></tr>
<tr><td>ASan nổ <code>heap-buffer-overflow</code> ngay sau 4 byte</td><td>Gọi <code>malloc(n)</code> mà quên nhân <code>sizeof(int)</code> — <code>malloc</code> nhận số <em>byte</em>, không phải số phần tử.</td><td>Luôn viết <code>malloc((size_t)n * sizeof(Kiểu))</code> và kiểm <code>if (p == NULL)</code> ngay dòng sau.</td></tr>
<tr><td>Hàm biên dịch 0 cảnh báo nhưng biến gốc ở <code>main</code> không đổi</td><td>Hoán đổi con trỏ cục bộ (<code>a = b;</code>) thay vì giá trị nơi trỏ tới (<code>*a = *b;</code>), hoặc quên <code>&amp;</code> lúc gọi hàm.</td><td>Trong hàm truyền địa chỉ, mọi thao tác đọc/ghi dữ liệu gốc đều phải đi qua dấu <code>*</code>.</td></tr>
<tr><td>Sập trong <code>free()</code> hoặc ASan báo <code>double-free</code> / <code>heap-use-after-free</code></td><td>Gọi <code>free</code> hai lần, gọi <code>free</code> trên con trỏ đã dịch bằng <code>p++</code>, gọi <code>free(&amp;biến_cục_bộ)</code>, hoặc đọc dữ liệu sau khi đã <code>free</code>.</td><td>Giữ nguyên con trỏ gốc trả về từ <code>malloc</code>, chỉ <code>free(p)</code> một lần sau khi dùng xong hoàn toàn, rồi gán ngay <code>p = NULL;</code> (<code>free(NULL)</code> là an toàn).</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gán đè trực tiếp <code>log = (int *)realloc(log, newSize);</code>.</strong> Khi hệ thống hết bộ nhớ, <code>realloc</code> trả về <code>NULL</code> nhưng <em>không</em> giải phóng khối cũ. Gán đè thẳng lên <code>log</code> làm bạn mất con trỏ duy nhất dẫn tới khối cũ → rò rỉ bộ nhớ vĩnh viễn kèm sập NULL ở dòng tiếp theo. Luôn nhận kết quả vào biến tạm (<code>int *tmp = (int *)realloc(log, ...);</code>), kiểm tra <code>if (tmp == NULL)</code> để <code>free(log)</code> an toàn, rồi mới gán <code>log = tmp;</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhầm <code>(*p)++</code> với <code>*p++</code> và xem nhẹ lỗ hổng bộ nhớ.</strong> Vì hậu tố <code>++</code> ưu tiên cao hơn toán tử <code>*</code>, nên <code>*p++</code> lấy <code>*p</code> rồi <em>dịch con trỏ sang ô kế tiếp</em>, còn <code>(*p)++</code> mới tăng <em>giá trị nằm tại <code>p</code></em>. Ở góc nhìn bảo mật và vận hành thực tế: <code>heap-buffer-overflow</code>, <code>heap-use-after-free</code> và <code>double-free</code> là ba nhóm lỗ hổng kinh điển để kẻ xấu chiếm quyền thực thi mã (RCE) trên trình duyệt, nhân hệ điều hành và firmware IoT. Còn rò rỉ bộ nhớ tuy "vô hình" trong bài tập chạy 1 giây trên lớp nhưng trên máy chủ chạy liên tục nhiều ngày sẽ ngốn cạn RAM tới khi hệ điều hành giết thẳng tiến trình (OOM <code>Exited (137)</code> — đúng kiểu sự cố hết RAM trên VPS 6 GB của <code>cuongthai.com</code>).</p></div>

<h3>💡 Gợi ý</h3>
<details><summary>Gợi ý 1 — Hướng nghĩ &amp; vẽ bản đồ bộ nhớ ra giấy trước khi gõ</summary>
<p>Trước khi gõ mã, kẻ nhanh bảng hai cột trên giấy: bên trái là <strong>Địa chỉ</strong>, bên phải là <strong>Giá trị</strong>.</p>
<ul>
<li><strong>Cho <code>q1.c</code>:</strong> Vẽ 3 ô <code>a</code>, <code>b</code>, <code>c</code> trong khung của <code>main</code>, vẽ mũi tên từ <code>pa</code>, <code>pb</code>, <code>pc</code> chĩa xuống. Với <code>applyBonus(&amp;pMax, delta)</code>, vẽ chuỗi hai bước: <code>ppMax → pMax → c</code>. Một dấu <code>*</code> tới <code>pMax</code>; hai dấu <code>**</code> tới tận <code>c</code>.</li>
<li><strong>Cho <code>q2.c</code> và <code>q4.c</code>:</strong> Nhớ <code>arr[i]</code> chỉ là cách viết gọn của <code>*(arr + i)</code>, còn <code>&amp;arr[i]</code> chính là <code>arr + i</code>. Hiệu hai con trỏ cùng khối (<code>pMin - start</code>) tự chia cho <code>sizeof(*start)</code> để ra đúng chỉ số phần tử.</li>
<li><strong>Cho <code>q3.c</code>:</strong> Chạy tay trên <code>q3-1.in</code> (6 lượt hợp lệ): khởi đầu <code>cap=2</code> → lượt 1, 2 vừa khít → lượt 3 kích hoạt nới lần 1 (<code>cap=4</code>) → lượt 4 vừa khít → lượt 5 kích hoạt nới lần 2 (<code>cap=8</code>) → lượt 6 vừa khít → <code>Resizes: 2 | FinalCap: 8</code>.</li>
</ul>
</details>

<details><summary>Gợi ý 2 — Khung logic &amp; thứ tự cấp phát/thu hồi an toàn</summary>
<p>Đối chiếu những điểm dễ vấp sau với bài nháp của bạn:</p>
<ul>
<li><strong><code>sort3Asc</code> (<code>q1.c</code>):</strong> Chỉ cần 3 phép so sánh: nếu <code>*pa &gt; *pb</code> gọi <code>swapInt(pa, pb)</code>; nếu <code>*pb &gt; *pc</code> gọi <code>swapInt(pb, pc)</code>; nếu <code>*pa &gt; *pb</code> gọi <code>swapInt(pa, pb)</code>. Chú ý bên trong <code>sort3Asc</code>, <code>pa</code> đã là <code>int *</code> nên truyền thẳng <code>pa, pb</code> — KHÔNG truyền <code>&amp;pa</code>!</li>
<li><strong><code>countAbove</code> (<code>q2.c</code>):</strong> Đặt <code>const double *p = start; const double *end = start + n;</code> rồi lặp <code>while (p &lt; end) { if (*p++ &gt; threshold) cnt++; }</code>.</li>
<li><strong>Dọn dẹp khi cấp phát lỗi ở <code>q3.c</code>:</strong> Nếu <code>malloc</code> cho <code>log</code> trả <code>NULL</code>, nhớ <code>free(freq)</code> trước khi <code>return 1</code>. Nếu <code>realloc</code> trả <code>NULL</code>, giải phóng cả <code>log</code> lẫn <code>freq</code> trước khi <code>return 1</code>.</li>
<li><strong>Chẩn đoán <code>q5.c</code> — nguyên nhân gốc của cả 6 lỗi:</strong>
<ul>
<li><em>Lỗi 1 (Đợt 1, dòng 29 bản khởi đầu):</em> <code>int *pFirst, pLast;</code> khai báo <code>pLast</code> là <code>int</code> thường chứ không phải <code>int *</code> (đừng làm theo gợi ý máy móc <code>remove &amp;</code> của trình biên dịch — chỗ sai nằm ở dòng khai báo).</li>
<li><em>Lỗi 2 (Đợt 1, dòng 8 bản khởi đầu):</em> <code>getDefaultCap()</code> trả về <code>&amp;cap</code> là địa chỉ biến cục bộ trên Stack sẽ bị huỷ ngay khi hàm kết thúc (dangling Stack pointer).</li>
<li><em>Lỗi 3 (Đợt 2A, <code>heap-buffer-overflow</code>):</em> <code>malloc((size_t)n)</code> chỉ xin <code>n</code> byte (4 byte khi <code>n = 4</code> — chỉ đủ 1 số <code>int</code>), nên khi <code>scanf</code> ghi phần tử thứ 2 vào <code>arr + 1</code> lập tức tràn khỏi khối Heap.</li>
<li><em>Lỗi 4 (Đợt 2B, <code>heap-use-after-free</code>):</em> <code>free(arr)</code> gọi <em>trước</em> câu lệnh <code>printf</code> đọc <code>arr[0]</code> và <code>arr[n - 1]</code>.</li>
<li><em>Lỗi 5 (Đợt 2C, lệch diff):</em> hàm <code>swapBad</code> chỉ tráo hai bản sao địa chỉ cục bộ (<code>a = b;</code>) mà quên giải tham chiếu <code>*a</code> và <code>*b</code>; test <code>q5-3</code> (<code>50 50</code>) chỉ vô tình qua vì hai đầu bằng nhau.</li>
<li><em>Lỗi 6 (Rà tay quyền sở hữu):</em> thiếu kiểm tra <code>== NULL</code> cho cả <code>arr</code> lẫn <code>peak</code>, và quên <code>free(peak); peak = NULL;</code> (rò rỉ 4 byte mà ASan trên macOS arm64 không báo).</li>
</ul>
</li>
</ul>
</details>

<details><summary>Gợi ý 3 — Hai đoạn khung gần lời giải cho phần khó nhất</summary>
<p><strong>Nhân đôi vùng nhớ an toàn bằng <code>realloc</code> trong <code>q3.c</code>:</strong></p>
<pre><code class="language-c">if (len == cap) {
    int newCap = cap * 2;
    int *tmp = (int *)realloc(log, (size_t)newCap * sizeof(int));
    if (tmp == NULL) {
        printf("ALLOC_FAILED&#92;n");
        free(log);  log  = NULL;
        free(freq); freq = NULL;
        return 1;
    }
    log = tmp;
    cap = newCap;
    resizeCount++;
}</code></pre>
<p><strong>Lọc mã dương tại chỗ bằng hai con trỏ trong <code>q4.c</code>:</strong></p>
<pre><code class="language-c">int *readPtr = arr;
int *writePtr = arr;
int *end = arr + *pLen;
while (readPtr &lt; end) {
    if (*readPtr &gt; 0) {
        *writePtr = *readPtr;
        writePtr++;
    }
    readPtr++;
}
*pLen = (int)(writePtr - arr);</code></pre>
<p><strong>Cách sửa cụ thể từng lỗi trong <code>q5.c</code> (6 lỗi):</strong></p>
<ul>
<li><strong>Lỗi 1:</strong> Đổi <code>int *pFirst, pLast;</code> thành <code>int *pFirst = &amp;arr[0];</code> và <code>int *pLast = &amp;arr[n - 1];</code> (mỗi con trỏ một dòng, hoặc <code>int *pFirst, *pLast;</code>).</li>
<li><strong>Lỗi 2:</strong> Đổi <code>int *getDefaultCap(void)</code> thành <code>void getDefaultCap(int *outCap) { *outCap = 100; }</code> rồi gọi <code>getDefaultCap(&amp;limit);</code> trong <code>main</code>.</li>
<li><strong>Lỗi 3:</strong> Đổi <code>malloc((size_t)n)</code> thành <code>(int *)malloc((size_t)n * sizeof(int))</code>.</li>
<li><strong>Lỗi 4:</strong> Dời <code>free(arr); arr = NULL;</code> xuống sau toàn bộ 3 dòng <code>printf</code>.</li>
<li><strong>Lỗi 5:</strong> Thay <code>swapBad</code> bằng <code>void swapInt(int *a, int *b) { int tmp = *a; *a = *b; *b = tmp; }</code>.</li>
<li><strong>Lỗi 6:</strong> Kiểm tra ngay <code>if (arr == NULL)</code> và <code>if (peak == NULL)</code> (nhớ <code>free(arr)</code> nếu cấp phát <code>peak</code> thất bại), đồng thời thêm <code>free(peak); peak = NULL;</code> sau khi in xong.</li>
</ul>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 (<code>q1.c</code>): <code>swapInt</code>, <code>sort3Asc</code>, <code>applyBonus(int **)</code>, <code>splitPackets</code></td><td>1.5</td><td><code>bash cham.sh q1</code> đạt <code>3/3</code>, 0 cảnh báo, không dùng mảng/biến toàn cục, có dùng <code>**ppMax</code>.</td></tr>
<tr><td>Nhiệm vụ 2 (<code>q2.c</code>): <code>malloc</code> + kiểm <code>NULL</code> + số học con trỏ thuần (cấm <code>[]</code>) + <code>free</code></td><td>2</td><td><code>bash cham.sh q2</code> đạt <code>3/3</code> (gồm cả <code>INVALID_COUNT</code>), mã nguồn (bỏ chú thích) không dùng toán tử chỉ số <code>[]</code>, chạy ASan sạch.</td></tr>
<tr><td>Nhiệm vụ 3 (<code>q3.c</code>): bảng đếm <code>calloc</code> + <code>realloc</code> qua biến tạm + giải phóng đủ 2 khối</td><td>2</td><td><code>bash cham.sh q3</code> đạt <code>3/3</code>, dùng <code>tmp = realloc(...)</code>, <code>free</code> cả <code>log</code> và <code>freq</code> trên mọi nhánh thoát.</td></tr>
<tr><td>Nhiệm vụ 4 (<code>q4.c</code> + <code>ptr_probe.c</code>): lọc/đảo hai con trỏ + thu gọn <code>realloc</code> + 5 quan sát đo RAM</td><td>2</td><td><code>bash cham.sh q4</code> đạt <code>3/3</code> (xử lý <code>len == 0</code> không UB) và chạy <code>./ptr_probe</code> đủ 5 mục rõ ràng.</td></tr>
<tr><td>Nhiệm vụ 5 (<code>q5.c</code>): sửa sạch 6 lỗi con trỏ/bộ nhớ + 0 cảnh báo + ASan sạch</td><td>2.5</td><td><code>bash cham.sh</code> và <code>SANITIZE=1 bash cham.sh</code> đều ra <code>KET QUA: 15/15 test DAT</code>, 0 cảnh báo, mọi khối cấp phát đều được <code>free</code> và gán <code>NULL</code>.</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Đủ lực chinh phục phần Con trỏ &amp; Bộ nhớ động (CLO5) của đề PE 85 phút.</td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p><strong><code>q1.c</code> — Truyền địa chỉ &amp; con trỏ hai cấp:</strong></p>
<pre><code class="language-c">#include &lt;stdio.h&gt;

void swapInt(int *px, int *py);
void sort3Asc(int *pa, int *pb, int *pc);
void applyBonus(int **ppMax, int delta);
void splitPackets(int total, int step, int *fullPacks, int *leftover);

int main(void) {
    int a, b, c, step, delta;
    int packs = 0, rem = 0;
    int *pMax = NULL;

    if (scanf("%d %d %d %d %d", &amp;a, &amp;b, &amp;c, &amp;step, &amp;delta) != 5 || step &lt;= 0) {
        return 0;
    }

    sort3Asc(&amp;a, &amp;b, &amp;c);
    printf("Sorted: %d %d %d&#92;n", a, b, c);

    pMax = &amp;c;
    applyBonus(&amp;pMax, delta);
    printf("After bonus: %d&#92;n", c);

    int total = a + b + c;
    splitPackets(total, step, &amp;packs, &amp;rem);
    printf("Total: %d | Packs: %d | Leftover: %d&#92;n", total, packs, rem);

    return 0;
}

void swapInt(int *px, int *py) {
    int tmp = *px;
    *px = *py;
    *py = tmp;
}

void sort3Asc(int *pa, int *pb, int *pc) {
    if (*pa &gt; *pb) {
        swapInt(pa, pb);
    }
    if (*pb &gt; *pc) {
        swapInt(pb, pc);
    }
    if (*pa &gt; *pb) {
        swapInt(pa, pb);
    }
}

void applyBonus(int **ppMax, int delta) {
    **ppMax += delta;
}

void splitPackets(int total, int step, int *fullPacks, int *leftover) {
    *fullPacks = total / step;
    *leftover = total % step;
}</code></pre>

<p><strong><code>q2.c</code> — Cấp phát động <code>malloc</code> &amp; số học con trỏ thuần:</strong></p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

void analyzeSamples(const double *start, int n, int *minIdx, int *maxIdx, double *avg);
int countAbove(const double *start, int n, double threshold);

int main(void) {
    int n;
    double threshold;

    if (scanf("%d %lf", &amp;n, &amp;threshold) != 2) {
        return 0;
    }
    if (n &lt;= 0) {
        printf("INVALID_COUNT&#92;n");
        return 0;
    }

    double *samples = (double *)malloc((size_t)n * sizeof(double));
    if (samples == NULL) {
        printf("ALLOC_FAILED&#92;n");
        return 1;
    }

    for (double *p = samples; p &lt; samples + n; p++) {
        if (scanf("%lf", p) != 1) {
            free(samples);
            samples = NULL;
            return 0;
        }
    }

    int minIdx = 0;
    int maxIdx = 0;
    double avg = 0.0;
    analyzeSamples(samples, n, &amp;minIdx, &amp;maxIdx, &amp;avg);
    int cnt = countAbove(samples, n, threshold);

    printf("Min: %.2f at index %d&#92;n", *(samples + minIdx), minIdx);
    printf("Max: %.2f at index %d&#92;n", *(samples + maxIdx), maxIdx);
    printf("Avg: %.2f | Above threshold: %d&#92;n", avg, cnt);

    free(samples);
    samples = NULL;
    return 0;
}

void analyzeSamples(const double *start, int n, int *minIdx, int *maxIdx, double *avg) {
    const double *end = start + n;
    const double *pMin = start;
    const double *pMax = start;
    double sum = 0.0;

    for (const double *p = start; p &lt; end; p++) {
        if (*p &lt; *pMin) {
            pMin = p;
        }
        if (*p &gt; *pMax) {
            pMax = p;
        }
        sum += *p;
    }

    *minIdx = (int)(pMin - start);
    *maxIdx = (int)(pMax - start);
    *avg = sum / n;
}

int countAbove(const double *start, int n, double threshold) {
    const double *p = start;
    const double *end = start + n;
    int cnt = 0;

    while (p &lt; end) {
        if (*p++ &gt; threshold) {
            cnt++;
        }
    }
    return cnt;
}</code></pre>

<p><strong><code>q3.c</code> — Bảng tần suất <code>calloc</code> &amp; nới rộng an toàn bằng <code>realloc</code>:</strong></p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

int main(void) {
    int k;
    if (scanf("%d", &amp;k) != 1 || k &lt; 1 || k &gt; 50) {
        return 0;
    }

    int *freq = (int *)calloc((size_t)(k + 1), sizeof(int));
    if (freq == NULL) {
        printf("ALLOC_FAILED&#92;n");
        return 1;
    }

    int cap = 2;
    int len = 0;
    int ignored = 0;
    int resizeCount = 0;
    int *log = (int *)malloc((size_t)cap * sizeof(int));
    if (log == NULL) {
        printf("ALLOC_FAILED&#92;n");
        free(freq);
        freq = NULL;
        return 1;
    }

    int room;
    while (scanf("%d", &amp;room) == 1 &amp;&amp; room != 0) {
        if (room &lt; 1 || room &gt; k) {
            ignored++;
            continue;
        }

        if (len == cap) {
            int newCap = cap * 2;
            int *tmp = (int *)realloc(log, (size_t)newCap * sizeof(int));
            if (tmp == NULL) {
                printf("ALLOC_FAILED&#92;n");
                free(log);
                log = NULL;
                free(freq);
                freq = NULL;
                return 1;
            }
            log = tmp;
            cap = newCap;
            resizeCount++;
        }

        log[len++] = room;
        freq[room]++;
    }

    printf("Events: %d | Ignored: %d | Resizes: %d | FinalCap: %d&#92;n",
           len, ignored, resizeCount, cap);

    if (len == 0) {
        printf("Log: EMPTY&#92;n");
    } else {
        printf("Log:");
        for (int i = 0; i &lt; len; i++) {
            printf(" %d", log[i]);
        }
        printf("&#92;n");
    }

    for (int i = 1; i &lt;= k; i++) {
        printf("Room %d: %d&#92;n", i, freq[i]);
    }

    free(log);
    log = NULL;
    free(freq);
    freq = NULL;
    return 0;
}</code></pre>

<p><strong><code>q4.c</code> — Lọc hai con trỏ, thu gọn <code>realloc</code> &amp; đảo ngược tại chỗ:</strong></p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

void filterPositive(int *arr, int *pLen);
void reverseInPlace(int *arr, int len);

int main(void) {
    int n, i;
    if (scanf("%d", &amp;n) != 1 || n &lt; 1 || n &gt; 500) {
        return 0;
    }

    int *arr = (int *)malloc((size_t)n * sizeof(int));
    if (arr == NULL) {
        printf("ALLOC_FAILED&#92;n");
        return 1;
    }

    for (i = 0; i &lt; n; i++) {
        if (scanf("%d", arr + i) != 1) {
            free(arr);
            arr = NULL;
            return 0;
        }
    }

    int len = n;
    filterPositive(arr, &amp;len);

    if (len &gt; 0) {
        int *tmp = (int *)realloc(arr, (size_t)len * sizeof(int));
        if (tmp != NULL) {
            arr = tmp;
        }
        reverseInPlace(arr, len);
    }

    printf("Kept: %d/%d&#92;n", len, n);
    if (len == 0) {
        printf("Reversed: EMPTY&#92;n");
    } else {
        printf("Reversed:");
        for (i = 0; i &lt; len; i++) {
            printf(" %d", *(arr + i));
        }
        printf("&#92;n");
    }

    free(arr);
    arr = NULL;
    return 0;
}

void filterPositive(int *arr, int *pLen) {
    int *readPtr = arr;
    int *writePtr = arr;
    int *end = arr + *pLen;

    while (readPtr &lt; end) {
        if (*readPtr &gt; 0) {
            *writePtr = *readPtr;
            writePtr++;
        }
        readPtr++;
    }
    *pLen = (int)(writePtr - arr);
}

void reverseInPlace(int *arr, int len) {
    if (len &lt;= 1) {
        return;
    }
    int *left = arr;
    int *right = arr + len - 1;

    while (left &lt; right) {
        int tmp = *left;
        *left = *right;
        *right = tmp;
        left++;
        right--;
    }
}</code></pre>

<p><strong><code>q5.c</code> — Đã sửa sạch toàn bộ 6 lỗi kinh điển Chương 6:</strong></p>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

/* Phien ban da sua sach ca 6 loi kinh dien Chuong 6 */

void getDefaultCap(int *outCap) {
    *outCap = 100;
}

void swapInt(int *a, int *b) {
    int tmp = *a;
    *a = *b;
    *b = tmp;
}

int main(void) {
    int n, i;
    if (scanf("%d", &amp;n) != 1 || n &lt; 2 || n &gt; 100) {
        return 0;
    }

    int *arr = (int *)malloc((size_t)n * sizeof(int));
    if (arr == NULL) {
        printf("ALLOC_FAILED&#92;n");
        return 1;
    }

    for (i = 0; i &lt; n; i++) {
        if (scanf("%d", arr + i) != 1) {
            free(arr);
            arr = NULL;
            return 0;
        }
    }

    int *pFirst = &amp;arr[0];
    int *pLast = &amp;arr[n - 1];
    swapInt(pFirst, pLast);

    int *peak = (int *)malloc(sizeof(int));
    if (peak == NULL) {
        printf("ALLOC_FAILED&#92;n");
        free(arr);
        arr = NULL;
        return 1;
    }

    *peak = arr[0];
    int sum = 0;
    for (i = 0; i &lt; n; i++) {
        if (arr[i] &gt; *peak) {
            *peak = arr[i];
        }
        sum += arr[i];
    }

    int limit = 0;
    getDefaultCap(&amp;limit);

    printf("After swap: first=%d last=%d&#92;n", arr[0], arr[n - 1]);
    printf("Max: %d | Sum: %d&#92;n", *peak, sum);
    printf("Status: %s&#92;n", (sum &gt; limit) ? "OVER_CAP" : "OK");

    free(peak);
    peak = NULL;
    free(arr);
    arr = NULL;
    return 0;
}</code></pre>

<p><strong>Output máy chấm thật (bản chuẩn C11 + <code>-Wall -Wextra</code>):</strong></p>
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
----------------------------------------
KET QUA: 15/15 test DAT</div>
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
----------------------------------------
KET QUA: 15/15 test DAT</div>
<p><strong>Giải thích vì sao từng quyết định thiết kế lại quan trọng:</strong></p>
<ul>
<li><strong>Gắn <code>const double *start</code> trong <code>q2.c</code>:</strong> Khai báo <code>const</code> cho con trỏ chỉ đọc giúp trình biên dịch chặn ngay nếu bạn lỡ tay ghi đè dữ liệu mẫu đo bên trong hàm thống kê.</li>
<li><strong>Ép kiểu <code>(int)(pMin - start)</code> và <code>(int)sizeof(...)</code> khi in <code>%d</code>:</strong> Hiệu hai con trỏ có kiểu <code>ptrdiff_t</code> còn <code>sizeof</code> trả về <code>size_t</code>; trên MinGW đời cũ ở Windows định dạng <code>%zu</code>/<code>%td</code> có thể in sai, nên ép kiểu về <code>int</code> (với kích thước mảng nhỏ trong bài) giúp mã chạy đúng trên mọi máy.</li>
<li><strong>Chặn <code>if (len &lt;= 1) return;</code> trong <code>reverseInPlace</code>:</strong> Nếu <code>len == 0</code> mà vẫn tính <code>arr + len - 1</code> thì con trỏ trỏ ra <em>trước</em> đầu vùng nhớ — đó là hành vi không xác định (UB) trong chuẩn C dù chưa hề đọc <code>*right</code>. Chặn <code>len &lt;= 1</code> triệt tiêu hoàn toàn UB này.</li>
<li><strong>Luôn đi cặp <code>free(p); p = NULL;</code>:</strong> Lệnh <code>free(p)</code> chỉ trả vùng Heap về hệ thống chứ không xoá địa chỉ cũ trong biến <code>p</code>. Gán <code>p = NULL</code> biến lần <code>free</code> nhầm thứ hai thành thao tác vô hại (chuẩn C đảm bảo <code>free(NULL)</code> không làm gì) và khiến lỗi đọc nhầm sập rõ ngay lập tức thay vì phá hỏng dữ liệu âm thầm.</li>
</ul>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
<li><strong>Tách thao tác thêm phần tử ở <code>q3.c</code> ra hàm riêng dùng <code>int **</code>:</strong> Viết hàm <code>int appendEvent(int **pLog, int *pLen, int *pCap, int *pResizes, int room)</code> trả về <code>1</code> nếu thành công và <code>0</code> nếu hết bộ nhớ. Tự giải thích vì sao <code>pLog</code> <em>bắt buộc</em> phải là con trỏ hai cấp <code>int **</code> (vì khi <code>realloc</code> dời khối sang địa chỉ mới, hàm phải cập nhật lại biến con trỏ của <code>main</code>!). <strong>Đạt khi:</strong> <code>SANITIZE=1 bash cham.sh q3</code> vẫn đạt <code>3/3</code> test và 0 cảnh báo.</li>
<li><strong>Bắt tận mắt khoảnh khắc <code>realloc</code> DỜI địa chỉ khối nhớ:</strong> Viết một tệp thử <code>realloc_watch.c</code> khởi tạo <code>cap = 2</code> số <code>int</code>, lặp nhân đôi sức chứa tới <code>65536</code>, mỗi lần in địa chỉ cũ và mới bằng <code>%p</code> kèm chữ <code>MOVED</code> hễ <code>tmp != buf</code> — đồng thời kiểm tra giá trị <code>buf[0]</code> vẫn nguyên vẹn sau mọi lần dời. <strong>Đạt khi:</strong> Quan sát thấy ít nhất một dòng <code>MOVED</code> mà <code>buf[0]</code> không đổi và chạy ASan không lỗi.</li>
<li><strong>Thử nghiệm có kiểm soát lỗi <code>double-free</code> vs. <code>free(NULL)</code>:</strong> Tạo tệp nháp <code>uaf_drill.c</code> (ngoài <code>q1..q5</code>), cấp phát một số <code>int</code>, gọi <code>free(p);</code> hai lần liền không có <code>p = NULL;</code> rồi chạy với <code>-g -fsanitize=address</code> để xem tận mắt báo lỗi <code>attempting double-free</code>; sau đó thêm <code>p = NULL;</code> vào giữa hai lần gọi và chạy lại để xác nhận ASan xanh hoàn toàn. <strong>Đạt khi:</strong> Thấy rõ cả hai trạng thái: nổ lỗi khi thiếu <code>p = NULL;</code> và chạy sạch khi đã thêm.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p><strong>Lab này ứng với việc gì khi đi làm:</strong> Nếu làm lập trình nhúng/IoT (<a href="/courses/nhung-iot-chuyen-sau">Nhúng &amp; IoT chuyên sâu</a>), hệ thống/hệ điều hành (<a href="/courses/operating-systems-for-developers">Operating Systems for Developers</a>) hay thư viện C/C++ hiệu năng cao, con trỏ và quản lý Heap là công việc hằng ngày. Ngay cả khi đi theo nhánh chính Node.js / TypeScript / Java backend, hiểu gốc Stack vs. Heap giúp bạn nắm bản chất vì sao truyền object là chép địa chỉ tham chiếu, vì sao cần bộ thu gom rác (GC), và vì sao giữ tham chiếu thừa gây rò rỉ RAM khiến container chết OOM <code>Exited (137)</code> trên VPS 6 GB như sự cố thật từng gặp ở <code>cuongthai.com</code>. Sang môn cấu trúc dữ liệu và giải thuật (<a href="/courses/dsa-interview">Luyện phỏng vấn DSA</a>), danh sách liên kết, cây và đồ thị đều dựng từ con trỏ.</p>
<p><strong>3 câu phỏng vấn fresher / OJT cực hay gặp:</strong></p>
<ol>
<li><strong>Hỏi: Stack và Heap khác nhau gì? Vì sao hàm C không được <code>return &amp;local;</code>?</strong><br>
<em>Trả lời mẫu:</em> Biến cục bộ nằm trên khung Stack của hàm, tự động bị thu hồi ngay khi hàm <code>return</code> — trả về <code>&amp;local</code> tạo ra con trỏ treo (dangling pointer), vùng nhớ đó sớm bị lời gọi hàm kế tiếp ghi đè. Ngược lại, khối nhớ cấp trên Heap bằng <code>malloc</code>/<code>calloc</code> sống độc lập với vòng đời hàm cho tới khi ta tự gọi <code>free</code>.</li>
<li><strong>Hỏi: <code>malloc</code>, <code>calloc</code>, <code>realloc</code> khác nhau chỗ nào? Vì sao viết <code>p = realloc(p, newSize)</code> lại nguy hiểm?</strong><br>
<em>Trả lời mẫu:</em> <code>malloc(bytes)</code> xin theo số byte và không khởi tạo (chứa rác); <code>calloc(count, size)</code> xin theo số phần tử và xoá sạch mọi byte về 0; <code>realloc(ptr, newBytes)</code> đổi kích thước khối cũ và có thể dời sang địa chỉ mới kèm chép dữ liệu cũ. Nếu gán trực tiếp vào <code>p</code> mà <code>realloc</code> thất bại trả về <code>NULL</code>, khối cũ không được giải phóng còn con trỏ gốc đã bị ghi đè → rò rỉ bộ nhớ chắc chắn; vì vậy luôn nhận vào biến tạm <code>tmp</code> kiểm <code>NULL</code> trước.</li>
<li><strong>Hỏi: Vì sao <code>-Wall -Wextra</code> không bắt hết rò rỉ bộ nhớ hay tràn Heap, và dự án thực tế săn lỗi này bằng gì?</strong><br>
<em>Trả lời mẫu:</em> Vì kích thước và vòng đời cấp phát động chỉ quyết định lúc chạy (runtime), không nhìn thấy hết lúc biên dịch. Các đội C/C++ chuyên nghiệp chạy bộ test kèm AddressSanitizer/UBSan (<code>-fsanitize=address,undefined</code>) và Valgrind trên CI (<a href="/courses/debug-co-phuong-phap">Debug có phương pháp</a>) để bắt ngay tràn mảng Heap, use-after-free, double-free và rò rỉ bộ nhớ trước khi gộp mã.</li>
</ol>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Pointer (con trỏ)</span><span class="v">Biến đặc biệt mà giá trị lưu bên trong là địa chỉ ô nhớ của biến khác hoặc khối nhớ trên Heap.</span></div>
<div class="kv"><span class="k">Address-of &amp; / Dereference * (lấy địa chỉ / giải tham chiếu)</span><span class="v"><code>&amp;x</code> lấy địa chỉ của biến <code>x</code>; <code>*p</code> truy cập giá trị nằm tại địa chỉ mà <code>p</code> đang giữ.</span></div>
<div class="kv"><span class="k">Pass by reference (truyền theo tham chiếu — mô phỏng)</span><span class="v">Truyền địa chỉ biến vào hàm để hàm sửa trực tiếp biến gốc của nơi gọi thông qua dấu <code>*</code>.</span></div>
<div class="kv"><span class="k">Pointer arithmetic (số học con trỏ)</span><span class="v">Cộng/trừ số nguyên <code>i</code> dịch con trỏ đi <code>i * sizeof(kiểu_cơ_sở)</code> byte chứ không phải <code>i</code> byte.</span></div>
<div class="kv"><span class="k">Stack vs. Heap (ngăn xếp vs. vùng nhớ động)</span><span class="v">Stack lưu biến cục bộ tự sinh/tự huỷ theo hàm; Heap lưu vùng nhớ xin lúc chạy và tự thu hồi bằng <code>free</code>.</span></div>
<div class="kv"><span class="k">Dangling pointer (con trỏ treo)</span><span class="v">Con trỏ vẫn giữ địa chỉ của vùng nhớ đã bị <code>free</code> hoặc biến cục bộ đã chết sau khi hàm kết thúc.</span></div>
<div class="kv"><span class="k">Memory leak (rò rỉ bộ nhớ)</span><span class="v">Vùng nhớ Heap đã xin nhưng mất đường trỏ tới hoặc quên <code>free</code>, làm RAM bị ngốn dần khi chạy lâu.</span></div>
<div class="kv"><span class="k">AddressSanitizer — ASan (công cụ phát hiện lỗi bộ nhớ)</span><span class="v">Trình kiểm tra gắn lúc biên dịch (<code>-fsanitize=address</code>) dừng chương trình ngay kèm dòng lỗi khi tràn Heap, use-after-free hoặc double-free.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><code>&amp;</code> lấy địa chỉ, <code>*</code> đi theo địa chỉ, <code>int **</code> đi qua hai nấc — luôn tự hỏi biểu thức đang nói tới <em>địa chỉ</em> (<code>p</code>) hay <em>dữ liệu tại địa chỉ</em> (<code>*p</code>).</li>
<li>Số học con trỏ tự nhân với <code>sizeof(*p)</code>; tách bạch <code>(*p)++</code> (đổi dữ liệu) với <code>*p++</code> (dịch con trỏ), và nhớ hiệu <code>p2 - p1</code> đếm số phần tử trong cùng một khối nhớ.</li>
<li>Dùng <code>malloc</code> khi cần bộ đệm thô theo kích thước lúc chạy, <code>calloc</code> khi cần khởi tạo sẵn về 0, và <code>realloc</code> qua biến tạm <code>tmp</code> khi cần nới rộng/thu gọn.</li>
<li>Giữ kỷ luật vàng với Heap: luôn kiểm <code>== NULL</code> sau cấp phát, mỗi lần cấp phát đi với đúng một lần <code>free(p)</code> và gán ngay <code>p = NULL;</code> — kiểm chứng bằng <code>-Wall -Wextra</code> kết hợp ASan.</li>
<li>Bước tiếp theo: làm <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-quiz">Quiz chương 6</a> để chốt lý thuyết, luyện thêm trên <a href="/code-lab/c?ref=%2Fcourses%2Fprogramming-fundamentals%2Flearn&amp;reflabel=PRF192%20%E2%80%94%20C%C6%A1%20s%E1%BB%9F%20l%E1%BA%ADp%20tr%C3%ACnh">Code Lab C của PRF192</a>, đọc sâu hơn ở <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-n2-1-stack-heap">Bài N2.1 — Stack vs. Heap</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-n3-1-con-tro-nang-cao">Bài N3.1 — Con trỏ nâng cao</a>, rồi chuẩn bị áp dụng ngay vào <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-8-1-mang-1-chieu">Chương 8 — Mảng</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-1-chuoi">Chương 9 — Chuỗi</a>.</li>
</ul>

<a class="link-card" href="https://en.cppreference.com/w/c/memory" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">cppreference — Quản lý bộ nhớ động trong C</span><span class="lc-sub">Tài liệu chuẩn về nguyên mẫu, hành vi biên (size 0, NULL) và quy tắc tránh UB của malloc, calloc, realloc, free.</span></span>
</a>
<a class="link-card" href="https://clang.llvm.org/docs/AddressSanitizer.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Clang — AddressSanitizer (ASan)</span><span class="lc-sub">Hướng dẫn chính thức về -fsanitize=address: cách ASan bắt tràn bộ đệm Heap, use-after-free và double-free trong C.</span></span>
</a>
<a class="link-card" href="https://gcc.gnu.org/onlinedocs/gcc/Warning-Options.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Sổ tay GCC — Các cờ cảnh báo (-Wall, -Wextra)</span><span class="lc-sub">Tra cứu các cờ cảnh báo giúp phát hiện lệch kiểu con trỏ và lỗi trả địa chỉ biến cục bộ ngay lúc biên dịch.</span></span>
</a>
<a class="link-card" href="https://en.cppreference.com/w/c" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">cppreference — Tài liệu chuẩn ngôn ngữ C (C11)</span><span class="lc-sub">Tài liệu tra cứu đầy đủ về khai báo con trỏ, thứ tự ưu tiên toán tử và thư viện chuẩn C11.</span></span>
</a>
</div>
`,
};
