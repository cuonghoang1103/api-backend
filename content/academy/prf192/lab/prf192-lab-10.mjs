/**
 * PRF192 — 🧪 Lab 10 — C Files: Text/Binary I/O, fopen Modes & fseek for LabFlow / 🧪 Lab 10 — Tệp tin C: Text/Binary, Chế độ fopen & fseek cho LabFlow
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-prf192/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (soat/prf192-lab-10.v*.md). Ghép bằng ghep-lab-academy.mjs 2026-12-06T22:49.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-prf192/chay/prf192-lab-10/. SINH LẠI bằng ghep.mjs của làn — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 10 — C Files: Text/Binary I/O, fopen Modes & fseek for LabFlow|||🧪 Lab 10 — Tệp tin C: Text/Binary, Chế độ fopen & fseek cho LabFlow",
  slug: "prf192-lab-10",
  type: 'EXERCISE',
  description: "Buổi luyện thực hành kiểu đề chấm máy cho Chương 10 PRF192 (CLO9): 6 bài C luyện đọc/ghi ký tự (fgetc/fputc với int c), lọc dòng & nối đuôi (fgets/fputs + chế độ \"a\"), báo cáo định dạng 2 lượt (fscanf/fprintf + rewind), tệp nhị phân struct (fwrite/fread), cập nhật tại chỗ truy cập ngẫu nhiên (\"r+b\", fseek với SEEK_SET/SEEK_CUR/SEEK_END, ftell), chụp X-quang byte đĩa với file_probe.c, máy chấm cham.sh và cứu 6 lỗi tệp tin kinh điển 2 đợt.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Practical Lab · Files in C: Text &amp; Binary I/O, fopen Modes &amp; fseek (PE-Style Drill)</span>
<h2>Make LabFlow survive restarts in C: text &amp; binary file I/O, fopen modes, random-access fseek &amp; 6-bug rescue</h2>
<p class="lead">Across <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-8">Lab 8</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-9">Lab 9</a>, every array, <code>struct</code>, and string lived in RAM — the second your program exited, everything vanished. Chapter 10 teaches <strong>CLO9</strong>: saving and loading persistent data on secondary storage via <code>&lt;stdio.h&gt;</code>. In this PE-style auto-graded lab, you will build five real LabFlow file modules (<code>q1.c</code>–<code>q5.c</code>), X-ray raw disk bytes and <code>fopen</code> modes with <code>file_probe.c</code>, and rescue a teammate's broken audit logger packed with 6 classic Chapter 10 bugs across two waves (<code>q6.c</code>).</p>

<h3>🎬 Scenario</h3>
<p>Two concrete goals drive this lab. First, per the PRF192 syllabus (<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-final-exam-pe">PE guide</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-final-exam-fe">FE guide</a>), <strong>CLO9 (Files)</strong> is evaluated through Progress Test 2, Workshop 5, your course Assignment, and the Final Exam — and drilling it in exact machine-graded PE format (byte-exact stdout comparison via <code>cham.sh</code>) hardens the same defensive I/O habits you need under an 85-minute exam clock. Second, the <strong>LabFlow</strong> console app (lab-room booking and equipment borrowing from your SWP391 path) now needs real persistence on disk: normalizing equipment handoff notes, filtering and appending sensor event logs, generating two-pass borrowing-fee reports, storing fixed-size binary equipment catalogs, updating individual stock records in place without rewriting the whole file, and keeping audit logs intact.</p>
<p>Read every Chapter 10 foundation lesson before coding: <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-0a-slides-tep-tin-mo-tep">10.0a — What is a file, text vs binary &amp; fopen (slides 1–21)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-0b-slides-doc-ghi-tep-fseek">10.0b — Reading/writing text &amp; binary files, fseek &amp; rewind (slides 22–42)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-1-file">10.1 — File concepts · text vs binary</a>, and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-2-doc-ghi-file">10.2 — Opening, reading, writing &amp; closing files</a>. Chapter 10 also has <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-workshop5">Workshop 5 — File read/write</a> (saving and appending a student list to <code>sinhvien.txt</code>); this lab does <strong>not</strong> repeat Workshop 5 — complete Workshop 5 separately on <a href="/code-lab/c?ref=%2Fcourses%2Fprogramming-fundamentals%2Flearn&amp;reflabel=PRF192%20%E2%80%94%20C%C6%A1%20s%E1%BB%9F%20l%E1%BA%ADp%20tr%C3%ACnh">Code Lab C</a> for extra practice. Estimated duration: <strong>80–100 minutes</strong>.</p>

<div class="callout ok"><p><strong>Everyday mental models for Chapter 10's hardest ideas:</strong></p>
<ul>
<li><strong>RAM vs. File on disk:</strong> RAM is a <strong>classroom whiteboard</strong> — super fast to scribble on, but wiped clean the moment you leave the room (exit the program). A file is a <strong>labeled notebook on a bookshelf (SSD/HDD)</strong> that is still there tomorrow morning.</li>
<li><strong>File pointer (<code>FILE *fp</code>):</strong> Picture a <strong>metal bookmark clip</strong> holding both the notebook's identity and the exact page/byte position you are reading or writing next. You never copy the notebook itself into <code>fp</code>; you only pass the 8-byte clip to <code>&lt;stdio.h&gt;</code> functions.</li>
<li><strong><code>"w"</code> vs. <code>"a"</code> vs. <code>"r+b"</code> modes:</strong> Opening with <code>"w"</code> feeds the existing notebook into a <strong>paper shredder the instant you open it</strong> (0 bytes before you write a single character!). Opening with <code>"a"</code> locks your pen to the <strong>very last blank page</strong> — even if you flip to page 1 with <code>fseek</code>, writes still land at the end. Opening with <code>"r+b"</code> lets you erase and rewrite <strong>one specific fixed-size slot in place</strong> without touching the rest.</li>
<li><strong>Text file vs. Binary file:</strong> Writing <code>12345</code> in text mode is <strong>writing out the five digits <code>'1' '2' '3' '4' '5'</code> in pen</strong> (5 ASCII bytes, readable by Notepad). Writing <code>12345</code> in binary mode is <strong>photocopying the exact 4 raw bytes sitting in RAM</strong> (<code>39 30 00 00</code> on x86/ARM64 PCs — compact and exact, unreadable in Notepad).</li>
<li><strong><code>fseek</code> on fixed-size binary structs:</strong> A binary file of <code>LabDevice</code> structs (24 bytes each) is a <strong>row of numbered lockers on disk</strong>. Record <code>k</code> (0-based) starts at byte <code>k * 24</code>, so <code>fseek(f, (long)k * sizeof(LabDevice), SEEK_SET)</code> teleports straight there without scanning records <code>0..k-1</code>.</li>
</ul></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1 · q1.c + probe</span><span class="lz-t">fgetc/fputc &amp; Disk X-Ray</span><span class="lz-d">Copy/uppercase notes using <code>int c</code> + <code>EOF</code> guard, handle missing files, and verify text vs. binary bytes &amp; modes in <code>file_probe.c</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 2 · q2.c</span><span class="lz-t">fgets Filter &amp; Append</span><span class="lz-d">Filter LabFlow event logs line-by-line (<code>fgets</code> stripping <code>&#92;r&#92;n</code> / <code>fputs</code> + explicit <code>'&#92;n'</code>) and safely append an operator note using mode <code>"a"</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 3 · q3.c</span><span class="lz-t">2-Pass fscanf &amp; rewind</span><span class="lz-d">Compute total/average fee in Pass 1 (<code>while (fscanf(...) == 4)</code>), call <code>rewind(in)</code>, and write an aligned report in Pass 2.</span></div>
<div class="lz-step"><span class="lz-k">Task 4 · q4.c</span><span class="lz-t">Binary Struct Catalog</span><span class="lz-d">Serialize <code>LabDevice</code> structs (24 bytes each) with <code>"wb"</code>/<code>fwrite</code>, deserialize with <code>"rb"</code>/<code>fread</code>, and verify <code>ferror</code>/byte count.</span></div>
<div class="lz-step"><span class="lz-k">Task 5 · q5.c</span><span class="lz-t">Random-Access fseek</span><span class="lz-d">Open in <code>"r+b"</code>, count records via <code>SEEK_END</code> + <code>ftell</code>, jump via <code>SEEK_SET</code>, step back via <code>SEEK_CUR</code>, update in place, and <code>rewind</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 6 · q6.c</span><span class="lz-t">6-Bug Rescue (2 Waves)</span><span class="lz-d">Wave 1 fixes 3 compile errors (<code>file</code>, <code>'r'</code>, swapped <code>fputc</code>); Wave 2 fixes 3 silent runtime bugs (<code>NULL</code>, <code>!feof</code>, <code>"w"</code> + <code>fputs</code> <code>'&#92;n'</code>).</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · Handle &amp; Lifecycle</span><span class="lz-v">Always follow the 4-step skeleton: declare <code>FILE *fp</code> → <code>fopen(path, mode)</code> → check <code>if (fp == NULL)</code> → <code>fclose(fp)</code> to flush RAM buffers to disk.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Text Streams</span><span class="lz-v">Matched pairs only: <code>fgetc</code> (into <code>int c</code>) / <code>fputc(c, f)</code>, <code>fgets</code> (keeps <code>'&#92;n'</code>, must strip) / <code>fputs</code> (does NOT auto-add <code>'&#92;n'</code>, must call <code>fputc('&#92;n', f)</code>), <code>fscanf(...) == k</code> / <code>fprintf</code>. Never loop on <code>!feof(f)</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Binary Records</span><span class="lz-v">Always include <code>'b'</code> (<code>"rb"</code>, <code>"wb"</code>, <code>"r+b"</code>), pass <code>sizeof(Struct)</code>, check element count <code>== 1</code> (never <code>!= EOF</code>), and never mix text/binary readers.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · Random Access</span><span class="lz-v"><code>fseek(f, offset, SEEK_SET / SEEK_CUR / SEEK_END)</code>, <code>ftell(f)</code>, and <code>rewind(f)</code> (resets position AND clears <code>ferror</code>). Always seek/flush when switching read ↔ write on <code>"+"</code> streams.</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>By the end of this lab, you will be able to demonstrate five core Chapter 10 (CLO9) competencies:</p>
<ul>
<li>I can open, verify (<code>== NULL</code>), and close (<code>fclose</code>) files safely, choose the right <code>fopen</code> access mode (<code>"r"</code>, <code>"w"</code>, <code>"a"</code>, <code>"rb"</code>, <code>"wb"</code>, <code>"r+b"</code>), and read/write characters cleanly using <code>int c</code> with <code>fgetc</code>/<code>fputc</code>.</li>
<li>I can process line-oriented text files with <code>fgets</code> (stripping <code>&#92;r&#92;n</code>) and <code>fputs</code> (supplying explicit <code>'&#92;n'</code>), and append new records with mode <code>"a"</code> without wiping existing data.</li>
<li>I can run two-pass formatted text analytics using <code>while (fscanf(...) == k)</code>, <code>rewind(f)</code>, and aligned <code>fprintf</code> output without loading the entire file into RAM.</li>
<li>I can store and load fixed-size <code>struct</code> records in binary files using <code>fwrite</code>/<code>fread</code>, verify exact byte sizes with <code>fseek(..., SEEK_END)</code> + <code>ftell</code>, and update individual records in place using <code>"r+b"</code> with <code>SEEK_SET</code> and negative <code>SEEK_CUR</code> offsets.</li>
<li>I can diagnose and fix 6 classic Chapter 10 bugs across compile-time errors and silent runtime failures (<code>NULL</code> crash, <code>!feof</code> duplicate last record, <code>"w"</code> log wipe, and missing <code>'&#92;n'</code> in <code>fputs</code>).</li>
</ul>

<div class="callout ok"><p><strong>Done when (whole lab):</strong></p><ul>
<li>All six tasks <code>q1.c</code>–<code>q6.c</code> and <code>file_probe.c</code> compile cleanly under <code>-std=c11 -Wall -Wextra</code> with <strong>0 errors and 0 warnings</strong>.</li>
<li>Running <code>bash cham.sh</code> inside <code>khoi-dau/</code> outputs <code>KET QUA: 18/18 test DAT</code> (optional extra check on macOS/Linux/WSL: <code>SANITIZE=1 bash cham.sh</code> also passes <code>18/18</code> with zero AddressSanitizer/UBSan errors; Windows Dev-C++ users are not penalized for skipping <code>SANITIZE=1</code>).</li>
<li>After completing <code>TODO 1B-1</code>, <code>TODO 1B-2</code>, and <code>TODO 1B-3</code> in <code>file_probe.c</code>, running <code>./file_probe</code> prints <code>YES</code> on all four platform-independent checks: <code>TEXT_VS_BIN_PROVED = YES</code>, <code>TRUNCATE_AND_NULL_PROVED = YES</code>, <code>APPEND_RULE_PROVED = YES</code>, and <code>FPUTS_AND_REWIND_PROVED = YES</code>.</li>
<li>Zero non-standard or unsafe shortcuts: no <code>fgetw</code>/<code>putw</code>, no <code>gets</code>, no <code>while (!feof(f))</code> loop condition, no <code>fflush(stdin)</code>, no <code>conio.h</code>, no <code>system("pause")</code>, and no <code>%zu</code>/<code>%lld</code>.</li>
</ul></div>

<h3>🧰 Setup</h3>
<p>You need a C11 compiler (Dev-C++ / MinGW-w64 or VS Code + MinGW-w64 on Windows, Apple clang via <code>gcc</code>/<code>clang</code> on macOS, or GCC on Linux). If not installed yet, follow <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-0-5-cai-dat-moi-truong">Lesson 0.5 — Installing Dev-C++ / VS Code</a>.</p>
<p class="note-ct"><strong>Authoring environment &amp; cross-platform notes:</strong> Every command, compiler diagnostic, and expected output in this lab was compiled and run for real on the authoring machine (<strong>macOS arm64, Apple clang 21.0.0</strong>, where <code>gcc</code> invokes clang). Keep four platform facts in mind: (1) On Windows Dev-C++/MinGW or Linux GCC, compiler error/warning wording differs from clang — do not expect identical phrasing; always rely on <code>-std=c11 -Wall -Wextra</code>, <code>cham.sh</code>, and code tracing; (2) On Windows, text mode translates <code>'&#92;n'</code> ⇄ <code>&#92;r&#92;n</code> on disk, so binary files MUST use <code>"rb"</code>/<code>"wb"</code>/<code>"r+b"</code> and text readers in this lab strip <code>'&#92;r'</code> so outputs match identically across OSes; (3) In <code>file_probe.c</code>, the 4 binary bytes of <code>12345</code> print as <code>39 30 00 00</code> on little-endian machines (all x86/ARM64 PCs and Macs), while big-endian hardware would print <code>00 00 30 39</code> — "Done when" checks only the four <code>= YES</code> flags; (4) Running with stdin redirection (<code>&lt; tests/q1-1.in</code>) does <em>not</em> echo input lines on screen; typing interactively will show the text you type.</p>
<div class="callout ok"><p><strong>About file extensions in this lab (<code>.dat</code> / <code>.aud</code> / <code>.bin</code>):</strong> As <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-0a-slides-tep-tin-mo-tep">Slide 10.0a (slide 9–10)</a> emphasizes, a file's extension is only a human hint — what makes a file text or binary is <em>how your program reads/writes its bytes</em>. Here, read-only text fixtures live in <code>data/*.dat</code>, temporary outputs generated by your code go into <code>work/</code>, and test inputs/expected outputs live in <code>tests/*.in</code> and <code>tests/*.ans</code>. You can inspect generated text files with <code>cat work/q3_1.dat</code> or binary files with <code>od -tx1 work/q4_1.bin</code> right after running tests.</p></div>

<p><strong>Starter directory layout:</strong></p>
<pre><code class="language-text">khoi-dau/
├── cham.sh
├── q1.c
├── file_probe.c
├── q2.c
├── q3.c
├── q4.c
├── q5.c
├── q6.c
├── data/
│   ├── note1.dat       note2.dat
│   ├── events1.dat     events2.dat
│   ├── fees1.dat       fees2.dat       fees_empty.dat
│   └── audit_am.dat    audit_pm.dat    audit_single.dat
├── work/
└── tests/
    ├── q1-1.in  q1-1.ans  q1-2.in  q1-2.ans  q1-3.in  q1-3.ans
    ├── q2-1.in  q2-1.ans  q2-2.in  q2-2.ans  q2-3.in  q2-3.ans
    ├── q3-1.in  q3-1.ans  q3-2.in  q3-2.ans  q3-3.in  q3-3.ans
    ├── q4-1.in  q4-1.ans  q4-2.in  q4-2.ans  q4-3.in  q4-3.ans
    ├── q5-1.in  q5-1.ans  q5-2.in  q5-2.ans  q5-3.in  q5-3.ans
    └── q6-1.in  q6-1.ans  q6-2.in  q6-2.ans  q6-3.in  q6-3.ans</code></pre>

<p><strong>Step 1 — Build the entire starter kit locally</strong> (macOS Terminal, Linux Terminal, or <strong>Git Bash</strong> on Windows). Copy and run this single command block — it creates <code>khoi-dau/</code> containing <code>cham.sh</code>, <code>q1.c</code>–<code>q6.c</code>, <code>file_probe.c</code>, all 10 fixture files in <code>data/</code>, an empty <code>work/</code> folder, and all 18 test pairs (<code>.in</code> + <code>.ans</code>):</p>
<pre><code class="language-bash">mkdir -p khoi-dau/tests khoi-dau/data khoi-dau/work &amp;&amp; cd khoi-dau
cat &gt; cham.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
# May cham nho kieu PE cho Lab chuong 10 (chay tren macOS / Linux / Git Bash Windows)
# Cach dung:
#   bash cham.sh                -&gt; cham tat ca q1..q6 (chuan C11 + -Wall -Wextra)
#   bash cham.sh q1             -&gt; cham rieng q1
#   SANITIZE=1 bash cham.sh     -&gt; bat them -g -fsanitize=address,undefined (macOS / Linux)

set -u

CC="&#36;{CC:-gcc}"
SANITIZE="&#36;{SANITIZE:-0}"

mkdir -p work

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
            echo "  [SAP]  $name (ma thoat $rc - kha nang con tro NULL / loi bo nho)"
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
/* Lab 10 - Task 1A: Sao chep &amp; chuan hoa ghi chu thiet bi bang fgetc/fputc
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q1 q1.c
 */
#include &lt;stdio.h&gt;
#include &lt;ctype.h&gt;
#include &lt;string.h&gt;

