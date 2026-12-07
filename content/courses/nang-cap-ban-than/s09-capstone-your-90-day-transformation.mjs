/**
 * nang-cap-ban-than — Chapter 9 — Capstone: your 90-day transformation / Chương 9 — Dự án cuối khoá: 90 ngày thay đổi
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-nang-cap-ban-than/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-07T08:28. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 9 — Capstone: your 90-day transformation|||Chương 9 — Dự án cuối khoá: 90 ngày thay đổi",
  description: "Gộp mọi kỹ thuật thành một kế hoạch 90 ngày của riêng bạn, đo mỗi tuần, bảo vệ kết quả.",
  lessons: [
    {
      title: "9.1 — Design your 90-day plan: goals, baseline, weekly rubric|||9.1 — Thiết kế kế hoạch 90 ngày: mục tiêu, điểm xuất phát, rubric tuần",
      slug: "ncbt-9-1-thiet-ke",
      type: "LESSON",
      isFreePreview: true,
      description: "Gộp mọi kỹ thuật đã học thành một bản thiết kế 90 ngày gọn gàng: chốt điểm xuất phát và 2–3 mảng ưu tiên từ bài 0.1, viết mục tiêu hành vi đo được, chia lịch 45 phút/ngày kèm bản sàn ngày mệt, dựng rubric tuần 0–4 điểm và khoá lịch check-in với người đồng hành.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.1 · Capstone: your 90-day transformation</span>
<h2>Design one 90-day system you can actually live with: 2–3 priorities, measurable behaviors, 45 minutes a day, and a 0–4 weekly rubric</h2>
<p class="lead">You have reached the final chapter of this course — where every tool from Chapters 0 to 8 stops being separate notes and becomes one concrete <strong>90-day transformation plan</strong> built around your real university or OJT timetable. In this lesson, you will freeze an honest Day-1 baseline and narrow your focus to <strong>2–3 priority areas</strong> from <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-0-1-tu-danh-gia">Lesson 0.1</a>, turn vague wishes into camera-verifiable behavioral goals, fit them cleanly inside a <strong>45-minute daily budget</strong> (with a 10-minute tired-day floor), design a <strong>0–4 weekly rubric</strong> per area, and lock in your accountability partner and 13-week check-in rhythm.</p>

<div class="note-ct">
  <p><strong>How Chapter 9 works together (so you stay focused on today's step):</strong> Lesson 9.1 is your <strong>blueprint day</strong> — you design and lock the plan on one clear page. <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-2-check-in">Lesson 9.2</a> teaches how to run the 15-minute Sunday review and adjust difficulty without quitting; <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-3-vuot-tuong">Lesson 9.3</a> gives you the Week 3–6 relapse and restart playbook (midterms, illness, trips home); and <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-4-tong-ket">Lesson 9.4</a> guides your Day-90 re-measurement, before/after recording comparison, and 3-minute reflection video.</p>
</div>

<h3>🧭 Why this matters</h3>
<p>Picture a pattern that happens to almost every introverted IT student right after finishing a self-improvement course. You now understand dozens of real techniques: tiny habits, if–then cues, the procrastination equation, CBT thought records, exposure ladders, DESC scripts, open questions, repeating friend groups, proactive OJT updates, and (if you took Chapter 8) Hanoi speech drills. Because every tool makes sense on paper, you feel an urge to schedule <em>all seven areas at once</em> starting Monday morning: study two hours every night, speak in every class, join two clubs, practice your voice for 30 minutes, and wake up at 06:00.</p>
<p>Three predictable failures usually cause a plan to collapse very early when it is designed on enthusiasm instead of architecture:</p>
<ul>
  <li><strong>Scope explosion kills the whole system:</strong> When you try to overhaul seven areas at once, one tough lab deadline or group-project crunch knocks over four habits on the same evening — and the "all-or-nothing" feeling convinces you the entire plan failed.</li>
  <li><strong>Vague goals leave nothing to measure:</strong> Writing <em>"be more confident"</em> or <em>"stop procrastinating"</em> gives your brain zero instructions at 19:30 and forces you to judge your week by passing mood instead of observable facts.</li>
  <li><strong>Distant Day-90 targets lose pull by Week 2:</strong> Without a weekly score and a calm person expecting a short update on Sunday night, Day 90 feels infinitely far away — so scrolling "just twenty minutes" tonight always wins over tomorrow's plan.</li>
</ul>
<p>Think of this lesson like moving from reading framework docs to writing a clean <strong>1-page system design spec</strong> before Sprint 1. A real engineering spec does not try to build ten microservices in week one; it picks 2–3 critical bottlenecks, defines measurable acceptance criteria, sets a realistic daily compute budget, and wires up a weekly dashboard. By the end of this lesson, you will have your complete <strong>1-page 90-day Capstone Blueprint</strong> ready to run tomorrow morning — no motivational hype required.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Hype plan · 1</span><span class="lz-t">Chase all 7 areas vaguely</span><span class="lz-d">"Be confident, study 2h/day, speak daily, make friends" — massive scope with no daily cues or floor.</span></div>
  <div class="lz-step"><span class="lz-k">Hype plan · 2</span><span class="lz-t">One hard week breaks everything</span><span class="lz-d">Midterms hit → miss 3 days → judge week by guilt → abandon the entire notebook by Week 3.</span></div>
  <div class="lz-step"><span class="lz-k">90-day design · 1</span><span class="lz-t">Lock 2–3 areas + 45 min/day</span><span class="lz-d">Freeze Day-1 baseline, write camera-verifiable weekly targets, and pre-set a 10-min tired-day floor.</span></div>
  <div class="lz-step"><span class="lz-k">90-day design · 2</span><span class="lz-t">0–4 rubric + Sunday check-in</span><span class="lz-d">Score real behaviors every Sunday at 20:30 with a calm partner — steady gains compound across 13 weeks.</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 5 · Check-in rhythm</span><span class="lz-v">One calm accountability partner (starting at Tier 0 solo if needed) + fixed Sunday 20:30 3-line report across 13 weeks.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Weekly 0–4 rubric</span><span class="lz-v">Clear behavioral anchors for 0, 1, 2, 3, and 4 points per priority area so Sunday scoring reads data, never mood.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · 45-min daily clock</span><span class="lz-v">Fixed daily time blocks anchored to real cues + a 10-minute tired-day floor so busy weeks never snap the streak.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Behavioral goals</span><span class="lz-v">Observable weekly actions + Day 30 / 60 / 90 milestones + WOOP obstacles and if–then plans.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 1 · Baseline &amp; 2–3 priorities</span><span class="lz-v">Frozen Day-1 scores from Lesson 0.1 + 2 core priorities (max 3 with 1 light track); all other areas parked guilt-free.</span></div>
</div>

<h3>🎯 Picking 2–3 priority areas and freezing your Day-1 baseline</h3>
<p><strong>(a) What it is and its evidence level.</strong> Designing a 90-day plan starts with two deliberate choices: (1) <strong>freezing your Day-1 baseline</strong> (your 7-area 0–10 scorecard, real-week behavioral numbers, and baseline voice clip from <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-0-1-tu-danh-gia">Lesson 0.1</a> and <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-0-2-bo-do-nghe">Lesson 0.2</a> — refreshed today if several weeks have passed since you started the course), and (2) selecting <strong>exactly 2 core priority areas — or at most 3 if the third is a light support/maintenance track</strong> — while consciously parking the remaining 4–5 areas for your next 90-day cycle. Why a <strong>90-day horizon</strong> (~13 weeks) instead of a "21-day challenge"? Empirical habit research by <strong>Lally et al. (2010)</strong> (<em>European Journal of Social Psychology</em>, 96 participants — <strong>evidence level: moderate</strong>, single study with wide range) found that everyday behaviors take a <strong>median of about 66 days</strong> (ranging from 18 to 254 days) to become automatic, and that missing a single day does not ruin habit formation — confirming that the popular "21 days" claim is a myth. Note honestly: capping your plan at <strong>2–3 priority areas</strong> and using a <strong>90-day</strong> window are <strong>practical starting suggestions of this course (adjust after 1–2 weeks)</strong>, not fixed clinical parameters.</p>

<p><strong>(b) Why narrowing to 2–3 areas works (everyday analogy).</strong> Imagine a developer facing seven slow endpoints on a server with limited CPU. Trying to rewrite all seven simultaneously means half-finished branches, messy conflicts, and zero merged fixes. Picking the <strong>two bottlenecks causing the most stress</strong> (for example, Procrastination control so you pass a retaken coding course, plus Speaking up so you stop staying silent in SWP391 meetings) lets your daily 45-minute budget actually move the needle. Parking the other areas does <em>not</em> mean giving up on them — it means putting them cleanly in your "Next 90-Day Backlog" (<a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-4-tong-ket">Lesson 9.4</a>) so they stop nagging at you every night.</p>

<p><strong>(c) Step-by-step: how to freeze your baseline and pick your 2–3 priorities:</strong></p>
<ol>
  <li><strong>Pull out your Lesson 0.1 scorecard (or take 5 minutes to refresh it today):</strong> Write down your current 0–10 behavioral score for all seven areas (1. Discipline, 2. Procrastination control, 3. Confidence, 4. Speaking up, 5. Conversation &amp; connection, 6. Voice &amp; clear speech, 7. Initiative), plus your current real-week numbers (focused study hours, speaking reps, real chats) and your dated Day-1 voice file name (<code>YYYY-MM-DD_d01_baseline</code>).</li>
  <li><strong>Pick Priority 1 — your "foundation bottleneck" (usually from Chapters 1–2 or your biggest semester pain):</strong> Ask: <em>"Which ONE area, if it improved by just 2 points over 90 days, would remove the most stress from my actual semester or OJT right now?"</em> (Common picks: Discipline or Procrastination control if you cram or are retaking a course; Initiative if you are already starting OJT.)</li>
  <li><strong>Pick Priority 2 — your "social or communication bottleneck" (from Chapters 3–7):</strong> Pair your study/habit focus with ONE outward-facing skill (for example, Speaking up, Confidence / Exposure ladder, Conversation &amp; repeating friend group, or Initiative). Pairing one private habit + one social skill works smoothly because they do not compete for the same 20-minute desk slot.</li>
  <li><strong>Decide honestly whether to add an optional Priority 3 (light track only):</strong> Add a third area <em>only</em> if: (a) you already have a steady base in one of your first two areas, OR (b) Priority 3 is a <strong>light, low-friction track</strong> such as 10–15 minutes of Hanoi voice maintenance 3 days/week (<a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-8-7-ke-hoach-30-ngay">Lesson 8.7</a>) or 1 recurring weekly club session (<a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-6-2-noi-gap-lap-lai">Lesson 6.2</a>). If you are juggling heavy coursework or retaking 2+ subjects, <strong>stick to 2 priorities only</strong> — two finished priorities beat three abandoned ones.</li>
  <li><strong>Explicitly write down your "Parked for Next 90 Days" list:</strong> Put the remaining 4–5 areas on a short parked line so you do not feel guilty for ignoring them during these 13 weeks.</li>
</ol>

<p><strong>(d) Filled-in example — Minh's Day-1 Frozen Baseline &amp; Priority Selection Card:</strong> Meet <strong>Minh (fictional example)</strong>, an introverted third-year IT student studying in Hanoi (originally from a Central province), taking a SWP391 group project this semester and preparing for OJT next term. Notice how Minh picks <strong>2 core priorities + 1 light track</strong> and parks the other four areas cleanly:</p>

<pre><code class="language-text">DAY-1 FROZEN BASELINE &amp; PRIORITY SELECTION — MINH (FICTIONAL EXAMPLE, YEAR 3 IT)
Plan window: 90 days (13 weeks: Weeks 1-13) | Capstone track: SWP391 + OJT readiness

1. FROZEN BASELINE SNAPSHOT (from Lesson 0.1, refreshed today for Day-90 comparison)
   - 1. Discipline:              4/10  (Studies 3 evenings/wk; sleeps ~01:00 on lab nights)
   - 2. Procrastination control: 3/10  (Starts hard coding labs 1 day before deadline)
   - 3. Confidence:              4/10  (Fine with 1 close friend; tense speaking in meetings)
   - 4. Speaking up:             3/10  (1 chat message in 2 wks; 0 times spoken aloud in class)
   - 5. Conversation:            5/10  (Chats with 2 roommates; rarely initiates with classmates)
   - 6. Voice &amp; clear speech:    5/10  (Finished Ch 8 drills; tones slip slightly when fast)
   - 7. Initiative:              4/10  (Does assigned Jira tickets; waits to be asked)
   - Total baseline:            28/70
   - Real-week numbers:         6.0 h focused study | 1 speaking rep (Tier 1) | 3 chats
   - Frozen voice file:         2026-12-07_d01_baseline.m4a (saved in 00-milestones/)

2. CHOSEN 90-DAY PRIORITIES (2 core + 1 light track — max 3)
   - Priority 1 (Core):  Procrastination control (Ch 2) -&gt; Stop 23:59 cramming on SWP391 &amp; core lab.
   - Priority 2 (Core):  Speaking up (Ch 4)             -&gt; Ask questions &amp; voice bugs calmly in meetings.
   - Priority 3 (Light): Voice clarity / Hanoi mode (Ch 8) -&gt; 3 light 15-min sessions/wk to hold clarity.

3. DELIBERATELY PARKED FOR NEXT 90-DAY CYCLE (guilt-free!)
   - Discipline (supported indirectly by P1), Confidence (supported by P2 reps),
     Conversation &amp; Initiative (scheduled for Cycle 2 once P1 &amp; P2 run smoothly).</code></pre>

<p><strong>(e) What if all 7 of your scores are 2–3/10 and everything feels urgent?</strong> When every area feels low, trying to fix all seven is the fastest way to stay stuck at 2/10 everywhere. Pick the <strong>two highest-leverage bottlenecks that unlock the rest</strong>: almost always <strong>Procrastination control or Discipline</strong> (so your grades and sleep stabilize first) plus <strong>ONE small social/voice skill</strong> (so you stop isolating yourself). Also keep one clear safety rule in mind: if you feel low, exhausted, or lose interest most of the day, nearly every day, for <strong>more than two weeks</strong>, seek professional support (through a doctor, medical facility, or your campus Student Affairs office to ask about available counseling channels) — <strong>even if you can still write a plan or attend class</strong>. If you ever have thoughts of self-harm, seek help <strong>IMMEDIATELY</strong> by calling <strong>115</strong> or going to the nearest medical facility, and contact someone you trust. You can also read <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-3-5-khi-nao-can-giup">Lesson 3.5 — When to get real help</a> calmly for practical next steps.</p>

<h3>📐 Turning wishes into measurable behavioral goals</h3>
<p><strong>(a) What it is and its evidence level.</strong> A <strong>measurable behavioral goal</strong> translates a fuzzy internal wish (<em>"be braver"</em>, <em>"study better"</em>) into three concrete elements: (1) an <strong>observable weekly behavior</strong> a camera could count (what, how often, how long, including a smaller starter rung for shy days), (2) three progressive <strong>Day 30 / Day 60 / Day 90 milestones</strong>, and (3) a paired <strong>implementation intention</strong> plus <strong>WOOP obstacle plan</strong>. Let us keep each scientific foundation and its evidence level strictly separate:</p>
<ul>
  <li><strong>Implementation intentions (<em>if–then action cues</em> — strong evidence):</strong> <strong>Peter Gollwitzer (1999)</strong> and the meta-analysis by <strong>Gollwitzer &amp; Sheeran (2006)</strong> (94 independent tests, medium-to-large effect, <em>d</em> ≈ 0.65, on goal attainment) show that specifying <em>When [situation/time/place], I will [action]</em> significantly bridges the gap between intending and acting.</li>
  <li><strong>WOOP / MCII (Mental Contrasting with Implementation Intentions — moderate research-backed framework, stated qualitatively):</strong> Developed by <strong>Gabriele Oettingen</strong> (<strong>Wish – Outcome – Obstacle – Plan</strong>), this method pairs envisioning your realistic goal with naming the <em>main internal or external obstacle</em> before writing an if–then plan.</li>
  <li><strong>Coping planning for obstacles (separate stream — supported mainly in health behaviors, used here as practical guidance):</strong> Writing <em>"If obstacle X occurs, I will run backup Y"</em> (<strong>Sniehotta, Scholz &amp; Schwarzer, 2005</strong>) is a separate research line from Gollwitzer &amp; Sheeran (2006), studied primarily in health behaviors like exercise and adapted here as practical student coaching.</li>
  <li><strong>Temporal Motivation Theory (Piers Steel, 2007; Steel &amp; König, 2006 — practical extrapolation from theory):</strong> The model writes <code>Motivation = (Expectancy × Value) / (1 + Impulsiveness × Delay)</code>. Take a concrete student example — fixing a tough backend lab: <strong>Expectancy</strong> is how strongly you believe you can actually succeed (breaking a huge bug into one 25-min subtask raises Expectancy); <strong>Value</strong> is how worthwhile the outcome feels (passing a retaken course); <strong>Impulsiveness</strong> is how easily nearby temptations pull you away (a phone sitting on your desk); and <strong>Delay</strong> is how far off the reward or deadline feels (Day 90 feels three months away, while Sunday's score is just days away). The theory suggests that bringing milestones closer (such as weekly scores and Day 30/60/90 checkpoints) may help reduce perceived delay — note that this is a <strong>practical extrapolation from the theory</strong>, not a direct experimental proof of 30/60/90 milestones.</li>
  <li><strong>Planning fallacy (Kahneman &amp; Tversky, 1979; Buehler, Griffin &amp; Ross, 1994 — strong evidence):</strong> Research shows students routinely underestimate how long work takes and overestimate how much they can sustain — so your first-month behavioral goal should look slightly "too easy" on paper.</li>
</ul>

<p><strong>(b) Why behavioral goals beat outcome wishes (everyday analogy).</strong> Telling yourself <em>"I want to be confident in 90 days"</em> is like telling a compiler <em>"make this app fast."</em> There is no executable instruction and no unit test! Writing <em>"Every week, prepare 1 specific question before class/meeting and deliver at least 2 reps (Weeks 1–4: Tier 1 ask seatmate or post clearly in group chat; Weeks 5–13: Tier 2 ask aloud in class/meeting)"</em> gives you an exact action to execute and an unambiguous pass/fail test — even on days your stomach feels nervous.</p>

<table>
  <thead>
    <tr>
      <th>Area (Lesson 0.1)</th>
      <th>Vague wish (unmeasurable)</th>
      <th>Observable weekly behavioral goal (starter rung → target rung)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Discipline</strong></td>
      <td>"Be more disciplined and sleep early."</td>
      <td>Complete 25-min study block at fixed desk cue 5 days/wk (floor: 5–8 min) + lights out before 23:30 at least 5 nights/wk.</td>
    </tr>
    <tr>
      <td><strong>2. Procrastination control</strong></td>
      <td>"Stop procrastinating on coding labs."</td>
      <td>Start the hardest task for 1 focused 25-min Pomodoro at 19:30 at least 5 days/wk (floor: 5–8 min) and begin every lab &gt;= 4 days before deadline.</td>
    </tr>
    <tr>
      <td><strong>3. Confidence</strong></td>
      <td>"Stop being shy and nervous."</td>
      <td>Complete 2 exposure-ladder reps/wk (dropping 1 safety habit like back-row hiding) + log 1 CBT thought record or daily small win 5 days/wk.</td>
    </tr>
    <tr>
      <td><strong>4. Speaking up</strong></td>
      <td>"Dare to speak more in class."</td>
      <td>Deliver &gt;= 2 reps/wk: <em>Starter rung (W1–W4)</em> = write question &amp; ask seatmate or post clear point in group chat; <em>Target rung (W5–W13)</em> = speak aloud in class/meeting or use 1 DESC script.</td>
    </tr>
    <tr>
      <td><strong>5. Conversation &amp; connection</strong></td>
      <td>"Make lots of friends."</td>
      <td>Attend 1 repeating weekly club/study group + initiate 2 real chats (&gt;= 3 turns each) using 1 context opener &amp; 1 follow-up question/wk.</td>
    </tr>
    <tr>
      <td><strong>6. Voice &amp; clear speech</strong></td>
      <td>"Speak perfect Hanoi accent."</td>
      <td>Run 3 × 15-min shadowing/drill sessions/wk + record 1 dated clip/wk + use 1 calm real-life Hanoi sentence/day (protecting written spelling).</td>
    </tr>
    <tr>
      <td><strong>7. Initiative</strong></td>
      <td>"Be more proactive at OJT."</td>
      <td>Send 1 proactive progress update before being asked + apply "I noticed, I suggest, I can" once/wk (or ask 1 well-prepared question after 15–30 min self-search).</td>
    </tr>
  </tbody>
</table>

<p><strong>(c) Step-by-step: write your 2–3 behavioral goals in 10 minutes:</strong></p>
<ol>
  <li><strong>Apply the "Camera Test":</strong> Could a silent video camera watching your week verify whether you did the action without asking how you felt? If the goal contains words like <em>"feel confident"</em>, <em>"try harder"</em>, or <em>"be active"</em>, rewrite it into counts, minutes, or artifacts.</li>
  <li><strong>Build in a smaller starter rung for any social/speaking goal:</strong> Never jump straight from zero to raising your hand in front of 40 classmates on Week 1. Define Weeks 1–4 around a low-stakes starter step (writing a question on paper, asking a seatmate 1-on-1, messaging the group chat clearly) and graduate to speaking aloud in Weeks 5–13 once your nerves settle.</li>
  <li><strong>Set realistic Day 30 / Day 60 / Day 90 milestones:</strong> Think of Day 30 as <em>"rhythm installed at starter level"</em>, Day 60 as <em>"stepped up one notch and survived a busy exam/deadline week"</em>, and Day 90 as <em>"steady habit + visible jump on your 0–10 scorecard and recordings."</em></li>
  <li><strong>Run all 4 steps of WOOP for each priority:</strong> First, write your <strong>W (Wish)</strong> in one line (what you want to achieve in these 90 days) and your <strong>O (Outcome)</strong> — then pause for <strong>1 minute</strong> to vividly picture how calmer and lighter your week will feel when that outcome is real. Only <em>after</em> picturing the Outcome, name your #1 realistic <strong>O (Obstacle)</strong> (e.g., <em>"coming home drained after lab and opening games"</em> or <em>"freezing right before unmuting on Google Meet"</em>) and write your exact <strong>P (Plan)</strong> as an if–then + coping cue.</li>
</ol>

<p><strong>(d) Filled-in example — Minh's Measurable Behavioral Goals &amp; WOOP Cards:</strong></p>

<pre><code class="language-text">90-DAY MEASURABLE BEHAVIORAL GOALS + WOOP — MINH (FICTIONAL EXAMPLE)

[PRIORITY 1 — Procrastination control (Ch 2) | Baseline: 3/10 -&gt; Day-90 target: 6-7/10]
- Weekly behavior:   Complete 1 focused 25-min Pomodoro on hardest SWP391/core task at 19:30,
                     &gt;= 5 days/wk (tired-day floor: 5 min). Start all labs &gt;= 4 days early.
- Milestones:        Day 30: 4 consecutive weeks hitting &gt;= 5/7 days (zero missed-twice).
                     Day 60: Survive midterm week using 5-min floor; 0 labs submitted at 23:59.
                     Day 90: Steady 5-6 days/wk routine + score moves from 3/10 to &gt;= 6/10.
- WOOP (W - Wish):   Finish SWP391 tasks and backend labs steadily without 23:59 panic.
- WOOP (O - Outcome): Sleep calmly before 23:30, submit clean code early, and feel proud of my
                     semester (Minh pauses 1 minute to picture closing his laptop calmly at 22:00).
- WOOP (O - Obstacle): Feeling overwhelmed by unclear bugs at 19:30 -&gt; urge to open YouTube/games.
- WOOP (P - Plan):   WHEN it is 19:30 at my desk, I will put my phone on the shelf charger and
                     start a 25-min timer on ONE tiny subtask. IF I feel stuck/overwhelmed,
                     I will run a 2-min starter step (write 3 lines of pseudocode) before deciding.

[PRIORITY 2 — Speaking up (Ch 4) | Baseline: 3/10 -&gt; Day-90 target: 6/10]
- Weekly behavior:   Prep 1 question/point before class/meeting + complete &gt;= 2 reps/wk.
                     * Weeks 1-4 (Starter rung): Ask 1 seatmate 1-on-1 OR post 1 structured
                       bug/idea note in SWP391 group chat (still counts 100% as Target!).
                     * Weeks 5-13 (Target rung): At least 2 reps/wk total including &gt;= 1 spoken
                       aloud in SWP391 meeting or to lecturer right after class (1-on-1 first).
- Milestones:        Day 30: 8+ starter/spoken reps logged with zero ghosting in group chat.
                     Day 60: Spoken aloud calmly in 4+ SWP391 meetings; used 1 DESC script.
                     Day 90: &gt;= 20 total speaking reps + score moves from 3/10 to &gt;= 6/10.
- WOOP (W &amp; O):      Wish: contribute calmly in SWP391 meetings. Outcome (pictured 1 min): feel
                     respected as an active teammate instead of sitting silently with a useful fix.
- WOOP (O - Obstacle): Heart racing before speaking ("What if my bug question sounds stupid?").
- WOOP (P - Plan):   WHEN I have a SWP391 meeting tomorrow (Wed/Fri), I will write my 2-sentence
                     point in my Tue/Thu 19:55 prep slot. IF I freeze live on call, I will post
                     the exact 2 sentences in meeting chat within 2 minutes so my point still lands.

[PRIORITY 3 (Light track) — Voice clarity / Hanoi mode (Ch 8) | Baseline: 5/10 -&gt; Day-90: 7/10]
- Weekly behavior:   3 x 15-min Hanoi shadowing/drill sessions/wk (Mon/Wed/Fri 19:55-20:10;
                     tired-day floor: 3 min) + 1 dated 45s clip/wk + &gt;= 3 real-life Hanoi sentences/wk.
- Milestones:        Day 30: 12 sessions + Day-30 benchmark clip compared with Day 1.
                     Day 60: Day-60 maintenance clip clear even at normal meeting speed.
                     Day 90: Day-90 comparison clip audible &amp; calm (hometown voice kept at home).
- WOOP (W &amp; O):      Wish: keep Hanoi pronunciation clear at meeting speed. Outcome (pictured
                     1 min): teammates understand my demo smoothly without asking me to repeat.
- WOOP (O - Obstacle): Noisy dorm room at 19:55 -&gt; tempted to skip voice session completely.
- WOOP (P - Plan):   IF dorm room is noisy at 19:55, I will step into the quiet stairwell for
                     3 minutes of low-volume shadowing (tired-day floor) and tick the box.</code></pre>

<p><strong>(e) What if a goal turns out to be way too hard (or way too easy) in Week 2?</strong> That is normal — not a failure of willpower. Your Day-1 numbers are a <em>v1.0 hypothesis</em>. You will learn the exact tuning protocol in <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-2-check-in">Lesson 9.2 (Weekly check-ins)</a>: if you score <code>0–1</code> two weeks in a row, shrink the daily step in half rather than quitting; if you breeze through <code>4/4</code> two weeks in a row with zero challenge, nudge one rung higher (for example, moving from Tier 1 group chat to Tier 2 speaking aloud).</p>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Designing a "Perfectionist's Dream Plan" (3 hours/day across 7 areas, fancy color-coded apps, zero room for bad days).</strong> Driven by the <strong>planning fallacy</strong> (Kahneman &amp; Tversky, 1979; Buehler et al., 1994), students often spend three days designing an elaborate Notion dashboard for a 2.5-hour daily routine they can only sustain on a stress-free holiday. The moment a hard assignment arrives, the dream schedule shatters. A plain 1-page plan capped at <strong>45 minutes/day</strong> across <strong>2–3 priorities</strong> that you actually execute 5–6 days/week will beat a 3-hour dream plan every single time.</p>
</div>

<h3>⏱️ Designing your 45-minute daily schedule (plus a tired-day floor)</h3>
<p><strong>(a) What it is and its evidence level.</strong> The <strong>45-minute daily schedule</strong> allocates a fixed, realistic 45-minute total daily budget across your 2–3 priority areas plus your 5-minute evening journal, paired with a pre-defined <strong>10-minute tired-day floor</strong> for exam weeks, heavy project crunches, or low-energy nights. Notice that the exact numbers — <strong>45 minutes/day</strong> standard, <strong>10 minutes/day</strong> tired-day floor, and the 25 + 15 + 5 split — are <strong>practical starting suggestions (adjust after 1–2 weeks to fit your actual timetable)</strong>, not lab-tested magic numbers. What <em>is</em> grounded in research and course frameworks underneath it:</p>
<ul>
  <li><strong>Time-boxing &amp; Pomodoro structure (practical techniques from <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-2-3-time-boxing">Lesson 2.3</a>):</strong> Giving each priority a concrete clock slot (like a 25-minute Pomodoro, Francesco Cirillo, late 1980s) turns an abstract to-do list into a scheduled appointment.</li>
  <li><strong>Habit stacking &amp; tiny floor (BJ Fogg, <em>Tiny Habits</em>, 2019/2020, <code>B = MAP</code>; James Clear, <em>Atomic Habits</em>, 2018 — practical models/advice):</strong> Anchoring your 45-minute block to an existing daily routine (such as right after dinner at 19:30) provides a reliable <strong>Prompt</strong>, while the 10-minute floor shrinks <strong>Ability</strong> friction on rough nights so you protect James Clear's practical <strong>"never miss twice"</strong> rule (also aligning with Lally et al., 2010: missing one occasion does not break automaticity).</li>
  <li><strong>Sleep as non-negotiable foundation (NHS guidance):</strong> The <strong>NHS</strong> notes that adults generally need about <strong>7–9 hours of sleep</strong> and that poor sleep undermines concentration and mood. When you are tired late at night, many people naturally default to lower-effort distractions (note: the older "ego depletion / decision fatigue" theory by Baumeister et al., 1998 remains <em>debated</em> after multi-lab replication by Hagger et al., 2016 found effects near zero — so we do not treat willpower as a depleted muscle; we simply schedule hard work earlier than 23:30 and protect sleep!).</li>
</ul>

<p><strong>(b) Why 45 minutes/day works (everyday analogy).</strong> Think of your daily schedule like a student's monthly allowance. If you budget 100% of every dong with zero buffer, one flat tire ruins the whole month. Most IT students already spend 6–9 hours/day on lectures, coding labs, commuting, or part-time work. Budgeting <strong>45 focused minutes/day</strong> (less than 5% of your waking hours, with a 10-minute emergency floor) fits comfortably into even a packed SWP391 or OJT week — and 45 minutes × 6 days/week × 13 weeks adds up to nearly <strong>60 hours of deliberate, targeted practice</strong> in one semester.</p>

<p><strong>(c) Step-by-step: fit your 2–3 priorities into 45 minutes/day without overloading yourself:</strong></p>
<ol>
  <li><strong>Pick ONE primary daily anchor window (40 min) + ONE brief night log window (5 min):</strong> For most campus students, <strong>19:30–20:10</strong> (after dinner, before late-night fatigue) + <strong>21:45–21:50</strong> (5-min journal &amp; wall-tracker tick) works cleanly. If you are on full-time OJT (08:30–17:30), you can split 45 minutes into <strong>15 min morning prep + 15 min lunchtime social/voice rep + 15 min evening study/journal</strong> — total still equals 45 minutes!</li>
  <li><strong>Allocate the 40-minute active block cleanly:</strong>
    <ul>
      <li><em>If you chose 2 priorities (recommended default):</em> Run <strong>25 min Priority 1 + 15 min Priority 2</strong> (plus 5 min evening journal = <strong>45 min</strong>).</li>
      <li><em>If you chose 2 core + 1 light track (max 3):</em> Do NOT squeeze all three into every single night. Keep Priority 1 daily (<strong>25 min</strong>), then <strong>alternate</strong> Priority 2 prep (15 min on Tue/Thu/Sat) and Priority 3 light track (15 min on Mon/Wed/Fri), plus 5 min evening journal = <strong>45 min every day</strong>.</li>
    </ul>
  </li>
  <li><strong>Reserve Sunday's 20-minute slot for your weekly review &amp; partner check-in:</strong> On Sunday, swap your 15-minute secondary block for the 15-minute weekly rubric review (<a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-2-check-in">Lesson 9.2</a>) and use your 5-minute log slot at <strong>20:30</strong> to send your 3-line check-in report.</li>
  <li><strong>Pre-write your 10-minute tired-day floor:</strong> Decide <em>right now</em> what a 10-minute day looks like (e.g., <strong>8 min</strong> Priority 1 + <strong>2 min</strong> journal for a 2-priority plan, or <strong>5 min</strong> Priority 1 + <strong>3 min</strong> light track/prep + <strong>2 min</strong> 1-line journal &amp; ticking <code>[o]</code> on your wall chart when you have 3 areas). That way, at 22:15 after a brutal lab, you never have to debate whether to skip everything.</li>
</ol>

<p><strong>(d) Filled-in example — Minh's 45-Minute Daily Schedule Blueprint (adds up to exactly 45 min/day):</strong></p>

<pre><code class="language-text">45-MINUTE DAILY SCHEDULE — MINH (FICTIONAL EXAMPLE, 2 CORE + 1 LIGHT TRACK)
Suggested starting default (adjust after 1-2 weeks) | Sleep boundary: lights out 23:30

=== STANDARD DAY (TOTAL = 45 MIN EVERY DAY) ===
[Mon / Wed / Fri — P1 Daily + P3 Light Voice Track + Journal]
  19:30 - 19:55 (25m) | Priority 1 (Procrastination): 1 Pomodoro on hardest SWP391/core task
                      |   (Phone on shelf charger; 1 specific subtask chosen beforehand)
  19:55 - 20:10 (15m) | Priority 3 (Voice clarity): 5m pairs + 7m Hanoi shadow + 3m clip/log
  21:45 - 21:50 ( 5m) | Evening journal (3 lines) + tick wall tracker [X]

[Tue / Thu / Sat — P1 Daily + P2 Speaking Prep + Journal]
  19:30 - 19:55 (25m) | Priority 1 (Procrastination): 1 Pomodoro on hardest SWP391/core task
  19:55 - 20:10 (15m) | Priority 2 (Speaking up): Write 1 class/meeting question or DESC draft,
                      |   rehearse aloud 2x (real reps happen during daytime class/SWP391!)
  21:45 - 21:50 ( 5m) | Evening journal (3 lines) + tick wall tracker [X]

[Sunday — P1 Daily + Weekly Rubric Review + Partner Check-in]
  19:30 - 19:55 (25m) | Priority 1 (Procrastination): Map next week's deadlines + 1 mini-block
  20:00 - 20:15 (15m) | Score 0-4 weekly rubric &amp; run 15-min review (Lesson 9.2)
  20:30 - 20:35 ( 5m) | Send 3-line Sunday check-in report to accountability partner Kien

=== TIRED-DAY / EXAM-WEEK FLOOR (TOTAL = 10 MIN — STILL COUNTS AS SHOWING UP [o]) ===
  - 5 min: Priority 1 — open hardest task &amp; finish 1 tiny subtask (runs EVERY day, never skipped!)
  - 3 min: Secondary — Mon/Wed/Fri: 3m low-volume voice shadowing; Tue/Thu/Sat: 3m jot 1 question;
                       Sun: 3m quick weekly score tally
  - 2 min: Write 1-line journal + mark [o] on wall chart (protect sleep by 23:30!)

=== ENVIRONMENT CHECK (from Lesson 1.4) ===
  - Phone charging across room at 19:25 | Paper wall chart taped above desk | Pen clipped to journal.</code></pre>

<p><strong>(e) What if you have evening classes, part-time shifts, or an unpredictable timetable?</strong> Do not tie your plan to a clock hour that changes every weekday! Instead of <em>"19:30 every day"</em>, anchor your 40-minute block to a <strong>reliable event</strong> that happens regardless of shift: <em>"Within 20 minutes of finishing my main meal"</em> or <em>"Right after showering when I get home"</em> — and use a <strong>2-slot timetable</strong> (Slot A: 19:30 on normal days; Slot B: 07:15 morning block on days you have evening classes/shifts). If an entire week gets wrecked by illness or travel, you will use the 3-step restart protocol in <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-3-vuot-tuong">Lesson 9.3</a>.</p>

<h3>📊 Building your weekly 0–4 rubric for each priority area</h3>
<p><strong>(a) What it is and its evidence level.</strong> A <strong>weekly 0–4 behavioral rubric</strong> is a five-level scoring table (<code>0</code>, <code>1</code>, <code>2</code>, <code>3</code>, <code>4</code>) written <em>in advance</em> for each of your 2–3 priority areas, so every Sunday you convert your week's wall-tracker ticks, journal counts, and voice clips into an objective number (out of <strong>8 points</strong> for 2 priorities, or <strong>12 points</strong> for 3 priorities). Tracking observable behaviors against written criteria draws on <strong>behavioral self-monitoring</strong>, a commonly used practical component in CBT (<strong>Aaron Beck</strong>, 1960s; <strong>NHS</strong> self-help guides) that helps you review concrete facts instead of judging your week by passing mood. Meanwhile, the <strong>0–4 five-band scale</strong> itself (and the suggested healthy passing zone of <code>&gt;= 6/8</code> or <code>&gt;= 9/12</code>) is a <strong>practical design tip of this course (suggested starting default — adjust after 1–2 weeks)</strong>, not a standardized clinical metric.</p>

<p><strong>(b) Why a 0–4 rubric beats Pass/Fail (everyday analogy).</strong> Imagine a university lab assignment graded purely 0 or 10: if you pass 8 out of 10 test cases, you still get 0! Many students treat personal habits the exact same way — if they miss one day out of seven, their brain yells <em>"Streak broken, total failure!"</em> and they quit for two weeks. A <strong>0–4 rubric</strong> works like a fair grading rubric: <code>3/4</code> is already a solid passing week (your target!), <code>2/4</code> shows honest partial progress during a rough week, <code>1/4</code> gives credit for surviving on the 10-minute floor or starter rung, and <code>0/4</code> is simply a neutral diagnostic bug report — never an insult about your character.</p>

<p><strong>(c) Step-by-step: build your 0–4 rubric for each priority area:</strong></p>
<ol>
  <li><strong>Define Score <code>3</code> FIRST — your realistic "Target Met" week:</strong> Never set Score <code>3</code> to 7/7 perfection! Set <code>3</code> to what a steady, sustainable student week looks like (suggested default: <strong>5–7 days/week</strong>, mostly full and not yet meeting all Score-4 criteria, for a daily habit; <strong>2 planned reps/week</strong> for a social/speaking skill; or <strong>3 sessions/week</strong> for a light track).</li>
  <li><strong>Define Score <code>4</code> — "Strong + Resilient" (NOT burnout!) with zero overlap with Score <code>3</code>:</strong> Score <code>4</code> should require clean execution <em>plus</em> consistency extras (e.g., 6–7 days with zero missed-twice stretches and starting labs early) — <em>never</em> reward pulling all-nighters or sacrificing sleep.</li>
  <li><strong>Define Score <code>2</code> ("Partial") and Score <code>1</code> ("Starter / Floor Survived"):</strong> Make sure tired-day floors (<code>[o]</code>) and <strong>Tier-1 starter rungs</strong> (asking a seatmate, writing a question on paper, posting clearly in group chat) explicitly earn points, and check that every realistic outcome falls into one clear band! For very shy learners during Weeks 1–4, hitting your planned Tier-1 starter reps can even count as Score <code>3</code> while you build momentum.</li>
  <li><strong>Define Score <code>0</code> neutrally:</strong> State the bare observable fact (e.g., <em>"0–1 days hit"</em> or <em>"0 reps attempted"</em>) with a reminder note: <em>"Signal to shrink scope or inspect obstacle in Lesson 9.2 — zero self-blame."</em></li>
</ol>

<h4>Weekly 0–4 rubric starter patterns by behavior type (copy &amp; swap in your chosen priority)</h4>
<table>
  <thead>
    <tr>
      <th>Score</th>
      <th>General meaning</th>
      <th>Type A · Daily habit (Discipline, Procrastination, daily log)</th>
      <th>Type B · Weekly rep skill (Speaking up, Conversation, Initiative, Confidence)</th>
      <th>Type C · Light session track (Voice 3×/wk, weekly club/group)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>0</strong></td>
      <td>Did not run (diagnostic signal)</td>
      <td>0–1 days hit</td>
      <td>0 reps attempted and 0 prep</td>
      <td>0 sessions completed</td>
    </tr>
    <tr>
      <td><strong>1</strong></td>
      <td>Floor / starter rung survived</td>
      <td>2–3 days hit (mostly 5–10m floor)</td>
      <td>1 prep step OR 1 Tier-1 starter rep</td>
      <td>1 session (full or short floor)</td>
    </tr>
    <tr>
      <td><strong>2</strong></td>
      <td>Partial week (rough patch)</td>
      <td>4 days hit (mix of full + floor), OR 5+ days mostly floor</td>
      <td>1 rep at target rung only, OR partial Tier-1 reps below target</td>
      <td>2 sessions (or 3 sessions missing a required log/check)</td>
    </tr>
    <tr>
      <td><strong>3</strong></td>
      <td><strong>Target met (solid pass!)</strong></td>
      <td>5–7 days hit, mostly full, not yet meeting all Score-4 criteria</td>
      <td>&gt;= 2 planned reps at your current rung (Tier 1 in W1–W4; Tier 2 in W5–W13)</td>
      <td>All planned weekly sessions (e.g., 3/3) + required artifact/log</td>
    </tr>
    <tr>
      <td><strong>4</strong></td>
      <td>Strong + resilient (no burnout)</td>
      <td>6–7 days hit (mostly full), 0 missed-twice, + 1 quality extra (e.g., early start)</td>
      <td>&gt;= 3 reps total including 1 stretch rep (e.g., DESC, follow-up, proactive proposal)</td>
      <td>All full sessions + artifact reviewed calmly + extra real-life transfer</td>
    </tr>
  </tbody>
</table>
<p><strong>How to adapt this table to other priority areas:</strong> Pick the column matching how your area is counted, then replace the generic phrasing with your own concrete actions — for example: <strong>Conversation</strong> uses Type B (Score 3 = 1 repeating club/group session + 2 initiated chats &gt;= 3 turns; Score 1 = 1 brief context opener); <strong>Initiative</strong> uses Type B (Score 3 = 1 proactive update before being asked + 1 prepared question or "I noticed – I suggest – I can" rep; Score 1 = drafted 1 update); <strong>Confidence</strong> uses Type B for exposure-ladder reps (Score 3 = 2 reps dropping 1 safety habit) or Type A for a daily 5-day CBT thought-record/small-win log.</p>

<p><strong>(d) Filled-in example — Minh's Complete Weekly 0–4 Rubric (ready for Sunday 20:00 scoring):</strong></p>

<pre><code class="language-text">WEEKLY 0-4 BEHAVIORAL RUBRIC — MINH (FICTIONAL EXAMPLE | MAX 12 PTS | TARGET ZONE &gt;= 9/12)

AREA 1: Procrastination control (Daily 19:30 block: 25m full [X] / 5m floor [o])
  0 = 0-1 days hit (missed &gt;= 6 days; diagnostic signal -&gt; shrink block in Lesson 9.2)
  1 = 2-3 days hit (mostly 5m floor [o] during a tough week — streak barely alive)
  2 = 4 days hit (mix of [X] and [o]), OR &gt;= 5 days with fewer than 4 full [X]
      or any lab crammed at 23:59
  3 = 5-7 days hit (incl. &gt;= 4 full [X]), 0 labs crammed at 23:59, not yet meeting all
      Score-4 criteria                                                                   &lt;- TARGET
  4 = 6-7 days hit (&gt;= 5 full [X]), 0 missed-twice stretches, AND all labs started &gt;= 4 days early

AREA 2: Speaking up (Weekly prep + reps | Starter Tier 1 = W1-W4; Spoken Tier 2 = W5-W13)
  0 = 0 questions prepped and 0 reps attempted (stayed silent even in chat)
  1 = Prepped 1 question on paper OR completed 1 Tier-1 starter rep (seatmate/chat)
  2 = W1-W4: 1 Tier-1 rep + 1 prepped script | W5-W13: 1 spoken aloud rep only, OR &gt;= 2 Tier-1 reps
  3 = W1-W4: &gt;= 2 Tier-1 starter reps (chat/seatmate) | W5-W13: &gt;= 2 reps incl. &gt;= 1 spoken aloud  &lt;- TARGET
  4 = &gt;= 3 reps total including at least 2 spoken aloud (or 1 calm DESC/polite disagreement)

AREA 3 (Light track): Voice clarity / Hanoi mode (Mon/Wed/Fri 19:55: 15m full / 3m floor)
  0 = 0 sessions and 0 recordings
  1 = 1 session (full 15m or 3m floor)
  2 = 2 sessions + 10s spelling check ("Hanoi mouth, dictionary fingers"), OR 3 sessions missing
      either the dated clip or &gt;= 3 real-life sentences
  3 = 3 sessions (&gt;= 2 full 15m) + 1 dated 45s clip saved + &gt;= 3 real-life sentences     &lt;- TARGET
  4 = 3 full 15m sessions + dated clip reviewed calmly + 5+ real-life sentences (0 spelling slips)

WEEKLY SCORE SUMMARY LINE (copied into Sunday 20:30 report):
  Week __ Score: P1 (__/4) + P2 (__/4) + P3 (__/4) = ___ / 12  |  Healthy passing zone: &gt;= 9/12</code></pre>

<p><strong>(e) What if you score 3/12 on Week 2 and feel tempted to hide your rubric?</strong> A low weekly score is NOT a report card on your worth — it is a telemetry alert telling you where the system jammed. Remember <strong>Wohl, Pychyl &amp; Bennett (2010)</strong> (<strong>evidence level: moderate</strong>): students who forgave themselves more for procrastinating earlier procrastinated <em>less</em> on the next exam. Log the <code>3/12</code> honestly, write one factual sentence explaining why (e.g., <em>"Two midterms + slept at 02:00"</em>), and use <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-2-check-in">Lesson 9.2</a> to adjust next week's step down cleanly.</p>

<h3>🤝 Locking in your accountability partner and 90-day check-in schedule</h3>
<p><strong>(a) What it is and its evidence level.</strong> In <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-0-2-bo-do-nghe">Lesson 0.2</a>, you tried a lightweight 2-week check-in setup. Now you upgrade that into a <strong>13-week (90-day) accountability rhythm</strong>: choosing one calm, non-judgmental partner (or starting at Tier 0 solo if you are not ready yet), locking one fixed weekly time (suggested default: <strong>Sunday 20:30</strong>, with a grace window until Monday 09:00), and setting built-in <strong>renewal checkpoints at Day 30 and Day 60</strong> so nobody feels trapped. What does the evidence say? <strong>Ariely &amp; Wertenbroch (2002)</strong> (<strong>evidence level: moderate</strong>) found that self-imposed deadlines reduce procrastination, while evenly spaced external deadlines perform even better; pairing with a peer for weekly check-ins is a <strong>practical application</strong> of external cadence (not directly tested as a partner trial in that study). Filtering for a calm, non-mocking partner draws practically on <strong>psychological safety</strong> (<strong>Amy Edmondson, 1999</strong>; <strong>Google re:Work</strong> Project Aristotle — <strong>strong</strong> in team settings, applied here as a partner-selection rule). And if texting a classmate to ask feels awkward, remember the <strong>liking gap</strong> (<strong>Boothby, Cooney, Sandstrom &amp; Clark, 2018</strong> — <strong>moderate-to-strong</strong> in general conversations, applied by analogy): people usually view sincere, low-pressure outreach more positively than our anxious brain guesses.</p>

<p><strong>(b) Why a 13-week check-in rhythm works (everyday analogy).</strong> Think of a software team running weekly sprints without a sprint review: tickets sit at "90% done" for two months because nobody ever looks at the board together. A 5-minute Sunday 20:30 check-in is your gentle weekly deployment window. Because it is short (3 lines carrying your 0–4 rubric scores), safe (zero lecturing rule), and renewed every 30 days, it gives you steady outside gravity without draining an introvert's social battery.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">0</span><div class="lz-nbody"><div class="lz-ntitle">Tier 0 · Solo Starter Rung (100% valid starting step for very shy learners!)</div><div class="lz-nsub">Not ready to ask a classmate yet? Set a recurring Sunday 20:30 calendar alarm and send your 3-line rubric report to a private pinned chat ("Saved Messages" / solo Discord channel) or journal page. Run this for Weeks 1–2 while building confidence to try Tier 1.</div></div></div>
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tier 1 · Async Text Buddy (Recommended default for most introverts)</div><div class="lz-nsub">One calm classmate, lab teammate, roommate, or online study peer working on their own goal. Every Sunday at 20:30, both paste a 3-line report (rubric score / 1 win + 1 snag / 1 tweak) and reply with brief support — zero voice calls, zero lecturing.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tier 2 · Async Weekly + Brief Day-30 / Day-60 / Day-90 Coffee or Call (Optional upgrade)</div><div class="lz-nsub">Keep lightweight text check-ins on normal Sundays, and add one 15-minute coffee chat or call at Day 30, Day 60, and Day 90 to celebrate milestones and decide whether to renew for the next 30-day block.</div></div></div>
</div>

<p><strong>(c) Step-by-step: lock your partner and 13-week calendar today:</strong></p>
<ol>
  <li><strong>Pick your starting tier honestly:</strong> If you already have a buddy from <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-0-2-bo-do-nghe">Lesson 0.2</a>, invite them to renew for Block 1 (Weeks 1–4 of your 90-day plan). If not, pick Tier 1 (text 1 calm peer using the script below) — or start on <strong>Tier 0 Solo</strong> tonight so nothing blocks you from beginning Week 1 tomorrow.</li>
  <li><strong>Set 3 non-negotiable charter rules (pinned in chat):</strong> (1) Fixed time: <strong>Sunday 20:30</strong> (grace window until Monday 09:00); (2) Fixed format: <strong>3 lines</strong> (Rubric scores / 1 win + 1 snag / 1 tweak for Monday); (3) Safety rule: <strong>acknowledge + 1 curious question max; ZERO lecturing, mocking, or unsolicited advice</strong>.</li>
  <li><strong>Break the 90-day commitment into three 30-day blocks (Weeks 1–4, 5–8, 9–13):</strong> Asking someone to commit for 90 days sounds heavy; asking for a 4-week block with a no-guilt renewal check on Day 30 and Day 60 feels light and respectful for both sides.</li>
  <li><strong>Put all 13 Sunday 20:30 reminders on your phone calendar right now:</strong> Label Week 4 (<code>Day 30 Check</code>), Week 8 (<code>Day 60 Check</code>), and Week 13 (<code>Day 90 Final — Lesson 9.4</code>) so big milestones never sneak past you.</li>
</ol>

<p><strong>(d) Filled-in example — Minh's 90-Day Accountability Charter, Invite/Renewal Scripts &amp; 13-Week Calendar:</strong></p>

<pre><code class="language-text">90-DAY ACCOUNTABILITY CHARTER &amp; SCRIPTS — MINH &amp; KIEN (FICTIONAL EXAMPLES)

[1. LOW-PRESSURE INVITE / RENEWAL SCRIPT (TEXT MESSAGE — TIER 1)]
"Hey Kien, I am starting a 90-day study &amp; communication plan this semester (45 min/day,
scored on a quick 0-4 rubric each Sunday). Want to be Sunday check-in buddies for the
first 4 weeks? Super light: every Sunday at 20:30 we each paste 3 short lines (our score,
1 win + 1 snag, 1 tweak for Monday) and reply with a quick thumbs-up — zero lectures,
zero calls. After Day 30 either of us can pause with zero awkwardness. Totally fine if
your schedule is packed right now!"

[2. PINNED 30-DAY BLOCK CHARTER (RENEWED AT DAY 30 &amp; DAY 60)]
- Cadence:   Every Sunday 20:30 (grace window until Monday 09:00).
- Format:    3 lines max (Rubric score / 1 win + 1 snag / 1 tweak for Monday).
- Rule:      Calm support only — NO lecturing, NO shaming, NO comparing scores.
- Low week:  If either person had a rough week, still send a 1-line honest ping.
- Renewal:   Check in on Day 30 (Week 4) and Day 60 (Week 8): "Continue next 4 weeks?"

[3. 13-WEEK CHECK-IN CALENDAR (ENTERED IN PHONE CALENDAR)]
- Weeks 1-4  (Sun 20:30): Block 1 — Install 45m rhythm &amp; Tier-1 starter reps.
                          -&gt; Sun Week 4 (Day 30): Record d30 clip + renew buddy block.
- Weeks 5-8  (Sun 20:30): Block 2 — Step up P2 to spoken reps; survive midterm crunch (9.3).
                          -&gt; Sun Week 8 (Day 60): Record d60 clip + renew final block.
- Weeks 9-13 (Sun 20:30): Block 3 — Consolidate habits &amp; prepare Day-90 review.
                          -&gt; Sun Week 13 (Day 90): Re-score 7 areas + d90 clip + 3-min video (9.4).

[4. SAMPLE WEEK 1 REPORT SENT BY MINH (SUN 20:30)]
"Week 1 check-in (Sun 20:30):
1. Rubric: 9/12 — P1 Study 3/4 (5 full + 1 floor 5m; 1 lab started 2 days early, not &gt;= 4d),
   P2 Speaking 3/4 (2 Tier-1 reps: asked seatmate Tue + posted bug note in SWP391 chat Fri),
   P3 Voice 3/4 (2 full 15m + 1 floor 3m Wed + d07 clip + 4 real-life sentences).
2. Win &amp; snag: Survived Wednesday's lab crunch with the 10-min floor (5m P1 + 3m voice + 2m log)
   instead of quitting. Snag: Still tempted to open YouTube right after dinner before 19:30.
3. Monday tweak: Plug phone into shelf charger at 19:20 right as I wash dishes."</code></pre>

<p><strong>(e) What if your buddy drops out in Week 4, or you feel ashamed to text after a 2/12 week?</strong> If a buddy gets swamped and stops replying, thank them warmly (<em>"Thanks for doing Block 1 with me — good luck with your exams! I will switch to solo logs for a bit"</em>) and immediately drop cleanly to <strong>Tier 0 Solo</strong> for a week while deciding if you want to ask another calm peer — never let a partner's busy schedule stop your own 90-day plan! And if <em>you</em> have a rough 2/12 week, send the 1-line fallback anyway: <em>"Tough midterm week: 2/12, restarting Monday 19:30 with the 10-min floor."</em> Sending an honest low score breaks the silence loop faster than any pep talk.</p>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Treating your accountability partner like a therapist, a boss, or a magic cure for starting.</strong> Two opposite mistakes break accountability partnerships early: (1) waiting weeks to start Day 1 because "I haven't found the perfect buddy yet" (fix: start on <strong>Tier 0 Solo</strong> tonight!), or (2) turning Sunday 20:30 into a 90-minute vent session or letting a harsh friend scold you when you slip (which breaks psychological safety — Edmondson, 1999). Keep check-ins strictly to 3 factual lines, calm respect, and 30-day renewal blocks.</p>
</div>

<h3>🏫 Real-life scenarios at university and work</h3>
<p><strong>Scenario 1 — University (SWP391 group project + retaking a core programming course):</strong></p>
<ul>
  <li><strong>Context:</strong> <strong>Minh (fictional example)</strong> is entering Week 1 of a packed semester: SWP391 sprint meetings every Wednesday and Friday, plus retaking a core backend subject. His Lesson 0.1 baseline showed <code>3/10</code> in Procrastination control and <code>3/10</code> in Speaking up, while his voice clarity sits at <code>5/10</code> after Chapter 8.</li>
  <li><strong>What a quiet student usually does:</strong> Opens a blank notebook Sunday night, writes <em>"This semester I will study 2.5 hours every night, speak up in every class, join two clubs, and practice Hanoi speech 30 minutes daily."</em> On Wednesday a backend bug eats his evening; he misses three items, feels defeated, closes the notebook, and returns to 23:59 cramming by Week 2.</li>
  <li><strong>What Minh does using Lesson 9.1:</strong> He freezes his baseline (<code>28/70</code> + <code>d01_baseline.m4a</code>), caps his plan at <strong>2 core + 1 light track</strong> inside a strict <strong>45-minute daily clock</strong> (25m P1 + 15m alternating P2/P3 + 5m journal), sets a unified <strong>5-min P1 + 3-min secondary + 2-min journal = 10-min tired-day floor</strong>, writes a <strong>0–4 rubric</strong> where Tier-1 starter reps (asking a seatmate or posting clearly in SWP391 chat) earn full Target credit during Weeks 1–4, and texts his calm labmate Kien using the low-pressure 4-week invite script: <em>"Hey Kien, want to try a super light 4-week Sunday 20:30 check-in — just 3 lines, zero lectures? After Day 30 either of us can pause freely."</em> On Wednesday night when he is exhausted, he runs his 10-minute floor (5m P1 + 3m voice + 2m log), marks <code>[o]</code>, and finishes Week 1 at a solid <code>9/12</code>.</li>
</ul>

<p><strong>Scenario 2 — Workplace (First week of OJT internship at a Hanoi software company):</strong></p>
<ul>
  <li><strong>Context:</strong> <strong>Thu (fictional example)</strong>, an introverted fourth-year IT student, just started a 14-week OJT internship (08:30–17:30) as a junior QA/frontend intern. She comes home tired at 18:30 and realizes she stays silent all day unless her mentor pings her first, and she eats lunch alone at her desk scrolling her phone.</li>
  <li><strong>What a quiet intern usually does:</strong> Tells herself <em>"I should be more outgoing and proactive at work"</em> with zero daily slot or rubric. By Week 4, she still waits silently when blocked for hours and has not learned the names of teammates two desks away.</li>
  <li><strong>What Thu does using Lesson 9.1:</strong> Because OJT already drains her workday energy, Thu deliberately picks <strong>ONLY 2 priorities</strong> (zero third track!) and splits her <strong>45-minute daily budget</strong> into three bite-sized 15-minute windows that fit an office day: (1) <strong>08:00–08:15 (15m)</strong> Priority 1 (Initiative — Ch 7): draft 3-line morning standup note + list 1 specific question after 15–30 min self-search; (2) <strong>12:15–12:30 (15m)</strong> Priority 2 (Conversation — Ch 5–6): join teammates at the lunch table twice a week (Weeks 1–4 starter rung: sit nearby and ask 1 context question about lunch or the sprint, e.g., <em>"Hi Anh Minh, does this noodle shop near the office get crowded at 12:30?"</em>); (3) <strong>21:30–21:45 (15m)</strong>: 10-min OJT technical review + 5-min evening journal &amp; wall-tracker tick. Her weekly 0–4 rubric caps at <strong>8 points</strong> (Target zone: <code>&gt;= 6/8</code>), and every Sunday at 20:30 she sends a 3-line text report to her university friend <strong>Ha (fictional example)</strong> who is interning at another company.</li>
</ul>

<h3>💼 In job interviews and at work</h3>
<p>Designing a measurable 90-day plan is not just a personal study habit — it mirrors two real situations you will meet in tech hiring and onboarding:</p>
<ul>
  <li><strong>Behavioral interview questions ("Tell me about a weakness you worked to improve" or "How do you manage your own learning?"):</strong> Most candidates answer vaguely (<em>"I used to be shy, so I tried to be more confident"</em>). When you have run a real 90-day plan with a baseline, a 45-minute schedule, and a 0–4 weekly rubric, you can give a crisp, data-backed <strong>STAR</strong> story (review full STAR structure in <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">Interview Prep — Lesson 2.2</a>).</li>
  <li><strong>OJT &amp; junior developer "30–60–90 day onboarding plans":</strong> Many engineering managers ask new interns or juniors to align on 30-, 60-, and 90-day goals and run short weekly check-ins — the exact same structure as team sprint planning and retrospectives (<a href="/courses/agile-teamwork/learn?lessonSlug=agl-6-2-planning-retro">Agile Teamwork — Lesson 6.2</a>).</li>
</ul>

<div class="callout ok">
  <p><strong>Honesty note — ONLY tell what you actually did and achieved:</strong> Never memorize someone else's outcome or claim results you have not reached yet. Fill the blanks below with your own honest before/after numbers — even <em>partial</em> progress (for example, moving from 0 to 1–2 speaking reps/week, or slipping during midterms and tuning your plan) makes a far stronger, more believable STAR answer.</p>
  <p><strong>Interview answer template (calm, concrete, zero bragging — ~45 seconds):</strong><br>
  <em>"In [semester / OJT], I noticed [your real starting bottleneck, e.g., I rarely spoke up in meetings or left hard labs until the final night — baseline: ___/10 or ___ reps/week]. Instead of just telling myself to try harder, I designed a 90-day personal plan with two measurable priorities inside 45 minutes a day. I logged my baseline first, tracked focused daily blocks with a 10-minute tired-day floor during busy weeks, and scored myself weekly on a 0–4 behavioral rubric — starting with a smaller rung ([your real starter rung]) before stepping up, with a weekly Sunday check-in. After [___ weeks / 90 days], my actual results were [your real before -&gt; after numbers, e.g., from ___ to ___ — including what is still partial, e.g., I still feel nervous in large rooms, so my next step is ___]."</em></p>
</div>

<h3>🎯 Micro-challenge for today</h3>
<p><strong>One concrete task (&lt;= 15 minutes, doable TODAY at your desk — 100% private):</strong> Draft your <strong>v1.0 Priority &amp; Schedule Skeleton</strong> on one sheet of paper or one phone note so your 90-day plan leaves your head today.</p>
<ol>
  <li><strong>Minutes 0–4:</strong> Write today's date as <strong>Day 1</strong>, copy your 7-area scores from <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-0-1-tu-danh-gia">Lesson 0.1</a> (or rate them quickly right now), and circle <strong>2 core priorities</strong> (plus at most 1 light track — write the remaining 4–5 areas under <em>"Parked for Cycle 2"</em>).</li>
  <li><strong>Minutes 4–9:</strong> Under each chosen priority, write ONE camera-verifiable weekly behavioral goal (including a smaller starter rung for any social/speaking priority) and ONE <strong>if–then</strong> trigger sentence (<code>When [time/cue], I will [action]</code>).</li>
  <li><strong>Minutes 9–13:</strong> Write your <strong>45-minute daily clock</strong> (e.g., 25m + 15m + 5m journal) AND your <strong>10-minute tired-day floor</strong> (e.g., 8m + 2m for 2 priorities, or 5m + 3m + 2m if you have a light 3rd track).</li>
  <li><strong>Minutes 13–15:</strong> Set ONE recurring calendar alarm on your phone for <strong>Sunday 20:30</strong> labeled <code>90-Day Check-in (Tier 0 Solo or Buddy)</code>.</li>
</ol>
<ul>
  <li><strong>Easier version (for low-energy or very busy days — 5 minutes, zero social step):</strong> Write only today's date, circle <strong>2 priority areas</strong>, write 1 sentence naming your <strong>10-minute tired-day floor</strong>, and set the Sunday 20:30 phone alarm. <strong>Completing this easier version still counts fully as Done!</strong></li>
  <li><strong>Harder version (if you already feel ready):</strong> Finish all 4 steps above AND send the low-pressure Tier-1 4-week invite text from this lesson to ONE calm classmate or friend today.</li>
</ul>
<p><strong>Done when:</strong> You have a dated physical paper sheet (or 1 pinned note) showing your 2–3 chosen priorities + daily time/floor, AND your recurring Sunday 20:30 calendar reminder is saved on your phone.</p>

<h3>📝 Journal prompts</h3>
<p>Write 3 short lines tonight at your evening log time (suggested: <strong>21:45</strong>, 2–5 minutes — neutral observation, zero self-criticism):</p>
<ol>
  <li>Which 2–3 priority areas did I lock in today, and which areas did I feel most relieved (or most tempted not) to put on my "Parked for Cycle 2" list?</li>
  <li>Looking honestly at my real timetable next week, what is the single most likely day or situation that will tempt me to skip — and does my 10-minute tired-day floor feel genuinely doable on that exact night?</li>
  <li><strong>Weekly tracking scale (0–10):</strong> How realistic and livable does my 45-minute daily plan feel right now? (<code>0</code> = impossible fantasy, <code>10</code> = fits my real life calmly — log this number to compare next Sunday in Lesson 9.2.)</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <p><strong>Session 1 of 2 — Build your Baseline + COMPLETE Priority 1 on your 1-Page 90-Day Blueprint (do not rush all 3 areas at once; finish Priority 2 and optional Priority 3 in a 15–20 min Session 2 tomorrow):</strong></p>
  <ol>
    <li><strong>Freeze your Day-1 Baseline &amp; circle your 2–3 priorities (4 min):</strong> Copy your 7-area 0–10 scores, your latest real-week numbers (study hours, speaking reps, real chats), verify your Day-1 voice file (<code>YYYY-MM-DD_d01_baseline</code>) sits in <code>90-day-voice/00-milestones/</code> (or record a quick 60-second baseline now), circle your 2–3 priorities, and list the rest under <em>"Parked for Cycle 2"</em>.</li>
    <li><strong>Finish Priority 1's Behavioral Goal + 3 Milestones + full 4-step WOOP (6 min):</strong> For <strong>Priority 1 ONLY</strong>, write: (a) camera-verifiable weekly behavior (with Tier-1 starter rung if social/speaking), (b) Day 30 / Day 60 / Day 90 milestones, and (c) all 4 WOOP steps — Wish, Outcome (pause 1 minute to picture it), Obstacle, and If–then/Coping Plan.</li>
    <li><strong>Fill Priority 1's 0–4 Rubric (5 cells) + Daily 45-min Clock &amp; 10-min Floor (6 min):</strong> Using the behavior-type rubric table in this lesson, write clear, non-overlapping criteria for Scores <code>0</code>, <code>1</code>, <code>2</code>, <code>3 (Target)</code>, and <code>4</code> for Priority 1, plus your daily time slot and 10-minute tired-day floor.</li>
    <li><strong>Lock your Sunday 20:30 reminders &amp; schedule Session 2 (3–4 min):</strong> Choose your starting accountability tier (Tier 0 Solo, Tier 1, or Tier 2), add Sunday 20:30 calendar alarms (tagging Day 30 / Day 60 / Day 90), and block a <strong>15–20 min Session 2 tomorrow</strong> to repeat Steps 2–3 for Priority 2 (and optional Priority 3).</li>
  </ol>
  <p><strong>Done when:</strong> Your 1-page blueprint has (1) your frozen Day-1 baseline + 2–3 circled priorities, (2) <strong>Priority 1 completely finished</strong> (behavioral goal, 3 milestones, 4-step WOOP, 0–4 rubric, daily slot + 10-min floor), and (3) your Sunday 20:30 calendar reminders plus a scheduled 15–20 min Session 2 tomorrow to complete the remaining 1–2 priorities before <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-2-check-in">Lesson 9.2</a>.</p>
</div>

<h3>❓ Quick self-check</h3>
<p><strong>Question 1:</strong> <strong>Phuc (fictional example)</strong> scored 3–4/10 on five different areas in Lesson 0.1. Fired up after finishing Chapter 8, he designs a 90-day plan covering 6 areas for 2 hours every night, with a weekly goal of <em>"Feel confident and never procrastinate."</em> What are the two biggest design bugs in Phuc's plan?</p>
<div class="callout ok">
  <p><strong>Answer:</strong> (1) <strong>Scope &amp; time overload (planning fallacy):</strong> 6 areas and 2 hours/night will collapse the first busy exam week — he should narrow to <strong>2 core priorities (max 3 with 1 light track)</strong> inside a realistic <strong>45-minute/day</strong> budget plus a 10-minute tired-day floor. (2) <strong>Unmeasurable feeling-based goal:</strong> <em>"Feel confident and never procrastinate"</em> fails the Camera Test — he needs countable weekly behaviors (e.g., 5 × 25-min study blocks/week, 2 speaking reps/week starting at a starter rung) scored on a 0–4 rubric.</p>
</div>

<p><strong>Question 2:</strong> <strong>Linh (fictional example)</strong> is very shy about raising her hand in lectures. She picks <em>Speaking up</em> as Priority 2 and writes Score <code>3/4</code> (Target) on her Week 1 rubric as: <em>"Raise hand and argue politely with the lecturer 3 times per week."</em> After scoring <code>0/4</code> on Week 1, she wants to delete Speaking up from her 90-day plan. What should she fix in her rubric instead?</p>
<div class="callout ok">
  <p><strong>Answer:</strong> Keep Speaking up, but <strong>build starter rungs into the rubric</strong>! Jumping from zero straight to 3 live arguments in front of the whole class skips graded exposure. She should set Weeks 1–4 Score <code>3/4</code> (Target) to <strong>2 Tier-1 starter reps/week</strong> (e.g., writing a question on paper and asking a seatmate 1-on-1, messaging the group chat clearly, or asking the lecturer 1-on-1 after class), and only step up to speaking aloud in Weeks 5–13 once starter reps feel routine.</p>
</div>

<p><strong>Question 3:</strong> <strong>Hoang (fictional example)</strong> wants an accountability partner for his 90-day plan. His close friend teases him ruthlessly whenever he misses a study goal (<em>"Lazy again huh!"</em>), while a quieter labmate is polite and reliable — yet Hoang hesitates to text the labmate because he fears bothering him, so he delays starting Day 1 for two weeks. What is the healthiest move right now?</p>
<div class="callout ok">
  <p><strong>Answer:</strong> Do NOT pick the teasing friend (mockery breaks psychological safety and triggers hiding/fudging numbers), and do NOT delay Day 1 waiting for a buddy. Start Week 1 <strong>tonight on Tier 0 Solo</strong> (Sunday 20:30 check-in to a private pinned note), and send one calm, no-pressure 4-week Tier-1 invite text to the reliable labmate — remembering the <strong>liking gap</strong> (people usually welcome polite outreach more than we fear) and giving him an easy out if he is busy.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Day-1 baseline snapshot</span><span class="v">Your frozen starting record (0–10 seven-area scores, real-week counts, and dated voice file) preserved for an honest Day-90 comparison.</span></div>
  <div class="kv"><span class="k">Behavioral goal (Camera Test)</span><span class="v">A specific, observable action (minutes, reps, artifacts) that a silent video camera could verify without guessing your mood.</span></div>
  <div class="kv"><span class="k">Implementation intention</span><span class="v">A concrete <em>When [time/place], I will [action]</em> cue (Gollwitzer, 1999; Gollwitzer &amp; Sheeran, 2006) that bridges intending and doing.</span></div>
  <div class="kv"><span class="k">WOOP / Coping plan</span><span class="v">Pairing a realistic goal with its main obstacle (Oettingen) and an <em>If [obstacle], I will [backup]</em> response (Sniehotta et al., 2005).</span></div>
  <div class="kv"><span class="k">Tired-day floor</span><span class="v">A tiny pre-decided fallback version (suggested: 10 minutes) that protects your routine and sleep on exam or low-energy nights.</span></div>
  <div class="kv"><span class="k">Weekly 0–4 rubric</span><span class="v">A 5-level behavioral scoring table per priority area where 3/4 is a solid passing target and 0–1 is neutral debugging data, never shame.</span></div>
  <div class="kv"><span class="k">Accountability charter</span><span class="v">A short, safe agreement (time, 3-line format, zero-lecturing rule, 30-day renewal blocks) for Sunday weekly check-ins.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Focus beats breadth:</strong> Freeze your Day-1 baseline from Lesson 0.1, pick <strong>2 core priorities</strong> (at most 3 if one is a light support track), and park the remaining areas guilt-free for your next 90-day cycle.</li>
  <li><strong>Count behaviors, never moods:</strong> Every priority needs a camera-verifiable weekly behavior (with a smaller Tier-1 starter rung for social/speaking goals), Day 30/60/90 milestones, and a paired if–then / WOOP obstacle plan.</li>
  <li><strong>Fit real life inside 45 minutes/day:</strong> Anchor your 45-minute budget (suggested default, e.g., 25m + 15m + 5m journal) to a reliable daily cue, and pre-define a <strong>10-minute tired-day floor</strong> so rough weeks never steal your sleep or snap the habit.</li>
  <li><strong>Score progress on a 0–4 weekly rubric:</strong> Set Score <code>3</code> as a realistic passing target (not 7/7 perfection) and let starter rungs and tired-day floors earn honest points.</li>
  <li><strong>Lock a safe 13-week check-in rhythm:</strong> Start at Tier 0 Solo tonight if needed, or invite 1 calm, non-judgmental Tier-1 text buddy for Sunday 20:30 3-line reports renewed every 30 days.</li>
  <li><strong>Next step:</strong> Keep your 1-page blueprint on your desk and move to <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-2-check-in">Lesson 9.2 — Weekly check-ins</a> to learn how to score, read the numbers, and tune difficulty every Sunday.</li>
</ul>

<a class="link-card" href="https://en.wikipedia.org/wiki/Implementation_intention" target="_blank" rel="noopener">
  <span class="lc-ico">🧠</span>
  <span class="lc-body"><span class="lc-title">Implementation Intention — overview of Gollwitzer's research</span><span class="lc-sub">Read how concrete if–then action plans bridge the intention–action gap and why situational cues beat raw willpower.</span></span>
</a>
<a class="link-card" href="https://www.behaviormodel.org/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">BJ Fogg's Behavior Model (B = MAP)</span><span class="lc-sub">Explore how shrinking task difficulty (Ability) and anchoring a clear Prompt keep daily routines alive when motivation dips.</span></span>
</a>
<a class="link-card" href="https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">NHS Self-Help Guides, Tools and Activities</span><span class="lc-sub">Evidence-based CBT self-monitoring, sleep, and anxiety tools — plus clear guidance on when to seek professional support.</span></span>
</a>
<a class="link-card" href="https://rework.withgoogle.com/en/guides/understanding-team-effectiveness" target="_blank" rel="noopener">
  <span class="lc-ico">🤝</span>
  <span class="lc-body"><span class="lc-title">Google re:Work — Understanding Team Effectiveness</span><span class="lc-sub">Learn why psychological safety (honest reporting without fear of mockery) is the bedrock of productive check-ins and teamwork.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.1 · Dự án cuối khoá: 90 ngày thay đổi</span>
<h2>Thiết kế một kế hoạch 90 ngày thật sự sống cùng bạn được: 2–3 mảng ưu tiên, hành vi đo được, 45 phút mỗi ngày và rubric tuần 0–4 điểm</h2>
<p class="lead">Bạn đã đi tới chương cuối của khoá học — nơi mọi kỹ thuật từ Chương 0 đến Chương 8 không còn nằm rời rạc trong vở nữa mà ghép lại thành một bản <strong>kế hoạch 90 ngày thay đổi</strong> vừa khít với lịch học đại học hoặc kỳ OJT thật của bạn. Trong bài này, bạn sẽ chốt cứng điểm xuất phát Ngày 1 và rút gọn trọng tâm còn <strong>2–3 mảng ưu tiên</strong> từ <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-0-1-tu-danh-gia">Bài 0.1</a>, biến mong muốn mơ hồ thành mục tiêu hành vi kiểm được bằng camera, xếp gọn vào ngân sách <strong>45 phút/ngày</strong> (kèm bản sàn ngày mệt 10 phút), dựng <strong>rubric tuần 0–4 điểm</strong> cho từng mảng, và khoá người đồng hành cùng nhịp check-in 13 tuần.</p>

<div class="note-ct">
  <p><strong>Cách 4 bài của Chương 9 nối nhau (để hôm nay bạn chỉ tập trung đúng một việc):</strong> Bài 9.1 là ngày <strong>vẽ bản thiết kế</strong> — bạn chốt kế hoạch trọn vẹn trên đúng một trang giấy. <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-2-check-in">Bài 9.2</a> hướng dẫn chạy buổi review tuần 15 phút mỗi tối Chủ nhật và điều chỉnh độ khó mà không bỏ cuộc; <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-3-vuot-tuong">Bài 9.3</a> đưa kịch bản vượt tường tuần 3–6 và khởi động lại khi bận thi, ốm hay về quê; và <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-4-tong-ket">Bài 9.4</a> dẫn bạn đo lại Ngày 90, đối chiếu bản ghi âm trước–sau và quay bài tổng kết 3 phút.</p>
</div>

<h3>🧭 Vì sao điều này quan trọng</h3>
<p>Hãy hình dung một cảnh rất quen với nhiều sinh viên IT hướng nội ngay khi vừa đọc xong một khoá kỹ năng. Bạn đã nắm trong tay hàng loạt công cụ thật sự hữu ích: thói quen tí hon, kế hoạch nếu–thì, phương trình trì hoãn, bảng ghi suy nghĩ CBT, thang tiếp xúc tăng dần, kịch bản DESC, câu hỏi mở, nhóm gặp lặp lại, báo tiến độ OJT chủ động, và (nếu bạn học Chương 8) lộ trình luyện giọng Hà Nội. Vì cái nào đọc cũng thấy đúng, bạn rất dễ nảy ra ý định lên lịch sửa <em>cả bảy mảng cùng một lúc</em> bắt đầu từ sáng thứ Hai: tối nào cũng học 2 tiếng, buổi nào cũng giơ tay phát biểu, tham gia hai CLB, luyện giọng 30 phút và dậy từ 6 giờ sáng.</p>
<p>Ba lỗi thiết kế quen thuộc thường làm kế hoạch kiểu đó đổ rất sớm:</p>
<ul>
  <li><strong>Ôm đồm phạm vi làm vỡ cả hệ thống:</strong> Khi bạn cố kéo cả bảy mảng cùng lúc, chỉ cần một bài lab khó hoặc tuần chạy đồ án SWP391 là bốn thói quen đổ rạp trong cùng một tối — cảm giác "được ăn cả ngã về không" khiến bạn bỏ luôn cả cuốn sổ.</li>
  <li><strong>Mục tiêu mơ hồ nên không đo được:</strong> Viết <em>"tự tin hơn"</em> hay <em>"hết trì hoãn"</em> không cho não bất kỳ chỉ dẫn nào lúc 19h30, và ép bạn tự chấm tuần học bằng cảm giác lúc mệt thay vì số liệu thật.</li>
  <li><strong>Đích Ngày 90 quá xa nên hụt lực từ Tuần 2:</strong> Không có thang điểm tuần và không có một người tử tế chờ tin nhắn ngắn tối Chủ nhật, Ngày 90 trông xa tít tắp — thế là lướt điện thoại "chỉ 20 phút thôi" tối nay luôn thắng kế hoạch ngày mai.</li>
</ul>
<p>Hãy liên tưởng bài này giống bước chuyển từ đọc tài liệu công nghệ sang viết một bản <strong>đặc tả thiết kế hệ thống gọn trong 1 trang (1-page design spec)</strong> trước Sprint 1. Không kỹ sư nào cố dựng mười dịch vụ cùng lúc trong tuần đầu: họ chọn 2–3 nút thắt quan trọng nhất, viết tiêu chí nghiệm thu đo được, ấn định ngân sách thời gian vừa sức mỗi ngày, rồi gắn bảng theo dõi hằng tuần. Học xong bài này, bạn sẽ cầm trên tay <strong>bản thiết kế 90 ngày trọn vẹn trên 1 trang</strong> để chạy ngay từ sáng mai — không cần chờ cơn hứng khởi nào cả.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Kế hoạch theo hứng · 1</span><span class="lz-t">Ôm cả 7 mảng mơ hồ</span><span class="lz-d">"Tự tin lên, học 2 tiếng/tối, ngày nào cũng phát biểu, kết thật nhiều bạn" — quá tải, không có mốc giờ hay bản sàn.</span></div>
  <div class="lz-step"><span class="lz-k">Kế hoạch theo hứng · 2</span><span class="lz-t">Một tuần bận là sập hết</span><span class="lz-d">Đụng tuần thi → bỏ 3 ngày → tự trách bằng cảm giác tội lỗi → gấp sổ bỏ hẳn từ Tuần 3.</span></div>
  <div class="lz-step"><span class="lz-k">Thiết kế 90 ngày · 1</span><span class="lz-t">Khoá 2–3 mảng + 45 phút/ngày</span><span class="lz-d">Chốt điểm xuất phát Ngày 1, viết hành vi kiểm được bằng camera, cài sẵn bản sàn ngày mệt 10 phút.</span></div>
  <div class="lz-step"><span class="lz-k">Thiết kế 90 ngày · 2</span><span class="lz-t">Rubric 0–4 + check-in Chủ nhật</span><span class="lz-d">Chấm hành vi thật mỗi 20h30 Chủ nhật cùng người đồng hành bình tĩnh — bước nhỏ cộng dồn suốt 13 tuần.</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 5 · Nhịp check-in</span><span class="lz-v">Một người đồng hành tử tế (có thể bắt đầu ở Bậc 0 tự kiểm) + báo cáo 3 dòng cố định 20h30 Chủ nhật suốt 13 tuần.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Rubric tuần 0–4</span><span class="lz-v">Tiêu chí hành vi rõ cho từng mức 0, 1, 2, 3, 4 điểm ở mỗi mảng để tối Chủ nhật đọc số liệu, không đọc cảm giác.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Đồng hồ 45 phút/ngày</span><span class="lz-v">Khung giờ cố định neo vào thói quen có sẵn + bản sàn ngày mệt 10 phút để tuần bận không làm đứt nhịp.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Mục tiêu hành vi</span><span class="lz-v">Hành động đo được hằng tuần + mốc Ngày 30 / 60 / 90 + trở ngại WOOP và kế hoạch nếu–thì.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Xuất phát &amp; 2–3 ưu tiên</span><span class="lz-v">Điểm Ngày 1 chốt cứng từ Bài 0.1 + 2 mảng chính (tối đa 3 nếu mảng thứ 3 là nhánh nhẹ); gác các mảng còn lại không áy náy.</span></div>
</div>

<h3>🎯 Chọn 2–3 mảng ưu tiên và chốt điểm xuất phát Ngày 1</h3>
<p><strong>(a) Nó là gì và mức độ bằng chứng.</strong> Thiết kế kế hoạch 90 ngày bắt đầu từ hai quyết định rõ ràng: (1) <strong>chốt cứng điểm xuất phát Ngày 1</strong> (bảng tự chấm 7 mảng thang 0–10, số liệu một tuần thật và tệp ghi âm Ngày 1 bạn đã lập ở <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-0-1-tu-danh-gia">Bài 0.1</a> và <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-0-2-bo-do-nghe">Bài 0.2</a> — cập nhật nhanh hôm nay nếu đã qua nhiều tuần từ lúc bạn học Mục 0), và (2) chỉ chọn <strong>đúng 2 mảng ưu tiên chính — hoặc tối đa 3 mảng nếu mảng thứ ba là nhánh duy trì nhẹ</strong> — đồng thời chủ động gác 4–5 mảng còn lại sang vòng 90 ngày tiếp theo. Vì sao là <strong>90 ngày</strong> (~13 tuần) chứ không phải "thử thách 21 ngày"? Nghiên cứu thực nghiệm về thói quen của <strong>Lally và cộng sự (2010)</strong> (<em>European Journal of Social Psychology</em>, 96 người — <strong>mức bằng chứng: vừa</strong>, một nghiên cứu đơn lẻ với độ dao động rộng) cho thấy hành vi hằng ngày cần trung vị khoảng <strong>66 ngày</strong> (dao động từ 18 đến 254 ngày) để dần thành tự động, và bỏ lỡ một lần không làm hỏng quá trình — khẳng định con số "21 ngày" là huyền thoại. Nói rõ để bạn không hiểu nhầm: mức trần <strong>2–3 mảng ưu tiên</strong> và khung <strong>90 ngày</strong> là <strong>gợi ý thực hành khởi đầu của khoá (tự chỉnh sau 1–2 tuần)</strong>, không phải con số cố định từ thí nghiệm.</p>

<p><strong>(b) Vì sao rút gọn còn 2–3 mảng hiệu quả hơn (liên tưởng đời thường).</strong> Hãy tưởng tượng một lập trình viên đứng trước bảy API đang chạy chậm trên một máy chủ có CPU giới hạn. Nếu mở bảy nhánh sửa cùng lúc, cái nào cũng dang dở, xung đột chằng chịt và cuối tuần chẳng merge được bản sửa nào. Chọn đúng <strong>hai nút thắt gây nhiều căng thẳng nhất</strong> (ví dụ: Kiểm soát trì hoãn để qua môn đang học lại, kết hợp Dám nói ý kiến để không im lặng trong họp nhóm SWP391) giúp 45 phút mỗi ngày tạo ra thay đổi nhìn thấy thật. Gác các mảng còn lại <em>không</em> có nghĩa là bỏ mặc — đó là xếp chúng gọn vào danh sách "Vòng 90 ngày sau" (<a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-4-tong-ket">Bài 9.4</a>) để đầu óc bạn thôi áy náy mỗi tối.</p>

<p><strong>(c) Cách làm từng bước để chốt điểm xuất phát và chọn 2–3 mảng ưu tiên:</strong></p>
<ol>
  <li><strong>Mở lại bảng tự chấm Bài 0.1 (hoặc dành 5 phút cập nhật nhanh hôm nay):</strong> Ghi lại điểm hành vi 0–10 hiện tại của cả 7 mảng (1. Kỷ luật, 2. Kiểm soát trì hoãn, 3. Tự tin, 4. Dám nói ý kiến, 5. Trò chuyện &amp; kết nối, 6. Giọng nói rõ ràng, 7. Chủ động), kèm số liệu 1 tuần gần nhất (số giờ học tập trung, số lần góp ý, số cuộc trò chuyện thật) và tên tệp ghi âm Ngày 1 (<code>YYYY-MM-DD_d01_baseline</code>).</li>
  <li><strong>Chọn Ưu tiên 1 — "nút thắt nền tảng" (thường ở Chương 1–2 hoặc nỗi lo lớn nhất học kỳ này):</strong> Tự hỏi: <em>"Nếu chỉ MỘT mảng tăng được thêm 2 điểm sau 90 ngày, mảng nào sẽ gỡ nhiều áp lực nhất cho học kỳ hoặc kỳ OJT hiện tại của mình?"</em> (Thường là Kỷ luật hoặc Kiểm soát trì hoãn nếu bạn hay để sát hạn/nợ môn; hoặc Chủ động nếu bạn đang bước vào kỳ thực tập.)</li>
  <li><strong>Chọn Ưu tiên 2 — "nút thắt giao tiếp hoặc xã hội" (từ Chương 3–7):</strong> Ghép thói quen học tập với MỘT kỹ năng hướng ra ngoài (ví dụ: Dám nói ý kiến, Tự tin / Thang tiếp xúc, Trò chuyện &amp; nhóm bạn lặp lại, hoặc Chủ động). Ghép 1 mảng học một mình + 1 mảng giao tiếp chạy rất êm vì chúng không tranh nhau cùng một khung 20 phút ở bàn học.</li>
  <li><strong>Cân nhắc thật lòng xem có nên thêm Ưu tiên 3 (chỉ dạng nhánh nhẹ) không:</strong> Chỉ thêm mảng thứ 3 khi: (a) một trong hai mảng đầu đã có nền khá ổn, HOẶC (b) Ưu tiên 3 là <strong>nhánh nhẹ, ít ma sát</strong> như duy trì giọng Hà Nội 15 phút × 3 buổi/tuần (<a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-8-7-ke-hoach-30-ngay">Bài 8.7</a>) hay đi đều 1 buổi CLB/tuần (<a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-6-2-noi-gap-lap-lai">Bài 6.2</a>). Nếu kỳ này bạn đang nặng lịch hoặc học lại từ 2 môn trở lên, <strong>chỉ chọn đúng 2 mảng</strong> — làm xong trọn vẹn 2 mảng luôn thắng bỏ dở cả 3.</li>
  <li><strong>Viết rõ dòng "Tạm gác sang vòng 90 ngày sau":</strong> Ghi tên 4–5 mảng còn lại xuống cuối trang để chính thức cho phép bản thân không phải lo về chúng trong 13 tuần tới.</li>
</ol>

<p><strong>(d) Ví dụ mẫu đã điền — Thẻ chốt điểm xuất phát Ngày 1 &amp; chọn ưu tiên của Minh:</strong> Gặp <strong>Minh (ví dụ hư cấu)</strong>, sinh viên IT năm 3 hướng nội đang học tại Hà Nội (quê một tỉnh miền Trung), học kỳ này làm đồ án nhóm SWP391 và chuẩn bị đi OJT kỳ sau. Hãy xem cách Minh chọn <strong>2 mảng chính + 1 nhánh nhẹ</strong> và gác gọn 4 mảng còn lại:</p>

<pre><code class="language-text">CHỐT ĐIỂM XUẤT PHÁT NGÀY 1 &amp; CHỌN ƯU TIÊN — MINH (VÍ DỤ HƯ CẤU, SV IT NĂM 3)
Khung thời gian: 90 ngày (13 tuần: Tuần 1-13) | Trọng tâm: Đồ án SWP391 + chuẩn bị OJT

1. ẢNH CHỤP ĐIỂM XUẤT PHÁT ĐÃ CHỐT CỨNG (từ Bài 0.1, cập nhật hôm nay để so Ngày 90)
   - 1. Kỷ luật:                 4/10  (Ngồi bàn học 3 tối/tuần; ngủ ~01h00 các tối có lab)
   - 2. Kiểm soát trì hoãn:      3/10  (Hay để sát hạn 1 ngày mới mở bài code khó)
   - 3. Tự tin:                  4/10  (Thoải mái với 1 bạn thân; căng thẳng khi họp nhóm)
   - 4. Dám nói ý kiến:          3/10  (1 tin nhắn chat trong 2 tuần; 0 lần nói thành tiếng)
   - 5. Trò chuyện &amp; kết nối:    5/10  (Nói chuyện với 2 bạn cùng phòng; ít mở lời trên lớp)
   - 6. Giọng nói rõ ràng:       5/10  (Đã qua Chương 8; thanh điệu hơi trượt khi nói nhanh)
   - 7. Chủ động:                4/10  (Làm xong việc được giao; chưa hay chủ động đề xuất)
   - Tổng điểm xuất phát:       28/70
   - Số liệu 1 tuần thật:        6,0 giờ học tập trung | 1 lần góp ý (Bậc 1) | 3 cuộc trò chuyện
   - Tệp ghi âm chốt mốc:        2026-12-07_d01_baseline.m4a (lưu trong 00-milestones/)

2. BA MẢNG ƯU TIÊN 90 NGÀY (2 mảng chính + 1 nhánh nhẹ — tối đa 3)
   - Ưu tiên 1 (Chính): Kiểm soát trì hoãn (Ch 2) -&gt; Hết cảnh 23h59 mới chạy lab &amp; SWP391.
   - Ưu tiên 2 (Chính): Dám nói ý kiến (Ch 4)     -&gt; Dám hỏi bài &amp; nêu lỗi bình tĩnh khi họp nhóm.
   - Ưu tiên 3 (Nhẹ):   Giọng nói rõ / Hà Nội (Ch 8) -&gt; 3 buổi nhẹ 15 phút/tuần để giữ độ rõ.

3. CHỦ ĐỘNG TẠM GÁC SANG VÒNG 90 NGÀY SAU (không áy náy!)
   - Kỷ luật (được kéo lên gián tiếp qua Ưu tiên 1), Tự tin (tăng dần qua số lượt Ưu tiên 2),
     Trò chuyện &amp; Chủ động (đưa vào Vòng 2 khi Ưu tiên 1 và 2 đã chạy đều).</code></pre>

<p><strong>(e) Nếu cả 7 mảng của bạn đều đang ở mức 2–3/10 và mảng nào cũng thấy gấp thì sao?</strong> Khi mọi thứ đều thấp, cố cứu cả 7 mảng cùng lúc là cách nhanh nhất để cả 7 vẫn nằm ở mức 2/10. Hãy chọn <strong>hai nút thắt nền gỡ dây chuyền</strong>: gần như luôn là <strong>Kiểm soát trì hoãn hoặc Kỷ luật</strong> (để việc học và giấc ngủ ổn định trước) cộng với <strong>MỘT kỹ năng giao tiếp/giọng nói nhỏ</strong> (để bạn không tự cô lập). Đồng thời hãy giữ rõ một nguyên tắc an toàn: nếu bạn rơi vào trạng thái buồn chán, kiệt sức hoặc mất hứng thú phần lớn thời gian trong ngày, gần như mỗi ngày kéo dài <strong>hơn 2 tuần</strong>, hãy đi khám hoặc tìm hỗ trợ chuyên môn (qua cơ sở y tế, hoặc hỏi Phòng Công tác sinh viên tại cơ sở bạn học về kênh tư vấn tâm lý hiện có) — <strong>kể cả khi bạn vẫn lập được kế hoạch và vẫn đi học bình thường</strong>. Nếu có bất kỳ ý nghĩ tự làm hại bản thân nào, hãy tìm giúp <strong>NGAY LẬP TỨC</strong> bằng cách gọi <strong>115</strong> hoặc tới cơ sở y tế gần nhất, đồng thời báo cho người thân tin cậy. Bạn cũng có thể đọc bình thản <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-3-5-khi-nao-can-giup">Bài 3.5 — Khi nào cần tìm người giúp thật</a> để xem các bước cụ thể.</p>

<h3>📐 Chuyển mong muốn thành mục tiêu hành vi đo được</h3>
<p><strong>(a) Nó là gì và mức độ bằng chứng.</strong> Một <strong>mục tiêu hành vi đo được (measurable behavioral goal)</strong> chuyển mong muốn mơ hồ trong đầu (<em>"mạnh dạn hơn"</em>, <em>"chăm học hơn"</em>) thành ba mảnh cụ thể: (1) một <strong>hành động quan sát được hằng tuần</strong> mà chiếc camera quay lại có thể đếm thẳng (làm gì, mấy lần, bao lâu, kèm bậc nhỏ hơn cho ngày còn ngại), (2) ba <strong>mốc tiến độ Ngày 30 / Ngày 60 / Ngày 90</strong> tăng dần, và (3) một <strong>kế hoạch nếu–thì</strong> ghép cùng <strong>trở ngại WOOP</strong>. Cần tách rạch ròi từng cơ sở nghiên cứu và mức bằng chứng riêng của nó:</p>
<ul>
  <li><strong>Implementation intentions (kế hoạch "nếu… thì…" cho điểm kích hoạt — bằng chứng mạnh):</strong> <strong>Peter Gollwitzer (1999)</strong> và phân tích gộp của <strong>Gollwitzer &amp; Sheeran (2006)</strong> (94 phép thử độc lập, hiệu ứng mức trung bình–lớn, <em>d</em> ≈ 0,65 lên việc đạt mục tiêu) cho thấy việc định rõ <em>Khi [tình huống/giờ/nơi], tôi sẽ [hành động]</em> thu hẹp rõ rệt khoảng cách giữa ý định và hành động.</li>
  <li><strong>WOOP / MCII (Mental Contrasting with Implementation Intentions — hình dung đối chiếu kết hợp kế hoạch nếu–thì — bằng chứng vừa, trình bày định tính):</strong> Do <strong>Gabriele Oettingen</strong> phát triển (<strong>Wish – Mong muốn, Outcome – Kết quả, Obstacle – Trở ngại, Plan – Kế hoạch</strong>), kỹ thuật này ghép việc hình dung đích đến thực tế với việc gọi tên thẳng <em>trở ngại chính bên trong/bên ngoài</em> rồi mới viết câu nếu–thì.</li>
  <li><strong>Coping planning (kế hoạch ứng phó chướng ngại — nhánh nghiên cứu riêng, có cơ sở chủ yếu ở hành vi sức khoẻ, dùng như lời khuyên thực hành):</strong> Câu <em>"Nếu gặp trở ngại X thì tôi làm phương án dự phòng Y"</em> (<strong>Sniehotta, Scholz &amp; Schwarzer, 2005</strong>) KHÔNG nằm trong 94 phép thử của Gollwitzer &amp; Sheeran (2006) mà là nhánh riêng, chủ yếu đo ở hành vi sức khoẻ như tập thể dục và được dùng ở đây như mẹo thực hành rất hữu ích cho sinh viên.</li>
  <li><strong>Lý thuyết động lực theo thời gian (Temporal Motivation Theory — Piers Steel, 2007; Steel &amp; König, 2006 — suy ra thực hành từ lý thuyết):</strong> Mô hình viết gọn là <code>Động lực = (Kỳ vọng × Giá trị) / (1 + Bốc đồng × Độ trễ)</code>. Lấy ví dụ một sinh viên IT ngồi làm bài lab backend khó: <strong>Kỳ vọng</strong> là mức độ bạn tin mình làm được (chia một lỗi lớn thành việc con 25 phút giúp tăng Kỳ vọng); <strong>Giá trị</strong> là mức độ kết quả đáng giá với bạn (qua môn đang học lại); <strong>Bốc đồng</strong> là mức độ dễ bị cám dỗ kéo đi (điện thoại nằm ngay cạnh bàn); còn <strong>Độ trễ</strong> là cảm giác phần thưởng hay hạn chót còn bao xa (Ngày 90 xa tới ba tháng, còn điểm tuần tối Chủ nhật thì ở ngay trước mắt). Lý thuyết gợi ý rằng đặt các mốc gần hơn (như điểm tuần và mốc Ngày 30/60/90) có thể giúp giảm cảm giác xa xôi — đây là <strong>suy ra thực hành từ lý thuyết</strong>, không phải bằng chứng thí nghiệm trực tiếp cho mốc 30/60/90.</li>
  <li><strong>Ảo tưởng lập kế hoạch (planning fallacy — Kahneman &amp; Tversky, 1979; Buehler, Griffin &amp; Ross, 1994 — bằng chứng mạnh):</strong> Nghiên cứu cho thấy sinh viên thường ước lượng thời gian làm bài quá lạc quan và đánh giá cao sức chịu tải của mình — nên mục tiêu tháng đầu trông hơi "dễ" trên giấy mới là mức chuẩn.</li>
</ul>

<p><strong>(b) Vì sao mục tiêu hành vi thắng mong muốn cảm tính (liên tưởng đời thường).</strong> Tự nhủ <em>"90 ngày tới mình muốn tự tin hơn"</em> giống như ra lệnh cho trình biên dịch <em>"làm cho app chạy nhanh lên."</em> Không có dòng lệnh cụ thể, cũng không có bài kiểm thử nào chạy được! Viết <em>"Mỗi tuần chuẩn bị sẵn 1 câu hỏi trước giờ học/họp và thực hiện ít nhất 2 lượt (Tuần 1–4: Bậc 1 hỏi bạn ngồi cạnh hoặc nhắn góp ý rõ trong nhóm chat; Tuần 5–13: Bậc 2 nói thành tiếng trong lớp/cuộc họp)"</em> vừa cho bạn đúng thao tác cần làm, vừa có tiêu chí Đạt/Chưa đạt rõ ràng — ngay cả hôm tay bạn còn hơi run.</p>

<table>
  <thead>
    <tr>
      <th>Mảng (Bài 0.1)</th>
      <th>Mong muốn mơ hồ (không đo được)</th>
      <th>Mục tiêu hành vi hằng tuần đo được (bậc khởi đầu → bậc mục tiêu)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Kỷ luật</strong></td>
      <td>"Kỷ luật hơn và ngủ sớm hơn."</td>
      <td>Hoàn thành khối học 25 phút ở khung giờ cố định 5 ngày/tuần (bản sàn 5–8 phút) + tắt đèn đi ngủ trước 23h30 ít nhất 5 tối/tuần.</td>
    </tr>
    <tr>
      <td><strong>2. Kiểm soát trì hoãn</strong></td>
      <td>"Hết lười và hết trì hoãn bài code."</td>
      <td>Bắt đầu việc khó nhất bằng 1 lượt Pomodoro 25 phút lúc 19h30 ít nhất 5 ngày/tuần (bản sàn 5–8 phút) và mở mọi bài lab sớm &gt;= 4 ngày trước hạn.</td>
    </tr>
    <tr>
      <td><strong>3. Tự tin</strong></td>
      <td>"Đừng ngại và đừng run nữa."</td>
      <td>Làm 2 lượt thang tiếp xúc/tuần (bỏ 1 hành vi an toàn như ngồi bàn cuối cúi mặt) + ghi 1 bảng suy nghĩ CBT hoặc 1 thắng lợi nhỏ 5 ngày/tuần.</td>
    </tr>
    <tr>
      <td><strong>4. Dám nói ý kiến</strong></td>
      <td>"Mạnh dạn phát biểu hơn trong lớp."</td>
      <td>Đạt &gt;= 2 lượt/tuần: <em>Bậc khởi đầu (Tuần 1–4)</em> = viết câu hỏi ra giấy rồi hỏi bạn bên cạnh hoặc nhắn ý rõ trong nhóm chat; <em>Bậc mục tiêu (Tuần 5–13)</em> = nói thành tiếng trong lớp/họp hoặc dùng 1 kịch bản DESC.</td>
    </tr>
    <tr>
      <td><strong>5. Trò chuyện &amp; kết nối</strong></td>
      <td>"Kết thật nhiều bạn mới."</td>
      <td>Đi đều 1 buổi CLB/nhóm học lặp lại hằng tuần + chủ động mở 2 cuộc trò chuyện thật (&gt;= 3 lượt qua lại) bằng 1 câu mở theo bối cảnh &amp; 1 câu hỏi tiếp nối.</td>
    </tr>
    <tr>
      <td><strong>6. Giọng nói rõ ràng</strong></td>
      <td>"Nói giọng Hà Nội chuẩn như phát thanh viên."</td>
      <td>Chạy 3 buổi shadowing/luyện âm × 15 phút/tuần + lưu 1 bản ghi âm có ngày/tuần + nói 1 câu giọng Hà Nội bình tĩnh ngoài đời/ngày (giữ đúng chính tả viết).</td>
    </tr>
    <tr>
      <td><strong>7. Chủ động</strong></td>
      <td>"Chủ động hơn khi đi OJT."</td>
      <td>Gửi 1 tin cập nhật tiến độ trước khi bị hỏi + dùng công thức "em thấy – em đề xuất – em làm được" 1 lần/tuần (hoặc hỏi 1 câu đã tự tìm 15–30 phút).</td>
    </tr>
  </tbody>
</table>

<p><strong>(c) Cách làm từng bước để viết 2–3 mục tiêu hành vi trong 10 phút:</strong></p>
<ol>
  <li><strong>Chạy "Bài kiểm camera" (Camera Test):</strong> Nếu một chiếc camera im lặng quay lại tuần của bạn, nó có đếm được bạn đã làm hành vi đó mà không cần hỏi "bạn thấy thế nào" không? Nếu câu mục tiêu còn chữ <em>"cảm thấy tự tin"</em>, <em>"cố gắng hơn"</em>, <em>"tích cực hơn"</em>, hãy đổi sang số phút, số lượt hoặc tệp sản phẩm.</li>
  <li><strong>Gài sẵn bậc khởi đầu nhỏ hơn cho mọi mục tiêu có hành động nói:</strong> Đừng nhảy từ con số 0 lên giơ tay trước 40 người ngay Tuần 1. Hãy đặt Tuần 1–4 ở bậc nhỏ hơn (viết câu hỏi ra giấy, hỏi 1–1 bạn ngồi cạnh, nhắn góp ý rõ trong nhóm chat) rồi mới bước lên nói thành tiếng ở Tuần 5–13 khi tâm lý đã êm hơn.</li>
  <li><strong>Chốt 3 mốc thực tế Ngày 30 / Ngày 60 / Ngày 90:</strong> Coi Ngày 30 là <em>"cài xong nhịp ở bậc khởi đầu"</em>, Ngày 60 là <em>"nhích lên một bậc và sống sót qua tuần thi/deadline căng"</em>, còn Ngày 90 là <em>"thói quen đều tay + điểm 0–10 và bản ghi âm đổi rõ rệt."</em></li>
  <li><strong>Đi trọn đủ 4 bước WOOP cho mỗi mảng ưu tiên:</strong> Trước hết, viết một dòng cho <strong>W — Mong muốn (Wish)</strong> (điều bạn muốn đạt trong 90 ngày này) và <strong>O — Kết quả (Outcome)</strong> — rồi dừng lại <strong>hình dung 1 phút</strong> cảm giác buổi tối và học kỳ nhẹ nhõm thế nào khi kết quả đó thành hiện thực. Chỉ <em>sau khi</em> đã hình dung Kết quả, bạn mới gọi thẳng tên <strong>O — Trở ngại (Obstacle)</strong> hay phá lịch nhất (ví dụ: <em>"đi lab về mệt chỉ muốn mở game"</em> hay <em>"cứng họng ngay trước lúc bật mic họp Google Meet"</em>) và viết <strong>P — Kế hoạch (Plan)</strong> theo mẫu nếu–thì + ứng phó.</li>
</ol>

<p><strong>(d) Ví dụ mẫu đã điền — Bảng mục tiêu hành vi &amp; WOOP của Minh:</strong></p>

<pre><code class="language-text">MỤC TIÊU HÀNH VI ĐO ĐƯỢC 90 NGÀY + WOOP — MINH (VÍ DỤ HƯ CẤU)

[ƯU TIÊN 1 — Kiểm soát trì hoãn (Ch 2) | Xuất phát: 3/10 -&gt; Đích Ngày 90: 6-7/10]
- Hành vi hằng tuần:  Hoàn thành 1 lượt Pomodoro 25 phút cho việc khó nhất (SWP391/môn lõi) lúc 19h30,
                      &gt;= 5 ngày/tuần (bản sàn ngày mệt: 5 phút). Mở mọi bài lab sớm &gt;= 4 ngày trước hạn.
- Ba mốc tiến độ:     Ngày 30: 4 tuần liên tiếp đạt &gt;= 5/7 ngày (không bỏ 2 ngày liền).
                      Ngày 60: Vượt tuần thi giữa kỳ bằng bản sàn 5 phút; 0 bài lab nộp sát 23h59.
                      Ngày 90: Giữ nhịp 5-6 ngày/tuần + điểm Bài 0.1 tăng từ 3/10 lên &gt;= 6/10.
- WOOP (W - Mong muốn): Làm đều việc SWP391 và bài lab backend, không còn cảnh cuống cuồng 23h59.
- WOOP (O - Kết quả): Ngủ yên trước 23h30, nộp code sạch sớm và thấy tự hào với học kỳ của mình
                      (Minh dừng lại 1 phút hình dung cảnh gập laptop nhẹ nhõm lúc 22h00).
- WOOP (O - Trở ngại): Thấy lỗi code mơ hồ lúc 19h30 là ngán -&gt; tay tự động mở YouTube/game.
- WOOP (P - Kế hoạch): KHI đến 19h30 tại bàn học, tôi sẽ đặt điện thoại lên kệ sạc ngoài tầm với và
                      bấm giờ 25 phút cho ĐÚNG 1 việc con. NẾU thấy bí/quá tải, tôi làm bước mồi 2 phút
                      (viết 3 dòng mã giả ra giấy) rồi mới quyết định có nghỉ hay không.

[ƯU TIÊN 2 — Dám nói ý kiến (Ch 4) | Xuất phát: 3/10 -&gt; Đích Ngày 90: 6/10]
- Hành vi hằng tuần:  Chuẩn bị sẵn 1 câu hỏi/góp ý trước buổi học hoặc họp + làm &gt;= 2 lượt/tuần.
                      * Tuần 1-4 (Bậc khởi đầu): Hỏi 1-1 bạn ngồi cạnh HOẶC nhắn 1 ý góp ý/báo lỗi
                        có cấu trúc trong nhóm chat SWP391 (vẫn tính 100% là Đạt mục tiêu!).
                      * Tuần 5-13 (Bậc mục tiêu): Ít nhất 2 lượt/tuần gồm &gt;= 1 lượt nói thành tiếng
                        trong họp SWP391 hoặc hỏi giảng viên 1-1 cuối giờ (rồi mới tăng dần trong lớp).
- Ba mốc tiến độ:     Ngày 30: Ghi nhận &gt;= 8 lượt khởi đầu/nói thật, không còn im lặng trong nhóm chat.
                      Ngày 60: Nói thành tiếng bình tĩnh trong &gt;= 4 buổi họp SWP391; dùng 1 kịch bản DESC.
                      Ngày 90: Tổng &gt;= 20 lượt góp ý + điểm Bài 0.1 tăng từ 3/10 lên &gt;= 6/10.
- WOOP (W &amp; O):       Mong muốn: đóng góp bình tĩnh trong họp SWP391. Kết quả (hình dung 1 phút):
                      được nhóm coi là thành viên chủ động thay vì ngồi im dù biết chỗ sửa.
- WOOP (O - Trở ngại): Tim đập nhanh trước khi bật mic ("Nhỡ câu hỏi của mình nghe ngớ ngẩn?").
- WOOP (P - Kế hoạch): KHI ngày mai có họp SWP391 (Thứ 4/Thứ 6), tôi viết sẵn 2 câu góp ý vào khung
                      chuẩn bị 19h55 tối hôm trước (Thứ 3/Thứ 5). NẾU lúc họp bị khựng không kịp nói,
                      tôi gửi nguyên 2 câu đó vào ô chat họp trong vòng 2 phút để ý kiến vẫn đến được.

[ƯU TIÊN 3 (Nhánh nhẹ) — Giọng nói rõ / Hà Nội (Ch 8) | Xuất phát: 5/10 -&gt; Đích Ngày 90: 7/10]
- Hành vi hằng tuần:  3 buổi shadowing/luyện âm x 15 phút/tuần (Thứ 2/4/6 lúc 19h55-20h10; bản sàn
                      3 phút) + 1 tệp ghi âm 45s có ngày/tuần + &gt;= 3 câu giọng Hà Nội ngoài đời/tuần.
- Ba mốc tiến độ:     Ngày 30: 12 buổi luyện + thu bản Ngày 30 đối chiếu bản Ngày 1.
                      Ngày 60: Thu bản duy trì Ngày 60 vẫn rõ thanh ở tốc độ họp nhóm bình thường.
                      Ngày 90: Thu bản Ngày 90 so sánh nghe rõ rệt (vẫn giữ tự nhiên giọng quê ở nhà).
- WOOP (W &amp; O):       Mong muốn: giữ giọng Hà Nội rõ khi thuyết trình/họp. Kết quả (hình dung 1 phút):
                      cả nhóm nghe hiểu phần demo mượt mà không phải hỏi lại.
- WOOP (O - Trở ngại): Phòng ký túc xá ồn lúc 19h55 -&gt; muốn bỏ luôn buổi luyện giọng.
- WOOP (P - Kế hoạch): NẾU phòng ồn lúc 19h55, tôi ra hành lang hoặc cầu thang vắng luyện shadowing
                      âm lượng vừa trong 3 phút (bản sàn ngày bận) và vẫn đánh dấu ô.</code></pre>

<p><strong>(e) Nếu sang Tuần 2 mới phát hiện mục tiêu quá nặng (hoặc quá nhẹ) thì sao?</strong> Điều đó hoàn toàn bình thường — không phải bạn yếu ý chí. Bộ mục tiêu Ngày 1 chỉ là <em>bản nháp v1.0</em>. Sang <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-2-check-in">Bài 9.2 (Check-in hằng tuần)</a> bạn sẽ học đúng công thức chỉnh độ khó: nếu hai tuần liên tiếp chỉ đạt <code>0–1</code> điểm thì cắt đôi khối lượng thay vì bỏ cuộc; nếu hai tuần liên tiếp đạt <code>4/4</code> nhẹ tênh thì nhích lên thêm một bậc nhỏ (ví dụ từ Bậc 1 nhắn chat sang Bậc 2 nói thành tiếng).</p>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Vẽ "Kế hoạch trong mơ của người cầu toàn" (3 tiếng/ngày cho 7 mảng, app tô màu rực rỡ, không chừa chỗ cho ngày mệt).</strong> Dưới tác động của <strong>ảo tưởng lập kế hoạch</strong> (Kahneman &amp; Tversky, 1979; Buehler và cộng sự, 1994), nhiều bạn tốn ba ngày dựng bảng Notion cầu kỳ cho lịch 2,5 tiếng/ngày mà chỉ chạy nổi vào ngày nghỉ lễ. Hễ đụng một bài tập lớn, tờ lịch trong mơ lập tức vỡ vụn. Một tờ kế hoạch 1 trang giản dị, gói gọn trong <strong>45 phút/ngày</strong> cho <strong>2–3 mảng ưu tiên</strong> mà bạn chạy thật được 5–6 ngày/tuần sẽ thắng tuyệt đối mọi kế hoạch 3 tiếng nằm trên giấy.</p>
</div>

<h3>⏱️ Thiết kế lịch 45 phút/ngày (kèm bản sàn ngày mệt)</h3>
<p><strong>(a) Nó là gì và mức độ bằng chứng.</strong> <strong>Lịch 45 phút/ngày</strong> phân bổ một ngân sách thời gian cố định, vừa sức là 45 phút mỗi ngày cho 2–3 mảng ưu tiên cùng 5 phút nhật ký tối, đi kèm một <strong>bản sàn ngày mệt 10 phút</strong> định sẵn cho tuần thi, hôm chạy đồ án căng hay tối kiệt sức. Cần nói thẳng: các con số cụ thể — <strong>45 phút/ngày</strong> bản chuẩn, <strong>10 phút/ngày</strong> bản sàn và tỷ lệ 25 + 15 + 5 — là <strong>gợi ý thực hành khởi đầu (tự chỉnh sau 1–2 tuần cho khớp lịch thật của bạn)</strong>, không phải con số cố định từ nghiên cứu. Phần có cơ sở khoa học và khung bài học đứng phía sau nó gồm:</p>
<ul>
  <li><strong>Đóng khung thời gian (time-boxing) &amp; Pomodoro (kỹ thuật thực hành từ <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-2-3-time-boxing">Bài 2.3</a>):</strong> Gán cho mỗi mảng một khung giờ rõ (như lượt Pomodoro 25 phút của Francesco Cirillo cuối thập niên 1980) biến danh sách việc mơ hồ thành cuộc hẹn có giờ mở đầu và kết thúc.</li>
  <li><strong>Xếp chồng thói quen &amp; phiên bản tí hon (BJ Fogg, <em>Tiny Habits</em>, 2019/2020, <code>B = MAP</code>; James Clear, <em>Atomic Habits</em>, 2018 — mô hình &amp; lời khuyên thực hành):</strong> Neo khung 45 phút vào một việc chắc chắn diễn ra mỗi ngày (như ngay sau bữa tối lúc 19h30) tạo ra <strong>Lời nhắc (Prompt)</strong> bền bỉ, còn bản sàn 10 phút giảm ma sát <strong>Khả năng (Ability)</strong> vào tối mệt để bạn giữ quy tắc thực hành <strong>"không bỏ hai lần liền"</strong> của James Clear (cũng khớp phát hiện của Lally và cộng sự, 2010: lỡ một buổi không làm hỏng đường cong thói quen).</li>
  <li><strong>Giấc ngủ là nền không đánh đổi (khuyến nghị NHS):</strong> Trang hướng dẫn giấc ngủ của <strong>NHS</strong> cho biết người lớn thường cần khoảng <strong>7–9 tiếng ngủ</strong> và thiếu ngủ ảnh hưởng rõ rệt tới sự tập trung và tâm trạng. Vào cuối ngày khi đã mệt, nhiều người dễ chọn việc ít tốn sức như lướt điện thoại (lưu ý: giả thuyết cũ về "cạn kiệt ý chí / decision fatigue" của Baumeister và cộng sự 1998 <em>còn đang tranh luận</em> sau khi thí nghiệm lặp lại nhiều phòng lab của Hagger và cộng sự 2016 cho hiệu ứng gần bằng 0 — nên ta không coi ý chí như cục pin cạn dần, mà đơn giản đặt khung tập sớm hơn 23h30 và bảo vệ giấc ngủ!).</li>
</ul>

<p><strong>(b) Vì sao 45 phút/ngày dễ sống chung nhất (liên tưởng đời thường).</strong> Hãy coi thời gian trong ngày giống tiền sinh hoạt hàng tháng của sinh viên. Nếu bạn chi kín 100% từng đồng không chừa quỹ dự phòng, chỉ một lần thủng lốp xe là âm nợ cả tháng. Sinh viên IT vốn đã tốn 6–9 tiếng mỗi ngày cho lên lớp, làm lab, đi lại hoặc làm thêm. Dành đúng <strong>45 phút tập trung/ngày</strong> (chưa tới 5% thời gian thức, lại có bản sàn khẩn cấp 10 phút) vẫn lọt êm vào tuần chạy đồ án SWP391 hay kỳ OJT — và 45 phút × 6 ngày/tuần × 13 tuần cộng dồn thành gần <strong>60 giờ rèn luyện có chủ đích</strong> trong một học kỳ.</p>

<p><strong>(c) Cách làm từng bước để xếp 2–3 mảng vào 45 phút/ngày không bị quá tải:</strong></p>
<ol>
  <li><strong>Chọn MỘT khung tập chính (40 phút) + MỘT khung ghi tối ngắn (5 phút):</strong> Với đa số sinh viên đang học trên trường, <strong>19h30–20h10</strong> (sau cơm tối, trước khi buồn ngủ) + <strong>21h45–21h50</strong> (nhật ký 3 dòng &amp; đánh dấu bảng treo tường) chạy rất gọn. Nếu bạn đang đi OJT toàn thời gian (8h30–17h30), hãy tách 45 phút thành <strong>15 phút chuẩn bị buổi sáng + 15 phút giao tiếp/luyện câu giờ nghỉ trưa + 15 phút ôn bài &amp; nhật ký tối</strong> — tổng vẫn đúng 45 phút!</li>
  <li><strong>Chia khung 40 phút thật thoáng:</strong>
    <ul>
      <li><em>Nếu chọn 2 mảng ưu tiên (mặc định khuyên dùng):</em> Chạy <strong>25 phút Ưu tiên 1 + 15 phút Ưu tiên 2</strong> (cộng 5 phút nhật ký tối = <strong>45 phút</strong>).</li>
      <li><em>Nếu chọn 2 mảng chính + 1 nhánh nhẹ (tối đa 3):</em> ĐỪNG nhồi cả 3 vào cùng một tối. Giữ Ưu tiên 1 hằng ngày (<strong>25 phút</strong>), rồi <strong>luân phiên</strong> chuẩn bị Ưu tiên 2 (15 phút vào Thứ 3/5/7) và nhánh nhẹ Ưu tiên 3 (15 phút vào Thứ 2/4/6), cộng 5 phút nhật ký tối = <strong>đúng 45 phút mỗi ngày</strong>.</li>
    </ul>
  </li>
  <li><strong>Dành 20 phút tối Chủ nhật cho review rubric &amp; check-in:</strong> Tối Chủ nhật, đổi khung 15 phút phụ thành buổi chấm rubric 15 phút (<a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-2-check-in">Bài 9.2</a>) và dùng 5 phút lúc <strong>20h30</strong> gửi báo cáo 3 dòng cho người đồng hành.</li>
  <li><strong>Viết sẵn bản sàn ngày mệt 10 phút ngay hôm nay:</strong> Chốt trước tối 10 phút làm đúng gì (ví dụ: <strong>8 phút</strong> Ưu tiên 1 + <strong>2 phút</strong> nhật ký với kế hoạch 2 mảng, hoặc <strong>5 phút</strong> Ưu tiên 1 + <strong>3 phút</strong> mảng phụ/luyện giọng + <strong>2 phút</strong> ghi 1 dòng nhật ký &amp; đánh dấu <code>[o]</code> trên bảng tường nếu bạn có 3 mảng). Nhờ vậy, 22h15 sau một buổi lab mệt rã rời, bạn không phải ngồi đấu tranh tư tưởng xem có bỏ hẳn hay không.</li>
</ol>

<p><strong>(d) Ví dụ mẫu đã điền — Lịch 45 phút/ngày của Minh (cộng đúng 45 phút mỗi ngày):</strong></p>

<pre><code class="language-text">LỊCH 45 PHÚT/NGÀY — MINH (VÍ DỤ HƯ CẤU, 2 MẢNG CHÍNH + 1 NHÁNH NHẸ)
Gợi ý khởi đầu (tự chỉnh sau 1-2 tuần) | Ranh giới giấc ngủ: tắt đèn 23h30

=== NGÀY BÌNH THƯỜNG (TỔNG = ĐÚNG 45 PHÚT MỖI NGÀY) ===
[Thứ 2 / Thứ 4 / Thứ 6 — Ưu tiên 1 hằng ngày + Nhánh nhẹ Ưu tiên 3 + Nhật ký]
  19h30 - 19h55 (25p) | Ưu tiên 1 (Trì hoãn): 1 Pomodoro cho việc khó nhất (SWP391/môn lõi)
                      |   (Điện thoại sạc trên kệ ngoài tầm với; chốt 1 việc con trước khi bấm giờ)
  19h55 - 20h10 (15p) | Ưu tiên 3 (Giọng rõ): 5p cặp âm + 7p shadowing Hà Nội + 3p ghi âm/ghi chú
  21h45 - 21h50 ( 5p) | Nhật ký tối (3 dòng) + đánh dấu [X] lên bảng treo tường

[Thứ 3 / Thứ 5 / Thứ 7 — Ưu tiên 1 hằng ngày + Chuẩn bị Ưu tiên 2 + Nhật ký]
  19h30 - 19h55 (25p) | Ưu tiên 1 (Trì hoãn): 1 Pomodoro cho việc khó nhất (SWP391/môn lõi)
  19h55 - 20h10 (15p) | Ưu tiên 2 (Dám nói): Viết 1 câu hỏi lớp/họp hoặc nháp DESC, đọc to 2 lượt
                      |   (Lượt nói thật diễn ra trong giờ học / họp nhóm ban ngày!)
  21h45 - 21h50 ( 5p) | Nhật ký tối (3 dòng) + đánh dấu [X] lên bảng treo tường

[Chủ nhật — Ưu tiên 1 + Chấm Rubric tuần + Check-in người đồng hành]
  19h30 - 19h55 (25p) | Ưu tiên 1 (Trì hoãn): Xếp hạn nộp tuần tới + 1 khối khởi động ngắn
  20h00 - 20h15 (15p) | Chấm rubric tuần 0-4 điểm &amp; chạy review 15 phút (Bài 9.2)
  20h30 - 20h35 ( 5p) | Gửi báo cáo 3 dòng tối Chủ nhật cho người đồng hành Kiên

=== BẢN SÀN NGÀY MỆT / TUẦN THI (TỔNG = 10 PHÚT — VẪN TÍNH ĐÃ CÓ MẶT [o]) ===
  - 5 phút: Ưu tiên 1 — mở việc khó nhất và làm 1 việc con siêu nhỏ (chạy HẰNG NGÀY, không bỏ!)
  - 3 phút: Mảng phụ — Thứ 2/4/6: 3p shadowing giọng nhẹ; Thứ 3/5/7: 3p gạch 1 câu hỏi lớp/họp;
                       Chủ nhật: 3p tổng hợp nhanh điểm tuần
  - 2 phút: Ghi 1 dòng nhật ký + đánh dấu [o] lên bảng tường (vẫn đi ngủ trước 23h30!)

=== KIỂM TRA MÔI TRƯỜNG (từ Bài 1.4) ===
  - 19h25 cắm sạc điện thoại xa bàn | Bảng theo dõi giấy dán ngay trên bàn | Bút kẹp sẵn vào sổ.</code></pre>

<p><strong>(e) Nếu bạn có lịch học buổi tối, đi làm thêm theo ca hoặc giờ giấc thay đổi liên tục thì sao?</strong> Đừng trói kế hoạch vào một con số giờ cố định hay bị lịch học đè! Thay vì <em>"19h30 mỗi ngày"</em>, hãy neo khung 40 phút vào một <strong>sự kiện chắc chắn xảy ra</strong> bất kể ca học: <em>"Trong vòng 20 phút sau khi ăn bữa chính"</em> hoặc <em>"Ngay sau khi tắm lúc về phòng"</em> — và cài <strong>lịch 2 khung</strong> (Khung A: 19h30 ngày bình thường; Khung B: 07h15 buổi sáng các hôm có ca tối). Còn nếu cả một tuần bị xáo trộn vì ốm hay về quê, bạn sẽ áp quy trình khởi động lại 3 bước ở <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-3-vuot-tuong">Bài 9.3</a>.</p>

<h3>📊 Dựng rubric tuần 0–4 điểm cho từng mảng ưu tiên</h3>
<p><strong>(a) Nó là gì và mức độ bằng chứng.</strong> <strong>Rubric tuần 0–4 điểm (weekly 0–4 behavioral rubric)</strong> là bảng tiêu chí gồm năm nấc (<code>0</code>, <code>1</code>, <code>2</code>, <code>3</code>, <code>4</code>) viết <em>trước khi bắt đầu</em> cho từng mảng ưu tiên, để mỗi tối Chủ nhật bạn đổi các dấu tích trên bảng tường, dòng nhật ký và bản ghi âm thành một con số khách quan (tối đa <strong>8 điểm</strong> nếu chọn 2 mảng, hoặc <strong>12 điểm</strong> nếu chọn 3 mảng). Việc ghi chép và đối chiếu hành vi quan sát được theo tiêu chí rõ ràng dựa trên thực hành <strong>tự theo dõi hành vi (behavioral self-monitoring)</strong> — một thành phần thực hành thường dùng trong CBT (<strong>Aaron Beck</strong>, thập niên 1960; tài liệu tự trợ giúp của <strong>NHS</strong>) giúp bạn nhìn lại sự thật quan sát được thay vì chấm tuần theo cảm xúc nhất thời. Còn riêng thang chia <strong>5 nấc 0–4</strong> (cùng vùng Đạt gợi ý <code>&gt;= 6/8</code> hoặc <code>&gt;= 9/12</code>) là <strong>mẹo thiết kế thực hành của khoá (gợi ý khởi đầu — tự chỉnh sau 1–2 tuần)</strong>, không phải thang đo lâm sàng chuẩn hoá.</p>

<p><strong>(b) Vì sao rubric 0–4 thắng kiểu chấm Đạt/Trượt (liên tưởng đời thường).</strong> Hãy tưởng tượng một bài thực hành lập trình ở trường chỉ chấm đúng 0 hoặc 10: qua 8/10 bộ test vẫn nhận điểm 0! Rất nhiều sinh viên tự chấm thói quen của mình y hệt vậy — hễ lỡ 1 trong 7 ngày là não hét lên <em>"Đứt chuỗi rồi, hỏng bét!"</em> rồi bỏ luôn hai tuần. <strong>Rubric 0–4</strong> hoạt động như bảng chấm điểm công bằng: <code>3/4</code> đã là tuần Đạt mục tiêu vững vàng, <code>2/4</code> ghi nhận trung thực phần bạn vẫn giữ được giữa tuần bận, <code>1/4</code> công nhận công sức chạy bản sàn 10 phút hoặc bậc khởi đầu, còn <code>0/4</code> chỉ là tín hiệu gỡ lỗi trung tính — tuyệt đối không phải lời phán xét nhân cách.</p>

<p><strong>(c) Cách làm từng bước để dựng rubric 0–4 cho từng mảng:</strong></p>
<ol>
  <li><strong>Viết mức <code>3</code> TRƯỚC TIÊN — tuần "Đạt mục tiêu" thực tế:</strong> Tuyệt đối không đặt mức <code>3</code> là hoàn hảo 7/7 ngày! Hãy đặt mức <code>3</code> đúng với một tuần đi học ổn định, bền sức (gợi ý: <strong>5–7 ngày/tuần</strong>, chủ yếu bản đủ và chưa đủ điều kiện mức 4, với thói quen hằng ngày; <strong>2 lượt/tuần</strong> với kỹ năng nói/giao tiếp; hoặc <strong>3 buổi/tuần</strong> với nhánh nhẹ).</li>
  <li><strong>Viết mức <code>4</code> — "Vững + Bền sức" (KHÔNG cổ vũ kiệt sức!) tách bạch hẳn với mức <code>3</code>:</strong> Mức <code>4</code> yêu cầu chạy đều <em>cộng thêm</em> tiêu chí chất lượng (ví dụ 6–7 ngày, không bỏ 2 ngày liền và mở mọi bài lab sớm) — <em>không bao giờ</em> đặt tiêu chí thức khuya hay hy sinh giấc ngủ để lấy 4 điểm.</li>
  <li><strong>Viết mức <code>2</code> ("Đạt một phần") và mức <code>1</code> ("Giữ được bản sàn / bậc khởi đầu"):</strong> Ghi rõ bản sàn ngày mệt (<code>[o]</code>) và <strong>bậc khởi đầu Bậc 1</strong> (hỏi bạn ngồi cạnh, viết câu hỏi ra giấy, nhắn rõ trong nhóm chat) đều được tính điểm thật, đồng thời rà xem mọi tình huống thực tế đều rơi vào đúng một mức rõ ràng! Với người rất ngại trong Tuần 1–4, hoàn thành đủ lượt Bậc 1 thậm chí được tính thẳng mức <code>3/4</code> để lấy đà.</li>
  <li><strong>Viết mức <code>0</code> thật trung tính:</strong> Chỉ ghi sự thật quan sát được (ví dụ: <em>"0–1 ngày"</em> hoặc <em>"0 lượt"</em>) kèm ghi chú nhắc nhở: <em>"Tín hiệu thu nhỏ phạm vi hoặc soi trở ngại ở Bài 9.2 — không tự trách."</em></li>
</ol>

<h4>Mẫu gợi ý khung rubric tuần 0–4 theo 3 loại hành vi (chép ra và thay bằng mảng ưu tiên của bạn)</h4>
<table>
  <thead>
    <tr>
      <th>Điểm</th>
      <th>Ý nghĩa chung</th>
      <th>Loại A · Thói quen hằng ngày (Kỷ luật, Trì hoãn, ghi Tự tin hằng ngày)</th>
      <th>Loại B · Kỹ năng theo lượt/tuần (Dám nói, Trò chuyện, Chủ động, tiếp xúc Tự tin)</th>
      <th>Loại C · Nhánh theo buổi/tuần (Luyện giọng 3 buổi, đi CLB/nhóm học)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>0</strong></td>
      <td>Chưa chạy (tín hiệu gỡ lỗi)</td>
      <td>0–1 ngày đạt</td>
      <td>0 lượt thực hiện và 0 chuẩn bị</td>
      <td>0 buổi hoàn thành</td>
    </tr>
    <tr>
      <td><strong>1</strong></td>
      <td>Giữ được bản sàn / bậc khởi đầu</td>
      <td>2–3 ngày đạt (chủ yếu bản sàn 5–10p)</td>
      <td>1 bước chuẩn bị HOẶC 1 lượt Bậc 1 khởi đầu</td>
      <td>1 buổi (bản đủ hoặc bản sàn ngắn)</td>
    </tr>
    <tr>
      <td><strong>2</strong></td>
      <td>Đạt một phần (tuần nhiều việc)</td>
      <td>4 ngày (xen đủ + sàn), HOẶC &gt;= 5 ngày nhưng chủ yếu bản sàn</td>
      <td>Chỉ 1 lượt ở bậc mục tiêu, HOẶC số lượt Bậc 1 chưa đủ mức 3</td>
      <td>2 buổi (hoặc đủ 3 buổi nhưng thiếu tệp ghi âm/kiểm tra)</td>
    </tr>
    <tr>
      <td><strong>3</strong></td>
      <td><strong>Đạt mục tiêu (tuần vững!)</strong></td>
      <td>5–7 ngày, chủ yếu bản đủ, chưa đủ điều kiện mức 4</td>
      <td>&gt;= 2 lượt đúng bậc đang tập (Bậc 1 ở Tuần 1–4; Bậc 2 ở Tuần 5–13)</td>
      <td>Đủ số buổi tuần (vd 3/3) + đủ sản phẩm/ghi chú đi kèm</td>
    </tr>
    <tr>
      <td><strong>4</strong></td>
      <td>Vững + bền sức (không thức đêm)</td>
      <td>6–7 ngày (chủ yếu bản đủ), 0 bỏ 2 ngày liền, + 1 tiêu chí chất lượng (vd mở bài sớm)</td>
      <td>&gt;= 3 lượt tổng cộng gồm 1 lượt nâng cao (vd DESC, câu hỏi nối, đề xuất chủ động)</td>
      <td>Đủ 100% buổi bản đủ + xem lại sản phẩm bình tĩnh + áp dụng ngoài đời nhiều hơn</td>
    </tr>
  </tbody>
</table>
<p><strong>Cách đổi bảng mẫu trên sang mảng khác của bạn:</strong> Chọn cột khớp với cách đếm của mảng bạn chọn rồi thay cụm tổng quát bằng hành vi thật — ví dụ: <strong>Trò chuyện &amp; kết nối</strong> dùng Loại B (mức 3 = đi 1 buổi CLB/nhóm lặp lại + mở 2 cuộc trò chuyện &gt;= 3 lượt qua lại; mức 1 = 1 câu mở ngắn theo bối cảnh); <strong>Chủ động</strong> dùng Loại B (mức 3 = gửi 1 tin cập nhật trước khi bị hỏi + 1 câu hỏi đã tự tìm hoặc 1 lượt "em thấy – em đề xuất – em làm được"; mức 1 = viết nháp sẵn 1 tin cập nhật); <strong>Tự tin</strong> dùng Loại B cho số lượt thang tiếp xúc (mức 3 = 2 lượt bỏ 1 hành vi an toàn) hoặc Loại A cho thói quen ghi 1 dòng suy nghĩ CBT/thắng lợi nhỏ 5 ngày/tuần.</p>

<p><strong>(d) Ví dụ mẫu đã điền — Rubric tuần 0–4 hoàn chỉnh của Minh (sẵn sàng chấm lúc 20h00 Chủ nhật):</strong></p>

<pre><code class="language-text">RUBRIC TUẦN 0-4 ĐIỂM THEO HÀNH VI — MINH (VÍ DỤ HƯ CẤU | TỐI ĐA 12 ĐIỂM | VÙNG ĐẠT &gt;= 9/12)

MẢNG 1: Kiểm soát trì hoãn (Khung 19h30 hằng ngày: đủ 25p [X] / bản sàn 5p [o])
  0 = Đạt 0-1 ngày (bỏ &gt;= 6 ngày; tín hiệu gỡ lỗi -&gt; thu nhỏ khối ở Bài 9.2)
  1 = Đạt 2-3 ngày (chủ yếu chạy bản sàn 5p [o] giữa tuần căng — vừa đủ giữ mạch)
  2 = Đạt 4 ngày (xen [X] và [o]), HOẶC đạt &gt;= 5 ngày nhưng dưới 4 ngày đủ [X]
      hoặc có bài lab chạy nước rút 23h59
  3 = Đạt 5-7 ngày (trong đó &gt;= 4 ngày đủ [X]), 0 bài lab chạy nước rút 23h59,
      chưa đủ mọi điều kiện mức 4                                                      &lt;- ĐẠT MỤC TIÊU
  4 = Đạt 6-7 ngày (&gt;= 5 [X]), 0 lần bỏ 2 ngày liền, VÀ mọi bài lab tuần đó mở sớm &gt;= 4 ngày

MẢNG 2: Dám nói ý kiến (Chuẩn bị + lượt thật | Bậc 1 khởi đầu = Tuần 1-4; Bậc 2 nói tiếng = Tuần 5-13)
  0 = 0 câu hỏi chuẩn bị và 0 lượt thực hiện (im lặng cả trên nhóm chat)
  1 = Viết sẵn 1 câu hỏi ra giấy HOẶC làm 1 lượt Bậc 1 (hỏi bạn cạnh / nhắn chat)
  2 = Tuần 1-4: 1 lượt Bậc 1 + 1 bản chuẩn bị | Tuần 5-13: chỉ 1 lượt nói thành tiếng, HOẶC &gt;= 2 lượt Bậc 1
  3 = Tuần 1-4: &gt;= 2 lượt Bậc 1 (chat/bạn cạnh) | Tuần 5-13: &gt;= 2 lượt gồm &gt;= 1 nói thành tiếng  &lt;- ĐẠT MỤC TIÊU
  4 = &gt;= 3 lượt tổng cộng gồm ít nhất 2 lượt nói thành tiếng (hoặc 1 lượt DESC/phản biện lịch sự)

MẢNG 3 (Nhánh nhẹ): Giọng nói rõ / Hà Nội (Thứ 2/4/6 lúc 19h55: đủ 15p / bản sàn 3p)
  0 = 0 buổi luyện và 0 bản ghi âm
  1 = 1 buổi luyện (bản đủ 15p hoặc bản sàn 3p)
  2 = 2 buổi luyện + soát chính tả 10 giây ("Miệng Hà Nội, tay từ điển"), HOẶC đủ 3 buổi nhưng
      thiếu tệp ghi âm có ngày hoặc chưa đủ 3 câu ngoài đời
  3 = 3 buổi (&gt;= 2 buổi đủ 15p) + lưu 1 tệp 45s có ngày + &gt;= 3 câu ngoài đời           &lt;- ĐẠT MỤC TIÊU
  4 = 3 buổi đủ 15p + nghe chấm tệp ghi âm bình tĩnh + &gt;= 5 câu ngoài đời (0 lỗi chính tả)

DÒNG TỔNG KẾT ĐIỂM TUẦN (chép vào tin nhắn check-in 20h30 Chủ nhật):
  Điểm Tuần __: UT1 (__/4) + UT2 (__/4) + UT3 (__/4) = ___ / 12  |  Vùng Đạt khỏe: &gt;= 9/12</code></pre>

<p><strong>(e) Nếu Tuần 2 chỉ được 3/12 điểm và bạn chỉ muốn giấu biến tờ rubric thì sao?</strong> Điểm thấp KHÔNG phải phiếu chấm nhân phẩm — đó là đèn báo lỗi cho thấy hệ thống đang bị kẹt ở đâu. Hãy nhớ phát hiện của <strong>Wohl, Pychyl &amp; Bennett (2010)</strong> (<strong>mức bằng chứng: vừa</strong>): sinh viên <em>tự tha thứ nhiều hơn</em> cho lần trì hoãn trước thì ít trì hoãn hơn ở kỳ thi sau. Cứ ghi thẳng con số <code>3/12</code>, thêm một câu trung tính nêu nguyên nhân (ví dụ: <em>"2 bài thi giữa kỳ + thức tới 2h sáng"</em>), rồi mở <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-2-check-in">Bài 9.2</a> hạ độ khó gọn gàng cho tuần sau.</p>

<h3>🤝 Chốt người đồng hành và lịch check-in cho trọn 90 ngày</h3>
<p><strong>(a) Nó là gì và mức độ bằng chứng.</strong> Ở <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-0-2-bo-do-nghe">Bài 0.2</a>, bạn đã làm quen với gói check-in thử nghiệm 2 tuần. Bây giờ bạn nâng cấp nó thành <strong>nhịp đồng hành 13 tuần (90 ngày)</strong>: chọn một người bình tĩnh, không phán xét (hoặc khởi động ở Bậc 0 tự kiểm nếu bạn chưa sẵn sàng hỏi ai), khoá một khung giờ cố định hằng tuần (gợi ý: <strong>20h30 Chủ nhật</strong>, có khoảng đệm tới 09h00 sáng thứ Hai), và cài sẵn <strong>hai mốc gia hạn không áp lực ở Ngày 30 và Ngày 60</strong> để cả hai bên đều thấy thoải mái. Bằng chứng nói gì? <strong>Ariely &amp; Wertenbroch (2002)</strong> (<strong>mức bằng chứng: vừa</strong>) cho thấy hạn chót tự đặt giúp giảm trì hoãn, còn hạn chót chia đều có yếu tố bên ngoài giúp hiệu quả hơn nữa; việc ghép đôi với bạn đồng hành để báo cáo hằng tuần là <strong>ứng dụng thực hành</strong> của nhịp bên ngoài (không phải thí nghiệm ghép đôi trực tiếp trong nghiên cứu đó). Tiêu chí chọn người không mỉa mai vận dụng thực hành khái niệm <strong>psychological safety (an toàn tâm lý)</strong> của <strong>Amy Edmondson (1999)</strong> và dự án Aristotle trên <strong>Google re:Work</strong> (<strong>bằng chứng mạnh</strong> trong đội nhóm, áp dụng làm bộ lọc chọn bạn đồng hành). Còn nếu ngại nhắn tin rủ bạn cùng lớp, hãy nhớ <strong>liking gap (khoảng cách được yêu thích)</strong> của <strong>Boothby, Cooney, Sandstrom &amp; Clark (2018)</strong> (<strong>vừa–mạnh</strong> trong hội thoại chung, áp dụng suy ra): người khác thường đón nhận lời ngỏ chân thành, nhẹ nhàng tích cực hơn nhiều so với nỗi lo trong đầu ta.</p>

<p><strong>(b) Vì sao nhịp check-in 13 tuần hiệu quả (liên tưởng đời thường).</strong> Hãy tưởng tượng một nhóm lập trình chạy sprint hằng tuần nhưng không bao giờ mở buổi review: các đầu việc cứ treo mãi ở trạng thái "sắp xong 90%" suốt hai tháng vì chẳng ai cùng nhìn bảng tiến độ. Tin nhắn 5 phút lúc 20h30 Chủ nhật chính là khung giờ bàn giao nhẹ nhàng mỗi tuần của bạn. Vì nó rất ngắn (3 dòng kèm điểm rubric 0–4), an toàn (luật không giảng đạo) và gia hạn theo từng chặng 30 ngày, nó tạo đủ lực kéo bên ngoài mà không làm cạn pin xã hội của người hướng nội.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">0</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 0 · Tự check-in một mình (Hoàn toàn hợp lệ cho người rất ngại!)</div><div class="lz-nsub">Chưa sẵn sàng nhắn hỏi bạn nào? Hãy đặt báo thức lặp 20h30 Chủ nhật và gửi báo cáo 3 dòng kèm điểm rubric vào mục tin nhắn tự lưu ("Saved Messages" / kênh Discord riêng) hoặc trang cuối sổ. Chạy 1–2 tuần cho quen nhịp rồi mới cân nhắc Bậc 1.</div></div></div>
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 1 · Bạn nhắn tin không đồng bộ (Khuyên dùng cho đa số người hướng nội)</div><div class="lz-nsub">Một bạn cùng lớp, bạn làm lab, bạn cùng phòng hoặc bạn học online cũng đang có mục tiêu riêng. Đúng 20h30 Chủ nhật, cả hai dán báo cáo 3 dòng (điểm rubric / 1 điểm tốt + 1 vướng / 1 chỉnh cho thứ Hai) và phản hồi ngắn gọn động viên — không gọi điện, không dạy đời.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 2 · Nhắn tin hằng tuần + Cà phê / gọi 15 phút ở Ngày 30 – 60 – 90 (Tuỳ chọn mở rộng)</div><div class="lz-nsub">Giữ nhắn tin 3 dòng thật nhẹ ở các tối Chủ nhật bình thường, và thêm đúng một cuộc trò chuyện 15 phút vào mốc Ngày 30, Ngày 60 và Ngày 90 để ăn mừng chặng đường và quyết định gia hạn chặng tiếp.</div></div></div>
</div>

<p><strong>(c) Cách làm từng bước để khoá người đồng hành và lịch 13 tuần ngay hôm nay:</strong></p>
<ol>
  <li><strong>Chọn đúng bậc khởi đầu trung thực với mình:</strong> Nếu bạn đã có bạn đồng hành từ <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-0-2-bo-do-nghe">Bài 0.2</a>, hãy rủ bạn ấy gia hạn cho Chặng 1 (Tuần 1–4 của kế hoạch 90 ngày). Nếu chưa, chọn Bậc 1 (nhắn 1 bạn điềm tĩnh theo mẫu dưới) — hoặc bắt đầu bằng <strong>Bậc 0 Tự check-in</strong> ngay tối nay để không gì cản bạn khởi chạy Tuần 1 vào ngày mai.</li>
  <li><strong>Ghim 3 luật nhỏ của giao ước đồng hành:</strong> (1) Giờ cố định: <strong>20h30 Chủ nhật</strong> (đệm tới 09h00 sáng thứ Hai); (2) Khung cố định: <strong>tối đa 3 dòng</strong> (Điểm rubric / 1 việc làm được + 1 vướng / 1 chỉnh cho thứ Hai); (3) Luật an toàn: <strong>ghi nhận + tối đa 1 câu hỏi tò mò; TUYỆT ĐỐI không giảng đạo, trêu chọc hay khuyên khi chưa được hỏi</strong>.</li>
  <li><strong>Chia cam kết 90 ngày thành 3 chặng 30 ngày (Tuần 1–4, 5–8, 9–13):</strong> Rủ ai đó cam kết liền 90 ngày nghe rất nặng; rủ thử 1 chặng 4 tuần rồi tới Ngày 30 và Ngày 60 hỏi lại "đi tiếp không?" sẽ nhẹ nhàng và tôn trọng cả hai phía.</li>
  <li><strong>Điền sẵn đủ 13 mốc nhắc 20h30 Chủ nhật vào lịch điện thoại:</strong> Đánh dấu rõ Tuần 4 (<code>Mốc Ngày 30</code>), Tuần 8 (<code>Mốc Ngày 60</code>) và Tuần 13 (<code>Tổng kết Ngày 90 — Bài 9.4</code>) để các mốc lớn không trôi qua lúc nào không hay.</li>
</ol>

<p><strong>(d) Ví dụ mẫu đã điền — Giao ước 90 ngày, mẫu tin nhắn rủ/gia hạn &amp; lịch 13 tuần của Minh và Kiên:</strong></p>

<pre><code class="language-text">GIAO ƯỚC ĐỒNG HÀNH 90 NGÀY &amp; MẪU TIN NHẮN — MINH &amp; KIÊN (VÍ DỤ HƯ CẤU)

[1. MẪU TIN NHẮN RỦ / GIA HẠN KHÔNG ÁP LỰC (NHẮN CHAT — BẬC 1)]
"Kiên ơi, kỳ này mình đang chạy kế hoạch 90 ngày sửa thói quen học với giao tiếp (45 phút/ngày,
cuối tuần tự chấm nhanh theo bảng 0-4 điểm). Cậu có muốn làm bạn check-in Chủ nhật với mình thử
chặng đầu 4 tuần không? Nhẹ lắm: 20h30 tối Chủ nhật mỗi đứa nhắn đúng 3 dòng (điểm tuần, 1 cái
làm được + 1 cái vướng, 1 điều chỉnh cho thứ Hai) rồi thả tim hoặc động viên 1 câu, không gọi
điện, không góp ý nặng nề. Hết Ngày 30 ai bận thì dừng thoải mái. Cậu bận kỳ này thì cứ bảo nhé!"

[2. GIAO ƯỚC CHẶNG 30 NGÀY (GHIM TRÊN KHUNG CHAT — GIA HẠN Ở NGÀY 30 &amp; NGÀY 60)]
- Nhịp gửi:  20h30 tối Chủ nhật hằng tuần (đệm tới 09h00 sáng thứ Hai nếu bận đột xuất).
- Khung tin: Tối đa 3 dòng (Điểm rubric / 1 việc ổn + 1 vướng / 1 điều chỉnh thứ Hai).
- Luật ứng:  Ủng hộ bình tĩnh — KHÔNG giảng đạo, KHÔNG châm chọc, KHÔNG so kè điểm số.
- Tuần tụt:  Hôm nào tuần tệ vẫn nhắn 1 dòng trung thực để không bị biến mất.
- Gia hạn:   Đúng Ngày 30 (Tuần 4) và Ngày 60 (Tuần 8) hỏi lại: "Đi tiếp chặng 4 tuần nữa không?"

[3. LỊCH CHECK-IN 13 TUẦN (NHẬP SẴN VÀO LỊCH ĐIỆN THOẠI)]
- Tuần 1-4  (CN 20h30): Chặng 1 — Cài nhịp 45p/ngày &amp; chạy đều Bậc 1 khởi đầu.
                        -&gt; CN Tuần 4 (Ngày 30): Thu tệp d30 + gia hạn chặng với Kiên.
- Tuần 5-8  (CN 20h30): Chặng 2 — Nâng UT2 lên nói thành tiếng; vượt tuần thi giữa kỳ (Bài 9.3).
                        -&gt; CN Tuần 8 (Ngày 60): Thu tệp d60 + gia hạn chặng cuối.
- Tuần 9-13 (CN 20h30): Chặng 3 — Củng cố thói quen &amp; chuẩn bị tổng kết Ngày 90.
                        -&gt; CN Tuần 13 (Ngày 90): Chấm lại 7 mảng + tệp d90 + video 3p (Bài 9.4).

[4. MẪU BÁO CÁO TUẦN 1 MINH GỬI KIÊN (CN 20h30)]
"Check-in Tuần 1 (CN 20h30):
1. Rubric: 9/12 — UT1 Học 3/4 (5 ngày đủ + 1 bản sàn 5p; có 1 lab mở trước hạn 2 ngày, chưa &gt;= 4 ngày),
   UT2 Dám nói 3/4 (2 lượt Bậc 1: hỏi bạn ngồi cạnh Thứ 3 + nhắn báo lỗi rõ trong nhóm SWP391 Thứ 6),
   UT3 Giọng 3/4 (2 buổi đủ 15p + 1 bản sàn 3p tối Thứ 4 + tệp d07 + 4 câu ngoài đời).
2. Ổn &amp; vướng: Tối Thứ 4 chạy lab mệt vẫn giữ được bản sàn 10p (5p UT1 + 3p giọng + 2p nhật ký)
   không bỏ. Vướng: ăn cơm xong vẫn hay muốn mở YouTube trước 19h30.
3. Chỉnh thứ Hai: 19h20 rửa bát xong cắm sạc điện thoại lên kệ xa bàn luôn."</code></pre>

<p><strong>(e) Nếu bạn đồng hành bận đột xuất và dừng ở Tuần 4, hoặc bạn xấu hổ không dám nhắn sau một tuần 2/12 điểm thì sao?</strong> Nếu bạn kia bận và ngừng trả lời, hãy cảm ơn nhẹ nhàng (<em>"Cảm ơn cậu đã chạy Chặng 1 cùng mình nha — chúc cậu ôn thi tốt! Mình tạm chuyển sang tự ghi sổ một thời gian"</em>) và lập tức chuyển gọn về <strong>Bậc 0 Tự check-in</strong> trong một tuần trong khi cân nhắc rủ một người khác — tuyệt đối không để lịch bận của người khác làm dừng kế hoạch 90 ngày của bạn! Còn nếu tuần đó <em>bạn</em> chỉ được 2/12 điểm, hãy gửi đúng bản rút gọn 1 dòng: <em>"Tuần thi căng: 2/12, tối thứ Hai 19h30 mình khởi động lại bằng bản sàn 10 phút."</em> Nhắn thẳng một tuần điểm thấp phá vòng im lặng–trốn tránh nhanh hơn mọi bài phát biểu động viên.</p>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Coi bạn đồng hành như bác sĩ tâm lý, sếp giám sát hoặc cái cớ để trì hoãn Ngày 1.</strong> Hai cực đoan hay làm hỏng việc đồng hành: (1) chần chừ hai tuần không chịu bắt đầu Ngày 1 vì "chưa tìm được người đồng hành hoàn hảo" (cách sửa: chạy ngay <strong>Bậc 0 Tự check-in</strong> tối nay!), hoặc (2) biến khung 20h30 Chủ nhật thành buổi than thở dài 90 phút, hay chọn một người bạn hay mắng xối xả khi bạn trượt (làm vỡ an toàn tâm lý — Edmondson, 1999). Giữ thật gọn: đúng 3 dòng sự thật, thái độ tôn trọng và gia hạn từng chặng 30 ngày.</p>
</div>

<h3>🏫 Tình huống thật ở trường và chỗ làm</h3>
<p><strong>Tình huống 1 — Ở trường đại học (Đồ án nhóm SWP391 + học lại một môn lập trình lõi):</strong></p>
<ul>
  <li><strong>Bối cảnh:</strong> <strong>Minh (ví dụ hư cấu)</strong> bước vào Tuần 1 của một học kỳ kín lịch: họp sprint đồ án SWP391 vào thứ Tư và thứ Sáu, kèm học lại một môn backend lõi. Điểm xuất phát Bài 0.1 của Minh là <code>3/10</code> ở Kiểm soát trì hoãn và <code>3/10</code> ở Dám nói ý kiến, còn giọng nói đã lên mức <code>5/10</code> sau Chương 8.</li>
  <li><strong>Người học thường làm gì:</strong> Mở vở mới tối Chủ nhật, ghi <em>"Kỳ này tối nào cũng học 2,5 tiếng, buổi nào cũng phát biểu, tham gia hai CLB và luyện giọng 30 phút mỗi ngày."</em> Đến tối thứ Tư gặp lỗi backend kéo dài, Minh lỡ cùng lúc ba đầu việc, thấy chán nản, gấp sổ và quay về cảnh 23h59 nộp bài ngay từ Tuần 2.</li>
  <li><strong>Áp dụng kỹ thuật Bài 9.1 thì làm gì:</strong> Minh chốt cứng điểm xuất phát (<code>28/70</code> + tệp <code>d01_baseline.m4a</code>), giới hạn kế hoạch ở <strong>2 mảng chính + 1 nhánh nhẹ</strong> trong đúng <strong>45 phút/ngày</strong> (25p UT1 + 15p luân phiên UT2/UT3 + 5p nhật ký), cài sẵn <strong>bản sàn ngày mệt thống nhất 5p UT1 + 3p mảng phụ + 2p nhật ký = 10 phút</strong>, viết <strong>rubric 0–4</strong> trong đó các lượt Bậc 1 (hỏi bạn ngồi cạnh hoặc nhắn góp ý rõ trong nhóm chat SWP391) vẫn được tính tròn điểm Đạt ở Tuần 1–4, rồi nhắn cho bạn làm lab điềm tĩnh là Kiên đúng câu rủ nhẹ nhàng: <em>"Kiên ơi, cậu có muốn thử làm bạn check-in 20h30 Chủ nhật trong 4 tuần đầu không — mỗi đứa nhắn 3 dòng, không giảng đạo, hết Ngày 30 ai bận thì nghỉ thoải mái?"</em> Tối thứ Tư kiệt sức, Minh chạy đúng bản sàn 10 phút (5p UT1 + 3p giọng + 2p nhật ký), đánh dấu <code>[o]</code> và kết thúc Tuần 1 vững vàng ở mức <code>9/12</code>.</li>
</ul>

<p><strong>Tình huống 2 — Ở chỗ làm (Tuần đầu thực tập OJT tại một công ty phần mềm ở Hà Nội):</strong></p>
<ul>
  <li><strong>Bối cảnh:</strong> <strong>Thu (ví dụ hư cấu)</strong>, sinh viên IT năm 4 hướng nội, vừa bắt đầu kỳ thực tập OJT 14 tuần (8h30–17h30) ở vị trí thực tập sinh QA/frontend. Về tới phòng lúc 18h30 đã khá thấm mệt, Thu nhận ra cả ngày ở công ty mình gần như im lặng trừ khi người hướng dẫn nhắn hỏi trước, còn buổi trưa thì ngồi ăn một mình tại bàn làm việc và lướt điện thoại.</li>
  <li><strong>Người học thường làm gì:</strong> Tự nhủ chung chung <em>"Đi làm rồi phải cởi mở và chủ động hơn"</em> mà không có khung giờ hay tiêu chí chấm nào. Sang Tuần 4, Thu vẫn im lặng tự mò khi bị kẹt việc nhiều giờ và chưa nhớ tên đồng nghiệp ngồi cách hai bàn.</li>
  <li><strong>Áp dụng kỹ thuật Bài 9.1 thì làm gì:</strong> Biết rõ đi làm toàn thời gian đã tốn nhiều năng lượng, Thu chủ động chỉ chọn <strong>ĐÚNG 2 mảng ưu tiên</strong> (bỏ hẳn mảng thứ 3!) và tách ngân sách <strong>45 phút/ngày</strong> thành ba mảnh 15 phút vừa khít nhịp văn phòng: (1) <strong>08h00–08h15 (15p)</strong> Ưu tiên 1 (Chủ động — Ch 7): gạch sẵn 3 dòng báo tiến độ sáng + viết rõ 1 câu hỏi đã tự tìm 15–30 phút; (2) <strong>12h15–12h30 (15p)</strong> Ưu tiên 2 (Trò chuyện — Ch 5–6): đi ăn trưa cùng nhóm 2 lần/tuần (bậc khởi đầu Tuần 1–4: ngồi gần và hỏi 1 câu mở theo bối cảnh bữa trưa hoặc sprint, ví dụ: <em>"Anh Minh ơi, quán bún gần công ty tầm 12h30 có đông lắm không ạ?"</em>); (3) <strong>21h30–21h45 (15p)</strong>: 10 phút ghi chú lại kiến thức OJT trong ngày + 5 phút nhật ký tối và đánh dấu bảng tường. Rubric tuần 0–4 của Thu tối đa <strong>8 điểm</strong> (vùng Đạt: <code>&gt;= 6/8</code>), và 20h30 mỗi Chủ nhật Thu gửi báo cáo 3 dòng cho <strong>Hà (ví dụ hư cấu)</strong> — cô bạn cùng trường đang thực tập ở công ty khác.</li>
</ul>

<h3>💼 Khi đi phỏng vấn và đi làm</h3>
<p>Thiết kế một kế hoạch 90 ngày đo được không chỉ giúp bạn tự rèn luyện — nó còn khớp trực tiếp hai tình huống rất thật khi đi xin việc và đi làm ngành IT:</p>
<ul>
  <li><strong>Câu hỏi phỏng vấn hành vi ("Kể về một điểm yếu bạn từng tự cải thiện" hoặc "Bạn tự quản lý việc học kỹ năng mới thế nào?"):</strong> Đa số ứng viên trả lời rất chung chung (<em>"Trước em hay ngại nên em cố gắng tự tin hơn"</em>). Khi bạn đã chạy thật một kế hoạch 90 ngày có điểm xuất phát, lịch 45 phút và rubric tuần 0–4, bạn kể được một câu chuyện <strong>STAR</strong> sắc nét và có số liệu thật (xem kỹ cấu trúc STAR ở <a href="/courses/interview-prep/learn?lessonSlug=pv-2-2-star">Chuẩn bị phỏng vấn IT — Bài 2.2</a>).</li>
  <li><strong>Kế hoạch 30–60–90 ngày khi vào OJT và vị trí junior:</strong> Nhiều quản lý kỹ thuật yêu cầu thực tập sinh hoặc nhân viên mới thống nhất mục tiêu 30, 60 và 90 ngày rồi họp check-in ngắn hằng tuần — cùng nguyên lý với lập kế hoạch sprint và họp cải tiến trong nhóm phần mềm (<a href="/courses/agile-teamwork/learn?lessonSlug=agl-6-2-planning-retro">Làm việc nhóm Agile — Bài 6.2</a>).</li>
</ul>

<div class="callout ok">
  <p><strong>Ghi chú trung thực — CHỈ kể điều bạn đã làm thật:</strong> Tuyệt đối không học thuộc kết quả của người khác hay kể điều bạn chưa đạt được. Hãy điền vào chỗ trống dưới đây bằng đúng số liệu trước/sau thật của chính bạn — ngay cả khi kết quả mới <em>đạt một phần</em> (ví dụ tăng từ 0 lên 1–2 lượt góp ý/tuần, hoặc từng trượt nhịp tuần thi rồi biết cách chỉnh lại kế hoạch), câu chuyện thật đó vẫn thuyết phục hơn nhiều.</p>
  <p><strong>Khung câu trả lời phỏng vấn (bình tĩnh, cụ thể, không khoe khoang — khoảng 45 giây):</strong><br>
  <em>"Hồi [học kỳ / kỳ OJT], em nhận ra mình [nút thắt thật của bạn, vd: ít lên tiếng trong họp nhóm hoặc hay để bài lab khó tới sát hạn — xuất phát ở mức ___/10 hoặc ___ lượt/tuần]. Thay vì chỉ tự bảo phải cố hơn, em tự thiết kế một kế hoạch 90 ngày chỉ tập trung vào đúng hai mảng ưu tiên trong 45 phút mỗi ngày. Em chốt số liệu xuất phát trước, đặt khung giờ cố định có bản sàn 10 phút cho tuần bận, và tự chấm mỗi Chủ nhật bằng rubric hành vi 0–4 điểm — bắt đầu từ bậc nhỏ ([bậc khởi đầu bạn đã làm thật]) rồi mới nâng dần, kèm check-in ngắn mỗi Chủ nhật. Sau [___ tuần / 90 ngày], kết quả thật em đạt được là [điền số liệu trước -&gt; sau thật của bạn, vd: từ ___ lên ___ — kể cả phần mới cải thiện một phần, vd: họp đông người em vẫn còn hơi hồi hộp nên bước tiếp theo của em là ___]."</em></p>
</div>

<h3>🎯 Thử thách nhỏ hôm nay</h3>
<p><strong>Một việc cụ thể (&lt;= 15 phút, làm được NGAY HÔM NAY tại bàn học — 100% riêng tư):</strong> Phác thảo xong <strong>khung xương Ưu tiên &amp; Lịch v1.0</strong> lên đúng một tờ giấy hoặc một ghi chú điện thoại để kế hoạch 90 ngày rời khỏi đầu bạn ngay hôm nay.</p>
<ol>
  <li><strong>Phút 0–4:</strong> Ghi ngày hôm nay là <strong>Ngày 1</strong>, chép lại điểm 7 mảng từ <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-0-1-tu-danh-gia">Bài 0.1</a> (hoặc chấm nhanh lại ngay bây giờ), rồi khoanh tròn <strong>2 mảng ưu tiên chính</strong> (thêm tối đa 1 nhánh nhẹ — viết 4–5 mảng còn lại xuống dòng <em>"Tạm gác sang Vòng 2"</em>).</li>
  <li><strong>Phút 4–9:</strong> Dưới mỗi mảng vừa chọn, viết MỘT mục tiêu hành vi hằng tuần qua được Bài kiểm camera (kèm bậc khởi đầu nhỏ hơn nếu là mảng nói/giao tiếp) và MỘT câu <strong>nếu–thì</strong> kích hoạt (<code>Khi [giờ/dấu hiệu], tôi sẽ [hành động]</code>).</li>
  <li><strong>Phút 9–13:</strong> Ghi rõ <strong>đồng hồ 45 phút/ngày</strong> của bạn (ví dụ 25p + 15p + 5p nhật ký) VÀ <strong>bản sàn ngày mệt 10 phút</strong> (ví dụ 8p + 2p cho kế hoạch 2 mảng, hoặc 5p + 3p + 2p nếu có thêm nhánh nhẹ thứ 3).</li>
  <li><strong>Phút 13–15:</strong> Đặt MỘT nhắc lịch lặp lại hằng tuần trên điện thoại vào <strong>20h30 Chủ nhật</strong> tên là <code>Check-in 90 ngày (Bậc 0 Tự kiểm hoặc Bạn đồng hành)</code>.</li>
</ol>
<ul>
  <li><strong>Bản dễ hơn (cho ngày mệt hoặc rất bận — 5 phút, không cần bước xã hội):</strong> Chỉ ghi ngày hôm nay, khoanh tròn <strong>2 mảng ưu tiên</strong>, viết 1 câu chốt <strong>bản sàn ngày mệt 10 phút</strong> và đặt báo thức 20h30 Chủ nhật. <strong>Làm bản dễ vẫn tính là Đạt trọn vẹn!</strong></li>
  <li><strong>Bản khó hơn (nếu bạn đã thấy sẵn sàng):</strong> Hoàn thành đủ cả 4 bước trên VÀ gửi ngay tin nhắn rủ Bậc 1 (chặng 4 tuần không áp lực) theo mẫu trong bài cho MỘT người bạn điềm tĩnh hôm nay.</li>
</ul>
<p><strong>Đạt khi:</strong> Bạn có một tờ giấy có ghi ngày (hoặc 1 ghi chú đã ghim) thể hiện rõ 2–3 mảng ưu tiên + khung giờ/bản sàn mỗi ngày, VÀ nhắc lịch lặp 20h30 Chủ nhật đã lưu trên điện thoại.</p>

<h3>📝 Câu hỏi nhật ký</h3>
<p>Viết 3 dòng ngắn tối nay vào giờ nhật ký (gợi ý: <strong>21h45</strong>, 2–5 phút — tự quan sát trung tính, không tự trách):</p>
<ol>
  <li>Hôm nay tôi đã khoá đúng 2–3 mảng ưu tiên nào, và khi đưa các mảng còn lại vào danh sách "Tạm gác sang Vòng 2", tôi thấy nhẹ nhõm hay vẫn còn hơi tiếc ở mảng nào nhất?</li>
  <li>Nhìn thẳng vào lịch học/làm thật của tuần tới, ngày nào hoặc tình huống nào dễ làm tôi muốn bỏ nhất — và bản sàn ngày mệt 10 phút tôi vừa viết có thật sự làm nổi vào đúng tối đó không?</li>
  <li><strong>Thang điểm theo dõi tuần (0–10):</strong> Ngay lúc này, tôi thấy lịch 45 phút/ngày mình vừa thiết kế thực tế và dễ sống cùng ở mức mấy điểm? (<code>0</code> = kế hoạch viển vông, <code>10</code> = khớp gọn với đời thật — ghi lại con số này để so ở Chủ nhật tuần sau trong Bài 9.2.)</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <p><strong>Buổi 1 / 2 — Chốt Điểm xuất phát + làm TRỌN Ưu tiên 1 trên Bản thiết kế 90 ngày (không nhồi cả 3 mảng trong một lượt; phần Ưu tiên 2 và Ưu tiên 3 nếu có sẽ làm ở Buổi 2 dài 15–20 phút vào ngày mai):</strong></p>
  <ol>
    <li><strong>Chốt Điểm xuất phát Ngày 1 &amp; khoanh 2–3 mảng ưu tiên (4 phút):</strong> Chép đủ điểm 7 mảng 0–10, số liệu 1 tuần gần nhất (giờ học thật, lượt góp ý, cuộc trò chuyện thật), kiểm tra hoặc thu nhanh tệp ghi âm Ngày 1 (<code>YYYY-MM-DD_d01_baseline</code> trong <code>90-day-voice/00-milestones/</code>), khoanh 2–3 mảng ưu tiên và ghi các mảng còn lại vào mục <em>"Tạm gác sang Vòng 2"</em>.</li>
    <li><strong>Hoàn thiện Mục tiêu hành vi + 3 mốc + đủ 4 bước WOOP cho Ưu tiên 1 (6 phút):</strong> Chỉ làm cho <strong>Ưu tiên 1</strong>: (a) hành vi hằng tuần qua Bài kiểm camera (có bậc khởi đầu Bậc 1 nếu là mảng nói/giao tiếp), (b) 3 mốc Ngày 30 / Ngày 60 / Ngày 90, và (c) đủ 4 bước WOOP — Mong muốn (W), Kết quả (O, dừng 1 phút hình dung), Trở ngại (O) và Kế hoạch nếu–thì / ứng phó (P).</li>
    <li><strong>Điền bảng Rubric 0–4 cho Ưu tiên 1 (5 ô) + Đồng hồ 45 phút &amp; Bản sàn 10 phút (6 phút):</strong> Dựa trên bảng mẫu theo loại hành vi ở trên, điền tiêu chí rõ ràng, không chồng chéo cho 5 mức <code>0</code>, <code>1</code>, <code>2</code>, <code>3 (Đạt mục tiêu)</code>, <code>4</code> của Ưu tiên 1, kèm khung giờ mỗi ngày và bản sàn 10 phút.</li>
    <li><strong>Khoá lịch nhắc 20h30 Chủ nhật &amp; đặt lịch Buổi 2 (3–4 phút):</strong> Chọn bậc đồng hành khởi đầu (Bậc 0 Tự kiểm, Bậc 1, hoặc Bậc 2), tạo lịch nhắc 20h30 Chủ nhật (gắn nhãn Ngày 30 / Ngày 60 / Ngày 90), và đặt sẵn <strong>Buổi 2 (15–20 phút) vào ngày mai</strong> để lặp lại Bước 2–3 cho Ưu tiên 2 (và Ưu tiên 3 nếu có).</li>
  </ol>
  <p><strong>Đạt khi:</strong> Trên trang thiết kế của bạn đã có đủ: (1) điểm xuất phát Ngày 1 đã chốt + 2–3 mảng ưu tiên đã khoanh tròn, (2) <strong>trọn bộ Ưu tiên 1 hoàn chỉnh</strong> (mục tiêu hành vi, 3 mốc 30/60/90, đủ 4 bước WOOP, bảng rubric 0–4, khung giờ hằng ngày + bản sàn 10 phút), và (3) lịch nhắc 20h30 Chủ nhật cùng lịch hẹn <strong>Buổi 2 (15–20 phút)</strong> vào ngày mai để hoàn thiện 1–2 mảng còn lại trước khi sang <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-2-check-in">Bài 9.2</a>.</p>
</div>

<h3>❓ Tự kiểm nhanh</h3>
<p><strong>Câu 1:</strong> <strong>Phúc (ví dụ hư cấu)</strong> chấm 3–4/10 ở năm mảng khác nhau trong Bài 0.1. Hứng khởi sau khi học xong Chương 8, Phúc lập kế hoạch 90 ngày phủ cả 6 mảng, mỗi tối tập 2 tiếng, với mục tiêu tuần là <em>"Cảm thấy tự tin và không bao giờ trì hoãn."</em> Hai lỗi thiết kế lớn nhất trong kế hoạch của Phúc là gì?</p>
<div class="callout ok">
  <p><strong>Đáp án:</strong> (1) <strong>Quá tải phạm vi và thời lượng (ảo tưởng lập kế hoạch):</strong> 6 mảng với 2 tiếng/tối sẽ vỡ ngay khi đụng tuần thi đầu tiên — Phúc cần rút xuống <strong>2 mảng chính (tối đa 3 nếu 1 nhánh nhẹ)</strong> trong khung <strong>45 phút/ngày</strong> kèm bản sàn ngày mệt 10 phút. (2) <strong>Mục tiêu cảm tính không đo được:</strong> <em>"Cảm thấy tự tin và không bao giờ trì hoãn"</em> trượt Bài kiểm camera — Phúc cần hành vi đếm được hằng tuần (ví dụ: 5 khối học 25 phút/tuần, 2 lượt góp ý bắt đầu từ bậc khởi đầu) để chấm trên rubric 0–4.</p>
</div>

<p><strong>Câu 2:</strong> <strong>Linh (ví dụ hư cấu)</strong> rất ngại giơ tay phát biểu trước lớp. Linh chọn <em>Dám nói ý kiến</em> làm Ưu tiên 2 và ghi mức <code>3/4</code> (Đạt mục tiêu) trên rubric Tuần 1 là: <em>"Giơ tay phản biện lịch sự giảng viên 3 lần mỗi tuần."</em> Hết Tuần 1 được <code>0/4</code>, Linh muốn xoá luôn mảng Dám nói khỏi kế hoạch 90 ngày. Linh nên sửa chỗ nào trong rubric thì đúng hơn?</p>
<div class="callout ok">
  <p><strong>Đáp án:</strong> Giữ nguyên mảng Dám nói, nhưng <strong>đưa bậc khởi đầu vào rubric</strong>! Nhảy thẳng từ 0 lên 3 lần phản biện trước cả lớp là bỏ qua nguyên lý tiếp xúc tăng dần. Linh nên đặt mức <code>3/4</code> (Đạt mục tiêu) cho Tuần 1–4 là <strong>2 lượt Bậc 1/tuần</strong> (ví dụ: viết câu hỏi ra giấy rồi hỏi bạn ngồi cạnh 1–1, nhắn ý rõ trong nhóm chat, hoặc hỏi giảng viên 1–1 cuối giờ), rồi sang Tuần 5–13 khi đã quen mới nâng lên nói thành tiếng.</p>
</div>

<p><strong>Câu 3:</strong> <strong>Hoàng (ví dụ hư cấu)</strong> muốn có người đồng hành cho kế hoạch 90 ngày. Cậu bạn thân của Hoàng hay trêu chọc rất gắt mỗi khi Hoàng lỡ buổi học (<em>"Lại lười nữa rồi à!"</em>), còn một bạn cùng nhóm lab khác thì lịch sự và giữ lời — nhưng Hoàng ngại làm phiền bạn lab nên chần chừ suốt hai tuần chưa bắt đầu Ngày 1. Hướng đi lành mạnh nhất ngay lúc này là gì?</p>
<div class="callout ok">
  <p><strong>Đáp án:</strong> KHÔNG chọn người bạn hay trêu chọc (sự mỉa mai phá vỡ an toàn tâm lý và khiến ta dễ giấu lỗi hoặc bỏ cuộc), và KHÔNG trì hoãn Ngày 1 để chờ tìm bạn. Hoàng nên khởi chạy Tuần 1 <strong>ngay tối nay ở Bậc 0 Tự check-in</strong> (20h30 Chủ nhật tự gửi 3 dòng vào ghi chú riêng), đồng thời nhắn một tin rủ Bậc 1 chặng 4 tuần thật nhẹ nhàng cho bạn cùng nhóm lab — nhớ <strong>khoảng cách được yêu thích</strong> (người khác thường vui vẻ đón nhận lời rủ chân thành hơn ta lo) và để sẵn lối mở lịch sự nếu bạn ấy bận.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Day-1 baseline snapshot (ảnh chụp xuất phát Ngày 1)</span><span class="v">Bộ số liệu chốt cứng trước khi bắt đầu (điểm 7 mảng 0–10, số liệu 1 tuần thật và tệp ghi âm Ngày 1) để so công bằng ở Ngày 90.</span></div>
  <div class="kv"><span class="k">Behavioral goal / Camera Test (mục tiêu hành vi / Bài kiểm camera)</span><span class="v">Hành động cụ thể quan sát được (số phút, số lượt, sản phẩm) mà camera quay lại có thể kiểm chứng không cần đoán tâm trạng.</span></div>
  <div class="kv"><span class="k">Implementation intention (kế hoạch "nếu… thì…")</span><span class="v">Câu gắn điểm kích hoạt <em>Khi [giờ/nơi], tôi sẽ [hành động]</em> (Gollwitzer, 1999; Gollwitzer &amp; Sheeran, 2006) giúp nối ý định với hành động.</span></div>
  <div class="kv"><span class="k">WOOP / Coping plan (trở ngại WOOP &amp; kế hoạch ứng phó)</span><span class="v">Ghép mục tiêu thực tế với trở ngại chính (Oettingen) và phương án dự phòng <em>Nếu [trở ngại], tôi sẽ [làm Y]</em> (Sniehotta và cộng sự, 2005).</span></div>
  <div class="kv"><span class="k">Tired-day floor (bản sàn ngày mệt)</span><span class="v">Phiên bản thu nhỏ định sẵn (gợi ý: 10 phút) giúp giữ mạch thói quen và bảo vệ giấc ngủ vào những tối thi cử hoặc kiệt sức.</span></div>
  <div class="kv"><span class="k">Weekly 0–4 rubric (rubric tuần 0–4 điểm)</span><span class="v">Bảng chấm hành vi 5 nấc cho từng mảng ưu tiên, nơi mức 3/4 là tuần Đạt vững vàng còn 0–1 chỉ là dữ liệu gỡ lỗi trung tính.</span></div>
  <div class="kv"><span class="k">Accountability charter (giao ước đồng hành)</span><span class="v">Thỏa thuận ngắn và an toàn (giờ gửi, khung 3 dòng, luật không giảng đạo, gia hạn từng chặng 30 ngày) cho buổi check-in Chủ nhật.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Tập trung thắng ôm đồm:</strong> Chốt cứng điểm xuất phát Ngày 1 từ Bài 0.1, chọn đúng <strong>2 mảng ưu tiên chính</strong> (tối đa 3 nếu mảng thứ 3 là nhánh nhẹ), và chủ động gác các mảng còn lại sang vòng 90 ngày sau không áy náy.</li>
  <li><strong>Đếm hành vi, không đếm cảm giác:</strong> Mỗi mảng ưu tiên cần một hành vi hằng tuần qua được Bài kiểm camera (có bậc khởi đầu Bậc 1 cho mảng nói/giao tiếp), 3 mốc Ngày 30/60/90, và một câu nếu–thì / WOOP ứng phó trở ngại.</li>
  <li><strong>Gói gọn trong 45 phút/ngày:</strong> Neo khung 45 phút (gợi ý khởi đầu, vd 25p + 15p + 5p nhật ký) vào dấu hiệu quen mỗi ngày, và cài sẵn <strong>bản sàn ngày mệt 10 phút</strong> để tuần bận không lấy mất giấc ngủ hay làm đứt nhịp.</li>
  <li><strong>Chấm tiến bộ bằng rubric tuần 0–4:</strong> Đặt mức <code>3</code> là tuần Đạt thực tế (không phải hoàn hảo 7/7) và cho phép bậc khởi đầu cùng bản sàn ngày mệt đều ghi điểm thật.</li>
  <li><strong>Khoá nhịp check-in 13 tuần an toàn:</strong> Chạy ngay Bậc 0 Tự kiểm tối nay nếu cần, hoặc rủ 1 bạn đồng hành Bậc 1 điềm tĩnh gửi báo cáo 3 dòng lúc 20h30 Chủ nhật và gia hạn mỗi 30 ngày.</li>
  <li><strong>Bước tiếp theo:</strong> Đặt tờ thiết kế 1 trang lên bàn học và sang <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-2-check-in">Bài 9.2 — Check-in hằng tuần</a> để học cách chấm điểm, đọc số liệu và điều chỉnh độ khó mỗi tối Chủ nhật.</li>
</ul>

<a class="link-card" href="https://en.wikipedia.org/wiki/Implementation_intention" target="_blank" rel="noopener">
  <span class="lc-ico">🧠</span>
  <span class="lc-body"><span class="lc-title">Implementation Intention — tổng quan nghiên cứu của Peter Gollwitzer</span><span class="lc-sub">Đọc để hiểu vì sao kế hoạch nếu–thì gắn với tình huống cụ thể giúp thu hẹp khoảng cách ý định–hành động hiệu quả hơn quyết tâm suông.</span></span>
</a>
<a class="link-card" href="https://www.behaviormodel.org/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Mô hình hành vi B = MAP của BJ Fogg (Stanford)</span><span class="lc-sub">Xem cách thu nhỏ độ khó (Ability) và neo lời nhắc rõ (Prompt) giúp bản sàn ngày mệt giữ mạch thói quen khi động lực xuống thấp.</span></span>
</a>
<a class="link-card" href="https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">NHS — Tài liệu và công cụ tự trợ giúp theo bằng chứng</span><span class="lc-sub">Khám phá các công cụ tự theo dõi hành vi kiểu CBT, ngủ đủ giấc và hướng dẫn rõ ràng khi nào cần tìm hỗ trợ chuyên môn.</span></span>
</a>
<a class="link-card" href="https://rework.withgoogle.com/en/guides/understanding-team-effectiveness" target="_blank" rel="noopener">
  <span class="lc-ico">🤝</span>
  <span class="lc-body"><span class="lc-title">Google re:Work — Understanding Team Effectiveness</span><span class="lc-sub">Hiểu vì sao an toàn tâm lý (báo cáo trung thực mà không sợ bị chế giễu) là nền tảng của mọi cuộc check-in và hợp tác bền vững.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.2 — Weekly check-ins: score, adjust, never quit the whole plan|||9.2 — Check-in hằng tuần: chấm, điều chỉnh, không bỏ cả kế hoạch",
      slug: "ncbt-9-2-check-in",
      type: "LESSON",
      isFreePreview: true,
      description: "Quy trình review tuần 15 phút vào tối Chủ nhật giúp bạn chấm điểm hành vi bằng rubric 0–4 thay vì cảm giác, điều chỉnh độ khó khi quá dễ hoặc quá khó, ghi nguyên nhân trượt không tự trách và ăn mừng tiến bộ nhỏ mà không bỏ dở kế hoạch 90 ngày.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.2 · Capstone: your 90-day transformation</span>
<h2>Run a 15-minute Sunday check-in that reads data, tunes difficulty, and keeps a rough week from killing your 90-day plan</h2>
<p class="lead">Writing a clean 90-day blueprint in <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-1-thiet-ke">Lesson 9.1</a> is only half the system — the other half is how you steer it once real deadlines, noisy dorm nights, and low-energy weeks arrive. In this lesson, you will practice a repeatable <strong>15-minute Sunday review</strong> (suggested default: <strong>20:00–20:15</strong>, right before your <strong>20:30</strong> 3-line check-in) to score real behaviors instead of passing moods, tune difficulty up or down using a clear 2-week rule, log slips like neutral software bug reports, and celebrate small progress without sliding back.</p>

<div class="note-ct">
  <p><strong>Where Lesson 9.2 fits in Chapter 9:</strong> You already locked your 1-page blueprint, 45-minute daily clock (with a 10-minute tired-day floor), 0–4 weekly rubric, and Sunday 20:30 check-in rhythm in <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-1-thiet-ke">Lesson 9.1</a>. Today you learn the <strong>weekly steering loop</strong> for normal and bumpy weeks. If you hit a full multi-week slump, midterm overload, illness, or trip home later in Weeks 3–6, use the dedicated 3-step relapse and restart playbook in <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-3-vuot-tuong">Lesson 9.3</a>; and at Week 13, use <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-4-tong-ket">Lesson 9.4</a> for your Day-90 final review.</p>
</div>

<h3>🧭 Why this matters</h3>
<p>Notice what happens to almost every well-meaning student somewhere around Sunday night of Week 2. You started Week 1 with a solid 90-day plan, ran your 45-minute daily block smoothly for several evenings, and felt quietly proud. Then Week 2 brought a surprise lab bug on Tuesday night and a drained Thursday evening after class — so you missed two full study blocks and hesitated to unmute during a group meeting. By Sunday night, tired and annoyed with yourself, a familiar voice starts talking in your head: <em>"I messed up this week. My plan is already broken. I will just restart fresh next month."</em></p>
<p>When you have no structured weekly review, three quiet traps turn a single bumpy week into a quit:</p>
<ul>
  <li><strong>Mood overwrites memory:</strong> If Sunday evening feels exhausting, your brain remembers the two days you missed and erases the four days you actually showed up — convincing you that you scored zero when your real data shows a solid partial week.</li>
  <li><strong>You blame your character instead of tuning a parameter:</strong> When a daily block or social rung is slightly too hard for your current semester load, you assume <em>"I am just lazy or hopeless"</em> instead of shrinking the step by half for Week 3.</li>
  <li><strong>Silence breaks accountability:</strong> Embarrassed by a mediocre week, you skip your Sunday 20:30 check-in message, stop opening your wall tracker on Monday, and slowly drift back to old habits.</li>
</ul>
<p>Think of your 90-day plan like a live web service you deployed on Monday morning. No real engineering team deletes the entire codebase because latency spiked on Thursday! Instead, they open the monitoring dashboard once a week, read the actual metrics (not vibes), tag the root cause of the slowdown, ship one small config patch for Monday, and note what stayed healthy. By the end of this lesson, you will have a printable <strong>15-minute Sunday Review Worksheet</strong> and a calm calibration system so one rough week makes your plan <em>smarter</em> instead of ending it.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Without review · 1</span><span class="lz-t">Rough week hits</span><span class="lz-d">Miss 2 days during a busy lab week; judge the entire week by Sunday-night guilt.</span></div>
  <div class="lz-step"><span class="lz-k">Without review · 2</span><span class="lz-t">Hide &amp; abandon plan</span><span class="lz-d">Skip Sunday check-in out of shame → close notebook → quit the whole 90-day plan by Week 3.</span></div>
  <div class="lz-step"><span class="lz-k">With 15-min review · 1</span><span class="lz-t">Read numbers + tag bug</span><span class="lz-d">Tally wall tracker on 0–4 rubric (discover 7/12, not 0/12) and tag 1 neutral root cause.</span></div>
  <div class="lz-step"><span class="lz-k">With 15-min review · 2</span><span class="lz-t">Ship 1 tweak + keep going</span><span class="lz-d">Tune difficulty if needed, celebrate 1 real small win, send 3-line check-in at 20:30, restart Monday.</span></div>
</div>

<h3>🕒 The 15-minute Sunday review template: four fixed steps before 20:30</h3>
<p><strong>(a) What it is and its evidence level.</strong> The <strong>15-minute weekly review</strong> is a short, fixed-time Sunday ritual (suggested default: <strong>Sunday 20:00–20:15</strong>, leaving a 15-minute buffer before sending your <strong>20:30</strong> 3-line check-in report from Lesson 9.1) divided into four mechanical steps: (1) tally and score your 0–4 rubric, (2) tag the root cause of any slip, (3) choose one adjustment for Monday, and (4) log one small win and copy your 3-line message. Let us separate what is grounded in research from what is course design:</p>
<ul>
  <li><strong>Behavioral self-monitoring (practical component of CBT — Aaron Beck, 1960s; NHS self-help guides):</strong> Reviewing written behavioral logs regularly helps keep your self-assessment anchored to observable actions rather than passing feelings.</li>
  <li><strong>Regular external cadence (Ariely &amp; Wertenbroch, 2002 — evidence level: moderate):</strong> Self-imposed deadlines do help reduce procrastination, but they are less effective than evenly spaced deadlines set by someone else. Pairing your Sunday review with a fixed 20:30 check-in to a buddy (<strong>Accountability Tier 1</strong>) or a solo pinned thread (<strong>Accountability Tier 0</strong>) is a <strong>practical application</strong> of evenly spaced cadence, not a direct partner-trial result from that study. <em>(Note the two distinct scales used in this lesson: <strong>Accountability Tier 0/1</strong> refers to your check-in channel — solo log vs. buddy — whereas <strong>Speaking Tier 1</strong> refers to the starter rung of Speaking up, such as writing a question on paper, asking a seatmate, or posting in chat.)</em></li>
  <li><strong>The exact 15-minute timer, 4-step split (4 + 4 + 4 + 3 min), and Sunday 20:00–20:15 / 20:30 slots:</strong> These are <strong>practical starting suggestions of this course (adjust after 1–2 weeks)</strong> to fit a student's real Sunday evening without turning review into a two-hour chore.</li>
</ul>

<p><strong>(b) Why a 15-minute hard cap works (everyday analogy).</strong> Think of a 15-minute weekly review like a quick Sunday evening oil-and-tire check on your motorbike before Monday's commute. If checking your bike meant taking the whole engine apart for three hours, you would never do it — you would just ride until something snapped on the highway. Because this review takes <strong>15 minutes max on a timer</strong> and uses the exact same four boxes every Sunday, even a tired student after a tough week can finish it before 20:15 without dread.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Min 0–4 · Step 1: Tally &amp; Score</span><span class="lz-v">Open wall tracker, evening journal, and voice folder. Count [X] full days, [o] tired-day floors, and reps. Assign 0–4 per priority strictly from your Lesson 9.1 rubric.</span></div>
  <div class="lz-layer"><span class="lz-k">Min 4–8 · Step 2: Tag Root Cause</span><span class="lz-v">For any area scoring &lt;= 2/4 (or any slipped day), pick 1–2 neutral bug tags ([PROMPT], [FRICTION], [DISTRACTION], [ENERGY/SCHEDULE]) — zero character insults.</span></div>
  <div class="lz-layer"><span class="lz-k">Min 8–12 · Step 3: Tune &amp; 1 Tweak</span><span class="lz-v">Apply the 2-week calibration rule (Hold / Shrink 1 notch / Step up 1 notch), do a 60-second scan of next week's hardest day, and write ONE concrete Monday tweak.</span></div>
  <div class="lz-layer"><span class="lz-k">Min 12–15 · Step 4: Celebrate &amp; Send</span><span class="lz-v">Write 1 specific small win (evidence of showing up), choose 1 healthy reward, and copy your 3-line check-in ready for 20:30 (Accountability Tier 0 Solo or Accountability Tier 1 Buddy).</span></div>
</div>

<p><strong>(c) Step-by-step: how to run the 15-minute review smoothly every Sunday:</strong></p>
<ol>
  <li><strong>Set a real 15-minute countdown timer at 20:00 (and keep your phone on Do Not Disturb):</strong> Put three items in front of you: your 1-page 90-day blueprint (with the 0–4 rubric), your wall tracker / evening journal, and (if voice is a priority) your voice folder.</li>
  <li><strong>Score strictly from artifacts (Min 0–4):</strong> Count real ticks and artifacts first — <em>never</em> guess from memory! Write the score (<code>0</code>–<code>4</code>) beside each priority and add the total (out of 8 for 2 priorities, or out of 12 for 3 priorities).</li>
  <li><strong>Write a 1-line neutral bug report for any slip (Min 4–8):</strong> Ask <em>"Where did the system jam?"</em> instead of <em>"Why am I like this?"</em> Tag the concrete obstacle (covered in full below).</li>
  <li><strong>Pick ONE tweak for Monday + scan next week's toughest day (Min 8–12):</strong> Decide whether each priority stays unchanged, shrinks by one notch, or steps up by one notch (using the 2-week rule), then write ONE small adjustment you will test on Monday.</li>
  <li><strong>Name ONE real small win + paste your 3-line report at 20:30 (Min 12–15):</strong> Stop when the 15-minute timer rings — do not keep ruminating. Send your 3 lines to your partner (or your Accountability Tier 0 pinned solo log) at 20:30, close the notebook, and enjoy your Sunday night.</li>
</ol>

<p><strong>(d) Printable worksheet + filled-in example — Minh's Week 2 Sunday Review (20:00–20:15):</strong> Remember <strong>Minh (fictional example)</strong> from Lesson 9.1 (Year 3 IT student, SWP391 + retaken backend course; 2 core priorities + 1 light voice track; rubric max 12 pts, Target zone <code>&gt;= 9/12</code>). After a strong Week 1 (<code>9/12</code>), Week 2 hit a midterm quiz and a nasty Thursday bug. Watch how Minh completes the exact 4-step template in 15 minutes:</p>

<pre><code class="language-text">15-MINUTE SUNDAY REVIEW WORKSHEET — MINH (FICTIONAL EXAMPLE | WEEK 2 OF 13)
Date: Sunday, End of Week 2 | Time: 20:00 - 20:15 | Grace window for check-in: Mon 09:00

[STEP 1 — MIN 0-4: TALLY DATA &amp; SCORE 0-4 RUBRIC (NO MOOD GUESSING)]
- Priority 1 (Procrastination, 19:30): 4/7 days hit (2 full 25m [X] + 2 floor 5m [o]);
  missed Tue, Fri &amp; Sun 19:30; 0 labs crammed at 23:59 (started lab 3 days early). -&gt; Score: 2/4
- Priority 2 (Speaking up, Speaking Tier 1): 1 Speaking Tier 1 rep (posted clear bug note in SWP391 chat Wed)
  + 1 question written on paper Thu (froze before asking aloud Fri 14:00).   -&gt; Score: 2/4
- Priority 3 (Voice light track):      2 full 15m + 1 floor 3m (Fri stairwell)
  + saved 2026-12-21_d14_check.m4a + 3 calm Hanoi sentences (0 spelling slips). -&gt; Score: 3/4
=&gt; WEEK 2 TOTAL: 7/12  (Week 1 was 9/12 | Target zone: &gt;= 9/12 | Status: Bumpy partial week)

[STEP 2 — MIN 4-8: NEUTRAL ROOT-CAUSE LOG (BUG TAGS, ZERO SELF-BLAME)]
- P1 (2/4): [ENERGY/SCHEDULE] + [DISTRACTION] -&gt; Tue night backend midterm review ran till
  01:15; Fri evening came back drained at 19:15 and opened YouTube on desk phone for 70 min.
- P2 (2/4): [FRICTION] -&gt; Froze right before unmuting in Fri 14:00 SWP391 call because my note was
  too long (5 bullet points) instead of 2 short sentences.

[STEP 3 — MIN 8-12: DIFFICULTY CHECK (2-WEEK RULE) + NEXT WEEK PRE-MORTEM + 1 TWEAK]
- Calibration decision: HOLD all 3 rubrics steady (first week at 2/4 — NOT two weeks at 0-1/4).
- Next week's toughest day (60s scan): Wednesday (SWP391 sprint demo + evening lab).
  Pre-set backup: plan the 10-min tired-day floor (5m P1 + 3m voice + 2m log) on Wed night!
- ONE Monday tweak (coping plan): IF I get back to my room after 19:00 feeling drained,
  I will plug my phone into the shelf charger BEFORE sitting down and run just the 5-min floor.

[STEP 4 — MIN 12-15: SMALL WIN + HEALTHY CELEBRATION + 20:30 CHECK-IN DRAFT]
- Real small win: Zero 23:59 lab crams for 2 straight weeks, AND used the 3-min stairwell floor
  on Friday instead of skipping voice completely.
- Healthy reward: Make hot tea + watch 1 episode (40 min) of favorite show, lights out by 23:30.
- 20:30 check-in ready? YES (3 lines copied to chat with Kien).</code></pre>

<p><strong>(e) What if Sunday 20:00 gets hijacked by a family dinner, group-project rush, or travel?</strong> That is exactly why your charter includes a <strong>grace window until Monday 09:00</strong> (and a <strong>3-minute emergency micro-review</strong>): tally your three scores on your phone notes (1 min), write one factual line explaining the week (1 min), and paste your 1-line check-in (1 min). A messy 3-minute review on Monday morning protects your 90-day streak infinitely better than skipping the review altogether.</p>

<h3>📊 Read the data, not the mood: separating facts from all-or-nothing distortion</h3>
<p><strong>(a) What it is and its evidence level.</strong> <strong>Reading data instead of mood</strong> means judging your week strictly from countable artifacts (wall-tracker ticks, journal counts, dated voice clips, submitted reps) before letting your emotional brain write a verdict. Why do we need this separation?</p>
<ul>
  <li><strong>CBT cognitive distortions (Aaron Beck, 1960s; NHS CBT self-help guides — strong evidence for CBT as a clinical framework, applied practically here to weekly reviews):</strong> When tired or disappointed, our minds automatically run distortions like <strong>all-or-nothing thinking</strong> (<em>"I missed two days, so the whole week was a failure"</em>), <strong>mental filtering</strong> (zooming in on one frozen meeting while erasing three completed study blocks), and <strong>catastrophizing</strong> (<em>"One 7/12 week means I will never change"</em>).</li>
  <li><strong>Missing once does NOT erase habit progress (Lally et al., 2010 — <em>European Journal of Social Psychology</em>, 96 participants — evidence level: moderate):</strong> Research tracking everyday habits over months found that missing a <em>single</em> opportunity did not materially harm the long-term curve toward automaticity. Treating a <code>7/12</code> week (or a week with 1–2 missed days) as active progress rather than a reset to Day 0 is a <strong>practical inference of this course</strong>, not a direct finding of Lally's study.</li>
  <li><strong>Procrastination as mood repair (Sirois &amp; Pychyl, 2013 — evidence level: moderate-to-strong):</strong> Because we avoid tasks that trigger shame or unpleasant feelings, turning Sunday review into an emotional guilt session guarantees you will procrastinate on Sunday review itself! Neutral numbers remove the emotional threat.</li>
</ul>

<p><strong>(b) Why mood is a broken dashboard (everyday analogy).</strong> Imagine checking your bank balance by guessing how rich or broke you <em>feel</em> on a rainy Sunday night after paying rent — you would panic even if you still had enough money for the whole month! Your feelings are real and deserve kindness, but feelings are terrible accountants. Open the spreadsheet (your wall chart and 0–4 rubric) first, read the actual counts out loud, and let the numbers calm your nervous system down.</p>

<table>
  <thead>
    <tr>
      <th>Sunday-night mood verdict (distorted)</th>
      <th>Distortion at work</th>
      <th>What the actual data says (wall tracker + rubric)</th>
      <th>Calm data-based conclusion</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><em>"I missed Tuesday and Friday — my whole week is ruined!"</em></td>
      <td>All-or-nothing thinking</td>
      <td>4/7 days hit (2 full <code>[X]</code> + 2 floor <code>[o]</code>); 0 labs crammed at 23:59 → P1 = <code>2/4</code>.</td>
      <td>Partial week during midterms; habit loop stayed alive 4 days. Hold rubric, fix Friday phone cue.</td>
    </tr>
    <tr>
      <td><em>"On two days I only ran the tired-day floor, so I was just being lazy."</em></td>
      <td>Disqualifying the positive</td>
      <td>Showed up 4/7 days during exam week (2 full <code>[X]</code> + 2 floor <code>[o]</code>) instead of dropping to zero.</td>
      <td>The tired-day floor worked <em>exactly as engineered</em> in Lesson 9.1. Count those <code>[o]</code> ticks proudly.</td>
    </tr>
    <tr>
      <td><em>"I froze in Friday's meeting — I am still hopeless at speaking."</em></td>
      <td>Mental filter + overgeneralization</td>
      <td>Posted 1 clear bug note in chat Wed + drafted 1 question Thu → P2 = <code>2/4</code> (baseline was 0 reps!).</td>
      <td>Still ahead of Day-1 baseline; Friday freeze tells us to shorten script to 2 lines next week.</td>
    </tr>
    <tr>
      <td><em>"I dropped from 9/12 to 7/12, so I am slipping backwards."</em></td>
      <td>Catastrophizing</td>
      <td>Two-week average is <code>8/12</code>; Week 2 had a midterm exam that Week 1 did not have.</td>
      <td>Normal semester wave, not a downward crash. Compare 2–4 week trend, never two single weeks in panic.</td>
    </tr>
    <tr>
      <td><em>"I feel totally fine this week, no need to count!"</em></td>
      <td>Optimism / mood bias</td>
      <td>Actually studied 2 nights and skipped voice all week → real score is <code>3/12</code>, not 9/12.</td>
      <td>Reading data works both ways: it catches quiet drift early before three weeks disappear!</td>
    </tr>
  </tbody>
</table>

<p><strong>(c) Step-by-step: the 3-minute "Mood vs. Data" audit when a week feels bad:</strong></p>
<ol>
  <li><strong>Write down your raw Sunday feeling in 1 honest sentence</strong> (e.g., <em>"Right now I feel discouraged and think Week 2 was a total mess"</em>) — naming the feeling acknowledges it without obeying it.</li>
  <li><strong>Put the physical evidence beside it:</strong> Count <code>[X]</code> full ticks, <code>[o]</code> floor ticks, written questions/chat messages, and saved audio files. Compare against your <strong>Day-1 frozen baseline</strong> from Lesson 9.1, not against an imaginary 100% robot.</li>
  <li><strong>Translate into one factual data sentence:</strong> Replace <em>"I failed"</em> with <em>"I scored 7/12 during a midterm week, hit 4/7 study days with zero 23:59 crams, and still beat my Day-1 baseline."</em></li>
</ol>

<p><strong>(d) Filled-in example — Minh's Week 2 "Mood vs. Data Audit" (3 minutes inside Step 1):</strong></p>

<pre><code class="language-text">MOOD VS. DATA AUDIT — MINH (FICTIONAL EXAMPLE | SUNDAY WEEK 2, 20:02)

1. WHAT MY TIRED BRAIN SAID AT 19:55 (MOOD):
   "I skipped Tuesday and Friday AND froze on Friday's SWP391 call. I'm falling back into my
   old lazy habits already. Maybe I should pause the 90-day plan until after exams."

2. WHAT MY TRACKER &amp; ARTIFACTS ACTUALLY SHOW (DATA):
   - Wall chart ticks:   Mon [X], Tue [-], Wed [o], Thu [X], Fri [-], Sat [o], Sun [-]
                         -&gt; 4/7 days active, 0 missed-twice (vs. Day-1 baseline: 3 nights/wk + 23:59 cramming!)
   - Deadlines:          0 labs submitted at 23:59 (started backend lab 3 days early).
   - Speaking evidence:  1 clear bug message sent Wed in SWP391 chat + 1 question drafted Thu
                         (vs. Day-1 baseline: 1 chat message in 2 full weeks!).
   - Voice folder:       2026-12-21_d14_check.m4a saved; 3/3 sessions done (2 full + 1 floor).
   - Rubric score:       2 + 2 + 3 = 7/12.

3. BALANCED VERDICT (DATA OVER MOOD):
   "Week 2 was a bumpy 7/12 midterm week — NOT a collapse. Every single priority still beat my
   Day-1 baseline. Keep the plan running and fix just ONE phone-distraction cue for Monday."</code></pre>

<p><strong>(e) What if the actual data really IS low (like 2/12 or 3/12)?</strong> First, breathe — a real <code>2/12</code> is <em>valuable</em> precisely because you caught it in Week 2 instead of Week 8! Do not fudge the ticks to feel better, and do not tear up the sheet. Record <code>2/12</code> cleanly, check whether a temporary shock caused it (midterms, illness → see <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-3-vuot-tuong">Lesson 9.3</a>), or whether your rubric itself is calibrated too high (next section).</p>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Skipping Sunday check-in on low-score weeks ("I'll check in next Sunday when my numbers look prettier").</strong> This is the single fastest way a 90-day plan dies. When you only check in during <code>10/12</code> weeks and vanish during <code>4/12</code> weeks, your check-in becomes a trophy display instead of a steering wheel — and staying silent all week usually makes you even more reluctant to come back. Make one iron rule: <strong>low weeks are the MOST important weeks to check in</strong>, even if you only send the 1-line fallback message.</p>
</div>

<h3>🎚️ Adjusting difficulty: the 2-week calibration rule (too hard vs. too easy)</h3>
<p><strong>(a) What it is and its evidence level.</strong> Your Lesson 9.1 blueprint was a <em>v1.0 hypothesis</em> — you could not know on Day 1 exactly how heavy Week 3's classes or OJT workload would be. <strong>Difficulty calibration</strong> adjusts a priority's daily step or rubric bar <em>based on two consecutive weeks of data</em> rather than impulsive daily reactions:</p>
<ul>
  <li><strong>BJ Fogg's Behavior Model <code>B = MAP</code> (Stanford, <em>Tiny Habits</em>, 2019/2020 — practical model):</strong> When a behavior does not happen repeatedly, trying to squeeze out more Motivation usually fails — the reliable engineering lever is increasing <strong>Ability</strong> (shrinking the task size/friction) or fixing the <strong>Prompt</strong>.</li>
  <li><strong>Planning fallacy (Kahneman &amp; Tversky, 1979; Buehler, Griffin &amp; Ross, 1994 — strong evidence):</strong> Because students routinely overestimate how much time and energy they will have, needing to dial a Week-1 goal <em>down</em> in Week 2 or 3 is completely normal — it means your feedback loop works.</li>
  <li><strong>Graded exposure principle (originating with Joseph Wolpe, 1950s–60s; NICE CG159 / NHS CBT — strong for exposure therapy, applied here as a practical progression rule):</strong> For social/speaking priorities, repeat a manageable starter rung until anxiety drops before stepping up <strong>one rung at a time</strong> — never leap three rungs at once.</li>
  <li><strong>Satisficing over exhausting perfection (Herbert Simon, 1956; Schwartz et al., 2002 — evidence level: moderate):</strong> Research finds that people with a stronger tendency to maximize often report lower satisfaction, while satisficing aims for "good enough." Treating <strong>Score <code>3/4</code></strong> on the 0–4 rubric as "good enough" is a <strong>practical suggestion of this course</strong>, not a finding from Simon or Schwartz.</li>
  <li><strong>The specific "2-week rule" thresholds (<code>0–1/4</code> × 2 weeks → shrink; <code>2–3/4</code> → hold; <code>4/4</code> × 2 weeks effortlessly → step up 1 notch):</strong> Explicitly note that these thresholds are a <strong>practical calibration rule of this course (adjust after 1–2 weeks)</strong>, not a laboratory formula.</li>
</ul>

<p><strong>(b) Why wait two consecutive weeks before changing difficulty (everyday analogy).</strong> Think of tuning the thermostat in a dorm room — or tuning hyperparameters in a machine learning model. If you jerk the temperature dial up and down every five minutes because someone briefly opened the door, the room swings wildly between freezing and boiling. Waiting for <strong>two consecutive weeks</strong> of the same signal separates a one-time weather glitch (a midterm exam) from a true calibration bug (a step genuinely too hard or too easy).</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Red Zone · Scored 0/4 or 1/4 for 2 consecutive weeks (TOO HARD)</div><div class="lz-nsub">Signal: The daily step or social rung is too steep for your real life right now. Action: Do NOT quit the priority! Shrink the duration/count by roughly half, OR drop down 1 starter rung (e.g., from speaking aloud to asking a seatmate/chat) so Score 3/4 becomes genuinely reachable next week.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Green Zone · Scored 2/4 or 3/4 (HOLD STEADY — SWEET SPOT)</div><div class="lz-nsub">Signal: Difficulty is well matched to your current capacity (2/4 on rough weeks, 3/4 on normal weeks). Action: Keep the rubric unchanged! Adjust at most ONE small cue or environment tweak for Monday so the habit can settle cleanly.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Blue Zone · Scored 4/4 for 2 consecutive weeks with LOW strain (TOO EASY / READY)</div><div class="lz-nsub">Signal: Your current rung now feels automatic and comfortable — great! Action: Nudge ONE priority up by ONE small notch (e.g., Speaking Tier 1 chat -&gt; add 1 live spoken rep; 15m study -&gt; 25m). Never raise all priorities in the same week, and never increase total daily time beyond 45 min/day if sleep is tight.</div></div></div>
</div>

<h4>Practical "Shrink 1 notch" and "Step up 1 notch" moves by priority area (including small starter rungs)</h4>
<table>
  <thead>
    <tr>
      <th>Priority area</th>
      <th>If too hard (<code>0–1/4</code> × 2 wks) → Shrink 1 notch</th>
      <th>If too easy (<code>4/4</code> × 2 wks comfortably) → Step up 1 notch</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Discipline / Procrastination</strong></td>
      <td>Shrink 25-min full block to <strong>15 min</strong> (or 10 min) and target 4 days/wk instead of 5–7; keep the 5-min floor.</td>
      <td>Keep 25 min, raise consistency (e.g., start labs &gt;= 4 days early), OR add a second 25-min block only if timetable allows without touching sleep.</td>
    </tr>
    <tr>
      <td><strong>Speaking up (shy starter rungs!)</strong></td>
      <td>Drop from speaking aloud in class/meeting back to <strong>Speaking Tier 1</strong>: write 1 question on paper + ask 1 seatmate 1-on-1 or post clearly in group chat.</td>
      <td>Move from 2 Speaking Tier 1 chat/seatmate reps → keep 1 Speaking Tier 1 rep + add <strong>1 live spoken rep</strong> (1-on-1 with lecturer after class or 2-sentence point in team call).</td>
    </tr>
    <tr>
      <td><strong>Conversation &amp; connection</strong></td>
      <td>Drop from sitting with a big 8-person table down to <strong>1-on-1 starter chats</strong> (2 brief context-opener chats of 2–3 turns with 1 friendly peer/week).</td>
      <td>Move from brief context openers → invite 1 classmate/teammate to a concrete 20-min lunch or study block, or attend 1 repeating weekly club session.</td>
    </tr>
    <tr>
      <td><strong>Voice clarity (Ch 8)</strong></td>
      <td>Shrink from 3 × 15 min/wk down to <strong>3 × 7 min/wk</strong> focusing on just ONE feature (e.g., <em>hoi/nga</em> tones only) + 1 short 30s recording.</td>
      <td>Keep 15 min, switch from slow word pairs to normal-speed shadowing + <strong>5 real-life Hanoi sentences/wk</strong> during campus/office errands.</td>
    </tr>
    <tr>
      <td><strong>Initiative (OJT / project)</strong></td>
      <td>Drop from volunteering to lead a task down to <strong>1 written 3-line progress update</strong> before being asked + 1 prepared question after 15–30 min self-search.</td>
      <td>Add 1 weekly <em>"I noticed, I suggest, I can"</em> mini-proposal in standup or team chat, or volunteer to take brief meeting notes.</td>
    </tr>
  </tbody>
</table>

<p><strong>(c) Step-by-step: how to run the difficulty check during Minutes 8–12 of your Sunday review:</strong></p>
<ol>
  <li><strong>Look at this week's score AND last week's score side by side</strong> for each priority (never judge on one week alone, unless a clear physical conflict like a new class time broke your schedule).</li>
  <li><strong>Check Red Zone first:</strong> Did any priority score <code>0</code> or <code>1</code> two weeks in a row? If yes, shrink its Score <code>3/4</code> bar by roughly half or drop down one starter rung right now — and write <code>v1.1 (shrunk)</code> beside it with zero shame.</li>
  <li><strong>Check Blue Zone second:</strong> Did any priority hit <code>4/4</code> two weeks in a row <em>and</em> feel genuinely calm (not achieved by staying up past midnight)? If yes, pick <strong>at most ONE priority</strong> to nudge up one small notch for next week.</li>
  <li><strong>Leave everything in Green Zone (<code>2–3/4</code>) untouched:</strong> Boring consistency at <code>3/4</code> is literally how 90-day transformation happens.</li>
</ol>

<p><strong>(d) Filled-in examples — Two real calibration cards (Shrinking vs. Stepping Up):</strong></p>

<pre><code class="language-text">CALIBRATION CARD A — TOO HARD (SHRINK 1 NOTCH): THU (FICTIONAL EXAMPLE, OJT INTERN)
Priority 2: Conversation at OJT (Rubric max 8 pts across 2 priorities)
- Week 2 score: 1/4 | Week 3 score: 1/4  (Two consecutive weeks in Red Zone!)
- What happened: Target 3/4 was "Sit at the big 8-person team lunch table twice/week."
  In reality, the loud 8-person table spiked Thu's anxiety so high she ate alone at her desk both weeks.
- v1.1 Adjustment (Week 4 onward — shrink 1 rung, DO NOT quit Conversation!):
  * New Score 3/4 (Target): 2 low-pressure 1-on-1 starter chats/wk (e.g., walk 10 min for
    coffee/lunch with 1 friendly QA teammate OR ask 1 context opener at the pantry).
  * Keep 45-min daily budget unchanged; test v1.1 for Weeks 4-5 before stepping back up.

--------------------------------------------------------------------------------------------

CALIBRATION CARD B — TOO EASY / READY (STEP UP 1 NOTCH): MINH (FICTIONAL EXAMPLE, YEAR 3 IT)
Priority 2: Speaking up in SWP391 &amp; class (Rubric max 12 pts across 3 priorities)
- Week 3 score: 4/4 | Week 4 score: 4/4  (Two consecutive weeks in Blue Zone, low strain!)
- What happened: Speaking Tier 1 starter reps (writing questions &amp; posting bug notes in SWP391 chat)
  now feel calm and automatic (3-4 reps/wk effortlessly).
- v1.1 Adjustment (Week 5 onward — nudge UP exactly 1 rung, keep P1 &amp; P3 steady!):
  * New Score 3/4 (Target): &gt;= 2 reps/wk total, including AT LEAST 1 live spoken rep
    (ask lecturer 1-on-1 right after class OR read 2-sentence bug note aloud in SWP391 call).
  * Safety fallback preserved: if Minh freezes live, posting in chat within 2 min still earns 2/4.</code></pre>

<p><strong>(e) What if shrinking a goal feels like "lowering my standards" or "cheating"?</strong> Ask yourself one blunt engineering question: <em>Which produces more real growth over 90 days — an "ambitious" goal that gets 0 reps for 8 weeks, or a "smaller" goal that gets 2 real reps every single week for 8 weeks?</em> Shrinking a step that scored <code>1/4</code> twice is not lowering your standards — it is finding the exact gear where your tires actually grip the road so you can climb the hill.</p>

<h3>🔍 Logging root causes when you slip: debug the system, never prosecute yourself</h3>
<p><strong>(a) What it is and its evidence level.</strong> <strong>Neutral root-cause logging</strong> replaces vague self-attacks (<em>"I was lazy again"</em>) with a 1-line factual bug tag plus ONE concrete fix for Monday. Here is what research supports:</p>
<ul>
  <li><strong>Self-forgiveness lowers future procrastination (Wohl, Pychyl &amp; Bennett, 2010 — evidence level: moderate):</strong> Students who forgave themselves more for procrastinating before a midterm procrastinated <em>less</em> on the subsequent exam. Dropping moral self-punishment frees up mental bandwidth to actually fix the workflow.</li>
  <li><strong>Targeting the broken variable (Piers Steel, 2007; Steel &amp; König, 2006 — Temporal Motivation Theory; BJ Fogg, 2019/2020 — <code>B = MAP</code>; NHS sleep guidance — adults ~7–9 hours):</strong> Our 4-tag bug menu maps slips to actionable causes: cue failure, task friction/low expectancy, nearby temptation/impulsiveness, or sleep/schedule overload. (Note safely: when tired late at night, many people default to easier distractions — we do <em>not</em> claim willpower is a scientifically proven "depleted muscle," because "ego depletion / decision fatigue" by Baumeister et al., 1998 remains debated after Hagger et al., 2016 found effects near zero.)</li>
  <li><strong>Patching the bug with if–then cues &amp; coping plans:</strong> Rewriting a broken trigger uses an <strong>implementation intention</strong> (<strong>Gollwitzer, 1999; Gollwitzer &amp; Sheeran, 2006</strong> — 94 tests, <em>d</em> ≈ 0.65 — <strong>strong evidence</strong>). Writing an obstacle backup (<em>"If X blocks me, I will do Y"</em>) uses <strong>coping planning</strong> (<strong>Sniehotta, Scholz &amp; Schwarzer, 2005</strong> — separate research stream, supported mainly in health behaviors, used here as <strong>practical guidance</strong>). Scanning next week's hardest day for 60 seconds adapts the <strong>pre-mortem</strong> idea (<strong>Gary Klein, 2007</strong> — practical technique).</li>
</ul>

<p><strong>(b) Why "debugging" beats "self-blame" (everyday analogy).</strong> Imagine your Node.js API crashes in production, and you write in the incident log: <em>"Root cause: I am a terrible developer."</em> Would that log prevent the crash tomorrow? Of course not! A useful postmortem says: <em>"Root cause: missing timeout on external call → Patch: add 5-second timeout and fallback."</em> Your Sunday slip log works the exact same way: tag the system bug in 10 seconds, ship ONE concrete patch for Monday, and move on.</p>

<p><strong>(c) Step-by-step: the 4 neutral bug tags and how to match each tag to ONE Monday patch:</strong></p>
<ol>
  <li><strong><code>[PROMPT]</code> — The cue never fired or fired at the wrong time:</strong> You forgot until 23:00, or your after-dinner slot shifted because of evening classes. <em>Patch:</em> Anchor the action to a different rock-solid daily event using an <strong>if–then</strong> trigger (<code>When [event], I will [action]</code>) and move the physical reminder (notebook/pen) right into your path.</li>
  <li><strong><code>[FRICTION]</code> — The starting step felt too big, vague, or socially scary:</strong> You stared at "Finish SWP391 module" or felt terrified to speak aloud in front of 30 peers. <em>Patch:</em> Break the study task into a 2-minute entry step (write 3 lines of pseudocode) or drop 1 starter rung for social reps (write a 2-sentence script before the call).</li>
  <li><strong><code>[DISTRACTION]</code> — Nearby temptations grabbed you before the timer started:</strong> Phone sat next to your keyboard; YouTube/TikTok tab was already open. <em>Patch:</em> Add physical friction (<a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-1-4-moi-truong">Lesson 1.4</a>) — charge phone across the room <em>before</em> sitting down, or move to the library/quiet cafe for 45 minutes.</li>
  <li><strong><code>[ENERGY/SCHEDULE]</code> — Poor sleep, illness, or an unusual exam/deadline spike:</strong> You slept at 01:30 the night before or had back-to-back labs. <em>Patch:</em> Pre-schedule your <strong>10-minute tired-day floor</strong> on next week's heaviest day (60-second pre-mortem scan) and protect your 23:30 lights-out boundary.</li>
</ol>

<p><strong>(d) Filled-in example — Self-Blaming Diary vs. Neutral System Bug Report (Minh, Week 2):</strong></p>

<pre><code class="language-text">BAD LOG (PROSECUTING YOURSELF — PRODUCES SHAME, ZERO FIX):
"Friday I wasted 70 minutes on YouTube and froze in SWP391 again. I have zero discipline
and I'm too cowardly to speak up. What's the point of this plan?"

--------------------------------------------------------------------------------------------

GOOD LOG (NEUTRAL ROOT-CAUSE BUG REPORT + 1 MONDAY PATCH — MINH, WEEK 2):
- Slip #1 (Fri 19:15, P1 Study):
  * Fact:     Missed 25-min study block; watched YouTube 70 min after coming home tired.
  * Bug tags: [DISTRACTION] + [ENERGY/SCHEDULE] (phone stayed in hand while sitting at desk).
  * Patch #1: Coping plan -&gt; "IF I get back to my room after 19:00 feeling drained, I will plug
              my phone into the shelf charger BEFORE sitting down and run just the 5-min floor."

- Slip #2 (Fri 14:00, P2 Speaking):
  * Fact:     Froze before unmuting in SWP391 meeting (still posted nothing during the call).
  * Bug tag:  [FRICTION] (my prepared note was 5 dense bullets — too heavy to read aloud live).
  * Patch #2: Keep script strictly &lt;= 2 short sentences; IF I freeze for &gt; 10 seconds on call,
              paste those exact 2 sentences into meeting chat within 2 minutes.

- 60-SECOND PRE-MORTEM FOR WEEK 3:
  * Toughest day next week: Wednesday (SWP391 demo + evening lab).
  * Pre-decided move: Pre-plan the 10-min tired-day floor (5m P1 + 3m voice + 2m log) on Wed!</code></pre>

<p><strong>(e) What if the SAME root cause shows up three weeks in a row?</strong> That is gold-tier diagnostic data! If <code>[DISTRACTION]</code> happens at your dorm desk every Friday for three weeks, stop relying on willpower at that desk — change the environment completely (for example, stay at the campus library from 17:30 to 18:15 <em>before</em> going home on Fridays). And if a sudden multi-week derailment happens (illness, exams, family trip), switch straight to the 3-step restart plan in <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-3-vuot-tuong">Lesson 9.3</a>.</p>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Rewriting the entire 90-day plan from scratch after ONE rough week ("over-correcting").</strong> After a <code>5/12</code> week, many students panic and change everything at once: swap out two priorities, download a new habit app, shift wake-up time to 05:30, and pick a new buddy. In engineering, changing five variables in one commit makes debugging impossible! Keep the blueprint stable and ship <strong>at most ONE small patch per priority</strong> on Sunday — test it for a full week before touching anything else.</p>
</div>

<h3>🎉 Celebrating small progress (without falling into "good enough" backsliding)</h3>
<p><strong>(a) What it is and its evidence level.</strong> <strong>Intentional small celebration</strong> is closing every Sunday review by naming at least ONE specific piece of behavioral evidence you earned — even during a <code>6/12</code> or <code>7/12</code> week — and pairing it with a small, healthy reward that does <em>not</em> sabotage Monday. Why does this matter, and what is the trap to watch?</p>
<ul>
  <li><strong>Immediate positive reinforcement (BJ Fogg, <em>Tiny Habits</em>, 2019/2020 — practical framework; James Clear, <em>Atomic Habits</em>, 2018 — practical advice, including "never miss twice"):</strong> Acknowledging a small win right when you finish — especially celebrating the moment you <em>returned</em> after a missed day — helps your brain associate showing up with calm satisfaction rather than pure drudgery.</li>
  <li><strong>Watching out for moral licensing ("I did well, so I deserve to slack off" — Monin &amp; Miller, 2001, stated qualitatively):</strong> Recall from <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-1-1-vi-sao-bo-cuoc">Lesson 1.1</a> that scoring a great week (like <code>10/12</code>) can subtly whisper: <em>"I earned a break — I can stay up till 03:00 gaming tonight and skip Monday!"</em> Healthy celebration rewards effort <em>without</em> breaking sleep or Monday's cue.</li>
</ul>

<p><strong>(b) Why celebrating small wins matters for introverted perfectionists (everyday analogy).</strong> Think of training a puppy — or training yourself to actually open your Sunday notebook. If the ONLY feedback your brain ever receives on Sunday night is a red pen circling everything you missed, your brain will soon treat Sunday 20:00 like a dentist drill and avoid it. Ending Minutes 12–15 with ONE concrete, honest win (<em>"I used the 10-min floor instead of quitting on Wednesday"</em>) gives your brain real evidence of progress — building confidence from proof, not slogans (<a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-3-4-bang-chung-tu-tin">Lesson 3.4</a>).</p>

<p><strong>(c) Step-by-step: how to celebrate small wins cleanly in 3 minutes (Min 12–15):</strong></p>
<ol>
  <li><strong>Count "recovery wins" and "starter wins", not just 12/12 weeks:</strong> Valid wins include: using the 10-minute tired-day floor on an exhausted night, returning the next day ("never miss twice"), posting 1 clear message in group chat when scared, or sending an honest 1-line check-in on a rough week.</li>
  <li><strong>Pick a "Monday-safe" reward:</strong> Choose something pleasant and bounded (a favorite drink or snack, 40 minutes of a show/game with an alarm, a quiet walk, listening to music guilt-free) that <strong>ends before your sleep boundary (23:30)</strong> and <strong>never skips Monday's scheduled block</strong>.</li>
  <li><strong>Send your 3-line check-in at 20:30 (Accountability Tier 1 Buddy OR Accountability Tier 0 Solo):</strong> Put your small win explicitly in Line 2 so both you and your partner witness concrete progress every single week.</li>
</ol>

<p><strong>(d) Filled-in example — Healthy Celebration Menu + Minh's Week 2 Check-in Message (Sunday 20:30):</strong></p>

<pre><code class="language-text">HEALTHY SMALL-WIN CELEBRATION MENU (MONDAY-SAFE — ZERO MORAL LICENSING)

[GOOD REWARDS — RECHARGE WITHOUT BREAKING MONDAY]
- Normal passing week (&gt;= 9/12 or &gt;= 6/8):
  * Buy a favorite iced coffee / milk tea on Monday morning as a quiet milestone treat.
  * Enjoy 45-60 min guilt-free gaming / anime / walk on Sunday night (alarm set for 22:45).
  * Put 1 small checkmark sticker on your 13-week wall grid (watching the chain grow!).
- Bumpy / recovery week (5-8/12 or 3-5/8 — still showed up!):
  * Make a warm cup of tea/noodles, take a slow shower, and write 1 win in your wins log:
    "Did NOT quit after missing Tuesday — returned Thursday and scored honestly."

[SABOTAGING "REWARDS" TO AVOID (MORAL LICENSING TRAP)]
- "I got 11/12, so I'll game until 03:00 tonight" -&gt; wrecks Monday sleep &amp; starts a slump.
- "I did great this week, so I'll skip Monday and Tuesday" -&gt; breaks "never miss twice."

--------------------------------------------------------------------------------------------

MINH'S WEEK 2 CHECK-IN MESSAGE (SENT SUNDAY 20:30 — ACCOUNTABILITY TIER 1 TO KIEN | OR ACCOUNTABILITY TIER 0 SOLO LOG)
"Week 2 check-in (Sun 20:30):
1. Rubric: 7/12 — P1 Study 2/4 (4/7 days: 2 full + 2 floor 5m; 0 crams at 23:59),
   P2 Speaking 2/4 (1 Speaking Tier 1 chat bug note Wed + 1 prepped note Thu),
   P3 Voice 3/4 (2 full + 1 floor 3m stairwell + d14 clip + 3 sentences).
2. Win &amp; snag: Win = zero 23:59 crams for 2 weeks straight + kept voice floor on a tired Fri.
   Snag = midterms drained energy + left phone on desk Friday -&gt; 70m YouTube.
3. Monday tweak: Plug phone into shelf charger BEFORE sitting down after 19:00; pre-plan
   10-min floor for Wednesday's sprint demo night."

[IF YOU ARE ON ACCOUNTABILITY TIER 0 SOLO (VERY SHY STARTER RUNG — 100% VALID!):]
Paste the exact same 3 lines into your pinned "Saved Messages" or solo Discord channel,
react with a checkmark emoji, and close the app with zero self-criticism.</code></pre>

<p><strong>(e) What if you look at your week and genuinely cannot feel proud of anything — or feel persistently heavy and hopeless?</strong> First, lower the microscope: if you even opened your notebook tonight to count honestly, <em>that</em> counts as your small win for Week 2. Second, keep one calm safety boundary in mind: if low mood, exhaustion, or loss of interest lasts most of the day, nearly every day, for <strong>more than two weeks</strong>, this is bigger than a habit checklist — please seek real support (a doctor, a medical facility, or your campus Student Affairs office to ask about counseling channels) and read <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-3-5-khi-nao-can-giup">Lesson 3.5 — When to get real help</a>. If you ever have thoughts of self-harm, seek help <strong>IMMEDIATELY</strong> by calling <strong>115</strong> or going to the nearest medical facility.</p>

<h3>🏫 Real-life scenarios at university and work</h3>
<p><strong>Scenario 1 — University (SWP391 midterm crunch — turning a "failed" week into a 7/12 tune-up):</strong></p>
<ul>
  <li><strong>Context:</strong> <strong>Minh (fictional example)</strong> finishes Week 2 exhausted after a backend midterm quiz and a tense Friday 14:00 SWP391 call where he froze before unmuting. At 19:50 Sunday, he is ready to toss his 90-day sheet in a drawer.</li>
  <li><strong>What a quiet student usually does:</strong> Lets Sunday-night guilt write the verdict (<em>"I missed two days and stayed silent — I'm back to square one"</em>), ghosts his accountability buddy Kien out of embarrassment, and abandons the entire 90-day plan on Monday.</li>
  <li><strong>What Minh does using Lesson 9.2:</strong> At <strong>20:00</strong>, he starts a 15-minute timer and reads his actual wall tracker and voice folder instead of his mood. He discovers he scored <code>7/12</code> (still beating his Day-1 baseline in all three areas!), tags his two slips neutrally (<code>[DISTRACTION]</code> + <code>[ENERGY/SCHEDULE]</code> for Friday's phone scroll, <code>[FRICTION]</code> for his over-long 5-bullet script), keeps his rubric unchanged under the 2-week rule, writes ONE Monday patch (<em>"Plug phone into shelf charger BEFORE sitting down"</em>), and sends his honest 3-line message to Kien at <strong>20:30</strong>: <em>"Week 2 check-in: 7/12 (P1 2/4, P2 2/4, P3 3/4). Win: zero 23:59 crams 2 weeks straight; snag: drained Friday + desk phone -&gt; YouTube. Monday tweak: phone on shelf charger before sitting down + pre-plan 10-min floor for Wed demo."</em> Kien replies simply: <em>"Zero 23:59 crams during midterms is huge man! Solid Monday patch — see you next Sunday."</em> Minh sleeps by 23:30 and shows up calmly on Monday.</li>
</ul>

<p><strong>Scenario 2 — Workplace (OJT lunch-table anxiety — using the 2-week rule instead of quitting):</strong></p>
<ul>
  <li><strong>Context:</strong> <strong>Thu (fictional example)</strong>, a Year 4 IT intern in Hanoi (08:30–17:30, 2 priorities: Initiative + Conversation, rubric max 8 pts), set her Conversation Score <code>3/4</code> target in Week 1 as <em>"Sit at the loud 8-person team lunch table twice a week."</em> In Week 2 she scores <code>1/4</code>; in Week 3 she scores <code>1/4</code> again because the noisy table triggers intense shyness, so she eats at her desk scrolling her phone.</li>
  <li><strong>What a quiet intern usually does:</strong> Decides <em>"I am just not cut out for office socializing"</em>, deletes Conversation from her plan, and spends the remaining 11 weeks of OJT isolated at her desk.</li>
  <li><strong>What Thu does using Lesson 9.2:</strong> During her Sunday 20:00 15-minute review, Thu sees <strong>two consecutive weeks at <code>1/4</code></strong> (Red Zone) on Conversation while her Initiative priority is cruising at <code>3/4</code>! Instead of quitting Conversation, she tags <code>[FRICTION]</code> (jump to an 8-person table was 2 rungs too steep) and shrinks Score <code>3/4</code> down one rung to <strong>v1.1</strong>: <em>"Two calm 1-on-1 starter chats/week (invite 1 friendly QA teammate for a quick 10-min coffee/lunch walk, OR ask 1 context opener at the pantry)."</em> At 20:30 she texts her buddy <strong>Ha (fictional example)</strong>: <em>"Week 3 check-in: 4/8 (Initiative 3/4, Conversation 1/4 — 2nd week low). Win: sent morning updates 5/5 days before mentor asked. Tweak: 8-person lunch table is too steep right now, so I'm shrinking Conversation to 2 calm 1-on-1 chats for Week 4."</em> On Tuesday at 12:10, Thu calmly asks her seatmate: <em>"Hi Chi Linh, are you grabbing banh mi downstairs? Mind if I walk down with you?"</em> On Thursday afternoon at the pantry, she completes her second rep by asking a teammate a brief context opener: <em>"Is that the new tea in the breakroom? Does it taste strong?"</em> She also reminds herself that even if someone happens to be busy or declines, asking still counts as trying — she can simply ask again another day. By Sunday, Thu completes both 1-on-1 reps and hits <code>3/4</code> steadily.</li>
</ul>

<h3>💼 In job interviews and at work</h3>
<p>Running a calm, data-based weekly check-in is not just a student habit — it is literally the same core loop engineering teams and managers evaluate in junior developers:</p>
<ul>
  <li><strong>Sprint Retrospectives &amp; weekly team check-ins:</strong> Software teams run weekly or bi-weekly retrospectives to inspect metrics, spot system bottlenecks without blaming people, and commit to 1–2 small process tweaks (<a href="/courses/agile-teamwork/learn?lessonSlug=agl-6-2-planning-retro">Agile Teamwork — Lesson 6.2</a>). When you already run a 15-minute personal retro every Sunday, contributing calmly in team retros and weekly status reports (<a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-7-bao-cao-hourensou">Agile Teamwork — Lesson 9.7</a>) feels completely natural.</li>
  <li><strong>Behavioral interview question ("Tell me about a time you missed a goal or a plan did not work out"):</strong> Weak candidates either make excuses or attack themselves emotionally. Strong candidates describe the data objectively, name the real root cause without drama, explain the concrete adjustment they tested, and share the honest result (see full failure-story structure in <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">Interview Prep — Lesson 2.3</a>).</li>
</ul>

<div class="callout ok">
  <p><strong>Honesty rule — ONLY share real numbers and real tweaks you actually ran:</strong> Fill in the blanks below with a genuine setback and adjustment from your own semester or 90-day plan — never invent scores or exaggerate results.</p>
  <p><strong>Interview answer frame (~45 seconds, calm and data-driven):</strong><br>
  <em>"During [semester / OJT], I tracked a weekly goal to [your real goal, e.g., build steady progress on a tough project / speak up more in team meetings]. For [1–2 weeks], my actual weekly score dropped to [real score/data] because [real neutral root cause — e.g., the step I set was too steep / late-night bugs broke my schedule]. Instead of abandoning the plan or just promising to try harder, I reviewed my logs objectively, shrank the step to [real smaller adjustment or concrete cue patch], and tested it the following week. As a result, [your honest outcome — e.g., my consistency recovered to ___ and I learned to calibrate scope early instead of waiting until burnout]."</em></p>
</div>

<h3>🎯 Micro-challenge for today</h3>
<p><strong>One concrete task (&lt;= 15 minutes, doable TODAY at your desk — 100% private):</strong> Run a live (or dry-run) <strong>15-Minute Weekly Review</strong> covering your past 7 days so your fingers learn the exact four steps before next Sunday.</p>
<ol>
  <li><strong>Minutes 0–4:</strong> Set a 15-minute timer. Open your Lesson 9.1 blueprint/rubric (or write quick counts for the past 7 days: focused study days, speaking/social reps, voice sessions if any) and assign an honest <code>0–4</code> score for each priority strictly from facts.</li>
  <li><strong>Minutes 4–8:</strong> Pick ONE slipped day or low score from the past week and write a 1-line neutral bug report using one of the 4 tags (<code>[PROMPT]</code>, <code>[FRICTION]</code>, <code>[DISTRACTION]</code>, or <code>[ENERGY/SCHEDULE]</code>) — zero self-insults allowed.</li>
  <li><strong>Minutes 8–12:</strong> Check whether any priority needs a 1-notch tweak (or Hold steady), scan your calendar for next week's hardest day, and write <strong>ONE concrete Monday patch</strong> in an <code>If/When… I will…</code> sentence.</li>
  <li><strong>Minutes 12–15:</strong> Write <strong>1 real small win</strong> from the past 7 days, pick 1 Monday-safe reward, and draft your 3-line check-in note ready to paste at 20:30 Sunday (Accountability Tier 0 Solo or Accountability Tier 1 Buddy).</li>
</ol>
<ul>
  <li><strong>Easier version (for a low-energy or very busy day — 5 minutes, 100% private):</strong> Tally just ONE priority's score from the past 7 days (<code>0–4</code>), tag 1 neutral root cause, and write 1 honest small win in your notebook. <strong>Completing this easier version still counts fully as Done!</strong></li>
  <li><strong>Harder version (if you already have an Accountability Tier 1 buddy):</strong> Finish all 4 steps above AND send your real 3-line check-in report to your buddy tonight (or confirm your upcoming Sunday 20:30 slot with them).</li>
</ul>
<p><strong>Done when:</strong> You have a dated 4-step weekly review entry (or the 3-item easier version) written on paper or in your pinned phone note, containing real behavioral counts, a neutral bug tag, and at least 1 concrete small win.</p>

<h3>📝 Journal prompts</h3>
<p>Write 3 brief lines tonight at your evening log time (suggested: <strong>21:45</strong>, 2–5 minutes — curious scientist tone, zero self-judgment):</p>
<ol>
  <li>When I look back at my past 7 days, what harsh "mood verdict" popped into my head first — and how did that sentence change once I counted the actual ticks and artifacts?</li>
  <li>Which single bug tag (<code>[PROMPT]</code>, <code>[FRICTION]</code>, <code>[DISTRACTION]</code>, or <code>[ENERGY/SCHEDULE]</code>) explains most of my slips lately, and what ONE tiny adjustment could test a fix this Monday?</li>
  <li><strong>Weekly tracking scale (0–10):</strong> How calm and non-judgmental did I feel while looking honestly at my weekly numbers today? (<code>0</code> = wanted to hide/quit immediately, <code>10</code> = completely neutral like reading a server log — record this number to watch it climb over Weeks 1–13.)</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <p><strong>Build your reusable 13-Week Check-in Log Sheet &amp; run your first complete Sunday Review simulation (paper notebook or 1 pinned phone doc):</strong></p>
  <ol>
    <li><strong>Create a 13-row Score &amp; Trend Tracker table (5 min):</strong> Draw or type a clean table with 13 rows (Week 1 to Week 13) and 5 columns: <code>Week</code> | <code>P1 / P2 / (P3) Scores</code> | <code>Total</code> | <code>Top Bug Tag</code> | <code>1 Monday Tweak + 1 Small Win</code>. Tape it right beside your Lesson 9.1 blueprint (or pin it in your notes app).</li>
    <li><strong>Copy the 4-step 15-Minute Review template as a reusable checklist (4 min):</strong> Save the exact 4 blocks (Min 0–4 Tally &amp; Score, Min 4–8 Neutral Bug Tag, Min 8–12 2-Week Calibration + 60s Pre-mortem + 1 Tweak, Min 12–15 Small Win + 3-Line Check-in) at the top of your check-in page so you never stare at a blank page on Sunday at 20:00.</li>
    <li><strong>Fill Row 1 (or your current week) completely from real past-7-day data (7 min):</strong> Run all four steps honestly, apply the 2-week calibration check (if you already have 2 weeks of data), write your 1 Monday patch, and draft your 3-line check-in report (marking whether you are sending to Accountability Tier 0 Solo or Accountability Tier 1 Buddy).</li>
    <li><strong>Write your personal "Monday-Safe Celebration Menu" (2–4 min):</strong> List 3 small, low-cost rewards that recharge you on Sunday evening without breaking your 23:30 sleep boundary or skipping Monday's routine.</li>
  </ol>
  <p><strong>Done when:</strong> You have (1) a saved 13-week trend table with your current week's row filled in honestly, (2) a reusable 4-step 15-minute review checklist, (3) a drafted 3-line check-in message, and (4) 3 Monday-safe small-win rewards written down.</p>
</div>

<h3>❓ Quick self-check</h3>
<p><strong>Question 1:</strong> <strong>Nam (fictional example)</strong> scored <code>10/12</code> in Week 1, then hit a heavy assignment week in Week 2 and scored <code>6/12</code> (still studying 4 days and sending 1 group-chat question, with zero 23:59 crams). Feeling embarrassed, Nam decides to skip his Sunday 20:30 check-in with his buddy and says he will "rewrite his whole 90-day plan with 2 new priorities and a new app" next Sunday instead. Name the TWO traps Nam is falling into and what he should do tonight.</p>
<div class="callout ok">
  <p><strong>Answer:</strong> (1) <strong>Hiding on a low week</strong> (breaks the steering loop and feeds shame/avoidance) and (2) <strong>Over-correcting / rewriting from scratch after one rough week</strong> (violates the 2-week calibration rule and changes too many variables at once). Tonight, Nam should read his actual data (<code>6/12</code> during a crunch week still beat his Day-1 baseline!), send an honest 3-line check-in at 20:30, keep his rubric steady, and test just ONE small cue patch on Monday.</p>
</div>

<p><strong>Question 2:</strong> <strong>Vy (fictional example)</strong> chose <em>Speaking up</em> as Priority 2 with Score <code>3/4</code> set to <em>"Raise hand and ask 2 questions aloud in lectures each week."</em> She scores <code>0/4</code> in Week 1 and <code>1/4</code> in Week 2 because her heart pounds whenever she thinks about speaking in front of 60 students. Using Lesson 9.2's 2-week calibration rule, what is Vy's best move for Week 3?</p>
<div class="callout ok">
  <p><strong>Answer:</strong> Two consecutive weeks in the Red Zone (<code>0–1/4</code>) mean the rung is too steep right now — NOT that Vy should quit Speaking up! Under the 2-week calibration rule (and graded exposure principles), Vy should <strong>shrink Score <code>3/4</code> down to Speaking Tier 1</strong> for Weeks 3–4: e.g., <em>"Write 1 question on paper before class, ask a seatmate 1-on-1, or post a clear message in the class/group chat (2 reps/week)."</em> Once she hits <code>4/4</code> comfortably for two weeks at Speaking Tier 1, she can step up to the next rung — asking the lecturer 1-on-1 right after class (a light live spoken rep) — before moving back to raising her hand aloud in lecture.</p>
</div>

<p><strong>Question 3:</strong> <strong>Duc (fictional example)</strong> finishes Week 3 with a great <code>11/12</code> score on his rubric. To celebrate, he tells himself <em>"I crushed this week — I deserve to play ranked games until 02:30 tonight and take Monday and Tuesday off my 45-minute plan!"</em> Which psychological trap just showed up, and how should Duc celebrate instead?</p>
<div class="callout ok">
  <p><strong>Answer:</strong> That is <strong>moral licensing</strong> (the "I did good, so I'm allowed to slack off" trap — Monin &amp; Miller, 2001): wrecking Sunday sleep and skipping two consecutive days breaks both his sleep foundation and James Clear's "never miss twice" rule, often triggering a Week 4 slump. Instead, Duc should pick a <strong>Monday-safe celebration</strong> (e.g., 45–60 minutes of guilt-free gaming ending by 22:45, or a favorite drink Monday morning) while keeping lights out by 23:30 and showing up normally on Monday.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">15-minute weekly review</span><span class="v">A fixed-time Sunday 4-step ritual (tally/score, tag root cause, tune/tweak, celebrate/send) that steers your 90-day plan without becoming a chore.</span></div>
  <div class="kv"><span class="k">Data vs. mood audit</span><span class="v">Judging a week from countable artifacts (wall ticks, rubric scores, recordings) first, before all-or-nothing evening feelings distort the verdict.</span></div>
  <div class="kv"><span class="k">All-or-nothing thinking</span><span class="v">A CBT cognitive distortion (Beck, 1960s) where missing 1–2 days makes you label the entire week a total failure and abandon the whole plan.</span></div>
  <div class="kv"><span class="k">2-week calibration rule</span><span class="v">A practical course rule: hold steady on 2–3/4, shrink 1 notch after two consecutive 0–1/4 weeks, and nudge up 1 notch after two effortless 4/4 weeks.</span></div>
  <div class="kv"><span class="k">Neutral root-cause tag</span><span class="v">Debugging a slip with factual system tags (<code>[PROMPT]</code>, <code>[FRICTION]</code>, <code>[DISTRACTION]</code>, <code>[ENERGY/SCHEDULE]</code>) instead of character blame.</span></div>
  <div class="kv"><span class="k">Self-forgiveness</span><span class="v">Letting go of harsh guilt after a slip so you can learn and return cleanly — linked to lower future procrastination (Wohl, Pychyl &amp; Bennett, 2010).</span></div>
  <div class="kv"><span class="k">Monday-safe celebration</span><span class="v">A small, bounded reward for genuine progress (including recovery wins) that recharges you without triggering moral licensing or breaking sleep.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Cap review at 15 minutes every Sunday:</strong> Run the exact 4 steps at 20:00–20:15 (Score 0–4 → Tag root cause → Tune &amp; pick 1 Monday tweak → Celebrate &amp; copy 3-line report) so check-ins stay light across all 13 weeks.</li>
  <li><strong>Read your artifacts, never your Sunday-night mood:</strong> Count ticks, reps, and clips against your Day-1 baseline; missing a single occasion does not materially harm habit formation (Lally et al., 2010) — treating a partial week with 1–2 missed days as active progress is a practical inference of this course — and low weeks are the most important weeks to check in honestly.</li>
  <li><strong>Calibrate difficulty with the 2-week rule:</strong> Two weeks at <code>0–1/4</code> → shrink scope or drop 1 starter rung (never quit the priority); <code>2–3/4</code> → hold steady; two comfortable weeks at <code>4/4</code> → nudge up 1 small notch on at most one priority.</li>
  <li><strong>Debug slips like an engineer, not a judge:</strong> Tag the concrete obstacle (<code>[PROMPT]</code>, <code>[FRICTION]</code>, <code>[DISTRACTION]</code>, or <code>[ENERGY/SCHEDULE]</code>), ship ONE small Monday patch, and avoid rewriting your whole plan after one bumpy week.</li>
  <li><strong>Celebrate small and recovery wins safely:</strong> Acknowledge showing up (including 10-minute floors and honest check-ins) with a bounded, Monday-safe reward that protects sleep and avoids moral licensing.</li>
  <li><strong>Next step:</strong> Keep your 13-week trend tracker running and move to <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-3-vuot-tuong">Lesson 9.3 — Hitting the wall in Weeks 3–6</a> to prepare your relapse and 3-step restart plan for exams, illness, and trips home.</li>
</ul>

<a class="link-card" href="https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">NHS Self-Help Guides, Tools and Activities</span><span class="lc-sub">Evidence-based CBT thought-checking, self-monitoring, and sleep tools — plus clear guidance on when to reach out for professional help.</span></span>
</a>
<a class="link-card" href="https://www.apa.org/monitor/2010/04/procrastination" target="_blank" rel="noopener">
  <span class="lc-ico">🧠</span>
  <span class="lc-body"><span class="lc-title">APA Monitor — Psychology of Procrastination</span><span class="lc-sub">Explore why procrastination is driven by mood and avoidance, and why forgiving slips instead of self-punishing helps you return faster.</span></span>
</a>
<a class="link-card" href="https://www.behaviormodel.org/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">BJ Fogg's Behavior Model (B = MAP)</span><span class="lc-sub">See why shrinking task difficulty (Ability), adjusting Prompts, and celebrating small wins beat raw willpower when a habit stalls.</span></span>
</a>
<a class="link-card" href="https://www.atlassian.com/team-playbook" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Atlassian Team Playbook — Retrospectives &amp; Health Checks</span><span class="lc-sub">See how real software teams run blameless weekly retrospectives and tiny process tweaks — the exact workplace twin of your 15-minute Sunday check-in.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.2 · Dự án cuối khoá: 90 ngày thay đổi</span>
<h2>Chạy buổi check-in Chủ nhật 15 phút đọc số liệu, chỉnh độ khó và không để một tuần chệch nhịp phá hỏng cả kế hoạch 90 ngày</h2>
<p class="lead">Vẽ ra bản thiết kế 90 ngày gọn gàng ở <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-1-thiet-ke">Bài 9.1</a> mới là một nửa hệ thống — nửa còn lại là cách bạn lái nó khi hạn nộp dồn tới, phòng trọ ồn hoặc năng lượng tụt dốc. Trong bài này, bạn sẽ luyện một quy trình <strong>review tuần 15 phút</strong> cố định (gợi ý khởi đầu: <strong>20h00–20h15 tối Chủ nhật</strong>, ngay trước mốc gửi tin nhắn check-in 3 dòng lúc <strong>20h30</strong>) để chấm hành vi thật thay vì cảm giác nhất thời, chỉnh độ khó tăng hoặc giảm theo quy tắc 2 tuần, ghi nguyên nhân khi trượt như nhật ký gỡ lỗi trung tính, và ăn mừng tiến bộ nhỏ mà không tự buông lỏng.</p>

<div class="note-ct">
  <p><strong>Vị trí của Bài 9.2 trong Chương 9:</strong> Bạn đã khoá xong bản thiết kế 1 trang, đồng hồ 45 phút/ngày (kèm bản sàn ngày mệt 10 phút), rubric tuần 0–4 điểm và nhịp check-in 20h30 Chủ nhật ở <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-1-thiet-ke">Bài 9.1</a>. Hôm nay bạn học <strong>vòng lặp tinh chỉnh hằng tuần</strong> cho các tuần bình thường và tuần hơi chệch nhịp. Nếu sang Tuần 3–6 bạn bị tụt sâu nhiều tuần liền vì thi giữa kỳ, ốm hay về quê, hãy dùng đúng kịch bản tái khởi động 3 bước ở <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-3-vuot-tuong">Bài 9.3</a>; và đến Tuần 13, mở <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-4-tong-ket">Bài 9.4</a> để đo lại và tổng kết Ngày 90.</p>
</div>

<h3>🧭 Vì sao điều này quan trọng</h3>
<p>Hãy để ý kịch bản rất quen xảy ra với hầu hết sinh viên IT hướng nội vào khoảng tối Chủ nhật Tuần 2. Tuần 1 bạn chạy bản kế hoạch 90 ngày khá trơn tru, giữ được 45 phút mỗi ngày vài tối liền và thấy trong lòng nhẹ nhõm. Sang Tuần 2, tối thứ Ba gặp lỗi bài lab kéo dài, tối thứ Năm đi học về mệt lử — thế là bạn lỡ hai buổi học đủ và ngập ngừng không bật mic nói trong cuộc họp nhóm. Tới tối Chủ nhật vừa mệt vừa bực mình, một giọng quen thuộc vang lên trong đầu: <em>"Tuần này hỏng hết rồi. Kế hoạch đứt mạch rồi. Thôi để tháng sau làm lại từ đầu."</em></p>
<p>Khi không có một buổi review tuần có cấu trúc, ba cái bẫy âm thầm biến một tuần hơi chệch nhịp thành bỏ cuộc hẳn:</p>
<ul>
  <li><strong>Cảm giác ghi đè lên trí nhớ:</strong> Tối Chủ nhật đang mệt, não bạn chỉ nhớ đúng hai tối bỏ dở và xoá sạch bốn ngày bạn đã ngồi vào bàn — khiến bạn tưởng mình được 0 điểm trong khi số liệu thật là một tuần đạt một phần rất đáng kể.</li>
  <li><strong>Bạn đổ lỗi cho bản thân thay vì chỉnh một tham số:</strong> Khi khung giờ học hoặc bậc giao tiếp hơi quá sức với lịch học kỳ này, bạn kết luận <em>"Mình đúng là lười và kém cỏi"</em> thay vì thu nhỏ bước đi còn một nửa cho Tuần 3.</li>
  <li><strong>Sự im lặng cắt đứt vòng đồng hành:</strong> Ngại vì tuần điểm chưa đẹp, bạn bỏ luôn tin nhắn check-in 20h30 Chủ nhật, sáng thứ Hai không mở bảng theo dõi nữa, rồi trôi dần về thói quen cũ.</li>
</ul>
<p>Hãy liên tưởng kế hoạch 90 ngày giống một dịch vụ web bạn vừa đưa lên chạy sáng thứ Hai. Không đội kỹ sư nào xoá sạch toàn bộ mã nguồn chỉ vì tối thứ Năm tốc độ phản hồi chậm đi một chút! Thay vào đó, mỗi tuần họ mở bảng theo dõi lên, đọc đúng số liệu thật (không đoán theo cảm tính), gắn nhãn nguyên nhân gốc của chỗ nghẽn, tung một bản vá nhỏ cho thứ Hai và ghi nhận những phần vẫn chạy ổn. Học xong bài này, bạn sẽ có sẵn <strong>Phiếu Review Tuần 15 Phút</strong> in được và cách hiệu chỉnh điềm tĩnh để mỗi tuần chệch nhịp giúp kế hoạch <em>khôn hơn</em> thay vì chết yểu.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Không review · 1</span><span class="lz-t">Gặp một tuần bận</span><span class="lz-d">Lỡ 2 ngày vì tuần bài lab nặng; tự chấm cả tuần bằng cảm giác tội lỗi tối Chủ nhật.</span></div>
  <div class="lz-step"><span class="lz-k">Không review · 2</span><span class="lz-t">Giấu sổ &amp; bỏ hẳn</span><span class="lz-d">Ngại nên bỏ check-in Chủ nhật → gấp sổ → bỏ luôn cả kế hoạch 90 ngày ngay từ Tuần 3.</span></div>
  <div class="lz-step"><span class="lz-k">Review 15 phút · 1</span><span class="lz-t">Đọc số liệu + gắn nhãn lỗi</span><span class="lz-d">Cộng dấu bảng tường theo rubric 0–4 (phát hiện 7/12 chứ không phải 0/12) và ghi 1 nguyên nhân trung tính.</span></div>
  <div class="lz-step"><span class="lz-k">Review 15 phút · 2</span><span class="lz-t">Vá 1 điểm + đi tiếp</span><span class="lz-d">Chỉnh độ khó nếu cần, ăn mừng 1 tiến bộ thật, gửi check-in 3 dòng lúc 20h30, sáng thứ Hai chạy tiếp.</span></div>
</div>

<h3>🕒 Mẫu review tuần 15 phút: bốn bước cố định trước 20h30 Chủ nhật</h3>
<p><strong>(a) Nó là gì và mức độ bằng chứng.</strong> <strong>Mẫu review tuần 15 phút</strong> là một nghi thức ngắn cố định giờ vào tối Chủ nhật (gợi ý khởi đầu: <strong>20h00–20h15 Chủ nhật</strong>, chừa sẵn 15 phút đệm trước mốc gửi báo cáo 3 dòng lúc <strong>20h30</strong> từ Bài 9.1), gồm đúng bốn bước rạch ròi: (1) đếm bằng chứng và chấm rubric 0–4, (2) gắn nhãn nguyên nhân gốc khi trượt, (3) quyết định giữ nguyên hay chỉnh độ khó kèm 1 điều chỉnh cho thứ Hai, và (4) ghi 1 thắng lợi nhỏ rồi chép sang tin nhắn 3 dòng. Tách rõ cơ sở khoa học và phần thiết kế của khoá:</p>
<ul>
  <li><strong>Behavioral self-monitoring (tự theo dõi hành vi — thành phần thực hành thường dùng trong CBT, Aaron Beck thập niên 1960; tài liệu tự trợ giúp của NHS):</strong> Định kỳ nhìn lại nhật ký hành vi bằng chữ giúp việc tự đánh giá bám vào việc làm thật thay vì tâm trạng nhất thời.</li>
  <li><strong>Nhịp hạn đều có yếu tố bên ngoài (Ariely &amp; Wertenbroch, 2002 — mức bằng chứng: vừa):</strong> Hạn tự đặt có giúp ích, nhưng kém hơn hạn chia đều do người khác đặt. Ghép buổi review Chủ nhật với tin nhắn 20h30 gửi bạn đồng hành (<strong>Bậc đồng hành 1</strong>) hoặc khung tự lưu (<strong>Bậc đồng hành 0</strong>) là <strong>ứng dụng thực hành</strong> của nhịp chia đều, không phải thí nghiệm ghép đôi trực tiếp của bài báo đó. <em>(Lưu ý phân biệt hai thang bậc trong bài: <strong>Bậc đồng hành 0/1</strong> chỉ kênh check-in tự lưu hay gửi bạn đồng hành, còn <strong>Bậc nói 1</strong> chỉ bậc khởi đầu của mảng Dám nói như viết ra giấy, hỏi bạn ngồi cạnh hoặc nhắn chat.)</em></li>
  <li><strong>Mốc đúng 15 phút, chia 4 chặng (4 + 4 + 4 + 3 phút) và giờ 20h00–20h15 / 20h30 Chủ nhật:</strong> Đây là <strong>gợi ý thực hành khởi đầu của khoá (tự chỉnh sau 1–2 tuần)</strong> cho khớp lịch tối Chủ nhật của sinh viên, tránh biến buổi review thành một việc nặng nề kéo dài hai tiếng.</li>
</ul>

<p><strong>(b) Vì sao giới hạn cứng 15 phút lại hiệu quả (liên tưởng đời thường).</strong> Hãy coi buổi review 15 phút giống việc kiểm tra nhanh lốp và nhớt xe máy tối Chủ nhật trước khi đi học sáng thứ Hai. Nếu mỗi lần kiểm tra phải tháo tung cả máy mất ba tiếng, chẳng ai chịu làm — ta sẽ cứ chạy cho tới khi xe chết máy giữa đường. Nhờ đóng khung cứng <strong>tối đa 15 phút bấm giờ</strong> và lặp lại y hệt bốn ô mỗi Chủ nhật, ngay cả khi vừa qua một tuần mệt rã rời bạn vẫn ngồi xuống làm gọn trước 20h15 được.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Phút 0–4 · Bước 1: Đếm &amp; Chấm</span><span class="lz-v">Mở bảng tường, nhật ký tối và thư mục ghi âm. Đếm số ngày đủ [X], bản sàn [o] và số lượt thật. Chấm 0–4 điểm mỗi mảng theo đúng rubric Bài 9.1.</span></div>
  <div class="lz-layer"><span class="lz-k">Phút 4–8 · Bước 2: Gắn nhãn nguyên nhân</span><span class="lz-v">Với mọi mảng &lt;= 2/4 (hoặc ngày bị trượt), chọn 1–2 nhãn lỗi trung tính ([PROMPT], [FRICTION], [DISTRACTION], [ENERGY/SCHEDULE]) — tuyệt đối không mắng bản thân.</span></div>
  <div class="lz-layer"><span class="lz-k">Phút 8–12 · Bước 3: Chỉnh độ khó &amp; 1 bản vá</span><span class="lz-v">So quy tắc 2 tuần (Giữ nguyên / Hạ 1 nấc / Nhích 1 nấc), quét nhanh 60 giây ngày nặng nhất tuần tới, và chốt ĐÚNG MỘT điều chỉnh cho thứ Hai.</span></div>
  <div class="lz-layer"><span class="lz-k">Phút 12–15 · Bước 4: Ăn mừng &amp; Gửi tin</span><span class="lz-v">Ghi 1 tiến bộ nhỏ cụ thể (bằng chứng đã hiện diện), chọn 1 phần thưởng lành mạnh, rồi chép báo cáo 3 dòng sẵn sàng cho mốc 20h30 (Bậc đồng hành 0 Tự kiểm hoặc Bậc đồng hành 1 Bạn đồng hành).</span></div>
</div>

<p><strong>(c) Cách làm từng bước để chạy buổi review 15 phút êm ru mỗi tối Chủ nhật:</strong></p>
<ol>
  <li><strong>Bấm đồng hồ đếm ngược đúng 15 phút lúc 20h00 (bật Không làm phiền trên điện thoại):</strong> Đặt trước mặt ba thứ: tờ kế hoạch 90 ngày 1 trang (có bảng rubric 0–4), bảng tường / sổ nhật ký tối, và (nếu luyện giọng) thư mục tệp ghi âm.</li>
  <li><strong>Chấm điểm hoàn toàn từ bằng chứng (Phút 0–4):</strong> Đếm dấu tích và sản phẩm trước — <em>tuyệt đối không</em> ước lượng bằng trí nhớ! Ghi điểm (<code>0</code>–<code>4</code>) cạnh từng mảng và cộng tổng (trên thang 8 điểm cho 2 mảng, hoặc 12 điểm cho 3 mảng).</li>
  <li><strong>Viết báo cáo lỗi trung tính 1 dòng cho chỗ trượt (Phút 4–8):</strong> Hỏi <em>"Hệ thống bị kẹt ở mắt xích nào?"</em> thay vì <em>"Sao mình tệ thế này?"</em> Gắn nhãn nguyên nhân cụ thể (xem chi tiết ở mục sau).</li>
  <li><strong>Chọn MỘT điều chỉnh cho thứ Hai + quét ngày khó nhất tuần tới (Phút 8–12):</strong> Quyết định từng mảng giữ nguyên, thu nhỏ 1 nấc hay nhích lên 1 nấc (theo quy tắc 2 tuần), rồi viết ĐÚNG MỘT điều chỉnh nhỏ sẽ thử vào thứ Hai.</li>
  <li><strong>Ghi MỘT thắng lợi nhỏ thật sự + dán báo cáo 3 dòng lúc 20h30 (Phút 12–15):</strong> Hết 15 phút đồng hồ kêu là dừng — không ngồi nghiền ngẫm thêm. Gửi 3 dòng cho bạn đồng hành (hoặc mục tự lưu Bậc đồng hành 0) lúc 20h30, đóng sổ và nghỉ ngơi tối Chủ nhật.</li>
</ol>

<p><strong>(d) Phiếu mẫu in được + ví dụ đã điền — Buổi Review Chủ nhật Tuần 2 của Minh (20h00–20h15):</strong> Gặp lại <strong>Minh (ví dụ hư cấu)</strong> từ Bài 9.1 (SV IT năm 3, đồ án SWP391 + học lại môn backend; 2 mảng chính + 1 nhánh nhẹ giọng nói; rubric tối đa 12 điểm, vùng Đạt <code>&gt;= 9/12</code>). Sau Tuần 1 khá ổn (<code>9/12</code>), Tuần 2 Minh đụng bài kiểm tra giữa kỳ và lỗi code tối thứ Năm. Xem Minh điền trọn 4 bước trong đúng 15 phút:</p>

<pre><code class="language-text">PHIẾU REVIEW TUẦN 15 PHÚT — MINH (VÍ DỤ HƯ CẤU | TUẦN 2 / 13)
Ngày: Chủ nhật, hết Tuần 2 | Giờ làm: 20h00 - 20h15 | Hạn đệm check-in: 09h00 Thứ Hai

[BƯỚC 1 — PHÚT 0-4: ĐẾM SỐ LIỆU &amp; CHẤM RUBRIC 0-4 (KHÔNG ĐOÁN THEO CẢM GIÁC)]
- Ưu tiên 1 (Trì hoãn, 19h30): Đạt 4/7 ngày (2 ngày đủ 25p [X] + 2 bản sàn 5p [o]);
  bỏ T3, T6 &amp; khung 19h30 CN; 0 lab chạy nước rút 23h59 (mở lab sớm 3 ngày).  -&gt; Điểm: 2/4
- Ưu tiên 2 (Dám nói, Bậc nói 1): 1 lượt Bậc nói 1 (nhắn rõ lỗi bug trên chat SWP391 Thứ 4)
  + 1 câu hỏi viết sẵn ra giấy Thứ 5 (khựng lại chưa dám bật mic chiều Thứ 6 14h00). -&gt; Điểm: 2/4
- Ưu tiên 3 (Giọng nói nhẹ):   2 buổi đủ 15p + 1 bản sàn 3p (cầu thang tối Thứ 6)
  + lưu tệp 2026-12-21_d14_check.m4a + 3 câu giọng Hà Nội (0 lỗi chính tả).   -&gt; Điểm: 3/4
=&gt; TỔNG TUẦN 2: 7/12  (Tuần 1 đạt 9/12 | Vùng Đạt: &gt;= 9/12 | Trạng thái: Tuần bận đạt một phần)

[BƯỚC 2 — PHÚT 4-8: NHẬT KÝ NGUYÊN NHÂN TRUNG TÍNH (NHÃN LỖI, KHÔNG TỰ TRÁCH)]
- UT1 (2/4): [ENERGY/SCHEDULE] + [DISTRACTION] -&gt; Tối Thứ 3 ôn kiểm tra giữa kỳ backend tới
  01h15; tối Thứ 6 về phòng lúc 19h15 mệt nên cầm luôn điện thoại trên bàn xem YouTube 70 phút.
- UT2 (2/4): [FRICTION] -&gt; Khựng trước lúc bật mic họp SWP391 chiều Thứ Sáu 14h00 vì ghi chú chuẩn bị dài
  quá (5 gạch đầu dòng dày đặc) thay vì 2 câu ngắn gọn.

[BƯỚC 3 — PHÚT 8-12: KIỂM ĐỘ KHÓ (QUY TẮC 2 TUẦN) + QUÉT TUẦN TỚI + 1 ĐIỀU CHỈNH]
- Quyết định độ khó: GIỮ NGUYÊN cả 3 rubric (mới 1 tuần ở mức 2/4 — CHƯA phải 2 tuần 0-1/4).
- Ngày nặng nhất tuần tới (quét 60 giây): Thứ Tư (demo sprint SWP391 + ca lab tối).
  Phương án đặt trước: chủ động dùng bản sàn ngày mệt 10p (5p UT1 + 3p giọng + 2p nhật ký) tối Thứ 4!
- ĐÚNG MỘT điều chỉnh Thứ Hai (kế hoạch ứng phó): NẾU về phòng sau 19h00 trong trạng thái mệt,
  tôi sẽ cắm sạc điện thoại lên kệ TRƯỚC KHI ngồi xuống bàn và chỉ chạy bản sàn 5 phút trước.

[BƯỚC 4 — PHÚT 12-15: TIẾN BỘ NHỎ + ĂN MỪNG LÀNH MẠNH + CHÉP TIN 20H30]
- Tiến bộ nhỏ thật sự: Hai tuần liên tiếp KHÔNG có bài lab nào nộp lúc 23h59, VÀ tối Thứ 6 mệt
  vẫn ra cầu thang chạy bản sàn giọng 3 phút thay vì bỏ trắng.
- Phần thưởng lành mạnh: Pha cốc trà nóng + xem 1 tập phim (40 phút), tắt đèn trước 23h30.
- Đã sẵn sàng tin check-in 20h30 chưa? CÓ (đã chép 3 dòng sang khung chat với Kiên).</code></pre>

<p><strong>(e) Nếu tối Chủ nhật 20h00 bị kẹt đột xuất vì ăn cơm gia đình, chạy gấp đồ án hay đang trên xe về quê thì sao?</strong> Đó chính là lý do giao ước của bạn luôn có <strong>khoảng đệm tới 09h00 sáng thứ Hai</strong> (kèm <strong>bản review khẩn cấp 3 phút</strong>): cộng nhanh ba con số điểm vào ghi chú điện thoại (1 phút), ghi một câu ngắn giải thích tình hình (1 phút) và gửi bản check-in 1 dòng (1 phút). Một buổi review 3 phút hơi vội sáng thứ Hai vẫn bảo vệ mạch 90 ngày tốt hơn gấp nhiều lần so với việc bỏ trắng cả tuần.</p>

<h3>📊 Đọc số liệu, không đọc cảm giác: tách sự thật khỏi lối nghĩ "tất cả hoặc không"</h3>
<p><strong>(a) Nó là gì và mức độ bằng chứng.</strong> <strong>Đọc số liệu thay vì đọc cảm giác</strong> là quy tắc nhìn thẳng vào các bằng chứng đếm được (dấu tích bảng tường, số lượt nhật ký, tệp ghi âm có ngày, số tin nhắn góp ý) <em>trước khi</em> để bộ não cảm xúc tuyên án cả tuần học. Vì sao tách hai thứ này lại quan trọng đến vậy?</p>
<ul>
  <li><strong>Các lối nghĩ méo mó trong CBT (cognitive distortions — Aaron Beck thập niên 1960; hướng dẫn tự trợ giúp CBT của NHS — bằng chứng mạnh cho CBT như liệu pháp, ứng dụng thực hành ở đây cho buổi review tuần):</strong> Khi đang mệt hoặc hụt hẫng, não ta rất dễ chạy tự động các lối nghĩ như <strong>all-or-nothing thinking (tất cả hoặc không)</strong> (<em>"Bỏ hai ngày nghĩa là hỏng cả tuần"</em>), <strong>mental filtering (lọc tiêu cực)</strong> (chỉ phóng to một buổi họp bị khựng và xoá sạch ba buổi học tốt), và <strong>catastrophizing (thảm hoạ hoá)</strong> (<em>"Tuần này được 7/12 nghĩa là mình chẳng bao giờ thay đổi được"</em>).</li>
  <li><strong>Lỡ một lần KHÔNG xoá sạch tiến trình thói quen (Lally và cộng sự, 2010 — <em>European Journal of Social Psychology</em>, 96 người — mức bằng chứng: vừa):</strong> Nghiên cứu theo dõi thói quen hằng ngày suốt nhiều tháng cho thấy việc lỡ <em>một lần</em> không làm hỏng đáng kể đường cong tiến tới tự động hoá. Việc coi một tuần <code>7/12</code> (hay một tuần lỡ 1–2 ngày) vẫn là tuần đang đi tiếp, không phải quay về Ngày 0, là <strong>suy luận thực hành của khoá</strong>, không phải kết quả trực tiếp của nghiên cứu Lally.</li>
  <li><strong>Trì hoãn là cơ chế sửa tâm trạng (Sirois &amp; Pychyl, 2013 — mức bằng chứng: vừa–mạnh):</strong> Vì con người né tránh những việc gây xấu hổ hay khó chịu, nếu bạn biến buổi review Chủ nhật thành phiên toà tự kết tội thì chính bạn sẽ bắt đầu… trì hoãn luôn buổi review Chủ nhật! Đọc số liệu trung tính giúp gỡ bỏ cảm giác bị đe doạ.</li>
</ul>

<p><strong>(b) Vì sao cảm giác là một bảng đo hỏng (liên tưởng đời thường).</strong> Hãy tưởng tượng bạn kiểm tra tiền sinh hoạt trong tháng bằng cách ngồi đoán xem tối Chủ nhật trời mưa mình <em>cảm thấy</em> giàu hay nghèo — rất dễ hoảng hốt dù trong tài khoản vẫn đủ tiền tới cuối tháng! Cảm xúc của bạn là thật và đáng được tôn trọng, nhưng cảm xúc là một kế toán rất tệ. Hãy mở sổ kế toán (bảng tường và rubric 0–4) trước, đọc rõ các con số thành tiếng và để dữ liệu giúp hệ thần kinh của bạn dịu xuống.</p>

<table>
  <thead>
    <tr>
      <th>Lời phán của cảm giác tối Chủ nhật (méo mó)</th>
      <th>Lối nghĩ đang hoạt động</th>
      <th>Số liệu thật nói gì (bảng tường + rubric)</th>
      <th>Kết luận bình tĩnh theo dữ liệu</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><em>"Bỏ Thứ 3 với Thứ 6 — hỏng sạch cả tuần rồi!"</em></td>
      <td>Tất cả hoặc không</td>
      <td>Đạt 4/7 ngày (2 đủ <code>[X]</code> + 2 bản sàn <code>[o]</code>); 0 bài lab chạy nước rút 23h59 → UT1 = <code>2/4</code>.</td>
      <td>Tuần thi đạt một phần; mạch thói quen vẫn sống 4 ngày. Giữ nguyên rubric, vá dấu hiệu điện thoại tối Thứ 6.</td>
    </tr>
    <tr>
      <td><em>"Có hai hôm chỉ chạy bản sàn, chứng tỏ mình đang lười."</em></td>
      <td>Phủ nhận điều tích cực</td>
      <td>Vẫn hiện diện 4/7 ngày giữa tuần thi (2 đủ <code>[X]</code> + 2 bản sàn <code>[o]</code>) thay vì bỏ trắng.</td>
      <td>Bản sàn ngày mệt chạy <em>đúng như thiết kế</em> ở Bài 9.1. Cứ tự tin tính những dấu <code>[o]</code> đó.</td>
    </tr>
    <tr>
      <td><em>"Thứ 6 khựng không bật mic được — mình vẫn vô dụng khi nói."</em></td>
      <td>Lọc tiêu cực + khái quát hoá quá mức</td>
      <td>Thứ 4 nhắn báo lỗi rõ trong nhóm + Thứ 5 viết sẵn 1 câu hỏi → UT2 = <code>2/4</code> (xuất phát là 0 lượt!).</td>
      <td>Vẫn cao hơn điểm xuất phát Ngày 1; sự cố Thứ 6 chỉ báo cần rút kịch bản xuống 2 câu ngắn cho tuần sau.</td>
    </tr>
    <tr>
      <td><em>"Tuần 1 được 9/12, Tuần 2 còn 7/12 — mình đang tụt dốc rồi."</em></td>
      <td>Thảm hoạ hoá</td>
      <td>Trung bình 2 tuần là <code>8/12</code>; Tuần 2 có bài kiểm tra giữa kỳ mà Tuần 1 không có.</td>
      <td>Dao động tự nhiên của học kỳ, không phải sụp đổ. Luôn nhìn xu hướng 2–4 tuần, đừng hoảng vì một tuần lẻ.</td>
    </tr>
    <tr>
      <td><em>"Tuần này thấy ổn lắm, khỏi cần đếm!"</em></td>
      <td>Thiên lệch cảm tính chủ quan</td>
      <td>Đếm lại thật thì chỉ ngồi bàn 2 tối và bỏ trắng luyện giọng cả tuần → điểm thật là <code>3/12</code>, không phải 9/12.</td>
      <td>Đọc số liệu có ích cả hai chiều: nó phát hiện sớm tình trạng trôi nhịp trước khi mất hút ba tuần liền!</td>
    </tr>
  </tbody>
</table>

<p><strong>(c) Cách làm từng bước — Bài đối chiếu "Cảm giác vs. Số liệu" trong 3 phút khi tuần thấy tệ:</strong></p>
<ol>
  <li><strong>Ghi lại đúng câu cảm giác tối Chủ nhật trong 1 dòng trung thực</strong> (ví dụ: <em>"Lúc này mình thấy nản và nghĩ Tuần 2 tệ hại"</em>) — gọi tên cảm xúc để thừa nhận nó, chứ không làm theo nó.</li>
  <li><strong>Đặt bằng chứng vật lý ngay bên cạnh:</strong> Đếm dấu <code>[X]</code>, dấu <code>[o]</code>, số câu hỏi đã viết/tin nhắn đã gửi và số tệp ghi âm. Luôn so với <strong>điểm xuất phát Ngày 1</strong> ở Bài 9.1, đừng so với một con robot hoàn hảo 100%.</li>
  <li><strong>Chuyển thành một câu kết luận trung tính bằng số:</strong> Thay <em>"Mình thất bại rồi"</em> bằng <em>"Tuần 2 giữa kỳ mình đạt 7/12, giữ được 4/7 ngày học, 0 lần chạy 23h59 và vẫn tốt hơn điểm xuất phát Ngày 1."</em></li>
</ol>

<p><strong>(d) Ví dụ mẫu đã điền — Bảng đối chiếu "Cảm giác vs. Số liệu" Tuần 2 của Minh (3 phút trong Bước 1):</strong></p>

<pre><code class="language-text">ĐỐI CHIẾU CẢM GIÁC VS. SỐ LIỆU — MINH (VÍ DỤ HƯ CẤU | CHỦ NHẬT TUẦN 2, 20H02)

1. BỘ NÃO ĐANG MỆT NÓI GÌ LÚC 19H55 (CẢM GIÁC):
   "Mình bỏ Thứ 3 với Thứ 6, lại còn im thít lúc họp SWP391 Thứ 6. Lại quay về kiểu lười cũ
   rồi. Hay tạm dừng kế hoạch 90 ngày đợi thi xong rồi tính tiếp."

2. BẢNG THEO DÕI &amp; SẢN PHẨM THẬT CHO THẤY GÌ (SỐ LIỆU):
   - Dấu bảng tường:   T2 [X], T3 [-], T4 [o], T5 [X], T6 [-], T7 [o], CN [-]
                       -&gt; 4/7 ngày hoạt động, 0 lần bỏ 2 ngày liền (so với Ngày 1: 3 tối/tuần + chạy 23h59!)
   - Hạn nộp bài:      0 bài lab nộp lúc 23h59 (bài backend mở làm trước hạn 3 ngày).
   - Bằng chứng nói:   1 tin báo lỗi rõ ràng Thứ 4 trên chat SWP391 + 1 câu viết sẵn Thứ 5
                       (so với Ngày 1: chỉ 1 tin nhắn trong cả 2 tuần!).
   - Thư mục giọng:    Đã lưu 2026-12-21_d14_check.m4a; đủ 3/3 buổi (2 đủ + 1 bản sàn).
   - Điểm rubric:      2 + 2 + 3 = 7/12.

3. KẾT LUẬN CÂN BẰNG (SỐ LIỆU THẮNG CẢM GIÁC):
   "Tuần 2 là một tuần thi bận đạt 7/12 — KHÔNG phải sụp đổ. Cả ba mảng vẫn hơn điểm xuất phát
   Ngày 1. Giữ kế hoạch chạy tiếp và vá đúng MỘT lỗi điện thoại trên bàn cho tối Thứ Hai."</code></pre>

<p><strong>(e) Nếu đếm xong mà số liệu thật ĐÚNG LÀ rất thấp (như 2/12 hay 3/12) thì sao?</strong> Thở chậm một nhịp — một con số <code>2/12</code> thật lại rất <em>quý</em> vì bạn phát hiện ra nó ở Tuần 2 chứ không phải Tuần 8! Đừng tô thêm dấu tích cho đẹp mắt và đừng xé bỏ tờ giấy. Ghi thẳng <code>2/12</code>, xem nó đến từ cú sốc tạm thời (thi dồn, ốm → xem <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-3-vuot-tuong">Bài 9.3</a>) hay vì mức rubric bạn đặt đang hơi quá sức (xem ngay mục tiếp theo).</p>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Trốn check-in vào tuần điểm thấp ("Đợi tuần sau điểm đẹp rồi nhắn luôn một thể").</strong> Đây là cách nhanh nhất làm chết một kế hoạch 90 ngày. Nếu bạn chỉ check-in ở những tuần <code>10/12</code> rồi biến mất ở tuần <code>4/12</code>, buổi check-in biến thành tủ khoe cúp thay vì vô-lăng lái xe — và im lặng cả tuần thường làm bạn càng ngại quay lại. Hãy giữ một luật thép: <strong>tuần điểm thấp chính là tuần QUAN TRỌNG NHẤT phải check-in</strong>, kể cả khi bạn chỉ gửi bản rút gọn 1 dòng trung thực.</p>
</div>

<h3>🎚️ Điều chỉnh độ khó: quy tắc 2 tuần liên tiếp (quá khó vs. quá dễ)</h3>
<p><strong>(a) Nó là gì và mức độ bằng chứng.</strong> Bản kế hoạch ở Bài 9.1 là <em>phiên bản thử nghiệm v1.0</em> — Ngày 1 bạn chưa thể biết trước Tuần 3 lịch học hay khối lượng việc OJT nặng tới đâu. <strong>Điều chỉnh độ khó (difficulty calibration)</strong> là cách nâng hoặc hạ bước làm hằng ngày / mức rubric <em>dựa trên dữ liệu 2 tuần liên tiếp</em> thay vì phản ứng bốc đồng sau một buổi tối:</p>
<ul>
  <li><strong>Mô hình hành vi <code>B = MAP</code> của BJ Fogg (Stanford, <em>Tiny Habits</em>, 2019/2020 — mô hình thực hành):</strong> Khi một hành vi lặp đi lặp lại không xảy ra, tự ép mình tăng Động lực (Motivation) hiếm khi hiệu quả — đòn bẩy đáng tin cậy nhất là tăng <strong>Khả năng (Ability)</strong> bằng cách thu nhỏ bước làm, hoặc sửa <strong>Lời nhắc (Prompt)</strong>.</li>
  <li><strong>Ảo tưởng lập kế hoạch (planning fallacy — Kahneman &amp; Tversky, 1979; Buehler, Griffin &amp; Ross, 1994 — bằng chứng mạnh):</strong> Vì sinh viên thường ước lượng quá lạc quan sức bền của mình, việc cần hạ nhẹ mục tiêu Tuần 1 xuống ở Tuần 2–3 là chuyện hết sức bình thường — đó là dấu hiệu vòng phản hồi đang chạy tốt.</li>
  <li><strong>Nguyên lý tiếp xúc tăng dần (graded exposure — gốc từ Joseph Wolpe thập niên 1950–60; hướng dẫn NICE CG159 / CBT của NHS — bằng chứng mạnh trong trị liệu tiếp xúc, áp dụng ở đây như nguyên tắc thực hành):</strong> Với các mảng nói/giao tiếp, lặp lại một bậc khởi đầu vừa sức cho tới khi lo âu giảm xuống rồi mới nhích lên <strong>từng bậc một</strong> — không nhảy cóc một lúc ba bậc.</li>
  <li><strong>Chọn "đủ tốt" thay vì tối ưu cực đoan (satisficing vs. maximizing — Herbert Simon, 1956; Schwartz và cộng sự, 2002 — mức bằng chứng: vừa):</strong> Nghiên cứu cho thấy người hay tối ưu hoá thường kém hài lòng hơn. Việc coi mức <strong><code>3/4</code></strong> trên bảng rubric 0–4 là "đủ tốt" là <strong>gợi ý thực hành của khoá</strong>, không phải kết quả từ Simon hay Schwartz.</li>
  <li><strong>Ngưỡng cụ thể của "quy tắc 2 tuần liên tiếp" (<code>0–1/4</code> × 2 tuần → thu nhỏ; <code>2–3/4</code> → giữ nguyên; <code>4/4</code> × 2 tuần nhẹ nhàng → nhích 1 nấc):</strong> Nói rõ đây là <strong>quy tắc thực hành của khoá (tự chỉnh sau 1–2 tuần)</strong>, không phải hằng số từ thí nghiệm phòng lab.</li>
</ul>

<p><strong>(b) Vì sao nên đợi đủ 2 tuần liên tiếp mới đổi độ khó (liên tưởng đời thường).</strong> Hãy nghĩ tới việc chỉnh điều hoà trong phòng trọ — hoặc chỉnh tham số khi huấn luyện mô hình máy học. Nếu cứ năm phút bạn lại vặn nhiệt độ lên xuống chỉ vì có người vừa mở cửa ra vào, phòng sẽ lúc nóng ran lúc rét cóng. Đợi đúng <strong>hai tuần liên tiếp</strong> cùng một tín hiệu giúp bạn tách rõ nhiễu tạm thời (một tuần thi đột xuất) khỏi lỗi thiết kế thật (một bước thật sự quá khó hoặc đã quá dễ).</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Vùng Đỏ · Điểm 0/4 hoặc 1/4 suốt 2 tuần liên tiếp (QUÁ KHÓ)</div><div class="lz-nsub">Tín hiệu: Bước hằng ngày hoặc bậc giao tiếp đang quá dốc so với đời sống thật hiện tại. Hành động: KHÔNG xoá mảng ưu tiên! Thu nhỏ thời lượng/số lượt còn khoảng một nửa, HOẶC lùi xuống 1 bậc khởi đầu (vd: từ nói thành tiếng về hỏi bạn ngồi cạnh/nhắn chat) để mức 3/4 chạm tới được ở tuần sau.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Vùng Xanh Lá · Điểm 2/4 hoặc 3/4 (GIỮ NGUYÊN — VÙNG ĐẸP NHẤT)</div><div class="lz-nsub">Tín hiệu: Độ khó khớp gọn với sức hiện tại (2/4 tuần bận, 3/4 tuần thường). Hành động: Giữ nguyên bảng rubric! Chỉ chỉnh tối đa MỘT dấu hiệu kích hoạt hoặc bố trí bàn học cho thứ Hai để thói quen bén rễ chắc chắn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Vùng Xanh Dương · Điểm 4/4 suốt 2 tuần liên tiếp và RẤT NHẸ NHÀNG (QUÁ DỄ / SẴN SÀNG)</div><div class="lz-nsub">Tín hiệu: Bậc hiện tại đã trở nên tự nhiên và nhẹ nhàng — rất tốt! Hành động: Nhích ĐÚNG MỘT mảng lên MỘT nấc nhỏ (vd: từ nhắn chat Bậc nói 1 -&gt; thêm 1 lượt nói thành tiếng; từ 15p học -&gt; 25p). Không nâng tất cả các mảng cùng một tuần và không đẩy tổng thời gian quá 45p/ngày nếu giấc ngủ đang sát nút.</div></div></div>
</div>

<h4>Gợi ý cụ thể cách "Hạ 1 nấc" và "Nhích 1 nấc" theo từng mảng (luôn có bậc khởi đầu nhỏ cho người rất ngại)</h4>
<table>
  <thead>
    <tr>
      <th>Mảng ưu tiên</th>
      <th>Khi quá khó (<code>0–1/4</code> × 2 tuần) → Hạ 1 nấc</th>
      <th>Khi quá dễ (<code>4/4</code> × 2 tuần nhẹ nhàng) → Nhích 1 nấc</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Kỷ luật / Trì hoãn</strong></td>
      <td>Thu nhỏ khối đủ 25 phút xuống còn <strong>15 phút</strong> (hoặc 10 phút) và đặt mục tiêu 4 ngày/tuần thay vì 5–7; giữ nguyên bản sàn 5 phút.</td>
      <td>Giữ khối 25 phút, nâng tiêu chí chất lượng (mở bài lab sớm &gt;= 4 ngày), HOẶC chỉ thêm khối 25p thứ hai nếu lịch thoáng mà không ảnh hưởng giấc ngủ.</td>
    </tr>
    <tr>
      <td><strong>Dám nói ý kiến (có bậc cho người ngại!)</strong></td>
      <td>Lùi từ nói thành tiếng trước lớp/họp về lại <strong>Bậc nói 1</strong>: viết 1 câu hỏi ra giấy + hỏi 1 bạn ngồi cạnh 1–1 hoặc nhắn ý rõ trong nhóm chat.</td>
      <td>Từ 2 lượt Bậc nói 1 (chat/bạn cạnh) → giữ 1 lượt Bậc nói 1 + thêm <strong>1 lượt nói thành tiếng</strong> (hỏi giảng viên 1–1 cuối giờ hoặc đọc câu 2 dòng trong cuộc họp nhóm).</td>
    </tr>
    <tr>
      <td><strong>Trò chuyện &amp; kết nối</strong></td>
      <td>Lùi từ ngồi bàn ăn đông 8 người về <strong>trò chuyện 1–1 nhẹ</strong> (2 cuộc trò chuyện mở theo bối cảnh dài 2–3 lượt với 1 bạn dễ gần/tuần).</td>
      <td>Từ câu mở bối cảnh ngắn → chủ động rủ 1 bạn cùng lớp/đồng nghiệp ăn trưa hoặc học chung 20 phút, hoặc đi đều 1 buổi CLB hằng tuần.</td>
    </tr>
    <tr>
      <td><strong>Giọng nói rõ (Ch 8)</strong></td>
      <td>Thu nhỏ từ 3 × 15 phút/tuần xuống <strong>3 × 7 phút/tuần</strong> tập trung đúng MỘT điểm (vd: chỉ cặp hỏi/ngã) + 1 bản ghi âm ngắn 30 giây.</td>
      <td>Giữ 15 phút, chuyển từ đọc cặp từ chậm sang shadowing tốc độ bình thường + <strong>5 câu giọng Hà Nội ngoài đời/tuần</strong> khi gọi đồ hoặc trao đổi ngắn.</td>
    </tr>
    <tr>
      <td><strong>Chủ động (OJT / đồ án)</strong></td>
      <td>Lùi từ nhận dẫn dắt đầu việc về <strong>1 bản báo cáo tiến độ 3 dòng bằng chữ</strong> trước khi bị hỏi + 1 câu hỏi chuẩn bị kỹ sau 15–30 phút tự tìm.</td>
      <td>Thêm 1 đề xuất nhỏ theo công thức <em>"Em thấy – Em đề xuất – Em có thể làm"</em> mỗi tuần trong standup/chat nhóm, hoặc nhận ghi biên bản ngắn.</td>
    </tr>
  </tbody>
</table>

<p><strong>(c) Cách làm từng bước để chạy kiểm tra độ khó trong Phút 8–12 của buổi review Chủ nhật:</strong></p>
<ol>
  <li><strong>Đặt điểm tuần này cạnh điểm tuần trước</strong> cho từng mảng (đừng vội đổi chỉ sau một tuần, trừ khi có thay đổi lịch cứng như đổi ca học làm khung giờ cũ bất khả thi).</li>
  <li><strong>Kiểm Vùng Đỏ trước:</strong> Có mảng nào đạt <code>0</code> hoặc <code>1</code> hai tuần liên tiếp không? Nếu có, lập tức thu nhỏ tiêu chí mức <code>3/4</code> xuống khoảng một nửa hoặc lùi một bậc khởi đầu — ghi rõ <code>v1.1 (thu gọn)</code> bên cạnh mà không hề áy náy.</li>
  <li><strong>Kiểm Vùng Xanh Dương tiếp theo:</strong> Có mảng nào đạt <code>4/4</code> hai tuần liên tiếp <em>và</em> bạn làm thấy nhẹ nhàng thật sự (không phải nhờ thức khuya qua nửa đêm) không? Nếu có, chọn <strong>tối đa MỘT mảng</strong> để nhích lên một nấc nhỏ cho tuần tới.</li>
  <li><strong>Giữ nguyên mọi mảng đang ở Vùng Xanh Lá (<code>2–3/4</code>):</strong> Duy trì đều đặn mức <code>3/4</code> trông có vẻ "bình thường" nhưng chính là cách sự thay đổi 90 ngày tích luỹ thật sự.</li>
</ol>

<p><strong>(d) Ví dụ mẫu đã điền — Hai thẻ hiệu chỉnh thật (Thu nhỏ vs. Nhích lên):</strong></p>

<pre><code class="language-text">THẺ HIỆU CHỈNH A — QUÁ KHÓ (HẠ 1 NẤC): THU (VÍ DỤ HƯ CẤU, THỰC TẬP SINH OJT)
Ưu tiên 2: Trò chuyện ở công ty OJT (Rubric tối đa 8 điểm cho 2 mảng)
- Điểm Tuần 2: 1/4 | Điểm Tuần 3: 1/4  (Hai tuần liên tiếp ở Vùng Đỏ!)
- Chuyện gì xảy ra: Mức Đạt 3/4 cũ là "Ngồi ăn trưa cùng bàn nhóm 8 người 2 lần/tuần."
  Thực tế bàn 8 người khá ồn làm Thu quá căng thẳng nên cả hai tuần đều ngồi ăn một mình ở bàn.
- Điều chỉnh v1.1 (từ Tuần 4 — hạ 1 bậc, KHÔNG xoá mảng Trò chuyện!):
  * Mức Đạt 3/4 mới: 2 cuộc trò chuyện 1-1 nhẹ nhàng/tuần (rủ 1 chị cùng nhóm QA đi bộ 10 phút
    mua cơm/cà phê HOẶC hỏi 1 câu mở theo bối cảnh ở khu pha nước).
  * Giữ nguyên tổng 45p/ngày; chạy thử v1.1 suốt Tuần 4-5 trước khi tính nâng lại.

--------------------------------------------------------------------------------------------

THẺ HIỆU CHỈNH B — QUÁ DỄ / SẴN SÀNG (NHÍCH 1 NẤC): MINH (VÍ DỤ HƯ CẤU, SV IT NĂM 3)
Ưu tiên 2: Dám nói ý kiến trong SWP391 &amp; lớp học (Rubric tối đa 12 điểm cho 3 mảng)
- Điểm Tuần 3: 4/4 | Điểm Tuần 4: 4/4  (Hai tuần liên tiếp ở Vùng Xanh Dương, rất nhẹ nhàng!)
- Chuyện gì xảy ra: Các lượt Bậc nói 1 (viết sẵn câu hỏi &amp; nhắn báo lỗi rõ trong nhóm chat SWP391)
  giờ đã rất quen tay và bình tĩnh (làm đều 3-4 lượt/tuần không thấy nặng).
- Điều chỉnh v1.1 (từ Tuần 5 — nhích LÊN đúng 1 nấc, giữ nguyên UT1 &amp; UT3!):
  * Mức Đạt 3/4 mới: &gt;= 2 lượt/tuần tổng cộng, trong đó CÓ ÍT NHẤT 1 lượt nói thành tiếng
    (hỏi giảng viên 1-1 ngay cuối giờ HOẶC đọc câu báo lỗi 2 dòng khi họp online SWP391).
  * Giữ nguyên lưới an toàn: nếu lỡ khựng trên cuộc họp, dán 2 câu vào khung chat trong 2 phút vẫn đạt 2/4.</code></pre>

<p><strong>(e) Nếu việc thu nhỏ mục tiêu khiến bạn có cảm giác "hạ chuẩn" hay "ăn gian" thì sao?</strong> Hãy tự hỏi một câu rất thực tế kiểu kỹ sư: <em>Sau 90 ngày, cái nào tạo ra thay đổi thật lớn hơn — một mục tiêu "nghe oai" nhưng 8 tuần liên tiếp đạt 0 lượt, hay một mục tiêu "vừa tay" nhưng tuần nào cũng làm thật được 2 lượt suốt 8 tuần liền?</em> Hạ một nấc khi bị <code>1/4</code> hai tuần liên tiếp không phải hạ chuẩn — đó là về đúng số hộp số để bánh xe bám mặt đường mà leo dốc.</p>

<h3>🔍 Ghi nguyên nhân khi trượt: gỡ lỗi hệ thống, không tự kết tội</h3>
<p><strong>(a) Nó là gì và mức độ bằng chứng.</strong> <strong>Ghi nguyên nhân trượt trung tính</strong> thay thế những câu tự công kích mơ hồ (<em>"Mình lại lười rồi"</em>) bằng một dòng gắn nhãn lỗi hệ thống cộng với ĐÚNG MỘT bản vá cho sáng thứ Hai. Nghiên cứu nói gì?</p>
<ul>
  <li><strong>Tự tha thứ giúp giảm trì hoãn ở lần sau (Wohl, Pychyl &amp; Bennett, 2010 — mức bằng chứng: vừa):</strong> Sinh viên tự tha thứ nhiều hơn cho lần trì hoãn trước kỳ thi giữa kỳ thì ít trì hoãn hơn ở kỳ thi tiếp theo. Bỏ thói quen tự dằn vặt đạo đức giải phóng đầu óc để bạn thật sự sửa quy trình.</li>
  <li><strong>Nhắm đúng biến đang hỏng (Piers Steel, 2007; Steel &amp; König, 2006 — Lý thuyết động lực theo thời gian; BJ Fogg, 2019/2020 — <code>B = MAP</code>; khuyến nghị ngủ của NHS — người lớn cần khoảng 7–9 tiếng):</strong> Bộ 4 nhãn lỗi của khoá gom mọi lần trượt về nguyên nhân sửa được: lỗi lời nhắc, ma sát/bước quá to, xao nhãng gần tầm tay, hoặc thiếu ngủ/lịch quá tải. (Nói rõ để chính xác: cuối ngày mệt thì nhiều người dễ chọn việc ít tốn sức — ta <em>không</em> khẳng định ý chí là "cơ bắp bị cạn" vì giả thuyết <em>ego depletion / decision fatigue</em> của Baumeister và cộng sự 1998 vẫn còn đang tranh luận sau khi lặp lại nhiều phòng lab của Hagger và cộng sự 2016 cho hiệu ứng gần bằng 0.)</li>
  <li><strong>Vá lỗi bằng kế hoạch nếu–thì &amp; kế hoạch ứng phó:</strong> Viết lại điểm kích hoạt bị hỏng dùng <strong>implementation intention (kế hoạch "nếu… thì…")</strong> (<strong>Gollwitzer, 1999; Gollwitzer &amp; Sheeran, 2006</strong> — 94 phép thử độc lập, <em>d</em> ≈ 0,65 — <strong>bằng chứng mạnh</strong>). Viết phương án dự phòng khi gặp trở ngại (<em>"Nếu gặp X thì làm Y"</em>) dùng <strong>coping planning (kế hoạch ứng phó chướng ngại)</strong> (<strong>Sniehotta, Scholz &amp; Schwarzer, 2005</strong> — nhánh nghiên cứu riêng, chủ yếu đo ở hành vi sức khoẻ, dùng ở đây như <strong>lời khuyên thực hành</strong>). Còn bước quét 60 giây ngày khó nhất tuần tới vận dụng kỹ thuật <strong>pre-mortem (giả định sự cố trước)</strong> (<strong>Gary Klein, 2007</strong> — kỹ thuật thực hành).</li>
</ul>

<p><strong>(b) Vì sao "gỡ lỗi" thắng "tự kết tội" (liên tưởng đời thường).</strong> Hãy tưởng tượng API Node.js của bạn gặp lỗi sập trên máy chủ, và bạn ghi vào nhật ký sự cố: <em>"Nguyên nhân gốc: Mình là lập trình viên tệ hại."</em> Ghi như vậy có giúp ngày mai máy chủ hết sập không? Chắc chắn là không! Một biên bản hậu sự cố tốt sẽ ghi: <em>"Nguyên nhân gốc: thiếu timeout khi gọi dịch vụ ngoài → Bản vá: thêm timeout 5 giây và nhánh dự phòng."</em> Nhật ký trượt tối Chủ nhật cũng y hệt vậy: gắn nhãn lỗi hệ thống trong 10 giây, tung MỘT bản vá cho thứ Hai rồi đi tiếp.</p>

<p><strong>(c) Cách làm từng bước — Bộ 4 nhãn lỗi trung tính và cách ghép MỘT bản vá cho thứ Hai:</strong></p>
<ol>
  <li><strong><code>[PROMPT]</code> — Lời nhắc không bật hoặc bật sai giờ:</strong> Quên bẵng tới 23h00, hoặc lịch học buổi tối làm trôi khung sau bữa ăn. <em>Bản vá:</em> Neo hành động vào một mốc cố định khác bằng câu <strong>nếu–thì</strong> (<code>Khi [dấu hiệu], tôi sẽ [hành động]</code>) và đặt cuốn sổ/cây bút ngay trên đường đi.</li>
  <li><strong><code>[FRICTION]</code> — Bước bắt đầu quá to, mơ hồ hoặc quá đáng sợ về mặt xã hội:</strong> Ngồi nhìn dòng chữ chung chung "Làm xong phần SWP391" hoặc quá căng thẳng khi nghĩ tới việc nói trước 30 người. <em>Bản vá:</em> Bổ nhỏ việc học thành bước mở đầu 2 phút (viết 3 dòng mã giả) hoặc lùi 1 bậc khởi đầu cho giao tiếp (rút kịch bản xuống đúng 2 câu ngắn trước khi họp).</li>
  <li><strong><code>[DISTRACTION]</code> — Cám dỗ gần tầm tay kéo đi trước khi bấm giờ:</strong> Điện thoại đặt ngay cạnh bàn phím; tab YouTube/TikTok mở sẵn. <em>Bản vá:</em> Tăng ma sát vật lý (<a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-1-4-moi-truong">Bài 1.4</a>) — cắm sạc điện thoại ở kệ xa bàn <em>trước khi</em> ngồi xuống, hoặc qua thư viện/quán yên tĩnh ngồi 45 phút.</li>
  <li><strong><code>[ENERGY/SCHEDULE]</code> — Thiếu ngủ, mệt mỏi hoặc tuần thi/deadline đột biến:</strong> Hôm trước ngủ lúc 01h30 hoặc bị kẹp hai ca lab liền. <em>Bản vá:</em> Đặt lịch sẵn <strong>bản sàn ngày mệt 10 phút</strong> cho đúng ngày nặng nhất tuần tới (quét pre-mortem 60 giây) và giữ ranh giới tắt đèn 23h30.</li>
</ol>

<p><strong>(d) Ví dụ mẫu đã điền — Nhật ký tự trách vs. Nhật ký gỡ lỗi trung tính (Minh, Tuần 2):</strong></p>

<pre><code class="language-text">GHI CHÉP KÉM (TỰ KẾT TỘI — TẠO XẤU HỔ, KHÔNG CÓ CÁCH SỬA):
"Thứ 6 lại đốt 70 phút xem YouTube rồi họp SWP391 lại không dám bật mic. Đúng là chẳng có
tí kỷ luật nào, nhát gan mãi không khá lên được. Lập kế hoạch làm gì cho mất công?"

--------------------------------------------------------------------------------------------

GHI CHÉP TỐT (BÁO CÁO LỖI TRUNG TÍNH + 1 BẢN VÁ THỨ HAI — MINH, TUẦN 2):
- Lần trượt #1 (Thứ 6 19h15, UT1 Học):
  * Sự thật:  Bỏ khối học 25p; xem YouTube 70 phút sau khi đi học về mệt.
  * Nhãn lỗi: [DISTRACTION] + [ENERGY/SCHEDULE] (vừa ngồi vào bàn vẫn cầm điện thoại trên tay).
  * Bản vá 1: Kế hoạch ứng phó -&gt; "NẾU về phòng sau 19h00 trong trạng thái mệt, tôi sẽ cắm sạc
              điện thoại lên kệ TRƯỚC KHI ngồi xuống bàn và chỉ chạy bản sàn 5 phút."

- Lần trượt #2 (Chiều Thứ Sáu 14h00, UT2 Dám nói):
  * Sự thật:  Khựng lại không dám bật mic trong cuộc họp SWP391 (và cũng chưa nhắn khung chat).
  * Nhãn lỗi: [FRICTION] (bản nháp chuẩn bị dài 5 gạch đầu dòng dày đặc — quá nặng để đọc trực tiếp).
  * Bản vá 2: Giữ bản nháp tối đa 2 câu ngắn; NẾU khựng quá 10 giây khi họp, dán đúng 2 câu đó
              vào khung chat cuộc họp trong vòng 2 phút.

- QUÉT PRE-MORTEM 60 GIÂY CHO TUẦN 3:
  * Ngày khó nhất tuần tới: Thứ Tư (demo sprint SWP391 + ca lab buổi tối).
  * Bước đặt trước: Chủ động chạy bản sàn ngày mệt 10p (5p UT1 + 3p giọng + 2p nhật ký) tối Thứ 4!</code></pre>

<p><strong>(e) Nếu CÙNG MỘT nhãn nguyên nhân lặp lại suốt ba tuần liền thì sao?</strong> Đó là dữ liệu gỡ lỗi cực kỳ đáng giá! Nếu nhãn <code>[DISTRACTION]</code> lặp lại tại bàn phòng trọ mỗi tối Thứ 6 suốt ba tuần, đừng cố gồng ý chí tại cái bàn đó nữa — đổi hẳn môi trường (ví dụ: ngồi luôn ở thư viện trường từ 17h30 đến 18h15 rồi hãy về phòng vào mỗi Thứ 6). Còn nếu cả hệ thống bị gãy nhiều tuần vì ốm, thi dồn hay về quê, hãy chuyển thẳng sang kịch bản tái khởi động 3 bước ở <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-3-vuot-tuong">Bài 9.3</a>.</p>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Đập đi viết lại toàn bộ kế hoạch 90 ngày chỉ sau MỘT tuần điểm thấp ("chỉnh quá tay").</strong> Sau một tuần được <code>5/12</code>, nhiều bạn hoảng lên rồi đổi sạch mọi thứ cùng lúc: thay hai mảng ưu tiên mới, tải ứng dụng theo dõi mới, dời giờ dậy lên 5h30 sáng và đổi luôn bạn đồng hành. Trong lập trình, sửa năm biến cùng một lượt khiến bạn không bao giờ biết thứ nào thật sự hiệu quả! Hãy giữ khung thiết kế ổn định và tối Chủ nhật chỉ tung <strong>tối đa MỘT bản vá nhỏ cho mỗi mảng</strong> — chạy thử trọn một tuần rồi mới tính tiếp.</p>
</div>

<h3>🎉 Ăn mừng tiến bộ nhỏ (mà không rơi vào bẫy "thế là đủ rồi")</h3>
<p><strong>(a) Nó là gì và mức độ bằng chứng.</strong> <strong>Ăn mừng tiến bộ nhỏ có chủ đích</strong> là khép lại mỗi buổi review Chủ nhật bằng việc gọi tên ít nhất MỘT bằng chứng hành vi thật bạn đã làm được — kể cả ở tuần <code>6/12</code> hay <code>7/12</code> — và ghép nó với một phần thưởng nhỏ, lành mạnh không phá hỏng ngày thứ Hai. Vì sao bước này cần thiết và cần tránh bẫy nào?</p>
<ul>
  <li><strong>Củng cố tích cực ngay sau hành vi (BJ Fogg, <em>Tiny Habits</em>, 2019/2020 — mô hình thực hành; James Clear, <em>Atomic Habits</em>, 2018 — lời khuyên thực hành, gồm quy tắc "không bỏ hai lần liền"):</strong> Ghi nhận ngay một thắng lợi nhỏ — đặc biệt là khoảnh khắc bạn <em>quay lại</em> sau một ngày bỏ lỡ — giúp não gắn việc hiện diện đều đặn với cảm giác dễ chịu thay vì nặng nề.</li>
  <li><strong>Cảnh giác với moral licensing (hiệu ứng "được phép nghỉ" — Monin &amp; Miller, 2001, nêu định tính):</strong> Nhớ lại <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-1-1-vi-sao-bo-cuoc">Bài 1.1</a>: sau một tuần đạt điểm rất đẹp (như <code>10/12</code>), đầu óc dễ thì thầm: <em>"Tuần này giỏi rồi — tối nay chơi game tới 3 giờ sáng và nghỉ luôn Thứ Hai đi!"</em> Ăn mừng lành mạnh thưởng cho nỗ lực mà <em>không</em> phá giấc ngủ hay dấu hiệu khởi động ngày thứ Hai.</li>
</ul>

<p><strong>(b) Vì sao ăn mừng tiến bộ nhỏ đặc biệt cần cho người hướng nội cầu toàn (liên tưởng đời thường).</strong> Hãy nghĩ xem điều gì xảy ra nếu mỗi tối Chủ nhật bạn mở sổ ra và phản hồi DUY NHẤT bộ não nhận được chỉ là những nét bút đỏ khoanh tròn mọi chỗ thiếu sót: chẳng mấy chốc não sẽ coi khung 20h00 Chủ nhật như ngồi ghế nha sĩ và tìm mọi cách né tránh! Khép lại Phút 12–15 bằng đúng MỘT chiến thắng thật, có bằng chứng (<em>"Tối Thứ 4 mệt vẫn chạy bản sàn 10 phút thay vì bỏ"</em>) giúp bạn xây sự tự tin từ bằng chứng thật, không phải khẩu hiệu (<a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-3-4-bang-chung-tu-tin">Bài 3.4</a>).</p>

<p><strong>(c) Cách làm từng bước để ăn mừng gọn gàng trong 3 phút (Phút 12–15):</strong></p>
<ol>
  <li><strong>Tính cả "chiến thắng quay lại" và "chiến thắng bậc nhỏ", không chỉ đợi tuần 12/12:</strong> Chiến thắng hoàn toàn hợp lệ gồm: chạy bản sàn 10 phút vào tối kiệt sức, quay lại ngay hôm sau ("không bỏ hai lần liền"), gửi được 1 tin nhắn rõ ràng trong nhóm chat dù đang ngại, hoặc gửi 1 dòng check-in trung thực vào tuần tệ.</li>
  <li><strong>Chọn một phần thưởng "an toàn cho thứ Hai":</strong> Chọn thứ dễ chịu nhưng có điểm dừng rõ ràng (một ly nước yêu thích, 40 phút xem phim/chơi game có đặt báo thức, đi dạo nghe nhạc không áy náy) <strong>kết thúc trước giờ tắt đèn 23h30</strong> và <strong>không bỏ khung giờ thứ Hai</strong>.</li>
  <li><strong>Gửi báo cáo check-in 3 dòng lúc 20h30 (Bậc đồng hành 1 Bạn đồng hành HOẶC Bậc đồng hành 0 Tự kiểm):</strong> Ghi rõ tiến bộ nhỏ vào Dòng 2 để cả bạn và người đồng hành đều thấy bằng chứng đi lên từng tuần.</li>
</ol>

<p><strong>(d) Ví dụ mẫu đã điền — Thực đơn ăn mừng an toàn + Tin nhắn Check-in Tuần 2 của Minh (20h30 Chủ nhật):</strong></p>

<pre><code class="language-text">THỰC ĐƠN ĂN MỪNG TIẾN BỘ NHỎ (AN TOÀN CHO THỨ HAI — TRÁNH HIỆU ỨNG "ĐƯỢC PHÉP NGHỈ")

[PHẦN THƯỞNG TỐT — NẠP LẠI NĂNG LƯỢNG MÀ KHÔNG PHÁ THỨ HAI]
- Tuần Đạt khỏe (&gt;= 9/12 hoặc &gt;= 6/8):
  * Sáng thứ Hai tự thưởng 1 ly cà phê sữa / trà sữa yêu thích đánh dấu hết tuần.
  * Tối Chủ nhật chơi game / xem anime / đi dạo 45-60 phút thoải mái (báo thức dừng 22h45).
  * Dán 1 dấu tích màu lên bảng 13 tuần trên tường (nhìn chuỗi tuần lớn dần!).
- Tuần bận / tuần quay lại (5-8/12 hoặc 3-5/8 — vẫn hiện diện!):
  * Pha cốc trà nóng / bát mì, tắm nước ấm chậm rãi và ghi 1 dòng vào sổ thắng lợi:
    "Không bỏ cuộc sau khi lỡ Thứ 3 — Thứ 5 đã quay lại và chấm điểm trung thực."

[PHẦN THƯỞNG PHẢN TÁC DỤNG CẦN TRÁNH (BẪY MORAL LICENSING)]
- "Được 11/12 rồi, tối nay cày game tới 03h00 sáng" -&gt; phá giấc ngủ thứ Hai &amp; mở màn tuần tụt.
- "Tuần này quá ổn, nghỉ luôn Thứ Hai với Thứ Ba" -&gt; phá luật "không bỏ hai lần liền".

--------------------------------------------------------------------------------------------

TIN NHẮN CHECK-IN TUẦN 2 CỦA MINH (GỬI 20H30 CHỦ NHẬT — BẬC ĐỒNG HÀNH 1 CHO KIÊN | HOẶC BẬC ĐỒNG HÀNH 0 TỰ LƯU)
"Check-in Tuần 2 (CN 20h30):
1. Rubric: 7/12 — UT1 Học 2/4 (4/7 ngày: 2 đủ + 2 bản sàn 5p; 0 lab chạy nước rút 23h59),
   UT2 Dám nói 2/4 (1 tin báo lỗi Bậc nói 1 Thứ 4 + 1 câu hỏi viết sẵn Thứ 5),
   UT3 Giọng 3/4 (2 buổi đủ + 1 bản sàn 3p cầu thang + tệp d14 + 3 câu ngoài đời).
2. Ổn &amp; vướng: Ổn = 2 tuần liền không chạy lab lúc 23h59 + tối Thứ 6 mệt vẫn giữ bản sàn giọng.
   Vướng = kiểm tra giữa kỳ tốn sức + để điện thoại trên bàn Thứ 6 -&gt; xem YouTube 70p.
3. Chỉnh thứ Hai: Về phòng sau 19h00 cắm sạc điện thoại lên kệ TRƯỚC KHI ngồi bàn; đặt sẵn
   bản sàn 10p cho tối Thứ Tư có demo sprint."

[NẾU BẠN ĐANG CHẠY BẬC ĐỒNG HÀNH 0 TỰ CHECK-IN (BẬC KHỞI ĐẦU CHO NGƯỜI RẤT NGẠI — 100% HỢP LỆ!):]
Dán nguyên 3 dòng trên vào mục "Saved Messages" đã ghim hoặc kênh Discord một mình,
thả một biểu tượng dấu tích xanh rồi đóng ứng dụng nhẹ nhàng, không tự phán xét.</code></pre>

<p><strong>(e) Nếu nhìn lại cả tuần mà bạn thật sự không thấy tự hào nổi về điều gì — hoặc thấy nặng nề, chán nản kéo dài thì sao?</strong> Trước hết, hãy hạ kính hiển vi xuống: riêng việc tối nay bạn vẫn mở sổ ra đếm số liệu trung thực <em>đã là</em> một chiến thắng nhỏ của Tuần 2 rồi. Thứ hai, hãy nhớ một mốc an toàn bình tĩnh: nếu cảm giác buồn chán, kiệt sức hoặc mất hứng thú kéo dài phần lớn thời gian trong ngày, gần như mỗi ngày, <strong>hơn 2 tuần</strong>, đó là việc vượt ngoài bảng theo dõi thói quen — hãy chủ động tìm hỗ trợ thật (bác sĩ, cơ sở y tế, hoặc hỏi Phòng Công tác sinh viên ở cơ sở trường bạn về kênh tư vấn tâm lý hiện có) và đọc thêm <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-3-5-khi-nao-can-giup">Bài 3.5 — Khi nào cần tìm người giúp thật</a>. Nếu có ý nghĩ tự làm hại bản thân, hãy tìm giúp <strong>NGAY</strong> bằng cách gọi <strong>115</strong> hoặc tới cơ sở y tế gần nhất.</p>

<h3>🏫 Tình huống thật ở trường và chỗ làm</h3>
<p><strong>Tình huống 1 — Ở trường đại học (Tuần kiểm tra giữa kỳ + đồ án SWP391: biến một tuần tưởng "hỏng" thành buổi chỉnh 7/12):</strong></p>
<ul>
  <li><strong>Bối cảnh:</strong> <strong>Minh (ví dụ hư cấu)</strong> kết thúc Tuần 2 trong trạng thái mệt mỏi sau bài kiểm tra giữa kỳ môn backend và một buổi họp online SWP391 chiều Thứ Sáu 14h00 bị khựng chưa bật mic kịp. Lúc 19h50 Chủ nhật, Minh chỉ muốn cất biến tờ kế hoạch 90 ngày vào ngăn kéo.</li>
  <li><strong>Người học thường làm gì:</strong> Để cảm giác tội lỗi tối Chủ nhật tuyên án (<em>"Bỏ hai ngày lại còn im lặng — coi như về mo"</em>), ngại quá nên không nhắn tin check-in cho Kiên nữa, và sáng thứ Hai bỏ luôn cả kế hoạch 90 ngày.</li>
  <li><strong>Áp dụng kỹ thuật Bài 9.2 thì làm gì:</strong> Đúng <strong>20h00</strong>, Minh bấm đồng hồ 15 phút và mở bảng tường cùng thư mục ghi âm ra đọc số liệu thay vì đọc cảm giác. Minh phát hiện điểm thật là <code>7/12</code> (cả ba mảng vẫn vượt điểm xuất phát Ngày 1!), gắn nhãn lỗi trung tính cho hai lần trượt (<code>[DISTRACTION]</code> + <code>[ENERGY/SCHEDULE]</code> cho tối Thứ 6 cầm điện thoại, <code>[FRICTION]</code> cho bản nháp dài 5 ý), giữ nguyên rubric theo quy tắc 2 tuần, viết ĐÚNG MỘT bản vá cho thứ Hai (<em>"Cắm sạc điện thoại lên kệ TRƯỚC KHI ngồi xuống bàn"</em>) và gửi tin 3 dòng trung thực cho Kiên lúc <strong>20h30</strong>: <em>"Check-in Tuần 2: 7/12 (UT1 2/4, UT2 2/4, UT3 3/4). Ổn: 2 tuần liền không chạy lab 23h59; vướng: Thứ 6 mệt + để máy trên bàn nên lướt YouTube. Chỉnh thứ Hai: sạc máy xa bàn trước khi ngồi + đặt sẵn bản sàn 10p tối Thứ Tư demo."</em> Kiên nhắn lại gọn nhẹ: <em>"Giữa kỳ mà 0 lần chạy 23h59 là quá đỉnh rồi ông! Bản vá thứ Hai ổn đấy, hẹn Chủ nhật sau."</em> Minh đi ngủ trước 23h30 và sáng thứ Hai quay lại bàn học nhẹ nhàng.</li>
</ul>

<p><strong>Tình huống 2 — Ở chỗ làm (Căng thẳng ở bàn ăn trưa kỳ OJT: dùng quy tắc 2 tuần thay vì bỏ cuộc):</strong></p>
<ul>
  <li><strong>Bối cảnh:</strong> <strong>Thu (ví dụ hư cấu)</strong>, sinh viên IT năm 4 đang thực tập OJT tại Hà Nội (8h30–17h30, chọn 2 mảng: Chủ động + Trò chuyện, rubric tối đa 8 điểm), đặt mức <code>3/4</code> cho mảng Trò chuyện ở Tuần 1 là <em>"Ngồi ăn trưa cùng bàn nhóm 8 người 2 lần/tuần."</em> Tuần 2 Thu chỉ được <code>1/4</code>; sang Tuần 3 vẫn <code>1/4</code> vì bàn 8 người quá ồn làm Thu thấy căng thẳng, cuối cùng lại ngồi ăn một mình tại bàn làm việc và lướt điện thoại.</li>
  <li><strong>Người học thường làm gì:</strong> Tự kết luận <em>"Mình không hợp giao tiếp văn phòng đâu"</em>, gạch bỏ hẳn mảng Trò chuyện khỏi kế hoạch, rồi ngồi im lặng ở bàn làm việc suốt 11 tuần OJT còn lại.</li>
  <li><strong>Áp dụng kỹ thuật Bài 9.2 thì làm gì:</strong> Trong buổi review 15 phút tối Chủ nhật 20h00, Thu thấy <strong>hai tuần liên tiếp đạt <code>1/4</code></strong> (Vùng Đỏ) ở mảng Trò chuyện trong khi mảng Chủ động vẫn đều tay <code>3/4</code>! Thay vì bỏ mảng Trò chuyện, Thu gắn nhãn <code>[FRICTION]</code> (nhảy thẳng vào bàn đông 8 người là nhảy cóc 2 bậc) và hạ mức <code>3/4</code> xuống một bậc khởi đầu thành <strong>v1.1</strong>: <em>"2 cuộc trò chuyện 1–1 nhẹ nhàng/tuần (rủ 1 chị cùng nhóm QA đi bộ 10 phút mua cơm/cà phê, HOẶC hỏi 1 câu mở theo bối cảnh ở khu pha nước)."</em> Lúc 20h30, Thu nhắn bạn đồng hành <strong>Hà (ví dụ hư cấu)</strong>: <em>"Check-in Tuần 3: 4/8 (Chủ động 3/4, Trò chuyện 1/4 — tuần thứ 2 thấp). Ổn: 5/5 sáng gửi báo tiến độ trước khi mentor hỏi. Chỉnh: bàn ăn 8 người đang hơi quá sức nên Tuần 4 mình hạ Trò chuyện xuống 2 lượt nói chuyện 1–1."</em> Trưa thứ Ba lúc 12h10, Thu bình tĩnh quay sang chị ngồi cạnh: <em>"Chị Linh ơi, trưa nay chị có xuống dưới mua bánh mì không ạ? Em đi cùng cho vui nhé."</em> Sang chiều thứ Năm ở khu pha nước, Thu hoàn thành lượt thứ hai bằng một câu mở theo bối cảnh ngắn với bạn cùng nhóm: <em>"Trà mới ở quầy pha nước uống có bị đậm quá không bạn?"</em> Thu cũng tự nhắc mình: nếu hôm nào rủ mà người kia bận hoặc từ chối thì vẫn tính là đã thử, hôm khác rủ lại bình thường. Hết tuần, Thu hoàn thành đủ 2 lượt 1–1 và đạt vững mức <code>3/4</code>.</li>
</ul>

<h3>💼 Khi đi phỏng vấn và đi làm</h3>
<p>Chạy một buổi check-in hằng tuần bình tĩnh dựa trên số liệu không chỉ là thói quen của sinh viên — đó chính là vòng lặp cốt lõi mà các nhóm kỹ sư phần mềm và quản lý đánh giá rất cao ở thực tập sinh và lập trình viên mới:</p>
<ul>
  <li><strong>Họp cải tiến Sprint (Sprint Retrospective) &amp; báo cáo tuần:</strong> Các đội phần mềm họp retro mỗi 1–2 tuần để nhìn số liệu, chỉ ra nút thắt quy trình mà không đổ lỗi cá nhân, rồi chọn 1–2 điều chỉnh nhỏ cho sprint sau (<a href="/courses/agile-teamwork/learn?lessonSlug=agl-6-2-planning-retro">Làm việc nhóm Agile — Bài 6.2</a>). Khi bạn đã quen chạy buổi retro cá nhân 15 phút mỗi tối Chủ nhật, việc đóng góp bình tĩnh trong họp retro nhóm và viết báo cáo tuần (<a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-7-bao-cao-hourensou">Làm việc nhóm Agile — Bài 9.7</a>) sẽ trở nên rất tự nhiên.</li>
  <li><strong>Câu hỏi phỏng vấn hành vi ("Kể về một lần bạn trượt mục tiêu hoặc kế hoạch không chạy như dự tính"):</strong> Ứng viên yếu thường viện cớ hoặc tự chê mình đầy cảm tính. Ứng viên mạnh trình bày khách quan số liệu bị tụt, gọi tên nguyên nhân gốc gọn gàng không đổ lỗi, nêu rõ điều chỉnh nhỏ đã thử và kết quả thật (xem kỹ cấu trúc kể chuyện sự cố ở <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">Chuẩn bị phỏng vấn IT — Bài 2.3</a>).</li>
</ul>

<div class="callout ok">
  <p><strong>Nguyên tắc trung thực — CHỈ kể số liệu thật và điều chỉnh bạn đã chạy thật:</strong> Hãy điền vào chỗ trống dưới đây một lần trượt nhịp và chỉnh kế hoạch có thật trong học kỳ hoặc kế hoạch 90 ngày của chính bạn — tuyệt đối không bịa con số hay phóng đại kết quả.</p>
  <p><strong>Khung câu trả lời phỏng vấn (khoảng 45 giây, bình tĩnh và có dữ liệu):</strong><br>
  <em>"Trong [học kỳ / kỳ OJT], em tự đặt mục tiêu hằng tuần cho việc [mục tiêu thật của bạn, vd: giữ tiến độ đều cho đồ án khó / chủ động góp ý hơn trong họp nhóm]. Suốt [1–2 tuần], số liệu theo dõi tuần của em tụt xuống [số liệu thật] vì [nguyên nhân gốc trung tính thật — vd: bậc ban đầu em đặt hơi quá sức / lỗi bài tập tối muộn làm vỡ khung giờ]. Thay vì bỏ luôn kế hoạch hay chỉ hứa suông là sẽ cố hơn, em ngồi xem lại nhật ký theo số liệu, thu gọn bước hằng ngày xuống [điều chỉnh nhỏ hoặc bản vá dấu hiệu bạn đã áp dụng thật] và chạy thử ở tuần tiếp theo. Kết quả thật là [kết quả trung thực của bạn — vd: nhịp làm việc hồi phục về mức ___ và em học được cách hiệu chỉnh phạm vi sớm thay vì đợi tới lúc kiệt sức]."</em></p>
</div>

<h3>🎯 Thử thách nhỏ hôm nay</h3>
<p><strong>Một việc cụ thể (&lt;= 15 phút, làm được NGAY HÔM NAY tại bàn học — 100% riêng tư):</strong> Chạy thử (hoặc chạy thật) trọn vẹn một buổi <strong>Review Tuần 15 Phút</strong> cho 7 ngày vừa qua để tay bạn quen đúng bốn bước trước tối Chủ nhật tới.</p>
<ol>
  <li><strong>Phút 0–4:</strong> Bấm đồng hồ 15 phút. Mở bản thiết kế/rubric Bài 9.1 (hoặc ghi nhanh số liệu 7 ngày qua: số ngày học tập trung, số lượt góp ý/trò chuyện, số buổi giọng nếu có) và chấm trung thực mức <code>0–4</code> cho từng mảng dựa hoàn toàn trên bằng chứng.</li>
  <li><strong>Phút 4–8:</strong> Chọn MỘT ngày bị trượt hoặc một mảng điểm chưa cao trong tuần qua và viết 1 dòng báo cáo lỗi trung tính kèm một trong 4 nhãn (<code>[PROMPT]</code>, <code>[FRICTION]</code>, <code>[DISTRACTION]</code>, hoặc <code>[ENERGY/SCHEDULE]</code>) — cấm tự chê trách.</li>
  <li><strong>Phút 8–12:</strong> Kiểm tra xem có mảng nào cần chỉnh 1 nấc (hay Giữ nguyên), nhìn lịch tìm ngày nặng nhất tuần tới và viết <strong>ĐÚNG MỘT bản vá cho thứ Hai</strong> theo dạng câu <code>Khi/Nếu… tôi sẽ…</code>.</li>
  <li><strong>Phút 12–15:</strong> Ghi <strong>1 tiến bộ nhỏ thật sự</strong> trong 7 ngày qua, chọn 1 phần thưởng an toàn cho thứ Hai và viết sẵn tin nhắn check-in 3 dòng để dành cho mốc 20h30 Chủ nhật (Bậc đồng hành 0 Tự kiểm hoặc Bậc đồng hành 1 Bạn đồng hành).</li>
</ol>
<ul>
  <li><strong>Bản dễ hơn (cho ngày mệt hoặc rất bận — 5 phút, 100% riêng tư):</strong> Chỉ chấm điểm <code>0–4</code> cho ĐÚNG MỘT mảng trong 7 ngày qua, gắn 1 nhãn nguyên nhân trung tính và viết 1 tiến bộ nhỏ thật sự vào sổ. <strong>Làm bản dễ vẫn tính là Đạt trọn vẹn!</strong></li>
  <li><strong>Bản khó hơn (nếu bạn đã có bạn ở Bậc đồng hành 1):</strong> Hoàn thành đủ 4 bước trên VÀ gửi luôn báo cáo 3 dòng cho bạn đồng hành tối nay (hoặc nhắn xác nhận khung giờ 20h30 Chủ nhật sắp tới).</li>
</ul>
<p><strong>Đạt khi:</strong> Bạn có một mục review 4 bước có ghi ngày (hoặc bản dễ 3 dòng) trên giấy hay ghi chú điện thoại, ghi rõ số liệu hành vi thật, một nhãn lỗi trung tính và ít nhất 1 tiến bộ nhỏ cụ thể.</p>

<h3>📝 Câu hỏi nhật ký</h3>
<p>Viết 3 dòng ngắn tối nay vào giờ nhật ký (gợi ý: <strong>21h45</strong>, 2–5 phút — giọng nhà khoa học tò mò, không tự phán xét):</p>
<ol>
  <li>Khi nhìn lại 7 ngày vừa qua, câu "tuyên án theo cảm giác" khắt khe nào hiện ra đầu tiên trong đầu tôi — và câu đó đổi khác thế nào khi tôi đếm lại dấu tích và sản phẩm thật?</li>
  <li>Trong 4 nhãn lỗi (<code>[PROMPT]</code>, <code>[FRICTION]</code>, <code>[DISTRACTION]</code>, <code>[ENERGY/SCHEDULE]</code>), nhãn nào xuất hiện nhiều nhất ở các lần trượt gần đây của tôi, và tôi có thể thử ĐÚNG MỘT điều chỉnh nhỏ nào vào thứ Hai?</li>
  <li><strong>Thang điểm theo dõi tuần (0–10):</strong> Hôm nay tôi thấy bình tĩnh và bớt tự trách ở mức mấy điểm khi nhìn thẳng vào số liệu tuần của mình? (<code>0</code> = chỉ muốn giấu đi hoặc bỏ cuộc ngay, <code>10</code> = hoàn toàn trung tính như đang đọc log máy chủ — ghi lại số này để theo dõi nó tăng dần qua Tuần 1–13.)</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <p><strong>Dựng Bảng Theo Dõi Xu Hướng 13 Tuần dùng lại được &amp; chạy trọn buổi Review Chủ nhật đầu tiên (sổ giấy hoặc 1 ghi chú điện thoại đã ghim):</strong></p>
  <ol>
    <li><strong>Kẻ bảng Theo dõi Điểm &amp; Xu hướng 13 tuần (5 phút):</strong> Vẽ hoặc gõ bảng 13 dòng (Tuần 1 đến Tuần 13) gồm 5 cột: <code>Tuần</code> | <code>Điểm UT1 / UT2 / (UT3)</code> | <code>Tổng</code> | <code>Nhãn lỗi chính</code> | <code>1 bản vá Thứ Hai + 1 tiến bộ nhỏ</code>. Dán cạnh tờ kế hoạch Bài 9.1 (hoặc ghim đầu ứng dụng ghi chú).</li>
    <li><strong>Chép sẵn khung Checklist Review 15 phút dùng lại hằng tuần (4 phút):</strong> Lưu đúng 4 chặng (Phút 0–4 Đếm &amp; Chấm, Phút 4–8 Nhãn lỗi trung tính, Phút 8–12 Quy tắc 2 tuần + Quét 60 giây + 1 bản vá, Phút 12–15 Tiến bộ nhỏ + Tin 3 dòng) ở đầu trang check-in để tối Chủ nhật 20h00 không phải nhìn trang giấy trắng.</li>
    <li><strong>Điền hoàn chỉnh Dòng 1 (hoặc tuần hiện tại) từ số liệu 7 ngày thật (7 phút):</strong> Chạy đủ cả 4 bước trung thực, áp quy tắc 2 tuần (nếu đã có số liệu 2 tuần), viết 1 bản vá cho thứ Hai và soạn xong tin nhắn check-in 3 dòng (ghi rõ gửi cho Bậc đồng hành 0 Tự kiểm hay Bậc đồng hành 1 Bạn đồng hành).</li>
    <li><strong>Viết "Thực đơn Ăn mừng An toàn cho Thứ Hai" của riêng bạn (2–4 phút):</strong> Liệt kê 3 phần thưởng nhỏ, ít tốn kém giúp bạn nạp lại năng lượng tối Chủ nhật mà không vượt mốc tắt đèn 23h30 và không bỏ lịch sáng thứ Hai.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Bạn đã lưu xong (1) bảng xu hướng 13 tuần có dòng tuần hiện tại điền đủ số liệu thật, (2) checklist 4 bước 15 phút dùng lại được, (3) bản nháp tin check-in 3 dòng, và (4) 3 phần thưởng ăn mừng an toàn cho thứ Hai.</p>
</div>

<h3>❓ Tự kiểm nhanh</h3>
<p><strong>Câu 1:</strong> <strong>Nam (ví dụ hư cấu)</strong> đạt <code>10/12</code> ở Tuần 1, rồi sang Tuần 2 gặp tuần bài tập dày nên còn <code>6/12</code> (vẫn giữ được 4 ngày học, gửi 1 câu hỏi trên nhóm chat và không chạy lab lúc 23h59). Thấy ngại, Nam định bỏ tin nhắn check-in 20h30 Chủ nhật với bạn đồng hành và tính tuần sau sẽ "đập đi viết lại kế hoạch mới với 2 mảng ưu tiên khác và đổi sang app mới." Hãy gọi tên HAI cái bẫy Nam đang mắc và việc Nam nên làm tối nay.</p>
<div class="callout ok">
  <p><strong>Đáp án:</strong> (1) <strong>Trốn check-in vào tuần điểm thấp</strong> (làm đứt vòng phản hồi và nuôi cảm giác xấu hổ/né tránh) và (2) <strong>Chỉnh quá tay / đập đi viết lại sau một tuần bận</strong> (trái quy tắc 2 tuần và đổi quá nhiều biến cùng lúc). Tối nay, Nam nên đọc số liệu thật (<code>6/12</code> giữa tuần bận vẫn hơn điểm xuất phát Ngày 1!), gửi tin 3 dòng trung thực lúc 20h30, giữ nguyên rubric và chỉ thử ĐÚNG MỘT bản vá dấu hiệu nhỏ vào thứ Hai.</p>
</div>

<p><strong>Câu 2:</strong> <strong>Vy (ví dụ hư cấu)</strong> chọn <em>Dám nói ý kiến</em> làm Ưu tiên 2 với mức <code>3/4</code> là <em>"Giơ tay hỏi thành tiếng 2 lần mỗi tuần trên giảng đường."</em> Vy được <code>0/4</code> ở Tuần 1 và <code>1/4</code> ở Tuần 2 vì tim đập quá nhanh mỗi khi nghĩ tới việc nói trước 60 sinh viên. Theo quy tắc 2 tuần của Bài 9.2, nước đi hợp lý nhất của Vy cho Tuần 3 là gì?</p>
<div class="callout ok">
  <p><strong>Đáp án:</strong> Hai tuần liên tiếp ở Vùng Đỏ (<code>0–1/4</code>) báo hiệu bậc hiện tại đang quá dốc — KHÔNG phải lý do để bỏ mảng Dám nói! Theo quy tắc hiệu chỉnh 2 tuần (và nguyên lý tiếp xúc tăng dần), Vy nên <strong>hạ mức <code>3/4</code> về Bậc nói 1</strong> cho Tuần 3–4: ví dụ <em>"Viết sẵn 1 câu hỏi ra giấy trước giờ, hỏi bạn ngồi cạnh 1–1, hoặc nhắn ý rõ vào nhóm chat lớp/nhóm (2 lượt/tuần)."</em> Khi nào đạt <code>4/4</code> nhẹ nhàng hai tuần liền ở Bậc nói 1, Vy mới nhích lên bậc kế tiếp là hỏi giảng viên 1–1 ngay cuối giờ (một lượt nói thành tiếng nhẹ) rồi sau đó mới tiến tới giơ tay hỏi trước cả giảng đường.</p>
</div>

<p><strong>Câu 3:</strong> <strong>Đức (ví dụ hư cấu)</strong> khép lại Tuần 3 với điểm rubric rất cao là <code>11/12</code>. Để ăn mừng, Đức tự nhủ <em>"Tuần này quá xuất sắc — mình xứng đáng đánh xếp hạng tới 02h30 sáng nay và nghỉ luôn lịch 45 phút vào Thứ Hai với Thứ Ba!"</em> Cái bẫy tâm lý nào vừa xuất hiện và Đức nên ăn mừng thế nào mới đúng?</p>
<div class="callout ok">
  <p><strong>Đáp án:</strong> Đó là <strong>moral licensing (hiệu ứng "được phép nghỉ" — Monin &amp; Miller, 2001)</strong>: phá giấc ngủ đêm Chủ nhật và nghỉ liền hai ngày đầu tuần vừa làm hỏng nền giấc ngủ vừa phá luật "không bỏ hai lần liền" của James Clear, rất dễ kéo theo cả Tuần 4 tụt dốc. Thay vào đó, Đức nên chọn một <strong>phần thưởng an toàn cho thứ Hai</strong> (ví dụ chơi game 45–60 phút thoải mái nhưng báo thức dừng lúc 22h45, hoặc tự thưởng ly đồ uống yêu thích sáng thứ Hai), vẫn tắt đèn trước 23h30 và hiện diện bình thường vào thứ Hai.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">15-minute weekly review (review tuần 15 phút)</span><span class="v">Nghi thức cố định tối Chủ nhật gồm 4 bước (chấm 0–4, gắn nhãn lỗi, hiệu chỉnh/vá 1 điểm, ăn mừng/gửi tin) giúp lái kế hoạch 90 ngày nhẹ nhàng.</span></div>
  <div class="kv"><span class="k">Data vs. mood audit (đối chiếu số liệu vs. cảm giác)</span><span class="v">Đọc bằng chứng đếm được (dấu tích, điểm rubric, tệp ghi âm) trước khi để cảm giác mệt tối Chủ nhật kết tội cả tuần.</span></div>
  <div class="kv"><span class="k">All-or-nothing thinking (lối nghĩ "tất cả hoặc không")</span><span class="v">Một lối nghĩ méo mó trong CBT (Beck, thập niên 1960) khiến ta thấy lỡ 1–2 ngày là coi như hỏng sạch và bỏ cả kế hoạch.</span></div>
  <div class="kv"><span class="k">2-week calibration rule (quy tắc hiệu chỉnh 2 tuần)</span><span class="v">Quy tắc thực hành của khoá: giữ nguyên ở 2–3/4, thu nhỏ 1 nấc sau 2 tuần 0–1/4, và nhích lên 1 nấc sau 2 tuần 4/4 nhẹ nhàng.</span></div>
  <div class="kv"><span class="k">Neutral root-cause tag (nhãn nguyên nhân gốc trung tính)</span><span class="v">Gỡ lỗi lần trượt bằng nhãn hệ thống khách quan (<code>[PROMPT]</code>, <code>[FRICTION]</code>, <code>[DISTRACTION]</code>, <code>[ENERGY/SCHEDULE]</code>) thay vì mắng nhân phẩm.</span></div>
  <div class="kv"><span class="k">Self-forgiveness (tự tha thứ)</span><span class="v">Buông cảm giác tự dằn vặt sau khi trượt để rút kinh nghiệm và quay lại — gắn với mức trì hoãn thấp hơn ở lần sau (Wohl, Pychyl &amp; Bennett, 2010).</span></div>
  <div class="kv"><span class="k">Monday-safe celebration (ăn mừng an toàn cho thứ Hai)</span><span class="v">Phần thưởng nhỏ có điểm dừng cho tiến bộ thật (kể cả tuần quay lại) giúp củng cố thói quen mà không phá giấc ngủ hay rơi vào moral licensing.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Khóa gọn buổi review trong đúng 15 phút mỗi Chủ nhật:</strong> Chạy đúng 4 bước lúc 20h00–20h15 (Chấm 0–4 → Gắn nhãn nguyên nhân → Hiệu chỉnh &amp; chọn 1 bản vá thứ Hai → Ăn mừng &amp; chép tin 3 dòng) để giữ nhịp bền suốt 13 tuần.</li>
  <li><strong>Đọc bằng chứng thật, không đọc cảm giác tối Chủ nhật:</strong> Đếm dấu tích, lượt làm và tệp ghi âm so với điểm xuất phát Ngày 1; lỡ một lần không làm hỏng đáng kể quá trình tạo thói quen (Lally và cộng sự, 2010) — còn việc coi một tuần lỡ 1–2 ngày vẫn là đang đi tiếp là suy luận thực hành của khoá — và tuần điểm thấp là tuần quan trọng nhất phải check-in trung thực.</li>
  <li><strong>Hiệu chỉnh độ khó theo quy tắc 2 tuần:</strong> Hai tuần <code>0–1/4</code> → thu gọn một nửa hoặc lùi 1 bậc khởi đầu (không bỏ mảng ưu tiên); <code>2–3/4</code> → giữ nguyên; hai tuần <code>4/4</code> nhẹ nhàng → nhích lên 1 nấc nhỏ ở tối đa một mảng.</li>
  <li><strong>Gỡ lỗi lần trượt như kỹ sư, không như quan toà:</strong> Gắn đúng nhãn nguyên nhân (<code>[PROMPT]</code>, <code>[FRICTION]</code>, <code>[DISTRACTION]</code> hoặc <code>[ENERGY/SCHEDULE]</code>), tung ĐÚNG MỘT bản vá cho thứ Hai và không đập đi viết lại cả kế hoạch sau một tuần bận.</li>
  <li><strong>Ăn mừng tiến bộ nhỏ và chiến thắng quay lại một cách lành mạnh:</strong> Ghi nhận cả những tối giữ bản sàn 10 phút hay gửi tin trung thực bằng phần thưởng có điểm dừng, bảo vệ giấc ngủ và tránh hiệu ứng "được phép nghỉ".</li>
  <li><strong>Bước tiếp theo:</strong> Duy trì bảng xu hướng 13 tuần và sang <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-3-vuot-tuong">Bài 9.3 — Chạm tường ở tuần 3–6</a> để chuẩn bị sẵn kịch bản tái khởi động 3 bước cho kỳ thi, lúc ốm hay những dịp về quê nghỉ lễ.</li>
</ul>

<a class="link-card" href="https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">NHS — Tài liệu và công cụ tự trợ giúp theo bằng chứng</span><span class="lc-sub">Xem các công cụ kiểm tra suy nghĩ kiểu CBT, tự theo dõi hành vi, giấc ngủ và hướng dẫn rõ ràng khi nào nên tìm hỗ trợ chuyên môn.</span></span>
</a>
<a class="link-card" href="https://www.apa.org/monitor/2010/04/procrastination" target="_blank" rel="noopener">
  <span class="lc-ico">🧠</span>
  <span class="lc-body"><span class="lc-title">APA Monitor — Tâm lý học về sự trì hoãn</span><span class="lc-sub">Đọc để hiểu vì sao trì hoãn gắn chặt với cảm xúc và né tránh, và vì sao tự tha thứ khi trượt giúp quay lại nhanh hơn tự dằn vặt.</span></span>
</a>
<a class="link-card" href="https://www.behaviormodel.org/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Mô hình hành vi B = MAP của BJ Fogg (Stanford)</span><span class="lc-sub">Tìm hiểu vì sao thu nhỏ độ khó (Ability), sửa lời nhắc (Prompt) và ăn mừng tiến bộ nhỏ hiệu quả hơn cố gồng ý chí khi thói quen bị kẹt.</span></span>
</a>
<a class="link-card" href="https://www.atlassian.com/team-playbook" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Atlassian Team Playbook — Họp Retrospective &amp; Health Checks</span><span class="lc-sub">Xem cách các nhóm phần mềm thật chạy buổi cải tiến hằng tuần không đổ lỗi — phiên bản nơi làm việc của chính buổi review 15 phút tối Chủ nhật.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.3 — Hitting the wall in weeks 3–6: relapse plans and restarting|||9.3 — Chạm tường ở tuần 3–6: kế hoạch khi tụt và cách khởi động lại",
      slug: "ncbt-9-3-vuot-tuong",
      type: "LESSON",
      isFreePreview: true,
      description: "Cách vượt qua bức tường tuần 3–6 của dự án 90 ngày bằng kế hoạch tái khởi động 3 bước không tự trách, Chế độ Mùa Thi tối thiểu, giao thức tạm dừng có vé khứ hồi khi ốm hoặc về quê, và thẻ nhắc lý do thật bạn bắt đầu.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.3 · Capstone: your 90-day transformation</span>
<h2>Plan for the Weeks 3–6 wall in advance so a slump, exam crunch, illness, or trip home becomes a pause — never a quit</h2>
<p class="lead">Few people quit a 90-day plan on Day 2 — from practical observation (not a measured lab statistic), many learners hit a rough patch somewhere between Week 3 and Week 6, right after novelty fades and real life throws exams, a three-day fever, or a holiday trip home at their schedule. In this lesson, you will build a complete <strong>relapse and restart toolkit</strong>: why dipping during Weeks 3–6 is a common, normal stage in habit building, a <strong>3-step restart plan</strong> after a multi-day gap, an <strong>Exam-Mode minimum version</strong>, a <strong>planned pause with a return ticket</strong> for illness or trips home, and a grounded way to revisit why you started without empty hype.</p>

<div class="note-ct">
  <p><strong>Where Lesson 9.3 fits in Chapter 9:</strong> In <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-1-thiet-ke">Lesson 9.1</a> you designed your 90-day blueprint, 45-minute daily clock (with a 10-minute tired-day floor), 0–4 weekly rubric, and Sunday 20:30 check-in. In <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-2-check-in">Lesson 9.2</a> you practiced the 15-minute Sunday review for normal and mildly bumpy weeks. Today you build the <strong>deep-slump recovery system</strong> for when you miss 3–14 days in a row, hit midterms/finals, fall sick, or travel home. Once you cross the wall and reach Week 13, <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-4-tong-ket">Lesson 9.4</a> guides your Day-90 measurement and final reflection.</p>
</div>

<h3>🧭 Why this matters</h3>
<p>Notice a pattern that trips up many introverted IT students around Weeks 3–6 of a 90-day plan. Weeks 1 and 2 went decently — you checked off your 45-minute block most evenings, sent your Sunday 20:30 check-in, and felt a quiet spark of pride. Then a rough week arrives. Midterms collide with an SWP391 sprint demo, or you come down with a three-day fever; you miss three days, then five, then seven. By Sunday night, your wall chart has a glaring row of empty boxes. Embarrassed, you skip your check-in message, stop opening your notebook on Monday, and tell yourself: <em>"See? I always fizzle out after a month. I'll try again next semester."</em></p>
<p>Notice what actually killed the 90-day plan. It was <strong>not</strong> the three-day fever or the midterm crunch. It was having <em>zero pre-written restart protocol</em> for the first messy morning back. Without a relapse plan, three quiet costs pile up fast:</p>
<ul>
  <li><strong>The 3-day gap silently becomes a 3-month gap:</strong> You wait for a mythical "fresh Monday" or "after finals" that never feels clean enough, losing all the momentum you already built in Weeks 1–3.</li>
  <li><strong>Shame reinforces your worst story about yourself:</strong> Every abandoned plan hands your inner critic fresh "proof" that you lack discipline — making you even more reluctant to start again or speak up in class and OJT.</li>
  <li><strong>You waste energy trying to restart at 100%:</strong> When you finally force yourself back, you try to "make up for lost time" with a 3-hour marathon, burn out in 48 hours, and crash even harder.</li>
</ul>
<p>Think of your 90-day plan like a production backend server. Real engineers never promise "this server will never crash" — instead, they write a clear <strong>runbook</strong> so when a crash or traffic spike happens, recovery takes minutes instead of days. By the end of this lesson, you will have your own <strong>1-page Weeks 3–6 Rescue Runbook</strong> taped behind your 90-day blueprint so a bad week never ends your journey.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Without relapse plan · 1</span><span class="lz-t">Weeks 3–6 shock hits</span><span class="lz-d">Midterms, a 3-day fever, or a trip home breaks your daily routine for 5–7 days straight.</span></div>
  <div class="lz-step"><span class="lz-k">Without relapse plan · 2</span><span class="lz-t">Shame &amp; silent exit</span><span class="lz-d">"I ruined the streak" → skip Sunday check-in → avoid notebook → quit the entire 90-day plan.</span></div>
  <div class="lz-step"><span class="lz-k">With Lesson 9.3 · 1</span><span class="lz-t">Switch mode or tag [P]</span><span class="lz-d">Use Exam Mode during heavy tests or mark [P] (valid pause) when sick/home, with a fixed return date.</span></div>
  <div class="lz-step"><span class="lz-k">With Lesson 9.3 · 2</span><span class="lz-t">Run 3-step restart</span><span class="lz-d">Drop guilt, run 3 buffer days at the 10-min floor, send a 1-line "back on track" note, resume 45 min on Day 4.</span></div>
</div>

<h3>🧱 Why Weeks 3–6 feel like a wall: slipping is normal, quitting is the real risk</h3>
<p><strong>(a) What it is and its evidence level.</strong> The <strong>"Weeks 3–6 wall"</strong> is a practical label for a stretch where many people easily stall: early excitement has faded, semester workload peaks, and new behaviors still take conscious effort — so a single disruption easily triggers a multi-day slip (note: this is a <strong>practical observation, not a measured lab metric</strong>; no study cited in this lesson specifically measures a "Weeks 3–6 wall"). Still, related research helps explain why dipping partway through is common and <em>not</em> a character flaw:</p>
<ul>
  <li><strong>Habit automaticity takes far longer than 21 days (Lally et al., 2010 — <em>European Journal of Social Psychology</em>, 96 participants — evidence level: moderate):</strong> Forming an everyday habit took a median of about <strong>66 days</strong> (ranging widely from <strong>18 to 254 days</strong>). Crucially, missing a <em>single</em> opportunity did not materially damage the habit-formation curve. Because the median is around 66 days (though individual trajectories vary widely), around Days 15–42 (Weeks 3–6) many learners still need conscious effort while early novelty has worn off.</li>
  <li><strong>All-or-nothing distortion after a break (CBT framework — Aaron Beck, 1960s; NHS self-help guides — strong evidence for CBT clinically, applied practically here):</strong> Missing several days triggers an automatic distorted verdict: <em>"If I cannot keep a clean streak, the whole plan is ruined."</em> In reality, 20 active days out of 27 is vastly better than stopping at Day 20.</li>
  <li><strong>Guilt drives avoidance; self-forgiveness supports returning (Sirois &amp; Pychyl, 2013 — evidence level: moderate-to-strong; Wohl, Pychyl &amp; Bennett, 2010 — evidence level: moderate):</strong> Because procrastination is short-term mood repair, drowning in guilt over a missed week makes your notebook feel painful — so you avoid opening it altogether. In Wohl et al.'s study, students who forgave themselves more for procrastinating before a midterm procrastinated <em>less</em> on the next exam.</li>
  <li><strong>"Never miss twice" (James Clear, <em>Atomic Habits</em>, 2018 — practical advice, not a lab finding):</strong> Useful for catching a 1-day slip (<a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-1-5-he-thong-ngay">Lesson 1.5</a>); when life forces you to miss 3+ days anyway, you graduate from "never miss twice" to a deliberate restart plan.</li>
</ul>

<p><strong>(b) Why Weeks 3–6 feel harder than Week 1 (everyday analogy).</strong> Imagine walking across a wide river on stepping stones. The first three stones near the bank are fun and exciting; the bank is right behind you. Halfway across — Weeks 3 to 6 — your legs are tired, the far bank (Day 90) still looks distant, and a sudden splash gets your shoes wet. Nobody in their right mind turns around and swims back to the start just because one shoe slipped into the water! You steady your footing on the next stone and keep crossing.</p>

<table>
  <thead>
    <tr>
      <th>Slip severity</th>
      <th>What it looks like on your wall chart</th>
      <th>Tool to use (right-sized response)</th>
      <th>What NOT to do</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Level 1 · Single missed day</strong></td>
      <td>1 blank <code>[-]</code> after a late lab or bad sleep.</td>
      <td>Use <strong>"Never miss twice"</strong> (<a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-1-5-he-thong-ngay">Lesson 1.5</a>): run the 10-min tired-day floor (or 5-min rescue) tomorrow.</td>
      <td>Do not cram double hours tomorrow to "pay back" the missed day.</td>
    </tr>
    <tr>
      <td><strong>Level 2 · Bumpy partial week</strong></td>
      <td>Score dips to <code>5–7/12</code> (or <code>3–5/8</code>), missed 2–3 scattered days.</td>
      <td>Use the <strong>15-min Sunday check-in</strong> (<a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-2-check-in">Lesson 9.2</a>): read data, tag 1 bug, keep going Monday.</td>
      <td>Do not hide from your Sunday check-in or rewrite the whole blueprint.</td>
    </tr>
    <tr>
      <td><strong>Level 3 · Deep slump (&gt;= 3 consecutive missed days)</strong></td>
      <td>3–14 blank days in a row (illness, exams, trip home, or avoidance spiral); score <code>0–2/12</code>.</td>
      <td>Activate the <strong>3-Step Restart Plan</strong> in this lesson (buffer 3 days at 10-min floor + 1-line check-in).</td>
      <td>Do not declare the 90-day plan "dead" or wait until the 1st of next month.</td>
    </tr>
  </tbody>
</table>

<p><strong>(c) Step-by-step: how to diagnose your slump calmly in 60 seconds (instead of panicking):</strong></p>
<ol>
  <li><strong>Count the exact gap in days</strong> on your wall chart (e.g., <em>"7 consecutive days missed"</em>) — name the number neutrally, without adjectives like "pathetic" or "ruined."</li>
  <li><strong>Separate external shocks from system drift:</strong> Did this start from a real disruption (fever, exam week, family trip) or from quiet drift (phone distraction, rubric too hard)? Often it is <em>both</em>: a 3-day fever started the gap, and embarrassment kept it going for 4 more days.</li>
  <li><strong>Pick the exact response tier from the table above:</strong> If you missed <code>&gt;= 3</code> consecutive days (practical threshold of this course — adjust to fit your rhythm), stop trying to "jump straight back to 45 minutes" and move straight to the 3-step restart protocol below.</li>
</ol>

<p><strong>(d) Filled-in example — Minh's Week 5 Wall Chart &amp; 60-Second Slump Diagnosis:</strong> Recall <strong>Minh (fictional example)</strong> from Lessons 9.1 and 9.2 (Year 3 IT student, SWP391 + retaken backend course; rubric max 12 pts, Target <code>&gt;= 9/12</code>; 45-min daily clock, 10-min tired-day floor = 5m P1 + 3m voice + 2m log; buddy Kien at Sunday 20:30). After finishing Weeks 1–4 strongly (including two straight <code>4/4</code> weeks on Speaking Tier 1 in Weeks 3 and 4, ready to step up to v1.1 in Week 5 from Lesson 9.2), Minh came down with a 3-day fever right at the start of Week 5 — and then avoided opening his notebook for 4 extra days out of embarrassment:</p>

<pre><code class="language-text">SLUMP DIAGNOSIS CARD — MINH (FICTIONAL EXAMPLE | SUNDAY EVENING, END OF WEEK 5)
Wall Chart Legend: [X] Full 45m | [o] Floor 10m | [E] Exam Mode | [P] Valid Pause | [-] Missed | [R] Restart 10m

Week 1: [X] [X] [o] [X] [X] [-] [X]  -&gt; Score:  9/12 (5 full + 1 floor Wed = 6 active days; matches 9.1)
Week 2: [X] [-] [o] [X] [-] [o] [-]  -&gt; Score:  7/12 (4 active days; midterm quiz bump — Lesson 9.2)
Week 3: [X] [X] [X] [o] [X] [X] [o]  -&gt; Score: 10/12 (7 active days; P2 Speaking Tier 1 = 4/4)
Week 4: [X] [X] [o] [X] [X] [o] [-]  -&gt; Score: 10/12 (6 active days; P2 = 4/4 again -&gt; unlocked v1.1 for W5!)
Week 5: [P] [P] [P] [-] [-] [-] [-]  -&gt; Score:  0/12 (3-day fever Mon-Wed, then 4 days avoidance Thu-Sun!)

60-SECOND NEUTRAL DIAGNOSIS:
- Total active days before slump: 23 out of 28 days in Weeks 1-4 (6+4+7+6 — that progress did NOT vanish!).
- What triggered the gap:  External shock (3-day fever Mon-Wed, valid [P]) -&gt; then shame &amp; phone
                           scrolling Thu-Sun ("already broke the week, might as well wait till Monday").
- Severity tier:           Level 3 (&gt;= 3 consecutive missed days).
- Next move:               Do NOT cram 3 hours tonight. Activate the 3-Step Restart Plan Monday 19:30.</code></pre>

<p><strong>(e) What if you stopped for TWO or THREE FULL WEEKS, not just 7 days?</strong> The exact same rule applies — your previous progress is not erased to zero, and you do <em>not</em> need to restart from Day 1 of the entire course! Just mark the missed weeks cleanly with a horizontal line labeled <code>[GAP — RESTARTING]</code>, keep your 90-day count moving (or extend your end date by 2 weeks if you prefer), and run the 3-step restart plan tomorrow.</p>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — "Punishment catch-up" (trying to cram 3 hours on Monday to "pay back" a missed week) OR waiting for "the 1st of next month."</strong> Both traps look opposite, yet both destroy momentum. Punishment catch-up turns restarting into a painful chore that triggers fresh procrastination within 48 hours; waiting for a clean calendar date ("next month," "next semester") is just polite procrastination disguised as planning. Your ONLY job after a slump is to make your <em>very next step</em> tiny enough that you actually do it within 24 hours.</p>
</div>

<h3>🔄 The 3-step restart plan after a multi-day slump</h3>
<p><strong>(a) What it is and its evidence level.</strong> The <strong>3-Step Restart Plan</strong> is a short, pre-written recovery sequence designed specifically for returning after <code>&gt;= 3</code> consecutive missed days without guilt or burnout. Its three parts rest on distinct pieces of evidence:</p>
<ul>
  <li><strong>Step 1 — Close the gap with self-forgiveness (Wohl, Pychyl &amp; Bennett, 2010 — evidence level: moderate):</strong> Releasing self-blame for the missed days reduces emotional avoidance so you can actually re-engage with the task.</li>
  <li><strong>Step 2 — Shrink friction &amp; pre-program your return trigger:</strong> Shrinking the first 3 days back to your <strong>10-minute floor</strong> (or <strong>5-minute micro-floor</strong>) applies <strong>BJ Fogg's <code>B = MAP</code> model</strong> (Stanford, <em>Tiny Habits</em>, 2019/2020 — <strong>practical model</strong>: raise Ability to near-effortless). Writing the exact time and place of your first return block uses an <strong>implementation intention</strong> (<strong>Gollwitzer, 1999; Gollwitzer &amp; Sheeran, 2006</strong> — 94 tests, <em>d</em> ≈ 0.65 — <strong>strong evidence</strong>). Adding an obstacle fallback (<em>"If I feel embarrassed opening my notebook, I will just set a 5-min timer"</em>) uses <strong>coping planning</strong> (<strong>Sniehotta, Scholz &amp; Schwarzer, 2005</strong> — separate research stream, mainly measured in health behaviors — used here as <strong>practical advice</strong>).</li>
  <li><strong>Step 3 — Send a 1-line "back on track" signal:</strong> Applies the external cadence principle (<strong>Ariely &amp; Wertenbroch, 2002</strong> — <strong>moderate evidence</strong>; using a buddy message or solo pinned log is a <strong>practical application</strong>).</li>
  <li><strong>The exact numbers ("&gt;= 3 missed days", "3 buffer days at 10 min", "resume 45 min on Day 4"):</strong> These are <strong>practical starting suggestions of this course (adjust after 1–2 weeks)</strong> — not laboratory constants.</li>
</ul>

<p><strong>(b) Why a 3-day low-gear ramp beats jumping straight back to 100% (everyday analogy).</strong> Think of restarting a laptop or motorbike that has been sitting untouched in the rain for a week. You do not immediately rev the engine to 80 km/h on the first second — you turn the key, let it idle warmly in first gear for a few minutes, check the brakes, and <em>then</em> speed up. Three buffer days at the 10-minute floor warm up the exact neural and environmental cues (desk, timer, phone on shelf) without triggering dread — so by Day 4, sliding back to 45 minutes feels natural.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Step 1 · Close &amp; Forgive (2 min)</span><span class="lz-v">Draw a clean line after the missed days, write "[R] Restarting — zero catch-up debt", and record 1 factual sentence on what paused you. No lectures, no extra hours.</span></div>
  <div class="lz-layer"><span class="lz-k">Step 2 · 3 Buffer Days at 10-Min Floor</span><span class="lz-v">For the first 3 days back, run ONLY your 10-minute tired-day floor (or 5-min rescue on Day 1) using an exact if–then cue (time + place). Mark [R] on your wall chart and stop when the timer rings.</span></div>
  <div class="lz-layer"><span class="lz-k">Step 3 · 1-Line Signal &amp; Resume Day 4</span><span class="lz-v">Send a 1-line "Back on track" note (Accountability Tier 1 Buddy OR Accountability Tier 0 Solo pinned log) — zero long excuses. On Day 4, resume your normal 45-min clock (or keep 10–25 min if still recovering).</span></div>
</div>

<p><strong>(c) Step-by-step: how to execute the 3-step restart within 24 hours of noticing a slump:</strong></p>
<ol>
  <li><strong>Pick your Restart Day right now (today or tomorrow — never "next Monday"):</strong> Draw a clean line across the blank boxes on your wall chart and write <code>[R]</code> in the next three boxes. Say out loud or write: <em>"Those missed days are closed. I owe zero catch-up hours."</em></li>
  <li><strong>Write ONE exact if–then activation cue + ONE obstacle coping line for Day 1 back:</strong> Example: <em>"At 19:30 tomorrow at my desk, I will put my phone on the shelf charger and run my 10-minute floor (5m backend lab + 3m voice + 2m log)."</em> Coping line: <em>"If I feel like skipping because 10 minutes looks pointless, I will remind myself Day 1 is only about warming the engine."</em></li>
  <li><strong>Send the shortest honest signal possible (2 options — pick your comfort tier):</strong>
    <ul>
      <li><strong>Accountability Tier 0 (Solo — starter option for very shy days):</strong> Post 1 line in your own pinned solo chat/notebook: <em>"Week 5 paused (fever + slump). Restarting Mon 19:30 with 3 buffer days at 10 min."</em></li>
      <li><strong>Accountability Tier 1 (Buddy):</strong> Send a crisp 2-line message with zero long apology — buddies respect honesty far more than silent ghosting.</li>
    </ul>
  </li>
  <li><strong>Protect the 3-day cap:</strong> Even if you feel sudden energy on Restart Day 1, keep it light (10–20 min max) so Day 2 and Day 3 actually happen. On Day 4, return smoothly to your 45-minute daily schedule (and remember: if your social/speaking rung still feels rusty after a gap, drop cleanly to <strong>Speaking Tier 1</strong> — writing a question on paper, asking a seatmate, or posting in group chat — for your first week back!).</li>
</ol>

<p><strong>(d) Filled-in example — Minh's 3-Step Restart Card (Sunday Night, End of Week 5):</strong></p>

<pre><code class="language-text">3-STEP RESTART CARD — MINH (FICTIONAL EXAMPLE | RESTARTING WEEK 6 AFTER 7-DAY GAP)

[STEP 1 — CLOSE THE GAP &amp; DROP GUILT (2 MIN)]
- Closed gap: Mon-Sun Week 5 (3 days fever [P] + 4 days avoidance [-]). Score logged honestly: 0/12.
- Zero-debt rule: I do NOT owe 7 missed sessions. My only target is Mon-Wed [R] buffer days.

[STEP 2 — 3 BUFFER DAYS AT 10-MIN FLOOR (MON-WED WEEK 6)]
- Exact if-then cue (implementation intention):
  "At 19:30 Mon, Tue, Wed at my desk, right after dinner, I will place my phone on the shelf
   charger and run my 10-min floor: 5m open backend lab &amp; write 3 lines + 3m stairwell voice
   + 2m evening log."
- Obstacle coping line (coping plan):
  "IF I feel embarrassed seeing the 4 blank boxes on my wall chart, I will tape this card right
   next to Week 6 and start the 5-min timer before judging anything."
- Speaking priority ease-in (Week 6): Temporarily hold off on the Lesson 9.2 v1.1 spoken step-up
  for a few days — start back at Speaking Tier 1 (post 1 clear update in SWP391 chat Wed + draft
  1 question on paper) before resuming live spoken reps Fri.

[STEP 3 — 1-LINE SIGNAL (SENT SUNDAY 20:30 — ZERO LONG APOLOGY)]
- Accountability Tier 1 (to buddy Kien):
  "Hey Kien — Week 5 was 0/12 (3-day fever then drifted 4 days). Closing the gap tonight and
   running my 3-day 10-min restart Mon-Wed at 19:30; back to normal 45m Thu. Checking in Sun 20:30!"
- Accountability Tier 0 (Solo alternative if too shy to text yet):
  "[Sun 20:30 Solo Log] Week 5 = 0/12 (fever + drift). Restarting Mon 19:30 with 3 buffer days [R]."</code></pre>

<p><strong>(e) What if you miss Restart Day 1 too?</strong> Do not spiral! Shrink Day 1 from 10 minutes down to the <strong>5-minute micro-floor</strong> (3 min Priority 1 + 2 min log) and shift the trigger to an earlier, calmer slot tomorrow (for example, 10 minutes in the campus library right after your morning class before going back to your dorm). A restart plan can be fired twice — it never "expires."</p>

<h3>📚 The exam-week minimum version: "Exam Mode" without breaking your 90-day streak</h3>
<p><strong>(a) What it is and its evidence level.</strong> During heavy midterms, practical exams (PE), final exams (FE), or capstone code freezes, pretending you still have an extra 45 minutes a night for separate personal habits is a recipe for either quitting the 90-day plan or staying up until 03:00. <strong>Exam Mode</strong> is a temporary 7–14 day configuration (marked <code>[E]</code> on your wall chart) that <strong>merges your exam prep directly into Priority 1</strong> while shrinking other priorities to 2–3 minute micro-reps and hard-protecting sleep:</p>
<ul>
  <li><strong>Sleep protects exam performance and self-regulation (NHS "How to get to sleep"):</strong> Most adults need roughly <strong>7–9 hours</strong> of sleep; cutting sleep impairs concentration and mood right when you need clarity most.</li>
  <li><strong>Active retrieval &amp; spaced review beat cramming (Roediger &amp; Karpicke, 2006 — testing effect; Cepeda et al., 2006 — spacing — strong evidence):</strong> Merging your daily 25-minute Priority 1 block into 25 minutes of timed practice problems or flashcards upgrades <em>both</em> your exam grade and your anti-procrastination habit simultaneously.</li>
  <li><strong>Procrastination correlates with late-term stress, illness, and lower grades (Tice &amp; Baumeister, 1997 — evidence level: moderate, correlational):</strong> Students who tended to procrastinate reported less stress early in the semester, but higher stress and more illness near the end of the term, along with lower grades (a correlational finding). Keeping a steady Exam-Mode routine helps avoid pushing everything into the final days. (Note on willpower: when exhausted during exams, many students naturally default to easier distractions — we keep that as an everyday observation rather than claiming proven "ego depletion," since Baumeister et al., 1998 vs. Hagger et al., 2016 remains debated.)</li>
  <li><strong>The exact Exam-Mode time splits (25m merged into Priority 1 + 2–3m micro-rep + 2m log, max 14 days):</strong> Explicitly note these are <strong>practical starting suggestions of this course (adjust to your exam schedule)</strong>. <strong>Important clarification:</strong> those 25 minutes are simply the slice counted toward your 90-day plan — the rest of your exam study hours still follow your normal course schedule, while protecting your sleep.</li>
</ul>

<p><strong>(b) Why "Exam Mode" beats "pausing everything until exams end" (everyday analogy).</strong> Think of a phone switching into <strong>Low Power Mode</strong> when battery drops to 20%. It dims the screen and pauses heavy background downloads, but it does <em>not</em> turn the phone off — calls and alarms keep working. Exam Mode keeps your 90-day identity alive ("I am someone who shows up daily, even during finals") while freeing almost all of your daily study hours for exam preparation (remember: the 25-minute block is only the portion counted toward your 90-day plan; the rest of your exam prep follows your own study schedule, while still protecting your sleep).</p>

<h4>How to shrink each priority area into Exam Mode (practical template — adjust as needed)</h4>
<table>
  <thead>
    <tr>
      <th>Priority area</th>
      <th>Normal 45-min daily plan</th>
      <th>Exam-Mode minimum version (<code>[E]</code>)</th>
      <th>Counts as Score <code>3/4</code> during exam weeks?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Discipline / Procrastination</strong></td>
      <td>25-min study block on retaken course / project + 0 last-minute crams.</td>
      <td><strong>Merge directly into exam prep:</strong> 25-min timed active-recall block (past paper / flashcards, phone on shelf) + sleep by 23:30.</td>
      <td>Yes — 5+ <code>[E]</code> days with active retrieval &amp; lights out by 23:30 = <code>3/4</code>!</td>
    </tr>
    <tr>
      <td><strong>Speaking up (shy starter rungs)</strong></td>
      <td>2 live or Speaking Tier 1 reps/week in class/SWP391.</td>
      <td><strong>Speaking Tier 1 micro-rep:</strong> 1 clear question posted in class/group chat about an exam topic OR 1 quick 1-on-1 question with a classmate after review session.</td>
      <td>Yes — 1 genuine rep during exam week keeps the muscle warm = <code>3/4</code>.</td>
    </tr>
    <tr>
      <td><strong>Conversation &amp; friendship</strong></td>
      <td>2–3 chats or 1 club/study session/week.</td>
      <td>1 brief 3-minute check-in message or quick coffee/noodle break with 1 study buddy (no big social outings required).</td>
      <td>Yes — staying lightly connected prevents isolation = <code>3/4</code>.</td>
    </tr>
    <tr>
      <td><strong>Voice clarity (Ch 8)</strong></td>
      <td>3 × 15-min shadowing + 3 real-life sentences/week.</td>
      <td><strong>3-minute micro-practice:</strong> read 1 short exam summary paragraph aloud slowly with clear Hanoi tones (no spelling errors) + save 1 30-second clip.</td>
      <td>Yes — 2–3 micro-reps + 1 clip maintains ear &amp; articulation = <code>3/4</code>.</td>
    </tr>
    <tr>
      <td><strong>Initiative (OJT / project)</strong></td>
      <td>Weekly proposal + proactive check-ins.</td>
      <td>1 crisp 3-line status update to mentor/team stating exam dates in advance + clear handoff of current tickets.</td>
      <td>Yes — proactive heads-up during exam week IS high-level initiative = <code>3/4</code>!</td>
    </tr>
  </tbody>
</table>

<p><strong>(c) Step-by-step: how to enter and exit Exam Mode cleanly:</strong></p>
<ol>
  <li><strong>Turn Exam Mode ON intentionally on Sunday review (not mid-panic on Wednesday night):</strong> Write exact start and end dates on your blueprint (e.g., <em>"Exam Mode: Mon Week 7 → Sat Week 7"</em> — cap at 14 days max so Exam Mode never becomes permanent).</li>
  <li><strong>Merge Priority 1 into your hardest exam subject:</strong> Use your normal 19:30 slot for 25 minutes of active recall (closing notes and solving problems from memory — Roediger &amp; Karpicke, 2006) instead of passive highlighting. (Those 25 minutes are the slice counted toward your 90-day plan; your remaining exam study hours still follow your regular course schedule.)</li>
  <li><strong>Shrink every non-exam priority to a 2–3 minute micro-rep</strong> from the table above, and lock your <strong>23:30 sleep boundary</strong> so you enter the exam room rested instead of foggy.</li>
  <li><strong>Schedule a mandatory "Exit Date + 1 Recovery Day":</strong> On the day after your final exam, mark <code>[P]</code> (guilt-free rest day!). The following evening, switch back to your standard 45-minute clock (or 2 days at the 10-min floor if exhausted).</li>
</ol>

<p><strong>(d) Filled-in example — Minh's Week 7 Exam-Mode Card (Practical Exams + SWP391 Sprint Demo):</strong> After recovering in Week 6 and starting his v1.1 spoken step-up from Lesson 9.2, Minh sees heavy practical exams + SWP391 demo coming in Week 7 — so on Sunday Week 6 he intentionally switches into Exam Mode (temporarily shrinking P2 back to 1 Speaking Tier 1 micro-rep for just that exam week):</p>

<pre><code class="language-text">EXAM-MODE CARD — MINH (FICTIONAL EXAMPLE | WEEK 7: MON-SAT, 6 DAYS)
Active Dates: Mon Week 7 -&gt; Sat Week 7 | Recovery Day [P]: Sun Week 7 | Resume Normal 45m: Mon Week 8

1. PRIORITY 1 (PROCRASTINATION — MERGED INTO BACKEND PRACTICAL EXAM):
   - Daily 19:30 slot (25 min): Phone on shelf charger; solve 2 past backend SQL/API problems from
     memory (active retrieval, no peeking at solutions for first 15 min).
     Note: 25 min is the slice counted for the 90-day plan; other exam study hours follow my normal
     course schedule while protecting sleep.
   - Hard boundary: Stop studying by 23:15, lights out 23:30 (protect 7-8h sleep).

2. PRIORITY 2 (SPEAKING UP — PAUSE v1.1 FOR 1 EXAM WEEK, SHRINK TO 1 SPEAKING TIER 1 MICRO-REP):
   - Target for Week 7: Ask 1 concrete exam/demo clarification in SWP391 chat OR 1-on-1 with
     a classmate after Wednesday's review session. (Resume v1.1 live spoken reps in Week 8.)

3. PRIORITY 3 (VOICE LIGHT TRACK — SHRUNK TO 3-MIN MICRO-PRACTICE):
   - Target for Week 7: Twice this week (Tue &amp; Thu), read my 10-line backend summary aloud
     slowly in clear Hanoi tones for 3 min + save 1 quick 30-sec clip on Saturday.

4. WALL CHART &amp; CHECK-IN RULE:
   - Mark [E] each evening I hit the 25m active-recall block + 2m log before 23:30.
   - Sunday 20:30 check-in to Kien: "Week 7 Exam Mode: 5/6 [E] days, 1 SWP391 chat rep, 2x3m voice
     = 9/12 Exam-Mode pass! Taking Sun [P] rest, back to normal 45m + v1.1 Monday."</code></pre>

<p><strong>(e) What if you have THREE straight weeks of exams plus project defenses?</strong> Extend Exam Mode cleanly for Week 3 during your Sunday review, keep sleep protected, and treat the day right after your final defense as a genuine <code>[P]</code> rest day — followed by 3 buffer days at the 10-minute floor before returning to 45 minutes.</p>

<h3>🤒 When you get sick, visit home, or hit a holiday: planned pauses with a return ticket</h3>
<p><strong>(a) What it is and its evidence level.</strong> Even the cleanest 90-day system gets hit by two completely normal life events: <strong>getting sick</strong> and <strong>going home / holidays (3–10 days)</strong>. Both remove your normal physical desk, class timetable, and energy level at the same time — meaning your usual <strong>Prompts</strong> and environment design (<a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-1-4-moi-truong">Lesson 1.4</a>; <strong>BJ Fogg, 2019/2020 — practical model</strong>) temporarily disappear. A <strong>Planned Pause with a Return Ticket</strong> combines two simple tools:</p>
<ul>
  <li><strong>Explicit valid-pause tagging (<code>[P]</code>):</strong> Distinguishes genuine recovery/family time from avoidance, preventing unnecessary shame (<strong>Wohl, Pychyl &amp; Bennett, 2010 — moderate evidence</strong> on self-forgiveness reducing later procrastination).</li>
  <li><strong>Pre-committed 24-hour return cue (implementation intention — Gollwitzer, 1999; Gollwitzer &amp; Sheeran, 2006 — 94 tests, <em>d</em> ≈ 0.65 — strong evidence):</strong> Writing the exact time, place, and 10-minute action for your <em>first evening back in Hanoi</em> before you even pack your bag ensures the holiday does not quietly bleed into three lost weeks.</li>
  <li><strong>Health &amp; cultural respect:</strong> When you have a fever or genuine illness, medical rest comes <strong>first</strong> — rest and hydrate. <strong>If you have a high or unexplained fever, see a doctor early — do not assume it is just a common cold or flu. If you develop trouble breathing, confusion/drowsiness, unusual bleeding, severe abdominal pain, persistent vomiting, or fainting/prostration, go to emergency care or call 115 immediately.</strong> When visiting family in Central Vietnam (or your hometown), speak your hometown accent comfortably and warmly with family — remember Chapter 8's rule of <strong>code-switching by context</strong>! Never force a Hanoi accent at the family dinner table.</li>
</ul>

<p><strong>(b) Why a "return ticket" changes everything (everyday analogy).</strong> Think of taking a bus home for a 5-day holiday. If you buy only a one-way ticket and say <em>"I'll see when I feel like going back,"</em> five days casually stretch into ten and your whole routine dissolves. When you already hold a dated <strong>return ticket</strong> in your pocket — specifying the exact first 10-minute action on Sunday evening back in your room — you can actually relax 100% with your family without anxious guilt, knowing your system will turn right back on when you step off the bus.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Scenario A · Sick / Fever / Exhausted (Unplanned Pause)</div><div class="lz-nsub">Rule: Health FIRST, habit ZERO. Mark [P] on sick days, rest, and hydrate. See a doctor early for a high or unexplained fever — do not self-diagnose as a cold/flu; go to emergency care or call 115 immediately for trouble breathing, confusion, unusual bleeding, severe abdominal pain, persistent vomiting, or prostration. Once recovered, run ONLY the 10-min floor for 2–3 days before returning to 45 min.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Scenario B · Visiting Home / Holidays (3–10 Days)</div><div class="lz-nsub">Before boarding the bus/train: pick AT MOST ONE 5-min travel anchor attached to a rock-solid cue (e.g., 2-line evening journal right after brushing teeth) — OR take a 100% clean [P] pause and enjoy family guilt-free. Speak your natural hometown accent at home!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Scenario C · The 24-Hour Return Ticket (First Evening Back)</div><div class="lz-nsub">The most dangerous moment is NOT the holiday — it is the first 48 hours back in your room! Pre-write ONE if–then trigger: "Within 24 hours of getting back to Hanoi (Sun 20:00), after unpacking my backpack, I will run 10 min + send a 1-line check-in."</div></div></div>
</div>

<p><strong>(c) Step-by-step: how to pack a 2-minute Pause &amp; Return Ticket before a trip (or on Sick Day 1):</strong></p>
<ol>
  <li><strong>Declare the pause out loud in writing:</strong> Mark <code>[P]</code> on your wall chart (or phone note) and, if you have an Accountability Tier 1 buddy, send a 1-line heads-up (<em>"Down with a fever — pausing [P] until Thu"</em> or <em>"Visiting home Wed–Sun, back on Monday"</em>).</li>
  <li><strong>Choose your Holiday/Sick setting explicitly:</strong>
    <ul>
      <li><em>If sick:</em> 0 minutes required — pure rest until fever/fatigue clears.</li>
      <li><em>If visiting home / holiday:</em> Pick EITHER a clean <code>[P]</code> full break OR <strong>one tiny 5-minute travel anchor</strong> (e.g., 2-line night log after brushing teeth, or 1 relaxed chat with a relative/old friend) — never try to haul a 45-minute desk routine onto a noisy family holiday.</li>
    </ul>
  </li>
  <li><strong>Lock your 24-hour Return Ticket BEFORE you leave:</strong> Set one phone alarm for your first evening back in your dorm/room (e.g., Sunday 20:00) labeled: <code>"10-min Restart — unpack, phone on shelf, open notebook"</code>.</li>
  <li><strong>Clear your desk BEFORE locking your room door:</strong> Leaving a clean desk with your open notebook and pen waiting means walking back into your room feels welcoming instead of chaotic.</li>
</ol>

<p><strong>(d) Filled-in examples — Minh's Sick-Pause Card &amp; Thu's 5-Day Holiday Return Ticket:</strong></p>

<pre><code class="language-text">CARD A — SICK-PAUSE PROTOCOL: MINH (FICTIONAL EXAMPLE | WEEK 5 FEVER)
- Status: Fever 38.4 C on Mon morning -&gt; Health FIRST.
- Action on Day 1 sick:
  1. Mark [P] on Mon-Wed wall chart boxes. Zero study, zero voice practice, sleep &amp; hydrate.
     Safety rule: High or unexplained fever -&gt; see a doctor early, do NOT assume it is just a
     cold/flu. Trouble breathing, confusion/drowsiness, unusual bleeding, severe abdominal pain,
     persistent vomiting, or fainting/prostration -&gt; go to emergency care or call 115 immediately.
  2. Send 1 line to buddy Kien: "Came down with a fever, pausing [P] a couple days to rest and
     get checked. Will text you my restart date once recovered."
- Return Ticket (once recovered): Run 2-3 days at 10-min floor [R] (NOT 45 min!) before
  resuming full schedule.

--------------------------------------------------------------------------------------------

CARD B — 5-DAY HOLIDAY PAUSE &amp; RETURN TICKET: THU (FICTIONAL EXAMPLE | OJT INTERN, WEEKS 5-6)
Priorities: P1 Initiative at OJT + P2 Conversation (1-on-1 starter chats); Buddy: Ha (Tier 1)
Trip: Going home Wed evening -&gt; Sun afternoon (back in Hanoi room by 18:00 Sun).

- Before leaving Tue afternoon:
  1. Desk reset: Clear desk, leave 90-day sheet + pen on top.
  2. Quick OJT handoff message to mentor (P1 Initiative!):
     "Hi Anh Nam, I am on leave Thu-Fri and back Mon 08:30. Ticket #142 PR is pushed and
      passes local tests; remaining edge-case check is noted in the PR comment for Monday."
  3. Quick 1-line note to buddy Ha:
     "Heading home Wed-Sun [P] — enjoy the break! Back on my 24h Return Ticket Sunday 20:00."
- Tiny optional travel anchor at home (max 5 min, zero pressure):
  * Right after brushing teeth at night, write 2 lines in phone notes (1 moment I enjoyed today).
  * Speak my hometown accent warmly with parents — zero pressure to "practice" at home!
- 24-HOUR RETURN TICKET (SET ALARM FOR SUNDAY 20:00):
  "When my Sunday 20:00 alarm rings after I unpack in Hanoi, I will review my Monday 08:30
   OJT task list for 5 min, pick 1 friendly colleague to ask 'How was your holiday?' at Monday
   lunch, and send Ha a 1-line 'Back in Hanoi, ready for Mon!' message."</code></pre>

<p><strong>(e) What if you forgot to pack a Return Ticket and already wasted three days after coming back from home?</strong> No problem — you just landed in Level 3 (a 3+ day slump). Close the gap right now and run the <strong>3-Step Restart Plan</strong> from the previous section tonight or tomorrow morning. Returning late is still returning.</p>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Two opposite pause mistakes: forcing 45 minutes while running a fever, OR letting a 5-day trip home drift into a 2-week hiatus with no return ticket.</strong> Pushing through genuine illness delays recovery and makes you resent your plan; meanwhile, coming back to Hanoi with no pre-set 24-hour trigger lets "one more lazy day" quietly turn into quitting. Respect real rest with <code>[P]</code>, AND always pair every pause with a dated 10-minute Return Ticket.</p>
</div>

<h3>⚓ Revisiting why you started: real anchors instead of hype</h3>
<p><strong>(a) What it is and its evidence level.</strong> In Weeks 3–6, you rarely forget <em>how</em> to run a 25-minute block or send a chat message — you forget <em>why it is worth doing on a rainy Tuesday night when your bed looks warm</em>. Reconnecting with your real "why" is <strong>not</strong> watching loud motivational videos; it is restoring concrete personal value using two research-backed concepts:</p>
<ul>
  <li><strong>Restoring the Value variable in Temporal Motivation Theory (Piers Steel, 2007; Steel &amp; König, 2006 — strong theoretical &amp; meta-analytic foundation):</strong> Recall from <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-2-1-phuong-trinh">Lesson 2.1</a> that <code>Motivation = (Expectancy × Value) / (1 + Impulsiveness × Delay)</code>. Around Week 4, Day 90 still feels far away (high Delay), so abstract goals like "become more disciplined" lose emotional weight (Value drops). Grounding your goal in a vivid, concrete personal reason raises Value back up.</li>
  <li><strong>Mental Contrasting with Implementation Intentions — WOOP (Gabriele Oettingen — moderate evidence, presented qualitatively here):</strong> Research suggests that briefly picturing a concrete <strong>Outcome</strong> you care about (<em>"submitting my backend lab calmly at 20:00 instead of panicking at 23:55"</em>) and immediately contrasting it with today's <strong>Obstacle</strong> + <strong>Plan</strong> is more helpful than only daydreaming about the desired outcome (moderate evidence).</li>
  <li><strong>The specific "3-Line Anchor Card" &amp; "Day-1 vs. Today Contrast Table":</strong> These are <strong>practical tools of this course</strong> designed to make your original reasons visible in 60 seconds right when you feel like quitting.</li>
</ul>

<p><strong>(b) Why real anchors beat motivational videos (everyday analogy).</strong> Motivational hype is like drinking a sugary energy drink on an empty stomach — you feel electric for 20 minutes and crash harder an hour later. Revisiting your Day-1 baseline, listening to your <code>d01_baseline</code> voice clip, and reading the concrete pain you wanted to leave behind is like eating a real bowl of rice: quiet, steady fuel that actually carries you through the evening.</p>

<p><strong>(c) Step-by-step: the 5-minute "Why I Started" Reset (run this whenever you feel like quitting):</strong></p>
<ol>
  <li><strong>Open your Day-1 evidence from <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-0-1-tu-danh-gia">Lesson 0.1</a> and <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-1-thiet-ke">Lesson 9.1</a>:</strong> Look at your frozen Day-1 scores (e.g., <code>28/70</code>), your real Week-0 baseline week, and (if voice is a priority) play 20 seconds of your <code>d01_baseline</code> audio recording.</li>
  <li><strong>Write a plain 3-line Anchor Card (zero slogans!):</strong>
    <ul>
      <li><em>Line 1 — What I was tired of on Day 1:</em> 1 concrete scene you never want to repeat (e.g., <em>"Sitting silent in SWP391 even when I spotted a bug, then regretting it all night"</em>).</li>
      <li><em>Line 2 — What already moved (even slightly) in Weeks 1–4:</em> 1 factual proof you earned so far (e.g., <em>"Zero 23:59 lab crams for 4 weeks; posted 5 clear messages in team chat"</em>).</li>
      <li><em>Line 3 — Who I want to be on Day 90 (concrete scene):</em> 1 ordinary, real scene — not becoming a superhero (e.g., <em>"Walking into OJT interviews calm, passing my retaken course, and speaking up with 2 clear sentences when needed"</em>).</li>
    </ul>
  </li>
  <li><strong>Check whether your "why" actually shifted:</strong> Sometimes in Week 5 you realize a priority truly no longer fits this semester (e.g., you passed the course or switched projects). Updating a priority intentionally during Sunday review is smart adaptation — never failure!</li>
  <li><strong>Tape the 3-Line Anchor Card inside the front cover of your notebook</strong> so you read it in 30 seconds before deciding whether to skip.</li>
</ol>

<p><strong>(d) Filled-in example — Minh's 3-Line Anchor Card &amp; Day-1 vs. Week-5 Proof Check (read Sunday Week 5 before restarting):</strong></p>

<pre><code class="language-text">MY 3-LINE "WHY I STARTED" ANCHOR CARD — MINH (FICTIONAL EXAMPLE | TAPED INSIDE NOTEBOOK COVER)

1. WHAT I WAS GENUINELY TIRED OF ON DAY 1 (REAL PAIN, NOT A SLOGAN):
   - Submitting backend labs at 23:58 with my heart pounding, failing a course I knew I could pass,
     and sitting totally silent in SWP391 meetings even when I saw a real bug on screen.

2. PROOF I ALREADY MOVED IN WEEKS 1-4 (EVEN WITH A 0/12 WEEK 5!):
   - Day-1 Baseline: 3 erratic study nights/wk, 23:59 crams, 1 chat message in 2 weeks.
   - Weeks 1-4 Data: 23/28 active days (6+4+7+6), ZERO 23:59 crams for a full month, and 4/4 on
     Speaking Tier 1 in both Weeks 3 and 4 (ready to step up to v1.1)!
   =&gt; One sick/slump week did NOT erase a month of real evidence.

3. CONCRETE SCENE I WANT AT DAY 90 (ORDINARY &amp; REAL):
   - Pass my retaken backend course cleanly without panic, contribute 1-2 calm spoken sentences
     in team meetings, and walk into OJT interviews speaking steadily without rushing.

[CHECK-IN QUESTION IF STILL STUCK: "If I just run 10 minutes at 19:30 tomorrow, will I regret it?"]
-&gt; Answer: Never. Starting small tomorrow protects everything I already built.</code></pre>

<p><strong>(e) Important safety check — what if your "wall" is not normal fatigue, but persistent low mood or burnout?</strong> Please pause and check honestly: normal Weeks 3–6 dips lift when you rest, shrink the step, or pass exams. If you notice persistent low mood, emptiness, or loss of interest in almost everything for most of the day, nearly every day, for <strong>more than 2 weeks</strong> (NHS guidance) — or ongoing sleep problems and avoidance that disrupt daily classes — do <em>not</em> try to force yourself through a self-help restart alone. Read <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-3-5-khi-nao-can-giup">Lesson 3.5 (When to get real help)</a> calmly, and reach out to your campus Student Affairs / counseling channel, a trusted friend, family, or a doctor/clinic. If you ever have thoughts of harming yourself, seek help <strong>immediately</strong> — in Vietnam call <strong>115</strong> or go to the nearest hospital or medical facility.</p>

<h3>🏫 Real-life scenarios at university and work</h3>

<h4>Scenario 1 (University &amp; dorm): Minh's 7-day gap in Week 5 after a 3-day fever</h4>
<p><strong>Context:</strong> <strong>Minh (fictional example)</strong> finished Weeks 1–4 strongly (including two straight <code>4/4</code> weeks on Speaking Tier 1 in Weeks 3 and 4, unlocking his v1.1 spoken step-up for Week 5 in Lesson 9.2), then came down with a 3-day fever right on Mon–Wed of Week 5. By Thursday his fever was gone, yet he felt sluggish and saw empty boxes on his wall chart. He scrolled YouTube Thursday through Sunday, missed his 19:30 slot four more nights, and by Sunday 20:00 his Week 5 score was <code>0/12</code>. He dreaded texting his Accountability Tier 1 buddy Kien.</p>
<p><strong>What an introverted student usually does:</strong> Feels deeply ashamed of <code>0/12</code>, ghosts Kien at 20:30 (<em>"I'll text next Sunday when I have a good score"</em>), avoids looking at the wall chart on Monday, and quietly abandons the 90-day plan halfway through the semester.</p>
<p><strong>Using Lesson 9.3's 3-Step Restart + Anchor Card:</strong> At 20:05 Sunday, Minh reads his 3-Line Anchor Card (reminding himself he already logged 23/28 active days in Weeks 1–4 with zero 23:59 crams), draws a clean line under Week 5 with <code>[R]</code> in Mon–Wed Week 6, refuses to assign himself any "catch-up debt," and sends a crisp 2-line message to Kien at 20:30:</p>
<div class="callout ok">
  <p><strong>Exact message Minh sends (Accountability Tier 1 — buddy):</strong> <em>"Hey Kien — Week 5 dropped to 0/12 (3-day fever Mon–Wed, then I drifted 4 days). Closing the gap tonight and running my 3-day 10-min restart Mon–Wed at 19:30; back to 45m Thu. See you Sun 20:30!"</em></p>
  <p><em>(Starter option — Accountability Tier 0 Solo: if you do not have a buddy or feel too overwhelmed to text, paste that exact 2-line note into your pinned solo chat/notebook — it still breaks the silence and locks Monday 19:30!)</em></p>
</div>
<p>Kien replies simply: <em>"Glad the fever's gone! Good call on the 10-min ramp — talk Sunday."</em> On Monday 19:30, Minh puts his phone on the shelf, runs just 10 minutes (5m backend + 3m voice + 2m log), ticks <code>[R]</code>, and by Thursday he is smoothly back at 45 minutes.</p>

<h4>Scenario 2 (OJT workplace): Thu's 5-day holiday trip home in Weeks 5–6</h4>
<p><strong>Context:</strong> <strong>Thu (fictional example)</strong> is a Year 4 introverted IT intern on OJT in Hanoi (08:30–17:30; 2 priorities: P1 Initiative + P2 Conversation via 1-on-1 starter chats; buddy Ha). In Week 5 she takes a 5-day holiday trip home to her province (Wed evening → Sun afternoon). She worries that five days away from her office desk will ruin the momentum she worked so hard to build in Weeks 1–4 — AND she feels guilty taking a break.</p>
<p><strong>What an introverted student usually does:</strong> Either drags her laptop home, stresses over tasks at the family table while getting nothing real done, OR leaves without messaging her mentor or buddy, returns to Hanoi exhausted on Sunday night with no return cue, and slips back into silent isolation for the next two weeks of OJT.</p>
<p><strong>Using Lesson 9.3's Planned Pause + 24-Hour Return Ticket:</strong> On Tuesday afternoon before leaving, Thu clears her desk, sends a proactive 3-line handoff to her mentor (which counts as P1 Initiative!), texts buddy Ha a 1-line <code>[P]</code> pause notice, and sets a <strong>Sunday 20:00 Return Ticket alarm</strong>. At home she speaks her hometown accent warmly with her parents and writes just 2 relaxed lines in her phone notes after brushing her teeth. On Sunday 20:00 back in Hanoi, her alarm rings: she reviews her Monday 08:30 task list for 5 minutes and sends Ha 1 line:</p>
<div class="callout ok">
  <p><strong>Exact message Thu sends her mentor Tuesday 16:45 (pre-leave handoff):</strong> <em>"Hi Anh Nam, just confirming I'm on leave Thu–Fri and back Mon 08:30. Ticket #142 PR is pushed with local tests passing; I noted the remaining edge case in the PR comment so I can pick it right up Monday morning."</em></p>
  <p><strong>Exact message Thu sends Ha Sunday 20:10 (Return Ticket fired):</strong> <em>"Back in Hanoi! Ran my 5-min Monday prep just now — tomorrow's P2 micro-step is asking Linh at lunch how her holiday was. Ready for Week 6!"</em></p>
</div>

<h3>💼 At interviews and on the job</h3>
<p>Here is a secret interviewers rarely tell students directly: <strong>senior engineers do not look for candidates who never stumble — they look for candidates who recover cleanly without vanishing.</strong> Every real software team deals with sprint derailments, sick days, shifting exam/release crunches, and low-morale weeks. Knowing how to declare a realistic reduced scope (Exam Mode), communicate an honest pause/handoff before disappearing (Planned Pause), and run a blameless 3-step restart shows maturity far beyond your years.</p>
<p>In behavioral interviews, this skill maps straight to classic questions like: <em>"Tell me about a time a personal goal or project went off track — how did you recover?"</em> (For full frameworks on handling deadlines, mistakes, and telling incident stories cleanly, review <a href="/courses/interview-prep/learn?lessonSlug=pv-3-2-ap-luc">Interview Prep 3.2 — Pressure, deadlines and mistakes</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">Interview Prep 2.3 — Telling failure and incident stories</a>, and <a href="/courses/agile-teamwork/learn?lessonSlug=agl-6-3-bao-cao">Agile Teamwork 6.3 — Progress and risk reporting</a>.)</p>
<div class="callout ok">
  <p><strong>Sample interview structure (calm, factual — replace EVERY detail below with your own real story; never copy fictional details):</strong> <em>"During my 90-day self-study plan while [your real course or project], I hit a rough Week 5 after a three-day fever — I fell behind for a full week and felt tempted to drop the plan. Instead of trying to cram triple hours and burning out, I treated it like a system restart: I logged the pause honestly, notified my study partner in two lines, ran three low-friction 10-minute days to rebuild the daily cue, and returned to my 45-minute routine on Day 4. [Only tell a later follow-up result here if it genuinely happened — e.g., a real class or team project afterward where you flagged a delay early and shrank scope to get back on rhythm.]"</em></p>
</div>

<h3>🎯 Micro-challenge for today</h3>
<p><strong>Build your personal Emergency Restart Card BEFORE you need it (10 minutes, 100% private at your desk — or fire it today if you are currently in a slump!):</strong></p>
<ol>
  <li><strong>Grab one index card or open the top page of your 90-day notebook</strong> right now (at your desk or on your phone notes).</li>
  <li><strong>Write your 3-Step Restart Trigger (4 min):</strong> Fill in one exact sentence: <em>"If I ever miss 3+ days in a row, I will close the gap with zero catch-up debt, run my 10-min floor at [TIME] at [PLACE] for 3 buffer days [R], and send a 1-line restart note to [Buddy / Solo Log]."</em></li>
  <li><strong>Write your 3-Line "Why I Started" Anchor Card (4 min):</strong> Line 1 = 1 real frustration from Day 1; Line 2 = 1 honest piece of progress you have already made (even finishing this lesson counts!); Line 3 = 1 ordinary Day-90 scene you want.</li>
  <li><strong>Tape or pin both cards directly behind your 90-day blueprint (2 min)</strong> so they are literally one page away on a rough Week 4 night.</li>
</ol>
<ul>
  <li><strong>Easier version (4 minutes — for low-energy days):</strong> Write ONLY the 3-Line "Why I Started" Anchor Card in your phone notes and pin it to the top. <strong>Completing this easier version still counts as Done!</strong></li>
  <li><strong>Harder version (15 minutes — if already comfortable):</strong> Also pre-write your <strong>Exam-Mode</strong> shrink rules for your upcoming exam week, AND message your Accountability Tier 1 buddy (or Accountability Tier 0 solo log) one agreement line: <em>"If I ever go quiet for a Sunday, feel free to send 'Hey, 10-min restart tomorrow?' with zero pressure."</em></li>
</ul>
<p><strong>Done when:</strong> You can hold up (or screenshot) your written 3-Step Restart sentence and 3-Line Anchor Card saved right beside your 90-day blueprint.</p>

<h3>📝 Journal prompts</h3>
<p>Spend 2–5 minutes tonight answering these three questions honestly — like a friendly engineer checking logs, with zero self-judgment:</p>
<ol>
  <li>Looking back at past semesters, what usually triggered my biggest slumps around Weeks 3–6 (exams, staying up late, getting sick, going home, or feeling embarrassed after missing 2 days)?</li>
  <li>Which single trap tempts me the most after a missed week — trying to cram triple hours in guilt, OR staying silent and waiting for "next month" — and what 10-minute step will I take instead next time?</li>
  <li><strong>Weekly tracker score (0–10):</strong> Right now, how confident am I that if I slip for 5–7 days next month, I can restart calmly without abandoning my whole 90-day plan (<code>0</code> = I would definitely quit; <code>10</code> = I have a clear 3-step restart plan ready)? Write the number and date so you can compare at Day 90.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <p>Assemble your printable <strong>1-Page Weeks 3–6 Rescue Runbook</strong> on one A4 sheet (or one pinned phone note) so every major disruption in the next two months already has a pre-decided move:</p>
  <ol>
    <li><strong>Box 1 — 3-Step Restart Plan (4 min):</strong> Copy your exact 10-min restart floor (and 5-min emergency micro-floor), your if–then time/place cue, your obstacle coping line, and your 1-line check-in template (Accountability Tier 0 Solo or Tier 1 Buddy).</li>
    <li><strong>Box 2 — Exam-Mode Configuration (5 min):</strong> Check your real university exam / project-demo calendar for the next 8 weeks. Mark probable Exam-Mode dates and write how each of your 2–3 priorities shrinks into <code>[E]</code> mode (merging Priority 1 into active-recall exam prep + protecting your 23:30 sleep cutoff).</li>
    <li><strong>Box 3 — Sick &amp; Holiday Pause + 24-Hour Return Ticket (5 min):</strong> Write your <code>[P]</code> rule for illness (health first, 115 for emergencies, 2–3 buffer days when recovered) AND pre-write your 1 optional 5-min travel anchor + your Sunday-evening 24-Hour Return Ticket alarm wording for your next trip home.</li>
    <li><strong>Box 4 — 3-Line "Why I Started" Anchor (4 min):</strong> Paste your Day-1 frustration, your real progress proof so far, and your ordinary Day-90 scene. Put a reminder at the bottom: <em>"If low mood / loss of interest lasts &gt; 2 weeks nearly every day → open Lesson 3.5 and talk to someone real."</em></li>
  </ol>
  <p><strong>Done when:</strong> All 4 boxes are completely filled out on one single page (paper or pinned digital note), taped or saved right behind your 90-day blueprint, with at least one upcoming exam or holiday window already marked with dates.</p>
</div>

<h3>❓ Quick self-check</h3>
<p>Test your instincts on three realistic Weeks 3–6 situations before reading the answers:</p>

<p><strong>1.</strong> <strong>Khanh (fictional example)</strong> did great in Weeks 1–3 of his 90-day plan, then got food poisoning and missed 6 consecutive days in Week 4. On Sunday night he feels healthy again, sees 6 empty boxes on his wall chart, and decides: <em>"To get back on track, I will study 2.5 hours tomorrow night and skip my buddy check-in tonight until my score looks better."</em> What are the TWO mistakes Khanh is making, and what should he do instead?</p>
<div class="callout ok">
  <p><strong>Answer:</strong> Mistake 1 is <strong>punishment catch-up</strong> (2.5 hours right after illness triggers exhaustion and fresh avoidance within 48 hours). Mistake 2 is <strong>going silent on his check-in</strong> out of shame, which breaks accountability. Instead, Khanh should mark the sick days <code>[P]</code>, close the gap with zero catch-up debt, send a 2-line honest restart message tonight (or post to his Accountability Tier 0 solo log), and run <strong>3 buffer days at his 10-minute floor</strong> before resuming 45 minutes on Day 4.</p>
</div>

<p><strong>2.</strong> <strong>Thao (fictional example)</strong> has final exams (PE + FE) for 10 straight days in Week 5. Her 90-day priorities are: P1 Anti-procrastination (25m/day on a side project) and P2 Speaking up (2 reps/week in class). She thinks: <em>"I have no time for a side project during finals, so I'll just pause my whole 90-day plan for two weeks and start over later."</em> What is a much smarter option?</p>
<div class="callout ok">
  <p><strong>Answer:</strong> Switch intentionally into <strong>Exam Mode (<code>[E]</code>)</strong> with a clear start date and exit date! Instead of abandoning her 90-day system, Thao merges P1's 25-minute block directly into <strong>25 minutes of active-recall exam prep</strong> (past papers / flashcards, phone on shelf, lights out by 23:30), shrinks P2 to <strong>1 Speaking Tier 1 micro-rep</strong> (posting 1 clear exam question in group chat or asking a classmate 1-on-1), takes 1 guilt-free <code>[P]</code> recovery day after her last exam, and resumes her side project smoothly afterward.</p>
</div>

<p><strong>3.</strong> <strong>Tung (fictional example)</strong> goes home for a 5-day holiday in Week 6. While back in his hometown in Central Vietnam, he feels stressed because he skipped his 15-minute Hanoi-accent shadowing and spoke his hometown accent with his parents — then on Sunday night back in Hanoi he has no plan set, scrolls TikTok for three days, and stops checking his tracker. What two rules from this lesson would have protected Tung?</p>
<div class="callout ok">
  <p><strong>Answer:</strong> First, <strong>Planned Pause + Code-Switching Respect</strong>: visiting family is a valid <code>[P]</code> break (or at most a tiny 5-min anchor) and speaking his hometown accent naturally at home is 100% healthy — zero guilt needed! Second, a pre-set <strong>24-Hour Return Ticket</strong>: setting an alarm before leaving for his first evening back in Hanoi (Sunday 20:00) to unpack, run one 10-minute restart block, and log his return prevents a 5-day holiday from silently turning into a quit.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Weeks 3–6 wall</span><span class="v">A practical label for a mid-journey stretch where many learners stall (practical observation, not a lab metric) as novelty fades, semester shocks arrive, and habits may still be forming (Lally et al., 2010: median ~66 days, range 18–254).</span></div>
  <div class="kv"><span class="k">3-step restart plan</span><span class="v">A pre-written recovery sequence after &gt;= 3 missed days: close the gap with zero catch-up debt, run 3 buffer days at the 10-min floor, and send a 1-line return signal.</span></div>
  <div class="kv"><span class="k">Self-forgiveness</span><span class="v">Dropping moral self-punishment after a slip so emotional avoidance stops — linked to less procrastination on later exams (Wohl, Pychyl &amp; Bennett, 2010).</span></div>
  <div class="kv"><span class="k">Exam-mode floor ([E])</span><span class="v">A dated 7–14 day reduced mode that merges Priority 1 into active-recall exam study, shrinks other priorities to 2–3 min micro-reps, and protects sleep.</span></div>
  <div class="kv"><span class="k">Planned pause ([P])</span><span class="v">An intentional, guilt-free pause for genuine illness or family trips home, distinguished cleanly from avoidance and always paired with a return date.</span></div>
  <div class="kv"><span class="k">24-hour return ticket</span><span class="v">A pre-committed implementation intention (time + place + 10-min action) scheduled for your first evening back from travel or illness so momentum resumes cleanly.</span></div>
  <div class="kv"><span class="k">Anchor card (Value reset)</span><span class="v">A 3-line card listing your real Day-1 pain, factual progress earned so far, and ordinary Day-90 scene to restore the Value variable without empty hype.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Slipping in Weeks 3–6 is normal; quitting is the real risk:</strong> Habits take a median of ~66 days (range 18–254, Lally et al., 2010) to become automatic — hitting a rough patch at Week 4 does not erase Weeks 1–3.</li>
  <li><strong>Use the 3-step restart after &gt;= 3 missed days:</strong> Close the gap with zero catch-up debt (self-forgiveness), run 3 buffer days at your 10-minute floor using an exact if–then trigger, and send a crisp 1-line signal (Solo Tier 0 or Buddy Tier 1) before resuming 45 minutes on Day 4.</li>
  <li><strong>Switch into Exam Mode (<code>[E]</code>) instead of quitting during finals:</strong> Merge Priority 1 into 25 minutes of active-recall exam prep, shrink other priorities to 2–3 minute micro-reps, protect your 23:30 sleep cutoff, and set a fixed exit date + 1 recovery day.</li>
  <li><strong>Treat illness and trips home as Planned Pauses (<code>[P]</code>) with a 24-Hour Return Ticket:</strong> Put medical rest first when sick (emergency: 115), enjoy your family and hometown accent warmly when home, and pre-set an alarm for a 10-minute restart on your first evening back.</li>
  <li><strong>Reconnect with real anchors, not hype:</strong> Read your 3-Line Anchor Card and Day-1 evidence when motivation dips — and if persistent low mood or loss of interest lasts more than 2 weeks nearly every day (NHS), step into <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-3-5-khi-nao-can-giup">Lesson 3.5</a> and reach out for real support.</li>
  <li><strong>Next step:</strong> Once your restart system carries you safely past Weeks 3–6 all the way to Week 13, move to <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-4-tong-ket">Lesson 9.4</a> to re-measure all seven areas, compare your Day-1 vs. Day-90 recordings, and design your next 90 days.</li>
</ul>

<a class="link-card" href="https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">NHS — Mental health self-help guides, tools and activities</span><span class="lc-sub">Official public-health self-help resources grounded in CBT for navigating slumps, stress, and knowing when to seek extra support.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Implementation_intention" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Implementation intention (if–then planning, Gollwitzer)</span><span class="lc-sub">Overview of how concrete "if situation X, then action Y" cues automate follow-through — the core mechanism behind the 3-step restart trigger and 24-hour Return Ticket.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Temporal_motivation_theory" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Temporal Motivation Theory (Steel &amp; König)</span><span class="lc-sub">Overview of how Expectancy, Value, Impulsiveness, and Delay interact — clarifying why refreshing personal Value helps you cross Weeks 3–6.</span></span>
</a>
<a class="link-card" href="https://www.nhs.uk/live-well/sleep-and-tiredness/how-to-get-to-sleep/" target="_blank" rel="noopener">
  <span class="lc-ico">😴</span>
  <span class="lc-body"><span class="lc-title">NHS Live Well — How to get to sleep</span><span class="lc-sub">Practical, evidence-based sleep guidance to protect your 7–9 hours during exam weeks and recovery after illness.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.3 · Dự án cuối khoá: 90 ngày thay đổi</span>
<h2>Lên sẵn kế hoạch cho "bức tường" tuần 3–6 để một đợt tụt, mùa thi, cơn ốm hay chuyến về quê chỉ là khoảng nghỉ — không bao giờ là bỏ cuộc</h2>
<p class="lead">Ít ai bỏ kế hoạch 90 ngày ngay ở Ngày 2 — theo quan sát thực hành (không phải số đo phòng thí nghiệm), nhiều người dễ chững lại vào khoảng Tuần 3 đến Tuần 6, ngay lúc cảm giác hào hứng ban đầu đã nguội còn đời thật thì quăng tới kỳ thi giữa kỳ, một trận ốm sốt ba ngày hay chuyến về quê nghỉ lễ. Trong bài này, bạn sẽ dựng trọn bộ <strong>kế hoạch khi tụt và cách khởi động lại</strong>: hiểu vì sao chững nhịp ở đoạn này là chuyện thường gặp, quy trình <strong>tái khởi động 3 bước</strong> sau nhiều ngày đứt mạch, <strong>Chế độ Mùa Thi</strong> tối thiểu, <strong>giao thức tạm dừng có vé khứ hồi</strong> khi bị ốm hay về quê, và cách xem lại lý do thật bạn bắt đầu mà không cần khẩu hiệu sáo rỗng.</p>

<div class="note-ct">
  <p><strong>Vị trí của Bài 9.3 trong Chương 9:</strong> Ở <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-1-thiet-ke">Bài 9.1</a> bạn đã khoá bản thiết kế 90 ngày, đồng hồ 45 phút/ngày (kèm bản sàn ngày mệt 10 phút), rubric tuần 0–4 điểm và nhịp check-in 20h30 Chủ nhật. Ở <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-2-check-in">Bài 9.2</a> bạn đã luyện buổi review Chủ nhật 15 phút cho các tuần bình thường và tuần hơi chệch nhịp. Hôm nay bạn dựng <strong>hệ thống phục hồi cho đợt tụt sâu</strong> — khi bạn đứt mạch 3–14 ngày liền, bước vào mùa thi dày đặc, bị ốm hoặc về quê nghỉ lễ. Vượt qua bức tường này để chạm tới Tuần 13, <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-4-tong-ket">Bài 9.4</a> sẽ dẫn bạn đo lại Ngày 90 và tổng kết hành trình.</p>
</div>

<h3>🧭 Vì sao điều này quan trọng</h3>
<p>Hãy quan sát một kịch bản quen thuộc với nhiều sinh viên IT hướng nội vào tầm Tuần 3–6 của kế hoạch 90 ngày. Tuần 1 và Tuần 2 chạy khá ổn — bạn giữ được khung 45 phút nhiều tối liền, gửi tin nhắn check-in 20h30 Chủ nhật và thấy trong lòng nhẹ nhõm. Rồi một tuần biến cố ập tới. Lịch thi giữa kỳ đụng đúng buổi demo sprint SWP391, hoặc bạn bị một trận sốt ba ngày; thế là bạn bỏ liền ba ngày, rồi năm ngày, rồi bảy ngày. Tới tối Chủ nhật, bảng dán tường có nguyên một hàng ô trống. Ngại quá, bạn im luôn không nhắn tin check-in, sáng thứ Hai không mở sổ nữa, và tự nhủ: <em>"Thấy chưa, mình lúc nào cũng chỉ được một tháng là xìu. Thôi để kỳ sau làm lại."</em></p>
<p>Hãy nhìn thẳng vào thứ thật sự giết chết kế hoạch 90 ngày. Nó <strong>không phải</strong> là trận sốt ba ngày hay tuần thi giữa kỳ. Nó là việc bạn <em>không có sẵn kịch bản khởi động lại</em> cho buổi sáng đầu tiên lộn xộn khi quay về. Không có kế hoạch khi tụt, ba cái giá âm thầm kéo tới rất nhanh:</p>
<ul>
  <li><strong>Khoảng trống 3 ngày lặng lẽ biến thành 3 tháng:</strong> Bạn đợi một "thứ Hai thật đẹp" hay "thi xong hẳn đã" — cái mốc hoàn hảo không bao giờ tới, và toàn bộ đà bạn đã gầy dựng ở Tuần 1–3 tan biến.</li>
  <li><strong>Cảm giác xấu hổ nuôi lớn câu chuyện tệ nhất về bản thân:</strong> Mỗi lần bỏ dở lại đưa cho giọng chỉ trích trong đầu thêm một "bằng chứng" rằng mình thiếu kỷ luật — khiến lần sau bạn càng ngại bắt đầu lại, càng ngại mở lời trên lớp và khi đi OJT.</li>
  <li><strong>Bạn kiệt sức vì cố khởi động lại ở mức 100%:</strong> Lúc gồng mình quay lại, bạn tự phạt bằng một buổi học bù 3 tiếng liền, kiệt lực chỉ sau 48 giờ rồi lại trượt sâu hơn.</li>
</ul>
<p>Hãy liên tưởng kế hoạch 90 ngày giống một máy chủ backend chạy thật. Không kỹ sư nào hứa "máy chủ này sẽ không bao giờ sập" — thay vào đó, họ viết sẵn một bản <strong>runbook (sổ tay xử lý sự cố)</strong> rõ ràng để khi máy sập hay lượng truy cập tăng vọt, việc phục hồi chỉ mất vài phút chứ không mất cả tuần. Học xong bài này, bạn sẽ có sẵn <strong>Tờ Cứu Hộ 1 Trang cho Tuần 3–6</strong> kẹp ngay sau bản kế hoạch 90 ngày để một tuần chao đảo không bao giờ kết thúc hành trình của bạn.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Không có kế hoạch tụt · 1</span><span class="lz-t">Gặp cú sốc Tuần 3–6</span><span class="lz-d">Thi giữa kỳ, cơn sốt 3 ngày hay về quê làm lịch hằng ngày bị cắt đứt 5–7 ngày liên tiếp.</span></div>
  <div class="lz-step"><span class="lz-k">Không có kế hoạch tụt · 2</span><span class="lz-t">Xấu hổ &amp; im lặng rút lui</span><span class="lz-d">"Đứt chuỗi rồi, hỏng hết rồi" → bỏ check-in Chủ nhật → né luôn cuốn sổ → bỏ hẳn kế hoạch 90 ngày.</span></div>
  <div class="lz-step"><span class="lz-k">Có Bài 9.3 · 1</span><span class="lz-t">Chuyển chế độ hoặc ghi [P]</span><span class="lz-d">Bật Chế độ Mùa Thi khi thi dày, hoặc ghi [P] (tạm dừng hợp lệ) khi ốm/về quê kèm ngày quay lại.</span></div>
  <div class="lz-step"><span class="lz-k">Có Bài 9.3 · 2</span><span class="lz-t">Chạy tái khởi động 3 bước</span><span class="lz-d">Cắt tội lỗi, chạy 3 ngày đệm ở bản sàn 10 phút, gửi 1 dòng "đang quay lại", mở lại 45 phút ở Ngày 4.</span></div>
</div>

<h3>🧱 Vì sao Tuần 3–6 có "bức tường": tụt là bình thường, bỏ hẳn mới là vấn đề</h3>
<p><strong>(a) Nó là gì và mức độ bằng chứng.</strong> <strong>Bức tường Tuần 3–6 (Weeks 3–6 wall)</strong> là cách gọi thực hành cho đoạn giữa mà nhiều người dễ chững nhịp: cảm giác hưng phấn lúc mới bắt đầu đã nguội, bài tập/kỳ thi ở trường bắt đầu dồn lên, trong khi thói quen mới vẫn chưa đủ tự động — nên chỉ cần một biến cố nhỏ là mạch dễ bị đứt nhiều ngày (lưu ý: đây là <strong>quan sát thực hành, không phải số đo nghiên cứu</strong>; không nghiên cứu nào trong bài đo riêng "bức tường Tuần 3–6"). Tuy vậy, một số nghiên cứu liên quan giúp giải thích vì sao đoạn chững này thường gặp và <em>không</em> phải lỗi tính cách của bạn:</p>
<ul>
  <li><strong>Thói quen cần lâu hơn 21 ngày rất nhiều để tự động hoá (Lally và cộng sự, 2010 — <em>European Journal of Social Psychology</em>, 96 người — mức bằng chứng: vừa):</strong> Thời gian trung vị để một hành vi hằng ngày trở thành tự động là khoảng <strong>66 ngày</strong> (dao động rất rộng từ <strong>18 đến 254 ngày</strong>). Điểm cực quan trọng: bỏ lỡ <em>một</em> lần không làm hỏng đáng kể quá trình hình thành thói quen. Vì trung vị nằm quanh 66 ngày (dù từng cá nhân dao động rất rộng), nhiều người ở khoảng Ngày 15–42 (Tuần 3–6) vẫn cần nỗ lực có ý thức trong khi cảm giác mới mẻ đã giảm.</li>
  <li><strong>Lối nghĩ "tất cả hoặc không" sau khi đứt mạch (khung CBT — liệu pháp nhận thức hành vi, Aaron Beck thập niên 1960; tài liệu tự trợ giúp của NHS — bằng chứng mạnh cho CBT lâm sàng, ứng dụng thực hành ở đây):</strong> Khi lỡ vài ngày liên tiếp, đầu óc dễ tự động kết án: <em>"Không giữ được chuỗi sạch thì coi như hỏng sạch."</em> Thực tế, 20 ngày có hành động trong 27 ngày vẫn tốt hơn nhiều so với dừng hẳn ở Ngày 20.</li>
  <li><strong>Tự trách kéo theo né tránh; tự tha thứ giúp quay lại (Sirois &amp; Pychyl, 2013 — mức bằng chứng: vừa–mạnh; Wohl, Pychyl &amp; Bennett, 2010 — mức bằng chứng: vừa):</strong> Vì trì hoãn là cách sửa tâm trạng ngắn hạn để thoát cảm giác khó chịu, càng dằn vặt vì một tuần bỏ dở, cuốn sổ của bạn càng gắn với cảm giác đau rát — nên bạn càng né mở nó ra. Nghiên cứu của Wohl và cộng sự cho thấy sinh viên tự tha thứ nhiều hơn cho lần trì hoãn trước kỳ thi giữa kỳ thì <em>ít trì hoãn hơn</em> ở kỳ thi sau.</li>
  <li><strong>Quy tắc "không bỏ hai lần liền" (<em>never miss twice</em> — James Clear, <em>Atomic Habits</em>, 2018 — lời khuyên thực hành, không phải kết quả thí nghiệm):</strong> Rất tốt để chặn cú trượt 1 ngày (<a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-1-5-he-thong-ngay">Bài 1.5</a>); còn khi đời thật buộc bạn bỏ từ 3 ngày trở lên, bạn chuyển từ "không bỏ hai lần liền" sang một kế hoạch tái khởi động có chủ đích.</li>
</ul>

<p><strong>(b) Vì sao Tuần 3–6 thấy nặng hơn Tuần 1 (liên tưởng đời thường).</strong> Hãy tưởng tượng bạn đang đi qua một con suối rộng trên các phiến đá. Ba phiến đá đầu tiên gần bờ vừa vui vừa mới lạ. Tới giữa suối — đúng Tuần 3 đến Tuần 6 — chân bắt đầu mỏi, bờ bên kia (Ngày 90) nhìn vẫn còn xa, rồi một đợt nước tạt làm ướt một chiếc giày. Chẳng ai tỉnh táo lại quay đầu lội ngược về bờ cũ chỉ vì trượt ướt một chiếc giày! Bạn lấy lại thăng bằng trên phiến đá kế tiếp rồi đi tiếp sang bờ bên kia.</p>

<table>
  <thead>
    <tr>
      <th>Mức độ tụt</th>
      <th>Nhìn thấy gì trên bảng dán tường</th>
      <th>Công cụ cần dùng (đúng liều)</th>
      <th>Điều KHÔNG nên làm</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Cấp 1 · Lỡ 1 ngày lẻ</strong></td>
      <td>1 ô trống <code>[-]</code> sau một tối làm lab muộn hoặc ngủ kém.</td>
      <td>Dùng quy tắc <strong>"không bỏ hai lần liền"</strong> (<a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-1-5-he-thong-ngay">Bài 1.5</a>): hôm sau chạy bản sàn 10 phút (hoặc cứu nguy 5 phút).</td>
      <td>Không cày bù gấp đôi giờ ngày hôm sau để "trả nợ".</td>
    </tr>
    <tr>
      <td><strong>Cấp 2 · Tuần bận chệch nhịp</strong></td>
      <td>Điểm tuần rơi xuống <code>5–7/12</code> (hoặc <code>3–5/8</code>), lỡ rải rác 2–3 ngày.</td>
      <td>Dùng <strong>buổi check-in Chủ nhật 15 phút</strong> (<a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-2-check-in">Bài 9.2</a>): đọc số liệu, gắn 1 nhãn lỗi, sáng thứ Hai chạy tiếp.</td>
      <td>Không trốn check-in Chủ nhật hay xé toàn bộ bản kế hoạch đi viết lại.</td>
    </tr>
    <tr>
      <td><strong>Cấp 3 · Đứt mạch sâu (&gt;= 3 ngày trượt liên tiếp)</strong></td>
      <td>3–14 ngày trống liên tục (ốm, thi, về quê hoặc vòng xoáy né tránh); điểm <code>0–2/12</code>.</td>
      <td>Kích hoạt <strong>Kế hoạch tái khởi động 3 bước</strong> trong bài này (3 ngày đệm bản sàn 10 phút + 1 dòng báo quay lại).</td>
      <td>Không tuyên bố kế hoạch 90 ngày "chết rồi" hay hẹn "mùng 1 tháng sau làm lại".</td>
    </tr>
  </tbody>
</table>

<p><strong>(c) Cách làm từng bước — chẩn đoán điềm tĩnh trong 60 giây khi phát hiện mình đang tụt:</strong></p>
<ol>
  <li><strong>Đếm chính xác số ngày bị đứt mạch</strong> trên bảng dán tường (vd: <em>"7 ngày liên tiếp chưa làm"</em>) — gọi đúng con số trung tính, bỏ sạch tính từ kiểu "thảm hại" hay "hỏng bét".</li>
  <li><strong>Tách cú sốc bên ngoài khỏi độ trượt hệ thống:</strong> Khoảng trống bắt đầu từ biến cố thật (sốt, tuần thi, về quê) hay từ việc trôi dần (điện thoại, rubric quá nặng)? Rất hay gặp cả hai nối tiếp nhau: cơn sốt 3 ngày mở đầu khoảng trống, rồi cảm giác ngại mở sổ kéo dài thêm 4 ngày nữa.</li>
  <li><strong>Chọn đúng cấp ứng phó trong bảng trên:</strong> Nếu đã trượt <code>&gt;= 3</code> ngày liên tiếp (ngưỡng thực hành gợi ý của khoá — tự chỉnh theo nhịp của bạn), dừng ngay ý định "nhảy vọt về 45 phút tối nay" và chuyển thẳng sang Kế hoạch tái khởi động 3 bước bên dưới.</li>
</ol>

<p><strong>(d) Ví dụ mẫu đã điền — Bảng tường Tuần 5 &amp; Thẻ Chẩn Đoán 60 Giây của Minh:</strong> Gặp lại <strong>Minh (ví dụ hư cấu)</strong> từ Bài 9.1 và 9.2 (SV IT năm 3, đồ án SWP391 + học lại môn backend; rubric tối đa 12 điểm, vùng Đạt <code>&gt;= 9/12</code>; lịch chuẩn 45 phút/ngày, bản sàn ngày mệt 10 phút = 5p UT1 + 3p giọng + 2p nhật ký; bạn đồng hành Kiên lúc 20h30 Chủ nhật). Sau khi hoàn thành Tuần 1–4 rất vững (gồm hai tuần liền đạt <code>4/4</code> Bậc nói 1 ở Tuần 3 và Tuần 4, sẵn sàng nâng bậc v1.1 từ Tuần 5 ở Bài 9.2), ngay đầu Tuần 5 Minh bị sốt 3 ngày — rồi ngại quá nên né luôn cuốn sổ thêm 4 ngày nữa:</p>

<pre><code class="language-text">THẺ CHẨN ĐOÁN ĐỢT TỤT — MINH (VÍ DỤ HƯ CẤU | TỐI CHỦ NHẬT, HẾT TUẦN 5)
Ký hiệu bảng tường: [X] Đủ 45p | [o] Sàn 10p | [E] Mùa Thi | [P] Tạm dừng hợp lệ | [-] Trượt | [R] Tái khởi động 10p

Tuần 1: [X] [X] [o] [X] [X] [-] [X]  -&gt; Điểm:  9/12 (5 đủ + 1 sàn T4 = 6 ngày; khớp Bài 9.1)
Tuần 2: [X] [-] [o] [X] [-] [o] [-]  -&gt; Điểm:  7/12 (4 ngày; vướng bài kiểm tra — Bài 9.2)
Tuần 3: [X] [X] [X] [o] [X] [X] [o]  -&gt; Điểm: 10/12 (7 ngày; UT2 Bậc nói 1 đạt 4/4)
Tuần 4: [X] [X] [o] [X] [X] [o] [-]  -&gt; Điểm: 10/12 (6 ngày; UT2 đạt 4/4 tiếp -&gt; mở nâng bậc v1.1 từ T5!)
Tuần 5: [P] [P] [P] [-] [-] [-] [-]  -&gt; Điểm:  0/12 (Sốt 3 ngày T2-T4, rồi né tránh 4 ngày T5-CN!)

CHẨN ĐOÁN TRUNG TÍNH 60 GIÂY:
- Tổng ngày có hành động trước cú tụt: 23 trên 28 ngày ở Tuần 1-4 (6+4+7+6 — tiến bộ đó KHÔNG hề biến mất!).
- Chuỗi nguyên nhân: Cú sốc bên ngoài (sốt 3 ngày T2-T4, hợp lệ [P]) -&gt; rồi xấu hổ và lướt điện thoại
                     T5-CN ("đứt cả tuần rồi, thôi đợi sang tuần tính").
- Cấp độ tụt:        Cấp 3 (&gt;= 3 ngày trượt liên tiếp).
- Nước đi tiếp theo: KHÔNG cày bù 3 tiếng tối nay. Kích hoạt Tái khởi động 3 bước từ 19h30 Thứ Hai.</code></pre>

<p><strong>(e) Nếu bạn đã bỏ dở hẳn HAI hoặc BA TUẦN LIỀN, không chỉ 7 ngày thì sao?</strong> Quy tắc vẫn y nguyên — những gì bạn đã luyện trước đó không bị xoá về 0, và bạn <em>không</em> cần quay lại Ngày 1 học lại cả khoá! Chỉ cần kẻ một đường ngang sạch sẽ qua các tuần trống, ghi <code>[ĐỨT MẠCH — TÁI KHỞI ĐỘNG]</code>, giữ mạch đếm 90 ngày đi tiếp (hoặc tự cộng thêm 2 tuần vào ngày kết thúc nếu muốn) rồi chạy Kế hoạch tái khởi động 3 bước vào ngày mai.</p>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — "Học bù để chuộc lỗi" (cố cày 3 tiếng tối thứ Hai cho bõ tuần đã bỏ) HOẶC đợi "mùng 1 tháng sau mới bắt đầu lại".</strong> Hai kiểu phản ứng này nhìn có vẻ trái ngược nhưng cùng giết chết đà tiến. Học bù kiểu tự phạt biến việc quay lại thành cực hình khiến bạn lại né tiếp sau 48 giờ; còn đợi một ngày tròn trịa trên lịch ("đầu tháng", "kỳ sau") chỉ là trì hoãn mặc áo lịch sự. Việc DUY NHẤT của bạn sau một đợt tụt là làm cho <em>bước kế tiếp ngay trước mắt</em> đủ nhỏ để bạn làm thật trong vòng 24 giờ tới.</p>
</div>

<h3>🔄 Kế hoạch tái khởi động 3 bước sau khi đứt mạch nhiều ngày</h3>
<p><strong>(a) Nó là gì và mức độ bằng chứng.</strong> <strong>Kế hoạch tái khởi động 3 bước (3-step restart plan)</strong> là một quy trình phục hồi ngắn, viết sẵn từ trước dành riêng cho lúc bạn đã trượt <code>&gt;= 3</code> ngày liên tiếp, giúp quay lại guồng mà không bị cảm giác tội lỗi hay kiệt sức cản đường. Ba mảnh ghép của nó dựa trên những nguồn bằng chứng tách biệt rõ ràng:</p>
<ul>
  <li><strong>Bước 1 — Khép lại khoảng trống bằng sự tự tha thứ (<em>self-forgiveness</em> — Wohl, Pychyl &amp; Bennett, 2010 — mức bằng chứng: vừa):</strong> Buông việc tự trừng phạt bản thân vì những ngày đã lỡ giúp hạ cảm giác né tránh để bạn dám quay lại làm việc.</li>
  <li><strong>Bước 2 — Thu nhỏ ma sát &amp; cài sẵn kích hoạt giờ quay lại:</strong> Hạ 3 ngày đầu quay lại xuống đúng <strong>bản sàn 10 phút</strong> (hoặc <strong>bản siêu nhỏ 5 phút</strong>) áp dụng mô hình hành vi <strong><code>B = MAP</code> của BJ Fogg</strong> (Đại học Stanford, <em>Tiny Habits</em>, 2019/2020 — <strong>mô hình thực hành</strong>: tăng Khả năng/độ dễ lên sát mức không tốn sức). Viết rõ giờ và nơi của buổi quay lại đầu tiên dùng <strong>kế hoạch nếu–thì (<em>implementation intentions</em> — Gollwitzer, 1999; Gollwitzer &amp; Sheeran, 2006</strong> — 94 phép thử độc lập, <em>d</em> ≈ 0,65 — <strong>bằng chứng mạnh</strong>). Viết thêm câu ứng phó khi ngại lúc quay lại (<em>"Nếu thấy xấu hổ khi mở sổ thì tôi chỉ bấm đồng hồ 5 phút thôi"</em>) dùng <strong>kế hoạch ứng phó chướng ngại (<em>coping planning</em> — Sniehotta, Scholz &amp; Schwarzer, 2005</strong> — nhánh nghiên cứu riêng, chủ yếu đo ở hành vi sức khoẻ — dùng ở đây như <strong>lời khuyên thực hành</strong>).</li>
  <li><strong>Bước 3 — Gửi 1 dòng tín hiệu "Đang quay lại":</strong> Vận dụng nguyên lý nhịp hạn chia đều có yếu tố bên ngoài (<strong>Ariely &amp; Wertenbroch, 2002</strong> — <strong>bằng chứng vừa</strong>; việc nhắn cho bạn đồng hành hay tự dán vào mục tự lưu là <strong>ứng dụng thực hành</strong>).</li>
  <li><strong>Các con số cụ thể ("&gt;= 3 ngày trượt", "3 ngày đệm 10 phút", "mở lại 45 phút ở Ngày 4"):</strong> Đây là <strong>gợi ý thực hành khởi đầu của khoá (tự chỉnh sau 1–2 tuần)</strong> — không phải hằng số thí nghiệm.</li>
</ul>

<p><strong>(b) Vì sao 3 ngày chạy số nhỏ thắng việc nhảy thẳng về 100% (liên tưởng đời thường).</strong> Hãy hình dung chiếc xe máy để ngoài mưa lạnh cả tuần chưa nổ máy. Chẳng ai vừa bật chìa khoá đã kéo hết ga 80 km/h ngay giây đầu tiên — bạn nổ máy để nổ cầm chừng số nhỏ vài phút cho nóng máy, thử phanh nhẹ rồi <em>mới</em> tăng tốc. Ba ngày đệm ở bản sàn 10 phút làm ấm lại đúng các tín hiệu quen thuộc (bàn học, đồng hồ bấm giờ, điện thoại đặt lên kệ) mà không gây cảm giác sợ hãi — để đến Ngày 4, quay lại 45 phút diễn ra trơn tru tự nhiên.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Bước 1 · Khép sổ &amp; Tha thứ (2 phút)</span><span class="lz-v">Kẻ một đường dứt khoát sau các ngày trống, ghi "[R] Tái khởi động — không nợ học bù", và ghi 1 câu sự thật về nguyên nhân tạm đứt. Không mắng mình, không cộng dồn giờ cũ.</span></div>
  <div class="lz-layer"><span class="lz-k">Bước 2 · 3 ngày đệm bản sàn 10 phút</span><span class="lz-v">Trong 3 ngày đầu quay lại, CHỈ chạy bản sàn ngày mệt 10 phút (hoặc cứu nguy 5 phút ở Ngày 1) theo đúng câu nếu–thì (giờ + nơi). Đánh dấu [R] trên bảng tường và dừng khi hết giờ.</span></div>
  <div class="lz-layer"><span class="lz-k">Bước 3 · Gửi 1 dòng &amp; Mở lại 45p Ngày 4</span><span class="lz-v">Gửi 1 dòng "Đang quay lại" (Bậc đồng hành 1 Bạn đồng hành HOẶC Bậc đồng hành 0 Tự lưu) — không thanh minh dài dòng. Sang Ngày 4, chạy lại đồng hồ 45 phút chuẩn (hoặc giữ 10–25p nếu sức còn yếu).</span></div>
</div>

<p><strong>(c) Cách làm từng bước để kích hoạt tái khởi động trong vòng 24 giờ sau khi nhận ra mình đã tụt:</strong></p>
<ol>
  <li><strong>Chốt ngay "Ngày Quay Lại" (hôm nay hoặc ngày mai — không hẹn thứ Hai tuần sau):</strong> Kẻ một vạch ngang gọn gàng sau chuỗi ô trống trên bảng tường và viết sẵn ký hiệu <code>[R]</code> vào ba ô kế tiếp. Nói rõ với mình: <em>"Mấy ngày lỡ kia đã đóng sổ. Tôi không nợ bất kỳ giờ học bù nào."</em></li>
  <li><strong>Viết ĐÚNG MỘT câu kích hoạt nếu–thì + MỘT câu ứng phó chướng ngại cho Ngày 1 quay lại:</strong> Ví dụ: <em>"Lúc 19h30 ngày mai tại bàn học, tôi sẽ đặt điện thoại lên kệ sạc và chạy đúng bản sàn 10 phút (5p lab backend + 3p giọng + 2p nhật ký)."</em> Câu ứng phó: <em>"Nếu thấy chán vì 10 phút có vẻ ít quá, tôi sẽ tự nhắc Ngày 1 chỉ để làm nóng máy."</em></li>
  <li><strong>Gửi tín hiệu ngắn gọn, trung thực nhất có thể (chọn đúng bậc hợp mức ngại của bạn):</strong>
    <ul>
      <li><strong>Bậc đồng hành 0 (Tự check-in — bước đầu cho ngày rất ngại):</strong> Dán 1 dòng vào mục tin nhắn tự lưu / sổ riêng: <em>"Tuần 5 đứt mạch (ốm sốt + tụt nhịp). Khởi động lại 19h30 Thứ Hai với 3 ngày đệm 10 phút."</em></li>
      <li><strong>Bậc đồng hành 1 (Bạn đồng hành):</strong> Nhắn gọn 2 dòng không giải trình dài — bạn đồng hành luôn tôn trọng sự thẳng thắn hơn là biến mất im lặng.</li>
    </ul>
  </li>
  <li><strong>Giữ trần nhẹ trong đủ 3 ngày đệm:</strong> Kể cả nếu Ngày 1 bỗng thấy có hứng, vẫn giữ nhẹ (tối đa 10–20 phút) để chắc chắn Ngày 2 và Ngày 3 cũng diễn ra trơn tru. Đến Ngày 4 hãy về lại khung 45 phút/ngày (và nhớ: nếu mảng Dám nói thấy "nguội tay" sau một tuần nghỉ, cứ hạ êm về <strong>Bậc nói 1</strong> — viết câu hỏi ra giấy, hỏi bạn ngồi cạnh 1–1, hoặc nhắn trong nhóm chat — ở tuần đầu quay lại!).</li>
</ol>

<p><strong>(d) Ví dụ mẫu đã điền — Thẻ Tái Khởi Động 3 Bước của Minh (Tối Chủ nhật, hết Tuần 5):</strong></p>

<pre><code class="language-text">THẺ TÁI KHỞI ĐỘNG 3 BƯỚC — MINH (VÍ DỤ HƯ CẤU | QUAY LẠI TUẦN 6 SAU 7 NGÀY ĐỨT MẠCH)

[BƯỚC 1 — KHÉP KHOẢNG TRỐNG &amp; CẮT TỘI LỖI (2 PHÚT)]
- Khoảng trống đã đóng sổ: T2-CN Tuần 5 (3 ngày sốt [P] + 4 ngày né tránh [-]). Điểm ghi thật: 0/12.
- Quy tắc không nợ cũ: Tôi KHÔNG nợ 7 buổi đã lỡ. Mục tiêu duy nhất lúc này là 3 ngày đệm [R] T2-T4.

[BƯỚC 2 — 3 NGÀY ĐỆM BẢN SÀN 10 PHÚT (THỨ 2 - THỨ 4 TUẦN 6)]
- Câu kích hoạt nếu-thì (implementation intention):
  "Lúc 19h30 Thứ Hai, Thứ Ba, Thứ Tư tại bàn học, ngay sau khi ăn tối xong, tôi sẽ đặt điện thoại
   lên kệ sạc và chạy đúng bản sàn 10 phút: 5p mở lab backend &amp; viết 3 dòng + 3p luyện giọng cầu thang
   + 2p nhật ký tối."
- Câu ứng phó chướng ngại (coping planning):
  "NẾU thấy xấu hổ khi nhìn 4 ô trống trên bảng tường, tôi sẽ dán thẻ này ngay cạnh Tuần 6 và bấm
   đồng hồ 5 phút trước khi nghĩ gì thêm."
- Hạ nhịp an toàn cho UT2 (Dám nói, Tuần 6): Tạm lùi vài ngày trước khi vào bậc nói thành tiếng v1.1
  của Bài 9.2 — bắt đầu lại ở Bậc nói 1 (nhắn 1 ý rõ trong nhóm chat SWP391 Thứ Tư + viết sẵn 1 câu
  hỏi ra giấy) rồi mới bật mic nói vào chiều Thứ Sáu.

[BƯỚC 3 — GỬI TÍN HIỆU 1-2 DÒNG (20H30 CHỦ NHẬT — KHÔNG THANH MINH DÀI DÒNG)]
- Bậc đồng hành 1 (gửi bạn Kiên):
  "Kiên ơi — Tuần 5 mình tụt xuống 0/12 (sốt 3 ngày rồi trôi luôn 4 ngày). Tối nay mình đóng sổ
   tuần cũ, chạy 3 ngày đệm 10p lúc 19h30 T2-T4; Thứ Năm về lại 45p. Hẹn check-in 20h30 Chủ nhật nhé!"
- Bậc đồng hành 0 (bản tự lưu nếu hôm đó quá ngại nhắn):
  "[Tự check-in CN 20h30] Tuần 5 = 0/12 (ốm sốt + trượt). Tái khởi động 19h30 T2 với 3 ngày đệm [R]."</code></pre>

<p><strong>(e) Nếu lỡ trượt luôn cả Ngày 1 tái khởi động thì sao?</strong> Đừng hoảng! Thu nhỏ Ngày 1 từ 10 phút xuống đúng <strong>bản siêu nhỏ 5 phút</strong> (3 phút UT1 + 2 phút nhật ký) và dời mốc kích hoạt sang một khe sớm hơn, yên tĩnh hơn ngày mai (ví dụ: ngồi lại thư viện trường 10 phút ngay sau tiết sáng trước khi về phòng trọ). Kế hoạch tái khởi động có thể bấm lại lần hai — nó không bao giờ "hết hạn".</p>

<h3>📚 Phiên bản tối thiểu khi bận thi: "Chế độ Mùa Thi" không phá hỏng mạch 90 ngày</h3>
<p><strong>(a) Nó là gì và mức độ bằng chứng.</strong> Khi bước vào cao điểm thi giữa kỳ, thi thực hành (PE), thi cuối kỳ (FE) hay tuần đóng băng mã nguồn đồ án, việc tự ép mình giữ thêm 45 phút riêng rẽ mỗi tối ngoài giờ ôn thi chỉ dẫn tới hai kết cục: bỏ hẳn kế hoạch 90 ngày hoặc thức tới 3 giờ sáng. <strong>Chế độ Mùa Thi (Exam-Mode floor — ký hiệu <code>[E]</code>)</strong> là cấu hình tạm thời kéo dài 7–14 ngày giúp bạn <strong>gộp thẳng việc ôn thi vào Ưu tiên 1</strong>, thu gọn các ưu tiên còn lại xuống phiên bản 2–3 phút siêu nhẹ, và khoá cứng giấc ngủ:</p>
<ul>
  <li><strong>Giấc ngủ bảo vệ cả điểm thi lẫn tự kiểm soát (NHS — "How to get to sleep"):</strong> Người lớn thường cần khoảng <strong>7–9 tiếng ngủ</strong>; cắt giấc ngủ làm giảm rõ rệt sự tập trung và tâm trạng đúng lúc bạn cần đầu óc tỉnh táo nhất.</li>
  <li><strong>Tự kiểm tra và lặp lại ngắt quãng thắng việc đọc lại nhồi nhét (Roediger &amp; Karpicke, 2006 — hiệu ứng tự kiểm tra <em>testing effect</em>; Cepeda và cộng sự, 2006 — lặp lại ngắt quãng <em>spacing</em> — bằng chứng mạnh):</strong> Gộp khung 25 phút của Ưu tiên 1 thành 25 phút tự giải đề/thẻ ghi nhớ có bấm giờ giúp bạn vừa tăng điểm thi vừa giữ nguyên thói quen chống trì hoãn.</li>
  <li><strong>Trì hoãn gắn với căng thẳng, ốm nhiều hơn cuối kỳ và điểm thấp hơn (Tice &amp; Baumeister, 1997 — mức bằng chứng: vừa, nghiên cứu tương quan):</strong> Sinh viên hay trì hoãn ít căng thẳng hơn đầu kỳ, nhưng căng thẳng và ốm nhiều hơn cuối kỳ, điểm thấp hơn (tương quan). Giữ nhịp ôn đều bằng Chế độ Mùa Thi giúp tránh dồn mọi việc vào những ngày sát nút. (Ghi chú thận trọng: mùa thi mệt mỏi khiến nhiều bạn tự nhiên dễ bị hút vào việc ít tốn sức — ta nói như trải nghiệm đời thường thay vì khẳng định "ý chí là cơ bắp bị cạn" vì lý thuyết <em>ego depletion / decision fatigue</em> của Baumeister và cộng sự 1998 vs. Hagger và cộng sự 2016 hiện vẫn còn tranh luận.)</li>
  <li><strong>Các mốc cụ thể của Chế độ Mùa Thi (25p ôn thi gộp UT1 + 2–3p mảng phụ + 2p nhật ký, tối đa 14 ngày):</strong> Ghi rõ đây là <strong>gợi ý thực hành khởi đầu của khoá (tự chỉnh theo lịch thi của bạn)</strong>. <strong>Lưu ý rõ:</strong> 25 phút là phần tính vào kế hoạch 90 ngày; giờ ôn thi còn lại theo lịch học của bạn, vẫn giữ giấc ngủ.</li>
</ul>

<p><strong>(b) Vì sao "Chế độ Mùa Thi" thắng việc "tạm nghỉ hết đợi thi xong" (liên tưởng đời thường).</strong> Hãy nghĩ tới điện thoại khi pin xuống 20% và bật <strong>Chế độ Nguồn Điện Thấp (Low Power Mode)</strong>. Máy giảm độ sáng và tạm dừng tải nền nặng, nhưng máy <em>không tắt nguồn</em> — cuộc gọi và báo thức vẫn chạy êm. Chế độ Mùa Thi giữ nguyên bản sắc 90 ngày ("mình vẫn là người xuất hiện đều đặn, kể cả trong mùa thi") trong khi dành gần trọn quỹ thời gian học hằng ngày cho kỳ thi (25 phút là phần tính vào kế hoạch 90 ngày; giờ ôn thi còn lại theo lịch học của bạn, vẫn giữ giấc ngủ).</p>

<h4>Bảng chuyển đổi 5 nhóm ưu tiên sang Chế độ Mùa Thi (gợi ý thực hành — tự chỉnh theo lịch thi)</h4>
<table>
  <thead>
    <tr>
      <th>Nhóm ưu tiên</th>
      <th>Lịch chuẩn 45 phút/ngày</th>
      <th>Phiên bản tối thiểu Chế độ Mùa Thi (<code>[E]</code>)</th>
      <th>Có tính Đạt <code>3/4</code> trong tuần thi không?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Kỷ luật / Chống trì hoãn</strong></td>
      <td>Khối 25 phút môn học lại / đồ án + không chạy nước rút sát hạn.</td>
      <td><strong>Gộp thẳng vào ôn thi:</strong> 25 phút tự kiểm tra bấm giờ (giải đề cũ / viết lại từ trí nhớ, điện thoại đặt kệ) + ngủ trước 23h30.</td>
      <td>Có — đạt &gt;= 5 ngày <code>[E]</code> tự kiểm tra + tắt đèn trước 23h30 = <code>3/4</code>!</td>
    </tr>
    <tr>
      <td><strong>Dám nói (có bậc nhỏ cho người ngại)</strong></td>
      <td>2 lượt nói hoặc Bậc nói 1 mỗi tuần trên lớp / họp SWP391.</td>
      <td><strong>Lượt siêu nhỏ Bậc nói 1:</strong> nhắn 1 câu hỏi rõ về đề cương trong nhóm lớp/nhóm đồ án HOẶC hỏi 1 câu 1–1 với bạn ngồi cạnh sau buổi ôn tập.</td>
      <td>Có — 1 lượt thật trong tuần thi giữ cơ bắp dám nói không nguội = <code>3/4</code>.</td>
    </tr>
    <tr>
      <td><strong>Trò chuyện &amp; kết bạn</strong></td>
      <td>2–3 cuộc trò chuyện hoặc 1 buổi CLB / nhóm học mỗi tuần.</td>
      <td>1 tin nhắn hỏi thăm ngắn 3 phút hoặc 1 bữa cơm/ly nước nhanh cùng 1 bạn học chung (không cần đi chơi dài).</td>
      <td>Có — giữ sợi dây kết nối nhẹ tránh rơi vào cô lập = <code>3/4</code>.</td>
    </tr>
    <tr>
      <td><strong>Giọng Hà Nội rõ ràng (Chương 8)</strong></td>
      <td>3 buổi × 15 phút shadowing + 3 câu giao tiếp thật/tuần.</td>
      <td><strong>Luyện siêu nhỏ 3 phút:</strong> đọc to chậm rãi 1 đoạn tóm tắt môn thi bằng thanh điệu Hà Nội rõ (giữ đúng chính tả) + lưu 1 đoạn ghi âm 30 giây.</td>
      <td>Có — 2–3 lượt 3 phút + 1 đoạn ghi âm giữ tai và khẩu hình ổn định = <code>3/4</code>.</td>
    </tr>
    <tr>
      <td><strong>Chủ động (OJT / đồ án)</strong></td>
      <td>Đề xuất tuần + cập nhật chủ động đều đặn.</td>
      <td>Gửi 1 tin nhắn báo lịch thi sớm 3 dòng cho mentor/nhóm kèm bàn giao gọn các ticket đang cầm.</td>
      <td>Có — báo lịch sớm trước mùa thi CHÍNH LÀ chủ động mức cao = <code>3/4</code>!</td>
    </tr>
  </tbody>
</table>

<p><strong>(c) Cách làm từng bước để bật và tắt Chế độ Mùa Thi gọn gàng:</strong></p>
<ol>
  <li><strong>Chủ động bật Chế độ Mùa Thi từ buổi review Chủ nhật (đừng đợi tới tối thứ Tư hoảng loạn mới bật):</strong> Ghi rõ ngày bắt đầu và ngày kết thúc ngay trên tờ kế hoạch (vd: <em>"Chế độ Mùa Thi: T2 Tuần 7 → T7 Tuần 7"</em> — giới hạn tối đa 14 ngày để chế độ tạm không trở thành thói quen mãi mãi).</li>
  <li><strong>Gộp Ưu tiên 1 vào môn thi khó nhất:</strong> Dùng đúng khung giờ 19h30 quen thuộc cho 25 phút tự kiểm tra chủ động (gấp vở lại, tự giải đề cũ hoặc viết tóm tắt từ trí nhớ — Roediger &amp; Karpicke, 2006) thay vì chỉ đọc lướt tô màu. (25 phút này là phần tính vào kế hoạch 90 ngày; giờ ôn thi còn lại vẫn theo lịch học của bạn.)</li>
  <li><strong>Thu gọn các ưu tiên ngoài thi cử xuống 2–3 phút</strong> theo bảng trên, và giữ cứng mốc ngủ <strong>23h30</strong> để bước vào phòng thi với cái đầu tỉnh táo thay vì lơ mơ.</li>
  <li><strong>Ghi sẵn "Ngày Thoát Chế Độ + 1 Ngày Xả Hơi":</strong> Ngay ngày sau môn thi cuối, đánh dấu <code>[P]</code> (một ngày nghỉ ngơi trọn vẹn không áy náy!). Tối ngày kế tiếp, quay lại đồng hồ 45 phút chuẩn (hoặc chạy 2 ngày bản sàn 10 phút nếu còn mệt).</li>
</ol>

<p><strong>(d) Ví dụ mẫu đã điền — Thẻ Chế Độ Mùa Thi Tuần 7 của Minh (Thi thực hành PE + Demo SWP391):</strong> Sau khi phục hồi ở Tuần 6 và bước vào bậc nói thành tiếng v1.1 từ Bài 9.2, tới cuối Tuần 6 Minh thấy lịch thi thực hành + demo SWP391 dồn sang Tuần 7 — nên chủ động bật Chế độ Mùa Thi từ tối Chủ nhật (tạm thu UT2 về 1 lượt Bậc nói 1 riêng tuần thi này rồi mở lại v1.1 ở Tuần 8):</p>

<pre><code class="language-text">THẺ CHẾ ĐỘ MÙA THI — MINH (VÍ DỤ HƯ CẤU | TUẦN 7: THỨ 2 - THỨ 7, 6 NGÀY)
Hiệu lực: T2 Tuần 7 -&gt; T7 Tuần 7 | Ngày nghỉ xả hơi [P]: CN Tuần 7 | Về lại 45p: T2 Tuần 8

1. ƯU TIÊN 1 (CHỐNG TRÌ HOÃN — GỘP THẲNG VÀO ÔN THI THỰC HÀNH BACKEND):
   - Khung 19h30 hằng ngày (25 phút): Đặt điện thoại lên kệ sạc; tự giải 2 bài SQL/API đề cũ từ trí nhớ
     (tự kiểm tra chủ động, 15 phút đầu không mở đáp án).
     Lưu ý: 25 phút là phần tính vào kế hoạch 90 ngày; giờ ôn thi còn lại trong ngày theo lịch học của
     mình, vẫn giữ giấc ngủ.
   - Ranh giới cứng: Dừng học lúc 23h15, tắt đèn ngủ 23h30 (bảo vệ 7-8 tiếng ngủ).

2. ƯU TIÊN 2 (DÁM NÓI — TẠM DỪNG v1.1 ĐÚNG 1 TUẦN THI, THU GỌN CÒN 1 LƯỢT BẬC NÓI 1):
   - Mục tiêu Tuần 7: Nhắn 1 câu hỏi cụ thể về phần demo/ôn thi trong nhóm chat SWP391 HOẶC hỏi 1-1
     với một bạn cùng lớp sau buổi ôn Thứ Tư. (Sang Tuần 8 quay lại lượt nói thành tiếng v1.1.)

3. ƯU TIÊN 3 (GIỌNG NÓI NHẸ — THU GỌN CÒN 3 PHÚT/LƯỢT):
   - Mục tiêu Tuần 7: Hai buổi trong tuần (T3 &amp; T5), đọc to chậm 10 dòng tóm tắt môn backend theo giọng
     Hà Nội rõ trong 3 phút + lưu 1 tệp ghi âm 30 giây vào Thứ Bảy.

4. QUY ƯỚC BẢNG TƯỜNG &amp; CHECK-IN:
   - Đánh dấu [E] mỗi tối hoàn thành khối 25p tự kiểm tra + 2p nhật ký trước 23h30.
   - Tin nhắn 20h30 CN gửi Kiên: "Tuần 7 Mùa Thi: 5/6 ngày [E], 1 lượt chat SWP391, 2x3p giọng = 9/12
     Đạt Chế độ Mùa Thi! Hôm nay CN nghỉ [P], mai Thứ Hai về lại 45p + v1.1."</code></pre>

<p><strong>(e) Nếu kỳ thi cộng bảo vệ đồ án kéo dài tới BA TUẦN liên tiếp thì sao?</strong> Bạn cứ gia hạn Chế độ Mùa Thi thêm 1 tuần ngay trong buổi review Chủ nhật, giữ chặt mốc ngủ 23h30, rồi coi ngày ngay sau buổi bảo vệ cuối cùng là ngày nghỉ <code>[P]</code> thật sự — sau đó chạy 3 ngày đệm bản sàn 10 phút trước khi mở lại 45 phút.</p>

<h3>🤒 Khi bị ốm, về quê, nghỉ lễ: tạm dừng có hẹn ngày về</h3>
<p><strong>(a) Nó là gì và mức độ bằng chứng.</strong> Kể cả hệ thống 90 ngày gọn gàng nhất cũng sẽ gặp hai chuyện rất đời thường: <strong>bị ốm</strong> và <strong>về quê / nghỉ lễ (3–10 ngày)</strong>. Cả hai tình huống đều rút mất cùng lúc bàn học quen thuộc, lịch cố định và mức năng lượng hằng ngày — nghĩa là các <strong>lời nhắc (Prompt)</strong> và thiết kế môi trường của bạn (<a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-1-4-moi-truong">Bài 1.4</a>; <strong>BJ Fogg, 2019/2020 — mô hình thực hành</strong>) tạm thời biến mất. <strong>Giao thức Tạm Dừng Có Vé Khứ Hồi (Planned Pause &amp; Return Ticket)</strong> ghép hai công cụ gọn gàng:</p>
<ul>
  <li><strong>Gắn nhãn tạm dừng hợp lệ (<code>[P]</code>):</strong> Tách rạch ròi thời gian dưỡng bệnh/bên gia đình khỏi sự né tránh, tránh cảm giác tội lỗi vô ích (<strong>Wohl, Pychyl &amp; Bennett, 2010 — mức bằng chứng: vừa</strong> về việc tự tha thứ giúp giảm trì hoãn về sau).</li>
  <li><strong>Cài trước Vé Khứ Hồi 24 giờ bằng kế hoạch nếu–thì (<em>implementation intentions</em> — Gollwitzer, 1999; Gollwitzer &amp; Sheeran, 2006 — 94 phép thử, <em>d</em> ≈ 0,65 — bằng chứng mạnh):</strong> Chốt sẵn giờ, nơi và hành động 10 phút cho <em>đúng tối đầu tiên quay lại Hà Nội</em> ngay từ trước lúc xách balo ra bến xe, để kỳ nghỉ lễ không lặng lẽ trượt thành ba tuần bỏ dở.</li>
  <li><strong>An toàn sức khoẻ &amp; tôn trọng gia đình:</strong> Khi bị sốt hay ốm thật, nghỉ ngơi y tế luôn đứng <strong>số 1</strong> — nghỉ hẳn, uống đủ nước, ngủ đủ. <strong>Sốt cao hoặc không rõ nguyên nhân thì đi khám sớm, đừng tự đoán là cảm. Khó thở, lơ mơ, chảy máu bất thường, đau bụng dữ dội, nôn liên tục hay lả đi thì đi cấp cứu hoặc gọi 115 ngay.</strong> Khi về quê miền Trung (hay quê nhà của bạn), hãy thoải mái nói giọng quê ấm áp tự nhiên với bố mẹ, họ hàng — nhớ đúng nguyên tắc <strong>chuyển mã theo hoàn cảnh</strong> của Chương 8! Tuyệt đối không tự ép nói giọng Hà Nội trên mâm cơm gia đình.</li>
</ul>

<p><strong>(b) Vì sao "tấm vé khứ hồi" đổi toàn bộ cục diện (liên tưởng đời thường).</strong> Hãy nghĩ tới việc bắt xe khách về quê nghỉ lễ 5 ngày. Nếu bạn chỉ mua vé một chiều rồi bảo <em>"để xem hôm nào có hứng thì quay lại"</em>, 5 ngày rất dễ kéo thành 10 ngày và mọi nhịp sinh hoạt tan rã. Khi trong túi bạn đã có sẵn <strong>tấm vé khứ hồi ghi rõ ngày giờ</strong> — hẹn sẵn hành động 10 phút đầu tiên tối Chủ nhật trở lại phòng trọ — bạn có thể vui chơi 100% trọn vẹn bên gia đình mà không mang tâm lý vừa ăn cơm vừa áy náy, vì biết chắc hệ thống sẽ bật lại êm ái ngay khi bước xuống xe.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tình huống A · Bị ốm / Sốt / Kiệt sức (Tạm dừng đột xuất)</div><div class="lz-nsub">Luật sắt: Sức khoẻ TRƯỚC, thói quen về 0. Đánh dấu [P] lên các ngày ốm, nghỉ ngơi và uống nước. Sốt cao hoặc không rõ nguyên nhân thì đi khám sớm, đừng tự đoán là cảm; khó thở, lơ mơ, chảy máu bất thường, đau bụng dữ dội, nôn liên tục hay lả đi thì đi cấp cứu hoặc gọi 115 ngay. Ngày đầu khoẻ lại CHỈ chạy bản sàn 10 phút trong 2–3 ngày trước khi lên lại 45 phút.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tình huống B · Về quê / Nghỉ lễ (3–10 ngày)</div><div class="lz-nsub">Trước khi lên xe/tàu: chọn TỐI ĐA MỘT neo du lịch 5 phút gắn vào thói quen không đổi (vd: viết 2 dòng nhật ký điện thoại sau khi đánh răng tối) — HOẶC nghỉ [P] sạch sẽ 100% để chơi với nhà. Ở nhà cứ nói giọng quê thật tự nhiên!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tình huống C · Vé Khứ Hồi 24 Giờ (Tối đầu tiên về lại Hà Nội)</div><div class="lz-nsub">Khúc nguy hiểm nhất KHÔNG phải mấy ngày ở quê — mà là 48 giờ đầu tiên trở về phòng trọ! Cài sẵn 1 câu nếu–thì: "Trong 24 giờ sau khi về tới Hà Nội (CN 20h00), cất balo xong, tôi sẽ chạy 10 phút + gửi 1 dòng check-in."</div></div></div>
</div>

<p><strong>(c) Cách làm từng bước để đóng gói Vé Tạm Dừng &amp; Khứ Hồi trong 2 phút trước chuyến đi (hoặc ngày đầu bị ốm):</strong></p>
<ol>
  <li><strong>Tuyên bố tạm dừng rõ ràng bằng chữ:</strong> Ghi ký hiệu <code>[P]</code> lên bảng tường (hoặc ghi chú điện thoại) và nếu có bạn đồng hành Bậc 1 thì nhắn đúng 1 dòng báo trước (<em>"Mình đang sốt, tạm dừng [P] vài hôm dưỡng sức"</em> hoặc <em>"Mình về quê T4–CN, sáng T2 quay lại nhịp"</em>).</li>
  <li><strong>Chọn rõ chế độ trong ngày ốm / ngày lễ:</strong>
    <ul>
      <li><em>Nếu bị ốm:</em> 0 phút bắt buộc — nghỉ thật cho tới khi hạ sốt và đỡ mệt.</li>
      <li><em>Nếu về quê / nghỉ lễ:</em> Chọn HOẶC nghỉ <code>[P]</code> sạch sẽ HOẶC <strong>đúng 1 neo nhỏ 5 phút</strong> (vd: ghi 2 dòng nhật ký trên điện thoại sau khi đánh răng tối, hoặc 1 cuộc trò chuyện vui với người thân/bạn cũ) — đừng ôm lịch 45 phút ngồi bàn vào giữa mâm cỗ ồn ào ở quê.</li>
    </ul>
  </li>
  <li><strong>Khoá báo thức Vé Khứ Hồi 24 Giờ TRƯỚC KHI RỜI PHÒNG:</strong> Cài sẵn 1 báo thức trên điện thoại đúng tối đầu tiên quay về phòng trọ (vd: Chủ nhật 20h00) với nhãn: <code>"Tái khởi động 10p — cất balo, đặt ĐT lên kệ, mở sổ"</code>.</li>
  <li><strong>Dọn gọn mặt bàn TRƯỚC KHI KHOÁ CỬA PHÒNG:</strong> Để mặt bàn sạch sẽ, cuốn sổ 90 ngày và cây bút đặt sẵn trên bàn giúp giây phút mở cửa phòng quay lại Hà Nội trở nên nhẹ nhàng thay vì bừa bộn ngột ngạt.</li>
</ol>

<p><strong>(d) Ví dụ mẫu đã điền — Thẻ Tạm Dừng Khi Ốm của Minh &amp; Vé Khứ Hồi Nghỉ Lễ 5 Ngày của Thu:</strong></p>

<pre><code class="language-text">THẺ A — GIAO THỨC TẠM DỪNG KHI ỐM: MINH (VÍ DỤ HƯ CẤU | SỐT TUẦN 5)
- Tình trạng: Sáng Thứ Hai sốt 38,4 độ C -&gt; Sức khoẻ ĐỨNG ĐẦU.
- Làm ngay ngày đầu ốm:
  1. Ghi [P] vào các ô T2-T4 trên bảng tường. Không học bài, không luyện giọng, ưu tiên ngủ và uống nước.
     Quy tắc an toàn: Sốt cao hoặc không rõ nguyên nhân thì đi khám sớm, đừng tự đoán là cảm. Khó thở,
     lơ mơ, chảy máu bất thường, đau bụng dữ dội, nôn liên tục hay lả đi thì đi cấp cứu hoặc gọi 115 ngay.
  2. Nhắn 1 dòng cho bạn đồng hành Kiên: "Mình đang bị sốt, tạm dừng [P] vài hôm nghỉ ngơi và đi khám.
     Khoẻ lại mình báo ngày quay lại nhé."
- Vé khứ hồi (khi khoẻ hẳn): Chạy 2-3 ngày bản sàn 10 phút [R] (KHÔNG nhảy ngay về 45 phút!) rồi mới
  mở lại lịch chuẩn.

--------------------------------------------------------------------------------------------

THẺ B — NGHỈ LỄ VỀ QUÊ 5 NGÀY &amp; VÉ KHỨ HỒI: THU (VÍ DỤ HƯ CẤU | THỰC TẬP OJT, TUẦN 5-6)
Ưu tiên: UT1 Chủ động ở OJT + UT2 Trò chuyện (1-1 nhẹ); Bạn đồng hành: Hà (Bậc đồng hành 1)
Lịch đi: Chiều tối Thứ Tư lên xe về quê -&gt; chiều Chủ nhật ra lại Hà Nội (tới phòng lúc 18h00 CN).

- Trước khi rời Hà Nội chiều Thứ Ba:
  1. Dọn bàn: Xếp gọn bàn học, để sẵn tờ kế hoạch 90 ngày + bút ở góc bàn.
  2. Tin nhắn bàn giao OJT cho mentor (tính thẳng là UT1 Chủ động!):
     "Em chào anh Nam, em xác nhận em nghỉ lễ Thứ Năm - Thứ Sáu và sáng Thứ Hai 08h30 em đi làm lại ạ.
      Ticket #142 em đã đẩy PR và chạy xanh test local; phần kiểm tra trường hợp biên em đã ghi chú sẵn
      trong phần bình luận PR để sáng Thứ Hai em xử lý tiếp ạ."
  3. Nhắn 1 dòng cho bạn đồng hành Hà:
     "Chiều mai mình về quê nghỉ lễ T4-CN [P] — chúc cậu nghỉ vui nhé! Mình hẹn Vé Khứ Hồi 20h00 tối CN."
- Neo du lịch tuỳ chọn ở quê (tối đa 5 phút, không áp lực):
  * Sau khi đánh răng tối, gõ đúng 2 dòng vào ghi chú điện thoại (1 khoảnh khắc vui hôm nay).
  * Nói giọng quê thoải mái với bố mẹ — tuyệt đối không tự ép "luyện giọng" trên mâm cơm nhà!
- VÉ KHỨ HỒI 24 GIỜ (CÀI SẴN BÁO THỨC CHỦ NHẬT 20H00):
  "Khi báo thức 20h00 Chủ nhật reo sau khi cất balo ở Hà Nội, tôi sẽ mở danh sách việc OJT sáng T2
   xem 5 phút, chọn sẵn 1 đồng nghiệp thân thiện để trưa T2 hỏi 'Nghỉ lễ vừa rồi có đi đâu chơi không?',
   và nhắn Hà 1 dòng 'Về tới Hà Nội rồi, sẵn sàng cho Tuần 6!'."</code></pre>

<p><strong>(e) Nếu bạn lỡ quên cài Vé Khứ Hồi và về tới Hà Nội đã lỡ trượt mất ba ngày rồi thì sao?</strong> Chẳng sao cả — bạn chỉ vừa bước vào Cấp 3 (đứt mạch từ 3 ngày trở lên). Đóng sổ 3 ngày lỡ ngay lúc này và chạy <strong>Kế hoạch tái khởi động 3 bước</strong> ở mục trước vào tối nay hoặc sáng mai. Quay lại muộn vẫn là quay lại.</p>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Hai sai lầm trái ngược khi tạm dừng: cố cày 45 phút lúc đang sốt 38,5°C, HOẶC để chuyến về quê 5 ngày trôi thành 2 tuần mất hút vì không có vé khứ hồi.</strong> Gồng sức lúc đang ốm thật chỉ làm bệnh lâu khỏi và khiến bạn ghét cay ghét đắng bản kế hoạch; ngược lại, về lại Hà Nội mà không cài sẵn tín hiệu 24 giờ khiến câu "nghỉ thêm hôm nay nữa thôi" lặng lẽ biến thành bỏ cuộc. Hãy tôn trọng giấc nghỉ thật bằng ký hiệu <code>[P]</code>, VÀ luôn đính kèm một Vé Khứ Hồi 10 phút ghi rõ ngày giờ.</p>
</div>

<h3>⚓ Xem lại vì sao bạn bắt đầu: mỏ neo lý do thật, không cần truyền lửa</h3>
<p><strong>(a) Nó là gì và mức độ bằng chứng.</strong> Ở Tuần 3–6, bạn hiếm khi quên <em>cách</em> ngồi học 25 phút hay gửi 1 tin nhắn — bạn chỉ quên mất <em>vì sao việc đó đáng làm vào một tối thứ Ba trời mưa khi cái giường nhìn quá ấm</em>. Xem lại lý do bắt đầu <strong>không phải</strong> là bật video truyền lửa la hét trên mạng; đó là cách nạp lại giá trị cá nhân có cơ sở tâm lý học rõ ràng:</p>
<ul>
  <li><strong>Khôi phục biến Giá trị (Value) trong Lý thuyết động lực theo thời gian (<em>Temporal Motivation Theory</em> — Piers Steel, 2007; Steel &amp; König, 2006 — nền tảng lý thuyết và tổng hợp nghiên cứu mạnh):</strong> Nhớ lại <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-2-1-phuong-trinh">Bài 2.1</a>: <code>Động lực = (Kỳ vọng × Giá trị) / (1 + Bốc đồng × Độ trễ)</code>. Tới Tuần 4, Ngày 90 nhìn vẫn còn xa (Độ trễ cao), nên những khẩu hiệu chung chung kiểu "phải kỷ luật hơn" tụt sạch sức nặng (Giá trị rơi xuống thấp). Gắn hành động hôm nay lại với một nỗi đau cụ thể hoặc mong muốn thật của chính bạn sẽ kéo biến Giá trị lên lại.</li>
  <li><strong>Đối chiếu tinh thần kèm kế hoạch nếu–thì (WOOP / MCII — Gabriele Oettingen — mức bằng chứng vừa, trình bày định tính):</strong> Có nghiên cứu cho thấy dành 1 phút hình dung cụ thể <strong>Kết quả (Outcome)</strong> bạn muốn (<em>"nộp bài lab backend thong thả lúc 20h00 thay vì tim đập thình thịch lúc 23h55"</em>) rồi đối chiếu ngay với <strong>Trở ngại (Obstacle)</strong> và <strong>Kế hoạch (Plan)</strong> hữu ích hơn việc chỉ mơ về kết quả (mức bằng chứng vừa).</li>
  <li><strong>"Thẻ Nhắc 3 Dòng" &amp; "Bảng Đối Chiếu Ngày 1 ↔ Hôm nay":</strong> Đây là <strong>công cụ thực hành của khoá</strong> giúp bạn nhìn thấy lý do thật của mình trong vòng 60 giây đúng lúc định buông xuôi.</li>
</ul>

<p><strong>(b) Vì sao mỏ neo lý do thật thắng video truyền lửa (liên tưởng đời thường).</strong> Xem clip truyền lửa giống như uống nước tăng lực nhiều đường lúc bụng đói — bừng tỉnh hừng hực 20 phút rồi một tiếng sau tụt sức nặng hơn trước. Mở lại điểm xuất phát Ngày 1, nghe lại 20 giây tệp ghi âm <code>d01_baseline</code> và đọc lại đúng nỗi khó chịu bạn muốn thoát khỏi giống như ăn một bát cơm nóng: bình lặng, không ồn ào, nhưng đủ sức nuôi bạn đi hết buổi tối.</p>

<p><strong>(c) Cách làm từng bước — Bài đặt lại 5 phút "Vì sao tôi bắt đầu" (làm mỗi khi thấy muốn bỏ hẳn):</strong></p>
<ol>
  <li><strong>Mở lại bằng chứng Ngày 1 từ <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-0-1-tu-danh-gia">Bài 0.1</a> và <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-1-thiet-ke">Bài 9.1</a>:</strong> Nhìn lại bảng điểm xuất phát đã khoá (vd: <code>28/70</code>), tuần đo thật trước khi bắt đầu và (nếu luyện giọng) nghe lại 20 giây tệp ghi âm <code>d01_baseline</code>.</li>
  <li><strong>Viết một Thẻ Nhắc 3 Dòng mộc mạc (cấm khẩu hiệu sáo rỗng!):</strong>
    <ul>
      <li><em>Dòng 1 — Điều tôi đã thực sự ngán vào Ngày 1:</em> 1 cảnh cụ thể bạn không muốn lặp lại nữa (vd: <em>"Ngồi im re cả buổi họp SWP391 dù thấy rõ lỗi bug, rồi tối về bứt rứt"</em>).</li>
      <li><em>Dòng 2 — Bằng chứng tôi đã dịch chuyển (dù nhỏ) ở Tuần 1–4:</em> 1 sự thật đã làm được (vd: <em>"Bốn tuần liền không chạy nước rút nộp lab lúc 23h59; nhắn 5 ý rõ trong nhóm chat"</em>).</li>
      <li><em>Dòng 3 — Cảnh bình dị tôi muốn thấy ở Ngày 90:</em> 1 cảnh đời thật, không phải siêu nhân (vd: <em>"Qua môn học lại êm ái, nói được 2 câu rõ ràng trong họp nhóm và bước vào phỏng vấn OJT bình tĩnh"</em>).</li>
    </ul>
  </li>
  <li><strong>Kiểm tra xem lý do của bạn có thật sự đổi không:</strong> Đôi khi tới Tuần 5 bạn nhận ra một mảng ưu tiên không còn phù hợp với học kỳ hiện tại (vd: đã thi xong môn đó hoặc đổi dự án). Chủ động đổi ưu tiên trong buổi review Chủ nhật là thích nghi thông minh — không phải thất bại!</li>
  <li><strong>Dán Thẻ Nhắc 3 Dòng ngay mặt trong bìa sổ</strong> để đọc lướt trong 30 giây trước khi ra quyết định bỏ buổi tối hôm đó.</li>
</ol>

<p><strong>(d) Ví dụ mẫu đã điền — Thẻ Nhắc 3 Dòng &amp; Đối Chiếu Ngày 1 ↔ Tuần 5 của Minh (đọc tối CN Tuần 5 trước khi bấm tái khởi động):</strong></p>

<pre><code class="language-text">THẺ NHẮC 3 DÒNG "VÌ SAO TÔI BẮT ĐẦU" — MINH (VÍ DỤ HƯ CẤU | DÁN TRONG BÌA SỔ)

1. ĐIỀU TÔI ĐÃ THẬT SỰ NGÁN VÀO NGÀY 1 (NỖI ĐAU THẬT, KHÔNG KHẨU HIỆU):
   - Nộp bài lab backend lúc 23h58 trong trạng thái tim đập thình thịch, trượt một môn mình thừa sức
     qua, và ngồi im thin thít suốt buổi họp SWP391 dù nhìn thấy lỗi ngay trên màn hình.

2. BẰNG CHỨNG TÔI ĐÃ DỊCH CHUYỂN Ở TUẦN 1-4 (KỂ CẢ KHI TUẦN 5 CHỈ ĐƯỢC 0/12!):
   - Điểm xuất phát Ngày 1: Học thất thường 3 tối/tuần, hay cày 23h59, 2 tuần mới nhắn 1 câu trong nhóm.
   - Số liệu Tuần 1-4: 23/28 ngày có hành động (6+4+7+6), KHÔNG có buổi nào chạy nước rút 23h59 suốt cả
     tháng, và đạt 4/4 Bậc nói 1 cả Tuần 3 lẫn Tuần 4 (đã sẵn sàng nâng bậc v1.1)!
   =&gt; Một tuần bị ốm và trượt nhịp KHÔNG hề xoá sạch một tháng bằng chứng thật.

3. CẢNH ĐỜI THẬT TÔI MUỐN THẤY Ở NGÀY 90 (BÌNH DỊ &amp; LÀM ĐƯỢC):
   - Qua gọn môn backend đang học lại mà không hoảng loạn, đóng góp 1-2 câu nói rõ trong họp nhóm,
     và đi phỏng vấn OJT nói chậm rãi, rõ ý, không hấp tấp.

[CÂU HỎI CHỐT KHI CÒN LƯỠNG LỰ: "Nếu 19h30 ngày mai mình chỉ ngồi làm 10 phút, mình có hối hận không?"]
-&gt; Trả lời: Không bao giờ. Bắt đầu nhỏ ngày mai giữ lại toàn bộ công sức tháng vừa rồi.</code></pre>

<p><strong>(e) Lưu ý an toàn quan trọng — nếu "bức tường" của bạn không phải mỏi mệt bình thường mà là tâm trạng tụt kéo dài thì sao?</strong> Xin dừng lại kiểm tra thật trung thực với chính mình: cú tụt Tuần 3–6 bình thường sẽ dịu đi khi bạn nghỉ ốm, thu nhỏ bước đi hoặc qua mùa thi. Nếu bạn nhận thấy trạng thái buồn chán, trống rỗng hoặc mất hứng thú với hầu hết mọi thứ diễn ra phần lớn thời gian trong ngày, gần như mỗi ngày, <strong>kéo dài hơn 2 tuần</strong> (khuyến nghị NHS) — hoặc mất ngủ kéo dài, né tránh làm ảnh hưởng nặng việc học — xin <em>đừng</em> tự ép mình "tái khởi động" một mình. Hãy mở <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-3-5-khi-nao-can-giup">Bài 3.5 (Khi nào cần tìm người giúp thật)</a>, và trao đổi với Phòng Công tác sinh viên ở cơ sở trường bạn học về kênh tư vấn tâm lý, một người bạn tin cậy, gia đình hoặc bác sĩ/cơ sở y tế. Nếu bất cứ lúc nào có ý nghĩ tự làm hại bản thân, hãy tìm hỗ trợ <strong>ngay lập tức</strong> — gọi <strong>115</strong> hoặc tới cơ sở y tế gần nhất.</p>

<h3>🏫 Tình huống thật ở trường và chỗ làm</h3>

<h4>Tình huống 1 (Trường học &amp; phòng trọ): Cú đứt mạch 7 ngày ở Tuần 5 của Minh sau cơn sốt 3 ngày</h4>
<p><strong>Bối cảnh:</strong> <strong>Minh (ví dụ hư cấu)</strong> vừa hoàn thành Tuần 1–4 rất vững (gồm hai tuần liền đạt <code>4/4</code> Bậc nói 1 ở Tuần 3 và Tuần 4, chuẩn bị nâng bậc nói thành tiếng v1.1 từ Tuần 5 ở Bài 9.2), thì ngay đầu Tuần 5 bị sốt 3 ngày (T2–T4). Đến Thứ Năm người đã hạ sốt nhưng còn uể oải, nhìn lên bảng tường thấy ba ô tạm dừng. Minh mở YouTube xem từ Thứ Năm tới Chủ nhật, bỏ luôn khung 19h30 thêm bốn tối nữa, và tới 20h00 Chủ nhật điểm Tuần 5 là <code>0/12</code>. Minh cực kỳ ngại nhắn tin cho bạn đồng hành Bậc 1 là Kiên.</p>
<p><strong>Người học thường làm gì:</strong> Xấu hổ vì điểm <code>0/12</code>, im bặt không nhắn Kiên lúc 20h30 (<em>"Để Chủ nhật sau điểm đẹp rồi nhắn luôn"</em>), sáng Thứ Hai né nhìn lên bảng tường, rồi lặng lẽ bỏ hẳn kế hoạch 90 ngày giữa học kỳ.</p>
<p><strong>Áp dụng Kế hoạch tái khởi động 3 bước + Thẻ Nhắc 3 Dòng của Bài 9.3:</strong> Lúc 20h05 Chủ nhật, Minh mở bìa sổ đọc Thẻ Nhắc 3 Dòng (nhớ lại mình đã có 23/28 ngày hành động ở Tuần 1–4 và không cày 23h59 suốt cả tháng), kẻ một đường ngang khép Tuần 5 với ký hiệu <code>[R]</code> cho T2–T4 Tuần 6, kiên quyết không tự phạt "học bù", rồi gửi đúng 2 dòng gọn gàng cho Kiên lúc 20h30:</p>
<div class="callout ok">
  <p><strong>Câu nhắn mẫu nguyên văn Minh gửi (Bậc đồng hành 1 — bạn đồng hành):</strong> <em>"Kiên ơi — Tuần 5 mình tụt xuống 0/12 (sốt 3 ngày T2–T4 rồi mình trôi thêm 4 ngày). Tối nay mình đóng sổ tuần cũ, chạy 3 ngày đệm 10p lúc 19h30 T2–T4; Thứ Năm về lại 45p. Hẹn check-in 20h30 Chủ nhật nhé!"</em></p>
  <p><em>(Bậc nhỏ hơn cho người rất ngại — Bậc đồng hành 0 Tự check-in: nếu bạn chưa có bạn đồng hành hoặc hôm đó quá ngại nhắn ai, hãy dán nguyên văn 2 dòng trên vào khung tin nhắn tự lưu / sổ riêng — nó vẫn phá vỡ sự im lặng và khoá chặt mốc 19h30 Thứ Hai!)</em></p>
</div>
<p>Kiên nhắn lại rất gọn: <em>"Hạ sốt là mừng rồi! Chạy đệm 10p ba hôm chuẩn đấy, Chủ nhật báo tiếp nhé."</em> Tối Thứ Hai 19h30, Minh đặt điện thoại lên kệ, chạy đúng 10 phút (5p backend + 3p giọng + 2p nhật ký), tích <code>[R]</code>, và tới Thứ Năm đã êm ái quay về mốc 45 phút.</p>

<h4>Tình huống 2 (Chỗ làm OJT): Chuyến về quê nghỉ lễ 5 ngày ở Tuần 5–6 của Thu</h4>
<p><strong>Bối cảnh:</strong> <strong>Thu (ví dụ hư cấu)</strong> là sinh viên IT năm 4 hướng nội đang thực tập OJT tại Hà Nội (08h30–17h30; 2 mảng ưu tiên: UT1 Chủ động + UT2 Trò chuyện 1–1 nhẹ; bạn đồng hành là Hà). Sang Tuần 5 Thu có chuyến về quê nghỉ lễ 5 ngày (chiều tối T4 → chiều CN). Thu vừa lo 5 ngày xa bàn làm việc sẽ xoá sạch đà 4 tuần đã gây dựng, vừa thấy áy náy nếu nghỉ chơi với bố mẹ.</p>
<p><strong>Người học thường làm gì:</strong> Hoặc vác laptop về quê vừa ăn cơm với gia đình vừa căng thẳng mà chẳng làm xong việc gì, HOẶC đi về mà không báo trước mentor hay bạn đồng hành, tối Chủ nhật ra tới Hà Nội mệt nhoài không có kế hoạch quay lại, thế là trôi luôn về kiểu im lặng thu mình suốt hai tuần OJT tiếp theo.</p>
<p><strong>Áp dụng Tạm Dừng Có Vé Khứ Hồi 24 Giờ của Bài 9.3:</strong> Chiều Thứ Ba trước khi về, Thu dọn gọn bàn học, gửi tin nhắn bàn giao 3 dòng chủ động cho mentor (được tính luôn là UT1 Chủ động!), nhắn bạn Hà 1 dòng báo <code>[P]</code>, và cài báo thức <strong>Vé Khứ Hồi 20h00 tối Chủ nhật</strong>. Về quê Thu nói giọng quê thật thoải mái với gia đình và chỉ gõ 2 dòng ngắn trong điện thoại sau khi đánh răng tối. Tối Chủ nhật 20h00 ra lại Hà Nội, chuông báo thức reo: Thu xem lại danh sách việc sáng Thứ Hai 5 phút và nhắn Hà 1 dòng:</p>
<div class="callout ok">
  <p><strong>Câu nhắn mẫu nguyên văn Thu gửi mentor chiều Thứ Ba 16h45 (bàn giao trước lễ):</strong> <em>"Em chào anh Nam, em xác nhận em nghỉ lễ Thứ Năm – Thứ Sáu và sáng Thứ Hai 08h30 em đi làm lại ạ. Ticket #142 em đã đẩy PR và chạy xanh test local; phần kiểm tra trường hợp biên em đã ghi chú sẵn trong bình luận PR để sáng Thứ Hai em làm tiếp ạ."</em></p>
  <p><strong>Câu nhắn mẫu nguyên văn Thu gửi Hà tối Chủ nhật 20h10 (kích hoạt Vé Khứ Hồi):</strong> <em>"Về tới Hà Nội rồi! Mình vừa xem lại việc sáng mai 5 phút xong — bước nhỏ UT2 ngày mai là trưa hỏi chị Linh nghỉ lễ vừa rồi đi đâu chơi. Sẵn sàng cho Tuần 6!"</em></p>
</div>

<h3>💼 Khi đi phỏng vấn và đi làm</h3>
<p>Có một sự thật người phỏng vấn ít khi nói thẳng với sinh viên: <strong>kỹ sư lâu năm không tìm người chưa từng vấp — họ tìm người biết đứng dậy gọn gàng mà không lặn mất tăm.</strong> Mọi đội phần mềm thật đều gặp sprint vỡ kế hoạch, ngày ốm đột xuất, đợt dồn hạn chót hay tuần tụt tinh thần. Việc bạn biết chủ động thu gọn phạm vi hợp lý (Chế độ Mùa Thi), báo nghỉ/bàn giao rõ ràng trước khi vắng mặt (Tạm Dừng Có Kế Hoạch), và chạy tái khởi động 3 bước không đổ lỗi thể hiện sự trưởng thành vượt xa tuổi sinh viên.</p>
<p>Trong vòng phỏng vấn hành vi, kỹ năng này nối thẳng sang những câu hỏi kinh điển như: <em>"Hãy kể một lần kế hoạch học tập hoặc dự án của em bị trật nhịp giữa chừng — em đã xử lý thế nào?"</em> (Để luyện sâu hơn khung trả lời về áp lực, hạn chót và cách kể sự cố trung thực, xem thêm <a href="/courses/interview-prep/learn?lessonSlug=pv-3-2-ap-luc">Interview Prep 3.2 — Áp lực, hạn chót và sai lầm</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">Interview Prep 2.3 — Kể về thất bại và sự cố</a> và <a href="/courses/agile-teamwork/learn?lessonSlug=agl-6-3-bao-cao">Agile Teamwork 6.3 — Báo cáo tiến độ và rủi ro</a>.)</p>
<div class="callout ok">
  <p><strong>Khung câu trả lời phỏng vấn mẫu (điềm tĩnh, có số liệu — hãy thay MỌI chi tiết bên dưới bằng chuyện thật của chính bạn, tuyệt đối không chép nguyên ví dụ):</strong> <em>"Trong kế hoạch tự học 90 ngày lúc em đang [môn học/đồ án thật của bạn], đến Tuần 5 em bị sốt 3 ngày rồi bị đứt nhịp mất tròn 1 tuần và suýt bỏ dở. Thay vì cố cày bù gấp ba lần cho kiệt sức, em xử lý nó như một lần khởi động lại hệ thống: em ghi nhận trung thực tuần bị đứt, nhắn gọn hai dòng cho bạn học chung, chạy 3 ngày đệm nhẹ 10 phút mỗi tối để giữ lại khung giờ cố định, rồi Ngày 4 quay lại lịch 45 phút bình thường. [Chỉ kể thêm kết quả về sau nếu đã thật sự xảy ra — ví dụ một lần thật trong môn học hoặc dự án nhóm mà bạn đã báo sớm và thu gọn phạm vi để lấy lại nhịp.]"</em></p>
</div>

<h3>🎯 Thử thách nhỏ hôm nay</h3>
<p><strong>Viết sẵn Thẻ Cứu Hộ Tái Khởi Động TRƯỚC KHI cần dùng (10 phút, làm 100% riêng tư tại bàn học — hoặc bấm chạy ngay hôm nay nếu bạn đang bị đứt mạch vài ngày!):</strong></p>
<ol>
  <li><strong>Lấy một tờ giấy nhỏ hoặc mở trang đầu cuốn sổ 90 ngày</strong> ngay lúc này (tại bàn học hoặc trên ứng dụng ghi chú điện thoại).</li>
  <li><strong>Viết câu kích hoạt Tái Khởi Động 3 Bước (4 phút):</strong> Điền trọn một câu cụ thể: <em>"Nếu tôi lỡ trượt &gt;= 3 ngày liên tiếp, tôi sẽ đóng sổ khoảng trống với 0 giờ nợ học bù, chạy bản sàn 10 phút lúc [GIỜ] tại [NƠI] trong 3 ngày đệm [R], và gửi 1 dòng báo quay lại tới [Bạn đồng hành / Mục tự lưu]."</em></li>
  <li><strong>Viết Thẻ Nhắc 3 Dòng "Vì sao tôi bắt đầu" (4 phút):</strong> Dòng 1 = 1 nỗi khó chịu thật vào Ngày 1; Dòng 2 = 1 bằng chứng tiến bộ thật bạn đã có (kể cả việc ngồi học xong bài này!); Dòng 3 = 1 cảnh bình dị bạn muốn thấy ở Ngày 90.</li>
  <li><strong>Dán hoặc ghim cả hai thẻ ngay sau tờ kế hoạch 90 ngày (2 phút)</strong> để một tối Tuần 4 mệt mỏi chỉ cần lật đúng một trang là thấy.</li>
</ol>
<ul>
  <li><strong>Bản dễ hơn (4 phút — cho ngày hết năng lượng):</strong> CHỈ viết Thẻ Nhắc 3 Dòng "Vì sao tôi bắt đầu" vào ghi chú điện thoại và ghim lên đầu danh sách. <strong>Làm bản dễ vẫn tính là Đạt trọn vẹn!</strong></li>
  <li><strong>Bản khó hơn (15 phút — cho người đã quen):</strong> Viết thêm quy ước <strong>Chế độ Mùa Thi</strong> cho kỳ thi sắp tới, VÀ gửi trước cho bạn đồng hành Bậc 1 (hoặc dán vào mục tự lưu Bậc 0) một câu giao ước: <em>"Nếu Chủ nhật nào mình im lặng, cậu cứ nhắn nhẹ một câu 'Ê, mai khởi động lại 10 phút nhé?' là được, không cần áp lực."</em></li>
</ul>
<p><strong>Đạt khi:</strong> Bạn cầm lên được (hoặc chụp màn hình được) câu kích hoạt Tái Khởi Động 3 Bước và Thẻ Nhắc 3 Dòng đã lưu ngay cạnh tờ kế hoạch 90 ngày.</p>

<h3>📝 Câu hỏi nhật ký</h3>
<p>Dành 2–5 phút tối nay trả lời trung thực ba câu hỏi sau — như người kỹ sư đọc nhật ký hệ thống, không phán xét mình:</p>
<ol>
  <li>Nhìn lại các học kỳ trước, thứ gì hay làm tôi chạm tường nhất vào khoảng Tuần 3–6 (lịch thi, thức khuya, bị ốm, về quê, hay cảm giác ngại sau khi lỡ 2 ngày)?</li>
  <li>Sau một tuần lỡ nhịp, cái bẫy nào dễ kéo tôi nhất — cố cày bù gấp ba trong tội lỗi, HAY im lặng bỏ luôn đợi "tháng sau" — và lần tới tôi sẽ thay bằng bước 10 phút cụ thể nào?</li>
  <li><strong>Điểm theo dõi theo tuần (thang 0–10):</strong> Lúc này, tôi tự tin bao nhiêu điểm vào khả năng bình tĩnh quay lại mà không bỏ hẳn kế hoạch nếu tháng sau bị trượt 5–7 ngày (<code>0</code> = chắc chắn sẽ bỏ hẳn; <code>10</code> = đã có sẵn kế hoạch tái khởi động 3 bước rõ ràng)? Ghi con số kèm ngày hôm nay để so ở Ngày 90.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <p>Đóng gói trọn bộ <strong>Tờ Cứu Hộ 1 Trang cho Tuần 3–6</strong> trên một mặt giấy A4 (hoặc một trang ghi chú ghim trên điện thoại) để mọi biến cố lớn trong hai tháng tới đều đã có nước đi viết sẵn:</p>
  <ol>
    <li><strong>Ô 1 — Kế hoạch tái khởi động 3 bước (4 phút):</strong> Ghi rõ bản sàn 10 phút (và bản siêu nhỏ 5 phút), câu kích hoạt nếu–thì (giờ + nơi), 1 câu ứng phó chướng ngại và mẫu tin nhắn 1 dòng (Bậc đồng hành 0 Tự lưu hoặc Bậc 1 Bạn đồng hành).</li>
    <li><strong>Ô 2 — Cấu hình Chế độ Mùa Thi (5 phút):</strong> Mở lịch học/lịch thi và lịch demo đồ án 8 tuần tới của bạn. Khoanh ngày dự kiến bật Chế độ Mùa Thi <code>[E]</code> và ghi cách thu gọn từng mảng trong 2–3 mảng ưu tiên của bạn (gộp UT1 vào 25p tự kiểm tra môn thi + giữ mốc ngủ 23h30).</li>
    <li><strong>Ô 3 — Thẻ Ốm &amp; Về Quê + Vé Khứ Hồi 24 Giờ (5 phút):</strong> Ghi rõ luật <code>[P]</code> khi ốm (sức khoẻ trên hết, khẩn cấp gọi 115, khoẻ lại chạy 2–3 ngày đệm 10p) VÀ viết sẵn 1 neo du lịch 5 phút tuỳ chọn + dòng báo thức Vé Khứ Hồi 20h00 tối Chủ nhật cho chuyến về quê/nghỉ lễ gần nhất.</li>
    <li><strong>Ô 4 — Thẻ Nhắc 3 Dòng "Vì sao tôi bắt đầu" (4 phút):</strong> Chép vào nỗi khó chịu Ngày 1, bằng chứng đã dịch chuyển tới nay và cảnh đời thật Ngày 90. Thêm 1 dòng nhắc an toàn ở cuối trang: <em>"Nếu buồn chán / mất hứng thú kéo dài &gt; 2 tuần gần như mỗi ngày → mở Bài 3.5 và nói với người giúp thật."</em></li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả 4 ô đều được điền đủ trên một trang duy nhất (giấy hoặc ghi chú ghim), đặt ngay sau tờ kế hoạch 90 ngày, có ít nhất một đợt thi hoặc kỳ nghỉ sắp tới đã ghi sẵn ngày tháng.</p>
</div>

<h3>❓ Tự kiểm nhanh</h3>
<p>Thử phản xạ của bạn với ba tình huống rất thật ở Tuần 3–6 trước khi mở đáp án:</p>

<p><strong>1.</strong> <strong>Khánh (ví dụ hư cấu)</strong> chạy rất ổn suốt Tuần 1–3, rồi bị ngộ độc thực phẩm nên nghỉ liền 6 ngày ở Tuần 4. Tối Chủ nhật khoẻ lại, thấy 6 ô trống trên bảng tường, Khánh quyết định: <em>"Để lấy lại phong độ, tối mai mình sẽ ngồi học bù 2 tiếng rưỡi và tối nay tạm không nhắn cho bạn đồng hành, đợi tuần sau điểm đẹp rồi nhắn."</em> Khánh đang mắc HAI sai lầm nào, và nên làm gì thay thế?</p>
<div class="callout ok">
  <p><strong>Đáp án:</strong> Sai lầm 1 là <strong>học bù kiểu tự phạt</strong> (2,5 tiếng ngay sau khi mới ốm dậy dễ gây kiệt sức và né tránh tiếp chỉ sau 48 giờ). Sai lầm 2 là <strong>im lặng trốn check-in</strong> vì ngại điểm thấp, làm đứt vòng đồng hành. Thay vào đó, Khánh nên đánh dấu các ngày ốm là <code>[P]</code>, khép khoảng trống với 0 giờ nợ cũ, gửi tin nhắn trung thực 2 dòng tối nay (hoặc tự lưu Bậc đồng hành 0), và chạy <strong>3 ngày đệm ở bản sàn 10 phút</strong> trước khi mở lại 45 phút vào Ngày 4.</p>
</div>

<p><strong>2.</strong> <strong>Thảo (ví dụ hư cấu)</strong> có lịch thi cuối kỳ (PE + FE) dày đặc 10 ngày liên tiếp ở Tuần 5. Hai mảng ưu tiên của Thảo là: UT1 Chống trì hoãn (25p/ngày làm dự án cá nhân) và UT2 Dám nói (2 lượt/tuần trên lớp). Thảo nghĩ: <em>"Đang thi cuối kỳ lấy đâu ra giờ làm dự án cá nhân, thôi tạm nghỉ hẳn kế hoạch 90 ngày hai tuần rồi sau tính tiếp."</em> Cách xử lý nào thông minh hơn nhiều?</p>
<div class="callout ok">
  <p><strong>Đáp án:</strong> Chủ động bật <strong>Chế độ Mùa Thi (<code>[E]</code>)</strong> có rõ ngày bắt đầu và ngày kết thúc! Thay vì bỏ hẳn hệ thống 90 ngày, Thảo gộp khối 25 phút của UT1 thẳng vào <strong>25 phút tự kiểm tra chủ động môn thi</strong> (giải đề cũ / viết lại từ trí nhớ, điện thoại đặt kệ, tắt đèn trước 23h30), thu gọn UT2 xuống <strong>1 lượt siêu nhỏ Bậc nói 1</strong> (nhắn 1 câu hỏi rõ về bài thi trong nhóm chat hoặc hỏi 1–1 với bạn cùng lớp), dành 1 ngày <code>[P]</code> nghỉ xả hơi sau môn thi cuối, rồi quay lại dự án cá nhân êm ái.</p>
</div>

<p><strong>3.</strong> <strong>Tùng (ví dụ hư cấu)</strong> về quê miền Trung nghỉ lễ 5 ngày ở Tuần 6. Về nhà, Tùng cứ thấy áy náy vì bỏ mất buổi shadowing giọng Hà Nội 15 phút và nói giọng quê với bố mẹ — rồi tối Chủ nhật ra lại Hà Nội do không hẹn trước gì cả nên nằm lướt TikTok liền ba ngày và bỏ luôn bảng theo dõi. Hai nguyên tắc nào trong bài này sẽ cứu được Tùng?</p>
<div class="callout ok">
  <p><strong>Đáp án:</strong> Thứ nhất, <strong>Tạm Dừng Hợp Lệ + Tôn trọng chuyển mã giọng nói</strong>: về thăm gia đình là khoảng nghỉ <code>[P]</code> hoàn toàn chính đáng (hoặc tối đa 1 neo 5 phút), và nói giọng quê tự nhiên với bố mẹ là hoàn toàn đúng — không có gì để áy náy! Thứ hai, cài sẵn <strong>Vé Khứ Hồi 24 Giờ</strong>: đặt trước báo thức cho tối đầu tiên về tới Hà Nội (Chủ nhật 20h00) để cất balo, chạy đúng 10 phút tái khởi động và tích bảng — chặn không cho kỳ nghỉ 5 ngày lặng lẽ trượt thành bỏ cuộc.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Weeks 3–6 wall (Bức tường tuần 3–6)</span><span class="v">Cách gọi thực hành cho đoạn giữa mà nhiều người dễ chững nhịp (quan sát thực hành, không phải số đo thí nghiệm) khi hưng phấn ban đầu đã nguội, cú sốc học kỳ kéo tới và thói quen có thể vẫn đang hình thành (Lally và cộng sự, 2010: trung vị ~66 ngày, dao động 18–254).</span></div>
  <div class="kv"><span class="k">3-step restart plan (Kế hoạch tái khởi động 3 bước)</span><span class="v">Quy trình quay lại sau &gt;= 3 ngày trượt: đóng sổ với 0 giờ nợ bù, chạy 3 ngày đệm bản sàn 10 phút, và gửi 1 dòng báo quay lại.</span></div>
  <div class="kv"><span class="k">Self-forgiveness (Tự tha thứ)</span><span class="v">Buông việc tự trừng phạt sau lần trượt để cắt vòng né tránh cảm xúc — gắn với việc ít trì hoãn hơn ở kỳ thi sau (Wohl, Pychyl &amp; Bennett, 2010).</span></div>
  <div class="kv"><span class="k">Exam-mode floor (Chế độ Mùa Thi [E])</span><span class="v">Cấu hình rút gọn 7–14 ngày có hẹn ngày thoát: gộp Ưu tiên 1 vào 25 phút tự kiểm tra môn thi, thu gọn mảng phụ còn 2–3 phút và giữ chặt giấc ngủ.</span></div>
  <div class="kv"><span class="k">Planned pause (Tạm dừng hợp lệ [P])</span><span class="v">Khoảng nghỉ chủ động không áy náy khi bị ốm hoặc về quê/nghỉ lễ, tách biệt rõ khỏi sự né tránh và luôn đi kèm ngày quay lại.</span></div>
  <div class="kv"><span class="k">24-hour return ticket (Vé khứ hồi 24 giờ)</span><span class="v">Câu kích hoạt nếu–thì đặt sẵn (giờ + nơi + hành động 10 phút) cho tối đầu tiên quay về phòng trọ sau chuyến đi hoặc cơn ốm để nối lại nhịp êm ái.</span></div>
  <div class="kv"><span class="k">Anchor card (Thẻ nhắc 3 dòng — khôi phục Giá trị)</span><span class="v">Thẻ 3 dòng ghi nỗi ngán thật Ngày 1, bằng chứng đã dịch chuyển tới nay và cảnh đời thật Ngày 90 để nạp lại biến Giá trị mà không cần truyền lửa sáo rỗng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Tụt ở Tuần 3–6 là bình thường, bỏ hẳn mới là vấn đề:</strong> Thói quen cần trung vị khoảng 66 ngày (dao động 18–254 ngày, Lally và cộng sự, 2010) để tự động hoá — một tuần trật nhịp ở Tuần 4–5 không hề xoá sạch công sức Tuần 1–3.</li>
  <li><strong>Dùng Kế hoạch tái khởi động 3 bước khi trượt &gt;= 3 ngày liên tiếp:</strong> Đóng sổ khoảng trống với 0 giờ nợ bù (tự tha thứ), chạy 3 ngày đệm ở bản sàn 10 phút theo đúng câu kích hoạt nếu–thì, và gửi 1 dòng tín hiệu (Tự lưu Bậc 0 hoặc Bạn đồng hành Bậc 1) trước khi mở lại 45 phút ở Ngày 4.</li>
  <li><strong>Bật Chế độ Mùa Thi (<code>[E]</code>) thay vì bỏ ngang lúc thi cử:</strong> Gộp Ưu tiên 1 vào 25 phút tự kiểm tra chủ động môn thi, thu gọn các mảng khác xuống 2–3 phút siêu nhẹ, giữ chặt mốc ngủ 23h30 và đặt sẵn ngày thoát chế độ + 1 ngày nghỉ xả hơi.</li>
  <li><strong>Coi cơn ốm và chuyến về quê là Tạm Dừng Hợp Lệ (<code>[P]</code>) kèm Vé Khứ Hồi 24 Giờ:</strong> Đặt sức khoẻ lên số 1 khi ốm (khẩn cấp gọi 115), vui vẻ nói giọng quê tự nhiên khi ở nhà, và cài trước báo thức 10 phút tái khởi động cho tối đầu tiên trở lại Hà Nội.</li>
  <li><strong>Gắn lại với mỏ neo lý do thật, không cần truyền lửa:</strong> Đọc Thẻ Nhắc 3 Dòng và đối chiếu bằng chứng Ngày 1 khi tụt hứng — còn nếu buồn chán hoặc mất hứng thú kéo dài hơn 2 tuần gần như mỗi ngày (NHS), hãy mở <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-3-5-khi-nao-can-giup">Bài 3.5</a> và tìm người hỗ trợ thật.</li>
  <li><strong>Bước tiếp theo:</strong> Khi hệ thống tái khởi động đã đưa bạn vượt qua bức tường Tuần 3–6 đi tới Tuần 13, sang <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-4-tong-ket">Bài 9.4</a> để chấm lại bảy mảng, so bản ghi âm Ngày 1 với Ngày 90 và lên kế hoạch cho 90 ngày tiếp theo.</li>
</ul>

<a class="link-card" href="https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">NHS — Hướng dẫn và công cụ tự trợ giúp sức khoẻ tinh thần</span><span class="lc-sub">Tài liệu y tế công chính thức dựa trên CBT giúp xử lý giai đoạn tụt tinh thần, căng thẳng và nhận biết khi nào cần tìm hỗ trợ chuyên môn.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Implementation_intention" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Kế hoạch nếu–thì (Implementation intention — Gollwitzer)</span><span class="lc-sub">Tổng quan cách gắn tình huống cụ thể với hành động định sẵn ("Nếu X, thì Y") — cơ chế cốt lõi của câu kích hoạt tái khởi động 3 bước và Vé Khứ Hồi 24 giờ.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Temporal_motivation_theory" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Lý thuyết động lực theo thời gian (Steel &amp; König)</span><span class="lc-sub">Tổng quan 4 biến Kỳ vọng, Giá trị, Bốc đồng và Độ trễ — giúp hiểu vì sao làm mới biến Giá trị kéo bạn qua bức tường Tuần 3–6.</span></span>
</a>
<a class="link-card" href="https://www.nhs.uk/live-well/sleep-and-tiredness/how-to-get-to-sleep/" target="_blank" rel="noopener">
  <span class="lc-ico">😴</span>
  <span class="lc-body"><span class="lc-title">NHS Live Well — Hướng dẫn ngủ ngon và phục hồi</span><span class="lc-sub">Khuyến nghị giấc ngủ thực tế, có cơ sở khoa học để bảo vệ 7–9 tiếng ngủ trong mùa thi và giai đoạn phục hồi sau khi ốm.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.4 — Day 90: measure again, present your change, plan the next 90 days|||9.4 — Ngày 90: đo lại, trình bày sự thay đổi, lên kế hoạch 90 ngày tiếp",
      slug: "ncbt-9-4-tong-ket",
      type: "LESSON",
      isFreePreview: true,
      description: "Đo lại bảy mảng hành vi so với Ngày 1, đối chiếu bản ghi âm Ngày 1–Ngày 90, ghi hình bài nói 3 phút tổng kết hành trình, chọn điều giữ lại hay bỏ và thiết kế kế hoạch 90 ngày tiếp theo bền vững.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.4 · Capstone: your 90-day transformation</span>
<h2>Close Day 90 with hard evidence, a calm 3-minute story, and a lighter next 90-day cycle so your change sticks for good</h2>
<p class="lead">Reaching Day 90 is not a graduation ceremony where you toss your notebook in the air and hope the new habits survive on their own. Without a structured closing review, even strong progress quietly fades because your brain remembers the weeks you stumbled far more vividly than the quiet evenings you showed up. In this final lesson, you will re-score all seven areas against your Day-1 baseline, compare your Day-1 and Day-90 voice recordings back-to-back, record a grounded 3-minute capstone talk about your journey, run a Keep/Drop/Tweak audit, and design a sustainable next 90-day cycle (Cycle 2) inside the same 45-minute daily budget.</p>

<div class="note-ct">
  <p><strong>Where Lesson 9.4 sits in the course:</strong> You locked your 90-day blueprint in <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-1-thiet-ke">Lesson 9.1</a>, calibrated it every Sunday in <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-2-check-in">Lesson 9.2</a>, and survived Weeks 3–6 slumps, exams, illness, or holidays in <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-3-vuot-tuong">Lesson 9.3</a>. Today is your <strong>capstone defense and handover</strong>: you measure real behavioral change against <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-0-1-tu-danh-gia">Lesson 0.1</a>, package your proof so you can use it in class, OJT reviews, and interviews, and hand your system smoothly into your next 90 days.</p>
</div>

<div class="callout ok">
  <p><strong>Not on Day 90 yet — or stopped for weeks in the middle? You can still use this lesson today:</strong></p>
  <ul>
    <li><strong>Reading ahead before Day 90:</strong> Skim this lesson to see what your finish line looks like, put a 60-minute "Day-90 Capstone" calendar reminder on your phone right now, and practice a lightweight <strong>14-day mini-review</strong> on your past two weeks (save your practice audio as <code>YYYY-MM-DD_mini_check</code> instead of <code>d90_capstone</code>).</li>
    <li><strong>Fell off track for several weeks or lost your Day-1 files:</strong> You do <em>not</em> need a spotless 90-day log or a Day-1 audio file to run a useful closing review. Score yourself honestly using whatever data or notes you have (even 10 active days count as real evidence), run a quick Keep/Drop/Tweak audit on what stalled you, or jump back to <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-3-vuot-tuong">Lesson 9.3 — Breaking through slumps</a> to restart gently before locking Cycle 2.</li>
  </ul>
</div>

<h3>🧭 Why this matters</h3>
<p>Picture what happens to many introverted IT students at the end of a semester or a three-month self-improvement effort. You actually changed real things: you stopped cramming every lab at 23:59, you asked a handful of calm questions in group meetings, or you practiced clearer speech three times a week. Yet on Day 90, you glance back, notice you still felt nervous before presenting and still had one messy week when you caught a fever in Week 5, and your inner critic concludes: <em>"I did not turn into a confident extrovert, so I guess nothing really worked."</em> You close the notebook, take an unplanned "break" that stretches into two months, and quietly drift back to your old defaults.</p>
<p>Skipping a proper Day-90 closing carries three quiet costs:</p>
<ul>
  <li><strong>You erase real evidence of growth:</strong> Because gradual change feels invisible from inside your own head, failing to put Day-1 data beside Day-90 data lets your brain dismiss a solid +2 or +3 behavioral jump as "nothing."</li>
  <li><strong>You lose your best interview and OJT proof:</strong> Recruiters and mentors love specific stories about how you noticed a bottleneck, built a weekly system, survived a dip, and measured real results — yet without writing and speaking your 3-minute summary, you walk into reviews saying <em>"I think I did okay."</em></li>
  <li><strong>You either quit everything or overload yourself:</strong> Without a deliberate Keep/Drop/Tweak audit and a handover into Cycle 2, people swing to one of two extremes — letting every habit collapse out of relief, or piling three brand-new goals on top of their old 45-minute schedule until they burn out in two weeks.</li>
</ul>
<p>Think of Day 90 like closing a 3-month software release. A good engineering team never shuts down the terminal the second the final commit lands: they run the end-to-end benchmark against the Day-1 baseline, demo what shipped in 3 minutes, run a calm retrospective on what to keep or drop, and plan the next sprint cleanly. By the end of this lesson, you will hold four concrete capstone artifacts: a <strong>Day-1 vs. Day-90 7-Area Diff Card</strong>, an <strong>A/B Voice Comparison Log</strong>, a <strong>3-Minute Recorded Capstone Talk</strong>, and your <strong>One-Page Cycle-2 Blueprint</strong>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Silent ending · 1</span><span class="lz-t">Judge by mood, not data</span><span class="lz-d">You remember Week 5's slip more than 68 active days and think "I am still shy, so I barely changed."</span></div>
  <div class="lz-step"><span class="lz-k">Silent ending · 2</span><span class="lz-t">Take an unplanned break</span><span class="lz-d">"I finished 90 days, I deserve a month off" — cues vanish and old 01:00 sleep / silence habits return.</span></div>
  <div class="lz-step"><span class="lz-k">Day-90 capstone · 1</span><span class="lz-t">Measure &amp; listen side-by-side</span><span class="lz-d">Compare 7-area scores, 13-week logs, and Day-1 vs. Day-90 audio so your brain sees concrete evidence instead of guessing.</span></div>
  <div class="lz-step"><span class="lz-k">Day-90 capstone · 2</span><span class="lz-t">Present, prune, &amp; launch Cycle 2</span><span class="lz-d">Record your 3-min journey talk, prune friction via Keep/Drop/Tweak, and enter Days 91–180 cleanly.</span></div>
</div>

<h3>📊 Re-scoring all seven areas against your Day-1 baseline</h3>
<p><strong>(a) What it is and its evidence level.</strong> Re-scoring on Day 90 means pulling out your exact <strong>Day-1 Frozen Baseline</strong> from <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-0-1-tu-danh-gia">Lesson 0.1</a> and <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-1-thiet-ke">Lesson 9.1</a>, scoring all seven areas again using the <em>same</em> 0–10 behavioral rubric, adding your Week-13 real-week numbers (focused study hours, speaking reps, real conversations), and summarizing your 13-week tracker ledger (how many active days out of 90 and how many weeks met your rubric threshold). Keep each scientific basis and its evidence level clear:</p>
<ul>
  <li><strong>Behavioral self-monitoring and checking cognitive distortions (CBT — Aaron Beck, 1960s; NHS self-help guides — strong evidence for clinical CBT; practical self-help application here):</strong> Putting written Day-1 and Day-90 behaviors side-by-side counters <strong>all-or-nothing thinking</strong> (<em>"not 10/10 means I failed"</em>) with verifiable facts.</li>
  <li><strong>Habit automaticity takes widely varying time (Lally et al., 2010 — <em>European Journal of Social Psychology</em>, 96 participants — moderate evidence):</strong> Everyday behaviors took a median of around <strong>66 days</strong> to become automatic, with a huge individual range from <strong>18 to 254 days</strong>, and missing once did not derail the process. By Day 90, some habits will feel nearly automatic while harder ones still need a reminder — that is normal biology, not failure.</li>
  <li><strong>Self-forgiveness when reviewing missed weeks (Wohl, Pychyl &amp; Bennett, 2010 — moderate evidence):</strong> Students who showed more self-forgiveness for earlier procrastination procrastinated less on the next exam. Counting your slump weeks honestly without self-attack keeps you moving into Cycle 2.</li>
  <li><strong>Note on course scoring parameters:</strong> The 7-area 0–10 rubric and the <code>+2</code> / <code>+3</code> interpretation guide in the table below are <strong>practical design tools of this course</strong>, not clinical diagnostic cutoffs.</li>
</ul>

<p><strong>(b) Why side-by-side scoring works (everyday analogy).</strong> If you spend three months optimizing a slow database query, you would never judge the result by saying <em>"Hmm, the page still feels kinda slow today."</em> You run <code>git diff</code> and compare the Day-1 profiler log against the Day-90 log: 900 ms down to 280 ms is a real win even if it is not 10 ms yet. Your Day-1 vs. Day-90 scorecard is your personal profiler diff — it turns invisible daily effort into numbers your nervous system can actually trust.</p>

<table>
  <thead>
    <tr>
      <th>Day-90 score change</th>
      <th>What it usually means (read neutrally)</th>
      <th>Smart next move</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>+2 to +4 on a Priority Area</strong></td>
      <td>Your daily system worked. Real behaviors changed noticeably compared to Day 1.</td>
      <td>Celebrate cleanly; test whether this habit can shift to a lighter <strong>Maintenance Mode</strong> in Cycle 2.</td>
    </tr>
    <tr>
      <td><strong>+1 to +2 on a Parked Area</strong></td>
      <td>Could be positive <strong>spillover</strong> from your priority habits, or it could reflect a shift in how you score yourself or a calmer semester context.</td>
      <td>Note the concrete behaviors behind the score — a single person's self-rating without a control group cannot prove causation, so treat it as a welcome observation rather than proof.</td>
    </tr>
    <tr>
      <td><strong>0 or +1 on a Priority Area</strong></td>
      <td>Either the habit is complex (remember Lally et al.'s 18–254 day range), the target was too high, or the semester threw major disruptions.</td>
      <td>Check your 13-week log: if you stayed active, keep it for Cycle 2 at a <strong>smaller, redesigned rung</strong> — do not call it a failure.</td>
    </tr>
    <tr>
      <td><strong>-1 on any Area</strong></td>
      <td>Often a <strong>calibration shift</strong> (you now score yourself more honestly than on Day 1) or a brutal exam/OJT month.</td>
      <td>Look at concrete behavior counts first; decide if this area should become Priority 1 in Cycle 2.</td>
    </tr>
  </tbody>
</table>

<p><strong>(c) Step-by-step: how to run your 15-minute Day-90 re-score:</strong></p>
<ol>
  <li><strong>Hide your Day-1 scores for the first 5 minutes:</strong> Score all seven areas from 0 to 10 based <em>strictly on your observable actions over the past 14 days</em> (for example: how many evenings you started on time, how many speaking reps you did, how many real chats you initiated). Write one concrete behavioral line beside each score.</li>
  <li><strong>Open your Day-1 Frozen Baseline beside your Day-90 sheet:</strong> Calculate the exact difference (<code>Delta</code>) for each of the seven areas and the total out of 70.</li>
  <li><strong>Add your Week-13 real-week counts and 13-week ledger:</strong> Tally total active days out of 90 (counting full days <code>[X]</code>, tired-day floors <code>[o]</code>, Exam Mode <code>[E]</code>, and Restart days <code>[R]</code>), total planned pauses <code>[P]</code>, and how many weeks out of 13 hit your rubric target.</li>
  <li><strong>Write a 2-sentence neutral headline:</strong> Name one clear win and one area still in progress — zero insults, zero exaggeration.</li>
</ol>

<p><strong>(d) Filled-in example — Minh's Day-1 vs. Day-90 Comparison Scorecard:</strong> Continuing directly from Lessons 9.1, 9.2, and 9.3, meet <strong>Minh (fictional example, Year 3 IT student in Hanoi)</strong> on Day 90. Remember Minh started at <code>28/70</code>, chose 2 core priorities (Procrastination control + Speaking up) and 1 light track (Voice clarity), hit a fever + 4-day avoidance slump in Week 5 (<code>0/12</code>), recovered via the 3-step restart in Week 6, ran Exam Mode in Week 7 (<code>9/12</code>), and kept going through Week 13. Notice how realistic — not magical — his Day-90 diff looks:</p>

<pre><code class="language-text">DAY-1 VS. DAY-90 COMPARISON SCORECARD — MINH (FICTIONAL EXAMPLE, YEAR 3 IT)
Cycle 1 window: 2026-12-07 (Day 1) -&gt; 2027-03-06 (Day 90) | 13 weeks

1. SEVEN-AREA BEHAVIORAL DIFF (0-10 scale, scored on past 14 days of behavior)
   Area                        Day 1  Day 90  Delta  Concrete Day-90 Evidence
   ----------------------------------------------------------------------------------
   1. Discipline (parked)        4      6      +2    19:30 start cue 5-6x/wk; sleep &lt;=23:30
   2. Procrastination (P1 Core)  3      7      +4    Passed retaken backend; SWP391 on time
   3. Confidence (parked)        4      6      +2    Kept wins log; calmer before demos
   4. Speaking up (P2 Core)      3      6      +3    2-3 spoken comments/wk in SWP391 &amp; class
   5. Conversation (parked)      5      6      +1    Chats easily with SWP391 group &amp; Kien
   6. Voice clarity (P3 Light)   5      7      +2    Steady volume &amp; clearer Hanoi mode in class
   7. Initiative (parked)        4      6      +2    Ran SWP391 task check-in; emailed lecturer
   ----------------------------------------------------------------------------------
   TOTAL SCORE                 28/70  44/70   +16    (Realistic progress — still introverted!)

2. REAL-WEEK NUMBERS (1-week behavioral count)
   - Focused study hours/week:  6.0 h  -&gt; 12.5 h  (no 23:59 all-nighters in last 6 weeks)
   - Speaking reps/week:        1 (T1) -&gt; 3 (Tier-2 spoken aloud in class &amp; meetings)
   - Real conversations/week:   3      -&gt; 5       (still mostly 1-on-1 or small group)

3. 13-WEEK LEDGER SUMMARY (honest record — including Week 5 slump)
   - Active days (X/o/E/R):     68 / 90 days (76% — including 11 tired-day 10-min floors)
   - Planned pauses [P]:        5 days (3 fever days W5 + 2 holiday family days)
   - Unplanned slips [-]:       17 days (4-day W5 dip + scattered single off-days)
   - Weeks hitting Target &gt;=9:  9 / 13 weeks (W1 9, W2 7, W3 10, W4 10, W5 0, W6 6, W7 9...)

4. TWO-SENTENCE NEUTRAL HEADLINE
   "In 90 days I moved from 23:59 cramming and near-silence in meetings to steady 19:30
   study blocks and 2-3 calm spoken inputs every week — even after a 0/12 crash in Week 5.
   I am still a quiet introvert, and Conversation + OJT Initiative are ready for Cycle 2."</code></pre>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Discounting a +16 point gain because you did not reach 10/10 or become an extrovert.</strong> Many shy students stare at a <code>6/10</code> in Speaking Up and sigh: <em>"I still feel my heart beat fast before talking, so I guess I failed."</em> Remember two facts from Chapter 0 and Chapter 3: introversion is not a bug to fix (Susan Cain, 2012), and confidence follows repeated action rather than erasing nervousness completely. Moving from 0 spoken comments per week to 2–3 calm comments per week is a massive behavioral upgrade — protect that evidence from all-or-nothing self-criticism.</p>
</div>

<p><strong>(e) What if a priority area barely moved (0 or +1), or you lost your Day-1 sheet?</strong> If you lost your Day-1 sheet, reconstruct a rough 3-line memory of where you were three months ago (or look back at old chat timestamps, exam grades, or calendar notes), score today honestly, and freeze <em>today</em> as your rock-solid baseline for Cycle 2. If a priority area stayed flat despite genuine effort, treat it like a debugger output: check whether the step was too large or the semester load spiked, shrink the rung, and carry it calmly into Cycle 2. And keep our core safety boundary in mind: if across these weeks you have felt persistently low, empty, exhausted, or lost interest in nearly everything most of the day, nearly every day, for <strong>more than two weeks</strong>, please seek real professional support (a doctor, medical facility, or ask your university's Student Affairs office about available counseling channels) — and review <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-3-5-khi-nao-can-giup">Lesson 3.5 — When to get real help</a>. If you ever have thoughts of self-harm, seek help <strong>IMMEDIATELY</strong> by calling <strong>115</strong> or going to the nearest medical facility, and alert a trusted person.</p>

<h3>🎙️ Comparing your Day-1 and Day-90 voice recordings: real audio evidence</h3>
<p><strong>(a) What it is and its evidence level.</strong> On Day 90, you record a fresh <strong>60–90 second voice file</strong> (<code>YYYY-MM-DD_d90_capstone</code>) using the <strong>exact same reading passage and two 30–45 second free-speech prompts</strong> you recorded in <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-0-1-tu-danh-gia">Lesson 0.1</a>, then listen to Day 1 and Day 90 back-to-back using a neutral 5-row A/B checklist. Before-and-after audio comparison is a <strong>practical self-monitoring technique</strong> widely used in speaking and pronunciation coaching (not a standalone clinical trial; the 60–90 second window, single-take rule, and 5-row checklist are practical starting suggestions). Even if you did <em>not</em> take Chapter 8's Hanoi accent track, this comparison still helps you check changes in <strong>volume, pacing, pause control, and clear sentence endings</strong> (<a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-3-4-bang-chung-tu-tin">Lesson 3.4</a>). And if you <em>did</em> practice Chapter 8, remember our core principle (<a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-8-1-ban-do-giong">Lesson 8.1</a>): your hometown accent is your identity, never "wrong" — you are simply checking whether you can switch smoothly into clear Hanoi speech when you choose to in class or at work.</p>

<p><strong>(b) Why A/B listening helps beyond reading numbers (everyday analogy).</strong> Numbers on a page show patterns, while playing two recordings back-to-back lets you compare delivery directly — like switching A/B on an audio clip before and after editing. Because vocal habits shift gradually over 90 days, it is hard to notice from day to day that your voice became steadier or stopped trailing off at the end of long sentences (bone conduction inside your skull only explains why a recording sounds unfamiliar compared to your live voice, not why slow progress is hard to notice). Playing 30 seconds of Day 1 right before 30 seconds of Day 90 makes differences easier to compare. And if you do not hear a clear difference yet — especially if voice was not a main priority — that is completely normal and not a failure; it simply gives you a solid benchmark for later.</p>

<p><strong>(c) Step-by-step: how to record and run your A/B Audio Diff in about 10 minutes:</strong></p>
<ol>
  <li><strong>Match the Day-1 setup:</strong> Sit in a reasonably quiet room, hold your phone about one hand-span (15–20 cm) from your mouth, slightly angled to the side so breath does not pop the mic.</li>
  <li><strong>Record ONE honest take (60–90 seconds):</strong> Read the exact same short Day-1 passage from Lesson 0.1 at your normal speaking speed (~40 seconds), then answer the <strong>exact same two free-speech prompts from Lesson 0.1</strong> (~30–45 seconds) so the A/B comparison uses the same prompt: <em>(1) "What classes, projects, or internship steps are keeping you busiest this month?"</em> and <em>(2) "What is one specific situation where you want to speak more clearly or calmly in the next 90 days?"</em> Save it as <code>YYYY-MM-DD_d90_capstone</code> inside your <code>90-day-voice/00-milestones/</code> folder (<a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-0-2-bo-do-nghe">Lesson 0.2</a>). (If you also want to speak about what you noticed most after 90 days, record that separately in a short extra clip — or save it for your 3-minute capstone talk below.)</li>
  <li><strong>Play Day 1 then Day 90 back-to-back ONCE:</strong> Resist pausing every two seconds to nitpick. Listen like a neutral sound engineer checking five specific dials: (1) Volume &amp; sentence endings, (2) Pace &amp; pauses, (3) Consonant/word clarity, (4) Tone &amp; Hanoi-mode consistency (optional — only if you practiced Chapter 8), and (5) Overall composure in free speech.</li>
  <li><strong>Smaller rung if hearing your own voice still makes you cringe:</strong> Play <em>only the first 20 seconds</em> of Day 1 followed by the <em>first 20 seconds</em> of Day 90, and write down 3 short neutral observations (for example: "louder end of sentence", "fewer rushed words", "steadier breath"). That counts completely.</li>
</ol>

<p><strong>(d) Filled-in example — Minh's Day-1 vs. Day-90 A/B Audio Diff Card:</strong></p>

<pre><code class="language-text">A/B AUDIO DIFF CARD — MINH (FICTIONAL EXAMPLE, 90-DAY VOICE COMPARISON)
File A (Day 1):  2026-12-07_d01_baseline.m4a  (1 min 18 sec — recorded in dorm)
File B (Day 90): 2027-03-06_d90_capstone.m4a  (1 min 26 sec — recorded in dorm)
Passage used:    Exact same Lesson 0.1 baseline passage + 40-sec free speech (1 take)

CRITERION                 DAY 1 (FILE A)                    DAY 90 (FILE B)
----------------------------------------------------------------------------------------
1. Volume &amp; endings       Starts clear; drops quiet on      Even volume through full
                          the last 3 words of long lines.   sentences; crisp endings.
2. Pace &amp; pauses          Reads fine, then rushes fast      Noticeably slower; pauses 0.5s
                          during free speech when unsure.   instead of saying "um... um".
3. Word clarity           Swallows a few final sounds       Distinct -n/-ng and -t/-c;
                          when speaking quickly.            much easier to follow.
4. Hanoi mode (Ch 8,      Mixes hometown &amp; Hanoi tones      Hoi/nga tones separated well
   optional track)        mid-sentence when thinking.       in reading; 1 minor slip in
                                                            fast free speech (totally OK).
5. Composure              Sounds tense, apologetic tone.    Calm, conversational, natural.

ONE-LINE TAKEAWAY FOR MY WINS LOG:
"I do not sound like a TV anchor — I sound like a calm, clear teammate people can
actually hear in a meeting. And I still speak my hometown accent freely with family."</code></pre>

<p><strong>(e) What if you lost your Day-1 audio file, or Day 90 still sounds slightly nervous?</strong> If you lost File A, check whether you saved any Week 1–4 shadowing clip (<a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-8-7-ke-hoach-30-ngay">Lesson 8.7</a>) or voice memo to compare against; if none exist, keep today's <code>d90_capstone</code> file cleanly backed up in cloud storage so it serves as your permanent baseline for Cycle 2. If your free-speech part still speeds up slightly when you search for ideas, celebrate what <em>did</em> improve (for instance, steadier reading volume) and note "pause 1 second between thoughts" as a simple maintenance cue.</p>

<h3>🎬 Your 3-minute recorded capstone talk: presenting your 90-day journey</h3>
<p><strong>(a) What it is and its evidence level.</strong> To close the capstone, you record a structured <strong>3-minute (roughly 2.5–3.5 minute) talk</strong> telling the honest story of your 90 days: where you started, what daily system you ran (including one setback you handled), what concrete proof you see on Day 90, and what comes next. Why record yourself speaking instead of only writing silently? Because turning your experience into a concise spoken narrative locks in self-efficacy and directly trains the exact calm delivery you need for class demos, OJT wrap-up reviews, and job interviews. Here is what the evidence says — keeping each source separate:</p>
<ul>
  <li><strong>Spotlight effect (Gilovich, Medvec &amp; Savitsky, 2000 — moderate–strong evidence):</strong> In their classic experiment, students wearing an embarrassing shirt estimated roughly half the room noticed it, when in reality only about a quarter did. In front of a phone lens, the same mental spotlight tricks you into believing every half-second pause looks glaring — when listeners barely notice it.</li>
  <li><strong>Graded exposure (Joseph Wolpe, 1950s–60s; NICE CG159, 2013 — strong evidence in exposure therapy; practical graded ladder here):</strong> You do <em>not</em> have to leap onto a stage or post your video publicly. You pick the lowest rung that stretches you slightly, stay with mild discomfort, and move up only when ready.</li>
  <li><strong>Liking gap (Boothby, Cooney, Sandstrom &amp; Clark, 2018 — <em>Psychological Science</em> — moderate evidence for conversations with strangers; untested extrapolation here):</strong> After conversations with strangers, people tend to underestimate how much the other person liked them. Applying that to sharing a 3-minute self-recap with a friend or partner is an inference not directly tested by that study: listeners may receive your recap more warmly than you predict, though we cannot claim it as a proven finding in this setting.</li>
  <li><strong>Toastmasters International (founded 1924 by Ralph Smedley — optional place to practice, not research evidence):</strong> A public-speaking club founded in 1924 — simply one real-world venue where you can get extra speaking practice and peer feedback if you want; an organization's age is <em>not</em> scientific proof of effectiveness.</li>
  <li><strong>Note on course parameters:</strong> The <strong>3-minute target</strong>, <strong>4-block structure</strong>, and <strong>max 2 takes rule</strong> are <strong>practical coaching guidelines of this course</strong> (adjust freely if 90 seconds feels more realistic for your first run).</li>
</ul>

<p><strong>(b) Why a 4-block structure removes camera freeze (everyday analogy).</strong> Turning on a camera with no outline is like opening a blank IDE during a live-coding test with no plan — your working memory floods and you freeze. Sticking a 4-bullet index card right next to the camera lens acts like clean pseudocode: your eyes glance at one keyword, your brain knows which block comes next, and your shoulders drop.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Block 1 · 0:00–0:35 · Day-1 Baseline</span><span class="lz-v">Who I was 90 days ago in 2 honest sentences + my starting numbers and the 2–3 priorities I chose.</span></div>
  <div class="lz-layer"><span class="lz-k">Block 2 · 0:35–1:30 · System &amp; Setback</span><span class="lz-v">The concrete daily routine I ran (45 min + 10-min floor) + ONE real dip (exams, illness, slump) and how I restarted.</span></div>
  <div class="lz-layer"><span class="lz-k">Block 3 · 1:30–2:25 · Day-90 Proof</span><span class="lz-v">2–3 verifiable results (score diff, audio change, one real moment in class/OJT) — facts, not hype.</span></div>
  <div class="lz-layer"><span class="lz-k">Block 4 · 2:25–3:00 · Keep/Drop &amp; Next 90 Days</span><span class="lz-v">One thing I am keeping, one thing I am dropping, and my focus for Cycle 2 starting next week.</span></div>
</div>

<p><strong>(c) Step-by-step: choose your exposure rung and record in under 15 minutes:</strong></p>
<ol>
  <li><strong>Pick your exposure rung first (smaller rungs are 100% valid!):</strong>
    <ul>
      <li><strong>Rung 0 (Starter for very shy days):</strong> 90-second <strong>audio-only</strong> recording kept strictly private on your phone.</li>
      <li><strong>Rung 1 (Standard Capstone):</strong> 3-minute <strong>video recording</strong> kept 100% private in your personal folder — you never have to upload it to social media.</li>
      <li><strong>Rung 2 (Partner Share):</strong> Send your 3-minute video (or present it live in 3 minutes) to your accountability partner or 1 trusted friend and ask for <em>one thing that sounded clear + one small tip</em>.</li>
      <li><strong>Rung 3 (Real-World Stretch):</strong> Adapt the 3-minute structure into a 2-minute share at a study group/club, an OJT wrap-up check-in with your mentor, or a mock behavioral interview.</li>
    </ul>
  </li>
  <li><strong>Write a 4-bullet cue card (NOT a word-for-word essay to read off screen):</strong> Put 3–5 keywords per block on a sticky note taped right beside your phone's front camera lens so your gaze stays natural.</li>
  <li><strong>Prop your phone at eye level in decent light</strong> (facing a window or desk lamp), sit upright comfortably, take one slow breath, and hit Record.</li>
  <li><strong>Follow the "Max 2 Takes" guardrail (practical suggestion):</strong> Do Take 1 all the way through without stopping — if you stumble on a word, pause 1 second and keep going just like in a real meeting. Only do Take 2 if the audio cut out or you missed a whole block. Never record 10 perfectionist takes.</li>
  <li><strong>Watch/listen once with a neutral 5-point check:</strong> (1) Could a teammate hear me clearly? (2) Was my pace calm enough to follow? (3) Did I cite real numbers/events? (4) Did I mention a setback honestly without self-bashing? (5) Did I end cleanly with my Cycle-2 focus?</li>
</ol>

<p><strong>(d) Filled-in example — Minh's 4-Bullet Cue Card &amp; Spoken 3-Minute Capstone Talk (Rung 1 → Rung 2):</strong></p>

<pre><code class="language-text">3-MINUTE CAPSTONE TALK — MINH (FICTIONAL EXAMPLE, YEAR 3 IT)
Exposure rung chosen: Rung 1 (private video) -&gt; shared live in 3 min with Kien (Rung 2)
Cue card taped next to camera lens:
  [1] Baseline: 28/70, 23:59 cramming, 0 aloud in class -&gt; P1 Procrastination, P2 Speaking, P3 Voice
  [2] System + Dip: 19:30 45m + 10m floor | W5 fever + 4d slump (0/12) -&gt; 3-step restart + W7 Exam Mode
  [3] Day-90 Proof: 44/70, 68/90 active days, passed backend, 2-3 spoken inputs/wk, clearer d90 audio
  [4] Next: Keep 19:30 &amp; 23:30 sleep | Drop hand-drawn charts | Cycle 2 = OJT Initiative + Friendship

NATURAL SPOKEN VERSION (~310 words ~= about 2.5 minutes, depending on speaking pace):
"Hi, this is my Day-90 wrap-up for my 90-day upgrade plan. Ninety days ago, my honest
baseline was 28 out of 70. My two biggest bottlenecks were procrastination — starting hard
backend and SWP391 labs the night before the deadline — and staying silent in meetings even
when I spotted a real bug. So I picked two core priorities, Procrastination Control and
Speaking Up, plus a light Hanoi voice clarity track, and deliberately parked the other four
areas.

Instead of relying on motivation, I ran a simple 45-minute clock at 19:30, a 23:30 sleep
cutoff, a 10-minute tired-day floor, and a 3-line Sunday check-in with Kien. It was not a
perfect streak. In Week 5, a three-day fever turned into four extra days of avoidance and a
0 out of 12 week. In the past, I would have quit right there. This time I used the 3-step
restart: forgave the gap, ran three 10-minute floor evenings, texted Kien one honest line,
and switched to Exam Mode in Week 7 when PE exams hit.

Today on Day 90, the data is clear. My seven-area score moved from 28 to 44 out of 70, with
68 active days out of 90. I passed my retaken backend course without a single all-nighter,
my SWP391 team now hears me speak up two or three times a week — starting from tiny Tier-1
chat notes in Month 1 — and comparing my Day-1 and Day-90 audio, my voice stays steady all
the way to the end of sentences.

Looking ahead, I am keeping the 19:30 anchor, 23:30 sleep cutoff, and 10-minute floor, and
dropping my fancy hand-drawn Sunday charts because a plain 1-page grid works faster. After
a five-day maintenance breather, I am starting Cycle 2 for my upcoming OJT: keeping focus
and voice on light maintenance, and promoting OJT Initiative and Building Friendships into
my two new priorities."</code></pre>

<p><strong>(e) What if you blank out mid-sentence or hate watching yourself on video?</strong> If your mind goes blank, smile lightly, glance at your 4-bullet sticky note beside the lens, say <em>"Let me check my next point — right, on Day 90..."</em> and continue. Practicing a calm recovery on camera is worth ten times more than reciting a robotic script! And if watching your face feels overwhelming today, keep the lens covered or switch to <strong>Rung 0 (90-second audio-only)</strong> — you still practice structuring and speaking your journey out loud without triggering camera freeze.</p>

<h3>✂️ Auditing your 90 days: what to keep, what to drop, what to tweak</h3>
<p><strong>(a) What it is and its evidence level.</strong> Before you plan Day 91, run a 10-minute <strong>Keep / Drop / Tweak Audit</strong> (a personal version of an agile sprint retrospective — a <strong>practical reflection method</strong>, not a clinical trial) across every habit, tool, checklist, and schedule you tried over the past 13 weeks. Three research ideas explain why pruning is essential right now:</p>
<ul>
  <li><strong>Automaticity frees up daily minutes (Lally et al., 2010 — moderate evidence):</strong> Once a Cycle-1 habit feels reasonably steady (though remember the 18–254 day range means some take longer), it no longer needs your full 25-minute training spotlight — it can graduate to a low-friction <strong>Maintenance Mode</strong>, freeing room inside your 45-minute clock for a new skill.</li>
  <li><strong>Satisficing beats maximizing (Herbert Simon, 1956; Schwartz et al., 2002 — moderate evidence):</strong> People who chase the "optimal" system (maximizers) tend to report lower satisfaction than those who pick a "good enough" system that runs smoothly (satisficers). Dropping clunky tracking rituals makes your routine light enough to survive a whole year.</li>
  <li><strong>Watching out for moral licensing (Monin &amp; Miller, 2001 — qualitative reference):</strong> Doing something virtuous — like finishing a 90-day plan — can quietly trigger an <em>"I earned a total free pass"</em> impulse. A written Keep list protects your core anchors while still letting you celebrate genuinely.</li>
  <li><strong>Behavior friction check (BJ Fogg, <em>Tiny Habits</em>, 2019/2020, <code>B = MAP</code>; James Clear, <em>Atomic Habits</em>, 2018 — practical frameworks):</strong> Keep high-ability habits anchored to reliable prompts; drop or simplify anything that stayed high-friction for 13 weeks.</li>
</ul>

<p><strong>(b) Why pruning beats piling on (everyday analogy).</strong> Imagine a backpacker finishing Stage 1 of a hike who discovers they carried two heavy gadgets they never opened, while their lightweight rain jacket saved them four times. Before Stage 2, you unpack the backpack, leave the dead weight at base camp, keep the rain jacket on top, and only then pack gear for the next terrain. Your 45-minute daily clock is that backpack — you cannot keep adding weight forever.</p>

<table>
  <thead>
    <tr>
      <th>Audit Bucket</th>
      <th>Behavioral signal across 90 days</th>
      <th>What you do in Cycle 2</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>KEEP (Maintenance Mode)</strong></td>
      <td>Done &gt;= 4–5 days/week in the last month; feels natural or low-friction; clearly helped your life.</td>
      <td>Protect the prompt &amp; shrink active tracking to 5–10 min/day (or 2–3x/week maintenance).</td>
    </tr>
    <tr>
      <td><strong>TWEAK (Keep, redesign)</strong></td>
      <td>Valuable goal, but you repeatedly stalled on timing, format, or difficulty level.</td>
      <td>Change ONE variable (time slot, smaller starter rung, or bi-weekly instead of weekly cadence).</td>
    </tr>
    <tr>
      <td><strong>DROP (Retire guilt-free)</strong></td>
      <td>High setup friction, rarely used, or solved a temporary semester problem that is now over.</td>
      <td>Delete it cleanly from your sheet to reclaim mental bandwidth — zero guilt.</td>
    </tr>
    <tr>
      <td><strong>CARRY OVER (Keep as Core)</strong></td>
      <td>Still important and still needs deliberate practice (has not reached automaticity yet).</td>
      <td>Keep as Priority 1 or 2 in Cycle 2 — remember Lally et al.'s wide 18–254 day timeline!</td>
    </tr>
  </tbody>
</table>

<p><strong>(c) Step-by-step: complete your Keep / Drop / Tweak Audit in 10 minutes:</strong></p>
<ol>
  <li><strong>List every concrete tool/habit you actually used in Cycle 1</strong> (usually 6–10 items: start cue, sleep cutoff, tired-day floor, notebook/wall chart, speaking prep, voice drill, Sunday check-in).</li>
  <li><strong>Sort each item into one of the four buckets</strong> strictly by what happened in Weeks 8–13 — not what sounded inspiring in Week 1.</li>
  <li><strong>Force yourself to put at least ONE item in DROP:</strong> Pruning at least one piece of friction proves you are designing a leaner life, not a heavier chore list.</li>
  <li><strong>Write a 1-line "Protection Rule" for your top 2 KEEP items</strong> so they survive semester transitions and holidays.</li>
</ol>

<p><strong>(d) Filled-in example — Minh's Day-90 Keep / Drop / Tweak Audit:</strong></p>

<pre><code class="language-text">KEEP / DROP / TWEAK AUDIT — MINH (FICTIONAL EXAMPLE, DAY 90)

1. KEEP -&gt; SHIFT TO MAINTENANCE MODE (protect these anchors!)
   - [KEEP] 19:30 focus start cue + phone left outside bedroom (almost automatic now).
   - [KEEP] 23:30 sleep cutoff on study/OJT nights (stopped morning fog completely).
   - [KEEP] 10-minute tired-day floor + 3-step restart card (saved me after Week 5!).
   - [KEEP] Preparing 1 specific question/comment before meetings (now takes only 3 min).
   - [KEEP] Voice clarity maintenance: 2 short 10-min Hanoi shadowing clips/week (Tue/Thu).

2. TWEAK (useful, needs a lighter or updated fit for OJT semester)
   - [TWEAK] Sunday 20:30 check-in with Kien -&gt; shift to quick 3-line text every Sunday
     + 1 short coffee catch-up every 30 days (both of us start OJT next month).
   - [TWEAK] Evening journal -&gt; keep strictly to 3 bullet lines (2 min) instead of long essays.

3. DROP (retire guilt-free — reclaim time and energy!)
   - [DROP] Redrawing fancy color-coded wall charts every Sunday (wasted 20 min; a plain
     1-page printed checkbox grid on my desk worked just as well).
   - [DROP] Strict 25-min Pomodoro timer during deep debugging (switched to 40-min time-box
     when in flow; keep 25-min Pomodoro only when procrastinating to start).

4. CARRY OVER?
   - None at full core load — P1 &amp; P2 are steady enough for Maintenance, freeing space
     to promote Initiative at OJT and Conversation/Friendship into Cycle 2!</code></pre>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Swinging to extremes after Day 90: "Drop every daily cue for weeks" OR "Stack Cycle 2 on top of Cycle 1 = 90 minutes/day."</strong> Both traps silently disrupt long-term progress. After finishing a 90-day stretch, you may feel the urge to give yourself a free pass (the qualitative tendency called <strong>moral licensing</strong> — Monin &amp; Miller, 2001). Separately, as practical habit advice (not something measured by that study), taking weeks off without steady daily cues makes habits like your 19:30 start and 23:30 sleep cutoff break down easily. Conversely, keeping 45 full minutes of Cycle-1 drills <em>plus</em> adding 45 minutes of three new Cycle-2 priorities creates a 90-minute daily schedule that collapses the first week OJT or exams get busy (planning fallacy — Kahneman &amp; Tversky, 1979; Buehler et al., 1994). Graduate steady habits into a <strong>10–15 minute Maintenance Core</strong> so your total daily budget stays right around <strong>45 minutes</strong>.</p>
</div>

<p><strong>(e) What if almost everything feels like it still needs Carry Over?</strong> That is completely fine — and honestly very common! If your first 90 days got disrupted by a heavy retake load or personal stress, keeping <strong>1 Carry-Over Priority</strong> (redesigned smaller) plus adding just <strong>1 fresh light priority</strong> is a smart, mature Cycle-2 choice. Real change is measured across years, not by racing through all seven areas in one quarter.</p>

<h3>🗺️ Planning your next 90 days (Cycle 2): maintain the old, open the next priority</h3>
<p><strong>(a) What it is and its evidence level.</strong> Your <strong>Cycle-2 Blueprint (Days 91–180)</strong> moves you cleanly from one quarter to the next inside the <em>same</em> realistic <strong>45-minute daily clock</strong> (practical starting suggestion — adjust after 1–2 weeks): roughly <strong>10–15 minutes/day for your Maintenance Core</strong> (protecting Cycle-1 gains), <strong>25–30 minutes/day for 1–2 promoted priorities</strong> from your Lesson 9.1 "Parked for Cycle 2" list, and <strong>5 minutes for your 3-line daily log</strong>. Between Day 90 and Cycle-2 Day 1, schedule an optional <strong>3–7 day Maintenance Breather</strong> (practical suggestion: celebrate cleanly and run only your smallest Maintenance Core anchors so you rest without losing your rhythm). Keep each scientific anchor clearly labeled:</p>
<ul>
  <li><strong>Implementation intentions (Gollwitzer, 1999; Gollwitzer &amp; Sheeran, 2006 — 94 independent tests, medium-to-large effect <em>d</em> ≈ 0.65 — strong evidence):</strong> Anchor each new Cycle-2 behavior to an exact <em>When [time/place/existing Cycle-1 habit], I will [new action]</em> cue.</li>
  <li><strong>WOOP / MCII (Gabriele Oettingen — qualitative research-backed framework):</strong> Name your Cycle-2 Wish, realistic Outcome, #1 Obstacle, and concrete Plan.</li>
  <li><strong>Coping planning for new-semester obstacles (Sniehotta, Scholz &amp; Schwarzer, 2005 — separate research stream, mainly health behaviors; practical guidance here):</strong> Pre-write 1–2 obstacle backups for what is changing next (starting OJT, new classmates, thesis term).</li>
  <li><strong>Friendship science when promoting Conversation/Connection into Cycle 2 (Festinger, Schachter &amp; Back, 1950; Zajonc, 1968; Jeffrey Hall, 2019 — <em>Journal of Social and Personal Relationships</em>):</strong> Proximity and repeated weekly venues drive friendships — Hall's estimates suggest roughly <strong>~50 hours</strong> to move from acquaintance to casual friend, <strong>~90 hours</strong> to friend, and <strong>over 200 hours</strong> to close friend (estimates, not exact formulas; see <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-6-1-khoa-hoc-tinh-ban">Lesson 6.1</a> and <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-6-2-noi-gap-lap-lai">Lesson 6.2</a>). That makes a recurring weekly club, sport, or study group an ideal Cycle-2 anchor!</li>
</ul>

<p><strong>(b) Why Cycle 2 usually feels smoother than Cycle 1 (everyday analogy).</strong> Building Cycle 1 was like laying down the base foundation and CI/CD pipeline of a brand-new repository — lots of setup friction just to get the first test green. Building Cycle 2 is like shipping Version 2.0 on top of a working pipeline: you already own the 10-minute floor, the Sunday 15-minute review, the 3-step restart card, and proof that you can recover from a bad week. You are no longer starting from zero.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Archive Day-90 Proof Pack</div><div class="lz-nsub">Save your 7-area diff, d90 audio, 3-min talk, and Keep/Drop audit in one folder (<code>cycle-1-archive/</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Take a 3–7 Day Maintenance Breather</div><div class="lz-nsub">Celebrate cleanly; run ONLY your 10–15 min Maintenance Core (sleep + start anchor) so you rest without sliding backward.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Promote 1–2 Parked Areas inside 45 Min</div><div class="lz-nsub">Budget ~10–15m Maintenance + ~25–30m for 1–2 new priorities + 5m log; write a fresh WOOP, If–Then cue, and 0–4 rubric.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Renew Partner (or Tier-0 Solo) &amp; Launch Day 91</div><div class="lz-nsub">Confirm your next 30-day check-in window with your partner (or self-chat), freeze your Day-91 baseline, and begin calmly.</div></div></div>
</div>

<p><strong>(c) Step-by-step: draft your One-Page Cycle-2 Blueprint in 10 minutes:</strong></p>
<ol>
  <li><strong>Pick your 3–7 day breather dates and your exact Cycle-2 Day-1 date</strong> so the transition never turns into an indefinite pause.</li>
  <li><strong>Lock your Maintenance Core (10–15 min/day max):</strong> List the 2–3 Cycle-1 anchors you will protect automatically (including your 10-min tired-day floor).</li>
  <li><strong>Promote 1–2 areas from your Lesson 9.1 "Parked" list</strong> (or keep 1 Carry-Over area + 1 new area) that directly match your next 90 days of life (e.g., OJT internship, job hunting, new semester, joining a club). Include a <strong>smaller starter rung</strong> for any social/speaking goal.</li>
  <li><strong>Write one Implementation Intention + one Coping Plan + one simple 0–4 weekly rubric</strong> for each promoted priority.</li>
  <li><strong>Renew your accountability agreement</strong> (Tier-1 partner or Tier-0 private self-chat) for the first 30-day block of Cycle 2.</li>
</ol>

<p><strong>(d) Filled-in example — Minh's Cycle-2 Blueprint (Days 91–180, Entering OJT):</strong></p>

<pre><code class="language-text">CYCLE-2 ONE-PAGE BLUEPRINT — MINH (FICTIONAL EXAMPLE, DAYS 91-180)
Transition breather: 2027-03-07 to 2027-03-11 (5 days — Maintenance Core only!)
Cycle 2 window:      2027-03-12 (Day 91) -&gt; 2027-06-09 (Day 180) | Context: OJT semester

1. MAINTENANCE CORE (10 min/day — protecting Cycle-1 gains)
   - Keep 23:30 sleep cutoff + 19:30 focus cue (or 20:00 after OJT commute).
   - Keep 1 prepared question/comment before team meetings (now takes 3 min).
   - Keep Hanoi voice clarity: 2x/week 10-min shadowing (Tue/Thu evenings).
   - Keep 10-min tired-day floor + 3-step restart card clipped to notebook.

2. PROMOTED CYCLE-2 PRIORITIES (10m maintenance + 15m + 15m + 5m daily log = 45 min/day total)
   - Cycle-2 P1 (Core, 15m/day): Initiative at OJT (Ch 7 — Lesson 7.4)
     * Goal: After self-debugging 20-30 min, ask 1 structured question OR send 1 proactive
       progress update to mentor before being asked, &gt;= 3 times/week.
     * Starter rung (W1-W4): Send concise written Slack/chat update before standup.
     * If-Then cue (action): "At 16:45 on Mon/Wed/Fri at my OJT desk, I will spend 5 min
       writing a 3-line progress &amp; blocker note to my mentor."
     * WOOP (4 lines):
       - W (Wish): Ask structured questions &amp; send proactive updates at OJT without hiding blockers.
       - O (Outcome): Resolve tickets faster, earn mentor trust, and feel calmer in daily standups.
       - O (Obstacle): Fear my question sounds "dumb", tempting me to debug alone for hours.
       - P (Plan / Coping): "If I feel scared my question sounds dumb, I will list the 2 things
         I already tried and send the 3-line message anyway within 5 minutes."
     * Weekly Rubric 0-4 (P1):
       0 = 0 structured questions/updates all week; stayed stuck &gt; 2 hours silently.
       1 = 1 written update/question (starter rung), or ran 10-min prep floor on &gt;= 3 days.
       2 = 2 written updates or structured questions sent during the week.
       3 = &gt;= 3 structured questions/updates sent on time (weekly target met).
       4 = &gt;= 3 updates/questions + spoke up calmly once in standup or code review.

   - Cycle-2 P2 (Core, 15m/day + 1 weekly venue): Conversation &amp; Friendship (Ch 5-6)
     * Goal: Attend 1 recurring weekly campus/company badminton or tech-reading group +
       initiate 2 light 1-on-1 lunch/pantry chats/week (open question + 1 follow-up).
     * Starter rung (W1-W4): Ask 1 context opener to the teammate sitting nearest at lunch.
     * If-Then cue (action): "When I walk into the office pantry at 12:00 on Tue/Thu, I will
       greet 1 coworker by name and ask 1 open question about their morning or lunch."
     * WOOP (4 lines):
       - W (Wish): Build 1-2 relaxed friendships via a steady weekly group and light chats.
       - O (Outcome): Feel less isolated during OJT and enjoy at least one weekly social anchor.
       - O (Obstacle): Evening fatigue and fear of interrupting coworkers make me skip the group or eat alone.
       - P (Plan): "If I feel too tired or worried about interrupting, I will just greet 1 person
         and ask 1 short question (or drop by the group for 20 minutes and feel free to leave)."
     * Backup coping plan (if declined): "If someone is busy or declines lunch, I will smile, say
       'no worries, catch you later,' log it as a full rep, and eat calmly."
     * Weekly Rubric 0-4 (P2):
       0 = 0 weekly group sessions and 0 initiated chats all week.
       1 = Attended 1 weekly group OR asked 1 light context opener 1-on-1 (starter rung).
       2 = Initiated 2 light 1-on-1 chats, OR attended 1 weekly group + 1 brief greeting.
       3 = Attended 1 weekly group + initiated &gt;= 2 light 1-on-1 chats (weekly target met).
       4 = Met tier 3 + followed up with 1 teammate/member for coffee or badminton next week.

3. RENEWED RUBRIC &amp; CHECK-IN (P1 0-4 + P2 0-4 = max 8 pts; Target &gt;= 6/8)
   - Sunday 20:30: 3-line text with Kien (Tier-1 partner; Tier-0 self-chat if busy)
     + 1 coffee recap at Day 120, Day 150, and Day 180.
   - Fresh Day-91 Baseline archived: 44/70 + 2027-03-06_d90_capstone.m4a.</code></pre>

<p><strong>(e) What if you feel totally exhausted after Cycle 1 and need a whole lighter month?</strong> Then make <strong>Month 4 a "Maintenance-Only Month"</strong>! Keeping your Cycle-1 gains alive for 10–15 minutes/day during a brutal thesis or final-exam stretch is a <em>victory</em>, not a setback. You can promote new Cycle-2 priorities as soon as the heavy month wraps up.</p>

<h3>🏫 Real-life scenarios at university and work</h3>
<p><strong>Scenario 1 (University — Minh closing Day 90 after SWP391 and handing over to OJT):</strong></p>
<ul>
  <li><strong>Context:</strong> It is Sunday evening of Week 13. Minh (fictional Year 3 IT student) just finished his SWP391 capstone defense and passed his retaken backend course. His OJT internship starts in two weeks. He glances at his Week-5 blank row on the wall chart and feels a sudden wave of doubt: <em>"I still got nervous before the SWP391 Q&amp;A, and I crashed for a whole week in Week 5 — maybe I did not really change that much."</em></li>
  <li><strong>What introverted students usually do:</strong> Skip the Day-90 scorecard and audio comparison out of awkwardness, never record the 3-minute talk, say nothing to their accountability partner, and celebrate finishing exams by staying up gaming until 02:30 for ten straight nights — accidentally erasing their sleep and focus habits right before OJT begins.</li>
  <li><strong>What Minh does using Lesson 9.4:</strong> He splits the ~60-minute closing pack calmly across Sunday evening (re-score + audio diff + Keep/Drop + Cycle-2 plan) and Monday afternoon (recording and sharing his 3-minute talk). His blind re-score jumps from <code>28/70</code> to <code>44/70</code> (<code>68/90</code> active days), and playing <code>d01_baseline.m4a</code> beside <code>d90_capstone.m4a</code> makes him smile — his voice no longer fades out at the end of sentences. He tapes his 4-bullet cue card next to his phone lens, records his 3-minute capstone talk in two takes (Rung 1), then invites Kien for a 20-minute iced tea on Monday afternoon (Rung 2) and says: <em>"Kien, thanks for doing the 13-week Sunday texts with me. Mind if I run my 3-minute Day-90 recap past you once so I can practice for OJT interviews, and hear how your 90 days went? After that, want to keep a super light Sunday text plus one coffee a month during OJT?"</em> He takes a clean 5-day Maintenance Breather (keeping only his 23:30 sleep cutoff and 10-minute floor), then starts Cycle 2 smoothly on Day 91.</li>
</ul>

<p><strong>Scenario 2 (Workplace/OJT — Thu wrapping up her 90-day OJT internship in Hanoi):</strong></p>
<ul>
  <li><strong>Context:</strong> <strong>Thu (fictional example, Year 4 IT student from Lessons 9.1–9.3)</strong> is in the final week of her 3-month OJT at a software company in Hanoi. Her Day-90 milestone lands right before her end-of-internship evaluation meeting with her mentor. In Cycle 1, Thu focused on two priorities inside three 15-minute daily pockets: <strong>Initiative</strong> (reporting progress and blockers early) and <strong>Light 1-on-1 Conversation</strong> (after lowering from the overwhelming 8-person lunch table to 1-on-1 pantry/lunch chats in Week 4).</li>
  <li><strong>What introverted interns usually do:</strong> Walk into the final OJT review with no written data, freeze when the mentor asks <em>"How do you feel you grew over these three months?"</em>, mutter <em>"I think I am still pretty quiet and slow, thank you for helping me,"</em> and then stop practicing conversations once they return to campus for their graduation thesis.</li>
  <li><strong>What Thu does using Lesson 9.4:</strong> On the weekend before her review, Thu runs her Day-1 vs. Day-90 scorecard, compares her Day-1 and Day-90 voice recordings (noticing she speaks noticeably slower and clearer when summarizing tickets), and adapts the 4-block 3-minute capstone structure directly into her mentor wrap-up (Rung 3). In the meeting, she calmly says: <em>"Thank you for mentoring me these three months. Looking back at Week 1, I used to get stuck on bugs for half a day before asking and stayed silent in standups. Over the last 90 days I built a habit of time-boxing my debugging to 25 minutes, sending short status updates before standup, and reviewing PR feedback in writing — which helped me ship 14 tickets cleanly and cut my blocker wait time. One area I still want to sharpen next is speaking up faster in technical design discussions, so I would love your honest feedback on one habit I should keep and one thing to focus on before applying for a fresher role."</em> Her mentor gives concrete praise and recommends her for the fresher interview pipeline. Thu runs her Keep/Drop/Tweak audit and launches Cycle 2 with her partner Ha focusing on interview storytelling and technical discussion confidence.</li>
</ul>

<h3>💼 In interviews and at work</h3>
<p>Notice what you just built in Lesson 9.4: your Day-90 closing pack is <em>not</em> just a personal diary — it is ready-made raw material for three high-stakes moments in an IT career:</p>
<ul>
  <li><strong>Behavioral interviews ("Tell me about yourself", "What is a weakness you worked to improve?", "Tell me about a setback"):</strong> Most candidates give vague clichés like <em>"I am a perfectionist"</em> or <em>"I try harder."</em> You have a real 90-day before-and-after story with concrete baseline metrics, a specific system, a Week-5 setback you debugged without blaming others, and measurable Day-90 proof. To sharpen how you deliver that in 60–90 seconds, pair this with <a href="/courses/interview-prep/learn?lessonSlug=pv-2-1-gioi-thieu">Lesson 2.1 — "Tell me about yourself" (90-second script)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-2-5-lab-tu-gioi-thieu">Lesson 2.5 — Lab: record and self-score your self-intro video</a>, and <a href="/courses/interview-prep/learn?lessonSlug=pv-3-3-hoc">Lesson 3.3 — Learning and growth in interviews</a> in the <a href="/courses/interview-prep">IT Interview Prep</a> course.</li>
  <li><strong>Probation reviews, OJT wrap-ups, and 1:1 growth meetings with your manager:</strong> The exact <strong>Baseline → System + Setback → Evidence → Keep/Drop/Next 90 Days</strong> arc is how strong engineers run quarterly 1:1s and sprint retrospectives. You can build directly on this habit in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-8-4-phat-trien">Lesson 8.4 — Growth: feedback, 1:1s and career</a> and <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-3-ket-thuc">Lesson 12.3 — Review, retro and reporting</a> in <a href="/courses/agile-teamwork">Software Teamwork</a> (and pair it with <a href="/courses/tieng-anh-ky-thuat-di-lam">Technical English at Work</a> when practicing your English version).</li>
  <li><strong>Sample 45-second interview answer built from Minh's Day-90 pack (fictional example):</strong> <em>"Early in my third year, my real weakness was holding back questions in team meetings when I wasn't 100% sure — which once delayed our SWP391 API fix by two days. I treated it like a measurable 90-day habit: I prepared one specific question before each meeting, started with concise written notes in Month 1, and moved to speaking aloud 2–3 times a week in Months 2 and 3. By the end of the term, raising edge cases early became routine, and my next 90-day focus for OJT is practicing proactive progress updates with senior teammates."</em></li>
</ul>

<h3>🎯 Micro-challenge for today</h3>
<p><strong>One concrete 15-minute action you can complete TODAY — 100% private at your desk (works whether you are on Day 90, reading ahead, or restarting after a break):</strong></p>
<ol>
  <li><strong>Minutes 0–5:</strong> Open a blank page (or your tracker), hide any older sheet for a moment, and score all seven areas (0–10) strictly from your <strong>past 14 days of behavior</strong> (1 short fact per area). If you have a Day-1 baseline, place it beside today's scores and calculate the 7 deltas; if you are reading ahead or lost Day 1, freeze today's scores as your current snapshot.</li>
  <li><strong>Minutes 5–10:</strong> Record 1 honest 60–90 second audio take using the Lesson 0.1 passage + the exact same two 30–45 second free-speech prompts from Lesson 0.1. Save it in <code>90-day-voice/00-milestones/</code> as <code>YYYY-MM-DD_d90_capstone</code> (on Day 90) or <code>YYYY-MM-DD_mini_check</code> (if practicing before Day 90 or restarting).</li>
  <li><strong>Minutes 10–15:</strong> Play 20–30 seconds of Day 1 right before 20–30 seconds of Day 90 (or listen once to today's clip if Day 1 is missing), and write down <strong>3 neutral lines of observation</strong> — zero self-insults. If you are not on Day 90 yet, also put a 60-minute "Day-90 Capstone" reminder on your calendar right now.</li>
</ol>
<p><strong>Easier version (5 minutes — for exhausted, very shy, or post-break days):</strong> Score <em>only your 2–3 priority areas</em> from the past 14 days with 1 observable fact each, and write <strong>1 habit to Keep</strong> + <strong>1 thing to Drop</strong> (leave audio recording for tomorrow — or jump to <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-3-vuot-tuong">Lesson 9.3</a> if you need a gentle restart first). <strong>Completing this 5-minute easier version counts as a full Pass!</strong></p>
<p><strong>Harder version (for learners ready to stretch):</strong> Also tape a 4-bullet sticky note next to your phone lens, record your 3-minute capstone talk (Rung 1 private video or Rung 2 shared with your partner; max 2 takes), and send a 3-line summary to your accountability partner (or Tier-0 self-chat).</p>
<p><strong>Done when:</strong> You hold either (a) your 7-area snapshot/diff + saved <code>d90_capstone</code> (or <code>mini_check</code>) audio + 3 neutral observation lines (Standard), OR (b) your 2–3 priority scores + 1 Keep + 1 Drop line written down (Easier version).</p>

<h3>📝 Journal prompts</h3>
<p>Spend 3–5 quiet minutes tonight writing honestly without judging yourself:</p>
<ol>
  <li><strong>The quiet win you almost overlooked:</strong> Looking at your Day-1 vs. Day-90 data (and audio), what is ONE small behavioral shift from the past 90 days that your inner critic tried to minimize — yet really did make your semester or work calmer?</li>
  <li><strong>What a setback taught your system:</strong> Think of the hardest week in your 90 days (exams, illness, slump). What did you learn about how to restart or protect your energy that will make Cycle 2 lighter?</li>
  <li><strong>0–10 Clarity Check (track across cycles):</strong> On a scale from <strong>0 to 10</strong>, how clearly can you see <em>concrete, verifiable behavioral evidence</em> of your effort over these 90 days right now (0 = I only judge myself by mood and mistakes; 10 = I can point calmly to real logs, habits, and audio proof, dips included)? Write one sentence explaining your number.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <p><strong>Build and archive your complete Day-90 Capstone Closing Pack (~60 minutes total — split into 2–3 sittings of 15–25 minutes so you never rush; on paper or phone, no coding needed):</strong></p>
  <ol>
    <li><strong>Sitting 1a — Re-score all 7 areas &amp; summarize 13 weeks (15 min):</strong> Blind-score the past 14 days, place your Day-1 baseline beside it to calculate all 7 deltas, tally Week-13 real-week counts and total active days out of 90 (<code>[X]/[o]/[E]/[R]</code>), and write a 2-sentence neutral headline. (If not on Day 90 yet or returning after a gap, run this on your last 14 days with whatever records you have.)</li>
    <li><strong>Sitting 1b — Record &amp; complete your A/B Audio Diff Card (10 min):</strong> Record 1 take of the Lesson 0.1 passage + the same two Lesson 0.1 free-speech prompts, save as <code>YYYY-MM-DD_d90_capstone</code> (or <code>mini_check</code>), listen back-to-back against Day 1 (or 20s vs. 20s if shy), and fill the 5 neutral rows.</li>
    <li><strong>Sitting 2 — Record your 3-Minute Capstone Talk (15 min):</strong> Draft your 4-bullet cue card, set up your phone, pick your exposure rung (<strong>Rung 0</strong> 90s private audio-only is a valid starter; <strong>Rung 1</strong> 3-min private video is standard; <strong>Rung 2</strong> partner share optional), record in <strong>max 2 takes</strong> (~6 min of recording time alone), and review once with the 5-point neutral check.</li>
    <li><strong>Sitting 3 — Run Keep / Drop / Tweak Audit (10 min) &amp; Lock Cycle-2 Blueprint (10 min):</strong> Sort your Cycle-1 tools into Keep (Maintenance), Tweak, and Drop (at least 1 item dropped!), set your optional 3–7 day Maintenance Breather dates, and draft your One-Page Cycle-2 Blueprint (10–15 min Maintenance Core + 1–2 promoted priorities inside 45 min/day + If–Then cue + 4-line WOOP + 0–4 weekly rubric + renewed Tier-1 partner or Tier-0 self-chat check-in).</li>
  </ol>
  <p><strong>Done when:</strong> All four tangible artifacts — (1) 7-area diff sheet, (2) saved <code>d90_capstone</code> (or <code>mini_check</code>) audio + A/B diff note, (3) saved capstone recording (Rung 0, 1, or 2), and (4) Keep/Drop audit + One-Page Cycle-2 Blueprint with WOOP, 0–4 rubrics, and a concrete Day-91 start date — are saved together in your <code>cycle-1-archive</code> folder or notebook across 2–3 calm sittings.</p>
</div>

<h3>❓ Quick self-check</h3>
<p><strong>Question 1:</strong> <strong>Huy (fictional example)</strong> reaches Day 90. His Procrastination score climbed from <code>3/10</code> to <code>6/10</code> and Speaking Up climbed from <code>2/10</code> to <code>5/10</code> (he now asks 1–2 questions a week in lab). However, he still crashed in Week 6 during midterms and still feels butterflies before talking, so he thinks: <em>"I am nowhere near 9/10 and I am still quiet — clearly this 90-day plan failed."</em> He plans to skip the Day-90 audio check and quit. What is the trap, and what should Huy do instead?</p>
<div class="callout ok">
  <p><strong>Answer:</strong> Huy fell into <strong>all-or-nothing thinking</strong> (CBT distortion) plus expecting introversion or nervousness to vanish completely. A <code>+3</code> behavioral jump in both priority areas — despite a Week-6 midterm crash — is solid, measurable growth, and Lally et al. (2010) showed habits take a wide range (18–254 days) to become automatic. Huy should compare his Day-1 and Day-90 data/audio side-by-side, celebrate his concrete wins without self-criticism, keep his working anchors, and either carry one priority gently into Cycle 2 or shift it to maintenance.</p>
</div>

<p><strong>Question 2:</strong> <strong>Mai (fictional example)</strong> had a strong Cycle 1 running 45 minutes/day on Discipline and Speaking Up. Excited on Day 90, she decides to skip any breather, keep all 45 minutes of Cycle-1 routines unchanged, <em>and</em> stack 45 brand-new minutes for three new priorities (Conversation, Hanoi Voice, and Initiative = 90 minutes/day total) starting tomorrow at 06:00. What is likely to happen, and how should she redesign Cycle 2?</p>
<div class="callout ok">
  <p><strong>Answer:</strong> Mai is walking straight into the <strong>planning fallacy</strong> (Kahneman &amp; Tversky, 1979; Buehler et al., 1994) and the <strong>"stack instead of prune"</strong> trap — a 90-minute daily load across five areas will crack the first busy exam or project week. Instead, she should run a <strong>Keep / Drop / Tweak Audit</strong>, graduate her steady Cycle-1 habits into a <strong>10–15 minute Maintenance Core</strong>, take a clean 3–7 day Maintenance Breather, and promote only <strong>1–2 new priorities</strong> so her entire Cycle 2 stays safely inside the same sustainable <strong>45-minute/day budget</strong>.</p>
</div>

<p><strong>Question 3:</strong> <strong>Quang (fictional example)</strong> is very shy on camera. He thinks the 3-minute capstone video means he must memorize a flawless speech, deliver it in one perfect take, and post it on Facebook so classmates judge him — so he puts it off for five days. How can Quang apply the spotlight effect and graded exposure here?</p>
<div class="callout ok">
  <p><strong>Answer:</strong> First, the <strong>spotlight effect</strong> (Gilovich et al., 2000) reminds Quang that people notice minor stumbles far less than our inner critic assumes — and nobody is asking him to post online! Second, using <strong>graded exposure</strong> (Wolpe; NICE CG159), he should pick a lower valid rung: <strong>Rung 0 (90-second private audio-only)</strong> or <strong>Rung 1 (3-minute private video kept strictly on his phone)</strong>, tape a 4-bullet sticky note next to the lens instead of memorizing a script, and cap himself at <strong>max 2 takes</strong> (pausing 1 second and continuing if he stumbles).</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Day-1 vs. Day-90 diff</span><span class="v">Side-by-side comparison of your 7-area behavioral scores, real-week counts, and 13-week log against your frozen Day-1 baseline.</span></div>
  <div class="kv"><span class="k">A/B audio comparison</span><span class="v">Playing your Day-1 and Day-90 voice recordings back-to-back using the same passage to check volume, pace, clarity, and composure neutrally.</span></div>
  <div class="kv"><span class="k">3-minute capstone talk</span><span class="v">A structured 4-block recorded presentation (Baseline, System + Setback, Proof, Next 90 Days) practiced on a graded exposure rung.</span></div>
  <div class="kv"><span class="k">Keep / Drop / Tweak audit</span><span class="v">A quarterly retrospective that graduates steady habits to maintenance, redesigns clunky ones, and retires high-friction dead weight.</span></div>
  <div class="kv"><span class="k">Maintenance Mode</span><span class="v">A lighter 10–15 min/day core routine that protects established Cycle-1 gains without consuming your whole daily budget.</span></div>
  <div class="kv"><span class="k">Moral licensing</span><span class="v">The qualitative tendency (Monin &amp; Miller, 2001) to give yourself permission to let go right after doing something positive.</span></div>
  <div class="kv"><span class="k">Cycle 2 (Days 91–180)</span><span class="v">Your next 90-day plan combining a Maintenance Core with 1–2 promoted priorities inside the same realistic 45-minute daily clock.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Measure behavior, not mood:</strong> Re-scoring all seven areas blindly against your Day-1 baseline and 13-week ledger protects real +2/+3 gains from all-or-nothing self-criticism.</li>
  <li><strong>Compare your ears with A/B audio:</strong> Recording the exact same Lesson 0.1 passage and two free-speech prompts on Day 90 and playing them beside Day 1 makes slow changes in volume, pace, and clarity easier to compare (not hearing a big change yet is normal too) — while honoring your hometown accent as part of who you are.</li>
  <li><strong>Speak your journey in 3 structured minutes:</strong> Use the 4-block cue card (Baseline → System + Setback → Proof → Next 90 Days), pick an honest exposure rung (even Rung 0 private audio or Rung 1 private video counts), and stop at max 2 takes.</li>
  <li><strong>Prune before you add:</strong> Run a Keep / Drop / Tweak audit and drop at least one high-friction ritual so your system gets lighter and smarter every quarter instead of heavier.</li>
  <li><strong>Protect your budget in Cycle 2:</strong> Take an optional 3–7 day Maintenance Breather (a course suggestion so you rest while keeping light daily cues), graduate steady Cycle-1 habits into a 10–15 minute Maintenance Core, and promote just 1–2 parked areas inside the same 45-minute/day clock.</li>
  <li><strong>You are no longer starting from zero:</strong> Finishing these 90 days does not erase introversion — it proves that you can build systems, recover from setbacks, speak clearly when it counts, and keep upgrading yourself calmly for years to come.</li>
</ul>

<a class="link-card" href="https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">NHS — Mental health self-help guides, tools and activities</span><span class="lc-sub">Practical, evidence-based CBT self-monitoring and reflection resources to keep supporting your steady growth beyond Day 90.</span></span>
</a>
<a class="link-card" href="https://www.toastmasters.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🎤</span>
  <span class="lc-body"><span class="lc-title">Toastmasters International — Public speaking practice club</span><span class="lc-sub">A public-speaking club founded in 1924 — an optional place to practice speaking and receive peer feedback (not research evidence).</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Spotlight_effect" target="_blank" rel="noopener">
  <span class="lc-ico">💡</span>
  <span class="lc-body"><span class="lc-title">Spotlight effect (Gilovich, Medvec &amp; Savitsky, 2000)</span><span class="lc-sub">Overview of why people overestimate how closely others notice minor slips — helpful whenever recording a video or presenting feels intimidating.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Implementation_intention" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Implementation intention (if–then planning, Gollwitzer)</span><span class="lc-sub">Reference on anchoring your promoted Cycle-2 priorities to exact time-and-place cues so Days 91–180 run smoothly without relying on hype.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.4 · Dự án cuối khoá: 90 ngày thay đổi</span>
<h2>Khép lại Ngày 90 bằng bằng chứng thật, bài nói 3 phút điềm tĩnh và kế hoạch 90 ngày tiếp gọn nhẹ hơn để thay đổi ở lại lâu dài</h2>
<p class="lead">Chạm mốc Ngày 90 không phải buổi lễ tốt nghiệp để bạn tung cuốn sổ lên trời rồi hy vọng các thói quen mới sẽ tự sống mãi. Nếu không có một buổi tổng kết bài bản, ngay cả những tiến bộ rất thật cũng dễ mờ dần vì bộ não có xu hướng nhớ rõ vài tuần bạn trượt nhịp hơn là hàng chục buổi tối lặng lẽ bạn vẫn ngồi vào bàn. Trong bài cuối khoá này, bạn sẽ chấm lại cả bảy mảng hành vi so với điểm xuất phát Ngày 1, nghe đối chiếu bản ghi âm Ngày 1 và Ngày 90 liền nhau, ghi hình bài nói 3 phút chân thực về hành trình của mình, chạy bảng kiểm toán Điều giữ lại – Điều bỏ – Điều chỉnh, và thiết kế kế hoạch 90 ngày tiếp theo (Vòng 2) vẫn nằm gọn trong quỹ 45 phút mỗi ngày.</p>

<div class="note-ct">
  <p><strong>Vị trí của Bài 9.4 trong toàn khoá:</strong> Bạn đã khoá bản thiết kế 90 ngày ở <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-1-thiet-ke">Bài 9.1</a>, hiệu chỉnh hằng tuần vào tối Chủ nhật ở <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-2-check-in">Bài 9.2</a>, và vượt qua bức tường Tuần 3–6, mùa thi, cơn ốm hay dịp về quê ở <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-3-vuot-tuong">Bài 9.3</a>. Hôm nay là buổi <strong>bảo vệ và bàn giao mốc 90 ngày</strong>: bạn đo lại sự thay đổi hành vi so với <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-0-1-tu-danh-gia">Bài 0.1</a>, đóng gói bằng chứng thật để dùng cho lớp học, kỳ OJT (thực tập tại doanh nghiệp) và phỏng vấn, rồi chuyển hệ thống êm ái sang 90 ngày kế tiếp.</p>
</div>

<div class="callout ok">
  <p><strong>Chưa tới Ngày 90 — hoặc đã bỏ dở nhiều tuần giữa chừng? Bạn vẫn học và làm bài này được ngay:</strong></p>
  <ul>
    <li><strong>Nếu bạn đang đọc trước (chưa tới Ngày 90):</strong> Rất tốt! Hãy đọc lướt để hình dung rõ vạch đích Ngày 90, đặt ngay một lịch hẹn 60 phút "Tổng kết Ngày 90" vào điện thoại, và làm thử một bản <strong>tổng kết nhỏ trên 14 ngày gần nhất</strong> (lưu tệp ghi âm thử là <code>YYYY-MM-DD_mini_check</code> thay vì <code>d90_capstone</code>).</li>
    <li><strong>Nếu bạn đứt nhịp nhiều tuần hoặc không còn tệp Ngày 1:</strong> Bạn <em>không</em> cần chuỗi 90 ngày hoàn hảo hay tệp ghi âm Ngày 1 mới được tổng kết. Cứ chấm điểm hôm nay với đúng số liệu hay ghi chép đang có (dù chỉ 10 ngày có làm vẫn là dữ liệu thật), chạy nhanh bảng Giữ/Bỏ/Điều chỉnh xem chỗ nào từng vướng, hoặc quay lại <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-3-vuot-tuong">Bài 9.3 — Vượt qua bức tường tụt nhịp</a> để tái khởi động nhẹ nhàng trước khi khoá Vòng 2.</li>
  </ul>
</div>

<h3>🧭 Vì sao điều này quan trọng</h3>
<p>Hãy hình dung điều rất hay xảy ra với nhiều sinh viên IT hướng nội khi kết thúc một học kỳ hay một chặng 3 tháng cố gắng thay đổi. Thực tế bạn đã đổi nhiều thứ rất thật: bạn không còn để bài lab tới 23h59 mới làm, bạn đã góp ý điềm tĩnh được vài lượt trong buổi họp nhóm, hay đã luyện nói rõ chữ ba buổi mỗi tuần. Thế nhưng tới Ngày 90, bạn ngoái lại, thấy mình vẫn còn hơi hồi hộp trước lúc thuyết trình và từng có một tuần vỡ nhịp khi bị sốt ở Tuần 5, thế là giọng phê bình trong đầu phán ngay: <em>"Mình vẫn chưa thành người hướng ngoại hoạt bát, chắc 90 ngày vừa rồi cũng chẳng ăn thua mấy."</em> Bạn gấp cuốn sổ lại, tự cho mình "nghỉ xả hơi ít bữa" rồi nghỉ luôn hai tháng, và những thói quen cũ lặng lẽ quay về.</p>
<p>Bỏ qua bước tổng kết Ngày 90 kéo theo ba cái giá âm thầm:</p>
<ul>
  <li><strong>Bạn tự tay xoá sạch bằng chứng tiến bộ của chính mình:</strong> Thay đổi từng ngày diễn ra chậm nên đứng từ bên trong rất khó nhận ra; nếu không đặt số liệu Ngày 1 cạnh số liệu Ngày 90, não bạn sẽ dễ dàng gạt bỏ bước nhảy +2 hay +3 điểm hành vi là "chẳng đáng kể".</li>
  <li><strong>Bạn đánh rơi câu chuyện đắt giá nhất khi đi OJT và phỏng vấn:</strong> Nhà tuyển dụng và mentor (người hướng dẫn) đánh giá rất cao những câu chuyện có thật về việc bạn nhận ra nút thắt, dựng hệ thống hằng tuần, vượt qua một đợt tụt nhịp và đo được kết quả — nhưng nếu chưa từng gom số liệu và nói thành lời trong 3 phút, tới buổi đánh giá cuối kỳ bạn chỉ biết nói <em>"em thấy mình cũng tạm ổn ạ"</em>.</li>
  <li><strong>Bạn dễ rơi vào một trong hai thái cực: buông sạch hoặc ôm quá tải:</strong> Không có bảng kiểm toán điều giữ lại / điều bỏ và bước chuyển tiếp sang Vòng 2, nhiều bạn hoặc thả phanh vì "xong 90 ngày rồi", hoặc nhồi thêm 3 mục tiêu mới đè lên nguyên 45 phút cũ rồi kiệt sức chỉ sau hai tuần.</li>
</ul>
<p>Hãy liên tưởng Ngày 90 giống buổi đóng một đợt phát hành phần mềm sau 3 tháng. Không đội kỹ sư tử tế nào tắt máy ngay khoảnh khắc vừa đẩy dòng code cuối cùng: họ chạy lại bài đo hiệu năng so với mốc Ngày 1, trình bày bản demo 3 phút những gì đã làm được, họp hồi cứu xem quy trình nào nên giữ hay bỏ, rồi mới mở chặng tiếp theo thật gọn. Học xong bài này, bạn sẽ cầm trên tay bốn sản phẩm tổng kết rõ ràng: <strong>Bảng đối chiếu 7 mảng Ngày 1 – Ngày 90</strong>, <strong>Phiếu so âm thanh A/B</strong>, <strong>Bản ghi bài nói 3 phút về hành trình</strong>, và <strong>Bản kế hoạch 1 trang cho Vòng 2</strong>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Kết thúc lặng lẽ · 1</span><span class="lz-t">Chấm bằng cảm giác, bỏ quên số liệu</span><span class="lz-d">Chỉ nhớ tuần 5 trượt nhịp hơn là 68 ngày có làm, rồi tự kết luận "vẫn ngại nên chắc chưa đổi gì".</span></div>
  <div class="lz-step"><span class="lz-k">Kết thúc lặng lẽ · 2</span><span class="lz-t">Nghỉ không có lịch quay lại</span><span class="lz-d">"Xong 90 ngày rồi, xả hơi đã" — tín hiệu hằng ngày biến mất, thói quen thức 1 giờ sáng và im lặng quay về.</span></div>
  <div class="lz-step"><span class="lz-k">Tổng kết Ngày 90 · 1</span><span class="lz-t">Đo lại &amp; nghe đối chiếu song song</span><span class="lz-d">Đặt bảng 7 mảng, sổ 13 tuần và bản ghi âm Ngày 1 cạnh Ngày 90 để não thấy dữ liệu cụ thể thay vì tự đoán.</span></div>
  <div class="lz-step"><span class="lz-k">Tổng kết Ngày 90 · 2</span><span class="lz-t">Trình bày, tỉa gọn &amp; mở Vòng 2</span><span class="lz-d">Ghi bài nói 3 phút, lọc điều giữ/bỏ và bước sang Ngày 91–180 nhẹ nhàng trong đúng 45 phút/ngày.</span></div>
</div>

<h3>📊 Chấm lại bảy mảng và đối chiếu với điểm xuất phát Ngày 1</h3>
<p><strong>(a) Nó là gì và mức độ bằng chứng.</strong> Chấm lại Ngày 90 là việc mở đúng <strong>Ảnh chụp điểm xuất phát Ngày 1</strong> (<em>Day-1 frozen baseline</em>) từ <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-0-1-tu-danh-gia">Bài 0.1</a> và <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-1-thiet-ke">Bài 9.1</a>, chấm lại cả bảy mảng trên <em>cùng</em> thang hành vi 0–10, cộng thêm số liệu một tuần thật ở Tuần 13 (giờ học tập trung, lượt phát biểu/góp ý, cuộc trò chuyện thật) và tổng hợp sổ theo dõi 13 tuần (tổng số ngày hoạt động trên 90 ngày và số tuần đạt ngưỡng rubric). Hãy tách rạch ròi từng cơ sở nghiên cứu và nhãn bằng chứng:</p>
<ul>
  <li><strong>Tự theo dõi hành vi và kiểm tra lối nghĩ méo mó (khung CBT — liệu pháp nhận thức hành vi, Aaron Beck thập niên 1960; tài liệu tự trợ giúp của NHS — bằng chứng mạnh cho CBT lâm sàng, ứng dụng tự trợ giúp thực hành ở đây):</strong> Đặt hành vi ghi bằng giấy mực của Ngày 1 cạnh Ngày 90 giúp chặn lối nghĩ <strong>"tất cả hoặc không"</strong> (<em>all-or-nothing thinking</em> — <em>"chưa được 10/10 tức là thất bại"</em>) bằng dữ liệu kiểm chứng được.</li>
  <li><strong>Thời gian để thói quen thành tự động dao động rất rộng (Lally và cộng sự, 2010 — <em>European Journal of Social Psychology</em>, 96 người — mức bằng chứng: vừa):</strong> Hành vi đời thường cần trung vị khoảng <strong>66 ngày</strong> để dần tự động hoá, nhưng độ dao động ở từng người rất lớn, từ <strong>18 đến 254 ngày</strong>, và bỏ lỡ một lần không làm hỏng quá trình. Tới Ngày 90, sẽ có thói quen đã chạy khá êm, còn thói quen khó hơn vẫn cần lời nhắc — đó là quy luật bình thường, không phải bạn kém.</li>
  <li><strong>Tự tha thứ khi nhìn lại những tuần trượt (Wohl, Pychyl &amp; Bennett, 2010 — mức bằng chứng: vừa):</strong> Nghiên cứu cho thấy sinh viên tự tha thứ nhiều hơn cho lần trì hoãn trước kỳ thi giữa kỳ thì ít trì hoãn hơn ở kỳ thi sau. Ghi nhận trung thực những tuần tụt điểm mà không tự kết tội giúp bạn có đà bước sang Vòng 2.</li>
  <li><strong>Lưu ý về các mốc điểm của khoá:</strong> Bảng 7 mảng thang 0–10 và khung đọc chênh lệch <code>+2</code> / <code>+3</code> dưới đây là <strong>công cụ thiết kế thực hành của khoá</strong>, không phải ngưỡng chẩn đoán y khoa.</li>
</ul>

<p><strong>(b) Vì sao đặt bảng đối chiếu cạnh nhau lại hiệu quả (liên tưởng đời thường).</strong> Nếu bạn mất ba tháng tối ưu một truy vấn cơ sở dữ liệu chạy chậm, chẳng bao giờ bạn kết luận bằng cách nói <em>"Ừm, hôm nay nhìn trang web vẫn thấy hơi chậm."</em> Bạn chạy lệnh so sánh thay đổi (<code>git diff</code>) và đặt bản đo hiệu năng Ngày 1 cạnh bản đo Ngày 90: giảm từ 900 ms xuống 280 ms là thắng lợi cực rõ dù chưa xuống tới 10 ms. Bảng so sánh Ngày 1 – Ngày 90 chính là bản đo hiệu năng cá nhân — biến nỗ lực âm thầm hằng ngày thành con số mà chính bạn có thể tin được.</p>

<table>
  <thead>
    <tr>
      <th>Mức đổi điểm Ngày 90</th>
      <th>Thường nói lên điều gì (đọc trung tính)</th>
      <th>Bước đi khôn ngoan tiếp theo</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>+2 đến +4 ở Mảng Ưu Tiên</strong></td>
      <td>Hệ thống hằng ngày đã chạy thật. Hành vi cụ thể thay đổi rõ rệt so với Ngày 1.</td>
      <td>Ăn mừng gọn gàng; cân nhắc chuyển mảng này sang <strong>Chế độ Bảo trì</strong> nhẹ hơn ở Vòng 2.</td>
    </tr>
    <tr>
      <td><strong>+1 đến +2 ở Mảng Tạm Gác</strong></td>
      <td>Có thể là <strong>hiệu ứng lan toả</strong> từ các mảng ưu tiên, nhưng cũng có thể do cách bạn tự chấm thay đổi hoặc hoàn cảnh học kỳ đỡ căng hơn.</td>
      <td>Ghi lại hành vi cụ thể sau con số đó — điểm tự chấm của một người không có nhóm đối chứng nên không chứng minh được nhân quả; hãy xem đây là tín hiệu tích cực để tham khảo.</td>
    </tr>
    <tr>
      <td><strong>0 hoặc +1 ở Mảng Ưu Tiên</strong></td>
      <td>Hoặc hành vi đó phức tạp (nhớ khoảng 18–254 ngày của Lally và cộng sự), hoặc bậc đặt hơi cao, hoặc học kỳ có biến cố lớn.</td>
      <td>Xem lại sổ 13 tuần: nếu bạn vẫn bám đều, hãy giữ mảng này sang Vòng 2 với <strong>bậc nhỏ hơn, thiết kế lại</strong> — đừng gọi là thất bại.</td>
    </tr>
    <tr>
      <td><strong>-1 ở bất kỳ mảng nào</strong></td>
      <td>Thường là <strong>lệch thước đo</strong> (Ngày 90 bạn chấm nghiêm và thật hơn Ngày 1) hoặc vừa trải qua tháng thi/OJT quá dày.</td>
      <td>Kiểm lại số hành vi thực tế trước; cân nhắc đưa mảng này lên làm Ưu tiên 1 của Vòng 2 nếu cần.</td>
    </tr>
  </tbody>
</table>

<p><strong>(c) Cách làm từng bước buổi chấm lại 15 phút vào Ngày 90:</strong></p>
<ol>
  <li><strong>Úp tờ điểm Ngày 1 lại trong 5 phút đầu:</strong> Tự chấm cả bảy mảng từ 0 đến 10 dựa <em>hoàn toàn trên hành vi quan sát được trong 14 ngày gần nhất</em> (ví dụ: bao nhiêu tối ngồi vào bàn đúng giờ, bao nhiêu lượt góp ý, bao nhiêu cuộc trò chuyện thật). Viết một dòng bằng chứng ngắn cạnh mỗi điểm.</li>
  <li><strong>Mở Ảnh chụp điểm xuất phát Ngày 1 đặt ngay bên cạnh:</strong> Tính đúng mức chênh lệch (<code>Chênh</code>) cho từng mảng và tổng điểm trên 70.</li>
  <li><strong>Cộng số liệu tuần thật Tuần 13 và tổng kết sổ 13 tuần:</strong> Đếm tổng số ngày có hoạt động trên 90 ngày (tính cả ngày đủ <code>[X]</code>, ngày bản sàn 10 phút <code>[o]</code>, Chế độ Mùa Thi <code>[E]</code> và ngày Tái khởi động <code>[R]</code>), số ngày tạm dừng có hẹn <code>[P]</code>, và số tuần trên 13 tuần đạt ngưỡng rubric.</li>
  <li><strong>Chốt một tiêu đề trung tính dài 2 câu:</strong> Nêu một bước tiến rõ ràng và một mảng còn đang đi tiếp — không tự chê bai, không thổi phồng.</li>
</ol>

<p><strong>(d) Ví dụ mẫu đã điền — Bảng đối chiếu Ngày 1 và Ngày 90 của Minh (ví dụ hư cấu):</strong> Nối tiếp trọn vẹn hành trình của <strong>Minh (ví dụ hư cấu, sinh viên IT năm 3 tại Hà Nội)</strong> từ Bài 9.1, 9.2 và 9.3. Nhớ lại Minh xuất phát ở <code>28/70</code>, chọn 2 mảng chính (Kiểm soát trì hoãn + Dám nói) và 1 nhánh nhẹ (Giọng nói rõ ràng), từng gặp trận sốt + 4 ngày né tránh ở Tuần 5 (<code>0/12</code>), dùng tái khởi động 3 bước ở Tuần 6, bật Chế độ Mùa Thi ở Tuần 7 (<code>9/12</code>) rồi đi đều tới hết Tuần 13. Hãy nhìn bức tranh Ngày 90 rất đời thường — không thần kỳ nhưng cực kỳ vững:</p>

<pre><code class="language-text">BẢNG ĐỐI CHIẾU NGÀY 1 &lt;-&gt; NGÀY 90 — MINH (VÍ DỤ HƯ CẤU, SV IT NĂM 3)
Chặng Vòng 1: 2026-12-07 (Ngày 1) -&gt; 2027-03-06 (Ngày 90) | 13 tuần

1. SO SÁNH 7 MẢNG HÀNH VI (thang 0-10, chấm theo 14 ngày gần nhất)
   Mảng                         Ngày 1  Ngày 90  Chênh  Bằng chứng hành vi Ngày 90
   -----------------------------------------------------------------------------------
   1. Kỷ luật (tạm gác)           4       6       +2    Ngồi bàn 19h30 5-6 tối/tuần; ngủ &lt;=23h30
   2. Trì hoãn (UT1 Chính)        3       7       +4    Qua môn backend học lại; SWP391 đúng hạn
   3. Tự tin (tạm gác)            4       6       +2    Giữ sổ thắng lợi; bớt run hẳn trước demo
   4. Dám nói (UT2 Chính)         3       6       +3    2-3 lượt góp ý thành tiếng/tuần ở nhóm &amp; lớp
   5. Trò chuyện (tạm gác)        5       6       +1    Nói chuyện tự nhiên hơn với nhóm SWP391 &amp; Kiên
   6. Giọng nói (UT3 Nhẹ)         5       7       +2    Âm lượng đều, giọng Hà Nội rõ hơn khi họp
   7. Chủ động (tạm gác)          4       6       +2    Chủ động chốt bảng việc SWP391; email sớm thầy
   -----------------------------------------------------------------------------------
   TỔNG ĐIỂM                    28/70   44/70    +16    (Tiến bộ thật — vẫn là người hướng nội!)

2. SỐ LIỆU MỘT TUẦN THẬT (đếm hành vi 7 ngày)
   - Giờ học tập trung/tuần:    6,0 giờ  -&gt; 12,5 giờ (không thức trắng chạy hạn 6 tuần liền)
   - Lượt nói ý kiến/tuần:      1 (Bậc 1)-&gt; 3 lượt nói thành tiếng (Bậc 2) ở lớp &amp; họp nhóm
   - Cuộc trò chuyện thật/tuần: 3        -&gt; 5 cuộc (chủ yếu 1-1 hoặc nhóm nhỏ, đúng sức mình)

3. TỔNG KẾT SỔ 13 TUẦN (ghi trung thực — giữ nguyên cả Tuần 5 tụt nhịp)
   - Số ngày có hành động (X/o/E/R): 68 / 90 ngày (76% — gồm 11 tối chạy bản sàn 10 phút)
   - Tạm dừng hợp lệ [P]:            5 ngày (3 ngày sốt Tuần 5 + 2 ngày nghỉ cùng gia đình)
   - Ngày trượt không hẹn [-]:       17 ngày (4 ngày né Tuần 5 + vài ngày lẻ)
   - Số tuần đạt ngưỡng &gt;= 9/12:     9 / 13 tuần (T1 9, T2 7, T3 10, T4 10, T5 0, T6 6, T7 9...)

4. TIÊU ĐỀ TRUNG TÍNH 2 CÂU
   "Sau 90 ngày mình đi từ thói quen chạy hạn 23h59 và im lặng trong họp sang nhịp học 19h30
   đều đặn và 2-3 lượt góp ý điềm tĩnh mỗi tuần — kể cả sau cú rơi 0/12 ở Tuần 5. Mình vẫn
   là người hướng nội thích yên tĩnh, và giờ mảng Chủ động khi OJT + Trò chuyện đã sẵn sàng cho Vòng 2."</code></pre>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Tự gạt bỏ mức tăng +16 điểm chỉ vì chưa đạt 10/10 hoặc chưa thành người hướng ngoại.</strong> Nhiều bạn hay ngại nhìn con số <code>6/10</code> ở mảng Dám nói rồi thở dài: <em>"Trước lúc phát biểu tim mình vẫn đập nhanh, vậy là chưa thành công rồi."</em> Hãy nhớ hai sự thật từ Mục 0 và Chương 3: hướng nội không phải lỗi cần sửa (Susan Cain, 2012), còn tự tin là kết quả theo sau hành động lặp lại chứ không phải chuyện xoá sạch cảm giác hồi hộp. Đi từ 0 lần phát biểu lên 2–3 lượt góp ý điềm tĩnh mỗi tuần là một bước nhảy hành vi rất lớn — đừng để lối nghĩ "tất cả hoặc không" tước mất nó.</p>
</div>

<p><strong>(e) Nếu một mảng ưu tiên hầu như không tăng (0 hoặc +1), hoặc bạn làm mất tờ Ngày 1 thì sao?</strong> Nếu lỡ thất lạc tờ điểm Ngày 1, bạn cứ ghi lại 3 dòng ký ức gần đúng về mình của ba tháng trước (có thể đối chiếu thêm tin nhắn cũ, điểm môn kỳ trước hoặc lịch sử bài nộp), chấm thật trung thực cho hôm nay rồi khoá <em>chính hôm nay</em> làm điểm xuất phát cứng cho Vòng 2. Nếu một mảng ưu tiên đứng yên dù bạn đã cố, hãy đọc nó như dòng báo lỗi gỡ rối: xem bậc đặt có quá cao hoặc học kỳ vừa rồi quá dồn việc không, hạ nhỏ bậc xuống rồi mang bình tĩnh sang Vòng 2. Đồng thời, luôn giữ nguyên tắc an toàn quan trọng của khoá: nếu trong thời gian qua bạn thấy buồn chán, trống rỗng, kiệt sức hoặc mất hứng thú phần lớn thời gian trong ngày, gần như mỗi ngày kéo dài <strong>hơn 2 tuần</strong>, hãy đi khám hoặc tìm hỗ trợ chuyên môn (qua bác sĩ, cơ sở y tế, hoặc hỏi Phòng Công tác sinh viên tại cơ sở bạn học về kênh tư vấn tâm lý hiện có) — và đọc lại bình thản <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-3-5-khi-nao-can-giup">Bài 3.5 — Khi nào cần tìm người giúp thật</a>. Nếu có bất kỳ ý nghĩ tự làm hại bản thân nào, hãy tìm giúp <strong>NGAY LẬP TỨC</strong> bằng cách gọi <strong>115</strong> hoặc tới cơ sở y tế gần nhất, đồng thời báo cho người thân tin cậy.</p>

<h3>🎙️ So bản ghi âm Ngày 1 và Ngày 90: bằng chứng tai nghe thật</h3>
<p><strong>(a) Nó là gì và mức độ bằng chứng.</strong> Vào Ngày 90, bạn thu một tệp ghi âm mới dài khoảng <strong>60–90 giây</strong> (<code>YYYY-MM-DD_d90_capstone</code>) bằng <strong>đúng đoạn đọc mẫu và hai câu hỏi nói tự do 30–45 giây</strong> của <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-0-1-tu-danh-gia">Bài 0.1</a>, sau đó bật Ngày 1 và Ngày 90 nghe liền nhau theo bảng đối chiếu 5 tiêu chí trung tính. So sánh ghi âm trước–sau là <strong>kỹ thuật tự theo dõi thực hành</strong> quen thuộc trong luyện nói và luyện giọng (không phải thí nghiệm lâm sàng độc lập; mốc 60–90 giây, quy tắc ghi 1 lượt và bảng 5 tiêu chí là gợi ý thực hành khởi đầu). Ngay cả khi bạn <em>không</em> chọn nhánh giọng Hà Nội ở Chương 8, phép so sánh này vẫn giúp bạn tự kiểm tra các điểm như <strong>âm lượng, tốc độ nói, chỗ ngắt hơi và độ dứt khoát cuối câu</strong> (<a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-3-4-bang-chung-tu-tin">Bài 3.4</a>). Còn nếu bạn có luyện Chương 8, hãy luôn nhớ nguyên tắc tôn trọng ở <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-8-1-ban-do-giong">Bài 8.1</a>: giọng quê là bản sắc, không bao giờ là giọng "sai" — bạn chỉ đang kiểm tra khả năng chủ động chuyển mã sang giọng Hà Nội rõ ràng khi ở lớp hay nơi làm việc.</p>

<p><strong>(b) Vì sao nghe đối chiếu A/B giúp dễ so sánh hơn ngoài các con số (liên tưởng đời thường).</strong> Con số trên giấy giúp nhìn xu hướng, còn bật hai bản ghi âm liền nhau giúp tai bạn so sánh trực tiếp cách nói — giống như chuyển A/B một đoạn âm thanh trước và sau khi chỉnh. Vì thay đổi về giọng diễn ra rất chậm qua từng ngày suốt 90 ngày, ta khó tự nhận ra giọng mình đã đều hơi hơn hay đỡ nhỏ dần cuối câu (dẫn truyền qua xương sọ chỉ giải thích vì sao giọng thu âm nghe khác giọng ta tự nghe lúc nói, chứ không giải thích việc khó nhận ra thay đổi chậm). Bật 30 giây Ngày 1 ngay trước 30 giây Ngày 90 giúp dễ so hơn. Còn nếu nghe xong bạn chưa thấy khác biệt rõ — nhất là khi luyện giọng không phải ưu tiên chính — điều đó cũng hoàn toàn bình thường, không phải thất bại; nó đơn giản là một mốc rõ cho chặng sau.</p>

<p><strong>(c) Cách ghi âm và chạy Phiếu So Âm Thanh A/B trong khoảng 10 phút:</strong></p>
<ol>
  <li><strong>Giữ bối cảnh giống Ngày 1:</strong> Ngồi ở góc tương đối yên tĩnh, cầm điện thoại cách miệng khoảng một gang tay (15–20 cm), hơi chếch sang bên để hơi thở không đập vào micro.</li>
  <li><strong>Ghi ĐÚNG MỘT LƯỢT trung thực (60–90 giây):</strong> Đọc lại đúng đoạn văn mẫu ở Bài 0.1 theo tốc độ tự nhiên (~40 giây), rồi nói tự do 30–45 giây trả lời <strong>đúng hai câu hỏi của Bài 0.1</strong> để phép so A/B cùng đề bài: <em>(1) "Tháng này môn học, đồ án nhóm hay kế hoạch thực tập nào đang làm mình bận nhất?"</em> và <em>(2) "Trong 90 ngày tới, có một tình huống cụ thể nào mình mong sẽ nói rõ ràng và bình tĩnh hơn?"</em> Lưu tên tệp <code>YYYY-MM-DD_d90_capstone</code> vào thư mục <code>90-day-voice/00-milestones/</code> (<a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-0-2-bo-do-nghe">Bài 0.2</a>). (Nếu bạn muốn nói thêm về điều cảm nhận rõ nhất sau 90 ngày, hãy thu thành một tệp riêng ngắn khác hoặc để dành cho bài nói 3 phút ở mục tiếp theo.)</li>
  <li><strong>Nghe liền Ngày 1 rồi Ngày 90 ĐÚNG MỘT LẦN:</strong> Đừng bấm dừng liên tục để soi lỗi nhỏ. Hãy nghe như một kỹ thuật viên âm thanh trung tính kiểm tra năm cần gạt: (1) Âm lượng &amp; cuối câu, (2) Tốc độ &amp; chỗ ngắt, (3) Độ rõ phụ âm/vần cuối, (4) Độ đều giọng Hà Nội (tuỳ chọn — chỉ chấm nếu có luyện Chương 8), và (5) Sự điềm tĩnh khi nói tự do.</li>
  <li><strong>Bậc nhỏ hơn nếu bạn vẫn rất ngại nghe lại giọng mình:</strong> Chỉ bật <em>20 giây đầu</em> của Ngày 1 nối ngay với <em>20 giây đầu</em> của Ngày 90, rồi viết 3 dòng nhận xét trung tính ngắn (ví dụ: "cuối câu đỡ nhỏ hơn", "bớt nói vội", "hơi đều hơn"). Làm vậy đã đạt trọn vẹn.</li>
</ol>

<p><strong>(d) Ví dụ mẫu đã điền — Phiếu So Âm Thanh A/B Ngày 1 – Ngày 90 của Minh (ví dụ hư cấu):</strong></p>

<pre><code class="language-text">PHIẾU SO ÂM THANH A/B — MINH (VÍ DỤ HƯ CẤU, SO GIỌNG 90 NGÀY)
Tệp A (Ngày 1):  2026-12-07_d01_baseline.m4a  (1 phút 18 giây — ghi tại phòng trọ)
Tệp B (Ngày 90): 2027-03-06_d90_capstone.m4a  (1 phút 26 giây — ghi tại phòng trọ)
Nội dung thu:    Đúng đoạn đọc mẫu Bài 0.1 + 40 giây nói tự do (ghi đúng 1 lượt)

TIÊU CHÍ                  NGÀY 1 (TỆP A)                    NGÀY 90 (TỆP B)
----------------------------------------------------------------------------------------
1. Âm lượng &amp; cuối câu    Đầu câu rõ; 3 chữ cuối của câu    Âm lượng giữ đều tới hết câu;
                          dài hay tụt nhỏ hẳn xuống.        kết câu gọn, nghe dứt khoát hơn.
2. Tốc độ &amp; chỗ ngắt      Đọc ổn, sang nói tự do thì vội    Chậm lại rõ hơn; biết dừng
                          và nhanh hẳn lên khi tìm ý.       0,5 giây thay vì "ờ... ờ...".
3. Độ rõ chữ              Hay nuốt vài âm cuối lúc nói      Tách rõ vần -n/-ng và -t/-c;
                          nhanh.                            người nghe theo dõi nhẹ nhàng hơn.
4. Giọng Hà Nội (Ch 8,    Đang nói hay trộn thanh quê và    Tách khá rõ hỏi/ngã khi đọc; nói
   nhánh tuỳ chọn)        Hà Nội ngay trong một câu.        tự do nhanh lệch nhẹ 1 từ (rất ổn).
5. Sự điềm tĩnh           Nghe hơi căng, giọng như đang     Tự nhiên, bình tĩnh như đang trao
                          sợ làm phiền người nghe.          đổi với bạn cùng nhóm.

MỘT CÂU CHỐT ĐƯA VÀO SỔ THẮNG LỢI:
"Mình không cần giọng như phát thanh viên — mình nghe ra một đồng đội điềm tĩnh, nói rõ
ràng để cả nhóm nghe được trong buổi họp. Về nhà mình vẫn nói giọng quê thoải mái."</code></pre>

<p><strong>(e) Nếu lỡ mất tệp ghi âm Ngày 1, hoặc bản Ngày 90 nghe vẫn còn hơi run thì sao?</strong> Nếu mất Tệp A, hãy kiểm tra xem bạn còn lưu đoạn shadowing (nói đuổi theo mẫu) nào ở Tuần 1–4 (<a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-8-7-ke-hoach-30-ngay">Bài 8.7</a>) hay tin nhắn thoại cũ để so tạm không; nếu không còn, hãy sao lưu kỹ tệp <code>d90_capstone</code> hôm nay lên bộ nhớ đám mây để nó thành mốc xuất phát chắc chắn cho Vòng 2. Nếu đoạn nói tự do vẫn hơi nhanh lúc đang nghĩ ý, hãy ghi nhận điều <em>đã</em> khá hơn (ví dụ: âm lượng lúc đọc đều hơn hẳn) và giữ một mẹo bảo trì nhỏ là "ngắt 1 giây giữa hai ý".</p>

<h3>🎬 Bài nói 3 phút ghi hình về hành trình của bạn (bảo vệ mốc 90 ngày)</h3>
<p><strong>(a) Nó là gì và mức độ bằng chứng.</strong> Để khép lại dự án cuối khoá, bạn ghi lại một <strong>bài nói có cấu trúc dài khoảng 3 phút</strong> (gợi ý 2,5–3,5 phút) kể lại hành trình 90 ngày thật của mình: điểm xuất phát, hệ thống hằng ngày bạn đã chạy (kèm một cú trượt bạn vượt qua), bằng chứng cụ thể ở Ngày 90, và điều bạn giữ/bỏ cho chặng tiếp theo. Vì sao nên nói thành lời và ghi hình thay vì chỉ viết trong sổ? Bởi việc nén 90 ngày thành một câu chuyện ngắn nói trôi chảy vừa củng cố cảm giác làm chủ của chính bạn, vừa là buổi tập trực tiếp cho bảo vệ đồ án, tổng kết OJT và phỏng vấn hành vi. Hãy nhìn rõ từng cơ sở nghiên cứu và nhãn bằng chứng:</p>
<ul>
  <li><strong>Hiệu ứng ánh đèn sân khấu (<em>spotlight effect</em> — Gilovich, Medvec &amp; Savitsky, 2000 — mức bằng chứng: vừa–mạnh):</strong> Trong thí nghiệm kinh điển, sinh viên mặc chiếc áo "đáng xấu hổ" đoán khoảng một nửa người trong phòng chú ý, nhưng thực tế chỉ khoảng một phần tư để ý. Trước ống kính điện thoại, chính hiệu ứng này khiến ta tưởng mỗi lần khựng nửa giây đều lộ rõ mồn một — trong khi người nghe hầu như chẳng bận tâm.</li>
  <li><strong>Tiếp xúc tăng dần (<em>graded exposure</em> — Joseph Wolpe, thập niên 1950–60; hướng dẫn NICE CG159, 2013 — bằng chứng mạnh trong trị liệu tiếp xúc, áp dụng thành thang bậc thực hành ở đây):</strong> Bạn <em>không</em> bị ép đứng lên sân khấu hay đăng video công khai. Bạn chọn bậc thấp nhất hơi thử thách mình một chút, ở lại với cảm giác hơi ngại đó, rồi chỉ nâng bậc khi đã sẵn sàng.</li>
  <li><strong>Khoảng cách được yêu thích (<em>liking gap</em> — Boothby, Cooney, Sandstrom &amp; Clark, 2018 — <em>Psychological Science</em> — mức bằng chứng: vừa cho trò chuyện với người lạ; suy luận chưa được kiểm ở bối cảnh này):</strong> Sau cuộc trò chuyện với người lạ, con người thường đánh giá thấp mức người kia thích mình. Khi áp dụng sang việc chia sẻ bài tự tổng kết 3 phút với bạn bè hay bạn đồng hành, có thể người nghe đón nhận tốt hơn bạn đoán — nhưng đây là suy luận, chưa được nghiên cứu này kiểm chứng trực tiếp.</li>
  <li><strong>Toastmasters International (thành lập năm 1924 bởi Ralph Smedley — một nơi để luyện thêm, không phải bằng chứng nghiên cứu):</strong> Một câu lạc bộ luyện nói trước đám đông thành lập năm 1924 — một địa chỉ ngoài đời thật nếu bạn muốn có thêm môi trường luyện nói và nhận góp ý; việc tổ chức tồn tại lâu không phải bằng chứng nghiên cứu về hiệu quả.</li>
  <li><strong>Lưu ý tham số của khoá:</strong> Mốc <strong>3 phút</strong>, <strong>khung 4 chặng</strong> và <strong>luật tối đa 2 lượt quay</strong> là <strong>gợi ý thực hành của khoá</strong> (bạn hoàn toàn có thể chỉnh thành 90 giây ở lượt đầu tiên).</li>
</ul>

<p><strong>(b) Vì sao khung 4 chặng giúp hết "đơ" trước ống kính (liên tưởng đời thường).</strong> Bật máy quay mà không có dàn ý giống như mở trình soạn thảo trắng trơn trong vòng code trực tiếp mà chưa phác thuật toán — trí nhớ ngắn hạn lập tức quá tải và bạn đứng hình. Dán một tờ giấy nhớ 4 gạch đầu dòng ngay sát ống kính camera hoạt động như đoạn mã giả (<em>pseudocode</em>) gọn gàng: mắt liếc qua từ khoá là não biết ngay chặng kế tiếp, vai bạn lập tức thả lỏng.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Chặng 1 · 0:00–0:35 · Điểm xuất phát</span><span class="lz-v">90 ngày trước mình ở đâu trong 2 câu trung thực + điểm khởi đầu và 2–3 mảng ưu tiên đã chọn.</span></div>
  <div class="lz-layer"><span class="lz-k">Chặng 2 · 0:35–1:30 · Hệ thống &amp; Cú trượt</span><span class="lz-v">Nhịp hằng ngày đã chạy (45 phút + bản sàn 10 phút) + MỘT lần tụt thật (thi, ốm, nản) và cách khởi động lại.</span></div>
  <div class="lz-layer"><span class="lz-k">Chặng 3 · 1:30–2:25 · Bằng chứng Ngày 90</span><span class="lz-v">2–3 kết quả kiểm được (chênh điểm, khác biệt ghi âm, một tình huống thật ở lớp/OJT) — sự thật, không tô hồng.</span></div>
  <div class="lz-layer"><span class="lz-k">Chặng 4 · 2:25–3:00 · Giữ/Bỏ &amp; Vòng 2</span><span class="lz-v">Một điều giữ lại, một điều bỏ đi, và trọng tâm 90 ngày tiếp theo bắt đầu từ tuần tới.</span></div>
</div>

<p><strong>(c) Cách chọn bậc tiếp xúc và ghi hình trong dưới 15 phút:</strong></p>
<ol>
  <li><strong>Chọn đúng bậc tiếp xúc của bạn trước (bậc nhỏ vẫn tính Đạt 100%!):</strong>
    <ul>
      <li><strong>Bậc 0 (Bước đầu cho người rất ngại ống kính):</strong> Ghi <strong>chỉ âm thanh dài 90 giây</strong>, lưu riêng tư trên điện thoại cho một mình bạn nghe.</li>
      <li><strong>Bậc 1 (Chuẩn cuối khoá):</strong> Ghi <strong>video 3 phút</strong> lưu hoàn toàn riêng tư trong thư mục cá nhân — bạn không bao giờ bị bắt đăng lên mạng xã hội.</li>
      <li><strong>Bậc 2 (Chia sẻ với bạn đồng hành):</strong> Gửi video 3 phút (hoặc kể trực tiếp trong 3 phút) cho bạn đồng hành hoặc 1 người bạn tin cậy, xin đúng <em>1 điểm nghe rõ + 1 gợi ý nhỏ</em>.</li>
      <li><strong>Bậc 3 (Ứng dụng ngoài đời thật):</strong> Chuyển khung 3 phút này thành 2 phút chia sẻ trong nhóm học/CLB, buổi tổng kết OJT với mentor, hoặc buổi phỏng vấn hành vi thử.</li>
    </ul>
  </li>
  <li><strong>Viết thẻ nhắc 4 gạch đầu dòng (KHÔNG viết bài văn dài rồi cúi xuống đọc thuộc):</strong> Mỗi chặng chỉ ghi 3–5 từ khoá lên giấy nhớ, dán sát ngay cạnh mắt camera trước để ánh mắt nhìn tự nhiên.</li>
  <li><strong>Kê điện thoại ngang tầm mắt, nơi đủ sáng</strong> (hướng mặt về cửa sổ hoặc đèn bàn), ngồi thẳng thoải mái, thở chậm một nhịp rồi bấm quay.</li>
  <li><strong>Giữ luật "Tối đa 2 lượt quay" (gợi ý thực hành):</strong> Lượt 1 nói liền mạch từ đầu tới cuối — lỡ vấp chữ thì dừng 1 giây rồi nói tiếp y như đang họp thật. Chỉ quay Lượt 2 nếu mất tiếng hoặc quên hẳn một chặng. Tuyệt đối không quay đi quay lại 10 lần vì cầu toàn.</li>
  <li><strong>Xem/nghe lại đúng 1 lần theo bảng kiểm trung tính 5 điểm:</strong> (1) Đồng đội có nghe rõ tiếng mình không? (2) Tốc độ có đủ bình tĩnh để theo kịp không? (3) Có dẫn con số/sự kiện thật không? (4) Có nhắc một lần trượt trung thực mà không tự dìm mình không? (5) Có chốt gọn hướng đi Vòng 2 không?</li>
</ol>

<p><strong>(d) Ví dụ mẫu đã điền — Thẻ nhắc 4 chặng &amp; Bản nói 3 phút của Minh (ví dụ hư cấu, Bậc 1 → Bậc 2):</strong></p>

<pre><code class="language-text">BÀI NÓI TỔNG KẾT 3 PHÚT — MINH (VÍ DỤ HƯ CẤU, SV IT NĂM 3)
Bậc tiếp xúc chọn: Bậc 1 (video riêng tư) -&gt; kể trực tiếp 3 phút với Kiên (Bậc 2)
Thẻ nhắc dán sát ống kính:
  [1] Xuất phát: 28/70, chạy hạn 23h59, 0 lần nói trên lớp -&gt; UT1 Trì hoãn, UT2 Dám nói, UT3 Giọng
  [2] Hệ thống + Trượt: 19h30 45p + sàn 10p | T5 sốt + 4 ngày né (0/12) -&gt; Tái khởi động 3 bước + T7 Mùa thi
  [3] Bằng chứng D90: 44/70, 68/90 ngày, qua môn backend, 2-3 lượt nói/tuần, ghi âm D90 đều hơn
  [4] Tiếp theo: Giữ 19h30 &amp; ngủ 23h30 | Bỏ vẽ bảng màu | Vòng 2 = Chủ động OJT + Kết bạn

BẢN NÓI TỰ NHIÊN (~390 chữ ~= khoảng 2,5 phút, tuỳ tốc độ):
"Chào mình của Ngày 90 — đây là bản tổng kết hành trình 90 ngày vừa qua của mình. Chín mươi
ngày trước, điểm xuất phát trung thực của mình là 28 trên 70. Hai nút thắt lớn nhất lúc đó là
trì hoãn — toàn để bài lab backend và đồ án SWP391 sát hạn mới chạy — và im lặng trong cuộc
họp ngay cả khi nhìn ra lỗi thật. Mình chọn đúng hai mảng chính là Kiểm soát trì hoãn và Dám
nói, kèm một nhánh nhẹ giữ rõ giọng Hà Nội, và chủ động gác bốn mảng còn lại sang sau.

Thay vì chờ có hứng, mình giữ một nhịp rất gọn: 45 phút lúc 19h30, đi ngủ trước 23h30, bản sàn
10 phút cho ngày mệt và nhắn 3 dòng tối Chủ nhật với Kiên. Chuỗi của mình không hề hoàn hảo.
Sang Tuần 5, một trận sốt ba ngày kéo theo bốn ngày ngại mở sổ làm tuần đó về 0 trên 12 điểm.
Hồi trước là mình bỏ luôn rồi. Lần này mình chạy đúng tái khởi động 3 bước: không tự trách,
làm ba tối bản sàn 10 phút, nhắn cho Kiên đúng một dòng báo quay lại, rồi bật Chế độ Mùa Thi
ở Tuần 7 lúc thi thực hành.

Hôm nay ở Ngày 90, số liệu khá rõ ràng. Tổng điểm bảy mảng tăng từ 28 lên 44 trên 70, với
68 trên 90 ngày có hành động. Mình qua môn backend học lại mà không phải thức trắng đêm nào,
nhóm SWP391 giờ nghe mình góp ý hai đến ba lượt mỗi tuần — đi lên từ những dòng nhắn ngắn Bậc 1
ở tháng đầu — và khi nghe lại bản ghi âm Ngày 1 với Ngày 90, giọng mình giữ đều tới hết câu
chứ không tụt nhỏ nữa.

Bước sang chặng tới, mình giữ lại mốc 19h30, giờ ngủ 23h30 và bản sàn 10 phút, bỏ việc mất công
vẽ bảng màu Chủ nhật vì bảng in sẵn một trang nhanh hơn nhiều. Sau năm ngày nghỉ bảo trì nhẹ,
mình sẽ mở Vòng 2 cho kỳ OJT sắp tới: giữ hai mảng cũ ở chế độ bảo trì, và đưa Chủ động khi
thực tập cùng Trò chuyện – kết bạn lên làm hai ưu tiên mới."</code></pre>

<p><strong>(e) Nếu đang quay bị quên ý hoặc cực kỳ ngại nhìn mặt mình trên video thì sao?</strong> Nếu chợt quên ý giữa câu, cứ mỉm cười nhẹ, liếc sang tờ giấy nhớ sát ống kính, nói bình thản <em>"Để mình xem ý tiếp theo nhé — à, ở Ngày 90..."</em> rồi nói tiếp. Luyện được phản xạ bình tĩnh gỡ vấp trước ống kính còn quý hơn gấp nhiều lần việc đọc trơn tru như cái máy! Còn nếu hôm nay nhìn mặt mình trên màn hình khiến bạn căng quá mức, cứ úp máy hoặc chọn <strong>Bậc 0 (ghi âm riêng tư 90 giây)</strong> — bạn vẫn đang luyện trọn vẹn kỹ năng sắp xếp và nói ra hành trình của mình.</p>

<h3>✂️ Kiểm toán hành trình: điều giữ lại, điều bỏ, điều chỉnh</h3>
<p><strong>(a) Nó là gì và mức độ bằng chứng.</strong> Trước khi viết kế hoạch cho Ngày 91, bạn dành 10 phút chạy bảng <strong>Kiểm toán Giữ lại – Điều chỉnh – Bỏ đi</strong> (<em>Keep / Drop / Tweak Audit</em> — phiên bản cá nhân của buổi hồi cứu sprint trong làm phần mềm, là <strong>phương pháp phản tư thực hành</strong> chứ không phải thí nghiệm lâm sàng) cho toàn bộ thói quen, công cụ, lịch học và sổ sách bạn đã thử suốt 13 tuần. Ba cơ sở nghiên cứu giải thích vì sao bước "tỉa cành" này cực kỳ cần thiết:</p>
<ul>
  <li><strong>Tự động hoá giải phóng quỹ thời gian hằng ngày (Lally và cộng sự, 2010 — mức bằng chứng: vừa):</strong> Khi một thói quen của Vòng 1 đã chạy khá trơn (dù nhớ khoảng 18–254 ngày nên có thói quen cần lâu hơn), nó không cần chiếm trọn 25 phút tập trung cao độ nữa — bạn có thể chuyển nó sang <strong>Chế độ Bảo trì</strong> nhẹ tốn ít công, nhường chỗ trong quỹ 45 phút cho kỹ năng mới.</li>
  <li><strong>Chọn "đủ tốt" bền hơn "tối ưu hoàn hảo" (Herbert Simon, 1956; Schwartz và cộng sự, 2002 — mức bằng chứng: vừa):</strong> Những người luôn cố tối ưu mọi thứ (<em>maximizers</em>) thường kém hài lòng hơn người chọn mức "đủ tốt" (<em>satisficers</em>). Bỏ bớt những thủ tục ghi chép rườm rà giúp hệ thống đủ nhẹ để sống qua cả năm.</li>
  <li><strong>Cảnh giác với hiệu ứng "được phép nghỉ" (<em>moral licensing</em> — Monin &amp; Miller, 2001 — nêu định tính):</strong> Làm xong một việc đáng tự hào — như hoàn thành 90 ngày — dễ kích hoạt phản xạ ngầm <em>"mình xứng đáng xả phanh hoàn toàn"</em>. Có sẵn danh sách Điều giữ lại giúp bạn ăn mừng vui vẻ mà không đập bỏ nền móng.</li>
  <li><strong>Kiểm tra ma sát hành vi (BJ Fogg, <em>Tiny Habits</em>, 2019/2020, <code>B = MAP</code>; James Clear, <em>Atomic Habits</em>, 2018 — khung/lời khuyên thực hành):</strong> Giữ lại những hành vi dễ làm đã gắn chặt lời nhắc ổn định; bỏ hoặc thu nhỏ mọi thứ sau 13 tuần vẫn còn gây ma sát nặng.</li>
</ul>

<p><strong>(b) Vì sao phải bỏ bớt trước khi thêm mới (liên tưởng đời thường).</strong> Hãy hình dung người leo núi xong Chặng 1 nhận ra trong ba lô có hai món đồ nặng chưa từng mở ra, còn chiếc áo mưa mỏng lại cứu mình tới bốn lần. Trước khi bước vào Chặng 2, bạn đổ ba lô ra, để lại đồ thừa ở trạm nghỉ, xếp chiếc áo mưa gọn ở ngăn trên cùng, rồi mới gói đồ cho địa hình tiếp theo. Quỹ 45 phút mỗi ngày của bạn chính là chiếc ba lô đó — không ai có thể nhét thêm đồ mãi mà không bỏ bớt.</p>

<table>
  <thead>
    <tr>
      <th>Nhóm kiểm toán</th>
      <th>Dấu hiệu hành vi suốt 90 ngày</th>
      <th>Cách xử lý ở Vòng 2</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>GIỮ LẠI (Chế độ Bảo trì)</strong></td>
      <td>Làm đều &gt;= 4–5 ngày/tuần trong tháng cuối; thấy nhẹ tay, ít ma sát; tạo khác biệt rõ cho cuộc sống.</td>
      <td>Giữ nguyên lời nhắc, thu gọn thời lượng chủ động xuống 5–10 phút/ngày (hoặc bảo trì 2–3 buổi/tuần).</td>
    </tr>
    <tr>
      <td><strong>ĐIỀU CHỈNH (Giữ nhưng sửa)</strong></td>
      <td>Mục tiêu đáng giá, nhưng bạn liên tục vướng ở khung giờ, cách ghi chép hoặc mức độ khó.</td>
      <td>Đổi đúng MỘT biến (đổi khung giờ, hạ nhỏ bậc khởi đầu, hoặc đổi tần suất thành 2 tuần/lần).</td>
    </tr>
    <tr>
      <td><strong>BỎ ĐI (Khép lại không áy náy)</strong></td>
      <td>Tốn công chuẩn bị, hiếm khi dùng tới, hoặc chỉ phục vụ một tình huống tạm của học kỳ cũ đã xong.</td>
      <td>Gạch thẳng khỏi bảng để giải phóng đầu óc — không cảm thấy tội lỗi.</td>
    </tr>
    <tr>
      <td><strong>MANG TIẾP (Giữ làm Ưu tiên chính)</strong></td>
      <td>Vẫn rất quan trọng và chưa thành tự động — còn cần tập có chủ đích thêm một chặng nữa.</td>
      <td>Giữ làm Ưu tiên 1 hoặc 2 ở Vòng 2 — nhớ khung 18–254 ngày của Lally và cộng sự!</td>
    </tr>
  </tbody>
</table>

<p><strong>(c) Cách làm bảng Kiểm toán Giữ / Bỏ / Điều chỉnh trong 10 phút:</strong></p>
<ol>
  <li><strong>Liệt kê toàn bộ công cụ/thói quen bạn thật sự đã dùng ở Vòng 1</strong> (thường 6–10 mục: giờ khởi động, giờ ngủ, bản sàn ngày mệt, sổ/bảng tường, chuẩn bị câu hỏi họp, luyện giọng, check-in Chủ nhật).</li>
  <li><strong>Xếp từng mục vào đúng một trong bốn nhóm</strong> dựa trên thực tế Tuần 8–13 — không dựa trên cảm giác hào hứng lúc mới vẽ ở Tuần 1.</li>
  <li><strong>Bắt buộc chọn ít nhất MỘT thứ để đưa vào nhóm BỎ ĐI:</strong> Gạch bỏ ít nhất một nguồn ma sát giúp bạn thấy rõ mình đang thiết kế cuộc sống gọn hơn, không phải ôm thêm việc vặt.</li>
  <li><strong>Viết 1 dòng "Luật bảo vệ" cho 2 thói quen GIỮ LẠI quan trọng nhất</strong> để chúng sống sót qua kỳ chuyển học kỳ hay đợt nghỉ lễ.</li>
</ol>

<p><strong>(d) Ví dụ mẫu đã điền — Bảng Kiểm toán Giữ / Bỏ / Điều chỉnh Ngày 90 của Minh (ví dụ hư cấu):</strong></p>

<pre><code class="language-text">KIỂM TOÁN ĐIỀU GIỮ LẠI / BỎ ĐI / ĐIỀU CHỈNH — MINH (VÍ DỤ HƯ CẤU, NGÀY 90)

1. GIỮ LẠI -&gt; CHUYỂN SANG CHẾ ĐỘ BẢO TRÌ (bảo vệ các mỏ neo cốt lõi!)
   - [GIỮ] Tín hiệu ngồi vào bàn 19h30 + để điện thoại ngoài phòng ngủ (gần như tự động).
   - [GIỮ] Mốc đi ngủ &lt;= 23h30 các tối học/OJT (hết hẳn cảnh sáng lờ đờ).
   - [GIỮ] Bản sàn ngày mệt 10 phút + thẻ tái khởi động 3 bước (đã cứu mình sau Tuần 5!).
   - [GIỮ] Chuẩn bị 1 câu hỏi/góp ý cụ thể trước buổi họp (giờ chỉ tốn 3 phút).
   - [GIỮ] Bảo trì rõ giọng Hà Nội: 2 buổi shadowing ngắn 10 phút/tuần (tối T3/T5).

2. ĐIỀU CHỈNH (có ích, cần đổi nhịp cho khớp học kỳ OJT sắp tới)
   - [CHỈNH] Check-in 20h30 Chủ nhật với Kiên -&gt; giữ nhắn 3 dòng gọn mỗi Chủ nhật
     + hẹn cà phê ngắn 1 lần mỗi 30 ngày (vì cả hai sắp đi OJT khác công ty).
   - [CHỈNH] Nhật ký tối -&gt; giới hạn đúng 3 gạch đầu dòng (2 phút), bỏ kiểu viết dài lê thê.

3. BỎ ĐI (khép lại thoải mái — lấy lại thời gian và sự nhẹ đầu!)
   - [BỎ] Kẻ lại bảng dán tường tô nhiều màu mỗi tối Chủ nhật (mất 20 phút vô ích; tờ lưới
     ô vuông in sẵn 1 trang đặt trên bàn hiệu quả y hệt).
   - [BỎ] Bấm cứng đồng hồ Pomodoro 25 phút khi đang gỡ lỗi sâu (chuyển sang đóng khung
     40 phút khi đã vào mạch; chỉ bật Pomodoro 25 phút lúc đang ngại bắt đầu).

4. CÓ MẢNG NÀO CẦN MANG TIẾP LÀM ƯU TIÊN CHÍNH KHÔNG?
   - Không cần giữ nguyên tải cũ — UT1 &amp; UT2 đã đủ vững để chuyển sang Bảo trì, mở trống chỗ
     để đưa Chủ động khi OJT và Trò chuyện – kết bạn lên làm ưu tiên Vòng 2!</code></pre>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Rơi sang hai thái cực sau Ngày 90: "Ngưng toàn bộ lời nhắc nhiều tuần" HOẶC "Chồng nguyên Vòng 2 lên Vòng 1 thành 90 phút/ngày."</strong> Cả hai cái bẫy đều dễ làm đứt đà dài hạn. Sau khi chạm một cột mốc đáng mừng, ta dễ xuất hiện xu hướng "tự cho phép buông" (mô tả định tính về <em>moral licensing</em> — Monin &amp; Miller, 2001). Về mặt thực hành (không phải điều nghiên cứu đó đo), khi bạn bỏ hẳn lời nhắc đều suốt nhiều tuần, những thói quen như mốc 19h30 hay giờ ngủ 23h30 rất dễ đứt nhịp. Ngược lại, giữ nguyên 45 phút bài tập Vòng 1 <em>cộng thêm</em> 45 phút cho ba mảng mới của Vòng 2 thành lịch 90 phút/ngày sẽ đổ sập ngay tuần đầu OJT hay giữa kỳ dồn việc (ảo tưởng lập kế hoạch — Kahneman &amp; Tversky, 1979; Buehler và cộng sự, 1994). Hãy hạ các thói quen đã vững xuống <strong>Lõi Bảo trì 10–15 phút</strong> để tổng quỹ mỗi ngày vẫn nằm gọn quanh <strong>45 phút</strong>.</p>
</div>

<p><strong>(e) Nếu hầu như mảng nào ở Vòng 1 cũng thấy còn cần Mang Tiếp thì sao?</strong> Hoàn toàn bình thường — và rất nhiều người ở đúng tình huống đó! Nếu 90 ngày đầu bạn vừa gánh nhiều môn học lại vừa gặp biến cố gia đình hay sức khoẻ, việc giữ <strong>1 mảng Mang Tiếp</strong> (thiết kế lại nhỏ hơn) cộng thêm chỉ <strong>1 nhánh mới thật nhẹ</strong> là lựa chọn Vòng 2 rất chín chắn. Thay đổi thật tính bằng năm, không phải cuộc đua nhồi cả bảy mảng trong một quý.</p>

<h3>🗺️ Thiết kế kế hoạch 90 ngày tiếp theo (Vòng 2): bảo trì cũ, mở mảng mới</h3>
<p><strong>(a) Nó là gì và mức độ bằng chứng.</strong> <strong>Bản kế hoạch Vòng 2 (Ngày 91–180)</strong> đưa bạn nối tiếp sang quý kế tiếp ngay trong <em>cùng</em> quỹ <strong>45 phút mỗi ngày</strong> bền vững (gợi ý thực hành khởi đầu — tự chỉnh sau 1–2 tuần): khoảng <strong>10–15 phút/ngày cho Lõi Bảo trì</strong> (giữ vững thành quả Vòng 1), <strong>25–30 phút/ngày cho 1–2 mảng ưu tiên mới</strong> rút ra từ danh sách "Tạm gác sang Vòng 2" ở Bài 9.1, và <strong>5 phút cho nhật ký 3 dòng</strong>. Giữa Ngày 90 và Ngày 1 của Vòng 2, hãy chừa một <strong>Khoảng thở Bảo trì 3–7 ngày</strong> tuỳ chọn (gợi ý thực hành: ăn mừng nhẹ nhàng và chỉ chạy Lõi Bảo trì nhỏ nhất để bạn được nghỉ thật mà không mất nhịp). Tách rõ từng cơ sở nghiên cứu áp dụng ở đây:</p>
<ul>
  <li><strong>Kế hoạch "nếu… thì…" (<em>implementation intentions</em> — Gollwitzer, 1999; Gollwitzer &amp; Sheeran, 2006 — 94 phép thử độc lập, hiệu ứng trung bình–lớn <em>d</em> ≈ 0,65 — mức bằng chứng: mạnh):</strong> Neo từng hành vi mới của Vòng 2 vào đúng một mốc <em>Khi [giờ/nơi/thói quen Vòng 1 đã có], tôi sẽ [hành động mới]</em>.</li>
  <li><strong>Khung WOOP / MCII (Gabriele Oettingen — khung có cơ sở nghiên cứu, nêu định tính):</strong> Viết lại 4 bước Mong muốn – Kết quả – Trở ngại chính – Kế hoạch cho ưu tiên mới của Vòng 2.</li>
  <li><strong>Kế hoạch ứng phó chướng ngại (<em>coping planning</em> — Sniehotta, Scholz &amp; Schwarzer, 2005 — nhánh nghiên cứu riêng, chủ yếu đo ở hành vi sức khoẻ — dùng như lời khuyên thực hành):</strong> Viết sẵn 1–2 phương án dự phòng cho thay đổi mới của học kỳ tới (vào OJT, đổi lớp, lịch làm đồ án tốt nghiệp).</li>
  <li><strong>Khoa học về tình bạn khi đưa mảng Trò chuyện / Kết nối lên Vòng 2 (Festinger, Schachter &amp; Back, 1950; Zajonc, 1968; Jeffrey Hall, 2019 — <em>Journal of Social and Personal Relationships</em>):</strong> Ở gần nhau và gặp lặp lại hằng tuần là nền tảng tạo tình bạn — ước lượng của Hall cho thấy cần khoảng <strong>~50 giờ</strong> để từ người quen thành bạn xã giao, khoảng <strong>~90 giờ</strong> để thành bạn, và <strong>hơn 200 giờ</strong> để thành bạn thân (là ước lượng, không phải công thức cứng; xem <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-6-1-khoa-hoc-tinh-ban">Bài 6.1</a> và <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-6-2-noi-gap-lap-lai">Bài 6.2</a>). Vì vậy chọn một CLB, nhóm cầu lông hay nhóm học gặp cố định hằng tuần là mỏ neo lý tưởng cho Vòng 2!</li>
</ul>

<p><strong>(b) Vì sao Vòng 2 thường chạy êm hơn Vòng 1 (liên tưởng đời thường).</strong> Dựng Vòng 1 giống như dựng khung dự án và hệ thống kiểm thử tự động (CI/CD) từ kho mã trắng — tốn rất nhiều công ban đầu chỉ để bài kiểm đầu tiên chạy xanh. Còn bước vào Vòng 2 giống như phát hành Phiên bản 2.0 trên một đường ống đã chạy trơn: trong tay bạn đã có sẵn bản sàn 10 phút, buổi review 15 phút tối Chủ nhật, thẻ tái khởi động 3 bước và bằng chứng rằng mình đã từng gượng dậy được sau một tuần tụt điểm. Bạn không còn bắt đầu từ con số 0 nữa.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Lưu trữ Bộ Bằng Chứng Ngày 90</div><div class="lz-nsub">Gom bảng đối chiếu 7 mảng, tệp ghi âm d90, bài nói 3 phút và bảng Giữ/Bỏ vào một thư mục (<code>luu-tru-vong-1/</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nghỉ Khoảng Thở Bảo Trì 3–7 Ngày</div><div class="lz-nsub">Ăn mừng thoải mái; chỉ chạy đúng Lõi Bảo trì 10–15 phút (giờ ngủ + mỏ neo mở đầu) để nghỉ mà không trôi tuột về cũ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đưa 1–2 Mảng Tạm Gác Vào Quỹ 45 Phút</div><div class="lz-nsub">Chia ~10–15p Bảo trì + ~25–30p cho 1–2 ưu tiên mới + 5p nhật ký; viết WOOP, câu nếu–thì và rubric 0–4 mới.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Gia Hạn Đồng Hành (hoặc Tự Check-in Bậc 0) &amp; Chạy Ngày 91</div><div class="lz-nsub">Chốt lại nhịp 30 ngày đầu với bạn đồng hành (hoặc tự lưu riêng tư), khoá mốc Ngày 91 và bắt đầu thật nhẹ nhàng.</div></div></div>
</div>

<p><strong>(c) Cách phác nhanh Bản Kế Hoạch Vòng 2 (1 trang) trong 10 phút:</strong></p>
<ol>
  <li><strong>Chốt ngày Khoảng thở Bảo trì (3–7 ngày) và đúng ngày mở màn Ngày 91</strong> để kỳ nghỉ không kéo dài vô thời hạn.</li>
  <li><strong>Khoá Lõi Bảo trì (tối đa 10–15 phút/ngày):</strong> Ghi 2–3 mỏ neo Vòng 1 bạn sẽ giữ mặc định (luôn có bản sàn ngày mệt 10 phút).</li>
  <li><strong>Đưa 1–2 mảng từ danh sách "Tạm gác" của Bài 9.1 lên</strong> (hoặc giữ 1 mảng Mang Tiếp + 1 mảng mới) bám sát thực tế 90 ngày tới của bạn (vào OJT, tìm việc thực tập, học kỳ mới, vào CLB). Luôn kèm <strong>bậc khởi đầu nhỏ</strong> cho mọi mục tiêu giao tiếp/nói.</li>
  <li><strong>Viết 1 câu kích hoạt Nếu–Thì + 1 câu Ứng phó chướng ngại + 1 rubric tuần 0–4 gọn</strong> cho mỗi mảng ưu tiên mới.</li>
  <li><strong>Gia hạn cam kết check-in</strong> (Bậc đồng hành 1 với bạn hoặc Bậc đồng hành 0 tự lưu riêng tư) cho chặng 30 ngày đầu của Vòng 2.</li>
</ol>

<p><strong>(d) Ví dụ mẫu đã điền — Bản Kế Hoạch Vòng 2 (Ngày 91–180, Kỳ OJT) của Minh (ví dụ hư cấu):</strong></p>

<pre><code class="language-text">BẢN KẾ HOẠCH VÒNG 2 (1 TRANG) — MINH (VÍ DỤ HƯ CẤU, NGÀY 91-180)
Khoảng thở bảo trì: 2027-03-07 đến 2027-03-11 (5 ngày — chỉ chạy Lõi Bảo trì!)
Chặng Vòng 2:       2027-03-12 (Ngày 91) -&gt; 2027-06-09 (Ngày 180) | Bối cảnh: Kỳ OJT

1. LÕI BẢO TRÌ (10 phút/ngày — bảo vệ thành quả Vòng 1)
   - Giữ mốc ngủ &lt;= 23h30 + tín hiệu học 19h30 (hoặc 20h00 sau giờ đi làm OJT về).
   - Giữ thói quen chuẩn bị 1 câu hỏi/ý kiến trước buổi họp nhóm (chỉ mất 3 phút).
   - Giữ rõ giọng Hà Nội: 2 buổi shadowing 10 phút/tuần (tối Thứ Ba &amp; Thứ Năm).
   - Giữ kẹp sẵn bản sàn ngày mệt 10 phút + thẻ tái khởi động 3 bước trong sổ.

2. HAI MẢNG ƯU TIÊN MỚI CỦA VÒNG 2 (10p bảo trì + 15p + 15p + 5p nhật ký = 45 phút/ngày)
   - Vòng 2 · UT1 (Chính, 15p/ngày): Chủ động khi thực tập OJT (Chương 7 — Bài 7.4)
     * Mục tiêu: Sau khi tự tìm lỗi 20-30 phút, hỏi 1 câu có cấu trúc HOẶC nhắn báo tiến độ
       trước khi mentor hỏi, đạt &gt;= 3 lượt/tuần.
     * Bậc khởi đầu (Tuần 1-4): Nhắn bản cập nhật ngắn 3 dòng trên kênh chat trước standup.
     * Câu nếu-thì (kích hoạt): "Đúng 16h45 Thứ Hai/Tư/Sáu tại bàn OJT, mình dành 5 phút
       viết tin nhắn 3 dòng báo tiến độ và chỗ vướng gửi mentor."
     * WOOP (4 dòng):
       - W (Mong muốn): Hỏi câu có cấu trúc và chủ động báo tiến độ khi OJT thay vì giấu vướng.
       - O (Kết quả): Xử lý ticket nhanh hơn, tạo tin cậy với mentor và bình tĩnh hơn lúc standup.
       - O (Trở ngại): Ngại sợ câu hỏi nghe "ngớ ngẩn" nên dễ im lặng tự mò lỗi nhiều giờ liền.
       - P (Kế hoạch / Ứng phó): "Nếu ngại sợ câu hỏi nghe ngớ ngẩn, mình ghi rõ 2 cách đã tự thử
         rồi vẫn bấm gửi tin nhắn 3 dòng trong vòng 5 phút."
     * Rubric tuần 0-4 (UT1):
       0 = 0 lượt hỏi/báo tiến độ cả tuần; để vướng quá 2 giờ không báo.
       1 = 1 lượt nhắn cập nhật/câu hỏi (bậc khởi đầu), hoặc giữ chuẩn bị 10 phút &gt;= 3 ngày.
       2 = 2 lượt nhắn cập nhật hoặc hỏi có cấu trúc trong tuần.
       3 = &gt;= 3 lượt hỏi/báo tiến độ đúng nhịp (đạt mục tiêu tuần).
       4 = &gt;= 3 lượt + chủ động nêu rõ 1 vướng mắc bằng lời trong standup hoặc review code.

   - Vòng 2 · UT2 (Chính, 15p/ngày + 1 điểm gặp hằng tuần): Trò chuyện &amp; Kết bạn (Chương 5-6)
     * Mục tiêu: Tham gia 1 buổi cố định hằng tuần (nhóm cầu lông hoặc nhóm đọc kỹ thuật) +
       chủ động mở 2 cuộc trò chuyện 1-1 nhẹ giờ nghỉ trưa/pha nước mỗi tuần (1 câu hỏi mở + 1 hỏi tiếp).
     * Bậc khởi đầu (Tuần 1-4): Hỏi 1 câu theo bối cảnh với đồng nghiệp ngồi gần nhất bữa trưa.
     * Câu nếu-thì (kích hoạt): "Khi bước vào khu pha nước/bếp ăn lúc 12h00 Thứ Ba/Năm, mình
       chào tên 1 người và hỏi 1 câu mở nhẹ về buổi sáng hoặc bữa trưa."
     * WOOP (4 dòng):
       - W (Mong muốn): Xây 1-2 mối quan hệ thoải mái qua nhóm gặp đều hằng tuần và trò chuyện nhẹ.
       - O (Kết quả): Đỡ cô lập trong kỳ OJT và có ít nhất một điểm gặp vui mỗi tuần.
       - O (Trở ngại): Mệt cuối ngày và sợ làm phiền đồng nghiệp khiến mình bỏ buổi nhóm hoặc ăn một mình.
       - P (Kế hoạch): "Nếu mình thấy mệt hoặc sợ làm phiền, mình chỉ chào 1 người và hỏi 1 câu ngắn
         (hoặc ghé buổi nhóm 20 phút rồi được về)."
     * Dự phòng ứng phó (nếu bị từ chối): "Nếu người đó đang bận hoặc từ chối ăn chung, mình cười nhẹ
       nói 'dạ không sao ạ, hôm khác nhé', vẫn tính tròn 1 lượt đã thử rồi ăn cơm bình tĩnh."
     * Rubric tuần 0-4 (UT2):
       0 = 0 buổi nhóm hằng tuần và 0 lần chủ động bắt chuyện cả tuần.
       1 = Đi 1 buổi nhóm hằng tuần HOẶC mở 1 câu hỏi theo bối cảnh 1-1 (bậc khởi đầu).
       2 = Mở 2 cuộc trò chuyện 1-1 nhẹ, HOẶC đi 1 buổi nhóm + chào hỏi 1 người.
       3 = Đi 1 buổi nhóm hằng tuần + chủ động mở &gt;= 2 cuộc trò chuyện 1-1 nhẹ (đạt mục tiêu tuần).
       4 = Đạt mức 3 + hẹn tiếp 1 đồng nghiệp/bạn trong nhóm đi cà phê hoặc đánh cầu tuần sau.

3. RUBRIC &amp; GIA HẠN CHECK-IN (UT1 0-4 + UT2 0-4 = tối đa 8 điểm; Đạt &gt;= 6/8)
   - 20h30 Chủ nhật: nhắn 3 dòng với Kiên (Bậc đồng hành 1; Bậc 0 tự lưu nếu Kiên bận)
     + 1 buổi cà phê tổng kết ngắn ở Ngày 120, Ngày 150 và Ngày 180.
   - Mốc xuất phát Ngày 91 đã khoá: 44/70 + tệp 2027-03-06_d90_capstone.m4a.</code></pre>

<p><strong>(e) Nếu kết thúc Vòng 1 bạn thấy quá mệt và cần hẳn một tháng thật nhẹ thì sao?</strong> Hãy biến <strong>Tháng thứ 4 thành "Tháng Chỉ Bảo Trì"</strong>! Giữ sống được thành quả Vòng 1 trong 10–15 phút/ngày xuyên qua một tháng làm đồ án tốt nghiệp hay thi cuối kỳ căng thẳng là một <em>chiến thắng</em>, không phải bước lùi. Hết tháng căng đó, bạn mở 1–2 ưu tiên Vòng 2 bất cứ lúc nào.</p>

<h3>🏫 Tình huống thật ở trường và chỗ làm</h3>
<p><strong>Tình huống 1 (Ở trường — Minh khép lại Ngày 90 sau đồ án SWP391 và chuẩn bị vào OJT):</strong></p>
<ul>
  <li><strong>Bối cảnh:</strong> Tối Chủ nhật Tuần 13. Minh (ví dụ hư cấu, SV IT năm 3) vừa bảo vệ xong đồ án SWP391 và nhận điểm qua môn backend học lại; hai tuần nữa sẽ bắt đầu kỳ OJT. Nhìn hàng ô trống của Tuần 5 trên bảng tường cũ, Minh chợt thấy chùng xuống: <em>"Lúc bảo vệ SWP391 mình vẫn hơi run, lại còn tụt hẳn một tuần 0 điểm — chắc 90 ngày cũng chẳng thay đổi được bao nhiêu."</em></li>
  <li><strong>Người học thường làm gì:</strong> Vì ngại và thấy chưa hoàn hảo nên bỏ qua luôn bước chấm lại Ngày 90 và nghe so ghi âm, không quay bài nói 3 phút, cũng ngại chẳng nhắn lời cảm ơn cho bạn đồng hành, rồi "xả hơi" sau kỳ thi bằng mười đêm liên tiếp cày game tới 2h30 sáng — vô tình xoá sạch nếp ngủ và nếp tập trung ngay trước ngày đi thực tập.</li>
  <li><strong>Áp dụng kỹ thuật Bài 9.4 thì nói/làm gì:</strong> Minh chia gói tổng kết ~60 phút gọn làm hai chặng nhẹ nhàng: tối Chủ nhật chấm lại + nghe so ghi âm + kiểm toán Giữ/Bỏ + phác Vòng 2, chiều Thứ Hai quay và chia sẻ bài nói 3 phút. Bảng chấm kín bật từ <code>28/70</code> lên <code>44/70</code> (<code>68/90</code> ngày hoạt động), còn lúc bật <code>d01_baseline.m4a</code> cạnh <code>d90_capstone.m4a</code>, Minh mỉm cười thật sự vì giọng mình không còn hụt nhỏ ở cuối câu nữa. Minh dán thẻ nhắc 4 gạch đầu dòng sát ống kính, quay gọn bài nói 3 phút trong hai lượt (Bậc 1), rồi rủ Kiên uống trà đá 20 phút chiều Thứ Hai (Bậc 2) với đúng câu mở lời nhẹ nhàng: <em>"Kiên ơi, cảm ơn cậu 13 tuần qua nhắn check-in Chủ nhật cùng mình nhé. Cậu cho mình nói thử bài tổng kết 90 ngày đúng 3 phút để tập luôn cho OJT, rồi nghe xem 90 ngày của cậu thế nào được không? Xong đợt này bọn mình giữ nhịp nhắn 3 dòng Chủ nhật với tháng cà phê một lần cho nhẹ nhé."</em> Minh nghỉ đúng 5 ngày Khoảng thở Bảo trì (giữ mốc ngủ 23h30 và bản sàn 10 phút), rồi mở Vòng 2 êm ái vào Ngày 91.</li>
</ul>

<p><strong>Tình huống 2 (Ở chỗ làm / OJT — Thu kết thúc 90 ngày thực tập tại công ty phần mềm ở Hà Nội):</strong></p>
<ul>
  <li><strong>Bối cảnh:</strong> <strong>Thu (ví dụ hư cấu, SV IT năm 4 từ Bài 9.1–9.3)</strong> bước vào tuần cuối của kỳ OJT 3 tháng tại một công ty phần mềm ở Hà Nội. Mốc Ngày 90 của Thu rơi đúng trước buổi họp tổng kết thực tập với mentor. Ở Vòng 1, Thu chạy đúng 2 mảng trong ba mảnh 15 phút mỗi ngày: <strong>Chủ động</strong> (báo tiến độ và vướng sớm) và <strong>Trò chuyện 1–1 nhẹ</strong> (sau khi hạ từ bàn ăn trưa 8 người quá căng xuống trò chuyện 1–1 ở khu pha nước từ Tuần 4).</li>
  <li><strong>Người học thường làm gì:</strong> Bước vào buổi đánh giá cuối kỳ mà không mang theo dữ liệu nào, lúng túng khi mentor hỏi <em>"Ba tháng qua em thấy mình tiến bộ nhất ở điểm nào?"</em>, chỉ nói lắp bắp <em>"dạ em thấy mình vẫn còn hơi chậm với ít nói, em cảm ơn anh đã hỗ trợ ạ"</em>, rồi khi quay lại trường làm đồ án tốt nghiệp thì bỏ hẳn thói quen bắt chuyện.</li>
  <li><strong>Áp dụng kỹ thuật Bài 9.4 thì nói/làm gì:</strong> Cuối tuần trước buổi họp, Thu chạy bảng đối chiếu Ngày 1 – Ngày 90, nghe so bản ghi âm (nhận ra giọng tóm tắt ticket đã chậm rãi và rõ chữ hơn hẳn), rồi chuyển thẳng khung 4 chặng của bài nói 3 phút thành phần mở đầu buổi tổng kết với mentor (Bậc 3). Trong phòng họp, Thu nói điềm tĩnh: <em>"Em cảm ơn anh đã hướng dẫn em ba tháng qua ạ. Nhìn lại tuần đầu, em hay tự loay hoay sửa lỗi nửa ngày mới dám hỏi và gần như im lặng trong buổi standup. Trong 90 ngày vừa rồi em rèn thói quen tự tìm đúng 25 phút rồi hỏi có ghi chú, gửi cập nhật ngắn trước standup và tổng hợp phản hồi review bằng văn bản — nhờ vậy em hoàn thành gọn 14 ticket và giảm hẳn thời gian bị tắc. Một điểm em muốn rèn tiếp ở chặng sau là đóng góp ý kiến nhanh hơn trong các buổi bàn thiết kế, nên em rất mong anh góp ý thật giúp em một điểm nên giữ và một điểm cần sửa trước khi em nộp vị trí fresher ạ."</em> Mentor ghi nhận cụ thể và giới thiệu Thu vào vòng phỏng vấn giữ lại. Thu chạy bảng Giữ/Bỏ rồi cùng bạn đồng hành Hà mở Vòng 2 tập trung kể chuyện phỏng vấn và thảo luận kỹ thuật.</li>
</ul>

<h3>💼 Khi đi phỏng vấn và đi làm</h3>
<p>Hãy để ý điều bạn vừa hoàn thiện ở Bài 9.4: bộ tổng kết Ngày 90 <em>không</em> chỉ là trang nhật ký cá nhân — nó là chất liệu sẵn dùng cho ba tình huống có trọng lượng lớn nhất trong sự nghiệp IT:</p>
<ul>
  <li><strong>Vòng phỏng vấn hành vi ("Giới thiệu về bản thân", "Một điểm yếu em từng chủ động cải thiện", "Kể về một lần em tụt nhịp hoặc gặp khó"):</strong> Phần lớn ứng viên trả lời bằng câu sáo rỗng kiểu <em>"em hơi cầu toàn"</em> hay <em>"em sẽ cố gắng hơn"</em>. Bạn lại có sẵn một câu chuyện 90 ngày thật có điểm xuất phát cụ thể, hệ thống hành động hằng tuần, một cú trượt ở Tuần 5 được gỡ lỗi không đổ thừa, và kết quả đo được ở Ngày 90. Để mài sắc cách nói trong 60–90 giây, bạn có thể nối tiếp ngay với <a href="/courses/interview-prep/learn?lessonSlug=pv-2-1-gioi-thieu">Bài 2.1 — "Giới thiệu về bản thân" (90 giây)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-2-5-lab-tu-gioi-thieu">Bài 2.5 — Lab: quay video tự giới thiệu và tự chấm</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-3-3-hoc">Bài 3.3 — Học hỏi và phát triển</a> trong khoá <a href="/courses/interview-prep">IT Interview Prep</a>.</li>
  <li><strong>Đánh giá cuối kỳ OJT, hết thử việc và họp 1:1 phát triển sự nghiệp với quản lý:</strong> Chính mạch <strong>Điểm xuất phát → Hệ thống &amp; Cú trượt → Bằng chứng → Giữ/Bỏ &amp; 90 ngày tiếp</strong> là cách các kỹ sư chuyên nghiệp chuẩn bị cho buổi họp 1:1 theo quý và buổi hồi cứu dự án. Bạn có thể học sâu thêm cách ứng dụng vào công việc đội nhóm ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-8-4-phat-trien">Bài 8.4 — Phát triển: phản hồi, 1:1 và sự nghiệp</a> và <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-3-ket-thuc">Bài 12.3 — Review, retro và báo cáo</a> trong khoá <a href="/courses/agile-teamwork">Software Teamwork</a> (và kết hợp <a href="/courses/tieng-anh-ky-thuat-di-lam">Technical English at Work</a> nếu muốn luyện bản tiếng Anh).</li>
  <li><strong>Câu trả lời mẫu 45 giây dựng từ bộ Ngày 90 của Minh (ví dụ hư cấu):</strong> <em>"Đầu năm ba, điểm yếu thật của em là hay giữ câu hỏi trong đầu khi họp nhóm khi chưa chắc 100%, từng làm nhóm SWP391 chậm sửa lỗi API mất hai ngày. Em xử lý nó như một kế hoạch 90 ngày đo được: trước mỗi buổi họp em ghi sẵn một câu hỏi cụ thể, tháng đầu em tập gửi ghi chú rõ trên chat, rồi sang tháng hai và ba em chuyển sang góp ý thành tiếng 2–3 lần mỗi tuần. Cuối kỳ việc nêu sớm các trường hợp biên đã thành thói quen nhẹ nhàng, và 90 ngày tới khi vào OJT em đang đặt mục tiêu rèn báo tiến độ chủ động với anh chị đi trước."</em></li>
</ul>

<h3>🎯 Thử thách nhỏ hôm nay</h3>
<p><strong>MỘT việc gọn trong 15 phút làm được NGAY HÔM NAY — hoàn toàn riêng tư tại bàn học của bạn (dùng được cả khi bạn đã tới Ngày 90, đang đọc trước, hay quay lại sau nhiều tuần nghỉ):</strong></p>
<ol>
  <li><strong>Phút 0–5:</strong> Mở một trang trống (hoặc sổ theo dõi), tạm úp tờ cũ lại và chấm cả bảy mảng (0–10) dựa đúng trên <strong>hành vi 14 ngày gần nhất</strong> (mỗi mảng 1 dòng sự thật ngắn). Nếu có tờ Ngày 1 thì đặt cạnh để tính 7 mức chênh lệch; nếu đang đọc trước hoặc mất tờ Ngày 1 thì khoá bảng hôm nay làm ảnh chụp hiện tại.</li>
  <li><strong>Phút 5–10:</strong> Ghi âm đúng 1 lượt dài 60–90 giây gồm đoạn đọc mẫu Bài 0.1 + đúng hai câu hỏi nói tự do 30–45 giây của Bài 0.1, rồi lưu vào <code>90-day-voice/00-milestones/</code> với tên <code>YYYY-MM-DD_d90_capstone</code> (nếu đang ở Ngày 90) hoặc <code>YYYY-MM-DD_mini_check</code> (nếu làm thử trước Ngày 90 hay quay lại giữa chừng).</li>
  <li><strong>Phút 10–15:</strong> Bật nghe 20–30 giây Ngày 1 ngay trước 20–30 giây Ngày 90 (hoặc nghe 1 lượt tệp hôm nay nếu chưa có tệp Ngày 1), rồi viết ra <strong>3 dòng nhận xét trung tính</strong> — tuyệt đối không tự chê bai. Nếu chưa tới Ngày 90, đặt luôn lịch hẹn 60 phút "Tổng kết Ngày 90" trên điện thoại.</li>
</ol>
<p><strong>Bản dễ hơn (5 phút — cho ngày mệt, đang rất ngại hoặc mới quay lại sau đợt nghỉ):</strong> Chỉ chấm <em>đúng 2–3 mảng ưu tiên</em> theo 14 ngày gần nhất kèm mỗi mảng 1 dòng sự thật quan sát được, và viết <strong>1 thói quen Giữ lại</strong> + <strong>1 thứ Bỏ đi</strong> (để phần ghi âm sang ngày mai — hoặc mở lại <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-9-3-vuot-tuong">Bài 9.3</a> nếu bạn cần khởi động lại nhẹ trước). <strong>Làm xong bản dễ 5 phút này vẫn tính là Đạt trọn vẹn!</strong></p>
<p><strong>Bản khó hơn (cho người đã quen và muốn rèn thêm):</strong> Dán luôn thẻ nhắc 4 gạch đầu dòng sát ống kính, quay bài nói tổng kết 3 phút (Bậc 1 video riêng tư hoặc Bậc 2 gửi cho bạn đồng hành; tối đa 2 lượt), rồi nhắn 3 dòng tổng kết cho bạn đồng hành (hoặc khung tự lưu Bậc 0).</p>
<p><strong>Đạt khi:</strong> Bạn cầm trên tay hoặc (a) bảng chấm/đối chiếu 7 mảng + tệp <code>d90_capstone</code> (hoặc <code>mini_check</code>) đã lưu + 3 dòng nhận xét trung tính (Bản chuẩn), HOẶC (b) bảng chấm 2–3 mảng ưu tiên + 1 dòng Giữ lại + 1 dòng Bỏ đi viết rõ trên giấy/điện thoại (Bản dễ).</p>

<h3>📝 Câu hỏi nhật ký</h3>
<p>Dành 3–5 phút yên tĩnh tối nay viết thật lòng, không tự phán xét:</p>
<ol>
  <li><strong>Chiến thắng nhỏ suýt bị bỏ quên:</strong> Nhìn vào bảng đối chiếu Ngày 1 – Ngày 90 (và bản ghi âm), có MỘT thay đổi hành vi nhỏ nào trong 90 ngày qua mà giọng khó tính trong đầu bạn định xem nhẹ — nhưng thực sự đã giúp học kỳ hoặc công việc của bạn nhẹ nhàng hơn?</li>
  <li><strong>Cú trượt đã dạy hệ thống điều gì:</strong> Nhớ lại tuần khó nhất trong 90 ngày (thi cử, ốm, tụt nhịp). Bạn rút ra được bài học thực tế nào về cách khởi động lại hoặc bảo vệ năng lượng để Vòng 2 êm hơn?</li>
  <li><strong>Thang điểm 0–10 về độ rõ bằng chứng (theo dõi qua các vòng 90 ngày):</strong> Trên thang <strong>0 đến 10</strong>, lúc này bạn nhìn thấy rõ đến mức nào những <em>bằng chứng hành vi kiểm chứng được</em> từ nỗ lực 90 ngày của mình (0 = chỉ tự chấm bằng tâm trạng và lỗi sai; 10 = nhìn bình tĩnh được vào sổ theo dõi, thói quen và ghi âm thật, kể cả những tuần trượt)? Viết một câu giải thích con số bạn chọn.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <p><strong>Hoàn thiện và lưu trữ trọn Bộ Tổng Kết Cuối Khoá Ngày 90 (tổng khoảng 60 phút — hãy chia làm 2–3 buổi nhỏ, mỗi buổi 15–25 phút cho khỏi vội; làm trên giấy hoặc điện thoại, không cần viết code):</strong></p>
  <ol>
    <li><strong>Buổi 1a — Chấm lại 7 mảng &amp; Tổng kết 13 tuần (15 phút):</strong> Chấm kín theo 14 ngày gần nhất, đặt cạnh điểm xuất phát Ngày 1 để tính đủ 7 mức chênh lệch, cộng số liệu tuần thật Tuần 13 cùng tổng ngày hoạt động trên 90 ngày (<code>[X]/[o]/[E]/[R]</code>), rồi viết tiêu đề trung tính 2 câu. (Chưa tới Ngày 90 hoặc từng đứt nhịp nhiều tuần thì làm trên 14 ngày gần nhất với số liệu đang có.)</li>
    <li><strong>Buổi 1b — Ghi âm &amp; Hoàn tất Phiếu So Âm Thanh A/B (10 phút):</strong> Thu 1 lượt đoạn đọc mẫu Bài 0.1 + đúng hai câu hỏi nói tự do Bài 0.1, lưu tên <code>YYYY-MM-DD_d90_capstone</code> (hoặc <code>mini_check</code>), nghe đối chiếu liền Ngày 1 – Ngày 90 (hoặc 20 giây đối 20 giây nếu ngại) và điền 5 dòng nhận xét trung tính.</li>
    <li><strong>Buổi 2 — Ghi lại Bài nói tổng kết 3 phút (15 phút):</strong> Viết thẻ nhắc 4 gạch đầu dòng, kê điện thoại, chọn đúng bậc tiếp xúc (<strong>Bậc 0</strong> ghi âm riêng tư 90 giây là bước khởi đầu hợp lệ; <strong>Bậc 1</strong> video riêng tư 3 phút là chuẩn; <strong>Bậc 2</strong> chia sẻ bạn đồng hành tuỳ chọn), ghi trong <strong>tối đa 2 lượt</strong> (riêng 2 lượt quay đã hết ~6 phút) rồi tự soát theo 5 tiêu chí trung tính.</li>
    <li><strong>Buổi 3 — Kiểm toán Giữ / Bỏ / Điều chỉnh (10 phút) &amp; Khoá Bản Kế Hoạch Vòng 2 (10 phút):</strong> Phân loại các công cụ Vòng 1 vào Giữ (Bảo trì), Điều chỉnh và Bỏ đi (bỏ ít nhất 1 thứ!), chốt ngày Khoảng thở Bảo trì 3–7 ngày tuỳ chọn, và viết Bản Kế Hoạch Vòng 2 dài 1 trang (Lõi Bảo trì 10–15p + 1–2 ưu tiên mới gọn trong 45p/ngày + câu Nếu–Thì + 4 dòng WOOP + rubric tuần 0–4 + lịch check-in Bậc 1 hoặc Bậc 0).</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả bốn sản phẩm kiểm được — (1) bảng đối chiếu 7 mảng, (2) tệp <code>d90_capstone</code> (hoặc <code>mini_check</code>) kèm phiếu so A/B, (3) bản ghi bài nói tổng kết (Bậc 0, 1 hoặc 2), và (4) bảng Giữ/Bỏ + Bản Kế Hoạch Vòng 2 có đủ WOOP, rubric 0–4 và ngày bắt đầu Ngày 91 rõ ràng — đều nằm gọn trong thư mục <code>luu-tru-vong-1</code> hoặc cuốn sổ của bạn sau 2–3 buổi làm bình tĩnh.</p>
</div>

<h3>❓ Tự kiểm nhanh</h3>
<p><strong>Câu 1:</strong> <strong>Huy (ví dụ hư cấu)</strong> chạm Ngày 90. Mảng Kiểm soát trì hoãn của Huy tăng từ <code>3/10</code> lên <code>6/10</code> và Dám nói tăng từ <code>2/10</code> lên <code>5/10</code> (nay mỗi tuần Huy hỏi 1–2 câu trong giờ thực hành). Tuy vậy Huy vẫn bị trượt ở Tuần 6 lúc thi giữa kỳ và vẫn thấy hồi hộp trước khi nói, nên Huy nghĩ: <em>"Chẳng tới được 9/10, mình vẫn ít nói — rõ ràng kế hoạch 90 ngày thất bại."</em> Huy định bỏ luôn bước nghe so ghi âm và dừng hẳn. Huy đang mắc bẫy gì và nên làm gì?</p>
<div class="callout ok">
  <p><strong>Đáp án:</strong> Huy rơi vào lối nghĩ <strong>"tất cả hoặc không"</strong> (lối nghĩ méo mó theo CBT) và hiểu nhầm rằng phải hết sạch hồi hộp hay thành người hướng ngoại mới là thành công. Tăng <code>+3</code> điểm hành vi ở cả hai mảng ưu tiên — dù có cú trượt Tuần 6 — là bước tiến rất thật, và nghiên cứu của Lally và cộng sự (2010) cho thấy thói quen cần thời gian dao động rất rộng (18–254 ngày) để tự động hoá. Huy nên đặt bảng Ngày 1 cạnh Ngày 90 và nghe so ghi âm, công nhận tiến bộ thật, giữ lại các mỏ neo đang hiệu quả rồi đưa nhẹ nhàng sang Vòng 2 (bảo trì hoặc tiếp tục ở bậc vừa sức).</p>
</div>

<p><strong>Câu 2:</strong> <strong>Mai (ví dụ hư cấu)</strong> hoàn thành Vòng 1 rất tốt với 45 phút/ngày cho Kỷ luật và Dám nói. Hào hứng ở Ngày 90, Mai quyết định không nghỉ khoảng thở nào, giữ nguyên cả 45 phút bài tập Vòng 1 <em>và</em> chồng thêm 45 phút mới cho ba mảng nữa (Trò chuyện, Giọng Hà Nội, Chủ động = tổng 90 phút/ngày) ngay từ 6h00 sáng mai. Điều gì rất dễ xảy ra và Mai nên thiết kế lại Vòng 2 thế nào?</p>
<div class="callout ok">
  <p><strong>Đáp án:</strong> Mai đang đi thẳng vào <strong>ảo tưởng lập kế hoạch</strong> (<em>planning fallacy</em> — Kahneman &amp; Tversky, 1979; Buehler và cộng sự, 1994) và cái bẫy <strong>"chồng thêm thay vì tỉa bớt"</strong> — lịch 90 phút/ngày cho năm mảng sẽ vỡ ngay tuần đầu thi cử hoặc đồ án bận rộn. Thay vào đó, Mai cần chạy bảng <strong>Giữ / Bỏ / Điều chỉnh</strong>, chuyển các thói quen Vòng 1 đã vững sang <strong>Lõi Bảo trì 10–15 phút</strong>, nghỉ Khoảng thở Bảo trì 3–7 ngày, và chỉ đưa lên <strong>1–2 mảng ưu tiên mới</strong> để cả Vòng 2 vẫn nằm gọn trong quỹ <strong>45 phút/ngày</strong>.</p>
</div>

<p><strong>Câu 3:</strong> <strong>Quang (ví dụ hư cấu)</strong> rất ngại đứng trước ống kính. Quang tưởng bài nói tổng kết 3 phút nghĩa là phải học thuộc lòng một bài diễn thuyết không vấp chữ nào, quay một phát ăn ngay rồi đăng lên Facebook cho bạn bè nhận xét — nên Quang trì hoãn liền năm ngày. Quang nên áp dụng hiệu ứng ánh đèn sân khấu và tiếp xúc tăng dần ra sao?</p>
<div class="callout ok">
  <p><strong>Đáp án:</strong> Thứ nhất, <strong>hiệu ứng ánh đèn sân khấu</strong> (Gilovich và cộng sự, 2000) nhắc Quang rằng người khác để ý lỗi nhỏ ít hơn ta tưởng rất nhiều — và bài này <em>không hề</em> yêu cầu đăng mạng xã hội! Thứ hai, theo nguyên lý <strong>tiếp xúc tăng dần</strong> (Wolpe; NICE CG159), Quang hãy chọn bậc nhỏ hợp lệ: <strong>Bậc 0 (ghi âm riêng tư 90 giây)</strong> hoặc <strong>Bậc 1 (video riêng tư 3 phút chỉ lưu trong máy)</strong>, dán thẻ nhắc 4 gạch đầu dòng sát ống kính thay vì học thuộc, và tự đặt trần <strong>tối đa 2 lượt quay</strong> (vấp thì dừng 1 giây rồi nói tiếp).</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Day-1 vs. Day-90 diff (bảng đối chiếu Ngày 1–90)</span><span class="v">Bảng đặt song song điểm hành vi 7 mảng, số liệu 1 tuần thật và sổ 13 tuần với điểm xuất phát Ngày 1 để nhìn thấy tiến bộ thật.</span></div>
  <div class="kv"><span class="k">A/B audio comparison (so âm thanh A/B)</span><span class="v">Nghe liền bản ghi âm Ngày 1 và Ngày 90 trên cùng một đoạn đọc để đánh giá trung tính âm lượng, tốc độ, độ rõ chữ và sự bình tĩnh.</span></div>
  <div class="kv"><span class="k">3-minute capstone talk (bài nói tổng kết 3 phút)</span><span class="v">Bài trình bày 4 chặng có ghi lại (Xuất phát, Hệ thống &amp; Cú trượt, Bằng chứng, Vòng 2) thực hiện ở bậc tiếp xúc phù hợp sức mình.</span></div>
  <div class="kv"><span class="k">Keep / Drop / Tweak audit (kiểm toán Giữ/Bỏ/Chỉnh)</span><span class="v">Buổi hồi cứu cuối quý để đưa thói quen đã vững sang bảo trì, sửa thứ còn cấn và bỏ hẳn thủ tục thừa gây ma sát.</span></div>
  <div class="kv"><span class="k">Maintenance Mode (Chế độ Bảo trì)</span><span class="v">Lõi gọn 10–15 phút/ngày giúp bảo vệ thành quả Vòng 1 mà không chiếm hết quỹ thời gian cho kỹ năng mới.</span></div>
  <div class="kv"><span class="k">Moral licensing (xu hướng tự cho phép buông)</span><span class="v">Xu hướng định tính (Monin &amp; Miller, 2001) dễ tự cho phép mình buông lỏng ngay sau khi vừa làm xong một việc tốt.</span></div>
  <div class="kv"><span class="k">Cycle 2 (Vòng 2 — Ngày 91–180)</span><span class="v">Kế hoạch 90 ngày kế tiếp ghép Lõi Bảo trì với 1–2 mảng ưu tiên mới ngay trong cùng quỹ 45 phút/ngày bền vững.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Đo bằng hành vi, đừng chấm bằng cảm giác:</strong> Chấm kín lại 7 mảng rồi đặt cạnh điểm xuất phát Ngày 1 và sổ 13 tuần giúp bảo vệ các bước tiến +2/+3 thật trước lối nghĩ "tất cả hoặc không".</li>
  <li><strong>Dùng phép so ghi âm A/B để dễ đối chiếu:</strong> Thu lại đúng đoạn đọc mẫu và hai câu hỏi nói tự do của Bài 0.1 vào Ngày 90 rồi nghe liền với Ngày 1 giúp dễ so sánh những thay đổi chậm về âm lượng, tốc độ và độ rõ (chưa nghe thấy khác rõ cũng bình thường, không phải thất bại) — trong khi luôn trân trọng giọng quê như bản sắc của mình.</li>
  <li><strong>Nói ra hành trình trong 3 phút có cấu trúc:</strong> Dùng thẻ nhắc 4 chặng (Xuất phát → Hệ thống &amp; Cú trượt → Bằng chứng → Vòng 2), chọn đúng bậc tiếp xúc (Bậc 0 ghi âm riêng hay Bậc 1 video riêng đều đạt), và dừng ở tối đa 2 lượt quay.</li>
  <li><strong>Tỉa gọn trước khi thêm mới:</strong> Chạy bảng Giữ / Bỏ / Điều chỉnh và mạnh dạn bỏ ít nhất một thủ tục gây ma sát để hệ thống của bạn càng đi xa càng nhẹ.</li>
  <li><strong>Giữ nguyên quỹ 45 phút khi bước sang Vòng 2:</strong> Có thể nghỉ Khoảng thở Bảo trì 3–7 ngày (gợi ý của khoá để nghỉ ngơi mà vẫn giữ lời nhắc nhẹ), chuyển thói quen cũ đã vững vào Lõi Bảo trì 10–15 phút, và chỉ nâng 1–2 mảng tạm gác lên làm ưu tiên mới.</li>
  <li><strong>Bạn không còn bắt đầu từ con số 0 nữa:</strong> Hoàn thành 90 ngày không biến bạn thành người khác — nó để lại cho bạn bằng chứng rõ ràng rằng bạn biết dựng hệ thống, biết đứng dậy sau cú trượt, biết nói rõ khi cần, và có thể tiếp tục nâng cấp mình một cách bình tĩnh trong nhiều năm tới.</li>
</ul>

<a class="link-card" href="https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">NHS — Hướng dẫn và công cụ tự trợ giúp sức khoẻ tinh thần</span><span class="lc-sub">Nguồn công cụ tự theo dõi hành vi và phản tư theo khung CBT đáng tin cậy để bạn tiếp tục đồng hành sau Ngày 90.</span></span>
</a>
<a class="link-card" href="https://www.toastmasters.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🎤</span>
  <span class="lc-body"><span class="lc-title">Toastmasters International — Câu lạc bộ luyện nói trước đám đông</span><span class="lc-sub">Câu lạc bộ luyện nói thành lập năm 1924 — một nơi tuỳ chọn để luyện nói thêm và nhận góp ý ngoài đời thật (không phải bằng chứng nghiên cứu).</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Spotlight_effect" target="_blank" rel="noopener">
  <span class="lc-ico">💡</span>
  <span class="lc-body"><span class="lc-title">Spotlight effect — Hiệu ứng ánh đèn sân khấu (Gilovich và cộng sự, 2000)</span><span class="lc-sub">Giải thích vì sao ta luôn phóng đại mức người khác để ý lỗi nhỏ — hữu ích mỗi khi bạn bật máy quay hoặc đứng lên trình bày.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Implementation_intention" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Implementation intention — Kế hoạch "nếu… thì…" (Gollwitzer)</span><span class="lc-sub">Tài liệu tổng quan về cách neo các mảng ưu tiên Vòng 2 vào đúng giờ và bối cảnh cụ thể để Ngày 91–180 chạy đều không cần khẩu hiệu.</span></span>
</a>
</div>
`,
    },
  ],
};
