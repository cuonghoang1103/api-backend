/**
 * phong-van-big-tech — Chapter 2 — Coding rounds under time pressure / Chương 2 — Vòng coding dưới áp lực thời gian
 * Mọi nhân vật, website và sự cố trong ví dụ (Minh, notes.example, TaskHub, LabFlow) là tưởng tượng.
 * GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 2 — Coding rounds under time pressure|||Chương 2 — Vòng coding dưới áp lực thời gian",
  description: "Không phải học thêm mẫu, mà là giải đúng trong 35–45 phút trước mặt người lạ.",
  lessons: [
    {
      title: "2.1 — If you took Coding Interview Prep: patterns recapped, what changes at big tech|||2.1 — Nếu đã học Coding Interview Prep: nhắc lại các mẫu, cái gì thay đổi ở big tech",
      slug: "pvbt-2-1-neu-da-hoc-dsa",
      type: "LESSON",
      isFreePreview: true,
      description: "Cầu nối từ khoá Coding Interview Prep sang vòng coding big tech: nhắc lại bản đồ mẫu cốt lõi và đi sâu vào đề Medium/Hard ghép mẫu, nhịp hai bài trong một vòng 45 phút, và cách người chấm đọc cả quá trình.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.1 · From Coding Interview Prep to big-tech rounds</span>
<h2>The patterns stay the same — what changes at big tech is difficulty, two-problem pacing, and process grading</h2>
<p class="lead">If you completed <a href="/courses/dsa-interview">Coding Interview Prep</a>, you do <strong>not</strong> need to relearn arrays, hash maps, sliding windows, binary search, trees, heaps, graphs, or dynamic programming from scratch. Those patterns remain your exact toolkit in big-tech and regional product coding loops. What changes when you step up from a student or Vietnam internship screen to big tech is the <em>operating environment</em>: disguised Medium/Hard prompts that chain two patterns together, a two-problem pace inside one 35–45 minute clock, and an interviewer grading your entire reasoning process rather than a green "Accepted" badge.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<h3>1. Patterns recapped: what you already own from Coding Interview Prep</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-2-khung">Coding Interview Prep 0.2 — A framework for any problem</a> and <a href="/courses/interview-prep/learn?lessonSlug=pv-7-1-coding">IT Interview Prep 7.1 — The coding round in one lesson</a>: the six-step problem-solving routine (clarify, examples, brute force, optimize, code, test), practical Big-O scaling, and the eight foundational patterns with step-by-step code. We do not re-teach those basics here; instead we recap how your pattern map carries forward and focus entirely on the three shifts that separate big-tech coding rounds from standard practice.</p></div>

<p><strong>Everyday analogy:</strong> drilling single-topic problems in <a href="/courses/dsa-interview">Coding Interview Prep</a> is like <strong>hitting tennis balls from a ball machine set to one speed and spin</strong>. You know the forehand drill is coming, so you build clean swing mechanics. A big-tech coding round is <strong>a timed two-set match against a live opponent</strong>: the opponent hides the spin inside an ambiguous business story, changes one constraint mid-rally ("now values can be negative"), and evaluates how cleanly you adjust under the clock.</p>

<p>Every major pattern family you already studied in <a href="/courses/dsa-interview">Coding Interview Prep</a> still appears in big-tech loops — it simply wears a heavier disguise or gets paired with a second pattern:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Arrays, Hash &amp; Prefix</span><span class="lz-v"><strong>Already owned</strong> (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-1-hash-map">DSA 1.1</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-2-prefix-sum">DSA 1.2</a>): hash lookups, prefix sums, difference arrays. <strong>Big-tech shift</strong>: used as the <em>first stage</em> feeding a heap, binary search, or monotonic deque rather than standing alone.</span></div>
<div class="lz-layer"><span class="lz-k">Two Pointers &amp; Window</span><span class="lz-v"><strong>Already owned</strong> (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-2-cua-so">DSA 2.2</a>): shrink/expand windows on positive streams. <strong>Big-tech shift</strong>: interviewers break the precondition (e.g., negative numbers or out-of-order events) to see whether you spot why the window breaks and switch patterns.</span></div>
<div class="lz-layer"><span class="lz-k">Stack, Queue &amp; Deque</span><span class="lz-v"><strong>Already owned</strong> (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-2-queue">DSA 3.2</a>): BFS queues, monotonic stacks/deques. <strong>Big-tech shift</strong>: combined with prefix sums or intervals to eliminate an <code>O(n²)</code> bottleneck down to <code>O(n)</code> while avoiding language pitfalls like <code>Array.shift()</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Binary Search on Answer</span><span class="lz-v"><strong>Already owned</strong> (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-3-khong-gian-dap-an">DSA 4.3</a>): monotonic feasibility checks. <strong>Big-tech shift</strong>: heavily disguised inside scheduling, bandwidth, or resource-allocation stories where you must clarify contiguity and bounds before choosing <code>[lo, hi]</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Heaps, Graphs, BT &amp; DP</span><span class="lz-v"><strong>Already owned</strong> (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-1-heap">DSA 6.1</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-3-topo">DSA 7.3</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-1-mau">DSA 8.1</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-1-nhap-mon">DSA 9.1</a>): priority scheduling, topological sort, backtracking, 1D/2D DP. <strong>Big-tech shift</strong>: state compression, tight memory bounds, and follow-up escalations. Genuinely new Hard topics (Fenwick/Segment trees, KMP, Bitmask DP) come later in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-3-1-neu-da-hoc-mau">Chapter 3 (Lesson 3.1)</a>.</span></div>
</div>

<p>Put side by side, here is what changes between solo practice after <a href="/courses/dsa-interview">Coding Interview Prep</a> and a live big-tech or top regional product coding loop:</p>

<table>
<thead>
<tr><th>Dimension</th><th>Solo DSA Practice / Typical VN Intern Screen</th><th>Big-Tech &amp; Regional Product Coding Loop</th></tr>
</thead>
<tbody>
<tr><td><strong>Difficulty band</strong></td><td>Easy to straightforward Medium; one clear pattern matches the prompt directly.</td><td>Medium to Hard; prompts often hide constraints or require chaining two patterns (e.g., Prefix Sum + Monotonic Deque).</td></tr>
<tr><td><strong>Problems per round</strong></td><td>Usually one problem in 30–45 minutes, or an untimed practice session at home.</td><td>Often two problems in 35–45 working minutes (or one base problem + a major Hard escalation) — exact count depends on company and role.</td></tr>
<tr><td><strong>Prompt clarity</strong></td><td>Constraints (<code>n ≤ 10⁵</code>, positive integers, non-empty input) are printed neatly at the bottom.</td><td>Constraints are often omitted on purpose to see whether you ask clarifying questions before writing code.</td></tr>
<tr><td><strong>Execution environment</strong></td><td>Online judge with instant "Run Tests" button and red/green feedback on hidden cases.</td><td>Live shared editor often without autocomplete or hidden tests — you verify correctness by hand tracing and naming edge cases yourself.</td></tr>
<tr><td><strong>What gets scored</strong></td><td>Mainly whether the final code outputs the right answer on given examples.</td><td>The entire process: problem framing, brute-force vs optimal trade-offs, clean incremental code, self-testing, and response to follow-ups.</td></tr>
<tr><td><strong>When you finish early</strong></td><td>You close the tab and move to the next problem on your list.</td><td>The interviewer introduces a follow-up twist ("what if numbers can be negative?", "what if data arrives as a stream?") to probe your ceiling.</td></tr>
</tbody>
</table>

<h3>2. Two problems in one 35–45 minute round: pacing math and the 4-step clock</h3>
<p>Official preparation pages such as <a href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">Meta's SWE Onsite Prep</a> and <a href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">Amazon's SDE II Interview Prep</a> stress writing clean, well-tested code under a fixed interview clock. Many candidates across big-tech and regional product loops also report facing <strong>two coding questions inside a single 45-minute round</strong> (for example, a warm-up Medium followed by a tougher Medium/Hard, or one base problem followed by a hard escalation). Exact round formats vary by company, level, and year — always verify your specific loop with your recruiter's official prep email — yet training for the <em>two-problem clock</em> makes even a single-problem round feel spacious.</p>

<p>Once you subtract 3 minutes for introductions and 5 minutes at the end for your questions, a 45-minute calendar slot leaves only <strong>37 real working minutes</strong>. Here is a disciplined minute budget for two problems:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Min 0–3</span><span class="lz-t">Intro &amp; setup</span><span class="lz-d">Brief greeting, confirm language (Python or JavaScript/Node.js), read Problem 1 carefully without rushing to type.</span></div>
<div class="lz-step"><span class="lz-k">Min 3–18</span><span class="lz-t">Problem 1 (15 min)</span><span class="lz-d">2 min clarify &amp; examples → 2 min design &amp; Big-O → 8 min clean code → 3 min dry-run &amp; edge cases. Finish cleanly to unlock Problem 2.</span></div>
<div class="lz-step"><span class="lz-k">Min 18–40</span><span class="lz-t">Problem 2 (22 min)</span><span class="lz-d">3 min clarify twist → 5 min brute force to optimal → 10 min code → 4 min dry-run, edge cases &amp; complexity recap.</span></div>
<div class="lz-step"><span class="lz-k">Min 40–45</span><span class="lz-t">Wrap-up &amp; Q&amp;A</span><span class="lz-d">Ask 1–2 thoughtful questions about engineering practices on the interviewer's team and close calmly.</span></div>
</div>

<h4>See the pacing math with your own eyes (hand calculation + numpy simulation)</h4>
<p>Why does spending "just ten extra minutes" fixing bugs on Problem 1 wreck so many strong candidates? Let us check the arithmetic before looking at code:</p>
<ul>
<li><strong>Plain-language intuition:</strong> both problems share one fixed 37-minute glass of water. Every minute you spend blindly debugging Problem 1 because you skipped clarifying questions is poured straight out of Problem 2's half of the glass.</li>
<li><strong>Formula:</strong> <code>T<sub>work</sub> = T<sub>total</sub> − T<sub>intro</sub> − T<sub>wrap</sub></code> and <code>T<sub>2</sub> = max(0, T<sub>work</sub> − T<sub>1</sub>)</code>, where <code>T<sub>total</sub> = 45</code> (total slot), <code>T<sub>intro</sub> = 3</code> (greeting), <code>T<sub>wrap</sub> = 5</code> (final Q&amp;A), <code>T<sub>1</sub></code> is minutes spent on Problem 1, and <code>T<sub>2</sub></code> is minutes left for Problem 2.</li>
<li><strong>Small hand calculation:</strong> with <code>T<sub>work</sub> = 45 − 3 − 5 = 37</code> minutes:
  <ul>
  <li>Candidate A jumps straight into code, hits a boundary bug, and finishes Q1 in <code>T<sub>1</sub> = 25</code> min → <code>T<sub>2</sub> = max(0, 37 − 25) = 12</code> min left for a tougher Q2 (almost impossible to derive, code, and test).</li>
  <li>Candidate B follows the 4-step rhythm and finishes Q1 cleanly in <code>T<sub>1</sub> = 15</code> min → <code>T<sub>2</sub> = max(0, 37 − 15) = 22</code> min left for Q2.</li>
  <li>Candidate C speed-runs Q1 in <code>T<sub>1</sub> = 11</code> min by skipping questions and tests → <code>T<sub>2</sub> = 26</code> min, plenty of time on the clock, yet leaves silent edge-case bugs behind in both solutions.</li>
  </ul>
</li>
<li><strong>Verify with <code>numpy</code> across 1,000 synthetic two-problem rounds</strong> (<code>.venv/bin/python chay/pvbt-2-1-neu-da-hoc-dsa/01-two-problem-pacing.py</code>). Note: this is a <em>synthetic teaching model</em> with fixed <code>seed=42</code> to illustrate the trade-off between pacing and self-testing — not real hiring data from any company.</li>
</ul>

<pre><code class="language-python"><span class="tok-comment"># 01-two-problem-pacing.py</span>
<span class="tok-comment"># Simulates 1,000 synthetic 45-minute two-problem coding rounds (37 working minutes).</span>
<span class="tok-comment"># Compares 3 pacing strategies: (A) Silent blind debugging, (B) 4-step pacing + self-test, (C) Speed-running without tests.</span>
<span class="tok-comment"># Note: Hypothetical teaching simulation (synthetic data, seed=42), not real company statistics.</span>

import numpy as np

np.set_printoptions(precision=2, suppress=True)

<span class="tok-comment"># --- Part A: Small hand-verified example ---</span>
t_total, t_intro, t_wrap = 45, 3, 5
t_work = t_total - t_intro - t_wrap

t1_examples = np.array([25, 15, 11])
t2_remaining = np.maximum(0, t_work - t1_examples)

print("=== PHAN A: TINH TAY QUY GIO CON LAI CHO BAI 2 (T_work = 37 phut) ===")
labels = ["A. Giai cham / sua mu (T1=25p)", "B. Chia nhip 4 buoc (T1=15p)", "C. Chay nhanh bo test (T1=11p)"]
for lbl, t1, t2 in zip(labels, t1_examples, t2_remaining):
    print(f"  {lbl:&lt;32} -&gt; con T2 = max(0, 37 - {t1}) = {t2:2d} phut")
print()

<span class="tok-comment"># --- Part B: 1,000 synthetic two-problem rounds with numpy (seed=42) ---</span>
rng = np.random.default_rng(42)
n_rounds = 1000

q1_a = np.clip(rng.normal(24.0, 5.0, n_rounds), 10.0, 40.0)
q2_a = np.clip(rng.normal(20.0, 4.0, n_rounds), 10.0, 35.0)
bug_a = rng.random(n_rounds) &lt; 0.25

q1_b = np.clip(rng.normal(14.5, 2.5, n_rounds), 8.0, 24.0)
q2_b = np.clip(rng.normal(19.0, 3.5, n_rounds), 10.0, 30.0)
bug_b = rng.random(n_rounds) &lt; 0.08

q1_c = np.clip(rng.normal(11.5, 2.0, n_rounds), 7.0, 20.0)
q2_c = np.clip(rng.normal(16.5, 3.0, n_rounds), 9.0, 28.0)
bug_c = rng.random(n_rounds) &lt; 0.55


def report(name, q1, q2, has_bug):
    finished_both = (q1 + q2) &lt;= t_work
    clean_pass = finished_both &amp; (~has_bug)
    buggy_both = finished_both &amp; has_bug
    timeout_q2 = ~finished_both
    p_clean = float(np.mean(clean_pass) * 100.0)
    p_bug = float(np.mean(buggy_both) * 100.0)
    p_out = float(np.mean(timeout_q2) * 100.0)
    bar = "#" * int(round(p_clean / 2.0))
    print(f"{name:&lt;30} | Xong sach: {p_clean:5.1f}% | Xong co loi: {p_bug:5.1f}% | Het gio Q2: {p_out:5.1f}% | {bar}")


print("=== PHAN B: MO PHONG 1.000 VONG 2 BAI (T_work = 37 phut, seed=42, du lieu gia dinh) ===")
report("A. Ngoi im, sua mu", q1_a, q2_a, bug_a)
report("B. Chia nhip 4 buoc + tu test", q1_b, q2_b, bug_b)
report("C. Chay nhanh, bo test bien", q1_c, q2_c, bug_c)</code></pre>

<div class="out">=== PHAN A: TINH TAY QUY GIO CON LAI CHO BAI 2 (T_work = 37 phut) ===
  A. Giai cham / sua mu (T1=25p)   -&gt; con T2 = max(0, 37 - 25) = 12 phut
  B. Chia nhip 4 buoc (T1=15p)     -&gt; con T2 = max(0, 37 - 15) = 22 phut
  C. Chay nhanh bo test (T1=11p)   -&gt; con T2 = max(0, 37 - 11) = 26 phut

=== PHAN B: MO PHONG 1.000 VONG 2 BAI (T_work = 37 phut, seed=42, du lieu gia dinh) ===
A. Ngoi im, sua mu             | Xong sach:  11.5% | Xong co loi:   3.4% | Het gio Q2:  85.1% | ######
B. Chia nhip 4 buoc + tu test  | Xong sach:  73.3% | Xong co loi:   6.9% | Het gio Q2:  19.8% | #####################################
C. Chay nhanh, bo test bien    | Xong sach:  46.1% | Xong co loi:  53.5% | Het gio Q2:   0.4% | #######################</div>

<p>Read that ASCII bar chart (run on the authoring machine: macOS arm64, Python 3.14.6, numpy 2.5.2, deterministic with <code>seed=42</code>). Under these synthetic assumptions, jumping straight into code and debugging blindly runs out of time on Q2 in <code>85.1%</code> of rounds, leaving only <code>11.5%</code> clean finishes. Speed-running without testing finishes both problems almost every time (<code>0.4%</code> timeout), yet ships latent bugs in <code>53.5%</code> of rounds. Disciplined 4-step pacing with 3 minutes of self-testing produces <code>73.3%</code> clean finishes — because slowing down for 2 minutes upfront actually makes you <em>faster</em> on the clock.</p>

<h3>3. Medium/Hard in practice: Problem 1 (disguised pattern) and Problem 2 (compound escalation)</h3>
<p>Let us walk through what a realistic two-problem big-tech coding round actually looks like, using two example contexts (LabFlow<strong></strong> and <strong>notes.example</strong>'s LLM usage ledger) so you see how patterns you already learned in <a href="/courses/dsa-interview">Coding Interview Prep</a> get disguised and combined.</p>

<h4>Problem 1 (Target: 15 min — Disguised Medium): LabFlow equipment calibration shifts</h4>
<p><strong>Prompt as spoken by the interviewer:</strong> "In LabFlow, laboratory equipment enters a calibration queue with durations <code>jobs = [d<sub>1</sub>, d<sub>2</sub>, …, d<sub>n</sub>]</code> in minutes. You have at most <code>k</code> technicians on shift. Assign tasks so that the busiest technician finishes as early as possible. Return that minimum possible maximum shift load."</p>

<p>Notice what is <strong>missing</strong> from that two-sentence prompt. A candidate who starts coding immediately makes a fatal assumption. Before typing, you ask three sharp clarifying questions:</p>
<ol>
<li><strong>"Must each technician take a contiguous block of jobs in queue order, or can we reorder jobs freely?"</strong> Huge difference! If reordering is allowed, optimal multi-machine scheduling becomes NP-hard (exponential backtracking/DP for small <code>n</code>). When the interviewer confirms "contiguous in queue order," the structure locks in immediately.</li>
<li><strong>"What if <code>jobs</code> is empty, contains <code>0</code>-minute quick checks, or <code>k &gt; len(jobs)</code>?"</strong> Confirming <code>[] → 0</code>, non-negative integers, and <code>k ≥ len(jobs) → max(jobs)</code> prevents three classic boundary crashes.</li>
<li><strong>"How large can <code>n</code> and the total duration sum be?"</strong> Knowing <code>n ≤ 10⁵</code> immediately rules out <code>O(k · n²)</code> DP and points straight to <strong>Binary Search on Answer + Greedy feasibility check</strong> (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-3-khong-gian-dap-an">Coding Interview Prep 4.3</a>): if a max shift cap <code>L</code> is feasible, every larger cap <code>&gt; L</code> is also feasible, so we binary search <code>[max(jobs), sum(jobs)]</code> in <code>O(n log S)</code> time and <code>O(1)</code> extra space.</li>
</ol>

<p>Below are complete runnable implementations in both <strong>Python</strong> and <strong>JavaScript (Node.js)</strong>, each structured with a clean helper function <code>can_finish_within</code> / <code>canFinishWithin</code>, 8 explicit edge-case assertions, and a 100,000-job timing check:</p>

<pre><code class="language-python"><span class="tok-comment"># 02-q1-labflow-shift.py</span>
<span class="tok-comment"># Problem 1 (Medium, 15-min target): Partition LabFlow calibration queue across at most k technicians.</span>
<span class="tok-comment"># Each technician takes a CONTIGUOUS block; minimize the maximum shift load.</span>
<span class="tok-comment"># Pattern: Binary Search on Answer + Greedy check. O(n log(sum(jobs))) time, O(1) extra space.</span>

import random
import time


def can_finish_within(jobs, k, limit):
    """Return True if at most k technicians can cover jobs with each load &lt;= limit."""
    techs_used = 1
    current_load = 0
    for duration in jobs:
        if duration &gt; limit:
            return False
        if current_load + duration &gt; limit:
            techs_used += 1
            current_load = duration
            if techs_used &gt; k:
                return False
        else:
            current_load += duration
    return True


def min_max_shift_duration(jobs, k):
    """Return minimum possible maximum shift load; 0 for an empty queue."""
    if not jobs:
        return 0
    if k &lt;= 0:
        raise ValueError("So ky thuat vien k phai &gt;= 1")
    if any(d &lt; 0 for d in jobs):
        raise ValueError("Thoi luong cong viec khong duoc am")

    lo = max(jobs)
    hi = sum(jobs)
    if k &gt;= len(jobs):
        return lo

    while lo &lt; hi:
        mid = lo + (hi - lo) // 2
        if can_finish_within(jobs, k, mid):
            hi = mid
        else:
            lo = mid + 1
    return lo


<span class="tok-comment"># --- 8 mandatory edge-case checks before saying "done" ---</span>
assert min_max_shift_duration([], 3) == 0
assert min_max_shift_duration([15], 1) == 15
assert min_max_shift_duration([10, 20, 30], 1) == 60
assert min_max_shift_duration([10, 20, 30], 5) == 30
assert min_max_shift_duration([7, 2, 5, 10, 8], 2) == 18
assert min_max_shift_duration([0, 0, 5, 0], 2) == 5
assert min_max_shift_duration([5, 5, 5, 5], 2) == 10
assert min_max_shift_duration([1, 4, 4], 3) == 4
print("OK 8/8 (Python Q1 - tat ca test bien deu xanh)")

<span class="tok-comment"># --- Single-run timing on 100,000 synthetic jobs (seed=42) ---</span>
rng = random.Random(42)
n = 100_000
large_jobs = [rng.randint(1, 500) for _ in range(n)]
t0 = time.perf_counter()
ans = min_max_shift_duration(large_jobs, 250)
elapsed_ms = (time.perf_counter() - t0) * 1000.0
print(f"Benchmark Python Q1: n={n} viec, k=250 -&gt; max_shift={ans} phut trong {elapsed_ms:.2f} ms")</code></pre>

<div class="out">OK 8/8 (Python Q1 - tat ca test bien deu xanh)
Benchmark Python Q1: n=100000 viec, k=250 -&gt; max_shift=100420 phut trong 219.06 ms</div>

<p>Now inspect the exact equivalent in JavaScript (Node.js) — your primary stack:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-q1-labflow-shift.mjs</span>
<span class="tok-comment">// Problem 1 (Medium, 15-min target): LabFlow calibration shift partitioning in Node.js.</span>
<span class="tok-comment">// Pattern: Binary Search on Answer + Greedy check. O(n log(sum(jobs))) time, O(1) extra space.</span>

import assert from 'node:assert/strict';

function canFinishWithin(jobs, k, limit) {
  let techsUsed = 1;
  let currentLoad = 0;
  for (const duration of jobs) {
    if (duration &gt; limit) return false;
    if (currentLoad + duration &gt; limit) {
      techsUsed += 1;
      currentLoad = duration;
      if (techsUsed &gt; k) return false;
    } else {
      currentLoad += duration;
    }
  }
  return true;
}

function minMaxShiftDuration(jobs, k) {
  if (jobs.length === 0) return 0;
  if (k &lt;= 0) throw new Error('So ky thuat vien k phai &gt;= 1');

  let lo = 0;
  let hi = 0;
  for (const d of jobs) {
    if (d &lt; 0) throw new Error('Thoi luong cong viec khong duoc am');
    if (d &gt; lo) lo = d;
    hi += d;
  }
  if (k &gt;= jobs.length) return lo;

  while (lo &lt; hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (canFinishWithin(jobs, k, mid)) {
      hi = mid;
    } else {
      lo = mid + 1;
    }
  }
  return lo;
}

assert.equal(minMaxShiftDuration([], 3), 0);
assert.equal(minMaxShiftDuration([15], 1), 15);
assert.equal(minMaxShiftDuration([10, 20, 30], 1), 60);
assert.equal(minMaxShiftDuration([10, 20, 30], 5), 30);
assert.equal(minMaxShiftDuration([7, 2, 5, 10, 8], 2), 18);
assert.equal(minMaxShiftDuration([0, 0, 5, 0], 2), 5);
assert.equal(minMaxShiftDuration([5, 5, 5, 5], 2), 10);
assert.equal(minMaxShiftDuration([1, 4, 4], 3), 4);
console.log('OK 8/8 (Node.js Q1 - tat ca test bien deu xanh)');

let state = 42;
function nextInt(min, max) {
  state = (Math.imul(state, 1664525) + 1013904223) &gt;&gt;&gt; 0;
  return min + ((state &gt;&gt;&gt; 8) % (max - min + 1));
}

const n = 100_000;
const largeJobs = new Array(n);
for (let i = 0; i &lt; n; i += 1) largeJobs[i] = nextInt(1, 500);

const t0 = performance.now();
const ans = minMaxShiftDuration(largeJobs, 250);
const elapsedMs = performance.now() - t0;
console.log(&#96;Benchmark Node.js Q1: n=&#36;{n} viec, k=250 -&gt; max_shift=&#36;{ans} phut trong &#36;{elapsedMs.toFixed(2)} ms&#96;);</code></pre>

<div class="out">OK 8/8 (Node.js Q1 - tat ca test bien deu xanh)
Benchmark Node.js Q1: n=100000 viec, k=250 -&gt; max_shift=100428 phut trong 27.64 ms</div>

<p><em>Measurement note:</em> both runs executed on the authoring machine (macOS arm64, Python 3.14.6, Node.js 26.8.1) in a single run — your machine's timings will differ. Notice also that the two synthetic 100,000-job arrays produce slightly different optimal loads (<code>100420</code> vs <code>100428</code>) because Python's <code>random.Random(42)</code> uses Mersenne Twister while the Node.js script uses a small linear congruential generator.</p>

<h4>Problem 2 (Target: 20 min — Medium → Hard escalation): LLM token ledger with negative refunds</h4>
<p>You finished Problem 1 in 15 minutes with clean tests. Now the interviewer opens Problem 2 — inspired by a real token/cost ledger like the one on <code>notes.example</code>'s LLM gateway:</p>
<ul>
<li><strong>Familiar Medium baseline:</strong> "Given an array of positive token charges <code>deltas</code> and a threshold <code>target</code>, find the length of the shortest contiguous burst whose sum is at least <code>target</code> (or <code>-1</code>)." That is a standard <a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-2-cua-so">Sliding Window (DSA 2.2)</a> in <code>O(n)</code>.</li>
<li><strong>The Big-Tech Hard escalation (one sentence):</strong> "Wait — in our real ledger, retried or cancelled requests post <strong>negative</strong> refund adjustments. Now <code>deltas</code> can contain negative numbers. Does your sliding window still work?"</li>
</ul>

<p><strong>Watch why the single-pattern template breaks:</strong> take <code>deltas = [84, -37, 32, 40, 95]</code> and <code>target = 167</code>. When the right pointer reaches <code>95</code>, the window sum is <code>84 - 37 + 32 + 40 + 95 = 214 ≥ 167</code> (length <code>5</code>). The sliding window shrinks from the left and drops <code>84</code> → remaining sum becomes <code>130 &lt; 167</code>, so the <code>while</code> loop <strong>stops immediately</strong>! It never drops <code>-37</code>, so it never discovers <code>[32, 40, 95] = 167</code> of length <code>3</code>. Sliding window only works when removing the left element is guaranteed to <em>decrease</em> the sum.</p>

<p><strong>How to derive the <code>O(n)</code> Hard solution by combining TWO patterns you already learned in <a href="/courses/dsa-interview">Coding Interview Prep</a>:</strong></p>
<ol>
<li><strong>Pattern 1 — Prefix Sum (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-2-prefix-sum">DSA 1.2</a>):</strong> define <code>prefix[0] = 0</code> and <code>prefix[i] = deltas[0] + … + deltas[i − 1]</code>. Then any contiguous subarray <code>deltas[j..i − 1]</code> has sum <code>prefix[i] − prefix[j]</code>. We want the smallest <code>i − j</code> such that <code>prefix[i] − prefix[j] ≥ target</code>.</li>
<li><strong>Pattern 2 — Monotonic Increasing Deque (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-2-queue">DSA 3.2</a>):</strong> maintain candidate start indices <code>j</code> in a double-ended queue with strictly increasing <code>prefix[j]</code> values:
  <ul>
  <li><strong>Pop from front:</strong> while <code>prefix[i] − prefix[dq[0]] ≥ target</code>, record <code>i − dq[0]</code> and remove <code>dq[0]</code> forever — any future end index <code>i' &gt; i</code> would only form a <em>longer</em> subarray from <code>dq[0]</code>.</li>
  <li><strong>Pop from back:</strong> while <code>prefix[dq[-1]] ≥ prefix[i]</code>, discard <code>dq[-1]</code> forever — because <code>i</code> is <em>further right</em> (shorter future subarrays) AND has a <em>smaller or equal</em> prefix (easier to reach <code>target</code>), so <code>dq[-1]</code> can never beat <code>i</code>.</li>
  </ul>
</li>
<li><strong>Complexity:</strong> every index <code>0..n</code> is appended once and popped at most once → <strong><code>O(n)</code> time</strong> and <strong><code>O(n)</code> space</strong>!</li>
</ol>

<p>Run the Python demo below (<code>04-q2-negative-window.py</code>) to see (1) the exact counterexample where plain sliding window returns the wrong answer <code>5</code> instead of <code>3</code>, (2) 8 edge-case tests, (3) <strong>differential testing</strong> matching our <code>O(n)</code> deque against an <code>O(n²)</code> brute-force oracle on 500 random arrays containing negative numbers, and (4) a 100,000-entry benchmark:</p>

<pre><code class="language-python"><span class="tok-comment"># 04-q2-negative-window.py</span>
<span class="tok-comment"># Problem 2 (Medium -&gt; Hard escalation, 20-min target):</span>
<span class="tok-comment"># Shortest contiguous subarray with sum &gt;= target when entries can be NEGATIVE (refunds/adjustments).</span>
<span class="tok-comment"># Chains 2 patterns from dsa-interview: Prefix Sum (1.2) + Monotonic Deque (3.2). O(n) time, O(n) space.</span>

from collections import deque
import random
import time


def naive_sliding_window_broken(deltas, target):
    """Standard sliding window (positive-only) — shown here to prove it FAILS with negative entries."""
    best = len(deltas) + 1
    window_sum = 0
    left = 0
    for right, val in enumerate(deltas):
        window_sum += val
        while window_sum &gt;= target and left &lt;= right:
            best = min(best, right - left + 1)
            window_sum -= deltas[left]
            left += 1
    return best if best &lt;= len(deltas) else -1


def shortest_subarray_oracle(deltas, target):
    """O(n^2) brute-force oracle used for differential testing on small random arrays."""
    n = len(deltas)
    best = n + 1
    for i in range(n):
        total = 0
        for j in range(i, n):
            total += deltas[j]
            if total &gt;= target:
                best = min(best, j - i + 1)
                break
    return best if best &lt;= n else -1


def shortest_subarray_at_least(deltas, target):
    """O(n) solution: prefix sums + strictly increasing monotonic deque of candidate start indices."""
    n = len(deltas)
    if n == 0:
        return -1

    prefix = [0] * (n + 1)
    for i, val in enumerate(deltas):
        prefix[i + 1] = prefix[i] + val

    dq = deque()
    best = n + 1
    for i in range(n + 1):
        while dq and prefix[i] - prefix[dq[0]] &gt;= target:
            best = min(best, i - dq.popleft())
        while dq and prefix[dq[-1]] &gt;= prefix[i]:
            dq.pop()
        dq.append(i)

    return best if best &lt;= n else -1


<span class="tok-comment"># --- Part 1: Counterexample proving plain sliding window breaks ---</span>
trap_case = [84, -37, 32, 40, 95]
trap_target = 167
wrong_ans = naive_sliding_window_broken(trap_case, trap_target)
right_ans = shortest_subarray_at_least(trap_case, trap_target)
print(f"Phan vi du {trap_case}, target={trap_target}:")
print(f"  Cua so truot thuong (SAI) : {wrong_ans}")
print(f"  Prefix + Monotonic Deque  : {right_ans} (doan [32, 40, 95] = 167, do dai 3)")

<span class="tok-comment"># --- Part 2: 8 edge cases ---</span>
assert shortest_subarray_at_least([], 1) == -1
assert shortest_subarray_at_least([5], 5) == 1
assert shortest_subarray_at_least([2, -1, 2], 3) == 3
assert shortest_subarray_at_least([84, -37, 32, 40, 95], 167) == 3
assert shortest_subarray_at_least([-5, -2, -1], 1) == -1
assert shortest_subarray_at_least([1, 2, 3], 7) == -1
assert shortest_subarray_at_least([-2, 5, -1, 4], 8) == 3
assert shortest_subarray_at_least([0, 0, 0], 0) == 1
print("OK 8/8 (Python Q2 - tat ca test bien deu xanh)")

<span class="tok-comment"># --- Part 3: Differential testing on 500 seeded random arrays with negative numbers ---</span>
rng = random.Random(42)
for _ in range(500):
    arr = [rng.randint(-15, 20) for _ in range(rng.randint(1, 25))]
    tgt = rng.randint(1, 40)
    assert shortest_subarray_at_least(arr, tgt) == shortest_subarray_oracle(arr, tgt)
print("Oracle 500/500 (khop 100% voi vet can O(n^2) tren mang co so am)")

<span class="tok-comment"># --- Part 4: Single-run timing on n = 100,000 synthetic ledger entries ---</span>
n = 100_000
large_deltas = [rng.randint(-50, 60) for _ in range(n)]
t0 = time.perf_counter()
res = shortest_subarray_at_least(large_deltas, 5000)
elapsed_ms = (time.perf_counter() - t0) * 1000.0
print(f"Benchmark Python Q2: n={n} dong, target=5000 -&gt; do dai={res} trong {elapsed_ms:.2f} ms")</code></pre>

<div class="out">Phan vi du [84, -37, 32, 40, 95], target=167:
  Cua so truot thuong (SAI) : 5
  Prefix + Monotonic Deque  : 3 (doan [32, 40, 95] = 167, do dai 3)
OK 8/8 (Python Q2 - tat ca test bien deu xanh)
Oracle 500/500 (khop 100% voi vet can O(n^2) tren mang co so am)
Benchmark Python Q2: n=100000 dong, target=5000 -&gt; do dai=514 trong 23.45 ms</div>

<p>Now inspect the <strong>Node.js (JavaScript)</strong> version (<code>05-q2-negative-window.mjs</code>). Notice a subtle JavaScript detail that big-tech interviewers specifically watch for: JavaScript has no built-in <code>deque</code> class, and calling <code>dq.shift()</code> on a regular array costs <code>O(n)</code> per pop — quietly turning your "linear" solution back into <code>O(n²)</code>! Using an <code>Int32Array</code> with <code>head</code> and <code>tail</code> pointers keeps every push/pop genuinely <code>O(1)</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 05-q2-negative-window.mjs</span>
<span class="tok-comment">// Problem 2 (Medium -&gt; Hard escalation): Prefix Sum + Monotonic Deque in Node.js.</span>
<span class="tok-comment">// Uses Int32Array + head/tail pointers instead of Array.shift() to guarantee true O(n) time.</span>

import assert from 'node:assert/strict';

function shortestSubarrayAtLeast(deltas, target) {
  const n = deltas.length;
  if (n === 0) return -1;

  const prefix = new Float64Array(n + 1);
  for (let i = 0; i &lt; n; i += 1) {
    prefix[i + 1] = prefix[i] + deltas[i];
  }

  const dq = new Int32Array(n + 1);
  let head = 0;
  let tail = 0;
  let best = n + 1;

  for (let i = 0; i &lt;= n; i += 1) {
    while (head &lt; tail &amp;&amp; prefix[i] - prefix[dq[head]] &gt;= target) {
      const len = i - dq[head];
      if (len &lt; best) best = len;
      head += 1;
    }
    while (head &lt; tail &amp;&amp; prefix[dq[tail - 1]] &gt;= prefix[i]) {
      tail -= 1;
    }
    dq[tail] = i;
    tail += 1;
  }

  return best &lt;= n ? best : -1;
}

assert.equal(shortestSubarrayAtLeast([], 1), -1);
assert.equal(shortestSubarrayAtLeast([5], 5), 1);
assert.equal(shortestSubarrayAtLeast([2, -1, 2], 3), 3);
assert.equal(shortestSubarrayAtLeast([84, -37, 32, 40, 95], 167), 3);
assert.equal(shortestSubarrayAtLeast([-5, -2, -1], 1), -1);
assert.equal(shortestSubarrayAtLeast([1, 2, 3], 7), -1);
assert.equal(shortestSubarrayAtLeast([-2, 5, -1, 4], 8), 3);
assert.equal(shortestSubarrayAtLeast([0, 0, 0], 0), 1);
console.log('OK 8/8 (Node.js Q2 - tat ca test bien deu xanh)');

let state = 42;
function nextInt(min, max) {
  state = (Math.imul(state, 1664525) + 1013904223) &gt;&gt;&gt; 0;
  return min + ((state &gt;&gt;&gt; 8) % (max - min + 1));
}

const n = 100_000;
const largeDeltas = new Int32Array(n);
for (let i = 0; i &lt; n; i += 1) largeDeltas[i] = nextInt(-50, 60);

const t0 = performance.now();
const res = shortestSubarrayAtLeast(largeDeltas, 5000);
const elapsedMs = performance.now() - t0;
console.log(&#96;Benchmark Node.js Q2: n=&#36;{n} dong, target=5000 -&gt; do dai=&#36;{res} trong &#36;{elapsedMs.toFixed(2)} ms&#96;);</code></pre>

<div class="out">OK 8/8 (Node.js Q2 - tat ca test bien deu xanh)
Benchmark Node.js Q2: n=100000 dong, target=5000 -&gt; do dai=513 trong 4.58 ms</div>

<p><em>Measurement note:</em> 100,000 ledger entries with negative values finish in <code>23.45 ms</code> (Python 3.14.6) and <code>4.58 ms</code> (Node.js 26.8.1) in a single run on the authoring machine (macOS arm64) — your machine's timings will differ. If you had used <code>Array.shift()</code> in Node.js, or stuck to an <code>O(n²)</code> scan, <code>100,000</code> entries would stall under a live OA or interviewer follow-up.</p>

<h3>4. The interviewer watches the whole process, not just "Accepted"</h3>
<p><strong>Everyday analogy:</strong> submitting working code after 30 minutes of total silence is like <strong>handing a math professor a blank sheet with only the boxed answer "42" at the bottom</strong> — they cannot tell whether you derived it cleanly, got lucky, or copied it from memory. Likewise, testing only the prompt's happy-path example is like <strong>testing a new door lock only with the right key</strong> without ever checking what happens with the wrong key or a bent key.</p>

<p>In a live big-tech coding round, the interviewer collects written evidence across four process dimensions throughout the entire 45 minutes — not just at minute 44 when you stop typing:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Clarifying ambiguity before typing</div><div class="lz-nsub">Did you spot the hidden constraint that changes the algorithm class ("contiguous queue order?" in Q1; "can entries be negative or target ≤ 0?" in Q2)?</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Justifying trade-offs &amp; complexity</div><div class="lz-nsub">Did you explain why brute force is too slow, prove why your invariant holds (why popping the deque back never loses an optimal start), and state both time and memory?</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Clean, modular coding under time pressure</div><div class="lz-nsub">Did you isolate <code>canFinishWithin</code> into a readable helper, pick clear variable names, and avoid language traps like <code>Array.shift()</code> or integer overflow?</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Active self-verification &amp; calm recovery</div><div class="lz-nsub">Did you dry-run a tricky case (<code>[84, -37, 32, 40, 95]</code>) line by line, catch your own off-by-one bug, and handle a follow-up twist without freezing?</div></div></div>
</div>

<p>Remember: you already learned the concrete mechanics of thinking aloud, clean coding, and manual tracing in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-1-noi">Coding Interview Prep 10.1</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-2-code-sach">10.2</a>, and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-3-test">10.3</a> (plus <a href="/courses/interview-prep/learn?lessonSlug=pv-7-2-live-coding">IT Interview Prep 7.2</a>). In the rest of Chapter 2, we build directly on top of those habits: <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-2-oa">Lesson 2.2</a> unpacks online assessments (HackerRank/CodeSignal), <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-3-cham-big-tech">Lesson 2.3</a> dissects the big-tech hire/no-hire scorecard and how to recover after a mistake mid-round, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-4-dang-khac">Lesson 2.4</a> covers non-algorithm formats (debugging, code review, concurrency), and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-5-ke-hoach-luyen">Lesson 2.5</a> turns everything into a weekly timed plan on <code>/codelab</code>.</p>

<h3>5. What if…? Traps, memorized answers, and the real cost of untested edge cases</h3>
<div class="callout warn">
<p><strong>What if Problem 1 took 25 minutes and you have only 12 minutes left for Problem 2?</strong> Do not panic and start typing half-baked code in silence. Spend 2 minutes clarifying constraints, state the brute-force complexity aloud, sketch the optimal invariant clearly, and ask the interviewer: "With 8 minutes left, would you prefer I write out the core optimal loop cleanly or implement the working baseline first?" Showing structured judgment under time pressure preserves far more signal than frantic broken syntax.</p>
<p><strong>What if you immediately recognize a problem you have solved before?</strong> Never pretend to "invent" the answer awkwardly and race through without explaining — interviewers notice rehearsed recitation instantly. Say honestly that you have seen a related variant before, then verify every constraint carefully because big-tech interviewers routinely flip one detail (like adding negative refunds) to test real comprehension.</p>
<p><strong>What if you get stuck on the <code>O(n)</code> optimization for Problem 2?</strong> Narrate the exact bottleneck: "My <code>O(n²)</code> scan keeps comparing <code>prefix[i]</code> against earlier indices <code>j</code> even when a newer index has a smaller prefix." Naming the exact wasted work makes it easy for the interviewer to give a tiny nudge ("what structure keeps candidates monotonic?") — and turning a small hint into working code is still a positive signal.</p>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — measuring readiness by your silent problem count.</strong> Solving 200 algorithm problems alone with unlimited time, an auto-run button, and zero talking creates an illusion of mastery. In a live 45-minute loop with two problems and no test runner, silent solvers routinely burn 25 minutes on Problem 1, forget to clarify whether segments must be contiguous, and miss an edge case like <code>k &gt; len(jobs)</code>. Train under a real timer from day one.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — applying a memorized pattern without checking its precondition.</strong> Every pattern in <a href="/courses/dsa-interview">Coding Interview Prep</a> rests on a mathematical precondition: standard shortest-subarray sliding window requires non-negative values; binary search on answer requires monotonic feasibility. Dropping a memorized template onto a problem whose precondition was broken produces confidently wrong code — like returning <code>5</code> instead of <code>3</code> on <code>[84, -37, 32, 40, 95]</code>.</p></div>

<h4>The adversary angle: stealth AI tools, leaked lists, and why untested edge cases break real production</h4>
<ul>
<li><strong>Why "stealth AI copilots" and memorized leaked lists collapse in live rounds:</strong> beyond violating company integrity policies (and risking permanent bans when proctoring or post-round audits detect anomalies), live big-tech coding loops are explicitly designed to break recitation. One follow-up question — "now refunds can be negative" or "why did you pop from the back of the deque when <code>prefix[dq[-1]] ≥ prefix[i]</code>?" — exposes anyone reading from a hidden screen or memorized post within 60 seconds. Use AI honestly when <em>practicing</em> (for example, asking it to invent adversarial edge cases for your code or act as a strict timer), never during an evaluation.</li>
<li><strong>Why self-testing edge cases is a production habit, not an interview trick:</strong> look back at sample incidents on <code>notes.example</code>. On <strong>22/01/2026</strong>, a partial production build ran without mounting <code>/api/v1/tags</code> and returned 404 until an automated post-deploy smoke test was added; on <strong>10/03/2026</strong>, a backend Docker image built from the wrong Alpine/musl Dockerfile passed build and push checks cleanly, yet crashed in an infinite restart loop and caused <strong>roughly 7 minutes of 502 API downtime</strong>. "It compiled and passed the happy path" fails in production for the exact same reason it fails in a big-tech coding round: nobody tested the boundaries before declaring victory.</li>
</ul>

<h3>How companies actually run this</h3>
<p>Across major technology companies (as described on official portals such as Google's How we hire, Amazon's SDE II prep, Microsoft's hiring tips, and Meta's SWE onsite prep), live coding rounds are standardized to measure transferable engineering fundamentals in your chosen mainstream language (Python, JavaScript/TypeScript, Java, C++, etc.). The shared editor is frequently stripped down — limited or no autocomplete, and often no hidden test harness — precisely so the interviewer can observe how you organize helper functions, catch your own typos, and dry-run edge cases manually. Immediately after the call, the interviewer writes a structured evidence packet documenting the exact prompts asked, clarifying questions you raised, hints needed (if any), bugs you caught yourself versus bugs the interviewer had to point out, and whether you reached the optimal complexity cleanly. That coding scorecard is then read alongside your other independent rounds (system design, role depth, behavioral) during the debrief or hiring committee review — meaning clear process evidence in coding reinforces your entire candidacy.</p>

<div class="note-ct"><strong>Sample-project bridge (notes.example &amp; LabFlow):</strong> the two coding demos in this lesson mirror engineering constraints you meet in small real systems. In <strong>LabFlow</strong>, assigning queued equipment calibration tasks across technicians without reordering matches real shift scheduling; on <strong>notes.example</strong>, tracking daily LLM token/cost deltas with retry reversals mirrors why Minh built explicit budget guardrails and why a naive monotonic assumption breaks the moment a refund appears. When you write clean helper functions and 8-case assertion suites here, you are practicing the exact discipline you bring to real backend services.</div>

<h3>What interviewers will ask</h3>
<p>Here is how interviewers probe the exact concepts from this lesson across four career levels:</p>

<ol>
<li><strong>Intern / OJT level — "In Problem 1 (LabFlow shifts), why did you binary search on <code>[max(jobs), sum(jobs)]</code> instead of sorting <code>jobs</code> first?"</strong>
  <ul>
  <li><em>Sample short answer:</em> "Because the prompt requires each technician to take a contiguous slice in queue order — sorting would destroy that order. Meanwhile, feasibility is monotonic in the shift cap <code>L</code>: if <code>k</code> technicians can finish under cap <code>L</code>, they can also finish under any cap larger than <code>L</code>, which lets binary search find the smallest valid cap in <code>O(n log S)</code>."</li>
  <li><em>Follow-up "why" probe:</em> "What happens if <code>lo</code> starts at <code>0</code> instead of <code>max(jobs)</code>, or if <code>k &gt; len(jobs)</code>?" (Checks whether you understand your search bounds and guard clauses.)</li>
  <li><em>Common mistake:</em> Sorting the array automatically out of habit without asking whether order must be preserved.</li>
  </ul>
</li>
<li><strong>Fresher / New Grad level — "Your sliding window solves shortest subarray with sum <code>≥ target</code> for positive numbers. Why exactly does it fail on <code>[84, -37, 32, 40, 95]</code> with <code>target = 167</code>, and how do you fix it in <code>O(n)</code>?"</strong>
  <ul>
  <li><em>Sample short answer:</em> "When the window hits sum <code>214</code> and shrinks past <code>84</code>, the sum drops to <code>130 &lt; 167</code> and shrinking stops before removing <code>-37</code>, returning length <code>5</code> instead of <code>3</code>. To fix it in <code>O(n)</code>, I convert subarray sums into prefix-sum differences <code>prefix[i] − prefix[j]</code> and maintain candidate starts <code>j</code> in a monotonic increasing deque."</li>
  <li><em>Follow-up "why" probe:</em> "Prove why popping from the back when <code>prefix[dq[-1]] ≥ prefix[i]</code> can never discard the true optimal answer." (Tests whether you understand the invariant rather than reciting code.)</li>
  <li><em>Common mistake:</em> Saying "just skip negative numbers" or patching the sliding window with ad-hoc <code>if</code> checks that still miss nested negative valleys.</li>
  </ul>
</li>
<li><strong>1–2 years experience — "In your Node.js solution for Problem 2, why did you build a pointer-based deque with <code>Int32Array</code> instead of calling <code>Array.shift()</code>?"</strong>
  <ul>
  <li><em>Sample short answer:</em> "JavaScript arrays are contiguous indexed objects, so <code>shift()</code> re-indexes remaining elements in <code>O(n)</code>. Inside a loop over <code>10⁵</code> items, repeated <code>shift()</code> calls can degrade an <code>O(n)</code> algorithm to <code>O(n²)</code>. Advancing an integer <code>head</code> index keeps every pop strictly <code>O(1)</code>."</li>
  <li><em>Follow-up "why" probe:</em> "If we run this in a long-lived streaming Node.js service rather than a one-shot function, what happens to your linear <code>head</code> pointer over millions of events?" (Leads to circular ring buffer wrap-around so memory stays bounded.)</li>
  <li><em>Common mistake:</em> Assuming <code>shift()</code> is <code>O(1)</code> like Python's <code>collections.deque.popleft()</code>.</li>
  </ul>
</li>
<li><strong>3+ years experience — "Suppose the LLM usage ledger is no longer an in-memory array of <code>10⁵</code> numbers, but a distributed stream across multiple backend replicas with late-arriving refunds. What changes?"</strong>
  <ul>
  <li><em>Sample short answer:</em> "A single-process prefix array no longer holds the full picture: late refunds mean old prefix sums can change retroactively, and multiple replicas need partitioned state (e.g., keyed by user/tenant) plus a watermark window defining how late an adjustment can arrive before a bucket is finalized."</li>
  <li><em>Follow-up "why" probe:</em> "How do you prevent a late refund or retry storm from accidentally bypassing a hard daily spending cap?" (Connects directly to idempotency keys and two-tier budget caps like on <code>notes.example</code>.)</li>
  <li><em>Common mistake:</em> Trying to force a single-machine DSA array directly into a distributed stream without mentioning ordering, partitioning, or watermarks.</li>
  </ul>
</li>
</ol>

<p>Continue directly into <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-2-oa">Lesson 2.2 (Online Assessments)</a> and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-3-cham-big-tech">Lesson 2.3 (How big tech scores a coding round)</a>, revisit any pattern in <a href="/courses/dsa-interview">Coding Interview Prep</a>, or follow the structured tracks <a href="/roadmap/dsa">/roadmap/dsa</a>, <a href="/roadmap/leetcode">/roadmap/leetcode</a>, and <a href="/roadmap/backend">/roadmap/backend</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run the pacing simulation: <code>.venv/bin/python chay/pvbt-2-1-neu-da-hoc-dsa/01-two-problem-pacing.py</code>. Then temporarily change <code>t_work</code> or Strategy B's average Q1 time from <code>14.5</code> to <code>20.0</code>, re-run, and observe how quickly the Q2 timeout rate jumps.</li>
<li>Run both Problem 1 scripts (<code>.venv/bin/python chay/pvbt-2-1-neu-da-hoc-dsa/02-q1-labflow-shift.py</code> and <code>node chay/pvbt-2-1-neu-da-hoc-dsa/03-q1-labflow-shift.mjs</code>). Verify <code>OK 8/8</code>, then add one new edge-case assertion of your own (for example, <code>minMaxShiftDuration([100, 1, 1, 1], 2) === 100</code>) and re-run.</li>
<li>Run both Problem 2 scripts (<code>.venv/bin/python chay/pvbt-2-1-neu-da-hoc-dsa/04-q2-negative-window.py</code> and <code>node chay/pvbt-2-1-neu-da-hoc-dsa/05-q2-negative-window.mjs</code>). Trace <code>[84, -37, 32, 40, 95]</code> with <code>target = 167</code> on paper using the <code>prefix</code> array <code>[0, 84, 47, 79, 119, 214]</code> and watch exactly which step pops index <code>1</code> (prefix <code>84</code>) from the back of the deque when index <code>2</code> (prefix <code>47</code>) arrives.</li>
<li>Open <code>/codelab</code>, pick one Medium binary-search-on-answer problem and one Medium sliding-window/deque problem, set a strict <strong>37-minute</strong> countdown timer, and solve them back-to-back while speaking your clarifying questions and edge cases aloud.</li>
</ol>
<p><strong>Done when:</strong> all five scripts in <code>chay/pvbt-2-1-neu-da-hoc-dsa/</code> run cleanly with <code>OK 8/8</code> and <code>Oracle 500/500</code>, your paper deque trace matches length <code>3</code> on <code>[84, -37, 32, 40, 95]</code>, and you record your actual Q1/Q2 split minutes from one 37-minute <code>/codelab</code> pair.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Compound pattern</span><span class="v">A Medium/Hard problem that chains two foundational techniques together (such as Prefix Sum + Monotonic Deque) rather than matching one template.</span></div>
<div class="kv"><span class="k">Precondition</span><span class="v">The hidden assumption a pattern depends on — such as non-negative values for shortest-subarray sliding window or monotonicity for binary search.</span></div>
<div class="kv"><span class="k">Two-problem pacing</span><span class="v">Budgeting ~15 minutes for Problem 1 and ~22 minutes for Problem 2 inside a 37-working-minute (45-minute calendar) coding round.</span></div>
<div class="kv"><span class="k">Follow-up escalation</span><span class="v">A mid-round constraint twist ("now entries can be negative") used to test real understanding and measure your technical ceiling.</span></div>
<div class="kv"><span class="k">Monotonic deque</span><span class="v">A double-ended queue maintaining indices in strictly increasing (or decreasing) order of a key value so each element is pushed and popped at most once in O(n).</span></div>
<div class="kv"><span class="k">Differential testing</span><span class="v">Verifying an optimized algorithm against a simple slow brute-force oracle across hundreds of seeded random inputs to prove edge-case equivalence.</span></div>
<div class="kv"><span class="k">Process signal</span><span class="v">Observable evidence across the whole interview (clarifying, complexity reasoning, clean code, self-testing) rather than only the final output.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><a href="/courses/dsa-interview">Coding Interview Prep</a> already gave you the core patterns — big tech builds on them through disguised constraints, compound two-pattern chains, and mid-round follow-up twists.</li>
<li>In a two-problem 45-minute loop (37 working minutes), spending 25 minutes debugging Problem 1 silently starves Problem 2; aiming for a disciplined 15-minute Q1 + 22-minute Q2 rhythm maximizes clean completions.</li>
<li>Always verify a pattern's <strong>precondition</strong> before typing: contiguity determines whether LabFlow shift partitioning is <code>O(n log S)</code> binary search, and negative refunds break standard sliding window immediately.</li>
<li>Combining <strong>Prefix Sum</strong> + <strong>Monotonic Deque</strong> solves the negative-entry shortest-subarray escalation in <code>O(n)</code> — and in Node.js, pointer indexing avoids the hidden <code>O(n²)</code> <code>Array.shift()</code> trap.</li>
<li>Interviewers grade the entire process (clarifying, trade-offs, clean code, dry-running edge cases) — the exact same engineering discipline that prevents real production outages like untested builds.</li>
<li>Never rely on memorized leaked lists or hidden AI tools; one live constraint twist exposes recitation immediately, whereas genuine derivation + timed <code>/codelab</code> drills hold up in any room.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — SDE II Interview Prep</span><span class="lc-sub">Official guidance on how Amazon evaluates data structures, algorithms, problem-solving clarity, and maintainable code in live coding rounds.</span></span>
</a>
<a class="link-card" href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Careers — SWE Onsite Prep</span><span class="lc-sub">Meta's page about its software engineer onsite, with a link to the full interview guide.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How we hire</span><span class="lc-sub">Official overview of structured interviews and how interviewers gather consistent evidence of problem-solving process.</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring tips</span><span class="lc-sub">Official tips on asking clarifying questions, walking through your thinking aloud, and testing edge cases in technical interviews.</span></span>
</a>
<a class="link-card" href="https://www.techinterviewhandbook.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Tech Interview Handbook</span><span class="lc-sub">Well-structured reference on coding interview execution, pattern recognition, time management, and complexity analysis.</span></span>
</a>
<a class="link-card" href="https://support.hackerrank.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">HackerRank Support Center</span><span class="lc-sub">Official documentation for timed online coding environments — preview for Lesson 2.2 on online assessments (OA).</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.1 · Từ Coding Interview Prep sang vòng coding big tech</span>
<h2>Các mẫu thuật toán vẫn giữ nguyên — thứ thay đổi ở big tech là độ khó, nhịp hai bài một vòng và chấm cả quá trình</h2>
<p class="lead">Nếu bạn đã hoàn thành khoá <a href="/courses/dsa-interview">Coding Interview Prep</a>, bạn <strong>không</strong> phải học lại từ đầu mảng, bảng băm (hash map), cửa sổ trượt (sliding window), tìm kiếm nhị phân (binary search), cây, heap, đồ thị hay quy hoạch động. Bộ mẫu đó vẫn là đúng hộp đồ nghề bạn mang vào vòng coding của big tech và công ty sản phẩm khu vực. Thứ thay đổi khi bước lên sân chơi big tech là <em>môi trường thi đấu</em>: đề mức Medium/Hard (trung bình/khó) ngụy trang và ghép hai mẫu lại với nhau, nhịp hai bài trong cùng một đồng hồ 35–45 phút, và người chấm nhìn xuyên suốt toàn bộ quá trình suy luận chứ không chỉ chữ "Accepted" (chấp nhận) màu xanh.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<h3>1. Nhắc lại các mẫu: bạn đã có gì từ Coding Interview Prep</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-2-khung">Coding Interview Prep 0.2 — Khung giải mọi đề</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-7-1-coding">IT Interview Prep 7.1 — Vòng coding trong một bài</a>: khung giải 6 bước (làm rõ, ví dụ, vét cạn, tối ưu, code, test), bảng chi phí Big-O thực dụng và tám mẫu nền tảng có lời giải từng bước. Bài này không giảng lại khung 6 bước hay các mẫu cơ bản đó; thay vào đó, ta điểm nhanh bản đồ mẫu bạn đã nắm rồi đi sâu trọn vẹn vào ba thứ đổi hẳn ở vòng coding big tech.</p></div>

<p><strong>Liên tưởng đời thường:</strong> luyện bài từng chủ đề trong <a href="/courses/dsa-interview">Coding Interview Prep</a> giống <strong>đánh bóng từ máy bắn bóng tennis chỉnh sẵn một tốc độ và một độ xoáy</strong> — bạn biết trước cú thuận tay sắp tới nên rèn được động tác chuẩn. Còn vòng coding big tech giống <strong>một trận đấu tính giờ hai séc trước đối thủ thật</strong>: đối thủ giấu độ xoáy trong câu chuyện sản phẩm có chỗ mơ hồ, bất ngờ đổi một luật ngay giữa pha bóng ("giờ dữ liệu có cả số âm"), và chấm xem bạn xoay xở ra sao dưới đồng hồ.</p>

<p>Mọi nhóm mẫu cốt lõi bạn đã học ở <a href="/courses/dsa-interview">Coding Interview Prep</a> đều tiếp tục xuất hiện ở big tech — chỉ là khoác lớp ngụy trang dày hơn hoặc ghép nối với một mẫu thứ hai:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mảng, Băm &amp; Tiền tố</span><span class="lz-v"><strong>Đã có</strong> (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-1-hash-map">DSA 1.1</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-2-prefix-sum">DSA 1.2</a>): tra cứu hash map, tổng tiền tố (prefix sum), mảng hiệu. <strong>Khác ở big tech</strong>: thường chỉ là <em>bước 1</em> nuôi dữ liệu cho heap, tìm kiếm nhị phân hoặc hàng đợi đơn điệu chứ ít khi đứng một mình.</span></div>
<div class="lz-layer"><span class="lz-k">Hai con trỏ &amp; Cửa sổ</span><span class="lz-v"><strong>Đã có</strong> (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-2-cua-so">DSA 2.2</a>): co giãn cửa sổ trên dãy số dương. <strong>Khác ở big tech</strong>: người phỏng vấn cố tình phá vỡ điều kiện tiên quyết (precondition — ví dụ thêm số âm hoặc sự kiện đến lộn xộn) để xem bạn có nhận ra cửa sổ bị vỡ và đổi mẫu không.</span></div>
<div class="lz-layer"><span class="lz-k">Stack, Queue &amp; Deque</span><span class="lz-v"><strong>Đã có</strong> (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-2-queue">DSA 3.2</a>): hàng đợi BFS, ngăn xếp/hàng đợi hai đầu đơn điệu (monotonic stack/deque). <strong>Khác ở big tech</strong>: ghép với tổng tiền tố hoặc khoảng để hạ nút thắt <code>O(n²)</code> xuống <code>O(n)</code> và không dính bẫy ngôn ngữ kiểu <code>Array.shift()</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Nhị phân trên đáp án</span><span class="lz-v"><strong>Đã có</strong> (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-3-khong-gian-dap-an">DSA 4.3</a>): kiểm tính khả thi đơn điệu. <strong>Khác ở big tech</strong>: ngụy trang rất khéo trong đề xếp lịch, băng thông hay chia ca, buộc bạn phải hỏi rõ tính liên tiếp và biên trước khi chọn khoảng <code>[lo, hi]</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Heap, Đồ thị, Quay lui &amp; DP</span><span class="lz-v"><strong>Đã có</strong> (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-1-heap">DSA 6.1</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-7-3-topo">DSA 7.3</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-1-mau">DSA 8.1</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-1-nhap-mon">DSA 9.1</a>): lập lịch ưu tiên, sắp xếp tô-pô, quay lui, quy hoạch động 1D/2D. <strong>Khác ở big tech</strong>: nén trạng thái, ràng buộc bộ nhớ chặt và câu hỏi nâng độ khó (follow-up escalation). Những dạng thuật toán nâng cao hoàn toàn mới (cây Fenwick/Segment, KMP, Bitmask DP) có hẳn Chương 3 riêng, bắt đầu ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-3-1-neu-da-hoc-mau">Bài 3.1</a>.</span></div>
</div>

<p>Đặt cạnh nhau, đây là sáu điểm khác biệt rõ rệt nhất giữa lúc bạn tự luyện sau khoá <a href="/courses/dsa-interview">Coding Interview Prep</a> và lúc bước vào vòng coding trực tiếp của big tech hay công ty sản phẩm khu vực:</p>

<table>
<thead>
<tr><th>Tiêu chí</th><th>Tự luyện DSA / Vòng thực tập phổ biến ở VN</th><th>Vòng coding Big Tech &amp; Công ty sản phẩm khu vực</th></tr>
</thead>
<tbody>
<tr><td><strong>Mức độ khó</strong></td><td>Easy (dễ) tới Medium cơ bản; một mẫu duy nhất khớp thẳng với đề.</td><td>Medium tới Hard (khó); đề hay giấu ràng buộc hoặc buộc ghép hai mẫu (ví dụ Tổng tiền tố + Monotonic Deque).</td></tr>
<tr><td><strong>Số bài mỗi vòng</strong></td><td>Thường một bài trong 30–45 phút, hoặc tự luyện ở nhà không giới hạn giờ.</td><td>Thường hai bài trong 35–45 phút làm việc (hoặc một bài gốc + một lượt nâng độ khó lớn) — số lượng chính xác tuỳ hãng và vị trí.</td></tr>
<tr><td><strong>Độ rõ của đề</strong></td><td>Ràng buộc (<code>n ≤ 10⁵</code>, số nguyên dương, mảng không rỗng) in sẵn rõ ràng cuối đề.</td><td>Ràng buộc thường bị lược bỏ có chủ ý để kiểm xem bạn có chủ động hỏi làm rõ trước khi gõ code không.</td></tr>
<tr><td><strong>Môi trường gõ code</strong></td><td>Máy chấm tự động có nút "Run Tests" và báo đỏ/xanh ngay lập tức.</td><td>Trình soạn thảo dùng chung thường không tự gợi ý cú pháp, không có bộ test ẩn — bạn phải tự chạy tay (dry run) và gọi tên ca biên.</td></tr>
<tr><td><strong>Thứ được chấm</strong></td><td>Chủ yếu là code cuối cùng có ra đúng đáp án ví dụ hay không.</td><td>Cả quá trình: cách khoanh vùng đề, đánh đổi vét cạn vs tối ưu, code sạch từng bước, tự kiểm ca biên và cách đáp câu hỏi nối tiếp.</td></tr>
<tr><td><strong>Khi bạn làm xong sớm</strong></td><td>Đóng tab rồi chuyển sang bài tiếp theo trong danh sách.</td><td>Người phỏng vấn tung ngay câu hỏi nâng độ khó ("nếu có số âm thì sao?", "nếu dữ liệu chảy thành luồng thì sao?") để đo trần năng lực.</td></tr>
</tbody>
</table>

<h3>2. Hai bài trong một vòng 35–45 phút: bài toán chia giờ và đồng hồ 4 bước</h3>
<p>Các trang chuẩn bị phỏng vấn chính thức như <a href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">Meta SWE Onsite Prep</a> hay <a href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">Amazon SDE II Interview Prep</a> đều nhấn mạnh khả năng viết code sạch, kiểm chứng được trong khung giờ cố định. Ngoài ra, nhiều ứng viên từng phỏng vấn big tech và công ty sản phẩm khu vực kể lại rằng một vòng coding 45 phút thường gồm <strong>hai bài</strong> (ví dụ một bài Medium khởi động nối tiếp một bài Medium/Hard nặng hơn, hoặc một bài gốc kèm một lần nâng độ khó lớn) — lưu ý đây là cấu trúc hay gặp theo chia sẻ ứng viên chứ không phải quy định cứng của mọi hãng hay mọi năm, nên bạn luôn kiểm tra lại trong email hướng dẫn chính thức từ recruiter (nhân sự tuyển dụng). Dù vòng thật có một hay hai bài, tập theo <em>nhịp hai bài</em> sẽ giúp bạn làm chủ đồng hồ trong cả hai trường hợp.</p>

<p>Một lịch hẹn 45 phút trừ 3 phút chào hỏi đầu buổi và 5 phút cuối buổi để bạn hỏi ngược lại kỹ sư chỉ còn đúng <strong>37 phút làm việc thật</strong>. Đây là cách chia đồng hồ kỷ luật cho hai bài:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Phút 0–3</span><span class="lz-t">Chào hỏi &amp; mở bài</span><span class="lz-d">Chào ngắn gọn, chốt ngôn ngữ dùng (Python hoặc JavaScript/Node.js), đọc kỹ Bài 1 mà không vội đặt tay lên phím.</span></div>
<div class="lz-step"><span class="lz-k">Phút 3–18</span><span class="lz-t">Bài 1 (15 phút)</span><span class="lz-d">2 phút hỏi làm rõ &amp; ví dụ → 2 phút chốt hướng &amp; Big-O → 8 phút viết code sạch → 3 phút chạy tay &amp; ca biên. Xong gọn để mở khoá Bài 2.</span></div>
<div class="lz-step"><span class="lz-k">Phút 18–40</span><span class="lz-t">Bài 2 (22 phút)</span><span class="lz-d">3 phút làm rõ điểm gài bẫy → 5 phút từ vét cạn sang tối ưu → 10 phút code → 4 phút chạy tay, ca biên &amp; chốt độ phức tạp.</span></div>
<div class="lz-step"><span class="lz-k">Phút 40–45</span><span class="lz-t">Kết buổi &amp; hỏi ngược</span><span class="lz-d">Hỏi 1–2 câu có chiều sâu về cách làm việc kỹ thuật của đội rồi khép buổi bình tĩnh.</span></div>
</div>

<h4>Nhìn tận mắt bài toán chia giờ (tính tay nhỏ + mô phỏng numpy)</h4>
<p>Vì sao chỉ cần "lố 10 phút" loay hoay sửa lỗi ở Bài 1 là rất nhiều ứng viên giỏi bị đánh trượt? Hãy kiểm phép tính rất đơn giản trước khi mở máy:</p>
<ul>
<li><strong>Trực giác đời thường:</strong> hai bài dùng chung một cốc nước đúng 37 phút. Mỗi phút bạn đốt vào việc sửa lỗi mù ở Bài 1 vì quên hỏi làm rõ ràng buộc đều bị rót thẳng ra từ phần nước của Bài 2.</li>
<li><strong>Công thức:</strong> <code>T<sub>work</sub> = T<sub>total</sub> − T<sub>intro</sub> − T<sub>wrap</sub></code> và <code>T<sub>2</sub> = max(0, T<sub>work</sub> − T<sub>1</sub>)</code>, trong đó <code>T<sub>total</sub> = 45</code> (tổng lịch hẹn), <code>T<sub>intro</sub> = 3</code> (chào hỏi), <code>T<sub>wrap</sub> = 5</code> (hỏi cuối buổi), <code>T<sub>1</sub></code> là số phút dành cho Bài 1 và <code>T<sub>2</sub></code> là quỹ phút còn lại cho Bài 2.</li>
<li><strong>Ví dụ số nhỏ tính tay:</strong> với <code>T<sub>work</sub> = 45 − 3 − 5 = 37</code> phút:
  <ul>
  <li>Ứng viên A nhảy thẳng vào gõ code, dính lỗi biên rồi sửa mù, hết <code>T<sub>1</sub> = 25</code> phút cho Bài 1 → còn <code>T<sub>2</sub> = max(0, 37 − 25) = 12</code> phút cho Bài 2 khó hơn (gần như không kịp vừa nghĩ vừa code vừa test).</li>
  <li>Ứng viên B đi đúng nhịp 4 bước, chốt gọn Bài 1 trong <code>T<sub>1</sub> = 15</code> phút → còn <code>T<sub>2</sub> = max(0, 37 − 15) = 22</code> phút rộng rãi cho Bài 2.</li>
  <li>Ứng viên C chạy nước rút <code>T<sub>1</sub> = 11</code> phút nhờ bỏ qua bước hỏi và bỏ bước test → còn tới <code>T<sub>2</sub> = 26</code> phút, nhưng để lại lỗi ca biên âm thầm ở cả hai bài.</li>
  </ul>
</li>
<li><strong>Kiểm chứng bằng <code>numpy</code> trên 1.000 buổi phỏng vấn 2 bài tổng hợp</strong> (<code>.venv/bin/python chay/pvbt-2-1-neu-da-hoc-dsa/01-two-problem-pacing.py</code>). Lưu ý: đây là <em>mô hình giảng dạy giả định</em> dùng dữ liệu tổng hợp có cố định hạt giống <code>seed=42</code> để minh hoạ sự đánh đổi giữa tốc độ và tự kiểm thử — không phải thống kê tuyển dụng thật của hãng nào.</li>
</ul>

<pre><code class="language-python"><span class="tok-comment"># 01-two-problem-pacing.py</span>
<span class="tok-comment"># Mo phong 1.000 buoi phong van coding 45 phut gom 2 bai (37 phut lam viec thuc)</span>
<span class="tok-comment"># So sanh 3 chien luoc phan bo gio: (A) Ngoi im + sua mu, (B) Chia nhip 4 buoc, (C) Chay nhanh bo test.</span>
<span class="tok-comment"># Luu y: Mo hinh giang day gia dinh (du lieu tong hop, seed=42), khong phai thong ke cua hang nao.</span>

import numpy as np

np.set_printoptions(precision=2, suppress=True)

<span class="tok-comment"># --- Phan A: Vi du tinh tay nho ---</span>
t_total, t_intro, t_wrap = 45, 3, 5
t_work = t_total - t_intro - t_wrap

t1_examples = np.array([25, 15, 11])
t2_remaining = np.maximum(0, t_work - t1_examples)

print("=== PHAN A: TINH TAY QUY GIO CON LAI CHO BAI 2 (T_work = 37 phut) ===")
labels = ["A. Giai cham / sua mu (T1=25p)", "B. Chia nhip 4 buoc (T1=15p)", "C. Chay nhanh bo test (T1=11p)"]
for lbl, t1, t2 in zip(labels, t1_examples, t2_remaining):
    print(f"  {lbl:&lt;32} -&gt; con T2 = max(0, 37 - {t1}) = {t2:2d} phut")
print()

<span class="tok-comment"># --- Phan B: Mo phong 1.000 buoi phong van 2 bai bang numpy (seed=42) ---</span>
rng = np.random.default_rng(42)
n_rounds = 1000

q1_a = np.clip(rng.normal(24.0, 5.0, n_rounds), 10.0, 40.0)
q2_a = np.clip(rng.normal(20.0, 4.0, n_rounds), 10.0, 35.0)
bug_a = rng.random(n_rounds) &lt; 0.25

q1_b = np.clip(rng.normal(14.5, 2.5, n_rounds), 8.0, 24.0)
q2_b = np.clip(rng.normal(19.0, 3.5, n_rounds), 10.0, 30.0)
bug_b = rng.random(n_rounds) &lt; 0.08

q1_c = np.clip(rng.normal(11.5, 2.0, n_rounds), 7.0, 20.0)
q2_c = np.clip(rng.normal(16.5, 3.0, n_rounds), 9.0, 28.0)
bug_c = rng.random(n_rounds) &lt; 0.55


def report(name, q1, q2, has_bug):
    finished_both = (q1 + q2) &lt;= t_work
    clean_pass = finished_both &amp; (~has_bug)
    buggy_both = finished_both &amp; has_bug
    timeout_q2 = ~finished_both
    p_clean = float(np.mean(clean_pass) * 100.0)
    p_bug = float(np.mean(buggy_both) * 100.0)
    p_out = float(np.mean(timeout_q2) * 100.0)
    bar = "#" * int(round(p_clean / 2.0))
    print(f"{name:&lt;30} | Xong sach: {p_clean:5.1f}% | Xong co loi: {p_bug:5.1f}% | Het gio Q2: {p_out:5.1f}% | {bar}")


print("=== PHAN B: MO PHONG 1.000 VONG 2 BAI (T_work = 37 phut, seed=42, du lieu gia dinh) ===")
report("A. Ngoi im, sua mu", q1_a, q2_a, bug_a)
report("B. Chia nhip 4 buoc + tu test", q1_b, q2_b, bug_b)
report("C. Chay nhanh, bo test bien", q1_c, q2_c, bug_c)</code></pre>

<div class="out">=== PHAN A: TINH TAY QUY GIO CON LAI CHO BAI 2 (T_work = 37 phut) ===
  A. Giai cham / sua mu (T1=25p)   -&gt; con T2 = max(0, 37 - 25) = 12 phut
  B. Chia nhip 4 buoc (T1=15p)     -&gt; con T2 = max(0, 37 - 15) = 22 phut
  C. Chay nhanh bo test (T1=11p)   -&gt; con T2 = max(0, 37 - 11) = 26 phut

=== PHAN B: MO PHONG 1.000 VONG 2 BAI (T_work = 37 phut, seed=42, du lieu gia dinh) ===
A. Ngoi im, sua mu             | Xong sach:  11.5% | Xong co loi:   3.4% | Het gio Q2:  85.1% | ######
B. Chia nhip 4 buoc + tu test  | Xong sach:  73.3% | Xong co loi:   6.9% | Het gio Q2:  19.8% | #####################################
C. Chay nhanh, bo test bien    | Xong sach:  46.1% | Xong co loi:  53.5% | Het gio Q2:   0.4% | #######################</div>

<p>Nhìn biểu đồ chữ ASCII đó (chạy thật trên máy soạn macOS arm64, Python 3.14.6, numpy 2.5.2, cố định <code>seed=42</code>). Dưới bộ giả định minh hoạ này, nhảy thẳng vào code rồi sửa mù làm hết giờ ở Bài 2 tới <code>85,1%</code> số vòng, chỉ còn <code>11,5%</code> xong sạch. Chạy nhanh bỏ qua test hầu như không bao giờ hết giờ (<code>0,4%</code>), nhưng lại để lọt lỗi biên ở <code>53,5%</code> số vòng. Chia nhịp 4 bước kèm 3 phút tự test đạt <code>73,3%</code> xong sạch — vì chậm lại 2 phút lúc đầu để khoanh vùng đúng lại giúp bạn <em>về đích nhanh hơn</em>.</p>

<h3>3. Thực chiến Medium/Hard: Bài 1 (đề ngụy trang) và Bài 2 (ghép mẫu khi bị nâng độ khó)</h3>
<p>Giờ ta bước vào đúng cảm giác một vòng coding hai bài kiểu big tech, đặt ngay trên hai bối cảnh ví dụ của khoá (LabFlow<strong></strong> và sổ ghi chép token/chi phí cổng LLM của <strong>notes.example</strong>) để thấy rõ các mẫu đã học trong <a href="/courses/dsa-interview">Coding Interview Prep</a> bị ngụy trang và ghép nối ra sao.</p>

<h4>Bài 1 (Mục tiêu: 15 phút — Đề Medium ngụy trang): Chia ca hiệu chuẩn thiết bị LabFlow</h4>
<p><strong>Đề bài như lời người phỏng vấn nói:</strong> "Trong LabFlow, các thiết bị phòng lab đi vào hàng đợi hiệu chuẩn với thời lượng <code>jobs = [d<sub>1</sub>, d<sub>2</sub>, …, d<sub>n</sub>]</code> tính bằng phút. Bạn có tối đa <code>k</code> kỹ thuật viên trong ca trực. Hãy phân việc sao cho kỹ thuật viên vất vả nhất xong sớm nhất có thể. Trả về tổng thời lượng lớn nhất nhỏ nhất đó."</p>

<p>Để ý thứ đang <strong>bị giấu đi</strong> trong hai câu đề ngắn ngủi kia. Người vội đặt tay gõ code ngay sẽ mắc giả định chết người. Trước khi gõ dòng đầu tiên, bạn hỏi ba câu làm rõ sắc bén:</p>
<ol>
<li><strong>"Mỗi kỹ thuật viên có buộc phải nhận một đoạn công việc liên tiếp đúng thứ tự hàng đợi không, hay được đảo thứ tự tự do?"</strong> Khác biệt một trời một vực! Nếu được đảo thứ tự tự do, bài chia tải tối ưu cho nhiều máy trở thành bài toán NP-hard (phải quay lui/DP mũ cho <code>n</code> nhỏ). Khi người phỏng vấn xác nhận "nhận đoạn liên tiếp theo hàng đợi", hình dạng bài lập tức lộ rõ.</li>
<li><strong>"Nếu <code>jobs</code> rỗng, có việc kiểm tra nhanh <code>0</code> phút, hoặc số kỹ thuật viên <code>k &gt; len(jobs)</code> thì trả gì?"</strong> Chốt trước <code>[] → 0</code>, số nguyên không âm và <code>k ≥ len(jobs) → max(jobs)</code> chặn đứng ba lỗi biên hay gặp nhất.</li>
<li><strong>"Kích thước <code>n</code> và tổng thời lượng có thể lớn tới đâu?"</strong> Biết <code>n ≤ 10⁵</code> giúp bạn loại ngay DP <code>O(k · n²)</code> và chốt thẳng <strong>Tìm kiếm nhị phân trên không gian đáp án + Tham lam</strong> (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-3-khong-gian-dap-an">Coding Interview Prep 4.3</a>): nếu mức trần <code>L</code> phút chia đủ cho <code>k</code> người thì mọi mức trần lớn hơn <code>L</code> chắc chắn cũng chia được, nên chỉ cần tìm nhị phân trên <code>[max(jobs), sum(jobs)]</code> với chi phí <code>O(n log S)</code> thời gian và <code>O(1)</code> bộ nhớ phụ.</li>
</ol>

<p>Dưới đây là lời giải chạy thật bằng cả <strong>Python</strong> và <strong>JavaScript (Node.js)</strong>, tách gọn hàm phụ <code>can_finish_within</code> / <code>canFinishWithin</code>, kèm 8 test ca biên bắt buộc và phép đo trên 100.000 công việc tổng hợp:</p>

<pre><code class="language-python"><span class="tok-comment"># 02-q1-labflow-shift.py</span>
<span class="tok-comment"># Bai 1 (Medium, muc tieu 15 phut): Phan chia hang doi hieu chuan thiet bi LabFlow cho toi da k ky thuat vien.</span>
<span class="tok-comment"># Moi ky thuat vien nhan mot doan viec LIEN TIEP; tim thoi gian ca lam viec lon nhat NHO NHAT co the.</span>
<span class="tok-comment"># Mau: Tim kiem nhi phan tren khong gian dap an + Tham lam. O(n log(sum(jobs))) thoi gian, O(1) bo nho phu.</span>

import random
import time


def can_finish_within(jobs, k, limit):
    """Kiem tra xem k ky thuat vien co chia duoc hang doi voi tai moi nguoi &lt;= limit khong."""
    techs_used = 1
    current_load = 0
    for duration in jobs:
        if duration &gt; limit:
            return False
        if current_load + duration &gt; limit:
            techs_used += 1
            current_load = duration
            if techs_used &gt; k:
                return False
        else:
            current_load += duration
    return True


def min_max_shift_duration(jobs, k):
    """Tra ve tai lon nhat nho nhat cua mot ky thuat vien; tra 0 neu hang doi rong."""
    if not jobs:
        return 0
    if k &lt;= 0:
        raise ValueError("So ky thuat vien k phai &gt;= 1")
    if any(d &lt; 0 for d in jobs):
        raise ValueError("Thoi luong cong viec khong duoc am")

    lo = max(jobs)
    hi = sum(jobs)
    if k &gt;= len(jobs):
        return lo

    while lo &lt; hi:
        mid = lo + (hi - lo) // 2
        if can_finish_within(jobs, k, mid):
            hi = mid
        else:
            lo = mid + 1
    return lo


<span class="tok-comment"># --- Bo 8 test bien bat buoc truoc khi noi "xong" ---</span>
assert min_max_shift_duration([], 3) == 0
assert min_max_shift_duration([15], 1) == 15
assert min_max_shift_duration([10, 20, 30], 1) == 60
assert min_max_shift_duration([10, 20, 30], 5) == 30
assert min_max_shift_duration([7, 2, 5, 10, 8], 2) == 18
assert min_max_shift_duration([0, 0, 5, 0], 2) == 5
assert min_max_shift_duration([5, 5, 5, 5], 2) == 10
assert min_max_shift_duration([1, 4, 4], 3) == 4
print("OK 8/8 (Python Q1 - tat ca test bien deu xanh)")

<span class="tok-comment"># --- Do thoi gian tren 100.000 cong viec tong hop (seed=42) ---</span>
rng = random.Random(42)
n = 100_000
large_jobs = [rng.randint(1, 500) for _ in range(n)]
t0 = time.perf_counter()
ans = min_max_shift_duration(large_jobs, 250)
elapsed_ms = (time.perf_counter() - t0) * 1000.0
print(f"Benchmark Python Q1: n={n} viec, k=250 -&gt; max_shift={ans} phut trong {elapsed_ms:.2f} ms")</code></pre>

<div class="out">OK 8/8 (Python Q1 - tat ca test bien deu xanh)
Benchmark Python Q1: n=100000 viec, k=250 -&gt; max_shift=100420 phut trong 219.06 ms</div>

<p>Và đây là bản tương đương bằng <strong>JavaScript (Node.js)</strong> — ngôn ngữ chuyên ngành của bạn:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-q1-labflow-shift.mjs</span>
<span class="tok-comment">// Bai 1 (Medium, muc tieu 15 phut): Phan chia hang doi hieu chuan thiet bi LabFlow cho toi da k ky thuat vien.</span>
<span class="tok-comment">// Mau: Tim kiem nhi phan tren khong gian dap an + Tham lam. O(n log(sum(jobs))) thoi gian, O(1) bo nho phu.</span>

import assert from 'node:assert/strict';

function canFinishWithin(jobs, k, limit) {
  let techsUsed = 1;
  let currentLoad = 0;
  for (const duration of jobs) {
    if (duration &gt; limit) return false;
    if (currentLoad + duration &gt; limit) {
      techsUsed += 1;
      currentLoad = duration;
      if (techsUsed &gt; k) return false;
    } else {
      currentLoad += duration;
    }
  }
  return true;
}

function minMaxShiftDuration(jobs, k) {
  if (jobs.length === 0) return 0;
  if (k &lt;= 0) throw new Error('So ky thuat vien k phai &gt;= 1');

  let lo = 0;
  let hi = 0;
  for (const d of jobs) {
    if (d &lt; 0) throw new Error('Thoi luong cong viec khong duoc am');
    if (d &gt; lo) lo = d;
    hi += d;
  }
  if (k &gt;= jobs.length) return lo;

  while (lo &lt; hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (canFinishWithin(jobs, k, mid)) {
      hi = mid;
    } else {
      lo = mid + 1;
    }
  }
  return lo;
}

assert.equal(minMaxShiftDuration([], 3), 0);
assert.equal(minMaxShiftDuration([15], 1), 15);
assert.equal(minMaxShiftDuration([10, 20, 30], 1), 60);
assert.equal(minMaxShiftDuration([10, 20, 30], 5), 30);
assert.equal(minMaxShiftDuration([7, 2, 5, 10, 8], 2), 18);
assert.equal(minMaxShiftDuration([0, 0, 5, 0], 2), 5);
assert.equal(minMaxShiftDuration([5, 5, 5, 5], 2), 10);
assert.equal(minMaxShiftDuration([1, 4, 4], 3), 4);
console.log('OK 8/8 (Node.js Q1 - tat ca test bien deu xanh)');

let state = 42;
function nextInt(min, max) {
  state = (Math.imul(state, 1664525) + 1013904223) &gt;&gt;&gt; 0;
  return min + ((state &gt;&gt;&gt; 8) % (max - min + 1));
}

const n = 100_000;
const largeJobs = new Array(n);
for (let i = 0; i &lt; n; i += 1) largeJobs[i] = nextInt(1, 500);

const t0 = performance.now();
const ans = minMaxShiftDuration(largeJobs, 250);
const elapsedMs = performance.now() - t0;
console.log(&#96;Benchmark Node.js Q1: n=&#36;{n} viec, k=250 -&gt; max_shift=&#36;{ans} phut trong &#36;{elapsedMs.toFixed(2)} ms&#96;);</code></pre>

<div class="out">OK 8/8 (Node.js Q1 - tat ca test bien deu xanh)
Benchmark Node.js Q1: n=100000 viec, k=250 -&gt; max_shift=100428 phut trong 27.64 ms</div>

<p><em>Ghi chú số đo:</em> cả hai phép đo đều là một lần chạy trên máy soạn (macOS arm64, Python 3.14.6, Node.js 26.8.1) — máy bạn sẽ khác. Hai con số đáp án lệch nhẹ (<code>100420</code> vs <code>100428</code>) vì <code>random.Random(42)</code> của Python dùng bộ sinh Mersenne Twister còn script Node.js dùng bộ sinh LCG đơn giản nên hai dãy 100.000 số tổng hợp khác nhau.</p>

<h4>Bài 2 (Mục tiêu: 20 phút — Nâng cấp Medium → Hard): Sổ ghi token LLM có giao dịch hoàn tiền âm</h4>
<p>Bạn chốt xong Bài 1 trong 15 phút với đủ test biên. Người phỏng vấn mở tiếp Bài 2 — gắn thẳng với tình huống mẫu của sổ ghi chép token/chi phí trên cổng LLM của <code>notes.example</code>:</p>
<ul>
<li><strong>Bản Medium quen thuộc:</strong> "Cho mảng các lượt tiêu thụ token dương <code>deltas</code> và ngưỡng <code>target</code>, tìm độ dài đoạn liên tiếp ngắn nhất có tổng lớn hơn hoặc bằng <code>target</code> (hoặc <code>-1</code>)." Đây đúng là mẫu <a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-2-cua-so">Cửa sổ trượt (DSA 2.2)</a> chạy <code>O(n)</code>.</li>
<li><strong>Cú bẻ lái lên Hard của big tech (đúng một câu):</strong> "Khoan — trong sổ cái thật, các lượt gọi hỏng hoặc hoàn tiền từ cache ghi nhận số <strong>âm</strong>. Giờ <code>deltas</code> có cả số âm. Cửa sổ trượt của bạn còn đúng không?"</li>
</ul>

<p><strong>Nhìn tận mắt vì sao mẫu đơn bị vỡ:</strong> lấy đúng mảng nhỏ <code>deltas = [84, -37, 32, 40, 95]</code> với <code>target = 167</code>. Khi con trỏ phải chạm tới <code>95</code>, tổng cửa sổ là <code>84 - 37 + 32 + 40 + 95 = 214 ≥ 167</code> (độ dài <code>5</code>). Cửa sổ trượt co đầu trái lại và bỏ <code>84</code> → tổng còn <code>130 &lt; 167</code>, thế là vòng <code>while</code> <strong>dừng ngay lập tức</strong>! Nó không bao giờ kịp bỏ số <code>-37</code>, nên bỏ lỡ hoàn toàn đoạn <code>[32, 40, 95] = 167</code> có độ dài chỉ <code>3</code>. Cửa sổ trượt chỉ đúng khi bỏ phần tử bên trái chắc chắn làm <em>giảm</em> tổng.</p>

<p><strong>Cách dựng lời giải Hard <code>O(n)</code> bằng cách ghép HAI mẫu bạn đã học ở <a href="/courses/dsa-interview">Coding Interview Prep</a>:</strong></p>
<ol>
<li><strong>Mẫu 1 — Tổng tiền tố (Prefix Sum, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-2-prefix-sum">DSA 1.2</a>):</strong> đặt <code>prefix[0] = 0</code> và <code>prefix[i] = deltas[0] + … + deltas[i − 1]</code>. Khi đó tổng mọi đoạn liên tiếp <code>deltas[j..i − 1]</code> chính là hiệu <code>prefix[i] − prefix[j]</code>. Ta cần cặp <code>i − j</code> nhỏ nhất thoả <code>prefix[i] − prefix[j] ≥ target</code>.</li>
<li><strong>Mẫu 2 — Hàng đợi hai đầu đơn điệu tăng (Monotonic Deque, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-2-queue">DSA 3.2</a>):</strong> giữ các ứng viên điểm đầu <code>j</code> trong deque sao cho <code>prefix[j]</code> tăng dần chặt:
  <ul>
  <li><strong>Loại đầu hàng đợi:</strong> chừng nào <code>prefix[i] − prefix[dq[0]] ≥ target</code>, cập nhật <code>i − dq[0]</code> rồi xoá vĩnh viễn <code>dq[0]</code> — vì mọi vị trí sau <code>i' &gt; i</code> chỉ tạo ra đoạn <em>dài hơn</em> nếu vẫn bắt đầu từ <code>dq[0]</code>.</li>
  <li><strong>Loại cuối hàng đợi:</strong> chừng nào <code>prefix[dq[-1]] ≥ prefix[i]</code>, xoá vĩnh viễn <code>dq[-1]</code> — vì chỉ số mới <code>i</code> vừa nằm <em>bên phải hơn</em> (đoạn sau này ngắn hơn) vừa có tổng tiền tố <em>nhỏ hơn hoặc bằng</em> (dễ vượt ngưỡng <code>target</code> hơn), nên <code>dq[-1]</code> không bao giờ thắng nổi <code>i</code>.</li>
  </ul>
</li>
<li><strong>Độ phức tạp:</strong> mỗi chỉ số <code>0..n</code> chỉ vào deque đúng 1 lần và ra tối đa 1 lần → <strong><code>O(n)</code> thời gian</strong> và <strong><code>O(n)</code> bộ nhớ</strong>!</li>
</ol>

<p>Chạy demo Python dưới đây (<code>04-q2-negative-window.py</code>) để thấy tận mắt: (1) phản ví dụ cửa sổ trượt thường trả sai <code>5</code> thay vì <code>3</code>, (2) 8 test ca biên, (3) <strong>kiểm thử đối chiếu (differential testing)</strong> so lời giải <code>O(n)</code> với hàm vét cạn trọng tài (oracle) <code>O(n²)</code> trên 500 mảng ngẫu nhiên có số âm, và (4) benchmark 100.000 dòng sổ cái:</p>

<pre><code class="language-python"><span class="tok-comment"># 04-q2-negative-window.py</span>
<span class="tok-comment"># Bai 2 (Medium -&gt; Hard escalation, muc tieu 20 phut):</span>
<span class="tok-comment"># So ghi chep chi phi/token LLM co ca giao dich DUONG (tieu thu) va AM (hoan tien/huy).</span>
<span class="tok-comment"># Tim do dai doan lien tiep NGAN NHAT co tong &gt;= target (tra -1 neu khong ton tai).</span>
<span class="tok-comment"># Ghep 2 mau tu dsa-interview: Tong tien to (1.2) + Monotonic Deque (3.2). O(n) thoi gian, O(n) bo nho.</span>

from collections import deque
import random
import time


def naive_sliding_window_broken(deltas, target):
    """Cua so truot co ban (chi dung khi moi phan tu &gt; 0) — de chung minh no SAI khi co so am."""
    best = len(deltas) + 1
    window_sum = 0
    left = 0
    for right, val in enumerate(deltas):
        window_sum += val
        while window_sum &gt;= target and left &lt;= right:
            best = min(best, right - left + 1)
            window_sum -= deltas[left]
            left += 1
    return best if best &lt;= len(deltas) else -1


def shortest_subarray_oracle(deltas, target):
    """Vet can O(n^2) de doi chieu (differential testing) tren dau vao nho."""
    n = len(deltas)
    best = n + 1
    for i in range(n):
        total = 0
        for j in range(i, n):
            total += deltas[j]
            if total &gt;= target:
                best = min(best, j - i + 1)
                break
    return best if best &lt;= n else -1


def shortest_subarray_at_least(deltas, target):
    """Loi giai O(n): Tong tien to prefix[i] + hang doi hai dau don dieu tang (monotonic deque)."""
    n = len(deltas)
    if n == 0:
        return -1

    prefix = [0] * (n + 1)
    for i, val in enumerate(deltas):
        prefix[i + 1] = prefix[i] + val

    dq = deque()
    best = n + 1
    for i in range(n + 1):
        while dq and prefix[i] - prefix[dq[0]] &gt;= target:
            best = min(best, i - dq.popleft())
        while dq and prefix[dq[-1]] &gt;= prefix[i]:
            dq.pop()
        dq.append(i)

    return best if best &lt;= n else -1


<span class="tok-comment"># --- Phan 1: Phan vi du chung minh cua so truot thuong bi VO khi co so am ---</span>
trap_case = [84, -37, 32, 40, 95]
trap_target = 167
wrong_ans = naive_sliding_window_broken(trap_case, trap_target)
right_ans = shortest_subarray_at_least(trap_case, trap_target)
print(f"Phan vi du {trap_case}, target={trap_target}:")
print(f"  Cua so truot thuong (SAI) : {wrong_ans}")
print(f"  Prefix + Monotonic Deque  : {right_ans} (doan [32, 40, 95] = 167, do dai 3)")

<span class="tok-comment"># --- Phan 2: Bo 8 test bien ---</span>
assert shortest_subarray_at_least([], 1) == -1
assert shortest_subarray_at_least([5], 5) == 1
assert shortest_subarray_at_least([2, -1, 2], 3) == 3
assert shortest_subarray_at_least([84, -37, 32, 40, 95], 167) == 3
assert shortest_subarray_at_least([-5, -2, -1], 1) == -1
assert shortest_subarray_at_least([1, 2, 3], 7) == -1
assert shortest_subarray_at_least([-2, 5, -1, 4], 8) == 3
assert shortest_subarray_at_least([0, 0, 0], 0) == 1
print("OK 8/8 (Python Q2 - tat ca test bien deu xanh)")

<span class="tok-comment"># --- Phan 3: Kiem thu doi chieu 500 mang ngau nhien (co so am) voi vet can O(n^2) ---</span>
rng = random.Random(42)
for _ in range(500):
    arr = [rng.randint(-15, 20) for _ in range(rng.randint(1, 25))]
    tgt = rng.randint(1, 40)
    assert shortest_subarray_at_least(arr, tgt) == shortest_subarray_oracle(arr, tgt)
print("Oracle 500/500 (khop 100% voi vet can O(n^2) tren mang co so am)")

<span class="tok-comment"># --- Phan 4: Benchmark tren n = 100.000 dong so cai tong hop ---</span>
n = 100_000
large_deltas = [rng.randint(-50, 60) for _ in range(n)]
t0 = time.perf_counter()
res = shortest_subarray_at_least(large_deltas, 5000)
elapsed_ms = (time.perf_counter() - t0) * 1000.0
print(f"Benchmark Python Q2: n={n} dong, target=5000 -&gt; do dai={res} trong {elapsed_ms:.2f} ms")</code></pre>

<div class="out">Phan vi du [84, -37, 32, 40, 95], target=167:
  Cua so truot thuong (SAI) : 5
  Prefix + Monotonic Deque  : 3 (doan [32, 40, 95] = 167, do dai 3)
OK 8/8 (Python Q2 - tat ca test bien deu xanh)
Oracle 500/500 (khop 100% voi vet can O(n^2) tren mang co so am)
Benchmark Python Q2: n=100000 dong, target=5000 -&gt; do dai=514 trong 23.45 ms</div>

<p>Giờ xem bản <strong>Node.js (JavaScript)</strong> (<code>05-q2-negative-window.mjs</code>). Chú ý một chi tiết JavaScript mà người phỏng vấn big tech hay soi rất kỹ: JavaScript không có sẵn lớp <code>deque</code>, và gọi <code>dq.shift()</code> trên mảng thường tốn <code>O(n)</code> mỗi lần rút đầu — âm thầm biến lời giải "tuyến tính" của bạn thành <code>O(n²)</code>! Dùng mảng <code>Int32Array</code> cùng hai chỉ số <code>head</code> và <code>tail</code> giữ mọi thao tác đẩy/rút thật sự <code>O(1)</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 05-q2-negative-window.mjs</span>
<span class="tok-comment">// Bai 2 (Medium -&gt; Hard escalation, muc tieu 20 phut):</span>
<span class="tok-comment">// Tong tien to + Monotonic Deque trong Node.js (dung chi so head thay cho Array.shift() de giu O(n) that).</span>

import assert from 'node:assert/strict';

function shortestSubarrayAtLeast(deltas, target) {
  const n = deltas.length;
  if (n === 0) return -1;

  const prefix = new Float64Array(n + 1);
  for (let i = 0; i &lt; n; i += 1) {
    prefix[i + 1] = prefix[i] + deltas[i];
  }

  const dq = new Int32Array(n + 1);
  let head = 0;
  let tail = 0;
  let best = n + 1;

  for (let i = 0; i &lt;= n; i += 1) {
    while (head &lt; tail &amp;&amp; prefix[i] - prefix[dq[head]] &gt;= target) {
      const len = i - dq[head];
      if (len &lt; best) best = len;
      head += 1;
    }
    while (head &lt; tail &amp;&amp; prefix[dq[tail - 1]] &gt;= prefix[i]) {
      tail -= 1;
    }
    dq[tail] = i;
    tail += 1;
  }

  return best &lt;= n ? best : -1;
}

assert.equal(shortestSubarrayAtLeast([], 1), -1);
assert.equal(shortestSubarrayAtLeast([5], 5), 1);
assert.equal(shortestSubarrayAtLeast([2, -1, 2], 3), 3);
assert.equal(shortestSubarrayAtLeast([84, -37, 32, 40, 95], 167), 3);
assert.equal(shortestSubarrayAtLeast([-5, -2, -1], 1), -1);
assert.equal(shortestSubarrayAtLeast([1, 2, 3], 7), -1);
assert.equal(shortestSubarrayAtLeast([-2, 5, -1, 4], 8), 3);
assert.equal(shortestSubarrayAtLeast([0, 0, 0], 0), 1);
console.log('OK 8/8 (Node.js Q2 - tat ca test bien deu xanh)');

let state = 42;
function nextInt(min, max) {
  state = (Math.imul(state, 1664525) + 1013904223) &gt;&gt;&gt; 0;
  return min + ((state &gt;&gt;&gt; 8) % (max - min + 1));
}

const n = 100_000;
const largeDeltas = new Int32Array(n);
for (let i = 0; i &lt; n; i += 1) largeDeltas[i] = nextInt(-50, 60);

const t0 = performance.now();
const res = shortestSubarrayAtLeast(largeDeltas, 5000);
const elapsedMs = performance.now() - t0;
console.log(&#96;Benchmark Node.js Q2: n=&#36;{n} dong, target=5000 -&gt; do dai=&#36;{res} trong &#36;{elapsedMs.toFixed(2)} ms&#96;);</code></pre>

<div class="out">OK 8/8 (Node.js Q2 - tat ca test bien deu xanh)
Benchmark Node.js Q2: n=100000 dong, target=5000 -&gt; do dai=513 trong 4.58 ms</div>

<p><em>Ghi chú số đo:</em> 100.000 dòng sổ cái có số âm chạy hết <code>23,45 ms</code> trên Python 3.14.6 và <code>4,58 ms</code> trên Node.js 26.8.1 (một lần chạy trên máy soạn macOS arm64 — máy bạn sẽ khác). Nếu dùng <code>Array.shift()</code> trong Node.js hoặc giữ cách vét cạn <code>O(n²)</code>, đầu vào <code>100.000</code> phần tử sẽ đứng hình ngay trong bài test online hoặc câu hỏi đào sâu của người phỏng vấn.</p>

<h3>4. Người chấm nhìn cả quá trình, không chỉ chữ "Accepted"</h3>
<p><strong>Liên tưởng đời thường:</strong> ngồi im 30 phút rồi thả ra một đoạn code chạy đúng giống <strong>nộp cho thầy giáo môn toán tờ giấy trắng chỉ đóng khung đúng đáp số "42" ở dòng cuối</strong> — thầy không thể biết bạn tự chứng minh, đoán mò hay học thuộc từ tối qua. Còn tự kiểm thử ca biên (edge case) giống <strong>thử ổ khoá mới bằng cả chìa đúng, chìa sai lẫn chìa bị cong</strong> trước khi bàn giao nhà.</p>

<p>Trong một vòng coding big tech, người phỏng vấn ghi chép bằng chứng xuyên suốt bốn trục tín hiệu của cả quá trình 45 phút, chứ không đợi tới phút 44 xem code có chạy ra số đúng hay không:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Khoanh vùng chỗ mơ hồ trước khi gõ</div><div class="lz-nsub">Bạn có bắt được đúng ràng buộc ẩn làm đổi hẳn lớp thuật toán ("các việc có phải liên tiếp không?" ở Bài 1; "có số âm hoặc target ≤ 0 không?" ở Bài 2)?</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Giải thích đánh đổi &amp; độ phức tạp</div><div class="lz-nsub">Bạn có nêu vì sao vét cạn quá chậm, chứng minh bất biến (invariant — vì sao xoá cuối deque không bao giờ làm mất đáp án tối ưu) và chốt đủ thời gian lẫn bộ nhớ?</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Viết code sạch từng phần dưới áp lực</div><div class="lz-nsub">Bạn có tách <code>canFinishWithin</code> thành hàm phụ dễ đọc, đặt tên biến rõ nghĩa và tránh bẫy ngôn ngữ như <code>Array.shift()</code> hay tràn số?</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chủ động tự kiểm &amp; bình tĩnh gỡ lỗi</div><div class="lz-nsub">Bạn có chạy tay (dry run) một ca khó (<code>[84, -37, 32, 40, 95]</code>) từng dòng, tự bắt lỗi lệch một (off-by-one) của mình và xử lý cú bẻ lái nâng độ khó mà không đứng hình?</div></div></div>
</div>

<p>Nhắc nhịp nối chương: kỹ thuật cụ thể để nói lời giải, viết code sạch và tự chạy tay bạn đã luyện ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-1-noi">Coding Interview Prep 10.1</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-2-code-sach">10.2</a> và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-3-test">10.3</a> (cùng <a href="/courses/interview-prep/learn?lessonSlug=pv-7-2-live-coding">IT Interview Prep 7.2</a>). Phần còn lại của Chương 2 sẽ chồng thẳng lớp riêng của big tech lên trên: <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-2-oa">Bài 2.2</a> mổ xẻ bài kiểm tra trực tuyến (OA — HackerRank/CodeSignal), <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-3-cham-big-tech">Bài 2.3</a> phân tích phiếu chấm hire/no-hire của big tech và cách gỡ lại khi sai giữa vòng, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-4-dang-khac">Bài 2.4</a> đi vào các dạng vòng kỹ thuật khác (gỡ lỗi mã lạ, review code, đồng thời), còn <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-5-ke-hoach-luyen">Bài 2.5</a> biến mọi thứ thành lịch luyện có giờ hằng tuần trên <code>/codelab</code>.</p>

<h3>5. Nếu… thì sao? Bẫy hay gặp, mặt trái của học tủ và cái giá thật khi bỏ ca biên</h3>
<div class="callout warn">
<p><strong>Nếu Bài 1 đã ngốn mất 25 phút và bạn chỉ còn 12 phút cho Bài 2 thì sao?</strong> Tuyệt đối không hoảng rồi cắm đầu gõ dở dang trong im lặng. Dành 2 phút hỏi rõ ràng buộc, nói thành tiếng lời giải vét cạn cùng độ phức tạp, phác nhanh bất biến của hướng tối ưu rồi hỏi thẳng người phỏng vấn: "Với 8 phút còn lại, anh/chị muốn em viết khung vòng lặp tối ưu hay cài bản vét cạn chạy đúng trước?" Sự tỉnh táo quản trị thời gian giữ lại rất nhiều tín hiệu tốt so với nửa trang code hỏng.</p>
<p><strong>Nếu bạn nhận ra ngay một bài mình từng giải rồi thì sao?</strong> Đừng giả vờ "ngẫm nghĩ" rồi tuôn code thật nhanh mà không giải thích — người phỏng vấn nhận ra kiểu học thuộc ngay lập tức. Hãy nói thẳng mình từng gặp dạng gần giống, rồi vẫn hỏi kiểm tra từng ràng buộc thật kỹ vì phỏng vấn viên big tech rất hay đảo một chi tiết nhỏ (như thêm số âm) để kiểm tra bạn có thật sự hiểu không.</p>
<p><strong>Nếu bạn bị bí ở bước tối ưu <code>O(n)</code> của Bài 2 sau 6–7 phút thì sao?</strong> Gọi đúng tên điểm nghẽn (bottleneck): "Vòng <code>O(n²)</code> của em cứ phải so <code>prefix[i]</code> lại với các vị trí cũ dù đã có vị trí mới có prefix nhỏ hơn." Nói đúng lỗ hổng giúp người phỏng vấn thả một gợi ý nhỏ ("cấu trúc nào giữ ứng viên đơn điệu?") — và dùng tốt một gợi ý nhỏ để viết ra code sạch vẫn là tín hiệu tích cực.</p>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đo mức sẵn sàng bằng tổng số bài cày trong im lặng.</strong> Giải 200 bài thuật toán một mình không bấm giờ, có nút chạy thử tức thì và không nói một câu nào tạo ra cảm giác tự tin ảo. Bước vào phòng 45 phút có hai bài và không có bộ test chạy sẵn, người hay làm im lặng rất dễ đốt 25 phút ở Bài 1, quên hỏi tính liên tiếp và dính lỗi ca biên như <code>k &gt; len(jobs)</code>. Hãy bấm đồng hồ ngay từ tuần luyện đầu tiên.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — áp mẫu thuộc lòng mà quên kiểm điều kiện tiên quyết (precondition).</strong> Mọi mẫu trong <a href="/courses/dsa-interview">Coding Interview Prep</a> đều dựa trên một giả định toán học: cửa sổ trượt tìm đoạn ngắn nhất cần mọi phần tử không âm; tìm nhị phân trên đáp án cần tính khả thi đơn điệu. Bê nguyên khung thuộc lòng sang bài đã bị phá vỡ điều kiện tiên quyết sẽ cho ra code sai đầy tự tin — như trả về <code>5</code> thay vì <code>3</code> trên <code>[84, -37, 32, 40, 95]</code>.</p></div>

<h4>Góc kẻ xấu &amp; thực tế vận hành: công cụ AI lén, bộ đề rò rỉ và cái giá thật của việc bỏ qua ca biên</h4>
<ul>
<li><strong>Vì sao công cụ AI ẩn màn hình và học tủ "đề rò rỉ" sập ngay ở vòng trực tiếp:</strong> ngoài việc vi phạm quy chế trung thực (dẫn tới bị đánh dấu và cấm nộp lại dài hạn khi hệ thống giám sát hay vòng sau phát hiện bất thường), bản thân cấu trúc phỏng vấn trực tiếp của big tech sinh ra để bóc trần việc đọc vẹt. Chỉ cần người phỏng vấn đổi một điều kiện ngay tại chỗ ("giờ sổ có số âm") hoặc hỏi "vì sao em xoá cuối deque khi <code>prefix[dq[-1]] ≥ prefix[i]</code>?", người nhìn màn hình phụ hay học thuộc sẽ tắc cứng trong 60 giây. Hãy dùng AI một cách trung thực lúc <em>tự luyện</em> (nhờ AI sinh ca biên hóc búa hoặc chấm phần chạy tay của bạn), tuyệt đối không dùng trong buổi thi/phỏng vấn.</li>
<li><strong>Vì sao tự kiểm ca biên là thói quen kỹ sư production, không phải mẹo thi cử:</strong> nhìn thẳng vào hai sự cố mẫu từng xảy ra trên chính <code>notes.example</code>. Ngày <strong>22/01/2026</strong>, một bản build dựng dở không gắn route <code>/api/v1/tags</code> đã lọt lên production trả lỗi 404 trước khi có cổng smoke-test tự động; ngày <strong>10/03/2026</strong>, ảnh Docker backend dựng nhầm Dockerfile nền Alpine/musl đã build xanh và đẩy xanh, rồi khởi động lại vô tận làm <strong>API chết 502 khoảng 7 phút</strong>. Tư duy "chạy qua ví dụ cơ bản là xong" gây sập hệ thống thật đúng y như cách nó đánh trượt ứng viên trong vòng coding big tech: chưa kiểm các biên mà đã tuyên bố hoàn thành.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<p>Ở các hãng công nghệ lớn (như tài liệu chính thức trên trang How we hire của Google, SDE II prep của Amazon, Hiring tips của Microsoft và SWE onsite prep của Meta mô tả), vòng coding trực tiếp được chuẩn hoá để đánh giá năng lực giải quyết vấn đề cốt lõi bằng ngôn ngữ phổ thông mà bạn chọn (Python, JavaScript/TypeScript, Java, C++…). Trình soạn thảo dùng chung thường tối giản — ít hoặc không có tự động gợi ý (autocomplete) và hay không có bộ test ẩn — chính là để người phỏng vấn quan sát cách bạn tổ chức hàm phụ, tự bắt lỗi gõ nhầm và chạy tay kiểm ca biên. Ngay sau buổi gọi, người phỏng vấn nộp phiếu đánh giá có bằng chứng cụ thể: đề đã hỏi, câu hỏi làm rõ bạn nêu ra, mức gợi ý cần dùng (nếu có), lỗi bạn tự bắt được so với lỗi phải nhờ nhắc, và bạn có đạt độ phức tạp tối ưu sạch sẽ hay không. Phiếu coding đó sau đó được đọc cùng các vòng độc lập khác (system design, chuyên sâu vai trò, behavioral) trong buổi họp tổng hợp hoặc hội đồng tuyển dụng — nghĩa là tín hiệu quá trình rõ ràng ở vòng coding sẽ nâng đỡ toàn bộ hồ sơ của bạn.</p>

<div class="note-ct"><strong>Cầu nối dự án mẫu:</strong> hai bài luyện trong bài này soi thẳng vào các ràng buộc hay gặp ở hệ thống nhỏ. Ở <strong>LabFlow</strong>, chia hàng đợi hiệu chuẩn thiết bị theo đúng thứ tự cho kỹ thuật viên phản ánh bài toán xếp ca mẫu; còn trên <strong>notes.example</strong>, sổ ghi nhận token/chi phí cổng LLM kèm điều chỉnh hoàn tiền phản ánh vì sao giả định cộng dồn đơn điệu bị phá vỡ ngay khi xuất hiện hoàn trả và vì sao bạn phải đặt chốt trần chi phí rõ ràng. Tập viết hàm phụ gọn và bộ 8 khẳng định (assertion) ca biên ở đây cũng chính là kỷ luật bạn mang vào code backend hằng ngày.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Dưới đây là cách người phỏng vấn đào sâu đúng các khái niệm trong bài này qua bốn cấp độ kinh nghiệm:</p>

<ol>
<li><strong>Mức Intern / OJT — "Ở Bài 1 (chia ca LabFlow), vì sao em tìm nhị phân trên <code>[max(jobs), sum(jobs)]</code> mà không sắp xếp mảng <code>jobs</code> trước?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Vì đề yêu cầu mỗi kỹ thuật viên nhận một đoạn việc liên tiếp theo thứ tự hàng đợi — sắp xếp lại sẽ phá hỏng ràng buộc đó. Trong khi đó tính khả thi lại đơn điệu theo mức trần <code>L</code>: nếu <code>k</code> người làm kịp dưới trần <code>L</code> thì mọi trần lớn hơn <code>L</code> cũng làm kịp, nên tìm nhị phân tìm ra mức nhỏ nhất trong <code>O(n log S)</code>."</li>
  <li><em>Câu đào sâu "vì sao" tiếp theo:</em> "Nếu đặt <code>lo = 0</code> thay vì <code>max(jobs)</code>, hoặc nếu <code>k &gt; len(jobs)</code> thì chuyện gì xảy ra?" (Kiểm bạn có thật sự hiểu cận tìm kiếm và điều kiện chặn đầu không.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Theo thói quen gọi <code>sort()</code> ngay đầu hàm mà không hỏi có được đổi thứ tự đầu vào không.</li>
  </ul>
</li>
<li><strong>Mức Fresher / New Grad — "Cửa sổ trượt giải được bài đoạn ngắn nhất tổng <code>≥ target</code> khi mọi số dương. Hãy chỉ rõ vì sao nó sai trên <code>[84, -37, 32, 40, 95]</code> với <code>target = 167</code>, và sửa về <code>O(n)</code> thế nào?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Khi tổng đạt <code>214</code> và co đầu trái bỏ <code>84</code>, tổng tụt xuống <code>130 &lt; 167</code> khiến vòng co dừng trước khi kịp bỏ <code>-37</code>, nên trả sai độ dài <code>5</code> thay vì <code>3</code>. Để giải trong <code>O(n)</code>, em đổi tổng đoạn sang hiệu tổng tiền tố <code>prefix[i] − prefix[j]</code> rồi giữ các điểm đầu ứng viên <code>j</code> trong hàng đợi hai đầu đơn điệu tăng."</li>
  <li><em>Câu đào sâu "vì sao" tiếp theo:</em> "Hãy chứng minh vì sao xoá cuối deque khi <code>prefix[dq[-1]] ≥ prefix[i]</code> không bao giờ làm mất đáp án tối ưu." (Kiểm bạn có hiểu bất biến thay vì chép thuộc lòng không.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Nói "bỏ qua số âm" hoặc vá thêm vài dòng <code>if</code> chắp vá vào cửa sổ trượt mà vẫn sót các thung lũng số âm lồng nhau.</li>
  </ul>
</li>
<li><strong>Mức 1–2 năm kinh nghiệm — "Trong bản Node.js của Bài 2, vì sao em tự quản lý deque bằng <code>Int32Array</code> và con trỏ <code>head/tail</code> thay vì gọi <code>Array.shift()</code>?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Mảng JavaScript lưu liên tiếp theo chỉ số nên mỗi lần gọi <code>shift()</code> phải dịch toàn bộ phần tử phía sau tốn <code>O(n)</code>. Trong vòng lặp <code>10⁵</code> phần tử, gọi <code>shift()</code> nhiều lần biến thuật toán <code>O(n)</code> thành <code>O(n²)</code>. Tăng chỉ số nguyên <code>head</code> giữ mỗi lần rút đầu đúng <code>O(1)</code>."</li>
  <li><em>Câu đào sâu "vì sao" tiếp theo:</em> "Nếu hàm này chạy lâu dài trên dịch vụ Node.js nhận luồng hàng triệu sự kiện liên tục thì con trỏ <code>head</code> tăng mãi sẽ gây vấn đề gì?" (Dẫn sang bộ đệm vòng — ring buffer — để giữ bộ nhớ hữu hạn.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Tưởng <code>Array.shift()</code> trong JavaScript cũng <code>O(1)</code> như <code>collections.deque.popleft()</code> trong Python.</li>
  </ul>
</li>
<li><strong>Mức 3+ năm kinh nghiệm — "Giả sử sổ token LLM không còn là mảng <code>10⁵</code> phần tử trong RAM mà là luồng sự kiện phân tán qua nhiều máy chủ có hoàn tiền đến trễ. Cái gì bị vỡ và thiết kế đổi ra sao?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Một mảng tổng tiền tố trong một tiến trình không còn đủ: hoàn tiền đến trễ làm thay đổi tổng cũ, và nhiều bản sao cần phân vùng trạng thái theo người dùng/tenant kèm mốc thời gian chốt sổ (watermark) quy định độ trễ tối đa trước khi đóng khung thống kê."</li>
  <li><em>Câu đào sâu "vì sao" tiếp theo:</em> "Làm sao ngăn hoàn tiền đến trễ hoặc bão thử lại (retry storm) vô tình vượt qua trần chi phí cứng theo ngày?" (Nối thẳng sang khoá chống trùng lặp idempotency và trần chi phí hai mức như trên <code>notes.example</code>.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Cố nhét nguyên cấu trúc mảng đơn máy vào bài toán phân tán mà không nhắc thứ tự sự kiện, phân vùng hay độ trễ mạng.</li>
  </ul>
</li>
</ol>

<p>Học tiếp ngay sang <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-2-oa">Bài 2.2 (Bài kiểm tra trực tuyến — OA)</a> và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-3-cham-big-tech">Bài 2.3 (Big tech chấm vòng coding thế nào)</a>, ôn lại bất kỳ mẫu nền nào ở <a href="/courses/dsa-interview">Coding Interview Prep</a>, hoặc xem bản đồ lộ trình <a href="/roadmap/dsa">/roadmap/dsa</a>, <a href="/roadmap/leetcode">/roadmap/leetcode</a> và <a href="/roadmap/backend">/roadmap/backend</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy mô phỏng chia giờ: <code>.venv/bin/python chay/pvbt-2-1-neu-da-hoc-dsa/01-two-problem-pacing.py</code>. Sau đó thử đổi thời gian trung bình Bài 1 của chiến lược B từ <code>14.5</code> lên <code>20.0</code>, chạy lại và quan sát tỷ lệ hết giờ Bài 2 nhảy vọt ra sao.</li>
<li>Chạy cả hai bản Bài 1 (<code>.venv/bin/python chay/pvbt-2-1-neu-da-hoc-dsa/02-q1-labflow-shift.py</code> và <code>node chay/pvbt-2-1-neu-da-hoc-dsa/03-q1-labflow-shift.mjs</code>). Kiểm tra dòng <code>OK 8/8</code>, rồi tự thêm một test biên mới (ví dụ <code>minMaxShiftDuration([100, 1, 1, 1], 2) === 100</code>) và chạy lại cho xanh.</li>
<li>Chạy cả hai bản Bài 2 (<code>.venv/bin/python chay/pvbt-2-1-neu-da-hoc-dsa/04-q2-negative-window.py</code> và <code>node chay/pvbt-2-1-neu-da-hoc-dsa/05-q2-negative-window.mjs</code>). Lấy giấy chạy tay mảng <code>[84, -37, 32, 40, 95]</code> với <code>target = 167</code> qua mảng <code>prefix = [0, 84, 47, 79, 119, 214]</code> và chỉ ra đúng bước nào chỉ số <code>1</code> (prefix <code>84</code>) bị loại khỏi cuối deque khi chỉ số <code>2</code> (prefix <code>47</code>) đi vào.</li>
<li>Mở <code>/codelab</code>, chọn một bài Medium tìm nhị phân trên đáp án và một bài Medium cửa sổ trượt/deque, đặt đồng hồ đếm ngược đúng <strong>37 phút</strong> rồi giải liên tiếp hai bài trong khi nói to câu hỏi làm rõ và các ca biên.</li>
</ol>
<p><strong>Đạt khi:</strong> cả năm tệp trong <code>chay/pvbt-2-1-neu-da-hoc-dsa/</code> chạy xanh với <code>OK 8/8</code> và <code>Oracle 500/500</code>, bảng chạy tay trên giấy khớp đúng đáp án <code>3</code> cho <code>[84, -37, 32, 40, 95]</code>, và bạn ghi lại được số phút thực tế cho Bài 1 / Bài 2 của cặp luyện 37 phút trên <code>/codelab</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Compound pattern (mẫu ghép)</span><span class="v">Đề Medium/Hard ghép hai kỹ thuật nền tảng lại với nhau (như Tổng tiền tố + Monotonic Deque) thay vì khớp một khuôn đơn lẻ.</span></div>
<div class="kv"><span class="k">Precondition (điều kiện tiên quyết)</span><span class="v">Giả định toán học mà một mẫu phụ thuộc vào — như phần tử không âm cho cửa sổ trượt đoạn ngắn nhất hay tính đơn điệu cho tìm nhị phân.</span></div>
<div class="kv"><span class="k">Two-problem pacing (nhịp hai bài một vòng)</span><span class="v">Cách chia quỹ giờ (~15 phút Bài 1, ~22 phút Bài 2) trong 37 phút làm việc thật của một vòng coding 45 phút.</span></div>
<div class="kv"><span class="k">Follow-up escalation (nâng độ khó nối tiếp)</span><span class="v">Cú bẻ lái thêm ràng buộc giữa vòng ("giờ có số âm") để kiểm tra hiểu bản chất và đo trần năng lực ứng viên.</span></div>
<div class="kv"><span class="k">Monotonic deque (hàng đợi hai đầu đơn điệu)</span><span class="v">Hàng đợi giữ các chỉ số theo thứ tự giá trị tăng (hoặc giảm) dần chặt để mỗi phần tử chỉ vào/ra tối đa một lần trong O(n).</span></div>
<div class="kv"><span class="k">Differential testing (kiểm thử đối chiếu)</span><span class="v">So khớp thuật toán tối ưu với một hàm vét cạn chậm đáng tin (oracle) trên hàng trăm đầu vào ngẫu nhiên có seed để chứng minh đúng trên ca biên.</span></div>
<div class="kv"><span class="k">Process signal (tín hiệu quá trình)</span><span class="v">Bằng chứng quan sát được xuyên suốt cả buổi (làm rõ đề, phân tích đánh đổi, code sạch, tự test) thay vì chỉ đáp số cuối.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><a href="/courses/dsa-interview">Coding Interview Prep</a> đã trang bị đủ bộ mẫu cốt lõi — vòng coding big tech nâng độ khó bằng đề ngụy trang, bài ghép hai mẫu và câu hỏi nâng độ khó giữa vòng.</li>
<li>Trong vòng 45 phút có hai bài (37 phút làm việc thật), đốt 25 phút sửa mù ở Bài 1 sẽ làm chết giờ Bài 2; giữ kỷ luật nhịp ~15 phút Bài 1 + ~22 phút Bài 2 tối đa hoá tỷ lệ hoàn thành sạch.</li>
<li>Luôn kiểm tra <strong>điều kiện tiên quyết</strong> của mẫu trước khi gõ: ràng buộc liên tiếp quyết định bài chia ca LabFlow là tìm nhị phân <code>O(n log S)</code>, còn giao dịch hoàn tiền âm lập tức làm vỡ cửa sổ trượt thường.</li>
<li>Ghép <strong>Tổng tiền tố</strong> + <strong>Monotonic Deque</strong> xử lý bản nâng cấp có số âm trong <code>O(n)</code> — và trên Node.js, dùng con trỏ chỉ số tránh được bẫy <code>Array.shift()</code> ngầm làm chậm thành <code>O(n²)</code>.</li>
<li>Người chấm nhìn trọn quá trình (làm rõ đề, phân tích đánh đổi, code gọn, tự chạy tay ca biên) — đúng thứ kỷ luật kỹ thuật ngăn các sự cố production thật do bỏ kiểm tra biên.</li>
<li>Không dựa vào bộ đề rò rỉ hay công cụ AI lén; một câu đổi ràng buộc trực tiếp sẽ bóc trần việc học thuộc ngay lập tức, còn tư duy suy luận thật cộng luyện bấm giờ trên <code>/codelab</code> đứng vững trong mọi phòng phỏng vấn.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — SDE II Interview Prep</span><span class="lc-sub">Tài liệu chính thức của Amazon về cách chấm cấu trúc dữ liệu, thuật toán, tư duy giải quyết vấn đề và chất lượng code trong vòng coding.</span></span>
</a>
<a class="link-card" href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Careers — SWE Onsite Prep</span><span class="lc-sub">Trang của Meta về buổi phỏng vấn kỹ sư phần mềm, có liên kết tới tài liệu hướng dẫn đầy đủ.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How we hire</span><span class="lc-sub">Trang chính thức giải thích phỏng vấn chuẩn hoá và cách người chấm ghi nhận bằng chứng quá trình giải quyết vấn đề.</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring tips</span><span class="lc-sub">Gợi ý chính thức của Microsoft về việc hỏi làm rõ đề, nói thành tiếng quá trình suy nghĩ và kiểm ca biên trong vòng kỹ thuật.</span></span>
</a>
<a class="link-card" href="https://www.techinterviewhandbook.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Tech Interview Handbook</span><span class="lc-sub">Tài liệu tổng hợp miễn phí, rõ ràng về kỹ thuật đi vòng coding, nhận diện mẫu, chia giờ và phân tích độ phức tạp.</span></span>
</a>
<a class="link-card" href="https://support.hackerrank.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">HackerRank Support Center</span><span class="lc-sub">Trang hỗ trợ chính thức của nền tảng bài thi coding có giờ — chuẩn bị trước cho Bài 2.2 về bài kiểm tra trực tuyến (OA).</span></span>
</a>
</div>
`,
    },
    {
      title: "2.2 — Online assessments: HackerRank and CodeSignal formats, proctoring, partial credit|||2.2 — Bài kiểm tra trực tuyến: định dạng HackerRank và CodeSignal, giám sát, điểm từng phần",
      slug: "pvbt-2-2-oa",
      type: "LESSON",
      isFreePreview: true,
      description: "Cách vượt qua bài kiểm tra trực tuyến (OA) của big tech và công ty khu vực: đọc tài liệu HackerRank và CodeSignal, xử lý môi trường lạ và test ẩn, chiến lược phân bổ giờ lấy điểm từng phần, hiểu giám sát thi và phòng bẫy OA giả mạo.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.2 · Timed online assessments (OA)</span>
<h2>Passing an online assessment is about reading the platform rules, surviving hidden tests, and locking in partial credit — never about risking your career on shortcuts</h2>
<p class="lead">Before a human engineer ever meets you on a video call, big-tech and regional product companies frequently send a timed <strong>Online Assessment (OA)</strong> hosted on platforms such as <strong>HackerRank</strong> or <strong>CodeSignal</strong>. Good programmers fail OAs every week not because they lack algorithms, but because they get blindsided by an unfamiliar browser IDE, celebrate passing three tiny sample tests while failing seven hidden edge cases, burn the entire clock polishing one hard task, or misunderstand proctoring rules. This lesson gives you a concrete, honest playbook for the OA stage.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<h3>1. Read the official support pages first: how HackerRank and CodeSignal formats actually work</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-4-online">Coding Interview Prep 10.4 — Online assessments (OA)</a> and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-3-test">10.3 — Self-testing your code before saying "done"</a>: fast token-based <code>stdin</code> reading and buffered <code>stdout</code> templates in Node.js and Java, plus manual boundary checks. We do not repeat those I/O templates here; instead we go deeper into what changes specifically for big-tech and regional OAs: official platform documentation, unfamiliar editors and hidden test harnesses, progressive multi-level tasks, partial-credit time math, proctoring signals, and security against fake OA scams.</p></div>

<p><strong>Everyday analogy:</strong> an OA is like <strong>the computer-graded written test at a driving exam center</strong>. You are sitting at a strange workstation with a strict countdown timer, nobody sits beside you to clarify an ambiguous wording, and the machine grades only what you actually submit before zero. If you walk in without reading the testing center's rules first, you lose points on mechanics before your real skill even gets measured.</p>

<p>Every hiring company configures its own OA — duration, allowed languages, number of tasks, whether external documentation is permitted, and whether webcam/screen proctoring is enabled are all decided by the employer, not fixed globally. That is why your very first action upon receiving an OA invite is to read <strong>two official sources</strong>: (1) the invitation email and test-landing instructions from the employer (for example, <a href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">Amazon's Interviewing at Amazon</a>, <a href="https://careers.shopee.sg/" target="_blank" rel="noopener">Shopee Careers</a>, or <a href="https://www.grab.careers/" target="_blank" rel="noopener">Grab Careers</a>), and (2) the platform's own candidate help docs at <a href="https://support.hackerrank.com/" target="_blank" rel="noopener">HackerRank Support</a> or <a href="https://codesignal.com/" target="_blank" rel="noopener">CodeSignal</a>. Both platforms also let you run a short practice or sample environment check before starting the real timer — always take it so you see the exact compiler version, editor shortcuts, and button layout in advance.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Algorithmic function</span><span class="lz-v">You implement a single function signature (e.g., <code>solve(bookings)</code>) and the judge feeds inputs directly — common across both HackerRank and CodeSignal.</span></div>
<div class="lz-layer"><span class="lz-k">Full stdin/stdout</span><span class="lz-v">You parse raw text input and print exact formatted output (templates already covered in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-4-online">DSA 10.4</a>); stray debug prints cause Wrong Answer (WA).</span></div>
<div class="lz-layer"><span class="lz-k">Progressive multi-level</span><span class="lz-v">One evolving engineering problem split into 3–4 sequential levels (for example, an in-memory store or scheduler). Each level unlocks more tests and builds on your previous code — widely associated with modern project-style assessments on platforms like CodeSignal.</span></div>
<div class="lz-layer"><span class="lz-k">Role-specific tasks</span><span class="lz-v">SQL queries, bug-fixing an existing multi-file repository, calling a mock REST API, or short work-style / debugging multiple-choice sections depending on the company and role.</span></div>
</div>

<table>
<thead>
<tr><th>Aspect</th><th>HackerRank (typical candidate experience)</th><th>CodeSignal (typical candidate experience)</th><th>What you must verify in your own invite</th></tr>
</thead>
<tbody>
<tr><td><strong>Question styles</strong></td><td>Algorithmic coding, SQL, debugging, REST/frontend tasks, or work-simulation blocks configured by the employer.</td><td>Multi-task timed coding evaluations and progressive 4-level implementation assessments in a browser IDE.</td><td>Exact section list, task count, and whether you can switch freely between questions.</td></tr>
<tr><td><strong>Test visibility</strong></td><td>A few visible sample tests when you click Run; a larger hidden suite executes on Submit (or shows pass/fail counts without revealing hidden input).</td><td>Visible sample tests plus hidden correctness and performance tests; progressive tasks unlock the next level's tests once you move forward.</td><td>Whether hidden test pass counts are visible during the exam and whether partial credit is granted per test case.</td></tr>
<tr><td><strong>Browser IDE</strong></td><td>Web editor with language selector, custom input box, and optional Vim/Emacs keybindings; limited refactor tools compared to VS Code.</td><td>Browser-based IDE supporting multi-file navigation on project tasks, built-in terminal/test runner on certain assessments, and language runtime selector.</td><td>Exact Python / Node.js / Java runtime version and which standard libraries are installed.</td></tr>
<tr><td><strong>Proctoring &amp; rules</strong></td><td>Employer-configurable: tab-switch tracking, copy-paste detection, plagiarism/AI analysis, and optional webcam/screen capture.</td><td>Employer-configurable: ID verification, webcam/audio/screen recording on proctored assessments, plus activity logging.</td><td>Whether external docs or scratch paper are allowed — never assume; read the pre-test checklist word for word.</td></tr>
</tbody>
</table>

<h3>2. Unfamiliar browser editors and hidden tests: why "3/3 samples passed" still fails</h3>
<p>In local development, VS Code warns you about typos, autocompletes method names, lets you inspect variables with a debugger, and shows you every failing test payload. In an OA browser IDE, autocomplete may be minimal or off, and when a hidden test fails you only see a verdict label: <strong>WA</strong> (Wrong Answer), <strong>TLE</strong> (Time Limit Exceeded), <strong>MLE</strong> (Memory Limit Exceeded), or <strong>RE</strong> (Runtime Error) — without seeing the hidden input that broke your code.</p>

<p><strong>See it with your own eyes on a real LabFlow-style OA problem:</strong> suppose a LabFlow booking service receives half-open equipment reservation intervals <code>[start, end)</code> in seconds (up to <code>10⁹</code>, and up to <code>n = 50,000</code> bookings). You must return two numbers: (1) the minimum number of lab rooms needed simultaneously (<code>peak</code>), and (2) the total seconds during which at least one room is occupied (<code>busy_time</code>).</p>

<p>Watch what happens in <code>chay/pvbt-2-2-oa/02-hidden-tests-labflow.py</code> when we run a simulated OA judge with 3 visible sample tests and 7 hidden tests against two solutions: a quick naive solution that passes <strong>100% of visible samples</strong> (<code>3/3</code>) yet has two classic hidden-test bugs (treating <code>[start, end)</code> as closed so touching bookings <code>[0, 10)</code> and <code>[10, 20)</code> collide, and allocating a per-second array that explodes at coordinate <code>10⁹</code>), versus a clean <code>O(n log n)</code> sweep-line solution that sorts end events <code>(t, -1)</code> strictly before start events <code>(t, +1)</code>:</p>

<pre><code class="language-python"><span class="tok-comment"># 02-hidden-tests-labflow.py (runnable demo)</span>
<span class="tok-comment"># Simulates an OA judge with 3 visible sample tests + 7 hidden tests on a LabFlow room-booking task.</span>
<span class="tok-comment"># Given half-open intervals [start, end), compute (minimum simultaneous rooms, total busy seconds).</span>

import random
import time


def solve_naive_buggy(bookings):
    """Passes 3/3 visible samples, fails hidden tests on touching boundaries and 10^9 coordinates."""
    if not bookings:
        return (0, 0)
    max_t = max(e for _, e in bookings)
    if max_t &gt; 200_000:
        raise TimeoutError("TLE/MLE: mang tung giay vuot gioi han khi toa do lon")
    busy_arr = [0] * (max_t + 2)
    overlap = [0] * (max_t + 2)
    for s, e in bookings:
        for t in range(s, e):
            busy_arr[t] = 1
        <span class="tok-comment"># Classic bug: counts endpoint e as still occupied (closed [s, e] instead of half-open [s, e))</span>
        for t in range(s, e + 1):
            overlap[t] += 1
    peak = max(overlap)
    busy = sum(busy_arr)
    return (peak, busy)


def solve_sweep_line(bookings):
    """OA-ready O(n log n) time, O(n) space sweep line: coordinate-independent, exact tie-break (-1 before +1)."""
    if not bookings:
        return (0, 0)

    events = []
    for s, e in bookings:
        if s &lt; e:
            events.append((s, 1))
            events.append((e, -1))
    if not events:
        return (0, 0)

    <span class="tok-comment"># Sort by (timestamp, delta): -1 (room freed) runs BEFORE +1 (room booked) at the same second</span>
    events.sort(key=lambda item: (item[0], item[1]))

    active = 0
    peak = 0
    busy_time = 0
    prev_t = events[0][0]

    for t, delta in events:
        if active &gt; 0 and t &gt; prev_t:
            busy_time += t - prev_t
        active += delta
        if active &gt; peak:
            peak = active
        prev_t = t

    return (peak, busy_time)</code></pre>

<div class="out">=== BO CHAM MO PHONG OA: Ban loi (chi qua sample) ===
  [SAMPLE] Sample 1: hai ca chong nhau        -&gt; PASS (0.02 ms)
  [SAMPLE] Sample 2: hai ca tach roi          -&gt; PASS (0.01 ms)
  [SAMPLE] Sample 3: ba ca long nhau          -&gt; PASS (0.01 ms)
  [HIDDEN] Hidden 1: danh sach rong           -&gt; PASS (0.00 ms)
  [HIDDEN] Hidden 2: cham bien end == start   -&gt; WA (got=(2, 30), want=(1, 30)) (0.00 ms)
  [HIDDEN] Hidden 3: ca 0 giay [5, 5)         -&gt; WA (got=(2, 10), want=(1, 10)) (0.00 ms)
  [HIDDEN] Hidden 4: trung lap hoan toan      -&gt; PASS (0.02 ms)
  [HIDDEN] Hidden 5: thu tu dau vao nguoc     -&gt; PASS (0.01 ms)
  [HIDDEN] Hidden 6: toa do lon 10^9          -&gt; TLE/MLE (TLE/MLE: mang tung giay vuot gioi han khi toa do lon) (0.02 ms)
  [HIDDEN] Hidden 7: n=50.000 (hieu nang)     -&gt; TLE/MLE (TLE/MLE: mang tung giay vuot gioi han khi toa do lon) (1.60 ms)
  -&gt; Ket qua: Sample 3/3 | Hidden 3/7 | Tong 6/10 (tong thoi gian 0.06 ms)

=== BO CHAM MO PHONG OA: Ban chuan (Sweep Line O(n log n)) ===
  [SAMPLE] Sample 1: hai ca chong nhau        -&gt; PASS (0.01 ms)
  [SAMPLE] Sample 2: hai ca tach roi          -&gt; PASS (0.00 ms)
  [SAMPLE] Sample 3: ba ca long nhau          -&gt; PASS (0.00 ms)
  [HIDDEN] Hidden 1: danh sach rong           -&gt; PASS (0.00 ms)
  [HIDDEN] Hidden 2: cham bien end == start   -&gt; PASS (0.00 ms)
  [HIDDEN] Hidden 3: ca 0 giay [5, 5)         -&gt; PASS (0.00 ms)
  [HIDDEN] Hidden 4: trung lap hoan toan      -&gt; PASS (0.00 ms)
  [HIDDEN] Hidden 5: thu tu dau vao nguoc     -&gt; PASS (0.00 ms)
  [HIDDEN] Hidden 6: toa do lon 10^9          -&gt; PASS (0.00 ms)
  [HIDDEN] Hidden 7: n=50.000 (hieu nang)     -&gt; PASS (58.22 ms)
  -&gt; Ket qua: Sample 3/3 | Hidden 7/7 | Tong 10/10 (tong thoi gian 58.24 ms)</div>

<p><em>Measurement note:</em> single run on the authoring machine (macOS arm64, Python 3.14.6) — timings on your machine or on HackerRank/CodeSignal servers will differ.</p>

<p>If you code in <strong>JavaScript / Node.js</strong> during an OA, two language-specific hidden-test traps bite candidates constantly: (1) calling <code>.sort()</code> without a numeric comparator sorts numbers <em>alphabetically</em> (putting <code>100</code> before <code>2</code>), and (2) summing large timestamps or counts above <code>Number.MAX_SAFE_INTEGER</code> (<code>2⁵³ − 1</code>) silently loses precision unless you use <code>BigInt</code>. Verify both in <code>chay/pvbt-2-2-oa/03-hidden-tests-labflow.mjs</code> (measured on macOS arm64, Node.js v26.8.1, single run):</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-hidden-tests-labflow.mjs</span>
<span class="tok-comment">// Node.js OA version of LabFlow sweep line + JS .sort() trap &amp; BigInt safety.</span>

import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

<span class="tok-comment">// Trap 1: default JS .sort() compares strings lexicographically</span>
const jsSortTrap = [10, 2, 100, 30];
const wrongLex = [...jsSortTrap].sort();
const rightNum = [...jsSortTrap].sort((a, b) =&gt; a - b);
console.log(&#96;Bay JS sort(): mac dinh = [&#36;{wrongLex.join(', ')}] (SAI) | dung = [&#36;{rightNum.join(', ')}]&#96;);

function solveSweepLineJS(bookings) {
  if (!bookings || bookings.length === 0) return [0, 0n];

  const events = [];
  for (const [s, e] of bookings) {
    const start = BigInt(s);
    const end = BigInt(e);
    if (start &lt; end) {
      events.push([start, 1]);
      events.push([end, -1]);
    }
  }
  if (events.length === 0) return [0, 0n];

  <span class="tok-comment">// Mandatory tie-break: ascending timestamp, then -1 (end) before +1 (start)</span>
  events.sort((a, b) =&gt; {
    if (a[0] &lt; b[0]) return -1;
    if (a[0] &gt; b[0]) return 1;
    return a[1] - b[1];
  });

  let active = 0;
  let peak = 0;
  let busy = 0n;
  let prevT = events[0][0];

  for (const [t, delta] of events) {
    if (active &gt; 0 &amp;&amp; t &gt; prevT) busy += t - prevT;
    active += delta;
    if (active &gt; peak) peak = active;
    prevT = t;
  }
  return [peak, busy];
}</code></pre>

<div class="out">Bay JS sort(): mac dinh = [10, 100, 2, 30] (SAI) | dung = [2, 10, 30, 100]
OK 10/10 (Node.js Sweep Line - qua het test bien va BigInt)
Benchmark Node.js: n=50000 dat phong -&gt; peak=5, busy=165810890s trong 53.90 ms</div>

<h4>How to debug a failing hidden test when you cannot see its input</h4>
<p>When Submit comes back with <code>7/10 passed</code> and <code>3 hidden tests failed</code>, panicking and tweaking random lines wastes ten precious minutes. Run this 4-step triage flow instead (extending the systematic debugging loop from <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-1-quy-trinh">Debugging Methodically 1.1</a>):</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read the verdict type</span><span class="lz-d"><strong>WA</strong> = wrong logic/edge case/overflow; <strong>TLE</strong> = wrong Big-O or hidden <code>O(n²)</code> inside a loop (like JS <code>Array.shift()</code>); <strong>RE</strong> = empty input, index out of bounds, recursion depth limit, or division by zero; <strong>MLE</strong> = array sized by value (<code>10⁹</code>) instead of count <code>n</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Attack the 6 hidden-case archetypes</span><span class="lz-d">Run Custom Input with: (1) empty / 1-element input, (2) all equal values, (3) touching boundaries (<code>end == start</code>, zero-length <code>[5, 5)</code>), (4) reverse/unsorted input, (5) negative or maximum-constraint values (<code>10⁹</code>, <code>10¹⁸</code>), (6) duplicates.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Re-read constraints &amp; output format</span><span class="lz-d">Check inclusive vs exclusive wording, tie-breaking rules ("return lexicographically smallest"), modulo (<code>10⁹ + 7</code>), and remove any leftover <code>console.log</code>/<code>print</code> debug lines.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Diff against a 5-line brute force</span><span class="lz-d">When stuck on WA, write a tiny brute-force checker in Custom Input on 10 small tricky arrays to catch the exact counterexample your eyes missed.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — treating "All sample tests passed" as proof of correctness.</strong> Sample tests exist mainly to clarify the input/output format, not to validate your algorithm. They rarely test empty arrays, <code>end == start</code> collisions, <code>0</code>-duration intervals, integer overflow, or <code>n = 10⁵</code> performance. Always spend 2 minutes feeding at least 4–5 nasty cases into the platform's Custom Input box before moving on.</p></div>

<h4>The progressive multi-level OA format (4 levels building on one codebase)</h4>
<p>Alongside classic algorithm questions, many regional and big-tech assessments (notably project-style formats on CodeSignal) present <strong>one stateful mini-system split into 4 progressive levels</strong>. You do not need exotic algorithms here — you need clean state design, careful reading of invariants, and <strong>zero regressions</strong> when adding Level 3 or Level 4 on top of Level 1 and Level 2.</p>

<p>Let us practice on a sample scenario from <strong>TaskHub</strong> (the task-management app inside <code>notes.example</code> where AI agents claim tasks via time-limited <code>lease</code> records, renew them with <code>heartbeat</code>, and a 60-second sweeper flags expired leases as <code>BLOCKED</code>). Run <code>chay/pvbt-2-2-oa/04-progressive-oa-taskhub.py</code> to see how a clean 4-level implementation keeps every earlier level green while unlocking higher-level partial credit:</p>

<pre><code class="language-python"><span class="tok-comment"># 04-progressive-oa-taskhub.py</span>
<span class="tok-comment"># Progressive 4-level OA pattern (TaskHub In-Memory Lease Store).</span>
<span class="tok-comment"># Level 1: acquire + status | Level 2: heartbeat | Level 3: sweep_expired -&gt; BLOCKED | Level 4: reclaim + worker_load.</span>


class LeaseStore:
    def __init__(self):
        <span class="tok-comment"># task_id -&gt; {"worker": str, "expires_at": int, "state": "ACTIVE"|"BLOCKED"}</span>
        self._tasks = {}

    <span class="tok-comment"># --- LEVEL 1: Grant a lease and inspect status ---</span>
    def acquire(self, task_id, worker_id, now, ttl):
        if ttl &lt;= 0:
            return False
        rec = self._tasks.get(task_id)
        if rec is not None:
            if rec["state"] == "BLOCKED":
                return False
            if rec["state"] == "ACTIVE" and now &lt; rec["expires_at"]:
                return False
        self._tasks[task_id] = {"worker": worker_id, "expires_at": now + ttl, "state": "ACTIVE"}
        return True

    def status(self, task_id, now):
        rec = self._tasks.get(task_id)
        if rec is None:
            return "NONE"
        if rec["state"] == "BLOCKED":
            return "BLOCKED"
        if now &gt;= rec["expires_at"]:
            return "EXPIRED"
        return f"ACTIVE:{rec['worker']}"

    <span class="tok-comment"># --- LEVEL 2: Extend lease only for current active owner before expiry ---</span>
    def heartbeat(self, task_id, worker_id, now, ttl):
        if ttl &lt;= 0:
            return False
        rec = self._tasks.get(task_id)
        if rec is None or rec["state"] != "ACTIVE":
            return False
        if rec["worker"] != worker_id or now &gt;= rec["expires_at"]:
            return False
        rec["expires_at"] = now + ttl
        return True

    <span class="tok-comment"># --- LEVEL 3: Periodic sweeper flags expired active leases as BLOCKED ---</span>
    def sweep_expired(self, now):
        newly_blocked = []
        for task_id, rec in self._tasks.items():
            if rec["state"] == "ACTIVE" and now &gt;= rec["expires_at"]:
                rec["state"] = "BLOCKED"
                newly_blocked.append(task_id)
        newly_blocked.sort()
        return newly_blocked

    <span class="tok-comment"># --- LEVEL 4: Reclaim a BLOCKED task and compute live worker load ---</span>
    def reclaim(self, task_id, new_worker_id, now, ttl):
        if ttl &lt;= 0:
            return False
        rec = self._tasks.get(task_id)
        if rec is None or rec["state"] != "BLOCKED":
            return False
        rec["worker"] = new_worker_id
        rec["expires_at"] = now + ttl
        rec["state"] = "ACTIVE"
        return True

    def worker_load(self, worker_id, now):
        return sum(
            1
            for rec in self._tasks.values()
            if rec["state"] == "ACTIVE" and rec["worker"] == worker_id and now &lt; rec["expires_at"]
        )</code></pre>

<div class="out">=== BANG CHAM OA NHIEU CAP (TASKHUB LEASE STORE) ===
  Level 1 (acquire + status)   : PASS 3/3 -&gt; +250 diem
  Level 2 (heartbeat)          : PASS 3/3 -&gt; +250 diem
  Level 3 (sweep_expired)      : PASS 3/3 -&gt; +250 diem
  Level 4 (reclaim + load)     : PASS 3/3 -&gt; +250 diem
OK 12/12 | Tong diem: 1000/1000</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — breaking Level 1 while rushing Level 4 in the final 3 minutes.</strong> In progressive multi-level OAs, earlier-level tests continue running on every submission. If you have Level 1 + 2 + 3 completely green (750/1000) and start refactoring your core dictionary layout for Level 4 with 4 minutes left, a syntax error or broken <code>acquire()</code> rule can drop you from 750 straight to 0. Keep clean modular methods, re-run ALL earlier tests after every edit, and freeze risky refactors in the last 3 minutes.</p></div>

<h3>3. Time allocation math and partial-credit strategy</h3>
<p>Many OAs award <strong>partial credit</strong> (proportional points for every hidden test case your submission passes, or points for each completed level in a progressive task). Even when a company sets a high overall cutoff, understanding the arithmetic of partial credit changes how you spend every minute.</p>

<h4>Intuition, hand calculation, and numpy simulation</h4>
<ul>
<li><strong>Plain-language intuition:</strong> an OA is not a single-question perfection contest — it is harvesting apples from four trees before sunset. Low branches on Tree 1, Tree 2, and Tree 4 are easy to grab; climbing twenty extra minutes for one stubborn apple at the top of Tree 3 leaves Tree 4 completely untouched.</li>
<li><strong>Formula:</strong> for an OA with <code>N</code> problems where problem <code>i</code> carries weight <code>W<sub>i</sub></code> and has <code>m<sub>i</sub></code> hidden tests, passing <code>k<sub>i</sub></code> tests yields total score <code>S = Σ W<sub>i</sub> × (k<sub>i</sub> / m<sub>i</sub>)</code>.</li>
<li><strong>Small hand calculation:</strong> take a hypothetical 4-problem, 1,000-point OA with weights <code>W = [200, 250, 250, 300]</code> and <code>m<sub>i</sub> = 10</code> tests per problem:
  <ul>
  <li><strong>Candidate A</strong> finishes Q1 (<code>10/10</code>) and Q2 (<code>10/10</code>), then gets stuck hunting an optimal DP for Q3 (submits buggy partial code passing <code>2/10</code>) and never opens Q4 (<code>0/10</code>): <code>S<sub>A</sub> = 200×1 + 250×1 + 250×0.2 + 300×0 = 500</code> points.</li>
  <li><strong>Candidate B</strong> finishes Q1 (<code>10/10</code>) and Q2 (<code>10/10</code>), hits a wall on Q3 at the time checkpoint, <strong>locks in a clean brute-force solution</strong> passing the 4 small tests (<code>4/10 = +100</code> points), then moves to Q4 and passes <code>8/10</code> tests (<code>+240</code> points): <code>S<sub>B</sub> = 200 + 250 + 100 + 240 = 790</code> points — a <strong>+290-point swing</strong> with the exact same algorithm skill!</li>
  </ul>
</li>
<li><strong>Verify across 1,000 synthetic OA sessions with <code>numpy</code></strong> (<code>.venv/bin/python chay/pvbt-2-2-oa/01-oa-score-simulator.py</code>). Note: this is a <em>hypothetical teaching simulation</em> (<code>seed=42</code>, illustrative cutoff <code>700/1000</code>) — not real scoring data from HackerRank, CodeSignal, or any employer.</li>
</ul>

<pre><code class="language-python"><span class="tok-comment"># 01-oa-score-simulator.py</span>
<span class="tok-comment"># Hypothetical 4-problem, 1,000-point OA model (synthetic data, seed=42) comparing 3 time-allocation strategies.</span>

import numpy as np

np.set_printoptions(precision=2, suppress=True)

weights = np.array([200, 250, 250, 300], dtype=float)
tests_total = np.array([10, 10, 10, 10], dtype=float)

passed_a = np.array([10, 10, 2, 0], dtype=float)
passed_b = np.array([10, 10, 4, 8], dtype=float)

score_a = float(np.sum(weights * (passed_a / tests_total)))
score_b = float(np.sum(weights * (passed_b / tests_total)))

print("=== PHAN A: TINH TAY DIEM TUNG PHAN (Tong 1.000 diem: 200 + 250 + 250 + 300) ===")
print(f"  Ung vien A (sa lay Q3, bo Q4)        : 200*(10/10) + 250*(10/10) + 250*(2/10) + 300*(0/10) = {score_a:.0f} diem")
print(f"  Ung vien B (chot vet can Q3 + an Q4) : 200*(10/10) + 250*(10/10) + 250*(4/10) + 300*(8/10) = {score_b:.0f} diem")
print(f"  Chenh lech nho biet cat lo dung luc  : +{score_b - score_a:.0f} diem")</code></pre>

<div class="out">=== PHAN A: TINH TAY DIEM TUNG PHAN (Tong 1.000 diem: 200 + 250 + 250 + 300) ===
  Ung vien A (sa lay Q3, bo Q4)        : 200*(10/10) + 250*(10/10) + 250*(2/10) + 300*(0/10) = 500 diem
  Ung vien B (chot vet can Q3 + an Q4) : 200*(10/10) + 250*(10/10) + 250*(4/10) + 300*(8/10) = 790 diem
  Chenh lech nho biet cat lo dung luc  : +290 diem

=== PHAN B: MO PHONG 1.000 PHIEN OA GIA DINH (seed=42, nguong gia dinh &gt;= 700/1000) ===
1. Tat tay tuan tu (sa lay Q3)       | TB: 532.0 | P25-P75:   450-  590 | &gt;=700:  11.3% | #####
2. Nhay coc lung tung (sot bien)     | TB: 527.2 | P25-P75:   470-  580 | &gt;=700:   1.9% | #
3. Chot chac + khoa partial credit   | TB: 800.8 | P25-P75:   730-  850 | &gt;=700:  88.7% | ###################################</div>

<h4>Locking in a brute force first, then upgrading to <code>O(n log n)</code></h4>
<p>Watch how the "lock brute force first → upgrade" move works in real Node.js code (<code>chay/pvbt-2-2-oa/05-partial-credit-bruteforce-vs-opt.mjs</code>). Suppose a LabFlow sensor OA asks: given an array of sensor timestamps <code>values</code> and a tolerance <code>maxDiff</code>, count how many index pairs <code>(i, j)</code> with <code>i &lt; j</code> satisfy <code>|values[i] − values[j]| ≤ maxDiff</code>. Writing the <code>O(n²)</code> double loop takes 2 minutes and guarantees 100% accuracy on small hidden tests (<code>n ≤ 2,000</code>), locking in partial credit immediately. Then, with the brute force serving as your local oracle on small random inputs, you upgrade to <strong>Sort + Two Pointers</strong> in <code>O(n log n)</code> to sweep the <code>n = 50,000</code> hidden tests cleanly:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 05-partial-credit-bruteforce-vs-opt.mjs</span>
<span class="tok-comment">// Strategy: lock a clean O(n^2) brute force for partial credit, then upgrade to O(n log n) Sort + Two Pointers.</span>

import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

<span class="tok-comment">// Version 1: O(n^2) brute force — 2 minutes to write, passes small hidden tests cleanly</span>
function countPairsBrute(values, maxDiff) {
  let count = 0n;
  for (let i = 0; i &lt; values.length; i++) {
    for (let j = i + 1; j &lt; values.length; j++) {
      if (Math.abs(values[i] - values[j]) &lt;= maxDiff) count += 1n;
    }
  }
  return count;
}

<span class="tok-comment">// Version 2: O(n log n) Sort + Two Pointers — passes n = 50,000 hidden performance tests</span>
function countPairsOptimized(values, maxDiff) {
  if (values.length &lt; 2 || maxDiff &lt; 0) return 0n;
  const arr = [...values].sort((a, b) =&gt; a - b);
  let count = 0n;
  let right = 0;
  for (let left = 0; left &lt; arr.length; left++) {
    while (right &lt; arr.length &amp;&amp; arr[right] - arr[left] &lt;= maxDiff) right++;
    count += BigInt(right - left - 1);
  }
  return count;
}</code></pre>

<div class="out">OK 6/6 (ca hai ban khop nhau tren test bien)
Oracle 200/200 (ban O(n log n) khop 100% voi vet can O(n^2))
n=2.000  | Vet can O(n^2): 5.03 ms | Toi uu O(n log n): 0.36 ms | cap=98702
n=50.000 | Vet can O(n^2): ~1,25 ty phep so sanh (nguy co TLE) | Toi uu O(n log n): 12.63 ms | cap=12470117</div>

<p><em>Measurement note:</em> single run on the authoring machine (macOS arm64, Node.js v26.8.1). Notice also the integer-type habit: at <code>n = 50,000</code>, the maximum pair count is <code>n(n − 1)/2 ≈ 1.25 × 10⁹</code>, which still fits inside a signed 32-bit <code>int</code> (limit <code>2³¹ − 1 ≈ 2.15 × 10⁹</code>), yet as soon as <code>n</code> grows to <code>10⁵</code> (<code>≈ 5 × 10⁹</code>) or <code>10⁶</code> (<code>≈ 5 × 10¹¹</code>) it overflows 32-bit <code>int</code> immediately (overflow begins at <code>n = 65,537</code>) — so use 64-bit <code>long</code> (Java) / <code>long long</code> (C++), and use <code>BigInt</code> in JS whenever totals risk exceeding <code>2⁵³ − 1</code>.</p>

<p>Put this together into a calm 4-phase OA clock (example scaled to a 70–90 minute multi-question assessment; adjust proportionally to your invite's exact time):</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Phase 1 (5%)</span><span class="lz-t">Scan all tasks first</span><span class="lz-d">Spend 3–4 minutes reading every prompt's statement, constraints, and point weights. Note which task is your quickest full-score win.</span></div>
<div class="lz-step"><span class="lz-k">Phase 2 (35%)</span><span class="lz-t">Bank full scores on easy/medium</span><span class="lz-d">Solve the easiest tasks completely, test 4–5 edge cases in Custom Input, and submit cleanly — do not leave trivial points behind.</span></div>
<div class="lz-step"><span class="lz-k">Phase 3 (45%)</span><span class="lz-t">Lock partial credit, then optimize</span><span class="lz-d">On tougher tasks, set a strict checkpoint: if optimal logic is not clear in 10 minutes, submit a clean brute force (or finish Level 1–2) first, then optimize or pivot to the next high-weight task.</span></div>
<div class="lz-step"><span class="lz-k">Phase 4 (15%)</span><span class="lz-t">Verify, clean, and freeze</span><span class="lz-d">Check every task has your <em>best passing</em> version submitted, strip stray debug logs, and never break a passing solution in the final 3 minutes.</span></div>
</div>

<h4>What if…? Three real OA emergencies and exact responses</h4>
<ul>
<li><strong>What if your internet drops or the browser freezes mid-OA?</strong> Do not panic and do not close the tab prematurely. Both HackerRank and CodeSignal autosave code periodically on the server; reconnect as quickly as possible (keep a mobile 4G/5G hotspot ready before you click Start) and immediately screenshot any platform outage banner so you can email the recruiter/support with a timestamped ticket if the platform itself crashed.</li>
<li><strong>What if you realize you have 8 minutes left and your optimal code for Q4 has an elusive bug?</strong> Stop chasing the optimal rewrite if you already have a working brute-force version (or can write one in 3 minutes) that passes the small hidden tests. Submitting a clean <code>4/10</code> beats submitting a non-compiling <code>0/10</code> every time.</li>
<li><strong>What if the prompt wording feels genuinely ambiguous?</strong> Unlike a live interview, nobody can answer clarifying questions during an OA. Re-read the constraints table and all sample inputs/outputs carefully — edge-case definitions (like 0-based vs 1-based indices or half-open intervals) are almost always implied by the examples. Pick the most standard interpretation, test it against every sample, and move forward without ruminating.</li>
</ul>

<h3>4. Proctoring, zero cheating — and the adversary angle (fake OA malware traps)</h3>
<p>Modern OA platforms invest heavily in <strong>integrity monitoring (proctoring)</strong>, and major employers enforce strict academic/assessment honesty policies (stated explicitly on candidate guidelines at <a href="https://support.hackerrank.com/" target="_blank" rel="noopener">HackerRank Support</a>, <a href="https://codesignal.com/" target="_blank" rel="noopener">CodeSignal</a>, and <a href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">Amazon Jobs</a>). Even without knowing every proprietary detection weight, candidates should understand both why cheating backfires permanently and how attackers exploit job-seeking students with <em>fake</em> OAs:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Proctoring &amp; environment telemetry</div><div class="lz-nsub">Depending on employer settings: webcam snapshots/video, audio, full-screen or screen-share monitoring, browser tab-focus switches, and copy-paste event logs. Close chat apps, notifications, and second monitors before starting so you never trigger false flags accidentally.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Code playback &amp; similarity analysis</div><div class="lz-nsub">Platforms record coding timelines (keystroke cadence, sudden large pastes of fully formed solutions) and compare submissions against known templates, other candidates, and AI-generated patterns.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Real consequences of cheating</div><div class="lz-nsub">Possible rejection, an invalidated score, and a re-application ban, depending on each company's and platform's policy, plus instant exposure in the very next live human interview when you cannot explain or extend your own OA solution.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Adversary angle: fake OA repos carrying malware</div><div class="lz-nsub">Threat actors pose as recruiters on LinkedIn/Telegram and send a "coding assessment" GitHub repo or zip file asking you to run <code>npm install</code> / <code>python setup.py</code> locally. Malicious lifecycle scripts steal browser cookies, SSH keys, crypto wallets, and <code>.env</code> secrets in seconds.</div></div></div>
</div>

<h4>Why fake OA repos and untrusted packages are a real danger for developers</h4>
<ul>
<li><strong>Real supply-chain precedent (Ultralytics PyPI incident, December 2024):</strong> as documented in the official <a href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">PyPI Security Blog analysis (11/12/2024)</a>, attackers compromised a GitHub Actions workflow and PyPI token to publish trojanized versions (<code>8.3.41</code>, <code>8.3.42</code>, <code>8.3.45</code>, <code>8.3.46</code>) of a popular Python package that executed payloads during installation. A fake "OA starter repo" works on the exact same principle: the moment you run <code>npm install</code> or open an untrusted workspace with auto-run tasks, attacker code executes with your full user privileges.</li>
<li><strong>How to verify a real OA and stay safe:</strong>
  <ul>
  <li>Legitimate big-tech and regional OAs arrive from verified corporate email domains (matching the company's official careers site) and launch inside the official browser domain of the assessment provider (such as <code>hackerrank.com</code> or <code>codesignal.com</code>) — they do <strong>not</strong> ask you to download an unknown executable or run obfuscated <code>npm install</code> scripts from a random newly created GitHub account.</li>
  <li>If a smaller company legitimately sends a take-home repository (covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-7-4-take-home">IT Interview Prep 7.4 — Take-home projects</a>), inspect <code>package.json</code> (especially <code>preinstall</code> / <code>postinstall</code> scripts) and <code>.vscode/tasks.json</code> <em>before</em> opening it, and run it only inside an isolated Docker container or VM that has <strong>zero</strong> access to your real SSH keys, browser profiles, or production <code>.env</code> secrets.</li>
  </ul>
</li>
<li><strong>Using AI honestly during preparation (never during the exam):</strong> while practicing at home, AI is an outstanding <em>coach</em> — ask it to generate nasty hidden edge cases for your already-written code, review time/space complexity, or critique your refactoring on progressive 4-level drills. During any real OA or interview, turn off every AI extension, browser sidebar, and autocomplete plugin completely.</li>
</ul>

<div class="note-ct"><strong>Sample lesson from <code>notes.example</code> (02/05/2026):</strong> when running local dev/test code on a personal laptop that still held live Cloudflare R2 credentials and real email config, test runs accidentally wrote <strong>64 junk files onto the production R2 bucket</strong> and sent real automated report emails to fake test addresses (triggering dozens of bounces). Fixing it required strict dev/test sandboxing for storage and email. That exact real-world habit protects you during job hunting too: <strong>never</strong> run an unknown "recruiter assessment" repo on the same machine environment that holds your live R2 keys, VPS SSH keys, or production <code>.env</code> files.</div>

<h3>How companies actually run this</h3>
<p>Companies use OAs primarily as a standardized, scalable early filter when thousands of students and engineers apply for limited interview slots. On official hiring pages (such as Amazon's Interviewing at Amazon, Shopee Careers, and Grab Careers), the OA typically sits between resume screening and the live technical phone/onsite loop. Importantly, passing an OA does <strong>not</strong> end the evaluation of that code: in many processes, a recruiter or hiring engineer reviews not only your numeric score and hidden-test pass rate, but also your code readability and integrity report before advancing you — and some live interviewers even pull up your OA submission or a related problem to verify that you genuinely own the engineering thinking behind it.</p>

<h3>What interviewers will ask</h3>
<p>Although the OA itself is automated, recruiters and live interviewers frequently follow up on OA performance and defensive coding habits across career levels:</p>

<ol>
<li><strong>Intern / OJT level — "Your solution passed all 3 visible sample tests on the OA, why did it fail 4 of the 7 hidden tests?"</strong>
  <ul>
  <li><em>Sample short answer:</em> "Because visible samples rarely cover boundary cases or scale limits. In our LabFlow booking problem, treating intervals as closed instead of half-open <code>[start, end)</code> broke touching schedules like <code>[0, 10)</code> and <code>[10, 20)</code>, and allocating an array indexed by timestamp caused TLE/MLE once coordinates reached <code>10⁹</code>."</li>
  <li><em>Follow-up "why" probe:</em> "In your sweep-line fix, why must the <code>-1</code> end event be sorted before the <code>+1</code> start event when both share timestamp <code>t</code>?" (Checks whether you understand the exact tie-break invariant.)</li>
  <li><em>Common mistake:</em> Blaming the OA platform ("the judge must have broken test cases") instead of diagnosing missing edge cases and Big-O limits.</li>
  </ul>
</li>
<li><strong>Fresher / New Grad level — "On a 70-minute 4-problem OA, you are stuck on Problem 3 after 15 minutes and haven't opened Problem 4 yet. What do you do?"</strong>
  <ul>
  <li><em>Sample short answer:</em> "I stop hunting for the optimal trick, write a clean brute-force solution in 3–4 minutes to lock in partial credit on the small hidden tests, verify edge cases, submit it, and immediately move to Problem 4 — which often carries equal or higher weight and might match a pattern I know cold."</li>
  <li><em>Follow-up "why" probe:</em> "How do you make sure your brute force doesn't accidentally return WA on the small tests while trying to save time?" (Checks boundary discipline even under a fast fallback.)</li>
  <li><em>Common mistake:</em> Sunk-cost stubbornness — spending 35 minutes trying to perfect Q3 while leaving Q4 at zero.</li>
  </ul>
</li>
<li><strong>1–2 years experience — "In a 4-level progressive CodeSignal-style assessment (like the TaskHub LeaseStore), how do you prevent Level 3 and Level 4 requirements from breaking Level 1 tests?"</strong>
  <ul>
  <li><em>Sample short answer:</em> "I keep each task's state transition explicit (<code>ACTIVE</code> vs <code>BLOCKED</code> plus <code>expires_at</code>), isolate helper checks cleanly instead of duplicating expiry logic across methods, and re-run all earlier-level assertions after every change — freezing risky refactors in the last few minutes."</li>
  <li><em>Follow-up "why" probe:</em> "In <code>LeaseStore</code>, what happens if a task expires at <code>t = 60</code>, nobody calls <code>sweep_expired</code> yet, and another worker calls <code>acquire</code> at <code>t = 65</code>?" (Tests whether you explicitly verify state-machine edge transitions against the spec.)</li>
  <li><em>Common mistake:</em> Storing state across disconnected parallel dictionaries that drift out of sync when Level 3 adds <code>BLOCKED</code> transitions.</li>
  </ul>
</li>
<li><strong>3+ years experience — "If an engineering team asks you to design a fair OA or take-home evaluation for backend candidates, how do you balance real-world signal, candidate experience, and anti-cheating?"</strong>
  <ul>
  <li><em>Sample short answer:</em> "Favor progressive, realistic stateful problems (like lease management or log aggregation) over obscure puzzle tricks, publish clear constraints and a practice sandbox, score partial milestones transparently, and always pair automated screening with a short live review where candidates extend their own solution."</li>
  <li><em>Follow-up "why" probe:</em> "Why is extending the candidate's own code live a stronger anti-cheating control than adding ever more aggressive browser surveillance?" (Connects integrity to real engineering depth rather than arms-race surveillance.)</li>
  <li><em>Common mistake:</em> Designing a 4-hour unpaid take-home or trick-heavy OA that filters out strong senior engineers who simply decline it.</li>
  </ul>
</li>
</ol>

<p>Next up: <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-3-cham-big-tech">Lesson 2.3 (How big tech scores a coding round)</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-4-dang-khac">Lesson 2.4 (Debugging unfamiliar codebases, review, concurrency)</a>, and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-5-ke-hoach-luyen">Lesson 2.5 (Weekly practice plan on Code Lab)</a>. You can also review <a href="/courses/testing/learn?lessonSlug=tst-1-4-ham-thuan">Testing 1.4 — Boundary values and partitions</a> or track your preparation on <a href="/roadmap/dsa">/roadmap/dsa</a> and <a href="/roadmap/leetcode">/roadmap/leetcode</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run the partial-credit simulator: <code>.venv/bin/python chay/pvbt-2-2-oa/01-oa-score-simulator.py</code>. Inspect how Candidate B gains <code>+290</code> points over Candidate A purely by locking in a 4/10 brute force on Q3 and moving to Q4.</li>
<li>Run both hidden-test LabFlow demos: <code>.venv/bin/python chay/pvbt-2-2-oa/02-hidden-tests-labflow.py</code> and <code>node chay/pvbt-2-2-oa/03-hidden-tests-labflow.mjs</code>. Then temporarily flip the JS tie-break in <code>solveSweepLineJS</code> from <code>return a[1] - b[1]</code> to <code>return b[1] - a[1]</code>, re-run, and watch which exact hidden test fails (then revert it back so <code>OK 10/10</code> passes again).</li>
<li>Run the progressive 4-level TaskHub OA script: <code>.venv/bin/python chay/pvbt-2-2-oa/04-progressive-oa-taskhub.py</code>. Read <code>LeaseStore</code> and add one extra Level 4 test checking that <code>reclaim</code> returns <code>False</code> for an unknown <code>task_id</code> or <code>ttl &lt;= 0</code>, then re-run to verify all 4 levels stay green.</li>
<li>Run <code>node chay/pvbt-2-2-oa/05-partial-credit-bruteforce-vs-opt.mjs</code> to see the <code>200/200</code> differential oracle pass and compare <code>n = 2,000</code> vs <code>n = 50,000</code> timings.</li>
<li>Open <code>/codelab</code>, pick 2 Medium problems, disable every AI autocomplete plugin in your browser/editor, set a strict <strong>45-minute</strong> timer, and follow the 4-phase OA clock (scan first → code → run 5 custom boundary inputs before clicking Submit).</li>
</ol>
<p><strong>Done when:</strong> all five scripts in <code>chay/pvbt-2-2-oa/</code> execute cleanly (<code>Sample 3/3 | Hidden 7/7</code>, <code>OK 10/10</code>, <code>OK 12/12</code>, <code>Oracle 200/200</code>), you have verified the tie-break failure and restored <code>OK 10/10</code>, and you have completed one AI-free timed <code>/codelab</code> mini-OA with custom edge-case tests.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Online Assessment (OA)</span><span class="v">A timed, automated coding or engineering exam hosted on platforms like HackerRank or CodeSignal used as an early hiring filter.</span></div>
<div class="kv"><span class="k">Hidden test cases</span><span class="v">Unseen boundary, stress, and scale inputs evaluated only on Submit to verify correctness and complexity beyond the few visible samples.</span></div>
<div class="kv"><span class="k">Partial credit</span><span class="v">Proportional scoring awarded for passing a subset of hidden tests or completing earlier levels of a multi-level task.</span></div>
<div class="kv"><span class="k">Progressive multi-level task</span><span class="v">A single stateful engineering prompt split into 3–4 sequential levels where later features must preserve all earlier-level tests without regressions.</span></div>
<div class="kv"><span class="k">Proctoring</span><span class="v">Integrity monitoring during an online exam (employer-configured webcam/screen/audio capture, tab-switch logs, copy-paste and code-similarity checks).</span></div>
<div class="kv"><span class="k">Sweep line &amp; tie-break</span><span class="v">Sorting interval start/end events by timestamp and ordering end (<code>-1</code>) before start (<code>+1</code>) so touching half-open intervals do not double-count.</span></div>
<div class="kv"><span class="k">Fake OA malware trap</span><span class="v">A social-engineering scam where attackers impersonate recruiters and send trojanized GitHub repos or scripts to steal developer credentials.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Always read the employer's official OA invite and the platform's official support docs (<a href="https://support.hackerrank.com/" target="_blank" rel="noopener">HackerRank Support</a>, <a href="https://codesignal.com/" target="_blank" rel="noopener">CodeSignal</a>) and run the sample environment check before starting the timer.</li>
<li>Passing <code>3/3</code> visible samples proves almost nothing: always test empty inputs, touching boundaries (<code>end == start</code>), zero-length intervals, large coordinates (<code>10⁹</code>), and JavaScript traps (<code>.sort()</code> comparator and <code>BigInt</code>) in Custom Input.</li>
<li>On progressive multi-level OAs (such as stateful stores like TaskHub's <code>LeaseStore</code>), clean state design and zero regressions on Levels 1–3 beat a broken rush for Level 4.</li>
<li>Use partial-credit time math: scan all tasks first, bank full scores on easier ones, lock in a clean brute force at your checkpoint when stuck, and save high-weight later problems from timing out at zero.</li>
<li>Never cheat or run hidden AI tools during an OA — proctoring telemetry, code playback, and live follow-up rounds expose shortcuts and trigger lasting bans; use AI honestly only when practicing.</li>
<li>Protect your machine from fake OA scams: real platform OAs run in verified browser domains, and any third-party take-home code should be inspected and run only in an isolated sandbox without access to real SSH/R2/<code>.env</code> secrets.</li>
</ul>

<a class="link-card" href="https://support.hackerrank.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">HackerRank Support Center</span><span class="lc-sub">Official candidate documentation on execution environments, test cases, browser setup, and assessment integrity policies.</span></span>
</a>
<a class="link-card" href="https://codesignal.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">CodeSignal — Official Platform</span><span class="lc-sub">Official overview of CodeSignal technical assessments, IDE formats, and proctored evaluation workflows.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Interviewing at Amazon</span><span class="lc-sub">Official hiring guide covering online assessments, technical rounds, and Amazon's candidate expectations.</span></span>
</a>
<a class="link-card" href="https://careers.shopee.sg/" target="_blank" rel="noopener">
  <span class="lc-ico">🌏</span>
  <span class="lc-body"><span class="lc-title">Shopee Careers — Official Portal</span><span class="lc-sub">Official regional tech careers portal to check current engineering hiring stages and online test guidelines.</span></span>
</a>
<a class="link-card" href="https://www.grab.careers/" target="_blank" rel="noopener">
  <span class="lc-ico">🌏</span>
  <span class="lc-body"><span class="lc-title">Grab Careers — Official Portal</span><span class="lc-sub">Official regional product-company hiring portal with role descriptions and official process information.</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">PyPI Security Blog — Ultralytics Attack Analysis (11/12/2024)</span><span class="lc-sub">Official postmortem of a real package supply-chain compromise — concrete proof why you never run untrusted "OA" packages or repos on a machine holding real secrets.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.2 · Bài kiểm tra trực tuyến có giờ (OA)</span>
<h2>Vượt qua bài kiểm tra trực tuyến là đọc đúng luật nền tảng, sống sót qua test ẩn và khoá điểm từng phần — tuyệt đối không đánh đổi sự nghiệp bằng gian lận</h2>
<p class="lead">Trước khi một kỹ sư thật gặp bạn qua cuộc gọi video, big tech và các công ty sản phẩm khu vực thường gửi một <strong>Online Assessment (OA — bài kiểm tra trực tuyến có giờ)</strong> chạy trên các nền tảng như <strong>HackerRank</strong> hoặc <strong>CodeSignal</strong>. Nhiều lập trình viên giỏi vẫn trượt OA mỗi tuần không phải vì thiếu thuật toán, mà vì bỡ ngỡ trước trình soạn thảo trên trình duyệt, vui mừng khi qua 3 test mẫu nhỏ rồi chết hàng loạt ở 7 test ẩn, đốt sạch đồng hồ để tối ưu một bài khó, hoặc không hiểu quy định giám sát thi (proctoring). Bài này trang bị cho bạn bộ chiến thuật thực chiến và trung thực cho vòng OA.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<h3>1. Đọc trang hỗ trợ chính thức trước tiên: định dạng HackerRank và CodeSignal hoạt động thế nào</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-4-online">Coding Interview Prep 10.4 — Bài test online (OA)</a> và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-3-test">10.3 — Tự test code của mình trước khi nói "xong"</a>: khuôn đọc <code>stdin</code> (đầu vào chuẩn) theo token và ghi <code>stdout</code> (đầu ra chuẩn) có đệm bằng Node.js/Java có đo hiệu năng, cùng thói quen tự test biên trước khi nộp. Bài này KHÔNG dạy lại khuôn đọc/ghi đó; thay vào đó đi sâu vào phần RIÊNG của OA ở big tech và công ty khu vực: đọc đúng tài liệu hỗ trợ chính thức của HackerRank và CodeSignal, xử lý môi trường lạ và bộ test ẩn (hidden test cases), bài triển khai nhiều cấp (progressive multi-level), toán phân bổ giờ kèm điểm từng phần (partial credit), cơ chế giám sát (proctoring) và cách phòng bẫy OA giả mạo chứa mã độc.</p></div>

<p><strong>Liên tưởng đời thường:</strong> vòng OA giống như <strong>bài thi lý thuyết lái xe chấm máy ở phòng thi lạ</strong>. Bạn ngồi trước một máy tính không phải máy quen của mình, đồng hồ đếm ngược chạy liên tục, không có ai ngồi cạnh để bạn hỏi "ý đề là sao", và máy chỉ chấm đúng phần bạn bấm nộp trước khi hết giờ. Nếu bước vào phòng thi mà không đọc trước quy chế và tập bấm thử giao diện, bạn sẽ mất điểm oan ngay từ khâu thao tác trước khi năng lực thuật toán kịp lên tiếng.</p>

<p>Mỗi công ty tuyển dụng tự cấu hình bài OA riêng — thời lượng, ngôn ngữ được phép, số lượng câu, có cho tra tài liệu ngôn ngữ hay không, và có bật giám sát webcam/màn hình hay không đều do <em>chính nhà tuyển dụng</em> cài đặt, không có một cấu hình cứng chung cho mọi nơi. Vì vậy, việc đầu tiên ngay khi nhận thư mời OA là đọc <strong>hai nguồn chính thức</strong>: (1) toàn bộ email mời thi và trang hướng dẫn trước giờ làm bài của chính công ty (đối chiếu với trang tuyển dụng chính thức như <a href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">Interviewing at Amazon</a>, <a href="https://careers.shopee.sg/" target="_blank" rel="noopener">Shopee Careers</a> hoặc <a href="https://www.grab.careers/" target="_blank" rel="noopener">Grab Careers</a>), và (2) trang hỗ trợ ứng viên chính thức tại <a href="https://support.hackerrank.com/" target="_blank" rel="noopener">HackerRank Support</a> hoặc <a href="https://codesignal.com/" target="_blank" rel="noopener">CodeSignal</a>. Cả hai nền tảng đều cung cấp bài thi thử (sample test / practice check) trước khi bấm đồng hồ thật — hãy luôn làm thử để nhìn tận mắt phiên bản Python/Node.js, phím tắt và vị trí nút Run/Submit.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Hàm thuật toán</span><span class="lz-v">Bạn điền phần thân của một hàm cho sẵn (ví dụ <code>solve(bookings)</code>), máy chấm tự gọi hàm với từng bộ dữ liệu — rất phổ biến ở cả HackerRank lẫn CodeSignal.</span></div>
<div class="lz-layer"><span class="lz-k">Chương trình stdin/stdout</span><span class="lz-v">Bạn tự đọc luồng văn bản đầu vào và in ra đúng định dạng mẫu (khuôn đọc/ghi đã học ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-4-online">DSA 10.4</a>); quên xoá dòng <code>console.log</code> gỡ lỗi sẽ gây Wrong Answer (WA — sai đáp án).</span></div>
<div class="lz-layer"><span class="lz-k">Triển khai nhiều cấp (Progressive)</span><span class="lz-v">Một bài toán kỹ thuật thực tế chia thành 3–4 cấp độ tăng dần (ví dụ xây kho lưu trữ hoặc bộ lập lịch trong bộ nhớ). Cấp sau mở thêm test và chạy chồng lên mã cấp trước — rất hay gặp ở các bài đánh giá kiểu dự án trên CodeSignal.</span></div>
<div class="lz-layer"><span class="lz-k">Bài theo vai trò</span><span class="lz-v">Truy vấn SQL, gỡ lỗi (debugging) trên một kho mã nhiều tệp có sẵn, gọi mock REST API, hoặc câu hỏi trắc nghiệm mô phỏng tình huống công việc (work style) tuỳ hãng và vị trí.</span></div>
</div>

<table>
<thead>
<tr><th>Khía cạnh</th><th>HackerRank (trải nghiệm ứng viên hay gặp)</th><th>CodeSignal (trải nghiệm ứng viên hay gặp)</th><th>Điều bạn PHẢI tự kiểm trong thư mời của mình</th></tr>
</thead>
<tbody>
<tr><td><strong>Dạng câu hỏi</strong></td><td>Thuật toán, SQL, gỡ lỗi mã có sẵn, REST/frontend, hoặc khối tình huống công việc theo cấu hình từng hãng.</td><td>Bài thi nhiều câu coding có giờ hoặc bài triển khai 4 cấp tăng dần trong IDE trình duyệt.</td><td>Danh sách phần thi, số câu, và có được chuyển qua lại tự do giữa các câu hay không.</td></tr>
<tr><td><strong>Mức hiển thị test</strong></td><td>Một vài test mẫu công khai (sample tests) khi bấm Run; bộ test ẩn (hidden tests) lớn hơn chạy khi nộp (có thể chỉ hiện số test qua mà giấu input).</td><td>Test mẫu công khai kèm bộ test ẩn kiểm đúng sai và hiệu năng; bài nhiều cấp mở khoá test cấp tiếp theo khi hoàn thiện dần.</td><td>Có xem được số lượng test ẩn đã qua trong lúc thi không, và có tính điểm từng phần theo test không.</td></tr>
<tr><td><strong>IDE trình duyệt</strong></td><td>Trình soạn thảo web có chọn ngôn ngữ, ô nhập Custom Input (đầu vào tự nhập), tuỳ chọn phím Vim/Emacs; ít công cụ refactor hơn VS Code.</td><td>IDE trên trình duyệt hỗ trợ mở nhiều tệp cho bài kiểu dự án, có sẵn terminal/bộ chạy test ở một số định dạng và chọn phiên bản ngôn ngữ.</td><td>Phiên bản chính xác của Python / Node.js / Java và thư viện chuẩn có sẵn.</td></tr>
<tr><td><strong>Giám sát &amp; quy định</strong></td><td>Do công ty bật: ghi nhận chuyển tab, phát hiện dán mã (copy-paste), phân tích đạo văn/AI, và tuỳ chọn quay webcam/màn hình.</td><td>Do công ty bật: xác minh giấy tờ tuỳ thân, ghi webcam/âm thanh/màn hình ở các kỳ thi có giám sát (proctored), cùng nhật ký thao tác.</td><td>Có được mở tài liệu cú pháp ngôn ngữ hay dùng giấy nháp không — không bao giờ đoán mò, đọc kỹ bảng kiểm trước giờ thi.</td></tr>
</tbody>
</table>

<h3>2. Môi trường trình duyệt lạ và test ẩn: vì sao "3/3 sample xanh" vẫn rớt</h3>
<p>Khi code ở nhà trên VS Code, công cụ báo lỗi cú pháp ngay lúc gõ, tự gợi ý tên hàm, cho đặt breakpoint (điểm dừng) soi từng biến và in nguyên bộ test thất bại. Trong trình soạn thảo web của OA, gợi ý tự động thường rất hạn chế hoặc bị tắt, và khi một test ẩn thất bại, bạn chỉ nhận một nhãn phán quyết ngắn gọn: <strong>WA</strong> (Wrong Answer — sai đáp án), <strong>TLE</strong> (Time Limit Exceeded — quá giờ), <strong>MLE</strong> (Memory Limit Exceeded — tràn bộ nhớ), hoặc <strong>RE</strong> (Runtime Error — lỗi khi chạy) — hoàn toàn <strong>không nhìn thấy đầu vào</strong> đã làm hỏng code của mình.</p>

<p><strong>Nhìn tận mắt trên một đề OA bối cảnh LabFlow:</strong> giả sử hệ thống đặt phòng/thiết bị LabFlow nhận danh sách các ca đặt chỗ dạng khoảng nửa mở <code>[start, end)</code> tính bằng giây (toạ độ thời gian có thể lên tới <code>10⁹</code>, số ca lên tới <code>n = 50.000</code>). Đề yêu cầu trả về hai số: (1) số phòng tối thiểu cần mở cùng lúc (<code>peak</code>), và (2) tổng số giây có ít nhất một phòng đang bận (<code>busy_time</code>).</p>

<p>Xem chuyện gì xảy ra khi chạy <code>chay/pvbt-2-2-oa/02-hidden-tests-labflow.py</code> — một bộ chấm mô phỏng OA gồm 3 test công khai (sample) và 7 test ẩn (hidden) — trên hai lời giải: một bản làm vội vượt <strong>100% test công khai</strong> (<code>3/3</code>) nhưng giấu hai lỗi kinh điển của test ẩn (coi khoảng <code>[start, end)</code> là đoạn đóng khiến hai ca nối đuôi <code>[0, 10)</code> và <code>[10, 20)</code> bị đếm chồng thành 2 phòng, đồng thời cấp phát mảng theo từng giây khiến toạ độ <code>10⁹</code> bùng nổ bộ nhớ/thời gian), so với bản chuẩn <strong>Sweep Line (quét sự kiện)</strong> <code>O(n log n)</code> sắp sự kiện trả phòng <code>(t, -1)</code> đứng TRƯỚC sự kiện nhận phòng <code>(t, +1)</code> tại cùng mốc thời gian:</p>

<pre><code class="language-python"><span class="tok-comment"># 02-hidden-tests-labflow.py (chạy thật trong chay/pvbt-2-2-oa/)</span>
<span class="tok-comment"># Mô phỏng bộ chấm OA có 3 test công khai (sample) + 7 test ẩn (hidden) trên bài đặt phòng LabFlow.</span>
<span class="tok-comment"># Cho các khung giờ nửa mở [start, end), tính (số phòng tối thiểu cùng lúc, tổng thời gian bận).</span>

import random
import time


def solve_naive_buggy(bookings):
    """Qua 3/3 test mẫu công khai, nhưng chết test ẩn ở biên nối đuôi và toạ độ 10^9."""
    if not bookings:
        return (0, 0)
    max_t = max(e for _, e in bookings)
    if max_t &gt; 200_000:
        raise TimeoutError("TLE/MLE: mang tung giay vuot gioi han khi toa do lon")
    busy_arr = [0] * (max_t + 2)
    overlap = [0] * (max_t + 2)
    for s, e in bookings:
        for t in range(s, e):
            busy_arr[t] = 1
        <span class="tok-comment"># Lỗi kinh điển: đếm cả mốc kết thúc e (coi như đoạn đóng [s, e] thay vì nửa mở [s, e))</span>
        for t in range(s, e + 1):
            overlap[t] += 1
    peak = max(overlap)
    busy = sum(busy_arr)
    return (peak, busy)


def solve_sweep_line(bookings):
    """Lời giải chuẩn OA: Sweep Line O(n log n) thời gian, O(n) bộ nhớ — độc lập độ lớn toạ độ, tie-break (-1 trước +1)."""
    if not bookings:
        return (0, 0)

    events = []
    for s, e in bookings:
        if s &lt; e:
            events.append((s, 1))
            events.append((e, -1))
    if not events:
        return (0, 0)

    <span class="tok-comment"># Sắp theo (mốc thời gian, delta): -1 (trả phòng) chạy TRƯỚC +1 (nhận phòng) khi cùng giây</span>
    events.sort(key=lambda item: (item[0], item[1]))

    active = 0
    peak = 0
    busy_time = 0
    prev_t = events[0][0]

    for t, delta in events:
        if active &gt; 0 and t &gt; prev_t:
            busy_time += t - prev_t
        active += delta
        if active &gt; peak:
            peak = active
        prev_t = t

    return (peak, busy_time)</code></pre>

<div class="out">=== BO CHAM MO PHONG OA: Ban loi (chi qua sample) ===
  [SAMPLE] Sample 1: hai ca chong nhau        -&gt; PASS (0.02 ms)
  [SAMPLE] Sample 2: hai ca tach roi          -&gt; PASS (0.01 ms)
  [SAMPLE] Sample 3: ba ca long nhau          -&gt; PASS (0.01 ms)
  [HIDDEN] Hidden 1: danh sach rong           -&gt; PASS (0.00 ms)
  [HIDDEN] Hidden 2: cham bien end == start   -&gt; WA (got=(2, 30), want=(1, 30)) (0.00 ms)
  [HIDDEN] Hidden 3: ca 0 giay [5, 5)         -&gt; WA (got=(2, 10), want=(1, 10)) (0.00 ms)
  [HIDDEN] Hidden 4: trung lap hoan toan      -&gt; PASS (0.02 ms)
  [HIDDEN] Hidden 5: thu tu dau vao nguoc     -&gt; PASS (0.01 ms)
  [HIDDEN] Hidden 6: toa do lon 10^9          -&gt; TLE/MLE (TLE/MLE: mang tung giay vuot gioi han khi toa do lon) (0.02 ms)
  [HIDDEN] Hidden 7: n=50.000 (hieu nang)     -&gt; TLE/MLE (TLE/MLE: mang tung giay vuot gioi han khi toa do lon) (1.60 ms)
  -&gt; Ket qua: Sample 3/3 | Hidden 3/7 | Tong 6/10 (tong thoi gian 0.06 ms)

=== BO CHAM MO PHONG OA: Ban chuan (Sweep Line O(n log n)) ===
  [SAMPLE] Sample 1: hai ca chong nhau        -&gt; PASS (0.01 ms)
  [SAMPLE] Sample 2: hai ca tach roi          -&gt; PASS (0.00 ms)
  [SAMPLE] Sample 3: ba ca long nhau          -&gt; PASS (0.00 ms)
  [HIDDEN] Hidden 1: danh sach rong           -&gt; PASS (0.00 ms)
  [HIDDEN] Hidden 2: cham bien end == start   -&gt; PASS (0.00 ms)
  [HIDDEN] Hidden 3: ca 0 giay [5, 5)         -&gt; PASS (0.00 ms)
  [HIDDEN] Hidden 4: trung lap hoan toan      -&gt; PASS (0.00 ms)
  [HIDDEN] Hidden 5: thu tu dau vao nguoc     -&gt; PASS (0.00 ms)
  [HIDDEN] Hidden 6: toa do lon 10^9          -&gt; PASS (0.00 ms)
  [HIDDEN] Hidden 7: n=50.000 (hieu nang)     -&gt; PASS (58.22 ms)
  -&gt; Ket qua: Sample 3/3 | Hidden 7/7 | Tong 10/10 (tong thoi gian 58.24 ms)</div>

<p><em>Ghi chú phép đo:</em> một lần chạy trên máy soạn (macOS arm64, Python 3.14.6) — thời gian chạy trên máy bạn hoặc máy chấm HackerRank/CodeSignal sẽ khác.</p>

<p>Nếu bạn chọn <strong>JavaScript / Node.js</strong> để làm OA (nếu đó là ngôn ngữ bạn mạnh nhất), có hai bẫy đặc trưng của ngôn ngữ rất hay giết chết test ẩn: (1) gọi <code>.sort()</code> mà quên truyền hàm so sánh số sẽ sắp mảng theo <em>thứ tự chuỗi từ điển</em> (xếp <code>100</code> đứng trước <code>2</code>), và (2) cộng dồn các mốc thời gian hoặc số đếm vượt quá <code>Number.MAX_SAFE_INTEGER</code> (<code>2⁵³ − 1</code>) sẽ âm thầm mất chính xác nếu không dùng <code>BigInt</code>. Kiểm chứng cả hai trong <code>chay/pvbt-2-2-oa/03-hidden-tests-labflow.mjs</code> (đo trên máy soạn macOS arm64, Node.js v26.8.1, một lần chạy):</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-hidden-tests-labflow.mjs</span>
<span class="tok-comment">// Phiên bản Node.js cho bài LabFlow sweep line + minh hoạ bẫy .sort() và BigInt.</span>

import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

<span class="tok-comment">// Bẫy 1: .sort() mặc định của JS so sánh theo chuỗi từ điển</span>
const jsSortTrap = [10, 2, 100, 30];
const wrongLex = [...jsSortTrap].sort();
const rightNum = [...jsSortTrap].sort((a, b) =&gt; a - b);
console.log(&#96;Bay JS sort(): mac dinh = [&#36;{wrongLex.join(', ')}] (SAI) | dung = [&#36;{rightNum.join(', ')}]&#96;);

function solveSweepLineJS(bookings) {
  if (!bookings || bookings.length === 0) return [0, 0n];

  const events = [];
  for (const [s, e] of bookings) {
    const start = BigInt(s);
    const end = BigInt(e);
    if (start &lt; end) {
      events.push([start, 1]);
      events.push([end, -1]);
    }
  }
  if (events.length === 0) return [0, 0n];

  <span class="tok-comment">// Tie-break bắt buộc: mốc thời gian tăng dần, cùng mốc thì -1 (kết thúc) trước +1 (bắt đầu)</span>
  events.sort((a, b) =&gt; {
    if (a[0] &lt; b[0]) return -1;
    if (a[0] &gt; b[0]) return 1;
    return a[1] - b[1];
  });

  let active = 0;
  let peak = 0;
  let busy = 0n;
  let prevT = events[0][0];

  for (const [t, delta] of events) {
    if (active &gt; 0 &amp;&amp; t &gt; prevT) busy += t - prevT;
    active += delta;
    if (active &gt; peak) peak = active;
    prevT = t;
  }
  return [peak, busy];
}</code></pre>

<div class="out">Bay JS sort(): mac dinh = [10, 100, 2, 30] (SAI) | dung = [2, 10, 30, 100]
OK 10/10 (Node.js Sweep Line - qua het test bien va BigInt)
Benchmark Node.js: n=50000 dat phong -&gt; peak=5, busy=165810890s trong 53.90 ms</div>

<h4>Cách gỡ lỗi test ẩn khi bạn KHÔNG nhìn thấy đầu vào</h4>
<p>Khi bấm Submit và nhận <code>7/10 passed</code> cùng <code>3 hidden tests failed</code>, hoảng loạn sửa mò từng dòng sẽ đốt mất mười phút quý giá. Thay vào đó, đi theo đúng quy trình khoanh vùng 4 bước (nối tiếp phương pháp ở <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-1-quy-trinh">Debugging Methodically 1.1</a>):</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc đúng loại phán quyết</span><span class="lz-d"><strong>WA</strong> = sai logic/biên/tràn số; <strong>TLE</strong> = sai Big-O hoặc giấu <code>O(n²)</code> trong vòng lặp (như <code>Array.shift()</code> của JS); <strong>RE</strong> = mảng rỗng, vượt chỉ số, tràn ngăn xếp đệ quy, chia 0; <strong>MLE</strong> = tạo mảng theo độ lớn giá trị (<code>10⁹</code>) thay vì số phần tử <code>n</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đánh vào 6 họ ca biên kinh điển</span><span class="lz-d">Nhập ngay vào ô Custom Input: (1) rỗng / 1 phần tử, (2) mọi phần tử bằng nhau, (3) chạm biên (<code>end == start</code>, ca 0 giây <code>[5, 5)</code>), (4) thứ tự ngược/lộn xộn, (5) số âm hoặc cận trên <code>10⁹</code>/<code>10¹⁸</code>, (6) phần tử trùng lặp.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đọc lại ràng buộc &amp; định dạng in</span><span class="lz-d">Soi kỹ câu chữ đoạn đóng hay nửa mở, luật phân thắng bại (tie-breaking như "trả về chuỗi nhỏ nhất theo từ điển"), phép chia dư (<code>10⁹ + 7</code>), và xoá sạch lệnh <code>console.log</code>/<code>print</code> gỡ lỗi.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đối chiếu bằng hàm vét cạn 5 dòng</span><span class="lz-d">Nếu kẹt WA không rõ nguyên nhân, viết nhanh hàm vét cạn nhỏ ngay trong Custom Input để so sánh trên 10 mảng nhỏ oái oăm — phản ví dụ sẽ tự lộ mặt.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi "All sample tests passed" là bằng chứng code đã đúng.</strong> Test mẫu công khai sinh ra chủ yếu để bạn hiểu định dạng đầu vào/đầu ra, KHÔNG dùng để bảo chứng thuật toán. Chúng hiếm khi kiểm mảng rỗng, va chạm <code>end == start</code>, khoảng dài 0, tràn số nguyên hay tải <code>n = 10⁵</code>. Hãy luôn dành 2 phút tự gõ ít nhất 4–5 ca ác vào ô Custom Input trước khi chuyển câu.</p></div>

<h4>Định dạng OA triển khai nhiều cấp (4 level xây chồng trên một mã nguồn)</h4>
<p>Song song với đề thuật toán thuần, nhiều bài OA gần đây (đặc biệt định dạng kiểu dự án trên CodeSignal) ra <strong>một hệ thống mini có trạng thái chia làm 4 cấp độ (progressive multi-level)</strong>. Ở dạng này bạn không cần mẹo thuật toán hóc búa — bạn cần thiết kế trạng thái gọn gàng, đọc cực kỹ các bất biến (invariants) và <strong>tuyệt đối không làm hỏng ngược (regression)</strong> Level 1–2 khi viết thêm Level 3–4.</p>

<p>Ta thực hành ngay trên bối cảnh mẫu từ <strong>TaskHub</strong> (công cụ quản lý công việc trong <code>notes.example</code>, nơi agent AI thuê việc qua <code>lease</code> có hạn, gia hạn bằng <code>heartbeat</code>, và bộ quét định kỳ 60 giây gắn cờ <code>BLOCKED</code> cho lease quá hạn). Chạy <code>chay/pvbt-2-2-oa/04-progressive-oa-taskhub.py</code> để thấy cấu trúc 4 cấp sạch sẽ giúp khoá chắc từng mốc điểm mà không phá hỏng cấp trước:</p>

<pre><code class="language-python"><span class="tok-comment"># 04-progressive-oa-taskhub.py</span>
<span class="tok-comment"># Mẫu OA triển khai 4 cấp tăng dần (TaskHub In-Memory Lease Store).</span>
<span class="tok-comment"># Cấp 1: acquire + status | Cấp 2: heartbeat | Cấp 3: sweep_expired -&gt; BLOCKED | Cấp 4: reclaim + worker_load.</span>


class LeaseStore:
    def __init__(self):
        <span class="tok-comment"># task_id -&gt; {"worker": str, "expires_at": int, "state": "ACTIVE"|"BLOCKED"}</span>
        self._tasks = {}

    <span class="tok-comment"># --- CẤP 1: Cấp lease và tra cứu trạng thái ---</span>
    def acquire(self, task_id, worker_id, now, ttl):
        if ttl &lt;= 0:
            return False
        rec = self._tasks.get(task_id)
        if rec is not None:
            if rec["state"] == "BLOCKED":
                return False
            if rec["state"] == "ACTIVE" and now &lt; rec["expires_at"]:
                return False
        self._tasks[task_id] = {"worker": worker_id, "expires_at": now + ttl, "state": "ACTIVE"}
        return True

    def status(self, task_id, now):
        rec = self._tasks.get(task_id)
        if rec is None:
            return "NONE"
        if rec["state"] == "BLOCKED":
            return "BLOCKED"
        if now &gt;= rec["expires_at"]:
            return "EXPIRED"
        return f"ACTIVE:{rec['worker']}"

    <span class="tok-comment"># --- CẤP 2: Gia hạn heartbeat đúng chủ lease khi chưa hết hạn ---</span>
    def heartbeat(self, task_id, worker_id, now, ttl):
        if ttl &lt;= 0:
            return False
        rec = self._tasks.get(task_id)
        if rec is None or rec["state"] != "ACTIVE":
            return False
        if rec["worker"] != worker_id or now &gt;= rec["expires_at"]:
            return False
        rec["expires_at"] = now + ttl
        return True

    <span class="tok-comment"># --- CẤP 3: Bộ quét định kỳ gắn cờ BLOCKED cho lease quá hạn ---</span>
    def sweep_expired(self, now):
        newly_blocked = []
        for task_id, rec in self._tasks.items():
            if rec["state"] == "ACTIVE" and now &gt;= rec["expires_at"]:
                rec["state"] = "BLOCKED"
                newly_blocked.append(task_id)
        newly_blocked.sort()
        return newly_blocked

    <span class="tok-comment"># --- CẤP 4: Nhận lại việc bị BLOCKED và đếm tải sống của worker ---</span>
    def reclaim(self, task_id, new_worker_id, now, ttl):
        if ttl &lt;= 0:
            return False
        rec = self._tasks.get(task_id)
        if rec is None or rec["state"] != "BLOCKED":
            return False
        rec["worker"] = new_worker_id
        rec["expires_at"] = now + ttl
        rec["state"] = "ACTIVE"
        return True

    def worker_load(self, worker_id, now):
        return sum(
            1
            for rec in self._tasks.values()
            if rec["state"] == "ACTIVE" and rec["worker"] == worker_id and now &lt; rec["expires_at"]
        )</code></pre>

<div class="out">=== BANG CHAM OA NHIEU CAP (TASKHUB LEASE STORE) ===
  Level 1 (acquire + status)   : PASS 3/3 -&gt; +250 diem
  Level 2 (heartbeat)          : PASS 3/3 -&gt; +250 diem
  Level 3 (sweep_expired)      : PASS 3/3 -&gt; +250 diem
  Level 4 (reclaim + load)     : PASS 3/3 -&gt; +250 diem
OK 12/12 | Tong diem: 1000/1000</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — làm vỡ ngược Level 1 khi cố nhồi Level 4 trong 3 phút cuối.</strong> Ở bài OA nhiều cấp, mọi bộ test của các cấp trước VẪN chạy lại mỗi lần bạn nộp. Nếu bạn đã xanh sạch Level 1 + 2 + 3 (750/1000 điểm) mà còn 4 phút cuối lại đập đi cấu trúc dữ liệu lõi để chạy theo Level 4, chỉ một lỗi cú pháp hoặc làm sai hàm <code>acquire()</code> có thể kéo điểm từ 750 tụt thẳng về 0. Luôn viết hàm tách bạch, chạy lại toàn bộ test cấp cũ sau mỗi lần sửa, và đóng băng mọi đợt refactor rủi ro trong 3 phút cuối.</p></div>

<h3>3. Toán phân bổ giờ và chiến lược điểm từng phần (partial credit)</h3>
<p>Nhiều hệ thống OA chấm <strong>điểm từng phần (partial credit)</strong> — tính điểm theo tỉ lệ số test ẩn vượt qua hoặc theo số cấp hoàn thành trong bài nhiều cấp. Ngay cả khi công ty đặt ngưỡng qua vòng khá cao, hiểu rõ phép toán đằng sau điểm từng phần sẽ thay đổi hoàn toàn cách bạn dùng từng phút.</p>

<h4>Trực giác đời thường, tính tay nhỏ và mô phỏng bằng <code>numpy</code></h4>
<ul>
<li><strong>Trực giác đời thường:</strong> làm OA không phải thi giải một bài cho đạt giải nhất — nó giống <strong>hái táo trên bốn cái cây trước khi trời tối</strong>. Những cành thấp ở Cây 1, Cây 2 và Cây 4 rất dễ hái đầy giỏ; cứ cố trèo thêm hai mươi phút để với một quả táo cứng đầu trên ngọn Cây 3 sẽ khiến bạn bỏ trắng nguyên cả Cây 4.</li>
<li><strong>Công thức:</strong> với đề OA gồm <code>N</code> bài, bài thứ <code>i</code> có trọng số <code>W<sub>i</sub></code> điểm và <code>m<sub>i</sub></code> test ẩn, vượt qua <code>k<sub>i</sub></code> test mang lại tổng điểm <code>S = Σ W<sub>i</sub> × (k<sub>i</sub> / m<sub>i</sub>)</code>.</li>
<li><strong>Ví dụ tính tay nhỏ:</strong> xét một đề OA giả định 4 bài, tổng 1.000 điểm với trọng số <code>W = [200, 250, 250, 300]</code> và mỗi bài <code>m<sub>i</sub> = 10</code> test:
  <ul>
  <li><strong>Ứng viên A</strong> dứt điểm Q1 (<code>10/10</code>) và Q2 (<code>10/10</code>), rồi sa lầy tìm công thức tối ưu cho Q3 (chỉ kịp nộp bản dở qua <code>2/10</code>) và hết giờ bỏ trắng Q4 (<code>0/10</code>): <code>S<sub>A</sub> = 200×1 + 250×1 + 250×0,2 + 300×0 = 500</code> điểm.</li>
  <li><strong>Ứng viên B</strong> dứt điểm Q1 (<code>10/10</code>) và Q2 (<code>10/10</code>), tới mốc cắt lỗ ở Q3 liền <strong>khoá ngay một bản vét cạn sạch</strong> ăn 4 test nhỏ (<code>4/10 = +100</code> điểm), rồi sang Q4 làm tốt và ăn <code>8/10</code> test (<code>+240</code> điểm): <code>S<sub>B</sub> = 200 + 250 + 100 + 240 = 790</code> điểm — chênh tới <strong>+290 điểm</strong> dù trình độ thuật toán hoàn toàn như nhau!</li>
  </ul>
</li>
<li><strong>Kiểm chứng bằng <code>numpy</code> trên 1.000 phiên OA tổng hợp</strong> (<code>.venv/bin/python chay/pvbt-2-2-oa/01-oa-score-simulator.py</code>). Lưu ý: đây là <em>mô hình giảng dạy giả định</em> (<code>seed=42</code>, ngưỡng minh hoạ <code>700/1000</code>) để thấy tác động của chiến lược chia giờ — không phải số liệu chấm thi thật của HackerRank, CodeSignal hay công ty nào.</li>
</ul>

<pre><code class="language-python"><span class="tok-comment"># 01-oa-score-simulator.py</span>
<span class="tok-comment"># Mô hình giảng dạy OA giả định 4 bài, 1.000 điểm (dữ liệu tổng hợp, seed=42) so sánh 3 chiến lược chia giờ.</span>

import numpy as np

np.set_printoptions(precision=2, suppress=True)

weights = np.array([200, 250, 250, 300], dtype=float)
tests_total = np.array([10, 10, 10, 10], dtype=float)

passed_a = np.array([10, 10, 2, 0], dtype=float)
passed_b = np.array([10, 10, 4, 8], dtype=float)

score_a = float(np.sum(weights * (passed_a / tests_total)))
score_b = float(np.sum(weights * (passed_b / tests_total)))

print("=== PHAN A: TINH TAY DIEM TUNG PHAN (Tong 1.000 diem: 200 + 250 + 250 + 300) ===")
print(f"  Ung vien A (sa lay Q3, bo Q4)        : 200*(10/10) + 250*(10/10) + 250*(2/10) + 300*(0/10) = {score_a:.0f} diem")
print(f"  Ung vien B (chot vet can Q3 + an Q4) : 200*(10/10) + 250*(10/10) + 250*(4/10) + 300*(8/10) = {score_b:.0f} diem")
print(f"  Chenh lech nho biet cat lo dung luc  : +{score_b - score_a:.0f} diem")</code></pre>

<div class="out">=== PHAN A: TINH TAY DIEM TUNG PHAN (Tong 1.000 diem: 200 + 250 + 250 + 300) ===
  Ung vien A (sa lay Q3, bo Q4)        : 200*(10/10) + 250*(10/10) + 250*(2/10) + 300*(0/10) = 500 diem
  Ung vien B (chot vet can Q3 + an Q4) : 200*(10/10) + 250*(10/10) + 250*(4/10) + 300*(8/10) = 790 diem
  Chenh lech nho biet cat lo dung luc  : +290 diem

=== PHAN B: MO PHONG 1.000 PHIEN OA GIA DINH (seed=42, nguong gia dinh &gt;= 700/1000) ===
1. Tat tay tuan tu (sa lay Q3)       | TB: 532.0 | P25-P75:   450-  590 | &gt;=700:  11.3% | #####
2. Nhay coc lung tung (sot bien)     | TB: 527.2 | P25-P75:   470-  580 | &gt;=700:   1.9% | #
3. Chot chac + khoa partial credit   | TB: 800.8 | P25-P75:   730-  850 | &gt;=700:  88.7% | ###################################</div>

<h4>Kỹ thuật "Khoá vét cạn ăn điểm từng phần trước, rồi nâng lên <code>O(n log n)</code>"</h4>
<p>Nhìn trực tiếp thao tác này bằng mã Node.js chạy thật (<code>chay/pvbt-2-2-oa/05-partial-credit-bruteforce-vs-opt.mjs</code>). Giả sử đề OA cảm biến LabFlow yêu cầu: cho mảng mốc thời gian <code>values</code> và độ lệch cho phép <code>maxDiff</code>, đếm số cặp chỉ số <code>(i, j)</code> với <code>i &lt; j</code> thoả <code>|values[i] − values[j]| ≤ maxDiff</code>. Viết bản vét cạn <code>O(n²)</code> chỉ tốn 2 phút nhưng ăn chắc 100% nhóm test ẩn nhỏ (<code>n ≤ 2.000</code>), khoá ngay điểm từng phần. Sau đó, dùng chính bản vét cạn làm bộ chuẩn đối chiếu (oracle) trên mảng nhỏ rồi nâng lên <strong>Sắp xếp + Hai con trỏ</strong> <code>O(n log n)</code> để quét sạch nhóm test hiệu năng <code>n = 50.000</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 05-partial-credit-bruteforce-vs-opt.mjs</span>
<span class="tok-comment">// Chiến lược: khoá bản vét cạn O(n^2) lấy điểm từng phần trước, rồi nâng cấp lên O(n log n) Sắp xếp + Hai con trỏ.</span>

import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

<span class="tok-comment">// Bản 1: Vét cạn O(n^2) — viết trong 2 phút, vượt sạch test ẩn nhỏ</span>
function countPairsBrute(values, maxDiff) {
  let count = 0n;
  for (let i = 0; i &lt; values.length; i++) {
    for (let j = i + 1; j &lt; values.length; j++) {
      if (Math.abs(values[i] - values[j]) &lt;= maxDiff) count += 1n;
    }
  }
  return count;
}

<span class="tok-comment">// Bản 2: Sắp xếp + Hai con trỏ O(n log n) — vượt sạch test ẩn hiệu năng n = 50.000</span>
function countPairsOptimized(values, maxDiff) {
  if (values.length &lt; 2 || maxDiff &lt; 0) return 0n;
  const arr = [...values].sort((a, b) =&gt; a - b);
  let count = 0n;
  let right = 0;
  for (let left = 0; left &lt; arr.length; left++) {
    while (right &lt; arr.length &amp;&amp; arr[right] - arr[left] &lt;= maxDiff) right++;
    count += BigInt(right - left - 1);
  }
  return count;
}</code></pre>

<div class="out">OK 6/6 (ca hai ban khop nhau tren test bien)
Oracle 200/200 (ban O(n log n) khop 100% voi vet can O(n^2))
n=2.000  | Vet can O(n^2): 5.03 ms | Toi uu O(n log n): 0.36 ms | cap=98702
n=50.000 | Vet can O(n^2): ~1,25 ty phep so sanh (nguy co TLE) | Toi uu O(n log n): 12.63 ms | cap=12470117</div>

<p><em>Ghi chú phép đo:</em> một lần chạy trên máy soạn (macOS arm64, Node.js v26.8.1). Để ý thêm thói quen chọn kiểu số nguyên: ở <code>n = 50.000</code>, số cặp tối đa là <code>n(n − 1)/2 ≈ 1,25 × 10⁹</code>, vẫn nằm gọn trong <code>int</code> 32-bit có dấu (giới hạn <code>2³¹ − 1 ≈ 2,15 × 10⁹</code>), nhưng chỉ cần tăng lên <code>n = 10⁵</code> (<code>≈ 5 × 10⁹</code>) hoặc <code>n = 10⁶</code> (<code>≈ 5 × 10¹¹</code>) là tràn <code>int</code> 32-bit ngay lập tức (bắt đầu tràn từ <code>n = 65.537</code>) — vì vậy hãy dùng kiểu 64-bit <code>long</code> (Java) / <code>long long</code> (C++), và dùng <code>BigInt</code> trong JS mỗi khi tổng có nguy cơ vượt <code>2⁵³ − 1</code>.</p>

<p>Gom lại thành đồng hồ 4 chặng bình tĩnh cho một bài OA nhiều câu (tỉ lệ minh hoạ cho đề 70–90 phút; bạn nhân đúng theo thời lượng ghi trong thư mời):</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Chặng 1 (5%)</span><span class="lz-t">Quét toàn đề trước</span><span class="lz-d">Dành 3–4 phút đọc hết đề bài, ràng buộc và trọng số từng câu. Đánh dấu ngay câu nào dễ ăn điểm trọn nhanh nhất.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 2 (35%)</span><span class="lz-t">Dứt điểm trọn câu dễ/vừa</span><span class="lz-d">Làm gọn câu dễ trước, chạy 4–5 ca biên trong Custom Input rồi nộp sạch — không bao giờ để rơi điểm chắc ăn.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 3 (45%)</span><span class="lz-t">Khoá partial credit, rồi tối ưu</span><span class="lz-d">Với câu khó, đặt mốc cắt lỗ cứng: sau 10 phút chưa ra ý tối ưu thì nộp ngay bản vét cạn sạch (hoặc xong Level 1–2) để giữ điểm, rồi mới tối ưu hoặc sang câu trọng số cao tiếp theo.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 4 (15%)</span><span class="lz-t">Rà soát, dọn log và đóng băng</span><span class="lz-d">Kiểm lại mọi câu đều đang nộp phiên bản <em>tốt nhất đã chạy được</em>, xoá lệnh in gỡ lỗi thừa, tuyệt đối không sửa mạo hiểm trong 3 phút cuối.</span></div>
</div>

<h4>Nếu… thì sao? Ba tình huống khẩn cấp thật khi làm OA</h4>
<ul>
<li><strong>Nếu giữa chừng mất mạng hoặc trình duyệt bị treo thì sao?</strong> Bình tĩnh và đừng vội đóng tab. Cả HackerRank lẫn CodeSignal đều tự động lưu mã định kỳ lên máy chủ; kết nối lại sớm nhất có thể (luôn chuẩn bị sẵn điểm phát sóng 4G/5G từ điện thoại trước khi bấm Start) và chụp màn hình ngay nếu chính nền tảng báo lỗi hệ thống để gửi email có mốc giờ cho recruiter/bộ phận hỗ trợ.</li>
<li><strong>Nếu còn 8 phút cuối mà bản tối ưu cho Q4 vẫn đang lỗi khó tìm thì sao?</strong> Dừng việc đuổi theo bản tối ưu nếu bạn đã có bản vét cạn chạy đúng (hoặc viết được trong 3 phút) vượt qua nhóm test nhỏ. Một bài nộp sạch đạt <code>4/10</code> luôn hơn một bài biên dịch lỗi <code>0/10</code>.</li>
<li><strong>Nếu câu chữ đề bài hơi mơ hồ thì sao?</strong> Khác với vòng phỏng vấn trực tiếp, trong OA không có ai trả lời câu hỏi làm rõ. Hãy đọc lại bảng ràng buộc và toàn bộ ví dụ đầu vào/đầu ra — các quy ước biên (chỉ số bắt đầu từ 0 hay 1, khoảng nửa mở hay đoạn đóng) hầu như luôn lộ ra trong ví dụ. Chọn cách hiểu tiêu chuẩn nhất, kiểm khớp 100% sample rồi bước tiếp, không mất 10 phút suy diễn.</li>
</ul>

<h3>4. Giám sát thi (proctoring), không gian lận — và góc kẻ xấu (bẫy OA giả mạo chứa mã độc)</h3>
<p>Các nền tảng OA hiện đại đầu tư rất mạnh vào <strong>giám sát tính trung thực (proctoring)</strong>, và các công ty lớn áp dụng quy định kỷ luật cực kỳ nghiêm khắc (nêu rõ trong tài liệu ứng viên tại <a href="https://support.hackerrank.com/" target="_blank" rel="noopener">HackerRank Support</a>, <a href="https://codesignal.com/" target="_blank" rel="noopener">CodeSignal</a> và <a href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">Amazon Jobs</a>). Kể cả khi không biết chi tiết từng trọng số phát hiện nội bộ, bạn cần nắm chắc cả hai mặt: vì sao gian lận để lại hậu quả dài hạn, và kẻ tấn công lợi dụng sinh viên đi xin việc bằng <em>OA giả</em> ra sao:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Giám sát môi trường &amp; thao tác (Proctoring telemetry)</div><div class="lz-nsub">Tuỳ cấu hình từng công ty: ảnh/video webcam, âm thanh, chia sẻ màn hình, nhật ký rời tab trình duyệt và sự kiện sao chép–dán (copy-paste). Trước giờ thi, hãy tắt ứng dụng chat, thông báo và màn hình phụ để tránh bị gắn cờ oan.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Phát lại quá trình gõ &amp; phân tích tương đồng mã</div><div class="lz-nsub">Nền tảng ghi lại dòng thời gian viết mã (nhịp gõ phím, cú dán đột ngột cả đoạn lời giải hoàn chỉnh) và đối chiếu bài nộp với mẫu có sẵn, ứng viên khác và dấu hiệu mã sinh bởi AI.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hậu quả thật của gian lận</div><div class="lz-nsub">Bạn có thể bị loại, bị huỷ kết quả bài thi và bị hạn chế nộp lại, tuỳ quy định của từng công ty và nền tảng — và dù có lọt qua máy chấm, vòng phỏng vấn trực tiếp kế tiếp sẽ phơi bày ngay trong vài phút khi bạn không giải thích hay mở rộng nổi chính bài mình nộp.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Góc kẻ xấu: kho mã "OA giả mạo" cài mã độc</div><div class="lz-nsub">Kẻ tấn công giả danh recruiter trên LinkedIn/Telegram gửi một repo GitHub hoặc tệp zip "bài test năng lực" dụ bạn chạy <code>npm install</code> / <code>python setup.py</code> ngay trên máy cá nhân. Script vòng đời độc hại đánh cắp cookie trình duyệt, khoá SSH, ví tiền số và tệp <code>.env</code> chỉ trong vài giây.</div></div></div>
</div>

<h4>Vì sao repo "OA giả" và gói lạ là mối đe doạ có thật với lập trình viên</h4>
<ul>
<li><strong>Tiền lệ chuỗi cung ứng có thật (sự cố Ultralytics PyPI, tháng 12/2024):</strong> theo phân tích chính thức trên <a href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">PyPI Security Blog (11/12/2024)</a>, kẻ tấn công đã chiếm quyền qua workflow GitHub Actions và token PyPI để phát hành các phiên bản bị cài mã độc (<code>8.3.41</code>, <code>8.3.42</code>, <code>8.3.45</code>, <code>8.3.46</code>) của một thư viện Python phổ biến — mã độc tự chạy ngay trong quá trình cài đặt. Bẫy "repo bài test OA giả" đánh vào đúng cơ chế đó: ngay giây phút bạn chạy <code>npm install</code> hoặc mở dự án có cấu hình tự chạy tác vụ trong VS Code, mã của kẻ xấu thực thi với toàn bộ quyền người dùng của bạn.</li>
<li><strong>Cách nhận diện OA thật và tự bảo vệ:</strong>
  <ul>
  <li>OA thật của big tech và công ty khu vực luôn gửi từ tên miền email công ty đã xác thực (khớp trang tuyển dụng chính thức) và mở trực tiếp trên tên miền trình duyệt chính thức của nền tảng thi (như <code>hackerrank.com</code> hoặc <code>codesignal.com</code>) — KHÔNG bao giờ yêu cầu bạn tải tệp thực thi lạ hay chạy kịch bản <code>npm install</code> rối rắm từ một tài khoản GitHub vừa lập.</li>
  <li>Nếu một công ty nhỏ gửi bài tập làm ở nhà dạng repo (đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-7-4-take-home">IT Interview Prep 7.4 — Dự án làm ở nhà</a>), hãy đọc tay tệp <code>package.json</code> (đặc biệt mục <code>preinstall</code> / <code>postinstall</code>) và <code>.vscode/tasks.json</code> <em>trước</em> khi cài, rồi chỉ chạy trong container Docker hoặc máy ảo cô lập <strong>không gắn</strong> khoá SSH, hồ sơ trình duyệt hay <code>.env</code> thật.</li>
  </ul>
</li>
<li><strong>Dùng AI trung thực khi LUYỆN (tuyệt đối không dùng khi THI):</strong> lúc luyện ở nhà, AI là huấn luyện viên rất tốt — hãy nhờ nó bịa thêm ca biên hiểm hóc cho đoạn code bạn đã tự viết, soát lại độ phức tạp thời gian/bộ nhớ, hoặc phản biện cách tổ chức lớp ở bài 4 cấp. Còn khi bước vào bất kỳ bài OA hay phỏng vấn thật nào, hãy tắt sạch mọi tiện ích AI, thanh bên trình duyệt và plugin tự sinh code.</li>
</ul>

<div class="note-ct"><strong>Bài học mẫu từ <code>notes.example</code> (02/05/2026):</strong> khi chạy code dev/test ngay trên máy cá nhân vẫn giữ khoá Cloudflare R2 thật và cấu hình email thật, lượt chạy thử đã vô tình xả <strong>64 tệp rác lên bucket R2 production</strong> và gửi email báo cáo thật ra ngoài tới các địa chỉ giả (gây hàng chục thư bị trả về). Cách khắc phục là dựng "hộp cát" (sandbox) bắt buộc cho lưu trữ và email khi không phải production. Chính thói quen đó cũng bảo vệ bạn khi đi xin việc: <strong>không bao giờ</strong> chạy kho mã "bài test tuyển dụng" lạ trên cùng môi trường máy cá nhân đang chứa khoá R2, khoá SSH VPS hay tệp <code>.env</code> thật.</div>

<h3>Ở công ty làm thế nào</h3>
<p>Các công ty công nghệ lớn dùng OA như bộ lọc đầu vào chuẩn hoá và có thể mở rộng khi hàng nghìn sinh viên và kỹ sư cùng nộp đơn cho số suất phỏng vấn có hạn. Theo các trang tuyển dụng chính thức (như Interviewing at Amazon, Shopee Careers, Grab Careers), vòng OA thường nằm giữa bước lọc CV và vòng phỏng vấn kỹ thuật trực tiếp (phone screen / loop). Điều quan trọng ít người để ý là vượt qua OA <strong>không có nghĩa bài nộp của bạn bị cất vào kho</strong>: ở nhiều quy trình, recruiter hoặc kỹ sư duyệt hồ sơ xem cả điểm số, tỉ lệ test ẩn, độ sạch của mã nguồn lẫn báo cáo tính trung thực trước khi mời vào vòng trong — thậm chí một số người phỏng vấn ở vòng sau có thể hỏi lại ý tưởng hoặc biến thể từ chính bài OA để kiểm chứng bạn thật sự làm chủ lời giải của mình.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Dù OA được chấm tự động, recruiter và kỹ sư phỏng vấn vẫn thường đào sâu vào kết quả OA và thói quen viết code phòng thủ của bạn theo từng cấp bậc:</p>

<ol>
<li><strong>Cấp Intern / OJT — "Bài OA của bạn qua cả 3 test mẫu công khai, vì sao lại trượt 4/7 test ẩn?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Vì test mẫu chỉ minh hoạ định dạng chứ hiếm khi kiểm biên và tải lớn. Ở bài đặt phòng LabFlow, việc coi nhầm khoảng nửa mở <code>[start, end)</code> thành đoạn đóng làm sai khi hai ca nối đuôi <code>[0, 10)</code> và <code>[10, 20)</code>, còn cấp mảng theo từng giây gây TLE/MLE khi toạ độ lên <code>10⁹</code>."</li>
  <li><em>Câu hỏi đào sâu "vì sao":</em> "Trong lời giải Sweep Line, vì sao sự kiện trả phòng <code>-1</code> bắt buộc phải xếp trước sự kiện nhận phòng <code>+1</code> khi cùng mốc thời gian <code>t</code>?" (Kiểm tra bạn có thật sự hiểu bất biến tie-break hay chỉ chép công thức.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Đổ lỗi cho nền tảng ("chắc test ẩn của máy chấm bị sai") thay vì phân tích lỗi biên và độ phức tạp của chính mình.</li>
  </ul>
</li>
<li><strong>Cấp Fresher / New Grad — "Trong đề OA 70 phút gồm 4 bài, bạn kẹt ở Bài 3 đã 15 phút và chưa mở Bài 4. Bạn xử lý thế nào?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Em dừng tìm mẹo tối ưu, viết nhanh bản vét cạn sạch trong 3–4 phút để khoá điểm từng phần trên nhóm test ẩn nhỏ, kiểm ca biên rồi nộp, sau đó chuyển ngay sang Bài 4 — vì Bài 4 thường có trọng số ngang hoặc cao hơn và có thể trúng dạng mẫu em làm nhanh."</li>
  <li><em>Câu hỏi đào sâu "vì sao":</em> "Làm sao để bản vét cạn viết gấp không bị dính WA ngay cả trên test nhỏ?" (Kiểm tra kỷ luật rà ca biên rỗng, 1 phần tử, trùng lặp ngay cả khi chuyển phương án dự phòng.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Bẫy chi phí chìm (sunk cost) — tiếc 15 phút đã bỏ ra nên ngồi cố thêm 20 phút ở Q3 rồi để trắng điểm Q4.</li>
  </ul>
</li>
<li><strong>Cấp 1–2 năm kinh nghiệm — "Ở bài OA triển khai 4 cấp kiểu CodeSignal (như <code>LeaseStore</code> của TaskHub), bạn tổ chức code thế nào để thêm Level 3 và Level 4 không làm vỡ ngược test Level 1?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Em biểu diễn trạng thái mỗi task tường minh trong một bản ghi duy nhất (<code>ACTIVE</code> / <code>BLOCKED</code> kèm <code>expires_at</code>), tách điều kiện kiểm hạn dùng sạch sẽ tránh nhân bản logic, và chạy lại toàn bộ test của các cấp trước sau mỗi lần sửa — đóng băng việc refactor cấu trúc lõi trong vài phút cuối."</li>
  <li><em>Câu hỏi đào sâu "vì sao":</em> "Trong <code>LeaseStore</code>, chuyện gì xảy ra nếu task hết hạn lúc <code>t = 60</code>, bộ quét <code>sweep_expired</code> chưa chạy, và một worker khác gọi <code>acquire</code> lúc <code>t = 65</code>?" (Kiểm tra năng lực rà soát chuyển trạng thái theo đúng đặc tả.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Tách dữ liệu sang nhiều dictionary song song dễ lệch trạng thái khi cấp sau thêm nhánh <code>BLOCKED</code>.</li>
  </ul>
</li>
<li><strong>Cấp 3+ năm kinh nghiệm — "Nếu đội kỹ thuật giao bạn thiết kế một vòng OA công bằng cho vị trí backend, bạn cân bằng tín hiệu thực tế, trải nghiệm ứng viên và chống gian lận ra sao?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Ưu tiên bài triển khai có trạng thái sát thực tế (như quản lý lease hoặc gom log) thay vì câu đố mẹo, công bố rõ ràng buộc và môi trường tập thử, tính điểm từng phần minh bạch theo mốc, và luôn ghép sau OA một vòng phỏng vấn trực tiếp ngắn nơi ứng viên tự mở rộng chính mã nguồn họ đã nộp."</li>
  <li><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao yêu cầu mở rộng mã trực tiếp ở vòng sau lại chống gian lận bền vững hơn việc siết giám sát trình duyệt ngày càng gắt?" (Gắn tính trung thực với năng lực kỹ thuật thật thay vì chạy đua công cụ giám sát.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Đề xuất bài làm ở nhà dài 4–5 giờ không trả công hoặc đề mẹo đánh đố khiến ứng viên giỏi chủ động rút hồ sơ.</li>
  </ul>
</li>
</ol>

<p>Đi tiếp sang <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-3-cham-big-tech">Bài 2.3 (Big tech chấm vòng coding thế nào)</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-4-dang-khac">Bài 2.4 (Các dạng vòng kỹ thuật khác: gỡ lỗi, review, đồng thời)</a> và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-5-ke-hoach-luyen">Bài 2.5 (Kế hoạch luyện theo tuần trên Code Lab)</a>. Bạn cũng có thể ôn lại kỹ thuật chọn ca biên ở <a href="/courses/testing/learn?lessonSlug=tst-1-4-ham-thuan">Testing 1.4 — Test hàm thuần: phân vùng và giá trị biên</a> hoặc theo lộ trình <a href="/roadmap/dsa">/roadmap/dsa</a> và <a href="/roadmap/leetcode">/roadmap/leetcode</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy bộ mô phỏng điểm từng phần: <code>.venv/bin/python chay/pvbt-2-2-oa/01-oa-score-simulator.py</code>. Quan sát vì sao Ứng viên B hơn Ứng viên A đúng <code>+290</code> điểm chỉ nhờ biết khoá vét cạn 4/10 ở Q3 rồi chuyển sang Q4.</li>
<li>Chạy cả hai bản LabFlow kiểm test ẩn: <code>.venv/bin/python chay/pvbt-2-2-oa/02-hidden-tests-labflow.py</code> và <code>node chay/pvbt-2-2-oa/03-hidden-tests-labflow.mjs</code>. Sau đó thử tạm đảo tie-break trong <code>solveSweepLineJS</code> từ <code>return a[1] - b[1]</code> sang <code>return b[1] - a[1]</code>, chạy lại để thấy đúng test ẩn nào gãy (rồi sửa lại như cũ cho <code>OK 10/10</code> xanh trở lại).</li>
<li>Chạy bài OA 4 cấp của TaskHub: <code>.venv/bin/python chay/pvbt-2-2-oa/04-progressive-oa-taskhub.py</code>. Đọc lớp <code>LeaseStore</code> rồi tự thêm một dòng <code>assert</code> ở Level 4 kiểm tra <code>reclaim</code> trả về <code>False</code> với <code>task_id</code> chưa tồn tại hoặc <code>ttl &lt;= 0</code>, sau đó chạy lại xác nhận cả 4 cấp vẫn xanh sạch.</li>
<li>Chạy <code>node chay/pvbt-2-2-oa/05-partial-credit-bruteforce-vs-opt.mjs</code> để thấy kiểm thử đối chiếu <code>Oracle 200/200</code> và so tốc độ giữa <code>n = 2.000</code> với <code>n = 50.000</code>.</li>
<li>Mở <code>/codelab</code>, chọn 2 bài mức Medium, tắt toàn bộ plugin AI gợi ý code, bấm đồng hồ đếm ngược <strong>45 phút</strong> và làm theo đúng đồng hồ 4 chặng (đọc hết trước → code → tự chạy 5 ca biên trong Custom Input trước khi bấm Submit).</li>
</ol>
<p><strong>Đạt khi:</strong> cả năm tệp trong <code>chay/pvbt-2-2-oa/</code> chạy sạch (<code>Sample 3/3 | Hidden 7/7</code>, <code>OK 10/10</code>, <code>OK 12/12</code>, <code>Oracle 200/200</code>), bạn đã tận mắt thấy lỗi khi đảo tie-break và khôi phục lại <code>OK 10/10</code>, đồng thời hoàn thành một phiên mini-OA 45 phút trên <code>/codelab</code> không dùng AI và có tự chạy test biên.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Online Assessment / OA (bài kiểm tra trực tuyến)</span><span class="v">Bài thi coding hoặc kỹ thuật có bấm giờ, chấm tự động trên nền tảng như HackerRank hay CodeSignal dùng làm vòng lọc sơ khảo.</span></div>
<div class="kv"><span class="k">Hidden test cases (bộ test ẩn)</span><span class="v">Các ca kiểm thử biên, đặc biệt và tải lớn bị giấu đầu vào, chỉ chạy khi bấm Submit để kiểm đúng sai và hiệu năng vượt ngoài vài test mẫu.</span></div>
<div class="kv"><span class="k">Partial credit (điểm từng phần)</span><span class="v">Điểm tính theo tỉ lệ số test ẩn vượt qua hoặc số cấp độ hoàn thành; lời giải vét cạn sạch vẫn ăn được điểm trên nhóm test nhỏ.</span></div>
<div class="kv"><span class="k">Progressive multi-level task (đề triển khai nhiều cấp)</span><span class="v">Một bài hệ thống mini chia làm 3–4 cấp kế tiếp nhau, nơi cấp sau phải mở rộng tính năng mà không làm vỡ ngược test cấp trước.</span></div>
<div class="kv"><span class="k">Proctoring (giám sát thi trực tuyến)</span><span class="v">Cơ chế theo dõi tính trung thực do công ty cấu hình: webcam/màn hình/âm thanh, nhật ký chuyển tab, phát hiện dán mã và so sánh tương đồng.</span></div>
<div class="kv"><span class="k">Sweep line &amp; tie-break (quét sự kiện &amp; luật phân thứ tự)</span><span class="v">Kỹ thuật sắp sự kiện bắt đầu/kết thúc theo mốc thời gian và đặt kết thúc (<code>-1</code>) trước bắt đầu (<code>+1</code>) để khoảng nửa mở nối đuôi không bị đếm trùng.</span></div>
<div class="kv"><span class="k">Fake OA malware trap (bẫy OA giả chứa mã độc)</span><span class="v">Chiêu lừa đảo đóng giả recruiter gửi repo GitHub hoặc script chứa mã độc đánh cắp cookie, khoá SSH và tệp <code>.env</code> của lập trình viên.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Luôn đọc kỹ thư mời OA của công ty cùng trang hỗ trợ chính thức (<a href="https://support.hackerrank.com/" target="_blank" rel="noopener">HackerRank Support</a>, <a href="https://codesignal.com/" target="_blank" rel="noopener">CodeSignal</a>) và chạy thử môi trường mẫu trước khi bấm giờ thật.</li>
<li>Qua <code>3/3</code> test mẫu công khai chưa chứng minh được gì: luôn tự thử ca rỗng, chạm biên (<code>end == start</code>), khoảng dài 0, toạ độ lớn (<code>10⁹</code>) và bẫy JavaScript (<code>.sort()</code> thiếu comparator, <code>BigInt</code>) trong Custom Input.</li>
<li>Với bài triển khai nhiều cấp (như <code>LeaseStore</code> của TaskHub), thiết kế trạng thái gọn và giữ sạch không vỡ ngược Level 1–3 hiệu quả hơn hẳn việc vội vàng refactor Level 4 làm gãy cả bài.</li>
<li>Áp dụng toán điểm từng phần: quét toàn đề trước, dứt điểm câu dễ, đặt mốc cắt lỗ để khoá vét cạn lấy điểm từng phần khi gặp câu khó rồi chuyển sang câu trọng số cao còn lại.</li>
<li>Tuyệt đối không gian lận hay bật AI lén khi làm OA — giám sát thi, phát lại dòng gõ và vòng phỏng vấn trực tiếp kế tiếp sẽ phơi bày và để lại hậu quả dài hạn; chỉ dùng AI trung thực khi luyện ở nhà.</li>
<li>Cảnh giác bẫy OA giả mạo chứa mã độc: OA thật của hãng lớn chạy trên tên miền trình duyệt chính thức; mọi mã bên thứ ba phải soi kỹ và chỉ chạy trong hộp cát cô lập không chứa khoá SSH/R2/<code>.env</code> thật.</li>
</ul>

<a class="link-card" href="https://support.hackerrank.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">HackerRank Support Center</span><span class="lc-sub">Tài liệu hỗ trợ ứng viên chính thức về môi trường thực thi, bộ test, cấu hình trình duyệt và quy định trung thực khi thi (tiếng Anh).</span></span>
</a>
<a class="link-card" href="https://codesignal.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">CodeSignal — Trang chính thức</span><span class="lc-sub">Tổng quan chính thức về nền tảng đánh giá kỹ thuật CodeSignal, định dạng IDE và quy trình thi có giám sát (tiếng Anh).</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Interviewing at Amazon</span><span class="lc-sub">Hướng dẫn tuyển dụng chính thức của Amazon về bài kiểm tra trực tuyến (OA), vòng kỹ thuật và kỳ vọng ứng viên (tiếng Anh).</span></span>
</a>
<a class="link-card" href="https://careers.shopee.sg/" target="_blank" rel="noopener">
  <span class="lc-ico">🌏</span>
  <span class="lc-body"><span class="lc-title">Shopee Careers — Cổng tuyển dụng chính thức</span><span class="lc-sub">Trang chính thức của Shopee để đối chiếu quy trình tuyển kỹ sư và hướng dẫn đánh giá hiện hành ở khu vực (tiếng Anh).</span></span>
</a>
<a class="link-card" href="https://www.grab.careers/" target="_blank" rel="noopener">
  <span class="lc-ico">🌏</span>
  <span class="lc-body"><span class="lc-title">Grab Careers — Cổng tuyển dụng chính thức</span><span class="lc-sub">Trang tuyển dụng chính thức của Grab với mô tả vị trí và thông tin quy trình phỏng vấn (tiếng Anh).</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">PyPI Security Blog — Phân tích sự cố Ultralytics (11/12/2024)</span><span class="lc-sub">Báo cáo chính thức về vụ cài mã độc chuỗi cung ứng qua gói Python — minh chứng thực tế vì sao không bao giờ chạy repo/gói "OA" lạ trên máy có khoá thật (tiếng Anh).</span></span>
</a>
</div>
`,
    },
    {
      title: "2.3 — How big tech scores a coding round — beyond the habits in Coding Interview Prep Ch10|||2.3 — Big tech chấm vòng coding thế nào — phần thêm so với Chương 10 khoá Coding Interview Prep",
      slug: "pvbt-2-3-cham-big-tech",
      type: "LESSON",
      isFreePreview: true,
      description: "Giải phẫu phiếu chấm bốn trục tín hiệu của big tech, thang hire/no-hire, vì sao một lỗi nhỏ tự bắt không đánh trượt và khung 4 bước gỡ lại khi đi sai hướng giữa vòng.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.3 · How big tech scores a coding round</span>
<h2>Big tech grades observable signals on a written scorecard — not perfection, and not silent "Accepted" code</h2>
<p class="lead">You already learned how to talk through a solution, write readable code under pressure, and hand-trace edge cases in <a href="/courses/dsa-interview">Coding Interview Prep</a>. This lesson moves you to <strong>the other side of the table</strong>: what a big-tech interviewer actually writes into a structured scorecard after your 45 minutes end, how four independent signal axes map onto a Hire / No-Hire recommendation, why one small bug you catch yourself rarely fails you, and how to recover cleanly when you realize mid-round that you took the wrong approach.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<h3>1. From on-stage habits to the scorecard across the table</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-1-noi">Coding Interview Prep 10.1 — Explaining solutions aloud</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-2-code-sach">10.2 — Clean code under pressure</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-3-test">10.3 — Self-testing before saying "done"</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-4-online">10.4 — Online assessments</a>, and <a href="/courses/interview-prep/learn?lessonSlug=pv-7-2-live-coding">IT Interview Prep 7.2 — Live coding &amp; pair programming</a>: the 30 phase-by-phase phrases, helper-function refactoring, edge-case trace tables, stdin/stdout OA templates, and how to ask for hints. We do not re-teach those habits here; instead, we examine how big-tech companies turn those observable behaviors into a written hiring decision.</p></div>

<p><strong>Everyday analogy:</strong> a big-tech coding round works like <strong>a courtroom review where the panel only sees the written evidence log</strong>. The hiring committee (or debrief panel) was never in the interview room with you. They cannot read your mind or feel how confident you looked on camera. They only read the structured feedback packet your interviewer submits afterward. Any clever optimization you thought about silently — or any edge case you mentally checked without saying aloud — never enters the evidence log. To the decision makers, silent competence shows up as <strong>No Signal</strong>, not as a hidden bonus.</p>

<p>Put side by side, here is how the habits you built in Chapter 10 of <a href="/courses/dsa-interview">Coding Interview Prep</a> translate into what gets written on a big-tech scorecard:</p>

<table>
<thead>
<tr><th>Habit from Coding Interview Prep Ch10 (What you do)</th><th>Scorecard Evidence at Big Tech (What the packet records)</th><th>Why it changes the hiring verdict</th></tr>
</thead>
<tbody>
<tr><td>Asking clarifying questions &amp; stating brute force (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-1-noi">DSA 10.1</a>)</td><td><strong>Problem Solving signal:</strong> "Candidate clarified whether intervals can overlap or nest, rejected <code>O(n²)</code> scan, and justified <code>O(n log n)</code> sort."</td><td>Proves you did not just memorize a template — you reasoned from constraints.</td></tr>
<tr><td>Using clear helper names &amp; flat guard clauses (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-2-code-sach">DSA 10.2</a>)</td><td><strong>Coding signal:</strong> "Code was modular, idiomatic, easy to follow line-by-line, with no tangled state flags."</td><td>Tells reviewers you can ship maintainable production code under time pressure.</td></tr>
<tr><td>Explaining decisions instead of typing silently (<a href="/courses/interview-prep/learn?lessonSlug=pv-7-2-live-coding">IP 7.2</a>)</td><td><strong>Communication signal:</strong> "Clearly narrated trade-offs, incorporated one small nudge cleanly, and kept check-ins crisp."</td><td>Signals you will collaborate safely with teammates during real design and incident reviews.</td></tr>
<tr><td>Hand-tracing examples &amp; naming edge cases (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-3-test">DSA 10.3</a>)</td><td><strong>Verification signal:</strong> "Proactively tested nested intervals and empty schedules, caught a <code>cur_end</code> overwrite bug unprompted, and fixed it."</td><td>Separates engineers who ship silent production bugs from engineers who verify their own work.</td></tr>
</tbody>
</table>

<h3>2. The four-axis signal rubric: Problem Solving, Coding, Communication, and Verification</h3>
<p>Official hiring pages across major engineering organizations — including <a href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">Google's How we hire</a>, <a href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">Meta's SWE Onsite Prep</a>, <a href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">Amazon's SDE II Interview Prep</a>, and <a href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">Microsoft's Hiring tips</a> — emphasize <strong>structured interviews</strong> evaluated against consistent criteria rather than gut feeling. Each company uses its own internal form names and exact weights, which change over time, so treat the four-axis model below as a clear industry framework rather than a single company's secret template:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Problem Solving</span><span class="lz-v">Breaking down an ambiguous prompt, identifying constraints, comparing brute-force vs optimal approaches, analyzing Time/Space Big-O, and adapting cleanly when the interviewer changes a constraint.</span></div>
<div class="lz-layer"><span class="lz-k">2. Coding</span><span class="lz-v">Translating the agreed plan into working, bug-free, readable code in your chosen language (Python, JavaScript/Node.js, or Java) — clean naming, sound data-structure choice, and smooth fluency without fighting basic syntax.</span></div>
<div class="lz-layer"><span class="lz-k">3. Communication</span><span class="lz-v">Making your reasoning inspectable in real time: clarifying requirements before coding, explaining <em>why</em> you chose an invariant, listening accurately to hints, and summarizing trade-offs concisely.</span></div>
<div class="lz-layer"><span class="lz-k">4. Testing / Verification</span><span class="lz-v">Treating your first draft as unverified until proven: picking high-leverage edge cases (empty, single item, nested/touching boundaries), tracing variables step-by-step, and fixing defects calmly before declaring "done."</span></div>
</div>

<p>To calibrate your own practice, look at the difference between <strong>Strong Signal</strong> (what makes a reviewer advocate for you), <strong>No / Weak Signal</strong> (missing evidence that forces reviewers to vote cautiously), and a <strong>Red Flag</strong> (active evidence of risk):</p>

<table>
<thead>
<tr><th>Signal Axis</th><th>Strong Positive Signal (Written in Packet)</th><th>Weak / No Signal (Risky Ambiguity)</th><th>Red Flag (Drags Round Down)</th></tr>
</thead>
<tbody>
<tr><td><strong>Problem Solving</strong></td><td>Identifies the real bottleneck, states accurate Big-O, and handles a follow-up twist logically.</td><td>Jumps straight to a working formula without explaining why alternatives fail (looks memorized).</td><td>Sticks stubbornly to an <code>O(n²)</code> or broken heuristic even after a counterexample disproves it.</td></tr>
<tr><td><strong>Coding</strong></td><td>Clean structure, sensible helper boundaries, handles bounds carefully, translates plan at steady speed.</td><td>Works on the happy path, but messy variable names and deeply nested branches make logic hard to verify.</td><td>Cannot translate own agreed idea into valid loops/structures; introduces multiple cascading bugs while patching.</td></tr>
<tr><td><strong>Communication</strong></td><td>Brief, structured check-ins; uses a hint immediately and explains how it shifts the plan.</td><td>Codes silently for 15 minutes, then says "done" — leaving the interviewer guessing how the candidate thinks.</td><td>Talks over the interviewer, ignores explicit hints, or becomes defensive when a question is asked.</td></tr>
<tr><td><strong>Verification</strong></td><td>Selects tricky boundary inputs, hand-traces actual variable values, catches and repairs own bug calmly.</td><td>Says "looks good to me" or only traces the trivial sample input already written in the prompt.</td><td>Claims code is bug-free while an obvious crash (empty input, off-by-one) sits on screen; hides a spotted bug.</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — believing that "code returning the right answer" automatically earns a Hire.</strong> In an automated online judge, a messy, silent solution gets a green "Accepted." In a human-graded big-tech loop, arriving at a working answer with zero explanation and zero boundary checks leaves half the scorecard blank ("No Signal" on Communication and Verification). Hiring panels are trained to treat missing signal as <em>not enough evidence to hire</em>, especially when calibrating between new-grad and mid-level bars.</p></div>

<h3>3. The Hire/No-Hire bar — and why one small bug does not fail you</h3>
<p>Many engineers and candidates who share interview experiences describe a 4- to 5-level recommendation scale (often called <em>Strong No-Hire</em>, <em>Lean No-Hire</em>, <em>Lean Hire</em>, <em>Hire</em>, and <em>Strong Hire</em> — or variations like <em>Inclined / Not Inclined</em>). Remember that exact labels and calibration rules are internal to each company and are not published as rigid public formulas; always rely on official company prep guides for your specific loop. Still, understanding how a multi-level bar works removes the biggest source of interview panic: <strong>fear that a single small bug ruins everything</strong>.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Strong No-Hire / No-Hire — Clear structural gap or red flag</div><div class="lz-nsub">Cannot reach a sound approach even with heavy hints, cannot express basic logic in code, ignores counterexamples, or triggers an integrity concern.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lean No-Hire — Incomplete signal or unresolved bugs</div><div class="lz-nsub">Reaches a workable idea slowly, needs repeated steering, or leaves multiple edge-case bugs that only the interviewer catches.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lean Hire — Mixed evidence, borderline on one axis</div><div class="lz-nsub">Solid problem solving and code, perhaps ran slightly short on time for a follow-up or needed one extra nudge — other rounds in the loop will decide.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Hire — Consistent positive evidence across all four axes</div><div class="lz-nsub">Clear plan, clean optimal code, proactive testing. <strong>One small bug (e.g., an off-by-one or missing <code>max()</code>) caught and fixed cleanly during self-testing still lands firmly here!</strong></div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Strong Hire — High ceiling plus effortless clarity</div><div class="lz-nsub">Drives the session independently, writes production-clean code, handles hard follow-ups smoothly, and verifies edge cases proactively with time to spare.</div></div></div>
</div>

<p><strong>Everyday analogy:</strong> think of <strong>a pilot's flight-simulator checkride</strong>. A minor instrument warning during descent does <em>not</em> fail the pilot — the examiner actually expects things to go slightly sideways. If the pilot spots the warning early, calls out the checklist calmly, corrects altitude, and lands smoothly, that proves real cockpit competence. What fails the pilot immediately is ignoring the warning light or trying to hide it from the co-pilot.</p>

<p>Why does big tech draw such a sharp line between a <strong>recoverable slip</strong> (small local bug caught by you) and a <strong>structural gap</strong> (flawed core reasoning or hidden bugs)? Because every senior engineer at Google, Amazon, or Meta writes off-by-one bugs in first drafts too — what keeps production safe is <strong>self-verification and calm correction</strong>.</p>

<h4>See the scoring dynamics with your own eyes (hand math + numpy model)</h4>
<p>To make "why one self-caught bug beats silent perfection" concrete, let us run a simple, transparent <em>synthetic teaching model</em> (not any company's real formula). Suppose each of the four axes is scored from <code>1.0</code> to <code>4.0</code> with illustrative weights <code>w = [0.35, 0.30, 0.20, 0.15]</code> for <code>[Problem Solving, Coding, Communication, Verification]</code>:</p>
<ul>
<li><strong>Plain-language rule:</strong> your overall signal is a weighted blend of all four axes, <em>plus</em> a safety floor — if any single axis drops to or below <code>1.5</code> (a red flag or missing signal), strong code alone cannot rescue the round.</li>
<li><strong>Formula:</strong> <code>S = 0.35·s<sub>PS</sub> + 0.30·s<sub>Code</sub> + 0.20·s<sub>Comm</sub> + 0.15·s<sub>Test</sub></code>, with synthetic Hire condition <code>S ≥ 3.00</code> and <code>min(s) &gt; 1.50</code>.</li>
<li><strong>Small hand calculation on two contrasting profiles:</strong>
  <ul>
  <li><em>Profile A (Correct code, silent, no tests):</em> <code>s = [3.5, 3.5, 1.5, 1.5]</code> → <code>S = 0.35(3.5) + 0.30(3.5) + 0.20(1.5) + 0.15(1.5) = 1.225 + 1.050 + 0.300 + 0.225 = 2.80</code>, and <code>min = 1.5</code> → falls below Hire!</li>
  <li><em>Profile B (One small bug, self-caught &amp; fixed):</em> <code>s = [3.5, 3.0, 3.5, 4.0]</code> → <code>S = 0.35(3.5) + 0.30(3.0) + 0.20(3.5) + 0.15(4.0) = 1.225 + 0.900 + 0.700 + 0.600 = 3.425</code> (displayed as <code>3.42</code> under Python's round-half-to-even), and <code>min = 3.0</code> → clear Hire!</li>
  </ul>
</li>
<li><strong>Verify with <code>numpy</code> across 1,000 synthetic rounds</strong> (<code>.venv/bin/python chay/pvbt-2-3-cham-big-tech/01-signal-rubric-sim.py</code>, fixed <code>seed=42</code>):</li>
</ul>

<pre><code class="language-python"><span class="tok-comment"># 01-signal-rubric-sim.py</span>
<span class="tok-comment"># Synthetic teaching model (seed=42) - NOT any real company's internal scoring formula.</span>
<span class="tok-comment"># Illustrates how 4 signal axes combine into Hire/No-Hire, and why 1 self-caught small bug beats silent coding.</span>

import numpy as np

np.set_printoptions(precision=2, suppress=True)

<span class="tok-comment"># Illustrative weights: [Problem Solving, Coding, Communication, Verification]</span>
WEIGHTS = np.array([0.35, 0.30, 0.20, 0.15])
PASS_THRESHOLD = 3.00
RED_FLAG_FLOOR = 1.50

<span class="tok-comment"># --- Part A: Small hand-verified profiles (scale 1.0 -&gt; 4.0) ---</span>
profiles = [
    ("A. Dung nhung im lang, bo test", np.array([3.5, 3.5, 1.5, 1.5])),
    ("B. 1 loi nho, tu bat va sua ngay", np.array([3.5, 3.0, 3.5, 4.0])),
    ("C. 1 loi nho, giau / cho nhac", np.array([3.0, 2.5, 2.0, 1.5])),
    ("D. Sai huong phut 14, go lai kip", np.array([3.0, 3.0, 4.0, 3.5])),
]

print("=== PHAN A: TINH TAY DIEM TRONG SO 4 TRUC TIN HIEU (THANG 1.0 - 4.0) ===")
print("Trong so gia dinh: PS=0.35, Code=0.30, Comm=0.20, Test=0.15 | Nguong Hire &gt;= 3.00 &amp; min &gt; 1.50")
for name, scores in profiles:
    weighted = float(np.dot(scores, WEIGHTS))
    min_axis = float(np.min(scores))
    if weighted &gt;= PASS_THRESHOLD and min_axis &gt; RED_FLAG_FLOOR:
        verdict = "HIRE (du tin hieu)"
    elif weighted &gt;= 2.75 and min_axis &gt; RED_FLAG_FLOOR:
        verdict = "LEAN HIRE"
    else:
        verdict = "LEAN NO-HIRE / NO-HIRE (co truc co do hoac thieu tin hieu)"
    print(f"  {name:&lt;33} | diem={scores} -&gt; tong={weighted:.2f}, min={min_axis:.1f} -&gt; {verdict}")
print()

<span class="tok-comment"># --- Part B: 1,000 synthetic rounds (seed=42, hypothetical teaching assumptions) ---</span>
rng = np.random.default_rng(42)
n_rounds = 1000

def simulate_strategy(label, means, stds):
    samples = np.clip(rng.normal(means, stds, size=(n_rounds, 4)), 1.0, 4.0)
    totals = samples @ WEIGHTS
    mins = np.min(samples, axis=1)
    hire_mask = (totals &gt;= PASS_THRESHOLD) &amp; (mins &gt; RED_FLAG_FLOOR)
    lean_hire_mask = (~hire_mask) &amp; (totals &gt;= 2.75) &amp; (mins &gt; RED_FLAG_FLOOR)
    no_hire_mask = ~(hire_mask | lean_hire_mask)

    p_hire = float(np.mean(hire_mask) * 100.0)
    p_lean = float(np.mean(lean_hire_mask) * 100.0)
    p_no = float(np.mean(no_hire_mask) * 100.0)
    bar = "#" * int(round(p_hire / 2.5))
    print(f"{label:&lt;33} | Hire: {p_hire:5.1f}% | Lean Hire: {p_lean:5.1f}% | No-Hire: {p_no:5.1f}% | {bar}")

print("=== PHAN B: MO PHONG 1.000 VONG (SEED=42, MO HINH GIA DINH) ===")
simulate_strategy("A. Code nhanh, im lang, bo test", [3.4, 3.4, 1.8, 1.7], [0.45, 0.45, 0.45, 0.45])
simulate_strategy("B. 1 loi nho, tu bat va sua gon", [3.3, 3.0, 3.4, 3.5], [0.45, 0.45, 0.40, 0.40])
simulate_strategy("C. 1 loi nho, de nguoi cham chi", [3.0, 2.5, 2.3, 1.9], [0.45, 0.45, 0.45, 0.45])
simulate_strategy("D. Sai huong giua vong -&gt; go kip", [3.0, 2.9, 3.6, 3.3], [0.45, 0.45, 0.40, 0.40])</code></pre>

<div class="out">=== PHAN A: TINH TAY DIEM TRONG SO 4 TRUC TIN HIEU (THANG 1.0 - 4.0) ===
Trong so gia dinh: PS=0.35, Code=0.30, Comm=0.20, Test=0.15 | Nguong Hire &gt;= 3.00 &amp; min &gt; 1.50
  A. Dung nhung im lang, bo test    | diem=[3.5 3.5 1.5 1.5] -&gt; tong=2.80, min=1.5 -&gt; LEAN NO-HIRE / NO-HIRE (co truc co do hoac thieu tin hieu)
  B. 1 loi nho, tu bat va sua ngay  | diem=[3.5 3.  3.5 4. ] -&gt; tong=3.42, min=3.0 -&gt; HIRE (du tin hieu)
  C. 1 loi nho, giau / cho nhac     | diem=[3.  2.5 2.  1.5] -&gt; tong=2.42, min=1.5 -&gt; LEAN NO-HIRE / NO-HIRE (co truc co do hoac thieu tin hieu)
  D. Sai huong phut 14, go lai kip  | diem=[3.  3.  4.  3.5] -&gt; tong=3.27, min=3.0 -&gt; HIRE (du tin hieu)

=== PHAN B: MO PHONG 1.000 VONG (SEED=42, MO HINH GIA DINH) ===
A. Code nhanh, im lang, bo test   | Hire:  15.1% | Lean Hire:  22.6% | No-Hire:  62.3% | ######
B. 1 loi nho, tu bat va sua gon   | Hire:  88.2% | Lean Hire:  10.8% | No-Hire:   1.0% | ###################################
C. 1 loi nho, de nguoi cham chi   | Hire:   3.3% | Lean Hire:  14.2% | No-Hire:  82.5% | #
D. Sai huong giua vong -&gt; go kip  | Hire:  70.3% | Lean Hire:  25.1% | No-Hire:   4.6% | ############################</div>

<p>Read that ASCII chart (deterministic output on macOS arm64, Python 3.14.6, numpy 2.5.2, <code>seed=42</code>; synthetic teaching model). Under these assumptions, coding fast in silence with no self-testing fails <code>62.3%</code> of rounds, while making one small bug and leaving it for the interviewer to point out fails <code>82.5%</code>. By contrast, making that exact same small bug and <strong>catching and repairing it yourself</strong> clears the Hire bar in <code>88.2%</code> of rounds — and even recovering cleanly from a mid-round wrong turn clears Hire in <code>70.3%</code> of rounds.</p>

<h4>Step-by-step live example: turning a real LabFlow bug into positive Verification signal (Python)</h4>
<p>Here is what a "small recoverable bug" looks like in real code. Suppose the interviewer gives you a <strong>LabFlow</strong> room-booking problem: <em>"Given unsorted room reservations <code>bookings = [(start, end), ...]</code> and lab opening hours <code>[open_min, close_min]</code>, return the earliest minute where we can fit a continuous slot of length <code>duration</code>, or <code>-1</code> if none exists."</em></p>

<p>Under clock pressure, even strong candidates often write the right <code>O(n log n)</code> sort-and-sweep skeleton, yet slip on two tiny lines: (1) forgetting to check the free gap between <code>open_min</code> and the first booking, and (2) writing <code>cur_end = end</code> instead of <code>cur_end = max(cur_end, end)</code> when one reservation is nested inside a longer one like <code>(80, 100)</code> inside <code>(60, 180)</code>. Run <code>02-labflow-slot-bug-recovery.py</code> to see both bugs fail immediately on tiny hand-traceable inputs, and watch how the clean fix passes 9 boundary assertions, 300 randomized oracle comparisons, and 100,000 dense bookings:</p>

<pre><code class="language-python"><span class="tok-comment"># 02-labflow-slot-bug-recovery.py</span>
<span class="tok-comment"># LabFlow problem: Find the earliest free slot of length &gt;= duration within [open_min, close_min]</span>
<span class="tok-comment"># from an unsorted list of bookings [(start, end), ...].</span>
<span class="tok-comment"># Shows 2 classic small bugs under time pressure and the clean O(n log n) fix + oracle check.</span>

import random
import time


def find_earliest_slot_buggy(bookings, open_min, close_min, duration):
    """First draft with two classic small boundary slips."""
    if duration &lt;= 0:
        return open_min
    if not bookings:
        return open_min if close_min - open_min &gt;= duration else -1

    sorted_b = sorted(bookings)
    <span class="tok-comment"># BUG 1: forgot to check the gap from open_min to sorted_b[0][0]!</span>
    cur_end = sorted_b[0][1]
    for start, end in sorted_b[1:]:
        if start - cur_end &gt;= duration:
            return cur_end
        <span class="tok-comment"># BUG 2: overwrote cur_end = end instead of max(cur_end, end) -&gt; fails on nested intervals!</span>
        cur_end = end
    if close_min - cur_end &gt;= duration:
        return cur_end
    return -1


def find_earliest_slot_fixed(bookings, open_min, close_min, duration):
    """Clean fix: clamp bookings to [open_min, close_min], sort, sweep with cur_end = max(cur_end, end).
    Complexity: O(n log n) time, O(n) space for the clamped list.
    """
    if duration &lt;= 0:
        return open_min if open_min &lt;= close_min else -1
    if close_min - open_min &lt; duration:
        return -1

    clamped = []
    for start, end in bookings:
        s = max(start, open_min)
        e = min(end, close_min)
        if s &lt; e:
            clamped.append((s, e))

    clamped.sort()
    cur_end = open_min
    for start, end in clamped:
        if start - cur_end &gt;= duration:
            return cur_end
        if end &gt; cur_end:
            cur_end = end

    if close_min - cur_end &gt;= duration:
        return cur_end
    return -1


def oracle_minute_grid(bookings, open_min, close_min, duration):
    """Slow brute-force minute-by-minute oracle for differential testing on small schedules."""
    if duration &lt;= 0:
        return open_min if open_min &lt;= close_min else -1
    span = close_min - open_min
    if span &lt; duration:
        return -1
    busy = [False] * span
    for start, end in bookings:
        s = max(start, open_min)
        e = min(end, close_min)
        for t in range(s, e):
            busy[t - open_min] = True
    free_run = 0
    for idx, is_busy in enumerate(busy):
        if not is_busy:
            free_run += 1
            if free_run == duration:
                return open_min + idx - duration + 1
        else:
            free_run = 0
    return -1


<span class="tok-comment"># --- Part 1: Two tiny boundary inputs expose both slips immediately ---</span>
nested_case = [(60, 180), (80, 100), (150, 200)]
buggy_nested = find_earliest_slot_buggy(nested_case, 60, 240, 30)
fixed_nested = find_earliest_slot_fixed(nested_case, 60, 240, 30)
print(f"Ca lich long nhau [(60,180), (80,100), (150,200)], open=60, close=240, dur=30:")
print(f"  Ban loi tra ve : {buggy_nested} (SAI - bi danh lua boi [80,100], cho rang 100..150 trong!)")
print(f"  Ban sua tra ve : {fixed_nested} (DUNG - chi trong tu phut 200..240)")

morning_gap_case = [(120, 180), (180, 240)]
buggy_morning = find_earliest_slot_buggy(morning_gap_case, 60, 240, 45)
fixed_morning = find_earliest_slot_fixed(morning_gap_case, 60, 240, 45)
print(f"Ca khoang trong dau ngay [(120,180), (180,240)], open=60, close=240, dur=45:")
print(f"  Ban loi tra ve : {buggy_morning} (SAI - quen khoang 60..120 truoc lich dau tien!)")
print(f"  Ban sua tra ve : {fixed_morning} (DUNG - dat duoc ngay tu phut 60)")

<span class="tok-comment"># --- Part 2: 9 mandatory boundary tests ---</span>
assert find_earliest_slot_fixed([], 480, 1080, 60) == 480
assert find_earliest_slot_fixed([], 480, 500, 60) == -1
assert find_earliest_slot_fixed([(480, 1080)], 480, 1080, 1) == -1
assert find_earliest_slot_fixed([(540, 600)], 480, 1080, 60) == 480
assert find_earliest_slot_fixed([(540, 600)], 480, 1080, 61) == 600
assert find_earliest_slot_fixed(nested_case, 60, 240, 30) == 200
assert find_earliest_slot_fixed([(0, 100), (200, 500)], 60, 240, 100) == 100
assert find_earliest_slot_fixed([(60, 90), (90, 120), (120, 180)], 60, 240, 60) == 180
assert find_earliest_slot_fixed([(60, 60), (90, 90)], 60, 120, 30) == 60
print("OK 9/9 (Python LabFlow slot - tat ca test bien deu xanh)")

<span class="tok-comment"># --- Part 3: Differential testing against minute-grid oracle (300 random cases, seed=42) ---</span>
rng = random.Random(42)
for case_idx in range(300):
    open_m = rng.randint(0, 20)
    close_m = open_m + rng.randint(5, 80)
    dur = rng.randint(1, 25)
    m = rng.randint(0, 12)
    b = []
    for _ in range(m):
        s = rng.randint(open_m - 10, close_m + 5)
        e = s + rng.randint(0, 35)
        b.append((s, e))
    got = find_earliest_slot_fixed(b, open_m, close_m, dur)
    exp = oracle_minute_grid(b, open_m, close_m, dur)
    assert got == exp, f"Lech o case {case_idx}: got={got}, exp={exp}, b={b}"
print("Oracle 300/300 (khop tuyet doi voi trong tai tung phut)")

<span class="tok-comment"># --- Part 4: Single-run benchmark on 100,000 dense synthetic bookings (seed=42) ---</span>
n = 100_000
large_bookings = []
for i in range(n):
    s = rng.randint(0, 500_000)
    e = s + rng.randint(25, 200)
    large_bookings.append((s, e))

t0 = time.perf_counter()
ans = find_earliest_slot_fixed(large_bookings, 0, 600_000, 90)
elapsed_ms = (time.perf_counter() - t0) * 1000.0
print(f"Benchmark Python slot: n={n} lich -&gt; slot som nhat={ans} trong {elapsed_ms:.2f} ms")</code></pre>

<div class="out">Ca lich long nhau [(60,180), (80,100), (150,200)], open=60, close=240, dur=30:
  Ban loi tra ve : 100 (SAI - bi danh lua boi [80,100], cho rang 100..150 trong!)
  Ban sua tra ve : 200 (DUNG - chi trong tu phut 200..240)
Ca khoang trong dau ngay [(120,180), (180,240)], open=60, close=240, dur=45:
  Ban loi tra ve : -1 (SAI - quen khoang 60..120 truoc lich dau tien!)
  Ban sua tra ve : 60 (DUNG - dat duoc ngay tu phut 60)
OK 9/9 (Python LabFlow slot - tat ca test bien deu xanh)
Oracle 300/300 (khop tuyet doi voi trong tai tung phut)
Benchmark Python slot: n=100000 lich -&gt; slot som nhat=500181 trong 71.90 ms</div>

<p><em>Measurement note:</em> single run on the authoring machine (macOS arm64, Python 3.14.6) — your machine will produce different milliseconds. Notice what an interviewer writes when you catch that <code>cur_end = end</code> slip during your own dry-run: <em>"Candidate tested a nested booking <code>(80, 100)</code> inside <code>(60, 180)</code> unprompted, immediately spotted that <code>cur_end</code> moved backward, corrected it to track the running maximum, and re-verified. Strong verification signal."</em> One small bug just turned into a strength.</p>

<h3>4. Recovering after a wrong turn mid-round: the 4-step Stop–Name–Salvage–Pivot playbook</h3>
<p>Catching a 1-line bug is one thing. What if it is <strong>minute 14</strong>, you have already written 15 lines of code, and you suddenly realize your <em>entire algorithm</em> is wrong? This is the moment where strong candidates often collapse — not because of the mistake itself, but because of the <strong>sunk-cost trap</strong>: they feel too invested in the code on screen and spend the next 15 minutes stapling ugly <code>if</code> statements onto a broken idea.</p>

<p><strong>Everyday analogy:</strong> imagine <strong>taking the wrong highway exit</strong>. If you spot the mistake at kilometer 5 and take the very next turnaround, you lose 8 minutes and still make your meeting. If you refuse to admit the mistake and keep speeding forward hoping the highway bends back by itself, you guarantee missing the meeting altogether.</p>

<p>Use this exact 4-step recovery sequence (under 2 minutes total) the moment you spot a broken approach:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · 15s</span><span class="lz-t">Stop typing (Cut losses)</span><span class="lz-d">Hands off the keyboard immediately. Say calmly: "Wait — let me pause. I see a counterexample that breaks this greedy rule."</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · 30s</span><span class="lz-t">Name the broken assumption</span><span class="lz-d">Write a 3–4 element counterexample on screen and name the exact invariant that failed. This turns panic into crisp Problem Solving signal.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · 30s</span><span class="lz-t">Salvage reusable pieces</span><span class="lz-d">Keep input validation, helper signatures, and clean variable names so you do not start from a blank screen.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · 60s</span><span class="lz-t">Pivot &amp; scope remaining time</span><span class="lz-d">Propose the corrected algorithm + Big-O, check the clock, and agree with the interviewer on implementing the core cleanly before testing.</span></div>
</div>

<h4>Step-by-step pivot in Node.js: when greedy sorting by end time breaks on LabFlow room allocation</h4>
<p>Suppose the interviewer escalates your LabFlow prompt: <em>"Now you manage multiple identical lab rooms. Given <code>bookings = [[start, end], ...]</code> and a mandatory cleaning/calibration <code>buffer</code> minutes after every session (so a room becomes free again at <code>end + buffer</code>), return the <strong>minimum number of rooms</strong> needed to serve all bookings."</em></p>

<p>At minute 10, many candidates confuse this with "maximum non-overlapping meetings" and sort by end time while tracking only a single <code>lastReady</code> marker. At minute 14, you test four tiny bookings: <code>[[0,10], [5,15], [12,20], [16,25]]</code> with <code>buffer = 0</code>. Room 1 runs <code>[0,10]</code> then <code>[12,20]</code>; Room 2 runs <code>[5,15]</code> then <code>[16,25]</code> — only <strong>2 rooms</strong> are needed, yet the broken single-marker greedy reports <strong>3</strong> because it forgot that Room 2 freed up at minute 15!</p>

<p>Instead of patching the broken loop, you execute Stop–Name–Salvage–Pivot: name the 4-booking counterexample, pivot to a <strong>Sweep Line</strong> (<code>+1</code> event at <code>start</code>, <code>-1</code> event at <code>end + buffer</code>, sorting <code>-1</code> before <code>+1</code> on ties so a freed room can be reused immediately), and deliver a clean <code>O(n log n)</code> solution in JavaScript (Node.js):</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-labflow-rooms-pivot.mjs</span>
<span class="tok-comment">// LabFlow problem (Node.js): Minimum lab rooms needed given bookings [[start, end], ...] and cleaning buffer.</span>
<span class="tok-comment">// Shows a realistic mid-round wrong turn (single-marker greedy) broken by a 4-booking counterexample,</span>
<span class="tok-comment">// followed by a clean pivot to Sweep Line in O(n log n) time, O(n) space.</span>

import assert from 'node:assert/strict';

<span class="tok-comment">// --- Wrong approach at minute 10 (tracks only one lastReady timestamp) ---</span>
function minRoomsWrongGreedy(bookings, buffer = 0) {
  if (bookings.length === 0) return 0;
  const sorted = [...bookings].sort((a, b) =&gt; a[1] - b[1] || a[0] - b[0]);
  let rooms = 1;
  let lastReady = sorted[0][1] + buffer;
  for (let i = 1; i &lt; sorted.length; i += 1) {
    const [start, end] = sorted[i];
    if (start &lt; lastReady) {
      rooms += 1; <span class="tok-comment">// BUG: keeps adding rooms without freeing finished rooms!</span>
    } else {
      lastReady = end + buffer;
    }
  }
  return rooms;
}

<span class="tok-comment">// --- Clean Sweep Line after Stop-Name-Salvage-Pivot ---</span>
function minLabRoomsNeeded(bookings, buffer = 0) {
  if (buffer &lt; 0) throw new Error('Thoi gian don phong buffer khong duoc am');
  const events = [];
  for (const [start, end] of bookings) {
    if (start &gt; end) throw new Error('Gio bat dau khong duoc lon hon gio ket thuc');
    if (start === end) continue; <span class="tok-comment">// zero-length slot occupies no room</span>
    events.push([start, 1]);              <span class="tok-comment">// +1 room when session starts</span>
    events.push([end + buffer, -1]);      <span class="tok-comment">// -1 room once cleaning finishes</span>
  }
  <span class="tok-comment">// Tie-break: release room (-1) BEFORE acquiring room (+1) at the same timestamp</span>
  events.sort((a, b) =&gt; a[0] - b[0] || a[1] - b[1]);

  let active = 0;
  let maxRooms = 0;
  for (const [, delta] of events) {
    active += delta;
    if (active &gt; maxRooms) maxRooms = active;
  }
  return maxRooms;
}

<span class="tok-comment">// --- O(n^2) brute-force oracle checking active rooms at every start timestamp ---</span>
function oracleMinRooms(bookings, buffer = 0) {
  const valid = bookings.filter(([s, e]) =&gt; s &lt; e);
  let best = 0;
  for (const [t] of valid) {
    let count = 0;
    for (const [s, e] of valid) {
      if (s &lt;= t &amp;&amp; t &lt; e + buffer) count += 1;
    }
    if (count &gt; best) best = count;
  }
  return best;
}

<span class="tok-comment">// --- Part 1: 4-booking counterexample breaks the wrong greedy at minute 14 ---</span>
const counterExample = [[0, 10], [5, 15], [12, 20], [16, 25]];
console.log('Phan vi du pivot: [[0,10], [5,15], [12,20], [16,25]], buffer=0');
console.log(&#96;  Huong tham lam sai tra ve : &#36;{minRoomsWrongGreedy(counterExample, 0)} phong (SAI - quen tra phong [5,15] luc phut 15!)&#96;);
console.log(&#96;  Sweep Line sau pivot      : &#36;{minLabRoomsNeeded(counterExample, 0)} phong (DUNG - chi can 2 phong)&#96;);

<span class="tok-comment">// --- Part 2: 9 mandatory boundary tests ---</span>
assert.equal(minLabRoomsNeeded([], 10), 0);
assert.equal(minLabRoomsNeeded([[60, 60]], 10), 0);
assert.equal(minLabRoomsNeeded([[60, 120]], 15), 1);
assert.equal(minLabRoomsNeeded([[60, 120], [120, 180]], 0), 1);
assert.equal(minLabRoomsNeeded([[60, 120], [120, 180]], 15), 2);
assert.equal(minLabRoomsNeeded([[60, 120], [135, 180]], 15), 1);
assert.equal(minLabRoomsNeeded(counterExample, 0), 2);
assert.equal(minLabRoomsNeeded([[0, 100], [10, 20], [30, 40], [50, 60]], 0), 2);
assert.equal(minLabRoomsNeeded([[10, 50], [10, 50], [10, 50]], 5), 3);
console.log('OK 9/9 (Node.js LabFlow rooms - tat ca test bien deu xanh)');

<span class="tok-comment">// --- Part 3: Differential testing across 200 random schedules (LCG seed=42) ---</span>
let state = 42;
function nextInt(min, max) {
  state = (Math.imul(state, 1664525) + 1013904223) &gt;&gt;&gt; 0;
  return min + ((state &gt;&gt;&gt; 8) % (max - min + 1));
}

for (let t = 0; t &lt; 200; t += 1) {
  const m = nextInt(0, 25);
  const buf = nextInt(0, 15);
  const list = [];
  for (let i = 0; i &lt; m; i += 1) {
    const s = nextInt(0, 120);
    const e = s + nextInt(0, 40);
    list.push([s, e]);
  }
  const got = minLabRoomsNeeded(list, buf);
  const exp = oracleMinRooms(list, buf);
  assert.equal(got, exp, &#96;Lech o test &#36;{t}: got=&#36;{got}, exp=&#36;{exp}&#96;);
}
console.log('Oracle 200/200 (khop tuyet doi voi trong tai O(n^2))');

<span class="tok-comment">// --- Part 4: Single-run benchmark on 100,000 synthetic bookings ---</span>
const n = 100_000;
const large = new Array(n);
for (let i = 0; i &lt; n; i += 1) {
  const s = nextInt(0, 1_000_000);
  const e = s + nextInt(15, 240);
  large[i] = [s, e];
}
const t0 = performance.now();
const peakRooms = minLabRoomsNeeded(large, 15);
const elapsedMs = performance.now() - t0;
console.log(&#96;Benchmark Node.js rooms: n=&#36;{n} lich, buffer=15p -&gt; can toi thieu &#36;{peakRooms} phong trong &#36;{elapsedMs.toFixed(2)} ms&#96;);</code></pre>

<div class="out">Phan vi du pivot: [[0,10], [5,15], [12,20], [16,25]], buffer=0
  Huong tham lam sai tra ve : 3 phong (SAI - quen tra phong [5,15] luc phut 15!)
  Sweep Line sau pivot      : 2 phong (DUNG - chi can 2 phong)
OK 9/9 (Node.js LabFlow rooms - tat ca test bien deu xanh)
Oracle 200/200 (khop tuyet doi voi trong tai O(n^2))
Benchmark Node.js rooms: n=100000 lich, buffer=15p -&gt; can toi thieu 35 phong trong 78.93 ms</div>

<p><em>Measurement note:</em> single run on the authoring machine (macOS arm64, Node.js 26.8.1) — your machine will differ. Notice the exact phrasing you can say aloud in English when pivoting (we practice English recovery phrases in full in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-2-lam-ro">Lesson 8.2</a>): <em>"Hold on — my single-pointer greedy fails on <code>[[0,10],[5,15],[12,20],[16,25]]</code> because it forgets Room 2 finishes at 15. Instead of tracking one timestamp, let me pivot to a Sweep Line of <code>+1</code> start and <code>-1</code> end-plus-buffer events in <code>O(n log n)</code>, reusing my validation block."</em> That single sentence shows composure, analytical precision, and engineering maturity.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — trying to "rescue" a broken algorithm with endless <code>if</code> patches past minute 25.</strong> Every patch you bolt onto a flawed invariant creates two new edge-case holes and signals poor engineering judgment. Interviewers far prefer a candidate who stops cleanly, explains why Approach A fails, pivots to Approach B, and writes clean code — even if they finish with only two minutes left for testing.</p></div>

<h4>Self-audit your timed practice like a packet reviewer (Python)</h4>
<p>After every timed session on <code>/codelab</code> or in a mock loop (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-1-mock-coding">Lesson 11.1</a>), do not grade yourself with a vague "I solved it." Log observable signals using <code>04-rubric-self-audit.py</code> so you immediately see which axis has <strong>No Signal</strong> or a <strong>Red Flag</strong>:</p>

<pre><code class="language-python"><span class="tok-comment"># 04-rubric-self-audit.py</span>
<span class="tok-comment"># Self-audit tool after each timed coding practice session (illustrative teaching rubric).</span>
<span class="tok-comment"># Turns vague feelings ("felt okay") into concrete 4-axis packet evidence.</span>

from dataclasses import dataclass


@dataclass
class CodingSessionLog:
    label: str
    asked_constraints: bool
    stated_brute_force_and_bigo: bool
    optimal_reached: bool
    hints_needed: int
    pivoted_cleanly_after_wrong_turn: bool
    clean_helper_and_names: bool
    explained_decisions_aloud: bool
    bugs_self_caught: int
    bugs_interviewer_caught: int
    ran_edge_cases_proactively: bool
    minutes_used: int


def evaluate_packet(log):
    notes = []

    <span class="tok-comment"># 1. Problem Solving (1..4)</span>
    ps = 2.0
    if log.asked_constraints:
        ps += 0.5
    if log.stated_brute_force_and_bigo:
        ps += 0.5
    if log.optimal_reached:
        ps += 1.0
    elif log.pivoted_cleanly_after_wrong_turn:
        ps += 0.5
    ps -= 0.35 * max(0, log.hints_needed - 1)
    ps = max(1.0, min(4.0, ps))

    <span class="tok-comment"># 2. Coding (1..4)</span>
    code = 2.5
    if log.clean_helper_and_names:
        code += 0.8
    if log.optimal_reached:
        code += 0.5
    code -= 0.4 * log.bugs_interviewer_caught
    code -= 0.1 * log.bugs_self_caught  <span class="tok-comment"># Tiny deduction when you catch your own slip</span>
    code = max(1.0, min(4.0, code))

    <span class="tok-comment"># 3. Communication (1..4)</span>
    comm = 1.5
    if log.asked_constraints:
        comm += 0.7
    if log.explained_decisions_aloud:
        comm += 1.3
    if log.pivoted_cleanly_after_wrong_turn:
        comm += 0.5
    comm = max(1.0, min(4.0, comm))

    <span class="tok-comment"># 4. Testing / Verification (1..4)</span>
    test = 1.5
    if log.ran_edge_cases_proactively:
        test += 1.5
    if log.bugs_self_caught &gt; 0:
        test += 0.8  <span class="tok-comment"># Self-catching your own bug is strong positive verification signal</span>
    test -= 0.7 * log.bugs_interviewer_caught
    test = max(1.0, min(4.0, test))

    if not log.explained_decisions_aloud:
        notes.append("THIEU TIN HIEU (No Signal) o Giao tiep: nguoi doc phieu khong thay ly do chon thuat toan.")
    if log.bugs_self_caught &gt; 0 and log.bugs_interviewer_caught == 0:
        notes.append("DIEM CONG GO LOI: tu phat hien va sua loi bien truoc khi noi xong.")
    if log.bugs_interviewer_caught &gt; 0:
        notes.append("CO DO KIEM THU: bo sot loi de nguoi phong van phai chi ra.")
    if log.pivoted_cleanly_after_wrong_turn:
        notes.append("GO LAI TOT: dung huong sai dung luc va chuyen huong co ly le.")

    avg = 0.35 * ps + 0.30 * code + 0.20 * comm + 0.15 * test
    min_score = min(ps, code, comm, test)
    if avg &gt;= 3.4 and min_score &gt;= 3.0:
        band = "Strong Hire (tin hieu manh deu)"
    elif avg &gt;= 3.0 and min_score &gt;= 2.2:
        band = "Hire (du bang chung tuyen)"
    elif avg &gt;= 2.7 and min_score &gt;= 2.0:
        band = "Lean Hire (can bo sung them bang chung o vong khac)"
    else:
        band = "Lean No-Hire / No-Hire (co truc yeu hoac thieu tin hieu)"

    return {
        "PS": round(ps, 2),
        "Code": round(code, 2),
        "Comm": round(comm, 2),
        "Test": round(test, 2),
        "Weighted": round(avg, 2),
        "Band": band,
        "Notes": notes,
    }


sessions = [
    CodingSessionLog(
        label="Buoi 1 - Code dung trong im lang, khong tu test",
        asked_constraints=False,
        stated_brute_force_and_bigo=False,
        optimal_reached=True,
        hints_needed=0,
        pivoted_cleanly_after_wrong_turn=False,
        clean_helper_and_names=True,
        explained_decisions_aloud=False,
        bugs_self_caught=0,
        bugs_interviewer_caught=1,
        ran_edge_cases_proactively=False,
        minutes_used=28,
    ),
    CodingSessionLog(
        label="Buoi 2 - Loi nho cur_end=end, tu dry-run va sua",
        asked_constraints=True,
        stated_brute_force_and_bigo=True,
        optimal_reached=True,
        hints_needed=1,
        pivoted_cleanly_after_wrong_turn=False,
        clean_helper_and_names=True,
        explained_decisions_aloud=True,
        bugs_self_caught=1,
        bugs_interviewer_caught=0,
        ran_edge_cases_proactively=True,
        minutes_used=34,
    ),
    CodingSessionLog(
        label="Buoi 3 - Sai huong phut 14 -&gt; pivot sang Sweep Line",
        asked_constraints=True,
        stated_brute_force_and_bigo=True,
        optimal_reached=True,
        hints_needed=1,
        pivoted_cleanly_after_wrong_turn=True,
        clean_helper_and_names=True,
        explained_decisions_aloud=True,
        bugs_self_caught=1,
        bugs_interviewer_caught=0,
        ran_edge_cases_proactively=True,
        minutes_used=38,
    ),
]

print("=== PHIEU TU CHAM TIN HIEU (MO HINH GIA DINH DE LUYEN TAP) ===")
for s in sessions:
    res = evaluate_packet(s)
    print(f"&#92;n[{s.label}] ({s.minutes_used} phut)")
    print(f"  PS={res['PS']:.2f} | Code={res['Code']:.2f} | Comm={res['Comm']:.2f} | Test={res['Test']:.2f} -&gt; Tong={res['Weighted']:.2f}")
    print(f"  Muc tin hieu: {res['Band']}")
    for n in res["Notes"]:
        print(f"  - {n}")</code></pre>

<div class="out">=== PHIEU TU CHAM TIN HIEU (MO HINH GIA DINH DE LUYEN TAP) ===

[Buoi 1 - Code dung trong im lang, khong tu test] (28 phut)
  PS=3.00 | Code=3.40 | Comm=1.50 | Test=1.00 -&gt; Tong=2.52
  Muc tin hieu: Lean No-Hire / No-Hire (co truc yeu hoac thieu tin hieu)
  - THIEU TIN HIEU (No Signal) o Giao tiep: nguoi doc phieu khong thay ly do chon thuat toan.
  - CO DO KIEM THU: bo sot loi de nguoi phong van phai chi ra.

[Buoi 2 - Loi nho cur_end=end, tu dry-run va sua] (34 phut)
  PS=4.00 | Code=3.70 | Comm=3.50 | Test=3.80 -&gt; Tong=3.78
  Muc tin hieu: Strong Hire (tin hieu manh deu)
  - DIEM CONG GO LOI: tu phat hien va sua loi bien truoc khi noi xong.

[Buoi 3 - Sai huong phut 14 -&gt; pivot sang Sweep Line] (38 phut)
  PS=4.00 | Code=3.70 | Comm=4.00 | Test=3.80 -&gt; Tong=3.88
  Muc tin hieu: Strong Hire (tin hieu manh deu)
  - DIEM CONG GO LOI: tu phat hien va sua loi bien truoc khi noi xong.
  - GO LAI TOT: dung huong sai dung luc va chuyen huong co ly le.</div>

<h3>5. "What if…?" scenarios, real-world outages, and anti-cheating reality</h3>
<p>Before you step into a real loop, pressure-test three common "What if…?" moments:</p>
<ul>
<li><strong>What if the interviewer spots a bug before you do?</strong> Do <em>not</em> argue or freeze. Acknowledge it cleanly ("Good catch — on nested bookings, <code>cur_end</code> moves backward"), trace why it happens on that exact case, fix it, and immediately check if the same assumption exists anywhere else in the function. Taking feedback quickly preserves strong Communication and Collaboration signal.</li>
<li><strong>What if you realize at minute 32 that your working code is <code>O(n²)</code> and you do not have time to rewrite it cleanly?</strong> Stop editing working code blindly. Clearly state the exact optimal data structure (e.g., "Sorting events gives <code>O(n log n)</code>"), sketch the key 5–6 line loop transition or helper signature cleanly, and ask: "We have 4 minutes left — would you prefer I write the <code>O(n log n)</code> core now or verify edge cases on what we have?" Letting the interviewer steer the last minutes keeps Problem Solving signal alive.</li>
<li><strong>What if one coding round out of a 4–5 round onsite loop felt shaky?</strong> Reset completely during the break before the next round. Because each interviewer submits feedback independently before seeing anyone else's notes (see <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-2-amazon">Lesson 1.2</a> and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-3-google">Lesson 1.3</a>), one Lean Hire or slightly bumpy coding round can often be balanced by strong signal in your other coding, design, and behavioral rounds — <em>unless</em> you let frustration from Round 1 ruin Round 2.</li>
</ul>

<div class="callout danger"><p><strong>Adversarial angle — faking signals with hidden AI or memorized scripts backfires fast:</strong> some candidates try to bypass the coding bar using hidden AI overlays or by reciting memorized solutions verbatim. Big-tech interviewers are specifically trained to probe signal depth: they mutate one constraint mid-round ("what if <code>buffer</code> varies per room?"), ask why you rejected an alternative structure, and watch how you hand-trace a custom counterexample. When a candidate outputs flawless code yet cannot trace line 12 or explain a basic trade-off, the packet records an integrity / lack-of-signal red flag and the hiring process stops immediately. <strong>How to use AI honestly while practicing:</strong> solve the problem completely on your own under a timer first, then paste your code and spoken summary into an AI assistant and ask it to grade you strictly on the 4 axes (Problem Solving, Coding, Communication, Verification) and invent two adversarial edge cases.</p></div>

<p><strong>Real-world engineering lessons (named incidents with sources) on why verification and clean pivots matter:</strong></p>
<ul>
<li><strong>GitLab.com database outage (31/01/2017 — official postmortem on <a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">about.gitlab.com</a>):</strong> while fighting heavy database load late at night, an exhausted engineer ran a directory-removal command on the wrong server (the primary database instead of the lagging replica) and halted immediately upon realizing it. GitLab did not hide the error — they stopped, named the exact root cause transparently in a public postmortem, and rebuilt safeguards around backups and command verification. That same engineering discipline — <em>spot the mistake, stop immediately, state the root cause, and verify the recovery</em> — is the exact reason big-tech coding rubrics reward calm self-recovery over brittle perfection.</li>
</ul>

<div class="note-ct"><strong>Sample incidents from <code>notes.example</code> that mirror these two coding-rubric lessons:</strong> on <strong>23/01/2026</strong> and <strong>26/01/2026</strong>, two auto-deploy workflows triggered on push to <code>main</code> raced each other — causing 500 feed errors and an <code>Exited (137)</code> container crash. Instead of piling hacks onto auto-deploy-on-push, the team stopped, cut losses, and pivoted to one manual sequential deploy script (the production equivalent of Stop–Name–Salvage–Pivot). Later, on <strong>02/05/2026</strong>, local dev/test runs accidentally used live R2 credentials and real email settings, leaving 64 test files on the production bucket and sending real test emails outward — leading to mandatory storage/email sandboxes in non-production environments. Skipping self-verification costs real money in production, which is why Verification is its own axis on a big-tech scorecard.</div>

<p>Want to deepen your systematic testing and debugging muscles alongside coding practice? Explore <a href="/courses/testing">Testing</a>, <a href="/courses/debug-co-phuong-phap">Debugging Methodically</a>, and the <a href="/roadmap/dsa">DSA Roadmap</a> / <a href="/roadmap/leetcode">LeetCode Roadmap</a>. Next in this chapter, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-4-dang-khac">Lesson 2.4</a> covers non-standard technical rounds (debugging unfamiliar codebases, code review, concurrency, and pair programming), and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-5-ke-hoach-luyen">Lesson 2.5</a> turns everything into a weekly timed practice schedule with an error log.</p>

<h3>How it works in industry</h3>
<p>Right after your 45-minute coding call ends, the interviewer typically has to submit <strong>independent structured written feedback</strong> promptly under each company's internal deadline — <em>before</em> reading what other interviewers wrote, so independent signals are not biased by groupthink. Inside that form, vague praise like "nice candidate, solved the problem" gets pushed back by hiring committees or Bar Raisers. Interviewers must attach <strong>concrete evidence</strong>: the exact prompt and follow-up asked, the code you wrote, how much hinting you needed, which edge cases you caught unprompted, and a clear recommendation aligned to the target level (intern, new grad, or mid-level). During the debrief or Hiring Committee review, decision makers look across the <em>entire loop</em> for consistent evidence — which is why one clean, well-communicated recovery in Round 2 carries real weight alongside your other rounds.</p>

<h3>What interviewers will ask</h3>
<p>These four live-round probes test your signal quality directly across career levels — practice answering calmly without rushing:</p>

<ol>
<li><strong>Intern / OJT level (Outsourcing firm → Big-Tech Intern):</strong> <em>"Your code works on the sample input I gave you. Are you ready to say you're done?"</em>
  <ul>
  <li><strong>Sample short answer:</strong> "Not yet — before calling it done, I want to hand-trace three boundary cases: an empty booking list, a booking longer than the open window, and two nested bookings where one finishes inside the other, then confirm time and space complexity."</li>
  <li><strong>Follow-up "why" probe:</strong> "Why did you pick nested bookings specifically instead of another random normal schedule?" (Answer: because my loop updates <code>cur_end</code>, and nested bookings directly attack the monotonicity assumption of that single line.)</li>
  <li><strong>Common mistake:</strong> saying "Yes, it works!" immediately and hoping the interviewer does not think of an edge case.</li>
  </ul>
</li>
<li><strong>Fresher / New Grad level (e.g., Entry-Level SWE / Amazon SDE I):</strong> <em>"Look closely at line <code>cur_end = end</code> in your sweep loop. Does that invariant always hold?"</em>
  <ul>
  <li><strong>Sample short answer:</strong> "Good catch — no, it breaks if a shorter interval like <code>(80, 100)</code> sits inside <code>(60, 180)</code>, because <code>cur_end</code> would jump backward to 100 and report a fake gap. It must be <code>cur_end = max(cur_end, end)</code> so <code>cur_end</code> tracks the farthest covered minute so far."</li>
  <li><strong>Follow-up "why" probe:</strong> "Could sorting by end time instead of start time prevent that bug?" (Explain why sorting by start time is still required to guarantee no earlier gap is missed.)</li>
  <li><strong>Common mistake:</strong> freezing, apologizing repeatedly, or changing the line randomly without explaining <em>why</em> the invariant broke.</li>
  </ul>
</li>
<li><strong>1–2 years experience (Mid-level / Shopee, Grab):</strong> <em>"We just added a 15-minute cleaning buffer and 100,000 daily bookings. Your current greedy tracks one timestamp — how do you recover?"</em>
  <ul>
  <li><strong>Sample short answer:</strong> "Let me pause and cut losses here. On <code>[[0,10],[5,15],[12,20],[16,25]]</code>, tracking one timestamp misses that Room 2 freed up at 15 and overcounts 3 rooms instead of 2. I will pivot to a Sweep Line of <code>(start, +1)</code> and <code>(end + buffer, -1)</code> events sorted with <code>-1</code> before <code>+1</code> on ties — <code>O(n log n)</code> time and <code>O(n)</code> space — reusing my input validation."</li>
  <li><strong>Follow-up "why" probe:</strong> "Why sort <code>-1</code> before <code>+1</code> on ties, and how would a Min-Heap compare here?" (Answer: releasing before acquiring lets a room freed at minute 135 serve a 135 booking; a Min-Heap of end-plus-buffer times also runs in <code>O(n log n)</code> and is better if you need to return <em>which specific room ID</em> each booking gets.)</li>
  <li><strong>Common mistake:</strong> trying to patch the broken single-marker loop with extra variables until time runs out.</li>
  </ul>
</li>
<li><strong>3+ years experience (e.g., Mid-Level SWE / Amazon SDE II):</strong> <em>"If this allocator runs inside a real multi-user LabFlow API, what else breaks beyond Big-O?"</em>
  <ul>
  <li><strong>Sample short answer:</strong> "Two concurrent booking requests reading the same free slot can double-book unless we enforce concurrency control (for example, a PostgreSQL exclusion constraint or transactional lock on the room row). We also need timezone normalization in UTC, strict input clamping, and differential/property tests in CI so boundary regressions cannot reach production."</li>
  <li><strong>Follow-up "why" probe:</strong> "How would you test that concurrency guarantee without flaky sleeps in CI?" (Mention deterministic transaction interleaving or database unique/exclusion constraints verified by concurrent integration tests.)</li>
  <li><strong>Common mistake:</strong> reciting Big-O again without connecting the algorithm to real database concurrency and production testability.</li>
  </ul>
</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run the synthetic 4-axis scorecard model: <code>.venv/bin/python chay/pvbt-2-3-cham-big-tech/01-signal-rubric-sim.py</code>. Then edit profile <code>B</code> (<code>[3.5, 3.0, 3.5, 4.0]</code>) in <code>profiles</code> on your own scratch copy: drop Communication from <code>3.5</code> to <code>1.5</code> while keeping Problem Solving at <code>3.5</code> (or even raising it to <code>4.0</code>) to see that the <code>min &lt;= 1.5</code> safety floor still pulls the verdict down to No-Hire even though the weighted total stays above <code>3.00</code>.</li>
<li>Run <code>.venv/bin/python chay/pvbt-2-3-cham-big-tech/02-labflow-slot-bug-recovery.py</code> and verify you see both buggy outputs (<code>100</code> and <code>-1</code>), <code>OK 9/9</code>, and <code>Oracle 300/300</code>. Add one new assertion for bookings completely outside <code>[open_min, close_min]</code> (e.g., <code>[(0, 30), (300, 400)]</code> with <code>open_min=60, close_min=240</code>) and re-run.</li>
<li>Run <code>node chay/pvbt-2-3-cham-big-tech/03-labflow-rooms-pivot.mjs</code> to observe the 4-booking counterexample breaking <code>minRoomsWrongGreedy</code> (<code>3</code> vs <code>2</code>), <code>OK 9/9</code>, and <code>Oracle 200/200</code>. Then practice saying the 4-step Stop–Name–Salvage–Pivot script aloud in under 60 seconds.</li>
<li>Pick one Medium interval problem on <code>/codelab</code>, solve it under a 30-minute timer while recording your voice, then add a 4th <code>CodingSessionLog</code> entry to <code>chay/pvbt-2-3-cham-big-tech/04-rubric-self-audit.py</code> with your honest results and run it to inspect your own packet notes.</li>
</ol>
<p><strong>Done when:</strong> all four scripts execute cleanly with <code>OK 9/9</code>, <code>Oracle 300/300</code>, and <code>Oracle 200/200</code>; your new out-of-hours assertion passes; and <code>04-rubric-self-audit.py</code> prints an honest 4-axis report for your own timed session.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Signal (Tín hiệu)</span><span class="v">Concrete, observable evidence of a skill recorded in the interview packet (what you said, wrote, or caught) — not an interviewer's vague impression.</span></div>
<div class="kv"><span class="k">No Signal (Thiếu tín hiệu)</span><span class="v">Missing evidence on a rubric axis (for example, solving silently without testing), which hiring panels treat cautiously rather than assuming competence.</span></div>
<div class="kv"><span class="k">Rubric (Phiếu chấm tiêu chí)</span><span class="v">Structured evaluation grid (typically Problem Solving, Coding, Communication, Verification) used to score candidates consistently against a role's bar.</span></div>
<div class="kv"><span class="k">Hire / No-Hire Bar (Ngưỡng tuyển)</span><span class="v">The target level of consistent multi-axis evidence required across an interview loop to extend an offer at a specific level.</span></div>
<div class="kv"><span class="k">Debrief / Hiring Committee (Buổi tổng hợp / Hội đồng tuyển dụng)</span><span class="v">The post-loop review where independent interviewer scorecards are combined to make the final hiring decision.</span></div>
<div class="kv"><span class="k">Recoverable Slip (Lỗi cục bộ sửa nhanh)</span><span class="v">A small implementation bug (such as an off-by-one or missing <code>max()</code>) that you catch and fix cleanly during self-testing without failing the round.</span></div>
<div class="kv"><span class="k">Sunk-Cost Trap (Bẫy chi phí chìm)</span><span class="v">Refusing to abandon a broken algorithm mid-round because you already spent 10–15 minutes coding it, wasting the rest of the clock on patches.</span></div>
<div class="kv"><span class="k">Mid-Round Pivot (Đổi hướng giữa vòng)</span><span class="v">Stopping a flawed approach cleanly, naming the counterexample, salvaging valid helpers, and switching to the right algorithm with remaining time scoped.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Chapter 10 of <a href="/courses/dsa-interview">Coding Interview Prep</a> trains your on-stage habits; big tech translates those habits into <strong>written evidence</strong> inside a structured scorecard read by people who were not in the room.</li>
<li>Every coding round is evaluated across four core axes — <strong>Problem Solving, Coding, Communication, and Verification</strong> — and solving silently without tests creates dangerous "No Signal" gaps.</li>
<li>One small, local bug rarely fails a round; <strong>catching and repairing it calmly during your own dry-run</strong> actively builds positive Verification signal, whereas hiding bugs or waiting for the interviewer to find them hurts heavily.</li>
<li>When your core approach breaks mid-round, avoid the sunk-cost trap and execute <strong>Stop → Name → Salvage → Pivot</strong> in under two minutes using a small counterexample.</li>
<li>Never fake signals with hidden AI or memorized scripts — probing follow-ups expose missing understanding immediately; use AI honestly after solo timed practice to audit your 4-axis packet.</li>
<li>Treat each round in a loop independently: audit every timed practice session with concrete signals (<code>04-rubric-self-audit.py</code>) and reset your mindset between rounds.</li>
</ul>

<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How we hire</span><span class="lc-sub">Official overview of structured interviews, consistent evaluation criteria, and independent review by a hiring committee.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — SDE II Interview Prep</span><span class="lc-sub">Official coding preparation guide emphasizing problem decomposition, maintainable code, complexity analysis, and testing.</span></span>
</a>
<a class="link-card" href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Careers — SWE Onsite Prep</span><span class="lc-sub">Meta's page about its software engineer onsite, with a link to the full interview guide.</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring tips</span><span class="lc-sub">Official advice on articulating thought processes, collaborating with interviewers, and recovering cleanly when stuck.</span></span>
</a>
<a class="link-card" href="https://www.techinterviewhandbook.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Tech Interview Handbook</span><span class="lc-sub">Practical engineering handbook detailing coding interview rubrics, signal categories, and mock-interview self-evaluation.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem of database outage of January 31, 2017</span><span class="lc-sub">Official incident postmortem illustrating transparent root-cause naming, halting bad actions immediately, and verification safeguards.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.3 · Big tech chấm vòng coding thế nào</span>
<h2>Big tech chấm bằng chứng quan sát được trên phiếu chấm — không chấm sự hoàn hảo, và không chấm code "Accepted" trong im lặng</h2>
<p class="lead">Bạn đã học cách nói lời giải thành tiếng, viết code sạch dưới áp lực và tự chạy tay kiểm thử ca biên ở khoá <a href="/courses/dsa-interview">Coding Interview Prep</a>. Bài này đưa bạn bước sang <strong>phía bên kia bàn phỏng vấn</strong>: người phỏng vấn big tech thật sự ghi gì vào phiếu chấm có cấu trúc (structured scorecard) sau khi buổi 45 phút khép lại, bốn trục tín hiệu ghép thành mức Hire / No-Hire ra sao, vì sao một lỗi nhỏ do chính bạn tự bắt hầu như không bao giờ đánh trượt, và cách cắt lỗ — gỡ lại bình tĩnh khi nhận ra mình đi nhầm hướng ngay giữa vòng.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<h3>1. Từ thói quen trên sân sang phiếu chấm bên kia bàn</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-1-noi">Coding Interview Prep 10.1 — Nói lời giải</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-2-code-sach">10.2 — Code sạch dưới áp lực</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-3-test">10.3 — Tự test code của mình</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-4-online">10.4 — Bài test online (OA)</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-7-2-live-coding">IT Interview Prep 7.2 — Code trực tiếp và lập trình cặp</a>: 30 câu nói theo pha, tách hàm phụ khi code vội, bảng vết chạy tay ca biên, khuôn đọc stdin/stdout và cách xin gợi ý. Bài này không dạy lại những thói quen đó; toàn bộ dung lượng tập trung vào cách big tech biến những hành vi quan sát được thành phiếu chấm tuyển dụng.</p></div>

<p><strong>Liên tưởng đời thường:</strong> vòng coding ở big tech giống <strong>một phiên xét xử mà hội đồng chỉ chấm dựa trên biên bản vật chứng</strong>. Hội đồng tuyển dụng (hiring committee) hay buổi họp tổng hợp (debrief) không ngồi cùng phòng với bạn. Họ không đọc được suy nghĩ trong đầu bạn, cũng không thấy vẻ tự tin trên gương mặt bạn. Thứ duy nhất họ đọc là <strong>hồ sơ nhận xét (feedback packet)</strong> mà người phỏng vấn viết nộp lại. Mọi phép tối ưu hay ho bạn nghĩ thầm trong đầu, hay mọi ca biên bạn nhẩm trong bụng mà không nói ra thành tiếng, đều không có mặt trong biên bản. Với người ra quyết định, sự giỏi thầm lặng hiện lên là <strong>Thiếu tín hiệu (No Signal)</strong> chứ không phải điểm cộng ngầm.</p>

<p>Đặt cạnh nhau, đây là cách các thói quen bạn rèn ở Chương 10 khoá <a href="/courses/dsa-interview">Coding Interview Prep</a> biến thành dòng chữ bằng chứng trên phiếu chấm big tech:</p>

<table>
<thead>
<tr><th>Thói quen ở Coding Interview Prep Ch10 (Bạn làm trên sân)</th><th>Bằng chứng trên phiếu chấm Big Tech (Hội đồng đọc)</th><th>Vì sao nó đổi kết quả tuyển dụng</th></tr>
</thead>
<tbody>
<tr><td>Hỏi ràng buộc &amp; nêu cách vét cạn trước (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-1-noi">DSA 10.1</a>)</td><td><strong>Tín hiệu Giải quyết vấn đề (Problem Solving):</strong> "Ứng viên hỏi rõ lịch có lồng nhau không, loại vét cạn <code>O(n²)</code> và chứng minh hướng sắp xếp <code>O(n log n)</code>."</td><td>Chứng minh bạn suy luận từ ràng buộc thật chứ không học vẹt khung bài.</td></tr>
<tr><td>Đặt tên rõ, tách hàm phụ, chặn đầu (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-2-code-sach">DSA 10.2</a>)</td><td><strong>Tín hiệu Code (Coding):</strong> "Code chia khối gọn, đúng thói quen ngôn ngữ, dễ đọc từng dòng, không rối cờ trạng thái."</td><td>Cho thấy bạn viết được mã bảo trì được khi chạy deadline thật ở công ty.</td></tr>
<tr><td>Nói rõ quyết định thay vì gõ im lặng (<a href="/courses/interview-prep/learn?lessonSlug=pv-7-2-live-coding">IP 7.2</a>)</td><td><strong>Tín hiệu Giao tiếp (Communication):</strong> "Nói rõ lý do đánh đổi, tiếp thu 1 gợi ý nhỏ rất nhanh và giữ nhịp kiểm tra gọn."</td><td>Tín hiệu mạnh rằng bạn hợp tác tốt khi review code và xử lý sự cố cùng đội.</td></tr>
<tr><td>Tự chạy tay ví dụ &amp; thử ca biên (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-3-test">DSA 10.3</a>)</td><td><strong>Tín hiệu Kiểm thử (Verification):</strong> "Chủ động thử ca lịch lồng nhau và mảng rỗng, tự bắt lỗi ghi đè <code>cur_end</code> không cần nhắc rồi sửa gọn."</td><td>Tách biệt kỹ sư tự kiểm chứng trước khi ship với người đẩy lỗi âm thầm lên production.</td></tr>
</tbody>
</table>

<h3>2. Phiếu chấm theo bốn trục tín hiệu: Giải quyết vấn đề, Code, Giao tiếp, Kiểm thử</h3>
<p>Các trang hướng dẫn phỏng vấn chính thức của nhiều hãng lớn — như <a href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">Google How we hire</a>, <a href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">Meta SWE Onsite Prep</a>, <a href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">Amazon SDE II Interview Prep</a> và <a href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">Microsoft Hiring tips</a> — đều nhấn mạnh <strong>phỏng vấn có cấu trúc (structured interview)</strong>: mọi ứng viên cho cùng vị trí được chấm theo cùng hệ tiêu chí thay vì cảm tính cá nhân. Tên biểu mẫu và trọng số nội bộ của mỗi công ty là riêng biệt và có thể đổi theo từng năm, nên hãy xem mô hình 4 trục dưới đây như khung chuẩn chung của ngành chứ không phải biểu mẫu mật của riêng một hãng nào:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Giải quyết vấn đề</span><span class="lz-v"><strong>Problem Solving:</strong> bóc tách đề còn mơ hồ, hỏi đúng ràng buộc, so sánh vét cạn với hướng tối ưu, phân tích chính xác Big-O thời gian/bộ nhớ và xoay xở hợp lý khi người chấm đổi yêu cầu.</span></div>
<div class="lz-layer"><span class="lz-k">2. Viết code</span><span class="lz-v"><strong>Coding:</strong> chuyển kế hoạch đã chốt thành code chạy đúng, sạch và dễ đọc bằng ngôn ngữ bạn chọn (Python, JavaScript/Node.js hoặc Java) — đặt tên rõ, chọn cấu trúc dữ liệu hợp lý, gõ trơn tru không vật lộn với cú pháp cơ bản.</span></div>
<div class="lz-layer"><span class="lz-k">3. Giao tiếp</span><span class="lz-v"><strong>Communication:</strong> làm cho mạch suy nghĩ nhìn thấy được theo thời gian thực: chốt yêu cầu trước khi gõ, giải thích <em>vì sao</em> giữ bất biến (invariant) đó, nghe kỹ gợi ý và tóm tắt đánh đổi ngắn gọn.</span></div>
<div class="lz-layer"><span class="lz-k">4. Kiểm thử &amp; Xác minh</span><span class="lz-v"><strong>Testing / Verification:</strong> coi bản nháp đầu tiên là chưa chứng minh cho tới khi tự kiểm chứng: chọn ca biên sắc bén (rỗng, 1 phần tử, khoảng lồng nhau/chạm nhau), chạy tay từng giá trị biến và sửa lỗi bình tĩnh trước khi nói "xong".</span></div>
</div>

<p>Để tự soi lại quá trình luyện của mình, hãy nhìn thật rõ ranh giới giữa <strong>Tín hiệu dương mạnh (Strong Signal)</strong> — thứ khiến người chấm sẵn sàng bảo vệ hồ sơ của bạn, <strong>Thiếu tín hiệu (Weak / No Signal)</strong> — khoảng trống khiến hội đồng bỏ phiếu dè dặt, và <strong>Cờ đỏ (Red Flag)</strong> — bằng chứng rủi ro kéo tụt cả vòng:</p>

<table>
<thead>
<tr><th>Trục tín hiệu</th><th>Tín hiệu dương mạnh (Ghi trong phiếu)</th><th>Thiếu tín hiệu / Mờ (Rủi ro cao)</th><th>Cờ đỏ (Kéo tụt vòng thi)</th></tr>
</thead>
<tbody>
<tr><td><strong>Giải quyết vấn đề</strong></td><td>Chỉ đúng điểm nghẽn, tính đúng Big-O, xử lý trơn tru câu hỏi đổi ràng buộc (follow-up).</td><td>Nhảy thẳng vào công thức chạy được nhưng không giải thích được vì sao cách khác sai (trông giống học thuộc).</td><td>Khăng khăng giữ cách <code>O(n²)</code> hoặc mẹo sai ngay cả khi đã có phản ví dụ chứng minh nó hỏng.</td></tr>
<tr><td><strong>Viết code</strong></td><td>Cấu trúc gọn, tách hàm phụ hợp lý, xử lý biên cẩn thận, chuyển ý tưởng sang code đều tay.</td><td>Chạy được ca thường, nhưng tên biến tối nghĩa và rẽ nhánh chồng chéo khiến người chấm khó kiểm đúng/sai.</td><td>Không chuyển nổi ý tưởng chính mình vừa đồng ý thành vòng lặp đúng; càng vá càng đẻ thêm lỗi dây chuyền.</td></tr>
<tr><td><strong>Giao tiếp</strong></td><td>Câu kiểm tra ngắn gọn; tiếp nhận gợi ý ngay và nói rõ nó đổi kế hoạch ở đâu.</td><td>Cắm đầu gõ im lặng suốt 15 phút rồi nói "em xong rồi" — để lại tờ giấy trắng về cách tư duy.</td><td>Ngắt lời người phỏng vấn, phớt lờ gợi ý rõ ràng hoặc tỏ thái độ phòng thủ khi bị hỏi lại.</td></tr>
<tr><td><strong>Kiểm thử</strong></td><td>Chọn đúng ca biên hiểm, dò tay theo giá trị biến thật, tự bắt và sửa lỗi của mình nhẹ nhàng.</td><td>Nói "em thấy ổn rồi" hoặc chỉ chạy lại đúng ví dụ dễ sẵn trong đề.</td><td>Khẳng định code hết lỗi trong khi lỗi sập rõ mồn một (mảng rỗng, lệch 1) nằm ngay trên màn hình; cố giấu lỗi vừa thấy.</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng "chỉ cần code chạy ra đáp án đúng là tự động được Hire".</strong> Trên máy chấm tự động, một đoạn code lộn xộn viết trong im lặng vẫn nhận chữ "Accepted" xanh lè. Nhưng trong vòng coding big tech do kỹ sư chấm, ra đúng đáp án mà không giải thích lý do và không tự kiểm ca biên sẽ để trống nửa phiếu chấm ("No Signal" ở Giao tiếp và Kiểm thử). Hội đồng tuyển dụng được huấn luyện coi việc thiếu tín hiệu là <em>chưa đủ bằng chứng để tuyển</em> — đặc biệt khi cân nhắc giữa ngưỡng new grad (mới ra trường) và mid-level (kỹ sư có kinh nghiệm).</p></div>

<h3>3. Thanh Hire/No-Hire và vì sao một lỗi nhỏ không đánh trượt</h3>
<p>Nhiều kỹ sư và ứng viên từng chia sẻ kinh nghiệm mô tả thanh đánh giá gồm 4 đến 5 nấc (thường gọi là <em>Strong No-Hire</em> — chắc chắn không tuyển, <em>Lean No-Hire</em> — nghiêng về không tuyển, <em>Lean Hire</em> — nghiêng về tuyển, <em>Hire</em> — tuyển, và <em>Strong Hire</em> — rất nên tuyển; hoặc các cách gọi tương tự như <em>Inclined / Not Inclined</em>). Xin lưu ý rõ: tên mức cụ thể và quy tắc quy đổi là quy định nội bộ từng hãng chứ không phải chuẩn công khai cố định — bạn luôn đối chiếu với trang tuyển dụng chính thức của hãng mình nộp. Dù vậy, hiểu bản chất thanh chấm nhiều nấc giúp gỡ bỏ nỗi sợ lớn nhất khi vào phòng thi: <strong>sợ rằng chỉ một lỗi nhỏ là trượt ngay lập tức</strong>.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Strong No-Hire / No-Hire — Lỗ hổng nền tảng hoặc cờ đỏ rõ</div><div class="lz-nsub">Không tới được hướng giải hợp lý dù đã có gợi ý sâu, không viết nổi logic cơ bản thành code, phớt lờ phản ví dụ hoặc dính dấu hiệu gian lận.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lean No-Hire — Thiếu tín hiệu hoặc để sót nhiều lỗi</div><div class="lz-nsub">Tìm ra hướng giải chậm, cần dẫn dắt liên tục, hoặc để lọt nhiều lỗi biên mà chỉ người phỏng vấn mới phát hiện ra.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lean Hire — Bằng chứng pha trộn, còn lấn cấn ở một trục</div><div class="lz-nsub">Giải quyết vấn đề và code ổn, có thể hơi thiếu giờ cho câu hỏi mở rộng hoặc cần thêm một cú hích — các vòng khác trong chuỗi loop sẽ quyết định.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Hire — Bằng chứng dương nhất quán trên cả bốn trục</div><div class="lz-nsub">Kế hoạch rõ, code tối ưu sạch, chủ động kiểm thử. <strong>Một lỗi nhỏ (như lệch 1 hay quên <code>max()</code>) mà chính bạn tự bắt và sửa gọn lúc chạy tay vẫn đứng vững ở mức này!</strong></div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Strong Hire — Trần năng lực cao kèm trình bày mạch lạc</div><div class="lz-nsub">Chủ động dẫn dắt cả buổi, code sạch cỡ production, xử lý mượt câu hỏi nâng độ khó và kiểm ca biên chủ động vẫn dư giờ.</div></div></div>
</div>

<p><strong>Liên tưởng đời thường:</strong> hãy nghĩ tới <strong>bài kiểm tra bay mô phỏng (flight simulator checkride)</strong> của phi công. Một đèn cảnh báo nhỏ bật lên khi hạ độ cao <em>không</em> đánh trượt phi công — thật ra giám khảo còn cố tình tạo tình huống trục trặc để xem cách xử lý. Nếu phi công phát hiện sớm, đọc đúng bảng kiểm, điều chỉnh độ cao bình tĩnh rồi hạ cánh êm, đó là bằng chứng đanh thép về năng lực buồng lái. Thứ đánh trượt ngay lập tức là lờ đi đèn cảnh báo hoặc cố giấu nó trước mặt cơ phó.</p>

<p>Vì sao big tech vạch ranh giới rất rõ giữa <strong>lỗi cục bộ sửa nhanh (recoverable slip)</strong> và <strong>lỗ hổng nền tảng (structural gap)</strong>? Bởi ngay cả kỹ sư dày dạn ở Google, Amazon hay Meta cũng có thể gõ nhầm dấu <code>&lt;</code> thành <code>&lt;=</code> trong bản nháp đầu tiên — thứ giữ cho hệ thống thật không sập chính là <strong>khả năng tự kiểm chứng và bình tĩnh sửa lỗi</strong>.</p>

<h4>Nhìn tận mắt cơ chế 4 trục tín hiệu (tính tay nhỏ + mô phỏng numpy)</h4>
<p>Để thấy rõ bằng con số vì sao "một lỗi nhỏ tự bắt" thắng áp đảo "code đúng trong im lặng", ta xây một <em>mô hình giảng dạy giả định</em> rất minh bạch (ghi rõ: đây là mô hình minh hoạ học tập, không phải công thức nội bộ của hãng nào). Giả sử mỗi trục trong 4 trục được chấm từ <code>1,0</code> tới <code>4,0</code> với bộ trọng số minh hoạ <code>w = [0,35; 0,30; 0,20; 0,15]</code> lần lượt cho <code>[Giải quyết vấn đề, Code, Giao tiếp, Kiểm thử]</code>:</p>
<ul>
<li><strong>Trực giác đời thường:</strong> tổng tín hiệu là trung bình có trọng số của cả 4 trục, <em>kèm một sàn an toàn</em> — hễ có bất kỳ trục nào tụt xuống mức <code>≤ 1,5</code> (cờ đỏ hoặc trống tín hiệu), thì riêng code giỏi cũng không kéo cả vòng lên mức Hire nổi.</li>
<li><strong>Công thức:</strong> <code>S = 0,35·s<sub>PS</sub> + 0,30·s<sub>Code</sub> + 0,20·s<sub>Comm</sub> + 0,15·s<sub>Test</sub></code>, với điều kiện giả định đạt Hire là <code>S ≥ 3,00</code> và <code>min(s) &gt; 1,50</code>.</li>
<li><strong>Ví dụ số nhỏ tính tay trên hai hồ sơ đối lập:</strong>
  <ul>
  <li><em>Hồ sơ A (Code đúng nhưng im lặng, bỏ test):</em> <code>s = [3,5; 3,5; 1,5; 1,5]</code> → <code>S = 0,35(3,5) + 0,30(3,5) + 0,20(1,5) + 0,15(1,5) = 1,225 + 1,050 + 0,300 + 0,225 = 2,80</code> và <code>min = 1,5</code> → rớt dưới ngưỡng Hire!</li>
  <li><em>Hồ sơ B (1 lỗi nhỏ nhưng tự bắt &amp; sửa ngay):</em> <code>s = [3,5; 3,0; 3,5; 4,0]</code> → <code>S = 0,35(3,5) + 0,30(3,0) + 0,20(3,5) + 0,15(4,0) = 1,225 + 0,900 + 0,700 + 0,600 = 3,425</code> (in 2 chữ số thập phân theo quy tắc làm tròn chẵn của Python ra <code>3.42</code>) và <code>min = 3,0</code> → vững vàng mức Hire!</li>
  </ul>
</li>
<li><strong>Kiểm chứng bằng <code>numpy</code> trên 1.000 vòng phỏng vấn tổng hợp</strong> (<code>.venv/bin/python chay/pvbt-2-3-cham-big-tech/01-signal-rubric-sim.py</code>, cố định <code>seed=42</code>):</li>
</ul>

<pre><code class="language-python"><span class="tok-comment"># 01-signal-rubric-sim.py</span>
<span class="tok-comment"># Mo hinh giang day gia dinh (du lieu tong hop, seed=42) - KHONG phai cong thuc cham that cua cong ty nao.</span>
<span class="tok-comment"># Minh hoa cach 4 truc tin hieu (Problem Solving, Coding, Communication, Verification) ket hop thanh muc Hire/No-Hire,</span>
<span class="tok-comment"># va vi sao 1 loi nho TU BAT DUOC khong danh truot, con "lam dung trong im lang" lai thieu tin hieu.</span>

import numpy as np

np.set_printoptions(precision=2, suppress=True)

<span class="tok-comment"># Trong so gia dinh cho 4 truc tin hieu: [Problem Solving, Coding, Communication, Verification]</span>
WEIGHTS = np.array([0.35, 0.30, 0.20, 0.15])
PASS_THRESHOLD = 3.00
RED_FLAG_FLOOR = 1.50

<span class="tok-comment"># --- Phan A: Vi du tinh tay nho tren 4 ho so ung vien mau (thang 1.0 -&gt; 4.0) ---</span>
profiles = [
    ("A. Dung nhung im lang, bo test", np.array([3.5, 3.5, 1.5, 1.5])),
    ("B. 1 loi nho, tu bat va sua ngay", np.array([3.5, 3.0, 3.5, 4.0])),
    ("C. 1 loi nho, giau / cho nhac", np.array([3.0, 2.5, 2.0, 1.5])),
    ("D. Sai huong phut 14, go lai kip", np.array([3.0, 3.0, 4.0, 3.5])),
]

print("=== PHAN A: TINH TAY DIEM TRONG SO 4 TRUC TIN HIEU (THANG 1.0 - 4.0) ===")
print("Trong so gia dinh: PS=0.35, Code=0.30, Comm=0.20, Test=0.15 | Nguong Hire &gt;= 3.00 &amp; min &gt; 1.50")
for name, scores in profiles:
    weighted = float(np.dot(scores, WEIGHTS))
    min_axis = float(np.min(scores))
    if weighted &gt;= PASS_THRESHOLD and min_axis &gt; RED_FLAG_FLOOR:
        verdict = "HIRE (du tin hieu)"
    elif weighted &gt;= 2.75 and min_axis &gt; RED_FLAG_FLOOR:
        verdict = "LEAN HIRE"
    else:
        verdict = "LEAN NO-HIRE / NO-HIRE (co truc co do hoac thieu tin hieu)"
    print(f"  {name:&lt;33} | diem={scores} -&gt; tong={weighted:.2f}, min={min_axis:.1f} -&gt; {verdict}")
print()

<span class="tok-comment"># --- Phan B: Mo phong 1.000 vong phong van tong hop (seed=42, du lieu gia dinh) ---</span>
rng = np.random.default_rng(42)
n_rounds = 1000

def simulate_strategy(label, means, stds):
    samples = np.clip(rng.normal(means, stds, size=(n_rounds, 4)), 1.0, 4.0)
    totals = samples @ WEIGHTS
    mins = np.min(samples, axis=1)
    hire_mask = (totals &gt;= PASS_THRESHOLD) &amp; (mins &gt; RED_FLAG_FLOOR)
    lean_hire_mask = (~hire_mask) &amp; (totals &gt;= 2.75) &amp; (mins &gt; RED_FLAG_FLOOR)
    no_hire_mask = ~(hire_mask | lean_hire_mask)

    p_hire = float(np.mean(hire_mask) * 100.0)
    p_lean = float(np.mean(lean_hire_mask) * 100.0)
    p_no = float(np.mean(no_hire_mask) * 100.0)
    bar = "#" * int(round(p_hire / 2.5))
    print(f"{label:&lt;33} | Hire: {p_hire:5.1f}% | Lean Hire: {p_lean:5.1f}% | No-Hire: {p_no:5.1f}% | {bar}")

print("=== PHAN B: MO PHONG 1.000 VONG (SEED=42, MO HINH GIA DINH) ===")
simulate_strategy("A. Code nhanh, im lang, bo test", [3.4, 3.4, 1.8, 1.7], [0.45, 0.45, 0.45, 0.45])
simulate_strategy("B. 1 loi nho, tu bat va sua gon", [3.3, 3.0, 3.4, 3.5], [0.45, 0.45, 0.40, 0.40])
simulate_strategy("C. 1 loi nho, de nguoi cham chi", [3.0, 2.5, 2.3, 1.9], [0.45, 0.45, 0.45, 0.45])
simulate_strategy("D. Sai huong giua vong -&gt; go kip", [3.0, 2.9, 3.6, 3.3], [0.45, 0.45, 0.40, 0.40])</code></pre>

<div class="out">=== PHAN A: TINH TAY DIEM TRONG SO 4 TRUC TIN HIEU (THANG 1.0 - 4.0) ===
Trong so gia dinh: PS=0.35, Code=0.30, Comm=0.20, Test=0.15 | Nguong Hire &gt;= 3.00 &amp; min &gt; 1.50
  A. Dung nhung im lang, bo test    | diem=[3.5 3.5 1.5 1.5] -&gt; tong=2.80, min=1.5 -&gt; LEAN NO-HIRE / NO-HIRE (co truc co do hoac thieu tin hieu)
  B. 1 loi nho, tu bat va sua ngay  | diem=[3.5 3.  3.5 4. ] -&gt; tong=3.42, min=3.0 -&gt; HIRE (du tin hieu)
  C. 1 loi nho, giau / cho nhac     | diem=[3.  2.5 2.  1.5] -&gt; tong=2.42, min=1.5 -&gt; LEAN NO-HIRE / NO-HIRE (co truc co do hoac thieu tin hieu)
  D. Sai huong phut 14, go lai kip  | diem=[3.  3.  4.  3.5] -&gt; tong=3.27, min=3.0 -&gt; HIRE (du tin hieu)

=== PHAN B: MO PHONG 1.000 VONG (SEED=42, MO HINH GIA DINH) ===
A. Code nhanh, im lang, bo test   | Hire:  15.1% | Lean Hire:  22.6% | No-Hire:  62.3% | ######
B. 1 loi nho, tu bat va sua gon   | Hire:  88.2% | Lean Hire:  10.8% | No-Hire:   1.0% | ###################################
C. 1 loi nho, de nguoi cham chi   | Hire:   3.3% | Lean Hire:  14.2% | No-Hire:  82.5% | #
D. Sai huong giua vong -&gt; go kip  | Hire:  70.3% | Lean Hire:  25.1% | No-Hire:   4.6% | ############################</div>

<p>Nhìn biểu đồ chữ ASCII đó (chạy thật trên máy soạn macOS arm64, Python 3.14.6, numpy 2.5.2, cố định <code>seed=42</code>; mô hình giảng dạy giả định). Dưới các giả định này, code nhanh trong im lặng và bỏ bước tự test bị trượt tới <code>62,3%</code> số vòng, còn dính một lỗi nhỏ mà để người phỏng vấn phải chỉ ra bị trượt tới <code>82,5%</code>. Ngược lại, dính đúng lỗi nhỏ đó nhưng <strong>chính bạn tự phát hiện và sửa gọn</strong> lại đạt mức Hire tới <code>88,2%</code> — thậm chí đi sai hướng giữa vòng mà gỡ lại đúng cách vẫn đạt Hire <code>70,3%</code> số vòng.</p>

<h4>Chạy thử từng bước: biến một lỗi nhỏ trên bài đặt phòng LabFlow thành điểm cộng Kiểm thử (Python)</h4>
<p>Một "lỗi nhỏ không đánh trượt" trong code thật trông như thế nào? Giả sử người phỏng vấn giao bài gắn với <strong>LabFlow</strong>: <em>"Cho danh sách lịch đặt một phòng lab chưa sắp xếp <code>bookings = [(start, end), ...]</code> và giờ mở cửa <code>[open_min, close_min]</code>, hãy trả về phút sớm nhất có thể đặt một ca liên tục dài tối thiểu <code>duration</code> phút, hoặc trả <code>-1</code> nếu không còn chỗ."</em></p>

<p>Dưới áp lực đồng hồ, rất nhiều ứng viên viết đúng ngay bộ khung sắp xếp + quét <code>O(n log n)</code>, nhưng sơ ý đúng 2 dòng nhỏ: (1) quên kiểm tra khoảng trống từ <code>open_min</code> tới lịch đầu tiên, và (2) gán <code>cur_end = end</code> thay vì <code>cur_end = max(cur_end, end)</code> nên bị hỏng khi có một lịch ngắn nằm lọt thỏm trong lịch dài như <code>(80, 100)</code> nằm trong <code>(60, 180)</code>. Chạy <code>02-labflow-slot-bug-recovery.py</code> để thấy cả hai lỗi lộ ra ngay trên hai ví dụ cực nhỏ, rồi bản sửa vượt qua 9 test biên, 300 phép kiểm thử đối chiếu với trọng tài từng phút và benchmark 100.000 lịch dày đặc:</p>

<pre><code class="language-python"><span class="tok-comment"># 02-labflow-slot-bug-recovery.py</span>
<span class="tok-comment"># Bai toan LabFlow: Tim khoang trong SOM NHAT dai it nhat duration phut trong khung gio [open_min, close_min]</span>
<span class="tok-comment"># cho mot phong lab tu danh sach cac lich dat chua sap xep bookings = [(start, end), ...].</span>
<span class="tok-comment"># Minh hoa 2 loi nho dien hinh khi code voi duoi ap luc gio va ban sua O(n log n) + kiem thu doi chieu.</span>

import random
import time


def find_earliest_slot_buggy(bookings, open_min, close_min, duration):
    """Ban co 2 loi nho dien hinh khi code voi duoi ap luc gio."""
    if duration &lt;= 0:
        return open_min
    if not bookings:
        return open_min if close_min - open_min &gt;= duration else -1

    sorted_b = sorted(bookings)
    <span class="tok-comment"># LOI 1: quen kiem tra khoang trong tu open_min toi lich dau tien!</span>
    cur_end = sorted_b[0][1]
    for start, end in sorted_b[1:]:
        if start - cur_end &gt;= duration:
            return cur_end
        <span class="tok-comment"># LOI 2: gan cur_end = end thay vi max(cur_end, end) -&gt; hong khi lich sau nam gon trong lich truoc!</span>
        cur_end = end
    if close_min - cur_end &gt;= duration:
        return cur_end
    return -1


def find_earliest_slot_fixed(bookings, open_min, close_min, duration):
    """Ban sach: kep lich vao [open_min, close_min], sap xep, quet khoang trong voi max(cur_end, end).
    Do phuc tap: O(n log n) thoi gian, O(n) bo nho cho danh sach da kep &amp; sap xep.
    """
    if duration &lt;= 0:
        return open_min if open_min &lt;= close_min else -1
    if close_min - open_min &lt; duration:
        return -1

    clamped = []
    for start, end in bookings:
        s = max(start, open_min)
        e = min(end, close_min)
        if s &lt; e:
            clamped.append((s, e))

    clamped.sort()
    cur_end = open_min
    for start, end in clamped:
        if start - cur_end &gt;= duration:
            return cur_end
        if end &gt; cur_end:
            cur_end = end

    if close_min - cur_end &gt;= duration:
        return cur_end
    return -1


def oracle_minute_grid(bookings, open_min, close_min, duration):
    """Trong tai vet can theo tung phut de kiem thu doi chieu tren khung gio nho."""
    if duration &lt;= 0:
        return open_min if open_min &lt;= close_min else -1
    span = close_min - open_min
    if span &lt; duration:
        return -1
    busy = [False] * span
    for start, end in bookings:
        s = max(start, open_min)
        e = min(end, close_min)
        for t in range(s, e):
            busy[t - open_min] = True
    free_run = 0
    for idx, is_busy in enumerate(busy):
        if not is_busy:
            free_run += 1
            if free_run == duration:
                return open_min + idx - duration + 1
        else:
            free_run = 0
    return -1


<span class="tok-comment"># --- Phan 1: Hai ca bien nho lo ngay 2 loi cua ban buggy ---</span>
nested_case = [(60, 180), (80, 100), (150, 200)]
buggy_nested = find_earliest_slot_buggy(nested_case, 60, 240, 30)
fixed_nested = find_earliest_slot_fixed(nested_case, 60, 240, 30)
print(f"Ca lich long nhau [(60,180), (80,100), (150,200)], open=60, close=240, dur=30:")
print(f"  Ban loi tra ve : {buggy_nested} (SAI - bi danh lua boi [80,100], cho rang 100..150 trong!)")
print(f"  Ban sua tra ve : {fixed_nested} (DUNG - chi trong tu phut 200..240)")

morning_gap_case = [(120, 180), (180, 240)]
buggy_morning = find_earliest_slot_buggy(morning_gap_case, 60, 240, 45)
fixed_morning = find_earliest_slot_fixed(morning_gap_case, 60, 240, 45)
print(f"Ca khoang trong dau ngay [(120,180), (180,240)], open=60, close=240, dur=45:")
print(f"  Ban loi tra ve : {buggy_morning} (SAI - quen khoang 60..120 truoc lich dau tien!)")
print(f"  Ban sua tra ve : {fixed_morning} (DUNG - dat duoc ngay tu phut 60)")

<span class="tok-comment"># --- Phan 2: 9 test bien bat buoc ---</span>
assert find_earliest_slot_fixed([], 480, 1080, 60) == 480
assert find_earliest_slot_fixed([], 480, 500, 60) == -1
assert find_earliest_slot_fixed([(480, 1080)], 480, 1080, 1) == -1
assert find_earliest_slot_fixed([(540, 600)], 480, 1080, 60) == 480
assert find_earliest_slot_fixed([(540, 600)], 480, 1080, 61) == 600
assert find_earliest_slot_fixed(nested_case, 60, 240, 30) == 200
assert find_earliest_slot_fixed([(0, 100), (200, 500)], 60, 240, 100) == 100
assert find_earliest_slot_fixed([(60, 90), (90, 120), (120, 180)], 60, 240, 60) == 180
assert find_earliest_slot_fixed([(60, 60), (90, 90)], 60, 120, 30) == 60
print("OK 9/9 (Python LabFlow slot - tat ca test bien deu xanh)")

<span class="tok-comment"># --- Phan 3: Kiem thu doi chieu (Differential testing) 300 bo ngau nhien (seed=42) ---</span>
rng = random.Random(42)
for case_idx in range(300):
    open_m = rng.randint(0, 20)
    close_m = open_m + rng.randint(5, 80)
    dur = rng.randint(1, 25)
    m = rng.randint(0, 12)
    b = []
    for _ in range(m):
        s = rng.randint(open_m - 10, close_m + 5)
        e = s + rng.randint(0, 35)
        b.append((s, e))
    got = find_earliest_slot_fixed(b, open_m, close_m, dur)
    exp = oracle_minute_grid(b, open_m, close_m, dur)
    assert got == exp, f"Lech o case {case_idx}: got={got}, exp={exp}, b={b}"
print("Oracle 300/300 (khop tuyet doi voi trong tai tung phut)")

<span class="tok-comment"># --- Phan 4: Do thoi gian tren 100.000 lich dat day dac tong hop (seed=42) ---</span>
n = 100_000
large_bookings = []
for i in range(n):
    s = rng.randint(0, 500_000)
    e = s + rng.randint(25, 200)
    large_bookings.append((s, e))

t0 = time.perf_counter()
ans = find_earliest_slot_fixed(large_bookings, 0, 600_000, 90)
elapsed_ms = (time.perf_counter() - t0) * 1000.0
print(f"Benchmark Python slot: n={n} lich -&gt; slot som nhat={ans} trong {elapsed_ms:.2f} ms")</code></pre>

<div class="out">Ca lich long nhau [(60,180), (80,100), (150,200)], open=60, close=240, dur=30:
  Ban loi tra ve : 100 (SAI - bi danh lua boi [80,100], cho rang 100..150 trong!)
  Ban sua tra ve : 200 (DUNG - chi trong tu phut 200..240)
Ca khoang trong dau ngay [(120,180), (180,240)], open=60, close=240, dur=45:
  Ban loi tra ve : -1 (SAI - quen khoang 60..120 truoc lich dau tien!)
  Ban sua tra ve : 60 (DUNG - dat duoc ngay tu phut 60)
OK 9/9 (Python LabFlow slot - tat ca test bien deu xanh)
Oracle 300/300 (khop tuyet doi voi trong tai tung phut)
Benchmark Python slot: n=100000 lich -&gt; slot som nhat=500181 trong 71.90 ms</div>

<p><em>Ghi chú số đo:</em> một lần chạy trên máy soạn (macOS arm64, Python 3.14.6) — máy bạn sẽ cho mili-giây khác. Hãy hình dung dòng ghi chú người phỏng vấn viết khi bạn tự phát hiện lỗi <code>cur_end = end</code> trong lượt chạy tay: <em>"Ứng viên chủ động thử ca lịch lồng nhau <code>(80, 100)</code> trong <code>(60, 180)</code> không cần nhắc, nhận ra ngay <code>cur_end</code> bị giật lùi, sửa thành giữ giá trị lớn nhất rồi dò lại. Tín hiệu kiểm thử rất mạnh."</em> Một lỗi nhỏ lập tức biến thành điểm cộng.</p>

<h3>4. Gỡ lại sau khi sai giữa vòng: khung 4 bước Cắt lỗ — Đổi hướng</h3>
<p>Sửa lỗi 1 dòng là chuyện dễ. Còn nếu đồng hồ đã sang <strong>phút thứ 14</strong>, trên màn hình đã có 15 dòng code và bạn chợt nhận ra <em>cả hướng thuật toán</em> của mình sai thì sao? Đây là khoảnh khắc khiến rất nhiều ứng viên giỏi sụp đổ — không phải vì chính sai lầm đó, mà vì <strong>bẫy chi phí chìm (sunk-cost trap)</strong>: tiếc công 12 phút vừa gõ nên cố chắp vá thêm đủ thứ câu lệnh <code>if</code> lên một ý tưởng đã hỏng từ gốc.</p>

<p><strong>Liên tưởng đời thường:</strong> giống <strong>đi nhầm lối rẽ trên đường cao tốc</strong>. Nếu nhận ra ở cây số thứ 5 rồi quay đầu ngay ở nút giao gần nhất, bạn chỉ mất thêm 8 phút và vẫn kịp cuộc hẹn. Còn nếu tiếc quãng đường đã đi mà cứ phóng thẳng hy vọng cao tốc tự vòng lại, bạn chắc chắn trễ giờ.</p>

<p>Hãy dùng đúng quy trình 4 bước gỡ lại này (gọn trong chưa đầy 2 phút) ngay khoảnh khắc nhận ra hướng đang gõ bị vỡ:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · 15 giây</span><span class="lz-t">Dừng gõ (Stop)</span><span class="lz-d">Nhấc tay khỏi bàn phím ngay. Nói bình tĩnh: "Cho em dừng một chút — em vừa thấy một phản ví dụ làm vỡ luật tham lam này."</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · 30 giây</span><span class="lz-t">Gọi tên giả định sai (Name)</span><span class="lz-d">Viết phản ví dụ 3–4 phần tử lên màn hình và chỉ rõ đúng bất biến nào bị vỡ. Pha hoảng loạn lập tức biến thành tín hiệu Giải quyết vấn đề sắc nét.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · 30 giây</span><span class="lz-t">Giữ phần dùng được (Salvage)</span><span class="lz-d">Giữ lại phần kiểm tra đầu vào, tên hàm và tên biến sạch để không phải gõ lại từ trang trắng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · 60 giây</span><span class="lz-t">Đổi hướng &amp; chốt phạm vi (Pivot)</span><span class="lz-d">Nêu thuật toán đúng + Big-O mới, liếc đồng hồ rồi thống nhất với người phỏng vấn viết gọn lõi thuật toán trước khi chạy test.</span></div>
</div>

<h4>Chạy thử từng bước bằng Node.js: gỡ lại khi hướng tham lam bị vỡ ở phút 14 trên bài chia phòng LabFlow</h4>
<p>Giả sử người phỏng vấn nâng đề LabFlow lên bài tiếp theo: <em>"Giờ phòng lab có nhiều phòng giống nhau. Cho danh sách <code>bookings = [[start, end], ...]</code> và thời gian dọn phòng/hiệu chuẩn bắt buộc <code>buffer</code> phút sau mỗi ca (phòng chỉ sẵn sàng lại từ <code>end + buffer</code>), tìm <strong>số phòng tối thiểu</strong> cần mở cùng lúc để phục vụ đủ mọi lịch đặt."</em></p>

<p>Ở phút thứ 10, rất nhiều người nhầm sang bài "chọn nhiều cuộc họp không trùng nhất" nên sắp xếp theo giờ kết thúc rồi chỉ giữ đúng một mốc <code>lastReady</code>. Tới phút 14, bạn thử nhanh 4 lịch nhỏ <code>[[0,10], [5,15], [12,20], [16,25]]</code> với <code>buffer = 0</code>: Phòng 1 chạy <code>[0,10]</code> rồi <code>[12,20]</code>; Phòng 2 chạy <code>[5,15]</code> rồi <code>[16,25]</code> — thực tế chỉ cần <strong>2 phòng</strong>, nhưng cách giữ một mốc <code>lastReady</code> lại báo <strong>3 phòng</strong> vì quên mất Phòng 2 đã rảnh từ phút 15!</p>

<p>Thay vì vá chắp vòng lặp hỏng, bạn thực hiện đúng 4 bước Dừng — Gọi tên — Giữ phần dùng được — Đổi hướng: trưng phản ví dụ 4 lịch, chuyển sang <strong>Sweep Line (quét sự kiện)</strong> (<code>+1</code> lúc <code>start</code>, <code>-1</code> lúc <code>end + buffer</code>, cùng mốc thời gian thì xử lý trả phòng <code>-1</code> trước nhận phòng <code>+1</code>), và hoàn tất lời giải <code>O(n log n)</code> sạch đẹp bằng JavaScript (Node.js):</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-labflow-rooms-pivot.mjs</span>
<span class="tok-comment">// Bai toan LabFlow (Node.js): Cho danh sach lich dat phong bookings = [[start, end], ...]</span>
<span class="tok-comment">// va thoi gian don phong/hieu chuan thiet bi buffer phut sau moi ca (phong chi dung lai tu end + buffer).</span>
<span class="tok-comment">// Tim SO PHONG LAB TOI THIEU can mo cung luc de phuc vu du moi lich dat.</span>

import assert from 'node:assert/strict';

<span class="tok-comment">// --- Huong SAI ma ung vien hay nham o phut 10 (chi giu dung 1 moc lastReady) ---</span>
function minRoomsWrongGreedy(bookings, buffer = 0) {
  if (bookings.length === 0) return 0;
  const sorted = [...bookings].sort((a, b) =&gt; a[1] - b[1] || a[0] - b[0]);
  let rooms = 1;
  let lastReady = sorted[0][1] + buffer;
  for (let i = 1; i &lt; sorted.length; i += 1) {
    const [start, end] = sorted[i];
    if (start &lt; lastReady) {
      rooms += 1; <span class="tok-comment">// SAI: tang phong mai ma khong giai phong nhung phong da xong!</span>
    } else {
      lastReady = end + buffer;
    }
  }
  return rooms;
}

<span class="tok-comment">// --- Huong DUNG sau khi dung lai, goi ten phan vi du va pivot sang Sweep Line ---</span>
function minLabRoomsNeeded(bookings, buffer = 0) {
  if (buffer &lt; 0) throw new Error('Thoi gian don phong buffer khong duoc am');
  const events = [];
  for (const [start, end] of bookings) {
    if (start &gt; end) throw new Error('Gio bat dau khong duoc lon hon gio ket thuc');
    if (start === end) continue; <span class="tok-comment">// lich 0 phut khong chiem phong</span>
    events.push([start, 1]);              <span class="tok-comment">// +1 phong khi bat dau ca</span>
    events.push([end + buffer, -1]);      <span class="tok-comment">// -1 phong khi don xong va san sang lai</span>
  }
  <span class="tok-comment">// Tai cung mot moc thoi gian: xu ly tra phong (-1) TRUOC nhan phong (+1)</span>
  events.sort((a, b) =&gt; a[0] - b[0] || a[1] - b[1]);

  let active = 0;
  let maxRooms = 0;
  for (const [, delta] of events) {
    active += delta;
    if (active &gt; maxRooms) maxRooms = active;
  }
  return maxRooms;
}

<span class="tok-comment">// --- Trong tai vet can O(n^2) kiem tra so phong dang ban tai moi moc start ---</span>
function oracleMinRooms(bookings, buffer = 0) {
  const valid = bookings.filter(([s, e]) =&gt; s &lt; e);
  let best = 0;
  for (const [t] of valid) {
    let count = 0;
    for (const [s, e] of valid) {
      if (s &lt;= t &amp;&amp; t &lt; e + buffer) count += 1;
    }
    if (count &gt; best) best = count;
  }
  return best;
}

<span class="tok-comment">// --- Phan 1: Phan vi du 4 lich dap vo huong sai o phut 14 ---</span>
const counterExample = [[0, 10], [5, 15], [12, 20], [16, 25]];
console.log('Phan vi du pivot: [[0,10], [5,15], [12,20], [16,25]], buffer=0');
console.log(&#96;  Huong tham lam sai tra ve : &#36;{minRoomsWrongGreedy(counterExample, 0)} phong (SAI - quen tra phong [5,15] luc phut 15!)&#96;);
console.log(&#96;  Sweep Line sau pivot      : &#36;{minLabRoomsNeeded(counterExample, 0)} phong (DUNG - chi can 2 phong)&#96;);

<span class="tok-comment">// --- Phan 2: 9 test bien bat buoc ---</span>
assert.equal(minLabRoomsNeeded([], 10), 0);
assert.equal(minLabRoomsNeeded([[60, 60]], 10), 0);
assert.equal(minLabRoomsNeeded([[60, 120]], 15), 1);
assert.equal(minLabRoomsNeeded([[60, 120], [120, 180]], 0), 1);
assert.equal(minLabRoomsNeeded([[60, 120], [120, 180]], 15), 2);
assert.equal(minLabRoomsNeeded([[60, 120], [135, 180]], 15), 1);
assert.equal(minLabRoomsNeeded(counterExample, 0), 2);
assert.equal(minLabRoomsNeeded([[0, 100], [10, 20], [30, 40], [50, 60]], 0), 2);
assert.equal(minLabRoomsNeeded([[10, 50], [10, 50], [10, 50]], 5), 3);
console.log('OK 9/9 (Node.js LabFlow rooms - tat ca test bien deu xanh)');

<span class="tok-comment">// --- Phan 3: Kiem thu doi chieu 200 bo ngau nhien (LCG seed=42) ---</span>
let state = 42;
function nextInt(min, max) {
  state = (Math.imul(state, 1664525) + 1013904223) &gt;&gt;&gt; 0;
  return min + ((state &gt;&gt;&gt; 8) % (max - min + 1));
}

for (let t = 0; t &lt; 200; t += 1) {
  const m = nextInt(0, 25);
  const buf = nextInt(0, 15);
  const list = [];
  for (let i = 0; i &lt; m; i += 1) {
    const s = nextInt(0, 120);
    const e = s + nextInt(0, 40);
    list.push([s, e]);
  }
  const got = minLabRoomsNeeded(list, buf);
  const exp = oracleMinRooms(list, buf);
  assert.equal(got, exp, &#96;Lech o test &#36;{t}: got=&#36;{got}, exp=&#36;{exp}&#96;);
}
console.log('Oracle 200/200 (khop tuyet doi voi trong tai O(n^2))');

<span class="tok-comment">// --- Phan 4: Do thoi gian tren 100.000 lich dat tong hop ---</span>
const n = 100_000;
const large = new Array(n);
for (let i = 0; i &lt; n; i += 1) {
  const s = nextInt(0, 1_000_000);
  const e = s + nextInt(15, 240);
  large[i] = [s, e];
}
const t0 = performance.now();
const peakRooms = minLabRoomsNeeded(large, 15);
const elapsedMs = performance.now() - t0;
console.log(&#96;Benchmark Node.js rooms: n=&#36;{n} lich, buffer=15p -&gt; can toi thieu &#36;{peakRooms} phong trong &#36;{elapsedMs.toFixed(2)} ms&#96;);</code></pre>

<div class="out">Phan vi du pivot: [[0,10], [5,15], [12,20], [16,25]], buffer=0
  Huong tham lam sai tra ve : 3 phong (SAI - quen tra phong [5,15] luc phut 15!)
  Sweep Line sau pivot      : 2 phong (DUNG - chi can 2 phong)
OK 9/9 (Node.js LabFlow rooms - tat ca test bien deu xanh)
Oracle 200/200 (khop tuyet doi voi trong tai O(n^2))
Benchmark Node.js rooms: n=100000 lich, buffer=15p -&gt; can toi thieu 35 phong trong 78.93 ms</div>

<p><em>Ghi chú số đo:</em> một lần chạy trên máy soạn (macOS arm64, Node.js 26.8.1) — máy bạn sẽ khác. Câu nói mẫu rất gọn để xoay hướng ngay trên sóng phỏng vấn (bạn sẽ luyện kỹ các mẫu câu tiếng Anh kiểu này ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-2-lam-ro">Bài 8.2</a>): <em>"Hold on — my single-pointer greedy fails on <code>[[0,10],[5,15],[12,20],[16,25]]</code> because it forgets Room 2 finishes at 15. Instead of tracking one timestamp, let me pivot to a Sweep Line of <code>+1</code> start and <code>-1</code> end-plus-buffer events in <code>O(n log n)</code>, reusing my validation block."</em> (Khoan đã — cách tham lam một mốc của em sai trên 4 lịch này vì quên Phòng 2 xong lúc phút 15. Thay vì giữ một mốc, em đổi sang Sweep Line với sự kiện <code>+1</code> bắt đầu và <code>-1</code> kết thúc cộng buffer trong <code>O(n log n)</code>, giữ lại khối kiểm đầu vào.) Một câu duy nhất nhưng ghi trọn điểm bản lĩnh và tư duy kỹ thuật.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — cố "cứu" thuật toán sai bằng cách chèn hàng loạt câu <code>if</code> vá lỗi khi đồng hồ đã qua phút 25.</strong> Mỗi miếng vá chắp lên một bất biến đã hỏng chỉ mở ra thêm hai lỗ hổng mới và phát đi tín hiệu xấu về tư duy kỹ sư. Người phỏng vấn đánh giá cao hơn rất nhiều một ứng viên biết dừng đúng lúc, gọi tên lý do hướng A sai, đổi sang hướng B và viết gọn — dù chỉ còn vài phút cuối cho bước test.</p></div>

<h4>Tự chấm buổi luyện như người đọc phiếu (Python)</h4>
<p>Sau mỗi phiên bấm giờ trên <code>/codelab</code> hay buổi phỏng vấn thử (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-1-mock-coding">Bài 11.1</a>), đừng chấm bản thân bằng cảm giác "chắc làm được rồi". Hãy nhập hành vi quan sát được vào <code>04-rubric-self-audit.py</code> để thấy ngay trục nào đang bị <strong>Thiếu tín hiệu (No Signal)</strong> hoặc <strong>Cờ đỏ (Red Flag)</strong>:</p>

<pre><code class="language-python"><span class="tok-comment"># 04-rubric-self-audit.py</span>
<span class="tok-comment"># Cong cu tu cham phieu tin hieu (Signal-based Self-Audit) sau moi buoi luyen coding co gio.</span>
<span class="tok-comment"># Bien cam giac "hinh nhu lam on" thanh bang chung ro tren 4 truc ma nguoi doc phieu (debrief/committee) nhin vao.</span>

from dataclasses import dataclass


@dataclass
class CodingSessionLog:
    label: str
    asked_constraints: bool
    stated_brute_force_and_bigo: bool
    optimal_reached: bool
    hints_needed: int
    pivoted_cleanly_after_wrong_turn: bool
    clean_helper_and_names: bool
    explained_decisions_aloud: bool
    bugs_self_caught: int
    bugs_interviewer_caught: int
    ran_edge_cases_proactively: bool
    minutes_used: int


def evaluate_packet(log):
    notes = []

    <span class="tok-comment"># 1. Problem Solving (1..4)</span>
    ps = 2.0
    if log.asked_constraints:
        ps += 0.5
    if log.stated_brute_force_and_bigo:
        ps += 0.5
    if log.optimal_reached:
        ps += 1.0
    elif log.pivoted_cleanly_after_wrong_turn:
        ps += 0.5
    ps -= 0.35 * max(0, log.hints_needed - 1)
    ps = max(1.0, min(4.0, ps))

    <span class="tok-comment"># 2. Coding (1..4)</span>
    code = 2.5
    if log.clean_helper_and_names:
        code += 0.8
    if log.optimal_reached:
        code += 0.5
    code -= 0.4 * log.bugs_interviewer_caught
    code -= 0.1 * log.bugs_self_caught  <span class="tok-comment"># Loi nho tu bat tru rat nhe</span>
    code = max(1.0, min(4.0, code))

    <span class="tok-comment"># 3. Communication (1..4)</span>
    comm = 1.5
    if log.asked_constraints:
        comm += 0.7
    if log.explained_decisions_aloud:
        comm += 1.3
    if log.pivoted_cleanly_after_wrong_turn:
        comm += 0.5
    comm = max(1.0, min(4.0, comm))

    <span class="tok-comment"># 4. Testing / Verification (1..4)</span>
    test = 1.5
    if log.ran_edge_cases_proactively:
        test += 1.5
    if log.bugs_self_caught &gt; 0:
        test += 0.8  <span class="tok-comment"># Tu phat hien loi cua minh la tin hieu manh!</span>
    test -= 0.7 * log.bugs_interviewer_caught
    test = max(1.0, min(4.0, test))

    if not log.explained_decisions_aloud:
        notes.append("THIEU TIN HIEU (No Signal) o Giao tiep: nguoi doc phieu khong thay ly do chon thuat toan.")
    if log.bugs_self_caught &gt; 0 and log.bugs_interviewer_caught == 0:
        notes.append("DIEM CONG GO LOI: tu phat hien va sua loi bien truoc khi noi xong.")
    if log.bugs_interviewer_caught &gt; 0:
        notes.append("CO DO KIEM THU: bo sot loi de nguoi phong van phai chi ra.")
    if log.pivoted_cleanly_after_wrong_turn:
        notes.append("GO LAI TOT: dung huong sai dung luc va chuyen huong co ly le.")

    avg = 0.35 * ps + 0.30 * code + 0.20 * comm + 0.15 * test
    min_score = min(ps, code, comm, test)
    if avg &gt;= 3.4 and min_score &gt;= 3.0:
        band = "Strong Hire (tin hieu manh deu)"
    elif avg &gt;= 3.0 and min_score &gt;= 2.2:
        band = "Hire (du bang chung tuyen)"
    elif avg &gt;= 2.7 and min_score &gt;= 2.0:
        band = "Lean Hire (can bo sung them bang chung o vong khac)"
    else:
        band = "Lean No-Hire / No-Hire (co truc yeu hoac thieu tin hieu)"

    return {
        "PS": round(ps, 2),
        "Code": round(code, 2),
        "Comm": round(comm, 2),
        "Test": round(test, 2),
        "Weighted": round(avg, 2),
        "Band": band,
        "Notes": notes,
    }


sessions = [
    CodingSessionLog(
        label="Buoi 1 - Code dung trong im lang, khong tu test",
        asked_constraints=False,
        stated_brute_force_and_bigo=False,
        optimal_reached=True,
        hints_needed=0,
        pivoted_cleanly_after_wrong_turn=False,
        clean_helper_and_names=True,
        explained_decisions_aloud=False,
        bugs_self_caught=0,
        bugs_interviewer_caught=1,
        ran_edge_cases_proactively=False,
        minutes_used=28,
    ),
    CodingSessionLog(
        label="Buoi 2 - Loi nho cur_end=end, tu dry-run va sua",
        asked_constraints=True,
        stated_brute_force_and_bigo=True,
        optimal_reached=True,
        hints_needed=1,
        pivoted_cleanly_after_wrong_turn=False,
        clean_helper_and_names=True,
        explained_decisions_aloud=True,
        bugs_self_caught=1,
        bugs_interviewer_caught=0,
        ran_edge_cases_proactively=True,
        minutes_used=34,
    ),
    CodingSessionLog(
        label="Buoi 3 - Sai huong phut 14 -&gt; pivot sang Sweep Line",
        asked_constraints=True,
        stated_brute_force_and_bigo=True,
        optimal_reached=True,
        hints_needed=1,
        pivoted_cleanly_after_wrong_turn=True,
        clean_helper_and_names=True,
        explained_decisions_aloud=True,
        bugs_self_caught=1,
        bugs_interviewer_caught=0,
        ran_edge_cases_proactively=True,
        minutes_used=38,
    ),
]

print("=== PHIEU TU CHAM TIN HIEU (MO HINH GIA DINH DE LUYEN TAP) ===")
for s in sessions:
    res = evaluate_packet(s)
    print(f"&#92;n[{s.label}] ({s.minutes_used} phut)")
    print(f"  PS={res['PS']:.2f} | Code={res['Code']:.2f} | Comm={res['Comm']:.2f} | Test={res['Test']:.2f} -&gt; Tong={res['Weighted']:.2f}")
    print(f"  Muc tin hieu: {res['Band']}")
    for n in res["Notes"]:
        print(f"  - {n}")</code></pre>

<div class="out">=== PHIEU TU CHAM TIN HIEU (MO HINH GIA DINH DE LUYEN TAP) ===

[Buoi 1 - Code dung trong im lang, khong tu test] (28 phut)
  PS=3.00 | Code=3.40 | Comm=1.50 | Test=1.00 -&gt; Tong=2.52
  Muc tin hieu: Lean No-Hire / No-Hire (co truc yeu hoac thieu tin hieu)
  - THIEU TIN HIEU (No Signal) o Giao tiep: nguoi doc phieu khong thay ly do chon thuat toan.
  - CO DO KIEM THU: bo sot loi de nguoi phong van phai chi ra.

[Buoi 2 - Loi nho cur_end=end, tu dry-run va sua] (34 phut)
  PS=4.00 | Code=3.70 | Comm=3.50 | Test=3.80 -&gt; Tong=3.78
  Muc tin hieu: Strong Hire (tin hieu manh deu)
  - DIEM CONG GO LOI: tu phat hien va sua loi bien truoc khi noi xong.

[Buoi 3 - Sai huong phut 14 -&gt; pivot sang Sweep Line] (38 phut)
  PS=4.00 | Code=3.70 | Comm=4.00 | Test=3.80 -&gt; Tong=3.88
  Muc tin hieu: Strong Hire (tin hieu manh deu)
  - DIEM CONG GO LOI: tu phat hien va sua loi bien truoc khi noi xong.
  - GO LAI TOT: dung huong sai dung luc va chuyen huong co ly le.</div>

<h3>5. Nếu… thì sao? và Góc kỹ sư / Góc kẻ xấu</h3>
<p>Trước khi bước vào vòng thật, hãy dợt sẵn ba tình huống "Nếu… thì sao?" rất hay xảy ra:</p>
<ul>
<li><strong>Nếu người phỏng vấn chỉ ra lỗi trước khi bạn kịp tự thấy thì sao?</strong> Đừng cãi lại và cũng đừng đơ người. Ghi nhận gọn ("Cảm ơn anh, đúng là với lịch lồng nhau thì <code>cur_end</code> bị giật lùi"), tự chạy tay đúng trường hợp đó để chứng tỏ bạn hiểu gốc rễ, sửa ngay rồi soát nhanh xem còn chỗ nào dùng chung giả định đó không. Tiếp thu phản hồi nhanh vẫn giữ rất tốt trục Giao tiếp và Hợp tác.</li>
<li><strong>Nếu phút thứ 32 mới nhận ra code hiện tại là <code>O(n²)</code> và không còn đủ giờ viết lại sạch bản <code>O(n log n)</code> thì sao?</strong> Đừng xoá sạch bản đang chạy trong hoảng loạn. Nêu chính xác cấu trúc dữ liệu tối ưu (ví dụ "sắp xếp mảng sự kiện hạ xuống <code>O(n log n)</code>"), phác nhanh 5–6 dòng vòng lặp cốt lõi rồi hỏi ngắn: "Còn 4 phút — anh muốn em viết trọn phần lõi <code>O(n log n)</code> này hay dò ca biên trên bản hiện có ạ?" Nhường quyền định hướng cho người phỏng vấn giữ sống trọn tín hiệu Giải quyết vấn đề.</li>
<li><strong>Nếu một vòng coding trong chuỗi 4–5 vòng onsite bị chệch thì cả đợt tuyển đã hỏng chưa?</strong> Hãy xoá sạch cảm giác vòng cũ ngay trong giờ nghỉ trước vòng tiếp theo. Vì mỗi người phỏng vấn nộp phiếu độc lập trước khi xem điểm người khác (xem <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-2-amazon">Bài 1.2</a> và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-3-google">Bài 1.3</a>), một vòng Lean Hire hoặc hơi trục trặc hoàn toàn có thể được bù bằng tín hiệu mạnh ở các vòng coding, system design và behavioral còn lại — <em>chỉ hỏng khi</em> bạn mang nỗi bực của vòng 1 sang phá luôn vòng 2.</li>
</ul>

<div class="callout danger"><p><strong>Góc kẻ xấu — dùng AI ẩn hay học tủ để "làm màu tín hiệu" phản tác dụng rất nhanh:</strong> một số ứng viên tìm cách lách thanh chấm bằng phần mềm AI ẩn trên màn hình phụ hoặc học thuộc lòng lời giải. Người phỏng vấn big tech được huấn luyện rất kỹ để soi chiều sâu tín hiệu: họ đổi một ràng buộc ngay giữa vòng ("nếu <code>buffer</code> khác nhau theo từng phòng thì sao?"), hỏi vì sao bạn không chọn cấu trúc dữ liệu khác và yêu cầu bạn dò tay từng biến trên phản ví dụ tự chế. Khi code trên màn hình đẹp như sách giáo khoa nhưng ứng viên không chạy tay nổi dòng 12, phiếu chấm sẽ ghi cờ đỏ trung thực / thiếu tín hiệu thật và quy trình dừng ngay lập tức. <strong>Cách dùng AI trung thực khi LUYỆN:</strong> tự bấm giờ giải xong 100% không nhìn gợi ý trước, sau đó mới dán code và phần tóm tắt lời giải vào AI nhờ đóng vai người chấm 4 trục (Giải quyết vấn đề, Code, Giao tiếp, Kiểm thử) và tự nghĩ giúp bạn hai ca biên hiểm.</p></div>

<p><strong>Bài học từ sự cố thật (có tên, năm, nguồn) vì sao tự kiểm chứng và dám dừng hướng sai được chấm rất nặng:</strong></p>
<ul>
<li><strong>Sự cố mất dữ liệu của GitLab.com (31/01/2017 — nguồn postmortem chính thức tại <a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">about.gitlab.com</a>):</strong> khi xử lý tải cơ sở dữ liệu vào đêm muộn trong trạng thái mệt mỏi, một kỹ sư đã gõ nhầm lệnh xoá thư mục dữ liệu trên máy chủ chính thay vì bản sao rồi lập tức dừng lệnh khi nhận ra. GitLab không giấu lỗi — họ dừng lại ngay, công khai đúng nguyên nhân gốc, phục hồi từ bản sao lưu còn lại và dựng thêm hàng rào kiểm chứng cho sao lưu và thao tác nguy hiểm. Chính tinh thần kỹ thuật ấy — <em>phát hiện sai, dừng ngay, gọi đúng nguyên nhân và kiểm chứng bước sửa</em> — là lý do phiếu chấm coding big tech thưởng cho việc bình tĩnh gỡ lỗi thay vì kỳ vọng con người không bao giờ gõ nhầm.</li>
</ul>

<div class="note-ct"><strong>Sự cố mẫu của chính <code>notes.example</code> khớp từng điểm với hai bài học phiếu chấm này:</strong> ngày <strong>23/01/2026</strong> và <strong>26/01/2026</strong>, hai quy trình deploy tự động khi push lên <code>main</code> đua nhau chạy làm feed lỗi 500 và container backend chết <code>Exited (137)</code>. Thay vì chắp vá lên cơ chế auto-deploy đang lỗi, hệ thống dừng hẳn cách cũ và chuyển sang một script deploy chạy tay cố định trình tự (đúng tinh thần Dừng — Đổi hướng). Sau đó ngày <strong>02/05/2026</strong>, việc chạy dev/test bằng khoá R2 thật đã để lại 64 tệp rác trên bucket production và gửi email thử ra địa chỉ thật bên ngoài — buộc dựng "hộp cát" lưu trữ và email bắt buộc cho mọi môi trường không phải production. Bỏ bước tự kiểm chứng trả giá thật trên production, nên big tech tách riêng Kiểm thử thành một trục tín hiệu độc lập.</div>

<p>Để rèn sâu hơn kỹ năng kiểm thử và gỡ lỗi bài bản song song với luyện coding, bạn có thể học kèm khoá <a href="/courses/testing">Testing</a>, <a href="/courses/debug-co-phuong-phap">Debugging Methodically</a> và xem lộ trình <a href="/roadmap/dsa">DSA</a> / <a href="/roadmap/leetcode">LeetCode</a>. Tiếp theo trong chương này, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-4-dang-khac">Bài 2.4</a> mở rộng sang các dạng vòng kỹ thuật khác (gỡ lỗi mã lạ, review code, đồng thời, lập trình cặp), còn <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-5-ke-hoach-luyen">Bài 2.5</a> ghép mọi thứ thành lịch luyện hằng tuần trên <code>/codelab</code> kèm sổ lỗi.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Ngay sau khi buổi coding 45 phút khép lại, người phỏng vấn thường phải nộp <strong>phiếu nhận xét độc lập có cấu trúc</strong> sớm theo hạn nội bộ của từng hãng — <em>trước khi</em> đọc nhận xét của các người chấm khác nhằm tránh hiệu ứng a dua (groupthink). Những câu chung chung kiểu "ứng viên dễ thương, giải ra bài" sẽ bị hội đồng tuyển dụng (Hiring Committee) hoặc Bar Raiser trả lại đòi bổ sung bằng chứng. Người chấm phải ghi rõ <strong>dữ kiện quan sát được</strong>: đề và câu hỏi mở rộng đã hỏi, đoạn code ứng viên viết, cần bao nhiêu gợi ý, tự bắt được ca biên nào và mức khuyến nghị đối chiếu theo đúng cấp bậc (intern, new grad hay mid-level). Tới buổi họp tổng hợp (Debrief) hoặc hội đồng, quyết định dựa trên toàn bộ hồ sơ nhiều vòng — đó là lý do một pha gỡ lỗi bình tĩnh, rõ ràng ở vòng 2 có sức nặng thật sự khi đặt cạnh các vòng còn lại.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Bốn tình huống đào sâu dưới đây kiểm trực tiếp chất lượng tín hiệu theo từng cấp bậc — hãy tập trả lời ngắn gọn, bình tĩnh và đúng trọng tâm:</p>

<ol>
<li><strong>Mức Intern / OJT (Công ty outsourcing → Thực tập Big Tech):</strong> <em>"Code của em chạy đúng ví dụ anh cho rồi đấy. Em chốt xong chưa?"</em>
  <ul>
  <li><strong>Câu trả lời mẫu ngắn:</strong> "Chưa ạ — trước khi chốt xong, em muốn chạy tay thêm ba ca biên: danh sách lịch rỗng, một lịch kéo dài vượt khung mở cửa và hai lịch lồng nhau để kiểm dòng cập nhật <code>cur_end</code>, rồi chốt lại độ phức tạp thời gian và bộ nhớ."</li>
  <li><strong>Câu đào sâu "vì sao" tiếp theo:</strong> "Vì sao em chọn đích danh ca lịch lồng nhau chứ không thử thêm một bộ lịch bình thường khác?" (Trả lời: vì vòng lặp của em cập nhật <code>cur_end</code> sau mỗi bước, nên ca lịch lồng nhau đánh thẳng vào giả định đơn điệu của đúng dòng đó.)</li>
  <li><strong>Lỗi trả lời hay gặp:</strong> nói ngay "Dạ xong rồi ạ!" và cầu mong người phỏng vấn không nghĩ ra ca biên nào.</li>
  </ul>
</li>
<li><strong>Mức Fresher / New Grad (ví dụ vai trò Entry-Level / Amazon SDE I):</strong> <em>"Nhìn kỹ dòng <code>cur_end = end</code> trong vòng lặp của em nhé. Bất biến đó có luôn đúng không?"</em>
  <ul>
  <li><strong>Câu trả lời mẫu ngắn:</strong> "Cảm ơn anh đã nhắc — dòng đó bị sai khi có lịch ngắn như <code>(80, 100)</code> nằm gọn trong <code>(60, 180)</code>, vì <code>cur_end</code> bị giật lùi về 100 rồi báo khoảng trống giả. Em phải đổi thành <code>cur_end = max(cur_end, end)</code> để luôn giữ mốc bận xa nhất tới hiện tại."</li>
  <li><strong>Câu đào sâu "vì sao" tiếp theo:</strong> "Nếu mình sắp xếp theo giờ kết thúc thay vì giờ bắt đầu thì có tránh được lỗi đó không?" (Giải thích vì sao vẫn phải sắp xếp theo giờ bắt đầu để bảo đảm không bỏ sót khoảng trống sớm hơn.)</li>
  <li><strong>Lỗi trả lời hay gặp:</strong> đứng hình, xin lỗi liên tục, hoặc sửa mò dấu so sánh mà không gọi tên được bất biến bị vỡ.</li>
  </ul>
</li>
<li><strong>Mức 1–2 năm kinh nghiệm (Mid / Shopee, Grab):</strong> <em>"Anh vừa thêm 15 phút dọn phòng <code>buffer</code> và dữ liệu lên 100.000 lịch mỗi ngày. Hướng tham lam một mốc hiện tại của em xử lý sao?"</em>
  <ul>
  <li><strong>Câu trả lời mẫu ngắn:</strong> "Em xin dừng hướng cũ ở đây để cắt lỗ. Trên 4 lịch <code>[[0,10],[5,15],[12,20],[16,25]]</code>, giữ một mốc làm quên Phòng 2 đã rảnh lúc phút 15 nên đếm thành 3 phòng thay vì 2. Em chuyển sang Sweep Line tạo cặp sự kiện <code>(start, +1)</code> và <code>(end + buffer, -1)</code>, trùng mốc thì ưu tiên <code>-1</code> trước <code>+1</code> — chi phí <code>O(n log n)</code> thời gian, <code>O(n)</code> bộ nhớ, tận dụng lại phần kiểm đầu vào."</li>
  <li><strong>Câu đào sâu "vì sao" tiếp theo:</strong> "Vì sao cùng mốc thời gian phải xếp <code>-1</code> trước <code>+1</code>, và nếu dùng Min-Heap (đống cực tiểu) thì khác gì?" (Trả lời: trả phòng trước giúp phòng rảnh đúng phút 135 phục vụ ngay ca 135; dùng Min-Heap cũng <code>O(n log n)</code> và mạnh hơn khi đề yêu cầu trả về <em>đúng mã phòng nào</em> gán cho từng lịch.)</li>
  <li><strong>Lỗi trả lời hay gặp:</strong> cố nhồi thêm biến tạm vá vào vòng lặp cũ cho tới lúc hết sạch giờ.</li>
  </ul>
</li>
<li><strong>Mức 3+ năm kinh nghiệm (ví dụ vai trò Mid-Level / Amazon SDE II):</strong> <em>"Nếu bộ xếp lịch này chạy trong API LabFlow thật có nhiều người cùng bấm đặt phòng, ngoài Big-O em còn phải lo điều gì?"</em>
  <ul>
  <li><strong>Câu trả lời mẫu ngắn:</strong> "Hai request đồng thời cùng đọc thấy một khung giờ trống sẽ gây đặt trùng nếu không khoá ở tầng dữ liệu (ví dụ exclusion constraint của PostgreSQL hoặc khoá giao dịch trên bản ghi phòng). Ngoài ra cần chuẩn hoá múi giờ về UTC, kẹp biên đầu vào chặt và đưa bộ kiểm thử đối chiếu vào CI để lỗi biên không lọt lên production."</li>
  <li><strong>Câu đào sâu "vì sao" tiếp theo:</strong> "Em kiểm thử cơ chế chống đặt trùng đó trong CI thế nào mà không dùng <code>sleep</code> gây test chập chờn?" (Nêu cách bắn đồng thời hai giao dịch thật kiểm mã lỗi ràng buộc duy nhất/loại trừ của CSDL thay vì canh thời gian bằng tay.)</li>
  <li><strong>Lỗi trả lời hay gặp:</strong> chỉ lặp lại độ phức tạp Big-O mà không nối sang tranh chấp đồng thời (concurrency) và kiểm thử tự động trong hệ thống thật.</li>
  </ul>
</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy mô hình phiếu chấm 4 trục giả định: <code>.venv/bin/python chay/pvbt-2-3-cham-big-tech/01-signal-rubric-sim.py</code>. Sau đó trên bản sao nháp của bạn, sửa hồ sơ <code>B</code> (<code>[3.5, 3.0, 3.5, 4.0]</code>) trong <code>profiles</code>: giảm trục Giao tiếp từ <code>3.5</code> xuống <code>1.5</code> trong khi giữ Giải quyết vấn đề ở <code>3.5</code> (hoặc thử nâng lên <code>4.0</code>) để thấy dù tổng trọng số vẫn trên <code>3.00</code>, sàn an toàn <code>min &lt;= 1.5</code> vẫn kéo kết quả tụt xuống No-Hire.</li>
<li>Chạy <code>.venv/bin/python chay/pvbt-2-3-cham-big-tech/02-labflow-slot-bug-recovery.py</code> và kiểm đủ cả hai đáp án lỗi (<code>100</code> và <code>-1</code>), dòng <code>OK 9/9</code> và <code>Oracle 300/300</code>. Tự thêm 1 dòng <code>assert</code> cho lịch nằm hoàn toàn ngoài giờ mở cửa (ví dụ <code>[(0, 30), (300, 400)]</code> với <code>open_min=60, close_min=240</code>) vào <code>find_earliest_slot_fixed</code> rồi chạy lại.</li>
<li>Chạy <code>node chay/pvbt-2-3-cham-big-tech/03-labflow-rooms-pivot.mjs</code> để nhìn tận mắt phản ví dụ 4 lịch đập vỡ <code>minRoomsWrongGreedy</code> (<code>3</code> vs <code>2</code>), dòng <code>OK 9/9</code> và <code>Oracle 200/200</code>. Sau đó tự nói thành tiếng khung 4 bước Dừng — Gọi tên — Giữ phần dùng được — Đổi hướng trong dưới 60 giây.</li>
<li>Chọn một bài khoảng (interval) mức Medium trên <code>/codelab</code>, bấm giờ 30 phút tự giải có ghi âm giọng nói, rồi thêm mục <code>CodingSessionLog</code> thứ tư vào <code>chay/pvbt-2-3-cham-big-tech/04-rubric-self-audit.py</code> với dữ kiện thật của buổi vừa làm và chạy để đọc phiếu nhận xét của chính mình.</li>
</ol>
<p><strong>Đạt khi:</strong> cả 4 script chạy sạch ra đúng <code>OK 9/9</code>, <code>Oracle 300/300</code> và <code>Oracle 200/200</code>; ca biên ngoài giờ mở cửa bạn tự thêm vượt qua test; và <code>04-rubric-self-audit.py</code> in ra báo cáo 4 trục trung thực cho buổi bấm giờ của chính bạn.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Signal (Tín hiệu / Bằng chứng quan sát)</span><span class="v">Dữ kiện cụ thể về năng lực được ghi vào phiếu chấm (bạn nói gì, viết gì, tự bắt lỗi gì) — không phải cảm tính mơ hồ của người phỏng vấn.</span></div>
<div class="kv"><span class="k">No Signal (Thiếu tín hiệu)</span><span class="v">Khoảng trống bằng chứng trên một trục chấm (ví dụ giải im lặng, không tự test), khiến hội đồng phải bỏ phiếu thận trọng thay vì đoán bạn giỏi.</span></div>
<div class="kv"><span class="k">Rubric (Phiếu chấm theo tiêu chí)</span><span class="v">Bảng tiêu chí có cấu trúc (thường gồm Giải quyết vấn đề, Code, Giao tiếp, Kiểm thử) dùng để chấm đồng nhất mọi ứng viên theo cùng chuẩn.</span></div>
<div class="kv"><span class="k">Hire / No-Hire Bar (Ngưỡng tuyển dụng)</span><span class="v">Mức bằng chứng dương nhất quán trên nhiều trục và nhiều vòng cần đạt để công ty ra offer ở đúng cấp bậc.</span></div>
<div class="kv"><span class="k">Debrief / Hiring Committee (Buổi tổng hợp / Hội đồng tuyển dụng)</span><span class="v">Phiên rà soát sau khi hết chuỗi vòng phỏng vấn, nơi các phiếu chấm độc lập được ghép lại để đưa ra quyết định cuối.</span></div>
<div class="kv"><span class="k">Recoverable Slip (Lỗi cục bộ sửa nhanh)</span><span class="v">Lỗi nhỏ khi cài đặt (lệch 1, quên <code>max()</code>) mà chính bạn tự bắt và sửa gọn lúc chạy tay — không làm trượt vòng thi.</span></div>
<div class="kv"><span class="k">Sunk-Cost Trap (Bẫy chi phí chìm)</span><span class="v">Tâm lý tiếc 10–15 phút đã gõ nên cố vá chắp một thuật toán sai thay vì cắt lỗ đổi hướng, làm cháy sạch phần giờ còn lại.</span></div>
<div class="kv"><span class="k">Mid-Round Pivot (Đổi hướng giữa vòng)</span><span class="v">Dừng hướng sai đúng lúc, gọi tên phản ví dụ, giữ lại phần code sạch dùng được và chuyển sang thuật toán đúng theo quỹ giờ còn lại.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Chương 10 của <a href="/courses/dsa-interview">Coding Interview Prep</a> rèn thói quen trên sân; big tech biến thói quen đó thành <strong>bằng chứng ghi bằng chữ</strong> trên phiếu chấm cho những người không ngồi trong phòng đọc.</li>
<li>Mọi vòng coding được đánh giá trên bốn trục chính — <strong>Giải quyết vấn đề, Code, Giao tiếp và Kiểm thử</strong>; giải đúng trong im lặng và bỏ tự test tạo ra lỗ hổng "No Signal" rất nguy hiểm.</li>
<li>Một lỗi nhỏ cục bộ hiếm khi đánh trượt; <strong>tự bắt và sửa bình tĩnh lúc chạy tay</strong> lại cộng điểm mạnh cho trục Kiểm thử, còn giấu lỗi hay chờ người chấm chỉ mới làm tụt điểm nặng.</li>
<li>Khi hướng thuật toán chính bị vỡ giữa vòng, tránh bẫy chi phí chìm và chạy đúng khung <strong>Dừng → Gọi tên → Giữ phần dùng được → Đổi hướng</strong> trong dưới hai phút bằng một phản ví dụ nhỏ.</li>
<li>Tuyệt đối không dùng AI ẩn hay học tủ để giả tạo tín hiệu — câu hỏi đổi ràng buộc sẽ bóc trần ngay; hãy dùng AI trung thực <em>sau khi</em> tự bấm giờ giải xong để soát phiếu 4 trục.</li>
<li>Coi mỗi vòng trong chuỗi loop là độc lập: tự chấm từng buổi luyện bằng dữ kiện cụ thể (<code>04-rubric-self-audit.py</code>) và giữ đầu óc tỉnh táo khi chuyển sang vòng tiếp theo.</li>
</ul>

<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How we hire</span><span class="lc-sub">Trang chính thức của Google giải thích phỏng vấn có cấu trúc, tiêu chí đánh giá đồng nhất và hội đồng tuyển dụng độc lập.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — SDE II Interview Prep</span><span class="lc-sub">Trang chuẩn bị vòng coding chính thức của Amazon về phân rã bài toán, code dễ bảo trì, độ phức tạp và kiểm thử.</span></span>
</a>
<a class="link-card" href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Careers — SWE Onsite Prep</span><span class="lc-sub">Trang của Meta về buổi phỏng vấn kỹ sư phần mềm, có liên kết tới tài liệu hướng dẫn đầy đủ.</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring tips</span><span class="lc-sub">Hướng dẫn chính thức của Microsoft về việc diễn đạt tư duy, hợp tác với người phỏng vấn và xử lý bình tĩnh khi gặp trở ngại.</span></span>
</a>
<a class="link-card" href="https://www.techinterviewhandbook.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Tech Interview Handbook</span><span class="lc-sub">Cẩm nang phỏng vấn kỹ thuật trình bày chi tiết các trục chấm coding, nhóm tín hiệu và cách tự đánh giá buổi luyện thử.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem sự cố cơ sở dữ liệu ngày 31/01/2017</span><span class="lc-sub">Báo cáo sự cố chính thức của GitLab minh hoạ tinh thần dừng thao tác sai ngay lập tức, gọi đúng nguyên nhân gốc và tăng cường kiểm chứng.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.4 — Other technical formats: debugging an unfamiliar codebase, code review, concurrency, pair programming|||2.4 — Các dạng vòng kỹ thuật khác: gỡ lỗi mã lạ, review code, đồng thời, lập trình cặp",
      slug: "pvbt-2-4-dang-khac",
      type: "LESSON",
      isFreePreview: true,
      description: "Chiến lược vượt qua bốn dạng vòng kỹ thuật thực chiến ngoài thuật toán thuần ở big tech và công ty khu vực: đọc và gỡ lỗi codebase lạ, review PR theo mức độ rủi ro, xử lý race condition/deadlock (cả Node.js bất đồng bộ lẫn đa luồng) và lập trình cặp trên mã có sẵn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.4 · Practical technical formats beyond pure DSA</span>
<h2>Not every technical round is a blank whiteboard: how to pass unfamiliar-codebase debugging, code review, concurrency, and pair programming</h2>
<p class="lead">Many candidates train exclusively for blank-slate algorithm puzzles, then freeze when a regional product team or big-tech loop opens an existing multi-file repository and asks them to fix a failing test suite, review a 40-line pull request, diagnose a concurrency race, or pair-program a new feature in 40 minutes. These practical rounds measure what you actually do on day one as an engineer — navigating unfamiliar code, prioritizing risk, reasoning about shared state, and collaborating calmly under a clock. This lesson gives you a concrete, runnable playbook for all four formats.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-1-quy-trinh">Debugging Methodically 1.1</a>, <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-2-1-ban-do-thu-muc">Legacy Code 2.1 — Repo shape</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-4-2-viet-review">Software Teamwork 4.2 — Writing useful review comments</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-5-1-race">Operating Systems 5.1 — Reproducible race conditions</a>, and <a href="/courses/interview-prep/learn?lessonSlug=pv-7-2-live-coding">IT Interview Prep 7.2 — Live coding &amp; pair programming</a>: the general 6-step debug loop, repo mapping, everyday PR etiquette, basic race theory, and single-function think-aloud habits. We do <strong>not</strong> repeat those foundations here; instead we go deeper into how to execute all four under a strict 35–45 minute big-tech and regional interview rubric where your prioritization and narration are scored live.</p></div>

<p><strong>Everyday analogy:</strong> a classic algorithm round is like <strong>a solo math exam</strong> where you build a proof from an empty sheet of paper. These four practical rounds are like <strong>a medical residency rotation</strong>: the patient is already on the table, another doctor wrote the chart (the codebase or PR), two nurses may be updating the chart at the same time (concurrency), and the attending physician is standing beside you asking how you triage first (pair programming).</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Unfamiliar codebase debugging</span><span class="lz-v">You receive a small multi-module repo with failing tests or bug reports. Signal graded: fast navigation, hypothesis-driven isolation, minimal surgical fix without breaking unrelated modules.</span></div>
<div class="lz-layer"><span class="lz-k">2. Code review round</span><span class="lz-v">You receive a short pull request (diff) containing hidden security, correctness, concurrency, and style issues. Signal graded: risk-first triage (P0/P1 before nitpicks) and constructive, evidence-backed feedback.</span></div>
<div class="lz-layer"><span class="lz-k">3. Concurrency &amp; shared state</span><span class="lz-v">You diagnose or fix race conditions (including Node.js <code>await</code> interleaving), lost updates, or circular-wait deadlocks. Signal graded: naming the exact interleaving, choosing the smallest safe lock/atomic primitive, and protecting throughput.</span></div>
<div class="lz-layer"><span class="lz-k">4. Pair programming</span><span class="lz-v">You extend an existing codebase alongside the interviewer on evolving requirements. Signal graded: running existing tests first, verifying invariants, writing small clean slices, and treating hints like teammate collaboration.</span></div>
</div>

<table>
<thead>
<tr><th>Format</th><th>What you are handed</th><th>Top signal the rubric looks for</th><th>Most common way candidates fail</th></tr>
</thead>
<tbody>
<tr><td><strong>Debugging unfamiliar code</strong></td><td>Starter repo + bug report or red tests</td><td>Reproducing first, tracing data flow, isolating root cause with evidence</td><td>Reading every file top-to-bottom for 15 minutes, or rewriting working functions blindly</td></tr>
<tr><td><strong>Code review</strong></td><td>30–120 line PR diff + brief ticket context</td><td>Catching P0 security/data bugs before P2 style nitpicks; respectful tone</td><td>Spending half the interview debating naming/formatting while missing an authorization bypass</td></tr>
<tr><td><strong>Concurrency</strong></td><td>Async service or multi-threaded snippet with intermittent failure</td><td>Showing the exact broken interleaving and fixing it without global bottlenecks or deadlocks</td><td>Assuming "Node.js is single-threaded so no race exists" or locking two resources in inconsistent order</td></tr>
<tr><td><strong>Pair programming</strong></td><td>Working module + 2–3 incremental feature prompts</td><td>Backward compatibility, test-backed increments, clear check-ins with the interviewer</td><td>Going silent for 10 minutes, ignoring existing tests, or arguing defensively against a hint</td></tr>
</tbody>
</table>

<h3>1. Debugging an unfamiliar codebase in 40 minutes: map fast, reproduce first, fix surgically</h3>
<p>In day-to-day work you have hours to explore a repository (covered in <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-2-2-lan-request">Legacy Code 2.2 — Tracing a request</a>). In a 40-minute interview, reading every file from line 1 guarantees you run out of time before touching the bug. Instead, treat an unfamiliar codebase like a dark house with a fuse box: <strong>start at the failing symptom (the test or entry point) and walk backward only through the files that execute on that path</strong>.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Min 0–5</span><span class="lz-t">Run the existing tests first</span><span class="lz-d">Before editing a single line, run the test suite or reproduction script. Read the exact failure message, expected vs actual values, and stack trace line numbers — let the runtime tell you which files matter.</span></div>
<div class="lz-step"><span class="lz-k">Min 5–15</span><span class="lz-t">Trace data &amp; state mutations</span><span class="lz-d">Open only the call path from the failing test into the service. Mark every line that <em>reads</em> or <em>mutates</em> shared state (arrays, maps, counters, DB records) and every boundary operator (<code>&lt;</code> vs <code>&lt;=</code>).</span></div>
<div class="lz-step"><span class="lz-k">Min 15–30</span><span class="lz-t">State hypothesis, apply minimal fix</span><span class="lz-d">Say out loud: "I believe Test 3 fails because stock is decremented before the conflict check throws. Let me verify and move validation ahead of mutation." Fix one root cause at a time and re-run tests after each fix.</span></div>
<div class="lz-step"><span class="lz-k">Min 30–40</span><span class="lz-t">Check siblings &amp; add regression test</span><span class="lz-d">Ask: "Does any sibling function share the same bug pattern?" Add a boundary test so the bug cannot silently return, then summarize root causes and risks cleanly.</span></div>
</div>

<p><strong>See it with your own eyes on a runnable mini-codebase:</strong> in <code>chay/pvbt-2-4-dang-khac/01-debug-unfamiliar-labflow.mjs</code>, imagine an interviewer hands you a starter <strong>LabFlow</strong> room-and-equipment booking service with 6 tests, and <strong>3 of them fail right out of the gate</strong>. Notice how running the suite immediately exposes three completely different root-cause classes: (1) a half-open boundary bug (<code>&lt;=</code> instead of <code>&lt;</code>), (2) partial state corruption (decrementing equipment stock <em>before</em> verifying room availability, so a rejected booking silently leaks inventory!), and (3) side-effect mutation of a caller's array via in-place <code>.sort()</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-debug-unfamiliar-labflow.mjs (runnable demo — starter bugs vs surgical fixes)</span>

<span class="tok-comment">// --- BUGGY STARTER CODEBASE ---</span>
function isSlotConflictBuggy(a, b) {
  if (a.roomId !== b.roomId) return false;
  <span class="tok-comment">// BUG 1: uses &lt;= instead of &lt; for half-open [start, end) intervals -&gt; [8,10) and [10,12) falsely collide</span>
  return a.start &lt;= b.end &amp;&amp; b.start &lt;= a.end;
}

class LabFlowServiceBuggy {
  constructor(initialStock) {
    this.stock = { ...initialStock };
    this.bookings = [];
  }

  bookRoomAndDevice({ studentId, roomId, start, end, deviceId, qty }) {
    if (qty &lt;= 0) throw new Error('Invalid quantity');
    <span class="tok-comment">// BUG 2: mutates stock BEFORE checking room conflict -&gt; rejected booking leaks stock!</span>
    if ((this.stock[deviceId] ?? 0) &lt; qty) throw new Error('Out of stock');
    this.stock[deviceId] -= qty;

    const candidate = { studentId, roomId, start, end, deviceId, qty };
    for (const existing of this.bookings) {
      if (isSlotConflictBuggy(existing, candidate)) throw new Error('Room conflict');
    }
    this.bookings.push(candidate);
    return candidate;
  }

  listStudentBookings(studentId, sortInput) {
    <span class="tok-comment">// BUG 3: in-place .sort() mutates the caller's original array!</span>
    const list = sortInput ?? this.bookings.filter((b) =&gt; b.studentId === studentId);
    return list.sort((a, b) =&gt; a.start - b.start);
  }
}

<span class="tok-comment">// --- SURGICAL FIXES (validate all preconditions first; half-open &lt;; non-mutating copy) ---</span>
function isSlotConflictFixed(a, b) {
  if (a.roomId !== b.roomId) return false;
  return a.start &lt; b.end &amp;&amp; b.start &lt; a.end;
}

class LabFlowServiceFixed {
  constructor(initialStock) {
    this.stock = { ...initialStock };
    this.bookings = [];
  }

  bookRoomAndDevice({ studentId, roomId, start, end, deviceId, qty }) {
    if (qty &lt;= 0 || start &gt;= end) throw new Error('Invalid booking request');
    if ((this.stock[deviceId] ?? 0) &lt; qty) throw new Error('Out of stock');

    const candidate = { studentId, roomId, start, end, deviceId, qty };
    for (const existing of this.bookings) {
      if (isSlotConflictFixed(existing, candidate)) throw new Error('Room conflict');
    }

    <span class="tok-comment">// Mutate state ONLY after every precondition passes</span>
    this.stock[deviceId] -= qty;
    this.bookings.push(candidate);
    return candidate;
  }

  listStudentBookings(studentId, sortInput) {
    const source = sortInput ?? this.bookings.filter((b) =&gt; b.studentId === studentId);
    return [...source].sort((a, b) =&gt; a.start - b.start);
  }
}</code></pre>

<div class="out">=== PHA 1: CHAY TEST TREN MA LA BAN DAU (BUGGY) ===
  PASS | T1: dat phong binh thuong
  FAIL | T2: hai ca noi duoi [8,10) va [10,12) KHONG duoc xung dot -&gt; Room conflict
  FAIL | T3: xung dot phong KHONG duoc lam hao ton kho thiet bi -&gt; ton kho bi ro ri: con 0, ky vong 1
…
  PASS | T4: khac phong cung gio phai thanh cong
  FAIL | T5: listStudentBookings KHONG duoc sua mang dau vao cua caller -&gt; mang goc cua caller bi dot bien!
…
  PASS | T6: chan het hang khi vuot ton kho
-&gt; Ket qua: 3/6

=== PHA 2: SAU KHI KHOANH VUNG VA SUA 3 LOI (FIXED) ===
  PASS | T1: dat phong binh thuong
  PASS | T2: hai ca noi duoi [8,10) va [10,12) KHONG duoc xung dot
  PASS | T3: xung dot phong KHONG duoc lam hao ton kho thiet bi
  PASS | T4: khac phong cung gio phai thanh cong
  PASS | T5: listStudentBookings KHONG duoc sua mang dau vao cua caller
  PASS | T6: chan het hang khi vuot ton kho
-&gt; Ket qua: 6/6

OK 6/6 | Benchmark 2.000 luot dat lien tiep (20 phong): 11.52 ms | ton kho con: 18000</div>

<p><em>Measurement note:</em> single run on the authoring machine (macOS arm64, Node.js v26.8.1) — timings on your machine will differ. Notice also that for system-level production debugging (slow Linux hosts, failing deploys, DNS mysteries), you will go deeper in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-2-troubleshooting">Lesson 5.2 — Live SRE troubleshooting</a>.</p>

<div class="note-ct"><strong>Sample debugging lesson from <code>notes.example</code>:</strong> when testing the multi-provider LLM gateway on <code>notes.example</code>, the error <code>Upstream stream ended without a terminal response event</code> was nearly logged as "the model is broken." Checking what else was running revealed that another load benchmark was overlapping on the gateway at the exact same moment; re-running during a quiet window succeeded cleanly. In a debugging interview, never jump to blaming an external library or database before verifying your own preconditions and concurrent activity (also reinforced in <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-3-khoanh-vung">Debugging Methodically 1.3 — Isolating by layer</a>).</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — rewriting unfamiliar code instead of applying a minimal, verifiable fix.</strong> When candidates see a messy starter file in a debugging round, a common instinct is to rename classes, reformat loops, or rewrite the whole module from scratch. That wastes 20 minutes and risks introducing brand-new regressions in passing tests. Keep your diff tiny, prove each fix against a failing test first, and mention any broader refactoring ideas verbally at the end ("Once tests are green, I would also index bookings by roomId to avoid an O(n) scan").</p></div>

<h3>2. Focused code review rounds: catch P0/P1 risk first, and phrase feedback so teammates want to fix it</h3>
<p>Several big-tech and regional product companies include a <strong>code review round</strong> (either standalone for 25–30 minutes or combined with debugging). You are shown a short pull request — often 30 to 120 lines — and asked: "Imagine a teammate opened this PR. Review it out loud." Everyday PR checklists are already covered in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-4-4-checklist">Software Teamwork 4.4</a>; what separates a Hire from a No-Hire in a big-tech review interview is <strong>strict severity triage under time pressure</strong>.</p>

<p><strong>Everyday analogy:</strong> imagine inspecting a house before a family moves in. If you spend twenty minutes writing notes about crooked picture frames and slightly uneven paint on the mailbox while walking right past a cracked load-bearing pillar and exposed live wiring, you failed the inspection — even if every single note you wrote was technically true.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">P0 — Blocker (Security &amp; Data Loss)</span><span class="lz-v">Auth/authorization bypass (IDOR), injection, secrets in code, negative/overflow exploit, partial write or race condition corrupting money/quota. <strong>Always scan this layer first.</strong></span></div>
<div class="lz-layer"><span class="lz-k">P1 — High (Correctness &amp; Reliability)</span><span class="lz-v">Broken edge cases (null/empty/boundaries), swallowed exceptions, missing timeouts or retries, unbounded loops/memory leaks, N+1 queries on hot paths.</span></div>
<div class="lz-layer"><span class="lz-k">P2 — Medium (Design &amp; Maintainability)</span><span class="lz-v">Missing unit tests for critical branches, unclear API contract, tight coupling that makes future changes fragile.</span></div>
<div class="lz-layer"><span class="lz-k">P3 — Nitpick (Style &amp; Preference)</span><span class="lz-v">Variable naming tweaks, minor formatting, alternative syntax that linters handle automatically. Label explicitly as <code>[nit]</code> and never spend more than 10% of the round here.</span></div>
</div>

<h4>See the impact in code and numbers: two hidden P0 exploits + why review order decides the round</h4>
<p>Look at <code>chay/pvbt-2-4-dang-khac/02-code-review-triage.py</code>. Suppose a teammate opens a 15-line PR for <strong>LabFlow</strong> allowing students to transfer printing/LLM quota credits between accounts. At a glance the code looks clean and readable — yet an attacker can drain another student's account in <strong>two separate ways</strong>:</p>
<ul>
<li><strong>Exploit 1 (P0 IDOR / Authorization bypass):</strong> the handler reads <code>sender = payload.get("from_user")</code> from the untrusted JSON body instead of the authenticated <code>session_user</code>. Logged in as <code>bob</code>, the attacker simply posts <code>from_user: "alice"</code> and transfers 400 credits to himself!</li>
<li><strong>Exploit 2 (P0 Negative-amount theft):</strong> even if you fix <code>sender</code>, the code never validates <code>amount &gt; 0</code>. Logged in as <code>bob</code> (balance 50), the attacker sends <code>amount: -300</code> to <code>alice</code>. Because <code>50 &lt; -300</code> is <code>False</code>, the check passes, <code>bob</code> gets <code>50 - (-300) = 350</code>, and <code>alice</code> loses 300!</li>
</ul>

<p>Now check the interview-signal math with a <strong>synthetic teaching model</strong> (explicitly a classroom illustration, not an official company scoring sheet): suppose a 25-minute PR hides <code>2</code> P0 bugs (<code>35</code> pts each), <code>2</code> P1 bugs (<code>10</code> pts each), and <code>5</code> P2/P3 nitpicks (<code>2</code> pts each), totaling <code>100</code> points via <code>S = 35·n<sub>P0</sub> + 10·n<sub>P1</sub> + 2·n<sub>P2</sub></code>:</p>
<ul>
<li><strong>Hand calculation:</strong> Candidate A (nitpick-first) catches <code>0</code> P0, <code>1</code> P1, and all <code>5</code> nitpicks ⇒ <code>0×35 + 1×10 + 5×2 = 20/100</code>. Candidate B (risk-first) catches <code>2</code> P0, <code>1</code> P1, and just <code>1</code> nitpick ⇒ <code>2×35 + 1×10 + 1×2 = 82/100</code> — a <strong>+62 point</strong> gap at the exact same reading speed!</li>
<li><strong>Verified by Python + <code>numpy</code></strong> (<code>.venv/bin/python chay/pvbt-2-4-dang-khac/02-code-review-triage.py</code>, 1,000 synthetic review sessions, <code>seed=42</code>):</li>
</ul>

<pre><code class="language-python"><span class="tok-comment"># 02-code-review-triage.py (runnable demo — hidden P0 exploits + risk-first review scoring model)</span>
import numpy as np

def transfer_quota_pr_buggy(balances, session_user, payload):
    <span class="tok-comment"># P0 SECURITY BUG: trusts from_user in request body instead of verified session_user!</span>
    sender = payload.get("from_user")
    receiver = payload.get("to_user")
    amount = payload.get("amount", 0)

    <span class="tok-comment"># P0 EXPLOIT BUG: allows negative amount -&gt; bob sends -300 to steal 300 from alice!</span>
    if balances.get(sender, 0) &lt; amount:
        return {"ok": False, "error": "Insufficient quota"}

    balances[sender] = balances.get(sender, 0) - amount
    balances[receiver] = balances.get(receiver, 0) + amount
    return {"ok": True}

def transfer_quota_pr_fixed(balances, session_user, payload):
    sender = session_user  <span class="tok-comment"># Always trust verified session identity, never client body</span>
    receiver = payload.get("to_user")
    amount = payload.get("amount")

    if not isinstance(amount, int) or isinstance(amount, bool) or amount &lt;= 0:
        return {"ok": False, "error": "Amount must be a positive integer"}
    if not receiver or receiver == sender or receiver not in balances:
        return {"ok": False, "error": "Invalid recipient"}
    if balances.get(sender, 0) &lt; amount:
        return {"ok": False, "error": "Insufficient quota"}

    balances[sender] -= amount
    balances[receiver] += amount
    return {"ok": True}

weights = np.array([35.0, 10.0, 2.0])  <span class="tok-comment"># [P0, P1, P2] teaching weights</span>
cand_a = np.array([0.0, 1.0, 5.0])
cand_b = np.array([2.0, 1.0, 1.0])
score_a = float(np.dot(weights, cand_a))
score_b = float(np.dot(weights, cand_b))</code></pre>

<div class="out">=== PHAN A: CHUNG MINH 2 LOI P0 BI AN TRONG MOT PR NGAN ===
  [BUGGY] Khai thac 1 (gia mao from_user=alice): res={'ok': True} | balances={'alice': 100, 'bob': 450}
  [BUGGY] Khai thac 2 (gui so am -300)         : res={'ok': True} | balances={'alice': 200, 'bob': 350}
  [FIXED] Chan gia mao=True | Chan so am=True | Chuyen hop le=True | balances={'alice': 400, 'bob': 150}
  OK 3/3 (ban sua sau review chan sach hai lo hong P0)

=== PHAN B: TINH TAY DIEM TIN HIEU REVIEW (trong so gia dinh: P0=35, P1=10, P2=2) ===
  Ung vien A (soi ten bien/format truoc: 0 P0, 1 P1, 5 P2): 0*35 + 1*10 + 5*2 = 20/100
  Ung vien B (quet bao mat/du lieu truoc: 2 P0, 1 P1, 1 P2): 2*35 + 1*10 + 1*2 = 82/100
  Chenh lech nho thu tu uu tien                            : +62 diem

=== PHAN C: MO PHONG 1.000 BUOI REVIEW GIA DINH (seed=42, nguong minh hoa &gt;= 70/100) ===
  1. Soi nitpick truoc (de het gio) | TB:  35.6 | &gt;=70:   5.7% | ##
  2. Doc tuan tu tu dong 1 den cuoi | TB:  64.5 | &gt;=70:  42.7% | #################
  3. Quet theo tang rui ro (P0-&gt;P1)  | TB:  81.2 | &gt;=70:  79.2% | ################################</div>

<p><strong>How you say it matters as much as what you find.</strong> Big-tech rubrics evaluate collaboration signals during code review: sounding arrogant ("This code is terrible, why didn't you validate?") is a red flag even when you catch the right bug. Always use the <strong>Severity + Impact + Concrete Fix</strong> pattern:</p>

<table>
<thead>
<tr><th>Weak / abrasive comment</th><th>Strong, focused review comment (Severity + Impact + Fix)</th></tr>
</thead>
<tbody>
<tr><td>"Why are you reading <code>from_user</code> from body? That's a rookie mistake."</td><td>"<strong>[P0 — Security]</strong> Reading <code>from_user</code> from the request payload lets any logged-in user transfer someone else's quota. Let's derive <code>sender</code> from <code>session_user</code> and remove <code>from_user</code> from the request schema."</td></tr>
<tr><td>"Missing input validation here." (too vague)</td><td>"<strong>[P0 — Correctness]</strong> If a client sends <code>amount = -300</code>, <code>balance &lt; amount</code> is false and the sender gains credits from the receiver. Let's reject non-integer or <code>&lt;= 0</code> values up front and add a unit test for negative and zero amounts."</td></tr>
<tr><td>"Rename <code>b</code> to <code>balancesMap</code>." (untagged nitpick)</td><td>"<strong>[P3 — Nit, non-blocking]</strong> Consider naming <code>res</code> to <code>transferResult</code> for clarity — totally optional, fine to merge as-is once the P0 checks are in."</td></tr>
</tbody>
</table>

<p><strong>Attacker's perspective (why shallow reviews break real apps):</strong> attackers do not care whether your team uses camelCase or snake_case. They probe every endpoint that touches money, credits, quotas, or roles with three automated checks: (1) tampering with user IDs in request bodies (IDOR), (2) sending negative numbers, zero, floats, or booleans (<code>True == 1</code> in Python — notice <code>isinstance(amount, bool)</code> in our fixed code!), and (3) firing parallel identical requests to trigger a race condition — which brings us directly to Section 3.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting to mention what is GOOD or jumping to nitpicks before confirming intent.</strong> Start a review round with one 15-second summary: "Let me first understand the PR's goal — this adds student-to-student quota transfer — and I'll scan security, data integrity, concurrency, edge cases, and finally style." That single sentence shows senior structure before you even point at line 1.</p></div>

<h3>3. Concurrency questions: threads, locks, race conditions, and why single-threaded Node.js STILL races</h3>
<p>Concurrency rounds scare junior engineers because the bugs disappear when you run one request at a time. Note the clean boundary inside this course: full multi-threaded data-structure implementations (bounded blocking queue, ordered printing, multithreaded rate limiter in Java) are taught in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-3-8-dong-thoi">Lesson 3.8 — Concurrency coding</a>. In <strong>this</strong> lesson, we focus on what gets asked across backend, full-stack, and practical rounds: <strong>recognizing race conditions, explaining the exact broken interleaving, proving the fix, and preventing deadlocks</strong>.</p>

<p><strong>Everyday analogies:</strong></p>
<ul>
<li><strong>TOCTOU Race Condition (Time-of-Check to Time-of-Use):</strong> two cashiers glance at the same paper ledger at 10:00:00 and both read "100k remaining." Cashier A hands out 30k and writes 70k; Cashier B — who already read 100k a split second earlier — ALSO hands out 30k and overwrites 70k. Sixty thousand left the drawer, yet the ledger only dropped by thirty!</li>
<li><strong>Deadlock (Circular Wait):</strong> Person A picks up the left chopstick and waits for the right; Person B picks up the right chopstick and waits for the left. Neither puts theirs down, so both starve forever.</li>
</ul>

<h4>Myth-buster for Node.js developers: single-threaded JS STILL has race conditions across <code>await</code>!</h4>
<p>If you work with Node.js (and have studied the event loop in <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-2-event-loop">Node.js 2.2</a>), this is the #1 backend concurrency interview question to master. Yes, JavaScript executes synchronous lines on one thread — <strong>until it hits an <code>await</code></strong> (a PostgreSQL query, Redis call, or HTTP request). The moment Request 1 pauses at <code>await</code>, the event loop runs Request 2, which reads the <em>exact same stale balance</em> before Request 1 writes the update back!</p>

<p>Watch this happen deterministically in <code>chay/pvbt-2-4-dang-khac/03-concurrency-race-async.mjs</code>: an attacker fires <strong>20 parallel requests</strong> spending <code>30</code> LLM credits each against an account with only <code>100</code> credits. The only legal outcome is <strong>3 approved, 17 rejected, 10 credits left</strong>. Look at the buggy version versus our per-key <code>KeyedMutex</code> fix:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-concurrency-race-async.mjs (runnable Node.js demo — async TOCTOU vs per-key mutex)</span>

<span class="tok-comment">// BUGGY: Check-then-Act split across await -&gt; all 20 parallel requests read 100!</span>
class QuotaStoreBuggy {
  constructor(initialCredits) { this.credits = new Map(Object.entries(initialCredits)); }
  async spend(userId, cost) {
    const current = this.credits.get(userId) ?? 0;
    await tick(2);                  <span class="tok-comment">// Event loop yields here -&gt; 19 other requests also read 100</span>
    if (current &lt; cost) return { ok: false, remaining: current };
    await tick(2);
    const next = current - cost;    <span class="tok-comment">// Every request writes 100 - 30 = 70 (lost updates + overspend!)</span>
    this.credits.set(userId, next);
    return { ok: true, remaining: next };
  }
}

<span class="tok-comment">// FIXED: Per-key promise queue serializes requests for the SAME user without blocking OTHER users</span>
class KeyedMutex {
  constructor() { this.tails = new Map(); }
  async runExclusive(key, fn) {
    const prev = this.tails.get(key) ?? Promise.resolve();
    let release;
    const gate = new Promise((resolve) =&gt; { release = resolve; });
    const nextTail = prev.then(() =&gt; gate);
    this.tails.set(key, nextTail);
    await prev;
    try { return await fn(); }
    finally {
      release();
      if (this.tails.get(key) === nextTail) this.tails.delete(key);
    }
  }
}</code></pre>

<div class="out">[BUGGY TOCTOU] 20 request song song x 30 credit (so du goc 100): duyet=20/20 | tu choi=0/20 | so du cuoi=70 (LECH NGHIEM TRONG!)
[FIXED MUTEX ] 20 request song song x 30 credit (so du goc 100): duyet=3/20 | tu choi=17/20 | so du cuoi=10 (23.42 ms)
OK 6/6 (bao toan so du tuyet doi, khong khoa cheo giua cac user khac nhau)</div>

<p><strong>Crucial production follow-up that interviewers ALWAYS ask next:</strong> "Your <code>KeyedMutex</code> works inside one Node.js process — what if we run 4 backend replicas behind nginx?" Great catch! An in-memory lock only guards one container. Across multiple processes, push atomicity down to the shared store — either a single atomic SQL conditional update in <a href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">PostgreSQL</a> or an atomic Lua/lock script in Redis (covered in <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-4-nguyen-tu-rate-limit-lock">Node.js 12.4 — Atomicity, rate limiting &amp; distributed locks</a> and <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-1-race">Debugging Methodically 8.1</a>):</p>

<pre><code class="language-sql"><span class="tok-comment">-- Atomic single-statement guard in PostgreSQL (safe across multiple backend containers)</span>
<span class="tok-comment">-- (This SQL snippet is not executed here — needs PostgreSQL; equivalent atomic invariant ran in Demo 3 above)</span>
UPDATE user_quotas
SET credits = credits - $1
WHERE user_id = $2 AND credits &gt;= $1
RETURNING credits;</code></pre>

<h4>Multi-threaded lost updates &amp; Deadlock elimination by canonical lock ordering</h4>
<p>In Java, Python, Go, or C++ interviews, the two classic multi-threaded questions are: (1) proving why a read-modify-write counter drops updates without a mutex, and (2) spotting and fixing a <strong>bidirectional transfer deadlock</strong> (reviewed in OS theory at <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-6-1-deadlock">OS 6.1 — Deadlock &amp; Coffman conditions</a> and <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-1-deadlock-livelock">Java Core 10.1</a>). Run <code>chay/pvbt-2-4-dang-khac/04-concurrency-threads-deadlock.py</code> to see both happen live — we use <code>acquire(timeout=0.05)</code> to detect the circular wait safely without hanging, then eliminate it completely by always locking <code>min(src.id, dst.id)</code> first:</p>

<pre><code class="language-python"><span class="tok-comment"># 04-concurrency-threads-deadlock.py (runnable Python demo — lost update + canonical lock ordering)</span>
import threading

def transfer_unsafe(src, dst, amount, barrier):
    <span class="tok-comment"># Acquires src then dst -&gt; Thread 1 holds A waiting for B; Thread 2 holds B waiting for A!</span>
    with src.lock:
        barrier.wait()
        if not dst.lock.acquire(timeout=0.05):
            return "DEADLOCK_DETECTED"
        try:
            src.balance -= amount
            dst.balance += amount
            return "OK"
        finally:
            dst.lock.release()

def transfer_ordered(src, dst, amount):
    <span class="tok-comment"># Canonical lock ordering breaks Coffman's circular-wait condition permanently</span>
    if src.id == dst.id or amount &lt;= 0:
        return "NOOP"
    first, second = (src, dst) if src.id &lt; dst.id else (dst, src)
    with first.lock:
        with second.lock:
            if src.balance &lt; amount:
                return "INSUFFICIENT"
            src.balance -= amount
            dst.balance += amount
            return "OK"</code></pre>

<div class="out">=== PHAN A: LOST UPDATE TREN BO DEM DA LUONG (8 luong x 500 = 4.000) ===
  Khong dung Lock : 509/4000 (mat 3491 lan cap nhat)
  Co dung Lock    : 4000/4000 (chinh xac 100%)

=== PHAN B: DEADLOCK CHUYEN NGAN SACH HAI CHIEU (A-&gt;B va B-&gt;A) ===
  [KHONG XEP THU TU KHOA] A-&gt;B: DEADLOCK_DETECTED | B-&gt;A: DEADLOCK_DETECTED
  [XEP THU TU KHOA CHUAN] 200 luong doi chieu: 0 deadlock | LAB_A=1000, LAB_B=1000, tong=2000 (16.81 ms)
OK 6/6 (chung minh lost update, bat deadlock an toan va bao toan tong ngan sach)</div>

<p><em>Measurement note:</em> single run on the authoring machine (macOS arm64, Python 3.14.6) — exact lost-update count (<code>509/4000</code>) varies slightly across runs because thread scheduling is non-deterministic, while the locked and ordered versions stay 100% deterministic (<code>4000/4000</code> and <code>total=2000</code>).</p>

<div class="note-ct"><strong>Sample concurrency incidents from <code>notes.example</code> (for practice; collect your own):</strong>
<ul>
<li><strong>23/01 &amp; 26/01/2026 (racing auto-deploys):</strong> two push-triggered deploy pipelines raced against each other, leaving the database schema behind the new image (feed returned 500) and later colliding while recreating the backend container (causing <code>Exited (137)</code> + orphan containers). Fix: replaced parallel push triggers with a single manual serialized deploy script with a fixed order.</li>
<li><strong>11–12/03/2026 (parallel desktop app releases):</strong> multiple sessions triggered releases concurrently ⇒ <strong>11 version bumps in 4.5 hours</strong>, some bumped versions were never published, and one release was built twice on top of itself. Key discovery: GitHub Actions <code>concurrency:</code> <em>queues</em> overlapping runs rather than <em>blocking</em> duplicates. Fix: a single release script checking "no build running" and "version never published," plus a second workflow guard blocking overwrites of published releases.</li>
</ul>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — fixing a race condition with one global lock over the whole service.</strong> Putting a single global mutex around <code>spend()</code> stops the race for <code>tuan</code>, but forces <code>lan</code>, <code>minh</code>, and ten thousand unrelated users to wait in single file behind <code>tuan</code>'s slow DB query. In interviews, always mention lock granularity: shard by key (<code>userId</code> / <code>roomId</code>), keep the critical section as short as possible (never hold a lock across an unrelated external HTTP call), and prefer atomic database conditions when scaling past one instance.</p></div>

<h3>4. Pair programming: working with the interviewer like a real teammate</h3>
<p>In <a href="/courses/interview-prep/learn?lessonSlug=pv-7-2-live-coding">IT Interview Prep 7.2</a> you learned the fundamentals of thinking aloud on a single function. In big-tech and regional product pair-programming rounds, the challenge shifts up a notch: you inherit a small working codebase with existing tests and receive <strong>2 to 3 evolving requirements</strong> over 40 minutes while the interviewer actively collaborates with you (answering domain questions, suggesting edge cases, or gently nudging when you overcomplicate a design).</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Respect backward compatibility first</div><div class="lz-nsub">Run existing tests immediately. Use optional parameters with safe defaults (for example, <code>{ windowMs = 0 } = {}</code>) so legacy callers keep working with zero breaking changes.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Confirm domain invariants before coding each slice</div><div class="lz-nsub">Ask crisp, bounded questions: "Is the dedup window half-open (<code>diff &lt; windowMs</code>)?" "If delivery throws an error, should we still mark the alert as sent?" Interviewers reward engineers who surface hidden edge cases early.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ship vertical slices: test → implement → run all tests</div><div class="lz-nsub">Finish Requirement 1 cleanly with green tests before starting Requirement 2. If time runs out during Requirement 3, you still leave a working, tested, mergeable increment instead of a half-broken file.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Treat feedback as live collaboration, not criticism</div><div class="lz-nsub">When the interviewer says "What if the sink throws a 503?", respond: "Great catch — right now I update <code>lastSentAt</code> before calling <code>sink()</code>, which would falsely suppress the retry. Let's call <code>sink()</code> first and add a test for it."</div></div></div>
</div>

<p><strong>See a clean pair-programming increment in action:</strong> run <code>node chay/pvbt-2-4-dang-khac/05-pair-programming-feature.mjs</code>. Starting from a working <strong>LabFlow</strong> <code>AlertDispatcher</code> with 3 legacy tests, we add Requirement 1 (per-<code>(deviceId, alertType)</code> cooldown window <code>windowMs</code>) and Requirement 2 (<code>CRITICAL</code> bypass + immutable <code>getStats()</code> snapshot + sink-failure safety) without breaking a single legacy test:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 05-pair-programming-feature.mjs (runnable demo — incremental pair-programming extension)</span>
class AlertDispatcher {
  constructor(sink, { windowMs = 0 } = {}) {
    this.sink = sink;
    this.windowMs = windowMs;
    this.lastSentAt = new Map();
    this.stats = { sent: 0, suppressed: 0 };
  }

  dispatch(alert) {
    const { deviceId, alertType, severity = 'INFO', timestampMs } = alert;
    if (!deviceId || !alertType) throw new Error('Missing deviceId or alertType');

    const key = &#96;&#36;{deviceId}::&#36;{alertType}&#96;;
    const isCritical = severity === 'CRITICAL';

    <span class="tok-comment">// Req 1 &amp; Req 2: deduplicate non-CRITICAL alerts within half-open cooldown window</span>
    if (!isCritical &amp;&amp; this.windowMs &gt; 0) {
      const prev = this.lastSentAt.get(key);
      if (prev !== undefined &amp;&amp; timestampMs - prev &lt; this.windowMs) {
        this.stats.suppressed += 1;
        return { delivered: false, reason: 'SUPPRESSED_DUPLICATE' };
      }
    }

    <span class="tok-comment">// Call sink BEFORE updating dedup state so a 503 failure does not block immediate retries</span>
    this.sink(alert);
    this.lastSentAt.set(key, timestampMs);
    this.stats.sent += 1;
    return { delivered: true, reason: isCritical ? 'CRITICAL_BYPASS' : 'DELIVERED' };
  }

  getStats() {
    return { ...this.stats }; <span class="tok-comment">// defensive copy prevents caller mutation</span>
  }
}</code></pre>

<div class="out">=== BUOI PAIR PROGRAMMING: THEM TINH NANG KHONG LAM VO TEST CU ===
  PASS | Legacy 1: gui canh bao co ban khi khong truyen tuy chon windowMs
  PASS | Legacy 2: hai canh bao lien tiep van duoc gui khi mac dinh windowMs=0
  PASS | Legacy 3: bao loi ro rang khi thieu deviceId hoac alertType
  PASS | Req 1a: chan canh bao trung trong cua so 60.000 ms va cho gui lai dung moc 60.000 ms
  PASS | Req 1b: khac deviceId hoac khac alertType KHONG chan lan nhau
  PASS | Req 2a: canh bao CRITICAL luon vuot qua bo loc trung lap
  PASS | Req 2b: getStats tra ban sao an toan (caller khong sua duoc ben trong)
  PASS | Req 2c: neu sink nem loi thi KHONG ghi nhan dedup hay tang bo dem sent
OK 8/8 | Benchmark 50.000 canh bao: 7.12 ms | sent=9232, suppressed=40768</div>

<p><em>Measurement note:</em> single run on the authoring machine (macOS arm64, Node.js v26.8.1). Look closely at <code>Req 2c</code> — calling <code>this.sink(alert)</code> <em>before</em> mutating <code>lastSentAt</code> and <code>stats</code> is the exact same "no partial state corruption on failure" discipline you just practiced in Section 1!</p>

<h4>What if…? Three real curveballs during these practical rounds</h4>
<ul>
<li><strong>What if the unfamiliar debugging repo has NO test suite at all?</strong> Spend 3 minutes writing a tiny standalone reproduction script (even a 10-line <code>assert</code> file) before changing production code. Interviewers love seeing you turn a vague manual symptom into a repeatable automated red-to-green check.</li>
<li><strong>What if you spot an unrelated bug in the starter code during pair programming?</strong> Flag it out loud, note the risk in one sentence, and ask: "I noticed <code>lastSentAt</code> grows unbounded if millions of unique device IDs arrive — would you like me to add TTL eviction now, or park it as a follow-up so we finish Requirement 2 first?" Never silently go off on a 15-minute tangent.</li>
<li><strong>What if you genuinely disagree with the interviewer's suggestion?</strong> Stay curious and discuss concrete trade-offs instead of defending ego: "We could use an array scan here, which is simpler for 50 devices; if the prompt scales to 50,000 events, a <code>Map</code> gives O(1) lookup. Which scale should we optimize for right now?"</li>
</ul>

<h3>How companies run these rounds</h3>
<p>According to official engineering hiring guidance from <a href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">Google Careers</a>, <a href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">Amazon Jobs</a>, <a href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">Microsoft Careers</a>, and <a href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">Meta Careers</a>, hiring loops evaluate multiple independent signals rather than just "did the candidate memorize a trick?" While exact round mixes vary by company, team, and level, practical formats — debugging an existing codebase, reviewing a PR, reasoning about concurrency, and collaborative coding — are increasingly used (especially at product companies and for mid-level backend/infrastructure tracks) because they directly simulate day-to-day engineering work. Interviewers write structured feedback right after the session covering navigation speed, prioritization, edge-case rigor, code maintainability, and how pleasant it felt to solve a problem together.</p>

<h3>What interviewers will ask</h3>
<p>Practice answering these four level-graded questions out loud — notice how each follow-up tests whether you understand the mechanism rather than reciting buzzwords:</p>

<ol>
<li><strong>Intern / OJT level — "You open an unfamiliar 20-file repo with two failing tests and 35 minutes on the clock. What are your first three actions?"</strong>
  <ul>
  <li><em>Short model answer:</em> "First, I run the test suite untouched to see exact pass/fail counts and stack traces. Second, I read only the failing test and follow its call path into the service, marking state mutations and boundary checks. Third, I state a one-sentence hypothesis before making the smallest possible fix and re-running all tests."</li>
  <li><em>Follow-up "why":</em> "Why not start by reading every file in <code>src/</code> so you understand the whole architecture?" (Tests whether you manage time via demand-driven reading vs getting lost in irrelevant files.)</li>
  <li><em>Common mistake:</em> Randomly adding edits or refactoring code style before confirming the exact root cause.</li>
  </ul>
</li>
<li><strong>Fresher / New Grad level — "In a 25-minute code review round, how do you decide which issues to raise first?"</strong>
  <ul>
  <li><em>Short model answer:</em> "I scan top-down by risk tier: P0 security and data-integrity bugs (authorization, input sign/bounds, partial writes), then P1 correctness, concurrency, and resource leaks, then P2 test gaps, and only briefly tag P3 style nits at the end if time remains."</li>
  <li><em>Follow-up "why":</em> "In Python, why did we write <code>isinstance(amount, int) and not isinstance(amount, bool)</code> when validating a positive integer?" (Tests real language awareness: in Python, <code>bool</code> is a subclass of <code>int</code>, so <code>isinstance(True, int)</code> is <code>True</code>!)</li>
  <li><em>Common mistake:</em> Reading line 1 to line 60 sequentially and spending 12 minutes on variable naming before reaching a P0 bug at line 52.</li>
  </ul>
</li>
<li><strong>1–2 years experience — "Our Express/Node.js backend runs on a single thread. Why did a user manage to spend a 100-credit quota 20 times in parallel?"</strong>
  <ul>
  <li><em>Short model answer:</em> "Single-threaded JS only makes synchronous code atomic. Because the handler does read → <code>await</code> DB/network → check → <code>await</code> write, all 20 parallel requests suspend at the first <code>await</code> after reading <code>100</code>, pass the check, and overwrite each other (TOCTOU). In one process a per-key mutex fixes it; across multiple replicas we need an atomic DB conditional <code>UPDATE ... WHERE credits &gt;= $1</code> or a Redis atomic script."</li>
  <li><em>Follow-up "why":</em> "Why not use a single global lock across all users in Node.js?" (Tests lock granularity and throughput awareness — a global lock serializes unrelated users behind one slow I/O call.)</li>
  <li><em>Common mistake:</em> Claiming "Node.js cannot have race conditions because it has only one thread" or proposing an in-memory lock without mentioning multi-instance scaling.</li>
  </ul>
</li>
<li><strong>3+ years experience — "Two background workers transfer budgets between accounts <code>A → B</code> and <code>B → A</code> concurrently and occasionally hang forever. How do you diagnose and permanently prevent this?"</strong>
  <ul>
  <li><em>Short model answer:</em> "That's a classic circular-wait deadlock (Thread 1 holds A waiting for B; Thread 2 holds B waiting for A). I confirm it via thread dumps/lock wait metrics, and fix it permanently by enforcing a global canonical lock ordering — always locking the lower account ID first — which breaks Coffman's circular-wait condition without needing a global coarse lock."</li>
  <li><em>Follow-up "why":</em> "What if two accounts have the exact same ID (self-transfer <code>A → A</code>)?" (Tests edge-case awareness: acquiring a non-reentrant mutex twice on the same thread self-deadlocks immediately, so guard <code>if src.id == dst.id: return NOOP</code>!)</li>
  <li><em>Common mistake:</em> Adding random <code>sleep()</code> delays or a catch-all retry loop without removing the underlying circular lock order.</li>
  </ul>
</li>
</ol>

<p>Continue to <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-5-ke-hoach-luyen">Lesson 2.5 — Weekly practice plan on Code Lab with timed sessions and an error log</a>, revisit <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-3-cham-big-tech">Lesson 2.3 — How big tech scores a coding round</a>, or preview <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-3-8-dong-thoi">Lesson 3.8 — Concurrency coding</a>. You can also explore the <a href="/roadmap/backend">/roadmap/backend</a> and <a href="/roadmap/nodejs">/roadmap/nodejs</a> learning paths.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run the unfamiliar-codebase debugging drill: <code>node chay/pvbt-2-4-dang-khac/01-debug-unfamiliar-labflow.mjs</code>. Read the Phase 1 failure output first, locate the exact 3 lines in <code>LabFlowServiceBuggy</code> that caused <code>T2</code>, <code>T3</code>, and <code>T5</code> to fail, and verify how <code>LabFlowServiceFixed</code> reaches <code>OK 6/6</code>.</li>
<li>Run the code-review triage drill: <code>.venv/bin/python chay/pvbt-2-4-dang-khac/02-code-review-triage.py</code>. Verify both P0 exploits on <code>transfer_quota_pr_buggy</code>, then practice saying aloud (in English, 30 seconds each) a <code>[P0]</code> review comment for both bugs using the <strong>Severity + Impact + Concrete Fix</strong> format.</li>
<li>Run both concurrency demos: <code>node chay/pvbt-2-4-dang-khac/03-concurrency-race-async.mjs</code> and <code>.venv/bin/python chay/pvbt-2-4-dang-khac/04-concurrency-threads-deadlock.py</code>. Observe <code>duyet=20/20</code> dropping to <code>duyet=3/20</code> and <code>DEADLOCK_DETECTED</code> dropping to <code>0 deadlock</code> with canonical lock ordering.</li>
<li>Run the pair-programming drill: <code>node chay/pvbt-2-4-dang-khac/05-pair-programming-feature.mjs</code>. Then open the file and add one more incremental Requirement 3 yourself — a <code>resetStats()</code> method plus a unit test verifying it resets <code>sent</code> and <code>suppressed</code> to <code>0</code> without clearing <code>lastSentAt</code> — and re-run to confirm every legacy and new test stays green.</li>
</ol>
<p><strong>Done when:</strong> all five scripts in <code>chay/pvbt-2-4-dang-khac/</code> pass cleanly (<code>OK 6/6</code>, <code>OK 3/3</code>, <code>OK 6/6</code>, <code>OK 6/6</code>, <code>OK 8/8</code>), your added <code>resetStats()</code> test passes without breaking any legacy test, and you have spoken two structured <code>[P0]</code> review comments out loud.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Surgical fix</span><span class="v">The smallest targeted change that resolves a verified root cause without rewriting unrelated working code or introducing regressions.</span></div>
<div class="kv"><span class="k">Partial state corruption</span><span class="v">Mutating one resource (such as stock or balance) before a later validation throws, leaving the system in an inconsistent state.</span></div>
<div class="kv"><span class="k">Risk-first review triage</span><span class="v">Scanning a pull request in strict priority order — P0 security/data integrity, P1 correctness/concurrency, P2 maintainability, P3 nits — rather than top-to-bottom.</span></div>
<div class="kv"><span class="k">IDOR (Insecure Direct Object Reference)</span><span class="v">A P0 authorization flaw where the server trusts a user or resource ID from the client request body instead of the authenticated session.</span></div>
<div class="kv"><span class="k">TOCTOU (Time-of-Check to Time-of-Use)</span><span class="v">A race condition where shared state changes between the check (<code>if balance &gt;= cost</code>) and the update — common even in single-threaded Node.js across <code>await</code>.</span></div>
<div class="kv"><span class="k">Canonical lock ordering</span><span class="v">Acquiring multiple locks in a fixed global order (such as ascending account ID) to break Coffman's circular-wait deadlock condition permanently.</span></div>
<div class="kv"><span class="k">Vertical slice (pair programming)</span><span class="v">Shipping one small, complete, backward-compatible requirement with green tests before starting the next requirement.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Debugging an unfamiliar codebase under a 40-minute clock rewards demand-driven navigation: run the test suite first, trace only the failing call path, verify state mutations and boundaries, and apply minimal surgical fixes.</li>
<li>In code review rounds, scan by risk tier (P0 security/data loss → P1 correctness/concurrency → P2 design/tests → P3 nits) and deliver every comment with Severity + Impact + Concrete Fix.</li>
<li>Single-threaded Node.js is NOT immune to race conditions: any check-then-act split across <code>await</code> creates a TOCTOU window exploitable by parallel requests; guard with per-key serialization in one process or atomic DB/Redis operations across replicas.</li>
<li>Prevent multi-threaded lost updates with narrow locks, and eliminate circular-wait deadlocks permanently using canonical lock ordering (plus a self-transfer guard when <code>src.id == dst.id</code>).</li>
<li>In pair programming, protect backward compatibility, confirm domain invariants before coding, deliver small test-backed slices, and treat interviewer questions like real teammate collaboration.</li>
<li>Keep sample concurrency and debugging stories ready from <code>notes.example</code> (racing deploys, parallel desktop releases, and verifying concurrent load before blaming an LLM model).</li>
</ul>

<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How We Hire</span><span class="lc-sub">Official overview of how Google structures technical evaluations, coding/problem-solving signals, and team collaboration (English).</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — SDE II Interview Prep</span><span class="lc-sub">Official Amazon guide to coding, maintainable code quality, edge-case testing, and engineering evaluation areas (English).</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring Tips</span><span class="lc-sub">Official guidance on collaborative problem-solving, asking clarifying questions, and working through real-world code scenarios (English).</span></span>
</a>
<a class="link-card" href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Meta Careers — SWE Onsite Prep</span><span class="lc-sub">Meta's page about its software engineer onsite, with a link to the full interview guide.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Official reference for asynchronous execution, Promises, timers, and the <code>node:assert</code> / <code>node:perf_hooks</code> modules used in this lesson (English).</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python 3 Official Documentation</span><span class="lc-sub">Official reference for <code>threading.Lock</code>, <code>threading.Barrier</code>, lock timeouts, and Python type semantics (English).</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.4 · Các dạng vòng kỹ thuật thực chiến ngoài thuật toán thuần</span>
<h2>Không phải vòng kỹ thuật nào cũng là bảng trắng vẽ thuật toán: cách vượt qua gỡ lỗi mã lạ, review code, đồng thời và lập trình cặp</h2>
<p class="lead">Nhiều ứng viên chỉ cày đề thuật toán từ trang giấy trắng, rồi đứng hình khi một đội sản phẩm khu vực hay vòng phỏng vấn big tech mở sẵn một kho mã nhiều tệp và yêu cầu sửa bộ test đang đỏ, review một pull request (yêu cầu gộp mã) dài 40 dòng, bắt một lỗi đồng thời (concurrency), hoặc lập trình cặp (pair programming) thêm tính năng mới trong 40 phút. Bốn dạng vòng thực chiến này đo đúng việc bạn sẽ làm ngày đầu tiên đi làm — đọc mã người khác nhanh, sắp xếp ưu tiên rủi ro, suy luận về trạng thái dùng chung và phối hợp bình tĩnh dưới đồng hồ đếm ngược. Bài này cho bạn cẩm nang cụ thể kèm năm chương trình chạy thật cho cả bốn dạng vòng.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-1-quy-trinh">Gỡ lỗi có phương pháp 1.1</a>, <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-2-1-ban-do-thu-muc">Đọc code cũ &amp; Refactor 2.1 — Hình dáng repo</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-4-2-viet-review">Làm việc nhóm Agile 4.2 — Viết nhận xét review có ích</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-5-1-race">Hệ điều hành 5.1 — Race condition tái hiện được</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-7-2-live-coding">IT Interview Prep 7.2 — Code trực tiếp và lập trình cặp</a>: vòng lặp gỡ lỗi 6 bước, đọc sơ đồ thư mục, phép lịch sự khi review hằng ngày, lý thuyết race cơ bản và thói quen nghĩ thành tiếng trên một hàm đơn. Ta <strong>không</strong> giảng lại những nền tảng đó; bài này đi thẳng vào cách thi đấu cả bốn dạng dưới áp lực 35–45 phút của thang chấm big tech và công ty khu vực, nơi thứ tự ưu tiên và lời dẫn của bạn được chấm trực tiếp từng phút.</p></div>

<p><strong>Liên tưởng đời thường:</strong> vòng thuật toán cổ điển giống <strong>bài thi toán tự luận một mình</strong> — bạn dựng lời giải từ tờ giấy trắng. Bốn dạng vòng thực chiến này giống <strong>ca trực nội trú ở bệnh viện</strong>: bệnh nhân đã nằm sẵn trên bàn (codebase hoặc PR), hồ sơ do bác sĩ khác ghi lại, hai điều dưỡng có thể đang cập nhật cùng một bệnh án lúc song song (đồng thời), và bác sĩ trưởng khoa đứng ngay cạnh xem bạn ưu tiên cứu chỗ nguy hiểm nào trước (lập trình cặp).</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Gỡ lỗi mã lạ (Unfamiliar codebase debugging)</span><span class="lz-v">Bạn nhận một repo mini nhiều tệp đang có test đỏ hoặc báo lỗi. Tín hiệu được chấm: định vị nhanh, khoanh vùng theo giả thuyết, vá gọn tối thiểu không làm hỏng chỗ khác.</span></div>
<div class="lz-layer"><span class="lz-k">2. Vòng review code (Code review round)</span><span class="lz-v">Bạn nhận một pull request ngắn chứa lẫn lỗ hổng bảo mật, lỗi logic, lỗi đồng thời và lỗi phong cách. Tín hiệu được chấm: ưu tiên rủi ro (P0/P1 trước lỗi vặt) và góp ý xây dựng có bằng chứng.</span></div>
<div class="lz-layer"><span class="lz-k">3. Đồng thời &amp; trạng thái dùng chung (Concurrency)</span><span class="lz-v">Bạn chẩn đoán hoặc sửa race condition (kể cả xen kẽ <code>await</code> trong Node.js), mất cập nhật (lost update) hay bế tắc khoá (deadlock). Tín hiệu được chấm: chỉ đúng nhịp xen kẽ hỏng, chọn cơ chế khoá/nguyên tử gọn nhất, không giết thông lượng.</span></div>
<div class="lz-layer"><span class="lz-k">4. Lập trình cặp (Pair programming)</span><span class="lz-v">Bạn mở rộng một module sẵn có cùng người phỏng vấn qua các yêu cầu tăng dần. Tín hiệu được chấm: chạy test cũ trước, xác nhận bất biến, làm từng lát nhỏ xanh test, đón gợi ý như đồng đội thật.</span></div>
</div>

<table>
<thead>
<tr><th>Dạng vòng</th><th>Đề bài trao tay</th><th>Tín hiệu cao nhất trên phiếu chấm</th><th>Cách trượt phổ biến nhất</th></tr>
</thead>
<tbody>
<tr><td><strong>Gỡ lỗi mã lạ</strong></td><td>Repo khởi đầu + mô tả lỗi hoặc test đỏ</td><td>Tái hiện trước, lần theo luồng dữ liệu, khoanh nguyên nhân gốc có chứng cứ</td><td>Ngồi đọc từ dòng 1 mọi tệp mất 15 phút, hoặc viết lại cả hàm đang chạy tốt</td></tr>
<tr><td><strong>Review code</strong></td><td>Diff PR 30–120 dòng + tóm tắt ticket</td><td>Bắt lỗ hổng P0 bảo mật/dữ liệu trước lỗi vặt P2; giọng góp ý tôn trọng</td><td>Mất nửa buổi tranh luận đặt tên biến/dấu cách trong khi bỏ sót lỗi vượt quyền</td></tr>
<tr><td><strong>Đồng thời</strong></td><td>Dịch vụ bất đồng bộ hoặc đoạn đa luồng lỗi chập chờn</td><td>Chỉ đúng trình tự xen kẽ gây lỗi và sửa gọn không tạo nút cổ chai hay deadlock</td><td>Tin "Node.js đơn luồng nên không có race" hoặc khoá hai tài nguyên trái thứ tự</td></tr>
<tr><td><strong>Lập trình cặp</strong></td><td>Module đang chạy + 2–3 yêu cầu bổ sung dần</td><td>Giữ tương thích ngược, tiến từng bước có test, kiểm tra định kỳ với người phỏng vấn</td><td>Im lặng gõ 10 phút liền, bỏ quên test cũ, hoặc cãi lại gợi ý theo kiểu phòng thủ</td></tr>
</tbody>
</table>

<h3>1. Gỡ lỗi mã lạ trong 40 phút: đọc có bản đồ, tái hiện trước khi sửa, vá gọn tối thiểu</h3>
<p>Lúc đi làm hằng ngày bạn có vài tiếng để làm quen với kho mã (đã học ở <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-2-2-lan-request">Đọc code cũ 2.2 — Lần một request</a>). Trong vòng phỏng vấn 40 phút, đọc tuần tự từng tệp từ đầu tới cuối chắc chắn sẽ hết giờ trước khi chạm tới dòng lỗi. Thay vào đó, hãy coi một codebase lạ như căn nhà tối bị nhảy cầu dao: <strong>bắt đầu từ đúng triệu chứng hỏng (test đỏ hoặc điểm vào) rồi chỉ lần ngược theo đúng những tệp chạy qua đường đi đó</strong>.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Phút 0–5</span><span class="lz-t">Chạy bộ test có sẵn trước tiên</span><span class="lz-d">Chưa sửa một ký tự nào, chạy ngay bộ test hoặc kịch bản tái hiện. Đọc chính xác thông báo lỗi, giá trị kỳ vọng vs thực tế và số dòng trong stack trace — để máy chạy chỉ thẳng cho bạn tệp nào đáng đọc.</span></div>
<div class="lz-step"><span class="lz-k">Phút 5–15</span><span class="lz-t">Lần theo dữ liệu &amp; chỗ sửa trạng thái</span><span class="lz-d">Chỉ mở đúng chuỗi gọi hàm từ test đỏ vào lớp nghiệp vụ. Đánh dấu mọi dòng <em>đọc</em> hoặc <em>làm biến đổi</em> trạng thái dùng chung (mảng, map, bộ đếm, bản ghi CSDL) và mọi phép so sánh biên (<code>&lt;</code> vs <code>&lt;=</code>).</span></div>
<div class="lz-step"><span class="lz-k">Phút 15–30</span><span class="lz-t">Nêu giả thuyết rồi vá gọn từng gốc</span><span class="lz-d">Nói thành tiếng: "Em nghi Test 3 hỏng vì tồn kho bị trừ trước khi kiểm xung đột phòng ném lỗi. Em kiểm chứng rồi dời bước kiểm điều kiện lên trước." Sửa từng nguyên nhân gốc và chạy lại test sau mỗi lần vá.</span></div>
<div class="lz-step"><span class="lz-k">Phút 30–40</span><span class="lz-t">Soát hàm họ hàng &amp; thêm test chặn tái phát</span><span class="lz-d">Tự hỏi: "Còn hàm nào khác mắc cùng kiểu lỗi không?" Thêm một test biên để lỗi không quay lại âm thầm, rồi tóm gọn nguyên nhân và rủi ro còn lại.</span></div>
</div>

<p><strong>Nhìn tận mắt trên một codebase mini chạy thật:</strong> trong <code>chay/pvbt-2-4-dang-khac/01-debug-unfamiliar-labflow.mjs</code>, tưởng tượng người phỏng vấn trao cho bạn dịch vụ đặt phòng kiêm mượn thiết bị <strong>LabFlow</strong> có sẵn 6 test, và ngay lần chạy đầu đã <strong>đỏ 3/6 test</strong>. Để ý cách chạy bộ test lập tức bóc trần ba nhóm nguyên nhân gốc hoàn toàn khác nhau: (1) lỗi biên khoảng nửa mở (dùng <code>&lt;=</code> thay vì <code>&lt;</code>), (2) hỏng trạng thái từng phần — <em>partial state corruption</em> (trừ tồn kho thiết bị <em>trước</em> khi kiểm xung đột phòng, khiến lượt đặt bị từ chối âm thầm làm bốc hơi thiết bị!), và (3) đột biến ngoài ý muốn mảng gốc của người gọi do gọi <code>.sort()</code> tại chỗ.</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-debug-unfamiliar-labflow.mjs (demo chạy thật — mã lỗi ban đầu vs bản vá gọn tối thiểu)</span>

<span class="tok-comment">// --- MÃ LẠ BAN ĐẦU (CÒN 3 LỖI ẨN) ---</span>
function isSlotConflictBuggy(a, b) {
  if (a.roomId !== b.roomId) return false;
  <span class="tok-comment">// LỖI 1: dùng &lt;= thay vì &lt; cho khoảng nửa mở [start, end) -&gt; [8,10) và [10,12) báo trùng oan</span>
  return a.start &lt;= b.end &amp;&amp; b.start &lt;= a.end;
}

class LabFlowServiceBuggy {
  constructor(initialStock) {
    this.stock = { ...initialStock };
    this.bookings = [];
  }

  bookRoomAndDevice({ studentId, roomId, start, end, deviceId, qty }) {
    if (qty &lt;= 0) throw new Error('Invalid quantity');
    <span class="tok-comment">// LỖI 2: trừ tồn kho TRƯỚC khi kiểm xung đột phòng -&gt; đặt lỗi nhưng kho vẫn bị hao!</span>
    if ((this.stock[deviceId] ?? 0) &lt; qty) throw new Error('Out of stock');
    this.stock[deviceId] -= qty;

    const candidate = { studentId, roomId, start, end, deviceId, qty };
    for (const existing of this.bookings) {
      if (isSlotConflictBuggy(existing, candidate)) throw new Error('Room conflict');
    }
    this.bookings.push(candidate);
    return candidate;
  }

  listStudentBookings(studentId, sortInput) {
    <span class="tok-comment">// LỖI 3: .sort() sửa tại chỗ làm đột biến mảng đầu vào của caller!</span>
    const list = sortInput ?? this.bookings.filter((b) =&gt; b.studentId === studentId);
    return list.sort((a, b) =&gt; a.start - b.start);
  }
}

<span class="tok-comment">// --- BẢN VÁ GỌN TỐI THIỂU (kiểm đủ điều kiện trước khi ghi; nửa mở &lt;; sao chép trước khi sort) ---</span>
function isSlotConflictFixed(a, b) {
  if (a.roomId !== b.roomId) return false;
  return a.start &lt; b.end &amp;&amp; b.start &lt; a.end;
}

class LabFlowServiceFixed {
  constructor(initialStock) {
    this.stock = { ...initialStock };
    this.bookings = [];
  }

  bookRoomAndDevice({ studentId, roomId, start, end, deviceId, qty }) {
    if (qty &lt;= 0 || start &gt;= end) throw new Error('Invalid booking request');
    if ((this.stock[deviceId] ?? 0) &lt; qty) throw new Error('Out of stock');

    const candidate = { studentId, roomId, start, end, deviceId, qty };
    for (const existing of this.bookings) {
      if (isSlotConflictFixed(existing, candidate)) throw new Error('Room conflict');
    }

    <span class="tok-comment">// Chỉ thay đổi trạng thái SAU KHI mọi điều kiện tiên quyết đều đạt</span>
    this.stock[deviceId] -= qty;
    this.bookings.push(candidate);
    return candidate;
  }

  listStudentBookings(studentId, sortInput) {
    const source = sortInput ?? this.bookings.filter((b) =&gt; b.studentId === studentId);
    return [...source].sort((a, b) =&gt; a.start - b.start);
  }
}</code></pre>

<div class="out">=== PHA 1: CHAY TEST TREN MA LA BAN DAU (BUGGY) ===
  PASS | T1: dat phong binh thuong
  FAIL | T2: hai ca noi duoi [8,10) va [10,12) KHONG duoc xung dot -&gt; Room conflict
  FAIL | T3: xung dot phong KHONG duoc lam hao ton kho thiet bi -&gt; ton kho bi ro ri: con 0, ky vong 1
…
  PASS | T4: khac phong cung gio phai thanh cong
  FAIL | T5: listStudentBookings KHONG duoc sua mang dau vao cua caller -&gt; mang goc cua caller bi dot bien!
…
  PASS | T6: chan het hang khi vuot ton kho
-&gt; Ket qua: 3/6

=== PHA 2: SAU KHI KHOANH VUNG VA SUA 3 LOI (FIXED) ===
  PASS | T1: dat phong binh thuong
  PASS | T2: hai ca noi duoi [8,10) va [10,12) KHONG duoc xung dot
  PASS | T3: xung dot phong KHONG duoc lam hao ton kho thiet bi
  PASS | T4: khac phong cung gio phai thanh cong
  PASS | T5: listStudentBookings KHONG duoc sua mang dau vao cua caller
  PASS | T6: chan het hang khi vuot ton kho
-&gt; Ket qua: 6/6

OK 6/6 | Benchmark 2.000 luot dat lien tiep (20 phong): 11.52 ms | ton kho con: 18000</div>

<p><em>Ghi chú phép đo:</em> một lần chạy trên máy soạn (macOS arm64, Node.js v26.8.1) — thời gian trên máy bạn sẽ khác. Lưu ý ranh giới khoá học: gỡ lỗi ở tầng hạ tầng/máy chủ (Linux chậm, deploy hỏng, DNS bí ẩn) sẽ học sâu ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-2-troubleshooting">Bài 5.2 — Gỡ lỗi SRE trực tiếp</a>.</p>

<div class="note-ct"><strong>Bài học gỡ lỗi mẫu từ notes.example<code></code>:</strong> khi kiểm thử cổng LLM nhiều nhà cung cấp trên <code>notes.example</code>, lỗi <code>Upstream stream ended without a terminal response event</code> từng suýt bị kết luận là "model hỏng". Khi kiểm tra xem hệ thống còn chạy gì khác không, hoá ra có một phép đo tải khác đang chạy chồng cùng thời điểm; đo lại lúc vắng thì cổng chạy đúng hoàn toàn. Trong vòng phỏng vấn gỡ lỗi, đừng bao giờ vội đổ lỗi cho thư viện hay máy chủ ngoài trước khi kiểm điều kiện đầu vào và tác vụ chạy chồng (ôn thêm ở <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-3-khoanh-vung">Gỡ lỗi có phương pháp 1.3 — Khoanh vùng theo tầng</a>).</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết lại toàn bộ mã lạ thay vì vá gọn có kiểm chứng.</strong> Khi thấy tệp khởi đầu hơi lộn xộn trong vòng gỡ lỗi, phản xạ hay gặp là đổi tên lớp, định dạng lại vòng lặp hoặc đập đi viết lại từ đầu. Cách đó đốt sạch 20 phút và dễ đẻ thêm lỗi mới làm đỏ các test đang xanh. Hãy giữ bản sửa nhỏ nhất có thể, chứng minh từng lỗi bằng test trước, còn ý tưởng refactor rộng hơn thì nói miệng ở cuối buổi ("Khi test đã xanh, em sẽ đánh chỉ mục lịch đặt theo <code>roomId</code> để tránh quét <code>O(n)</code>").</p></div>

<h3>2. Vòng review code có trọng tâm: bắt lỗi P0/P1 trước, nói sao cho đồng đội muốn sửa</h3>
<p>Nhiều hãng big tech và công ty sản phẩm khu vực có <strong>vòng review code (code review round)</strong> kéo dài 25–30 phút (độc lập hoặc ghép với gỡ lỗi). Bạn được đưa một pull request ngắn — thường 30 tới 120 dòng — kèm câu hỏi: "Giả sử đồng đội mở PR này, bạn review thành tiếng đi." Checklist review hằng ngày đã học ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-4-4-checklist">Làm việc nhóm Agile 4.4</a>; điều tách biệt Hire với No-Hire trong phòng phỏng vấn là <strong>khả năng phân tầng rủi ro (severity triage) dưới áp lực thời gian</strong>.</p>

<p><strong>Liên tưởng đời thường:</strong> hãy tưởng tượng bạn đi nghiệm thu an toàn căn nhà trước khi bàn giao cho gia đình ở. Nếu bạn mất 20 phút ghi biên bản khung tranh treo hơi lệch và sơn hòm thư chưa đều màu, trong khi đi lướt qua cột chịu lực đang nứt và dây điện trần hở lõi, bạn đã trượt buổi nghiệm thu — dù mọi nhận xét nhỏ kia đều không sai chữ nào.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">P0 — Chặn gộp (Bảo mật &amp; Mất dữ liệu)</span><span class="lz-v">Vượt quyền xác thực (IDOR), lỗ hổng chèn mã (injection), lộ khoá bí mật, khai thác số âm/tràn số, ghi dở dang hay race condition làm sai tiền/hạn mức. <strong>Luôn quét tầng này đầu tiên.</strong></span></div>
<div class="lz-layer"><span class="lz-k">P1 — Cao (Đúng đắn &amp; Độ tin cậy)</span><span class="lz-v">Sót ca biên (null/rỗng/ngưỡng), nuốt ngoại lệ (swallowed exception), thiếu timeout/retry, vòng lặp không chặn hoặc rò rỉ bộ nhớ, truy vấn N+1 trên đường nóng.</span></div>
<div class="lz-layer"><span class="lz-k">P2 — Trung bình (Thiết kế &amp; Bảo trì)</span><span class="lz-v">Thiếu unit test cho nhánh quan trọng, hợp đồng API mập mờ, phụ thuộc chặt khó mở rộng về sau.</span></div>
<div class="lz-layer"><span class="lz-k">P3 — Lỗi vặt (Nitpick — Phong cách)</span><span class="lz-v">Đặt tên biến, thụt lề, cú pháp thay thế mà linter tự sửa được. Luôn gắn nhãn <code>[nit]</code> rõ ràng và tuyệt đối không tiêu quá 10% thời gian buổi vào đây.</span></div>
</div>

<h4>Nhìn rõ bằng mã và con số: hai lỗ hổng P0 giấu trong 15 dòng + vì sao thứ tự review quyết định điểm</h4>
<p>Xem tệp <code>chay/pvbt-2-4-dang-khac/02-code-review-triage.py</code>. Giả sử đồng đội mở một PR 15 dòng cho <strong>LabFlow</strong> cho phép sinh viên chuyển hạn mức in ấn/token LLM cho nhau. Nhìn thoáng qua mã khá sạch sẽ dễ đọc — nhưng kẻ tấn công có thể rút cạn tài khoản người khác theo <strong>hai cách riêng biệt</strong>:</p>
<ul>
<li><strong>Khai thác 1 (P0 IDOR — Vượt quyền tham chiếu đối tượng trực tiếp):</strong> hàm đọc <code>sender = payload.get("from_user")</code> từ phần thân JSON do người dùng gửi lên thay vì lấy từ phiên đăng nhập đã xác thực <code>session_user</code>. Đăng nhập bằng tài khoản <code>bob</code>, kẻ xấu chỉ cần gửi <code>from_user: "alice"</code> để tự chuyển 400 credit của <code>alice</code> sang cho mình!</li>
<li><strong>Khai thác 2 (P0 Đánh cắp bằng số âm):</strong> kể cả đã sửa <code>sender</code>, mã lại quên chặn <code>amount &lt;= 0</code>. Đăng nhập bằng <code>bob</code> (số dư 50), kẻ xấu gửi <code>amount: -300</code> cho <code>alice</code>. Vì <code>50 &lt; -300</code> ra <code>False</code> nên qua cửa kiểm tra, <code>bob</code> nhận <code>50 - (-300) = 350</code>, còn <code>alice</code> bị trừ oan 300!</li>
</ul>

<p>Giờ nhìn phép toán tín hiệu phỏng vấn trên một <strong>mô hình giảng dạy giả định</strong> (ghi rõ: đây là ví dụ minh hoạ để thấy trực giác, không phải bảng điểm nội bộ của công ty nào): giả sử một PR 25 phút ẩn <code>2</code> lỗi P0 (mỗi lỗi <code>35</code> điểm), <code>2</code> lỗi P1 (<code>10</code> điểm) và <code>5</code> lỗi vặt P2/P3 (<code>2</code> điểm), tổng <code>100</code> điểm theo công thức <code>S = 35·n<sub>P0</sub> + 10·n<sub>P1</sub> + 2·n<sub>P2</sub></code>:</p>
<ul>
<li><strong>Tính tay nhỏ:</strong> Ứng viên A (soi lỗi vặt trước) bắt được <code>0</code> P0, <code>1</code> P1 và đủ <code>5</code> lỗi vặt ⇒ <code>0×35 + 1×10 + 5×2 = 20/100</code>. Ứng viên B (quét theo tầng rủi ro trước) bắt gọn <code>2</code> P0, <code>1</code> P1 và chỉ <code>1</code> lỗi vặt ⇒ <code>2×35 + 1×10 + 1×2 = 82/100</code> — hơn tới <strong>+62 điểm</strong> với cùng tốc độ đọc mã!</li>
<li><strong>Kiểm chứng bằng Python + <code>numpy</code></strong> (<code>.venv/bin/python chay/pvbt-2-4-dang-khac/02-code-review-triage.py</code>, 1.000 buổi review tổng hợp, <code>seed=42</code>):</li>
</ul>

<pre><code class="language-python"><span class="tok-comment"># 02-code-review-triage.py (demo chạy thật — hai lỗ hổng P0 ẩn + mô hình điểm ưu tiên review)</span>
import numpy as np

def transfer_quota_pr_buggy(balances, session_user, payload):
    <span class="tok-comment"># LỖI BẢO MẬT P0: tin from_user từ request body thay vì session_user đã xác thực!</span>
    sender = payload.get("from_user")
    receiver = payload.get("to_user")
    amount = payload.get("amount", 0)

    <span class="tok-comment"># LỖI KHAI THÁC P0: không chặn số âm -&gt; bob gửi -300 để lấy trộm 300 từ alice!</span>
    if balances.get(sender, 0) &lt; amount:
        return {"ok": False, "error": "Insufficient quota"}

    balances[sender] = balances.get(sender, 0) - amount
    balances[receiver] = balances.get(receiver, 0) + amount
    return {"ok": True}

def transfer_quota_pr_fixed(balances, session_user, payload):
    sender = session_user  <span class="tok-comment"># Luôn lấy danh tính từ phiên xác thực, không bao giờ tin body</span>
    receiver = payload.get("to_user")
    amount = payload.get("amount")

    if not isinstance(amount, int) or isinstance(amount, bool) or amount &lt;= 0:
        return {"ok": False, "error": "Amount must be a positive integer"}
    if not receiver or receiver == sender or receiver not in balances:
        return {"ok": False, "error": "Invalid recipient"}
    if balances.get(sender, 0) &lt; amount:
        return {"ok": False, "error": "Insufficient quota"}

    balances[sender] -= amount
    balances[receiver] += amount
    return {"ok": True}

weights = np.array([35.0, 10.0, 2.0])  <span class="tok-comment"># Trọng số giảng dạy [P0, P1, P2]</span>
cand_a = np.array([0.0, 1.0, 5.0])
cand_b = np.array([2.0, 1.0, 1.0])
score_a = float(np.dot(weights, cand_a))
score_b = float(np.dot(weights, cand_b))</code></pre>

<div class="out">=== PHAN A: CHUNG MINH 2 LOI P0 BI AN TRONG MOT PR NGAN ===
  [BUGGY] Khai thac 1 (gia mao from_user=alice): res={'ok': True} | balances={'alice': 100, 'bob': 450}
  [BUGGY] Khai thac 2 (gui so am -300)         : res={'ok': True} | balances={'alice': 200, 'bob': 350}
  [FIXED] Chan gia mao=True | Chan so am=True | Chuyen hop le=True | balances={'alice': 400, 'bob': 150}
  OK 3/3 (ban sua sau review chan sach hai lo hong P0)

=== PHAN B: TINH TAY DIEM TIN HIEU REVIEW (trong so gia dinh: P0=35, P1=10, P2=2) ===
  Ung vien A (soi ten bien/format truoc: 0 P0, 1 P1, 5 P2): 0*35 + 1*10 + 5*2 = 20/100
  Ung vien B (quet bao mat/du lieu truoc: 2 P0, 1 P1, 1 P2): 2*35 + 1*10 + 1*2 = 82/100
  Chenh lech nho thu tu uu tien                            : +62 diem

=== PHAN C: MO PHONG 1.000 BUOI REVIEW GIA DINH (seed=42, nguong minh hoa &gt;= 70/100) ===
  1. Soi nitpick truoc (de het gio) | TB:  35.6 | &gt;=70:   5.7% | ##
  2. Doc tuan tu tu dong 1 den cuoi | TB:  64.5 | &gt;=70:  42.7% | #################
  3. Quet theo tang rui ro (P0-&gt;P1)  | TB:  81.2 | &gt;=70:  79.2% | ################################</div>

<p><strong>Cách nói quan trọng ngang với lỗi bạn bắt được.</strong> Phiếu chấm big tech đánh giá rất kỹ tín hiệu cộng tác trong vòng review: giọng trịch thượng ("Code thế này mà cũng mở PR à, sao không validate?") là cờ đỏ dù bạn bắt đúng lỗi. Luôn dùng công thức <strong>Mức độ + Tác động + Cách sửa cụ thể</strong>:</p>

<table>
<thead>
<tr><th>Nhận xét yếu / gây khó chịu</th><th>Nhận xét review có trọng tâm (Mức độ + Tác động + Cách sửa)</th></tr>
</thead>
<tbody>
<tr><td>"Sao lại đọc <code>from_user</code> từ body? Lỗi cơ bản thế này."</td><td>"<strong>[P0 — Bảo mật]</strong> Đọc <code>from_user</code> từ body cho phép bất kỳ người dùng nào rút hạn mức của tài khoản khác. Mình nên lấy <code>sender</code> từ <code>session_user</code> và bỏ trường <code>from_user</code> khỏi schema request."</td></tr>
<tr><td>"Chỗ này thiếu validate đầu vào." (quá chung chung)</td><td>"<strong>[P0 — Logic]</strong> Nếu client gửi <code>amount = -300</code>, điều kiện <code>balance &lt; amount</code> thành sai nên người gửi lấy ngược tiền của người nhận. Mình nên chặn mọi giá trị không phải số nguyên dương ngay đầu hàm và thêm unit test cho số âm/số 0."</td></tr>
<tr><td>"Đổi tên <code>res</code> thành <code>transferResult</code> đi." (lỗi vặt không gắn nhãn)</td><td>"<strong>[P3 — Nit, không chặn merge]</strong> Có thể đổi <code>res</code> thành <code>transferResult</code> cho rõ nghĩa hơn — phần này tuỳ bạn, sửa xong hai điểm P0 là merge được."</td></tr>
</tbody>
</table>

<p><strong>Góc kẻ xấu (vì sao review hời hợt làm thủng ứng dụng thật):</strong> kẻ tấn công không quan tâm nhóm bạn viết camelCase hay snake_case. Chúng rà tự động mọi API dính tới tiền, credit, hạn mức hay quyền hạn bằng đúng ba đòn: (1) tráo mã người dùng trong body (IDOR), (2) đẩy số âm, số 0, số thực hoặc kiểu boolean (trong Python <code>bool</code> là lớp con của <code>int</code> nên <code>True == 1</code> — hãy để ý dòng <code>isinstance(amount, bool)</code> trong bản sửa!), và (3) bắn nhiều request giống hệt nhau cùng một mili-giây để đánh vào lỗ hổng đồng thời — dẫn thẳng sang Mục 3.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhảy ngay vào soi lỗi nhỏ mà quên tóm tắt mục đích PR và khung quét.</strong> Hãy mở đầu vòng review bằng đúng 15 giây định khung: "Trước hết em nắm mục đích PR này là chuyển hạn mức giữa sinh viên; em sẽ quét theo thứ tự bảo mật, toàn vẹn dữ liệu, đồng thời, ca biên rồi cuối cùng mới tới phong cách." Chỉ một câu đó đã thể hiện tư duy kỹ sư bài bản trước cả khi bạn chỉ vào dòng số 1.</p></div>

<h3>3. Câu hỏi đồng thời: luồng, khoá, race condition và bẫy bất đồng bộ trong Node.js</h3>
<p>Câu hỏi về <strong>đồng thời (concurrency)</strong> thường làm sinh viên và junior e ngại vì lỗi biến mất hoàn toàn khi bạn chỉ test một request mỗi lần. Lưu ý ranh giới rõ ràng trong khoá học: các bài code cấu trúc dữ liệu đa luồng chuyên sâu (hàng đợi chặn có giới hạn, in theo thứ tự, rate limiter đa luồng bằng Java) sẽ học trọn vẹn ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-3-8-dong-thoi">Bài 3.8 — Code đồng thời</a>. Ở bài này, ta tập trung vào thứ xuất hiện dày đặc trong các vòng kỹ thuật backend và thực chiến: <strong>nhận diện race condition, chỉ rõ nhịp xen kẽ hỏng, chứng minh cách vá và phòng chống deadlock</strong>.</p>

<p><strong>Liên tưởng đời thường:</strong></p>
<ul>
<li><strong>Race condition kiểu TOCTOU (Time-of-Check to Time-of-Use — kiểm trước làm sau bị chen ngang):</strong> hai nhân viên thu ngân cùng nhìn vào một cuốn sổ giấy lúc 10:00:00 và đều thấy "còn 100 nghìn". Nhân viên A chi 30 nghìn rồi ghi 70 nghìn; nhân viên B — người đã đọc con số 100 nghìn ngay tích tắc trước — CŨNG chi 30 nghìn rồi ghi đè 70 nghìn. Két mất 60 nghìn mà sổ chỉ giảm 30 nghìn!</li>
<li><strong>Deadlock (bế tắc vòng tròn):</strong> Người A cầm chiếc đũa trái và chờ chiếc đũa phải; Người B cầm chiếc đũa phải và chờ chiếc đũa trái. Không ai chịu buông chiếc mình đang cầm nên cả hai ngồi đói mãi mãi.</li>
</ul>

<h4>Phá lầm tưởng số 1 của lập trình viên Node.js: JS đơn luồng VẪN dính race condition qua dấu <code>await</code>!</h4>
<p>Nếu bạn làm Node.js (và đã học cơ chế vòng lặp sự kiện ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-2-2-event-loop">Node.js 2.2 — Event loop</a>), đây là câu hỏi phỏng vấn backend cực kỳ đắt giá. Đúng là JavaScript chạy mã đồng bộ trên một luồng — <strong>cho tới khi nó gặp dấu <code>await</code></strong> (truy vấn PostgreSQL, gọi Redis hay gọi HTTP). Đúng khoảnh khắc Request 1 tạm dừng ở <code>await</code>, event loop cho Request 2 chạy vào và đọc <em>đúng số dư cũ chưa kịp trừ</em> trước khi Request 1 kịp ghi kết quả lại!</p>

<p>Xem tận mắt kịch bản đó chạy thật trong <code>chay/pvbt-2-4-dang-khac/03-concurrency-race-async.mjs</code>: kẻ xấu bắn <strong>20 request song song</strong>, mỗi request tiêu <code>30</code> credit LLM vào một tài khoản chỉ có <code>100</code> credit. Kết quả hợp lệ duy nhất phải là <strong>duyệt 3, từ chối 17, còn lại 10 credit</strong>. So sánh bản lỗi TOCTOU với bản sửa bằng hàng đợi khoá theo khoá người dùng (<code>KeyedMutex</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-concurrency-race-async.mjs (demo chạy thật Node.js — TOCTOU bất đồng bộ vs khoá theo userId)</span>

<span class="tok-comment">// BẢN LỖI: Kiểm-rồi-làm tách đôi qua dấu await -&gt; cả 20 request song song đều đọc thấy 100!</span>
class QuotaStoreBuggy {
  constructor(initialCredits) { this.credits = new Map(Object.entries(initialCredits)); }
  async spend(userId, cost) {
    const current = this.credits.get(userId) ?? 0;
    await tick(2);                  <span class="tok-comment">// Event loop nhường quyền tại đây -&gt; 19 request kia cũng đọc 100</span>
    if (current &lt; cost) return { ok: false, remaining: current };
    await tick(2);
    const next = current - cost;    <span class="tok-comment">// Mọi request đều ghi 100 - 30 = 70 (vừa chi lố vừa mất cập nhật!)</span>
    this.credits.set(userId, next);
    return { ok: true, remaining: next };
  }
}

<span class="tok-comment">// BẢN SỬA: Hàng đợi Promise theo từng khoá userId — xếp hàng CÙNG user, không chặn user KHÁC</span>
class KeyedMutex {
  constructor() { this.tails = new Map(); }
  async runExclusive(key, fn) {
    const prev = this.tails.get(key) ?? Promise.resolve();
    let release;
    const gate = new Promise((resolve) =&gt; { release = resolve; });
    const nextTail = prev.then(() =&gt; gate);
    this.tails.set(key, nextTail);
    await prev;
    try { return await fn(); }
    finally {
      release();
      if (this.tails.get(key) === nextTail) this.tails.delete(key);
    }
  }
}</code></pre>

<div class="out">[BUGGY TOCTOU] 20 request song song x 30 credit (so du goc 100): duyet=20/20 | tu choi=0/20 | so du cuoi=70 (LECH NGHIEM TRONG!)
[FIXED MUTEX ] 20 request song song x 30 credit (so du goc 100): duyet=3/20 | tu choi=17/20 | so du cuoi=10 (23.42 ms)
OK 6/6 (bao toan so du tuyet doi, khong khoa cheo giua cac user khac nhau)</div>

<p><strong>Câu hỏi nối tiếp chắc chắn bị hỏi trong phỏng vấn production:</strong> "<code>KeyedMutex</code> chạy ngon trên một tiến trình Node.js — vậy nếu hệ thống chạy 4 container backend sau nginx thì sao?" Khoá trong RAM chỉ bảo vệ được trong nội bộ một container. Khi mở rộng sang nhiều bản sao, bạn phải đẩy tính nguyên tử (atomicity) xuống tầng lưu trữ dùng chung — ví dụ một câu lệnh SQL cập nhật có điều kiện duy nhất trong <a href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">PostgreSQL</a> hoặc kịch bản Lua nguyên tử trên Redis (đã học ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-4-nguyen-tu-rate-limit-lock">Node.js 12.4 — Tính nguyên tử và khoá phân tán</a> và <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-8-1-race">Gỡ lỗi có phương pháp 8.1</a>):</p>

<pre><code class="language-sql"><span class="tok-comment">-- Câu lệnh cập nhật nguyên tử trong PostgreSQL (an toàn dù chạy nhiều container backend)</span>
<span class="tok-comment">-- (Đoạn SQL này không chạy trong bài — cần PostgreSQL; bất biến nguyên tử tương đương đã chạy ở Demo 3 phía trên)</span>
UPDATE user_quotas
SET credits = credits - $1
WHERE user_id = $2 AND credits &gt;= $1
RETURNING credits;</code></pre>

<h4>Mất cập nhật đa luồng (lost update) &amp; Diệt Deadlock bằng thứ tự khoá chuẩn (canonical lock ordering)</h4>
<p>Ở vòng phỏng vấn Java, Python, Go hay C++, hai câu kinh điển là: (1) chứng minh vì sao thao tác đọc–cộng–ghi làm rơi cập nhật khi thiếu khoá (mutex), và (2) phát hiện và triệt tiêu <strong>deadlock chuyển khoản hai chiều</strong> (lý thuyết bốn điều kiện Coffman đã học ở <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-6-1-deadlock">Hệ điều hành 6.1</a> và <a href="/courses/java-core-chuyen-sau/learn?lessonSlug=jvc-10-1-deadlock-livelock">Java Core 10.1</a>). Chạy <code>chay/pvbt-2-4-dang-khac/04-concurrency-threads-deadlock.py</code> để thấy tận mắt cả hai: ta dùng <code>acquire(timeout=0.05)</code> để bắt vòng chờ tròn một cách an toàn không làm treo máy, rồi triệt tiêu tận gốc bằng luật <strong>luôn khoá tài khoản có ID nhỏ hơn trước</strong> (<code>min(src.id, dst.id)</code>):</p>

<pre><code class="language-python"><span class="tok-comment"># 04-concurrency-threads-deadlock.py (demo chạy thật Python — mất cập nhật + xếp thứ tự khoá diệt deadlock)</span>
import threading

def transfer_unsafe(src, dst, amount, barrier):
    <span class="tok-comment"># Khoá src rồi mới khoá dst -&gt; Luồng 1 giữ A chờ B; Luồng 2 giữ B chờ A!</span>
    with src.lock:
        barrier.wait()
        if not dst.lock.acquire(timeout=0.05):
            return "DEADLOCK_DETECTED"
        try:
            src.balance -= amount
            dst.balance += amount
            return "OK"
        finally:
            dst.lock.release()

def transfer_ordered(src, dst, amount):
    <span class="tok-comment"># Xếp thứ tự khoá chuẩn (canonical lock ordering) phá vỡ hoàn toàn điều kiện chờ vòng tròn</span>
    if src.id == dst.id or amount &lt;= 0:
        return "NOOP"
    first, second = (src, dst) if src.id &lt; dst.id else (dst, src)
    with first.lock:
        with second.lock:
            if src.balance &lt; amount:
                return "INSUFFICIENT"
            src.balance -= amount
            dst.balance += amount
            return "OK"</code></pre>

<div class="out">=== PHAN A: LOST UPDATE TREN BO DEM DA LUONG (8 luong x 500 = 4.000) ===
  Khong dung Lock : 509/4000 (mat 3491 lan cap nhat)
  Co dung Lock    : 4000/4000 (chinh xac 100%)

=== PHAN B: DEADLOCK CHUYEN NGAN SACH HAI CHIEU (A-&gt;B va B-&gt;A) ===
  [KHONG XEP THU TU KHOA] A-&gt;B: DEADLOCK_DETECTED | B-&gt;A: DEADLOCK_DETECTED
  [XEP THU TU KHOA CHUAN] 200 luong doi chieu: 0 deadlock | LAB_A=1000, LAB_B=1000, tong=2000 (16.81 ms)
OK 6/6 (chung minh lost update, bat deadlock an toan va bao toan tong ngan sach)</div>

<p><em>Ghi chú phép đo:</em> một lần chạy trên máy soạn (macOS arm64, Python 3.14.6) — con số mất cập nhật ở bản không khoá (<code>509/4000</code>) sẽ dao động nhẹ mỗi lần chạy do lịch lập trình luồng bất định, còn bản có khoá và bản xếp thứ tự khoá luôn chính xác 100% (<code>4000/4000</code> và <code>tong=2000</code>).</p>

<div class="note-ct"><strong>Sự cố đồng thời mẫu từ <code>notes.example</code> (câu chuyện cực mạnh khi đi phỏng vấn):</strong>
<ul>
<li><strong>23/01 &amp; 26/01/2026 (hai quy trình deploy đua nhau):</strong> hai lượt deploy tự động khi push lên <code>main</code> chạy chồng khiến schema CSDL đi sau ảnh mới (feed trả 500), rồi tiếp tục đua lúc tạo lại container backend gây chết <code>Exited (137)</code> kèm container mồ côi. Cách sửa: bỏ deploy tự động khi push, dồn về một script chạy tay tuần tự theo trình tự cố định.</li>
<li><strong>11–12/03/2026 (phát hành app desktop chạy chồng):</strong> nhiều phiên làm việc cùng bấm phát hành ⇒ <strong>11 lần tăng số phiên bản trong 4,5 giờ</strong>, có bản tăng số mà không bao giờ được công bố, có bản bị dựng HAI lượt chồng lên nhau. Phát hiện đắt giá: <code>concurrency:</code> của GitHub Actions chỉ <em>xếp hàng</em> chứ không <em>chặn</em> việc chạy trùng. Cách sửa: một script phát hành duy nhất kiểm "không có lượt dựng nào đang chạy" và "số phiên bản chưa từng công bố", thêm chốt thứ hai ngay trong workflow chặn dựng đè bản đã công bố.</li>
</ul>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa race condition bằng MỘT khoá toàn cục bọc cả hệ thống.</strong> Đặt một mutex duy nhất quanh hàm <code>spend()</code> đúng là chặn được race của <code>tuan</code>, nhưng lại bắt <code>lan</code>, <code>minh</code> và hàng nghìn người dùng chẳng liên quan gì phải đứng xếp hàng chờ truy vấn CSDL chậm của <code>tuan</code>. Trong phỏng vấn, luôn nói rõ <strong>độ mịn của khoá (lock granularity)</strong>: chia khoá theo thực thể (<code>userId</code> / <code>roomId</code>), giữ đoạn găng (critical section) ngắn nhất có thể (tuyệt đối không ôm khoá khi gọi API ngoài chậm), và ưu tiên câu lệnh nguyên tử ở CSDL khi chạy nhiều bản sao.</p></div>

<h3>4. Lập trình cặp và làm việc cùng người phỏng vấn trên mã có sẵn</h3>
<p>Ở <a href="/courses/interview-prep/learn?lessonSlug=pv-7-2-live-coding">IT Interview Prep 7.2</a> bạn đã luyện nền tảng nghĩ thành tiếng trên một hàm đơn. Lên vòng lập trình cặp (pair programming) ở big tech và công ty sản phẩm khu vực, mức độ sát thực tế tăng hẳn: bạn nhận một module đang chạy kèm bộ test cũ và phải xử lý <strong>2 đến 3 yêu cầu mở rộng nối tiếp</strong> trong 40 phút trong khi người phỏng vấn nhập vai đồng đội thật (giải đáp nghiệp vụ, gợi mở ca biên, hoặc góp ý nhẹ khi thấy bạn thiết kế rườm rà).</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Giữ tương thích ngược (backward compatibility) trước hết</div><div class="lz-nsub">Chạy toàn bộ test cũ ngay phút đầu. Dùng tham số tuỳ chọn có giá trị mặc định an toàn (ví dụ <code>{ windowMs = 0 } = {}</code>) để mọi nơi đang gọi hàm cũ vẫn xanh 100%.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chốt bất biến nghiệp vụ trước khi gõ mỗi lát tính năng</div><div class="lz-nsub">Hỏi câu gọn và có lựa chọn: "Cửa sổ chống lặp là nửa mở (<code>diff &lt; windowMs</code>) đúng không ạ?" "Nếu bước gửi cảnh báo bị lỗi 503 thì có đánh dấu đã gửi không ạ?" Người phỏng vấn đánh giá rất cao ứng viên tự phát hiện ca biên ẩn.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đi từng lát dọc (vertical slice): test → code → chạy sạch toàn bộ test</div><div class="lz-nsub">Hoàn thiện gọn Yêu cầu 1 với test xanh rồi mới qua Yêu cầu 2. Nhỡ hết giờ giữa Yêu cầu 3, bạn vẫn để lại một phần mềm chạy được, có test, gộp PR được — hơn hẳn một tệp sửa dở dang lỗi cú pháp.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đón góp ý như đang phối hợp với đồng đội thật</div><div class="lz-nsub">Khi người phỏng vấn hỏi "Nếu <code>sink()</code> ném lỗi 503 thì sao?", đáp bình tĩnh: "Ý hay quá ạ — hiện em cập nhật <code>lastSentAt</code> trước khi gọi <code>sink()</code> nên lần thử lại sẽ bị chặn oan. Em gọi <code>sink()</code> trước và thêm một test cho ca này ngay."</div></div></div>
</div>

<p><strong>Nhìn một bước mở rộng lập trình cặp sạch sẽ chạy thật:</strong> chạy <code>node chay/pvbt-2-4-dang-khac/05-pair-programming-feature.mjs</code>. Xuất phát từ lớp <code>AlertDispatcher</code> của <strong>LabFlow</strong> có sẵn 3 test cũ, ta thêm lần lượt Yêu cầu 1 (chặn cảnh báo trùng theo cặp <code>(deviceId, alertType)</code> trong cửa sổ <code>windowMs</code>) và Yêu cầu 2 (cảnh báo mức <code>CRITICAL</code> luôn đi qua + trả bộ đếm <code>getStats()</code> an toàn không bị đột biến + an toàn khi <code>sink</code> ném lỗi) mà không làm vỡ bất kỳ test cũ nào:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 05-pair-programming-feature.mjs (demo chạy thật — mở rộng từng bước trong vòng lập trình cặp)</span>
class AlertDispatcher {
  constructor(sink, { windowMs = 0 } = {}) {
    this.sink = sink;
    this.windowMs = windowMs;
    this.lastSentAt = new Map();
    this.stats = { sent: 0, suppressed: 0 };
  }

  dispatch(alert) {
    const { deviceId, alertType, severity = 'INFO', timestampMs } = alert;
    if (!deviceId || !alertType) throw new Error('Missing deviceId or alertType');

    const key = &#96;&#36;{deviceId}::&#36;{alertType}&#96;;
    const isCritical = severity === 'CRITICAL';

    <span class="tok-comment">// Yêu cầu 1 &amp; 2: khử trùng lặp cho cảnh báo thường trong cửa sổ nửa mở</span>
    if (!isCritical &amp;&amp; this.windowMs &gt; 0) {
      const prev = this.lastSentAt.get(key);
      if (prev !== undefined &amp;&amp; timestampMs - prev &lt; this.windowMs) {
        this.stats.suppressed += 1;
        return { delivered: false, reason: 'SUPPRESSED_DUPLICATE' };
      }
    }

    <span class="tok-comment">// Gọi sink TRƯỚC khi ghi trạng thái dedup để lỗi 503 không chặn oan lần thử lại</span>
    this.sink(alert);
    this.lastSentAt.set(key, timestampMs);
    this.stats.sent += 1;
    return { delivered: true, reason: isCritical ? 'CRITICAL_BYPASS' : 'DELIVERED' };
  }

  getStats() {
    return { ...this.stats }; <span class="tok-comment">// bản sao phòng thủ tránh caller sửa nhầm bộ đếm bên trong</span>
  }
}</code></pre>

<div class="out">=== BUOI PAIR PROGRAMMING: THEM TINH NANG KHONG LAM VO TEST CU ===
  PASS | Legacy 1: gui canh bao co ban khi khong truyen tuy chon windowMs
  PASS | Legacy 2: hai canh bao lien tiep van duoc gui khi mac dinh windowMs=0
  PASS | Legacy 3: bao loi ro rang khi thieu deviceId hoac alertType
  PASS | Req 1a: chan canh bao trung trong cua so 60.000 ms va cho gui lai dung moc 60.000 ms
  PASS | Req 1b: khac deviceId hoac khac alertType KHONG chan lan nhau
  PASS | Req 2a: canh bao CRITICAL luon vuot qua bo loc trung lap
  PASS | Req 2b: getStats tra ban sao an toan (caller khong sua duoc ben trong)
  PASS | Req 2c: neu sink nem loi thi KHONG ghi nhan dedup hay tang bo dem sent
OK 8/8 | Benchmark 50.000 canh bao: 7.12 ms | sent=9232, suppressed=40768</div>

<p><em>Ghi chú phép đo:</em> một lần chạy trên máy soạn (macOS arm64, Node.js v26.8.1). Hãy để ý kỹ ca <code>Req 2c</code> — gọi <code>this.sink(alert)</code> <em>trước</em> khi cập nhật <code>lastSentAt</code> và <code>stats</code> chính là kỷ luật "không làm hỏng trạng thái từng phần khi có lỗi" mà bạn vừa gặp ở Mục 1!</p>

<h4>Nếu… thì sao? Ba tình huống bất ngờ hay gặp trong bốn dạng vòng này</h4>
<ul>
<li><strong>Nếu repo gỡ lỗi lạ KHÔNG hề có sẵn bộ test tự động thì sao?</strong> Dành 3 phút đầu tự viết một tệp tái hiện ngắn (chỉ cần 10 dòng dùng <code>assert</code>) trước khi đụng vào mã nguồn. Người phỏng vấn rất ấn tượng khi thấy bạn biến một mô tả lỗi mơ hồ thành bài test đỏ→xanh lặp lại được.</li>
<li><strong>Nếu lúc lập trình cặp bạn phát hiện một lỗi ẩn ngoài phạm vi yêu cầu thì sao?</strong> Báo ngay bằng một câu ngắn rồi hỏi ưu tiên: "Em thấy <code>lastSentAt</code> sẽ phình bộ nhớ nếu có hàng triệu <code>deviceId</code> khác nhau — mình thêm dọn TTL ngay bây giờ hay ghi lại làm mục sau để xong Yêu cầu 2 trước ạ?" Tuyệt đối không im lặng rẽ nhánh mất 15 phút.</li>
<li><strong>Nếu bạn không đồng ý với một gợi ý của người phỏng vấn thì sao?</strong> Giữ thái độ tò mò và nói bằng đánh đổi kỹ thuật thay vì bảo vệ cái tôi: "Dùng mảng quét sẽ gọn nếu chỉ có 50 thiết bị; còn nếu tải lên 50.000 sự kiện thì dùng <code>Map</code> cho tra cứu <code>O(1)</code>. Mình nên ưu tiên quy mô nào cho buổi hôm nay ạ?"</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<p>Theo tài liệu tuyển dụng chính thức của <a href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">Google Careers</a>, <a href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">Amazon Jobs</a>, <a href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">Microsoft Careers</a> và <a href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">Meta Careers</a>, các vòng phỏng vấn kỹ thuật chấm theo nhiều tín hiệu độc lập chứ không chỉ "nhớ được mẹo thuật toán hay không". Dù cơ cấu vòng cụ thể khác nhau theo từng hãng, từng đội và cấp bậc, bốn dạng thực chiến — gỡ lỗi mã có sẵn, review PR, câu hỏi đồng thời và lập trình cặp — ngày càng được ưa chuộng (đặc biệt ở công ty sản phẩm và các vị trí backend/hạ tầng) vì chúng mô phỏng trực tiếp công việc kỹ sư hằng ngày. Ngay sau buổi phỏng vấn, người phỏng vấn điền phiếu chấm chuẩn hoá về tốc độ đọc mã, năng lực ưu tiên rủi ro, độ chắc chắn ở ca biên, tính dễ bảo trì của mã và trải nghiệm cộng tác cùng bạn.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Tập trả lời thành tiếng bốn câu hỏi theo từng bậc dưới đây — để ý câu đào sâu "vì sao" ở mỗi bậc luôn kiểm xem bạn có hiểu thật bên trong hay chỉ học thuộc khẩu hiệu:</p>

<ol>
<li><strong>Cấp Intern / OJT — "Bạn mở một repo lạ 20 tệp đang đỏ 2 test và chỉ có 35 phút. Ba việc đầu tiên bạn làm là gì?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Một là chạy nguyên bộ test chưa sửa gì để xem đúng thông báo lỗi và stack trace. Hai là chỉ đọc đúng test đỏ và lần theo đường gọi hàm vào lớp nghiệp vụ, đánh dấu chỗ sửa trạng thái và phép so sánh biên. Ba là nêu giả thuyết một câu rồi vá tối thiểu từng lỗi và chạy lại toàn bộ test."</li>
  <li><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao không đọc hết mọi tệp trong <code>src/</code> trước cho nắm trọn kiến trúc?" (Kiểm tra tư duy đọc theo nhu cầu dưới áp lực giờ thay vì sa đà vào tệp không liên quan.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Sửa mò vài dòng hoặc refactor phong cách code trước khi chứng minh nguyên nhân gốc.</li>
  </ul>
</li>
<li><strong>Cấp Fresher / New Grad — "Trong vòng review code 25 phút, bạn chọn nêu vấn đề nào trước?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Em quét từ trên xuống theo tầng rủi ro: P0 bảo mật và toàn vẹn dữ liệu (phân quyền, dấu/ngưỡng đầu vào, ghi dở dang), tới P1 đúng đắn, đồng thời và rò rỉ tài nguyên, tới P2 thiếu test, cuối cùng mới gắn nhãn <code>[nit]</code> rất nhanh cho phong cách nếu còn giờ."</li>
  <li><em>Câu hỏi đào sâu "vì sao":</em> "Trong Python, vì sao ở bản sửa ta phải viết <code>isinstance(amount, int)</code> kèm <code>not isinstance(amount, bool)</code> khi kiểm số nguyên dương?" (Kiểm độ chắc ngôn ngữ: trong Python <code>bool</code> kế thừa từ <code>int</code> nên <code>isinstance(True, int)</code> là <code>True</code>!)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Đọc từ dòng 1 tới dòng 60 và tốn 12 phút sửa tên biến trước khi kịp nhìn thấy lỗi P0 ở dòng 52.</li>
  </ul>
</li>
<li><strong>Cấp 1–2 năm kinh nghiệm — "Backend Express/Node.js chạy đơn luồng, vì sao người dùng vẫn tiêu được 20 lần gói 100 credit khi bắn request song song?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Đơn luồng trong JS chỉ làm đoạn mã đồng bộ không bị xen ngang. Khi luồng xử lý tách làm đọc → <code>await</code> CSDL/mạng → kiểm → <code>await</code> ghi, cả 20 request song song đều dừng ở <code>await</code> đầu sau khi cùng đọc thấy <code>100</code>, cùng vượt qua kiểm tra rồi ghi đè nhau (TOCTOU). Trên một tiến trình thì khoá theo khoá người dùng (<code>KeyedMutex</code>) chặn được; còn khi chạy nhiều container phải dùng câu lệnh nguyên tử ở CSDL như <code>UPDATE ... WHERE credits &gt;= $1</code> hoặc kịch bản nguyên tử Redis."</li>
  <li><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao không đặt một khoá toàn cục duy nhất cho toàn bộ ứng dụng Node.js?" (Kiểm tư duy độ mịn khoá và thông lượng — khoá toàn cục bắt người dùng không liên quan phải xếp hàng sau một lời gọi I/O chậm.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Khẳng định "Node.js đơn luồng không có race condition" hoặc đề xuất khoá trong RAM mà quên bối cảnh chạy nhiều replica.</li>
  </ul>
</li>
<li><strong>Cấp 3+ năm kinh nghiệm — "Hai worker nền chuyển ngân sách qua lại giữa hai tài khoản <code>A → B</code> và <code>B → A</code> cùng lúc và thỉnh thoảng treo cứng. Bạn chẩn đoán và xử lý triệt để thế nào?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Đó là deadlock chờ vòng tròn kinh điển (Luồng 1 giữ A chờ B; Luồng 2 giữ B chờ A). Em xác nhận qua thread dump hoặc số đo chờ khoá, rồi xử lý triệt để bằng thứ tự khoá chuẩn toàn cục — luôn khoá tài khoản có ID nhỏ hơn trước — để phá vỡ điều kiện chờ vòng tròn Coffman mà không phải khoá thô cả bảng."</li>
  <li><em>Câu hỏi đào sâu "vì sao":</em> "Nếu hai tài khoản có cùng ID (tự chuyển cho chính mình <code>A → A</code>) thì chuyện gì xảy ra?" (Kiểm phản xạ ca biên: gọi khoá không tái nhập hai lần trên cùng một luồng sẽ tự deadlock ngay lập tức, nên bắt buộc chặn <code>if src.id == dst.id: return NOOP</code>!)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Chèn <code>sleep()</code> ngẫu nhiên hoặc bọc vòng retry chung chung mà không gỡ thứ tự khoá ngược nhau.</li>
  </ul>
</li>
</ol>

<p>Đi tiếp sang <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-5-ke-hoach-luyen">Bài 2.5 — Kế hoạch luyện theo tuần trên Code Lab với phiên có giờ và sổ lỗi</a>, xem lại <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-3-cham-big-tech">Bài 2.3 — Big tech chấm vòng coding thế nào</a>, hoặc xem trước <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-3-8-dong-thoi">Bài 3.8 — Code đồng thời chuyên sâu</a>. Bạn cũng có thể đối chiếu lộ trình <a href="/roadmap/backend">/roadmap/backend</a> và <a href="/roadmap/nodejs">/roadmap/nodejs</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy bài tập gỡ lỗi mã lạ: <code>node chay/pvbt-2-4-dang-khac/01-debug-unfamiliar-labflow.mjs</code>. Đọc kỹ đầu ra Pha 1 trước, tự chỉ ra đúng 3 dòng trong <code>LabFlowServiceBuggy</code> làm hỏng <code>T2</code>, <code>T3</code> và <code>T5</code>, rồi đối chiếu cách <code>LabFlowServiceFixed</code> đưa toàn bộ về <code>OK 6/6</code>.</li>
<li>Chạy bài tập review code theo tầng rủi ro: <code>.venv/bin/python chay/pvbt-2-4-dang-khac/02-code-review-triage.py</code>. Xác nhận cả hai cách khai thác P0 trên <code>transfer_quota_pr_buggy</code>, sau đó tự nói thành tiếng (bằng tiếng Anh, mỗi nhận xét 30 giây) hai câu góp ý <code>[P0]</code> theo đúng mẫu <strong>Mức độ + Tác động + Cách sửa cụ thể</strong>.</li>
<li>Chạy cả hai demo đồng thời: <code>node chay/pvbt-2-4-dang-khac/03-concurrency-race-async.mjs</code> và <code>.venv/bin/python chay/pvbt-2-4-dang-khac/04-concurrency-threads-deadlock.py</code>. Quan sát <code>duyet=20/20</code> rơi về đúng <code>duyet=3/20</code> và <code>DEADLOCK_DETECTED</code> biến mất về <code>0 deadlock</code> khi áp thứ tự khoá chuẩn.</li>
<li>Chạy bài lập trình cặp: <code>node chay/pvbt-2-4-dang-khac/05-pair-programming-feature.mjs</code>. Sau đó mở tệp đó lên và tự thêm Yêu cầu 3 nhỏ: viết hàm <code>resetStats()</code> kèm một bài test kiểm chứng nó đặt <code>sent</code> và <code>suppressed</code> về <code>0</code> nhưng KHÔNG xoá <code>lastSentAt</code>, rồi chạy lại xác nhận mọi test cũ lẫn test mới đều xanh.</li>
</ol>
<p><strong>Đạt khi:</strong> cả năm tệp trong <code>chay/pvbt-2-4-dang-khac/</code> chạy xanh sạch (<code>OK 6/6</code>, <code>OK 3/3</code>, <code>OK 6/6</code>, <code>OK 6/6</code>, <code>OK 8/8</code>), bài test <code>resetStats()</code> bạn tự thêm chạy qua mà không làm đỏ test cũ nào, và bạn đã tập nói thành tiếng được hai nhận xét review <code>[P0]</code> đúng cấu trúc.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Surgical fix (bản vá gọn tối thiểu)</span><span class="v">Thay đổi nhỏ nhất nhắm đúng nguyên nhân gốc đã kiểm chứng, không viết lại mã đang chạy tốt để tránh sinh lỗi hồi quy.</span></div>
<div class="kv"><span class="k">Partial state corruption (hỏng trạng thái từng phần)</span><span class="v">Sửa dở một tài nguyên (như trừ tồn kho/số dư) trước khi bước kiểm sau ném lỗi, để lại dữ liệu lệch lạc.</span></div>
<div class="kv"><span class="k">Risk-first review triage (phân loại review theo rủi ro)</span><span class="v">Quét PR theo thứ tự P0 bảo mật/dữ liệu → P1 đúng đắn/đồng thời → P2 bảo trì → P3 lỗi vặt thay vì đọc dàn trải từ trên xuống.</span></div>
<div class="kv"><span class="k">IDOR (lỗi vượt quyền tham chiếu đối tượng)</span><span class="v">Lỗ hổng bảo mật P0 khi máy chủ tin mã người dùng/tài nguyên gửi trong request body thay vì danh tính từ phiên đăng nhập đã xác thực.</span></div>
<div class="kv"><span class="k">TOCTOU (tranh chấp giữa lúc kiểm và lúc dùng)</span><span class="v">Dạng race condition khi trạng thái dùng chung bị đổi giữa bước kiểm (<code>if balance &gt;= cost</code>) và bước ghi — xảy ra ngay cả ở Node.js đơn luồng qua dấu <code>await</code>.</span></div>
<div class="kv"><span class="k">Canonical lock ordering (thứ tự khoá chuẩn)</span><span class="v">Luôn lấy nhiều khoá theo một thứ tự cố định toàn cục (như ID tăng dần) để phá vỡ hoàn toàn điều kiện chờ vòng tròn gây deadlock.</span></div>
<div class="kv"><span class="k">Vertical slice (lát dọc trong lập trình cặp)</span><span class="v">Hoàn thành gọn một yêu cầu nhỏ, tương thích ngược và xanh đủ test trước khi chuyển sang yêu cầu kế tiếp.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Gỡ lỗi mã lạ trong 40 phút đòi hỏi đọc theo nhu cầu: chạy bộ test trước, chỉ lần theo đúng đường gọi bị lỗi, soát chỗ biến đổi trạng thái và phép so sánh biên, rồi vá gọn tối thiểu.</li>
<li>Trong vòng review code, luôn quét theo tầng rủi ro (P0 bảo mật/mất dữ liệu → P1 đúng đắn/đồng thời → P2 thiết kế/test → P3 lỗi vặt) và góp ý theo mẫu Mức độ + Tác động + Cách sửa cụ thể.</li>
<li>Node.js đơn luồng KHÔNG miễn nhiễm với race condition: mọi cặp kiểm-rồi-làm vắt ngang dấu <code>await</code> đều mở cửa sổ TOCTOU cho request song song; hãy khoá theo khoá người dùng trong một tiến trình và dùng lệnh nguyên tử CSDL/Redis khi chạy nhiều bản sao.</li>
<li>Chặn mất cập nhật đa luồng bằng khoá đúng độ mịn, và diệt deadlock chờ vòng tròn triệt để bằng thứ tự khoá chuẩn (kèm chốt chặn trường hợp tự chuyển <code>src.id == dst.id</code>).</li>
<li>Khi lập trình cặp, luôn bảo vệ tương thích ngược, chốt rõ bất biến nghiệp vụ trước khi code, đi từng lát dọc có test và đón câu hỏi của người phỏng vấn như đồng đội cùng giải bài.</li>
<li>Giữ sẵn các câu chuyện gỡ lỗi và đồng thời của chính bạn (ví dụ của Minh trên notes.example:<code></code> (deploy đua nhau, phát hành desktop chồng lượt, kiểm tải chạy chồng trước khi đổ lỗi cho model LLM).</li>
</ul>

<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How We Hire</span><span class="lc-sub">Trang chính thức của Google mô tả cách đánh giá kỹ thuật, tín hiệu giải quyết vấn đề và hợp tác trong phỏng vấn (tiếng Anh).</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — SDE II Interview Prep</span><span class="lc-sub">Hướng dẫn chính thức của Amazon về chất lượng mã nguồn dễ bảo trì, kiểm ca biên và tiêu chí đánh giá kỹ sư phần mềm (tiếng Anh).</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring Tips</span><span class="lc-sub">Gợi ý chính thức của Microsoft về làm rõ yêu cầu, cộng tác trực tiếp và xử lý tình huống kỹ thuật thực tế (tiếng Anh).</span></span>
</a>
<a class="link-card" href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Meta Careers — SWE Onsite Prep</span><span class="lc-sub">Trang của Meta về buổi phỏng vấn kỹ sư phần mềm, có liên kết tới tài liệu hướng dẫn đầy đủ.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức của Node.js</span><span class="lc-sub">Tài liệu gốc về thực thi bất đồng bộ, Promise, bộ hẹn giờ và mô-đun <code>node:assert</code> / <code>node:perf_hooks</code> dùng trong bài (tiếng Anh).</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Python 3</span><span class="lc-sub">Tài liệu gốc về <code>threading.Lock</code>, <code>threading.Barrier</code>, timeout khoá và kiểu dữ liệu trong Python (tiếng Anh).</span></span>
</a>
</div>
`,
    },
    {
      title: "2.5 — A weekly practice plan on Code Lab with timed sessions and an error log|||2.5 — Kế hoạch luyện theo tuần trên Code Lab với phiên có giờ và sổ lỗi",
      slug: "pvbt-2-5-ke-hoach-luyen",
      type: "LESSON",
      isFreePreview: true,
      description: "Dựng chu kỳ luyện coding theo tuần trên Code Lab (vá mẫu, phiên bấm giờ mù 25 phút, ôn bài sai theo 6 mã lỗi E1–E6) kèm công cụ theo dõi chạy thật và kịch bản mock cặp hằng tuần.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.5 · Weekly Practice System</span>
<h2>A weekly practice loop on Code Lab with timed sessions, a categorized error log, and pair mocks beats random problem grinding</h2>
<p class="lead">Knowing how big-tech coding loops work (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-1-neu-da-hoc-dsa">Lesson 2.1</a>), how OAs grade hidden tests (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-2-oa">Lesson 2.2</a>), how scorecards weigh four signal axes (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-3-cham-big-tech">Lesson 2.3</a>), and how alternative formats test debugging or concurrency (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-4-dang-khac">Lesson 2.4</a>) only pays off if you turn them into a repeatable weekly system. In this lesson, you will build a sustainable <strong>4-phase weekly cycle</strong> on <code>/codelab</code>, upgrade from a generic checklist to a <strong>root-cause error log (E1–E6)</strong> backed by math and runnable Node.js/Python tools, run one complete timed LabFlow drill end-to-end, and design a <strong>weekly pair mock</strong> that recreates real interview pressure.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<h3>1. From "learning patterns" to a "big-tech readiness system" on Code Lab</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-11-1-lo-trinh">Coding Interview Prep 11.1 — 6-week day-by-day roadmap</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-7-5-lab-mock-coding">IT Interview Prep 7.5 — Timed mock coding lab</a>, and <a href="/courses/interview-prep/learn?lessonSlug=pv-9-1-phong-van-thu">9.1 — Mock interview script</a>: the Ebbinghaus forgetting curve, basic spaced repetition (<code>+1/+3/+7/+14</code> days), anchor problems, a starter 5-column error table, and first mock rehearsals for local OJT rounds. We do not re-teach that beginner schedule here; this lesson focuses on what changes once you already know the core patterns and need consistent 35–45 minute performance under big-tech standards.</p></div>

<p><strong>Everyday analogy:</strong> training for a big-tech coding loop is like <strong>training for a half-marathon</strong>. Nobody gets fast by running as hard as they can on random streets every single day — that only causes burnout and knee injuries. Real runners split their week into four distinct sessions: short form drills to fix weak mechanics, timed pace runs under race rules, targeted recovery sessions reviewing split times to fix where form broke down, and a weekend tune-up run with a pacing group. Solving random problems on <code>/codelab</code> without a timer or error diagnosis is the coding equivalent of jogging aimlessly and wondering why race pace never improves.</p>

<p>When you first studied <a href="/courses/dsa-interview">Coding Interview Prep</a>, you opened the Sliding Window chapter and solved Sliding Window problems. That is great for building initial muscle memory, but it hides the hardest part of a real big-tech interview: <strong>blind pattern recognition under a running clock</strong>. Nobody hands you a folder label saying "Use Binary Search on Answer here." Your weekly cycle must therefore shift from <em>topic-by-topic learning</em> to a closed feedback loop:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Phase 1 · Mon</span><span class="lz-t">Surgical Pattern Refresh (45 min)</span><span class="lz-d">Do not study 5 random topics. Open your error log from last week, pick the top 1–2 leaking patterns, review the core invariant in <a href="/courses/dsa-interview">DSA Interview</a>, and code the clean template from a blank file in 15 min.</span></div>
<div class="lz-step"><span class="lz-k">Phase 2 · Tue &amp; Thu</span><span class="lz-t">Blind Timed Sessions on /codelab (2 × 45 min)</span><span class="lz-d">Hide topic tags. Set a strict 25-min timer per medium problem (or 40 min for two). Turn off AI and hints, speak aloud, write edge-case tests, and STOP when the bell rings. Spend 15 min logging exact root causes.</span></div>
<div class="lz-step"><span class="lz-k">Phase 3 · Fri</span><span class="lz-t">Targeted Error Replay (60 min)</span><span class="lz-d">Pull the highest-priority overdue mistakes from your error log. Re-solve implementation/edge bugs from a blank file in ≤15 min, or solve an <em>isomorphic</em> (same pattern, different story) problem for pattern-misID bugs.</span></div>
<div class="lz-step"><span class="lz-k">Phase 4 · Sun</span><span class="lz-t">Weekly Pair Mock (90 min, or 45 min solo)</span><span class="lz-d">Swap interviewer/candidate roles with a peer on a blind medium prompt, score all four axes from <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-3-cham-big-tech">Lesson 2.3</a> using timestamped evidence, and feed the #1 flaw back into Monday's Phase 1.</span></div>
</div>

<p>In <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-9-bat-dau-khi-khong-co">Lesson 0.9</a>, we budgeted roughly 8 hours per week across all four interview pillars (coding, system design, behavioral, English) so a student preparing for an outsourcing internship and capstone project does not burn out. During Chapter 2, your coding slice sits around <strong>4.5–5 hours/week</strong> in a normal week, and drops cleanly to a <strong>2.5–3 hour Maintenance Gear</strong> during exam weeks or LabFlow deadlines — never zero, so you never lose momentum:</p>

<table>
<thead>
<tr><th>Day</th><th>Normal Week (~5 h total)</th><th>Maintenance Week (~2.5–3 h, exams / LabFlow deadline)</th><th>Concrete Output Recorded</th></tr>
</thead>
<tbody>
<tr><td><strong>Mon</strong></td><td>Phase 1: Surgical refresh of top-2 weak error types/patterns (45 min)</td><td>Skim error log Pareto + 1 blank-file template drill (25 min)</td><td>1 clean template coded from memory without syntax lookup</td></tr>
<tr><td><strong>Tue</strong></td><td>Phase 2: 1 blind medium on <code>/codelab</code> (25 min timed + 20 min audit)</td><td>1 blind medium on <code>/codelab</code> (25 min timed + 10 min log)</td><td>1 timestamped row in error log (or <code>NONE</code> if clean)</td></tr>
<tr><td><strong>Thu</strong></td><td>Phase 2: 1 OA/2-problem pacing set or debugging/review drill (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-2-oa">2.2</a> / <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-4-dang-khac">2.4</a>) (45 min)</td><td>Skip new problem; keep 1 short 15-min error replay instead</td><td>Pacing split recorded (Clarify / Design / Code / Test)</td></tr>
<tr><td><strong>Fri</strong></td><td>Phase 3: Replay 2–3 highest-priority rows from error log (60 min)</td><td>Replay 2 highest-priority rows from error log (35 min)</td><td>Updated <code>cleanStreak</code>; graduated items moved to archive</td></tr>
<tr><td><strong>Sun</strong></td><td>Phase 4: Pair mock 90 min (45 min each side + rubric review)</td><td>Solo recorded mock 35 min (25 min timed + 10 min self-audit)</td><td>1 scored 4-axis rubric + #1 focus rule for next Monday</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — practicing only with visible topic tags ("Topic-Tag Spoiler").</strong> If you always pick problems from a list titled "Monotonic Stack" or "Binary Search," your brain skips step 1 of every real interview: figuring out <em>which</em> model fits an unfamiliar prompt. You feel fast at home, then freeze on minute 3 of a blind interview. Fix it immediately: during Phase 2 on <code>/codelab</code>, use shuffled sets or have your mock partner pick the problem without telling you the chapter or tags.</p></div>

<h3>2. The categorized error log (E1–E6) and the math behind why patching weak links beats random grinding</h3>
<p>Most students keep a vague spreadsheet that says: <em>"Problem X — failed, watch solution again."</em> That log is almost useless because <strong>"failed" is a symptom, not a root cause</strong>. Failing because you misread whether an interval is half-open <code>[s, e)</code> requires a completely different fix than failing because you forgot how JavaScript's <code>Array.prototype.shift()</code> degrades to <code>O(n)</code>. Upgrade your starter log into a <strong>6-code root-cause taxonomy (E1–E6)</strong> mapped directly onto the four scorecard axes from <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-3-cham-big-tech">Lesson 2.3</a>:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">E1 · Misread / Constraint</span><span class="lz-v">Missed empty input, negative numbers, duplicates, or closed vs half-open intervals. Hurts <strong>Problem Solving &amp; Verification</strong>. Fix: write 4 boundary questions on paper before line 1 of code.</span></div>
<div class="lz-layer"><span class="lz-k">E2 · Pattern MisID</span><span class="lz-v">Reached for the wrong paradigm (e.g., plain sliding window on negative numbers, greedy when DP/deque is needed). Hurts <strong>Problem Solving</strong>. Fix: solve 2 <em>isomorphic</em> problems (same pattern, different framing) and write the distinguishing trigger.</span></div>
<div class="lz-layer"><span class="lz-k">E3 · Edge / Off-by-One</span><span class="lz-v">Right algorithm, wrong boundary (<code>&lt;</code> vs <code>&lt;=</code>, infinite <code>mid</code> loop, tie-break missing in sort). Hurts <strong>Coding &amp; Verification</strong>. Fix: write 5 mandatory edge tests (empty, 1 item, ties, negatives, extremes) + hand-trace before running.</span></div>
<div class="lz-layer"><span class="lz-k">E4 · Impl / Syntax Friction</span><span class="lz-v">Knew the logic clearly, stalled on language APIs or boilerplate (JS lexical <code>.sort()</code>, O(n) <code>shift()</code>, heap index math). Hurts <strong>Coding</strong>. Fix: blank-file 10-minute template drill for that language idiom.</span></div>
<div class="lz-layer"><span class="lz-k">E5 · Time Sink / Sunk-Cost</span><span class="lz-v">Spent 18 minutes patching a broken idea or premature-optimizing before validating a small example. Hurts <strong>Problem Solving &amp; Pacing</strong>. Fix: enforce a 12-minute cut-loss checkpoint and state brute force first.</span></div>
<div class="lz-layer"><span class="lz-k">E6 · Silent / Comm Gap</span><span class="lz-v">Went quiet for 3+ minutes while typing, ignored a hint, or could not state the loop invariant clearly. Hurts <strong>Communication</strong>. Fix: 25-minute voice-recorded solo drills + weekly pair mock.</span></div>
</div>

<h4>Why targeted patching crushes random grinding (intuition → hand math → numpy proof)</h4>
<p>Before writing code, build the mathematical intuition step by step:</p>
<ul>
<li><strong>Plain-language intuition:</strong> a coding interview behaves like a <strong>6-station assembly line</strong> (stations <code>E1</code> through <code>E6</code>). If five stations work at 95% reliability and one station jams 40% of the time, the whole line fails almost half the time. Polishing a 95% station up to 98% barely moves final output; fixing the jamming station doubles it.</li>
<li><strong>Formula:</strong> let <code>p<sub>k</sub> ∈ [0, 1]</code> be your probability of avoiding a fatal mistake in category <code>E<sub>k</sub></code> during a timed round. Treating the six failure modes as independent checkpoints in a simple teaching model gives overall clean-pass probability: <code>P<sub>pass</sub> = p<sub>1</sub> · p<sub>2</sub> · p<sub>3</sub> · p<sub>4</sub> · p<sub>5</sub> · p<sub>6</sub></code>.</li>
<li><strong>Small hand calculation:</strong> suppose four categories are already solid at <code>0.95</code>, while two weak links (say <code>E2</code> Pattern MisID and <code>E3</code> Edge Bugs) sit at <code>0.60</code>:
  <ul>
  <li><em>Baseline:</em> <code>0.95<sup>4</sup> × 0.60<sup>2</sup> = 0.8145 × 0.3600 = 0.2932</code> (<strong>29.3%</strong>).</li>
  <li><em>Random grinding (pushes two already-strong categories from 0.95 → 0.98, weak links untouched):</em> <code>0.98<sup>2</sup> × 0.95<sup>2</sup> × 0.60<sup>2</sup> = 0.9604 × 0.9025 × 0.3600 = 0.3120</code> (<strong>31.2%</strong> — only +1.9 percentage points!).</li>
  <li><em>Targeted error log (patches the two weak links from 0.60 → 0.85):</em> <code>0.95<sup>4</sup> × 0.85<sup>2</sup> = 0.8145 × 0.7225 = 0.5885</code> (<strong>58.8%</strong> — nearly <strong>double</strong> the pass rate for the exact same study hours!).</li>
  </ul>
</li>
<li><strong>Verify with <code>numpy</code> across 1,000 synthetic learners over 8 weeks (40 hours, fixed <code>seed=42</code>):</strong> run <code>.venv/bin/python chay/pvbt-2-5-ke-hoach-luyen/01-error-log-roi.py</code> (note: hypothetical teaching assumptions, not empirical company statistics):</li>
</ul>

<pre><code class="language-python"><span class="tok-comment"># 01-error-log-roi.py</span>
<span class="tok-comment"># Synthetic teaching model (seed=42) - NOT real statistics from any company.</span>
<span class="tok-comment"># Compares "Random new problems" vs "Fixed-schedule review" vs "4-phase cycle + E1-E6 error log"</span>
<span class="tok-comment"># over the exact same 8 weeks (40 coding study hours = 5 hours/week).</span>

import numpy as np

np.set_printoptions(precision=4, suppress=True)

<span class="tok-comment"># --- Part A: Small hand calculation on the 6-link chain model (E1..E6) ---</span>
base_p = np.array([0.95, 0.60, 0.60, 0.95, 0.95, 0.95])
scatter_p = np.array([0.98, 0.60, 0.60, 0.98, 0.95, 0.95])
targeted_p = np.array([0.95, 0.85, 0.85, 0.95, 0.95, 0.95])

p_base = float(np.prod(base_p))
p_scatter = float(np.prod(scatter_p))
p_targeted = float(np.prod(targeted_p))

print("=== PHAN A: TINH TAY MO HINH 6 MAT XICH E1..E6 ===")
print(f"  Ban dau [0.95, 0.60, 0.60, 0.95, 0.95, 0.95] -&gt; P_pass = {p_base:.4f} ({p_base*100:.1f}%)")
print(f"  Luyen lan man (tang 2 truc manh len 0.98)    -&gt; P_pass = {p_scatter:.4f} ({p_scatter*100:.1f}%, +{(p_scatter-p_base)*100:.1f} diem %)")
print(f"  Va dung 2 truc yeu (0.60 -&gt; 0.85)            -&gt; P_pass = {p_targeted:.4f} ({p_targeted*100:.1f}%, +{(p_targeted-p_base)*100:.1f} diem %)")
print()

<span class="tok-comment"># --- Part B: numpy simulation of 1,000 synthetic learners over 8 weeks (40h) ---</span>
rng = np.random.default_rng(42)
N_LEARNERS = 1000
WEEKS = 8
PASS_GOAL = 0.60

init_skills = np.zeros((N_LEARNERS, 6))
for i in range(N_LEARNERS):
    skills = rng.uniform(0.82, 0.93, size=6)
    weak_idx = rng.choice(6, size=2, replace=False)
    skills[weak_idx] = rng.uniform(0.55, 0.68, size=2)
    init_skills[i] = skills

def simulate(mode: str) -&gt; np.ndarray:
    skills = init_skills.copy()
    for _ in range(WEEKS):
        if mode == "random":
            skills = np.clip(skills - 0.008, 0.40, 0.98)
            for i in range(N_LEARNERS):
                picked = rng.choice(6, size=2, replace=False)
                gains = rng.uniform(0.015, 0.035, size=2)
                skills[i, picked] = np.clip(skills[i, picked] + gains, 0.40, 0.98)
        elif mode == "fixed_review":
            skills = np.clip(skills - 0.004, 0.40, 0.98)
            for i in range(N_LEARNERS):
                picked = rng.choice(6, size=2, replace=False)
                gains = rng.uniform(0.020, 0.040, size=2)
                skills[i, picked] = np.clip(skills[i, picked] + gains, 0.40, 0.98)
        elif mode == "targeted_log":
            skills = np.clip(skills - 0.003, 0.40, 0.98)
            for i in range(N_LEARNERS):
                weakest2 = np.argsort(skills[i])[:2]
                gains = rng.uniform(0.045, 0.075, size=2)
                skills[i, weakest2] = np.clip(skills[i, weakest2] + gains, 0.40, 0.98)
    return np.prod(skills, axis=1)

p_init = np.prod(init_skills, axis=1)
p_rand = simulate("random")
p_fixed = simulate("fixed_review")
p_targ = simulate("targeted_log")

print("=== PHAN B: MO PHONG 1.000 NGUOI HOC TONG HOP SAU 8 TUAN (40 GIO, SEED=42) ===")
print("(Luu y: day la mo hinh gia dinh de minh hoa truc giac, KHONG phai du lieu thuc te cua hang nao)")
print(f"{'Chien luoc':&lt;42} | {'TB P_pass':&gt;9} | {'Trung vi':&gt;8} | {'Dat &gt;=60%':&gt;9}")
print("-" * 78)
rows = [
    ("0. Truoc khi luyen (Tuan 0)", p_init),
    ("A. Cay bai moi ngau nhien (khong so loi)", p_rand),
    ("B. On cach quang lich cung (khong ma loi)", p_fixed),
    ("C. Chu ky 4 pha + So loi E1-E6 (top-2)", p_targ),
]
for label, arr in rows:
    mean_v = float(np.mean(arr)) * 100
    med_v = float(np.median(arr)) * 100
    reach = float(np.mean(arr &gt;= PASS_GOAL)) * 100
    print(f"{label:&lt;42} | {mean_v:&gt;8.1f}% | {med_v:&gt;7.1f}% | {reach:&gt;8.1f}%")

print("&#92;n=== BIEU DO CHU: XAC SUAT TRUNG BINH QUA VONG (TB P_pass) SAU 8 TUAN ===")
for label, arr in rows:
    mean_v = float(np.mean(arr)) * 100
    bars = "#" * int(round(mean_v / 2.5))
    print(f"  {label:&lt;42} | {bars:&lt;32} {mean_v:5.1f}%")</code></pre>
<div class="out">=== PHAN A: TINH TAY MO HINH 6 MAT XICH E1..E6 ===
  Ban dau [0.95, 0.60, 0.60, 0.95, 0.95, 0.95] -&gt; P_pass = 0.2932 (29.3%)
  Luyen lan man (tang 2 truc manh len 0.98)    -&gt; P_pass = 0.3120 (31.2%, +1.9 diem %)
  Va dung 2 truc yeu (0.60 -&gt; 0.85)            -&gt; P_pass = 0.5885 (58.8%, +29.5 diem %)

=== PHAN B: MO PHONG 1.000 NGUOI HOC TONG HOP SAU 8 TUAN (40 GIO, SEED=42) ===
(Luu y: day la mo hinh gia dinh de minh hoa truc giac, KHONG phai du lieu thuc te cua hang nao)
Chien luoc                                 | TB P_pass | Trung vi | Dat &gt;=60%
------------------------------------------------------------------------------
0. Truoc khi luyen (Tuan 0)                |     22.1% |    22.0% |      0.0%
A. Cay bai moi ngau nhien (khong so loi)   |     22.4% |    22.3% |      0.0%
B. On cach quang lich cung (khong ma loi)  |     31.0% |    30.9% |      0.0%
C. Chu ky 4 pha + So loi E1-E6 (top-2)     |     62.3% |    62.2% |     64.8%

=== BIEU DO CHU: XAC SUAT TRUNG BINH QUA VONG (TB P_pass) SAU 8 TUAN ===
  0. Truoc khi luyen (Tuan 0)                | #########                         22.1%
  A. Cay bai moi ngau nhien (khong so loi)   | #########                         22.4%
  B. On cach quang lich cung (khong ma loi)  | ############                      31.0%
  C. Chu ky 4 pha + So loi E1-E6 (top-2)     | #########################         62.3%</div>

<p>Look at that ASCII chart: under identical 40-hour effort in this teaching model, random grinding stays flat (<code>22.1% → 22.4%</code>) because forgetting cancels untargeted gains, blind fixed-schedule review inches up (<code>31.0%</code>), and the 4-phase cycle targeting the top-2 weak codes every week climbs to <strong>62.3% average</strong> with <strong>64.8%</strong> crossing the 60% bar. The takeaway is operational: <em>your error log is not a diary of guilt — it is a Pareto scheduler that tells you where Monday's 45 minutes produce the highest return.</em></p>

<h4>Runnable tool: your Node.js Error Log Analyzer with Graduation Rule</h4>
<p>Instead of manually sorting rows every Sunday, run <code>node chay/pvbt-2-5-ke-hoach-luyen/02-error-log-tracker.mjs</code>. Notice two big-tech upgrades over a basic <code>+1/+3/+7/+14</code> checklist:</p>
<ol>
<li><strong>Error-weighted priority score:</strong> <code>priority = weight(originalErrorType) × (1 + 0.15 × daysSinceLast) × streakFactor × overtimeFactor</code>. Pattern-misID mistakes (<code>E2</code>) get the highest weight and trigger an <em>isomorphic problem</em> (same pattern, new story), while boundary/implementation slips (<code>E3/E4</code>) trigger a 15-minute blank-file replay.</li>
<li><strong>Graduation Rule (<code>cleanStreak &gt;= 2</code>) and tracking <code>originalErrorType</code>:</strong> a failed problem never leaves your review queue after one lucky pass. When a mistake first happens, record its code in <code>originalErrorType</code> with <code>cleanStreak: 0</code>. After each clean blank-file replay within ≤15 minutes (passing all edge cases and explaining Big-O aloud) on a separate day, keep <code>originalErrorType</code> so the log remembers the failure type and increment <code>cleanStreak</code> by <code>+1</code> (as in <code>CL-106</code> and <code>CL-109</code> at <code>cleanStreak: 1</code>); if you slip during a replay, reset <code>cleanStreak</code> back to <code>0</code>. Once <code>cleanStreak</code> reaches <code>2</code>, the item graduates automatically out of <code>reviewQueue</code>.</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// 02-error-log-tracker.mjs</span>
<span class="tok-comment">// Runnable Node.js categorized error log (E1-E6): Pareto breakdown, weighted replay queue,</span>
<span class="tok-comment">// Graduation Rule (cleanStreak &gt;= 2), and automatic Phase 1 + Phase 3 plan for next week.</span>

import assert from 'node:assert/strict';

const ERROR_META = {
  E1: { name: 'Doc sot rang buoc (Misread / Constraint)', weight: 1.35, action: 'Viet 4 cau hoi bien ra giay truoc khi go dong 1' },
  E2: { name: 'Nhan nham mau (Pattern MisID)',            weight: 1.50, action: 'Lam 2 bai cung mau khac vo + ghi dau hieu nhan dang' },
  E3: { name: 'Loi bien / off-by-one (Boundary Bug)',     weight: 1.30, action: 'Tu viet 5 test bien (rong, 1 pt, trung, cuc tri) + dry-run' },
  E4: { name: 'Khung tay / API (Implementation)',         weight: 1.10, action: 'Code lai khuon chuan tu tep trong trong 10p' },
  E5: { name: 'Sa lay gio (Time Sink / Sunk-Cost)',       weight: 1.25, action: 'Dat moc 12p cat lo, viet brute force truoc khi toi uu' },
  E6: { name: 'Im lang / giai thich roi (Communication)', weight: 1.20, action: 'Ghi am 25p noi thanh tieng + mock cap cuoi tuan' },
};

<span class="tok-comment">// Synthetic sample of 10 timed sessions on /codelab across 3 weeks (used for the 6 self-check assertions).</span>
<span class="tok-comment">// Lifecycle of originalErrorType &amp; cleanStreak:</span>
<span class="tok-comment">// - New mistake (E1-E6)        -&gt; set cleanStreak: 0.</span>
<span class="tok-comment">// - Clean replay (&lt;= 15 min)   -&gt; keep originalErrorType to remember the leak, increment cleanStreak +1 (e.g. CL-106, CL-109).</span>
<span class="tok-comment">// - Failed during replay       -&gt; reset cleanStreak back to 0.</span>
<span class="tok-comment">// - Reaches cleanStreak &gt;= 2   -&gt; graduates automatically out of reviewQueue.</span>
const sampleLog = [
  { id: 'CL-101', problem: 'LabFlow Stable Sensor Window',       pattern: 'Sliding Window + Deque', minutesSpent: 32, timeLimit: 25, originalErrorType: 'E2',   rootCause: 'Chi giu curMin/curMax, mat gia tri cu khi co left', daysSinceLast: 5,  cleanStreak: 0 },
  { id: 'CL-102', problem: 'LabFlow Stable Sensor Window (v2)',  pattern: 'Sliding Window + Deque', minutesSpent: 24, timeLimit: 25, originalErrorType: 'E3',   rootCause: 'Dung &gt; thay vi &gt;= trong deque, sai khi trung gia tri', daysSinceLast: 2,  cleanStreak: 0 },
  { id: 'CL-103', problem: 'TaskHub Task Dependency Order',      pattern: 'Topological Sort',       minutesSpent: 14, timeLimit: 25, originalErrorType: 'NONE', rootCause: 'Sach 2 lan lien tiep', daysSinceLast: 6,  cleanStreak: 2 },
  { id: 'CL-104', problem: 'API Gateway Rate Burst Window',      pattern: 'Binary Search Answer',   minutesSpent: 29, timeLimit: 25, originalErrorType: 'E3',   rootCause: 'Vong lap vo tan khi left = mid thay vi mid + 1', daysSinceLast: 7,  cleanStreak: 0 },
  { id: 'CL-105', problem: 'LLM Token Ledger Min Subarray',      pattern: 'Prefix Sum + Deque',     minutesSpent: 35, timeLimit: 25, originalErrorType: 'E2',   rootCause: 'Thu cua so truot thuong du mang co so am', daysSinceLast: 9,  cleanStreak: 0 },
  { id: 'CL-106', problem: 'LabFlow Kit Allocation Rooms',       pattern: 'Intervals / Sweep Line', minutesSpent: 19, timeLimit: 25, originalErrorType: 'E1',   rootCause: 'Quen hoi khoang dong [s,e] hay nua mo [s,e) (da on sach 1/2 lan)', daysSinceLast: 4,  cleanStreak: 1 },
  { id: 'CL-107', problem: 'Container Dependency Cycle Check',   pattern: 'Graph DFS 3-Color',      minutesSpent: 13, timeLimit: 25, originalErrorType: 'NONE', rootCause: 'Sach 2 lan lien tiep', daysSinceLast: 10, cleanStreak: 2 },
  { id: 'CL-108', problem: 'Sensor Calibration K-Way Merge',     pattern: 'Min-Heap',               minutesSpent: 31, timeLimit: 25, originalErrorType: 'E4',   rootCause: 'Tu viet BinaryHeap bi lech chi so con trong JS', daysSinceLast: 8,  cleanStreak: 0 },
  { id: 'CL-109', problem: 'LabFlow Minimum Shift Split',        pattern: 'Binary Search Answer',   minutesSpent: 27, timeLimit: 25, originalErrorType: 'E3',   rootCause: 'Dat hi = sum sai khi k = 1 va mang toan 0 (da on sach 1/2 lan)', daysSinceLast: 3,  cleanStreak: 1 },
  { id: 'CL-110', problem: 'Multi-Region Failover Path',         pattern: 'Dijkstra / Heap',        minutesSpent: 36, timeLimit: 25, originalErrorType: 'E5',   rootCause: 'Cang thang sua BFS 18 phut du canh co trong so', daysSinceLast: 6,  cleanStreak: 0 },
];

<span class="tok-comment">// Your personal log: append real /codelab sessions here (will not break the 6 sampleLog assertions)</span>
const practiceLog = [
  ...sampleLog,
  <span class="tok-comment">// Example after a 25-min timed session:</span>
  <span class="tok-comment">// { id: 'CL-111', problem: 'Ten bai ban vua lam', pattern: 'Sliding Window', minutesSpent: 25, timeLimit: 25, originalErrorType: 'E3', rootCause: 'Quen kiem mang rong', daysSinceLast: 0, cleanStreak: 0 },</span>
];

export function analyzeErrorLog(entries) {
  const counts = {};
  for (const code of Object.keys(ERROR_META)) counts[code] = 0;

  let totalErrors = 0;
  const reviewQueue = [];
  const graduated = [];

  for (const e of entries) {
    if (e.cleanStreak &gt;= 2) {
      graduated.push(e);
      continue;
    }
    if (e.originalErrorType !== 'NONE') {
      assert.ok(ERROR_META[e.originalErrorType], &#96;Ma loi khong hop le: &#36;{e.originalErrorType}&#96;);
      counts[e.originalErrorType] += 1;
      totalErrors += 1;

      const meta = ERROR_META[e.originalErrorType];
      const streakFactor = e.cleanStreak === 0 ? 1.5 : 1.0;
      const overtimeFactor = e.minutesSpent &gt; e.timeLimit ? 1.15 : 1.0;
      const priority = Number((meta.weight * (1 + 0.15 * e.daysSinceLast) * streakFactor * overtimeFactor).toFixed(2));
      reviewQueue.push({
        id: e.id,
        problem: e.problem,
        pattern: e.pattern,
        originalErrorType: e.originalErrorType,
        daysSinceLast: e.daysSinceLast,
        cleanStreak: e.cleanStreak,
        priority,
        mode: e.originalErrorType === 'E2' ? 'Giai bai CUNG MAU khac vo (25p)' : 'Giai lai tu tep trong (&lt;=15p)',
      });
    }
  }

  const pareto = Object.entries(counts)
    .filter(([, c]) =&gt; c &gt; 0)
    .sort((a, b) =&gt; b[1] - a[1] || ERROR_META[b[0]].weight - ERROR_META[a[0]].weight)
    .map(([code, count]) =&gt; ({
      code,
      name: ERROR_META[code].name,
      count,
      pct: totalErrors &gt; 0 ? Number(((count / totalErrors) * 100).toFixed(1)) : 0,
      action: ERROR_META[code].action,
    }));

  reviewQueue.sort((a, b) =&gt; b.priority - a.priority || b.daysSinceLast - a.daysSinceLast);
  return { totalErrors, pareto, reviewQueue, graduated };
}

<span class="tok-comment">// Self-checks run on sampleLog so adding rows to practiceLog keeps OK 6/6 green</span>
const sampleReport = analyzeErrorLog(sampleLog);
assert.equal(sampleReport.totalErrors, 8);
assert.equal(sampleReport.graduated.length, 2);
assert.equal(sampleReport.pareto[0].code, 'E3');
assert.equal(sampleReport.pareto[1].code, 'E2');
assert.equal(sampleReport.reviewQueue[0].id, 'CL-105');
assert.ok(sampleReport.reviewQueue.every((x) =&gt; x.cleanStreak &lt; 2));

<span class="tok-comment">// Analyze practiceLog to print your weekly plan</span>
const report = analyzeErrorLog(practiceLog);

console.log(&#96;=== PHAN TICH PARETO SO LOI (&#36;{report.totalErrors} LOI / &#36;{practiceLog.length} PHIEN) ===&#96;);
for (const row of report.pareto) {
  const bar = '#'.repeat(Math.round(row.pct / 5));
  console.log(&#96;  &#36;{row.code} | &#36;{row.count} lan (&#36;{String(row.pct).padStart(5)}%) | &#36;{bar.padEnd(10)} | &#36;{row.name}&#96;);
}

console.log('&#92;n=== KE HOACH PHA 1 TUAN TOI (VA TOP-2 NHOM LOI) ===');
for (const top of report.pareto.slice(0, 2)) {
  console.log(&#96;  - Uu tien &#36;{top.code} (&#36;{top.pct}%): &#36;{top.action}&#96;);
}

console.log('&#92;n=== HANG DOI PHA 3: TOP 4 BAI CAN ON LAI TUAN NAY ===');
for (const item of report.reviewQueue.slice(0, 4)) {
  console.log(&#96;  [&#36;{item.priority.toFixed(2)}] &#36;{item.id} (&#36;{item.originalErrorType}, &#36;{item.daysSinceLast}d, streak=&#36;{item.cleanStreak}) | &#36;{item.problem} -&gt; &#36;{item.mode}&#96;);
}

console.log(&#96;&#92;n=== DA TOT NGHIEP (cleanStreak &gt;= 2): &#36;{report.graduated.length} bai ===&#96;);
for (const g of report.graduated) {
  console.log(&#96;  [PASS] &#36;{g.id} | &#36;{g.problem} (&#36;{g.pattern})&#96;);
}
console.log('&#92;nOK 6/6 (Error log tracker - kiem thu logic phan loai &amp; xep hang xanh)');</code></pre>
<div class="out">=== PHAN TICH PARETO SO LOI (8 LOI / 10 PHIEN) ===
  E3 | 3 lan ( 37.5%) | ########   | Loi bien / off-by-one (Boundary Bug)
  E2 | 2 lan (   25%) | #####      | Nhan nham mau (Pattern MisID)
  E1 | 1 lan ( 12.5%) | ###        | Doc sot rang buoc (Misread / Constraint)
  E5 | 1 lan ( 12.5%) | ###        | Sa lay gio (Time Sink / Sunk-Cost)
  E4 | 1 lan ( 12.5%) | ###        | Khung tay / API (Implementation)

=== KE HOACH PHA 1 TUAN TOI (VA TOP-2 NHOM LOI) ===
  - Uu tien E3 (37.5%): Tu viet 5 test bien (rong, 1 pt, trung, cuc tri) + dry-run
  - Uu tien E2 (25%): Lam 2 bai cung mau khac vo + ghi dau hieu nhan dang

=== HANG DOI PHA 3: TOP 4 BAI CAN ON LAI TUAN NAY ===
  [6.08] CL-105 (E2, 9d, streak=0) | LLM Token Ledger Min Subarray -&gt; Giai bai CUNG MAU khac vo (25p)
  [4.60] CL-104 (E3, 7d, streak=0) | API Gateway Rate Burst Window -&gt; Giai lai tu tep trong (&lt;=15p)
  [4.53] CL-101 (E2, 5d, streak=0) | LabFlow Stable Sensor Window -&gt; Giai bai CUNG MAU khac vo (25p)
  [4.17] CL-108 (E4, 8d, streak=0) | Sensor Calibration K-Way Merge -&gt; Giai lai tu tep trong (&lt;=15p)

=== DA TOT NGHIEP (cleanStreak &gt;= 2): 2 bai ===
  [PASS] CL-103 | TaskHub Task Dependency Order (Topological Sort)
  [PASS] CL-107 | Container Dependency Cycle Check (Graph DFS 3-Color)

OK 6/6 (Error log tracker - kiem thu logic phan loai &amp; xep hang xanh)</div>

<div class="note-ct"><strong>Sample operations parallel from notes.example:</strong> this exact loop is how production incidents on <code>notes.example</code> stopped repeating. Every outage — whether two auto-deploys racing on <code>main</code> (23/01 &amp; 26/01/2026) or a wrong Dockerfile causing 7 minutes of 502s (10/03/2026) — was logged with its root cause and paired with a mechanical guardrail (single deploy script, pre-push check). Your coding error log applies the same engineering discipline to your own interview brain.</div>

<h3>3. Running one complete timed session: the LabFlow stable-sensor window (Python &amp; Node.js)</h3>
<p>Let us walk through one exact <strong>25-minute Phase 2 timed session</strong> so you see how the timer, code, edge-case testing, and error log connect. Set your phone or terminal stopwatch to 25 minutes and follow four fixed splits:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">0–4 min</span><span class="lz-t">Clarify &amp; write 4 edge cases</span><span class="lz-d">Ask aloud: can the array be empty? Can readings be negative? What if <code>limit &lt; 0</code> or <code>limit == 0</code>? Can values repeat?</span></div>
<div class="lz-step"><span class="lz-k">4–9 min</span><span class="lz-t">Design &amp; prove invariant</span><span class="lz-d">State <code>O(n²)</code> brute force in 20s, identify why tracking only <code>cur_min/cur_max</code> fails when shrinking <code>left</code>, and propose two monotonic deques storing indices in <code>O(n)</code>.</span></div>
<div class="lz-step"><span class="lz-k">9–21 min</span><span class="lz-t">Write clean code (narration on)</span><span class="lz-d">Guard empty/negative <code>limit</code> first, maintain decreasing <code>max_dq</code> and increasing <code>min_dq</code>, advance <code>left</code> cleanly.</span></div>
<div class="lz-step"><span class="lz-k">21–25 min</span><span class="lz-t">Verify &amp; STOP at 25:00</span><span class="lz-d">Hand-trace duplicates and counterexamples, run asserts, then STOP when the timer rings. Spend 10 minutes afterward filling 1 row in your error log.</span></div>
</div>

<p><strong>LabFlow timed prompt:</strong> <em>"An IoT temperature sensor in a LabFlow room logs integer readings every minute into <code>readings[0..n-1]</code>. Given a non-negative stability tolerance <code>limit</code>, return the length of the <strong>longest contiguous subarray</strong> such that <code>max(subarray) - min(subarray) &lt;= limit</code>."</em> (You learned the base sliding window and deque building blocks in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-2-cua-so">DSA 2.2</a> and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-2-queue">DSA 3.2</a>; here we combine them under a strict clock and catch three classic E2/E3/E4 traps.)</p>

<p>Watch what happens in Python first (<code>.venv/bin/python chay/pvbt-2-5-ke-hoach-luyen/03-labflow-stable-window.py</code>): a rushed candidate commits an <code>E2</code> mistake by tracking only two scalars <code>cur_min</code> and <code>cur_max</code> and resetting <code>left = right</code> on overflow — which misses <code>[2, 4, 7, 2]</code> (length <code>4</code>) inside <code>[10, 1, 2, 4, 7, 2]</code> when <code>limit = 5</code>! The clean <code>O(n)</code> solution stores <strong>indices</strong> in <code>max_dq</code> (strictly decreasing values) and <code>min_dq</code> (strictly increasing values), using <code>&lt;=</code> and <code>&gt;=</code> during pop so duplicate values keep the newest index and avoid the classic <code>E3</code> duplicate bug:</p>

<pre><code class="language-python"><span class="tok-comment"># 03-labflow-stable-window.py</span>
<span class="tok-comment"># Timed LabFlow drill: Longest contiguous sensor subarray with (max - min) &lt;= limit.</span>
<span class="tok-comment"># Shows the classic E2 mistake (tracking only cur_min/cur_max) vs O(n) Two Monotonic Deques.</span>

from collections import deque
import random
import time


def buggy_single_minmax(readings: list[int], limit: int) -&gt; int:
    <span class="tok-comment"># E2 bug: keeping only scalars loses old extrema when shrinking left!</span>
    if not readings or limit &lt; 0:
        return 0
    left = 0
    cur_min = readings[0]
    cur_max = readings[0]
    best = 1
    for right in range(len(readings)):
        val = readings[right]
        if val &lt; cur_min:
            cur_min = val
        if val &gt; cur_max:
            cur_max = val
        if cur_max - cur_min &gt; limit:
            left = right
            cur_min = val
            cur_max = val
        best = max(best, right - left + 1)
    return best


def longest_stable_window(readings: list[int], limit: int) -&gt; int:
    <span class="tok-comment"># Clean O(n) time, O(n) space: Sliding Window + 2 Monotonic Deques storing indices.</span>
    if not readings or limit &lt; 0:
        return 0

    max_dq: deque[int] = deque()
    min_dq: deque[int] = deque()
    left = 0
    best = 0

    for right, val in enumerate(readings):
        <span class="tok-comment"># Pop with &lt;= / &gt;= so duplicates retain the freshest index (prevents E3 tie bugs)</span>
        while max_dq and readings[max_dq[-1]] &lt;= val:
            max_dq.pop()
        max_dq.append(right)

        while min_dq and readings[min_dq[-1]] &gt;= val:
            min_dq.pop()
        min_dq.append(right)

        while readings[max_dq[0]] - readings[min_dq[0]] &gt; limit:
            left += 1
            if max_dq[0] &lt; left:
                max_dq.popleft()
            if min_dq[0] &lt; left:
                min_dq.popleft()

        window_len = right - left + 1
        if window_len &gt; best:
            best = window_len

    return best


def oracle_bruteforce(readings: list[int], limit: int) -&gt; int:
    if not readings or limit &lt; 0:
        return 0
    n = len(readings)
    best = 0
    for i in range(n):
        lo = hi = readings[i]
        for j in range(i, n):
            if readings[j] &lt; lo:
                lo = readings[j]
            if readings[j] &gt; hi:
                hi = readings[j]
            if hi - lo &lt;= limit:
                if j - i + 1 &gt; best:
                    best = j - i + 1
            else:
                break
    return best


sample = [10, 1, 2, 4, 7, 2]
print(f"Phan vi du LabFlow: readings={sample}, limit=5")
print(f"  Ban dinh loi E2 (reset left=right): {buggy_single_minmax(sample, 5)} (SAI - bo sot doan [2, 4, 7, 2])")
print(f"  Ban chuan 2 Monotonic Deques O(n) : {longest_stable_window(sample, 5)} (DUNG - doan [2, 4, 7, 2], max=7, min=2)")

tests = [
    ([], 5, 0),
    ([20], 0, 1),
    ([20, 21], -1, 0),
    ([5, 5, 5, 5], 0, 4),
    ([8, 2, 4, 7], 4, 2),
    ([10, 1, 2, 4, 7, 2], 5, 4),
    ([4, 2, 2, 2, 4, 4, 2, 2], 0, 3),
    ([-10, -8, -9, -20, -19, -18, -19], 2, 4),
    ([1, 2, 3, 4, 5, 6], 2, 3),
    ([100, 90, 80, 70, 60], 5, 1),
]
for idx, (arr, lim, expected) in enumerate(tests, 1):
    got = longest_stable_window(arr, lim)
    assert got == expected, f"Test {idx} fail: got {got}, expected {expected}"
print(f"OK {len(tests)}/{len(tests)} (Python LabFlow stable window - du 10 test bien)")

rng = random.Random(42)
for _ in range(300):
    n = rng.randint(0, 40)
    arr = [rng.randint(-15, 15) for _ in range(n)]
    lim = rng.randint(-1, 20)
    assert longest_stable_window(arr, lim) == oracle_bruteforce(arr, lim)
print("Oracle 300/300 (khop 100% voi vet can O(n^2))")

big = [rng.randint(150, 350) for _ in range(100_000)]
t0 = time.perf_counter()
ans_big = longest_stable_window(big, 30)
elapsed_ms = (time.perf_counter() - t0) * 1000
print(f"Benchmark n=100000, limit=30 -&gt; do dai lon nhat={ans_big} trong {elapsed_ms:.2f} ms (1 lan chay)")</code></pre>
<div class="out">Phan vi du LabFlow: readings=[10, 1, 2, 4, 7, 2], limit=5
  Ban dinh loi E2 (reset left=right): 3 (SAI - bo sot doan [2, 4, 7, 2])
  Ban chuan 2 Monotonic Deques O(n) : 4 (DUNG - doan [2, 4, 7, 2], max=7, min=2)
OK 10/10 (Python LabFlow stable window - du 10 test bien)
Oracle 300/300 (khop 100% voi vet can O(n^2))
Benchmark n=100000, limit=30 -&gt; do dai lon nhat=8 trong 32.93 ms (1 lan chay)</div>

<p>Now run the parallel <strong>JavaScript / Node.js</strong> version (<code>node chay/pvbt-2-5-ke-hoach-luyen/04-labflow-stable-window.mjs</code>) and look closely at a hidden <strong><code>E4</code> (Implementation Friction)</strong> trap specific to Node.js developers: JavaScript has no built-in <code>deque</code>, so candidates reach for <code>Array.prototype.shift()</code>. Because <code>shift()</code> re-indexes every remaining element in the array (<code>O(n)</code> per call), an <code>O(n)</code> algorithm silently degrades toward <code>O(n²)</code> on monotonic inputs! Tracking a simple integer <code>head</code> pointer restores true <code>O(1)</code> front removal:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 04-labflow-stable-window.mjs</span>
<span class="tok-comment">// Parallel Node.js solution for LabFlow stable sensor window (max - min &lt;= limit).</span>
<span class="tok-comment">// Demonstrates the JS-specific E4 trap: Array.shift() is O(n), whereas a head pointer keeps O(n) total.</span>

import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

function longestStableWindowJS(readings, limit) {
  if (!readings || readings.length === 0 || limit &lt; 0) return 0;

  const maxDq = [];
  let maxHead = 0;
  const minDq = [];
  let minHead = 0;

  let left = 0;
  let best = 0;

  for (let right = 0; right &lt; readings.length; right += 1) {
    const val = readings[right];

    while (maxDq.length &gt; maxHead &amp;&amp; readings[maxDq[maxDq.length - 1]] &lt;= val) {
      maxDq.pop();
    }
    maxDq.push(right);

    while (minDq.length &gt; minHead &amp;&amp; readings[minDq[minDq.length - 1]] &gt;= val) {
      minDq.pop();
    }
    minDq.push(right);

    while (readings[maxDq[maxHead]] - readings[minDq[minHead]] &gt; limit) {
      left += 1;
      if (maxDq[maxHead] &lt; left) maxHead += 1;
      if (minDq[minHead] &lt; left) minHead += 1;
    }

    const windowLen = right - left + 1;
    if (windowLen &gt; best) best = windowLen;
  }
  return best;
}

function longestStableWindowWithShift(readings, limit) {
  if (!readings || readings.length === 0 || limit &lt; 0) return 0;
  const maxDq = [];
  const minDq = [];
  let left = 0;
  let best = 0;
  for (let right = 0; right &lt; readings.length; right += 1) {
    const val = readings[right];
    while (maxDq.length &gt; 0 &amp;&amp; readings[maxDq[maxDq.length - 1]] &lt;= val) maxDq.pop();
    maxDq.push(right);
    while (minDq.length &gt; 0 &amp;&amp; readings[minDq[minDq.length - 1]] &gt;= val) minDq.pop();
    minDq.push(right);
    while (readings[maxDq[0]] - readings[minDq[0]] &gt; limit) {
      left += 1;
      if (maxDq[0] &lt; left) maxDq.shift();
      if (minDq[0] &lt; left) minDq.shift();
    }
    const windowLen = right - left + 1;
    if (windowLen &gt; best) best = windowLen;
  }
  return best;
}

function oracleBruteforceJS(readings, limit) {
  if (!readings || readings.length === 0 || limit &lt; 0) return 0;
  let best = 0;
  for (let i = 0; i &lt; readings.length; i += 1) {
    let lo = readings[i];
    let hi = readings[i];
    for (let j = i; j &lt; readings.length; j += 1) {
      if (readings[j] &lt; lo) lo = readings[j];
      if (readings[j] &gt; hi) hi = readings[j];
      if (hi - lo &lt;= limit) {
        if (j - i + 1 &gt; best) best = j - i + 1;
      } else {
        break;
      }
    }
  }
  return best;
}

const cases = [
  [[], 5, 0],
  [[20], 0, 1],
  [[20, 21], -1, 0],
  [[5, 5, 5, 5], 0, 4],
  [[8, 2, 4, 7], 4, 2],
  [[10, 1, 2, 4, 7, 2], 5, 4],
  [[4, 2, 2, 2, 4, 4, 2, 2], 0, 3],
  [[-10, -8, -9, -20, -19, -18, -19], 2, 4],
  [[1, 2, 3, 4, 5, 6], 2, 3],
  [[100, 90, 80, 70, 60], 5, 1],
];
for (const [arr, lim, exp] of cases) {
  assert.equal(longestStableWindowJS(arr, lim), exp);
  assert.equal(longestStableWindowWithShift(arr, lim), exp);
}
console.log(&#96;OK &#36;{cases.length}/&#36;{cases.length} (Node.js LabFlow stable window - du 10 test bien)&#96;);

let state = 42;
function nextInt(min, max) {
  state = (Math.imul(state, 1664525) + 1013904223) &gt;&gt;&gt; 0;
  return min + ((state &gt;&gt;&gt; 8) % (max - min + 1));
}
for (let t = 0; t &lt; 200; t += 1) {
  const n = nextInt(0, 35);
  const arr = [];
  for (let i = 0; i &lt; n; i += 1) arr.push(nextInt(-15, 15));
  const lim = nextInt(-1, 20);
  assert.equal(longestStableWindowJS(arr, lim), oracleBruteforceJS(arr, lim));
}
console.log('Oracle 200/200 (khop 100% voi vet can O(n^2))');

const stress = [];
for (let i = 0; i &lt; 60000; i += 1) stress.push(i);

const tShift0 = performance.now();
const ansShift = longestStableWindowWithShift(stress, 20000);
const shiftMs = performance.now() - tShift0;

const tHead0 = performance.now();
const ansHead = longestStableWindowJS(stress, 20000);
const headMs = performance.now() - tHead0;

assert.equal(ansShift, ansHead);
console.log(&#96;Bay E4 tren mang tang dan n=60000, limit=20000 -&gt; dap an=&#36;{ansHead}:&#96;);
console.log(&#96;  Dung Array.shift() : &#36;{shiftMs.toFixed(2)} ms (1 lan chay)&#96;);
console.log(&#96;  Dung con tro head  : &#36;{headMs.toFixed(2)} ms (1 lan chay)&#96;);

const big = [];
for (let i = 0; i &lt; 100000; i += 1) big.push(nextInt(150, 350));
const t0 = performance.now();
const ansBig = longestStableWindowJS(big, 30);
const elapsedMs = performance.now() - t0;
console.log(&#96;Benchmark n=100000, limit=30 -&gt; do dai lon nhat=&#36;{ansBig} trong &#36;{elapsedMs.toFixed(2)} ms (1 lan chay)&#96;);</code></pre>
<div class="out">OK 10/10 (Node.js LabFlow stable window - du 10 test bien)
Oracle 200/200 (khop 100% voi vet can O(n^2))
Bay E4 tren mang tang dan n=60000, limit=20000 -&gt; dap an=20001:
  Dung Array.shift() : 148.40 ms (1 lan chay)
  Dung con tro head  : 1.01 ms (1 lan chay)
Benchmark n=100000, limit=30 -&gt; do dai lon nhat=8 trong 2.42 ms (1 lan chay)</div>

<p><em>Measurement note:</em> timings above were measured on the authoring machine (macOS arm64, Python 3.14.6 = <code>32.93 ms</code>, Node.js v26.8.1 = <code>2.42 ms</code> on <code>n = 100,000</code>, and <code>148.40 ms</code> vs <code>1.01 ms</code> on the <code>60,000</code>-element increasing stress test — single run each; your machine will show different milliseconds, while the algorithmic gap stays huge). If you hit that <code>shift()</code> slowdown during a timed session, you immediately record row <code>E4</code> in your error log: <em>"Root cause: used Array.shift() inside monotonic queue; Fix rule: always write array + head pointer in JS."</em></p>

<div class="pitfall co-tieu-de"><p><strong>Trap — peeking at the solution after 5 minutes OR grinding stubbornly for 2 hours.</strong> Peeking after 5 minutes destroys retrieval practice — your brain recognizes the editorial and tricks you into thinking you "got it." On the other extreme, grinding one problem for 2 hours blows up your weekly schedule, creates resentment, and teaches nothing about real 25-minute pacing. Use the <strong>25-minute hard cutoff</strong>: struggle honestly for 25 minutes; if stuck, STOP, read only the pattern hint first, try 10 more minutes, then study the full solution, log the exact <code>E1–E6</code> code, and schedule a clean blank-file replay in Phase 3.</p></div>

<h3>4. Weekly pair mocks: turning solo practice into a real graded interview room</h3>
<p><strong>Everyday analogy:</strong> hitting a tennis ball against a garage wall improves your swing mechanics, but it never prepares you for an opponent returning spin to your backhand. Solo Code Lab sessions build speed and accuracy; only a <strong>live human on the other side of the screen</strong> creates real social pressure, unpredictable follow-up questions, and an honest check on whether your verbal explanation actually makes sense to someone else.</p>

<p>Run a <strong>90-minute pair mock every Sunday</strong> (two 45-minute halves, swapping roles). When you act as the interviewer, you learn something solo practice can never give you: <em>you feel firsthand how painful 3 minutes of silence is, and how immediately impressive a candidate sounds when they write four edge cases before coding.</em></p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Prep before the call (5 min each, secret prompt)</div><div class="lz-nsub">Each person picks 1 unseen medium problem from <code>/codelab</code> or <a href="/courses/dsa-interview">DSA Interview</a>, writes down 2 tiered hints (Tier 1 nudge, Tier 2 concrete direction), and prepares 1 follow-up twist (e.g., negative values or streaming input).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Half 1 — Partner A interviews Partner B (35 min live + 10 min feedback)</div><div class="lz-nsub">Strict 35-min timer on a shared editor (no AI autocomplete, no topic tags). Interviewer notes timestamps for Clarify / Design / Code / Test, longest silent stretch, and every hint given.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Evidence-based debrief (10 min — zero polite fluff)</div><div class="lz-nsub">Never say "you did pretty well." Give <strong>2 timestamped strengths</strong> and <strong>1 specific E1–E6 priority fix</strong> (e.g., "At minute 14 you went silent for 4 minutes; next week narrate every loop invariant before typing").</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Swap roles &amp; log results (45 min + 5 min sync)</div><div class="lz-nsub">Partner B interviews Partner A. Both immediately append their session row to their error log and lock next Sunday's calendar invite before hanging up.</div></div></div>
</div>

<table>
<thead>
<tr><th>Moment in Mock</th><th>What a Good Interviewer Does</th><th>What a Good Candidate Does</th></tr>
</thead>
<tbody>
<tr><td><strong>Minute 0–4</strong></td><td>Gives a slightly underspecified prompt on purpose; answers clarifying questions crisply without volunteering edge cases unasked.</td><td>Restates the problem, asks 3–4 constraint questions, and writes 2 tiny examples on screen.</td></tr>
<tr><td><strong>Minute 5–12</strong></td><td>Asks "What is the time/space complexity?" and "What breaks if input has duplicates or negatives?"</td><td>States brute force first, proposes optimal invariant + Big-O, and confirms agreement before coding.</td></tr>
<tr><td><strong>Minute 13–28</strong></td><td>Watches silently; if candidate stalls &gt;3 min, offers Tier 1 nudge first and logs the exact minute.</td><td>Narrates helper boundaries and key conditions; if stuck, explains <em>where</em> the gap is instead of going mute.</td></tr>
<tr><td><strong>Minute 29–35</strong></td><td>Lets candidate trace first; only reveals a missed bug after candidate declares "done."</td><td>Hand-traces 1 normal + 2 tricky edge cases with real variable values, fixes own bug calmly, then closes.</td></tr>
</tbody>
</table>

<p><strong>What if you do not have a mock partner yet?</strong> Do not use "I study alone" as an excuse to skip Sunday. Run a <strong>35-minute solo recorded mock</strong>: start a screen + voice recording, set a 25-minute countdown, speak aloud to an imaginary interviewer, and grade your own recording the next morning (watching yourself 24 hours later makes silent gaps painfully obvious). Meanwhile, look for 2–3 peers in your class, coding club, or study group — if approaching classmates feels awkward, review the practical scripts in <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-6-2-noi-gap-lap-lai">Level Up Yourself 6.2 — Recurring places to meet study partners</a> and <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-2-check-in">9.2 — Weekly check-ins</a>.</p>

<h4>Runnable tool: 45-minute Mock Pacing &amp; Silence Auditor</h4>
<p>After every Sunday mock, feed your four phase timestamps and silence metric into <code>.venv/bin/python chay/pvbt-2-5-ke-hoach-luyen/05-mock-session-timer.py</code>. It flags pacing traps automatically and outputs the single highest-priority <code>E1–E6</code> code to feed into Monday's Phase 1:</p>

<pre><code class="language-python"><span class="tok-comment"># 05-mock-session-timer.py</span>
<span class="tok-comment"># Audits 45-minute pair mock pacing (Clarify / Design / Code / Test), max silence,</span>
<span class="tok-comment"># and self-caught vs missed bugs to generate one clear priority code for next week.</span>

from dataclasses import dataclass


@dataclass
class MockSession:
    label: str
    clarify_min: int
    design_min: int
    code_min: int
    test_min: int
    max_silence_min: float
    hints_used: int
    bugs_self_caught: int
    bugs_missed: int
    big_o_correct: bool


def audit_mock_session(s: MockSession) -&gt; dict:
    total = s.clarify_min + s.design_min + s.code_min + s.test_min
    flags: list[str] = []
    primary_error = "NONE"

    if s.clarify_min &lt; 2:
        flags.append("E1: Bo qua hoi lam ro rang buoc (&lt;2p)")
        primary_error = "E1"
    if s.design_min &gt; 14 or s.code_min &gt; 24:
        flags.append("E5: Sa lay thiet ke hoac code qua dai")
        if primary_error == "NONE":
            primary_error = "E5"
    if s.test_min &lt; 4 or s.bugs_missed &gt; 0:
        flags.append(f"E3: Thieu gio test ({s.test_min}p) hoac sot {s.bugs_missed} loi bien")
        if primary_error == "NONE":
            primary_error = "E3"
    if s.max_silence_min &gt; 2.5:
        flags.append(f"E6: Im lang qua lau ({s.max_silence_min:.1f}p lien tuc)")
        if primary_error == "NONE":
            primary_error = "E6"
    if not s.big_o_correct:
        flags.append("E2: Phan tich Big-O chua chinh xac")
        if primary_error == "NONE":
            primary_error = "E2"

    score = 4.0
    score -= 0.45 * len(flags)
    score -= 0.25 * max(0, s.hints_used - 1)
    if s.bugs_self_caught &gt; 0 and s.bugs_missed == 0:
        score = min(4.0, score + 0.15)
    score = round(max(1.0, score), 2)

    if score &gt;= 3.4 and s.bugs_missed == 0:
        band = "SAN SANG (Ready - muc Hire)"
    elif score &gt;= 2.7:
        band = "CAN GIA CO (Borderline - Lean)"
    else:
        band = "CHUA DAT (No-Hire - can va loi goc)"

    return {
        "total_min": total,
        "flags": flags,
        "primary_error": primary_error,
        "score": score,
        "band": band,
    }


sessions = [
    MockSession(
        label="Tuan 1 - Phien 1 (Lao vao code, bo test)",
        clarify_min=1, design_min=5, code_min=34, test_min=2,
        max_silence_min=4.5, hints_used=2, bugs_self_caught=0, bugs_missed=2, big_o_correct=True,
    ),
    MockSession(
        label="Tuan 3 - Phien 3 (Chia gio tot, con sot 1 ca bien)",
        clarify_min=4, design_min=9, code_min=21, test_min=6,
        max_silence_min=1.8, hints_used=1, bugs_self_caught=1, bugs_missed=1, big_o_correct=True,
    ),
    MockSession(
        label="Tuan 5 - Phien 5 (Giu nhip 4 chang, tu bat 1 loi nho)",
        clarify_min=4, design_min=8, code_min=20, test_min=9,
        max_silence_min=1.2, hints_used=0, bugs_self_caught=1, bugs_missed=0, big_o_correct=True,
    ),
]

print("=== KIEM NHIP 3 PHIEN MOCK CAP 45 PHUT ===")
results = []
for s in sessions:
    r = audit_mock_session(s)
    results.append(r)
    print(f"&#92;n[{s.label}]")
    print(f"  Phan bo: Clarify {s.clarify_min}p | Design {s.design_min}p | Code {s.code_min}p | Test {s.test_min}p (Tong {r['total_min']}p)")
    print(f"  Im lang max: {s.max_silence_min:.1f}p | Goi y: {s.hints_used} | Tu bat loi: {s.bugs_self_caught} | Sot loi: {s.bugs_missed}")
    print(f"  Diem tu cham: {r['score']:.2f}/4.00 -&gt; {r['band']} | Ma uu tien so loi: {r['primary_error']}")
    if r["flags"]:
        for fl in r["flags"]:
            print(f"    ! {fl}")
    else:
        print("    + Khong co co canh bao nhip gio/giao tiep.")

assert results[0]["primary_error"] == "E1"
assert results[0]["score"] &lt; 2.7
assert results[1]["primary_error"] == "E3"
assert results[2]["primary_error"] == "NONE"
assert results[2]["score"] &gt;= 3.4
print("&#92;nOK 5/5 (Mock session timer - bo luat kiem nhip 45p hoat dong dung)")</code></pre>
<div class="out">=== KIEM NHIP 3 PHIEN MOCK CAP 45 PHUT ===

[Tuan 1 - Phien 1 (Lao vao code, bo test)]
  Phan bo: Clarify 1p | Design 5p | Code 34p | Test 2p (Tong 42p)
  Im lang max: 4.5p | Goi y: 2 | Tu bat loi: 0 | Sot loi: 2
  Diem tu cham: 1.95/4.00 -&gt; CHUA DAT (No-Hire - can va loi goc) | Ma uu tien so loi: E1
    ! E1: Bo qua hoi lam ro rang buoc (&lt;2p)
    ! E5: Sa lay thiet ke hoac code qua dai
    ! E3: Thieu gio test (2p) hoac sot 2 loi bien
    ! E6: Im lang qua lau (4.5p lien tuc)

[Tuan 3 - Phien 3 (Chia gio tot, con sot 1 ca bien)]
  Phan bo: Clarify 4p | Design 9p | Code 21p | Test 6p (Tong 40p)
  Im lang max: 1.8p | Goi y: 1 | Tu bat loi: 1 | Sot loi: 1
  Diem tu cham: 3.55/4.00 -&gt; CAN GIA CO (Borderline - Lean) | Ma uu tien so loi: E3
    ! E3: Thieu gio test (6p) hoac sot 1 loi bien

[Tuan 5 - Phien 5 (Giu nhip 4 chang, tu bat 1 loi nho)]
  Phan bo: Clarify 4p | Design 8p | Code 20p | Test 9p (Tong 41p)
  Im lang max: 1.2p | Goi y: 0 | Tu bat loi: 1 | Sot loi: 0
  Diem tu cham: 4.00/4.00 -&gt; SAN SANG (Ready - muc Hire) | Ma uu tien so loi: NONE
    + Khong co co canh bao nhip gio/giao tiep.

OK 5/5 (Mock session timer - bo luat kiem nhip 45p hoat dong dung)</div>

<h3>5. "What if…?" edge scenarios, honest AI usage, and real-world lessons</h3>
<p>Plans look neat on Sunday night and break on Wednesday afternoon when real life hits. Pre-decide your fallback rules right now:</p>
<ul>
<li><strong>What if this week collides with university practical exams (PE/FE) or a LabFlow milestone?</strong> Switch deliberately to the <strong>Maintenance Week (2.5–3 hours)</strong> in the table above: keep two short error-log replays and one 25-minute timed drill. Skipping one full month breaks the habit loop; dropping cleanly to maintenance gear preserves muscle memory without tanking your grades.</li>
<li><strong>What if three weeks pass and the exact same <code>E2</code> pattern mistake keeps appearing?</strong> Pause all new timed problems for one full week. Open your error log, find the single pattern generating the most failures (for example, Monotonic Deque or Binary Search on Answer), return to the corresponding lesson in <a href="/courses/dsa-interview">Coding Interview Prep</a>, and solve four untimed problems of that exact family until you can derive the invariant on a blank sheet before turning the timer back on.</li>
<li><strong>What if your pair-mock partner is too polite (gives "Hire" every week) or keeps canceling?</strong> Replace vague impressions with the timestamped rubric above — require two timestamped observations and one mandatory <code>E1–E6</code> code every round. Form a small rotation of 3–4 peers so if one person has a deadline, the other two still run Sunday's mock on schedule.</li>
</ul>

<div class="callout danger"><p><strong>Adversarial &amp; integrity angle — two traps that wreck candidates before interview day:</strong></p>
<ol>
<li><strong>Self-sabotage with AI during timed sessions:</strong> keeping an AI assistant open beside <code>/codelab</code> while the 25-minute clock runs creates an <em>illusion of competence</em> — you nod along to AI hints and log a "pass," then freeze in minute 4 of a real proctored OA or live round where AI is forbidden. <strong>Honest way to use AI when practicing:</strong> keep AI strictly OFF during the 25-minute timer. Only <em>after</em> the bell rings and your code is frozen, ask AI to act as a strict reviewer: <em>"Do not rewrite my code yet; give me two boundary test cases that break this function and critique my Big-O explanation."</em></li>
<li><strong>Scam "leaked big-tech question banks" and stealth interview-cheating tools:</strong> groups selling "100% guaranteed leaked questions" or hidden overlay tools violate interview integrity rules and NDAs (risking rescinded offers or long re-application bans — exact policies vary by company). Worse, installing unofficial desktop "helper" binaries from untrusted sites exposes your personal machine, tokens, and accounts to credential-stealing malware.</li>
</ol></div>

<p><strong>Real-world incident lesson — why writing root causes and guardrails beats "I will be more careful next time":</strong> look at two sample incidents from <code>notes.example</code>'s operations log. On <strong>11–12/03/2026</strong>, multiple sessions triggered the desktop app release workflow simultaneously, causing 11 version bumps in 4.5 hours and overlapping builds for the same release because GitHub Actions <code>concurrency:</code> queues runs rather than rejecting duplicates. On <strong>15/04/2026</strong>, the deploy script pushed whatever <code>HEAD</code> was at push time rather than pinning the deployed commit SHA, leaking 19 undeployed commits onto GitHub. Neither issue would have vanished if the response had been "remember to be careful." Both stopped forever only after recording the root cause and adding mechanical guardrails (one release script verifying no active build + pinning the exact SHA from the start). This mirrors the <strong>blameless postmortem culture</strong> documented in <a href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">Google's SRE Book</a>: logging an error in your coding notebook is never about blaming yourself — it is about fixing the faulty step in your problem-solving process.</p>

<h3>How companies do it in practice</h3>
<p>Big-tech engineering organizations rely on structured feedback loops on <em>their</em> side of the table too. New interviewers typically shadow experienced interviewers, then run reverse-shadow sessions where a senior calibrator audits their questions, hint timing, and written evidence packet before they interview candidates solo. Official guidance on <a href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">Google's How we hire</a>, <a href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">Amazon's SDE II Interview Prep</a>, and <a href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">Meta's SWE Onsite Prep</a> consistently stresses structured evaluation of problem solving, code quality, communication, and verification.</p>
<p>From the interviewer's seat, it takes less than five minutes to spot a candidate who practiced with a weekly timed loop and pair mocks versus someone who only passively read solutions. The trained candidate stays calm when the first idea hits a wall, checks boundary inputs by reflex, writes idiomatic code without fighting basic syntax, and narrates trade-offs concisely. Next, you will put this entire Chapter 2 toolkit to the test in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-6-lab">Lesson 2.6 — Chapter 2 Lab &amp; Project Milestone 2</a>, then expand into advanced hard-round algorithms in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-3-1-neu-da-hoc-mau">Chapter 3 (Lesson 3.1)</a> and full scored simulations in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-1-mock-coding">Lesson 11.1</a>. For broader visual study paths, pair this schedule with <a href="/roadmap/dsa">/roadmap/dsa</a> and <a href="/roadmap/leetcode">/roadmap/leetcode</a>.</p>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>[Intern / OJT level] "How do you practice algorithms and technical problem solving while juggling university coursework and projects?"</strong>
  <ul>
  <li><em>Model short answer:</em> "I run a compact 5-hour weekly loop rather than cramming: one focused refresh on my weakest pattern, two 25-minute blind timed drills on <code>/codelab</code>, one replay session driven by a categorized error log, and a weekend pair mock. During exam weeks I switch to a 2.5-hour maintenance gear so the habit never breaks."</li>
  <li><em>Follow-up "why?" probe:</em> "How do you know you genuinely understand a pattern instead of memorizing the code?" (Answer: by solving an <em>isomorphic</em> problem with a different story and passing a blank-file timed replay twice in a row.)</li>
  <li><em>Common mistake:</em> bragging "I solved 300 problems" while failing to explain why a sliding window breaks on negative numbers.</li>
  </ul>
</li>
<li><strong>[New Grad / 1–2 years] "Tell me about a recurring coding or debugging mistake you used to make, and what you changed so it stopped happening."</strong>
  <ul>
  <li><em>Model short answer:</em> "I kept shipping subtle boundary bugs — like using <code>&gt;</code> instead of <code>&gt;=</code> on duplicates or forgetting JavaScript's lexical <code>.sort()</code> and <code>O(n)</code> <code>shift()</code>. Instead of just telling myself to be careful, I tagged every slip in an error log and adopted a mechanical rule: write 5 boundary tests (empty, 1 element, ties, negatives, extremes) and dry-run them before calling code done — the same guardrail mindset we used after sample deploy incidents on <code>notes.example</code>."</li>
  <li><em>Follow-up "why?" probe:</em> "What changed in your actual code reviews or timed drills after adding that rule?"</li>
  <li><em>Common mistake:</em> giving a generic answer like "I try to concentrate harder now" with no concrete process change.</li>
  </ul>
</li>
<li><strong>[1–2 years — Live coding follow-up on the LabFlow drill] "Your <code>longest_stable_window</code> function has a <code>while</code> loop nested inside a <code>for</code> loop. Prove to me why it is still <code>O(n)</code> time and not <code>O(n²)</code> — and what changes if <code>readings</code> arrives as an infinite stream?"</strong>
  <ul>
  <li><em>Model short answer:</em> "Amortized analysis: each index <code>right</code> is pushed onto <code>max_dq</code> and <code>min_dq</code> exactly once and popped from either end at most once across the entire run, and <code>left</code> only moves forward from <code>0</code> to <code>n - 1</code>. Total deque operations are at most <code>4n</code>, so time is strictly <code>O(n)</code>. On an infinite stream, we cannot keep unbounded past arrays in memory if the window grows forever — we store <code>(index, value)</code> pairs inside the deques and cap memory or switch to a fixed time horizon."</li>
  <li><em>Follow-up "why?" probe:</em> "In JavaScript, if you used <code>maxDq.shift()</code> instead of a <code>head</code> pointer, does that amortized proof still hold?" (Answer: No — <code>shift()</code> copies remaining elements in <code>O(k)</code>, breaking the <code>O(1)</code> pop assumption as we measured: <code>148.40 ms</code> vs <code>1.01 ms</code>.)</li>
  <li><em>Common mistake:</em> guessing "it looks like <code>O(n log n)</code> because of the inner loop" without counting total push/pop operations.</li>
  </ul>
</li>
<li><strong>[3+ years / Senior / Tech Lead] "If you were mentoring a cohort of junior engineers preparing for technical interviews or building an internal mock-interview rubric, how would you measure whether the practice program actually works?"</strong>
  <ul>
  <li><em>Model short answer:</em> "I would never track raw problem count. I would track four measurable signals over 4–6 weeks: blind-solve rate within 25 minutes without hints, repeat rate of each root-cause category (<code>E1–E6</code>), percentage of sessions where candidates catch their own edge bugs during dry-run, and inter-rater alignment across mock reviewers using timestamped evidence."</li>
  <li><em>Follow-up "why?" probe:</em> "What do you do if a mentee's coding speed improves but their Communication score stays low?" (Answer: shift them temporarily from solo drills to recorded 25-minute narrations and stricter pair-mock silence checks.)</li>
  <li><em>Common mistake:</em> proposing a giant static list of 200 problems with no feedback loop, no error taxonomy, and no calibration.</li>
  </ul>
</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run the math ROI simulation and verify the Pareto output on your machine: <code>.venv/bin/python chay/pvbt-2-5-ke-hoach-luyen/01-error-log-roi.py</code> and <code>node chay/pvbt-2-5-ke-hoach-luyen/02-error-log-tracker.mjs</code>.</li>
<li>Run both versions of the timed LabFlow drill: <code>.venv/bin/python chay/pvbt-2-5-ke-hoach-luyen/03-labflow-stable-window.py</code> and <code>node chay/pvbt-2-5-ke-hoach-luyen/04-labflow-stable-window.mjs</code>. Note the real difference on your own CPU between <code>Array.shift()</code> and the <code>head</code> pointer.</li>
<li>Open <code>/codelab</code>, hide topic tags (or pick a medium problem you have not seen this month), set a strict <strong>25-minute timer</strong> with AI turned OFF, and narrate your four splits (Clarify / Design / Code / Test). Stop immediately at 25:00.</li>
<li>Add your real session result as a new entry inside <code>practiceLog</code> in a copy of <code>02-error-log-tracker.mjs</code> (setting <code>originalErrorType</code> to <code>E1–E6</code> with <code>cleanStreak: 0</code> if you hit a mistake, or <code>NONE</code> with <code>cleanStreak: 2</code> if clean — the 6 self-checks run on <code>sampleLog</code> so adding your row keeps <code>OK 6/6</code> green), append your four split minutes to <code>sessions</code> in <code>05-mock-session-timer.py</code>, and schedule one 90-minute Sunday pair mock (or 35-minute solo recorded mock) on your calendar.</li>
</ol>
<p><strong>Done when:</strong> <code>02-error-log-tracker.mjs</code> prints <code>OK 6/6</code>, both LabFlow scripts print <code>OK 10/10</code> and pass their random oracle suites, <code>05-mock-session-timer.py</code> prints <code>OK 5/5</code>, and you have at least 1 real timed <code>/codelab</code> session logged with an <code>E1–E6</code> code plus your next mock booked on your calendar.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Blind pattern recognition</span><span class="v">Identifying the right algorithm from problem constraints alone, with topic tags and chapter titles hidden.</span></div>
<div class="kv"><span class="k">Error taxonomy (E1–E6)</span><span class="v">Six root-cause mistake codes (Misread, Pattern MisID, Edge Bug, Impl Friction, Time Sink, Communication Gap) that turn "failed" into an actionable fix.</span></div>
<div class="kv"><span class="k">Isomorphic problem</span><span class="v">A different problem statement that shares the same underlying algorithmic invariant, used to verify genuine understanding after an <code>E2</code> mistake.</span></div>
<div class="kv"><span class="k">Graduation rule</span><span class="v">Removing an item from the error-replay queue only after solving it cleanly from a blank file within ≤15 minutes twice in a row on separate days.</span></div>
<div class="kv"><span class="k">25-minute hard cutoff</span><span class="v">Stopping a solo timed drill when the clock expires to protect weekly pacing and trigger immediate root-cause logging instead of 2-hour burnout.</span></div>
<div class="kv"><span class="k">Maintenance gear</span><span class="v">A reduced 2.5–3 hour/week schedule used during exams or project deadlines to preserve momentum without breaking the practice loop.</span></div>
<div class="kv"><span class="k">Pair mock interview</span><span class="v">A weekly 90-minute reciprocal mock where two peers swap interviewer and candidate roles and grade each other with timestamped rubric evidence.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Randomly grinding new problems keeps your pass rate flat; a closed weekly loop (<strong>Pattern Refresh → Blind Timed Session → Targeted Error Replay → Pair Mock</strong>) compounds progress within 4.5–5 hours/week.</li>
<li>Always practice Phase 2 on <code>/codelab</code> <strong>blind</strong> (topic tags hidden, AI off, strict 25-minute timer) so you train pattern recognition under real pressure.</li>
<li>Tag every mistake with a concrete root-cause code (<code>E1–E6</code>) instead of writing "failed," and spend Monday fixing only your top-2 Pareto leaks.</li>
<li>Enforce the <strong>Graduation Rule</strong> (<code>cleanStreak &gt;= 2</code> blank-file solves in ≤15 min) and use isomorphic problems whenever the root cause was <code>E2</code> (Pattern MisID).</li>
<li>In JavaScript/Node.js, watch for hidden <code>E4</code> friction like <code>Array.prototype.shift()</code> (<code>O(n)</code>) inside queues — a simple <code>head</code> pointer preserves true <code>O(n)</code> speed.</li>
<li>Run a weekly pair mock (or solo recorded mock with next-day audit) scored on timestamped evidence, and use Maintenance Gear during exam weeks so the loop never dies.</li>
</ul>

<a class="link-card" href="https://www.techinterviewhandbook.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tech Interview Handbook — Structured Coding Practice Guide</span><span class="lc-sub">Practical study plans, pattern checklists, and coding interview preparation frameworks to pair with your weekly /codelab schedule.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How we hire</span><span class="lc-sub">Official overview of structured interviews and consistent rubrics — why weekly mock feedback should be evidence-based.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — SDE II Interview Prep</span><span class="lc-sub">Official preparation guide covering problem solving, clean coding, complexity analysis, and testing expectations.</span></span>
</a>
<a class="link-card" href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">Meta Careers — Software Engineering Onsite Prep</span><span class="lc-sub">Meta's page about its software engineer onsite, with a link to the full interview guide.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture: Learning from Failure</span><span class="lc-sub">Read this to apply blameless root-cause analysis and concrete guardrails directly to your personal coding error log.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.5 · Hệ thống luyện hằng tuần</span>
<h2>Một chu kỳ luyện theo tuần trên Code Lab có bấm giờ, sổ lỗi theo loại và mock cặp thắng xa việc "cày bài ngẫu nhiên"</h2>
<p class="lead">Hiểu vòng coding ở big tech đổi gì (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-1-neu-da-hoc-dsa">Bài 2.1</a>), máy chấm OA kiểm test ẩn ra sao (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-2-oa">Bài 2.2</a>), phiếu chấm 4 trục tín hiệu vận hành thế nào (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-3-cham-big-tech">Bài 2.3</a>), và các dạng vòng gỡ lỗi/review/đồng thời (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-4-dang-khac">Bài 2.4</a>) chỉ biến thành kết quả thật khi bạn đóng gói chúng thành một <strong>nhịp luyện hằng tuần chạy đều</strong>. Trong bài này, bạn sẽ dựng <strong>chu kỳ tuần 4 pha</strong> trên <code>/codelab</code>, nâng cấp lên <strong>sổ lỗi theo loại (E1–E6)</strong> có mô hình toán + công cụ Node.js/Python chạy thật, đi trọn một phiên bấm giờ 25 phút với đề LabFlow, và thiết kế buổi <strong>mock cặp hằng tuần</strong> sát phòng thi thật.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<h3>1. Từ "học mẫu thuật toán" sang "hệ thống luyện giữ phong độ Big Tech" trên Code Lab</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-11-1-lo-trinh">Coding Interview Prep 11.1 — Lộ trình 6 tuần từng ngày</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-7-5-lab-mock-coding">IT Interview Prep 7.5 — Lab vòng coding thử</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-9-1-phong-van-thu">9.1 — Phỏng vấn thử</a>: đường cong quên Ebbinghaus, ôn cách quãng cơ bản (<code>+1/+3/+7/+14</code> ngày), đề neo (anchor problem), bảng sổ lỗi 5 cột khởi đầu và các buổi phỏng vấn thử đầu tiên cho kỳ OJT. Ở đây ta không giảng lại lộ trình nhập môn đó; bài này tập trung vào hệ thống luyện dành riêng cho giai đoạn bạn đã biết các mẫu nền và cần giải đều tay trong 35–45 phút theo chuẩn big tech.</p></div>

<p><strong>Liên tưởng đời thường:</strong> luyện thi vòng coding big tech giống <strong>tập chạy bán marathon theo giáo án</strong>. Không vận động viên nào tiến bộ bằng cách ngày nào cũng cắm đầu chạy hết sức trên những con đường ngẫu nhiên — làm vậy chỉ dẫn tới chấn thương và bỏ cuộc sau hai tuần. Giáo án thật luôn chia tuần thành bốn loại buổi khác nhau: buổi tập kỹ thuật sửa đúng dáng chạy bị lỗi, buổi chạy bấm giờ theo đúng tốc độ thi đấu, buổi hồi phục soi lại thông số từng chặng để vá chỗ hụt hơi, và một buổi chạy thử cuối tuần cùng nhóm dẫn tốc (pacing group). Mở <code>/codelab</code> rồi bấm đại bài mới mà không bấm giờ, không phân loại lỗi chính là kiểu "chạy bừa cho có cảm giác chăm chỉ" nhưng vào vòng thật vẫn trượt.</p>

<p>Lúc mới học <a href="/courses/dsa-interview">Coding Interview Prep</a>, bạn mở chương Cửa sổ trượt (Sliding Window) rồi làm các bài Cửa sổ trượt. Cách đó rất tốt để hiểu mẫu lần đầu, nhưng nó che mất phần khó nhất của phỏng vấn big tech: <strong>nhận dạng mù (blind pattern recognition — tự nhận ra mẫu từ đề bài không có gợi ý chủ đề)</strong> dưới đồng hồ đang chạy. Vào phòng thi thật, không ai dán nhãn "Bài này dùng Tìm kiếm nhị phân trên không gian đáp án" lên đầu đề. Vì vậy chu kỳ tuần của bạn phải chuyển thành một vòng phản hồi khép kín:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Pha 1 · Thứ 2</span><span class="lz-t">Vá mẫu có mục tiêu (45 phút)</span><span class="lz-d">Không học lan man 5 chủ đề. Mở sổ lỗi tuần trước, nhặt đúng 1–2 nhóm lỗi rò điểm nhiều nhất, xem lại bất biến cốt lõi ở <a href="/courses/dsa-interview">DSA Interview</a>, rồi tự gõ lại khuôn chuẩn từ tệp trống trong 15 phút.</span></div>
<div class="lz-step"><span class="lz-k">Pha 2 · Thứ 3 &amp; 5</span><span class="lz-t">Phiên bấm giờ mù trên /codelab (2 × 45 phút)</span><span class="lz-d">Che nhãn chủ đề. Bấm đồng hồ cứng 25 phút cho 1 bài medium (hoặc 40 phút cho cặp 2 bài). Tắt AI và gợi ý, nói thành tiếng, tự viết test biên, và DỪNG NGAY khi hết giờ. Dành 15 phút sau đó ghi đúng nguyên nhân gốc vào sổ lỗi.</span></div>
<div class="lz-step"><span class="lz-k">Pha 3 · Thứ 6</span><span class="lz-t">Ôn lại bài sai theo ưu tiên (60 phút)</span><span class="lz-d">Lấy top bài quá hạn nặng điểm nhất từ sổ lỗi. Lỗi biên/code thì giải lại từ tệp trống trong ≤15 phút; lỗi nhận nhầm mẫu thì giải một bài <em>cùng mẫu khác vỏ (isomorphic problem)</em> để kiểm chứng hiểu thật.</span></div>
<div class="lz-step"><span class="lz-k">Pha 4 · Chủ nhật</span><span class="lz-t">Mock cặp hằng tuần (90 phút, hoặc 45 phút solo)</span><span class="lz-d">Đổi vai người hỏi / ứng viên với một bạn cặp trên đề mù, chấm đủ 4 trục tín hiệu của <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-3-cham-big-tech">Bài 2.3</a> kèm mốc phút, rồi đưa đúng lỗ hổng số 1 quay về Pha 1 sáng Thứ 2.</span></div>
</div>

<p>Ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-9-bat-dau-khi-khong-co">Bài 0.9</a>, ta đã phân bổ ngân sách tổng thể khoảng 8 giờ/tuần cho cả 4 trụ cột phỏng vấn (coding, system design, behavioral, tiếng Anh) để một sinh viên vừa học, vừa làm đồ án có thể theo bền nhiều tháng. Trong Chương 2, phần coding chiếm khoảng <strong>4,5–5 giờ/tuần</strong> ở tuần bình thường, và tự động hạ xuống <strong>Tuần bảo trì (Maintenance Gear — 2,5–3 giờ/tuần)</strong> khi đụng tuần thi PE/FE hoặc hạn nộp đồ án — tuyệt đối không bỏ trắng cả tuần để tránh đứt mạch:</p>

<table>
<thead>
<tr><th>Ngày</th><th>Tuần bình thường (~5 giờ)</th><th>Tuần bảo trì (~2,5–3 giờ, mùa thi / hạn đồ án LabFlow)</th><th>Đầu ra cụ thể phải ghi lại</th></tr>
</thead>
<tbody>
<tr><td><strong>Thứ 2</strong></td><td>Pha 1: Vá đúng top-2 loại lỗi / mẫu yếu từ tuần trước (45 phút)</td><td>Lướt bảng Pareto sổ lỗi + gõ lại 1 khuôn chuẩn từ tệp trống (25 phút)</td><td>1 khuôn mẫu gõ sạch từ trí nhớ, không tra cú pháp</td></tr>
<tr><td><strong>Thứ 3</strong></td><td>Pha 2: 1 bài medium mù trên <code>/codelab</code> (25p bấm giờ + 20p soi lỗi)</td><td>1 bài medium mù trên <code>/codelab</code> (25p bấm giờ + 10p ghi sổ)</td><td>1 dòng có mốc giờ trong sổ lỗi (hoặc <code>NONE</code> nếu sạch)</td></tr>
<tr><td><strong>Thứ 5</strong></td><td>Pha 2: 1 phiên OA/2 bài có giờ hoặc gỡ lỗi/review (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-2-oa">2.2</a> / <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-4-dang-khac">2.4</a>) (45 phút)</td><td>Bỏ bài mới; thay bằng 1 lượt ôn bài sai nhanh 15 phút</td><td>Ghi lại 4 chặng thời gian (Làm rõ / Thiết kế / Code / Test)</td></tr>
<tr><td><strong>Thứ 6</strong></td><td>Pha 3: Ôn 2–3 dòng ưu tiên cao nhất trong sổ lỗi (60 phút)</td><td>Ôn 2 dòng ưu tiên cao nhất trong sổ lỗi (35 phút)</td><td>Cập nhật <code>cleanStreak</code>; chuyển bài đạt chuẩn sang mục Tốt nghiệp</td></tr>
<tr><td><strong>Chủ nhật</strong></td><td>Pha 4: Mock cặp 90 phút (45p mỗi chiều + chấm phiếu)</td><td>Mock solo có ghi âm 35 phút (25p bấm giờ + 10p tự chấm)</td><td>1 phiếu chấm 4 trục + 1 mục tiêu sửa duy nhất cho Thứ 2</td></tr>
</tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chỉ luyện khi nhìn thấy sẵn nhãn chủ đề ("Lộ đề từ nhãn").</strong> Nếu lúc nào bạn cũng mở danh sách có tiêu đề "Monotonic Stack" hay "Tìm kiếm nhị phân" để giải, não bạn bỏ qua luôn bước khó nhất của phỏng vấn thật: tự đoán xem đề bài lạ này thuộc mô hình nào. Ở nhà bạn thấy mình giải vèo vèo, nhưng vào vòng thật bị che nhãn là khựng ngay phút thứ 3. Cách tránh: mọi phiên Pha 2 trên <code>/codelab</code> đều phải chọn chế độ xáo trộn (che nhãn chủ đề) hoặc nhờ bạn mock gửi thẳng đề không kèm tên chương.</p></div>

<h3>2. Sổ lỗi theo loại (E1–E6) và toán học chứng minh vì sao "vá lỗ thủng" thắng "cày bài mới"</h3>
<p>Rất nhiều bạn sinh viên ghi sổ lỗi theo kiểu chung chung: <em>"Bài X — sai, cần xem lại lời giải."</em> Dòng ghi chú như vậy hầu như vô dụng, vì chữ <strong>"sai" chỉ là triệu chứng, không phải nguyên nhân gốc</strong>. Sai do quên hỏi khoảng nửa mở <code>[s, e)</code> cần cách sửa hoàn toàn khác với sai do dùng <code>Array.prototype.shift()</code> của JavaScript làm thuật toán tụt xuống <code>O(n²)</code>. Hãy nâng cấp bảng ghi cơ bản lên <strong>hệ phân loại 6 mã lỗi gốc (Error Taxonomy E1–E6)</strong> gắn thẳng vào 4 trục tín hiệu của <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-3-cham-big-tech">Bài 2.3</a>:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">E1 · Đọc sót ràng buộc</span><span class="lz-v">Quên mảng rỗng, số âm, giá trị trùng hoặc khoảng đóng/nửa mở. Kéo tụt <strong>Problem Solving &amp; Verification</strong>. Cách sửa: viết 4 câu hỏi biên ra giấy trước dòng code đầu tiên.</span></div>
<div class="lz-layer"><span class="lz-k">E2 · Nhận nhầm mẫu</span><span class="lz-v">Vớ sai mô hình (vd dùng cửa sổ trượt thường khi có số âm, hoặc dùng tham lam khi cần DP/deque). Kéo tụt <strong>Problem Solving</strong>. Cách sửa: giải 2 bài <em>cùng mẫu khác vỏ</em> và ghi rõ dấu hiệu nhận dạng.</span></div>
<div class="lz-layer"><span class="lz-k">E3 · Lỗi biên / lệch 1</span><span class="lz-v">Đúng ý tưởng nhưng sai biên (<code>&lt;</code> thay vì <code>&lt;=</code>, vòng lặp <code>mid</code> vô tận, thiếu tie-breaker khi sort). Kéo tụt <strong>Coding &amp; Verification</strong>. Cách sửa: viết 5 test biên bắt buộc (rỗng, 1 phần tử, trùng, âm, cực trị) + chạy tay.</span></div>
<div class="lz-layer"><span class="lz-k">E4 · Khựng tay / API</span><span class="lz-v">Nghĩ thông nhưng vấp cú pháp/thư viện (<code>.sort()</code> chuỗi của JS, <code>shift()</code> tốn <code>O(n)</code>, lệch chỉ số heap). Kéo tụt <strong>Coding</strong>. Cách sửa: gõ lại khuôn chuẩn ngôn ngữ từ tệp trống trong 10 phút.</span></div>
<div class="lz-layer"><span class="lz-k">E5 · Sa lầy giờ</span><span class="lz-v">Mất 18 phút vá víu hướng sai hoặc tối ưu sớm khi chưa kiểm ví dụ nhỏ. Kéo tụt <strong>Problem Solving &amp; Pacing</strong>. Cách sửa: đặt mốc cắt lỗ phút 12 và luôn nêu vét cạn trước.</span></div>
<div class="lz-layer"><span class="lz-k">E6 · Im lặng / rối lời</span><span class="lz-v">Im lặng quá 3 phút lúc gõ, bỏ lỡ gợi ý của người hỏi, hoặc không diễn đạt được bất biến vòng lặp. Kéo tụt <strong>Communication</strong>. Cách sửa: luyện ghi âm nói to 25 phút + mock cặp cuối tuần.</span></div>
</div>

<h4>Vì sao vá đúng lỗ thủng thắng cày bài mới (trực giác → tính tay → chứng minh bằng numpy)</h4>
<p>Ta đi từ trực giác đời thường trước, rồi mới tới ký hiệu và phép tính kiểm chứng:</p>
<ul>
<li><strong>Trực giác đời thường:</strong> một buổi phỏng vấn coding giống <strong>dây chuyền sản xuất 6 khâu liên tiếp</strong> (từ <code>E1</code> tới <code>E6</code>). Nếu 5 khâu chạy mượt 95% nhưng có 1 khâu hay kẹt máy 40% số lần, cả mẻ hàng vẫn hỏng gần một nửa. Đánh bóng thêm một khâu đã 95% lên 98% hầu như chẳng giúp dây chuyền khá lên; nhưng sửa đúng khâu đang kẹt sẽ nhân đôi sản lượng ngay lập tức.</li>
<li><strong>Ký hiệu chuẩn:</strong> gọi <code>p<sub>k</sub> ∈ [0, 1]</code> là xác suất bạn KHÔNG mắc lỗi chí mạng ở nhóm <code>E<sub>k</sub></code> trong một vòng bấm giờ (với <code>k = 1..6</code>). Trong một mô hình giảng dạy đơn giản xem 6 cửa ải là độc lập, xác suất vượt qua buổi phỏng vấn sạch lỗi là tích của 6 mắt xích: <code>P<sub>pass</sub> = p<sub>1</sub> · p<sub>2</sub> · p<sub>3</sub> · p<sub>4</sub> · p<sub>5</sub> · p<sub>6</sub></code>.</li>
<li><strong>Ví dụ số nhỏ tính tay:</strong> giả sử bạn đã vững 4 trục ở mức <code>0,95</code>, nhưng hay vấp 2 trục yếu là <code>E2</code> (nhận nhầm mẫu) và <code>E3</code> (lỗi biên) ở mức <code>0,60</code>:
  <ul>
  <li><em>Ban đầu:</em> <code>0,95<sup>4</sup> × 0,60<sup>2</sup> = 0,8145 × 0,3600 = 0,2932</code> (<strong>29,3%</strong>).</li>
  <li><em>Cày bài lan man (đẩy 2 trục vốn mạnh từ 0,95 → 0,98, bỏ mặc 2 trục yếu):</em> <code>0,98<sup>2</sup> × 0,95<sup>2</sup> × 0,60<sup>2</sup> = 0,9604 × 0,9025 × 0,3600 = 0,3120</code> (<strong>31,2%</strong> — chỉ nhích thêm 1,9 điểm phần trăm!).</li>
  <li><em>Dùng sổ lỗi vá đúng 2 trục yếu (0,60 → 0,85):</em> <code>0,95<sup>4</sup> × 0,85<sup>2</sup> = 0,8145 × 0,7225 = 0,5885</code> (<strong>58,8%</strong> — gần <strong>gấp đôi</strong> tỷ lệ qua vòng với cùng quỹ giờ bỏ ra!).</li>
  </ul>
</li>
<li><strong>Kiểm chứng bằng <code>numpy</code> trên 1.000 người học tổng hợp qua 8 tuần (40 giờ, <code>seed=42</code>):</strong> chạy <code>.venv/bin/python chay/pvbt-2-5-ke-hoach-luyen/01-error-log-roi.py</code> (lưu ý: đây là mô hình giả định phục vụ giảng dạy, không phải dữ liệu thống kê của công ty nào):</li>
</ul>

<pre><code class="language-python"><span class="tok-comment"># 01-error-log-roi.py</span>
<span class="tok-comment"># Mo hinh giang day gia dinh (seed=42) - KHONG phai so lieu thong ke cua cong ty nao.</span>
<span class="tok-comment"># So sanh "Cay bai moi ngau nhien" vs "On lich cung" vs "Chu ky 4 pha + So loi E1-E6"</span>
<span class="tok-comment"># trong cung 8 tuan (40 gio luyen coding = 5 gio/tuan).</span>

import numpy as np

np.set_printoptions(precision=4, suppress=True)

<span class="tok-comment"># --- Phan A: Tinh tay nho tren mo hinh chuoi 6 mat xich (E1..E6) ---</span>
base_p = np.array([0.95, 0.60, 0.60, 0.95, 0.95, 0.95])
scatter_p = np.array([0.98, 0.60, 0.60, 0.98, 0.95, 0.95])
targeted_p = np.array([0.95, 0.85, 0.85, 0.95, 0.95, 0.95])

p_base = float(np.prod(base_p))
p_scatter = float(np.prod(scatter_p))
p_targeted = float(np.prod(targeted_p))

print("=== PHAN A: TINH TAY MO HINH 6 MAT XICH E1..E6 ===")
print(f"  Ban dau [0.95, 0.60, 0.60, 0.95, 0.95, 0.95] -&gt; P_pass = {p_base:.4f} ({p_base*100:.1f}%)")
print(f"  Luyen lan man (tang 2 truc manh len 0.98)    -&gt; P_pass = {p_scatter:.4f} ({p_scatter*100:.1f}%, +{(p_scatter-p_base)*100:.1f} diem %)")
print(f"  Va dung 2 truc yeu (0.60 -&gt; 0.85)            -&gt; P_pass = {p_targeted:.4f} ({p_targeted*100:.1f}%, +{(p_targeted-p_base)*100:.1f} diem %)")
print()

<span class="tok-comment"># --- Phan B: Mo phong numpy 1.000 nguoi hoc tong hop qua 8 tuan (40 gio) ---</span>
rng = np.random.default_rng(42)
N_LEARNERS = 1000
WEEKS = 8
PASS_GOAL = 0.60

init_skills = np.zeros((N_LEARNERS, 6))
for i in range(N_LEARNERS):
    skills = rng.uniform(0.82, 0.93, size=6)
    weak_idx = rng.choice(6, size=2, replace=False)
    skills[weak_idx] = rng.uniform(0.55, 0.68, size=2)
    init_skills[i] = skills

def simulate(mode: str) -&gt; np.ndarray:
    skills = init_skills.copy()
    for _ in range(WEEKS):
        if mode == "random":
            skills = np.clip(skills - 0.008, 0.40, 0.98)
            for i in range(N_LEARNERS):
                picked = rng.choice(6, size=2, replace=False)
                gains = rng.uniform(0.015, 0.035, size=2)
                skills[i, picked] = np.clip(skills[i, picked] + gains, 0.40, 0.98)
        elif mode == "fixed_review":
            skills = np.clip(skills - 0.004, 0.40, 0.98)
            for i in range(N_LEARNERS):
                picked = rng.choice(6, size=2, replace=False)
                gains = rng.uniform(0.020, 0.040, size=2)
                skills[i, picked] = np.clip(skills[i, picked] + gains, 0.40, 0.98)
        elif mode == "targeted_log":
            skills = np.clip(skills - 0.003, 0.40, 0.98)
            for i in range(N_LEARNERS):
                weakest2 = np.argsort(skills[i])[:2]
                gains = rng.uniform(0.045, 0.075, size=2)
                skills[i, weakest2] = np.clip(skills[i, weakest2] + gains, 0.40, 0.98)
    return np.prod(skills, axis=1)

p_init = np.prod(init_skills, axis=1)
p_rand = simulate("random")
p_fixed = simulate("fixed_review")
p_targ = simulate("targeted_log")

print("=== PHAN B: MO PHONG 1.000 NGUOI HOC TONG HOP SAU 8 TUAN (40 GIO, SEED=42) ===")
print("(Luu y: day la mo hinh gia dinh de minh hoa truc giac, KHONG phai du lieu thuc te cua hang nao)")
print(f"{'Chien luoc':&lt;42} | {'TB P_pass':&gt;9} | {'Trung vi':&gt;8} | {'Dat &gt;=60%':&gt;9}")
print("-" * 78)
rows = [
    ("0. Truoc khi luyen (Tuan 0)", p_init),
    ("A. Cay bai moi ngau nhien (khong so loi)", p_rand),
    ("B. On cach quang lich cung (khong ma loi)", p_fixed),
    ("C. Chu ky 4 pha + So loi E1-E6 (top-2)", p_targ),
]
for label, arr in rows:
    mean_v = float(np.mean(arr)) * 100
    med_v = float(np.median(arr)) * 100
    reach = float(np.mean(arr &gt;= PASS_GOAL)) * 100
    print(f"{label:&lt;42} | {mean_v:&gt;8.1f}% | {med_v:&gt;7.1f}% | {reach:&gt;8.1f}%")

print("&#92;n=== BIEU DO CHU: XAC SUAT TRUNG BINH QUA VONG (TB P_pass) SAU 8 TUAN ===")
for label, arr in rows:
    mean_v = float(np.mean(arr)) * 100
    bars = "#" * int(round(mean_v / 2.5))
    print(f"  {label:&lt;42} | {bars:&lt;32} {mean_v:5.1f}%")</code></pre>
<div class="out">=== PHAN A: TINH TAY MO HINH 6 MAT XICH E1..E6 ===
  Ban dau [0.95, 0.60, 0.60, 0.95, 0.95, 0.95] -&gt; P_pass = 0.2932 (29.3%)
  Luyen lan man (tang 2 truc manh len 0.98)    -&gt; P_pass = 0.3120 (31.2%, +1.9 diem %)
  Va dung 2 truc yeu (0.60 -&gt; 0.85)            -&gt; P_pass = 0.5885 (58.8%, +29.5 diem %)

=== PHAN B: MO PHONG 1.000 NGUOI HOC TONG HOP SAU 8 TUAN (40 GIO, SEED=42) ===
(Luu y: day la mo hinh gia dinh de minh hoa truc giac, KHONG phai du lieu thuc te cua hang nao)
Chien luoc                                 | TB P_pass | Trung vi | Dat &gt;=60%
------------------------------------------------------------------------------
0. Truoc khi luyen (Tuan 0)                |     22.1% |    22.0% |      0.0%
A. Cay bai moi ngau nhien (khong so loi)   |     22.4% |    22.3% |      0.0%
B. On cach quang lich cung (khong ma loi)  |     31.0% |    30.9% |      0.0%
C. Chu ky 4 pha + So loi E1-E6 (top-2)     |     62.3% |    62.2% |     64.8%

=== BIEU DO CHU: XAC SUAT TRUNG BINH QUA VONG (TB P_pass) SAU 8 TUAN ===
  0. Truoc khi luyen (Tuan 0)                | #########                         22.1%
  A. Cay bai moi ngau nhien (khong so loi)   | #########                         22.4%
  B. On cach quang lich cung (khong ma loi)  | ############                      31.0%
  C. Chu ky 4 pha + So loi E1-E6 (top-2)     | #########################         62.3%</div>

<p>Nhìn biểu đồ chữ phía trên: cùng bỏ ra 40 giờ trong mô hình giảng dạy này, cày bài mới ngẫu nhiên gần như giậm chân tại chỗ (<code>22,1% → 22,4%</code>) vì tốc độ quên triệt tiêu phần học rời rạc, ôn theo lịch cứng không phân loại nhích lên <code>31,0%</code>, còn chu kỳ 4 pha vá đúng top-2 mã lỗi vọt lên <strong>trung bình 62,3%</strong> với <strong>64,8%</strong> vượt ngưỡng 60%. Thông điệp cốt lõi rất thực tế: <em>sổ lỗi không phải cuốn sổ tự dằn vặt — nó là bộ lập lịch Pareto chỉ ra chính xác 45 phút sáng Thứ 2 nên vá chỗ nào để sinh điểm nhiều nhất.</em></p>

<h4>Chạy thật: công cụ phân tích Sổ lỗi theo loại bằng Node.js kèm Luật Tốt nghiệp</h4>
<p>Thay vì ngồi lọc bảng bằng tay mỗi tối Chủ nhật, bạn chạy <code>node chay/pvbt-2-5-ke-hoach-luyen/02-error-log-tracker.mjs</code>. Chú ý hai điểm nâng cấp so với lịch ôn cơ bản <code>+1/+3/+7/+14</code>:</p>
<ol>
<li><strong>Điểm ưu tiên ôn lại có trọng số lỗi:</strong> <code>priority = weight(originalErrorType) × (1 + 0.15 × daysSinceLast) × streakFactor × overtimeFactor</code>. Lỗi nhận nhầm mẫu (<code>E2</code>) có trọng số cao nhất và buộc ôn bằng <em>bài cùng mẫu khác vỏ</em>, còn lỗi biên/code (<code>E3/E4</code>) kích hoạt lượt giải lại từ tệp trống trong ≤15 phút.</li>
<li><strong>Luật Tốt nghiệp (Graduation Rule — <code>cleanStreak &gt;= 2</code>) và cách dùng <code>originalErrorType</code>:</strong> một bài từng sai không bao giờ biến mất khỏi hàng đợi chỉ sau một lần ăn may. Khi mới mắc lỗi, bạn ghi mã lỗi gốc vào <code>originalErrorType</code> và đặt <code>cleanStreak: 0</code>. Mỗi lần tự giải sạch lại từ tệp trống trong ≤15 phút (qua hết ca biên và nói rõ Big-O) vào một ngày khác, bạn giữ nguyên <code>originalErrorType</code> để sổ nhớ loại lỗ hổng và tăng <code>cleanStreak</code> thêm <code>+1</code> (như <code>CL-106</code> và <code>CL-109</code> đang ở <code>cleanStreak: 1</code>); nếu ôn lại vẫn sai thì đặt <code>cleanStreak</code> về <code>0</code>. Khi <code>cleanStreak</code> chạm <code>2</code>, bài tự động tốt nghiệp khỏi <code>reviewQueue</code>.</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// 02-error-log-tracker.mjs</span>
<span class="tok-comment">// Cong cu So loi theo loai (E1-E6) chay that bang Node.js: Pareto tan suat loi,</span>
<span class="tok-comment">// hang doi on theo trong so, Luat Tot nghiep (cleanStreak &gt;= 2), va xuat ke hoach Pha 1 + Pha 3.</span>

import assert from 'node:assert/strict';

const ERROR_META = {
  E1: { name: 'Doc sot rang buoc (Misread / Constraint)', weight: 1.35, action: 'Viet 4 cau hoi bien ra giay truoc khi go dong 1' },
  E2: { name: 'Nhan nham mau (Pattern MisID)',            weight: 1.50, action: 'Lam 2 bai cung mau khac vo + ghi dau hieu nhan dang' },
  E3: { name: 'Loi bien / off-by-one (Boundary Bug)',     weight: 1.30, action: 'Tu viet 5 test bien (rong, 1 pt, trung, cuc tri) + dry-run' },
  E4: { name: 'Khung tay / API (Implementation)',         weight: 1.10, action: 'Code lai khuon chuan tu tep trong trong 10p' },
  E5: { name: 'Sa lay gio (Time Sink / Sunk-Cost)',       weight: 1.25, action: 'Dat moc 12p cat lo, viet brute force truoc khi toi uu' },
  E6: { name: 'Im lang / giai thich roi (Communication)', weight: 1.20, action: 'Ghi am 25p noi thanh tieng + mock cap cuoi tuan' },
};

<span class="tok-comment">// Du lieu tong hop 10 phien luyen tren /codelab trong 3 tuan (dung cho 6 assert tu kiem).</span>
<span class="tok-comment">// Quy tac cap nhat originalErrorType va cleanStreak:</span>
<span class="tok-comment">// - Phien moi mac loi (E1-E6)       -&gt; dat cleanStreak: 0.</span>
<span class="tok-comment">// - On lai sach tu tep trong &lt;= 15p -&gt; giu nguyen originalErrorType de nho loai loi, tang cleanStreak +1 (vd CL-106, CL-109).</span>
<span class="tok-comment">// - On lai nhung van sai            -&gt; reset cleanStreak ve 0.</span>
<span class="tok-comment">// - Dat cleanStreak &gt;= 2            -&gt; tu dong tot nghiep khoi reviewQueue.</span>
const sampleLog = [
  { id: 'CL-101', problem: 'LabFlow Stable Sensor Window',       pattern: 'Sliding Window + Deque', minutesSpent: 32, timeLimit: 25, originalErrorType: 'E2',   rootCause: 'Chi giu curMin/curMax, mat gia tri cu khi co left', daysSinceLast: 5,  cleanStreak: 0 },
  { id: 'CL-102', problem: 'LabFlow Stable Sensor Window (v2)',  pattern: 'Sliding Window + Deque', minutesSpent: 24, timeLimit: 25, originalErrorType: 'E3',   rootCause: 'Dung &gt; thay vi &gt;= trong deque, sai khi trung gia tri', daysSinceLast: 2,  cleanStreak: 0 },
  { id: 'CL-103', problem: 'TaskHub Task Dependency Order',      pattern: 'Topological Sort',       minutesSpent: 14, timeLimit: 25, originalErrorType: 'NONE', rootCause: 'Sach 2 lan lien tiep', daysSinceLast: 6,  cleanStreak: 2 },
  { id: 'CL-104', problem: 'API Gateway Rate Burst Window',      pattern: 'Binary Search Answer',   minutesSpent: 29, timeLimit: 25, originalErrorType: 'E3',   rootCause: 'Vong lap vo tan khi left = mid thay vi mid + 1', daysSinceLast: 7,  cleanStreak: 0 },
  { id: 'CL-105', problem: 'LLM Token Ledger Min Subarray',      pattern: 'Prefix Sum + Deque',     minutesSpent: 35, timeLimit: 25, originalErrorType: 'E2',   rootCause: 'Thu cua so truot thuong du mang co so am', daysSinceLast: 9,  cleanStreak: 0 },
  { id: 'CL-106', problem: 'LabFlow Kit Allocation Rooms',       pattern: 'Intervals / Sweep Line', minutesSpent: 19, timeLimit: 25, originalErrorType: 'E1',   rootCause: 'Quen hoi khoang dong [s,e] hay nua mo [s,e) (da on sach 1/2 lan)', daysSinceLast: 4,  cleanStreak: 1 },
  { id: 'CL-107', problem: 'Container Dependency Cycle Check',   pattern: 'Graph DFS 3-Color',      minutesSpent: 13, timeLimit: 25, originalErrorType: 'NONE', rootCause: 'Sach 2 lan lien tiep', daysSinceLast: 10, cleanStreak: 2 },
  { id: 'CL-108', problem: 'Sensor Calibration K-Way Merge',     pattern: 'Min-Heap',               minutesSpent: 31, timeLimit: 25, originalErrorType: 'E4',   rootCause: 'Tu viet BinaryHeap bi lech chi so con trong JS', daysSinceLast: 8,  cleanStreak: 0 },
  { id: 'CL-109', problem: 'LabFlow Minimum Shift Split',        pattern: 'Binary Search Answer',   minutesSpent: 27, timeLimit: 25, originalErrorType: 'E3',   rootCause: 'Dat hi = sum sai khi k = 1 va mang toan 0 (da on sach 1/2 lan)', daysSinceLast: 3,  cleanStreak: 1 },
  { id: 'CL-110', problem: 'Multi-Region Failover Path',         pattern: 'Dijkstra / Heap',        minutesSpent: 36, timeLimit: 25, originalErrorType: 'E5',   rootCause: 'Cang thang sua BFS 18 phut du canh co trong so', daysSinceLast: 6,  cleanStreak: 0 },
];

<span class="tok-comment">// So loi ca nhan cua ban: them phien /codelab that vao day (khong lam gay 6 assert tren sampleLog)</span>
const practiceLog = [
  ...sampleLog,
  <span class="tok-comment">// Vi du sau khi lam xong 1 phien 25p:</span>
  <span class="tok-comment">// { id: 'CL-111', problem: 'Ten bai ban vua lam', pattern: 'Sliding Window', minutesSpent: 25, timeLimit: 25, originalErrorType: 'E3', rootCause: 'Quen kiem mang rong', daysSinceLast: 0, cleanStreak: 0 },</span>
];

export function analyzeErrorLog(entries) {
  const counts = {};
  for (const code of Object.keys(ERROR_META)) counts[code] = 0;

  let totalErrors = 0;
  const reviewQueue = [];
  const graduated = [];

  for (const e of entries) {
    if (e.cleanStreak &gt;= 2) {
      graduated.push(e);
      continue;
    }
    if (e.originalErrorType !== 'NONE') {
      assert.ok(ERROR_META[e.originalErrorType], &#96;Ma loi khong hop le: &#36;{e.originalErrorType}&#96;);
      counts[e.originalErrorType] += 1;
      totalErrors += 1;

      const meta = ERROR_META[e.originalErrorType];
      const streakFactor = e.cleanStreak === 0 ? 1.5 : 1.0;
      const overtimeFactor = e.minutesSpent &gt; e.timeLimit ? 1.15 : 1.0;
      const priority = Number((meta.weight * (1 + 0.15 * e.daysSinceLast) * streakFactor * overtimeFactor).toFixed(2));
      reviewQueue.push({
        id: e.id,
        problem: e.problem,
        pattern: e.pattern,
        originalErrorType: e.originalErrorType,
        daysSinceLast: e.daysSinceLast,
        cleanStreak: e.cleanStreak,
        priority,
        mode: e.originalErrorType === 'E2' ? 'Giai bai CUNG MAU khac vo (25p)' : 'Giai lai tu tep trong (&lt;=15p)',
      });
    }
  }

  const pareto = Object.entries(counts)
    .filter(([, c]) =&gt; c &gt; 0)
    .sort((a, b) =&gt; b[1] - a[1] || ERROR_META[b[0]].weight - ERROR_META[a[0]].weight)
    .map(([code, count]) =&gt; ({
      code,
      name: ERROR_META[code].name,
      count,
      pct: totalErrors &gt; 0 ? Number(((count / totalErrors) * 100).toFixed(1)) : 0,
      action: ERROR_META[code].action,
    }));

  reviewQueue.sort((a, b) =&gt; b.priority - a.priority || b.daysSinceLast - a.daysSinceLast);
  return { totalErrors, pareto, reviewQueue, graduated };
}

<span class="tok-comment">// 6 assert tu kiem chay rieng tren sampleLog de them dong vao practiceLog van giu OK 6/6</span>
const sampleReport = analyzeErrorLog(sampleLog);
assert.equal(sampleReport.totalErrors, 8);
assert.equal(sampleReport.graduated.length, 2);
assert.equal(sampleReport.pareto[0].code, 'E3');
assert.equal(sampleReport.pareto[1].code, 'E2');
assert.equal(sampleReport.reviewQueue[0].id, 'CL-105');
assert.ok(sampleReport.reviewQueue.every((x) =&gt; x.cleanStreak &lt; 2));

<span class="tok-comment">// Phan tich practiceLog de in ke hoach tuan toi</span>
const report = analyzeErrorLog(practiceLog);

console.log(&#96;=== PHAN TICH PARETO SO LOI (&#36;{report.totalErrors} LOI / &#36;{practiceLog.length} PHIEN) ===&#96;);
for (const row of report.pareto) {
  const bar = '#'.repeat(Math.round(row.pct / 5));
  console.log(&#96;  &#36;{row.code} | &#36;{row.count} lan (&#36;{String(row.pct).padStart(5)}%) | &#36;{bar.padEnd(10)} | &#36;{row.name}&#96;);
}

console.log('&#92;n=== KE HOACH PHA 1 TUAN TOI (VA TOP-2 NHOM LOI) ===');
for (const top of report.pareto.slice(0, 2)) {
  console.log(&#96;  - Uu tien &#36;{top.code} (&#36;{top.pct}%): &#36;{top.action}&#96;);
}

console.log('&#92;n=== HANG DOI PHA 3: TOP 4 BAI CAN ON LAI TUAN NAY ===');
for (const item of report.reviewQueue.slice(0, 4)) {
  console.log(&#96;  [&#36;{item.priority.toFixed(2)}] &#36;{item.id} (&#36;{item.originalErrorType}, &#36;{item.daysSinceLast}d, streak=&#36;{item.cleanStreak}) | &#36;{item.problem} -&gt; &#36;{item.mode}&#96;);
}

console.log(&#96;&#92;n=== DA TOT NGHIEP (cleanStreak &gt;= 2): &#36;{report.graduated.length} bai ===&#96;);
for (const g of report.graduated) {
  console.log(&#96;  [PASS] &#36;{g.id} | &#36;{g.problem} (&#36;{g.pattern})&#96;);
}
console.log('&#92;nOK 6/6 (Error log tracker - kiem thu logic phan loai &amp; xep hang xanh)');</code></pre>
<div class="out">=== PHAN TICH PARETO SO LOI (8 LOI / 10 PHIEN) ===
  E3 | 3 lan ( 37.5%) | ########   | Loi bien / off-by-one (Boundary Bug)
  E2 | 2 lan (   25%) | #####      | Nhan nham mau (Pattern MisID)
  E1 | 1 lan ( 12.5%) | ###        | Doc sot rang buoc (Misread / Constraint)
  E5 | 1 lan ( 12.5%) | ###        | Sa lay gio (Time Sink / Sunk-Cost)
  E4 | 1 lan ( 12.5%) | ###        | Khung tay / API (Implementation)

=== KE HOACH PHA 1 TUAN TOI (VA TOP-2 NHOM LOI) ===
  - Uu tien E3 (37.5%): Tu viet 5 test bien (rong, 1 pt, trung, cuc tri) + dry-run
  - Uu tien E2 (25%): Lam 2 bai cung mau khac vo + ghi dau hieu nhan dang

=== HANG DOI PHA 3: TOP 4 BAI CAN ON LAI TUAN NAY ===
  [6.08] CL-105 (E2, 9d, streak=0) | LLM Token Ledger Min Subarray -&gt; Giai bai CUNG MAU khac vo (25p)
  [4.60] CL-104 (E3, 7d, streak=0) | API Gateway Rate Burst Window -&gt; Giai lai tu tep trong (&lt;=15p)
  [4.53] CL-101 (E2, 5d, streak=0) | LabFlow Stable Sensor Window -&gt; Giai bai CUNG MAU khac vo (25p)
  [4.17] CL-108 (E4, 8d, streak=0) | Sensor Calibration K-Way Merge -&gt; Giai lai tu tep trong (&lt;=15p)

=== DA TOT NGHIEP (cleanStreak &gt;= 2): 2 bai ===
  [PASS] CL-103 | TaskHub Task Dependency Order (Topological Sort)
  [PASS] CL-107 | Container Dependency Cycle Check (Graph DFS 3-Color)

OK 6/6 (Error log tracker - kiem thu logic phan loai &amp; xep hang xanh)</div>

<div class="note-ct"><strong>Đối chiếu mẫu từ vận hành notes.example:</strong> chính vòng lặp này đã giúp các sự cố production trên <code>notes.example</code> không tái diễn. Mỗi sự cố — từ hai lượt auto-deploy đua nhau trên <code>main</code> (23/01 &amp; 26/01/2026) tới nhầm Dockerfile khiến API chết 502 khoảng bảy phút (10/03/2026) — đều được ghi nguyên nhân gốc và gắn một chốt kiểm tự động (một script deploy duy nhất, chốt kiểm trước khi đẩy). Sổ lỗi coding là cách áp dụng đúng kỷ luật kỹ thuật đó cho bộ não giải thuật của bạn.</div>

<h3>3. Chạy thử một phiên luyện có giờ trọn vẹn: bài LabFlow cảm biến ổn định (Python &amp; Node.js)</h3>
<p>Bây giờ ta đi trọn một <strong>phiên bấm giờ 25 phút ở Pha 2</strong> để bạn thấy đồng hồ, mã nguồn, test biên và sổ lỗi khớp với nhau thế nào. Đặt đồng hồ điện thoại hoặc terminal đúng 25 phút với 4 chặng cố định:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Phút 0–4</span><span class="lz-t">Làm rõ &amp; ghi 4 ca biên</span><span class="lz-d">Hỏi thành tiếng: mảng có thể rỗng không? Nhiệt độ có âm không? Nếu <code>limit &lt; 0</code> hoặc <code>limit == 0</code> thì trả mấy? Giá trị có lặp lại liên tiếp không?</span></div>
<div class="lz-step"><span class="lz-k">Phút 4–9</span><span class="lz-t">Thiết kế &amp; chốt bất biến</span><span class="lz-d">Nêu vét cạn <code>O(n²)</code> trong 20 giây, chỉ ra vì sao giữ hai biến <code>cur_min/cur_max</code> gãy khi co đầu trái <code>left</code>, rồi đề xuất 2 hàng đợi hai đầu đơn điệu (monotonic deque) lưu chỉ số trong <code>O(n)</code>.</span></div>
<div class="lz-step"><span class="lz-k">Phút 9–21</span><span class="lz-t">Code sạch vừa gõ vừa nói</span><span class="lz-d">Chặn sớm mảng rỗng / <code>limit &lt; 0</code>, duy trì <code>max_dq</code> giảm dần và <code>min_dq</code> tăng dần, co <code>left</code> gọn gàng.</span></div>
<div class="lz-step"><span class="lz-k">Phút 21–25</span><span class="lz-t">Tự test &amp; DỪNG ở 25:00</span><span class="lz-d">Chạy tay ca trùng số và phản ví dụ, chạy bộ assert, rồi DỪNG HẲN khi chuông reo. Dành 10 phút sau đó ghi đúng 1 dòng vào sổ lỗi.</span></div>
</div>

<p><strong>Đề bấm giờ bối cảnh LabFlow:</strong> <em>"Một cảm biến nhiệt độ trong phòng thí nghiệm LabFlow ghi chỉ số nguyên mỗi phút vào mảng <code>readings[0..n-1]</code>. Cho ngưỡng ổn định <code>limit</code> không âm, hãy trả về độ dài <strong>đoạn con liên tiếp dài nhất</strong> sao cho <code>max(đoạn) - min(đoạn) &lt;= limit</code>."</em> (Bạn đã học gạch nền cửa sổ trượt và deque ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-2-cua-so">DSA 2.2</a> và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-2-queue">DSA 3.2</a>; ở đây ta ghép chúng dưới đồng hồ thật và bắt sống ba bẫy kinh điển E2/E3/E4.)</p>

<p>Chạy bản Python trước (<code>.venv/bin/python chay/pvbt-2-5-ke-hoach-luyen/03-labflow-stable-window.py</code>): một ứng viên vội vàng dễ dính lỗi <code>E2</code> khi chỉ giữ hai biến <code>cur_min</code>, <code>cur_max</code> rồi đặt lại <code>left = right</code> lúc vượt <code>limit</code> — cách đó bỏ sót luôn đoạn <code>[2, 4, 7, 2]</code> (độ dài <code>4</code>) trong <code>[10, 1, 2, 4, 7, 2]</code> với <code>limit = 5</code>! Bản chuẩn <code>O(n)</code> lưu <strong>chỉ số (index)</strong> vào <code>max_dq</code> (giá trị giảm dần) và <code>min_dq</code> (giá trị tăng dần), dùng dấu <code>&lt;=</code> và <code>&gt;=</code> lúc đẩy ra để khi có giá trị trùng nhau thì giữ chỉ số mới nhất, tránh luôn lỗi biên <code>E3</code>:</p>

<pre><code class="language-python"><span class="tok-comment"># 03-labflow-stable-window.py</span>
<span class="tok-comment"># Bai luyen co gio mau (LabFlow): Tim do dai doan lien tiep dai nhat cua cam bien nhiet do</span>
<span class="tok-comment"># sao cho (max(doan) - min(doan)) &lt;= limit.</span>
<span class="tok-comment"># Minh hoa truc tiep loi E2 (dung sai bien cur_min/cur_max) vs ban chuan O(n) 2 Monotonic Deques.</span>

from collections import deque
import random
import time


def buggy_single_minmax(readings: list[int], limit: int) -&gt; int:
    <span class="tok-comment"># Loi E2: chi giu cur_min, cur_max -&gt; khi co left khong cap nhat lai duoc min/max that!</span>
    if not readings or limit &lt; 0:
        return 0
    left = 0
    cur_min = readings[0]
    cur_max = readings[0]
    best = 1
    for right in range(len(readings)):
        val = readings[right]
        if val &lt; cur_min:
            cur_min = val
        if val &gt; cur_max:
            cur_max = val
        if cur_max - cur_min &gt; limit:
            left = right
            cur_min = val
            cur_max = val
        best = max(best, right - left + 1)
    return best


def longest_stable_window(readings: list[int], limit: int) -&gt; int:
    <span class="tok-comment"># Ban chuan O(n) thoi gian, O(n) bo nho: Sliding Window + 2 Monotonic Deques luu chi so.</span>
    if not readings or limit &lt; 0:
        return 0

    max_dq: deque[int] = deque()
    min_dq: deque[int] = deque()
    left = 0
    best = 0

    for right, val in enumerate(readings):
        <span class="tok-comment"># Dung &lt;= / &gt;= khi day phan tu cu ra de giu chi so moi nhat (tranh loi E3 khi trung gia tri)</span>
        while max_dq and readings[max_dq[-1]] &lt;= val:
            max_dq.pop()
        max_dq.append(right)

        while min_dq and readings[min_dq[-1]] &gt;= val:
            min_dq.pop()
        min_dq.append(right)

        while readings[max_dq[0]] - readings[min_dq[0]] &gt; limit:
            left += 1
            if max_dq[0] &lt; left:
                max_dq.popleft()
            if min_dq[0] &lt; left:
                min_dq.popleft()

        window_len = right - left + 1
        if window_len &gt; best:
            best = window_len

    return best


def oracle_bruteforce(readings: list[int], limit: int) -&gt; int:
    if not readings or limit &lt; 0:
        return 0
    n = len(readings)
    best = 0
    for i in range(n):
        lo = hi = readings[i]
        for j in range(i, n):
            if readings[j] &lt; lo:
                lo = readings[j]
            if readings[j] &gt; hi:
                hi = readings[j]
            if hi - lo &lt;= limit:
                if j - i + 1 &gt; best:
                    best = j - i + 1
            else:
                break
    return best


sample = [10, 1, 2, 4, 7, 2]
print(f"Phan vi du LabFlow: readings={sample}, limit=5")
print(f"  Ban dinh loi E2 (reset left=right): {buggy_single_minmax(sample, 5)} (SAI - bo sot doan [2, 4, 7, 2])")
print(f"  Ban chuan 2 Monotonic Deques O(n) : {longest_stable_window(sample, 5)} (DUNG - doan [2, 4, 7, 2], max=7, min=2)")

tests = [
    ([], 5, 0),
    ([20], 0, 1),
    ([20, 21], -1, 0),
    ([5, 5, 5, 5], 0, 4),
    ([8, 2, 4, 7], 4, 2),
    ([10, 1, 2, 4, 7, 2], 5, 4),
    ([4, 2, 2, 2, 4, 4, 2, 2], 0, 3),
    ([-10, -8, -9, -20, -19, -18, -19], 2, 4),
    ([1, 2, 3, 4, 5, 6], 2, 3),
    ([100, 90, 80, 70, 60], 5, 1),
]
for idx, (arr, lim, expected) in enumerate(tests, 1):
    got = longest_stable_window(arr, lim)
    assert got == expected, f"Test {idx} fail: got {got}, expected {expected}"
print(f"OK {len(tests)}/{len(tests)} (Python LabFlow stable window - du 10 test bien)")

rng = random.Random(42)
for _ in range(300):
    n = rng.randint(0, 40)
    arr = [rng.randint(-15, 15) for _ in range(n)]
    lim = rng.randint(-1, 20)
    assert longest_stable_window(arr, lim) == oracle_bruteforce(arr, lim)
print("Oracle 300/300 (khop 100% voi vet can O(n^2))")

big = [rng.randint(150, 350) for _ in range(100_000)]
t0 = time.perf_counter()
ans_big = longest_stable_window(big, 30)
elapsed_ms = (time.perf_counter() - t0) * 1000
print(f"Benchmark n=100000, limit=30 -&gt; do dai lon nhat={ans_big} trong {elapsed_ms:.2f} ms (1 lan chay)")</code></pre>
<div class="out">Phan vi du LabFlow: readings=[10, 1, 2, 4, 7, 2], limit=5
  Ban dinh loi E2 (reset left=right): 3 (SAI - bo sot doan [2, 4, 7, 2])
  Ban chuan 2 Monotonic Deques O(n) : 4 (DUNG - doan [2, 4, 7, 2], max=7, min=2)
OK 10/10 (Python LabFlow stable window - du 10 test bien)
Oracle 300/300 (khop 100% voi vet can O(n^2))
Benchmark n=100000, limit=30 -&gt; do dai lon nhat=8 trong 32.93 ms (1 lan chay)</div>

<p>Giờ chạy tiếp bản <strong>JavaScript / Node.js</strong> song song (<code>node chay/pvbt-2-5-ke-hoach-luyen/04-labflow-stable-window.mjs</code>) và nhìn tận mắt một cái bẫy <strong><code>E4</code> (khựng tay/API)</strong> cực hay gặp với người chuyên Node.js: JavaScript không có sẵn lớp <code>deque</code>, nên ứng viên hay gọi <code>Array.prototype.shift()</code>. Vì <code>shift()</code> phải dời lại toàn bộ phần tử phía sau (<code>O(n)</code> mỗi lần gọi), thuật toán tưởng <code>O(n)</code> lại âm thầm tụt về <code>O(n²)</code> trên mảng đơn điệu! Dùng thêm một biến chỉ số đầu <code>head</code> khôi phục ngay tốc độ <code>O(1)</code> khi bỏ phần tử đầu:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 04-labflow-stable-window.mjs</span>
<span class="tok-comment">// Ban Node.js song song cho bai LabFlow: Vung do on dinh dai nhat (max - min &lt;= limit).</span>
<span class="tok-comment">// Minh hoa them bay E4 rieng cua JavaScript: Array.shift() la O(n) vs con tro head la O(1).</span>

import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

function longestStableWindowJS(readings, limit) {
  if (!readings || readings.length === 0 || limit &lt; 0) return 0;

  const maxDq = [];
  let maxHead = 0;
  const minDq = [];
  let minHead = 0;

  let left = 0;
  let best = 0;

  for (let right = 0; right &lt; readings.length; right += 1) {
    const val = readings[right];

    while (maxDq.length &gt; maxHead &amp;&amp; readings[maxDq[maxDq.length - 1]] &lt;= val) {
      maxDq.pop();
    }
    maxDq.push(right);

    while (minDq.length &gt; minHead &amp;&amp; readings[minDq[minDq.length - 1]] &gt;= val) {
      minDq.pop();
    }
    minDq.push(right);

    while (readings[maxDq[maxHead]] - readings[minDq[minHead]] &gt; limit) {
      left += 1;
      if (maxDq[maxHead] &lt; left) maxHead += 1;
      if (minDq[minHead] &lt; left) minHead += 1;
    }

    const windowLen = right - left + 1;
    if (windowLen &gt; best) best = windowLen;
  }
  return best;
}

function longestStableWindowWithShift(readings, limit) {
  if (!readings || readings.length === 0 || limit &lt; 0) return 0;
  const maxDq = [];
  const minDq = [];
  let left = 0;
  let best = 0;
  for (let right = 0; right &lt; readings.length; right += 1) {
    const val = readings[right];
    while (maxDq.length &gt; 0 &amp;&amp; readings[maxDq[maxDq.length - 1]] &lt;= val) maxDq.pop();
    maxDq.push(right);
    while (minDq.length &gt; 0 &amp;&amp; readings[minDq[minDq.length - 1]] &gt;= val) minDq.pop();
    minDq.push(right);
    while (readings[maxDq[0]] - readings[minDq[0]] &gt; limit) {
      left += 1;
      if (maxDq[0] &lt; left) maxDq.shift();
      if (minDq[0] &lt; left) minDq.shift();
    }
    const windowLen = right - left + 1;
    if (windowLen &gt; best) best = windowLen;
  }
  return best;
}

function oracleBruteforceJS(readings, limit) {
  if (!readings || readings.length === 0 || limit &lt; 0) return 0;
  let best = 0;
  for (let i = 0; i &lt; readings.length; i += 1) {
    let lo = readings[i];
    let hi = readings[i];
    for (let j = i; j &lt; readings.length; j += 1) {
      if (readings[j] &lt; lo) lo = readings[j];
      if (readings[j] &gt; hi) hi = readings[j];
      if (hi - lo &lt;= limit) {
        if (j - i + 1 &gt; best) best = j - i + 1;
      } else {
        break;
      }
    }
  }
  return best;
}

const cases = [
  [[], 5, 0],
  [[20], 0, 1],
  [[20, 21], -1, 0],
  [[5, 5, 5, 5], 0, 4],
  [[8, 2, 4, 7], 4, 2],
  [[10, 1, 2, 4, 7, 2], 5, 4],
  [[4, 2, 2, 2, 4, 4, 2, 2], 0, 3],
  [[-10, -8, -9, -20, -19, -18, -19], 2, 4],
  [[1, 2, 3, 4, 5, 6], 2, 3],
  [[100, 90, 80, 70, 60], 5, 1],
];
for (const [arr, lim, exp] of cases) {
  assert.equal(longestStableWindowJS(arr, lim), exp);
  assert.equal(longestStableWindowWithShift(arr, lim), exp);
}
console.log(&#96;OK &#36;{cases.length}/&#36;{cases.length} (Node.js LabFlow stable window - du 10 test bien)&#96;);

let state = 42;
function nextInt(min, max) {
  state = (Math.imul(state, 1664525) + 1013904223) &gt;&gt;&gt; 0;
  return min + ((state &gt;&gt;&gt; 8) % (max - min + 1));
}
for (let t = 0; t &lt; 200; t += 1) {
  const n = nextInt(0, 35);
  const arr = [];
  for (let i = 0; i &lt; n; i += 1) arr.push(nextInt(-15, 15));
  const lim = nextInt(-1, 20);
  assert.equal(longestStableWindowJS(arr, lim), oracleBruteforceJS(arr, lim));
}
console.log('Oracle 200/200 (khop 100% voi vet can O(n^2))');

const stress = [];
for (let i = 0; i &lt; 60000; i += 1) stress.push(i);

const tShift0 = performance.now();
const ansShift = longestStableWindowWithShift(stress, 20000);
const shiftMs = performance.now() - tShift0;

const tHead0 = performance.now();
const ansHead = longestStableWindowJS(stress, 20000);
const headMs = performance.now() - tHead0;

assert.equal(ansShift, ansHead);
console.log(&#96;Bay E4 tren mang tang dan n=60000, limit=20000 -&gt; dap an=&#36;{ansHead}:&#96;);
console.log(&#96;  Dung Array.shift() : &#36;{shiftMs.toFixed(2)} ms (1 lan chay)&#96;);
console.log(&#96;  Dung con tro head  : &#36;{headMs.toFixed(2)} ms (1 lan chay)&#96;);

const big = [];
for (let i = 0; i &lt; 100000; i += 1) big.push(nextInt(150, 350));
const t0 = performance.now();
const ansBig = longestStableWindowJS(big, 30);
const elapsedMs = performance.now() - t0;
console.log(&#96;Benchmark n=100000, limit=30 -&gt; do dai lon nhat=&#36;{ansBig} trong &#36;{elapsedMs.toFixed(2)} ms (1 lan chay)&#96;);</code></pre>
<div class="out">OK 10/10 (Node.js LabFlow stable window - du 10 test bien)
Oracle 200/200 (khop 100% voi vet can O(n^2))
Bay E4 tren mang tang dan n=60000, limit=20000 -&gt; dap an=20001:
  Dung Array.shift() : 148.40 ms (1 lan chay)
  Dung con tro head  : 1.01 ms (1 lan chay)
Benchmark n=100000, limit=30 -&gt; do dai lon nhat=8 trong 2.42 ms (1 lan chay)</div>

<p><em>Ghi chú phép đo:</em> các mốc thời gian trên đo trên máy soạn (macOS arm64, Python 3.14.6 = <code>32,93 ms</code>, Node.js v26.8.1 = <code>2,42 ms</code> trên <code>n = 100.000</code>, và <code>148,40 ms</code> so với <code>1,01 ms</code> trên bài kiểm tra áp lực 60.000 phần tử tăng dần — mỗi con số là một lần chạy; máy bạn sẽ ra mili-giây khác nhưng khoảng cách độ phức tạp vẫn rõ rệt như vậy). Ngay khi vấp cú chậm do <code>shift()</code> trong phiên bấm giờ, bạn ghi luôn một dòng <code>E4</code> vào sổ lỗi: <em>"Nguyên nhân gốc: gọi Array.shift() trong hàng đợi đơn điệu; Quy tắc sửa: ở JS luôn dùng mảng + biến con trỏ head."</em></p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — mở lời giải ngay sau 5 phút HOẶC ngồi lì suốt 2 tiếng cho bằng ra.</strong> Xem đáp án sau 5 phút giết chết luyện gợi lại (retrieval practice) — não bạn chỉ nhận quen mặt lời giải và tự lừa mình là "hiểu rồi". Ngược lại, ngồi cố 2 tiếng cho một bài làm vỡ toàn bộ lịch tuần, gây nản và chẳng rèn được cảm giác tốc độ 25 phút. Hãy dùng <strong>ngưỡng cắt cứng 25 phút (25-minute hard cutoff)</strong>: tự suy nghĩ nghiêm túc 25 phút; hết giờ vẫn bí thì DỪNG, chỉ xem gợi ý tên mẫu trước, thử thêm 10 phút rồi mới đọc lời giải đầy đủ, ghi đúng mã <code>E1–E6</code> vào sổ lỗi và hẹn giải lại từ tệp trống ở Pha 3.</p></div>

<h3>4. Mock cặp hằng tuần: biến buổi luyện thành phòng thi thật có người chấm</h3>
<p><strong>Liên tưởng đời thường:</strong> tự đánh bóng tennis vào bức tường giúp chuẩn động tác tay, nhưng không bao giờ thay được trận đấu tập có đối thủ đánh bóng xoáy bất ngờ. Tự giải trên <code>/codelab</code> giúp chắc tay và nhanh nhịp; chỉ khi có <strong>một con người thật ngồi đối diện</strong> mới sinh ra áp lực tâm lý thật, những câu hỏi xoáy bất ngờ và phản hồi trung thực xem lời giải thích của bạn người khác nghe có hiểu không.</p>

<p>Hãy duy trì một buổi <strong>mock cặp 90 phút vào Chủ nhật hằng tuần</strong> (hai hiệp 45 phút, đổi vai cho nhau). Khi đóng vai người phỏng vấn, bạn học được thứ tự luyện một mình không bao giờ có: <em>bạn tự trải nghiệm cảm giác khó chịu khi ứng viên im lặng 3 phút liền, và thấy ngay một ứng viên ấn tượng cỡ nào khi chủ động viết 4 ca biên trước khi code.</em></p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chuẩn bị trước giờ gọi (5 phút mỗi người, giữ kín đề)</div><div class="lz-nsub">Mỗi người chọn 1 đề medium đối phương chưa làm trên <code>/codelab</code> hoặc <a href="/courses/dsa-interview">DSA Interview</a>, soạn sẵn 2 bậc gợi ý (Bậc 1 khơi hướng, Bậc 2 chỉ rõ cấu trúc) và 1 câu hỏi biến thể (vd thêm số âm hoặc luồng dữ liệu).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Hiệp 1 — Bạn A phỏng vấn Bạn B (35 phút live + 10 phút nhận xét)</div><div class="lz-nsub">Bấm đồng hồ cứng 35 phút trên trình soạn chia sẻ (tắt AI autocomplete, che nhãn chủ đề). Người hỏi ghi lại mốc phút chuyển 4 chặng (Làm rõ / Thiết kế / Code / Test), quãng im lặng dài nhất và số gợi ý đã đưa.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nhận xét bằng bằng chứng (10 phút — cấm khen xã giao)</div><div class="lz-nsub">Không nói chung chung "bạn làm ổn đấy". Bắt buộc nêu <strong>2 điểm mạnh kèm mốc phút</strong> và <strong>đúng 1 mã lỗi ưu tiên E1–E6</strong> (vd "Phút 14 bạn im lặng 4 phút; tuần tới hãy nói rõ bất biến vòng lặp trước khi gõ").</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đổi vai &amp; chốt lịch tuần sau (45 phút + 5 phút ghi sổ)</div><div class="lz-nsub">Bạn B phỏng vấn Bạn A. Xong buổi, cả hai nhập ngay dòng kết quả vào sổ lỗi và bấm hẹn lịch Chủ nhật tuần kế tiếp trước khi tắt cuộc gọi.</div></div></div>
</div>

<table>
<thead>
<tr><th>Thời điểm trong Mock</th><th>Người phỏng vấn tốt làm gì</th><th>Ứng viên tốt làm gì</th></tr>
</thead>
<tbody>
<tr><td><strong>Phút 0–4</strong></td><td>Đọc đề hơi mở một chút cố ý; trả lời câu hỏi làm rõ ngắn gọn, không tự khai ca biên khi chưa được hỏi.</td><td>Tóm tắt lại đề, hỏi 3–4 câu về ràng buộc, và viết 2 ví dụ nhỏ lên màn hình.</td></tr>
<tr><td><strong>Phút 5–12</strong></td><td>Hỏi "Độ phức tạp thời gian/bộ nhớ là bao nhiêu?" và "Nếu có số trùng hoặc số âm thì sao?"</td><td>Nêu vét cạn trước, đề xuất bất biến tối ưu + Big-O, rồi xác nhận đồng thuận trước khi code.</td></tr>
<tr><td><strong>Phút 13–28</strong></td><td>Quan sát yên lặng; nếu ứng viên tắc &gt;3 phút mới đưa gợi ý Bậc 1 và ghi lại đúng mốc phút.</td><td>Nói rõ ý đồ từng hàm/điều kiện; nếu bí thì nói thẳng đang kẹt ở chỗ nào thay vì im bặt.</td></tr>
<tr><td><strong>Phút 29–35</strong></td><td>Để ứng viên tự dò tay trước; chỉ chỉ ra lỗi bị sót sau khi ứng viên tuyên bố "xong".</td><td>Chạy tay 1 ca thường + 2 ca biên khó bằng giá trị biến thật, tự sửa gọn lỗi vừa phát hiện rồi chốt.</td></tr>
</tbody>
</table>

<p><strong>Nếu bạn chưa có bạn mock cặp thì sao?</strong> Đừng lấy lý do "mình học một mình" để bỏ buổi Chủ nhật. Hãy chạy phiên <strong>mock solo 35 phút có ghi âm/quay màn hình</strong>: bật ghi âm + đồng hồ 25 phút, nói thành tiếng như đang nói với người phỏng vấn thật, rồi <em>sáng hôm sau</em> mở ra tự chấm lại (nghe lại giọng mình sau 24 giờ sẽ thấy những quãng im lặng và câu giải thích rối rắm hiện ra cực rõ). Song song đó, hãy rủ 2–3 bạn cùng lớp hoặc câu lạc bộ lập nhóm xoay vòng — nếu bạn ít nói và ngại mở lời rủ học chung, xem các mẫu bắt chuyện và giữ nhóm thực tế ở <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-6-2-noi-gap-lap-lai">Nâng cấp bản thân 6.2 — Nơi gặp lặp lại</a> và <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-2-check-in">9.2 — Check-in hằng tuần</a>.</p>

<h4>Chạy thật: bộ kiểm nhịp đồng hồ &amp; khoảng im lặng cho buổi Mock 45 phút</h4>
<p>Sau mỗi buổi mock Chủ nhật, nạp 4 mốc thời gian chặng và độ dài quãng im lặng vào <code>.venv/bin/python chay/pvbt-2-5-ke-hoach-luyen/05-mock-session-timer.py</code>. Script tự bắt cờ cảnh báo nhịp giờ và xuất đúng 1 mã ưu tiên <code>E1–E6</code> đưa vào Pha 1 sáng Thứ 2:</p>

<pre><code class="language-python"><span class="tok-comment"># 05-mock-session-timer.py</span>
<span class="tok-comment"># Cong cu kiem nhip dong ho 45 phut (Lam ro / Thiet ke / Code / Test), khoang im lang,</span>
<span class="tok-comment"># va de xuat DUNG 1 ma uu tien so loi (E1-E6) cho tuan toi.</span>

from dataclasses import dataclass


@dataclass
class MockSession:
    label: str
    clarify_min: int
    design_min: int
    code_min: int
    test_min: int
    max_silence_min: float
    hints_used: int
    bugs_self_caught: int
    bugs_missed: int
    big_o_correct: bool


def audit_mock_session(s: MockSession) -&gt; dict:
    total = s.clarify_min + s.design_min + s.code_min + s.test_min
    flags: list[str] = []
    primary_error = "NONE"

    if s.clarify_min &lt; 2:
        flags.append("E1: Bo qua hoi lam ro rang buoc (&lt;2p)")
        primary_error = "E1"
    if s.design_min &gt; 14 or s.code_min &gt; 24:
        flags.append("E5: Sa lay thiet ke hoac code qua dai")
        if primary_error == "NONE":
            primary_error = "E5"
    if s.test_min &lt; 4 or s.bugs_missed &gt; 0:
        flags.append(f"E3: Thieu gio test ({s.test_min}p) hoac sot {s.bugs_missed} loi bien")
        if primary_error == "NONE":
            primary_error = "E3"
    if s.max_silence_min &gt; 2.5:
        flags.append(f"E6: Im lang qua lau ({s.max_silence_min:.1f}p lien tuc)")
        if primary_error == "NONE":
            primary_error = "E6"
    if not s.big_o_correct:
        flags.append("E2: Phan tich Big-O chua chinh xac")
        if primary_error == "NONE":
            primary_error = "E2"

    score = 4.0
    score -= 0.45 * len(flags)
    score -= 0.25 * max(0, s.hints_used - 1)
    if s.bugs_self_caught &gt; 0 and s.bugs_missed == 0:
        score = min(4.0, score + 0.15)
    score = round(max(1.0, score), 2)

    if score &gt;= 3.4 and s.bugs_missed == 0:
        band = "SAN SANG (Ready - muc Hire)"
    elif score &gt;= 2.7:
        band = "CAN GIA CO (Borderline - Lean)"
    else:
        band = "CHUA DAT (No-Hire - can va loi goc)"

    return {
        "total_min": total,
        "flags": flags,
        "primary_error": primary_error,
        "score": score,
        "band": band,
    }


sessions = [
    MockSession(
        label="Tuan 1 - Phien 1 (Lao vao code, bo test)",
        clarify_min=1, design_min=5, code_min=34, test_min=2,
        max_silence_min=4.5, hints_used=2, bugs_self_caught=0, bugs_missed=2, big_o_correct=True,
    ),
    MockSession(
        label="Tuan 3 - Phien 3 (Chia gio tot, con sot 1 ca bien)",
        clarify_min=4, design_min=9, code_min=21, test_min=6,
        max_silence_min=1.8, hints_used=1, bugs_self_caught=1, bugs_missed=1, big_o_correct=True,
    ),
    MockSession(
        label="Tuan 5 - Phien 5 (Giu nhip 4 chang, tu bat 1 loi nho)",
        clarify_min=4, design_min=8, code_min=20, test_min=9,
        max_silence_min=1.2, hints_used=0, bugs_self_caught=1, bugs_missed=0, big_o_correct=True,
    ),
]

print("=== KIEM NHIP 3 PHIEN MOCK CAP 45 PHUT ===")
results = []
for s in sessions:
    r = audit_mock_session(s)
    results.append(r)
    print(f"&#92;n[{s.label}]")
    print(f"  Phan bo: Clarify {s.clarify_min}p | Design {s.design_min}p | Code {s.code_min}p | Test {s.test_min}p (Tong {r['total_min']}p)")
    print(f"  Im lang max: {s.max_silence_min:.1f}p | Goi y: {s.hints_used} | Tu bat loi: {s.bugs_self_caught} | Sot loi: {s.bugs_missed}")
    print(f"  Diem tu cham: {r['score']:.2f}/4.00 -&gt; {r['band']} | Ma uu tien so loi: {r['primary_error']}")
    if r["flags"]:
        for fl in r["flags"]:
            print(f"    ! {fl}")
    else:
        print("    + Khong co co canh bao nhip gio/giao tiep.")

assert results[0]["primary_error"] == "E1"
assert results[0]["score"] &lt; 2.7
assert results[1]["primary_error"] == "E3"
assert results[2]["primary_error"] == "NONE"
assert results[2]["score"] &gt;= 3.4
print("&#92;nOK 5/5 (Mock session timer - bo luat kiem nhip 45p hoat dong dung)")</code></pre>
<div class="out">=== KIEM NHIP 3 PHIEN MOCK CAP 45 PHUT ===

[Tuan 1 - Phien 1 (Lao vao code, bo test)]
  Phan bo: Clarify 1p | Design 5p | Code 34p | Test 2p (Tong 42p)
  Im lang max: 4.5p | Goi y: 2 | Tu bat loi: 0 | Sot loi: 2
  Diem tu cham: 1.95/4.00 -&gt; CHUA DAT (No-Hire - can va loi goc) | Ma uu tien so loi: E1
    ! E1: Bo qua hoi lam ro rang buoc (&lt;2p)
    ! E5: Sa lay thiet ke hoac code qua dai
    ! E3: Thieu gio test (2p) hoac sot 2 loi bien
    ! E6: Im lang qua lau (4.5p lien tuc)

[Tuan 3 - Phien 3 (Chia gio tot, con sot 1 ca bien)]
  Phan bo: Clarify 4p | Design 9p | Code 21p | Test 6p (Tong 40p)
  Im lang max: 1.8p | Goi y: 1 | Tu bat loi: 1 | Sot loi: 1
  Diem tu cham: 3.55/4.00 -&gt; CAN GIA CO (Borderline - Lean) | Ma uu tien so loi: E3
    ! E3: Thieu gio test (6p) hoac sot 1 loi bien

[Tuan 5 - Phien 5 (Giu nhip 4 chang, tu bat 1 loi nho)]
  Phan bo: Clarify 4p | Design 8p | Code 20p | Test 9p (Tong 41p)
  Im lang max: 1.2p | Goi y: 0 | Tu bat loi: 1 | Sot loi: 0
  Diem tu cham: 4.00/4.00 -&gt; SAN SANG (Ready - muc Hire) | Ma uu tien so loi: NONE
    + Khong co co canh bao nhip gio/giao tiep.

OK 5/5 (Mock session timer - bo luat kiem nhip 45p hoat dong dung)</div>

<h3>5. Nếu… thì sao? và Góc kỹ sư / Góc kẻ xấu (dùng AI trung thực &amp; bài học từ sự cố thật)</h3>
<p>Lịch trên giấy lúc nào cũng đẹp vào tối Chủ nhật, rồi vỡ vào chiều Thứ 4 khi bài tập ập tới. Hãy chốt sẵn phương án dự phòng ngay từ hôm nay:</p>
<ul>
<li><strong>Nếu tuần này trùng kỳ thi thực hành PE/FE ở trường hoặc hạn nộp đồ án LabFlow thì sao?</strong> Chủ động chuyển sang <strong>Tuần bảo trì (2,5–3 giờ)</strong> trong bảng ở Mục 1: giữ đúng 2 lượt ôn bài sai ngắn và 1 bài bấm giờ 25 phút. Bỏ hẳn một tháng sẽ làm đứt dây thói quen; hạ số sang bảo trì giữ nguyên phản xạ mà không làm tụt điểm học kỳ.</li>
<li><strong>Nếu 3 tuần liền vẫn dính lặp đi lặp lại đúng một loại lỗi <code>E2</code> thì sao?</strong> Dừng cày bài mới trọn 1 tuần. Mở sổ lỗi xem đúng mẫu nào gây lỗi nhiều nhất (vd Monotonic Deque hoặc Tìm nhị phân trên không gian đáp án), quay về bài tương ứng ở <a href="/courses/dsa-interview">Coding Interview Prep</a> và giải chậm (không bấm giờ) 4 bài cùng họ đó cho tới khi tự suy ra bất biến trên giấy trắng, rồi mới bật lại đồng hồ.</li>
<li><strong>Nếu bạn mock cặp quá dễ tính (tuần nào cũng chấm "Hire") hoặc hay bùng lịch thì sao?</strong> Bỏ kiểu nhận xét cảm tính, ép dùng đúng phiếu có mốc phút — bắt buộc ghi 2 bằng chứng theo phút và 1 mã lỗi <code>E1–E6</code> cần sửa mỗi hiệp. Lập nhóm xoay vòng 3–4 người để 1 người bận thì hai người kia vẫn chạy lịch Chủ nhật bình thường.</li>
</ul>

<div class="callout danger"><p><strong>Góc kẻ xấu &amp; tính trung thực — hai cái bẫy đánh sập ứng viên ngay từ lúc luyện:</strong></p>
<ol>
<li><strong>Tự lừa mình bằng AI trong phiên bấm giờ:</strong> mở trợ lý AI bên cạnh <code>/codelab</code> lúc đồng hồ 25 phút đang chạy tạo ra <em>ảo giác thành thạo (illusion of competence)</em> — bạn gật gù theo gợi ý của AI rồi đánh dấu "đạt", để rồi vào bài OA có giám sát hoặc vòng live tắt AI là đứng hình ngay phút thứ 4. <strong>Cách dùng AI trung thực khi luyện:</strong> TẮT HẲN AI trong suốt 25 phút bấm giờ. Chỉ <em>sau khi</em> hết giờ và đã khoá mã của mình, mới nhờ AI đóng vai người phản biện khó tính: <em>"Đừng viết lại lời giải vội; hãy chỉ ra 2 test biên làm hỏng hàm này và nhận xét phần giải thích Big-O của tôi."</em></li>
<li><strong>Bẫy nhóm bán "bộ đề lộ 100% trúng Big Tech" và công cụ gian lận phỏng vấn:</strong> các dịch vụ rao bán đề lộ hay phần mềm ẩn màn hình vi phạm quy chế trung thực và thoả thuận bảo mật (NDA — có thể dẫn tới huỷ offer hoặc hạn chế nộp lại dài hạn, quy định chi tiết tuỳ từng hãng). Nguy hiểm hơn, cài phần mềm "hỗ trợ phỏng vấn" không rõ nguồn lên máy cá nhân rất dễ dính mã độc đánh cắp tài khoản, token và dữ liệu dự án thật của bạn.</li>
</ol></div>

<p><strong>Bài học từ sự cố thật — vì sao ghi nguyên nhân gốc và đặt chốt kiểm thắng lời hứa "lần sau cẩn thận hơn":</strong> nhìn lại hai sự cố mẫu trong nhật ký vận hành của <code>notes.example</code>. Ngày <strong>11–12/03/2026</strong>, nhiều phiên làm việc cùng bấm phát hành ứng dụng desktop khiến số phiên bản nhảy 11 lần trong 4,5 giờ và một phiên bản bị dựng hai lượt chồng lên nhau vì tưởng <code>concurrency:</code> của GitHub Actions sẽ chặn trùng (thực tế nó chỉ xếp hàng). Ngày <strong>15/04/2026</strong>, script deploy đẩy <code>HEAD</code> tại thời điểm đẩy thay vì chốt đúng mã commit (SHA) đã deploy, làm lọt 19 commit chưa deploy lên GitHub. Cả hai lỗi đó đều không tự hết nếu chỉ tự nhủ "lần sau nhớ để ý". Chúng chỉ chấm dứt hẳn khi ghi rõ nguyên nhân gốc và thêm chốt kiểm cơ học (một script phát hành duy nhất kiểm không có lượt đang chạy + chốt SHA ngay từ đầu). Đây chính là tinh thần <strong>văn hoá postmortem không đổ lỗi (blameless postmortem)</strong> trong <a href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">sách SRE của Google</a>: ghi lỗi vào sổ không phải để tự trách mình kém, mà để sửa đúng khâu bị hở trong quy trình suy nghĩ.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Các công ty big tech cũng vận hành vòng phản hồi chuẩn hoá ở phía người chấm phỏng vấn. Kỹ sư mới thường đi quan sát (shadowing) các buổi của người có kinh nghiệm, sau đó làm người hỏi dưới sự theo dõi của người hiệu chuẩn (reverse shadowing) để rà lại cách đặt câu hỏi, thời điểm đưa gợi ý và độ khách quan của phiếu chấm bằng chứng trước khi được phỏng vấn độc lập. Các trang hướng dẫn chính thức như <a href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">Google — How we hire</a>, <a href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">Amazon — SDE II Interview Prep</a> và <a href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">Meta — SWE Onsite Prep</a> đều nhấn mạnh đánh giá có cấu trúc trên bốn năng lực: giải quyết vấn đề, chất lượng code, giao tiếp và kiểm thử.</p>
<p>Ngồi phía bên kia bàn, người phỏng vấn chỉ mất chưa tới 5 phút để phân biệt ứng viên luyện theo chu kỳ có bấm giờ + mock cặp với người chỉ đọc lướt đáp án. Ứng viên có hệ thống luyện giữ được bình tĩnh khi hướng đầu gặp trở ngại, hỏi ràng buộc thành phản xạ, viết code gọn không vấp cú pháp và nói rõ đánh đổi. Kế tiếp, bạn sẽ thực hành trọn vẹn bộ kỹ năng Chương 2 trong <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-6-lab">Bài 2.6 — Lab chương 2 &amp; Mốc dự án 2</a>, rồi mở rộng sang các thuật toán nâng cao cho vòng khó ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-3-1-neu-da-hoc-mau">Chương 3 (Bài 3.1)</a> và các buổi mô phỏng có chấm điểm ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-1-mock-coding">Bài 11.1</a>. Để nhìn lộ trình rộng hơn, bạn kết hợp lịch tuần này với <a href="/roadmap/dsa">/roadmap/dsa</a> và <a href="/roadmap/leetcode">/roadmap/leetcode</a>.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Mức Intern / OJT] "Bạn luyện thuật toán và kỹ năng giải quyết vấn đề thế nào khi vừa đi học đại học vừa làm đồ án?"</strong>
  <ul>
  <li><em>Trả lời mẫu ngắn:</em> "Em giữ một chu kỳ gọn 5 giờ/tuần thay vì học dồn: đầu tuần vá đúng mẫu yếu nhất từ tuần trước, hai phiên bấm giờ mù 25 phút trên <code>/codelab</code>, một phiên ôn lại theo sổ lỗi phân loại, và một buổi mock cặp cuối tuần. Tuần thi hoặc hạn đồ án thì em hạ về chế độ bảo trì 2,5 giờ để không đứt thói quen."</li>
  <li><em>Câu hỏi đào sâu "vì sao?":</em> "Làm sao bạn biết mình thật sự hiểu mẫu đó chứ không phải học thuộc code?" (Đáp: bằng cách giải một bài <em>cùng mẫu khác vỏ</em> và tự viết lại sạch từ tệp trống trong ≤15 phút hai lần liên tiếp.)</li>
  <li><em>Lỗi hay gặp:</em> khoe "em giải 300 bài rồi" nhưng hỏi một biến thể nhỏ (thêm số âm vào mảng) thì không giải thích được vì sao cửa sổ trượt gãy.</li>
  </ul>
</li>
<li><strong>[Mức New Grad / 1–2 năm] "Kể về một lỗi lập trình hoặc lỗi thuật toán lặp đi lặp lại mà bạn từng mắc, và bạn đổi cách làm thế nào để chấm dứt nó?"</strong>
  <ul>
  <li><em>Trả lời mẫu ngắn:</em> "Trước đây em hay dính lỗi biên nhỏ — như viết <code>&gt;</code> thay vì <code>&gt;=</code> khi gặp số trùng hoặc quên bẫy <code>Array.shift()</code> tốn <code>O(n)</code> trong JavaScript. Thay vì tự nhủ lần sau cẩn thận hơn, em phân mã lỗi vào sổ và đặt quy tắc cơ học: luôn viết 5 test biên (rỗng, 1 phần tử, trùng, âm, cực trị) và chạy tay trước khi nói xong — cùng tư duy đặt chốt kiểm sau các sự cố deploy của notes.example<code></code>."</li>
  <li><em>Câu hỏi đào sâu "vì sao?":</em> "Sau khi thêm quy tắc đó, số lỗi bị sót trong review code hoặc phiên bấm giờ thay đổi thế nào?"</li>
  <li><em>Lỗi hay gặp:</em> trả lời chung chung "em cố tập trung hơn" mà không có bất kỳ thay đổi quy trình kiểm chứng nào.</li>
  </ul>
</li>
<li><strong>[Mức 1–2 năm — Đào sâu kỹ thuật trên bài LabFlow] "Hàm <code>longest_stable_window</code> của bạn có vòng <code>while</code> nằm trong vòng <code>for</code>. Chứng minh giúp tôi vì sao độ phức tạp vẫn là <code>O(n)</code> chứ không phải <code>O(n²)</code> — và nếu <code>readings</code> đến theo dạng luồng vô hạn (stream) thì đổi gì?"</strong>
  <ul>
  <li><em>Trả lời mẫu ngắn:</em> "Theo phân tích khấu hao (amortized analysis): mỗi chỉ số <code>right</code> chỉ được đẩy vào <code>max_dq</code> và <code>min_dq</code> đúng một lần và bị đẩy ra ở một trong hai đầu tối đa một lần xuyên suốt cả chương trình; còn con trỏ <code>left</code> chỉ tiến một chiều từ <code>0</code> tới <code>n - 1</code>. Tổng thao tác trên hai deque tối đa <code>4n</code> nên thời gian chắc chắn là <code>O(n)</code>. Với luồng vô hạn, ta không thể giữ toàn bộ mảng cũ mãi trong RAM — cần lưu cặp <code>(chỉ_số, giá_trị)</code> ngay trong deque và giới hạn cửa sổ theo khung thời gian cố định."</li>
  <li><em>Câu hỏi đào sâu "vì sao?":</em> "Ở JavaScript, nếu bạn dùng <code>maxDq.shift()</code> thay cho biến <code>head</code>, chứng minh khấu hao đó còn đúng không?" (Đáp: Không — <code>shift()</code> tốn <code>O(k)</code> để dời mảng nên phá vỡ giả định pop <code>O(1)</code>, đúng như ta vừa đo chênh lệch <code>148,40 ms</code> so với <code>1,01 ms</code>.)</li>
  <li><em>Lỗi hay gặp:</em> đoán mò "chắc là <code>O(n log n)</code> vì có hai vòng lặp lồng nhau" mà không đếm tổng số lần mỗi phần tử ra/vào cấu trúc.</li>
  </ul>
</li>
<li><strong>[Mức 3+ năm / Senior / Tech Lead] "Nếu bạn phải hướng dẫn một nhóm kỹ sư mới hoặc xây quy trình luyện phỏng vấn nội bộ cho đội, bạn đo hiệu quả bằng chỉ số nào?"</strong>
  <ul>
  <li><em>Trả lời mẫu ngắn:</em> "Em sẽ không bao giờ đo bằng tổng số bài giải được. Em theo dõi 4 chỉ số sau 4–6 tuần: tỷ lệ giải sạch bài mù trong 25 phút không gợi ý, tỷ lệ lặp lại của từng mã lỗi gốc (<code>E1–E6</code>), tỷ lệ phiên mà ứng viên tự bắt được lỗi biên lúc chạy tay, và độ nhất quán chấm điểm giữa các người phỏng vấn thử dựa trên bằng chứng có mốc phút."</li>
  <li><em>Câu hỏi đào sâu "vì sao?":</em> "Nếu một bạn code nhanh hơn hẳn nhưng điểm Giao tiếp vẫn thấp thì bạn điều chỉnh lịch luyện của bạn ấy thế nào?" (Đáp: tạm giảm bài solo, chuyển sang ghi âm nói to 25 phút và siết cảnh báo quãng im lặng trong buổi mock cặp.)</li>
  <li><em>Lỗi hay gặp:</em> chỉ quăng một danh sách 200 bài cố định mà không có sổ phân loại lỗi, không có mốc đánh giá và không có phản hồi hai chiều.</li>
  </ul>
</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy mô phỏng toán ROI và công cụ phân tích Pareto sổ lỗi trên máy bạn: <code>.venv/bin/python chay/pvbt-2-5-ke-hoach-luyen/01-error-log-roi.py</code> và <code>node chay/pvbt-2-5-ke-hoach-luyen/02-error-log-tracker.mjs</code>.</li>
<li>Chạy cả hai bản bài luyện có giờ LabFlow: <code>.venv/bin/python chay/pvbt-2-5-ke-hoach-luyen/03-labflow-stable-window.py</code> và <code>node chay/pvbt-2-5-ke-hoach-luyen/04-labflow-stable-window.mjs</code>. Quan sát chênh lệch thật trên chính máy bạn giữa <code>Array.shift()</code> và con trỏ <code>head</code>.</li>
<li>Mở <code>/codelab</code>, che nhãn chủ đề (hoặc chọn 1 bài medium bạn chưa đụng tới trong tháng này), bấm đồng hồ cứng <strong>25 phút</strong>, TẮT AI hoàn toàn, và tự nói thành tiếng qua đủ 4 chặng (Làm rõ / Thiết kế / Code / Test). Hết đúng 25:00 thì dừng tay ngay.</li>
<li>Thêm kết quả thật của phiên vừa rồi thành 1 dòng mới trong mảng <code>practiceLog</code> ở bản sao tệp <code>02-error-log-tracker.mjs</code> (đặt <code>originalErrorType</code> là <code>E1–E6</code> kèm <code>cleanStreak: 0</code> nếu có lỗi, hoặc <code>NONE</code> kèm <code>cleanStreak: 2</code> nếu giải sạch — 6 câu <code>assert</code> tự kiểm chạy riêng trên <code>sampleLog</code> nên thêm dòng mới vẫn giữ <code>OK 6/6</code>), nối thêm 4 mốc thời gian chặng vào danh sách <code>sessions</code> của <code>05-mock-session-timer.py</code>, rồi đặt lịch sẵn 1 buổi mock cặp 90 phút Chủ nhật này (hoặc mock solo ghi âm 35 phút) trên lịch của bạn.</li>
</ol>
<p><strong>Đạt khi:</strong> <code>02-error-log-tracker.mjs</code> in <code>OK 6/6</code>, hai tệp LabFlow in <code>OK 10/10</code> và vượt qua toàn bộ bộ kiểm thử đối chiếu Oracle, <code>05-mock-session-timer.py</code> in <code>OK 5/5</code>, và bạn đã ghi tối thiểu 1 phiên bấm giờ <code>/codelab</code> thật của chính mình có mã <code>E1–E6</code> cùng lịch buổi mock kế tiếp.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Blind pattern recognition (nhận dạng mẫu mù)</span><span class="v">Tự xác định đúng thuật toán từ ràng buộc đề bài khi đã che nhãn chủ đề và tên chương.</span></div>
<div class="kv"><span class="k">Error taxonomy E1–E6 (hệ phân loại mã lỗi gốc)</span><span class="v">Sáu nhóm nguyên nhân gốc (Đọc sót, Nhầm mẫu, Lỗi biên, Khựng API, Sa lầy giờ, Im lặng) biến chữ "sai" thành hành động sửa cụ thể.</span></div>
<div class="kv"><span class="k">Isomorphic problem (bài cùng mẫu khác vỏ)</span><span class="v">Đề bài có câu chuyện khác nhưng dùng chung bất biến thuật toán, dùng để kiểm chứng hiểu thật sau lỗi <code>E2</code>.</span></div>
<div class="kv"><span class="k">Graduation rule (luật tốt nghiệp bài sai)</span><span class="v">Chỉ đưa bài ra khỏi hàng đợi ôn lại khi tự giải sạch từ tệp trống trong ≤15 phút hai lần liên tiếp vào hai ngày khác nhau.</span></div>
<div class="kv"><span class="k">25-minute hard cutoff (ngưỡng cắt cứng 25 phút)</span><span class="v">Dừng ngay khi đồng hồ phiên tự luyện reo để bảo vệ lịch tuần và chuyển sang ghi sổ lỗi thay vì ngồi lì 2 tiếng.</span></div>
<div class="kv"><span class="k">Maintenance gear (chế độ tuần bảo trì)</span><span class="v">Lịch rút gọn còn 2,5–3 giờ/tuần cho mùa thi hoặc hạn đồ án để giữ phản xạ không bị đứt mạch.</span></div>
<div class="kv"><span class="k">Pair mock interview (phỏng vấn thử theo cặp)</span><span class="v">Buổi mock 90 phút hằng tuần hai người đổi vai người hỏi và ứng viên, chấm nhau bằng bằng chứng có mốc phút.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Cày bài mới ngẫu nhiên khiến tỷ lệ qua vòng gần như giậm chân; một chu kỳ tuần khép kín (<strong>Vá mẫu → Bấm giờ mù → Ôn bài sai có ưu tiên → Mock cặp</strong>) tạo tiến bộ cộng dồn gọn trong 4,5–5 giờ/tuần.</li>
<li>Mọi phiên Pha 2 trên <code>/codelab</code> phải làm ở chế độ <strong>mù</strong> (che nhãn chủ đề, tắt AI, đồng hồ cứng 25 phút) để rèn đúng phản xạ nhận dạng dưới áp lực thật.</li>
<li>Phân loại mọi lỗi bằng mã nguyên nhân gốc (<code>E1–E6</code>) thay vì ghi chung chung "sai", và dành sáng Thứ 2 vá đúng top-2 nhóm lỗi chiếm tỷ trọng Pareto cao nhất.</li>
<li>Áp dụng <strong>Luật Tốt nghiệp</strong> (<code>cleanStreak &gt;= 2</code> lượt giải sạch từ tệp trống ≤15 phút) và luôn dùng bài <em>cùng mẫu khác vỏ</em> khi lỗi gốc là <code>E2</code> (nhận nhầm mẫu).</li>
<li>Với JavaScript/Node.js, cảnh giác lỗi <code>E4</code> ẩn như <code>Array.prototype.shift()</code> (<code>O(n)</code>) trong hàng đợi — dùng biến con trỏ đầu <code>head</code> giữ đúng hiệu năng <code>O(n)</code> thật sự.</li>
<li>Duy trì buổi mock cặp hằng tuần (hoặc mock solo ghi âm tự chấm vào hôm sau) kèm bằng chứng mốc phút, và hạ về tuần bảo trì khi bận thi để không bao giờ đứt vòng lặp.</li>
</ul>

<a class="link-card" href="https://www.techinterviewhandbook.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tech Interview Handbook — Hướng dẫn luyện coding có cấu trúc</span><span class="lc-sub">Kế hoạch ôn theo tuần, danh sách mẫu thuật toán và quy trình chuẩn bị phỏng vấn kỹ thuật để ghép với lịch /codelab của bạn.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How we hire (Quy trình tuyển dụng)</span><span class="lc-sub">Trang chính thức về phỏng vấn có cấu trúc và tiêu chí chấm nhất quán — lý do buổi mock hằng tuần cần phản hồi bằng bằng chứng.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — SDE II Interview Prep</span><span class="lc-sub">Tài liệu chính thức về kỳ vọng giải quyết vấn đề, chất lượng code, phân tích độ phức tạp và tự kiểm thử.</span></span>
</a>
<a class="link-card" href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">Meta Careers — Software Engineering Onsite Prep</span><span class="lc-sub">Trang của Meta về buổi phỏng vấn kỹ sư phần mềm, có liên kết tới tài liệu hướng dẫn đầy đủ.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Văn hoá Postmortem không đổ lỗi</span><span class="lc-sub">Đọc để áp dụng tư duy phân tích nguyên nhân gốc và đặt chốt kiểm cơ học vào chính sổ lỗi coding hằng tuần của bạn.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.6 — 🧪 Lab 2: Timed coding sprint, LabFlow router debug & Milestone 2|||2.6 — 🧪 Lab 2: Tổng diễn tập vòng coding có giờ, gỡ lỗi LabFlow & chốt Mốc dự án 2",
      slug: "pvbt-2-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tổng hợp toàn bộ Chương 2 qua lab thực hành sửa bộ mô phỏng xác suất qua vòng coding bằng NumPy, giải bài điều phối bàn đo LabFlow (Hai Min-Heap) kèm sửa lỗi race bất đồng bộ bằng Python/Node.js, và hoàn thiện Mốc dự án 2 (sổ lỗi E1–E6 + 4 tuần luyện có giờ trên Code Lab) có cổng kiểm tự động 7 chốt.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.6 · Lab &amp; Course Project Milestone 2</span>
<h2>Run a full Chapter 2 coding rehearsal, fix the LabFlow router &amp; lock in Milestone 2</h2>
<p class="lead">Across Chapter 2 you studied five separate gears: two-problem pacing, online assessment (OA) hidden tests, the four-axis big-tech scorecard, non-algorithmic formats, and the Code Lab weekly error-log loop. This lab bolts all five gears into one working machine and verifies your Milestone 2 coding-prep kit with an automated 7-gate validator.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-1-noi">Coding Interview Prep 10.1 (Speaking your solution)</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-3-test">10.3 (Self-testing before saying done)</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-4-online">10.4 (Online assessments)</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-11-1-lo-trinh">11.1 (Spaced-repetition study plan)</a>, and <a href="/courses/interview-prep/learn?lessonSlug=pv-7-5-lab-mock-coding">IT Interview Prep 7.5 (Mock coding lab)</a>: the core habits of talking aloud, writing clean code, hand-tracing, reading fast stdin, and scheduling review. We do not re-teach those basics here; this lab puts them under Chapter 2's big-tech constraints — hidden OA edge cases, two-heap optimization without a built-in JavaScript heap, async race recovery, bottleneck probability math, and an evidence-backed Milestone 2 kit.</p></div>

<h3>1. Context &amp; lab scenario: why five separate skills only pay off when chained together</h3>
<p>Think of a big-tech coding stage like a <strong>four-stage relay race</strong> rather than a single sprint. One runner dropping the baton ends the race even if the other three run record splits. A candidate who solves medium algorithms quickly at home can still fail an OA because of hidden edge cases (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-2-oa">Lesson 2.2</a>), run out of clock on Q2 after overspending on Q1 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-1-neu-da-hoc-dsa">Lesson 2.1</a>), score a weak Communication/Verification signal by coding in silence (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-3-cham-big-tech">Lesson 2.3</a>), or get blindsided by a live debugging and async concurrency round (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-4-dang-khac">Lesson 2.4</a>). Without a weekly blind-timed loop and an <code>E1–E6</code> error log (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-5-ke-hoach-luyen">Lesson 2.5</a>), those four cracks stay invisible until rejection day.</p>
<p>In this lab you wear two hats at once. First, you act as a candidate running an honest engineering check on your own 4-week coding readiness. Second, you step into a realistic <strong>LabFlow</strong> production scenario: the lab equipment team has a calibration job router (assigning incoming sensor calibration jobs to test benches by cost weight and availability) and an async booking quota guard. Both starter files look clean on the surface — the starter simulator prints comfortable percentages and the starter router passes <code>3/3</code> sample tests — yet both break badly under real hidden tests and concurrent load.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Task 1 · Ch 2.1 + 2.3 + 2.5</span><span class="lz-t">Fix Sprint Gate Math</span><span class="lz-d">Replace naive averages with independent gate product, Q1→Q2 time coupling, and bottleneck sensitivity in NumPy.</span></div>
  <div class="lz-step"><span class="lz-k">Task 2 · Ch 2.2 + 2.1</span><span class="lz-t">Debug Hidden OA Cases</span><span class="lz-d">Turn a 3/3-sample / 0/4-hidden LabFlow router into an O((n + m) log m) Two-Min-Heap solution in Python &amp; Node.js.</span></div>
  <div class="lz-step"><span class="lz-k">Task 3 · Ch 2.4</span><span class="lz-t">Close Async Race</span><span class="lz-d">Eliminate the TOCTOU overbooking bug in Node.js <code>BatchQuotaGuard</code> and explain the multi-container SQL invariant.</span></div>
  <div class="lz-step"><span class="lz-k">Task 4 · Ch 2.3</span><span class="lz-t">Dry-Run &amp; Pivot Evidence</span><span class="lz-d">Produce a step-by-step hand trace on the hardest simultaneous-release case plus a 250-case brute-force oracle test.</span></div>
  <div class="lz-step"><span class="lz-k">Task 5 · Milestone 2</span><span class="lz-t">Pass 7-Gate Validator</span><span class="lz-d">Assemble <code>big-tech-kit/milestone-2/</code> (4-week <code>/codelab</code> log, <code>E1–E6</code> ledger, 2 mocks) and pass 7/7 checks.</span></div>
</div>

<p>Everything in this lab runs locally on your machine using Python 3.11+ with NumPy and Node.js 22+. All outputs shown in green/dark boxes below are real runs recorded on the authoring machine (macOS arm64, Python 3.14.6, NumPy 2.5.2, Node.js v26.8.1); timing numbers will differ on your hardware.</p>

<h3>2. Required deliverables (5 tasks to complete)</h3>
<ol>
  <li><strong>Repair the coding-readiness gate simulator (Python + NumPy):</strong> Start from <code>chay/pvbt-2-6-lab/01-starter-sprint-sim.py</code>. Fix three analytical errors: (a) compute the exact chained gate probability <code>P_loop = p_oa × p_q1 × P(Q2 | Q1_pass) × p_comm</code> instead of an arithmetic mean; (b) model Q1→Q2 time coupling where Q1 finishing on time (<code>&lt;= 18 min</code>) gives <code>p_q2_fast</code> while spilling past 18 minutes drops to <code>p_q2_slow</code>; (c) run a 10,000-trial Monte Carlo simulation (<code>seed=42</code>) with an ASCII bar chart and compute bottleneck sensitivity (<code>+0.15</code> per gate) to identify which <code>E1–E6</code> repair yields the largest pass-rate gain.</li>
  <li><strong>Fix the LabFlow Calibration Router for hidden OA tests (Python &amp; Node.js):</strong> Start from <code>chay/pvbt-2-6-lab/02-starter-router-debug.mjs</code> (Part A). Identify why <code>3/3</code> sample tests pass while <code>0/4</code> hidden tests fail (lexical string sort, O(n·m) scan, broken simultaneous-release tie-breaking). Implement an <code>O((n + m) log m)</code> <strong>Two-Min-Heap</strong> solution (<code>free_benches</code> + <code>busy_benches</code>) in <em>both</em> Python (using <code>heapq</code>) and Node.js (writing your own clean ~35-line binary <code>MinHeap</code> class, because JavaScript has no built-in priority queue). Verify all 10 unit/edge tests, a randomized brute-force oracle test, and a <code>50,000</code>-job / <code>500</code>-bench benchmark.</li>
  <li><strong>Eliminate the async race in <code>BatchQuotaGuard</code> (Node.js):</strong> Start from Part B of <code>02-starter-router-debug.mjs</code>, where 20 concurrent <code>Promise.all</code> requests against a bench with <code>maxSlots = 3</code> approve <code>20/20</code> and leave <code>used = 1</code>. Fix it for a single Node.js process with a per-key async lock (<code>KeyedMutex</code>) so strictly <code>3/20</code> succeed, and state the PostgreSQL atomic <code>UPDATE ... WHERE used &lt; max_slots</code> equivalent required when running multiple backend containers.</li>
  <li><strong>Produce a hand dry-run trace and mid-round recovery note:</strong> Write out the step-by-step state table for hidden case <code>H3_all_busy_chain</code> (<code>weights = [5, 2, 9]</code>, <code>durations = [5, 5, 5, 1, 1]</code>) showing how the buggy single-release logic fails at job 4 while batch-releasing all benches with <code>freeTime &lt;= curTime</code> picks the right bench.</li>
  <li><strong>Complete and validate Milestone 2 (<code>big-tech-kit/milestone-2/</code>):</strong> Populate your own 4-week blind-timed <code>/codelab</code> log, <code>E1–E6</code> error ledger (with at least two graduated entries having <code>cleanStreak &gt;= 2</code> and one same-pattern-new-skin check for <code>E2</code>), two-problem drill evidence, one Lesson 2.4 format artifact, and two timestamped 4-axis mock scorecards — then pass <code>7/7</code> gates in <code>chay/pvbt-2-6-lab/06-milestone2-validator.mjs</code>.</li>
</ol>

<h3>3. Starter code — run it first to see the real failures</h3>
<p>Before writing a single line of fix, run both starter scripts so you can observe the exact traps with your own eyes: first the overly optimistic mean in <code>01-starter-sprint-sim.py</code>, then the deceptive <code>Sample 3/3 | Hidden 0/4</code> and <code>20/20</code> overbooking in <code>02-starter-router-debug.mjs</code>.</p>

<pre><code class="language-python"><span class="tok-comment"># 01-starter-sprint-sim.py — Starter with 3 deliberate bugs (synthetic teaching model)</span>
<span class="tok-comment"># Goal: estimate pass probability for a Big Tech coding stage (OA + Live 2-problem round).</span>
<span class="tok-comment"># Run: .venv/bin/python chay/pvbt-2-6-lab/01-starter-sprint-sim.py</span>

import numpy as np

np.set_printoptions(precision=4, suppress=True)

<span class="tok-comment"># 4 coding-stage gates (synthetic assumptions for study only, NOT internal company stats):</span>
PROFILES = {
    "A_Random_Grind": {"p_oa": 0.65, "p_q1": 0.70, "p_q2": 0.45, "p_comm": 0.25},
    "B_Timed_No_Log": {"p_oa": 0.78, "p_q1": 0.80, "p_q2": 0.60, "p_comm": 0.55},
    "C_Ch2_System":   {"p_oa": 0.88, "p_q1": 0.90, "p_q2": 0.78, "p_comm": 0.88},
}


def naive_readiness_score(gates: dict[str, float]) -&gt; float:
    """BUG 1: arithmetic mean instead of independent gate product!
    BUG 2: ignores Q1 -&gt; Q2 time coupling (slow Q1 starves Q2).
    BUG 3: no bottleneck sensitivity analysis."""
    vals = np.array(list(gates.values()), dtype=float)
    return float(np.mean(vals))


def main() -&gt; None:
    print("=== STARTER SPRINT SIMULATOR (CO LOI — CHI DE PHAT HIEN SAI) ===")
    for name, gates in PROFILES.items():
        score = naive_readiness_score(gates)
        print(f"{name:16s} | mean_score={score * 100:5.1f}% | gates={gates}")
    print("Nhan xet sai: A_Random_Grind trong co ve 51.2% du p_comm chi 0.25!")


if __name__ == "__main__":
    main()</code></pre>

<div class="out">=== STARTER SPRINT SIMULATOR (CO LOI — CHI DE PHAT HIEN SAI) ===
A_Random_Grind   | mean_score= 51.2% | gates={'p_oa': 0.65, 'p_q1': 0.7, 'p_q2': 0.45, 'p_comm': 0.25}
B_Timed_No_Log   | mean_score= 68.3% | gates={'p_oa': 0.78, 'p_q1': 0.8, 'p_q2': 0.6, 'p_comm': 0.55}
C_Ch2_System     | mean_score= 86.0% | gates={'p_oa': 0.88, 'p_q1': 0.9, 'p_q2': 0.78, 'p_comm': 0.88}
Nhan xet sai: A_Random_Grind trong co ve 51.2% du p_comm chi 0.25!</div>

<p>Now run the second starter file, which packs a realistic OA/debugging challenge and a Node.js async race side by side:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 02-starter-router-debug.mjs — Starter code (Tasks 2 &amp; 3):</span>
<span class="tok-comment">//   Part A: LabFlow Calibration Job Router (3/3 samples PASS, 0/4 hidden PASS)</span>
<span class="tok-comment">//   Part B: BatchQuotaGuard (async TOCTOU race across await in Node.js)</span>
<span class="tok-comment">// Run: node chay/pvbt-2-6-lab/02-starter-router-debug.mjs</span>

export function routeCalibrationJobsBuggy(weights, durations) {
  const n = durations.length;
  const m = weights.length;
  <span class="tok-comment">// BUG 1: linear O(n * m) scan and missing batch-release on time jumps</span>
  const busyUntil = new Array(m).fill(0);
  <span class="tok-comment">// BUG 2: lexical string compare ("10" comes before "2"!)</span>
  const benchIds = weights.map((_, i) =&gt; i).sort((a, b) =&gt; {
    if (weights[a] !== weights[b]) return String(weights[a]).localeCompare(String(weights[b]));
    return a - b;
  });

  const ans = new Array(n);
  for (let i = 0; i &lt; n; i++) {
    let chosen = -1;
    for (const id of benchIds) {
      if (busyUntil[id] &lt;= i) {
        chosen = id;
        break;
      }
    }
    if (chosen === -1) {
      <span class="tok-comment">// BUG 3: picks the first bench by id 0..m-1 with min freeTime,</span>
      <span class="tok-comment">// ignoring costWeight tie-break when multiple benches free up simultaneously!</span>
      let minFree = Infinity;
      for (let id = 0; id &lt; m; id++) {
        if (busyUntil[id] &lt; minFree) {
          minFree = busyUntil[id];
          chosen = id;
        }
      }
      busyUntil[chosen] = minFree + durations[i];
    } else {
      busyUntil[chosen] = i + durations[i];
    }
    ans[i] = chosen;
  }
  return ans;
}

export class BatchQuotaGuardBuggy {
  constructor(maxSlots) {
    this.maxSlots = maxSlots;
    this.used = new Map();
  }
  async reserve(labId, delayMs = 2) {
    const cur = this.used.get(labId) ?? 0;
    if (cur &gt;= this.maxSlots) return { ok: false, used: cur };
    <span class="tok-comment">// Simulated async DB write: all 20 callers read cur=0 before any caller increments!</span>
    await new Promise((r) =&gt; setTimeout(r, delayMs));
    this.used.set(labId, cur + 1);
    return { ok: true, used: cur + 1 };
  }
}

async function runTests() {
  const cases = [
    { tag: 'SAMPLE', name: 'S1_basic', w: [3, 1, 2], d: [2, 2, 1], want: [1, 2, 1] },
    { tag: 'SAMPLE', name: 'S2_reuse', w: [2, 5], d: [1, 1, 1], want: [0, 0, 0] },
    { tag: 'SAMPLE', name: 'S3_tie_id', w: [4, 4], d: [2, 2], want: [0, 1] },
    { tag: 'HIDDEN', name: 'H1_lexical_weight', w: [10, 2, 3], d: [2, 2], want: [1, 2] },
    { tag: 'HIDDEN', name: 'H2_simultaneous_release', w: [5, 1], d: [4, 3, 2], want: [1, 0, 1] },
    { tag: 'HIDDEN', name: 'H3_all_busy_chain', w: [5, 2, 9], d: [5, 5, 5, 1, 1], want: [1, 0, 2, 1, 1] },
    { tag: 'HIDDEN', name: 'H4_zero_duration', w: [10, 2], d: [0, 0, 0], want: [1, 1, 1] },
  ];

  let sPass = 0, hPass = 0;
  console.log('=== PHAN A: STARTER ROUTER (SAMPLE vs HIDDEN) ===');
  for (const tc of cases) {
    const got = routeCalibrationJobsBuggy(tc.w, tc.d);
    const ok = JSON.stringify(got) === JSON.stringify(tc.want);
    if (tc.tag === 'SAMPLE' &amp;&amp; ok) sPass++;
    if (tc.tag === 'HIDDEN' &amp;&amp; ok) hPass++;
    console.log(&#96;[&#36;{tc.tag}] &#36;{tc.name.padEnd(24)} -&gt; &#36;{ok ? 'PASS' : 'FAIL'} (got=&#36;{JSON.stringify(got)} want=&#36;{JSON.stringify(tc.want)})&#96;);
  }
  console.log(&#96;Tong ket Phan A: Sample &#36;{sPass}/3 | Hidden &#36;{hPass}/4&#96;);

  console.log('&#92;n=== PHAN B: STARTER ASYNC QUOTA GUARD (20 REQUEST SONG SONG, MAX=3) ===');
  const guard = new BatchQuotaGuardBuggy(3);
  const results = await Promise.all(Array.from({ length: 20 }, () =&gt; guard.reserve('LAB-A', 2)));
  const approved = results.filter((r) =&gt; r.ok).length;
  console.log(&#96;Approved=&#36;{approved}/20 | Final used=&#36;{guard.used.get('LAB-A')} | Expected approved=3 -&gt; &#36;{approved === 3 ? 'PASS' : 'FAIL (OVERBOOKED!)'}&#96;);
}

runTests();</code></pre>

<div class="out">=== PHAN A: STARTER ROUTER (SAMPLE vs HIDDEN) ===
[SAMPLE] S1_basic                 -&gt; PASS (got=[1,2,1] want=[1,2,1])
[SAMPLE] S2_reuse                 -&gt; PASS (got=[0,0,0] want=[0,0,0])
[SAMPLE] S3_tie_id                -&gt; PASS (got=[0,1] want=[0,1])
[HIDDEN] H1_lexical_weight        -&gt; FAIL (got=[0,1] want=[1,2])
[HIDDEN] H2_simultaneous_release  -&gt; FAIL (got=[1,0,0] want=[1,0,1])
[HIDDEN] H3_all_busy_chain        -&gt; FAIL (got=[1,0,2,1,0] want=[1,0,2,1,1])
[HIDDEN] H4_zero_duration         -&gt; FAIL (got=[0,0,0] want=[1,1,1])
Tong ket Phan A: Sample 3/3 | Hidden 0/4

=== PHAN B: STARTER ASYNC QUOTA GUARD (20 REQUEST SONG SONG, MAX=3) ===
Approved=20/20 | Final used=1 | Expected approved=3 -&gt; FAIL (OVERBOOKED!)</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Believing "3/3 sample tests green" or a "51% average" means you are ready.</strong> Just like <code>notes.example</code>'s 10/03/2026 deploy where the Docker build and push were completely green yet the API died with 502 for seven minutes due to a musl/glibc mismatch, passing tiny single-digit sample cases proves almost nothing about hidden tests or concurrency. Always test two-digit weights, simultaneous ties, zero durations, large <code>n</code>, and parallel calls before calling a task finished.</p></div>

<h3>4. Three-tier hints (attempt first; open one tier at a time)</h3>
<p>Try solving Tasks 1–3 on your own with a 35-minute timer before reading down this ladder. Each tier reveals slightly more of the invariant without handing over the full code immediately.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tier 1 — Mental model &amp; invariants</div><div class="lz-nsub"><strong>Task 1:</strong> Passing a multi-gate loop requires <em>every</em> gate to succeed (multiplication, not averaging), and Q2's pass chance is a weighted mixture depending on whether Q1 finished within 18 minutes. <strong>Task 2:</strong> A bench is always in exactly one of two states: <em>free</em> or <em>busy</em> — that immediately suggests maintaining two priority queues. <strong>Task 3:</strong> Any read-check-write split across an <code>await</code> allows other coroutines to interleave between the check and the write.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tier 2 — Data structures &amp; edge-case mechanics</div><div class="lz-nsub"><strong>Task 1:</strong> Compute <code>p_q2_eff = p_on_time * p_q2_fast + (1 - p_on_time) * p_q2_slow</code>, then multiply <code>p_oa * p_q1 * p_q2_eff * p_comm</code>. In NumPy, draw boolean masks with <code>rng.random(10_000)</code> and use <code>np.where(q1_fast, p_q2_fast, p_q2_slow)</code>. <strong>Task 2:</strong> Store <code>(weight, id)</code> in <code>free_benches</code> and <code>(free_time, weight, id)</code> in <code>busy_benches</code>. Maintain a monotonic <code>current_time = max(current_time, arrival)</code>. If <code>free_benches</code> is empty, jump <code>current_time = max(current_time, busy_benches[0].free_time)</code> and <code>while</code>-pop <em>every</em> bench with <code>free_time &lt;= current_time</code> into <code>free_benches</code>. <strong>Task 3:</strong> Chain promises per <code>labId</code> in a <code>Map</code> (<code>KeyedMutex</code>) so requests for the same lab run sequentially while different labs still run concurrently.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tier 3 — Implementation details &amp; verification</div><div class="lz-nsub"><strong>Node.js MinHeap:</strong> Implement a binary min-heap on an array with <code>push</code> (sift up via parent <code>(i - 1) &gt;&gt; 1</code>), <code>pop</code> (swap root with last, sift down comparing left <code>(i &lt;&lt; 1) + 1</code> and right <code>l + 1</code>), and <code>peek</code>, parameterized by a numeric comparator <code>(x, y) =&gt; ...</code>. <strong>Oracle test:</strong> Write a 15-line <code>O(n · m)</code> brute-force reference and compare it against your heap implementation on 200+ random small cases (<code>seed=42</code>) including <code>duration = 0</code>. <strong>KeyedMutex cleanup:</strong> Release in <code>finally</code> and delete the map key only when the current tail matches the stored tail so memory does not leak.</div></div></div>
</div>

<h3>5. Grading rubric (10 points total)</h3>
<p>Score yourself honestly after running every script. Reaching <strong>&gt;= 8/10</strong> with <code>7/7</code> Milestone 2 validator checks green means you have locked in Chapter 2's habits and are ready for Chapter 3's advanced algorithms.</p>

<table>
  <thead>
    <tr><th>Criterion</th><th>Max</th><th>What earns full credit</th><th>Common deduction</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Sprint gate math &amp; NumPy simulation</strong></td><td>2.0</td><td>Exact hand-verified formula matches 10,000-trial Monte Carlo (<code>seed=42</code>), ASCII chart renders, bottleneck sensitivity ranks top <code>E1–E6</code> lever, <code>OK 3/3</code> asserts pass.</td><td>Keeps arithmetic mean or forgets Q1→Q2 conditional weighting (-1.0 to -2.0).</td></tr>
    <tr><td><strong>2. Two-Min-Heap router (Python + Node.js)</strong></td><td>3.0</td><td>Both Python (<code>heapq</code>) and Node.js (custom <code>MinHeap</code>) pass <code>10/10</code> unit/hidden cases, <code>200+</code> random brute-force oracle trials, and finish <code>n=50,000, m=500</code> cleanly without TLE.</td><td>Pops only one busy bench on time-jump instead of a <code>while</code> batch release (-1.5); uses default JS <code>.sort()</code> (-1.0).</td></tr>
    <tr><td><strong>3. Async concurrency fix &amp; DB invariant</strong></td><td>1.5</td><td><code>BatchQuotaGuardFixed</code> approves strictly <code>3/20</code> on <code>LAB-A</code> and <code>3/10</code> on <code>LAB-B</code> with zero overbooking, cleans up lock keys in <code>finally</code>, and documents the multi-container SQL atomic <code>UPDATE</code>.</td><td>Uses one global lock blocking unrelated labs (-0.5); forgets <code>finally</code> release causing deadlock on error (-0.5).</td></tr>
    <tr><td><strong>4. Hand dry-run &amp; edge-case verification</strong></td><td>1.0</td><td>Complete step-by-step table for <code>H3_all_busy_chain</code> explaining why job 4 picks bench <code>1</code> instead of bench <code>0</code>, plus <code>duration = 0</code> and empty-input checks.</td><td>Skips hand trace and relies only on running tests (-1.0).</td></tr>
    <tr><td><strong>5. Milestone 2 kit (<code>7/7</code> automated gates)</strong></td><td>2.5</td><td>Real personal data for all 4 weeks on <code>/codelab</code>, <code>&gt;= 6</code> structured <code>E1–E6</code> entries (<code>&gt;= 2</code> graduated), 2 timestamped mock scorecards, official OA URLs only, <code>PASS: 7/7</code>.</td><td>Vague error rules ("be careful"), unblinded topics, missing timestamp evidence, or non-official URLs (-0.5 per failed gate).</td></tr>
  </tbody>
</table>

<h3>6. What if…? &amp; The adversary angle around coding rounds and OAs</h3>
<p>Before jumping into the reference solutions, stress-test your instincts against three realistic "what if" failures and two real-world security/integrity threats that catch students off guard:</p>
<ul>
  <li><strong>What if you hit minute 14 of a live round and realize your greedy/linear approach fails a simultaneous-release case like <code>H3_all_busy_chain</code>?</strong> Do not panic and patch three nested <code>if</code> statements on top of a broken loop. Apply the 4-step recovery from <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-3-cham-big-tech">Lesson 2.3</a> (<em>Stop → Name → Salvage → Pivot</em>): stop typing, state the exact counterexample aloud (<em>"At t = 6 both bench 0 and bench 1 free up; scanning by ID picks bench 0 instead of lighter bench 1"</em>), keep your input validation and helper signature, and pivot cleanly to two min-heaps.</li>
  <li><strong>What if your JavaScript interview does not allow third-party packages and asks a heap problem?</strong> In Python you import <code>heapq</code> in one line; in Node.js there is no standard library heap. Treat a 30-line <code>MinHeap</code> class as a standard utility you can write cleanly from memory — or ask the interviewer politely whether you may assume a <code>MinHeap</code> interface first while solving the core logic, then implement it in the last 5 minutes if they want to see it.</li>
  <li><strong>What if a recruiter sends a "coding test" that is not on HackerRank/CodeSignal, but a random ZIP or GitHub repo asking you to run <code>npm install</code> immediately?</strong> Pause and treat unknown repos as untrusted code. Look at the real <strong>Ultralytics PyPI supply-chain incident (12/2024)</strong> documented on <a href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">the official PyPI blog</a> (versions <code>8.3.41</code>, <code>8.3.42</code>, <code>8.3.45</code>, <code>8.3.46</code> compromised via a GitHub Actions workflow and PyPI token): malicious install scripts or hidden postinstall hooks can steal SSH keys, browser sessions, or cloud tokens the instant you run them on your daily laptop. Likewise, <code>notes.example</code>'s real <strong>02/05/2026</strong> incident — where local dev/test ran against real R2 keys and polluted production with 64 test files — teaches the same operational rule: always inspect <code>package.json</code> scripts first and run unknown repos inside a disposable container with zero personal credentials mounted.</li>
  <li><strong>What about hidden AI overlays or leaked OA answer banks?</strong> Beyond violating company honesty policies and risking permanent hiring bans, cheating tools destroy the exact skill you are building for the multi-year ladder. On official platforms like <a href="https://support.hackerrank.com/" target="_blank" rel="noopener">HackerRank</a> and <a href="https://codesignal.com/" target="_blank" rel="noopener">CodeSignal</a>, employers can enable proctoring, playback review, and similarity checks. Use AI <em>honestly during practice</em> — ask it to generate tricky edge cases, review your finished code for P0 bugs, or act as a strict mock interviewer — never during an evaluated assessment.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Fixing an async race in memory and assuming it protects multiple production containers.</strong> <code>KeyedMutex</code> fixes the Node.js event-loop race inside <em>one</em> process, which is great for an in-process coding round. In production with two backend containers behind nginx, each container has its own separate <code>Map</code>. Just as <code>notes.example</code>'s <strong>23/01–26/01/2026</strong> deploy race and <strong>11–12/03/2026</strong> desktop release race proved that local coordination fails when two actors run simultaneously, multi-instance quota enforcement must move into PostgreSQL (<code>UPDATE lab_quotas SET used = used + 1 WHERE lab_id = $1 AND used &lt; max_slots RETURNING used</code>) or an atomic Redis Lua/<code>DECR</code> script.</p></div>

<h3>How companies actually do this</h3>
<p>On real big-tech hiring loops described on official career portals (<a href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">Amazon SDE II Interview Prep</a>, <a href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">Google How We Hire</a>, <a href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">Meta SWE Onsite Prep</a>), interviewers write structured evidence right after the session rather than grading solely on whether code compiles on the first try. Four engineering habits from this lab map straight to what interviewers record: (1) spotting when a naive algorithm will TLE at <code>n = 50,000</code> before typing it; (2) separating invariants cleanly — like keeping <code>free</code> and <code>busy</code> heaps distinct so simultaneous releases cannot corrupt tie-breaking; (3) tracing a non-trivial edge case line by line without waiting for a hidden judge; and (4) naming production boundaries honestly, such as distinguishing a single-process lock from a database-level atomic constraint. Even when an incident happens in production — as in <a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">GitLab.com's 31/01/2017 database outage postmortem</a> — teams value engineers who diagnose systematically, verify with evidence, and add automated guardrails (like your Milestone 2 validator and oracle tests) so the same mistake does not repeat.</p>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / OJT] "Why did the starter router pass 3/3 sample tests yet fail H1 and H3?"</strong>
    <br><em>Short model answer:</em> "The sample weights were all single digits, hiding the lexical string comparison bug where <code>'10' &lt; '2'</code>. And none of the samples forced two benches with different weights to become free at the exact same future timestamp while all benches were busy, which exposed the single-ID scan bug."
    <br><em>Likely 'why' follow-up:</em> "How would you design your own test cases in a 40-minute round when you cannot see the hidden suite?" — Mention boundary dimensions: empty/single input, multi-digit numbers, exact ties on timestamps and weights, zero durations, and a stress case at max constraints.
    <br><em>Common mistake:</em> Saying "I just ran it and got lucky" or blaming the sample tests for being unfair.</li>
  <li><strong>[Fresher / New Grad] "In JavaScript there is no built-in priority queue. Why not just re-sort the array each step?"</strong>
    <br><em>Short model answer:</em> "Re-sorting <code>m</code> benches for each of <code>n</code> jobs costs <code>O(n · m log m)</code>, which blows past time limits when <code>n = 50,000</code> and <code>m = 500</code>. Maintaining two binary min-heaps costs <code>O((n + m) log m)</code> total — under ~50 ms in our local benchmark — and a minimal binary heap takes about 35 lines to write cleanly."
    <br><em>Likely 'why' follow-up:</em> "Why is the total number of pops from <code>busy</code> bounded by <code>n</code> even though there is a <code>while</code> loop inside the <code>for</code> loop?" — Amortized analysis: each job pushes at most one entry into <code>busy</code>, so across the entire run the <code>while</code> loop pops at most <code>n</code> times total.
    <br><em>Common mistake:</em> Multiplying the <code>for</code> and <code>while</code> loops naively and claiming the two-heap solution is <code>O(n² log m)</code>.</li>
  <li><strong>[1–2 years experience] "Node.js is single-threaded — how did 20 parallel calls to <code>BatchQuotaGuardBuggy</code> all succeed when <code>maxSlots</code> was 3?"</strong>
    <br><em>Short model answer:</em> "Single-threaded JavaScript execution is only atomic between synchronous statements. The moment <code>reserve()</code> hits <code>await</code>, it yields control back to the event loop; the other 19 calls run their synchronous prefix, all read <code>cur = 0 &lt; 3</code>, and all pass the guard before the first write completes — a classic TOCTOU race."
    <br><em>Likely 'why' follow-up:</em> "Your <code>KeyedMutex</code> fixes it in one process. What happens when we deploy two Express replicas?" — Explain that in-memory locks are process-local, so multi-container safety requires an atomic conditional <code>UPDATE</code> in PostgreSQL or a distributed atomic counter/lease in Redis.
    <br><em>Common mistake:</em> Claiming "Node.js cannot have race conditions because it has no threads" or wrapping the entire server in one global mutex that stalls unrelated labs.</li>
  <li><strong>[3+ years experience] "Walk me through how you prevent recurring blind spots across your engineering team — or in your own interview prep."</strong>
    <br><em>Short model answer:</em> "Rather than telling people to 'be more careful', I classify failures into root-cause buckets (like <code>E1–E6</code>), measure which bucket dominates via Pareto counts, attach an explicit guardrail rule to each failure, and require verified clean runs before closing it — the same principle behind automated CI smoke tests after <code>notes.example</code>'s 22/01 and 10/03/2026 deploy incidents."
    <br><em>Likely 'why' follow-up:</em> "How do you avoid memorizing solutions instead of fixing the underlying pattern weakness?" — Require a <em>same-pattern-new-skin</em> problem for recognition errors (<code>E2</code>) and blind-topic timed sessions so you prove transfer, not recall.
    <br><em>Common mistake:</em> Giving a purely generic answer ("I do more practice") with no measurable feedback loop or closure criteria.</li>
</ol>

<h3>🛠 Course Project Milestone 2 — Coding Error Log (E1–E6) &amp; 4-Week Timed Sprint Kit</h3>
<p>Milestone 2 builds directly on top of your Milestone 1 folder from <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-8-lab">Lesson 1.8</a> and feeds straight into the scored coding mock in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-1-mock-coding">Lesson 11.1</a> and the five final mock loops in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-2-nam-buoi">Lesson 12.2</a>. Your Milestone 2 folder (<code>big-tech-kit/milestone-2/</code>) has four clear layers:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 4 · Automated Gate</span><span class="lz-v"><code>06-milestone2-validator.mjs</code> checks 7 hard gates: Milestone 1 link, 4 blind-timed weeks on <code>/codelab</code>, <code>E1–E6</code> log + graduation rule, 2-problem drill, Lesson 2.4 artifact, 2 timestamped 4-axis mocks, and official OA hygiene.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Mock Evidence</span><span class="lz-v">At least 2 pair-mock or recorded solo-mock scorecards scoring all 4 axes (<code>problemSolving</code>, <code>coding</code>, <code>communication</code>, <code>verification</code>) with minute-second timestamps (e.g. <code>14:50</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Error Log E1–E6</span><span class="lz-v">At least 6 logged mistakes from blind <code>/codelab</code> sessions with concrete fix rules, <code>&gt;= 2</code> graduated problems (<code>cleanStreak &gt;= 2</code>), and <code>&gt;= 1</code> same-pattern-new-skin proof for <code>E2</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 1 · Code &amp; Sprint Proof</span><span class="lz-v">Saved outputs of <code>03-solution-sprint-sim.py</code> (bottleneck sensitivity), green <code>OK 10/10</code> + Oracle runs for <code>04</code>/<code>05</code>, and your <code>H3_all_busy_chain</code> hand trace.</span></div>
</div>

<p>Match Milestone 2 to the exact capstone track you registered in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-2-lab">Milestone 0</a>:</p>
<table>
  <thead>
    <tr><th>Capstone track</th><th>What Milestone 2 emphasizes for this track</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Track A — Backend / Fullstack New Grad</strong></td><td>Complete the two-problem timed drill and LabFlow Two-Min-Heap router in both Node.js and Python; choose <code>concurrency</code> or <code>code_review</code> (P0 IDOR + atomic quota update) as your Lesson 2.4 artifact; pair with <a href="/roadmap/backend">Backend Roadmap</a> and <a href="/roadmap/dsa">DSA Roadmap</a>.</td></tr>
    <tr><td><strong>Track B — DevOps / SRE / Cloud</strong></td><td>Emphasize <code>debugging</code> an unfamiliar codebase and <code>concurrency</code> (relating single-process locks vs multi-container deploy/release races from <code>notes.example</code>); keep clean Python scripting speed for automation rounds; pair with <a href="/roadmap/devops">DevOps Roadmap</a> and future course <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>.</td></tr>
    <tr><td><strong>Track C — AI / ML Engineer (Product)</strong></td><td>Focus on Python <code>heapq</code> + clean NumPy vectorization in Task 1 (<code>np.where</code>, Monte Carlo reproducibility with <code>default_rng(42)</code>) and choose <code>debugging</code> or <code>pair_programming</code> on quota/router logic similar to <code>notes.example</code>'s multi-provider LLM gateway; pair with <a href="/roadmap/ai-engineer">AI Engineer Roadmap</a> and future course <a href="/courses/mlops-llmops">MLOps &amp; LLMOps</a>.</td></tr>
    <tr><td><strong>Track D — Remote / Moving Abroad</strong></td><td>Run both mock reviews in English with explicit timestamped notes on clarifying questions and mid-round pivot phrases (preparing early for Chapter 8), and verify OA rules exclusively from international official portals (<a href="https://support.hackerrank.com/" target="_blank" rel="noopener">HackerRank Support</a>, <a href="https://codesignal.com/" target="_blank" rel="noopener">CodeSignal</a>).</td></tr>
    <tr><td><strong>Track E — Self-chosen topic</strong></td><td>Apply all 7 automated validator checks to your own 4-week <code>/codelab</code> sprint, error log, and one non-algorithmic artifact drawn from your chosen domain.</td></tr>
  </tbody>
</table>

<p><strong>Run the Milestone 2 automated validator (<code>chay/pvbt-2-6-lab/06-milestone2-validator.mjs</code>):</strong> Replace <code>validSample</code> with your real Milestone 2 JSON data and run until all 7/7 checks pass.</p>

<pre><code class="language-javascript"><span class="tok-comment">// 06-milestone2-validator.mjs — 7-gate automated validator for Milestone 2</span>
<span class="tok-comment">// Milestone 2: E1-E6 Error Log + 4-week blind /codelab sprint + 2 scored mocks</span>
<span class="tok-comment">// Run: node chay/pvbt-2-6-lab/06-milestone2-validator.mjs</span>

const VALID_TRACKS = new Set(['A', 'B', 'C', 'D', 'E']);
const VALID_ERR_CODES = new Set(['E1', 'E2', 'E3', 'E4', 'E5', 'E6']);
const VALID_OTHER_FORMATS = new Set(['debugging', 'code_review', 'concurrency', 'pair_programming']);
const VAGUE_RULES = ['be careful', 'try harder', 'practice more', 'can than hon', 'co gang hon'];
const OFFICIAL_OA_HOSTS = new Set([
  'support.hackerrank.com', 'www.hackerrank.com', 'codesignal.com',
  'www.amazon.jobs', 'www.google.com', 'careers.microsoft.com',
  'www.metacareers.com', 'careers.shopee.sg', 'careers.shopee.vn', 'www.grab.careers',
]);

export function validateMilestone2(kit) {
  const issues = [];
  let passedChecks = 0;

  <span class="tok-comment">// Gate 1: Milestone 1 link &amp; valid track</span>
  const c1 = [];
  if (!kit.linkedMilestone1 || typeof kit.linkedMilestone1 !== 'string') c1.push('thieu lien ket linkedMilestone1');
  if (!VALID_TRACKS.has(kit.track)) c1.push(&#96;nhanh track khong hop le: &#36;{kit.track}&#96;);
  if (c1.length === 0) passedChecks++; else issues.push(...c1.map((x) =&gt; &#96;[Chot 1] &#36;{x}&#96;));

  <span class="tok-comment">// Gate 2: 4 weeks of blind timed sessions on /codelab</span>
  const c2 = [];
  const weeks = Array.isArray(kit.weeks) ? kit.weeks : [];
  if (weeks.length !== 4) c2.push(&#96;can du 4 tuan luyen, dang co &#36;{weeks.length}&#96;);
  weeks.forEach((w, idx) =&gt; {
    const sessions = Array.isArray(w.timedSessions) ? w.timedSessions : [];
    if (sessions.length &lt; 2) c2.push(&#96;Tuan &#36;{idx + 1}: can &gt;= 2 phien bam gio mu&#96;);
    for (const s of sessions) {
      if (!s.blindTopic) c2.push(&#96;Tuan &#36;{idx + 1} (&#36;{s.problemId}): phai tat nhan chu de (blindTopic: true)&#96;);
      if (!(s.minutes &gt;= 10 &amp;&amp; s.minutes &lt;= 60)) c2.push(&#96;Tuan &#36;{idx + 1} (&#36;{s.problemId}): so phut khong hop ly (&#36;{s.minutes})&#96;);
    }
  });
  if (c2.length === 0) passedChecks++; else issues.push(...c2.map((x) =&gt; &#96;[Chot 2] &#36;{x}&#96;));

  <span class="tok-comment">// Gate 3: E1-E6 error log, concrete fix rules, graduation streak &gt;= 2, E2 new-skin proof</span>
  const c3 = [];
  const logs = Array.isArray(kit.errorLog) ? kit.errorLog : [];
  if (logs.length &lt; 6) c3.push(&#96;so loi can &gt;= 6 muc da ghi, dang co &#36;{logs.length}&#96;);
  let graduated = 0;
  let hasE2NewSkin = false;
  for (const e of logs) {
    if (!VALID_ERR_CODES.has(e.code)) c3.push(&#96;ma loi khong hop le (&#36;{e.problemId}): &#36;{e.code}&#96;);
    const ruleLow = String(e.fixRule ?? '').toLowerCase();
    if (ruleLow.length &lt; 15 || VAGUE_RULES.some((v) =&gt; ruleLow.includes(v))) {
      c3.push(&#96;luat sua qua mo ho (&#36;{e.problemId}): "&#36;{e.fixRule}"&#96;);
    }
    if ((e.cleanStreak ?? 0) &gt;= 2) graduated++;
    if (e.code === 'E2' &amp;&amp; e.samePatternNewSkinId) hasE2NewSkin = true;
  }
  if (graduated &lt; 2) c3.push(&#96;can &gt;= 2 bai dat Luat Tot nghiep (cleanStreak &gt;= 2), dang co &#36;{graduated}&#96;);
  if (!hasE2NewSkin) c3.push('can it nhat 1 muc loi E2 co bai cung mau khac vo (samePatternNewSkinId)');
  if (c3.length === 0) passedChecks++; else issues.push(...c3.map((x) =&gt; &#96;[Chot 3] &#36;{x}&#96;));

  <span class="tok-comment">// Gate 4: 2-problem 37-min working drill (Q1 &lt;= 18m, Q1+Q2 &lt;= 37m, &gt;= 3 edge cases, dry-run)</span>
  const c4 = [];
  const d2 = kit.twoProblemDrill ?? {};
  if (!(d2.q1Minutes &gt; 0 &amp;&amp; d2.q1Minutes &lt;= 18)) c4.push(&#96;Q1 phai &lt;= 18 phut, dang &#36;{d2.q1Minutes}&#96;);
  if (!(d2.q2Minutes &gt; 0 &amp;&amp; d2.q1Minutes + d2.q2Minutes &lt;= 37)) {
    c4.push(&#96;tong Q1+Q2 phai &lt;= 37 phut lam viec, dang &#36;{(d2.q1Minutes ?? 0) + (d2.q2Minutes ?? 0)}&#96;);
  }
  if (!Array.isArray(d2.edgeCasesTested) || d2.edgeCasesTested.length &lt; 3) {
    c4.push('can &gt;= 3 test bien tu viet (edgeCasesTested)');
  }
  if (!d2.dryRunCompleted) c4.push('thieu bang tu do tay truoc khi chot (dryRunCompleted: true)');
  if (c4.length === 0) passedChecks++; else issues.push(...c4.map((x) =&gt; &#96;[Chot 4] &#36;{x}&#96;));

  <span class="tok-comment">// Gate 5: Lesson 2.4 non-algorithmic artifact</span>
  const c5 = [];
  const ofd = kit.otherFormatDrill ?? {};
  if (!VALID_OTHER_FORMATS.has(ofd.format)) c5.push(&#96;format Bai 2.4 khong hop le: &#36;{ofd.format}&#96;);
  if (!ofd.evidenceFile || String(ofd.evidenceFile).length &lt; 5) c5.push('thieu tep bang chung evidenceFile');
  if (!ofd.p0FindingOrInvariant || String(ofd.p0FindingOrInvariant).length &lt; 15) {
    c5.push('thieu mo ta loi P0 hoac bat bien dong thoi (p0FindingOrInvariant)');
  }
  if (c5.length === 0) passedChecks++; else issues.push(...c5.map((x) =&gt; &#96;[Chot 5] &#36;{x}&#96;));

  <span class="tok-comment">// Gate 6: &gt;= 2 mocks with all 4 signal axes (1..4) &amp; mm:ss timestamped evidence</span>
  const c6 = [];
  const mocks = Array.isArray(kit.mockReviews) ? kit.mockReviews : [];
  if (mocks.length &lt; 2) c6.push(&#96;can &gt;= 2 phien mock co cham diem, dang co &#36;{mocks.length}&#96;);
  mocks.forEach((m, i) =&gt; {
    const s = m.scores ?? {};
    for (const ax of ['problemSolving', 'coding', 'communication', 'verification']) {
      if (!(s[ax] &gt;= 1 &amp;&amp; s[ax] &lt;= 4)) c6.push(&#96;Mock &#36;{i + 1}: diem &#36;{ax} phai trong 1..4&#96;);
    }
    if (!m.timestampedEvidence || !/&#92;d{1,2}:&#92;d{2}/.test(m.timestampedEvidence)) {
      c6.push(&#96;Mock &#36;{i + 1}: bang chung phai ghi moc phut (vd 14:20)&#96;);
    }
  });
  if (c6.length === 0) passedChecks++; else issues.push(...c6.map((x) =&gt; &#96;[Chot 6] &#36;{x}&#96;));

  <span class="tok-comment">// Gate 7: OA integrity &amp; official rule URLs only</span>
  const c7 = [];
  const hy = kit.integrity ?? {};
  if (hy.noCheatToolsUsed !== true || hy.sandboxedUnknownRepos !== true) {
    c7.push('phai xac nhan khong dung cong cu gian lan va luon co lap repo la');
  }
  const urls = Array.isArray(hy.officialOaRuleUrls) ? hy.officialOaRuleUrls : [];
  if (urls.length &lt; 1) c7.push('can &gt;= 1 URL chinh thuc kiem quy dinh OA');
  for (const u of urls) {
    try {
      const host = new URL(u).hostname;
      if (!OFFICIAL_OA_HOSTS.has(host)) c7.push(&#96;URL khong thuoc danh sach cong chinh thuc: &#36;{u}&#96;);
    } catch {
      c7.push(&#96;URL hong dinh dang: &#36;{u}&#96;);
    }
  }
  if (c7.length === 0) passedChecks++; else issues.push(...c7.map((x) =&gt; &#96;[Chot 7] &#36;{x}&#96;));

  return { ok: issues.length === 0, passedChecks, totalChecks: 7, issues };
}</code></pre>

<div class="out">=== BROKEN SAMPLE ===
FAIL: 24 issue(s) found (0/7 checks passed):
  - [Chot 1] thieu lien ket linkedMilestone1
  - [Chot 1] nhanh track khong hop le: Z
  - [Chot 2] can du 4 tuan luyen, dang co 1
  - [Chot 2] Tuan 1: can &gt;= 2 phien bam gio mu
  - [Chot 2] Tuan 1 (CL-01): phai tat nhan chu de (blindTopic: true)
  - [Chot 2] Tuan 1 (CL-01): so phut khong hop ly (5)
  - [Chot 3] so loi can &gt;= 6 muc da ghi, dang co 1
  - [Chot 3] ma loi khong hop le (CL-01): E9
  - [Chot 3] luat sua qua mo ho (CL-01): "be careful"
  - [Chot 3] can &gt;= 2 bai dat Luat Tot nghiep (cleanStreak &gt;= 2), dang co 0
  - [Chot 3] can it nhat 1 muc loi E2 co bai cung mau khac vo (samePatternNewSkinId)
  - [Chot 4] Q1 phai &lt;= 18 phut, dang 26
  - [Chot 4] tong Q1+Q2 phai &lt;= 37 phut lam viec, dang 46
  - [Chot 4] can &gt;= 3 test bien tu viet (edgeCasesTested)
  - [Chot 4] thieu bang tu do tay truoc khi chot (dryRunCompleted: true)
  - [Chot 5] format Bai 2.4 khong hop le: slides
  - [Chot 5] thieu tep bang chung evidenceFile
  - [Chot 5] thieu mo ta loi P0 hoac bat bien dong thoi (p0FindingOrInvariant)
  - [Chot 6] can &gt;= 2 phien mock co cham diem, dang co 1
  - [Chot 6] Mock 1: diem problemSolving phai trong 1..4
  - [Chot 6] Mock 1: diem verification phai trong 1..4
  - [Chot 6] Mock 1: bang chung phai ghi moc phut (vd 14:20)
  - [Chot 7] phai xac nhan khong dung cong cu gian lan va luon co lap repo la
  - [Chot 7] URL khong thuoc danh sach cong chinh thuc: https://leaked-oa-forum.example/answers

=== VALID SAMPLE ===
PASS: 7/7 checks passed — Milestone 2 kit is verified and ready for Chapter 3.</div>

<div class="callout ok"><p><strong>🎯 Milestone 2 done when:</strong> (1) Your <code>big-tech-kit/milestone-2/</code> folder contains your real 4-week blind <code>/codelab</code> log, <code>E1–E6</code> error ledger, two-problem drill notes, Lesson 2.4 artifact, and 2 timestamped mock scorecards; (2) running <code>node chay/pvbt-2-6-lab/06-milestone2-validator.mjs</code> against your own JSON prints <code>PASS: 7/7 checks passed</code>; and (3) your commit/tag is pushed to your personal prep repo.</p></div>

<h3>✅ Reference solutions (read only after attempting)</h3>
<p><strong>Part 1 — Exact gate math, Q1→Q2 coupling, and bottleneck sensitivity (<code>03-solution-sprint-sim.py</code>):</strong> First check the math by hand for <code>A_Random_Grind</code>. In plain words: if Q1 finishes within 18 minutes 45% of the time (giving a 48% chance on Q2) and spills past 18 minutes 55% of the time (dropping Q2 to 12%), then your effective Q2 pass probability is the weighted average <code>P(Q2 | Q1) = 0.45 × 0.48 + 0.55 × 0.12 = 0.216 + 0.066 = 0.2820</code>. Chaining all four gates gives <code>P_loop = p_oa × p_q1 × P(Q2 | Q1) × p_comm = 0.65 × 0.70 × 0.2820 × 0.25 = 0.0320775 ≈ 3.21%</code> — over <strong>15× lower</strong> than the starter's deceptive 51.2% mean! Now verify that exact formula against 10,000 synthetic loops in NumPy:</p>

<pre><code class="language-python"><span class="tok-comment"># 03-solution-sprint-sim.py — Reference solution for Task 1 (Python + NumPy)</span>
<span class="tok-comment"># NOTE: All parameters are a SYNTHETIC TEACHING MODEL (seed=42), not real company data.</span>
<span class="tok-comment"># Run: .venv/bin/python chay/pvbt-2-6-lab/03-solution-sprint-sim.py</span>

import numpy as np

np.set_printoptions(precision=4, suppress=True)

PROFILES = {
    "A_Random_Grind": {
        "p_oa": 0.65, "p_q1": 0.70,
        "p_q2_fast": 0.48, "p_q2_slow": 0.12,
        "p_q1_on_time": 0.45, "p_comm": 0.25,
    },
    "B_Timed_No_Log": {
        "p_oa": 0.78, "p_q1": 0.80,
        "p_q2_fast": 0.65, "p_q2_slow": 0.22,
        "p_q1_on_time": 0.70, "p_comm": 0.55,
    },
    "C_Ch2_System": {
        "p_oa": 0.88, "p_q1": 0.90,
        "p_q2_fast": 0.82, "p_q2_slow": 0.35,
        "p_q1_on_time": 0.88, "p_comm": 0.88,
    },
}


def exact_loop_pass_prob(p: dict[str, float]) -&gt; tuple[float, float]:
    p_q2_eff = p["p_q1_on_time"] * p["p_q2_fast"] + (1.0 - p["p_q1_on_time"]) * p["p_q2_slow"]
    p_loop = p["p_oa"] * p["p_q1"] * p_q2_eff * p["p_comm"]
    return p_q2_eff, p_loop


def simulate_loops(p: dict[str, float], n_trials: int, rng: np.random.Generator) -&gt; dict[str, float]:
    oa_ok = rng.random(n_trials) &lt; p["p_oa"]
    q1_ok = rng.random(n_trials) &lt; p["p_q1"]
    q1_fast = rng.random(n_trials) &lt; p["p_q1_on_time"]
    q2_prob = np.where(q1_fast, p["p_q2_fast"], p["p_q2_slow"])
    q2_ok = rng.random(n_trials) &lt; q2_prob
    comm_ok = rng.random(n_trials) &lt; p["p_comm"]
    all_ok = oa_ok &amp; q1_ok &amp; q2_ok &amp; comm_ok
    fail_comm_only = oa_ok &amp; q1_ok &amp; q2_ok &amp; (~comm_ok)
    return {"pass_rate": float(np.mean(all_ok)), "silent_tragedy": float(np.mean(fail_comm_only))}


def ascii_bar(rate: float, width: int = 30) -&gt; str:
    filled = int(round(rate * width))
    return "#" * filled + "." * (width - filled)


def main() -&gt; None:
    a = PROFILES["A_Random_Grind"]
    q2_a, loop_a = exact_loop_pass_prob(a)
    print("=== 1. KIEM CHUNG TINH TAY (A_Random_Grind) ===")
    print(f"p_q2_eff = 0.45*0.48 + 0.55*0.12 = {q2_a:.4f}")
    print(f"P_loop   = 0.65 * 0.70 * {q2_a:.4f} * 0.25 = {loop_a:.4f} ({loop_a * 100:.2f}%)")

    rng = np.random.default_rng(42)
    n_trials = 10_000
    print(f"&#92;n=== 2. MO PHONG MONTE CARLO ({n_trials} vong, seed=42, du lieu tong hop) ===")
    for name, prof in PROFILES.items():
        q2_eff, exact = exact_loop_pass_prob(prof)
        mc = simulate_loops(prof, n_trials, rng)
        bar = ascii_bar(mc["pass_rate"])
        print(
            f"{name:15s} | exact={exact * 100:5.2f}% | MC={mc['pass_rate'] * 100:5.2f}% "
            f"| [{bar}] | code_ok_but_comm_fail={mc['silent_tragedy'] * 100:5.2f}%"
        )

    print("&#92;n=== 3. DO NHAY CO CHAI (+0.15 tung cua ai cho B_Timed_No_Log) ===")
    base = PROFILES["B_Timed_No_Log"]
    _, base_p = exact_loop_pass_prob(base)
    deltas = []
    for key, label in [
        ("p_oa", "OA + partial credit (E1/E3)"),
        ("p_q1", "Q1 accuracy (E2/E4)"),
        ("p_q1_on_time", "Q1 &lt;= 18m pacing (E5)"),
        ("p_q2_fast", "Q2 medium/hard (E2)"),
        ("p_comm", "Comm + dry-run test (E3/E6)"),
    ]:
        mod = dict(base)
        mod[key] = min(0.99, mod[key] + 0.15)
        _, new_p = exact_loop_pass_prob(mod)
        deltas.append((new_p - base_p, label, base[key], mod[key], new_p))
    deltas.sort(reverse=True)
    for gain, label, old_v, new_v, new_p in deltas:
        print(f"  {label:30s}: {old_v:.2f}-&gt;{new_v:.2f} =&gt; P_loop={new_p * 100:5.2f}% (+{gain * 100:4.2f} pp)")

    assert abs(q2_a - 0.2820) &lt; 1e-9
    assert abs(loop_a - 0.0320775) &lt; 1e-9
    assert deltas[0][1] == "Comm + dry-run test (E3/E6)"
    print("&#92;nOK 3/3 (exact math + bottleneck ranking verified)")


if __name__ == "__main__":
    main()</code></pre>

<div class="out">=== 1. KIEM CHUNG TINH TAY (A_Random_Grind) ===
p_q2_eff = 0.45*0.48 + 0.55*0.12 = 0.2820
P_loop   = 0.65 * 0.70 * 0.2820 * 0.25 = 0.0321 (3.21%)

=== 2. MO PHONG MONTE CARLO (10000 vong, seed=42, du lieu tong hop) ===
A_Random_Grind  | exact= 3.21% | MC= 2.95% | [#.............................] | code_ok_but_comm_fail= 9.90%
B_Timed_No_Log  | exact=17.88% | MC=18.27% | [#####.........................] | code_ok_but_comm_fail=14.32%
C_Ch2_System    | exact=53.22% | MC=52.86% | [################..............] | code_ok_but_comm_fail= 7.59%

=== 3. DO NHAY CO CHAI (+0.15 tung cua ai cho B_Timed_No_Log) ===
  Comm + dry-run test (E3/E6)   : 0.55-&gt;0.70 =&gt; P_loop=22.76% (+4.88 pp)
  Q2 medium/hard (E2)           : 0.65-&gt;0.80 =&gt; P_loop=21.48% (+3.60 pp)
  OA + partial credit (E1/E3)   : 0.78-&gt;0.93 =&gt; P_loop=21.32% (+3.44 pp)
  Q1 accuracy (E2/E4)           : 0.80-&gt;0.95 =&gt; P_loop=21.23% (+3.35 pp)
  Q1 &lt;= 18m pacing (E5)         : 0.70-&gt;0.85 =&gt; P_loop=20.09% (+2.21 pp)

OK 3/3 (exact math + bottleneck ranking verified)</div>

<p>Look at the sensitivity ranking for <code>B_Timed_No_Log</code>: lifting Communication + dry-run verification (<code>E3/E6</code>) by <code>+0.15</code> yields the single highest return (<code>+4.88 pp</code>), beating even grinding harder Q2 algorithms (<code>+3.60 pp</code>), because <code>14.32%</code> of simulated rounds already solved both problems yet failed silently on communication/testing.</p>

<p><strong>Part 2 — Hand dry-run trace of <code>H3_all_busy_chain</code> (Task 4):</strong> Trace <code>weights = [5, 2, 9]</code> (bench 0 has weight 5, bench 1 has weight 2, bench 2 has weight 9) and <code>durations = [5, 5, 5, 1, 1]</code> before reading the Python/JS code:</p>
<table>
  <thead>
    <tr><th>Job <code>i</code> (arrival)</th><th><code>curTime</code> before</th><th>Clock jump?</th><th>Released into <code>free</code></th><th>Picked <code>(w, id)</code></th><th>New <code>busy</code> state <code>(freeAt, w, id)</code></th></tr>
  </thead>
  <tbody>
    <tr><td>0 (t=0, d=5)</td><td>0</td><td>No</td><td>initial: (2,1), (5,0), (9,2)</td><td><strong>(2, 1)</strong> → id <code>1</code></td><td>[(5,2,1)]</td></tr>
    <tr><td>1 (t=1, d=5)</td><td>1</td><td>No</td><td>none</td><td><strong>(5, 0)</strong> → id <code>0</code></td><td>[(5,2,1), (6,5,0)]</td></tr>
    <tr><td>2 (t=2, d=5)</td><td>2</td><td>No</td><td>none</td><td><strong>(9, 2)</strong> → id <code>2</code></td><td>[(5,2,1), (6,5,0), (7,9,2)]</td></tr>
    <tr><td>3 (t=3, d=1)</td><td>3</td><td>Yes → <strong>5</strong></td><td>(2, 1)</td><td><strong>(2, 1)</strong> → id <code>1</code></td><td>[(6,2,1), (6,5,0), (7,9,2)]</td></tr>
    <tr><td>4 (t=4, d=1)</td><td>5</td><td>Yes → <strong>6</strong></td><td><strong>BOTH (2,1) &amp; (5,0)</strong></td><td><strong>(2, 1)</strong> → id <code>1</code></td><td>[(7,2,1), (7,9,2)] &amp; free=[(5,0)]</td></tr>
  </tbody>
</table>
<p>Notice Job 4: both bench <code>0</code> (weight 5) and bench <code>1</code> (weight 2) finish at <code>t = 6</code>. A buggy single-scan loop stops at bench <code>0</code> and outputs <code>[1, 0, 2, 1, 0]</code>; batch-releasing into <code>free</code> with a <code>while</code> loop guarantees bench <code>1</code> wins and outputs <code>[1, 0, 2, 1, 1]</code>.</p>

<p><strong>Part 3 — LabFlow Two-Min-Heap Router in Python (<code>04-solution-router.py</code>):</strong></p>

<pre><code class="language-python"><span class="tok-comment"># 04-solution-router.py — Reference solution for Task 2 (Python 3.11+)</span>
<span class="tok-comment"># Two Min-Heaps: O((n + m) log m) time, O(m) auxiliary space.</span>
<span class="tok-comment"># Run: .venv/bin/python chay/pvbt-2-6-lab/04-solution-router.py</span>

import heapq
import random
import time


def route_calibration_jobs(weights: list[int], durations: list[int]) -&gt; list[int]:
    if not weights:
        raise ValueError("weights must not be empty")
    if not durations:
        return []

    free_benches = [(w, idx) for idx, w in enumerate(weights)]
    heapq.heapify(free_benches)
    busy_benches: list[tuple[int, int, int]] = []

    ans = [0] * len(durations)
    current_time = 0

    for arrival, dur in enumerate(durations):
        if dur &lt; 0:
            raise ValueError("duration must be non-negative")
        if arrival &gt; current_time:
            current_time = arrival

        <span class="tok-comment"># Jump clock forward if all benches are busy</span>
        if not free_benches and busy_benches[0][0] &gt; current_time:
            current_time = busy_benches[0][0]

        <span class="tok-comment"># Batch-release EVERY bench free at or before current_time</span>
        while busy_benches and busy_benches[0][0] &lt;= current_time:
            _, w, idx = heapq.heappop(busy_benches)
            heapq.heappush(free_benches, (w, idx))

        w, idx = heapq.heappop(free_benches)
        ans[arrival] = idx
        heapq.heappush(busy_benches, (current_time + dur, w, idx))

    return ans


def brute_force_oracle(weights: list[int], durations: list[int]) -&gt; list[int]:
    m = len(weights)
    busy_until = [0] * m
    ans = []
    cur_t = 0
    for arrival, dur in enumerate(durations):
        if arrival &gt; cur_t:
            cur_t = arrival
        avail = [i for i in range(m) if busy_until[i] &lt;= cur_t]
        if not avail:
            cur_t = min(busy_until)
            avail = [i for i in range(m) if busy_until[i] &lt;= cur_t]
        chosen = min(avail, key=lambda i: (weights[i], i))
        busy_until[chosen] = cur_t + dur
        ans.append(chosen)
    return ans


def main() -&gt; None:
    tests = [
        ("T1_basic", [3, 1, 2], [2, 2, 1], [1, 2, 1]),
        ("T2_reuse", [2, 5], [1, 1, 1], [0, 0, 0]),
        ("T3_tie_id", [4, 4], [2, 2], [0, 1]),
        ("T4_lexical_weight", [10, 2, 3], [2, 2], [1, 2]),
        ("T5_simultaneous_release", [5, 1], [4, 3, 2], [1, 0, 1]),
        ("T6_all_busy_chain", [5, 2, 9], [5, 5, 5, 1, 1], [1, 0, 2, 1, 1]),
        ("T7_zero_duration", [10, 2], [0, 0, 0], [1, 1, 1]),
        ("T8_single_bench", [7], [3, 2, 5, 1], [0, 0, 0, 0]),
        ("T9_empty_jobs", [3, 1], [], []),
        ("T10_queue_backlog", [3, 3, 2], [1, 2, 3, 2, 1, 2], [2, 2, 0, 2, 1, 2]),
    ]
    for name, w, d, want in tests:
        assert route_calibration_jobs(w, d) == want, name
    print(f"OK {len(tests)}/{len(tests)} (unit + hidden edge cases)")

    rng = random.Random(42)
    oracle_runs = 250
    for trial in range(oracle_runs):
        m = rng.randint(1, 12)
        n = rng.randint(0, 40)
        w = [rng.randint(1, 25) for _ in range(m)]
        d = [rng.randint(0, 12) for _ in range(n)]
        assert route_calibration_jobs(w, d) == brute_force_oracle(w, d), f"trial {trial}"
    print(f"Oracle {oracle_runs}/{oracle_runs} matched brute force")

    m_big, n_big = 500, 50_000
    w_big = [rng.randint(1, 1000) for _ in range(m_big)]
    d_big = [rng.randint(1, 300) for _ in range(n_big)]
    t0 = time.perf_counter()
    res_big = route_calibration_jobs(w_big, d_big)
    elapsed_ms = (time.perf_counter() - t0) * 1000.0
    print(
        f"Benchmark n={n_big}, m={m_big} -&gt; first5={res_big[:5]}, last={res_big[-1]} "
        f"in {elapsed_ms:.2f} ms (1 run, authoring machine)"
    )


if __name__ == "__main__":
    main()</code></pre>

<div class="out">OK 10/10 (unit + hidden edge cases)
Oracle 250/250 matched brute force
Benchmark n=50000, m=500 -&gt; first5=[0, 186, 196, 455, 284], last=40 in 49.08 ms (1 run, authoring machine)</div>

<p><strong>Part 4 — Node.js custom <code>MinHeap</code> + fixed <code>BatchQuotaGuardFixed</code> (<code>05-solution-router.mjs</code>):</strong> Notice how cleanly the binary min-heap fits in ~35 lines and how <code>KeyedMutex</code> serializes concurrent calls per <code>labId</code> without blocking unrelated labs:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 05-solution-router.mjs — Reference solution for Tasks 2 &amp; 3 (Node.js)</span>
<span class="tok-comment">// Run: node chay/pvbt-2-6-lab/05-solution-router.mjs</span>

import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

export class MinHeap {
  constructor(compare) { this.a = []; this.cmp = compare; }
  get size() { return this.a.length; }
  peek() { return this.a[0]; }
  push(val) {
    const a = this.a;
    a.push(val);
    let i = a.length - 1;
    while (i &gt; 0) {
      const p = (i - 1) &gt;&gt; 1;
      if (this.cmp(a[i], a[p]) &gt;= 0) break;
      [a[i], a[p]] = [a[p], a[i]];
      i = p;
    }
  }
  pop() {
    const a = this.a;
    if (a.length === 0) return undefined;
    const top = a[0];
    const last = a.pop();
    if (a.length &gt; 0) {
      a[0] = last;
      let i = 0;
      const n = a.length;
      while (true) {
        let best = i;
        const l = (i &lt;&lt; 1) + 1;
        const r = l + 1;
        if (l &lt; n &amp;&amp; this.cmp(a[l], a[best]) &lt; 0) best = l;
        if (r &lt; n &amp;&amp; this.cmp(a[r], a[best]) &lt; 0) best = r;
        if (best === i) break;
        [a[i], a[best]] = [a[best], a[i]];
        i = best;
      }
    }
    return top;
  }
}

export function routeCalibrationJobs(weights, durations) {
  if (weights.length === 0) throw new Error('weights must not be empty');
  if (durations.length === 0) return [];
  const free = new MinHeap((x, y) =&gt; (x[0] !== y[0] ? x[0] - y[0] : x[1] - y[1]));
  const busy = new MinHeap((x, y) =&gt; (x[0] !== y[0] ? x[0] - y[0] : x[1] !== y[1] ? x[1] - y[1] : x[2] - y[2]));
  for (let i = 0; i &lt; weights.length; i++) free.push([weights[i], i]);

  const ans = new Array(durations.length);
  let curTime = 0;
  for (let arrival = 0; arrival &lt; durations.length; arrival++) {
    const dur = durations[arrival];
    if (dur &lt; 0) throw new Error('duration must be non-negative');
    if (arrival &gt; curTime) curTime = arrival;
    if (free.size === 0 &amp;&amp; busy.peek()[0] &gt; curTime) curTime = busy.peek()[0];
    while (busy.size &gt; 0 &amp;&amp; busy.peek()[0] &lt;= curTime) {
      const [, w, id] = busy.pop();
      free.push([w, id]);
    }
    const [w, id] = free.pop();
    ans[arrival] = id;
    busy.push([curTime + dur, w, id]);
  }
  return ans;
}

export class BatchQuotaGuardFixed {
  constructor(maxSlots) {
    this.maxSlots = maxSlots;
    this.used = new Map();
    this.chains = new Map();
  }
  async _withKeyLock(key, fn) {
    const prev = this.chains.get(key) ?? Promise.resolve();
    let release;
    const next = new Promise((r) =&gt; { release = r; });
    const tail = prev.then(() =&gt; next);
    this.chains.set(key, tail);
    await prev;
    try {
      return await fn();
    } finally {
      release();
      if (this.chains.get(key) === tail) this.chains.delete(key);
    }
  }
  reserve(labId, delayMs = 2) {
    return this._withKeyLock(labId, async () =&gt; {
      const cur = this.used.get(labId) ?? 0;
      if (cur &gt;= this.maxSlots) return { ok: false, used: cur };
      await new Promise((r) =&gt; setTimeout(r, delayMs));
      this.used.set(labId, cur + 1);
      return { ok: true, used: cur + 1 };
    });
  }
}</code></pre>

<div class="out">OK 10/10 (Node.js Two-Min-Heap unit + hidden tests)
Oracle 200/200 matched brute force
Benchmark n=50000, m=500 -&gt; first5=[25, 242, 97, 291, 130], last=67 in 31.43 ms (1 run, authoring machine)
Concurrency OK: LAB-A approved=3/20, LAB-B approved=3/10 (maxSlots=3) in 10.89 ms</div>

<p><strong>Optional local analytics with <code>pandas</code> (for your own laptop):</strong> If you export your Milestone 2 error log to CSV, you can compute weekly Pareto counts in three lines of <code>pandas</code> <em>(this snippet is not executed in this lesson — the authoring machine does not install <code>pandas</code>; on your machine run <code>uv add pandas</code> or <code>pip install pandas</code>, and the counts will match the error-log logic from <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-5-ke-hoach-luyen">Lesson 2.5</a>)</em>:</p>

<pre><code class="language-python"><span class="tok-comment"># Run locally on your own machine after installing pandas (not executed on authoring machine)</span>
import pandas as pd

df = pd.read_csv("big-tech-kit/milestone-2/error-log.csv")
pareto = df.groupby("code").agg(count=("problemId", "count"), graduated=("cleanStreak", lambda s: (s &gt;= 2).sum()))
print(pareto.sort_values("count", ascending=False))</code></pre>

<h3>🚀 Stretch challenges</h3>
<ul>
  <li><strong>Add bench cooldowns to LabFlow:</strong> Extend <code>routeCalibrationJobs</code> so each bench needs an extra <code>cooldown</code> seconds after finishing a job before returning to <code>free</code> — and prove with a new oracle test that your Two-Min-Heap invariant still holds.</li>
  <li><strong>Add a per-provider circuit breaker:</strong> Inspired by <code>notes.example</code>'s LLM gateway (which rests a provider for 10 minutes after <code>401/403</code>), add a <code>disableBench(id, untilTime)</code> event to the router and handle the case where every bench is temporarily disabled.</li>
  <li><strong>Simulate a full 45-minute paired mock:</strong> Combine <code>04-solution-router.py</code> (or <code>05-solution-router.mjs</code>) with a friend acting as interviewer: take 35 minutes to solve + dry-run + test, 10 minutes to score all 4 axes with minute timestamps, and feed the scorecard into <code>06-milestone2-validator.mjs</code>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>.venv/bin/python chay/pvbt-2-6-lab/01-starter-sprint-sim.py</code> and <code>node chay/pvbt-2-6-lab/02-starter-router-debug.mjs</code> to observe the naive mean, the <code>Sample 3/3 | Hidden 0/4</code> split, and the <code>20/20</code> async overbooking.</li>
  <li>Run <code>.venv/bin/python chay/pvbt-2-6-lab/03-solution-sprint-sim.py</code>, then substitute your realistic estimates into <code>PROFILES["B_Timed_No_Log"]</code> to discover your personal top bottleneck lever.</li>
  <li>Implement or review <code>route_calibration_jobs</code> in <code>chay/pvbt-2-6-lab/04-solution-router.py</code> and <code>MinHeap</code> + <code>BatchQuotaGuardFixed</code> in <code>chay/pvbt-2-6-lab/05-solution-router.mjs</code>; add one extra hidden test where all jobs have <code>duration = 0</code> and <code>weights = [100, 20, 20]</code> and confirm it stays green.</li>
  <li>Copy <code>validSample</code> inside <code>chay/pvbt-2-6-lab/06-milestone2-validator.mjs</code>, replace every field with your real 4-week <code>/codelab</code> plan, <code>E1–E6</code> error ledger, and mock scorecards, and run the validator.</li>
</ol>
<p><strong>Done when:</strong> <code>03-solution-sprint-sim.py</code> prints <code>OK 3/3</code>, both <code>04-solution-router.py</code> and <code>05-solution-router.mjs</code> print <code>OK 10/10</code> + <code>Oracle</code> + <code>Concurrency OK</code>, and <code>06-milestone2-validator.mjs</code> prints <code>PASS: 7/7 checks passed</code> on your own Milestone 2 data. Next up: test your Chapter 2 mastery in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-7-quiz">Lesson 2.7 (Chapter 2 Quiz)</a> before starting <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-3-1-neu-da-hoc-mau">Chapter 3 (Advanced algorithms)</a> and concurrency coding in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-3-8-dong-thoi">Lesson 3.8</a>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Chained gate probability</span><span class="v">Multiplying independent pass probabilities across OA, Q1, Q2, and Communication/Verification instead of averaging them.</span></div>
  <div class="kv"><span class="k">Two-Min-Heap pattern</span><span class="v">Pairing a <code>free</code> heap and a <code>busy</code> heap to schedule resources by priority and release time in <code>O((n + m) log m)</code>.</span></div>
  <div class="kv"><span class="k">Batch release on time-jump</span><span class="v">Using a <code>while</code> loop to release every resource with <code>freeTime &lt;= currentTime</code> so tie-breaking stays exact.</span></div>
  <div class="kv"><span class="k">Differential oracle test</span><span class="v">Comparing an optimized algorithm against a simple brute-force reference across hundreds of randomized small inputs.</span></div>
  <div class="kv"><span class="k">TOCTOU async race</span><span class="v">Time-of-check to time-of-use bug where multiple concurrent calls pass a guard before the first <code>await</code> writes back state.</span></div>
  <div class="kv"><span class="k">KeyedMutex</span><span class="v">A per-key Promise chain that serializes async critical sections for the same resource ID inside one Node.js process.</span></div>
  <div class="kv"><span class="k">Milestone 2 validator</span><span class="v">An automated 7-gate script enforcing blind <code>/codelab</code> sprints, concrete <code>E1–E6</code> rules, timestamped mocks, and official OA sources.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Chaining Chapter 2's four gates multiplicatively exposes why coding in silence or overspending on Q1 collapses overall pass probability far below a naive average.</li>
  <li>Passing 3/3 tiny sample tests on an OA hides lexical sort bugs, <code>O(n · m)</code> timeouts, and simultaneous-release tie-break failures — always verify with edge tests and a brute-force oracle.</li>
  <li>Node.js candidates must be comfortable writing a compact 35-line binary <code>MinHeap</code> when JavaScript's standard library offers none, and must know the exact boundary between an in-process <code>KeyedMutex</code> and a multi-container PostgreSQL atomic update.</li>
  <li>A step-by-step hand trace on the trickiest edge case (<code>H3_all_busy_chain</code>) creates direct Verification signal on a big-tech scorecard without needing a compiler.</li>
  <li>Locking in Milestone 2 with <code>7/7</code> automated checks turns four weeks of <code>/codelab</code> practice, <code>E1–E6</code> repair rules, and timestamped mock reviews into durable proof for Chapter 11 and Chapter 12.</li>
</ul>

<a class="link-card" href="https://support.hackerrank.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">HackerRank Support Center</span><span class="lc-sub">Official documentation on test environments, hidden test cases, and assessment rules.</span></span>
</a>
<a class="link-card" href="https://codesignal.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">CodeSignal Official Site</span><span class="lc-sub">Official overview of progressive multi-level assessments and IDE environments.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Amazon — SDE II Interview Preparation</span><span class="lc-sub">Official guidance on coding expectations, data structures, testing, and communication.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Google — How We Hire</span><span class="lc-sub">Official overview of structured interviews, evidence-based scoring, and hiring review.</span></span>
</a>
<a class="link-card" href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">Meta — Software Engineer Onsite Prep</span><span class="lc-sub">Official prep guide highlighting problem-solving speed, code clarity, and dry-run testing.</span></span>
</a>
<a class="link-card" href="https://www.techinterviewhandbook.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tech Interview Handbook</span><span class="lc-sub">Structured community guide for coding practice schedules, rubrics, and edge-case checklists.</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">PyPI Security Blog — Ultralytics Supply-Chain Analysis (12/2024)</span><span class="lc-sub">Official incident report showing why unknown packages and unverified take-home repos must always be sandboxed.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.6 · Lab tổng hợp &amp; Mốc dự án cuối khoá 2</span>
<h2>Tổng diễn tập vòng coding Chương 2, sửa bộ điều phối LabFlow &amp; chốt Mốc dự án 2</h2>
<p class="lead">Xuyên suốt Chương 2 bạn đã rèn năm bánh răng riêng lẻ: chia giờ hai bài, bài kiểm tra trực tuyến (OA) có test ẩn, phiếu chấm bốn trục tín hiệu của big tech, các dạng vòng kỹ thuật ngoài thuật toán thuần và chu kỳ luyện hằng tuần kèm sổ lỗi trên Code Lab. Bài lab này lắp cả năm bánh răng thành một cỗ máy chạy thật và khoá chặt Mốc dự án 2 bằng cổng kiểm tự động 7 chốt.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-1-noi">Coding Interview Prep 10.1 (Nói lời giải)</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-3-test">10.3 (Tự test trước khi nói "xong")</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-4-online">10.4 (Bài test online OA)</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-11-1-lo-trinh">11.1 (Lộ trình ôn cách quãng)</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-7-5-lab-mock-coding">IT Interview Prep 7.5 (Lab coding thử)</a>: thói quen nghĩ thành tiếng, viết code sạch, chạy bảng vết bằng tay, đọc <code>stdin</code> nhanh và xếp lịch ôn tập. Bài này không giảng lại những nền tảng đó mà đặt tất cả dưới áp lực thật của Chương 2: test ẩn OA, tối ưu Hai Min-Heap khi JavaScript không có sẵn heap, chặn race condition bất đồng bộ, toán xác suất cổ chai và bộ hồ sơ Mốc dự án 2 có kiểm chứng.</p></div>

<h3>1. Bối cảnh &amp; bài toán lab: vì sao năm kỹ năng rời chỉ phát huy khi nối thành một dây chuyền</h3>
<p>Hãy hình dung vòng coding ở big tech giống như <strong>một cuộc chạy tiếp sức bốn chặng</strong> chứ không phải chạy đơn lẻ. Chỉ cần một chặng đánh rơi gậy là cả đội dừng cuộc chơi dù ba chặng kia đạt kỷ lục. Một ứng viên giải nhanh bài medium ở nhà vẫn có thể rớt OA vì test biên ẩn (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-2-oa">Bài 2.2</a>), hết giờ ở Bài 2 vì bị Bài 1 ăn lố đồng hồ (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-1-neu-da-hoc-dsa">Bài 2.1</a>), nhận tín hiệu Giao tiếp và Kiểm thử yếu vì cặm cụi code trong im lặng (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-3-cham-big-tech">Bài 2.3</a>), hoặc bị bất ngờ ở vòng gỡ lỗi mã lạ và đồng thời (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-4-dang-khac">Bài 2.4</a>). Nếu thiếu chu kỳ luyện bấm giờ mù hằng tuần cùng sổ lỗi <code>E1–E6</code> (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-5-ke-hoach-luyen">Bài 2.5</a>), bốn vết nứt đó sẽ ẩn kín cho tới ngày nhận thư từ chối.</p>
<p>Trong bài lab này bạn đóng song song hai vai. Vai thứ nhất là ứng viên kiểm toán trung thực mức sẵn sàng sau 4 tuần luyện của chính mình. Vai thứ hai là kỹ sư bước vào một tình huống <strong>LabFlow</strong> thực tế: đội thiết bị phòng lab có một bộ điều phối job hiệu chuẩn cảm biến (gán từng job đến theo thứ tự vào bàn đo rảnh có chi phí thấp nhất) và một lớp khoá hạn mức đặt chỗ bất đồng bộ. Cả hai tệp mã khởi đầu nhìn bề ngoài đều rất êm — bộ mô phỏng in ra con số trung bình dễ chịu, còn bộ điều phối chạy xanh <code>3/3</code> sample test — nhưng cả hai đều sập nặng trước test ẩn và tải đồng thời.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Việc 1 · Bài 2.1 + 2.3 + 2.5</span><span class="lz-t">Sửa toán cửa ải</span><span class="lz-d">Thay trung bình cộng ngây thơ bằng tích cửa ải độc lập, khớp thời gian Q1→Q2 và độ nhạy cổ chai bằng NumPy.</span></div>
  <div class="lz-step"><span class="lz-k">Việc 2 · Bài 2.2 + 2.1</span><span class="lz-t">Gỡ bẫy test ẩn OA</span><span class="lz-d">Biến bộ điều phối LabFlow xanh 3/3 sample nhưng đỏ 0/4 hidden thành lời giải Hai Min-Heap O((n + m) log m) bằng Python &amp; Node.js.</span></div>
  <div class="lz-step"><span class="lz-k">Việc 3 · Bài 2.4</span><span class="lz-t">Khoá race bất đồng bộ</span><span class="lz-d">Triệt tiêu lỗi đặt vượt chỗ TOCTOU trong <code>BatchQuotaGuard</code> Node.js và nêu rõ bất biến SQL khi chạy nhiều container.</span></div>
  <div class="lz-step"><span class="lz-k">Việc 4 · Bài 2.3</span><span class="lz-t">Dò tay &amp; kiểm Oracle</span><span class="lz-d">Lập bảng tự dò từng bước cho ca giải phóng đồng thời khó nhất kèm kiểm thử đối chiếu vét cạn 250 bộ ngẫu nhiên.</span></div>
  <div class="lz-step"><span class="lz-k">Việc 5 · Mốc dự án 2</span><span class="lz-t">Qua cổng kiểm 7 chốt</span><span class="lz-d">Dựng <code>big-tech-kit/milestone-2/</code> (nhật ký 4 tuần <code>/codelab</code>, sổ lỗi <code>E1–E6</code>, 2 mock) và qua đủ 7/7 chốt.</span></div>
</div>

<p>Toàn bộ chương trình trong bài đều chạy trực tiếp trên máy cá nhân với Python 3.11+ (kèm NumPy) và Node.js 22+. Mọi khung output bên dưới được chạy thật trên máy soạn (macOS arm64, Python 3.14.6, NumPy 2.5.2, Node.js v26.8.1); thời gian chạy trên máy bạn sẽ khác đôi chút.</p>

<h3>2. Yêu cầu bắt buộc (5 việc phải xong)</h3>
<ol>
  <li><strong>Sửa bộ mô phỏng xác suất qua vòng coding (Python + NumPy):</strong> Mở <code>chay/pvbt-2-6-lab/01-starter-sprint-sim.py</code> và sửa ba lỗi phân tích: (a) tính đúng tích cửa ải độc lập <code>P_loop = p_oa × p_q1 × P(Q2 | Q1_pass) × p_comm</code> thay vì lấy trung bình cộng; (b) mô hình hoá sự ràng buộc giờ giữa Q1 và Q2 — Q1 xong kịp (<code>&lt;= 18 phút</code>) thì Q2 đạt <code>p_q2_fast</code>, còn Q1 tràn giờ thì Q2 rớt xuống <code>p_q2_slow</code>; (c) chạy mô phỏng Monte Carlo 10.000 vòng (<code>seed=42</code>) có biểu đồ thanh chữ ASCII và tính độ nhạy cổ chai (<code>+0.15</code> cho từng cửa ải) để tìm nhóm lỗi <code>E1–E6</code> đáng vá nhất.</li>
  <li><strong>Sửa bộ điều phối bàn đo LabFlow cho test ẩn OA (Python &amp; Node.js):</strong> Mở Phần A của <code>chay/pvbt-2-6-lab/02-starter-router-debug.mjs</code>. Chẩn đoán vì sao <code>3/3</code> sample test đều xanh nhưng <code>0/4</code> hidden test đều đỏ (so sánh chuỗi theo từ điển, quét tuyến tính <code>O(n·m)</code>, lỗi hoà trọng số khi nhiều bàn cùng rảnh). Cài đặt lời giải <strong>Hai Min-Heap</strong> (<code>free_benches</code> + <code>busy_benches</code>) độ phức tạp <code>O((n + m) log m)</code> bằng <em>cả</em> Python (dùng <code>heapq</code>) lẫn Node.js (tự viết lớp <code>MinHeap</code> nhị phân gọn ~35 dòng vì JavaScript không có sẵn hàng đợi ưu tiên). Kiểm đủ 10 ca đơn vị/biên, kiểm đối chiếu vét cạn (oracle) và đo thời gian trên <code>50.000</code> job / <code>500</code> bàn.</li>
  <li><strong>Triệt tiêu lỗi race condition bất đồng bộ trong <code>BatchQuotaGuard</code> (Node.js):</strong> Mở Phần B của <code>02-starter-router-debug.mjs</code>, nơi 20 yêu cầu <code>Promise.all</code> chạy song song vào phòng lab chỉ có <code>maxSlots = 3</code> lại được duyệt tới <code>20/20</code> và ghi cuối <code>used = 1</code>. Vá bằng khoá bất đồng bộ theo khoá (<code>KeyedMutex</code>) cho một tiến trình Node.js để duyệt đúng <code>3/20</code>, đồng thời chỉ ra câu lệnh PostgreSQL nguyên tử <code>UPDATE ... WHERE used &lt; max_slots</code> bắt buộc phải dùng khi mở rộng lên nhiều container backend.</li>
  <li><strong>Lập bảng tự dò tay (dry-run) và ghi chú gỡ lại giữa vòng:</strong> Vẽ đầy đủ bảng trạng thái từng bước cho ca ẩn <code>H3_all_busy_chain</code> (<code>weights = [5, 2, 9]</code>, <code>durations = [5, 5, 5, 1, 1]</code>), chỉ rõ vì sao logic quét đơn chọn nhầm bàn ở job 4 còn vòng <code>while</code> giải phóng đồng loạt mọi bàn có <code>freeTime &lt;= curTime</code> luôn chọn đúng.</li>
  <li><strong>Hoàn thiện và kiểm định Mốc dự án 2 (<code>big-tech-kit/milestone-2/</code>):</strong> Điền dữ liệu thật của chính bạn cho nhật ký 4 tuần luyện bấm giờ mù trên <code>/codelab</code>, sổ lỗi <code>E1–E6</code> (tối thiểu 2 bài đạt Luật Tốt nghiệp <code>cleanStreak &gt;= 2</code> và 1 bài cùng mẫu khác vỏ cho lỗi <code>E2</code>), bằng chứng phiên 2 bài, 1 sản phẩm dạng kỹ thuật Bài 2.4 và 2 phiếu chấm mock 4 trục có mốc phút — rồi chạy qua đủ <code>7/7</code> chốt của <code>chay/pvbt-2-6-lab/06-milestone2-validator.mjs</code>.</li>
</ol>

<h3>3. Mã khởi đầu — chạy trước để tự thấy lỗi thật</h3>
<p>Trước khi sửa bất kỳ dòng mã nào, hãy chạy cả hai tệp khởi đầu để tận mắt thấy hai cái bẫy quen thuộc: con số trung bình 51,2% đầy ảo giác trong <code>01-starter-sprint-sim.py</code>, rồi màn <code>Sample 3/3 | Hidden 0/4</code> và đặt vượt chỗ <code>20/20</code> trong <code>02-starter-router-debug.mjs</code>.</p>

<pre><code class="language-python"><span class="tok-comment"># 01-starter-sprint-sim.py — Ma khoi dau CO Y CHUA 3 LOI (mo hinh giang day gia dinh)</span>
<span class="tok-comment"># Muc tieu: uoc luong xac suat qua vong coding Big Tech (OA + Live 2 bai) tu ho so luyen tap.</span>
<span class="tok-comment"># Chay: .venv/bin/python chay/pvbt-2-6-lab/01-starter-sprint-sim.py</span>

import numpy as np

np.set_printoptions(precision=4, suppress=True)

<span class="tok-comment"># 4 cua ai cua vong coding Chuong 2 (thong so gia dinh phuc vu hoc tap, KHONG phai so lieu cua hang nao):</span>
PROFILES = {
    "A_Random_Grind": {"p_oa": 0.65, "p_q1": 0.70, "p_q2": 0.45, "p_comm": 0.25},
    "B_Timed_No_Log": {"p_oa": 0.78, "p_q1": 0.80, "p_q2": 0.60, "p_comm": 0.55},
    "C_Ch2_System":   {"p_oa": 0.88, "p_q1": 0.90, "p_q2": 0.78, "p_comm": 0.88},
}


def naive_readiness_score(gates: dict[str, float]) -&gt; float:
    """LOI 1: lay trung binh cong thay vi tich cua ai doc lap!
    LOI 2: bo qua rang buoc thoi gian Q1 -&gt; Q2 (Q1 cham thi Q2 mat gio).
    LOI 3: khong tinh do nhay co chai (bottleneck sensitivity)."""
    vals = np.array(list(gates.values()), dtype=float)
    return float(np.mean(vals))


def main() -&gt; None:
    print("=== STARTER SPRINT SIMULATOR (CO LOI — CHI DE PHAT HIEN SAI) ===")
    for name, gates in PROFILES.items():
        score = naive_readiness_score(gates)
        print(f"{name:16s} | mean_score={score * 100:5.1f}% | gates={gates}")
    print("Nhan xet sai: A_Random_Grind trong co ve 51.2% du p_comm chi 0.25!")


if __name__ == "__main__":
    main()</code></pre>

<div class="out">=== STARTER SPRINT SIMULATOR (CO LOI — CHI DE PHAT HIEN SAI) ===
A_Random_Grind   | mean_score= 51.2% | gates={'p_oa': 0.65, 'p_q1': 0.7, 'p_q2': 0.45, 'p_comm': 0.25}
B_Timed_No_Log   | mean_score= 68.3% | gates={'p_oa': 0.78, 'p_q1': 0.8, 'p_q2': 0.6, 'p_comm': 0.55}
C_Ch2_System     | mean_score= 86.0% | gates={'p_oa': 0.88, 'p_q1': 0.9, 'p_q2': 0.78, 'p_comm': 0.88}
Nhan xet sai: A_Random_Grind trong co ve 51.2% du p_comm chi 0.25!</div>

<p>Tiếp theo, chạy tệp khởi đầu thứ hai — nơi một bài OA/gỡ lỗi ẩn bẫy và một lỗi race bất đồng bộ Node.js nằm cạnh nhau:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 02-starter-router-debug.mjs — Ma khoi dau (Viec 2 &amp; 3):</span>
<span class="tok-comment">//   Phan A: Bo dieu phoi ban do LabFlow (3/3 sample XANH, 0/4 hidden XANH)</span>
<span class="tok-comment">//   Phan B: BatchQuotaGuard (race condition TOCTOU qua await trong Node.js)</span>
<span class="tok-comment">// Chay: node chay/pvbt-2-6-lab/02-starter-router-debug.mjs</span>

export function routeCalibrationJobsBuggy(weights, durations) {
  const n = durations.length;
  const m = weights.length;
  <span class="tok-comment">// LOI 1: quet tuyen tinh O(n * m) va khong giai phong hang loat khi nhay dong ho</span>
  const busyUntil = new Array(m).fill(0);
  <span class="tok-comment">// LOI 2: so sanh chuoi theo tu dien ("10" dung truoc "2"!)</span>
  const benchIds = weights.map((_, i) =&gt; i).sort((a, b) =&gt; {
    if (weights[a] !== weights[b]) return String(weights[a]).localeCompare(String(weights[b]));
    return a - b;
  });

  const ans = new Array(n);
  for (let i = 0; i &lt; n; i++) {
    let chosen = -1;
    for (const id of benchIds) {
      if (busyUntil[id] &lt;= i) {
        chosen = id;
        break;
      }
    }
    if (chosen === -1) {
      <span class="tok-comment">// LOI 3: chi chon ban dau tien theo id 0..m-1 co busyUntil nho nhat,</span>
      <span class="tok-comment">// bo qua tie-break theo costWeight khi nhieu ban cung ranh mot luc!</span>
      let minFree = Infinity;
      for (let id = 0; id &lt; m; id++) {
        if (busyUntil[id] &lt; minFree) {
          minFree = busyUntil[id];
          chosen = id;
        }
      }
      busyUntil[chosen] = minFree + durations[i];
    } else {
      busyUntil[chosen] = i + durations[i];
    }
    ans[i] = chosen;
  }
  return ans;
}

export class BatchQuotaGuardBuggy {
  constructor(maxSlots) {
    this.maxSlots = maxSlots;
    this.used = new Map();
  }
  async reserve(labId, delayMs = 2) {
    const cur = this.used.get(labId) ?? 0;
    if (cur &gt;= this.maxSlots) return { ok: false, used: cur };
    <span class="tok-comment">// Mo phong ghi CSDL bat dong bo: ca 20 luot goi cung doc cur=0 truoc khi ai kip cong!</span>
    await new Promise((r) =&gt; setTimeout(r, delayMs));
    this.used.set(labId, cur + 1);
    return { ok: true, used: cur + 1 };
  }
}

async function runTests() {
  const cases = [
    { tag: 'SAMPLE', name: 'S1_basic', w: [3, 1, 2], d: [2, 2, 1], want: [1, 2, 1] },
    { tag: 'SAMPLE', name: 'S2_reuse', w: [2, 5], d: [1, 1, 1], want: [0, 0, 0] },
    { tag: 'SAMPLE', name: 'S3_tie_id', w: [4, 4], d: [2, 2], want: [0, 1] },
    { tag: 'HIDDEN', name: 'H1_lexical_weight', w: [10, 2, 3], d: [2, 2], want: [1, 2] },
    { tag: 'HIDDEN', name: 'H2_simultaneous_release', w: [5, 1], d: [4, 3, 2], want: [1, 0, 1] },
    { tag: 'HIDDEN', name: 'H3_all_busy_chain', w: [5, 2, 9], d: [5, 5, 5, 1, 1], want: [1, 0, 2, 1, 1] },
    { tag: 'HIDDEN', name: 'H4_zero_duration', w: [10, 2], d: [0, 0, 0], want: [1, 1, 1] },
  ];

  let sPass = 0, hPass = 0;
  console.log('=== PHAN A: STARTER ROUTER (SAMPLE vs HIDDEN) ===');
  for (const tc of cases) {
    const got = routeCalibrationJobsBuggy(tc.w, tc.d);
    const ok = JSON.stringify(got) === JSON.stringify(tc.want);
    if (tc.tag === 'SAMPLE' &amp;&amp; ok) sPass++;
    if (tc.tag === 'HIDDEN' &amp;&amp; ok) hPass++;
    console.log(&#96;[&#36;{tc.tag}] &#36;{tc.name.padEnd(24)} -&gt; &#36;{ok ? 'PASS' : 'FAIL'} (got=&#36;{JSON.stringify(got)} want=&#36;{JSON.stringify(tc.want)})&#96;);
  }
  console.log(&#96;Tong ket Phan A: Sample &#36;{sPass}/3 | Hidden &#36;{hPass}/4&#96;);

  console.log('&#92;n=== PHAN B: STARTER ASYNC QUOTA GUARD (20 REQUEST SONG SONG, MAX=3) ===');
  const guard = new BatchQuotaGuardBuggy(3);
  const results = await Promise.all(Array.from({ length: 20 }, () =&gt; guard.reserve('LAB-A', 2)));
  const approved = results.filter((r) =&gt; r.ok).length;
  console.log(&#96;Approved=&#36;{approved}/20 | Final used=&#36;{guard.used.get('LAB-A')} | Expected approved=3 -&gt; &#36;{approved === 3 ? 'PASS' : 'FAIL (OVERBOOKED!)'}&#96;);
}

runTests();</code></pre>

<div class="out">=== PHAN A: STARTER ROUTER (SAMPLE vs HIDDEN) ===
[SAMPLE] S1_basic                 -&gt; PASS (got=[1,2,1] want=[1,2,1])
[SAMPLE] S2_reuse                 -&gt; PASS (got=[0,0,0] want=[0,0,0])
[SAMPLE] S3_tie_id                -&gt; PASS (got=[0,1] want=[0,1])
[HIDDEN] H1_lexical_weight        -&gt; FAIL (got=[0,1] want=[1,2])
[HIDDEN] H2_simultaneous_release  -&gt; FAIL (got=[1,0,0] want=[1,0,1])
[HIDDEN] H3_all_busy_chain        -&gt; FAIL (got=[1,0,2,1,0] want=[1,0,2,1,1])
[HIDDEN] H4_zero_duration         -&gt; FAIL (got=[0,0,0] want=[1,1,1])
Tong ket Phan A: Sample 3/3 | Hidden 0/4

=== PHAN B: STARTER ASYNC QUOTA GUARD (20 REQUEST SONG SONG, MAX=3) ===
Approved=20/20 | Final used=1 | Expected approved=3 -&gt; FAIL (OVERBOOKED!)</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin rằng "3/3 sample xanh" hay "trung bình 51%" nghĩa là đã ổn.</strong> Giống hệt sự cố deploy ngày <strong>10/03/2026</strong> của <code>notes.example</code> khi bước build Docker và push đều xanh mướt nhưng API chết 502 khoảng bảy phút vì sai thư viện nền musl/glibc, việc qua vài ca sample nhỏ 1 chữ số gần như không chứng minh điều gì về test ẩn hay tải đồng thời. Luôn tự thử số hai chữ số, mốc hoà đồng thời, thời lượng <code>0</code>, đầu vào lớn và nhiều lời gọi song song trước khi kết luận "xong".</p></div>

<h3>4. Gợi ý 3 bậc (tự làm trước, kẹt mới mở từng bậc)</h3>
<p>Hãy bấm đồng hồ 35 phút tự giải Việc 1–3 trước khi đọc xuống cầu thang gợi ý bên dưới. Mỗi bậc chỉ mở thêm một lớp bất biến để bạn vẫn tự rèn cơ bắp tư duy.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 1 — Hướng nghĩ &amp; bất biến cốt lõi</div><div class="lz-nsub"><strong>Việc 1:</strong> Muốn qua một chuỗi nhiều cửa ải độc lập thì <em>mọi</em> cửa ải đều phải qua (phép nhân, không phải trung bình cộng), còn xác suất qua Q2 là tổng có trọng số tuỳ theo Q1 có xong trong 18 phút hay không. <strong>Việc 2:</strong> Ở mọi thời điểm, một bàn đo chỉ ở đúng một trong hai trạng thái: <em>đang rảnh</em> hoặc <em>đang bận</em> — điều đó gợi ý ngay cặp hai hàng đợi ưu tiên (Two Min-Heaps). <strong>Việc 3:</strong> Mọi chuỗi đọc–kiểm–ghi bị cắt đôi bởi <code>await</code> đều mở kẽ hở cho các lượt gọi khác chen vào giữa lúc kiểm và lúc ghi.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 2 — Cấu trúc dữ liệu &amp; cơ chế xử lý ca biên</div><div class="lz-nsub"><strong>Việc 1:</strong> Tính <code>p_q2_eff = p_on_time * p_q2_fast + (1 - p_on_time) * p_q2_slow</code>, sau đó nhân <code>p_oa * p_q1 * p_q2_eff * p_comm</code>. Trong NumPy, sinh mảng boolean bằng <code>rng.random(10_000)</code> và dùng <code>np.where(q1_fast, p_q2_fast, p_q2_slow)</code>. <strong>Việc 2:</strong> Lưu <code>(weight, id)</code> trong <code>free_benches</code> và <code>(free_time, weight, id)</code> trong <code>busy_benches</code>. Giữ đồng hồ không giảm <code>current_time = max(current_time, arrival)</code>. Nếu <code>free_benches</code> rỗng, nhảy <code>current_time = max(current_time, busy_benches[0].free_time)</code> và dùng vòng <code>while</code> rút <em>tất cả</em> bàn có <code>free_time &lt;= current_time</code> sang <code>free_benches</code>. <strong>Việc 3:</strong> Nối chuỗi Promise theo từng <code>labId</code> trong một <code>Map</code> (<code>KeyedMutex</code>) để các yêu cầu cùng một phòng chạy tuần tự mà không chặn phòng khác.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 3 — Chi tiết cài đặt &amp; kiểm chứng</div><div class="lz-nsub"><strong>MinHeap trong Node.js:</strong> Cài đống nhị phân trên mảng gồm <code>push</code> (đẩy lên qua nút cha <code>(i - 1) &gt;&gt; 1</code>), <code>pop</code> (đổi gốc với phần tử cuối rồi đẩy xuống so con trái <code>(i &lt;&lt; 1) + 1</code> và phải <code>l + 1</code>) cùng <code>peek</code>, nhận hàm so sánh số <code>(x, y) =&gt; ...</code>. <strong>Kiểm Oracle:</strong> Viết hàm vét cạn 15 dòng <code>O(n · m)</code> làm chuẩn đối chiếu trên 200+ bộ ngẫu nhiên nhỏ (<code>seed=42</code>) có cả <code>duration = 0</code>. <strong>Dọn khoá KeyedMutex:</strong> Luôn giải phóng trong <code>finally</code> và chỉ xoá khoá khỏi <code>Map</code> khi đuôi hiện tại trùng đúng đuôi mình tạo để không rò bộ nhớ.</div></div></div>
</div>

<h3>5. Bảng chấm điểm (Rubric — tổng 10 điểm)</h3>
<p>Tự chấm thẳng tay sau khi chạy xong từng tệp. Đạt <strong>&gt;= 8/10</strong> kèm cổng kiểm Mốc dự án 2 báo xanh <code>7/7</code> là dấu hiệu rõ ràng bạn đã vững nhịp Chương 2 và sẵn sàng sang các thuật toán nâng cao ở Chương 3.</p>

<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm tối đa</th><th>Mức đạt điểm trọn</th><th>Lỗi hay bị trừ điểm</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Toán cửa ải &amp; mô phỏng NumPy</strong></td><td>2,0</td><td>Công thức tính tay khớp mô phỏng Monte Carlo 10.000 vòng (<code>seed=42</code>), có biểu đồ thanh chữ ASCII, xếp hạng độ nhạy cổ chai <code>E1–E6</code>, đạt <code>OK 3/3</code>.</td><td>Giữ nguyên trung bình cộng hoặc bỏ sót ràng buộc giờ Q1→Q2 (-1,0 đến -2,0).</td></tr>
    <tr><td><strong>2. Bộ điều phối Hai Min-Heap (Python + Node.js)</strong></td><td>3,0</td><td>Cả bản Python (<code>heapq</code>) lẫn Node.js (tự viết <code>MinHeap</code>) đều qua <code>10/10</code> ca đơn vị/ẩn, <code>200+</code> ca đối chiếu vét cạn và chạy êm <code>n=50.000, m=500</code>.</td><td>Chỉ rút một bàn khi nhảy giờ thay vì vòng <code>while</code> rút hết (-1,5); dùng <code>.sort()</code> mặc định của JS (-1,0).</td></tr>
    <tr><td><strong>3. Vá race bất đồng bộ &amp; bất biến CSDL</strong></td><td>1,5</td><td><code>BatchQuotaGuardFixed</code> duyệt đúng <code>3/20</code> cho <code>LAB-A</code> và <code>3/10</code> cho <code>LAB-B</code>, không vượt chỗ, dọn khoá trong <code>finally</code> và nêu rõ lệnh <code>UPDATE</code> nguyên tử cho nhiều container.</td><td>Dùng một khoá toàn cục chặn chéo các phòng khác nhau (-0,5); quên <code>finally</code> gây treo khi có ngoại lệ (-0,5).</td></tr>
    <tr><td><strong>4. Bảng tự dò tay &amp; kiểm thử biên</strong></td><td>1,0</td><td>Đầy đủ bảng trạng thái từng bước cho <code>H3_all_busy_chain</code> giải thích vì sao job 4 chọn bàn <code>1</code> thay vì bàn <code>0</code>, cộng đủ ca <code>duration = 0</code> và mảng rỗng.</td><td>Bỏ qua bước dò tay, chỉ chạy máy lấy dấu tick (-1,0).</td></tr>
    <tr><td><strong>5. Hồ sơ Mốc dự án 2 (<code>7/7</code> chốt tự động)</strong></td><td>2,5</td><td>Dữ liệu thật của bạn cho 4 tuần <code>/codelab</code>, <code>&gt;= 6</code> mục <code>E1–E6</code> (<code>&gt;= 2</code> bài tốt nghiệp), 2 phiếu mock ghi mốc phút, chỉ dùng URL OA chính thức, đạt <code>PASS: 7/7</code>.</td><td>Luật sửa chung chung ("cẩn thận hơn"), không tắt nhãn chủ đề, thiếu mốc phút hoặc dán URL ngoài luồng (-0,5 mỗi chốt hỏng).</td></tr>
  </tbody>
</table>

<h3>6. Nếu… thì sao? &amp; Góc kẻ xấu quanh vòng coding và OA</h3>
<p>Trước khi mở lời giải tham khảo, hãy tự thử sức với ba tình huống "nếu… thì sao?" hay xảy ra nhất và hai góc rủi ro bảo mật/trung thực có thật:</p>
<ul>
  <li><strong>Nếu đến phút 14 trong buổi live coding bạn phát hiện hướng tham lam/quét mảng bị vỡ trước ca giải phóng đồng thời như <code>H3_all_busy_chain</code> thì sao?</strong> Đừng hoảng rồi vá chắp ba lớp <code>if</code> chồng lên vòng lặp sai. Dùng đúng khung 4 bước ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-3-cham-big-tech">Bài 2.3</a> (<em>Dừng → Gọi tên → Giữ phần sạch → Đổi hướng</em>): ngừng gõ, đọc to phản ví dụ (<em>"Tại t = 6 cả bàn 0 và bàn 1 cùng rảnh; quét theo ID sẽ chọn nhầm bàn 0 nặng hơn bàn 1"</em>), giữ lại phần kiểm tra đầu vào và chữ ký hàm, rồi chuyển thẳng sang Hai Min-Heap.</li>
  <li><strong>Nếu vòng phỏng vấn bằng JavaScript không cho cài thư viện ngoài mà ra bài cần heap thì sao?</strong> Python có sẵn <code>heapq</code> chỉ một dòng, còn Node.js không có hàng đợi ưu tiên trong thư viện chuẩn. Hãy tập thuộc cấu trúc <code>MinHeap</code> ~35 dòng như một công cụ bỏ túi — hoặc hỏi lịch sự người phỏng vấn xem bạn có thể giả định giao diện <code>MinHeap</code> để viết xong logic chính trước, rồi tự cài lớp đó ở 5 phút cuối nếu họ cần xem.</li>
  <li><strong>Góc kẻ xấu — nếu nhận được "bài test coding" gửi qua file ZIP lạ hoặc repo GitHub bảo chạy ngay <code>npm install</code> trên máy cá nhân thì sao?</strong> Hãy dừng lại và xem mọi repo chưa kiểm chứng là mã không tin cậy. Nhớ lại <strong>sự cố chuỗi cung ứng Ultralytics trên PyPI (12/2024)</strong> được ghi lại chính thức trên <a href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">blog bảo mật PyPI</a> (các phiên bản <code>8.3.41</code>, <code>8.3.42</code>, <code>8.3.45</code>, <code>8.3.46</code> bị chèn mã độc qua workflow GitHub Actions và token PyPI): chỉ một hook cài đặt ẩn cũng đủ đánh cắp khoá SSH, phiên trình duyệt hoặc token cloud trên laptop hằng ngày của bạn. Ngay cả khi không bị tấn công, sự cố mẫu ngày <strong>02/05/2026</strong> của <code>notes.example</code> — chạy dev/test bằng khoá R2 thật làm rơi 64 tệp rác lên bucket production — cũng nhắc cùng một nguyên tắc sống còn: luôn đọc kỹ mục <code>scripts</code> trong <code>package.json</code> trước và chạy repo lạ bên trong container cô lập, tuyệt đối không gắn khoá cá nhân.</li>
  <li><strong>Góc trung thực — dùng công cụ AI lén trong OA hoặc mua bộ đề lộ thì sao?</strong> Ngoài việc vi phạm quy định trung thực và đối mặt nguy cơ bị cấm nộp đơn lâu dài, việc gian lận phá hỏng chính năng lực bạn cần cho bậc thang nhiều năm. Trên các nền tảng chính thức như <a href="https://support.hackerrank.com/" target="_blank" rel="noopener">HackerRank</a> và <a href="https://codesignal.com/" target="_blank" rel="noopener">CodeSignal</a>, công ty có thể bật giám sát thi (proctoring), xem lại lịch sử gõ mã và kiểm độ giống nhau. Hãy dùng AI <em>trung thực khi luyện ở nhà</em> — nhờ AI sinh ca biên hóc búa, soi lỗi P0 trên code bạn đã tự viết xong, hoặc đóng vai người phỏng vấn khó tính — tuyệt đối không dùng khi đang làm bài đánh giá thật.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Vá xong race condition trong RAM rồi tưởng đã an toàn khi chạy nhiều container trên production.</strong> <code>KeyedMutex</code> khoá được lỗi vòng lặp sự kiện trong <em>một</em> tiến trình Node.js — rất tốt cho vòng phỏng vấn xử lý trên RAM. Nhưng khi triển khai hai container Express sau nginx, mỗi container giữ một bảng <code>Map</code> riêng biệt. Giống như hai sự cố đồng thời mẫu của <code>notes.example</code> (đua deploy ngày <strong>23/01–26/01/2026</strong> và 11 lần tăng phiên bản chồng nhau khi phát hành app desktop ngày <strong>11–12/03/2026</strong>), phối hợp cục bộ không chặn được hai tiến trình độc lập: muốn an toàn đa container phải đẩy chốt nguyên tử xuống PostgreSQL (<code>UPDATE lab_quotas SET used = used + 1 WHERE lab_id = $1 AND used &lt; max_slots RETURNING used</code>) hoặc lệnh nguyên tử trên Redis.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Theo mô tả quy trình tuyển dụng chính thức của các hãng lớn (<a href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">Amazon SDE II Interview Prep</a>, <a href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">Google How We Hire</a>, <a href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">Meta SWE Onsite Prep</a>), người phỏng vấn viết phiếu đánh giá theo bằng chứng ngay sau buổi chứ không chỉ đánh dấu "code có chạy không". Bốn thói quen trong bài lab này ánh xạ thẳng sang các dòng bằng chứng họ tìm: (1) nhìn ra thuật toán vét cạn sẽ vượt thời gian ở <code>n = 50.000</code> trước khi vội gõ; (2) tách bất biến dữ liệu sạch — như tách hai đống <code>free</code> và <code>busy</code> để việc giải phóng đồng thời không phá vỡ quy tắc hoà trọng số; (3) tự dò tay một ca biên khó mà không trông chờ máy chấm nhắc; và (4) nói rõ ranh giới lên production, phân biệt rạch ròi khoá trong một tiến trình với chốt nguyên tử ở cơ sở dữ liệu. Ngay cả khi sự cố nghiêm trọng xảy ra ngoài đời thật — như <a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">báo cáo postmortem sự cố cơ sở dữ liệu ngày 31/01/2017 của GitLab.com</a> — các đội kỹ thuật mạnh luôn đánh giá cao người chẩn đoán có bằng chứng, sửa nguyên nhân gốc và dựng cổng kiểm tự động (như oracle test và bộ kiểm Mốc 2 của bạn) để lỗi cũ không tái diễn.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / OJT] "Vì sao bản điều phối khởi đầu qua được 3/3 sample test mà lại hỏng ở H1 và H3?"</strong>
    <br><em>Câu trả lời mẫu ngắn:</em> "Các trọng số ở sample đều chỉ có 1 chữ số nên che giấu lỗi so sánh chuỗi kiểu từ điển khiến <code>'10' &lt; '2'</code>. Ngoài ra không có ca sample nào ép hai bàn khác trọng số cùng rảnh tại đúng một mốc thời gian tương lai khi mọi bàn đang bận, nên lỗi quét chọn theo ID nhỏ nhất chưa lộ ra."
    <br><em>Câu hỏi đào sâu 'vì sao':</em> "Trong vòng 40 phút không nhìn thấy test ẩn, bạn tự thiết kế bộ test thế nào?" — Liệt kê theo trục biên: mảng rỗng/1 phần tử, số nhiều chữ số, mốc hoà đồng thời cả thời gian lẫn trọng số, thời lượng bằng <code>0</code> và ca giới hạn lớn.
    <br><em>Lỗi trả lời hay gặp:</em> Đổ lỗi cho đề mẫu quá đơn giản hoặc chỉ nói chung chung "lần sau em sẽ test kỹ hơn".</li>
  <li><strong>[Fresher / New Grad] "JavaScript không có sẵn hàng đợi ưu tiên (priority queue). Sao không sort lại mảng sau mỗi bước cho nhanh code?"</strong>
    <br><em>Câu trả lời mẫu ngắn:</em> "Sort lại <code>m</code> bàn cho từng job trong <code>n</code> job tốn <code>O(n · m log m)</code>, sẽ vượt giới hạn thời gian khi <code>n = 50.000</code> và <code>m = 500</code>. Dùng hai Min-Heap giảm xuống <code>O((n + m) log m)</code> — bản đo cục bộ chỉ mất vài chục mili-giây — mà một lớp <code>MinHeap</code> nhị phân tối giản chỉ khoảng 35 dòng."
    <br><em>Câu hỏi đào sâu 'vì sao':</em> "Có vòng <code>while</code> nằm trong vòng <code>for</code>, sao độ phức tạp vẫn là <code>O((n + m) log m)</code> chứ không phải <code>O(n² log m)</code>?" — Phân tích khấu hao (amortized): mỗi job chỉ đẩy đúng 1 phần tử vào <code>busy</code>, nên tổng số lần rút ra khỏi <code>busy</code> trên toàn bộ chương trình tối đa là <code>n</code>.
    <br><em>Lỗi trả lời hay gặp:</em> Nhân cơ học hai vòng lặp lồng nhau rồi kết luận sai độ phức tạp, hoặc bảo "JS không làm được heap".</li>
  <li><strong>[1–2 năm kinh nghiệm] "Node.js chỉ có một luồng, sao 20 lượt gọi <code>BatchQuotaGuardBuggy</code> cùng lúc lại vượt qua ngưỡng <code>maxSlots = 3</code> cả 20 lần?"</strong>
    <br><em>Câu trả lời mẫu ngắn:</em> "Đơn luồng trong JavaScript chỉ nguyên tử giữa các lệnh đồng bộ liền nhau. Ngay khi <code>reserve()</code> chạm <code>await</code>, nó nhường vòng lặp sự kiện; 19 lượt gọi kia lập tức chạy đoạn đầu, cùng đọc <code>cur = 0 &lt; 3</code> và cùng lọt qua cửa kiểm trước khi lượt đầu kịp ghi tăng — đúng lỗi race TOCTOU."
    <br><em>Câu hỏi đào sâu 'vì sao':</em> "<code>KeyedMutex</code> chạy đúng trên một tiến trình, vậy khi triển khai 2 container Express thì sao?" — Khoá trong RAM là cục bộ từng tiến trình nên sẽ vỡ trên nhiều container; phải chuyển điều kiện kiểm–tăng thành một câu <code>UPDATE ... WHERE used &lt; max_slots RETURNING used</code> nguyên tử trong PostgreSQL hoặc khoá/bộ đếm nguyên tử trên Redis.
    <br><em>Lỗi trả lời hay gặp:</em> Khẳng định "Node.js đơn luồng nên không có race condition" hoặc đặt một khoá toàn cục làm nghẽn cả các phòng lab không liên quan.</li>
  <li><strong>[3+ năm kinh nghiệm] "Bạn xây quy trình nào để một lỗi đã gặp không lặp lại trong đội — hoặc trong chính quá trình luyện phỏng vấn của bạn?"</strong>
    <br><em>Câu trả lời mẫu ngắn:</em> "Thay vì nhắc chung chung 'cẩn thận hơn', tôi phân loại lỗi theo mã nguyên nhân gốc (như <code>E1–E6</code>), đếm Pareto để vá đúng cổ chai lớn nhất, gắn quy tắc phòng cụ thể cho từng lỗi và chỉ đóng mục khi có bằng chứng chạy sạch lặp lại — giống cách thêm smoke-test và chốt kiểm ảnh sau sự cố deploy 22/01 và 10/03/2026 trên <code>notes.example</code>."
    <br><em>Câu hỏi đào sâu 'vì sao':</em> "Làm sao chắc mình sửa được năng lực nhận dạng mẫu chứ không phải học thuộc lòng đề cũ?" — Bắt buộc kiểm lại bằng bài <em>cùng mẫu khác vỏ</em> cho lỗi nhận dạng <code>E2</code> và luyện trong chế độ tắt nhãn chủ đề có bấm giờ.
    <br><em>Lỗi trả lời hay gặp:</em> Trả lời cảm tính ("làm thêm nhiều bài sẽ quen") mà không có chỉ số đo hay điều kiện đóng lỗi.</li>
</ol>

<h3>🛠 Mốc dự án 2 — Sổ lỗi coding E1–E6 và hồ sơ 4 tuần luyện có giờ trên Code Lab</h3>
<p>Mốc dự án 2 nối thẳng lên thư mục Mốc dự án 1 bạn đã chốt ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-8-lab">Bài 1.8</a> và đi trực tiếp vào buổi mô phỏng coding có phiếu chấm ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-1-mock-coding">Bài 11.1</a> cũng như năm buổi mock cuối khoá ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-2-nam-buoi">Bài 12.2</a>. Thư mục Mốc 2 (<code>big-tech-kit/milestone-2/</code>) gồm bốn tầng rõ ràng:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Cổng kiểm tự động</span><span class="lz-v"><code>06-milestone2-validator.mjs</code> kiểm 7 chốt cứng: liên kết Mốc 1, 4 tuần bấm giờ mù trên <code>/codelab</code>, sổ lỗi <code>E1–E6</code> + Luật Tốt nghiệp, phiên 2 bài, bài tập dạng Bài 2.4, 2 phiếu mock ghi mốc phút và nguồn OA chính thức.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Bằng chứng Mock</span><span class="lz-v">Tối thiểu 2 phiếu chấm mock cặp (hoặc tự ghi âm) chấm đủ 4 trục (<code>problemSolving</code>, <code>coding</code>, <code>communication</code>, <code>verification</code>) kèm mốc phút cụ thể (vd <code>14:50</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Sổ lỗi E1–E6</span><span class="lz-v">Tối thiểu 6 lỗi đã ghi từ các phiên bấm giờ mù trên <code>/codelab</code> có luật sửa cụ thể, <code>&gt;= 2</code> bài tốt nghiệp (<code>cleanStreak &gt;= 2</code>) và <code>&gt;= 1</code> bài cùng mẫu khác vỏ cho lỗi <code>E2</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Mã &amp; Phân tích</span><span class="lz-v">Kết quả lưu ngày của <code>03-solution-sprint-sim.py</code> (độ nhạy cổ chai), log xanh <code>OK 10/10</code> + Oracle của tệp <code>04</code>/<code>05</code>, và bảng tự dò tay <code>H3_all_busy_chain</code>.</span></div>
</div>

<p>Đối chiếu đầu ra Mốc dự án 2 theo đúng nhánh dự án cuối khoá bạn đã đăng ký ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-2-lab">Mốc 0</a>:</p>
<table>
  <thead>
    <tr><th>Nhánh dự án cuối khoá</th><th>Mốc dự án 2 của nhánh này nhấn mạnh điều gì</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Nhánh A — Backend / Fullstack New Grad</strong></td><td>Hoàn thành phiên 2 bài có giờ và bộ điều phối Hai Min-Heap LabFlow bằng cả Node.js lẫn Python; chọn <code>concurrency</code> hoặc <code>code_review</code> (lỗi P0 IDOR + cập nhật hạn mức nguyên tử) làm bằng chứng Bài 2.4; đi kèm <a href="/roadmap/backend">Lộ trình Backend</a> và <a href="/roadmap/dsa">Lộ trình DSA</a>.</td></tr>
    <tr><td><strong>Nhánh B — DevOps / SRE / Cloud</strong></td><td>Nhấn mạnh <code>debugging</code> mã lạ và <code>concurrency</code> (liên hệ khoá 1 tiến trình với sự cố đua deploy/phát hành nhiều phiên trên <code>notes.example</code>); giữ tốc độ viết script Python sạch cho vòng tự động hoá; đi kèm <a href="/roadmap/devops">Lộ trình DevOps</a> và khoá bạn sẽ học kỹ sau này là <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>.</td></tr>
    <tr><td><strong>Nhánh C — AI / ML Engineer (Sản phẩm)</strong></td><td>Chắc tay phần Python <code>heapq</code> + vector hoá NumPy ở Việc 1 (<code>np.where</code>, giữ seed tái lặp bằng <code>default_rng(42)</code>) và chọn <code>debugging</code> hoặc <code>pair_programming</code> trên logic định tuyến/hạn mức tương tự cổng LLM nhiều nhà cung cấp của <code>notes.example</code>; đi kèm <a href="/roadmap/ai-engineer">Lộ trình AI Engineer</a> và khoá sẽ học kỹ sau này là <a href="/courses/mlops-llmops">MLOps &amp; LLMOps</a>.</td></tr>
    <tr><td><strong>Nhánh D — Làm Remote / Ra nước ngoài</strong></td><td>Thực hiện cả hai buổi chấm mock bằng tiếng Anh kèm mốc phút cho câu hỏi làm rõ và câu đổi hướng giữa vòng (làm nóng sớm cho Chương 8), đồng thời chỉ kiểm quy định OA từ trang hỗ trợ quốc tế chính thức (<a href="https://support.hackerrank.com/" target="_blank" rel="noopener">HackerRank Support</a>, <a href="https://codesignal.com/" target="_blank" rel="noopener">CodeSignal</a>).</td></tr>
    <tr><td><strong>Nhánh E — Đề tài tự chọn</strong></td><td>Áp nguyên 7 chốt kiểm tự động cho 4 tuần luyện trên <code>/codelab</code>, sổ lỗi <code>E1–E6</code> và một bằng chứng vòng kỹ thuật ngoài thuật toán thuần gắn đúng miền bài toán của bạn.</td></tr>
  </tbody>
</table>

<p><strong>Chạy cổng kiểm tự động Mốc dự án 2 (<code>chay/pvbt-2-6-lab/06-milestone2-validator.mjs</code>):</strong> Thay <code>validSample</code> bằng dữ liệu JSON thật của chính bạn rồi chạy cho tới khi qua đủ 7/7 chốt.</p>

<pre><code class="language-javascript"><span class="tok-comment">// 06-milestone2-validator.mjs — Cong kiem tu dong 7 chot cho Moc du an 2</span>
<span class="tok-comment">// Moc 2: So loi coding E1-E6 + Ho so 4 tuan luyen co gio tren /codelab + 2 phien mock co phieu cham</span>
<span class="tok-comment">// Chay: node chay/pvbt-2-6-lab/06-milestone2-validator.mjs</span>

const VALID_TRACKS = new Set(['A', 'B', 'C', 'D', 'E']);
const VALID_ERR_CODES = new Set(['E1', 'E2', 'E3', 'E4', 'E5', 'E6']);
const VALID_OTHER_FORMATS = new Set(['debugging', 'code_review', 'concurrency', 'pair_programming']);
const VAGUE_RULES = ['be careful', 'try harder', 'practice more', 'can than hon', 'co gang hon'];
const OFFICIAL_OA_HOSTS = new Set([
  'support.hackerrank.com', 'www.hackerrank.com', 'codesignal.com',
  'www.amazon.jobs', 'www.google.com', 'careers.microsoft.com',
  'www.metacareers.com', 'careers.shopee.sg', 'careers.shopee.vn', 'www.grab.careers',
]);

export function validateMilestone2(kit) {
  const issues = [];
  let passedChecks = 0;

  <span class="tok-comment">// Chot 1: Lien ket Moc 1 va nhanh hop le</span>
  const c1 = [];
  if (!kit.linkedMilestone1 || typeof kit.linkedMilestone1 !== 'string') c1.push('thieu lien ket linkedMilestone1');
  if (!VALID_TRACKS.has(kit.track)) c1.push(&#96;nhanh track khong hop le: &#36;{kit.track}&#96;);
  if (c1.length === 0) passedChecks++; else issues.push(...c1.map((x) =&gt; &#96;[Chot 1] &#36;{x}&#96;));

  <span class="tok-comment">// Chot 2: Du 4 tuan luyen co gio tren /codelab (che nhan chu de, co phut thuc)</span>
  const c2 = [];
  const weeks = Array.isArray(kit.weeks) ? kit.weeks : [];
  if (weeks.length !== 4) c2.push(&#96;can du 4 tuan luyen, dang co &#36;{weeks.length}&#96;);
  weeks.forEach((w, idx) =&gt; {
    const sessions = Array.isArray(w.timedSessions) ? w.timedSessions : [];
    if (sessions.length &lt; 2) c2.push(&#96;Tuan &#36;{idx + 1}: can &gt;= 2 phien bam gio mu&#96;);
    for (const s of sessions) {
      if (!s.blindTopic) c2.push(&#96;Tuan &#36;{idx + 1} (&#36;{s.problemId}): phai tat nhan chu de (blindTopic: true)&#96;);
      if (!(s.minutes &gt;= 10 &amp;&amp; s.minutes &lt;= 60)) c2.push(&#96;Tuan &#36;{idx + 1} (&#36;{s.problemId}): so phut khong hop ly (&#36;{s.minutes})&#96;);
    }
  });
  if (c2.length === 0) passedChecks++; else issues.push(...c2.map((x) =&gt; &#96;[Chot 2] &#36;{x}&#96;));

  <span class="tok-comment">// Chot 3: So loi E1-E6 co luat sua cu the, Luat Tot nghiep &gt;= 2 va cung mau khac vo cho E2</span>
  const c3 = [];
  const logs = Array.isArray(kit.errorLog) ? kit.errorLog : [];
  if (logs.length &lt; 6) c3.push(&#96;so loi can &gt;= 6 muc da ghi, dang co &#36;{logs.length}&#96;);
  let graduated = 0;
  let hasE2NewSkin = false;
  for (const e of logs) {
    if (!VALID_ERR_CODES.has(e.code)) c3.push(&#96;ma loi khong hop le (&#36;{e.problemId}): &#36;{e.code}&#96;);
    const ruleLow = String(e.fixRule ?? '').toLowerCase();
    if (ruleLow.length &lt; 15 || VAGUE_RULES.some((v) =&gt; ruleLow.includes(v))) {
      c3.push(&#96;luat sua qua mo ho (&#36;{e.problemId}): "&#36;{e.fixRule}"&#96;);
    }
    if ((e.cleanStreak ?? 0) &gt;= 2) graduated++;
    if (e.code === 'E2' &amp;&amp; e.samePatternNewSkinId) hasE2NewSkin = true;
  }
  if (graduated &lt; 2) c3.push(&#96;can &gt;= 2 bai dat Luat Tot nghiep (cleanStreak &gt;= 2), dang co &#36;{graduated}&#96;);
  if (!hasE2NewSkin) c3.push('can it nhat 1 muc loi E2 co bai cung mau khac vo (samePatternNewSkinId)');
  if (c3.length === 0) passedChecks++; else issues.push(...c3.map((x) =&gt; &#96;[Chot 3] &#36;{x}&#96;));

  <span class="tok-comment">// Chot 4: Bang chung phien 2 bai trong 37 phut (Q1 &lt;= 18p, Q2 trong ngan sach con lai, co dry-run)</span>
  const c4 = [];
  const d2 = kit.twoProblemDrill ?? {};
  if (!(d2.q1Minutes &gt; 0 &amp;&amp; d2.q1Minutes &lt;= 18)) c4.push(&#96;Q1 phai &lt;= 18 phut, dang &#36;{d2.q1Minutes}&#96;);
  if (!(d2.q2Minutes &gt; 0 &amp;&amp; d2.q1Minutes + d2.q2Minutes &lt;= 37)) {
    c4.push(&#96;tong Q1+Q2 phai &lt;= 37 phut lam viec, dang &#36;{(d2.q1Minutes ?? 0) + (d2.q2Minutes ?? 0)}&#96;);
  }
  if (!Array.isArray(d2.edgeCasesTested) || d2.edgeCasesTested.length &lt; 3) {
    c4.push('can &gt;= 3 test bien tu viet (edgeCasesTested)');
  }
  if (!d2.dryRunCompleted) c4.push('thieu bang tu do tay truoc khi chot (dryRunCompleted: true)');
  if (c4.length === 0) passedChecks++; else issues.push(...c4.map((x) =&gt; &#96;[Chot 4] &#36;{x}&#96;));

  <span class="tok-comment">// Chot 5: Luyen dang ky thuat khac (Bai 2.4: debug / review / concurrency / pair)</span>
  const c5 = [];
  const ofd = kit.otherFormatDrill ?? {};
  if (!VALID_OTHER_FORMATS.has(ofd.format)) c5.push(&#96;format Bai 2.4 khong hop le: &#36;{ofd.format}&#96;);
  if (!ofd.evidenceFile || String(ofd.evidenceFile).length &lt; 5) c5.push('thieu tep bang chung evidenceFile');
  if (!ofd.p0FindingOrInvariant || String(ofd.p0FindingOrInvariant).length &lt; 15) {
    c5.push('thieu mo ta loi P0 hoac bat bien dong thoi (p0FindingOrInvariant)');
  }
  if (c5.length === 0) passedChecks++; else issues.push(...c5.map((x) =&gt; &#96;[Chot 5] &#36;{x}&#96;));

  <span class="tok-comment">// Chot 6: It nhat 2 phien mock (cap hoac ghi am) co du 4 truc tin hieu + moc phut bang chung</span>
  const c6 = [];
  const mocks = Array.isArray(kit.mockReviews) ? kit.mockReviews : [];
  if (mocks.length &lt; 2) c6.push(&#96;can &gt;= 2 phien mock co cham diem, dang co &#36;{mocks.length}&#96;);
  mocks.forEach((m, i) =&gt; {
    const s = m.scores ?? {};
    for (const ax of ['problemSolving', 'coding', 'communication', 'verification']) {
      if (!(s[ax] &gt;= 1 &amp;&amp; s[ax] &lt;= 4)) c6.push(&#96;Mock &#36;{i + 1}: diem &#36;{ax} phai trong 1..4&#96;);
    }
    if (!m.timestampedEvidence || !/&#92;d{1,2}:&#92;d{2}/.test(m.timestampedEvidence)) {
      c6.push(&#96;Mock &#36;{i + 1}: bang chung phai ghi moc phut (vd 14:20)&#96;);
    }
  });
  if (c6.length === 0) passedChecks++; else issues.push(...c6.map((x) =&gt; &#96;[Chot 6] &#36;{x}&#96;));

  <span class="tok-comment">// Chot 7: Trung thuc OA &amp; ve sinh nguon chinh thuc</span>
  const c7 = [];
  const hy = kit.integrity ?? {};
  if (hy.noCheatToolsUsed !== true || hy.sandboxedUnknownRepos !== true) {
    c7.push('phai xac nhan khong dung cong cu gian lan va luon co lap repo la');
  }
  const urls = Array.isArray(hy.officialOaRuleUrls) ? hy.officialOaRuleUrls : [];
  if (urls.length &lt; 1) c7.push('can &gt;= 1 URL chinh thuc kiem quy dinh OA');
  for (const u of urls) {
    try {
      const host = new URL(u).hostname;
      if (!OFFICIAL_OA_HOSTS.has(host)) c7.push(&#96;URL khong thuoc danh sach cong chinh thuc: &#36;{u}&#96;);
    } catch {
      c7.push(&#96;URL hong dinh dang: &#36;{u}&#96;);
    }
  }
  if (c7.length === 0) passedChecks++; else issues.push(...c7.map((x) =&gt; &#96;[Chot 7] &#36;{x}&#96;));

  return { ok: issues.length === 0, passedChecks, totalChecks: 7, issues };
}</code></pre>

<div class="out">=== BROKEN SAMPLE ===
FAIL: 24 issue(s) found (0/7 checks passed):
  - [Chot 1] thieu lien ket linkedMilestone1
  - [Chot 1] nhanh track khong hop le: Z
  - [Chot 2] can du 4 tuan luyen, dang co 1
  - [Chot 2] Tuan 1: can &gt;= 2 phien bam gio mu
  - [Chot 2] Tuan 1 (CL-01): phai tat nhan chu de (blindTopic: true)
  - [Chot 2] Tuan 1 (CL-01): so phut khong hop ly (5)
  - [Chot 3] so loi can &gt;= 6 muc da ghi, dang co 1
  - [Chot 3] ma loi khong hop le (CL-01): E9
  - [Chot 3] luat sua qua mo ho (CL-01): "be careful"
  - [Chot 3] can &gt;= 2 bai dat Luat Tot nghiep (cleanStreak &gt;= 2), dang co 0
  - [Chot 3] can it nhat 1 muc loi E2 co bai cung mau khac vo (samePatternNewSkinId)
  - [Chot 4] Q1 phai &lt;= 18 phut, dang 26
  - [Chot 4] tong Q1+Q2 phai &lt;= 37 phut lam viec, dang 46
  - [Chot 4] can &gt;= 3 test bien tu viet (edgeCasesTested)
  - [Chot 4] thieu bang tu do tay truoc khi chot (dryRunCompleted: true)
  - [Chot 5] format Bai 2.4 khong hop le: slides
  - [Chot 5] thieu tep bang chung evidenceFile
  - [Chot 5] thieu mo ta loi P0 hoac bat bien dong thoi (p0FindingOrInvariant)
  - [Chot 6] can &gt;= 2 phien mock co cham diem, dang co 1
  - [Chot 6] Mock 1: diem problemSolving phai trong 1..4
  - [Chot 6] Mock 1: diem verification phai trong 1..4
  - [Chot 6] Mock 1: bang chung phai ghi moc phut (vd 14:20)
  - [Chot 7] phai xac nhan khong dung cong cu gian lan va luon co lap repo la
  - [Chot 7] URL khong thuoc danh sach cong chinh thuc: https://leaked-oa-forum.example/answers

=== VALID SAMPLE ===
PASS: 7/7 checks passed — Milestone 2 kit is verified and ready for Chapter 3.</div>

<div class="callout ok"><p><strong>🎯 Đạt Mốc dự án 2 khi:</strong> (1) Thư mục <code>big-tech-kit/milestone-2/</code> chứa đủ nhật ký 4 tuần luyện bấm giờ mù trên <code>/codelab</code>, sổ lỗi <code>E1–E6</code>, ghi chú phiên 2 bài, bằng chứng Bài 2.4 và 2 phiếu chấm mock có mốc phút của chính bạn; (2) chạy <code>node chay/pvbt-2-6-lab/06-milestone2-validator.mjs</code> với JSON thật của bạn in ra <code>PASS: 7/7 checks passed</code>; và (3) commit/tag đã được lưu gọn trong repo chuẩn bị cá nhân.</p></div>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p><strong>Phần 1 — Toán cửa ải chính xác, ràng buộc thời gian Q1→Q2 và độ nhạy cổ chai (<code>03-solution-sprint-sim.py</code>):</strong> Trước hết tự tính tay cho hồ sơ <code>A_Random_Grind</code>. Nói bằng lời đời thường: nếu Q1 xong trong 18 phút ở 45% số buổi (lúc đó Q2 có 48% cơ hội qua) và tràn quá 18 phút ở 55% số buổi còn lại (lúc đó Q2 tụt xuống còn 12%), thì xác suất hiệu dụng qua Q2 là trung bình có trọng số <code>P(Q2 | Q1) = 0,45 × 0,48 + 0,55 × 0,12 = 0,216 + 0,066 = 0,2820</code>. Nhân liền bốn cửa ải độc lập ra <code>P_loop = p_oa × p_q1 × P(Q2 | Q1) × p_comm = 0,65 × 0,70 × 0,2820 × 0,25 = 0,0320775 ≈ 3,21%</code> — thấp hơn con số trung bình ảo 51,2% ở mã khởi đầu tới hơn <strong>15 lần</strong>! Bây giờ đối chiếu công thức tính tay đó với 10.000 vòng mô phỏng tổng hợp bằng NumPy:</p>

<pre><code class="language-python"><span class="tok-comment"># 03-solution-sprint-sim.py — Loi giai tham khao Viec 1 (Python + NumPy)</span>
<span class="tok-comment"># LUU Y: Moi tham so la MO HINH GIANG DAY GIA DINH (seed=42), khong phai so lieu noi bo cua cong ty nao.</span>
<span class="tok-comment"># Chay: .venv/bin/python chay/pvbt-2-6-lab/03-solution-sprint-sim.py</span>

import numpy as np

np.set_printoptions(precision=4, suppress=True)

PROFILES = {
    "A_Random_Grind": {
        "p_oa": 0.65, "p_q1": 0.70,
        "p_q2_fast": 0.48, "p_q2_slow": 0.12,
        "p_q1_on_time": 0.45, "p_comm": 0.25,
    },
    "B_Timed_No_Log": {
        "p_oa": 0.78, "p_q1": 0.80,
        "p_q2_fast": 0.65, "p_q2_slow": 0.22,
        "p_q1_on_time": 0.70, "p_comm": 0.55,
    },
    "C_Ch2_System": {
        "p_oa": 0.88, "p_q1": 0.90,
        "p_q2_fast": 0.82, "p_q2_slow": 0.35,
        "p_q1_on_time": 0.88, "p_comm": 0.88,
    },
}


def exact_loop_pass_prob(p: dict[str, float]) -&gt; tuple[float, float]:
    p_q2_eff = p["p_q1_on_time"] * p["p_q2_fast"] + (1.0 - p["p_q1_on_time"]) * p["p_q2_slow"]
    p_loop = p["p_oa"] * p["p_q1"] * p_q2_eff * p["p_comm"]
    return p_q2_eff, p_loop


def simulate_loops(p: dict[str, float], n_trials: int, rng: np.random.Generator) -&gt; dict[str, float]:
    oa_ok = rng.random(n_trials) &lt; p["p_oa"]
    q1_ok = rng.random(n_trials) &lt; p["p_q1"]
    q1_fast = rng.random(n_trials) &lt; p["p_q1_on_time"]
    q2_prob = np.where(q1_fast, p["p_q2_fast"], p["p_q2_slow"])
    q2_ok = rng.random(n_trials) &lt; q2_prob
    comm_ok = rng.random(n_trials) &lt; p["p_comm"]
    all_ok = oa_ok &amp; q1_ok &amp; q2_ok &amp; comm_ok
    fail_comm_only = oa_ok &amp; q1_ok &amp; q2_ok &amp; (~comm_ok)
    return {"pass_rate": float(np.mean(all_ok)), "silent_tragedy": float(np.mean(fail_comm_only))}


def ascii_bar(rate: float, width: int = 30) -&gt; str:
    filled = int(round(rate * width))
    return "#" * filled + "." * (width - filled)


def main() -&gt; None:
    a = PROFILES["A_Random_Grind"]
    q2_a, loop_a = exact_loop_pass_prob(a)
    print("=== 1. KIEM CHUNG TINH TAY (A_Random_Grind) ===")
    print(f"p_q2_eff = 0.45*0.48 + 0.55*0.12 = {q2_a:.4f}")
    print(f"P_loop   = 0.65 * 0.70 * {q2_a:.4f} * 0.25 = {loop_a:.4f} ({loop_a * 100:.2f}%)")

    rng = np.random.default_rng(42)
    n_trials = 10_000
    print(f"&#92;n=== 2. MO PHONG MONTE CARLO ({n_trials} vong, seed=42, du lieu tong hop) ===")
    for name, prof in PROFILES.items():
        q2_eff, exact = exact_loop_pass_prob(prof)
        mc = simulate_loops(prof, n_trials, rng)
        bar = ascii_bar(mc["pass_rate"])
        print(
            f"{name:15s} | exact={exact * 100:5.2f}% | MC={mc['pass_rate'] * 100:5.2f}% "
            f"| [{bar}] | code_ok_but_comm_fail={mc['silent_tragedy'] * 100:5.2f}%"
        )

    print("&#92;n=== 3. DO NHAY CO CHAI (+0.15 tung cua ai cho B_Timed_No_Log) ===")
    base = PROFILES["B_Timed_No_Log"]
    _, base_p = exact_loop_pass_prob(base)
    deltas = []
    for key, label in [
        ("p_oa", "OA + partial credit (E1/E3)"),
        ("p_q1", "Q1 accuracy (E2/E4)"),
        ("p_q1_on_time", "Q1 &lt;= 18m pacing (E5)"),
        ("p_q2_fast", "Q2 medium/hard (E2)"),
        ("p_comm", "Comm + dry-run test (E3/E6)"),
    ]:
        mod = dict(base)
        mod[key] = min(0.99, mod[key] + 0.15)
        _, new_p = exact_loop_pass_prob(mod)
        deltas.append((new_p - base_p, label, base[key], mod[key], new_p))
    deltas.sort(reverse=True)
    for gain, label, old_v, new_v, new_p in deltas:
        print(f"  {label:30s}: {old_v:.2f}-&gt;{new_v:.2f} =&gt; P_loop={new_p * 100:5.2f}% (+{gain * 100:4.2f} pp)")

    assert abs(q2_a - 0.2820) &lt; 1e-9
    assert abs(loop_a - 0.0320775) &lt; 1e-9
    assert deltas[0][1] == "Comm + dry-run test (E3/E6)"
    print("&#92;nOK 3/3 (exact math + bottleneck ranking verified)")


if __name__ == "__main__":
    main()</code></pre>

<div class="out">=== 1. KIEM CHUNG TINH TAY (A_Random_Grind) ===
p_q2_eff = 0.45*0.48 + 0.55*0.12 = 0.2820
P_loop   = 0.65 * 0.70 * 0.2820 * 0.25 = 0.0321 (3.21%)

=== 2. MO PHONG MONTE CARLO (10000 vong, seed=42, du lieu tong hop) ===
A_Random_Grind  | exact= 3.21% | MC= 2.95% | [#.............................] | code_ok_but_comm_fail= 9.90%
B_Timed_No_Log  | exact=17.88% | MC=18.27% | [#####.........................] | code_ok_but_comm_fail=14.32%
C_Ch2_System    | exact=53.22% | MC=52.86% | [################..............] | code_ok_but_comm_fail= 7.59%

=== 3. DO NHAY CO CHAI (+0.15 tung cua ai cho B_Timed_No_Log) ===
  Comm + dry-run test (E3/E6)   : 0.55-&gt;0.70 =&gt; P_loop=22.76% (+4.88 pp)
  Q2 medium/hard (E2)           : 0.65-&gt;0.80 =&gt; P_loop=21.48% (+3.60 pp)
  OA + partial credit (E1/E3)   : 0.78-&gt;0.93 =&gt; P_loop=21.32% (+3.44 pp)
  Q1 accuracy (E2/E4)           : 0.80-&gt;0.95 =&gt; P_loop=21.23% (+3.35 pp)
  Q1 &lt;= 18m pacing (E5)         : 0.70-&gt;0.85 =&gt; P_loop=20.09% (+2.21 pp)

OK 3/3 (exact math + bottleneck ranking verified)</div>

<p>Nhìn vào bảng độ nhạy cho hồ sơ <code>B_Timed_No_Log</code>: kéo trục Giao tiếp + tự dò tay (<code>E3/E6</code>) tăng thêm <code>+0,15</code> mang lại mức bật lớn nhất (<code>+4,88 điểm %</code>), vượt cả việc cày thêm Q2 khó (<code>+3,60 điểm %</code>), vì tới <code>14,32%</code> số vòng mô phỏng đã giải xong cả hai bài nhưng vẫn trượt oan do im lặng hoặc bỏ test biên.</p>

<p><strong>Phần 2 — Bảng tự dò tay (dry-run) cho ca <code>H3_all_busy_chain</code> (Việc 4):</strong> Dò từng bước trên <code>weights = [5, 2, 9]</code> (bàn 0 nặng 5, bàn 1 nặng 2, bàn 2 nặng 9) và <code>durations = [5, 5, 5, 1, 1]</code> trước khi đọc mã lời giải:</p>
<table>
  <thead>
    <tr><th>Job <code>i</code> (giờ đến)</th><th><code>curTime</code> trước</th><th>Nhảy đồng hồ?</th><th>Giải phóng vào <code>free</code></th><th>Chọn <code>(w, id)</code></th><th>Trạng thái <code>busy</code> mới <code>(freeAt, w, id)</code></th></tr>
  </thead>
  <tbody>
    <tr><td>0 (t=0, d=5)</td><td>0</td><td>Không</td><td>ban đầu: (2,1), (5,0), (9,2)</td><td><strong>(2, 1)</strong> → id <code>1</code></td><td>[(5,2,1)]</td></tr>
    <tr><td>1 (t=1, d=5)</td><td>1</td><td>Không</td><td>không</td><td><strong>(5, 0)</strong> → id <code>0</code></td><td>[(5,2,1), (6,5,0)]</td></tr>
    <tr><td>2 (t=2, d=5)</td><td>2</td><td>Không</td><td>không</td><td><strong>(9, 2)</strong> → id <code>2</code></td><td>[(5,2,1), (6,5,0), (7,9,2)]</td></tr>
    <tr><td>3 (t=3, d=1)</td><td>3</td><td>Có → <strong>5</strong></td><td>(2, 1)</td><td><strong>(2, 1)</strong> → id <code>1</code></td><td>[(6,2,1), (6,5,0), (7,9,2)]</td></tr>
    <tr><td>4 (t=4, d=1)</td><td>5</td><td>Có → <strong>6</strong></td><td><strong>CẢ HAI (2,1) &amp; (5,0)</strong></td><td><strong>(2, 1)</strong> → id <code>1</code></td><td>[(7,2,1), (7,9,2)] &amp; free=[(5,0)]</td></tr>
  </tbody>
</table>
<p>Chú ý Job 4: cả bàn <code>0</code> (trọng số 5) lẫn bàn <code>1</code> (trọng số 2) đều xong ở <code>t = 6</code>. Vòng quét lỗi dừng ngay tại bàn <code>0</code> nên trả sai <code>[1, 0, 2, 1, 0]</code>; vòng <code>while</code> giải phóng toàn bộ sang <code>free</code> bảo đảm bàn <code>1</code> thắng và trả đúng <code>[1, 0, 2, 1, 1]</code>.</p>

<p><strong>Phần 3 — Bộ điều phối Hai Min-Heap bằng Python (<code>04-solution-router.py</code>):</strong></p>

<pre><code class="language-python"><span class="tok-comment"># 04-solution-router.py — Loi giai tham khao Viec 2 (Python 3.11+)</span>
<span class="tok-comment"># Hai Min-Heap: O((n + m) log m) thoi gian, O(m) bo nho phu.</span>
<span class="tok-comment"># Chay: .venv/bin/python chay/pvbt-2-6-lab/04-solution-router.py</span>

import heapq
import random
import time


def route_calibration_jobs(weights: list[int], durations: list[int]) -&gt; list[int]:
    if not weights:
        raise ValueError("weights must not be empty")
    if not durations:
        return []

    free_benches = [(w, idx) for idx, w in enumerate(weights)]
    heapq.heapify(free_benches)
    busy_benches: list[tuple[int, int, int]] = []

    ans = [0] * len(durations)
    current_time = 0

    for arrival, dur in enumerate(durations):
        if dur &lt; 0:
            raise ValueError("duration must be non-negative")
        if arrival &gt; current_time:
            current_time = arrival

        <span class="tok-comment"># Nhay dong ho toi moc ranh som nhat neu tat ca ban deu ban</span>
        if not free_benches and busy_benches[0][0] &gt; current_time:
            current_time = busy_benches[0][0]

        <span class="tok-comment"># Giai phong TAT CA ban ranh tai hoac truoc current_time</span>
        while busy_benches and busy_benches[0][0] &lt;= current_time:
            _, w, idx = heapq.heappop(busy_benches)
            heapq.heappush(free_benches, (w, idx))

        w, idx = heapq.heappop(free_benches)
        ans[arrival] = idx
        heapq.heappush(busy_benches, (current_time + dur, w, idx))

    return ans


def brute_force_oracle(weights: list[int], durations: list[int]) -&gt; list[int]:
    m = len(weights)
    busy_until = [0] * m
    ans = []
    cur_t = 0
    for arrival, dur in enumerate(durations):
        if arrival &gt; cur_t:
            cur_t = arrival
        avail = [i for i in range(m) if busy_until[i] &lt;= cur_t]
        if not avail:
            cur_t = min(busy_until)
            avail = [i for i in range(m) if busy_until[i] &lt;= cur_t]
        chosen = min(avail, key=lambda i: (weights[i], i))
        busy_until[chosen] = cur_t + dur
        ans.append(chosen)
    return ans


def main() -&gt; None:
    tests = [
        ("T1_basic", [3, 1, 2], [2, 2, 1], [1, 2, 1]),
        ("T2_reuse", [2, 5], [1, 1, 1], [0, 0, 0]),
        ("T3_tie_id", [4, 4], [2, 2], [0, 1]),
        ("T4_lexical_weight", [10, 2, 3], [2, 2], [1, 2]),
        ("T5_simultaneous_release", [5, 1], [4, 3, 2], [1, 0, 1]),
        ("T6_all_busy_chain", [5, 2, 9], [5, 5, 5, 1, 1], [1, 0, 2, 1, 1]),
        ("T7_zero_duration", [10, 2], [0, 0, 0], [1, 1, 1]),
        ("T8_single_bench", [7], [3, 2, 5, 1], [0, 0, 0, 0]),
        ("T9_empty_jobs", [3, 1], [], []),
        ("T10_queue_backlog", [3, 3, 2], [1, 2, 3, 2, 1, 2], [2, 2, 0, 2, 1, 2]),
    ]
    for name, w, d, want in tests:
        assert route_calibration_jobs(w, d) == want, name
    print(f"OK {len(tests)}/{len(tests)} (unit + hidden edge cases)")

    rng = random.Random(42)
    oracle_runs = 250
    for trial in range(oracle_runs):
        m = rng.randint(1, 12)
        n = rng.randint(0, 40)
        w = [rng.randint(1, 25) for _ in range(m)]
        d = [rng.randint(0, 12) for _ in range(n)]
        assert route_calibration_jobs(w, d) == brute_force_oracle(w, d), f"trial {trial}"
    print(f"Oracle {oracle_runs}/{oracle_runs} matched brute force")

    m_big, n_big = 500, 50_000
    w_big = [rng.randint(1, 1000) for _ in range(m_big)]
    d_big = [rng.randint(1, 300) for _ in range(n_big)]
    t0 = time.perf_counter()
    res_big = route_calibration_jobs(w_big, d_big)
    elapsed_ms = (time.perf_counter() - t0) * 1000.0
    print(
        f"Benchmark n={n_big}, m={m_big} -&gt; first5={res_big[:5]}, last={res_big[-1]} "
        f"in {elapsed_ms:.2f} ms (1 run, authoring machine)"
    )


if __name__ == "__main__":
    main()</code></pre>

<div class="out">OK 10/10 (unit + hidden edge cases)
Oracle 250/250 matched brute force
Benchmark n=50000, m=500 -&gt; first5=[0, 186, 196, 455, 284], last=40 in 49.08 ms (1 run, authoring machine)</div>

<p><strong>Phần 4 — Tự viết <code>MinHeap</code> gọn và vá <code>BatchQuotaGuardFixed</code> trong Node.js (<code>05-solution-router.mjs</code>):</strong> Quan sát cách lớp đống nhị phân gói gọn trong ~35 dòng sạch sẽ và cách <code>KeyedMutex</code> xếp hàng các lượt gọi trùng <code>labId</code> mà vẫn cho phép phòng lab khác chạy song song:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 05-solution-router.mjs — Loi giai tham khao Viec 2 &amp; 3 (Node.js)</span>
<span class="tok-comment">// Chay: node chay/pvbt-2-6-lab/05-solution-router.mjs</span>

import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

export class MinHeap {
  constructor(compare) { this.a = []; this.cmp = compare; }
  get size() { return this.a.length; }
  peek() { return this.a[0]; }
  push(val) {
    const a = this.a;
    a.push(val);
    let i = a.length - 1;
    while (i &gt; 0) {
      const p = (i - 1) &gt;&gt; 1;
      if (this.cmp(a[i], a[p]) &gt;= 0) break;
      [a[i], a[p]] = [a[p], a[i]];
      i = p;
    }
  }
  pop() {
    const a = this.a;
    if (a.length === 0) return undefined;
    const top = a[0];
    const last = a.pop();
    if (a.length &gt; 0) {
      a[0] = last;
      let i = 0;
      const n = a.length;
      while (true) {
        let best = i;
        const l = (i &lt;&lt; 1) + 1;
        const r = l + 1;
        if (l &lt; n &amp;&amp; this.cmp(a[l], a[best]) &lt; 0) best = l;
        if (r &lt; n &amp;&amp; this.cmp(a[r], a[best]) &lt; 0) best = r;
        if (best === i) break;
        [a[i], a[best]] = [a[best], a[i]];
        i = best;
      }
    }
    return top;
  }
}

export function routeCalibrationJobs(weights, durations) {
  if (weights.length === 0) throw new Error('weights must not be empty');
  if (durations.length === 0) return [];
  const free = new MinHeap((x, y) =&gt; (x[0] !== y[0] ? x[0] - y[0] : x[1] - y[1]));
  const busy = new MinHeap((x, y) =&gt; (x[0] !== y[0] ? x[0] - y[0] : x[1] !== y[1] ? x[1] - y[1] : x[2] - y[2]));
  for (let i = 0; i &lt; weights.length; i++) free.push([weights[i], i]);

  const ans = new Array(durations.length);
  let curTime = 0;
  for (let arrival = 0; arrival &lt; durations.length; arrival++) {
    const dur = durations[arrival];
    if (dur &lt; 0) throw new Error('duration must be non-negative');
    if (arrival &gt; curTime) curTime = arrival;
    if (free.size === 0 &amp;&amp; busy.peek()[0] &gt; curTime) curTime = busy.peek()[0];
    while (busy.size &gt; 0 &amp;&amp; busy.peek()[0] &lt;= curTime) {
      const [, w, id] = busy.pop();
      free.push([w, id]);
    }
    const [w, id] = free.pop();
    ans[arrival] = id;
    busy.push([curTime + dur, w, id]);
  }
  return ans;
}

export class BatchQuotaGuardFixed {
  constructor(maxSlots) {
    this.maxSlots = maxSlots;
    this.used = new Map();
    this.chains = new Map();
  }
  async _withKeyLock(key, fn) {
    const prev = this.chains.get(key) ?? Promise.resolve();
    let release;
    const next = new Promise((r) =&gt; { release = r; });
    const tail = prev.then(() =&gt; next);
    this.chains.set(key, tail);
    await prev;
    try {
      return await fn();
    } finally {
      release();
      if (this.chains.get(key) === tail) this.chains.delete(key);
    }
  }
  reserve(labId, delayMs = 2) {
    return this._withKeyLock(labId, async () =&gt; {
      const cur = this.used.get(labId) ?? 0;
      if (cur &gt;= this.maxSlots) return { ok: false, used: cur };
      await new Promise((r) =&gt; setTimeout(r, delayMs));
      this.used.set(labId, cur + 1);
      return { ok: true, used: cur + 1 };
    });
  }
}</code></pre>

<div class="out">OK 10/10 (Node.js Two-Min-Heap unit + hidden tests)
Oracle 200/200 matched brute force
Benchmark n=50000, m=500 -&gt; first5=[25, 242, 97, 291, 130], last=67 in 31.43 ms (1 run, authoring machine)
Concurrency OK: LAB-A approved=3/20, LAB-B approved=3/10 (maxSlots=3) in 10.89 ms</div>

<p><strong>Thống kê sổ lỗi bằng <code>pandas</code> (tuỳ chọn chạy trên máy bạn):</strong> Khi xuất sổ lỗi Mốc 2 ra tệp CSV, bạn có thể đếm Pareto theo tuần bằng ba dòng <code>pandas</code> <em>(đoạn này không chạy trong bài — máy soạn không cài <code>pandas</code>; trên máy bạn cài <code>uv add pandas</code> hoặc <code>pip install pandas</code> rồi chạy, kết quả nhóm lỗi sẽ tương đương công cụ sổ lỗi ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-5-ke-hoach-luyen">Bài 2.5</a>)</em>:</p>

<pre><code class="language-python"><span class="tok-comment"># Chay tren may ca nhan sau khi cai pandas (khong chay tren may soan)</span>
import pandas as pd

df = pd.read_csv("big-tech-kit/milestone-2/error-log.csv")
pareto = df.groupby("code").agg(count=("problemId", "count"), graduated=("cleanStreak", lambda s: (s &gt;= 2).sum()))
print(pareto.sort_values("count", ascending=False))</code></pre>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thêm thời gian nguội máy (cooldown) cho LabFlow:</strong> Mở rộng <code>routeCalibrationJobs</code> sao cho mỗi bàn sau khi xong một job cần nghỉ thêm <code>cooldown</code> giây trước khi quay lại <code>free</code> — rồi chứng minh bằng bài kiểm oracle mới rằng bất biến Hai Min-Heap vẫn đúng tuyệt đối.</li>
  <li><strong>Thêm cầu dao ngắt bàn lỗi (circuit breaker):</strong> Lấy cảm hứng từ cổng LLM của <code>notes.example</code> (nghỉ cổng 10 phút khi gặp <code>401/403</code>), thêm sự kiện <code>disableBench(id, untilTime)</code> vào bộ điều phối và xử lý tình huống mọi bàn đều tạm bị ngắt.</li>
  <li><strong>Chạy một buổi mock cặp trọn vẹn 45 phút:</strong> Kết hợp <code>04-solution-router.py</code> (hoặc <code>05-solution-router.mjs</code>) với một người bạn đóng vai giám khảo: 35 phút giải + dò tay + test, 10 phút chấm đủ 4 trục có mốc phút, rồi đưa phiếu chấm vào <code>06-milestone2-validator.mjs</code>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy <code>.venv/bin/python chay/pvbt-2-6-lab/01-starter-sprint-sim.py</code> và <code>node chay/pvbt-2-6-lab/02-starter-router-debug.mjs</code> để tự thấy con số trung bình gây hiểu nhầm, cảnh <code>Sample 3/3 | Hidden 0/4</code> và lỗi đặt vượt chỗ <code>20/20</code>.</li>
  <li>Chạy <code>.venv/bin/python chay/pvbt-2-6-lab/03-solution-sprint-sim.py</code>, sau đó thay số tự đánh giá thật của bạn vào <code>PROFILES["B_Timed_No_Log"]</code> để xác định đúng cổ chai đáng ưu tiên sửa nhất.</li>
  <li>Tự cài hoặc rà từng dòng <code>route_calibration_jobs</code> trong <code>chay/pvbt-2-6-lab/04-solution-router.py</code> và <code>MinHeap</code> + <code>BatchQuotaGuardFixed</code> trong <code>chay/pvbt-2-6-lab/05-solution-router.mjs</code>; thêm một ca biên mới toàn <code>duration = 0</code> với <code>weights = [100, 20, 20]</code> rồi kiểm chứng vẫn xanh.</li>
  <li>Sao chép cấu trúc <code>validSample</code> trong <code>chay/pvbt-2-6-lab/06-milestone2-validator.mjs</code>, thay toàn bộ bằng dữ liệu thật 4 tuần luyện <code>/codelab</code>, sổ lỗi <code>E1–E6</code> và phiếu chấm mock của bạn rồi chạy kiểm định.</li>
</ol>
<p><strong>Đạt khi:</strong> <code>03-solution-sprint-sim.py</code> in <code>OK 3/3</code>, cả <code>04-solution-router.py</code> lẫn <code>05-solution-router.mjs</code> đều in <code>OK 10/10</code> + <code>Oracle</code> + <code>Concurrency OK</code>, và <code>06-milestone2-validator.mjs</code> in <code>PASS: 7/7 checks passed</code> trên dữ liệu Mốc dự án 2 thật của bạn. Bước tiếp theo: chốt kiểm tra Chương 2 ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-7-quiz">Bài 2.7 (Kiểm tra Chương 2)</a> trước khi bước vào <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-3-1-neu-da-hoc-mau">Chương 3 (Thuật toán nâng cao)</a> và phần code đồng thời ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-3-8-dong-thoi">Bài 3.8</a>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Chained gate probability (xác suất nối chuỗi cửa ải)</span><span class="v">Nhân các xác suất vượt qua độc lập của OA, Q1, Q2 và Giao tiếp/Kiểm thử thay vì lấy trung bình cộng.</span></div>
  <div class="kv"><span class="k">Two-Min-Heap pattern (mẫu Hai Min-Heap)</span><span class="v">Ghép một đống <code>free</code> và một đống <code>busy</code> để điều phối tài nguyên theo độ ưu tiên và thời điểm rảnh trong <code>O((n + m) log m)</code>.</span></div>
  <div class="kv"><span class="k">Batch release on time-jump (giải phóng đồng loạt khi nhảy giờ)</span><span class="v">Dùng vòng <code>while</code> rút mọi tài nguyên có <code>freeTime &lt;= currentTime</code> để giữ đúng quy tắc phân định hoà.</span></div>
  <div class="kv"><span class="k">Differential oracle test (kiểm thử đối chiếu vét cạn)</span><span class="v">So kết quả thuật toán tối ưu với hàm vét cạn đơn giản trên hàng trăm bộ dữ liệu nhỏ sinh ngẫu nhiên.</span></div>
  <div class="kv"><span class="k">TOCTOU async race (tranh chấp bất đồng bộ kiểm-rồi-dùng)</span><span class="v">Lỗi nhiều lượt gọi song song cùng lọt qua điều kiện kiểm tra trước khi lượt đầu qua <code>await</code> kịp ghi cập nhật.</span></div>
  <div class="kv"><span class="k">KeyedMutex (khoá bất đồng bộ theo khoá)</span><span class="v">Chuỗi Promise theo từng mã tài nguyên giúp tuần tự hoá đoạn găng cùng mã trong một tiến trình Node.js.</span></div>
  <div class="kv"><span class="k">Milestone 2 validator (cổng kiểm Mốc dự án 2)</span><span class="v">Script kiểm tự động 7 chốt cho lịch 4 tuần <code>/codelab</code>, sổ lỗi <code>E1–E6</code>, phiếu mock có mốc phút và nguồn OA chính thức.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Nhân nối chuỗi bốn cửa ải của Chương 2 cho thấy vì sao code trong im lặng hoặc để Q1 ăn lố giờ làm xác suất qua vòng tụt sâu hơn rất nhiều so với con số trung bình ngây thơ.</li>
  <li>Qua <code>3/3</code> sample test nhỏ trên OA vẫn dễ giấu lỗi so sánh chuỗi, lỗi quá giờ <code>O(n · m)</code> và lỗi phân định hoà đồng thời — luôn tự viết ca biên và kiểm đối chiếu vét cạn (oracle).</li>
  <li>Ứng viên Node.js cần viết vững một lớp <code>MinHeap</code> ~35 dòng khi JavaScript không có sẵn, đồng thời nắm ranh giới giữa <code>KeyedMutex</code> một tiến trình với lệnh <code>UPDATE</code> nguyên tử trong PostgreSQL cho hệ nhiều container.</li>
  <li>Bảng tự dò tay từng bước trên ca biên khó nhất (<code>H3_all_busy_chain</code>) tạo tín hiệu Kiểm thử rõ ràng trên phiếu chấm big tech mà không cần dựa vào trình biên dịch.</li>
  <li>Chốt Mốc dự án 2 xanh <code>7/7</code> biến 4 tuần luyện <code>/codelab</code>, sổ lỗi <code>E1–E6</code> và các phiếu mock ghi mốc phút thành bằng chứng bền vững đi thẳng vào Chương 11 và Chương 12.</li>
</ul>

<a class="link-card" href="https://support.hackerrank.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Trung tâm hỗ trợ HackerRank (HackerRank Support)</span><span class="lc-sub">Tài liệu chính thức về môi trường làm bài, test ẩn và quy định đánh giá OA.</span></span>
</a>
<a class="link-card" href="https://codesignal.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Trang chính thức CodeSignal</span><span class="lc-sub">Tổng quan chính thức về định dạng bài đánh giá nhiều cấp và môi trường IDE trình duyệt.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Amazon — Chuẩn bị phỏng vấn SDE II</span><span class="lc-sub">Hướng dẫn chính thức về kỳ vọng coding, cấu trúc dữ liệu, kiểm thử và giao tiếp.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Google — Cách Google tuyển dụng (How We Hire)</span><span class="lc-sub">Trang chính thức về phỏng vấn chuẩn hoá, đánh giá theo bằng chứng và hội đồng tuyển dụng.</span></span>
</a>
<a class="link-card" href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">Meta — Chuẩn bị vòng Onsite cho Software Engineer</span><span class="lc-sub">Tài liệu chính thức nhấn mạnh tốc độ giải quyết vấn đề, mã sạch và tự dò tay (dry-run).</span></span>
</a>
<a class="link-card" href="https://www.techinterviewhandbook.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tech Interview Handbook</span><span class="lc-sub">Cẩm nang cộng đồng có cấu trúc về lịch luyện coding, rubric tự chấm và checklist ca biên.</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Blog bảo mật PyPI — Phân tích tấn công chuỗi cung ứng Ultralytics (12/2024)</span><span class="lc-sub">Báo cáo sự cố chính thức giải thích vì sao gói lạ và repo take-home chưa kiểm chứng phải luôn chạy trong hộp cát.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.7 — Chapter 2 quiz|||2.7 — Kiểm tra Chương 2",
      slug: "pvbt-2-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 2: nhịp hai bài và phá điều kiện tiên quyết, test ẩn OA và điểm từng phần, an toàn chống OA giả mạo, phiếu chấm bốn trục tín hiệu, đổi hướng giữa vòng, review code ưu tiên P0 và gỡ lỗi mã lạ, đồng thời TOCTOU/deadlock, cùng chu kỳ luyện mù Code Lab với sổ lỗi E1–E6.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.7 · Chapter 2 Quiz</span>
<h2>Check whether you can execute timed big-tech coding loops cleanly under pressure</h2>
<p class="lead">Eight scenario-based questions covering every teaching lesson in Chapter 2 in exact order — from two-problem pacing and broken pattern preconditions (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-1-neu-da-hoc-dsa">2.1</a>), online assessment hidden tests, partial-credit math, and fake-OA security (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-2-oa">2.2</a>), four-axis big-tech scorecards and mid-round pivot recovery (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-3-cham-big-tech">2.3</a>), unfamiliar-codebase debugging, P0-first code review, and Node.js/multi-thread concurrency (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-4-dang-khac">2.4</a>), to the weekly Code Lab blind-practice cycle, <code>E1–E6</code> error log, and weekly pair mocks (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-5-ke-hoach-luyen">2.5</a>). Finish this 12-minute check from memory — alongside <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-6-lab">Lab 2</a> — before moving into <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-3-1-neu-da-hoc-mau">Chapter 3</a>.</p>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-5-quiz">Coding Interview Prep 10.5 — Chapter 10 Quiz</a> and <a href="/courses/interview-prep/learn?lessonSlug=pv-7-6-quiz">IT Interview Prep 7.6 — Chapter 7 Quiz</a>: core algorithm patterns, basic Big-O, stdin/stdout templates, 30 speaking phrases, and dry-run table mechanics. This quiz does not re-test those basics — it focuses strictly on what decides big-tech and regional technical rounds: two-problem time splits, precondition traps, hidden OA edge cases, partial-credit scoring, four-axis scorecards, mid-round pivots, debugging/review/concurrency rounds, and error-driven weekly training. Aim for at least <strong>7/8</strong>; if any question trips you up, revisit the linked lesson before starting Chapter 3.</p></div>

<h3>Self-check before you start</h3>
<p>Run this six-point check from memory before pressing Start — like a pilot checking instruments before a timed simulator exam:</p>
<ul>
  <li><strong>I can pace two problems and catch broken preconditions:</strong> protect the ~15 min Q1 + ~22 min Q2 budget inside a 37-minute working window, spot when negative values break a standard sliding window, and switch to Prefix Sum + Monotonic Deque (without <code>Array.shift()</code> in Node.js).</li>
  <li><strong>I can survive hidden OA tests and optimize partial credit:</strong> know why "3/3 sample tests passed" proves nothing, avoid default lexicographic <code>Array.prototype.sort()</code> and wrong tie-breaking on half-open intervals <code>[start, end)</code>, lock partial credit early via <code>S = &Sigma; W<sub>i</sub> &times; (k<sub>i</sub> / m<sub>i</sub>)</code>, and refuse untrusted <code>.zip</code> "test repos" on machines holding real keys.</li>
  <li><strong>I can read a four-axis big-tech scorecard accurately:</strong> explain why silent working code leaves Communication and Verification as "No Signal," whereas catching and fixing one local bug (like <code>cur_end = max(cur_end, end)</code>) during self-testing creates strong positive Hire evidence.</li>
  <li><strong>I can pivot cleanly when a mid-round approach breaks:</strong> escape the sunk-cost trap with <code>Stop &rarr; Name &rarr; Salvage &rarr; Pivot</code> instead of bolting on desperate <code>if</code> patches after a counterexample disproves a greedy heuristic.</li>
  <li><strong>I can handle debugging, code review, and concurrency formats:</strong> trace failing tests on demand for minimal fixes, triage PR reviews P0-first (IDOR, negative/boolean amounts) with Severity + Impact + Fix, recognize Node.js TOCTOU races across <code>await</code>, and eliminate multi-thread deadlocks with canonical lock ordering instead of a global lock.</li>
  <li><strong>I can run a closed weekly loop on <code>/codelab</code>:</strong> drill blind (hidden topic tags, 25-minute hard cap), classify mistakes into <code>E1–E6</code>, prioritize top-2 Pareto error classes with the Graduation Rule (<code>cleanStreak &gt;= 2</code>, same-pattern different-skin for <code>E2</code>), and run weekly pair (or recorded solo) mocks.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — the two mistakes learners make most often on Chapter 2 questions.</strong> First, treating an automated green checkmark ("Accepted" or "3/3 sample passed") as sufficient proof in human-graded loops or hidden-test OAs — forgetting that silent code scores "No Signal" on half the rubric and sample tests rarely include tie-breaking boundaries, lexicographic JS <code>.sort()</code> traps, or <code>n = 50,000</code> scale. Second, letting intuition override small structural checks: assuming single-threaded Node.js cannot suffer race conditions across <code>await</code>, wrapping every thread in one global mutex to "fix" deadlock, or drilling tagged problem lists while peeking at solutions after 5 minutes. Verify both the invariant and the operational consequence before choosing.</p></div>

<h3>Chapter 2 map — what these 8 questions test</h3>
<p>The eight questions follow Lessons 2.1 through 2.5 in exact order (one to two real-world scenarios per lesson):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Q1 · 2.1</span><span class="lz-t">Two-Problem Pace &amp; Preconditions</span><span class="lz-d">Budgeting 37 working minutes across Q1 + Q2; negative token deltas breaking Sliding Window &rarr; Prefix Sum + Monotonic Deque.</span></div>
  <div class="lz-step"><span class="lz-k">Q2–Q3 · 2.2</span><span class="lz-t">OA Hidden Tests, Partial Credit &amp; Safety</span><span class="lz-d">Half-open <code>[start, end)</code> tie-breaking + JS <code>.sort()</code> trap; partial-credit math (<code>S = &Sigma; W<sub>i</sub>(k<sub>i</sub>/m<sub>i</sub>)</code>) &amp; fake-OA malware defense.</span></div>
  <div class="lz-step"><span class="lz-k">Q4–Q5 · 2.3</span><span class="lz-t">Scorecards &amp; Mid-Round Recovery</span><span class="lz-d">Silent code ("No Signal") vs self-caught nested-interval bug; <code>Stop &rarr; Name &rarr; Salvage &rarr; Pivot</code> after a counterexample.</span></div>
  <div class="lz-step"><span class="lz-k">Q6–Q7 · 2.4</span><span class="lz-t">Debug, Review &amp; Concurrency</span><span class="lz-d">P0-first PR review (IDOR + negative/bool) &amp; minimal test-driven fix; Node.js TOCTOU across <code>await</code> &amp; canonical lock ordering.</span></div>
  <div class="lz-step"><span class="lz-k">Q8 · 2.5</span><span class="lz-t">Code Lab Loop &amp; E1–E6 Log</span><span class="lz-d">Blind 25-minute drills, root-cause codes <code>E1–E6</code> (<code>Array.shift()</code> = <code>E4</code>), Pareto focus, Graduation Rule, and weekly pair mocks.</span></div>
</div>

<p>Quick visual recap of the four technical assessment modes and the six error codes (<code>E1–E6</code>) from Chapter 2:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Automated OA (2.2)</span><span class="lz-v">Hidden edge/scale tests + partial-credit scoring + proctoring integrity; lock working baselines early before optimizing.</span></div>
  <div class="lz-layer"><span class="lz-k">Live Coding Scorecard (2.1 &amp; 2.3)</span><span class="lz-v">Four written axes (Problem Solving, Coding, Communication, Verification); self-caught slips and clean pivots beat silent perfection.</span></div>
  <div class="lz-layer"><span class="lz-k">Real-World Formats (2.4)</span><span class="lz-v">Unfamiliar debugging (trace from failing test), P0-first code review, Node.js async TOCTOU / thread deadlock, and backward-compatible pair coding.</span></div>
  <div class="lz-layer"><span class="lz-k">Weekly System (2.5)</span><span class="lz-v">Target top-2 Pareto flaws across <code>E1</code> (clarity) &middot; <code>E2</code> (pattern) &middot; <code>E3</code> (edge cases) &middot; <code>E4</code> (complexity/runtime) &middot; <code>E5</code> (coding bugs) &middot; <code>E6</code> (communication/pace).</span></div>
</div>

<a class="link-card" href="https://support.hackerrank.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">HackerRank Support (Official)</span><span class="lc-sub">Official documentation on test environments, hidden test cases, scoring behavior, and proctoring policies before an OA.</span></span>
</a>
<a class="link-card" href="https://codesignal.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">CodeSignal (Official)</span><span class="lc-sub">Official platform overview for standardized technical assessments and multi-level progressive coding formats.</span></span>
</a>
<a class="link-card" href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Careers — SWE Onsite Prep (Official)</span><span class="lc-sub">Meta's page about its software engineer onsite, with a link to the full interview guide.</span></span>
</a>
<a class="link-card" href="https://www.techinterviewhandbook.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tech Interview Handbook</span><span class="lc-sub">Structured coding study plans, common pitfalls, and practice checklists to pair with your weekly Code Lab sessions.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.7 · Kiểm tra Chương 2</span>
<h2>Kiểm tra xem bạn đã xử lý gọn các vòng coding có giờ ở big tech chưa</h2>
<p class="lead">Tám câu hỏi tình huống phủ trọn toàn bộ năm bài dạy của Chương 2 theo đúng thứ tự — từ nhịp chia giờ hai bài và bẫy phá điều kiện tiên quyết (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-1-neu-da-hoc-dsa">Bài 2.1</a>), test ẩn OA, toán điểm từng phần và phòng vệ bẫy OA giả mạo (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-2-oa">Bài 2.2</a>), phiếu chấm bốn trục tín hiệu cùng khung gỡ lại khi đi nhầm giữa vòng (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-3-cham-big-tech">Bài 2.3</a>), gỡ lỗi mã lạ, review code ưu tiên P0 và đồng thời trên Node.js/đa luồng (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-4-dang-khac">Bài 2.4</a>), cho tới chu kỳ luyện mù trên <code>/codelab</code>, sổ lỗi <code>E1–E6</code> và mock cặp hằng tuần (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-5-ke-hoach-luyen">Bài 2.5</a>). Hãy tự trả lời bằng trí nhớ trong 12 phút — song hành với <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-6-lab">Lab 2</a> — trước khi bước sang <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-3-1-neu-da-hoc-mau">Chương 3</a>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-5-quiz">Coding Interview Prep 10.5 — Kiểm tra Chương 10</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-7-6-quiz">IT Interview Prep 7.6 — Kiểm tra Chương 7</a>: các mẫu thuật toán nền, Big-O cơ bản, khuôn đọc stdin/stdout, 30 câu nói theo pha và cách kẻ bảng vết tự test. Bài kiểm tra này không hỏi lại phần nền đó mà tập trung trọn vào phần quyết định điểm số ở big tech và công ty khu vực: chia giờ hai bài, bẫy điều kiện tiên quyết, test ẩn OA, chiến lược điểm từng phần (partial credit), phiếu chấm bốn trục, đổi hướng giữa vòng, vòng gỡ lỗi/review/đồng thời và chu kỳ luyện vá lỗ thủng. Hãy nhắm tối thiểu <strong>7/8</strong>; vấp câu nào thì mở đúng bài đã gắn link ôn lại trước khi vào Chương 3.</p></div>

<h3>Tự kiểm trước khi làm</h3>
<p>Trước khi bấm bắt đầu, tự rà nhanh sáu gạch đầu dòng dưới đây — giống phi công kiểm lại đồng hồ đo trước buổi thi bay mô phỏng tính giờ:</p>
<ul>
  <li><strong>Tôi làm được — giữ nhịp hai bài và bắt điều kiện tiên quyết bị phá:</strong> bảo vệ khung ~15 phút Bài 1 + ~22 phút Bài 2 trong 37 phút làm việc thật, nhận ra ngay khi số âm làm vỡ cửa sổ trượt (sliding window) để chuyển sang Tổng tiền tố (Prefix Sum) + Hàng đợi đơn điệu (Monotonic Deque), tránh lỗi <code>Array.shift()</code> trong Node.js.</li>
  <li><strong>Tôi làm được — vượt test ẩn OA và tối ưu điểm từng phần:</strong> hiểu vì sao "3/3 test mẫu xanh" chưa chứng minh đúng, tránh bẫy <code>Array.prototype.sort()</code> sắp theo chuỗi từ điển và xếp sai thứ tự sự kiện trùng mốc trên khoảng nửa mở <code>[start, end)</code>, khoá điểm từng phần sớm theo <code>S = &Sigma; W<sub>i</sub> &times; (k<sub>i</sub> / m<sub>i</sub>)</code> và không chạy tệp <code>.zip</code> lạ trên máy có khoá thật.</li>
  <li><strong>Tôi làm được — đọc đúng phiếu chấm bốn trục tín hiệu (scorecard):</strong> giải thích vì sao code đúng nhưng im lặng để trống nửa phiếu chấm ("No Signal" ở Giao tiếp và Kiểm thử), còn tự bắt và sửa gọn một lỗi cục bộ nhỏ (như <code>cur_end = max(cur_end, end)</code>) trong lúc tự dò tay (dry-run) lại là tín hiệu Hire rất mạnh.</li>
  <li><strong>Tôi làm được — cắt lỗ và đổi hướng sạch khi sai giữa vòng:</strong> thoát bẫy chi phí chìm (sunk-cost trap — tiếc công viết dở nên cố vá chắp) bằng khung 4 bước <code>Stop &rarr; Name &rarr; Salvage &rarr; Pivot</code> ngay khi phản ví dụ đập vỡ hướng tham lam.</li>
  <li><strong>Tôi làm được — xoay xở các dạng vòng thực chiến ngoài thuật toán:</strong> đọc theo nhu cầu từ test đỏ để vá gọn mã lạ, review PR ưu tiên tầng P0 (lỗ hổng vượt quyền IDOR, số âm/kiểu <code>bool</code>) theo mẫu Mức độ + Tác động + Cách sửa, nhận ra race condition kiểu TOCTOU (khoảng hở giữa kiểm tra và hành động) qua <code>await</code> trong Node.js, và diệt deadlock đa luồng bằng thứ tự khoá chuẩn (canonical lock ordering) thay vì khoá toàn cục.</li>
  <li><strong>Tôi làm được — vận hành chu kỳ luyện tuần khép kín trên <code>/codelab</code>:</strong> luyện chế độ mù (che nhãn chủ đề, bấm giờ cứng 25 phút), phân loại lỗi theo mã gốc <code>E1–E6</code>, ưu tiên vá top-2 nhóm lỗi Pareto kèm Luật Tốt nghiệp (<code>cleanStreak &gt;= 2</code>, bài cùng mẫu khác vỏ cho <code>E2</code>) và duy trì mock cặp (hoặc mock solo ghi âm) hằng tuần.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — hai lỗi học viên hay chọn nhầm nhất trong bài kiểm tra Chương 2.</strong> Thứ nhất là đánh đồng dấu xanh chấm máy ("Accepted" hay "3/3 sample passed") với kết quả đậu ở vòng người thật hoặc OA có test ẩn — quên rằng code im lặng tạo "No Signal" trên nửa phiếu chấm, còn test mẫu hiếm khi chứa ca biên trùng mốc, bẫy <code>.sort()</code> chuỗi của JavaScript hay kích thước <code>n = 50.000</code>. Thứ hai là tin vào cảm giác thay vì kiểm tra cấu trúc: tưởng Node.js đơn luồng miễn nhiễm với race condition qua <code>await</code>, bọc cả hệ thống bằng một khoá toàn cục để "chữa" deadlock, hay cày danh sách có ghi sẵn nhãn chủ đề rồi bí 5 phút là mở đáp án. Hãy soát cả bất biến kỹ thuật lẫn hệ quả thực tế trước khi chọn.</p></div>

<h3>Mạch Chương 2 — tám câu hỏi kiểm tra những gì</h3>
<p>Tám câu hỏi đi đúng theo thứ tự từ Bài 2.1 tới Bài 2.5 (một tới hai tình huống thực tế cho mỗi bài):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Câu 1 · 2.1</span><span class="lz-t">Nhịp 2 bài &amp; Phá tiên đề</span><span class="lz-d">Chia 37 phút làm việc thật cho Q1 + Q2; giao dịch số âm làm vỡ cửa sổ trượt &rarr; Prefix Sum + Monotonic Deque.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 2–3 · 2.2</span><span class="lz-t">Test ẩn OA, Điểm từng phần &amp; An toàn</span><span class="lz-d">Trùng mốc nửa mở <code>[start, end)</code> + bẫy JS <code>.sort()</code>; toán điểm từng phần <code>S = &Sigma; W<sub>i</sub>(k<sub>i</sub>/m<sub>i</sub>)</code> &amp; chống OA chứa mã độc.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 4–5 · 2.3</span><span class="lz-t">Phiếu chấm &amp; Đổi hướng giữa vòng</span><span class="lz-d">Code im lặng ("No Signal") vs lỗi cục bộ lịch lồng nhau tự sửa; khung <code>Stop &rarr; Name &rarr; Salvage &rarr; Pivot</code> khi gặp phản ví dụ.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 6–7 · 2.4</span><span class="lz-t">Gỡ lỗi, Review &amp; Đồng thời</span><span class="lz-d">Review PR ưu tiên P0 (IDOR + số âm/bool) &amp; vá gọn từ test đỏ; TOCTOU qua <code>await</code> ở Node.js &amp; thứ tự khoá chuẩn diệt deadlock.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 8 · 2.5</span><span class="lz-t">Chu kỳ Code Lab &amp; Sổ lỗi E1–E6</span><span class="lz-d">Luyện mù 25 phút, mã lỗi gốc <code>E1–E6</code> (<code>Array.shift()</code> = <code>E4</code>), Pareto, Luật Tốt nghiệp và mock cặp hằng tuần.</span></div>
</div>

<p>Nhìn nhanh bốn dạng kiểm tra kỹ thuật và sáu mã lỗi gốc (<code>E1–E6</code>) bạn đã nắm qua Chương 2:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">OA chấm tự động (2.2)</span><span class="lz-v">Test ẩn ca biên/quy mô lớn + điểm từng phần + giám sát thi (proctoring) trung thực; khoá bản chạy đúng sớm trước khi tối ưu.</span></div>
  <div class="lz-layer"><span class="lz-k">Phiếu chấm live coding (2.1 &amp; 2.3)</span><span class="lz-v">Bốn trục tín hiệu viết (Giải quyết vấn đề, Code, Giao tiếp, Kiểm thử); lỗi nhỏ tự bắt và đổi hướng sạch thắng xa sự im lặng.</span></div>
  <div class="lz-layer"><span class="lz-k">Vòng thực chiến khác (2.4)</span><span class="lz-v">Gỡ lỗi mã lạ theo đường test đỏ, review code từ P0 xuống P3, đồng thời Node.js TOCTOU / deadlock đa luồng và lập trình cặp tương thích ngược.</span></div>
  <div class="lz-layer"><span class="lz-k">Hệ thống luyện tuần (2.5)</span><span class="lz-v">Đánh trúng top-2 nhóm Pareto qua <code>E1</code> (làm rõ đề) &middot; <code>E2</code> (nhận mẫu) &middot; <code>E3</code> (ca biên) &middot; <code>E4</code> (độ phức tạp/hiệu năng) &middot; <code>E5</code> (lỗi code) &middot; <code>E6</code> (giao tiếp/nhịp giờ).</span></div>
</div>

<a class="link-card" href="https://support.hackerrank.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">HackerRank Support (Trang hỗ trợ chính thức)</span><span class="lc-sub">Tài liệu chính thức về môi trường làm bài, test ẩn, cách tính điểm và quy định giám sát trước khi vào bài OA.</span></span>
</a>
<a class="link-card" href="https://codesignal.com/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">CodeSignal (Trang chính thức)</span><span class="lc-sub">Giới thiệu chính thức về các bài đánh giá kỹ thuật chuẩn hoá và định dạng triển khai nâng dần nhiều cấp độ.</span></span>
</a>
<a class="link-card" href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Careers — SWE Onsite Prep (Trang chính thức)</span><span class="lc-sub">Trang của Meta về buổi phỏng vấn kỹ sư phần mềm, có liên kết tới tài liệu hướng dẫn đầy đủ.</span></span>
</a>
<a class="link-card" href="https://www.techinterviewhandbook.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tech Interview Handbook</span><span class="lc-sub">Kế hoạch ôn luyện coding có cấu trúc, danh sách bẫy thường gặp và checklist thực hành để ghép với lịch Code Lab hằng tuần.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "In a 45-minute coding round (about 37 real working minutes across Q1 and Q2), you burn 24 minutes debugging Q1. Moving to Q2, you must find the shortest contiguous subarray with sum >= 167 in an LLM token ledger that includes negative refund deltas: [84, -37, 32, 40, 95]. You apply the standard two-pointer Sliding Window template from dsa-interview. Based on Lesson 2.1, what goes wrong with BOTH your clock and your algorithm?|||Trong vòng coding 45 phút (khoảng 37 phút làm việc thật cho Q1 và Q2), bạn mất tới 24 phút sửa lỗi Q1. Sang Q2, đề yêu cầu tìm đoạn liên tiếp ngắn nhất có tổng >= 167 trong sổ token LLM có cả giao dịch hoàn tiền âm: [84, -37, 32, 40, 95]. Bạn áp nguyên mẫu Cửa sổ trượt hai con trỏ (Sliding Window) đã học ở dsa-interview. Theo Bài 2.1, điều gì hỏng ở CẢ đồng hồ lẫn thuật toán?",
            "options": [
              "Only the clock is tight at 13 minutes left; standard Sliding Window still returns length 3 for [32, 40, 95] as long as you shrink inside a while loop whenever sum >= 167|||Chỉ đồng hồ hơi gấp khi còn 13 phút; cửa sổ trượt thường vẫn trả đúng độ dài 3 cho [32, 40, 95] miễn đặt vòng while thu biên trái khi tổng >= 167",
              "You still have enough time because Q2 takes 10 minutes, and sorting the array ascending restores monotonicity so Sliding Window works cleanly in O(n log n) time|||Bạn vẫn kịp giờ vì Q2 chỉ tốn 10 phút, còn sắp xếp mảng tăng dần trước sẽ khôi phục tính đơn điệu giúp cửa sổ trượt chạy đúng trong O(n log n)",
              "Burning 24 minutes on Q1 starves Q2 to 13 minutes, and negative deltas break Sliding Window (returning 5, not 3); use Prefix Sum + Monotonic Deque in O(n)|||Đốt 24 phút ở Q1 làm Q2 chỉ còn 13 phút, và số âm phá điều kiện đơn điệu của cửa sổ trượt (trả 5 thay vì 3); phải ghép Prefix Sum + Monotonic Deque O(n)",
              "Sliding Window fails only because 167 is odd; clamping every negative refund entry to 0 before sliding preserves the exact shortest subarray sum in O(n) time|||Cửa sổ trượt chỉ sai vì 167 là số lẻ; thay mọi giao dịch hoàn tiền âm thành 0 trước khi trượt vẫn giữ nguyên đúng tổng đoạn con ngắn nhất trong O(n)"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: Lesson 2.1 shows that overrunning Q1 starves Q2 (T2 = 37 - 24 = 13 min, well under the ~22-minute target), and negative refunds violate the non-negative precondition of standard Sliding Window — on [84, -37, 32, 40, 95], once sum hits 214 (length 5), dropping 84 leaves 130 < 167 so the while loop stops and misses [32, 40, 95] (length 3); solving it cleanly requires Prefix Sum + Monotonic Deque (with a head index pointer in Node.js instead of Array.shift()). A is the most tempting trap because a while loop looks like it shrinks greedily, yet removing a positive prefix element before a negative number drops the sum below target prematurely.|||C đúng: Bài 2.1 chỉ rõ kéo dài Q1 làm chết giờ Q2 (T2 = 37 - 24 = 13 phút, thiếu hẳn so với mốc ~22 phút), đồng thời số âm phá điều kiện tiên quyết không âm của cửa sổ trượt thường — trên [84, -37, 32, 40, 95], khi tổng đạt 214 (độ dài 5), bỏ 84 còn 130 < 167 nên vòng while dừng ngay và bỏ sót đoạn [32, 40, 95] (độ dài 3); phải ghép Prefix Sum + Monotonic Deque (và trên Node.js dùng con trỏ head thay vì Array.shift()). A là bẫy hấp dẫn nhất vì nhìn vòng while có vẻ sẽ thu gọn hết cỡ, nhưng bỏ một số dương đứng trước số âm khiến tổng tụt xuống dưới target quá sớm."
          },
          {
            "question": "In a HackerRank OA (LabFlow peak simultaneous room bookings on half-open intervals [start, end), where a room freed at t = 10 can be reused at t = 10), a Node.js candidate sees '3/3 sample tests passed' and prepares to submit. Their code collects event timestamps and runs events.sort() with no comparator, and when a release (-1) and a new booking (+1) share timestamp t = 10, it processes +1 before -1. Based on Lesson 2.2, what happens on the hidden test suite?|||Trong bài OA HackerRank (tìm đỉnh số phòng LabFlow đang dùng đồng thời trên các khoảng nửa mở [start, end), phòng trả lúc t = 10 được mượn lại ngay lúc t = 10), một ứng viên Node.js thấy '3/3 sample tests passed' liền định bấm nộp. Mã của bạn ấy gọi events.sort() không truyền hàm so sánh, và khi một sự kiện trả phòng (-1) và nhận phòng (+1) trùng đúng mốc t = 10 thì xử lý +1 trước -1. Theo Bài 2.2, điều gì xảy ra với bộ test ẩn?",
            "options": [
              "Both bugs break hidden tests: default JS .sort() orders strings (100 before 2/30), and +1 before -1 at t = 10 overcounts peak rooms by 1|||Cả hai đều đánh gục test ẩn: .sort() mặc định của JS sắp theo chuỗi (100 trước 2/30), và xếp +1 trước -1 tại t = 10 đếm vọt đỉnh phòng thêm 1",
              "Hidden tests will still pass because 3/3 sample tests verified the logic, and V8 in modern Node.js automatically sorts numeric arrays in ascending numeric order|||Bộ test ẩn vẫn xanh vì 3/3 test mẫu đã xác nhận logic, hơn nữa V8 trong Node.js mới tự động sắp xếp mảng số nguyên theo thứ tự số học tăng dần",
              "Only the missing comparator slows down large n = 50,000 inputs, while handling +1 before -1 at t = 10 is required so consecutive bookings count as overlapping|||Chỉ việc thiếu hàm so sánh làm chậm khi n = 50.000, còn xử lý +1 trước -1 tại t = 10 là bắt buộc để các lịch nối tiếp nhau được tính là trùng giờ",
              "Handling +1 before -1 is harmless whenever every booking has start < end, and default JS .sort() fails only when timestamps contain negative numbers or decimals|||Xử lý +1 trước -1 vô hại miễn mọi lịch có start < end, và .sort() mặc định của JS chỉ hỏng khi mốc thời gian chứa số âm hoặc số thập phân"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: Lesson 2.2 demonstrates live in Node.js that Array.prototype.sort() defaults to UTF-16 string order ([10, 100, 2, 30] stays scrambled instead of [2, 10, 30, 100]), and for half-open [start, end) intervals you MUST sort releases (-1) before acquisitions (+1) at equal timestamps so a room freed at t = 10 is not double-counted; '3/3 sample passed' only validates I/O format, never edge cases. D is the most tempting trap because learners often forget that even simple positive integers like 2, 10, 30, 100 scramble under default JS .sort().|||A đúng: Bài 2.2 chạy chứng minh trực tiếp trên Node.js rằng Array.prototype.sort() mặc định sắp theo chuỗi từ điển ([10, 100, 2, 30] không thành [2, 10, 30, 100]), và với khoảng nửa mở [start, end) BẮT BUỘC xử lý trả phòng (-1) trước nhận phòng (+1) tại cùng mốc thời gian để không đếm trùng; '3/3 sample passed' chỉ kiểm định dạng vào/ra chứ không bảo chứng ca biên. D là bẫy hấp dẫn nhất vì nhiều bạn quên rằng ngay cả dãy số nguyên dương đơn giản như 2, 10, 30, 100 vẫn bị xáo tung khi dùng .sort() mặc định trong JS."
          },
          {
            "question": "During a 3-problem OA worth 1,000 points (weights W = [200, 300, 500]), you finish Q1 (200 pts) quickly, then get stuck for 30 minutes hunting for an O(n log n) solution to Q3 (500 pts) without submitting anything, while Q2 (300 pts) sits untouched. Separately, a stranger on Telegram sends a .zip 'pre-interview coding assessment' telling you to run 'npm install && npm start' on your daily laptop. According to Lesson 2.2, what is the right call for BOTH situations?|||Trong bài OA 3 câu tổng 1.000 điểm (trọng số W = [200, 300, 500]), bạn giải nhanh Câu 1 (200đ), rồi sa lầy suốt 30 phút tìm lời giải O(n log n) cho Câu 3 (500đ) mà chưa nộp bản nào, trong khi Câu 2 (300đ) chưa đụng tới. Ở một tình huống khác, một tài khoản lạ trên Telegram gửi file .zip 'bài test đánh giá trước phỏng vấn' giục bạn chạy 'npm install && npm start' trên laptop cá nhân. Theo Bài 2.2, cách xử lý ĐÚNG cho CẢ HAI tình huống là gì?",
            "options": [
              "Keep pushing on Q3 because 500 points outweighs Q2, and unpack the Telegram .zip inside a separate subfolder so you do not miss an unexpected recruiter lead|||Cứ theo tiếp Câu 3 vì 500 điểm lớn hơn Câu 2, và giải nén file .zip từ Telegram trong một thư mục con riêng để khỏi lỡ cơ hội tuyển dụng bất ngờ",
              "Open a second browser window with an AI helper to finish Q3 faster (proctoring checks only webcam video), and inspect the Telegram .zip by running npm install|||Mở cửa sổ trình duyệt thứ hai dùng AI giải nhanh Câu 3 (giám sát chỉ kiểm webcam), và kiểm tra nội dung file .zip bằng cách chạy thử npm install",
              "Skip Q2 and keep Q3 unsubmitted until O(n log n) is proven because submitting a partial O(n^2) solution triggers negative point penalties on HackerRank/CodeSignal|||Bỏ qua Câu 2 và khoan nộp Câu 3 tới khi chứng minh xong O(n log n) vì nộp bản vét cạn O(n^2) bị trừ điểm âm trên HackerRank và CodeSignal",
              "Lock Q2 plus an O(n^2) Q3 baseline to capture partial credit S = sum(Wi * ki/mi) first; NEVER run untrusted .zip commands on a laptop with real keys|||Chốt Câu 2 kèm bản vét cạn O(n^2) cho Câu 3 để ăn điểm từng phần S = sum(Wi * ki/mi) trước; KHÔNG chạy lệnh từ .zip lạ trên máy chứa khoá thật"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: Lesson 2.2's partial-credit formula S = sum(Wi * ki/mi) and 1,000-run simulation show that locking Q2 plus an O(n^2) working baseline for Q3 beats getting 0 on both while chasing perfection; and running 'npm install' executes lifecycle scripts from untrusted packages — fake-OA social engineering steals SSH keys, browser cookies, and cloud tokens (just as the Dec 2024 Ultralytics PyPI supply-chain incident highlighted execution risk). A is the most tempting trap because Q3's 500-point label looks bigger on paper, yet risking 0/800 remaining points while ignoring an achievable Q2 + partial Q3 destroys total score.|||D đúng: công thức điểm từng phần S = sum(Wi * ki/mi) và mô phỏng 1.000 phiên ở Bài 2.2 chứng minh chốt gọn Câu 2 cộng bản vét cạn O(n^2) sạch cho Câu 3 ăn điểm vượt trội so với trắng tay khi đuổi theo tối ưu; còn chạy 'npm install' kích hoạt script tự chạy của gói không tin cậy — bẫy OA giả mạo đánh cắp khoá SSH, cookie trình duyệt và token cloud (như rủi ro thực thi được nhấn mạnh qua sự cố chuỗi cung ứng Ultralytics PyPI 12/2024). A là bẫy hấp dẫn nhất vì con số 500 điểm của Câu 3 trông rất lớn, nhưng đánh cược trắng tay cả 800 điểm còn lại trong khi bỏ dở Câu 2 dễ ăn là sai lầm chiến thuật."
          },
          {
            "question": "Compare two candidates in a 45-minute live big-tech coding round (finding the earliest free LabFlow booking slot when existing bookings can be nested inside one another): Candidate X codes silently for 25 minutes, asks zero boundary questions, outputs code that passes the sample, and says 'done' without hand-tracing. Candidate Y clarifies nested intervals, explains O(n log n) sorting, accidentally writes cur_end = end, then catches that exact bug while proactively hand-tracing a nested case and fixes it to cur_end = max(cur_end, end). Based on Lesson 2.3's four-axis rubric, who leaves the stronger scorecard and why?|||So sánh hai ứng viên trong vòng live coding 45 phút ở big tech (tìm khung giờ trống sớm nhất của LabFlow khi các lịch đặt có thể lồng vào nhau): Ứng viên X im lặng gõ suốt 25 phút, không hỏi ca biên, viết xong code chạy đúng ví dụ đề rồi nói 'xong' mà không tự dò tay. Ứng viên Y hỏi rõ trường hợp lịch lồng nhau, giải thích bước sắp xếp O(n log n), lỡ viết nhầm cur_end = end, nhưng ngay lúc chủ động tự dò tay trên ca lịch lồng nhau thì tự phát hiện và sửa thành cur_end = max(cur_end, end). Theo phiếu chấm bốn trục tín hiệu ở Bài 2.3, ai có phiếu chấm mạnh hơn và vì sao?",
            "options": [
              "Candidate X is stronger because writing zero syntax or logic bugs on the first pass guarantees Strong Hire even when the candidate stays silent and skips tracing|||Ứng viên X mạnh hơn vì gõ không lỗi cú pháp hay logic ngay lần đầu mặc nhiên đạt Strong Hire dù ứng viên im lặng và bỏ qua bước tự dò tay",
              "Candidate Y is stronger: catching and fixing one local bug yields strong Verification signal across all four axes, while X's silence leaves half the scorecard 'No Signal'|||Ứng viên Y mạnh hơn: tự bắt và sửa gọn một lỗi cục bộ tạo tín hiệu Kiểm thử mạnh trên cả bốn trục, còn X im lặng làm trống nửa phiếu 'No Signal'",
              "Both candidates receive identical Lean No-Hire scores because X missed communication while Y wrote a first-draft bug, and any first-draft bug triggers No-Hire|||Cả hai đều nhận cùng mức Lean No-Hire vì X thiếu giao tiếp còn Y viết sai ngay bản nháp đầu, mà bất kỳ lỗi nào ở bản nháp đầu đều kéo thẳng xuống No-Hire",
              "Candidate X is stronger at new-grad level because Communication and Verification axes are graded only during Senior (3+ years) engineering interview loops|||Ứng viên X mạnh hơn ở bậc new grad vì hai trục Giao tiếp và Kiểm thử chỉ được đưa vào phiếu chấm khi phỏng vấn bậc Senior (3+ năm kinh nghiệm)"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: Lesson 2.3 explains that hiring committees read written evidence across all four axes (Problem Solving, Coding, Communication, Verification); silent coding without self-testing leaves half the scorecard blank ('No Signal', which drags the round below Hire), whereas a small recoverable slip caught and repaired calmly by the candidate proves genuine engineering verification. C is the most tempting trap because students trained on strict online judges fear that any bug in draft code automatically ruins the interview.|||B đúng: Bài 2.3 giải thích hội đồng tuyển dụng đọc bằng chứng viết trên cả bốn trục (Giải quyết vấn đề, Code, Giao tiếp, Kiểm thử); gõ im lặng và không tự kiểm biên để trống nửa phiếu chấm ('No Signal', kéo vòng xuống dưới ngưỡng Hire), còn một lỗi nhỏ cục bộ được chính ứng viên chủ động bắt và sửa gọn lại là bằng chứng kiểm thử rất thuyết phục. C là bẫy hấp dẫn nhất vì sinh viên quen máy chấm bài tự động hay sợ chỉ cần viết sai một dòng trong bản nháp là hỏng cả buổi."
          },
          {
            "question": "At minute 14 of a 45-minute coding round (minimum LabFlow rooms needed when each booking requires a cleanup buffer), you are halfway through coding a greedy approach when a 4-interval counterexample proves your greedy logic returns 3 rooms instead of the true answer of 2. According to Lesson 2.3's mid-round recovery framework (Stop -> Name -> Salvage -> Pivot), what gives you the best chance to recover into a Hire?|||Ở phút thứ 14 của vòng coding 45 phút (tính số phòng LabFlow tối thiểu khi mỗi lịch cần thêm thời gian dọn phòng buffer), bạn đang viết dở một hướng tham lam thì một phản ví dụ 4 lịch chứng minh hướng đó trả sai 3 phòng thay vì đáp án đúng là 2 phòng. Theo khung gỡ lại giữa vòng ở Bài 2.3 (Stop -> Name -> Salvage -> Pivot), phản ứng nào cho bạn cơ hội cao nhất để gỡ lại mức Hire?",
            "options": [
              "Keep coding the greedy loop and stack two special-case if branches to pass that specific 4-interval example so you do not waste the 14 minutes already spent|||Giữ nguyên vòng lặp tham lam và chắp thêm hai nhánh if đặc biệt để vượt đúng phản ví dụ 4 lịch đó cho đỡ uổng 14 phút công sức bạn đã gõ",
              "Erase the entire editor blank, apologize repeatedly for two minutes to show humility, and stay silent until you finish rewriting a brand-new solution from scratch|||Xoá trắng toàn bộ trình soạn thảo, xin lỗi lặp đi lặp lại suốt hai phút để tỏ sự cầu thị, rồi im lặng tuyệt đối tới khi tự viết lại xong hẳn bài mới",
              "Stop typing, name the broken assumption, salvage clean input-prep code, and align on a Sweep Line pivot with the interviewer before coding on|||Dừng gõ ngay (Stop), gọi đúng giả định bị phá (Name), giữ lại phần chuẩn hoá sạch (Salvage) và chốt hướng Sweep Line trước khi viết tiếp (Pivot)",
              "Argue that the 4-interval pattern is unrealistic in real lab scheduling and ask the interviewer to skip straight to a second coding question to save time|||Khẳng định ca 4 lịch đó hiếm gặp khi đặt phòng lab ngoài thực tế và đề nghị người phỏng vấn bỏ qua bài này chuyển thẳng sang câu coding thứ hai"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: Lesson 2.3 frames mid-round mistakes like missing a highway exit — Stop -> Name -> Salvage -> Pivot avoids the sunk-cost trap, keeps usable validation/helper code intact, and demonstrates strong Problem Solving and Communication when switching to Sweep Line (sorting start and end+buffer events). A is the most tempting trap because the sunk-cost reflex makes candidates cling to broken code and bury themselves in fragile patches past minute 25.|||C đúng: Bài 2.3 ví sai hướng giữa vòng như đi nhầm lối rẽ cao tốc — Stop -> Name -> Salvage -> Pivot giúp thoát bẫy chi phí chìm, giữ lại phần kiểm tra đầu vào/hàm phụ dùng được và ghi điểm mạnh ở Giải quyết vấn đề + Giao tiếp khi chuyển sang Sweep Line (sắp sự kiện bắt đầu và kết thúc + buffer). A là bẫy hấp dẫn nhất vì tâm lý tiếc công đã viết khiến nhiều ứng viên cố vá chắp bằng các nhánh if chắp vá tới quá phút 25."
          },
          {
            "question": "You face two practical rounds back-to-back from Lesson 2.4. First, in a 25-minute PR review of a 15-line LabFlow quota-transfer handler, you spot: (1) from_user is read from request.body instead of the authenticated session, (2) amount <= 0 and Python bool inputs are not rejected, and (3) one variable name is slightly verbose and misses a PEP 8 blank line. Second, in a 40-minute unfamiliar-codebase debugging round, 3 of 6 unit tests fail immediately. What is the right strategy for BOTH rounds?|||Bạn gặp liên tiếp hai vòng thực chiến của Bài 2.4. Trước hết, trong vòng review PR 25 phút cho đoạn mã 15 dòng chuyển hạn mức đặt phòng LabFlow, bạn thấy: (1) lấy from_user trực tiếp từ request.body thay vì phiên đăng nhập, (2) không chặn amount <= 0 và kiểu bool trong Python, và (3) một biến đặt tên hơi dài kèm thiếu dòng trống PEP 8. Tiếp đó, trong vòng gỡ lỗi mã lạ 40 phút, 3/6 unit test đang báo đỏ ngay lúc chạy. Chiến lược ĐÚNG cho CẢ HAI vòng là gì?",
            "options": [
              "Triage P0 bugs first (IDOR from_user, negative/bool amount) via Severity + Impact + Fix and leave PEP 8 last; in debugging, trace failing tests for minimal fixes|||Bắt lỗi P0 trước (IDOR from_user, số âm/bool) theo Mức độ + Tác động + Cách sửa rồi mới nhắc PEP 8; ở gỡ lỗi, lần theo đường test đỏ để vá gọn tối thiểu",
              "Read the PR top-to-bottom commenting on every style and naming issue so feedback is complete; in debugging, read every file in the repo before running tests|||Đọc PR tuần tự từ trên xuống góp ý đủ mọi lỗi style và đặt tên cho trọn vẹn; ở gỡ lỗi, đọc kỹ toàn bộ mọi tệp trong repo từ dòng 1 trước khi chạy test",
              "Fix PEP 8 formatting first because automated security scanners catch IDOR and negative amounts later; in debugging, rewrite the messy legacy file from scratch|||Sửa định dạng PEP 8 trước vì công cụ quét bảo mật tự động sẽ bắt lỗi IDOR và số âm về sau; ở gỡ lỗi, đập đi viết lại từ đầu tệp mã cũ cho sạch kiến trúc",
              "Approve the PR now and open a low-priority cleanup ticket for from_user later; in debugging, relax the three failing assertions so the suite passes quickly|||Bấm duyệt PR ngay rồi mở ticket ưu tiên thấp để sửa trường from_user về sau; ở gỡ lỗi, nới lỏng ba câu assert đang đỏ để bộ test sớm chuyển xanh"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: Lesson 2.4's review triage demo (scoring P0 security/data-loss flaws far above P3 style nitpicks) proves that catching IDOR (reading from_user from untrusted body) and negative/boolean amounts first protects production, delivered constructively as Severity + Impact + Fix; in a 40-minute unfamiliar-codebase debug round, on-demand reading from failing tests and minimal patches beat top-to-bottom reading or risky rewrites. B is the most tempting trap because reading line-by-line feels thorough, yet it routinely burns half the clock on low-impact comments and leaves P0 exploits buried at the bottom.|||A đúng: demo phân tầng review ở Bài 2.4 (đặt lỗi bảo mật/mất dữ liệu P0 vượt xa lỗi hình thức P3) chứng minh bắt trước lỗ hổng IDOR (tin from_user từ body) và số âm/kiểu bool mới bảo vệ được production, kèm cách góp ý xây dựng Mức độ + Tác động + Cách sửa; còn ở vòng gỡ lỗi mã lạ 40 phút, đọc theo nhu cầu từ test đỏ rồi vá gọn tối thiểu thắng xa việc đọc hết cả repo hay đập đi viết lại. B là bẫy hấp dẫn nhất vì đọc tuần tự từng dòng nghe có vẻ kỹ lưỡng, nhưng rất dễ đốt nửa giờ vào nhận xét nhỏ và bỏ sót lỗ hổng P0 nằm phía dưới."
          },
          {
            "question": "In a concurrency discussion, a Node.js candidate claims: 'JavaScript is single-threaded, so an async spend() function that reads balance, awaits a check, and then writes the new balance can never suffer a race condition.' Next, when asked to fix a bidirectional transfer deadlock between LAB_A and LAB_B in a multi-threaded Python/Java service, they propose wrapping the entire transfer service in ONE global mutex. Based on Lesson 2.4, where are BOTH answers wrong and what are the real fixes?|||Trong buổi trao đổi về đồng thời (concurrency), một ứng viên Node.js khẳng định: 'JavaScript chỉ có một luồng nên hàm async spend() đọc số dư, chờ await kiểm tra rồi ghi số dư mới không bao giờ bị race condition.' Tiếp theo, khi được hỏi cách sửa lỗi treo deadlock khi chuyển khoản hai chiều giữa LAB_A và LAB_B trên dịch vụ đa luồng Python/Java, bạn ấy đề xuất bọc cả dịch vụ bằng MỘT khoá (mutex) toàn cục duy nhất. Theo Bài 2.4, CẢ HAI câu trả lời sai ở đâu và cách sửa chuẩn là gì?",
            "options": [
              "The Node.js claim is actually right because the event loop executes callbacks one by one, and one global mutex is the standard scalable fix for transfer deadlocks|||Khẳng định về Node.js thật ra đúng vì event loop chỉ chạy từng callback một, còn dùng một khoá toàn cục là cách chuẩn mở rộng tốt cho deadlock chuyển khoản",
              "Node.js can race only when spawning Worker Threads, and bidirectional transfer deadlocks are best solved by inserting a random 50 ms sleep before the second lock|||Node.js chỉ bị race khi bật Worker Threads, còn deadlock chuyển khoản hai chiều nên sửa bằng cách chèn lệnh ngủ ngẫu nhiên 50 ms trước khi lấy khoá thứ hai",
              "The Node.js claim is wrong (wrap all users in one global mutex to fix it), while multi-thread deadlocks cannot be prevented in code and need container restarts|||Khẳng định về Node.js sai (cần bọc một khoá toàn cục cho mọi người dùng), còn deadlock đa luồng không thể chặn trong code mà phải khởi động lại container",
              "Node.js still hits TOCTOU races across await (use per-key mutex / atomic DB updates); prevent deadlock via canonical lock order plus a src.id == dst.id guard|||Node.js vẫn bị race TOCTOU qua await (dùng khoá theo người dùng / lệnh nguyên tử CSDL); diệt deadlock bằng thứ tự khoá chuẩn kèm chốt src.id == dst.id"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: Lesson 2.4 proves live in Node.js that 20 concurrent requests interleaved across an await create a classic TOCTOU window (all 20 read the old balance and pass the check) — use a KeyedMutex per user within one process and atomic SQL/Redis updates across multiple containers; for multi-threaded transfers, a single global lock serializes unrelated accounts and destroys throughput, whereas canonical lock ordering eliminates circular wait cleanly (with an explicit guard for src.id == dst.id). B is the most tempting trap because developers often blame concurrency only on OS threads and reach for sleeps that merely hide deadlocks under light load.|||D đúng: Bài 2.4 chạy chứng minh trực tiếp trên Node.js rằng 20 request song song đan xen qua dấu await tạo cửa sổ TOCTOU kinh điển (cả 20 cùng đọc số dư cũ và cùng vượt qua kiểm tra) — cần dùng khoá theo khoá người dùng (KeyedMutex) trong một tiến trình và lệnh nguyên tử SQL/Redis khi chạy nhiều container; với dịch vụ đa luồng, một khoá toàn cục bắt các tài khoản không liên quan xếp hàng làm nghẽn thông lượng, còn thứ tự khoá chuẩn triệt tiêu chờ vòng tròn sạch sẽ (kèm chốt chặn tự chuyển src.id == dst.id). B là bẫy hấp dẫn nhất vì lập trình viên hay nghĩ chỉ đa luồng hệ điều hành mới có race và hay dùng sleep để giấu deadlock."
          },
          {
            "question": "A student solves 30 random new problems per month from playlists labeled by pattern name (e.g., 'Sliding Window'), peeks at the editorial after 5 minutes whenever stuck, and logs failures as 'got it wrong, be more careful.' During a Node.js timed drill (n = 60,000), their Monotonic Deque also hits TLE because they pop from the front with Array.prototype.shift(). Based on Lesson 2.5, why does their pass rate stall and how should they rebuild their weekly system?|||Một sinh viên cày 30 bài mới ngẫu nhiên mỗi tháng từ danh sách ghi sẵn tên chủ đề (vd nhóm 'Sliding Window'), cứ bí 5 phút là mở lời giải xem ngay, và ghi sổ lỗi là 'làm sai, lần sau cẩn thận hơn'. Trong một phiên bấm giờ bằng Node.js (n = 60.000), hàng đợi đơn điệu của bạn ấy còn bị TLE vì rút phần tử đầu bằng Array.prototype.shift(). Theo Bài 2.5, vì sao tỷ lệ qua vòng của bạn ấy giậm chân tại chỗ và cần xây lại lịch tuần thế nào?",
            "options": [
              "The only gap is volume (30 vs 100 problems/month); scaling up on labeled playlists while keeping Array.shift() works fine once you memorize enough templates|||Vấn đề duy nhất là lượng bài còn ít (30 so với 100 bài/tháng); chỉ cần cày nhiều hơn trên danh sách có sẵn nhãn và giữ Array.shift() là đủ khi thuộc nhiều mẫu",
              "Labels kill blind recognition and 5-min peeking breaks recall; drill blind 25-min on /codelab, tag E1-E6 (shift() is E4 -> head pointer), fix top-2 Pareto, and pair-mock|||Nhãn phá nhận dạng mù và xem sau 5 phút hỏng gợi lại; luyện mù 25 phút trên /codelab, gắn E1-E6 (shift() là E4 -> con trỏ head), vá top-2 Pareto và mock cặp",
              "Peeking after 5 minutes is actually optimal for fast learning, and Array.prototype.shift() runs in O(1) inside V8, so the TLE must come from extra console.log calls|||Xem lời giải sau 5 phút thật ra tối ưu cho tốc độ học, còn Array.prototype.shift() chạy O(1) trong V8 nên lỗi TLE chắc chắn chỉ do in quá nhiều console.log",
              "Pause timed drills until finishing textbook proofs, then re-solve the exact same E2 problem twice in one afternoon to satisfy the Graduation Rule (cleanStreak >= 2)|||Ngừng hẳn luyện bấm giờ tới khi đọc hết chứng minh sách giáo khoa, rồi gõ lại nguyên văn bài lỗi E2 hai lần trong cùng một buổi chiều để đạt Luật Tốt nghiệp"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: Lesson 2.5's 6-link math model and simulation show that fixing your top-2 Pareto root-cause error buckets (E1-E6) beats random high-volume grinding; hiding topic tags restores blind recognition, holding a hard 25-minute attempt preserves retrieval practice, tagging Array.shift() as E4 and replacing it with a head index pointer cuts runtime from O(n^2) to O(n), and enforcing Graduation Rule (cleanStreak >= 2 across days, plus same-pattern different-skin problems for E2) alongside weekly pair mocks turns practice into real interview readiness. A is the most tempting trap because total problem count feels like visible progress even while the same blind-recognition and E3/E4 bugs keep failing timed rounds.|||B đúng: mô hình toán 6 mắt xích và mô phỏng ở Bài 2.5 chứng minh vá đúng top-2 nhóm lỗi gốc Pareto (E1-E6) thắng áp đảo việc cày bài mới ngẫu nhiên; che nhãn chủ đề khôi phục bước nhận dạng mù, giữ ngưỡng 25 phút bảo vệ luyện gợi lại (retrieval practice), gắn mã E4 cho Array.shift() rồi thay bằng con trỏ head đưa tốc độ từ O(n^2) về O(n), và áp dụng Luật Tốt nghiệp (cleanStreak >= 2 cách ngày, kèm bài cùng mẫu khác vỏ cho E2) cộng mock cặp hằng tuần mới biến giờ luyện thành phong độ phòng thi thật. A là bẫy hấp dẫn nhất vì tổng số bài đã giải tạo cảm giác tiến bộ rõ rệt dù những lỗ hổng nhận mẫu và E3/E4 cũ vẫn tiếp tục đánh trượt."
          }
        ]
      },
    },
  ],
};
