/**
 * PRF192 — 🎓 Final project — Simulated 85-min PE (Q1–Q4) & LabFlow Inventory Console / 🎓 Dự án cuối khoá — Đề PE mô phỏng 85 phút (Q1–Q4) & LabFlow Console
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-prf192/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (soat/prf192-du-an-cuoi-khoa.v*.md). Ghép bằng ghep-lab-academy.mjs 2026-12-06T22:49.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-prf192/chay/prf192-du-an-cuoi-khoa/. SINH LẠI bằng ghep.mjs của làn — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🎓 Final project — Simulated 85-min PE (Q1–Q4) & LabFlow Inventory Console|||🎓 Dự án cuối khoá — Đề PE mô phỏng 85 phút (Q1–Q4) & LabFlow Console",
  slug: "prf192-du-an-cuoi-khoa",
  type: 'EXERCISE',
  description: "Đề dự án cuối khoá toàn diện môn PRF192 gồm hai phần: đề PE mô phỏng 85 phút chấm máy tự động (4 câu Q1–Q4 phủ CLO2–CLO8 kèm test hiện và test ẩn) và bài tập lớn LabFlow Console tách nhiều tệp .c/.h + Makefile (mảng struct cấp phát động, chuẩn hoá chuỗi, CRUD, tìm kiếm, sắp xếp, cứu 3 lỗi tệp tin Chương 10), kèm bộ khởi đầu trọn vẹn, kiểm thử nghiệm thu, rubric 10 điểm, lời giải tham khảo chạy thật và 10 câu hỏi bảo vệ.",
  content: `
<div class="ml-en">
<span class="eyebrow">Final Capstone · PRF192 Comprehensive · 85-Min Simulated PE + LabFlow Console</span>
<h2>Simulated 85-minute Practical Exam and multi-file LabFlow Inventory Console in ISO C11</h2>
<p class="lead">You have completed all 10 chapters and 10 hands-on labs of Programming Fundamentals in C (PRF192). This capstone combines the two real milestones standing between you and the next semesters: a <strong>machine-graded 85-minute simulated Practical Exam</strong> (Q1–Q4, CLO2–CLO8) and a <strong>multi-file C console application for LabFlow</strong> featuring a heap-allocated struct array, string normalization, persistent text storage, a Makefile, and a real file-I/O incident to diagnose and rescue.</p>

<h3>🎬 Scenario</h3>
<p>According to <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-dieu-kien-qua-mon">Passing Conditions &amp; Grading Structure</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-final-exam-pe">PE — Practical Exam (85 minutes, 30%, CLO2–CLO8)</a>, the Practical Exam carries <strong>30% of the final course grade</strong> (in-course assessment, output-graded by machine, where a score of 0 fails the course regardless of other grades). Beyond the exam, the course Assignment (15%, CLO2–CLO9) and follow-up courses such as <a href="/courses/data-structures-and-algorithms">CSD201 (Data Structures &amp; Algorithms)</a>, <a href="/courses/nhung-iot-chuyen-sau">Embedded Systems &amp; IoT</a>, and <a href="/courses/operating-systems-for-developers">Operating Systems</a> require structuring multi-file <code>.c</code>/<code>.h</code> projects, managing Heap memory cleanly, and persisting state safely to disk.</p>

<div class="callout warn"><p><strong>Honest note on exam format:</strong> Part A is a <strong>simulated PE</strong> designed strictly around the published CLO2–CLO8 outcomes and output-grading principles in <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-final-exam-pe">PE — Practical Exam</a>. It is <strong>not</strong> a leaked official exam and makes no claims about university exam software. Every problem extends the <strong>LabFlow</strong> campus lab equipment management storyline used across <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-1">Lab 1</a> through <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-10">Lab 10</a>, with fresh specifications that do not duplicate <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-workshop1">Workshop 1</a>–<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-workshop5">Workshop 5</a>.</p></div>

<p>To keep the four hardest capstone concepts concrete, anchor each one to an <strong>everyday analogy</strong>:</p>
<ul>
  <li><strong>Heap dynamic array <code>DeviceList</code> (<code>malloc</code>/<code>realloc</code>/<code>free</code>):</strong> like renting expanding locker banks in a warehouse. You open with 4 lockers; when the 5th device arrives, <code>realloc</code> rents an 8-locker bank through a temporary receipt (<code>tmp</code>), moves items over, and releases the old bank; at shutdown you call <code>free</code> so no lockers stay silently billed (memory leak).</li>
  <li><strong>Text file <code>FILE *</code> on disk:</strong> like a physical inventory ledger on a shelf. RAM is a meeting-room whiteboard — turn off the power (exit the process) and it wipes clean; the disk ledger ensures tomorrow's run still remembers every loaned kit.</li>
  <li><strong>Splitting <code>.h</code> headers and <code>.c</code> sources:</strong> a <code>.h</code> file is the restaurant <em>menu</em> (listing struct layouts and function prototypes), while the <code>.c</code> file is the <em>kitchen</em> implementing them. That lets <code>main.c</code> call inventory operations without stuffing 500 lines into one file.</li>
  <li><strong><code>Makefile</code>:</strong> an automated build recipe — typing <code>make</code> recompiles only modified modules and links them into the <code>labflow</code> executable.</li>
</ul>

<div class="note-ct"><p><strong>Connection to real cuongthai.com incidents:</strong> On <strong>18/08/2026</strong>, a backend Docker build for cuongthai.com reported a <em>green build</em> while accidentally using an Alpine/musl base image for a glibc Prisma engine, causing ~7 minutes of 502 API downtime — proving that <strong>"compiles cleanly does not mean it works"</strong>. In <strong>Milestone 6</strong> of this capstone, you face that exact scenario: teammate Minh's <code>labflow/storage.c</code> compiles with 0 errors and 0 warnings, yet fails acceptance tests with wrong skipped counts and a segmentation fault (<code>SIGSEGV</code>). Likewise, the <strong>10/10/2026</strong> incident (tests touching production storage) motivates why <code>cham.sh</code> always copies <code>data/seed.dat</code> into a temporary <code>work/</code> directory before every test run instead of mutating seed fixtures.</p></div>

<h3>📋 Requirements</h3>
<p>The project consists of two mandatory parts. Every requirement cites its source chapters so you know exactly where to review.</p>

<h4>Part A — Simulated 85-Minute PE (<code>pe/q1.c</code> – <code>pe/q4.c</code>, CLO2–CLO8)</h4>
<p>Each question is a standalone C program reading from standard input (<code>stdin</code>) and printing exact whitespace and newlines to standard output (<code>stdout</code>). Note that when you type manually in a terminal, your typed input is echoed alongside output; when the grader redirects <code>&lt; file.in</code>, only your program's <code>printf</code> output is captured and compared via <code>diff</code>.</p>

<p><strong>Question Q1 — LabFlow Room Fee Estimator (Ch. 2, 3, 4 · 2.0 PE pts · CLO2, CLO3):</strong> review <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-2">Lab 2</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-3">Lab 3</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-4">Lab 4</a>.</p>
<ul>
  <li><strong>Input:</strong> one line containing <code>roomType</code> (char), <code>minutes</code> (int), and <code>members</code> (int).</li>
  <li><strong>Validation rules:</strong> <code>roomType</code> must be <code>'A'/'a'</code> (hourly rate <code>40.0</code> thousand VND/h), <code>'B'/'b'</code> (<code>65.0</code>), or <code>'C'/'c'</code> (<code>120.0</code>); additionally <code>1 &lt;= minutes &lt;= 600</code> and <code>1 &lt;= members &lt;= 50</code>. If fewer than 3 values are read or any check fails, print exactly <code>INVALID</code> and exit with code <code>0</code>.</li>
  <li><strong>Formula (mandatory evaluation order in <code>double</code>):</strong> compute <code>hours = (double)minutes / 60.0</code> <em>first</em>, then <code>rawFee = hourlyRate * hours</code>; if <code>minutes &gt;= 180</code> apply a 10% discount (<code>finalFee = rawFee * 0.90</code>), else keep <code>rawFee</code>; finally <code>perMember = finalFee / (double)members</code>. Follow this exact order because the grader compares output character-by-character and floating-point expressions like <code>hourlyRate * minutes / 60.0</code> vs. <code>hourlyRate * hours</code> can differ by 1 ULP near a threshold (note also that none of the 5 test cases in <code>pe/tests/q1-*</code> sit on the <code>80.0</code> or <code>200.0</code> boundary). Tier classification: <code>finalFee &gt;= 200.0</code> → <code>HIGH</code>; <code>finalFee &gt;= 80.0</code> → <code>MEDIUM</code>; otherwise → <code>LOW</code>.</li>
  <li><strong>Exact output:</strong> 4 lines for <code>HOURS</code>, <code>TOTAL</code>, <code>PER_MEMBER</code> (each <code>%.2f</code>) and <code>TIER</code>.</li>
</ul>
<p><strong>Real Q1 sample (<code>pe/tests/q1-1.in</code>) — Input:</strong></p>
<pre><code class="language-text">B 150 5</code></pre>
<p><strong>Expected Q1 output:</strong></p>
<div class="out">HOURS: 2.50
TOTAL: 162.50
PER_MEMBER: 32.50
TIER: MEDIUM</div>

<p><strong>Question Q2 — Sentinel-0 IoT Sensor Telemetry Analyzer (Ch. 4, 5, 7 · 2.5 PE pts · CLO3, CLO4, CLO6):</strong> review <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-5">Lab 5</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-7">Lab 7</a>.</p>
<ul>
  <li><strong>Input:</strong> whitespace-separated integers terminated by sentinel <code>0</code> (the sentinel <code>0</code> is not processed) or <code>EOF</code>.</li>
  <li><strong>Modular decomposition (zero global variables):</strong> declare prototypes above <code>main</code> and implement 3 functionally cohesive functions: <code>int isValidReading(int x)</code> (valid when <code>-500 &lt;= x &lt;= 500</code> and <code>x != 0</code>), <code>int isPrime(int x)</code> (prime <code>&gt;= 2</code>; negatives and <code>1</code> return <code>0</code>), and <code>int sumDigits(int x)</code> (sum of decimal digits of <code>abs(x)</code> using <code>&lt;stdlib.h&gt;</code>).</li>
  <li><strong>Processing:</strong> out-of-range values increment <code>REJECTED</code>. Across valid readings compute <code>VALID</code>, <code>MIN</code>, <code>MAX</code> (must initialize from the first valid reading — test suite includes an all-negative case!), average <code>AVG</code> (<code>%.2f</code>), count of primes <code>PRIME_COUNT</code>, and the reading with the largest <code>sumDigits(x)</code> printed as <code>MAX_DSUM_VAL</code> (tie-break: keep the <em>first</em> reading encountered).</li>
  <li><strong>Edge case:</strong> if <code>VALID == 0</code>, print 3 lines: <code>VALID: 0</code>, <code>REJECTED: &lt;r&gt;</code>, <code>NO_VALID_DATA</code>.</li>
</ul>
<p><strong>Real Q2 sample (<code>pe/tests/q2-1.in</code>) — Input:</strong></p>
<pre><code class="language-text">17 29 -14 999 4 19 0</code></pre>
<p><strong>Expected Q2 output:</strong></p>
<div class="out">VALID: 5
REJECTED: 1
MIN: -14
MAX: 29
AVG: 11.00
PRIME_COUNT: 3
MAX_DSUM_VAL: 29 (11)</div>

<p><strong>Question Q3 — Dynamic Asset Tag Sort, Deduplication &amp; Binary Search (Ch. 6, 8 · 2.5 PE pts · CLO5, CLO7):</strong> review <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-6">Lab 6</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-8">Lab 8</a>.</p>
<ul>
  <li><strong>Input:</strong> line 1 is integer <code>n</code>; if <code>n &lt;= 0</code> print <code>EMPTY</code> and exit <code>0</code>. Line 2 contains <code>n</code> integer asset tags (may include negatives and duplicates). Line 3 is the integer <code>target</code> to search.</li>
  <li><strong>Memory &amp; function constraints:</strong> allocate the array on the Heap via <code>malloc</code> (check <code>NULL</code>, call <code>free</code> and set <code>= NULL</code> before exiting). Implement 4 pointer-based helpers: <code>swapInt(int *a, int *b)</code>, <code>selectionSortAsc(int *arr, int n)</code>, <code>deduplicateSorted(int *arr, int n)</code> (compresses the sorted array in place and returns unique count <code>u</code>), and <code>binarySearch(const int *arr, int n, int target)</code> (returns 0-based index or <code>-1</code>).</li>
  <li><strong>Exact output:</strong> <code>UNIQUE_COUNT</code>, <code>SORTED</code> (unique values ascending, single space separated, <strong>no trailing space</strong>), <code>TARGET_INDEX</code>, and <code>MEDIAN</code> (median of the unique sorted array formatted as <code>%.2f</code>: middle element if <code>u</code> is odd, average of the two middle elements if <code>u</code> is even).</li>
</ul>
<p><strong>Real Q3 sample (<code>pe/tests/q3-1.in</code>) — Input:</strong></p>
<pre><code class="language-text">7
305 102 450 102 208 305 150
208</code></pre>
<p><strong>Expected Q3 output:</strong></p>
<div class="out">UNIQUE_COUNT: 5
SORTED: 102 150 208 305 450
TARGET_INDEX: 2
MEDIAN: 208.00</div>

<p><strong>Question Q4 — Device Label Normalizer &amp; Case-Insensitive Keyword Matcher (Ch. 7, 9 · 3.0 PE pts · CLO6, CLO8):</strong> review <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-7">Lab 7</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-9">Lab 9</a>.</p>
<ul>
  <li><strong>Input:</strong> line 1 is a raw device label (up to 120 chars, possibly containing extra spaces, tabs <code>&#92;t</code>, and mixed case); line 2 is a search keyword (up to 40 chars). Read both with <code>fgets</code> and strip both <code>&#92;r</code> and <code>&#92;n</code> so Windows and macOS/Linux behave identically.</li>
  <li><strong>Normalization rules:</strong> trim leading/trailing whitespace on <code>key</code>. For <code>raw</code>, <code>normalizeTitle</code> trims leading/trailing whitespace (<code>isspace((unsigned char)ch)</code>), collapses internal runs of whitespace into a single space, applies <code>Title Case</code> per word (first character <code>toupper</code>, remaining characters <code>tolower</code>), and always null-terminates with <code>'&#92;0'</code>.</li>
  <li><strong>Search &amp; output:</strong> if the normalized string is empty, print <code>NORMALIZED: &lt;EMPTY&gt;</code>, <code>WORDS: 0</code>, <code>LEN: 0</code>, <code>MATCH_POS: -1</code>. Otherwise print the normalized string, word count, <code>strlen</code> length, and 0-based index of the first case-insensitive match of <code>key</code> inside the normalized string (or <code>-1</code> if not found or keyword is empty).</li>
</ul>
<p><strong>Real Q4 sample (<code>pe/tests/q4-1.in</code>) — Input:</strong></p>
<pre><code class="language-text">   esp32   s3   DEV-kit   
dev-kit</code></pre>
<p><strong>Expected Q4 output:</strong></p>
<div class="out">NORMALIZED: Esp32 S3 Dev-kit
WORDS: 3
LEN: 16
MATCH_POS: 9</div>

<h4>Part B — Extended 1–2 Week Project: LabFlow Inventory Console (<code>labflow/</code>, Ch. 5–10 + Advanced N1–N4)</h4>
<p>Build a console inventory application for campus lab technicians, uniting <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-8">Lab 8</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-9">Lab 9</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-10">Lab 10</a>, and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-n4-1-du-an-c">N4.1 — Multi-file projects, header guards &amp; Makefile</a>.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · CLI Driver (<code>main.c</code>)</span><span class="lz-v">Accepts an optional data file path via <code>argv[1]</code> (defaults to <code>data/seed.dat</code>), reads commands line-by-line safely using <code>fgets</code> + <code>sscanf</code>, dispatches menu options <code>0..7</code>, and calls <code>listFree</code> on exit (Ch. 4, 5, 7).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Domain &amp; Heap Array (<code>device.h</code>, <code>device.c</code>)</span><span class="lz-v"><code>Device</code> struct and dynamic <code>DeviceList</code> doubling capacity (<code>0 → 4 → 8 → …</code>) via <code>realloc</code> through a temporary pointer <code>tmp</code>; pipe-safe code/name normalization; add, borrow/return, guarded delete, case-insensitive search, and dual-mode selection sort (Ch. 6, 8, 9).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Disk Persistence (<code>storage.h</code>, <code>storage.c</code>)</span><span class="lz-v">Reads and writes pipe-delimited records <code>code|name|qtyTotal|qtyAvailable|unitFee</code>; starts cleanly on missing file, skips malformed/duplicate/invalid rows, and checks <code>fopen</code>, <code>fprintf</code>, and <code>fclose</code> errors (Ch. 10).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Build &amp; Verification (<code>Makefile</code>, <code>cham.sh</code>)</span><span class="lz-v">Header guards (<code>#ifndef</code>), separate <code>.o</code> compilation under <code>-std=c11 -Wall -Wextra</code>, 5 automated acceptance scenarios, and optional <code>SANITIZE=1</code> memory verification (Advanced N1, N2, N4).</span></div>
</div>

<ul>
  <li><strong>FR1 — Startup &amp; file loading (Ch. 10):</strong> if the file exists, load all valid rows and print <code>Loaded &lt;n&gt; device(s) from &lt;path&gt; (skipped &lt;s&gt;).</code>; if missing, <strong>never crash</strong> — print <code>Starting with empty inventory (&lt;path&gt; not found).</code>. Skip rows with missing columns, <code>qtyAvailable &gt; qtyTotal</code>, or duplicate codes.</li>
  <li><strong>FR2 — Formatted inventory table (option <code>1</code> · Ch. 7, 8):</strong> print aligned columns <code>%-10s | %-28s | %4d/%4d | %7.2f</code> followed by <code>TOTAL_DEVICES</code>, <code>TOTAL_UNITS</code>, <code>AVAILABLE_UNITS</code> (or <code>Inventory is empty.</code> when empty).</li>
  <li><strong>FR3 — Add device (option <code>2</code> · Ch. 6, 8, 9):</strong> uppercase code while stripping whitespace and <code>'|'</code>; normalize name to <code>Title Case</code> (converting <code>'|'</code> to spaces to protect file format); reject invalid data (<code>-1</code>), duplicates (<code>-2</code>), or out-of-memory (<code>-3</code>), returning <code>0</code> on success; grow Heap storage dynamically via <code>listReserve</code> (which returns <code>1</code> when capacity is sufficient/grown and <code>0</code> if <code>realloc</code> fails).</li>
  <li><strong>FR4 — Borrow / Return (option <code>3</code> · Ch. 4, 8):</strong> format <code>&lt;B|R&gt; &lt;code&gt; &lt;amount&gt;</code>. Borrow (<code>B</code>) rejects amounts above <code>qtyAvailable</code>; Return (<code>R</code>) rejects totals exceeding <code>qtyTotal</code>. Both <code>listBorrow</code> and <code>listReturn</code> return the matched element index <code>idx &gt;= 0</code> on success (so <code>main.c</code> can print the updated item) and negative codes (<code>-1</code>/<code>-2</code>/<code>-3</code>) on error.</li>
  <li><strong>FR5 — Guarded delete (option <code>4</code> · Ch. 8):</strong> refuse deletion when units are currently out on loan (<code>qtyAvailable &lt; qtyTotal</code> → return <code>-2</code>, printing <code>has active loans</code>); otherwise shift remaining elements left, decrement <code>count</code>, and return <code>0</code> (or <code>-1</code> if not found).</li>
  <li><strong>FR6 — Search &amp; dual-mode sort (options <code>5</code>, <code>6</code> · Ch. 8, 9):</strong> case-insensitive substring match against both <code>code</code> and <code>name</code>; selection sort mode <code>1</code> (name ascending A–Z case-insensitive, tie-break by <code>code</code> asc) and mode <code>2</code> (unit fee descending, tie-break by <code>code</code> asc).</li>
  <li><strong>FR7 — Persistent save &amp; clean exit (options <code>7</code>, <code>0</code> · Ch. 6, 10):</strong> save all records to <code>dataPath</code> with <code>fprintf</code> and <code>fclose</code> error checks; on option <code>0</code> or <code>EOF</code>, free all Heap memory via <code>listFree</code> and print <code>Bye!</code>.</li>
  <li><strong>Non-functional requirements (NFR · Advanced N1–N4):</strong> zero global variables; compiles with 0 errors and 0 warnings under <code>-std=c11 -Wall -Wextra</code>; no removed or Windows-only constructs (<code>gets</code>, <code>fflush(stdin)</code>, <code>conio.h</code>, <code>system("pause")</code>, <code>%zu</code>, <code>%lld</code>); clean under AddressSanitizer + UBSan on macOS/Linux/WSL.</li>
</ul>

<h3>⏱ Exam format</h3>
<p>This capstone supports <strong>two complementary modes</strong>: first rehearse under strict 85-minute PE time pressure, then build and harden the complete multi-file console project over 1–2 weeks.</p>

<table>
  <thead>
    <tr><th>Mode</th><th>Duration</th><th>File scope</th><th>Rules &amp; minimum pass bar</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Mode 1 — Timed PE Simulation</strong></td><td><strong>85 minutes</strong> continuous (start a timer)</td><td><code>pe/q1.c</code> – <code>pe/q4.c</code> only</td><td>No hints, no reference solution, no AI code generation. Unified 85-minute pacing (matching the 4-step flow below): read specs (5 min) → code Q1 (12 min) + Q2 (18 min) + Q3 (22 min) + Q4 (18 min) = 70 min → run grader (5 min) → audit warnings &amp; memory (5 min). <strong>Pass bar:</strong> all 4 files compile cleanly and score at least <strong>5.0 / 10.0 PE points</strong> on <code>DIEM PE MO PHONG</code> from <code>bash cham.sh pe</code> (a standalone 10-point PE scale: Q1 2.0, Q2 2.5, Q3 2.5, Q4 3.0; in the full-capstone rubric below, PE accounts for 5.0 of the 10 total points).</td></tr>
    <tr><td><strong>Mode 2 — Extended LabFlow Capstone</strong></td><td><strong>1–2 weeks</strong> (6 milestones)</td><td>Both <code>pe/</code> and <code>labflow/</code> (<code>Makefile</code>, <code>.h</code>, <code>.c</code>)</td><td>Implement all <code>TODO</code> functions in <code>device.c</code>, diagnose and fix all 3 real file-I/O bugs in <code>storage.c</code>, pass <strong>22/22 tests</strong> via <code>bash cham.sh</code> (plus <code>SANITIZE=1</code> where supported), and defend your design across the 10 oral defence questions.</td></tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · 5 min</span><span class="lz-t">Read specs &amp; lock exact I/O</span><span class="lz-d">Underline exact labels, decimal places, trailing spaces, and edge cases (<code>INVALID</code>, <code>EMPTY</code>, all-negative input).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · 70 min</span><span class="lz-t">Solve Q1 → Q4 incrementally</span><span class="lz-d">Follow the pacing Q1 (12m) + Q2 (18m) + Q3 (22m) + Q4 (18m) = 70m. Finish and verify each question before advancing: a compiling 80% program beats an uncompilable one (0 points).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · 5 min</span><span class="lz-t">Grade visible &amp; hidden tests</span><span class="lz-d">Run <code>bash cham.sh pe</code> and read every <code>diff -u</code> line to eliminate subtle formatting or boundary mismatches.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · 5 min</span><span class="lz-t">Audit warnings &amp; memory</span><span class="lz-d">Ensure 0 <code>-Wall -Wextra</code> warnings and paired <code>malloc</code>/<code>free</code>; run <code>SANITIZE=1 bash cham.sh pe</code> on macOS/Linux.</span></div>
</div>

<h3>🧰 Starter kit</h3>
<p><strong>Required environment:</strong> a C11 compiler (macOS: <code>clang</code> via <code>gcc</code>; Linux: <code>gcc</code>; Windows: Dev-C++ or VS Code + MinGW-w64 + Git Bash — see <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-0-5-cai-dat-moi-truong">Lesson 0.5 — Installing DevC++ / VS Code</a>, or practice quick snippets in <a href="/code-lab/c?ref=%2Fcourses%2Fprogramming-fundamentals%2Flearn&amp;reflabel=PRF192%20%E2%80%94%20C%C6%A1%20s%E1%BB%9F%20l%E1%BA%ADp%20tr%C3%ACnh">Code Lab C</a>). All compiler and run outputs shown in this capstone were recorded on the <strong>authoring machine (macOS arm64, Apple clang 21.0.0)</strong>; GCC/MinGW warning wording can differ, so rely on clean compilation and <code>cham.sh</code> pass status rather than exact compiler text.</p>

<p><strong>Starter directory layout:</strong></p>
<pre><code class="language-text">prf192-capstone/
├── cham.sh                       # Automated grader for both PE (Q1–Q4) and LabFlow Console
├── pe/
│   ├── q1.c                      # PE Q1 (Ch. 2–4): lab room fee &amp; branching
│   ├── q2.c                      # PE Q2 (Ch. 4–5, 7): sentinel-0 loop &amp; functions
│   ├── q3.c                      # PE Q3 (Ch. 6, 8): malloc, selection sort, dedup &amp; binary search
│   ├── q4.c                      # PE Q4 (Ch. 7, 9): string normalization &amp; case-insensitive search
│   └── tests/                    # 17 test cases (.in/.ans): visible (q*-1, q*-2) + hidden (q*-h*)
└── labflow/
    ├── Makefile                  # Multi-file automated build
    ├── device.h                  # Device &amp; DeviceList structs + prototypes (with header guard)
    ├── device.c                  # Dynamic array, string normalization, CRUD, search, sort (TODO M2–M5)
    ├── storage.h                 # File load/save prototypes (with header guard)
    ├── storage.c                 # Pipe-delimited persistence — CONTAINS 3 INCIDENT BUGS (Milestone 6)
    ├── main.c                    # Menu loop &amp; safe line-based fgets + sscanf I/O
    ├── data/
    │   ├── seed.dat              # 4 initial sample devices
    │   └── dirty.dat             # Mixed corrupt/duplicate lines to test parser resilience
    └── tests/                    # 5 acceptance scenarios (acc1..acc4 + acc3-reload)</code></pre>

<p><strong>Create the entire starter kit in one command (macOS / Linux / Git Bash on Windows):</strong> open a terminal in your study folder, paste, and run the block below. It generates all 57 starter files, the <code>Makefile</code> (using <code>printf</code> so literal Tab bytes <code>&#92;t</code> required by Make and the <code>q4</code> tab tests survive browser copy-paste), sample datasets, and all 22 test cases:</p>
<pre><code class="language-bash">mkdir -p prf192-capstone/pe/tests prf192-capstone/labflow/data prf192-capstone/labflow/tests
cd prf192-capstone

cat &gt; cham.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
# May cham tu dong cho Du an cuoi khoa PRF192 (PE mo phong Q1-Q4 + LabFlow Console)
# Cach dung:
#   bash cham.sh              -&gt; cham CA HAI: PE (Q1..Q4) + LabFlow Console
#   bash cham.sh pe           -&gt; chi cham de PE mo phong (Q1..Q4, tinh diem / 10.0)
#   bash cham.sh q1 q3        -&gt; cham rieng tung cau PE
#   bash cham.sh labflow      -&gt; chi bien dich va chay kiem thu nghiem thu LabFlow Console
#   SANITIZE=1 bash cham.sh   -&gt; bat them -g -fsanitize=address,undefined (macOS / Linux)

set -u

CC="&#36;{CC:-gcc}"
SANITIZE="&#36;{SANITIZE:-0}"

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

run_with_timeout() {
    local in_file="$1"
    local out_file="$2"
    local err_file="$3"
    shift 3
    if [ -n "$TIMEOUT_CMD" ]; then
        "$TIMEOUT_CMD" 5 "$@" &lt; "$in_file" 2&gt;"$err_file" | tr -d '&#92;r' &gt; "$out_file"
        return "&#36;{PIPESTATUS[0]}"
    else
        "$@" &lt; "$in_file" 2&gt;"$err_file" | tr -d '&#92;r' &gt; "$out_file"
        return "&#36;{PIPESTATUS[0]}"
    fi
}

PASS_TOTAL=0
TEST_TOTAL=0
PE_WEIGHT_NUM=0
PE_SCORE_NUM=0

grade_pe_question() {
    local q="$1"
    local pts10="$2"
    local src="pe/&#36;{q}.c"
    local bin="pe/&#36;{q}"
    echo "=== PE &#36;{q} (&#36;{src}) ==="
    if [ ! -f "$src" ]; then
        echo "  [LOI] Khong tim thay tep &#36;{src}"
        return
    fi

    local warn_file=".&#36;{q}.warn.tmp"
    if ! "$CC" "&#36;{CFLAGS[@]}" -o "$bin" "$src" 2&gt;"$warn_file"; then
        echo "  [LOI BIEN DICH]"
        cat "$warn_file"
        rm -f "$warn_file"
        return
    fi
    if [ -s "$warn_file" ]; then
        echo "  [CANH BAO -Wall -Wextra]"
        cat "$warn_file"
    fi
    rm -f "$warn_file"

    local q_pass=0
    local q_total=0
    for in_file in "pe/tests/&#36;{q}"-*.in; do
        [ -f "$in_file" ] || continue
        local base="&#36;{in_file%.in}"
        local ans_file="&#36;{base}.ans"
        local name
        name="$(basename "$base")"
        local tag="hien"
        case "$name" in
            *-h*) tag="an" ;;
        esac

        q_total=$((q_total + 1))
        TEST_TOTAL=$((TEST_TOTAL + 1))

        local out_tmp=".&#36;{name}.out.tmp"
        local err_tmp=".&#36;{name}.err.tmp"
        local ans_tmp=".&#36;{name}.ans.tmp"
        local diff_tmp=".&#36;{name}.diff.tmp"

        run_with_timeout "$in_file" "$out_tmp" "$err_tmp" "./&#36;{bin}"
        local rc=$?
        tr -d '&#92;r' &lt; "$ans_file" &gt; "$ans_tmp"

        if [ "$rc" -eq 124 ]; then
            echo "  [TREO] &#36;{name} (&#36;{tag}) - vuot 5 giay"
        elif [ "$rc" -ne 0 ]; then
            echo "  [SAP]  &#36;{name} (&#36;{tag}) - ma thoat &#36;{rc}"
            sed 's/^/         /' "$err_tmp"
        elif diff -u "$ans_tmp" "$out_tmp" &gt; "$diff_tmp"; then
            echo "  [DAT]  &#36;{name} (&#36;{tag})"
            q_pass=$((q_pass + 1))
            PASS_TOTAL=$((PASS_TOTAL + 1))
        else
            echo "  [SAI]  &#36;{name} (&#36;{tag})"
            sed 's/^/         /' "$diff_tmp"
        fi
        rm -f "$out_tmp" "$err_tmp" "$ans_tmp" "$diff_tmp"
    done

    if [ "$q_total" -gt 0 ]; then
        local earned=$(( (pts10 * 10 * q_pass + q_total / 2) / q_total ))
        PE_WEIGHT_NUM=$((PE_WEIGHT_NUM + pts10 * 10))
        PE_SCORE_NUM=$((PE_SCORE_NUM + earned))
        printf "  -&gt; %s: %d/%d test DAT (%d.%02d / %d.%d diem PE)&#92;n" &#92;
            "$q" "$q_pass" "$q_total" "$((earned / 100))" "$((earned % 100))" "$((pts10 / 10))" "$((pts10 % 10))"
    fi
}

run_labflow_case() {
    local name="$1"
    local db_file="$2"
    local in_file="labflow/tests/&#36;{name}.in"
    local ans_file="labflow/tests/&#36;{name}.ans"

    TEST_TOTAL=$((TEST_TOTAL + 1))
    local out_tmp=".&#36;{name}.out.tmp"
    local err_tmp=".&#36;{name}.err.tmp"
    local ans_tmp=".&#36;{name}.ans.tmp"
    local diff_tmp=".&#36;{name}.diff.tmp"

    ( cd labflow &amp;&amp; run_with_timeout "../&#36;{in_file}" "../&#36;{out_tmp}" "../&#36;{err_tmp}" "./labflow" "$db_file" )
    local rc=$?
    tr -d '&#92;r' &lt; "$ans_file" &gt; "$ans_tmp"

    if [ "$rc" -eq 124 ]; then
        echo "  [TREO] &#36;{name} - vuot 5 giay"
    elif [ "$rc" -ne 0 ]; then
        echo "  [SAP]  &#36;{name} - ma thoat &#36;{rc}"
        sed 's/^/         /' "$err_tmp"
    elif diff -u "$ans_tmp" "$out_tmp" &gt; "$diff_tmp"; then
        echo "  [DAT]  &#36;{name}"
        PASS_TOTAL=$((PASS_TOTAL + 1))
    else
        echo "  [SAI]  &#36;{name}"
        sed 's/^/         /' "$diff_tmp"
    fi
    rm -f "$out_tmp" "$err_tmp" "$ans_tmp" "$diff_tmp"
}

grade_labflow() {
    echo "=== LABFLOW CONSOLE (labflow/) ==="
    mkdir -p labflow/work

    local warn_file=".labflow.warn.tmp"
    local build_ok=0
    if command -v make &gt;/dev/null 2&gt;&amp;1 &amp;&amp; [ -f labflow/Makefile ]; then
        local cflags_str="&#36;{CFLAGS[*]}"
        if make -C labflow clean &gt;/dev/null 2&gt;&amp;1 &amp;&amp; make -C labflow CC="$CC" CFLAGS="$cflags_str" &gt; /dev/null 2&gt;"$warn_file"; then
            build_ok=1
        fi
    else
        if "$CC" "&#36;{CFLAGS[@]}" -o labflow/labflow labflow/main.c labflow/device.c labflow/storage.c 2&gt;"$warn_file"; then
            build_ok=1
        fi
    fi

    if [ "$build_ok" -ne 1 ]; then
        echo "  [LOI BIEN DICH labflow]"
        cat "$warn_file"
        rm -f "$warn_file"
        TEST_TOTAL=$((TEST_TOTAL + 5))
        return
    fi
    if [ -s "$warn_file" ]; then
        echo "  [CANH BAO -Wall -Wextra]"
        cat "$warn_file"
    fi
    rm -f "$warn_file"

    cp labflow/data/seed.dat labflow/work/db1.dat
    cp labflow/data/seed.dat labflow/work/db2.dat
    rm -f labflow/work/db3.dat
    cp labflow/data/dirty.dat labflow/work/db4.dat

    run_labflow_case "acc1-crud" "work/db1.dat"
    run_labflow_case "acc2-search-sort" "work/db2.dat"
    run_labflow_case "acc3-empty-edge" "work/db3.dat"
    run_labflow_case "acc3-reload" "work/db3.dat"
    run_labflow_case "acc4-dirty-load" "work/db4.dat"
}

if [ "$#" -eq 0 ]; then
    TARGETS=(pe labflow)
else
    TARGETS=("$@")
fi

RAN_PE=0
for t in "&#36;{TARGETS[@]}"; do
    case "$t" in
        pe)
            RAN_PE=1
            grade_pe_question q1 20
            grade_pe_question q2 25
            grade_pe_question q3 25
            grade_pe_question q4 30
            ;;
        q1) RAN_PE=1; grade_pe_question q1 20 ;;
        q2) RAN_PE=1; grade_pe_question q2 25 ;;
        q3) RAN_PE=1; grade_pe_question q3 25 ;;
        q4) RAN_PE=1; grade_pe_question q4 30 ;;
        labflow)
            grade_labflow
            ;;
        *)
            echo "Khong ro muc tieu: $t (dung: pe, q1..q4, labflow)"
            exit 2
            ;;
    esac
done

echo "----------------------------------------"
if [ "$RAN_PE" -eq 1 ] &amp;&amp; [ "$PE_WEIGHT_NUM" -gt 0 ]; then
    printf "DIEM PE MO PHONG: %d.%02d / %d.%02d&#92;n" &#92;
        "$((PE_SCORE_NUM / 100))" "$((PE_SCORE_NUM % 100))" &#92;
        "$((PE_WEIGHT_NUM / 100))" "$((PE_WEIGHT_NUM % 100))"
fi
echo "KET QUA TONG: &#36;{PASS_TOTAL}/&#36;{TEST_TOTAL} test DAT"
if [ "$PASS_TOTAL" -eq "$TEST_TOTAL" ] &amp;&amp; [ "$TEST_TOTAL" -gt 0 ]; then
    exit 0
else
    exit 1
fi
EOF

printf 'CC ?= gcc&#92;nCFLAGS ?= -std=c11 -Wall -Wextra&#92;nTARGET = labflow&#92;nSRCS = main.c device.c storage.c&#92;nOBJS = $(SRCS:.c=.o)&#92;n&#92;nall: $(TARGET)&#92;n&#92;n$(TARGET): $(OBJS)&#92;n&#92;t$(CC) $(CFLAGS) -o $(TARGET) $(OBJS)&#92;n&#92;n%%.o: %%.c device.h storage.h&#92;n&#92;t$(CC) $(CFLAGS) -c $&lt; -o $@&#92;n&#92;nclean:&#92;n&#92;trm -f $(OBJS) $(TARGET)&#92;n' &gt; labflow/Makefile

cat &gt; labflow/data/dirty.dat &lt;&lt;'EOF'
IOT-001|Esp32 S3 Devkit|10|7|25.50
BROKEN_LINE_MISSING_PIPES
BAD-002|Over Available|5|9|12.00
SEN-009|  logic   analyzer  |4|4|45.00
IOT-001|Duplicate Should Skip|3|3|10.00
EOF

cat &gt; labflow/data/seed.dat &lt;&lt;'EOF'
IOT-001|Esp32 S3 Devkit|10|7|25.50
LAB-004|Oscilloscope 100mhz|2|2|120.00
IOT-002|Arduino Uno R4|8|8|18.00
SEN-003|Dht22 Sensor Kit|15|12|18.00
EOF

cat &gt; labflow/device.c &lt;&lt;'EOF'
#include "device.h"

#include &lt;ctype.h&gt;
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;
#include &lt;string.h&gt;

void listInit(DeviceList *list) {
    list-&gt;items = NULL;
    list-&gt;count = 0;
    list-&gt;capacity = 0;
}

void listFree(DeviceList *list) {
    free(list-&gt;items);
    list-&gt;items = NULL;
    list-&gt;count = 0;
    list-&gt;capacity = 0;
}

/* TODO M2 (Chuong 6): Mo rong mang dong bang realloc qua bien tam tmp (0 -&gt; 4 -&gt; 8 -&gt; ...);
 * tra 1 neu du cho/mo rong duoc, tra 0 neu realloc hong */
int listReserve(DeviceList *list, int minCapacity) {
    (void)list;
    (void)minCapacity;
    return 0;
}

/* TODO M3 (Chuong 7, 9): Bo khoang trang + ky tu '|', doi thanh CHU HOA */
void normalizeCode(const char *src, char *dst, int dstSize) {
    (void)src;
    if (dstSize &gt; 0) {
        dst[0] = '&#92;0';
    }
}

/* TODO M3 (Chuong 7, 9): Gop khoang trang / '|', Title Case tung tu */
void normalizeName(const char *src, char *dst, int dstSize) {
    (void)src;
    if (dstSize &gt; 0) {
        dst[0] = '&#92;0';
    }
}

/* TODO M3 (Chuong 7, 9): Tra 1 neu needle nam trong haystack (khong phan biet hoa/thuong) */
int containsIgnoreCase(const char *haystack, const char *needle) {
    (void)haystack;
    (void)needle;
    return 0;
}

int listFindByCode(const DeviceList *list, const char *code) {
    char cleanCode[CODE_CAP] = "";
    normalizeCode(code, cleanCode, (int)sizeof(cleanCode));
    for (int i = 0; i &lt; list-&gt;count; i++) {
        if (strcmp(list-&gt;items[i].code, cleanCode) == 0) {
            return i;
        }
    }
    return -1;
}

/* TODO M4 (Chuong 6, 8): Kiem tra hop le (-1), chong trung ma (-2), goi listReserve (-3),
 * them cuoi va tra 0 khi thanh cong */
int listAddRecord(DeviceList *list, const Device *rec) {
    (void)list;
    (void)rec;
    return -1;
}

/* TODO M4 (Chuong 8, 9): Chuan hoa rawCode/rawName vao Device (memset 0) roi goi listAddRecord
 * (tra 0 khi thanh cong, so am khi loi) */
int listAdd(DeviceList *list, const char *rawCode, const char *rawName, int qtyTotal, double unitFee) {
    (void)list;
    (void)rawCode;
    (void)rawName;
    (void)qtyTotal;
    (void)unitFee;
    return -1;
}

/* TODO M4 (Chuong 8): Muon amount don vi (thanh cong tra chi so idx &gt;= 0 cua phan tu;
 * -1: amount&lt;=0, -2: khong thay, -3: khong du) */
int listBorrow(DeviceList *list, const char *code, int amount) {
    (void)list;
    (void)code;
    (void)amount;
    return -1;
}

/* TODO M4 (Chuong 8): Tra amount don vi (thanh cong tra chi so idx &gt;= 0 cua phan tu;
 * -1: amount&lt;=0, -2: khong thay, -3: vuot qtyTotal) */
int listReturn(DeviceList *list, const char *code, int amount) {
    (void)list;
    (void)code;
    (void)amount;
    return -1;
}

/* TODO M4 (Chuong 8): Xoa theo ma (thanh cong tra 0;
 * -1: khong thay, -2: dang co nguoi muon qtyAvailable &lt; qtyTotal) */
int listDeleteByCode(DeviceList *list, const char *code) {
    (void)list;
    (void)code;
    return -1;
}

/* TODO M5 (Chuong 8, 9): Sap xep chon theo name tang dan (khong phan biet hoa/thuong, hoa theo code) */
void listSortByNameAsc(DeviceList *list) {
    (void)list;
}

/* TODO M5 (Chuong 8): Sap xep chon theo unitFee giam dan (hoa theo code tang dan) */
void listSortByFeeDesc(DeviceList *list) {
    (void)list;
}

static void printHeader(void) {
    printf("%-10s | %-28s | %9s | %7s&#92;n", "CODE", "NAME", "AVAIL/TOT", "FEE");
    printf("-----------+------------------------------+-----------+--------&#92;n");
}

static void printRow(const Device *d) {
    printf("%-10s | %-28s | %4d/%4d | %7.2f&#92;n",
           d-&gt;code, d-&gt;name, d-&gt;qtyAvailable, d-&gt;qtyTotal, d-&gt;unitFee);
}

void listPrintTable(const DeviceList *list) {
    if (list-&gt;count == 0) {
        printf("Inventory is empty.&#92;n");
        return;
    }
    printHeader();
    int sumTotal = 0;
    int sumAvail = 0;
    for (int i = 0; i &lt; list-&gt;count; i++) {
        printRow(&amp;list-&gt;items[i]);
        sumTotal += list-&gt;items[i].qtyTotal;
        sumAvail += list-&gt;items[i].qtyAvailable;
    }
    printf("TOTAL_DEVICES: %d | TOTAL_UNITS: %d | AVAILABLE_UNITS: %d&#92;n",
           list-&gt;count, sumTotal, sumAvail);
}

int listSearchAndPrint(const DeviceList *list, const char *keyword) {
    int matches = 0;
    for (int i = 0; i &lt; list-&gt;count; i++) {
        if (containsIgnoreCase(list-&gt;items[i].code, keyword) ||
            containsIgnoreCase(list-&gt;items[i].name, keyword)) {
            if (matches == 0) {
                printHeader();
            }
            printRow(&amp;list-&gt;items[i]);
            matches++;
        }
    }
    printf("MATCHES: %d&#92;n", matches);
    return matches;
}
EOF

cat &gt; labflow/device.h &lt;&lt;'EOF'
#ifndef LABFLOW_DEVICE_H
#define LABFLOW_DEVICE_H

#define CODE_CAP 16
#define NAME_CAP 48

typedef struct {
    char code[CODE_CAP];
    char name[NAME_CAP];
    int qtyTotal;
    int qtyAvailable;
    double unitFee;
} Device;

typedef struct {
    Device *items;
    int count;
    int capacity;
} DeviceList;

void listInit(DeviceList *list);
void listFree(DeviceList *list);
int listReserve(DeviceList *list, int minCapacity);

void normalizeCode(const char *src, char *dst, int dstSize);
void normalizeName(const char *src, char *dst, int dstSize);
int containsIgnoreCase(const char *haystack, const char *needle);

int listFindByCode(const DeviceList *list, const char *code);
int listAdd(DeviceList *list, const char *rawCode, const char *rawName, int qtyTotal, double unitFee);
int listAddRecord(DeviceList *list, const Device *rec);
int listBorrow(DeviceList *list, const char *code, int amount);
int listReturn(DeviceList *list, const char *code, int amount);
int listDeleteByCode(DeviceList *list, const char *code);

void listSortByNameAsc(DeviceList *list);
void listSortByFeeDesc(DeviceList *list);
void listPrintTable(const DeviceList *list);
int listSearchAndPrint(const DeviceList *list, const char *keyword);

#endif
EOF

cat &gt; labflow/main.c &lt;&lt;'EOF'
#include "device.h"
#include "storage.h"

#include &lt;ctype.h&gt;
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

#define LINE_BUF 128

static int readLine(char *buf, int bufSize) {
    if (fgets(buf, bufSize, stdin) == NULL) {
        return 0;
    }
    int n = (int)strlen(buf);
    while (n &gt; 0 &amp;&amp; (buf[n - 1] == '&#92;n' || buf[n - 1] == '&#92;r')) {
        buf[n - 1] = '&#92;0';
        n--;
    }
    return 1;
}

static void trimInPlace(char *s) {
    int start = 0;
    while (s[start] != '&#92;0' &amp;&amp; isspace((unsigned char)s[start])) {
        start++;
    }
    int len = (int)strlen(s + start);
    while (len &gt; 0 &amp;&amp; isspace((unsigned char)s[start + len - 1])) {
        len--;
    }
    if (start &gt; 0 &amp;&amp; len &gt; 0) {
        memmove(s, s + start, (size_t)len);
    }
    s[len] = '&#92;0';
}

static void handleAdd(DeviceList *list) {
    char codeBuf[LINE_BUF] = "";
    char nameBuf[LINE_BUF] = "";
    char numBuf[LINE_BUF] = "";
    int qtyTotal = 0;
    double unitFee = 0.0;

    if (!readLine(codeBuf, (int)sizeof(codeBuf)) ||
        !readLine(nameBuf, (int)sizeof(nameBuf)) ||
        !readLine(numBuf, (int)sizeof(numBuf))) {
        printf("ERROR: Incomplete input.&#92;n");
        return;
    }

    if (sscanf(numBuf, "%d %lf", &amp;qtyTotal, &amp;unitFee) != 2) {
        printf("ERROR: Invalid quantity or fee.&#92;n");
        return;
    }

    int rc = listAdd(list, codeBuf, nameBuf, qtyTotal, unitFee);
    if (rc == 0) {
        const Device *added = &amp;list-&gt;items[list-&gt;count - 1];
        printf("ADDED: %s | %s (qty=%d, fee=%.2f)&#92;n",
               added-&gt;code, added-&gt;name, added-&gt;qtyTotal, added-&gt;unitFee);
    } else if (rc == -2) {
        char cleanCode[CODE_CAP] = "";
        normalizeCode(codeBuf, cleanCode, (int)sizeof(cleanCode));
        printf("ERROR: Duplicate code %s.&#92;n", cleanCode);
    } else if (rc == -3) {
        printf("ERROR: Out of memory.&#92;n");
    } else {
        printf("ERROR: Invalid device data.&#92;n");
    }
}

static void handleLoan(DeviceList *list) {
    char buf[LINE_BUF] = "";
    char mode = '&#92;0';
    char code[CODE_CAP] = "";
    int amount = 0;

    if (!readLine(buf, (int)sizeof(buf)) ||
        sscanf(buf, " %c %15s %d", &amp;mode, code, &amp;amount) != 3) {
        printf("ERROR: Expected '&lt;B|R&gt; &lt;code&gt; &lt;amount&gt;'.&#92;n");
        return;
    }

    mode = (char)toupper((unsigned char)mode);
    if (mode == 'B') {
        int idx = listBorrow(list, code, amount);
        if (idx &gt;= 0) {
            const Device *d = &amp;list-&gt;items[idx];
            printf("BORROWED: %s (-%d, avail=%d/%d)&#92;n",
                   d-&gt;code, amount, d-&gt;qtyAvailable, d-&gt;qtyTotal);
        } else if (idx == -2) {
            printf("ERROR: Device not found.&#92;n");
        } else if (idx == -3) {
            printf("ERROR: Not enough units available.&#92;n");
        } else {
            printf("ERROR: Invalid amount.&#92;n");
        }
    } else if (mode == 'R') {
        int idx = listReturn(list, code, amount);
        if (idx &gt;= 0) {
            const Device *d = &amp;list-&gt;items[idx];
            printf("RETURNED: %s (+%d, avail=%d/%d)&#92;n",
                   d-&gt;code, amount, d-&gt;qtyAvailable, d-&gt;qtyTotal);
        } else if (idx == -2) {
            printf("ERROR: Device not found.&#92;n");
        } else if (idx == -3) {
            printf("ERROR: Exceeds total units.&#92;n");
        } else {
            printf("ERROR: Invalid amount.&#92;n");
        }
    } else {
        printf("ERROR: Mode must be B or R.&#92;n");
    }
}

static void handleDelete(DeviceList *list) {
    char codeBuf[LINE_BUF] = "";
    if (!readLine(codeBuf, (int)sizeof(codeBuf))) {
        printf("ERROR: Missing code.&#92;n");
        return;
    }
    char cleanCode[CODE_CAP] = "";
    normalizeCode(codeBuf, cleanCode, (int)sizeof(cleanCode));

    int rc = listDeleteByCode(list, cleanCode);
    if (rc == 0) {
        printf("DELETED: %s&#92;n", cleanCode);
    } else if (rc == -2) {
        printf("ERROR: Device %s has active loans.&#92;n", cleanCode);
    } else {
        printf("ERROR: Device %s not found.&#92;n", cleanCode);
    }
}

static void handleSearch(const DeviceList *list) {
    char keyBuf[LINE_BUF] = "";
    if (!readLine(keyBuf, (int)sizeof(keyBuf))) {
        printf("MATCHES: 0&#92;n");
        return;
    }
    trimInPlace(keyBuf);
    listSearchAndPrint(list, keyBuf);
}

static void handleSort(DeviceList *list) {
    char buf[LINE_BUF] = "";
    int mode = 0;
    if (!readLine(buf, (int)sizeof(buf)) || sscanf(buf, "%d", &amp;mode) != 1) {
        printf("ERROR: Invalid sort mode.&#92;n");
        return;
    }
    if (mode == 1) {
        listSortByNameAsc(list);
        printf("SORTED: NAME_ASC&#92;n");
    } else if (mode == 2) {
        listSortByFeeDesc(list);
        printf("SORTED: FEE_DESC&#92;n");
    } else {
        printf("ERROR: Sort mode must be 1 or 2.&#92;n");
    }
}

int main(int argc, char *argv[]) {
    const char *dataPath = (argc &gt;= 2) ? argv[1] : "data/seed.dat";

    DeviceList list;
    listInit(&amp;list);

    int skipped = 0;
    int loaded = loadDevicesFromFile(&amp;list, dataPath, &amp;skipped);
    if (loaded &lt; 0) {
        printf("Starting with empty inventory (%s not found).&#92;n", dataPath);
    } else {
        printf("Loaded %d device(s) from %s (skipped %d).&#92;n", loaded, dataPath, skipped);
    }
    printf("Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]&#92;n");

    char line[LINE_BUF] = "";
    int running = 1;
    while (running) {
        if (!readLine(line, (int)sizeof(line))) {
            break;
        }
        trimInPlace(line);
        if (line[0] == '&#92;0') {
            continue;
        }

        int choice = -1;
        if (sscanf(line, "%d", &amp;choice) != 1) {
            printf("ERROR: Invalid menu choice.&#92;n");
            continue;
        }

        switch (choice) {
            case 1:
                listPrintTable(&amp;list);
                break;
            case 2:
                handleAdd(&amp;list);
                break;
            case 3:
                handleLoan(&amp;list);
                break;
            case 4:
                handleDelete(&amp;list);
                break;
            case 5:
                handleSearch(&amp;list);
                break;
            case 6:
                handleSort(&amp;list);
                break;
            case 7: {
                int saved = saveDevicesToFile(&amp;list, dataPath);
                if (saved &gt;= 0) {
                    printf("SAVED: %d device(s) to %s.&#92;n", saved, dataPath);
                } else {
                    printf("ERROR: Cannot save to %s.&#92;n", dataPath);
                }
                break;
            }
            case 0:
                running = 0;
                break;
            default:
                printf("ERROR: Unknown choice %d.&#92;n", choice);
                break;
        }
    }

    listFree(&amp;list);
    printf("Bye!&#92;n");
    return 0;
}
EOF

cat &gt; labflow/storage.c &lt;&lt;'EOF'
#include "storage.h"

#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

/* MOC 6 — SU CO CAN SUA (Chuong 10):
 * Dong doi Minh viet voi module luu/doc tep nay — bien dich KHONG bao loi,
 * nhung chua 3 loi tep tin kinh dien (khoi dong khi tep chua ton tai,
 * vong lap doc cuoi tep, va dong/kiem loi khi luu).
 * Hay chan doan bang cham.sh labflow + ASan roi sua lai cho chuan!
 */
static void stripLineEnd(char *s) {
    int n = (int)strlen(s);
    while (n &gt; 0 &amp;&amp; (s[n - 1] == '&#92;n' || s[n - 1] == '&#92;r')) {
        s[n - 1] = '&#92;0';
        n--;
    }
}

int loadDevicesFromFile(DeviceList *list, const char *filePath, int *outSkipped) {
    if (outSkipped != NULL) {
        *outSkipped = 0;
    }

    FILE *fp = fopen(filePath, "r");

    char line[256] = "";
    int loaded = 0;
    int skipped = 0;

    while (!feof(fp)) {
        fgets(line, (int)sizeof(line), fp);
        stripLineEnd(line);
        if (line[0] == '&#92;0') {
            continue;
        }

        char rawCode[CODE_CAP] = "";
        char rawName[NAME_CAP] = "";
        int qtyTotal = 0;
        int qtyAvail = 0;
        double unitFee = 0.0;

        int parsed = sscanf(line, "%15[^|]|%47[^|]|%d|%d|%lf",
                            rawCode, rawName, &amp;qtyTotal, &amp;qtyAvail, &amp;unitFee);
        if (parsed != 5) {
            skipped++;
            continue;
        }

        Device rec;
        memset(&amp;rec, 0, sizeof(rec));
        normalizeCode(rawCode, rec.code, (int)sizeof(rec.code));
        normalizeName(rawName, rec.name, (int)sizeof(rec.name));
        rec.qtyTotal = qtyTotal;
        rec.qtyAvailable = qtyAvail;
        rec.unitFee = unitFee;

        if (listAddRecord(list, &amp;rec) == 0) {
            loaded++;
        } else {
            skipped++;
        }
    }

    fclose(fp);
    if (outSkipped != NULL) {
        *outSkipped = skipped;
    }
    return loaded;
}

int saveDevicesToFile(const DeviceList *list, const char *filePath) {
    FILE *fp = fopen(filePath, "w");
    if (fp == NULL) {
        return -1;
    }

    for (int i = 0; i &lt; list-&gt;count; i++) {
        const Device *d = &amp;list-&gt;items[i];
        fprintf(fp, "%s|%s|%d|%d|%.2f&#92;n",
                d-&gt;code, d-&gt;name, d-&gt;qtyTotal, d-&gt;qtyAvailable, d-&gt;unitFee);
    }

    return list-&gt;count;
}
EOF

cat &gt; labflow/storage.h &lt;&lt;'EOF'
#ifndef LABFLOW_STORAGE_H
#define LABFLOW_STORAGE_H

#include "device.h"

int loadDevicesFromFile(DeviceList *list, const char *filePath, int *outSkipped);
int saveDevicesToFile(const DeviceList *list, const char *filePath);

#endif
EOF

cat &gt; labflow/tests/acc1-crud.ans &lt;&lt;'EOF'
Loaded 4 device(s) from work/db1.dat (skipped 0).
Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
IOT-001    | Esp32 S3 Devkit              |    7/  10 |   25.50
LAB-004    | Oscilloscope 100mhz          |    2/   2 |  120.00
IOT-002    | Arduino Uno R4               |    8/   8 |   18.00
SEN-003    | Dht22 Sensor Kit             |   12/  15 |   18.00
TOTAL_DEVICES: 4 | TOTAL_UNITS: 35 | AVAILABLE_UNITS: 29
ADDED: IOT-005 | Stm32 Nucleo F4 (qty=6, fee=35.00)
ERROR: Duplicate code IOT-001.
BORROWED: IOT-005 (-2, avail=4/6)
ERROR: Not enough units available.
ERROR: Device IOT-005 has active loans.
RETURNED: IOT-005 (+2, avail=6/6)
DELETED: IOT-005
SAVED: 4 device(s) to work/db1.dat.
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
IOT-001    | Esp32 S3 Devkit              |    7/  10 |   25.50
LAB-004    | Oscilloscope 100mhz          |    2/   2 |  120.00
IOT-002    | Arduino Uno R4               |    8/   8 |   18.00
SEN-003    | Dht22 Sensor Kit             |   12/  15 |   18.00
TOTAL_DEVICES: 4 | TOTAL_UNITS: 35 | AVAILABLE_UNITS: 29
Bye!
EOF

cat &gt; labflow/tests/acc1-crud.in &lt;&lt;'EOF'
1
2
  iot-005 
  stm32   nucleo|f4  
6 35.00
2
IOT-001
Dup Test
3 10.00
3
B IOT-005 2
3
B IOT-005 10
4
IOT-005
3
R IOT-005 2
4
IOT-005
7
1
0
EOF

cat &gt; labflow/tests/acc2-search-sort.ans &lt;&lt;'EOF'
Loaded 4 device(s) from work/db2.dat (skipped 0).
Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
IOT-001    | Esp32 S3 Devkit              |    7/  10 |   25.50
IOT-002    | Arduino Uno R4               |    8/   8 |   18.00
MATCHES: 2
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
SEN-003    | Dht22 Sensor Kit             |   12/  15 |   18.00
MATCHES: 1
MATCHES: 0
SORTED: NAME_ASC
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
IOT-002    | Arduino Uno R4               |    8/   8 |   18.00
SEN-003    | Dht22 Sensor Kit             |   12/  15 |   18.00
IOT-001    | Esp32 S3 Devkit              |    7/  10 |   25.50
LAB-004    | Oscilloscope 100mhz          |    2/   2 |  120.00
TOTAL_DEVICES: 4 | TOTAL_UNITS: 35 | AVAILABLE_UNITS: 29
SORTED: FEE_DESC
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
LAB-004    | Oscilloscope 100mhz          |    2/   2 |  120.00
IOT-001    | Esp32 S3 Devkit              |    7/  10 |   25.50
IOT-002    | Arduino Uno R4               |    8/   8 |   18.00
SEN-003    | Dht22 Sensor Kit             |   12/  15 |   18.00
TOTAL_DEVICES: 4 | TOTAL_UNITS: 35 | AVAILABLE_UNITS: 29
SAVED: 4 device(s) to work/db2.dat.
Bye!
EOF

cat &gt; labflow/tests/acc2-search-sort.in &lt;&lt;'EOF'
5
iot
5
sensor
5
xyz-missing
6
1
1
6
2
1
7
0
EOF

cat &gt; labflow/tests/acc3-empty-edge.ans &lt;&lt;'EOF'
Starting with empty inventory (work/db3.dat not found).
Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]
Inventory is empty.
ADDED: D-01 | Raspberry Pi 5 (qty=3, fee=85.00)
ADDED: D-02 | Multimeter Fluke (qty=3, fee=40.00)
ADDED: D-03 | Soldering Station (qty=5, fee=30.00)
ADDED: D-04 | Power Supply Dc (qty=4, fee=60.00)
ADDED: D-05 | Servo Kit Sg90 (qty=12, fee=15.00)
BORROWED: D-02 (-1, avail=2/3)
SAVED: 5 device(s) to work/db3.dat.
Bye!
EOF

cat &gt; labflow/tests/acc3-empty-edge.in &lt;&lt;'EOF'
1
2
d-01
  raspberry   pi 5 
3 85.00
2
d-02
multimeter fluke
3 40.00
2
d-03
soldering station
5 30.00
2
d-04
power supply dc
4 60.00
2
d-05
servo kit sg90
12 15.00
3
B D-02 1
7
0
EOF

cat &gt; labflow/tests/acc3-reload.ans &lt;&lt;'EOF'
Loaded 5 device(s) from work/db3.dat (skipped 0).
Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
D-01       | Raspberry Pi 5               |    3/   3 |   85.00
D-02       | Multimeter Fluke             |    2/   3 |   40.00
D-03       | Soldering Station            |    5/   5 |   30.00
D-04       | Power Supply Dc              |    4/   4 |   60.00
D-05       | Servo Kit Sg90               |   12/  12 |   15.00
TOTAL_DEVICES: 5 | TOTAL_UNITS: 27 | AVAILABLE_UNITS: 26
Bye!
EOF

cat &gt; labflow/tests/acc3-reload.in &lt;&lt;'EOF'
1
0
EOF

cat &gt; labflow/tests/acc4-dirty-load.ans &lt;&lt;'EOF'
Loaded 2 device(s) from work/db4.dat (skipped 3).
Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
IOT-001    | Esp32 S3 Devkit              |    7/  10 |   25.50
SEN-009    | Logic Analyzer               |    4/   4 |   45.00
TOTAL_DEVICES: 2 | TOTAL_UNITS: 14 | AVAILABLE_UNITS: 11
Bye!
EOF

cat &gt; labflow/tests/acc4-dirty-load.in &lt;&lt;'EOF'
1
0
EOF

cat &gt; pe/q1.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;

/* PE Q1 (Chuong 2-4): Tinh phi phong lab LabFlow
 * Input : &lt;roomType&gt; &lt;minutes&gt; &lt;members&gt;
 * Output:
 *   HOURS: %.2f
 *   TOTAL: %.2f
 *   PER_MEMBER: %.2f
 *   TIER: &lt;LOW|MEDIUM|HIGH&gt;
 *   (hoac INVALID neu du lieu ngoai mien)
 */
int main(void) {
    char roomType = '&#92;0';
    int minutes = 0;
    int members = 0;

    if (scanf(" %c %d %d", &amp;roomType, &amp;minutes, &amp;members) != 3) {
        printf("INVALID&#92;n");
        return 0;
    }

    /* TODO Q1:
     * 1. Dung switch chon don gia: A/a=40.0, B/b=65.0, C/c=120.0, khac -&gt; INVALID.
     * 2. Kiem tra 1 &lt;= minutes &lt;= 600 va 1 &lt;= members &lt;= 50; sai -&gt; INVALID.
     * 3. Tinh hours = (double)minutes / 60.0 (tranh chia nguyen!).
     * 4. Giam 10% neu minutes &gt;= 180; tinh perMember va phan loai TIER.
     * 5. In dung 4 dong theo dac ta.
     */
    (void)roomType;
    (void)minutes;
    (void)members;
    return 0;
}
EOF

cat &gt; pe/q2.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

/* PE Q2 (Chuong 4-5, 7): Phan tich luong cam bien IoT ket thuc bang 0 */
int isValidReading(int x);
int isPrime(int x);
int sumDigits(int x);

int main(void) {
    int x = 0;

    /* TODO Q2:
     * 1. Doc cac so nguyen bang while (scanf("%d", &amp;x) == 1 &amp;&amp; x != 0).
     * 2. Dem REJECTED neu !isValidReading(x).
     * 3. Cap nhat VALID, MIN, MAX (khoi tao tu mau hop le dau tien, KHONG de 0!),
     *    tong, PRIME_COUNT va gia tri co sumDigits lon nhat (hoa -&gt; giu so dau tien).
     * 4. In dung dinh dang (hoac NO_VALID_DATA neu VALID == 0).
     */
    while (scanf("%d", &amp;x) == 1 &amp;&amp; x != 0) {
        (void)x;
    }
    return 0;
}

int isValidReading(int x) {
    /* TODO: hop le khi -500 &lt;= x &lt;= 500 va x != 0 */
    (void)x;
    return 0;
}

int isPrime(int x) {
    /* TODO: so nguyen to &gt;= 2; so am va 1 tra ve 0 */
    (void)x;
    return 0;
}

int sumDigits(int x) {
    /* TODO: tong chu so thap phan cua abs(x) */
    (void)x;
    return 0;
}
EOF

cat &gt; pe/q3.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

/* PE Q3 (Chuong 6, 8): Cap phat dong, sap xep chon, loc trung va tim nhi phan */
void swapInt(int *a, int *b);
void selectionSortAsc(int *arr, int n);
int deduplicateSorted(int *arr, int n);
int binarySearch(const int *arr, int n, int target);

int main(void) {
    int n = 0;
    if (scanf("%d", &amp;n) != 1 || n &lt;= 0) {
        printf("EMPTY&#92;n");
        return 0;
    }

    /* TODO Q3:
     * 1. Cap phat dong mang n phan tu int bang malloc, kiem tra NULL.
     * 2. Doc n ma the vao mang va doc gia tri target.
     * 3. Goi selectionSortAsc, deduplicateSorted, binarySearch.
     * 4. Tinh trung vi MEDIAN cua mang da loc trung, in dung 4 dong (khong dau cach cuoi).
     * 5. Giai phong bang free() va gan con tro ve NULL.
     */
    return 0;
}

void swapInt(int *a, int *b) {
    /* TODO */
    (void)a;
    (void)b;
}

void selectionSortAsc(int *arr, int n) {
    /* TODO */
    (void)arr;
    (void)n;
}

int deduplicateSorted(int *arr, int n) {
    /* TODO */
    (void)arr;
    (void)n;
    return 0;
}

int binarySearch(const int *arr, int n, int target) {
    /* TODO */
    (void)arr;
    (void)n;
    (void)target;
    return -1;
}
EOF

cat &gt; pe/q4.c &lt;&lt;'EOF'
#include &lt;ctype.h&gt;
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

#define MAX_LINE 128
#define MAX_KEY 64

/* PE Q4 (Chuong 7, 9): Chuan hoa ten thiet bi va tim tu khoa khong phan biet hoa/thuong */
void stripNewline(char *s);
void trimSpaces(char *s);
void normalizeTitle(const char *src, char *dst, int dstSize);
int countWords(const char *norm);
int findIgnoreCase(const char *haystack, const char *needle);

int main(void) {
    char raw[MAX_LINE] = "";
    char key[MAX_KEY] = "";
    char norm[MAX_LINE] = "";

    if (fgets(raw, (int)sizeof(raw), stdin) == NULL) {
        raw[0] = '&#92;0';
    }
    if (fgets(key, (int)sizeof(key), stdin) == NULL) {
        key[0] = '&#92;0';
    }

    /* TODO Q4:
     * 1. Cat '&#92;r' va '&#92;n' o raw va key; cat khoang trang dau/cuoi cua key.
     * 2. Chuan hoa raw vao norm (bo khoang trang thua, Title Case tung tu).
     * 3. Neu norm rong -&gt; in NORMALIZED: &lt;EMPTY&gt;, WORDS: 0, LEN: 0, MATCH_POS: -1.
     * 4. Nguoc lai in NORMALIZED, WORDS, LEN, MATCH_POS.
     */
    (void)norm;
    return 0;
}

void stripNewline(char *s) {
    /* TODO */
    (void)s;
}

void trimSpaces(char *s) {
    /* TODO */
    (void)s;
}

void normalizeTitle(const char *src, char *dst, int dstSize) {
    /* TODO */
    (void)src;
    if (dstSize &gt; 0) {
        dst[0] = '&#92;0';
    }
}

int countWords(const char *norm) {
    /* TODO */
    (void)norm;
    return 0;
}

int findIgnoreCase(const char *haystack, const char *needle) {
    /* TODO */
    (void)haystack;
    (void)needle;
    return -1;
}
EOF

cat &gt; pe/tests/q1-1.ans &lt;&lt;'EOF'
HOURS: 2.50
TOTAL: 162.50
PER_MEMBER: 32.50
TIER: MEDIUM
EOF

cat &gt; pe/tests/q1-1.in &lt;&lt;'EOF'
B 150 5
EOF

cat &gt; pe/tests/q1-2.ans &lt;&lt;'EOF'
HOURS: 4.00
TOTAL: 432.00
PER_MEMBER: 54.00
TIER: HIGH
EOF

cat &gt; pe/tests/q1-2.in &lt;&lt;'EOF'
c 240 8
EOF

cat &gt; pe/tests/q1-h1.ans &lt;&lt;'EOF'
HOURS: 3.00
TOTAL: 108.00
PER_MEMBER: 27.00
TIER: MEDIUM
EOF

cat &gt; pe/tests/q1-h1.in &lt;&lt;'EOF'
A 180 4
EOF

cat &gt; pe/tests/q1-h2.ans &lt;&lt;'EOF'
HOURS: 0.75
TOTAL: 30.00
PER_MEMBER: 10.00
TIER: LOW
EOF

cat &gt; pe/tests/q1-h2.in &lt;&lt;'EOF'
A 45 3
EOF

cat &gt; pe/tests/q1-h3.ans &lt;&lt;'EOF'
INVALID
EOF

cat &gt; pe/tests/q1-h3.in &lt;&lt;'EOF'
D 90 2
EOF

cat &gt; pe/tests/q2-1.ans &lt;&lt;'EOF'
VALID: 5
REJECTED: 1
MIN: -14
MAX: 29
AVG: 11.00
PRIME_COUNT: 3
MAX_DSUM_VAL: 29 (11)
EOF

cat &gt; pe/tests/q2-1.in &lt;&lt;'EOF'
17 29 -14 999 4 19 0
EOF

cat &gt; pe/tests/q2-2.ans &lt;&lt;'EOF'
VALID: 4
REJECTED: 1
MIN: -29
MAX: -3
AVG: -14.50
PRIME_COUNT: 0
MAX_DSUM_VAL: -29 (11)
EOF

cat &gt; pe/tests/q2-2.in &lt;&lt;'EOF'
-29 -7 -19 -501 -3 0
EOF

cat &gt; pe/tests/q2-h1.ans &lt;&lt;'EOF'
VALID: 0
REJECTED: 2
NO_VALID_DATA
EOF

cat &gt; pe/tests/q2-h1.in &lt;&lt;'EOF'
600 -800 0
EOF

cat &gt; pe/tests/q2-h2.ans &lt;&lt;'EOF'
VALID: 5
REJECTED: 0
MIN: 1
MAX: 36
AVG: 13.20
PRIME_COUNT: 1
MAX_DSUM_VAL: 9 (9)
EOF

cat &gt; pe/tests/q2-h2.in &lt;&lt;'EOF'
1 2 9 18 36 0
EOF

cat &gt; pe/tests/q3-1.ans &lt;&lt;'EOF'
UNIQUE_COUNT: 5
SORTED: 102 150 208 305 450
TARGET_INDEX: 2
MEDIAN: 208.00
EOF

cat &gt; pe/tests/q3-1.in &lt;&lt;'EOF'
7
305 102 450 102 208 305 150
208
EOF

cat &gt; pe/tests/q3-2.ans &lt;&lt;'EOF'
UNIQUE_COUNT: 4
SORTED: 10 20 30 40
TARGET_INDEX: -1
MEDIAN: 25.00
EOF

cat &gt; pe/tests/q3-2.in &lt;&lt;'EOF'
5
40 10 30 20 10
25
EOF

cat &gt; pe/tests/q3-h1.ans &lt;&lt;'EOF'
UNIQUE_COUNT: 1
SORTED: -5
TARGET_INDEX: 0
MEDIAN: -5.00
EOF

cat &gt; pe/tests/q3-h1.in &lt;&lt;'EOF'
4
-5 -5 -5 -5
-5
EOF

cat &gt; pe/tests/q3-h2.ans &lt;&lt;'EOF'
EMPTY
EOF

cat &gt; pe/tests/q3-h2.in &lt;&lt;'EOF'
0
EOF

cat &gt; pe/tests/q4-1.ans &lt;&lt;'EOF'
NORMALIZED: Esp32 S3 Dev-kit
WORDS: 3
LEN: 16
MATCH_POS: 9
EOF

cat &gt; pe/tests/q4-1.in &lt;&lt;'EOF'
   esp32   s3   DEV-kit   
dev-kit
EOF

cat &gt; pe/tests/q4-2.ans &lt;&lt;'EOF'
NORMALIZED: Arduino Uno R4
WORDS: 3
LEN: 14
MATCH_POS: -1
EOF

printf '&#92;t  arduino   UNO  r4&#92;t &#92;nmega&#92;n' &gt; pe/tests/q4-2.in

cat &gt; pe/tests/q4-h1.ans &lt;&lt;'EOF'
NORMALIZED: &lt;EMPTY&gt;
WORDS: 0
LEN: 0
MATCH_POS: -1
EOF

printf '    &#92;t   &#92;nesp&#92;n' &gt; pe/tests/q4-h1.in

cat &gt; pe/tests/q4-h2.ans &lt;&lt;'EOF'
NORMALIZED: Oscilloscope
WORDS: 1
LEN: 12
MATCH_POS: 7
EOF

cat &gt; pe/tests/q4-h2.in &lt;&lt;'EOF'
OSCILLOSCOPE
SCOPE
EOF

chmod +x cham.sh</code></pre>

<div class="callout ok"><p><strong>Windows users WITHOUT Git Bash (Dev-C++ / Notepad / Command Prompt):</strong> the smoothest setup on Windows is installing <strong>Git Bash</strong> (bundled with Git for Windows) or <strong>WSL</strong> so the setup script and <code>bash cham.sh</code> grade all 22 tests automatically. If you do <em>not</em> have Git Bash/WSL, create the folders <code>prf192-capstone&#92;pe&#92;tests</code> and <code>prf192-capstone&#92;labflow&#92;data</code>, <code>tests</code>, <code>work</code> and save each file from the matching <code>cat &gt; path &lt;&lt;'EOF' … EOF</code> block above. <strong>Use Command Prompt (<code>cmd.exe</code>), NOT PowerShell</strong>, because PowerShell reserves the <code>&lt;</code> input-redirection operator (if you are already inside PowerShell, wrap each run command with <code>cmd /c "..."</code>):</p><ul><li><strong>PE Q1–Q4 (from <code>prf192-capstone&#92;</code> in <code>cmd</code>):</strong> compile each question with <code>gcc -std=c11 -Wall -Wextra -o pe&#92;q1.exe pe&#92;q1.c</code> (repeat for <code>q2</code>–<code>q4</code>) and run <code>pe&#92;q1.exe &lt; pe&#92;tests&#92;q1-1.in</code> (or in PowerShell: <code>cmd /c "pe&#92;q1.exe &lt; pe&#92;tests&#92;q1-1.in"</code>), comparing line-by-line against <code>pe&#92;tests&#92;q1-1.ans</code>.</li><li><strong>Creating the two Tab test files for Q4:</strong> <code>pe&#92;tests&#92;q4-2.in</code> and <code>pe&#92;tests&#92;q4-h1.in</code> require literal Tab bytes (<code>&#92;t</code>). In Notepad, press the real <strong>Tab</strong> key wherever <code>&#92;t</code> appears in the <code>printf</code> lines above (<code>q4-2.in</code>: two Tabs, <code>STM32</code>, one Tab, <code>nucleo   f401re</code> on line 1 and <code>  NUCLEO  </code> on line 2; <code>q4-h1.in</code>: four spaces, one Tab, three spaces on line 1 and <code>esp</code> on line 2), or generate them using Git Bash.</li><li><strong>LabFlow Console (from <code>prf192-capstone&#92;labflow&#92;</code> in <code>cmd</code>):</strong> compile without <code>make</code> using <code>gcc -std=c11 -Wall -Wextra -o labflow.exe main.c device.c storage.c</code>, copy the fixture with <code>copy data&#92;seed.dat work&#92;db1.dat</code> so you never overwrite <code>data&#92;seed.dat</code>, then run <code>labflow.exe work&#92;db1.dat &lt; tests&#92;acc1-crud.in</code> (or in PowerShell: <code>cmd /c "labflow.exe work&#92;db1.dat &lt; tests&#92;acc1-crud.in"</code>) and compare with <code>tests&#92;acc1-crud.ans</code>.</li></ul></div>

<p><strong>Sanity-check the starter kit before coding:</strong> inside <code>prf192-capstone</code>, run <code>bash cham.sh</code>. Every file compiles, most tests fail with <code>[SAI]</code>, and <code>acc3-empty-edge</code> / <code>acc3-reload</code> crash with <code>[SAP]</code> (the missing-file bug waiting in Milestone 6) — confirming the harness is wired correctly:</p>
<div class="out">=== PE q1 (pe/q1.c) ===
  [SAI]  q1-1 (hien)
         --- .q1-1.ans.tmp	2026-12-07 05:32:27
         +++ .q1-1.out.tmp	2026-12-07 05:32:27
         @@ -1,4 +0,0 @@
         -HOURS: 2.50
         -TOTAL: 162.50
         -PER_MEMBER: 32.50
         -TIER: MEDIUM
  [SAI]  q1-2 (hien)
         --- .q1-2.ans.tmp	2026-12-07 05:32:27
         +++ .q1-2.out.tmp	2026-12-07 05:32:27
…
         -CODE       | NAME                         | AVAIL/TOT |     FEE
         ------------+------------------------------+-----------+--------
         -IOT-001    | Esp32 S3 Devkit              |    7/  10 |   25.50
         -SEN-009    | Logic Analyzer               |    4/   4 |   45.00
         -TOTAL_DEVICES: 2 | TOTAL_UNITS: 14 | AVAILABLE_UNITS: 11
         +Inventory is empty.
          Bye!
----------------------------------------
DIEM PE MO PHONG: 0.63 / 10.00
KET QUA TONG: 1/22 test DAT</div>
<p><em>Note:</em> the <code>--- .acc4-dirty-load.ans.tmp ...</code> diff header prints your local timestamp, and the crash exit code for a <code>NULL</code> pointer dereference (<code>139</code> on macOS/Linux) may differ on Windows MinGW — verify you see <code>[SAP]</code> and <code>KET QUA TONG: 1/22 test DAT</code> (only <code>q3-h2</code> passes initially because the <code>q3.c</code> skeleton already guards <code>n &lt;= 0</code>).</p>

<h3>🗺 Milestones</h3>
<p>Work through these 6 milestones in order. Never move on until the current milestone passes its own verification check (0 warnings under <code>-Wall -Wextra</code> plus the milestone's manual smoke test or grader check below) — note that <code>bash cham.sh labflow</code> only turns <code>5/5</code> green after you fix the 3 bugs in <code>storage.c</code> at Milestone 6.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Milestone 1 — Complete Simulated PE Q1–Q4 (85 min)</div><div class="lz-nsub">Master CLO2–CLO8 under timed discipline; reach 17/17 tests (10.00/10.00) on <code>bash cham.sh pe</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Milestone 2 — Heap Dynamic Array for LabFlow (<code>listReserve</code>)</div><div class="lz-nsub">Implement safe <code>realloc</code> via temporary pointer <code>tmp</code> in <code>labflow/device.c</code> (Ch. 6, Advanced N2).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Milestone 3 — String Normalizers &amp; Matcher (<code>device.c</code>)</div><div class="lz-nsub">Implement <code>normalizeCode</code>, <code>normalizeName</code> (sanitizing <code>'|'</code>), and <code>containsIgnoreCase</code> (Ch. 7, 9).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Milestone 4 — CRUD &amp; Active-Loan Delete Guard (<code>device.c</code>)</div><div class="lz-nsub">Implement <code>listAddRecord</code>, <code>listAdd</code>, <code>listBorrow</code>, <code>listReturn</code>, and <code>listDeleteByCode</code> (Ch. 8).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Milestone 5 — Dual-Mode Selection Sort with Tie-Breaker (<code>device.c</code>)</div><div class="lz-nsub">Implement <code>listSortByNameAsc</code> and <code>listSortByFeeDesc</code> swapping full structs (Ch. 8, 9).</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Milestone 6 — Rescue <code>storage.c</code> Incident &amp; Full Acceptance</div><div class="lz-nsub">Diagnose and fix teammate Minh's 3 classic file-I/O bugs (Ch. 10); hit 22/22 green + <code>SANITIZE=1</code>.</div></div></div>
</div>

<table>
  <thead>
    <tr><th>Milestone</th><th>Files to edit</th><th>Chapters practiced</th><th>Done when (compile + milestone check)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Milestone 1</strong></td><td><code>pe/q1.c</code> – <code>pe/q4.c</code></td><td>Ch. 2–9 (CLO2–CLO8)</td><td><code>bash cham.sh pe</code> reports <code>17/17 test DAT</code>, <code>DIEM PE MO PHONG: 10.00 / 10.00</code>, 0 warnings.</td></tr>
    <tr><td><strong>Milestone 2</strong></td><td><code>labflow/device.c</code></td><td>Ch. 6 (<code>realloc</code>, temp pointer)</td><td><code>make</code> has 0 warnings and the M2 smoke check below prints <code>r1=1 cap1=4 r2=1 cap2=8</code> (returning <code>1</code> on success, <code>0</code> on <code>realloc</code> failure without overwriting <code>list-&gt;items</code>).</td></tr>
    <tr><td><strong>Milestone 3</strong></td><td><code>labflow/device.c</code></td><td>Ch. 7, 9 (<code>ctype.h</code>, <code>string.h</code>)</td><td><code>make</code> has 0 warnings and the M3 smoke check below prints <code>code=XY name=Foo Bar Baz match=1</code>.</td></tr>
    <tr><td><strong>Milestone 4</strong></td><td><code>labflow/device.c</code></td><td>Ch. 8 (<code>struct</code>, dynamic array, shift-left)</td><td><code>make</code> has 0 warnings and the M4 smoke check on <code>data/seed.dat</code> prints <code>ADDED: XY | Foo Bar (qty=3, fee=1.00)</code>, <code>BORROWED: XY (-2, avail=1/3)</code>, <code>ERROR: Device XY has active loans.</code>, and <code>MATCHES: 1</code>.</td></tr>
    <tr><td><strong>Milestone 5</strong></td><td><code>labflow/device.c</code></td><td>Ch. 8, 9 (selection sort, tie-breaker)</td><td><code>make</code> has 0 warnings and the M5 smoke check prints <code>SORTED: FEE_DESC</code> with <code>IOT-002</code> before <code>SEN-003</code> (both <code>18.00</code>).</td></tr>
    <tr><td><strong>Milestone 6 (Incident)</strong></td><td><code>labflow/storage.c</code></td><td>Ch. 10 (<code>fopen</code>, <code>fgets</code>, <code>fclose</code>)</td><td>All 3 bugs fixed (check <code>fp == NULL</code>, drop <code>while (!feof(fp))</code>, check <code>fprintf</code> &amp; call <code>fclose</code>); <code>bash cham.sh labflow</code> passes <code>5/5</code>.</td></tr>
  </tbody>
</table>

<p><strong>Runnable smoke checks for Milestones 2–5 (run inside <code>labflow/</code> before Milestone 6):</strong> M2 and M3 compile a tiny one-shot driver directly against <code>device.c</code> (because <code>listAdd</code> is still a stub until M4); M4 and M5 run <code>./labflow data/seed.dat</code> directly without saving (option <code>7</code> is omitted, so <code>seed.dat</code> stays untouched — note that seeing <code>skipped 1</code> on line 1 is expected until you rescue <code>storage.c</code> in Milestone 6):</p>
<pre><code class="language-bash"># M2 smoke: verify listReserve return value (1) and 0 -&gt; 4 -&gt; 8 growth
gcc -std=c11 -Wall -Wextra -I. -x c - device.c -o check_m2 &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include "device.h"
int main(void) {
    DeviceList l; listInit(&amp;l);
    int r1 = listReserve(&amp;l, 1), c1 = l.capacity;
    int r2 = listReserve(&amp;l, 5), c2 = l.capacity;
    listFree(&amp;l);
    printf("r1=%d cap1=%d r2=%d cap2=%d&#92;n", r1, c1, r2, c2);
    return 0;
}
EOF
./check_m2 &amp;&amp; rm -f check_m2

# M3 smoke: verify normalizeCode, normalizeName ('|' sanitized + Title Case), containsIgnoreCase
gcc -std=c11 -Wall -Wextra -I. -x c - device.c -o check_m3 &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include "device.h"
int main(void) {
    char c[CODE_CAP], n[NAME_CAP];
    normalizeCode(" x|y ", c, CODE_CAP);
    normalizeName("  foo|BAR  baz ", n, NAME_CAP);
    printf("code=%s name=%s match=%d&#92;n", c, n, containsIgnoreCase(n, "bar"));
    return 0;
}
EOF
./check_m3 &amp;&amp; rm -f check_m3

# M4 smoke (after make): add 5th item (triggers realloc), borrow, blocked delete, search
make &amp;&amp; printf '2&#92;n x|y &#92;nfoo|bar&#92;n3 1&#92;n3&#92;nB xy 2&#92;n4&#92;nxy&#92;n5&#92;nfoo&#92;n0&#92;n' | ./labflow data/seed.dat

# M5 smoke (after make): sort by fee descending and check 18.00 tie-break
make &amp;&amp; printf '6&#92;n2&#92;n1&#92;n0&#92;n' | ./labflow data/seed.dat</code></pre>
<div class="out">=== M2 smoke (listReserve) ===
r1=1 cap1=4 r2=1 cap2=8
=== M3 smoke (normalizeCode, normalizeName, containsIgnoreCase) ===
code=XY name=Foo Bar Baz match=1
=== M4 smoke (CRUD on data/seed.dat before M6) ===
Loaded 4 device(s) from data/seed.dat (skipped 1).
Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]
ADDED: XY | Foo Bar (qty=3, fee=1.00)
BORROWED: XY (-2, avail=1/3)
ERROR: Device XY has active loans.
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
XY         | Foo Bar                      |    1/   3 |    1.00
MATCHES: 1
Bye!
=== M5 smoke (Sort FEE_DESC on data/seed.dat before M6) ===
Loaded 4 device(s) from data/seed.dat (skipped 1).
Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]
SORTED: FEE_DESC
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
LAB-004    | Oscilloscope 100mhz          |    2/   2 |  120.00
IOT-001    | Esp32 S3 Devkit              |    7/  10 |   25.50
IOT-002    | Arduino Uno R4               |    8/   8 |   18.00
SEN-003    | Dht22 Sensor Kit             |   12/  15 |   18.00
TOTAL_DEVICES: 4 | TOTAL_UNITS: 35 | AVAILABLE_UNITS: 29
Bye!</div>

<h4>Milestone 6 Incident Report — Rescuing Teammate Minh's <code>labflow/storage.c</code></h4>
<p>Right after you finish Milestones 2–5 in <code>device.c</code> (before touching <code>storage.c</code>), run <code>bash cham.sh labflow</code>. The compiler reports <strong>0 errors and 0 warnings</strong> — mirroring the 18/08/2026 false-green build incident at cuongthai.com — yet all 5 acceptance tests fail (<code>0/5</code>):</p>
<div class="out">=== LABFLOW CONSOLE (labflow/) ===
  [SAI]  acc1-crud
         --- .acc1-crud.ans.tmp	2026-12-07 05:32:30
         +++ .acc1-crud.out.tmp	2026-12-07 05:32:30
         @@ -1,4 +1,4 @@
         -Loaded 4 device(s) from work/db1.dat (skipped 0).
         +Loaded 4 device(s) from work/db1.dat (skipped 1).
          Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]
          CODE       | NAME                         | AVAIL/TOT |     FEE
          -----------+------------------------------+-----------+--------
  [SAI]  acc2-search-sort
         --- .acc2-search-sort.ans.tmp	2026-12-07 05:32:30
         +++ .acc2-search-sort.out.tmp	2026-12-07 05:32:30
         @@ -1,4 +1,4 @@
         -Loaded 4 device(s) from work/db2.dat (skipped 0).
         +Loaded 4 device(s) from work/db2.dat (skipped 1).
          Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]
          CODE       | NAME                         | AVAIL/TOT |     FEE
          -----------+------------------------------+-----------+--------
  [SAP]  acc3-empty-edge - ma thoat 139
  [SAP]  acc3-reload - ma thoat 139
  [SAI]  acc4-dirty-load
         --- .acc4-dirty-load.ans.tmp	2026-12-07 05:32:30
         +++ .acc4-dirty-load.out.tmp	2026-12-07 05:32:30
         @@ -1,4 +1,4 @@
         -Loaded 2 device(s) from work/db4.dat (skipped 3).
         +Loaded 2 device(s) from work/db4.dat (skipped 4).
          Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]
          CODE       | NAME                         | AVAIL/TOT |     FEE
          -----------+------------------------------+-----------+--------
----------------------------------------
KET QUA TONG: 0/5 test DAT</div>
<p><strong>Your diagnostic mission:</strong> examine the log above alongside <code>labflow/storage.c</code> and answer three questions before editing a single line: (1) Why do <code>acc1</code> and <code>acc2</code> report <code>skipped 1</code> on a clean 4-line <code>seed.dat</code>, and why does <code>acc4</code> report <code>skipped 4</code> instead of <code>3</code>? (2) Why does <code>acc3-empty-edge</code> crash with <code>[SAP]</code> on startup when <code>work/db3.dat</code> does not exist yet? (3) What is missing at the end of <code>saveDevicesToFile</code> that risks unflushed buffers and leaked file handles? If stuck, open Hints 2 and 3 one layer at a time.</p>

<h3>🧪 Acceptance tests</h3>
<p>Run the following three commands from inside <code>prf192-capstone</code> to verify full project acceptance:</p>
<pre><code class="language-bash">cd labflow &amp;&amp; make clean &amp;&amp; make &amp;&amp; cd ..
bash cham.sh
SANITIZE=1 bash cham.sh</code></pre>

<p><strong>1. Multi-file <code>make</code> build output (recorded on authoring machine — 0 warnings):</strong></p>
<div class="out">rm -f main.o device.o storage.o labflow
cc -std=c11 -Wall -Wextra -c main.c -o main.o
cc -std=c11 -Wall -Wextra -c device.c -o device.o
cc -std=c11 -Wall -Wextra -c storage.c -o storage.o
cc -std=c11 -Wall -Wextra -o labflow main.o device.o storage.o</div>

<p><strong>2. Full 22-test grader output (17 PE visible + hidden tests and 5 LabFlow acceptance scenarios):</strong></p>
<div class="out">=== PE q1 (pe/q1.c) ===
  [DAT]  q1-1 (hien)
  [DAT]  q1-2 (hien)
  [DAT]  q1-h1 (an)
  [DAT]  q1-h2 (an)
  [DAT]  q1-h3 (an)
  -&gt; q1: 5/5 test DAT (2.00 / 2.0 diem PE)
=== PE q2 (pe/q2.c) ===
  [DAT]  q2-1 (hien)
  [DAT]  q2-2 (hien)
  [DAT]  q2-h1 (an)
  [DAT]  q2-h2 (an)
  -&gt; q2: 4/4 test DAT (2.50 / 2.5 diem PE)
=== PE q3 (pe/q3.c) ===
  [DAT]  q3-1 (hien)
  [DAT]  q3-2 (hien)
  [DAT]  q3-h1 (an)
  [DAT]  q3-h2 (an)
  -&gt; q3: 4/4 test DAT (2.50 / 2.5 diem PE)
=== PE q4 (pe/q4.c) ===
  [DAT]  q4-1 (hien)
  [DAT]  q4-2 (hien)
  [DAT]  q4-h1 (an)
  [DAT]  q4-h2 (an)
  -&gt; q4: 4/4 test DAT (3.00 / 3.0 diem PE)
=== LABFLOW CONSOLE (labflow/) ===
  [DAT]  acc1-crud
  [DAT]  acc2-search-sort
  [DAT]  acc3-empty-edge
  [DAT]  acc3-reload
  [DAT]  acc4-dirty-load
----------------------------------------
DIEM PE MO PHONG: 10.00 / 10.00
KET QUA TONG: 22/22 test DAT</div>

<p><strong>3. Detailed output of each LabFlow acceptance scenario (running <code>./labflow</code> directly on the 4 datasets):</strong></p>
<p><em>Scenario <code>acc1-crud</code> (load <code>seed.dat</code> → add device containing <code>'|'</code> → reject duplicate → block over-borrow → block delete with active loan → return all → delete → save):</em></p>
<div class="out">Loaded 4 device(s) from work/db1.dat (skipped 0).
Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
IOT-001    | Esp32 S3 Devkit              |    7/  10 |   25.50
LAB-004    | Oscilloscope 100mhz          |    2/   2 |  120.00
IOT-002    | Arduino Uno R4               |    8/   8 |   18.00
SEN-003    | Dht22 Sensor Kit             |   12/  15 |   18.00
TOTAL_DEVICES: 4 | TOTAL_UNITS: 35 | AVAILABLE_UNITS: 29
ADDED: IOT-005 | Stm32 Nucleo F4 (qty=6, fee=35.00)
ERROR: Duplicate code IOT-001.
BORROWED: IOT-005 (-2, avail=4/6)
ERROR: Not enough units available.
ERROR: Device IOT-005 has active loans.
RETURNED: IOT-005 (+2, avail=6/6)
DELETED: IOT-005
SAVED: 4 device(s) to work/db1.dat.
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
IOT-001    | Esp32 S3 Devkit              |    7/  10 |   25.50
LAB-004    | Oscilloscope 100mhz          |    2/   2 |  120.00
IOT-002    | Arduino Uno R4               |    8/   8 |   18.00
SEN-003    | Dht22 Sensor Kit             |   12/  15 |   18.00
TOTAL_DEVICES: 4 | TOTAL_UNITS: 35 | AVAILABLE_UNITS: 29
Bye!</div>

<p><em>Scenario <code>acc2-search-sort</code> (case-insensitive search → sort Name Asc → sort Fee Desc with tie-breaker placing <code>IOT-002</code> ahead of <code>SEN-003</code>):</em></p>
<div class="out">Loaded 4 device(s) from work/db2.dat (skipped 0).
Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
IOT-001    | Esp32 S3 Devkit              |    7/  10 |   25.50
IOT-002    | Arduino Uno R4               |    8/   8 |   18.00
MATCHES: 2
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
SEN-003    | Dht22 Sensor Kit             |   12/  15 |   18.00
MATCHES: 1
MATCHES: 0
SORTED: NAME_ASC
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
IOT-002    | Arduino Uno R4               |    8/   8 |   18.00
SEN-003    | Dht22 Sensor Kit             |   12/  15 |   18.00
IOT-001    | Esp32 S3 Devkit              |    7/  10 |   25.50
LAB-004    | Oscilloscope 100mhz          |    2/   2 |  120.00
TOTAL_DEVICES: 4 | TOTAL_UNITS: 35 | AVAILABLE_UNITS: 29
SORTED: FEE_DESC
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
LAB-004    | Oscilloscope 100mhz          |    2/   2 |  120.00
IOT-001    | Esp32 S3 Devkit              |    7/  10 |   25.50
IOT-002    | Arduino Uno R4               |    8/   8 |   18.00
SEN-003    | Dht22 Sensor Kit             |   12/  15 |   18.00
TOTAL_DEVICES: 4 | TOTAL_UNITS: 35 | AVAILABLE_UNITS: 29
SAVED: 4 device(s) to work/db2.dat.
Bye!</div>

<p><em>Scenarios <code>acc3-empty-edge</code> and <code>acc3-reload</code> (missing-file startup with zero crash → add 5 devices triggering <code>realloc</code> 4 → 8 → borrow 1 → save → reload cleanly with 5 exact rows, 0 duplicates):</em></p>
<div class="out">Starting with empty inventory (work/db3.dat not found).
Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]
Inventory is empty.
ADDED: D-01 | Raspberry Pi 5 (qty=3, fee=85.00)
ADDED: D-02 | Multimeter Fluke (qty=3, fee=40.00)
ADDED: D-03 | Soldering Station (qty=5, fee=30.00)
ADDED: D-04 | Power Supply Dc (qty=4, fee=60.00)
ADDED: D-05 | Servo Kit Sg90 (qty=12, fee=15.00)
BORROWED: D-02 (-1, avail=2/3)
SAVED: 5 device(s) to work/db3.dat.
Bye!</div>
<div class="out">Loaded 5 device(s) from work/db3.dat (skipped 0).
Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
D-01       | Raspberry Pi 5               |    3/   3 |   85.00
D-02       | Multimeter Fluke             |    2/   3 |   40.00
D-03       | Soldering Station            |    5/   5 |   30.00
D-04       | Power Supply Dc              |    4/   4 |   60.00
D-05       | Servo Kit Sg90               |   12/  12 |   15.00
TOTAL_DEVICES: 5 | TOTAL_UNITS: 27 | AVAILABLE_UNITS: 26
Bye!</div>

<p><em>Scenario <code>acc4-dirty-load</code> (load <code>dirty.dat</code> with truncated row, <code>avail &gt; total</code>, and duplicate code → load 2 clean rows, skip 3 bad rows):</em></p>
<div class="out">Loaded 2 device(s) from work/db4.dat (skipped 3).
Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
IOT-001    | Esp32 S3 Devkit              |    7/  10 |   25.50
SEN-009    | Logic Analyzer               |    4/   4 |   45.00
TOTAL_DEVICES: 2 | TOTAL_UNITS: 14 | AVAILABLE_UNITS: 11
Bye!</div>

<p><strong>4. Memory safety run with AddressSanitizer + UBSan (<code>SANITIZE=1 bash cham.sh</code>):</strong></p>
<div class="out">=== PE q1 (pe/q1.c) ===
  [DAT]  q1-1 (hien)
  [DAT]  q1-2 (hien)
  [DAT]  q1-h1 (an)
  [DAT]  q1-h2 (an)
  [DAT]  q1-h3 (an)
  -&gt; q1: 5/5 test DAT (2.00 / 2.0 diem PE)
=== PE q2 (pe/q2.c) ===
  [DAT]  q2-1 (hien)
  [DAT]  q2-2 (hien)
  [DAT]  q2-h1 (an)
  [DAT]  q2-h2 (an)
  -&gt; q2: 4/4 test DAT (2.50 / 2.5 diem PE)
=== PE q3 (pe/q3.c) ===
  [DAT]  q3-1 (hien)
  [DAT]  q3-2 (hien)
  [DAT]  q3-h1 (an)
  [DAT]  q3-h2 (an)
  -&gt; q3: 4/4 test DAT (2.50 / 2.5 diem PE)
=== PE q4 (pe/q4.c) ===
  [DAT]  q4-1 (hien)
  [DAT]  q4-2 (hien)
  [DAT]  q4-h1 (an)
  [DAT]  q4-h2 (an)
  -&gt; q4: 4/4 test DAT (3.00 / 3.0 diem PE)
=== LABFLOW CONSOLE (labflow/) ===
  [DAT]  acc1-crud
  [DAT]  acc2-search-sort
  [DAT]  acc3-empty-edge
  [DAT]  acc3-reload
  [DAT]  acc4-dirty-load
----------------------------------------
DIEM PE MO PHONG: 10.00 / 10.00
KET QUA TONG: 22/22 test DAT</div>
<p><em>Platform note:</em> on macOS arm64 (Apple clang 21.0.0) and Linux/WSL, <code>SANITIZE=1</code> catches heap overflows, use-after-free, and undefined behavior automatically. Older Windows MinGW/Dev-C++ bundles may omit the ASan runtime — on those setups use the default <code>bash cham.sh</code> and manually audit every <code>malloc</code>/<code>free</code> and <code>fopen</code>/<code>fclose</code> pair.</p>

<h3>📊 Grading rubric (10 points)</h3>
<p>Self-grade your work against the 10-point capstone rubric below (the 8 scored items sum to exactly <strong>10.0 points</strong>). <em>Note on the two scales:</em> <code>DIEM PE MO PHONG</code> printed by <code>bash cham.sh pe</code> grades Q1–Q4 on their own 10-point PE scale (2.0 + 2.5 + 2.5 + 3.0 = 10.0), whereas this rubric grades the <strong>entire capstone</strong> out of 10 points — PE accounts for <strong>5.0 points</strong> (1.0 + 1.0 + 1.5 + 1.5) and LabFlow Console accounts for <strong>5.0 points</strong>:</p>
<table>
  <thead>
    <tr><th>Evaluation criterion</th><th>Points</th><th>How to self-verify</th></tr>
  </thead>
  <tbody>
    <tr><td>PE Q1 — Lab room fee, <code>switch</code>/<code>else if</code> branching, explicit casting (Ch. 2–4)</td><td>1.0</td><td><code>bash cham.sh q1</code> passes 5/5 tests (exact <code>180</code>-min discount, lowercase <code>'c'</code>, and <code>INVALID</code>).</td></tr>
    <tr><td>PE Q2 — Sentinel-0 loop, 3 pure helper functions, zero globals (Ch. 4–5, 7)</td><td>1.0</td><td><code>bash cham.sh q2</code> passes 4/4 tests (all-negative readings, <code>NO_VALID_DATA</code>, and digit-sum tie-break).</td></tr>
    <tr><td>PE Q3 — Dynamic <code>malloc</code>/<code>free</code>, selection sort, dedup &amp; binary search (Ch. 6, 8)</td><td>1.5</td><td><code>bash cham.sh q3</code> passes 4/4 tests, no trailing space on <code>SORTED:</code>, odd/even medians accurate.</td></tr>
    <tr><td>PE Q4 — Line-based <code>fgets</code>, <code>Title Case</code> normalizer &amp; case-insensitive search (Ch. 7, 9)</td><td>1.5</td><td><code>bash cham.sh q4</code> passes 4/4 tests (tabs <code>&#92;t</code>, whitespace-only <code>&lt;EMPTY&gt;</code>, uppercase keyword).</td></tr>
    <tr><td>LabFlow — Dynamic <code>listReserve</code>, pipe-safe normalizers &amp; guarded CRUD (Ch. 6, 8, 9)</td><td>2.0</td><td><code>acc1-crud</code> and <code>acc3-empty-edge</code> pass; adding &gt; 4 items grows via <code>realloc</code> temp pointer <code>tmp</code> safely.</td></tr>
    <tr><td>LabFlow — Case-insensitive search &amp; dual-mode sort with tie-breaker (Ch. 8, 9)</td><td>1.0</td><td><code>acc2-search-sort</code> passes; tied <code>18.00</code> items sort <code>IOT-002</code> before <code>SEN-003</code>.</td></tr>
    <tr><td>LabFlow — Rescue 3 bugs in <code>storage.c</code> &amp; persistent file I/O (Ch. 10)</td><td>1.0</td><td><code>acc3-reload</code> and <code>acc4-dirty-load</code> pass; no crash on missing file, no trailing duplicate, checked <code>fclose</code>.</td></tr>
    <tr><td>Multi-file <code>.h</code>/<code>.c</code> layout, header guards, <code>Makefile</code>, 0 warnings &amp; memory hygiene (N1–N4)</td><td>1.0</td><td><code>make clean &amp;&amp; make</code> produces 0 warnings under <code>-std=c11 -Wall -Wextra</code>; all Heap freed; <code>SANITIZE=1</code> 22/22 where supported.</td></tr>
    <tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>Self-set capstone target: total &gt;= 8.0/10 is strong mastery with zero automatic-fail violations below (official PRF192 course passing rules are defined in <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-dieu-kien-qua-mon">Passing Conditions</a>).</td></tr>
  </tbody>
</table>

<div class="callout danger"><p><strong>Automatic-fail conditions (0 points for that section):</strong></p><ul><li><strong>Does not compile:</strong> any syntax or linker error receives <strong>0 points</strong> for that question/module — matching real PE rules.</li><li><strong>Data loss or missing-file crash:</strong> leaving the unguarded <code>fp == NULL</code> crash (<code>SIGSEGV</code>) or corrupting stored records receives <strong>0 points</strong> for file persistence.</li><li><strong>Memory or C11 safety violation:</strong> using <code>gets</code>, <code>fflush(stdin)</code>, buffer overflows, leaked <code>malloc</code> blocks, or failing ASan/UBSan receives <strong>0 points</strong> for memory hygiene.</li><li><strong>Hardcoded test outputs:</strong> printing fixture outputs instead of implementing general logic receives <strong>0 points overall</strong>.</li></ul></div>

<h3>⚠️ Common mistakes</h3>
<p>These 5 mistakes account for most lost points when combining all 10 chapters into one comprehensive assessment:</p>
<ol>
  <li><strong>Integer division &amp; initializing <code>min = 0, max = 0</code> (Ch. 2–4):</strong> <em>Symptom:</em> Q1 prints <code>HOURS: 2.00</code> instead of <code>2.50</code>, or Q2 prints <code>MAX: 0</code> for all-negative input <code>-29 -7 -19 -3</code>. <em>Cause:</em> writing <code>minutes / 60</code> with two <code>int</code>s and initializing <code>maxVal = 0</code>. <em>Fix:</em> cast before dividing <code>(double)minutes / 60.0</code> and initialize <code>minVal = maxVal = x</code> on the first valid sample (<code>validCount == 0</code>).</li>
  <li><strong>Mixing <code>scanf("%d")</code> with <code>fgets</code> in a menu (Ch. 7, 9):</strong> <em>Symptom:</em> choosing menu option <code>2</code> skips the code prompt and reports empty input. <em>Cause:</em> <code>scanf</code> leaves the trailing <code>'&#92;n'</code> in <code>stdin</code>, which the next <code>fgets</code> consumes immediately. <em>Fix:</em> read <strong>every</strong> line in <code>main.c</code> via a single <code>readLine</code> helper around <code>fgets</code> and parse numbers with <code>sscanf</code>.</li>
  <li><strong>Overwriting <code>list-&gt;items = realloc(...)</code> directly (Ch. 6, Advanced N2):</strong> <em>Symptom:</em> if allocation fails and <code>realloc</code> returns <code>NULL</code>, the old pointer is lost and existing items leak on the Heap. <em>Fix:</em> assign to <code>Device *tmp = realloc(...)</code> first; update <code>list-&gt;items = tmp</code> only when <code>tmp != NULL</code>.</li>
  <li><strong>Forgetting <code>(unsigned char)</code> casts for <code>ctype.h</code> (Ch. 7, 9):</strong> <em>Symptom:</em> passing a negative signed <code>char</code> triggers undefined behavior (UB). <em>Fix:</em> always pass <code>(unsigned char)ch</code> to <code>isspace</code>, <code>toupper</code>, and <code>tolower</code>.</li>
  <li><strong>Trailing space on PE output lines (Ch. 2, 8):</strong> <em>Symptom:</em> calculations are right yet <code>cham.sh</code> marks <code>SORTED:</code> as <code>[SAI]</code>. <em>Cause:</em> printing <code>"%d "</code> leaves an extra space after the last number. <em>Fix:</em> print <code>printf("SORTED:")</code> then <code>printf(" %d", tags[i])</code> with the space <em>before</em> each number.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — <code>while (!feof(fp))</code> and unguarded <code>fopen</code> / missing <code>fclose</code>.</strong> In C, the <code>EOF</code> indicator turns on only <em>after</em> a read fails. Thus <code>while (!feof(fp))</code> always executes one extra loop after the final line, reprocessing stale text left in <code>line</code> (causing the mysterious <code>skipped 1</code> in Milestone 6). Always loop on the read call itself — <code>while (fgets(line, (int)sizeof(line), fp) != NULL)</code> — check <code>if (fp == NULL) return -1;</code> right after <code>fopen</code>, and check <code>fclose(fp) != 0</code> on write to guarantee buffered bytes reached disk.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Security &amp; data integrity in C (buffer overflow, format string &amp; delimiter injection).</strong> In production tools or IoT firmware, an attacker can enter a 300-character device name (stack/heap buffer overflow if you use <code>gets</code>, <code>strcpy</code>, or unbounded <code>%s</code>), supply <code>%x%x%n</code> to <code>printf(userInput)</code> (format string vulnerability), or type a pipe-injected name like <code>ESP32|999|999|0.00</code> to forge extra columns in <code>seed.dat</code> (analogous to CSV/log injection in web backends). Defenses built into this capstone: bounded <code>fgets</code> and <code>%15[^|]|%47[^|]</code>, always printing strings via <code>printf("%s", ...)</code>, and stripping/replacing every <code>'|'</code> inside <code>normalizeCode</code> and <code>normalizeName</code>.</p></div>

<h3>💡 Hints</h3>
<p>Attempt every milestone for at least 30 minutes before opening hints one layer at a time:</p>

<details><summary>Hint 1 — Organizing Q1–Q4 and LabFlow modules</summary>
<p><strong>For PE (Q1–Q4):</strong> inspect each <code>pe/tests/q*-1.ans</code> file to verify exact labels (such as <code>PER_MEMBER:</code> and <code>MAX_DSUM_VAL: 29 (11)</code>). In Q2, keep zero globals — declare all accumulators inside <code>main</code> and pass each reading <code>x</code> to the three pure functions <code>isValidReading</code>, <code>isPrime</code>, and <code>sumDigits</code>. In Q3, build bottom-up (<code>swapInt</code> → <code>selectionSortAsc</code> → <code>deduplicateSorted</code> → <code>binarySearch</code>) before wiring <code>main</code>.</p>
<p><strong>For LabFlow:</strong> <code>main.c</code> already handles safe line input and menu dispatch, so focus exclusively on <code>device.c</code> (Milestones 2–5) and <code>storage.c</code> (Milestone 6). Check <code>device.h</code> and <code>main.c</code> for exact return-code contracts (e.g., <code>listAddRecord</code> returns <code>0</code> on success, <code>-1</code> invalid data, <code>-2</code> duplicate code, <code>-3</code> out of memory).</p>
</details>

<details><summary>Hint 2 — Critical boundary traps in each function</summary>
<ul>
  <li><strong>Q2 (<code>isPrime</code> &amp; <code>sumDigits</code>):</strong> return <code>0</code> immediately when <code>x &lt; 2</code> (including negatives). Inside <code>sumDigits</code>, compute <code>int v = abs(x);</code> before looping. Initialize <code>bestDsum = -1</code> and update only on strict <code>dsum &gt; bestDsum</code> so ties preserve the first occurrence.</li>
  <li><strong>Q3 (<code>deduplicateSorted</code>):</strong> use two indices <code>writeIdx = 1</code> and <code>readIdx = 1..n-1</code>; whenever <code>arr[readIdx] != arr[writeIdx - 1]</code>, copy <code>arr[writeIdx++] = arr[readIdx]</code>. In <code>binarySearch</code>, compute midpoint as <code>left + (right - left) / 2</code> to prevent integer overflow.</li>
  <li><strong>LabFlow (<code>listReserve</code> &amp; <code>listDeleteByCode</code>):</strong> in <code>listReserve</code>, return <code>1</code> early if <code>minCapacity &lt;= list-&gt;capacity</code>; otherwise start <code>newCap = (list-&gt;capacity == 0) ? 4 : list-&gt;capacity</code>, double until <code>&gt;= minCapacity</code>, and capture <code>realloc</code> in <code>Device *tmp</code>. In <code>listDeleteByCode</code>, return <code>-2</code> if <code>list-&gt;items[idx].qtyAvailable &lt; list-&gt;items[idx].qtyTotal</code> before shifting left.</li>
  <li><strong>LabFlow (<code>listSortByNameAsc</code> &amp; <code>listSortByFeeDesc</code>):</strong> write file-private helpers <code>static void swapDevice(Device *a, Device *b)</code> and <code>static int compareIgnoreCase(const char *a, const char *b)</code> inside <code>device.c</code>. Break ties with <code>strcmp(list-&gt;items[j].code, list-&gt;items[best].code) &lt; 0</code>.</li>
</ul>
</details>

<details><summary>Hint 3 — Near-solution blueprint for Milestone 6 (<code>storage.c</code>) and <code>normalizeName</code></summary>
<p><strong>1. Two-flag state machine for <code>normalizeName</code>:</strong> track <code>inWord = 0</code> and <code>needSpace = 0</code>. On whitespace or <code>'|'</code>: if <code>inWord</code> is set, set <code>needSpace = 1</code> and clear <code>inWord = 0</code>. On a regular character: if <code>needSpace</code> is set and <code>w &lt; dstSize - 1</code>, emit <code>' '</code> and clear <code>needSpace</code>; then emit <code>toupper(ch)</code> when <code>!inWord</code> (and set <code>inWord = 1</code>) or <code>tolower(ch)</code> otherwise. Always terminate with <code>dst[w] = '&#92;0'</code>.</p>
<p><strong>2. The exact 3 fixes in <code>labflow/storage.c</code>:</strong></p>
<ul>
  <li>Immediately after <code>FILE *fp = fopen(filePath, "r");</code>, add <code>if (fp == NULL) &#123; return -1; &#125;</code>.</li>
  <li>Replace <code>while (!feof(fp)) &#123; fgets(...);</code> with <code>while (fgets(line, (int)sizeof(line), fp) != NULL) &#123;</code>, and check <code>if (fclose(fp) != 0)</code> at the end of <code>loadDevicesFromFile</code>.</li>
  <li>In <code>saveDevicesToFile</code>, check <code>if (fprintf(...) &lt; 0) &#123; fclose(fp); return -2; &#125;</code> inside the loop, and add <code>if (fclose(fp) != 0) &#123; return -3; &#125;</code> before returning <code>list-&gt;count</code>.</li>
</ul>
</details>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>All source files below were compiled with 0 errors and 0 warnings under <code>-std=c11 -Wall -Wextra</code> and passed <strong>22/22 tests</strong> under both standard execution and <code>SANITIZE=1</code> (ASan + UBSan).</p>

<h4>1. Simulated PE solution: <code>pe/q1.c</code></h4>
<pre><code class="language-c">#include &lt;stdio.h&gt;

int main(void) {
    char roomType = '&#92;0';
    int minutes = 0;
    int members = 0;

    if (scanf(" %c %d %d", &amp;roomType, &amp;minutes, &amp;members) != 3) {
        printf("INVALID&#92;n");
        return 0;
    }

    double hourlyRate = 0.0;
    switch (roomType) {
        case 'A':
        case 'a':
            hourlyRate = 40.0;
            break;
        case 'B':
        case 'b':
            hourlyRate = 65.0;
            break;
        case 'C':
        case 'c':
            hourlyRate = 120.0;
            break;
        default:
            printf("INVALID&#92;n");
            return 0;
    }

    if (minutes &lt;= 0 || minutes &gt; 600 || members &lt;= 0 || members &gt; 50) {
        printf("INVALID&#92;n");
        return 0;
    }

    double hours = (double)minutes / 60.0;
    double rawFee = hourlyRate * hours;
    double finalFee = (minutes &gt;= 180) ? (rawFee * 0.90) : rawFee;
    double perMember = finalFee / (double)members;

    const char *tier = "LOW";
    if (finalFee &gt;= 200.0) {
        tier = "HIGH";
    } else if (finalFee &gt;= 80.0) {
        tier = "MEDIUM";
    }

    printf("HOURS: %.2f&#92;n", hours);
    printf("TOTAL: %.2f&#92;n", finalFee);
    printf("PER_MEMBER: %.2f&#92;n", perMember);
    printf("TIER: %s&#92;n", tier);
    return 0;
}</code></pre>
<p><em>Why it is written this way:</em> stacked cases <code>'A'/'a'</code> keep branching clean; <code>(double)minutes / 60.0</code> prevents integer truncation; holding <code>const char *tier</code> avoids duplicated <code>printf</code> blocks.</p>

<h4>2. Simulated PE solution: <code>pe/q2.c</code></h4>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

int isValidReading(int x);
int isPrime(int x);
int sumDigits(int x);

int main(void) {
    int x = 0;
    int validCount = 0;
    int rejectedCount = 0;
    int minVal = 0;
    int maxVal = 0;
    long totalSum = 0L;
    int primeCount = 0;
    int bestDsumVal = 0;
    int bestDsum = -1;

    while (scanf("%d", &amp;x) == 1 &amp;&amp; x != 0) {
        if (!isValidReading(x)) {
            rejectedCount++;
            continue;
        }

        if (validCount == 0) {
            minVal = x;
            maxVal = x;
        } else {
            if (x &lt; minVal) {
                minVal = x;
            }
            if (x &gt; maxVal) {
                maxVal = x;
            }
        }

        validCount++;
        totalSum += (long)x;

        if (isPrime(x)) {
            primeCount++;
        }

        int dsum = sumDigits(x);
        if (dsum &gt; bestDsum) {
            bestDsum = dsum;
            bestDsumVal = x;
        }
    }

    printf("VALID: %d&#92;n", validCount);
    printf("REJECTED: %d&#92;n", rejectedCount);
    if (validCount == 0) {
        printf("NO_VALID_DATA&#92;n");
        return 0;
    }

    double avg = (double)totalSum / (double)validCount;
    printf("MIN: %d&#92;n", minVal);
    printf("MAX: %d&#92;n", maxVal);
    printf("AVG: %.2f&#92;n", avg);
    printf("PRIME_COUNT: %d&#92;n", primeCount);
    printf("MAX_DSUM_VAL: %d (%d)&#92;n", bestDsumVal, bestDsum);
    return 0;
}

int isValidReading(int x) {
    return (x &gt;= -500 &amp;&amp; x &lt;= 500 &amp;&amp; x != 0);
}

int isPrime(int x) {
    if (x &lt; 2) {
        return 0;
    }
    for (int i = 2; i * i &lt;= x; i++) {
        if (x % i == 0) {
            return 0;
        }
    }
    return 1;
}

int sumDigits(int x) {
    int v = abs(x);
    int sum = 0;
    while (v &gt; 0) {
        sum += v % 10;
        v /= 10;
    }
    return sum;
}</code></pre>
<p><em>Why it is written this way:</em> zero globals preserve pure data coupling; accumulating into <code>long</code> guards long streams; initializing <code>minVal</code> and <code>maxVal</code> on <code>validCount == 0</code> handles all-negative streams accurately.</p>

<h4>3. Simulated PE solution: <code>pe/q3.c</code></h4>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

void swapInt(int *a, int *b);
void selectionSortAsc(int *arr, int n);
int deduplicateSorted(int *arr, int n);
int binarySearch(const int *arr, int n, int target);

int main(void) {
    int n = 0;
    if (scanf("%d", &amp;n) != 1 || n &lt;= 0) {
        printf("EMPTY&#92;n");
        return 0;
    }

    int *tags = (int *)malloc((size_t)n * sizeof(int));
    if (tags == NULL) {
        printf("MEMORY_ERROR&#92;n");
        return 1;
    }

    for (int i = 0; i &lt; n; i++) {
        if (scanf("%d", tags + i) != 1) {
            free(tags);
            tags = NULL;
            printf("INVALID_INPUT&#92;n");
            return 1;
        }
    }

    int target = 0;
    if (scanf("%d", &amp;target) != 1) {
        free(tags);
        tags = NULL;
        printf("INVALID_INPUT&#92;n");
        return 1;
    }

    selectionSortAsc(tags, n);
    int uniqueCount = deduplicateSorted(tags, n);
    int targetIdx = binarySearch(tags, uniqueCount, target);

    double median = 0.0;
    if (uniqueCount % 2 == 1) {
        median = (double)tags[uniqueCount / 2];
    } else {
        median = ((double)tags[uniqueCount / 2 - 1] + (double)tags[uniqueCount / 2]) / 2.0;
    }

    printf("UNIQUE_COUNT: %d&#92;n", uniqueCount);
    printf("SORTED:");
    for (int i = 0; i &lt; uniqueCount; i++) {
        printf(" %d", tags[i]);
    }
    printf("&#92;n");
    printf("TARGET_INDEX: %d&#92;n", targetIdx);
    printf("MEDIAN: %.2f&#92;n", median);

    free(tags);
    tags = NULL;
    return 0;
}

void swapInt(int *a, int *b) {
    int tmp = *a;
    *a = *b;
    *b = tmp;
}

void selectionSortAsc(int *arr, int n) {
    for (int i = 0; i &lt; n - 1; i++) {
        int minIdx = i;
        for (int j = i + 1; j &lt; n; j++) {
            if (arr[j] &lt; arr[minIdx]) {
                minIdx = j;
            }
        }
        if (minIdx != i) {
            swapInt(&amp;arr[i], &amp;arr[minIdx]);
        }
    }
}

int deduplicateSorted(int *arr, int n) {
    if (n &lt;= 0) {
        return 0;
    }
    int writeIdx = 1;
    for (int readIdx = 1; readIdx &lt; n; readIdx++) {
        if (arr[readIdx] != arr[writeIdx - 1]) {
            arr[writeIdx] = arr[readIdx];
            writeIdx++;
        }
    }
    return writeIdx;
}

int binarySearch(const int *arr, int n, int target) {
    int left = 0;
    int right = n - 1;
    while (left &lt;= right) {
        int mid = left + (right - left) / 2;
        if (arr[mid] == target) {
            return mid;
        }
        if (arr[mid] &lt; target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
    return -1;
}</code></pre>
<p><em>Why it is written this way:</em> every early-exit error branch frees <code>tags</code> and resets it to <code>NULL</code> to prevent leaks and dangling pointers; printing a leading space <code>" %d"</code> guarantees zero trailing whitespace.</p>

<h4>4. Simulated PE solution: <code>pe/q4.c</code></h4>
<pre><code class="language-c">#include &lt;ctype.h&gt;
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

#define MAX_LINE 128
#define MAX_KEY 64

void stripNewline(char *s);
void trimSpaces(char *s);
void normalizeTitle(const char *src, char *dst, int dstSize);
int countWords(const char *norm);
int findIgnoreCase(const char *haystack, const char *needle);

int main(void) {
    char raw[MAX_LINE] = "";
    char key[MAX_KEY] = "";
    char norm[MAX_LINE] = "";

    if (fgets(raw, (int)sizeof(raw), stdin) == NULL) {
        raw[0] = '&#92;0';
    }
    if (fgets(key, (int)sizeof(key), stdin) == NULL) {
        key[0] = '&#92;0';
    }

    stripNewline(raw);
    stripNewline(key);
    trimSpaces(key);
    normalizeTitle(raw, norm, (int)sizeof(norm));

    if (norm[0] == '&#92;0') {
        printf("NORMALIZED: &lt;EMPTY&gt;&#92;n");
        printf("WORDS: 0&#92;n");
        printf("LEN: 0&#92;n");
        printf("MATCH_POS: -1&#92;n");
        return 0;
    }

    int words = countWords(norm);
    int len = (int)strlen(norm);
    int pos = findIgnoreCase(norm, key);

    printf("NORMALIZED: %s&#92;n", norm);
    printf("WORDS: %d&#92;n", words);
    printf("LEN: %d&#92;n", len);
    printf("MATCH_POS: %d&#92;n", pos);
    return 0;
}

void stripNewline(char *s) {
    int n = (int)strlen(s);
    while (n &gt; 0 &amp;&amp; (s[n - 1] == '&#92;n' || s[n - 1] == '&#92;r')) {
        s[n - 1] = '&#92;0';
        n--;
    }
}

void trimSpaces(char *s) {
    int start = 0;
    while (s[start] != '&#92;0' &amp;&amp; isspace((unsigned char)s[start])) {
        start++;
    }
    int len = (int)strlen(s + start);
    while (len &gt; 0 &amp;&amp; isspace((unsigned char)s[start + len - 1])) {
        len--;
    }
    if (start &gt; 0 &amp;&amp; len &gt; 0) {
        memmove(s, s + start, (size_t)len);
    }
    s[len] = '&#92;0';
}

void normalizeTitle(const char *src, char *dst, int dstSize) {
    if (dstSize &lt;= 0) {
        return;
    }
    int w = 0;
    int inWord = 0;
    int needSpace = 0;

    for (int i = 0; src[i] != '&#92;0'; i++) {
        unsigned char ch = (unsigned char)src[i];
        if (isspace(ch)) {
            if (inWord) {
                needSpace = 1;
                inWord = 0;
            }
        } else {
            if (needSpace &amp;&amp; w &lt; dstSize - 1) {
                dst[w++] = ' ';
                needSpace = 0;
            }
            if (w &lt; dstSize - 1) {
                if (!inWord) {
                    dst[w++] = (char)toupper(ch);
                    inWord = 1;
                } else {
                    dst[w++] = (char)tolower(ch);
                }
            }
        }
    }
    dst[w] = '&#92;0';
}

int countWords(const char *norm) {
    if (norm[0] == '&#92;0') {
        return 0;
    }
    int words = 1;
    for (int i = 0; norm[i] != '&#92;0'; i++) {
        if (norm[i] == ' ') {
            words++;
        }
    }
    return words;
}

int findIgnoreCase(const char *haystack, const char *needle) {
    int hLen = (int)strlen(haystack);
    int nLen = (int)strlen(needle);
    if (nLen == 0 || nLen &gt; hLen) {
        return -1;
    }
    for (int i = 0; i &lt;= hLen - nLen; i++) {
        int ok = 1;
        for (int j = 0; j &lt; nLen; j++) {
            int a = tolower((unsigned char)haystack[i + j]);
            int b = tolower((unsigned char)needle[j]);
            if (a != b) {
                ok = 0;
                break;
            }
        }
        if (ok) {
            return i;
        }
    }
    return -1;
}</code></pre>
<p><em>Why it is written this way:</em> the two-flag state machine normalizes in a single <code>O(n)</code> pass without extra allocations; every <code>ctype.h</code> call casts to <code>(unsigned char)</code> for strict C11 portability.</p>

<h4>5. LabFlow Console solution: <code>labflow/device.h</code></h4>
<pre><code class="language-c">#ifndef LABFLOW_DEVICE_H
#define LABFLOW_DEVICE_H

#define CODE_CAP 16
#define NAME_CAP 48

typedef struct {
    char code[CODE_CAP];
    char name[NAME_CAP];
    int qtyTotal;
    int qtyAvailable;
    double unitFee;
} Device;

typedef struct {
    Device *items;
    int count;
    int capacity;
} DeviceList;

void listInit(DeviceList *list);
void listFree(DeviceList *list);
int listReserve(DeviceList *list, int minCapacity);

void normalizeCode(const char *src, char *dst, int dstSize);
void normalizeName(const char *src, char *dst, int dstSize);
int containsIgnoreCase(const char *haystack, const char *needle);

int listFindByCode(const DeviceList *list, const char *code);
int listAdd(DeviceList *list, const char *rawCode, const char *rawName, int qtyTotal, double unitFee);
int listAddRecord(DeviceList *list, const Device *rec);
int listBorrow(DeviceList *list, const char *code, int amount);
int listReturn(DeviceList *list, const char *code, int amount);
int listDeleteByCode(DeviceList *list, const char *code);

void listSortByNameAsc(DeviceList *list);
void listSortByFeeDesc(DeviceList *list);
void listPrintTable(const DeviceList *list);
int listSearchAndPrint(const DeviceList *list, const char *keyword);

#endif</code></pre>

<h4>6. LabFlow Console solution: <code>labflow/device.c</code></h4>
<pre><code class="language-c">#include "device.h"

#include &lt;ctype.h&gt;
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;
#include &lt;string.h&gt;

static void swapDevice(Device *a, Device *b) {
    Device tmp = *a;
    *a = *b;
    *b = tmp;
}

static int compareIgnoreCase(const char *a, const char *b) {
    int i = 0;
    while (a[i] != '&#92;0' &amp;&amp; b[i] != '&#92;0') {
        int ca = tolower((unsigned char)a[i]);
        int cb = tolower((unsigned char)b[i]);
        if (ca != cb) {
            return ca - cb;
        }
        i++;
    }
    return (unsigned char)a[i] - (unsigned char)b[i];
}

void listInit(DeviceList *list) {
    list-&gt;items = NULL;
    list-&gt;count = 0;
    list-&gt;capacity = 0;
}

void listFree(DeviceList *list) {
    free(list-&gt;items);
    list-&gt;items = NULL;
    list-&gt;count = 0;
    list-&gt;capacity = 0;
}

int listReserve(DeviceList *list, int minCapacity) {
    if (minCapacity &lt;= list-&gt;capacity) {
        return 1;
    }
    int newCap = (list-&gt;capacity == 0) ? 4 : list-&gt;capacity;
    while (newCap &lt; minCapacity) {
        newCap *= 2;
    }
    Device *tmp = (Device *)realloc(list-&gt;items, (size_t)newCap * sizeof(Device));
    if (tmp == NULL) {
        return 0;
    }
    list-&gt;items = tmp;
    list-&gt;capacity = newCap;
    return 1;
}

void normalizeCode(const char *src, char *dst, int dstSize) {
    if (dstSize &lt;= 0) {
        return;
    }
    int w = 0;
    for (int i = 0; src[i] != '&#92;0' &amp;&amp; w &lt; dstSize - 1; i++) {
        unsigned char ch = (unsigned char)src[i];
        if (!isspace(ch) &amp;&amp; ch != '|') {
            dst[w++] = (char)toupper(ch);
        }
    }
    dst[w] = '&#92;0';
}

void normalizeName(const char *src, char *dst, int dstSize) {
    if (dstSize &lt;= 0) {
        return;
    }
    int w = 0;
    int inWord = 0;
    int needSpace = 0;

    for (int i = 0; src[i] != '&#92;0'; i++) {
        unsigned char ch = (unsigned char)src[i];
        if (isspace(ch) || ch == '|') {
            if (inWord) {
                needSpace = 1;
                inWord = 0;
            }
        } else {
            if (needSpace &amp;&amp; w &lt; dstSize - 1) {
                dst[w++] = ' ';
                needSpace = 0;
            }
            if (w &lt; dstSize - 1) {
                if (!inWord) {
                    dst[w++] = (char)toupper(ch);
                    inWord = 1;
                } else {
                    dst[w++] = (char)tolower(ch);
                }
            }
        }
    }
    dst[w] = '&#92;0';
}

int containsIgnoreCase(const char *haystack, const char *needle) {
    int hLen = (int)strlen(haystack);
    int nLen = (int)strlen(needle);
    if (nLen == 0) {
        return 0;
    }
    if (nLen &gt; hLen) {
        return 0;
    }
    for (int i = 0; i &lt;= hLen - nLen; i++) {
        int ok = 1;
        for (int j = 0; j &lt; nLen; j++) {
            if (tolower((unsigned char)haystack[i + j]) != tolower((unsigned char)needle[j])) {
                ok = 0;
                break;
            }
        }
        if (ok) {
            return 1;
        }
    }
    return 0;
}

int listFindByCode(const DeviceList *list, const char *code) {
    char cleanCode[CODE_CAP] = "";
    normalizeCode(code, cleanCode, (int)sizeof(cleanCode));
    for (int i = 0; i &lt; list-&gt;count; i++) {
        if (strcmp(list-&gt;items[i].code, cleanCode) == 0) {
            return i;
        }
    }
    return -1;
}

int listAddRecord(DeviceList *list, const Device *rec) {
    if (rec-&gt;code[0] == '&#92;0' || rec-&gt;name[0] == '&#92;0') {
        return -1;
    }
    if (rec-&gt;qtyTotal &lt; 1 || rec-&gt;qtyAvailable &lt; 0 || rec-&gt;qtyAvailable &gt; rec-&gt;qtyTotal || rec-&gt;unitFee &lt; 0.0) {
        return -1;
    }
    if (listFindByCode(list, rec-&gt;code) &gt;= 0) {
        return -2;
    }
    if (!listReserve(list, list-&gt;count + 1)) {
        return -3;
    }
    list-&gt;items[list-&gt;count] = *rec;
    list-&gt;count++;
    return 0;
}

int listAdd(DeviceList *list, const char *rawCode, const char *rawName, int qtyTotal, double unitFee) {
    Device rec;
    memset(&amp;rec, 0, sizeof(rec));
    normalizeCode(rawCode, rec.code, (int)sizeof(rec.code));
    normalizeName(rawName, rec.name, (int)sizeof(rec.name));
    rec.qtyTotal = qtyTotal;
    rec.qtyAvailable = qtyTotal;
    rec.unitFee = unitFee;
    return listAddRecord(list, &amp;rec);
}

int listBorrow(DeviceList *list, const char *code, int amount) {
    if (amount &lt;= 0) {
        return -1;
    }
    int idx = listFindByCode(list, code);
    if (idx &lt; 0) {
        return -2;
    }
    if (amount &gt; list-&gt;items[idx].qtyAvailable) {
        return -3;
    }
    list-&gt;items[idx].qtyAvailable -= amount;
    return idx;
}

int listReturn(DeviceList *list, const char *code, int amount) {
    if (amount &lt;= 0) {
        return -1;
    }
    int idx = listFindByCode(list, code);
    if (idx &lt; 0) {
        return -2;
    }
    if (list-&gt;items[idx].qtyAvailable + amount &gt; list-&gt;items[idx].qtyTotal) {
        return -3;
    }
    list-&gt;items[idx].qtyAvailable += amount;
    return idx;
}

int listDeleteByCode(DeviceList *list, const char *code) {
    int idx = listFindByCode(list, code);
    if (idx &lt; 0) {
        return -1;
    }
    if (list-&gt;items[idx].qtyAvailable &lt; list-&gt;items[idx].qtyTotal) {
        return -2;
    }
    for (int i = idx; i &lt; list-&gt;count - 1; i++) {
        list-&gt;items[i] = list-&gt;items[i + 1];
    }
    list-&gt;count--;
    return 0;
}

void listSortByNameAsc(DeviceList *list) {
    for (int i = 0; i &lt; list-&gt;count - 1; i++) {
        int best = i;
        for (int j = i + 1; j &lt; list-&gt;count; j++) {
            int cmp = compareIgnoreCase(list-&gt;items[j].name, list-&gt;items[best].name);
            if (cmp &lt; 0 || (cmp == 0 &amp;&amp; strcmp(list-&gt;items[j].code, list-&gt;items[best].code) &lt; 0)) {
                best = j;
            }
        }
        if (best != i) {
            swapDevice(&amp;list-&gt;items[i], &amp;list-&gt;items[best]);
        }
    }
}

void listSortByFeeDesc(DeviceList *list) {
    for (int i = 0; i &lt; list-&gt;count - 1; i++) {
        int best = i;
        for (int j = i + 1; j &lt; list-&gt;count; j++) {
            if (list-&gt;items[j].unitFee &gt; list-&gt;items[best].unitFee ||
                (list-&gt;items[j].unitFee == list-&gt;items[best].unitFee &amp;&amp;
                 strcmp(list-&gt;items[j].code, list-&gt;items[best].code) &lt; 0)) {
                best = j;
            }
        }
        if (best != i) {
            swapDevice(&amp;list-&gt;items[i], &amp;list-&gt;items[best]);
        }
    }
}

static void printHeader(void) {
    printf("%-10s | %-28s | %9s | %7s&#92;n", "CODE", "NAME", "AVAIL/TOT", "FEE");
    printf("-----------+------------------------------+-----------+--------&#92;n");
}

static void printRow(const Device *d) {
    printf("%-10s | %-28s | %4d/%4d | %7.2f&#92;n",
           d-&gt;code, d-&gt;name, d-&gt;qtyAvailable, d-&gt;qtyTotal, d-&gt;unitFee);
}

void listPrintTable(const DeviceList *list) {
    if (list-&gt;count == 0) {
        printf("Inventory is empty.&#92;n");
        return;
    }
    printHeader();
    int sumTotal = 0;
    int sumAvail = 0;
    for (int i = 0; i &lt; list-&gt;count; i++) {
        printRow(&amp;list-&gt;items[i]);
        sumTotal += list-&gt;items[i].qtyTotal;
        sumAvail += list-&gt;items[i].qtyAvailable;
    }
    printf("TOTAL_DEVICES: %d | TOTAL_UNITS: %d | AVAILABLE_UNITS: %d&#92;n",
           list-&gt;count, sumTotal, sumAvail);
}

int listSearchAndPrint(const DeviceList *list, const char *keyword) {
    int matches = 0;
    for (int i = 0; i &lt; list-&gt;count; i++) {
        if (containsIgnoreCase(list-&gt;items[i].code, keyword) ||
            containsIgnoreCase(list-&gt;items[i].name, keyword)) {
            if (matches == 0) {
                printHeader();
            }
            printRow(&amp;list-&gt;items[i]);
            matches++;
        }
    }
    printf("MATCHES: %d&#92;n", matches);
    return matches;
}</code></pre>

<h4>7. LabFlow Console solution: <code>labflow/storage.h</code></h4>
<pre><code class="language-c">#ifndef LABFLOW_STORAGE_H
#define LABFLOW_STORAGE_H

#include "device.h"

int loadDevicesFromFile(DeviceList *list, const char *filePath, int *outSkipped);
int saveDevicesToFile(const DeviceList *list, const char *filePath);

#endif</code></pre>

<h4>8. LabFlow Console solution: <code>labflow/storage.c</code> (all 3 Milestone 6 bugs fixed)</h4>
<pre><code class="language-c">#include "storage.h"

#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

static void stripLineEnd(char *s) {
    int n = (int)strlen(s);
    while (n &gt; 0 &amp;&amp; (s[n - 1] == '&#92;n' || s[n - 1] == '&#92;r')) {
        s[n - 1] = '&#92;0';
        n--;
    }
}

int loadDevicesFromFile(DeviceList *list, const char *filePath, int *outSkipped) {
    if (outSkipped != NULL) {
        *outSkipped = 0;
    }

    FILE *fp = fopen(filePath, "r");
    if (fp == NULL) {
        return -1;
    }

    char line[256] = "";
    int loaded = 0;
    int skipped = 0;

    while (fgets(line, (int)sizeof(line), fp) != NULL) {
        stripLineEnd(line);
        if (line[0] == '&#92;0') {
            continue;
        }

        char rawCode[CODE_CAP] = "";
        char rawName[NAME_CAP] = "";
        int qtyTotal = 0;
        int qtyAvail = 0;
        double unitFee = 0.0;

        int parsed = sscanf(line, "%15[^|]|%47[^|]|%d|%d|%lf",
                            rawCode, rawName, &amp;qtyTotal, &amp;qtyAvail, &amp;unitFee);
        if (parsed != 5) {
            skipped++;
            continue;
        }

        Device rec;
        memset(&amp;rec, 0, sizeof(rec));
        normalizeCode(rawCode, rec.code, (int)sizeof(rec.code));
        normalizeName(rawName, rec.name, (int)sizeof(rec.name));
        rec.qtyTotal = qtyTotal;
        rec.qtyAvailable = qtyAvail;
        rec.unitFee = unitFee;

        if (listAddRecord(list, &amp;rec) == 0) {
            loaded++;
        } else {
            skipped++;
        }
    }

    if (fclose(fp) != 0) {
        if (outSkipped != NULL) {
            *outSkipped = skipped;
        }
        return -2;
    }

    if (outSkipped != NULL) {
        *outSkipped = skipped;
    }
    return loaded;
}

int saveDevicesToFile(const DeviceList *list, const char *filePath) {
    FILE *fp = fopen(filePath, "w");
    if (fp == NULL) {
        return -1;
    }

    for (int i = 0; i &lt; list-&gt;count; i++) {
        const Device *d = &amp;list-&gt;items[i];
        if (fprintf(fp, "%s|%s|%d|%d|%.2f&#92;n",
                    d-&gt;code, d-&gt;name, d-&gt;qtyTotal, d-&gt;qtyAvailable, d-&gt;unitFee) &lt; 0) {
            fclose(fp);
            return -2;
        }
    }

    if (fclose(fp) != 0) {
        return -3;
    }
    return list-&gt;count;
}</code></pre>

<h4>9. Menu driver &amp; build file: <code>labflow/main.c</code> and <code>labflow/Makefile</code></h4>
<pre><code class="language-c">#include "device.h"
#include "storage.h"

#include &lt;ctype.h&gt;
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

#define LINE_BUF 128

static int readLine(char *buf, int bufSize) {
    if (fgets(buf, bufSize, stdin) == NULL) {
        return 0;
    }
    int n = (int)strlen(buf);
    while (n &gt; 0 &amp;&amp; (buf[n - 1] == '&#92;n' || buf[n - 1] == '&#92;r')) {
        buf[n - 1] = '&#92;0';
        n--;
    }
    return 1;
}

static void trimInPlace(char *s) {
    int start = 0;
    while (s[start] != '&#92;0' &amp;&amp; isspace((unsigned char)s[start])) {
        start++;
    }
    int len = (int)strlen(s + start);
    while (len &gt; 0 &amp;&amp; isspace((unsigned char)s[start + len - 1])) {
        len--;
    }
    if (start &gt; 0 &amp;&amp; len &gt; 0) {
        memmove(s, s + start, (size_t)len);
    }
    s[len] = '&#92;0';
}

static void handleAdd(DeviceList *list) {
    char codeBuf[LINE_BUF] = "";
    char nameBuf[LINE_BUF] = "";
    char numBuf[LINE_BUF] = "";
    int qtyTotal = 0;
    double unitFee = 0.0;

    if (!readLine(codeBuf, (int)sizeof(codeBuf)) ||
        !readLine(nameBuf, (int)sizeof(nameBuf)) ||
        !readLine(numBuf, (int)sizeof(numBuf))) {
        printf("ERROR: Incomplete input.&#92;n");
        return;
    }

    if (sscanf(numBuf, "%d %lf", &amp;qtyTotal, &amp;unitFee) != 2) {
        printf("ERROR: Invalid quantity or fee.&#92;n");
        return;
    }

    int rc = listAdd(list, codeBuf, nameBuf, qtyTotal, unitFee);
    if (rc == 0) {
        const Device *added = &amp;list-&gt;items[list-&gt;count - 1];
        printf("ADDED: %s | %s (qty=%d, fee=%.2f)&#92;n",
               added-&gt;code, added-&gt;name, added-&gt;qtyTotal, added-&gt;unitFee);
    } else if (rc == -2) {
        char cleanCode[CODE_CAP] = "";
        normalizeCode(codeBuf, cleanCode, (int)sizeof(cleanCode));
        printf("ERROR: Duplicate code %s.&#92;n", cleanCode);
    } else if (rc == -3) {
        printf("ERROR: Out of memory.&#92;n");
    } else {
        printf("ERROR: Invalid device data.&#92;n");
    }
}

static void handleLoan(DeviceList *list) {
    char buf[LINE_BUF] = "";
    char mode = '&#92;0';
    char code[CODE_CAP] = "";
    int amount = 0;

    if (!readLine(buf, (int)sizeof(buf)) ||
        sscanf(buf, " %c %15s %d", &amp;mode, code, &amp;amount) != 3) {
        printf("ERROR: Expected '&lt;B|R&gt; &lt;code&gt; &lt;amount&gt;'.&#92;n");
        return;
    }

    mode = (char)toupper((unsigned char)mode);
    if (mode == 'B') {
        int idx = listBorrow(list, code, amount);
        if (idx &gt;= 0) {
            const Device *d = &amp;list-&gt;items[idx];
            printf("BORROWED: %s (-%d, avail=%d/%d)&#92;n",
                   d-&gt;code, amount, d-&gt;qtyAvailable, d-&gt;qtyTotal);
        } else if (idx == -2) {
            printf("ERROR: Device not found.&#92;n");
        } else if (idx == -3) {
            printf("ERROR: Not enough units available.&#92;n");
        } else {
            printf("ERROR: Invalid amount.&#92;n");
        }
    } else if (mode == 'R') {
        int idx = listReturn(list, code, amount);
        if (idx &gt;= 0) {
            const Device *d = &amp;list-&gt;items[idx];
            printf("RETURNED: %s (+%d, avail=%d/%d)&#92;n",
                   d-&gt;code, amount, d-&gt;qtyAvailable, d-&gt;qtyTotal);
        } else if (idx == -2) {
            printf("ERROR: Device not found.&#92;n");
        } else if (idx == -3) {
            printf("ERROR: Exceeds total units.&#92;n");
        } else {
            printf("ERROR: Invalid amount.&#92;n");
        }
    } else {
        printf("ERROR: Mode must be B or R.&#92;n");
    }
}

static void handleDelete(DeviceList *list) {
    char codeBuf[LINE_BUF] = "";
    if (!readLine(codeBuf, (int)sizeof(codeBuf))) {
        printf("ERROR: Missing code.&#92;n");
        return;
    }
    char cleanCode[CODE_CAP] = "";
    normalizeCode(codeBuf, cleanCode, (int)sizeof(cleanCode));

    int rc = listDeleteByCode(list, cleanCode);
    if (rc == 0) {
        printf("DELETED: %s&#92;n", cleanCode);
    } else if (rc == -2) {
        printf("ERROR: Device %s has active loans.&#92;n", cleanCode);
    } else {
        printf("ERROR: Device %s not found.&#92;n", cleanCode);
    }
}

static void handleSearch(const DeviceList *list) {
    char keyBuf[LINE_BUF] = "";
    if (!readLine(keyBuf, (int)sizeof(keyBuf))) {
        printf("MATCHES: 0&#92;n");
        return;
    }
    trimInPlace(keyBuf);
    listSearchAndPrint(list, keyBuf);
}

static void handleSort(DeviceList *list) {
    char buf[LINE_BUF] = "";
    int mode = 0;
    if (!readLine(buf, (int)sizeof(buf)) || sscanf(buf, "%d", &amp;mode) != 1) {
        printf("ERROR: Invalid sort mode.&#92;n");
        return;
    }
    if (mode == 1) {
        listSortByNameAsc(list);
        printf("SORTED: NAME_ASC&#92;n");
    } else if (mode == 2) {
        listSortByFeeDesc(list);
        printf("SORTED: FEE_DESC&#92;n");
    } else {
        printf("ERROR: Sort mode must be 1 or 2.&#92;n");
    }
}

int main(int argc, char *argv[]) {
    const char *dataPath = (argc &gt;= 2) ? argv[1] : "data/seed.dat";

    DeviceList list;
    listInit(&amp;list);

    int skipped = 0;
    int loaded = loadDevicesFromFile(&amp;list, dataPath, &amp;skipped);
    if (loaded &lt; 0) {
        printf("Starting with empty inventory (%s not found).&#92;n", dataPath);
    } else {
        printf("Loaded %d device(s) from %s (skipped %d).&#92;n", loaded, dataPath, skipped);
    }
    printf("Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]&#92;n");

    char line[LINE_BUF] = "";
    int running = 1;
    while (running) {
        if (!readLine(line, (int)sizeof(line))) {
            break;
        }
        trimInPlace(line);
        if (line[0] == '&#92;0') {
            continue;
        }

        int choice = -1;
        if (sscanf(line, "%d", &amp;choice) != 1) {
            printf("ERROR: Invalid menu choice.&#92;n");
            continue;
        }

        switch (choice) {
            case 1:
                listPrintTable(&amp;list);
                break;
            case 2:
                handleAdd(&amp;list);
                break;
            case 3:
                handleLoan(&amp;list);
                break;
            case 4:
                handleDelete(&amp;list);
                break;
            case 5:
                handleSearch(&amp;list);
                break;
            case 6:
                handleSort(&amp;list);
                break;
            case 7: {
                int saved = saveDevicesToFile(&amp;list, dataPath);
                if (saved &gt;= 0) {
                    printf("SAVED: %d device(s) to %s.&#92;n", saved, dataPath);
                } else {
                    printf("ERROR: Cannot save to %s.&#92;n", dataPath);
                }
                break;
            }
            case 0:
                running = 0;
                break;
            default:
                printf("ERROR: Unknown choice %d.&#92;n", choice);
                break;
        }
    }

    listFree(&amp;list);
    printf("Bye!&#92;n");
    return 0;
}</code></pre>
<pre><code class="language-makefile">CC ?= gcc
CFLAGS ?= -std=c11 -Wall -Wextra
TARGET = labflow
SRCS = main.c device.c storage.c
OBJS = $(SRCS:.c=.o)

all: $(TARGET)

$(TARGET): $(OBJS)
	$(CC) $(CFLAGS) -o $(TARGET) $(OBJS)

%.o: %.c device.h storage.h
	$(CC) $(CFLAGS) -c $&lt; -o $@

clean:
	rm -f $(OBJS) $(TARGET)</code></pre>

<h4>10. Full reference grader run (<code>bash cham.sh</code>)</h4>
<div class="out">=== PE q1 (pe/q1.c) ===
  [DAT]  q1-1 (hien)
  [DAT]  q1-2 (hien)
  [DAT]  q1-h1 (an)
  [DAT]  q1-h2 (an)
  [DAT]  q1-h3 (an)
  -&gt; q1: 5/5 test DAT (2.00 / 2.0 diem PE)
=== PE q2 (pe/q2.c) ===
  [DAT]  q2-1 (hien)
  [DAT]  q2-2 (hien)
  [DAT]  q2-h1 (an)
  [DAT]  q2-h2 (an)
  -&gt; q2: 4/4 test DAT (2.50 / 2.5 diem PE)
=== PE q3 (pe/q3.c) ===
  [DAT]  q3-1 (hien)
  [DAT]  q3-2 (hien)
  [DAT]  q3-h1 (an)
  [DAT]  q3-h2 (an)
  -&gt; q3: 4/4 test DAT (2.50 / 2.5 diem PE)
=== PE q4 (pe/q4.c) ===
  [DAT]  q4-1 (hien)
  [DAT]  q4-2 (hien)
  [DAT]  q4-h1 (an)
  [DAT]  q4-h2 (an)
  -&gt; q4: 4/4 test DAT (3.00 / 3.0 diem PE)
=== LABFLOW CONSOLE (labflow/) ===
  [DAT]  acc1-crud
  [DAT]  acc2-search-sort
  [DAT]  acc3-empty-edge
  [DAT]  acc3-reload
  [DAT]  acc4-dirty-load
----------------------------------------
DIEM PE MO PHONG: 10.00 / 10.00
KET QUA TONG: 22/22 test DAT</div>
<p><em>Architectural takeaway:</em> separating <code>device.c</code> (in-memory domain logic) from <code>storage.c</code> (disk persistence) and <code>main.c</code> (CLI I/O) gives every module high functional cohesion. Later, swapping text files for PostgreSQL only touches the storage layer while keeping domain rules intact.</p>
</details>

<h3>🚀 Extra challenge</h3>
<p>Once you hit <strong>22/22 tests green</strong> (and clean <code>SANITIZE=1</code>), copy <code>labflow/</code> to a separate practice folder (so your submission stays 100% compatible with <code>cham.sh</code>) and tackle these 3 production-style upgrades:</p>
<ol>
  <li><strong>Versioned file header (<code># version=1</code>) in <code>storage.c</code> (Ch. 9, 10):</strong> update <code>saveDevicesToFile</code> to write <code># version=1</code> on line 1 before the records, and update <code>loadDevicesFromFile</code> to skip comment lines starting with <code>'#'</code> <em>without</em> incrementing <code>skipped</code> — while still loading legacy headerless files like <code>data/seed.dat</code> cleanly.<br><strong>Done when:</strong> saving via option <code>7</code> produces line 1 <code># version=1</code> followed by <code>count</code> device rows; reloading that saved file prints <code>Loaded &lt;count&gt; device(s) ... (skipped 0).</code>; loading the original headerless <code>data/seed.dat</code> still reports <code>Loaded 4 device(s) ... (skipped 0).</code> with 0 ASan/UBSan errors.</li>
  <li><strong>RFC-4180 CSV export menu option <code>8</code> (Ch. 9, 10):</strong> add <code>int exportDevicesToCsv(const DeviceList *list, const char *csvPath)</code> in <code>storage.h</code>/<code>storage.c</code> and wire option <code>8</code> in <code>main.c</code> to read a destination path (e.g., <code>work/export.csv</code>). Write the header <code>code,name,qtyTotal,qtyAvailable,unitFee</code> and quote any field containing <code>','</code> or <code>'"'</code> (escaping internal <code>'"'</code> as <code>""</code>), checking <code>fopen</code>, <code>fprintf</code>, and <code>fclose</code> errors.<br><strong>Done when:</strong> adding a device whose name contains a comma (e.g., <code>Oscilloscope, Dual</code>) and running option <code>8</code> generates a valid CSV with <code>1 + count</code> lines where the comma-containing name is wrapped in <code>"..."</code>, compiles with 0 warnings under <code>-std=c11 -Wall -Wextra</code>, and leaks 0 bytes under <code>SANITIZE=1</code>.</li>
  <li><strong>Multi-keyword AND search in <code>listSearchAndPrint</code> (Ch. 7, 9):</strong> upgrade <code>listSearchAndPrint</code> so whitespace-separated keywords (e.g., <code>esp dev</code> or <code>sensor 003</code>) match a device only when <strong>every</strong> token appears in either <code>code</code> or <code>name</code> (case-insensitively), without mutating the input pointer or adding global variables. Single-keyword behavior must stay identical.<br><strong>Done when:</strong> searching <code>esp dev</code> on <code>seed.dat</code> returns <code>IOT-001</code> (<code>MATCHES: 1</code>), searching <code>esp uno</code> returns <code>MATCHES: 0</code>, and <code>bash cham.sh labflow</code> still passes <code>5/5</code> (including <code>acc2-search-sort</code>) under <code>SANITIZE=1</code>.</li>
</ol>

<h3>🎤 Defence questions</h3>
<p>In an oral capstone defence or a fresher technical interview (such as FPT Software OJT screening), examiners probe <strong>why</strong> you made each design choice rather than merely seeing passing tests. Practice answering all 10 questions concisely:</p>
<ol>
  <li><strong>In Q1, why does <code>double hours = (double)(minutes / 60);</code> produce the wrong answer? (Ch. 2–3)</strong><br><em>Sample answer:</em> The parenthesized <code>minutes / 60</code> performs integer division first (e.g., <code>150 / 60 = 2</code>) and only then converts <code>2</code> to <code>2.00</code>. You must cast before dividing: <code>(double)minutes / 60.0</code>.</li>
  <li><strong>In Q2, why wait until <code>validCount == 0</code> to set <code>minVal</code> and <code>maxVal</code> instead of initializing both to <code>0</code>? (Ch. 4)</strong><br><em>Sample answer:</em> If all valid sensor readings are negative (like <code>-29 -7 -19 -3</code> in <code>q2-2</code>), starting <code>maxVal = 0</code> leaves <code>0</code> as the maximum even though <code>0</code> was never a valid reading.</li>
  <li><strong>How do functional cohesion and data coupling show up in your PE and LabFlow code? (Ch. 5)</strong><br><em>Sample answer:</em> Each function performs one clear verb (e.g., <code>isPrime</code> only tests primality without mixing in <code>printf</code>) and communicates solely via parameters and return values, with zero global variables.</li>
  <li><strong>In <code>listReserve</code>, why capture <code>realloc</code> in a temporary pointer <code>Device *tmp</code> instead of writing <code>list-&gt;items = realloc(...)</code>? (Ch. 6, Advanced N2)</strong><br><em>Sample answer:</em> If <code>realloc</code> fails, it returns <code>NULL</code> while leaving the original allocation intact. Overwriting <code>list-&gt;items</code> directly destroys the only reference to the old block, leaking all existing data until the process exits.</li>
  <li><strong>Why cast characters to <code>(unsigned char)</code> before calling <code>isspace</code>, <code>toupper</code>, or <code>tolower</code>? (Ch. 7, 9)</strong><br><em>Sample answer:</em> Standard C requires <code>&lt;ctype.h&gt;</code> arguments to be representable as <code>unsigned char</code> or equal to <code>EOF</code>. When plain <code>char</code> is signed, non-ASCII bytes (&gt;= 128) promote to negative <code>int</code> values, causing undefined behavior unless cast to <code>(unsigned char)</code>.</li>
  <li><strong>Why must <code>selectionSortAsc(int *arr, int n)</code> accept <code>n</code> instead of computing <code>sizeof(arr) / sizeof(arr[0])</code> inside the function? (Ch. 8)</strong><br><em>Sample answer:</em> An array parameter decays to a pointer to its first element. Inside the function, <code>sizeof(arr)</code> returns the pointer size (8 bytes on 64-bit, 4 on 32-bit), not the array byte length.</li>
  <li><strong>Why does <code>normalizeName</code> turn every <code>'|'</code> character into a space? (Ch. 9–10, security)</strong><br><em>Sample answer:</em> LabFlow persists records as pipe-delimited text. Allowing raw <code>'|'</code> inside a device name breaks column parsing on reload (delimiter injection, the same class of bug as CSV/log injection in web services).</li>
  <li><strong>Explain exactly why Minh's <code>while (!feof(fp))</code> caused <code>skipped 1</code> on a valid 4-line <code>seed.dat</code>. (Ch. 10)</strong><br><em>Sample answer:</em> After reading line 4 (<code>SEN-003</code>), <code>feof(fp)</code> is still false until a read actually hits EOF. The loop enters a 5th iteration where <code>fgets</code> fails and leaves the old <code>line</code> buffer unchanged; ignoring <code>fgets</code>'s return value reparses <code>SEN-003</code>, which fails duplicate validation (<code>-2</code>) and increments <code>skipped</code>.</li>
  <li><strong>What does a header guard (<code>#ifndef LABFLOW_DEVICE_H</code>) prevent, and what breaks if you put a non-<code>static</code> function body in a <code>.h</code> file? (Advanced N4)</strong><br><em>Sample answer:</em> The guard stops the preprocessor from expanding the same header twice in one translation unit (e.g., <code>main.c</code> includes both <code>device.h</code> and <code>storage.h</code>, which also includes <code>device.h</code>), avoiding duplicate struct definitions. Putting a non-<code>static</code> function body in a header included by multiple <code>.c</code> files causes linker <code>multiple definition</code> / <code>duplicate symbol</code> errors.</li>
  <li><strong>If your specialization is Node.js or Spring Boot, how does this C capstone help at work and in interviews?</strong><br><em>Sample answer:</em> It builds concrete intuition for Stack vs. Heap allocation (why GC exists and why object references mutate shared state), resource leaks (unclosed files/connections exhausting Linux file descriptors on a VPS), and lays the exact foundation for <a href="/courses/data-structures-and-algorithms">CSD201 (DSA)</a>, <a href="/courses/operating-systems-for-developers">Operating Systems</a>, and LabFlow IoT firmware.</li>
</ol>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Practical Exam (PE)</span><span class="v">An 85-minute machine-graded C coding exam worth 30% of PRF192's in-course grade, testing CLO2–CLO8 by exact stdout comparison.</span></div>
  <div class="kv"><span class="k">Sentinel value</span><span class="v">A special marker value terminating an input stream (such as <code>0</code> in Q2) when the item count is unknown beforehand.</span></div>
  <div class="kv"><span class="k">Dynamic array</span><span class="v">A Heap-allocated array tracked by <code>count</code> and <code>capacity</code> that grows on demand via <code>realloc</code>.</span></div>
  <div class="kv"><span class="k">Header guard</span><span class="v">An <code>#ifndef</code> / <code>#define</code> / <code>#endif</code> preprocessor wrapper preventing duplicate declarations within a single translation unit.</span></div>
  <div class="kv"><span class="k">Acceptance test</span><span class="v">An end-to-end verification scenario confirming that the compiled program satisfies functional and edge-case specifications.</span></div>
  <div class="kv"><span class="k">AddressSanitizer (ASan)</span><span class="v">Runtime instrumentation enabled via <code>-fsanitize=address</code> that immediately flags heap overflows, use-after-free, and invalid accesses.</span></div>
  <div class="kv"><span class="k">Delimiter injection</span><span class="v">Data corruption caused when user input embeds a file's column separator (such as <code>'|'</code>), shifting fields when reloaded.</span></div>
  <div class="kv"><span class="k">Makefile</span><span class="v">A build specification processed by <code>make</code> to compile each <code>.c</code> unit into <code>.o</code> objects and link multi-file projects in one command.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>This capstone covers all 10 chapters of PRF192 plus Advanced N1–N4 through <strong>Part A (85-minute simulated PE Q1–Q4, 17 visible/hidden tests)</strong> and <strong>Part B (multi-file LabFlow Console + <code>Makefile</code>, 5 acceptance scenarios)</strong>.</li>
  <li>PE exam discipline: verify exact spacing and edge cases first, keep every file compiling before expanding, and maintain zero <code>-Wall -Wextra</code> warnings.</li>
  <li>Production C habits: zero global variables, safe <code>fgets</code> + <code>sscanf</code> line parsing, <code>realloc</code> via temporary pointer <code>tmp</code>, sanitizing delimiters like <code>'|'</code>, checking <code>fp == NULL</code>, avoiding <code>while (!feof(fp))</code>, and checking <code>fclose(fp)</code>.</li>
  <li>Reinforce speed with <a href="/code-lab/c?ref=%2Fcourses%2Fprogramming-fundamentals%2Flearn&amp;reflabel=PRF192%20%E2%80%94%20C%C6%A1%20s%E1%BB%9F%20l%E1%BA%ADp%20tr%C3%ACnh">Code Lab C</a> (<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-workshop1">Workshop 1</a> – <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-workshop5">Workshop 5</a> and <a href="/code-lab/c?ref=%2Fcourses%2Fprogramming-fundamentals%2Flearn&amp;reflabel=PRF192%20%E2%80%94%20C%C6%A1%20s%E1%BB%9F%20l%E1%BA%ADp%20tr%C3%ACnh#module-579">System Programming module</a>), then review <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-on-tap-cuoi-ky">Final Review</a> and <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-final-exam-fe">FE — Final Multiple-Choice Exam</a>.</li>
  <li>Next steps after PRF192: carry pointer and modular thinking directly into <a href="/courses/data-structures-and-algorithms">CSD201 (Data Structures &amp; Algorithms)</a>, <a href="/courses/nhung-iot-chuyen-sau">Embedded &amp; IoT</a>, and the <a href="/roadmap/backend">Backend Developer roadmap</a>.</li>
</ul>

<a class="link-card" href="https://en.cppreference.com/w/c" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">cppreference — C Language &amp; Standard Library (C11)</span><span class="lc-sub">Official reference for ISO C11 syntax, <code>stdio.h</code>, <code>stdlib.h</code>, <code>string.h</code>, and <code>ctype.h</code> semantics for PE and projects.</span></span>
</a>
<a class="link-card" href="https://en.cppreference.com/w/c/memory" target="_blank" rel="noopener">
  <span class="lc-ico">🧠</span>
  <span class="lc-body"><span class="lc-title">cppreference — Dynamic Memory Management (malloc, realloc, free)</span><span class="lc-sub">Authoritative contract for <code>realloc</code> failure handling and safe Heap lifecycle management in <code>DeviceList</code>.</span></span>
</a>
<a class="link-card" href="https://gcc.gnu.org/onlinedocs/gcc/Warning-Options.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GCC Manual — Warning Options (-Wall, -Wextra)</span><span class="lc-sub">Reference for compiler warnings enabled by <code>-Wall -Wextra</code> to catch bugs at compile time before running tests.</span></span>
</a>
<a class="link-card" href="https://clang.llvm.org/docs/AddressSanitizer.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">Clang Documentation — AddressSanitizer (ASan)</span><span class="lc-sub">Guide to diagnosing heap overflows and use-after-free reports with <code>-fsanitize=address</code> in <code>SANITIZE=1</code> mode.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Dự án cuối khoá · Tổng hợp PRF192 · PE mô phỏng 85 phút + LabFlow Console</span>
<h2>Đề PE mô phỏng 85 phút và dự án quản lý thiết bị LabFlow Console bằng C chuẩn C11</h2>
<p class="lead">Bạn vừa hoàn thành 10 chương lý thuyết và 10 bài lab của môn Cơ sở lập trình bằng C (PRF192). Dự án cuối khoá này gộp cả hai thử thách quan trọng nhất trước khi bạn bước vào phòng thi và các môn học kỳ sau: một <strong>đề PE mô phỏng 85 phút</strong> chấm máy từng ký tự (Q1–Q4, CLO2–CLO8) và một <strong>chương trình console nhiều tệp LabFlow</strong> hoàn chỉnh (mảng struct cấp phát động, chuẩn hoá chuỗi, lưu/đọc tệp tin, Makefile, kèm sự cố thực tế phải tự chẩn đoán).</p>

<h3>🎬 Bối cảnh</h3>
<p>Theo <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-dieu-kien-qua-mon">Điều kiện qua môn &amp; cấu trúc điểm</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-final-exam-pe">PE — Thi thực hành (85 phút, 30%, CLO2–CLO8)</a>, kỳ thi thực hành PE chiếm tới <strong>30% điểm môn</strong> (cột điểm quá trình, chấm theo kết quả in ra, điểm 0 là trượt môn dù các cột khác cao). Bên cạnh đó, cột Assignment (15%, CLO2–CLO9) và bài tập lớn ở các môn nối tiếp như <a href="/courses/data-structures-and-algorithms">CSD201 (Cấu trúc dữ liệu &amp; Giải thuật)</a>, <a href="/courses/nhung-iot-chuyen-sau">Lập trình nhúng &amp; IoT</a> hay <a href="/courses/operating-systems-for-developers">Hệ điều hành</a> đòi hỏi bạn không chỉ giải bài lẻ trong 1 tệp <code>.c</code> mà còn phải tổ chức được chương trình nhiều tệp <code>.c</code>/<code>.h</code>, quản lý bộ nhớ Heap an toàn và lưu dữ liệu bền vững xuống ổ đĩa.</p>

<div class="callout warn"><p><strong>Lưu ý trung thực về khuôn đề PE:</strong> Phần A của bài này là <strong>đề PE mô phỏng</strong> được xây dựng bám sát chuẩn đầu ra CLO2–CLO8 và nguyên tắc chấm máy đầu ra trong bài <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-final-exam-pe">PE — Thi thực hành</a>, <strong>không phải</strong> đề thi thật bị rò rỉ và không khẳng định chi tiết phần mềm thi của trường. Toàn bộ dữ liệu và bài toán nối tiếp mạch dự án <strong>LabFlow</strong> (hệ thống quản lý phòng lab &amp; mượn thiết bị IoT xuyên suốt <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-1">Lab 1</a> đến <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-10">Lab 10</a>), hoàn toàn mới và không lặp lại đề <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-workshop1">Workshop 1</a>–<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-workshop5">Workshop 5</a>.</p></div>

<p>Để dễ hình dung bốn cơ chế khó nhất cùng lúc xuất hiện trong dự án cuối khoá này, hãy gắn chúng với <strong>liên tưởng đời thường</strong>:</p>
<ul>
  <li><strong>Mảng động <code>DeviceList</code> trên Heap (<code>malloc</code>/<code>realloc</code>/<code>free</code>):</strong> giống như thuê thêm dãy tủ gửi đồ ở nhà kho. Lúc mới mở kho chỉ có 4 ngăn; khi thiết bị thứ 5 tới, bạn gọi <code>realloc</code> thuê dãy 8 ngăn mới qua tờ biên nhận tạm (<code>tmp</code>), chuyển đồ sang rồi mới trả dãy cũ; đóng kho phải gọi <code>free</code> trả lại toàn bộ tủ để không tốn tiền thuê ngầm (rò rỉ bộ nhớ — <em>memory leak</em>).</li>
  <li><strong>Tệp văn bản <code>FILE *</code> trên đĩa:</strong> giống cuốn sổ kiểm kê đặt trên kệ. RAM giống bảng trắng trong phòng họp — tắt điện (thoát chương trình) là sạch trơn; cuốn sổ trên đĩa giúp mở chương trình ngày hôm sau vẫn thấy đúng số lượng thiết bị đang cho sinh viên mượn.</li>
  <li><strong>Tách tệp <code>.h</code> và <code>.c</code> (header và source):</strong> tệp <code>.h</code> là tờ <em>thực đơn</em> (khai báo có những món/hàm nào, struct gồm trường gì), còn tệp <code>.c</code> là <em>gian bếp</em> thực hiện chi tiết. Nhờ vậy <code>main.c</code> gọi được hàm kho mà không cần nhét 500 dòng vào một tệp.</li>
  <li><strong><code>Makefile</code>:</strong> giống nút bấm quy trình pha chế tự động — gõ một lệnh <code>make</code> là máy tự biết tệp nào vừa sửa cần biên dịch lại rồi nối thành tệp chạy <code>labflow</code>.</li>
</ul>

<div class="note-ct"><p><strong>Kết nối sự cố thật ở cuongthai.com:</strong> Ngày <strong>18/08/2026</strong>, một bản dựng ảnh Docker backend của cuongthai.com báo <em>build xanh</em> nhưng thực ra dùng nhầm nền Alpine/musl cho engine Prisma glibc khiến API chết 502 khoảng 7 phút — bài học xương máu là <strong>"biên dịch xanh không có nghĩa là chạy đúng"</strong>. Ở <strong>Mốc 6</strong> của dự án này, bạn sẽ gặp đúng kịch bản đó: tệp <code>labflow/storage.c</code> của đồng đội Minh biên dịch 0 lỗi, 0 cảnh báo nhưng vừa chạy kiểm thử nghiệm thu đã đếm sai dữ liệu và sập (<code>SIGSEGV</code>). Ngoài ra, sự cố ngày <strong>10/10/2026</strong> (chạy test đụng dữ liệu thật) cũng là lý do máy chấm <code>cham.sh</code> luôn sao chép <code>data/seed.dat</code> sang thư mục tạm <code>work/</code> trước khi thử nghiệm, không bao giờ ghi đè tệp gốc.</p></div>

<h3>📋 Đặc tả yêu cầu</h3>
<p>Dự án gồm hai phần bắt buộc. Mọi yêu cầu đều ghi rõ chương nền để bạn mở lại ôn ngay khi cần.</p>

<h4>Phần A — Đề PE mô phỏng 85 phút (<code>pe/q1.c</code> – <code>pe/q4.c</code>, CLO2–CLO8)</h4>
<p>Mỗi câu là một chương trình C độc lập, đọc dữ liệu từ đầu vào chuẩn (<code>stdin</code>), in kết quả chính xác từng khoảng trắng và ký tự xuống dòng ra đầu ra chuẩn (<code>stdout</code>). Lưu ý khi chạy tay bằng bàn phím, màn hình sẽ hiện cả chữ bạn gõ xen giữa kết quả; khi máy chấm chuyển hướng <code>&lt; tep.in</code>, chỉ phần <code>printf</code> của chương trình được ghi ra để so <code>diff</code>.</p>

<p><strong>Câu Q1 — Tính phí phòng lab LabFlow (Chương 2, 3, 4 · 2.0 điểm PE · CLO2, CLO3):</strong> ôn tại <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-2">Lab 2</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-3">Lab 3</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-4">Lab 4</a>.</p>
<ul>
  <li><strong>Đầu vào:</strong> một dòng gồm <code>roomType</code> (ký tự), <code>minutes</code> (số nguyên), <code>members</code> (số nguyên).</li>
  <li><strong>Quy tắc kiểm tra hợp lệ:</strong> <code>roomType</code> thuộc <code>'A'/'a'</code> (đơn giá <code>40.0</code> nghìn/giờ), <code>'B'/'b'</code> (<code>65.0</code>), <code>'C'/'c'</code> (<code>120.0</code>); đồng thời <code>1 &lt;= minutes &lt;= 600</code> và <code>1 &lt;= members &lt;= 50</code>. Nếu đọc thiếu 3 giá trị hoặc vi phạm bất kỳ điều kiện nào, in đúng một dòng <code>INVALID</code> rồi kết thúc với mã trả về <code>0</code>.</li>
  <li><strong>Công thức (thứ tự tính bắt buộc trên kiểu <code>double</code>):</strong> tính <code>hours = (double)minutes / 60.0</code> <em>trước</em>, sau đó tính <code>rawFee = hourlyRate * hours</code>; nếu <code>minutes &gt;= 180</code> thì giảm 10% (<code>finalFee = rawFee * 0.90</code>), ngược lại giữ nguyên <code>rawFee</code>; cuối cùng tính <code>perMember = finalFee / (double)members</code>. Hãy giữ đúng thứ tự này vì máy chấm so khớp từng ký tự, còn các biểu thức số thực tương đương toán học (như <code>hourlyRate * minutes / 60.0</code> so với <code>hourlyRate * hours</code>) có thể lệch 1 ULP ở ca biên sát ngưỡng (lưu ý thêm là 5 ca test trong <code>pe/tests/q1-*</code> đều cách xa ngưỡng <code>80.0</code> và <code>200.0</code>). Xếp mức (<code>TIER</code>): <code>finalFee &gt;= 200.0</code> → <code>HIGH</code>; <code>finalFee &gt;= 80.0</code> → <code>MEDIUM</code>; còn lại → <code>LOW</code>.</li>
  <li><strong>Đầu ra chính xác:</strong> 4 dòng <code>HOURS</code>, <code>TOTAL</code>, <code>PER_MEMBER</code> (đều <code>%.2f</code>) và <code>TIER</code>.</li>
</ul>
<p><strong>Ví dụ chạy thật Q1 (<code>pe/tests/q1-1.in</code>) — Dữ liệu vào:</strong></p>
<pre><code class="language-text">B 150 5</code></pre>
<p><strong>Output mong đợi của Q1:</strong></p>
<div class="out">HOURS: 2.50
TOTAL: 162.50
PER_MEMBER: 32.50
TIER: MEDIUM</div>

<p><strong>Câu Q2 — Phân tích luồng cảm biến IoT kết thúc bằng giá trị canh <code>0</code> (Chương 4, 5, 7 · 2.5 điểm PE · CLO3, CLO4, CLO6):</strong> ôn tại <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-5">Lab 5</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-7">Lab 7</a>.</p>
<ul>
  <li><strong>Đầu vào:</strong> dãy số nguyên cách nhau bởi khoảng trắng, dừng ngay khi gặp số <code>0</code> (giá trị canh — <em>sentinel</em>; số <code>0</code> không được tính là dữ liệu) hoặc khi hết luồng (<code>EOF</code>).</li>
  <li><strong>Yêu cầu tách hàm (không dùng biến toàn cục):</strong> bắt buộc khai báo nguyên mẫu (<em>prototype</em>) trên <code>main</code> và cài đặt 3 hàm có độ gắn kết chức năng cao (<em>functional cohesion</em>): <code>int isValidReading(int x)</code> (hợp lệ khi <code>-500 &lt;= x &lt;= 500</code> và <code>x != 0</code>), <code>int isPrime(int x)</code> (số nguyên tố <code>&gt;= 2</code>; số âm và <code>1</code> trả <code>0</code>), và <code>int sumDigits(int x)</code> (tổng chữ số thập phân của <code>abs(x)</code> dùng <code>&lt;stdlib.h&gt;</code>).</li>
  <li><strong>Xử lý:</strong> mẫu ngoài miền <code>[-500, 500]</code> tăng biến đếm <code>REJECTED</code>. Với các mẫu hợp lệ: tính <code>VALID</code>, <code>MIN</code>, <code>MAX</code> (bắt buộc khởi tạo từ mẫu hợp lệ đầu tiên — bộ test có ca toàn số âm!), trung bình <code>AVG</code> (<code>%.2f</code>), số lượng số nguyên tố <code>PRIME_COUNT</code>, và giá trị có <code>sumDigits(x)</code> lớn nhất <code>MAX_DSUM_VAL</code> (nếu bằng nhau thì giữ giá trị xuất hiện <em>đầu tiên</em>).</li>
  <li><strong>Ca biên:</strong> nếu <code>VALID == 0</code>, in 3 dòng: <code>VALID: 0</code>, <code>REJECTED: &lt;r&gt;</code>, <code>NO_VALID_DATA</code>.</li>
</ul>
<p><strong>Ví dụ chạy thật Q2 (<code>pe/tests/q2-1.in</code>) — Dữ liệu vào:</strong></p>
<pre><code class="language-text">17 29 -14 999 4 19 0</code></pre>
<p><strong>Output mong đợi của Q2:</strong></p>
<div class="out">VALID: 5
REJECTED: 1
MIN: -14
MAX: 29
AVG: 11.00
PRIME_COUNT: 3
MAX_DSUM_VAL: 29 (11)</div>

<p><strong>Câu Q3 — Cấp phát động, sắp xếp chọn, lọc trùng và tìm nhị phân mã tài sản (Chương 6, 8 · 2.5 điểm PE · CLO5, CLO7):</strong> ôn tại <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-6">Lab 6</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-8">Lab 8</a>.</p>
<ul>
  <li><strong>Đầu vào:</strong> dòng 1 là số nguyên <code>n</code>; nếu <code>n &lt;= 0</code> in đúng <code>EMPTY</code> rồi thoát <code>0</code>. Dòng 2 là <code>n</code> mã tài sản (kiểu <code>int</code>, có thể âm hoặc trùng nhau). Dòng 3 là mã cần tìm <code>target</code>.</li>
  <li><strong>Ràng buộc bộ nhớ &amp; hàm:</strong> cấp phát mảng <code>n</code> phần tử trên Heap bằng <code>malloc</code> (kiểm tra <code>NULL</code>, giải phóng bằng <code>free</code> và gán <code>= NULL</code> trước khi thoát). Viết 4 hàm dùng con trỏ: <code>swapInt(int *a, int *b)</code>, <code>selectionSortAsc(int *arr, int n)</code>, <code>deduplicateSorted(int *arr, int n)</code> (nén mảng đã sắp xếp tại chỗ và trả về số phần tử duy nhất <code>u</code>), <code>binarySearch(const int *arr, int n, int target)</code> (trả chỉ số <code>0..u-1</code> hoặc <code>-1</code>).</li>
  <li><strong>Đầu ra chính xác:</strong> <code>UNIQUE_COUNT</code>, <code>SORTED</code> (các giá trị duy nhất tăng dần, cách nhau 1 dấu cách, <strong>không</strong> có dấu cách thừa ở cuối dòng), <code>TARGET_INDEX</code>, và <code>MEDIAN</code> (trung vị của mảng đã lọc trùng, định dạng <code>%.2f</code>: nếu <code>u</code> lẻ là phần tử giữa <code>arr[u/2]</code>, nếu <code>u</code> chẵn là trung bình cộng hai phần tử giữa).</li>
</ul>
<p><strong>Ví dụ chạy thật Q3 (<code>pe/tests/q3-1.in</code>) — Dữ liệu vào:</strong></p>
<pre><code class="language-text">7
305 102 450 102 208 305 150
208</code></pre>
<p><strong>Output mong đợi của Q3:</strong></p>
<div class="out">UNIQUE_COUNT: 5
SORTED: 102 150 208 305 450
TARGET_INDEX: 2
MEDIAN: 208.00</div>

<p><strong>Câu Q4 — Chuẩn hoá nhãn thiết bị và tìm từ khoá không phân biệt hoa/thường (Chương 7, 9 · 3.0 điểm PE · CLO6, CLO8):</strong> ôn tại <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-7">Lab 7</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-9">Lab 9</a>.</p>
<ul>
  <li><strong>Đầu vào:</strong> dòng 1 là chuỗi nhãn thô (tối đa 120 ký tự, có thể chứa dấu cách thừa, ký tự Tab <code>&#92;t</code>, lẫn hoa/thường), dòng 2 là từ khoá cần tìm (tối đa 40 ký tự). Đọc cả hai dòng bằng <code>fgets</code> và cắt sạch cả <code>&#92;r</code> lẫn <code>&#92;n</code> cuối dòng (để chạy giống hệt nhau trên Windows và macOS/Linux).</li>
  <li><strong>Quy tắc chuẩn hoá:</strong> cắt khoảng trắng đầu/cuối của từ khoá <code>key</code>. Với chuỗi nhãn thô <code>raw</code>, hàm <code>normalizeTitle</code> bỏ mọi khoảng trắng (<code>isspace((unsigned char)ch)</code>) đầu/cuối, gộp chuỗi khoảng trắng giữa các từ thành đúng <strong>1 dấu cách</strong>, viết <code>Title Case</code> cho từng từ (ký tự đầu từ dùng <code>toupper</code>, các ký tự còn lại trong từ dùng <code>tolower</code>) và luôn kết thúc bằng <code>'&#92;0'</code>.</li>
  <li><strong>Tìm kiếm &amp; đầu ra:</strong> nếu sau chuẩn hoá chuỗi rỗng, in <code>NORMALIZED: &lt;EMPTY&gt;</code>, <code>WORDS: 0</code>, <code>LEN: 0</code>, <code>MATCH_POS: -1</code>. Ngược lại in chuỗi chuẩn hoá, số từ, độ dài <code>strlen</code> và vị trí xuất hiện đầu tiên (chỉ số từ <code>0</code>, hoặc <code>-1</code> nếu không thấy / từ khoá rỗng) của <code>key</code> trong chuỗi đã chuẩn hoá (không phân biệt hoa/thường).</li>
</ul>
<p><strong>Ví dụ chạy thật Q4 (<code>pe/tests/q4-1.in</code>) — Dữ liệu vào:</strong></p>
<pre><code class="language-text">   esp32   s3   DEV-kit   
dev-kit</code></pre>
<p><strong>Output mong đợi của Q4:</strong></p>
<div class="out">NORMALIZED: Esp32 S3 Dev-kit
WORDS: 3
LEN: 16
MATCH_POS: 9</div>

<h4>Phần B — Bài tập lớn 1–2 tuần: LabFlow Inventory Console (<code>labflow/</code>, Chương 5–10 + Nâng cao N1–N4)</h4>
<p>Xây dựng ứng dụng dòng lệnh quản lý kho thiết bị phòng lab cho nhân viên quản lý phòng máy (<em>lab technician</em>), nối tiếp các bài thực hành ở <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-8">Lab 8</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-9">Lab 9</a>, <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-lab-10">Lab 10</a> và bài <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-n4-1-du-an-c">N4.1 — Nhiều file, header guard &amp; Makefile</a>.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Giao diện CLI (<code>main.c</code>)</span><span class="lz-v">Nhận đường dẫn tệp dữ liệu qua <code>argv[1]</code> (mặc định <code>data/seed.dat</code>), đọc lệnh theo từng dòng an toàn bằng <code>fgets</code> + <code>sscanf</code>, điều phối menu <code>0..7</code> và gọi <code>listFree</code> trước khi thoát (Chương 4, 5, 7).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Nghiệp vụ &amp; RAM Heap (<code>device.h</code>, <code>device.c</code>)</span><span class="lz-v">Cấu trúc <code>Device</code> và mảng động <code>DeviceList</code> tự nhân đôi sức chứa (<code>0 → 4 → 8 → …</code>) bằng <code>realloc</code> qua con trỏ tạm <code>tmp</code>; chuẩn hoá mã/tên chống chèn dấu <code>|</code>; thêm, mượn/trả, xoá có chốt chặn, tìm kiếm không phân biệt hoa/thường và sắp xếp chọn (Chương 6, 8, 9).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Lưu trữ đĩa (<code>storage.h</code>, <code>storage.c</code>)</span><span class="lz-v">Đọc/ghi tệp văn bản phân cách dấu <code>|</code> dạng <code>code|name|qtyTotal|qtyAvailable|unitFee</code>; khởi động êm khi chưa có tệp, bỏ qua dòng hỏng/trùng/sai ràng buộc và kiểm tra đủ lỗi <code>fopen</code>/<code>fprintf</code>/<code>fclose</code> (Chương 10).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Đóng gói &amp; kiểm chứng (<code>Makefile</code>, <code>cham.sh</code>)</span><span class="lz-v">Header guard <code>#ifndef</code> chống nạp trùng, biên dịch riêng từng <code>.o</code> với <code>-std=c11 -Wall -Wextra</code>, kiểm thử nghiệm thu tự động 5 kịch bản và chế độ quét lỗi bộ nhớ <code>SANITIZE=1</code> (Nâng cao N1, N2, N4).</span></div>
</div>

<ul>
  <li><strong>FR1 — Khởi động &amp; nạp tệp (Chương 10):</strong> nếu tệp tồn tại, nạp từng dòng hợp lệ và in <code>Loaded &lt;n&gt; device(s) from &lt;path&gt; (skipped &lt;s&gt;).</code>; nếu tệp chưa tồn tại, <strong>không được sập</strong> mà in <code>Starting with empty inventory (&lt;path&gt; not found).</code>. Bỏ qua dòng thiếu cột, dòng có <code>qtyAvailable &gt; qtyTotal</code> hoặc trùng mã.</li>
  <li><strong>FR2 — Liệt kê bảng tồn kho (mục <code>1</code> · Chương 7, 8):</strong> in bảng canh cột <code>%-10s | %-28s | %4d/%4d | %7.2f</code> kèm dòng tổng hợp <code>TOTAL_DEVICES</code>, <code>TOTAL_UNITS</code>, <code>AVAILABLE_UNITS</code> (hoặc <code>Inventory is empty.</code> khi rỗng).</li>
  <li><strong>FR3 — Thêm thiết bị mới (mục <code>2</code> · Chương 6, 8, 9):</strong> chuẩn hoá mã thành CHỮ HOA bỏ khoảng trắng và ký tự <code>|</code>; chuẩn hoá tên theo <code>Title Case</code> (biến <code>|</code> thành dấu cách để không làm vỡ định dạng lưu tệp); trả <code>0</code> khi thành công, chặn dữ liệu sai (<code>-1</code>), trùng mã (<code>-2</code>) hoặc thiếu bộ nhớ (<code>-3</code>); tự mở rộng mảng Heap bằng <code>listReserve</code> (quy ước trả <code>1</code> nếu đủ chỗ/mở rộng được, trả <code>0</code> nếu <code>realloc</code> hỏng).</li>
  <li><strong>FR4 — Mượn / Trả thiết bị (mục <code>3</code> · Chương 4, 8):</strong> cú pháp <code>&lt;B|R&gt; &lt;code&gt; &lt;amount&gt;</code>. Mượn (<code>B</code>) chặn khi vượt <code>qtyAvailable</code>; Trả (<code>R</code>) chặn khi vượt <code>qtyTotal</code>. Cả <code>listBorrow</code> và <code>listReturn</code> khi thành công đều phải trả về <strong>chỉ số phần tử <code>idx &gt;= 0</code></strong> (để <code>main.c</code> in dòng cập nhật), và trả mã âm (<code>-1</code>/<code>-2</code>/<code>-3</code>) khi lỗi.</li>
  <li><strong>FR5 — Xoá thiết bị có luật nghiệp vụ (mục <code>4</code> · Chương 8):</strong> cấm xoá nếu thiết bị đang có sinh viên mượn (<code>qtyAvailable &lt; qtyTotal</code> → trả <code>-2</code>, in lỗi <code>has active loans</code>); khi hợp lệ thì dồn trái các phần tử sau, giảm <code>count</code> và trả <code>0</code> (hoặc <code>-1</code> nếu không tìm thấy).</li>
  <li><strong>FR6 — Tìm kiếm &amp; Sắp xếp hai chế độ (mục <code>5</code>, <code>6</code> · Chương 8, 9):</strong> tìm chuỗi con không phân biệt hoa/thường trên cả <code>code</code> lẫn <code>name</code>; sắp xếp chọn chế độ <code>1</code> (tên A–Z không phân biệt hoa/thường, hoà theo <code>code</code> tăng dần) và chế độ <code>2</code> (phí thuê giảm dần, hoà theo <code>code</code> tăng dần).</li>
  <li><strong>FR7 — Lưu tệp bền vững &amp; thoát sạch (mục <code>7</code>, <code>0</code> · Chương 6, 10):</strong> ghi toàn bộ danh sách xuống <code>dataPath</code>, kiểm lỗi <code>fprintf</code> và <code>fclose</code>; khi chọn <code>0</code> hoặc gặp <code>EOF</code> thì giải phóng toàn bộ bộ nhớ Heap bằng <code>listFree</code> rồi in <code>Bye!</code>.</li>
  <li><strong>Yêu cầu phi chức năng (NFR · Nâng cao N1–N4):</strong> 0 biến toàn cục; biên dịch sạch với <code>-std=c11 -Wall -Wextra</code> (0 lỗi, 0 cảnh báo); không dùng hàm bị bỏ hoặc phụ thuộc Windows (<code>gets</code>, <code>fflush(stdin)</code>, <code>conio.h</code>, <code>system("pause")</code>, <code>%zu</code>, <code>%lld</code>); chạy sạch dưới AddressSanitizer + UBSan (trên macOS/Linux/WSL).</li>
</ul>

<h3>⏱ Thể thức làm bài</h3>
<p>Bạn có thể dùng chính dự án này theo <strong>hai thể thức</strong> bổ trợ nhau — trước tiên diễn tập áp lực phòng thi PE 85 phút, sau đó hoàn thiện bản sản phẩm console nhiều tệp trong 1–2 tuần.</p>

<table>
  <thead>
    <tr><th>Thể thức</th><th>Thời lượng</th><th>Phạm vi tệp</th><th>Luật chơi &amp; mục tiêu tối thiểu để qua</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Thể thức 1 — Thi thử PE có giờ</strong></td><td><strong>85 phút</strong> liên tục (bấm đồng hồ)</td><td>Chỉ <code>pe/q1.c</code> – <code>pe/q4.c</code></td><td>Không mở gợi ý/lời giải, không nhờ AI viết hộ. Phân bổ 85 phút thống nhất (khớp sơ đồ 4 bước bên dưới): đọc đề (5 phút) → code Q1 (12 phút) + Q2 (18 phút) + Q3 (22 phút) + Q4 (18 phút) = 70 phút → chấm máy (5 phút) → rà cảnh báo &amp; bộ nhớ (5 phút). <strong>Mức qua:</strong> biên dịch sạch cả 4 tệp và đạt tối thiểu <strong>5.0 / 10.0 điểm PE</strong> theo dòng <code>DIEM PE MO PHONG</code> của <code>bash cham.sh pe</code> (thang 10 riêng cho 4 câu PE: Q1 2.0, Q2 2.5, Q3 2.5, Q4 3.0; còn trong bảng rubric cả dự án bên dưới, PE chỉ chiếm 5.0/10 điểm).</td></tr>
    <tr><td><strong>Thể thức 2 — Dự án mở rộng LabFlow</strong></td><td><strong>1–2 tuần</strong> (6 mốc làm)</td><td>Toàn bộ <code>pe/</code> + <code>labflow/</code> (<code>Makefile</code>, <code>.h</code>, <code>.c</code>)</td><td>Tự triển khai các hàm <code>TODO</code> ở <code>device.c</code>, tự chẩn đoán và sửa trọn vẹn 3 lỗi sự cố ở <code>storage.c</code>, đạt <strong>22/22 test</strong> trên <code>bash cham.sh</code> (và <code>SANITIZE=1</code> nếu máy hỗ trợ), rồi tự trả lời 10 câu hỏi bảo vệ ở cuối bài.</td></tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · 5 phút</span><span class="lz-t">Đọc đặc tả &amp; chốt định dạng</span><span class="lz-d">Đọc kỹ từng dòng output mẫu, gạch chân dấu cách, số chữ số thập phân và ca biên (<code>INVALID</code>, <code>EMPTY</code>, số âm).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · 70 phút</span><span class="lz-t">Code Q1 → Q4 từ dễ đến khó</span><span class="lz-d">Chia đều Q1 (12p) + Q2 (18p) + Q3 (22p) + Q4 (18p) = 70 phút. Hoàn thành trọn vẹn từng câu rồi mới sang câu kế: một chương trình biên dịch chạy đúng 80% tốt hơn nhiều bài lỗi cú pháp (0 điểm).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · 5 phút</span><span class="lz-t">Chấm máy test hiện + test ẩn</span><span class="lz-d">Chạy <code>bash cham.sh pe</code>, đọc từng dòng <code>diff -u</code> để vá hết sai lệch dấu cách, làm tròn hoặc trường hợp biên.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · 5 phút</span><span class="lz-t">Quét cảnh báo &amp; bộ nhớ</span><span class="lz-d">Đảm bảo 0 cảnh báo <code>-Wall -Wextra</code>, mọi <code>malloc</code> đã <code>free</code>; trên macOS/Linux chạy thêm <code>SANITIZE=1 bash cham.sh pe</code>.</span></div>
</div>

<h3>🧰 Bộ khởi đầu</h3>
<p><strong>Môi trường cần có:</strong> trình biên dịch C hỗ trợ C11 (macOS: <code>clang</code> qua lệnh <code>gcc</code>; Linux: <code>gcc</code>; Windows: Dev-C++ hoặc VS Code + MinGW-w64 + Git Bash — nếu chưa cài hãy xem <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-0-5-cai-dat-moi-truong">Bài 0.5 — Cài đặt &amp; sử dụng DevC++ / VS Code</a>, hoặc luyện nhanh từng đoạn trên <a href="/code-lab/c?ref=%2Fcourses%2Fprogramming-fundamentals%2Flearn&amp;reflabel=PRF192%20%E2%80%94%20C%C6%A1%20s%E1%BB%9F%20l%E1%BA%ADp%20tr%C3%ACnh">Code Lab C</a>). Các kết quả biên dịch và chạy trong bài này được ghi nhận thật trên <strong>máy soạn (macOS arm64, Apple clang 21.0.0)</strong>; trên GCC/MinGW (Windows/Linux), câu chữ cảnh báo có thể khác nhưng cùng bản chất — bạn không cần đối chiếu từng chữ cảnh báo mà dựa vào trạng thái biên dịch sạch và kết quả <code>cham.sh</code>.</p>

<p><strong>Cây thư mục bộ khởi đầu:</strong></p>
<pre><code class="language-text">prf192-capstone/
├── cham.sh                       # Máy chấm tự động cho cả PE (Q1–Q4) và LabFlow Console
├── pe/
│   ├── q1.c                      # PE Q1 (Chương 2–4): tính phí phòng lab &amp; rẽ nhánh
│   ├── q2.c                      # PE Q2 (Chương 4–5, 7): vòng lặp canh 0 &amp; hàm
│   ├── q3.c                      # PE Q3 (Chương 6, 8): malloc, sắp xếp chọn, lọc trùng, tìm nhị phân
│   ├── q4.c                      # PE Q4 (Chương 7, 9): chuẩn hoá chuỗi &amp; tìm không phân biệt hoa/thường
│   └── tests/                    # 17 bộ test (.in/.ans): test hiện (q*-1, q*-2) + test ẩn (q*-h*)
└── labflow/
    ├── Makefile                  # Biên dịch tự động nhiều tệp .c/.h
    ├── device.h                  # Struct Device, DeviceList + nguyên mẫu hàm (có header guard)
    ├── device.c                  # Mảng động, chuẩn hoá chuỗi, CRUD, tìm kiếm, sắp xếp (TODO M2–M5)
    ├── storage.h                 # Nguyên mẫu đọc/ghi tệp (có header guard)
    ├── storage.c                 # Lưu/đọc tệp phân cách '|' — CHỨA 3 LỖI SỰ CỐ (Mốc 6)
    ├── main.c                    # Vòng lặp menu &amp; đọc dòng an toàn bằng fgets + sscanf
    ├── data/
    │   ├── seed.dat              # 4 thiết bị mẫu ban đầu
    │   └── dirty.dat             # Dữ liệu lẫn dòng hỏng/trùng để kiểm độ bền bộ đọc tệp
    └── tests/                    # 5 kịch bản nghiệm thu (acc1..acc4 + acc3-reload)</code></pre>

<p><strong>Dựng trọn bộ khởi đầu bằng một lệnh duy nhất (macOS / Linux / Git Bash trên Windows):</strong> mở terminal tại thư mục học tập của bạn, dán và chạy khối lệnh dưới đây. Khối này tạo đầy đủ cả 57 tệp nguồn, <code>Makefile</code> (dùng <code>printf</code> để giữ đúng ký tự Tab <code>&#92;t</code> bắt buộc của Make và của 2 tệp test <code>q4</code>), bộ dữ liệu mẫu và 22 bộ test của máy chấm:</p>
<pre><code class="language-bash">mkdir -p prf192-capstone/pe/tests prf192-capstone/labflow/data prf192-capstone/labflow/tests
cd prf192-capstone

cat &gt; cham.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
# May cham tu dong cho Du an cuoi khoa PRF192 (PE mo phong Q1-Q4 + LabFlow Console)
# Cach dung:
#   bash cham.sh              -&gt; cham CA HAI: PE (Q1..Q4) + LabFlow Console
#   bash cham.sh pe           -&gt; chi cham de PE mo phong (Q1..Q4, tinh diem / 10.0)
#   bash cham.sh q1 q3        -&gt; cham rieng tung cau PE
#   bash cham.sh labflow      -&gt; chi bien dich va chay kiem thu nghiem thu LabFlow Console
#   SANITIZE=1 bash cham.sh   -&gt; bat them -g -fsanitize=address,undefined (macOS / Linux)

set -u

CC="&#36;{CC:-gcc}"
SANITIZE="&#36;{SANITIZE:-0}"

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

run_with_timeout() {
    local in_file="$1"
    local out_file="$2"
    local err_file="$3"
    shift 3
    if [ -n "$TIMEOUT_CMD" ]; then
        "$TIMEOUT_CMD" 5 "$@" &lt; "$in_file" 2&gt;"$err_file" | tr -d '&#92;r' &gt; "$out_file"
        return "&#36;{PIPESTATUS[0]}"
    else
        "$@" &lt; "$in_file" 2&gt;"$err_file" | tr -d '&#92;r' &gt; "$out_file"
        return "&#36;{PIPESTATUS[0]}"
    fi
}

PASS_TOTAL=0
TEST_TOTAL=0
PE_WEIGHT_NUM=0
PE_SCORE_NUM=0

grade_pe_question() {
    local q="$1"
    local pts10="$2"
    local src="pe/&#36;{q}.c"
    local bin="pe/&#36;{q}"
    echo "=== PE &#36;{q} (&#36;{src}) ==="
    if [ ! -f "$src" ]; then
        echo "  [LOI] Khong tim thay tep &#36;{src}"
        return
    fi

    local warn_file=".&#36;{q}.warn.tmp"
    if ! "$CC" "&#36;{CFLAGS[@]}" -o "$bin" "$src" 2&gt;"$warn_file"; then
        echo "  [LOI BIEN DICH]"
        cat "$warn_file"
        rm -f "$warn_file"
        return
    fi
    if [ -s "$warn_file" ]; then
        echo "  [CANH BAO -Wall -Wextra]"
        cat "$warn_file"
    fi
    rm -f "$warn_file"

    local q_pass=0
    local q_total=0
    for in_file in "pe/tests/&#36;{q}"-*.in; do
        [ -f "$in_file" ] || continue
        local base="&#36;{in_file%.in}"
        local ans_file="&#36;{base}.ans"
        local name
        name="$(basename "$base")"
        local tag="hien"
        case "$name" in
            *-h*) tag="an" ;;
        esac

        q_total=$((q_total + 1))
        TEST_TOTAL=$((TEST_TOTAL + 1))

        local out_tmp=".&#36;{name}.out.tmp"
        local err_tmp=".&#36;{name}.err.tmp"
        local ans_tmp=".&#36;{name}.ans.tmp"
        local diff_tmp=".&#36;{name}.diff.tmp"

        run_with_timeout "$in_file" "$out_tmp" "$err_tmp" "./&#36;{bin}"
        local rc=$?
        tr -d '&#92;r' &lt; "$ans_file" &gt; "$ans_tmp"

        if [ "$rc" -eq 124 ]; then
            echo "  [TREO] &#36;{name} (&#36;{tag}) - vuot 5 giay"
        elif [ "$rc" -ne 0 ]; then
            echo "  [SAP]  &#36;{name} (&#36;{tag}) - ma thoat &#36;{rc}"
            sed 's/^/         /' "$err_tmp"
        elif diff -u "$ans_tmp" "$out_tmp" &gt; "$diff_tmp"; then
            echo "  [DAT]  &#36;{name} (&#36;{tag})"
            q_pass=$((q_pass + 1))
            PASS_TOTAL=$((PASS_TOTAL + 1))
        else
            echo "  [SAI]  &#36;{name} (&#36;{tag})"
            sed 's/^/         /' "$diff_tmp"
        fi
        rm -f "$out_tmp" "$err_tmp" "$ans_tmp" "$diff_tmp"
    done

    if [ "$q_total" -gt 0 ]; then
        local earned=$(( (pts10 * 10 * q_pass + q_total / 2) / q_total ))
        PE_WEIGHT_NUM=$((PE_WEIGHT_NUM + pts10 * 10))
        PE_SCORE_NUM=$((PE_SCORE_NUM + earned))
        printf "  -&gt; %s: %d/%d test DAT (%d.%02d / %d.%d diem PE)&#92;n" &#92;
            "$q" "$q_pass" "$q_total" "$((earned / 100))" "$((earned % 100))" "$((pts10 / 10))" "$((pts10 % 10))"
    fi
}

run_labflow_case() {
    local name="$1"
    local db_file="$2"
    local in_file="labflow/tests/&#36;{name}.in"
    local ans_file="labflow/tests/&#36;{name}.ans"

    TEST_TOTAL=$((TEST_TOTAL + 1))
    local out_tmp=".&#36;{name}.out.tmp"
    local err_tmp=".&#36;{name}.err.tmp"
    local ans_tmp=".&#36;{name}.ans.tmp"
    local diff_tmp=".&#36;{name}.diff.tmp"

    ( cd labflow &amp;&amp; run_with_timeout "../&#36;{in_file}" "../&#36;{out_tmp}" "../&#36;{err_tmp}" "./labflow" "$db_file" )
    local rc=$?
    tr -d '&#92;r' &lt; "$ans_file" &gt; "$ans_tmp"

    if [ "$rc" -eq 124 ]; then
        echo "  [TREO] &#36;{name} - vuot 5 giay"
    elif [ "$rc" -ne 0 ]; then
        echo "  [SAP]  &#36;{name} - ma thoat &#36;{rc}"
        sed 's/^/         /' "$err_tmp"
    elif diff -u "$ans_tmp" "$out_tmp" &gt; "$diff_tmp"; then
        echo "  [DAT]  &#36;{name}"
        PASS_TOTAL=$((PASS_TOTAL + 1))
    else
        echo "  [SAI]  &#36;{name}"
        sed 's/^/         /' "$diff_tmp"
    fi
    rm -f "$out_tmp" "$err_tmp" "$ans_tmp" "$diff_tmp"
}

grade_labflow() {
    echo "=== LABFLOW CONSOLE (labflow/) ==="
    mkdir -p labflow/work

    local warn_file=".labflow.warn.tmp"
    local build_ok=0
    if command -v make &gt;/dev/null 2&gt;&amp;1 &amp;&amp; [ -f labflow/Makefile ]; then
        local cflags_str="&#36;{CFLAGS[*]}"
        if make -C labflow clean &gt;/dev/null 2&gt;&amp;1 &amp;&amp; make -C labflow CC="$CC" CFLAGS="$cflags_str" &gt; /dev/null 2&gt;"$warn_file"; then
            build_ok=1
        fi
    else
        if "$CC" "&#36;{CFLAGS[@]}" -o labflow/labflow labflow/main.c labflow/device.c labflow/storage.c 2&gt;"$warn_file"; then
            build_ok=1
        fi
    fi

    if [ "$build_ok" -ne 1 ]; then
        echo "  [LOI BIEN DICH labflow]"
        cat "$warn_file"
        rm -f "$warn_file"
        TEST_TOTAL=$((TEST_TOTAL + 5))
        return
    fi
    if [ -s "$warn_file" ]; then
        echo "  [CANH BAO -Wall -Wextra]"
        cat "$warn_file"
    fi
    rm -f "$warn_file"

    cp labflow/data/seed.dat labflow/work/db1.dat
    cp labflow/data/seed.dat labflow/work/db2.dat
    rm -f labflow/work/db3.dat
    cp labflow/data/dirty.dat labflow/work/db4.dat

    run_labflow_case "acc1-crud" "work/db1.dat"
    run_labflow_case "acc2-search-sort" "work/db2.dat"
    run_labflow_case "acc3-empty-edge" "work/db3.dat"
    run_labflow_case "acc3-reload" "work/db3.dat"
    run_labflow_case "acc4-dirty-load" "work/db4.dat"
}

if [ "$#" -eq 0 ]; then
    TARGETS=(pe labflow)
else
    TARGETS=("$@")
fi

RAN_PE=0
for t in "&#36;{TARGETS[@]}"; do
    case "$t" in
        pe)
            RAN_PE=1
            grade_pe_question q1 20
            grade_pe_question q2 25
            grade_pe_question q3 25
            grade_pe_question q4 30
            ;;
        q1) RAN_PE=1; grade_pe_question q1 20 ;;
        q2) RAN_PE=1; grade_pe_question q2 25 ;;
        q3) RAN_PE=1; grade_pe_question q3 25 ;;
        q4) RAN_PE=1; grade_pe_question q4 30 ;;
        labflow)
            grade_labflow
            ;;
        *)
            echo "Khong ro muc tieu: $t (dung: pe, q1..q4, labflow)"
            exit 2
            ;;
    esac
done

echo "----------------------------------------"
if [ "$RAN_PE" -eq 1 ] &amp;&amp; [ "$PE_WEIGHT_NUM" -gt 0 ]; then
    printf "DIEM PE MO PHONG: %d.%02d / %d.%02d&#92;n" &#92;
        "$((PE_SCORE_NUM / 100))" "$((PE_SCORE_NUM % 100))" &#92;
        "$((PE_WEIGHT_NUM / 100))" "$((PE_WEIGHT_NUM % 100))"
fi
echo "KET QUA TONG: &#36;{PASS_TOTAL}/&#36;{TEST_TOTAL} test DAT"
if [ "$PASS_TOTAL" -eq "$TEST_TOTAL" ] &amp;&amp; [ "$TEST_TOTAL" -gt 0 ]; then
    exit 0
else
    exit 1
fi
EOF

printf 'CC ?= gcc&#92;nCFLAGS ?= -std=c11 -Wall -Wextra&#92;nTARGET = labflow&#92;nSRCS = main.c device.c storage.c&#92;nOBJS = $(SRCS:.c=.o)&#92;n&#92;nall: $(TARGET)&#92;n&#92;n$(TARGET): $(OBJS)&#92;n&#92;t$(CC) $(CFLAGS) -o $(TARGET) $(OBJS)&#92;n&#92;n%%.o: %%.c device.h storage.h&#92;n&#92;t$(CC) $(CFLAGS) -c $&lt; -o $@&#92;n&#92;nclean:&#92;n&#92;trm -f $(OBJS) $(TARGET)&#92;n' &gt; labflow/Makefile

cat &gt; labflow/data/dirty.dat &lt;&lt;'EOF'
IOT-001|Esp32 S3 Devkit|10|7|25.50
BROKEN_LINE_MISSING_PIPES
BAD-002|Over Available|5|9|12.00
SEN-009|  logic   analyzer  |4|4|45.00
IOT-001|Duplicate Should Skip|3|3|10.00
EOF

cat &gt; labflow/data/seed.dat &lt;&lt;'EOF'
IOT-001|Esp32 S3 Devkit|10|7|25.50
LAB-004|Oscilloscope 100mhz|2|2|120.00
IOT-002|Arduino Uno R4|8|8|18.00
SEN-003|Dht22 Sensor Kit|15|12|18.00
EOF

cat &gt; labflow/device.c &lt;&lt;'EOF'
#include "device.h"

#include &lt;ctype.h&gt;
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;
#include &lt;string.h&gt;

void listInit(DeviceList *list) {
    list-&gt;items = NULL;
    list-&gt;count = 0;
    list-&gt;capacity = 0;
}

void listFree(DeviceList *list) {
    free(list-&gt;items);
    list-&gt;items = NULL;
    list-&gt;count = 0;
    list-&gt;capacity = 0;
}

/* TODO M2 (Chuong 6): Mo rong mang dong bang realloc qua bien tam tmp (0 -&gt; 4 -&gt; 8 -&gt; ...);
 * tra 1 neu du cho/mo rong duoc, tra 0 neu realloc hong */
int listReserve(DeviceList *list, int minCapacity) {
    (void)list;
    (void)minCapacity;
    return 0;
}

/* TODO M3 (Chuong 7, 9): Bo khoang trang + ky tu '|', doi thanh CHU HOA */
void normalizeCode(const char *src, char *dst, int dstSize) {
    (void)src;
    if (dstSize &gt; 0) {
        dst[0] = '&#92;0';
    }
}

/* TODO M3 (Chuong 7, 9): Gop khoang trang / '|', Title Case tung tu */
void normalizeName(const char *src, char *dst, int dstSize) {
    (void)src;
    if (dstSize &gt; 0) {
        dst[0] = '&#92;0';
    }
}

/* TODO M3 (Chuong 7, 9): Tra 1 neu needle nam trong haystack (khong phan biet hoa/thuong) */
int containsIgnoreCase(const char *haystack, const char *needle) {
    (void)haystack;
    (void)needle;
    return 0;
}

int listFindByCode(const DeviceList *list, const char *code) {
    char cleanCode[CODE_CAP] = "";
    normalizeCode(code, cleanCode, (int)sizeof(cleanCode));
    for (int i = 0; i &lt; list-&gt;count; i++) {
        if (strcmp(list-&gt;items[i].code, cleanCode) == 0) {
            return i;
        }
    }
    return -1;
}

/* TODO M4 (Chuong 6, 8): Kiem tra hop le (-1), chong trung ma (-2), goi listReserve (-3),
 * them cuoi va tra 0 khi thanh cong */
int listAddRecord(DeviceList *list, const Device *rec) {
    (void)list;
    (void)rec;
    return -1;
}

/* TODO M4 (Chuong 8, 9): Chuan hoa rawCode/rawName vao Device (memset 0) roi goi listAddRecord
 * (tra 0 khi thanh cong, so am khi loi) */
int listAdd(DeviceList *list, const char *rawCode, const char *rawName, int qtyTotal, double unitFee) {
    (void)list;
    (void)rawCode;
    (void)rawName;
    (void)qtyTotal;
    (void)unitFee;
    return -1;
}

/* TODO M4 (Chuong 8): Muon amount don vi (thanh cong tra chi so idx &gt;= 0 cua phan tu;
 * -1: amount&lt;=0, -2: khong thay, -3: khong du) */
int listBorrow(DeviceList *list, const char *code, int amount) {
    (void)list;
    (void)code;
    (void)amount;
    return -1;
}

/* TODO M4 (Chuong 8): Tra amount don vi (thanh cong tra chi so idx &gt;= 0 cua phan tu;
 * -1: amount&lt;=0, -2: khong thay, -3: vuot qtyTotal) */
int listReturn(DeviceList *list, const char *code, int amount) {
    (void)list;
    (void)code;
    (void)amount;
    return -1;
}

/* TODO M4 (Chuong 8): Xoa theo ma (thanh cong tra 0;
 * -1: khong thay, -2: dang co nguoi muon qtyAvailable &lt; qtyTotal) */
int listDeleteByCode(DeviceList *list, const char *code) {
    (void)list;
    (void)code;
    return -1;
}

/* TODO M5 (Chuong 8, 9): Sap xep chon theo name tang dan (khong phan biet hoa/thuong, hoa theo code) */
void listSortByNameAsc(DeviceList *list) {
    (void)list;
}

/* TODO M5 (Chuong 8): Sap xep chon theo unitFee giam dan (hoa theo code tang dan) */
void listSortByFeeDesc(DeviceList *list) {
    (void)list;
}

static void printHeader(void) {
    printf("%-10s | %-28s | %9s | %7s&#92;n", "CODE", "NAME", "AVAIL/TOT", "FEE");
    printf("-----------+------------------------------+-----------+--------&#92;n");
}

static void printRow(const Device *d) {
    printf("%-10s | %-28s | %4d/%4d | %7.2f&#92;n",
           d-&gt;code, d-&gt;name, d-&gt;qtyAvailable, d-&gt;qtyTotal, d-&gt;unitFee);
}

void listPrintTable(const DeviceList *list) {
    if (list-&gt;count == 0) {
        printf("Inventory is empty.&#92;n");
        return;
    }
    printHeader();
    int sumTotal = 0;
    int sumAvail = 0;
    for (int i = 0; i &lt; list-&gt;count; i++) {
        printRow(&amp;list-&gt;items[i]);
        sumTotal += list-&gt;items[i].qtyTotal;
        sumAvail += list-&gt;items[i].qtyAvailable;
    }
    printf("TOTAL_DEVICES: %d | TOTAL_UNITS: %d | AVAILABLE_UNITS: %d&#92;n",
           list-&gt;count, sumTotal, sumAvail);
}

int listSearchAndPrint(const DeviceList *list, const char *keyword) {
    int matches = 0;
    for (int i = 0; i &lt; list-&gt;count; i++) {
        if (containsIgnoreCase(list-&gt;items[i].code, keyword) ||
            containsIgnoreCase(list-&gt;items[i].name, keyword)) {
            if (matches == 0) {
                printHeader();
            }
            printRow(&amp;list-&gt;items[i]);
            matches++;
        }
    }
    printf("MATCHES: %d&#92;n", matches);
    return matches;
}
EOF

cat &gt; labflow/device.h &lt;&lt;'EOF'
#ifndef LABFLOW_DEVICE_H
#define LABFLOW_DEVICE_H

#define CODE_CAP 16
#define NAME_CAP 48

typedef struct {
    char code[CODE_CAP];
    char name[NAME_CAP];
    int qtyTotal;
    int qtyAvailable;
    double unitFee;
} Device;

typedef struct {
    Device *items;
    int count;
    int capacity;
} DeviceList;

void listInit(DeviceList *list);
void listFree(DeviceList *list);
int listReserve(DeviceList *list, int minCapacity);

void normalizeCode(const char *src, char *dst, int dstSize);
void normalizeName(const char *src, char *dst, int dstSize);
int containsIgnoreCase(const char *haystack, const char *needle);

int listFindByCode(const DeviceList *list, const char *code);
int listAdd(DeviceList *list, const char *rawCode, const char *rawName, int qtyTotal, double unitFee);
int listAddRecord(DeviceList *list, const Device *rec);
int listBorrow(DeviceList *list, const char *code, int amount);
int listReturn(DeviceList *list, const char *code, int amount);
int listDeleteByCode(DeviceList *list, const char *code);

void listSortByNameAsc(DeviceList *list);
void listSortByFeeDesc(DeviceList *list);
void listPrintTable(const DeviceList *list);
int listSearchAndPrint(const DeviceList *list, const char *keyword);

#endif
EOF

cat &gt; labflow/main.c &lt;&lt;'EOF'
#include "device.h"
#include "storage.h"

#include &lt;ctype.h&gt;
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

#define LINE_BUF 128

static int readLine(char *buf, int bufSize) {
    if (fgets(buf, bufSize, stdin) == NULL) {
        return 0;
    }
    int n = (int)strlen(buf);
    while (n &gt; 0 &amp;&amp; (buf[n - 1] == '&#92;n' || buf[n - 1] == '&#92;r')) {
        buf[n - 1] = '&#92;0';
        n--;
    }
    return 1;
}

static void trimInPlace(char *s) {
    int start = 0;
    while (s[start] != '&#92;0' &amp;&amp; isspace((unsigned char)s[start])) {
        start++;
    }
    int len = (int)strlen(s + start);
    while (len &gt; 0 &amp;&amp; isspace((unsigned char)s[start + len - 1])) {
        len--;
    }
    if (start &gt; 0 &amp;&amp; len &gt; 0) {
        memmove(s, s + start, (size_t)len);
    }
    s[len] = '&#92;0';
}

static void handleAdd(DeviceList *list) {
    char codeBuf[LINE_BUF] = "";
    char nameBuf[LINE_BUF] = "";
    char numBuf[LINE_BUF] = "";
    int qtyTotal = 0;
    double unitFee = 0.0;

    if (!readLine(codeBuf, (int)sizeof(codeBuf)) ||
        !readLine(nameBuf, (int)sizeof(nameBuf)) ||
        !readLine(numBuf, (int)sizeof(numBuf))) {
        printf("ERROR: Incomplete input.&#92;n");
        return;
    }

    if (sscanf(numBuf, "%d %lf", &amp;qtyTotal, &amp;unitFee) != 2) {
        printf("ERROR: Invalid quantity or fee.&#92;n");
        return;
    }

    int rc = listAdd(list, codeBuf, nameBuf, qtyTotal, unitFee);
    if (rc == 0) {
        const Device *added = &amp;list-&gt;items[list-&gt;count - 1];
        printf("ADDED: %s | %s (qty=%d, fee=%.2f)&#92;n",
               added-&gt;code, added-&gt;name, added-&gt;qtyTotal, added-&gt;unitFee);
    } else if (rc == -2) {
        char cleanCode[CODE_CAP] = "";
        normalizeCode(codeBuf, cleanCode, (int)sizeof(cleanCode));
        printf("ERROR: Duplicate code %s.&#92;n", cleanCode);
    } else if (rc == -3) {
        printf("ERROR: Out of memory.&#92;n");
    } else {
        printf("ERROR: Invalid device data.&#92;n");
    }
}

static void handleLoan(DeviceList *list) {
    char buf[LINE_BUF] = "";
    char mode = '&#92;0';
    char code[CODE_CAP] = "";
    int amount = 0;

    if (!readLine(buf, (int)sizeof(buf)) ||
        sscanf(buf, " %c %15s %d", &amp;mode, code, &amp;amount) != 3) {
        printf("ERROR: Expected '&lt;B|R&gt; &lt;code&gt; &lt;amount&gt;'.&#92;n");
        return;
    }

    mode = (char)toupper((unsigned char)mode);
    if (mode == 'B') {
        int idx = listBorrow(list, code, amount);
        if (idx &gt;= 0) {
            const Device *d = &amp;list-&gt;items[idx];
            printf("BORROWED: %s (-%d, avail=%d/%d)&#92;n",
                   d-&gt;code, amount, d-&gt;qtyAvailable, d-&gt;qtyTotal);
        } else if (idx == -2) {
            printf("ERROR: Device not found.&#92;n");
        } else if (idx == -3) {
            printf("ERROR: Not enough units available.&#92;n");
        } else {
            printf("ERROR: Invalid amount.&#92;n");
        }
    } else if (mode == 'R') {
        int idx = listReturn(list, code, amount);
        if (idx &gt;= 0) {
            const Device *d = &amp;list-&gt;items[idx];
            printf("RETURNED: %s (+%d, avail=%d/%d)&#92;n",
                   d-&gt;code, amount, d-&gt;qtyAvailable, d-&gt;qtyTotal);
        } else if (idx == -2) {
            printf("ERROR: Device not found.&#92;n");
        } else if (idx == -3) {
            printf("ERROR: Exceeds total units.&#92;n");
        } else {
            printf("ERROR: Invalid amount.&#92;n");
        }
    } else {
        printf("ERROR: Mode must be B or R.&#92;n");
    }
}

static void handleDelete(DeviceList *list) {
    char codeBuf[LINE_BUF] = "";
    if (!readLine(codeBuf, (int)sizeof(codeBuf))) {
        printf("ERROR: Missing code.&#92;n");
        return;
    }
    char cleanCode[CODE_CAP] = "";
    normalizeCode(codeBuf, cleanCode, (int)sizeof(cleanCode));

    int rc = listDeleteByCode(list, cleanCode);
    if (rc == 0) {
        printf("DELETED: %s&#92;n", cleanCode);
    } else if (rc == -2) {
        printf("ERROR: Device %s has active loans.&#92;n", cleanCode);
    } else {
        printf("ERROR: Device %s not found.&#92;n", cleanCode);
    }
}

static void handleSearch(const DeviceList *list) {
    char keyBuf[LINE_BUF] = "";
    if (!readLine(keyBuf, (int)sizeof(keyBuf))) {
        printf("MATCHES: 0&#92;n");
        return;
    }
    trimInPlace(keyBuf);
    listSearchAndPrint(list, keyBuf);
}

static void handleSort(DeviceList *list) {
    char buf[LINE_BUF] = "";
    int mode = 0;
    if (!readLine(buf, (int)sizeof(buf)) || sscanf(buf, "%d", &amp;mode) != 1) {
        printf("ERROR: Invalid sort mode.&#92;n");
        return;
    }
    if (mode == 1) {
        listSortByNameAsc(list);
        printf("SORTED: NAME_ASC&#92;n");
    } else if (mode == 2) {
        listSortByFeeDesc(list);
        printf("SORTED: FEE_DESC&#92;n");
    } else {
        printf("ERROR: Sort mode must be 1 or 2.&#92;n");
    }
}

int main(int argc, char *argv[]) {
    const char *dataPath = (argc &gt;= 2) ? argv[1] : "data/seed.dat";

    DeviceList list;
    listInit(&amp;list);

    int skipped = 0;
    int loaded = loadDevicesFromFile(&amp;list, dataPath, &amp;skipped);
    if (loaded &lt; 0) {
        printf("Starting with empty inventory (%s not found).&#92;n", dataPath);
    } else {
        printf("Loaded %d device(s) from %s (skipped %d).&#92;n", loaded, dataPath, skipped);
    }
    printf("Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]&#92;n");

    char line[LINE_BUF] = "";
    int running = 1;
    while (running) {
        if (!readLine(line, (int)sizeof(line))) {
            break;
        }
        trimInPlace(line);
        if (line[0] == '&#92;0') {
            continue;
        }

        int choice = -1;
        if (sscanf(line, "%d", &amp;choice) != 1) {
            printf("ERROR: Invalid menu choice.&#92;n");
            continue;
        }

        switch (choice) {
            case 1:
                listPrintTable(&amp;list);
                break;
            case 2:
                handleAdd(&amp;list);
                break;
            case 3:
                handleLoan(&amp;list);
                break;
            case 4:
                handleDelete(&amp;list);
                break;
            case 5:
                handleSearch(&amp;list);
                break;
            case 6:
                handleSort(&amp;list);
                break;
            case 7: {
                int saved = saveDevicesToFile(&amp;list, dataPath);
                if (saved &gt;= 0) {
                    printf("SAVED: %d device(s) to %s.&#92;n", saved, dataPath);
                } else {
                    printf("ERROR: Cannot save to %s.&#92;n", dataPath);
                }
                break;
            }
            case 0:
                running = 0;
                break;
            default:
                printf("ERROR: Unknown choice %d.&#92;n", choice);
                break;
        }
    }

    listFree(&amp;list);
    printf("Bye!&#92;n");
    return 0;
}
EOF

cat &gt; labflow/storage.c &lt;&lt;'EOF'
#include "storage.h"

#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

/* MOC 6 — SU CO CAN SUA (Chuong 10):
 * Dong doi Minh viet voi module luu/doc tep nay — bien dich KHONG bao loi,
 * nhung chua 3 loi tep tin kinh dien (khoi dong khi tep chua ton tai,
 * vong lap doc cuoi tep, va dong/kiem loi khi luu).
 * Hay chan doan bang cham.sh labflow + ASan roi sua lai cho chuan!
 */
static void stripLineEnd(char *s) {
    int n = (int)strlen(s);
    while (n &gt; 0 &amp;&amp; (s[n - 1] == '&#92;n' || s[n - 1] == '&#92;r')) {
        s[n - 1] = '&#92;0';
        n--;
    }
}

int loadDevicesFromFile(DeviceList *list, const char *filePath, int *outSkipped) {
    if (outSkipped != NULL) {
        *outSkipped = 0;
    }

    FILE *fp = fopen(filePath, "r");

    char line[256] = "";
    int loaded = 0;
    int skipped = 0;

    while (!feof(fp)) {
        fgets(line, (int)sizeof(line), fp);
        stripLineEnd(line);
        if (line[0] == '&#92;0') {
            continue;
        }

        char rawCode[CODE_CAP] = "";
        char rawName[NAME_CAP] = "";
        int qtyTotal = 0;
        int qtyAvail = 0;
        double unitFee = 0.0;

        int parsed = sscanf(line, "%15[^|]|%47[^|]|%d|%d|%lf",
                            rawCode, rawName, &amp;qtyTotal, &amp;qtyAvail, &amp;unitFee);
        if (parsed != 5) {
            skipped++;
            continue;
        }

        Device rec;
        memset(&amp;rec, 0, sizeof(rec));
        normalizeCode(rawCode, rec.code, (int)sizeof(rec.code));
        normalizeName(rawName, rec.name, (int)sizeof(rec.name));
        rec.qtyTotal = qtyTotal;
        rec.qtyAvailable = qtyAvail;
        rec.unitFee = unitFee;

        if (listAddRecord(list, &amp;rec) == 0) {
            loaded++;
        } else {
            skipped++;
        }
    }

    fclose(fp);
    if (outSkipped != NULL) {
        *outSkipped = skipped;
    }
    return loaded;
}

int saveDevicesToFile(const DeviceList *list, const char *filePath) {
    FILE *fp = fopen(filePath, "w");
    if (fp == NULL) {
        return -1;
    }

    for (int i = 0; i &lt; list-&gt;count; i++) {
        const Device *d = &amp;list-&gt;items[i];
        fprintf(fp, "%s|%s|%d|%d|%.2f&#92;n",
                d-&gt;code, d-&gt;name, d-&gt;qtyTotal, d-&gt;qtyAvailable, d-&gt;unitFee);
    }

    return list-&gt;count;
}
EOF

cat &gt; labflow/storage.h &lt;&lt;'EOF'
#ifndef LABFLOW_STORAGE_H
#define LABFLOW_STORAGE_H

#include "device.h"

int loadDevicesFromFile(DeviceList *list, const char *filePath, int *outSkipped);
int saveDevicesToFile(const DeviceList *list, const char *filePath);

#endif
EOF

cat &gt; labflow/tests/acc1-crud.ans &lt;&lt;'EOF'
Loaded 4 device(s) from work/db1.dat (skipped 0).
Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
IOT-001    | Esp32 S3 Devkit              |    7/  10 |   25.50
LAB-004    | Oscilloscope 100mhz          |    2/   2 |  120.00
IOT-002    | Arduino Uno R4               |    8/   8 |   18.00
SEN-003    | Dht22 Sensor Kit             |   12/  15 |   18.00
TOTAL_DEVICES: 4 | TOTAL_UNITS: 35 | AVAILABLE_UNITS: 29
ADDED: IOT-005 | Stm32 Nucleo F4 (qty=6, fee=35.00)
ERROR: Duplicate code IOT-001.
BORROWED: IOT-005 (-2, avail=4/6)
ERROR: Not enough units available.
ERROR: Device IOT-005 has active loans.
RETURNED: IOT-005 (+2, avail=6/6)
DELETED: IOT-005
SAVED: 4 device(s) to work/db1.dat.
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
IOT-001    | Esp32 S3 Devkit              |    7/  10 |   25.50
LAB-004    | Oscilloscope 100mhz          |    2/   2 |  120.00
IOT-002    | Arduino Uno R4               |    8/   8 |   18.00
SEN-003    | Dht22 Sensor Kit             |   12/  15 |   18.00
TOTAL_DEVICES: 4 | TOTAL_UNITS: 35 | AVAILABLE_UNITS: 29
Bye!
EOF

cat &gt; labflow/tests/acc1-crud.in &lt;&lt;'EOF'
1
2
  iot-005 
  stm32   nucleo|f4  
6 35.00
2
IOT-001
Dup Test
3 10.00
3
B IOT-005 2
3
B IOT-005 10
4
IOT-005
3
R IOT-005 2
4
IOT-005
7
1
0
EOF

cat &gt; labflow/tests/acc2-search-sort.ans &lt;&lt;'EOF'
Loaded 4 device(s) from work/db2.dat (skipped 0).
Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
IOT-001    | Esp32 S3 Devkit              |    7/  10 |   25.50
IOT-002    | Arduino Uno R4               |    8/   8 |   18.00
MATCHES: 2
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
SEN-003    | Dht22 Sensor Kit             |   12/  15 |   18.00
MATCHES: 1
MATCHES: 0
SORTED: NAME_ASC
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
IOT-002    | Arduino Uno R4               |    8/   8 |   18.00
SEN-003    | Dht22 Sensor Kit             |   12/  15 |   18.00
IOT-001    | Esp32 S3 Devkit              |    7/  10 |   25.50
LAB-004    | Oscilloscope 100mhz          |    2/   2 |  120.00
TOTAL_DEVICES: 4 | TOTAL_UNITS: 35 | AVAILABLE_UNITS: 29
SORTED: FEE_DESC
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
LAB-004    | Oscilloscope 100mhz          |    2/   2 |  120.00
IOT-001    | Esp32 S3 Devkit              |    7/  10 |   25.50
IOT-002    | Arduino Uno R4               |    8/   8 |   18.00
SEN-003    | Dht22 Sensor Kit             |   12/  15 |   18.00
TOTAL_DEVICES: 4 | TOTAL_UNITS: 35 | AVAILABLE_UNITS: 29
SAVED: 4 device(s) to work/db2.dat.
Bye!
EOF

cat &gt; labflow/tests/acc2-search-sort.in &lt;&lt;'EOF'
5
iot
5
sensor
5
xyz-missing
6
1
1
6
2
1
7
0
EOF

cat &gt; labflow/tests/acc3-empty-edge.ans &lt;&lt;'EOF'
Starting with empty inventory (work/db3.dat not found).
Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]
Inventory is empty.
ADDED: D-01 | Raspberry Pi 5 (qty=3, fee=85.00)
ADDED: D-02 | Multimeter Fluke (qty=3, fee=40.00)
ADDED: D-03 | Soldering Station (qty=5, fee=30.00)
ADDED: D-04 | Power Supply Dc (qty=4, fee=60.00)
ADDED: D-05 | Servo Kit Sg90 (qty=12, fee=15.00)
BORROWED: D-02 (-1, avail=2/3)
SAVED: 5 device(s) to work/db3.dat.
Bye!
EOF

cat &gt; labflow/tests/acc3-empty-edge.in &lt;&lt;'EOF'
1
2
d-01
  raspberry   pi 5 
3 85.00
2
d-02
multimeter fluke
3 40.00
2
d-03
soldering station
5 30.00
2
d-04
power supply dc
4 60.00
2
d-05
servo kit sg90
12 15.00
3
B D-02 1
7
0
EOF

cat &gt; labflow/tests/acc3-reload.ans &lt;&lt;'EOF'
Loaded 5 device(s) from work/db3.dat (skipped 0).
Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
D-01       | Raspberry Pi 5               |    3/   3 |   85.00
D-02       | Multimeter Fluke             |    2/   3 |   40.00
D-03       | Soldering Station            |    5/   5 |   30.00
D-04       | Power Supply Dc              |    4/   4 |   60.00
D-05       | Servo Kit Sg90               |   12/  12 |   15.00
TOTAL_DEVICES: 5 | TOTAL_UNITS: 27 | AVAILABLE_UNITS: 26
Bye!
EOF

cat &gt; labflow/tests/acc3-reload.in &lt;&lt;'EOF'
1
0
EOF

cat &gt; labflow/tests/acc4-dirty-load.ans &lt;&lt;'EOF'
Loaded 2 device(s) from work/db4.dat (skipped 3).
Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
IOT-001    | Esp32 S3 Devkit              |    7/  10 |   25.50
SEN-009    | Logic Analyzer               |    4/   4 |   45.00
TOTAL_DEVICES: 2 | TOTAL_UNITS: 14 | AVAILABLE_UNITS: 11
Bye!
EOF

cat &gt; labflow/tests/acc4-dirty-load.in &lt;&lt;'EOF'
1
0
EOF

cat &gt; pe/q1.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;

/* PE Q1 (Chuong 2-4): Tinh phi phong lab LabFlow
 * Input : &lt;roomType&gt; &lt;minutes&gt; &lt;members&gt;
 * Output:
 *   HOURS: %.2f
 *   TOTAL: %.2f
 *   PER_MEMBER: %.2f
 *   TIER: &lt;LOW|MEDIUM|HIGH&gt;
 *   (hoac INVALID neu du lieu ngoai mien)
 */
int main(void) {
    char roomType = '&#92;0';
    int minutes = 0;
    int members = 0;

    if (scanf(" %c %d %d", &amp;roomType, &amp;minutes, &amp;members) != 3) {
        printf("INVALID&#92;n");
        return 0;
    }

    /* TODO Q1:
     * 1. Dung switch chon don gia: A/a=40.0, B/b=65.0, C/c=120.0, khac -&gt; INVALID.
     * 2. Kiem tra 1 &lt;= minutes &lt;= 600 va 1 &lt;= members &lt;= 50; sai -&gt; INVALID.
     * 3. Tinh hours = (double)minutes / 60.0 (tranh chia nguyen!).
     * 4. Giam 10% neu minutes &gt;= 180; tinh perMember va phan loai TIER.
     * 5. In dung 4 dong theo dac ta.
     */
    (void)roomType;
    (void)minutes;
    (void)members;
    return 0;
}
EOF

cat &gt; pe/q2.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

/* PE Q2 (Chuong 4-5, 7): Phan tich luong cam bien IoT ket thuc bang 0 */
int isValidReading(int x);
int isPrime(int x);
int sumDigits(int x);

int main(void) {
    int x = 0;

    /* TODO Q2:
     * 1. Doc cac so nguyen bang while (scanf("%d", &amp;x) == 1 &amp;&amp; x != 0).
     * 2. Dem REJECTED neu !isValidReading(x).
     * 3. Cap nhat VALID, MIN, MAX (khoi tao tu mau hop le dau tien, KHONG de 0!),
     *    tong, PRIME_COUNT va gia tri co sumDigits lon nhat (hoa -&gt; giu so dau tien).
     * 4. In dung dinh dang (hoac NO_VALID_DATA neu VALID == 0).
     */
    while (scanf("%d", &amp;x) == 1 &amp;&amp; x != 0) {
        (void)x;
    }
    return 0;
}

int isValidReading(int x) {
    /* TODO: hop le khi -500 &lt;= x &lt;= 500 va x != 0 */
    (void)x;
    return 0;
}

int isPrime(int x) {
    /* TODO: so nguyen to &gt;= 2; so am va 1 tra ve 0 */
    (void)x;
    return 0;
}

int sumDigits(int x) {
    /* TODO: tong chu so thap phan cua abs(x) */
    (void)x;
    return 0;
}
EOF

cat &gt; pe/q3.c &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

/* PE Q3 (Chuong 6, 8): Cap phat dong, sap xep chon, loc trung va tim nhi phan */
void swapInt(int *a, int *b);
void selectionSortAsc(int *arr, int n);
int deduplicateSorted(int *arr, int n);
int binarySearch(const int *arr, int n, int target);

int main(void) {
    int n = 0;
    if (scanf("%d", &amp;n) != 1 || n &lt;= 0) {
        printf("EMPTY&#92;n");
        return 0;
    }

    /* TODO Q3:
     * 1. Cap phat dong mang n phan tu int bang malloc, kiem tra NULL.
     * 2. Doc n ma the vao mang va doc gia tri target.
     * 3. Goi selectionSortAsc, deduplicateSorted, binarySearch.
     * 4. Tinh trung vi MEDIAN cua mang da loc trung, in dung 4 dong (khong dau cach cuoi).
     * 5. Giai phong bang free() va gan con tro ve NULL.
     */
    return 0;
}

void swapInt(int *a, int *b) {
    /* TODO */
    (void)a;
    (void)b;
}

void selectionSortAsc(int *arr, int n) {
    /* TODO */
    (void)arr;
    (void)n;
}

int deduplicateSorted(int *arr, int n) {
    /* TODO */
    (void)arr;
    (void)n;
    return 0;
}

int binarySearch(const int *arr, int n, int target) {
    /* TODO */
    (void)arr;
    (void)n;
    (void)target;
    return -1;
}
EOF

cat &gt; pe/q4.c &lt;&lt;'EOF'
#include &lt;ctype.h&gt;
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

#define MAX_LINE 128
#define MAX_KEY 64

/* PE Q4 (Chuong 7, 9): Chuan hoa ten thiet bi va tim tu khoa khong phan biet hoa/thuong */
void stripNewline(char *s);
void trimSpaces(char *s);
void normalizeTitle(const char *src, char *dst, int dstSize);
int countWords(const char *norm);
int findIgnoreCase(const char *haystack, const char *needle);

int main(void) {
    char raw[MAX_LINE] = "";
    char key[MAX_KEY] = "";
    char norm[MAX_LINE] = "";

    if (fgets(raw, (int)sizeof(raw), stdin) == NULL) {
        raw[0] = '&#92;0';
    }
    if (fgets(key, (int)sizeof(key), stdin) == NULL) {
        key[0] = '&#92;0';
    }

    /* TODO Q4:
     * 1. Cat '&#92;r' va '&#92;n' o raw va key; cat khoang trang dau/cuoi cua key.
     * 2. Chuan hoa raw vao norm (bo khoang trang thua, Title Case tung tu).
     * 3. Neu norm rong -&gt; in NORMALIZED: &lt;EMPTY&gt;, WORDS: 0, LEN: 0, MATCH_POS: -1.
     * 4. Nguoc lai in NORMALIZED, WORDS, LEN, MATCH_POS.
     */
    (void)norm;
    return 0;
}

void stripNewline(char *s) {
    /* TODO */
    (void)s;
}

void trimSpaces(char *s) {
    /* TODO */
    (void)s;
}

void normalizeTitle(const char *src, char *dst, int dstSize) {
    /* TODO */
    (void)src;
    if (dstSize &gt; 0) {
        dst[0] = '&#92;0';
    }
}

int countWords(const char *norm) {
    /* TODO */
    (void)norm;
    return 0;
}

int findIgnoreCase(const char *haystack, const char *needle) {
    /* TODO */
    (void)haystack;
    (void)needle;
    return -1;
}
EOF

cat &gt; pe/tests/q1-1.ans &lt;&lt;'EOF'
HOURS: 2.50
TOTAL: 162.50
PER_MEMBER: 32.50
TIER: MEDIUM
EOF

cat &gt; pe/tests/q1-1.in &lt;&lt;'EOF'
B 150 5
EOF

cat &gt; pe/tests/q1-2.ans &lt;&lt;'EOF'
HOURS: 4.00
TOTAL: 432.00
PER_MEMBER: 54.00
TIER: HIGH
EOF

cat &gt; pe/tests/q1-2.in &lt;&lt;'EOF'
c 240 8
EOF

cat &gt; pe/tests/q1-h1.ans &lt;&lt;'EOF'
HOURS: 3.00
TOTAL: 108.00
PER_MEMBER: 27.00
TIER: MEDIUM
EOF

cat &gt; pe/tests/q1-h1.in &lt;&lt;'EOF'
A 180 4
EOF

cat &gt; pe/tests/q1-h2.ans &lt;&lt;'EOF'
HOURS: 0.75
TOTAL: 30.00
PER_MEMBER: 10.00
TIER: LOW
EOF

cat &gt; pe/tests/q1-h2.in &lt;&lt;'EOF'
A 45 3
EOF

cat &gt; pe/tests/q1-h3.ans &lt;&lt;'EOF'
INVALID
EOF

cat &gt; pe/tests/q1-h3.in &lt;&lt;'EOF'
D 90 2
EOF

cat &gt; pe/tests/q2-1.ans &lt;&lt;'EOF'
VALID: 5
REJECTED: 1
MIN: -14
MAX: 29
AVG: 11.00
PRIME_COUNT: 3
MAX_DSUM_VAL: 29 (11)
EOF

cat &gt; pe/tests/q2-1.in &lt;&lt;'EOF'
17 29 -14 999 4 19 0
EOF

cat &gt; pe/tests/q2-2.ans &lt;&lt;'EOF'
VALID: 4
REJECTED: 1
MIN: -29
MAX: -3
AVG: -14.50
PRIME_COUNT: 0
MAX_DSUM_VAL: -29 (11)
EOF

cat &gt; pe/tests/q2-2.in &lt;&lt;'EOF'
-29 -7 -19 -501 -3 0
EOF

cat &gt; pe/tests/q2-h1.ans &lt;&lt;'EOF'
VALID: 0
REJECTED: 2
NO_VALID_DATA
EOF

cat &gt; pe/tests/q2-h1.in &lt;&lt;'EOF'
600 -800 0
EOF

cat &gt; pe/tests/q2-h2.ans &lt;&lt;'EOF'
VALID: 5
REJECTED: 0
MIN: 1
MAX: 36
AVG: 13.20
PRIME_COUNT: 1
MAX_DSUM_VAL: 9 (9)
EOF

cat &gt; pe/tests/q2-h2.in &lt;&lt;'EOF'
1 2 9 18 36 0
EOF

cat &gt; pe/tests/q3-1.ans &lt;&lt;'EOF'
UNIQUE_COUNT: 5
SORTED: 102 150 208 305 450
TARGET_INDEX: 2
MEDIAN: 208.00
EOF

cat &gt; pe/tests/q3-1.in &lt;&lt;'EOF'
7
305 102 450 102 208 305 150
208
EOF

cat &gt; pe/tests/q3-2.ans &lt;&lt;'EOF'
UNIQUE_COUNT: 4
SORTED: 10 20 30 40
TARGET_INDEX: -1
MEDIAN: 25.00
EOF

cat &gt; pe/tests/q3-2.in &lt;&lt;'EOF'
5
40 10 30 20 10
25
EOF

cat &gt; pe/tests/q3-h1.ans &lt;&lt;'EOF'
UNIQUE_COUNT: 1
SORTED: -5
TARGET_INDEX: 0
MEDIAN: -5.00
EOF

cat &gt; pe/tests/q3-h1.in &lt;&lt;'EOF'
4
-5 -5 -5 -5
-5
EOF

cat &gt; pe/tests/q3-h2.ans &lt;&lt;'EOF'
EMPTY
EOF

cat &gt; pe/tests/q3-h2.in &lt;&lt;'EOF'
0
EOF

cat &gt; pe/tests/q4-1.ans &lt;&lt;'EOF'
NORMALIZED: Esp32 S3 Dev-kit
WORDS: 3
LEN: 16
MATCH_POS: 9
EOF

cat &gt; pe/tests/q4-1.in &lt;&lt;'EOF'
   esp32   s3   DEV-kit   
dev-kit
EOF

cat &gt; pe/tests/q4-2.ans &lt;&lt;'EOF'
NORMALIZED: Arduino Uno R4
WORDS: 3
LEN: 14
MATCH_POS: -1
EOF

printf '&#92;t  arduino   UNO  r4&#92;t &#92;nmega&#92;n' &gt; pe/tests/q4-2.in

cat &gt; pe/tests/q4-h1.ans &lt;&lt;'EOF'
NORMALIZED: &lt;EMPTY&gt;
WORDS: 0
LEN: 0
MATCH_POS: -1
EOF

printf '    &#92;t   &#92;nesp&#92;n' &gt; pe/tests/q4-h1.in

cat &gt; pe/tests/q4-h2.ans &lt;&lt;'EOF'
NORMALIZED: Oscilloscope
WORDS: 1
LEN: 12
MATCH_POS: 7
EOF

cat &gt; pe/tests/q4-h2.in &lt;&lt;'EOF'
OSCILLOSCOPE
SCOPE
EOF

chmod +x cham.sh</code></pre>

<div class="callout ok"><p><strong>Dành cho bạn dùng Windows KHÔNG cài Git Bash (Dev-C++ / Notepad / Command Prompt):</strong> cách gọn nhất trên Windows là cài <strong>Git Bash</strong> (đi kèm Git for Windows) hoặc <strong>WSL</strong> để dựng trọn 57 tệp và chấm tự động bằng <code>bash cham.sh</code>. Nếu <em>không</em> cài Git Bash/WSL, bạn tự tạo các thư mục <code>prf192-capstone&#92;pe&#92;tests</code> và <code>prf192-capstone&#92;labflow&#92;data</code>, <code>tests</code>, <code>work</code> rồi tạo từng tệp từ các cặp <code>cat &gt; tên_tệp &lt;&lt;'EOF' … EOF</code> ở trên. <strong>Bắt buộc dùng Command Prompt (<code>cmd.exe</code>), KHÔNG dùng PowerShell</strong> vì PowerShell dành riêng toán tử <code>&lt;</code> (nếu đang mở sẵn PowerShell, hãy bọc lệnh trong <code>cmd /c "..."</code>):</p><ul><li><strong>Biên dịch &amp; chấm tay PE Q1–Q4 (từ <code>prf192-capstone&#92;</code> trong <code>cmd</code>):</strong> biên dịch từng câu bằng <code>gcc -std=c11 -Wall -Wextra -o pe&#92;q1.exe pe&#92;q1.c</code> (làm tương tự cho <code>q2</code>–<code>q4</code>), rồi chạy <code>pe&#92;q1.exe &lt; pe&#92;tests&#92;q1-1.in</code> (hoặc trong PowerShell: <code>cmd /c "pe&#92;q1.exe &lt; pe&#92;tests&#92;q1-1.in"</code>) và đối chiếu từng dòng với <code>pe&#92;tests&#92;q1-1.ans</code>.</li><li><strong>Cách tạo 2 tệp test chứa ký tự Tab của Q4:</strong> <code>pe&#92;tests&#92;q4-2.in</code> và <code>pe&#92;tests&#92;q4-h1.in</code> cần byte Tab thật (<code>&#92;t</code>). Trong Notepad, nhấn phím <strong>Tab</strong> thật tại đúng vị trí <code>&#92;t</code> trong lệnh <code>printf</code> ở trên (<code>q4-2.in</code>: dòng 1 gồm 2 phím Tab, <code>STM32</code>, 1 phím Tab, <code>nucleo   f401re</code> và dòng 2 là <code>  NUCLEO  </code>; <code>q4-h1.in</code>: dòng 1 gồm 4 dấu cách, 1 phím Tab, 3 dấu cách và dòng 2 là <code>esp</code>), hoặc dùng Git Bash để sinh tự động.</li><li><strong>Biên dịch &amp; chạy thử LabFlow Console (từ <code>prf192-capstone&#92;labflow&#92;</code> trong <code>cmd</code>):</strong> biên dịch không cần <code>make</code> bằng <code>gcc -std=c11 -Wall -Wextra -o labflow.exe main.c device.c storage.c</code>, sao chép tệp mẫu bằng <code>copy data&#92;seed.dat work&#92;db1.dat</code> để không làm hỏng <code>data&#92;seed.dat</code>, rồi chạy <code>labflow.exe work&#92;db1.dat &lt; tests&#92;acc1-crud.in</code> (hoặc trong PowerShell: <code>cmd /c "labflow.exe work&#92;db1.dat &lt; tests&#92;acc1-crud.in"</code>) và đối chiếu từng dòng với <code>tests&#92;acc1-crud.ans</code>.</li></ul></div>

<p><strong>Kiểm tra bộ khởi đầu ngay trước khi làm bài:</strong> trong thư mục <code>prf192-capstone</code>, gõ <code>bash cham.sh</code>. Bạn sẽ thấy toàn bộ chương trình biên dịch được nhưng hầu hết test đang báo <code>[SAI]</code> và riêng <code>acc3-empty-edge</code> / <code>acc3-reload</code> báo <code>[SAP]</code> (chính là lỗi sập khi tệp chưa tồn tại ở Mốc 6) — dấu hiệu bộ khởi đầu đã dựng đúng:</p>
<div class="out">=== PE q1 (pe/q1.c) ===
  [SAI]  q1-1 (hien)
         --- .q1-1.ans.tmp	2026-12-07 05:32:27
         +++ .q1-1.out.tmp	2026-12-07 05:32:27
         @@ -1,4 +0,0 @@
         -HOURS: 2.50
         -TOTAL: 162.50
         -PER_MEMBER: 32.50
         -TIER: MEDIUM
  [SAI]  q1-2 (hien)
         --- .q1-2.ans.tmp	2026-12-07 05:32:27
         +++ .q1-2.out.tmp	2026-12-07 05:32:27
…
         -CODE       | NAME                         | AVAIL/TOT |     FEE
         ------------+------------------------------+-----------+--------
         -IOT-001    | Esp32 S3 Devkit              |    7/  10 |   25.50
         -SEN-009    | Logic Analyzer               |    4/   4 |   45.00
         -TOTAL_DEVICES: 2 | TOTAL_UNITS: 14 | AVAILABLE_UNITS: 11
         +Inventory is empty.
          Bye!
----------------------------------------
DIEM PE MO PHONG: 0.63 / 10.00
KET QUA TONG: 1/22 test DAT</div>
<p><em>Lưu ý:</em> dòng tiêu đề <code>--- .acc4-dirty-load.ans.tmp ...</code> in dấu thời gian của máy chạy, còn mã thoát khi sập con trỏ <code>NULL</code> (<code>139</code> trên macOS/Linux) có thể khác trên Windows MinGW — điều cần kiểm là bạn thấy trạng thái <code>[SAP]</code> và dòng tổng <code>KET QUA TONG: 1/22 test DAT</code> (1 test duy nhất qua sẵn là ca <code>q3-h2</code> vì bộ khung <code>q3.c</code> đã kiểm <code>n &lt;= 0</code>).</p>

<h3>🗺 Các mốc làm</h3>
<p>Hãy hoàn thành tuần tự 6 mốc dưới đây. Đừng nhảy sang mốc sau khi mốc hiện tại chưa đạt phép kiểm của riêng nó (biên dịch 0 cảnh báo dưới <code>-Wall -Wextra</code> và khớp đúng phép thử tay hoặc lệnh chấm của mốc đó) — lưu ý <code>bash cham.sh labflow</code> chỉ xanh <code>5/5</code> sau khi bạn vá đủ 3 lỗi <code>storage.c</code> ở Mốc 6.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mốc 1 — Giải trọn đề PE mô phỏng Q1–Q4 (85 phút)</div><div class="lz-nsub">Chinh phục CLO2–CLO8 trong giới hạn thời gian; chốt <code>bash cham.sh pe</code> đạt 17/17 test (10.00/10.00).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Mốc 2 — Mảng động Heap cho LabFlow (<code>listReserve</code>)</div><div class="lz-nsub">Cài đặt <code>realloc</code> qua con trỏ tạm <code>tmp</code> trong <code>labflow/device.c</code> (Chương 6, Nâng cao N2).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Mốc 3 — Bộ chuẩn hoá &amp; tìm chuỗi (<code>device.c</code>)</div><div class="lz-nsub">Hoàn thiện <code>normalizeCode</code>, <code>normalizeName</code> (chặn ký tự <code>|</code>) và <code>containsIgnoreCase</code> (Chương 7, 9).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Mốc 4 — Nghiệp vụ CRUD &amp; chốt chặn xoá (<code>device.c</code>)</div><div class="lz-nsub">Cài <code>listAddRecord</code>, <code>listAdd</code>, <code>listBorrow</code>, <code>listReturn</code> và <code>listDeleteByCode</code> (Chương 8).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Mốc 5 — Sắp xếp hai chế độ kèm luật phá hoà (<code>device.c</code>)</div><div class="lz-nsub">Cài sắp xếp chọn <code>listSortByNameAsc</code> và <code>listSortByFeeDesc</code> cùng hoán đổi nguyên struct (Chương 8, 9).</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Mốc 6 — Cứu sự cố <code>storage.c</code> &amp; nghiệm thu toàn bộ</div><div class="lz-nsub">Chẩn đoán và vá 3 lỗi tệp tin kinh điển của đồng đội Minh (Chương 10), chốt xanh 22/22 test + <code>SANITIZE=1</code>.</div></div></div>
</div>

<table>
  <thead>
    <tr><th>Mốc</th><th>Tệp cần sửa</th><th>Kiến thức luyện</th><th>Đạt khi (biên dịch + phép thử của mốc)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Mốc 1</strong></td><td><code>pe/q1.c</code> – <code>pe/q4.c</code></td><td>Chương 2–9 (CLO2–CLO8)</td><td><code>bash cham.sh pe</code> báo <code>17/17 test DAT</code>, <code>DIEM PE MO PHONG: 10.00 / 10.00</code>, 0 cảnh báo.</td></tr>
    <tr><td><strong>Mốc 2</strong></td><td><code>labflow/device.c</code></td><td>Chương 6 (<code>realloc</code>, con trỏ tạm)</td><td><code>make</code> 0 cảnh báo và phép thử M2 bên dưới in <code>r1=1 cap1=4 r2=1 cap2=8</code> (trả <code>1</code> khi đủ chỗ/mở rộng được, trả <code>0</code> nếu <code>realloc</code> hỏng mà không ghi đè <code>list-&gt;items</code>).</td></tr>
    <tr><td><strong>Mốc 3</strong></td><td><code>labflow/device.c</code></td><td>Chương 7, 9 (<code>ctype.h</code>, <code>string.h</code>)</td><td><code>make</code> 0 cảnh báo và phép thử M3 bên dưới in <code>code=XY name=Foo Bar Baz match=1</code>.</td></tr>
    <tr><td><strong>Mốc 4</strong></td><td><code>labflow/device.c</code></td><td>Chương 8 (<code>struct</code>, mảng động, dồn trái)</td><td><code>make</code> 0 cảnh báo và phép thử M4 trên <code>data/seed.dat</code> in <code>ADDED: XY | Foo Bar (qty=3, fee=1.00)</code>, <code>BORROWED: XY (-2, avail=1/3)</code>, <code>ERROR: Device XY has active loans.</code> và <code>MATCHES: 1</code>.</td></tr>
    <tr><td><strong>Mốc 5</strong></td><td><code>labflow/device.c</code></td><td>Chương 8, 9 (selection sort, phá hoà)</td><td><code>make</code> 0 cảnh báo và phép thử M5 in <code>SORTED: FEE_DESC</code> với <code>IOT-002</code> đứng trước <code>SEN-003</code> (cùng phí <code>18.00</code>).</td></tr>
    <tr><td><strong>Mốc 6 (Sự cố)</strong></td><td><code>labflow/storage.c</code></td><td>Chương 10 (<code>fopen</code>, <code>fgets</code>, <code>fclose</code>)</td><td>Sửa đủ 3 lỗi (kiểm <code>fp == NULL</code>, bỏ <code>while (!feof(fp))</code>, thêm kiểm lỗi <code>fprintf</code> + <code>fclose</code>); <code>bash cham.sh labflow</code> đạt <code>5/5 test DAT</code>.</td></tr>
  </tbody>
</table>

<p><strong>Phép thử chạy được ngay cho từng mốc M2–M5 (chạy trong <code>labflow/</code> trước khi làm Mốc 6):</strong> M2 và M3 biên dịch một đoạn kiểm tra nhỏ trực tiếp với <code>device.c</code> (vì <code>listAdd</code> vẫn là khung rỗng tới M4); M4 và M5 chạy thẳng <code>./labflow data/seed.dat</code> không bấm lưu <code>7</code> nên <code>seed.dat</code> giữ nguyên (lưu ý dòng đầu báo <code>skipped 1</code> là bình thường vì 3 lỗi của Minh ở <code>storage.c</code> sẽ được vá ở Mốc 6):</p>
<pre><code class="language-bash"># M2 smoke: verify listReserve return value (1) and 0 -&gt; 4 -&gt; 8 growth
gcc -std=c11 -Wall -Wextra -I. -x c - device.c -o check_m2 &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include "device.h"
int main(void) {
    DeviceList l; listInit(&amp;l);
    int r1 = listReserve(&amp;l, 1), c1 = l.capacity;
    int r2 = listReserve(&amp;l, 5), c2 = l.capacity;
    listFree(&amp;l);
    printf("r1=%d cap1=%d r2=%d cap2=%d&#92;n", r1, c1, r2, c2);
    return 0;
}
EOF
./check_m2 &amp;&amp; rm -f check_m2

# M3 smoke: verify normalizeCode, normalizeName ('|' sanitized + Title Case), containsIgnoreCase
gcc -std=c11 -Wall -Wextra -I. -x c - device.c -o check_m3 &lt;&lt;'EOF'
#include &lt;stdio.h&gt;
#include "device.h"
int main(void) {
    char c[CODE_CAP], n[NAME_CAP];
    normalizeCode(" x|y ", c, CODE_CAP);
    normalizeName("  foo|BAR  baz ", n, NAME_CAP);
    printf("code=%s name=%s match=%d&#92;n", c, n, containsIgnoreCase(n, "bar"));
    return 0;
}
EOF
./check_m3 &amp;&amp; rm -f check_m3

# M4 smoke (after make): add 5th item (triggers realloc), borrow, blocked delete, search
make &amp;&amp; printf '2&#92;n x|y &#92;nfoo|bar&#92;n3 1&#92;n3&#92;nB xy 2&#92;n4&#92;nxy&#92;n5&#92;nfoo&#92;n0&#92;n' | ./labflow data/seed.dat

# M5 smoke (after make): sort by fee descending and check 18.00 tie-break
make &amp;&amp; printf '6&#92;n2&#92;n1&#92;n0&#92;n' | ./labflow data/seed.dat</code></pre>
<div class="out">=== M2 smoke (listReserve) ===
r1=1 cap1=4 r2=1 cap2=8
=== M3 smoke (normalizeCode, normalizeName, containsIgnoreCase) ===
code=XY name=Foo Bar Baz match=1
=== M4 smoke (CRUD on data/seed.dat before M6) ===
Loaded 4 device(s) from data/seed.dat (skipped 1).
Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]
ADDED: XY | Foo Bar (qty=3, fee=1.00)
BORROWED: XY (-2, avail=1/3)
ERROR: Device XY has active loans.
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
XY         | Foo Bar                      |    1/   3 |    1.00
MATCHES: 1
Bye!
=== M5 smoke (Sort FEE_DESC on data/seed.dat before M6) ===
Loaded 4 device(s) from data/seed.dat (skipped 1).
Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]
SORTED: FEE_DESC
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
LAB-004    | Oscilloscope 100mhz          |    2/   2 |  120.00
IOT-001    | Esp32 S3 Devkit              |    7/  10 |   25.50
IOT-002    | Arduino Uno R4               |    8/   8 |   18.00
SEN-003    | Dht22 Sensor Kit             |   12/  15 |   18.00
TOTAL_DEVICES: 4 | TOTAL_UNITS: 35 | AVAILABLE_UNITS: 29
Bye!</div>

<h4>Hồ sơ sự cố Mốc 6 — Cứu module <code>labflow/storage.c</code> của đồng đội Minh</h4>
<p>Ngay sau khi bạn hoàn thành Mốc 2–5 trong <code>device.c</code> (chưa đụng vào <code>storage.c</code>), hãy chạy <code>bash cham.sh labflow</code>. Trình biên dịch báo <strong>0 lỗi, 0 cảnh báo</strong> — y hệt bản build xanh giả tạo ngày 18/08/2026 ở cuongthai.com — nhưng kết quả kiểm thử nghiệm thu đổ đỏ toàn bộ <code>0/5</code>:</p>
<div class="out">=== LABFLOW CONSOLE (labflow/) ===
  [SAI]  acc1-crud
         --- .acc1-crud.ans.tmp	2026-12-07 05:32:30
         +++ .acc1-crud.out.tmp	2026-12-07 05:32:30
         @@ -1,4 +1,4 @@
         -Loaded 4 device(s) from work/db1.dat (skipped 0).
         +Loaded 4 device(s) from work/db1.dat (skipped 1).
          Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]
          CODE       | NAME                         | AVAIL/TOT |     FEE
          -----------+------------------------------+-----------+--------
  [SAI]  acc2-search-sort
         --- .acc2-search-sort.ans.tmp	2026-12-07 05:32:30
         +++ .acc2-search-sort.out.tmp	2026-12-07 05:32:30
         @@ -1,4 +1,4 @@
         -Loaded 4 device(s) from work/db2.dat (skipped 0).
         +Loaded 4 device(s) from work/db2.dat (skipped 1).
          Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]
          CODE       | NAME                         | AVAIL/TOT |     FEE
          -----------+------------------------------+-----------+--------
  [SAP]  acc3-empty-edge - ma thoat 139
  [SAP]  acc3-reload - ma thoat 139
  [SAI]  acc4-dirty-load
         --- .acc4-dirty-load.ans.tmp	2026-12-07 05:32:30
         +++ .acc4-dirty-load.out.tmp	2026-12-07 05:32:30
         @@ -1,4 +1,4 @@
         -Loaded 2 device(s) from work/db4.dat (skipped 3).
         +Loaded 2 device(s) from work/db4.dat (skipped 4).
          Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]
          CODE       | NAME                         | AVAIL/TOT |     FEE
          -----------+------------------------------+-----------+--------
----------------------------------------
KET QUA TONG: 0/5 test DAT</div>
<p><strong>Nhiệm vụ chẩn đoán của bạn ở Mốc 6:</strong> đọc thật kỹ log trên kết hợp với mã nguồn <code>labflow/storage.c</code> để trả lời ba câu hỏi trước khi sửa: (1) Vì sao <code>acc1</code>, <code>acc2</code> bị <code>skipped 1</code> dù <code>seed.dat</code> có đúng 4 dòng sạch, và <code>acc4</code> bị <code>skipped 4</code> thay vì <code>3</code>? (2) Vì sao <code>acc3-empty-edge</code> sập <code>[SAP]</code> ngay khi khởi động trên tệp chưa tồn tại <code>work/db3.dat</code>? (3) Trong <code>saveDevicesToFile</code>, điều gì còn thiếu khiến dữ liệu có thể chưa được xả xuống đĩa hoặc rò rỉ tay nắm tệp (<em>file descriptor leak</em>)? Nếu kẹt, mở lần lượt Gợi ý 2 và Gợi ý 3.</p>

<h3>🧪 Kiểm thử nghiệm thu</h3>
<p>Để nghiệm thu toàn bộ dự án, bạn chạy lần lượt 3 lệnh sau ngay trong thư mục <code>prf192-capstone</code>:</p>
<pre><code class="language-bash">cd labflow &amp;&amp; make clean &amp;&amp; make &amp;&amp; cd ..
bash cham.sh
SANITIZE=1 bash cham.sh</code></pre>

<p><strong>1. Output biên dịch đa tệp bằng <code>make</code> (chạy thật trên máy soạn — 0 cảnh báo):</strong></p>
<div class="out">rm -f main.o device.o storage.o labflow
cc -std=c11 -Wall -Wextra -c main.c -o main.o
cc -std=c11 -Wall -Wextra -c device.c -o device.o
cc -std=c11 -Wall -Wextra -c storage.c -o storage.o
cc -std=c11 -Wall -Wextra -o labflow main.o device.o storage.o</div>

<p><strong>2. Output chấm toàn bộ 22 test (17 test PE hiện + ẩn và 5 kịch bản nghiệm thu LabFlow):</strong></p>
<div class="out">=== PE q1 (pe/q1.c) ===
  [DAT]  q1-1 (hien)
  [DAT]  q1-2 (hien)
  [DAT]  q1-h1 (an)
  [DAT]  q1-h2 (an)
  [DAT]  q1-h3 (an)
  -&gt; q1: 5/5 test DAT (2.00 / 2.0 diem PE)
=== PE q2 (pe/q2.c) ===
  [DAT]  q2-1 (hien)
  [DAT]  q2-2 (hien)
  [DAT]  q2-h1 (an)
  [DAT]  q2-h2 (an)
  -&gt; q2: 4/4 test DAT (2.50 / 2.5 diem PE)
=== PE q3 (pe/q3.c) ===
  [DAT]  q3-1 (hien)
  [DAT]  q3-2 (hien)
  [DAT]  q3-h1 (an)
  [DAT]  q3-h2 (an)
  -&gt; q3: 4/4 test DAT (2.50 / 2.5 diem PE)
=== PE q4 (pe/q4.c) ===
  [DAT]  q4-1 (hien)
  [DAT]  q4-2 (hien)
  [DAT]  q4-h1 (an)
  [DAT]  q4-h2 (an)
  -&gt; q4: 4/4 test DAT (3.00 / 3.0 diem PE)
=== LABFLOW CONSOLE (labflow/) ===
  [DAT]  acc1-crud
  [DAT]  acc2-search-sort
  [DAT]  acc3-empty-edge
  [DAT]  acc3-reload
  [DAT]  acc4-dirty-load
----------------------------------------
DIEM PE MO PHONG: 10.00 / 10.00
KET QUA TONG: 22/22 test DAT</div>

<p><strong>3. Output kiểm tra chi tiết từng kịch bản nghiệm thu LabFlow (chạy trực tiếp <code>./labflow</code> trên 4 bộ dữ liệu):</strong></p>
<p><em>Kịch bản <code>acc1-crud</code> (nạp <code>seed.dat</code> → thêm thiết bị có ký tự <code>|</code> → chặn trùng mã → mượn vượt mức → chặn xoá khi đang mượn → trả hết → xoá thành công → lưu):</em></p>
<div class="out">Loaded 4 device(s) from work/db1.dat (skipped 0).
Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
IOT-001    | Esp32 S3 Devkit              |    7/  10 |   25.50
LAB-004    | Oscilloscope 100mhz          |    2/   2 |  120.00
IOT-002    | Arduino Uno R4               |    8/   8 |   18.00
SEN-003    | Dht22 Sensor Kit             |   12/  15 |   18.00
TOTAL_DEVICES: 4 | TOTAL_UNITS: 35 | AVAILABLE_UNITS: 29
ADDED: IOT-005 | Stm32 Nucleo F4 (qty=6, fee=35.00)
ERROR: Duplicate code IOT-001.
BORROWED: IOT-005 (-2, avail=4/6)
ERROR: Not enough units available.
ERROR: Device IOT-005 has active loans.
RETURNED: IOT-005 (+2, avail=6/6)
DELETED: IOT-005
SAVED: 4 device(s) to work/db1.dat.
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
IOT-001    | Esp32 S3 Devkit              |    7/  10 |   25.50
LAB-004    | Oscilloscope 100mhz          |    2/   2 |  120.00
IOT-002    | Arduino Uno R4               |    8/   8 |   18.00
SEN-003    | Dht22 Sensor Kit             |   12/  15 |   18.00
TOTAL_DEVICES: 4 | TOTAL_UNITS: 35 | AVAILABLE_UNITS: 29
Bye!</div>

<p><em>Kịch bản <code>acc2-search-sort</code> (tìm không phân biệt hoa/thường → sắp theo tên A–Z → sắp theo phí giảm dần có phá hoà <code>IOT-002</code> trước <code>SEN-003</code>):</em></p>
<div class="out">Loaded 4 device(s) from work/db2.dat (skipped 0).
Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
IOT-001    | Esp32 S3 Devkit              |    7/  10 |   25.50
IOT-002    | Arduino Uno R4               |    8/   8 |   18.00
MATCHES: 2
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
SEN-003    | Dht22 Sensor Kit             |   12/  15 |   18.00
MATCHES: 1
MATCHES: 0
SORTED: NAME_ASC
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
IOT-002    | Arduino Uno R4               |    8/   8 |   18.00
SEN-003    | Dht22 Sensor Kit             |   12/  15 |   18.00
IOT-001    | Esp32 S3 Devkit              |    7/  10 |   25.50
LAB-004    | Oscilloscope 100mhz          |    2/   2 |  120.00
TOTAL_DEVICES: 4 | TOTAL_UNITS: 35 | AVAILABLE_UNITS: 29
SORTED: FEE_DESC
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
LAB-004    | Oscilloscope 100mhz          |    2/   2 |  120.00
IOT-001    | Esp32 S3 Devkit              |    7/  10 |   25.50
IOT-002    | Arduino Uno R4               |    8/   8 |   18.00
SEN-003    | Dht22 Sensor Kit             |   12/  15 |   18.00
TOTAL_DEVICES: 4 | TOTAL_UNITS: 35 | AVAILABLE_UNITS: 29
SAVED: 4 device(s) to work/db2.dat.
Bye!</div>

<p><em>Kịch bản <code>acc3-empty-edge</code> và <code>acc3-reload</code> (khởi động khi chưa có tệp không sập → thêm 5 thiết bị buộc <code>realloc</code> từ 4 lên 8 → mượn 1 → lưu → mở lại đọc đúng 5 dòng, 0 bản ghi lặp):</em></p>
<div class="out">Starting with empty inventory (work/db3.dat not found).
Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]
Inventory is empty.
ADDED: D-01 | Raspberry Pi 5 (qty=3, fee=85.00)
ADDED: D-02 | Multimeter Fluke (qty=3, fee=40.00)
ADDED: D-03 | Soldering Station (qty=5, fee=30.00)
ADDED: D-04 | Power Supply Dc (qty=4, fee=60.00)
ADDED: D-05 | Servo Kit Sg90 (qty=12, fee=15.00)
BORROWED: D-02 (-1, avail=2/3)
SAVED: 5 device(s) to work/db3.dat.
Bye!</div>
<div class="out">Loaded 5 device(s) from work/db3.dat (skipped 0).
Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
D-01       | Raspberry Pi 5               |    3/   3 |   85.00
D-02       | Multimeter Fluke             |    2/   3 |   40.00
D-03       | Soldering Station            |    5/   5 |   30.00
D-04       | Power Supply Dc              |    4/   4 |   60.00
D-05       | Servo Kit Sg90               |   12/  12 |   15.00
TOTAL_DEVICES: 5 | TOTAL_UNITS: 27 | AVAILABLE_UNITS: 26
Bye!</div>

<p><em>Kịch bản <code>acc4-dirty-load</code> (nạp tệp <code>dirty.dat</code> chứa dòng thiếu cột, <code>avail &gt; total</code> và mã trùng → nạp đúng 2 dòng sạch, bỏ qua đúng 3 dòng hỏng):</em></p>
<div class="out">Loaded 2 device(s) from work/db4.dat (skipped 3).
Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]
CODE       | NAME                         | AVAIL/TOT |     FEE
-----------+------------------------------+-----------+--------
IOT-001    | Esp32 S3 Devkit              |    7/  10 |   25.50
SEN-009    | Logic Analyzer               |    4/   4 |   45.00
TOTAL_DEVICES: 2 | TOTAL_UNITS: 14 | AVAILABLE_UNITS: 11
Bye!</div>

<p><strong>4. Output quét lỗi bộ nhớ với AddressSanitizer + UBSan (<code>SANITIZE=1 bash cham.sh</code>):</strong></p>
<div class="out">=== PE q1 (pe/q1.c) ===
  [DAT]  q1-1 (hien)
  [DAT]  q1-2 (hien)
  [DAT]  q1-h1 (an)
  [DAT]  q1-h2 (an)
  [DAT]  q1-h3 (an)
  -&gt; q1: 5/5 test DAT (2.00 / 2.0 diem PE)
=== PE q2 (pe/q2.c) ===
  [DAT]  q2-1 (hien)
  [DAT]  q2-2 (hien)
  [DAT]  q2-h1 (an)
  [DAT]  q2-h2 (an)
  -&gt; q2: 4/4 test DAT (2.50 / 2.5 diem PE)
=== PE q3 (pe/q3.c) ===
  [DAT]  q3-1 (hien)
  [DAT]  q3-2 (hien)
  [DAT]  q3-h1 (an)
  [DAT]  q3-h2 (an)
  -&gt; q3: 4/4 test DAT (2.50 / 2.5 diem PE)
=== PE q4 (pe/q4.c) ===
  [DAT]  q4-1 (hien)
  [DAT]  q4-2 (hien)
  [DAT]  q4-h1 (an)
  [DAT]  q4-h2 (an)
  -&gt; q4: 4/4 test DAT (3.00 / 3.0 diem PE)
=== LABFLOW CONSOLE (labflow/) ===
  [DAT]  acc1-crud
  [DAT]  acc2-search-sort
  [DAT]  acc3-empty-edge
  [DAT]  acc3-reload
  [DAT]  acc4-dirty-load
----------------------------------------
DIEM PE MO PHONG: 10.00 / 10.00
KET QUA TONG: 22/22 test DAT</div>
<p><em>Ghi chú nền tảng:</em> trên macOS arm64 (Apple clang 21.0.0) và Linux/WSL, <code>SANITIZE=1</code> hoạt động sẵn để bắt tràn mảng, đọc vùng nhớ đã <code>free</code> và hành vi không xác định (UB). Một số bản MinGW/Dev-C++ đời cũ trên Windows không đi kèm runtime ASan — khi đó bạn dùng lệnh mặc định <code>bash cham.sh</code> và rà tay từng cặp <code>malloc</code>/<code>free</code>, <code>fopen</code>/<code>fclose</code>.</p>

<h3>📊 Rubric chấm (10 điểm)</h3>
<p>Tự chấm bài của bạn theo bảng tiêu chí 10 điểm dưới đây (tổng điểm của 8 mục cộng lại đúng bằng <strong>10.0 điểm</strong>). <em>Lưu ý về hai thang điểm:</em> dòng <code>DIEM PE MO PHONG</code> của <code>bash cham.sh pe</code> là thang 10 riêng cho 4 câu PE (2.0 + 2.5 + 2.5 + 3.0 = 10.0), còn bảng rubric dưới đây là thang chấm <strong>cả dự án</strong> 10 điểm, trong đó 4 câu PE chiếm <strong>5.0 điểm</strong> (1.0 + 1.0 + 1.5 + 1.5) và LabFlow Console chiếm <strong>5.0 điểm</strong>:</p>
<table>
  <thead>
    <tr><th>Tiêu chí đánh giá</th><th>Điểm</th><th>Cách tự kiểm chứng</th></tr>
  </thead>
  <tbody>
    <tr><td>PE Q1 — Tính phí phòng lab, rẽ nhánh <code>switch</code>/<code>else if</code>, ép kiểu (Chương 2–4)</td><td>1.0</td><td><code>bash cham.sh q1</code> đạt 5/5 test (gồm ca giảm 10% đúng mốc <code>180</code>, chữ thường <code>'c'</code> và ca <code>INVALID</code>).</td></tr>
    <tr><td>PE Q2 — Vòng lặp canh <code>0</code>, tách 3 hàm thuần khiết, không biến toàn cục (Chương 4–5, 7)</td><td>1.0</td><td><code>bash cham.sh q2</code> đạt 4/4 test (gồm ca toàn số âm, ca <code>NO_VALID_DATA</code> và ca hoà <code>sumDigits</code>).</td></tr>
    <tr><td>PE Q3 — Cấp phát động <code>malloc</code>/<code>free</code>, sắp xếp chọn, lọc trùng &amp; tìm nhị phân (Chương 6, 8)</td><td>1.5</td><td><code>bash cham.sh q3</code> đạt 4/4 test, không dấu cách thừa cuối dòng <code>SORTED:</code>, trung vị chẵn/lẻ đúng.</td></tr>
    <tr><td>PE Q4 — Đọc dòng <code>fgets</code>, chuẩn hoá <code>Title Case</code> &amp; tìm từ khoá không phân biệt hoa/thường (Chương 7, 9)</td><td>1.5</td><td><code>bash cham.sh q4</code> đạt 4/4 test (gồm ca chứa <code>&#92;t</code>, chuỗi toàn khoảng trắng <code>&lt;EMPTY&gt;</code> và từ khoá HOA).</td></tr>
    <tr><td>LabFlow — Mảng động <code>listReserve</code>, chuẩn hoá chống <code>|</code> và CRUD có chốt chặn xoá (Chương 6, 8, 9)</td><td>2.0</td><td><code>acc1-crud</code> và <code>acc3-empty-edge</code> xanh; thêm &gt; 4 phần tử kích hoạt <code>realloc</code> qua con trỏ tạm <code>tmp</code> an toàn.</td></tr>
    <tr><td>LabFlow — Tìm kiếm không phân biệt hoa/thường và sắp xếp 2 chế độ có phá hoà (Chương 8, 9)</td><td>1.0</td><td><code>acc2-search-sort</code> xanh; đồng phí <code>18.00</code> xếp đúng <code>IOT-002</code> trước <code>SEN-003</code>.</td></tr>
    <tr><td>LabFlow — Cứu 3 lỗi sự cố <code>storage.c</code> &amp; đọc/ghi tệp bền vững (Chương 10)</td><td>1.0</td><td><code>acc3-reload</code> và <code>acc4-dirty-load</code> xanh; không sập khi thiếu tệp, không lặp dòng cuối, có <code>fclose</code> và kiểm lỗi.</td></tr>
    <tr><td>Kiến trúc nhiều tệp <code>.h</code>/<code>.c</code>, header guard, <code>Makefile</code>, 0 cảnh báo &amp; vệ sinh bộ nhớ (N1–N4)</td><td>1.0</td><td><code>make clean &amp;&amp; make</code> 0 cảnh báo dưới <code>-std=c11 -Wall -Wextra</code>; mọi <code>malloc</code> có <code>free</code>; <code>SANITIZE=1</code> đạt 22/22 (nếu máy hỗ trợ).</td></tr>
    <tr><td><strong>Tổng điểm</strong></td><td><strong>10</strong></td><td>Mục tiêu tự đặt của dự án: tổng &gt;= 8.0/10 là mức tốt và không dính điểm liệt nào bên dưới (điều kiện qua môn thật của PRF192 xem bài <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-dieu-kien-qua-mon">Điều kiện qua môn</a>).</td></tr>
  </tbody>
</table>

<div class="callout danger"><p><strong>Quy tắc điểm liệt (tự động 0 điểm phần tương ứng):</strong></p><ul><li><strong>Không biên dịch được:</strong> tệp nào lỗi cú pháp hoặc lỗi liên kết (<em>linker error</em>) nhận ngay <strong>0 điểm</strong> cho câu/phần đó — đúng kỷ luật phòng thi PE.</li><li><strong>Mất dữ liệu hoặc sập khi thiếu tệp:</strong> để sót lỗi <code>fp == NULL</code> gây <code>SIGSEGV</code> hoặc ghi đè làm hỏng tệp dữ liệu nhận <strong>0 điểm</strong> mục lưu trữ tệp tin.</li><li><strong>Vi phạm an toàn bộ nhớ / chuẩn C11:</strong> dùng <code>gets</code>, <code>fflush(stdin)</code>, tràn bộ đệm, rò rỉ <code>malloc</code> không <code>free</code> hoặc báo lỗi ASan/UBSan nhận <strong>0 điểm</strong> mục vệ sinh bộ nhớ.</li><li><strong>Gian lận in cứng đáp án (hardcode):</strong> in thẳng kết quả của bộ test thay vì cài thuật toán chung nhận <strong>0 điểm toàn bài</strong>.</li></ul></div>

<h3>⚠️ Lỗi hay gặp</h3>
<p>Dưới đây là 5 lỗi khiến sinh viên mất điểm nhiều nhất khi ghép kiến thức cả 10 chương vào đề tổng hợp:</p>
<ol>
  <li><strong>Chia số nguyên và khởi tạo <code>min = 0, max = 0</code> (Chương 2–4):</strong> <em>Triệu chứng:</em> Q1 in <code>HOURS: 2.00</code> thay vì <code>2.50</code>, hoặc Q2 trên dãy toàn số âm <code>-29 -7 -19 -3</code> in <code>MAX: 0</code>. <em>Nguyên nhân:</em> viết <code>minutes / 60</code> (cả hai đều <code>int</code>) và khởi tạo <code>maxVal = 0</code>. <em>Cách sửa:</em> ép kiểu trước phép chia <code>(double)minutes / 60.0</code> và khởi tạo <code>minVal = maxVal = x</code> ngay tại mẫu hợp lệ đầu tiên (<code>validCount == 0</code>).</li>
  <li><strong>Trộn <code>scanf("%d")</code> với <code>fgets</code> làm trôi lệnh menu (Chương 7, 9):</strong> <em>Triệu chứng:</em> chọn chức năng <code>2</code> thêm thiết bị nhưng chương trình tự nhảy qua ô nhập mã, báo lỗi rỗng. <em>Nguyên nhân:</em> <code>scanf</code> để lại ký tự <code>'&#92;n'</code> trong bộ đệm <code>stdin</code> nên <code>fgets</code> kế tiếp đọc ngay dòng trống. <em>Cách sửa:</em> đọc <strong>mọi</strong> dòng nhập trong <code>main.c</code> bằng một hàm <code>readLine</code> dùng <code>fgets</code> rồi bóc số bằng <code>sscanf</code>.</li>
  <li><strong>Ghi đè thẳng <code>list-&gt;items = realloc(...)</code> (Chương 6, Nâng cao N2):</strong> <em>Triệu chứng:</em> khi hệ thống thiếu RAM và <code>realloc</code> trả <code>NULL</code>, con trỏ cũ bị ghi đè thành <code>NULL</code> khiến toàn bộ mảng thiết bị đang có bị mất dấu trên Heap (rò rỉ không thể <code>free</code>). <em>Cách sửa:</em> luôn hứng kết quả vào con trỏ tạm <code>Device *tmp = realloc(...)</code>; chỉ khi <code>tmp != NULL</code> mới gán <code>list-&gt;items = tmp</code>.</li>
  <li><strong>Quên ép kiểu <code>(unsigned char)</code> cho hàm <code>ctype.h</code> (Chương 7, 9):</strong> <em>Triệu chứng:</em> gặp ký tự ngoài ASCII (byte âm khi <code>char</code> có dấu trên x86) gây hành vi không xác định (UB). <em>Cách sửa:</em> luôn truyền <code>(unsigned char)ch</code> vào <code>isspace</code>, <code>toupper</code>, <code>tolower</code>.</li>
  <li><strong>Lệch định dạng một dấu cách cuối dòng ở bài PE (Chương 2, 8):</strong> <em>Triệu chứng:</em> kết quả tính đúng hết nhưng <code>cham.sh</code> vẫn báo <code>[SAI]</code> ở dòng <code>SORTED:</code>. <em>Nguyên nhân:</em> viết <code>printf("%d ", tags[i])</code> để lại một dấu cách thừa sau phần tử cuối. <em>Cách sửa:</em> in <code>printf("SORTED:")</code> rồi mỗi phần tử in <code>printf(" %d", tags[i])</code> (dấu cách đặt <em>trước</em> mỗi số).</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>while (!feof(fp))</code> và quên kiểm <code>fp == NULL</code> / <code>fclose(fp)</code>.</strong> Trong C, cờ <code>EOF</code> chỉ được bật <em>sau khi</em> một lệnh đọc thất bại. Vì vậy <code>while (!feof(fp))</code> luôn chạy thừa thêm 1 vòng sau dòng cuối cùng, xử lý lại nội dung cũ nằm trong mảng <code>line</code> (chính là nguyên nhân gây <code>skipped 1</code> bí ẩn ở Mốc 6). Hãy luôn dùng trực tiếp giá trị trả về của hàm đọc: <code>while (fgets(line, (int)sizeof(line), fp) != NULL)</code>, kiểm <code>if (fp == NULL) return -1;</code> ngay sau <code>fopen</code>, và luôn kiểm <code>fclose(fp) != 0</code> khi ghi tệp để chắc chắn bộ đệm đã xả trọn xuống đĩa.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bảo mật và toàn vẹn dữ liệu trong C (tràn bộ đệm, chuỗi định dạng &amp; chèn dấu phân cách).</strong> Trong dự án thật hoặc firmware IoT, kẻ xấu không cần phá mật khẩu mà chỉ cần nhập một tên thiết bị dài 300 ký tự (làm tràn bộ đệm nếu bạn dùng <code>gets</code>/<code>strcpy</code>/<code>%s</code> không giới hạn độ rộng), nhập chuỗi chứa <code>%x%x%n</code> vào <code>printf(userInput)</code> (lỗ hổng <em>format string</em>), hoặc nhập tên chứa ký tự phân cách <code>ESP32|999|999|0.00</code> để chèn thêm cột giả vào tệp <code>seed.dat</code> (tương tự CSV/log injection ở backend web). Cách phòng vệ trong bài này: giới hạn độ rộng trong <code>fgets</code> và <code>%15[^|]|%47[^|]</code>, luôn in chuỗi bằng <code>printf("%s", ...)</code>, và loại bỏ/thay thế mọi ký tự <code>'|'</code> trong <code>normalizeCode</code> / <code>normalizeName</code>.</p></div>

<h3>💡 Gợi ý</h3>
<p>Hãy tự làm trước ít nhất 30 phút. Chỉ mở từng bậc khi thật sự bí:</p>

<details><summary>Gợi ý 1 — Hướng tổ chức Q1–Q4 và kiến trúc LabFlow</summary>
<p><strong>Với PE (Q1–Q4):</strong> đọc lại câu lệnh in ra ở từng tệp <code>pe/tests/q*-1.ans</code> để không gõ nhầm nhãn (ví dụ <code>PER_MEMBER:</code> hay <code>MAX_DSUM_VAL: 29 (11)</code>). Ở Q2, không dùng biến toàn cục — khai báo mọi bộ đếm bên trong <code>main</code> và truyền từng giá trị <code>x</code> vào 3 hàm thuần khiết <code>isValidReading</code>, <code>isPrime</code>, <code>sumDigits</code>. Ở Q3, viết từng hàm nhỏ từ dưới lên (<code>swapInt</code> → <code>selectionSortAsc</code> → <code>deduplicateSorted</code> → <code>binarySearch</code>) rồi mới ghép trong <code>main</code>.</p>
<p><strong>Với LabFlow:</strong> <code>main.c</code> đã lo trọn phần đọc dòng và menu nên bạn chỉ cần tập trung vào hai tệp: <code>device.c</code> (Mốc 2–5) và <code>storage.c</code> (Mốc 6). Hãy đọc kỹ chữ ký hàm trong <code>device.h</code> để biết chính xác mã trả về quy ước (ví dụ <code>listAddRecord</code> trả <code>0</code> khi thành công, <code>-1</code> dữ liệu sai, <code>-2</code> trùng mã, <code>-3</code> hết bộ nhớ).</p>
</details>

<details><summary>Gợi ý 2 — Bẫy biên quan trọng ở từng hàm</summary>
<ul>
  <li><strong>Q2 (<code>isPrime</code> &amp; <code>sumDigits</code>):</strong> với <code>x &lt; 2</code> (kể cả số âm), <code>isPrime</code> trả ngay <code>0</code>. Trong <code>sumDigits</code>, lấy <code>int v = abs(x);</code> trước vòng <code>while (v &gt; 0)</code>. Khởi tạo <code>bestDsum = -1</code> và chỉ cập nhật khi <code>dsum &gt; bestDsum</code> (dấu lớn hơn ngặt <code>&gt;</code> để tự động giữ số xuất hiện đầu tiên khi hoà).</li>
  <li><strong>Q3 (<code>deduplicateSorted</code>):</strong> dùng kỹ thuật hai chỉ số <code>writeIdx = 1</code> và <code>readIdx = 1..n-1</code>; mỗi khi <code>arr[readIdx] != arr[writeIdx - 1]</code> thì chép <code>arr[writeIdx++] = arr[readIdx]</code>. Trong <code>binarySearch</code>, tính giữa bằng <code>left + (right - left) / 2</code> để tránh tràn số nguyên.</li>
  <li><strong>LabFlow (<code>listReserve</code> &amp; <code>listDeleteByCode</code>):</strong> trong <code>listReserve</code>, nếu <code>minCapacity &lt;= list-&gt;capacity</code> thì trả <code>1</code> ngay; nếu không, tính <code>newCap = (list-&gt;capacity == 0) ? 4 : list-&gt;capacity</code> rồi nhân đôi tới khi <code>&gt;= minCapacity</code>, gọi <code>realloc</code> vào <code>Device *tmp</code>. Trong <code>listDeleteByCode</code>, kiểm tra <code>list-&gt;items[idx].qtyAvailable &lt; list-&gt;items[idx].qtyTotal</code> trả <code>-2</code> trước khi dịch trái <code>for (int i = idx; i &lt; list-&gt;count - 1; i++)</code>.</li>
  <li><strong>LabFlow (<code>listSortByNameAsc</code> &amp; <code>listSortByFeeDesc</code>):</strong> viết hàm nội bộ <code>static void swapDevice(Device *a, Device *b)</code> và <code>static int compareIgnoreCase(const char *a, const char *b)</code> ngay trong <code>device.c</code>. Khi tên (hoặc phí) bằng nhau, phá hoà bằng <code>strcmp(list-&gt;items[j].code, list-&gt;items[best].code) &lt; 0</code>.</li>
</ul>
</details>

<details><summary>Gợi ý 3 — Gần lời giải cho Mốc 6 (3 lỗi trong <code>storage.c</code>) và <code>normalizeName</code></summary>
<p><strong>1. Cách chuẩn hoá <code>normalizeName</code> bằng hai cờ trạng thái:</strong> duy trì <code>inWord = 0</code> và <code>needSpace = 0</code>. Khi gặp khoảng trắng hoặc <code>'|'</code>: nếu đang <code>inWord</code> thì bật <code>needSpace = 1</code> và tắt <code>inWord = 0</code>. Khi gặp ký tự thường: nếu <code>needSpace</code> đang bật và còn chỗ (<code>w &lt; dstSize - 1</code>) thì ghi <code>' '</code> và tắt <code>needSpace</code>; sau đó ghi <code>toupper(ch)</code> nếu <code>!inWord</code> (rồi bật <code>inWord = 1</code>), ngược lại ghi <code>tolower(ch)</code>. Cuối vòng lặp luôn chốt <code>dst[w] = '&#92;0'</code>.</p>
<p><strong>2. Chính xác 3 chỗ cần vá trong <code>labflow/storage.c</code>:</strong></p>
<ul>
  <li>Ngay sau <code>FILE *fp = fopen(filePath, "r");</code>: thêm <code>if (fp == NULL) &#123; return -1; &#125;</code>.</li>
  <li>Đổi <code>while (!feof(fp)) &#123; fgets(...);</code> thành <code>while (fgets(line, (int)sizeof(line), fp) != NULL) &#123;</code>, đồng thời kiểm tra <code>if (fclose(fp) != 0)</code> ở cuối <code>loadDevicesFromFile</code>.</li>
  <li>Trong <code>saveDevicesToFile</code>: kiểm tra <code>if (fprintf(...) &lt; 0) &#123; fclose(fp); return -2; &#125;</code> trong vòng lặp, và trước <code>return list-&gt;count;</code> bắt buộc thêm <code>if (fclose(fp) != 0) &#123; return -3; &#125;</code>.</li>
</ul>
</details>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Toàn bộ mã lời giải bên dưới đã được đặt trong thư mục chạy thật, biên dịch 0 lỗi, 0 cảnh báo với <code>-std=c11 -Wall -Wextra</code> và vượt qua <strong>22/22 test</strong> ở cả chế độ thường lẫn <code>SANITIZE=1</code> (ASan + UBSan).</p>

<h4>1. Lời giải PE mô phỏng: <code>pe/q1.c</code></h4>
<pre><code class="language-c">#include &lt;stdio.h&gt;

int main(void) {
    char roomType = '&#92;0';
    int minutes = 0;
    int members = 0;

    if (scanf(" %c %d %d", &amp;roomType, &amp;minutes, &amp;members) != 3) {
        printf("INVALID&#92;n");
        return 0;
    }

    double hourlyRate = 0.0;
    switch (roomType) {
        case 'A':
        case 'a':
            hourlyRate = 40.0;
            break;
        case 'B':
        case 'b':
            hourlyRate = 65.0;
            break;
        case 'C':
        case 'c':
            hourlyRate = 120.0;
            break;
        default:
            printf("INVALID&#92;n");
            return 0;
    }

    if (minutes &lt;= 0 || minutes &gt; 600 || members &lt;= 0 || members &gt; 50) {
        printf("INVALID&#92;n");
        return 0;
    }

    double hours = (double)minutes / 60.0;
    double rawFee = hourlyRate * hours;
    double finalFee = (minutes &gt;= 180) ? (rawFee * 0.90) : rawFee;
    double perMember = finalFee / (double)members;

    const char *tier = "LOW";
    if (finalFee &gt;= 200.0) {
        tier = "HIGH";
    } else if (finalFee &gt;= 80.0) {
        tier = "MEDIUM";
    }

    printf("HOURS: %.2f&#92;n", hours);
    printf("TOTAL: %.2f&#92;n", finalFee);
    printf("PER_MEMBER: %.2f&#92;n", perMember);
    printf("TIER: %s&#92;n", tier);
    return 0;
}</code></pre>
<p><em>Vì sao viết như vậy:</em> xếp chồng <code>case 'A': case 'a':</code> gọn và tuân thủ chuẩn <code>switch</code> Chương 4; ép kiểu <code>(double)minutes / 60.0</code> chặn tuyệt đối bẫy chia nguyên; dùng <code>const char *tier</code> giảm lặp <code>printf</code>.</p>

<h4>2. Lời giải PE mô phỏng: <code>pe/q2.c</code></h4>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

int isValidReading(int x);
int isPrime(int x);
int sumDigits(int x);

int main(void) {
    int x = 0;
    int validCount = 0;
    int rejectedCount = 0;
    int minVal = 0;
    int maxVal = 0;
    long totalSum = 0L;
    int primeCount = 0;
    int bestDsumVal = 0;
    int bestDsum = -1;

    while (scanf("%d", &amp;x) == 1 &amp;&amp; x != 0) {
        if (!isValidReading(x)) {
            rejectedCount++;
            continue;
        }

        if (validCount == 0) {
            minVal = x;
            maxVal = x;
        } else {
            if (x &lt; minVal) {
                minVal = x;
            }
            if (x &gt; maxVal) {
                maxVal = x;
            }
        }

        validCount++;
        totalSum += (long)x;

        if (isPrime(x)) {
            primeCount++;
        }

        int dsum = sumDigits(x);
        if (dsum &gt; bestDsum) {
            bestDsum = dsum;
            bestDsumVal = x;
        }
    }

    printf("VALID: %d&#92;n", validCount);
    printf("REJECTED: %d&#92;n", rejectedCount);
    if (validCount == 0) {
        printf("NO_VALID_DATA&#92;n");
        return 0;
    }

    double avg = (double)totalSum / (double)validCount;
    printf("MIN: %d&#92;n", minVal);
    printf("MAX: %d&#92;n", maxVal);
    printf("AVG: %.2f&#92;n", avg);
    printf("PRIME_COUNT: %d&#92;n", primeCount);
    printf("MAX_DSUM_VAL: %d (%d)&#92;n", bestDsumVal, bestDsum);
    return 0;
}

int isValidReading(int x) {
    return (x &gt;= -500 &amp;&amp; x &lt;= 500 &amp;&amp; x != 0);
}

int isPrime(int x) {
    if (x &lt; 2) {
        return 0;
    }
    for (int i = 2; i * i &lt;= x; i++) {
        if (x % i == 0) {
            return 0;
        }
    }
    return 1;
}

int sumDigits(int x) {
    int v = abs(x);
    int sum = 0;
    while (v &gt; 0) {
        sum += v % 10;
        v /= 10;
    }
    return sum;
}</code></pre>
<p><em>Vì sao viết như vậy:</em> không có bất kỳ biến toàn cục nào (<em>data coupling</em>); tích luỹ tổng vào kiểu <code>long</code> để dự phòng luồng dữ liệu dài; khởi tạo <code>minVal</code> và <code>maxVal</code> tại <code>validCount == 0</code> xử lý đúng cả dãy toàn số âm.</p>

<h4>3. Lời giải PE mô phỏng: <code>pe/q3.c</code></h4>
<pre><code class="language-c">#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;

void swapInt(int *a, int *b);
void selectionSortAsc(int *arr, int n);
int deduplicateSorted(int *arr, int n);
int binarySearch(const int *arr, int n, int target);

int main(void) {
    int n = 0;
    if (scanf("%d", &amp;n) != 1 || n &lt;= 0) {
        printf("EMPTY&#92;n");
        return 0;
    }

    int *tags = (int *)malloc((size_t)n * sizeof(int));
    if (tags == NULL) {
        printf("MEMORY_ERROR&#92;n");
        return 1;
    }

    for (int i = 0; i &lt; n; i++) {
        if (scanf("%d", tags + i) != 1) {
            free(tags);
            tags = NULL;
            printf("INVALID_INPUT&#92;n");
            return 1;
        }
    }

    int target = 0;
    if (scanf("%d", &amp;target) != 1) {
        free(tags);
        tags = NULL;
        printf("INVALID_INPUT&#92;n");
        return 1;
    }

    selectionSortAsc(tags, n);
    int uniqueCount = deduplicateSorted(tags, n);
    int targetIdx = binarySearch(tags, uniqueCount, target);

    double median = 0.0;
    if (uniqueCount % 2 == 1) {
        median = (double)tags[uniqueCount / 2];
    } else {
        median = ((double)tags[uniqueCount / 2 - 1] + (double)tags[uniqueCount / 2]) / 2.0;
    }

    printf("UNIQUE_COUNT: %d&#92;n", uniqueCount);
    printf("SORTED:");
    for (int i = 0; i &lt; uniqueCount; i++) {
        printf(" %d", tags[i]);
    }
    printf("&#92;n");
    printf("TARGET_INDEX: %d&#92;n", targetIdx);
    printf("MEDIAN: %.2f&#92;n", median);

    free(tags);
    tags = NULL;
    return 0;
}

void swapInt(int *a, int *b) {
    int tmp = *a;
    *a = *b;
    *b = tmp;
}

void selectionSortAsc(int *arr, int n) {
    for (int i = 0; i &lt; n - 1; i++) {
        int minIdx = i;
        for (int j = i + 1; j &lt; n; j++) {
            if (arr[j] &lt; arr[minIdx]) {
                minIdx = j;
            }
        }
        if (minIdx != i) {
            swapInt(&amp;arr[i], &amp;arr[minIdx]);
        }
    }
}

int deduplicateSorted(int *arr, int n) {
    if (n &lt;= 0) {
        return 0;
    }
    int writeIdx = 1;
    for (int readIdx = 1; readIdx &lt; n; readIdx++) {
        if (arr[readIdx] != arr[writeIdx - 1]) {
            arr[writeIdx] = arr[readIdx];
            writeIdx++;
        }
    }
    return writeIdx;
}

int binarySearch(const int *arr, int n, int target) {
    int left = 0;
    int right = n - 1;
    while (left &lt;= right) {
        int mid = left + (right - left) / 2;
        if (arr[mid] == target) {
            return mid;
        }
        if (arr[mid] &lt; target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
    return -1;
}</code></pre>
<p><em>Vì sao viết như vậy:</em> mọi nhánh thoát lỗi đều gọi <code>free(tags); tags = NULL;</code> để không bao giờ rò rỉ bộ nhớ hay tạo con trỏ treo (<em>dangling pointer</em>); in dấu cách đứng trước <code>" %d"</code> đảm bảo 0 dấu cách thừa cuối dòng.</p>

<h4>4. Lời giải PE mô phỏng: <code>pe/q4.c</code></h4>
<pre><code class="language-c">#include &lt;ctype.h&gt;
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

#define MAX_LINE 128
#define MAX_KEY 64

void stripNewline(char *s);
void trimSpaces(char *s);
void normalizeTitle(const char *src, char *dst, int dstSize);
int countWords(const char *norm);
int findIgnoreCase(const char *haystack, const char *needle);

int main(void) {
    char raw[MAX_LINE] = "";
    char key[MAX_KEY] = "";
    char norm[MAX_LINE] = "";

    if (fgets(raw, (int)sizeof(raw), stdin) == NULL) {
        raw[0] = '&#92;0';
    }
    if (fgets(key, (int)sizeof(key), stdin) == NULL) {
        key[0] = '&#92;0';
    }

    stripNewline(raw);
    stripNewline(key);
    trimSpaces(key);
    normalizeTitle(raw, norm, (int)sizeof(norm));

    if (norm[0] == '&#92;0') {
        printf("NORMALIZED: &lt;EMPTY&gt;&#92;n");
        printf("WORDS: 0&#92;n");
        printf("LEN: 0&#92;n");
        printf("MATCH_POS: -1&#92;n");
        return 0;
    }

    int words = countWords(norm);
    int len = (int)strlen(norm);
    int pos = findIgnoreCase(norm, key);

    printf("NORMALIZED: %s&#92;n", norm);
    printf("WORDS: %d&#92;n", words);
    printf("LEN: %d&#92;n", len);
    printf("MATCH_POS: %d&#92;n", pos);
    return 0;
}

void stripNewline(char *s) {
    int n = (int)strlen(s);
    while (n &gt; 0 &amp;&amp; (s[n - 1] == '&#92;n' || s[n - 1] == '&#92;r')) {
        s[n - 1] = '&#92;0';
        n--;
    }
}

void trimSpaces(char *s) {
    int start = 0;
    while (s[start] != '&#92;0' &amp;&amp; isspace((unsigned char)s[start])) {
        start++;
    }
    int len = (int)strlen(s + start);
    while (len &gt; 0 &amp;&amp; isspace((unsigned char)s[start + len - 1])) {
        len--;
    }
    if (start &gt; 0 &amp;&amp; len &gt; 0) {
        memmove(s, s + start, (size_t)len);
    }
    s[len] = '&#92;0';
}

void normalizeTitle(const char *src, char *dst, int dstSize) {
    if (dstSize &lt;= 0) {
        return;
    }
    int w = 0;
    int inWord = 0;
    int needSpace = 0;

    for (int i = 0; src[i] != '&#92;0'; i++) {
        unsigned char ch = (unsigned char)src[i];
        if (isspace(ch)) {
            if (inWord) {
                needSpace = 1;
                inWord = 0;
            }
        } else {
            if (needSpace &amp;&amp; w &lt; dstSize - 1) {
                dst[w++] = ' ';
                needSpace = 0;
            }
            if (w &lt; dstSize - 1) {
                if (!inWord) {
                    dst[w++] = (char)toupper(ch);
                    inWord = 1;
                } else {
                    dst[w++] = (char)tolower(ch);
                }
            }
        }
    }
    dst[w] = '&#92;0';
}

int countWords(const char *norm) {
    if (norm[0] == '&#92;0') {
        return 0;
    }
    int words = 1;
    for (int i = 0; norm[i] != '&#92;0'; i++) {
        if (norm[i] == ' ') {
            words++;
        }
    }
    return words;
}

int findIgnoreCase(const char *haystack, const char *needle) {
    int hLen = (int)strlen(haystack);
    int nLen = (int)strlen(needle);
    if (nLen == 0 || nLen &gt; hLen) {
        return -1;
    }
    for (int i = 0; i &lt;= hLen - nLen; i++) {
        int ok = 1;
        for (int j = 0; j &lt; nLen; j++) {
            int a = tolower((unsigned char)haystack[i + j]);
            int b = tolower((unsigned char)needle[j]);
            if (a != b) {
                ok = 0;
                break;
            }
        }
        if (ok) {
            return i;
        }
    }
    return -1;
}</code></pre>
<p><em>Vì sao viết như vậy:</em> dùng máy trạng thái hai cờ <code>inWord</code> / <code>needSpace</code> giúp chuẩn hoá trong đúng 1 lượt duyệt <code>O(n)</code> không cần cấp phát thêm bộ nhớ; mọi lời gọi <code>ctype.h</code> đều ép <code>(unsigned char)</code> an toàn chuẩn C11.</p>

<h4>5. Lời giải LabFlow Console: <code>labflow/device.h</code></h4>
<pre><code class="language-c">#ifndef LABFLOW_DEVICE_H
#define LABFLOW_DEVICE_H

#define CODE_CAP 16
#define NAME_CAP 48

typedef struct {
    char code[CODE_CAP];
    char name[NAME_CAP];
    int qtyTotal;
    int qtyAvailable;
    double unitFee;
} Device;

typedef struct {
    Device *items;
    int count;
    int capacity;
} DeviceList;

void listInit(DeviceList *list);
void listFree(DeviceList *list);
int listReserve(DeviceList *list, int minCapacity);

void normalizeCode(const char *src, char *dst, int dstSize);
void normalizeName(const char *src, char *dst, int dstSize);
int containsIgnoreCase(const char *haystack, const char *needle);

int listFindByCode(const DeviceList *list, const char *code);
int listAdd(DeviceList *list, const char *rawCode, const char *rawName, int qtyTotal, double unitFee);
int listAddRecord(DeviceList *list, const Device *rec);
int listBorrow(DeviceList *list, const char *code, int amount);
int listReturn(DeviceList *list, const char *code, int amount);
int listDeleteByCode(DeviceList *list, const char *code);

void listSortByNameAsc(DeviceList *list);
void listSortByFeeDesc(DeviceList *list);
void listPrintTable(const DeviceList *list);
int listSearchAndPrint(const DeviceList *list, const char *keyword);

#endif</code></pre>

<h4>6. Lời giải LabFlow Console: <code>labflow/device.c</code></h4>
<pre><code class="language-c">#include "device.h"

#include &lt;ctype.h&gt;
#include &lt;stdio.h&gt;
#include &lt;stdlib.h&gt;
#include &lt;string.h&gt;

static void swapDevice(Device *a, Device *b) {
    Device tmp = *a;
    *a = *b;
    *b = tmp;
}

static int compareIgnoreCase(const char *a, const char *b) {
    int i = 0;
    while (a[i] != '&#92;0' &amp;&amp; b[i] != '&#92;0') {
        int ca = tolower((unsigned char)a[i]);
        int cb = tolower((unsigned char)b[i]);
        if (ca != cb) {
            return ca - cb;
        }
        i++;
    }
    return (unsigned char)a[i] - (unsigned char)b[i];
}

void listInit(DeviceList *list) {
    list-&gt;items = NULL;
    list-&gt;count = 0;
    list-&gt;capacity = 0;
}

void listFree(DeviceList *list) {
    free(list-&gt;items);
    list-&gt;items = NULL;
    list-&gt;count = 0;
    list-&gt;capacity = 0;
}

int listReserve(DeviceList *list, int minCapacity) {
    if (minCapacity &lt;= list-&gt;capacity) {
        return 1;
    }
    int newCap = (list-&gt;capacity == 0) ? 4 : list-&gt;capacity;
    while (newCap &lt; minCapacity) {
        newCap *= 2;
    }
    Device *tmp = (Device *)realloc(list-&gt;items, (size_t)newCap * sizeof(Device));
    if (tmp == NULL) {
        return 0;
    }
    list-&gt;items = tmp;
    list-&gt;capacity = newCap;
    return 1;
}

void normalizeCode(const char *src, char *dst, int dstSize) {
    if (dstSize &lt;= 0) {
        return;
    }
    int w = 0;
    for (int i = 0; src[i] != '&#92;0' &amp;&amp; w &lt; dstSize - 1; i++) {
        unsigned char ch = (unsigned char)src[i];
        if (!isspace(ch) &amp;&amp; ch != '|') {
            dst[w++] = (char)toupper(ch);
        }
    }
    dst[w] = '&#92;0';
}

void normalizeName(const char *src, char *dst, int dstSize) {
    if (dstSize &lt;= 0) {
        return;
    }
    int w = 0;
    int inWord = 0;
    int needSpace = 0;

    for (int i = 0; src[i] != '&#92;0'; i++) {
        unsigned char ch = (unsigned char)src[i];
        if (isspace(ch) || ch == '|') {
            if (inWord) {
                needSpace = 1;
                inWord = 0;
            }
        } else {
            if (needSpace &amp;&amp; w &lt; dstSize - 1) {
                dst[w++] = ' ';
                needSpace = 0;
            }
            if (w &lt; dstSize - 1) {
                if (!inWord) {
                    dst[w++] = (char)toupper(ch);
                    inWord = 1;
                } else {
                    dst[w++] = (char)tolower(ch);
                }
            }
        }
    }
    dst[w] = '&#92;0';
}

int containsIgnoreCase(const char *haystack, const char *needle) {
    int hLen = (int)strlen(haystack);
    int nLen = (int)strlen(needle);
    if (nLen == 0) {
        return 0;
    }
    if (nLen &gt; hLen) {
        return 0;
    }
    for (int i = 0; i &lt;= hLen - nLen; i++) {
        int ok = 1;
        for (int j = 0; j &lt; nLen; j++) {
            if (tolower((unsigned char)haystack[i + j]) != tolower((unsigned char)needle[j])) {
                ok = 0;
                break;
            }
        }
        if (ok) {
            return 1;
        }
    }
    return 0;
}

int listFindByCode(const DeviceList *list, const char *code) {
    char cleanCode[CODE_CAP] = "";
    normalizeCode(code, cleanCode, (int)sizeof(cleanCode));
    for (int i = 0; i &lt; list-&gt;count; i++) {
        if (strcmp(list-&gt;items[i].code, cleanCode) == 0) {
            return i;
        }
    }
    return -1;
}

int listAddRecord(DeviceList *list, const Device *rec) {
    if (rec-&gt;code[0] == '&#92;0' || rec-&gt;name[0] == '&#92;0') {
        return -1;
    }
    if (rec-&gt;qtyTotal &lt; 1 || rec-&gt;qtyAvailable &lt; 0 || rec-&gt;qtyAvailable &gt; rec-&gt;qtyTotal || rec-&gt;unitFee &lt; 0.0) {
        return -1;
    }
    if (listFindByCode(list, rec-&gt;code) &gt;= 0) {
        return -2;
    }
    if (!listReserve(list, list-&gt;count + 1)) {
        return -3;
    }
    list-&gt;items[list-&gt;count] = *rec;
    list-&gt;count++;
    return 0;
}

int listAdd(DeviceList *list, const char *rawCode, const char *rawName, int qtyTotal, double unitFee) {
    Device rec;
    memset(&amp;rec, 0, sizeof(rec));
    normalizeCode(rawCode, rec.code, (int)sizeof(rec.code));
    normalizeName(rawName, rec.name, (int)sizeof(rec.name));
    rec.qtyTotal = qtyTotal;
    rec.qtyAvailable = qtyTotal;
    rec.unitFee = unitFee;
    return listAddRecord(list, &amp;rec);
}

int listBorrow(DeviceList *list, const char *code, int amount) {
    if (amount &lt;= 0) {
        return -1;
    }
    int idx = listFindByCode(list, code);
    if (idx &lt; 0) {
        return -2;
    }
    if (amount &gt; list-&gt;items[idx].qtyAvailable) {
        return -3;
    }
    list-&gt;items[idx].qtyAvailable -= amount;
    return idx;
}

int listReturn(DeviceList *list, const char *code, int amount) {
    if (amount &lt;= 0) {
        return -1;
    }
    int idx = listFindByCode(list, code);
    if (idx &lt; 0) {
        return -2;
    }
    if (list-&gt;items[idx].qtyAvailable + amount &gt; list-&gt;items[idx].qtyTotal) {
        return -3;
    }
    list-&gt;items[idx].qtyAvailable += amount;
    return idx;
}

int listDeleteByCode(DeviceList *list, const char *code) {
    int idx = listFindByCode(list, code);
    if (idx &lt; 0) {
        return -1;
    }
    if (list-&gt;items[idx].qtyAvailable &lt; list-&gt;items[idx].qtyTotal) {
        return -2;
    }
    for (int i = idx; i &lt; list-&gt;count - 1; i++) {
        list-&gt;items[i] = list-&gt;items[i + 1];
    }
    list-&gt;count--;
    return 0;
}

void listSortByNameAsc(DeviceList *list) {
    for (int i = 0; i &lt; list-&gt;count - 1; i++) {
        int best = i;
        for (int j = i + 1; j &lt; list-&gt;count; j++) {
            int cmp = compareIgnoreCase(list-&gt;items[j].name, list-&gt;items[best].name);
            if (cmp &lt; 0 || (cmp == 0 &amp;&amp; strcmp(list-&gt;items[j].code, list-&gt;items[best].code) &lt; 0)) {
                best = j;
            }
        }
        if (best != i) {
            swapDevice(&amp;list-&gt;items[i], &amp;list-&gt;items[best]);
        }
    }
}

void listSortByFeeDesc(DeviceList *list) {
    for (int i = 0; i &lt; list-&gt;count - 1; i++) {
        int best = i;
        for (int j = i + 1; j &lt; list-&gt;count; j++) {
            if (list-&gt;items[j].unitFee &gt; list-&gt;items[best].unitFee ||
                (list-&gt;items[j].unitFee == list-&gt;items[best].unitFee &amp;&amp;
                 strcmp(list-&gt;items[j].code, list-&gt;items[best].code) &lt; 0)) {
                best = j;
            }
        }
        if (best != i) {
            swapDevice(&amp;list-&gt;items[i], &amp;list-&gt;items[best]);
        }
    }
}

static void printHeader(void) {
    printf("%-10s | %-28s | %9s | %7s&#92;n", "CODE", "NAME", "AVAIL/TOT", "FEE");
    printf("-----------+------------------------------+-----------+--------&#92;n");
}

static void printRow(const Device *d) {
    printf("%-10s | %-28s | %4d/%4d | %7.2f&#92;n",
           d-&gt;code, d-&gt;name, d-&gt;qtyAvailable, d-&gt;qtyTotal, d-&gt;unitFee);
}

void listPrintTable(const DeviceList *list) {
    if (list-&gt;count == 0) {
        printf("Inventory is empty.&#92;n");
        return;
    }
    printHeader();
    int sumTotal = 0;
    int sumAvail = 0;
    for (int i = 0; i &lt; list-&gt;count; i++) {
        printRow(&amp;list-&gt;items[i]);
        sumTotal += list-&gt;items[i].qtyTotal;
        sumAvail += list-&gt;items[i].qtyAvailable;
    }
    printf("TOTAL_DEVICES: %d | TOTAL_UNITS: %d | AVAILABLE_UNITS: %d&#92;n",
           list-&gt;count, sumTotal, sumAvail);
}

int listSearchAndPrint(const DeviceList *list, const char *keyword) {
    int matches = 0;
    for (int i = 0; i &lt; list-&gt;count; i++) {
        if (containsIgnoreCase(list-&gt;items[i].code, keyword) ||
            containsIgnoreCase(list-&gt;items[i].name, keyword)) {
            if (matches == 0) {
                printHeader();
            }
            printRow(&amp;list-&gt;items[i]);
            matches++;
        }
    }
    printf("MATCHES: %d&#92;n", matches);
    return matches;
}</code></pre>

<h4>7. Lời giải LabFlow Console: <code>labflow/storage.h</code></h4>
<pre><code class="language-c">#ifndef LABFLOW_STORAGE_H
#define LABFLOW_STORAGE_H

#include "device.h"

int loadDevicesFromFile(DeviceList *list, const char *filePath, int *outSkipped);
int saveDevicesToFile(const DeviceList *list, const char *filePath);

#endif</code></pre>

<h4>8. Lời giải LabFlow Console: <code>labflow/storage.c</code> (đã sửa đủ 3 lỗi Mốc 6)</h4>
<pre><code class="language-c">#include "storage.h"

#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

static void stripLineEnd(char *s) {
    int n = (int)strlen(s);
    while (n &gt; 0 &amp;&amp; (s[n - 1] == '&#92;n' || s[n - 1] == '&#92;r')) {
        s[n - 1] = '&#92;0';
        n--;
    }
}

int loadDevicesFromFile(DeviceList *list, const char *filePath, int *outSkipped) {
    if (outSkipped != NULL) {
        *outSkipped = 0;
    }

    FILE *fp = fopen(filePath, "r");
    if (fp == NULL) {
        return -1;
    }

    char line[256] = "";
    int loaded = 0;
    int skipped = 0;

    while (fgets(line, (int)sizeof(line), fp) != NULL) {
        stripLineEnd(line);
        if (line[0] == '&#92;0') {
            continue;
        }

        char rawCode[CODE_CAP] = "";
        char rawName[NAME_CAP] = "";
        int qtyTotal = 0;
        int qtyAvail = 0;
        double unitFee = 0.0;

        int parsed = sscanf(line, "%15[^|]|%47[^|]|%d|%d|%lf",
                            rawCode, rawName, &amp;qtyTotal, &amp;qtyAvail, &amp;unitFee);
        if (parsed != 5) {
            skipped++;
            continue;
        }

        Device rec;
        memset(&amp;rec, 0, sizeof(rec));
        normalizeCode(rawCode, rec.code, (int)sizeof(rec.code));
        normalizeName(rawName, rec.name, (int)sizeof(rec.name));
        rec.qtyTotal = qtyTotal;
        rec.qtyAvailable = qtyAvail;
        rec.unitFee = unitFee;

        if (listAddRecord(list, &amp;rec) == 0) {
            loaded++;
        } else {
            skipped++;
        }
    }

    if (fclose(fp) != 0) {
        if (outSkipped != NULL) {
            *outSkipped = skipped;
        }
        return -2;
    }

    if (outSkipped != NULL) {
        *outSkipped = skipped;
    }
    return loaded;
}

int saveDevicesToFile(const DeviceList *list, const char *filePath) {
    FILE *fp = fopen(filePath, "w");
    if (fp == NULL) {
        return -1;
    }

    for (int i = 0; i &lt; list-&gt;count; i++) {
        const Device *d = &amp;list-&gt;items[i];
        if (fprintf(fp, "%s|%s|%d|%d|%.2f&#92;n",
                    d-&gt;code, d-&gt;name, d-&gt;qtyTotal, d-&gt;qtyAvailable, d-&gt;unitFee) &lt; 0) {
            fclose(fp);
            return -2;
        }
    }

    if (fclose(fp) != 0) {
        return -3;
    }
    return list-&gt;count;
}</code></pre>

<h4>9. Trình điều phối menu: <code>labflow/main.c</code> và <code>labflow/Makefile</code></h4>
<pre><code class="language-c">#include "device.h"
#include "storage.h"

#include &lt;ctype.h&gt;
#include &lt;stdio.h&gt;
#include &lt;string.h&gt;

#define LINE_BUF 128

static int readLine(char *buf, int bufSize) {
    if (fgets(buf, bufSize, stdin) == NULL) {
        return 0;
    }
    int n = (int)strlen(buf);
    while (n &gt; 0 &amp;&amp; (buf[n - 1] == '&#92;n' || buf[n - 1] == '&#92;r')) {
        buf[n - 1] = '&#92;0';
        n--;
    }
    return 1;
}

static void trimInPlace(char *s) {
    int start = 0;
    while (s[start] != '&#92;0' &amp;&amp; isspace((unsigned char)s[start])) {
        start++;
    }
    int len = (int)strlen(s + start);
    while (len &gt; 0 &amp;&amp; isspace((unsigned char)s[start + len - 1])) {
        len--;
    }
    if (start &gt; 0 &amp;&amp; len &gt; 0) {
        memmove(s, s + start, (size_t)len);
    }
    s[len] = '&#92;0';
}

static void handleAdd(DeviceList *list) {
    char codeBuf[LINE_BUF] = "";
    char nameBuf[LINE_BUF] = "";
    char numBuf[LINE_BUF] = "";
    int qtyTotal = 0;
    double unitFee = 0.0;

    if (!readLine(codeBuf, (int)sizeof(codeBuf)) ||
        !readLine(nameBuf, (int)sizeof(nameBuf)) ||
        !readLine(numBuf, (int)sizeof(numBuf))) {
        printf("ERROR: Incomplete input.&#92;n");
        return;
    }

    if (sscanf(numBuf, "%d %lf", &amp;qtyTotal, &amp;unitFee) != 2) {
        printf("ERROR: Invalid quantity or fee.&#92;n");
        return;
    }

    int rc = listAdd(list, codeBuf, nameBuf, qtyTotal, unitFee);
    if (rc == 0) {
        const Device *added = &amp;list-&gt;items[list-&gt;count - 1];
        printf("ADDED: %s | %s (qty=%d, fee=%.2f)&#92;n",
               added-&gt;code, added-&gt;name, added-&gt;qtyTotal, added-&gt;unitFee);
    } else if (rc == -2) {
        char cleanCode[CODE_CAP] = "";
        normalizeCode(codeBuf, cleanCode, (int)sizeof(cleanCode));
        printf("ERROR: Duplicate code %s.&#92;n", cleanCode);
    } else if (rc == -3) {
        printf("ERROR: Out of memory.&#92;n");
    } else {
        printf("ERROR: Invalid device data.&#92;n");
    }
}

static void handleLoan(DeviceList *list) {
    char buf[LINE_BUF] = "";
    char mode = '&#92;0';
    char code[CODE_CAP] = "";
    int amount = 0;

    if (!readLine(buf, (int)sizeof(buf)) ||
        sscanf(buf, " %c %15s %d", &amp;mode, code, &amp;amount) != 3) {
        printf("ERROR: Expected '&lt;B|R&gt; &lt;code&gt; &lt;amount&gt;'.&#92;n");
        return;
    }

    mode = (char)toupper((unsigned char)mode);
    if (mode == 'B') {
        int idx = listBorrow(list, code, amount);
        if (idx &gt;= 0) {
            const Device *d = &amp;list-&gt;items[idx];
            printf("BORROWED: %s (-%d, avail=%d/%d)&#92;n",
                   d-&gt;code, amount, d-&gt;qtyAvailable, d-&gt;qtyTotal);
        } else if (idx == -2) {
            printf("ERROR: Device not found.&#92;n");
        } else if (idx == -3) {
            printf("ERROR: Not enough units available.&#92;n");
        } else {
            printf("ERROR: Invalid amount.&#92;n");
        }
    } else if (mode == 'R') {
        int idx = listReturn(list, code, amount);
        if (idx &gt;= 0) {
            const Device *d = &amp;list-&gt;items[idx];
            printf("RETURNED: %s (+%d, avail=%d/%d)&#92;n",
                   d-&gt;code, amount, d-&gt;qtyAvailable, d-&gt;qtyTotal);
        } else if (idx == -2) {
            printf("ERROR: Device not found.&#92;n");
        } else if (idx == -3) {
            printf("ERROR: Exceeds total units.&#92;n");
        } else {
            printf("ERROR: Invalid amount.&#92;n");
        }
    } else {
        printf("ERROR: Mode must be B or R.&#92;n");
    }
}

static void handleDelete(DeviceList *list) {
    char codeBuf[LINE_BUF] = "";
    if (!readLine(codeBuf, (int)sizeof(codeBuf))) {
        printf("ERROR: Missing code.&#92;n");
        return;
    }
    char cleanCode[CODE_CAP] = "";
    normalizeCode(codeBuf, cleanCode, (int)sizeof(cleanCode));

    int rc = listDeleteByCode(list, cleanCode);
    if (rc == 0) {
        printf("DELETED: %s&#92;n", cleanCode);
    } else if (rc == -2) {
        printf("ERROR: Device %s has active loans.&#92;n", cleanCode);
    } else {
        printf("ERROR: Device %s not found.&#92;n", cleanCode);
    }
}

static void handleSearch(const DeviceList *list) {
    char keyBuf[LINE_BUF] = "";
    if (!readLine(keyBuf, (int)sizeof(keyBuf))) {
        printf("MATCHES: 0&#92;n");
        return;
    }
    trimInPlace(keyBuf);
    listSearchAndPrint(list, keyBuf);
}

static void handleSort(DeviceList *list) {
    char buf[LINE_BUF] = "";
    int mode = 0;
    if (!readLine(buf, (int)sizeof(buf)) || sscanf(buf, "%d", &amp;mode) != 1) {
        printf("ERROR: Invalid sort mode.&#92;n");
        return;
    }
    if (mode == 1) {
        listSortByNameAsc(list);
        printf("SORTED: NAME_ASC&#92;n");
    } else if (mode == 2) {
        listSortByFeeDesc(list);
        printf("SORTED: FEE_DESC&#92;n");
    } else {
        printf("ERROR: Sort mode must be 1 or 2.&#92;n");
    }
}

int main(int argc, char *argv[]) {
    const char *dataPath = (argc &gt;= 2) ? argv[1] : "data/seed.dat";

    DeviceList list;
    listInit(&amp;list);

    int skipped = 0;
    int loaded = loadDevicesFromFile(&amp;list, dataPath, &amp;skipped);
    if (loaded &lt; 0) {
        printf("Starting with empty inventory (%s not found).&#92;n", dataPath);
    } else {
        printf("Loaded %d device(s) from %s (skipped %d).&#92;n", loaded, dataPath, skipped);
    }
    printf("Menu [1:List 2:Add 3:Loan 4:Del 5:Search 6:Sort 7:Save 0:Exit]&#92;n");

    char line[LINE_BUF] = "";
    int running = 1;
    while (running) {
        if (!readLine(line, (int)sizeof(line))) {
            break;
        }
        trimInPlace(line);
        if (line[0] == '&#92;0') {
            continue;
        }

        int choice = -1;
        if (sscanf(line, "%d", &amp;choice) != 1) {
            printf("ERROR: Invalid menu choice.&#92;n");
            continue;
        }

        switch (choice) {
            case 1:
                listPrintTable(&amp;list);
                break;
            case 2:
                handleAdd(&amp;list);
                break;
            case 3:
                handleLoan(&amp;list);
                break;
            case 4:
                handleDelete(&amp;list);
                break;
            case 5:
                handleSearch(&amp;list);
                break;
            case 6:
                handleSort(&amp;list);
                break;
            case 7: {
                int saved = saveDevicesToFile(&amp;list, dataPath);
                if (saved &gt;= 0) {
                    printf("SAVED: %d device(s) to %s.&#92;n", saved, dataPath);
                } else {
                    printf("ERROR: Cannot save to %s.&#92;n", dataPath);
                }
                break;
            }
            case 0:
                running = 0;
                break;
            default:
                printf("ERROR: Unknown choice %d.&#92;n", choice);
                break;
        }
    }

    listFree(&amp;list);
    printf("Bye!&#92;n");
    return 0;
}</code></pre>
<pre><code class="language-makefile">CC ?= gcc
CFLAGS ?= -std=c11 -Wall -Wextra
TARGET = labflow
SRCS = main.c device.c storage.c
OBJS = $(SRCS:.c=.o)

all: $(TARGET)

$(TARGET): $(OBJS)
	$(CC) $(CFLAGS) -o $(TARGET) $(OBJS)

%.o: %.c device.h storage.h
	$(CC) $(CFLAGS) -c $&lt; -o $@

clean:
	rm -f $(OBJS) $(TARGET)</code></pre>

<h4>10. Kết quả chạy nghiệm thu lời giải (<code>bash cham.sh</code>)</h4>
<div class="out">=== PE q1 (pe/q1.c) ===
  [DAT]  q1-1 (hien)
  [DAT]  q1-2 (hien)
  [DAT]  q1-h1 (an)
  [DAT]  q1-h2 (an)
  [DAT]  q1-h3 (an)
  -&gt; q1: 5/5 test DAT (2.00 / 2.0 diem PE)
=== PE q2 (pe/q2.c) ===
  [DAT]  q2-1 (hien)
  [DAT]  q2-2 (hien)
  [DAT]  q2-h1 (an)
  [DAT]  q2-h2 (an)
  -&gt; q2: 4/4 test DAT (2.50 / 2.5 diem PE)
=== PE q3 (pe/q3.c) ===
  [DAT]  q3-1 (hien)
  [DAT]  q3-2 (hien)
  [DAT]  q3-h1 (an)
  [DAT]  q3-h2 (an)
  -&gt; q3: 4/4 test DAT (2.50 / 2.5 diem PE)
=== PE q4 (pe/q4.c) ===
  [DAT]  q4-1 (hien)
  [DAT]  q4-2 (hien)
  [DAT]  q4-h1 (an)
  [DAT]  q4-h2 (an)
  -&gt; q4: 4/4 test DAT (3.00 / 3.0 diem PE)
=== LABFLOW CONSOLE (labflow/) ===
  [DAT]  acc1-crud
  [DAT]  acc2-search-sort
  [DAT]  acc3-empty-edge
  [DAT]  acc3-reload
  [DAT]  acc4-dirty-load
----------------------------------------
DIEM PE MO PHONG: 10.00 / 10.00
KET QUA TONG: 22/22 test DAT</div>
<p><em>Giải thích kiến trúc tổng thể:</em> tách <code>device.c</code> (chỉ thao tác RAM/struct) khỏi <code>storage.c</code> (chỉ thao tác tệp đĩa) và <code>main.c</code> (chỉ đọc/in giao diện) giúp mỗi module có một trách nhiệm rõ ràng (<em>functional cohesion</em>). Sau này khi đổi từ tệp <code>.dat</code> sang cơ sở dữ liệu PostgreSQL ở học kỳ trên, bạn chỉ cần thay tầng <code>storage</code> mà giữ nguyên toàn bộ nghiệp vụ ở <code>device</code>.</p>
</details>

<h3>🚀 Thử thách thêm</h3>
<p>Sau khi đạt trọn <strong>22/22 test xanh</strong> (và sạch <code>SANITIZE=1</code>), hãy sao chép <code>labflow/</code> sang một thư mục thực hành riêng (để bản nộp vẫn khớp 100% với <code>cham.sh</code>) rồi thử sức 3 nâng cấp chuẩn sản phẩm sau:</p>
<ol>
  <li><strong>Dòng tiêu đề phiên bản tệp (<code># version=1</code>) trong <code>storage.c</code> (Chương 9, 10):</strong> sửa <code>saveDevicesToFile</code> để ghi dòng <code># version=1</code> ở dòng đầu trước các bản ghi, và sửa <code>loadDevicesFromFile</code> bỏ qua mọi dòng chú thích bắt đầu bằng <code>'#'</code> mà <em>không</em> tăng biến <code>skipped</code> — đồng thời vẫn đọc mượt các tệp cũ không có dòng phiên bản như <code>data/seed.dat</code>.<br><strong>Đạt khi:</strong> lưu bằng mục <code>7</code> tạo dòng 1 là <code># version=1</code> kèm <code>count</code> dòng thiết bị; nạp lại tệp vừa lưu in <code>Loaded &lt;count&gt; device(s) ... (skipped 0).</code>; nạp <code>data/seed.dat</code> cũ vẫn in <code>Loaded 4 device(s) ... (skipped 0).</code> và 0 lỗi ASan/UBSan.</li>
  <li><strong>Thêm mục menu <code>8</code> xuất tệp CSV chuẩn RFC-4180 (Chương 9, 10):</strong> thêm hàm <code>int exportDevicesToCsv(const DeviceList *list, const char *csvPath)</code> trong <code>storage.h</code>/<code>storage.c</code> và nối mục <code>8</code> trong <code>main.c</code> để nhập đường dẫn tệp đích (ví dụ <code>work/export.csv</code>). Ghi dòng tiêu đề <code>code,name,qtyTotal,qtyAvailable,unitFee</code>, bọc dấu ngoặc kép <code>"..."</code> cho mọi trường chứa dấu phẩy <code>','</code> hoặc ngoặc kép <code>'"'</code> (nhân đôi <code>'"'</code> thành <code>""</code>), và kiểm tra đủ lỗi <code>fopen</code>, <code>fprintf</code>, <code>fclose</code>.<br><strong>Đạt khi:</strong> thêm một thiết bị có dấu phẩy trong tên (ví dụ <code>Oscilloscope, Dual</code>) rồi chạy mục <code>8</code> tạo ra tệp CSV hợp lệ gồm <code>1 + count</code> dòng trong đó tên chứa dấu phẩy được bọc trong <code>"..."</code>, biên dịch 0 cảnh báo dưới <code>-std=c11 -Wall -Wextra</code> và không rò rỉ bộ nhớ dưới <code>SANITIZE=1</code>.</li>
  <li><strong>Tìm kiếm nhiều từ khoá đồng thời (AND) trong <code>listSearchAndPrint</code> (Chương 7, 9):</strong> nâng cấp <code>listSearchAndPrint</code> để khi người dùng nhập nhiều từ cách nhau bởi khoảng trắng (ví dụ <code>esp dev</code> hoặc <code>sensor 003</code>), một thiết bị chỉ khớp khi <strong>tất cả</strong> từ khoá đều xuất hiện trong <code>code</code> hoặc <code>name</code> (không phân biệt hoa/thường), không sửa chuỗi đầu vào và không dùng biến toàn cục. Hành vi với 1 từ khoá giữ nguyên 100%.<br><strong>Đạt khi:</strong> tìm <code>esp dev</code> trên <code>seed.dat</code> trả về đúng <code>IOT-001</code> (<code>MATCHES: 1</code>), tìm <code>esp uno</code> trả về <code>MATCHES: 0</code>, và <code>bash cham.sh labflow</code> vẫn qua <code>5/5</code> (kể cả <code>acc2-search-sort</code>) sạch <code>SANITIZE=1</code>.</li>
</ol>

<h3>🎤 Câu hỏi bảo vệ</h3>
<p>Khi bảo vệ bài tập lớn trước giảng viên hoặc phỏng vấn thực tập fresher (như kỳ OJT tại FPT Software), hội đồng thường hỏi sâu vào <strong>vì sao bạn chọn cách viết này</strong> thay vì chỉ nhìn kết quả chạy xanh. Hãy tự luyện trả lời trôi chảy 10 câu sau:</p>
<ol>
  <li><strong>Ở Q1, nếu viết <code>double hours = (double)(minutes / 60);</code> thì sai ở đâu? (Chương 2–3)</strong><br><em>Trả lời mẫu:</em> Trong ngoặc <code>minutes / 60</code> là phép chia hai số <code>int</code> nên máy cắt phần thập phân trước (ví dụ <code>150 / 60 = 2</code>), sau đó mới ép <code>2</code> sang <code>2.00</code>. Phải ép ít nhất một toán hạng trước khi chia: <code>(double)minutes / 60.0</code>.</li>
  <li><strong>Ở Q2, vì sao không khởi tạo <code>minVal = 0; maxVal = 0;</code> mà phải chờ <code>validCount == 0</code>? (Chương 4)</strong><br><em>Trả lời mẫu:</em> Vì cảm biến có thể gửi toàn số âm (như <code>-29 -7 -19 -3</code> ở test <code>q2-2</code>). Nếu đặt <code>maxVal = 0</code>, không số âm nào lớn hơn <code>0</code> nên kết quả sẽ sai thành <code>0</code> — giá trị thậm chí không có trong đầu vào.</li>
  <li><strong>Thế nào là độ gắn kết chức năng (<em>functional cohesion</em>) và liên kết dữ liệu (<em>data coupling</em>) trong dự án này? (Chương 5)</strong><br><em>Trả lời mẫu:</em> Mỗi hàm làm đúng một động từ rõ ràng (ví dụ <code>isPrime</code> chỉ kiểm tra số nguyên tố, không trộn <code>printf</code>) và giao tiếp với bên ngoài hoàn toàn qua tham số và giá trị trả về, không dùng biến toàn cục chia sẻ ngầm.</li>
  <li><strong>Trong <code>listReserve</code>, vì sao phải hứng <code>realloc</code> vào biến tạm <code>Device *tmp</code> thay vì gán thẳng vào <code>list-&gt;items</code>? (Chương 6, Nâng cao N2)</strong><br><em>Trả lời mẫu:</em> Khi <code>realloc</code> thất bại, nó trả về <code>NULL</code> nhưng khối nhớ cũ vẫn còn đó. Nếu gán thẳng <code>list-&gt;items = realloc(...)</code>, địa chỉ khối cũ bị xoá mất và ta không thể gọi <code>free</code> hay cứu dữ liệu hiện có được nữa (rò rỉ bộ nhớ vĩnh viễn cho tới khi tiến trình tắt).</li>
  <li><strong>Vì sao mọi lời gọi <code>isspace</code>, <code>toupper</code>, <code>tolower</code> trong Q4 và <code>device.c</code> đều ép <code>(unsigned char)</code>? (Chương 7, 9)</strong><br><em>Trả lời mẫu:</em> Theo chuẩn C, đối số của các hàm <code>&lt;ctype.h&gt;</code> phải có giá trị biểu diễn được bằng <code>unsigned char</code> hoặc bằng <code>EOF</code>. Trên các nền tảng mà <code>char</code> có dấu, ký tự ngoài ASCII (byte <code>&gt;= 128</code>) bị đổi thành số âm khi đẩy lên <code>int</code>, gây hành vi không xác định (UB) nếu không ép qua <code>(unsigned char)</code>.</li>
  <li><strong>Vì sao hàm <code>selectionSortAsc(int *arr, int n)</code> phải truyền kèm <code>n</code> mà không tự tính <code>sizeof(arr) / sizeof(arr[0])</code> bên trong hàm? (Chương 8)</strong><br><em>Trả lời mẫu:</em> Khi mảng đi qua tham số hàm, nó bị suy biến (<em>array decay</em>) thành con trỏ trỏ tới phần tử đầu tiên. Khi đó <code>sizeof(arr)</code> chỉ trả về kích thước của một con trỏ (8 byte trên máy 64-bit, 4 byte trên 32-bit), hoàn toàn không biết mảng có bao nhiêu phần tử.</li>
  <li><strong>Vì sao <code>normalizeName</code> trong LabFlow chủ động biến mọi ký tự <code>'|'</code> thành dấu cách? (Chương 9–10, bảo mật)</strong><br><em>Trả lời mẫu:</em> Vì tệp lưu trữ của LabFlow dùng <code>'|'</code> làm ký tự phân cách 5 cột. Nếu cho phép người dùng nhập <code>'|'</code> vào tên thiết bị, khi lưu ra tệp rồi đọc lại bằng <code>sscanf("%15[^|]|%47[^|]|...")</code>, một bản ghi sẽ bị tách sai cột — đây là dạng lỗi <em>delimiter injection</em> rất hay gặp với tệp CSV/log thực tế.</li>
  <li><strong>Giải thích tận gốc vì sao <code>while (!feof(fp))</code> trong <code>storage.c</code> của Minh lại làm tăng <code>skipped</code> lên 1 ở <code>acc1</code> và <code>acc2</code>? (Chương 10)</strong><br><em>Trả lời mẫu:</em> Sau khi đọc xong dòng thứ 4 (<code>SEN-003</code>), con trỏ tệp vừa chạm cuối tệp nhưng cờ <code>EOF</code> chưa bật vì chưa có lệnh đọc nào thất bại. Vòng lặp chạy thêm lượt thứ 5: <code>fgets</code> gặp <code>EOF</code> trả <code>NULL</code> và không ghi đè mảng <code>line</code>; mã của Minh không kiểm tra kết quả <code>fgets</code> nên đem dòng <code>SEN-003</code> cũ đi phân tích lại, bị <code>listAddRecord</code> từ chối vì trùng mã (<code>-2</code>) và tăng <code>skipped++</code>.</li>
  <li><strong>Header guard (<code>#ifndef LABFLOW_DEVICE_H</code>) giải quyết vấn đề gì, và chuyện gì xảy ra nếu bạn đặt phần thân hàm thường (không <code>static</code>) vào trong tệp <code>.h</code>? (Nâng cao N4)</strong><br><em>Trả lời mẫu:</em> Header guard ngăn một tệp <code>.h</code> bị bộ tiền xử lý dán lặp hai lần trong cùng một đơn vị biên dịch (ví dụ <code>main.c</code> nạp cả <code>device.h</code> lẫn <code>storage.h</code>, mà <code>storage.h</code> cũng nạp <code>device.h</code>), tránh lỗi định nghĩa lại <code>struct Device</code>. Nếu đặt định nghĩa hàm thường vào <code>.h</code> rồi nhiều tệp <code>.c</code> cùng <code>#include</code>, bước liên kết (<em>linker</em>) sẽ báo lỗi <code>duplicate symbol</code> / <code>multiple definition</code>.</li>
  <li><strong>Mình theo chuyên ngành hẹp Node.js / Spring Boot thì làm dự án C này giúp ích gì khi đi làm và phỏng vấn?</strong><br><em>Trả lời mẫu:</em> Bạn nắm tận gốc cách RAM Stack/Heap vận hành (để hiểu vì sao Node/JVM có Garbage Collector, vì sao truyền tham chiếu object sửa được gốc), hiểu lỗi tràn bộ đệm và rò rỉ tài nguyên (như quên đóng tệp/kết nối DB làm cạn file descriptor trên VPS Linux), và có nền tảng vững để học <a href="/courses/data-structures-and-algorithms">CSD201 (DSA)</a>, <a href="/courses/operating-systems-for-developers">Hệ điều hành</a> và lập trình firmware IoT cho chính đồ án LabFlow.</li>
</ol>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Practical Exam — PE (thi thực hành chấm máy)</span><span class="v">Kỳ thi 85 phút chiếm 30% cột điểm quá trình PRF192, kiểm CLO2–CLO8 bằng cách chạy chương trình C và so sánh từng ký tự đầu ra.</span></div>
  <div class="kv"><span class="k">Sentinel value (giá trị canh)</span><span class="v">Giá trị đặc biệt đánh dấu kết thúc luồng nhập (như số <code>0</code> ở Q2) mà không cần biết trước số lượng phần tử.</span></div>
  <div class="kv"><span class="k">Dynamic array (mảng cấp phát động)</span><span class="v">Mảng nằm trên vùng nhớ Heap quản lý bằng cặp <code>count</code>/<code>capacity</code> và mở rộng linh hoạt qua <code>realloc</code>.</span></div>
  <div class="kv"><span class="k">Header guard (chốt chặn nạp trùng tệp tiêu đề)</span><span class="v">Cặp chỉ thị <code>#ifndef</code> / <code>#define</code> / <code>#endif</code> ngăn một tệp <code>.h</code> bị dán nhiều lần trong cùng một lần biên dịch.</span></div>
  <div class="kv"><span class="k">Acceptance test (kiểm thử nghiệm thu)</span><span class="v">Bộ kịch bản đầu-cuối kiểm chứng phần mềm đáp ứng đủ yêu cầu nghiệp vụ trước khi bàn giao hoặc chấm điểm.</span></div>
  <div class="kv"><span class="k">AddressSanitizer — ASan (bộ phát hiện lỗi bộ nhớ)</span><span class="v">Công cụ cài vào tệp thực thi qua cờ <code>-fsanitize=address</code> giúp bắt ngay tràn bộ đệm, đọc sau khi <code>free</code> và lỗi địa chỉ.</span></div>
  <div class="kv"><span class="k">Delimiter injection (chèn ký tự phân cách)</span><span class="v">Lỗi toàn vẹn dữ liệu khi đầu vào người dùng chứa đúng ký tự ngăn cột (như <code>'|'</code>), làm lệch cấu trúc khi lưu và đọc lại tệp.</span></div>
  <div class="kv"><span class="k">Makefile (tệp quy trình biên dịch tự động)</span><span class="v">Tệp cấu hình cho công cụ <code>make</code> để biên dịch từng tệp <code>.c</code> thành <code>.o</code> và liên kết dự án nhiều tệp bằng một lệnh duy nhất.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Dự án cuối khoá phủ toàn bộ kiến thức PRF192 từ Chương 1 đến Chương 10 và 4 chuyên đề Nâng cao N1–N4: chia làm <strong>Phần A (đề PE mô phỏng 85 phút Q1–Q4, 17 test hiện/ẩn)</strong> và <strong>Phần B (LabFlow Console nhiều tệp <code>.h</code>/<code>.c</code> + <code>Makefile</code>, 5 kịch bản nghiệm thu)</strong>.</li>
  <li>Kỷ luật phòng thi PE: đọc kỹ từng dấu cách và ca biên, biên dịch chạy được trước rồi mới mở rộng, giữ 0 cảnh báo <code>-Wall -Wextra</code>.</li>
  <li>Kỷ luật dự án C thực chiến: không dùng biến toàn cục, đọc dòng an toàn bằng <code>fgets</code> + <code>sscanf</code>, hứng <code>realloc</code> qua con trỏ tạm <code>tmp</code>, chặn ký tự phân cách <code>'|'</code>, kiểm <code>fp == NULL</code>, bỏ <code>while (!feof(fp))</code> và luôn kiểm <code>fclose(fp)</code>.</li>
  <li>Làm thêm các đề ngắn trên <a href="/code-lab/c?ref=%2Fcourses%2Fprogramming-fundamentals%2Flearn&amp;reflabel=PRF192%20%E2%80%94%20C%C6%A1%20s%E1%BB%9F%20l%E1%BA%ADp%20tr%C3%ACnh">Code Lab C</a> (<a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-4-workshop1">Workshop 1</a> – <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-10-workshop5">Workshop 5</a> và <a href="/code-lab/c?ref=%2Fcourses%2Fprogramming-fundamentals%2Flearn&amp;reflabel=PRF192%20%E2%80%94%20C%C6%A1%20s%E1%BB%9F%20l%E1%BA%ADp%20tr%C3%ACnh#module-579">Module System Programming</a>) rồi ôn tiếp <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-on-tap-cuoi-ky">Ôn tập cuối kỳ</a> và <a href="/courses/programming-fundamentals/learn?lessonSlug=prf192-final-exam-fe">FE — Thi trắc nghiệm cuối kỳ</a>.</li>
  <li>Bước đi tiếp theo sau PRF192: mang tư duy con trỏ và tổ chức module sang <a href="/courses/data-structures-and-algorithms">CSD201 (Cấu trúc dữ liệu &amp; Giải thuật)</a>, <a href="/courses/nhung-iot-chuyen-sau">Nhúng &amp; IoT chuyên sâu</a> và lộ trình <a href="/roadmap/backend">Backend Developer</a>.</li>
</ul>

<a class="link-card" href="https://en.cppreference.com/w/c" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">cppreference — C Language &amp; Standard Library (C11)</span><span class="lc-sub">Tra cứu chính thức cú pháp C11, thư viện <code>stdio.h</code>, <code>stdlib.h</code>, <code>string.h</code>, <code>ctype.h</code> và hành vi chuẩn khi làm PE &amp; dự án.</span></span>
</a>
<a class="link-card" href="https://en.cppreference.com/w/c/memory" target="_blank" rel="noopener">
  <span class="lc-ico">🧠</span>
  <span class="lc-body"><span class="lc-title">cppreference — Dynamic Memory Management (malloc, realloc, free)</span><span class="lc-sub">Tài liệu chuẩn về hợp đồng trả <code>NULL</code> của <code>realloc</code> và quy tắc cấp phát/giải phóng Heap an toàn cho <code>DeviceList</code>.</span></span>
</a>
<a class="link-card" href="https://gcc.gnu.org/onlinedocs/gcc/Warning-Options.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GCC Manual — Warning Options (-Wall, -Wextra)</span><span class="lc-sub">Hiểu rõ các nhóm cảnh báo mà <code>-Wall -Wextra</code> bật lên để bắt lỗi ngay từ bước biên dịch trước khi chạy test.</span></span>
</a>
<a class="link-card" href="https://clang.llvm.org/docs/AddressSanitizer.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">Clang Documentation — AddressSanitizer (ASan)</span><span class="lc-sub">Hướng dẫn đọc báo cáo lỗi tràn mảng Heap, đọc sau khi <code>free</code> và dùng cờ <code>-fsanitize=address</code> trong chế độ <code>SANITIZE=1</code>.</span></span>
</a>
</div>
`,
};
