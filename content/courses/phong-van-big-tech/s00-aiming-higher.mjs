/**
 * phong-van-big-tech — Section 0 — Aiming higher / Mục 0 — Nhắm cao hơn
 * Mọi nhân vật, website và sự cố trong ví dụ (Minh, notes.example, TaskHub, LabFlow) là tưởng tượng.
 * GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Section 0 — Aiming higher|||Mục 0 — Nhắm cao hơn",
  description: "Big tech và công ty khu vực tuyển khác công ty trong nước ở đâu, và bạn đang đứng ở bậc nào.",
  lessons: [
    {
      title: "Start here (1/2) — How big tech and regional tech companies hire, and why it is a different game|||Bắt đầu tại đây (1/2) — Big tech và công ty công nghệ khu vực tuyển người thế nào, và vì sao đó là một cuộc chơi khác",
      slug: "pvbt-0-8-bat-dau-tai-day",
      type: "LESSON",
      isFreePreview: true,
      description: "Giải thích vì sao tuyển dụng ở big tech và công ty công nghệ khu vực dùng thang chấm chung nhiều vòng độc lập, bậc thang sự nghiệp từ công việc đầu tiên tới big tech, và bản đồ dự án xuyên suốt khoá.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Start here (1/2) · The big-tech hiring game</span>
<h2>How big tech and regional tech companies hire — and why it is a completely different game</h2>
<p class="lead">Welcome. If you have already worked through basic IT interviews, core algorithm patterns and foundational system design — and now want to aim higher toward regional product companies (Shopee, Grab) and global big tech (Amazon/AWS, Google, Microsoft, Apple, NVIDIA, Meta) — this course is built for you. In the next twenty-five minutes you will see why these loops work by shared rubrics instead of gut feel, how a realistic multi-year career ladder from Vietnam works, which official sources to trust, and what you will build across the twelve chapters ahead.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-0-8-bat-dau-tai-day">IT Interview Prep — Start here (1/2)</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-8-bat-dau-tai-day">Coding Interview Prep — Start here (1/2)</a>, and <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">System Design — Start here (1/2)</a>: the basic six-step hiring funnel in Vietnam, core CV/STAR structure, common algorithm patterns, and foundational system architecture. This course does <strong>not</strong> re-teach those foundations — every chapter starts where they leave off and focuses strictly on what regional tech and global big tech add on top.</p></div>

<h3>1. A different game: shared rubrics and independent rounds instead of "who you know"</h3>
<p>Picture the difference between getting hired by a small shop and passing a national licensing exam. At a small shop, one manager chats with you for an hour, likes your energy or trusts a friend's recommendation, and makes an offer the same afternoon. At a regional product company or global big tech firm, hiring looks much closer to a <strong>multi-subject exam with independent graders</strong>. Each interviewer tests a defined set of signals, writes an independent scorecard immediately afterward without consulting the others, and an independent review body or bar-holder (such as a Hiring Committee or a Bar Raiser outside the hiring team) synthesizes those scorecards against a company-wide bar.</p>
<p>This design solves a real scaling problem in engineering organizations. When a company grows to thousands of engineers across dozens of teams, letting every hiring manager set their own informal standard fails quickly: a team that is desperate to fill a headcount quietly lowers its bar, and two engineers with the same title end up with wildly different capabilities. To prevent that drift, large tech companies standardized four mechanisms documented on their official career pages:</p>
<ul>
  <li><strong>Structured rubrics:</strong> candidates for the same role and level are graded on comparable dimensions — problem solving, coding quality, system design, debugging/reliability, communication, and leadership/behavioral principles.</li>
  <li><strong>Independent interview loops:</strong> multiple separate rounds where each interviewer focuses on assigned signals and submits written evidence before seeing anyone else's feedback.</li>
  <li><strong>Calibration and independent review:</strong> mechanisms such as Amazon's Bar Raiser (an experienced interviewer from another team dedicated to protecting the hiring bar) or Google's Hiring Committee (a group separate from the interviewers that reviews the full packet) decouple the hiring decision from one team's urgency.</li>
  <li><strong>Role-specific technical tracks:</strong> beyond general software engineering, Google popularized Site Reliability Engineering (SRE) and published its <em>Site Reliability Engineering</em> book and <em>The Site Reliability Workbook</em> for free on <code>sre.google</code>, making Non-Abstract Large System Design (NALSD — design backed by real resource math), on-call triage, and blameless postmortems part of infrastructure interviews. Meanwhile, the wave of modern AI systems following the Transformer architecture (<em>Attention Is All You Need</em>, Vaswani et al., 2017, arXiv 1706.03762) created dedicated ML and AI Engineer loops testing ML fundamentals, ML system design, and LLM application reliability.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">Application &amp; Screening</span><span class="lz-d">English CV or internal referral screened against role requirements and level expectations.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">Online Assessment (OA)</span><span class="lz-d">Timed, auto-graded coding or work-style test (often on HackerRank or CodeSignal) acting as an initial filter.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">Phone / Technical Screen</span><span class="lz-d">One live 45–60 minute round with an engineer (coding, debugging, or role-specific fundamentals) to verify live thinking.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4</span><span class="lz-t">Onsite / Virtual Loop</span><span class="lz-d">Multiple independent rounds covering coding, system design (or SRE/ML), and in-depth behavioral questions.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 5</span><span class="lz-t">Committee &amp; Leveling</span><span class="lz-d">Written scorecards reviewed together to decide hire/no-hire and assign a level (such as new grad vs mid-level).</span></div>
  <div class="lz-step"><span class="lz-k">Stage 6</span><span class="lz-t">Team Match &amp; Offer</span><span class="lz-d">Some companies match you to a specific team after passing, then issue a total-compensation offer (base, bonus, equity).</span></div>
</div>

<p>To <em>see</em> why an independent four-round rubric behaves differently from a single gut-feel interview, run the first small Node.js simulation below on synthetic candidate scores (hypothetical numbers solely to illustrate the mechanism, not any company's real scoring formula):</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-0-8-bat-dau-tai-day/01-rubric-simulator.mjs</span>
<span class="tok-comment">// Compare a single gut-feel decision vs a 4-round independent rubric committee</span>
<span class="tok-comment">// (Synthetic data for illustration, not any specific company's internal formula)</span>

const candidates = [
  { name: 'An (chi cay algo)',       coding: 4.0, design: 2.0, behavioral: 1.5, comm: 2.0, gutFeel: 3.8 },
  { name: 'Binh (deu, 1 loi nho)',   coding: 3.0, design: 3.5, behavioral: 3.5, comm: 3.5, gutFeel: 3.0 },
  { name: 'Chi (noi hay, code yeu)', coding: 1.8, design: 2.5, behavioral: 3.8, comm: 4.0, gutFeel: 3.9 },
  { name: 'Dung (vung ca 4 truc)',   coding: 3.5, design: 3.5, behavioral: 3.8, comm: 3.2, gutFeel: 3.4 },
  { name: 'Em (thieu tieng Anh)',    coding: 3.6, design: 3.2, behavioral: 3.0, comm: 2.0, gutFeel: 3.2 }
];

function singleInterviewerDecision(c) {
  return c.gutFeel &gt;= 3.5 ? 'HIRE' : 'NO-HIRE';
}

function rubricCommitteeDecision(c) {
  const scores = [c.coding, c.design, c.behavioral, c.comm];
  const avg = scores.reduce((a, b) =&gt; a + b, 0) / scores.length;
  const minScore = Math.min(...scores);
  <span class="tok-comment">// Pass when average &gt;= 3.0 AND no single axis falls below 2.5</span>
  if (avg &gt;= 3.0 &amp;&amp; minScore &gt;= 2.5) {
    return 'HIRE (avg=' + avg.toFixed(2) + ', min=' + minScore.toFixed(1) + ')';
  }
  const reason = minScore &lt; 2.5 ? 'diem liet &lt; 2.5' : 'avg &lt; 3.0';
  return 'NO-HIRE (avg=' + avg.toFixed(2) + ', ' + reason + ')';
}

console.log('Ung vien                  | 1 nguoi (cam tinh) | Hoi dong 4 vong doc lap');
console.log('--------------------------+--------------------+--------------------------------------');
for (const c of candidates) {
  const col1 = c.name.padEnd(25);
  const col2 = singleInterviewerDecision(c).padEnd(18);
  const col3 = rubricCommitteeDecision(c);
  console.log(col1 + ' | ' + col2 + ' | ' + col3);
}</code></pre>
<div class="out">Ung vien                  | 1 nguoi (cam tinh) | Hoi dong 4 vong doc lap
--------------------------+--------------------+--------------------------------------
An (chi cay algo)         | HIRE               | NO-HIRE (avg=2.38, diem liet &lt; 2.5)
Binh (deu, 1 loi nho)     | NO-HIRE            | HIRE (avg=3.38, min=3.0)
Chi (noi hay, code yeu)   | HIRE               | NO-HIRE (avg=3.02, diem liet &lt; 2.5)
Dung (vung ca 4 truc)     | NO-HIRE            | HIRE (avg=3.50, min=3.2)
Em (thieu tieng Anh)      | NO-HIRE            | NO-HIRE (avg=2.95, diem liet &lt; 2.5)</div>
<p><em>(Real output measured on the authoring machine: macOS arm64, Node v26.8.1.)</em> Look closely at two rows in that table because they sum up the entire course:</p>
<ul>
  <li><strong>An</strong> (grinds algorithms only) and <strong>Chi</strong> (great speaker, weak coding) could each pass a one-person informal interview if they happened to hit their strongest topic. Under a multi-round rubric, a severe weakness on behavioral or coding drops them below the minimum bar.</li>
  <li><strong>Binh</strong> had one minor coding hiccup (3.0 instead of 4.0) yet showed solid design, behavioral stories and clear communication — and still passed. In a rubric loop, <strong>balanced, repeatable engineering habits beat heroics</strong>.</li>
</ul>

<h3>2. High bar, learnable process — see the difference in real Python and JavaScript code</h3>
<p>Many students hear "big tech bar" and assume it requires being a competitive-programming medalist. It does not. A high bar means the process checks whether your engineering process holds up under a 35–45 minute clock: Do you clarify edge cases before typing? Do you pick a clean complexity rather than brute force? Do you test your own code like someone trying both a wrong key and a broken key in a lock? Do you explain your reasoning aloud as if walking a classmate through your desk?</p>
<p>Consider a compact problem drawn from our LabFlow project: <em>given a list of room reservation intervals <code>[start, end]</code>, return whether any two reservations overlap</em>. A rushed candidate writes a nested loop and stops after one sample input. A big-tech-ready candidate first asks a clarifying question — "If one booking ends at 10 and the next starts at 10, does <code>[9, 10]</code> overlap <code>[10, 11]</code>?" — gets confirmation on half-open intervals <code>[start, end)</code>, sorts in <code>O(n log n)</code>, writes edge-case assertions, and knows how the solution behaves at scale. Run both the Python and JavaScript versions below:</p>
<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-0-8-bat-dau-tai-day/03-mini-coding-check.py</span>
<span class="tok-comment"># Sample interview task: check if any two LabFlow room bookings overlap.</span>
<span class="tok-comment"># Clarified rule: half-open [start, end) =&gt; [9, 10] and [10, 11] do NOT overlap.</span>
import random
import time

def has_overlap(intervals: list[tuple[int, int]]) -&gt; bool:
    if len(intervals) &lt; 2:
        return False
    ordered = sorted(intervals, key=lambda x: (x[0], x[1]))
    for i in range(1, len(ordered)):
        prev_end = ordered[i - 1][1]
        curr_start = ordered[i][0]
        if curr_start &lt; prev_end:
            return True
    return False

<span class="tok-comment"># 1. Edge-case test suite</span>
tests = [
    ([], False),
    ([(9, 10)], False),
    ([(9, 10), (10, 11)], False),          <span class="tok-comment"># touching boundary: no overlap</span>
    ([(10, 12), (9, 11)], True),           <span class="tok-comment"># unsorted + overlapping</span>
    ([(9, 12), (10, 11)], True),           <span class="tok-comment"># nested interval</span>
    ([(14, 15), (9, 10), (11, 13)], False) <span class="tok-comment"># multiple disjoint intervals</span>
]
passed = 0
for data, expected in tests:
    got = has_overlap(data)
    assert got == expected, f'Failed on {data}: got {got}, expected {expected}'
    passed += 1
print(f'OK {passed}/{len(tests)} edge-case tests passed')

<span class="tok-comment"># 2. Time on 100,000 synthetic bookings (fixed seed)</span>
random.seed(42)
n = 100_000
big_data = [(i * 10, i * 10 + 5) for i in range(n)]
random.shuffle(big_data)

t0 = time.perf_counter()
res = has_overlap(big_data)
elapsed_ms = (time.perf_counter() - t0) * 1000
print(f'N={n} shuffled intervals -&gt; overlap={res} in {elapsed_ms:.2f} ms')</code></pre>
<div class="out">OK 6/6 edge-case tests passed
N=100000 shuffled intervals -&gt; overlap=False in 65.52 ms</div>

<p>If JavaScript is your stronger language (many tech companies accept both Python and JavaScript in coding rounds), here is the exact same algorithm and edge-case test suite in Node.js:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-0-8-bat-dau-tai-day/04-mini-coding-check.mjs</span>
<span class="tok-comment">// Same LabFlow booking overlap check in JavaScript (Node.js)</span>
<span class="tok-comment">// Half-open [start, end): [9, 10] and [10, 11] do NOT overlap.</span>
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

function hasOverlap(intervals) {
  if (intervals.length &lt; 2) return false;
  const ordered = intervals.slice().sort((a, b) =&gt; a[0] - b[0] || a[1] - b[1]);
  for (let i = 1; i &lt; ordered.length; i++) {
    if (ordered[i][0] &lt; ordered[i - 1][1]) {
      return true;
    }
  }
  return false;
}

const tests = [
  [[], false],
  [[[9, 10]], false],
  [[[9, 10], [10, 11]], false],
  [[[10, 12], [9, 11]], true],
  [[[9, 12], [10, 11]], true],
  [[[14, 15], [9, 10], [11, 13]], false]
];

let passed = 0;
for (const [data, expected] of tests) {
  assert.equal(hasOverlap(data), expected);
  passed++;
}
console.log('OK ' + passed + '/' + tests.length + ' edge-case tests passed');

<span class="tok-comment">// Generate 100,000 disjoint intervals and shuffle with a fixed LCG seed</span>
const n = 100000;
const bigData = [];
for (let i = 0; i &lt; n; i++) bigData.push([i * 10, i * 10 + 5]);
let seed = 42;
for (let i = n - 1; i &gt; 0; i--) {
  seed = (seed * 1664525 + 1013904223) &gt;&gt;&gt; 0;
  const j = seed % (i + 1);
  const tmp = bigData[i];
  bigData[i] = bigData[j];
  bigData[j] = tmp;
}

const t0 = performance.now();
const res = hasOverlap(bigData);
const elapsedMs = performance.now() - t0;
console.log('N=' + n + ' shuffled intervals -&gt; overlap=' + res + ' in ' + elapsedMs.toFixed(2) + ' ms');</code></pre>
<div class="out">OK 6/6 edge-case tests passed
N=100000 shuffled intervals -&gt; overlap=false in 33.07 ms</div>
<p><em>(Measured on the authoring machine: macOS arm64, Python 3.14.6 and Node v26.8.1, single run — timings on your machine will differ.)</em> Notice two subtle details interviewers love: in JavaScript, <code>intervals.slice().sort(...)</code> avoids mutating the caller's input array, and writing <code>(a, b) =&gt; a[0] - b[0] || a[1] - b[1]</code> avoids JavaScript's infamous default lexicographical sort. You will drill timed sets like this on the site's Code Lab (<code>/codelab</code>) alongside <a href="/courses/dsa-interview">Coding Interview Prep</a> throughout Chapters 2 and 3.</p>

<h3>3. The realistic career ladder: Outsourcing firm → Vietnamese product → Shopee/Grab → global big tech</h3>
<p>Think of reaching global big tech like <strong>climbing a high mountain via base camps</strong> rather than jumping straight from sea level to the summit. Every step builds real, verifiable evidence (production incidents handled, code shipped to users, cross-team English communication) that unlocks the next step's resume screen and behavioral loop.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Rung 1 — OJT / Intern &amp; First Job at an outsourcing firm</div><div class="lz-nsub">What you bring: solid Node.js/Java/Linux/Docker foundations plus one or two projects you run yourself (Minh's samples here are notes.example, TaskHub, LabFlow). What you earn: real delivery rhythm, foreign-client exposure, English/Japanese workplace habits, and measurable tickets (covered in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Lesson 10.1</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Rung 2 — Vietnamese Product Companies</div><div class="lz-nsub">Shift from outsourcing tickets to owning a live product over time: monitoring traffic, reducing latency, handling real production trade-offs, and writing postmortems that prove ownership.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Rung 3 — Regional Tech Players (Shopee, Grab)</div><div class="lz-nsub">Engineering offices in Vietnam and Singapore, large-scale traffic, structured coding/design loops similar to global big tech — an ideal proving ground before or alongside international applications (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-5-khu-vuc">Lesson 1.5</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Rung 4 — Global Big Tech (Amazon/AWS, Google, Microsoft, Apple, NVIDIA, Meta)</div><div class="lz-nsub">Full multi-round rubric loops (coding, system design/NALSD, SRE or ML/AI, deep behavioral), English fluency under pressure, and total-compensation offers with equity or relocation (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-3-big-tech">Lesson 10.3</a>).</div></div></div>
</div>

<p>How do you measure where you stand on that ladder without guessing? Start with plain arithmetic before writing a single line of code. Suppose you rate yourself from 1 to 10 on five axes — <code>Coding (timed)</code>, <code>System Design</code>, <code>Real Projects</code>, <code>Behavioral</code>, and <code>English</code> — and compare each score against a hypothetical target vector for each rung. If you are already <em>above</em> a rung's target on one axis, your deficit on that axis is 0 (being strong on projects does not cancel out missing English). In math notation:</p>
<p><code>gap<sub>i</sub> = max(0, target<sub>i</sub> − current<sub>i</sub>)</code>, and <code>Total gap = Σ gap<sub>i</sub></code> (where <code>i</code> loops over the 5 axes, <code>target<sub>i</sub></code> is the rung's target score, and <code>current<sub>i</sub></code> is your current score).</p>
<p>Work one example by hand first. Take a hypothetical pre-OJT profile <code>[4.0, 3.0, 6.0, 4.0, 4.0]</code> against Rung 1 target <code>[4.5, 3.0, 5.5, 5.0, 5.0]</code>:</p>
<ul>
  <li>Subtract axis by axis: <code>[4.5−4.0, 3.0−3.0, 5.5−6.0, 5.0−4.0, 5.0−4.0] = [0.5, 0.0, −0.5, 1.0, 1.0]</code>.</li>
  <li>Clamp negative values to 0 (no deficit on Real Projects): <code>[0.5, 0.0, 0.0, 1.0, 1.0]</code>.</li>
  <li>Sum the remaining gaps: <code>0.5 + 0 + 0 + 1.0 + 1.0 = 2.5</code>.</li>
</ul>
<p>Now run the exact same calculation across all four rungs using Python and <code>numpy</code> so you can see the gap chart directly in your terminal (if your Python environment does not have <code>numpy</code> installed yet, create a <code>.venv</code> and run <code>pip install numpy</code> — see Step 1 of Practice below; target thresholds are hypothetical solely to demonstrate planning, not official company cutoffs):</p>
<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-0-8-bat-dau-tai-day/02-ladder-planner.py</span>
<span class="tok-comment"># Measure skill gaps from a current profile to 4 career-ladder rungs</span>
<span class="tok-comment"># (Target thresholds are HYPOTHETICAL for planning illustration, not official company cutoffs)</span>
import numpy as np

np.set_printoptions(precision=2, suppress=True)

axes = ['Coding (timed)', 'System Design', 'Real Projects', 'Behavioral', 'English']
current = np.array([4.0, 3.0, 6.0, 4.0, 4.0], dtype=float)

targets = {
    'Bac 1: Intern outsourcing': np.array([4.5, 3.0, 5.5, 5.0, 5.0]),
    'Bac 2: Product VN (Junior)': np.array([6.0, 5.0, 6.5, 6.0, 5.5]),
    'Bac 3: Shopee / Grab (Mid)': np.array([7.5, 7.0, 7.5, 7.5, 7.5]),
    'Bac 4: Big Tech (Global)  ': np.array([8.5, 8.0, 8.0, 8.5, 8.5]),
}

print('Ho so hien tai:', dict(zip(axes, current.tolist())))
print('')
print('Bac thang                   | Tong gap | Truc thieu nhieu nhat   | Bieu do gap')
print('----------------------------+----------+-------------------------+--------------------')
for label, target in targets.items():
    gap = np.maximum(0.0, target - current)
    total_gap = float(np.sum(gap))
    worst_idx = int(np.argmax(gap))
    worst_text = axes[worst_idx] + ' (-' + f'{gap[worst_idx]:.1f}' + ')'
    bar = '#' * int(round(total_gap))
    print(f'{label} | {total_gap:8.1f} | {worst_text:23s} | {bar}')</code></pre>
<div class="out">Ho so hien tai: {'Coding (timed)': 4.0, 'System Design': 3.0, 'Real Projects': 6.0, 'Behavioral': 4.0, 'English': 4.0}

Bac thang                   | Tong gap | Truc thieu nhieu nhat   | Bieu do gap
----------------------------+----------+-------------------------+--------------------
Bac 1: Intern outsourcing |      2.5 | Behavioral (-1.0)       | ##
Bac 2: Product VN (Junior) |      8.0 | Coding (timed) (-2.0)   | ########
Bac 3: Shopee / Grab (Mid) |     16.0 | System Design (-4.0)    | ################
Bac 4: Big Tech (Global)   |     20.5 | System Design (-5.0)    | ####################</div>
<p><em>(Real output on the authoring machine: macOS arm64, Python 3.14.6, numpy 2.5.2.)</em> Notice how the visual bar turns a vague dream ("I want to work at Google someday") into a concrete sequence: close the 2.5-point gap for Rung 1 right now, then use your work experience to close Rung 2 and Rung 3 instead of trying to swallow 20.5 points in one semester.</p>

<div class="callout warn"><p><strong>What if… you skip straight to applying at global big tech as a third-year student with no deep projects yet?</strong> Applying for an official university internship window is completely reasonable if you meet the eligibility dates (Chapter 1.7), because student roles have dedicated intern rubrics. Applying blindly for full-time mid-level roles before building evidence, however, usually leads to silent resume rejection or a failed loop followed by a company-defined cooldown period — burning confidence without teaching you much. Climbing rung by rung turns each job into paid preparation for the next.</p></div>

<h3>4. Trust only official career pages — how real organizations run these processes, and real incidents that shaped them</h3>
<p>Internet forums are packed with confident claims: "Company X always asks 2 hard dynamic programming questions", "Company Y automatically pays Z", "If you fail once you are blacklisted for two years". Most of those posts are outdated, team-specific, or plain rumors. Throughout this course, <strong>every statement about hiring steps, student programs, engineering culture, and work visas comes strictly from official company career pages, official engineering documentation, and government immigration portals</strong>. Aggregators like <code>levels.fyi</code> are community self-reported estimates, never official sources, and specific salary numbers change constantly — so Chapter 9 teaches you how to read compensation structures using clearly marked hypothetical numbers.</p>

<table>
  <thead>
    <tr><th>Company / Group</th><th>What official pages highlight (read directly at the links below)</th><th>Where covered in this course</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Amazon &amp; AWS</strong></td><td><code>amazon.jobs</code> (How we hire, Interviewing at Amazon, SDE II interview prep, Leadership Principles). Emphasizes Leadership Principles across rounds and an independent bar-holding review. Always open the official page to read the exact wording of the Leadership Principles.</td><td><a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-2-amazon">Lesson 1.2</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-2-leadership-principles">Lesson 7.2</a></td></tr>
    <tr><td><strong>Google</strong></td><td><code>google.com/about/careers/applications/how-we-hire/</code> &amp; <code>students/</code>. Highlights structured evaluation across multiple attributes, independent committee review, team matching, and public SRE engineering practices on <code>sre.google</code>.</td><td><a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-3-google">Lesson 1.3</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-3-nalsd">Lesson 5.3</a></td></tr>
    <tr><td><strong>Microsoft, Apple, NVIDIA, Meta</strong></td><td>Official hiring process &amp; prep portals: Microsoft hiring tips/process, Apple team-oriented hiring, NVIDIA university recruiting, Meta SWE onsite prep guide.</td><td><a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-4-microsoft-apple-nvidia">Lesson 1.4</a></td></tr>
    <tr><td><strong>Shopee &amp; Grab</strong></td><td><code>careers.shopee.sg</code>, <code>careers.shopee.vn</code>, <code>grab.careers</code>. Regional product companies with engineering hubs in Vietnam and Singapore; practical bridge to global standards.</td><td><a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-5-khu-vuc">Lesson 1.5</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-2-san-pham">Lesson 10.2</a></td></tr>
  </tbody>
</table>

<p>Why do big tech companies care so deeply about engineering discipline, verification, and blameless incident reviews in their interviews? Look at a famous real-world incident documented publicly by the company itself: the <strong>GitLab.com database outage of 31 January 2017</strong> (official postmortem on <code>about.gitlab.com</code>). Under heavy load and replication lag, an engineer accidentally ran a directory removal command against the primary PostgreSQL server instead of a secondary replica, and the team then discovered that several backup and recovery mechanisms had been failing silently. Rather than firing or shaming an individual, GitLab published a candid <em>blameless postmortem</em> detailing the timeline, root causes, and concrete engineering guardrails (such as improving backup verification and separating dangerous commands). That exact mindset — mitigate first, inspect facts, fix the system rather than blaming people — is what SRE and behavioral interviewers look for.</p>

<div class="note-ct"><p><strong>From Minh's production system:</strong> You do not need millions of users to have credible stories. On <strong>10/03/2026</strong>, building the notes.example backend image with the wrong Dockerfile (Alpine/musl base while the Prisma engine required glibc) produced a green build, green push, and green container swap — yet the backend looped endlessly and the <strong>API returned 502 for roughly seven minutes</strong>. Earlier, on <strong>23/01/2026</strong>, two push-triggered deploy workflows raced each other and caused feed 500 errors. Turning real incidents like these into structured timelines with real guardrails (pre-push checks, a single manual deploy script) gives you authentic, verifiable material for Chapters 5 and 7 — with zero made-up metrics.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — cheating on online assessments or trusting fake "big tech recruiter" lures.</strong> Two adversary angles hit candidates every hiring season. First, using hidden AI screen-readers, copying solutions during proctored OAs (HackerRank/CodeSignal), or having someone else take a test carries severe consequences: platforms log anomalies and live follow-up rounds ask you to walk through and extend code on the spot, leading to immediate rejection and potential permanent bans. Use AI honestly during <em>practice</em> (mock questioning, reviewing your own completed solution, polishing English phrasing), never during live evaluations. Second, scammers impersonate big-tech recruiters from lookalike domains, sending trojanized "coding test" executables or asking for "visa/processing fees". Always verify the sender domain, apply through official <code>careers.*</code> portals only, never pay recruitment fees, and never run untrusted binaries outside an isolated sandbox.</p></div>

<h3>5. What you will be able to do, target roles, and how this course connects to the rest of the platform</h3>
<p>By the end of this course, you will not just "know facts about big tech" — you will have practiced every major round format and assembled a complete, evidence-backed application kit for roles listed on official career portals:</p>
<ul>
  <li><strong>Software Development Engineer / Software Engineer (SDE / SWE):</strong> Intern → New Grad → SDE II (coding under time pressure, system design, behavioral).</li>
  <li><strong>Site Reliability Engineer (SRE) / DevOps / Production Engineer:</strong> live Linux/network troubleshooting, NALSD with real numbers, on-call triage, blameless postmortems.</li>
  <li><strong>Cloud Provider Technical Roles (AWS, Microsoft):</strong> Cloud Support Engineer, Solutions Architect, Technical Account Manager (networking, Linux, cloud architecture, customer scenarios).</li>
  <li><strong>Machine Learning / AI Engineer (product-focused):</strong> ML fundamentals, ML system design, LLM application design (RAG, agents, evaluation, cost ceilings, guardrails), and numpy/data coding.</li>
</ul>

<table>
  <thead>
    <tr><th>Interview round</th><th>Core signals graded</th><th>Typical question style</th><th>Chapters here</th></tr>
  </thead>
  <tbody>
    <tr><td>Online Assessment (OA) &amp; Timed Coding</td><td>Clarifying constraints, complexity, bug-free implementation, edge-case testing</td><td>Medium/hard algorithms (two problems in one session, or range/graph/DP/concurrency variants)</td><td>Chapters 2 &amp; 3</td></tr>
    <tr><td>System Design &amp; LLD</td><td>Requirements, back-of-the-envelope math, API/data model, deep dive, trade-offs</td><td>Rate limiter, notification service, booking system (LabFlow), class design</td><td>Chapter 4</td></tr>
    <tr><td>DevOps / SRE Loop</td><td>Hypothesis-driven debugging, reliability math (NALSD), incident triage, postmortems</td><td>Slow server / 502 / DNS mystery, capacity estimation, on-call scenarios</td><td>Chapter 5</td></tr>
    <tr><td>ML / AI Engineer Loop</td><td>Bias–variance, leakage, offline vs online metrics, LLM cost/safety/evals</td><td>Ranking/fraud ML design, multi-provider LLM gateway &amp; cost caps, numpy from scratch</td><td>Chapter 6</td></tr>
    <tr><td>Behavioral &amp; English</td><td>Ownership, scope, honest reflection on failure, clear structured English under pressure</td><td>Five-layer follow-up probes tied to Leadership Principles or company culture</td><td>Chapters 7 &amp; 8</td></tr>
    <tr><td>Offer, Relocation &amp; Ladder</td><td>Reading total compensation (base + bonus + RSU), polite negotiation, multi-year plan</td><td>Comparing offers with vesting schedules, official visa portals</td><td>Chapters 9 &amp; 10</td></tr>
  </tbody>
</table>

<p>Here is how <code>phong-van-big-tech</code> sits on top of the courses you have already taken (and the specialized tracks you can study alongside or next):</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Prerequisites (Already built on site)</span><span class="lz-v"><a href="/courses/interview-prep">IT Interview Prep</a> (CV, STAR, Vietnam process) · <a href="/courses/dsa-interview">Coding Interview Prep</a> (algorithm patterns) · <a href="/courses/system-design">System Design</a> · <a href="/courses/tieng-anh-ky-thuat-di-lam">Technical English at Work</a> · core stack (<a href="/courses/nodejs">Node.js</a>, <a href="/courses/postgresql">PostgreSQL</a>, <a href="/courses/docker">Docker</a>, <a href="/courses/deploy-vps">Deploy VPS</a>, <a href="/courses/linux-bash">Linux &amp; Bash</a>, <a href="/courses/observability-monitoring">Observability</a>, <a href="/courses/llm-apps">LLM Apps</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Helpful companions (Already built)</span><span class="lz-v"><a href="/courses/agile-teamwork">Software Teamwork</a> (team workflows, postmortems, client communication) · <a href="/courses/nang-cap-ban-than">Level Up Yourself</a> (speaking confidence and discipline) · <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Scale</a> (intro lessons available; deeper ops chapters coming).</span></div>
  <div class="lz-layer"><span class="lz-k">This course (Big Tech &amp; Regional)</span><span class="lz-v">Company-specific official processes, timed medium/hard coding rubrics, new-grad/mid system design, SRE/NALSD loops, ML/AI loops, deep behavioral stories, interview English, equity offers, and five scored mocks.</span></div>
  <div class="lz-layer"><span class="lz-k">Deep-dive tracks (Study later — in progress)</span><span class="lz-v">You will study these in depth in upcoming courses: <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>, <a href="/courses/python">Python for Backend &amp; AI</a>, <a href="/courses/machine-learning">Machine Learning Fundamentals</a>, <a href="/courses/mlops-llmops">MLOps &amp; LLMOps</a>, <a href="/courses/rag-vector-search">RAG &amp; Vector Search</a>, and <a href="/courses/ai-agents">AI Agents</a>.</span></div>
</div>
<p>You can also pair this course with the platform's career roadmaps depending on your track: <a href="/roadmap/backend">Backend</a>, <a href="/roadmap/devops">DevOps</a>, <a href="/roadmap/ai-engineer">AI Engineer</a>, <a href="/roadmap/dsa">DSA</a>, and <a href="/roadmap/system-design">System Design</a>.</p>

<h3>6. Course-long capstone project: "Your Big-Tech Application Kit"</h3>
<p>Reading about interviews will not pass an interview. Every chapter ends with a hands-on lab and a <strong>Project Milestone (🛠)</strong> that builds one piece of your final deliverable in Chapter 12 — <strong>Your Big-Tech Application Kit and Five Scored Mock Loops</strong>:</p>
<ul>
  <li><strong>Milestones 0–1 (Section 0 &amp; Ch 1):</strong> Honest self-assessment + tiered target company list + official hiring-process map for 3 target companies.</li>
  <li><strong>Milestones 2–3 (Ch 2 &amp; Ch 3):</strong> Coding error log + 4-week timed practice schedule on Code Lab + worked hard-pattern solutions.</li>
  <li><strong>Milestones 4–6 (Ch 4, 5 &amp; 6):</strong> Three system designs with resource math · SRE live troubleshooting playbook + one sample postmortem (e.g., from notes.example) · (for AI track) one ML system design + one LLM app architecture (gateway, evals, cost caps).</li>
  <li><strong>Milestones 7–10 (Ch 7–10):</strong> 12-story behavioral bank mapped to Leadership Principles · recorded English mock answers · hypothetical total-comp comparison sheet · 2–5 year career ladder roadmap.</li>
  <li><strong>Milestones 11–12 (Ch 11 &amp; Ch 12):</strong> Four single-round simulations, then your tailored English CV, portfolio, story bank, and <strong>five scored mock loops</strong> turning scores into a 90-day application plan (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-1-ho-so">Lesson 12.1</a>).</li>
</ul>

<p>Choose one of the five project tracks below (or customize your own) so every milestone stays grounded in your real goal:</p>
<table>
  <thead>
    <tr><th>Variant</th><th>Target role &amp; ladder path</th><th>Anchor real projects</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Track A — Backend / Fullstack New Grad</strong></td><td>Outsourcing firm → VN Product → Shopee / Grab → SDE I/II at Amazon or Google</td><td>LabFlow booking API + notes.example Express/PostgreSQL/Redis stack</td></tr>
    <tr><td><strong>Track B — DevOps / SRE / Cloud</strong></td><td>Intern DevOps at an outsourcing firm → Regional SRE → AWS Cloud Support / Google SRE</td><td>notes.example VPS + Docker + nginx deploy pipeline &amp; sample incident postmortems</td></tr>
    <tr><td><strong>Track C — Product AI / ML Engineer</strong></td><td>Backend/AI Intern → Product AI Engineer → ML/AI Engineer at regional or global tech</td><td>notes.example multi-provider LLM gateway &amp; cost caps + TaskHub AI agent lease system + LabFlow AI</td></tr>
    <tr><td><strong>Track D — International Remote / Relocation</strong></td><td>VN Product → Singapore / Japan / Germany engineering roles (via official visa portals)</td><td>Full English portfolio + public technical postmortems + cross-timezone mock loops</td></tr>
    <tr><td><strong>Track E — Custom (Your own choice)</strong></td><td>Pick your exact target role, 3 official target companies, and timeline</td><td>Any 2 real projects you built or operated yourself with verifiable lessons learned</td></tr>
  </tbody>
</table>
<div class="callout ok"><p><strong>Register your capstone project track:</strong> After completing your self-assessment in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-1-tu-danh-gia">Lesson 0.1</a>, write down your chosen track (A, B, C, D, or E), your three target companies, and your two anchor projects in your learning notebook — every chapter milestone from here on will plug directly into that exact kit.</p></div>

<h3>7. How companies actually run this behind the scenes</h3>
<p>Knowing what happens <em>after</em> you close the video call removes half the mystery of big tech interviews:</p>
<ul>
  <li><strong>Assigned signal coverage:</strong> Before your loop starts, the hiring team splits focus areas across interviewers so two people do not waste time asking the exact same behavioral question.</li>
  <li><strong>Independent written scorecards:</strong> Each interviewer writes concrete evidence — what you clarified, what bugs you caught yourself, what trade-offs you articulated — and submits a recommendation before reading anyone else's notes to avoid anchoring bias.</li>
  <li><strong>Debrief or Hiring Committee:</strong> Decision makers weigh evidence across the entire packet. Because behavioral and leadership signals carry heavy weight alongside coding, a brilliant coder who blames teammates or ignores constraints can still receive a no-hire.</li>
  <li><strong>Team matching &amp; compensation:</strong> At several large firms, passing the bar comes first and matching to a specific team happens afterward. When an offer arrives, it typically combines base salary, bonus, and equity (RSUs) — and polite, evidence-based negotiation is a normal part of the process (Chapter 9).</li>
</ul>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>Intern / New Grad — "Why are you applying to a structured product/big-tech engineering loop, and how did you prepare for it?"</strong>
    <br /><em>Short model answer:</em> "I want to grow in an environment with high engineering standards, code review discipline, and real production scale. Knowing your loop tests coding, fundamentals, and collaboration separately, I practiced timed problems with edge-case tests, documented two real production incidents I fixed on my own VPS site, and rehearsed explaining trade-offs clearly in English."
    <br /><em>Follow-up "why" probe:</em> "Tell me about one specific weakness you found during practice — why did it happen, and how did you fix it?"
    <br /><em>Common mistake:</em> Saying only "because the company is prestigious and pays well" with zero evidence of deliberate preparation.</li>
  <li><strong>Intern / Fresher — "When a coding prompt is ambiguous, what is the first thing you do, and why?"</strong>
    <br /><em>Short model answer:</em> "Before writing code, I restate the problem in my own words and ask targeted clarifying questions — input size, sorted order, and boundary rules like whether <code>[9, 10]</code> and <code>[10, 11]</code> count as overlapping. Clarifying up front prevents building a solution for the wrong specification."
    <br /><em>Follow-up "why" probe:</em> "What if the interviewer says 'you decide the assumption'?" (Answer: pick the cleanest realistic assumption, state it explicitly, and mention how the code would change under the alternative.)
    <br /><em>Common mistake:</em> Jumping straight into code in silence and silently assuming an edge case the interviewer expected you to check.</li>
  <li><strong>1–2 years (Backend / DevOps / SRE) — "Tell me about a real outage you caused or handled — what happened, and what process changed afterward?"</strong>
    <br /><em>Short model answer:</em> "On 10/03/2026, while deploying my own Express/Prisma backend on a VPS, I built the Docker image from the wrong Alpine/musl Dockerfile while the Prisma engine expected glibc. Build and push succeeded, but the container entered a crash loop and the API returned 502 for about seven minutes. I rolled back to restore service first, then added a pre-push verification gate so an image cannot be pushed unless it actually boots."
    <br /><em>Follow-up "why" probe:</em> "Why didn't your existing build step catch it, and what would you automate next if five engineers shared that repo?"
    <br /><em>Common mistake:</em> Hiding mistakes, blaming tools ("Docker was buggy"), or stopping at "I fixed it" without describing the preventive guardrail.</li>
  <li><strong>3+ years / Mid-level (such as SDE II) or transition to Senior — "In a design review or hiring debrief where two senior engineers disagree strongly, how do you help reach a decision?"</strong>
    <br /><em>Short model answer:</em> "I separate opinions from observable evidence — agreed rubric criteria, measured latency or cost numbers, or explicit production risks — write down both options with their trade-offs, and push for a small experiment or time-boxed decision so the team can commit and measure results."
    <br /><em>Follow-up "why" probe:</em> "Give an example where your preferred approach lost the debate — how did you act once the team committed?"
    <br /><em>Common mistake:</em> Claiming you "never have conflicts" or winning by seniority instead of evidence.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li>Create a folder on your machine and copy <code>01-rubric-simulator.mjs</code>, <code>02-ladder-planner.py</code>, <code>03-mini-coding-check.py</code>, and <code>04-mini-coding-check.mjs</code> from this lesson (in the course workspace they live in <code>chay/pvbt-0-8-bat-dau-tai-day/</code>). Note that <code>02-ladder-planner.py</code> imports the external library <code>numpy</code> — on a fresh Python installation without <code>numpy</code>, running it directly will raise <code>ModuleNotFoundError</code>. Install <code>numpy</code> in an isolated virtual environment first: run <code>python3 -m venv .venv</code>, activate it (<code>source .venv/bin/activate</code> on macOS/Linux or <code>.venv&#92;Scripts&#92;activate</code> on Windows), and run <code>pip install numpy</code> (or, if you use <code>uv</code>, run <code>uv init &amp;&amp; uv add numpy</code> and execute via <code>uv run 02-ladder-planner.py</code>). Then run all four scripts with <code>node</code> and <code>python3</code> (or <code>python</code> inside your active <code>.venv</code>) to confirm your environment works.</li>
  <li>In <code>02-ladder-planner.py</code>, replace the sample <code>current</code> array with your own honest 1–10 ratings across the five axes and re-run it. Write down which axis has the largest gap for your <em>next</em> rung (not Rung 4 yet).</li>
  <li>Open two official career pages from the documentation cards below (for example, <code>amazon.jobs</code> How we hire and <code>careers.shopee.sg</code> or <code>google.com/about/careers/applications/how-we-hire/</code>). Note two official facts about their process that differ from rumors you have heard.</li>
  <li>Modify <code>03-mini-coding-check.py</code> (or <code>04-mini-coding-check.mjs</code>) to handle a new clarified rule: <em>closed</em> intervals <code>[start, end]</code> where <code>[9, 10]</code> and <code>[10, 11]</code> DO overlap. Update the edge-case test and verify <code>OK 6/6</code> passes.</li>
</ol>
<p><strong>Done when:</strong> you have run all four scripts locally with zero errors, printed your own personalized gap bar chart from <code>02-ladder-planner.py</code>, noted two verified facts from official career portals, and passed <code>OK 6/6</code> under the modified closed-interval rule.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Online Assessment (OA)</span><span class="v">A timed, auto-graded online coding or work-style test used as an early screening filter before live interviews.</span></div>
  <div class="kv"><span class="k">Interview Loop</span><span class="v">A structured series of multiple independent interview rounds (coding, design, domain, behavioral) assessing one candidate.</span></div>
  <div class="kv"><span class="k">Rubric</span><span class="v">A shared grading framework defining specific signals and quality bars so different interviewers evaluate consistently.</span></div>
  <div class="kv"><span class="k">Bar Raiser</span><span class="v">An experienced interviewer outside the hiring team (notably documented at Amazon) responsible for protecting the company-wide hiring standard.</span></div>
  <div class="kv"><span class="k">Hiring Committee</span><span class="v">An independent review group (notably documented at Google) that evaluates written interview scorecards separately from the interviewers.</span></div>
  <div class="kv"><span class="k">Leveling</span><span class="v">Assigning a candidate to a formal engineering grade (e.g., Intern, New Grad, SDE II) based on demonstrated scope and interview signals.</span></div>
  <div class="kv"><span class="k">NALSD (Non-Abstract Large System Design)</span><span class="v">Google SRE's approach to system design backed by concrete capacity math (machines, memory, bandwidth, failure domains).</span></div>
  <div class="kv"><span class="k">Blameless Postmortem</span><span class="v">An incident review focused on timelines, root causes, and systemic safeguards rather than punishing an individual.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Big tech and regional product companies hire through shared rubrics, multiple independent rounds, and committee or bar-holder review — not one manager's gut feeling.</li>
  <li>A high bar is learnable because signals are predictable: clarify constraints, choose clean complexity, test edge cases, communicate clearly, and share verified stories from real work.</li>
  <li>Climb the career ladder rung by rung (Outsourcing firm → Vietnamese product → Shopee/Grab → global big tech) so each stage produces real evidence for the next.</li>
  <li>Trust only official career portals, official engineering books (<code>sre.google</code>), and government immigration websites — never forum rumors or unofficial salary claims.</li>
  <li>Never cheat on proctored assessments or trust lookalike recruiter messages; use AI transparently for practice, not during live evaluations.</li>
  <li>Pick your capstone project track right after Lesson 0.1 so every chapter milestone builds directly into your final Application Kit and five scored mock loops.</li>
</ul>

<h3>📚 Full documentation and official resources</h3>
<p>Bookmark these official pages and use them as your ground truth throughout the course. For classic print/e-book study companions (not official company policies), two widely used references are <strong>Cracking the Coding Interview</strong> (Gayle Laakmann McDowell) and <strong>System Design Interview</strong> (Alex Xu).</p>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — How we hire</span><span class="lc-sub">Official overview of Amazon's application, assessment, interview loop, and hiring principles.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Interviewing at Amazon</span><span class="lc-sub">Official interview guidance, preparation tips, and how Amazon structures technical and behavioral rounds.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — SDE II interview prep</span><span class="lc-sub">Official guide showing what Amazon expects at the mid-level software development engineer bar.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/our-workplace/leadership-principles" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Amazon — Leadership Principles (official wording)</span><span class="lc-sub">Always read the exact official wording here before mapping your behavioral stories in Chapter 7.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How we hire</span><span class="lc-sub">Official explanation of Google's structured interviews, evaluation attributes, and hiring review.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/students/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Google Careers — Students</span><span class="lc-sub">Official portal for university internships, student programs, and new-grad roles at Google.</span></span>
</a>
<a class="link-card" href="https://jobs.careers.microsoft.com/global/en/hiring-process" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring process</span><span class="lc-sub">Official breakdown of Microsoft's hiring stages from application to offer.</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">💡</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring tips</span><span class="lc-sub">Official interview preparation advice directly from Microsoft recruiters and engineers.</span></span>
</a>
<a class="link-card" href="https://www.apple.com/careers/us/" target="_blank" rel="noopener">
  <span class="lc-ico">🍎</span>
  <span class="lc-body"><span class="lc-title">Apple Careers (official portal)</span><span class="lc-sub">Explore Apple engineering teams, student opportunities, and role descriptions directly.</span></span>
</a>
<a class="link-card" href="https://www.nvidia.com/en-us/about-nvidia/careers/university-recruiting/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">NVIDIA — University Recruiting</span><span class="lc-sub">Official student and new-grad recruiting portal for systems, GPU, and AI engineering roles.</span></span>
</a>
<a class="link-card" href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Meta Careers — SWE Onsite Prep</span><span class="lc-sub">Meta's page about its software engineer onsite, with a link to the full interview guide.</span></span>
</a>
<a class="link-card" href="https://careers.shopee.sg/" target="_blank" rel="noopener">
  <span class="lc-ico">🛒</span>
  <span class="lc-body"><span class="lc-title">Shopee Careers (Singapore &amp; Regional)</span><span class="lc-sub">Official job portal for Shopee engineering teams in Singapore and regional hubs (see also careers.shopee.vn).</span></span>
</a>
<a class="link-card" href="https://www.grab.careers/" target="_blank" rel="noopener">
  <span class="lc-ico">🚗</span>
  <span class="lc-body"><span class="lc-title">Grab Careers</span><span class="lc-sub">Official careers portal for Grab's engineering, data, and AI teams across Southeast Asia.</span></span>
</a>
<a class="link-card" href="https://sre.google/books/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Books (Free online)</span><span class="lc-sub">Home of the SRE Book and SRE Workbook — including Non-Abstract Large System Design (NALSD), Postmortem Culture, and Being On-Call.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem of database outage of January 31, 2017</span><span class="lc-sub">A textbook public blameless postmortem — essential reading before Chapter 5's SRE and incident rounds.</span></span>
</a>
<a class="link-card" href="https://support.hackerrank.com/" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">HackerRank Support</span><span class="lc-sub">Official documentation on test environments, I/O handling, and online assessment policies (see also codesignal.com).</span></span>
</a>
<a class="link-card" href="https://www.techinterviewhandbook.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Tech Interview Handbook</span><span class="lc-sub">Open-source engineering interview handbook complementing the official company pages.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">System Design Primer (GitHub)</span><span class="lc-sub">Well-known open-source collection of distributed system concepts and interview trade-offs.</span></span>
</a>
<a class="link-card" href="https://www.mom.gov.sg/passes-and-permits/employment-pass" target="_blank" rel="noopener">
  <span class="lc-ico">🛂</span>
  <span class="lc-body"><span class="lc-title">Singapore MOM — Employment Pass (official government portal)</span><span class="lc-sub">Official eligibility rules for working in Singapore (for Japan and Germany, see isa.go.jp and make-it-in-germany.com).</span></span>
</a>

<div class="note-ct"><p><strong>Next up:</strong> <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-9-bat-dau-khi-khong-co">Start here (2/2)</a> — why strong engineers still fail these loops (silent coding, neglected behavioral stories, frozen English) and a realistic 6–12–24 month weekly plan.</p></div>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bắt đầu tại đây (1/2) · Bản đồ cuộc chơi</span>
<h2>Big tech và công ty công nghệ khu vực tuyển người thế nào — và vì sao đó là một cuộc chơi khác hẳn</h2>
<p class="lead">Chào bạn. Nếu bạn đã nắm các vòng phỏng vấn IT cơ bản, các mẫu thuật toán nền và thiết kế hệ thống căn bản — và giờ muốn nhắm xa hơn tới các công ty sản phẩm khu vực (Shopee, Grab) rồi big tech toàn cầu (Amazon/AWS, Google, Microsoft, Apple, NVIDIA, Meta) — thì khoá này viết cho bạn. Trong khoảng hai mươi lăm phút tới, bạn sẽ thấy vì sao những hãng này tuyển bằng thang chấm chung thay vì cảm tính, bậc thang sự nghiệp nhiều năm từ Việt Nam đi ra sao, nguồn nào đáng tin, và bạn sẽ tự xây bộ hồ sơ gì xuyên suốt mười hai chương của khoá.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2) — IT Interview Prep</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2) — Coding Interview Prep</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2) — System Design</a>: phễu tuyển dụng sáu bước ở Việt Nam, khung viết CV/STAR cơ bản, các mẫu thuật toán nền và nguyên lý kiến trúc hệ thống. Khoá này <strong>KHÔNG</strong> dạy lại những phần đó — mỗi chương bắt đầu từ chỗ các khoá kia dừng lại và chỉ đi sâu vào phần RIÊNG của công ty công nghệ khu vực và big tech toàn cầu.</p></div>

<h3>1. Một cuộc chơi khác hẳn: tuyển theo thang chấm chung chứ không theo "người quen"</h3>
<p>Hãy hình dung sự khác biệt giữa việc xin vào một cửa hàng nhỏ và việc thi lấy chứng chỉ hành nghề quốc gia. Ở cửa hàng nhỏ, ông chủ ngồi nói chuyện với bạn một tiếng, thấy hợp tính hoặc nghe người quen giới thiệu tốt là gật đầu nhận ngay trong chiều. Ở công ty sản phẩm khu vực và big tech toàn cầu, quy trình tuyển giống một <strong>kỳ thi nhiều môn có giám khảo độc lập</strong>: mỗi người phỏng vấn chấm một nhóm tín hiệu đã phân công, nộp phiếu chấm riêng ngay sau buổi mà không trao đổi trước với người khác, rồi một hội đồng hoặc người giữ chuẩn độc lập tổng hợp toàn bộ bằng chứng để đối chiếu với chuẩn chung của cả công ty.</p>
<p>Cách làm này sinh ra để giải một bài toán sống còn khi quy mô kỹ sư phình lên hàng nghìn người qua hàng chục đội. Nếu giao toàn quyền quyết định cho một trưởng nhóm duy nhất, chuẩn tuyển sẽ méo mó ngay lập tức: đội nào đang thiếu người gấp sẽ âm thầm hạ chuẩn, dẫn tới hai kỹ sư cùng chức danh nhưng năng lực lệch hẳn nhau. Để giữ chuẩn đồng đều, các hãng công nghệ lớn phát triển bốn cơ chế được công bố ngay trên trang tuyển dụng chính thức của họ:</p>
<ul>
  <li><strong>Rubric (thang chấm chung có cấu trúc):</strong> ứng viên ứng tuyển cùng vị trí và cấp bậc được đánh giá trên cùng bộ tiêu chí — giải quyết vấn đề, chất lượng code, thiết kế hệ thống, gỡ lỗi/độ tin cậy, giao tiếp và hành vi theo văn hoá công ty.</li>
  <li><strong>Interview loop (chuỗi vòng phỏng vấn độc lập):</strong> gồm nhiều buổi riêng biệt; mỗi người phỏng vấn phụ trách những tín hiệu cụ thể và phải viết nhận xét có bằng chứng trước khi đọc phiếu của người khác.</li>
  <li><strong>Cơ chế giữ chuẩn độc lập:</strong> tiêu biểu như <strong>Bar Raiser</strong> (giám khảo ngoài tổ chuyên giữ chuẩn chung) tại Amazon hay <strong>Hiring Committee</strong> (hội đồng tuyển dụng độc lập) tại Google (theo trang <em>How we hire</em> chính thức của hai hãng) — tách quyết định tuyển khỏi áp lực thiếu người của riêng một nhóm.</li>
  <li><strong>Các nhánh vòng chuyên biệt theo lịch sử ngành:</strong> cùng với việc mở rộng hạ tầng toàn cầu, Google xây dựng mô hình Site Reliability Engineering (SRE — kỹ thuật độ tin cậy hệ thống) và công bố miễn phí sách <em>Site Reliability Engineering</em> cùng <em>The Site Reliability Workbook</em> tại <code>sre.google</code>, đưa <strong>NALSD</strong> (Non-Abstract Large System Design — thiết kế hệ thống lớn có dự toán con số thật), trực <strong>on-call</strong> (trực cấp cứu sự cố) và <strong>blameless postmortem</strong> (hội chẩn sau sự cố không đổ lỗi) vào tiêu chuẩn vòng phỏng vấn DevOps/SRE. Sau đó, làn sóng ứng dụng AI dựa trên kiến trúc Transformer (bài báo <em>Attention Is All You Need</em>, Vaswani và cộng sự, 2017, arXiv 1706.03762) hình thành thêm vòng phỏng vấn riêng cho ML/AI Engineer — kiểm tra nền tảng ML, thiết kế hệ thống ML và thiết kế ứng dụng LLM.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chặng 1</span><span class="lz-t">Ứng tuyển &amp; Lọc hồ sơ</span><span class="lz-d">CV tiếng Anh hoặc giới thiệu nội bộ (referral) được lọc theo yêu cầu vị trí và cấp bậc.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 2</span><span class="lz-t">Online Assessment (OA)</span><span class="lz-d">Bài thi trực tuyến có giờ, chấm máy tự động (thường trên HackerRank hoặc CodeSignal) đóng vai vòng sơ khảo.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 3</span><span class="lz-t">Phone / Technical Screen</span><span class="lz-d">Một buổi trực tiếp 45–60 phút với kỹ sư (coding, gỡ lỗi hoặc nền tảng theo vị trí) để kiểm tư duy thật.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 4</span><span class="lz-t">Onsite / Virtual Loop</span><span class="lz-d">Chuỗi nhiều vòng độc lập: coding, system design (hoặc SRE/ML) và behavioral đào sâu.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 5</span><span class="lz-t">Hội đồng &amp; Xếp bậc</span><span class="lz-d">Tổng hợp toàn bộ phiếu chấm để quyết định nhận/không nhận và xếp ngạch (leveling — new grad hay mid).</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 6</span><span class="lz-t">Ghép đội &amp; Offer</span><span class="lz-d">Một số hãng ghép đội (team matching) sau khi qua chuẩn, rồi gửi thư mời tổng đãi ngộ (lương, thưởng, cổ phiếu).</span></div>
</div>

<p>Để <em>nhìn tận mắt</em> sự khác biệt giữa phỏng vấn cảm tính một người và thang chấm chung bốn vòng độc lập, hãy chạy thử đoạn mô phỏng Node.js đầu tiên dưới đây trên năm ứng viên giả định (con số giả định chỉ để minh hoạ cơ chế, không phải công thức chấm thật của hãng nào):</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-0-8-bat-dau-tai-day/01-rubric-simulator.mjs</span>
<span class="tok-comment">// Mo phong su khac nhau giua cham 1 vong cam tinh va thang cham chung 4 vong doc lap</span>
<span class="tok-comment">// (Du lieu gia dinh de minh hoa co che, khong phai diem that cua hang nao)</span>

const candidates = [
  { name: 'An (chi cay algo)',       coding: 4.0, design: 2.0, behavioral: 1.5, comm: 2.0, gutFeel: 3.8 },
  { name: 'Binh (deu, 1 loi nho)',   coding: 3.0, design: 3.5, behavioral: 3.5, comm: 3.5, gutFeel: 3.0 },
  { name: 'Chi (noi hay, code yeu)', coding: 1.8, design: 2.5, behavioral: 3.8, comm: 4.0, gutFeel: 3.9 },
  { name: 'Dung (vung ca 4 truc)',   coding: 3.5, design: 3.5, behavioral: 3.8, comm: 3.2, gutFeel: 3.4 },
  { name: 'Em (thieu tieng Anh)',    coding: 3.6, design: 3.2, behavioral: 3.0, comm: 2.0, gutFeel: 3.2 }
];

function singleInterviewerDecision(c) {
  return c.gutFeel &gt;= 3.5 ? 'HIRE' : 'NO-HIRE';
}

function rubricCommitteeDecision(c) {
  const scores = [c.coding, c.design, c.behavioral, c.comm];
  const avg = scores.reduce((a, b) =&gt; a + b, 0) / scores.length;
  const minScore = Math.min(...scores);
  <span class="tok-comment">// Qua khi trung binh &gt;= 3.0 VA khong truc nao duoi 2.5 (khong bi diem liet)</span>
  if (avg &gt;= 3.0 &amp;&amp; minScore &gt;= 2.5) {
    return 'HIRE (avg=' + avg.toFixed(2) + ', min=' + minScore.toFixed(1) + ')';
  }
  const reason = minScore &lt; 2.5 ? 'diem liet &lt; 2.5' : 'avg &lt; 3.0';
  return 'NO-HIRE (avg=' + avg.toFixed(2) + ', ' + reason + ')';
}

console.log('Ung vien                  | 1 nguoi (cam tinh) | Hoi dong 4 vong doc lap');
console.log('--------------------------+--------------------+--------------------------------------');
for (const c of candidates) {
  const col1 = c.name.padEnd(25);
  const col2 = singleInterviewerDecision(c).padEnd(18);
  const col3 = rubricCommitteeDecision(c);
  console.log(col1 + ' | ' + col2 + ' | ' + col3);
}</code></pre>
<div class="out">Ung vien                  | 1 nguoi (cam tinh) | Hoi dong 4 vong doc lap
--------------------------+--------------------+--------------------------------------
An (chi cay algo)         | HIRE               | NO-HIRE (avg=2.38, diem liet &lt; 2.5)
Binh (deu, 1 loi nho)     | NO-HIRE            | HIRE (avg=3.38, min=3.0)
Chi (noi hay, code yeu)   | HIRE               | NO-HIRE (avg=3.02, diem liet &lt; 2.5)
Dung (vung ca 4 truc)     | NO-HIRE            | HIRE (avg=3.50, min=3.2)
Em (thieu tieng Anh)      | NO-HIRE            | NO-HIRE (avg=2.95, diem liet &lt; 2.5)</div>
<p><em>(Output thật đo trên máy soạn: macOS arm64, Node v26.8.1.)</em> Nhìn kỹ hai dòng quan trọng nhất trong bảng trên, vì chúng giải thích gần như toàn bộ triết lý của khoá này:</p>
<ul>
  <li><strong>An</strong> (chỉ cày thuật toán, bỏ behavioral) và <strong>Chi</strong> (nói chuyện rất cuốn nhưng code yếu) đều có thể qua một buổi phỏng vấn cảm tính nếu gặp đúng sở trường. Nhưng trước hội đồng bốn vòng độc lập, một trục bị điểm liệt kéo cả hồ sơ xuống NO-HIRE.</li>
  <li><strong>Bình</strong> mắc một lỗi nhỏ ở vòng coding (3.0 thay vì 4.0) nhưng các trục thiết kế, hành vi và giao tiếp đều vững — và vẫn đỗ. Trong thang chấm chung, <strong>thói quen kỹ thuật đều đặn, không lỗ hổng chết người thắng hoàn toàn kiểu "đánh cược một môn"</strong>.</li>
</ul>

<h3>2. Bar cao nhưng có quy trình học được — nhìn tận mắt qua bài coding chạy thật bằng Python &amp; JavaScript</h3>
<p>Nhiều bạn nghe tới "bar" (ngưỡng chuẩn tuyển dụng) của big tech là nghĩ ngay phải là cao thủ thi học sinh giỏi quốc tế mới qua nổi. Không phải vậy. Bar cao nghĩa là họ kiểm tra xem quy trình làm việc của bạn có đứng vững dưới đồng hồ 35–45 phút hay không: bạn có hỏi làm rõ đề trước khi gõ không? Bạn có chọn độ phức tạp hợp lý thay vì vét cạn không? Bạn có tự thử <strong>test case biên</strong> (edge cases — giống thử ổ khoá bằng cả chìa sai lẫn chìa gãy) không? Và bạn có <strong>nghĩ thành tiếng</strong> (vừa giải toán vừa giảng cho bạn cùng bàn) không?</p>
<p>Thử ngay một bài nhỏ gắn với dự án LabFlow của chúng ta: <em>cho danh sách các khung giờ đặt phòng lab <code>[start, end]</code>, kiểm tra xem có hai lịch nào bị chồng lấn nhau không</em>. Ứng viên vội vàng sẽ viết ngay hai vòng lặp lồng nhau rồi chạy thử đúng một ví dụ. Ứng viên đã luyện đúng quy trình sẽ dừng lại hỏi làm rõ trước: "Nếu lịch một kết thúc lúc 10 giờ và lịch hai bắt đầu lúc 10 giờ, tức <code>[9, 10]</code> và <code>[10, 11]</code>, thì có tính là trùng không?" — nhận xác nhận quy ước nửa mở <code>[start, end)</code>, sắp xếp <code>O(n log n)</code>, tự viết 6 test biên rồi đo hiệu năng trên dữ liệu lớn. Chạy thật bản Python trước:</p>
<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-0-8-bat-dau-tai-day/03-mini-coding-check.py</span>
<span class="tok-comment"># Bai mau phong van: kiem tra xem co 2 lich dat phong LabFlow bi chong lan khong.</span>
<span class="tok-comment"># Gia dinh sau khi lam ro: [start, end) nua mo =&gt; [9, 10] va [10, 11] KHONG chong lan.</span>
import random
import time

def has_overlap(intervals: list[tuple[int, int]]) -&gt; bool:
    if len(intervals) &lt; 2:
        return False
    ordered = sorted(intervals, key=lambda x: (x[0], x[1]))
    for i in range(1, len(ordered)):
        prev_end = ordered[i - 1][1]
        curr_start = ordered[i][0]
        if curr_start &lt; prev_end:
            return True
    return False

<span class="tok-comment"># 1. Bo test gom cac ca bien (edge cases)</span>
tests = [
    ([], False),
    ([(9, 10)], False),
    ([(9, 10), (10, 11)], False),          <span class="tok-comment"># cham bien: khong chong lan</span>
    ([(10, 12), (9, 11)], True),           <span class="tok-comment"># chua sap xep va co chong lan</span>
    ([(9, 12), (10, 11)], True),           <span class="tok-comment"># mot lich nam tron trong lich kia</span>
    ([(14, 15), (9, 10), (11, 13)], False) <span class="tok-comment"># nhieu lich roi nhau</span>
]
passed = 0
for data, expected in tests:
    got = has_overlap(data)
    assert got == expected, f'Failed on {data}: got {got}, expected {expected}'
    passed += 1
print(f'OK {passed}/{len(tests)} edge-case tests passed')

<span class="tok-comment"># 2. Do thoi gian tren 100.000 lich dat phong tu sinh (seed co dinh)</span>
random.seed(42)
n = 100_000
big_data = [(i * 10, i * 10 + 5) for i in range(n)]
random.shuffle(big_data)

t0 = time.perf_counter()
res = has_overlap(big_data)
elapsed_ms = (time.perf_counter() - t0) * 1000
print(f'N={n} shuffled intervals -&gt; overlap={res} in {elapsed_ms:.2f} ms')</code></pre>
<div class="out">OK 6/6 edge-case tests passed
N=100000 shuffled intervals -&gt; overlap=False in 65.52 ms</div>

<p>Nếu bạn mạnh JavaScript hơn (nhiều công ty công nghệ chấp nhận cả Python lẫn JavaScript trong vòng coding), đây là đúng thuật toán và bộ test biên đó bằng JavaScript chạy trên Node.js:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/pvbt-0-8-bat-dau-tai-day/04-mini-coding-check.mjs</span>
<span class="tok-comment">// Cung bai toan kiem tra trung lich LabFlow bang JavaScript (Node.js)</span>
<span class="tok-comment">// Quy uoc nua mo [start, end): [9, 10] va [10, 11] KHONG chong lan.</span>
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

function hasOverlap(intervals) {
  if (intervals.length &lt; 2) return false;
  const ordered = intervals.slice().sort((a, b) =&gt; a[0] - b[0] || a[1] - b[1]);
  for (let i = 1; i &lt; ordered.length; i++) {
    if (ordered[i][0] &lt; ordered[i - 1][1]) {
      return true;
    }
  }
  return false;
}

const tests = [
  [[], false],
  [[[9, 10]], false],
  [[[9, 10], [10, 11]], false],
  [[[10, 12], [9, 11]], true],
  [[[9, 12], [10, 11]], true],
  [[[14, 15], [9, 10], [11, 13]], false]
];

let passed = 0;
for (const [data, expected] of tests) {
  assert.equal(hasOverlap(data), expected);
  passed++;
}
console.log('OK ' + passed + '/' + tests.length + ' edge-case tests passed');

<span class="tok-comment">// Sinh 100.000 khoang khong chong lan va xao tron co seed co dinh (LCG don gian)</span>
const n = 100000;
const bigData = [];
for (let i = 0; i &lt; n; i++) bigData.push([i * 10, i * 10 + 5]);
let seed = 42;
for (let i = n - 1; i &gt; 0; i--) {
  seed = (seed * 1664525 + 1013904223) &gt;&gt;&gt; 0;
  const j = seed % (i + 1);
  const tmp = bigData[i];
  bigData[i] = bigData[j];
  bigData[j] = tmp;
}

const t0 = performance.now();
const res = hasOverlap(bigData);
const elapsedMs = performance.now() - t0;
console.log('N=' + n + ' shuffled intervals -&gt; overlap=' + res + ' in ' + elapsedMs.toFixed(2) + ' ms');</code></pre>
<div class="out">OK 6/6 edge-case tests passed
N=100000 shuffled intervals -&gt; overlap=false in 33.07 ms</div>
<p><em>(Đo trên máy soạn: macOS arm64, Python 3.14.6 và Node v26.8.1, một lần chạy — máy bạn sẽ cho thời gian khác.)</em> Để ý hai chi tiết nhỏ nhưng ghi điểm rất mạnh với người chấm: ở JavaScript, <code>intervals.slice().sort(...)</code> tạo bản sao trước khi sắp xếp để không làm biến đổi mảng gốc của người gọi, còn hàm so sánh <code>(a, b) =&gt; a[0] - b[0] || a[1] - b[1]</code> tránh cái bẫy sắp xếp theo chuỗi chữ cái mặc định của JS. Xuyên suốt Chương 2 và 3, bạn sẽ luyện đều các phiên bấm giờ như vậy trên mục Code Lab của trang web (<code>/codelab</code>) kết hợp với <a href="/courses/dsa-interview">Coding Interview Prep</a>.</p>

<h3>3. Bậc thang sự nghiệp thực tế: Công ty outsourcing → công ty sản phẩm VN → Shopee/Grab → big tech</h3>
<p>Hãy coi hành trình tới big tech như <strong>leo núi qua từng trạm nghỉ (base camp)</strong> chứ không phải nhảy một phát từ chân núi lên đỉnh. Mỗi bậc thang tạo ra bằng chứng thật (sự cố sản phẩm đã xử lý, tính năng chạy thực tế cho người dùng, làm việc bằng tiếng Anh với đồng đội nước ngoài) để mở khoá vòng lọc hồ sơ và vòng behavioral của bậc tiếp theo.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 1 — Thực tập OJT &amp; công việc đầu tiên ở công ty outsourcing</div><div class="lz-nsub">Bạn mang vào: nền Node.js/Java/Linux/Docker vững cùng một hai dự án tự làm (ví dụ của Minh: notes.example, TaskHub, đồ án LabFlow). Bạn tích luỹ được: nhịp giao việc thật, dự án khách hàng nước ngoài, thói quen làm việc bằng tiếng Anh/Nhật và thành tích đo được (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Bài 10.1</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 2 — Công ty sản phẩm Việt Nam</div><div class="lz-nsub">Bước chuyển từ làm theo ticket gia công sang làm chủ một sản phẩm sống lâu dài: theo dõi tải thật, tối ưu độ trễ, đánh đổi kiến trúc và viết báo cáo sau sự cố chứng minh tinh thần làm chủ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 3 — Công ty công nghệ khu vực (Shopee, Grab)</div><div class="lz-nsub">Có văn phòng kỹ thuật tại Việt Nam và Singapore, lưu lượng lớn, vòng tuyển coding và system design gần với chuẩn quốc tế — trạm trung chuyển cực kỳ thực tế trước hoặc song song với việc nộp big tech (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-5-khu-vuc">Bài 1.5</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 4 — Big tech toàn cầu (Amazon/AWS, Google, Microsoft, Apple, NVIDIA, Meta)</div><div class="lz-nsub">Chuỗi vòng chấm chuẩn hoá đầy đủ (coding, system design/NALSD, SRE hoặc ML/AI, behavioral sâu), giao tiếp tiếng Anh vững dưới áp lực, và offer tổng đãi ngộ kèm cổ phiếu hoặc chuyển vùng (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-3-big-tech">Bài 10.3</a>).</div></div></div>
</div>

<p>Làm sao đo mình đang đứng đâu trên bậc thang đó mà không đoán mò? Bắt đầu bằng phép trừ cực kỳ đời thường trước khi viết code. Giả sử bạn tự chấm mình từ 1 tới 10 trên năm trục — <code>Coding (timed)</code> (coding có giờ), <code>System Design</code>, <code>Real Projects</code> (dự án/vận hành thật), <code>Behavioral</code> và <code>English</code> — rồi so từng trục với mức mục tiêu giả định của từng bậc. Quy tắc thực tế: trục nào bạn đã vượt chuẩn thì phần thiếu bằng 0 (không lấy điểm dư ở dự án để bù cho tiếng Anh đang thiếu). Viết gọn bằng ký hiệu:</p>
<p><code>gap<sub>i</sub> = max(0, target<sub>i</sub> − current<sub>i</sub>)</code> và <code>Tổng gap = Σ gap<sub>i</sub></code> (trong đó <code>i</code> chạy qua 5 trục, <code>target<sub>i</sub></code> là mức mục tiêu của bậc, còn <code>current<sub>i</sub></code> là điểm hiện tại của bạn).</p>
<p>Tính tay một ví dụ nhỏ trước cho chắc. Với hồ sơ mẫu của sinh viên sắp OJT <code>[4.0, 3.0, 6.0, 4.0, 4.0]</code> so với mục tiêu giả định của Bậc 1 là <code>[4.5, 3.0, 5.5, 5.0, 5.0]</code>:</p>
<ul>
  <li>Lấy mục tiêu trừ hiện tại từng trục: <code>[4.5−4.0, 3.0−3.0, 5.5−6.0, 5.0−4.0, 5.0−4.0] = [0.5, 0.0, −0.5, 1.0, 1.0]</code>.</li>
  <li>Đổi số âm về 0 (dự án thật đã vượt chuẩn 5.5 nên thiếu 0): <code>[0.5, 0.0, 0.0, 1.0, 1.0]</code>.</li>
  <li>Cộng lại ra tổng khoảng trống: <code>0.5 + 0 + 0 + 1.0 + 1.0 = 2.5</code>.</li>
</ul>
<p>Giờ chạy đúng phép tính đó trên cả bốn bậc bằng Python và <code>numpy</code> để thấy biểu đồ khoảng trống hiện ra ngay trên terminal (nếu môi trường Python của bạn chưa cài <code>numpy</code>, hãy tạo <code>.venv</code> và chạy <code>pip install numpy</code> — xem chi tiết ở Bước 1 phần Thực hành bên dưới; mức mục tiêu là số giả định để học cách lập kế hoạch, không phải điểm sàn chính thức của hãng nào):</p>
<pre><code class="language-python"><span class="tok-comment"># chay/pvbt-0-8-bat-dau-tai-day/02-ladder-planner.py</span>
<span class="tok-comment"># Do khoang trong (gap) tu diem tu cham hien tai toi 4 bac thang su nghiep</span>
<span class="tok-comment"># (Nguong muc tieu la so GIA DINH de minh hoa cach lap ke hoach, khong phai quy dinh cua hang)</span>
import numpy as np

np.set_printoptions(precision=2, suppress=True)

axes = ['Coding (timed)', 'System Design', 'Real Projects', 'Behavioral', 'English']
<span class="tok-comment"># Ho so mau cua sinh vien sap OJT (thang 1..10, gia dinh)</span>
current = np.array([4.0, 3.0, 6.0, 4.0, 4.0], dtype=float)

targets = {
    'Bac 1: Intern outsourcing': np.array([4.5, 3.0, 5.5, 5.0, 5.0]),
    'Bac 2: Product VN (Junior)': np.array([6.0, 5.0, 6.5, 6.0, 5.5]),
    'Bac 3: Shopee / Grab (Mid)': np.array([7.5, 7.0, 7.5, 7.5, 7.5]),
    'Bac 4: Big Tech (Global)  ': np.array([8.5, 8.0, 8.0, 8.5, 8.5]),
}

print('Ho so hien tai:', dict(zip(axes, current.tolist())))
print('')
print('Bac thang                   | Tong gap | Truc thieu nhieu nhat   | Bieu do gap')
print('----------------------------+----------+-------------------------+--------------------')
for label, target in targets.items():
    <span class="tok-comment"># Chi tinh phan con thieu: max(0, muc_tieu - hien_tai)</span>
    gap = np.maximum(0.0, target - current)
    total_gap = float(np.sum(gap))
    worst_idx = int(np.argmax(gap))
    worst_text = axes[worst_idx] + ' (-' + f'{gap[worst_idx]:.1f}' + ')'
    bar = '#' * int(round(total_gap))
    print(f'{label} | {total_gap:8.1f} | {worst_text:23s} | {bar}')</code></pre>
<div class="out">Ho so hien tai: {'Coding (timed)': 4.0, 'System Design': 3.0, 'Real Projects': 6.0, 'Behavioral': 4.0, 'English': 4.0}

Bac thang                   | Tong gap | Truc thieu nhieu nhat   | Bieu do gap
----------------------------+----------+-------------------------+--------------------
Bac 1: Intern outsourcing |      2.5 | Behavioral (-1.0)       | ##
Bac 2: Product VN (Junior) |      8.0 | Coding (timed) (-2.0)   | ########
Bac 3: Shopee / Grab (Mid) |     16.0 | System Design (-4.0)    | ################
Bac 4: Big Tech (Global)   |     20.5 | System Design (-5.0)    | ####################</div>
<p><em>(Output thật chạy trên máy soạn: macOS arm64, Python 3.14.6, numpy 2.5.2.)</em> Nhìn dãy dấu <code>#</code> đó, một mục tiêu mơ hồ ("sau này vào Google") lập tức biến thành việc làm được: trước mắt lấp 2,5 điểm cho Bậc 1 để đỗ OJT vững vàng, rồi dùng trải nghiệm đi làm thật để lấp dần Bậc 2 và Bậc 3, thay vì cố nuốt 20,5 điểm trong một kỳ học rồi bỏ cuộc giữa chừng.</p>

<div class="callout warn"><p><strong>Nếu… thì sao? Nếu bạn bỏ qua bậc thang và nộp thẳng vị trí chính thức ở big tech ngay khi còn năm 3 chưa có dự án sâu?</strong> Nộp vào đúng mùa tuyển thực tập sinh viên (university internship) trên trang chính thức là việc hoàn toàn nên thử khi bạn đủ điều kiện (Bài 1.7), vì vòng intern có thang chấm riêng cho sinh viên. Nhưng nộp đại vào vị trí toàn thời gian hoặc mid-level khi chưa tích luỹ bằng chứng thường chỉ nhận email từ chối tự động hoặc trượt vòng sơ khảo kèm thời gian chờ nộp lại theo chính sách từng hãng — vừa mất tự tin vừa không học được gì nhiều. Leo từng bậc biến chính năm đi làm được trả lương thành phòng luyện cho bậc kế tiếp.</p></div>

<h3>4. Chỉ tin trang tuyển dụng chính thức — các tổ chức lớn áp dụng ra sao, và bài học từ sự cố thật</h3>
<p>Trên diễn đàn và mạng xã hội đầy rẫy lời truyền miệng chắc như đinh đóng cột: "hãng X luôn hỏi 2 bài quy hoạch động hard", "hãng Y lương mặc định là Z", "trượt một lần là bị cấm thi hai năm". Phần lớn những bài viết đó đã lỗi thời, chỉ đúng cho một đội cũ, hoặc là tin đồn. Xuyên suốt khoá này, <strong>mọi thông tin về quy trình tuyển, chương trình sinh viên, văn hoá kỹ thuật và visa làm việc ở nước ngoài CHỈ lấy từ trang tuyển dụng chính thức của hãng, tài liệu kỹ thuật chính thống và cổng thông tin chính phủ</strong>. Những trang tổng hợp như <code>levels.fyi</code> chỉ là dữ liệu do người dùng tự khai, không phải nguồn chính thức; mức lương cụ thể đổi liên tục nên Chương 9 chỉ dạy cách đọc cơ cấu offer bằng số giả định có ghi chú rõ ràng.</p>

<table>
  <thead>
    <tr><th>Công ty / Nhóm</th><th>Trang chính thức nói gì (mở link cuối bài để đọc nguyên văn)</th><th>Học kỹ ở đâu trong khoá</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Amazon &amp; AWS</strong></td><td><code>amazon.jobs</code> (How we hire, Interviewing at Amazon, SDE II interview prep, Leadership Principles). Nhấn mạnh việc đánh giá theo Leadership Principles xuyên suốt các vòng và cơ chế giữ chuẩn độc lập. Hãy mở thẳng trang chính thức để đọc đúng nguyên văn từng Leadership Principle.</td><td><a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-2-amazon">Bài 1.2</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-2-leadership-principles">Bài 7.2</a></td></tr>
    <tr><td><strong>Google</strong></td><td><code>google.com/about/careers/applications/how-we-hire/</code> &amp; <code>students/</code>. Công bố cách chấm có cấu trúc theo nhiều tiêu chí, xem xét độc lập qua hội đồng tuyển dụng, ghép đội sau khi qua, cùng bộ sách SRE miễn phí trên <code>sre.google</code>.</td><td><a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-3-google">Bài 1.3</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-3-nalsd">Bài 5.3</a></td></tr>
    <tr><td><strong>Microsoft, Apple, NVIDIA, Meta</strong></td><td>Cổng tuyển dụng chính thức từng hãng: Microsoft hiring tips/process, trang tuyển dụng theo đội của Apple, NVIDIA university recruiting, hướng dẫn chuẩn bị onsite SWE của Meta.</td><td><a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-4-microsoft-apple-nvidia">Bài 1.4</a></td></tr>
    <tr><td><strong>Shopee &amp; Grab</strong></td><td><code>careers.shopee.sg</code>, <code>careers.shopee.vn</code>, <code>grab.careers</code>. Các công ty sản phẩm khu vực có văn phòng kỹ thuật tại Việt Nam và Singapore; bước đệm thực tế sát chuẩn quốc tế.</td><td><a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-5-khu-vuc">Bài 1.5</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-2-san-pham">Bài 10.2</a></td></tr>
  </tbody>
</table>

<p>Vì sao các hãng lớn lại coi trọng kỷ luật kỹ thuật, kiểm chứng độc lập và văn hoá báo cáo sau sự cố tới vậy? Hãy nhìn một sự cố thật được chính công ty công bố công khai: <strong>sự cố mất dữ liệu của GitLab.com ngày 31/01/2017</strong> (postmortem chính thức trên <code>about.gitlab.com</code>). Trong lúc xử lý sự cố tải cao và trễ đồng bộ cơ sở dữ liệu, một kỹ sư chạy nhầm lệnh xoá thư mục dữ liệu trên máy chủ PostgreSQL chính thay vì bản sao, rồi cả đội mới phát hiện nhiều cơ chế sao lưu đã âm thầm hỏng từ trước. Thay vì đổ lỗi và trừng phạt cá nhân, GitLab công bố bản <em>postmortem không đổ lỗi</em> minh bạch toàn bộ mốc thời gian, nguyên nhân gốc và loạt chốt phòng vệ kỹ thuật (kiểm tra phục hồi sao lưu định kỳ, tách biệt thao tác nguy hiểm). Chính tư duy "giảm thiệt hại trước, điều tra sự thật, sửa quy trình thay vì đổ lỗi" đó là thứ vòng SRE và vòng behavioral big tech dò tìm ở ứng viên.</p>

<div class="note-ct"><p><strong>Ví dụ từ hệ thống của Minh:</strong> Bạn không cần hàng triệu người dùng để có câu chuyện thuyết phục. Ngày <strong>10/03/2026</strong>, dựng ảnh backend của notes.example bằng nhầm Dockerfile (nền Alpine/musl trong khi Prisma engine cần glibc) làm build xanh, đẩy xanh, tráo container xanh nhưng backend khởi động lại vô tận, khiến <strong>API chết 502 khoảng bảy phút</strong>. Trước đó ngày <strong>23/01/2026</strong>, hai quy trình deploy tự chạy khi push lên <code>main</code> đua nhau làm feed trả lỗi 500. Nếu bạn từng gặp chuyện như vậy, kể lại đúng sự thật cùng chốt chặn đã thêm (chốt kiểm trước khi đẩy ảnh, một script deploy tay duy nhất) chính là chất liệu chuẩn cho Chương 5 và Chương 7 mà không cần bịa một con số người dùng nào.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — gian lận trong bài test online và sập bẫy tin tuyển dụng giả mạo big tech.</strong> Có hai rủi ro rất thật mà ứng viên hay vướng. Thứ nhất, dùng công cụ AI đọc màn hình lén, chép bài trong lúc làm OA có giám sát (proctoring trên HackerRank/CodeSignal) hoặc nhờ người thi hộ: nền tảng ghi nhận dấu hiệu bất thường và ngay vòng trực tiếp kế tiếp, người phỏng vấn sẽ hỏi bạn giải thích từng dòng rồi mở rộng đề — gian lận lộ ngay tại chỗ và có thể khiến hồ sơ bị loại vĩnh viễn. Hãy dùng AI trung thực lúc <em>tự luyện</em> (nhờ AI đóng vai người phỏng vấn hỏi xoáy, nhận xét code bạn đã tự viết xong, sửa câu tiếng Anh), tuyệt đối không gian lận lúc thi. Thứ hai, kẻ xấu thường mạo danh recruiter của hãng lớn từ tên miền lạ, gửi tệp thực thi chứa mã độc dưới danh nghĩa "bài test kỹ thuật" hoặc đòi "phí hồ sơ/visa". Luôn kiểm tra tên miền chính thức, chỉ nộp qua cổng <code>careers.*</code> chính thống, không đóng bất kỳ khoản phí tuyển dụng nào và không chạy tệp lạ ngoài môi trường cô lập.</p></div>

<h3>5. Học xong làm được gì, vị trí việc làm nào và khoá này nối với các khoá khác trên web ra sao?</h3>
<p>Học xong khoá này, bạn không chỉ "biết chuyện về big tech" mà đã trực tiếp thực hành đầy đủ từng dạng vòng và hoàn thiện bộ hồ sơ cho những nhóm vị trí có thật trên trang tuyển dụng chính thức của Shopee, Grab, Amazon/AWS, Google, Microsoft, Apple, NVIDIA và Meta:</p>
<ul>
  <li><strong>Software Development Engineer / Software Engineer (SDE / SWE):</strong> Intern → New Grad → SDE II (coding dưới áp lực giờ, system design, behavioral).</li>
  <li><strong>Site Reliability Engineer (SRE) / DevOps / Production Engineer:</strong> gỡ lỗi Linux/mạng trực tiếp, NALSD có con số, xử lý sự cố on-call, viết postmortem không đổ lỗi.</li>
  <li><strong>Vị trí kỹ thuật ở nhà cung cấp cloud (AWS, Microsoft):</strong> Cloud Support Engineer, Solutions Architect, Technical Account Manager (mạng, Linux, kiến trúc cloud, tình huống khách hàng).</li>
  <li><strong>Machine Learning / AI Engineer (hướng sản phẩm):</strong> nền tảng ML, thiết kế hệ thống ML, thiết kế ứng dụng LLM (RAG, agent, đánh giá, trần chi phí, an toàn) và vòng coding ML/numpy.</li>
</ul>

<table>
  <thead>
    <tr><th>Loại vòng phỏng vấn</th><th>Tín hiệu chính được chấm</th><th>Kiểu câu hỏi đặc trưng</th><th>Chương trong khoá</th></tr>
  </thead>
  <tbody>
    <tr><td>Online Assessment (OA) &amp; Coding có giờ</td><td>Hỏi làm rõ biên, độ phức tạp, code sạch không lỗi, tự viết test biên</td><td>Thuật toán medium/hard (hai bài trong một vòng, hoặc truy vấn đoạn/đồ thị/DP/đồng thời)</td><td>Chương 2 &amp; 3</td></tr>
    <tr><td>System Design &amp; Thiết kế mức thấp</td><td>Yêu cầu, ước lượng nhanh, API/dữ liệu, đào sâu nút thắt, đánh đổi</td><td>Rate limiter, dịch vụ thông báo, hệ đặt phòng (LabFlow), thiết kế lớp OOP</td><td>Chương 4</td></tr>
    <tr><td>Vòng DevOps / SRE</td><td>Gỡ lỗi theo giả thuyết, tính năng lực hệ thống (NALSD), xử lý sự cố, postmortem</td><td>Server chậm / 502 / DNS bí ẩn, dự toán máy &amp; băng thông, tình huống trực on-call</td><td>Chương 5</td></tr>
    <tr><td>Vòng ML / AI Engineer</td><td>Bias–variance, rò rỉ dữ liệu, chỉ số offline vs online, chi phí &amp; an toàn LLM</td><td>Thiết kế xếp hạng/gian lận, cổng LLM nhiều nhà cung cấp &amp; trần chi phí, cài thuật toán bằng numpy</td><td>Chương 6</td></tr>
    <tr><td>Behavioral &amp; Tiếng Anh</td><td>Làm chủ công việc, phạm vi ảnh hưởng, rút bài học thật, nói tiếng Anh rõ dưới áp lực</td><td>Câu hỏi đào sâu năm tầng gắn với Leadership Principles hoặc văn hoá từng hãng</td><td>Chương 7 &amp; 8</td></tr>
    <tr><td>Offer, Ra nước ngoài &amp; Bậc thang</td><td>Đọc tổng đãi ngộ (lương + thưởng + cổ phiếu RSU), thương lượng lịch sự, lộ trình dài hạn</td><td>So sánh offer theo lịch vest, tra cổng visa chính phủ chính thức</td><td>Chương 9 &amp; 10</td></tr>
  </tbody>
</table>

<p>Dưới đây là bản đồ vị trí của khoá <code>phong-van-big-tech</code> so với các khoá đã học trước, học song song và các nhánh chuyên sâu học sau trên trang web:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Nền tảng cần trước (Đã soạn xong)</span><span class="lz-v"><a href="/courses/interview-prep">IT Interview Prep</a> (CV, STAR, quy trình VN) · <a href="/courses/dsa-interview">Coding Interview Prep</a> (mẫu thuật toán) · <a href="/courses/system-design">System Design</a> · <a href="/courses/tieng-anh-ky-thuat-di-lam">Tiếng Anh kỹ thuật đi làm</a> · bộ kỹ năng thực chiến (<a href="/courses/nodejs">Node.js</a>, <a href="/courses/postgresql">PostgreSQL</a>, <a href="/courses/docker">Docker</a>, <a href="/courses/deploy-vps">Deploy VPS</a>, <a href="/courses/linux-bash">Linux &amp; Bash</a>, <a href="/courses/observability-monitoring">Observability</a>, <a href="/courses/llm-apps">LLM Apps</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Học kèm rất có lợi (Đã có trên web)</span><span class="lz-v"><a href="/courses/agile-teamwork">Software Teamwork</a> (quy trình đội, postmortem, làm việc với khách hàng) · <a href="/courses/nang-cap-ban-than">Nâng cấp bản thân</a> (tự tin, dám nói, kỷ luật) · <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a> (phần mở đầu đã có; các chương vận hành chuyên sâu đang hoàn thiện).</span></div>
  <div class="lz-layer"><span class="lz-k">Khoá này (Phỏng vấn Big Tech &amp; Khu vực)</span><span class="lz-v">Quy trình chính thức từng hãng, vòng coding có giờ và thang chấm tín hiệu, system design new grad/mid, vòng SRE/NALSD, vòng ML/AI, kho câu chuyện behavioral, tiếng Anh phỏng vấn, đọc offer cổ phiếu và năm buổi mock có chấm điểm.</span></div>
  <div class="lz-layer"><span class="lz-k">Nhánh đào sâu (Sẽ học kỹ ở khoá đang soạn)</span><span class="lz-v">Bạn sẽ học kỹ thêm ở các khoá đang soạn: <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>, <a href="/courses/python">Python for Backend &amp; AI</a>, <a href="/courses/machine-learning">Machine Learning Fundamentals</a>, <a href="/courses/mlops-llmops">MLOps &amp; LLMOps</a>, <a href="/courses/rag-vector-search">RAG &amp; Vector Search</a> và <a href="/courses/ai-agents">AI Agents</a>.</span></div>
</div>
<p>Bạn cũng có thể ghép khoá này với các lộ trình nghề nghiệp có sẵn trên web theo hướng bạn chọn: <a href="/roadmap/backend">Backend</a>, <a href="/roadmap/devops">DevOps</a>, <a href="/roadmap/ai-engineer">AI Engineer</a>, <a href="/roadmap/dsa">DSA</a> và <a href="/roadmap/system-design">System Design</a>.</p>

<h3>6. Dự án xuyên suốt khoá: "Bộ hồ sơ Big Tech của bạn"</h3>
<p>Đọc lý thuyết về phỏng vấn sẽ không giúp bạn qua vòng phỏng vấn. Mỗi chương của khoá kết thúc bằng một bài lab và một <strong>Mốc dự án (🛠)</strong> lắp ghép dần thành sản phẩm hoàn chỉnh ở Chương 12 — <strong>Bộ hồ sơ Big Tech của bạn và năm buổi phỏng vấn thử có chấm điểm</strong>:</p>
<ul>
  <li><strong>Mốc 0–1 (Mục 0 &amp; Chương 1):</strong> Phiếu tự đánh giá trung thực + danh sách công ty theo bậc + bản đồ quy trình tuyển chính thức của 3 công ty mục tiêu.</li>
  <li><strong>Mốc 2–3 (Chương 2 &amp; 3):</strong> Sổ lỗi coding + lịch luyện có giờ 4 tuần trên Code Lab + bộ lời giải dạng khó.</li>
  <li><strong>Mốc 4–6 (Chương 4, 5 &amp; 6):</strong> 3 bản system design có ước lượng · bộ kịch bản gỡ lỗi SRE + một postmortem thật · (nếu theo AI) một ML system design + một thiết kế ứng dụng LLM (cổng, đánh giá, trần chi phí).</li>
  <li><strong>Mốc 7–10 (Chương 7–10):</strong> Kho 12 câu chuyện behavioral × Leadership Principles · bản ghi âm tiếng Anh · bảng so sánh offer giả định · lộ trình bậc thang 2–5 năm.</li>
  <li><strong>Mốc 11–12 (Chương 11 &amp; 12):</strong> Bốn buổi mô phỏng từng vòng, rồi hoàn thiện CV tiếng Anh may đo cho ba công ty mục tiêu, portfolio, kho chuyện và <strong>năm buổi mock có chấm điểm</strong> dẫn sang kế hoạch nộp đơn 90 ngày (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-1-ho-so">Bài 12.1</a>).</li>
</ul>

<p>Hãy chọn một trong năm biến thể đề tài dưới đây (hoặc tự ghép theo mục tiêu riêng) để mọi mốc dự án bám sát đúng con đường của bạn:</p>
<table>
  <thead>
    <tr><th>Biến thể</th><th>Vị trí &amp; bậc thang mục tiêu</th><th>Dự án thật làm điểm tựa</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Nhánh A — Backend / Fullstack New Grad</strong></td><td>Công ty outsourcing → Công ty sản phẩm VN → Shopee / Grab → SDE I/II ở Amazon hoặc Google</td><td>API đặt phòng LabFlow + hệ thống Express/PostgreSQL/Redis của notes.example</td></tr>
    <tr><td><strong>Nhánh B — DevOps / SRE / Cloud</strong></td><td>Intern DevOps ở công ty outsourcing → SRE khu vực → AWS Cloud Support / Google SRE</td><td>Pipeline VPS + Docker + nginx của notes.example &amp; bộ postmortem sự cố mẫu</td></tr>
    <tr><td><strong>Nhánh C — AI / ML Engineer (Sản phẩm)</strong></td><td>Intern Backend/AI → AI Engineer sản phẩm → ML/AI Engineer khu vực hoặc toàn cầu</td><td>Cổng LLM nhiều nhà cung cấp &amp; trần chi phí của notes.example + agent TaskHub + trợ lý AI LabFlow</td></tr>
    <tr><td><strong>Nhánh D — Remote / Ra nước ngoài</strong></td><td>Công ty sản phẩm VN → Kỹ sư tại Singapore / Nhật / Đức (theo cổng visa chính phủ)</td><td>Portfolio chuẩn tiếng Anh + bài viết postmortem công khai + lịch mock lệch múi giờ</td></tr>
    <tr><td><strong>Nhánh E — Tự chọn (Của riêng bạn)</strong></td><td>Tự chọn đúng vị trí, 3 công ty mục tiêu chính thức và mốc thời gian</td><td>Bất kỳ 2 dự án thật nào bạn tự xây hoặc tự vận hành có bài học kiểm chứng được</td></tr>
  </tbody>
</table>
<div class="callout ok"><p><strong>Mời bạn đăng ký đề tài dự án cuối khoá của bạn:</strong> Ngay sau khi tự chấm điểm ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-1-tu-danh-gia">Bài 0.1</a>, hãy chốt nhánh đề tài (A, B, C, D hoặc E), ghi rõ ba công ty mục tiêu và hai dự án thật làm trụ cột vào sổ học của bạn — mọi mốc dự án từ Chương 1 tới Chương 12 sẽ điền thẳng vào bộ hồ sơ đó.</p></div>

<h3>7. Ở công ty làm thế nào</h3>
<p>Biết chuyện gì xảy ra <em>sau khi</em> bạn tắt cuộc gọi phỏng vấn sẽ giúp bạn bớt lo lắng hơn rất nhiều:</p>
<ul>
  <li><strong>Phân công tín hiệu trước vòng:</strong> Đội tuyển dụng chia rõ mỗi người phỏng vấn tập trung kiểm nhóm tiêu chí nào để tránh ba người hỏi lặp cùng một câu.</li>
  <li><strong>Viết phiếu chấm độc lập:</strong> Ngay sau buổi phỏng vấn, từng kỹ sư ghi lại bằng chứng cụ thể — bạn đã hỏi làm rõ gì, tự phát hiện lỗi biên nào, giải thích đánh đổi ra sao — và gửi nhận xét trước khi xem phiếu của người khác để tránh bị thiên lệch theo ý kiến đầu tiên.</li>
  <li><strong>Tổng hợp (debrief) hoặc Hội đồng tuyển dụng:</strong> Người ra quyết định cân nhắc toàn bộ hồ sơ. Ở nhiều hãng, vòng behavioral nặng ngang vòng kỹ thuật: một ứng viên code giỏi nhưng đổ lỗi cho đồng đội hoặc bỏ qua yêu cầu người dùng vẫn có thể bị đánh trượt.</li>
  <li><strong>Ghép đội và thương lượng offer:</strong> Ở nhiều tập đoàn lớn, việc vượt chuẩn chung diễn ra trước rồi mới ghép vào đội cụ thể. Thư mời thường gồm lương cơ bản, thưởng và cổ phiếu (RSU — thưởng cổ phiếu trả góp theo lịch vest), và việc trao đổi thương lượng lịch sự dựa trên dữ liệu là hoàn toàn bình thường (Chương 9).</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / New Grad — "Vì sao bạn muốn ứng tuyển vào quy trình tuyển dụng chuẩn hoá của công ty sản phẩm/big tech, và bạn đã chuẩn bị thế nào?"</strong>
    <br /><em>Câu trả lời mẫu ngắn:</em> "Em muốn rèn mình trong môi trường có chuẩn review code cao và bài toán vận hành thật. Biết quy trình của anh/chị chấm tách biệt coding, nền tảng và làm việc nhóm, em đã luyện giải bài có giờ kèm test biên, ghi lại hai sự cố thật em xử lý trên VPS cá nhân và tập giải thích đánh đổi bằng tiếng Anh rõ ràng."
    <br /><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Kể một điểm yếu cụ thể bạn phát hiện ra lúc luyện — vì sao nó xảy ra và bạn đã sửa cách luyện ra sao?"
    <br /><em>Lỗi trả lời hay gặp:</em> Chỉ trả lời "vì công ty nổi tiếng và lương cao" mà không đưa bằng chứng chuẩn bị có hệ thống.</li>
  <li><strong>Intern / Fresher — "Khi gặp một đề coding còn điểm mơ hồ, bước đầu tiên bạn làm là gì và vì sao?"</strong>
    <br /><em>Câu trả lời mẫu ngắn:</em> "Trước khi viết code, em nhắc lại đề bằng lời của mình và hỏi các câu làm rõ trọng tâm — kích thước đầu vào, dữ liệu đã sắp xếp chưa và quy ước biên như <code>[9, 10]</code> với <code>[10, 11]</code> có tính trùng không. Làm rõ trước giúp tránh mất hai mươi phút code đúng cho một bài toán sai giả định."
    <br /><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Nếu người phỏng vấn nói 'bạn tự chọn giả định đi' thì sao?" (Trả lời: chọn giả định sạch và thực tế nhất, nói rõ thành tiếng, rồi nêu ngắn cách sửa nếu đổi sang giả định kia.)
    <br /><em>Lỗi trả lời hay gặp:</em> Im lặng lao vào code ngay từ giây đầu tiên và tự ngầm giả định trường hợp biên mà không hỏi.</li>
  <li><strong>1–2 năm kinh nghiệm (Backend / DevOps / SRE) — "Kể một sự cố thật bạn từng gây ra hoặc xử lý trên hệ thống thật — bạn đã làm gì trước và sửa quy trình gì sau đó?"</strong>
    <br /><em>Câu trả lời mẫu ngắn:</em> "Ngày 10/03/2026, khi deploy backend Express/Prisma của notes.example lên VPS, em dựng ảnh Docker bằng nhầm Dockerfile nền Alpine/musl trong khi Prisma engine cần glibc. Build và đẩy ảnh đều xanh, nhưng container khởi động lại liên tục làm API trả 502 khoảng bảy phút. Em khôi phục bản cũ trước để trả dịch vụ, sau đó thêm chốt kiểm trước khi đẩy để ảnh không khởi chạy được thì không thể lên registry."
    <br /><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Vì sao bước build ban đầu không bắt được lỗi này, và nếu đội có năm kỹ sư cùng deploy thì bạn tự động hoá thêm bước nào?"
    <br /><em>Lỗi trả lời hay gặp:</em> Giấu lỗi, đổ tại công cụ ("tại Docker lỗi"), hoặc dừng ở câu "em sửa xong rồi" mà không nói chốt phòng vệ quy trình.</li>
  <li><strong>3+ năm / Bậc trung (như SDE II) hoặc chuyển lên Senior — "Trong một buổi review thiết kế hoặc tổng hợp tuyển dụng có hai ý kiến trái chiều gay gắt, bạn giúp đội đi tới quyết định thế nào?"</strong>
    <br /><em>Câu trả lời mẫu ngắn:</em> "Em tách quan điểm cá nhân khỏi bằng chứng đo được — tiêu chí thang chấm, số đo độ trễ/chi phí, hoặc rủi ro vận hành cụ thể — viết hai phương án kèm đánh đổi ra bảng chung, rồi đề xuất một thí nghiệm nhỏ hoặc mốc chốt để cả đội thống nhất hành động và đo lại kết quả."
    <br /><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Kể một lần phương án bạn thích không được chọn — bạn đã làm gì sau khi cả đội chốt phương án kia?"
    <br /><em>Lỗi trả lời hay gặp:</em> Nói mình "chưa bao giờ tranh luận" hoặc cố thắng bằng thâm niên thay vì dữ liệu.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li>Tạo một thư mục luyện trên máy bạn và chép bốn chương trình của bài này — <code>01-rubric-simulator.mjs</code>, <code>02-ladder-planner.py</code>, <code>03-mini-coding-check.py</code> và <code>04-mini-coding-check.mjs</code> (trong thư mục bài học nằm tại <code>chay/pvbt-0-8-bat-dau-tai-day/</code>). Lưu ý <code>02-ladder-planner.py</code> dùng thư viện ngoài <code>numpy</code> — nếu chạy trực tiếp trên môi trường Python trắng chưa cài <code>numpy</code> sẽ gặp lỗi <code>ModuleNotFoundError</code>. Hãy cài <code>numpy</code> trong môi trường ảo trước: chạy <code>python3 -m venv .venv</code>, kích hoạt môi trường ảo (<code>source .venv/bin/activate</code> trên macOS/Linux hoặc <code>.venv&#92;Scripts&#92;activate</code> trên Windows) rồi chạy <code>pip install numpy</code> (hoặc nếu dùng <code>uv</code> thì chạy <code>uv init &amp;&amp; uv add numpy</code> rồi thực thi bằng <code>uv run 02-ladder-planner.py</code>). Sau đó chạy cả bốn tệp bằng <code>node</code> và <code>python3</code> (hoặc <code>python</code> trong <code>.venv</code> đang bật) để chắc chắn môi trường chạy mượt.</li>
  <li>Mở <code>02-ladder-planner.py</code>, thay mảng <code>current</code> mẫu bằng điểm tự chấm trung thực (thang 1–10) của chính bạn cho năm trục rồi chạy lại. Ghi ra trục đang thiếu nhiều nhất cho <em>bậc kế tiếp gần nhất</em> của bạn (chưa vội nhìn Bậc 4).</li>
  <li>Mở hai trang tuyển dụng chính thức trong mục Tài liệu đầy đủ bên dưới (ví dụ <code>amazon.jobs</code> How we hire và <code>careers.shopee.sg</code> hoặc <code>google.com/about/careers/applications/how-we-hire/</code>). Ghi lại hai sự thật chính thức khác với những gì bạn từng nghe truyền miệng.</li>
  <li>Sửa <code>03-mini-coding-check.py</code> (hoặc <code>04-mini-coding-check.mjs</code>) theo một quy ước biên mới sau khi làm rõ: khoảng <em>đóng</em> <code>[start, end]</code>, nghĩa là <code>[9, 10]</code> và <code>[10, 11]</code> CÓ chồng lấn nhau. Cập nhật test biên tương ứng và chạy tới khi thấy <code>OK 6/6</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn chạy xong cả bốn tệp không lỗi trên máy mình, in ra được biểu đồ gap cá nhân từ <code>02-ladder-planner.py</code>, ghi lại được hai thông tin kiểm chứng từ trang tuyển dụng chính thức, và test <code>OK 6/6</code> xanh với quy ước khoảng đóng mới.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Online Assessment — OA (bài kiểm tra trực tuyến)</span><span class="v">Bài thi coding hoặc tình huống có giới hạn thời gian, chấm máy tự động ở vòng sơ khảo trước khi gặp kỹ sư trực tiếp.</span></div>
  <div class="kv"><span class="k">Interview Loop (chuỗi vòng phỏng vấn)</span><span class="v">Tập hợp nhiều buổi phỏng vấn độc lập (coding, thiết kế, chuyên môn, hành vi) đánh giá cùng một ứng viên.</span></div>
  <div class="kv"><span class="k">Rubric (thang chấm chung)</span><span class="v">Khung tiêu chí thống nhất định nghĩa rõ từng tín hiệu và ngưỡng đạt để mọi người phỏng vấn chấm đồng đều.</span></div>
  <div class="kv"><span class="k">Bar Raiser (người giữ chuẩn độc lập)</span><span class="v">Người phỏng vấn giàu kinh nghiệm từ tổ khác (được nhắc tới trong quy trình Amazon) giúp bảo vệ chuẩn tuyển chung toàn công ty.</span></div>
  <div class="kv"><span class="k">Hiring Committee (hội đồng tuyển dụng)</span><span class="v">Nhóm xét duyệt độc lập (được công bố trong quy trình Google) tổng hợp phiếu chấm từ các vòng để đưa ra quyết định khách quan.</span></div>
  <div class="kv"><span class="k">Leveling (xếp bậc / xếp ngạch)</span><span class="v">Xác định cấp bậc kỹ sư (Intern, New Grad, SDE II…) dựa trên phạm vi ảnh hưởng và tín hiệu thể hiện trong các vòng tuyển.</span></div>
  <div class="kv"><span class="k">NALSD — Non-Abstract Large System Design (thiết kế hệ thống lớn có con số thật)</span><span class="v">Phương pháp thiết kế hệ thống của Google SRE gắn với dự toán máy chủ, bộ nhớ, băng thông và vùng lỗi thực tế.</span></div>
  <div class="kv"><span class="k">Blameless Postmortem (báo cáo sau sự cố không đổ lỗi)</span><span class="v">Buổi phân tích sau sự cố tập trung vào mốc thời gian, nguyên nhân gốc và chốt phòng vệ quy trình thay vì phạt cá nhân.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Big tech và công ty sản phẩm khu vực tuyển bằng thang chấm chung, nhiều vòng độc lập và cơ chế hội đồng/giữ chuẩn — không dựa vào cảm tính một người hay "người quen".</li>
  <li>Bar cao nhưng hoàn toàn học được vì tín hiệu chấm rõ ràng: làm rõ đề, chọn thuật toán hợp lý, tự test biên, nói thành tiếng và kể câu chuyện thật có số liệu.</li>
  <li>Đi theo bậc thang thực tế (Công ty outsourcing → công ty sản phẩm VN → Shopee/Grab → big tech) để mỗi giai đoạn tạo bằng chứng thật cho bậc tiếp theo.</li>
  <li>Chỉ tin trang tuyển dụng chính thức của hãng, tài liệu kỹ thuật chính thống (<code>sre.google</code>) và cổng visa chính phủ — không xem tin đồn diễn đàn hay trang tự khai là quy định thật.</li>
  <li>Tuyệt đối không gian lận khi thi OA và cảnh giác trước tin tuyển dụng giả mạo; dùng AI trung thực để luyện tập thay vì đối phó.</li>
  <li>Chọn nhánh dự án xuyên suốt ngay sau Bài 0.1 để mỗi mốc cuối chương lắp ghép trực tiếp vào Bộ hồ sơ Big Tech và năm buổi mock có chấm điểm ở Chương 12.</li>
</ul>

<h3>📚 Tài liệu đầy đủ</h3>
<p>Hãy đánh dấu các trang chính thức dưới đây làm nguồn gốc chuẩn xuyên suốt khoá học. Bên cạnh tài liệu chính thức của hãng, hai cuốn sách luyện tập kinh điển được nhiều kỹ sư đọc thêm là <strong>Cracking the Coding Interview</strong> (Gayle Laakmann McDowell) và <strong>System Design Interview</strong> (Alex Xu).</p>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — How we hire</span><span class="lc-sub">Trang chính thức giải thích quy trình ứng tuyển, bài đánh giá, chuỗi vòng phỏng vấn và nguyên tắc tuyển của Amazon.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Interviewing at Amazon</span><span class="lc-sub">Hướng dẫn chuẩn bị chính thức cho các vòng phỏng vấn kỹ thuật và hành vi tại Amazon.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — SDE II interview prep</span><span class="lc-sub">Tài liệu chính thức nêu rõ kỳ vọng ở cấp bậc kỹ sư phần mềm bậc trung (SDE II) tại Amazon.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/our-workplace/leadership-principles" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Amazon — Leadership Principles (nguyên văn chính thức)</span><span class="lc-sub">Luôn mở trang này để đối chiếu nguyên văn từng nguyên tắc lãnh đạo trước khi ghép câu chuyện ở Chương 7.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How we hire</span><span class="lc-sub">Trang chính thức mô tả phỏng vấn có cấu trúc, tiêu chí đánh giá và quy trình xét duyệt của Google.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/students/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Google Careers — Students</span><span class="lc-sub">Cổng chính thức cho các chương trình thực tập sinh viên và vị trí mới ra trường tại Google.</span></span>
</a>
<a class="link-card" href="https://jobs.careers.microsoft.com/global/en/hiring-process" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring process</span><span class="lc-sub">Mô tả chính thức các chặng tuyển dụng từ lúc nộp hồ sơ tới khi nhận offer của Microsoft.</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">💡</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring tips</span><span class="lc-sub">Lời khuyên chuẩn bị phỏng vấn trực tiếp từ đội ngũ tuyển dụng và kỹ sư của Microsoft.</span></span>
</a>
<a class="link-card" href="https://www.apple.com/careers/us/" target="_blank" rel="noopener">
  <span class="lc-ico">🍎</span>
  <span class="lc-body"><span class="lc-title">Apple Careers (trang chính thức)</span><span class="lc-sub">Xem trực tiếp các nhóm kỹ thuật, chương trình sinh viên và mô tả vị trí tuyển dụng tại Apple.</span></span>
</a>
<a class="link-card" href="https://www.nvidia.com/en-us/about-nvidia/careers/university-recruiting/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">NVIDIA — University Recruiting</span><span class="lc-sub">Cổng tuyển dụng sinh viên và kỹ sư mới ra trường chính thức của NVIDIA cho mảng hệ thống, GPU và AI.</span></span>
</a>
<a class="link-card" href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Meta Careers — SWE Onsite Prep</span><span class="lc-sub">Trang của Meta về buổi phỏng vấn kỹ sư phần mềm, có liên kết tới tài liệu hướng dẫn đầy đủ.</span></span>
</a>
<a class="link-card" href="https://careers.shopee.sg/" target="_blank" rel="noopener">
  <span class="lc-ico">🛒</span>
  <span class="lc-body"><span class="lc-title">Shopee Careers (Singapore &amp; Khu vực)</span><span class="lc-sub">Trang tuyển dụng chính thức của Shopee cho khối kỹ thuật khu vực (xem thêm careers.shopee.vn cho văn phòng Việt Nam).</span></span>
</a>
<a class="link-card" href="https://www.grab.careers/" target="_blank" rel="noopener">
  <span class="lc-ico">🚗</span>
  <span class="lc-body"><span class="lc-title">Grab Careers</span><span class="lc-sub">Cổng tuyển dụng chính thức của Grab cho các đội kỹ thuật phần mềm, dữ liệu và AI tại Đông Nam Á.</span></span>
</a>
<a class="link-card" href="https://sre.google/books/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Books (đọc miễn phí)</span><span class="lc-sub">Bộ sách SRE Book và SRE Workbook — gồm NALSD (thiết kế có số thật), Postmortem Culture và Being On-Call.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem sự cố cơ sở dữ liệu ngày 31/01/2017</span><span class="lc-sub">Bản postmortem công khai mẫu mực về văn hoá không đổ lỗi — tài liệu nên đọc trước vòng SRE ở Chương 5.</span></span>
</a>
<a class="link-card" href="https://support.hackerrank.com/" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">HackerRank Support</span><span class="lc-sub">Tài liệu chính thức về môi trường làm bài OA, nhập/xuất dữ liệu và quy định thi (xem thêm codesignal.com).</span></span>
</a>
<a class="link-card" href="https://www.techinterviewhandbook.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Tech Interview Handbook</span><span class="lc-sub">Cẩm nang phỏng vấn kỹ thuật mã nguồn mở, dùng kèm các trang chính thức của từng hãng.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">System Design Primer (GitHub)</span><span class="lc-sub">Kho tài liệu mã nguồn mở tổng hợp các khối xây dựng hệ thống phân tán và đánh đổi thiết kế.</span></span>
</a>
<a class="link-card" href="https://www.mom.gov.sg/passes-and-permits/employment-pass" target="_blank" rel="noopener">
  <span class="lc-ico">🛂</span>
  <span class="lc-body"><span class="lc-title">Bộ Nhân lực Singapore (MOM) — Employment Pass</span><span class="lc-sub">Cổng thông tin chính phủ chính thức về điều kiện giấy phép lao động tại Singapore (Nhật: isa.go.jp; Đức: make-it-in-germany.com).</span></span>
</a>

<div class="note-ct"><p><strong>Bài tiếp theo:</strong> <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-9-bat-dau-khi-khong-co">Bắt đầu tại đây (2/2)</a> — vì sao nhiều ứng viên giỏi vẫn trượt những vòng này (im lặng khi code, bỏ behavioral, tắc tiếng Anh khi căng thẳng) và kế hoạch theo tuần cho mốc 6–12–24 tháng.</p></div>
</div>
`,
    },
    {
      title: "Start here (2/2) — Why strong candidates fail these loops, and a realistic multi-year plan|||Bắt đầu tại đây (2/2) — Vì sao ứng viên giỏi vẫn trượt những vòng này, và kế hoạch nhiều năm thực tế",
      slug: "pvbt-0-9-bat-dau-khi-khong-co",
      type: "LESSON",
      isFreePreview: true,
      description: "Mổ xẻ ba nguyên nhân làm ứng viên giỏi vẫn trượt vòng tuyển big tech (im lặng khi code, bỏ qua behavioral, tắc tiếng Anh dưới áp lực) và dựng kế hoạch luyện 8 giờ/tuần với mốc 6–12–24 tháng.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Start here (2/2) · Why strong candidates fail &amp; multi-year plan</span>
<h2>Why strong builders still fail big-tech loops — and a multi-year plan that actually survives exam weeks</h2>
<p class="lead">In <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-8-bat-dau-tai-day">Start here (1/2)</a>, you saw how big-tech and regional-tech hiring works on independent scorecards rather than gut feel. Yet every season, developers who ship real production features still walk out with a "No Hire." This lesson dissects the three predictable leaks that sink strong candidates — staying silent while coding, neglecting behavioral depth, and freezing in English under time pressure — and gives you a realistic weekly schedule with 6-, 12-, and 24-month evidence checkpoints that fits alongside university classes and an internship.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<h3>Why "strong at building" still fails: the four-pillar scorecard</h3>
<p>In a small startup or a university project defense, one strong trait can carry you. If your demo works and your code runs, nobody deducts points because you stayed quiet for twenty minutes or gave a vague two-sentence story about teamwork. A big-tech loop works like a multi-subject entrance exam with a failing floor on every subject: independent interviewers each grade specific dimensions immediately after their session, and a hiring committee or bar-raising debrief reviews the whole packet together. Scoring top marks on raw code while leaving another dimension blank does not average out to a pass — it produces "insufficient signal" or a veto.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Problem solving &amp; code</span><span class="lz-v">Choosing a sound approach, writing clean code under 35–45 minutes, analyzing time/space complexity, and catching edge cases yourself.</span></div>
<div class="lz-layer"><span class="lz-k">2. Communication &amp; clarification</span><span class="lz-v">Asking constraints before typing, narrating trade-offs out loud, using hints smoothly, and staying clear in English when stressed.</span></div>
<div class="lz-layer"><span class="lz-k">3. Behavioral &amp; ownership</span><span class="lz-v">Real stories from your own work that survive five layers of follow-up questions about decisions, failures, conflict, and measurable results.</span></div>
<div class="lz-layer"><span class="lz-k">4. Role depth (Design / SRE / AI)</span><span class="lz-v">System design trade-offs with explicit estimates, live Linux/network troubleshooting, or ML/LLM design and evaluation — depending on your target track.</span></div>
</div>

<p>To make that failure mode concrete, run the hypothetical four-round rubric simulator below on your machine (<code>node chay/pvbt-0-9-bat-dau-khi-khong-co/01-signal-sim.mjs</code>). The scoring rule here is a <em>teaching model</em> to illustrate how an independent committee aggregates signals — it is not any specific company's confidential formula:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-signal-sim.mjs — Hypothetical 4-round big-tech rubric simulator</span>
<span class="tok-comment">// Shows why a strong coder still gets "No Hire" when communication or behavioral signals are missing.</span>

const candidates = [
  {
    name: 'A — Gioi code, im lang + bo behavioral',
    rounds: [
      { round: 'Coding 1', code: 4, comm: 1, test: 2, behavioral: 2 },
      { round: 'Coding 2', code: 4, comm: 2, test: 2, behavioral: 1 },
      { round: 'Design/Role', code: 3, comm: 1, test: 2, behavioral: 2 },
      { round: 'Behavioral', code: 3, comm: 2, test: 3, behavioral: 1 },
    ],
  },
  {
    name: 'B — Code on (3/4), noi ro, test ky, behavioral that',
    rounds: [
      { round: 'Coding 1', code: 3, comm: 4, test: 4, behavioral: 3 },
      { round: 'Coding 2', code: 3, comm: 3, test: 4, behavioral: 3 },
      { round: 'Design/Role', code: 3, comm: 4, test: 3, behavioral: 4 },
      { round: 'Behavioral', code: 3, comm: 4, test: 3, behavioral: 4 },
    ],
  },
  {
    name: 'C — Code tot, nhung tac tieng Anh o 2 vong dau',
    rounds: [
      { round: 'Coding 1', code: 3, comm: 1, test: 2, behavioral: 3 },
      { round: 'Coding 2', code: 4, comm: 2, test: 3, behavioral: 3 },
      { round: 'Design/Role', code: 3, comm: 2, test: 3, behavioral: 3 },
      { round: 'Behavioral', code: 3, comm: 3, test: 3, behavioral: 3 },
    ],
  },
];

function evaluatePacket(candidate) {
  const dims = ['code', 'comm', 'test', 'behavioral'];
  const avg = {};
  for (const d of dims) {
    const sum = candidate.rounds.reduce((acc, r) =&gt; acc + r[d], 0);
    avg[d] = Number((sum / candidate.rounds.length).toFixed(2));
  }
  const minDim = Math.min(...Object.values(avg));
  const overall = Number(
    (Object.values(avg).reduce((a, b) =&gt; a + b, 0) / dims.length).toFixed(2)
  );
  <span class="tok-comment">// Hypothetical committee rule: overall &gt;= 3.0 AND no dimension &lt; 2.5</span>
  let verdict = 'HIRE';
  const flags = [];
  if (avg.comm &lt; 2.5) flags.push('thieu tin hieu giao tiep / suy luan');
  if (avg.behavioral &lt; 2.5) flags.push('behavioral duoi chuan (veto)');
  if (avg.test &lt; 2.5) flags.push('khong tu kiem ca bien');
  if (avg.code &lt; 2.5) flags.push('code duoi chuan');
  if (overall &lt; 3.0 || minDim &lt; 2.5) verdict = 'NO HIRE';

  return { avg, overall, verdict, flags };
}

console.log('=== MO PHONG PHIEU CHAM 4 VONG DOC LAP (THANG 1..4) ===');
console.log('Quy tac mo phong: TB chung &gt;= 3.0 VA khong chieu nao &lt; 2.5&#92;n');

for (const c of candidates) {
  const res = evaluatePacket(c);
  console.log(&#96;Ung vien: &#36;{c.name}&#96;);
  console.log(
    &#96;  TB tung chieu -&gt; code=&#36;{res.avg.code} | comm=&#36;{res.avg.comm} | test=&#36;{res.avg.test} | behavioral=&#36;{res.avg.behavioral}&#96;
  );
  console.log(&#96;  TB chung: &#36;{res.overall}  =&gt; Ket qua mo phong: &#36;{res.verdict}&#96;);
  if (res.flags.length) {
    console.log(&#96;  Canh bao hoi dong: &#36;{res.flags.join('; ')}&#96;);
  }
  console.log('');
}</code></pre>

<div class="out">=== MO PHONG PHIEU CHAM 4 VONG DOC LAP (THANG 1..4) ===
Quy tac mo phong: TB chung &gt;= 3.0 VA khong chieu nao &lt; 2.5

Ung vien: A — Gioi code, im lang + bo behavioral
  TB tung chieu -&gt; code=3.5 | comm=1.5 | test=2.25 | behavioral=1.5
  TB chung: 2.19  =&gt; Ket qua mo phong: NO HIRE
  Canh bao hoi dong: thieu tin hieu giao tiep / suy luan; behavioral duoi chuan (veto); khong tu kiem ca bien

Ung vien: B — Code on (3/4), noi ro, test ky, behavioral that
  TB tung chieu -&gt; code=3 | comm=3.75 | test=3.5 | behavioral=3.5
  TB chung: 3.44  =&gt; Ket qua mo phong: HIRE

Ung vien: C — Code tot, nhung tac tieng Anh o 2 vong dau
  TB tung chieu -&gt; code=3.25 | comm=2 | test=2.75 | behavioral=3
  TB chung: 2.75  =&gt; Ket qua mo phong: NO HIRE
  Canh bao hoi dong: thieu tin hieu giao tiep / suy luan</div>

<p>Read the comparison between Candidate A and Candidate B twice. Candidate A actually scored <em>higher</em> on raw code (<code>3.5</code> vs <code>3.0</code>) yet still lost because the rest of the scorecard had holes. Candidate B did not write wizard-level code; they wrote solid, readable code, checked edge cases before declaring victory, narrated every decision, and backed up their claims with real project stories. That is the pattern this entire course trains you to build.</p>

<h3>Failure mode 1 — Strong at building, silent in the room</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-1-noi">Coding Interview Prep 10.1</a> and <a href="/courses/interview-prep/learn?lessonSlug=pv-7-2-live-coding">IT Interview Prep 7.2</a>: basic phrases for thinking out loud, asking for hints, and hand-tracing code. Here we focus on <em>why</em> silence specifically breaks big-tech committee packets — and how to practice timed coding with built-in verification.</p></div>

<p><strong>Everyday picture:</strong> sitting silently through a live coding round is like taking a written math exam and writing only the final number <code>42</code> at the bottom of a blank page. Even if <code>42</code> is right, an independent grader who was not inside your head cannot award process credit — and cannot tell whether you derived it cleanly or memorized it last night.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Silent start</span><span class="lz-t">Jump straight into typing</span><span class="lz-d">You skip constraints (empty input? touching intervals? duplicates?) and begin writing code from instinct.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Hidden reasoning</span><span class="lz-t">No trade-offs spoken</span><span class="lz-d">You pick a hash map or sort quietly. The interviewer sees lines appearing, not <em>why</em> you rejected alternatives.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Thin written feedback</span><span class="lz-t">Interviewer has little evidence</span><span class="lz-d">After the call, they must write concrete evidence for problem solving, code quality, testing, and collaboration. Silence leaves blanks.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · Committee review</span><span class="lz-t">"Insufficient signal"</span><span class="lz-d">Reviewers who never met you read that thin note. When evidence is missing, calibrated committees default to No Hire.</span></div>
</div>

<div class="note-ct"><strong>Sample context — running notes.example vs explaining it:</strong> if you operate a VPS the way Minh does (Cloudflare → nginx → Docker Compose with Next.js, Express, PostgreSQL, Redis, and Cloudflare R2), you make dozens of engineering trade-offs — such as building Docker images on an 8-core home machine and pushing to a registry so the 6 GB VPS never dies with OOM exit 137. In a big-tech loop, none of that counts until you state the <em>constraint</em> (6 GB RAM shared with PostgreSQL), the <em>alternative</em> (building on the VPS), and the <em>why</em> out loud.</div>

<p>Let us practice what a clean, verifiable timed solution looks like using a real problem from the <strong>LabFlow</strong> capstone domain: checking whether any two lab-room bookings overlap. Before coding, a strong candidate asks one clarifying question — <em>"Are touching slots like <code>[9, 10)</code> and <code>[10, 11)</code> a conflict or allowed?"</em> — states the sorting approach (<code>O(n log n)</code> time, <code>O(n)</code> extra space for a non-mutating copy), writes clean code, and immediately tests edge cases. Below is the exact runnable version in both <strong>Python</strong> (for your AI track) and <strong>JavaScript</strong> (for your Node.js track), complete with edge-case assertions and a timing check on 50,000 synthetic bookings:</p>

<pre><code class="language-python"><span class="tok-comment"># 02-timed-drill.py — LabFlow booking conflict check (Python 3.11+, stdlib only)</span>
import random
import time


def has_booking_conflict(intervals: list[tuple[int, int]]) -&gt; bool:
    """Return True if any two [start, end) bookings overlap.
    Touching endpoints like (9, 10) and (10, 11) are NOT a conflict.
    Time: O(n log n), Extra space: O(n) for sorted copy.
    """
    if len(intervals) &lt; 2:
        return False
    ordered = sorted(intervals, key=lambda x: (x[0], x[1]))
    for i in range(1, len(ordered)):
        prev_end = ordered[i - 1][1]
        curr_start = ordered[i][0]
        if curr_start &lt; prev_end:
            return True
    return False


def run_tests() -&gt; None:
    cases = [
        ("empty list", [], False),
        ("single booking", [(9, 11)], False),
        ("touching slots [9,10) &amp; [10,11)", [(9, 10), (10, 11)], False),
        ("unsorted non-overlapping", [(14, 16), (8, 10), (10, 12)], False),
        ("partial overlap", [(9, 12), (11, 13)], True),
        ("duplicate exact slot", [(13, 15), (13, 15)], True),
    ]
    for name, data, expected in cases:
        got = has_booking_conflict(data)
        assert got == expected, f"FAIL {name}: expected {expected}, got {got}"
    print(f"OK {len(cases)}/{len(cases)} (edge-case tests passed)")


def benchmark_synthetic(n: int = 50_000) -&gt; None:
    rng = random.Random(42)
    <span class="tok-comment"># Build n non-overlapping 10-minute slots, shuffled so sorting does real work</span>
    slots = [(i * 10, i * 10 + 10) for i in range(n)]
    rng.shuffle(slots)

    t0 = time.perf_counter()
    conflict = has_booking_conflict(slots)
    elapsed_ms = (time.perf_counter() - t0) * 1000
    print(
        f"Synthetic benchmark (n={n:,}, seed=42): conflict={conflict}, "
        f"time={elapsed_ms:.2f} ms"
    )


if __name__ == "__main__":
    run_tests()
    benchmark_synthetic()</code></pre>

<div class="out">OK 6/6 (edge-case tests passed)
Synthetic benchmark (n=50,000, seed=42): conflict=False, time=21.91 ms</div>
<p><em>(Synthetic dataset, single run measured on the authoring machine: macOS arm64, Python 3.14.6 — timings on your machine will differ.)</em></p>

<p>Now compare the exact same logic in Node.js (<code>node chay/pvbt-0-9-bat-dau-khi-khong-co/02-timed-drill.mjs</code>). Notice how we copy <code>[...intervals]</code> instead of mutating the caller's input array — a tiny detail interviewers immediately note as strong production hygiene:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 02-timed-drill.mjs — LabFlow booking conflict check (JavaScript / Node.js)</span>
import assert from 'node:assert/strict';

function hasBookingConflict(intervals) {
  if (intervals.length &lt; 2) return false;
  const ordered = [...intervals].sort((a, b) =&gt; a[0] - b[0] || a[1] - b[1]);
  for (let i = 1; i &lt; ordered.length; i++) {
    if (ordered[i][0] &lt; ordered[i - 1][1]) return true;
  }
  return false;
}

const cases = [
  ['empty list', [], false],
  ['single booking', [[9, 11]], false],
  ['touching slots [9,10) &amp; [10,11)', [[9, 10], [10, 11]], false],
  ['unsorted non-overlapping', [[14, 16], [8, 10], [10, 12]], false],
  ['partial overlap', [[9, 12], [11, 13]], true],
  ['duplicate exact slot', [[13, 15], [13, 15]], true],
];

for (const [name, data, expected] of cases) {
  assert.equal(hasBookingConflict(data), expected, &#96;FAIL &#36;{name}&#96;);
}
console.log(&#96;OK &#36;{cases.length}/&#36;{cases.length} (edge-case tests passed)&#96;);

<span class="tok-comment">// Deterministic shuffle (LCG) for n=50,000 synthetic slots</span>
const n = 50_000;
const slots = Array.from({ length: n }, (_, i) =&gt; [i * 10, i * 10 + 10]);
let seed = 42;
for (let i = n - 1; i &gt; 0; i--) {
  seed = (seed * 1664525 + 1013904223) &gt;&gt;&gt; 0;
  const j = seed % (i + 1);
  [slots[i], slots[j]] = [slots[j], slots[i]];
}

const t0 = performance.now();
const conflict = hasBookingConflict(slots);
const elapsedMs = performance.now() - t0;
console.log(
  &#96;Synthetic benchmark (n=&#36;{n.toLocaleString('en-US')}, seed=42): conflict=&#36;{conflict}, time=&#36;{elapsedMs.toFixed(2)} ms&#96;
);</code></pre>

<div class="out">OK 6/6 (edge-case tests passed)
Synthetic benchmark (n=50,000, seed=42): conflict=false, time=13.35 ms</div>
<p><em>(Synthetic dataset, single run measured on the authoring machine: macOS arm64, Node 26.8.1 — timings on your machine will differ.)</em></p>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming "my code passed all test cases, so I passed the round."</strong> In a big-tech loop, getting the right output is table stakes, not the whole rubric. If you stayed silent for twenty minutes, mutated the input array unexpectedly, needed three hints to check empty/touching inputs, or could not justify <code>O(n log n)</code> vs <code>O(n²)</code>, the written feedback can still land at "Lean No Hire." See <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-3-cham-big-tech">Lesson 2.3</a> for how coding rubrics weigh signals.</p></div>

<h3>Failure mode 2 — Grinding algorithms while skipping behavioral</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">IT Interview Prep 2.2</a> and <a href="/courses/interview-prep/learn?lessonSlug=pv-3-4-ngan-hang">3.4</a>: the STAR+L structure, saying "I" instead of "we," and the starter 30-question bank. Here we focus on why big tech uses behavioral as a <em>veto and leveling gate</em> rather than a casual personality chat.</p></div>

<p><strong>Everyday picture:</strong> preparing hundreds of algorithm problems while leaving behavioral for "the night before" is like studying only mathematics for a three-subject university exam where every subject has a knockout minimum score. A 9 in math still fails if another subject falls below the floor.</p>

<p>On Amazon's official hiring pages (<code>amazon.jobs</code>), the company states openly that interviewers evaluate candidates against Amazon's Leadership Principles across the loop — not just in one HR chat (always read the official Leadership Principles page linked below for the exact wording). Google's official hiring guide similarly describes structured behavioral and situational criteria alongside coding and role knowledge. At these companies, a weak behavioral round does two things: it can reject a strong coder outright (veto), or it can <strong>down-level</strong> an experienced candidate because their stories show someone who only executes tickets rather than owning ambiguous problems.</p>

<p>What separates a big-tech behavioral story from a surface-level answer? <strong>Depth under five follow-up questions</strong> and <strong>systemic prevention</strong>. Look at two real examples — one from the public engineering record and one from your own project:</p>
<ul>
  <li><strong>Industry benchmark — GitLab.com database outage (31/01/2017):</strong> according to GitLab's official postmortem (10/02/2017, linked below), an engineer trying to recover a stalled PostgreSQL replication setup accidentally ran <code>rm -rf</code> on the wrong database directory, deleting production data and triggering hours of downtime. Instead of hiding the mistake or blaming one person, GitLab live-streamed recovery, published a transparent timeline, audited why five backup mechanisms failed to protect them, and changed systems (such as clearer prompts and automated backup verification). Google's SRE book calls this <strong>blameless postmortem culture</strong> — fixing the system so the same human error cannot break production twice.</li>
  <li><strong>Minh's story — notes.example desktop release race (11–12/03/2026):</strong> during a desktop app release, multiple sessions triggered releases concurrently, causing <strong>11 version bumps in 4.5 hours</strong>; some bumped versions were never published (everyone assumed they were done) and one version was built twice on top of the same release. Investigation revealed a subtle fact: GitHub Actions <code>concurrency:</code> only <em>queues</em> overlapping runs — it does not <em>block</em> duplicate releases. The systemic fix was a single release script checking "no active build" and "version never published," verifying output files afterward, plus a second guard inside the workflow blocking overwrites of already-published versions.</li>
</ul>

<p>Notice why that desktop-release story (or the <strong>02/05/2026</strong> incident where dev tests using real R2 keys left <strong>64 test files</strong> on the production bucket and sent real report emails, leading to mandatory storage/email sandboxes) works so well in Chapter 7 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-2-leadership-principles">Lesson 7.2</a>): every fact is real, the numbers come from actual logs, and the interviewer can ask "why didn't <code>concurrency:</code> stop it?" five levels deep and you still have concrete answers. Never invent fake user counts or inflated percentages — real small-scale ownership beats fake big-scale claims every time.</p>

<h3>Failure mode 3 — English freezing under time pressure</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-8-4-khi-khong-hieu">IT Interview Prep 8.4</a> and <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-0-9-bat-dau-khi-khong-co">Technical English at Work (2/2)</a>: five rescue moves when you miss a question, and why silence/vagueness hurts at work. Here we examine the <em>cognitive-load crash</em> unique to 45-minute international loops.</p></div>

<p><strong>Everyday picture:</strong> reading English documentation calmly at your desk is like knowing traffic signs from a book. Speaking English in a 45-minute big-tech loop with an unfamiliar accent while debugging an off-by-one bug is like driving a stick-shift car for the first time in rush-hour traffic: your brain splits three ways — algorithm, clutch, and unfamiliar street — and stalls.</p>

<p>Many Vietnamese engineering students underestimate this gap because they read MDN, PostgreSQL docs, and Stack Overflow every day. Reading is passive recognition; interviewing is active production under a ticking clock. When cognitive load spikes, two bad things happen: you go completely silent for 90 seconds (which looks identical to "stuck with no plan"), or you nod "Yes" to a question you only half understood and spend 15 minutes solving the wrong problem.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Pause honestly</span><span class="lz-t">Buy 5–10 seconds aloud</span><span class="lz-d">Say "Let me take five seconds to organize my thoughts" instead of dead silence.</span></div>
<div class="lz-step"><span class="lz-k">2. Anchor keywords</span><span class="lz-t">Paraphrase constraints</span><span class="lz-d">Repeat 2–3 key nouns ("non-overlapping", "in-place", "p95 latency") to confirm you heard the prompt right.</span></div>
<div class="lz-step"><span class="lz-k">3. Use small concrete examples</span><span class="lz-t">Point at data, not grammar</span><span class="lz-d">Walk through <code>[9,10)</code> and <code>[10,11)</code>. Short sentences ("Sort first. Then scan once.") beat fancy grammar.</span></div>
<div class="lz-step"><span class="lz-k">4. Self-correct once</span><span class="lz-t">Fix and move on</span><span class="lz-d">If you misspeak, say "Actually, I meant O(n log n), not O(n)" once — do not apologize three times.</span></div>
</div>

<p>Keep this compact self-audit card next to your screen whenever you record a practice session (Chapter 8, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-2-lam-ro">Lesson 8.2</a>, expands it into full coding/design dialogue scripts):</p>

<pre><code class="language-text">=== ENGLISH STRESS-RECOVERY &amp; RECORDING SELF-AUDIT CARD ===
1. CLARIFY BEFORE CODING:
   "Just to make sure: are touching slots [9,10) and [10,11) a conflict?"
2. HONEST PAUSE (NEVER DEAD SILENCE &gt; 25s):
   "Good question. Give me ten seconds to trace a small example."
3. WHEN STUCK ON A WORD:
   Describe the function instead of searching for a fancy word
   ("the process that checks every 60 seconds" instead of freezing on "reaper").
4. AFTER EVERY 15-MIN RECORDING, COUNT 4 THINGS:
   [ ] Longest dead silence (target: &lt;= 20 seconds)
   [ ] Did I paraphrase the prompt before starting? (Y/N)
   [ ] Did I state complexity/trade-offs in plain short sentences? (Y/N)
   [ ] One technical word I stumbled on -&gt; say aloud 5 times.</code></pre>

<h3>What if…? And the dark side: hidden AI, proxy OAs, and prep scams</h3>
<p><strong>What if a real interview invitation lands in three weeks while you are only in month two of your 24-month plan?</strong> Take it. Do not panic and try to cram 150 problems in 14 days. Freeze new topics, focus strictly on two things — reviewing your own top 5–6 true stories (including notes.example incidents and LabFlow) and doing 45-minute timed mocks with clear narration — and treat the real loop as priceless diagnostic data. Many companies let candidates who do not pass apply again later (cooling-off windows vary by company; always check the company's own FAQ).</p>

<p><strong>What if a university exam week or a heavy OJT sprint at an outsourcing firm wipes out four days of your week?</strong> Switch immediately to <em>maintenance gear</em> (3.5 hours/week instead of 8 hours/week — simulated below) rather than abandoning the plan. Two short review problems and ten minutes of spoken English keep the habit alive; quitting completely for a month forces you to restart from scratch.</p>

<p><strong>The dark side — hidden AI tools, paid OA proxies, and "guaranteed offer" scams:</strong></p>
<ul>
  <li><strong>Using hidden AI assistants during an OA or live loop:</strong> online assessment platforms (such as HackerRank and CodeSignal — see their official support pages) use proctoring, tab-switch tracking, and plagiarism checks; in live rounds, interviewers notice unnatural pauses, eye movement, sudden pasted perfection, and inability to explain why a specific line exists. Getting caught ends the process immediately and can block future applications.</li>
  <li><strong>Paying someone to take an OA or buying leaked NDA questions:</strong> even if a proxy passes the OA, you still face live follow-up rounds where the gap is obvious — and sharing or buying NDA-protected questions breaches legal agreements you sign before the loop.</li>
  <li><strong>How to use AI <em>honestly</em> while preparing:</strong> use an LLM as a strict mock interviewer after you finish your own attempt — ask it to probe your STAR story with five "why" questions, point out edge cases you missed in <code>02-timed-drill.py</code>, or tighten your English phrasing after you transcribe your own recording. AI builds your muscle only when <em>you</em> lift the weight first.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I'll just keep a second screen with AI open as a safety net."</strong> You do not build interview composure with a secret safety net; you build anxiety about getting caught, plus you lose the habit of reasoning from scratch. Practice cleanly without AI hints during the timer, and turn AI on only during post-session review.</p></div>

<h3>A realistic weekly rhythm and 6–12–24 month milestones</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-11-1-lo-trinh">Coding Interview Prep 11.1</a> (4-week and 6-week daily DSA schedules), <a href="/courses/interview-prep/learn?lessonSlug=pv-0-9-bat-dau-khi-khong-co">IT Interview Prep (2/2)</a> (4-week OJT crunch plan), and <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-1-5-he-thong-ngay">Level Up Yourself 1.5</a> (daily minimum floor and "never miss twice"). Here we scale that discipline into a sustainable 6–12–24 month multi-year ladder.</p></div>

<p><strong>Everyday picture:</strong> moving from a university student preparing for OJT to regional tech (Shopee, Grab) and global big tech is like climbing a high mountain with <strong>base camps</strong>, not sprinting straight from the parking lot to the summit. Each base camp gives you real work experience, stronger stories, and measurable proof before you climb the next pitch.</p>

<p>A schedule that demands four hours every evening dies on week three. Instead, budget <strong>8 hours per normal week</strong> and a pre-planned <strong>3.5-hour maintenance gear</strong> for exam or sprint weeks (about one week in four):</p>

<table>
  <thead>
    <tr><th>Pillar</th><th>Normal week (8 h)</th><th>Maintenance week (3.5 h)</th><th>Concrete activity &amp; where to practice</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Timed coding</strong></td><td>3.5 h (3 sessions)</td><td>1.5 h (2 reviews)</td><td>Solve 1 medium problem in 35–40 min on <code>/codelab</code> (or <a href="/courses/dsa-interview">Coding Interview Prep</a>), narrate aloud, write edge-case asserts, log mistakes in your error log (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-5-ke-hoach-luyen">Lesson 2.5</a>).</td></tr>
    <tr><td><strong>2. Design / Role depth</strong></td><td>2.0 h</td><td>0.5 h</td><td>Rotate <a href="/courses/system-design">System Design</a> + SRE troubleshooting (if DevOps/SRE track) or <a href="/courses/llm-apps">LLM Apps</a> / future ML courses (if AI Engineer track). Write 1 short architecture/incident note.</td></tr>
    <tr><td><strong>3. Behavioral log</strong></td><td>1.0 h</td><td>0.5 h</td><td>Capture 1 real event from OJT, LabFlow, or a project you run yourself while details and log timestamps are fresh; practice 3 follow-up "why" questions.</td></tr>
    <tr><td><strong>4. Spoken English</strong></td><td>1.5 h (15 min × 6)</td><td>1.0 h (10 min × 6)</td><td>Record yourself explaining a bug, an architecture diagram, or a code solution for 2–3 minutes; replay and check the 4-item audit card.</td></tr>
  </tbody>
</table>

<p>Does 8 hours/week really add up? Let us run a small planner script (<code>node chay/pvbt-0-9-bat-dau-khi-khong-co/03-weekly-planner.mjs</code>) with explicit assumptions (3 normal weeks + 1 maintenance week per 4-week cycle) so you can see the exact cumulative hours at 6, 12, and 24 months — and modify the constants to match your own calendar:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-weekly-planner.mjs — Realistic 6-12-24 month study budget simulator</span>
<span class="tok-comment">// Assumptions: 8 h/week normal, 3.5 h/week maintenance (1 in every 4 weeks).</span>

const NORMAL_WEEK = {
  codingHours: 3.5,     <span class="tok-comment">// ~3 timed problems/wk on /codelab + review error log</span>
  designOrRoleHours: 2, <span class="tok-comment">// System design or SRE/AI study + 1 small note</span>
  behavioralHours: 1,   <span class="tok-comment">// 1 STAR story draft or 15-min follow-up drill</span>
  englishHours: 1.5,    <span class="tok-comment">// 15 min/day x 6 days speaking aloud + recording</span>
};

const MAINTENANCE_WEEK = {
  codingHours: 1.5,     <span class="tok-comment">// 2 short review problems so habits do not break</span>
  designOrRoleHours: 0.5,
  behavioralHours: 0.5,
  englishHours: 1.0,    <span class="tok-comment">// 10 min/day x 6 days</span>
};

function simulate(totalWeeks) {
  const totals = {
    normalWeeks: 0,
    maintWeeks: 0,
    codingHours: 0,
    designOrRoleHours: 0,
    behavioralHours: 0,
    englishHours: 0,
  };
  for (let w = 1; w &lt;= totalWeeks; w++) {
    const isMaint = w % 4 === 0;
    const plan = isMaint ? MAINTENANCE_WEEK : NORMAL_WEEK;
    if (isMaint) totals.maintWeeks++;
    else totals.normalWeeks++;
    totals.codingHours += plan.codingHours;
    totals.designOrRoleHours += plan.designOrRoleHours;
    totals.behavioralHours += plan.behavioralHours;
    totals.englishHours += plan.englishHours;
  }
  const totalHours =
    totals.codingHours +
    totals.designOrRoleHours +
    totals.behavioralHours +
    totals.englishHours;
  return { ...totals, totalHours };
}

function bar(hours, maxHours) {
  const len = Math.round((hours / maxHours) * 24);
  return '#'.repeat(len).padEnd(24, '.');
}

const checkpoints = [
  { label: 'Moc 6 thang (26 tuan)', weeks: 26 },
  { label: 'Moc 12 thang (52 tuan)', weeks: 52 },
  { label: 'Moc 24 thang (104 tuan)', weeks: 104 },
];

console.log('=== MO PHONG NGAN SACH GIO LUYEN (8h tuan thuong / 3.5h tuan ban) ===');
console.log('Gia dinh: cu 4 tuan co 1 tuan thi/deadline chuyen sang che do bao tri.&#92;n');

for (const cp of checkpoints) {
  const r = simulate(cp.weeks);
  const estTimedProblems = Math.round(r.codingHours / 1.1);
  const estEnglishSessions = Math.round((r.englishHours * 60) / 15);
  console.log(
    &#96;&#36;{cp.label}: &#36;{r.totalHours.toFixed(1)} gio (&#36;{r.normalWeeks} tuan thuong, &#36;{r.maintWeeks} tuan bao tri)&#96;
  );
  console.log(&#96;  Coding co gio : &#36;{bar(r.codingHours, r.totalHours)} &#36;{r.codingHours.toFixed(1)}h (~&#36;{estTimedProblems} bai + so loi)&#96;);
  console.log(&#96;  Design/SRE/AI : &#36;{bar(r.designOrRoleHours, r.totalHours)} &#36;{r.designOrRoleHours.toFixed(1)}h&#96;);
  console.log(&#96;  Behavioral    : &#36;{bar(r.behavioralHours, r.totalHours)} &#36;{r.behavioralHours.toFixed(1)}h&#96;);
  console.log(&#96;  Tieng Anh noi : &#36;{bar(r.englishHours, r.totalHours)} &#36;{r.englishHours.toFixed(1)}h (~&#36;{estEnglishSessions} phien 15 phut)&#96;);
  console.log('');
}</code></pre>

<div class="out">=== MO PHONG NGAN SACH GIO LUYEN (8h tuan thuong / 3.5h tuan ban) ===
Gia dinh: cu 4 tuan co 1 tuan thi/deadline chuyen sang che do bao tri.

Moc 6 thang (26 tuan): 181.0 gio (20 tuan thuong, 6 tuan bao tri)
  Coding co gio : ##########.............. 79.0h (~72 bai + so loi)
  Design/SRE/AI : ######.................. 43.0h
  Behavioral    : ###..................... 23.0h
  Tieng Anh noi : #####................... 36.0h (~144 phien 15 phut)

Moc 12 thang (52 tuan): 357.5 gio (39 tuan thuong, 13 tuan bao tri)
  Coding co gio : ##########.............. 156.0h (~142 bai + so loi)
  Design/SRE/AI : ######.................. 84.5h
  Behavioral    : ###..................... 45.5h
  Tieng Anh noi : #####................... 71.5h (~286 phien 15 phut)

Moc 24 thang (104 tuan): 715.0 gio (78 tuan thuong, 26 tuan bao tri)
  Coding co gio : ##########.............. 312.0h (~284 bai + so loi)
  Design/SRE/AI : ######.................. 169.0h
  Behavioral    : ###..................... 91.0h
  Tieng Anh noi : #####................... 143.0h (~572 phien 15 phut)</div>

<p>Even with a built-in exam/deadline week every month, 8 hours/week compounds into <strong>181 hours in 6 months</strong>, <strong>357.5 hours in 12 months</strong>, and <strong>715 hours in 24 months</strong> (~284 timed problems with error-log review and ~572 fifteen-minute English speaking sessions). Now map those hours onto concrete <strong>evidence checkpoints</strong> along your ladder (see <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Chapter 10</a> for the full career ladder, plus roadmaps <a href="/roadmap/devops">/roadmap/devops</a>, <a href="/roadmap/backend">/roadmap/backend</a>, and <a href="/roadmap/ai-engineer">/roadmap/ai-engineer</a>):</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">6M</span><div class="lz-nbody"><div class="lz-ntitle">Months 1–6 · Base camp 1: OJT at an outsourcing firm + solid floor</div><div class="lz-nsub">Evidence target: finish OJT cleanly and document real tickets; solve medium problems on <code>/codelab</code> in 40 min with edge-case tests; 6 verified STAR stories from OJT, LabFlow, and notes.example; 2-minute English project pitch recorded without dead silence.</div></div></div>
<div class="lz-node"><span class="lz-badge">12M</span><div class="lz-nbody"><div class="lz-ntitle">Months 7–12 · Base camp 2: Vietnamese product company + first regional OAs</div><div class="lz-nsub">Evidence target: 1–2 real system designs with explicit estimates; live Linux/Docker troubleshooting checklist tested on your own stack (or 1 end-to-end LLM/ML feature with evaluation if on the AI track — you will study ML/MLOps in depth in <a href="/courses/machine-learning">Machine Learning</a> and <a href="/courses/mlops-llmops">MLOps &amp; LLMOps</a>); 10–12 stories mapped to Leadership Principles; first real OAs/screens at Vietnamese product firms and Shopee/Grab.</div></div></div>
<div class="lz-node"><span class="lz-badge">18M</span><div class="lz-nbody"><div class="lz-ntitle">Months 13–18 · Base camp 3: Regional tech loop readiness (Shopee, Grab)</div><div class="lz-nsub">Evidence target: consistent performance in timed medium/hard rounds; real production ownership stories (on-call, cost caps, postmortems, or shipped product metrics); comfortable 45-minute English mock loops with a peer.</div></div></div>
<div class="lz-node"><span class="lz-badge">24M</span><div class="lz-nbody"><div class="lz-ntitle">Months 19–24 · Base camp 4: Global big-tech applications with referrals</div><div class="lz-nsub">Evidence target: tailored English CV with verified impact metrics, public technical writing or open-source trail, 5 scored mock loops completed (Chapter 12), and referrals to target roles at Amazon/AWS, Google, Microsoft, Apple, NVIDIA, or Meta.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — designing a heroic 4-hour/day schedule.</strong> Anyone can hold four hours a day for five days on pure adrenaline. On day nine, a university lab deadline or a broken production deploy eats your evening, you feel "behind," and you stop completely for two months. Consistency at 8 hours/week (with a 3.5-hour maintenance gear) beats a 28-hour sprint that dies in week two.</p></div>

<h3>How companies actually run this</h3>
<p>Across the official career guides of Amazon (<code>amazon.jobs</code>), Google (<code>google.com/about/careers</code>), Microsoft (<code>careers.microsoft.com</code>), and Meta (<code>metacareers.com</code>), the mechanics behind why strong builders fail are remarkably consistent:</p>
<ul>
  <li><strong>Written feedback right after each round:</strong> interviewers submit structured notes independently before discussing the candidate with one another, specifically to prevent one loud opinion from biasing the room. Anything you thought silently never enters those notes.</li>
  <li><strong>Signal-based hiring and leveling:</strong> decisions synthesize signals across problem solving, code quality, verification, communication, role depth, and behavioral/culture criteria. A strong coding round does not erase a red flag on ownership, blame-shifting, or inability to collaborate.</li>
  <li><strong>Independent calibration (hiring committee / bar raiser):</strong> final approval often includes reviewers who did not interview you directly — they rely purely on the written evidence packet. That is why clear reasoning, clean code, explicit edge-case testing, and verifiable stories matter so much.</li>
  <li><strong>Post-pass team matching and compensation:</strong> at several large firms, passing the general loop comes first and matching to a specific team happens afterward; offers typically include base salary plus bonus and equity (vested over years) — and polite negotiation is normal (covered in Chapter 9).</li>
</ul>

<h3>What interviewers will ask</h3>
<p>Notice how the exact same theme — turning real work into clear, testable evidence — scales up across experience levels:</p>

<p><strong>1. Intern / OJT level — "Walk me through a bug or deployment failure in your project and how you fixed it."</strong></p>
<ul>
  <li><strong>Short model answer:</strong> "On notes.example, multiple sessions triggered desktop releases at once, causing 11 version bumps in 4.5 hours and duplicate builds because GitHub Actions <code>concurrency:</code> queues runs rather than blocking duplicates. I replaced manual clicks with one release script that checks for active builds and previously published versions, verifies output files, and added a workflow guard to reject overwrites."</li>
  <li><strong>Follow-up "why" question:</strong> "Why did you add a second guard inside the workflow if the script already checks?" (Answer: defense in depth — someone could still trigger the workflow manually from the GitHub UI, bypassing the local script.)</li>
  <li><strong>Common mistake:</strong> saying "we had a CI bug so I fixed the YAML" with no root cause, no numbers, and no prevention step.</li>
</ul>

<p><strong>2. 1–2 years (New Grad / Junior → Mid) — "Tell me about a time your code or test caused an unintended impact in production."</strong></p>
<ul>
  <li><strong>Short model answer:</strong> "On 02/05/2026, running local dev/test scripts with live Cloudflare R2 credentials polluted the production bucket with 64 test files and sent real report emails to fake addresses, generating bounces. I cleaned up the 64 files manually, then implemented mandatory storage and email sandboxes whenever the environment is not production — auto-enabled during tests."</li>
  <li><strong>Follow-up "why" question:</strong> "Why did you make the sandbox auto-enabled instead of relying on a README warning?" (Answer: humans forget checklist items under deadline pressure; guardrails in code prevent repeat mistakes even when someone is tired.)</li>
  <li><strong>Common mistake:</strong> hiding the mistake, blaming a teammate or tool, or claiming "I have never broken anything."</li>
</ul>

<p><strong>3. 1–2 years (Live Coding / English stress) — "Can you optimize this solution, or handle touching intervals differently?"</strong></p>
<ul>
  <li><strong>Short model answer:</strong> "Let me take five seconds to check the bottleneck. Right now sorting dominates at <code>O(n log n)</code> time and <code>O(n)</code> extra space for the copy. For touching intervals like <code>[9,10)</code> and <code>[10,11)</code>, changing <code>&lt;</code> to <code>&lt;=</code> switches them to a conflict, and I would update that edge-case test first."</li>
  <li><strong>Follow-up "why" question:</strong> "Why did you copy the array instead of sorting in place?" (Answer: to avoid mutating the caller's list as a surprise side effect; if memory is tight, we can confirm with the caller and sort in place for <code>O(1)</code> extra space.)</li>
  <li><strong>Common mistake:</strong> freezing in silence for a minute, or blindly changing <code>&lt;</code> to <code>&lt;=</code> without stating the trade-off or checking existing tests.</li>
</ul>

<p><strong>4. 3+ years (Mid → Senior / SDE II) — "Tell me about a recurring operational risk you caught and how you redesigned the process."</strong></p>
<ul>
  <li><strong>Short model answer:</strong> "In January 2026, automatic deploy-on-push caused two overlapping deploys on <code>main</code> to race, producing 500 feed errors when schema lagged behind the new image and <code>Exited (137)</code> plus orphan containers three days later. I removed deploy-on-push completely, standardized a single manual deploy script with a fixed sequence, and later pinned the exact commit SHA at deploy start after an April push leaked 19 undeployed commits."</li>
  <li><strong>Follow-up "why" question:</strong> "What trade-off did you accept by removing automatic deploy-on-push?" (Answer: slightly more friction per release in exchange for deterministic ordering on a single-VPS architecture; once the team or infrastructure grows, a serialized CD pipeline with locks can restore automation safely.)</li>
  <li><strong>Common mistake:</strong> describing only the immediate restart without explaining the trade-off or how the design evolves as scale grows.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/pvbt-0-9-bat-dau-khi-khong-co/01-signal-sim.mjs</code> on your machine. Then edit your own local copy of the scores to reflect your honest current level on the four dimensions (code, communication, testing, behavioral) and see which dimension triggers the committee flag first.</li>
<li>Run both <code>.venv/bin/python chay/pvbt-0-9-bat-dau-khi-khong-co/02-timed-drill.py</code> (or <code>python3</code> on your machine) and <code>node chay/pvbt-0-9-bat-dau-khi-khong-co/02-timed-drill.mjs</code>. Confirm both print <code>OK 6/6</code>. Start a 3-minute voice recording on your phone and explain the <code>has_booking_conflict</code> solution and its touching-slot edge case aloud in English — then count your longest silence using the 4-item audit card.</li>
<li>Run <code>node chay/pvbt-0-9-bat-dau-khi-khong-co/03-weekly-planner.mjs</code>. Adjust <code>NORMAL_WEEK</code> and <code>MAINTENANCE_WEEK</code> in a personal copy to match your real university/OJT calendar, and block those exact 8 hours on your calendar for the next 7 days.</li>
<li>Write down <strong>one</strong> real bug or incident from your own project (not copied from the lesson) in 4 bullet lines (Context, What broke, What you changed in code/process, Measurable proof) to start your behavioral log.</li>
</ol>
<p><strong>Done when:</strong> you have seen <code>OK 6/6</code> in both Python and JavaScript, saved one 3-minute English explanation recording with your longest pause measured in seconds, blocked 8 hours on next week's calendar (plus a 3.5-hour maintenance backup), and written one real incident entry with verifiable facts.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Insufficient signal</span><span class="v">An interviewer verdict when you did not speak, test, or explain enough for the committee to verify your level — even if your final code ran.</span></div>
  <div class="kv"><span class="k">Behavioral veto</span><span class="v">A rejection triggered when leadership, ownership, or collaboration signals fall below the bar regardless of strong coding scores.</span></div>
  <div class="kv"><span class="k">Down-leveling</span><span class="v">Receiving an offer at a lower engineering grade than applied for because design or behavioral stories showed narrower scope than required.</span></div>
  <div class="kv"><span class="k">Cognitive load</span><span class="v">The total mental effort your brain juggles at once; in international loops, splitting it across algorithms, narration, and English causes freezes.</span></div>
  <div class="kv"><span class="k">Blameless postmortem</span><span class="v">An incident review focused on fixing broken systems and guardrails rather than punishing the person who triggered the outage.</span></div>
  <div class="kv"><span class="k">Maintenance gear</span><span class="v">A pre-planned reduced weekly study floor (e.g., 3.5 hours) for exam or deadline weeks so your multi-year habit never snaps to zero.</span></div>
  <div class="kv"><span class="k">Evidence checkpoint</span><span class="v">A measurable 6-, 12-, or 24-month milestone (timed problems, recorded mocks, real stories) that replaces vague feelings of "readiness."</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Big-tech loops evaluate four independent pillars (code, communication, behavioral, role depth); excelling in one cannot hide a hole in another.</li>
<li>Silent coding leaves interviewers with thin written feedback, which calibrated committees treat as "insufficient signal" rather than giving you the benefit of the doubt.</li>
<li>Behavioral is a veto and leveling gate, not a formality — prepare real stories with verified numbers and systemic fixes that survive five "why" follow-ups.</li>
<li>English freezes under stress because of cognitive load, not lack of vocabulary; use honest 5–10 second pauses, paraphrase constraints, and practice 15 minutes of recorded speaking daily.</li>
<li>Never use hidden AI or proxy services during real OAs/loops; use AI honestly during post-session review after you solve and speak on your own first.</li>
<li>A sustainable 8-hour normal week plus a 3.5-hour maintenance gear compounds into ~715 hours over 24 months — enough to climb steadily from OJT to regional and global tech.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Interviewing at Amazon</span><span class="lc-sub">Official guide on how Amazon structures loops and evaluates Leadership Principles alongside technical depth.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/our-workplace/leadership-principles" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Leadership Principles</span><span class="lc-sub">Official verbatim wording of Amazon's Leadership Principles evaluated across technical and behavioral rounds.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How we hire</span><span class="lc-sub">Official overview of structured interviews, independent feedback, and hiring reviews at Google.</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring tips</span><span class="lc-sub">Official preparation advice covering communication, problem solving, and growth-mindset expectations.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem of database outage of January 31 (2017)</span><span class="lc-sub">Gold-standard public incident postmortem showing transparent root-cause analysis and systemic fixes.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture: Learning from Failure</span><span class="lc-sub">Why blameless incident analysis is the mindset interviewers look for in SRE and behavioral rounds.</span></span>
</a>
<a class="link-card" href="https://www.techinterviewhandbook.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">Tech Interview Handbook</span><span class="lc-sub">Open reference on coding interview habits, study planning, and structured behavioral preparation.</span></span>
</a>

<p class="note-ct"><strong>Next step:</strong> open <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-1-tu-danh-gia">Lesson 0.1 — Self-assessment</a> to score your current baseline across every loop type with evidence instead of guesswork, and set up your study toolkit.</p>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bắt đầu tại đây (2/2) · Vì sao vẫn trượt &amp; kế hoạch nhiều năm</span>
<h2>Vì sao ứng viên giỏi làm vẫn trượt vòng big tech — và kế hoạch nhiều năm sống sót qua mùa thi</h2>
<p class="lead">Ở bài <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a>, bạn đã thấy big tech và các công ty công nghệ khu vực tuyển người dựa trên phiếu chấm độc lập thay vì cảm tính. Vậy nhưng mùa tuyển nào cũng có những lập trình viên tự dựng được sản phẩm thật vẫn nhận email từ chối. Bài này mổ xẻ ba lỗ hổng phổ biến nhất làm ứng viên giỏi bị loại — giỏi làm nhưng không nói ra được, cày thuật toán mà bỏ qua behavioral (phỏng vấn hành vi), và tắc tiếng Anh khi căng thẳng — rồi đưa bạn một lịch luyện theo tuần kèm mốc 6–12–24 tháng thực tế, khớp với lịch học và kỳ thực tập OJT.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<h3>Vì sao "giỏi làm" vẫn trượt: bốn trụ cột chấm điểm độc lập</h3>
<p>Ở một công ty nhỏ hay buổi chấm đồ án ở trường, chỉ cần một điểm mạnh nổi bật là đủ kéo cả buổi. Nếu bản demo chạy mượt và code ra đúng kết quả, ít ai trừ điểm vì bạn ngồi im suốt hai mươi phút hay kể qua loa hai câu về chuyện làm nhóm. Vòng tuyển big tech giống một <strong>kỳ thi đại học nhiều môn có điểm liệt</strong>: từng người phỏng vấn chấm độc lập các tiêu chí khác nhau ngay sau buổi nói chuyện, rồi hội đồng tuyển dụng (hiring committee) hoặc buổi tổng hợp có bar raiser (giám khảo giữ chuẩn chung) đọc toàn bộ hồ sơ đó. Điểm code rất cao nhưng một chiều khác bị trống sẽ không "kéo trung bình" thành đậu — nó biến thành kết luận "thiếu tín hiệu" (insufficient signal) hoặc bị chặn (veto).</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Giải quyết vấn đề &amp; code</span><span class="lz-v">Chọn hướng giải hợp lý, viết code sạch trong 35–45 phút, phân tích độ phức tạp thời gian/bộ nhớ và tự kiểm tra các ca biên (edge cases).</span></div>
<div class="lz-layer"><span class="lz-k">2. Giao tiếp &amp; hỏi làm rõ</span><span class="lz-v">Hỏi rõ ràng buộc trước khi gõ, nói thành tiếng các đánh đổi (trade-offs), tiếp nhận gợi ý tự nhiên và giữ mạch tiếng Anh rõ khi chịu áp lực giờ.</span></div>
<div class="lz-layer"><span class="lz-k">3. Hành vi &amp; tinh thần làm chủ</span><span class="lz-v">Câu chuyện thật từ chính dự án bạn làm, đứng vững qua năm tầng câu hỏi đào sâu về quyết định, sai lầm, bất đồng và kết quả đo được.</span></div>
<div class="lz-layer"><span class="lz-k">4. Độ sâu theo vị trí (Design / SRE / AI)</span><span class="lz-v">Thiết kế hệ thống có ước lượng rõ giả định, gỡ lỗi Linux/mạng trực tiếp, hoặc thiết kế và đánh giá hệ thống ML/LLM — tuỳ hướng nghề bạn chọn.</span></div>
</div>

<p>Để nhìn tận mắt cơ chế đó, hãy chạy thử chương trình mô phỏng phiếu chấm bốn vòng độc lập dưới đây ngay trên máy bạn (<code>node chay/pvbt-0-9-bat-dau-khi-khong-co/01-signal-sim.mjs</code>). Quy tắc chấm trong script chỉ là <em>mô hình giả định để học hiểu cách hội đồng tổng hợp tín hiệu</em> — không phải công thức nội bộ của hãng cụ thể nào:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-signal-sim.mjs — Mô phỏng phiếu chấm 4 vòng độc lập (thang 1..4)</span>
<span class="tok-comment">// Minh hoạ vì sao người giỏi code vẫn "NO HIRE" khi thiếu tín hiệu giao tiếp hoặc behavioral.</span>

const candidates = [
  {
    name: 'A — Gioi code, im lang + bo behavioral',
    rounds: [
      { round: 'Coding 1', code: 4, comm: 1, test: 2, behavioral: 2 },
      { round: 'Coding 2', code: 4, comm: 2, test: 2, behavioral: 1 },
      { round: 'Design/Role', code: 3, comm: 1, test: 2, behavioral: 2 },
      { round: 'Behavioral', code: 3, comm: 2, test: 3, behavioral: 1 },
    ],
  },
  {
    name: 'B — Code on (3/4), noi ro, test ky, behavioral that',
    rounds: [
      { round: 'Coding 1', code: 3, comm: 4, test: 4, behavioral: 3 },
      { round: 'Coding 2', code: 3, comm: 3, test: 4, behavioral: 3 },
      { round: 'Design/Role', code: 3, comm: 4, test: 3, behavioral: 4 },
      { round: 'Behavioral', code: 3, comm: 4, test: 3, behavioral: 4 },
    ],
  },
  {
    name: 'C — Code tot, nhung tac tieng Anh o 2 vong dau',
    rounds: [
      { round: 'Coding 1', code: 3, comm: 1, test: 2, behavioral: 3 },
      { round: 'Coding 2', code: 4, comm: 2, test: 3, behavioral: 3 },
      { round: 'Design/Role', code: 3, comm: 2, test: 3, behavioral: 3 },
      { round: 'Behavioral', code: 3, comm: 3, test: 3, behavioral: 3 },
    ],
  },
];

function evaluatePacket(candidate) {
  const dims = ['code', 'comm', 'test', 'behavioral'];
  const avg = {};
  for (const d of dims) {
    const sum = candidate.rounds.reduce((acc, r) =&gt; acc + r[d], 0);
    avg[d] = Number((sum / candidate.rounds.length).toFixed(2));
  }
  const minDim = Math.min(...Object.values(avg));
  const overall = Number(
    (Object.values(avg).reduce((a, b) =&gt; a + b, 0) / dims.length).toFixed(2)
  );
  <span class="tok-comment">// Quy tắc hội đồng giả định: TB chung &gt;= 3.0 VÀ không chiều nào &lt; 2.5</span>
  let verdict = 'HIRE';
  const flags = [];
  if (avg.comm &lt; 2.5) flags.push('thieu tin hieu giao tiep / suy luan');
  if (avg.behavioral &lt; 2.5) flags.push('behavioral duoi chuan (veto)');
  if (avg.test &lt; 2.5) flags.push('khong tu kiem ca bien');
  if (avg.code &lt; 2.5) flags.push('code duoi chuan');
  if (overall &lt; 3.0 || minDim &lt; 2.5) verdict = 'NO HIRE';

  return { avg, overall, verdict, flags };
}

console.log('=== MO PHONG PHIEU CHAM 4 VONG DOC LAP (THANG 1..4) ===');
console.log('Quy tac mo phong: TB chung &gt;= 3.0 VA khong chieu nao &lt; 2.5&#92;n');

for (const c of candidates) {
  const res = evaluatePacket(c);
  console.log(&#96;Ung vien: &#36;{c.name}&#96;);
  console.log(
    &#96;  TB tung chieu -&gt; code=&#36;{res.avg.code} | comm=&#36;{res.avg.comm} | test=&#36;{res.avg.test} | behavioral=&#36;{res.avg.behavioral}&#96;
  );
  console.log(&#96;  TB chung: &#36;{res.overall}  =&gt; Ket qua mo phong: &#36;{res.verdict}&#96;);
  if (res.flags.length) {
    console.log(&#96;  Canh bao hoi dong: &#36;{res.flags.join('; ')}&#96;);
  }
  console.log('');
}</code></pre>

<div class="out">=== MO PHONG PHIEU CHAM 4 VONG DOC LAP (THANG 1..4) ===
Quy tac mo phong: TB chung &gt;= 3.0 VA khong chieu nao &lt; 2.5

Ung vien: A — Gioi code, im lang + bo behavioral
  TB tung chieu -&gt; code=3.5 | comm=1.5 | test=2.25 | behavioral=1.5
  TB chung: 2.19  =&gt; Ket qua mo phong: NO HIRE
  Canh bao hoi dong: thieu tin hieu giao tiep / suy luan; behavioral duoi chuan (veto); khong tu kiem ca bien

Ung vien: B — Code on (3/4), noi ro, test ky, behavioral that
  TB tung chieu -&gt; code=3 | comm=3.75 | test=3.5 | behavioral=3.5
  TB chung: 3.44  =&gt; Ket qua mo phong: HIRE

Ung vien: C — Code tot, nhung tac tieng Anh o 2 vong dau
  TB tung chieu -&gt; code=3.25 | comm=2 | test=2.75 | behavioral=3
  TB chung: 2.75  =&gt; Ket qua mo phong: NO HIRE
  Canh bao hoi dong: thieu tin hieu giao tiep / suy luan</div>

<p>Hãy đọc kỹ phép so sánh giữa ứng viên A và ứng viên B. Ứng viên A thật ra có điểm code <em>cao hơn</em> ứng viên B (<code>3.5</code> so với <code>3.0</code>) nhưng vẫn trượt vì ba chiều còn lại bị thủng. Ứng viên B không viết thứ code thần thánh nào; họ viết code chắc tay, tự kiểm ca biên trước khi kết luận, nói rõ lý do cho từng quyết định và có câu chuyện thật chống lưng. Đó đúng là kiểu năng lực mà cả khoá này sẽ rèn cho bạn.</p>

<h3>Lỗ hổng 1 — Giỏi làm nhưng không nói ra được</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-1-noi">Coding Interview Prep 10.1</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-7-2-live-coding">IT Interview Prep 7.2</a>: bộ câu mẫu nghĩ thành tiếng (thinking out loud), xin gợi ý đúng cách và tự dò tay. Bài này không lặp lại các mẫu câu đó, mà chỉ ra <em>vì sao</em> sự im lặng đặc biệt nguy hiểm khi hồ sơ đi qua hội đồng chấm độc lập, kèm bài luyện coding có đồng hồ và tự kiểm biên.</p></div>

<p><strong>Liên tưởng đời thường:</strong> ngồi im lặng suốt vòng code trực tiếp giống như đi thi tự luận môn Toán mà chỉ ghi mỗi đáp số <code>42</code> ở cuối tờ giấy trắng. Dù <code>42</code> đúng thật, giám khảo độc lập không ở trong đầu bạn nên không thể cho điểm quá trình — và cũng không biết bạn tự suy luận hay học tủ từ hôm qua.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Im lặng mở đầu</span><span class="lz-t">Nhảy thẳng vào gõ code</span><span class="lz-d">Bạn bỏ qua bước hỏi ràng buộc (mảng rỗng? hai khoảng chạm nhau? trùng lặp?) rồi gõ theo phản xạ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Giấu suy luận</span><span class="lz-t">Không nói lý do chọn cách làm</span><span class="lz-d">Bạn lặng lẽ chọn hash map hoặc sắp xếp. Người phỏng vấn chỉ thấy chữ hiện lên, không thấy <em>vì sao</em> bạn bỏ phương án khác.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Phiếu chấm mỏng</span><span class="lz-t">Không có đủ bằng chứng để ghi</span><span class="lz-d">Sau buổi gọi, họ phải viết nhận xét cụ thể về tư duy, code, tự test và hợp tác. Im lặng làm phiếu chấm bị trống.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Hội đồng đọc hồ sơ</span><span class="lz-t">Kết luận "thiếu tín hiệu"</span><span class="lz-d">Người đọc phiếu chấm không hề gặp mặt bạn. Khi thiếu bằng chứng rõ ràng, hội đồng giữ chuẩn sẽ nghiêng về không tuyển.</span></div>
</div>

<div class="note-ct"><strong>Tình huống mẫu — tự vận hành notes.example khác với kể lại nó:</strong> khi Minh tự chạy một VPS 6 GB RAM (Cloudflare → nginx → Docker Compose gồm Next.js, Express, PostgreSQL, Redis và ảnh trên Cloudflare R2), người vận hành phải tự đưa ra rất nhiều quyết định kỹ thuật — chẳng hạn build ảnh Docker ở máy nhà 8 nhân / 32 GB rồi đẩy lên registry để VPS chỉ kéo về, tránh lỗi hết RAM <code>Exited (137)</code> và tránh cache build phình 7,6 GB trên đĩa chứa PostgreSQL. Nhưng trong phòng phỏng vấn, chừng đó kinh nghiệm không hiện lên phiếu chấm nếu bạn không nói thành tiếng <em>ràng buộc</em> (VPS 6 GB dùng chung với CSDL), <em>phương án đã thử</em> (build ngay trên VPS) và <em>lý do đổi cách làm</em>.</div>

<p>Hãy thử ngay một nhịp giải chuẩn có đồng hồ và tự kiểm biên trên bài toán quen thuộc của đồ án <strong>LabFlow</strong>: kiểm tra xem danh sách lịch đặt phòng lab có hai lịch nào chồng giờ nhau không. Trước khi gõ, người làm chắc tay sẽ hỏi một câu làm rõ — <em>"Hai ca chạm đầu đuôi như <code>[9, 10)</code> và <code>[10, 11)</code> có tính là trùng không ạ?"</em> — nêu hướng sắp xếp (<code>O(n log n)</code> thời gian, <code>O(n)</code> bộ nhớ thêm vì tạo bản sao không sửa mảng gốc), viết code gọn rồi tự chạy đủ ca biên. Dưới đây là lời giải chạy thật bằng cả <strong>Python</strong> (cho hướng AI Engineer) và <strong>JavaScript</strong> (cho chuyên ngành Node.js), kèm 6 ca kiểm thử biên và đo tốc độ trên 50.000 lịch giả lập:</p>

<pre><code class="language-python"><span class="tok-comment"># 02-timed-drill.py — Kiểm tra trùng lịch phòng lab LabFlow (Python 3.11+, chỉ thư viện chuẩn)</span>
import random
import time


def has_booking_conflict(intervals: list[tuple[int, int]]) -&gt; bool:
    """Trả về True nếu có hai lịch [start, end) chồng nhau.
    Hai lịch chạm nhau như (9, 10) và (10, 11) KHÔNG tính là trùng.
    Thời gian: O(n log n), Bộ nhớ thêm: O(n) cho bản sao đã sắp xếp.
    """
    if len(intervals) &lt; 2:
        return False
    ordered = sorted(intervals, key=lambda x: (x[0], x[1]))
    for i in range(1, len(ordered)):
        prev_end = ordered[i - 1][1]
        curr_start = ordered[i][0]
        if curr_start &lt; prev_end:
            return True
    return False


def run_tests() -&gt; None:
    cases = [
        ("empty list", [], False),
        ("single booking", [(9, 11)], False),
        ("touching slots [9,10) &amp; [10,11)", [(9, 10), (10, 11)], False),
        ("unsorted non-overlapping", [(14, 16), (8, 10), (10, 12)], False),
        ("partial overlap", [(9, 12), (11, 13)], True),
        ("duplicate exact slot", [(13, 15), (13, 15)], True),
    ]
    for name, data, expected in cases:
        got = has_booking_conflict(data)
        assert got == expected, f"FAIL {name}: expected {expected}, got {got}"
    print(f"OK {len(cases)}/{len(cases)} (edge-case tests passed)")


def benchmark_synthetic(n: int = 50_000) -&gt; None:
    rng = random.Random(42)
    <span class="tok-comment"># Tạo n khung giờ 10 phút không chồng nhau rồi xáo trộn để buộc thuật toán phải sắp xếp thật</span>
    slots = [(i * 10, i * 10 + 10) for i in range(n)]
    rng.shuffle(slots)

    t0 = time.perf_counter()
    conflict = has_booking_conflict(slots)
    elapsed_ms = (time.perf_counter() - t0) * 1000
    print(
        f"Synthetic benchmark (n={n:,}, seed=42): conflict={conflict}, "
        f"time={elapsed_ms:.2f} ms"
    )


if __name__ == "__main__":
    run_tests()
    benchmark_synthetic()</code></pre>

<div class="out">OK 6/6 (edge-case tests passed)
Synthetic benchmark (n=50,000, seed=42): conflict=False, time=21.91 ms</div>
<p><em>(Dữ liệu tổng hợp, một lần chạy đo trên máy soạn macOS arm64, Python 3.14.6 — máy bạn sẽ cho thời gian khác.)</em></p>

<p>Và đây là đúng thuật toán đó viết bằng Node.js (<code>node chay/pvbt-0-9-bat-dau-khi-khong-co/02-timed-drill.mjs</code>). Để ý chi tiết nhỏ <code>[...intervals].sort(...)</code> thay vì gọi <code>intervals.sort(...)</code> trực tiếp: tránh làm biến đổi mảng đầu vào của bên gọi hàm là một thói quen làm sản phẩm mà người chấm rất để ý:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 02-timed-drill.mjs — Kiểm tra trùng lịch phòng lab LabFlow (JavaScript / Node.js)</span>
import assert from 'node:assert/strict';

function hasBookingConflict(intervals) {
  if (intervals.length &lt; 2) return false;
  const ordered = [...intervals].sort((a, b) =&gt; a[0] - b[0] || a[1] - b[1]);
  for (let i = 1; i &lt; ordered.length; i++) {
    if (ordered[i][0] &lt; ordered[i - 1][1]) return true;
  }
  return false;
}

const cases = [
  ['empty list', [], false],
  ['single booking', [[9, 11]], false],
  ['touching slots [9,10) &amp; [10,11)', [[9, 10], [10, 11]], false],
  ['unsorted non-overlapping', [[14, 16], [8, 10], [10, 12]], false],
  ['partial overlap', [[9, 12], [11, 13]], true],
  ['duplicate exact slot', [[13, 15], [13, 15]], true],
];

for (const [name, data, expected] of cases) {
  assert.equal(hasBookingConflict(data), expected, &#96;FAIL &#36;{name}&#96;);
}
console.log(&#96;OK &#36;{cases.length}/&#36;{cases.length} (edge-case tests passed)&#96;);

<span class="tok-comment">// Xáo trộn cố định bằng seed=42 trên 50.000 khung giờ tổng hợp</span>
const n = 50_000;
const slots = Array.from({ length: n }, (_, i) =&gt; [i * 10, i * 10 + 10]);
let seed = 42;
for (let i = n - 1; i &gt; 0; i--) {
  seed = (seed * 1664525 + 1013904223) &gt;&gt;&gt; 0;
  const j = seed % (i + 1);
  [slots[i], slots[j]] = [slots[j], slots[i]];
}

const t0 = performance.now();
const conflict = hasBookingConflict(slots);
const elapsedMs = performance.now() - t0;
console.log(
  &#96;Synthetic benchmark (n=&#36;{n.toLocaleString('en-US')}, seed=42): conflict=&#36;{conflict}, time=&#36;{elapsedMs.toFixed(2)} ms&#96;
);</code></pre>

<div class="out">OK 6/6 (edge-case tests passed)
Synthetic benchmark (n=50,000, seed=42): conflict=false, time=13.35 ms</div>
<p><em>(Dữ liệu tổng hợp, một lần chạy đo trên máy soạn macOS arm64, Node 26.8.1 — máy bạn sẽ cho thời gian khác.)</em></p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nghĩ rằng "code chạy qua hết test là chắc đậu vòng này".</strong> Ở vòng tuyển big tech, ra đúng đáp án mới là điều kiện cần, chưa phải toàn bộ phiếu chấm. Nếu bạn im lặng suốt hai mươi phút, tự ý làm biến đổi mảng đầu vào, phải đợi nhắc ba lần mới kiểm tra mảng rỗng hoặc ca chạm đầu đuôi, hay không giải thích được vì sao chọn <code>O(n log n)</code> thay vì <code>O(n²)</code>, nhận xét ghi lại vẫn có thể nghiêng về không tuyển. Xem <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-3-cham-big-tech">Bài 2.3</a> để biết chi tiết cách big tech chấm tín hiệu vòng coding.</p></div>

<h3>Lỗ hổng 2 — Luyện thuật toán mà bỏ behavioral</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">IT Interview Prep 2.2</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-3-4-ngan-hang">3.4</a>: cấu trúc STAR+L, thói quen nói "em" thay vì "nhóm em", và ngân hàng 30 câu hỏi hành vi cơ bản. Ở đây ta đi sâu vào chỗ khác biệt của big tech: behavioral là <em>cửa chặn (veto) và thước đo cấp bậc (leveling)</em> chứ không phải phần hỏi xã giao cho vui.</p></div>

<p><strong>Liên tưởng đời thường:</strong> cày hàng trăm bài thuật toán rồi để phần behavioral "tối hôm trước nghĩ tạm vài câu" giống như ôn thi khối ba môn mà bỏ trắng một môn có điểm liệt. Toán được 9 điểm vẫn rớt nếu môn kia dưới ngưỡng tối thiểu.</p>

<p>Trên trang tuyển dụng chính thức của Amazon (<code>amazon.jobs</code>), hãng nói thẳng rằng người phỏng vấn đánh giá ứng viên dựa trên bộ <strong>Leadership Principles</strong> (các nguyên tắc lãnh đạo) xuyên suốt các vòng, không chỉ gói gọn trong một buổi nói chuyện với HR (bạn nên mở trực tiếp trang chính thức ở cuối bài để đọc nguyên văn). Trang tuyển dụng chính thức của Google cũng mô tả phỏng vấn có cấu trúc đo cả tư duy, năng lực chuyên môn lẫn hành vi làm việc nhóm. Ở nhóm công ty này, một vòng behavioral yếu gây ra hai hậu quả thật: hoặc <strong>đánh trượt trực tiếp (veto)</strong> dù bạn giải xong bài code, hoặc <strong>hạ cấp bậc (down-leveling)</strong> vì câu chuyện chỉ cho thấy bạn làm theo vé giao sẵn thay vì biết tự làm chủ bài toán mơ hồ.</p>

<p>Điều tách biệt một câu chuyện đạt chuẩn big tech khỏi câu chuyện trả lời qua loa là <strong>chịu được năm tầng câu hỏi đào sâu "vì sao"</strong> và có <strong>biện pháp phòng ngừa ở mức hệ thống</strong>. Hãy đặt hai câu chuyện có thật cạnh nhau — một vụ nổi tiếng trong ngành và một vụ từ chính dự án của bạn:</p>
<ul>
  <li><strong>Sự cố mẫu trong ngành — GitLab.com sập cơ sở dữ liệu ngày 31/01/2017:</strong> theo báo cáo sau sự cố chính thức của GitLab (đăng ngày 10/02/2017, link ở cuối bài), trong lúc xử lý nhân bản PostgreSQL bị kẹt, một kỹ sư đã chạy nhầm lệnh <code>rm -rf</code> vào thư mục dữ liệu production, làm mất dữ liệu và khiến dịch vụ gián đoạn nhiều giờ. Thay vì giấu lỗi hay đổ hết lên đầu một cá nhân, GitLab công khai quá trình khôi phục, kiểm toán vì sao cả năm cơ chế sao lưu đều không cứu được lúc đó, rồi sửa quy trình và công cụ (như cảnh báo rõ ở dấu nhắc lệnh và tự động kiểm tra bản sao lưu). Sách SRE của Google gọi đây là <strong>văn hoá postmortem không đổ lỗi (blameless postmortem)</strong> — tìm cách sửa hệ thống để cùng một sơ suất của con người không thể lặp lại lần hai.</li>
  <li><strong>Câu chuyện mẫu — sự cố phát hành app desktop của notes.example ngày 11–12/03/2026:</strong> nhiều phiên làm việc cùng bấm phát hành khiến số phiên bản bị tăng tới <strong>11 lần trong 4,5 giờ</strong>; một số phiên bản tăng xong nhưng không bao giờ được phát hành (ai cũng tưởng xong rồi), còn một phiên bản bị dựng hai lượt chồng lên cùng một bản phát hành. Khi đào sâu nguyên nhân gốc, bạn phát hiện một sự thật kỹ thuật quan trọng: cấu hình <code>concurrency:</code> của GitHub Actions chỉ <em>xếp hàng (queue)</em> các lượt chạy chồng nhau chứ không <em>chặn</em> việc phát hành trùng. Cách sửa ở mức hệ thống là gom về một script phát hành duy nhất kiểm tra "không có lượt dựng nào đang chạy" và "số phiên bản chưa từng công bố", kiểm lại danh sách tệp sau khi dựng, cộng thêm một chốt chặn thứ hai ngay trong workflow để từ chối dựng đè bản đã công bố.</li>
</ul>

<p>Thấy vì sao câu chuyện phát hành app desktop này (hoặc vụ ngày <strong>02/05/2026</strong> khi chạy test ở máy cá nhân với khoá R2 thật làm rác <strong>64 tệp</strong> lên bucket production và gửi email báo cáo thật ra ngoài, dẫn tới việc dựng "hộp cát" lưu trữ và email tự bật khi chạy test) cực kỳ có giá ở Chương 7 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-7-2-leadership-principles">Bài 7.2</a>) chưa? Mọi chi tiết đều thật, con số truy ra từ log thật, và dù người phỏng vấn hỏi xoáy năm tầng ("tại sao <code>concurrency:</code> không chặn?", "tại sao cần tới chốt thứ hai trong workflow?") bạn vẫn trả lời rành mạch. Tuyệt đối không bịa số lượng người dùng hay phần trăm thành tích — tinh thần làm chủ thật ở quy mô nhỏ luôn thắng con số phóng đại không kiểm chứng được.</p>

<h3>Lỗ hổng 3 — Tiếng Anh tắc khi căng thẳng</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-8-4-khi-khong-hieu">IT Interview Prep 8.4</a> và <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-0-9-bat-dau-khi-khong-co">Tiếng Anh kỹ thuật đi làm (2/2)</a>: năm nước đi cứu nguy khi không hiểu câu hỏi và cái giá của việc im lặng hay nói mơ hồ khi đi làm. Ở đây ta mổ xẻ riêng <em>cú nghẽn tải nhận thức (cognitive load)</em> xảy ra trong vòng phỏng vấn 45 phút với người nước ngoài.</p></div>

<p><strong>Liên tưởng đời thường:</strong> đọc tài liệu tiếng Anh thoải mái ở bàn học giống như thuộc biển báo giao thông trên sách. Nói tiếng Anh trong vòng phỏng vấn 45 phút với một giọng nói lạ trong lúc đang gỡ một lỗi sai chỉ số mảng giống như <strong>lần đầu lái xe số sàn giữa giờ tan tầm ở ngã tư đông</strong>: não bạn bị chia ba giữa thuật toán, chân côn và đường lạ nên rất dễ tắt máy.</p>

<p>Rất nhiều sinh viên CNTT chủ quan ở mảng này vì ngày nào cũng đọc tài liệu MDN, PostgreSQL hay thông báo lỗi tiếng Anh trơn tru. Đọc là nhận diện thụ động; còn phỏng vấn là tự tạo câu nói chủ động dưới đồng hồ đếm ngược. Khi tải nhận thức vượt ngưỡng, có hai lỗi làm bạn mất điểm rất nhanh: im bặt suốt 90 giây (bên kia màn hình nhìn y hệt "đứng hình không có hướng giải"), hoặc gật đầu "Yes" khi mới hiểu nửa câu hỏi rồi tốn 15 phút giải nhầm bài toán.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Dừng trung thực</span><span class="lz-t">Mua 5–10 giây bằng lời</span><span class="lz-d">Nói thẳng "Let me take five seconds to organize my thoughts" thay vì im lặng trống rỗng.</span></div>
<div class="lz-step"><span class="lz-k">2. Neo bằng từ khoá</span><span class="lz-t">Diễn đạt lại ràng buộc</span><span class="lz-d">Nhắc lại 2–3 danh từ mấu chốt ("non-overlapping", "in-place", "p95 latency") để chắc mình nghe đúng đề.</span></div>
<div class="lz-step"><span class="lz-k">3. Chỉ vào ví dụ nhỏ</span><span class="lz-t">Nói câu ngắn, bỏ ngữ pháp rườm rà</span><span class="lz-d">Dò bằng <code>[9,10)</code> và <code>[10,11)</code>. Câu ngắn ("Sort first. Then scan once.") rõ hơn câu ghép dài dễ vấp.</span></div>
<div class="lz-step"><span class="lz-k">4. Tự sửa một lần</span><span class="lz-t">Sửa rõ rồi đi tiếp</span><span class="lz-d">Nói nhầm thì nói "Actually, I meant O(n log n), not O(n)" đúng một lần — đừng xin lỗi ba lần làm tụt nhịp.</span></div>
</div>

<p>Hãy để tấm thẻ tự chấm bốn dòng dưới đây ngay cạnh màn hình mỗi khi bạn ghi âm luyện nói (Chương 8, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-2-lam-ro">Bài 8.2</a>, sẽ mở rộng thành trọn bộ mẫu câu cho từng pha coding và system design):</p>

<pre><code class="language-text">=== THẺ GỠ TẮC TIẾNG ANH &amp; TỰ CHẤM BẢN GHI ÂM ===
1. HỎI LÀM RÕ TRƯỚC KHI CODE:
   "Just to make sure: are touching slots [9,10) and [10,11) a conflict?"
2. DỪNG TRUNG THỰC (KHÔNG IM LẶNG QUÁ 25 GIÂY):
   "Good question. Give me ten seconds to trace a small example."
3. QUÊN MỘT TỪ VỰNG KHI ĐANG NÓI:
   Tả chức năng bằng từ đơn giản thay vì đứng hình lục từ điển trong đầu
   ("the process that checks every 60 seconds" thay vì tắc ở từ "reaper").
4. SAU MỖI PHIÊN GHI ÂM 15 PHÚT, ĐẾM ĐÚNG 4 MỤC:
   [ ] Khoảng im lặng dài nhất (đích: &lt;= 20 giây)
   [ ] Có nhắc lại ràng buộc đề trước khi bắt đầu không? (Có/Không)
   [ ] Có nêu độ phức tạp / đánh đổi bằng câu ngắn không? (Có/Không)
   [ ] Ghi 1 từ kỹ thuật bị vấp -&gt; đọc to rõ 5 lần.</code></pre>

<h3>Nếu… thì sao? Và góc kẻ xấu: AI giấu giếm, thi hộ OA và bẫy lừa đảo</h3>
<p><strong>Nếu ba tuần nữa bạn bất ngờ nhận lời mời phỏng vấn thật, trong khi mới đang ở tháng thứ hai của kế hoạch 24 tháng thì sao?</strong> Cứ đi thi. Đừng hoảng rồi cố nhồi 150 bài trong 14 ngày. Tạm dừng học chủ đề mới, chỉ tập trung đúng hai việc: ôn chắc 5–6 câu chuyện của chính bạn (dự án tự chạy, đồ án nhóm, kỳ thực tập) và làm các buổi bấm giờ 45 phút có nói thành tiếng, rồi coi buổi thật đó là một lần đo đạc cực kỳ đắt giá. Nhiều công ty cho ứng viên nộp lại sau một khoảng thời gian chờ (thời gian cụ thể tuỳ từng công ty — luôn kiểm tra trên trang hỏi đáp chính thức của chính họ).</p>

<p><strong>Nếu rơi vào tuần thi cuối kỳ ở trường hoặc tuần chạy deadline OJT làm bạn mất bốn buổi tối thì sao?</strong> Chuyển ngay sang <em>số bảo trì (maintenance gear)</em> — 3,5 giờ/tuần thay vì 8 giờ/tuần (mô phỏng ngay bên dưới) — tuyệt đối không bỏ hẳn. Hai bài ôn ngắn và 10 phút nói tiếng Anh mỗi ngày giữ cho bánh đà không dừng; nghỉ bặt một tháng mới là thứ buộc bạn phải cày lại từ đầu.</p>

<p><strong>Góc kẻ xấu — gian lận AI, dịch vụ làm hộ OA và bẫy "bao đậu":</strong></p>
<ul>
  <li><strong>Mở trợ lý AI giấu ở màn hình phụ trong lúc làm OA hoặc vòng trực tiếp:</strong> các nền tảng làm bài kiểm tra trực tuyến như HackerRank hay CodeSignal (xem trang hỗ trợ chính thức của họ) có cơ chế giám sát, ghi nhận chuyển tab và kiểm tra đạo code; còn ở vòng phỏng vấn trực tiếp, kỹ sư nhìn ra ngay khoảng ngừng bất thường, ánh mắt đảo đọc, đoạn code bỗng dưng hoàn hảo nhưng không giải thích nổi vì sao viết dòng đó. Bị phát hiện đồng nghĩa với dừng quy trình ngay lập tức và có thể mất quyền nộp lại.</li>
  <li><strong>Thuê người thi hộ OA hoặc mua đề rò rỉ vi phạm NDA (thoả thuận bảo mật):</strong> kể cả lọt qua OA nhờ người khác, vòng trực tiếp sau đó vẫn bóc trần khoảng trống ngay lập tức; việc mua bán hoặc chia sẻ câu hỏi thuộc phạm vi bảo mật còn vi phạm cam kết bạn đã ký với công ty.</li>
  <li><strong>Cách dùng AI <em>trung thực</em> khi tự luyện:</strong> hãy dùng LLM như một người phỏng vấn thử khó tính <em>sau khi bạn tự giải xong</em> — nhờ nó đóng vai người hỏi xoáy năm câu "vì sao" vào câu chuyện STAR của bạn, chỉ ra ca biên bạn sót trong <code>02-timed-drill.py</code>, hoặc sửa cho ngắn gọn bản chép lời tiếng Anh bạn vừa tự ghi âm. AI chỉ giúp bạn mạnh lên khi chính bạn tự nâng tạ trước.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "em cứ để sẵn AI ở màn hình phụ cho yên tâm, bí quá mới liếc".</strong> Một tấm lưới an toàn gian dối không làm bạn bình tĩnh hơn; nó chỉ tạo thêm nỗi lo bị lộ và tước mất khả năng tự xoay xở khi bí. Khi bấm giờ tự luyện, tắt sạch trợ lý sinh code — chỉ bật lên ở bước rút kinh nghiệm sau khi đã hết giờ.</p></div>

<h3>Kế hoạch theo tuần và mốc 6–12–24 tháng thực tế</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-11-1-lo-trinh">Coding Interview Prep 11.1</a> (lộ trình DSA 4–6 tuần từng ngày), <a href="/courses/interview-prep/learn?lessonSlug=pv-0-9-bat-dau-khi-khong-co">IT Interview Prep (2/2)</a> (kế hoạch 4 tuần chuẩn bị OJT), và <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-1-5-he-thong-ngay">Nâng cấp bản thân 1.5</a> (sàn thời gian hằng ngày và luật "không bỏ hai lần liền"). Ở đây ta nâng nhịp đó lên thành kế hoạch 6–12–24 tháng đi cùng bậc thang sự nghiệp.</p></div>

<p><strong>Liên tưởng đời thường:</strong> đi từ sinh viên chuẩn bị thực tập OJT tới công ty khu vực (Shopee, Grab) rồi big tech toàn cầu giống như <strong>leo núi cao qua từng trạm nghỉ (base camp)</strong>, không phải chạy nước rút một mạch từ chân núi lên đỉnh. Mỗi trạm nghỉ cho bạn kinh nghiệm làm thật, câu chuyện sâu hơn và bằng chứng đo được trước khi bước sang chặng tiếp theo.</p>

<p>Một thời khoá biểu đòi hỏi học 4 tiếng mỗi tối sẽ sập ngay ở tuần thứ ba. Thay vào đó, hãy chốt một ngân sách <strong>8 giờ cho tuần bình thường</strong> và một <strong>số bảo trì 3,5 giờ</strong> thiết kế sẵn cho tuần thi cử hoặc tuần cao điểm OJT (ước tính cứ 4 tuần có 1 tuần bận):</p>

<table>
  <thead>
    <tr><th>Trụ cột</th><th>Tuần thường (8 giờ)</th><th>Tuần bảo trì (3,5 giờ)</th><th>Việc cụ thể &amp; nơi luyện</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Coding có giờ</strong></td><td>3,5 giờ (3 phiên)</td><td>1,5 giờ (2 lượt ôn)</td><td>Giải 1 bài medium trong 35–40 phút trên <code>/codelab</code> (kết hợp <a href="/courses/dsa-interview">Coding Interview Prep</a>), nói thành tiếng, tự viết assert ca biên, ghi sổ lỗi (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-5-ke-hoach-luyen">Bài 2.5</a>).</td></tr>
    <tr><td><strong>2. Design / Chuyên sâu vị trí</strong></td><td>2,0 giờ</td><td>0,5 giờ</td><td>Xoay vòng <a href="/courses/system-design">System Design</a> + gỡ lỗi SRE (nếu theo hướng DevOps/SRE) hoặc <a href="/courses/llm-apps">LLM Apps</a> / các khoá ML (nếu theo hướng AI Engineer). Viết 1 ghi chú ngắn về thiết kế hoặc sự cố.</td></tr>
    <tr><td><strong>3. Kho chuyện behavioral</strong></td><td>1,0 giờ</td><td>0,5 giờ</td><td>Ghi lại 1 tình huống thật từ kỳ thực tập, đồ án hoặc dự án bạn tự chạy ngay lúc log và mốc giờ còn nóng; tập trả lời 3 câu đào sâu "vì sao".</td></tr>
    <tr><td><strong>4. Nói tiếng Anh</strong></td><td>1,5 giờ (15 phút × 6)</td><td>1,0 giờ (10 phút × 6)</td><td>Tự ghi âm 2–3 phút giải thích một lỗi, một sơ đồ kiến trúc hoặc một lời giải code; nghe lại và chấm theo thẻ 4 mục ở trên.</td></tr>
  </tbody>
</table>

<p>8 giờ một tuần nghe có vẻ ít — liệu có đủ không? Hãy chạy thật chương trình mô phỏng ngân sách giờ (<code>node chay/pvbt-0-9-bat-dau-khi-khong-co/03-weekly-planner.mjs</code>) với giả định ghi rõ (3 tuần thường + 1 tuần bảo trì trong mỗi chu kỳ 4 tuần) để thấy con số cộng dồn sau 6, 12 và 24 tháng — bạn có thể tự sửa các hằng số cho khớp đúng lịch của mình:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-weekly-planner.mjs — Mô phỏng ngân sách giờ luyện 6–12–24 tháng</span>
<span class="tok-comment">// Giả định: 8 giờ/tuần bình thường, 3,5 giờ/tuần bảo trì (cứ 4 tuần có 1 tuần bận).</span>

const NORMAL_WEEK = {
  codingHours: 3.5,     <span class="tok-comment">// ~3 bài có giờ/tuần trên /codelab + ôn sổ lỗi</span>
  designOrRoleHours: 2, <span class="tok-comment">// System design hoặc học SRE/AI + 1 ghi chú ngắn</span>
  behavioralHours: 1,   <span class="tok-comment">// 1 nháp câu chuyện STAR hoặc 15 phút tập hỏi xoáy</span>
  englishHours: 1.5,    <span class="tok-comment">// 15 phút/ngày x 6 ngày nói thành tiếng + ghi âm</span>
};

const MAINTENANCE_WEEK = {
  codingHours: 1.5,     <span class="tok-comment">// 2 bài ôn ngắn để không đứt mạch thói quen</span>
  designOrRoleHours: 0.5,
  behavioralHours: 0.5,
  englishHours: 1.0,    <span class="tok-comment">// 10 phút/ngày x 6 ngày</span>
};

function simulate(totalWeeks) {
  const totals = {
    normalWeeks: 0,
    maintWeeks: 0,
    codingHours: 0,
    designOrRoleHours: 0,
    behavioralHours: 0,
    englishHours: 0,
  };
  for (let w = 1; w &lt;= totalWeeks; w++) {
    const isMaint = w % 4 === 0;
    const plan = isMaint ? MAINTENANCE_WEEK : NORMAL_WEEK;
    if (isMaint) totals.maintWeeks++;
    else totals.normalWeeks++;
    totals.codingHours += plan.codingHours;
    totals.designOrRoleHours += plan.designOrRoleHours;
    totals.behavioralHours += plan.behavioralHours;
    totals.englishHours += plan.englishHours;
  }
  const totalHours =
    totals.codingHours +
    totals.designOrRoleHours +
    totals.behavioralHours +
    totals.englishHours;
  return { ...totals, totalHours };
}

function bar(hours, maxHours) {
  const len = Math.round((hours / maxHours) * 24);
  return '#'.repeat(len).padEnd(24, '.');
}

const checkpoints = [
  { label: 'Moc 6 thang (26 tuan)', weeks: 26 },
  { label: 'Moc 12 thang (52 tuan)', weeks: 52 },
  { label: 'Moc 24 thang (104 tuan)', weeks: 104 },
];

console.log('=== MO PHONG NGAN SACH GIO LUYEN (8h tuan thuong / 3.5h tuan ban) ===');
console.log('Gia dinh: cu 4 tuan co 1 tuan thi/deadline chuyen sang che do bao tri.&#92;n');

for (const cp of checkpoints) {
  const r = simulate(cp.weeks);
  const estTimedProblems = Math.round(r.codingHours / 1.1);
  const estEnglishSessions = Math.round((r.englishHours * 60) / 15);
  console.log(
    &#96;&#36;{cp.label}: &#36;{r.totalHours.toFixed(1)} gio (&#36;{r.normalWeeks} tuan thuong, &#36;{r.maintWeeks} tuan bao tri)&#96;
  );
  console.log(&#96;  Coding co gio : &#36;{bar(r.codingHours, r.totalHours)} &#36;{r.codingHours.toFixed(1)}h (~&#36;{estTimedProblems} bai + so loi)&#96;);
  console.log(&#96;  Design/SRE/AI : &#36;{bar(r.designOrRoleHours, r.totalHours)} &#36;{r.designOrRoleHours.toFixed(1)}h&#96;);
  console.log(&#96;  Behavioral    : &#36;{bar(r.behavioralHours, r.totalHours)} &#36;{r.behavioralHours.toFixed(1)}h&#96;);
  console.log(&#96;  Tieng Anh noi : &#36;{bar(r.englishHours, r.totalHours)} &#36;{r.englishHours.toFixed(1)}h (~&#36;{estEnglishSessions} phien 15 phut)&#96;);
  console.log('');
}</code></pre>

<div class="out">=== MO PHONG NGAN SACH GIO LUYEN (8h tuan thuong / 3.5h tuan ban) ===
Gia dinh: cu 4 tuan co 1 tuan thi/deadline chuyen sang che do bao tri.

Moc 6 thang (26 tuan): 181.0 gio (20 tuan thuong, 6 tuan bao tri)
  Coding co gio : ##########.............. 79.0h (~72 bai + so loi)
  Design/SRE/AI : ######.................. 43.0h
  Behavioral    : ###..................... 23.0h
  Tieng Anh noi : #####................... 36.0h (~144 phien 15 phut)

Moc 12 thang (52 tuan): 357.5 gio (39 tuan thuong, 13 tuan bao tri)
  Coding co gio : ##########.............. 156.0h (~142 bai + so loi)
  Design/SRE/AI : ######.................. 84.5h
  Behavioral    : ###..................... 45.5h
  Tieng Anh noi : #####................... 71.5h (~286 phien 15 phut)

Moc 24 thang (104 tuan): 715.0 gio (78 tuan thuong, 26 tuan bao tri)
  Coding co gio : ##########.............. 312.0h (~284 bai + so loi)
  Design/SRE/AI : ######.................. 169.0h
  Behavioral    : ###..................... 91.0h
  Tieng Anh noi : #####................... 143.0h (~572 phien 15 phut)</div>

<p>Kể cả khi tháng nào cũng chừa hẳn một tuần bảo trì cho thi cử hay deadline, nhịp 8 giờ/tuần vẫn tích luỹ thành <strong>181 giờ sau 6 tháng</strong>, <strong>357,5 giờ sau 12 tháng</strong> và <strong>715 giờ sau 24 tháng</strong> (ước khoảng 284 bài coding có giờ kèm sổ lỗi và ~572 phiên luyện nói tiếng Anh 15 phút). Giờ hãy gắn số giờ đó với các <strong>mốc kiểm bằng chứng</strong> trên bậc thang sự nghiệp (xem chi tiết từng chặng ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Chương 10</a>, kết hợp các lộ trình <a href="/roadmap/devops">/roadmap/devops</a>, <a href="/roadmap/backend">/roadmap/backend</a> và <a href="/roadmap/ai-engineer">/roadmap/ai-engineer</a>):</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">6T</span><div class="lz-nbody"><div class="lz-ntitle">Tháng 1–6 · Trạm 1: OJT + dựng nền chắc</div><div class="lz-nsub">Bằng chứng đạt mốc: hoàn thành kỳ OJT gọn gàng và ghi nhật ký đầu việc thật; giải bài medium trên <code>/codelab</code> trong 40 phút kèm tự test biên; có 6 câu chuyện STAR có nguồn từ OJT, đồ án LabFlow và notes.example; ghi âm bài giới thiệu dự án 2 phút bằng tiếng Anh không bị im lặng kéo dài.</div></div></div>
<div class="lz-node"><span class="lz-badge">12T</span><div class="lz-nbody"><div class="lz-ntitle">Tháng 7–12 · Trạm 2: Công ty sản phẩm Việt Nam + các bài OA đầu tiên</div><div class="lz-nsub">Bằng chứng đạt mốc: vẽ và bảo vệ được 1–2 đề system design có ước lượng rõ giả định; tự diễn tập gỡ lỗi Linux/Docker trên chính hệ thống của mình (hoặc 1 tính năng LLM/ML có bước đánh giá nếu theo hướng AI — bạn sẽ học kỹ ở <a href="/courses/machine-learning">Machine Learning</a> và <a href="/courses/mlops-llmops">MLOps &amp; LLMOps</a>); hoàn thiện 10–12 câu chuyện gắn Leadership Principles; bắt đầu nộp và làm OA thật ở công ty sản phẩm Việt Nam cùng Shopee/Grab.</div></div></div>
<div class="lz-node"><span class="lz-badge">18T</span><div class="lz-nbody"><div class="lz-ntitle">Tháng 13–18 · Trạm 3: Sẵn sàng vòng tuyển khu vực (Shopee, Grab)</div><div class="lz-nsub">Bằng chứng đạt mốc: giữ phong độ đều ở bài coding medium/hard có giờ; sở hữu câu chuyện vận hành sản phẩm thật (sự cố, trần chi phí, postmortem hoặc chỉ số tính năng); quen nhịp phỏng vấn thử 45 phút hoàn toàn bằng tiếng Anh với bạn đồng hành.</div></div></div>
<div class="lz-node"><span class="lz-badge">24T</span><div class="lz-nbody"><div class="lz-ntitle">Tháng 19–24 · Trạm 4: Ứng tuyển big tech toàn cầu qua giới thiệu nội bộ</div><div class="lz-nsub">Bằng chứng đạt mốc: CV tiếng Anh may đo kèm tác động đo được, hồ sơ công khai (bài viết kỹ thuật hoặc mã nguồn mở), hoàn thành 5 buổi mô phỏng có chấm điểm (Chương 12), và xin giới thiệu nội bộ (referral) tới các vị trí mục tiêu tại Amazon/AWS, Google, Microsoft, Apple, NVIDIA hoặc Meta.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — vẽ một kế hoạch "anh hùng" 4 giờ mỗi ngày.</strong> Nhờ hào hứng ban đầu, ai cũng giữ được 4 giờ/ngày trong năm hôm đầu. Tới ngày thứ chín, một hạn nộp đồ án hay một tối sập deploy cuốn phăng buổi học, bạn thấy mình "trễ tiến độ" rồi bỏ bẵng luôn hai tháng. Duy trì đều 8 giờ/tuần (có sẵn số bảo trì 3,5 giờ) luôn đi xa hơn cú chạy nước rút 28 giờ/tuần rồi gãy ở tuần thứ hai.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Đọc qua trang hướng dẫn tuyển dụng chính thức của Amazon (<code>amazon.jobs</code>), Google (<code>google.com/about/careers</code>), Microsoft (<code>careers.microsoft.com</code>) và Meta (<code>metacareers.com</code>), cơ chế khiến ứng viên giỏi vẫn trượt rất thống nhất:</p>
<ul>
  <li><strong>Viết phiếu chấm độc lập ngay sau mỗi vòng:</strong> từng người phỏng vấn nộp nhận xét riêng trước khi trao đổi với nhau để tránh hiệu ứng "một ý kiến to tiếng kéo cả phòng". Mọi suy luận chỉ nằm trong đầu bạn sẽ không bao giờ xuất hiện trong phiếu chấm đó.</li>
  <li><strong>Đánh giá theo tập tín hiệu (signals):</strong> quyết định tổng hợp nhiều chiều — giải quyết vấn đề, chất lượng code, tự kiểm thử, giao tiếp, độ sâu vị trí và hành vi/văn hoá. Một vòng coding rất tốt không xoá được tín hiệu xấu về tinh thần đổ lỗi hay thiếu khả năng phối hợp.</li>
  <li><strong>Hội đồng hoặc người giữ chuẩn độc lập:</strong> bước chốt cuối thường có sự tham gia của người không trực tiếp phỏng vấn bạn — họ chỉ đọc tập hồ sơ viết tay (packet). Vì thế lý lẽ rõ ràng, code sạch, tự test biên và câu chuyện có nguồn là thứ bảo vệ bạn khi bạn không có mặt trong phòng họp.</li>
  <li><strong>Ghép đội sau khi qua và cơ cấu offer:</strong> ở nhiều tập đoàn lớn, bạn qua chuẩn chung trước rồi mới ghép vào đội phù hợp; thư mời nhận việc (offer) thường gồm lương cơ bản, thưởng và cổ phiếu trả dần theo năm (RSU/vesting), và việc thương lượng lịch sự là hoàn toàn bình thường (học kỹ ở Chương 9).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Để ý cách cùng một yêu cầu — biến kinh nghiệm thật thành bằng chứng kiểm chứng được — tăng dần độ khó theo cấp bậc:</p>

<p><strong>1. Mức Intern / OJT — "Kể cho anh nghe một lỗi deploy hoặc lỗi quy trình trong dự án của em và cách em xử lý."</strong></p>
<ul>
  <li><strong>Câu trả lời mẫu ngắn:</strong> "Trên notes.example, hồi tháng 3/2026 nhiều phiên cùng bấm phát hành app desktop làm số phiên bản tăng 11 lần trong 4,5 giờ và một bản bị dựng chồng hai lần vì <code>concurrency:</code> của GitHub Actions chỉ xếp hàng chứ không chặn trùng. Em gom lại thành một script phát hành duy nhất kiểm tra không có lượt dựng nào đang chạy và số phiên bản chưa từng công bố, kiểm lại tệp sau dựng, đồng thời thêm chốt chặn thứ hai trong workflow để cấm dựng đè."</li>
  <li><strong>Câu đào sâu "vì sao" tiếp theo:</strong> "Vì sao em phải thêm chốt thứ hai trong workflow khi script đã kiểm rồi?" (Gợi ý trả lời: phòng thủ nhiều lớp — ai đó vẫn có thể bấm chạy workflow trực tiếp trên giao diện GitHub mà bỏ qua script ở máy.)</li>
  <li><strong>Lỗi trả lời hay gặp:</strong> nói chung chung "CI bị lỗi nên em sửa lại file YAML", không có nguyên nhân gốc, không có con số và không có chốt phòng ngừa.</li>
</ul>

<p><strong>2. Mức 1–2 năm (New Grad / Junior → Mid) — "Kể về một lần code hoặc lệnh test của em gây ảnh hưởng ngoài ý muốn lên hệ thống thật."</strong></p>
<ul>
  <li><strong>Câu trả lời mẫu ngắn:</strong> "Ngày 02/05/2026, khi chạy dev/test ở máy cá nhân với khoá Cloudflare R2 thật, rác test bị đẩy thẳng lên bucket production gồm 64 tệp và một lượt chạy tự động gửi email báo cáo thật ra địa chỉ giả gây hàng chục thư trả về. Em dọn tay 64 tệp đó, rồi dựng hộp cát lưu trữ và email bắt buộc tự bật ở mọi môi trường không phải production."</li>
  <li><strong>Câu đào sâu "vì sao" tiếp theo:</strong> "Sao em không chỉ ghi cảnh báo vào README thay vì viết hộp cát trong code?" (Gợi ý trả lời: khi gấp deadline con người luôn có thể quên đọc checklist; rào chắn bằng code chặn sai sót ngay cả lúc mình mệt.)</li>
  <li><strong>Lỗi trả lời hay gặp:</strong> giấu sự cố, đổ lỗi cho công cụ/đồng đội, hoặc trả lời "em chưa từng làm hỏng gì".</li>
</ul>

<p><strong>3. Mức 1–2 năm (Vòng coding trực tiếp / áp lực tiếng Anh) — "Em tối ưu được thêm không, hoặc nếu hai lịch chạm đầu đuôi cũng tính là trùng thì sửa thế nào?"</strong></p>
<ul>
  <li><strong>Câu trả lời mẫu ngắn:</strong> "Cho em năm giây kiểm điểm nghẽn ạ. Hiện bước sắp xếp chiếm chi phí chính là <code>O(n log n)</code> thời gian và <code>O(n)</code> bộ nhớ thêm do em tạo bản sao mảng. Nếu hai ca chạm nhau như <code>[9,10)</code> và <code>[10,11)</code> cũng tính là trùng, em đổi điều kiện so sánh <code>&lt;</code> thành <code>&lt;=</code> và cập nhật ngay ca test biên tương ứng trước."</li>
  <li><strong>Câu đào sâu "vì sao" tiếp theo:</strong> "Vì sao em sao chép mảng thay vì sắp xếp tại chỗ (in-place)?" (Gợi ý trả lời: để không vô tình làm thay đổi dữ liệu của hàm gọi; nếu bộ nhớ rất hạn chế, em sẽ hỏi xác nhận với bên gọi rồi sắp xếp tại chỗ để đưa bộ nhớ thêm về <code>O(1)</code>.)</li>
  <li><strong>Lỗi trả lời hay gặp:</strong> im lặng đứng hình cả phút, hoặc đổi vội dấu <code>&lt;</code> thành <code>&lt;=</code> mà không nêu đánh đổi và quên kiểm lại bộ test.</li>
</ul>

<p><strong>4. Mức 3+ năm (Mid → Senior / SDE II) — "Kể về một rủi ro vận hành lặp đi lặp lại mà em phát hiện và cách em thiết kế lại quy trình."</strong></p>
<ul>
  <li><strong>Câu trả lời mẫu ngắn:</strong> "Tháng 7/2026, cơ chế tự deploy khi push lên <code>main</code> khiến hai lượt deploy đua nhau, gây lỗi 500 trên feed do schema CSDL đi sau ảnh mới và ba ngày sau lại gây <code>Exited (137)</code> kèm container mồ côi. Em bỏ hẳn deploy-khi-push, chuẩn hoá về một script deploy chạy tay theo đúng trình tự, rồi tới tháng 4 tiếp tục chốt cứng mã commit SHA ngay từ đầu sau lần script đẩy nhầm 19 commit chưa deploy lên GitHub."</li>
  <li><strong>Câu đào sâu "vì sao" tiếp theo:</strong> "Bỏ tự động deploy khi push thì em chấp nhận đánh đổi điều gì?" (Gợi ý trả lời: tăng thêm một bước bấm tay có chủ đích để đổi lấy thứ tự chắc chắn trên kiến trúc một VPS; khi đội và hạ tầng lớn hơn, có thể khôi phục tự động bằng pipeline CD có khoá tuần tự.)</li>
  <li><strong>Lỗi trả lời hay gặp:</strong> chỉ kể thao tác khởi động lại container mà không nói tới sự đánh đổi và hướng mở rộng khi hệ thống lớn hơn.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/pvbt-0-9-bat-dau-khi-khong-co/01-signal-sim.mjs</code> trên máy bạn. Sao chép sang một tệp nháp của riêng bạn rồi tự nhập điểm trung thực hiện tại trên bốn chiều (code, giao tiếp, tự test, behavioral) để xem chiều nào đang là điểm chạm cảnh báo hội đồng đầu tiên.</li>
<li>Chạy cả hai tệp <code>.venv/bin/python chay/pvbt-0-9-bat-dau-khi-khong-co/02-timed-drill.py</code> (hoặc <code>python3</code> trên máy bạn) và <code>node chay/pvbt-0-9-bat-dau-khi-khong-co/02-timed-drill.mjs</code>. Xác nhận cả hai đều in <code>OK 6/6</code>. Bật ghi âm điện thoại 3 phút, giải thích lời giải <code>has_booking_conflict</code> cùng ca biên chạm đầu đuôi bằng tiếng Anh, rồi tự đo khoảng im lặng dài nhất theo thẻ 4 mục.</li>
<li>Chạy <code>node chay/pvbt-0-9-bat-dau-khi-khong-co/03-weekly-planner.mjs</code>. Chỉnh <code>NORMAL_WEEK</code> và <code>MAINTENANCE_WEEK</code> trong bản sao riêng cho khớp lịch học university/OJT thật của bạn, rồi đặt cố định đúng 8 giờ đó lên lịch 7 ngày tới.</li>
<li>Viết ra <strong>một</strong> sự cố hoặc lỗi thật từ chính dự án của bạn (không chép lại ví dụ trong bài) bằng 4 gạch đầu dòng (Bối cảnh, Cái gì hỏng, Bạn sửa gì trong code/quy trình, Bằng chứng đo được) để mở sổ câu chuyện behavioral.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn thấy <code>OK 6/6</code> ở cả Python lẫn JavaScript, có một bản ghi âm tiếng Anh dài khoảng 3 phút kèm số giây im lặng dài nhất đã đo, có 8 giờ đã khoá lịch cho tuần tới (kèm phương án bảo trì 3,5 giờ), và có một mục sự cố thật đầu tiên trong sổ behavioral.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Insufficient signal (thiếu tín hiệu)</span><span class="v">Kết luận khi ứng viên im lặng hoặc không giải thích/kiểm thử đủ để hội đồng xác nhận năng lực — dù code cuối cùng có chạy.</span></div>
  <div class="kv"><span class="k">Behavioral veto (phủ quyết từ vòng hành vi)</span><span class="v">Quyết định không tuyển khi tín hiệu về tinh thần làm chủ, trung thực hoặc hợp tác dưới chuẩn, bất kể điểm coding cao.</span></div>
  <div class="kv"><span class="k">Down-leveling (xếp bậc thấp hơn kỳ vọng)</span><span class="v">Vẫn nhận offer nhưng ở cấp bậc thấp hơn vị trí nộp ban đầu vì câu chuyện thiết kế hoặc hành vi cho thấy phạm vi làm chủ hẹp hơn.</span></div>
  <div class="kv"><span class="k">Cognitive load (tải nhận thức)</span><span class="v">Tổng lượng việc não phải xử lý cùng lúc; trong phỏng vấn quốc tế, chia não cho thuật toán, nói to và tiếng Anh dễ gây tắt nhịp.</span></div>
  <div class="kv"><span class="k">Blameless postmortem (tổng kết sự cố không đổ lỗi)</span><span class="v">Phân tích sự cố tập trung sửa lỗ hổng hệ thống và rào chắn quy trình thay vì tìm cá nhân để phạt.</span></div>
  <div class="kv"><span class="k">Maintenance gear (số bảo trì)</span><span class="v">Mức giờ luyện thu gọn định sẵn (ví dụ 3,5 giờ/tuần) cho tuần thi hoặc deadline để thói quen nhiều năm không bị đứt hẳn.</span></div>
  <div class="kv"><span class="k">Evidence checkpoint (mốc kiểm bằng chứng)</span><span class="v">Tiêu chí đo được ở mốc 6–12–24 tháng (số bài bấm giờ, bản ghi âm mock, kho chuyện thật) thay cho cảm giác mơ hồ "chắc mình sẵn sàng rồi".</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Vòng tuyển big tech chấm bốn trụ cột độc lập (code, giao tiếp, behavioral, độ sâu vị trí); giỏi vượt trội một mảng không che được lỗ hổng ở mảng khác.</li>
<li>Ngồi im viết code làm phiếu chấm bị mỏng, khiến hội đồng độc lập kết luận "thiếu tín hiệu" thay vì tự suy đoán giúp bạn.</li>
<li>Behavioral là cửa chặn và thước đo cấp bậc — hãy chuẩn bị câu chuyện thật có số liệu truy được và chốt phòng ngừa ở mức hệ thống, chịu được năm tầng hỏi "vì sao".</li>
<li>Tiếng Anh tắc dưới áp lực là vấn đề tải nhận thức chứ không phải thiếu từ vựng; hãy dừng 5–10 giây trung thực, nhắc lại ràng buộc và luyện ghi âm nói 15 phút mỗi ngày.</li>
<li>Tuyệt đối không dùng AI giấu giếm hay dịch vụ thi hộ khi làm OA/phỏng vấn thật; chỉ dùng AI một cách trung thực ở bước rút kinh nghiệm sau khi đã tự làm xong.</li>
<li>Nhịp bền 8 giờ/tuần kèm số bảo trì 3,5 giờ tích luỹ thành khoảng 715 giờ sau 24 tháng — đủ để leo từng trạm vững vàng từ OJT tới công ty khu vực và big tech.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Interviewing at Amazon</span><span class="lc-sub">Trang chính thức giải thích cách Amazon tổ chức vòng phỏng vấn và chấm Leadership Principles song song kỹ thuật.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/our-workplace/leadership-principles" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Leadership Principles</span><span class="lc-sub">Nguyên văn bộ nguyên tắc lãnh đạo chính thức của Amazon được dùng để chấm xuyên suốt các vòng kỹ thuật và hành vi.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How we hire</span><span class="lc-sub">Trang chính thức về phỏng vấn có cấu trúc, nhận xét độc lập và quy trình duyệt hồ sơ tại Google.</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring tips</span><span class="lc-sub">Hướng dẫn chuẩn bị chính thức của Microsoft về giao tiếp, giải quyết vấn đề và tư duy phát triển.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem sự cố cơ sở dữ liệu ngày 31/01/2017</span><span class="lc-sub">Bản postmortem công khai mẫu mực về cách phân tích nguyên nhân gốc minh bạch và sửa lỗi ở mức hệ thống.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture: Learning from Failure</span><span class="lc-sub">Vì sao tư duy tổng kết sự cố không đổ lỗi là chuẩn mực được tìm kiếm ở vòng SRE và behavioral.</span></span>
</a>
<a class="link-card" href="https://www.techinterviewhandbook.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">Tech Interview Handbook</span><span class="lc-sub">Cẩm nang mở về thói quen vòng coding, lập lịch luyện tập và chuẩn bị behavioral có cấu trúc.</span></span>
</a>

<p class="note-ct"><strong>Bước tiếp theo:</strong> mở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-1-tu-danh-gia">Bài 0.1 — Tự đánh giá</a> để chấm điểm xuất phát của chính bạn trên từng loại vòng bằng bằng chứng cụ thể thay cho cảm giác, rồi chốt danh sách công ty mục tiêu năm nay.</p>
</div>
`,
    },
    {
      title: "0.1 — Self-assessment: where you are against each loop, and the gap list|||0.1 — Tự đánh giá: bạn đứng đâu so với từng vòng, và danh sách khoảng trống",
      slug: "pvbt-0-1-tu-danh-gia",
      type: "LESSON",
      isFreePreview: true,
      description: "Chấm năng lực năm vòng phỏng vấn bằng bằng chứng đo được thay vì cảm giác, tính danh sách khoảng trống ưu tiên bằng numpy và chốt danh mục công ty mục tiêu cho năm nay.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.1 · Evidence-Based Self-Assessment</span>
<h2>Measure where you actually stand against each loop — and turn gaps into a shortlist for this year</h2>
<p class="lead">Before opening company playbooks in Chapter 1, you need an honest baseline. Gut feelings like "I know DSA fairly well" or "my English is probably fine" are the fastest way to spend three months polishing strengths while ignoring a fatal blocker — or to apply too early and burn a multi-month cooldown. In this lesson, you will score yourself across five real interview loops using <strong>verifiable evidence instead of feelings</strong>, run a 15-minute diagnostic coding check in Python and JavaScript, compute a prioritized Gap List with <code>numpy</code>, and build a three-tier target company shortlist for this year.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-0-2-ban-do-ky-nang">IT Interview Prep 0.2</a>, <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-0-1-tu-danh-gia">Technical English at Work 0.1</a>, <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-0-1-tu-danh-gia">Level Up Yourself 0.1</a>, and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-11-1-lo-trinh">Coding Interview Prep 11.1</a>: matching your resume skills against Vietnamese job descriptions, setting up a 15-minute daily English baseline, checking general personal habits, and planning a 4–6 week algorithm review schedule. We will not repeat those foundations here. This lesson goes deeper into <strong>loop-by-loop big-tech calibration, evidence caps that strip away wishful thinking, weighted gap prioritization, and a three-tier target company list for this year</strong>.</p></div>

<h3>1. Evidence over gut feeling: why self-ratings always drift upward</h3>
<p>Think of an annual medical check-up. Saying "I feel healthy today" does not replace a blood test or a blood-pressure reading — many silent conditions feel completely normal until you run a measurement. Interview readiness works the same way, and it behaves like an <strong>airline pre-flight checklist</strong>: a strong engine does not compensate for a stuck landing gear. In a multi-round regional or big-tech loop (introduced in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-8-bat-dau-tai-day">Start Here 1/2</a> and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-9-bat-dau-khi-khong-co">Start Here 2/2</a>), each round is scored independently. One weak loop is enough to trigger a rejection or a lower level.</p>

<p>Real engineering operations prove why unverified confidence fails. On <strong>22/01/2026</strong>, <code>notes.example</code> ran an older, partially built production image that did not mount the <code>/api/v1/tags</code> route, returning <code>404</code> even though the deployment felt done. The fix was replacing "looks deployed" with an automated <strong>smoke test</strong> that calls core GET routes and treats any 404 as a broken deploy. On the same platform's multi-provider LLM gateway, the error <code>Upstream stream ended without a terminal response event</code> was nearly logged as a "broken model" until re-measuring under quiet load showed it was actually caused by overlapping benchmark traffic — misdiagnosing the root cause without clean measurement wastes hours fixing the wrong component. At industry scale, the official postmortem of the <strong>GitLab.com database outage on January 31, 2017</strong> showed a painfully similar lesson: backups that had never been tested for restoration gave a false sense of safety until the day an incident demanded them. An interview skill you have never tested under a timer is an untested backup.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Level L3 · External mock (cap 5.0/5)</span><span class="lz-v">A peer, mentor, or senior engineer ran a timed round with you and filled out an independent scorecard with concrete notes. Only L3 proof unlocks scores above 3.5.</span></div>
<div class="lz-layer"><span class="lz-k">Level L2 · Timed self-artifact (cap 3.5/5)</span><span class="lz-v">You have a timestamped log you can show: a 35-minute coding run with passing edge-case tests, a 45-minute architecture sketch with numbers, a written postmortem, or a 2-minute English voice recording.</span></div>
<div class="lz-layer"><span class="lz-k">Level L1 · Untimed practice (cap 2.0/5)</span><span class="lz-v">You solved problems in an IDE without a timer, wrote notes in your head, or read docs smoothly — real work, but untested under interview pressure.</span></div>
<div class="lz-layer"><span class="lz-k">Level L0 · Gut feeling only (cap 1.0/5)</span><span class="lz-v">You watched a tutorial, understood a solution after reading it, or "think you could figure it out in the room." Under this audit rule, L0 is strictly capped at 1.0/5 regardless of confidence.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I understood the solution when I read it, so I can solve that pattern."</strong> Recognizing a finished solution uses passive recall; writing bug-free code while speaking aloud under a 35-minute clock uses active recall under cognitive load. This illusion of competence is the single largest source of inflated self-scores. Never award yourself L2 unless you closed the solution, started a stopwatch, wrote the code from a blank file, and passed edge-case tests on your own.</p></div>

<h3>2. The five-loop self-assessment rubric: coding, design, role track, behavioral, and English</h3>
<p>Rather than checking off vague technologies like "Node.js: 7/10", grade yourself against the <strong>five actual loops</strong> you will face on the ladder from Outsourcing OJT → Vietnamese product companies → Shopee/Grab → global big tech. Axis 3 (Role Track) adapts to your technical specialization from Lesson 0.8: if you aim for Backend/Fullstack (Track A), it emphasizes API/schema design, SQL query optimization, and integration testing; if you aim for DevOps/SRE (Track B), it emphasizes Linux/networking/Docker troubleshooting and reliability; if you aim for applied AI Engineer (Track C), it emphasizes ML fundamentals, LLM gateways, evaluation, and cost controls. If you choose <strong>Track D (International Remote / Relocation)</strong> or <strong>Track E (Custom)</strong> in Section 5, you still pick one core technical specialization (A, B, or C) to score Axis 3 (for instance, Track D + Backend grades Axis 3 against Backend standards while raising the bar on Interview English).</p>

<table>
  <thead>
    <tr><th>Loop</th><th>Score 1.0 (L0–L1)</th><th>Score 2.0–2.5 (L1–L2)</th><th>Score 3.0–3.5 (L2)</th><th>Score 4.0–5.0 (L3)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Coding (timed + tests)</strong></td><td>Needs hints to finish Easy problems; jumps straight to code without clarifying constraints.</td><td>Solves Easy/simple Medium in 35–45 min untimed, but misses edge cases or forgets Big-O proof.</td><td>Solves unfamiliar Medium in ≤ 35 min with stopwatch, clarifies edge cases first, writes own unit tests and analyzes time/space cleanly.</td><td>Consistently passes external timed mock rounds (Medium/Hard) while narrating trade-offs and recovering calmly from bugs.</td></tr>
    <tr><td><strong>2. System Design / Arch</strong></td><td>Names buzzwords ("add Redis, add Kafka") without explaining bottlenecks or sizing.</td><td>Draws components of own project but lacks API contracts, schema, or numbers.</td><td>Runs a structured 45-min design on a blank board with explicit assumptions, back-of-the-envelope numbers (<a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design 1.1</a>), and trade-offs.</td><td>Steers a 45-min mock design with a senior interviewer, pivots cleanly when requirements change, and identifies failure modes.</td></tr>
    <tr><td><strong>3. Role Track (Backend / SRE / AI)</strong></td><td>Copies CRUD boilerplate, Docker/Linux commands, or LLM API calls without explaining how requests, SQL queries, or failures actually work.</td><td>Builds basic CRUD endpoints or debugs own local stack/VPS (SQL errors, logs, disk space, container exit codes, or token limits) slowly by trial and error.</td><td>Has documented sample evidence for your track: e.g., REST API &amp; PostgreSQL schema design, integration tests, and SQL query optimization on LabFlow/notes.example (Backend); VPS incident logs &amp; fixes on notes.example (SRE); or multi-provider LLM gateway + cost cap + lease-based agent architecture (AI).</td><td>Passes an external role-specific mock scored by an experienced engineer: Backend API/schema design, SQL optimization &amp; integration-test review (Backend), live troubleshooting / NALSD mock (SRE), or ML/LLM system design mock (AI).</td></tr>
    <tr><td><strong>4. Behavioral (STAR + LP)</strong></td><td>Answers with vague generalities ("my team did…") and no concrete project details.</td><td>Has 3–4 STAR stories (<a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">IT Interview Prep 2.2</a>) ready, mostly at surface level.</td><td>Maintains an 8–12 story bank from real projects with verifiable facts/numbers and handles 2–3 follow-up "why" questions without contradicting details.</td><td>Handles 5-layer deep-dive questioning aligned to company principles in an external mock without blaming teammates or inventing metrics.</td></tr>
    <tr><td><strong>5. Interview English</strong></td><td>Reads technical docs slowly; freezes when asked to explain an approach aloud in English.</td><td>Gives a prepared 60-second self-intro, but loses thread when interrupted by an unexpected follow-up question.</td><td>Has 2-minute recorded English walkthroughs of a project and a coding step; pauses briefly to clarify rather than going silent &gt; 10 seconds.</td><td>Completes a full 45-minute mock round in English with clear phrasing, honest clarifying phrases, and calm self-correction.</td></tr>
  </tbody>
</table>

<div class="note-ct"><strong>Connecting to your real foundation right now:</strong> Do not undervalue real operational work you already have, and do not overclaim what you have not measured yet. On <code>notes.example</code>, Minh already operates Cloudflare → nginx → Docker Compose on a 6 GB RAM VPS, build images on an 8-core / 32 GB home machine after hitting out-of-memory <code>exit 137</code> and 7.6 GB build cache growth (and an 10/03/2026 deploy failure when disk dropped to 1.8 GB), run a multi-provider LLM gateway with daily token and two-tier spend caps, and use lease + 60-second heartbeat tracking for AI agents in TaskHub. Those are genuine <strong>L2 artifacts</strong> for Role Track and Behavioral once written down cleanly. Meanwhile, for upcoming deeper topics in DevOps/SRE and AI, you will study them thoroughly in <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>, <a href="/courses/machine-learning">Machine Learning Fundamentals</a>, and <a href="/courses/mlops-llmops">MLOps &amp; LLMOps</a>.</div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · 5 min</span><span class="lz-t">Pick one primary track</span><span class="lz-d">Choose one core technical track — A (Backend), B (DevOps/SRE), or C (AI Engineer) — to score Axis 3 (even if your capstone in Section 5 is Track D or E).</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · 35 min</span><span class="lz-t">Run short timed probes</span><span class="lz-d">15-min coding probe below + 10-min architecture sketch + 5-min STAR outline + 2-min English voice recording.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · 10 min</span><span class="lz-t">Apply the evidence cap</span><span class="lz-d">Cap every score by its proof level (L0=1.0, L1=2.0, L2=3.5, L3=5.0) — no exceptions.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · 10 min</span><span class="lz-t">Rank gaps &amp; shortlist</span><span class="lz-d">Run the numpy gap script and target classifier to lock your top two gaps and three-tier company list.</span></div>
</div>

<p>Copy the template below into your study notebook — this is the exact backbone of <strong>Milestone 0</strong> that you will finalize in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-2-lab">Lesson 0.2 Lab</a>:</p>
<pre><code class="language-text"># EVIDENCE-BACKED SELF-ASSESSMENT SHEET (TEMPLATE — MILESTONE 0)
Date: YYYY-MM-DD   |   Axis 3 Technical Track: [A: Backend / B: DevOps-SRE / C: AI Engineer]
(If you choose Capstone Track D or E in Section 5, still pick one technical track A/B/C above for Axis 3.)
Next Target Step:  [Tier 1: Outsourcing OJT / Tier 2: VN Product / Tier 3: Shopee-Grab / Tier 4: Big Tech]

| Loop                            | Feeling | EvLv | Cap | Effective | Verifiable Artifact Link / File Path              |
|---------------------------------|---------|------|-----|-----------|---------------------------------------------------|
| Coding (timed + tests)          |   /5    |  L?  |     |    /5     | e.g., timed run log + 6/6 edge-case tests         |
| System Design / Arch            |   /5    |  L?  |     |    /5     | e.g., 45-min LabFlow sketch + QPS/disk estimates  |
| Role Track (Backend / SRE / AI) |   /5    |  L?  |     |    /5     | e.g., API/SQL/test docs, VPS postmortem, LLM docs |
| Behavioral (STAR + LP)          |   /5    |  L?  |     |    /5     | e.g., story-bank.md with real dates &amp; facts       |
| Interview English               |   /5    |  L?  |     |    /5     | e.g., 2-min audio file + self-review timestamp    |</code></pre>

<h3>3. A 15-minute diagnostic coding check: runnable in Python and JavaScript</h3>
<p>Let us replace guesswork on the Coding axis with a real measurement right now. The problem below is inspired directly by the AI anti-spam rate limiter on <code>notes.example</code> (which counts user question requests per time window, not internal tool-call loops):</p>
<p><strong>Prompt:</strong> Given a list of request timestamps in integer seconds (possibly unsorted) and a non-negative integer <code>window_sec</code>, return the <strong>maximum number of requests</strong> that fall inside any closed interval <code>[t, t + window_sec]</code>.</p>
<p>Before touching code, a strong candidate spends 90 seconds asking clarifying questions aloud: <em>Are timestamps already sorted? Is the interval closed <code>[t, t + W]</code> (so timestamps 10 and 70 count together when <code>W = 60</code>) or half-open? Can multiple requests arrive at the exact same second? What should happen on an empty array or <code>W = 0</code>?</em> Once those are clear, sorting plus a two-pointer sliding window gives <code>O(n log n)</code> time and handles every edge case cleanly. Because big tech accepts both Python and JavaScript, here is the verified reference solution in both languages — run them on your machine, then practice more timed problems on <code>/codelab</code> and review edge-case testing habits in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-3-test">Coding Interview Prep 10.3</a>.</p>

<p><strong>Step 1 — Python 3.11+ reference with 6 edge-case tests and a 50,000-event synthetic benchmark</strong> (<code>chay/pvbt-0-1-tu-danh-gia/02-diagnostic-coding.py</code>):</p>
<pre><code class="language-python"><span class="tok-comment"># 02-diagnostic-coding.py — 15-minute diagnostic drill (Python 3.11+, stdlib only)</span>
import random
import time


def max_requests_in_window(timestamps: list[int], window_sec: int) -&gt; int:
    <span class="tok-comment">"""Sort + two-pointer sliding window. Time: O(n log n), Extra space: O(n)."""</span>
    if not timestamps:
        return 0
    if window_sec &lt; 0:
        raise ValueError("window_sec must be &gt;= 0")

    ordered = sorted(timestamps)
    best = 0
    left = 0
    for right, ts in enumerate(ordered):
        while ts - ordered[left] &gt; window_sec:
            left += 1
        count = right - left + 1
        if count &gt; best:
            best = count
    return best


def run_tests() -&gt; None:
    cases = [
        ("empty log", [], 60, 0),
        ("single request", [100], 60, 1),
        ("exact boundary inclusive [10, 70]", [10, 70], 60, 2),
        ("just outside boundary [10, 71]", [10, 71], 60, 1),
        ("unsorted burst with duplicates", [125, 100, 120, 120, 180, 119], 10, 4),
        ("zero-second window counts same-second burst", [5, 5, 5, 6, 6], 0, 3),
    ]
    for name, data, win, expected in cases:
        got = max_requests_in_window(data, win)
        assert got == expected, f"FAIL {name}: got {got}, expected {expected}"
    print(f"OK {len(cases)}/{len(cases)} (all diagnostic edge-case tests passed)")


def benchmark_synthetic(n: int = 50_000) -&gt; None:
    rng = random.Random(42)
    logs = [rng.randint(0, 86_400) for _ in range(n)]
    t0 = time.perf_counter()
    peak = max_requests_in_window(logs, 60)
    elapsed_ms = (time.perf_counter() - t0) * 1000
    print(f"Synthetic log (n={n:,}, window=60s, seed=42): peak={peak}, time={elapsed_ms:.2f} ms")


if __name__ == "__main__":
    run_tests()
    benchmark_synthetic()</code></pre>
<p>Measured on the authoring machine (macOS arm64, Python 3.14.6, single run — your machine will differ):</p>
<div class="out">OK 6/6 (all diagnostic edge-case tests passed)
Synthetic log (n=50,000, window=60s, seed=42): peak=61, time=10.72 ms</div>

<p><strong>Step 2 — JavaScript (Node 22+) reference with the same 6 edge-case tests</strong> (<code>chay/pvbt-0-1-tu-danh-gia/03-diagnostic-coding.mjs</code>). Pay close attention to <code>.sort((a, b) =&gt; a - b)</code>: forgetting the numeric comparator in JavaScript sorts <code>[100, 20, 5]</code> alphabetically as <code>[100, 20, 5]</code> instead of <code>[5, 20, 100]</code> — a classic silent bug that costs candidates a coding round.</p>
<pre><code class="language-javascript"><span class="tok-comment">// 03-diagnostic-coding.mjs — Same 15-minute diagnostic drill in Node.js 22+</span>
import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";

function maxRequestsInWindow(timestamps, windowSec) {
  if (!timestamps || timestamps.length === 0) return 0;
  if (windowSec &lt; 0) throw new RangeError("windowSec must be &gt;= 0");

  <span class="tok-comment">// Numeric comparator is mandatory in JS (default sort is lexicographical)</span>
  const ordered = [...timestamps].sort((a, b) =&gt; a - b);
  let best = 0;
  let left = 0;

  for (let right = 0; right &lt; ordered.length; right++) {
    while (ordered[right] - ordered[left] &gt; windowSec) {
      left++;
    }
    const count = right - left + 1;
    if (count &gt; best) best = count;
  }
  return best;
}

const cases = [
  ["empty log", [], 60, 0],
  ["single request", [100], 60, 1],
  ["exact boundary inclusive [10, 70]", [10, 70], 60, 2],
  ["just outside boundary [10, 71]", [10, 71], 60, 1],
  ["unsorted burst with duplicates", [125, 100, 120, 120, 180, 119], 10, 4],
  ["zero-second window counts same-second burst", [5, 5, 5, 6, 6], 0, 3],
];

for (const [name, data, win, expected] of cases) {
  const got = maxRequestsInWindow(data, win);
  assert.equal(got, expected, &#96;FAIL &#36;{name}: got &#36;{got}, expected &#36;{expected}&#96;);
}
console.log(&#96;OK &#36;{cases.length}/&#36;{cases.length} (all diagnostic edge-case tests passed)&#96;);

<span class="tok-comment">// Deterministic LCG generator (seed=42) for 50,000 synthetic timestamps</span>
let state = 42;
function nextInt(maxInclusive) {
  state = (1664525 * state + 1013904223) &gt;&gt;&gt; 0;
  return state % (maxInclusive + 1);
}

const n = 50_000;
const logs = new Array(n);
for (let i = 0; i &lt; n; i++) logs[i] = nextInt(86_400);

const t0 = performance.now();
const peak = maxRequestsInWindow(logs, 60);
const elapsedMs = performance.now() - t0;
console.log(
  &#96;Synthetic log (n=&#36;{n.toLocaleString("en-US")}, window=60s, LCG seed=42): peak=&#36;{peak}, time=&#36;{elapsedMs.toFixed(2)} ms&#96;
);</code></pre>
<p>Measured on the authoring machine (macOS arm64, Node v26.8.1, single run — your machine will differ; note that <code>peak=64</code> vs Python's <code>peak=61</code> is expected because the simple LCG in JS and Python's Mersenne Twister generate different synthetic sequences from seed 42):</p>
<div class="out">OK 6/6 (all diagnostic edge-case tests passed)
Synthetic log (n=50,000, window=60s, LCG seed=42): peak=64, time=17.44 ms</div>

<p><strong>How to score yourself after attempting this probe from a blank file:</strong> if you finished in ≤ 15 minutes with <code>O(n log n)</code>, asked the boundary questions first, and caught empty/duplicate/zero-window edge cases on your own, you have honest <strong>L2 evidence (3.0–3.5/5)</strong> for this pattern. If you needed hints, hit an infinite loop, forgot the JS numeric comparator, or wrote an <code>O(n²)</code> double loop, log yourself at <strong>1.5–2.0/5</strong> and move straight to <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-5-ke-hoach-luyen">Lesson 2.5</a> when you reach Chapter 2.</p>

<h3>4. Turning the rubric into a prioritized Gap List (hand math first, then numpy)</h3>
<p>Once you have five scores, you still face a practical decision: <em>which gap do I fix first when I only have 8 hours a week?</em> Let us build a tiny, transparent scoring model — intuition first, hand calculation second, <code>numpy</code> verification third.</p>

<ul>
  <li><strong>Plain-English idea:</strong> First, cap every self-rating by the strength of your proof so optimism cannot distort the plan. Second, measure how far each loop sits below your target bar. Third, multiply each gap by that loop's weight — a large gap on a high-weight loop (like Coding) outranks a small gap on a lower-weight loop.</li>
  <li><strong>Four simple formulas</strong> (for loop <code>i = 1…5</code>):
    <br /><code>s<sub>eff,i</sub> = min(s<sub>feel,i</sub>, cap(ev<sub>i</sub>))</code> — effective score after applying the evidence cap.
    <br /><code>g<sub>i</sub> = max(0, target<sub>i</sub> − s<sub>eff,i</sub>)</code> — remaining gap (never negative if you already exceed the target).
    <br /><code>P<sub>i</sub> = w<sub>i</sub> × g<sub>i</sub></code> — gap priority score (where <code>w<sub>i</sub></code> is loop weight and <code>Σ w<sub>i</sub> = 1.00</code>).
    <br /><code>R = [Σ w<sub>i</sub> × min(s<sub>eff,i</sub>, target<sub>i</sub>)] / [Σ w<sub>i</sub> × target<sub>i</sub>]</code> — weighted readiness ratio (excess strength in one loop is capped at <code>target<sub>i</sub></code> so it cannot mask a missing loop!).</li>
  <li><strong>Worked hand calculation on a realistic student profile</strong> (illustrative 0–5 target bar <code>[3.5, 2.5, 3.0, 3.0, 3.0]</code> with weights <code>[0.30, 0.20, 0.15, 0.20, 0.15]</code>):
    <br />Denominator: <code>0.30×3.5 + 0.20×2.5 + 0.15×3.0 + 0.20×3.0 + 0.15×3.0 = 1.05 + 0.50 + 0.45 + 0.60 + 0.45 = 3.05</code>.
    <br />Suppose the learner <em>feels</em> <code>[3.5, 3.0, 3.5, 3.0, 2.5]</code>. Without an evidence cap, their gut-feeling readiness is <code>(1.05 + 0.50 + 0.45 + 0.60 + 0.375) / 3.05 = 2.975 / 3.05 = 97.5%</code> — dangerously tempting them to apply immediately!
    <br />Now apply real evidence levels <code>[L1, L0, L2, L1, L1]</code> (only Role Track has real documented VPS/project proof; Coding/Behavioral/English are untimed; System Design is reading-only). The caps are <code>[2.0, 1.0, 3.5, 2.0, 2.0]</code>, giving effective scores <code>s<sub>eff</sub> = [2.0, 1.0, 3.5, 2.0, 2.0]</code>.
    <br />Evidence readiness drops to <code>(0.30×2.0 + 0.20×1.0 + 0.15×3.0 + 0.20×2.0 + 0.15×2.0) / 3.05 = (0.60 + 0.20 + 0.45 + 0.40 + 0.30) / 3.05 = 1.950 / 3.05 = 63.9%</code>!
    <br />The illusion gap is <strong>+33.6 percentage points</strong>, and the priorities sort cleanly: Coding (<code>0.30 × 1.5 = 0.45</code>) → System Design (<code>0.20 × 1.5 = 0.30</code>) → Behavioral (<code>0.20 × 1.0 = 0.20</code>) → English (<code>0.15 × 1.0 = 0.15</code>) → Role Track (<code>0.00</code>, maintain only).</li>
</ul>

<p>Now verify every single number with <code>numpy</code> and print an ASCII gap chart (<code>chay/pvbt-0-1-tu-danh-gia/01-evidence-audit.py</code>):</p>
<pre><code class="language-python"><span class="tok-comment"># 01-evidence-audit.py — Evidence-capped self-assessment &amp; prioritized Gap List</span>
<span class="tok-comment"># Illustrative scale (0..5) to teach the audit method, not official company cutoffs.</span>
import numpy as np

np.set_printoptions(precision=4, suppress=True)

LOOPS = [
    "Coding (timed + tests)",
    "System Design / Arch",
    "Role Track (Backend / SRE / AI)",
    "Behavioral (STAR + LP)",
    "Interview English",
]

EVIDENCE_CAPS = np.array([1.0, 2.0, 3.5, 5.0])  <span class="tok-comment"># L0, L1, L2, L3</span>
weights = np.array([0.30, 0.20, 0.15, 0.20, 0.15])
target_bar = np.array([3.5, 2.5, 3.0, 3.0, 3.0])

self_feeling = np.array([3.5, 3.0, 3.5, 3.0, 2.5])
evidence_lvl = np.array([1, 0, 2, 1, 1])

caps = EVIDENCE_CAPS[evidence_lvl]
effective = np.minimum(self_feeling, caps)
gaps = np.maximum(0.0, target_bar - effective)
priority = weights * gaps

denom = float(np.dot(weights, target_bar))
num_feeling = float(np.dot(weights, np.minimum(self_feeling, target_bar)))
num_evidence = float(np.dot(weights, np.minimum(effective, target_bar)))
readiness_feeling = num_feeling / denom
readiness_evidence = num_evidence / denom

print("=== EVIDENCE-CAPPED SELF-ASSESSMENT (ILLUSTRATIVE SCALE 0..5) ===")
print(f"Gut-feeling readiness : {readiness_feeling * 100:5.1f}%  (numerator={num_feeling:.3f} / {denom:.2f})")
print(f"Evidence readiness    : {readiness_evidence * 100:5.1f}%  (numerator={num_evidence:.3f} / {denom:.2f})")
print(f"Illusion gap (feeling - evidence): {(readiness_feeling - readiness_evidence) * 100:+.1f} percentage points")
print()

print("Loop                            | Feel | EvLv | Cap | Eff | Goal | Gap | Prio")
print("--------------------------------+------+------+-----+-----+------+-----+------")
for i, name in enumerate(LOOPS):
    print(
        f"{name:&lt;31} | {self_feeling[i]:4.1f} |  L{evidence_lvl[i]}  | "
        f"{caps[i]:3.1f} | {effective[i]:3.1f} | {target_bar[i]:4.1f} | "
        f"{gaps[i]:3.1f} | {priority[i]:.2f}"
    )

print()
print("=== ASCII BAR (each '#' = 0.5 pt proven; '.' = unproven feeling; scale 0..5.0) ===")
for i, name in enumerate(LOOPS):
    n_eff = int(round(effective[i] * 2))
    n_extra = max(0, int(round((self_feeling[i] - effective[i]) * 2)))
    bar = ("#" * n_eff + "." * n_extra).ljust(10)
    status = "OK" if gaps[i] == 0 else f"gap -{gaps[i]:.1f}"
    print(f"{name:&lt;31} [{bar}] eff={effective[i]:.1f} feel={self_feeling[i]:.1f} goal={target_bar[i]:.1f} ({status})")

print()
print("=== PRIORITIZED GAP LIST (FIX IN THIS ORDER) ===")
order = np.argsort(-priority)
rank = 1
for idx in order:
    if gaps[idx] &gt; 0:
        print(f"{rank}. {LOOPS[idx]}: gap={gaps[idx]:.1f}, priority={priority[idx]:.2f} (raise evidence from L{evidence_lvl[idx]} -&gt; L2+)")
        rank += 1
    else:
        print(f"OK {LOOPS[idx]}: meets illustrative goal ({effective[idx]:.1f} &gt;= {target_bar[idx]:.1f}) -&gt; maintain only")</code></pre>
<p>Full output from running <code>.venv/bin/python chay/pvbt-0-1-tu-danh-gia/01-evidence-audit.py</code> (macOS arm64, Python 3.14.6, numpy 2.5.2):</p>
<div class="out">=== EVIDENCE-CAPPED SELF-ASSESSMENT (ILLUSTRATIVE SCALE 0..5) ===
Gut-feeling readiness :  97.5%  (numerator=2.975 / 3.05)
Evidence readiness    :  63.9%  (numerator=1.950 / 3.05)
Illusion gap (feeling - evidence): +33.6 percentage points

Loop                            | Feel | EvLv | Cap | Eff | Goal | Gap | Prio
--------------------------------+------+------+-----+-----+------+-----+------
Coding (timed + tests)          |  3.5 |  L1  | 2.0 | 2.0 |  3.5 | 1.5 | 0.45
System Design / Arch            |  3.0 |  L0  | 1.0 | 1.0 |  2.5 | 1.5 | 0.30
Role Track (Backend / SRE / AI) |  3.5 |  L2  | 3.5 | 3.5 |  3.0 | 0.0 | 0.00
Behavioral (STAR + LP)          |  3.0 |  L1  | 2.0 | 2.0 |  3.0 | 1.0 | 0.20
Interview English               |  2.5 |  L1  | 2.0 | 2.0 |  3.0 | 1.0 | 0.15

=== ASCII BAR (each '#' = 0.5 pt proven; '.' = unproven feeling; scale 0..5.0) ===
Coding (timed + tests)          [####...   ] eff=2.0 feel=3.5 goal=3.5 (gap -1.5)
System Design / Arch            [##....    ] eff=1.0 feel=3.0 goal=2.5 (gap -1.5)
Role Track (Backend / SRE / AI) [#######   ] eff=3.5 feel=3.5 goal=3.0 (OK)
Behavioral (STAR + LP)          [####..    ] eff=2.0 feel=3.0 goal=3.0 (gap -1.0)
Interview English               [####.     ] eff=2.0 feel=2.5 goal=3.0 (gap -1.0)

=== PRIORITIZED GAP LIST (FIX IN THIS ORDER) ===
1. Coding (timed + tests): gap=1.5, priority=0.45 (raise evidence from L1 -&gt; L2+)
2. System Design / Arch: gap=1.5, priority=0.30 (raise evidence from L0 -&gt; L2+)
3. Behavioral (STAR + LP): gap=1.0, priority=0.20 (raise evidence from L1 -&gt; L2+)
4. Interview English: gap=1.0, priority=0.15 (raise evidence from L1 -&gt; L2+)
OK Role Track (Backend / SRE / AI): meets illustrative goal (3.5 &gt;= 3.0) -&gt; maintain only</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Grinding what already feels comfortable to avoid the #1 gap.</strong> Notice the bottom row: Role Track is already <code>3.5 &gt;= 3.0 (OK)</code>. A builder who loves tweaking Dockerfiles or LLM prompts will naturally spend another 30 hours polishing VPS automation while avoiding timed coding and English speaking — because comfortable work feels productive. Your Gap List exists to overrule that instinct: put the already-passing axis on maintenance and invest your weekly hours into the top two priorities.</p></div>

<h3>5. Picking your target companies for this year: a three-tier portfolio that protects cooldowns</h3>
<p>Choosing target companies is like signing up for a running race: if your proven distance today is 5 km, you train for 10 km next — you do not sign up for a 42 km marathon next Sunday and injure yourself. Big tech and regional tech companies enforce <strong>cooldown periods</strong> (waiting periods before you can re-apply after a rejection; exact durations vary by company and change over time, so always verify directly on each official FAQ page). Submitting an unprepared application to a dream company "just to see what it feels like" is expensive: you get a predictable rejection and lock yourself out while you are still closing gaps.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Anchor Now — Apply this season (1–2 companies)</div><div class="lz-nsub">Companies whose baseline matches your <em>proven</em> scores today (for example, Outsourcing OJT DevOps/Backend). Gives you real enterprise projects, team reviews, and steady income while you level up.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Stretch This Year — Target in 6–9 months (1–2 companies)</div><div class="lz-nsub">Companies 1 step above today's proven bar (for example, a Vietnamese product company or a regional internship once your top two gaps reach L2+). Gives your study schedule a concrete deadline.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Multi-Year Target — Watch &amp; prepare, do not apply prematurely</div><div class="lz-nsub">Regional hubs (Shopee, Grab) or global big tech (Amazon/AWS, Google, Microsoft, Apple, NVIDIA, Meta) when your current gaps still carry multiple VETO-RISK flags. Read their official pages now, close the gaps, then apply cleanly on a strong profile.</div></div></div>
</div>

<p>Let us run a small Node.js classifier (<code>chay/pvbt-0-1-tu-danh-gia/04-target-shortlist.mjs</code>) using the exact evidence scores from Step 4 and a 9-month prep horizon. Every bar and monthly gain rate in the script is an <strong>illustrative planning assumption</strong> — not a secret cutoff from any company — so you can adjust them as you collect real mock feedback.</p>
<pre><code class="language-javascript"><span class="tok-comment">// 04-target-shortlist.mjs — Three-tier target portfolio classifier (illustrative rules)</span>
const AXES = ["coding", "design", "roleTrack", "behavioral", "english"];

const current = {
  coding: 2.0,
  design: 1.0,
  roleTrack: 3.5,
  behavioral: 2.0,
  english: 2.0,
};

const PREP_MONTHS_THIS_YEAR = 9;
const MAX_GAIN_PER_AXIS = 0.12 * PREP_MONTHS_THIS_YEAR; <span class="tok-comment">// illustrative realistic cap</span>

const TIERS = [
  {
    name: "Tier 1 — Outsourcing firm OJT (DevOps or Backend)",
    minBar: { coding: 2.0, design: 1.0, roleTrack: 2.5, behavioral: 2.0, english: 2.0 },
    vetoAxes: ["roleTrack", "behavioral"],
  },
  {
    name: "Tier 2 — Vietnamese Product Companies (Fresher / Junior)",
    minBar: { coding: 3.0, design: 2.0, roleTrack: 3.0, behavioral: 2.5, english: 2.5 },
    vetoAxes: ["coding", "behavioral"],
  },
  {
    name: "Tier 3 — Regional Tech (Shopee / Grab — Intern or New Grad)",
    minBar: { coding: 3.5, design: 2.5, roleTrack: 3.0, behavioral: 3.0, english: 3.0 },
    vetoAxes: ["coding", "english", "behavioral"],
  },
  {
    name: "Tier 4 — Global Big Tech (Amazon/AWS, Google, Microsoft, Meta, NVIDIA)",
    minBar: { coding: 4.5, design: 3.5, roleTrack: 3.5, behavioral: 4.0, english: 4.0 },
    vetoAxes: ["coding", "behavioral", "english"],
  },
];

function evaluateTier(tier) {
  let maxGap = 0, totalGap = 0;
  const blockers = [];
  for (const ax of AXES) {
    const gap = Math.max(0, Number((tier.minBar[ax] - current[ax]).toFixed(2)));
    totalGap += gap;
    if (gap &gt; maxGap) maxGap = gap;
    if (gap &gt; 0) {
      const tag = tier.vetoAxes.includes(ax) ? "VETO-RISK" : "gap";
      blockers.push(&#96;&#36;{ax} (-&#36;{gap.toFixed(1)}, &#36;{tag})&#96;);
    }
  }
  const bucket = maxGap === 0
    ? "ANCHOR NOW (Ready to apply this season)"
    : (maxGap &lt;= MAX_GAIN_PER_AXIS &amp;&amp; totalGap &lt;= 3.5)
      ? "STRETCH THIS YEAR (Target in 6-9 months after closing gaps)"
      : "MULTI-YEAR TARGET (Do not burn cooldown yet; build ladder first)";
  return { bucket, totalGap, maxGap, blockers };
}

console.log("=== TARGET COMPANY PORTFOLIO CLASSIFIER (ILLUSTRATIVE RULES) ===");
console.log(&#96;Current evidence scores: &#36;{JSON.stringify(current)}&#96;);
console.log(
  &#96;Prep horizon: &#36;{PREP_MONTHS_THIS_YEAR} months (illustrative realistic gain &lt;= +&#36;{MAX_GAIN_PER_AXIS.toFixed(2)} pt/axis)&#96;
);
console.log();

for (const tier of TIERS) {
  const res = evaluateTier(tier);
  console.log(&#96;[&#36;{res.bucket}]&#96;);
  console.log(&#96;  &#36;{tier.name}&#96;);
  console.log(
    &#96;  Total gap: &#36;{res.totalGap.toFixed(1)} | Max single-axis gap: &#36;{res.maxGap.toFixed(1)}&#96;
  );
  console.log(
    &#96;  Blockers : &#36;{res.blockers.length ? res.blockers.join(", ") : "None — meets illustrative baseline"}&#96;
  );
  console.log();
}</code></pre>
<p>Output from running <code>node chay/pvbt-0-1-tu-danh-gia/04-target-shortlist.mjs</code>:</p>
<div class="out">=== TARGET COMPANY PORTFOLIO CLASSIFIER (ILLUSTRATIVE RULES) ===
Current evidence scores: {"coding":2,"design":1,"roleTrack":3.5,"behavioral":2,"english":2}
Prep horizon: 9 months (illustrative realistic gain &lt;= +1.08 pt/axis)

[ANCHOR NOW (Ready to apply this season)]
  Tier 1 — Outsourcing firm OJT (DevOps or Backend)
  Total gap: 0.0 | Max single-axis gap: 0.0
  Blockers : None — meets illustrative baseline

[STRETCH THIS YEAR (Target in 6-9 months after closing gaps)]
  Tier 2 — Vietnamese Product Companies (Fresher / Junior)
  Total gap: 3.0 | Max single-axis gap: 1.0
  Blockers : coding (-1.0, VETO-RISK), design (-1.0, gap), behavioral (-0.5, VETO-RISK), english (-0.5, gap)

[MULTI-YEAR TARGET (Do not burn cooldown yet; build ladder first)]
  Tier 3 — Regional Tech (Shopee / Grab — Intern or New Grad)
  Total gap: 5.0 | Max single-axis gap: 1.5
  Blockers : coding (-1.5, VETO-RISK), design (-1.5, gap), behavioral (-1.0, VETO-RISK), english (-1.0, VETO-RISK)

[MULTI-YEAR TARGET (Do not burn cooldown yet; build ladder first)]
  Tier 4 — Global Big Tech (Amazon/AWS, Google, Microsoft, Meta, NVIDIA)
  Total gap: 9.0 | Max single-axis gap: 2.5
  Blockers : coding (-2.5, VETO-RISK), design (-2.5, gap), behavioral (-2.0, VETO-RISK), english (-2.0, VETO-RISK)</div>

<p>Look how clear the decision becomes: instead of guessing whether you should apply to Google next month or panic because you are not ready, the classifier tells you cleanly to <strong>lock in Tier 1 now</strong> (Outsourcing OJT), use the next 6–9 months to lift Coding and System Design to hit <strong>Tier 2 as this year's stretch</strong>, and keep Tier 3 (Shopee/Grab — covered in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-5-khu-vuc">Lesson 1.5</a>) and Tier 4 as multi-year targets whose official career pages you track starting in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-1-neu-da-hoc">Lesson 1.1</a>. Use the short template below to record your choice for Milestone 0:</p>
<pre><code class="language-text"># THIS YEAR'S TARGET SHORTLIST (MILESTONE 0 — CAPSTONE TRACK REGISTRATION)
Chosen Capstone Track (from Lesson 0.8): [A / B / C / D / E]
Technical Track for Axis 3 (required if Capstone Track is D or E): [A: Backend / B: DevOps-SRE / C: AI Engineer]
Two Sample Anchor Projects: 1) notes.example (VPS/Docker/LLM gateway/TaskHub)   2) LabFlow
Top 2 Gaps to Close First: 1) _____________________   2) _____________________

1. Anchor Now (apply this season)      : [Company + exact role from official career page]
2. Stretch This Year (apply in 6-9 mo) : [Company + exact role from official career page]
3. Multi-Year North Star (12-24+ mo)   : [Company + official career URL to monitor]</code></pre>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Now · 0.1</span><span class="lz-t">Audit &amp; Gap List</span><span class="lz-d">Run the 4 scripts with your real numbers; separate proven L2 skills from L0 feelings.</span></div>
<div class="lz-step"><span class="lz-k">Next · 0.2 Lab</span><span class="lz-t">Lock Milestone 0</span><span class="lz-d">Assemble your scored rubric, prioritized gaps, and 3-company shortlist into your application kit.</span></div>
<div class="lz-step"><span class="lz-k">Chapter 1</span><span class="lz-t">Map official loops</span><span class="lz-d">Read official pages of your 3 target companies (no forum rumors) and match your gaps to their exact rounds.</span></div>
<div class="lz-step"><span class="lz-k">Ch 2–12</span><span class="lz-t">Close &amp; verify at L3</span><span class="lz-d">Raise every target loop from L1/L2 to L3 through timed drills, mocks, and the 5-loop capstone (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-1-ho-so">12.1</a>).</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Spraying 15 big-tech applications "just for practice" or betting everything on a single company.</strong> Spraying applications before you have L2/L3 evidence turns real companies into expensive mock interviews and risks triggering waiting periods before you improve. Conversely, betting on only one company makes you fragile to hiring freezes or team headcount shifts. Three targeted tiers — Anchor, Stretch, North Star — balance safety, momentum, and focus. For the wider technical path alongside interviews, keep your roadmap visible: <a href="/roadmap/backend">Backend</a>, <a href="/roadmap/devops">DevOps</a>, <a href="/roadmap/ai-engineer">AI Engineer</a>, and <a href="/roadmap/dsa">DSA</a>.</p></div>

<h3>6. What if…? And the dark side: fake proof, assessment cheating, and "guaranteed offer" traps</h3>
<p>Three situations students hit immediately after running their first honest audit:</p>
<ul>
  <li><strong>What if every single loop lands at 1.0–1.5/5 after the evidence cap?</strong> That is not bad news — that is clarity. It means you just saved yourself six months of blind studying. Do not abandon the course: set Tier 1 (OJT / entry role) as your immediate anchor, treat every lab in Chapters 1–10 as your way to produce L2 artifacts from scratch, and measure progress every four weeks instead of comparing day 1 against L4 engineers.</li>
  <li><strong>What if your hands-on ops/AI skills are strong (L2+), while timed coding and English are weak?</strong> That is completely normal for a self-taught builder running a real VPS. Keep your strong track alive at low weekly maintenance (one incident write-up or design note per week) and redirect the majority of your weekly study hours to the two <code>VETO-RISK</code> gaps until they clear the next tier's bar.</li>
  <li><strong>What if your preferred company is not hiring interns or new grads this quarter?</strong> Verify directly on its official student/careers portal rather than trusting social media threads. If headcount is paused, swap in a peer company in the same tier that builds real products — skills transfer across the entire tier, never to just one logo.</li>
</ul>

<p><strong>The dark side — where desperation turns into career damage:</strong> Seeing a low evidence score can tempt candidates toward shortcuts that bad actors aggressively market online:</p>
<ul>
  <li><strong>Fake artifacts and inflated resumes:</strong> Using AI to invent fake user counts, fabricated latency numbers, or copied GitHub repos collapses within three minutes of a five-layer behavioral follow-up ("show me the exact log, what trade-off did you reject, what broke first?").</li>
  <li><strong>Cheating on Online Assessments or hidden AI overlays during live rounds:</strong> Assessment platforms monitor tab switches, copy-paste bursts, and code similarity, and live interviewers spot unnatural pauses and explanations that do not match the typed code. Getting flagged does not just fail one loop — it can permanently bar you from re-applying to that employer.</li>
  <li><strong>"Guaranteed Big Tech offer" coaching scams &amp; fake recruiters:</strong> Be skeptical of anyone promising guaranteed referrals, leaked live questions, or charging upfront fees to "audit your resume for Google/Amazon." Review the scam red flags covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-0-1-tim-viec">IT Interview Prep 0.1</a> and verify recruiters through official company email domains and official career portals.</li>
</ul>
<div class="callout warn"><p><strong>How to use AI honestly during self-assessment:</strong> Never use AI to fake an interview or fabricate proof. Instead, use AI as a strict practice partner — ask it to grill one of your own incidents (or, for practice, Minh's <code>notes.example</code> incident with five follow-up "why" questions, transcribe and check grammar on a 2-minute English voice memo you recorded yourself, or suggest tougher edge cases <em></em>after you already wrote and ran your own timed solution.</p></div>

<h3>How companies actually run this</h3>
<p>Why is this lesson so strict about <em>evidence over feeling</em>? Because that is literally how calibrated hiring loops work behind the scenes:</p>
<ul>
  <li><strong>Interviewers are audited for evidence, not adjectives:</strong> At companies that run structured interviews (described on the official hiring pages of Amazon, Google, and Microsoft), an interviewer cannot simply write "candidate seemed smart and confident." Feedback must cite concrete signals: which constraints the candidate clarified, which bugs they caught during dry-run testing, what specific trade-off they articulated, and what measurable action they personally took in a behavioral story.</li>
  <li><strong>Missing evidence defaults to "no hire" or down-leveling:</strong> If a hiring committee or debrief panel reads vague notes without proof of independent problem-solving, they label the signal <em>insufficient</em> rather than giving the benefit of the doubt — because the cost of a false-positive hire is high.</li>
  <li><strong>The weakest core signal sets the ceiling:</strong> Strong performance in one loop rarely overrides a clear miss in another core loop (for instance, great system operations paired with failing coding or blaming teammates in behavioral). Passing the bar comes first; team matching and offer discussion (base salary, bonus, and equity/RSUs, covered in Chapter 9) follow after the loop decision.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>Intern / OJT — "Give me an honest self-assessment: what is your strongest technical area and your biggest gap right now, and what evidence backs that up?"</strong>
    <br /><em>Short model answer:</em> "My strongest area is hands-on Linux/Docker operations — I run my own Express, PostgreSQL, and Redis stack on a VPS and have written down real fixes for disk exhaustion and broken builds. My clearest gap is timed algorithm coding while explaining my thinking in English: on a 15-minute sliding-window diagnostic I ran this week, I got 6/6 edge cases passing, but I still pause too long when articulating time complexity aloud, so I am logging two timed sessions and two recorded English summaries every week."
    <br /><em>Follow-up "why" question:</em> "Why did you pick those exact two metrics to track your gap instead of just counting how many problems you solved?"
    <br /><em>Common mistake:</em> Giving a disguised humblebrag ("my weakness is I work too hard") or claiming strength with zero concrete artifact to back it up.</li>
  <li><strong>Fresher / New Grad — "In the sliding-window rate-limit check you just wrote, why did you sort first and use two pointers instead of keeping a hash map of counts per second?"</strong>
    <br /><em>Short model answer:</em> "Sorting plus two pointers runs in <code>O(n log n)</code> regardless of how large the timestamp range is. A per-second array or hash-map sweep over <code>[min_t, max_t]</code> breaks down if timestamps span weeks or use milliseconds — the range could be billions of empty slots while <code>n</code> is only 50,000. On the other hand, if timestamps arrive already sorted in real time, two pointers drops straight to <code>O(n)</code>."
    <br /><em>Follow-up "why" question:</em> "What if requests arrive as an infinite live stream and you only care about the last 60 seconds per user — how would you change the data structure?"
    <br /><em>Common mistake:</em> Memorizing one solution without being able to compare complexity against timestamp range <code>T</code> vs event count <code>n</code>.</li>
  <li><strong>1–2 years (Backend / DevOps / SRE) — "Tell me about a time you assumed something was working based on gut feeling, and reality proved you wrong. What verification mechanism did you add?"</strong>
    <br /><em>Short model answer:</em> "On 22/01/2026 on notes.example, production served an older partial build that did not mount <code>/api/v1/tags</code>, returning 404 even though the deploy appeared finished. I stopped relying on visual checks and added an automated post-deploy smoke test that hits core GET routes and fails the deploy immediately if any route returns 404. Later, when an LLM gateway benchmark hit a stream termination error, I also insisted on re-measuring under isolated load before blaming the model — which revealed overlapping benchmark load as the real cause."
    <br /><em>Follow-up "why" question:</em> "Why did a 404 smoke test catch a partial build better than checking only a single <code>/health</code> endpoint?"
    <br /><em>Common mistake:</em> Saying "I double-check more carefully now" instead of building an automated, repeatable check.</li>
  <li><strong>3+ years / Mid–Senior — "Suppose a junior teammate has a very lopsided profile — strong at production troubleshooting, weak at timed coding and structured design. How would you help them run a fair self-assessment and 90-day plan?"</strong>
    <br /><em>Short model answer:</em> "I would separate observed evidence from self-perception using a shared rubric, pick two measurable artifacts to produce in the first two weeks (one recorded design walkthrough with sizing assumptions and one reviewed test suite), protect their current operational strength at maintenance level, and review progress against concrete checkpoints every two weeks instead of waiting for a quarterly review."
    <br /><em>Follow-up "why" question:</em> "Why focus on only two gaps at a time instead of trying to raise all five axes simultaneously?"
    <br /><em>Common mistake:</em> Handing the junior a generic 50-item reading list with no baseline measurement or prioritization weights.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
  <li>Run <code>02-diagnostic-coding.py</code> and <code>03-diagnostic-coding.mjs</code> from <code>chay/pvbt-0-1-tu-danh-gia/</code>. Then modify <code>max_requests_in_window</code> (or <code>maxRequestsInWindow</code>) to test a different clarified requirement: a <em>half-open</em> interval <code>[t, t + window_sec)</code>. Guard the pointer with <code>left &lt;= right</code> inside the <code>while</code> loop (<code>while left &lt;= right and ts - ordered[left] &gt;= window_sec:</code> in Python, and <code>while (left &lt;= right &amp;&amp; ordered[right] - ordered[left] &gt;= windowSec)</code> in JS) — without <code>left &lt;= right</code>, test 6 (<code>window_sec = 0</code>) advances <code>left</code> past <code>right</code> and raises <code>IndexError: list index out of range</code> in Python (or yields <code>peak = 0</code> and fails <code>assert.equal</code> in JS). Because a half-open zero-width interval <code>[t, t + 0)</code> is empty, update both test 3 (<code>[10, 70]</code> expected value from <code>2</code> to <code>1</code>) and test 6 (<code>[5, 5, 5, 6, 6]</code> with <code>window_sec = 0</code> expected value from <code>3</code> to <code>0</code> — or alternatively require <code>window_sec &gt; 0</code> and assert an error on <code>0</code>), then re-run until you see <code>OK 6/6</code>.</li>
  <li>Open <code>01-evidence-audit.py</code>, replace <code>self_feeling</code> and <code>evidence_lvl</code> with your own honest ratings and proof levels (strict rule: no timed log or recording means <code>0</code> or <code>1</code>), and run it with Python + <code>numpy</code> to generate your real <code>Illusion gap</code> and prioritized Gap List.</li>
  <li>Copy your printed <code>effective</code> scores into the <code>current</code> object inside <code>04-target-shortlist.mjs</code>, set <code>PREP_MONTHS_THIS_YEAR</code> to your real runway before your next hiring window, and run it with <code>node</code> to see which tiers land in <code>ANCHOR NOW</code>, <code>STRETCH THIS YEAR</code>, and <code>MULTI-YEAR TARGET</code>.</li>
  <li>Fill out both text templates from Sections 2 and 5 (choosing your capstone track A/B/C/D/E and three official target companies) and save them in your study folder — you will bring this file straight into <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-2-lab">Lesson 0.2 — Lab 0 &amp; Milestone 0</a>.</li>
</ol>
<p><strong>Done when:</strong> your modified half-open diagnostic passes <code>OK 6/6</code>, you have your personal output from <code>01-evidence-audit.py</code> and <code>04-target-shortlist.mjs</code>, and you have written down your top two priority gaps plus your three-tier target company list for this year.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Evidence Cap</span><span class="v">A strict ceiling applied to your self-rating based on the strongest verifiable artifact you have produced (L0 = 1.0, L1 = 2.0, L2 = 3.5, L3 = 5.0).</span></div>
  <div class="kv"><span class="k">Gap List</span><span class="v">A ranked list of shortfalls computed by weighting each loop's distance from your target bar so you fix the highest-impact weakness first.</span></div>
  <div class="kv"><span class="k">Illusion of Competence</span><span class="v">Mistaking passive understanding (reading a solution or doc) for active performance under timed interview stress.</span></div>
  <div class="kv"><span class="k">Calibration</span><span class="v">Aligning reviewers (or your own self-scores) to the same concrete behavioral and technical evidence standards instead of personal feelings.</span></div>
  <div class="kv"><span class="k">Veto Risk</span><span class="v">A shortfall on a core loop (such as timed coding, behavioral, or English) that can independently trigger rejection even when other loops score well.</span></div>
  <div class="kv"><span class="k">Cooldown Period</span><span class="v">The waiting window a company enforces before you can re-apply after a failed loop — always check each company's official FAQ for current rules.</span></div>
  <div class="kv"><span class="k">Target Portfolio</span><span class="v">Splitting your applications into Anchor Now, Stretch This Year, and Multi-Year Target tiers so you build momentum without burning dream-company cooldowns early.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Gut feelings inflate interview readiness because passive recognition feels like active skill; capping every loop by proof level (L0–L3) exposes the true illusion gap.</li>
  <li>Score yourself across the five actual loops — Coding, System Design, Role Track (Backend / SRE / AI), Behavioral, and Interview English — rather than generic technology checklists.</li>
  <li>A 15-minute timed coding probe with edge-case assertions in Python and JavaScript immediately separates real L2 skill from untested L1 practice.</li>
  <li>Multiplying each gap by loop weight turns five vague worries into an ordered Gap List, stopping you from over-polishing axes that already pass the bar.</li>
  <li>A three-tier target company portfolio (Anchor Now, Stretch This Year, Multi-Year Target) keeps you shipping real career steps while protecting cooldown windows at regional and big-tech firms.</li>
  <li>Never fake artifacts or cheat assessments; use real documented systems work and honest AI-assisted drilling to raise your scores from L1 to L3 cleanly.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Interviewing at Amazon</span><span class="lc-sub">Official guide to how Amazon structures loops and evaluates evidence against Leadership Principles.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How We Hire</span><span class="lc-sub">Official overview of structured interviewing, consistent rubrics, and hiring review at Google.</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring Tips</span><span class="lc-sub">Official preparation guidance from Microsoft on technical problem-solving and behavioral clarity.</span></span>
</a>
<a class="link-card" href="https://careers.shopee.sg/" target="_blank" rel="noopener">
  <span class="lc-ico">🌏</span>
  <span class="lc-body"><span class="lc-title">Shopee Careers — Official Portal</span><span class="lc-sub">Check real open engineering roles and student programs directly at the source before adding a regional tier target.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Official Postmortem of the January 31, 2017 Database Outage</span><span class="lc-sub">A textbook real-world reminder that untested assumptions fail under pressure — and how blameless evidence-based analysis works.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.1 · Tự đánh giá dựa trên bằng chứng</span>
<h2>Đo xem bạn thật sự đang đứng đâu so với từng vòng — và biến khoảng trống thành danh sách công ty cho năm nay</h2>
<p class="lead">Trước khi mở sổ tay quy trình tuyển của từng hãng ở Chương 1, bạn cần biết điểm xuất phát thật của chính mình. Những cảm giác mơ hồ kiểu "em thấy thuật toán của mình cũng ổn" hay "tiếng Anh chắc đủ dùng" là con đường nhanh nhất khiến bạn mất ba tháng trau chuốt mảng đã mạnh trong khi bỏ quên đúng vòng sẽ đánh trượt mình — hoặc nộp đơn quá sớm rồi tự khoá quyền nộp lại suốt nhiều tháng. Trong bài này, bạn sẽ chấm năng lực năm vòng phỏng vấn bằng <strong>bằng chứng kiểm chứng được thay cho cảm giác</strong>, tự chạy một bài kiểm tra chẩn đoán coding 15 phút bằng Python và JavaScript, tính <strong>Danh sách khoảng trống (Gap List)</strong> có thứ tự ưu tiên bằng <code>numpy</code>, và chốt danh mục công ty mục tiêu ba tầng cho năm nay.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-0-2-ban-do-ky-nang">IT Interview Prep 0.2</a>, <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-0-1-tu-danh-gia">Tiếng Anh kỹ thuật đi làm 0.1</a>, <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-0-1-tu-danh-gia">Nâng cấp bản thân 0.1</a> và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-11-1-lo-trinh">Coding Interview Prep 11.1</a>: cách lập ma trận kỹ năng theo tin tuyển dụng ở Việt Nam, tự chấm tiếng Anh 15 phút mỗi ngày, rà soát bảy mảng thói quen cá nhân và lên lịch ôn thuật toán 4–6 tuần. Bài này không nhắc lại phần nền đó mà đi sâu vào phần riêng của big tech và công ty khu vực: <strong>phiếu chấm theo từng vòng độc lập, cơ chế trần bằng chứng (evidence cap) loại bỏ ảo giác năng lực, công thức xếp hạng khoảng trống bằng numpy và cách chọn danh mục công ty ba tầng cho năm nay</strong>.</p></div>

<h3>1. Bằng chứng thay cho cảm giác: vì sao tự chấm bằng trực giác luôn lệch lên trên</h3>
<p>Hãy liên tưởng tới buổi <strong>đi khám sức khoẻ định kỳ</strong>: câu "hôm nay tôi thấy người rất khoẻ" không bao giờ thay thế được phiếu xét nghiệm máu và số đo huyết áp, vì nhiều vấn đề âm thầm không hề gây đau cho tới lúc có chỉ số đo thật. Phỏng vấn nhiều vòng cũng giống <strong>bảng kiểm tra an toàn trước chuyến bay (pre-flight checklist)</strong>: động cơ khoẻ đến mấy cũng không bù được một chiếc bánh đáp bị kẹt. Như bạn đã thấy ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a> và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-9-bat-dau-khi-khong-co">Bắt đầu tại đây (2/2)</a>, quy trình big tech và công ty khu vực giống một kỳ thi nhiều môn có giám khảo độc lập — điểm được hội đồng tổng hợp chứ không do một người quyết, nên một vòng hổng là đủ làm trượt hoặc bị hạ bậc.</p>

<p>Chính thực tế vận hành hệ thống cũng dạy bài học y hệt về cái giá của "cảm giác". Ngày <strong>22/01/2026</strong>, <code>notes.example</code> từng chạy một bản build cũ dựng dở không gắn route <code>/api/v1/tags</code>, khiến API trả về <code>404</code> dù cảm giác lúc đó là đã deploy xong; bài học rút ra là thay "nhìn có vẻ ổn" bằng cửa kiểm tự động <strong>smoke-test</strong> gọi từng route GET cốt lõi, hễ có 404 là coi deploy hỏng. Trên cổng LLM nhiều nhà cung cấp của chính hệ thống đó, lỗi <code>Upstream stream ended without a terminal response event</code> cũng từng suýt bị ghi oan là "model hỏng", trước khi đo lại lúc vắng tải cho thấy nguyên nhân thật là có phép đo khác chạy chồng — nếu kết luận sai nguyên nhân mà không có phép đo độc lập, bạn sẽ tốn hàng giờ sửa nhầm chỗ. Ở quy mô lớn hơn, báo cáo sự cố (postmortem) chính thức của <strong>GitLab.com ngày 31/01/2017</strong> ghi nhận bài học kinh điển: bản sao lưu chưa từng chạy thử khôi phục tạo ra cảm giác an toàn giả cho tới đúng ngày sự cố thật ập đến. Một kỹ năng phỏng vấn chưa từng chạy thử dưới đồng hồ bấm giờ cũng chính là một bản sao lưu chưa từng được kiểm thử.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Cấp L3 · Mock độc lập có người chấm (trần 5,0/5)</span><span class="lz-v">Một người bạn luyện nghiêm túc, mentor hoặc kỹ sư có kinh nghiệm phỏng vấn thử bạn có bấm giờ và điền phiếu chấm độc lập kèm ghi chú cụ thể. Chỉ bằng chứng L3 mới mở khoá điểm trên 3,5.</span></div>
<div class="lz-layer"><span class="lz-k">Cấp L2 · Bằng chứng tự đo có giờ (trần 3,5/5)</span><span class="lz-v">Có sản phẩm kiểm lại được: log bài coding bấm giờ 35 phút kèm test biên xanh, bản vẽ system design 45 phút có ước lượng, bản postmortem viết tay từ sự cố thật, hoặc tệp ghi âm tiếng Anh 2 phút.</span></div>
<div class="lz-layer"><span class="lz-k">Cấp L1 · Tự làm không bấm giờ (trần 2,0/5)</span><span class="lz-v">Đã tự code trên IDE ở nhà không giới hạn thời gian, nhớ câu chuyện trong đầu hoặc đọc tài liệu khá trôi chảy — có nỗ lực thật, nhưng chưa qua áp lực phòng phỏng vấn.</span></div>
<div class="lz-layer"><span class="lz-k">Cấp L0 · Chỉ là cảm giác (trần 1,0/5)</span><span class="lz-v">Mới xem video, đọc lời giải thấy hiểu hoặc "nghĩ là vào phòng sẽ xoay xở được". Theo quy tắc kiểm toán này, L0 bị khoá cứng ở tối đa 1,0/5 dù bạn tự tin đến đâu.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Đọc lời giải thấy hiểu rồi, vậy là mình làm được dạng này."</strong> Đọc lời giải có sẵn và thấy hợp lý là trí nhớ nhận dạng (passive recall), còn tự ngồi trước tệp trống, vừa nói thành tiếng vừa code không lỗi trong 35 phút là truy xuất chủ động dưới áp lực thời gian. Ảo giác năng lực (illusion of competence) này là lý do lớn nhất khiến điểm tự chấm luôn cao hơn thực tế. Đừng bao giờ tự cho mình cấp L2 nếu bạn chưa đóng lời giải, bấm đồng hồ, tự code lại từ đầu và cho qua đủ test biên.</p></div>

<h3>2. Phiếu tự chấm năm vòng: coding, system design, chuyên ngành, behavioral và tiếng Anh</h3>
<p>Thay vì tự chấm rời rạc theo tên công nghệ kiểu "Node.js 7/10, Docker 6/10", hãy tự chấm thẳng theo <strong>năm loại vòng phỏng vấn thật</strong> trên bậc thang công ty outsourcing → công ty sản phẩm Việt Nam → Shopee/Grab → big tech toàn cầu. Trục số 3 (Chuyên ngành) co giãn theo chuyên môn kỹ thuật bạn chọn ở Bài 0.8: theo Backend/Fullstack (Nhánh A) thì chấm thiết kế schema/API, tối ưu truy vấn SQL và test tích hợp; theo DevOps/SRE (Nhánh B) thì chấm gỡ lỗi Linux/mạng/Docker và độ tin cậy hệ thống; theo AI Engineer sản phẩm (Nhánh C) thì chấm nền tảng ML, thiết kế ứng dụng LLM, đánh giá và kiểm soát chi phí. Nếu ở Mục 5 bạn chọn <strong>Nhánh D (Remote / Ra nước ngoài)</strong> hoặc <strong>Nhánh E (Tự chọn)</strong>, bạn vẫn chọn một chuyên môn kỹ thuật A, B hoặc C để chấm trục 3 này (ví dụ Nhánh D + Backend sẽ chấm trục 3 theo chuẩn Backend đồng thời đặt ngưỡng cao hơn cho Tiếng Anh phỏng vấn).</p>

<table>
  <thead>
    <tr><th>Vòng phỏng vấn</th><th>Mức 1,0 (L0–L1)</th><th>Mức 2,0–2,5 (L1–L2)</th><th>Mức 3,0–3,5 (L2)</th><th>Mức 4,0–5,0 (L3)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Coding có giờ (Timed Coding + Tests)</strong></td><td>Cần gợi ý mới xong bài Easy; đọc đề xong lao thẳng vào code, không hỏi biên.</td><td>Giải được Easy và Medium nhẹ khi không bấm giờ, nhưng hay sót ca biên hoặc giải thích Big-O còn lúng túng.</td><td>Giải được bài Medium lạ trong ≤ 35 phút có bấm giờ, hỏi làm rõ biên trước, tự viết test biên và phân tích độ phức tạp gọn.</td><td>Qua ổn định các buổi mock coding có giờ (Medium/Hard) do người khác chấm, vừa giải vừa nói rõ và bình tĩnh tự gỡ lỗi.</td></tr>
    <tr><td><strong>2. System Design / Kiến trúc</strong></td><td>Nêu tên công nghệ theo phản xạ ("thêm Redis, thêm Kafka") nhưng không giải thích nút thắt hay con số.</td><td>Vẽ lại được dự án của mình nhưng chưa rõ hợp đồng API, lược đồ dữ liệu và ước lượng tải.</td><td>Trình bày trọn vẹn khung 45 phút trên bảng trắng với giả định rõ ràng, phép tính ước lượng có căn cứ (<a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design 1.1</a>) và nêu được đánh đổi.</td><td>Dẫn dắt mượt buổi mock 45 phút với kỹ sư có kinh nghiệm, xoay trục hợp lý khi đề đổi yêu cầu và chỉ ra điểm dễ sập.</td></tr>
    <tr><td><strong>3. Chuyên ngành (Backend / SRE / AI)</strong></td><td>Chép mẫu CRUD, lệnh Docker/Linux hoặc đoạn gọi API LLM có sẵn; khi lỗi không giải thích được luồng request, câu SQL hay nguyên nhân gãy.</td><td>Dựng được endpoint CRUD cơ bản hoặc gỡ lỗi trên máy cá nhân / VPS (xem lỗi SQL, log, dung lượng đĩa, mã thoát container, giới hạn token) nhưng còn mò mẫm.</td><td>Có bằng chứng mẫu ghi chép đàng hoàng đúng nhánh: vd thiết kế schema/API REST, bộ test tích hợp và tối ưu truy vấn SQL trên LabFlow/notes.example (Backend); nhật ký sự cố VPS &amp; chốt phòng vệ trên notes.example (SRE); hoặc kiến trúc cổng LLM nhiều nhà cung cấp + trần chi phí + agent thuê việc theo lease (AI).</td><td>Qua buổi mock chuyên ngành do kỹ sư có kinh nghiệm chấm phiếu: review thiết kế API/schema, tối ưu SQL &amp; test tích hợp (Backend); gỡ lỗi trực tiếp / NALSD (SRE); hoặc thiết kế hệ thống ML/LLM (AI).</td></tr>
    <tr><td><strong>4. Behavioral sâu (STAR + LP)</strong></td><td>Trả lời chung chung ("nhóm em làm…"), thiếu tình huống cụ thể và vai trò cá nhân.</td><td>Có 3–4 câu chuyện theo khung STAR (<a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">IT Interview Prep 2.2</a>) nhưng mới kể ở tầng bề mặt.</td><td>Có kho 8–12 câu chuyện thật từ dự án kèm mốc ngày/số liệu thật, trả lời được 2–3 tầng hỏi xoáy "vì sao" mà không mâu thuẫn.</td><td>Đứng vững qua 5 tầng hỏi đào sâu gắn nguyên tắc văn hoá hãng trong buổi mock độc lập, nhận trách nhiệm rõ và không đổ lỗi.</td></tr>
    <tr><td><strong>5. Tiếng Anh phỏng vấn (Interview English)</strong></td><td>Đọc tài liệu kỹ thuật chậm; vào lúc phải giải thích ý tưởng bằng lời tiếng Anh thì đứng hình.</td><td>Nói được đoạn tự giới thiệu 60 giây học thuộc, nhưng bị ngắt lời hỏi ngược là mất mạch.</td><td>Có tệp ghi âm tiếng Anh 2 phút giải thích dự án và bước giải coding; biết dùng câu mua thời gian trung thực thay vì im lặng quá 10 giây.</td><td>Đi hết một buổi mock 45 phút bằng tiếng Anh rõ ràng, phát âm đủ dễ nghe, hỏi làm rõ tự nhiên và tự sửa lỗi nói bình tĩnh.</td></tr>
  </tbody>
</table>

<div class="note-ct"><strong>Nhìn đúng nền tảng thật của chính bạn ngay lúc này:</strong> Đừng hạ thấp kinh nghiệm vận hành thật bạn đang có, và cũng đừng tự chấm cao mảng chưa đo. Với <code>notes.example</code>, Minh đã trực tiếp vận hành Cloudflare → nginx → Docker Compose trên VPS 6 GB RAM, chuyển bước build ảnh về máy nhà 8 nhân / 32 GB sau khi gặp lỗi hết RAM <code>exit 137</code> và cache build phình 7,6 GB (cùng lần deploy hỏng ngày 10/03/2026 do đĩa VPS tụt còn 1,8 GB), thiết kế cổng LLM nhiều nhà cung cấp có trần token theo người/ngày và trần tiền hai mức, và cơ chế <code>lease</code> + <code>heartbeat</code> 60 giây cho agent AI trong TaskHub. Khi được viết thành tài liệu gọn gàng, đó là <strong>bằng chứng cấp L2 hoàn toàn thật</strong> cho trục Chuyên ngành và Behavioral. Còn phần kiến thức sâu hơn về vận hành sự cố và AI, bạn sẽ học kỹ ở <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>, <a href="/courses/machine-learning">Machine Learning Fundamentals</a> và <a href="/courses/mlops-llmops">MLOps &amp; LLMOps</a>.</div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · 5 phút</span><span class="lz-t">Chốt một nhánh chính</span><span class="lz-d">Chọn một chuyên môn kỹ thuật — A (Backend), B (DevOps/SRE) hoặc C (AI Engineer) — để chấm Trục 3 (ngay cả khi bạn chọn Nhánh D hoặc E ở Mục 5).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · 35 phút</span><span class="lz-t">Chạy bài đo ngắn có giờ</span><span class="lz-d">Bài chẩn đoán coding 15 phút dưới đây + phác thảo kiến trúc 10 phút + khung STAR 5 phút + ghi âm tiếng Anh 2 phút.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · 10 phút</span><span class="lz-t">Áp trần bằng chứng</span><span class="lz-d">Khoá điểm từng vòng theo cấp bằng chứng thật (L0=1,0 · L1=2,0 · L2=3,5 · L3=5,0) — không ngoại lệ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · 10 phút</span><span class="lz-t">Xếp hạng &amp; chọn công ty</span><span class="lz-d">Chạy script numpy và bộ phân tầng để chốt hai khoảng trống ưu tiên và danh sách công ty ba tầng.</span></div>
</div>

<p>Chép mẫu phiếu dưới đây vào sổ học trên máy — đây chính là phần lõi của <strong>Mốc dự án 0</strong> bạn sẽ hoàn thiện ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-2-lab">Bài 0.2 — Lab chương 0</a>:</p>
<pre><code class="language-text"># PHIẾU TỰ ĐÁNH GIÁ CÓ BẰNG CHỨNG (MẪU — MỐC DỰ ÁN 0)
Ngày chấm: YYYY-MM-DD   |   Chuyên môn Trục 3: [A: Backend / B: DevOps-SRE / C: AI Engineer]
(Nếu bạn chọn Nhánh dự án D hoặc E ở Mục 5, vẫn chọn một chuyên môn A/B/C ở trên để chấm Trục 3.)
Bậc mục tiêu kế tiếp:  [Bậc 1: OJT outsourcing / Bậc 2: Sản phẩm VN / Bậc 3: Shopee-Grab / Bậc 4: Big Tech]

| Vòng phỏng vấn                    | Cảm giác | Cấp BC | Trần | Điểm thật | Đường dẫn / tệp bằng chứng kiểm chứng được             |
|-----------------------------------|----------|--------|------|-----------|--------------------------------------------------------|
| Coding (có giờ + test)            |    /5    |   L?   |      |    /5     | vd: log bài bấm giờ + 6/6 test biên                    |
| System Design / KT                |    /5    |   L?   |      |    /5     | vd: sơ đồ LabFlow 45 phút + bảng ước lượng             |
| Chuyên ngành (Backend / SRE / AI) |    /5    |   L?   |      |    /5     | vd: tài liệu API/SQL/test, postmortem VPS, cổng LLM    |
| Behavioral (STAR + LP)            |    /5    |   L?   |      |    /5     | vd: story-bank.md có mốc ngày &amp; sự kiện thật           |
| Tiếng Anh phỏng vấn               |    /5    |   L?   |      |    /5     | vd: tệp ghi âm 2 phút + ghi chú lỗi tự nghe lại        |</code></pre>

<h3>3. Bài kiểm tra chẩn đoán coding 15 phút: chạy thật bằng Python và JavaScript</h3>
<p>Hãy thay phỏng đoán ở trục Coding bằng một phép đo thật ngay bây giờ. Đề bài dưới đây lấy cảm hứng trực tiếp từ cơ chế chống spam câu hỏi AI của <code>notes.example</code> (đếm số lượt request của người dùng trong một cửa sổ thời gian, không đếm vòng lặp gọi tool bên trong):</p>
<p><strong>Đề bài:</strong> Cho một danh sách các mốc thời gian request tính bằng số nguyên giây (có thể chưa sắp xếp) và số nguyên không âm <code>window_sec</code>. Hãy trả về <strong>số lượng request tối đa</strong> nằm gọn trong bất kỳ đoạn đóng nào dạng <code>[t, t + window_sec]</code>.</p>
<p>Trước khi gõ một dòng code nào, ứng viên chắc tay sẽ dành 90 giây hỏi làm rõ thành tiếng: <em>Mảng mốc thời gian đã sắp xếp chưa? Cửa sổ là đoạn đóng <code>[t, t + W]</code> (tức hai mốc 10 và 70 khi <code>W = 60</code> có tính chung không) hay nửa mở? Có thể có nhiều request rơi vào cùng một giây không? Mảng rỗng hoặc <code>W = 0</code> thì trả về mấy?</em> Sau khi chốt giả định, sắp xếp rồi quét hai con trỏ theo cửa sổ trượt (sliding window) cho độ phức tạp thời gian <code>O(n log n)</code> và xử lý gọn mọi trường hợp biên. Vì big tech chấp nhận cả Python lẫn JavaScript, dưới đây là bản lời giải đối chiếu chạy thật ở cả hai ngôn ngữ — bạn nhớ luyện thêm bài bấm giờ trên <code>/codelab</code> và ôn thói quen tự test ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-3-test">Coding Interview Prep 10.3</a>.</p>

<p><strong>Bước 1 — Bản Python 3.11+ kèm 6 test biên và phép đo trên 50.000 sự kiện tổng hợp</strong> (<code>chay/pvbt-0-1-tu-danh-gia/02-diagnostic-coding.py</code>):</p>
<pre><code class="language-python"><span class="tok-comment"># 02-diagnostic-coding.py — Bài chẩn đoán coding 15 phút (Python 3.11+, chỉ dùng thư viện chuẩn)</span>
import random
import time


def max_requests_in_window(timestamps: list[int], window_sec: int) -&gt; int:
    <span class="tok-comment">"""Sắp xếp + hai con trỏ cửa sổ trượt. Thời gian: O(n log n), Bộ nhớ phụ: O(n)."""</span>
    if not timestamps:
        return 0
    if window_sec &lt; 0:
        raise ValueError("window_sec must be &gt;= 0")

    ordered = sorted(timestamps)
    best = 0
    left = 0
    for right, ts in enumerate(ordered):
        while ts - ordered[left] &gt; window_sec:
            left += 1
        count = right - left + 1
        if count &gt; best:
            best = count
    return best


def run_tests() -&gt; None:
    cases = [
        ("empty log", [], 60, 0),
        ("single request", [100], 60, 1),
        ("exact boundary inclusive [10, 70]", [10, 70], 60, 2),
        ("just outside boundary [10, 71]", [10, 71], 60, 1),
        ("unsorted burst with duplicates", [125, 100, 120, 120, 180, 119], 10, 4),
        ("zero-second window counts same-second burst", [5, 5, 5, 6, 6], 0, 3),
    ]
    for name, data, win, expected in cases:
        got = max_requests_in_window(data, win)
        assert got == expected, f"FAIL {name}: got {got}, expected {expected}"
    print(f"OK {len(cases)}/{len(cases)} (all diagnostic edge-case tests passed)")


def benchmark_synthetic(n: int = 50_000) -&gt; None:
    rng = random.Random(42)
    logs = [rng.randint(0, 86_400) for _ in range(n)]
    t0 = time.perf_counter()
    peak = max_requests_in_window(logs, 60)
    elapsed_ms = (time.perf_counter() - t0) * 1000
    print(f"Synthetic log (n={n:,}, window=60s, seed=42): peak={peak}, time={elapsed_ms:.2f} ms")


if __name__ == "__main__":
    run_tests()
    benchmark_synthetic()</code></pre>
<p>Đo trên máy soạn (macOS arm64, Python 3.14.6, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">OK 6/6 (all diagnostic edge-case tests passed)
Synthetic log (n=50,000, window=60s, seed=42): peak=61, time=10.72 ms</div>

<p><strong>Bước 2 — Bản JavaScript (Node 22+) với đúng 6 test biên tương đương</strong> (<code>chay/pvbt-0-1-tu-danh-gia/03-diagnostic-coding.mjs</code>). Để ý thật kỹ dòng <code>.sort((a, b) =&gt; a - b)</code>: nếu quên hàm so sánh số trong JavaScript, <code>.sort()</code> mặc định sắp theo thứ tự chuỗi (<code>"100"</code> đứng trước <code>"20"</code>) — một lỗi âm thầm kinh điển từng làm rất nhiều ứng viên Node.js trượt oan vòng coding.</p>
<pre><code class="language-javascript"><span class="tok-comment">// 03-diagnostic-coding.mjs — Cùng bài chẩn đoán coding 15 phút bằng Node.js 22+</span>
import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";

function maxRequestsInWindow(timestamps, windowSec) {
  if (!timestamps || timestamps.length === 0) return 0;
  if (windowSec &lt; 0) throw new RangeError("windowSec must be &gt;= 0");

  <span class="tok-comment">// Bắt buộc truyền hàm so sánh số trong JS (mặc định sort theo thứ tự từ điển!)</span>
  const ordered = [...timestamps].sort((a, b) =&gt; a - b);
  let best = 0;
  let left = 0;

  for (let right = 0; right &lt; ordered.length; right++) {
    while (ordered[right] - ordered[left] &gt; windowSec) {
      left++;
    }
    const count = right - left + 1;
    if (count &gt; best) best = count;
  }
  return best;
}

const cases = [
  ["empty log", [], 60, 0],
  ["single request", [100], 60, 1],
  ["exact boundary inclusive [10, 70]", [10, 70], 60, 2],
  ["just outside boundary [10, 71]", [10, 71], 60, 1],
  ["unsorted burst with duplicates", [125, 100, 120, 120, 180, 119], 10, 4],
  ["zero-second window counts same-second burst", [5, 5, 5, 6, 6], 0, 3],
];

for (const [name, data, win, expected] of cases) {
  const got = maxRequestsInWindow(data, win);
  assert.equal(got, expected, &#96;FAIL &#36;{name}: got &#36;{got}, expected &#36;{expected}&#96;);
}
console.log(&#96;OK &#36;{cases.length}/&#36;{cases.length} (all diagnostic edge-case tests passed)&#96;);

<span class="tok-comment">// Bộ sinh số giả ngẫu nhiên LCG (seed=42) tạo 50.000 mốc thời gian tổng hợp</span>
let state = 42;
function nextInt(maxInclusive) {
  state = (1664525 * state + 1013904223) &gt;&gt;&gt; 0;
  return state % (maxInclusive + 1);
}

const n = 50_000;
const logs = new Array(n);
for (let i = 0; i &lt; n; i++) logs[i] = nextInt(86_400);

const t0 = performance.now();
const peak = maxRequestsInWindow(logs, 60);
const elapsedMs = performance.now() - t0;
console.log(
  &#96;Synthetic log (n=&#36;{n.toLocaleString("en-US")}, window=60s, LCG seed=42): peak=&#36;{peak}, time=&#36;{elapsedMs.toFixed(2)} ms&#96;
);</code></pre>
<p>Đo trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy — máy bạn sẽ khác; giá trị <code>peak=64</code> ở JS hơi khác <code>peak=61</code> ở Python là bình thường vì bộ sinh LCG viết tay ở JS và Mersenne Twister của Python tạo ra hai dãy dữ liệu tổng hợp khác nhau dù cùng dùng seed 42):</p>
<div class="out">OK 6/6 (all diagnostic edge-case tests passed)
Synthetic log (n=50,000, window=60s, LCG seed=42): peak=64, time=17.44 ms</div>

<p><strong>Cách tự chấm sau khi thử tự viết từ tệp trống:</strong> nếu bạn hoàn thành trong ≤ 15 phút với độ phức tạp <code>O(n log n)</code>, tự hỏi câu làm rõ biên trước khi code và tự nghĩ ra đủ ca rỗng / trùng giây / cửa sổ 0 giây, bạn có bằng chứng <strong>L2 (3,0–3,5/5)</strong> thật cho dạng này. Nếu phải xem gợi ý, dính lỗi quên comparator trong JS hoặc viết hai vòng lặp lồng <code>O(n²)</code>, hãy ghi trung thực mức <strong>1,5–2,0/5</strong> để sang Chương 2 ghép thẳng vào sổ lỗi ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-2-5-ke-hoach-luyen">Bài 2.5</a>.</p>

<h3>4. Biến phiếu tự chấm thành Danh sách khoảng trống ưu tiên (tính tay trước, kiểm bằng numpy sau)</h3>
<p>Chấm xong năm vòng rồi, câu hỏi tiếp theo luôn là: <em>với quỹ thời gian khoảng 8 giờ mỗi tuần, mình phải sửa lỗ hổng nào trước?</em> Ta sẽ dùng một công thức siêu gọn — hiểu trực giác trước, tính tay trên ví dụ nhỏ cho thấy tận mắt, rồi kiểm lại khớp từng chữ số bằng <code>numpy</code>.</p>

<ul>
  <li><strong>Câu đời thường trước:</strong> Đầu tiên, cắt gọt mọi điểm tự chấm xuống không vượt quá trần của cấp bằng chứng thật. Thứ hai, đo khoảng cách từ điểm thật tới ngưỡng mục tiêu của từng vòng. Thứ ba, nhân khoảng trống đó với độ quan trọng (trọng số) của vòng — một lỗ hổng lớn ở vòng nặng ký (như Coding) sẽ đứng trên một lỗ hổng nhỏ ở vòng nhẹ hơn.</li>
  <li><strong>Bốn công thức ngắn</strong> (với từng vòng <code>i = 1…5</code>):
    <br /><code>s<sub>eff,i</sub> = min(s<sub>feel,i</sub>, cap(ev<sub>i</sub>))</code> — điểm thực tế (effective score) sau khi khoá bằng trần bằng chứng <code>cap(ev<sub>i</sub>)</code>.
    <br /><code>g<sub>i</sub> = max(0, target<sub>i</sub> − s<sub>eff,i</sub>)</code> — khoảng trống (gap), bằng 0 nếu bạn đã đạt hoặc vượt ngưỡng.
    <br /><code>P<sub>i</sub> = w<sub>i</sub> × g<sub>i</sub></code> — điểm ưu tiên lấp lỗ hổng (với trọng số <code>w<sub>i</sub></code> thoả <code>Σ w<sub>i</sub> = 1,00</code>).
    <br /><code>R = [Σ w<sub>i</sub> × min(s<sub>eff,i</sub>, target<sub>i</sub>)] / [Σ w<sub>i</sub> × target<sub>i</sub>]</code> — độ sẵn sàng có trọng số (điểm vượt ngưỡng ở một vòng bị chặn tại <code>target<sub>i</sub></code> để mảng mạnh không che lấp mảng yếu).</li>
  <li><strong>Tính tay trên một hồ sơ sinh viên mẫu</strong> (ngưỡng minh hoạ thang 0–5: <code>target = [3,5; 2,5; 3,0; 3,0; 3,0]</code>, trọng số <code>w = [0,30; 0,20; 0,15; 0,20; 0,15]</code>):
    <br />Mẫu số mục tiêu: <code>0,30×3,5 + 0,20×2,5 + 0,15×3,0 + 0,20×3,0 + 0,15×3,0 = 1,05 + 0,50 + 0,45 + 0,60 + 0,45 = 3,05</code>.
    <br />Giả sử người học tự chấm theo <em>cảm giác</em> là <code>[3,5; 3,0; 3,5; 3,0; 2,5]</code>. Nếu không có trần bằng chứng, độ sẵn sàng cảm tính là <code>(1,05 + 0,50 + 0,45 + 0,60 + 0,375) / 3,05 = 2,975 / 3,05 = 97,5%</code> — con số khiến ai cũng tưởng mình sắp đi phỏng vấn ngay được!
    <br />Giờ áp cấp bằng chứng thật <code>[L1, L0, L2, L1, L1]</code> (chỉ trục Chuyên ngành có bằng chứng thật từ VPS/dự án; Coding, Behavioral, Tiếng Anh mới tự tập không bấm giờ; System Design mới đọc lý thuyết). Trần tương ứng là <code>[2,0; 1,0; 3,5; 2,0; 2,0]</code> ⇒ điểm thực tế <code>s<sub>eff</sub> = [2,0; 1,0; 3,5; 2,0; 2,0]</code>.
    <br />Độ sẵn sàng theo bằng chứng lập tức tụt xuống: <code>(0,30×2,0 + 0,20×1,0 + 0,15×3,0 + 0,20×2,0 + 0,15×2,0) / 3,05 = (0,60 + 0,20 + 0,45 + 0,40 + 0,30) / 3,05 = 1,950 / 3,05 = 63,9%</code>!
    <br />Chênh lệch ảo giác (illusion gap) lên tới <strong>+33,6 điểm phần trăm</strong>. Thứ tự ưu tiên lộ rõ: Coding (<code>0,30 × 1,5 = 0,45</code>) → System Design (<code>0,20 × 1,5 = 0,30</code>) → Behavioral (<code>0,20 × 1,0 = 0,20</code>) → Tiếng Anh (<code>0,15 × 1,0 = 0,15</code>) → Chuyên ngành (<code>0,00</code>, chỉ cần duy trì).</li>
</ul>

<p>Giờ chạy đúng phép tính đó bằng <code>numpy</code> và vẽ biểu đồ chữ so sánh Cảm giác so với Bằng chứng thật (<code>chay/pvbt-0-1-tu-danh-gia/01-evidence-audit.py</code>):</p>
<pre><code class="language-python"><span class="tok-comment"># 01-evidence-audit.py — Kiểm toán bằng chứng &amp; xếp hạng Danh sách khoảng trống</span>
<span class="tok-comment"># Thang điểm 0..5 là số giả định minh hoạ cơ chế, không phải ngưỡng thật của hãng nào.</span>
import numpy as np

np.set_printoptions(precision=4, suppress=True)

LOOPS = [
    "Coding (timed + tests)",
    "System Design / Arch",
    "Role Track (Backend / SRE / AI)",
    "Behavioral (STAR + LP)",
    "Interview English",
]

EVIDENCE_CAPS = np.array([1.0, 2.0, 3.5, 5.0])  <span class="tok-comment"># Trần cho L0, L1, L2, L3</span>
weights = np.array([0.30, 0.20, 0.15, 0.20, 0.15])
target_bar = np.array([3.5, 2.5, 3.0, 3.0, 3.0])

self_feeling = np.array([3.5, 3.0, 3.5, 3.0, 2.5])
evidence_lvl = np.array([1, 0, 2, 1, 1])

caps = EVIDENCE_CAPS[evidence_lvl]
effective = np.minimum(self_feeling, caps)
gaps = np.maximum(0.0, target_bar - effective)
priority = weights * gaps

denom = float(np.dot(weights, target_bar))
num_feeling = float(np.dot(weights, np.minimum(self_feeling, target_bar)))
num_evidence = float(np.dot(weights, np.minimum(effective, target_bar)))
readiness_feeling = num_feeling / denom
readiness_evidence = num_evidence / denom

print("=== EVIDENCE-CAPPED SELF-ASSESSMENT (ILLUSTRATIVE SCALE 0..5) ===")
print(f"Gut-feeling readiness : {readiness_feeling * 100:5.1f}%  (numerator={num_feeling:.3f} / {denom:.2f})")
print(f"Evidence readiness    : {readiness_evidence * 100:5.1f}%  (numerator={num_evidence:.3f} / {denom:.2f})")
print(f"Illusion gap (feeling - evidence): {(readiness_feeling - readiness_evidence) * 100:+.1f} percentage points")
print()

print("Loop                            | Feel | EvLv | Cap | Eff | Goal | Gap | Prio")
print("--------------------------------+------+------+-----+-----+------+-----+------")
for i, name in enumerate(LOOPS):
    print(
        f"{name:&lt;31} | {self_feeling[i]:4.1f} |  L{evidence_lvl[i]}  | "
        f"{caps[i]:3.1f} | {effective[i]:3.1f} | {target_bar[i]:4.1f} | "
        f"{gaps[i]:3.1f} | {priority[i]:.2f}"
    )

print()
print("=== ASCII BAR (each '#' = 0.5 pt proven; '.' = unproven feeling; scale 0..5.0) ===")
for i, name in enumerate(LOOPS):
    n_eff = int(round(effective[i] * 2))
    n_extra = max(0, int(round((self_feeling[i] - effective[i]) * 2)))
    bar = ("#" * n_eff + "." * n_extra).ljust(10)
    status = "OK" if gaps[i] == 0 else f"gap -{gaps[i]:.1f}"
    print(f"{name:&lt;31} [{bar}] eff={effective[i]:.1f} feel={self_feeling[i]:.1f} goal={target_bar[i]:.1f} ({status})")

print()
print("=== PRIORITIZED GAP LIST (FIX IN THIS ORDER) ===")
order = np.argsort(-priority)
rank = 1
for idx in order:
    if gaps[idx] &gt; 0:
        print(f"{rank}. {LOOPS[idx]}: gap={gaps[idx]:.1f}, priority={priority[idx]:.2f} (raise evidence from L{evidence_lvl[idx]} -&gt; L2+)")
        rank += 1
    else:
        print(f"OK {LOOPS[idx]}: meets illustrative goal ({effective[idx]:.1f} &gt;= {target_bar[idx]:.1f}) -&gt; maintain only")</code></pre>
<p>Output chạy thật bằng <code>.venv/bin/python chay/pvbt-0-1-tu-danh-gia/01-evidence-audit.py</code> (macOS arm64, Python 3.14.6, numpy 2.5.2):</p>
<div class="out">=== EVIDENCE-CAPPED SELF-ASSESSMENT (ILLUSTRATIVE SCALE 0..5) ===
Gut-feeling readiness :  97.5%  (numerator=2.975 / 3.05)
Evidence readiness    :  63.9%  (numerator=1.950 / 3.05)
Illusion gap (feeling - evidence): +33.6 percentage points

Loop                            | Feel | EvLv | Cap | Eff | Goal | Gap | Prio
--------------------------------+------+------+-----+-----+------+-----+------
Coding (timed + tests)          |  3.5 |  L1  | 2.0 | 2.0 |  3.5 | 1.5 | 0.45
System Design / Arch            |  3.0 |  L0  | 1.0 | 1.0 |  2.5 | 1.5 | 0.30
Role Track (Backend / SRE / AI) |  3.5 |  L2  | 3.5 | 3.5 |  3.0 | 0.0 | 0.00
Behavioral (STAR + LP)          |  3.0 |  L1  | 2.0 | 2.0 |  3.0 | 1.0 | 0.20
Interview English               |  2.5 |  L1  | 2.0 | 2.0 |  3.0 | 1.0 | 0.15

=== ASCII BAR (each '#' = 0.5 pt proven; '.' = unproven feeling; scale 0..5.0) ===
Coding (timed + tests)          [####...   ] eff=2.0 feel=3.5 goal=3.5 (gap -1.5)
System Design / Arch            [##....    ] eff=1.0 feel=3.0 goal=2.5 (gap -1.5)
Role Track (Backend / SRE / AI) [#######   ] eff=3.5 feel=3.5 goal=3.0 (OK)
Behavioral (STAR + LP)          [####..    ] eff=2.0 feel=3.0 goal=3.0 (gap -1.0)
Interview English               [####.     ] eff=2.0 feel=2.5 goal=3.0 (gap -1.0)

=== PRIORITIZED GAP LIST (FIX IN THIS ORDER) ===
1. Coding (timed + tests): gap=1.5, priority=0.45 (raise evidence from L1 -&gt; L2+)
2. System Design / Arch: gap=1.5, priority=0.30 (raise evidence from L0 -&gt; L2+)
3. Behavioral (STAR + LP): gap=1.0, priority=0.20 (raise evidence from L1 -&gt; L2+)
4. Interview English: gap=1.0, priority=0.15 (raise evidence from L1 -&gt; L2+)
OK Role Track (Backend / SRE / AI): meets illustrative goal (3.5 &gt;= 3.0) -&gt; maintain only</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Cày thêm mảng mình đã mạnh để né hai khoảng trống đứng đầu bảng.</strong> Nhìn dòng cuối của bảng trên: trục Chuyên ngành đã đạt <code>3,5 &gt;= 3,0 (OK)</code>. Người mê dựng hạ tầng VPS hay tinh chỉnh cổng AI rất dễ tự thưởng thêm 30 giờ làm thứ mình thích trong khi né tránh bấm giờ coding và thu âm tiếng Anh — vì việc quen tay tạo cảm giác "đang rất chăm chỉ". Danh sách khoảng trống sinh ra để bẻ lại thói quen đó: đặt mảng đã qua ngưỡng sang chế độ bảo trì, dồn phần lớn thời gian tuần vào hai ưu tiên số 1 và số 2.</p></div>

<h3>5. Chọn công ty mục tiêu cho năm nay: danh mục ba tầng để không đốt cơ hội</h3>
<p>Chọn công ty mục tiêu cũng giống <strong>chọn cự ly chạy bộ</strong>: hôm nay bạn mới chạy bền được 5 km thì mục tiêu tiếp theo là 10 km, chứ không đăng ký chạy marathon 42 km ngay Chủ nhật tuần sau để rồi chấn thương. Nhiều tập đoàn công nghệ lớn áp dụng <strong>thời gian chờ nộp lại (cooldown period)</strong> sau khi trượt vòng phỏng vấn — giống quy định chờ thi lại bằng lái (thời lượng cụ thể tuỳ từng hãng và có thể thay đổi, nên bạn luôn kiểm tra trực tiếp trên trang hỏi đáp tuyển dụng chính thức của hãng đó). Nộp đơn liều vào công ty mơ ước khi chưa có bằng chứng năng lực "để đi thi thử cho biết" là một phép thử đắt giá: bạn nhận kết quả trượt dễ đoán trước và tự khoá cánh cửa đúng lúc mình đang tăng tốc.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tầng 1 — Bậc chắc tay (Anchor Now: 1–2 công ty)</div><div class="lz-nsub">Những nơi khớp với điểm bằng chứng <em>hôm nay</em> của bạn (ví dụ một công ty outsourcing tuyển Intern DevOps hoặc Backend). Cho bạn dự án doanh nghiệp thật, quy trình review code thật và dòng thu nhập ổn định làm bàn đạp.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tầng 2 — Bậc vươn tới năm nay (Stretch 6–9 tháng: 1–2 công ty)</div><div class="lz-nsub">Cao hơn mức hiện tại đúng một nấc (ví dụ công ty sản phẩm Việt Nam hoặc kỳ thực tập khu vực sau khi hai khoảng trống lớn nhất lên cấp L2+). Tạo hạn chót rõ ràng cho lịch học mỗi tuần.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tầng 3 — Mục tiêu dài hạn (12–24+ tháng: theo dõi, chưa đốt đơn)</div><div class="lz-nsub">Công ty khu vực (Shopee, Grab) hoặc big tech toàn cầu (Amazon/AWS, Google, Microsoft, Apple, NVIDIA, Meta) khi hồ sơ hiện tại còn nhiều cờ rủi ro chặn <code>VETO-RISK</code>. Đọc trang tuyển dụng chính thức từ bây giờ, đóng dần khoảng trống rồi mới nộp trên một hồ sơ mạnh.</div></div></div>
</div>

<p>Chạy thử bộ phân loại công ty bằng Node.js (<code>chay/pvbt-0-1-tu-danh-gia/04-target-shortlist.mjs</code>) với đúng bộ điểm bằng chứng ở Mục 4 và khung thời gian chuẩn bị 9 tháng. Lưu ý quan trọng: mọi ngưỡng điểm và tốc độ tiến bộ trong chương trình đều là <strong>quy tắc lập kế hoạch giả định để học phương pháp</strong>, tuyệt đối không phải ngưỡng chấm chính thức của bất kỳ công ty nào.</p>
<pre><code class="language-javascript"><span class="tok-comment">// 04-target-shortlist.mjs — Bộ phân loại danh mục công ty 3 tầng (quy tắc giả định)</span>
const AXES = ["coding", "design", "roleTrack", "behavioral", "english"];

const current = {
  coding: 2.0,
  design: 1.0,
  roleTrack: 3.5,
  behavioral: 2.0,
  english: 2.0,
};

const PREP_MONTHS_THIS_YEAR = 9;
const MAX_GAIN_PER_AXIS = 0.12 * PREP_MONTHS_THIS_YEAR; <span class="tok-comment">// mức tăng giả định thực tế</span>

const TIERS = [
  {
    name: "Tier 1 — Outsourcing firm OJT (DevOps or Backend)",
    minBar: { coding: 2.0, design: 1.0, roleTrack: 2.5, behavioral: 2.0, english: 2.0 },
    vetoAxes: ["roleTrack", "behavioral"],
  },
  {
    name: "Tier 2 — Vietnamese Product Companies (Fresher / Junior)",
    minBar: { coding: 3.0, design: 2.0, roleTrack: 3.0, behavioral: 2.5, english: 2.5 },
    vetoAxes: ["coding", "behavioral"],
  },
  {
    name: "Tier 3 — Regional Tech (Shopee / Grab — Intern or New Grad)",
    minBar: { coding: 3.5, design: 2.5, roleTrack: 3.0, behavioral: 3.0, english: 3.0 },
    vetoAxes: ["coding", "english", "behavioral"],
  },
  {
    name: "Tier 4 — Global Big Tech (Amazon/AWS, Google, Microsoft, Meta, NVIDIA)",
    minBar: { coding: 4.5, design: 3.5, roleTrack: 3.5, behavioral: 4.0, english: 4.0 },
    vetoAxes: ["coding", "behavioral", "english"],
  },
];

function evaluateTier(tier) {
  let maxGap = 0, totalGap = 0;
  const blockers = [];
  for (const ax of AXES) {
    const gap = Math.max(0, Number((tier.minBar[ax] - current[ax]).toFixed(2)));
    totalGap += gap;
    if (gap &gt; maxGap) maxGap = gap;
    if (gap &gt; 0) {
      const tag = tier.vetoAxes.includes(ax) ? "VETO-RISK" : "gap";
      blockers.push(&#96;&#36;{ax} (-&#36;{gap.toFixed(1)}, &#36;{tag})&#96;);
    }
  }
  const bucket = maxGap === 0
    ? "ANCHOR NOW (Ready to apply this season)"
    : (maxGap &lt;= MAX_GAIN_PER_AXIS &amp;&amp; totalGap &lt;= 3.5)
      ? "STRETCH THIS YEAR (Target in 6-9 months after closing gaps)"
      : "MULTI-YEAR TARGET (Do not burn cooldown yet; build ladder first)";
  return { bucket, totalGap, maxGap, blockers };
}

console.log("=== TARGET COMPANY PORTFOLIO CLASSIFIER (ILLUSTRATIVE RULES) ===");
console.log(&#96;Current evidence scores: &#36;{JSON.stringify(current)}&#96;);
console.log(
  &#96;Prep horizon: &#36;{PREP_MONTHS_THIS_YEAR} months (illustrative realistic gain &lt;= +&#36;{MAX_GAIN_PER_AXIS.toFixed(2)} pt/axis)&#96;
);
console.log();

for (const tier of TIERS) {
  const res = evaluateTier(tier);
  console.log(&#96;[&#36;{res.bucket}]&#96;);
  console.log(&#96;  &#36;{tier.name}&#96;);
  console.log(
    &#96;  Total gap: &#36;{res.totalGap.toFixed(1)} | Max single-axis gap: &#36;{res.maxGap.toFixed(1)}&#96;
  );
  console.log(
    &#96;  Blockers : &#36;{res.blockers.length ? res.blockers.join(", ") : "None — meets illustrative baseline"}&#96;
  );
  console.log();
}</code></pre>
<p>Output chạy thật bằng <code>node chay/pvbt-0-1-tu-danh-gia/04-target-shortlist.mjs</code>:</p>
<div class="out">=== TARGET COMPANY PORTFOLIO CLASSIFIER (ILLUSTRATIVE RULES) ===
Current evidence scores: {"coding":2,"design":1,"roleTrack":3.5,"behavioral":2,"english":2}
Prep horizon: 9 months (illustrative realistic gain &lt;= +1.08 pt/axis)

[ANCHOR NOW (Ready to apply this season)]
  Tier 1 — Outsourcing firm OJT (DevOps or Backend)
  Total gap: 0.0 | Max single-axis gap: 0.0
  Blockers : None — meets illustrative baseline

[STRETCH THIS YEAR (Target in 6-9 months after closing gaps)]
  Tier 2 — Vietnamese Product Companies (Fresher / Junior)
  Total gap: 3.0 | Max single-axis gap: 1.0
  Blockers : coding (-1.0, VETO-RISK), design (-1.0, gap), behavioral (-0.5, VETO-RISK), english (-0.5, gap)

[MULTI-YEAR TARGET (Do not burn cooldown yet; build ladder first)]
  Tier 3 — Regional Tech (Shopee / Grab — Intern or New Grad)
  Total gap: 5.0 | Max single-axis gap: 1.5
  Blockers : coding (-1.5, VETO-RISK), design (-1.5, gap), behavioral (-1.0, VETO-RISK), english (-1.0, VETO-RISK)

[MULTI-YEAR TARGET (Do not burn cooldown yet; build ladder first)]
  Tier 4 — Global Big Tech (Amazon/AWS, Google, Microsoft, Meta, NVIDIA)
  Total gap: 9.0 | Max single-axis gap: 2.5
  Blockers : coding (-2.5, VETO-RISK), design (-2.5, gap), behavioral (-2.0, VETO-RISK), english (-2.0, VETO-RISK)</div>

<p>Nhìn kết quả đó, mọi sự mơ hồ biến mất ngay: bạn không cần hoang mang hỏi "tháng sau có nên nộp thử Google không". Bộ phân loại chỉ rõ hướng đi lành mạnh — <strong>chốt chắc Bậc 1 ngay đợt này</strong> (Outsourcing OJT), dành 6–9 tháng tới kéo Coding và System Design để vươn tới <strong>Bậc 2 (công ty sản phẩm Việt Nam)</strong> làm mục tiêu năm nay, đồng thời đặt Bậc 3 (Shopee/Grab — xem kỹ ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-5-khu-vuc">Bài 1.5</a>) và Bậc 4 làm mục tiêu dài hạn theo dõi qua trang tuyển dụng chính thức từ <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-1-neu-da-hoc">Bài 1.1</a>. Chép khung ngắn dưới đây để chốt lựa chọn cho Mốc dự án 0:</p>
<pre><code class="language-text"># DANH SÁCH CÔNG TY MỤC TIÊU NĂM NAY (MỐC DỰ ÁN 0 — ĐĂNG KÝ NHÁNH DỰ ÁN)
Nhánh dự án cuối khoá đã chọn (từ Bài 0.8): [A / B / C / D / E]
Chuyên môn kỹ thuật chấm Trục 3 (bắt buộc ghi nếu chọn Nhánh D hoặc E): [A: Backend / B: DevOps-SRE / C: AI Engineer]
Hai dự án mẫu làm trụ cột: 1) notes.example (VPS/Docker/cổng LLM/TaskHub)   2) LabFlow
Hai khoảng trống ưu tiên sửa trước: 1) _____________________   2) _____________________

1. Bậc chắc tay (nộp đợt này)        : [Tên công ty + đúng tên vị trí trên trang chính thức]
2. Bậc vươn tới năm nay (6–9 tháng)  : [Tên công ty + đúng tên vị trí trên trang chính thức]
3. Mục tiêu dài hạn (12–24+ tháng)   : [Tên công ty + đường link trang tuyển dụng chính thức]</code></pre>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Hôm nay · 0.1</span><span class="lz-t">Kiểm toán &amp; Gap List</span><span class="lz-d">Chạy 4 script bằng số thật của bạn; tách hẳn kỹ năng có bằng chứng L2 khỏi cảm giác L0.</span></div>
<div class="lz-step"><span class="lz-k">Tiếp theo · 0.2 Lab</span><span class="lz-t">Chốt Mốc dự án 0</span><span class="lz-d">Đóng gói phiếu chấm, danh sách khoảng trống và danh mục 3 công ty vào bộ hồ sơ xuyên suốt.</span></div>
<div class="lz-step"><span class="lz-k">Chương 1</span><span class="lz-t">Vẽ bản đồ quy trình</span><span class="lz-d">Đọc trang chính thức của 3 công ty mục tiêu (không nghe truyền miệng) và ghép lỗ hổng vào đúng vòng.</span></div>
<div class="lz-step"><span class="lz-k">Ch 2–12</span><span class="lz-t">Đóng gap &amp; lên L3</span><span class="lz-d">Nâng từng vòng từ L1/L2 lên L3 qua bài luyện có giờ, mock cặp và 5 buổi mock ở dự án cuối khoá (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-1-ho-so">12.1</a>).</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nộp rải 15 hãng big tech một lúc "để đi thi cho quen", hoặc đặt hết cược vào duy nhất một công ty.</strong> Nộp rải khi chưa có bằng chứng L2/L3 biến chính các công ty mơ ước thành buổi tập đắt đỏ và có nguy cơ vướng thời gian chờ nộp lại. Ngược lại, chỉ nhắm đúng một cái tên khiến kế hoạch sụp đổ ngay nếu công ty đó tạm đóng chỉ tiêu tuyển quý này. Danh mục ba tầng (Chắc tay · Vươn tới · Dài hạn) giữ cả an toàn lẫn đà tiến. Đừng quên đối chiếu song song với các lộ trình kỹ thuật trên web: <a href="/roadmap/backend">Backend</a>, <a href="/roadmap/devops">DevOps</a>, <a href="/roadmap/ai-engineer">AI Engineer</a> và <a href="/roadmap/dsa">DSA</a>.</p></div>

<h3>6. Nếu… thì sao? Và góc kẻ xấu: bằng chứng giả, gian lận đánh giá và bẫy dịch vụ "đảm bảo đậu"</h3>
<p>Ba câu hỏi "nếu… thì sao" bạn gần như chắc chắn gặp ngay sau khi chạy bảng tự chấm đầu tiên:</p>
<ul>
  <li><strong>Nếu cả năm vòng sau khi áp trần bằng chứng đều chỉ đạt 1,0–1,5/5 thì sao?</strong> Đừng nản — đó là tin cực tốt, vì bạn vừa tiết kiệm sáu tháng ôn mù quáng. Bạn không cần bỏ khoá: hãy lấy Bậc 1 (OJT / vị trí đầu tiên) làm mục tiêu ngay trước mắt, dùng từng bài lab của khoá này để tạo ra bằng chứng cấp L2 đầu tiên từ con số 0, và đo lại sau mỗi bốn tuần thay vì so ngày 1 của mình với kỹ sư đã đi làm ba năm.</li>
  <li><strong>Nếu mình mạnh làm hệ thống thật (VPS, Docker, cổng AI) nhưng yếu cả coding có giờ lẫn tiếng Anh thì sao?</strong> Rất bình thường với người tự mày mò làm sản phẩm thật. Giữ thế mạnh vận hành ở chế độ bảo trì nhẹ (mỗi tuần viết gọn một ghi chú sự cố hoặc sơ đồ), rồi dồn phần lớn ngân sách giờ hằng tuần vào đúng hai trục đang mang cờ chặn <code>VETO-RISK</code> cho tới khi vượt ngưỡng bậc kế tiếp.</li>
  <li><strong>Nếu công ty mục tiêu năm nay tạm không mở tuyển intern/new grad đúng nhánh mình muốn thì sao?</strong> Kiểm tra trực tiếp trên trang tuyển dụng chính thức của chính hãng thay vì tin lời đồn trên diễn đàn. Nếu hãng tạm dừng tuyển, thay ngay bằng một công ty cùng bậc có bài toán sản phẩm thật — mọi kỹ năng bạn luyện đều chuyển giao trọn vẹn trong cùng một bậc.</li>
</ul>

<p><strong>Góc kẻ xấu — khi tâm lý sốt ruột bị lợi dụng:</strong> Điểm tự đánh giá thấp lúc đầu rất dễ khiến người học tìm đường tắt, và đó chính là mảnh đất màu mỡ của những cái bẫy làm hỏng cả sự nghiệp:</p>
<ul>
  <li><strong>Ngụy tạo bằng chứng trên CV:</strong> Dùng AI bịa số lượng người dùng, bịa độ trễ giảm bao nhiêu phần trăm hoặc chép dự án GitHub của người khác sẽ sụp đổ chỉ sau ba phút hỏi đào sâu năm tầng ("log thật đâu, đánh đổi nào bạn đã từ chối, lần đầu lỗi ra sao?").</li>
  <li><strong>Gian lận bài test trực tuyến (OA) hoặc dùng AI nhắc bài ngầm khi phỏng vấn:</strong> Hệ thống OA ghi nhận bất thường về chuyển cửa sổ, tốc độ dán mã và độ trùng lặp bài giải; còn phỏng vấn viên trực tiếp nhận ra ngay nhịp ngừng bất tự nhiên và lời giải thích không khớp với đoạn code vừa gõ. Bị phát hiện không chỉ trượt vòng đó mà có thể bị khoá quyền ứng tuyển lâu dài ở chính công ty đó.</li>
  <li><strong>Dịch vụ "chỉnh hồ sơ đảm bảo đậu Big Tech" và recruiter giả mạo:</strong> Cảnh giác với mọi nơi rao bán đề rò rỉ, cam kết giới thiệu nội bộ có thu phí hoặc yêu cầu đóng tiền "kiểm định CV" trước khi phỏng vấn. Ôn lại dấu hiệu nhận diện tin tuyển dụng lừa đảo ở <a href="/courses/interview-prep/learn?lessonSlug=pv-0-1-tim-viec">IT Interview Prep 0.1</a> và luôn đối chiếu email tên miền chính thức cùng trang tuyển dụng gốc của công ty.</li>
</ul>
<div class="callout warn"><p><strong>Cách dùng AI trung thực khi tự đánh giá:</strong> Tuyệt đối không dùng AI để thi hộ hay bịa thành tích. Thay vào đó, hãy dùng AI làm người chấm khó tính khi luyện ở nhà: nhờ AI đặt năm câu hỏi đào sâu "vì sao" vào đúng một sự cố của bạn (hoặc sự cố mẫu của notes.example nếu mới tập)<code></code>, nhờ kiểm lỗi ngữ pháp từ bản ghi âm tiếng Anh bạn tự nói, hoặc xin thêm ca test biên khó <em>sau khi</em> bạn đã tự bấm giờ code xong.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Vì sao bài này lại khắt khe với nguyên tắc <em>bằng chứng thay cho cảm giác</em>? Bởi đó chính xác là cách các vòng tuyển chuẩn hoá vận hành phía sau cánh cửa phòng họp:</p>
<ul>
  <li><strong>Người phỏng vấn cũng bị kiểm tra chất lượng bằng chứng:</strong> Tại các công ty dùng phỏng vấn có cấu trúc (như mô tả trên trang tuyển dụng chính thức của Amazon, Google, Microsoft), kỹ sư phỏng vấn không được phép chỉ viết cảm tính kiểu "ứng viên trông thông minh, nói tự tin". Phiếu chấm viết ngay sau buổi phải nêu tín hiệu cụ thể: ứng viên hỏi làm rõ ràng buộc nào, tự phát hiện lỗi biên nào khi chạy tay, phân tích đánh đổi gì, và hành động cá nhân cụ thể trong câu chuyện behavioral là gì.</li>
  <li><strong>Thiếu bằng chứng đồng nghĩa với "chưa đủ tín hiệu để tuyển":</strong> Khi hội đồng tuyển dụng hoặc cuộc họp tổng hợp (debrief) đọc một phiếu chấm mơ hồ không có ví dụ kiểm chứng được, họ không tự suy đoán theo hướng có lợi cho ứng viên — kết quả thường là không tuyển hoặc hạ cấp bậc (leveling) xuống thấp hơn.</li>
  <li><strong>Vòng cốt lõi yếu nhất quyết định trần đánh giá:</strong> Điểm rất cao ở một vòng vận hành hay thuật toán hiếm khi cứu được một vòng behavioral đổ lỗi cho đồng đội hoặc vòng coding không giải thích được. Ở nhiều hãng, bạn cần vượt chuẩn chung trước, rồi mới tới bước ghép đội và trao đổi offer (gồm lương cơ bản, thưởng và cổ phiếu RSU theo lịch vest — học kỹ ở Chương 9).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / OJT — "Hãy tự đánh giá trung thực điểm mạnh nhất và khoảng trống lớn nhất của em lúc này, kèm bằng chứng cụ thể?"</strong>
    <br /><em>Câu trả lời mẫu ngắn:</em> "Điểm mạnh nhất của em là vận hành Linux/Docker thực tế — em tự chạy stack Express, PostgreSQL, Redis trên VPS cá nhân và ghi chép rõ cách xử lý khi đĩa đầy hoặc ảnh Docker dựng sai. Khoảng trống lớn nhất là vừa code thuật toán có giờ vừa giải thích trôi chảy bằng tiếng Anh: tuần này em tự bấm giờ 15 phút làm bài cửa sổ trượt, qua 6/6 test biên nhưng vẫn ngập ngừng khi giải thích độ phức tạp bằng tiếng Anh, nên em đang duy trì hai phiên bấm giờ và hai bản ghi âm tiếng Anh mỗi tuần."
    <br /><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Vì sao em chọn theo dõi bằng bản ghi âm và bộ test biên thay vì chỉ đếm số bài em đã giải được?"
    <br /><em>Lỗi trả lời hay gặp:</em> Trả lời kiểu khen khéo ("điểm yếu của em là quá cầu toàn") hoặc tự nhận mình giỏi mà không đưa nổi một bằng chứng cụ thể nào.</li>
  <li><strong>Fresher / New Grad — "Trong bài <code>max_requests_in_window</code> bạn vừa chạy, vì sao bạn chọn sắp xếp rồi dùng hai con trỏ thay vì dùng hash map đếm số request theo từng giây?"</strong>
    <br /><em>Câu trả lời mẫu ngắn:</em> "Sắp xếp kèm hai con trỏ luôn chạy <code>O(n log n)</code> bất kể dải thời gian rộng đến đâu. Nếu dùng mảng hoặc quét hash map từng giây từ <code>min_t</code> tới <code>max_t</code>, chỉ cần dữ liệu trải dài nhiều tuần hoặc đổi sang mili-giây là số ô rỗng phình tới hàng tỷ trong khi chỉ có 50.000 request. Ngược lại, nếu luồng dữ liệu đầu vào đã sắp sẵn theo thời gian thật thì hai con trỏ giảm xuống <code>O(n)</code>."
    <br /><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Nếu request đổ về liên tục theo thời gian thực và bạn chỉ cần giữ đúng 60 giây gần nhất cho từng người dùng, bạn sẽ đổi sang cấu trúc dữ liệu nào?"
    <br /><em>Lỗi trả lời hay gặp:</em> Học thuộc một cách giải duy nhất mà không phân biệt được độ phức tạp phụ thuộc vào số phần tử <code>n</code> hay phụ thuộc vào độ rộng miền giá trị thời gian <code>T</code>.</li>
  <li><strong>1–2 năm kinh nghiệm (Backend / DevOps / SRE) — "Kể một lần bạn từng tin vào cảm giác 'hệ thống đã ổn' rồi thực tế chứng minh ngược lại — sau đó bạn thêm cơ chế kiểm chứng nào?"</strong>
    <br /><em>Câu trả lời mẫu ngắn:</em> "Ngày 22/01/2026 trên notes.example, production chạy nhầm một bản build cũ dựng dở không gắn route <code>/api/v1/tags</code> nên trả 404 dù thoạt nhìn có vẻ đã deploy xong. Em bỏ thói quen kiểm tra bằng mắt, thêm cửa kiểm smoke-test tự động gọi các route GET cốt lõi sau deploy và coi mọi lỗi 404 là deploy hỏng. Về sau, khi thấy lỗi ngắt stream trên cổng LLM, em cũng không vội kết luận model hỏng mà đo lại lúc vắng tải, qua đó phát hiện nguyên nhân thật là do phép đo khác chạy chồng."
    <br /><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Vì sao kiểm riêng một endpoint <code>/health</code> là chưa đủ để bắt lỗi bản build dựng dở như lần đó?"
    <br /><em>Lỗi trả lời hay gặp:</em> Chỉ hứa chung chung "lần sau em sẽ cẩn thận hơn" mà không tạo ra cơ chế kiểm chứng tự động lặp lại được.</li>
  <li><strong>3+ năm / Mid–Senior — "Nếu một bạn junior trong đội có hồ sơ rất lệch — gỡ lỗi production giỏi nhưng coding có giờ và thiết kế hệ thống còn yếu — bạn sẽ giúp bạn ấy tự đánh giá và lập kế hoạch 90 ngày thế nào?"</strong>
    <br /><em>Câu trả lời mẫu ngắn:</em> "Em sẽ cùng bạn ấy tách cảm giác khỏi bằng chứng đo được bằng một bảng tiêu chí chung, chọn đúng hai sản phẩm kiểm chứng được cần làm trong hai tuần đầu (một bản vẽ thiết kế có giả định ước lượng và một bộ test tự viết có review), giữ mảng vận hành mạnh ở mức bảo trì, rồi rà lại tiến độ hai tuần một lần thay vì chờ cuối quý."
    <br /><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Vì sao chỉ tập trung đóng hai khoảng trống cùng lúc thay vì cố nâng cả năm trục song song?"
    <br /><em>Lỗi trả lời hay gặp:</em> Đưa cho bạn mới một danh sách 50 tài liệu đọc dàn trải mà không có mốc đo ban đầu hay trọng số ưu tiên.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
  <li>Chạy hai tệp <code>02-diagnostic-coding.py</code> và <code>03-diagnostic-coding.mjs</code> trong thư mục <code>chay/pvbt-0-1-tu-danh-gia/</code>. Sau đó sửa hàm <code>max_requests_in_window</code> (hoặc <code>maxRequestsInWindow</code>) theo một giả định mới sau khi hỏi làm rõ: cửa sổ <em>nửa mở</em> <code>[t, t + window_sec)</code>. Nhớ thêm điều kiện chặn <code>left &lt;= right</code> trong vòng <code>while</code> (<code>while left &lt;= right and ts - ordered[left] &gt;= window_sec:</code> ở Python và <code>while (left &lt;= right &amp;&amp; ordered[right] - ordered[left] &gt;= windowSec)</code> ở JS) — nếu thiếu <code>left &lt;= right</code>, ca test thứ 6 (<code>window_sec = 0</code>) sẽ đẩy <code>left</code> vượt quá <code>right</code> và văng <code>IndexError: list index out of range</code> ở Python (hoặc ra <code>peak = 0</code> rồi fail <code>assert.equal</code> ở JS). Vì khoảng nửa mở <code>[t, t + 0)</code> là tập rỗng, hãy cập nhật cả ca test 3 (<code>[10, 70]</code> từ <code>2</code> thành <code>1</code>) lẫn ca test 6 (<code>[5, 5, 5, 6, 6]</code> với <code>window_sec = 0</code> từ <code>3</code> thành <code>0</code> — hoặc chặn <code>window_sec &gt; 0</code> và sửa test 6 để kiểm tra hàm ném lỗi), rồi chạy tới khi thấy <code>OK 6/6</code>.</li>
  <li>Mở <code>01-evidence-audit.py</code>, thay hai mảng <code>self_feeling</code> và <code>evidence_lvl</code> bằng điểm cảm giác và cấp bằng chứng thật của chính bạn (nghiêm khắc: chưa có log bấm giờ hay tệp ghi âm thì chỉ để <code>0</code> hoặc <code>1</code>), chạy lại bằng Python có <code>numpy</code> để xem chỉ số ảo giác (<code>Illusion gap</code>) và Danh sách khoảng trống ưu tiên của riêng bạn.</li>
  <li>Chép các giá trị <code>effective</code> vừa in ra vào đối tượng <code>current</code> trong <code>04-target-shortlist.mjs</code>, chỉnh <code>PREP_MONTHS_THIS_YEAR</code> đúng số tháng chuẩn bị trước đợt nộp đơn tới của bạn, rồi chạy bằng <code>node</code> để xem bậc nào rơi vào <code>ANCHOR NOW</code>, <code>STRETCH THIS YEAR</code> và <code>MULTI-YEAR TARGET</code>.</li>
  <li>Điền hoàn chỉnh hai mẫu văn bản ở Mục 2 và Mục 5 (chọn nhánh dự án A/B/C/D/E và ba công ty mục tiêu theo trang chính thức) rồi lưu vào thư mục học — đây là đầu vào trực tiếp cho <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-2-lab">Bài 0.2 — Lab chương 0 &amp; Mốc dự án 0</a>.</li>
</ol>
<p><strong>Đạt khi:</strong> bản sửa cửa sổ nửa mở chạy xanh <code>OK 6/6</code>, bạn có output cá nhân từ cả <code>01-evidence-audit.py</code> lẫn <code>04-target-shortlist.mjs</code>, và chốt thành văn bản hai khoảng trống ưu tiên cao nhất cùng danh mục ba tầng công ty cho năm nay.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Evidence Cap (trần bằng chứng)</span><span class="v">Mức điểm tối đa bạn được phép tự chấm dựa trên bằng chứng kiểm chứng mạnh nhất đang có (L0 = 1,0 · L1 = 2,0 · L2 = 3,5 · L3 = 5,0).</span></div>
  <div class="kv"><span class="k">Gap List (danh sách khoảng trống)</span><span class="v">Danh sách các điểm hụt so với ngưỡng mục tiêu được sắp theo trọng số vòng, giúp bạn sửa lỗ hổng ảnh hưởng lớn nhất trước.</span></div>
  <div class="kv"><span class="k">Illusion of Competence (ảo giác năng lực)</span><span class="v">Nhầm lẫn giữa việc đọc hiểu lời giải có sẵn với khả năng tự làm đúng dưới áp lực bấm giờ phòng phỏng vấn.</span></div>
  <div class="kv"><span class="k">Calibration (hiệu chuẩn thang chấm)</span><span class="v">Đưa các người chấm (hoặc bản tự chấm của bạn) về chung một bộ bằng chứng cụ thể thay vì cảm tính cá nhân.</span></div>
  <div class="kv"><span class="k">Veto Risk (rủi ro bị chặn đánh trượt)</span><span class="v">Khoảng trống ở một vòng cốt lõi (như coding có giờ, behavioral, tiếng Anh) đủ sức đánh trượt hồ sơ dù các vòng khác điểm cao.</span></div>
  <div class="kv"><span class="k">Cooldown Period (thời gian chờ nộp lại)</span><span class="v">Khoảng thời gian công ty yêu cầu chờ trước khi bạn được ứng tuyển lại sau lần trượt — luôn kiểm tra trên trang chính thức của từng hãng.</span></div>
  <div class="kv"><span class="k">Target Portfolio (danh mục công ty mục tiêu)</span><span class="v">Cách chia đơn ứng tuyển thành ba tầng — Chắc tay, Vươn tới năm nay, Dài hạn — để vừa có bước tiến thật vừa không đốt cooldown quá sớm.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Tự chấm bằng cảm giác luôn kéo điểm lên cao vì đọc hiểu dễ bị nhầm với làm được; áp trần bằng chứng (L0–L3) lập tức phơi bày khoảng chênh ảo giác thật sự.</li>
  <li>Hãy tự chấm theo đúng năm vòng phỏng vấn (Coding, System Design, Chuyên ngành Backend / SRE / AI, Behavioral, Tiếng Anh phỏng vấn) thay vì danh sách công nghệ rời rạc.</li>
  <li>Một bài kiểm tra chẩn đoán coding 15 phút kèm 6 test biên bằng Python và JavaScript tách bạch ngay năng lực L2 thật với luyện tập không bấm giờ L1.</li>
  <li>Nhân khoảng trống với trọng số từng vòng biến năm nỗi lo mơ hồ thành một Danh sách khoảng trống có thứ tự, ngăn bạn mất thời gian trau chuốt mảng đã đạt chuẩn.</li>
  <li>Danh mục công ty ba tầng (Chắc tay · Vươn tới năm nay · Dài hạn) giúp bạn đi từng bậc vững chắc từ công ty outsourcing tới khu vực và big tech mà không đốt quyền nộp lại quá sớm.</li>
  <li>Tuyệt đối không ngụy tạo bằng chứng hay gian lận OA; dùng dự án thật đã ghi chép và luyện trung thực có bấm giờ để nâng điểm từ L1 lên L3.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Interviewing at Amazon</span><span class="lc-sub">Trang chính thức giải thích cách Amazon tổ chức vòng phỏng vấn và đánh giá bằng chứng theo Leadership Principles.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How We Hire</span><span class="lc-sub">Trang chính thức về quy trình phỏng vấn có cấu trúc, thang chấm thống nhất và rà soát tuyển dụng của Google.</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring Tips</span><span class="lc-sub">Hướng dẫn chính thức từ Microsoft về cách chuẩn bị vòng giải quyết vấn đề và trình bày kinh nghiệm rõ ràng.</span></span>
</a>
<a class="link-card" href="https://careers.shopee.sg/" target="_blank" rel="noopener">
  <span class="lc-ico">🌏</span>
  <span class="lc-body"><span class="lc-title">Shopee Careers — Cổng tuyển dụng chính thức</span><span class="lc-sub">Kiểm tra trực tiếp vị trí kỹ sư và chương trình sinh viên đang mở trước khi đưa vào danh mục mục tiêu khu vực.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem chính thức sự cố CSDL ngày 31/01/2017</span><span class="lc-sub">Bài học thực tế kinh điển về việc giả định chưa kiểm chứng sẽ gãy khi gặp áp lực, và cách phân tích bằng chứng không đổ lỗi.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.2 — 🧪 Lab 0: Build your evidence-backed Big-Tech readiness kit & Milestone 0|||0.2 — 🧪 Lab 0: Dựng bộ hồ sơ tự kiểm toán Big Tech & Mốc dự án 0",
      slug: "pvbt-0-2-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tổng hợp toàn bộ Chương 0 qua lab thực hành sửa bộ kiểm toán năng lực bằng numpy, giải bài quét lease TaskHub bằng Python/JS có test biên, và hoàn thiện Mốc dự án 0 có bộ kiểm tự động.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.2 · Lab 0 &amp; Project Milestone 0</span>
<h2>Build your evidence-backed Big-Tech readiness kit and pin Milestone 0</h2>
<p class="lead">Before you dive into company loops in Chapter 1, turn everything from Section 0 into runnable code and verifiable files: fix a buggy readiness audit engine with NumPy, debug a timed TaskHub lease-scanner coding task in Python and JavaScript, and pass an automated gate for Milestone 0 of your course-long kit.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/interview-prep/learn?lessonSlug=pv-0-3-lab-bang-ung-tuyen">IT Interview Prep 0.3 — Lab 0</a> and <a href="/courses/interview-prep/learn?lessonSlug=pv-0-2-ban-do-ky-nang">0.2 — Skill Matrix</a>: building a general Vietnamese job-hunt tracker, reading local job descriptions, and mapping skills line by line. We do not repeat that spreadsheet here. Instead, this lab focuses strictly on what changes for regional tech and global big tech: evidence ceilings across five independent interview loops, hiring-committee veto risk, timed coding with boundary tests, official-source company tiers, and a sustainable 6-month study budget.</p></div>

<h3>1. Context &amp; lab brief: pinning your baseline before running</h3>
<p>Think of starting a multi-year big-tech plan without a pinned baseline like taking off on a long road trip without checking the fuel gauge, tire pressure, or map. You feel busy driving, yet six months later you cannot prove whether you moved closer to the destination. In software engineering, teams never optimize a service before taking a baseline measurement and pinning the exact commit hash.</p>
<p>This exact lesson came from two real incidents. First, on <strong>15/04/2026</strong> on <code>notes.example</code>, a deployment script pushed <code>HEAD</code> at push time instead of the exact commit that had been deployed, accidentally leaking 19 undeployed commits to GitHub; the fix was to pin the commit SHA right at the start and push only that pinned SHA. Second, in the official <strong>GitLab.com 31/01/2017</strong> database outage postmortem, several backup procedures that people assumed were working turned out to have silent gaps when pressure hit. Your Section 0 baseline obeys the same engineering discipline: measure with real checks, record evidence levels, and pin Milestone 0 before advancing to <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-1-neu-da-hoc">Chapter 1</a>.</p>
<p>This lab synthesizes all three lessons in Section 0 — <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-8-bat-dau-tai-day">Lesson 0.8 (rubrics, ladder, official sources, and capstone tracks)</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-9-bat-dau-khi-khong-co">Lesson 0.9 (three failure modes and the 8h steady / 3.5h maintenance weekly plan)</a>, and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-1-tu-danh-gia">Lesson 0.1 (L0–L3 evidence ceilings, illusion gap, and 3-tier target list)</a> — into one concrete workspace.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 1 · Audit</span><span class="lz-t">Fix the NumPy engine</span><span class="lz-d">Apply L0–L3 ceilings, compute illusion gap, allocate 8h/week by priority, and flag VETO-RISK loops.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2 · Timed Code</span><span class="lz-t">Debug lease scanner</span><span class="lz-d">Fix 4 real interview bugs on a TaskHub AI-agent heartbeat problem in Python &amp; JS with 6 edge tests.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3 · Voice &amp; STAR</span><span class="lz-t">Capture L2 micro-proof</span><span class="lz-d">Draft 1 real incident STAR bullet card and record a 2-minute English explanation without reading a script.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4 · Milestone 0</span><span class="lz-t">Pass automated gate</span><span class="lz-d">Assemble your Milestone 0 JSON kit and pass 6/6 automated checks before entering Chapter 1.</span></div>
</div>

<h3>2. Required deliverables (5 numbered tasks)</h3>
<ol>
  <li><strong>Task 1 — Repair the Readiness Audit Engine (Python 3.11+ &amp; NumPy):</strong> Start from <code>chay/pvbt-0-2-lab/01-starter-audit.py</code>. Enforce the L0–L3 evidence ceiling (<code>L0=1.0</code>, <code>L1=2.0</code>, <code>L2=3.5</code>, <code>L3=5.0</code>), compute both gut-feeling readiness and evidence-backed readiness, allocate the <code>8.0 h/week</code> steady budget proportionally to weighted priority gap, flag <code>VETO-RISK</code> on any critical loop (<code>coding</code>, <code>behavioral</code>, <code>english</code>) with gap &ge; <code>1.0</code>, and compute the 26-week (6-month) study budget assuming 1 maintenance week (<code>3.5 h</code>) out of every 4 weeks.</li>
  <li><strong>Task 2 — Timed Coding Diagnostic (15 minutes, Python &amp; JavaScript):</strong> Start from <code>chay/pvbt-0-2-lab/02-starter-lease.mjs</code>. The prompt comes straight from <strong>TaskHub</strong> on <code>notes.example</code>, where AI agents hold timed task leases and send heartbeats while a 60-second scanner marks expired tasks <code>Blocked</code>. Given heartbeat log entries <code>(task_id, timestamp_sec)</code>, a non-negative <code>lease_ttl_sec</code>, and <code>scan_time_sec</code>, return the lexicographically sorted list of expired task IDs where <code>scan_time_sec - last_valid_heartbeat &gt; lease_ttl_sec</code> (ignoring future timestamps <code>&gt; scan_time_sec</code>). Pass all 6 boundary tests and benchmark 50,000 synthetic events in both Python and Node.js.</li>
  <li><strong>Task 3 — Micro-Evidence for Behavioral &amp; English:</strong> Write one 4-line STAR card based on a real event you lived through (Minh would use the 15/04/2026 SHA pin) and record a 2-minute unscripted English audio clip explaining your Task 2 lease-scanner approach and its Big-O complexity. Count pauses longer than 10 seconds honestly.</li>
  <li><strong>Task 4 — Assemble &amp; Validate Milestone 0:</strong> Register your capstone track (<code>A</code>, <code>B</code>, <code>C</code>, <code>D</code>, or <code>E</code> from Lesson 0.8), choose 3 target companies across 3 tiers (Anchor · Stretch · Long-term) using <strong>official career portal HTTPS URLs only</strong>, list at least 2 real anchor projects, and make your profile pass <code>6/6</code> checks in <code>chay/pvbt-0-2-lab/06-milestone0-validator.mjs</code>.</li>
  <li><strong>Task 5 — Pin Your Baseline Snapshot:</strong> Save the outputs of your audit script, coding tests, and validator inside your personal <code>big-tech-kit/milestone-0/</code> folder with today's date so you can measure real progress after 4, 12, and 26 weeks.</li>
</ol>

<h4>The math behind Task 1: intuition, hand calculation, NumPy check, and symbols</h4>
<p><strong>Plain-language intuition:</strong> Do not split your 8 weekly study hours evenly across five skills like slicing a pizza into five equal pieces. Put the biggest slices on the skills that are both <em>important for your target tier</em> and <em>furthest behind on real evidence</em>. Remember: all target numbers below are <strong>hypothetical planning assumptions</strong> for learning the calculation method, not any company's internal hiring bar.</p>
<p><strong>Small hand-worked example:</strong> Suppose a pre-OJT student rates themselves by gut feeling as <code>[4.0, 3.0, 3.5, 4.0, 3.5]</code> across <code>[coding, design, domain, behavioral, english]</code>, with evidence levels <code>[L1, L0, L2, L1, L0]</code>, hypothetical Tier 2 target <code>[3.5, 2.5, 3.0, 3.0, 3.0]</code>, and weights <code>[0.30, 0.20, 0.20, 0.15, 0.15]</code>:</p>
<ul>
  <li><strong>Step A — Apply ceiling:</strong> <code>e = min(gut, ceiling) = [min(4.0,2.0), min(3.0,1.0), min(3.5,3.5), min(4.0,2.0), min(3.5,1.0)] = [2.0, 1.0, 3.5, 2.0, 1.0]</code>.</li>
  <li><strong>Step B — Gap &amp; weighted priority:</strong> <code>g = max(target - e, 0) = [1.5, 1.5, 0.0, 1.0, 2.0]</code>. Multiply by weights: <code>p = [0.30&times;1.5, 0.20&times;1.5, 0.20&times;0.0, 0.15&times;1.0, 0.15&times;2.0] = [0.45, 0.30, 0.00, 0.15, 0.30]</code>. Total priority <code>Σ p<sub>j</sub> = 0.45 + 0.30 + 0.00 + 0.15 + 0.30 = 1.20</code>.</li>
  <li><strong>Step C — Proportional weekly hours (8.0 h steady week):</strong>
    Coding: <code>8.0 &times; (0.45 / 1.20) = 3.00 h</code> ·
    Design: <code>8.0 &times; (0.30 / 1.20) = 2.00 h</code> ·
    Domain: <code>8.0 &times; (0.00 / 1.20) = 0.00 h</code> ·
    Behavioral: <code>8.0 &times; (0.15 / 1.20) = 1.00 h</code> ·
    English: <code>8.0 &times; (0.30 / 1.20) = 2.00 h</code>. Sum = <code>8.00 h</code>.</li>
  <li><strong>Step D — Evidence-backed readiness &amp; illusion gap:</strong> Every gut score meets or beats target, so <code>R<sub>gut</sub> = 100.00%</code>. With evidence caps, <code>R<sub>evid</sub> = 0.30&times;(2.0/3.5) + 0.20&times;(1.0/2.5) + 0.20&times;1.0 + 0.15&times;(2.0/3.0) + 0.15&times;(1.0/3.0) = 0.1714 + 0.0800 + 0.2000 + 0.1000 + 0.0500 = 0.6014 = 60.14%</code>. Illusion gap = <code>100.00% - 60.14% = +39.86</code> percentage points.</li>
  <li><strong>Step E — 6-month (26-week) study hours:</strong> With 1 maintenance week out of every 4 (<code>26 // 4 = 6</code> maintenance weeks at <code>3.5 h</code>, <code>20</code> steady weeks at <code>8.0 h</code>): <code>20 &times; 8.0 + 6 &times; 3.5 = 160.0 + 21.0 = 181.0 h</code>.</li>
</ul>
<p><strong>Standard notation explained:</strong></p>
<ul>
  <li><code>e<sub>i</sub> = min(s<sub>i</sub>, c(L<sub>i</sub>))</code> — effective score on loop <code>i</code>, where <code>s<sub>i</sub></code> is gut score and <code>c(L<sub>i</sub>)</code> is the ceiling of evidence level <code>L<sub>i</sub></code>.</li>
  <li><code>g<sub>i</sub> = max(t<sub>i</sub> - e<sub>i</sub>, 0)</code> and <code>p<sub>i</sub> = w<sub>i</sub> &times; g<sub>i</sub></code> — non-negative gap to target <code>t<sub>i</sub></code> and weighted priority with weight <code>w<sub>i</sub></code> (<code>Σ w<sub>i</sub> = 1</code>).</li>
  <li><code>h<sub>i</sub> = H<sub>week</sub> &times; (p<sub>i</sub> / Σ p<sub>j</sub>)</code> — weekly hours allocated to loop <code>i</code> out of total budget <code>H<sub>week</sub></code>.</li>
  <li><code>R = 100 &times; Σ w<sub>i</sub> &times; min(e<sub>i</sub> / t<sub>i</sub>, 1)</code> — weighted readiness percentage, capped at 100% per loop so excess strength in one loop cannot mask a weak loop.</li>
</ul>

<h3>3. Starter code — run it first to see the real failures</h3>
<p>Do not guess what is broken. Run both starter scripts on your machine first and observe how a buggy audit script gives false confidence while a buggy lease scanner fails five out of six real edge cases.</p>

<p><strong>Starter 1 — Buggy Readiness Audit (<code>chay/pvbt-0-2-lab/01-starter-audit.py</code>):</strong></p>
<pre><code class="language-python"><span class="tok-comment"># 01-starter-audit.py — Starter code (intentionally buggy) for Lab 0 Task 1</span>
<span class="tok-comment"># Run: .venv/bin/python chay/pvbt-0-2-lab/01-starter-audit.py</span>
import numpy as np

AXES = ["coding", "design", "domain", "behavioral", "english"]
GUT_SCORES = np.array([4.0, 3.0, 3.5, 4.0, 3.5], dtype=float)
EVIDENCE_LEVELS = ["L1", "L0", "L2", "L1", "L0"]
TARGET_TIER2 = np.array([3.5, 2.5, 3.0, 3.0, 3.0], dtype=float)
WEIGHTS = np.array([0.30, 0.20, 0.20, 0.15, 0.15], dtype=float)
WEEKLY_HOURS = 8.0


def evaluate_naive(gut_scores, evidence_levels, target, weights, weekly_hours):
    <span class="tok-comment"># BUG 1: Ignores evidence_levels completely and trusts gut_scores directly</span>
    effective = gut_scores.copy()
    ratios = np.minimum(effective / target, 1.0)
    readiness_pct = float(np.sum(weights * ratios) * 100.0)

    <span class="tok-comment"># BUG 2: Splits weekly hours equally instead of weighting by priority gap</span>
    hours_per_axis = np.full(len(AXES), weekly_hours / len(AXES))

    <span class="tok-comment"># BUG 3: No VETO-RISK detection on critical loops (coding, behavioral, english)</span>
    verdict = "READY FOR TIER 2" if readiness_pct &gt;= 80.0 else "NEEDS WORK"
    return effective, readiness_pct, hours_per_axis, verdict


if __name__ == "__main__":
    eff, pct, hrs, verdict = evaluate_naive(
        GUT_SCORES, EVIDENCE_LEVELS, TARGET_TIER2, WEIGHTS, WEEKLY_HOURS
    )
    print("=== NAIVE STARTER AUDIT (BUGGY) ===")
    print(f"Readiness score : {pct:.2f}% -&gt; {verdict}")
    for axis, s, lvl, t, h in zip(AXES, eff, EVIDENCE_LEVELS, TARGET_TIER2, hrs):
        print(f"  {axis:&lt;10} | used={s:.1f} (evidence={lvl}) | target={t:.1f} | study={h:.2f}h/wk")</code></pre>
<div class="out">=== NAIVE STARTER AUDIT (BUGGY) ===
Readiness score : 100.00% -&gt; READY FOR TIER 2
  coding     | used=4.0 (evidence=L1) | target=3.5 | study=1.60h/wk
  design     | used=3.0 (evidence=L0) | target=2.5 | study=1.60h/wk
  domain     | used=3.5 (evidence=L2) | target=3.0 | study=1.60h/wk
  behavioral | used=4.0 (evidence=L1) | target=3.0 | study=1.60h/wk
  english    | used=3.5 (evidence=L0) | target=3.0 | study=1.60h/wk</div>

<p><strong>Starter 2 — Buggy TaskHub Lease Scanner (<code>chay/pvbt-0-2-lab/02-starter-lease.mjs</code>):</strong></p>
<pre><code class="language-javascript"><span class="tok-comment">// 02-starter-lease.mjs — Starter code (intentionally buggy) for Lab 0 Task 2</span>
<span class="tok-comment">// Context: TaskHub AI agent lease/heartbeat scanner (every 60s marks expired tasks Blocked)</span>
<span class="tok-comment">// Run: node chay/pvbt-0-2-lab/02-starter-lease.mjs</span>

export function findExpiredLeasesBuggy(events, leaseTtlSec, scanTimeSec) {
  const lastSeen = new Map();
  for (const [taskId, ts] of events) {
    <span class="tok-comment">// BUG 1: Overwrites even when an older log line arrives later (unsorted input)</span>
    <span class="tok-comment">// BUG 2: Does not ignore future timestamps (ts &gt; scanTimeSec)</span>
    lastSeen.set(taskId, ts);
  }
  const expired = [];
  for (const [taskId, lastTs] of lastSeen.entries()) {
    <span class="tok-comment">// BUG 3: Off-by-one — exact boundary (scanTimeSec - lastTs === leaseTtlSec) is still alive</span>
    if (scanTimeSec - lastTs &gt;= leaseTtlSec) {
      expired.push(taskId);
    }
  }
  <span class="tok-comment">// BUG 4: Does not sort output lexicographically</span>
  return expired;
}

const tests = [
  {
    name: '1. Empty log',
    events: [],
    ttl: 60,
    scan: 1000,
    want: [],
  },
  {
    name: '2. Exact boundary (scan - last === ttl must stay ALIVE)',
    events: [['task-a', 940], ['task-b', 939]],
    ttl: 60,
    scan: 1000,
    want: ['task-b'],
  },
  {
    name: '3. Out-of-order heartbeats (keep MAX timestamp)',
    events: [['task-a', 980], ['task-a', 900]],
    ttl: 60,
    scan: 1000,
    want: [],
  },
  {
    name: '4. Zero TTL (only heartbeat at scanTime is alive)',
    events: [['task-a', 500], ['task-b', 499]],
    ttl: 0,
    scan: 500,
    want: ['task-b'],
  },
  {
    name: '5. Future timestamp ignored (ts &gt; scanTime)',
    events: [['task-a', 900], ['task-a', 1050], ['task-b', 1020]],
    ttl: 60,
    scan: 1000,
    want: ['task-a'],
  },
  {
    name: '6. Deterministic sorted output',
    events: [['task-z', 100], ['task-a', 100], ['task-m', 990]],
    ttl: 60,
    scan: 1000,
    want: ['task-a', 'task-z'],
  },
];

let passed = 0;
console.log('=== STARTER LEASE SCANNER TEST RUN ===');
for (const tc of tests) {
  const got = findExpiredLeasesBuggy(tc.events, tc.ttl, tc.scan);
  const ok = JSON.stringify(got) === JSON.stringify(tc.want);
  if (ok) passed++;
  console.log(&#96;&#36;{ok ? 'PASS' : 'FAIL'} | &#36;{tc.name} -&gt; got=&#36;{JSON.stringify(got)} want=&#36;{JSON.stringify(tc.want)}&#96;);
}
console.log(&#96;Summary: &#36;{passed}/&#36;{tests.length} passed&#96;);</code></pre>
<div class="out">=== STARTER LEASE SCANNER TEST RUN ===
PASS | 1. Empty log -&gt; got=[] want=[]
FAIL | 2. Exact boundary (scan - last === ttl must stay ALIVE) -&gt; got=["task-a","task-b"] want=["task-b"]
FAIL | 3. Out-of-order heartbeats (keep MAX timestamp) -&gt; got=["task-a"] want=[]
FAIL | 4. Zero TTL (only heartbeat at scanTime is alive) -&gt; got=["task-a","task-b"] want=["task-b"]
FAIL | 5. Future timestamp ignored (ts &gt; scanTime) -&gt; got=[] want=["task-a"]
FAIL | 6. Deterministic sorted output -&gt; got=["task-z","task-a"] want=["task-a","task-z"]
Summary: 1/6 passed</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Jumping straight into code without clarifying boundary rules.</strong> Notice how in Starter 2 the code looks "almost right" at a glance, yet fails 5 out of 6 cases on real production edge conditions: an out-of-order log line, a heartbeat landing on the exact TTL boundary, a zero TTL, a clock-skew future timestamp, and unsorted output. In a big-tech coding round, asking those four clarifying questions aloud <em>before</em> coding is one of the strongest positive signals you can produce (see also <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-3-test">Coding Interview Prep 10.3</a>).</p></div>

<h3>4. Three-tier progressive hints (try first, read one tier at a time)</h3>
<p>Attempt Tasks 1 and 2 on your own for at least 20 minutes first. Read Tier 1 only if you are stuck on direction, Tier 2 if you need the exact mechanics, and Tier 3 only right before checking the reference solution.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Hint Tier 1 — Direction (Mental model)</div><div class="lz-nsub">In Task 1, treat evidence level as a hard speed governor: even if a car's speedometer reads 4.0, an L1 road limits effective speed to 2.0. In Task 2, think of each task's state at <code>scan_time_sec</code> as a single summary value: the latest valid heartbeat seen <em>on or before</em> the scan moment.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Hint Tier 2 — Mechanics (Data structures &amp; formulas)</div><div class="lz-nsub">In Task 1, map <code>evidence_levels</code> to a NumPy array <code>ceilings</code>, then compute <code>effective = np.minimum(gut_scores, ceilings)</code>, <code>gaps = np.maximum(target - effective, 0.0)</code>, and <code>priorities = weights * gaps</code>. Handle the division-by-zero case if <code>sum(priorities) == 0</code>. In Task 2, skip any event with <code>ts &gt; scan_time_sec</code>, update the hash map only when <code>task_id</code> is unseen or <code>ts &gt; prev</code>, and test strict inequality <code>scan_time_sec - last_ts &gt; lease_ttl_sec</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hint Tier 3 — Near-solution checklist (Edge cases &amp; guards)</div><div class="lz-nsub">Check four details before running tests: (1) reject negative <code>lease_ttl_sec</code> with a clear error; (2) for Task 2 Case 5, <code>task-b</code> only has a future event at <code>1020 &gt; 1000</code>, so skipping future events means <code>task-b</code> is not yet active at <code>1000</code> and is NOT marked expired; (3) sort the output list at the end (<code>O(n + k log k)</code> where <code>k</code> is distinct tasks); (4) in Task 1, check <code>VETO-RISK</code> only on <code>{"coding", "behavioral", "english"}</code> where <code>gap &gt;= 1.0</code>.</div></div></div>
</div>

<h3>5. Grading rubric (10 points total)</h3>
<p>Score your own work strictly against this 10-point engineering rubric — the same principle big-tech loops use: every point requires observable proof, not a gut impression.</p>
<table>
  <thead>
    <tr><th>Criterion</th><th>Max pts</th><th>Full marks (Observable proof)</th><th>Zero / Half marks (Common fail)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. NumPy Readiness Audit &amp; Math</strong></td><td>2.5</td><td>Output matches hand calculation exactly (<code>60.14%</code>, <code>+39.86 pp</code>, hours <code>3.00 / 2.00 / 0.00 / 1.00 / 2.00</code>, <code>181.0h</code> over 6 months) and flags all 3 <code>VETO-RISK</code> loops.</td><td>Trusts gut score, divides hours equally, or crashes when all gaps equal zero.</td></tr>
    <tr><td><strong>2. Timed Lease Scanner (Python &amp; JS)</strong></td><td>2.5</td><td>Both Python and Node.js pass <code>OK 6/6</code> boundary tests, run in <code>O(n + k log k)</code>, and finish the 50,000-event synthetic benchmark cleanly.</td><td>Fails boundary <code>=== ttl</code>, breaks on unsorted/future logs, or uses <code>O(n&sup2;)</code> nested loops.</td></tr>
    <tr><td><strong>3. Behavioral &amp; English Micro-Proof</strong></td><td>1.5</td><td>1 real-event STAR card with real dates/facts (no invented user counts) + 2-minute unscripted English audio recording with honest pause count.</td><td>Vague "my team did it" bullet or skipped speaking aloud.</td></tr>
    <tr><td><strong>4. Milestone 0 Validator Gate</strong></td><td>2.5</td><td>Personal Milestone 0 JSON passes <code>6/6</code> automated checks in <code>06-milestone0-validator.mjs</code> (track A–E, 3 official HTTPS URLs across 3 tiers, &ge;2 real projects, valid L0–L3 caps, steady + maintenance hours).</td><td>Uses forum/rumor URLs, omits maintenance weeks, or sets score above evidence ceiling.</td></tr>
    <tr><td><strong>5. Baseline Hygiene &amp; Honesty</strong></td><td>1.0</td><td>Outputs saved in <code>big-tech-kit/milestone-0/</code> with date stamp and clear separation between measured facts vs hypothetical planning assumptions.</td><td>No saved baseline files or mixes official rules with forum hearsay.</td></tr>
  </tbody>
</table>

<h3>6. What if…?, bad actors, how companies do it, and interviewer questions</h3>
<p><strong>What if…? Three real situations right after Lab 0:</strong></p>
<ul>
  <li><strong>What if you could not finish Task 2 in 15 minutes without peeking at Tier 2 hints?</strong> That is genuinely valuable data: record your Coding axis honestly as <code>L1 (max 2.0)</code> rather than inflating it to <code>L2</code>, log the exact bug you hit (e.g., off-by-one or unsorted input) into your error notebook, and practice two timed drills per week on <code>/codelab</code> following <a href="/courses/dsa-interview/learn?lessonSlug=dsa-11-1-lo-trinh">Coding Interview Prep 11.1</a>.</li>
  <li><strong>What if your personal audit shows 4 out of 5 loops below target for Tier 2?</strong> Keep Tier 1 (Outsourcing OJT / first engineering job) as your active Anchor target right now. Do not burn big-tech application cooldowns early; stack evidence from Tier 1 first while fixing your top two weighted gaps over the next 26 weeks.</li>
  <li><strong>What if a heavy university exam month leaves you only 3.5 hours a week?</strong> Switch deliberately to your pre-planned maintenance weeks (<code>3.5 h/wk</code>) instead of quitting completely. As Task 1 shows, even with 1 maintenance week every 4 weeks across 6 months, you still accumulate <code>181.0 hours</code> of focused practice.</li>
</ul>

<p><strong>Bad-actor angle — shortcuts that destroy trust:</strong> When a baseline audit exposes a large illusion gap, impatience makes people vulnerable to three traps: (1) paying for "guaranteed Big Tech pass" coaching or leaked OA question banks, (2) running hidden AI overlay tools during proctored online assessments (which violates testing integrity rules and can result in permanent hiring disqualification), and (3) fabricating fake user counts or claiming team achievements as solo work on resumes. Use AI honestly during <em>practice</em> — ask it to generate extra edge cases, critique your English clarity, or quiz you with follow-up "why" questions — never to fake live assessments or invent metrics.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating crowd-sourced salary sites or forum threads as official hiring rules, or overwriting Milestone 0 without keeping history.</strong> Sites like <code>levels.fyi</code> are user-reported aggregates, not official company policy; always check each company's official career portal for current process details. Likewise, never silently overwrite your Month 0 audit numbers when you re-test in Month 3 — keep dated snapshots so you can prove your real learning velocity.</p></div>

<p><strong>How companies actually do this behind the scenes:</strong> Standardized hiring loops rely on written rubrics submitted independently by each interviewer right after the interview, before seeing teammates' notes. Hiring committees or bar-raising reviewers do not reward "100% confident claims" — they look for verifiable evidence across coding, problem decomposition, testing habits, domain depth, and behavioral ownership. Treating your Milestone 0 like a real engineering readiness packet trains the exact habit hiring panels value.</p>

<p><strong>What interviewers will ask (3 levels):</strong></p>
<ol>
  <li><strong>Intern / OJT — "You mentioned running a self-audit before applying. What specific weakness did you discover and how did you verify you fixed it?"</strong>
    <br /><em>Short model answer:</em> "My first timed coding check showed I missed out-of-order logs and exact TTL boundaries when rushing. I capped my self-score at L1, added a 90-second edge-case checklist before coding, and tracked six timed problems until I passed boundary tests on the first run."
    <br /><em>Follow-up "why":</em> "Why did you separate evidence level from how confident you felt?"
    <br /><em>Common mistake:</em> Saying "my weakness is being a perfectionist" instead of citing a real measurable skill gap and corrective action.</li>
  <li><strong>1–2 years experience — "In the lease-scanner problem, why ignore future timestamps rather than treating them as alive or throwing an exception?"</strong>
    <br /><em>Short model answer:</em> "In distributed logs, small clock skew or buffered batches can include events stamped slightly after the scan cutoff. Ignoring timestamps greater than <code>scan_time_sec</code> gives a consistent point-in-time snapshot; in production I would also log a clock-skew warning metric and clarify with the product owner whether to reject or clamp."
    <br /><em>Follow-up "why":</em> "What changes if the log contains 50 million events streaming continuously instead of a single in-memory list?"
    <br /><em>Common mistake:</em> Hard-coding an assumption silently without naming the trade-off or observability signal.</li>
  <li><strong>3+ years experience — "How do you decide which engineering gaps to invest in when a team has limited weekly capacity?"</strong>
    <br /><em>Short model answer:</em> "I weight each gap by risk and impact rather than splitting time evenly. Veto-level reliability or security gaps get priority first, while maintaining working strengths with a small fixed maintenance budget so nothing regresses during crunch weeks."
    <br /><em>Follow-up "why":</em> "Tell me about a time a pinned baseline prevented a bad rollout or misguided plan."
    <br /><em>Common mistake:</em> Giving abstract management buzzwords without an explicit weighting rule or concrete maintenance guardrail.</li>
</ol>

<h3>🛠 Project Milestone 0 — Initialize "Your Big-Tech Application Kit"</h3>
<p>This milestone locks in the foundation of your course-long capstone project from <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-8-bat-dau-tai-day">Lesson 0.8</a> (which grows through Milestones 1–12 into your full application kit and five scored mocks in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-1-ho-so">Lesson 12.1</a>). Your kit has four clean layers:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 4 · Automated Gate</span><span class="lz-v"><code>06-milestone0-validator.mjs</code> verifies track, 3 official URLs, 2 real projects, L0–L3 caps, and steady + maintenance hours.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Real Evidence Store</span><span class="lz-v">Timed coding logs (Python + JS), 1 real-incident STAR card, and 1 unscripted 2-minute English audio clip.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Official Target Sheet</span><span class="lz-v">3-tier company list (Anchor · Stretch · Long-term) linked strictly to official career portals, never forum rumors.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 1 · Baseline Audit</span><span class="lz-v">Dated output of <code>03-solution-audit.py</code> showing effective scores, illusion gap, top-2 priorities, and 6-month hour budget.</span></div>
</div>

<p>Match your Milestone 0 deliverables to the capstone track you chose in Lesson 0.8:</p>
<table>
  <thead>
    <tr><th>Capstone track</th><th>What Milestone 0 contains for your track</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Track A — Backend / Fullstack New Grad</strong></td><td>Audit weighted toward Coding + API/SQL Design; anchor projects: LabFlow booking API + <code>notes.example</code> Express/PostgreSQL/Redis; 3-tier list moving from outsourcing/VN product toward Shopee/Grab and global SDE.</td></tr>
    <tr><td><strong>Track B — DevOps / SRE / Cloud</strong></td><td>Audit weighted toward Domain (Linux/Docker/troubleshooting) + Coding; anchor projects: <code>notes.example</code> VPS/Docker/nginx incidents (10/03 502, 15/04 SHA pin, 02/05 R2 sandbox) + LabFlow deployment; paired with <a href="/roadmap/devops">DevOps Roadmap</a> and future <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>.</td></tr>
    <tr><td><strong>Track C — AI / ML Engineer (Product)</strong></td><td>Audit weighted toward Coding + AI/LLM Domain; anchor projects: <code>notes.example</code> multi-provider LLM gateway &amp; cost caps + TaskHub AI agent lease scanner + LabFlow AI assistant; paired with <a href="/roadmap/ai-engineer">AI Engineer Roadmap</a> and future <a href="/courses/machine-learning">Machine Learning</a> / <a href="/courses/mlops-llmops">MLOps &amp; LLMOps</a>.</td></tr>
    <tr><td><strong>Track D — Remote / Abroad</strong></td><td>Audit puts strict <code>VETO-RISK</code> focus on Interview English + timed coding; anchor projects documented in public English READMEs; official career + government visa portals recorded for Singapore / Japan / Germany.</td></tr>
    <tr><td><strong>Track E — Self-chosen</strong></td><td>Same 6 automated validation rules applied to your own target role, 3 official company URLs across 3 tiers, and any 2 real verifiable projects you built or operated.</td></tr>
  </tbody>
</table>

<p><strong>Run the Milestone 0 automated validator (<code>chay/pvbt-0-2-lab/06-milestone0-validator.mjs</code>):</strong> Replace <code>validSample</code> with your real data and run until all 6 checks pass. <strong>Note on <code>requireGlobalList</code>:</strong> <code>OFFICIAL_HOSTS</code> only pre-lists the global and regional career portals verified in this course (including Shopee VN/SG and Grab). If your Tier 1 Anchor is a Vietnamese company not yet in <code>OFFICIAL_HOSTS</code> (such as FPT Software or a local product company), keep <code>requireGlobalList: false</code> on that entry (the validator still enforces <code>https://</code>) — or add that company's verified official career-portal hostname to <code>OFFICIAL_HOSTS</code> so you do not hit an <code>uses unverified host</code> error.</p>
<pre><code class="language-javascript"><span class="tok-comment">// 06-milestone0-validator.mjs — Automated gate for Milestone 0 ("Your Big-Tech Application Kit")</span>
<span class="tok-comment">// Run: node chay/pvbt-0-2-lab/06-milestone0-validator.mjs</span>

const VALID_TRACKS = new Set(['A', 'B', 'C', 'D', 'E']);
const CEILING = { L0: 1.0, L1: 2.0, L2: 3.5, L3: 5.0 };
<span class="tok-comment">// Built-in allowlist of official global/regional career hosts; for local VN companies not listed here,</span>
<span class="tok-comment">// set requireGlobalList: false (https:// is still enforced) or add their official career hostname below.</span>
const OFFICIAL_HOSTS = new Set([
  'www.amazon.jobs',
  'aws.amazon.com',
  'www.google.com',
  'careers.google.com',
  'careers.microsoft.com',
  'jobs.careers.microsoft.com',
  'www.apple.com',
  'www.nvidia.com',
  'www.metacareers.com',
  'careers.shopee.sg',
  'careers.shopee.vn',
  'www.grab.careers',
]);

export function validateMilestone0(kit) {
  const errors = [];

  <span class="tok-comment">// Check 1: Track chosen from A/B/C/D/E</span>
  if (!VALID_TRACKS.has(kit.track)) {
    errors.push(&#96;Track "&#36;{kit.track}" is invalid; choose A, B, C, D, or E.&#96;);
  }

  <span class="tok-comment">// Check 2: Three target companies across 3 tiers with official HTTPS URLs</span>
  const tiers = new Set((kit.targets ?? []).map((t) =&gt; t.tier));
  if (kit.targets?.length !== 3 || !tiers.has('anchor') || !tiers.has('stretch') || !tiers.has('long_term')) {
    errors.push('Targets must contain 3 companies covering tiers: anchor, stretch, long_term.');
  }
  for (const t of kit.targets ?? []) {
    try {
      const u = new URL(t.officialUrl);
      if (u.protocol !== 'https:') {
        errors.push(&#96;Target "&#36;{t.company}" URL must use https://.&#96;);
      }
      if (t.requireGlobalList &amp;&amp; !OFFICIAL_HOSTS.has(u.hostname)) {
        errors.push(&#96;Target "&#36;{t.company}" uses unverified host "&#36;{u.hostname}" (use official career portal, not forum/rumor links).&#96;);
      }
    } catch {
      errors.push(&#96;Target "&#36;{t.company}" has malformed URL "&#36;{t.officialUrl}".&#96;);
    }
  }

  <span class="tok-comment">// Check 3: At least 2 real anchor projects</span>
  const realProjects = (kit.anchorProjects ?? []).filter((p) =&gt; p.name &amp;&amp; p.evidence &amp;&amp; p.evidence.length &gt;= 15);
  if (realProjects.length &lt; 2) {
    errors.push('Provide at least 2 real anchor projects with verifiable evidence notes (&gt;= 15 chars).');
  }

  <span class="tok-comment">// Check 4: Five interview axes obey evidence ceiling</span>
  const axes = ['coding', 'design', 'domain', 'behavioral', 'english'];
  for (const ax of axes) {
    const row = kit.audit?.[ax];
    if (!row || !(row.level in CEILING)) {
      errors.push(&#96;Axis "&#36;{ax}" missing valid evidence level (L0..L3).&#96;);
    } else if (row.effectiveScore &gt; CEILING[row.level]) {
      errors.push(
        &#96;Axis "&#36;{ax}" score &#36;{row.effectiveScore} exceeds &#36;{row.level} ceiling (&#36;{CEILING[row.level]}).&#96;
      );
    }
  }

  <span class="tok-comment">// Check 5: Top 2 priority gaps explicitly selected</span>
  if (!Array.isArray(kit.topTwoGaps) || kit.topTwoGaps.length !== 2) {
    errors.push('Specify exactly 2 priority gaps to focus on first.');
  }

  <span class="tok-comment">// Check 6: Weekly schedule includes both steady and maintenance weeks</span>
  const s = kit.weeklyPlan?.steadyHours ?? 0;
  const m = kit.weeklyPlan?.maintenanceHours ?? 0;
  if (s &lt; 4 || s &gt; 15 || m &lt; 2 || m &gt;= s) {
    errors.push(&#96;Weekly plan invalid (steady=&#36;{s}h, maint=&#36;{m}h): need 4&lt;=steady&lt;=15 and 2&lt;=maint&lt;steady.&#96;);
  }

  return errors;
}

const brokenSample = {
  track: 'Z',
  targets: [
    { tier: 'anchor', company: 'Company A', officialUrl: 'http://random-forum.example/salary', requireGlobalList: true },
    { tier: 'stretch', company: 'Shopee', officialUrl: 'https://careers.shopee.vn/', requireGlobalList: true },
  ],
  anchorProjects: [{ name: 'notes.example', evidence: 'nice web' }],
  audit: {
    coding: { level: 'L1', effectiveScore: 4.0 },
    design: { level: 'L0', effectiveScore: 1.0 },
    domain: { level: 'L2', effectiveScore: 3.5 },
    behavioral: { level: 'L1', effectiveScore: 2.0 },
    english: { level: 'L0', effectiveScore: 3.0 },
  },
  topTwoGaps: ['coding'],
  weeklyPlan: { steadyHours: 20, maintenanceHours: 0 },
};

const validSample = {
  track: 'B',
  targets: [
    <span class="tok-comment">// For VN/local companies not in OFFICIAL_HOSTS (e.g., FPT Software), keep requireGlobalList: false</span>
    <span class="tok-comment">// (still enforces https://) or add their verified official career hostname to OFFICIAL_HOSTS.</span>
    { tier: 'anchor', company: 'Shopee Vietnam (Regional entry)', officialUrl: 'https://careers.shopee.vn/', requireGlobalList: false },
    { tier: 'stretch', company: 'Grab (Regional SRE/Backend)', officialUrl: 'https://www.grab.careers/', requireGlobalList: true },
    { tier: 'long_term', company: 'Amazon / AWS (Global Big Tech)', officialUrl: 'https://www.amazon.jobs/content/en/how-we-hire', requireGlobalList: true },
  ],
  anchorProjects: [
    { name: 'notes.example', evidence: 'VPS 6GB Docker/nginx incidents (10/03 502 musl, 15/04 SHA pin, 02/05 R2 sandbox) + multi-provider LLM gateway' },
    { name: 'LabFlow', evidence: 'Lab room booking API, equipment loan workflow, IoT sensor pipeline &amp; AI assistant' },
  ],
  audit: {
    coding: { level: 'L1', effectiveScore: 2.0 },
    design: { level: 'L0', effectiveScore: 1.0 },
    domain: { level: 'L2', effectiveScore: 3.5 },
    behavioral: { level: 'L1', effectiveScore: 2.0 },
    english: { level: 'L0', effectiveScore: 1.0 },
  },
  topTwoGaps: ['coding', 'english'],
  weeklyPlan: { steadyHours: 8.0, maintenanceHours: 3.5 },
};

for (const [label, sample] of [['BROKEN SAMPLE', brokenSample], ['VALID SAMPLE', validSample]]) {
  const errs = validateMilestone0(sample);
  console.log(&#96;=== &#36;{label} ===&#96;);
  if (errs.length === 0) {
    console.log('PASS: 6/6 checks passed — Milestone 0 kit is verified and ready for Chapter 1.');
  } else {
    console.log(&#96;FAIL: &#36;{errs.length} issue(s) found:&#96;);
    for (const e of errs) console.log(&#96;  - &#36;{e}&#96;);
  }
}</code></pre>
<div class="out">=== BROKEN SAMPLE ===
FAIL: 9 issue(s) found:
  - Track "Z" is invalid; choose A, B, C, D, or E.
  - Targets must contain 3 companies covering tiers: anchor, stretch, long_term.
  - Target "Company A" URL must use https://.
  - Target "Company A" uses unverified host "random-forum.example" (use official career portal, not forum/rumor links).
  - Provide at least 2 real anchor projects with verifiable evidence notes (&gt;= 15 chars).
  - Axis "coding" score 4 exceeds L1 ceiling (2).
  - Axis "english" score 3 exceeds L0 ceiling (1).
  - Specify exactly 2 priority gaps to focus on first.
  - Weekly plan invalid (steady=20h, maint=0h): need 4&lt;=steady&lt;=15 and 2&lt;=maint&lt;steady.
=== VALID SAMPLE ===
PASS: 6/6 checks passed — Milestone 0 kit is verified and ready for Chapter 1.</div>

<div class="callout ok"><p><strong>🎯 Done when (Milestone 0 submission checklist):</strong></p><ul><li>Your personal folder <code>big-tech-kit/milestone-0/</code> contains: (1) dated audit report from Task 1, (2) green <code>OK 6/6</code> Python + JS lease-scanner output, (3) 1 real STAR card + 2-minute English audio clip, and (4) your Milestone 0 JSON passing <code>PASS: 6/6 checks passed</code>.</li><li>You committed this baseline snapshot locally (tag <code>milestone-0</code>) before taking <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-3-quiz">Lesson 0.3 — Section 0 Quiz</a> and starting <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-1-neu-da-hoc">Chapter 1</a>.</li></ul></div>

<h3>✅ Reference solution (read only after finishing)</h3>
<p>Compare your fixes line by line against the verified reference runs below. All measurements were executed on the authoring machine (<code>macOS arm64</code>, <code>Python 3.14.6</code>, <code>numpy 2.5.2</code>, <code>Node v26.8.1</code> — single run; timings on your machine will differ).</p>

<p><strong>Reference Solution 1 — Evidence-Backed Audit Engine with NumPy (<code>chay/pvbt-0-2-lab/03-solution-audit.py</code>):</strong></p>
<pre><code class="language-python"><span class="tok-comment"># 03-solution-audit.py — Reference solution for Lab 0 Task 1 (Python 3.11+ &amp; numpy)</span>
<span class="tok-comment"># Run: .venv/bin/python chay/pvbt-0-2-lab/03-solution-audit.py</span>
import numpy as np

np.set_printoptions(precision=4, suppress=True)

AXES = ["coding", "design", "domain", "behavioral", "english"]
CRITICAL_AXES = {"coding", "behavioral", "english"}
CEILING = {"L0": 1.0, "L1": 2.0, "L2": 3.5, "L3": 5.0}

<span class="tok-comment"># Hypothetical planning numbers (for learning the audit method, not any company's real bar)</span>
GUT_SCORES = np.array([4.0, 3.0, 3.5, 4.0, 3.5], dtype=float)
EVIDENCE_LEVELS = ["L1", "L0", "L2", "L1", "L0"]
TARGET_TIER2 = np.array([3.5, 2.5, 3.0, 3.0, 3.0], dtype=float)
WEIGHTS = np.array([0.30, 0.20, 0.20, 0.15, 0.15], dtype=float)

STEADY_WEEK_HOURS = 8.0
MAINT_WEEK_HOURS = 3.5
WEEKS_6_MONTHS = 26


def audit_readiness(gut_scores, evidence_levels, target, weights, steady_hours):
    ceilings = np.array([CEILING[lvl] for lvl in evidence_levels], dtype=float)
    effective = np.minimum(gut_scores, ceilings)
    gaps = np.maximum(target - effective, 0.0)
    priorities = weights * gaps

    gut_readiness = float(np.sum(weights * np.minimum(gut_scores / target, 1.0)) * 100.0)
    evid_readiness = float(np.sum(weights * np.minimum(effective / target, 1.0)) * 100.0)
    illusion_gap = gut_readiness - evid_readiness

    total_priority = float(np.sum(priorities))
    if total_priority &gt; 0.0:
        weekly_alloc = steady_hours * (priorities / total_priority)
    else:
        weekly_alloc = np.full(len(AXES), steady_hours / len(AXES))

    <span class="tok-comment"># 1 maintenance week out of every 4 weeks across 26 weeks (6 months)</span>
    maint_weeks = WEEKS_6_MONTHS // 4
    steady_weeks = WEEKS_6_MONTHS - maint_weeks
    total_6m_hours = steady_weeks * steady_hours + maint_weeks * MAINT_WEEK_HOURS

    veto_flags = [
        (axis, float(gap))
        for axis, gap in zip(AXES, gaps)
        if axis in CRITICAL_AXES and gap &gt;= 1.0
    ]
    return {
        "ceilings": ceilings,
        "effective": effective,
        "gaps": gaps,
        "priorities": priorities,
        "gut_readiness": gut_readiness,
        "evid_readiness": evid_readiness,
        "illusion_gap": illusion_gap,
        "weekly_alloc": weekly_alloc,
        "steady_weeks": steady_weeks,
        "maint_weeks": maint_weeks,
        "total_6m_hours": total_6m_hours,
        "veto_flags": veto_flags,
    }


def ascii_bar(value, max_value=5.0, width=20):
    filled = int(round((value / max_value) * width))
    return "#" * filled + "." * (width - filled)


if __name__ == "__main__":
    res = audit_readiness(
        GUT_SCORES, EVIDENCE_LEVELS, TARGET_TIER2, WEIGHTS, STEADY_WEEK_HOURS
    )
    print("=== EVIDENCE-BACKED BIG-TECH AUDIT (HYPOTHETICAL TIER 2 TARGET) ===")
    print(f"Gut-feeling readiness : {res['gut_readiness']:.2f}%")
    print(f"Evidence readiness    : {res['evid_readiness']:.2f}%")
    print(f"Illusion gap          : +{res['illusion_gap']:.2f} percentage points")
    print(f"Priority sum          : {float(np.sum(res['priorities'])):.2f}")
    print("")
    print("Axis       | Gut | Evid | Eff | Tgt | Gap | Prio | Hrs/wk | Progress bar (Eff/5.0)")
    print("-----------+-----+------+-----+-----+-----+------+--------+-----------------------")
    order = np.argsort(-res["priorities"])
    for i in order:
        axis = AXES[i]
        print(
            f"{axis:&lt;10} | {GUT_SCORES[i]:.1f} |  {EVIDENCE_LEVELS[i]}  | "
            f"{res['effective'][i]:.1f} | {TARGET_TIER2[i]:.1f} | {res['gaps'][i]:.1f} | "
            f"{res['priorities'][i]:.2f} |  {res['weekly_alloc'][i]:4.2f}  | "
            f"[{ascii_bar(res['effective'][i])}]"
        )
    print("")
    veto_str = ", ".join(f"{a} (-{g:.1f})" for a, g in res["veto_flags"]) or "NONE"
    verdict = "HOLD — FIX VETO-RISK FIRST" if res["veto_flags"] else "READY TO APPLY"
    print(f"VETO-RISK loops       : {veto_str}")
    print(f"Decision              : {verdict}")
    print(
        f"6-month study budget  : {res['steady_weeks']} steady wks * {STEADY_WEEK_HOURS:.1f}h + "
        f"{res['maint_weeks']} maint wks * {MAINT_WEEK_HOURS:.1f}h = {res['total_6m_hours']:.1f}h"
    )</code></pre>
<div class="out">=== EVIDENCE-BACKED BIG-TECH AUDIT (HYPOTHETICAL TIER 2 TARGET) ===
Gut-feeling readiness : 100.00%
Evidence readiness    : 60.14%
Illusion gap          : +39.86 percentage points
Priority sum          : 1.20

Axis       | Gut | Evid | Eff | Tgt | Gap | Prio | Hrs/wk | Progress bar (Eff/5.0)
-----------+-----+------+-----+-----+-----+------+--------+-----------------------
coding     | 4.0 |  L1  | 2.0 | 3.5 | 1.5 | 0.45 |  3.00  | [########............]
design     | 3.0 |  L0  | 1.0 | 2.5 | 1.5 | 0.30 |  2.00  | [####................]
english    | 3.5 |  L0  | 1.0 | 3.0 | 2.0 | 0.30 |  2.00  | [####................]
behavioral | 4.0 |  L1  | 2.0 | 3.0 | 1.0 | 0.15 |  1.00  | [########............]
domain     | 3.5 |  L2  | 3.5 | 3.0 | 0.0 | 0.00 |  0.00  | [##############......]

VETO-RISK loops       : coding (-1.5), behavioral (-1.0), english (-2.0)
Decision              : HOLD — FIX VETO-RISK FIRST
6-month study budget  : 20 steady wks * 8.0h + 6 maint wks * 3.5h = 181.0h</div>

<p><em>Optional library equivalent on your own machine:</em> once you install <code>pandas</code> locally (<code>uv add pandas</code> or <code>pip install pandas</code>), the exact same table and CSV export take just a few lines — note that this snippet is not executed here because the authoring machine does not install <code>pandas</code>, and its numbers match the NumPy run above:</p>
<pre><code class="language-python"><span class="tok-comment"># Run locally after &#96;uv add pandas&#96; (not executed in this lesson; matches 03-solution-audit.py)</span>
import pandas as pd

df = pd.DataFrame({
    "axis": ["coding", "design", "domain", "behavioral", "english"],
    "gut": [4.0, 3.0, 3.5, 4.0, 3.5],
    "level": ["L1", "L0", "L2", "L1", "L0"],
    "target": [3.5, 2.5, 3.0, 3.0, 3.0],
    "weight": [0.30, 0.20, 0.20, 0.15, 0.15],
})
ceil_map = {"L0": 1.0, "L1": 2.0, "L2": 3.5, "L3": 5.0}
df["effective"] = df[["gut"]].assign(c=df["level"].map(ceil_map)).min(axis=1)
df["gap"] = (df["target"] - df["effective"]).clip(lower=0.0)
df["priority"] = df["weight"] * df["gap"]
df["hours_wk"] = 8.0 * df["priority"] / df["priority"].sum()
df.sort_values("priority", ascending=False).to_csv("milestone-0-audit.csv", index=False)</code></pre>

<p><strong>Reference Solution 2A — TaskHub Lease Scanner in Python 3.11+ (<code>chay/pvbt-0-2-lab/04-solution-lease.py</code>):</strong></p>
<pre><code class="language-python"><span class="tok-comment"># 04-solution-lease.py — Reference solution for Lab 0 Task 2 (Python 3.11+ stdlib)</span>
<span class="tok-comment"># Context: TaskHub AI agent lease/heartbeat scanner</span>
<span class="tok-comment"># Run: .venv/bin/python chay/pvbt-0-2-lab/04-solution-lease.py</span>
import random
import time


def find_expired_leases(
    events: list[tuple[str, int]], lease_ttl_sec: int, scan_time_sec: int
) -&gt; list[str]:
    """Return sorted task IDs whose latest valid heartbeat (&lt;= scan_time_sec)
    is strictly older than lease_ttl_sec before scan_time_sec."""
    if lease_ttl_sec &lt; 0:
        raise ValueError("lease_ttl_sec must be non-negative")

    last_seen: dict[str, int] = {}
    for task_id, ts in events:
        if ts &gt; scan_time_sec:
            continue
        prev = last_seen.get(task_id)
        if prev is None or ts &gt; prev:
            last_seen[task_id] = ts

    expired = [
        task_id
        for task_id, last_ts in last_seen.items()
        if scan_time_sec - last_ts &gt; lease_ttl_sec
    ]
    expired.sort()
    return expired


def run_tests() -&gt; None:
    cases = [
        ([], 60, 1000, []),
        ([("task-a", 940), ("task-b", 939)], 60, 1000, ["task-b"]),
        ([("task-a", 980), ("task-a", 900)], 60, 1000, []),
        ([("task-a", 500), ("task-b", 499)], 0, 500, ["task-b"]),
        ([("task-a", 900), ("task-a", 1050), ("task-b", 1020)], 60, 1000, ["task-a"]),
        ([("task-z", 100), ("task-a", 100), ("task-m", 990)], 60, 1000, ["task-a", "task-z"]),
    ]
    for idx, (events, ttl, scan, want) in enumerate(cases, start=1):
        got = find_expired_leases(events, ttl, scan)
        assert got == want, f"Case {idx} failed: got={got}, want={want}"
    print(f"OK {len(cases)}/{len(cases)} (Python 3.11+)")


def run_benchmark() -&gt; None:
    rng = random.Random(42)
    n_events = 50_000
    n_tasks = 2_000
    scan_time = 10_000
    events = [
        (f"agent-task-{rng.randrange(n_tasks):04d}", rng.randint(9_500, 10_020))
        for _ in range(n_events)
    ]
    t0 = time.perf_counter()
    expired = find_expired_leases(events, lease_ttl_sec=60, scan_time_sec=scan_time)
    elapsed_ms = (time.perf_counter() - t0) * 1000.0
    print(
        f"Benchmark (synthetic seed=42): {n_events} events, {n_tasks} tasks -&gt; "
        f"{len(expired)} expired in {elapsed_ms:.2f} ms"
    )


if __name__ == "__main__":
    run_tests()
    run_benchmark()</code></pre>
<div class="out">OK 6/6 (Python 3.11+)
Benchmark (synthetic seed=42): 50000 events, 2000 tasks -&gt; 102 expired in 4.78 ms</div>

<p><strong>Reference Solution 2B — TaskHub Lease Scanner in JavaScript / Node.js 22+ (<code>chay/pvbt-0-2-lab/05-solution-lease.mjs</code>):</strong></p>
<pre><code class="language-javascript"><span class="tok-comment">// 05-solution-lease.mjs — Reference solution for Lab 0 Task 2 (Node.js 22+)</span>
<span class="tok-comment">// Context: TaskHub AI agent lease/heartbeat scanner</span>
<span class="tok-comment">// Run: node chay/pvbt-0-2-lab/05-solution-lease.mjs</span>
import assert from 'node:assert/strict';

export function findExpiredLeases(events, leaseTtlSec, scanTimeSec) {
  if (leaseTtlSec &lt; 0) {
    throw new RangeError('leaseTtlSec must be non-negative');
  }
  const lastSeen = new Map();
  for (const [taskId, ts] of events) {
    if (ts &gt; scanTimeSec) continue;
    const prev = lastSeen.get(taskId);
    if (prev === undefined || ts &gt; prev) {
      lastSeen.set(taskId, ts);
    }
  }
  const expired = [];
  for (const [taskId, lastTs] of lastSeen.entries()) {
    if (scanTimeSec - lastTs &gt; leaseTtlSec) {
      expired.push(taskId);
    }
  }
  expired.sort();
  return expired;
}

function runTests() {
  const cases = [
    [[], 60, 1000, []],
    [[['task-a', 940], ['task-b', 939]], 60, 1000, ['task-b']],
    [[['task-a', 980], ['task-a', 900]], 60, 1000, []],
    [[['task-a', 500], ['task-b', 499]], 0, 500, ['task-b']],
    [[['task-a', 900], ['task-a', 1050], ['task-b', 1020]], 60, 1000, ['task-a']],
    [[['task-z', 100], ['task-a', 100], ['task-m', 990]], 60, 1000, ['task-a', 'task-z']],
  ];
  for (let i = 0; i &lt; cases.length; i++) {
    const [events, ttl, scan, want] = cases[i];
    const got = findExpiredLeases(events, ttl, scan);
    assert.deepStrictEqual(got, want, &#96;Case &#36;{i + 1} failed&#96;);
  }
  console.log(&#96;OK &#36;{cases.length}/&#36;{cases.length} (Node.js)&#96;);
}

function runBenchmark() {
  <span class="tok-comment">// Deterministic xorshift32 PRNG (seed=42) for reproducible synthetic events</span>
  let state = 42;
  const nextInt = (max) =&gt; {
    state ^= state &lt;&lt; 13;
    state ^= state &gt;&gt;&gt; 17;
    state ^= state &lt;&lt; 5;
    return (state &gt;&gt;&gt; 0) % max;
  };
  const nEvents = 50000;
  const nTasks = 2000;
  const scanTime = 10000;
  const events = new Array(nEvents);
  for (let i = 0; i &lt; nEvents; i++) {
    const id = &#96;agent-task-&#36;{String(nextInt(nTasks)).padStart(4, '0')}&#96;;
    const ts = 9500 + nextInt(521);
    events[i] = [id, ts];
  }
  const t0 = performance.now();
  const expired = findExpiredLeases(events, 60, scanTime);
  const elapsedMs = performance.now() - t0;
  console.log(
    &#96;Benchmark (synthetic xorshift32 seed=42): &#36;{nEvents} events, &#36;{nTasks} tasks -&gt; &#36;{expired.length} expired in &#36;{elapsedMs.toFixed(2)} ms&#96;
  );
}

runTests();
runBenchmark();</code></pre>
<div class="out">OK 6/6 (Node.js)
Benchmark (synthetic xorshift32 seed=42): 50000 events, 2000 tasks -&gt; 107 expired in 14.88 ms</div>
<p>Both implementations run in <code>O(n + k log k)</code> time and <code>O(k)</code> extra space (where <code>n</code> is the event count and <code>k</code> is the number of distinct active tasks), clearing 50,000 synthetic events in milliseconds on the authoring machine.</p>

<h3>🚀 Stretch challenges</h3>
<ul>
  <li><strong>Strength-maintenance floor:</strong> Notice that in <code>03-solution-audit.py</code>, <code>domain</code> got <code>0.00 h/wk</code> because its gap was zero. Modify the allocator to reserve <code>0.50 h/wk</code> for every loop with zero gap so strengths never rust, then distribute the remaining <code>7.50 h/wk</code> proportionally across the non-zero gaps.</li>
  <li><strong>Add <code>RELEASE</code> events to the TaskHub scanner:</strong> Extend <code>find_expired_leases</code> to accept <code>(task_id, timestamp_sec, action)</code> where <code>action</code> is <code>"HEARTBEAT"</code> or <code>"RELEASE"</code>. If a task's latest event &le; <code>scan_time_sec</code> is <code>"RELEASE"</code>, it completed cleanly and must never be marked <code>Blocked</code>. Write 3 extra assertions covering out-of-order <code>RELEASE</code> + stale <code>HEARTBEAT</code>.</li>
  <li><strong>Automate Milestone 0 in Git:</strong> Put your personal <code>milestone-0.json</code> and <code>06-milestone0-validator.mjs</code> into your local <code>big-tech-kit/</code> repository and run the validator before every commit, just like a CI smoke-test.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>.venv/bin/python chay/pvbt-0-2-lab/01-starter-audit.py</code> and <code>node chay/pvbt-0-2-lab/02-starter-lease.mjs</code> to observe the baseline bugs firsthand.</li>
    <li>Duplicate <code>03-solution-audit.py</code>, replace <code>GUT_SCORES</code> and <code>EVIDENCE_LEVELS</code> with your real personal numbers from Lesson 0.1, and record your actual illusion gap and top two priorities.</li>
    <li>Set a 15-minute timer, close the reference solution, and rewrite <code>findExpiredLeases</code> from scratch in either Python or JavaScript while narrating your boundary checks aloud; verify against <code>04-solution-lease.py</code> and <code>05-solution-lease.mjs</code>.</li>
    <li>Edit <code>validSample</code> in <code>06-milestone0-validator.mjs</code> with your real track, 3 official company URLs, and 2 anchor projects (for a Vietnamese Tier 1 company not in <code>OFFICIAL_HOSTS</code>, such as FPT Software, keep <code>requireGlobalList: false</code> — <code>https://</code> is still enforced — or add its official career hostname to <code>OFFICIAL_HOSTS</code>), then run <code>node chay/pvbt-0-2-lab/06-milestone0-validator.mjs</code> until your own profile prints <code>PASS: 6/6 checks passed</code>.</li>
  </ol>
  <p><strong>Done when:</strong> Your own Milestone 0 profile passes <code>6/6</code> checks in <code>06-milestone0-validator.mjs</code>, both lease-scanner runs print <code>OK 6/6</code>, and your dated baseline folder is saved alongside your chosen roadmap (<a href="/roadmap/backend">Backend</a>, <a href="/roadmap/devops">DevOps</a>, <a href="/roadmap/ai-engineer">AI Engineer</a>, or <a href="/roadmap/dsa">DSA</a>).</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Baseline snapshot</span><span class="v">A dated, frozen record of your initial scores and files before starting Chapter 1, preventing silent self-deception later.</span></div>
  <div class="kv"><span class="k">Evidence ceiling (L0–L3)</span><span class="v">A hard cap limiting each loop's effective score to what you have actually verified through runnable tests, artifacts, or mock loops.</span></div>
  <div class="kv"><span class="k">Illusion gap</span><span class="v">The percentage-point difference between gut-feeling readiness and evidence-backed readiness.</span></div>
  <div class="kv"><span class="k">VETO-RISK loop</span><span class="v">A core interview pillar (coding, behavioral, or English) far enough below target that it can reject a candidate even if other pillars are strong.</span></div>
  <div class="kv"><span class="k">Proportional study budget</span><span class="v">Allocating weekly hours in proportion to weighted priority gap instead of dividing time equally across all skills.</span></div>
  <div class="kv"><span class="k">Lease &amp; heartbeat</span><span class="v">A time-limited work lock renewed periodically; if no heartbeat arrives within TTL, a scanner marks the task expired or blocked.</span></div>
  <div class="kv"><span class="k">Automated validation gate</span><span class="v">A runnable script that rejects incomplete, unverified, or rumor-sourced Milestone 0 files before you move to the next chapter.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Section 0 ends not with theory, but with a pinned, measurable baseline — the same discipline as pinning a commit SHA before deploying.</li>
  <li>Naive self-ratings hide huge illusion gaps (<code>100.00%</code> gut feeling vs <code>60.14%</code> evidence-backed in our sample); applying L0–L3 ceilings and priority weights redirects your <code>8.0 h/week</code> budget directly to VETO-RISK gaps.</li>
  <li>Even with 1 maintenance week (<code>3.5 h</code>) every 4 weeks for exams or heavy sprints, a steady plan still delivers <code>181.0 hours</code> of deliberate practice in 6 months.</li>
  <li>Timed coding at big tech rewards clarifying boundaries <em>before</em> writing code: handling unsorted logs, exact TTL equality, zero TTL, and future timestamps cleanly in <code>O(n + k log k)</code>.</li>
  <li>Every target company in Milestone 0 must link to an official career portal, never forum hearsay, and pass all 6 checks in <code>06-milestone0-validator.mjs</code>.</li>
  <li>Next step: test your Section 0 judgment in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-3-quiz">Lesson 0.3 — Section 0 Quiz</a>, then map real company hiring processes in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-1-neu-da-hoc">Chapter 1</a>.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Interviewing at Amazon (Official)</span><span class="lc-sub">Official overview of Amazon's structured interview process and how Leadership Principles and technical signals are evaluated.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How we hire (Official)</span><span class="lc-sub">Official explanation of structured rubrics, independent evaluation, and hiring review at Google.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture</span><span class="lc-sub">How blameless engineering reviews turn real production failures into durable checklists and behavioral evidence.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab Official Postmortem — Database Outage of January 31, 2017</span><span class="lc-sub">A landmark public postmortem showing why unverified assumptions break under pressure and how real teams document fixes.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.2 · Lab chương 0 &amp; Mốc dự án 0</span>
<h2>Dựng bộ hồ sơ tự kiểm toán Big Tech có bằng chứng và chốt Mốc dự án 0</h2>
<p class="lead">Trước khi bước sang quy trình tuyển của từng hãng ở Chương 1, bạn gom toàn bộ Mục 0 thành mã chạy thật và bộ tệp kiểm chứng được: sửa bộ kiểm toán năng lực bằng NumPy, gỡ lỗi bài coding bấm giờ quét lease TaskHub bằng Python và JavaScript, rồi vượt qua cổng kiểm tự động cho Mốc dự án 0.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-0-3-lab-bang-ung-tuyen">IT Interview Prep 0.3 — Lab 0</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-0-2-ban-do-ky-nang">0.2 — Ma trận kỹ năng</a>: cách dựng bảng theo dõi tìm việc ở Việt Nam, đọc tin tuyển dụng trong nước và đối chiếu từng dòng kỹ năng. Bài lab này không lặp lại bảng Excel đó; toàn bộ dung lượng dành cho phần RIÊNG của công ty khu vực và big tech: trần bằng chứng L0–L3 cho năm vòng độc lập, rủi ro bị chặn (veto) ở hội đồng, coding bấm giờ kèm test biên, danh mục công ty ba tầng theo trang chính thức và ngân sách học 6 tháng bền bỉ.</p></div>

<h3>1. Bối cảnh &amp; bài toán lab: chốt đường cơ sở trước khi chạy</h3>
<p>Bắt đầu một lộ trình nhiều năm nhắm tới big tech mà không chốt đường cơ sở (baseline) cũng giống như lái xe đường dài mà không kiểm bình xăng, áp suất lốp hay bản đồ. Bạn thấy mình rất bận, nhưng sáu tháng sau không chứng minh nổi mình đã tiến gần đích thêm bao nhiêu. Trong kỹ thuật phần mềm, đội ngũ không bao giờ tối ưu một hệ thống trước khi đo đường cơ sở và chốt đúng mã phiên bản.</p>
<p>Bài học này đến từ hai sự cố rất thật. Thứ nhất, ngày <strong>15/04/2026</strong> trên chính <code>notes.example</code>, script deploy đẩy <code>HEAD</code> tại thời điểm đẩy thay vì đúng commit vừa deploy, làm lọt 19 commit chưa deploy lên GitHub; cách sửa là chốt mã commit (SHA) ngay từ lúc bắt đầu và chỉ đẩy đúng SHA đó. Thứ hai, trong bản postmortem chính thức sự cố cơ sở dữ liệu ngày <strong>31/01/2017 của GitLab.com</strong>, nhiều cơ chế sao lưu mà đội ngũ tưởng đang chạy ổn lại lộ khoảng trống đúng lúc gặp áp lực. Đường cơ sở Mục 0 của bạn giữ đúng kỷ luật kỹ thuật đó: đo bằng phép thử chạy thật, ghi rõ cấp bằng chứng và chốt Mốc dự án 0 trước khi sang <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-1-neu-da-hoc">Chương 1</a>.</p>
<p>Bài lab này tổng hợp cả ba bài dạy của Mục 0 — <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-8-bat-dau-tai-day">Bài 0.8 (thang chấm chung, bậc thang, nguồn chính thức và 5 nhánh dự án)</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-9-bat-dau-khi-khong-co">Bài 0.9 (ba lỗ hổng làm ứng viên giỏi vẫn trượt và lịch 8 giờ tuần thường / 3,5 giờ tuần bảo trì)</a>, và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-1-tu-danh-gia">Bài 0.1 (trần bằng chứng L0–L3, khoảng chênh ảo giác và danh mục công ty ba tầng)</a> — thành một thư mục làm việc thống nhất.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chặng 1 · Kiểm toán</span><span class="lz-t">Sửa bộ chấm NumPy</span><span class="lz-d">Áp trần L0–L3, tính khoảng chênh ảo giác, chia 8 giờ/tuần theo ưu tiên và gắn cờ VETO-RISK.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 2 · Coding có giờ</span><span class="lz-t">Sửa bộ quét lease</span><span class="lz-d">Gỡ 4 lỗi kinh điển trên bài heartbeat agent AI của TaskHub bằng Python &amp; JS kèm 6 test biên.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 3 · Nói &amp; STAR</span><span class="lz-t">Tạo bằng chứng L2 nhỏ</span><span class="lz-d">Viết 1 thẻ STAR sự cố thật và ghi âm 2 phút tiếng Anh giải thích lời giải không đọc giấy.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 4 · Mốc dự án 0</span><span class="lz-t">Qua cổng kiểm tự động</span><span class="lz-d">Đóng gói tệp hồ sơ Mốc dự án 0 và qua đủ 6/6 kiểm tra tự động trước khi vào Chương 1.</span></div>
</div>

<h3>2. Yêu cầu bắt buộc (5 việc phải xong)</h3>
<ol>
  <li><strong>Việc 1 — Sửa Bộ kiểm toán sẵn sàng (Python 3.11+ &amp; NumPy):</strong> Bắt đầu từ <code>chay/pvbt-0-2-lab/01-starter-audit.py</code>. Áp trần bằng chứng L0–L3 (<code>L0=1,0</code>, <code>L1=2,0</code>, <code>L2=3,5</code>, <code>L3=5,0</code>), tính cả độ sẵn sàng theo cảm giác lẫn theo bằng chứng, phân bổ ngân sách tuần thường <code>8,0 giờ/tuần</code> tỉ lệ thuận với mức ưu tiên khoảng trống, gắn cờ <code>VETO-RISK</code> cho mọi vòng then chốt (<code>coding</code>, <code>behavioral</code>, <code>english</code>) có khoảng trống &ge; <code>1,0</code>, và tính tổng giờ học 26 tuần (6 tháng) với giả định cứ 4 tuần có 1 tuần bảo trì (<code>3,5 giờ</code>).</li>
  <li><strong>Việc 2 — Chẩn đoán coding bấm giờ (15 phút, Python &amp; JavaScript):</strong> Bắt đầu từ <code>chay/pvbt-0-2-lab/02-starter-lease.mjs</code>. Đề bài lấy trực tiếp từ <strong>TaskHub</strong> trên <code>notes.example</code>, nơi agent AI nhận việc theo cơ chế thuê việc có hạn (<code>lease</code>) và gửi nhịp tim (<code>heartbeat</code>), còn bộ quét 60 giây đánh dấu <code>Blocked</code> nếu quá hạn. Cho danh sách bản ghi <code>(task_id, timestamp_sec)</code>, thời hạn không âm <code>lease_ttl_sec</code> và mốc quét <code>scan_time_sec</code>, hãy trả về danh sách mã việc quá hạn đã sắp xếp theo thứ tự từ điển sao cho <code>scan_time_sec - last_valid_heartbeat &gt; lease_ttl_sec</code> (bỏ qua các mốc tương lai <code>&gt; scan_time_sec</code>). Vượt qua đủ 6 test biên và chạy đo trên 50.000 sự kiện tổng hợp ở cả Python lẫn Node.js.</li>
  <li><strong>Việc 3 — Bằng chứng nhỏ cho Behavioral &amp; Tiếng Anh:</strong> Viết một thẻ STAR 4 dòng dựa trên một sự cố chính bạn đã trải qua (Minh sẽ dùng vụ chốt SHA ngày 15/04/2026) và ghi âm một đoạn tiếng Anh 2 phút không đọc giấy giải thích hướng giải bài quét lease ở Việc 2 cùng độ phức tạp Big-O. Tự đếm trung thực số lần im lặng quá 10 giây.</li>
  <li><strong>Việc 4 — Đóng gói &amp; kiểm duyệt Mốc dự án 0:</strong> Đăng ký nhánh dự án cuối khoá (<code>A</code>, <code>B</code>, <code>C</code>, <code>D</code> hoặc <code>E</code> từ Bài 0.8), chọn 3 công ty mục tiêu theo 3 tầng (Chắc tay · Vươn tới · Dài hạn) chỉ dùng <strong>đường dẫn HTTPS trang tuyển dụng chính thức</strong>, liệt kê ít nhất 2 dự án thật làm trụ cột, và sửa hồ sơ cho tới khi đạt <code>6/6</code> trong <code>chay/pvbt-0-2-lab/06-milestone0-validator.mjs</code>.</li>
  <li><strong>Việc 5 — Chốt ảnh chụp đường cơ sở:</strong> Lưu kết quả chạy bộ kiểm toán, test coding và bộ kiểm Mốc 0 vào thư mục cá nhân <code>big-tech-kit/milestone-0/</code> kèm ngày đo để so tiến độ thật sau 4, 12 và 26 tuần.</li>
</ol>

<h4>Toán đằng sau Việc 1: trực giác đời thường, tính tay, kiểm bằng NumPy và ký hiệu</h4>
<p><strong>Câu đời thường:</strong> Đừng chia đều 8 giờ học mỗi tuần thành năm miếng bằng nhau cho năm kỹ năng. Hãy dồn phần lớn thời gian cho kỹ năng vừa <em>quan trọng với bậc bạn nhắm</em> vừa <em>đang hụt sâu nhất theo bằng chứng thật</em>. Lưu ý quan trọng: mọi con số mục tiêu dưới đây là <strong>giả định lập kế hoạch để học phương pháp tính</strong>, không phải chuẩn tuyển dụng thật của công ty nào.</p>
<p><strong>Ví dụ số nhỏ tính tay từng bước:</strong> Giả sử một sinh viên trước kỳ OJT tự chấm cảm giác là <code>[4,0; 3,0; 3,5; 4,0; 3,5]</code> cho 5 trục <code>[coding, design, domain, behavioral, english]</code>, với cấp bằng chứng <code>[L1, L0, L2, L1, L0]</code>, mục tiêu giả định Bậc 2 là <code>[3,5; 2,5; 3,0; 3,0; 3,0]</code> và trọng số <code>[0,30; 0,20; 0,20; 0,15; 0,15]</code>:</p>
<ul>
  <li><strong>Bước A — Áp trần bằng chứng:</strong> <code>e = min(cảm giác, trần) = [min(4,0; 2,0), min(3,0; 1,0), min(3,5; 3,5), min(4,0; 2,0), min(3,5; 1,0)] = [2,0; 1,0; 3,5; 2,0; 1,0]</code>.</li>
  <li><strong>Bước B — Khoảng trống &amp; điểm ưu tiên:</strong> <code>g = max(mục tiêu - e, 0) = [1,5; 1,5; 0,0; 1,0; 2,0]</code>. Nhân trọng số: <code>p = [0,30&times;1,5; 0,20&times;1,5; 0,20&times;0,0; 0,15&times;1,0; 0,15&times;2,0] = [0,45; 0,30; 0,00; 0,15; 0,30]</code>. Tổng ưu tiên <code>Σ p<sub>j</sub> = 0,45 + 0,30 + 0,00 + 0,15 + 0,30 = 1,20</code>.</li>
  <li><strong>Bước C — Chia giờ tuần thường (8,0 giờ/tuần) tỉ lệ theo ưu tiên:</strong>
    Coding: <code>8,0 &times; (0,45 / 1,20) = 3,00 giờ</code> ·
    Design: <code>8,0 &times; (0,30 / 1,20) = 2,00 giờ</code> ·
    Chuyên ngành (Domain): <code>8,0 &times; (0,00 / 1,20) = 0,00 giờ</code> ·
    Behavioral: <code>8,0 &times; (0,15 / 1,20) = 1,00 giờ</code> ·
    Tiếng Anh: <code>8,0 &times; (0,30 / 1,20) = 2,00 giờ</code>. Cộng lại đúng <code>8,00 giờ</code>.</li>
  <li><strong>Bước D — Độ sẵn sàng theo bằng chứng &amp; khoảng chênh ảo giác:</strong> Theo cảm giác, trục nào cũng đạt hoặc vượt mục tiêu nên <code>R<sub>cảm giác</sub> = 100,00%</code>. Khi áp trần bằng chứng, <code>R<sub>bằng chứng</sub> = 0,30&times;(2,0/3,5) + 0,20&times;(1,0/2,5) + 0,20&times;1,0 + 0,15&times;(2,0/3,0) + 0,15&times;(1,0/3,0) = 0,1714 + 0,0800 + 0,2000 + 0,1000 + 0,0500 = 0,6014 = 60,14%</code>. Khoảng chênh ảo giác = <code>100,00% - 60,14% = +39,86</code> điểm phần trăm.</li>
  <li><strong>Bước E — Ngân sách giờ 6 tháng (26 tuần):</strong> Cứ 4 tuần có 1 tuần bảo trì (<code>26 // 4 = 6</code> tuần bảo trì <code>3,5 giờ</code>, còn lại <code>20</code> tuần thường <code>8,0 giờ</code>): <code>20 &times; 8,0 + 6 &times; 3,5 = 160,0 + 21,0 = 181,0 giờ</code>.</li>
</ul>
<p><strong>Giải nghĩa từng ký hiệu chuẩn:</strong></p>
<ul>
  <li><code>e<sub>i</sub> = min(s<sub>i</sub>, c(L<sub>i</sub>))</code> — điểm hiệu lực của vòng <code>i</code>, trong đó <code>s<sub>i</sub></code> là điểm cảm giác và <code>c(L<sub>i</sub>)</code> là mức trần của cấp bằng chứng <code>L<sub>i</sub></code>.</li>
  <li><code>g<sub>i</sub> = max(t<sub>i</sub> - e<sub>i</sub>, 0)</code> và <code>p<sub>i</sub> = w<sub>i</sub> &times; g<sub>i</sub></code> — khoảng trống không âm so với mục tiêu <code>t<sub>i</sub></code> và điểm ưu tiên nhân trọng số <code>w<sub>i</sub></code> (<code>Σ w<sub>i</sub> = 1</code>).</li>
  <li><code>h<sub>i</sub> = H<sub>tuần</sub> &times; (p<sub>i</sub> / Σ p<sub>j</sub>)</code> — số giờ học mỗi tuần phân cho vòng <code>i</code> trong tổng quỹ giờ <code>H<sub>tuần</sub></code>.</li>
  <li><code>R = 100 &times; Σ w<sub>i</sub> &times; min(e<sub>i</sub> / t<sub>i</sub>, 1)</code> — phần trăm sẵn sàng có trọng số, chặn trần 100% ở từng vòng để điểm dư ở một vòng không che lấp lỗ hổng ở vòng khác.</li>
</ul>

<h3>3. Mã khởi đầu — chạy ngay để thấy lỗi thật</h3>
<p>Đừng đoán xem mã hỏng ở đâu. Hãy chạy hai tệp khởi đầu ngay trên máy của bạn để nhìn tận mắt bộ chấm ngây thơ tạo ra cảm giác an toàn giả thế nào, và bộ quét lease thiếu xử lý biên trượt tới năm trên sáu ca kiểm thử ra sao.</p>

<p><strong>Mã khởi đầu 1 — Bộ kiểm toán ngây thơ còn lỗi (<code>chay/pvbt-0-2-lab/01-starter-audit.py</code>):</strong></p>
<pre><code class="language-python"><span class="tok-comment"># 01-starter-audit.py — Mã khởi đầu (cố tình có lỗi) cho Lab 0 Việc 1</span>
<span class="tok-comment"># Chạy: .venv/bin/python chay/pvbt-0-2-lab/01-starter-audit.py</span>
import numpy as np

AXES = ["coding", "design", "domain", "behavioral", "english"]
GUT_SCORES = np.array([4.0, 3.0, 3.5, 4.0, 3.5], dtype=float)
EVIDENCE_LEVELS = ["L1", "L0", "L2", "L1", "L0"]
TARGET_TIER2 = np.array([3.5, 2.5, 3.0, 3.0, 3.0], dtype=float)
WEIGHTS = np.array([0.30, 0.20, 0.20, 0.15, 0.15], dtype=float)
WEEKLY_HOURS = 8.0


def evaluate_naive(gut_scores, evidence_levels, target, weights, weekly_hours):
    <span class="tok-comment"># LỖI 1: Bỏ qua hoàn toàn evidence_levels, tin thẳng vào điểm cảm giác</span>
    effective = gut_scores.copy()
    ratios = np.minimum(effective / target, 1.0)
    readiness_pct = float(np.sum(weights * ratios) * 100.0)

    <span class="tok-comment"># LỖI 2: Chia đều giờ học thay vì dồn theo điểm ưu tiên khoảng trống</span>
    hours_per_axis = np.full(len(AXES), weekly_hours / len(AXES))

    <span class="tok-comment"># LỖI 3: Không phát hiện cờ VETO-RISK ở các vòng then chốt (coding, behavioral, english)</span>
    verdict = "READY FOR TIER 2" if readiness_pct &gt;= 80.0 else "NEEDS WORK"
    return effective, readiness_pct, hours_per_axis, verdict


if __name__ == "__main__":
    eff, pct, hrs, verdict = evaluate_naive(
        GUT_SCORES, EVIDENCE_LEVELS, TARGET_TIER2, WEIGHTS, WEEKLY_HOURS
    )
    print("=== NAIVE STARTER AUDIT (BUGGY) ===")
    print(f"Readiness score : {pct:.2f}% -&gt; {verdict}")
    for axis, s, lvl, t, h in zip(AXES, eff, EVIDENCE_LEVELS, TARGET_TIER2, hrs):
        print(f"  {axis:&lt;10} | used={s:.1f} (evidence={lvl}) | target={t:.1f} | study={h:.2f}h/wk")</code></pre>
<div class="out">=== NAIVE STARTER AUDIT (BUGGY) ===
Readiness score : 100.00% -&gt; READY FOR TIER 2
  coding     | used=4.0 (evidence=L1) | target=3.5 | study=1.60h/wk
  design     | used=3.0 (evidence=L0) | target=2.5 | study=1.60h/wk
  domain     | used=3.5 (evidence=L2) | target=3.0 | study=1.60h/wk
  behavioral | used=4.0 (evidence=L1) | target=3.0 | study=1.60h/wk
  english    | used=3.5 (evidence=L0) | target=3.0 | study=1.60h/wk</div>

<p><strong>Mã khởi đầu 2 — Bộ quét lease TaskHub còn lỗi (<code>chay/pvbt-0-2-lab/02-starter-lease.mjs</code>):</strong></p>
<pre><code class="language-javascript"><span class="tok-comment">// 02-starter-lease.mjs — Mã khởi đầu (cố tình có lỗi) cho Lab 0 Việc 2</span>
<span class="tok-comment">// Bối cảnh: bộ quét lease/heartbeat agent AI của TaskHub (chạy mỗi 60s, quá hạn thì gắn Blocked)</span>
<span class="tok-comment">// Chạy: node chay/pvbt-0-2-lab/02-starter-lease.mjs</span>

export function findExpiredLeasesBuggy(events, leaseTtlSec, scanTimeSec) {
  const lastSeen = new Map();
  for (const [taskId, ts] of events) {
    <span class="tok-comment">// LỖI 1: Ghi đè cả khi bản ghi cũ hơn đến sau (log không theo thứ tự thời gian)</span>
    <span class="tok-comment">// LỖI 2: Không bỏ qua mốc thời gian tương lai (ts &gt; scanTimeSec)</span>
    lastSeen.set(taskId, ts);
  }
  const expired = [];
  for (const [taskId, lastTs] of lastSeen.entries()) {
    <span class="tok-comment">// LỖI 3: Lệch biên 1 đơn vị — đúng mốc scanTimeSec - lastTs === leaseTtlSec vẫn còn sống</span>
    if (scanTimeSec - lastTs &gt;= leaseTtlSec) {
      expired.push(taskId);
    }
  }
  <span class="tok-comment">// LỖI 4: Không sắp xếp danh sách kết quả theo thứ tự từ điển</span>
  return expired;
}

const tests = [
  {
    name: '1. Empty log',
    events: [],
    ttl: 60,
    scan: 1000,
    want: [],
  },
  {
    name: '2. Exact boundary (scan - last === ttl must stay ALIVE)',
    events: [['task-a', 940], ['task-b', 939]],
    ttl: 60,
    scan: 1000,
    want: ['task-b'],
  },
  {
    name: '3. Out-of-order heartbeats (keep MAX timestamp)',
    events: [['task-a', 980], ['task-a', 900]],
    ttl: 60,
    scan: 1000,
    want: [],
  },
  {
    name: '4. Zero TTL (only heartbeat at scanTime is alive)',
    events: [['task-a', 500], ['task-b', 499]],
    ttl: 0,
    scan: 500,
    want: ['task-b'],
  },
  {
    name: '5. Future timestamp ignored (ts &gt; scanTime)',
    events: [['task-a', 900], ['task-a', 1050], ['task-b', 1020]],
    ttl: 60,
    scan: 1000,
    want: ['task-a'],
  },
  {
    name: '6. Deterministic sorted output',
    events: [['task-z', 100], ['task-a', 100], ['task-m', 990]],
    ttl: 60,
    scan: 1000,
    want: ['task-a', 'task-z'],
  },
];

let passed = 0;
console.log('=== STARTER LEASE SCANNER TEST RUN ===');
for (const tc of tests) {
  const got = findExpiredLeasesBuggy(tc.events, tc.ttl, tc.scan);
  const ok = JSON.stringify(got) === JSON.stringify(tc.want);
  if (ok) passed++;
  console.log(&#96;&#36;{ok ? 'PASS' : 'FAIL'} | &#36;{tc.name} -&gt; got=&#36;{JSON.stringify(got)} want=&#36;{JSON.stringify(tc.want)}&#96;);
}
console.log(&#96;Summary: &#36;{passed}/&#36;{tests.length} passed&#96;);</code></pre>
<div class="out">=== STARTER LEASE SCANNER TEST RUN ===
PASS | 1. Empty log -&gt; got=[] want=[]
FAIL | 2. Exact boundary (scan - last === ttl must stay ALIVE) -&gt; got=["task-a","task-b"] want=["task-b"]
FAIL | 3. Out-of-order heartbeats (keep MAX timestamp) -&gt; got=["task-a"] want=[]
FAIL | 4. Zero TTL (only heartbeat at scanTime is alive) -&gt; got=["task-a","task-b"] want=["task-b"]
FAIL | 5. Future timestamp ignored (ts &gt; scanTime) -&gt; got=[] want=["task-a"]
FAIL | 6. Deterministic sorted output -&gt; got=["task-z","task-a"] want=["task-a","task-z"]
Summary: 1/6 passed</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Lao thẳng vào gõ code mà không hỏi làm rõ điều kiện biên.</strong> Nhìn Mã khởi đầu 2 thoáng qua có vẻ "gần đúng", nhưng chạy thật lại trượt 5/6 ca biên hay gặp ngoài production: log đến lệch thứ tự, heartbeat rơi đúng mép TTL, TTL bằng 0, mốc tương lai do lệch đồng hồ và thứ tự đầu ra không ổn định. Trong vòng coding big tech, chủ động hỏi rõ bốn biên đó thành tiếng <em>trước khi</em> viết code là một trong những tín hiệu mạnh nhất giúp bạn ghi điểm (xem thêm <a href="/courses/dsa-interview/learn?lessonSlug=dsa-10-3-test">Coding Interview Prep 10.3</a>).</p></div>

<h3>4. Gợi ý theo 3 bậc (tự làm trước, kẹt mới đọc từng bậc)</h3>
<p>Hãy tự giải Việc 1 và Việc 2 ít nhất 20 phút trước. Chỉ mở Bậc 1 khi bí hướng nghĩ, Bậc 2 khi cần cấu trúc công thức, và Bậc 3 ngay trước lúc đối chiếu lời giải tham khảo.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Gợi ý bậc 1 — Hướng nghĩ</div><div class="lz-nsub">Ở Việc 1, coi cấp bằng chứng như bộ giới hạn tốc độ cứng: dù cảm giác tự chấm là 4,0 thì đường L1 chỉ cho điểm hiệu lực tối đa 2,0. Ở Việc 2, trạng thái của mỗi task tại mốc <code>scan_time_sec</code> chỉ cần tóm gọn bằng một con số duy nhất: nhịp tim hợp lệ <em>gần nhất</em> xảy ra trước hoặc đúng lúc quét.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Gợi ý bậc 2 — Chi tiết kỹ thuật</div><div class="lz-nsub">Ở Việc 1, ánh xạ <code>evidence_levels</code> sang mảng NumPy <code>ceilings</code>, rồi tính <code>effective = np.minimum(gut_scores, ceilings)</code>, <code>gaps = np.maximum(target - effective, 0.0)</code> và <code>priorities = weights * gaps</code>; nhớ chặn lỗi chia cho 0 khi tổng ưu tiên bằng 0. Ở Việc 2, bỏ qua mọi bản ghi có <code>ts &gt; scan_time_sec</code>, chỉ cập nhật bảng băm khi chưa thấy <code>task_id</code> hoặc <code>ts &gt; prev</code>, và dùng bất đẳng thức chặt <code>scan_time_sec - last_ts &gt; lease_ttl_sec</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Gợi ý bậc 3 — Gần lời giải (rào chắn biên)</div><div class="lz-nsub">Kiểm đủ bốn chi tiết trước khi chạy test: (1) báo lỗi rõ nếu <code>lease_ttl_sec &lt; 0</code>; (2) ở ca kiểm thử số 5 của Việc 2, <code>task-b</code> chỉ có bản ghi tương lai <code>1020 &gt; 1000</code> nên sau khi lọc nó chưa tồn tại tại mốc <code>1000</code> và KHÔNG bị đánh dấu quá hạn; (3) sắp xếp kết quả ở cuối (<code>O(n + k log k)</code> với <code>k</code> là số task phân biệt); (4) ở Việc 1 chỉ gắn <code>VETO-RISK</code> cho tập <code>{"coding", "behavioral", "english"}</code> có <code>gap &gt;= 1.0</code>.</div></div></div>
</div>

<h3>5. Rubric chấm điểm (tổng 10 điểm)</h3>
<p>Tự chấm bài làm của mình chặt theo đúng bảng 10 điểm dưới đây — giống hệt nguyên tắc vòng tuyển big tech: mỗi điểm phải gắn với bằng chứng nhìn thấy được, không chấm bằng cảm giác.</p>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm tối đa</th><th>Đạt trọn điểm (Bằng chứng kiểm được)</th><th>0 / Nửa điểm (Lỗi hay gặp)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Bộ kiểm toán NumPy &amp; phép tính</strong></td><td>2,5</td><td>Output khớp 100% phép tính tay (<code>60,14%</code>, <code>+39,86</code> điểm %, giờ học <code>3,00 / 2,00 / 0,00 / 1,00 / 2,00</code>, <code>181,0 giờ</code>/6 tháng) và gắn đủ 3 cờ <code>VETO-RISK</code>.</td><td>Tin thẳng điểm cảm giác, chia đều giờ học hoặc lỗi chia 0 khi mọi khoảng trống bằng 0.</td></tr>
    <tr><td><strong>2. Bài quét lease bấm giờ (Python &amp; JS)</strong></td><td>2,5</td><td>Cả Python và Node.js đạt <code>OK 6/6</code> ca biên, độ phức tạp <code>O(n + k log k)</code> và chạy xong bài đo 50.000 sự kiện tổng hợp.</td><td>Sai biên <code>=== ttl</code>, sai khi log lệch thứ tự/mốc tương lai hoặc viết hai vòng lặp lồng <code>O(n&sup2;)</code>.</td></tr>
    <tr><td><strong>3. Bằng chứng nhỏ Behavioral &amp; Tiếng Anh</strong></td><td>1,5</td><td>1 thẻ STAR dựa trên sự kiện thật có mốc ngày/số thật (không bịa số người dùng) + tệp ghi âm tiếng Anh 2 phút không đọc giấy có đếm khoảng im lặng trung thực.</td><td>Gạch đầu dòng chung chung kiểu "nhóm em làm" hoặc bỏ qua bước tự ghi âm.</td></tr>
    <tr><td><strong>4. Cổng kiểm tự động Mốc dự án 0</strong></td><td>2,5</td><td>Hồ sơ Mốc 0 cá nhân đạt <code>6/6</code> trong <code>06-milestone0-validator.mjs</code> (nhánh A–E, 3 link HTTPS chính thức cho 3 tầng, &ge;2 dự án thật, đúng trần L0–L3, có tuần thường + tuần bảo trì).</td><td>Dùng link diễn đàn/tin đồn, bỏ tuần bảo trì hoặc ghi điểm vượt trần bằng chứng.</td></tr>
    <tr><td><strong>5. Kỷ luật đường cơ sở &amp; trung thực</strong></td><td>1,0</td><td>Lưu toàn bộ kết quả vào <code>big-tech-kit/milestone-0/</code> có ngày đo và tách rõ số đo thật với giả định lập kế hoạch.</td><td>Không lưu bản chụp gốc hoặc trộn lẫn quy định chính thức với lời đồn.</td></tr>
  </tbody>
</table>

<h3>6. Nếu… thì sao? Góc kẻ xấu, ở công ty và câu hỏi phỏng vấn</h3>
<p><strong>Nếu… thì sao? Ba tình huống rất hay gặp ngay sau Lab 0:</strong></p>
<ul>
  <li><strong>Nếu trong 15 phút bạn không sửa xong Việc 2 mà phải mở Gợi ý bậc 2 thì sao?</strong> Đó là dữ liệu cực quý: hãy ghi trung thực trục Coding ở mức <code>L1 (trần 2,0)</code> thay vì tự nâng lên <code>L2</code>, ghi đúng lỗi bạn vấp (ví dụ lệch biên <code>&gt;=</code> hay log lệch thứ tự) vào sổ lỗi, rồi duy trì hai phiên luyện bấm giờ mỗi tuần trên <code>/codelab</code> theo <a href="/courses/dsa-interview/learn?lessonSlug=dsa-11-1-lo-trinh">Coding Interview Prep 11.1</a>.</li>
  <li><strong>Nếu bảng tự chấm của bạn có tới 4/5 trục thấp hơn mục tiêu Bậc 2 thì sao?</strong> Giữ Bậc 1 (OJT / công việc đầu tiên) làm mục tiêu chắc tay ngay lúc này. Đừng nộp rải lên big tech quá sớm kẻo vướng thời gian chờ nộp lại; hãy tích bằng chứng từ Bậc 1 đồng thời dồn giờ xử lý hai khoảng trống ưu tiên cao nhất trong 26 tuần tới.</li>
  <li><strong>Nếu dính tháng thi cuối kỳ ở trường chỉ còn đúng 3,5 giờ mỗi tuần thì sao?</strong> Chuyển chủ động sang chế độ tuần bảo trì (<code>3,5 giờ/tuần</code>) đã tính sẵn thay vì bỏ hẳn. Như Việc 1 vừa chứng minh, ngay cả khi cứ 4 tuần có 1 tuần bảo trì suốt 6 tháng, bạn vẫn tích luỹ được <code>181,0 giờ</code> luyện tập có mục tiêu.</li>
</ul>

<p><strong>Góc kẻ xấu — những đường tắt phá hỏng sự nghiệp:</strong> Khi bảng kiểm toán để lộ khoảng chênh ảo giác lớn, tâm lý nóng ruột rất dễ đẩy người học vào ba cái bẫy: (1) bỏ tiền mua khoá "đảm bảo đậu big tech" hoặc bộ đề rò rỉ, (2) dùng phần mềm AI ẩn trên màn hình trong bài kiểm tra trực tuyến có giám sát (OA — vi phạm quy chế trung thực và có thể dẫn tới bị cấm ứng tuyển dài hạn), và (3) bịa số liệu người dùng hoặc nhận công việc cả nhóm thành công của riêng mình trong CV. Hãy dùng AI một cách trung thực lúc <em>luyện tập</em> — nhờ AI sinh thêm test biên, sửa câu tiếng Anh khó hiểu hoặc đóng vai người phỏng vấn hỏi xoáy "vì sao" — tuyệt đối không gian lận lúc thi thật hay bịa thành tích.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Coi diễn đàn truyền miệng hay trang lương tự khai như quy định chính thức, hoặc âm thầm sửa đè Mốc dự án 0 mà không giữ bản gốc.</strong> Những trang như <code>levels.fyi</code> là dữ liệu do người dùng tự khai, không phải tài liệu chính thức của công ty; mọi quy trình tuyển dụng cần đối chiếu trực tiếp trên trang tuyển dụng chính thức của chính hãng. Tương tự, khi đo lại ở Tháng 3, đừng xoá bản Mốc 0 Tháng 0 — giữ các ảnh chụp theo ngày giúp bạn thấy rõ tốc độ tiến bộ thật của mình.</p></div>

<p><strong>Ở công ty làm thế nào:</strong> Quy trình phỏng vấn chuẩn hoá yêu cầu từng người phỏng vấn nộp phiếu chấm độc lập ngay sau buổi nói chuyện, trước khi xem nhận xét của đồng nghiệp. Hội đồng tuyển dụng hoặc người giữ chuẩn (bar raiser) không chấm điểm sự tự tin suông — họ tìm bằng chứng cụ thể xuyên suốt coding, phân rã bài toán, thói quen tự test, độ sâu chuyên ngành và tinh thần chịu trách nhiệm. Làm Mốc dự án 0 chặt như một bộ hồ sơ kỹ thuật thật giúp bạn tập đúng thói quen mà hội đồng đánh giá cao.</p>

<p><strong>Phỏng vấn viên sẽ hỏi (3 cấp độ):</strong></p>
<ol>
  <li><strong>Intern / OJT — "Em nói mình đã tự đánh giá trước khi nộp đơn. Điểm yếu cụ thể nhất em phát hiện ra là gì và em đã kiểm chứng cách sửa ra sao?"</strong>
    <br /><em>Câu trả lời mẫu ngắn:</em> "Ở bài kiểm tra coding bấm giờ đầu tiên, em hay bỏ sót log lệch thứ tự và điều kiện biên đúng bằng TTL khi vội. Em tự khoá mức Coding ở L1, thêm bước 90 giây liệt kê biên trước khi code và theo dõi sáu bài bấm giờ liên tiếp cho tới khi qua hết test biên ngay lần chạy đầu."
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Vì sao em tách riêng cấp bằng chứng với cảm giác tự tin của mình?"
    <br /><em>Lỗi trả lời hay gặp:</em> Trả lời sáo rỗng kiểu "điểm yếu của em là quá cầu toàn" mà không đưa ra lỗ hổng kỹ thuật đo được và hành động sửa cụ thể.</li>
  <li><strong>1–2 năm kinh nghiệm — "Trong bài quét lease, vì sao bạn bỏ qua mốc thời gian tương lai thay vì coi nó còn sống hoặc ném ngoại lệ?"</strong>
    <br /><em>Câu trả lời mẫu ngắn:</em> "Với log hệ thống phân tán, lệch đồng hồ nhỏ hoặc gói đệm có thể đưa vài bản ghi mang mốc nhỉnh hơn thời điểm quét. Bỏ qua mốc lớn hơn <code>scan_time_sec</code> giúp giữ ảnh chụp nhất quán tại đúng thời điểm quét; ngoài production em sẽ ghi thêm chỉ số cảnh báo lệch đồng hồ và hỏi rõ đội sản phẩm xem nên bỏ qua hay chặn lỗi."
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Điều gì thay đổi nếu luồng log có 50 triệu sự kiện đổ về liên tục thay vì nằm gọn trong một mảng trên RAM?"
    <br /><em>Lỗi trả lời hay gặp:</em> Tự ngầm giả định một nhánh xử lý mà không nêu rõ đánh đổi hay tín hiệu giám sát cần theo dõi.</li>
  <li><strong>3+ năm kinh nghiệm — "Khi quỹ thời gian hằng tuần của nhóm có hạn, bạn quyết định dồn lực xử lý khoảng trống kỹ thuật nào trước?"</strong>
    <br /><em>Câu trả lời mẫu ngắn:</em> "Em đánh trọng số từng khoảng trống theo mức độ rủi ro và tác động thay vì chia đều. Các khoảng trống mang tính chặn cửa về độ tin cậy hoặc bảo mật được ưu tiên trước, đồng thời vẫn giữ quỹ bảo trì nhỏ để mảng đang mạnh không bị thụt lùi vào tuần cao điểm."
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Kể một lần việc chốt đường cơ sở trước khi làm đã giúp bạn tránh một lần triển khai hỏng hoặc kế hoạch sai hướng."
    <br /><em>Lỗi trả lời hay gặp:</em> Chỉ nói khẩu hiệu quản lý chung chung mà không có quy tắc trọng số rõ ràng hay cơ chế bảo trì lúc quá tải.</li>
</ol>

<h3>🛠 Mốc dự án 0 — Khởi tạo "Bộ hồ sơ Big Tech của bạn"</h3>
<p>Mốc này đặt nền móng cho dự án xuyên suốt khoá từ <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-8-bat-dau-tai-day">Bài 0.8</a> (lắp ghép dần qua các Mốc 1–12 thành bộ hồ sơ hoàn chỉnh và năm buổi phỏng vấn thử có chấm điểm ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-1-ho-so">Bài 12.1</a>). Bộ hồ sơ Mốc 0 gồm bốn tầng gọn gàng:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Cổng kiểm tự động</span><span class="lz-v"><code>06-milestone0-validator.mjs</code> kiểm nhánh, 3 URL chính thức, 2 dự án thật, trần L0–L3 và giờ tuần thường + bảo trì.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Kho bằng chứng thật</span><span class="lz-v">Nhật ký coding bấm giờ (Python + JS), 1 thẻ STAR sự cố thật và 1 tệp ghi âm tiếng Anh 2 phút không đọc giấy.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Danh mục mục tiêu</span><span class="lz-v">Danh sách 3 tầng (Chắc tay · Vươn tới · Dài hạn) gắn đúng đường dẫn trang tuyển dụng chính thức, không dùng tin đồn.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Đường cơ sở</span><span class="lz-v">Bản xuất có ngày của <code>03-solution-audit.py</code> ghi rõ điểm hiệu lực, khoảng chênh ảo giác, 2 ưu tiên đầu và quỹ giờ 6 tháng.</span></div>
</div>

<p>Đối chiếu đầu ra Mốc dự án 0 theo đúng nhánh đề tài bạn đã chọn ở Bài 0.8:</p>
<table>
  <thead>
    <tr><th>Nhánh dự án cuối khoá</th><th>Mốc dự án 0 của riêng nhánh này gồm gì</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Nhánh A — Backend / Fullstack New Grad</strong></td><td>Phiếu kiểm toán đặt trọng số cao vào Coding + thiết kế API/SQL; dự án trụ cột: API đặt phòng LabFlow + backend Express/PostgreSQL/Redis của <code>notes.example</code>; danh sách 3 tầng đi từ outsourcing/sản phẩm VN tới Shopee/Grab và SDE toàn cầu.</td></tr>
    <tr><td><strong>Nhánh B — DevOps / SRE / Cloud</strong></td><td>Phiếu kiểm toán nhấn mạnh Chuyên ngành (Linux/Docker/gỡ lỗi) + Coding; dự án trụ cột: các sự cố VPS/Docker/nginx của <code>notes.example</code> (10/03 502 musl, 15/04 chốt SHA, 02/05 hộp cát R2) + triển khai LabFlow; học kèm <a href="/roadmap/devops">lộ trình DevOps</a> và sẽ học kỹ ở <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>.</td></tr>
    <tr><td><strong>Nhánh C — AI / ML Engineer (Sản phẩm)</strong></td><td>Phiếu kiểm toán nhấn mạnh Coding + Chuyên ngành AI/LLM; dự án trụ cột: cổng LLM nhiều nhà cung cấp &amp; trần chi phí của <code>notes.example</code> + bộ quét lease agent TaskHub + trợ lý AI LabFlow; học kèm <a href="/roadmap/ai-engineer">lộ trình AI Engineer</a> và sẽ học kỹ ở <a href="/courses/machine-learning">Machine Learning</a> / <a href="/courses/mlops-llmops">MLOps &amp; LLMOps</a>.</td></tr>
    <tr><td><strong>Nhánh D — Remote / Ra nước ngoài</strong></td><td>Phiếu kiểm toán đặt trọng tâm xử lý cờ <code>VETO-RISK</code> ở Tiếng Anh phỏng vấn + coding bấm giờ; dự án trụ cột có README tiếng Anh rõ ràng; lưu đúng trang tuyển dụng và cổng visa chính phủ của Singapore / Nhật / Đức.</td></tr>
    <tr><td><strong>Nhánh E — Tự chọn (Của riêng bạn)</strong></td><td>Áp dụng đúng 6 luật kiểm tự động cho vị trí mục tiêu của bạn, 3 đường dẫn trang tuyển dụng chính thức cho 3 tầng và bất kỳ 2 dự án thật nào bạn tự làm hoặc tự vận hành.</td></tr>
  </tbody>
</table>

<p><strong>Chạy cổng kiểm tự động Mốc dự án 0 (<code>chay/pvbt-0-2-lab/06-milestone0-validator.mjs</code>):</strong> Thay dữ liệu thật của bạn vào <code>validSample</code> và chạy cho tới khi xanh đủ 6/6 chốt. <strong>Lưu ý về cờ <code>requireGlobalList</code>:</strong> tập <code>OFFICIAL_HOSTS</code> mới liệt kê sẵn các cổng tuyển dụng toàn cầu và khu vực đã xác minh trong khoá (gồm Shopee VN/SG và Grab). Nếu công ty Bậc 1 (Chắc tay) của bạn là doanh nghiệp Việt Nam chưa nằm trong <code>OFFICIAL_HOSTS</code> (như FPT Software hay công ty sản phẩm trong nước), hãy giữ <code>requireGlobalList: false</code> ở dòng đó (bộ kiểm vẫn bắt buộc <code>https://</code>) — hoặc thêm đúng hostname trang tuyển dụng chính thức của công ty vào <code>OFFICIAL_HOSTS</code> để tránh lỗi <code>uses unverified host</code>.</p>
<pre><code class="language-javascript"><span class="tok-comment">// 06-milestone0-validator.mjs — Cổng kiểm tự động cho Mốc dự án 0 ("Bộ hồ sơ Big Tech của bạn")</span>
<span class="tok-comment">// Chạy: node chay/pvbt-0-2-lab/06-milestone0-validator.mjs</span>

const VALID_TRACKS = new Set(['A', 'B', 'C', 'D', 'E']);
const CEILING = { L0: 1.0, L1: 2.0, L2: 3.5, L3: 5.0 };
<span class="tok-comment">// Danh sách sẵn các cổng tuyển dụng toàn cầu/khu vực; với công ty VN chưa có ở đây,</span>
<span class="tok-comment">// đặt requireGlobalList: false (vẫn bắt buộc https://) hoặc thêm hostname tuyển dụng chính thức vào tập này.</span>
const OFFICIAL_HOSTS = new Set([
  'www.amazon.jobs',
  'aws.amazon.com',
  'www.google.com',
  'careers.google.com',
  'careers.microsoft.com',
  'jobs.careers.microsoft.com',
  'www.apple.com',
  'www.nvidia.com',
  'www.metacareers.com',
  'careers.shopee.sg',
  'careers.shopee.vn',
  'www.grab.careers',
]);

export function validateMilestone0(kit) {
  const errors = [];

  <span class="tok-comment">// Kiểm 1: Đã chọn đúng nhánh trong A/B/C/D/E</span>
  if (!VALID_TRACKS.has(kit.track)) {
    errors.push(&#96;Track "&#36;{kit.track}" is invalid; choose A, B, C, D, or E.&#96;);
  }

  <span class="tok-comment">// Kiểm 2: Đủ 3 công ty phủ 3 tầng kèm URL HTTPS trang tuyển dụng chính thức</span>
  const tiers = new Set((kit.targets ?? []).map((t) =&gt; t.tier));
  if (kit.targets?.length !== 3 || !tiers.has('anchor') || !tiers.has('stretch') || !tiers.has('long_term')) {
    errors.push('Targets must contain 3 companies covering tiers: anchor, stretch, long_term.');
  }
  for (const t of kit.targets ?? []) {
    try {
      const u = new URL(t.officialUrl);
      if (u.protocol !== 'https:') {
        errors.push(&#96;Target "&#36;{t.company}" URL must use https://.&#96;);
      }
      if (t.requireGlobalList &amp;&amp; !OFFICIAL_HOSTS.has(u.hostname)) {
        errors.push(&#96;Target "&#36;{t.company}" uses unverified host "&#36;{u.hostname}" (use official career portal, not forum/rumor links).&#96;);
      }
    } catch {
      errors.push(&#96;Target "&#36;{t.company}" has malformed URL "&#36;{t.officialUrl}".&#96;);
    }
  }

  <span class="tok-comment">// Kiểm 3: Ít nhất 2 dự án thật kèm mô tả bằng chứng cụ thể</span>
  const realProjects = (kit.anchorProjects ?? []).filter((p) =&gt; p.name &amp;&amp; p.evidence &amp;&amp; p.evidence.length &gt;= 15);
  if (realProjects.length &lt; 2) {
    errors.push('Provide at least 2 real anchor projects with verifiable evidence notes (&gt;= 15 chars).');
  }

  <span class="tok-comment">// Kiểm 4: Cả 5 trục phỏng vấn đều tuân thủ trần bằng chứng L0..L3</span>
  const axes = ['coding', 'design', 'domain', 'behavioral', 'english'];
  for (const ax of axes) {
    const row = kit.audit?.[ax];
    if (!row || !(row.level in CEILING)) {
      errors.push(&#96;Axis "&#36;{ax}" missing valid evidence level (L0..L3).&#96;);
    } else if (row.effectiveScore &gt; CEILING[row.level]) {
      errors.push(
        &#96;Axis "&#36;{ax}" score &#36;{row.effectiveScore} exceeds &#36;{row.level} ceiling (&#36;{CEILING[row.level]}).&#96;
      );
    }
  }

  <span class="tok-comment">// Kiểm 5: Đã chốt rõ đúng 2 khoảng trống ưu tiên sửa trước</span>
  if (!Array.isArray(kit.topTwoGaps) || kit.topTwoGaps.length !== 2) {
    errors.push('Specify exactly 2 priority gaps to focus on first.');
  }

  <span class="tok-comment">// Kiểm 6: Lịch tuần có đủ cả tuần thường lẫn tuần bảo trì</span>
  const s = kit.weeklyPlan?.steadyHours ?? 0;
  const m = kit.weeklyPlan?.maintenanceHours ?? 0;
  if (s &lt; 4 || s &gt; 15 || m &lt; 2 || m &gt;= s) {
    errors.push(&#96;Weekly plan invalid (steady=&#36;{s}h, maint=&#36;{m}h): need 4&lt;=steady&lt;=15 and 2&lt;=maint&lt;steady.&#96;);
  }

  return errors;
}

const brokenSample = {
  track: 'Z',
  targets: [
    { tier: 'anchor', company: 'Company A', officialUrl: 'http://random-forum.example/salary', requireGlobalList: true },
    { tier: 'stretch', company: 'Shopee', officialUrl: 'https://careers.shopee.vn/', requireGlobalList: true },
  ],
  anchorProjects: [{ name: 'notes.example', evidence: 'nice web' }],
  audit: {
    coding: { level: 'L1', effectiveScore: 4.0 },
    design: { level: 'L0', effectiveScore: 1.0 },
    domain: { level: 'L2', effectiveScore: 3.5 },
    behavioral: { level: 'L1', effectiveScore: 2.0 },
    english: { level: 'L0', effectiveScore: 3.0 },
  },
  topTwoGaps: ['coding'],
  weeklyPlan: { steadyHours: 20, maintenanceHours: 0 },
};

const validSample = {
  track: 'B',
  targets: [
    <span class="tok-comment">// Với công ty VN chưa nằm trong OFFICIAL_HOSTS (như FPT Software), giữ requireGlobalList: false</span>
    <span class="tok-comment">// (bộ kiểm vẫn bắt buộc https://) hoặc thêm hostname trang tuyển dụng chính thức vào OFFICIAL_HOSTS.</span>
    { tier: 'anchor', company: 'Shopee Vietnam (Regional entry)', officialUrl: 'https://careers.shopee.vn/', requireGlobalList: false },
    { tier: 'stretch', company: 'Grab (Regional SRE/Backend)', officialUrl: 'https://www.grab.careers/', requireGlobalList: true },
    { tier: 'long_term', company: 'Amazon / AWS (Global Big Tech)', officialUrl: 'https://www.amazon.jobs/content/en/how-we-hire', requireGlobalList: true },
  ],
  anchorProjects: [
    { name: 'notes.example', evidence: 'VPS 6GB Docker/nginx incidents (10/03 502 musl, 15/04 SHA pin, 02/05 R2 sandbox) + multi-provider LLM gateway' },
    { name: 'LabFlow', evidence: 'Lab room booking API, equipment loan workflow, IoT sensor pipeline &amp; AI assistant' },
  ],
  audit: {
    coding: { level: 'L1', effectiveScore: 2.0 },
    design: { level: 'L0', effectiveScore: 1.0 },
    domain: { level: 'L2', effectiveScore: 3.5 },
    behavioral: { level: 'L1', effectiveScore: 2.0 },
    english: { level: 'L0', effectiveScore: 1.0 },
  },
  topTwoGaps: ['coding', 'english'],
  weeklyPlan: { steadyHours: 8.0, maintenanceHours: 3.5 },
};

for (const [label, sample] of [['BROKEN SAMPLE', brokenSample], ['VALID SAMPLE', validSample]]) {
  const errs = validateMilestone0(sample);
  console.log(&#96;=== &#36;{label} ===&#96;);
  if (errs.length === 0) {
    console.log('PASS: 6/6 checks passed — Milestone 0 kit is verified and ready for Chapter 1.');
  } else {
    console.log(&#96;FAIL: &#36;{errs.length} issue(s) found:&#96;);
    for (const e of errs) console.log(&#96;  - &#36;{e}&#96;);
  }
}</code></pre>
<div class="out">=== BROKEN SAMPLE ===
FAIL: 9 issue(s) found:
  - Track "Z" is invalid; choose A, B, C, D, or E.
  - Targets must contain 3 companies covering tiers: anchor, stretch, long_term.
  - Target "Company A" URL must use https://.
  - Target "Company A" uses unverified host "random-forum.example" (use official career portal, not forum/rumor links).
  - Provide at least 2 real anchor projects with verifiable evidence notes (&gt;= 15 chars).
  - Axis "coding" score 4 exceeds L1 ceiling (2).
  - Axis "english" score 3 exceeds L0 ceiling (1).
  - Specify exactly 2 priority gaps to focus on first.
  - Weekly plan invalid (steady=20h, maint=0h): need 4&lt;=steady&lt;=15 and 2&lt;=maint&lt;steady.
=== VALID SAMPLE ===
PASS: 6/6 checks passed — Milestone 0 kit is verified and ready for Chapter 1.</div>

<div class="callout ok"><p><strong>🎯 Đạt khi (Tiêu chí hoàn thành Mốc dự án 0):</strong></p><ul><li>Thư mục cá nhân <code>big-tech-kit/milestone-0/</code> có đủ bốn món: (1) báo cáo kiểm toán có ngày từ Việc 1, (2) kết quả chạy xanh <code>OK 6/6</code> bằng Python và JS cho bài quét lease, (3) 1 thẻ STAR thật + 1 tệp ghi âm tiếng Anh 2 phút, và (4) tệp JSON Mốc 0 chạy qua <code>PASS: 6/6 checks passed</code>.</li><li>Bạn đã chốt ảnh chụp gốc bằng Git cục bộ (gắn thẻ <code>milestone-0</code>) trước khi làm <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-3-quiz">Bài 0.3 — Kiểm tra Chương 0</a> và sang <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-1-neu-da-hoc">Chương 1</a>.</li></ul></div>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đối chiếu từng dòng sửa của bạn với các bản chạy thật dưới đây. Toàn bộ số đo thực hiện trên máy soạn (<code>macOS arm64</code>, <code>Python 3.14.6</code>, <code>numpy 2.5.2</code>, <code>Node v26.8.1</code> — một lần chạy; thời gian trên máy bạn sẽ khác).</p>

<p><strong>Lời giải tham khảo 1 — Bộ kiểm toán sẵn sàng bằng NumPy (<code>chay/pvbt-0-2-lab/03-solution-audit.py</code>):</strong></p>
<pre><code class="language-python"><span class="tok-comment"># 03-solution-audit.py — Lời giải tham khảo Lab 0 Việc 1 (Python 3.11+ &amp; numpy)</span>
<span class="tok-comment"># Chạy: .venv/bin/python chay/pvbt-0-2-lab/03-solution-audit.py</span>
import numpy as np

np.set_printoptions(precision=4, suppress=True)

AXES = ["coding", "design", "domain", "behavioral", "english"]
CRITICAL_AXES = {"coding", "behavioral", "english"}
CEILING = {"L0": 1.0, "L1": 2.0, "L2": 3.5, "L3": 5.0}

<span class="tok-comment"># Số giả định lập kế hoạch (để học phương pháp kiểm toán, không phải chuẩn thật của công ty nào)</span>
GUT_SCORES = np.array([4.0, 3.0, 3.5, 4.0, 3.5], dtype=float)
EVIDENCE_LEVELS = ["L1", "L0", "L2", "L1", "L0"]
TARGET_TIER2 = np.array([3.5, 2.5, 3.0, 3.0, 3.0], dtype=float)
WEIGHTS = np.array([0.30, 0.20, 0.20, 0.15, 0.15], dtype=float)

STEADY_WEEK_HOURS = 8.0
MAINT_WEEK_HOURS = 3.5
WEEKS_6_MONTHS = 26


def audit_readiness(gut_scores, evidence_levels, target, weights, steady_hours):
    ceilings = np.array([CEILING[lvl] for lvl in evidence_levels], dtype=float)
    effective = np.minimum(gut_scores, ceilings)
    gaps = np.maximum(target - effective, 0.0)
    priorities = weights * gaps

    gut_readiness = float(np.sum(weights * np.minimum(gut_scores / target, 1.0)) * 100.0)
    evid_readiness = float(np.sum(weights * np.minimum(effective / target, 1.0)) * 100.0)
    illusion_gap = gut_readiness - evid_readiness

    total_priority = float(np.sum(priorities))
    if total_priority &gt; 0.0:
        weekly_alloc = steady_hours * (priorities / total_priority)
    else:
        weekly_alloc = np.full(len(AXES), steady_hours / len(AXES))

    <span class="tok-comment"># Cứ 4 tuần có 1 tuần bảo trì trong suốt 26 tuần (6 tháng)</span>
    maint_weeks = WEEKS_6_MONTHS // 4
    steady_weeks = WEEKS_6_MONTHS - maint_weeks
    total_6m_hours = steady_weeks * steady_hours + maint_weeks * MAINT_WEEK_HOURS

    veto_flags = [
        (axis, float(gap))
        for axis, gap in zip(AXES, gaps)
        if axis in CRITICAL_AXES and gap &gt;= 1.0
    ]
    return {
        "ceilings": ceilings,
        "effective": effective,
        "gaps": gaps,
        "priorities": priorities,
        "gut_readiness": gut_readiness,
        "evid_readiness": evid_readiness,
        "illusion_gap": illusion_gap,
        "weekly_alloc": weekly_alloc,
        "steady_weeks": steady_weeks,
        "maint_weeks": maint_weeks,
        "total_6m_hours": total_6m_hours,
        "veto_flags": veto_flags,
    }


def ascii_bar(value, max_value=5.0, width=20):
    filled = int(round((value / max_value) * width))
    return "#" * filled + "." * (width - filled)


if __name__ == "__main__":
    res = audit_readiness(
        GUT_SCORES, EVIDENCE_LEVELS, TARGET_TIER2, WEIGHTS, STEADY_WEEK_HOURS
    )
    print("=== EVIDENCE-BACKED BIG-TECH AUDIT (HYPOTHETICAL TIER 2 TARGET) ===")
    print(f"Gut-feeling readiness : {res['gut_readiness']:.2f}%")
    print(f"Evidence readiness    : {res['evid_readiness']:.2f}%")
    print(f"Illusion gap          : +{res['illusion_gap']:.2f} percentage points")
    print(f"Priority sum          : {float(np.sum(res['priorities'])):.2f}")
    print("")
    print("Axis       | Gut | Evid | Eff | Tgt | Gap | Prio | Hrs/wk | Progress bar (Eff/5.0)")
    print("-----------+-----+------+-----+-----+-----+------+--------+-----------------------")
    order = np.argsort(-res["priorities"])
    for i in order:
        axis = AXES[i]
        print(
            f"{axis:&lt;10} | {GUT_SCORES[i]:.1f} |  {EVIDENCE_LEVELS[i]}  | "
            f"{res['effective'][i]:.1f} | {TARGET_TIER2[i]:.1f} | {res['gaps'][i]:.1f} | "
            f"{res['priorities'][i]:.2f} |  {res['weekly_alloc'][i]:4.2f}  | "
            f"[{ascii_bar(res['effective'][i])}]"
        )
    print("")
    veto_str = ", ".join(f"{a} (-{g:.1f})" for a, g in res["veto_flags"]) or "NONE"
    verdict = "HOLD — FIX VETO-RISK FIRST" if res["veto_flags"] else "READY TO APPLY"
    print(f"VETO-RISK loops       : {veto_str}")
    print(f"Decision              : {verdict}")
    print(
        f"6-month study budget  : {res['steady_weeks']} steady wks * {STEADY_WEEK_HOURS:.1f}h + "
        f"{res['maint_weeks']} maint wks * {MAINT_WEEK_HOURS:.1f}h = {res['total_6m_hours']:.1f}h"
    )</code></pre>
<div class="out">=== EVIDENCE-BACKED BIG-TECH AUDIT (HYPOTHETICAL TIER 2 TARGET) ===
Gut-feeling readiness : 100.00%
Evidence readiness    : 60.14%
Illusion gap          : +39.86 percentage points
Priority sum          : 1.20

Axis       | Gut | Evid | Eff | Tgt | Gap | Prio | Hrs/wk | Progress bar (Eff/5.0)
-----------+-----+------+-----+-----+-----+------+--------+-----------------------
coding     | 4.0 |  L1  | 2.0 | 3.5 | 1.5 | 0.45 |  3.00  | [########............]
design     | 3.0 |  L0  | 1.0 | 2.5 | 1.5 | 0.30 |  2.00  | [####................]
english    | 3.5 |  L0  | 1.0 | 3.0 | 2.0 | 0.30 |  2.00  | [####................]
behavioral | 4.0 |  L1  | 2.0 | 3.0 | 1.0 | 0.15 |  1.00  | [########............]
domain     | 3.5 |  L2  | 3.5 | 3.0 | 0.0 | 0.00 |  0.00  | [##############......]

VETO-RISK loops       : coding (-1.5), behavioral (-1.0), english (-2.0)
Decision              : HOLD — FIX VETO-RISK FIRST
6-month study budget  : 20 steady wks * 8.0h + 6 maint wks * 3.5h = 181.0h</div>

<p><em>Đoạn mã thư viện tương đương trên máy cá nhân:</em> đoạn này không chạy trong bài — máy soạn không cài <code>pandas</code>; trên máy bạn có thể chạy <code>uv add pandas</code> hoặc <code>pip install pandas</code> rồi chạy để xuất thẳng bảng ra tệp CSV, kết quả sẽ khớp với bản NumPy phía trên:</p>
<pre><code class="language-python"><span class="tok-comment"># Chạy trên máy bạn sau khi cài pandas (không chạy trong bài; khớp số với 03-solution-audit.py)</span>
import pandas as pd

df = pd.DataFrame({
    "axis": ["coding", "design", "domain", "behavioral", "english"],
    "gut": [4.0, 3.0, 3.5, 4.0, 3.5],
    "level": ["L1", "L0", "L2", "L1", "L0"],
    "target": [3.5, 2.5, 3.0, 3.0, 3.0],
    "weight": [0.30, 0.20, 0.20, 0.15, 0.15],
})
ceil_map = {"L0": 1.0, "L1": 2.0, "L2": 3.5, "L3": 5.0}
df["effective"] = df[["gut"]].assign(c=df["level"].map(ceil_map)).min(axis=1)
df["gap"] = (df["target"] - df["effective"]).clip(lower=0.0)
df["priority"] = df["weight"] * df["gap"]
df["hours_wk"] = 8.0 * df["priority"] / df["priority"].sum()
df.sort_values("priority", ascending=False).to_csv("milestone-0-audit.csv", index=False)</code></pre>

<p><strong>Lời giải tham khảo 2A — Bộ quét lease TaskHub bằng Python 3.11+ (<code>chay/pvbt-0-2-lab/04-solution-lease.py</code>):</strong></p>
<pre><code class="language-python"><span class="tok-comment"># 04-solution-lease.py — Lời giải tham khảo Lab 0 Việc 2 (Python 3.11+ thư viện chuẩn)</span>
<span class="tok-comment"># Bối cảnh: bộ quét lease/heartbeat agent AI của TaskHub</span>
<span class="tok-comment"># Chạy: .venv/bin/python chay/pvbt-0-2-lab/04-solution-lease.py</span>
import random
import time


def find_expired_leases(
    events: list[tuple[str, int]], lease_ttl_sec: int, scan_time_sec: int
) -&gt; list[str]:
    """Trả về danh sách task_id đã sắp xếp có nhịp tim hợp lệ gần nhất (&lt;= scan_time_sec)
    cách thời điểm quét lớn hơn chặt lease_ttl_sec."""
    if lease_ttl_sec &lt; 0:
        raise ValueError("lease_ttl_sec must be non-negative")

    last_seen: dict[str, int] = {}
    for task_id, ts in events:
        if ts &gt; scan_time_sec:
            continue
        prev = last_seen.get(task_id)
        if prev is None or ts &gt; prev:
            last_seen[task_id] = ts

    expired = [
        task_id
        for task_id, last_ts in last_seen.items()
        if scan_time_sec - last_ts &gt; lease_ttl_sec
    ]
    expired.sort()
    return expired


def run_tests() -&gt; None:
    cases = [
        ([], 60, 1000, []),
        ([("task-a", 940), ("task-b", 939)], 60, 1000, ["task-b"]),
        ([("task-a", 980), ("task-a", 900)], 60, 1000, []),
        ([("task-a", 500), ("task-b", 499)], 0, 500, ["task-b"]),
        ([("task-a", 900), ("task-a", 1050), ("task-b", 1020)], 60, 1000, ["task-a"]),
        ([("task-z", 100), ("task-a", 100), ("task-m", 990)], 60, 1000, ["task-a", "task-z"]),
    ]
    for idx, (events, ttl, scan, want) in enumerate(cases, start=1):
        got = find_expired_leases(events, ttl, scan)
        assert got == want, f"Case {idx} failed: got={got}, want={want}"
    print(f"OK {len(cases)}/{len(cases)} (Python 3.11+)")


def run_benchmark() -&gt; None:
    rng = random.Random(42)
    n_events = 50_000
    n_tasks = 2_000
    scan_time = 10_000
    events = [
        (f"agent-task-{rng.randrange(n_tasks):04d}", rng.randint(9_500, 10_020))
        for _ in range(n_events)
    ]
    t0 = time.perf_counter()
    expired = find_expired_leases(events, lease_ttl_sec=60, scan_time_sec=scan_time)
    elapsed_ms = (time.perf_counter() - t0) * 1000.0
    print(
        f"Benchmark (synthetic seed=42): {n_events} events, {n_tasks} tasks -&gt; "
        f"{len(expired)} expired in {elapsed_ms:.2f} ms"
    )


if __name__ == "__main__":
    run_tests()
    run_benchmark()</code></pre>
<div class="out">OK 6/6 (Python 3.11+)
Benchmark (synthetic seed=42): 50000 events, 2000 tasks -&gt; 102 expired in 4.78 ms</div>

<p><strong>Lời giải tham khảo 2B — Bộ quét lease TaskHub bằng JavaScript / Node.js 22+ (<code>chay/pvbt-0-2-lab/05-solution-lease.mjs</code>):</strong></p>
<pre><code class="language-javascript"><span class="tok-comment">// 05-solution-lease.mjs — Lời giải tham khảo Lab 0 Việc 2 (Node.js 22+)</span>
<span class="tok-comment">// Bối cảnh: bộ quét lease/heartbeat agent AI của TaskHub</span>
<span class="tok-comment">// Chạy: node chay/pvbt-0-2-lab/05-solution-lease.mjs</span>
import assert from 'node:assert/strict';

export function findExpiredLeases(events, leaseTtlSec, scanTimeSec) {
  if (leaseTtlSec &lt; 0) {
    throw new RangeError('leaseTtlSec must be non-negative');
  }
  const lastSeen = new Map();
  for (const [taskId, ts] of events) {
    if (ts &gt; scanTimeSec) continue;
    const prev = lastSeen.get(taskId);
    if (prev === undefined || ts &gt; prev) {
      lastSeen.set(taskId, ts);
    }
  }
  const expired = [];
  for (const [taskId, lastTs] of lastSeen.entries()) {
    if (scanTimeSec - lastTs &gt; leaseTtlSec) {
      expired.push(taskId);
    }
  }
  expired.sort();
  return expired;
}

function runTests() {
  const cases = [
    [[], 60, 1000, []],
    [[['task-a', 940], ['task-b', 939]], 60, 1000, ['task-b']],
    [[['task-a', 980], ['task-a', 900]], 60, 1000, []],
    [[['task-a', 500], ['task-b', 499]], 0, 500, ['task-b']],
    [[['task-a', 900], ['task-a', 1050], ['task-b', 1020]], 60, 1000, ['task-a']],
    [[['task-z', 100], ['task-a', 100], ['task-m', 990]], 60, 1000, ['task-a', 'task-z']],
  ];
  for (let i = 0; i &lt; cases.length; i++) {
    const [events, ttl, scan, want] = cases[i];
    const got = findExpiredLeases(events, ttl, scan);
    assert.deepStrictEqual(got, want, &#96;Case &#36;{i + 1} failed&#96;);
  }
  console.log(&#96;OK &#36;{cases.length}/&#36;{cases.length} (Node.js)&#96;);
}

function runBenchmark() {
  <span class="tok-comment">// Bộ sinh số giả ngẫu nhiên xorshift32 (seed=42) để lặp lại cùng dữ liệu tổng hợp</span>
  let state = 42;
  const nextInt = (max) =&gt; {
    state ^= state &lt;&lt; 13;
    state ^= state &gt;&gt;&gt; 17;
    state ^= state &lt;&lt; 5;
    return (state &gt;&gt;&gt; 0) % max;
  };
  const nEvents = 50000;
  const nTasks = 2000;
  const scanTime = 10000;
  const events = new Array(nEvents);
  for (let i = 0; i &lt; nEvents; i++) {
    const id = &#96;agent-task-&#36;{String(nextInt(nTasks)).padStart(4, '0')}&#96;;
    const ts = 9500 + nextInt(521);
    events[i] = [id, ts];
  }
  const t0 = performance.now();
  const expired = findExpiredLeases(events, 60, scanTime);
  const elapsedMs = performance.now() - t0;
  console.log(
    &#96;Benchmark (synthetic xorshift32 seed=42): &#36;{nEvents} events, &#36;{nTasks} tasks -&gt; &#36;{expired.length} expired in &#36;{elapsedMs.toFixed(2)} ms&#96;
  );
}

runTests();
runBenchmark();</code></pre>
<div class="out">OK 6/6 (Node.js)
Benchmark (synthetic xorshift32 seed=42): 50000 events, 2000 tasks -&gt; 107 expired in 14.88 ms</div>
<p>Cả hai bản chạy trong độ phức tạp thời gian <code>O(n + k log k)</code> và bộ nhớ phụ <code>O(k)</code> (với <code>n</code> là số bản ghi sự kiện và <code>k</code> là số task phân biệt), xử lý gọn 50.000 sự kiện tổng hợp chỉ trong vài mili-giây trên máy soạn.</p>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Sàn bảo trì thế mạnh:</strong> Trong <code>03-solution-audit.py</code>, trục <code>domain</code> nhận <code>0,00 giờ/tuần</code> vì khoảng trống bằng 0. Hãy nâng cấp bộ phân bổ để giữ lại <code>0,50 giờ/tuần</code> cho mỗi trục đạt ngưỡng (để kỹ năng không bị mai một), rồi chia tỉ lệ <code>7,50 giờ/tuần</code> còn lại cho các trục còn khoảng trống.</li>
  <li><strong>Thêm sự kiện <code>RELEASE</code> cho bộ quét TaskHub:</strong> Mở rộng <code>find_expired_leases</code> nhận bộ ba <code>(task_id, timestamp_sec, action)</code> với <code>action</code> là <code>"HEARTBEAT"</code> hoặc <code>"RELEASE"</code>. Nếu sự kiện mới nhất &le; <code>scan_time_sec</code> là <code>"RELEASE"</code> thì agent đã trả việc sạch sẽ và KHÔNG bao giờ bị gắn <code>Blocked</code>. Viết thêm 3 ca kiểm thử cho trường hợp <code>RELEASE</code> đến xen kẽ với <code>HEARTBEAT</code> cũ.</li>
  <li><strong>Tự động hoá kiểm Mốc 0 trong Git:</strong> Đưa tệp <code>milestone-0.json</code> cá nhân và <code>06-milestone0-validator.mjs</code> vào kho mã <code>big-tech-kit/</code> trên máy bạn và chạy kiểm tra trước mỗi lần commit, giống hệt cửa kiểm smoke-test của production.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>.venv/bin/python chay/pvbt-0-2-lab/01-starter-audit.py</code> và <code>node chay/pvbt-0-2-lab/02-starter-lease.mjs</code> để nhìn tận mắt các lỗi khởi đầu.</li>
    <li>Nhân bản <code>03-solution-audit.py</code>, thay <code>GUT_SCORES</code> và <code>EVIDENCE_LEVELS</code> bằng số thật của bạn từ Bài 0.1 rồi ghi lại khoảng chênh ảo giác và hai ưu tiên đầu tiên.</li>
    <li>Bấm đồng hồ 15 phút, đóng lời giải tham khảo và tự viết lại hàm <code>findExpiredLeases</code> từ đầu bằng Python hoặc JavaScript trong lúc nói thành tiếng các điều kiện biên; đối chiếu với <code>04-solution-lease.py</code> và <code>05-solution-lease.mjs</code>.</li>
    <li>Điền dữ liệu thật của bạn vào <code>validSample</code> trong <code>06-milestone0-validator.mjs</code> (nhánh dự án, 3 URL trang tuyển dụng chính thức, 2 dự án trụ cột — với công ty Việt Nam Bậc 1 chưa có trong <code>OFFICIAL_HOSTS</code> như FPT Software, hãy giữ <code>requireGlobalList: false</code> vì bộ kiểm vẫn bắt buộc <code>https://</code>, hoặc thêm đúng hostname trang tuyển dụng chính thức của công ty vào <code>OFFICIAL_HOSTS</code>) rồi chạy <code>node chay/pvbt-0-2-lab/06-milestone0-validator.mjs</code> tới khi hiện <code>PASS: 6/6 checks passed</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Hồ sơ Mốc 0 cá nhân qua đủ <code>6/6</code> chốt trong <code>06-milestone0-validator.mjs</code>, cả hai bản quét lease in <code>OK 6/6</code>, và thư mục đường cơ sở có ngày đã được lưu gọn cùng lộ trình bạn chọn (<a href="/roadmap/backend">Backend</a>, <a href="/roadmap/devops">DevOps</a>, <a href="/roadmap/ai-engineer">AI Engineer</a> hoặc <a href="/roadmap/dsa">DSA</a>).</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Baseline snapshot (Ảnh chụp đường cơ sở)</span><span class="v">Bản ghi đóng băng có ngày của điểm số và tệp ban đầu trước khi vào Chương 1, tránh tự lừa mình về sau.</span></div>
  <div class="kv"><span class="k">Evidence ceiling L0–L3 (Trần bằng chứng)</span><span class="v">Mức trần cứng chặn điểm hiệu lực của mỗi vòng theo đúng bằng chứng đã kiểm chứng bằng bài chạy thật, hiện vật hoặc mock.</span></div>
  <div class="kv"><span class="k">Illusion gap (Khoảng chênh ảo giác)</span><span class="v">Hiệu số điểm phần trăm giữa độ sẵn sàng theo cảm giác và độ sẵn sàng có bằng chứng.</span></div>
  <div class="kv"><span class="k">VETO-RISK loop (Vòng nguy cơ chặn cửa)</span><span class="v">Trụ cột phỏng vấn cốt lõi (coding, behavioral hoặc tiếng Anh) hụt sâu tới mức có thể đánh trượt ứng viên dù trục khác mạnh.</span></div>
  <div class="kv"><span class="k">Proportional study budget (Ngân sách học theo tỉ lệ)</span><span class="v">Chia giờ học hằng tuần tỉ lệ thuận với điểm ưu tiên khoảng trống thay vì chia đều cho mọi kỹ năng.</span></div>
  <div class="kv"><span class="k">Lease &amp; heartbeat (Thuê việc có hạn &amp; nhịp tim)</span><span class="v">Khoá nhận việc có thời hạn được gia hạn định kỳ; mất nhịp tim quá TTL thì bộ quét gắn cờ quá hạn hoặc Blocked.</span></div>
  <div class="kv"><span class="k">Automated validation gate (Cổng kiểm tự động)</span><span class="v">Chương trình kiểm tra tự động chặn hồ sơ Mốc 0 còn thiếu, vượt trần bằng chứng hoặc dùng link tin đồn trước khi sang chương tiếp.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Mục 0 không kết thúc bằng lý thuyết suông mà bằng một đường cơ sở đóng băng đo được — đúng kỷ luật chốt mã SHA trước khi deploy.</li>
  <li>Tự chấm ngây thơ che khuất khoảng chênh ảo giác rất lớn (<code>100,00%</code> cảm giác so với <code>60,14%</code> có bằng chứng trong mẫu); áp trần L0–L3 và trọng số ưu tiên dồn quỹ <code>8,0 giờ/tuần</code> thẳng vào các lỗ hổng VETO-RISK.</li>
  <li>Ngay cả khi cứ 4 tuần có 1 tuần bảo trì (<code>3,5 giờ</code>) cho mùa thi hoặc tuần bận, kế hoạch đều đặn vẫn tích được <code>181,0 giờ</code> luyện tập có mục tiêu trong 6 tháng.</li>
  <li>Vòng coding ở big tech thưởng cao cho thói quen làm rõ biên <em>trước khi</em> viết code: xử lý sạch log lệch thứ tự, dấu bằng đúng mép TTL, TTL bằng 0 và mốc tương lai trong <code>O(n + k log k)</code>.</li>
  <li>Mọi công ty mục tiêu trong Mốc dự án 0 phải gắn đường dẫn trang tuyển dụng chính thức, không dùng tin đồn diễn đàn, và vượt qua đủ 6 kiểm tra của <code>06-milestone0-validator.mjs</code>.</li>
  <li>Bước tiếp theo: kiểm tra nhanh độ chắc kiến thức Mục 0 ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-3-quiz">Bài 0.3 — Kiểm tra Chương 0</a>, rồi sang <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-1-neu-da-hoc">Chương 1</a> để vẽ bản đồ quy trình tuyển của từng hãng.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Interviewing at Amazon (Trang chính thức)</span><span class="lc-sub">Mô tả chính thức về quy trình phỏng vấn có cấu trúc, Leadership Principles và cách đánh giá tín hiệu kỹ thuật tại Amazon.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How we hire (Trang chính thức)</span><span class="lc-sub">Giải thích chính thức về thang chấm có cấu trúc, đánh giá độc lập và quy trình xét duyệt tuyển dụng tại Google.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture</span><span class="lc-sub">Cách văn hoá postmortem không đổ lỗi biến sự cố thật thành danh mục kiểm tra bền vững và câu chuyện behavioral thuyết phục.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab Official Postmortem — Sự cố cơ sở dữ liệu 31/01/2017</span><span class="lc-sub">Bản postmortem công khai kinh điển cho thấy vì sao giả định chưa kiểm chứng dễ sập dưới áp lực và cách đội ngũ ghi nhận bài học.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.3 — Chapter 0 quiz|||0.3 — Kiểm tra Chương 0",
      slug: "pvbt-0-3-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Mục 0: thang chấm độc lập, nguồn tuyển dụng chính thức, ba lỗ hổng làm trượt, trần bằng chứng L0–L3, bẫy sort và biên coding, chia giờ theo ưu tiên và bộ quét lease TaskHub.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.3 · Chapter 0 Quiz</span>
<h2>Check whether your Section 0 baseline can hold up under big-tech rules</h2>
<p class="lead">Eight scenario-based questions covering every lesson in Section 0 — from independent rubrics and official hiring sources (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-8-bat-dau-tai-day">0.8</a>), the three failure modes and weekly rhythm (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-9-bat-dau-khi-khong-co">0.9</a>), to evidence-capped self-audits and three-tier target lists (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-1-tu-danh-gia">0.1</a>) and Lab 0's proportional study budget plus TaskHub lease scanner (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-2-lab">0.2</a>). Answer from memory in 12 minutes before entering Chapter 1.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/interview-prep/learn?lessonSlug=pv-0-4-quiz">IT Interview Prep 0.4 — Section 0 Quiz</a>: reading Vietnamese job descriptions, spotting basic job scams, and building a general skill matrix. This quiz does not repeat those fundamentals — it tests the rules unique to regional tech and global big tech: independent committees, evidence ceilings, veto risks, and timed coding edge cases. Aim for at least <strong>7/8</strong>; if you miss a question, jump straight back to the linked lesson in Section 0 before starting <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-1-neu-da-hoc">Chapter 1</a>.</p></div>

<h3>Self-check before you start</h3>
<p>Before pressing Start, check these six outcomes honestly — like a pilot running a pre-flight checklist before takeoff:</p>
<ul>
  <li><strong>I can explain independent hiring decisions:</strong> why a shared rubric plus a Bar Raiser or Hiring Committee can return NO-HIRE even when Coding is strong and one hiring manager wants to hire fast.</li>
  <li><strong>I can separate official hiring facts from rumors:</strong> checking official career portals instead of forums or self-reported sites, and rejecting paid referral offers or untrusted executable "tests".</li>
  <li><strong>I can spot the three failure modes in action:</strong> silent coding that leaves "insufficient signal", skipping behavioral depth, and freezing in English under cognitive load — plus how to recover honestly in 5–10 seconds.</li>
  <li><strong>I can defend a sustainable weekly plan:</strong> balancing an 8.0-hour steady week with a pre-planned 3.5-hour maintenance week during exams or OJT crunch so preparation compounds over 6–24 months.</li>
  <li><strong>I can compute an evidence-capped audit:</strong> applying L0–L3 ceilings to expose the illusion gap, allocating weekly hours proportionally to priority (<code>w &times; gap</code>), and holding applications when <code>VETO-RISK</code> loops remain open.</li>
  <li><strong>I can trace timed coding edge cases accurately:</strong> avoiding default lexicographic <code>.sort()</code> in JavaScript, not mutating caller arrays unexpectedly, and checking strict vs. inclusive boundary rules (half-open intervals and lease TTL).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — the two mistakes learners make most often on this quiz.</strong> First, averaging away a failing pillar: in a standardized loop, a 4.0 in Coding does <em>not</em> cancel out a below-bar Behavioral or Communication signal, just as strong gut feeling does not override an L0/L1 evidence ceiling. Second, skimming boundary operators in code questions: reading <code>&lt;=</code> as <code>&lt;</code> on touching intervals <code>[9, 10)</code> &amp; <code>[10, 11)</code>, or missing that <code>scan_time - last_ts &gt; ttl</code> is strictly greater (so elapsed equal to <code>60</code> is still alive), flips the answer immediately. Trace the small example on paper before clicking.</p></div>

<h3>Section 0 map — what these 8 questions test</h3>
<p>The eight questions follow the exact flow of Section 0 (two questions per lesson):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Q1–Q2 · 0.8</span><span class="lz-t">Rubric &amp; Official Sources</span><span class="lz-d">Independent committee veto, shared hiring bar, multi-step career ladder, and trusting only official career pages.</span></div>
  <div class="lz-step"><span class="lz-k">Q3–Q4 · 0.9</span><span class="lz-t">Failure Modes &amp; Rhythm</span><span class="lz-d">Silent coding + boundary/mutation bugs, behavioral depth, English recovery phrases, and 8h / 3.5h maintenance gear.</span></div>
  <div class="lz-step"><span class="lz-k">Q5–Q6 · 0.1</span><span class="lz-t">Evidence Audit &amp; Tiers</span><span class="lz-d">L0–L3 ceilings exposing illusion gaps, JS <code>.sort()</code> trap in sliding windows, and three-tier target company lists.</span></div>
  <div class="lz-step"><span class="lz-k">Q7–Q8 · 0.2 Lab</span><span class="lz-t">Budget &amp; Lease Scanner</span><span class="lz-d">Proportional study-hour math (<code>w &times; gap</code>), <code>VETO-RISK</code> gating, and tracing unsorted/skewed TaskHub heartbeats.</span></div>
</div>

<p>Quick visual refresher on the four evidence ceilings you will apply in the audit questions:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">L3 · Independent mock (cap 5.0)</span><span class="lz-v">Timed mock scored by another person with written signal notes — unlocks scores above 3.5.</span></div>
  <div class="lz-layer"><span class="lz-k">L2 · Timed self-artifact (cap 3.5)</span><span class="lz-v">Verifiable timed output: green edge-case coding log, 45-min design with estimates, real STAR incident note, or 2-min English recording.</span></div>
  <div class="lz-layer"><span class="lz-k">L1 · Untimed practice (cap 2.0)</span><span class="lz-v">Solved on your own IDE with no timer or recalled stories in your head — real effort, not yet interview-proven.</span></div>
  <div class="lz-layer"><span class="lz-k">L0 · Gut feeling only (cap 1.0)</span><span class="lz-v">Watched videos or read solutions and felt comfortable — locked at 1.0/5 until proven with real artifacts.</span></div>
</div>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Interviewing at Amazon (Official)</span><span class="lc-sub">Official overview of structured interviews, Leadership Principles evaluation, and hiring standards at Amazon.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How we hire (Official)</span><span class="lc-sub">Official guide to structured rubrics, independent evaluation, hiring review, and team matching at Google.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture (Official)</span><span class="lc-sub">Free official chapter explaining blameless postmortems and fixing systems instead of blaming individuals.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.3 · Kiểm tra Chương 0</span>
<h2>Kiểm tra xem đường cơ sở Mục 0 của bạn có đứng vững trước luật chơi big tech không</h2>
<p class="lead">Tám câu hỏi tình huống tổng hợp toàn bộ Mục 0 — từ thang chấm chung và nguồn tuyển dụng chính thức (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-8-bat-dau-tai-day">Bài 0.8</a>), ba lỗ hổng khiến người giỏi vẫn trượt và nhịp luyện nhiều năm (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-9-bat-dau-khi-khong-co">Bài 0.9</a>), cho tới tự đánh giá có trần bằng chứng và danh mục công ty ba tầng (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-1-tu-danh-gia">Bài 0.1</a>) cùng phép chia giờ theo tỉ lệ và bộ quét lease TaskHub của Lab 0 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-2-lab">Bài 0.2</a>). Hãy tự trả lời bằng trí nhớ trong 12 phút trước khi sang Chương 1.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-0-4-quiz">IT Interview Prep 0.4 — Kiểm tra Mục 0</a>: cách đọc tin tuyển dụng ở Việt Nam, nhận diện tin lừa đảo cơ bản và lập ma trận kỹ năng theo mô tả công việc. Bài kiểm tra này không lặp lại phần nền đó mà xoáy thẳng vào luật chơi riêng của công ty công nghệ khu vực và big tech toàn cầu: hội đồng độc lập, trần bằng chứng, vòng nguy cơ chặn cửa và ca biên khi code bấm giờ. Hãy nhắm tối thiểu <strong>7/8</strong>; sai câu nào thì quay lại đúng bài đã gắn link ở Mục 0 trước khi bước vào <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-1-neu-da-hoc">Chương 1</a>.</p></div>

<h3>Tự kiểm trước khi làm</h3>
<p>Trước khi bấm bắt đầu, rà nhanh sáu gạch đầu dòng dưới đây — giống phi công kiểm bảng kiểm tra trước chuyến bay (pre-flight checklist):</p>
<ul>
  <li><strong>Tôi làm được — giải thích cơ chế hội đồng độc lập:</strong> nói rõ vì sao thang chấm chung (rubric) cùng Bar Raiser (giám khảo ngoài tổ giữ chuẩn chung) hoặc Hiring Committee (hội đồng tuyển dụng độc lập) vẫn có thể trả NO-HIRE dù điểm coding cao và trưởng nhóm đang cần người gấp.</li>
  <li><strong>Tôi làm được — tách nguồn chính thức khỏi tin đồn:</strong> chỉ đối chiếu quy trình trên trang tuyển dụng chính thức của hãng thay vì tin diễn đàn hay trang tự khai, và biết từ chối dịch vụ bán suất giới thiệu hay tệp thực thi lạ.</li>
  <li><strong>Tôi làm được — nhận diện và gỡ ba lỗ hổng làm trượt:</strong> tránh code trong im lặng gây "thiếu tín hiệu" (insufficient signal), không bỏ bê behavioral (phỏng vấn hành vi), và biết mua 5–10 giây trung thực khi tắc từ tiếng Anh dưới áp lực.</li>
  <li><strong>Tôi làm được — giữ nhịp học bền nhiều năm:</strong> kết hợp tuần thường 8,0 giờ với tuần bảo trì (maintenance gear) 3,5 giờ đã chuẩn bị sẵn cho tuần thi hoặc cao điểm OJT để giờ luyện tích luỹ đều trong 6–24 tháng.</li>
  <li><strong>Tôi làm được — tính bảng kiểm toán có trần bằng chứng:</strong> áp trần L0–L3 để lộ khoảng chênh ảo giác (illusion gap), chia giờ tuần tỉ lệ thuận với ưu tiên (<code>w &times; gap</code>), và tạm giữ đơn khi còn vòng nguy cơ chặn cửa (<code>VETO-RISK</code>).</li>
  <li><strong>Tôi làm được — dò tay chính xác các ca biên khi code:</strong> tránh bẫy <code>.sort()</code> sắp theo chuỗi mặc định của JavaScript, không tự ý làm biến đổi mảng gốc của bên gọi, và phân biệt đúng biên chặt với biên đóng (nửa mở <code>[start, end)</code> và TTL của lease).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — hai lỗi học viên hay chọn nhầm nhất trong bài kiểm tra này.</strong> Thứ nhất là thói quen "lấy điểm mạnh bù điểm liệt": trong vòng tuyển chuẩn hoá, điểm Coding 4,0 <em>không</em> xoá được điểm Behavioral hay Giao tiếp dưới chuẩn, giống như cảm giác tự tin cao không vượt qua được trần bằng chứng L0/L1. Thứ hai là đọc lướt toán tử biên trong câu hỏi code: nhầm <code>&lt;=</code> với <code>&lt;</code> ở hai lịch chạm đầu đuôi <code>[9, 10)</code> và <code>[10, 11)</code>, hoặc quên rằng <code>scan_time - last_ts &gt; ttl</code> là lớn hơn chặt (nên trễ đúng bằng <code>60</code> giây vẫn còn sống) sẽ đảo ngược đáp án ngay lập tức. Hãy dò tay ví dụ nhỏ trên giấy nháp trước khi chọn.</p></div>

<h3>Mạch Chương 0 — tám câu hỏi kiểm tra những gì</h3>
<p>Tám câu hỏi đi đúng theo thứ tự bốn bài của Mục 0 (mỗi bài hai câu tình huống):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Câu 1–2 · 0.8</span><span class="lz-t">Thang chấm &amp; Nguồn chuẩn</span><span class="lz-d">Cơ chế chặn của hội đồng độc lập, ngưỡng chuẩn chung, bậc thang sự nghiệp và chỉ tin trang chính thức.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 3–4 · 0.9</span><span class="lz-t">Ba lỗ hổng &amp; Nhịp tuần</span><span class="lz-d">Code im lặng kèm lỗi biên/đột biến mảng, chiều sâu behavioral, câu gỡ tắc tiếng Anh và số bảo trì 3,5 giờ.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 5–6 · 0.1</span><span class="lz-t">Trần bằng chứng &amp; 3 tầng</span><span class="lz-d">Áp trần L0–L3 đo khoảng chênh ảo giác, bẫy <code>.sort()</code> JS trong cửa sổ trượt và danh mục công ty 3 tầng.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 7–8 · 0.2 Lab</span><span class="lz-t">Chia giờ &amp; Bộ quét lease</span><span class="lz-d">Chia giờ tuần theo ưu tiên (<code>w &times; gap</code>), cờ chặn <code>VETO-RISK</code> và dò tay log nhịp tim TaskHub lệch thứ tự.</span></div>
</div>

<p>Nhắc nhanh bằng hình bốn cấp trần bằng chứng (evidence ceiling) dùng xuyên suốt các câu kiểm toán:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">L3 · Mock độc lập (trần 5,0)</span><span class="lz-v">Buổi phỏng vấn thử có bấm giờ do người khác chấm kèm phiếu nhận xét cụ thể — mới mở khoá điểm trên 3,5.</span></div>
  <div class="lz-layer"><span class="lz-k">L2 · Hiện vật tự đo có giờ (trần 3,5)</span><span class="lz-v">Bằng chứng kiểm lại được: log coding bấm giờ xanh test biên, sơ đồ 45 phút có ước lượng, thẻ STAR sự cố thật hoặc tệp ghi âm tiếng Anh 2 phút.</span></div>
  <div class="lz-layer"><span class="lz-k">L1 · Tự làm không bấm giờ (trần 2,0)</span><span class="lz-v">Đã tự code trên IDE ở nhà không giới hạn giờ hoặc nhớ chuyện trong đầu — có nỗ lực thật nhưng chưa qua áp lực phòng thi.</span></div>
  <div class="lz-layer"><span class="lz-k">L0 · Chỉ là cảm giác (trần 1,0)</span><span class="lz-v">Mới xem video hay đọc lời giải thấy hiểu — bị khoá cứng ở tối đa 1,0/5 cho tới khi có hiện vật kiểm chứng.</span></div>
</div>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/interviewing-at-amazon" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Interviewing at Amazon (Trang chính thức)</span><span class="lc-sub">Tài liệu chính thức mô tả phỏng vấn có cấu trúc, đánh giá theo Leadership Principles và chuẩn tuyển dụng của Amazon.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How we hire (Trang chính thức)</span><span class="lc-sub">Trang chính thức giải thích thang chấm có cấu trúc, đánh giá độc lập, hội đồng xét duyệt và bước ghép đội tại Google.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Postmortem Culture (Trang chính thức)</span><span class="lc-sub">Chương sách chính thức miễn phí giải thích văn hoá postmortem không đổ lỗi và sửa quy trình thay vì trừng phạt cá nhân.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A candidate completes a 4-pillar independent interview loop (illustrative scale 1–4; pass rule: average >= 3.0 AND no pillar < 2.5): Coding = 4.0, System Design = 3.2, Communication = 3.0, Behavioral = 1.8 (blamed teammates for a failed deploy). The hiring manager urgently needs headcount and pushes to hire. Under a standardized big-tech process with a Bar Raiser or Hiring Committee, what is the expected outcome and why?|||Một ứng viên hoàn thành chuỗi 4 vòng phỏng vấn độc lập (thang giả định 1–4; luật qua: trung bình >= 3,0 VÀ không trụ cột nào < 2,5): Coding = 4,0; System Design = 3,2; Giao tiếp = 3,0; Behavioral = 1,8 (đổ lỗi cho đồng đội khi deploy hỏng). Trưởng nhóm đang thiếu người gấp và muốn nhận ngay. Theo quy trình chuẩn hoá có Bar Raiser hoặc Hiring Committee (hội đồng tuyển dụng độc lập), kết quả đúng là gì và vì sao?",
            "options": [
              "HIRE, because the arithmetic average is 3.00 and a perfect 4.0 Coding score outweighs Behavioral signals in software engineering roles|||NHẬN (HIRE), vì trung bình đạt đúng 3,00 và điểm Coding tuyệt đối 4,0 luôn kéo bù được cho tín hiệu Behavioral ở vị trí kỹ sư phần mềm",
              "HIRE, because the hiring manager owns the team budget and can override independent scorecards whenever project headcount is urgent|||NHẬN (HIRE), vì trưởng nhóm là người quản lý trực tiếp ngân sách đội và có quyền bỏ qua phiếu chấm độc lập khi dự án thiếu người gấp",
              "NO-HIRE, because Behavioral = 1.8 breaches the 2.5 floor and independent review stops an urgent team from lowering the shared bar|||KHÔNG NHẬN (NO-HIRE), vì Behavioral = 1,8 dính điểm liệt dưới 2,5 và hội đồng độc lập ngăn nhóm thiếu người tự hạ chuẩn chung",
              "Hold the Behavioral scorecard aside and add one extra Hard algorithm round so the committee can double-check coding speed first|||Tạm gác phiếu Behavioral sang một bên và thêm một vòng thuật toán mức Hard nữa để hội đồng kiểm chứng lại tốc độ code trước"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: standardized loops evaluate pillars independently and use a Bar Raiser or Hiring Committee specifically so a short-staffed manager cannot dilute the shared bar when a veto pillar (1.8 < 2.5) fails. A is the most tempting trap because the arithmetic average is 3.00, yet in big-tech scorecards one failing pillar is not averaged away by high coding scores.|||C đúng: vòng tuyển chuẩn hoá chấm độc lập từng trụ cột và dùng Bar Raiser hoặc Hội đồng tuyển dụng chính để ngăn trưởng nhóm thiếu người tự hạ chuẩn chung khi ứng viên dính điểm liệt (1,8 < 2,5). A là bẫy hấp dẫn nhất vì trung bình cộng vừa tròn 3,00, nhưng ở thang chấm big tech điểm code cao không kéo bù được cho một trụ cột hành vi dưới chuẩn."
          },
          {
            "question": "A 3rd-year university student preparing for OJT reads a forum post claiming 'Company X always asks 2 Hard DP problems, pays a fixed salary, and bans rejected applicants for 3 years' — and gets a DM from an unofficial email domain offering a paid 'guaranteed referral' plus an .exe 'coding test'. What is the right action based on Lesson 0.8?|||Một sinh viên năm 3 sắp đi OJT đọc bài diễn đàn khẳng định 'Hãng X luôn hỏi 2 bài DP mức Hard, lương cố định mức Y và cấm thi lại 3 năm' — đồng thời nhận tin nhắn từ tên miền lạ mời mua 'suất giới thiệu bao đậu' kèm tệp .exe gọi là 'bài test kỹ thuật'. Theo Bài 0.8, đâu là cách xử lý đúng?",
            "options": [
              "Drop the rumor and DM, verify rules only on official career portals, refuse paid referrals or untrusted .exe files, and climb from OJT|||Bỏ qua tin đồn và tin nhắn lạ, kiểm quy trình trên trang tuyển dụng chính thức, từ chối phí giới thiệu hay tệp .exe lạ, và đi từng bậc từ OJT",
              "Treat the forum's DP list and self-reported salary sites as official hiring policy, because company career sites only show high-level marketing text|||Coi danh sách đề DP trên diễn đàn và trang lương tự khai như quy định chính thức, vì trang tuyển dụng của công ty chỉ đăng giới thiệu chung chung",
              "Run the stranger's .exe file on your main laptop to check if the test is legitimate, and apply straight to mid-level big-tech roles for practice|||Chạy thử tệp .exe của người lạ trên máy chính để xem có phải đề thật không, đồng thời nộp thẳng vị trí mid-level ở big tech để đi thi lấy kinh nghiệm",
              "Pay for the guaranteed referral right away, because an internal referral lets candidates skip both the Online Assessment and the hiring committee|||Trả phí mua suất giới thiệu bao đậu ngay, vì có người giới thiệu nội bộ sẽ giúp ứng viên bỏ qua cả bài kiểm tra trực tuyến lẫn hội đồng tuyển dụng"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: hiring rules, student windows, and visa guidance must come only from official company portals or government sites; paid referrals and untrusted executables from unofficial domains are classic recruitment scams, and climbing step-by-step from OJT builds verifiable proof. B is the most tempting trap because forums and self-reported sites like levels.fyi feel concrete, but they are unofficial, often outdated, and never binding policy.|||A đúng: quy trình tuyển, chương trình sinh viên và thông tin visa chỉ lấy từ trang chính thức của hãng hoặc cổng chính phủ; thu phí giới thiệu và gửi tệp thực thi từ tên miền lạ là dấu hiệu lừa đảo kinh điển, còn leo từng bậc từ OJT tạo bằng chứng thật. B là bẫy hấp dẫn nhất vì bài diễn đàn và trang tự khai như levels.fyi nghe rất cụ thể, nhưng chúng không chính thức, dễ lỗi thời và không phải quy định của công ty."
          },
          {
            "question": "In a 40-minute live coding round on LabFlow room bookings (half-open intervals [start, end), so [9, 10] and [10, 11] do NOT conflict), a candidate codes silently for 20 minutes and writes: function hasConflict(arr) { arr.sort((a,b) => a[0]-b[0]); for (let i=1; i<arr.length; i++) if (arr[i][0] <= arr[i-1][1]) return true; return false; } then says 'Done!' without testing. Which diagnosis captures ALL major scorecard issues?|||Trong vòng coding trực tiếp 40 phút cho lịch đặt phòng LabFlow (quy ước nửa mở [start, end), nên [9, 10] và [10, 11] KHÔNG trùng), một ứng viên ngồi im suốt 20 phút rồi viết: function hasConflict(arr) { arr.sort((a,b) => a[0]-b[0]); for (let i=1; i<arr.length; i++) if (arr[i][0] <= arr[i-1][1]) return true; return false; } rồi nói 'Xong!' mà không test. Nhận định nào chỉ ra ĐỦ các lỗi lớn trên phiếu chấm?",
            "options": [
              "Only the <= bug affects the score; staying silent during coding and mutating arr in place are ignored whenever time complexity stays O(n log n)|||Chỉ lỗi <= ảnh hưởng tới điểm số; việc ngồi im suốt buổi và tự ý sửa mảng arr tại chỗ sẽ bị bỏ qua miễn độ phức tạp thời gian đạt O(n log n)",
              "Three hits at once: off-by-one bug (<= flags [9,10] & [10,11]), mutating caller input via arr.sort(), and no narration or self-tests ('insufficient signal')|||Dính liền ba lỗi: lệch biên (<= báo nhầm [9,10] với [10,11]), sửa mảng gốc của bên gọi bằng arr.sort(), và im lặng không tự test gây 'thiếu tín hiệu'",
              "The boundary condition is correct for half-open intervals; the only real flaw is omitting a secondary sort key (a[1] - b[1]) when start times tie|||Điều kiện biên đúng cho khoảng nửa mở; lỗi thực sự duy nhất là thiếu khoá sắp xếp phụ (a[1] - b[1]) khi hai lịch đặt phòng trùng giờ bắt đầu",
              "The main mistake is sorting at all instead of writing a nested O(n^2) loop, because pairwise comparison avoids extra memory and runs faster on 50,000 slots|||Sai lầm chính là đi sắp xếp thay vì viết hai vòng lặp lồng O(n^2), vì so từng cặp không tốn bộ nhớ phụ và chạy nhanh hơn trên 50.000 khung giờ"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: under half-open [start, end), overlap requires strict '<' (currStart < prevEnd), copying before sort ([...arr].sort(...)) protects caller data, and thinking aloud plus tracing edge cases gives the committee written evidence. A is the most tempting trap because students often believe only algorithmic correctness counts, whereas silence and skipping self-tests routinely trigger 'insufficient signal' rejections.|||B đúng: với quy ước nửa mở [start, end), trùng lịch đòi hỏi dấu nhỏ hơn chặt '<' (currStart < prevEnd), tạo bản sao trước khi sort ([...arr].sort(...)) tránh sửa dữ liệu gốc của bên gọi, và nghĩ thành tiếng kèm tự test ca biên cung cấp bằng chứng cho phiếu chấm. A là bẫy hấp dẫn nhất vì nhiều bạn tưởng chỉ đúng thuật toán là đủ, trong khi im lặng và bỏ qua bước tự test rất hay dẫn tới kết luận 'thiếu tín hiệu'."
          },
          {
            "question": "During university final exam week, your 8.0-hour/week prep schedule breaks down; meanwhile, in an English mock you forget the exact technical word 'reaper' and freeze for 40 seconds. According to Lesson 0.9, what is the best response?|||Vào tuần thi cuối kỳ ở trường, lịch luyện 8,0 giờ/tuần của bạn bị vỡ; đồng thời trong buổi luyện nói tiếng Anh, bạn quên mất từ chuyên ngành 'reaper' và đứng hình suốt 40 giây. Theo Bài 0.9, cách xử lý đúng nhất là gì?",
            "options": [
              "Pause all prep for a month until exams finish and cram 4 hours/day afterward; in English mocks, stay silent until you recall the exact technical term|||Tạm dừng toàn bộ việc luyện một tháng chờ thi xong rồi cày bù 4 giờ/ngày; còn khi nói tiếng Anh thì im lặng nghĩ kỹ cho tới khi nhớ đúng từ chuyên ngành",
              "Drop behavioral and English completely to put every remaining hour into algorithm drills, and keep a hidden AI tab open during timed practice for safety|||Bỏ hẳn behavioral và tiếng Anh để dồn hết giờ còn lại vào cày thuật toán, đồng thời mở sẵn một tab AI ẩn khi bấm giờ tự luyện cho yên tâm",
              "Skip the maintenance schedule and memorize a fictional high-traffic project story in English so the interviewer focuses on scale instead of vocabulary|||Bỏ qua lịch bảo trì và học thuộc một câu chuyện tiếng Anh bịa quy mô tải lớn để người phỏng vấn tập trung vào quy mô thay vì từ vựng bị quên",
              "Drop to maintenance gear (3.5h/week across all 4 pillars) to keep momentum, and in English buy 5–10s aloud then paraphrase simply ('process checking every 60s')|||Chuyển sang số bảo trì (3,5 giờ/tuần đều cả 4 trụ cột) để giữ đà, còn tiếng Anh thì mua 5–10 giây rồi tả đơn giản ('tiến trình quét mỗi 60 giây')"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: Lesson 0.9's simulation shows that an 8h steady week with a planned 3.5h maintenance gear (1 in 4 weeks) still compounds to 181h in 6 months without burnout, while buying 5–10 seconds honestly and paraphrasing plain functions keeps English flowing under cognitive load. A is the most tempting trap because 'rest now, cram 4 hours/day later' feels heroic, yet heroic schedules usually collapse in week two and long silence reads like getting stuck.|||D đúng: mô phỏng ở Bài 0.9 cho thấy lịch 8 giờ tuần thường kèm số bảo trì 3,5 giờ (1/4 số tuần) vẫn tích được 181 giờ sau 6 tháng mà không gãy nhịp, còn mua 5–10 giây trung thực rồi diễn đạt chức năng bằng từ đơn giản giúp giữ mạch tiếng Anh dưới áp lực. A là bẫy hấp dẫn nhất vì kiểu 'nghỉ hẳn rồi cày bù 4 giờ/ngày' nghe rất quyết tâm nhưng thường sập ngay tuần thứ hai, còn im lặng kéo dài khiến người nghe tưởng bạn đứng hình không có hướng."
          },
          {
            "question": "Using Lesson 0.1's audit rule s_eff = min(s_feel, cap(ev)) (ceilings: L0 = 1.0, L1 = 2.0, L2 = 3.5, L3 = 5.0), a student rates System Design 3.5/5 after watching videos and understanding them (L0), and rates Coding 4.0/5 after solving 20 problems untimed at home without an edge-case harness (L1). What are their effective scores and why?|||Áp quy tắc kiểm toán ở Bài 0.1 s_eff = min(s_feel, cap(ev)) (trần: L0 = 1,0; L1 = 2,0; L2 = 3,5; L3 = 5,0), một sinh viên tự chấm System Design 3,5/5 sau khi xem video thấy hiểu (L0), và chấm Coding 4,0/5 sau khi tự giải 20 bài ở nhà không bấm giờ, không viết bộ test biên (L1). Điểm thực tế (effective score) là bao nhiêu và vì sao?",
            "options": [
              "Design = 1.0 and Coding = 2.0, because passive watching (L0) and untimed IDE practice (L1) stay capped to expose the illusion gap|||Design = 1,0 và Coding = 2,0, vì hiểu thụ động khi xem video (L0) và code không bấm giờ (L1) bị khoá trần để lộ khoảng chênh ảo giác",
              "Design = 2.25 and Coding = 3.0, because the audit averages gut feeling with the evidence ceiling to credit early self-study effort|||Design = 2,25 và Coding = 3,0, vì quy tắc kiểm toán lấy trung bình giữa cảm giác và trần bằng chứng để ghi nhận công sức tự học",
              "Design = 1.0 and Coding = 3.5, because finishing 20 solo problems on your local IDE automatically qualifies as L2 timed proof|||Design = 1,0 và Coding = 3,5, vì tự giải xong 20 bài độc lập trên IDE máy cá nhân mặc nhiên được tính là bằng chứng cấp L2",
              "Design = 3.5 and Coding = 4.0, because evidence ceilings apply only to behavioral stories and English speaking, not technical rounds|||Design = 3,5 và Coding = 4,0, vì trần bằng chứng chỉ dùng để kiểm câu chuyện behavioral và tiếng Anh, không áp cho vòng kỹ thuật"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: min(3.5, 1.0) = 1.0 and min(4.0, 2.0) = 2.0; passive recall and untimed IDE practice routinely inflate self-ratings (illusion of competence), and only timed verifiable artifacts unlock L2 (up to 3.5). C is the most tempting trap because 20 solo problems feels like solid work, yet without a timer and self-written edge-case tests it remains L1 (cap 2.0).|||A đúng: min(3,5; 1,0) = 1,0 và min(4,0; 2,0) = 2,0; trí nhớ nhận dạng thụ động và code không bấm giờ luôn thổi phồng điểm tự chấm (ảo giác năng lực), và chỉ hiện vật tự đo có bấm giờ mới mở khoá cấp L2 (tối đa 3,5). C là bẫy hấp dẫn nhất vì tự giải 20 bài nghe có vẻ nhiều, nhưng khi chưa qua đồng hồ bấm giờ và bộ test biên thì vẫn chỉ là cấp L1 (trần 2,0)."
          },
          {
            "question": "In Lesson 0.1's 15-minute diagnostic (maxRequestsInWindow(timestamps, windowSec)), a Node.js learner writes const ordered = [...timestamps].sort(); (no comparator), sees [10, 70] pass with windowSec = 60, and then plans to apply immediately to 10 global big-tech firms 'to practice' despite having VETO-RISK gaps in Coding and English. What are the two mistakes?|||Trong bài chẩn đoán 15 phút của Bài 0.1 (maxRequestsInWindow(timestamps, windowSec)), một bạn dùng Node.js viết const ordered = [...timestamps].sort(); (không truyền hàm so sánh), thấy ca [10, 70] với windowSec = 60 chạy đúng, rồi định nộp rải ngay 10 hãng big tech toàn cầu 'để đi thi cho quen' dù Coding và Tiếng Anh còn cờ VETO-RISK. Hai sai lầm ở đây là gì?",
            "options": [
              "Default JS .sort() fails only when timestamps are negative; and applying early to 10 big-tech firms is smart because failing a loop has zero downside|||Hàm .sort() mặc định của JS chỉ sai khi mốc thời gian âm; còn nộp sớm 10 hãng big tech là hợp lý vì trượt vòng phỏng vấn không có hệ quả nào",
              "Copying with [...timestamps] pushes memory usage to O(n^2); and they should bet solely on one dream company instead of building a three-tier list|||Sao chép bằng [...timestamps] làm bộ nhớ phình thành O(n^2); và thay vì danh mục ba tầng, họ nên dồn hết cơ hội vào duy nhất một công ty mơ ước",
              "Default JS .sort() sorts as strings ('100' before '20'), breaking multi-digit order; and applying too early risks cooldowns instead of anchoring Tier 1 first|||Hàm .sort() mặc định sắp theo chuỗi ('100' trước '20'), làm gãy số nhiều chữ số; còn nộp quá sớm dễ vướng cooldown thay vì chốt Bậc 1 trước",
              "Sliding windows should never sort input timestamps at all; and they should offset VETO-RISK gaps by putting all weekly hours into their strongest axis|||Cửa sổ trượt tuyệt đối không được sắp xếp mốc thời gian đầu vào; và họ nên bù cờ VETO-RISK bằng cách dồn toàn bộ giờ tuần vào trục mạnh nhất"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: without (a, b) => a - b, JS .sort() compares elements as strings ('100' < '20'), which accidentally passes two-digit [10, 70] but fails on [100, 20]; and applying before closing VETO-RISK gaps burns valuable applications into cooldown periods instead of using the three-tier portfolio (Anchor · Stretch · Long-term). A is the most tempting trap because [10, 70] passes cleanly and many beginners assume big-tech loops are free mock interviews.|||C đúng: thiếu (a, b) => a - b, hàm .sort() của JS so phần tử như chuỗi ('100' < '20'), nên vô tình qua được ca hai chữ số [10, 70] nhưng gãy ngay trên [100, 20]; còn nộp đơn trước khi đóng các vòng VETO-RISK dễ tự đốt cơ hội vào thời gian chờ nộp lại thay vì dùng danh mục ba tầng (Chắc tay · Vươn tới · Dài hạn). A là bẫy hấp dẫn nhất vì ca [10, 70] chạy xanh và nhiều người mới tưởng đi thi thật ở big tech là buổi mock miễn phí."
          },
          {
            "question": "In Lab 0's NumPy audit (illustrative Tier 2 target), your five loops produce priorities P_i = w_i * gap_i: coding = 0.45 (gap 1.5, VETO-RISK), design = 0.30 (gap 1.5), english = 0.30 (gap 2.0, VETO-RISK), behavioral = 0.15 (gap 1.0, VETO-RISK), and domain = 0.00 (gap 0.0, meets target). Total priority = 1.20 and steady weekly budget = 8.0 hours. How many hours/week go to coding, and what is the readiness decision?|||Trong bộ kiểm toán NumPy của Lab 0 (mục tiêu Bậc 2 giả định), năm vòng cho điểm ưu tiên P_i = w_i * gap_i gồm: coding = 0,45 (gap 1,5, VETO-RISK), design = 0,30 (gap 1,5), english = 0,30 (gap 2,0, VETO-RISK), behavioral = 0,15 (gap 1,0, VETO-RISK), và domain = 0,00 (gap 0,0, đã đạt ngưỡng). Tổng ưu tiên = 1,20 và quỹ tuần thường = 8,0 giờ. Coding nhận bao nhiêu giờ/tuần và quyết định sẵn sàng là gì?",
            "options": [
              "1.60 hours/week (split evenly across all 5 loops), and READY TO APPLY because your domain score already clears the Tier 2 bar|||1,60 giờ/tuần (chia đều cho cả 5 vòng), và READY TO APPLY vì điểm chuyên ngành của bạn đã vượt qua ngưỡng Bậc 2",
              "3.00 hours/week (8.0 * 0.45 / 1.20), 0.00 growth hours for domain, and HOLD — FIX VETO-RISK FIRST while 3 critical gaps >= 1.0|||3,00 giờ/tuần (8,0 * 0,45 / 1,20), 0,00 giờ tăng trưởng cho domain, và HOLD — FIX VETO-RISK FIRST khi 3 trục chặn hụt >= 1,0",
              "4.00 hours/week to coding and 2.00 hours/week to domain, because investing further in your strongest track offsets weak English|||4,00 giờ/tuần cho coding và 2,00 giờ/tuần cho domain, vì đào sâu thêm thế mạnh sẽ giúp che bớt điểm yếu tiếng Anh",
              "2.00 hours/week to coding, and READY TO APPLY immediately once overall weighted evidence readiness crosses the 60% mark|||2,00 giờ/tuần cho coding, và READY TO APPLY ngay lập tức khi độ sẵn sàng tổng có bằng chứng vượt qua mốc 60%"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: proportional allocation gives 8.0 * (0.45 / 1.20) = 3.00 hours/week to coding, 0.00 growth hours to domain (already at target), and holds applications until the three VETO-RISK loops (coding, behavioral, english with gap >= 1.0) are closed. D is the most tempting trap because crossing 60% overall readiness looks encouraging, yet applying while veto pillars sit 1.0–2.0 points below target is the exact reason strong builders fail loops.|||B đúng: chia theo tỉ lệ ưu tiên cho coding 8,0 * (0,45 / 1,20) = 3,00 giờ/tuần, 0,00 giờ tăng trưởng cho domain (đã đạt ngưỡng), và giữ quyết định tạm hoãn cho tới khi đóng ba vòng VETO-RISK (coding, behavioral, english hụt >= 1,0). D là bẫy hấp dẫn nhất vì thấy độ sẵn sàng tổng vượt 60% nghe có vẻ khả quan, nhưng nộp đơn khi ba trụ cột chặn cửa còn hụt 1,0–2,0 điểm chính là lý do người làm tốt vẫn trượt vòng."
          },
          {
            "question": "In Lab 0's TaskHub lease scanner (lease_ttl_sec = 60, scan_time_sec = 1000), an unsorted event log with clock skew arrives: [('task-a', 980), ('task-a', 900), ('task-b', 940), ('task-c', 900), ('task-c', 1050), ('task-d', 1020)]. Rules: ignore timestamps > scan_time_sec; keep each task's latest valid heartbeat; expire strictly when scan_time_sec - last_ts > lease_ttl_sec. What sorted list must find_expired_leases return?|||Trong bộ quét lease TaskHub ở Lab 0 (lease_ttl_sec = 60, scan_time_sec = 1000), một log sự kiện lệch thứ tự kèm lệch đồng hồ đổ vào: [('task-a', 980), ('task-a', 900), ('task-b', 940), ('task-c', 900), ('task-c', 1050), ('task-d', 1020)]. Quy tắc: bỏ qua mốc > scan_time_sec; giữ nhịp tim hợp lệ lớn nhất của mỗi task; chỉ hết hạn khi scan_time_sec - last_ts > lease_ttl_sec (lớn hơn chặt). Hàm find_expired_leases phải trả về danh sách đã sắp xếp nào?",
            "options": [
              "['task-a', 'task-b', 'task-c'], because task-a's last array entry is 900 and task-b sits at elapsed 60 seconds|||['task-a', 'task-b', 'task-c'], vì phần tử đứng cuối của task-a là 900 còn task-b đã trôi qua đúng 60 giây",
              "['task-c', 'task-d'], because future timestamps 1050 and 1020 signal agent clock errors and must both expire|||['task-c', 'task-d'], vì hai mốc tương lai 1050 và 1020 báo lỗi đồng hồ agent nên cả hai đều bị tính hết hạn",
              "['task-b', 'task-c'], because task-b has elapsed exactly 60 seconds and expires right on the TTL boundary|||['task-b', 'task-c'], vì task-b đã trôi qua đúng 60 giây nên lập tức hết hạn ngay tại mép biên TTL",
              "['task-c'], because task-a keeps max 980, task-b at elapsed 60 is not > 60, and task-d has no valid <= 1000 log|||['task-c'], vì task-a giữ max 980, task-b trễ 60 không > 60, và task-d không có bản ghi hợp lệ <= 1000"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: taking max over valid timestamps (<= 1000) gives task-a -> 980 (20s, alive), task-b -> 940 (60s, not strictly > 60, alive), task-c -> 900 (100s > 60, expired; 1050 ignored), and task-d has no valid entry <= 1000 (ignored). C is the most tempting trap because many candidates slip on >= vs > at the exact boundary 1000 - 940 === 60 — the exact off-by-one bug from Lab 0's starter code.|||D đúng: lấy max trên các mốc hợp lệ (<= 1000) cho task-a -> 980 (trễ 20 giây, sống), task-b -> 940 (trễ 60 giây, không lớn hơn chặt 60, sống), task-c -> 900 (trễ 100 > 60, hết hạn; mốc 1050 bị bỏ qua), và task-d không có bản ghi hợp lệ <= 1000 (bỏ qua). C là bẫy hấp dẫn nhất vì rất nhiều ứng viên trượt dấu >= so với > ngay mép 1000 - 940 === 60 — đúng lỗi lệch biên trong mã khởi đầu của Lab 0."
          }
        ]
      },
    },
  ],
};
