/**
 * PRF192 — 🧪 Lab 9 — C Strings, string.h, Safe Input & String Arrays for LabFlow / 🧪 Lab 9 — Chuỗi C, string.h, Nhập an toàn & Mảng chuỗi cho LabFlow
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-prf192/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (soat/prf192-lab-9.v*.md). Ghép bằng ghep-lab-academy.mjs 2026-12-06T22:49.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-prf192/chay/prf192-lab-9/. SINH LẠI bằng ghep.mjs của làn — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 9 — C Strings, string.h, Safe Input & String Arrays for LabFlow|||🧪 Lab 9 — Chuỗi C, string.h, Nhập an toàn & Mảng chuỗi cho LabFlow",
  slug: "prf192-lab-9",
  type: 'EXERCISE',
  description: "Buổi luyện thực hành kiểu đề PE chấm máy cho Chương 9 PRF192: 6 bài C luyện nhập dòng an toàn bằng getchar/fgets, chụp X-quang bộ nhớ chuỗi với str_probe.c, chuẩn hoá tên (lTrim/rTrim/trim/nameStr) và đếm từ/số nguyên, tách log bằng strtok (bảo toàn gốc) & replaceAll an toàn, sắp xếp/tìm kiếm mảng chuỗi 2D không phân biệt hoa thường, tách mã phiếu bằng scanset + ghép chuỗi động trên Heap, máy chấm cham.sh và cứu 6 lỗi chuỗi kinh điển 2 đợt.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Practical Lab · C Strings, string.h, Safe Input &amp; String Arrays (PE Drill)</span>
<h2>Build LabFlow's text &amp; log engine in C: safe line input, string.h, custom normalizers, string arrays &amp; 6-bug rescue</h2>
<p class="lead">In <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-8">Lab 8</a>, your arrays stored numbers and <code>struct</code> records. Chapter 9 tackles the one everyday data type that C does <strong>not</strong> actually have as a primitive: <strong>strings</strong> — which in C are simply <code>char</code> arrays obeying a single fragile contract, the terminating byte <code>'&#92;0'</code> (null terminator). That contract powers <strong>CLO8</strong> in the 85-minute PRF192 Practical Exam (PE). In this PE drill, you will build five auto-graded LabFlow text/log modules (<code>q1.c</code>–<code>q5.c</code>), inspect raw string bytes in RAM with <code>str_probe.c</code>, and rescue a teammate's broken log filter packed with 6 classic Chapter 9 bugs across two waves (<code>q6.c</code>).</p>

<h3>🎬 Scenario</h3>
<p>Two concrete goals drive this lab. First, the <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-final-exam-pe">PRF192 Practical Exam (PE)</a> (85 minutes, 30% coursework weight, machine-graded by exact stdout comparison) directly tests <strong>CLO8</strong>: <code>char</code> arrays and <code>'&#92;0'</code>, safe string input, <code>&lt;string.h&gt;</code> (<code>strlen</code>, <code>strcpy</code>, <code>strcmp</code>, <code>strcat</code>, <code>strstr</code>, <code>strtok</code>), custom string-processing functions, and arrays of strings. Second, the <strong>LabFlow</strong> console app (lab-room booking and equipment borrowing from your SWP391 path) must now ingest messy human text and hardware logs safely: truncated borrowing slips without overflowing the stack, inconsistently spaced student names, multi-delimiter sensor packets, case-insensitive equipment catalogs, and structured slip codes assembled into exact-sized Heap strings.</p>
<p>Read every Chapter 9 foundation lesson before starting: <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-0a-slides-chuoi-nhap-xuat">9.0a — C strings, declaration/initialization, input &amp; output (slides 1–24)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-0b-slides-string-h-mang-chuoi">9.0b — string.h, custom string functions &amp; arrays of strings (slides 25–49)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-1-chuoi">9.1 — Strings as character arrays</a>, and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-2-string-h">9.2 — The string.h library</a>. Chapter 9 also has <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-workshop4">Workshop 4 — String manipulation</a> (full-name uppercase + palindrome); this lab does <strong>not</strong> repeat Workshop 4 — complete Workshop 4 separately on <a href="/code-lab/c?ref=%2Fcourses%2Fprogramming-fundamentals%2Flearn&amp;reflabel=PRF192%20%E2%80%94%20C%C6%A1%20s%E1%BB%9F%20l%E1%BA%ADp%20tr%C3%ACnh">Code Lab C</a> for extra mileage. Saving these strings permanently to disk will come next in <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-1-file">Chapter 10 — Files</a>. Estimated duration: <strong>80–100 minutes</strong>.</p>

<div class="callout ok"><p><strong>Everyday mental models for Chapter 9's hardest ideas:</strong></p>
<ul>
<li><strong>C-string &amp; <code>'&#92;0'</code> (null terminator):</strong> Picture a <strong>row of letter tiles with a red "END" sign (<code>'&#92;0'</code>, byte value 0) placed right after the last letter</strong>. Every function in <code>&lt;string.h&gt;</code> walks tile by tile until it hits that red sign. Forget the sign — or accidentally put the digit <code>'0'</code> (ASCII 48) instead — and <code>printf("%s")</code> keeps walking straight into neighboring variables!</li>
<li><strong><code>strtok</code> mutating the original string:</strong> Think of <strong>cutting a paper receipt with scissors at every comma and colon</strong> so each field becomes its own slip. Once cut, the original receipt is destroyed — if you still need the full receipt afterward, <strong>photocopy it first</strong> (<code>strcpy(work, raw)</code>) and cut the photocopy.</li>
<li><strong><code>strncpy</code> without manual <code>'&#92;0'</code>:</strong> Like a <strong>tailor cutting exactly 4 meters of cloth and skipping the hem</strong> — the fabric unravels past the cut edge until the next zero byte happens to appear in RAM. Always stitch <code>dest[n] = '&#92;0';</code> yourself.</li>
<li><strong><code>scanf</code> scanset <code>%[...]</code>:</strong> A <strong>mesh sieve</strong> that catches only characters matching your rule (e.g., digits <code>%[0-9]</code> or uppercase <code>%[A-Z]</code>) and leaves the very first non-matching character sitting on top of the sieve (still in <code>stdin</code>) for the next read.</li>
<li><strong>2D string array <code>char list[N][M]</code>:</strong> A <strong>cabinet of <code>N</code> identical drawers, each exactly <code>M</code> bytes wide</strong>, laid flat back-to-back in RAM. <code>list[i]</code> opens drawer <code>i</code> (a whole string for <code>%s</code>); <code>list[i][j]</code> picks one letter inside it (a <code>char</code> for <code>%c</code>).</li>
</ul></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1 · q1.c + probe</span><span class="lz-t">Safe Input &amp; RAM X-Ray</span><span class="lz-d">Write <code>readLineSafe</code> via <code>getchar()</code>, custom <code>myStrlen</code>, column formatting <code>%-12.12s</code> + inspect raw bytes in <code>str_probe.c</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 2 · q2.c</span><span class="lz-t">Trim, Name &amp; Counters</span><span class="lz-d">Build overlap-safe <code>lTrimSafe</code> (<code>memmove</code>), guarded <code>rTrimSafe</code> (<code>i &gt;= 0</code>), <code>trimSafe</code>, <code>nameStrSafe</code>, <code>countWords</code> &amp; <code>countIntegers</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 3 · q3.c</span><span class="lz-t">strtok &amp; replaceAll</span><span class="lz-d">Back up log packet before <code>strtok</code>, compute <code>strstr</code> index via pointer subtraction, and build overflow-safe <code>replaceAllSafe</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 4 · q4.c</span><span class="lz-t">2D String Array Sort</span><span class="lz-d">Pass <code>char list[][41]</code> to functions, implement portable <code>compareIgnoreCase</code>, sort via 3 <code>strcpy</code> swaps, and search by keyword.</span></div>
<div class="lz-step"><span class="lz-k">Task 5 · q5.c</span><span class="lz-t">Scanset &amp; Heap Strings</span><span class="lz-d">Parse structured slip codes with <code>%4[0-9]%8[A-Z]-%10[^,],%40[^&#92;n]</code>, allocate exact <code>calloc</code> buffers, join via <code>strcat</code>, and <code>free</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 6 · q6.c</span><span class="lz-t">6-Bug Rescue (2 Waves)</span><span class="lz-d">Wave 1 fixes 3 compile errors (<code>strupr</code>, <code>=</code>, <code>char[][]</code>); Wave 2 fixes 3 silent runtime bugs (<code>fgets</code> <code>'&#92;n'</code> + <code>strcmp</code>, <code>strncpy</code>, <code>strtok</code>).</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · Byte Representation</span><span class="lz-v">ASCII bytes ending at <code>'&#92;0'</code> (0). Rule <code>n + 1</code>: an <code>n</code>-char string requires <code>n + 1</code> bytes; <code>strlen</code> stops at the first 0 while <code>sizeof</code> measures the container.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Safe Ingestion</span><span class="lz-v"><code>getchar()</code> loop (<code>int c</code>, <code>EOF</code> check, drain tail), <code>fgets</code> + strip <code>&#92;r&#92;n</code>, width-bounded <code>%Ns</code> / scanset <code>%N[...]</code>. Never use banned <code>gets()</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · string.h &amp; Heap</span><span class="lz-v">No <code>=</code>, <code>==</code>, <code>+</code> operators — use <code>strcpy</code>/<code>strncpy</code>+<code>'&#92;0'</code>, <code>strcmp</code> (check sign), <code>strcat</code>, <code>strstr</code>, <code>strtok</code> (on copy), <code>memmove</code> (for overlaps), <code>calloc</code>/<code>free</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · Text Pipelines &amp; Tables</span><span class="lz-v">Composable in-place transforms (<code>lTrim</code> → <code>rTrim</code> → <code>trim</code> → <code>nameStr</code>), transition counters, <code>replaceAll</code>, and flat <code>char list[][MAXLEN]</code> sorting/filtering.</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>By the end of this lab, you will be able to demonstrate five core Chapter 9 PE competencies:</p>
<ul>
<li>I can read lines safely of arbitrary length using a custom <code>getchar()</code> loop (<code>int c</code>, <code>EOF</code> guard, draining overflow characters) and <code>fgets</code> + <code>&#92;r&#92;n</code> stripping, format aligned columns with <code>printf("%-12.12s")</code> / <code>puts()</code>, and distinguish <code>strlen</code> vs. <code>sizeof</code> and <code>'&#92;0'</code> vs. <code>'0'</code> in RAM.</li>
<li>I can write portable, edge-case-safe string normalizers (<code>lTrimSafe</code> with <code>memmove</code>, <code>rTrimSafe</code> with <code>i &gt;= 0</code>, <code>trimSafe</code>, <code>nameStrSafe</code> using <code>tolower</code>/<code>toupper</code> with <code>(unsigned char)</code>) and one-pass transition counters (<code>countWords</code>, <code>countIntegers</code>).</li>
<li>I can tokenize multi-delimiter records with <code>strtok</code> without destroying the original string, convert <code>strstr</code> pointers to zero-based indices via pointer subtraction, and replace all occurrences across shorter/equal/longer lengths safely without infinite loops or buffer overflows.</li>
<li>I can declare, read, pass (<code>char list[][MAXLEN], int n</code>), sort (portable case-insensitive comparison + 3-<code>strcpy</code> swap), and search 2D arrays of strings without hitting the <code>scanf("%d")</code> leftover-newline trap.</li>
<li>I can parse structured codes using <code>sscanf</code> scansets (<code>%[0-9]</code>, <code>%[A-Z]</code>, <code>%[^,]</code>), allocate exact-fit dynamic strings on the Heap (<code>calloc</code> + <code>strcat</code> + <code>free</code>), and diagnose 6 classic Chapter 9 compile-time and runtime bugs.</li>
</ul>

<div class="callout ok"><p><strong>Done when (whole lab):</strong></p><ul>
<li>All six tasks <code>q1.c</code>–<code>q6.c</code> and <code>str_probe.c</code> compile cleanly under <code>-std=c11 -Wall -Wextra</code> with <strong>0 errors and 0 warnings</strong>.</li>
<li>Running <code>bash cham.sh</code> inside <code>khoi-dau/</code> outputs <code>KET QUA: 20/20 test DAT</code> (optional extra check on macOS/Linux/WSL: <code>SANITIZE=1 bash cham.sh</code> also passes <code>20/20</code> with zero AddressSanitizer/UBSan errors; Windows Dev-C++ users are not penalized for skipping <code>SANITIZE=1</code>).</li>
<li>After completing <code>TODO 1B-1</code>, <code>TODO 1B-2a</code>, and <code>TODO 1B-2b</code> in <code>str_probe.c</code>, running <code>./str_probe</code> prints <code>YES</code> on all four platform-independent checks: <code>NULL_BYTE_PROVED = YES</code>, <code>HEAP_STRING_OK = YES</code>, <code>STRTOK_MUTATION_PROVED = YES</code>, and <code>FLAT_ARRAY_PROVED = YES</code>.</li>
<li>Zero non-portable or banned shortcuts: no <code>gets</code>, no <code>strupr</code>/<code>strlwr</code>, no <code>strcasecmp</code>, no <code>fflush(stdin)</code>, no <code>conio.h</code>, no <code>system("pause")</code>, no <code>%zu</code>/<code>%lld</code>.</li>
</ul></div>

<h3>🧰 Setup</h3>
<p>You need a C11 compiler (Dev-C++ / MinGW-w64 or VS Code + MinGW-w64 on Windows, Apple clang via <code>gcc</code>/<code>clang</code> on macOS, or GCC on Linux). If not installed yet, follow <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-0-5-cai-dat-moi-truong">Lesson 0.5 — Installing Dev-C++ / VS Code</a>.</p>
<p class="note-ct"><strong>Authoring environment &amp; cross-platform notes:</strong> Every command, compiler diagnostic, and expected output in this lab was compiled and run for real on the authoring machine (<strong>macOS arm64, Apple clang 21.0.0</strong>, where <code>gcc</code> invokes clang). Keep three platform facts in mind: (1) On Windows Dev-C++/MinGW, non-standard extensions like <code>strupr</code> may happen to exist in old headers and compiler wording differs from clang — never rely on non-standard extensions or compiler warnings alone; always compile with <code>-std=c11 -Wall -Wextra</code>, run <code>cham.sh</code>, and trace your code; (2) In <code>str_probe.c</code>, pointer sizes (<code>sizeof(dyn)</code> and <code>sizeof(ptrs[0])</code>) are <code>8</code> bytes on 64-bit machines (or <code>4</code> bytes on 32-bit MinGW), so "Done when" checks only the four platform-independent <code>= YES</code> flags; (3) When running with input redirection (<code>&lt; tests/q1-1.in</code>), stdin text is <em>not</em> echoed on screen; when typing interactively in a terminal, you will also see the characters you type.</p>
<div class="callout ok"><p><strong>What is <code>SANITIZE=1</code> (AddressSanitizer &amp; UBSan)?</strong> When you run <code>SANITIZE=1 bash cham.sh</code>, the grader turns on <strong>AddressSanitizer (ASan)</strong> and <strong>UndefinedBehaviorSanitizer (UBSan)</strong> (flags <code>-fsanitize=address,undefined</code>) — runtime detectors that immediately catch array out-of-bounds reads/writes (such as <code>s[-1]</code>), overlapping-copy undefined behavior, and unfreed Heap memory leaks. This is an <strong>optional extra check</strong> for macOS, Linux, and Windows WSL; if you use Dev-C++ / plain MinGW on Windows without sanitizer support, running normal <code>bash cham.sh</code> is enough and you are <strong>never penalized</strong> for skipping <code>SANITIZE=1</code>.</p></div>

<p><strong>Starter directory layout:</strong></p>
<pre><code class="language-text">khoi-dau/
├── cham.sh
├── q1.c
├── str_probe.c
├── q2.c
├── q3.c
├── q4.c
├── q5.c
├── q6.c
└── tests/
    ├── q1-1.in  q1-1.ans  q1-2.in  q1-2.ans  q1-3.in  q1-3.ans
    ├── q2-1.in  q2-1.ans  q2-2.in  q2-2.ans  q2-3.in  q2-3.ans
    ├── q3-1.in  q3-1.ans  q3-2.in  q3-2.ans  q3-3.in  q3-3.ans  q3-4.in  q3-4.ans
    ├── q4-1.in  q4-1.ans  q4-2.in  q4-2.ans  q4-3.in  q4-3.ans
    ├── q5-1.in  q5-1.ans  q5-2.in  q5-2.ans  q5-3.in  q5-3.ans
    └── q6-1.in  q6-1.ans  q6-2.in  q6-2.ans  q6-3.in  q6-3.ans  q6-4.in  q6-4.ans</code></pre>

<p><strong>Step 1 — Build the entire starter kit locally</strong> (macOS Terminal, Linux Terminal, or <strong>Git Bash</strong> on Windows). Copy and run this single command block — it creates <code>khoi-dau/</code> containing <code>cham.sh</code>, <code>q1.c</code>–<code>q6.c</code>, <code>str_probe.c</code>, and all 20 test pairs (<code>.in</code> + <code>.ans</code>):</p>
<pre><code class="language-bash">mkdir -p khoi-dau/tests &amp;&amp; cd khoi-dau
cat &gt; cham.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
# May cham nho kieu PE cho Lab chuong 9 (chay tren macOS / Linux / Git Bash Windows)
# Cach dung:
#   bash cham.sh                -&gt; cham tat ca q1..q6 (chuan C11 + -Wall -Wextra)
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

/* TODO 1: Doc 1 dong toi da maxLen ky tu bang getchar() (dung int c!).
 * - Dung khi gap '&#92;n' hoac EOF.
 * - Bo qua '&#92;r' neu tep du lieu dung CRLF.
 * - Chi luu vao s[i++] khi i &lt; maxLen; cac ky tu vuot qua tang bien dropped
 *   va van doc bo het dong de bo dem sach cho lan doc tiep theo.
 * - Luon gan s[i] = '&#92;0' o cuoi va tra ve dropped. */
int readLineSafe(char s[], int maxLen) {
    (void)maxLen;
    s[0] = '&#92;0';
    return 0;
}

/* TODO 2: Tu viet ham dem do dai chuoi (khong dung strlen, khong dem '&#92;0'). */
int myStrlen(const char *s) {
    (void)s;
    return 0;
}

int main(void) {
    char room[13];
    char item[25];
    char note[31];

    int dropRoom = readLineSafe(room, 12);
    int dropItem = readLineSafe(item, 24);
    int dropNote = readLineSafe(note, 30);

    int lenRoom = myStrlen(room);
    int lenItem = myStrlen(item);
    int lenNote = myStrlen(note);
    int totalDrop = dropRoom + dropItem + dropNote;

    /* TODO 3: In bang theo dung dinh dang (dung puts + printf "%-13s | %-12.12s | %3d | %d&#92;n").
     * Neu truong rong (len == 0), cot PREVIEW in "(empty)", con FULL_* van in []. */
    puts("=== LABFLOW SLIP ===");
    puts("FIELD         | PREVIEW      | LEN | DROPPED");
    puts("--------------+--------------+-----+--------");
    (void)lenRoom; (void)lenItem; (void)lenNote; (void)totalDrop;
    (void)dropRoom; (void)dropItem; (void)dropNote;

    return 0;
}
EOF
cat &gt; str_probe.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;
#include &lt;string.h&gt;