static void stripNewline(char *s) {
    size_t len = strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

int main(void) {
    char inPath[128];
    char outPath[128];

    if (fgets(inPath, sizeof(inPath), stdin) == NULL) return 0;
    if (fgets(outPath, sizeof(outPath), stdin) == NULL) return 0;
    stripNewline(inPath);
    stripNewline(outPath);

    /* TODO 1A-1: Mo tep inPath o che do "r".
     * Neu in == NULL: in "ERROR: CANNOT OPEN %s&#92;n" va return 0.
     */

    /* TODO 1A-2: Mo tep outPath o che do "w".
     * Neu out == NULL: dong in, in "ERROR: CANNOT CREATE %s&#92;n" va return 0.
     */

    /* TODO 1A-3: Doc tung ky tu bang: int c; while ((c = fgetc(in)) != EOF)
     * - Bo qua '&#92;r' de thong ke giong nhau giua Windows va macOS/Linux.
     * - Dem chars, digits (isdigit((unsigned char)c)), lines (dem '&#92;n', va neu
     *   tep khong rong ma ky tu cuoi khac '&#92;n' thi cong them 1 dong).
     * - Doi chu thuong sang HOA bang toupper((unsigned char)c) roi ghi bang fputc.
     * - Dong ca in va out bang fclose.
     */

    /* TODO 1A-4: Mo lai outPath o che do "r", in "=== OUTPUT FILE ===&#92;n",
     * in toan bo noi dung tep bang fgetc/putchar (neu ky tu cuoi tep khac '&#92;n'
     * va chars &gt; 0 thi in them '&#92;n' truoc khi in thong ke), dong tep, roi in:
     *   CHARS: %d&#92;n
     *   LINES: %d&#92;n
     *   DIGITS: %d&#92;n
     */

    return 0;
}
EOF
cat &gt; file_probe.c &lt;&lt;'EOF'
/* Lab 10 - Task 1B: Chup X-quang byte tep tin tren dia (Text vs Binary, fopen, fputs, rewind)
 * Bien dich: gcc -std=c11 -Wall -Wextra -o file_probe file_probe.c &amp;&amp; ./file_probe
 */
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

static void printHexBytes(const char *path) {
    FILE *f = fopen(path, "rb");
    if (f == NULL) {
        printf("(cannot open)");
        return;
    }
    int c;
    int first = 1;
    while ((c = fgetc(f)) != EOF) {
        if (!first) putchar(' ');
        printf("%02x", c);
        first = 0;
    }
    fclose(f);
}

int main(void) {
    /* [1] EOF va so sanh kich thuoc Text vs Binary cho so 12345 */
    int val = 12345;
    FILE *ft = fopen("work/probe_num.dat", "w");
    if (ft == NULL) return 1;
    fprintf(ft, "%d", val);
    fclose(ft);

    FILE *fb = fopen("work/probe_num.bin", "wb");
    if (fb == NULL) return 1;
    fwrite(&amp;val, sizeof(int), 1, fb);
    fclose(fb);

    long textBytes = 0;
    long binBytes = 0;

    /* TODO 1B-1: Mo "work/probe_num.dat" va "work/probe_num.bin" o che do "rb",
     * dung fseek(f, 0, SEEK_END) va ftell(f) de do textBytes va binBytes, roi fclose.
     */

    printf("[1] EOF = %d&#92;n", EOF);
    printf("[1] Text &#92;"12345&#92;": %ld bytes | hex = ", textBytes);
    printHexBytes("work/probe_num.dat");
    printf("&#92;n");
    printf("[1] Bin  12345 : %ld bytes | hex = ", binBytes);
    printHexBytes("work/probe_num.bin");
    printf("&#92;n");
    printf("[1] TEXT_VS_BIN_PROVED = %s&#92;n",
           (textBytes == 5 &amp;&amp; binBytes == (long)sizeof(int)) ? "YES" : "NO");

    /* [2] fopen("w") xoa trang NGAY LUC MO va fopen("r") tra NULL khi thieu tep */
    FILE *fw = fopen("work/probe_trunc.dat", "w");
    if (fw == NULL) return 1;
    fputs("HELLO", fw);
    fclose(fw);

    long afterTrunc = -1;
    /* TODO 1B-2: Mo lai "work/probe_trunc.dat" bang che do "w" roi fclose NGAY
     * (khong ghi gi ca). Sau do mo lai bang "rb", dung fseek/ftell gan vao afterTrunc,
     * roi fclose.
     */

    FILE *missing = fopen("work/probe_does_not_exist.dat", "r");
    int isMissingNull = (missing == NULL);
    if (missing != NULL) fclose(missing);

    printf("[2] Size after fopen(&#92;"w&#92;") + fclose without writing: %ld bytes&#92;n", afterTrunc);
    printf("[2] fopen missing file with &#92;"r&#92;" returned NULL: %s&#92;n", isMissingNull ? "YES" : "NO");
    printf("[2] TRUNCATE_AND_NULL_PROVED = %s&#92;n",
           (afterTrunc == 0 &amp;&amp; isMissingNull) ? "YES" : "NO");

    /* [3] Luat noi duoi "a+": du fseek ve 0 van ghi o cuoi tep */
    FILE *fa = fopen("work/probe_append.dat", "w");
    if (fa == NULL) return 1;
    fputs("HELLO", fa);
    fclose(fa);

    char appendBuf[16] = "";
    /* TODO 1B-3: Mo "work/probe_append.dat" bang "a+", goi fseek(fa, 0, SEEK_SET),
     * ghi ky tu 'X' bang fputc('X', fa), goi rewind(fa), doc chuoi vao appendBuf
     * bang fgets(appendBuf, sizeof(appendBuf), fa), roi fclose(fa).
     */

    printf("[3] Content after fseek(0) + fputc('X') in &#92;"a+&#92;": &#92;"%s&#92;"&#92;n", appendBuf);
    printf("[3] APPEND_RULE_PROVED = %s&#92;n",
           (strcmp(appendBuf, "HELLOX") == 0) ? "YES" : "NO");

    /* [4] fputs KHONG tu them '&#92;n' va rewind xoa co ferror (fseek thi khong) */
    FILE *fp = fopen("work/probe_fputs.dat", "w");
    if (fp == NULL) return 1;
    fputs("AB", fp);
    fputs("CD", fp);
    fclose(fp);

    fp = fopen("work/probe_fputs.dat", "rb");
    if (fp == NULL) return 1;
    fseek(fp, 0, SEEK_END);
    long fputsBytes = ftell(fp);
    rewind(fp);
    (void)fputc('Z', fp); /* co y ghi tren luong "rb" de bat ferror */
    int errBefore = ferror(fp) ? 1 : 0;
    fseek(fp, 0, SEEK_SET);
    int errAfterFseek = ferror(fp) ? 1 : 0;
    rewind(fp);
    int errAfterRewind = ferror(fp) ? 1 : 0;
    fclose(fp);

    printf("[4] fputs(&#92;"AB&#92;") + fputs(&#92;"CD&#92;") size: %ld bytes (no auto '&#92;&#92;n')&#92;n", fputsBytes);
    printf("[4] ferror: initial=%d -&gt; after fseek=%d -&gt; after rewind=%d&#92;n",
           errBefore, errAfterFseek, errAfterRewind);
    printf("[4] FPUTS_AND_REWIND_PROVED = %s&#92;n",
           (fputsBytes == 4 &amp;&amp; errBefore == 1 &amp;&amp; errAfterFseek == 1 &amp;&amp; errAfterRewind == 0)
               ? "YES" : "NO");

    return 0;
}
EOF
cat &gt; q2.c &lt;&lt;'EOF'
/* Lab 10 - Task 2: Loc log su kien theo muc do (fgets/fputs) va ghi noi them ("a")
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q2 q2.c
 */
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

static void stripNewline(char *s) {
    size_t len = strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

int main(void) {
    char inPath[128];
    char outPath[128];
    char prefix[32];
    char note[128];

    if (fgets(inPath, sizeof(inPath), stdin) == NULL) return 0;
    if (fgets(outPath, sizeof(outPath), stdin) == NULL) return 0;
    if (fgets(prefix, sizeof(prefix), stdin) == NULL) return 0;
    if (fgets(note, sizeof(note), stdin) == NULL) return 0;

    stripNewline(inPath);
    stripNewline(outPath);
    stripNewline(prefix);
    stripNewline(note);

    /* TODO 2-1: Mo inPath ("r"). Neu NULL, in "ERROR: CANNOT OPEN %s&#92;n" va return 0.
     * Mo outPath ("w"). Neu NULL, dong in, in "ERROR: CANNOT CREATE %s&#92;n" va return 0.
     */

    /* TODO 2-2: Doc tung dong tu in bang fgets(line, sizeof(line), in), cat '&#92;r'/'&#92;n'.
     * Neu line bat dau bang prefix (strncmp(line, prefix, strlen(prefix)) == 0):
     *   ghi vao out bang fputs(line, out); fputc('&#92;n', out); va tang matched.
     * Dong in va out.
     */

    /* TODO 2-3: Neu strcmp(note, "NONE") != 0:
     *   mo outPath o che do "a" (KHONG dung "w"!), ghi "[NOTE] %s&#92;n" roi dong tep.
     */

    /* TODO 2-4: Mo lai outPath ("r"), doc tung dong bang fgets, cat '&#92;r'/'&#92;n',
     * in ra stdout theo dang "%d: %s&#92;n" (dem tu 1), dong tep, roi in:
     *   MATCHED: %d&#92;n
     *   TOTAL_LINES: %d&#92;n
     */

    return 0;
}
EOF
cat &gt; q3.c &lt;&lt;'EOF'
/* Lab 10 - Task 3: Bao cao phi muon 2 luot (fscanf, fprintf, rewind)
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q3 q3.c
 */
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

static void stripNewline(char *s) {
    size_t len = strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

int main(void) {
    char inPath[128];
    char outPath[128];

    if (fgets(inPath, sizeof(inPath), stdin) == NULL) return 0;
    if (fgets(outPath, sizeof(outPath), stdin) == NULL) return 0;
    stripNewline(inPath);
    stripNewline(outPath);

    /* TODO 3-1: Mo inPath ("r"). Neu NULL, in "ERROR: CANNOT OPEN %s&#92;n" va return 0.
     * Luot 1: dung while (fscanf(in, "%d %15s %d %lf", &amp;id, code, &amp;hours, &amp;rate) == 4)
     * de dem count va tinh totalFee += hours * rate.
     * Neu count == 0: dong in, in "EMPTY FILE&#92;n" va return 0.
     * Tinh avgFee = totalFee / count.
     */

    /* TODO 3-2: Goi rewind(in) de tua con tro ve dau tep cho Luot 2 (khong mo lai tep).
     * Mo outPath ("w"). Neu NULL, dong in, in "ERROR: CANNOT CREATE %s&#92;n" va return 0.
     * Ghi dong tieu de bang fprintf:
     *   fprintf(out, "%-6s %-10s %5s %9s&#92;n", "ID", "Student", "Hours", "Fee");
     * Luot 2: doc lai bang while (fscanf(...) == 4); voi moi ban ghi co fee &gt;= avgFee:
     *   fprintf(out, "%-6d %-10s %5d %9.2f&#92;n", id, code, hours, fee);
     *   tang aboveAvg.
     * Ghi dong tong ket:
     *   fprintf(out, "COUNT=%d ABOVE_AVG=%d TOTAL=%.2f AVG=%.2f&#92;n",
     *           count, aboveAvg, totalFee, avgFee);
     * Dong in va out.
     */

    /* TODO 3-3: Mo lai outPath ("r"), in toan bo noi dung ra stdout, roi dong tep. */

    return 0;
}
EOF
cat &gt; q4.c &lt;&lt;'EOF'
/* Lab 10 - Task 4: Luu &amp; doc danh muc thiet bi dang tep nhi phan (fwrite/fread)
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q4 q4.c
 */
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

typedef struct {
    int id;
    char code[12];
    float deposit;
    int qty;
} LabDevice;

static void writeDevices(const char *path, int n) {
    /* TODO 4-1: Mo path o che do "wb". Neu NULL, in "ERROR: CANNOT CREATE %s&#92;n" va return.
     * Lap i = 0..n-1:
     *   LabDevice rec;
     *   memset(&amp;rec, 0, sizeof(rec));
     *   Doc tu stdin: scanf("%d %11s %f %d", &amp;rec.id, rec.code, &amp;rec.deposit, &amp;rec.qty)
     *   Ghi bang fwrite(&amp;rec, sizeof(LabDevice), 1, f) (kiem tra == 1).
     * Dong tep bang fclose(f).
     */
    (void)path;
    (void)n;
}

static void readAndReport(const char *path, int minQty) {
    /* TODO 4-2: Mo path o che do "rb". Neu NULL, in "ERROR: CANNOT OPEN %s&#92;n" va return.
     * Tinh tong so byte cua tep: fseek(f, 0, SEEK_END); long fileBytes = ftell(f); rewind(f);
     * Doc tung ban ghi bang: while (fread(&amp;rec, sizeof(LabDevice), 1, f) == 1)
     *   In: printf("ID=%-4d CODE=%-10s DEPOSIT=%7.2f QTY=%d&#92;n",
     *              rec.id, rec.code, rec.deposit, rec.qty);
     *   Cong don totalDeposit += (double)rec.deposit * rec.qty;
     *   Neu rec.qty &lt; minQty thi tang lowStock;
     *   Tang count;
     * Kiem tra ferror(f) sau vong lap, dong tep, roi in:
     *   FILE_BYTES: %ld&#92;n
     *   RECORDS: %d&#92;n
     *   LOW_STOCK: %d&#92;n
     *   TOTAL_DEPOSIT: %.2f&#92;n
     */
    (void)path;
    (void)minQty;
}

int main(void) {
    char binPath[128];
    int n = 0;
    int minQty = 0;

    if (scanf("%127s", binPath) != 1) return 0;
    if (scanf("%d", &amp;n) != 1) return 0;

    writeDevices(binPath, n);

    if (scanf("%d", &amp;minQty) != 1) return 0;
    readAndReport(binPath, minQty);

    return 0;
}
EOF
cat &gt; q5.c &lt;&lt;'EOF'
/* Lab 10 - Task 5: Cap nhat tai cho ban ghi nhi phan ("r+b", fseek, ftell, rewind)
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q5 q5.c
 */
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

typedef struct {
    int id;
    char code[12];
    float deposit;
    int qty;
} LabDevice;

/* Ham tao tep nhi phan ban dau — KHONG CAN SUA HAM NAY */
static int seedBinaryFile(const char *path, int n) {
    FILE *f = fopen(path, "wb");
    if (f == NULL) {
        printf("ERROR: CANNOT CREATE %s&#92;n", path);
        return 0;
    }
    for (int i = 0; i &lt; n; i++) {
        LabDevice rec;
        memset(&amp;rec, 0, sizeof(rec));
        if (scanf("%d %11s %f %d", &amp;rec.id, rec.code, &amp;rec.deposit, &amp;rec.qty) != 4) {
            fclose(f);
            return 0;
        }
        if (fwrite(&amp;rec, sizeof(LabDevice), 1, f) != 1) {
            fclose(f);
            return 0;
        }
    }
    fclose(f);
    return 1;
}

static void processUpdates(const char *path, int q) {
    /* TODO 5-1: Mo path o che do "r+b" (vua doc vua ghi nhi phan, KHONG xoa cu).
     * Neu NULL, in "ERROR: CANNOT OPEN %s&#92;n" va return.
     * Dung fseek(f, 0, SEEK_END) + ftell(f) de lay fileBytes va tinh:
     *   int total = (int)(fileBytes / (long)sizeof(LabDevice));
     */

    /* TODO 5-2: Voi moi truy van trong q dong (idx, deltaQty, newDeposit):
     * - Neu idx &lt; 0 || idx &gt;= total:
     *     printf("UPDATE [%d]: OUT_OF_RANGE&#92;n", idx); continue;
     * - Nhay thang toi ban ghi idx bang SEEK_SET:
     *     fseek(f, (long)idx * (long)sizeof(LabDevice), SEEK_SET);
     * - Doc 1 ban ghi bang fread(&amp;rec, sizeof(LabDevice), 1, f) == 1.
     * - Neu rec.qty + deltaQty &lt; 0:
     *     printf("UPDATE [%d]: INSUFFICIENT_QTY&#92;n", idx); continue;
     * - Cap nhat rec.qty += deltaQty; neu newDeposit &gt;= 0.0f thi rec.deposit = newDeposit;
     * - Lui lai 1 ban ghi bang SEEK_CUR (BAT BUOC truoc khi ghi trong che do "r+b"):
     *     fseek(f, -(long)sizeof(LabDevice), SEEK_CUR);
     * - Ghi de ban ghi bang fwrite(&amp;rec, sizeof(LabDevice), 1, f) == 1 va fflush(f);
     * - In: printf("UPDATE [%d]: OK (ID=%d QTY=%d DEPOSIT=%.2f)&#92;n",
     *              idx, rec.id, rec.qty, rec.deposit);
     */

    /* TODO 5-3: Goi rewind(f), in "=== FINAL INVENTORY ===&#92;n",
     * doc va in toan bo ban ghi bang while (fread(&amp;rec, sizeof(LabDevice), 1, f) == 1):
     *   printf("ID=%-4d CODE=%-10s DEPOSIT=%7.2f QTY=%d&#92;n",
     *          rec.id, rec.code, rec.deposit, rec.qty);
     * Kiem lai kich thuoc tep bang fseek(f, 0, SEEK_END) + ftell(f) va in:
     *   printf("FILE_BYTES: %ld&#92;n", finalBytes);
     * Dong tep bang fclose(f).
     */
    (void)path;
    (void)q;
}

int main(void) {
    char binPath[128];
    int n = 0;
    int q = 0;

    if (scanf("%127s", binPath) != 1) return 0;
    if (scanf("%d", &amp;n) != 1) return 0;
    if (!seedBinaryFile(binPath, n)) return 0;

    if (scanf("%d", &amp;q) != 1) return 0;
    processUpdates(binPath, q);

    return 0;
}
EOF
cat &gt; q6.c &lt;&lt;'EOF'
/* Lab 10 - Task 6: Cuu 6 loi tep tin kinh dien cua dong doi Minh (2 dot)
 * Dot 1: 3 loi bien dich (file vs FILE, 'r' vs "r", fputc nguoc tham so)
 * Dot 2: 3 loi chay am tham (thieu kiem NULL, while(!feof), "w" xoa log cu + fputs thieu '&#92;n')
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q6 q6.c
 */
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

static void stripNewline(char *s) {
    size_t len = strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

/* Ham tao tep log co san truoc khi test — KHONG SUA HAM NAY */
static int seedLogFile(const char *logPath, const char *seedLine) {
    FILE *f = fopen(logPath, "w");
    if (f == NULL) {
        printf("ERROR: CANNOT CREATE %s&#92;n", logPath);
        return 0;
    }
    fprintf(f, "%s&#92;n", seedLine);
    fclose(f);
    return 1;
}

/* Ham in toan bo tep log ra stdout — KHONG SUA HAM NAY */
static void printLogFile(const char *logPath) {
    FILE *f = fopen(logPath, "r");
    if (f == NULL) {
        printf("ERROR: CANNOT OPEN %s&#92;n", logPath);
        return;
    }
    char line[256];
    int lineNo = 0;
    printf("=== AUDIT LOG ===&#92;n");
    while (fgets(line, sizeof(line), f) != NULL) {
        stripNewline(line);
        lineNo++;
        printf("%d: %s&#92;n", lineNo, line);
    }
    fclose(f);
}

/* === PHAN CODE HONG CUA MINH — SUA 6 LOI TRONG HAM NAY === */
static void appendAuditBatch(const char *tag, const char *srcPath, const char *logPath) {
    /* LOI 1 (Dot 1): sai chu hoa/thuong ten kieu FILE */
    file *in = NULL;

    /* LOI 2 (Dot 1): dung nhay don 'r' thay vi chuoi "r" */
    in = fopen(srcPath, 'r');

    /* LOI 4 (Dot 2): quen kiem tra if (in == NULL) truoc khi doc */

    char code[16];
    int qty = 0;
    int items = 0;
    int totalQty = 0;

    /* LOI 5 (Dot 2): while (!feof(in)) khong doc moi -&gt; lap lai ban ghi cuoi! */
    while (!feof(in)) {
        fscanf(in, "%15s %d", code, &amp;qty);
        items++;
        totalQty += qty;
    }
    fclose(in);

    /* LOI 6a (Dot 2): mo bang "w" nen xoa sach log cu thay vi noi them ("a")! */
    FILE *out = fopen(logPath, "w");
    if (out == NULL) {
        printf("ERROR: CANNOT OPEN %s&#92;n", logPath);
        return;
    }

    /* LOI 3 (Dot 1): truyen nguoc thu tu tham so cua fputc(int c, FILE *f) */
    fputc(out, '#');

    char summary[128];
    snprintf(summary, sizeof(summary), "%s ITEMS=%d TOTAL=%d", tag, items, totalQty);

    /* LOI 6b (Dot 2): tuong fputs tu them '&#92;n' nhu puts -&gt; dinh cac dong log vao nhau! */
    fputs(summary, out);

    fclose(out);
}

int main(void) {
    char logPath[128];
    char seedLine[128];
    int batchCount = 0;

    if (fgets(logPath, sizeof(logPath), stdin) == NULL) return 0;
    if (fgets(seedLine, sizeof(seedLine), stdin) == NULL) return 0;
    stripNewline(logPath);
    stripNewline(seedLine);

    if (!seedLogFile(logPath, seedLine)) return 0;

    if (scanf("%d", &amp;batchCount) != 1) return 0;
    for (int i = 0; i &lt; batchCount; i++) {
        char tag[32];
        char srcPath[128];
        if (scanf("%31s %127s", tag, srcPath) != 2) break;
        appendAuditBatch(tag, srcPath, logPath);
    }

    printLogFile(logPath);
    return 0;
}
EOF
cat &gt; data/audit_am.dat &lt;&lt;'EOF'
ESP32 4
PROBE 2
CABLE 5
EOF
cat &gt; data/audit_pm.dat &lt;&lt;'EOF'
SCOPE 1
METER 6
EOF
cat &gt; data/audit_single.dat &lt;&lt;'EOF'
ARDUINO 9
EOF
cat &gt; data/events1.dat &lt;&lt;'EOF'
[INFO] Room B204 opened by SE1801
[ERR] Sensor S04 timeout in B204
[WARN] Low battery on Kit K12
[ERR] Failed RFID scan at A105
[INFO] Room B204 closed
EOF
cat &gt; data/events2.dat &lt;&lt;'EOF'
[WARN] Desk 3 oscilloscope probe loose
[INFO] Firmware sync complete
[WARN] Room A105 humidity high
EOF
cat &gt; data/fees1.dat &lt;&lt;'EOF'
101 SE1801 4 12.50
102 SE1802 2 10.00
103 SE1803 5 15.25
104 SE1804 1 10.00
105 SE1805 3 20.00
EOF
cat &gt; data/fees2.dat &lt;&lt;'EOF'
201 SE1901 2 15.00
202 SE1902 3 10.00
203 SE1903 1 30.00
EOF
: &gt; data/fees_empty.dat
cat &gt; data/note1.dat &lt;&lt;'EOF'
Lab B204: 3 Arduino kits
status: ok (slot 2)
EOF
printf '%s' 'room A105: 12 sensors' &gt; data/note2.dat
cat &gt; tests/q1-1.ans &lt;&lt;'EOF'
=== OUTPUT FILE ===
LAB B204: 3 ARDUINO KITS
STATUS: OK (SLOT 2)
CHARS: 45
LINES: 2
DIGITS: 5
EOF
cat &gt; tests/q1-1.in &lt;&lt;'EOF'
data/note1.dat
work/q1_1.dat
EOF
cat &gt; tests/q1-2.ans &lt;&lt;'EOF'
=== OUTPUT FILE ===
ROOM A105: 12 SENSORS
CHARS: 21
LINES: 1
DIGITS: 5
EOF
cat &gt; tests/q1-2.in &lt;&lt;'EOF'
data/note2.dat
work/q1_2.dat
EOF
cat &gt; tests/q1-3.ans &lt;&lt;'EOF'
ERROR: CANNOT OPEN data/does_not_exist.dat
EOF
cat &gt; tests/q1-3.in &lt;&lt;'EOF'
data/does_not_exist.dat
work/q1_3.dat
EOF
cat &gt; tests/q2-1.ans &lt;&lt;'EOF'
1: [ERR] Sensor S04 timeout in B204
2: [ERR] Failed RFID scan at A105
3: [NOTE] Checked by Cuong
MATCHED: 2
TOTAL_LINES: 3
EOF
cat &gt; tests/q2-1.in &lt;&lt;'EOF'
data/events1.dat
work/q2_1.dat
[ERR]
Checked by Cuong
EOF
cat &gt; tests/q2-2.ans &lt;&lt;'EOF'
1: [WARN] Desk 3 oscilloscope probe loose
2: [WARN] Room A105 humidity high
MATCHED: 2
TOTAL_LINES: 2
EOF
cat &gt; tests/q2-2.in &lt;&lt;'EOF'
data/events2.dat
work/q2_2.dat
[WARN]
NONE
EOF
cat &gt; tests/q2-3.ans &lt;&lt;'EOF'
1: [NOTE] All clear
MATCHED: 0
TOTAL_LINES: 1
EOF
cat &gt; tests/q2-3.in &lt;&lt;'EOF'
data/events1.dat
work/q2_3.dat
[CRIT]
All clear
EOF
cat &gt; tests/q3-1.ans &lt;&lt;'EOF'
ID     Student    Hours       Fee
101    SE1801         4     50.00
103    SE1803         5     76.25
105    SE1805         3     60.00
COUNT=5 ABOVE_AVG=3 TOTAL=216.25 AVG=43.25
EOF
cat &gt; tests/q3-1.in &lt;&lt;'EOF'
data/fees1.dat
work/q3_1.dat
EOF
cat &gt; tests/q3-2.ans &lt;&lt;'EOF'
ID     Student    Hours       Fee
201    SE1901         2     30.00
202    SE1902         3     30.00
203    SE1903         1     30.00
COUNT=3 ABOVE_AVG=3 TOTAL=90.00 AVG=30.00
EOF
cat &gt; tests/q3-2.in &lt;&lt;'EOF'
data/fees2.dat
work/q3_2.dat
EOF
cat &gt; tests/q3-3.ans &lt;&lt;'EOF'
EMPTY FILE
EOF
cat &gt; tests/q3-3.in &lt;&lt;'EOF'
data/fees_empty.dat
work/q3_3.dat
EOF
cat &gt; tests/q4-1.ans &lt;&lt;'EOF'
ID=101  CODE=ESP32_KIT  DEPOSIT=  12.50 QTY=8
ID=102  CODE=PROBE_10X  DEPOSIT=  25.00 QTY=3
ID=103  CODE=USB_CABLE  DEPOSIT=   4.75 QTY=15
FILE_BYTES: 72
RECORDS: 3
LOW_STOCK: 1
TOTAL_DEPOSIT: 246.25
EOF
cat &gt; tests/q4-1.in &lt;&lt;'EOF'
work/q4_1.bin
3
101 ESP32_KIT 12.50 8
102 PROBE_10X 25.00 3
103 USB_CABLE 4.75 15
5
EOF
cat &gt; tests/q4-2.ans &lt;&lt;'EOF'
ID=201  CODE=ARDUINO    DEPOSIT=  18.00 QTY=10
ID=202  CODE=SENSOR_A   DEPOSIT=   6.25 QTY=12
ID=203  CODE=BREADBD    DEPOSIT=   3.50 QTY=20
ID=204  CODE=MULTIMTR   DEPOSIT=  45.00 QTY=6
FILE_BYTES: 96
RECORDS: 4
LOW_STOCK: 0
TOTAL_DEPOSIT: 595.00
EOF
cat &gt; tests/q4-2.in &lt;&lt;'EOF'
work/q4_2.bin
4
201 ARDUINO 18.00 10
202 SENSOR_A 6.25 12
203 BREADBD 3.50 20
204 MULTIMTR 45.00 6
5
EOF
cat &gt; tests/q4-3.ans &lt;&lt;'EOF'
FILE_BYTES: 0
RECORDS: 0
LOW_STOCK: 0
TOTAL_DEPOSIT: 0.00
EOF
cat &gt; tests/q4-3.in &lt;&lt;'EOF'
work/q4_3.bin
0
5
EOF
cat &gt; tests/q5-1.ans &lt;&lt;'EOF'
UPDATE [1]: OK (ID=102 QTY=7 DEPOSIT=27.50)
UPDATE [2]: OK (ID=103 QTY=10 DEPOSIT=4.75)
=== FINAL INVENTORY ===
ID=101  CODE=ESP32_KIT  DEPOSIT=  12.50 QTY=8
ID=102  CODE=PROBE_10X  DEPOSIT=  27.50 QTY=7
ID=103  CODE=USB_CABLE  DEPOSIT=   4.75 QTY=10
FILE_BYTES: 72
EOF
cat &gt; tests/q5-1.in &lt;&lt;'EOF'
work/q5_1.bin
3
101 ESP32_KIT 12.50 8
102 PROBE_10X 25.00 3
103 USB_CABLE 4.75 15
2
1 4 27.50
2 -5 -1
EOF
cat &gt; tests/q5-2.ans &lt;&lt;'EOF'
UPDATE [-1]: OUT_OF_RANGE
UPDATE [3]: OUT_OF_RANGE
UPDATE [1]: INSUFFICIENT_QTY
UPDATE [0]: OK (ID=201 QTY=3 DEPOSIT=20.00)
=== FINAL INVENTORY ===
ID=201  CODE=ARDUINO    DEPOSIT=  20.00 QTY=3
ID=202  CODE=SENSOR_A   DEPOSIT=   6.25 QTY=2
ID=203  CODE=BREADBD    DEPOSIT=   3.50 QTY=10
FILE_BYTES: 72
EOF
cat &gt; tests/q5-2.in &lt;&lt;'EOF'
work/q5_2.bin
3
201 ARDUINO 18.00 5
202 SENSOR_A 6.25 2
203 BREADBD 3.50 10
4
-1 1 10.00
3 1 10.00
1 -5 -1
0 -2 20.00
EOF
cat &gt; tests/q5-3.ans &lt;&lt;'EOF'
UPDATE [1]: OK (ID=302 QTY=7 DEPOSIT=85.50)
UPDATE [0]: OK (ID=301 QTY=3 DEPOSIT=125.00)
=== FINAL INVENTORY ===
ID=301  CODE=SCOPE_HV   DEPOSIT= 125.00 QTY=3
ID=302  CODE=POWER_DC   DEPOSIT=  85.50 QTY=7
FILE_BYTES: 48
EOF
cat &gt; tests/q5-3.in &lt;&lt;'EOF'
work/q5_3.bin
2
301 SCOPE_HV 120.00 2
302 POWER_DC 85.50 4
2
1 3 -1
0 1 125.00
EOF
cat &gt; tests/q6-1.ans &lt;&lt;'EOF'
=== AUDIT LOG ===
1: SEED: 2026-12-01 INIT
2: #AM ITEMS=3 TOTAL=11
3: #PM ITEMS=2 TOTAL=7
EOF
cat &gt; tests/q6-1.in &lt;&lt;'EOF'
work/q6_1.aud
SEED: 2026-12-01 INIT
2
AM data/audit_am.dat
PM data/audit_pm.dat
EOF
cat &gt; tests/q6-2.ans &lt;&lt;'EOF'
=== AUDIT LOG ===
1: SEED: 2026-12-02 INIT
2: #NIGHT ITEMS=1 TOTAL=9
EOF
cat &gt; tests/q6-2.in &lt;&lt;'EOF'
work/q6_2.aud
SEED: 2026-12-02 INIT
1
NIGHT data/audit_single.dat
EOF
cat &gt; tests/q6-3.ans &lt;&lt;'EOF'
ERROR: CANNOT OPEN data/audit_missing.dat
=== AUDIT LOG ===
1: SEED: 2026-12-03 INIT
2: #AM ITEMS=3 TOTAL=11
EOF
cat &gt; tests/q6-3.in &lt;&lt;'EOF'
work/q6_3.aud
SEED: 2026-12-03 INIT
2
AM data/audit_am.dat
LOST data/audit_missing.dat
EOF
chmod +x cham.sh</code></pre>

<div class="callout warn"><p><strong>Windows users without Git Bash (using Dev-C++ / Notepad):</strong> Create a folder named <code>khoi-dau</code> with three subfolders <code>data</code>, <code>work</code>, and <code>tests</code>. Copy each file block between <code>cat &gt; … &lt;&lt;'EOF'</code> and <code>EOF</code> above into the matching file inside <code>khoi-dau</code> (for <code>data/note2.dat</code>, write <code>room A105: 12 sensors</code> with <em>no</em> trailing Enter; for <code>data/fees_empty.dat</code>, save a 0-byte empty file). Important: when running from Dev-C++, make sure your working directory is <code>khoi-dau/</code> so relative paths like <code>data/note1.dat</code> open properly (see <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-0a-slides-tep-tin-mo-tep">Slide 10.0a, slide 18</a>). Compile with <code>gcc -std=c11 -Wall -Wextra -o q1.exe q1.c</code>, run <code>q1.exe &lt; tests&#92;q1-1.in</code> in Command Prompt, and compare line-by-line against <code>tests&#92;q1-1.ans</code>.</p></div>

<p><strong>Step 2 — Grader commands (inside <code>khoi-dau/</code>):</strong></p>
<pre><code class="language-bash">bash cham.sh              # Grade all q1..q6 (18 tests)
bash cham.sh q1           # Grade only q1
SANITIZE=1 bash cham.sh   # Optional on macOS/Linux/WSL: enable ASan + UBSan</code></pre>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Character-by-character sanitizer (<code>q1.c</code>) &amp; Disk-Byte X-Ray (<code>file_probe.c</code>)</h4>
<p><strong>Why:</strong> Every file operation in C starts with the 4-step lifecycle from <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-0a-slides-tep-tin-mo-tep">10.0a (slides 15–21)</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-2-doc-ghi-file">10.2</a>: open → check <code>NULL</code> → read/write → close. At the finest granularity, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-0b-slides-doc-ghi-tep-fseek">10.0b (slides 24–27)</a> teaches <code>fgetc</code>/<code>fputc</code> and proves why <code>int c</code> (not <code>char c</code>) and <code>while ((c = fgetc(in)) != EOF)</code> (not <code>do…while</code>) are mandatory. Pairing <code>q1.c</code> with <code>file_probe.c</code> lets you see raw ASCII vs. binary bytes, immediate <code>"w"</code> truncation, the <code>"a+"</code> append rule, and <code>fputs</code>/<code>rewind</code> behavior directly on your own disk.</p>

<p><strong>Part 1A — Complete <code>q1.c</code> (LabFlow Equipment Note Sanitizer):</strong></p>
<ul>
<li><strong>Input (<code>stdin</code>):</strong> Line 1 is <code>inPath</code> (source text file); Line 2 is <code>outPath</code> (destination text file). Both already have trailing <code>&#92;r&#92;n</code> stripped by <code>stripNewline</code>.</li>
<li><strong>Processing:</strong>
  <ol>
  <li>Open <code>inPath</code> with <code>"r"</code>. If <code>NULL</code>, print <code>ERROR: CANNOT OPEN &lt;inPath&gt;</code> and return <code>0</code>.</li>
  <li>Open <code>outPath</code> with <code>"w"</code>. If <code>NULL</code>, close <code>in</code>, print <code>ERROR: CANNOT CREATE &lt;outPath&gt;</code>, and return <code>0</code>.</li>
  <li>Loop <code>int c; while ((c = fgetc(in)) != EOF)</code>: skip <code>'&#92;r'</code>; count <code>chars</code>, <code>digits</code> (<code>isdigit((unsigned char)c)</code>), and <code>lines</code> (each <code>'&#92;n'</code>, plus 1 extra line if the file is non-empty and its last character is not <code>'&#92;n'</code>); write <code>toupper((unsigned char)c)</code> to <code>out</code> using <code>fputc</code>.</li>
  <li>Close both streams with <code>fclose</code>.</li>
  <li>Re-open <code>outPath</code> with <code>"r"</code>, print <code>=== OUTPUT FILE ===</code>, stream every character to <code>stdout</code> via <code>fgetc</code>/<code>putchar</code> (if <code>chars &gt; 0</code> and the last character was not <code>'&#92;n'</code>, print one <code>'&#92;n'</code> before the stats), close the file, and print <code>CHARS:</code>, <code>LINES:</code>, and <code>DIGITS:</code>.</li>
  </ol>
</li>
</ul>

<p><strong>Sample input (<code>tests/q1-1.in</code>, <code>tests/q1-2.in</code>, <code>tests/q1-3.in</code>):</strong></p>
<pre><code class="language-text"># tests/q1-1.in
data/note1.dat
work/q1_1.dat

# tests/q1-2.in (note2.dat has NO trailing newline)
data/note2.dat
work/q1_2.dat

# tests/q1-3.in (missing file)
data/does_not_exist.dat
work/q1_3.dat</code></pre>
<p><strong>Expected output for <code>q1-1</code>:</strong></p>
<div class="out">=== OUTPUT FILE ===
LAB B204: 3 ARDUINO KITS
STATUS: OK (SLOT 2)
CHARS: 45
LINES: 2
DIGITS: 5</div>
<p><strong>Expected output for <code>q1-2</code>:</strong></p>
<div class="out">=== OUTPUT FILE ===
ROOM A105: 12 SENSORS
CHARS: 21
LINES: 1
DIGITS: 5</div>
<p><strong>Expected output for <code>q1-3</code>:</strong></p>
<div class="out">ERROR: CANNOT OPEN data/does_not_exist.dat</div>

<p><strong>Part 1B — Complete <code>file_probe.c</code> (Disk-Byte X-Ray):</strong> Fill <code>TODO 1B-1</code> (measure <code>work/probe_num.dat</code> and <code>work/probe_num.bin</code> via <code>"rb"</code> + <code>fseek(..., SEEK_END)</code> + <code>ftell</code>), <code>TODO 1B-2</code> (re-open <code>work/probe_trunc.dat</code> with <code>"w"</code> and close immediately without writing, then measure its size), and <code>TODO 1B-3</code> (open <code>work/probe_append.dat</code> with <code>"a+"</code>, call <code>fseek(fa, 0, SEEK_SET)</code>, write <code>'X'</code>, <code>rewind(fa)</code>, and read into <code>appendBuf</code>). Then compile and run:</p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o file_probe file_probe.c &amp;&amp; ./file_probe</code></pre>
<p><strong>Expected output (measured on authoring machine macOS arm64, Apple clang 21.0.0 — hex order of <code>Bin 12345</code> is little-endian <code>39 30 00 00</code> on x86/ARM64 PCs and Macs):</strong></p>
<div class="out">[1] EOF = -1
[1] Text "12345": 5 bytes | hex = 31 32 33 34 35
[1] Bin  12345 : 4 bytes | hex = 39 30 00 00
[1] TEXT_VS_BIN_PROVED = YES
[2] Size after fopen("w") + fclose without writing: 0 bytes
[2] fopen missing file with "r" returned NULL: YES
[2] TRUNCATE_AND_NULL_PROVED = YES
[3] Content after fseek(0) + fputc('X') in "a+": "HELLOX"
[3] APPEND_RULE_PROVED = YES
[4] fputs("AB") + fputs("CD") size: 4 bytes (no auto '&#92;n')
[4] ferror: initial=1 -&gt; after fseek=1 -&gt; after rewind=0
[4] FPUTS_AND_REWIND_PROVED = YES</div>
<p><strong>Why block <code>[4]</code> prints <code>initial=1</code>:</strong> Seeing <code>initial=1</code> is expected, not a mistake in your code. Pre-written block <code>[4]</code> opens <code>work/probe_fputs.dat</code> in read-only mode <code>"rb"</code> and <em>intentionally</em> calls <code>(void)fputc('Z', fp)</code> on that read-only stream to trip the <code>ferror</code> flag (normalized to <code>1</code> via <code>ferror(fp) ? 1 : 0</code>); <code>fseek(fp, 0, SEEK_SET)</code> moves the cursor without clearing <code>ferror</code> (<code>after fseek=1</code>), whereas <code>rewind(fp)</code> resets the cursor and clears <code>ferror</code> (<code>after rewind=0</code>). <em>Platform note:</em> intentionally writing to a read-only <code>"rb"</code> stream depends on the C runtime's stdio implementation, so those <code>ferror</code> numbers may differ on some Windows/MinGW builds; on standard platforms all four flags print <code>= YES</code> (including <code>FPUTS_AND_REWIND_PROVED = YES</code>), and if an older MinGW runtime behaves differently in pre-written block <code>[4]</code>, confirm <code>4 bytes</code>, <code>after rewind=0</code>, and <code>YES</code> on your three <code>TODO 1B-1..1B-3</code> flags.</p>
<p><strong>Done when:</strong> <code>bash cham.sh q1</code> reports <code>3/3 test DAT</code> with 0 compiler warnings, AND <code>./file_probe</code> prints <code>YES</code> for all four flags: <code>TEXT_VS_BIN_PROVED = YES</code>, <code>TRUNCATE_AND_NULL_PROVED = YES</code>, <code>APPEND_RULE_PROVED = YES</code>, and <code>FPUTS_AND_REWIND_PROVED = YES</code>.</p>

<h4>Task 2 — Line-based log filter &amp; safe append (<code>q2.c</code>)</h4>
<p><strong>Why:</strong> Real logs (like LabFlow room alerts or nginx logs on cuongthai.com) are processed <em>line by line</em> using <code>fgets</code> — the only text reader that takes a buffer size so long lines cannot overflow the stack (<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-0b-slides-doc-ghi-tep-fseek">10.0b, slide 24 &amp; 26</a>). This task also locks in two crucial habits: (1) <code>fputs</code> does <strong>not</strong> add <code>'&#92;n'</code> automatically, and (2) appending an operator note requires mode <code>"a"</code>, not <code>"w"</code> (<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-0a-slides-tep-tin-mo-tep">10.0a, slide 19</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-2-doc-ghi-file">10.2</a>).</p>
<ul>
<li><strong>Input (<code>stdin</code>):</strong> Four lines — <code>inPath</code>, <code>outPath</code>, <code>prefix</code> (e.g. <code>[ERR]</code>), and <code>note</code> (manual operator note, or <code>NONE</code> to skip appending).</li>
<li><strong>Processing:</strong>
  <ol>
  <li>Open <code>inPath</code> (<code>"r"</code>) and <code>outPath</code> (<code>"w"</code>), checking both for <code>NULL</code>.</li>
  <li>Read each line with <code>while (fgets(line, sizeof(line), in) != NULL)</code>, strip <code>&#92;r&#92;n</code>, and if <code>strncmp(line, prefix, strlen(prefix)) == 0</code>, write the line via <code>fputs(line, out); fputc('&#92;n', out);</code> and increment <code>matched</code>. Close both files.</li>
  <li>If <code>strcmp(note, "NONE") != 0</code>, open <code>outPath</code> in mode <code>"a"</code>, write <code>[NOTE] &lt;note&gt;&#92;n</code>, and close it.</li>
  <li>Re-open <code>outPath</code> (<code>"r"</code>), print every line numbered <code>1: …</code>, <code>2: …</code>, close it, and print <code>MATCHED: &lt;matched&gt;</code> and <code>TOTAL_LINES: &lt;totalLines&gt;</code>.</li>
  </ol>
</li>
</ul>

<p><strong>Sample input (<code>tests/q2-1.in</code> and <code>tests/q2-3.in</code>):</strong></p>
<pre><code class="language-text"># tests/q2-1.in
data/events1.dat
work/q2_1.dat
[ERR]
Checked by Cuong

# tests/q2-3.in (0 matched lines + 1 appended note)
data/events1.dat
work/q2_3.dat
[CRIT]
All clear</code></pre>
<p><strong>Expected output for <code>q2-1</code>:</strong></p>
<div class="out">1: [ERR] Sensor S04 timeout in B204
2: [ERR] Failed RFID scan at A105
3: [NOTE] Checked by Cuong
MATCHED: 2
TOTAL_LINES: 3</div>
<p><strong>Expected output for <code>q2-3</code>:</strong></p>
<div class="out">1: [NOTE] All clear
MATCHED: 0
TOTAL_LINES: 1</div>
<p><strong>Done when:</strong> <code>bash cham.sh q2</code> reports <code>3/3 test DAT</code> with 0 warnings (including the 0-match + append edge case <code>q2-3</code>).</p>

<h4>Task 3 — Two-pass formatted borrowing-fee report with <code>fscanf</code>, <code>fprintf</code> &amp; <code>rewind</code> (<code>q3.c</code>)</h4>
<p><strong>Why:</strong> Suppose LabFlow's fee file has 100,000 rows and you want to print only rows with fee ≥ average fee. You do <em>not</em> need a giant array in RAM (the <strong>Storage Capacity</strong> benefit in <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-0a-slides-tep-tin-mo-tep">10.0a, slide 8</a>): Pass 1 scans the file to compute the average, <code>rewind(in)</code> (<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-0b-slides-doc-ghi-tep-fseek">10.0b, slides 39–40</a>) moves the bookmark back to byte 0 without reopening, and Pass 2 streams filtered rows into an aligned table with <code>fprintf</code> (<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-0b-slides-doc-ghi-tep-fseek">10.0b, slides 28–30</a>).</p>
<ul>
<li><strong>Input (<code>stdin</code>):</strong> Line 1 = <code>inPath</code> (each record has <code>&lt;id&gt; &lt;studentCode&gt; &lt;hours&gt; &lt;rate&gt;</code>); Line 2 = <code>outPath</code>.</li>
<li><strong>Processing:</strong>
  <ol>
  <li>Open <code>inPath</code> (<code>"r"</code>); if <code>NULL</code>, print <code>ERROR: CANNOT OPEN &lt;inPath&gt;</code> and return <code>0</code>.</li>
  <li><strong>Pass 1:</strong> Loop <code>while (fscanf(in, "%d %15s %d %lf", &amp;id, code, &amp;hours, &amp;rate) == 4)</code> to compute <code>count</code> and <code>totalFee += (double)hours * rate</code>. If <code>count == 0</code>, close <code>in</code>, print <code>EMPTY FILE</code>, and return <code>0</code> (avoiding division by zero!). Otherwise compute <code>avgFee = totalFee / count</code>.</li>
  <li>Call <code>rewind(in);</code> and open <code>outPath</code> (<code>"w"</code>).</li>
  <li><strong>Pass 2:</strong> Write header <code>fprintf(out, "%-6s %-10s %5s %9s&#92;n", "ID", "Student", "Hours", "Fee");</code>. Scan again with the same <code>while (fscanf(...) == 4)</code> loop; for every row with <code>fee &gt;= avgFee</code>, write <code>fprintf(out, "%-6d %-10s %5d %9.2f&#92;n", id, code, hours, fee);</code> and increment <code>aboveAvg</code>. Finish with <code>COUNT=%d ABOVE_AVG=%d TOTAL=%.2f AVG=%.2f&#92;n</code>, close both files, then read <code>outPath</code> back and print it verbatim to <code>stdout</code>.</li>
  </ol>
</li>
</ul>

<p><strong>Sample input (<code>tests/q3-1.in</code> and <code>tests/q3-3.in</code>):</strong></p>
<pre><code class="language-text"># tests/q3-1.in
data/fees1.dat
work/q3_1.dat

# tests/q3-3.in (0-byte empty file)
data/fees_empty.dat
work/q3_3.dat</code></pre>
<p><strong>Expected output for <code>q3-1</code>:</strong></p>
<div class="out">ID     Student    Hours       Fee
101    SE1801         4     50.00
103    SE1803         5     76.25
105    SE1805         3     60.00
COUNT=5 ABOVE_AVG=3 TOTAL=216.25 AVG=43.25</div>
<p><strong>Expected output for <code>q3-3</code>:</strong></p>
<div class="out">EMPTY FILE</div>
<p><strong>Done when:</strong> <code>bash cham.sh q3</code> reports <code>3/3 test DAT</code> with exact column widths and safe handling of the 0-byte empty file <code>q3-3</code>.</p>

<h4>Task 4 — Binary equipment catalog with <code>fwrite</code> &amp; <code>fread</code> (<code>q4.c</code>)</h4>
<p><strong>Why:</strong> Text files convert numbers to ASCII digits (rounding floats like <code>%.2f</code> and making every line a different length). <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-0a-slides-tep-tin-mo-tep">10.0a (slides 10–13)</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-0b-slides-doc-ghi-tep-fseek">10.0b (slides 31–36)</a> introduce binary files with <code>fwrite</code>/<code>fread</code>: one call writes an entire <code>struct</code> verbatim in fixed-size chunks. Notice <code>LabDevice</code> (<code>int id</code> + <code>char code[12]</code> + <code>float deposit</code> + <code>int qty</code>) is <code>4 + 12 + 4 + 4 = 24</code> bytes with <strong>zero padding bytes</strong> on both 32-bit and 64-bit platforms — so 3 records occupy exactly <code>3 × 24 = 72</code> bytes on disk.</p>
<ul>
<li><strong>Input (<code>stdin</code>):</strong> <code>binPath</code>, then integer <code>n</code>, followed by <code>n</code> lines of <code>&lt;id&gt; &lt;code&gt; &lt;deposit&gt; &lt;qty&gt;</code>, and finally threshold <code>minQty</code>.</li>
<li><strong>Processing:</strong>
  <ol>
  <li><code>writeDevices(path, n)</code>: open <code>path</code> with <code>"wb"</code>; for each item, zero the struct with <code>memset(&amp;rec, 0, sizeof(rec))</code> so unused bytes in <code>code[12]</code> are clean zeros, read 4 fields via <code>scanf("%d %11s %f %d", ...)</code>, write with <code>fwrite(&amp;rec, sizeof(LabDevice), 1, f) == 1</code>, then <code>fclose(f)</code>.</li>
  <li><code>readAndReport(path, minQty)</code>: open <code>path</code> with <code>"rb"</code>; compute total bytes via <code>fseek(f, 0, SEEK_END); long fileBytes = ftell(f); rewind(f);</code>; loop <code>while (fread(&amp;rec, sizeof(LabDevice), 1, f) == 1)</code> printing <code>ID=%-4d CODE=%-10s DEPOSIT=%7.2f QTY=%d&#92;n</code>, accumulating <code>totalDeposit += (double)rec.deposit * rec.qty</code> and counting <code>lowStock</code> (<code>rec.qty &lt; minQty</code>). Check <code>ferror(f)</code> after the loop, <code>fclose(f)</code>, and print <code>FILE_BYTES</code>, <code>RECORDS</code>, <code>LOW_STOCK</code>, and <code>TOTAL_DEPOSIT</code>.</li>
  </ol>
</li>
</ul>

<p><strong>Sample input (<code>tests/q4-1.in</code> and <code>tests/q4-3.in</code>):</strong></p>
<pre><code class="language-text"># tests/q4-1.in
work/q4_1.bin
3
101 ESP32_KIT 12.50 8
102 PROBE_10X 25.00 3
103 USB_CABLE 4.75 15
5

# tests/q4-3.in (0 records)
work/q4_3.bin
0
5</code></pre>
<p><strong>Expected output for <code>q4-1</code>:</strong></p>
<div class="out">ID=101  CODE=ESP32_KIT  DEPOSIT=  12.50 QTY=8
ID=102  CODE=PROBE_10X  DEPOSIT=  25.00 QTY=3
ID=103  CODE=USB_CABLE  DEPOSIT=   4.75 QTY=15
FILE_BYTES: 72
RECORDS: 3
LOW_STOCK: 1
TOTAL_DEPOSIT: 246.25</div>
<p><strong>Expected output for <code>q4-3</code>:</strong></p>
<div class="out">FILE_BYTES: 0
RECORDS: 0
LOW_STOCK: 0
TOTAL_DEPOSIT: 0.00</div>
<p><strong>Done when:</strong> <code>bash cham.sh q4</code> reports <code>3/3 test DAT</code> (3 records = <code>72</code> bytes, 4 records = <code>96</code> bytes, 0 records = <code>0</code> bytes).</p>

<h4>Task 5 — Random-access in-place binary update with <code>"r+b"</code>, <code>fseek</code> &amp; <code>ftell</code> (<code>q5.c</code>)</h4>
<p><strong>Why:</strong> This is the climax of <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-0b-slides-doc-ghi-tep-fseek">10.0b (slides 37–42)</a>: modifying record <code>k</code> inside a binary file <em>without</em> loading or rewriting any other record. It combines all three <code>fseek</code> origins — <code>SEEK_END</code> (file size), <code>SEEK_SET</code> (jump to record <code>idx</code>), and negative <code>SEEK_CUR</code> (step back <code>-(long)sizeof(LabDevice)</code> after <code>fread</code> so <code>fwrite</code> overwrites the same slot instead of clobbering record <code>idx + 1</code>!) — plus <code>rewind(f)</code> to verify the entire file afterward.</p>
<ul>
<li><strong>Input (<code>stdin</code>):</strong> <code>binPath</code>, <code>n</code>, <code>n</code> initial device lines (already seeded by provided <code>seedBinaryFile</code>), then <code>q</code> update queries, each <code>&lt;idx&gt; &lt;deltaQty&gt; &lt;newDeposit&gt;</code> (where <code>newDeposit &lt; 0</code> means keep the existing deposit).</li>
<li><strong>Processing (implement <code>processUpdates</code>):</strong>
  <ol>
  <li>Open <code>path</code> in <code>"r+b"</code> mode (read + write binary, <em>no</em> truncation). Compute <code>fileBytes</code> with <code>fseek(f, 0, SEEK_END)</code> + <code>ftell(f)</code> and <code>total = (int)(fileBytes / (long)sizeof(LabDevice))</code>.</li>
  <li>For each query: if <code>idx &lt; 0 || idx &gt;= total</code>, print <code>UPDATE [%d]: OUT_OF_RANGE</code> and continue. Otherwise jump with <code>fseek(f, (long)idx * (long)sizeof(LabDevice), SEEK_SET)</code>, read 1 record with <code>fread</code>. If <code>rec.qty + deltaQty &lt; 0</code>, print <code>UPDATE [%d]: INSUFFICIENT_QTY</code> and continue.</li>
  <li>Update <code>rec.qty += deltaQty</code> (and <code>rec.deposit = newDeposit</code> if <code>newDeposit &gt;= 0.0f</code>), step back 1 record with <code>fseek(f, -(long)sizeof(LabDevice), SEEK_CUR)</code>, write with <code>fwrite(&amp;rec, sizeof(LabDevice), 1, f) == 1</code>, call <code>fflush(f)</code>, and print <code>UPDATE [%d]: OK (ID=%d QTY=%d DEPOSIT=%.2f)</code>.</li>
  <li>Call <code>rewind(f)</code>, print <code>=== FINAL INVENTORY ===</code> and every record via <code>fread</code>, verify final byte size with <code>SEEK_END</code> + <code>ftell</code> (must stay unchanged!), print <code>FILE_BYTES: %ld</code>, and <code>fclose(f)</code>.</li>
  </ol>
</li>
</ul>

<p><strong>Sample input (<code>tests/q5-1.in</code> and <code>tests/q5-2.in</code>):</strong></p>
<pre><code class="language-text"># tests/q5-1.in
work/q5_1.bin
3
101 ESP32_KIT 12.50 8
102 PROBE_10X 25.00 3
103 USB_CABLE 4.75 15
2
1 4 27.50
2 -5 -1

# tests/q5-2.in (out-of-range &amp; insufficient-qty guards)
work/q5_2.bin
3
201 ARDUINO 18.00 5
202 SENSOR_A 6.25 2
203 BREADBD 3.50 10
4
-1 1 10.00
3 1 10.00
1 -5 -1
0 -2 20.00</code></pre>
<p><strong>Expected output for <code>q5-1</code>:</strong></p>
<div class="out">UPDATE [1]: OK (ID=102 QTY=7 DEPOSIT=27.50)
UPDATE [2]: OK (ID=103 QTY=10 DEPOSIT=4.75)
=== FINAL INVENTORY ===
ID=101  CODE=ESP32_KIT  DEPOSIT=  12.50 QTY=8
ID=102  CODE=PROBE_10X  DEPOSIT=  27.50 QTY=7
ID=103  CODE=USB_CABLE  DEPOSIT=   4.75 QTY=10
FILE_BYTES: 72</div>
<p><strong>Expected output for <code>q5-2</code>:</strong></p>
<div class="out">UPDATE [-1]: OUT_OF_RANGE
UPDATE [3]: OUT_OF_RANGE
UPDATE [1]: INSUFFICIENT_QTY
UPDATE [0]: OK (ID=201 QTY=3 DEPOSIT=20.00)
=== FINAL INVENTORY ===
ID=201  CODE=ARDUINO    DEPOSIT=  20.00 QTY=3
ID=202  CODE=SENSOR_A   DEPOSIT=   6.25 QTY=2
ID=203  CODE=BREADBD    DEPOSIT=   3.50 QTY=10
FILE_BYTES: 72</div>
<p><strong>Done when:</strong> <code>bash cham.sh q5</code> reports <code>3/3 test DAT</code> and <code>FILE_BYTES</code> remains identical before and after all in-place updates.</p>

<h4>Task 6 — Debug &amp; rescue Minh's broken audit logger: 6 classic file bugs in 2 waves (<code>q6.c</code>)</h4>
<p><strong>Why:</strong> On the job, fixing broken file-handling code is even more common than writing from scratch. Teammate Minh committed <code>q6.c</code> to tally returned LabFlow gear batches and append summaries to an existing audit log — and packed 6 classic Chapter 10 mistakes from <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-0a-slides-tep-tin-mo-tep">10.0a (slides 17–21)</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-0b-slides-doc-ghi-tep-fseek">10.0b (slides 22–30)</a> into one function (<code>appendAuditBatch</code>). You will fix them systematically in <strong>2 waves</strong>.</p>

<p><strong>Wave 1 — Compile errors (3 bugs):</strong> Try compiling the starter <code>q6.c</code> right now:</p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q6 q6.c</code></pre>
<p><strong>Real compiler output captured on authoring machine (Apple clang 21.0.0 — on GCC/MinGW wording differs, and notice how fixing Bug 1 clears the cascading <code>'in'</code> errors!):</strong></p>
<div class="out">q6.c:49:5: error: use of undeclared identifier 'file'
   49 |     file *in = NULL;
      |     ^~~~
q6.c:49:11: error: use of undeclared identifier 'in'
   49 |     file *in = NULL;
      |           ^~
q6.c:52:5: error: use of undeclared identifier 'in'
   52 |     in = fopen(srcPath, 'r');
      |     ^~
q6.c:52:25: error: incompatible integer to pointer conversion passing 'int' to parameter of type 'const char *' [-Wint-conversion]
   52 |     in = fopen(srcPath, 'r');
      |                         ^~~
…
      |                                                                            ^
q6.c:62:18: error: use of undeclared identifier 'in'
   62 |     while (!feof(in)) {
      |                  ^~
q6.c:63:16: error: use of undeclared identifier 'in'
   63 |         fscanf(in, "%15s %d", code, &amp;qty);
      |                ^~
q6.c:67:12: error: use of undeclared identifier 'in'
   67 |     fclose(in);
      |            ^~
q6.c:77:11: error: incompatible pointer to integer conversion passing 'FILE *' (aka 'struct __sFILE *') to parameter of type 'int' [-Wint-conversion]
   77 |     fputc(out, '#');
      |           ^~~
…
      |                   ^
q6.c:77:16: error: incompatible integer to pointer conversion passing 'int' to parameter of type 'FILE *' (aka 'struct __sFILE *') [-Wint-conversion]
   77 |     fputc(out, '#');
      |                ^~~
…
      |                           ^
9 errors generated.</div>
<p>Diagnose and fix the 3 Wave 1 compile errors: <strong>Bug 1</strong> (<code>file *in</code> → <code>FILE *in</code>), <strong>Bug 2</strong> (<code>'r'</code> char → <code>"r"</code> string), and <strong>Bug 3</strong> (<code>fputc(out, '#')</code> → <code>fputc('#', out)</code>).</p>

<p><strong>Wave 2 — "Green build ≠ working code" (3 silent runtime bugs):</strong> Once Wave 1 compiles with <strong>0 errors and 0 warnings</strong>, run <code>bash cham.sh q6</code>! Just like the real <strong>18/08/2026 cuongthai.com incident</strong> (where a mis-targeted Alpine/musl Docker build passed CI green yet crashed production with HTTP 502 for ~7 minutes), a clean compile does <em>not</em> mean the logic is right. Look at what <code>cham.sh q6</code> catches immediately (timestamps in <code>---</code>/<code>+++</code> headers will reflect your own clock; focus on the <code>-</code>/<code>+</code> diff lines and <code>[SAP]</code>):</p>
<div class="out">=== q6 (q6.c) ===
  [SAI]  q6-1
         --- .q6-1.ans.tmp	2026-12-07 05:12:17
         +++ .q6-1.out.tmp	2026-12-07 05:12:17
         @@ -1,4 +1,2 @@
          === AUDIT LOG ===
         -1: SEED: 2026-12-01 INIT
         -2: #AM ITEMS=3 TOTAL=11
         -3: #PM ITEMS=2 TOTAL=7
         +1: #PM ITEMS=3 TOTAL=13
  [SAI]  q6-2
         --- .q6-2.ans.tmp	2026-12-07 05:12:17
         +++ .q6-2.out.tmp	2026-12-07 05:12:17
         @@ -1,3 +1,2 @@
          === AUDIT LOG ===
         -1: SEED: 2026-12-02 INIT
         -2: #NIGHT ITEMS=1 TOTAL=9
         +1: #NIGHT ITEMS=2 TOTAL=18
  [SAP]  q6-3 (ma thoat 139 - kha nang con tro NULL / loi bo nho)
----------------------------------------
KET QUA: 0/3 test DAT</div>
<p>Read the evidence like a detective: (1) <strong>Bug 4:</strong> <code>q6-3</code> crashes (<code>[SAP]</code>, exit 139 / SIGSEGV on macOS) because <code>fopen(srcPath, "r")</code> returned <code>NULL</code> for <code>data/audit_missing.dat</code> and there was no <code>if (in == NULL)</code> guard (must print <code>ERROR: CANNOT OPEN &lt;srcPath&gt;</code> and return); (2) <strong>Bug 5:</strong> <code>#PM</code> counted <code>ITEMS=3 TOTAL=13</code> instead of <code>2</code> and <code>7</code> (and <code>#NIGHT</code> doubled <code>1/9</code> into <code>2/18</code>) because <code>while (!feof(in))</code> repeated the last record after EOF — replace with <code>while (fscanf(in, "%15s %d", code, &amp;qty) == 2)</code>; (3) <strong>Bug 6a &amp; 6b:</strong> <code>SEED</code> and <code>#AM</code> vanished because <code>fopen(logPath, "w")</code> wiped the log on every call (must use <code>"a"</code>!), AND once you switch to <code>"a"</code>, <code>fputs(summary, out)</code> lacks a trailing <code>'&#92;n'</code> so <code>#AM</code> and <code>#PM</code> glue together on one line unless you add <code>fputc('&#92;n', out)</code>!</p>

<p><strong>Sample input (<code>tests/q6-1.in</code> and <code>tests/q6-3.in</code>):</strong></p>
<pre><code class="language-text"># tests/q6-1.in
work/q6_1.aud
SEED: 2026-12-01 INIT
2
AM data/audit_am.dat
PM data/audit_pm.dat

# tests/q6-3.in (2nd batch points to missing file)
work/q6_3.aud
SEED: 2026-12-03 INIT
2
AM data/audit_am.dat
LOST data/audit_missing.dat</code></pre>
<p><strong>Expected output after fixing all 6 bugs (<code>q6-1</code> and <code>q6-3</code>):</strong></p>
<div class="out">=== AUDIT LOG ===
1: SEED: 2026-12-01 INIT
2: #AM ITEMS=3 TOTAL=11
3: #PM ITEMS=2 TOTAL=7</div>
<div class="out">ERROR: CANNOT OPEN data/audit_missing.dat
=== AUDIT LOG ===
1: SEED: 2026-12-03 INIT
2: #AM ITEMS=3 TOTAL=11</div>
<p><strong>Done when:</strong> <code>bash cham.sh q6</code> compiles with 0 errors/0 warnings and reports <code>3/3 test DAT</code> (including graceful missing-file handling in <code>q6-3</code>).</p>

<h3>⚠️ Common mistakes</h3>
<ol>
<li><strong>Looping with <code>while (!feof(f))</code>:</strong> <em>Symptom:</em> The last record prints twice (like <code>q6-2</code> doubling <code>ITEMS=1</code> into <code>2</code>), or the program hangs forever on malformed text. <em>Cause:</em> <code>feof(f)</code> only turns true <strong>after</strong> a read has already failed ("looks backward, not forward"). <em>Fix:</em> Always put the read call itself in the loop condition: <code>while (fscanf(...) == k)</code>, <code>while (fgets(...) != NULL)</code>, <code>while ((c = fgetc(f)) != EOF)</code>, or <code>while (fread(&amp;r, sizeof r, 1, f) == 1)</code>.</li>
<li><strong>Using <code>"w"</code> instead of <code>"a"</code> or <code>"r+b"</code> (and skipping <code>NULL</code> check):</strong> <em>Symptom:</em> Existing log/database contents vanish immediately (0 bytes), or the program crashes with SIGSEGV when a file is missing. <em>Cause:</em> Mode <code>"w"</code> truncates the file at <code>fopen</code> time before any write occurs; mode <code>"r"</code>/<code>"r+b"</code> returns <code>NULL</code> if the file does not exist. <em>Fix:</em> Pick <code>"a"</code> to append, <code>"r+b"</code> to update in place, and always guard <code>if (fp == NULL)</code> right after every <code>fopen</code>.</li>
<li><strong>Storing <code>fgetc(f)</code> in <code>char</code> or reading with <code>do…while</code>:</strong> <em>Symptom:</em> Loop stops early on byte <code>0xFF</code> (signed <code>char</code>), loops forever (unsigned <code>char</code>), or writes an extra garbage byte <code>0xFF</code> at the end of output. <em>Cause:</em> <code>fgetc</code> returns 257 distinct values (<code>0..255</code> plus <code>EOF = -1</code>), which does not fit in a 256-value <code>char</code>. <em>Fix:</em> Always declare <code>int c;</code> and check <code>!= EOF</code> <em>before</em> using <code>c</code>.</li>
<li><strong>Forgetting <code>fseek</code> between <code>fread</code> and <code>fwrite</code> in <code>"r+b"</code> (or checking <code>fread(...) != EOF</code>):</strong> <em>Symptom:</em> Updating record <code>1</code> silently overwrites record <code>2</code>, or a binary read loop hangs forever. <em>Cause:</em> <code>fread</code> advances the file cursor past record <code>1</code> AND C requires a positioning call (<code>fseek</code>/<code>fflush</code>) when switching between read and write on <code>"+"</code> streams; moreover, <code>fread</code> returns an element count of type <code>size_t</code> (never <code>EOF</code>!). <em>Fix:</em> Call <code>fseek(f, -(long)sizeof(LabDevice), SEEK_CUR)</code> before <code>fwrite</code>, call <code>fflush(f)</code> afterward, and test <code>fread(...) == 1</code>.</li>
<li><strong>Trusting outdated slide quirks or forgetting <code>'b'</code> on Windows:</strong> <em>Symptom:</em> Consecutive <code>fputs</code> lines glue together, <code>fgetw</code> fails to compile, or binary structs corrupt on Windows. <em>Cause:</em> <code>fputs</code> does <strong>not</strong> auto-add <code>'&#92;n'</code> (unlike <code>puts</code>); <code>fgetw</code> does not exist in ISO C; text mode on Windows translates <code>0x0A</code> ⇄ <code>0x0D 0x0A</code>. <em>Fix:</em> Append <code>'&#92;n'</code> explicitly after <code>fputs</code>, never call <code>fgetw</code>/<code>putw</code>, and always include <code>'b'</code> (<code>"rb"</code>/<code>"wb"</code>/<code>"r+b"</code>) for binary files.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Binary <code>.bin</code> files are NOT encryption, and trusting user file paths opens Path Traversal + silent disk-full data loss.</strong> Slide 10.0a (slide 12) casually calls binary files "more secure because they are hard to read." Do <strong>not</strong> mistake obscurity for security: anyone with <code>xxd</code>, <code>od -tx1</code>, or <code>strings</code> dumps your struct bytes and plaintext strings in one second — real secrecy requires encryption, not a <code>.bin</code> extension. Even worse, in real backend/C tools, passing untrusted user input straight into <code>fopen(userPath, "r")</code> enables <strong>Path Traversal</strong> attacks (e.g. <code>../../etc/passwd</code> reading secrets outside <code>data/</code>) — always whitelist directories or reject <code>..</code> segments! Finally, remember the real <strong>18/08/2026 cuongthai.com</strong> VPS incident (<code>no space left on device</code> when disk dropped to 1.8 GB): if you ignore <code>fwrite(...) != 1</code> or forget <code>fclose(f)</code>, writes vanish silently when a disk fills up or a process crashes.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Relative paths depend on the Current Working Directory (CWD), not where <code>.c</code> lives.</strong> A classic Dev-C++ headache: your program runs fine inside the IDE, then prints <code>ERROR: CANNOT OPEN data/note1.dat</code> when double-clicked from Explorer (or run from a parent folder). Relative paths are resolved from the process's working directory at launch time — always <code>cd khoi-dau</code> before running <code>./q1</code> or <code>bash cham.sh</code>.</p></div>

<h3>💡 Hints</h3>
<p>Attempt every task on your own first. Open one hint layer at a time only when stuck:</p>

<details><summary>Hint 1 — Choosing the right fopen mode &amp; loop template for each task</summary>
<ul>
<li><strong>Task 1 (<code>q1.c</code>):</strong> Character-level text copy → <code>"r"</code> and <code>"w"</code>, loop <code>int c; while ((c = fgetc(in)) != EOF)</code>. Skip <code>'&#92;r'</code> first so line/char counts match on Windows and macOS/Linux.</li>
<li><strong>Task 2 (<code>q2.c</code>):</strong> Line-level text filter → <code>"r"</code> + <code>"w"</code> with <code>while (fgets(line, sizeof(line), in) != NULL)</code>; then reopen output in <code>"a"</code> only if <code>strcmp(note, "NONE") != 0</code>.</li>
<li><strong>Task 3 (<code>q3.c</code>):</strong> Formatted text 2-pass → open <code>inPath</code> once with <code>"r"</code>, scan with <code>while (fscanf(...) == 4)</code>, guard <code>count == 0</code>, call <code>rewind(in)</code>, scan again and write to <code>"w"</code> via <code>fprintf</code>.</li>
<li><strong>Task 4 (<code>q4.c</code>):</strong> Binary structs → <code>"wb"</code> with <code>fwrite(&amp;rec, sizeof(LabDevice), 1, f) == 1</code>, then <code>"rb"</code> with <code>while (fread(&amp;rec, sizeof(LabDevice), 1, f) == 1)</code>.</li>
<li><strong>Task 5 (<code>q5.c</code>):</strong> In-place binary update → <code>"r+b"</code> (never <code>"wb"</code>!), count records via <code>SEEK_END</code> + <code>ftell</code>, jump with <code>SEEK_SET</code>, step back with negative <code>SEEK_CUR</code> before <code>fwrite</code>, then <code>rewind</code>.</li>
</ul>
</details>

<details><summary>Hint 2 — Exact formulas for file_probe.c, q1 edge cases &amp; q5 fseek offsets</summary>
<ul>
<li><strong><code>file_probe.c</code>:</strong> To measure any file's exact byte length portably, open it with <code>"rb"</code>, run <code>fseek(f, 0, SEEK_END); long n = ftell(f); fclose(f);</code>. In <code>TODO 1B-3</code>, open with <code>"a+"</code>, call <code>fseek(fa, 0, SEEK_SET); fputc('X', fa); rewind(fa); fgets(appendBuf, sizeof(appendBuf), fa);</code> — <code>rewind</code> both moves to byte 0 and satisfies the C read/write switch rule!</li>
<li><strong><code>q1.c</code> last-line rule:</strong> Track <code>int lastChar = 0;</code> inside the loop. After the loop ends, if <code>chars &gt; 0 &amp;&amp; lastChar != '&#92;n'</code>, increment <code>lines++</code> (and print one extra <code>putchar('&#92;n')</code> after streaming the output file so <code>CHARS:</code> starts on a fresh line).</li>
<li><strong><code>q5.c</code> byte math:</strong> Cast both index and <code>sizeof(LabDevice)</code> to <code>long</code> before multiplying or negating:
  <pre><code class="language-c">long recSize = (long)sizeof(LabDevice);
fseek(f, (long)idx * recSize, SEEK_SET);  /* jump to record idx */
fread(&amp;rec, sizeof(LabDevice), 1, f);     /* cursor is now at idx + 1 */
fseek(f, -recSize, SEEK_CUR);             /* step back onto record idx */
fwrite(&amp;rec, sizeof(LabDevice), 1, f);    /* overwrite record idx in place */
fflush(f);                                /* flush before next read/seek */</code></pre>
</li>
</ul>
</details>

<details><summary>Hint 3 — Exact 6-bug map for Task 6 (q6.c) &amp; final verification checklist</summary>
<ul>
<li><strong>Wave 1 (3 compile errors in <code>appendAuditBatch</code>):</strong>
  <ol>
  <li><code>file *in = NULL;</code> → <code>FILE *in = NULL;</code></li>
  <li><code>fopen(srcPath, 'r')</code> → <code>fopen(srcPath, "r")</code></li>
  <li><code>fputc(out, '#');</code> → <code>fputc('#', out);</code></li>
  </ol>
</li>
<li><strong>Wave 2 (3 silent runtime bugs):</strong>
  <ol start="4">
  <li>Right after <code>fopen(srcPath, "r")</code>, add <code>if (in == NULL) &#123; printf("ERROR: CANNOT OPEN %s&#92;n", srcPath); return; &#125;</code>.</li>
  <li>Replace <code>while (!feof(in)) &#123; fscanf(...); ... &#125;</code> with <code>while (fscanf(in, "%15s %d", code, &amp;qty) == 2) &#123; items++; totalQty += qty; &#125;</code>.</li>
  <li>Change <code>fopen(logPath, "w")</code> to <code>fopen(logPath, "a")</code> AND add <code>fputc('&#92;n', out);</code> right after <code>fputs(summary, out);</code>.</li>
  </ol>
</li>
</ul>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 (<code>q1.c</code> + <code>file_probe.c</code>): <code>int c</code> + <code>fgetc</code>/<code>fputc</code> + missing-file guard + 4 disk probes</td><td>1.5</td><td><code>bash cham.sh q1</code> passes <code>3/3</code> (including no-newline <code>q1-2</code> and missing file <code>q1-3</code>) and <code>./file_probe</code> prints 4 <code>= YES</code> flags.</td></tr>
<tr><td>Task 2 (<code>q2.c</code>): <code>fgets</code> filter, explicit <code>'&#92;n'</code> after <code>fputs</code>, and safe <code>"a"</code> append</td><td>1.5</td><td><code>bash cham.sh q2</code> passes <code>3/3</code> (0-match + append in <code>q2-3</code> works without wiping).</td></tr>
<tr><td>Task 3 (<code>q3.c</code>): 2-pass <code>fscanf</code>/<code>fprintf</code> with <code>rewind</code> and empty-file guard</td><td>1.5</td><td><code>bash cham.sh q3</code> passes <code>3/3</code> with exact column alignment and <code>EMPTY FILE</code> on 0-byte input.</td></tr>
<tr><td>Task 4 (<code>q4.c</code>): Binary <code>LabDevice</code> <code>fwrite</code>/<code>fread</code>, <code>"wb"</code>/<code>"rb"</code> &amp; byte size check</td><td>1.5</td><td><code>bash cham.sh q4</code> passes <code>3/3</code> with <code>FILE_BYTES: 72</code> / <code>96</code> / <code>0</code> and <code>ferror</code> check.</td></tr>
<tr><td>Task 5 (<code>q5.c</code>): In-place <code>"r+b"</code> update via <code>SEEK_END</code>, <code>SEEK_SET</code>, <code>-SEEK_CUR</code> &amp; <code>rewind</code></td><td>2</td><td><code>bash cham.sh q5</code> passes <code>3/3</code> (bounds + stock guards work and <code>FILE_BYTES</code> stays unchanged).</td></tr>
<tr><td>Task 6 (<code>q6.c</code>) &amp; code hygiene: all 6 bugs fixed, 0 warnings under <code>-std=c11 -Wall -Wextra</code></td><td>2</td><td><code>bash cham.sh</code> passes <code>18/18 test DAT</code> with 0 warnings, all <code>FILE *</code> closed, no banned/non-standard APIs.</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>Full pass when <code>18/18 test DAT</code> + 4/4 <code>file_probe</code> flags = <code>YES</code> + clean compile.</td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Compare your code against the complete ISO C11 reference solutions below. Every file compiles with 0 errors and 0 warnings under <code>clang -std=c11 -Wall -Wextra</code> and passes <code>18/18</code> tests under both normal mode and <code>SANITIZE=1</code>.</p>

<h4>1A. <code>q1.c</code></h4>
<pre><code class="language-c">/* Lab 10 - Loi giai Task 1A: Sao chep &amp; chuan hoa ghi chu thiet bi bang fgetc/fputc
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q1 q1.c
 */
#include &lt;stdio.h&gt;
#include &lt;ctype.h&gt;
#include &lt;string.h&gt;

static void stripNewline(char *s) {
    size_t len = strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

int main(void) {
    char inPath[128];
    char outPath[128];

    if (fgets(inPath, sizeof(inPath), stdin) == NULL) return 0;
    if (fgets(outPath, sizeof(outPath), stdin) == NULL) return 0;
    stripNewline(inPath);
    stripNewline(outPath);

    FILE *in = fopen(inPath, "r");
    if (in == NULL) {
        printf("ERROR: CANNOT OPEN %s&#92;n", inPath);
        return 0;
    }

    FILE *out = fopen(outPath, "w");
    if (out == NULL) {
        fclose(in);
        printf("ERROR: CANNOT CREATE %s&#92;n", outPath);
        return 0;
    }

    int c;
    int chars = 0;
    int lines = 0;
    int digits = 0;
    int lastChar = 0;

    while ((c = fgetc(in)) != EOF) {
        if (c == '&#92;r') continue;
        chars++;
        lastChar = c;
        if (c == '&#92;n') lines++;
        if (isdigit((unsigned char)c)) digits++;
        int outChar = toupper((unsigned char)c);
        fputc(outChar, out);
    }
    if (chars &gt; 0 &amp;&amp; lastChar != '&#92;n') {
        lines++;
    }

    fclose(in);
    fclose(out);

    FILE *verify = fopen(outPath, "r");
    if (verify == NULL) {
        printf("ERROR: CANNOT OPEN %s&#92;n", outPath);
        return 0;
    }

    printf("=== OUTPUT FILE ===&#92;n");
    while ((c = fgetc(verify)) != EOF) {
        putchar(c);
    }
    if (chars &gt; 0 &amp;&amp; lastChar != '&#92;n') {
        putchar('&#92;n');
    }
    fclose(verify);

    printf("CHARS: %d&#92;n", chars);
    printf("LINES: %d&#92;n", lines);
    printf("DIGITS: %d&#92;n", digits);

    return 0;
}</code></pre>
<p><strong>Why:</strong> Declaring <code>int c</code> distinguishes all 256 byte values from <code>EOF (-1)</code>; skipping <code>'&#92;r'</code> makes counts identical across Windows CRLF and Unix LF; checking <code>chars &gt; 0 &amp;&amp; lastChar != '&#92;n'</code> handles files without a trailing newline cleanly.</p>

<h4>1B. <code>file_probe.c</code></h4>
<pre><code class="language-c">/* Lab 10 - Loi giai Task 1B: Chup X-quang byte tep tin tren dia
 * Bien dich: gcc -std=c11 -Wall -Wextra -o file_probe file_probe.c &amp;&amp; ./file_probe
 */
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

static void printHexBytes(const char *path) {
    FILE *f = fopen(path, "rb");
    if (f == NULL) {
        printf("(cannot open)");
        return;
    }
    int c;
    int first = 1;
    while ((c = fgetc(f)) != EOF) {
        if (!first) putchar(' ');
        printf("%02x", c);
        first = 0;
    }
    fclose(f);
}

int main(void) {
    /* [1] EOF va so sanh kich thuoc Text vs Binary cho so 12345 */
    int val = 12345;
    FILE *ft = fopen("work/probe_num.dat", "w");
    if (ft == NULL) return 1;
    fprintf(ft, "%d", val);
    fclose(ft);

    FILE *fb = fopen("work/probe_num.bin", "wb");
    if (fb == NULL) return 1;
    fwrite(&amp;val, sizeof(int), 1, fb);
    fclose(fb);

    long textBytes = 0;
    long binBytes = 0;

    FILE *f1 = fopen("work/probe_num.dat", "rb");
    if (f1 != NULL) {
        fseek(f1, 0, SEEK_END);
        textBytes = ftell(f1);
        fclose(f1);
    }
    FILE *f2 = fopen("work/probe_num.bin", "rb");
    if (f2 != NULL) {
        fseek(f2, 0, SEEK_END);
        binBytes = ftell(f2);
        fclose(f2);
    }

    printf("[1] EOF = %d&#92;n", EOF);
    printf("[1] Text &#92;"12345&#92;": %ld bytes | hex = ", textBytes);
    printHexBytes("work/probe_num.dat");
    printf("&#92;n");
    printf("[1] Bin  12345 : %ld bytes | hex = ", binBytes);
    printHexBytes("work/probe_num.bin");
    printf("&#92;n");
    printf("[1] TEXT_VS_BIN_PROVED = %s&#92;n",
           (textBytes == 5 &amp;&amp; binBytes == (long)sizeof(int)) ? "YES" : "NO");

    /* [2] fopen("w") xoa trang NGAY LUC MO va fopen("r") tra NULL khi thieu tep */
    FILE *fw = fopen("work/probe_trunc.dat", "w");
    if (fw == NULL) return 1;
    fputs("HELLO", fw);
    fclose(fw);

    long afterTrunc = -1;
    fw = fopen("work/probe_trunc.dat", "w");
    if (fw != NULL) fclose(fw);
    fw = fopen("work/probe_trunc.dat", "rb");
    if (fw != NULL) {
        fseek(fw, 0, SEEK_END);
        afterTrunc = ftell(fw);
        fclose(fw);
    }

    FILE *missing = fopen("work/probe_does_not_exist.dat", "r");
    int isMissingNull = (missing == NULL);
    if (missing != NULL) fclose(missing);

    printf("[2] Size after fopen(&#92;"w&#92;") + fclose without writing: %ld bytes&#92;n", afterTrunc);
    printf("[2] fopen missing file with &#92;"r&#92;" returned NULL: %s&#92;n", isMissingNull ? "YES" : "NO");
    printf("[2] TRUNCATE_AND_NULL_PROVED = %s&#92;n",
           (afterTrunc == 0 &amp;&amp; isMissingNull) ? "YES" : "NO");

    /* [3] Luat noi duoi "a+": du fseek ve 0 van ghi o cuoi tep */
    FILE *fa = fopen("work/probe_append.dat", "w");
    if (fa == NULL) return 1;
    fputs("HELLO", fa);
    fclose(fa);

    char appendBuf[16] = "";
    fa = fopen("work/probe_append.dat", "a+");
    if (fa != NULL) {
        fseek(fa, 0, SEEK_SET);
        fputc('X', fa);
        rewind(fa);
        if (fgets(appendBuf, sizeof(appendBuf), fa) == NULL) {
            appendBuf[0] = '&#92;0';
        }
        fclose(fa);
    }

    printf("[3] Content after fseek(0) + fputc('X') in &#92;"a+&#92;": &#92;"%s&#92;"&#92;n", appendBuf);
    printf("[3] APPEND_RULE_PROVED = %s&#92;n",
           (strcmp(appendBuf, "HELLOX") == 0) ? "YES" : "NO");

    /* [4] fputs KHONG tu them '&#92;n' va rewind xoa co ferror (fseek thi khong) */
    FILE *fp = fopen("work/probe_fputs.dat", "w");
    if (fp == NULL) return 1;
    fputs("AB", fp);
    fputs("CD", fp);
    fclose(fp);

    fp = fopen("work/probe_fputs.dat", "rb");
    if (fp == NULL) return 1;
    fseek(fp, 0, SEEK_END);
    long fputsBytes = ftell(fp);
    rewind(fp);
    (void)fputc('Z', fp); /* co y ghi tren luong "rb" de bat ferror */
    int errBefore = ferror(fp) ? 1 : 0;
    fseek(fp, 0, SEEK_SET);
    int errAfterFseek = ferror(fp) ? 1 : 0;
    rewind(fp);
    int errAfterRewind = ferror(fp) ? 1 : 0;
    fclose(fp);

    printf("[4] fputs(&#92;"AB&#92;") + fputs(&#92;"CD&#92;") size: %ld bytes (no auto '&#92;&#92;n')&#92;n", fputsBytes);
    printf("[4] ferror: initial=%d -&gt; after fseek=%d -&gt; after rewind=%d&#92;n",
           errBefore, errAfterFseek, errAfterRewind);
    printf("[4] FPUTS_AND_REWIND_PROVED = %s&#92;n",
           (fputsBytes == 4 &amp;&amp; errBefore == 1 &amp;&amp; errAfterFseek == 1 &amp;&amp; errAfterRewind == 0)
               ? "YES" : "NO");

    return 0;
}</code></pre>
<p><strong>Why:</strong> Opening files with <code>"rb"</code> + <code>fseek(..., SEEK_END)</code> + <code>ftell</code> measures exact byte sizes on disk; the four blocks experimentally confirm text vs. binary sizing, immediate <code>"w"</code> truncation, <code>"a+"</code> append precedence over <code>fseek(0)</code>, and <code>rewind</code> clearing <code>ferror</code> where <code>fseek</code> does not (after intentionally calling <code>fputc('Z', fp)</code> on a read-only <code>"rb"</code> stream to set <code>ferror</code>).</p>

<h4>2. <code>q2.c</code></h4>
<pre><code class="language-c">/* Lab 10 - Loi giai Task 2: Loc log su kien theo muc do (fgets/fputs) va ghi noi them ("a")
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q2 q2.c
 */
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

static void stripNewline(char *s) {
    size_t len = strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

int main(void) {
    char inPath[128];
    char outPath[128];
    char prefix[32];
    char note[128];

    if (fgets(inPath, sizeof(inPath), stdin) == NULL) return 0;
    if (fgets(outPath, sizeof(outPath), stdin) == NULL) return 0;
    if (fgets(prefix, sizeof(prefix), stdin) == NULL) return 0;
    if (fgets(note, sizeof(note), stdin) == NULL) return 0;

    stripNewline(inPath);
    stripNewline(outPath);
    stripNewline(prefix);
    stripNewline(note);

    FILE *in = fopen(inPath, "r");
    if (in == NULL) {
        printf("ERROR: CANNOT OPEN %s&#92;n", inPath);
        return 0;
    }

    FILE *out = fopen(outPath, "w");
    if (out == NULL) {
        fclose(in);
        printf("ERROR: CANNOT CREATE %s&#92;n", outPath);
        return 0;
    }

    char line[256];
    size_t prefLen = strlen(prefix);
    int matched = 0;

    while (fgets(line, sizeof(line), in) != NULL) {
        stripNewline(line);
        if (strncmp(line, prefix, prefLen) == 0) {
            fputs(line, out);
            fputc('&#92;n', out);
            matched++;
        }
    }

    fclose(in);
    fclose(out);

    if (strcmp(note, "NONE") != 0) {
        FILE *app = fopen(outPath, "a");
        if (app == NULL) {
            printf("ERROR: CANNOT OPEN %s&#92;n", outPath);
            return 0;
        }
        fprintf(app, "[NOTE] %s&#92;n", note);
        fclose(app);
    }

    FILE *verify = fopen(outPath, "r");
    if (verify == NULL) {
        printf("ERROR: CANNOT OPEN %s&#92;n", outPath);
        return 0;
    }

    int totalLines = 0;
    while (fgets(line, sizeof(line), verify) != NULL) {
        stripNewline(line);
        totalLines++;
        printf("%d: %s&#92;n", totalLines, line);
    }
    fclose(verify);

    printf("MATCHED: %d&#92;n", matched);
    printf("TOTAL_LINES: %d&#92;n", totalLines);

    return 0;
}</code></pre>
<p><strong>Why:</strong> <code>fgets</code> prevents line buffer overflows; <code>fputs(line, out); fputc('&#92;n', out);</code> explicitly writes the newline that <code>fputs</code> does not add; closing the <code>"w"</code> stream before reopening with <code>"a"</code> guarantees the operator note appends cleanly to the end.</p>

<h4>3. <code>q3.c</code></h4>
<pre><code class="language-c">/* Lab 10 - Loi giai Task 3: Bao cao phi muon 2 luot (fscanf, fprintf, rewind)
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q3 q3.c
 */
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

static void stripNewline(char *s) {
    size_t len = strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

int main(void) {
    char inPath[128];
    char outPath[128];

    if (fgets(inPath, sizeof(inPath), stdin) == NULL) return 0;
    if (fgets(outPath, sizeof(outPath), stdin) == NULL) return 0;
    stripNewline(inPath);
    stripNewline(outPath);

    FILE *in = fopen(inPath, "r");
    if (in == NULL) {
        printf("ERROR: CANNOT OPEN %s&#92;n", inPath);
        return 0;
    }

    int id = 0;
    char code[16];
    int hours = 0;
    double rate = 0.0;

    int count = 0;
    double totalFee = 0.0;

    /* Luot 1: dem ban ghi va tinh tong phi */
    while (fscanf(in, "%d %15s %d %lf", &amp;id, code, &amp;hours, &amp;rate) == 4) {
        count++;
        totalFee += (double)hours * rate;
    }

    if (count == 0) {
        fclose(in);
        printf("EMPTY FILE&#92;n");
        return 0;
    }

    double avgFee = totalFee / (double)count;

    /* Tua con tro tep ve dau de quet Luot 2 ma khong can mo lai tep */
    rewind(in);

    FILE *out = fopen(outPath, "w");
    if (out == NULL) {
        fclose(in);
        printf("ERROR: CANNOT CREATE %s&#92;n", outPath);
        return 0;
    }

    fprintf(out, "%-6s %-10s %5s %9s&#92;n", "ID", "Student", "Hours", "Fee");
    int aboveAvg = 0;
    while (fscanf(in, "%d %15s %d %lf", &amp;id, code, &amp;hours, &amp;rate) == 4) {
        double fee = (double)hours * rate;
        if (fee &gt;= avgFee) {
            fprintf(out, "%-6d %-10s %5d %9.2f&#92;n", id, code, hours, fee);
            aboveAvg++;
        }
    }
    fprintf(out, "COUNT=%d ABOVE_AVG=%d TOTAL=%.2f AVG=%.2f&#92;n",
            count, aboveAvg, totalFee, avgFee);

    fclose(in);
    fclose(out);

    FILE *verify = fopen(outPath, "r");
    if (verify == NULL) {
        printf("ERROR: CANNOT OPEN %s&#92;n", outPath);
        return 0;
    }

    int c;
    while ((c = fgetc(verify)) != EOF) {
        putchar(c);
    }
    fclose(verify);

    return 0;
}</code></pre>
<p><strong>Why:</strong> Checking <code>fscanf(...) == 4</code> stops cleanly on EOF or bad rows without duplicating the final record; checking <code>count == 0</code> prevents division by zero; <code>rewind(in)</code> reuses the open stream for Pass 2 in <code>O(1)</code> RAM.</p>

<h4>4. <code>q4.c</code></h4>
<pre><code class="language-c">/* Lab 10 - Loi giai Task 4: Luu &amp; doc danh muc thiet bi dang tep nhi phan (fwrite/fread)
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q4 q4.c
 */
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

typedef struct {
    int id;
    char code[12];
    float deposit;
    int qty;
} LabDevice;

static void writeDevices(const char *path, int n) {
    FILE *f = fopen(path, "wb");
    if (f == NULL) {
        printf("ERROR: CANNOT CREATE %s&#92;n", path);
        return;
    }

    for (int i = 0; i &lt; n; i++) {
        LabDevice rec;
        memset(&amp;rec, 0, sizeof(rec));
        if (scanf("%d %11s %f %d", &amp;rec.id, rec.code, &amp;rec.deposit, &amp;rec.qty) != 4) {
            break;
        }
        if (fwrite(&amp;rec, sizeof(LabDevice), 1, f) != 1) {
            printf("ERROR: WRITE FAILED&#92;n");
            break;
        }
    }

    fclose(f);
}

static void readAndReport(const char *path, int minQty) {
    FILE *f = fopen(path, "rb");
    if (f == NULL) {
        printf("ERROR: CANNOT OPEN %s&#92;n", path);
        return;
    }

    fseek(f, 0, SEEK_END);
    long fileBytes = ftell(f);
    rewind(f);

    LabDevice rec;
    int count = 0;
    int lowStock = 0;
    double totalDeposit = 0.0;

    while (fread(&amp;rec, sizeof(LabDevice), 1, f) == 1) {
        printf("ID=%-4d CODE=%-10s DEPOSIT=%7.2f QTY=%d&#92;n",
               rec.id, rec.code, rec.deposit, rec.qty);
        totalDeposit += (double)rec.deposit * rec.qty;
        if (rec.qty &lt; minQty) {
            lowStock++;
        }
        count++;
    }

    if (ferror(f)) {
        printf("ERROR: READ FAILED&#92;n");
    }
    fclose(f);

    printf("FILE_BYTES: %ld&#92;n", fileBytes);
    printf("RECORDS: %d&#92;n", count);
    printf("LOW_STOCK: %d&#92;n", lowStock);
    printf("TOTAL_DEPOSIT: %.2f&#92;n", totalDeposit);
}

int main(void) {
    char binPath[128];
    int n = 0;
    int minQty = 0;

    if (scanf("%127s", binPath) != 1) return 0;
    if (scanf("%d", &amp;n) != 1) return 0;

    writeDevices(binPath, n);

    if (scanf("%d", &amp;minQty) != 1) return 0;
    readAndReport(binPath, minQty);

    return 0;
}</code></pre>
<p><strong>Why:</strong> <code>memset(&amp;rec, 0, sizeof(rec))</code> eliminates uninitialized tail bytes inside <code>code[12]</code> before writing to disk; <code>"wb"</code>/<code>"rb"</code> disables Windows newline translation; checking <code>fread(...) == 1</code> and <code>ferror(f)</code> handles EOF vs. real I/O errors cleanly.</p>

<h4>5. <code>q5.c</code></h4>
<pre><code class="language-c">/* Lab 10 - Loi giai Task 5: Cap nhat tai cho ban ghi nhi phan ("r+b", fseek, ftell, rewind)
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q5 q5.c
 */
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

typedef struct {
    int id;
    char code[12];
    float deposit;
    int qty;
} LabDevice;

/* Ham tao tep nhi phan ban dau — KHONG CAN SUA HAM NAY */
static int seedBinaryFile(const char *path, int n) {
    FILE *f = fopen(path, "wb");
    if (f == NULL) {
        printf("ERROR: CANNOT CREATE %s&#92;n", path);
        return 0;
    }
    for (int i = 0; i &lt; n; i++) {
        LabDevice rec;
        memset(&amp;rec, 0, sizeof(rec));
        if (scanf("%d %11s %f %d", &amp;rec.id, rec.code, &amp;rec.deposit, &amp;rec.qty) != 4) {
            fclose(f);
            return 0;
        }
        if (fwrite(&amp;rec, sizeof(LabDevice), 1, f) != 1) {
            fclose(f);
            return 0;
        }
    }
    fclose(f);
    return 1;
}

static void processUpdates(const char *path, int q) {
    FILE *f = fopen(path, "r+b");
    if (f == NULL) {
        printf("ERROR: CANNOT OPEN %s&#92;n", path);
        return;
    }

    fseek(f, 0, SEEK_END);
    long fileBytes = ftell(f);
    int total = (int)(fileBytes / (long)sizeof(LabDevice));

    for (int i = 0; i &lt; q; i++) {
        int idx = 0;
        int deltaQty = 0;
        float newDeposit = 0.0f;
        if (scanf("%d %d %f", &amp;idx, &amp;deltaQty, &amp;newDeposit) != 3) {
            break;
        }

        if (idx &lt; 0 || idx &gt;= total) {
            printf("UPDATE [%d]: OUT_OF_RANGE&#92;n", idx);
            continue;
        }

        if (fseek(f, (long)idx * (long)sizeof(LabDevice), SEEK_SET) != 0) {
            printf("UPDATE [%d]: SEEK_ERROR&#92;n", idx);
            continue;
        }

        LabDevice rec;
        if (fread(&amp;rec, sizeof(LabDevice), 1, f) != 1) {
            printf("UPDATE [%d]: READ_ERROR&#92;n", idx);
            continue;
        }

        if (rec.qty + deltaQty &lt; 0) {
            printf("UPDATE [%d]: INSUFFICIENT_QTY&#92;n", idx);
            continue;
        }

        rec.qty += deltaQty;
        if (newDeposit &gt;= 0.0f) {
            rec.deposit = newDeposit;
        }

        /* Lui lai dung 1 ban ghi bang SEEK_CUR truoc khi ghi de (bat buoc trong "r+b") */
        if (fseek(f, -(long)sizeof(LabDevice), SEEK_CUR) != 0) {
            printf("UPDATE [%d]: SEEK_ERROR&#92;n", idx);
            continue;
        }
        if (fwrite(&amp;rec, sizeof(LabDevice), 1, f) != 1) {
            printf("UPDATE [%d]: WRITE_ERROR&#92;n", idx);
            continue;
        }
        fflush(f);

        printf("UPDATE [%d]: OK (ID=%d QTY=%d DEPOSIT=%.2f)&#92;n",
               idx, rec.id, rec.qty, rec.deposit);
    }

    rewind(f);
    printf("=== FINAL INVENTORY ===&#92;n");
    LabDevice rec;
    while (fread(&amp;rec, sizeof(LabDevice), 1, f) == 1) {
        printf("ID=%-4d CODE=%-10s DEPOSIT=%7.2f QTY=%d&#92;n",
               rec.id, rec.code, rec.deposit, rec.qty);
    }

    fseek(f, 0, SEEK_END);
    long finalBytes = ftell(f);
    printf("FILE_BYTES: %ld&#92;n", finalBytes);

    fclose(f);
}

int main(void) {
    char binPath[128];
    int n = 0;
    int q = 0;

    if (scanf("%127s", binPath) != 1) return 0;
    if (scanf("%d", &amp;n) != 1) return 0;
    if (!seedBinaryFile(binPath, n)) return 0;

    if (scanf("%d", &amp;q) != 1) return 0;
    processUpdates(binPath, q);

    return 0;
}</code></pre>
<p><strong>Why:</strong> Mode <code>"r+b"</code> opens the existing binary file for both reading and writing without wiping it; <code>SEEK_END</code> + <code>ftell</code> computes total records dynamically; stepping back <code>-(long)sizeof(LabDevice)</code> with <code>SEEK_CUR</code> places the cursor back on record <code>idx</code> AND obeys the C standard rule requiring a positioning call between read and write on <code>"+"</code> streams.</p>

<h4>6. <code>q6.c</code></h4>
<pre><code class="language-c">/* Lab 10 - Loi giai Task 6: Da sua du 6 loi tep tin (Dot 1 + Dot 2)
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q6 q6.c
 */
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

static void stripNewline(char *s) {
    size_t len = strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

/* Ham tao tep log co san truoc khi test — KHONG SUA HAM NAY */
static int seedLogFile(const char *logPath, const char *seedLine) {
    FILE *f = fopen(logPath, "w");
    if (f == NULL) {
        printf("ERROR: CANNOT CREATE %s&#92;n", logPath);
        return 0;
    }
    fprintf(f, "%s&#92;n", seedLine);
    fclose(f);
    return 1;
}

/* Ham in toan bo tep log ra stdout — KHONG SUA HAM NAY */
static void printLogFile(const char *logPath) {
    FILE *f = fopen(logPath, "r");
    if (f == NULL) {
        printf("ERROR: CANNOT OPEN %s&#92;n", logPath);
        return;
    }
    char line[256];
    int lineNo = 0;
    printf("=== AUDIT LOG ===&#92;n");
    while (fgets(line, sizeof(line), f) != NULL) {
        stripNewline(line);
        lineNo++;
        printf("%d: %s&#92;n", lineNo, line);
    }
    fclose(f);
}

static void appendAuditBatch(const char *tag, const char *srcPath, const char *logPath) {
    /* Da sua Loi 1: kieu FILE viet HOA */
    FILE *in = NULL;

    /* Da sua Loi 2: che do mo tep la chuoi "r" (nhay kep) */
    in = fopen(srcPath, "r");

    /* Da sua Loi 4: luon kiem tra NULL ngay sau fopen */
    if (in == NULL) {
        printf("ERROR: CANNOT OPEN %s&#92;n", srcPath);
        return;
    }

    char code[16];
    int qty = 0;
    int items = 0;
    int totalQty = 0;

    /* Da sua Loi 5: lay gia tri tra ve cua fscanf lam dieu kien lap (khong dung !feof) */
    while (fscanf(in, "%15s %d", code, &amp;qty) == 2) {
        items++;
        totalQty += qty;
    }
    fclose(in);

    /* Da sua Loi 6a: mo bang "a" de ghi noi vao cuoi, giu nguyen log cu */
    FILE *out = fopen(logPath, "a");
    if (out == NULL) {
        printf("ERROR: CANNOT OPEN %s&#92;n", logPath);
        return;
    }

    /* Da sua Loi 3: fputc(int c, FILE *f) — ky tu truoc, con tro tep sau */
    fputc('#', out);

    char summary[128];
    snprintf(summary, sizeof(summary), "%s ITEMS=%d TOTAL=%d", tag, items, totalQty);

    /* Da sua Loi 6b: fputs khong tu them '&#92;n', phai ghi ro '&#92;n' */
    fputs(summary, out);
    fputc('&#92;n', out);

    fclose(out);
}

int main(void) {
    char logPath[128];
    char seedLine[128];
    int batchCount = 0;

    if (fgets(logPath, sizeof(logPath), stdin) == NULL) return 0;
    if (fgets(seedLine, sizeof(seedLine), stdin) == NULL) return 0;
    stripNewline(logPath);
    stripNewline(seedLine);

    if (!seedLogFile(logPath, seedLine)) return 0;

    if (scanf("%d", &amp;batchCount) != 1) return 0;
    for (int i = 0; i &lt; batchCount; i++) {
        char tag[32];
        char srcPath[128];
        if (scanf("%31s %127s", tag, srcPath) != 2) break;
        appendAuditBatch(tag, srcPath, logPath);
    }

    printLogFile(logPath);
    return 0;
}</code></pre>
<p><strong>Why:</strong> Fixing <code>FILE</code>, <code>"r"</code>, and <code>fputc('#', out)</code> clears Wave 1; adding the <code>if (in == NULL)</code> guard, replacing <code>!feof(in)</code> with <code>fscanf(...) == 2</code>, switching <code>"w"</code> to <code>"a"</code>, and writing <code>fputc('&#92;n', out)</code> after <code>fputs</code> eliminates all three Wave 2 silent runtime defects.</p>

<h4>Full grader verification output (<code>bash cham.sh</code>)</h4>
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

<h4>Full sanitizer verification output (<code>SANITIZE=1 bash cham.sh</code>)</h4>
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
<p>Passed 18/18 tests and ready for production-grade file engineering? Tackle these three harder upgrades:</p>
<ol>
<li><strong>Crash-safe atomic save (upgrade to Task 2 &amp; 3):</strong> What if power fails halfway through rewriting <code>work/q3_1.dat</code> in <code>"w"</code> mode? The old file was already wiped and the new one is half-written! Write your report to a temporary file <code>outPath.tmp</code>, verify every <code>fprintf</code> (returns <code>&gt;= 0</code>) and <code>fclose(out) == 0</code> succeeded, and only then replace the target with <code>rename(tmpPath, outPath)</code> (on Windows, call <code>remove(outPath)</code> before <code>rename</code> because ISO C <code>rename</code> does not overwrite an existing file there). <strong>How to simulate a mid-write crash:</strong> first run normally once to create a valid <code>work/q3_1.dat</code>, then temporarily insert <code>return 1;</code> (or <code>exit(1);</code> with <code>&lt;stdlib.h&gt;</code>) right after writing the first line to <code>outPath.tmp</code> and <em>before</em> <code>rename</code>, recompile, and run again. <strong>Done when:</strong> During the simulated crash run, the previous <code>work/q3_1.dat</code> remains 100% byte-for-byte intact (only <code>work/q3_1.dat.tmp</code> contains partial output); after removing the early return and running cleanly, <code>work/q3_1.dat</code> updates to the full new report and no <code>.tmp</code> file remains.</li>
<li><strong>Soft-delete &amp; binary compaction (upgrade to Task 5):</strong> Add an <code>int active;</code> field (1 = active, 0 = deleted) to <code>LabDevice</code> (making it 28 bytes, still 0 padding!). Implement a <code>DELETE idx</code> command in <code>"r+b"</code> mode that sets <code>rec.active = 0</code> in place via <code>fseek</code>, and a <code>COMPACT</code> command that streams only active records into a fresh binary file and replaces the old one. <strong>Done when:</strong> Deleting record 1 out of 3 keeps <code>FILE_BYTES == 84</code> until <code>COMPACT</code> runs, after which <code>FILE_BYTES == 56</code> with records 0 and 2 intact.</li>
<li><strong>Constant-memory Top-3 analyzer for huge logs (upgrade to Task 3):</strong> Generate a 50,000-line fee file and find the top 3 highest-fee records using <em>only</em> a fixed 3-element array (<code>O(1)</code> RAM, single sequential pass — no storing 50,000 rows in RAM!). <strong>Done when:</strong> Your program finishes cleanly under <code>SANITIZE=1</code> with zero Heap allocations and matches the top 3 sorted fees from a full sort.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>File I/O in C is the bare-metal foundation beneath almost every system you will touch in your Node.js / Spring Boot career and on <strong>cuongthai.com</strong>: Node's <code>fs.createReadStream</code>/<code>fs.appendFile</code> wrap the exact same OS file descriptors and append semantics; nginx access/error logs and container logs rely on line-buffered appends (see <a href="/courses/log-tu-a-den-z">Reading &amp; Mastering Logs A–Z</a>); PostgreSQL stores table rows as fixed-size binary pages accessed via byte offsets just like your Task 5 <code>fseek</code> (see <a href="/courses/postgresql">PostgreSQL</a>); OS page caches explain why forgetting <code>fclose</code>/<code>fflush</code> loses bytes on crash (see <a href="/courses/operating-systems-for-developers">Operating Systems for Developers</a>); LabFlow's ESP32 IoT sensors log telemetry to flash/SD cards in C (see <a href="/courses/nhung-iot-chuyen-sau">Embedded &amp; IoT In Depth</a>); and sanitizing file paths stops Path Traversal exploits (see <a href="/courses/web-security">Web Security</a>).</p>
<p><strong>Three common fresher C / systems interview questions:</strong></p>
<ul>
<li><strong>Q1: Why does <code>fgetc(FILE *)</code> return <code>int</code> instead of <code>char</code>, and why is <code>while (!feof(f))</code> considered a classic bug?</strong><br><strong>Sample answer:</strong> <code>fgetc</code> must distinguish all 256 possible byte values (<code>0..255</code>) from <code>EOF</code> (<code>-1</code>) — 257 distinct states, which cannot fit in an 8-bit <code>char</code> (causing premature stop on <code>0xFF</code> or an infinite loop on unsigned <code>char</code>). <code>feof(f)</code> only becomes true <em>after</em> a read attempt hits end-of-file, so checking <code>!feof(f)</code> before reading executes one extra iteration on stale variables (duplicating the last record) and can spin forever on parse errors. Always test the return value of the read function directly.</li>
<li><strong>Q2: Why is <code>fclose(f)</code> mandatory even when <code>fprintf</code> or <code>fwrite</code> already succeeded?</strong><br><strong>Sample answer:</strong> Standard C streams buffer writes in user-space RAM to reduce expensive OS system calls. Until <code>fclose(f)</code> (or <code>fflush(f)</code>) runs, your bytes may still sit in RAM and never reach disk — a crash or abnormal exit leaves a 0-byte or truncated file. Moreover, every open stream consumes a limited OS file descriptor slot; leaking handles in a loop eventually causes <code>fopen</code> to fail with <code>NULL</code>.</li>
<li><strong>Q3: When should you choose text vs. binary format, and why is dumping a C <code>struct</code> with <code>fwrite</code> not portable across machines?</strong><br><strong>Sample answer:</strong> Choose text (CSV/JSON/logs) when humans need to inspect/edit the file or exchange data across different OSes and languages. Choose binary when you need compact size, exact floating-point bit fidelity, and <code>O(1)</code> random access via <code>fseek(f, k * sizeof(Rec), SEEK_SET)</code>. Raw <code>fwrite</code> structs are not portable across architectures because machines differ in endianness (little-endian vs. big-endian), integer sizes, and compiler struct padding bytes.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">File Pointer (<code>FILE *</code>)</span><span class="v">An opaque handle returned by <code>fopen</code> that tracks the OS file descriptor, RAM I/O buffer, current byte cursor, and EOF/error flags.</span></div>
<div class="kv"><span class="k">End-of-File (<code>EOF</code>)</span><span class="v">A negative <code>int</code> constant (typically <code>-1</code>) returned by <code>fgetc</code>/<code>fscanf</code> to signal end-of-stream — not a literal byte stored inside Unix/macOS files.</span></div>
<div class="kv"><span class="k">Access mode (<code>"r"</code> / <code>"w"</code> / <code>"a"</code> / <code>"r+b"</code>)</span><span class="v">A C string passed to <code>fopen</code> controlling read/write permission, creation, truncation on open (<code>w</code>), append lock (<code>a</code>), and binary mode (<code>b</code>).</span></div>
<div class="kv"><span class="k">Text vs. Binary file</span><span class="v">Text stores human-readable ASCII characters (portable, converts numbers ↔ text); binary stores raw RAM bytes directly (compact, exact, fixed-size).</span></div>
<div class="kv"><span class="k">Random access (<code>fseek</code> / <code>ftell</code>)</span><span class="v">Moving the file cursor directly to any byte offset relative to <code>SEEK_SET</code> (start), <code>SEEK_CUR</code> (current), or <code>SEEK_END</code> (end), and querying the current offset.</span></div>
<div class="kv"><span class="k"><code>rewind(f)</code></span><span class="v">Resets the file cursor to byte 0 AND clears both <code>feof</code> and <code>ferror</code> flags (unlike <code>fseek(f, 0, SEEK_SET)</code>, which preserves <code>ferror</code>).</span></div>
<div class="kv"><span class="k">Stream buffering &amp; <code>fclose</code></span><span class="v"><code>&lt;stdio.h&gt;</code> batches writes in RAM; <code>fclose</code> flushes pending bytes to disk and releases the OS file handle.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Every C file workflow follows one skeleton: <code>fopen</code> → check <code>== NULL</code> → read/write loop checking the read function's return value → <code>fclose</code>.</li>
<li>Use matched I/O pairs and never cross text and binary: <code>fgetc</code> (into <code>int c</code>) / <code>fputc(c, f)</code>, <code>fgets</code> (keeps <code>'&#92;n'</code>, must strip) / <code>fputs</code> (does NOT auto-add <code>'&#92;n'</code>, must call <code>fputc('&#92;n', f)</code>), <code>fscanf(...) == k</code> / <code>fprintf</code>, and <code>fread</code>/<code>fwrite</code> (with <code>"rb"</code>/<code>"wb"</code>/<code>"r+b"</code> and <code>sizeof</code>).</li>
<li>Remember the three mode traps: <code>"w"</code> wipes existing files immediately upon <code>fopen</code>; <code>"r"</code> fails with <code>NULL</code> if missing; <code>"a"</code> forces every write to EOF even after <code>fseek</code>.</li>
<li>Combine fixed-size binary structs with <code>"r+b"</code>, <code>fseek</code> (<code>SEEK_END</code>, <code>SEEK_SET</code>, negative <code>SEEK_CUR</code>), <code>ftell</code>, and <code>rewind</code> for fast <code>O(1)</code> in-place updates — and always seek/flush when switching between read and write.</li>
<li>Next steps: complete <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-workshop5">Workshop 5</a> on <a href="/code-lab/c?ref=%2Fcourses%2Fprogramming-fundamentals%2Flearn&amp;reflabel=PRF192%20%E2%80%94%20C%C6%A1%20s%E1%BB%9F%20l%E1%BA%ADp%20tr%C3%ACnh">Code Lab C</a>, take <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-progress-test-2">Progress Test 2</a>, review <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-n4-1-du-an-c">N4.1 — Multi-file C projects &amp; Makefile</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-on-tap-cuoi-ky">Final Review</a>, then tackle the <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-du-an-cuoi-khoa">PRF192 Final Capstone Project (PE Simulation + LabFlow Console)</a>!</li>
</ul>

<a class="link-card" href="https://en.cppreference.com/w/c" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">cppreference — C Standard Library Reference</span><span class="lc-sub">Official reference for &lt;stdio.h&gt; file operations: fopen modes, fread/fwrite, fseek/ftell/rewind, feof/ferror, and fclose guarantees.</span></span>
</a>
<a class="link-card" href="https://en.cppreference.com/w/c/io/fprintf" target="_blank" rel="noopener">
  <span class="lc-ico">🖨️</span>
  <span class="lc-body"><span class="lc-title">cppreference — fprintf / printf Format Specifiers</span><span class="lc-sub">Reference for aligned table formatting (%-6s, %9.2f), return values, and writing structured text reports to FILE* streams.</span></span>
</a>
<a class="link-card" href="https://en.cppreference.com/w/c/io/fscanf" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">cppreference — fscanf / scanf Input Rules</span><span class="lc-sub">Exact return-value semantics (item count vs. EOF), width limits (%15s), and why checking fscanf(...) == k beats while (!feof(f)).</span></span>
</a>
<a class="link-card" href="https://clang.llvm.org/docs/AddressSanitizer.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Clang AddressSanitizer Documentation</span><span class="lc-sub">How -fsanitize=address,undefined detects buffer overflows, invalid memory writes, and undefined behavior during file-I/O testing.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Lab thực hành · Tệp tin trong C: Đọc/ghi Text &amp; Binary, Chế độ fopen &amp; fseek (Luyện kiểu PE)</span>
<h2>Giúp LabFlow giữ dữ liệu sau khi tắt máy bằng C: đọc/ghi tệp text &amp; binary, chế độ fopen, truy cập ngẫu nhiên fseek &amp; cứu 6 lỗi kinh điển</h2>
<p class="lead">Suốt từ <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-8">Lab 8</a> sang <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-9">Lab 9</a>, mọi mảng, <code>struct</code> và chuỗi đều nằm trong RAM — chỉ cần tắt chương trình là dữ liệu bốc hơi sạch. Chương 10 dạy chuẩn đầu ra <strong>CLO9</strong>: lưu và đọc dữ liệu bền vững trên bộ nhớ ngoài (ổ đĩa/SSD) qua thư viện <code>&lt;stdio.h&gt;</code>. Trong buổi luyện chấm máy kiểu PE này, bạn sẽ tự tay xây 5 module tệp tin thật cho LabFlow (<code>q1.c</code>–<code>q5.c</code>), chụp X-quang từng byte trên đĩa cùng các chế độ <code>fopen</code> bằng <code>file_probe.c</code>, và giải cứu công cụ ghi log kiểm kê đầy 6 lỗi kinh điển Chương 10 của đồng đội qua 2 đợt (<code>q6.c</code>).</p>

<h3>🎬 Bối cảnh</h3>
<p>Có hai mục tiêu thực tế dẫn dắt bài lab này. Thứ nhất, theo đề cương môn PRF192 (xem <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-final-exam-pe">hướng dẫn PE</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-final-exam-fe">hướng dẫn FE</a>), <strong>CLO9 (Tệp tin)</strong> được đánh giá qua Progress Test 2, Workshop 5, bài tập lớn (Assignment) và thi cuối kỳ FE — việc luyện nó theo khuôn đề chấm máy kiểu PE (so khớp từng dòng stdout bằng <code>cham.sh</code>) giúp bạn rèn phản xạ xử lý I/O chặt chẽ, không sót kiểm tra lỗi ngay dưới áp lực thời gian. Thứ hai, ứng dụng console <strong>LabFlow</strong> (đặt phòng lab và mượn thiết bị xuyên suốt lộ trình SWP391) giờ phải lưu dữ liệu thật xuống ổ đĩa: chuẩn hoá ghi chú bàn giao thiết bị, lọc và ghi nối nhật ký sự kiện cảm biến, xuất báo cáo phí mượn hai lượt, lưu danh mục thiết bị dạng nhị phân cố định kích thước, cập nhật tồn kho tại chỗ không cần viết lại cả tệp, và bảo vệ nhật ký kiểm kê.</p>
<p>Đọc kỹ toàn bộ bài nền Chương 10 trước khi bắt đầu: <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-0a-slides-tep-tin-mo-tep">10.0a — Tệp là gì, text vs binary &amp; mở tệp (slide 1–21)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-0b-slides-doc-ghi-tep-fseek">10.0b — Đọc/ghi tệp văn bản &amp; nhị phân, fseek &amp; rewind (slide 22–42)</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-1-file">10.1 — Khái niệm File · text vs binary</a>, và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-2-doc-ghi-file">10.2 — Mở, đọc, ghi, đóng file</a>. Chương 10 đã có sẵn <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-workshop5">Workshop 5 — Đọc/ghi file</a> (nhập danh sách sinh viên ra <code>sinhvien.txt</code> rồi ghi thêm); bài lab này <strong>không</strong> lặp lại đề Workshop 5 — bạn hãy làm thêm Workshop 5 trên <a href="/code-lab/c?ref=%2Fcourses%2Fprogramming-fundamentals%2Flearn&amp;reflabel=PRF192%20%E2%80%94%20C%C6%A1%20s%E1%BB%9F%20l%E1%BA%ADp%20tr%C3%ACnh">Code Lab C</a> để tăng độ chắc tay. Thời lượng dự kiến: <strong>80–100 phút</strong>.</p>

<div class="callout ok"><p><strong>Liên tưởng đời thường cho những ý khó nhất Chương 10:</strong></p>
<ul>
<li><strong>RAM vs. Tệp tin (file) trên đĩa:</strong> RAM giống <strong>bảng trắng trong lớp học</strong> — viết xoá cực nhanh, nhưng rời phòng (tắt chương trình) là xoá sạch. Tệp tin là <strong>cuốn sổ có dán nhãn đặt trên kệ (ổ cứng/SSD)</strong> để sáng mai mở ra đọc tiếp.</li>
<li><strong>Con trỏ tệp (<code>FILE *fp</code> — file pointer):</strong> Hãy hình dung một <strong>chiếc kẹp đánh dấu sách</strong> nhớ giùm bạn đang mở cuốn sổ nào và ngón tay đang dừng ở trang/byte thứ mấy. Bạn không bao giờ "nhét cả cuốn sổ" vào <code>fp</code>; bạn chỉ chuyền chiếc kẹp 8 byte đó cho các hàm <code>&lt;stdio.h&gt;</code>.</li>
<li><strong>Chế độ <code>"w"</code> vs. <code>"a"</code> vs. <code>"r+b"</code>:</strong> Mở bằng <code>"w"</code> giống <strong>đưa cuốn sổ cũ vào máy huỷ giấy ngay giây phút vừa mở bìa</strong> (về 0 byte trước cả khi viết một chữ!). Mở bằng <code>"a"</code> giống <strong>con dấu bị khoá cứng vào trang trống cuối cùng</strong> — dù bạn lật về trang 1 bằng <code>fseek</code>, mỗi lần ghi vẫn rơi xuống cuối sổ. Mở bằng <code>"r+b"</code> cho phép bạn tẩy và ghi đè <strong>đúng một ô cố định tại chỗ</strong> mà không đụng tới các ô còn lại.</li>
<li><strong>Tệp văn bản (text file) vs. Tệp nhị phân (binary file):</strong> Lưu số <code>12345</code> dạng văn bản là <strong>viết năm chữ số <code>'1' '2' '3' '4' '5'</code> bằng bút mực</strong> (5 byte mã ASCII, mở Notepad đọc được ngay). Lưu dạng nhị phân là <strong>photocopy nguyên xi 4 byte thô đang nằm trong RAM</strong> (<code>39 30 00 00</code> trên PC/Mac x86/ARM64 — gọn và giữ chính xác từng bit, nhưng mở Notepad ra ký tự loạn xạ).</li>
<li><strong><code>fseek</code> trên mảng <code>struct</code> nhị phân:</strong> Tệp nhị phân chứa các bản ghi <code>LabDevice</code> (mỗi bản ghi đúng 24 byte) giống <strong>dãy tủ gửi đồ đánh số từ 0 nằm trên đĩa</strong>. Bản ghi thứ <code>k</code> luôn bắt đầu ở byte <code>k * 24</code>, nên <code>fseek(f, (long)k * sizeof(LabDevice), SEEK_SET)</code> nhảy thẳng tới tủ <code>k</code> mà không phải đi qua các tủ <code>0..k-1</code>.</li>
</ul></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">NV 1 · q1.c + probe</span><span class="lz-t">fgetc/fputc &amp; X-quang đĩa</span><span class="lz-d">Sao chép/in hoa ghi chú bằng <code>int c</code> + chặn <code>EOF</code>, xử lý thiếu tệp và đo thật byte text/binary &amp; chế độ mở trong <code>file_probe.c</code>.</span></div>
<div class="lz-step"><span class="lz-k">NV 2 · q2.c</span><span class="lz-t">Lọc dòng fgets &amp; Nối đuôi</span><span class="lz-d">Lọc log sự kiện LabFlow từng dòng (<code>fgets</code> cắt <code>&#92;r&#92;n</code> / <code>fputs</code> + chủ động ghi <code>'&#92;n'</code>) và nối ghi chú người trực bằng chế độ <code>"a"</code>.</span></div>
<div class="lz-step"><span class="lz-k">NV 3 · q3.c</span><span class="lz-t">fscanf 2 lượt &amp; rewind</span><span class="lz-d">Lượt 1 tính tổng/trung bình (<code>while (fscanf(...) == 4)</code>), gọi <code>rewind(in)</code>, Lượt 2 xuất bảng căn cột bằng <code>fprintf</code>.</span></div>
<div class="lz-step"><span class="lz-k">NV 4 · q4.c</span><span class="lz-t">Kho thiết bị nhị phân</span><span class="lz-d">Lưu <code>struct LabDevice</code> (24 byte/bản ghi) bằng <code>"wb"</code>/<code>fwrite</code>, đọc lại bằng <code>"rb"</code>/<code>fread</code>, kiểm <code>ferror</code> &amp; tổng byte.</span></div>
<div class="lz-step"><span class="lz-k">NV 5 · q5.c</span><span class="lz-t">Cập nhật tại chỗ fseek</span><span class="lz-d">Mở <code>"r+b"</code>, đếm bản ghi bằng <code>SEEK_END</code> + <code>ftell</code>, nhảy tới bằng <code>SEEK_SET</code>, lùi bằng <code>SEEK_CUR</code>, ghi đè tại chỗ và <code>rewind</code>.</span></div>
<div class="lz-step"><span class="lz-k">NV 6 · q6.c</span><span class="lz-t">Cứu 6 lỗi (2 đợt)</span><span class="lz-d">Đợt 1 sửa 3 lỗi biên dịch (<code>file</code>, <code>'r'</code>, ngược tham số <code>fputc</code>); Đợt 2 sửa 3 lỗi chạy âm thầm (<code>NULL</code>, <code>!feof</code>, <code>"w"</code> + <code>fputs</code> thiếu <code>'&#92;n'</code>).</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Vòng đời tay nắm</span><span class="lz-v">Luôn giữ bộ xương 4 bước: khai <code>FILE *fp</code> → <code>fopen(path, mode)</code> → kiểm <code>if (fp == NULL)</code> → <code>fclose(fp)</code> để xả bộ đệm RAM xuống đĩa.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Luồng văn bản</span><span class="lz-v">Dùng đúng cặp hàm: <code>fgetc</code> (vào <code>int c</code>) / <code>fputc(c, f)</code>, <code>fgets</code> (giữ <code>'&#92;n'</code>, phải cắt) / <code>fputs</code> (KHÔNG tự thêm <code>'&#92;n'</code>, phải gọi <code>fputc('&#92;n', f)</code>), <code>fscanf(...) == k</code> / <code>fprintf</code>. Cấm lặp bằng <code>!feof(f)</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Bản ghi nhị phân</span><span class="lz-v">Luôn có chữ <code>'b'</code> (<code>"rb"</code>, <code>"wb"</code>, <code>"r+b"</code>), truyền <code>sizeof(Struct)</code>, kiểm số phần tử <code>== 1</code> (không so <code>!= EOF</code>), không đọc chéo text/binary.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Truy cập ngẫu nhiên</span><span class="lz-v"><code>fseek(f, offset, SEEK_SET / SEEK_CUR / SEEK_END)</code>, <code>ftell(f)</code> và <code>rewind(f)</code> (về byte 0 VÀ xoá cờ <code>ferror</code>). Luôn seek/flush khi đổi chiều đọc ⇄ ghi trên luồng <code>"+"</code>.</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Học xong bài lab này, bạn làm được vững 5 kỹ năng cốt lõi của Chương 10 (CLO9):</p>
<ul>
<li>Tôi mở, kiểm tra <code>== NULL</code> và đóng tệp (<code>fclose</code>) an toàn, chọn đúng chế độ <code>fopen</code> (<code>"r"</code>, <code>"w"</code>, <code>"a"</code>, <code>"rb"</code>, <code>"wb"</code>, <code>"r+b"</code>), và đọc/ghi từng ký tự chuẩn bằng <code>int c</code> với <code>fgetc</code>/<code>fputc</code>.</li>
<li>Tôi xử lý tệp log theo dòng bằng <code>fgets</code> (cắt sạch <code>&#92;r&#92;n</code>) và <code>fputs</code> (chủ động ghi <code>'&#92;n'</code>), và nối thêm bản ghi bằng chế độ <code>"a"</code> mà không xoá dữ liệu cũ.</li>
<li>Tôi viết được chương trình đọc tệp định dạng hai lượt bằng <code>while (fscanf(...) == k)</code>, <code>rewind(f)</code> và xuất bảng căn cột bằng <code>fprintf</code> mà không cần nạp cả tệp vào RAM.</li>
<li>Tôi lưu và đọc mảng bản ghi <code>struct</code> cố định kích thước trong tệp nhị phân bằng <code>fwrite</code>/<code>fread</code>, đo kích thước tệp bằng <code>fseek(..., SEEK_END)</code> + <code>ftell</code>, và cập nhật tại chỗ một bản ghi bằng <code>"r+b"</code> cùng <code>SEEK_SET</code> và độ dời âm <code>SEEK_CUR</code>.</li>
<li>Tôi chẩn đoán và sửa trọn vẹn 6 lỗi tệp tin kinh điển Chương 10 qua cả 2 đợt: lỗi biên dịch và lỗi chạy âm thầm (sập con trỏ <code>NULL</code>, lặp bản ghi cuối do <code>!feof</code>, mất log cũ do <code>"w"</code> và dính dòng do <code>fputs</code> thiếu <code>'&#92;n'</code>).</li>
</ul>

<div class="callout ok"><p><strong>Đạt khi (cả bài lab):</strong></p><ul>
<li>Cả 6 bài <code>q1.c</code>–<code>q6.c</code> và <code>file_probe.c</code> biên dịch sạch dưới <code>-std=c11 -Wall -Wextra</code> với <strong>0 lỗi và 0 cảnh báo</strong>.</li>
<li>Chạy <code>bash cham.sh</code> bên trong <code>khoi-dau/</code> in ra <code>KET QUA: 18/18 test DAT</code> (kiểm tra nâng cao tuỳ chọn trên macOS/Linux/WSL: <code>SANITIZE=1 bash cham.sh</code> cũng đạt <code>18/18</code> với 0 lỗi AddressSanitizer/UBSan; người dùng Windows Dev-C++ không bị trừ điểm nếu bỏ qua <code>SANITIZE=1</code>).</li>
<li>Sau khi điền <code>TODO 1B-1</code>, <code>TODO 1B-2</code> và <code>TODO 1B-3</code> trong <code>file_probe.c</code>, chạy <code>./file_probe</code> in ra <code>YES</code> cho cả 4 cờ độc lập nền tảng: <code>TEXT_VS_BIN_PROVED = YES</code>, <code>TRUNCATE_AND_NULL_PROVED = YES</code>, <code>APPEND_RULE_PROVED = YES</code> và <code>FPUTS_AND_REWIND_PROVED = YES</code>.</li>
<li>Không dùng mẹo ngoài chuẩn/nguy hiểm: không <code>fgetw</code>/<code>putw</code>, không <code>gets</code>, không lấy <code>while (!feof(f))</code> làm điều kiện lặp, không <code>fflush(stdin)</code>, không <code>conio.h</code>, không <code>system("pause")</code>, không <code>%zu</code>/<code>%lld</code>.</li>
</ul></div>

<h3>🧰 Chuẩn bị</h3>
<p>Bạn cần trình biên dịch hỗ trợ C11 (Dev-C++ / MinGW-w64 hoặc VS Code + MinGW-w64 trên Windows, Apple clang qua lệnh <code>gcc</code>/<code>clang</code> trên macOS, hoặc GCC trên Linux). Chưa cài thì xem <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-0-5-cai-dat-moi-truong">Bài 0.5 — Cài đặt Dev-C++ / VS Code</a>.</p>
<p class="note-ct"><strong>Môi trường máy soạn &amp; lưu ý đa nền tảng:</strong> Mọi lệnh, thông báo lỗi biên dịch và output mong đợi trong bài đều đã được biên dịch và chạy THẬT trên máy soạn (<strong>macOS arm64, Apple clang 21.0.0</strong>, nơi <code>gcc</code> gọi clang). Nhớ 4 điểm khác biệt giữa các máy: (1) Trên Windows Dev-C++/MinGW hoặc Linux GCC, câu chữ báo lỗi/cảnh báo sẽ khác clang — không dựa vào đúng câu chữ hay số cảnh báo; luôn biên dịch với <code>-std=c11 -Wall -Wextra</code>, chạy <code>cham.sh</code> và đọc mã; (2) Trên Windows, chế độ văn bản tự đổi <code>'&#92;n'</code> ⇄ <code>&#92;r&#92;n</code> trên đĩa, nên tệp nhị phân BẮT BUỘC có chữ <code>'b'</code> (<code>"rb"</code>/<code>"wb"</code>/<code>"r+b"</code>) còn hàm đọc văn bản trong lab đã bỏ qua <code>'&#92;r'</code> để kết quả giống hệt mọi hệ điều hành; (3) Trong <code>file_probe.c</code>, 4 byte nhị phân của số <code>12345</code> in ra <code>39 30 00 00</code> trên máy little-endian (mọi PC x86 và Mac ARM64), còn máy big-endian sẽ in <code>00 00 30 39</code> — nên "Đạt khi" chỉ kiểm 4 cờ <code>= YES</code>; (4) Khi chạy bằng chuyển hướng đầu vào (<code>&lt; tests/q1-1.in</code>), chữ trong tệp <code>.in</code> không hiện lên màn hình; khi bạn gõ tay trực tiếp thì màn hình sẽ hiện thêm phần chữ bạn gõ.</p>
<div class="callout ok"><p><strong>Về phần mở rộng tệp trong lab (<code>.dat</code> / <code>.aud</code> / <code>.bin</code>):</strong> Đúng như <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-0a-slides-tep-tin-mo-tep">Slide 10.0a (slide 9–10)</a> đã nhấn mạnh, phần mở rộng chỉ là gợi ý cho mắt người — thứ quyết định tệp văn bản hay nhị phân là <em>cách chương trình đọc/ghi byte</em>. Ở lab này, tệp dữ liệu văn bản chỉ-đọc nằm trong <code>data/*.dat</code>, các tệp kết quả do chương trình bạn tạo ra nằm trong <code>work/</code>, còn bộ test nằm trong <code>tests/*.in</code> và <code>tests/*.ans</code>. Sau khi chạy test, bạn có thể tự soi tệp trên đĩa bằng <code>cat work/q3_1.dat</code> hoặc <code>od -tx1 work/q4_1.bin</code> để tận mắt thấy dữ liệu thật.</p></div>

<p><strong>Cây thư mục bộ khởi đầu:</strong></p>
<pre><code class="language-text">khoi-dau/
├── cham.sh
├── q1.c
├── file_probe.c
├── q2.c
├── q3.c
├── q4.c
├── q5.c
├── q6.c
├── data/
│   ├── note1.dat       note2.dat
│   ├── events1.dat     events2.dat
│   ├── fees1.dat       fees2.dat       fees_empty.dat
│   └── audit_am.dat    audit_pm.dat    audit_single.dat
├── work/
└── tests/
    ├── q1-1.in  q1-1.ans  q1-2.in  q1-2.ans  q1-3.in  q1-3.ans
    ├── q2-1.in  q2-1.ans  q2-2.in  q2-2.ans  q2-3.in  q2-3.ans
    ├── q3-1.in  q3-1.ans  q3-2.in  q3-2.ans  q3-3.in  q3-3.ans
    ├── q4-1.in  q4-1.ans  q4-2.in  q4-2.ans  q4-3.in  q4-3.ans
    ├── q5-1.in  q5-1.ans  q5-2.in  q5-2.ans  q5-3.in  q5-3.ans
    └── q6-1.in  q6-1.ans  q6-2.in  q6-2.ans  q6-3.in  q6-3.ans</code></pre>

<p><strong>Bước 1 — Dựng toàn bộ bộ khởi đầu trên máy bạn</strong> (Terminal trên macOS/Linux, hoặc <strong>Git Bash</strong> trên Windows). Chép và chạy duy nhất khối lệnh sau — nó tạo sẵn thư mục <code>khoi-dau/</code> chứa <code>cham.sh</code>, <code>q1.c</code>–<code>q6.c</code>, <code>file_probe.c</code>, toàn bộ 10 tệp dữ liệu trong <code>data/</code>, thư mục <code>work/</code> rỗng và đủ 18 cặp test (<code>.in</code> + <code>.ans</code>):</p>
<pre><code class="language-bash">mkdir -p khoi-dau/tests khoi-dau/data khoi-dau/work &amp;&amp; cd khoi-dau
cat &gt; cham.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
# May cham nho kieu PE cho Lab chuong 10 (chay tren macOS / Linux / Git Bash Windows)
# Cach dung:
#   bash cham.sh                -&gt; cham tat ca q1..q6 (chuan C11 + -Wall -Wextra)
#   bash cham.sh q1             -&gt; cham rieng q1
#   SANITIZE=1 bash cham.sh     -&gt; bat them -g -fsanitize=address,undefined (macOS / Linux)

set -u

CC="&#36;{CC:-gcc}"
SANITIZE="&#36;{SANITIZE:-0}"

mkdir -p work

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
            echo "  [SAP]  $name (ma thoat $rc - kha nang con tro NULL / loi bo nho)"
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
/* Lab 10 - Task 1A: Sao chep &amp; chuan hoa ghi chu thiet bi bang fgetc/fputc
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q1 q1.c
 */
#include &lt;stdio.h&gt;
#include &lt;ctype.h&gt;
#include &lt;string.h&gt;

static void stripNewline(char *s) {
    size_t len = strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

int main(void) {
    char inPath[128];
    char outPath[128];

    if (fgets(inPath, sizeof(inPath), stdin) == NULL) return 0;
    if (fgets(outPath, sizeof(outPath), stdin) == NULL) return 0;
    stripNewline(inPath);
    stripNewline(outPath);

    /* TODO 1A-1: Mo tep inPath o che do "r".
     * Neu in == NULL: in "ERROR: CANNOT OPEN %s&#92;n" va return 0.
     */

    /* TODO 1A-2: Mo tep outPath o che do "w".
     * Neu out == NULL: dong in, in "ERROR: CANNOT CREATE %s&#92;n" va return 0.
     */

    /* TODO 1A-3: Doc tung ky tu bang: int c; while ((c = fgetc(in)) != EOF)
     * - Bo qua '&#92;r' de thong ke giong nhau giua Windows va macOS/Linux.
     * - Dem chars, digits (isdigit((unsigned char)c)), lines (dem '&#92;n', va neu
     *   tep khong rong ma ky tu cuoi khac '&#92;n' thi cong them 1 dong).
     * - Doi chu thuong sang HOA bang toupper((unsigned char)c) roi ghi bang fputc.
     * - Dong ca in va out bang fclose.
     */

    /* TODO 1A-4: Mo lai outPath o che do "r", in "=== OUTPUT FILE ===&#92;n",
     * in toan bo noi dung tep bang fgetc/putchar (neu ky tu cuoi tep khac '&#92;n'
     * va chars &gt; 0 thi in them '&#92;n' truoc khi in thong ke), dong tep, roi in:
     *   CHARS: %d&#92;n
     *   LINES: %d&#92;n
     *   DIGITS: %d&#92;n
     */

    return 0;
}
EOF
cat &gt; file_probe.c &lt;&lt;'EOF'
/* Lab 10 - Task 1B: Chup X-quang byte tep tin tren dia (Text vs Binary, fopen, fputs, rewind)
 * Bien dich: gcc -std=c11 -Wall -Wextra -o file_probe file_probe.c &amp;&amp; ./file_probe
 */
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

static void printHexBytes(const char *path) {
    FILE *f = fopen(path, "rb");
    if (f == NULL) {
        printf("(cannot open)");
        return;
    }
    int c;
    int first = 1;
    while ((c = fgetc(f)) != EOF) {
        if (!first) putchar(' ');
        printf("%02x", c);
        first = 0;
    }
    fclose(f);
}

int main(void) {
    /* [1] EOF va so sanh kich thuoc Text vs Binary cho so 12345 */
    int val = 12345;
    FILE *ft = fopen("work/probe_num.dat", "w");
    if (ft == NULL) return 1;
    fprintf(ft, "%d", val);
    fclose(ft);

    FILE *fb = fopen("work/probe_num.bin", "wb");
    if (fb == NULL) return 1;
    fwrite(&amp;val, sizeof(int), 1, fb);
    fclose(fb);

    long textBytes = 0;
    long binBytes = 0;

    /* TODO 1B-1: Mo "work/probe_num.dat" va "work/probe_num.bin" o che do "rb",
     * dung fseek(f, 0, SEEK_END) va ftell(f) de do textBytes va binBytes, roi fclose.
     */

    printf("[1] EOF = %d&#92;n", EOF);
    printf("[1] Text &#92;"12345&#92;": %ld bytes | hex = ", textBytes);
    printHexBytes("work/probe_num.dat");
    printf("&#92;n");
    printf("[1] Bin  12345 : %ld bytes | hex = ", binBytes);
    printHexBytes("work/probe_num.bin");
    printf("&#92;n");
    printf("[1] TEXT_VS_BIN_PROVED = %s&#92;n",
           (textBytes == 5 &amp;&amp; binBytes == (long)sizeof(int)) ? "YES" : "NO");

    /* [2] fopen("w") xoa trang NGAY LUC MO va fopen("r") tra NULL khi thieu tep */
    FILE *fw = fopen("work/probe_trunc.dat", "w");
    if (fw == NULL) return 1;
    fputs("HELLO", fw);
    fclose(fw);

    long afterTrunc = -1;
    /* TODO 1B-2: Mo lai "work/probe_trunc.dat" bang che do "w" roi fclose NGAY
     * (khong ghi gi ca). Sau do mo lai bang "rb", dung fseek/ftell gan vao afterTrunc,
     * roi fclose.
     */

    FILE *missing = fopen("work/probe_does_not_exist.dat", "r");
    int isMissingNull = (missing == NULL);
    if (missing != NULL) fclose(missing);

    printf("[2] Size after fopen(&#92;"w&#92;") + fclose without writing: %ld bytes&#92;n", afterTrunc);
    printf("[2] fopen missing file with &#92;"r&#92;" returned NULL: %s&#92;n", isMissingNull ? "YES" : "NO");
    printf("[2] TRUNCATE_AND_NULL_PROVED = %s&#92;n",
           (afterTrunc == 0 &amp;&amp; isMissingNull) ? "YES" : "NO");

    /* [3] Luat noi duoi "a+": du fseek ve 0 van ghi o cuoi tep */
    FILE *fa = fopen("work/probe_append.dat", "w");
    if (fa == NULL) return 1;
    fputs("HELLO", fa);
    fclose(fa);

    char appendBuf[16] = "";
    /* TODO 1B-3: Mo "work/probe_append.dat" bang "a+", goi fseek(fa, 0, SEEK_SET),
     * ghi ky tu 'X' bang fputc('X', fa), goi rewind(fa), doc chuoi vao appendBuf
     * bang fgets(appendBuf, sizeof(appendBuf), fa), roi fclose(fa).
     */

    printf("[3] Content after fseek(0) + fputc('X') in &#92;"a+&#92;": &#92;"%s&#92;"&#92;n", appendBuf);
    printf("[3] APPEND_RULE_PROVED = %s&#92;n",
           (strcmp(appendBuf, "HELLOX") == 0) ? "YES" : "NO");

    /* [4] fputs KHONG tu them '&#92;n' va rewind xoa co ferror (fseek thi khong) */
    FILE *fp = fopen("work/probe_fputs.dat", "w");
    if (fp == NULL) return 1;
    fputs("AB", fp);
    fputs("CD", fp);
    fclose(fp);

    fp = fopen("work/probe_fputs.dat", "rb");
    if (fp == NULL) return 1;
    fseek(fp, 0, SEEK_END);
    long fputsBytes = ftell(fp);
    rewind(fp);
    (void)fputc('Z', fp); /* co y ghi tren luong "rb" de bat ferror */
    int errBefore = ferror(fp) ? 1 : 0;
    fseek(fp, 0, SEEK_SET);
    int errAfterFseek = ferror(fp) ? 1 : 0;
    rewind(fp);
    int errAfterRewind = ferror(fp) ? 1 : 0;
    fclose(fp);

    printf("[4] fputs(&#92;"AB&#92;") + fputs(&#92;"CD&#92;") size: %ld bytes (no auto '&#92;&#92;n')&#92;n", fputsBytes);
    printf("[4] ferror: initial=%d -&gt; after fseek=%d -&gt; after rewind=%d&#92;n",
           errBefore, errAfterFseek, errAfterRewind);
    printf("[4] FPUTS_AND_REWIND_PROVED = %s&#92;n",
           (fputsBytes == 4 &amp;&amp; errBefore == 1 &amp;&amp; errAfterFseek == 1 &amp;&amp; errAfterRewind == 0)
               ? "YES" : "NO");

    return 0;
}
EOF
cat &gt; q2.c &lt;&lt;'EOF'
/* Lab 10 - Task 2: Loc log su kien theo muc do (fgets/fputs) va ghi noi them ("a")
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q2 q2.c
 */
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

static void stripNewline(char *s) {
    size_t len = strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

int main(void) {
    char inPath[128];
    char outPath[128];
    char prefix[32];
    char note[128];

    if (fgets(inPath, sizeof(inPath), stdin) == NULL) return 0;
    if (fgets(outPath, sizeof(outPath), stdin) == NULL) return 0;
    if (fgets(prefix, sizeof(prefix), stdin) == NULL) return 0;
    if (fgets(note, sizeof(note), stdin) == NULL) return 0;

    stripNewline(inPath);
    stripNewline(outPath);
    stripNewline(prefix);
    stripNewline(note);

    /* TODO 2-1: Mo inPath ("r"). Neu NULL, in "ERROR: CANNOT OPEN %s&#92;n" va return 0.
     * Mo outPath ("w"). Neu NULL, dong in, in "ERROR: CANNOT CREATE %s&#92;n" va return 0.
     */

    /* TODO 2-2: Doc tung dong tu in bang fgets(line, sizeof(line), in), cat '&#92;r'/'&#92;n'.
     * Neu line bat dau bang prefix (strncmp(line, prefix, strlen(prefix)) == 0):
     *   ghi vao out bang fputs(line, out); fputc('&#92;n', out); va tang matched.
     * Dong in va out.
     */

    /* TODO 2-3: Neu strcmp(note, "NONE") != 0:
     *   mo outPath o che do "a" (KHONG dung "w"!), ghi "[NOTE] %s&#92;n" roi dong tep.
     */

    /* TODO 2-4: Mo lai outPath ("r"), doc tung dong bang fgets, cat '&#92;r'/'&#92;n',
     * in ra stdout theo dang "%d: %s&#92;n" (dem tu 1), dong tep, roi in:
     *   MATCHED: %d&#92;n
     *   TOTAL_LINES: %d&#92;n
     */

    return 0;
}
EOF
cat &gt; q3.c &lt;&lt;'EOF'
/* Lab 10 - Task 3: Bao cao phi muon 2 luot (fscanf, fprintf, rewind)
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q3 q3.c
 */
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

static void stripNewline(char *s) {
    size_t len = strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

int main(void) {
    char inPath[128];
    char outPath[128];

    if (fgets(inPath, sizeof(inPath), stdin) == NULL) return 0;
    if (fgets(outPath, sizeof(outPath), stdin) == NULL) return 0;
    stripNewline(inPath);
    stripNewline(outPath);

    /* TODO 3-1: Mo inPath ("r"). Neu NULL, in "ERROR: CANNOT OPEN %s&#92;n" va return 0.
     * Luot 1: dung while (fscanf(in, "%d %15s %d %lf", &amp;id, code, &amp;hours, &amp;rate) == 4)
     * de dem count va tinh totalFee += hours * rate.
     * Neu count == 0: dong in, in "EMPTY FILE&#92;n" va return 0.
     * Tinh avgFee = totalFee / count.
     */

    /* TODO 3-2: Goi rewind(in) de tua con tro ve dau tep cho Luot 2 (khong mo lai tep).
     * Mo outPath ("w"). Neu NULL, dong in, in "ERROR: CANNOT CREATE %s&#92;n" va return 0.
     * Ghi dong tieu de bang fprintf:
     *   fprintf(out, "%-6s %-10s %5s %9s&#92;n", "ID", "Student", "Hours", "Fee");
     * Luot 2: doc lai bang while (fscanf(...) == 4); voi moi ban ghi co fee &gt;= avgFee:
     *   fprintf(out, "%-6d %-10s %5d %9.2f&#92;n", id, code, hours, fee);
     *   tang aboveAvg.
     * Ghi dong tong ket:
     *   fprintf(out, "COUNT=%d ABOVE_AVG=%d TOTAL=%.2f AVG=%.2f&#92;n",
     *           count, aboveAvg, totalFee, avgFee);
     * Dong in va out.
     */

    /* TODO 3-3: Mo lai outPath ("r"), in toan bo noi dung ra stdout, roi dong tep. */

    return 0;
}
EOF
cat &gt; q4.c &lt;&lt;'EOF'
/* Lab 10 - Task 4: Luu &amp; doc danh muc thiet bi dang tep nhi phan (fwrite/fread)
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q4 q4.c
 */
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

typedef struct {
    int id;
    char code[12];
    float deposit;
    int qty;
} LabDevice;

static void writeDevices(const char *path, int n) {
    /* TODO 4-1: Mo path o che do "wb". Neu NULL, in "ERROR: CANNOT CREATE %s&#92;n" va return.
     * Lap i = 0..n-1:
     *   LabDevice rec;
     *   memset(&amp;rec, 0, sizeof(rec));
     *   Doc tu stdin: scanf("%d %11s %f %d", &amp;rec.id, rec.code, &amp;rec.deposit, &amp;rec.qty)
     *   Ghi bang fwrite(&amp;rec, sizeof(LabDevice), 1, f) (kiem tra == 1).
     * Dong tep bang fclose(f).
     */
    (void)path;
    (void)n;
}

static void readAndReport(const char *path, int minQty) {
    /* TODO 4-2: Mo path o che do "rb". Neu NULL, in "ERROR: CANNOT OPEN %s&#92;n" va return.
     * Tinh tong so byte cua tep: fseek(f, 0, SEEK_END); long fileBytes = ftell(f); rewind(f);
     * Doc tung ban ghi bang: while (fread(&amp;rec, sizeof(LabDevice), 1, f) == 1)
     *   In: printf("ID=%-4d CODE=%-10s DEPOSIT=%7.2f QTY=%d&#92;n",
     *              rec.id, rec.code, rec.deposit, rec.qty);
     *   Cong don totalDeposit += (double)rec.deposit * rec.qty;
     *   Neu rec.qty &lt; minQty thi tang lowStock;
     *   Tang count;
     * Kiem tra ferror(f) sau vong lap, dong tep, roi in:
     *   FILE_BYTES: %ld&#92;n
     *   RECORDS: %d&#92;n
     *   LOW_STOCK: %d&#92;n
     *   TOTAL_DEPOSIT: %.2f&#92;n
     */
    (void)path;
    (void)minQty;
}

int main(void) {
    char binPath[128];
    int n = 0;
    int minQty = 0;

    if (scanf("%127s", binPath) != 1) return 0;
    if (scanf("%d", &amp;n) != 1) return 0;

    writeDevices(binPath, n);

    if (scanf("%d", &amp;minQty) != 1) return 0;
    readAndReport(binPath, minQty);

    return 0;
}
EOF
cat &gt; q5.c &lt;&lt;'EOF'
/* Lab 10 - Task 5: Cap nhat tai cho ban ghi nhi phan ("r+b", fseek, ftell, rewind)
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q5 q5.c
 */
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

typedef struct {
    int id;
    char code[12];
    float deposit;
    int qty;
} LabDevice;

/* Ham tao tep nhi phan ban dau — KHONG CAN SUA HAM NAY */
static int seedBinaryFile(const char *path, int n) {
    FILE *f = fopen(path, "wb");
    if (f == NULL) {
        printf("ERROR: CANNOT CREATE %s&#92;n", path);
        return 0;
    }
    for (int i = 0; i &lt; n; i++) {
        LabDevice rec;
        memset(&amp;rec, 0, sizeof(rec));
        if (scanf("%d %11s %f %d", &amp;rec.id, rec.code, &amp;rec.deposit, &amp;rec.qty) != 4) {
            fclose(f);
            return 0;
        }
        if (fwrite(&amp;rec, sizeof(LabDevice), 1, f) != 1) {
            fclose(f);
            return 0;
        }
    }
    fclose(f);
    return 1;
}

static void processUpdates(const char *path, int q) {
    /* TODO 5-1: Mo path o che do "r+b" (vua doc vua ghi nhi phan, KHONG xoa cu).
     * Neu NULL, in "ERROR: CANNOT OPEN %s&#92;n" va return.
     * Dung fseek(f, 0, SEEK_END) + ftell(f) de lay fileBytes va tinh:
     *   int total = (int)(fileBytes / (long)sizeof(LabDevice));
     */

    /* TODO 5-2: Voi moi truy van trong q dong (idx, deltaQty, newDeposit):
     * - Neu idx &lt; 0 || idx &gt;= total:
     *     printf("UPDATE [%d]: OUT_OF_RANGE&#92;n", idx); continue;
     * - Nhay thang toi ban ghi idx bang SEEK_SET:
     *     fseek(f, (long)idx * (long)sizeof(LabDevice), SEEK_SET);
     * - Doc 1 ban ghi bang fread(&amp;rec, sizeof(LabDevice), 1, f) == 1.
     * - Neu rec.qty + deltaQty &lt; 0:
     *     printf("UPDATE [%d]: INSUFFICIENT_QTY&#92;n", idx); continue;
     * - Cap nhat rec.qty += deltaQty; neu newDeposit &gt;= 0.0f thi rec.deposit = newDeposit;
     * - Lui lai 1 ban ghi bang SEEK_CUR (BAT BUOC truoc khi ghi trong che do "r+b"):
     *     fseek(f, -(long)sizeof(LabDevice), SEEK_CUR);
     * - Ghi de ban ghi bang fwrite(&amp;rec, sizeof(LabDevice), 1, f) == 1 va fflush(f);
     * - In: printf("UPDATE [%d]: OK (ID=%d QTY=%d DEPOSIT=%.2f)&#92;n",
     *              idx, rec.id, rec.qty, rec.deposit);
     */

    /* TODO 5-3: Goi rewind(f), in "=== FINAL INVENTORY ===&#92;n",
     * doc va in toan bo ban ghi bang while (fread(&amp;rec, sizeof(LabDevice), 1, f) == 1):
     *   printf("ID=%-4d CODE=%-10s DEPOSIT=%7.2f QTY=%d&#92;n",
     *          rec.id, rec.code, rec.deposit, rec.qty);
     * Kiem lai kich thuoc tep bang fseek(f, 0, SEEK_END) + ftell(f) va in:
     *   printf("FILE_BYTES: %ld&#92;n", finalBytes);
     * Dong tep bang fclose(f).
     */
    (void)path;
    (void)q;
}

int main(void) {
    char binPath[128];
    int n = 0;
    int q = 0;

    if (scanf("%127s", binPath) != 1) return 0;
    if (scanf("%d", &amp;n) != 1) return 0;
    if (!seedBinaryFile(binPath, n)) return 0;

    if (scanf("%d", &amp;q) != 1) return 0;
    processUpdates(binPath, q);

    return 0;
}
EOF
cat &gt; q6.c &lt;&lt;'EOF'
/* Lab 10 - Task 6: Cuu 6 loi tep tin kinh dien cua dong doi Minh (2 dot)
 * Dot 1: 3 loi bien dich (file vs FILE, 'r' vs "r", fputc nguoc tham so)
 * Dot 2: 3 loi chay am tham (thieu kiem NULL, while(!feof), "w" xoa log cu + fputs thieu '&#92;n')
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q6 q6.c
 */
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

static void stripNewline(char *s) {
    size_t len = strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

/* Ham tao tep log co san truoc khi test — KHONG SUA HAM NAY */
static int seedLogFile(const char *logPath, const char *seedLine) {
    FILE *f = fopen(logPath, "w");
    if (f == NULL) {
        printf("ERROR: CANNOT CREATE %s&#92;n", logPath);
        return 0;
    }
    fprintf(f, "%s&#92;n", seedLine);
    fclose(f);
    return 1;
}

/* Ham in toan bo tep log ra stdout — KHONG SUA HAM NAY */
static void printLogFile(const char *logPath) {
    FILE *f = fopen(logPath, "r");
    if (f == NULL) {
        printf("ERROR: CANNOT OPEN %s&#92;n", logPath);
        return;
    }
    char line[256];
    int lineNo = 0;
    printf("=== AUDIT LOG ===&#92;n");
    while (fgets(line, sizeof(line), f) != NULL) {
        stripNewline(line);
        lineNo++;
        printf("%d: %s&#92;n", lineNo, line);
    }
    fclose(f);
}

/* === PHAN CODE HONG CUA MINH — SUA 6 LOI TRONG HAM NAY === */
static void appendAuditBatch(const char *tag, const char *srcPath, const char *logPath) {
    /* LOI 1 (Dot 1): sai chu hoa/thuong ten kieu FILE */
    file *in = NULL;

    /* LOI 2 (Dot 1): dung nhay don 'r' thay vi chuoi "r" */
    in = fopen(srcPath, 'r');

    /* LOI 4 (Dot 2): quen kiem tra if (in == NULL) truoc khi doc */

    char code[16];
    int qty = 0;
    int items = 0;
    int totalQty = 0;

    /* LOI 5 (Dot 2): while (!feof(in)) khong doc moi -&gt; lap lai ban ghi cuoi! */
    while (!feof(in)) {
        fscanf(in, "%15s %d", code, &amp;qty);
        items++;
        totalQty += qty;
    }
    fclose(in);

    /* LOI 6a (Dot 2): mo bang "w" nen xoa sach log cu thay vi noi them ("a")! */
    FILE *out = fopen(logPath, "w");
    if (out == NULL) {
        printf("ERROR: CANNOT OPEN %s&#92;n", logPath);
        return;
    }

    /* LOI 3 (Dot 1): truyen nguoc thu tu tham so cua fputc(int c, FILE *f) */
    fputc(out, '#');

    char summary[128];
    snprintf(summary, sizeof(summary), "%s ITEMS=%d TOTAL=%d", tag, items, totalQty);

    /* LOI 6b (Dot 2): tuong fputs tu them '&#92;n' nhu puts -&gt; dinh cac dong log vao nhau! */
    fputs(summary, out);

    fclose(out);
}

int main(void) {
    char logPath[128];
    char seedLine[128];
    int batchCount = 0;

    if (fgets(logPath, sizeof(logPath), stdin) == NULL) return 0;
    if (fgets(seedLine, sizeof(seedLine), stdin) == NULL) return 0;
    stripNewline(logPath);
    stripNewline(seedLine);

    if (!seedLogFile(logPath, seedLine)) return 0;

    if (scanf("%d", &amp;batchCount) != 1) return 0;
    for (int i = 0; i &lt; batchCount; i++) {
        char tag[32];
        char srcPath[128];
        if (scanf("%31s %127s", tag, srcPath) != 2) break;
        appendAuditBatch(tag, srcPath, logPath);
    }

    printLogFile(logPath);
    return 0;
}
EOF
cat &gt; data/audit_am.dat &lt;&lt;'EOF'
ESP32 4
PROBE 2
CABLE 5
EOF
cat &gt; data/audit_pm.dat &lt;&lt;'EOF'
SCOPE 1
METER 6
EOF
cat &gt; data/audit_single.dat &lt;&lt;'EOF'
ARDUINO 9
EOF
cat &gt; data/events1.dat &lt;&lt;'EOF'
[INFO] Room B204 opened by SE1801
[ERR] Sensor S04 timeout in B204
[WARN] Low battery on Kit K12
[ERR] Failed RFID scan at A105
[INFO] Room B204 closed
EOF
cat &gt; data/events2.dat &lt;&lt;'EOF'
[WARN] Desk 3 oscilloscope probe loose
[INFO] Firmware sync complete
[WARN] Room A105 humidity high
EOF
cat &gt; data/fees1.dat &lt;&lt;'EOF'
101 SE1801 4 12.50
102 SE1802 2 10.00
103 SE1803 5 15.25
104 SE1804 1 10.00
105 SE1805 3 20.00
EOF
cat &gt; data/fees2.dat &lt;&lt;'EOF'
201 SE1901 2 15.00
202 SE1902 3 10.00
203 SE1903 1 30.00
EOF
: &gt; data/fees_empty.dat
cat &gt; data/note1.dat &lt;&lt;'EOF'
Lab B204: 3 Arduino kits
status: ok (slot 2)
EOF
printf '%s' 'room A105: 12 sensors' &gt; data/note2.dat
cat &gt; tests/q1-1.ans &lt;&lt;'EOF'
=== OUTPUT FILE ===
LAB B204: 3 ARDUINO KITS
STATUS: OK (SLOT 2)
CHARS: 45
LINES: 2
DIGITS: 5
EOF
cat &gt; tests/q1-1.in &lt;&lt;'EOF'
data/note1.dat
work/q1_1.dat
EOF
cat &gt; tests/q1-2.ans &lt;&lt;'EOF'
=== OUTPUT FILE ===
ROOM A105: 12 SENSORS
CHARS: 21
LINES: 1
DIGITS: 5
EOF
cat &gt; tests/q1-2.in &lt;&lt;'EOF'
data/note2.dat
work/q1_2.dat
EOF
cat &gt; tests/q1-3.ans &lt;&lt;'EOF'
ERROR: CANNOT OPEN data/does_not_exist.dat
EOF
cat &gt; tests/q1-3.in &lt;&lt;'EOF'
data/does_not_exist.dat
work/q1_3.dat
EOF
cat &gt; tests/q2-1.ans &lt;&lt;'EOF'
1: [ERR] Sensor S04 timeout in B204
2: [ERR] Failed RFID scan at A105
3: [NOTE] Checked by Cuong
MATCHED: 2
TOTAL_LINES: 3
EOF
cat &gt; tests/q2-1.in &lt;&lt;'EOF'
data/events1.dat
work/q2_1.dat
[ERR]
Checked by Cuong
EOF
cat &gt; tests/q2-2.ans &lt;&lt;'EOF'
1: [WARN] Desk 3 oscilloscope probe loose
2: [WARN] Room A105 humidity high
MATCHED: 2
TOTAL_LINES: 2
EOF
cat &gt; tests/q2-2.in &lt;&lt;'EOF'
data/events2.dat
work/q2_2.dat
[WARN]
NONE
EOF
cat &gt; tests/q2-3.ans &lt;&lt;'EOF'
1: [NOTE] All clear
MATCHED: 0
TOTAL_LINES: 1
EOF
cat &gt; tests/q2-3.in &lt;&lt;'EOF'
data/events1.dat
work/q2_3.dat
[CRIT]
All clear
EOF
cat &gt; tests/q3-1.ans &lt;&lt;'EOF'
ID     Student    Hours       Fee
101    SE1801         4     50.00
103    SE1803         5     76.25
105    SE1805         3     60.00
COUNT=5 ABOVE_AVG=3 TOTAL=216.25 AVG=43.25
EOF
cat &gt; tests/q3-1.in &lt;&lt;'EOF'
data/fees1.dat
work/q3_1.dat
EOF
cat &gt; tests/q3-2.ans &lt;&lt;'EOF'
ID     Student    Hours       Fee
201    SE1901         2     30.00
202    SE1902         3     30.00
203    SE1903         1     30.00
COUNT=3 ABOVE_AVG=3 TOTAL=90.00 AVG=30.00
EOF
cat &gt; tests/q3-2.in &lt;&lt;'EOF'
data/fees2.dat
work/q3_2.dat
EOF
cat &gt; tests/q3-3.ans &lt;&lt;'EOF'
EMPTY FILE
EOF
cat &gt; tests/q3-3.in &lt;&lt;'EOF'
data/fees_empty.dat
work/q3_3.dat
EOF
cat &gt; tests/q4-1.ans &lt;&lt;'EOF'
ID=101  CODE=ESP32_KIT  DEPOSIT=  12.50 QTY=8
ID=102  CODE=PROBE_10X  DEPOSIT=  25.00 QTY=3
ID=103  CODE=USB_CABLE  DEPOSIT=   4.75 QTY=15
FILE_BYTES: 72
RECORDS: 3
LOW_STOCK: 1
TOTAL_DEPOSIT: 246.25
EOF
cat &gt; tests/q4-1.in &lt;&lt;'EOF'
work/q4_1.bin
3
101 ESP32_KIT 12.50 8
102 PROBE_10X 25.00 3
103 USB_CABLE 4.75 15
5
EOF
cat &gt; tests/q4-2.ans &lt;&lt;'EOF'
ID=201  CODE=ARDUINO    DEPOSIT=  18.00 QTY=10
ID=202  CODE=SENSOR_A   DEPOSIT=   6.25 QTY=12
ID=203  CODE=BREADBD    DEPOSIT=   3.50 QTY=20
ID=204  CODE=MULTIMTR   DEPOSIT=  45.00 QTY=6
FILE_BYTES: 96
RECORDS: 4
LOW_STOCK: 0
TOTAL_DEPOSIT: 595.00
EOF
cat &gt; tests/q4-2.in &lt;&lt;'EOF'
work/q4_2.bin
4
201 ARDUINO 18.00 10
202 SENSOR_A 6.25 12
203 BREADBD 3.50 20
204 MULTIMTR 45.00 6
5
EOF
cat &gt; tests/q4-3.ans &lt;&lt;'EOF'
FILE_BYTES: 0
RECORDS: 0
LOW_STOCK: 0
TOTAL_DEPOSIT: 0.00
EOF
cat &gt; tests/q4-3.in &lt;&lt;'EOF'
work/q4_3.bin
0
5
EOF
cat &gt; tests/q5-1.ans &lt;&lt;'EOF'
UPDATE [1]: OK (ID=102 QTY=7 DEPOSIT=27.50)
UPDATE [2]: OK (ID=103 QTY=10 DEPOSIT=4.75)
=== FINAL INVENTORY ===
ID=101  CODE=ESP32_KIT  DEPOSIT=  12.50 QTY=8
ID=102  CODE=PROBE_10X  DEPOSIT=  27.50 QTY=7
ID=103  CODE=USB_CABLE  DEPOSIT=   4.75 QTY=10
FILE_BYTES: 72
EOF
cat &gt; tests/q5-1.in &lt;&lt;'EOF'
work/q5_1.bin
3
101 ESP32_KIT 12.50 8
102 PROBE_10X 25.00 3
103 USB_CABLE 4.75 15
2
1 4 27.50
2 -5 -1
EOF
cat &gt; tests/q5-2.ans &lt;&lt;'EOF'
UPDATE [-1]: OUT_OF_RANGE
UPDATE [3]: OUT_OF_RANGE
UPDATE [1]: INSUFFICIENT_QTY
UPDATE [0]: OK (ID=201 QTY=3 DEPOSIT=20.00)
=== FINAL INVENTORY ===
ID=201  CODE=ARDUINO    DEPOSIT=  20.00 QTY=3
ID=202  CODE=SENSOR_A   DEPOSIT=   6.25 QTY=2
ID=203  CODE=BREADBD    DEPOSIT=   3.50 QTY=10
FILE_BYTES: 72
EOF
cat &gt; tests/q5-2.in &lt;&lt;'EOF'
work/q5_2.bin
3
201 ARDUINO 18.00 5
202 SENSOR_A 6.25 2
203 BREADBD 3.50 10
4
-1 1 10.00
3 1 10.00
1 -5 -1
0 -2 20.00
EOF
cat &gt; tests/q5-3.ans &lt;&lt;'EOF'
UPDATE [1]: OK (ID=302 QTY=7 DEPOSIT=85.50)
UPDATE [0]: OK (ID=301 QTY=3 DEPOSIT=125.00)
=== FINAL INVENTORY ===
ID=301  CODE=SCOPE_HV   DEPOSIT= 125.00 QTY=3
ID=302  CODE=POWER_DC   DEPOSIT=  85.50 QTY=7
FILE_BYTES: 48
EOF
cat &gt; tests/q5-3.in &lt;&lt;'EOF'
work/q5_3.bin
2
301 SCOPE_HV 120.00 2
302 POWER_DC 85.50 4
2
1 3 -1
0 1 125.00
EOF
cat &gt; tests/q6-1.ans &lt;&lt;'EOF'
=== AUDIT LOG ===
1: SEED: 2026-12-01 INIT
2: #AM ITEMS=3 TOTAL=11
3: #PM ITEMS=2 TOTAL=7
EOF
cat &gt; tests/q6-1.in &lt;&lt;'EOF'
work/q6_1.aud
SEED: 2026-12-01 INIT
2
AM data/audit_am.dat
PM data/audit_pm.dat
EOF
cat &gt; tests/q6-2.ans &lt;&lt;'EOF'
=== AUDIT LOG ===
1: SEED: 2026-12-02 INIT
2: #NIGHT ITEMS=1 TOTAL=9
EOF
cat &gt; tests/q6-2.in &lt;&lt;'EOF'
work/q6_2.aud
SEED: 2026-12-02 INIT
1
NIGHT data/audit_single.dat
EOF
cat &gt; tests/q6-3.ans &lt;&lt;'EOF'
ERROR: CANNOT OPEN data/audit_missing.dat
=== AUDIT LOG ===
1: SEED: 2026-12-03 INIT
2: #AM ITEMS=3 TOTAL=11
EOF
cat &gt; tests/q6-3.in &lt;&lt;'EOF'
work/q6_3.aud
SEED: 2026-12-03 INIT
2
AM data/audit_am.dat
LOST data/audit_missing.dat
EOF
chmod +x cham.sh</code></pre>

<div class="callout warn"><p><strong>Người dùng Windows không có Git Bash (dùng Dev-C++ / Notepad):</strong> Tạo thư mục <code>khoi-dau</code> kèm 3 thư mục con <code>data</code>, <code>work</code>, <code>tests</code>. Mở Notepad hoặc Dev-C++, tạo từng tệp tương ứng và dán nội dung giữa <code>cat &gt; … &lt;&lt;'EOF'</code> và <code>EOF</code> phía trên (riêng <code>data/note2.dat</code> gõ đúng <code>room A105: 12 sensors</code> và <em>không</em> bấm Enter cuối dòng; riêng <code>data/fees_empty.dat</code> lưu tệp rỗng 0 byte). Quan trọng: khi chạy chương trình, thư mục làm việc hiện tại phải là <code>khoi-dau/</code> thì đường dẫn tương đối như <code>data/note1.dat</code> mới mở được (xem <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-0a-slides-tep-tin-mo-tep">Slide 10.0a, slide 18</a>). Biên dịch bằng <code>gcc -std=c11 -Wall -Wextra -o q1.exe q1.c</code>, chạy <code>q1.exe &lt; tests&#92;q1-1.in</code> trong Command Prompt rồi so từng dòng với <code>tests&#92;q1-1.ans</code>.</p></div>

<p><strong>Bước 2 — Lệnh chạy máy chấm (bên trong <code>khoi-dau/</code>):</strong></p>
<pre><code class="language-bash">bash cham.sh              # Cham toan bo q1..q6 (18 test)
bash cham.sh q1           # Cham rieng q1
SANITIZE=1 bash cham.sh   # Tuy chon tren macOS/Linux/WSL: bat ASan + UBSan</code></pre>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Chuẩn hoá ghi chú từng ký tự (<code>q1.c</code>) &amp; Chụp X-quang byte đĩa (<code>file_probe.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Mọi chương trình tệp tin trong C đều bắt đầu từ bộ xương 4 bước ở <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-0a-slides-tep-tin-mo-tep">10.0a (slide 15–21)</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-2-doc-ghi-file">10.2</a>: mở → kiểm <code>NULL</code> → đọc/ghi → đóng. Ở mức mịn nhất từng byte, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-0b-slides-doc-ghi-tep-fseek">10.0b (slide 24–27)</a> dạy <code>fgetc</code>/<code>fputc</code> và chứng minh vì sao bắt buộc dùng <code>int c</code> (không dùng <code>char c</code>) và <code>while ((c = fgetc(in)) != EOF)</code> (không dùng <code>do…while</code>). Đi kèm <code>q1.c</code> là <code>file_probe.c</code> để bạn tận mắt đo byte text vs. binary, chứng kiến <code>"w"</code> xoá trắng ngay lúc mở, luật nối đuôi <code>"a+"</code> và hành vi thật của <code>fputs</code>/<code>rewind</code> ngay trên ổ đĩa máy bạn.</p>

<p><strong>Phần 1A — Hoàn thành <code>q1.c</code> (Chuẩn hoá ghi chú bàn giao thiết bị LabFlow):</strong></p>
<ul>
<li><strong>Dữ liệu vào (<code>stdin</code>):</strong> Dòng 1 là <code>inPath</code> (tệp nguồn); Dòng 2 là <code>outPath</code> (tệp đích). Cả hai đã được hàm <code>stripNewline</code> cắt sẵn <code>&#92;r&#92;n</code>.</li>
<li><strong>Yêu cầu xử lý:</strong>
  <ol>
  <li>Mở <code>inPath</code> ở chế độ <code>"r"</code>. Nếu <code>NULL</code>, in <code>ERROR: CANNOT OPEN &lt;inPath&gt;</code> và <code>return 0</code>.</li>
  <li>Mở <code>outPath</code> ở chế độ <code>"w"</code>. Nếu <code>NULL</code>, đóng <code>in</code>, in <code>ERROR: CANNOT CREATE &lt;outPath&gt;</code> và <code>return 0</code>.</li>
  <li>Lặp <code>int c; while ((c = fgetc(in)) != EOF)</code>: bỏ qua <code>'&#92;r'</code>; đếm <code>chars</code>, <code>digits</code> (<code>isdigit((unsigned char)c)</code>) và <code>lines</code> (đếm <code>'&#92;n'</code>, cộng thêm 1 nếu tệp không rỗng mà ký tự cuối khác <code>'&#92;n'</code>); đổi chữ thường sang HOA bằng <code>toupper((unsigned char)c)</code> rồi ghi ra <code>out</code> bằng <code>fputc</code>.</li>
  <li>Đóng cả hai tệp bằng <code>fclose</code>.</li>
  <li>Mở lại <code>outPath</code> ở chế độ <code>"r"</code>, in <code>=== OUTPUT FILE ===</code>, in toàn bộ nội dung ra <code>stdout</code> bằng <code>fgetc</code>/<code>putchar</code> (nếu <code>chars &gt; 0</code> và ký tự cuối khác <code>'&#92;n'</code> thì in thêm một <code>'&#92;n'</code> trước phần thống kê), đóng tệp, rồi in <code>CHARS:</code>, <code>LINES:</code>, <code>DIGITS:</code>.</li>
  </ol>
</li>
</ul>

<p><strong>Dữ liệu vào mẫu (<code>tests/q1-1.in</code>, <code>tests/q1-2.in</code>, <code>tests/q1-3.in</code>):</strong></p>
<pre><code class="language-text"># tests/q1-1.in
data/note1.dat
work/q1_1.dat

# tests/q1-2.in (note2.dat KHONG co dau xuong dong cuoi)
data/note2.dat
work/q1_2.dat

# tests/q1-3.in (tep khong ton tai)
data/does_not_exist.dat
work/q1_3.dat</code></pre>
<p><strong>Output mong đợi cho <code>q1-1</code>:</strong></p>
<div class="out">=== OUTPUT FILE ===
LAB B204: 3 ARDUINO KITS
STATUS: OK (SLOT 2)
CHARS: 45
LINES: 2
DIGITS: 5</div>
<p><strong>Output mong đợi cho <code>q1-2</code>:</strong></p>
<div class="out">=== OUTPUT FILE ===
ROOM A105: 12 SENSORS
CHARS: 21
LINES: 1
DIGITS: 5</div>
<p><strong>Output mong đợi cho <code>q1-3</code>:</strong></p>
<div class="out">ERROR: CANNOT OPEN data/does_not_exist.dat</div>

<p><strong>Phần 1B — Hoàn thành <code>file_probe.c</code> (Chụp X-quang byte trên đĩa):</strong> Điền <code>TODO 1B-1</code> (đo kích thước <code>work/probe_num.dat</code> và <code>work/probe_num.bin</code> bằng <code>"rb"</code> + <code>fseek(..., SEEK_END)</code> + <code>ftell</code>), <code>TODO 1B-2</code> (mở lại <code>work/probe_trunc.dat</code> bằng <code>"w"</code> rồi đóng ngay không ghi gì, sau đó đo lại kích thước), và <code>TODO 1B-3</code> (mở <code>work/probe_append.dat</code> bằng <code>"a+"</code>, gọi <code>fseek(fa, 0, SEEK_SET)</code>, ghi <code>'X'</code>, gọi <code>rewind(fa)</code> rồi đọc vào <code>appendBuf</code>). Biên dịch và chạy:</p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o file_probe file_probe.c &amp;&amp; ./file_probe</code></pre>
<p><strong>Output mong đợi (đo thật trên máy soạn macOS arm64, Apple clang 21.0.0 — thứ tự hex của <code>Bin 12345</code> là <code>39 30 00 00</code> theo little-endian trên PC/Mac x86/ARM64):</strong></p>
<div class="out">[1] EOF = -1
[1] Text "12345": 5 bytes | hex = 31 32 33 34 35
[1] Bin  12345 : 4 bytes | hex = 39 30 00 00
[1] TEXT_VS_BIN_PROVED = YES
[2] Size after fopen("w") + fclose without writing: 0 bytes
[2] fopen missing file with "r" returned NULL: YES
[2] TRUNCATE_AND_NULL_PROVED = YES
[3] Content after fseek(0) + fputc('X') in "a+": "HELLOX"
[3] APPEND_RULE_PROVED = YES
[4] fputs("AB") + fputs("CD") size: 4 bytes (no auto '&#92;n')
[4] ferror: initial=1 -&gt; after fseek=1 -&gt; after rewind=0
[4] FPUTS_AND_REWIND_PROVED = YES</div>
<p><strong>Vì sao mục <code>[4]</code> in <code>initial=1</code>:</strong> Thấy <code>initial=1</code> là đúng mong đợi, không phải lỗi bài làm của bạn. Phần <code>[4]</code> viết sẵn trong mã khởi đầu mở <code>work/probe_fputs.dat</code> ở chế độ chỉ-đọc <code>"rb"</code> rồi <em>cố ý</em> gọi <code>(void)fputc('Z', fp)</code> lên luồng chỉ-đọc đó để bật cờ lỗi <code>ferror</code> (chuẩn hoá về <code>1</code> bằng <code>ferror(fp) ? 1 : 0</code>); <code>fseek(fp, 0, SEEK_SET)</code> tua con trỏ nhưng không xoá <code>ferror</code> (<code>after fseek=1</code>), còn <code>rewind(fp)</code> mới vừa tua con trỏ vừa xoá cờ (<code>after rewind=0</code>). <em>Lưu ý nền tảng:</em> hành vi cố ý ghi lên luồng <code>"rb"</code> phụ thuộc cài đặt thư viện C của từng hệ thống, nên các con số <code>ferror</code> này có thể khác trên một số bản Windows/MinGW; trên nền tảng chuẩn bạn chỉ cần thấy đủ 4 cờ <code>= YES</code> (gồm <code>FPUTS_AND_REWIND_PROVED = YES</code>), còn nếu một bản MinGW đời cũ cho kết quả khác ở phần <code>[4]</code> có sẵn thì kiểm đúng <code>4 bytes</code>, <code>after rewind=0</code> và 3 cờ <code>TODO 1B-1..1B-3</code> đều <code>YES</code>.</p>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q1</code> báo <code>3/3 test DAT</code> với 0 cảnh báo, VÀ <code>./file_probe</code> in <code>YES</code> cho đủ 4 cờ: <code>TEXT_VS_BIN_PROVED = YES</code>, <code>TRUNCATE_AND_NULL_PROVED = YES</code>, <code>APPEND_RULE_PROVED = YES</code> và <code>FPUTS_AND_REWIND_PROVED = YES</code>.</p>

<h4>Nhiệm vụ 2 — Lọc log sự kiện theo dòng &amp; ghi nối an toàn (<code>q2.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Tệp log ngoài đời (như cảnh báo phòng lab LabFlow hay log nginx trên cuongthai.com) được xử lý <em>từng dòng</em> bằng <code>fgets</code> — hàm đọc văn bản duy nhất nhận kích thước bộ đệm nên không bị tràn mảng (<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-0b-slides-doc-ghi-tep-fseek">10.0b, slide 24 &amp; 26</a>). Nhiệm vụ này cũng khoá chặt hai phản xạ quan trọng: (1) <code>fputs</code> <strong>không</strong> tự thêm <code>'&#92;n'</code>, và (2) nối thêm ghi chú người trực bắt buộc mở bằng chế độ <code>"a"</code> chứ không phải <code>"w"</code> (<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-0a-slides-tep-tin-mo-tep">10.0a, slide 19</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-2-doc-ghi-file">10.2</a>).</p>
<ul>
<li><strong>Dữ liệu vào (<code>stdin</code>):</strong> 4 dòng — <code>inPath</code>, <code>outPath</code>, <code>prefix</code> (vd <code>[ERR]</code>), và <code>note</code> (ghi chú nối thêm, hoặc <code>NONE</code> nếu không nối).</li>
<li><strong>Yêu cầu xử lý:</strong>
  <ol>
  <li>Mở <code>inPath</code> (<code>"r"</code>) và <code>outPath</code> (<code>"w"</code>), kiểm <code>NULL</code> cho cả hai.</li>
  <li>Đọc từng dòng bằng <code>while (fgets(line, sizeof(line), in) != NULL)</code>, cắt <code>&#92;r&#92;n</code>; nếu <code>strncmp(line, prefix, strlen(prefix)) == 0</code> thì ghi bằng <code>fputs(line, out); fputc('&#92;n', out);</code> và tăng <code>matched</code>. Đóng cả hai tệp.</li>
  <li>Nếu <code>strcmp(note, "NONE") != 0</code>, mở <code>outPath</code> ở chế độ <code>"a"</code>, ghi <code>[NOTE] &lt;note&gt;&#92;n</code> rồi đóng tệp.</li>
  <li>Mở lại <code>outPath</code> (<code>"r"</code>), in từng dòng đánh số <code>1: …</code>, <code>2: …</code>, đóng tệp, rồi in <code>MATCHED: &lt;matched&gt;</code> và <code>TOTAL_LINES: &lt;totalLines&gt;</code>.</li>
  </ol>
</li>
</ul>

<p><strong>Dữ liệu vào mẫu (<code>tests/q2-1.in</code> và <code>tests/q2-3.in</code>):</strong></p>
<pre><code class="language-text"># tests/q2-1.in
data/events1.dat
work/q2_1.dat
[ERR]
Checked by Cuong

# tests/q2-3.in (0 dong khop + 1 ghi chu noi them)
data/events1.dat
work/q2_3.dat
[CRIT]
All clear</code></pre>
<p><strong>Output mong đợi cho <code>q2-1</code>:</strong></p>
<div class="out">1: [ERR] Sensor S04 timeout in B204
2: [ERR] Failed RFID scan at A105
3: [NOTE] Checked by Cuong
MATCHED: 2
TOTAL_LINES: 3</div>
<p><strong>Output mong đợi cho <code>q2-3</code>:</strong></p>
<div class="out">1: [NOTE] All clear
MATCHED: 0
TOTAL_LINES: 1</div>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q2</code> báo <code>3/3 test DAT</code> với 0 cảnh báo (gồm cả ca biên 0 dòng khớp + ghi nối ở <code>q2-3</code>).</p>

<h4>Nhiệm vụ 3 — Báo cáo phí mượn hai lượt với <code>fscanf</code>, <code>fprintf</code> &amp; <code>rewind</code> (<code>q3.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Giả sử tệp phí mượn LabFlow có 100.000 dòng và bạn cần lọc ra các dòng có phí ≥ mức trung bình. Bạn <em>không</em> cần mảng khổng lồ trên RAM (đúng lợi ích <strong>Storage Capacity — sức chứa</strong> ở <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-0a-slides-tep-tin-mo-tep">10.0a, slide 8</a>): Lượt 1 quét tệp để tính trung bình, gọi <code>rewind(in)</code> (<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-0b-slides-doc-ghi-tep-fseek">10.0b, slide 39–40</a>) để tua chiếc kẹp sách về byte 0 mà không phải đóng mở lại, rồi Lượt 2 lọc các dòng đạt ngưỡng ra bảng căn cột thẳng hàng bằng <code>fprintf</code> (<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-0b-slides-doc-ghi-tep-fseek">10.0b, slide 28–30</a>).</p>
<ul>
<li><strong>Dữ liệu vào (<code>stdin</code>):</strong> Dòng 1 = <code>inPath</code> (mỗi bản ghi có dạng <code>&lt;id&gt; &lt;studentCode&gt; &lt;hours&gt; &lt;rate&gt;</code>); Dòng 2 = <code>outPath</code>.</li>
<li><strong>Yêu cầu xử lý:</strong>
  <ol>
  <li>Mở <code>inPath</code> (<code>"r"</code>); nếu <code>NULL</code> thì in <code>ERROR: CANNOT OPEN &lt;inPath&gt;</code> và <code>return 0</code>.</li>
  <li><strong>Lượt 1:</strong> Lặp <code>while (fscanf(in, "%d %15s %d %lf", &amp;id, code, &amp;hours, &amp;rate) == 4)</code> để đếm <code>count</code> và cộng dồn <code>totalFee += (double)hours * rate</code>. Nếu <code>count == 0</code>, đóng <code>in</code>, in <code>EMPTY FILE</code> và <code>return 0</code> (tránh chia cho 0!). Ngược lại tính <code>avgFee = totalFee / count</code>.</li>
  <li>Gọi <code>rewind(in);</code> rồi mở <code>outPath</code> (<code>"w"</code>).</li>
  <li><strong>Lượt 2:</strong> Ghi tiêu đề <code>fprintf(out, "%-6s %-10s %5s %9s&#92;n", "ID", "Student", "Hours", "Fee");</code>. Quét lại bằng đúng vòng <code>while (fscanf(...) == 4)</code>; với mỗi dòng có <code>fee &gt;= avgFee</code>, ghi <code>fprintf(out, "%-6d %-10s %5d %9.2f&#92;n", id, code, hours, fee);</code> và tăng <code>aboveAvg</code>. Cuối tệp ghi <code>COUNT=%d ABOVE_AVG=%d TOTAL=%.2f AVG=%.2f&#92;n</code>, đóng cả hai tệp, rồi đọc lại <code>outPath</code> in nguyên ra <code>stdout</code>.</li>
  </ol>
</li>
</ul>

<p><strong>Dữ liệu vào mẫu (<code>tests/q3-1.in</code> và <code>tests/q3-3.in</code>):</strong></p>
<pre><code class="language-text"># tests/q3-1.in
data/fees1.dat
work/q3_1.dat

# tests/q3-3.in (tep rong 0 byte)
data/fees_empty.dat
work/q3_3.dat</code></pre>
<p><strong>Output mong đợi cho <code>q3-1</code>:</strong></p>
<div class="out">ID     Student    Hours       Fee
101    SE1801         4     50.00
103    SE1803         5     76.25
105    SE1805         3     60.00
COUNT=5 ABOVE_AVG=3 TOTAL=216.25 AVG=43.25</div>
<p><strong>Output mong đợi cho <code>q3-3</code>:</strong></p>
<div class="out">EMPTY FILE</div>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q3</code> báo <code>3/3 test DAT</code> với độ rộng cột chính xác và xử lý sạch tệp rỗng 0 byte ở <code>q3-3</code>.</p>

<h4>Nhiệm vụ 4 — Danh mục thiết bị nhị phân với <code>fwrite</code> &amp; <code>fread</code> (<code>q4.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Tệp văn bản phải chuyển số sang chữ số ASCII (làm tròn số thực theo <code>%.2f</code> và mỗi dòng dài ngắn khác nhau). <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-0a-slides-tep-tin-mo-tep">10.0a (slide 10–13)</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-0b-slides-doc-ghi-tep-fseek">10.0b (slide 31–36)</a> giới thiệu tệp nhị phân với <code>fwrite</code>/<code>fread</code>: một lệnh ghi thẳng nguyên cả <code>struct</code> theo kích thước cố định. Để ý <code>LabDevice</code> (<code>int id</code> + <code>char code[12]</code> + <code>float deposit</code> + <code>int qty</code>) nặng đúng <code>4 + 12 + 4 + 4 = 24</code> byte với <strong>0 byte đệm (padding)</strong> trên cả máy 32-bit lẫn 64-bit — nên 3 bản ghi chiếm đúng <code>3 × 24 = 72</code> byte trên đĩa.</p>
<ul>
<li><strong>Dữ liệu vào (<code>stdin</code>):</strong> <code>binPath</code>, số nguyên <code>n</code>, tiếp theo là <code>n</code> dòng <code>&lt;id&gt; &lt;code&gt; &lt;deposit&gt; &lt;qty&gt;</code>, và cuối cùng là ngưỡng cảnh báo tồn kho thấp <code>minQty</code>.</li>
<li><strong>Yêu cầu xử lý:</strong>
  <ol>
  <li><code>writeDevices(path, n)</code>: mở <code>path</code> bằng <code>"wb"</code>; mỗi vòng xoá sạch biến bằng <code>memset(&amp;rec, 0, sizeof(rec))</code> để các byte thừa sau <code>'&#92;0'</code> trong <code>code[12]</code> là số 0 gọn gàng, đọc 4 trường bằng <code>scanf("%d %11s %f %d", ...)</code>, ghi bằng <code>fwrite(&amp;rec, sizeof(LabDevice), 1, f) == 1</code>, rồi <code>fclose(f)</code>.</li>
  <li><code>readAndReport(path, minQty)</code>: mở <code>path</code> bằng <code>"rb"</code>; đo tổng byte bằng <code>fseek(f, 0, SEEK_END); long fileBytes = ftell(f); rewind(f);</code>; lặp <code>while (fread(&amp;rec, sizeof(LabDevice), 1, f) == 1)</code> in <code>ID=%-4d CODE=%-10s DEPOSIT=%7.2f QTY=%d&#92;n</code>, cộng dồn <code>totalDeposit += (double)rec.deposit * rec.qty</code> và đếm <code>lowStock</code> (<code>rec.qty &lt; minQty</code>). Kiểm <code>ferror(f)</code> sau vòng lặp, <code>fclose(f)</code>, rồi in <code>FILE_BYTES</code>, <code>RECORDS</code>, <code>LOW_STOCK</code> và <code>TOTAL_DEPOSIT</code>.</li>
  </ol>
</li>
</ul>

<p><strong>Dữ liệu vào mẫu (<code>tests/q4-1.in</code> và <code>tests/q4-3.in</code>):</strong></p>
<pre><code class="language-text"># tests/q4-1.in
work/q4_1.bin
3
101 ESP32_KIT 12.50 8
102 PROBE_10X 25.00 3
103 USB_CABLE 4.75 15
5

# tests/q4-3.in (0 ban ghi)
work/q4_3.bin
0
5</code></pre>
<p><strong>Output mong đợi cho <code>q4-1</code>:</strong></p>
<div class="out">ID=101  CODE=ESP32_KIT  DEPOSIT=  12.50 QTY=8
ID=102  CODE=PROBE_10X  DEPOSIT=  25.00 QTY=3
ID=103  CODE=USB_CABLE  DEPOSIT=   4.75 QTY=15
FILE_BYTES: 72
RECORDS: 3
LOW_STOCK: 1
TOTAL_DEPOSIT: 246.25</div>
<p><strong>Output mong đợi cho <code>q4-3</code>:</strong></p>
<div class="out">FILE_BYTES: 0
RECORDS: 0
LOW_STOCK: 0
TOTAL_DEPOSIT: 0.00</div>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q4</code> báo <code>3/3 test DAT</code> (3 bản ghi = <code>72</code> byte, 4 bản ghi = <code>96</code> byte, 0 bản ghi = <code>0</code> byte).</p>

<h4>Nhiệm vụ 5 — Cập nhật tại chỗ bản ghi nhị phân bằng <code>"r+b"</code>, <code>fseek</code> &amp; <code>ftell</code> (<code>q5.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Đây là kỹ năng đỉnh cao của <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-0b-slides-doc-ghi-tep-fseek">10.0b (slide 37–42)</a>: sửa bản ghi thứ <code>k</code> ngay trong tệp nhị phân mà <em>không</em> cần nạp hay ghi lại các bản ghi còn lại. Bạn sẽ phối hợp đủ cả 3 mốc của <code>fseek</code> — <code>SEEK_END</code> (đo cỡ tệp), <code>SEEK_SET</code> (nhảy thẳng tới bản ghi <code>idx</code>), và độ dời âm với <code>SEEK_CUR</code> (lùi lại <code>-(long)sizeof(LabDevice)</code> sau <code>fread</code> để <code>fwrite</code> ghi đè đúng chỗ thay vì đè lên bản ghi <code>idx + 1</code>!) — cộng <code>rewind(f)</code> để kiểm toàn bộ danh sách sau khi sửa.</p>
<ul>
<li><strong>Dữ liệu vào (<code>stdin</code>):</strong> <code>binPath</code>, <code>n</code>, <code>n</code> dòng thiết bị ban đầu (hàm <code>seedBinaryFile</code> có sẵn đã tạo giúp), tiếp theo là <code>q</code> truy vấn cập nhật, mỗi dòng <code>&lt;idx&gt; &lt;deltaQty&gt; &lt;newDeposit&gt;</code> (nếu <code>newDeposit &lt; 0</code> thì giữ nguyên tiền cọc cũ).</li>
<li><strong>Yêu cầu xử lý (viết hàm <code>processUpdates</code>):</strong>
  <ol>
  <li>Mở <code>path</code> ở chế độ <code>"r+b"</code> (vừa đọc vừa ghi nhị phân, <em>không</em> xoá cũ). Tính <code>fileBytes</code> bằng <code>fseek(f, 0, SEEK_END)</code> + <code>ftell(f)</code> và <code>total = (int)(fileBytes / (long)sizeof(LabDevice))</code>.</li>
  <li>Với mỗi truy vấn: nếu <code>idx &lt; 0 || idx &gt;= total</code> thì in <code>UPDATE [%d]: OUT_OF_RANGE</code> và <code>continue</code>. Ngược lại nhảy bằng <code>fseek(f, (long)idx * (long)sizeof(LabDevice), SEEK_SET)</code>, đọc 1 bản ghi bằng <code>fread</code>. Nếu <code>rec.qty + deltaQty &lt; 0</code> thì in <code>UPDATE [%d]: INSUFFICIENT_QTY</code> và <code>continue</code>.</li>
  <li>Cập nhật <code>rec.qty += deltaQty</code> (và <code>rec.deposit = newDeposit</code> nếu <code>newDeposit &gt;= 0.0f</code>), lùi lại 1 bản ghi bằng <code>fseek(f, -(long)sizeof(LabDevice), SEEK_CUR)</code>, ghi bằng <code>fwrite(&amp;rec, sizeof(LabDevice), 1, f) == 1</code>, gọi <code>fflush(f)</code>, rồi in <code>UPDATE [%d]: OK (ID=%d QTY=%d DEPOSIT=%.2f)</code>.</li>
  <li>Gọi <code>rewind(f)</code>, in <code>=== FINAL INVENTORY ===</code> và từng bản ghi qua <code>fread</code>, đo lại kích thước tệp bằng <code>SEEK_END</code> + <code>ftell</code> (phải giữ nguyên không tăng/giảm!), in <code>FILE_BYTES: %ld</code> rồi <code>fclose(f)</code>.</li>
  </ol>
</li>
</ul>

<p><strong>Dữ liệu vào mẫu (<code>tests/q5-1.in</code> và <code>tests/q5-2.in</code>):</strong></p>
<pre><code class="language-text"># tests/q5-1.in
work/q5_1.bin
3
101 ESP32_KIT 12.50 8
102 PROBE_10X 25.00 3
103 USB_CABLE 4.75 15
2
1 4 27.50
2 -5 -1

# tests/q5-2.in (chan chi so ngoai mang va so luong am)
work/q5_2.bin
3
201 ARDUINO 18.00 5
202 SENSOR_A 6.25 2
203 BREADBD 3.50 10
4
-1 1 10.00
3 1 10.00
1 -5 -1
0 -2 20.00</code></pre>
<p><strong>Output mong đợi cho <code>q5-1</code>:</strong></p>
<div class="out">UPDATE [1]: OK (ID=102 QTY=7 DEPOSIT=27.50)
UPDATE [2]: OK (ID=103 QTY=10 DEPOSIT=4.75)
=== FINAL INVENTORY ===
ID=101  CODE=ESP32_KIT  DEPOSIT=  12.50 QTY=8
ID=102  CODE=PROBE_10X  DEPOSIT=  27.50 QTY=7
ID=103  CODE=USB_CABLE  DEPOSIT=   4.75 QTY=10
FILE_BYTES: 72</div>
<p><strong>Output mong đợi cho <code>q5-2</code>:</strong></p>
<div class="out">UPDATE [-1]: OUT_OF_RANGE
UPDATE [3]: OUT_OF_RANGE
UPDATE [1]: INSUFFICIENT_QTY
UPDATE [0]: OK (ID=201 QTY=3 DEPOSIT=20.00)
=== FINAL INVENTORY ===
ID=201  CODE=ARDUINO    DEPOSIT=  20.00 QTY=3
ID=202  CODE=SENSOR_A   DEPOSIT=   6.25 QTY=2
ID=203  CODE=BREADBD    DEPOSIT=   3.50 QTY=10
FILE_BYTES: 72</div>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q5</code> báo <code>3/3 test DAT</code> và <code>FILE_BYTES</code> trước và sau mọi lệnh sửa tại chỗ đều bằng nhau.</p>

<h4>Nhiệm vụ 6 — Bắt lỗi &amp; cứu công cụ ghi log kiểm kê của đồng đội Minh: 6 lỗi kinh điển 2 đợt (<code>q6.c</code>)</h4>
<p><strong>Vì sao làm bước này:</strong> Đi làm thật, việc đọc và sửa mã tệp tin hỏng còn gặp nhiều hơn viết mới từ đầu. Đồng đội Minh vừa đẩy lên <code>q6.c</code> để tổng hợp các đợt trả thiết bị LabFlow rồi nối dòng tóm tắt vào tệp log kiểm kê có sẵn — và gom đủ 6 lỗi kinh điển Chương 10 từ <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-0a-slides-tep-tin-mo-tep">10.0a (slide 17–21)</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-0b-slides-doc-ghi-tep-fseek">10.0b (slide 22–30)</a> vào đúng một hàm (<code>appendAuditBatch</code>). Bạn sẽ giải cứu nó bài bản qua <strong>2 đợt</strong>.</p>

<p><strong>Đợt 1 — Lỗi biên dịch (3 lỗi):</strong> Thử biên dịch ngay tệp <code>q6.c</code> khởi đầu:</p>
<pre><code class="language-bash">gcc -std=c11 -Wall -Wextra -o q6 q6.c</code></pre>
<p><strong>Output lỗi biên dịch chạy thật trên máy soạn (Apple clang 21.0.0 — trên GCC/MinGW câu chữ khác nhưng cùng ý; để ý sửa xong Lỗi 1 là loạt lỗi dây chuyền về <code>'in'</code> tự biến mất!):</strong></p>
<div class="out">q6.c:49:5: error: use of undeclared identifier 'file'
   49 |     file *in = NULL;
      |     ^~~~
q6.c:49:11: error: use of undeclared identifier 'in'
   49 |     file *in = NULL;
      |           ^~
q6.c:52:5: error: use of undeclared identifier 'in'
   52 |     in = fopen(srcPath, 'r');
      |     ^~
q6.c:52:25: error: incompatible integer to pointer conversion passing 'int' to parameter of type 'const char *' [-Wint-conversion]
   52 |     in = fopen(srcPath, 'r');
      |                         ^~~
…
      |                                                                            ^
q6.c:62:18: error: use of undeclared identifier 'in'
   62 |     while (!feof(in)) {
      |                  ^~
q6.c:63:16: error: use of undeclared identifier 'in'
   63 |         fscanf(in, "%15s %d", code, &amp;qty);
      |                ^~
q6.c:67:12: error: use of undeclared identifier 'in'
   67 |     fclose(in);
      |            ^~
q6.c:77:11: error: incompatible pointer to integer conversion passing 'FILE *' (aka 'struct __sFILE *') to parameter of type 'int' [-Wint-conversion]
   77 |     fputc(out, '#');
      |           ^~~
…
      |                   ^
q6.c:77:16: error: incompatible integer to pointer conversion passing 'int' to parameter of type 'FILE *' (aka 'struct __sFILE *') [-Wint-conversion]
   77 |     fputc(out, '#');
      |                ^~~
…
      |                           ^
9 errors generated.</div>
<p>Chẩn đoán và sửa 3 lỗi biên dịch Đợt 1: <strong>Lỗi 1</strong> (<code>file *in</code> → <code>FILE *in</code>), <strong>Lỗi 2</strong> (nháy đơn <code>'r'</code> → chuỗi <code>"r"</code>) và <strong>Lỗi 3</strong> (ngược tham số <code>fputc(out, '#')</code> → <code>fputc('#', out)</code>).</p>

<p><strong>Đợt 2 — "Biên dịch xanh không có nghĩa là chạy đúng" (3 lỗi chạy âm thầm):</strong> Sau khi sửa xong Đợt 1, <code>q6.c</code> biên dịch <strong>0 lỗi, 0 cảnh báo</strong> — nhưng chạy <code>bash cham.sh q6</code> sẽ thấy trượt trắng! Hệt như sự cố thật ngày <strong>18/08/2026 trên cuongthai.com</strong> (build Docker nhầm Alpine/musl báo xanh mà lên production backend chết 502 khoảng 7 phút), biên dịch sạch chưa bao giờ là đích cuối. Xem log thật máy chấm bắt được ở Đợt 2 (dấu thời gian ở hai dòng tiêu đề <code>---</code>/<code>+++</code> sẽ theo giờ máy bạn; tập trung vào các dòng <code>-</code>/<code>+</code> và <code>[SAP]</code>):</p>
<div class="out">=== q6 (q6.c) ===
  [SAI]  q6-1
         --- .q6-1.ans.tmp	2026-12-07 05:12:17
         +++ .q6-1.out.tmp	2026-12-07 05:12:17
         @@ -1,4 +1,2 @@
          === AUDIT LOG ===
         -1: SEED: 2026-12-01 INIT
         -2: #AM ITEMS=3 TOTAL=11
         -3: #PM ITEMS=2 TOTAL=7
         +1: #PM ITEMS=3 TOTAL=13
  [SAI]  q6-2
         --- .q6-2.ans.tmp	2026-12-07 05:12:17
         +++ .q6-2.out.tmp	2026-12-07 05:12:17
         @@ -1,3 +1,2 @@
          === AUDIT LOG ===
         -1: SEED: 2026-12-02 INIT
         -2: #NIGHT ITEMS=1 TOTAL=9
         +1: #NIGHT ITEMS=2 TOTAL=18
  [SAP]  q6-3 (ma thoat 139 - kha nang con tro NULL / loi bo nho)
----------------------------------------
KET QUA: 0/3 test DAT</div>
<p>Đọc bằng chứng như thám tử: (1) <strong>Lỗi 4:</strong> <code>q6-3</code> bị sập (<code>[SAP]</code>, mã thoát 139 / SIGSEGV trên macOS) vì <code>fopen(srcPath, "r")</code> trả <code>NULL</code> khi gặp <code>data/audit_missing.dat</code> mà không có <code>if (in == NULL)</code> (phải in <code>ERROR: CANNOT OPEN &lt;srcPath&gt;</code> rồi <code>return</code>); (2) <strong>Lỗi 5:</strong> <code>#PM</code> ra <code>ITEMS=3 TOTAL=13</code> thay vì <code>2</code> và <code>7</code> (còn <code>#NIGHT</code> nhân đôi <code>1/9</code> thành <code>2/18</code>) vì <code>while (!feof(in))</code> lặp thừa một vòng trên bản ghi cuối — thay bằng <code>while (fscanf(in, "%15s %d", code, &amp;qty) == 2)</code>; (3) <strong>Lỗi 6a &amp; 6b:</strong> dòng <code>SEED</code> và <code>#AM</code> biến mất vì <code>fopen(logPath, "w")</code> xoá sạch tệp cũ mỗi lần gọi (phải đổi thành <code>"a"</code>!), VÀ khi đổi sang <code>"a"</code> rồi mà quên thêm <code>fputc('&#92;n', out)</code> sau <code>fputs(summary, out)</code> thì <code>#AM</code> và <code>#PM</code> sẽ dính liền nhau trên cùng một dòng!</p>

<p><strong>Dữ liệu vào mẫu (<code>tests/q6-1.in</code> và <code>tests/q6-3.in</code>):</strong></p>
<pre><code class="language-text"># tests/q6-1.in
work/q6_1.aud
SEED: 2026-12-01 INIT
2
AM data/audit_am.dat
PM data/audit_pm.dat

# tests/q6-3.in (dot 2 tro toi tep khong ton tai)
work/q6_3.aud
SEED: 2026-12-03 INIT
2
AM data/audit_am.dat
LOST data/audit_missing.dat</code></pre>
<p><strong>Output mong đợi sau khi sửa đủ 6 lỗi (<code>q6-1</code> và <code>q6-3</code>):</strong></p>
<div class="out">=== AUDIT LOG ===
1: SEED: 2026-12-01 INIT
2: #AM ITEMS=3 TOTAL=11
3: #PM ITEMS=2 TOTAL=7</div>
<div class="out">ERROR: CANNOT OPEN data/audit_missing.dat
=== AUDIT LOG ===
1: SEED: 2026-12-03 INIT
2: #AM ITEMS=3 TOTAL=11</div>
<p><strong>Đạt khi:</strong> <code>bash cham.sh q6</code> biên dịch 0 lỗi 0 cảnh báo và báo <code>3/3 test DAT</code> (kể cả ca thiếu tệp an toàn ở <code>q6-3</code>).</p>

<h3>⚠️ Lỗi hay gặp</h3>
<ol>
<li><strong>Lặp đọc tệp bằng <code>while (!feof(f))</code>:</strong> <em>Triệu chứng:</em> Bản ghi cuối bị in/cộng 2 lần (như <code>q6-2</code> biến <code>ITEMS=1</code> thành <code>2</code>), hoặc chương trình treo vĩnh viễn khi gặp dữ liệu sai định dạng. <em>Nguyên nhân:</em> <code>feof(f)</code> chỉ bật <strong>sau khi</strong> một lần đọc đã thất bại ("nhìn về phía sau, không nhìn về phía trước"). <em>Cách sửa:</em> Luôn lấy chính giá trị trả về của hàm đọc làm điều kiện lặp: <code>while (fscanf(...) == k)</code>, <code>while (fgets(...) != NULL)</code>, <code>while ((c = fgetc(f)) != EOF)</code>, hoặc <code>while (fread(&amp;r, sizeof r, 1, f) == 1)</code>.</li>
<li><strong>Dùng nhầm <code>"w"</code> thay cho <code>"a"</code> hoặc <code>"r+b"</code> (và quên kiểm <code>NULL</code>):</strong> <em>Triệu chứng:</em> Toàn bộ log/dữ liệu cũ bốc hơi về 0 byte, hoặc chương trình sập SIGSEGV khi thiếu tệp. <em>Nguyên nhân:</em> Chế độ <code>"w"</code> cắt tệp về 0 byte ngay giây phút <code>fopen</code> trả về; chế độ <code>"r"</code>/<code>"r+b"</code> trả <code>NULL</code> nếu tệp chưa tồn tại. <em>Cách sửa:</em> Chọn <code>"a"</code> để nối đuôi, <code>"r+b"</code> để sửa tại chỗ, và luôn đặt <code>if (fp == NULL)</code> ngay dưới mọi lệnh <code>fopen</code>.</li>
<li><strong>Lưu kết quả <code>fgetc(f)</code> vào <code>char</code> hoặc lặp bằng <code>do…while</code>:</strong> <em>Triệu chứng:</em> Vòng đọc dừng sớm khi gặp byte <code>0xFF</code> (nếu <code>char</code> có dấu), lặp vô hạn (nếu <code>char</code> không dấu), hoặc in thừa 1 byte rác <code>0xFF</code> ở cuối tệp. <em>Nguyên nhân:</em> <code>fgetc</code> trả 257 giá trị phân biệt (<code>0..255</code> cộng <code>EOF = -1</code>), không nhét vừa kiểu <code>char</code> 256 giá trị. <em>Cách sửa:</em> Luôn khai <code>int c;</code> và kiểm <code>!= EOF</code> <em>trước</em> khi xử lý <code>c</code>.</li>
<li><strong>Quên <code>fseek</code> giữa <code>fread</code> và <code>fwrite</code> trong chế độ <code>"r+b"</code> (hoặc viết <code>fread(...) != EOF</code>):</strong> <em>Triệu chứng:</em> Sửa bản ghi <code>1</code> lại âm thầm ghi đè sang bản ghi <code>2</code>, hoặc vòng đọc nhị phân lặp vô tận. <em>Nguyên nhân:</em> Sau <code>fread</code> con trỏ đã trượt qua bản ghi <code>1</code> VÀ chuẩn C bắt buộc có lệnh định vị (<code>fseek</code>/<code>fflush</code>) khi đổi chiều đọc ⇄ ghi trên luồng <code>"+"</code>; ngoài ra <code>fread</code> trả số phần tử kiểu <code>size_t</code> không dấu (không bao giờ trả <code>EOF</code>!). <em>Cách sửa:</em> Gọi <code>fseek(f, -(long)sizeof(LabDevice), SEEK_CUR)</code> trước <code>fwrite</code>, gọi <code>fflush(f)</code> sau khi ghi, và kiểm <code>fread(...) == 1</code>.</li>
<li><strong>Tin nhầm chỗ sai trên slide cũ hoặc quên chữ <code>'b'</code> trên Windows:</strong> <em>Triệu chứng:</em> Hai dòng ghi bằng <code>fputs</code> dính thành một, gọi <code>fgetw</code> báo lỗi biên dịch, hoặc tệp <code>struct</code> nhị phân bị hỏng trên Windows. <em>Nguyên nhân:</em> <code>fputs</code> <strong>không</strong> tự thêm <code>'&#92;n'</code> (khác <code>puts</code>); <code>fgetw</code> không tồn tại trong chuẩn ISO C; chế độ văn bản trên Windows tự chuyển đổi <code>0x0A</code> ⇄ <code>0x0D 0x0A</code>. <em>Cách sửa:</em> Tự ghi <code>'&#92;n'</code> sau <code>fputs</code>, bỏ hẳn <code>fgetw</code>/<code>putw</code>, và luôn thêm <code>'b'</code> (<code>"rb"</code>/<code>"wb"</code>/<code>"r+b"</code>) cho tệp nhị phân.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tệp nhị phân <code>.bin</code> KHÔNG phải mã hoá, và truyền thẳng tên tệp người dùng gõ vào <code>fopen</code> mở toang lỗ hổng Path Traversal + mất dữ liệu khi đầy đĩa.</strong> Slide 10.0a (slide 12) ghi tệp nhị phân "an toàn hơn vì khó đọc". Đừng nhầm <em>khó nhìn bằng mắt</em> với <em>bảo mật</em>: ai có <code>xxd</code>, <code>od -tx1</code> hay <code>strings</code> cũng moi sạch byte <code>struct</code> và chuỗi văn bản bên trong chỉ sau 1 giây — muốn bảo mật thật phải mã hoá (encryption), không phải đổi đuôi <code>.bin</code>. Nguy hiểm hơn, trong server C hay backend web, nếu đưa thẳng chuỗi người dùng gửi vào <code>fopen(userPath, "r")</code>, kẻ tấn công chỉ cần gửi <code>../../etc/passwd</code> (lỗi <strong>Path Traversal — vượt thư mục</strong>) để đọc trộm tệp mật ngoài thư mục cho phép — luôn kiểm tra danh sách cho phép hoặc chặn ký tự <code>..</code>! Cuối cùng, nhớ sự cố thật ngày <strong>18/08/2026 trên cuongthai.com</strong> (<code>no space left on device</code> khi ổ VPS tụt còn 1,8 GB): nếu bạn bỏ qua giá trị trả về của <code>fwrite(...) != 1</code> hoặc quên <code>fclose(f)</code>, dữ liệu sẽ mất trắng trong im lặng khi ổ đĩa đầy hoặc tiến trình sập.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đường dẫn tương đối tính theo Thư mục làm việc hiện tại (Current Working Directory), KHÔNG phải nơi đặt tệp <code>.c</code>.</strong> Nỗi ám ảnh kinh điển trên Dev-C++: bấm chạy trong IDE thì mở được tệp, nháy đúp tệp <code>.exe</code> ngoài Explorer (hoặc chạy từ thư mục cha) lại báo <code>ERROR: CANNOT OPEN data/note1.dat</code>. Đường dẫn tương đối luôn tính từ thư mục nơi tiến trình đang đứng lúc chạy — hãy luôn <code>cd khoi-dau</code> trước khi gõ <code>./q1</code> hoặc <code>bash cham.sh</code>.</p></div>

<h3>💡 Gợi ý</h3>
<p>Hãy tự tay giải trước. Khi thật sự kẹt mới mở từng tầng gợi ý một:</p>

<details><summary>Gợi ý 1 — Chọn đúng chế độ fopen và dáng vòng lặp cho từng nhiệm vụ</summary>
<ul>
<li><strong>NV 1 (<code>q1.c</code>):</strong> Sao chép từng ký tự → <code>"r"</code> và <code>"w"</code>, vòng <code>int c; while ((c = fgetc(in)) != EOF)</code>. Bỏ qua <code>'&#92;r'</code> trước tiên để số đếm giống hệt giữa Windows và macOS/Linux.</li>
<li><strong>NV 2 (<code>q2.c</code>):</strong> Lọc log theo dòng → <code>"r"</code> + <code>"w"</code> với <code>while (fgets(line, sizeof(line), in) != NULL)</code>; sau khi đóng mới mở lại bằng <code>"a"</code> nếu <code>strcmp(note, "NONE") != 0</code>.</li>
<li><strong>NV 3 (<code>q3.c</code>):</strong> Báo cáo định dạng 2 lượt → mở <code>inPath</code> một lần bằng <code>"r"</code>, quét bằng <code>while (fscanf(...) == 4)</code>, chặn <code>count == 0</code>, gọi <code>rewind(in)</code>, quét lại rồi ghi ra <code>"w"</code> bằng <code>fprintf</code>.</li>
<li><strong>NV 4 (<code>q4.c</code>):</strong> Bản ghi nhị phân → <code>"wb"</code> với <code>fwrite(&amp;rec, sizeof(LabDevice), 1, f) == 1</code>, rồi <code>"rb"</code> với <code>while (fread(&amp;rec, sizeof(LabDevice), 1, f) == 1)</code>.</li>
<li><strong>NV 5 (<code>q5.c</code>):</strong> Cập nhật tại chỗ nhị phân → <code>"r+b"</code> (tuyệt đối không dùng <code>"wb"</code>!), đếm bản ghi bằng <code>SEEK_END</code> + <code>ftell</code>, nhảy tới bằng <code>SEEK_SET</code>, lùi lại bằng <code>SEEK_CUR</code> âm trước khi <code>fwrite</code>, cuối cùng <code>rewind</code>.</li>
</ul>
</details>

<details><summary>Gợi ý 2 — Công thức chính xác cho file_probe.c, ca biên q1 và phép tính byte q5</summary>
<ul>
<li><strong><code>file_probe.c</code>:</strong> Để đo kích thước chính xác bằng byte của mọi tệp, mở bằng <code>"rb"</code>, gọi <code>fseek(f, 0, SEEK_END); long n = ftell(f); fclose(f);</code>. Ở <code>TODO 1B-3</code>, mở bằng <code>"a+"</code>, gọi <code>fseek(fa, 0, SEEK_SET); fputc('X', fa); rewind(fa); fgets(appendBuf, sizeof(appendBuf), fa);</code> — <code>rewind</code> vừa đưa con trỏ về 0 vừa thoả luật đổi chiều ghi → đọc của C!</li>
<li><strong>Ca biên dòng cuối ở <code>q1.c</code>:</strong> Giữ thêm biến <code>int lastChar = 0;</code> trong vòng lặp. Ra khỏi vòng, nếu <code>chars &gt; 0 &amp;&amp; lastChar != '&#92;n'</code> thì tăng <code>lines++</code> (và in thêm một <code>putchar('&#92;n')</code> sau khi in xong tệp đích để dòng <code>CHARS:</code> xuống hàng sạch sẽ).</li>
<li><strong>Phép tính độ dời byte ở <code>q5.c</code>:</strong> Ép cả chỉ số lẫn <code>sizeof(LabDevice)</code> sang <code>long</code> trước khi nhân hoặc đổi dấu âm:
  <pre><code class="language-c">long recSize = (long)sizeof(LabDevice);
fseek(f, (long)idx * recSize, SEEK_SET);  /* nhay toi ban ghi idx */
fread(&amp;rec, sizeof(LabDevice), 1, f);     /* con tro da truot sang idx + 1 */
fseek(f, -recSize, SEEK_CUR);             /* lui lai dung dau ban ghi idx */
fwrite(&amp;rec, sizeof(LabDevice), 1, f);    /* ghi de tai cho */
fflush(f);                                /* xa bo dem truoc lan doc/seek sau */</code></pre>
</li>
</ul>
</details>

<details><summary>Gợi ý 3 — Bản đồ chính xác 6 lỗi của Nhiệm vụ 6 (q6.c) &amp; danh sách kiểm trước khi nộp</summary>
<ul>
<li><strong>Đợt 1 (3 lỗi biên dịch trong <code>appendAuditBatch</code>):</strong>
  <ol>
  <li><code>file *in = NULL;</code> → <code>FILE *in = NULL;</code></li>
  <li><code>fopen(srcPath, 'r')</code> → <code>fopen(srcPath, "r")</code></li>
  <li><code>fputc(out, '#');</code> → <code>fputc('#', out);</code></li>
  </ol>
</li>
<li><strong>Đợt 2 (3 lỗi chạy âm thầm):</strong>
  <ol start="4">
  <li>Ngay sau <code>fopen(srcPath, "r")</code>, thêm <code>if (in == NULL) &#123; printf("ERROR: CANNOT OPEN %s&#92;n", srcPath); return; &#125;</code>.</li>
  <li>Thay <code>while (!feof(in)) &#123; fscanf(...); ... &#125;</code> bằng <code>while (fscanf(in, "%15s %d", code, &amp;qty) == 2) &#123; items++; totalQty += qty; &#125;</code>.</li>
  <li>Đổi <code>fopen(logPath, "w")</code> thành <code>fopen(logPath, "a")</code> VÀ thêm <code>fputc('&#92;n', out);</code> ngay sau <code>fputs(summary, out);</code>.</li>
  </ol>
</li>
</ul>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 (<code>q1.c</code> + <code>file_probe.c</code>): <code>int c</code> + <code>fgetc</code>/<code>fputc</code> + chặn thiếu tệp + 4 phép đo đĩa</td><td>1.5</td><td><code>bash cham.sh q1</code> đạt <code>3/3</code> (gồm ca thiếu <code>'&#92;n'</code> ở <code>q1-2</code> và thiếu tệp <code>q1-3</code>) và <code>./file_probe</code> in đủ 4 cờ <code>= YES</code>.</td></tr>
<tr><td>Nhiệm vụ 2 (<code>q2.c</code>): lọc dòng <code>fgets</code>, chủ động ghi <code>'&#92;n'</code> sau <code>fputs</code> và nối đuôi <code>"a"</code></td><td>1.5</td><td><code>bash cham.sh q2</code> đạt <code>3/3</code> (ca 0 dòng khớp + nối ghi chú ở <code>q2-3</code> chạy đúng, không xoá dữ liệu).</td></tr>
<tr><td>Nhiệm vụ 3 (<code>q3.c</code>): <code>fscanf</code>/<code>fprintf</code> 2 lượt dùng <code>rewind</code> và chặn tệp rỗng</td><td>1.5</td><td><code>bash cham.sh q3</code> đạt <code>3/3</code>, căn cột thẳng hàng, tệp 0 byte in <code>EMPTY FILE</code>.</td></tr>
<tr><td>Nhiệm vụ 4 (<code>q4.c</code>): tệp nhị phân <code>LabDevice</code> bằng <code>fwrite</code>/<code>fread</code>, <code>"wb"</code>/<code>"rb"</code> &amp; kiểm số byte</td><td>1.5</td><td><code>bash cham.sh q4</code> đạt <code>3/3</code> với <code>FILE_BYTES: 72</code> / <code>96</code> / <code>0</code> và kiểm <code>ferror</code>.</td></tr>
<tr><td>Nhiệm vụ 5 (<code>q5.c</code>): cập nhật tại chỗ <code>"r+b"</code> dùng <code>SEEK_END</code>, <code>SEEK_SET</code>, <code>-SEEK_CUR</code> &amp; <code>rewind</code></td><td>2</td><td><code>bash cham.sh q5</code> đạt <code>3/3</code> (chặn chỉ số/tồn kho âm đúng và <code>FILE_BYTES</code> không đổi).</td></tr>
<tr><td>Nhiệm vụ 6 (<code>q6.c</code>) &amp; vệ sinh mã: sửa đủ 6 lỗi, 0 cảnh báo dưới <code>-std=c11 -Wall -Wextra</code></td><td>2</td><td><code>bash cham.sh</code> đạt <code>18/18 test DAT</code>, 0 cảnh báo, mọi <code>FILE *</code> đều đóng, không dùng hàm cấm/ngoài chuẩn.</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Đạt trọn vẹn khi <code>18/18 test DAT</code> + 4/4 cờ <code>file_probe</code> = <code>YES</code> + biên dịch sạch.</td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Đối chiếu bài làm của bạn với lời giải chuẩn ISO C11 bên dưới. Mọi tệp đều biên dịch 0 lỗi, 0 cảnh báo dưới <code>clang -std=c11 -Wall -Wextra</code> và vượt qua <code>18/18</code> test cả ở chế độ thường lẫn <code>SANITIZE=1</code>.</p>

<h4>1A. <code>q1.c</code></h4>
<pre><code class="language-c">/* Lab 10 - Loi giai Task 1A: Sao chep &amp; chuan hoa ghi chu thiet bi bang fgetc/fputc
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q1 q1.c
 */
#include &lt;stdio.h&gt;
#include &lt;ctype.h&gt;
#include &lt;string.h&gt;

static void stripNewline(char *s) {
    size_t len = strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

int main(void) {
    char inPath[128];
    char outPath[128];

    if (fgets(inPath, sizeof(inPath), stdin) == NULL) return 0;
    if (fgets(outPath, sizeof(outPath), stdin) == NULL) return 0;
    stripNewline(inPath);
    stripNewline(outPath);

    FILE *in = fopen(inPath, "r");
    if (in == NULL) {
        printf("ERROR: CANNOT OPEN %s&#92;n", inPath);
        return 0;
    }

    FILE *out = fopen(outPath, "w");
    if (out == NULL) {
        fclose(in);
        printf("ERROR: CANNOT CREATE %s&#92;n", outPath);
        return 0;
    }

    int c;
    int chars = 0;
    int lines = 0;
    int digits = 0;
    int lastChar = 0;

    while ((c = fgetc(in)) != EOF) {
        if (c == '&#92;r') continue;
        chars++;
        lastChar = c;
        if (c == '&#92;n') lines++;
        if (isdigit((unsigned char)c)) digits++;
        int outChar = toupper((unsigned char)c);
        fputc(outChar, out);
    }
    if (chars &gt; 0 &amp;&amp; lastChar != '&#92;n') {
        lines++;
    }

    fclose(in);
    fclose(out);

    FILE *verify = fopen(outPath, "r");
    if (verify == NULL) {
        printf("ERROR: CANNOT OPEN %s&#92;n", outPath);
        return 0;
    }

    printf("=== OUTPUT FILE ===&#92;n");
    while ((c = fgetc(verify)) != EOF) {
        putchar(c);
    }
    if (chars &gt; 0 &amp;&amp; lastChar != '&#92;n') {
        putchar('&#92;n');
    }
    fclose(verify);

    printf("CHARS: %d&#92;n", chars);
    printf("LINES: %d&#92;n", lines);
    printf("DIGITS: %d&#92;n", digits);

    return 0;
}</code></pre>
<p><strong>Vì sao:</strong> Khai <code>int c</code> phân biệt trọn vẹn 256 giá trị byte với <code>EOF (-1)</code>; bỏ qua <code>'&#92;r'</code> giữ số đếm đồng nhất giữa Windows CRLF và Unix LF; kiểm <code>chars &gt; 0 &amp;&amp; lastChar != '&#92;n'</code> xử lý chuẩn tệp không có xuống dòng cuối.</p>

<h4>1B. <code>file_probe.c</code></h4>
<pre><code class="language-c">/* Lab 10 - Loi giai Task 1B: Chup X-quang byte tep tin tren dia
 * Bien dich: gcc -std=c11 -Wall -Wextra -o file_probe file_probe.c &amp;&amp; ./file_probe
 */
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

static void printHexBytes(const char *path) {
    FILE *f = fopen(path, "rb");
    if (f == NULL) {
        printf("(cannot open)");
        return;
    }
    int c;
    int first = 1;
    while ((c = fgetc(f)) != EOF) {
        if (!first) putchar(' ');
        printf("%02x", c);
        first = 0;
    }
    fclose(f);
}

int main(void) {
    /* [1] EOF va so sanh kich thuoc Text vs Binary cho so 12345 */
    int val = 12345;
    FILE *ft = fopen("work/probe_num.dat", "w");
    if (ft == NULL) return 1;
    fprintf(ft, "%d", val);
    fclose(ft);

    FILE *fb = fopen("work/probe_num.bin", "wb");
    if (fb == NULL) return 1;
    fwrite(&amp;val, sizeof(int), 1, fb);
    fclose(fb);

    long textBytes = 0;
    long binBytes = 0;

    FILE *f1 = fopen("work/probe_num.dat", "rb");
    if (f1 != NULL) {
        fseek(f1, 0, SEEK_END);
        textBytes = ftell(f1);
        fclose(f1);
    }
    FILE *f2 = fopen("work/probe_num.bin", "rb");
    if (f2 != NULL) {
        fseek(f2, 0, SEEK_END);
        binBytes = ftell(f2);
        fclose(f2);
    }

    printf("[1] EOF = %d&#92;n", EOF);
    printf("[1] Text &#92;"12345&#92;": %ld bytes | hex = ", textBytes);
    printHexBytes("work/probe_num.dat");
    printf("&#92;n");
    printf("[1] Bin  12345 : %ld bytes | hex = ", binBytes);
    printHexBytes("work/probe_num.bin");
    printf("&#92;n");
    printf("[1] TEXT_VS_BIN_PROVED = %s&#92;n",
           (textBytes == 5 &amp;&amp; binBytes == (long)sizeof(int)) ? "YES" : "NO");

    /* [2] fopen("w") xoa trang NGAY LUC MO va fopen("r") tra NULL khi thieu tep */
    FILE *fw = fopen("work/probe_trunc.dat", "w");
    if (fw == NULL) return 1;
    fputs("HELLO", fw);
    fclose(fw);

    long afterTrunc = -1;
    fw = fopen("work/probe_trunc.dat", "w");
    if (fw != NULL) fclose(fw);
    fw = fopen("work/probe_trunc.dat", "rb");
    if (fw != NULL) {
        fseek(fw, 0, SEEK_END);
        afterTrunc = ftell(fw);
        fclose(fw);
    }

    FILE *missing = fopen("work/probe_does_not_exist.dat", "r");
    int isMissingNull = (missing == NULL);
    if (missing != NULL) fclose(missing);

    printf("[2] Size after fopen(&#92;"w&#92;") + fclose without writing: %ld bytes&#92;n", afterTrunc);
    printf("[2] fopen missing file with &#92;"r&#92;" returned NULL: %s&#92;n", isMissingNull ? "YES" : "NO");
    printf("[2] TRUNCATE_AND_NULL_PROVED = %s&#92;n",
           (afterTrunc == 0 &amp;&amp; isMissingNull) ? "YES" : "NO");

    /* [3] Luat noi duoi "a+": du fseek ve 0 van ghi o cuoi tep */
    FILE *fa = fopen("work/probe_append.dat", "w");
    if (fa == NULL) return 1;
    fputs("HELLO", fa);
    fclose(fa);

    char appendBuf[16] = "";
    fa = fopen("work/probe_append.dat", "a+");
    if (fa != NULL) {
        fseek(fa, 0, SEEK_SET);
        fputc('X', fa);
        rewind(fa);
        if (fgets(appendBuf, sizeof(appendBuf), fa) == NULL) {
            appendBuf[0] = '&#92;0';
        }
        fclose(fa);
    }

    printf("[3] Content after fseek(0) + fputc('X') in &#92;"a+&#92;": &#92;"%s&#92;"&#92;n", appendBuf);
    printf("[3] APPEND_RULE_PROVED = %s&#92;n",
           (strcmp(appendBuf, "HELLOX") == 0) ? "YES" : "NO");

    /* [4] fputs KHONG tu them '&#92;n' va rewind xoa co ferror (fseek thi khong) */
    FILE *fp = fopen("work/probe_fputs.dat", "w");
    if (fp == NULL) return 1;
    fputs("AB", fp);
    fputs("CD", fp);
    fclose(fp);

    fp = fopen("work/probe_fputs.dat", "rb");
    if (fp == NULL) return 1;
    fseek(fp, 0, SEEK_END);
    long fputsBytes = ftell(fp);
    rewind(fp);
    (void)fputc('Z', fp); /* co y ghi tren luong "rb" de bat ferror */
    int errBefore = ferror(fp) ? 1 : 0;
    fseek(fp, 0, SEEK_SET);
    int errAfterFseek = ferror(fp) ? 1 : 0;
    rewind(fp);
    int errAfterRewind = ferror(fp) ? 1 : 0;
    fclose(fp);

    printf("[4] fputs(&#92;"AB&#92;") + fputs(&#92;"CD&#92;") size: %ld bytes (no auto '&#92;&#92;n')&#92;n", fputsBytes);
    printf("[4] ferror: initial=%d -&gt; after fseek=%d -&gt; after rewind=%d&#92;n",
           errBefore, errAfterFseek, errAfterRewind);
    printf("[4] FPUTS_AND_REWIND_PROVED = %s&#92;n",
           (fputsBytes == 4 &amp;&amp; errBefore == 1 &amp;&amp; errAfterFseek == 1 &amp;&amp; errAfterRewind == 0)
               ? "YES" : "NO");

    return 0;
}</code></pre>
<p><strong>Vì sao:</strong> Mở bằng <code>"rb"</code> + <code>fseek(..., SEEK_END)</code> + <code>ftell</code> đo chính xác kích thước byte trên đĩa; 4 khối đo thực nghiệm chứng minh chênh lệch byte text vs. binary, <code>"w"</code> xoá trắng ngay lúc mở, luật nối đuôi <code>"a+"</code> thắng cả <code>fseek(0)</code>, và <code>rewind</code> xoá cờ <code>ferror</code> trong khi <code>fseek</code> giữ nguyên (sau khi cố ý gọi <code>fputc('Z', fp)</code> lên luồng chỉ-đọc <code>"rb"</code> để bật <code>ferror</code>).</p>

<h4>2. <code>q2.c</code></h4>
<pre><code class="language-c">/* Lab 10 - Loi giai Task 2: Loc log su kien theo muc do (fgets/fputs) va ghi noi them ("a")
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q2 q2.c
 */
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

static void stripNewline(char *s) {
    size_t len = strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

int main(void) {
    char inPath[128];
    char outPath[128];
    char prefix[32];
    char note[128];

    if (fgets(inPath, sizeof(inPath), stdin) == NULL) return 0;
    if (fgets(outPath, sizeof(outPath), stdin) == NULL) return 0;
    if (fgets(prefix, sizeof(prefix), stdin) == NULL) return 0;
    if (fgets(note, sizeof(note), stdin) == NULL) return 0;

    stripNewline(inPath);
    stripNewline(outPath);
    stripNewline(prefix);
    stripNewline(note);

    FILE *in = fopen(inPath, "r");
    if (in == NULL) {
        printf("ERROR: CANNOT OPEN %s&#92;n", inPath);
        return 0;
    }

    FILE *out = fopen(outPath, "w");
    if (out == NULL) {
        fclose(in);
        printf("ERROR: CANNOT CREATE %s&#92;n", outPath);
        return 0;
    }

    char line[256];
    size_t prefLen = strlen(prefix);
    int matched = 0;

    while (fgets(line, sizeof(line), in) != NULL) {
        stripNewline(line);
        if (strncmp(line, prefix, prefLen) == 0) {
            fputs(line, out);
            fputc('&#92;n', out);
            matched++;
        }
    }

    fclose(in);
    fclose(out);

    if (strcmp(note, "NONE") != 0) {
        FILE *app = fopen(outPath, "a");
        if (app == NULL) {
            printf("ERROR: CANNOT OPEN %s&#92;n", outPath);
            return 0;
        }
        fprintf(app, "[NOTE] %s&#92;n", note);
        fclose(app);
    }

    FILE *verify = fopen(outPath, "r");
    if (verify == NULL) {
        printf("ERROR: CANNOT OPEN %s&#92;n", outPath);
        return 0;
    }

    int totalLines = 0;
    while (fgets(line, sizeof(line), verify) != NULL) {
        stripNewline(line);
        totalLines++;
        printf("%d: %s&#92;n", totalLines, line);
    }
    fclose(verify);

    printf("MATCHED: %d&#92;n", matched);
    printf("TOTAL_LINES: %d&#92;n", totalLines);

    return 0;
}</code></pre>
<p><strong>Vì sao:</strong> <code>fgets</code> chống tràn bộ đệm dòng; <code>fputs(line, out); fputc('&#92;n', out);</code> ghi rõ ký tự xuống dòng mà <code>fputs</code> không tự thêm; đóng luồng <code>"w"</code> trước khi mở lại bằng <code>"a"</code> bảo đảm ghi chú người trực nối gọn vào cuối tệp.</p>

<h4>3. <code>q3.c</code></h4>
<pre><code class="language-c">/* Lab 10 - Loi giai Task 3: Bao cao phi muon 2 luot (fscanf, fprintf, rewind)
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q3 q3.c
 */
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

static void stripNewline(char *s) {
    size_t len = strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

int main(void) {
    char inPath[128];
    char outPath[128];

    if (fgets(inPath, sizeof(inPath), stdin) == NULL) return 0;
    if (fgets(outPath, sizeof(outPath), stdin) == NULL) return 0;
    stripNewline(inPath);
    stripNewline(outPath);

    FILE *in = fopen(inPath, "r");
    if (in == NULL) {
        printf("ERROR: CANNOT OPEN %s&#92;n", inPath);
        return 0;
    }

    int id = 0;
    char code[16];
    int hours = 0;
    double rate = 0.0;

    int count = 0;
    double totalFee = 0.0;

    /* Luot 1: dem ban ghi va tinh tong phi */
    while (fscanf(in, "%d %15s %d %lf", &amp;id, code, &amp;hours, &amp;rate) == 4) {
        count++;
        totalFee += (double)hours * rate;
    }

    if (count == 0) {
        fclose(in);
        printf("EMPTY FILE&#92;n");
        return 0;
    }

    double avgFee = totalFee / (double)count;

    /* Tua con tro tep ve dau de quet Luot 2 ma khong can mo lai tep */
    rewind(in);

    FILE *out = fopen(outPath, "w");
    if (out == NULL) {
        fclose(in);
        printf("ERROR: CANNOT CREATE %s&#92;n", outPath);
        return 0;
    }

    fprintf(out, "%-6s %-10s %5s %9s&#92;n", "ID", "Student", "Hours", "Fee");
    int aboveAvg = 0;
    while (fscanf(in, "%d %15s %d %lf", &amp;id, code, &amp;hours, &amp;rate) == 4) {
        double fee = (double)hours * rate;
        if (fee &gt;= avgFee) {
            fprintf(out, "%-6d %-10s %5d %9.2f&#92;n", id, code, hours, fee);
            aboveAvg++;
        }
    }
    fprintf(out, "COUNT=%d ABOVE_AVG=%d TOTAL=%.2f AVG=%.2f&#92;n",
            count, aboveAvg, totalFee, avgFee);

    fclose(in);
    fclose(out);

    FILE *verify = fopen(outPath, "r");
    if (verify == NULL) {
        printf("ERROR: CANNOT OPEN %s&#92;n", outPath);
        return 0;
    }

    int c;
    while ((c = fgetc(verify)) != EOF) {
        putchar(c);
    }
    fclose(verify);

    return 0;
}</code></pre>
<p><strong>Vì sao:</strong> Kiểm <code>fscanf(...) == 4</code> dừng sạch khi hết tệp hoặc gặp dòng hỏng mà không lặp bản ghi cuối; chặn <code>count == 0</code> tránh chia cho 0; <code>rewind(in)</code> dùng lại ngay luồng đang mở cho Lượt 2 chỉ tốn <code>O(1)</code> RAM.</p>

<h4>4. <code>q4.c</code></h4>
<pre><code class="language-c">/* Lab 10 - Loi giai Task 4: Luu &amp; doc danh muc thiet bi dang tep nhi phan (fwrite/fread)
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q4 q4.c
 */
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

typedef struct {
    int id;
    char code[12];
    float deposit;
    int qty;
} LabDevice;

static void writeDevices(const char *path, int n) {
    FILE *f = fopen(path, "wb");
    if (f == NULL) {
        printf("ERROR: CANNOT CREATE %s&#92;n", path);
        return;
    }

    for (int i = 0; i &lt; n; i++) {
        LabDevice rec;
        memset(&amp;rec, 0, sizeof(rec));
        if (scanf("%d %11s %f %d", &amp;rec.id, rec.code, &amp;rec.deposit, &amp;rec.qty) != 4) {
            break;
        }
        if (fwrite(&amp;rec, sizeof(LabDevice), 1, f) != 1) {
            printf("ERROR: WRITE FAILED&#92;n");
            break;
        }
    }

    fclose(f);
}

static void readAndReport(const char *path, int minQty) {
    FILE *f = fopen(path, "rb");
    if (f == NULL) {
        printf("ERROR: CANNOT OPEN %s&#92;n", path);
        return;
    }

    fseek(f, 0, SEEK_END);
    long fileBytes = ftell(f);
    rewind(f);

    LabDevice rec;
    int count = 0;
    int lowStock = 0;
    double totalDeposit = 0.0;

    while (fread(&amp;rec, sizeof(LabDevice), 1, f) == 1) {
        printf("ID=%-4d CODE=%-10s DEPOSIT=%7.2f QTY=%d&#92;n",
               rec.id, rec.code, rec.deposit, rec.qty);
        totalDeposit += (double)rec.deposit * rec.qty;
        if (rec.qty &lt; minQty) {
            lowStock++;
        }
        count++;
    }

    if (ferror(f)) {
        printf("ERROR: READ FAILED&#92;n");
    }
    fclose(f);

    printf("FILE_BYTES: %ld&#92;n", fileBytes);
    printf("RECORDS: %d&#92;n", count);
    printf("LOW_STOCK: %d&#92;n", lowStock);
    printf("TOTAL_DEPOSIT: %.2f&#92;n", totalDeposit);
}

int main(void) {
    char binPath[128];
    int n = 0;
    int minQty = 0;

    if (scanf("%127s", binPath) != 1) return 0;
    if (scanf("%d", &amp;n) != 1) return 0;

    writeDevices(binPath, n);

    if (scanf("%d", &amp;minQty) != 1) return 0;
    readAndReport(binPath, minQty);

    return 0;
}</code></pre>
<p><strong>Vì sao:</strong> <code>memset(&amp;rec, 0, sizeof(rec))</code> xoá sạch các byte rác chưa khởi tạo phía sau <code>'&#92;0'</code> trong <code>code[12]</code> trước khi ghi xuống đĩa; <code>"wb"</code>/<code>"rb"</code> tắt phép đổi xuống dòng của Windows; kiểm <code>fread(...) == 1</code> cùng <code>ferror(f)</code> tách bạch hết tệp bình thường với lỗi I/O thật.</p>

<h4>5. <code>q5.c</code></h4>
<pre><code class="language-c">/* Lab 10 - Loi giai Task 5: Cap nhat tai cho ban ghi nhi phan ("r+b", fseek, ftell, rewind)
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q5 q5.c
 */
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

typedef struct {
    int id;
    char code[12];
    float deposit;
    int qty;
} LabDevice;

/* Ham tao tep nhi phan ban dau — KHONG CAN SUA HAM NAY */
static int seedBinaryFile(const char *path, int n) {
    FILE *f = fopen(path, "wb");
    if (f == NULL) {
        printf("ERROR: CANNOT CREATE %s&#92;n", path);
        return 0;
    }
    for (int i = 0; i &lt; n; i++) {
        LabDevice rec;
        memset(&amp;rec, 0, sizeof(rec));
        if (scanf("%d %11s %f %d", &amp;rec.id, rec.code, &amp;rec.deposit, &amp;rec.qty) != 4) {
            fclose(f);
            return 0;
        }
        if (fwrite(&amp;rec, sizeof(LabDevice), 1, f) != 1) {
            fclose(f);
            return 0;
        }
    }
    fclose(f);
    return 1;
}

static void processUpdates(const char *path, int q) {
    FILE *f = fopen(path, "r+b");
    if (f == NULL) {
        printf("ERROR: CANNOT OPEN %s&#92;n", path);
        return;
    }

    fseek(f, 0, SEEK_END);
    long fileBytes = ftell(f);
    int total = (int)(fileBytes / (long)sizeof(LabDevice));

    for (int i = 0; i &lt; q; i++) {
        int idx = 0;
        int deltaQty = 0;
        float newDeposit = 0.0f;
        if (scanf("%d %d %f", &amp;idx, &amp;deltaQty, &amp;newDeposit) != 3) {
            break;
        }

        if (idx &lt; 0 || idx &gt;= total) {
            printf("UPDATE [%d]: OUT_OF_RANGE&#92;n", idx);
            continue;
        }

        if (fseek(f, (long)idx * (long)sizeof(LabDevice), SEEK_SET) != 0) {
            printf("UPDATE [%d]: SEEK_ERROR&#92;n", idx);
            continue;
        }

        LabDevice rec;
        if (fread(&amp;rec, sizeof(LabDevice), 1, f) != 1) {
            printf("UPDATE [%d]: READ_ERROR&#92;n", idx);
            continue;
        }

        if (rec.qty + deltaQty &lt; 0) {
            printf("UPDATE [%d]: INSUFFICIENT_QTY&#92;n", idx);
            continue;
        }

        rec.qty += deltaQty;
        if (newDeposit &gt;= 0.0f) {
            rec.deposit = newDeposit;
        }

        /* Lui lai dung 1 ban ghi bang SEEK_CUR truoc khi ghi de (bat buoc trong "r+b") */
        if (fseek(f, -(long)sizeof(LabDevice), SEEK_CUR) != 0) {
            printf("UPDATE [%d]: SEEK_ERROR&#92;n", idx);
            continue;
        }
        if (fwrite(&amp;rec, sizeof(LabDevice), 1, f) != 1) {
            printf("UPDATE [%d]: WRITE_ERROR&#92;n", idx);
            continue;
        }
        fflush(f);

        printf("UPDATE [%d]: OK (ID=%d QTY=%d DEPOSIT=%.2f)&#92;n",
               idx, rec.id, rec.qty, rec.deposit);
    }

    rewind(f);
    printf("=== FINAL INVENTORY ===&#92;n");
    LabDevice rec;
    while (fread(&amp;rec, sizeof(LabDevice), 1, f) == 1) {
        printf("ID=%-4d CODE=%-10s DEPOSIT=%7.2f QTY=%d&#92;n",
               rec.id, rec.code, rec.deposit, rec.qty);
    }

    fseek(f, 0, SEEK_END);
    long finalBytes = ftell(f);
    printf("FILE_BYTES: %ld&#92;n", finalBytes);

    fclose(f);
}

int main(void) {
    char binPath[128];
    int n = 0;
    int q = 0;

    if (scanf("%127s", binPath) != 1) return 0;
    if (scanf("%d", &amp;n) != 1) return 0;
    if (!seedBinaryFile(binPath, n)) return 0;

    if (scanf("%d", &amp;q) != 1) return 0;
    processUpdates(binPath, q);

    return 0;
}</code></pre>
<p><strong>Vì sao:</strong> Chế độ <code>"r+b"</code> cho phép đọc và ghi đè tệp nhị phân có sẵn mà không cắt về 0; <code>SEEK_END</code> + <code>ftell</code> tự tính số bản ghi; lùi lại <code>-(long)sizeof(LabDevice)</code> bằng <code>SEEK_CUR</code> vừa đặt con trỏ về đúng đầu bản ghi <code>idx</code> vừa tuân thủ quy tắc chuẩn C phải định vị giữa đọc và ghi trên luồng <code>"+"</code>.</p>

<h4>6. <code>q6.c</code></h4>
<pre><code class="language-c">/* Lab 10 - Loi giai Task 6: Da sua du 6 loi tep tin (Dot 1 + Dot 2)
 * Bien dich: gcc -std=c11 -Wall -Wextra -o q6 q6.c
 */
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

static void stripNewline(char *s) {
    size_t len = strlen(s);
    while (len &gt; 0 &amp;&amp; (s[len - 1] == '&#92;n' || s[len - 1] == '&#92;r')) {
        s[--len] = '&#92;0';
    }
}

/* Ham tao tep log co san truoc khi test — KHONG SUA HAM NAY */
static int seedLogFile(const char *logPath, const char *seedLine) {
    FILE *f = fopen(logPath, "w");
    if (f == NULL) {
        printf("ERROR: CANNOT CREATE %s&#92;n", logPath);
        return 0;
    }
    fprintf(f, "%s&#92;n", seedLine);
    fclose(f);
    return 1;
}

/* Ham in toan bo tep log ra stdout — KHONG SUA HAM NAY */
static void printLogFile(const char *logPath) {
    FILE *f = fopen(logPath, "r");
    if (f == NULL) {
        printf("ERROR: CANNOT OPEN %s&#92;n", logPath);
        return;
    }
    char line[256];
    int lineNo = 0;
    printf("=== AUDIT LOG ===&#92;n");
    while (fgets(line, sizeof(line), f) != NULL) {
        stripNewline(line);
        lineNo++;
        printf("%d: %s&#92;n", lineNo, line);
    }
    fclose(f);
}

static void appendAuditBatch(const char *tag, const char *srcPath, const char *logPath) {
    /* Da sua Loi 1: kieu FILE viet HOA */
    FILE *in = NULL;

    /* Da sua Loi 2: che do mo tep la chuoi "r" (nhay kep) */
    in = fopen(srcPath, "r");

    /* Da sua Loi 4: luon kiem tra NULL ngay sau fopen */
    if (in == NULL) {
        printf("ERROR: CANNOT OPEN %s&#92;n", srcPath);
        return;
    }

    char code[16];
    int qty = 0;
    int items = 0;
    int totalQty = 0;

    /* Da sua Loi 5: lay gia tri tra ve cua fscanf lam dieu kien lap (khong dung !feof) */
    while (fscanf(in, "%15s %d", code, &amp;qty) == 2) {
        items++;
        totalQty += qty;
    }
    fclose(in);

    /* Da sua Loi 6a: mo bang "a" de ghi noi vao cuoi, giu nguyen log cu */
    FILE *out = fopen(logPath, "a");
    if (out == NULL) {
        printf("ERROR: CANNOT OPEN %s&#92;n", logPath);
        return;
    }

    /* Da sua Loi 3: fputc(int c, FILE *f) — ky tu truoc, con tro tep sau */
    fputc('#', out);

    char summary[128];
    snprintf(summary, sizeof(summary), "%s ITEMS=%d TOTAL=%d", tag, items, totalQty);

    /* Da sua Loi 6b: fputs khong tu them '&#92;n', phai ghi ro '&#92;n' */
    fputs(summary, out);
    fputc('&#92;n', out);

    fclose(out);
}

int main(void) {
    char logPath[128];
    char seedLine[128];
    int batchCount = 0;

    if (fgets(logPath, sizeof(logPath), stdin) == NULL) return 0;
    if (fgets(seedLine, sizeof(seedLine), stdin) == NULL) return 0;
    stripNewline(logPath);
    stripNewline(seedLine);

    if (!seedLogFile(logPath, seedLine)) return 0;

    if (scanf("%d", &amp;batchCount) != 1) return 0;
    for (int i = 0; i &lt; batchCount; i++) {
        char tag[32];
        char srcPath[128];
        if (scanf("%31s %127s", tag, srcPath) != 2) break;
        appendAuditBatch(tag, srcPath, logPath);
    }

    printLogFile(logPath);
    return 0;
}</code></pre>
<p><strong>Vì sao:</strong> Sửa <code>FILE</code>, <code>"r"</code> và <code>fputc('#', out)</code> giải quyết Đợt 1; thêm chốt <code>if (in == NULL)</code>, đổi <code>!feof(in)</code> sang <code>fscanf(...) == 2</code>, đổi <code>"w"</code> sang <code>"a"</code> và thêm <code>fputc('&#92;n', out)</code> sau <code>fputs</code> dập sạch cả 3 lỗi chạy âm thầm Đợt 2.</p>

<h4>Output kiểm thử toàn bộ bằng máy chấm (<code>bash cham.sh</code>)</h4>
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

<h4>Output kiểm thử với bộ phát hiện lỗi bộ nhớ (<code>SANITIZE=1 bash cham.sh</code>)</h4>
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
<p>Đã qua sạch 18/18 test và muốn nâng tay nghề lên mức kỹ sư hệ thống? Thử 3 bài mở rộng khó hơn thật dưới đây:</p>
<ol>
<li><strong>Ghi nguyên tử chống hỏng tệp khi mất điện (nâng cấp NV 2 &amp; 3):</strong> Chuyện gì xảy ra nếu máy sập giữa chừng lúc đang ghi đè <code>work/q3_1.dat</code> bằng <code>"w"</code>? Tệp cũ đã bị xoá còn tệp mới chỉ ghi được nửa chừng! Hãy ghi toàn bộ báo cáo sang tệp tạm <code>outPath.tmp</code>, kiểm tra mọi lệnh <code>fprintf</code> (trả về <code>&gt;= 0</code>) và <code>fclose(out) == 0</code> đều thành công, rồi mới tráo sang đích bằng <code>rename(tmpPath, outPath)</code> (trên Windows gọi <code>remove(outPath)</code> trước <code>rename</code> vì <code>rename</code> chuẩn C trên Windows không ghi đè tệp có sẵn). <strong>Cách giả lập lỗi ghi giữa chừng:</strong> chạy bình thường 1 lần trước để tạo tệp <code>work/q3_1.dat</code> hợp lệ, sau đó tạm chèn <code>return 1;</code> (hoặc <code>exit(1);</code> kèm <code>&lt;stdlib.h&gt;</code>) ngay sau khi ghi dòng đầu vào <code>outPath.tmp</code> và <em>trước</em> lệnh <code>rename</code>, biên dịch rồi chạy lại. <strong>Đạt khi:</strong> Ở lần chạy giả lập sập, tệp <code>work/q3_1.dat</code> cũ vẫn còn nguyên vẹn từng byte (chỉ có <code>work/q3_1.dat.tmp</code> chứa dữ liệu dở dang); sau khi bỏ dòng dừng giả lập và chạy thành công, <code>work/q3_1.dat</code> cập nhật đủ báo cáo mới và không còn tệp <code>.tmp</code> sót lại.</li>
<li><strong>Xoá mềm &amp; nén tệp nhị phân (nâng cấp NV 5):</strong> Thêm trường <code>int active;</code> (1 = đang dùng, 0 = đã xoá) vào <code>LabDevice</code> (tổng 28 byte, vẫn 0 byte đệm!). Viết lệnh <code>DELETE idx</code> mở <code>"r+b"</code> chỉ sửa <code>rec.active = 0</code> tại chỗ bằng <code>fseek</code>, và lệnh <code>COMPACT</code> chép các bản ghi còn hoạt động sang tệp mới rồi thay tệp cũ. <strong>Đạt khi:</strong> Xoá bản ghi 1 trong 3 bản ghi vẫn giữ <code>FILE_BYTES == 84</code> cho tới khi chạy <code>COMPACT</code> thì tụt gọn xuống <code>56</code> byte với bản ghi 0 và 2 nguyên vẹn.</li>
<li><strong>Tìm Top-3 phí cao nhất trên tệp lớn bằng RAM hằng số (nâng cấp NV 3):</strong> Tạo tệp phí 50.000 dòng và tìm 3 bản ghi phí cao nhất chỉ dùng đúng mảng cố định 3 phần tử (<code>O(1)</code> RAM, quét tuần tự đúng 1 lượt — không nạp cả 50.000 dòng vào RAM!). <strong>Đạt khi:</strong> Chương trình chạy sạch dưới <code>SANITIZE=1</code> không dùng cấp phát Heap và cho đúng Top-3 giống khi sắp xếp toàn bộ.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Thao tác tệp tin trong C là nền móng trần trụi bên dưới hầu như mọi hệ thống bạn gặp khi đi làm Node.js / Spring Boot và vận hành <strong>cuongthai.com</strong>: <code>fs.createReadStream</code>/<code>fs.appendFile</code> của Node.js bọc đúng bộ mô tả tệp (file descriptor) và luật nối đuôi của hệ điều hành; log truy cập nginx và container dựa vào ghi nối theo dòng (xem <a href="/courses/log-tu-a-den-z">Đọc &amp; làm chủ Log từ A đến Z</a>); PostgreSQL lưu từng bảng thành các trang nhị phân kích thước cố định và nhảy tới bản ghi bằng độ dời byte hệt Nhiệm vụ 5 <code>fseek</code> (xem <a href="/courses/postgresql">PostgreSQL</a>); bộ đệm trang (page cache) của hệ điều hành giải thích vì sao quên <code>fclose</code>/<code>fflush</code> mất dữ liệu khi máy sập (xem <a href="/courses/operating-systems-for-developers">Hệ điều hành cho lập trình viên</a>); cảm biến ESP32 của đồ án IoT LabFlow ghi nhật ký xuống bộ nhớ flash/thẻ SD bằng C (xem <a href="/courses/nhung-iot-chuyen-sau">Điện tử, Nhúng &amp; IoT chuyên sâu</a>); và kiểm tra đường dẫn tệp chặn lỗ hổng vượt thư mục Path Traversal (xem <a href="/courses/web-security">Bảo mật Web</a>).</p>
<p><strong>3 câu phỏng vấn fresher C / hệ thống hay gặp:</strong></p>
<ul>
<li><strong>Câu 1: Vì sao <code>fgetc(FILE *)</code> trả về <code>int</code> thay vì <code>char</code>, và vì sao <code>while (!feof(f))</code> là lỗi kinh điển?</strong><br><strong>Trả lời mẫu:</strong> <code>fgetc</code> cần phân biệt đủ 256 giá trị byte hợp lệ (<code>0..255</code>) với hằng <code>EOF</code> (<code>-1</code>) — tổng cộng 257 trạng thái, không thể chứa trong kiểu <code>char</code> 8 bit (nhét vào <code>char</code> sẽ dừng sớm ở byte <code>0xFF</code> hoặc lặp vô tận nếu <code>char</code> không dấu). Còn <code>feof(f)</code> chỉ bật lên <em>sau khi</em> một lệnh đọc đã chạm hết tệp và thất bại, nên kiểm <code>!feof(f)</code> trước khi đọc sẽ chạy thừa một vòng trên biến cũ (lặp bản ghi cuối) và có thể treo vô hạn nếu dữ liệu sai định dạng. Luôn kiểm trực tiếp giá trị trả về của hàm đọc.</li>
<li><strong>Câu 2: Vì sao bắt buộc gọi <code>fclose(f)</code> ngay cả khi <code>fprintf</code> hay <code>fwrite</code> đã chạy xong?</strong><br><strong>Trả lời mẫu:</strong> Luồng chuẩn C gom dữ liệu ghi vào bộ đệm trên RAM để giảm số lần gọi hệ điều hành (system call). Trước khi <code>fclose(f)</code> (hoặc <code>fflush(f)</code>) chạy, dữ liệu có thể chưa hề chạm tới ổ đĩa — chương trình sập giữa chừng sẽ để lại tệp 0 byte hoặc bị cụt. Ngoài ra, mỗi tệp đang mở chiếm một khe tài nguyên hữu hạn của hệ điều hành; quên đóng trong vòng lặp sẽ khiến các lần <code>fopen</code> sau trả về <code>NULL</code>.</li>
<li><strong>Câu 3: Khi nào chọn tệp văn bản, khi nào chọn tệp nhị phân, và vì sao ghi <code>struct</code> C bằng <code>fwrite</code> không mang thẳng sang máy kiến trúc khác được?</strong><br><strong>Trả lời mẫu:</strong> Chọn tệp văn bản (CSV/JSON/log) khi con người cần mở đọc/sửa tay hoặc trao đổi dữ liệu giữa nhiều hệ điều hành và ngôn ngữ khác nhau. Chọn tệp nhị phân khi cần dung lượng gọn, giữ nguyên chính xác từng bit số thực và truy cập ngẫu nhiên <code>O(1)</code> bằng <code>fseek(f, k * sizeof(Rec), SEEK_SET)</code>. Tệp <code>struct</code> ghi bằng <code>fwrite</code> không khả chuyển vì các máy và trình biên dịch khác nhau về thứ tự byte (little-endian vs. big-endian), kích thước kiểu <code>int</code> và các byte đệm căn chỉnh (padding) bên trong <code>struct</code>.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">File Pointer (con trỏ tệp <code>FILE *</code>)</span><span class="v">Tay nắm mờ do <code>fopen</code> trả về, quản lý bộ mô tả tệp của hệ điều hành, bộ đệm RAM, vị trí con trỏ byte hiện tại và cờ EOF/lỗi.</span></div>
<div class="kv"><span class="k">End-of-File (dấu kết thúc tệp <code>EOF</code>)</span><span class="v">Hằng số nguyên <code>int</code> âm (thường là <code>-1</code>) mà <code>fgetc</code>/<code>fscanf</code> trả về khi hết luồng — không phải một byte nằm thật trong tệp trên Unix/macOS.</span></div>
<div class="kv"><span class="k">Access mode (chế độ mở tệp <code>"r"</code> / <code>"w"</code> / <code>"a"</code> / <code>"r+b"</code>)</span><span class="v">Chuỗi nháy kép truyền cho <code>fopen</code> quyết định quyền đọc/ghi, tạo mới, xoá trắng lúc mở (<code>w</code>), khoá nối đuôi (<code>a</code>) và chế độ nhị phân (<code>b</code>).</span></div>
<div class="kv"><span class="k">Text vs. Binary file (tệp văn bản vs. tệp nhị phân)</span><span class="v">Văn bản lưu ký tự ASCII đọc được bằng mắt (khả chuyển, phải chuyển đổi số ⇄ chữ); nhị phân chép nguyên byte RAM (gọn, chính xác, kích thước cố định).</span></div>
<div class="kv"><span class="k">Random access (truy cập ngẫu nhiên <code>fseek</code> / <code>ftell</code>)</span><span class="v">Nhảy trực tiếp con trỏ tệp tới vị trí byte bất kỳ tính từ <code>SEEK_SET</code> (đầu), <code>SEEK_CUR</code> (hiện tại) hoặc <code>SEEK_END</code> (cuối), và đọc lại vị trí bằng <code>ftell</code>.</span></div>
<div class="kv"><span class="k"><code>rewind(f)</code> (tua về đầu tệp)</span><span class="v">Đưa con trỏ tệp về byte 0 ĐỒNG THỜI xoá sạch cả cờ <code>feof</code> lẫn <code>ferror</code> (khác <code>fseek(f, 0, SEEK_SET)</code> vốn giữ nguyên <code>ferror</code>).</span></div>
<div class="kv"><span class="k">Stream buffering &amp; <code>fclose</code> (bộ đệm luồng &amp; đóng tệp)</span><span class="v"><code>&lt;stdio.h&gt;</code> gom dữ liệu ghi trong RAM; <code>fclose</code> xả toàn bộ byte xuống ổ đĩa và giải phóng tay nắm cho hệ điều hành.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Mọi chương trình tệp tin C đều tuân theo đúng một bộ xương: <code>fopen</code> → kiểm <code>== NULL</code> → vòng đọc/ghi kiểm trực tiếp giá trị trả về của hàm đọc → <code>fclose</code>.</li>
<li>Luôn dùng đúng cặp hàm và không trộn văn bản với nhị phân: <code>fgetc</code> (vào <code>int c</code>) / <code>fputc(c, f)</code>, <code>fgets</code> (giữ <code>'&#92;n'</code>, phải cắt) / <code>fputs</code> (KHÔNG tự thêm <code>'&#92;n'</code>, phải gọi <code>fputc('&#92;n', f)</code>), <code>fscanf(...) == k</code> / <code>fprintf</code>, và <code>fread</code>/<code>fwrite</code> (kèm <code>"rb"</code>/<code>"wb"</code>/<code>"r+b"</code> và <code>sizeof</code>).</li>
<li>Nhớ nằm lòng 3 bẫy chế độ mở: <code>"w"</code> xoá trắng tệp cũ ngay lúc <code>fopen</code>; <code>"r"</code> trả <code>NULL</code> nếu thiếu tệp; <code>"a"</code> ép mọi lệnh ghi xuống cuối tệp kể cả sau <code>fseek</code>.</li>
<li>Kết hợp <code>struct</code> nhị phân kích thước cố định với <code>"r+b"</code>, <code>fseek</code> (<code>SEEK_END</code>, <code>SEEK_SET</code>, <code>SEEK_CUR</code> âm), <code>ftell</code> và <code>rewind</code> để cập nhật tại chỗ tốc độ <code>O(1)</code> — luôn định vị hoặc xả bộ đệm khi đổi chiều đọc ⇄ ghi.</li>
<li>Bước tiếp theo: làm thêm <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-workshop5">Workshop 5</a> trên <a href="/code-lab/c?ref=%2Fcourses%2Fprogramming-fundamentals%2Flearn&amp;reflabel=PRF192%20%E2%80%94%20C%C6%A1%20s%E1%BB%9F%20l%E1%BA%ADp%20tr%C3%ACnh">Code Lab C</a>, làm <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-progress-test-2">Progress Test 2</a>, xem <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-n4-1-du-an-c">N4.1 — Nhiều file &amp; Makefile</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-on-tap-cuoi-ky">Ôn tập cuối kỳ</a>, rồi chinh phục <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-du-an-cuoi-khoa">Dự án cuối khoá PRF192 (Đề PE mô phỏng + LabFlow Console)</a>!</li>
</ul>

<a class="link-card" href="https://en.cppreference.com/w/c" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">cppreference — Tài liệu chuẩn thư viện C</span><span class="lc-sub">Tra cứu nguyên mẫu chính thức trong &lt;stdio.h&gt;: các chế độ fopen, fread/fwrite, fseek/ftell/rewind, feof/ferror và quy tắc fclose.</span></span>
</a>
<a class="link-card" href="https://en.cppreference.com/w/c/io/fprintf" target="_blank" rel="noopener">
  <span class="lc-ico">🖨️</span>
  <span class="lc-body"><span class="lc-title">cppreference — Định dạng xuất fprintf / printf</span><span class="lc-sub">Hướng dẫn căn độ rộng cột bảng (%-6s, %9.2f), giá trị trả về và ghi báo cáo văn bản định dạng vào luồng FILE*.</span></span>
</a>
<a class="link-card" href="https://en.cppreference.com/w/c/io/fscanf" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">cppreference — Quy tắc đọc fscanf / scanf</span><span class="lc-sub">Ý nghĩa giá trị trả về (số mục đọc được vs. EOF), giới hạn độ rộng (%15s) và vì sao kiểm fscanf(...) == k tốt hơn while (!feof(f)).</span></span>
</a>
<a class="link-card" href="https://clang.llvm.org/docs/AddressSanitizer.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Clang AddressSanitizer</span><span class="lc-sub">Cách cờ -fsanitize=address,undefined bắt ngay lỗi tràn bộ đệm, ghi đè vùng nhớ và hành vi không xác định khi kiểm thử I/O tệp.</span></span>
</a>
</div>
`,
};