int main(void) {
    /* [1] NULL byte, ma ASCII, strlen vs sizeof */
    char a[15] = "Lab";
    char b[] = "Lab";
    char hidden[4] = {'A', '&#92;0', 'B', '&#92;0'};
    int i;

    puts("=== [1] NULL BYTE &amp; STRLEN VS SIZEOF ===");
    printf("char a[15]=&#92;"Lab&#92;": strlen=%d, sizeof=%d&#92;n", (int)strlen(a), (int)sizeof(a));
    printf("char b[]=&#92;"Lab&#92;"  : strlen=%d, sizeof=%d&#92;n", (int)strlen(b), (int)sizeof(b));
    printf("a ASCII bytes [0..5]:");
    for (i = 0; i &lt; 6; i++) {
        printf(" %d", (int)(unsigned char)a[i]);
    }
    printf("&#92;n");
    printf("hidden &#92;"A&#92;&#92;0B&#92;"  : strlen=%d, sizeof=%d&#92;n", (int)strlen(hidden), (int)sizeof(hidden));
    int nullOk = ((int)strlen(a) == 3 &amp;&amp; (int)sizeof(a) == 15 &amp;&amp;
                  (int)strlen(b) == 3 &amp;&amp; (int)sizeof(b) == 4 &amp;&amp;
                  (int)strlen(hidden) == 1 &amp;&amp; (int)sizeof(hidden) == 4 &amp;&amp;
                  a[0] == 76 &amp;&amp; a[3] == 0);
    printf("NULL_BYTE_PROVED = %s&#92;n&#92;n", nullOk ? "YES" : "NO");

    /* [2] Chuoi dong tren Heap: calloc + strcat + free */
    puts("=== [2] HEAP STRING (CALLOC + STRCAT + FREE) ===");
    const char *p1 = "Lab";
    const char *p2 = "-A204";
    int need = (int)strlen(p1) + (int)strlen(p2) + 1;
    /* TODO 1B-1: Cap phat dyn bang calloc((size_t)need, sizeof(char)), kiem tra != NULL,
     * kiem tra zeroInitOk = (dyn[0] == '&#92;0' &amp;&amp; dyn[need - 1] == '&#92;0'),
     * noi p1 va p2 bang strcat, in dong thong ke, dat heapOk, roi free(dyn); dyn = NULL; */
    char *dyn = NULL;
    int heapOk = 0;
    (void)need;
    printf("HEAP_STRING_OK = %s&#92;n&#92;n", (heapOk &amp;&amp; dyn == NULL) ? "YES" : "NO");

    /* [3] Duoi cu sau strcpy &amp; thiet hai tung byte cua strtok */
    puts("=== [3] STRCPY TAIL &amp; STRTOK BYTE DAMAGE ===");
    char buf[16] = "LabFlow";
    strcpy(buf, "xy");
    printf("After strcpy(buf, &#92;"xy&#92;"): buf=[%s] strlen=%d buf[2]=%d buf[3]='%c'(%d)&#92;n",
           buf, (int)strlen(buf), (int)(unsigned char)buf[2], buf[3], (int)(unsigned char)buf[3]);

    char raw[] = "LAB,A102-OK:3";
    char backup[32] = "";
    char work[32] = "";
    /* TODO 1B-2a: Sao luu raw sang backup va work bang strcpy, roi goi strtok(work, ",-:")
     * de dem tokCount, in work raw bytes [0..13] (byte 0 in '@'), va chung minh backup con nguyen. */
    (void)raw;
    int tokCount = 0;
    int strtokOk = (buf[3] == 'F' &amp;&amp; tokCount == 4 &amp;&amp;
                    strcmp(work, "LAB") == 0 &amp;&amp;
                    work[3] == '&#92;0' &amp;&amp; work[8] == '&#92;0' &amp;&amp; work[11] == '&#92;0' &amp;&amp;
                    strcmp(backup, "LAB,A102-OK:3") == 0);
    printf("STRTOK_MUTATION_PROVED = %s&#92;n&#92;n", strtokOk ? "YES" : "NO");

    /* [4] Mang chuoi 2D phang char[3][16] vs mang con tro const char *[3] */
    puts("=== [4] FLAT 2D STRING ARRAY VS POINTER ARRAY ===");
    char grid[3][16] = {"Uno", "Nano", "Mega"};
    const char *ptrs[3] = {"Uno", "Nano", "Mega"};
    /* TODO 1B-2b: Tinh rowStride = (int)(&amp;grid[1][0] - &amp;grid[0][0]) */
    int rowStride = 0;
    printf("sizeof(grid)=%d sizeof(grid[0])=%d row_stride=%d&#92;n",
           (int)sizeof(grid), (int)sizeof(grid[0]), rowStride);
    printf("sizeof(ptrs)=%d sizeof(ptrs[0])=%d (pointer size on this machine)&#92;n",
           (int)sizeof(ptrs), (int)sizeof(ptrs[0]));
    int flatOk = ((int)sizeof(grid) == 48 &amp;&amp; (int)sizeof(grid[0]) == 16 &amp;&amp;
                  rowStride == 16 &amp;&amp; strcmp(grid[2], ptrs[2]) == 0);
    printf("FLAT_ARRAY_PROVED = %s&#92;n", flatOk ? "YES" : "NO");

    return 0;
}
EOF
cat &gt; q2.c &lt;&lt;'EOF'
#include &lt;ctype.h&gt;
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

void stripNewline(char s[]) {
    int len = (int)strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

/* TODO 1: Cat dau cach o dau chuoi bang memmove (KHONG dung strcpy chong lan!). */
char *lTrimSafe(char s[]) {
    return s;
}

/* TODO 2: Cat dau cach o cuoi chuoi (phai co chot i &gt;= 0 de tranh doc s[-1]). */
char *rTrimSafe(char s[]) {
    return s;
}

/* TODO 3: Goi rTrimSafe(lTrimSafe(s)), roi dung strstr(s, "  ") + memmove nen dau cach thua. */
char *trimSafe(char s[]) {
    return s;
}

/* TODO 4: Doi chuoi sang chu thuong bang tolower((unsigned char)s[i]). */
char *toLowerStr(char s[]) {
    return s;
}

/* TODO 5: Chuan hoa ten = trimSafe + toLowerStr + viet hoa chu cai dau moi tu. */
char *nameStrSafe(char s[]) {
    return s;
}

/* TODO 6: Dem so tu (tach boi ' ') theo tieu chi vi tri bat dau tu. */
int countWords(const char *s) {
    (void)s;
    return 0;
}

/* TODO 7: Dem so dai chu so lien nhau bang isdigit((unsigned char)...). */
int countIntegers(const char *s) {
    (void)s;
    return 0;
}

int main(void) {
    char rawName[128] = "";
    char trimmed[128] = "";
    char stdName[128] = "";
    char logLine[256] = "";

    if (fgets(rawName, (int)sizeof(rawName), stdin) != NULL) {
        stripNewline(rawName);
    }
    if (fgets(logLine, (int)sizeof(logLine), stdin) != NULL) {
        stripNewline(logLine);
    }

    strcpy(trimmed, rawName);
    trimSafe(trimmed);

    strcpy(stdName, rawName);
    nameStrSafe(stdName);

    printf("RAW_NAME: [%s]&#92;n", rawName);
    printf("TRIMMED:  [%s]&#92;n", trimmed);
    printf("NAME_STD: [%s]&#92;n", stdName);
    printf("NAME_WORDS: %d&#92;n", countWords(stdName));
    printf("LOG_WORDS: %d&#92;n", countWords(logLine));
    printf("LOG_INTEGERS: %d&#92;n", countIntegers(logLine));

    return 0;
}
EOF
cat &gt; q3.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

void stripNewline(char s[]) {
    int len = (int)strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

/* TODO 2: Thay tat ca lan xuat hien khong chong lan cua subStr trong source bang repStr.
 * - Neu subStr rong -&gt; tra ve 0 ngay.
 * - Kiem tra curLen - subL + repL + 1 &gt; cap -&gt; tra ve -1 (chong tran bo dem).
 * - Dung memmove(ptr + repL, ptr + subL, strlen(ptr + subL) + 1) de dich phan duoi.
 * - Ghi repStr bang vong for (KHONG dung strcpy ke o cat mat duoi!).
 * - Tim tiep tu ptr + repL (tranh lap vo tan khi repStr chua subStr). */
int replaceAllSafe(char source[], int cap, const char subStr[], const char repStr[]) {
    (void)source;
    (void)cap;
    (void)subStr;
    (void)repStr;
    return 0;
}

int main(void) {
    char packet[128] = "";
    char work[128] = "";
    char source[256] = "";
    char subStr[64] = "";
    char repStr[64] = "";

    if (fgets(packet, (int)sizeof(packet), stdin) != NULL) stripNewline(packet);
    if (fgets(source, (int)sizeof(source), stdin) != NULL) stripNewline(source);
    if (fgets(subStr, (int)sizeof(subStr), stdin) != NULL) stripNewline(subStr);
    if (fgets(repStr, (int)sizeof(repStr), stdin) != NULL) stripNewline(repStr);

    /* TODO 1: Sao luu packet sang work bang strcpy, roi dung strtok(work, ":-,")
     * in tung token "TOK[%d]: %s&#92;n", in "TOKEN_COUNT: %d&#92;n" va "ORIGINAL: [%s]&#92;n". */
    (void)work;
    int tokCount = 0;
    printf("TOKEN_COUNT: %d&#92;n", tokCount);
    printf("ORIGINAL: [%s]&#92;n", packet);

    /* TODO 3: Tim chi so dau tien bang strstr (found - source, hoac -1 neu khong thay),
     * goi replaceAllSafe roi in FIRST_INDEX, REPLACED, RESULT. */
    int firstIdx = -1;
    int replaced = replaceAllSafe(source, (int)sizeof(source), subStr, repStr);

    printf("FIRST_INDEX: %d&#92;n", firstIdx);
    printf("REPLACED: %d&#92;n", replaced);
    printf("RESULT: [%s]&#92;n", source);

    return 0;
}
EOF
cat &gt; q4.c &lt;&lt;'EOF'
#include &lt;ctype.h&gt;
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

#define MAXN 30
#define MAXLEN 41

void clearLine(void) {
    int c;
    while ((c = getchar()) != '&#92;n' &amp;&amp; c != EOF) {
    }
}

void stripNewline(char s[]) {
    int len = (int)strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

/* TODO 1: Doc n dong vao mang 2 chieu list[][MAXLEN] bang fgets + stripNewline. */
void inputList(char list[][MAXLEN], int n) {
    for (int i = 0; i &lt; n; i++) {
        list[i][0] = '&#92;0';
    }
}

/* TODO 2: So sanh a va b khong phan biet hoa thuong bang tolower((unsigned char)...). */
int compareIgnoreCase(const char *a, const char *b) {
    (void)a;
    (void)b;
    return 0;
}

/* TODO 3: Sap xep tang dan theo compareIgnoreCase (neu hoa thi pha hoa bang strcmp &gt; 0).
 * Hoan doi 2 hang bang char temp[MAXLEN] va 3 lenh strcpy. */
void sortNames(char list[][MAXLEN], int n) {
    (void)list;
    (void)n;
}

void printList(char list[][MAXLEN], int n) {
    for (int i = 0; i &lt; n; i++) {
        printf("%2d. %-24s (len=%d)&#92;n", i + 1, list[i], (int)strlen(list[i]));
    }
}

/* TODO 4: Kiem tra text co chua kw khong phan biet hoa thuong (doi ban sao ve chu thuong + strstr). */
int containsIgnoreCase(const char *text, const char *kw) {
    (void)text;
    (void)kw;
    return 0;
}

int searchKeyword(char list[][MAXLEN], int n, const char *kw) {
    int matches = 0;
    for (int i = 0; i &lt; n; i++) {
        if (containsIgnoreCase(list[i], kw)) {
            printf("  - %s&#92;n", list[i]);
            matches++;
        }
    }
    return matches;
}

int main(void) {
    char list[MAXN][MAXLEN];
    char keyword[MAXLEN] = "";
    int n = 0;

    if (scanf("%d", &amp;n) != 1 || n &lt; 0 || n &gt; MAXN) {
        return 1;
    }
    clearLine();

    inputList(list, n);
    if (fgets(keyword, MAXLEN, stdin) != NULL) {
        stripNewline(keyword);
    }

    sortNames(list, n);

    puts("=== SORTED LIST ===");
    printList(list, n);
    printf("=== SEARCH: [%s] ===&#92;n", keyword);
    int matches = searchKeyword(list, n, keyword);
    printf("MATCHES: %d&#92;n", matches);

    return 0;
}
EOF
cat &gt; q5.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;
#include &lt;string.h&gt;

#define MAX_SLIPS 20

void clearLine(void) {
    int c;
    while ((c = getchar()) != '&#92;n' &amp;&amp; c != EOF) {
    }
}

void stripNewline(char s[]) {
    int len = (int)strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

/* TODO 1: Tinh need = strlen(dept) + strlen(room) + strlen(year) + strlen(borrower) + 8,
 * cap phat bang calloc((size_t)need, sizeof(char)), ghep thanh "[DEPT/ROOM] YEAR - BORROWER"
 * bang strcpy + strcat, ghi *outBytes = need va tra ve con tro. */
char *buildSummary(const char *year, const char *dept, const char *room,
                   const char *borrower, int *outBytes) {
    (void)year; (void)dept; (void)room; (void)borrower;
    *outBytes = 0;
    return NULL;
}

int main(void) {
    int n = 0;
    if (scanf("%d", &amp;n) != 1 || n &lt; 0 || n &gt; MAX_SLIPS) {
        return 1;
    }
    clearLine();

    char validRooms[MAX_SLIPS][16];
    int validCount = 0;
    int invalidCount = 0;

    for (int i = 0; i &lt; n; i++) {
        char line[128] = "";
        if (fgets(line, (int)sizeof(line), stdin) != NULL) {
            stripNewline(line);
        }

        /* TODO 2: Dung sscanf voi scanset "%4[0-9]%8[A-Z]-%10[^,],%40[^&#92;n]" tach 4 truong.
         * Kiem tra parsed == 4 &amp;&amp; strlen(year) == 4 va cac truong khong rong.
         * Hop le -&gt; goi buildSummary, in "SLIP %d: %s (bytes=%d)&#92;n", free(summary), luu room.
         * Khong hop le -&gt; in "SLIP %d: INVALID&#92;n" va tang invalidCount. */
        (void)validRooms;
        printf("SLIP %d: INVALID&#92;n", i + 1);
        invalidCount++;
    }

    printf("VALID: %d | INVALID: %d&#92;n", validCount, invalidCount);

    /* TODO 3: Neu validCount == 0 in "ROOMS: NONE".
     * Nguoc lai tinh tong byte can de noi tat ca validRooms cach nhau bang " | " (+1 cho '&#92;0'),
     * cap phat bang calloc, noi bang strcat, in "ROOMS: %s (bytes=%d)&#92;n" roi free(). */
    puts("ROOMS: NONE");

    return 0;
}
EOF
cat &gt; q6.c &lt;&lt;'EOF'
#include &lt;ctype.h&gt;
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

#define MAX_LOGS 20
#define TAG_LEN 20

void clearLine(void) {
    int c;
    while ((c = getchar()) != '&#92;n' &amp;&amp; c != EOF) {
    }
}

/* Chuyen chuoi sang chu hoa */
void toUpperStr(char s[]) {
    strupr(s);
}

/* In danh sach tag tren mot dong */
void printTags(char tags[][], int n) {
    printf("TAGS:");
    for (int i = 0; i &lt; n; i++) {
        printf(" %s", tags[i]);
    }
    printf("&#92;n");
}

int main(void) {
    char targetTag[TAG_LEN] = "";
    char tags[MAX_LOGS][TAG_LEN];
    int n = 0;
    int matchCount = 0;

    fgets(targetTag, (int)sizeof(targetTag), stdin);
    toUpperStr(targetTag);

    if (scanf("%d", &amp;n) != 1 || n &lt; 0 || n &gt; MAX_LOGS) {
        return 1;
    }
    clearLine();

    for (int i = 0; i &lt; n; i++) {
        char raw[128] = "";
        char work[128] = "";

        fgets(raw, (int)sizeof(raw), stdin);

        work = raw;

        char *tokTag = strtok(raw, "|");
        char *tokRoom = strtok(NULL, "|");
        if (tokTag == NULL) tokTag = "";
        if (tokRoom == NULL) tokRoom = "";

        char tag[TAG_LEN];
        strncpy(tag, tokTag, TAG_LEN - 1);
        tag[TAG_LEN - 1] = '&#92;0';
        toUpperStr(tag);

        /* Lay 4 ky tu dau cua ma phong lam khu vuc */
        char prefix[10];
        memset(prefix, '#', 9);
        prefix[9] = '&#92;0';
        strncpy(prefix, tokRoom, 4);

        strcpy(tags[i], tag);

        if (strcmp(tag, targetTag)) {
            matchCount++;
        }

        printf("[%d] TAG=%s PREFIX=%s RAW=%s&#92;n", i + 1, tag, prefix, raw);
    }

    printTags(tags, n);
    printf("MATCH_COUNT: %d&#92;n", matchCount);

    return 0;
}
EOF
cat &gt; tests/q1-1.in &lt;&lt;'EOF'
A204-Lab
Oscilloscope 100MHz
Check probe before class
EOF
cat &gt; tests/q1-1.ans &lt;&lt;'EOF'
=== LABFLOW SLIP ===
FIELD         | PREVIEW      | LEN | DROPPED
--------------+--------------+-----+--------
ROOM          | A204-Lab     |   8 | 0
ITEM          | Oscilloscope |  19 | 0
NOTE          | Check probe  |  24 | 0
FULL_ROOM: [A204-Lab]
FULL_ITEM: [Oscilloscope 100MHz]
FULL_NOTE: [Check probe before class]
STATUS: OK
EOF
cat &gt; tests/q1-2.in &lt;&lt;'EOF'
B101
ESP32 DevKit

EOF
cat &gt; tests/q1-2.ans &lt;&lt;'EOF'
=== LABFLOW SLIP ===
FIELD         | PREVIEW      | LEN | DROPPED
--------------+--------------+-----+--------
ROOM          | B101         |   4 | 0
ITEM          | ESP32 DevKit |  12 | 0
NOTE          | (empty)      |   0 | 0
FULL_ROOM: [B101]
FULL_ITEM: [ESP32 DevKit]
FULL_NOTE: []
STATUS: OK
EOF
cat &gt; tests/q1-3.in &lt;&lt;'EOF'
ROOM-ALPHA-2026-EXTENDED
Digital Logic Analyzer 16-Channel Pro Max
Need extra jumper wires and USB-C power adapter urgently
EOF
cat &gt; tests/q1-3.ans &lt;&lt;'EOF'
=== LABFLOW SLIP ===
FIELD         | PREVIEW      | LEN | DROPPED
--------------+--------------+-----+--------
ROOM          | ROOM-ALPHA-2 |  12 | 12
ITEM          | Digital Logi |  24 | 17
NOTE          | Need extra j |  30 | 26
FULL_ROOM: [ROOM-ALPHA-2]
FULL_ITEM: [Digital Logic Analyzer 1]
FULL_NOTE: [Need extra jumper wires and US]
STATUS: TRUNCATED (total=55)
EOF
cat &gt; tests/q2-1.in &lt;&lt;'EOF'
   nGuYeN   vAn    aNh   
Room102 temp=28 hum=65 err03
EOF
cat &gt; tests/q2-1.ans &lt;&lt;'EOF'
RAW_NAME: [   nGuYeN   vAn    aNh   ]
TRIMMED:  [nGuYeN vAn aNh]
NAME_STD: [Nguyen Van Anh]
NAME_WORDS: 3
LOG_WORDS: 4
LOG_INTEGERS: 4
EOF
cat &gt; tests/q2-2.in &lt;&lt;'EOF'
       
LabFlow status ok no fault
EOF
cat &gt; tests/q2-2.ans &lt;&lt;'EOF'
RAW_NAME: [       ]
TRIMMED:  []
NAME_STD: []
NAME_WORDS: 0
LOG_WORDS: 5
LOG_INTEGERS: 0
EOF
cat &gt; tests/q2-3.in &lt;&lt;'EOF'
fptu
2026
EOF
cat &gt; tests/q2-3.ans &lt;&lt;'EOF'
RAW_NAME: [fptu]
TRIMMED:  [fptu]
NAME_STD: [Fptu]
NAME_WORDS: 1
LOG_WORDS: 1
LOG_INTEGERS: 1
EOF
cat &gt; tests/q3-1.in &lt;&lt;'EOF'
EQ01:A204-OK,cam bien nhiet
check sensor A and sensor B with sensor C
sensor
dev
EOF
cat &gt; tests/q3-1.ans &lt;&lt;'EOF'
TOK[1]: EQ01
TOK[2]: A204
TOK[3]: OK
TOK[4]: cam bien nhiet
TOKEN_COUNT: 4
ORIGINAL: [EQ01:A204-OK,cam bien nhiet]
FIRST_INDEX: 6
REPLACED: 3
RESULT: [check dev A and dev B with dev C]
EOF
cat &gt; tests/q3-2.in &lt;&lt;'EOF'
EQ02::B101--WARN,pin yeu
status ok then ok
ok
ok_ok
EOF
cat &gt; tests/q3-2.ans &lt;&lt;'EOF'
TOK[1]: EQ02
TOK[2]: B101
TOK[3]: WARN
TOK[4]: pin yeu
TOKEN_COUNT: 4
ORIGINAL: [EQ02::B101--WARN,pin yeu]
FIRST_INDEX: 7
REPLACED: 2
RESULT: [status ok_ok then ok_ok]
EOF
cat &gt; tests/q3-3.in &lt;&lt;'EOF'
:--,
LabFlow device ready
error
FIXED
EOF
cat &gt; tests/q3-3.ans &lt;&lt;'EOF'
TOKEN_COUNT: 0
ORIGINAL: [:--,]
FIRST_INDEX: -1
REPLACED: 0
RESULT: [LabFlow device ready]
EOF
cat &gt; tests/q3-4.in &lt;&lt;'EOF'
EQ04:C100-OVF,bo dem day
x x x x x
x
0123456789_0123456789_0123456789_0123456789_0123456789_01234
EOF
cat &gt; tests/q3-4.ans &lt;&lt;'EOF'
TOK[1]: EQ04
TOK[2]: C100
TOK[3]: OVF
TOK[4]: bo dem day
TOKEN_COUNT: 4
ORIGINAL: [EQ04:C100-OVF,bo dem day]
FIRST_INDEX: 0
REPLACED: -1
RESULT: [0123456789_0123456789_0123456789_0123456789_0123456789_01234 0123456789_0123456789_0123456789_0123456789_0123456789_01234 0123456789_0123456789_0123456789_0123456789_0123456789_01234 0123456789_0123456789_0123456789_0123456789_0123456789_01234 x]
EOF
cat &gt; tests/q4-1.in &lt;&lt;'EOF'
5
oscilloscope
Arduino Uno
Breadboard
arduino nano
HDMI Cable
arduino
EOF
cat &gt; tests/q4-1.ans &lt;&lt;'EOF'
=== SORTED LIST ===
 1. arduino nano             (len=12)
 2. Arduino Uno              (len=11)
 3. Breadboard               (len=10)
 4. HDMI Cable               (len=10)
 5. oscilloscope             (len=12)
=== SEARCH: [arduino] ===
  - arduino nano
  - Arduino Uno
MATCHES: 2
EOF
cat &gt; tests/q4-2.in &lt;&lt;'EOF'
6
Hong
lab a
Nghia
Hoang
Lab A
Nam
esp32
EOF
cat &gt; tests/q4-2.ans &lt;&lt;'EOF'
=== SORTED LIST ===
 1. Hoang                    (len=5)
 2. Hong                     (len=4)
 3. Lab A                    (len=5)
 4. lab a                    (len=5)
 5. Nam                      (len=3)
 6. Nghia                    (len=5)
=== SEARCH: [esp32] ===
MATCHES: 0
EOF
cat &gt; tests/q4-3.in &lt;&lt;'EOF'
1
Multimeter Pro
PRO
EOF
cat &gt; tests/q4-3.ans &lt;&lt;'EOF'
=== SORTED LIST ===
 1. Multimeter Pro           (len=14)
=== SEARCH: [PRO] ===
  - Multimeter Pro
MATCHES: 1
EOF
cat &gt; tests/q5-1.in &lt;&lt;'EOF'
3
2026SE-A204,Nguyen Van An
2025AI-B101,Tran Thi Binh
2026IOT-C305,Le Duc Minh
EOF
cat &gt; tests/q5-1.ans &lt;&lt;'EOF'
SLIP 1: [SE/A204] 2026 - Nguyen Van An (bytes=31)
SLIP 2: [AI/B101] 2025 - Tran Thi Binh (bytes=31)
SLIP 3: [IOT/C305] 2026 - Le Duc Minh (bytes=30)
VALID: 3 | INVALID: 0
ROOMS: A204 | B101 | C305 (bytes=19)
EOF
cat &gt; tests/q5-2.in &lt;&lt;'EOF'
4
2026SE-A204,Pham Minh Chau
2026se-A204,Invalid Lowercase Dept
2026AI_B202,Missing Dash
2026CS-D108,Vu Tuan Hai
EOF
cat &gt; tests/q5-2.ans &lt;&lt;'EOF'
SLIP 1: [SE/A204] 2026 - Pham Minh Chau (bytes=32)
SLIP 2: INVALID
SLIP 3: INVALID
SLIP 4: [CS/D108] 2026 - Vu Tuan Hai (bytes=29)
VALID: 2 | INVALID: 2
ROOMS: A204 | D108 (bytes=12)
EOF
cat &gt; tests/q5-3.in &lt;&lt;'EOF'
2
26SE-A204,Short Year
BADFORMAT
EOF
cat &gt; tests/q5-3.ans &lt;&lt;'EOF'
SLIP 1: INVALID
SLIP 2: INVALID
VALID: 0 | INVALID: 2
ROOMS: NONE
EOF
cat &gt; tests/q6-1.in &lt;&lt;'EOF'
warn
3
warn|A204-LAB|Temp high
info|B101-KIT|Device returned
WARN|C305-IOT|Battery low
EOF
cat &gt; tests/q6-1.ans &lt;&lt;'EOF'
[1] TAG=WARN PREFIX=A204 RAW=warn|A204-LAB|Temp high
[2] TAG=INFO PREFIX=B101 RAW=info|B101-KIT|Device returned
[3] TAG=WARN PREFIX=C305 RAW=WARN|C305-IOT|Battery low
TAGS: WARN INFO WARN
MATCH_COUNT: 2
EOF
cat &gt; tests/q6-2.in &lt;&lt;'EOF'
ERR
2
info|D200-NET|Link up
warn|A105-PWR|Voltage dip
EOF
cat &gt; tests/q6-2.ans &lt;&lt;'EOF'
[1] TAG=INFO PREFIX=D200 RAW=info|D200-NET|Link up
[2] TAG=WARN PREFIX=A105 RAW=warn|A105-PWR|Voltage dip
TAGS: INFO WARN
MATCH_COUNT: 0
EOF
cat &gt; tests/q6-3.in &lt;&lt;'EOF'
info
2
INFO|L1|Short room code
info|LAB99|Long room code
EOF
cat &gt; tests/q6-3.ans &lt;&lt;'EOF'
[1] TAG=INFO PREFIX=L1 RAW=INFO|L1|Short room code
[2] TAG=INFO PREFIX=LAB9 RAW=info|LAB99|Long room code
TAGS: INFO INFO
MATCH_COUNT: 2
EOF
printf 'warn&#92;r&#92;n2&#92;r&#92;nwarn|A204-LAB|CRLF line one&#92;r&#92;ninfo|B101-KIT|CRLF line two&#92;r&#92;n' &gt; tests/q6-4.in
cat &gt; tests/q6-4.ans &lt;&lt;'EOF'
[1] TAG=WARN PREFIX=A204 RAW=warn|A204-LAB|CRLF line one
[2] TAG=INFO PREFIX=B101 RAW=info|B101-KIT|CRLF line two
TAGS: WARN INFO
MATCH_COUNT: 1
EOF</code></pre>

<div class="callout warn"><p><strong>Windows without Git Bash (Dev-C++ / Command Prompt / PowerShell):</strong> Create a folder <code>khoi-dau</code> and a subfolder <code>khoi-dau&#92;tests</code>, then create each <code>.c</code>, <code>.in</code>, and <code>.ans</code> file in Dev-C++ or Notepad by copying the exact block between each <code>cat &gt; filename &lt;&lt;'EOF'</code> and <code>EOF</code> above (for <code>tests&#92;q6-4.in</code>, type the 4 lines <code>warn</code>, <code>2</code>, <code>warn|A204-LAB|CRLF line one</code>, <code>info|B101-KIT|CRLF line two</code> in Notepad — Windows Notepad automatically saves CRLF <code>&#92;r&#92;n</code> line endings). Compile a file with <code>gcc -std=c11 -Wall -Wextra -o q1.exe q1.c</code> and test it in Command Prompt via <code>q1.exe &lt; tests&#92;q1-1.in</code>, comparing every character and space against <code>tests&#92;q1-1.ans</code>.</p></div>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Safe line input (<code>q1.c</code>) &amp; string memory X-ray (<code>str_probe.c</code>)</h4>
<p><strong>Why this task:</strong> Slides 4–12 and 21–23 of <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-0a-slides-chuoi-nhap-xuat">9.0a</a> teach the heart of C strings: rule <code>n + 1</code>, why <code>gets()</code> was deleted from C11, how to build a bounded <code>getstr</code> with <code>getchar()</code>, and how <code>printf</code> width/precision modifiers (<code>%-12.12s</code>) and <code>puts()</code> format clean reports. Part 1A turns that into an auto-graded LabFlow slip reader; Part 1B lets you see the actual ASCII bytes, Heap allocations, <code>strtok</code> damage, and flat 2D array stride in RAM.</p>

<p><strong>Part 1A — Complete <code>q1.c</code>:</strong> Read three lines from <code>stdin</code> representing a LabFlow borrowing slip into fixed buffers: <code>char room[13]</code> (max 12 chars), <code>char item[25]</code> (max 24 chars), and <code>char note[31]</code> (max 30 chars).</p>
<ol>
<li>Implement <code>int readLineSafe(char s[], int maxLen)</code> using <code>getchar()</code> with an <strong><code>int c</code></strong> variable (not <code>char c</code> — slide 23 explains why <code>EOF</code> can collide with a real byte). Stop at <code>'&#92;n'</code> or <code>EOF</code>, ignore <code>'&#92;r'</code> (for Windows CRLF files), store into <code>s[i++]</code> only while <code>i &lt; maxLen</code>, count overflow characters in <code>dropped</code> while still draining the rest of the line so the next read starts clean, always write <code>s[i] = '&#92;0'</code>, and return <code>dropped</code>.</li>
<li>Implement <code>int myStrlen(const char *s)</code> by walking until <code>s[len] == '&#92;0'</code> without calling <code>strlen</code>.</li>
<li>Print the slip table using <code>puts()</code> for the headers and <code>printf("%-13s | %-12.12s | %3d | %d&#92;n", ...)</code> for each row. If a field is empty (<code>len == 0</code>), display <code>(empty)</code> in the <code>PREVIEW</code> column while still printing <code>[]</code> in <code>FULL_*</code>. End with <code>STATUS: OK</code> if total dropped is <code>0</code>, otherwise <code>STATUS: TRUNCATED (total=%d)</code>.</li>
</ol>

<p><strong>Sample input (<code>tests/q1-1.in</code> — normal slip with spaces):</strong></p>
<pre><code class="language-text">A204-Lab
Oscilloscope 100MHz
Check probe before class</code></pre>
<p><strong>Expected output (<code>tests/q1-1.ans</code>):</strong></p>
<div class="out">=== LABFLOW SLIP ===
FIELD         | PREVIEW      | LEN | DROPPED
--------------+--------------+-----+--------
ROOM          | A204-Lab     |   8 | 0
ITEM          | Oscilloscope |  19 | 0
NOTE          | Check probe  |  24 | 0
FULL_ROOM: [A204-Lab]
FULL_ITEM: [Oscilloscope 100MHz]
FULL_NOTE: [Check probe before class]
STATUS: OK</div>

<p><strong>Sample input (<code>tests/q1-3.in</code> — all three lines exceed capacity):</strong></p>
<pre><code class="language-text">ROOM-ALPHA-2026-EXTENDED
Digital Logic Analyzer 16-Channel Pro Max
Need extra jumper wires and USB-C power adapter urgently</code></pre>
<p><strong>Expected output (<code>tests/q1-3.ans</code>):</strong></p>
<div class="out">=== LABFLOW SLIP ===
FIELD         | PREVIEW      | LEN | DROPPED
--------------+--------------+-----+--------
ROOM          | ROOM-ALPHA-2 |  12 | 12
ITEM          | Digital Logi |  24 | 17
NOTE          | Need extra j |  30 | 26
FULL_ROOM: [ROOM-ALPHA-2]
FULL_ITEM: [Digital Logic Analyzer 1]
FULL_NOTE: [Need extra jumper wires and US]
STATUS: TRUNCATED (total=55)</div>

<p><strong>Part 1B — Complete <code>str_probe.c</code> (RAM X-ray):</strong> Before running, predict on paper what <code>strlen("A&#92;0B")</code>, <code>sizeof("A&#92;0B")</code>, and <code>buf[3]</code> after <code>strcpy(buf, "xy")</code> over <code>"LabFlow"</code> will be. Then finish <code>TODO 1B-1</code> (Heap <code>calloc</code> + <code>strcat</code> + <code>free</code>), <code>TODO 1B-2a</code> (backup before <code>strtok</code> + byte dump replacing byte <code>0</code> with <code>@</code>), and <code>TODO 1B-2b</code> (flat 2D row stride). Compile and run:</p>
<pre><code class="language-bash">bash cham.sh q1
gcc -std=c11 -Wall -Wextra -o str_probe str_probe.c &amp;&amp; ./str_probe</code></pre>
<p><strong>Expected output of <code>./str_probe</code> (measured on authoring machine macOS arm64, Apple clang 21.0.0 — <code>sizeof(dyn_ptr)</code> and <code>sizeof(ptrs[0])</code> will be <code>4</code> on 32-bit MinGW):</strong></p>
<div class="out">=== [1] NULL BYTE &amp; STRLEN VS SIZEOF ===
char a[15]="Lab": strlen=3, sizeof=15
char b[]="Lab"  : strlen=3, sizeof=4
a ASCII bytes [0..5]: 76 97 98 0 0 0
hidden "A&#92;0B"  : strlen=1, sizeof=4
NULL_BYTE_PROVED = YES

=== [2] HEAP STRING (CALLOC + STRCAT + FREE) ===
dyn=[Lab-A204] strlen=8 need=9 sizeof(dyn_ptr)=8
HEAP_STRING_OK = YES

=== [3] STRCPY TAIL &amp; STRTOK BYTE DAMAGE ===
After strcpy(buf, "xy"): buf=[xy] strlen=2 buf[2]=0 buf[3]='F'(70)
After strtok(work, ",-:"): tokens=4 | printf(work)=[LAB] | backup=[LAB,A102-OK:3]
work raw bytes [0..13]: LAB@A102@OK@3@
STRTOK_MUTATION_PROVED = YES

=== [4] FLAT 2D STRING ARRAY VS POINTER ARRAY ===
sizeof(grid)=48 sizeof(grid[0])=16 row_stride=16
sizeof(ptrs)=24 sizeof(ptrs[0])=8 (pointer size on this machine)
FLAT_ARRAY_PROVED = YES</div>
<p><strong>Done when:</strong> <code>bash cham.sh q1</code> reports <code>3/3 test DAT</code> with 0 warnings, and <code>./str_probe</code> prints <code>YES</code> on all four flags (<code>NULL_BYTE_PROVED</code>, <code>HEAP_STRING_OK</code>, <code>STRTOK_MUTATION_PROVED</code>, <code>FLAT_ARRAY_PROVED</code>). <strong>Grading note for Part 1B:</strong> those four <code>= YES</code> flags are the grading criteria; the summary/stats lines you print inside <code>TODO 1B-1</code> and <code>TODO 1B-2a</code> (such as <code>dyn=[...]</code> or <code>After strtok(...)</code>) are for reference only and do <strong>not</strong> need to match word-for-word.</p>

<h4>Task 2 — Safe trimming, name normalization &amp; transition counters (<code>q2.c</code>)</h4>
<p><strong>Why this task:</strong> Slides 35–41 of <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-0b-slides-string-h-mang-chuoi">9.0b</a> build a pyramid of four custom string functions (<code>lTrim</code> → <code>rTrim</code> → <code>trim</code> → <code>nameStr</code>) plus two classic PE counting patterns (<code>countWords</code> and <code>countIntegers</code>). Those slides also proved two subtle bugs in textbook code: overlapping <code>strcpy</code> in <code>lTrim</code> crashes with <code>SIGTRAP</code> on macOS (fix: <code>memmove</code>), and unguarded <code>rTrim</code> reads <code>s[-1]</code> on empty or all-space strings (fix: <code>i &gt;= 0</code>).</p>
<p><strong>Specification:</strong> Read two lines using <code>fgets</code> + <code>stripNewline</code>: line 1 is a messy borrower name (<code>rawName</code>), line 2 is a sensor log line (<code>logLine</code>). Complete all 7 functions in <code>q2.c</code>:</p>
<ol>
<li><code>lTrimSafe(char s[])</code>: count leading <code>' '</code>, then shift left with <code>memmove(s, s + i, strlen(s + i) + 1)</code> (never overlapping <code>strcpy</code>).</li>
<li><code>rTrimSafe(char s[])</code>: start at <code>int i = (int)strlen(s) - 1;</code>, loop <code>while (i &gt;= 0 &amp;&amp; s[i] == ' ') i--;</code>, then set <code>s[i + 1] = '&#92;0';</code>.</li>
<li><code>trimSafe(char s[])</code>: call <code>rTrimSafe(lTrimSafe(s));</code>, then while <code>char *ptr = strstr(s, "  ")</code> is not <code>NULL</code>, collapse one space with <code>memmove(ptr, ptr + 1, strlen(ptr + 1) + 1)</code> and search again starting from <code>ptr</code>.</li>
<li><code>toLowerStr(char s[])</code>: portable loop using <code>(char)tolower((unsigned char)s[i])</code> (never non-standard <code>strlwr</code>).</li>
<li><code>nameStrSafe(char s[])</code>: call <code>trimSafe(s)</code>, <code>toLowerStr(s)</code>, compute <code>int len = (int)strlen(s)</code> once, and uppercase index <code>i</code> whenever <code>i == 0 || s[i - 1] == ' '</code> using <code>toupper((unsigned char)s[i])</code>.</li>
<li><code>countWords(const char *s)</code> &amp; <code>countIntegers(const char *s)</code>: count transitions where a word or digit run <em>starts</em> — <code>s[i] != ' ' &amp;&amp; (i == 0 || s[i - 1] == ' ')</code> for words, and <code>isdigit((unsigned char)s[i]) &amp;&amp; (i == 0 || !isdigit((unsigned char)s[i - 1]))</code> for unsigned integer runs (so <code>"2026"</code> counts as <code>1</code>, not <code>4</code>!).</li>
</ol>

<p><strong>Sample input (<code>tests/q2-1.in</code>):</strong></p>
<pre><code class="language-text">   nGuYeN   vAn    aNh   
Room102 temp=28 hum=65 err03</code></pre>
<p><strong>Expected output (<code>tests/q2-1.ans</code>):</strong></p>
<div class="out">RAW_NAME: [   nGuYeN   vAn    aNh   ]
TRIMMED:  [nGuYeN vAn aNh]
NAME_STD: [Nguyen Van Anh]
NAME_WORDS: 3
LOG_WORDS: 4
LOG_INTEGERS: 4</div>

<p><strong>Edge case input (<code>tests/q2-2.in</code> — all-spaces name &amp; digit-free log):</strong></p>
<pre><code class="language-text">       
LabFlow status ok no fault</code></pre>
<p><strong>Expected output (<code>tests/q2-2.ans</code>):</strong></p>
<div class="out">RAW_NAME: [       ]
TRIMMED:  []
NAME_STD: []
NAME_WORDS: 0
LOG_WORDS: 5
LOG_INTEGERS: 0</div>

<pre><code class="language-bash">bash cham.sh q2</code></pre>
<p><strong>Done when:</strong> <code>bash cham.sh q2</code> reports <code>3/3 test DAT</code> with 0 warnings (optional extra check on macOS/Linux/WSL: passes under <code>SANITIZE=1</code> with zero out-of-bounds read at <code>s[-1]</code> on <code>q2-2</code> and zero overlapping <code>strcpy</code> UB; Dev-C++ users are not penalized for skipping <code>SANITIZE=1</code>).</p>

<h4>Task 3 — Non-destructive <code>strtok</code> &amp; overflow-safe <code>replaceAll</code> (<code>q3.c</code>)</h4>
<p><strong>Why this task:</strong> Slides 32, 33, and 42 of <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-0b-slides-string-h-mang-chuoi">9.0b</a> cover the two trickiest tools in <code>&lt;string.h&gt;</code>: <code>strtok</code> (which mutates its input in place and merges consecutive delimiters) and <code>strstr</code> combined with in-place substring replacement across all three length cases (<code>repL &lt; subL</code>, <code>repL == subL</code>, <code>repL &gt; subL</code>).</p>
<p><strong>Specification:</strong> Read 4 lines: <code>packet</code> (a log packet delimited by <code>':'</code>, <code>'-'</code>, or <code>','</code>), <code>source</code> (a description sentence), <code>subStr</code> (target substring), and <code>repStr</code> (replacement substring).</p>
<ol>
<li><strong>Tokenize safely:</strong> Copy <code>packet</code> into <code>work</code> with <code>strcpy</code> <em>before</em> calling <code>strtok(work, ":-,")</code>. Print each token as <code>TOK[1]: ...</code>, then <code>TOKEN_COUNT: %d</code> and <code>ORIGINAL: [%s]</code> (showing <code>packet</code> is untouched). Note that consecutive delimiters like <code>"::"</code> or <code>"--"</code> produce no empty tokens, and an all-delimiter string yields <code>TOKEN_COUNT: 0</code>.</li>
<li><strong>Locate first match:</strong> Use <code>strstr(source, subStr)</code> (if <code>subStr</code> is non-empty) and compute the zero-based index via pointer subtraction <code>(int)(found - source)</code>, or <code>-1</code> if not found.</li>
<li><strong>Implement <code>replaceAllSafe(char source[], int cap, const char subStr[], const char repStr[])</code>:</strong>
  <ul>
  <li>Guard <code>subL == 0</code> → return <code>0</code> immediately (prevents infinite loop).</li>
  <li>Before each replacement, check capacity: if <code>curLen - subL + repL + 1 &gt; cap</code>, stop safely and return <code>-1</code>. When <code>replaceAllSafe</code> returns <code>-1</code>, <code>main</code> prints <code>REPLACED: -1</code> while <code>RESULT</code> keeps whatever replacements succeeded before the buffer would overflow (verified directly by <code>tests/q3-4.in</code>).</li>
  <li>Shift the tail cleanly with <code>memmove(ptr + repL, ptr + subL, strlen(ptr + subL) + 1)</code> — works for shorter, equal, and longer replacements without needing a second buffer!</li>
  <li>Write <code>repStr</code> character by character using a <code>for</code> loop (<strong>never</strong> <code>strcpy(ptr, repStr)</code>, which would stamp <code>'&#92;0'</code> and amputate the tail).</li>
  <li>Resume searching from <code>ptr + repL</code> (<strong>never</strong> from <code>source</code> — otherwise replacing <code>"ok"</code> with <code>"ok_ok"</code> in <code>q3-2</code> loops forever!).</li>
  </ul>
</li>
</ol>

<p><strong>Sample input (<code>tests/q3-1.in</code> — shorter replacement):</strong></p>
<pre><code class="language-text">EQ01:A204-OK,cam bien nhiet
check sensor A and sensor B with sensor C
sensor
dev</code></pre>
<p><strong>Expected output (<code>tests/q3-1.ans</code>):</strong></p>
<div class="out">TOK[1]: EQ01
TOK[2]: A204
TOK[3]: OK
TOK[4]: cam bien nhiet
TOKEN_COUNT: 4
ORIGINAL: [EQ01:A204-OK,cam bien nhiet]
FIRST_INDEX: 6
REPLACED: 3
RESULT: [check dev A and dev B with dev C]</div>

<p><strong>Trap input (<code>tests/q3-2.in</code> — consecutive delimiters + self-containing longer replacement <code>"ok"</code> → <code>"ok_ok"</code>):</strong></p>
<pre><code class="language-text">EQ02::B101--WARN,pin yeu
status ok then ok
ok
ok_ok</code></pre>
<p><strong>Expected output (<code>tests/q3-2.ans</code>):</strong></p>
<div class="out">TOK[1]: EQ02
TOK[2]: B101
TOK[3]: WARN
TOK[4]: pin yeu
TOKEN_COUNT: 4
ORIGINAL: [EQ02::B101--WARN,pin yeu]
FIRST_INDEX: 7
REPLACED: 2
RESULT: [status ok_ok then ok_ok]</div>

<p><strong>Overflow-guard input (<code>tests/q3-4.in</code> — 5 occurrences of <code>"x"</code> replaced by a 60-char string inside <code>char source[256]</code>: first 4 fit in 245 chars, 5th would need 305 bytes &gt; 256 → returns <code>-1</code>):</strong></p>
<pre><code class="language-text">EQ04:C100-OVF,bo dem day
x x x x x
x
0123456789_0123456789_0123456789_0123456789_0123456789_01234</code></pre>
<p><strong>Expected output (<code>tests/q3-4.ans</code>):</strong></p>
<div class="out">TOK[1]: EQ04
TOK[2]: C100
TOK[3]: OVF
TOK[4]: bo dem day
TOKEN_COUNT: 4
ORIGINAL: [EQ04:C100-OVF,bo dem day]
FIRST_INDEX: 0
REPLACED: -1
RESULT: [0123456789_0123456789_0123456789_0123456789_0123456789_01234 0123456789_0123456789_0123456789_0123456789_0123456789_01234 0123456789_0123456789_0123456789_0123456789_0123456789_01234 0123456789_0123456789_0123456789_0123456789_0123456789_01234 x]</div>

<pre><code class="language-bash">bash cham.sh q3</code></pre>
<p><strong>Done when:</strong> <code>bash cham.sh q3</code> reports <code>4/4 test DAT</code> without timing out on <code>q3-2</code>, prints <code>REPLACED: -1</code> with partial replacements preserved on <code>q3-4</code>, and prints the untouched <code>ORIGINAL</code> packet on all 4 tests.</p>

<h4>Task 4 — 2D string array: case-insensitive sort &amp; keyword search (<code>q4.c</code>)</h4>
<p><strong>Why this task:</strong> Slides 43–47 of <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-0b-slides-string-h-mang-chuoi">9.0b</a> teach <code>char list[MAXN][MAXLEN]</code>, passing it as <code>char list[][MAXLEN], int n</code>, and sorting names by replacing <code>&gt;</code> with <code>strcmp</code> and <code>=</code> with three <code>strcpy</code> calls. Slide 47 also warns that plain <code>strcmp</code> sorts uppercase before lowercase (so <code>"HDMI Cable"</code> beats <code>"arduino nano"</code>) and that <code>scanf("%d")</code> leaves a newline that sabotages the first string read.</p>
<p><strong>Specification:</strong> Input begins with <code>n</code> (<code>1 &lt;= n &lt;= 30</code>), followed by <code>n</code> equipment names (may contain spaces and mixed case, up to 40 chars each), followed by one <code>keyword</code> line. Complete four functions in <code>q4.c</code>:</p>
<ol>
<li><code>inputList(char list[][MAXLEN], int n)</code>: read each of the <code>n</code> lines using <code>fgets</code> + <code>stripNewline</code> (notice <code>main</code> already calls <code>clearLine()</code> after <code>scanf("%d", &amp;n)</code> to consume the leftover <code>'&#92;n'</code>).</li>
<li><code>compareIgnoreCase(const char *a, const char *b)</code>: portable ISO C comparison using <code>tolower((unsigned char)...)</code>, returning negative / <code>0</code> / positive (do <strong>not</strong> use POSIX <code>strcasecmp</code>).</li>
<li><code>sortNames(char list[][MAXLEN], int n)</code>: sort ascending by <code>compareIgnoreCase(list[i], list[j])</code>; on a case-insensitive tie (e.g., <code>"Lab A"</code> vs. <code>"lab a"</code>), break ties deterministically with <code>strcmp(list[i], list[j]) &gt; 0</code> so uppercase precedes lowercase. Swap rows via <code>char temp[MAXLEN]</code> and three <code>strcpy</code> calls.</li>
<li><code>containsIgnoreCase(const char *text, const char *kw)</code>: lowercase copies of both strings, then return <code>strstr(lowText, lowKw) != NULL</code>.</li>
</ol>

<p><strong>Sample input (<code>tests/q4-1.in</code> — mixed case &amp; spaces):</strong></p>
<pre><code class="language-text">5
oscilloscope
Arduino Uno
Breadboard
arduino nano
HDMI Cable
arduino</code></pre>
<p><strong>Expected output (<code>tests/q4-1.ans</code>):</strong></p>
<div class="out">=== SORTED LIST ===
 1. arduino nano             (len=12)
 2. Arduino Uno              (len=11)
 3. Breadboard               (len=10)
 4. HDMI Cable               (len=10)
 5. oscilloscope             (len=12)
=== SEARCH: [arduino] ===
  - arduino nano
  - Arduino Uno
MATCHES: 2</div>

<p><strong>Prefix &amp; tie-break input (<code>tests/q4-2.in</code> — <code>Hoang</code>/<code>Hong</code>, <code>Lab A</code>/<code>lab a</code>, <code>Nam</code>/<code>Nghia</code>):</strong></p>
<pre><code class="language-text">6
Hong
lab a
Nghia
Hoang
Lab A
Nam
esp32</code></pre>
<p><strong>Expected output (<code>tests/q4-2.ans</code>):</strong></p>
<div class="out">=== SORTED LIST ===
 1. Hoang                    (len=5)
 2. Hong                     (len=4)
 3. Lab A                    (len=5)
 4. lab a                    (len=5)
 5. Nam                      (len=3)
 6. Nghia                    (len=5)
=== SEARCH: [esp32] ===
MATCHES: 0</div>

<pre><code class="language-bash">bash cham.sh q4</code></pre>
<p><strong>Done when:</strong> <code>bash cham.sh q4</code> reports <code>3/3 test DAT</code>; <code>arduino nano</code> sorts before <code>Arduino Uno</code> and <code>Breadboard</code> in <code>q4-1</code>, and <code>Lab A</code> sorts right before <code>lab a</code> in <code>q4-2</code>.</p>

<h4>Task 5 — Structured parsing with scanset <code>%[...]</code> &amp; dynamic Heap strings (<code>q5.c</code>)</h4>
<p><strong>Why this task:</strong> Slides 7–8 and 20 of <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-0a-slides-chuoi-nhap-xuat">9.0a</a> plus slide 29 of <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-0b-slides-string-h-mang-chuoi">9.0b</a> connect Chapter 6 dynamic memory (<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-3-malloc">6.3 — malloc &amp; free</a>) with strings: allocating exact byte counts at runtime (<code>len1 + len2 + ... + 1</code>), zero-initializing with <code>calloc</code> so <code>strcat</code> is immediately safe, and parsing rigid formats with scansets (<code>%[0-9]</code>, <code>%[A-Z]</code>, <code>%[^,]</code>).</p>
<p><strong>Specification:</strong> Input has <code>n</code> (<code>1 &lt;= n &lt;= 20</code>) followed by <code>n</code> LabFlow slip codes, each expected to match <code>&lt;4-digit-year&gt;&lt;UPPER-dept&gt;-&lt;room&gt;,&lt;borrower&gt;</code> (example: <code>2026SE-A204,Nguyen Van An</code>).</p>
<ol>
<li>Read each line with <code>fgets</code> + <code>stripNewline</code>, then parse with <code>int parsed = sscanf(line, "%4[0-9]%8[A-Z]-%10[^,],%40[^&#92;n]", year, dept, room, borrower);</code>. <strong>How <code>sscanf</code> works:</strong> <code>sscanf(str, format, ...)</code> (from <code>&lt;stdio.h&gt;</code>) behaves just like <code>scanf</code>, except it reads from an existing string in memory (<code>line</code>) instead of the keyboard and returns the number of fields successfully matched into <code>parsed</code>. For example, <code>sscanf("2026SE-A204,An", "%4[0-9]%8[A-Z]-%10[^,],%40[^&#92;n]", year, dept, room, borrower)</code> fills all 4 strings (<code>year="2026"</code>, <code>dept="SE"</code>, <code>room="A204"</code>, <code>borrower="An"</code>) and returns <code>parsed == 4</code>; whereas on <code>"2026se-A204,An"</code>, <code>%8[A-Z]</code> fails on lowercase <code>'s'</code> so <code>sscanf</code> stops early and returns only <code>parsed == 1</code>. Treat a line as valid only when <code>parsed == 4 &amp;&amp; (int)strlen(year) == 4</code> and <code>dept</code>, <code>room</code>, <code>borrower</code> are all non-empty.</li>
<li>Implement <code>buildSummary</code>: compute exact byte count <code>need = strlen(dept) + strlen(room) + strlen(year) + strlen(borrower) + 8</code> (verify: <code>[</code> + <code>/</code> + <code>] </code> + <code> - </code> + <code>'&#92;0'</code> = 8 bytes), allocate via <code>calloc((size_t)need, sizeof(char))</code>, assemble <code>"[DEPT/ROOM] YEAR - BORROWER"</code> with <code>strcpy</code>/<code>strcat</code>, print <code>SLIP %d: %s (bytes=%d)</code>, and <code>free()</code> immediately. Invalid lines print <code>SLIP %d: INVALID</code>.</li>
<li>After the loop, print <code>VALID: %d | INVALID: %d</code>. If <code>validCount == 0</code>, print <code>ROOMS: NONE</code>; otherwise allocate one exact-sized Heap string with <code>calloc</code> joining all valid room codes with <code>" | "</code>, print <code>ROOMS: %s (bytes=%d)</code>, and <code>free()</code> it.</li>
</ol>

<p><strong>Sample input (<code>tests/q5-1.in</code>):</strong></p>
<pre><code class="language-text">3
2026SE-A204,Nguyen Van An
2025AI-B101,Tran Thi Binh
2026IOT-C305,Le Duc Minh</code></pre>
<p><strong>Expected output (<code>tests/q5-1.ans</code>):</strong></p>
<div class="out">SLIP 1: [SE/A204] 2026 - Nguyen Van An (bytes=31)
SLIP 2: [AI/B101] 2025 - Tran Thi Binh (bytes=31)
SLIP 3: [IOT/C305] 2026 - Le Duc Minh (bytes=30)
VALID: 3 | INVALID: 0
ROOMS: A204 | B101 | C305 (bytes=19)</div>

<p><strong>Mixed valid/invalid input (<code>tests/q5-2.in</code> — lowercase dept &amp; missing dash rejected):</strong></p>
<pre><code class="language-text">4
2026SE-A204,Pham Minh Chau
2026se-A204,Invalid Lowercase Dept
2026AI_B202,Missing Dash
2026CS-D108,Vu Tuan Hai</code></pre>
<p><strong>Expected output (<code>tests/q5-2.ans</code>):</strong></p>
<div class="out">SLIP 1: [SE/A204] 2026 - Pham Minh Chau (bytes=32)
SLIP 2: INVALID
SLIP 3: INVALID
SLIP 4: [CS/D108] 2026 - Vu Tuan Hai (bytes=29)
VALID: 2 | INVALID: 2
ROOMS: A204 | D108 (bytes=12)</div>

<pre><code class="language-bash">bash cham.sh q5
SANITIZE=1 bash cham.sh q5</code></pre>
<p><strong>Done when:</strong> <code>bash cham.sh q5</code> reports <code>3/3 test DAT</code> (optional extra check on macOS/Linux/WSL: running <code>SANITIZE=1 bash cham.sh q5</code> reports zero Heap buffer overflow and zero memory leaks; Dev-C++ users are not penalized for skipping <code>SANITIZE=1</code>).</p>

<h4>Task 6 — Incident rescue (2 waves): diagnose &amp; fix 6 classic Chapter 9 bugs in <code>q6.c</code></h4>
<p><strong>Why this task:</strong> In real engineering teams — and during the 85-minute PE — reading compiler errors and hunting silent logic bugs is half the job. Just like the real <strong>18/08/2026 deployment incident on cuongthai.com</strong> (where a Docker build passed green with the wrong Alpine/musl base image, then crashed in production with 502 errors for ~7 minutes — proving that <em>"a green build does not mean the program works"</em>), your teammate Minh's log filter <code>q6.c</code> fails in <strong>two distinct waves</strong>: 3 hard compile-time bugs in Wave 1, followed by 3 silent runtime bugs in Wave 2 even after achieving 0 compiler warnings!</p>

<p><strong>Broken starter file (<code>khoi-dau/q6.c</code>):</strong></p>
<pre><code class="language-c">#include &lt;ctype.h&gt;
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

#define MAX_LOGS 20
#define TAG_LEN 20

void clearLine(void) {
    int c;
    while ((c = getchar()) != '&#92;n' &amp;&amp; c != EOF) {
    }
}

/* Chuyen chuoi sang chu hoa */
void toUpperStr(char s[]) {
    strupr(s);
}

/* In danh sach tag tren mot dong */
void printTags(char tags[][], int n) {
    printf("TAGS:");
    for (int i = 0; i &lt; n; i++) {
        printf(" %s", tags[i]);
    }
    printf("&#92;n");
}

int main(void) {
    char targetTag[TAG_LEN] = "";
    char tags[MAX_LOGS][TAG_LEN];
    int n = 0;
    int matchCount = 0;

    fgets(targetTag, (int)sizeof(targetTag), stdin);
    toUpperStr(targetTag);

    if (scanf("%d", &amp;n) != 1 || n &lt; 0 || n &gt; MAX_LOGS) {
        return 1;
    }
    clearLine();

    for (int i = 0; i &lt; n; i++) {
        char raw[128] = "";
        char work[128] = "";

        fgets(raw, (int)sizeof(raw), stdin);

        work = raw;

        char *tokTag = strtok(raw, "|");
        char *tokRoom = strtok(NULL, "|");
        if (tokTag == NULL) tokTag = "";
        if (tokRoom == NULL) tokRoom = "";

        char tag[TAG_LEN];
        strncpy(tag, tokTag, TAG_LEN - 1);
        tag[TAG_LEN - 1] = '&#92;0';
        toUpperStr(tag);

        /* Lay 4 ky tu dau cua ma phong lam khu vuc */
        char prefix[10];
        memset(prefix, '#', 9);
        prefix[9] = '&#92;0';
        strncpy(prefix, tokRoom, 4);

        strcpy(tags[i], tag);

        if (strcmp(tag, targetTag)) {
            matchCount++;
        }

        printf("[%d] TAG=%s PREFIX=%s RAW=%s&#92;n", i + 1, tag, prefix, raw);
    }

    printTags(tags, n);
    printf("MATCH_COUNT: %d&#92;n", matchCount);

    return 0;
}</code></pre>

<p><strong>Wave 1 — Compile and read the 3 compiler errors:</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q6 q6.c</code></pre>
<p><strong>Actual Wave 1 compiler output (Apple clang 21.0.0 — GCC/Dev-C++ wording differs, and Dev-C++ on Windows may silently accept <code>strupr</code> unless you strictly avoid non-standard functions!):</strong></p>
<div class="out">q6.c:16:5: error: call to undeclared function 'strupr'; ISO C99 and later do not support implicit function declarations [-Wimplicit-function-declaration]
   16 |     strupr(s);
      |     ^
q6.c:20:25: error: array has incomplete element type 'char[]'
   20 | void printTags(char tags[][], int n) {
      |                         ^
q6.c:48:14: error: array type 'char[128]' is not assignable
   48 |         work = raw;
      |         ~~~~ ^
3 errors generated.</div>
<p>Fix all 3 Wave 1 bugs: (1) replace non-standard <code>strupr(s)</code> with a portable <code>toupper((unsigned char)s[i])</code> loop; (2) replace <code>char tags[][]</code> with <code>char tags[][TAG_LEN]</code>; (3) replace illegal array assignment <code>work = raw;</code> with <code>strcpy(work, raw);</code>.</p>

<p><strong>Wave 2 — Build is now 100% green (0 errors, 0 warnings), yet <code>bash cham.sh q6</code> fails 0/4 tests!</strong> Run the grader right after fixing Wave 1 and inspect the <code>diff -u</code> output (note: the two header lines <code>--- .q6-1.ans.tmp ...</code> / <code>+++ .q6-1.out.tmp ...</code> show your local file timestamps; focus on the <code>-</code> expected and <code>+</code> actual lines below them):</p>
<pre><code class="language-bash">bash cham.sh q6</code></pre>
<div class="out">=== q6 (q6.c) ===
  [SAI]  q6-1
         --- .q6-1.ans.tmp	2026-12-07 05:01:29
         +++ .q6-1.out.tmp	2026-12-07 05:01:29
         @@ -1,5 +1,5 @@
         -[1] TAG=WARN PREFIX=A204 RAW=warn|A204-LAB|Temp high
         -[2] TAG=INFO PREFIX=B101 RAW=info|B101-KIT|Device returned
         -[3] TAG=WARN PREFIX=C305 RAW=WARN|C305-IOT|Battery low
         +[1] TAG=WARN PREFIX=A204##### RAW=warn
         +[2] TAG=INFO PREFIX=B101##### RAW=info
         +[3] TAG=WARN PREFIX=C305##### RAW=WARN
          TAGS: WARN INFO WARN
         -MATCH_COUNT: 2
         +MATCH_COUNT: 3
  [SAI]  q6-2
         --- .q6-2.ans.tmp	2026-12-07 05:01:29
         +++ .q6-2.out.tmp	2026-12-07 05:01:29
         @@ -1,4 +1,4 @@
         -[1] TAG=INFO PREFIX=D200 RAW=info|D200-NET|Link up
         -[2] TAG=WARN PREFIX=A105 RAW=warn|A105-PWR|Voltage dip
         +[1] TAG=INFO PREFIX=D200##### RAW=info
         +[2] TAG=WARN PREFIX=A105##### RAW=warn
          TAGS: INFO WARN
         -MATCH_COUNT: 0
         +MATCH_COUNT: 2
  [SAI]  q6-3
         --- .q6-3.ans.tmp	2026-12-07 05:01:29
         +++ .q6-3.out.tmp	2026-12-07 05:01:29
         @@ -1,4 +1,4 @@
         -[1] TAG=INFO PREFIX=L1 RAW=INFO|L1|Short room code
         -[2] TAG=INFO PREFIX=LAB9 RAW=info|LAB99|Long room code
         +[1] TAG=INFO PREFIX=L1 RAW=INFO
         +[2] TAG=INFO PREFIX=LAB9##### RAW=info
          TAGS: INFO INFO
          MATCH_COUNT: 2
  [SAI]  q6-4
         --- .q6-4.ans.tmp	2026-12-07 05:01:29
         +++ .q6-4.out.tmp	2026-12-07 05:01:29
         @@ -1,4 +1,4 @@
         -[1] TAG=WARN PREFIX=A204 RAW=warn|A204-LAB|CRLF line one
         -[2] TAG=INFO PREFIX=B101 RAW=info|B101-KIT|CRLF line two
         +[1] TAG=WARN PREFIX=A204##### RAW=warn
         +[2] TAG=INFO PREFIX=B101##### RAW=info
          TAGS: WARN INFO
         -MATCH_COUNT: 1
         +MATCH_COUNT: 2
----------------------------------------
KET QUA: 0/4 test DAT</div>
<p>Look at the three surgical clues exposed by <code>diff -u</code>:</p>
<ul>
<li><strong>Bug 4 (<code>MATCH_COUNT</code> is 3 instead of 2 on <code>q6-1</code> and 2 instead of 0 on <code>q6-2</code>):</strong> <code>fgets(targetTag, ...)</code> kept the trailing <code>'&#92;n'</code> (so <code>targetTag</code> became <code>"WARN&#92;n"</code> — or <code>"WARN&#92;r&#92;n"</code> on Windows CRLF test <code>q6-4</code>) <em>and</em> Minh wrote <code>if (strcmp(tag, targetTag))</code> — which is true when strings are <em>different</em>, not equal! Write <code>stripNewline</code> to strip both <code>'&#92;n'</code> and <code>'&#92;r'</code> from <code>targetTag</code> and <code>raw</code> (otherwise <code>q6-4</code> leaves <code>"WARN&#92;r"</code> in <code>targetTag</code> and fails with <code>MATCH_COUNT: 0</code>), and change the condition to <code>strcmp(tag, targetTag) == 0</code>.</li>
<li><strong>Bug 5 (<code>PREFIX=A204#####</code> on 4+-char rooms, while <code>PREFIX=L1</code> works on short room <code>L1</code>):</strong> <code>strncpy(prefix, tokRoom, 4)</code> does <strong>not</strong> append <code>'&#92;0'</code> when the source has 4 or more characters, so <code>printf("%s")</code> keeps reading the <code>#</code> filler bytes! Always add <code>prefix[4] = '&#92;0';</code> right after <code>strncpy</code>.</li>
<li><strong>Bug 6 (<code>RAW=warn</code> instead of <code>RAW=warn|A204-LAB|Temp high</code>):</strong> Even after fixing <code>strcpy(work, raw)</code> in Wave 1, line 50 still called <code>strtok(raw, "|")</code> directly on <code>raw</code> instead of <code>work</code>, stamping <code>'&#92;0'</code> over the first <code>'|'</code> and truncating <code>raw</code>! Change it to <code>strtok(work, "|")</code>.</li>
</ul>

<p><strong>Sample input (<code>tests/q6-1.in</code>) &amp; expected output after fixing all 6 bugs (<code>tests/q6-1.ans</code>):</strong></p>
<pre><code class="language-text">warn
3
warn|A204-LAB|Temp high
info|B101-KIT|Device returned
WARN|C305-IOT|Battery low</code></pre>
<div class="out">[1] TAG=WARN PREFIX=A204 RAW=warn|A204-LAB|Temp high
[2] TAG=INFO PREFIX=B101 RAW=info|B101-KIT|Device returned
[3] TAG=WARN PREFIX=C305 RAW=WARN|C305-IOT|Battery low
TAGS: WARN INFO WARN
MATCH_COUNT: 2</div>

<p><strong>Final verification across the entire lab:</strong></p>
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
  [DAT]  q3-4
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
  [DAT]  q6-4
----------------------------------------
KET QUA: 20/20 test DAT</div>
<p><strong>Done when:</strong> <code>bash cham.sh</code> prints <code>KET QUA: 20/20 test DAT</code> with 0 compiler warnings on every file (optional extra check on macOS/Linux/WSL: <code>SANITIZE=1 bash cham.sh</code> also prints <code>20/20</code>).</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — Comparing strings with <code>s1 == s2</code> or writing <code>if (strcmp(a, b))</code> for equality.</strong> <code>s1 == s2</code> compares memory <em>addresses</em>, not text, so two separate arrays containing <code>"WARN"</code> always evaluate to false (<code>0</code>) — and when comparing two <code>char *</code> pointers, the compiler prints zero warnings! Meanwhile, <code>strcmp(a, b)</code> returns <strong><code>0</code> when equal</strong>, so <code>if (strcmp(a, b))</code> means "if NOT equal". And never test <code>strcmp(a, b) == 1</code>: the C standard only guarantees the <em>sign</em> (negative / zero / positive) — Apple clang returns <code>-32</code> where Dev-C++ returns <code>-1</code>. Always write <code>== 0</code>, <code>&lt; 0</code>, or <code>&gt; 0</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Buffer overflow &amp; format-string security vulnerabilities (how attackers exploit sloppy C strings).</strong> Functions with no length bound — banned <code>gets(buf)</code>, unchecked <code>scanf("%s", buf)</code>, and blind <code>strcpy(dest, src)</code> — let an attacker supply input longer than the array, overwriting adjacent stack variables (just like slide 19's <code>m</code> and <code>n</code>) or even the function's return address (classic <strong>stack buffer overflow</strong>). Similarly, passing user input directly as the format string in <code>printf(userInput)</code> (instead of <code>printf("%s", userInput)</code> or <code>puts(userInput)</code>) lets an attacker inject <code>%s</code>/<code>%x</code>/<code>%n</code> format specifiers to leak or corrupt stack memory. <strong>Defense:</strong> always pass explicit sizes (<code>fgets</code>, <code>%Ns</code>, <code>readLineSafe</code>, capacity checks in <code>replaceAllSafe</code>), compile with <code>-Wall -Wextra</code>, and test with <code>-fsanitize=address,undefined</code>.</p></div>

<ul>
<li><strong>Symptom:</strong> The first string input after <code>scanf("%d", &amp;n)</code> comes back empty (<code>""</code>). <strong>Cause:</strong> <code>scanf("%d")</code> stops before the <code>'&#92;n'</code> keypress and leaves it in <code>stdin</code>; the next <code>fgets</code> or <code>scanf("%[^&#92;n]")</code> hits that <code>'&#92;n'</code> immediately. <strong>Fix:</strong> Call <code>clearLine()</code> (looping <code>getchar()</code> until <code>'&#92;n'</code> or <code>EOF</code>) between numeric <code>scanf</code> and line-based string input.</li>
<li><strong>Symptom:</strong> <code>lTrim</code> or <code>trim</code> crashes with <code>SIGTRAP</code> / exit 133 on macOS (or corrupts text). <strong>Cause:</strong> Calling <code>strcpy(s, s + i)</code> where source and destination overlap inside the same array is Undefined Behavior in C11. <strong>Fix:</strong> Use <code>memmove(dst, src, strlen(src) + 1)</code> whenever copying inside the same buffer.</li>
<li><strong>Symptom:</strong> Calling <code>strcat(buf, "abc")</code> prints garbage before <code>abc</code> or crashes. <strong>Cause:</strong> Uninitialized <code>char buf[50];</code> or <code>malloc(50)</code> has no guaranteed <code>'&#92;0'</code> at index 0, so <code>strcat</code> walks into garbage looking for the end. <strong>Fix:</strong> Initialize <code>char buf[50] = "";</code>, set <code>buf[0] = '&#92;0';</code>, or allocate with <code>calloc</code>.</li>
<li><strong>Symptom:</strong> <code>if (strlen(a) - strlen(b) &gt; 0)</code> is mysteriously true when <code>b</code> is longer than <code>a</code>. <strong>Cause:</strong> <code>strlen</code> returns unsigned <code>size_t</code>; subtracting a larger unsigned number wraps around to a huge positive integer. <strong>Fix:</strong> Always compare directly: <code>if (strlen(a) &gt; strlen(b))</code>.</li>
</ul>

<h3>💡 Hints</h3>
<p>Try solving each task yourself first. Open one hint layer at a time only when stuck.</p>
<details><summary>Hint 1 — Thinking direction for Tasks 1–6</summary>
<ul>
<li><strong>Task 1:</strong> In <code>readLineSafe</code>, keep reading in the <code>while</code> loop even after <code>i == maxLen</code> so excess characters do not spill into the next line's read; just increment <code>dropped</code> instead of writing to <code>s</code>.</li>
<li><strong>Task 2:</strong> Check the three edge cases first: <code>""</code>, <code>"     "</code> (all spaces), and <code>"abc"</code> (no spaces). Guard <code>rTrimSafe</code> with <code>i &gt;= 0</code> before indexing <code>s[i]</code>.</li>
<li><strong>Task 3:</strong> Think of <code>replaceAllSafe</code> as three steps per match: (a) check if the new length fits in <code>cap</code>, (b) move the tail <code>ptr + subL</code> to <code>ptr + repL</code> using <code>memmove</code>, (c) copy <code>repL</code> bytes of <code>repStr</code> (without <code>'&#92;0'</code>) into <code>ptr</code> and advance search to <code>ptr + repL</code>.</li>
<li><strong>Task 4:</strong> Walk <code>a[i]</code> and <code>b[i]</code> together in <code>compareIgnoreCase</code>; stop at the first mismatch or when either hits <code>'&#92;0'</code>, and return <code>tolower((unsigned char)a[i]) - tolower((unsigned char)b[i])</code>.</li>
<li><strong>Task 5:</strong> Verify the exact fixed overhead of <code>"[DEPT/ROOM] YEAR - BORROWER"</code> by counting every punctuation character, space, and the final <code>'&#92;0'</code> byte: <code>[</code>(1) + <code>/</code>(1) + <code>] </code>(2) + <code> - </code>(3) + <code>'&#92;0'</code>(1) = 8 bytes.</li>
<li><strong>Task 6:</strong> Fix all 3 compiler errors first, then run <code>bash cham.sh q6</code> and inspect the exact three differences in <code>diff -u</code> (<code>PREFIX</code>, <code>RAW</code>, <code>MATCH_COUNT</code>).</li>
</ul>
</details>

<details><summary>Hint 2 — Key code patterns &amp; edge-case traps</summary>
<ul>
<li><strong>Safe <code>getchar()</code> loop (Task 1):</strong> <code>while ((c = getchar()) != '&#92;n' &amp;&amp; c != EOF) { if (c == '&#92;r') continue; if (i &lt; maxLen) s[i++] = (char)c; else dropped++; } s[i] = '&#92;0';</code></li>
<li><strong>Safe <code>trimSafe</code> (Task 2):</strong> Call <code>rTrimSafe(lTrimSafe(s))</code>, then <code>char *ptr = strstr(s, "  "); while (ptr != NULL) { memmove(ptr, ptr + 1, strlen(ptr + 1) + 1); ptr = strstr(ptr, "  "); }</code>.</li>
<li><strong>Safe <code>replaceAllSafe</code> tail shift (Task 3):</strong> <code>memmove(ptr + repL, ptr + subL, strlen(ptr + subL) + 1);</code> works for all three cases: <code>repL &lt; subL</code> (shifts left), <code>repL == subL</code> (no move), and <code>repL &gt; subL</code> (shifts right safely!).</li>
<li><strong>Tie-breaking sort (Task 4):</strong> <code>int cmp = compareIgnoreCase(list[i], list[j]); if (cmp &gt; 0 || (cmp == 0 &amp;&amp; strcmp(list[i], list[j]) &gt; 0)) { /* 3 strcpy swaps */ }</code>.</li>
<li><strong>Joining rooms on Heap (Task 5):</strong> Compute <code>totalNeed = 1;</code> then add <code>strlen(validRooms[i])</code> and <code>3</code> for each separator <code>" | "</code> when <code>i &gt; 0</code>; allocate once with <code>calloc((size_t)totalNeed, sizeof(char))</code>.</li>
</ul>
</details>

<details><summary>Hint 3 — Near-solution checklist before opening the reference code</summary>
<ul>
<li><strong><code>q1.c</code>:</strong> Empty preview check: <code>lenRoom ? room : "(empty)"</code> with format <code>"%-13s | %-12.12s | %3d | %d&#92;n"</code>.</li>
<li><strong><code>str_probe.c</code>:</strong> For <code>TODO 1B-1</code>, check <code>zeroInitOk = (dyn[0] == '&#92;0' &amp;&amp; dyn[need - 1] == '&#92;0')</code> before calling <code>strcat(dyn, p1); strcat(dyn, p2);</code>. For <code>TODO 1B-2a</code>, dump 14 bytes with <code>putchar(work[i] ? work[i] : '@');</code>.</li>
<li><strong><code>q2.c</code>:</strong> Always cast to <code>(unsigned char)</code> before passing any <code>char</code> to <code>tolower</code>, <code>toupper</code>, or <code>isdigit</code>.</li>
<li><strong><code>q3.c</code>:</strong> Guard <code>subStr[0] != '&#92;0'</code> before computing <code>firstIdx</code> with <code>strstr</code>; inside <code>replaceAllSafe</code> update <code>curLen = curLen - subL + repL;</code> after every replacement.</li>
<li><strong><code>q5.c</code>:</strong> Validate <code>parsed == 4 &amp;&amp; (int)strlen(year) == 4 &amp;&amp; dept[0] != '&#92;0' &amp;&amp; room[0] != '&#92;0' &amp;&amp; borrower[0] != '&#92;0'</code> so malformed years like <code>"26SE-..."</code> are rejected as <code>INVALID</code>.</li>
<li><strong><code>q6.c</code>:</strong> Add a <code>stripNewline</code> helper and call it on both <code>targetTag</code> and <code>raw</code>; call <code>strtok(work, "|")</code>; add <code>prefix[4] = '&#92;0';</code>; fix <code>if (strcmp(tag, targetTag) == 0)</code>.</li>
</ul>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 (<code>q1.c</code> + <code>str_probe.c</code>): safe <code>readLineSafe</code>, custom <code>myStrlen</code>, aligned table &amp; 4/4 RAM invariants</td><td>1.5</td><td><code>bash cham.sh q1</code> passes <code>3/3</code> (including empty &amp; overflow lines) + <code>./str_probe</code> prints 4/4 <code>= YES</code></td></tr>
<tr><td>Task 2 (<code>q2.c</code>): <code>memmove</code> <code>lTrimSafe</code>, <code>i &gt;= 0</code> <code>rTrimSafe</code>, <code>trimSafe</code>, <code>nameStrSafe</code>, <code>countWords</code> &amp; <code>countIntegers</code></td><td>1.5</td><td><code>bash cham.sh q2</code> passes <code>3/3</code> (all-space name &amp; <code>"2026"</code> = 1 integer)</td></tr>
<tr><td>Task 3 (<code>q3.c</code>): non-destructive <code>strtok</code>, <code>strstr</code> index &amp; overflow/loop-safe <code>replaceAllSafe</code></td><td>2</td><td><code>bash cham.sh q3</code> passes <code>4/4</code> (including <code>"ok"</code> → <code>"ok_ok"</code> without timeout, overflow <code>-1</code> on <code>q3-4</code>, and intact <code>ORIGINAL</code>)</td></tr>
<tr><td>Task 4 (<code>q4.c</code>): 2D string array parameter <code>char[][41]</code>, portable case-insensitive sort &amp; keyword search</td><td>1.5</td><td><code>bash cham.sh q4</code> passes <code>3/3</code> (proper order on mixed case &amp; deterministic tie-break)</td></tr>
<tr><td>Task 5 (<code>q5.c</code>): <code>sscanf</code> scanset validation &amp; exact-byte Heap <code>calloc</code>/<code>strcat</code>/<code>free</code></td><td>1.5</td><td><code>bash cham.sh q5</code> passes <code>3/3</code> (+ optional zero leaks/overflows under <code>SANITIZE=1</code> on macOS/Linux/WSL)</td></tr>
<tr><td>Task 6 (<code>q6.c</code>): rescue all 6 bugs (Wave 1 compile + Wave 2 runtime, incl. CRLF) &amp; clean C11 portability</td><td>2</td><td><code>bash cham.sh</code> passes <code>20/20</code> with 0 warnings under <code>-std=c11 -Wall -Wextra</code> and zero banned functions</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td><code>bash cham.sh</code> → <code>KET QUA: 20/20 test DAT</code></td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Every file below compiled cleanly with 0 warnings under <code>clang -std=c11 -Wall -Wextra</code> and passed all 20 tests under both default mode and optional <code>SANITIZE=1</code> (AddressSanitizer + UBSan).</p>

<h4>1. Reference <code>q1.c</code></h4>
<pre><code class="language-c">#include &lt;stdio.h&gt;

/* Doc 1 dong toi da maxLen ky tu, bo qua '&#92;r', vet sach phan du cua dong,
 * luon gan '&#92;0' o cuoi va tra ve so ky tu bi cat bo do vuot maxLen. */
int readLineSafe(char s[], int maxLen) {
    int c;
    int i = 0;
    int dropped = 0;

    while ((c = getchar()) != '&#92;n' &amp;&amp; c != EOF) {
        if (c == '&#92;r') {
            continue;
        }
        if (i &lt; maxLen) {
            s[i++] = (char)c;
        } else {
            dropped++;
        }
    }
    s[i] = '&#92;0';
    return dropped;
}

/* Tu viet strlen: dem so ky tu truoc byte '&#92;0' dau tien. */
int myStrlen(const char *s) {
    int len = 0;
    while (s[len] != '&#92;0') {
        len++;
    }
    return len;
}

int main(void) {
    char room[13];
    char item[25];
    char note[31];

    int dropRoom = readLineSafe(room, 12);
    int dropItem = readLineSafe(item, 24);
    int dropNote = readLineSafe(note, 30);

    int lenRoom = myStrlen(room);
    int lenItem = myStrlen(item);
    int lenNote = myStrlen(note);
    int totalDrop = dropRoom + dropItem + dropNote;

    puts("=== LABFLOW SLIP ===");
    puts("FIELD         | PREVIEW      | LEN | DROPPED");
    puts("--------------+--------------+-----+--------");
    printf("%-13s | %-12.12s | %3d | %d&#92;n", "ROOM", lenRoom ? room : "(empty)", lenRoom, dropRoom);
    printf("%-13s | %-12.12s | %3d | %d&#92;n", "ITEM", lenItem ? item : "(empty)", lenItem, dropItem);
    printf("%-13s | %-12.12s | %3d | %d&#92;n", "NOTE", lenNote ? note : "(empty)", lenNote, dropNote);
    printf("FULL_ROOM: [%s]&#92;n", room);
    printf("FULL_ITEM: [%s]&#92;n", item);
    printf("FULL_NOTE: [%s]&#92;n", note);
    if (totalDrop &gt; 0) {
        printf("STATUS: TRUNCATED (total=%d)&#92;n", totalDrop);
    } else {
        puts("STATUS: OK");
    }

    return 0;
}</code></pre>
<p><strong>Why:</strong> Using <code>int c</code> distinguishes <code>EOF</code> from every valid byte; continuing the loop after <code>i == maxLen</code> guarantees the next line is never polluted by leftover tail bytes; <code>%-12.12s</code> guarantees both fixed column width and maximum 12-char truncation.</p>

<h4>2. Reference <code>str_probe.c</code></h4>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;
#include &lt;string.h&gt;

int main(void) {
    /* [1] NULL byte, ma ASCII, strlen vs sizeof */
    char a[15] = "Lab";
    char b[] = "Lab";
    char hidden[4] = {'A', '&#92;0', 'B', '&#92;0'};
    int i;

    puts("=== [1] NULL BYTE &amp; STRLEN VS SIZEOF ===");
    printf("char a[15]=&#92;"Lab&#92;": strlen=%d, sizeof=%d&#92;n", (int)strlen(a), (int)sizeof(a));
    printf("char b[]=&#92;"Lab&#92;"  : strlen=%d, sizeof=%d&#92;n", (int)strlen(b), (int)sizeof(b));
    printf("a ASCII bytes [0..5]:");
    for (i = 0; i &lt; 6; i++) {
        printf(" %d", (int)(unsigned char)a[i]);
    }
    printf("&#92;n");
    printf("hidden &#92;"A&#92;&#92;0B&#92;"  : strlen=%d, sizeof=%d&#92;n", (int)strlen(hidden), (int)sizeof(hidden));
    int nullOk = ((int)strlen(a) == 3 &amp;&amp; (int)sizeof(a) == 15 &amp;&amp;
                  (int)strlen(b) == 3 &amp;&amp; (int)sizeof(b) == 4 &amp;&amp;
                  (int)strlen(hidden) == 1 &amp;&amp; (int)sizeof(hidden) == 4 &amp;&amp;
                  a[0] == 76 &amp;&amp; a[3] == 0);
    printf("NULL_BYTE_PROVED = %s&#92;n&#92;n", nullOk ? "YES" : "NO");

    /* [2] Chuoi dong tren Heap: calloc + strcat + free */
    puts("=== [2] HEAP STRING (CALLOC + STRCAT + FREE) ===");
    const char *p1 = "Lab";
    const char *p2 = "-A204";
    int need = (int)strlen(p1) + (int)strlen(p2) + 1;
    char *dyn = (char *)calloc((size_t)need, sizeof(char));
    int heapOk = 0;
    if (dyn != NULL) {
        int zeroInitOk = (dyn[0] == '&#92;0' &amp;&amp; dyn[need - 1] == '&#92;0');
        strcat(dyn, p1);
        strcat(dyn, p2);
        printf("dyn=[%s] strlen=%d need=%d sizeof(dyn_ptr)=%d&#92;n",
               dyn, (int)strlen(dyn), need, (int)sizeof(dyn));
        heapOk = (zeroInitOk &amp;&amp; strcmp(dyn, "Lab-A204") == 0 &amp;&amp; (int)strlen(dyn) == need - 1);
        free(dyn);
        dyn = NULL;
    }
    printf("HEAP_STRING_OK = %s&#92;n&#92;n", (heapOk &amp;&amp; dyn == NULL) ? "YES" : "NO");

    /* [3] Duoi cu sau strcpy &amp; thiet hai tung byte cua strtok */
    puts("=== [3] STRCPY TAIL &amp; STRTOK BYTE DAMAGE ===");
    char buf[16] = "LabFlow";
    strcpy(buf, "xy");
    printf("After strcpy(buf, &#92;"xy&#92;"): buf=[%s] strlen=%d buf[2]=%d buf[3]='%c'(%d)&#92;n",
           buf, (int)strlen(buf), (int)(unsigned char)buf[2], buf[3], (int)(unsigned char)buf[3]);

    char raw[] = "LAB,A102-OK:3";
    char backup[32];
    char work[32];
    strcpy(backup, raw);
    strcpy(work, raw);

    int tokCount = 0;
    char *tok = strtok(work, ",-:");
    while (tok != NULL) {
        tokCount++;
        tok = strtok(NULL, ",-:");
    }
    printf("After strtok(work, &#92;",-:&#92;"): tokens=%d | printf(work)=[%s] | backup=[%s]&#92;n",
           tokCount, work, backup);
    printf("work raw bytes [0..13]: ");
    for (i = 0; i &lt; 14; i++) {
        putchar(work[i] ? work[i] : '@');
    }
    printf("&#92;n");
    int strtokOk = (buf[3] == 'F' &amp;&amp; tokCount == 4 &amp;&amp;
                    strcmp(work, "LAB") == 0 &amp;&amp;
                    work[3] == '&#92;0' &amp;&amp; work[8] == '&#92;0' &amp;&amp; work[11] == '&#92;0' &amp;&amp;
                    strcmp(backup, "LAB,A102-OK:3") == 0);
    printf("STRTOK_MUTATION_PROVED = %s&#92;n&#92;n", strtokOk ? "YES" : "NO");

    /* [4] Mang chuoi 2D phang char[3][16] vs mang con tro const char *[3] */
    puts("=== [4] FLAT 2D STRING ARRAY VS POINTER ARRAY ===");
    char grid[3][16] = {"Uno", "Nano", "Mega"};
    const char *ptrs[3] = {"Uno", "Nano", "Mega"};
    int rowStride = (int)(&amp;grid[1][0] - &amp;grid[0][0]);
    printf("sizeof(grid)=%d sizeof(grid[0])=%d row_stride=%d&#92;n",
           (int)sizeof(grid), (int)sizeof(grid[0]), rowStride);
    printf("sizeof(ptrs)=%d sizeof(ptrs[0])=%d (pointer size on this machine)&#92;n",
           (int)sizeof(ptrs), (int)sizeof(ptrs[0]));
    int flatOk = ((int)sizeof(grid) == 48 &amp;&amp; (int)sizeof(grid[0]) == 16 &amp;&amp;
                  rowStride == 16 &amp;&amp; strcmp(grid[2], ptrs[2]) == 0);
    printf("FLAT_ARRAY_PROVED = %s&#92;n", flatOk ? "YES" : "NO");

    return 0;
}</code></pre>
<p><strong>Why:</strong> Printing bytes directly exposes what <code>%s</code> hides: the old <code>'F'</code> left behind after <code>strcpy(buf, "xy")</code>, the <code>'&#92;0'</code> bytes stamped into <code>work</code> by <code>strtok</code>, and the exact 16-byte flat row stride of <code>char grid[3][16]</code>.</p>

<h4>3. Reference <code>q2.c</code></h4>
<pre><code class="language-c">#include &lt;ctype.h&gt;
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

void stripNewline(char s[]) {
    int len = (int)strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

/* Cat dau cach dau chuoi bang memmove (tranh loi UB chong lan cua strcpy). */
char *lTrimSafe(char s[]) {
    int i = 0;
    while (s[i] == ' ') {
        i++;
    }
    if (i &gt; 0) {
        memmove(s, s + i, strlen(s + i) + 1);
    }
    return s;
}

/* Cat dau cach cuoi chuoi co chot i &gt;= 0 (an toan voi chuoi rong/toan dau cach). */
char *rTrimSafe(char s[]) {
    int i = (int)strlen(s) - 1;
    while (i &gt;= 0 &amp;&amp; s[i] == ' ') {
        i--;
    }
    s[i + 1] = '&#92;0';
    return s;
}

/* Cat dau cach 2 dau va nen moi cap "  " o giua xuong con 1 dau cach. */
char *trimSafe(char s[]) {
    rTrimSafe(lTrimSafe(s));
    char *ptr = strstr(s, "  ");
    while (ptr != NULL) {
        memmove(ptr, ptr + 1, strlen(ptr + 1) + 1);
        ptr = strstr(ptr, "  ");
    }
    return s;
}

/* Chuyen chuoi sang chu thuong chuan ISO C (thay cho strlwr). */
char *toLowerStr(char s[]) {
    int i;
    for (i = 0; s[i] != '&#92;0'; i++) {
        s[i] = (char)tolower((unsigned char)s[i]);
    }
    return s;
}

/* Chuan hoa ten: trim + chu thuong + viet hoa chu cai dau moi tu. */
char *nameStrSafe(char s[]) {
    trimSafe(s);
    toLowerStr(s);
    int len = (int)strlen(s);
    int i;
    for (i = 0; i &lt; len; i++) {
        if (i == 0 || s[i - 1] == ' ') {
            s[i] = (char)toupper((unsigned char)s[i]);
        }
    }
    return s;
}

/* Dem so tu (tach boi dau cach) bang tieu chi vi tri bat dau tu. */
int countWords(const char *s) {
    int i;
    int count = 0;
    for (i = 0; s[i] != '&#92;0'; i++) {
        if (s[i] != ' ' &amp;&amp; (i == 0 || s[i - 1] == ' ')) {
            count++;
        }
    }
    return count;
}

/* Dem so dai chu so lien nhau (so nguyen khong dau) trong chuoi. */
int countIntegers(const char *s) {
    int i;
    int count = 0;
    for (i = 0; s[i] != '&#92;0'; i++) {
        if (isdigit((unsigned char)s[i]) &amp;&amp;
            (i == 0 || !isdigit((unsigned char)s[i - 1]))) {
            count++;
        }
    }
    return count;
}

int main(void) {
    char rawName[128] = "";
    char trimmed[128] = "";
    char stdName[128] = "";
    char logLine[256] = "";

    if (fgets(rawName, (int)sizeof(rawName), stdin) != NULL) {
        stripNewline(rawName);
    }
    if (fgets(logLine, (int)sizeof(logLine), stdin) != NULL) {
        stripNewline(logLine);
    }

    strcpy(trimmed, rawName);
    trimSafe(trimmed);

    strcpy(stdName, rawName);
    nameStrSafe(stdName);

    printf("RAW_NAME: [%s]&#92;n", rawName);
    printf("TRIMMED:  [%s]&#92;n", trimmed);
    printf("NAME_STD: [%s]&#92;n", stdName);
    printf("NAME_WORDS: %d&#92;n", countWords(stdName));
    printf("LOG_WORDS: %d&#92;n", countWords(logLine));
    printf("LOG_INTEGERS: %d&#92;n", countIntegers(logLine));

    return 0;
}</code></pre>
<p><strong>Why:</strong> <code>memmove</code> handles overlapping regions legally in ISO C11; <code>i &gt;= 0</code> short-circuits before reading <code>s[-1]</code> on empty or all-space strings; searching from <code>ptr</code> instead of <code>s</code> avoids rescanning the clean prefix on every extra space.</p>

<h4>4. Reference <code>q3.c</code></h4>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

void stripNewline(char s[]) {
    int len = (int)strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

/* Thay tat ca lan xuat hien khong chong lan cua subStr trong source bang repStr.
 * Dung memmove an toan cho moi truong hop do dai va kiem tra suc chua cap.
 * Tra ve so lan thay, hoac -1 neu sap tran bo dem. */
int replaceAllSafe(char source[], int cap, const char subStr[], const char repStr[]) {
    int subL = (int)strlen(subStr);
    int repL = (int)strlen(repStr);
    if (subL == 0) {
        return 0;
    }

    int curLen = (int)strlen(source);
    int replaced = 0;
    char *ptr = strstr(source, subStr);

    while (ptr != NULL) {
        if (curLen - subL + repL + 1 &gt; cap) {
            return -1;
        }
        memmove(ptr + repL, ptr + subL, strlen(ptr + subL) + 1);
        for (int i = 0; i &lt; repL; i++) {
            ptr[i] = repStr[i];
        }
        curLen = curLen - subL + repL;
        replaced++;
        ptr = strstr(ptr + repL, subStr);
    }

    return replaced;
}

int main(void) {
    char packet[128] = "";
    char work[128] = "";
    char source[256] = "";
    char subStr[64] = "";
    char repStr[64] = "";

    if (fgets(packet, (int)sizeof(packet), stdin) != NULL) stripNewline(packet);
    if (fgets(source, (int)sizeof(source), stdin) != NULL) stripNewline(source);
    if (fgets(subStr, (int)sizeof(subStr), stdin) != NULL) stripNewline(subStr);
    if (fgets(repStr, (int)sizeof(repStr), stdin) != NULL) stripNewline(repStr);

    /* Sao luu packet truoc khi goi strtok de bao toan ban goc */
    strcpy(work, packet);
    int tokCount = 0;
    char *tok = strtok(work, ":-,");
    while (tok != NULL) {
        tokCount++;
        printf("TOK[%d]: %s&#92;n", tokCount, tok);
        tok = strtok(NULL, ":-,");
    }
    printf("TOKEN_COUNT: %d&#92;n", tokCount);
    printf("ORIGINAL: [%s]&#92;n", packet);

    int firstIdx = -1;
    if (subStr[0] != '&#92;0') {
        char *found = strstr(source, subStr);
        if (found != NULL) {
            firstIdx = (int)(found - source);
        }
    }
    int replaced = replaceAllSafe(source, (int)sizeof(source), subStr, repStr);

    printf("FIRST_INDEX: %d&#92;n", firstIdx);
    printf("REPLACED: %d&#92;n", replaced);
    printf("RESULT: [%s]&#92;n", source);

    return 0;
}</code></pre>
<p><strong>Why:</strong> Backing up <code>packet</code> before <code>strtok</code> keeps the original intact; checking <code>curLen - subL + repL + 1 &gt; cap</code> prevents buffer overflow; <code>memmove</code> + character-by-character copy + resuming at <code>ptr + repL</code> handles every length case and prevents infinite loops on <code>"ok"</code> → <code>"ok_ok"</code>.</p>

<h4>5. Reference <code>q4.c</code></h4>
<pre><code class="language-c">#include &lt;ctype.h&gt;
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

#define MAXN 30
#define MAXLEN 41

void clearLine(void) {
    int c;
    while ((c = getchar()) != '&#92;n' &amp;&amp; c != EOF) {
    }
}

void stripNewline(char s[]) {
    int len = (int)strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

void inputList(char list[][MAXLEN], int n) {
    int i;
    for (i = 0; i &lt; n; i++) {
        if (fgets(list[i], MAXLEN, stdin) != NULL) {
            stripNewline(list[i]);
        } else {
            list[i][0] = '&#92;0';
        }
    }
}

/* So sanh 2 chuoi khong phan biet hoa thuong, chuan ISO C. */
int compareIgnoreCase(const char *a, const char *b) {
    int i = 0;
    while (a[i] != '&#92;0' &amp;&amp; b[i] != '&#92;0') {
        int ca = tolower((unsigned char)a[i]);
        int cb = tolower((unsigned char)b[i]);
        if (ca != cb) {
            return ca - cb;
        }
        i++;
    }
    return tolower((unsigned char)a[i]) - tolower((unsigned char)b[i]);
}

/* Sap xep mang chuoi tang dan khong phan biet hoa thuong (hoa thi pha hoa bang strcmp). */
void sortNames(char list[][MAXLEN], int n) {
    int i, j;
    char temp[MAXLEN];
    for (i = 0; i &lt; n - 1; i++) {
        for (j = i + 1; j &lt; n; j++) {
            int cmp = compareIgnoreCase(list[i], list[j]);
            if (cmp &gt; 0 || (cmp == 0 &amp;&amp; strcmp(list[i], list[j]) &gt; 0)) {
                strcpy(temp, list[i]);
                strcpy(list[i], list[j]);
                strcpy(list[j], temp);
            }
        }
    }
}

void printList(char list[][MAXLEN], int n) {
    int i;
    for (i = 0; i &lt; n; i++) {
        printf("%2d. %-24s (len=%d)&#92;n", i + 1, list[i], (int)strlen(list[i]));
    }
}

int containsIgnoreCase(const char *text, const char *kw) {
    char lowText[MAXLEN];
    char lowKw[MAXLEN];
    int i;

    for (i = 0; text[i] != '&#92;0' &amp;&amp; i &lt; MAXLEN - 1; i++) {
        lowText[i] = (char)tolower((unsigned char)text[i]);
    }
    lowText[i] = '&#92;0';

    for (i = 0; kw[i] != '&#92;0' &amp;&amp; i &lt; MAXLEN - 1; i++) {
        lowKw[i] = (char)tolower((unsigned char)kw[i]);
    }
    lowKw[i] = '&#92;0';

    return strstr(lowText, lowKw) != NULL;
}

int searchKeyword(char list[][MAXLEN], int n, const char *kw) {
    int i;
    int matches = 0;
    for (i = 0; i &lt; n; i++) {
        if (containsIgnoreCase(list[i], kw)) {
            printf("  - %s&#92;n", list[i]);
            matches++;
        }
    }
    return matches;
}

int main(void) {
    char list[MAXN][MAXLEN];
    char keyword[MAXLEN] = "";
    int n = 0;

    if (scanf("%d", &amp;n) != 1 || n &lt; 0 || n &gt; MAXN) {
        return 1;
    }
    clearLine();

    inputList(list, n);
    if (fgets(keyword, MAXLEN, stdin) != NULL) {
        stripNewline(keyword);
    }

    sortNames(list, n);

    puts("=== SORTED LIST ===");
    printList(list, n);
    printf("=== SEARCH: [%s] ===&#92;n", keyword);
    int matches = searchKeyword(list, n, keyword);
    printf("MATCHES: %d&#92;n", matches);

    return 0;
}</code></pre>
<p><strong>Why:</strong> <code>clearLine()</code> removes the newline left by <code>scanf("%d")</code>; writing <code>compareIgnoreCase</code> with <code>tolower((unsigned char)...)</code> works identically on Windows, macOS, and Linux; breaking ties with <code>strcmp</code> guarantees deterministic ordering.</p>

<h4>6. Reference <code>q5.c</code></h4>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;
#include &lt;string.h&gt;

#define MAX_SLIPS 20

void clearLine(void) {
    int c;
    while ((c = getchar()) != '&#92;n' &amp;&amp; c != EOF) {
    }
}

void stripNewline(char s[]) {
    int len = (int)strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

/* Cap phat dong chuoi tom tat "[DEPT/ROOM] YEAR - BORROWER" vua khit tren Heap. */
char *buildSummary(const char *year, const char *dept, const char *room,
                   const char *borrower, int *outBytes) {
    int need = (int)strlen(dept) + (int)strlen(room) +
               (int)strlen(year) + (int)strlen(borrower) + 8;
    char *buf = (char *)calloc((size_t)need, sizeof(char));
    if (buf == NULL) {
        *outBytes = 0;
        return NULL;
    }

    strcpy(buf, "[");
    strcat(buf, dept);
    strcat(buf, "/");
    strcat(buf, room);
    strcat(buf, "] ");
    strcat(buf, year);
    strcat(buf, " - ");
    strcat(buf, borrower);

    *outBytes = need;
    return buf;
}

int main(void) {
    int n = 0;
    if (scanf("%d", &amp;n) != 1 || n &lt; 0 || n &gt; MAX_SLIPS) {
        return 1;
    }
    clearLine();

    char validRooms[MAX_SLIPS][16];
    int validCount = 0;
    int invalidCount = 0;

    for (int i = 0; i &lt; n; i++) {
        char line[128] = "";
        if (fgets(line, (int)sizeof(line), stdin) != NULL) {
            stripNewline(line);
        }

        char year[8] = "";
        char dept[16] = "";
        char room[16] = "";
        char borrower[41] = "";

        int parsed = sscanf(line, "%4[0-9]%8[A-Z]-%10[^,],%40[^&#92;n]",
                            year, dept, room, borrower);

        if (parsed == 4 &amp;&amp; (int)strlen(year) == 4 &amp;&amp;
            dept[0] != '&#92;0' &amp;&amp; room[0] != '&#92;0' &amp;&amp; borrower[0] != '&#92;0') {
            int bytes = 0;
            char *summary = buildSummary(year, dept, room, borrower, &amp;bytes);
            if (summary == NULL) {
                return 1;
            }
            printf("SLIP %d: %s (bytes=%d)&#92;n", i + 1, summary, bytes);
            free(summary);
            summary = NULL;

            strcpy(validRooms[validCount], room);
            validCount++;
        } else {
            printf("SLIP %d: INVALID&#92;n", i + 1);
            invalidCount++;
        }
    }

    printf("VALID: %d | INVALID: %d&#92;n", validCount, invalidCount);

    if (validCount == 0) {
        puts("ROOMS: NONE");
    } else {
        int totalNeed = 1;
        for (int i = 0; i &lt; validCount; i++) {
            totalNeed += (int)strlen(validRooms[i]);
            if (i &gt; 0) {
                totalNeed += 3; /* " | " */
            }
        }
        char *allRooms = (char *)calloc((size_t)totalNeed, sizeof(char));
        if (allRooms == NULL) {
            return 1;
        }
        for (int i = 0; i &lt; validCount; i++) {
            if (i &gt; 0) {
                strcat(allRooms, " | ");
            }
            strcat(allRooms, validRooms[i]);
        }
        printf("ROOMS: %s (bytes=%d)&#92;n", allRooms, totalNeed);
        free(allRooms);
        allRooms = NULL;
    }

    return 0;
}</code></pre>
<p><strong>Why:</strong> Reading a line with <code>fgets</code> and parsing with <code>sscanf</code> scansets isolates malformed records cleanly without desynchronizing subsequent lines; <code>calloc</code> zero-initializes exact-fit Heap buffers so <code>strcat</code> is immediately safe, and every allocation has a matching <code>free</code>.</p>

<h4>7. Reference <code>q6.c</code></h4>
<pre><code class="language-c">#include &lt;ctype.h&gt;
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

#define MAX_LOGS 20
#define TAG_LEN 20

void clearLine(void) {
    int c;
    while ((c = getchar()) != '&#92;n' &amp;&amp; c != EOF) {
    }
}

void stripNewline(char s[]) {
    int len = (int)strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

/* Da sua Loi 1: dung toupper chuan ISO C11 thay cho strupr. */
void toUpperStr(char s[]) {
    for (int i = 0; s[i] != '&#92;0'; i++) {
        s[i] = (char)toupper((unsigned char)s[i]);
    }
}

/* Da sua Loi 3: ghi ro chieu thu hai [TAG_LEN] cho tham so mang chuoi. */
void printTags(char tags[][TAG_LEN], int n) {
    printf("TAGS:");
    for (int i = 0; i &lt; n; i++) {
        printf(" %s", tags[i]);
    }
    printf("&#92;n");
}

int main(void) {
    char targetTag[TAG_LEN] = "";
    char tags[MAX_LOGS][TAG_LEN];
    int n = 0;
    int matchCount = 0;

    if (fgets(targetTag, (int)sizeof(targetTag), stdin) != NULL) {
        /* Da sua Loi 4a: cat bo '&#92;n' va '&#92;r' sau fgets */
        stripNewline(targetTag);
    }
    toUpperStr(targetTag);

    if (scanf("%d", &amp;n) != 1 || n &lt; 0 || n &gt; MAX_LOGS) {
        return 1;
    }
    clearLine();

    for (int i = 0; i &lt; n; i++) {
        char raw[128] = "";
        char work[128] = "";

        if (fgets(raw, (int)sizeof(raw), stdin) != NULL) {
            stripNewline(raw);
        }

        /* Da sua Loi 2: dung strcpy thay vi gan mang bang '=' */
        strcpy(work, raw);

        /* Da sua Loi 6: goi strtok tren ban sao work de bao toan raw */
        char *tokTag = strtok(work, "|");
        char *tokRoom = strtok(NULL, "|");
        if (tokTag == NULL) tokTag = "";
        if (tokRoom == NULL) tokRoom = "";

        char tag[TAG_LEN];
        strncpy(tag, tokTag, TAG_LEN - 1);
        tag[TAG_LEN - 1] = '&#92;0';
        toUpperStr(tag);

        /* Da sua Loi 5: luon dat '&#92;0' sau strncpy */
        char prefix[10];
        memset(prefix, '#', 9);
        prefix[9] = '&#92;0';
        strncpy(prefix, tokRoom, 4);
        prefix[4] = '&#92;0';

        strcpy(tags[i], tag);

        /* Da sua Loi 4b: so sanh bang nhau phai la strcmp(...) == 0 */
        if (strcmp(tag, targetTag) == 0) {
            matchCount++;
        }

        printf("[%d] TAG=%s PREFIX=%s RAW=%s&#92;n", i + 1, tag, prefix, raw);
    }

    printTags(tags, n);
    printf("MATCH_COUNT: %d&#92;n", matchCount);

    return 0;
}</code></pre>
<p><strong>Why:</strong> Replacing <code>strupr</code> with <code>toupper</code>, specifying <code>[TAG_LEN]</code>, using <code>strcpy</code> for array copy, stripping <code>&#92;r&#92;n</code>, running <code>strtok</code> on <code>work</code>, terminating <code>prefix[4] = '&#92;0'</code>, and checking <code>strcmp(...) == 0</code> eliminates all 6 Wave 1 and Wave 2 defects.</p>

<h4>Full grader verification output (<code>SANITIZE=1 bash cham.sh</code>)</h4>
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
  [DAT]  q3-4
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
  [DAT]  q6-4
----------------------------------------
KET QUA: 20/20 test DAT</div>
</details>

<h3>🚀 Extra challenge</h3>
<p>Ready to push past PE pass level toward real backend/systems skill? Try these three harder extensions:</p>
<ol>
<li><strong>CSV parser that preserves empty fields (upgrade to Task 3):</strong> <code>strtok("EQ02::B101", ":")</code> merges <code>::</code> and loses the empty column. Write your own <code>splitKeepEmpty(const char *src, char delim, char out[][41], int maxFields)</code> using <code>strchr</code> that preserves empty fields (so <code>"EQ02::B101"</code> returns 3 fields: <code>"EQ02"</code>, <code>""</code>, <code>"B101"</code>). <strong>Done when:</strong> <code>"a,,b,"</code> returns 4 fields <code>["a", "", "b", ""]</code> and never modifies <code>src</code>.</li>
<li><strong>Case-insensitive <code>replaceAll</code> returning a dynamically grown Heap string (upgrade to Tasks 3 &amp; 5):</strong> Instead of failing when <code>source</code> hits fixed capacity <code>cap</code>, compute the exact final length in a first pass (counting matches), allocate the exact output buffer with <code>calloc</code>, build the replaced string in one <code>O(n)</code> pass without shifting the tail repeatedly, and return the Heap pointer. <strong>Done when:</strong> Replacing <code>"a"</code> with <code>"12345"</code> 100 times succeeds with zero overflow and zero leaks under <code>SANITIZE=1</code>.</li>
<li><strong>Dynamic array of Heap strings <code>char **</code> (upgrade to Task 4):</strong> Instead of wasting unused bytes in fixed <code>char list[30][41]</code>, allocate <code>char **list = calloc(n, sizeof(char *))</code> where each <code>list[i]</code> is allocated to <code>strlen(buf) + 1</code> bytes, sort by swapping <em>only pointers</em> (<code>char *tmp = list[i]</code> — no <code>strcpy</code> needed!), then free every <code>list[i]</code> before freeing <code>list</code>. <strong>Done when:</strong> Output matches <code>tests/q4-1.ans</code>–<code>q4-3.ans</code> byte-for-byte with 0 leaks under <code>SANITIZE=1</code>.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>Even if your daily job is Node.js/TypeScript on <strong>cuongthai.com</strong> or Java/Spring Boot at FPT Software, the string mechanics you just practiced show up everywhere: parsing structured logs and nginx access lines (see <a href="/courses/log-tu-a-den-z">Reading &amp; Mastering Logs A–Z</a>), building URL slugs and input sanitizers without breaking on edge-case whitespace, writing C/C++ firmware for LabFlow's ESP32 IoT nodes (see <a href="/courses/nhung-iot-chuyen-sau">Embedded &amp; IoT In Depth</a>), and auditing native libraries/CVE advisories where buffer overflows live. Notice also how systematic debugging (see <a href="/courses/debug-co-phuong-phap">Debugging Methodically</a>) turned 6 tangled bugs in <code>q6.c</code> into 2 crisp waves.</p>
<p><strong>Three common fresher C / systems interview questions:</strong></p>
<ul>
<li><strong>Q1: What is the difference between <code>char a[] = "abc"</code> and <code>char *p = "abc"</code>, and what happens if you modify index 0 of each?</strong><br><strong>Sample answer:</strong> <code>a</code> is a writable 4-byte array on the stack initialized with a copy of <code>"abc&#92;0"</code>, so <code>a[0] = 'X'</code> is valid and <code>sizeof(a) == 4</code>. <code>p</code> is a pointer (8 bytes on 64-bit) pointing to a string literal in read-only memory, so writing <code>p[0] = 'X'</code> is Undefined Behavior (typically crashes with <code>SIGBUS</code>/<code>SIGSEGV</code>); always declare literal pointers as <code>const char *p</code>.</li>
<li><strong>Q2: Why is <code>gets()</code> removed from C11, and what hidden trap exists in <code>strncpy()</code> and <code>strtok()</code>?</strong><br><strong>Sample answer:</strong> <code>gets()</code> takes no buffer size, making buffer overflow unavoidable on untrusted input; use <code>fgets</code> and strip <code>'&#92;n'</code>. <code>strncpy(dst, src, n)</code> does <em>not</em> null-terminate <code>dst</code> when <code>strlen(src) &gt;= n</code>, so you must set <code>dst[n] = '&#92;0'</code> manually. <code>strtok</code> modifies the input buffer in place by writing <code>'&#92;0'</code> over delimiters and stores static hidden state (neither re-entrant nor thread-safe), so copy the string first or use <code>strtok_r</code> on POSIX.</li>
<li><strong>Q3: Why does a C function signature accept <code>char list[][41]</code> but reject <code>char list[][]</code>, and why can't you pass <code>char list[5][41]</code> to a <code>char **</code> parameter?</strong><br><strong>Sample answer:</strong> A 2D array is laid out flat in row-major order, so the compiler needs the row width (<code>41</code>) to calculate the byte offset of <code>list[i]</code> as <code>base + i * 41</code>. Passing it to <code>char **</code> is a type mismatch: <code>char **</code> expects an array of pointers, whereas <code>char [][41]</code> holds raw characters directly (its decayed type is <code>char (*)[41]</code>).</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Null terminator (<code>'&#92;0'</code>)</span><span class="v">The zero-value byte (ASCII 0, not digit <code>'0'</code> = 48) that marks the end of every valid C string.</span></div>
<div class="kv"><span class="k"><code>strlen</code> vs. <code>sizeof</code></span><span class="v"><code>strlen</code> counts characters up to the first <code>'&#92;0'</code> at runtime; <code>sizeof</code> returns the total allocated byte size of an array (or pointer size for <code>char *</code>).</span></div>
<div class="kv"><span class="k">Scanset (<code>%[...]</code>)</span><span class="v">A <code>scanf</code>/<code>sscanf</code> format rule that reads characters belonging to a specified set (or negated with <code>^</code>) and leaves the stopping character in the input stream.</span></div>
<div class="kv"><span class="k">Buffer overflow</span><span class="v">Writing past the end of a fixed-size <code>char</code> buffer (caused by <code>gets</code>, unchecked <code>strcpy</code>, or unbounded <code>%s</code>), corrupting adjacent memory or enabling security exploits.</span></div>
<div class="kv"><span class="k"><code>memmove</code></span><span class="v">Standard memory-copy function from <code>&lt;string.h&gt;</code> that safely handles overlapping source and destination regions inside the same string buffer.</span></div>
<div class="kv"><span class="k">In-place mutation</span><span class="v">Modifying the caller's existing character array directly (as <code>strtok</code>, <code>lTrimSafe</code>, and <code>replaceAllSafe</code> do) without allocating a new string.</span></div>
<div class="kv"><span class="k">Row-major string array</span><span class="v">A 2D array <code>char list[N][M]</code> stored as one flat block of <code>N × M</code> bytes where every row has fixed capacity <code>M - 1</code> chars plus <code>'&#92;0'</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Every C string is a <code>char</code> array ending with <code>'&#92;0'</code> (rule <code>n + 1</code>); verify raw bytes whenever <code>%s</code> behaves strangely.</li>
<li>Read untrusted lines safely with bounded <code>getchar()</code> loops or <code>fgets</code> + <code>&#92;r&#92;n</code> stripping, always drain leftover <code>'&#92;n'</code> after <code>scanf("%d")</code>, and never use banned <code>gets()</code> or non-standard <code>strupr</code>/<code>strlwr</code>.</li>
<li>Use <code>&lt;string.h&gt;</code> functions instead of operators (<code>strcmp(a, b) == 0</code>, check sign only), back up strings before <code>strtok</code>, manually terminate after <code>strncpy</code>, and use <code>memmove</code> whenever shifting characters inside the same array.</li>
<li>Pass 2D string arrays with explicit row width (<code>char list[][MAXLEN], int n</code>), sort via portable case-insensitive comparisons + 3 <code>strcpy</code> swaps, and allocate runtime-sized strings on the Heap with <code>calloc</code> + <code>free</code>.</li>
<li>Next steps: complete <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-workshop4">Workshop 4</a> on <a href="/code-lab/c?ref=%2Fcourses%2Fprogramming-fundamentals%2Flearn&amp;reflabel=PRF192%20%E2%80%94%20C%C6%A1%20s%E1%BB%9F%20l%E1%BA%ADp%20tr%C3%ACnh">Code Lab C</a>, review <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-quiz">Chapter 9 Quiz</a>, and continue to <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-1-file">Chapter 10 — Files</a> (plus <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-n1-1-debug">N1.1 — Debugging</a> &amp; <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-n1-2-loi-kinh-dien">N1.2 — 10 classic C bugs</a>).</li>
</ul>

<a class="link-card" href="https://en.cppreference.com/w/c" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">cppreference — C Standard Library Reference</span><span class="lc-sub">Official reference for &lt;string.h&gt;, &lt;ctype.h&gt;, &lt;stdio.h&gt;, and &lt;stdlib.h&gt; prototypes, edge cases, and C11 removals such as gets().</span></span>
</a>
<a class="link-card" href="https://en.cppreference.com/w/c/io/fscanf" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">cppreference — scanf / sscanf &amp; Scanset (%[...])</span><span class="lc-sub">Exact rules for width limits (%Ns), scansets (%[0-9], %[^,]), return values, and leftover characters in stdin.</span></span>
</a>
<a class="link-card" href="https://en.cppreference.com/w/c/io/fprintf" target="_blank" rel="noopener">
  <span class="lc-ico">🖨️</span>
  <span class="lc-body"><span class="lc-title">cppreference — printf Format Specifiers</span><span class="lc-sub">Reference for string column width, left-alignment, and maximum-character truncation (such as %-12.12s).</span></span>
</a>
<a class="link-card" href="https://clang.llvm.org/docs/AddressSanitizer.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Clang AddressSanitizer Documentation</span><span class="lc-sub">How -fsanitize=address catches stack/heap string overflows, off-by-one null terminator bugs, and memory leaks at runtime.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Lab thực hành · Chuỗi C, string.h, Nhập an toàn &amp; Mảng chuỗi (Luyện PE)</span>
<h2>Xây bộ xử lý văn bản &amp; log LabFlow bằng C: nhập dòng an toàn, string.h, hàm chuẩn hoá, mảng chuỗi &amp; cứu 6 lỗi kinh điển</h2>
<p class="lead">Ở <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-8">Lab 8</a>, mảng của bạn lưu số và bản ghi <code>struct</code>. Sang Chương 9, bạn chạm tới thứ dữ liệu đời thường nhất mà ngôn ngữ C thật ra <strong>không có kiểu riêng</strong>: <strong>chuỗi (string)</strong> — trong C chỉ là một mảng <code>char</code> tuân theo đúng một thoả thuận mong manh là byte kết thúc <code>'&#92;0'</code> (null terminator — ký tự kết thúc chuỗi). Thoả thuận ấy là trọng tâm của chuẩn đầu ra <strong>CLO8</strong> trong bài thi thực hành PE 85 phút môn PRF192. Trong buổi luyện PE này, bạn sẽ tự tay viết 5 module xử lý văn bản/nhật ký cho LabFlow chấm tự động (<code>q1.c</code>–<code>q5.c</code>), chụp X-quang từng byte chuỗi trong RAM bằng <code>str_probe.c</code>, và giải cứu tệp lọc log đầy 6 lỗi kinh điển Chương 9 của đồng đội qua 2 đợt (<code>q6.c</code>).</p>

<h3>🎬 Bối cảnh</h3>
<p>Hai mục tiêu thực tế dẫn dắt buổi lab này. Thứ nhất, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-final-exam-pe">kỳ thi thực hành PE môn PRF192</a> (85 phút, 30% cột điểm quá trình, chấm bằng máy so khớp từng ký tự output) kiểm tra trực tiếp <strong>CLO8</strong>: mảng <code>char</code> và ký tự kết thúc <code>'&#92;0'</code>, nhập chuỗi an toàn, thư viện <code>&lt;string.h&gt;</code> (<code>strlen</code>, <code>strcpy</code>, <code>strcmp</code>, <code>strcat</code>, <code>strstr</code>, <code>strtok</code>), hàm xử lý chuỗi tự viết, và mảng chuỗi. Thứ hai, ứng dụng console <strong>LabFlow</strong> (đặt phòng lab &amp; mượn thiết bị xuyên suốt lộ trình SWP391) giờ phải xử lý văn bản người dùng gõ tay và log cảm biến thật: phiếu mượn gõ quá dài không được tràn bộ nhớ, tên sinh viên thừa dấu cách và lẫn hoa thường, gói log nhiều dấu phân tách, danh mục thiết bị sắp xếp/tìm kiếm không phân biệt hoa thường, và mã phiếu có cấu trúc ghép thành chuỗi cấp phát động vừa khít trên Heap.</p>
<p>Hãy đọc kỹ toàn bộ bài nền Chương 9 trước khi làm: <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-0a-slides-chuoi-nhap-xuat">9.0a — Slide bài giảng: Chuỗi C, khai báo/khởi tạo, nhập và xuất chuỗi (slide 1–24)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-0b-slides-string-h-mang-chuoi">9.0b — Slide bài giảng: string.h, hàm chuỗi tự viết &amp; mảng chuỗi (slide 25–49)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-1-chuoi">9.1 — Chuỗi là mảng ký tự</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-2-string-h">9.2 — Thư viện string.h</a>. Lưu ý: Chương 9 còn có <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-workshop4">Workshop 4 — Xử lý chuỗi</a> (đổi toàn bộ họ tên sang chữ hoa và kiểm tra đối xứng palindrome); bài lab này <strong>không</strong> lặp lại đề Workshop 4 — hãy làm thêm Workshop 4 riêng trên <a href="/code-lab/c?ref=%2Fcourses%2Fprogramming-fundamentals%2Flearn&amp;reflabel=PRF192%20%E2%80%94%20C%C6%A1%20s%E1%BB%9F%20l%E1%BA%ADp%20tr%C3%ACnh">Code Lab C</a> để luyện thêm tay nghề. Phần lưu danh sách chuỗi lâu dài ra ổ đĩa sẽ học tiếp ở <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-1-file">Chương 10 — Tệp tin</a>. Thời lượng dự kiến: <strong>80–100 phút</strong>.</p>

<div class="callout ok"><p><strong>Liên tưởng đời thường cho những ý khó nhất của Chương 9:</strong></p>
<ul>
<li><strong>Chuỗi C &amp; ký tự <code>'&#92;0'</code> (null terminator — biển báo kết thúc):</strong> Hãy tưởng tượng <strong>một dãy thẻ chữ xếp liền nhau, ngay sau chữ cuối cùng có cắm một tấm biển đỏ "HẾT" (<code>'&#92;0'</code>, giá trị byte bằng 0)</strong>. Mọi hàm trong <code>&lt;string.h&gt;</code> đều đi từng ô cho tới khi đụng tấm biển đỏ đó mới dừng. Quên cắm biển — hoặc cắm nhầm chữ số <code>'0'</code> (mã ASCII 48) — là <code>printf("%s")</code> đi xuyên sang đọc rác của các biến nằm kế bên!</li>
<li><strong><code>strtok</code> phá huỷ chuỗi gốc:</strong> Giống như <strong>cầm kéo cắt thẳng lên tờ hoá đơn gốc tại từng dấu phẩy, dấu hai chấm</strong> để tách thành từng mảnh nhỏ. Cắt xong thì tờ hoá đơn gốc đã nát vụn — nếu lát sau vẫn cần bản gốc nguyên vẹn, bạn bắt buộc phải <strong>photocopy ra bản nháp trước</strong> (<code>strcpy(work, raw)</code>) rồi mới cắt bản nháp.</li>
<li><strong><code>strncpy</code> không tự thêm <code>'&#92;0'</code>:</strong> Giống như <strong>thợ may cắt đúng 4 mét vải rồi quên vắt sổ mép cắt</strong> — sợi vải cứ tuột dài tiếp vào vùng nhớ phía sau cho tới khi tình cờ gặp một byte 0 nào đó. Bạn phải luôn tự tay vắt sổ bằng <code>dest[n] = '&#92;0';</code>.</li>
<li><strong>Scanset <code>%[...]</code> (tập ký tự lọc) của <code>scanf</code>:</strong> Là <strong>một tấm lưới lọc</strong> chỉ cho đúng loại ký tự bạn liệt kê đi qua (như chữ số <code>%[0-9]</code> hay chữ hoa <code>%[A-Z]</code>), còn ký tự đầu tiên không khớp bị giữ nguyên trên mặt lưới (vẫn nằm trong bộ đệm <code>stdin</code>) chờ lượt đọc kế tiếp.</li>
<li><strong>Mảng chuỗi 2 chiều <code>char list[N][M]</code>:</strong> Giống <strong>một tủ gồm <code>N</code> ngăn kéo đồng kích thước, mỗi ngăn rộng đúng <code>M</code> byte</strong> xếp liền mạch trong RAM. <code>list[i]</code> mở nguyên ngăn thứ <code>i</code> (cả một chuỗi cho <code>%s</code>), còn <code>list[i][j]</code> nhặt đúng 1 thẻ chữ bên trong (1 ký tự <code>char</code> cho <code>%c</code>).</li>
</ul></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">NV 1 · q1.c + probe</span><span class="lz-t">Nhập an toàn &amp; X-quang RAM</span><span class="lz-d">Tự viết <code>readLineSafe</code> bằng <code>getchar()</code>, tự viết <code>myStrlen</code>, căn cột <code>%-12.12s</code> + soi từng byte chuỗi trong <code>str_probe.c</code>.</span></div>
<div class="lz-step"><span class="lz-k">NV 2 · q2.c</span><span class="lz-t">Trim, Chuẩn hoá tên &amp; Đếm</span><span class="lz-d">Viết <code>lTrimSafe</code> (<code>memmove</code>), <code>rTrimSafe</code> (chốt <code>i &gt;= 0</code>), <code>trimSafe</code>, <code>nameStrSafe</code>, <code>countWords</code> &amp; <code>countIntegers</code>.</span></div>
<div class="lz-step"><span class="lz-k">NV 3 · q3.c</span><span class="lz-t">strtok &amp; replaceAll</span><span class="lz-d">Sao lưu gói log trước <code>strtok</code>, tính chỉ số <code>strstr</code> bằng phép trừ con trỏ, và viết <code>replaceAllSafe</code> chống tràn/chống lặp vô hạn.</span></div>
<div class="lz-step"><span class="lz-k">NV 4 · q4.c</span><span class="lz-t">Mảng chuỗi 2D &amp; Sắp xếp</span><span class="lz-d">Truyền <code>char list[][41]</code> vào hàm, viết <code>compareIgnoreCase</code> khả chuyển, sắp xếp bằng 3 lệnh <code>strcpy</code> và tìm từ khoá.</span></div>
<div class="lz-step"><span class="lz-k">NV 5 · q5.c</span><span class="lz-t">Scanset &amp; Chuỗi Heap</span><span class="lz-d">Tách mã phiếu bằng <code>%4[0-9]%8[A-Z]-%10[^,],%40[^&#92;n]</code>, cấp phát vừa khít bằng <code>calloc</code>, nối bằng <code>strcat</code> và <code>free</code>.</span></div>
<div class="lz-step"><span class="lz-k">NV 6 · q6.c</span><span class="lz-t">Cứu 6 lỗi (2 Đợt)</span><span class="lz-d">Đợt 1 vá 3 lỗi biên dịch (<code>strupr</code>, <code>=</code>, <code>char[][]</code>); Đợt 2 vá 3 lỗi chạy sai âm thầm (<code>fgets</code> <code>'&#92;n'</code> + <code>strcmp</code>, <code>strncpy</code>, <code>strtok</code>).</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Biểu diễn byte</span><span class="lz-v">Mã ASCII kết thúc bằng <code>'&#92;0'</code> (giá trị 0). Quy tắc <code>n + 1</code>: chuỗi dài <code>n</code> cần mảng tối thiểu <code>n + 1</code> byte; <code>strlen</code> đếm tới byte 0 đầu tiên còn <code>sizeof</code> đo kích thước hộp.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Nhập liệu an toàn</span><span class="lz-v">Vòng <code>getchar()</code> (dùng <code>int c</code>, chặn <code>EOF</code>, vét sạch đuôi), <code>fgets</code> + cắt <code>&#92;r&#92;n</code>, <code>%Ns</code> / scanset <code>%N[...]</code> có giới hạn độ rộng. Cấm dùng <code>gets()</code> đã bị bỏ từ C11.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · string.h &amp; Heap</span><span class="lz-v">Không có toán tử <code>=</code>, <code>==</code>, <code>+</code> — dùng <code>strcpy</code>/<code>strncpy</code>+<code>'&#92;0'</code>, <code>strcmp</code> (kiểm dấu), <code>strcat</code>, <code>strstr</code>, <code>strtok</code> (trên bản sao), <code>memmove</code> (vùng chồng lấn), <code>calloc</code>/<code>free</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Chuỗi xử lý &amp; Bảng</span><span class="lz-v">Ghép tầng hàm sửa tại chỗ (<code>lTrim</code> → <code>rTrim</code> → <code>trim</code> → <code>nameStr</code>), mẫu đếm điểm bắt đầu dải, <code>replaceAll</code>, và mảng phẳng <code>char list[][MAXLEN]</code> sắp xếp/lọc.</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Hoàn thành bài lab này, bạn làm chủ được 5 năng lực cốt lõi của Chương 9 cho kỳ thi PE:</p>
<ul>
<li>Tôi tự viết được hàm đọc dòng an toàn không giới hạn độ dài đầu vào bằng vòng lặp <code>getchar()</code> (dùng <code>int c</code>, chặn <code>EOF</code>, vét sạch phần dư) và <code>fgets</code> + cắt <code>&#92;r&#92;n</code>, căn cột bảng bằng <code>printf("%-12.12s")</code> / <code>puts()</code>, đồng thời phân biệt rõ <code>strlen</code> với <code>sizeof</code> và <code>'&#92;0'</code> với <code>'0'</code> trong RAM.</li>
<li>Tôi viết được trọn bộ hàm chuẩn hoá chuỗi khả chuyển và an toàn mọi ca biên (<code>lTrimSafe</code> dùng <code>memmove</code>, <code>rTrimSafe</code> có chốt <code>i &gt;= 0</code>, <code>trimSafe</code>, <code>nameStrSafe</code> dùng <code>tolower</code>/<code>toupper</code> với <code>(unsigned char)</code>) cùng bộ đếm chuyển tiếp 1 lượt quét (<code>countWords</code>, <code>countIntegers</code>).</li>
<li>Tôi tách được gói tin đa ký tự phân tách bằng <code>strtok</code> mà vẫn bảo toàn chuỗi gốc, đổi con trỏ <code>strstr</code> sang chỉ số bắt đầu từ 0 bằng phép trừ con trỏ, và viết được <code>replaceAllSafe</code> xử lý đúng cả 3 trường hợp độ dài (ngắn hơn, bằng, dài hơn) mà không tràn bộ đệm hay lặp vô hạn.</li>
<li>Tôi khai báo, nhập, truyền tham số (<code>char list[][MAXLEN], int n</code>), sắp xếp (so sánh không phân biệt hoa thường khả chuyển + hoán đổi 3 lệnh <code>strcpy</code>) và tìm kiếm được mảng chuỗi 2 chiều mà không dính bẫy ký tự xuống dòng thừa sau <code>scanf("%d")</code>.</li>
<li>Tôi tách được mã phiếu có cấu trúc bằng scanset <code>sscanf</code> (<code>%[0-9]</code>, <code>%[A-Z]</code>, <code>%[^,]</code>), cấp phát chuỗi động vừa khít trên Heap (<code>calloc</code> + <code>strcat</code> + <code>free</code>), và chẩn đoán sửa dứt điểm 6 lỗi chuỗi C kinh điển cả lúc biên dịch lẫn lúc chạy.</li>
</ul>

<div class="callout ok"><p><strong>Đạt khi (toàn bộ bài lab):</strong></p><ul>
<li>Cả 6 tệp <code>q1.c</code>–<code>q6.c</code> và <code>str_probe.c</code> biên dịch sạch với <code>-std=c11 -Wall -Wextra</code> đạt <strong>0 lỗi và 0 cảnh báo</strong>.</li>
<li>Chạy <code>bash cham.sh</code> trong thư mục <code>khoi-dau/</code> in đúng <code>KET QUA: 20/20 test DAT</code> (bước chọn thêm trên macOS/Linux/WSL: <code>SANITIZE=1 bash cham.sh</code> cũng đạt <code>20/20</code> không có lỗi AddressSanitizer/UBSan nào; người dùng Dev-C++ Windows không bị trừ điểm nếu bỏ qua bước <code>SANITIZE=1</code>).</li>
<li>Sau khi hoàn thành <code>TODO 1B-1</code>, <code>TODO 1B-2a</code> và <code>TODO 1B-2b</code> trong <code>str_probe.c</code>, chạy <code>./str_probe</code> in <code>YES</code> cho cả 4 cờ bất biến: <code>NULL_BYTE_PROVED = YES</code>, <code>HEAP_STRING_OK = YES</code>, <code>STRTOK_MUTATION_PROVED = YES</code>, và <code>FLAT_ARRAY_PROVED = YES</code>.</li>
<li>Không dùng bất kỳ hàm cấm hoặc hàm ngoài chuẩn nào: không <code>gets</code>, không <code>strupr</code>/<code>strlwr</code>, không <code>strcasecmp</code>, không <code>fflush(stdin)</code>, không <code>conio.h</code>, không <code>system("pause")</code>, không <code>%zu</code>/<code>%lld</code>.</li>
</ul></div>

<h3>🧰 Chuẩn bị</h3>
<p>Bạn cần trình biên dịch hỗ trợ C11 (Dev-C++ / MinGW-w64 hoặc VS Code + MinGW-w64 trên Windows, Apple clang qua lệnh <code>gcc</code>/<code>clang</code> trên macOS, hoặc GCC trên Linux). Nếu chưa cài, làm theo <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-0-5-cai-dat-moi-truong">Bài 0.5 — Cài đặt &amp; sử dụng DevC++ / VS Code</a>.</p>
<p class="note-ct"><strong>Môi trường đo thật &amp; lưu ý đa nền tảng:</strong> Mọi lệnh, thông báo lỗi biên dịch và output mong đợi trong bài đều đã được biên dịch và chạy THẬT trên máy soạn (<strong>macOS arm64, Apple clang 21.0.0</strong>, lệnh <code>gcc</code> gọi clang). Có 3 lưu ý quan trọng: (1) Trên Windows Dev-C++/MinGW, các hàm ngoài chuẩn như <code>strupr</code> có thể tình cờ tồn tại trong header cũ và câu chữ báo lỗi của GCC khác với clang — đừng bao giờ dựa vào hàm ngoài chuẩn hay chỉ trông chờ vào cảnh báo trình biên dịch; hãy luôn biên dịch với <code>-std=c11 -Wall -Wextra</code>, chạy <code>cham.sh</code> và đọc kỹ mã; (2) Trong <code>str_probe.c</code>, kích thước con trỏ (<code>sizeof(dyn)</code> và <code>sizeof(ptrs[0])</code>) là <code>8</code> byte trên máy 64-bit (hoặc <code>4</code> byte trên MinGW 32-bit), nên tiêu chí "Đạt khi" chỉ kiểm 4 cờ <code>= YES</code> không phụ thuộc kiến trúc máy; (3) Khi chạy bằng chuyển hướng đầu vào (<code>&lt; tests/q1-1.in</code>), chữ trong tệp đầu vào <em>không</em> tự hiện ra màn hình; khi bạn tự gõ tay trên terminal thì màn hình sẽ hiện thêm cả dòng bạn gõ.</p>
<div class="callout ok"><p><strong><code>SANITIZE=1</code> (AddressSanitizer &amp; UBSan) là gì?</strong> Khi bạn chạy <code>SANITIZE=1 bash cham.sh</code>, máy chấm bật thêm <strong>AddressSanitizer (ASan)</strong> và <strong>UndefinedBehaviorSanitizer (UBSan)</strong> (cờ <code>-fsanitize=address,undefined</code>) — đây là hai công cụ kiểm tra lúc chạy giúp bắt ngay các lỗi tràn mảng, đọc ngoài biên như <code>s[-1]</code>, sao chép chồng lấn hay quên <code>free()</code> gây rò rỉ bộ nhớ Heap. Đây chỉ là <strong>bước kiểm tra nâng cao chọn thêm</strong> trên macOS, Linux hoặc Windows WSL; nếu bạn đang dùng Dev-C++ / MinGW thuần trên Windows không hỗ trợ Sanitizer, chỉ cần chạy <code>bash cham.sh</code> bình thường và <strong>không bị trừ điểm</strong> nếu bỏ qua bước <code>SANITIZE=1</code>.</p></div>

<p><strong>Cây thư mục khởi đầu:</strong></p>
<pre><code class="language-text">khoi-dau/
├── cham.sh
├── q1.c
├── str_probe.c
├── q2.c
├── q3.c
├── q4.c
├── q5.c
├── q6.c
└── tests/
    ├── q1-1.in  q1-1.ans  q1-2.in  q1-2.ans  q1-3.in  q1-3.ans
    ├── q2-1.in  q2-1.ans  q2-2.in  q2-2.ans  q2-3.in  q2-3.ans
    ├── q3-1.in  q3-1.ans  q3-2.in  q3-2.ans  q3-3.in  q3-3.ans  q3-4.in  q3-4.ans
    ├── q4-1.in  q4-1.ans  q4-2.in  q4-2.ans  q4-3.in  q4-3.ans
    ├── q5-1.in  q5-1.ans  q5-2.in  q5-2.ans  q5-3.in  q5-3.ans
    └── q6-1.in  q6-1.ans  q6-2.in  q6-2.ans  q6-3.in  q6-3.ans  q6-4.in  q6-4.ans</code></pre>

<p><strong>Bước 1 — Dựng trọn bộ khởi đầu ngay trên máy bạn</strong> (Terminal trên macOS/Linux hoặc <strong>Git Bash</strong> trên Windows). Chép và chạy MỘT khối lệnh duy nhất dưới đây — nó sẽ tạo thư mục <code>khoi-dau/</code> chứa đầy đủ <code>cham.sh</code>, <code>q1.c</code>–<code>q6.c</code>, <code>str_probe.c</code> và toàn bộ 20 cặp test (<code>.in</code> + <code>.ans</code>):</p>
<pre><code class="language-bash">mkdir -p khoi-dau/tests &amp;&amp; cd khoi-dau
cat &gt; cham.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
# May cham nho kieu PE cho Lab chuong 9 (chay tren macOS / Linux / Git Bash Windows)
# Cach dung:
#   bash cham.sh                -&gt; cham tat ca q1..q6 (chuan C11 + -Wall -Wextra)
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

/* TODO 1: Doc 1 dong toi da maxLen ky tu bang getchar() (dung int c!).
 * - Dung khi gap '&#92;n' hoac EOF.
 * - Bo qua '&#92;r' neu tep du lieu dung CRLF.
 * - Chi luu vao s[i++] khi i &lt; maxLen; cac ky tu vuot qua tang bien dropped
 *   va van doc bo het dong de bo dem sach cho lan doc tiep theo.
 * - Luon gan s[i] = '&#92;0' o cuoi va tra ve dropped. */
int readLineSafe(char s[], int maxLen) {
    (void)maxLen;
    s[0] = '&#92;0';
    return 0;
}

/* TODO 2: Tu viet ham dem do dai chuoi (khong dung strlen, khong dem '&#92;0'). */
int myStrlen(const char *s) {
    (void)s;
    return 0;
}

int main(void) {
    char room[13];
    char item[25];
    char note[31];

    int dropRoom = readLineSafe(room, 12);
    int dropItem = readLineSafe(item, 24);
    int dropNote = readLineSafe(note, 30);

    int lenRoom = myStrlen(room);
    int lenItem = myStrlen(item);
    int lenNote = myStrlen(note);
    int totalDrop = dropRoom + dropItem + dropNote;

    /* TODO 3: In bang theo dung dinh dang (dung puts + printf "%-13s | %-12.12s | %3d | %d&#92;n").
     * Neu truong rong (len == 0), cot PREVIEW in "(empty)", con FULL_* van in []. */
    puts("=== LABFLOW SLIP ===");
    puts("FIELD         | PREVIEW      | LEN | DROPPED");
    puts("--------------+--------------+-----+--------");
    (void)lenRoom; (void)lenItem; (void)lenNote; (void)totalDrop;
    (void)dropRoom; (void)dropItem; (void)dropNote;

    return 0;
}
EOF
cat &gt; str_probe.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;
#include &lt;string.h&gt;

int main(void) {
    /* [1] NULL byte, ma ASCII, strlen vs sizeof */
    char a[15] = "Lab";
    char b[] = "Lab";
    char hidden[4] = {'A', '&#92;0', 'B', '&#92;0'};
    int i;

    puts("=== [1] NULL BYTE &amp; STRLEN VS SIZEOF ===");
    printf("char a[15]=&#92;"Lab&#92;": strlen=%d, sizeof=%d&#92;n", (int)strlen(a), (int)sizeof(a));
    printf("char b[]=&#92;"Lab&#92;"  : strlen=%d, sizeof=%d&#92;n", (int)strlen(b), (int)sizeof(b));
    printf("a ASCII bytes [0..5]:");
    for (i = 0; i &lt; 6; i++) {
        printf(" %d", (int)(unsigned char)a[i]);
    }
    printf("&#92;n");
    printf("hidden &#92;"A&#92;&#92;0B&#92;"  : strlen=%d, sizeof=%d&#92;n", (int)strlen(hidden), (int)sizeof(hidden));
    int nullOk = ((int)strlen(a) == 3 &amp;&amp; (int)sizeof(a) == 15 &amp;&amp;
                  (int)strlen(b) == 3 &amp;&amp; (int)sizeof(b) == 4 &amp;&amp;
                  (int)strlen(hidden) == 1 &amp;&amp; (int)sizeof(hidden) == 4 &amp;&amp;
                  a[0] == 76 &amp;&amp; a[3] == 0);
    printf("NULL_BYTE_PROVED = %s&#92;n&#92;n", nullOk ? "YES" : "NO");

    /* [2] Chuoi dong tren Heap: calloc + strcat + free */
    puts("=== [2] HEAP STRING (CALLOC + STRCAT + FREE) ===");
    const char *p1 = "Lab";
    const char *p2 = "-A204";
    int need = (int)strlen(p1) + (int)strlen(p2) + 1;
    /* TODO 1B-1: Cap phat dyn bang calloc((size_t)need, sizeof(char)), kiem tra != NULL,
     * kiem tra zeroInitOk = (dyn[0] == '&#92;0' &amp;&amp; dyn[need - 1] == '&#92;0'),
     * noi p1 va p2 bang strcat, in dong thong ke, dat heapOk, roi free(dyn); dyn = NULL; */
    char *dyn = NULL;
    int heapOk = 0;
    (void)need;
    printf("HEAP_STRING_OK = %s&#92;n&#92;n", (heapOk &amp;&amp; dyn == NULL) ? "YES" : "NO");

    /* [3] Duoi cu sau strcpy &amp; thiet hai tung byte cua strtok */
    puts("=== [3] STRCPY TAIL &amp; STRTOK BYTE DAMAGE ===");
    char buf[16] = "LabFlow";
    strcpy(buf, "xy");
    printf("After strcpy(buf, &#92;"xy&#92;"): buf=[%s] strlen=%d buf[2]=%d buf[3]='%c'(%d)&#92;n",
           buf, (int)strlen(buf), (int)(unsigned char)buf[2], buf[3], (int)(unsigned char)buf[3]);

    char raw[] = "LAB,A102-OK:3";
    char backup[32] = "";
    char work[32] = "";
    /* TODO 1B-2a: Sao luu raw sang backup va work bang strcpy, roi goi strtok(work, ",-:")
     * de dem tokCount, in work raw bytes [0..13] (byte 0 in '@'), va chung minh backup con nguyen. */
    (void)raw;
    int tokCount = 0;
    int strtokOk = (buf[3] == 'F' &amp;&amp; tokCount == 4 &amp;&amp;
                    strcmp(work, "LAB") == 0 &amp;&amp;
                    work[3] == '&#92;0' &amp;&amp; work[8] == '&#92;0' &amp;&amp; work[11] == '&#92;0' &amp;&amp;
                    strcmp(backup, "LAB,A102-OK:3") == 0);
    printf("STRTOK_MUTATION_PROVED = %s&#92;n&#92;n", strtokOk ? "YES" : "NO");

    /* [4] Mang chuoi 2D phang char[3][16] vs mang con tro const char *[3] */
    puts("=== [4] FLAT 2D STRING ARRAY VS POINTER ARRAY ===");
    char grid[3][16] = {"Uno", "Nano", "Mega"};
    const char *ptrs[3] = {"Uno", "Nano", "Mega"};
    /* TODO 1B-2b: Tinh rowStride = (int)(&amp;grid[1][0] - &amp;grid[0][0]) */
    int rowStride = 0;
    printf("sizeof(grid)=%d sizeof(grid[0])=%d row_stride=%d&#92;n",
           (int)sizeof(grid), (int)sizeof(grid[0]), rowStride);
    printf("sizeof(ptrs)=%d sizeof(ptrs[0])=%d (pointer size on this machine)&#92;n",
           (int)sizeof(ptrs), (int)sizeof(ptrs[0]));
    int flatOk = ((int)sizeof(grid) == 48 &amp;&amp; (int)sizeof(grid[0]) == 16 &amp;&amp;
                  rowStride == 16 &amp;&amp; strcmp(grid[2], ptrs[2]) == 0);
    printf("FLAT_ARRAY_PROVED = %s&#92;n", flatOk ? "YES" : "NO");

    return 0;
}
EOF
cat &gt; q2.c &lt;&lt;'EOF'
#include &lt;ctype.h&gt;
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

void stripNewline(char s[]) {
    int len = (int)strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

/* TODO 1: Cat dau cach o dau chuoi bang memmove (KHONG dung strcpy chong lan!). */
char *lTrimSafe(char s[]) {
    return s;
}

/* TODO 2: Cat dau cach o cuoi chuoi (phai co chot i &gt;= 0 de tranh doc s[-1]). */
char *rTrimSafe(char s[]) {
    return s;
}

/* TODO 3: Goi rTrimSafe(lTrimSafe(s)), roi dung strstr(s, "  ") + memmove nen dau cach thua. */
char *trimSafe(char s[]) {
    return s;
}

/* TODO 4: Doi chuoi sang chu thuong bang tolower((unsigned char)s[i]). */
char *toLowerStr(char s[]) {
    return s;
}

/* TODO 5: Chuan hoa ten = trimSafe + toLowerStr + viet hoa chu cai dau moi tu. */
char *nameStrSafe(char s[]) {
    return s;
}

/* TODO 6: Dem so tu (tach boi ' ') theo tieu chi vi tri bat dau tu. */
int countWords(const char *s) {
    (void)s;
    return 0;
}

/* TODO 7: Dem so dai chu so lien nhau bang isdigit((unsigned char)...). */
int countIntegers(const char *s) {
    (void)s;
    return 0;
}

int main(void) {
    char rawName[128] = "";
    char trimmed[128] = "";
    char stdName[128] = "";
    char logLine[256] = "";

    if (fgets(rawName, (int)sizeof(rawName), stdin) != NULL) {
        stripNewline(rawName);
    }
    if (fgets(logLine, (int)sizeof(logLine), stdin) != NULL) {
        stripNewline(logLine);
    }

    strcpy(trimmed, rawName);
    trimSafe(trimmed);

    strcpy(stdName, rawName);
    nameStrSafe(stdName);

    printf("RAW_NAME: [%s]&#92;n", rawName);
    printf("TRIMMED:  [%s]&#92;n", trimmed);
    printf("NAME_STD: [%s]&#92;n", stdName);
    printf("NAME_WORDS: %d&#92;n", countWords(stdName));
    printf("LOG_WORDS: %d&#92;n", countWords(logLine));
    printf("LOG_INTEGERS: %d&#92;n", countIntegers(logLine));

    return 0;
}
EOF
cat &gt; q3.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

void stripNewline(char s[]) {
    int len = (int)strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

/* TODO 2: Thay tat ca lan xuat hien khong chong lan cua subStr trong source bang repStr.
 * - Neu subStr rong -&gt; tra ve 0 ngay.
 * - Kiem tra curLen - subL + repL + 1 &gt; cap -&gt; tra ve -1 (chong tran bo dem).
 * - Dung memmove(ptr + repL, ptr + subL, strlen(ptr + subL) + 1) de dich phan duoi.
 * - Ghi repStr bang vong for (KHONG dung strcpy ke o cat mat duoi!).
 * - Tim tiep tu ptr + repL (tranh lap vo tan khi repStr chua subStr). */
int replaceAllSafe(char source[], int cap, const char subStr[], const char repStr[]) {
    (void)source;
    (void)cap;
    (void)subStr;
    (void)repStr;
    return 0;
}

int main(void) {
    char packet[128] = "";
    char work[128] = "";
    char source[256] = "";
    char subStr[64] = "";
    char repStr[64] = "";

    if (fgets(packet, (int)sizeof(packet), stdin) != NULL) stripNewline(packet);
    if (fgets(source, (int)sizeof(source), stdin) != NULL) stripNewline(source);
    if (fgets(subStr, (int)sizeof(subStr), stdin) != NULL) stripNewline(subStr);
    if (fgets(repStr, (int)sizeof(repStr), stdin) != NULL) stripNewline(repStr);

    /* TODO 1: Sao luu packet sang work bang strcpy, roi dung strtok(work, ":-,")
     * in tung token "TOK[%d]: %s&#92;n", in "TOKEN_COUNT: %d&#92;n" va "ORIGINAL: [%s]&#92;n". */
    (void)work;
    int tokCount = 0;
    printf("TOKEN_COUNT: %d&#92;n", tokCount);
    printf("ORIGINAL: [%s]&#92;n", packet);

    /* TODO 3: Tim chi so dau tien bang strstr (found - source, hoac -1 neu khong thay),
     * goi replaceAllSafe roi in FIRST_INDEX, REPLACED, RESULT. */
    int firstIdx = -1;
    int replaced = replaceAllSafe(source, (int)sizeof(source), subStr, repStr);

    printf("FIRST_INDEX: %d&#92;n", firstIdx);
    printf("REPLACED: %d&#92;n", replaced);
    printf("RESULT: [%s]&#92;n", source);

    return 0;
}
EOF
cat &gt; q4.c &lt;&lt;'EOF'
#include &lt;ctype.h&gt;
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

#define MAXN 30
#define MAXLEN 41

void clearLine(void) {
    int c;
    while ((c = getchar()) != '&#92;n' &amp;&amp; c != EOF) {
    }
}

void stripNewline(char s[]) {
    int len = (int)strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

/* TODO 1: Doc n dong vao mang 2 chieu list[][MAXLEN] bang fgets + stripNewline. */
void inputList(char list[][MAXLEN], int n) {
    for (int i = 0; i &lt; n; i++) {
        list[i][0] = '&#92;0';
    }
}

/* TODO 2: So sanh a va b khong phan biet hoa thuong bang tolower((unsigned char)...). */
int compareIgnoreCase(const char *a, const char *b) {
    (void)a;
    (void)b;
    return 0;
}

/* TODO 3: Sap xep tang dan theo compareIgnoreCase (neu hoa thi pha hoa bang strcmp &gt; 0).
 * Hoan doi 2 hang bang char temp[MAXLEN] va 3 lenh strcpy. */
void sortNames(char list[][MAXLEN], int n) {
    (void)list;
    (void)n;
}

void printList(char list[][MAXLEN], int n) {
    for (int i = 0; i &lt; n; i++) {
        printf("%2d. %-24s (len=%d)&#92;n", i + 1, list[i], (int)strlen(list[i]));
    }
}

/* TODO 4: Kiem tra text co chua kw khong phan biet hoa thuong (doi ban sao ve chu thuong + strstr). */
int containsIgnoreCase(const char *text, const char *kw) {
    (void)text;
    (void)kw;
    return 0;
}

int searchKeyword(char list[][MAXLEN], int n, const char *kw) {
    int matches = 0;
    for (int i = 0; i &lt; n; i++) {
        if (containsIgnoreCase(list[i], kw)) {
            printf("  - %s&#92;n", list[i]);
            matches++;
        }
    }
    return matches;
}

int main(void) {
    char list[MAXN][MAXLEN];
    char keyword[MAXLEN] = "";
    int n = 0;

    if (scanf("%d", &amp;n) != 1 || n &lt; 0 || n &gt; MAXN) {
        return 1;
    }
    clearLine();

    inputList(list, n);
    if (fgets(keyword, MAXLEN, stdin) != NULL) {
        stripNewline(keyword);
    }

    sortNames(list, n);

    puts("=== SORTED LIST ===");
    printList(list, n);
    printf("=== SEARCH: [%s] ===&#92;n", keyword);
    int matches = searchKeyword(list, n, keyword);
    printf("MATCHES: %d&#92;n", matches);

    return 0;
}
EOF
cat &gt; q5.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;
#include &lt;string.h&gt;

#define MAX_SLIPS 20

void clearLine(void) {
    int c;
    while ((c = getchar()) != '&#92;n' &amp;&amp; c != EOF) {
    }
}

void stripNewline(char s[]) {
    int len = (int)strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

/* TODO 1: Tinh need = strlen(dept) + strlen(room) + strlen(year) + strlen(borrower) + 8,
 * cap phat bang calloc((size_t)need, sizeof(char)), ghep thanh "[DEPT/ROOM] YEAR - BORROWER"
 * bang strcpy + strcat, ghi *outBytes = need va tra ve con tro. */
char *buildSummary(const char *year, const char *dept, const char *room,
                   const char *borrower, int *outBytes) {
    (void)year; (void)dept; (void)room; (void)borrower;
    *outBytes = 0;
    return NULL;
}

int main(void) {
    int n = 0;
    if (scanf("%d", &amp;n) != 1 || n &lt; 0 || n &gt; MAX_SLIPS) {
        return 1;
    }
    clearLine();

    char validRooms[MAX_SLIPS][16];
    int validCount = 0;
    int invalidCount = 0;

    for (int i = 0; i &lt; n; i++) {
        char line[128] = "";
        if (fgets(line, (int)sizeof(line), stdin) != NULL) {
            stripNewline(line);
        }

        /* TODO 2: Dung sscanf voi scanset "%4[0-9]%8[A-Z]-%10[^,],%40[^&#92;n]" tach 4 truong.
         * Kiem tra parsed == 4 &amp;&amp; strlen(year) == 4 va cac truong khong rong.
         * Hop le -&gt; goi buildSummary, in "SLIP %d: %s (bytes=%d)&#92;n", free(summary), luu room.
         * Khong hop le -&gt; in "SLIP %d: INVALID&#92;n" va tang invalidCount. */
        (void)validRooms;
        printf("SLIP %d: INVALID&#92;n", i + 1);
        invalidCount++;
    }

    printf("VALID: %d | INVALID: %d&#92;n", validCount, invalidCount);

    /* TODO 3: Neu validCount == 0 in "ROOMS: NONE".
     * Nguoc lai tinh tong byte can de noi tat ca validRooms cach nhau bang " | " (+1 cho '&#92;0'),
     * cap phat bang calloc, noi bang strcat, in "ROOMS: %s (bytes=%d)&#92;n" roi free(). */
    puts("ROOMS: NONE");

    return 0;
}
EOF
cat &gt; q6.c &lt;&lt;'EOF'
#include &lt;ctype.h&gt;
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

#define MAX_LOGS 20
#define TAG_LEN 20

void clearLine(void) {
    int c;
    while ((c = getchar()) != '&#92;n' &amp;&amp; c != EOF) {
    }
}

/* Chuyen chuoi sang chu hoa */
void toUpperStr(char s[]) {
    strupr(s);
}

/* In danh sach tag tren mot dong */
void printTags(char tags[][], int n) {
    printf("TAGS:");
    for (int i = 0; i &lt; n; i++) {
        printf(" %s", tags[i]);
    }
    printf("&#92;n");
}

int main(void) {
    char targetTag[TAG_LEN] = "";
    char tags[MAX_LOGS][TAG_LEN];
    int n = 0;
    int matchCount = 0;

    fgets(targetTag, (int)sizeof(targetTag), stdin);
    toUpperStr(targetTag);

    if (scanf("%d", &amp;n) != 1 || n &lt; 0 || n &gt; MAX_LOGS) {
        return 1;
    }
    clearLine();

    for (int i = 0; i &lt; n; i++) {
        char raw[128] = "";
        char work[128] = "";

        fgets(raw, (int)sizeof(raw), stdin);

        work = raw;

        char *tokTag = strtok(raw, "|");
        char *tokRoom = strtok(NULL, "|");
        if (tokTag == NULL) tokTag = "";
        if (tokRoom == NULL) tokRoom = "";

        char tag[TAG_LEN];
        strncpy(tag, tokTag, TAG_LEN - 1);
        tag[TAG_LEN - 1] = '&#92;0';
        toUpperStr(tag);

        /* Lay 4 ky tu dau cua ma phong lam khu vuc */
        char prefix[10];
        memset(prefix, '#', 9);
        prefix[9] = '&#92;0';
        strncpy(prefix, tokRoom, 4);

        strcpy(tags[i], tag);

        if (strcmp(tag, targetTag)) {
            matchCount++;
        }

        printf("[%d] TAG=%s PREFIX=%s RAW=%s&#92;n", i + 1, tag, prefix, raw);
    }

    printTags(tags, n);
    printf("MATCH_COUNT: %d&#92;n", matchCount);

    return 0;
}
EOF
cat &gt; tests/q1-1.in &lt;&lt;'EOF'
A204-Lab
Oscilloscope 100MHz
Check probe before class
EOF
cat &gt; tests/q1-1.ans &lt;&lt;'EOF'
=== LABFLOW SLIP ===
FIELD         | PREVIEW      | LEN | DROPPED
--------------+--------------+-----+--------
ROOM          | A204-Lab     |   8 | 0
ITEM          | Oscilloscope |  19 | 0
NOTE          | Check probe  |  24 | 0
FULL_ROOM: [A204-Lab]
FULL_ITEM: [Oscilloscope 100MHz]
FULL_NOTE: [Check probe before class]
STATUS: OK
EOF
cat &gt; tests/q1-2.in &lt;&lt;'EOF'
B101
ESP32 DevKit

EOF
cat &gt; tests/q1-2.ans &lt;&lt;'EOF'
=== LABFLOW SLIP ===
FIELD         | PREVIEW      | LEN | DROPPED
--------------+--------------+-----+--------
ROOM          | B101         |   4 | 0
ITEM          | ESP32 DevKit |  12 | 0
NOTE          | (empty)      |   0 | 0
FULL_ROOM: [B101]
FULL_ITEM: [ESP32 DevKit]
FULL_NOTE: []
STATUS: OK
EOF
cat &gt; tests/q1-3.in &lt;&lt;'EOF'
ROOM-ALPHA-2026-EXTENDED
Digital Logic Analyzer 16-Channel Pro Max
Need extra jumper wires and USB-C power adapter urgently
EOF
cat &gt; tests/q1-3.ans &lt;&lt;'EOF'
=== LABFLOW SLIP ===
FIELD         | PREVIEW      | LEN | DROPPED
--------------+--------------+-----+--------
ROOM          | ROOM-ALPHA-2 |  12 | 12
ITEM          | Digital Logi |  24 | 17
NOTE          | Need extra j |  30 | 26
FULL_ROOM: [ROOM-ALPHA-2]
FULL_ITEM: [Digital Logic Analyzer 1]
FULL_NOTE: [Need extra jumper wires and US]
STATUS: TRUNCATED (total=55)
EOF
cat &gt; tests/q2-1.in &lt;&lt;'EOF'
   nGuYeN   vAn    aNh   
Room102 temp=28 hum=65 err03
EOF
cat &gt; tests/q2-1.ans &lt;&lt;'EOF'
RAW_NAME: [   nGuYeN   vAn    aNh   ]
TRIMMED:  [nGuYeN vAn aNh]
NAME_STD: [Nguyen Van Anh]
NAME_WORDS: 3
LOG_WORDS: 4
LOG_INTEGERS: 4
EOF
cat &gt; tests/q2-2.in &lt;&lt;'EOF'
       
LabFlow status ok no fault
EOF
cat &gt; tests/q2-2.ans &lt;&lt;'EOF'
RAW_NAME: [       ]
TRIMMED:  []
NAME_STD: []
NAME_WORDS: 0
LOG_WORDS: 5
LOG_INTEGERS: 0
EOF
cat &gt; tests/q2-3.in &lt;&lt;'EOF'
fptu
2026
EOF
cat &gt; tests/q2-3.ans &lt;&lt;'EOF'
RAW_NAME: [fptu]
TRIMMED:  [fptu]
NAME_STD: [Fptu]
NAME_WORDS: 1
LOG_WORDS: 1
LOG_INTEGERS: 1
EOF
cat &gt; tests/q3-1.in &lt;&lt;'EOF'
EQ01:A204-OK,cam bien nhiet
check sensor A and sensor B with sensor C
sensor
dev
EOF
cat &gt; tests/q3-1.ans &lt;&lt;'EOF'
TOK[1]: EQ01
TOK[2]: A204
TOK[3]: OK
TOK[4]: cam bien nhiet
TOKEN_COUNT: 4
ORIGINAL: [EQ01:A204-OK,cam bien nhiet]
FIRST_INDEX: 6
REPLACED: 3
RESULT: [check dev A and dev B with dev C]
EOF
cat &gt; tests/q3-2.in &lt;&lt;'EOF'
EQ02::B101--WARN,pin yeu
status ok then ok
ok
ok_ok
EOF
cat &gt; tests/q3-2.ans &lt;&lt;'EOF'
TOK[1]: EQ02
TOK[2]: B101
TOK[3]: WARN
TOK[4]: pin yeu
TOKEN_COUNT: 4
ORIGINAL: [EQ02::B101--WARN,pin yeu]
FIRST_INDEX: 7
REPLACED: 2
RESULT: [status ok_ok then ok_ok]
EOF
cat &gt; tests/q3-3.in &lt;&lt;'EOF'
:--,
LabFlow device ready
error
FIXED
EOF
cat &gt; tests/q3-3.ans &lt;&lt;'EOF'
TOKEN_COUNT: 0
ORIGINAL: [:--,]
FIRST_INDEX: -1
REPLACED: 0
RESULT: [LabFlow device ready]
EOF
cat &gt; tests/q3-4.in &lt;&lt;'EOF'
EQ04:C100-OVF,bo dem day
x x x x x
x
0123456789_0123456789_0123456789_0123456789_0123456789_01234
EOF
cat &gt; tests/q3-4.ans &lt;&lt;'EOF'
TOK[1]: EQ04
TOK[2]: C100
TOK[3]: OVF
TOK[4]: bo dem day
TOKEN_COUNT: 4
ORIGINAL: [EQ04:C100-OVF,bo dem day]
FIRST_INDEX: 0
REPLACED: -1
RESULT: [0123456789_0123456789_0123456789_0123456789_0123456789_01234 0123456789_0123456789_0123456789_0123456789_0123456789_01234 0123456789_0123456789_0123456789_0123456789_0123456789_01234 0123456789_0123456789_0123456789_0123456789_0123456789_01234 x]
EOF
cat &gt; tests/q4-1.in &lt;&lt;'EOF'
5
oscilloscope
Arduino Uno
Breadboard
arduino nano
HDMI Cable
arduino
EOF
cat &gt; tests/q4-1.ans &lt;&lt;'EOF'
=== SORTED LIST ===
 1. arduino nano             (len=12)
 2. Arduino Uno              (len=11)
 3. Breadboard               (len=10)
 4. HDMI Cable               (len=10)
 5. oscilloscope             (len=12)
=== SEARCH: [arduino] ===
  - arduino nano
  - Arduino Uno
MATCHES: 2
EOF
cat &gt; tests/q4-2.in &lt;&lt;'EOF'
6
Hong
lab a
Nghia
Hoang
Lab A
Nam
esp32
EOF
cat &gt; tests/q4-2.ans &lt;&lt;'EOF'
=== SORTED LIST ===
 1. Hoang                    (len=5)
 2. Hong                     (len=4)
 3. Lab A                    (len=5)
 4. lab a                    (len=5)
 5. Nam                      (len=3)
 6. Nghia                    (len=5)
=== SEARCH: [esp32] ===
MATCHES: 0
EOF
cat &gt; tests/q4-3.in &lt;&lt;'EOF'
1
Multimeter Pro
PRO
EOF
cat &gt; tests/q4-3.ans &lt;&lt;'EOF'
=== SORTED LIST ===
 1. Multimeter Pro           (len=14)
=== SEARCH: [PRO] ===
  - Multimeter Pro
MATCHES: 1
EOF
cat &gt; tests/q5-1.in &lt;&lt;'EOF'
3
2026SE-A204,Nguyen Van An
2025AI-B101,Tran Thi Binh
2026IOT-C305,Le Duc Minh
EOF
cat &gt; tests/q5-1.ans &lt;&lt;'EOF'
SLIP 1: [SE/A204] 2026 - Nguyen Van An (bytes=31)
SLIP 2: [AI/B101] 2025 - Tran Thi Binh (bytes=31)
SLIP 3: [IOT/C305] 2026 - Le Duc Minh (bytes=30)
VALID: 3 | INVALID: 0
ROOMS: A204 | B101 | C305 (bytes=19)
EOF
cat &gt; tests/q5-2.in &lt;&lt;'EOF'
4
2026SE-A204,Pham Minh Chau
2026se-A204,Invalid Lowercase Dept
2026AI_B202,Missing Dash
2026CS-D108,Vu Tuan Hai
EOF
cat &gt; tests/q5-2.ans &lt;&lt;'EOF'
SLIP 1: [SE/A204] 2026 - Pham Minh Chau (bytes=32)
SLIP 2: INVALID
SLIP 3: INVALID
SLIP 4: [CS/D108] 2026 - Vu Tuan Hai (bytes=29)
VALID: 2 | INVALID: 2
ROOMS: A204 | D108 (bytes=12)
EOF
cat &gt; tests/q5-3.in &lt;&lt;'EOF'
2
26SE-A204,Short Year
BADFORMAT
EOF
cat &gt; tests/q5-3.ans &lt;&lt;'EOF'
SLIP 1: INVALID
SLIP 2: INVALID
VALID: 0 | INVALID: 2
ROOMS: NONE
EOF
cat &gt; tests/q6-1.in &lt;&lt;'EOF'
warn
3
warn|A204-LAB|Temp high
info|B101-KIT|Device returned
WARN|C305-IOT|Battery low
EOF
cat &gt; tests/q6-1.ans &lt;&lt;'EOF'
[1] TAG=WARN PREFIX=A204 RAW=warn|A204-LAB|Temp high
[2] TAG=INFO PREFIX=B101 RAW=info|B101-KIT|Device returned
[3] TAG=WARN PREFIX=C305 RAW=WARN|C305-IOT|Battery low
TAGS: WARN INFO WARN
MATCH_COUNT: 2
EOF
cat &gt; tests/q6-2.in &lt;&lt;'EOF'
ERR
2
info|D200-NET|Link up
warn|A105-PWR|Voltage dip
EOF
cat &gt; tests/q6-2.ans &lt;&lt;'EOF'
[1] TAG=INFO PREFIX=D200 RAW=info|D200-NET|Link up
[2] TAG=WARN PREFIX=A105 RAW=warn|A105-PWR|Voltage dip
TAGS: INFO WARN
MATCH_COUNT: 0
EOF
cat &gt; tests/q6-3.in &lt;&lt;'EOF'
info
2
INFO|L1|Short room code
info|LAB99|Long room code
EOF
cat &gt; tests/q6-3.ans &lt;&lt;'EOF'
[1] TAG=INFO PREFIX=L1 RAW=INFO|L1|Short room code
[2] TAG=INFO PREFIX=LAB9 RAW=info|LAB99|Long room code
TAGS: INFO INFO
MATCH_COUNT: 2
EOF
printf 'warn&#92;r&#92;n2&#92;r&#92;nwarn|A204-LAB|CRLF line one&#92;r&#92;ninfo|B101-KIT|CRLF line two&#92;r&#92;n' &gt; tests/q6-4.in
cat &gt; tests/q6-4.ans &lt;&lt;'EOF'
[1] TAG=WARN PREFIX=A204 RAW=warn|A204-LAB|CRLF line one
[2] TAG=INFO PREFIX=B101 RAW=info|B101-KIT|CRLF line two
TAGS: WARN INFO
MATCH_COUNT: 1
EOF</code></pre>

<div class="callout warn"><p><strong>Dành cho bạn dùng Windows không có Git Bash (Dev-C++ / Command Prompt / PowerShell):</strong> Tạo thư mục <code>khoi-dau</code> và thư mục con <code>khoi-dau&#92;tests</code>, rồi mở Dev-C++ hoặc Notepad tạo lần lượt từng tệp <code>.c</code>, <code>.in</code>, <code>.ans</code> bằng cách dán nguyên nội dung nằm giữa mỗi cặp <code>cat &gt; tên-tệp &lt;&lt;'EOF'</code> và <code>EOF</code> ở trên (riêng <code>tests&#92;q6-4.in</code>, hãy gõ 4 dòng <code>warn</code>, <code>2</code>, <code>warn|A204-LAB|CRLF line one</code>, <code>info|B101-KIT|CRLF line two</code> trong Notepad — Notepad trên Windows tự lưu dấu xuống dòng CRLF <code>&#92;r&#92;n</code>). Biên dịch từng bài bằng <code>gcc -std=c11 -Wall -Wextra -o q1.exe q1.c</code> và chạy thử trong Command Prompt bằng <code>q1.exe &lt; tests&#92;q1-1.in</code>, rồi so từng ký tự và dấu cách với tệp <code>tests&#92;q1-1.ans</code>.</p></div>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Đọc dòng an toàn (<code>q1.c</code>) &amp; chụp X-quang bộ nhớ chuỗi (<code>str_probe.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Slide 4–12 và 21–23 của <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-0a-slides-chuoi-nhap-xuat">Bài 9.0a</a> giảng phần nền móng nhất của chuỗi C: quy tắc <code>n + 1</code>, lý do <code>gets()</code> bị xoá khỏi chuẩn C11, cách tự viết hàm đọc dòng có chặn tràn <code>getstr</code> bằng <code>getchar()</code>, và cách dùng bộ chỉnh độ rộng/cắt ngắn của <code>printf</code> (<code>%-12.12s</code>) cùng <code>puts()</code>. Phần 1A áp dụng ngay vào trình đọc phiếu mượn thiết bị LabFlow; Phần 1B giúp bạn nhìn tận mắt mã ASCII, chuỗi Heap, thiệt hại từng byte của <code>strtok</code> và bố trí phẳng của mảng chuỗi 2D trong RAM.</p>

<p><strong>Phần 1A — Hoàn thành <code>q1.c</code>:</strong> Đọc 3 dòng từ <code>stdin</code> tương ứng một phiếu mượn LabFlow vào 3 mảng cố định: <code>char room[13]</code> (tối đa 12 ký tự), <code>char item[25]</code> (tối đa 24 ký tự) và <code>char note[31]</code> (tối đa 30 ký tự).</p>
<ol>
<li>Tự viết <code>int readLineSafe(char s[], int maxLen)</code> bằng <code>getchar()</code> dùng biến <strong><code>int c</code></strong> (KHÔNG dùng <code>char c</code> — slide 23 đã giải thích vì sao <code>EOF</code> có thể trùng với một byte thật). Dừng khi gặp <code>'&#92;n'</code> hoặc <code>EOF</code>, bỏ qua <code>'&#92;r'</code> (để chạy sạch trên tệp CRLF của Windows), chỉ ghi vào <code>s[i++]</code> khi <code>i &lt; maxLen</code>; các ký tự vượt quá thì tăng <code>dropped</code> nhưng vẫn đọc vét sạch hết dòng để bộ đệm sạch cho lượt đọc sau. Luôn đặt <code>s[i] = '&#92;0'</code> ở cuối và trả về <code>dropped</code>.</li>
<li>Tự viết <code>int myStrlen(const char *s)</code> bằng vòng lặp đếm tới khi <code>s[len] == '&#92;0'</code> (không gọi <code>strlen</code>).</li>
<li>In bảng báo cáo dùng <code>puts()</code> cho 3 dòng tiêu đề và <code>printf("%-13s | %-12.12s | %3d | %d&#92;n", ...)</code> cho từng hàng. Nếu trường rỗng (<code>len == 0</code>), cột <code>PREVIEW</code> in <code>(empty)</code> nhưng dòng <code>FULL_*</code> vẫn in <code>[]</code>. Kết thúc bằng <code>STATUS: OK</code> nếu tổng ký tự bị cắt bằng <code>0</code>, ngược lại in <code>STATUS: TRUNCATED (total=%d)</code>.</li>
</ol>

<p><strong>Dữ liệu vào mẫu (<code>tests/q1-1.in</code> — phiếu chuẩn có dấu cách):</strong></p>
<pre><code class="language-text">A204-Lab
Oscilloscope 100MHz
Check probe before class</code></pre>
<p><strong>Output mong đợi (<code>tests/q1-1.ans</code>):</strong></p>
<div class="out">=== LABFLOW SLIP ===
FIELD         | PREVIEW      | LEN | DROPPED
--------------+--------------+-----+--------
ROOM          | A204-Lab     |   8 | 0
ITEM          | Oscilloscope |  19 | 0
NOTE          | Check probe  |  24 | 0
FULL_ROOM: [A204-Lab]
FULL_ITEM: [Oscilloscope 100MHz]
FULL_NOTE: [Check probe before class]
STATUS: OK</div>

<p><strong>Dữ liệu vào mẫu (<code>tests/q1-3.in</code> — cả 3 dòng đều vượt sức chứa mảng):</strong></p>
<pre><code class="language-text">ROOM-ALPHA-2026-EXTENDED
Digital Logic Analyzer 16-Channel Pro Max
Need extra jumper wires and USB-C power adapter urgently</code></pre>
<p><strong>Output mong đợi (<code>tests/q1-3.ans</code>):</strong></p>
<div class="out">=== LABFLOW SLIP ===
FIELD         | PREVIEW      | LEN | DROPPED
--------------+--------------+-----+--------
ROOM          | ROOM-ALPHA-2 |  12 | 12
ITEM          | Digital Logi |  24 | 17
NOTE          | Need extra j |  30 | 26
FULL_ROOM: [ROOM-ALPHA-2]
FULL_ITEM: [Digital Logic Analyzer 1]
FULL_NOTE: [Need extra jumper wires and US]
STATUS: TRUNCATED (total=55)</div>

<p><strong>Phần 1B — Hoàn thành <code>str_probe.c</code> (chụp X-quang RAM):</strong> Trước khi chạy, hãy tự đoán ra giấy xem <code>strlen("A&#92;0B")</code>, <code>sizeof("A&#92;0B")</code>, và ký tự <code>buf[3]</code> sau khi gọi <code>strcpy(buf, "xy")</code> đè lên <code>"LabFlow"</code> sẽ bằng bao nhiêu. Sau đó hoàn thành <code>TODO 1B-1</code> (cấp phát Heap bằng <code>calloc</code> + <code>strcat</code> + <code>free</code>), <code>TODO 1B-2a</code> (sao lưu trước <code>strtok</code> + in từng byte thay <code>0</code> bằng <code>@</code>), và <code>TODO 1B-2b</code> (đo bước nhảy hàng của mảng 2D phẳng). Biên dịch và chạy:</p>
<pre><code class="language-bash">bash cham.sh q1
gcc -std=c11 -Wall -Wextra -o str_probe str_probe.c &amp;&amp; ./str_probe</code></pre>
<p><strong>Output mong đợi của <code>./str_probe</code> (đo trên máy soạn macOS arm64, Apple clang 21.0.0 — máy bạn dùng MinGW 32-bit sẽ thấy <code>sizeof(dyn_ptr)</code> và <code>sizeof(ptrs[0])</code> bằng <code>4</code> thay vì <code>8</code>):</strong></p>
<div class="out">=== [1] NULL BYTE &amp; STRLEN VS SIZEOF ===
char a[15]="Lab": strlen=3, sizeof=15
char b[]="Lab"  : strlen=3, sizeof=4
a ASCII bytes [0..5]: 76 97 98 0 0 0
hidden "A&#92;0B"  : strlen=1, sizeof=4
NULL_BYTE_PROVED = YES

=== [2] HEAP STRING (CALLOC + STRCAT + FREE) ===
dyn=[Lab-A204] strlen=8 need=9 sizeof(dyn_ptr)=8
HEAP_STRING_OK = YES

=== [3] STRCPY TAIL &amp; STRTOK BYTE DAMAGE ===
After strcpy(buf, "xy"): buf=[xy] strlen=2 buf[2]=0 buf[3]='F'(70)
After strtok(work, ",-:"): tokens=4 | printf(work)=[LAB] | backup=[LAB,A102-OK:3]
work raw bytes [0..13]: LAB@A102@OK@3@
STRTOK_MUTATION_PROVED = YES

=== [4] FLAT 2D STRING ARRAY VS POINTER ARRAY ===
sizeof(grid)=48 sizeof(grid[0])=16 row_stride=16
sizeof(ptrs)=24 sizeof(ptrs[0])=8 (pointer size on this machine)
FLAT_ARRAY_PROVED = YES</div>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q1</code> báo <code>3/3 test DAT</code> với 0 cảnh báo, và <code>./str_probe</code> in <code>YES</code> cho cả 4 cờ bất biến (<code>NULL_BYTE_PROVED</code>, <code>HEAP_STRING_OK</code>, <code>STRTOK_MUTATION_PROVED</code>, <code>FLAT_ARRAY_PROVED</code>). <strong>Lưu ý chấm Phần 1B:</strong> bốn cờ <code>= YES</code> là tiêu chí chấm; các dòng thống kê bạn tự in trong <code>TODO 1B-1</code> và <code>TODO 1B-2a</code> (như <code>dyn=[...]</code> hay <code>After strtok(...)</code>) chỉ để tham khảo và tự quan sát RAM, <strong>không cần khớp từng chữ</strong>.</p>

<h4>Nhiệm vụ 2 — Cắt dấu cách an toàn, chuẩn hoá tên &amp; đếm chuyển tiếp (<code>q2.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Slide 35–41 của <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-0b-slides-string-h-mang-chuoi">Bài 9.0b</a> dựng một kim tự tháp 4 hàm tự viết (<code>lTrim</code> → <code>rTrim</code> → <code>trim</code> → <code>nameStr</code>) cộng 2 bài đếm cực hay ra thi PE (<code>countWords</code> và <code>countIntegers</code>). Chính slide cũng phơi bày 2 lỗi thật trong mã giáo trình cũ: <code>strcpy</code> chồng lấn trong <code>lTrim</code> bị giết bởi <code>SIGTRAP</code> trên macOS (vá bằng <code>memmove</code>), và <code>rTrim</code> thiếu chốt <code>i &gt;= 0</code> sẽ đọc ngoài mảng <code>s[-1]</code> khi gặp chuỗi rỗng hoặc toàn dấu cách.</p>
<p><strong>Đặc tả:</strong> Đọc 2 dòng bằng <code>fgets</code> + <code>stripNewline</code>: dòng 1 là tên người mượn gõ lộn xộn (<code>rawName</code>), dòng 2 là dòng log cảm biến (<code>logLine</code>). Hoàn thành đủ 7 hàm trong <code>q2.c</code>:</p>
<ol>
<li><code>lTrimSafe(char s[])</code>: đếm số dấu cách <code>' '</code> ở đầu, rồi dời phần còn lại sang trái bằng <code>memmove(s, s + i, strlen(s + i) + 1)</code> (tuyệt đối không dùng <code>strcpy</code> chồng lấn).</li>
<li><code>rTrimSafe(char s[])</code>: bắt đầu từ <code>int i = (int)strlen(s) - 1;</code>, lặp <code>while (i &gt;= 0 &amp;&amp; s[i] == ' ') i--;</code> rồi gắn <code>s[i + 1] = '&#92;0';</code>.</li>
<li><code>trimSafe(char s[])</code>: gọi <code>rTrimSafe(lTrimSafe(s));</code>, rồi lặp chừng nào <code>char *ptr = strstr(s, "  ")</code> khác <code>NULL</code> thì xoá bớt 1 dấu cách bằng <code>memmove(ptr, ptr + 1, strlen(ptr + 1) + 1)</code> và tìm tiếp ngay từ <code>ptr</code>.</li>
<li><code>toLowerStr(char s[])</code>: vòng lặp khả chuyển dùng <code>(char)tolower((unsigned char)s[i])</code> (không dùng <code>strlwr</code> ngoài chuẩn).</li>
<li><code>nameStrSafe(char s[])</code>: gọi <code>trimSafe(s)</code>, <code>toLowerStr(s)</code>, tính <code>int len = (int)strlen(s)</code> đúng 1 lần trước vòng lặp, rồi viết hoa vị trí <code>i</code> khi <code>i == 0 || s[i - 1] == ' '</code> bằng <code>toupper((unsigned char)s[i])</code>.</li>
<li><code>countWords(const char *s)</code> &amp; <code>countIntegers(const char *s)</code>: đếm số <em>vị trí bắt đầu dải</em> — <code>s[i] != ' ' &amp;&amp; (i == 0 || s[i - 1] == ' ')</code> cho số từ, và <code>isdigit((unsigned char)s[i]) &amp;&amp; (i == 0 || !isdigit((unsigned char)s[i - 1]))</code> cho dải chữ số (nhờ vậy <code>"2026"</code> được đếm là <code>1</code> số nguyên chứ không phải <code>4</code>!).</li>
</ol>

<p><strong>Dữ liệu vào mẫu (<code>tests/q2-1.in</code>):</strong></p>
<pre><code class="language-text">   nGuYeN   vAn    aNh   
Room102 temp=28 hum=65 err03</code></pre>
<p><strong>Output mong đợi (<code>tests/q2-1.ans</code>):</strong></p>
<div class="out">RAW_NAME: [   nGuYeN   vAn    aNh   ]
TRIMMED:  [nGuYeN vAn aNh]
NAME_STD: [Nguyen Van Anh]
NAME_WORDS: 3
LOG_WORDS: 4
LOG_INTEGERS: 4</div>

<p><strong>Dữ liệu ca biên (<code>tests/q2-2.in</code> — tên toàn dấu cách &amp; log không có chữ số):</strong></p>
<pre><code class="language-text">       
LabFlow status ok no fault</code></pre>
<p><strong>Output mong đợi (<code>tests/q2-2.ans</code>):</strong></p>
<div class="out">RAW_NAME: [       ]
TRIMMED:  []
NAME_STD: []
NAME_WORDS: 0
LOG_WORDS: 5
LOG_INTEGERS: 0</div>

<pre><code class="language-bash">bash cham.sh q2</code></pre>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q2</code> báo <code>3/3 test DAT</code> với 0 cảnh báo (bước chọn thêm trên macOS/Linux/WSL: vượt qua <code>SANITIZE=1</code> để xác nhận không đọc ngoài mảng <code>s[-1]</code> ở <code>q2-2</code> và không có hành vi không xác định của <code>strcpy</code> chồng lấn; người dùng Dev-C++ không bị trừ điểm nếu bỏ qua bước này).</p>

<h4>Nhiệm vụ 3 — Tách log bảo toàn gốc với <code>strtok</code> &amp; thay thế chuỗi con <code>replaceAllSafe</code> (<code>q3.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Slide 32, 33 và 42 của <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-0b-slides-string-h-mang-chuoi">Bài 9.0b</a> dạy hai công cụ mạnh nhưng dễ bẫy nhất của <code>&lt;string.h&gt;</code>: <code>strtok</code> (ghi đè <code>'&#92;0'</code> trực tiếp lên chuỗi gốc và gộp các dấu phân tách liền nhau) và <code>strstr</code> kết hợp thay thế mọi lần xuất hiện của chuỗi con qua đủ 3 trường hợp độ dài (<code>repL &lt; subL</code>, <code>repL == subL</code>, <code>repL &gt; subL</code>).</p>
<p><strong>Đặc tả:</strong> Đọc 4 dòng: <code>packet</code> (gói log ngăn bởi <code>':'</code>, <code>'-'</code> hoặc <code>','</code>), <code>source</code> (câu mô tả), <code>subStr</code> (chuỗi con cần tìm) và <code>repStr</code> (chuỗi thay thế).</p>
<ol>
<li><strong>Tách token an toàn:</strong> Sao lưu <code>packet</code> sang <code>work</code> bằng <code>strcpy</code> <em>trước khi</em> gọi <code>strtok(work, ":-,")</code>. In từng token dạng <code>TOK[1]: ...</code>, rồi in <code>TOKEN_COUNT: %d</code> và <code>ORIGINAL: [%s]</code> (chứng minh <code>packet</code> gốc vẫn còn nguyên vẹn). Chú ý: các dấu phân tách liền nhau như <code>"::"</code> hay <code>"--"</code> không sinh token rỗng, và chuỗi toàn dấu phân tách trả về <code>TOKEN_COUNT: 0</code>.</li>
<li><strong>Tìm chỉ số đầu tiên:</strong> Dùng <code>strstr(source, subStr)</code> (khi <code>subStr</code> khác rỗng) rồi đổi địa chỉ sang chỉ số bằng phép trừ con trỏ <code>(int)(found - source)</code>, hoặc <code>-1</code> nếu không tìm thấy.</li>
<li><strong>Cài đặt <code>replaceAllSafe(char source[], int cap, const char subStr[], const char repStr[])</code>:</strong>
  <ul>
  <li>Chặn <code>subL == 0</code> → trả về <code>0</code> ngay (tránh lặp vô hạn khi chuỗi tìm bị rỗng).</li>
  <li>Trước mỗi lần thay, kiểm tra sức chứa: nếu <code>curLen - subL + repL + 1 &gt; cap</code> thì dừng an toàn và trả về <code>-1</code>. Khi <code>replaceAllSafe</code> trả <code>-1</code>, <code>main</code> in <code>REPLACED: -1</code> còn <code>RESULT</code> giữ nguyên phần đã thay thành công trước lúc sắp tràn (được kiểm trực tiếp bởi <code>tests/q3-4.in</code>).</li>
  <li>Dịch phần đuôi bằng <code>memmove(ptr + repL, ptr + subL, strlen(ptr + subL) + 1)</code> — chạy chuẩn cho cả 3 trường hợp ngắn hơn, bằng nhau và dài hơn mà không cần mảng tạm thứ hai!</li>
  <li>Ghi <code>repStr</code> từng ký tự bằng vòng <code>for</code> (<strong>tuyệt đối không</strong> gọi <code>strcpy(ptr, repStr)</code> kẻo ghi byte <code>'&#92;0'</code> cắt cụt phần đuôi!).</li>
  <li>Tìm lần kế tiếp từ <code>ptr + repL</code> (<strong>không</strong> quay lại tìm từ đầu <code>source</code> — nếu không, ca <code>"ok"</code> → <code>"ok_ok"</code> ở <code>q3-2</code> sẽ treo vĩnh viễn!).</li>
  </ul>
</li>
</ol>

<p><strong>Dữ liệu vào mẫu (<code>tests/q3-1.in</code> — chuỗi thay thế ngắn hơn):</strong></p>
<pre><code class="language-text">EQ01:A204-OK,cam bien nhiet
check sensor A and sensor B with sensor C
sensor
dev</code></pre>
<p><strong>Output mong đợi (<code>tests/q3-1.ans</code>):</strong></p>
<div class="out">TOK[1]: EQ01
TOK[2]: A204
TOK[3]: OK
TOK[4]: cam bien nhiet
TOKEN_COUNT: 4
ORIGINAL: [EQ01:A204-OK,cam bien nhiet]
FIRST_INDEX: 6
REPLACED: 3
RESULT: [check dev A and dev B with dev C]</div>

<p><strong>Dữ liệu ca bẫy (<code>tests/q3-2.in</code> — dấu phân tách liền nhau + thay dài hơn tự chứa mẫu cũ <code>"ok"</code> → <code>"ok_ok"</code>):</strong></p>
<pre><code class="language-text">EQ02::B101--WARN,pin yeu
status ok then ok
ok
ok_ok</code></pre>
<p><strong>Output mong đợi (<code>tests/q3-2.ans</code>):</strong></p>
<div class="out">TOK[1]: EQ02
TOK[2]: B101
TOK[3]: WARN
TOK[4]: pin yeu
TOKEN_COUNT: 4
ORIGINAL: [EQ02::B101--WARN,pin yeu]
FIRST_INDEX: 7
REPLACED: 2
RESULT: [status ok_ok then ok_ok]</div>

<p><strong>Dữ liệu thử chặn tràn bộ đệm (<code>tests/q3-4.in</code> — 5 chữ <code>"x"</code> thay bằng chuỗi 60 ký tự trong mảng <code>char source[256]</code>: 4 lần đầu vừa khít 245 ký tự, lần thứ 5 cần 305 byte &gt; 256 → dừng và trả <code>-1</code>):</strong></p>
<pre><code class="language-text">EQ04:C100-OVF,bo dem day
x x x x x
x
0123456789_0123456789_0123456789_0123456789_0123456789_01234</code></pre>
<p><strong>Output mong đợi (<code>tests/q3-4.ans</code>):</strong></p>
<div class="out">TOK[1]: EQ04
TOK[2]: C100
TOK[3]: OVF
TOK[4]: bo dem day
TOKEN_COUNT: 4
ORIGINAL: [EQ04:C100-OVF,bo dem day]
FIRST_INDEX: 0
REPLACED: -1
RESULT: [0123456789_0123456789_0123456789_0123456789_0123456789_01234 0123456789_0123456789_0123456789_0123456789_0123456789_01234 0123456789_0123456789_0123456789_0123456789_0123456789_01234 0123456789_0123456789_0123456789_0123456789_0123456789_01234 x]</div>

<pre><code class="language-bash">bash cham.sh q3</code></pre>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q3</code> báo <code>4/4 test DAT</code> không bị treo quá 5 giây ở <code>q3-2</code>, in <code>REPLACED: -1</code> và giữ nguyên phần đã thay được ở <code>q3-4</code>, và dòng <code>ORIGINAL</code> giữ nguyên bản gốc trên cả 4 test.</p>

<h4>Nhiệm vụ 4 — Mảng chuỗi 2 chiều: sắp xếp không phân biệt hoa thường &amp; tìm từ khoá (<code>q4.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Slide 43–47 của <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-0b-slides-string-h-mang-chuoi">Bài 9.0b</a> dạy mảng chuỗi <code>char list[MAXN][MAXLEN]</code>, quy tắc truyền vào hàm <code>char list[][MAXLEN], int n</code> (chiều thứ hai bắt buộc phải ghi rõ), và cách sắp xếp danh sách tên bằng cách thay <code>&gt;</code> bằng <code>strcmp</code> và thay phép gán <code>=</code> bằng 3 lệnh <code>strcpy</code>. Slide 47 cũng cảnh báo rằng <code>strcmp</code> thuần xếp chữ HOA đứng trước chữ thường (khiến <code>"HDMI Cable"</code> đứng trước <code>"arduino nano"</code>) và <code>scanf("%d")</code> để lại ký tự <code>'&#92;n'</code> làm rớt mất dòng tên đầu tiên nếu không dọn bộ đệm.</p>
<p><strong>Đặc tả:</strong> Dòng đầu là số nguyên <code>n</code> (<code>1 &lt;= n &lt;= 30</code>), tiếp theo là <code>n</code> dòng tên thiết bị (có thể có dấu cách và lẫn chữ hoa/thường, tối đa 40 ký tự mỗi tên), dòng cuối là từ khoá <code>keyword</code>. Hoàn thành 4 hàm trong <code>q4.c</code>:</p>
<ol>
<li><code>inputList(char list[][MAXLEN], int n)</code>: đọc đủ <code>n</code> dòng bằng <code>fgets</code> + <code>stripNewline</code> (để ý <code>main</code> đã gọi sẵn <code>clearLine()</code> ngay sau <code>scanf("%d", &amp;n)</code> để ăn ký tự <code>'&#92;n'</code> thừa).</li>
<li><code>compareIgnoreCase(const char *a, const char *b)</code>: tự viết hàm so sánh không phân biệt hoa thường chuẩn ISO C dùng <code>tolower((unsigned char)...)</code>, trả âm / <code>0</code> / dương (không dùng <code>strcasecmp</code> của POSIX).</li>
<li><code>sortNames(char list[][MAXLEN], int n)</code>: sắp xếp tăng dần theo <code>compareIgnoreCase(list[i], list[j])</code>; nếu hoà không phân biệt hoa thường (ví dụ <code>"Lab A"</code> và <code>"lab a"</code>) thì phá hoà xác định bằng <code>strcmp(list[i], list[j]) &gt; 0</code> để chữ HOA đứng trước. Hoán đổi 2 hàng qua <code>char temp[MAXLEN]</code> bằng 3 lệnh <code>strcpy</code>.</li>
<li><code>containsIgnoreCase(const char *text, const char *kw)</code>: đổi bản sao của cả hai chuỗi sang chữ thường rồi trả về <code>strstr(lowText, lowKw) != NULL</code>.</li>
</ol>

<p><strong>Dữ liệu vào mẫu (<code>tests/q4-1.in</code> — tên có dấu cách &amp; lẫn hoa thường):</strong></p>
<pre><code class="language-text">5
oscilloscope
Arduino Uno
Breadboard
arduino nano
HDMI Cable
arduino</code></pre>
<p><strong>Output mong đợi (<code>tests/q4-1.ans</code>):</strong></p>
<div class="out">=== SORTED LIST ===
 1. arduino nano             (len=12)
 2. Arduino Uno              (len=11)
 3. Breadboard               (len=10)
 4. HDMI Cable               (len=10)
 5. oscilloscope             (len=12)
=== SEARCH: [arduino] ===
  - arduino nano
  - Arduino Uno
MATCHES: 2</div>

<p><strong>Dữ liệu thử tiền tố &amp; phá hoà (<code>tests/q4-2.in</code> — <code>Hoang</code>/<code>Hong</code>, <code>Lab A</code>/<code>lab a</code>, <code>Nam</code>/<code>Nghia</code>):</strong></p>
<pre><code class="language-text">6
Hong
lab a
Nghia
Hoang
Lab A
Nam
esp32</code></pre>
<p><strong>Output mong đợi (<code>tests/q4-2.ans</code>):</strong></p>
<div class="out">=== SORTED LIST ===
 1. Hoang                    (len=5)
 2. Hong                     (len=4)
 3. Lab A                    (len=5)
 4. lab a                    (len=5)
 5. Nam                      (len=3)
 6. Nghia                    (len=5)
=== SEARCH: [esp32] ===
MATCHES: 0</div>

<pre><code class="language-bash">bash cham.sh q4</code></pre>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q4</code> báo <code>3/3 test DAT</code>; trong <code>q4-1</code> chuỗi <code>arduino nano</code> xếp trước <code>Arduino Uno</code> và <code>Breadboard</code>, còn trong <code>q4-2</code> chuỗi <code>Lab A</code> xếp ngay trước <code>lab a</code>.</p>

<h4>Nhiệm vụ 5 — Tách mã phiếu bằng scanset <code>%[...]</code> &amp; ghép chuỗi động trên Heap (<code>q5.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Slide 7–8 và 20 của <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-0a-slides-chuoi-nhap-xuat">Bài 9.0a</a> kết hợp slide 29 của <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-0b-slides-string-h-mang-chuoi">Bài 9.0b</a> nối kiến thức cấp phát động Chương 6 (<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-6-3-malloc">6.3 — malloc &amp; free</a>) vào chuỗi: tính chính xác số byte lúc chạy (<code>len1 + len2 + ... + 1</code>), cấp phát bằng <code>calloc</code> để bộ nhớ sẵn byte 0 cho <code>strcat</code> an toàn ngay lập tức, và dùng tập ký tự lọc scanset (<code>%[0-9]</code>, <code>%[A-Z]</code>, <code>%[^,]</code>) để kiểm tra &amp; tách chuỗi có cấu trúc.</p>
<p><strong>Đặc tả:</strong> Dòng đầu là số phiếu <code>n</code> (<code>1 &lt;= n &lt;= 20</code>), tiếp theo là <code>n</code> dòng mã phiếu LabFlow có khuôn chuẩn <code>&lt;năm-4-chữ-số&gt;&lt;MÃ-KHOA-HOA&gt;-&lt;mã-phòng&gt;,&lt;tên-người-mượn&gt;</code> (ví dụ: <code>2026SE-A204,Nguyen Van An</code>).</p>
<ol>
<li>Đọc từng dòng bằng <code>fgets</code> + <code>stripNewline</code>, rồi phân tích bằng <code>int parsed = sscanf(line, "%4[0-9]%8[A-Z]-%10[^,],%40[^&#92;n]", year, dept, room, borrower);</code>. <strong>Giải nghĩa <code>sscanf</code>:</strong> <code>sscanf(chuỗi, định_dạng, ...)</code> (trong <code>&lt;stdio.h&gt;</code>) hoạt động giống hệt <code>scanf</code> nhưng đọc từ một chuỗi đã có trong bộ nhớ (<code>line</code>) thay vì đọc từ bàn phím, và trả về <strong>số trường đọc khớp thành công</strong> vào biến <code>parsed</code>. Ví dụ: <code>sscanf("2026SE-A204,An", "%4[0-9]%8[A-Z]-%10[^,],%40[^&#92;n]", year, dept, room, borrower)</code> tách đủ cả 4 trường (<code>year="2026"</code>, <code>dept="SE"</code>, <code>room="A204"</code>, <code>borrower="An"</code>) nên trả về <code>parsed == 4</code>; ngược lại với <code>"2026se-A204,An"</code>, bộ lọc <code>%8[A-Z]</code> không khớp chữ thường <code>'s'</code> nên hàm dừng sớm và chỉ trả <code>parsed == 1</code>. Một phiếu chỉ hợp lệ khi <code>parsed == 4 &amp;&amp; (int)strlen(year) == 4</code> và cả 3 trường <code>dept</code>, <code>room</code>, <code>borrower</code> đều khác rỗng.</li>
<li>Viết <code>buildSummary</code>: tính chính xác <code>need = strlen(dept) + strlen(room) + strlen(year) + strlen(borrower) + 8</code> (kiểm đếm từng byte khung: <code>[</code> + <code>/</code> + <code>] </code> + <code> - </code> + <code>'&#92;0'</code> = 8 byte), cấp phát bằng <code>calloc((size_t)need, sizeof(char))</code>, ghép chuỗi <code>"[DEPT/ROOM] YEAR - BORROWER"</code> bằng <code>strcpy</code>/<code>strcat</code>, in <code>SLIP %d: %s (bytes=%d)</code> rồi <code>free()</code> ngay. Phiếu sai khuôn in <code>SLIP %d: INVALID</code>.</li>
<li>Sau vòng lặp, in <code>VALID: %d | INVALID: %d</code>. Nếu <code>validCount == 0</code> thì in <code>ROOMS: NONE</code>; ngược lại cấp phát ĐÚNG 1 chuỗi vừa khít trên Heap bằng <code>calloc</code> để nối tất cả mã phòng hợp lệ cách nhau bởi <code>" | "</code>, in <code>ROOMS: %s (bytes=%d)</code> rồi <code>free()</code> sạch sẽ.</li>
</ol>

<p><strong>Dữ liệu vào mẫu (<code>tests/q5-1.in</code>):</strong></p>
<pre><code class="language-text">3
2026SE-A204,Nguyen Van An
2025AI-B101,Tran Thi Binh
2026IOT-C305,Le Duc Minh</code></pre>
<p><strong>Output mong đợi (<code>tests/q5-1.ans</code>):</strong></p>
<div class="out">SLIP 1: [SE/A204] 2026 - Nguyen Van An (bytes=31)
SLIP 2: [AI/B101] 2025 - Tran Thi Binh (bytes=31)
SLIP 3: [IOT/C305] 2026 - Le Duc Minh (bytes=30)
VALID: 3 | INVALID: 0
ROOMS: A204 | B101 | C305 (bytes=19)</div>

<p><strong>Dữ liệu lẫn phiếu sai định dạng (<code>tests/q5-2.in</code> — từ chối mã khoa viết thường &amp; thiếu dấu gạch ngang):</strong></p>
<pre><code class="language-text">4
2026SE-A204,Pham Minh Chau
2026se-A204,Invalid Lowercase Dept
2026AI_B202,Missing Dash
2026CS-D108,Vu Tuan Hai</code></pre>
<p><strong>Output mong đợi (<code>tests/q5-2.ans</code>):</strong></p>
<div class="out">SLIP 1: [SE/A204] 2026 - Pham Minh Chau (bytes=32)
SLIP 2: INVALID
SLIP 3: INVALID
SLIP 4: [CS/D108] 2026 - Vu Tuan Hai (bytes=29)
VALID: 2 | INVALID: 2
ROOMS: A204 | D108 (bytes=12)</div>

<pre><code class="language-bash">bash cham.sh q5
SANITIZE=1 bash cham.sh q5</code></pre>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q5</code> báo <code>3/3 test DAT</code> (bước chọn thêm trên macOS/Linux/WSL: chạy <code>SANITIZE=1 bash cham.sh q5</code> không báo lỗi tràn Heap hay rò rỉ bộ nhớ nào; người dùng Dev-C++ không bị trừ điểm nếu bỏ qua bước này).</p>

<h4>Nhiệm vụ 6 — Bắt lỗi &amp; cứu sự cố (2 Đợt): chẩn đoán và vá 6 lỗi chuỗi kinh điển trong <code>q6.c</code></h4>
<p><strong>Vì sao làm bước này:</strong> Khi đi làm nhóm — và cả trong phòng thi PE 85 phút — khả năng đọc lỗi biên dịch và lần ra lỗi logic âm thầm quan trọng ngang với viết mã mới. Giống hệt <strong>sự cố thật ngày 18/08/2026 trên cuongthai.com</strong> (dựng ảnh Docker backend nhầm nền Alpine/musl khiến bước build báo xanh nhưng lên production API chết 502 khoảng 7 phút — bài học xương máu: <em>"build xanh không có nghĩa là chạy được"</em>), tệp lọc nhật ký <code>q6.c</code> của đồng đội Minh hỏng theo <strong>2 đợt rõ rệt</strong>: Đợt 1 gồm 3 lỗi biên dịch cứng, và sau khi bạn sửa xong Đợt 1 để biên dịch 0 lỗi 0 cảnh báo, Đợt 2 vẫn trượt trắng 0/4 test vì 3 lỗi chạy sai âm thầm của Chương 9!</p>

<p><strong>Tệp khởi đầu đang hỏng (<code>khoi-dau/q6.c</code>):</strong></p>
<pre><code class="language-c">#include &lt;ctype.h&gt;
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

#define MAX_LOGS 20
#define TAG_LEN 20

void clearLine(void) {
    int c;
    while ((c = getchar()) != '&#92;n' &amp;&amp; c != EOF) {
    }
}

/* Chuyen chuoi sang chu hoa */
void toUpperStr(char s[]) {
    strupr(s);
}

/* In danh sach tag tren mot dong */
void printTags(char tags[][], int n) {
    printf("TAGS:");
    for (int i = 0; i &lt; n; i++) {
        printf(" %s", tags[i]);
    }
    printf("&#92;n");
}

int main(void) {
    char targetTag[TAG_LEN] = "";
    char tags[MAX_LOGS][TAG_LEN];
    int n = 0;
    int matchCount = 0;

    fgets(targetTag, (int)sizeof(targetTag), stdin);
    toUpperStr(targetTag);

    if (scanf("%d", &amp;n) != 1 || n &lt; 0 || n &gt; MAX_LOGS) {
        return 1;
    }
    clearLine();

    for (int i = 0; i &lt; n; i++) {
        char raw[128] = "";
        char work[128] = "";

        fgets(raw, (int)sizeof(raw), stdin);

        work = raw;

        char *tokTag = strtok(raw, "|");
        char *tokRoom = strtok(NULL, "|");
        if (tokTag == NULL) tokTag = "";
        if (tokRoom == NULL) tokRoom = "";

        char tag[TAG_LEN];
        strncpy(tag, tokTag, TAG_LEN - 1);
        tag[TAG_LEN - 1] = '&#92;0';
        toUpperStr(tag);

        /* Lay 4 ky tu dau cua ma phong lam khu vuc */
        char prefix[10];
        memset(prefix, '#', 9);
        prefix[9] = '&#92;0';
        strncpy(prefix, tokRoom, 4);

        strcpy(tags[i], tag);

        if (strcmp(tag, targetTag)) {
            matchCount++;
        }

        printf("[%d] TAG=%s PREFIX=%s RAW=%s&#92;n", i + 1, tag, prefix, raw);
    }

    printTags(tags, n);
    printf("MATCH_COUNT: %d&#92;n", matchCount);

    return 0;
}</code></pre>

<p><strong>Đợt 1 — Biên dịch và đọc 3 thông báo lỗi cứng:</strong></p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q6 q6.c</code></pre>
<p><strong>Output lỗi Đợt 1 chạy thật (Apple clang 21.0.0 — trên GCC/Dev-C++ Windows câu chữ khác, thậm chí Dev-C++ có thể im lặng cho qua <code>strupr</code> nếu bạn không tự kiểm tra tính chuẩn ISO C11!):</strong></p>
<div class="out">q6.c:16:5: error: call to undeclared function 'strupr'; ISO C99 and later do not support implicit function declarations [-Wimplicit-function-declaration]
   16 |     strupr(s);
      |     ^
q6.c:20:25: error: array has incomplete element type 'char[]'
   20 | void printTags(char tags[][], int n) {
      |                         ^
q6.c:48:14: error: array type 'char[128]' is not assignable
   48 |         work = raw;
      |         ~~~~ ^
3 errors generated.</div>
<p>Vá cả 3 lỗi Đợt 1: (1) thay hàm ngoài chuẩn <code>strupr(s)</code> bằng vòng lặp <code>toupper((unsigned char)s[i])</code>; (2) sửa tham số mảng chuỗi <code>char tags[][]</code> thành <code>char tags[][TAG_LEN]</code>; (3) thay phép gán mảng bất hợp pháp <code>work = raw;</code> bằng <code>strcpy(work, raw);</code>.</p>

<p><strong>Đợt 2 — Biên dịch đã xanh 100% (0 lỗi, 0 cảnh báo), nhưng chạy <code>bash cham.sh q6</code> vẫn trượt 0/4 test!</strong> Chạy máy chấm ngay sau khi vá Đợt 1 và đọc bảng <code>diff -u</code> (lưu ý: hai dòng tiêu đề <code>--- .q6-1.ans.tmp ...</code> / <code>+++ .q6-1.out.tmp ...</code> in giờ máy đang chạy; bạn chỉ cần đối chiếu các dòng bắt đầu bằng <code>-</code> là đáp án đúng và <code>+</code> là output sai của chương trình):</p>
<pre><code class="language-bash">bash cham.sh q6</code></pre>
<div class="out">=== q6 (q6.c) ===
  [SAI]  q6-1
         --- .q6-1.ans.tmp	2026-12-07 05:01:29
         +++ .q6-1.out.tmp	2026-12-07 05:01:29
         @@ -1,5 +1,5 @@
         -[1] TAG=WARN PREFIX=A204 RAW=warn|A204-LAB|Temp high
         -[2] TAG=INFO PREFIX=B101 RAW=info|B101-KIT|Device returned
         -[3] TAG=WARN PREFIX=C305 RAW=WARN|C305-IOT|Battery low
         +[1] TAG=WARN PREFIX=A204##### RAW=warn
         +[2] TAG=INFO PREFIX=B101##### RAW=info
         +[3] TAG=WARN PREFIX=C305##### RAW=WARN
          TAGS: WARN INFO WARN
         -MATCH_COUNT: 2
         +MATCH_COUNT: 3
  [SAI]  q6-2
         --- .q6-2.ans.tmp	2026-12-07 05:01:29
         +++ .q6-2.out.tmp	2026-12-07 05:01:29
         @@ -1,4 +1,4 @@
         -[1] TAG=INFO PREFIX=D200 RAW=info|D200-NET|Link up
         -[2] TAG=WARN PREFIX=A105 RAW=warn|A105-PWR|Voltage dip
         +[1] TAG=INFO PREFIX=D200##### RAW=info
         +[2] TAG=WARN PREFIX=A105##### RAW=warn
          TAGS: INFO WARN
         -MATCH_COUNT: 0
         +MATCH_COUNT: 2
  [SAI]  q6-3
         --- .q6-3.ans.tmp	2026-12-07 05:01:29
         +++ .q6-3.out.tmp	2026-12-07 05:01:29
         @@ -1,4 +1,4 @@
         -[1] TAG=INFO PREFIX=L1 RAW=INFO|L1|Short room code
         -[2] TAG=INFO PREFIX=LAB9 RAW=info|LAB99|Long room code
         +[1] TAG=INFO PREFIX=L1 RAW=INFO
         +[2] TAG=INFO PREFIX=LAB9##### RAW=info
          TAGS: INFO INFO
          MATCH_COUNT: 2
  [SAI]  q6-4
         --- .q6-4.ans.tmp	2026-12-07 05:01:29
         +++ .q6-4.out.tmp	2026-12-07 05:01:29
         @@ -1,4 +1,4 @@
         -[1] TAG=WARN PREFIX=A204 RAW=warn|A204-LAB|CRLF line one
         -[2] TAG=INFO PREFIX=B101 RAW=info|B101-KIT|CRLF line two
         +[1] TAG=WARN PREFIX=A204##### RAW=warn
         +[2] TAG=INFO PREFIX=B101##### RAW=info
          TAGS: WARN INFO
         -MATCH_COUNT: 1
         +MATCH_COUNT: 2
----------------------------------------
KET QUA: 0/4 test DAT</div>
<p>Ba dấu vết sắc như dao cạo lộ ngay trên <code>diff -u</code>:</p>
<ul>
<li><strong>Lỗi 4 (<code>MATCH_COUNT</code> ra 3 thay vì 2 ở <code>q6-1</code> và ra 2 thay vì 0 ở <code>q6-2</code>):</strong> <code>fgets(targetTag, ...)</code> giữ lại ký tự xuống dòng <code>'&#92;n'</code> (nên <code>targetTag</code> thật ra là <code>"WARN&#92;n"</code> — hoặc <code>"WARN&#92;r&#92;n"</code> ở test CRLF <code>q6-4</code>), <em>cộng thêm</em> Minh viết <code>if (strcmp(tag, targetTag))</code> — điều kiện này đúng khi hai chuỗi <em>KHÁC</em> nhau chứ không phải bằng nhau! Hãy viết hàm <code>stripNewline</code> cắt cả <code>'&#92;n'</code> lẫn <code>'&#92;r'</code> cho <code>targetTag</code> và <code>raw</code> (nếu chỉ cắt <code>'&#92;n'</code> thì <code>q6-4</code> còn sót <code>"WARN&#92;r"</code> khiến <code>MATCH_COUNT</code> sai về <code>0</code>), đồng thời sửa điều kiện thành <code>strcmp(tag, targetTag) == 0</code>.</li>
<li><strong>Lỗi 5 (<code>PREFIX=A204#####</code> trên các phòng dài từ 4 ký tự trở lên, trong khi phòng ngắn <code>L1</code> lại ra đúng <code>PREFIX=L1</code>):</strong> <code>strncpy(prefix, tokRoom, 4)</code> <strong>không</strong> tự thêm <code>'&#92;0'</code> khi chuỗi nguồn dài từ 4 ký tự trở lên, nên <code>printf("%s")</code> đọc xuyên qua 5 ký tự <code>#</code> còn nằm sẵn trong mảng! Luôn thêm <code>prefix[4] = '&#92;0';</code> ngay sau <code>strncpy</code>.</li>
<li><strong>Lỗi 6 (<code>RAW=warn</code> thay vì <code>RAW=warn|A204-LAB|Temp high</code>):</strong> Dù Đợt 1 đã sửa <code>strcpy(work, raw)</code>, dòng 50 vẫn gọi <code>strtok(raw, "|")</code> trực tiếp lên <code>raw</code> thay vì <code>work</code>, khiến <code>strtok</code> đè byte <code>'&#92;0'</code> lên dấu <code>'|'</code> đầu tiên và chặt cụt <code>raw</code>! Hãy đổi thành <code>strtok(work, "|")</code>.</li>
</ul>

<p><strong>Dữ liệu vào mẫu (<code>tests/q6-1.in</code>) &amp; output mong đợi sau khi vá sạch cả 6 lỗi (<code>tests/q6-1.ans</code>):</strong></p>
<pre><code class="language-text">warn
3
warn|A204-LAB|Temp high
info|B101-KIT|Device returned
WARN|C305-IOT|Battery low</code></pre>
<div class="out">[1] TAG=WARN PREFIX=A204 RAW=warn|A204-LAB|Temp high
[2] TAG=INFO PREFIX=B101 RAW=info|B101-KIT|Device returned
[3] TAG=WARN PREFIX=C305 RAW=WARN|C305-IOT|Battery low
TAGS: WARN INFO WARN
MATCH_COUNT: 2</div>

<p><strong>Chốt kiểm tra toàn bộ bài lab:</strong></p>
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
  [DAT]  q3-4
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
  [DAT]  q6-4
----------------------------------------
KET QUA: 20/20 test DAT</div>
<p><strong>Đạt khi:</strong> <code>bash cham.sh</code> in đúng <code>KET QUA: 20/20 test DAT</code> với 0 cảnh báo biên dịch trên mọi tệp (bước chọn thêm trên macOS/Linux/WSL: <code>SANITIZE=1 bash cham.sh</code> cũng đạt <code>20/20</code>).</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — So sánh chuỗi bằng <code>s1 == s2</code> hoặc viết <code>if (strcmp(a, b))</code> để kiểm tra bằng nhau.</strong> Phép <code>s1 == s2</code> so sánh hai <em>địa chỉ</em> bộ nhớ chứ không so nội dung văn bản, nên hai mảng riêng chứa cùng chữ <code>"WARN"</code> luôn cho kết quả sai (<code>0</code>) — và khi so hai con trỏ <code>char *</code>, trình biên dịch còn chẳng buồn cảnh báo! Trong khi đó, <code>strcmp(a, b)</code> trả về <strong><code>0</code> khi bằng nhau</strong>, nên <code>if (strcmp(a, b))</code> lại có nghĩa là "nếu KHÁC nhau". Tuyệt đối không viết <code>strcmp(a, b) == 1</code>: chuẩn C chỉ bảo đảm <em>dấu</em> (âm / bằng 0 / dương) — Apple clang trả <code>-32</code> đúng chỗ Dev-C++ trả <code>-1</code>. Hãy luôn kiểm <code>== 0</code>, <code>&lt; 0</code> hoặc <code>&gt; 0</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Lỗ hổng tràn bộ đệm (buffer overflow) &amp; chuỗi định dạng (format string): kẻ xấu lợi dụng mã chuỗi C cẩu thả ra sao?</strong> Những hàm không nhận kích thước bộ đệm — như <code>gets(buf)</code> đã bị cấm, <code>scanf("%s", buf)</code> không giới hạn độ rộng, hay <code>strcpy(dest, src)</code> không kiểm tra sức chứa — cho phép kẻ tấn công gửi chuỗi dài hơn mảng để ghi đè lên các biến lân cận trên Stack (như biến <code>m</code>, <code>n</code> bị phá hỏng ở slide 19) hoặc thậm chí ghi đè địa chỉ trả về của hàm để chiếm quyền điều khiển. Tương tự, nếu bạn viết <code>printf(userInput)</code> thay vì <code>printf("%s", userInput)</code> hoặc <code>puts(userInput)</code>, kẻ xấu chỉ cần nhập <code>%s</code>/<code>%x</code>/<code>%n</code> là đọc trộm hoặc phá hỏng bộ nhớ Stack. <strong>Cách phòng vệ:</strong> luôn truyền rõ kích thước bộ đệm (<code>fgets</code>, <code>%Ns</code>, <code>readLineSafe</code>, chốt <code>cap</code> trong <code>replaceAllSafe</code>), biên dịch với <code>-Wall -Wextra</code>, và chạy kiểm với <code>-fsanitize=address,undefined</code>.</p></div>

<ul>
<li><strong>Triệu chứng:</strong> Lần nhập chuỗi đầu tiên ngay sau <code>scanf("%d", &amp;n)</code> bị bỏ qua và nhận chuỗi rỗng <code>""</code>. <strong>Nguyên nhân:</strong> <code>scanf("%d")</code> dừng trước phím Enter và để lại <code>'&#92;n'</code> trong bộ đệm <code>stdin</code>; lệnh <code>fgets</code> hoặc <code>scanf("%[^&#92;n]")</code> kế tiếp gặp ngay <code>'&#92;n'</code> đó và dừng liền. <strong>Cách sửa:</strong> Gọi hàm <code>clearLine()</code> (vòng <code>getchar()</code> tới <code>'&#92;n'</code> hoặc <code>EOF</code>) giữa <code>scanf</code> số và lệnh đọc chuỗi theo dòng.</li>
<li><strong>Triệu chứng:</strong> Hàm <code>lTrim</code> hoặc <code>trim</code> tự nhiên sập bằng <code>SIGTRAP</code> (mã thoát 133) trên macOS hoặc làm hỏng chữ. <strong>Nguyên nhân:</strong> Gọi <code>strcpy(s, s + i)</code> khi nguồn và đích chồng lên nhau trong cùng một mảng là hành vi không xác định (Undefined Behavior) trong chuẩn C11. <strong>Cách sửa:</strong> Luôn dùng <code>memmove(dst, src, strlen(src) + 1)</code> khi sao chép dịch chỗ trong cùng một mảng.</li>
<li><strong>Triệu chứng:</strong> Gọi <code>strcat(buf, "abc")</code> in ra ký tự rác trước chữ <code>abc</code> hoặc sập chương trình. <strong>Nguyên nhân:</strong> Mảng chưa khởi tạo <code>char buf[50];</code> hoặc khối <code>malloc(50)</code> không chắc có byte <code>'&#92;0'</code> ở ô 0, nên <code>strcat</code> dò xuyên qua rác tìm chỗ nối. <strong>Cách sửa:</strong> Khởi tạo <code>char buf[50] = "";</code>, đặt <code>buf[0] = '&#92;0';</code>, hoặc cấp phát bằng <code>calloc</code>.</li>
<li><strong>Triệu chứng:</strong> Biểu thức <code>if (strlen(a) - strlen(b) &gt; 0)</code> bất ngờ cho kết quả đúng ngay cả khi <code>b</code> dài hơn <code>a</code>. <strong>Nguyên nhân:</strong> <code>strlen</code> trả về kiểu không dấu <code>size_t</code>; phép trừ cho số âm bị quay vòng thành một số dương khổng lồ. <strong>Cách sửa:</strong> Luôn so sánh trực tiếp <code>if (strlen(a) &gt; strlen(b))</code>.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Hãy tự làm trước. Chỉ mở từng tầng gợi ý một khi thật sự bị kẹt.</p>
<details><summary>Gợi ý 1 — Hướng nghĩ cho Nhiệm vụ 1–6</summary>
<ul>
<li><strong>Nhiệm vụ 1:</strong> Trong <code>readLineSafe</code>, khi <code>i</code> đã chạm <code>maxLen</code>, vẫn phải để vòng <code>while</code> chạy tiếp cho tới <code>'&#92;n'</code> để vét sạch phần đuôi thừa, chỉ tăng <code>dropped</code> thay vì ghi vào <code>s</code>.</li>
<li><strong>Nhiệm vụ 2:</strong> Luôn nghĩ trước 3 ca biên: <code>""</code>, <code>"     "</code> (toàn dấu cách) và <code>"abc"</code> (không có dấu cách). Trong <code>rTrimSafe</code>, phải kiểm <code>i &gt;= 0</code> trước khi đọc <code>s[i]</code>.</li>
<li><strong>Nhiệm vụ 3:</strong> Chia mỗi lần thay trong <code>replaceAllSafe</code> thành 3 bước: (a) kiểm tra độ dài mới có vượt <code>cap</code> không, (b) dời phần đuôi <code>ptr + subL</code> sang <code>ptr + repL</code> bằng <code>memmove</code>, (c) chép đúng <code>repL</code> ký tự của <code>repStr</code> (không chép <code>'&#92;0'</code>) vào <code>ptr</code> rồi tìm tiếp từ <code>ptr + repL</code>.</li>
<li><strong>Nhiệm vụ 4:</strong> Trong <code>compareIgnoreCase</code>, cho <code>i</code> chạy song song trên <code>a[i]</code> và <code>b[i]</code>; gặp ký tự khác nhau (sau khi qua <code>tolower</code>) hoặc gặp <code>'&#92;0'</code> thì trả về hiệu <code>tolower((unsigned char)a[i]) - tolower((unsigned char)b[i])</code>.</li>
<li><strong>Nhiệm vụ 5:</strong> Tự đếm từng ký tự cố định trong khuôn <code>"[DEPT/ROOM] YEAR - BORROWER"</code>: <code>[</code>(1) + <code>/</code>(1) + <code>] </code>(2) + <code> - </code>(3) + <code>'&#92;0'</code>(1) = đúng 8 byte cộng thêm vào tổng độ dài 4 trường.</li>
<li><strong>Nhiệm vụ 6:</strong> Sửa xong 3 lỗi biên dịch Đợt 1 trước, rồi chạy ngay <code>bash cham.sh q6</code> để nhìn thẳng 3 chỗ lệch <code>PREFIX</code>, <code>RAW</code>, <code>MATCH_COUNT</code> trên <code>diff -u</code>.</li>
</ul>
</details>

<details><summary>Gợi ý 2 — Khung mã cốt lõi &amp; chốt ca biên</summary>
<ul>
<li><strong>Vòng <code>getchar()</code> an toàn (NV 1):</strong> <code>while ((c = getchar()) != '&#92;n' &amp;&amp; c != EOF) { if (c == '&#92;r') continue; if (i &lt; maxLen) s[i++] = (char)c; else dropped++; } s[i] = '&#92;0';</code></li>
<li><strong>Hàm <code>trimSafe</code> an toàn (NV 2):</strong> Gọi <code>rTrimSafe(lTrimSafe(s))</code>, rồi <code>char *ptr = strstr(s, "  "); while (ptr != NULL) { memmove(ptr, ptr + 1, strlen(ptr + 1) + 1); ptr = strstr(ptr, "  "); }</code>.</li>
<li><strong>Dời phần đuôi trong <code>replaceAllSafe</code> (NV 3):</strong> Lệnh <code>memmove(ptr + repL, ptr + subL, strlen(ptr + subL) + 1);</code> chạy đúng cho cả 3 trường hợp: <code>repL &lt; subL</code> (dịch trái), <code>repL == subL</code> (giữ nguyên), và <code>repL &gt; subL</code> (dịch phải an toàn!).</li>
<li><strong>Sắp xếp có phá hoà (NV 4):</strong> <code>int cmp = compareIgnoreCase(list[i], list[j]); if (cmp &gt; 0 || (cmp == 0 &amp;&amp; strcmp(list[i], list[j]) &gt; 0)) { /* hoan doi bang 3 strcpy */ }</code>.</li>
<li><strong>Nối danh sách phòng trên Heap (NV 5):</strong> Khởi tạo <code>totalNeed = 1;</code> rồi cộng dồn <code>strlen(validRooms[i])</code> và cộng thêm <code>3</code> cho mỗi dấu nối <code>" | "</code> khi <code>i &gt; 0</code>; xin bộ nhớ 1 lần bằng <code>calloc((size_t)totalNeed, sizeof(char))</code>.</li>
</ul>
</details>

<details><summary>Gợi ý 3 — Danh sách kiểm soát ngay trước khi mở lời giải</summary>
<ul>
<li><strong><code>q1.c</code>:</strong> Khi trường rỗng, truyền <code>lenRoom ? room : "(empty)"</code> vào định dạng <code>"%-13s | %-12.12s | %3d | %d&#92;n"</code>.</li>
<li><strong><code>str_probe.c</code>:</strong> Ở <code>TODO 1B-1</code>, nhớ kiểm tra <code>zeroInitOk = (dyn[0] == '&#92;0' &amp;&amp; dyn[need - 1] == '&#92;0')</code> trước khi gọi <code>strcat(dyn, p1); strcat(dyn, p2);</code>. Ở <code>TODO 1B-2a</code>, in 14 byte bằng <code>putchar(work[i] ? work[i] : '@');</code>.</li>
<li><strong><code>q2.c</code>:</strong> Luôn ép kiểu <code>(unsigned char)</code> trước khi truyền biến <code>char</code> vào <code>tolower</code>, <code>toupper</code>, hay <code>isdigit</code>.</li>
<li><strong><code>q3.c</code>:</strong> Kiểm <code>subStr[0] != '&#92;0'</code> trước khi tìm <code>firstIdx</code> bằng <code>strstr</code>; trong <code>replaceAllSafe</code> nhớ cập nhật <code>curLen = curLen - subL + repL;</code> sau mỗi lần thay.</li>
<li><strong><code>q5.c</code>:</strong> Kiểm chặt <code>parsed == 4 &amp;&amp; (int)strlen(year) == 4 &amp;&amp; dept[0] != '&#92;0' &amp;&amp; room[0] != '&#92;0' &amp;&amp; borrower[0] != '&#92;0'</code> để loại các năm thiếu chữ số như <code>"26SE-..."</code>.</li>
<li><strong><code>q6.c</code>:</strong> Thêm hàm <code>stripNewline</code> và gọi cho cả <code>targetTag</code> lẫn <code>raw</code>; đổi sang <code>strtok(work, "|")</code>; thêm <code>prefix[4] = '&#92;0';</code>; sửa điều kiện thành <code>if (strcmp(tag, targetTag) == 0)</code>.</li>
</ul>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 (<code>q1.c</code> + <code>str_probe.c</code>): <code>readLineSafe</code>, tự viết <code>myStrlen</code>, bảng căn cột &amp; 4/4 cờ RAM</td><td>1.5</td><td><code>bash cham.sh q1</code> đạt <code>3/3</code> (gồm dòng rỗng &amp; vượt sức chứa) + <code>./str_probe</code> in 4/4 <code>= YES</code></td></tr>
<tr><td>Nhiệm vụ 2 (<code>q2.c</code>): <code>lTrimSafe</code> dùng <code>memmove</code>, <code>rTrimSafe</code> chốt <code>i &gt;= 0</code>, <code>trimSafe</code>, <code>nameStrSafe</code>, <code>countWords</code> &amp; <code>countIntegers</code></td><td>1.5</td><td><code>bash cham.sh q2</code> đạt <code>3/3</code> (tên toàn dấu cách &amp; <code>"2026"</code> đếm là 1 số nguyên)</td></tr>
<tr><td>Nhiệm vụ 3 (<code>q3.c</code>): <code>strtok</code> bảo toàn bản gốc, chỉ số <code>strstr</code> &amp; <code>replaceAllSafe</code> chống tràn/chống lặp vô hạn</td><td>2</td><td><code>bash cham.sh q3</code> đạt <code>4/4</code> (gồm <code>"ok"</code> → <code>"ok_ok"</code> không treo, chặn tràn trả <code>-1</code> ở <code>q3-4</code> và giữ nguyên <code>ORIGINAL</code>)</td></tr>
<tr><td>Nhiệm vụ 4 (<code>q4.c</code>): tham số mảng chuỗi <code>char[][41]</code>, sắp xếp không phân biệt hoa thường khả chuyển &amp; tìm từ khoá</td><td>1.5</td><td><code>bash cham.sh q4</code> đạt <code>3/3</code> (đúng thứ tự hoa/thường &amp; phá hoà xác định)</td></tr>
<tr><td>Nhiệm vụ 5 (<code>q5.c</code>): tách mã phiếu bằng scanset <code>sscanf</code> &amp; ghép chuỗi động vừa khít trên Heap (<code>calloc</code>/<code>strcat</code>/<code>free</code>)</td><td>1.5</td><td><code>bash cham.sh q5</code> đạt <code>3/3</code> (+ tuỳ chọn không tràn Heap, không rò rỉ bộ nhớ dưới <code>SANITIZE=1</code> trên macOS/Linux/WSL)</td></tr>
<tr><td>Nhiệm vụ 6 (<code>q6.c</code>): cứu sạch 6 lỗi (Đợt 1 biên dịch + Đợt 2 chạy thật, gồm CRLF) &amp; chuẩn C11 khả chuyển</td><td>2</td><td><code>bash cham.sh</code> đạt <code>20/20</code> với 0 cảnh báo dưới <code>-std=c11 -Wall -Wextra</code> và không dùng hàm cấm</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td><code>bash cham.sh</code> → <code>KET QUA: 20/20 test DAT</code></td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Tất cả tệp lời giải dưới đây đều đã biên dịch sạch 0 cảnh báo với <code>clang -std=c11 -Wall -Wextra</code> và đạt trọn vẹn 20/20 test ở cả chế độ thường lẫn bước chọn thêm <code>SANITIZE=1</code> (AddressSanitizer + UBSan).</p>

<h4>1. Lời giải <code>q1.c</code></h4>
<pre><code class="language-c">#include &lt;stdio.h&gt;

/* Doc 1 dong toi da maxLen ky tu, bo qua '&#92;r', vet sach phan du cua dong,
 * luon gan '&#92;0' o cuoi va tra ve so ky tu bi cat bo do vuot maxLen. */
int readLineSafe(char s[], int maxLen) {
    int c;
    int i = 0;
    int dropped = 0;

    while ((c = getchar()) != '&#92;n' &amp;&amp; c != EOF) {
        if (c == '&#92;r') {
            continue;
        }
        if (i &lt; maxLen) {
            s[i++] = (char)c;
        } else {
            dropped++;
        }
    }
    s[i] = '&#92;0';
    return dropped;
}

/* Tu viet strlen: dem so ky tu truoc byte '&#92;0' dau tien. */
int myStrlen(const char *s) {
    int len = 0;
    while (s[len] != '&#92;0') {
        len++;
    }
    return len;
}

int main(void) {
    char room[13];
    char item[25];
    char note[31];

    int dropRoom = readLineSafe(room, 12);
    int dropItem = readLineSafe(item, 24);
    int dropNote = readLineSafe(note, 30);

    int lenRoom = myStrlen(room);
    int lenItem = myStrlen(item);
    int lenNote = myStrlen(note);
    int totalDrop = dropRoom + dropItem + dropNote;

    puts("=== LABFLOW SLIP ===");
    puts("FIELD         | PREVIEW      | LEN | DROPPED");
    puts("--------------+--------------+-----+--------");
    printf("%-13s | %-12.12s | %3d | %d&#92;n", "ROOM", lenRoom ? room : "(empty)", lenRoom, dropRoom);
    printf("%-13s | %-12.12s | %3d | %d&#92;n", "ITEM", lenItem ? item : "(empty)", lenItem, dropItem);
    printf("%-13s | %-12.12s | %3d | %d&#92;n", "NOTE", lenNote ? note : "(empty)", lenNote, dropNote);
    printf("FULL_ROOM: [%s]&#92;n", room);
    printf("FULL_ITEM: [%s]&#92;n", item);
    printf("FULL_NOTE: [%s]&#92;n", note);
    if (totalDrop &gt; 0) {
        printf("STATUS: TRUNCATED (total=%d)&#92;n", totalDrop);
    } else {
        puts("STATUS: OK");
    }

    return 0;
}</code></pre>
<p><strong>Vì sao:</strong> Dùng <code>int c</code> giúp phân biệt rạch ròi <code>EOF</code> với mọi byte hợp lệ; tiếp tục vòng lặp sau khi <code>i == maxLen</code> bảo đảm phần đuôi dư không tràn sang dòng đọc kế tiếp; bộ chỉnh <code>%-12.12s</code> vừa căn lề trái cố định 12 cột vừa chặn không cho chuỗi dài làm vỡ bảng.</p>

<h4>2. Lời giải <code>str_probe.c</code></h4>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;
#include &lt;string.h&gt;

int main(void) {
    /* [1] NULL byte, ma ASCII, strlen vs sizeof */
    char a[15] = "Lab";
    char b[] = "Lab";
    char hidden[4] = {'A', '&#92;0', 'B', '&#92;0'};
    int i;

    puts("=== [1] NULL BYTE &amp; STRLEN VS SIZEOF ===");
    printf("char a[15]=&#92;"Lab&#92;": strlen=%d, sizeof=%d&#92;n", (int)strlen(a), (int)sizeof(a));
    printf("char b[]=&#92;"Lab&#92;"  : strlen=%d, sizeof=%d&#92;n", (int)strlen(b), (int)sizeof(b));
    printf("a ASCII bytes [0..5]:");
    for (i = 0; i &lt; 6; i++) {
        printf(" %d", (int)(unsigned char)a[i]);
    }
    printf("&#92;n");
    printf("hidden &#92;"A&#92;&#92;0B&#92;"  : strlen=%d, sizeof=%d&#92;n", (int)strlen(hidden), (int)sizeof(hidden));
    int nullOk = ((int)strlen(a) == 3 &amp;&amp; (int)sizeof(a) == 15 &amp;&amp;
                  (int)strlen(b) == 3 &amp;&amp; (int)sizeof(b) == 4 &amp;&amp;
                  (int)strlen(hidden) == 1 &amp;&amp; (int)sizeof(hidden) == 4 &amp;&amp;
                  a[0] == 76 &amp;&amp; a[3] == 0);
    printf("NULL_BYTE_PROVED = %s&#92;n&#92;n", nullOk ? "YES" : "NO");

    /* [2] Chuoi dong tren Heap: calloc + strcat + free */
    puts("=== [2] HEAP STRING (CALLOC + STRCAT + FREE) ===");
    const char *p1 = "Lab";
    const char *p2 = "-A204";
    int need = (int)strlen(p1) + (int)strlen(p2) + 1;
    char *dyn = (char *)calloc((size_t)need, sizeof(char));
    int heapOk = 0;
    if (dyn != NULL) {
        int zeroInitOk = (dyn[0] == '&#92;0' &amp;&amp; dyn[need - 1] == '&#92;0');
        strcat(dyn, p1);
        strcat(dyn, p2);
        printf("dyn=[%s] strlen=%d need=%d sizeof(dyn_ptr)=%d&#92;n",
               dyn, (int)strlen(dyn), need, (int)sizeof(dyn));
        heapOk = (zeroInitOk &amp;&amp; strcmp(dyn, "Lab-A204") == 0 &amp;&amp; (int)strlen(dyn) == need - 1);
        free(dyn);
        dyn = NULL;
    }
    printf("HEAP_STRING_OK = %s&#92;n&#92;n", (heapOk &amp;&amp; dyn == NULL) ? "YES" : "NO");

    /* [3] Duoi cu sau strcpy &amp; thiet hai tung byte cua strtok */
    puts("=== [3] STRCPY TAIL &amp; STRTOK BYTE DAMAGE ===");
    char buf[16] = "LabFlow";
    strcpy(buf, "xy");
    printf("After strcpy(buf, &#92;"xy&#92;"): buf=[%s] strlen=%d buf[2]=%d buf[3]='%c'(%d)&#92;n",
           buf, (int)strlen(buf), (int)(unsigned char)buf[2], buf[3], (int)(unsigned char)buf[3]);

    char raw[] = "LAB,A102-OK:3";
    char backup[32];
    char work[32];
    strcpy(backup, raw);
    strcpy(work, raw);

    int tokCount = 0;
    char *tok = strtok(work, ",-:");
    while (tok != NULL) {
        tokCount++;
        tok = strtok(NULL, ",-:");
    }
    printf("After strtok(work, &#92;",-:&#92;"): tokens=%d | printf(work)=[%s] | backup=[%s]&#92;n",
           tokCount, work, backup);
    printf("work raw bytes [0..13]: ");
    for (i = 0; i &lt; 14; i++) {
        putchar(work[i] ? work[i] : '@');
    }
    printf("&#92;n");
    int strtokOk = (buf[3] == 'F' &amp;&amp; tokCount == 4 &amp;&amp;
                    strcmp(work, "LAB") == 0 &amp;&amp;
                    work[3] == '&#92;0' &amp;&amp; work[8] == '&#92;0' &amp;&amp; work[11] == '&#92;0' &amp;&amp;
                    strcmp(backup, "LAB,A102-OK:3") == 0);
    printf("STRTOK_MUTATION_PROVED = %s&#92;n&#92;n", strtokOk ? "YES" : "NO");

    /* [4] Mang chuoi 2D phang char[3][16] vs mang con tro const char *[3] */
    puts("=== [4] FLAT 2D STRING ARRAY VS POINTER ARRAY ===");
    char grid[3][16] = {"Uno", "Nano", "Mega"};
    const char *ptrs[3] = {"Uno", "Nano", "Mega"};
    int rowStride = (int)(&amp;grid[1][0] - &amp;grid[0][0]);
    printf("sizeof(grid)=%d sizeof(grid[0])=%d row_stride=%d&#92;n",
           (int)sizeof(grid), (int)sizeof(grid[0]), rowStride);
    printf("sizeof(ptrs)=%d sizeof(ptrs[0])=%d (pointer size on this machine)&#92;n",
           (int)sizeof(ptrs), (int)sizeof(ptrs[0]));
    int flatOk = ((int)sizeof(grid) == 48 &amp;&amp; (int)sizeof(grid[0]) == 16 &amp;&amp;
                  rowStride == 16 &amp;&amp; strcmp(grid[2], ptrs[2]) == 0);
    printf("FLAT_ARRAY_PROVED = %s&#92;n", flatOk ? "YES" : "NO");

    return 0;
}</code></pre>
<p><strong>Vì sao:</strong> In trực tiếp từng byte phơi bày những gì <code>%s</code> che giấu: chữ <code>'F'</code> cũ còn sót sau <code>strcpy(buf, "xy")</code>, các byte <code>'&#92;0'</code> mà <code>strtok</code> đóng thẳng vào <code>work</code>, và bước nhảy phẳng đúng 16 byte của mảng chuỗi 2D <code>char grid[3][16]</code>.</p>

<h4>3. Lời giải <code>q2.c</code></h4>
<pre><code class="language-c">#include &lt;ctype.h&gt;
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

void stripNewline(char s[]) {
    int len = (int)strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

/* Cat dau cach dau chuoi bang memmove (tranh loi UB chong lan cua strcpy). */
char *lTrimSafe(char s[]) {
    int i = 0;
    while (s[i] == ' ') {
        i++;
    }
    if (i &gt; 0) {
        memmove(s, s + i, strlen(s + i) + 1);
    }
    return s;
}

/* Cat dau cach cuoi chuoi co chot i &gt;= 0 (an toan voi chuoi rong/toan dau cach). */
char *rTrimSafe(char s[]) {
    int i = (int)strlen(s) - 1;
    while (i &gt;= 0 &amp;&amp; s[i] == ' ') {
        i--;
    }
    s[i + 1] = '&#92;0';
    return s;
}

/* Cat dau cach 2 dau va nen moi cap "  " o giua xuong con 1 dau cach. */
char *trimSafe(char s[]) {
    rTrimSafe(lTrimSafe(s));
    char *ptr = strstr(s, "  ");
    while (ptr != NULL) {
        memmove(ptr, ptr + 1, strlen(ptr + 1) + 1);
        ptr = strstr(ptr, "  ");
    }
    return s;
}

/* Chuyen chuoi sang chu thuong chuan ISO C (thay cho strlwr). */
char *toLowerStr(char s[]) {
    int i;
    for (i = 0; s[i] != '&#92;0'; i++) {
        s[i] = (char)tolower((unsigned char)s[i]);
    }
    return s;
}

/* Chuan hoa ten: trim + chu thuong + viet hoa chu cai dau moi tu. */
char *nameStrSafe(char s[]) {
    trimSafe(s);
    toLowerStr(s);
    int len = (int)strlen(s);
    int i;
    for (i = 0; i &lt; len; i++) {
        if (i == 0 || s[i - 1] == ' ') {
            s[i] = (char)toupper((unsigned char)s[i]);
        }
    }
    return s;
}

/* Dem so tu (tach boi dau cach) bang tieu chi vi tri bat dau tu. */
int countWords(const char *s) {
    int i;
    int count = 0;
    for (i = 0; s[i] != '&#92;0'; i++) {
        if (s[i] != ' ' &amp;&amp; (i == 0 || s[i - 1] == ' ')) {
            count++;
        }
    }
    return count;
}

/* Dem so dai chu so lien nhau (so nguyen khong dau) trong chuoi. */
int countIntegers(const char *s) {
    int i;
    int count = 0;
    for (i = 0; s[i] != '&#92;0'; i++) {
        if (isdigit((unsigned char)s[i]) &amp;&amp;
            (i == 0 || !isdigit((unsigned char)s[i - 1]))) {
            count++;
        }
    }
    return count;
}

int main(void) {
    char rawName[128] = "";
    char trimmed[128] = "";
    char stdName[128] = "";
    char logLine[256] = "";

    if (fgets(rawName, (int)sizeof(rawName), stdin) != NULL) {
        stripNewline(rawName);
    }
    if (fgets(logLine, (int)sizeof(logLine), stdin) != NULL) {
        stripNewline(logLine);
    }

    strcpy(trimmed, rawName);
    trimSafe(trimmed);

    strcpy(stdName, rawName);
    nameStrSafe(stdName);

    printf("RAW_NAME: [%s]&#92;n", rawName);
    printf("TRIMMED:  [%s]&#92;n", trimmed);
    printf("NAME_STD: [%s]&#92;n", stdName);
    printf("NAME_WORDS: %d&#92;n", countWords(stdName));
    printf("LOG_WORDS: %d&#92;n", countWords(logLine));
    printf("LOG_INTEGERS: %d&#92;n", countIntegers(logLine));

    return 0;
}</code></pre>
<p><strong>Vì sao:</strong> <code>memmove</code> hợp lệ tuyệt đối khi nguồn và đích chồng lấn trong chuẩn C11; điều kiện đoản mạch <code>i &gt;= 0</code> chặn đứng lỗi đọc <code>s[-1]</code> trên chuỗi rỗng/toàn dấu cách; tìm tiếp từ <code>ptr</code> thay vì từ đầu <code>s</code> tránh quét lại đoạn đầu đã sạch.</p>

<h4>4. Lời giải <code>q3.c</code></h4>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

void stripNewline(char s[]) {
    int len = (int)strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

/* Thay tat ca lan xuat hien khong chong lan cua subStr trong source bang repStr.
 * Dung memmove an toan cho moi truong hop do dai va kiem tra suc chua cap.
 * Tra ve so lan thay, hoac -1 neu sap tran bo dem. */
int replaceAllSafe(char source[], int cap, const char subStr[], const char repStr[]) {
    int subL = (int)strlen(subStr);
    int repL = (int)strlen(repStr);
    if (subL == 0) {
        return 0;
    }

    int curLen = (int)strlen(source);
    int replaced = 0;
    char *ptr = strstr(source, subStr);

    while (ptr != NULL) {
        if (curLen - subL + repL + 1 &gt; cap) {
            return -1;
        }
        memmove(ptr + repL, ptr + subL, strlen(ptr + subL) + 1);
        for (int i = 0; i &lt; repL; i++) {
            ptr[i] = repStr[i];
        }
        curLen = curLen - subL + repL;
        replaced++;
        ptr = strstr(ptr + repL, subStr);
    }

    return replaced;
}

int main(void) {
    char packet[128] = "";
    char work[128] = "";
    char source[256] = "";
    char subStr[64] = "";
    char repStr[64] = "";

    if (fgets(packet, (int)sizeof(packet), stdin) != NULL) stripNewline(packet);
    if (fgets(source, (int)sizeof(source), stdin) != NULL) stripNewline(source);
    if (fgets(subStr, (int)sizeof(subStr), stdin) != NULL) stripNewline(subStr);
    if (fgets(repStr, (int)sizeof(repStr), stdin) != NULL) stripNewline(repStr);

    /* Sao luu packet truoc khi goi strtok de bao toan ban goc */
    strcpy(work, packet);
    int tokCount = 0;
    char *tok = strtok(work, ":-,");
    while (tok != NULL) {
        tokCount++;
        printf("TOK[%d]: %s&#92;n", tokCount, tok);
        tok = strtok(NULL, ":-,");
    }
    printf("TOKEN_COUNT: %d&#92;n", tokCount);
    printf("ORIGINAL: [%s]&#92;n", packet);

    int firstIdx = -1;
    if (subStr[0] != '&#92;0') {
        char *found = strstr(source, subStr);
        if (found != NULL) {
            firstIdx = (int)(found - source);
        }
    }
    int replaced = replaceAllSafe(source, (int)sizeof(source), subStr, repStr);

    printf("FIRST_INDEX: %d&#92;n", firstIdx);
    printf("REPLACED: %d&#92;n", replaced);
    printf("RESULT: [%s]&#92;n", source);

    return 0;
}</code></pre>
<p><strong>Vì sao:</strong> Sao lưu <code>packet</code> trước <code>strtok</code> giữ nguyên dữ liệu gốc; kiểm tra <code>curLen - subL + repL + 1 &gt; cap</code> chặn tràn bộ đệm; <code>memmove</code> kết hợp chép từng ký tự và tìm tiếp từ <code>ptr + repL</code> giải gọn cả 3 trường hợp độ dài mà không bao giờ lặp vô tận trên <code>"ok"</code> → <code>"ok_ok"</code>.</p>

<h4>5. Lời giải <code>q4.c</code></h4>
<pre><code class="language-c">#include &lt;ctype.h&gt;
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

#define MAXN 30
#define MAXLEN 41

void clearLine(void) {
    int c;
    while ((c = getchar()) != '&#92;n' &amp;&amp; c != EOF) {
    }
}

void stripNewline(char s[]) {
    int len = (int)strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

void inputList(char list[][MAXLEN], int n) {
    int i;
    for (i = 0; i &lt; n; i++) {
        if (fgets(list[i], MAXLEN, stdin) != NULL) {
            stripNewline(list[i]);
        } else {
            list[i][0] = '&#92;0';
        }
    }
}

/* So sanh 2 chuoi khong phan biet hoa thuong, chuan ISO C. */
int compareIgnoreCase(const char *a, const char *b) {
    int i = 0;
    while (a[i] != '&#92;0' &amp;&amp; b[i] != '&#92;0') {
        int ca = tolower((unsigned char)a[i]);
        int cb = tolower((unsigned char)b[i]);
        if (ca != cb) {
            return ca - cb;
        }
        i++;
    }
    return tolower((unsigned char)a[i]) - tolower((unsigned char)b[i]);
}

/* Sap xep mang chuoi tang dan khong phan biet hoa thuong (hoa thi pha hoa bang strcmp). */
void sortNames(char list[][MAXLEN], int n) {
    int i, j;
    char temp[MAXLEN];
    for (i = 0; i &lt; n - 1; i++) {
        for (j = i + 1; j &lt; n; j++) {
            int cmp = compareIgnoreCase(list[i], list[j]);
            if (cmp &gt; 0 || (cmp == 0 &amp;&amp; strcmp(list[i], list[j]) &gt; 0)) {
                strcpy(temp, list[i]);
                strcpy(list[i], list[j]);
                strcpy(list[j], temp);
            }
        }
    }
}

void printList(char list[][MAXLEN], int n) {
    int i;
    for (i = 0; i &lt; n; i++) {
        printf("%2d. %-24s (len=%d)&#92;n", i + 1, list[i], (int)strlen(list[i]));
    }
}

int containsIgnoreCase(const char *text, const char *kw) {
    char lowText[MAXLEN];
    char lowKw[MAXLEN];
    int i;

    for (i = 0; text[i] != '&#92;0' &amp;&amp; i &lt; MAXLEN - 1; i++) {
        lowText[i] = (char)tolower((unsigned char)text[i]);
    }
    lowText[i] = '&#92;0';

    for (i = 0; kw[i] != '&#92;0' &amp;&amp; i &lt; MAXLEN - 1; i++) {
        lowKw[i] = (char)tolower((unsigned char)kw[i]);
    }
    lowKw[i] = '&#92;0';

    return strstr(lowText, lowKw) != NULL;
}

int searchKeyword(char list[][MAXLEN], int n, const char *kw) {
    int i;
    int matches = 0;
    for (i = 0; i &lt; n; i++) {
        if (containsIgnoreCase(list[i], kw)) {
            printf("  - %s&#92;n", list[i]);
            matches++;
        }
    }
    return matches;
}

int main(void) {
    char list[MAXN][MAXLEN];
    char keyword[MAXLEN] = "";
    int n = 0;

    if (scanf("%d", &amp;n) != 1 || n &lt; 0 || n &gt; MAXN) {
        return 1;
    }
    clearLine();

    inputList(list, n);
    if (fgets(keyword, MAXLEN, stdin) != NULL) {
        stripNewline(keyword);
    }

    sortNames(list, n);

    puts("=== SORTED LIST ===");
    printList(list, n);
    printf("=== SEARCH: [%s] ===&#92;n", keyword);
    int matches = searchKeyword(list, n, keyword);
    printf("MATCHES: %d&#92;n", matches);

    return 0;
}</code></pre>
<p><strong>Vì sao:</strong> <code>clearLine()</code> dọn sạch <code>'&#92;n'</code> thừa sau <code>scanf("%d")</code>; tự viết <code>compareIgnoreCase</code> bằng <code>tolower((unsigned char)...)</code> chạy đồng nhất trên Windows, macOS và Linux; phá hoà bằng <code>strcmp</code> giúp thứ tự kết quả xác định 100%.</p>

<h4>6. Lời giải <code>q5.c</code></h4>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;
#include &lt;string.h&gt;

#define MAX_SLIPS 20

void clearLine(void) {
    int c;
    while ((c = getchar()) != '&#92;n' &amp;&amp; c != EOF) {
    }
}

void stripNewline(char s[]) {
    int len = (int)strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

/* Cap phat dong chuoi tom tat "[DEPT/ROOM] YEAR - BORROWER" vua khit tren Heap. */
char *buildSummary(const char *year, const char *dept, const char *room,
                   const char *borrower, int *outBytes) {
    int need = (int)strlen(dept) + (int)strlen(room) +
               (int)strlen(year) + (int)strlen(borrower) + 8;
    char *buf = (char *)calloc((size_t)need, sizeof(char));
    if (buf == NULL) {
        *outBytes = 0;
        return NULL;
    }

    strcpy(buf, "[");
    strcat(buf, dept);
    strcat(buf, "/");
    strcat(buf, room);
    strcat(buf, "] ");
    strcat(buf, year);
    strcat(buf, " - ");
    strcat(buf, borrower);

    *outBytes = need;
    return buf;
}

int main(void) {
    int n = 0;
    if (scanf("%d", &amp;n) != 1 || n &lt; 0 || n &gt; MAX_SLIPS) {
        return 1;
    }
    clearLine();

    char validRooms[MAX_SLIPS][16];
    int validCount = 0;
    int invalidCount = 0;

    for (int i = 0; i &lt; n; i++) {
        char line[128] = "";
        if (fgets(line, (int)sizeof(line), stdin) != NULL) {
            stripNewline(line);
        }

        char year[8] = "";
        char dept[16] = "";
        char room[16] = "";
        char borrower[41] = "";

        int parsed = sscanf(line, "%4[0-9]%8[A-Z]-%10[^,],%40[^&#92;n]",
                            year, dept, room, borrower);

        if (parsed == 4 &amp;&amp; (int)strlen(year) == 4 &amp;&amp;
            dept[0] != '&#92;0' &amp;&amp; room[0] != '&#92;0' &amp;&amp; borrower[0] != '&#92;0') {
            int bytes = 0;
            char *summary = buildSummary(year, dept, room, borrower, &amp;bytes);
            if (summary == NULL) {
                return 1;
            }
            printf("SLIP %d: %s (bytes=%d)&#92;n", i + 1, summary, bytes);
            free(summary);
            summary = NULL;

            strcpy(validRooms[validCount], room);
            validCount++;
        } else {
            printf("SLIP %d: INVALID&#92;n", i + 1);
            invalidCount++;
        }
    }

    printf("VALID: %d | INVALID: %d&#92;n", validCount, invalidCount);

    if (validCount == 0) {
        puts("ROOMS: NONE");
    } else {
        int totalNeed = 1;
        for (int i = 0; i &lt; validCount; i++) {
            totalNeed += (int)strlen(validRooms[i]);
            if (i &gt; 0) {
                totalNeed += 3; /* " | " */
            }
        }
        char *allRooms = (char *)calloc((size_t)totalNeed, sizeof(char));
        if (allRooms == NULL) {
            return 1;
        }
        for (int i = 0; i &lt; validCount; i++) {
            if (i &gt; 0) {
                strcat(allRooms, " | ");
            }
            strcat(allRooms, validRooms[i]);
        }
        printf("ROOMS: %s (bytes=%d)&#92;n", allRooms, totalNeed);
        free(allRooms);
        allRooms = NULL;
    }

    return 0;
}</code></pre>
<p><strong>Vì sao:</strong> Đọc nguyên dòng bằng <code>fgets</code> rồi phân tích bằng scanset trong <code>sscanf</code> giúp cô lập dòng lỗi mà không làm lệch các dòng phía sau; <code>calloc</code> điền sẵn byte 0 vừa khít trên Heap giúp <code>strcat</code> an toàn ngay lập tức, và mọi lần cấp phát đều đi kèm <code>free</code>.</p>

<h4>7. Lời giải <code>q6.c</code></h4>
<pre><code class="language-c">#include &lt;ctype.h&gt;
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

#define MAX_LOGS 20
#define TAG_LEN 20

void clearLine(void) {
    int c;
    while ((c = getchar()) != '&#92;n' &amp;&amp; c != EOF) {
    }
}

void stripNewline(char s[]) {
    int len = (int)strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

/* Da sua Loi 1: dung toupper chuan ISO C11 thay cho strupr. */
void toUpperStr(char s[]) {
    for (int i = 0; s[i] != '&#92;0'; i++) {
        s[i] = (char)toupper((unsigned char)s[i]);
    }
}

/* Da sua Loi 3: ghi ro chieu thu hai [TAG_LEN] cho tham so mang chuoi. */
void printTags(char tags[][TAG_LEN], int n) {
    printf("TAGS:");
    for (int i = 0; i &lt; n; i++) {
        printf(" %s", tags[i]);
    }
    printf("&#92;n");
}

int main(void) {
    char targetTag[TAG_LEN] = "";
    char tags[MAX_LOGS][TAG_LEN];
    int n = 0;
    int matchCount = 0;

    if (fgets(targetTag, (int)sizeof(targetTag), stdin) != NULL) {
        /* Da sua Loi 4a: cat bo '&#92;n' va '&#92;r' sau fgets */
        stripNewline(targetTag);
    }
    toUpperStr(targetTag);

    if (scanf("%d", &amp;n) != 1 || n &lt; 0 || n &gt; MAX_LOGS) {
        return 1;
    }
    clearLine();

    for (int i = 0; i &lt; n; i++) {
        char raw[128] = "";
        char work[128] = "";

        if (fgets(raw, (int)sizeof(raw), stdin) != NULL) {
            stripNewline(raw);
        }

        /* Da sua Loi 2: dung strcpy thay vi gan mang bang '=' */
        strcpy(work, raw);

        /* Da sua Loi 6: goi strtok tren ban sao work de bao toan raw */
        char *tokTag = strtok(work, "|");
        char *tokRoom = strtok(NULL, "|");
        if (tokTag == NULL) tokTag = "";
        if (tokRoom == NULL) tokRoom = "";

        char tag[TAG_LEN];
        strncpy(tag, tokTag, TAG_LEN - 1);
        tag[TAG_LEN - 1] = '&#92;0';
        toUpperStr(tag);

        /* Da sua Loi 5: luon dat '&#92;0' sau strncpy */
        char prefix[10];
        memset(prefix, '#', 9);
        prefix[9] = '&#92;0';
        strncpy(prefix, tokRoom, 4);
        prefix[4] = '&#92;0';

        strcpy(tags[i], tag);

        /* Da sua Loi 4b: so sanh bang nhau phai la strcmp(...) == 0 */
        if (strcmp(tag, targetTag) == 0) {
            matchCount++;
        }

        printf("[%d] TAG=%s PREFIX=%s RAW=%s&#92;n", i + 1, tag, prefix, raw);
    }

    printTags(tags, n);
    printf("MATCH_COUNT: %d&#92;n", matchCount);

    return 0;
}</code></pre>
<p><strong>Vì sao:</strong> Thay <code>strupr</code> bằng <code>toupper</code>, khai rõ <code>[TAG_LEN]</code>, dùng <code>strcpy</code> để sao chép mảng, cắt <code>&#92;r&#92;n</code>, chạy <code>strtok</code> trên bản sao <code>work</code>, chủ động gắn <code>prefix[4] = '&#92;0'</code> và kiểm <code>strcmp(...) == 0</code> giải quyết dứt điểm cả 6 lỗi Đợt 1 và Đợt 2.</p>

<h4>Output kiểm thử toàn bộ bằng máy chấm (<code>SANITIZE=1 bash cham.sh</code>)</h4>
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
  [DAT]  q3-4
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
  [DAT]  q6-4
----------------------------------------
KET QUA: 20/20 test DAT</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<p>Đã qua sạch 20/20 test và muốn nâng tay nghề lên mức kỹ sư thực chiến? Thử 3 bài mở rộng khó hơn thật dưới đây:</p>
<ol>
<li><strong>Bộ tách CSV giữ nguyên ô rỗng (nâng cấp NV 3):</strong> <code>strtok("EQ02::B101", ":")</code> gộp cặp <code>::</code> nên làm mất cột rỗng ở giữa. Hãy tự viết <code>splitKeepEmpty(const char *src, char delim, char out[][41], int maxFields)</code> dùng <code>strchr</code> để giữ nguyên các ô rỗng (sao cho <code>"EQ02::B101"</code> trả về đúng 3 ô: <code>"EQ02"</code>, <code>""</code>, <code>"B101"</code>). <strong>Đạt khi:</strong> <code>"a,,b,"</code> tách ra đúng 4 ô <code>["a", "", "b", ""]</code> và không hề sửa chuỗi <code>src</code>.</li>
<li><strong><code>replaceAll</code> không phân biệt hoa thường trả về chuỗi Heap tự co giãn (nâng cấp NV 3 &amp; 5):</strong> Thay vì dừng khi đụng trần cố định <code>cap</code>, hãy duyệt lượt 1 đếm số lần khớp để tính chính xác độ dài cuối, cấp phát vừa khít trên Heap bằng <code>calloc</code>, rồi dựng chuỗi kết quả trong đúng 1 lượt quét <code>O(n)</code> không cần dời đuôi lặp đi lặp lại. <strong>Đạt khi:</strong> Thay <code>"a"</code> bằng <code>"12345"</code> 100 lần chạy ngọt không tràn, không rò rỉ dưới <code>SANITIZE=1</code>.</li>
<li><strong>Mảng con trỏ chuỗi động <code>char **</code> (nâng cấp NV 4):</strong> Thay vì lãng phí byte trống trong mảng cố định <code>char list[30][41]</code>, hãy cấp phát <code>char **list = calloc(n, sizeof(char *))</code> trong đó mỗi <code>list[i]</code> chỉ xin đúng <code>strlen(buf) + 1</code> byte; khi sắp xếp chỉ cần <em>hoán đổi con trỏ</em> (<code>char *tmp = list[i]</code> — không cần <code>strcpy</code>!), rồi <code>free</code> từng <code>list[i]</code> trước khi <code>free(list)</code>. <strong>Đạt khi:</strong> Output khớp từng byte với <code>tests/q4-1.ans</code>–<code>q4-3.ans</code> và 0 rò rỉ dưới <code>SANITIZE=1</code>.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Dù công việc hằng ngày của bạn là Node.js/TypeScript trên <strong>cuongthai.com</strong> hay Java/Spring Boot khi thực tập OJT tại FPT Software, bản chất xử lý chuỗi bạn vừa luyện xuất hiện khắp nơi: phân tích dòng log nginx/backend (xem <a href="/courses/log-tu-a-den-z">Đọc &amp; làm chủ Log từ A đến Z</a>), tạo URL slug và làm sạch dữ liệu biểu mẫu không gãy ở ca biên khoảng trắng, lập trình firmware C/C++ cho mạch ESP32 trong đồ án IoT LabFlow (xem <a href="/courses/nhung-iot-chuyen-sau">Điện tử, Nhúng &amp; IoT chuyên sâu</a>), và đọc hiểu cảnh báo lỗ hổng bảo mật CVE bắt nguồn từ tràn bộ đệm chuỗi. Đồng thời, cách gỡ 6 lỗi trong <code>q6.c</code> theo từng đợt cũng là kỹ năng cốt lõi của <a href="/courses/debug-co-phuong-phap">Debug có phương pháp</a>.</p>
<p><strong>3 câu phỏng vấn fresher C / hệ thống hay gặp:</strong></p>
<ul>
<li><strong>Câu 1: <code>char a[] = "abc"</code> khác gì <code>char *p = "abc"</code>? Chuyện gì xảy ra nếu sửa phần tử <code>[0]</code> của từng cái?</strong><br><strong>Trả lời mẫu:</strong> <code>a</code> là một mảng 4 byte trên Stack có thể ghi sửa, chép bản sao của <code>"abc&#92;0"</code> nên <code>a[0] = 'X'</code> hợp lệ và <code>sizeof(a) == 4</code>. <code>p</code> chỉ là một biến con trỏ (8 byte trên máy 64-bit) trỏ tới hằng chuỗi nằm trong vùng nhớ chỉ đọc, nên gán <code>p[0] = 'X'</code> là hành vi không xác định (thường sập bằng <code>SIGBUS</code>/<code>SIGSEGV</code>); hãy luôn khai báo <code>const char *p</code> khi trỏ vào hằng chuỗi.</li>
<li><strong>Câu 2: Vì sao <code>gets()</code> bị xoá khỏi chuẩn C11, và hai bẫy ẩn nguy hiểm của <code>strncpy()</code> với <code>strtok()</code> là gì?</strong><br><strong>Trả lời mẫu:</strong> <code>gets()</code> không nhận kích thước bộ đệm nên chắc chắn gây tràn bộ đệm khi gặp đầu vào dài; phải thay bằng <code>fgets</code> rồi cắt <code>'&#92;n'</code>. <code>strncpy(dst, src, n)</code> không tự ghi <code>'&#92;0'</code> khi <code>strlen(src) &gt;= n</code> nên luôn phải tự gắn <code>dst[n] = '&#92;0'</code>. <code>strtok</code> ghi đè <code>'&#92;0'</code> trực tiếp làm hỏng chuỗi gốc và giữ trạng thái tĩnh ẩn (không lồng vòng lặp, không an toàn đa luồng), nên cần sao lưu chuỗi trước hoặc dùng <code>strtok_r</code> trên POSIX.</li>
<li><strong>Câu 3: Vì sao tham số hàm C cho phép <code>char list[][41]</code> mà báo lỗi với <code>char list[][]</code>, và vì sao không truyền được <code>char list[5][41]</code> vào tham số <code>char **</code>?</strong><br><strong>Trả lời mẫu:</strong> Mảng 2 chiều lưu phẳng theo từng hàng trong RAM, nên trình biên dịch bắt buộc phải biết bề rộng hàng (<code>41</code>) mới tính được địa chỉ <code>list[i]</code> là <code>base + i * 41</code>. Còn <code>char **</code> chờ một mảng các con trỏ chứ không phải khối ký tự phẳng — kiểu suy biến thật của <code>char [][41]</code> là <code>char (*)[41]</code>, truyền nhầm sang <code>char **</code> sẽ khiến chương trình đọc ký tự như địa chỉ và sập ngay.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Null terminator (ký tự kết thúc chuỗi <code>'&#92;0'</code>)</span><span class="v">Byte có giá trị số 0 (khác ký tự số <code>'0'</code> có mã ASCII 48) đánh dấu điểm dừng của mọi chuỗi C hợp lệ.</span></div>
<div class="kv"><span class="k"><code>strlen</code> vs. <code>sizeof</code> (độ dài chuỗi vs. kích thước bộ nhớ)</span><span class="v"><code>strlen</code> đếm số ký tự trước byte <code>'&#92;0'</code> đầu tiên lúc chạy; <code>sizeof</code> trả về tổng số byte của mảng (hoặc kích thước con trỏ nếu là <code>char *</code>).</span></div>
<div class="kv"><span class="k">Scanset (tập ký tự lọc <code>%[...]</code>)</span><span class="v">Định dạng của <code>scanf</code>/<code>sscanf</code> chỉ đọc các ký tự thuộc tập cho phép (hoặc phủ định bằng <code>^</code>) và để lại ký tự dừng trong bộ đệm.</span></div>
<div class="kv"><span class="k">Buffer overflow (tràn bộ đệm)</span><span class="v">Lỗi ghi vượt quá kích thước mảng <code>char</code> (do <code>gets</code>, <code>strcpy</code> hoặc <code>%s</code> không giới hạn độ rộng), phá hỏng biến kề hoặc tạo lỗ hổng bảo mật.</span></div>
<div class="kv"><span class="k"><code>memmove</code> (sao chép vùng nhớ an toàn chồng lấn)</span><span class="v">Hàm trong <code>&lt;string.h&gt;</code> cho phép sao chép an toàn ngay cả khi vùng nguồn và vùng đích chồng lên nhau trong cùng một mảng.</span></div>
<div class="kv"><span class="k">In-place mutation (biến đổi tại chỗ)</span><span class="v">Sửa trực tiếp mảng ký tự mà nơi gọi truyền vào (như <code>strtok</code>, <code>lTrimSafe</code>, <code>replaceAllSafe</code>) mà không tạo mảng mới.</span></div>
<div class="kv"><span class="k">Row-major string array (mảng chuỗi phẳng 2 chiều)</span><span class="v">Mảng <code>char list[N][M]</code> chiếm một khối liền mạch <code>N × M</code> byte, mỗi hàng chứa tối đa <code>M - 1</code> ký tự kèm <code>'&#92;0'</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Mọi chuỗi C đều là mảng <code>char</code> kết thúc bằng <code>'&#92;0'</code> (quy tắc <code>n + 1</code>); khi <code>%s</code> in ra kết quả lạ, hãy in từng byte mã ASCII để thấy sự thật trong RAM.</li>
<li>Luôn nhập dòng an toàn bằng vòng lặp <code>getchar()</code> có chặn trần hoặc <code>fgets</code> + cắt <code>&#92;r&#92;n</code>, dọn sạch <code>'&#92;n'</code> thừa sau <code>scanf("%d")</code>, và tránh tuyệt đối <code>gets()</code>, <code>strupr</code>, <code>strlwr</code>.</li>
<li>Thao tác chuỗi bằng hàm <code>&lt;string.h&gt;</code> thay vì toán tử (<code>strcmp(a, b) == 0</code>, chỉ kiểm dấu), sao lưu trước khi gọi <code>strtok</code>, tự gắn <code>'&#92;0'</code> sau <code>strncpy</code>, và dùng <code>memmove</code> khi dịch chuyển trong cùng một mảng.</li>
<li>Truyền mảng chuỗi 2D luôn ghi rõ bề rộng hàng (<code>char list[][MAXLEN], int n</code>), sắp xếp bằng so sánh khả chuyển + hoán đổi 3 lệnh <code>strcpy</code>, và cấp phát chuỗi kích thước động bằng <code>calloc</code> + <code>free</code>.</li>
<li>Bước tiếp theo: làm thêm <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-workshop4">Workshop 4</a> trên <a href="/code-lab/c?ref=%2Fcourses%2Fprogramming-fundamentals%2Flearn&amp;reflabel=PRF192%20%E2%80%94%20C%C6%A1%20s%E1%BB%9F%20l%E1%BA%ADp%20tr%C3%ACnh">Code Lab C</a>, làm <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-9-quiz">Quiz chương 9</a> để chốt kiến thức, rồi chuyển sang <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-1-file">Chương 10 — Tệp tin</a> (kèm <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-n1-1-debug">N1.1 — Đọc lỗi &amp; debug</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-n1-2-loi-kinh-dien">N1.2 — 10 lỗi C kinh điển</a>).</li>
</ul>

<a class="link-card" href="https://en.cppreference.com/w/c" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">cppreference — Tài liệu chuẩn thư viện C</span><span class="lc-sub">Tra cứu nguyên mẫu chính thức của &lt;string.h&gt;, &lt;ctype.h&gt;, &lt;stdio.h&gt;, &lt;stdlib.h&gt;, ca biên và việc loại bỏ gets() từ C11.</span></span>
</a>
<a class="link-card" href="https://en.cppreference.com/w/c/io/fscanf" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">cppreference — Đặc tả scanf / sscanf &amp; Scanset (%[...])</span><span class="lc-sub">Quy tắc giới hạn độ rộng (%Ns), tập ký tự scanset (%[0-9], %[^,]), giá trị trả về và ký tự còn sót trong bộ đệm stdin.</span></span>
</a>
<a class="link-card" href="https://en.cppreference.com/w/c/io/fprintf" target="_blank" rel="noopener">
  <span class="lc-ico">🖨️</span>
  <span class="lc-body"><span class="lc-title">cppreference — Định dạng xuất printf</span><span class="lc-sub">Cách dùng độ rộng cột, căn lề trái và cắt tối đa số ký tự hiển thị cho chuỗi (như %-12.12s).</span></span>
</a>
<a class="link-card" href="https://clang.llvm.org/docs/AddressSanitizer.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Clang AddressSanitizer</span><span class="lc-sub">Cách cờ -fsanitize=address phát hiện ngay lúc chạy lỗi tràn bộ đệm chuỗi trên Stack/Heap, quên byte kết thúc và rò rỉ bộ nhớ.</span></span>
</a>
</div>
`,
};
