/**
 * phong-van-big-tech — Chapter 4 — System design for new grads and mid-level / Chương 4 — System design cho new grad và mid-level
 * Mọi nhân vật, website và sự cố trong ví dụ (Minh, notes.example, TaskHub, LabFlow) là tưởng tượng.
 * GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 4 — System design for new grads and mid-level|||Chương 4 — System design cho new grad và mid-level",
  description: "Kỳ vọng thật theo cấp và cách trình bày trong 45 phút.",
  lessons: [
    {
      title: "4.1 — If you took System Design: what the interview version adds|||4.1 — Nếu đã học System Design: bản phỏng vấn thêm gì",
      slug: "pvbt-4-1-neu-da-hoc-sysd",
      type: "LESSON",
      isFreePreview: true,
      description: "Cầu nối từ khoá System Design thực chiến và IT Interview Prep 7.3 sang vòng phỏng vấn 45 phút ở big tech: giới hạn giờ ép phân loại ưu tiên, ứng biến khi người phỏng vấn bẻ lái trực tiếp, và chuẩn kỳ vọng theo cấp bậc New Grad vs Mid-Level.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.1 · From System Design in Practice to the interview room</span>
<h2>Studying System Design gave you the building blocks — the 45-minute interview adds time compression, live steering, and level-calibrated depth</h2>
<p class="lead">If you already finished <a href="/courses/system-design">System Design in Practice</a> and the junior overview in <a href="/courses/interview-prep">IT Interview Prep</a>, you already know how CDNs, caches, databases, queues, and back-of-the-envelope numbers work. Yet strong engineers who build real systems still stumble in big-tech and regional System Design rounds because the interview version is a <strong>different sport</strong>: a hard 45-minute clock, an interviewer actively steering the conversation mid-flight, and an invisible rubric calibrated to your exact target level (New Grad vs Mid-Level vs Senior+).</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<h3>1. What you already own — and what the interview version adds</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design 1.1 — Back-of-the-envelope estimation with real measurements</a> and <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">IT Interview Prep 7.3 — System design for juniors</a>: how to measure real CPU/RAM/disk latency, convert DAU to average/peak/spike QPS and 5-year storage, explain the seven core building blocks (CDN, reverse proxy, stateless app, cache, relational DB, object storage, queue), walk through a small URL shortener, and present your own project architecture honestly. We do <strong>not</strong> repeat those foundations here; instead, this lesson focuses strictly on the three shifts that separate real-world System Design study from a live big-tech interview round.</p></div>

<p><strong>Everyday analogy:</strong> working through <a href="/courses/system-design">System Design in Practice</a> is like <strong>being an architect with three months to draft a complete house blueprint</strong> — you have time to measure soil density, check every electrical outlet, and compare concrete suppliers. A 45-minute big-tech System Design interview is like <strong>sketching an emergency footbridge in 40 minutes while a senior civil inspector stands beside you</strong>, suddenly announces "the river just doubled in width and heavy trucks now cross every five seconds," and grades whether you reinforce the right pier first instead of arguing about handrail paint.</p>

<p>Everything you learned across Chapters 0–10 of <a href="/courses/system-design">System Design in Practice</a> — scoping requirements (<a href="/courses/system-design/learn?lessonSlug=sysd-0-2-yeu-cau">0.2</a>), finding bottlenecks (<a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">1.2</a>), scaling from one VPS to multi-region (<a href="/courses/system-design/learn?lessonSlug=sysd-2-1-mot-may">2.1</a>–<a href="/courses/system-design/learn?lessonSlug=sysd-2-5-shard-multiregion">2.5</a>), choosing databases, caches, queues, object storage, and IDs (<a href="/courses/system-design/learn?lessonSlug=sysd-3-1-csdl">3.1</a>–<a href="/courses/system-design/learn?lessonSlug=sysd-3-5-dinh-danh">3.5</a>), plus deep dives on rate limiters (<a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">5.1</a>), notifications (<a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">6.4</a>), and double-booking prevention (<a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">9.2</a>) — remains your exact technical vocabulary. On top of that foundation, the interview version layers three new pressures:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 3 · Level Bar</span><span class="lz-v"><strong>Level-calibrated expectations (New Grad vs Mid-Level vs Senior+):</strong> the exact same prompt is graded differently depending on whether you are targeting entry-level (coherence and clean fundamentals) or Mid-Level / SDE II (proactive bottlenecks, failure mechanics, and concrete trade-offs).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Live Steering</span><span class="lz-v"><strong>Interviewer-steered conversation:</strong> unlike a solo course project, the interviewer interrupts, narrows scope, jumps traffic 100x, or injects a split-brain failure mid-round to test live engineering judgment instead of memorized diagrams.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 1 · Hard Clock</span><span class="lz-v"><strong>Strict 45-minute compression (~40 working minutes):</strong> you cannot cover every endpoint, column, or 5-year disk bloat factor. You must triage ruthlessly so at least 15 minutes stay protected for the highest-risk deep dive.</span></div>
<div class="lz-layer"><span class="lz-k">Base · Already Owned</span><span class="lz-v"><strong>Your toolkit from <a href="/courses/system-design">System Design</a> &amp; <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">IT Interview Prep 7.3</a>:</strong> building blocks, latency/QPS intuition, data-access patterns, and honest reflection on your own projects.</span></div>
</div>

<p>Put all three environments side by side so you see why switching mental modes matters the instant the video call starts:</p>

<table>
<thead>
<tr><th>Dimension</th><th>Course / Real Project (<a href="/courses/system-design">System Design</a>)</th><th>Vietnam Junior Screen (<a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">7.3</a>)</th><th>Big-Tech &amp; Regional 45-Min Loop (This Chapter)</th></tr>
</thead>
<tbody>
<tr><td><strong>Time horizon</strong></td><td>Hours or days per chapter; you can benchmark, rewrite, and read docs.</td><td>15–30 min walkthrough of your own project or a small bounded design.</td><td>45-minute calendar slot (~40 real working minutes) from blank canvas to deep dive.</td></tr>
<tr><td><strong>Who drives the agenda</strong></td><td>You follow a structured curriculum or product spec calmly from start to finish.</td><td>Interviewer asks sequential questions about boxes you drew.</td><td><strong>Collaborative steering:</strong> you drive the macro pace, while the interviewer redirects scope, scale, and failure modes live.</td></tr>
<tr><td><strong>Role of estimation math</strong></td><td>Exact measurements, hardware benchmarks, and 5-year storage bloat spreadsheets.</td><td>Rough sanity check to verify whether one server is enough.</td><td><strong>Decision-driving order-of-magnitude math</strong> (2–3 min max) solely to justify a concrete architecture boundary — as in Google SRE's NALSD approach.</td></tr>
<tr><td><strong>Failure &amp; edge cases</strong></td><td>Tested iteratively in staging/production over weeks.</td><td>Naming your Single Point of Failure (SPOF) honestly.</td><td>Proactively defending against concurrency races, zombie workers, partial outages, and hot partitions under live questioning.</td></tr>
<tr><td><strong>How you are graded</strong></td><td>Whether the running system works cleanly in production.</td><td>Foundational grasp of how web components connect and honest project ownership.</td><td>Standardized signal rubric aligned to target level (Entry/New Grad vs Mid/SDE II vs Senior+) reviewed by an independent debrief/committee.</td></tr>
</tbody>
</table>

<p>Notice the clean boundary across Chapter 4 so nothing overlaps: this lesson (<strong>4.1</strong>) resets your mental model around the <strong>clock</strong>, <strong>live steering</strong>, and <strong>level bar</strong>. Next, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-2-khung-45">Lesson 4.2</a> gives you the full 7-stage minute-by-minute 45-minute playbook; <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-3-de-mau">Lesson 4.3</a> walks through three classic new-grad/mid worked problems (Rate Limiter, Notification Service, and LabFlow Room Booking); and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-4-object-design">Lesson 4.4</a> tackles Object-Oriented / Low-Level Design (OOD/LLD). Specialized SRE capacity rounds (NALSD) and ML/LLM system design wait in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-3-nalsd">Lesson 5.3</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-6-2-ml-system-design">6.2</a>, and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-6-3-llm-app-design">6.3</a>.</p>

<h3>2. Time is bounded: why 45 minutes forces triage instead of exhaustive design</h3>
<p><strong>Everyday analogy:</strong> designing a system over two weeks at work is an <strong>annual full-body medical checkup</strong> — you check eyesight, dental, cholesterol, and vitamins calmly. A 45-minute System Design interview is <strong>emergency-room triage</strong>: if a patient arrives with chest pain, spending 20 minutes measuring their height and reviewing childhood vaccinations guarantees failure, even if every measurement is accurate.</p>

<p>When you subtract 2 minutes for brief greetings and 3 minutes at the end for your questions, a 45-minute interview leaves roughly <strong>40 working minutes</strong>. Candidates coming straight out of thorough project work make an ironic mistake: because they <em>know</em> so much about schemas, authentication, Dockerfiles, and 5-year storage bloat, they spend 30+ minutes perfecting low-risk details — leaving zero time for the core distributed bottleneck the interviewer actually came to evaluate.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Phase 1 · Fast Scope</span><span class="lz-t">Trim to 2–3 core flows</span><span class="lz-d">Confirm what is <em>out of scope</em> (login, billing UI, admin CRUD) in 3–5 minutes so you never waste time on boilerplate.</span></div>
<div class="lz-step"><span class="lz-k">Phase 2 · Math for Decisions</span><span class="lz-t">2–3 numbers that change boxes</span><span class="lz-d">Compute only the QPS, payload, or latency bound that decides single-node vs cache/queue/sharding — skip unused arithmetic.</span></div>
<div class="lz-step"><span class="lz-k">Phase 3 · Skeleton HLD</span><span class="lz-t">End-to-end happy path fast</span><span class="lz-d">Draw clean boxes and data flow in ~10 minutes, pause, and invite the interviewer to steer where they want depth.</span></div>
<div class="lz-step"><span class="lz-k">Phase 4 · Protected Deep Dive</span><span class="lz-t">Guard 15–18 min for hard parts</span><span class="lz-d">Spend the heart of the interview on the 1–2 hardest bottlenecks, failure modes, and trade-offs (full 7-step clock in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-2-khung-45">Lesson 4.2</a>).</span></div>
</div>

<h4>See the time-compression math with your own eyes (hand calculation + numpy simulation)</h4>
<p>Let us prove mathematically why "being extra thorough early" kills your deep-dive signal:</p>
<ul>
<li><strong>Plain-language intuition:</strong> a 40-minute working budget is a fixed container. Every minute spent listing 15 optional table columns or calculating 5-year backup compression when the interviewer never asked is subtracted 1-for-1 from the deep-dive window where Mid-Level signals actually happen.</li>
<li><strong>Formula:</strong> <code>T<sub>deep</sub> = max(0, T<sub>work</sub> − (T<sub>req</sub> + T<sub>est</sub> + T<sub>hld</sub> + T<sub>pivot</sub>))</code>, where <code>T<sub>work</sub> = 40</code> working minutes, <code>T<sub>req</sub></code> is requirement scoping, <code>T<sub>est</sub></code> is estimation, <code>T<sub>hld</sub></code> is high-level drawing, and <code>T<sub>pivot</sub></code> is time spent responding to a live interviewer steering pivot.</li>
<li><strong>Small hand calculation:</strong>
  <ul>
  <li><strong>Strategy A (Textbook / Project Mode):</strong> <code>8 + 10 + 16 + 5 = 39</code> min used before deep dive → <code>T<sub>deep</sub> = max(0, 40 − 39) = 1</code> minute left! You never reach failure modes or trade-offs.</li>
  <li><strong>Strategy B (Interview Triage Mode):</strong> <code>4 + 3 + 10 + 5 = 22</code> min used → <code>T<sub>deep</sub> = max(0, 40 − 22) = 18</code> minutes protected for deep bottlenecks and failure recovery.</li>
  <li><strong>Strategy C (Buzzword Box-Drawer Mode):</strong> skips scoping and math (<code>1 + 0 + 8 = 9</code> min), draws generic boxes, then gets hit with <code>12</code> min of chaotic rework when the interviewer challenges hidden constraints → <code>19</code> min left on paper, yet high probability of a fatal architectural mismatch.</li>
  </ul>
</li>
<li><strong>Verify with <code>numpy</code> across 1,000 synthetic 45-minute rounds</strong> (<code>.venv/bin/python chay/pvbt-4-1-neu-da-hoc-sysd/01-time-budget-simulator.py</code>). Note: this is a <em>synthetic teaching simulation</em> (<code>seed=42</code>, assuming a deep dive needs at least 12 minutes) to visualize pacing trade-offs — not real company pass rates.</li>
</ul>

<pre><code class="language-python"><span class="tok-comment"># 01-time-budget-simulator.py</span>
<span class="tok-comment"># Simulates 1,000 synthetic 45-minute System Design interviews (40 working minutes</span>
<span class="tok-comment"># after 5 minutes of intro + closing Q&amp;A).</span>
<span class="tok-comment"># Compares 3 time-allocation strategies when an interviewer injects a live pivot:</span>
<span class="tok-comment">#   A. Textbook / Project Mode (spends too long on exhaustive schema &amp; 5-yr math)</span>
<span class="tok-comment">#   B. Interview Triage Mode (tight scope + order-of-magnitude math + deep dive)</span>
<span class="tok-comment">#   C. Buzzword Box-Drawer Mode (skips requirements/math, triggers chaotic rework)</span>
<span class="tok-comment"># Note: Synthetic teaching simulation (seed=42), NOT real hiring data from any company.</span>

import numpy as np

np.set_printoptions(precision=2, suppress=True)

<span class="tok-comment"># --- Part A: Small hand-verified example (T_work = 40 minutes) ---</span>
t_total = 45
t_intro_qa = 5
t_work = t_total - t_intro_qa  <span class="tok-comment"># 40 working minutes</span>

<span class="tok-comment"># Columns: [T_req, T_est, T_hld, T_pivot_overhead]</span>
examples = np.array(
    [
        [8, 10, 16, 5],  <span class="tok-comment"># A: Textbook / Project mode -&gt; 1 min left for deep dive</span>
        [4, 3, 10, 5],   <span class="tok-comment"># B: Interview Triage mode -&gt; 18 min left for deep dive</span>
        [1, 0, 8, 12],   <span class="tok-comment"># C: Buzzword Box-Drawer -&gt; 19 min left, but high fatal-flaw risk</span>
    ]
)
used_before_deep = np.sum(examples, axis=1)
t_deep_examples = np.maximum(0, t_work - used_before_deep)

print("=== PHAN A: TINH TAY PHUT CON LAI CHO DAO SAU (T_work = 40 phut) ===")
labels = [
    "A. Kieu sach giao khoa (8+10+16+5)",
    "B. Kieu phan loai phong van (4+3+10+5)",
    "C. Ve hop bo yeu cau/so (1+0+8+12)",
]
for lbl, row, used, rem in zip(labels, examples, used_before_deep, t_deep_examples):
    print(f"  {lbl:&lt;40} -&gt; da dung {used:2d}p | con T_deep = max(0, 40 - {used:2d}) = {rem:2d} phut")
print()

<span class="tok-comment"># --- Part B: 1,000 synthetic 45-minute interviews with numpy (seed=42) ---</span>
rng = np.random.default_rng(42)
n_rounds = 1000
min_deep_needed = 12.0  <span class="tok-comment"># Need &gt;= 12 min to cover bottleneck + failure mode + trade-offs</span>


def simulate_strategy(req_m, est_m, hld_m, piv_m, flaw_prob):
    t_req = np.clip(rng.normal(req_m, 1.5, n_rounds), 0.5, 15.0)
    t_est = np.clip(rng.normal(est_m, 1.5, n_rounds), 0.0, 15.0)
    t_hld = np.clip(rng.normal(hld_m, 2.5, n_rounds), 5.0, 25.0)
    t_piv = np.clip(rng.normal(piv_m, 2.0, n_rounds), 2.0, 18.0)
    t_deep = np.maximum(0.0, t_work - (t_req + t_est + t_hld + t_piv))
    fatal_flaw = rng.random(n_rounds) &lt; flaw_prob
    return t_deep, fatal_flaw


deep_a, flaw_a = simulate_strategy(8.0, 9.5, 15.0, 5.0, 0.15)
deep_b, flaw_b = simulate_strategy(4.0, 3.0, 10.0, 5.0, 0.10)
deep_c, flaw_c = simulate_strategy(1.5, 0.5, 8.5, 11.5, 0.62)


def report(name, t_deep, fatal_flaw):
    enough_deep = t_deep &gt;= min_deep_needed
    strong = enough_deep &amp; (~fatal_flaw)
    flawed = enough_deep &amp; fatal_flaw
    shallow = ~enough_deep
    p_strong = float(np.mean(strong) * 100.0)
    p_flawed = float(np.mean(flawed) * 100.0)
    p_shallow = float(np.mean(shallow) * 100.0)
    avg_deep = float(np.mean(t_deep))
    bar = "#" * int(round(p_strong / 2.0))
    print(
        f"{name:&lt;28} | TB dao sau: {avg_deep:4.1f}p | Dat manh: {p_strong:5.1f}% "
        f"| Hong goc: {p_flawed:5.1f}% | Nong (&lt;12p): {p_shallow:5.1f}% | {bar}"
    )


print("=== PHAN B: MO PHONG 1.000 BUOI 45 PHUT (T_work=40p, seed=42, du lieu gia dinh) ===")
report("A. Kieu sach giao khoa", deep_a, flaw_a)
report("B. Phan loai phong van", deep_b, flaw_b)
report("C. Ve hop bo yeu cau/so", deep_c, flaw_c)</code></pre>

<div class="out">=== PHAN A: TINH TAY PHUT CON LAI CHO DAO SAU (T_work = 40 phut) ===
  A. Kieu sach giao khoa (8+10+16+5)       -&gt; da dung 39p | con T_deep = max(0, 40 - 39) =  1 phut
  B. Kieu phan loai phong van (4+3+10+5)   -&gt; da dung 22p | con T_deep = max(0, 40 - 22) = 18 phut
  C. Ve hop bo yeu cau/so (1+0+8+12)       -&gt; da dung 21p | con T_deep = max(0, 40 - 21) = 19 phut

=== PHAN B: MO PHONG 1.000 BUOI 45 PHUT (T_work=40p, seed=42, du lieu gia dinh) ===
A. Kieu sach giao khoa       | TB dao sau:  3.1p | Dat manh:   0.5% | Hong goc:   0.1% | Nong (&lt;12p):  99.4% |
B. Phan loai phong van       | TB dao sau: 17.9p | Dat manh:  84.5% | Hong goc:  10.1% | Nong (&lt;12p):   5.4% | ##########################################
C. Ve hop bo yeu cau/so      | TB dao sau: 17.4p | Dat manh:  37.8% | Hong goc:  54.6% | Nong (&lt;12p):   7.6% | ###################</div>

<p>Read that output carefully (run on the authoring machine: macOS arm64, Python 3.14.6, numpy 2.5.2, deterministic with <code>seed=42</code>). Under these synthetic assumptions, Textbook Mode averages only <code>3.1</code> minutes of deep dive and ends up shallow in <code>99.4%</code> of rounds — not because the candidate lacked knowledge, but because they spent the clock on the wrong half of the problem. Buzzword Box-Drawing protects time on paper (<code>17.4</code> min), yet hits a structural mismatch in <code>54.6%</code> of rounds because it skipped scoping and numbers. Interview Triage balances 4 minutes of scoping and 3 minutes of decision-driving math to guard <code>17.9</code> minutes of deep dive and hit strong signal in <code>84.5%</code> of simulated rounds.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — treating a 45-minute System Design interview like a full architecture document.</strong> Listing every REST endpoint for login, password reset, pagination, and user profiles eats 15 minutes and earns almost zero signal. State one crisp sentence instead: <em>"I will treat authentication and user management as an existing upstream service so we can focus our 40 minutes on task dispatch and lease safety — does that match what you want to explore?"</em></p></div>

<h3>3. The interviewer steers the story: handling live pivots without freezing or fighting</h3>
<p><strong>Everyday analogy:</strong> reciting a rehearsed system design from a blog is like <strong>driving a fixed city bus route</strong> — you stop at the exact same six stops whether anyone is waiting or not. A real big-tech System Design round is like <strong>driving a taxi with a passenger calling turns live</strong>: "Skip the highway, take the back street — oh, that bridge is out, reroute south." Good drivers do not freeze and do not argue that the highway was on their study sheet; they acknowledge the new constraint, re-check the map, and adapt smoothly.</p>

<p>Why do interviewers steer so aggressively? Because every candidate has read the same diagrams online. Steering is how an interviewer separates <em>memorized templates</em> from <em>genuine engineering reasoning</em>. Watch for the four classic steering moves:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Scope Narrowing ("Skip X, focus only on Y")</div><div class="lz-nsub">They cut peripheral features to save your clock and pull you directly into the core mechanism they want graded. <strong>Response:</strong> thank them, explicitly park X, and zoom straight into Y.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Scale / Workload Jump ("Now 100x more writes")</div><div class="lz-nsub">Your clean single-PostgreSQL design works at current load — so they multiply write QPS or payload size to watch which box breaks first and whether you re-estimate before adding components.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Failure Injection ("This node freezes for 70 seconds")</div><div class="lz-nsub">They kill a worker, delay a network packet, or expire a lease to test whether your design loses data, corrupts state, or silently duplicates work.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Trade-off Challenge ("Why Redis instead of Postgres here?")</div><div class="lz-nsub">Not necessarily a sign you are wrong! Often they are checking whether you know the <em>cost</em> of your own choice (durability, memory ceiling, operational complexity) and can compare alternatives calmly.</div></div></div>
</div>

<h4>Live Walkthrough on a Sample Project: 3 Steering Pivots on TaskHub's AI-Agent Lease System</h4>
<p>To avoid repeating the URL shortener from <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">IT Interview Prep 7.3</a> or the upcoming Rate Limiter / LabFlow Room Booking in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-3-de-mau">Lesson 4.3</a>, let us test live steering on a real mechanism Minh already built in <strong>TaskHub</strong>: AI agents claim tasks using a time-bounded <strong>lease</strong> (renting a task for a fixed duration), send periodic <strong>heartbeats</strong> to prove they are alive, and a <strong>60-second reaper scanner</strong> marks expired leases as <code>Blocked</code> and alerts the owner.</p>

<p>Now watch how three short steering sentences from an interviewer flip the architecture in real time — verified with a runnable Node.js estimator (<code>node chay/pvbt-4-1-neu-da-hoc-sysd/02-steering-pivot-estimator.mjs</code>). When traffic climbs past one database node, the estimator also introduces a <strong>fencing token</strong> — a monotonically increasing lease number checked on commit so an old agent whose lease expired cannot overwrite a newer agent's work (we will build and test it directly in Demo 3 right below):</p>

<pre><code class="language-javascript"><span class="tok-comment">// 02-steering-pivot-estimator.mjs</span>
<span class="tok-comment">// Live "Interviewer Steers the Story" capacity &amp; architecture pivot estimator.</span>
<span class="tok-comment">// Context: TaskHub's AI-Agent Task Dispatch &amp; Lease/Heartbeat System (from sample project).</span>
<span class="tok-comment">// Shows how ONE steering question from an interviewer changes write QPS, bandwidth,</span>
<span class="tok-comment">// and the required storage/execution tier immediately.</span>

import assert from 'node:assert/strict';

const SINGLE_PG_SAFE_WRITE_QPS = 1500;   <span class="tok-comment">// Conservative budget for durable row updates on 1 node</span>
const CLOUDFLARE_TIMEOUT_SEC = 100;      <span class="tok-comment">// Sample constraint from notes.example (~100-125s -&gt; 524)</span>

function estimateScenario(s) {
  const heartbeatQps = s.activeAgents / s.heartbeatIntervalSec;
  const peakHeartbeatQps = heartbeatQps * s.burstFactor;
  const totalWriteQps = peakHeartbeatQps + s.taskClaimsPerSec;
  const inboundMbps = (totalWriteQps * s.payloadBytes * 8) / 1_000_000;
  const reaperScanRows = s.activeAgents;
  const needsAsyncTransport = s.maxTaskRuntimeSec &gt;= CLOUDFLARE_TIMEOUT_SEC;

  let leaseTier;
  if (totalWriteQps &lt;= SINGLE_PG_SAFE_WRITE_QPS) {
    leaseTier = 'Single PostgreSQL (indexed lease_expires_at + 60s reaper)';
  } else if (totalWriteQps &lt;= 40_000) {
    leaseTier = 'Redis TTL leases + fencing token in PostgreSQL on state commit';
  } else {
    leaseTier = 'Sharded Redis lease cluster + partitioned durable DB/event log + fencing token';
  }

  return {
    name: s.name,
    heartbeatQps: Number(heartbeatQps.toFixed(1)),
    peakHeartbeatQps: Number(peakHeartbeatQps.toFixed(1)),
    totalWriteQps: Number(totalWriteQps.toFixed(1)),
    inboundMbps: Number(inboundMbps.toFixed(2)),
    reaperScanRows,
    needsAsyncTransport,
    leaseTier,
  };
}

<span class="tok-comment">// --- 1. Eight unit assertions to verify estimation invariants ---</span>
const small = estimateScenario({
  name: 'Small test',
  activeAgents: 20,
  heartbeatIntervalSec: 30,
  burstFactor: 2,
  taskClaimsPerSec: 1,
  payloadBytes: 256,
  maxTaskRuntimeSec: 30,
});
assert.equal(small.heartbeatQps, 0.7);
assert.equal(small.needsAsyncTransport, false);
assert.match(small.leaseTier, /Single PostgreSQL/);

const medium = estimateScenario({
  name: 'Medium pivot test',
  activeAgents: 50_000,
  heartbeatIntervalSec: 5,
  burstFactor: 2,
  taskClaimsPerSec: 200,
  payloadBytes: 256,
  maxTaskRuntimeSec: 180,
});
assert.equal(medium.heartbeatQps, 10_000);
assert.equal(medium.totalWriteQps, 20_200);
assert.equal(medium.needsAsyncTransport, true);
assert.match(medium.leaseTier, /Redis TTL leases/);

const huge = estimateScenario({
  name: 'Huge pivot test',
  activeAgents: 200_000,
  heartbeatIntervalSec: 5,
  burstFactor: 2,
  taskClaimsPerSec: 1000,
  payloadBytes: 256,
  maxTaskRuntimeSec: 300,
});
assert.match(huge.leaseTier, /Sharded Redis/);
console.log('OK 8/8 (Node.js Demo 2 - kiem tra cong thuc uoc luong va nguong chuyen tang)');
console.log('');

<span class="tok-comment">// --- 2. Four live interview steering pivots on TaskHub task dispatch ---</span>
const scenarios = [
  {
    name: 'Moc 0: TaskHub hien tai (noi bo)',
    activeAgents: 20,
    heartbeatIntervalSec: 30,
    burstFactor: 2,
    taskClaimsPerSec: 2,
    payloadBytes: 256,
    maxTaskRuntimeSec: 45,
  },
  {
    name: 'Be lai 1: Tang 50.000 agent, heartbeat 5s',
    activeAgents: 50_000,
    heartbeatIntervalSec: 5,
    burstFactor: 2,
    taskClaimsPerSec: 300,
    payloadBytes: 256,
    maxTaskRuntimeSec: 45,
  },
  {
    name: 'Be lai 2: Tac vu AI chay 180s (qua nguong 524)',
    activeAgents: 50_000,
    heartbeatIntervalSec: 5,
    burstFactor: 2,
    taskClaimsPerSec: 300,
    payloadBytes: 512,
    maxTaskRuntimeSec: 180,
  },
  {
    name: 'Be lai 3: Da khu vuc 250.000 agent',
    activeAgents: 250_000,
    heartbeatIntervalSec: 5,
    burstFactor: 2,
    taskClaimsPerSec: 1_500,
    payloadBytes: 256,
    maxTaskRuntimeSec: 180,
  },
];

console.log('=== ANH HUONG CUA 3 CU BE LAI TU NGUOI PHONG VAN (TASKHUB LEASE SYSTEM) ===');
console.log('Gia dinh: 1 PostgreSQL ghi ben &lt;= 1.500 write/s; nguong cat HTTP proxy = 100s.');
console.log('');
for (const s of scenarios) {
  const r = estimateScenario(s);
  console.log(&#96;[&#36;{r.name}]&#96;);
  console.log(
    &#96;  Heartbeat TB: &#36;{r.heartbeatQps} req/s | Dinh ghi (x&#36;{s.burstFactor} + claim): &#36;{r.totalWriteQps} write/s | Bang thong vao: &#36;{r.inboundMbps} Mbps&#96;
  );
  console.log(
    &#96;  HTTP dong bo duoc khong?: &#36;{r.needsAsyncTransport ? 'KHONG (nguy co 524 -&gt; dung async/stream + webhook)' : 'CO (tac vu ngan)'}&#96;
  );
  console.log(&#96;  Kien truc phu hop: &#36;{r.leaseTier}&#96;);
  console.log('');
}</code></pre>

<div class="out">OK 8/8 (Node.js Demo 2 - kiem tra cong thuc uoc luong va nguong chuyen tang)

=== ANH HUONG CUA 3 CU BE LAI TU NGUOI PHONG VAN (TASKHUB LEASE SYSTEM) ===
Gia dinh: 1 PostgreSQL ghi ben &lt;= 1.500 write/s; nguong cat HTTP proxy = 100s.

[Moc 0: TaskHub hien tai (noi bo)]
  Heartbeat TB: 0.7 req/s | Dinh ghi (x2 + claim): 3.3 write/s | Bang thong vao: 0.01 Mbps
  HTTP dong bo duoc khong?: CO (tac vu ngan)
  Kien truc phu hop: Single PostgreSQL (indexed lease_expires_at + 60s reaper)

[Be lai 1: Tang 50.000 agent, heartbeat 5s]
  Heartbeat TB: 10000 req/s | Dinh ghi (x2 + claim): 20300 write/s | Bang thong vao: 41.57 Mbps
  HTTP dong bo duoc khong?: CO (tac vu ngan)
  Kien truc phu hop: Redis TTL leases + fencing token in PostgreSQL on state commit

[Be lai 2: Tac vu AI chay 180s (qua nguong 524)]
  Heartbeat TB: 10000 req/s | Dinh ghi (x2 + claim): 20300 write/s | Bang thong vao: 83.15 Mbps
  HTTP dong bo duoc khong?: KHONG (nguy co 524 -&gt; dung async/stream + webhook)
  Kien truc phu hop: Redis TTL leases + fencing token in PostgreSQL on state commit

[Be lai 3: Da khu vuc 250.000 agent]
  Heartbeat TB: 50000 req/s | Dinh ghi (x2 + claim): 101500 write/s | Bang thong vao: 207.87 Mbps
  HTTP dong bo duoc khong?: KHONG (nguy co 524 -&gt; dung async/stream + webhook)
  Kien truc phu hop: Sharded Redis lease cluster + partitioned durable DB/event log + fencing token</div>

<p>Look at how cleanly the numbers tell you <em>when</em> to change boxes: at Baseline (20 agents, 30s heartbeat), peak write load is <code>3.3 write/s</code> — putting Redis or Kafka there would be pure over-engineering. The instant the interviewer steers to <strong>Pivot 1</strong> (50,000 agents, 5s heartbeat), write load jumps to <code>20,300 write/s</code> (past our explicit conservative assumption of <code>1,500 durable writes/s</code> on one PostgreSQL node). That single calculation justifies moving ephemeral heartbeats into Redis TTL keys while keeping durable task state commits in PostgreSQL! At <strong>Pivot 2</strong> (180-second AI tasks), you connect directly to a sample production constraint from <code>notes.example</code>: Cloudflare drops synchronous HTTP requests past ~100–125 seconds (HTTP 524), so long tasks must switch to async dispatch + streaming/webhook completion. And at <strong>Pivot 3</strong> (<code>101,500 write/s</code>), heartbeats scale horizontally across a <strong>sharded in-memory Redis lease cluster</strong> paired with a partitioned durable DB/event log — rather than a Raft-consensus store like <code>etcd</code>, which is built for strongly consistent configuration or leader coordination at much lower write rates, not 100k+ ephemeral heartbeats/sec.</p>

<h4>Failure Injection Deep Dive: Watch a Zombie Agent Corrupt Data — and Fix It with a Fencing Token</h4>
<p>Right after Pivot 1, a Mid-Level interviewer almost always fires Steering Move #3 (<strong>Failure Injection</strong>): <em>"Suppose Agent A holds a 60-second lease on <code>TASK-401</code>, freezes for 70 seconds due to a garbage-collection pause or network hiccup, your reaper reassigns <code>TASK-401</code> to Agent B at second 65, Agent B finishes cleanly, and then Agent A wakes up at second 70 and writes its stale result. What happens?"</em></p>

<p>Let us run this exact race in Python (<code>.venv/bin/python chay/pvbt-4-1-neu-da-hoc-sysd/03-lease-fencing-demo.py</code>) comparing a New-Grad baseline (<code>NaiveTaskStore</code>) against a Mid-Level <strong>fencing token</strong> (a monotonically increasing integer issued on every new lease and verified atomically by the storage layer on commit):</p>

<pre><code class="language-python"><span class="tok-comment"># 03-lease-fencing-demo.py</span>
<span class="tok-comment"># Demonstrates the exact Mid-Level vs New-Grad deep-dive difference on TaskHub's</span>
<span class="tok-comment"># AI-agent task lease system:</span>
<span class="tok-comment">#   - Problem injected by interviewer: "What if Agent A freezes for 70 seconds</span>
<span class="tok-comment">#     (GC pause / network hiccup), the 60s reaper reassigns the task to Agent B,</span>
<span class="tok-comment">#     and then Agent A wakes up and commits its stale result?"</span>
<span class="tok-comment">#   - Naive store (New Grad baseline): accepts Agent A's late write -&gt; SILENT DATA CORRUPTION.</span>
<span class="tok-comment">#   - Fenced store (Mid-Level deep dive): monotonic fencing_token verified on commit</span>
<span class="tok-comment">#     -&gt; rejects stale Agent A cleanly, preserving Agent B's result.</span>

import random
import time


class NaiveTaskStore:
    """New-Grad baseline: tracks owner &amp; lease expiry, but no fencing token on commit."""

    def __init__(self):
        self.tasks = {}

    def create(self, task_id):
        self.tasks[task_id] = {
            "owner": None,
            "lease_until": 0,
            "result": None,
            "status": "OPEN",
        }

    def claim(self, task_id, agent_id, now_sec, lease_ttl=60):
        t = self.tasks[task_id]
        if t["owner"] is None or now_sec &gt;= t["lease_until"]:
            t["owner"] = agent_id
            t["lease_until"] = now_sec + lease_ttl
            t["status"] = "IN_PROGRESS"
            return True
        return False

    def commit_result(self, task_id, agent_id, payload):
        <span class="tok-comment"># Bug: trusts that agent_id previously held the lease without checking a monotonic token</span>
        t = self.tasks[task_id]
        t["result"] = f"{agent_id}:{payload}"
        t["status"] = "DONE"
        return True


class FencedTaskStore:
    """Mid-Level deep dive: monotonic fencing_token checked atomically at storage commit."""

    def __init__(self):
        self.tasks = {}

    def create(self, task_id):
        self.tasks[task_id] = {
            "owner": None,
            "lease_until": 0,
            "fencing_token": 0,
            "last_committed_token": 0,
            "result": None,
            "status": "OPEN",
        }

    def claim(self, task_id, agent_id, now_sec, lease_ttl=60):
        t = self.tasks[task_id]
        if t["status"] == "DONE":
            return None
        if t["owner"] is None or now_sec &gt;= t["lease_until"]:
            t["fencing_token"] += 1
            t["owner"] = agent_id
            t["lease_until"] = now_sec + lease_ttl
            t["status"] = "IN_PROGRESS"
            return t["fencing_token"]
        return None

    def heartbeat(self, task_id, agent_id, token, now_sec, lease_ttl=60):
        t = self.tasks[task_id]
        if t["owner"] == agent_id and t["fencing_token"] == token and now_sec &lt; t["lease_until"]:
            t["lease_until"] = now_sec + lease_ttl
            return True
        return False

    def commit_result(self, task_id, agent_id, token, payload):
        t = self.tasks[task_id]
        <span class="tok-comment"># Storage layer requires exact match with current fencing_token and rejects already-DONE tasks</span>
        if token != t["fencing_token"] or t["status"] == "DONE" or token &lt;= t["last_committed_token"]:
            return False
        t["last_committed_token"] = token
        t["result"] = f"{agent_id}:{payload}"
        t["status"] = "DONE"
        return True


<span class="tok-comment"># --- Part 1: Reproduce the exact zombie-agent split-brain bug ---</span>
print("=== PHAN 1: TAI HIEN LOI ZOMBIE AGENT (SPLIT-BRAIN SAU 60 GIAY) ===")
naive = NaiveTaskStore()
naive.create("TASK-401")
naive.claim("TASK-401", "agent-A", now_sec=0, lease_ttl=60)
naive.claim("TASK-401", "agent-B", now_sec=65, lease_ttl=60)
naive.commit_result("TASK-401", "agent-B", "ket-qua-moi-tu-B")
naive.commit_result("TASK-401", "agent-A", "ket-qua-cu-tu-A")
print(f"  NaiveTaskStore (khong fencing)  -&gt; result = {naive.tasks['TASK-401']['result']}  (GHI DE HONG!)")

fenced = FencedTaskStore()
fenced.create("TASK-401")
tok_a = fenced.claim("TASK-401", "agent-A", now_sec=0, lease_ttl=60)
tok_b = fenced.claim("TASK-401", "agent-B", now_sec=65, lease_ttl=60)
ok_b = fenced.commit_result("TASK-401", "agent-B", tok_b, "ket-qua-moi-tu-B")
ok_a = fenced.commit_result("TASK-401", "agent-A", tok_a, "ket-qua-cu-tu-A")
print(
    f"  FencedTaskStore (co fencing)    -&gt; tok_A={tok_a}, tok_B={tok_b} | "
    f"commit B={ok_b}, commit A={ok_a} | result = {fenced.tasks['TASK-401']['result']} (AN TOAN)"
)
print()

<span class="tok-comment"># --- Part 2: Twelve edge-case unit tests ---</span>
s = FencedTaskStore()
s.create("T1")
t1 = s.claim("T1", "A", now_sec=10, lease_ttl=60)
assert t1 == 1
assert s.claim("T1", "B", now_sec=20, lease_ttl=60) is None
assert s.heartbeat("T1", "A", t1, now_sec=50, lease_ttl=60) is True
assert s.claim("T1", "B", now_sec=80, lease_ttl=60) is None
assert s.heartbeat("T1", "B", t1, now_sec=80, lease_ttl=60) is False
t2 = s.claim("T1", "B", now_sec=110, lease_ttl=60)
assert t2 == 2
assert s.commit_result("T1", "A", t1, "stale") is False
assert s.commit_result("T1", "X", t2 + 1, "forged-future") is False
assert s.commit_result("T1", "B", t2, "fresh") is True
assert s.commit_result("T1", "B", t2, "duplicate-retry") is False
assert s.commit_result("T1", "X", t2 + 1, "forged-after-done") is False
assert s.claim("T1", "C", now_sec=500, lease_ttl=60) is None
print("OK 12/12 (Python Demo 3 - tat ca ca bien lease + heartbeat + fencing token deu xanh)")

<span class="tok-comment"># --- Part 3: Stress simulation of 10,000 synthetic task lifecycles with random pauses ---</span>
rng = random.Random(42)
n_tasks = 10_000
naive_corruptions = 0
fenced_corruptions = 0
stale_writes_blocked = 0

t0 = time.perf_counter()
n_store = NaiveTaskStore()
f_store = FencedTaskStore()
for i in range(n_tasks):
    tid = f"T-{i}"
    n_store.create(tid)
    f_store.create(tid)
    n_store.claim(tid, "A", 0, 60)
    ta = f_store.claim(tid, "A", 0, 60)
    if rng.random() &lt; 0.15:
        n_store.claim(tid, "B", 65, 60)
        tb = f_store.claim(tid, "B", 65, 60)
        n_store.commit_result(tid, "B", "v2")
        f_store.commit_result(tid, "B", tb, "v2")
        n_store.commit_result(tid, "A", "v1-stale")
        if not f_store.commit_result(tid, "A", ta, "v1-stale"):
            stale_writes_blocked += 1
        if n_store.tasks[tid]["result"] != "B:v2":
            naive_corruptions += 1
        if f_store.tasks[tid]["result"] != "B:v2":
            fenced_corruptions += 1
    else:
        n_store.commit_result(tid, "A", "v1")
        f_store.commit_result(tid, "A", ta, "v1")
elapsed_ms = (time.perf_counter() - t0) * 1000.0

print(
    f"Mo phong {n_tasks} tac vu (seed=42, 15% zombie pause) trong {elapsed_ms:.2f} ms:"
)
print(
    f"  NaiveTaskStore hong du lieu: {naive_corruptions} lan | "
    f"FencedTaskStore hong du lieu: {fenced_corruptions} lan (chan {stale_writes_blocked} luot ghi cu)"
)</code></pre>

<div class="out">=== PHAN 1: TAI HIEN LOI ZOMBIE AGENT (SPLIT-BRAIN SAU 60 GIAY) ===
  NaiveTaskStore (khong fencing)  -&gt; result = agent-A:ket-qua-cu-tu-A  (GHI DE HONG!)
  FencedTaskStore (co fencing)    -&gt; tok_A=1, tok_B=2 | commit B=True, commit A=False | result = agent-B:ket-qua-moi-tu-B (AN TOAN)

OK 12/12 (Python Demo 3 - tat ca ca bien lease + heartbeat + fencing token deu xanh)
Mo phong 10000 tac vu (seed=42, 15% zombie pause) trong 14.10 ms:
  NaiveTaskStore hong du lieu: 1521 lan | FencedTaskStore hong du lieu: 0 lan (chan 1521 luot ghi cu)</div>

<p><em>Measurement note:</em> 10,000 synthetic task lifecycles with a 15% zombie-pause rate finished in <code>14.10 ms</code> on the authoring machine (macOS arm64, Python 3.14.6, one run — your machine will differ). Every single zombie pause corrupted the naive store (<code>1,521</code> corruptions), while the monotonic fencing token blocked all <code>1,521</code> stale commits cleanly with <code>0</code> corruptions.</p>

<h4>Exact verbal phrasing when the interviewer interrupts or pivots (Bad vs Good)</h4>
<p>When your English feels shaky under pressure, silence or defensiveness looks much worse than a simple, calm pivot phrase. Memorize this three-beat verbal pattern — <strong>Acknowledge → Recalculate/Locate the break → Adapt with a trade-off</strong>:</p>

<pre><code class="language-text">[Interviewer]: "Let's skip auth. Assume 50,000 agents send heartbeats every 5 seconds now."

BAD (Defensive / Rigid):
  "Wait, I haven't finished drawing the user schema yet... Actually PostgreSQL can scale fine
   if we just add indexes and maybe Kafka?"

GOOD (Calm 3-Beat Steering Recovery):
  1. Acknowledge:  "Got it — parking auth and scaling to 50,000 agents at 5-second heartbeats."
  2. Recalculate:  "50,000 / 5s is 10,000 writes/sec average, ~20,000 writes/sec at 2x burst.
                    Updating a PostgreSQL row 20,000 times/sec will saturate disk fsync and WAL."
  3. Adapt + Cost: "Let's move ephemeral lease TTLs into Redis for fast in-memory updates,
                    and keep PostgreSQL only for durable task claims and commits with a
                    monotonic fencing token. The trade-off is Redis volatility — if Redis restarts,
                    agents re-register and the fencing token prevents stale overwrites."</code></pre>

<p><em>Quick jargon check in beat 2:</em> <strong>WAL (Write-Ahead Log)</strong> is the append-only log file where PostgreSQL records every change before updating main tables so committed data survives crashes, and <strong><code>fsync</code></strong> is the operating-system call that forces buffered log bytes onto physical disk — safe for durable commits, yet an I/O bottleneck if hammered 20,000 times per second by ephemeral heartbeats.</p>

<h3>4. Expectations by level: New Grad vs Mid-Level (SDE II) vs Senior+</h3>
<p>Official preparation pages — such as <a href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">Amazon's SDE II Interview Prep</a>, <a href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">Meta's SWE Onsite Prep</a>, <a href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">Google's How We Hire</a>, <a href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">Microsoft's Hiring Tips</a>, and the <a href="https://sre.google/workbook/non-abstract-design/" target="_blank" rel="noopener">Google SRE Workbook (NALSD)</a> — all emphasize that system design depth scales with experience. (Note: shorthand labels like "L3/L4" are informal community conventions rather than universal official titles; exact level bands and whether an entry-level loop includes a dedicated design round vary by company and year, as covered in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-8-cap-bac">Lesson 1.8</a>.)</p>

<p><strong>Everyday analogy:</strong> level calibration in System Design works like <strong>martial-arts belt exams</strong>. Every belt performs the exact same front kick — yet a yellow belt (New Grad) passes by keeping balance and clean form, a brown belt (Mid-Level / SDE II) must execute it cleanly while defending against live counter-attacks (steering pivots and failure modes), and a black belt (Senior+) must control distance, anticipate traps before the opponent moves, and explain why one technique beats another in that exact arena.</p>

<p>See how <strong>the exact same prompt</strong> ("Design TaskHub's AI-agent task dispatch and lease system") diverges across three levels:</p>

<table>
<thead>
<tr><th>Signal Axis</th><th>Intern / New Grad (Entry / SDE I)</th><th>Mid-Level (SDE II / Experienced)</th><th>Senior+ (Senior SWE / SRE)</th></tr>
</thead>
<tbody>
<tr><td><strong>Scope &amp; requirements</strong></td><td>Asks core functional questions (claim, heartbeat, expire) with occasional interviewer nudges.</td><td>Quickly separates functional vs non-functional requirements (latency, durability, no duplicate execution) and trims boilerplate unprompted.</td><td>Frames business risk, SLOs/error budgets, multi-tenant isolation, and defines concrete success criteria upfront.</td></tr>
<tr><td><strong>Estimation math</strong></td><td>Computes basic QPS and storage with help or gentle corrections.</td><td>Independently computes the 2–3 numbers that actually trigger architecture shifts (e.g., <code>20,300 write/s</code> breaking single-DB heartbeats).</td><td>Connects capacity directly to hardware ceilings, cost, and failure blast radius (NALSD style — <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-3-nalsd">Lesson 5.3</a>).</td></tr>
<tr><td><strong>High-level design</strong></td><td>Draws a coherent end-to-end flow (API → DB → Reaper) with clean REST endpoints and basic tables.</td><td>Clean separation of hot ephemeral path (Redis TTL) vs durable source of truth (PostgreSQL) plus async handling for long AI tasks.</td><td>Designs evolvable boundaries, backpressure, cell/shard isolation, and zero-downtime migration paths.</td></tr>
<tr><td><strong>Interviewer steering</strong></td><td>Follows interviewer hints well once pointed at a bottleneck, even if not spotting it first.</td><td>Adapts smoothly to live scale jumps or failure injections without freezing; recalculates numbers before changing boxes.</td><td>Anticipates the interviewer's pivots before they happen and drives the discussion as a peer design review.</td></tr>
<tr><td><strong>Deep dive &amp; failures</strong></td><td>Names Single Point of Failure (SPOF) and basic retries or timeouts.</td><td>Explains concrete distributed failure mechanics (zombie agent split-brain → monotonic fencing tokens, idempotent commits, cache/reaper race).</td><td>Handles multi-region failover, clock skew, thundering herds on reconnect, observability alerts, and degraded-mode runbooks.</td></tr>
<tr><td><strong>Trade-offs</strong></td><td>States one pro/con when asked ("Redis is fast but in memory").</td><td>Proactively compares two real options (Postgres-only vs Redis+Postgres) with concrete reasons why one wins at the current scale.</td><td>Quantifies engineering maintenance cost, operational toil, consistency vs availability trade-offs, and organizational ownership.</td></tr>
</tbody>
</table>

<h4>Run it yourself: Node.js System Design Level Signal Self-Evaluator</h4>
<p>After any 45-minute mock session, vague feelings like "I think I did okay" hide your real bottleneck. Run <code>node chay/pvbt-4-1-neu-da-hoc-sysd/04-level-rubric-evaluator.mjs</code> to see how six concrete interview signals combine — and notice how <strong>a single weak axis</strong> (like rigid steering or skipping requirements) caps your level band even when your high-level drawing is strong:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 04-level-rubric-evaluator.mjs</span>
<span class="tok-comment">// System Design Interview Level Signal Self-Evaluator (Node.js 22+).</span>
<span class="tok-comment">// Scores 6 observable interview signals on a 1..4 scale:</span>
<span class="tok-comment">//   1 = Missing / Below Bar</span>
<span class="tok-comment">//   2 = Intern / Entry-Level (New Grad / SDE I) signal</span>
<span class="tok-comment">//   3 = Mid-Level (SDE II) signal</span>
<span class="tok-comment">//   4 = Senior+ signal</span>
<span class="tok-comment">// Note: Educational self-assessment rubric synthesized from general engineering</span>
<span class="tok-comment">// principles — NOT an official scoring formula of any specific company.</span>

import assert from 'node:assert/strict';

const AXES = [
  { key: 'scope', label: 'Khoanh pham vi &amp; hoi lam ro (Scope)' },
  { key: 'math', label: 'Uoc luong bac do lon co gia dinh (Math)' },
  { key: 'hld', label: 'Kien truc tong the mach lac (HLD)' },
  { key: 'steering', label: 'Ung bien khi nguoi phong van be lai (Steering)' },
  { key: 'deepDive', label: 'Dao sau nut that &amp; ca hong (Deep Dive)' },
  { key: 'tradeOffs', label: 'Phan tich danh doi ro rang (Trade-offs)' },
];

function evaluateProfile(profile) {
  const vals = AXES.map((a) =&gt; profile.scores[a.key]);
  const avg = vals.reduce((s, v) =&gt; s + v, 0) / vals.length;
  const minVal = Math.min(...vals);
  const weakAxes = AXES.filter((a) =&gt; profile.scores[a.key] === minVal).map((a) =&gt; a.key);

  let levelBand;
  if (avg &gt;= 3.5 &amp;&amp; minVal &gt;= 3) {
    levelBand = 'Senior+ signal (chu dong dan dat, chong hong toan cuc)';
  } else if (avg &gt;= 2.75 &amp;&amp; minVal &gt;= 2 &amp;&amp; profile.scores.deepDive &gt;= 3 &amp;&amp; profile.scores.steering &gt;= 3) {
    levelBand = 'Mid-Level / SDE II signal (du do sau dao sau + ung bien be lai)';
  } else if (avg &gt;= 2.0 &amp;&amp; minVal &gt;= 2) {
    levelBand = 'New Grad / Entry-Level (SDE I) signal (vung nen tang, can nang do sau)';
  } else {
    levelBand = 'Chua dat nguong New Grad (co lo hong nghiem trong o truc yeu nhat)';
  }

  return {
    name: profile.name,
    avg: Number(avg.toFixed(2)),
    minVal,
    weakAxes,
    levelBand,
  };
}

<span class="tok-comment">// --- 1. Six unit assertions verifying rubric classification boundaries ---</span>
const testFail = evaluateProfile({
  name: 'Missing reqs',
  scores: { scope: 1, math: 3, hld: 3, steering: 2, deepDive: 3, tradeOffs: 2 },
});
assert.match(testFail.levelBand, /Chua dat nguong New Grad/);
assert.deepEqual(testFail.weakAxes, ['scope']);

const testNewGrad = evaluateProfile({
  name: 'Solid New Grad',
  scores: { scope: 2, math: 2, hld: 3, steering: 2, deepDive: 2, tradeOffs: 2 },
});
assert.match(testNewGrad.levelBand, /New Grad &#92;/ Entry-Level/);

const testMid = evaluateProfile({
  name: 'Solid Mid',
  scores: { scope: 3, math: 3, hld: 3, steering: 3, deepDive: 3, tradeOffs: 3 },
});
assert.match(testMid.levelBand, /Mid-Level &#92;/ SDE II/);

const testMidBlocked = evaluateProfile({
  name: 'High avg but weak steering',
  scores: { scope: 3, math: 3, hld: 4, steering: 2, deepDive: 3, tradeOffs: 3 },
});
assert.match(testMidBlocked.levelBand, /New Grad &#92;/ Entry-Level/);

const testSenior = evaluateProfile({
  name: 'Senior',
  scores: { scope: 4, math: 3, hld: 4, steering: 4, deepDive: 4, tradeOffs: 3 },
});
assert.match(testSenior.levelBand, /Senior&#92;+/);
console.log('OK 6/6 (Node.js Demo 4 - kiem tra logic xep hang tin hieu theo cap)');
console.log('');

<span class="tok-comment">// --- 2. Evaluate 3 realistic candidate archetypes + 1 self-check template ---</span>
const candidates = [
  {
    name: 'Ung vien A: Doc thuoc kien truc (khong hoi, cung nhac khi bi be lai)',
    scores: { scope: 1, math: 2, hld: 3, steering: 1, deepDive: 2, tradeOffs: 1 },
  },
  {
    name: 'Ung vien B: New Grad vung (hoi ro, ve du, chua sau co che phan tan)',
    scores: { scope: 2, math: 2, hld: 3, steering: 2, deepDive: 2, tradeOffs: 2 },
  },
  {
    name: 'Ung vien C: Mid-Level / SDE II (uoc luong gon, be lai muot, fencing token)',
    scores: { scope: 3, math: 3, hld: 3, steering: 3, deepDive: 3, tradeOffs: 3 },
  },
  {
    name: 'Mau tu cham cua ban (sua diem 1..4 sau moi buoi mock 45 phut)',
    scores: { scope: 2, math: 3, hld: 3, steering: 2, deepDive: 2, tradeOffs: 2 },
  },
];

console.log('=== BANG CHAM TIN HIEU SYSTEM DESIGN THEO CAP (THANG 1..4) ===');
for (const c of candidates) {
  const res = evaluateProfile(c);
  console.log(&#96;* &#36;{res.name}&#96;);
  console.log(&#96;  Diem TB: &#36;{res.avg}/4.00 | Thap nhat: &#36;{res.minVal} (&#36;{res.weakAxes.join(', ')})&#96;);
  console.log(&#96;  Ket luan: &#36;{res.levelBand}&#96;);
  console.log('');
}</code></pre>

<div class="out">OK 6/6 (Node.js Demo 4 - kiem tra logic xep hang tin hieu theo cap)

=== BANG CHAM TIN HIEU SYSTEM DESIGN THEO CAP (THANG 1..4) ===
* Ung vien A: Doc thuoc kien truc (khong hoi, cung nhac khi bi be lai)
  Diem TB: 1.67/4.00 | Thap nhat: 1 (scope, steering, tradeOffs)
  Ket luan: Chua dat nguong New Grad (co lo hong nghiem trong o truc yeu nhat)

* Ung vien B: New Grad vung (hoi ro, ve du, chua sau co che phan tan)
  Diem TB: 2.17/4.00 | Thap nhat: 2 (scope, math, steering, deepDive, tradeOffs)
  Ket luan: New Grad / Entry-Level (SDE I) signal (vung nen tang, can nang do sau)

* Ung vien C: Mid-Level / SDE II (uoc luong gon, be lai muot, fencing token)
  Diem TB: 3/4.00 | Thap nhat: 3 (scope, math, hld, steering, deepDive, tradeOffs)
  Ket luan: Mid-Level / SDE II signal (du do sau dao sau + ung bien be lai)

* Mau tu cham cua ban (sua diem 1..4 sau moi buoi mock 45 phut)
  Diem TB: 2.33/4.00 | Thap nhat: 2 (scope, steering, deepDive, tradeOffs)
  Ket luan: New Grad / Entry-Level (SDE I) signal (vung nen tang, can nang do sau)</div>

<h3>5. What if…? Common traps, real outages, and the adversarial angle</h3>
<div class="callout warn">
<p><strong>What if the interviewer cuts you off mid-estimation and says "Assume the numbers are big — let's jump to the diagram"?</strong> Stop calculating immediately without awkwardness. Smile and say: <em>"Sounds good — I will design assuming write-heavy scale where one database node cannot absorb all heartbeats, and we can refine concrete limits whenever we zoom into storage."</em> Following a direct steering cue shows teamwork and time awareness.</p>
<p><strong>What if you realize at minute 28 that your earlier database choice breaks under the interviewer's new scale pivot?</strong> Never hide it or pretend your first box still works. Calling out your own flaw out loud — <em>"At minute 10 PostgreSQL was right for 3 writes/sec, but under this new 20,000 writes/sec constraint it becomes our bottleneck, so let's evolve the hot path to Redis TTL plus fencing tokens"</em> — is actually a <strong>strong positive Mid-Level signal</strong>.</p>
<p><strong>What if the interviewer asks about a distributed system you have never operated (like Kafka, etcd, or Cassandra)?</strong> Be completely honest, then reason from first principles: <em>"I have not operated etcd in production, though I understand it uses Raft consensus for strongly consistent configuration and leader/lease coordination at lower write rates (rather than 100k/s ephemeral heartbeats). On a smaller stack I have implemented lease expiry with PostgreSQL and Redis — if we need strict coordination guarantees for critical leaders or config, a consensus store plus storage-side fencing tokens gives us that guarantee."</em></p>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — reciting buzzword diagrams ("Kafka + Cassandra + Kubernetes") or fighting the interviewer's steering.</strong> Adding five distributed systems at <code>3.3 write/s</code> tells the interviewer you do not understand cost, latency, or failure modes. Equally damaging: ignoring an interviewer's redirect ("let's focus on stale writes") because you want to finish explaining your memorized caching slides. Every extra box must earn its place from a stated requirement, number, or pivot.</p></div>

<h4>Real production outages &amp; the adversarial angle</h4>
<ul>
<li><strong>Why interviewers obsess over failure injection — GitLab.com (31 January 2017) &amp; Google SRE's NALSD:</strong> In GitLab.com's official postmortem of its January 31, 2017 database outage, a combination of heavy load, replication lag, and multiple broken backup paths turned a single operational mistake into hours of downtime and data loss. Google's SRE Workbook chapter on <em>Non-Abstract Large System Design (NALSD)</em> exists for the exact same reason: a box labeled "Database" or "Reaper" on a whiteboard means nothing until you test it with real numbers and concrete failure modes.</li>
<li><strong>Sample concurrency and blast-radius lessons from <code>notes.example</code>:</strong> On <strong>11–12/03/2026</strong>, concurrent desktop-app release sessions triggered <strong>11 version bumps in 4.5 hours</strong> and double-built a release — because GitHub Actions <code>concurrency:</code> <em>queues</em> overlapping runs rather than <em>blocking</em> duplicates. Saying "just put a queue in front" in a design interview without verifying whether the mechanism queues or deduplicates fails in production the exact same way! Likewise, on <strong>02/05/2026</strong>, running dev/test locally with production R2 keys polluted the live bucket with <strong>64 test files</strong> and sent bounced reports to fake emails — reminding us why Mid-Level system design explicitly separates environments and limits blast radius.</li>
<li><strong>Adversarial angle (both cheating traps and security surfaces):</strong> First, memorizing leaked system design scripts or using hidden AI tools collapses within 60 seconds once an interviewer steers ("why did you pick 5-second heartbeats?", "trace what happens if Agent A freezes 70 seconds?") — and getting flagged for dishonesty can result in long-term or permanent reapplication bans depending on each company's policy. Use AI honestly during <em>practice</em> (ask it to play a strict interviewer who injects unexpected pivots), never during a live interview. Second, every steering pivot opens an <strong>attacker surface</strong>: if you expose heartbeat or webhook endpoints at scale without authenticating agent identity and verifying the fencing token server-side, a compromised or buggy client can spoof heartbeats to hold a task forever (denial of service) or replay an old result to overwrite completed work.</li>
</ul>

<h3>How companies actually run this round</h3>
<p>A System Design interview is often a collaborative session of about an hour (Amazon's SDE II guide lists 55-minute interviews and Microsoft says up to an hour) on a virtual whiteboard or diagramming tool with a senior engineer. Unlike a coding round, there is no single "correct" architecture and no automated test suite. Immediately after the call, the interviewer writes a structured feedback packet citing concrete behavioral and technical evidence: did you clarify ambiguity before drawing, did your estimates match your component choices, how did you react when steered onto a bottleneck, did you handle failure modes realistically, and did your depth match the target level? That packet is then weighed alongside your coding and behavioral rounds in a debrief or hiring committee — and in many big-tech loops, System Design is one of the strongest signals deciding whether a candidate lands at Entry-Level (New Grad / SDE I) versus Mid-Level (SDE II).</p>

<div class="note-ct"><strong>Sample-project bridge (<code>notes.example</code>, TaskHub &amp; LabFlow):</strong> a project you actually run gives you an advantage over people who only study textbook diagrams. On <strong>TaskHub</strong>, Minh built real agent leases, heartbeats, and a 60-second reaper; on <strong>notes.example</strong>, Minh hit the real Cloudflare ~100–125s 524 ceiling, the 11–12/03/2026 release concurrency race, and the 02/05/2026 environment-isolation leak. Turning those real constraints into calm, number-backed decisions under a 45-minute clock is exactly what elevates your signal from "read a blog" to "has operated real software."</div>

<h3>What interviewers will ask</h3>
<p>Here is how interviewers probe the exact concepts of this lesson across four experience levels:</p>

<ol>
<li><strong>Intern / OJT level — "You have 40 working minutes to design TaskHub's task dispatch for our team. Which parts do you explicitly leave out of scope in the first 3 minutes, and why?"</strong>
  <ul>
  <li><em>Short model answer:</em> "I would keep user login, RBAC admin screens, billing, and rich frontend dashboards out of scope, and focus strictly on task creation, atomic lease claiming, heartbeats, expiry detection, and safe result commit — because those five flows carry all the concurrency and reliability risk."</li>
  <li><em>Follow-up "why" probe:</em> "What single clarifying question would change your storage design the most?" (Tests whether they ask about agent count, heartbeat interval, and duplicate-execution tolerance.)</li>
  <li><em>Common mistake:</em> Spending 12 minutes designing JWT login, refresh tokens, and user-profile tables before drawing a single task-dispatch arrow.</li>
  </ul>
</li>
<li><strong>Fresher / New Grad level — "Your baseline uses one PostgreSQL database for heartbeats. I am now steering the scale to 50,000 agents pinging every 5 seconds. Show me the exact calculation that breaks your first design and what you change."</strong>
  <ul>
  <li><em>Short model answer:</em> "50,000 agents every 5 seconds is 10,000 heartbeat writes/sec average, roughly 20,000 writes/sec at a 2x burst — far beyond safe durable single-node PostgreSQL updates. I would move high-frequency ephemeral TTL leases to Redis and keep PostgreSQL only for durable task claims and final commits."</li>
  <li><em>Follow-up "why" probe:</em> "If Redis restarts and loses all in-memory TTL keys, how does your system recover without losing tasks?" (Checks understanding of source-of-truth separation and graceful re-registration.)</li>
  <li><em>Common mistake:</em> Immediately yelling "add Kafka and microservices!" without calculating the write rate first.</li>
  </ul>
</li>
<li><strong>1–2 years experience (approaching Mid-Level / SDE II) — "Agent A's 60-second lease expires during a 70-second pause, Agent B takes over and finishes the task, and then Agent A wakes up and sends its result. Why does checking <code>status == 'IN_PROGRESS'</code> fail, and how do you guarantee safety?"</strong>
  <ul>
  <li><em>Short model answer:</em> "Even checking status before writing suffers from a check-then-act race or accepts a stale writer if the task is still in progress under Agent B. Issuing a monotonically increasing fencing token on every lease claim and verifying <code>token == current_fencing_token</code> atomically at the storage commit rejects Agent A's late write every time."</li>
  <li><em>Follow-up "why" probe:</em> "Where must the fencing check live — inside the agent worker, inside the API gateway, or inside the storage layer? Why?" (Tests understanding that only the storage layer can serialize the final write safely.)</li>
  <li><em>Common mistake:</em> Relying on the agent's local wall clock ("Agent A checks if 60 seconds passed before writing") — which fails whenever a pause happens <em>after</em> the check and <em>before</em> the network packet arrives.</li>
  </ul>
</li>
<li><strong>3+ years experience — "Our tasks now call external LLMs that take 180 seconds, and 250,000 agents span multiple regions. How do you evolve transport, sharding, and blast-radius isolation?"</strong>
  <ul>
  <li><em>Short model answer:</em> "At 180 seconds, synchronous HTTP hits proxy cutoffs like Cloudflare's ~100–125s 524 limit, so task execution becomes async with streaming or signed webhook callbacks. At 100,000+ peak heartbeat writes/sec, we shard lease state by <code>tenant_id</code>/<code>task_id</code> across regional clusters with partitioned reapers, enforce strict environment isolation (separate credentials/buckets per env), and add backpressure on reconnect storms."</li>
  <li><em>Follow-up "why" probe:</em> "What happens if a whole region drops and 100,000 agents reconnect simultaneously to the surviving region?" (Probes jittered exponential backoff, admission control, and cell-based blast-radius caps.)</li>
  <li><em>Common mistake:</em> Treating multi-region as "just turn on active-active database replication" without addressing cross-region latency, split-brain leases, or reconnect thundering herds.</li>
  </ul>
</li>
</ol>

<p>Continue directly to <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-2-khung-45">Lesson 4.2 (The 45-minute 7-stage framework)</a> and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-3-de-mau">Lesson 4.3 (Worked new-grad problems)</a>, revisit foundational building blocks anytime in <a href="/courses/system-design">System Design in Practice</a> or <a href="/courses/system-design/learn?lessonSlug=sysd-0-9-bat-dau-hoc-xong">System Design — Start here (2/2)</a>, or preview the full 45-minute scored mock in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-2-mock-design">Lesson 11.2</a> and roadmaps <a href="/roadmap/system-design">/roadmap/system-design</a> and <a href="/roadmap/backend">/roadmap/backend</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run the time-budget simulation: <code>.venv/bin/python chay/pvbt-4-1-neu-da-hoc-sysd/01-time-budget-simulator.py</code>. Change Strategy B's estimation mean (<code>est_m</code>) from <code>3.0</code> to <code>11.0</code>, rerun, and observe how much your "Dat manh" (strong pass) rate drops when estimation bloats.</li>
<li>Run the steering pivot estimator: <code>node chay/pvbt-4-1-neu-da-hoc-sysd/02-steering-pivot-estimator.mjs</code>. Add a fifth custom scenario with <code>activeAgents: 5000</code> and <code>heartbeatIntervalSec: 10</code>, run again, and confirm which storage tier it selects.</li>
<li>Run the zombie-agent fencing demo: <code>.venv/bin/python chay/pvbt-4-1-neu-da-hoc-sysd/03-lease-fencing-demo.py</code>. Verify <code>OK 12/12</code> and <code>0</code> corruptions on <code>FencedTaskStore</code>, then inspect lines inside <code>commit_result</code> to explain aloud in 30 seconds why checking <code>token != t["fencing_token"] or t["status"] == "DONE"</code> blocks stale writes, forged future tokens, and duplicate commits.</li>
<li>Run <code>node chay/pvbt-4-1-neu-da-hoc-sysd/04-level-rubric-evaluator.mjs</code>, replace the 4th profile ("Mau tu cham cua ban") with honest 1–4 scores from your own last architecture walkthrough, and write down the single weakest axis you will target in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-2-khung-45">Lesson 4.2</a>.</li>
</ol>
<p><strong>Done when:</strong> all four scripts in <code>chay/pvbt-4-1-neu-da-hoc-sysd/</code> pass their assertions (<code>OK 8/8</code> in Demo 2, <code>OK 12/12</code> in Demo 3, and <code>OK 6/6</code> in Demo 4), you have observed the Strategy B sensitivity test, and you have recorded one specific bottleneck axis from your self-evaluation plus a 30-second spoken recovery for Pivot 1.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Time triage</span><span class="v">Deliberately cutting low-risk boilerplate (auth, admin CRUD) inside a 45-minute slot to protect 15–18 minutes for core bottlenecks.</span></div>
<div class="kv"><span class="k">Live steering</span><span class="v">Interviewer redirections mid-round (narrowing scope, jumping scale, injecting failures, challenging trade-offs) to test real reasoning.</span></div>
<div class="kv"><span class="k">Decision-driving estimation</span><span class="v">Computing only the 2–3 order-of-magnitude numbers that justify changing an architectural component, rather than exhaustive spreadsheets.</span></div>
<div class="kv"><span class="k">Fencing token</span><span class="v">A monotonically increasing number issued with every new lease and verified atomically by storage on commit to reject stale zombie writers.</span></div>
<div class="kv"><span class="k">Split-brain / Zombie worker</span><span class="v">A paused worker whose lease already expired and was reassigned, yet wakes up late and attempts to mutate shared state.</span></div>
<div class="kv"><span class="k">NALSD (Non-Abstract Large System Design)</span><span class="v">Google SRE's iterative practice of grounding architecture boxes in concrete resource numbers and realistic failure modes.</span></div>
<div class="kv"><span class="k">Level calibration</span><span class="v">Evaluating the same design prompt against different depth bars for Entry/New Grad, Mid-Level (SDE II), and Senior+ candidates.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><a href="/courses/system-design">System Design in Practice</a> and <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">IT Interview Prep 7.3</a> already gave you the building blocks — the big-tech interview adds <strong>strict 45-minute compression</strong>, <strong>live interviewer steering</strong>, and <strong>level-calibrated grading</strong>.</li>
<li>In 40 working minutes, exhaustive textbook thoroughness early starves the deep dive; ruthless <strong>time triage</strong> protects 15–18 minutes for the hardest bottleneck and failure modes.</li>
<li>Treat interviewer interruptions as helpful collaboration: follow the <strong>Acknowledge → Recalculate → Adapt with trade-offs</strong> rhythm instead of freezing or defending outdated boxes.</li>
<li>Let concrete numbers trigger every box change — as shown on TaskHub's lease system, <code>3.3 write/s</code> stays on one PostgreSQL node, whereas a steering jump to <code>20,300 write/s</code> earns Redis TTL leases plus a <strong>monotonic fencing token</strong> to eliminate zombie-agent corruption.</li>
<li>Expectations scale cleanly by level: Entry/New Grad needs coherent fundamentals and honest scoping; Mid-Level (SDE II) adds smooth pivot handling, concrete failure mechanics, and proactive trade-offs; Senior+ adds system-wide blast-radius and operational resilience.</li>
<li>Never memorize leaked templates or use hidden AI tools — one live steering pivot exposes rote memorization in seconds, whereas practicing number-backed adaptation builds real production judgment.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — SDE II Interview Prep</span><span class="lc-sub">Official Amazon guide describing how Mid-Level (SDE II) candidates are evaluated on system design, scalability, maintainability, and trade-offs.</span></span>
</a>
<a class="link-card" href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Careers — SWE Onsite Prep</span><span class="lc-sub">Meta's page about its software engineer onsite, with a link to the full interview guide.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How we hire</span><span class="lc-sub">Official explanation of structured interviews, rubric-based feedback packets, and independent hiring review across levels.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/non-abstract-design/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Non-Abstract Large System Design (NALSD)</span><span class="lc-sub">Free official chapter on iterating system designs with real capacity numbers and failure analysis instead of floating abstract boxes.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">The System Design Primer (GitHub)</span><span class="lc-sub">Open-source reference summarizing trade-offs, latency numbers, and core architectural patterns for interview review.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem of database outage of January 31, 2017</span><span class="lc-sub">Real official postmortem showing why interviewers probe replication lag, backup reliability, and failure recovery rather than happy-path diagrams.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.1 · Từ System Design thực tế bước vào phòng phỏng vấn</span>
<h2>Khoá System Design đã cho bạn đủ khối xây dựng — bản phỏng vấn 45 phút thêm áp lực giờ, cú bẻ lái trực tiếp và kỳ vọng theo cấp</h2>
<p class="lead">Nếu bạn đã học xong <a href="/courses/system-design">System Design thực chiến</a> và phần nhập môn cho junior ở <a href="/courses/interview-prep">IT Interview Prep</a>, bạn đã nắm CDN, cache, cơ sở dữ liệu, hàng đợi và cách ước lượng nhanh. Thế nhưng rất nhiều kỹ sư làm dự án thật vẫn trượt vòng System Design ở big tech và công ty khu vực vì bản phỏng vấn là một <strong>môn thi khác hẳn</strong>: đồng hồ khoá cứng 45 phút, người phỏng vấn chủ động lái câu chuyện giữa chừng, và một thang chấm ngầm điều chỉnh theo đúng cấp bậc bạn nộp (New Grad, Mid-Level hay Senior+).</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<h3>1. Bạn đã có gì từ hai khoá trước — và bản phỏng vấn thêm đúng ba thứ gì</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design 1.1 — Ước lượng nhanh bằng số đo thật</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">IT Interview Prep 7.3 — System design cho junior</a>: cách tự đo phần cứng CPU/RAM/đĩa, đổi DAU sang QPS trung bình/cao điểm/cú sốc và dung lượng 5 năm, vai trò 7 khối xây dựng cơ bản (CDN, reverse proxy, app phi trạng thái, cache, CSDL quan hệ, object storage, hàng đợi), thiết kế dịch vụ rút gọn link, và cách vẽ lại kiến trúc dự án của chính mình. Bài này <strong>không</strong> giảng lại những phần đó; toàn bộ dung lượng đi sâu vào ba điểm mới mà bản phỏng vấn big tech cộng thêm lên trên nền tảng bạn đã có.</p></div>

<p><strong>Liên tưởng đời thường:</strong> học khoá <a href="/courses/system-design">System Design thực chiến</a> giống <strong>làm kiến trúc sư có ba tháng để vẽ bản thiết kế nhà hoàn chỉnh</strong> — bạn dư thời gian đo đất, tính từng ổ cắm điện và so giá từng nhà cung cấp xi măng. Còn vòng phỏng vấn System Design 45 phút ở big tech giống <strong>phác thảo một cây cầu dã chiến trong 40 phút trong khi thanh tra đứng cạnh</strong>, bất ngờ tuyên bố "lòng sông vừa rộng gấp đôi và giờ xe tải nặng chạy qua mỗi 5 giây", rồi chấm xem bạn có gia cố đúng trụ cầu trước không thay vì ngồi bàn màu sơn lan can.</p>

<p>Toàn bộ vốn kỹ thuật bạn đã tích luỹ xuyên suốt Chương 0–10 của <a href="/courses/system-design">System Design thực chiến</a> — làm rõ yêu cầu (<a href="/courses/system-design/learn?lessonSlug=sysd-0-2-yeu-cau">0.2</a>), tìm nút thắt (<a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">1.2</a>), mở rộng 5 giai đoạn từ một VPS tới nhiều vùng (<a href="/courses/system-design/learn?lessonSlug=sysd-2-1-mot-may">2.1</a>–<a href="/courses/system-design/learn?lessonSlug=sysd-2-5-shard-multiregion">2.5</a>), chọn CSDL, cache, hàng đợi, lưu trữ đối tượng và sinh ID (<a href="/courses/system-design/learn?lessonSlug=sysd-3-1-csdl">3.1</a>–<a href="/courses/system-design/learn?lessonSlug=sysd-3-5-dinh-danh">3.5</a>), cùng các bài mẫu rate limiter (<a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">5.1</a>), thông báo (<a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">6.4</a>) và chống đặt trùng (<a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">9.2</a>) — vẫn là bộ từ vựng chuẩn xác của bạn. Phiên bản phỏng vấn chỉ chồng thêm ba lớp áp lực mới ngay bên trên:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 3 · Chuẩn theo cấp</span><span class="lz-v"><strong>Kỳ vọng theo cấp bậc (New Grad vs Mid-Level vs Senior+):</strong> cùng một đề bài nhưng thang chấm đổi hẳn tuỳ bạn nhắm mức mới ra trường (mạch lạc, vững nền tảng) hay Mid-Level / SDE II (chủ động bắt nút thắt, cơ chế chống hỏng hóc, đánh đổi rõ ràng).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Bẻ lái trực tiếp</span><span class="lz-v"><strong>Người phỏng vấn lái câu chuyện (live steering):</strong> khác với đồ án tự làm một mình, người phỏng vấn ngắt lời, cắt bớt phạm vi, nhân tải lên 100 lần hoặc thả một sự cố split-brain (chia đôi trạng thái) ngay giữa buổi để kiểm tư duy thật thay vì sơ đồ học thuộc.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 1 · Đồng hồ cứng</span><span class="lz-v"><strong>Thời gian bị nén chặt trong 45 phút (~40 phút làm việc thật):</strong> bạn không thể kể hết mọi endpoint, mọi cột bảng hay hệ số phình đĩa 5 năm. Bạn buộc phải biết phân loại ưu tiên (triage) để giữ ít nhất 15 phút cho phần đào sâu rủi ro lớn nhất.</span></div>
<div class="lz-layer"><span class="lz-k">Nền · Đã sở hữu</span><span class="lz-v"><strong>Bộ đồ nghề từ <a href="/courses/system-design">System Design</a> &amp; <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">IT Interview Prep 7.3</a>:</strong> các khối xây dựng, trực giác độ trễ/QPS, mẫu truy cập dữ liệu và khả năng trình bày trung thực dự án thật.</span></div>
</div>

<p>Đặt ba bối cảnh cạnh nhau để thấy vì sao bạn phải đổi hẳn "chế độ vận hành" ngay giây đầu tiên bước vào cuộc gọi:</p>

<table>
<thead>
<tr><th>Khía cạnh</th><th>Học khoá / Làm dự án (<a href="/courses/system-design">System Design</a>)</th><th>Vòng junior ở VN (<a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">7.3</a>)</th><th>Vòng 45 phút Big Tech &amp; Khu vực (Chương này)</th></tr>
</thead>
<tbody>
<tr><td><strong>Quỹ thời gian</strong></td><td>Hàng giờ tới nhiều ngày cho mỗi chương; được đo thật, đọc tài liệu và sửa lại.</td><td>15–30 phút giải thích dự án đã làm hoặc một đề nhỏ có phạm vi rõ.</td><td>Khung 45 phút (~40 phút làm việc thật) từ bảng trắng trơn tới đào sâu cơ chế.</td></tr>
<tr><td><strong>Ai dẫn dắt nhịp buổi</strong></td><td>Bạn đi lần lượt theo giáo trình hoặc tài liệu yêu cầu từ đầu tới cuối.</td><td>Người phỏng vấn hỏi nối tiếp theo các hộp bạn vẽ ra.</td><td><strong>Cùng lái (collaborative steering):</strong> bạn giữ nhịp khung tổng thể, còn người phỏng vấn chủ động bẻ phạm vi, quy mô và ca hỏng trực tiếp.</td></tr>
<tr><td><strong>Vai trò của toán ước lượng</strong></td><td>Đo phần cứng thật, bảng tính dung lượng phình 5 năm và chi phí chi tiết.</td><td>Tính nhanh xem một máy chủ có chịu nổi không.</td><td><strong>Ước lượng ra quyết định (decision-driving estimation)</strong> tối đa 2–3 phút, chỉ tính đúng con số làm đổi kiến trúc — giống tinh thần NALSD của Google SRE.</td></tr>
<tr><td><strong>Xử lý lỗi &amp; ca biên</strong></td><td>Thử nghiệm dần trên staging/production trong nhiều tuần.</td><td>Gọi tên trung thực điểm hỏng duy nhất (SPOF — Single Point of Failure).</td><td>Chủ động bảo vệ hệ thống trước đua ghi đồng thời, worker treo (zombie), đứt mạng cục bộ và điểm nóng dữ liệu dưới câu hỏi xoáy.</td></tr>
<tr><td><strong>Cách chấm điểm</strong></td><td>Hệ thống dựng xong có chạy ổn trên máy chủ thật hay không.</td><td>Hiểu đường đi request cơ bản và trung thực về vai trò trong dự án.</td><td>Phiếu chấm tín hiệu chuẩn hoá theo đúng cấp (Entry/New Grad vs Mid/SDE II vs Senior+), xét độc lập trong buổi họp tổng hợp hoặc hội đồng.</td></tr>
</tbody>
</table>

<p>Nhìn rõ ranh giới các bài trong Chương 4 để học mạch lạc, không rối: bài này (<strong>4.1</strong>) xoay lại tư duy quanh <strong>giới hạn giờ</strong>, <strong>cú bẻ lái trực tiếp</strong> và <strong>chuẩn theo cấp</strong>. Ngay sau đây, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-2-khung-45">Bài 4.2</a> cho bạn khung 7 bước chi tiết từng phút trong 45 phút; <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-3-de-mau">Bài 4.3</a> giải trọn vẹn ba đề mẫu mức new grad/mid (rate limiter, dịch vụ thông báo, hệ đặt phòng LabFlow); còn <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-4-object-design">Bài 4.4</a> xử lý vòng thiết kế hướng đối tượng / mức thấp (OOD/LLD). Vòng thiết kế có số kiểu SRE (NALSD) và thiết kế hệ thống ML/LLM nằm ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-3-nalsd">Bài 5.3</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-6-2-ml-system-design">6.2</a> và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-6-3-llm-app-design">6.3</a>.</p>

<h3>2. Thời gian bị giới hạn: vì sao 45 phút ép bạn phải biết "chọn chỗ ưu tiên" thay vì vẽ đủ mọi thứ</h3>
<p><strong>Liên tưởng đời thường:</strong> thiết kế hệ thống trong hai tuần đi làm giống <strong>khám sức khoẻ tổng quát định kỳ</strong> — đo mắt, kiểm răng, xét nghiệm mỡ máu và vitamin đủ cả. Còn phỏng vấn System Design 45 phút giống <strong>phân loại cấp cứu (triage) ở phòng cấp cứu</strong>: bệnh nhân vào viện vì đau ngực mà bạn tốn 20 phút đo chiều cao với hỏi sổ tiêm chủng hồi bé thì chắc chắn thất bại, dù từng con số bạn đo đều đúng.</p>

<p>Trừ đi khoảng 2 phút chào hỏi đầu buổi và 3 phút hỏi ngược cuối buổi, một lịch hẹn 45 phút chỉ còn đúng <strong>40 phút làm việc thật</strong>. Ứng viên vừa học xong khoá kỹ thuật rất hay dính một cái bẫy trớ trêu: vì <em>biết quá nhiều</em> về bảng dữ liệu, đăng nhập JWT, Dockerfile hay hệ số phình đĩa 5 năm, họ dùng hơn 30 phút để trau chuốt những phần ít rủi ro — để rồi hết giờ ngay trước khi chạm tới nút thắt phân tán mà người phỏng vấn thật sự muốn chấm.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Pha 1 · Khoanh nhanh</span><span class="lz-t">Cắt gọn còn 2–3 luồng lõi</span><span class="lz-d">Chốt rõ thứ gì <em>nằm ngoài phạm vi</em> (đăng nhập, giao diện quản trị, thanh toán) trong 3–5 phút để không đốt giờ vào phần lặp.</span></div>
<div class="lz-step"><span class="lz-k">Pha 2 · Số ra quyết định</span><span class="lz-t">2–3 con số làm đổi hộp</span><span class="lz-d">Chỉ tính đúng QPS, dung lượng gói tin hoặc ngưỡng độ trễ quyết định 1 máy vs cache/hàng đợi/phân mảnh — bỏ mọi phép nhân không dùng tới.</span></div>
<div class="lz-step"><span class="lz-k">Pha 3 · Khung tổng thể</span><span class="lz-t">Luồng chạy thông đầu–cuối</span><span class="lz-d">Vẽ gọn hộp và luồng dữ liệu trong ~10 phút, dừng lại hỏi người phỏng vấn muốn đào sâu mảng nào nhất.</span></div>
<div class="lz-step"><span class="lz-k">Pha 4 · Bảo vệ đào sâu</span><span class="lz-t">Giữ 15–18 phút cho phần khó</span><span class="lz-d">Dành trái tim của buổi phỏng vấn cho 1–2 nút thắt gai góc nhất, ca hỏng và đánh đổi (khung chi tiết 7 bước ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-2-khung-45">Bài 4.2</a>).</span></div>
</div>

<h4>Nhìn tận mắt bài toán nén thời gian (tính tay + mô phỏng numpy)</h4>
<p>Hãy kiểm chứng bằng con số vì sao "cẩn thận quá mức ở đầu buổi" lại giết chết tín hiệu đào sâu:</p>
<ul>
<li><strong>Trực giác đời thường:</strong> 40 phút làm việc là một bình nước cố định. Mỗi phút bạn liệt kê 15 cột bảng phụ hay ngồi tính tỉ lệ nén bản sao lưu 5 năm khi không ai hỏi đều rút thẳng 1-đổi-1 từ phần thời gian dành cho đào sâu — nơi tạo ra điểm khác biệt giữa New Grad và Mid-Level.</li>
<li><strong>Công thức:</strong> <code>T<sub>deep</sub> = max(0, T<sub>work</sub> − (T<sub>req</sub> + T<sub>est</sub> + T<sub>hld</sub> + T<sub>pivot</sub>))</code>, trong đó <code>T<sub>work</sub> = 40</code> phút làm việc, <code>T<sub>req</sub></code> là thời gian hỏi yêu cầu, <code>T<sub>est</sub></code> là ước lượng, <code>T<sub>hld</sub></code> là vẽ kiến trúc tổng thể (HLD — High-Level Design), và <code>T<sub>pivot</sub></code> là thời gian xử lý cú bẻ lái trực tiếp từ người phỏng vấn.</li>
<li><strong>Tính tay nhỏ:</strong>
  <ul>
  <li><strong>Chiến lược A (Kiểu sách giáo khoa / đồ án):</strong> dùng <code>8 + 10 + 16 + 5 = 39</code> phút trước khi đào sâu → <code>T<sub>deep</sub> = max(0, 40 − 39) = 1</code> phút! Bạn chưa kịp nói một câu nào về ca hỏng hay đánh đổi đã hết giờ.</li>
  <li><strong>Chiến lược B (Kiểu phân loại phỏng vấn — triage):</strong> dùng <code>4 + 3 + 10 + 5 = 22</code> phút → còn trọn <code>T<sub>deep</sub> = max(0, 40 − 22) = 18</code> phút cho nút thắt và chống hỏng hóc.</li>
  <li><strong>Chiến lược C (Vẽ hộp từ khoá, bỏ qua yêu cầu và số):</strong> lướt nhanh (<code>1 + 0 + 8 = 9</code> phút), vẽ sơ đồ khuôn mẫu rồi dính <code>12</code> phút sửa hỗn loạn khi người phỏng vấn hỏi xoáy ràng buộc ẩn → trên giấy còn <code>19</code> phút, nhưng xác suất hỏng gốc kiến trúc rất cao.</li>
  </ul>
</li>
<li><strong>Kiểm chứng bằng <code>numpy</code> trên 1.000 buổi 45 phút tổng hợp</strong> (<code>.venv/bin/python chay/pvbt-4-1-neu-da-hoc-sysd/01-time-budget-simulator.py</code>). Lưu ý: đây là <em>mô hình giảng dạy giả định</em> (dữ liệu tổng hợp <code>seed=42</code>, giả định cần tối thiểu 12 phút để đào sâu đủ thuyết phục) nhằm minh hoạ đánh đổi phân bổ giờ — không phải tỉ lệ đỗ thật của bất kỳ công ty nào.</li>
</ul>

<pre><code class="language-python"><span class="tok-comment"># 01-time-budget-simulator.py</span>
<span class="tok-comment"># Mo phong 1.000 buoi phong van System Design 45 phut tong hop (40 phut lam viec that</span>
<span class="tok-comment"># sau khi tru 5 phut chao hoi + hoi nguoc cuoi buoi).</span>
<span class="tok-comment"># So sanh 3 chien luoc phan bo gio khi nguoi phong van chen mot cu be lai truc tiep:</span>
<span class="tok-comment">#   A. Kieu sach giao khoa (ton qua nhieu gio cho schema day du &amp; toan phinh dia 5 nam)</span>
<span class="tok-comment">#   B. Kieu phan loai phong van (khoanh gon + uoc luong bac do lon + bao ve gio dao sau)</span>
<span class="tok-comment">#   C. Ve hop bo yeu cau/so (bo qua rang buoc, dinh sua hon loan khi bi hoi xoay)</span>
<span class="tok-comment"># Luu y: Mo phong giang day gia dinh (seed=42), KHONG phai so lieu tuyen dung that.</span>

import numpy as np

np.set_printoptions(precision=2, suppress=True)

<span class="tok-comment"># --- Phan A: Vi du tinh tay nho (T_work = 40 phut) ---</span>
t_total = 45
t_intro_qa = 5
t_work = t_total - t_intro_qa  <span class="tok-comment"># 40 phut lam viec that</span>

<span class="tok-comment"># Cac cot: [T_req, T_est, T_hld, T_pivot_overhead]</span>
examples = np.array(
    [
        [8, 10, 16, 5],  <span class="tok-comment"># A: Kieu sach giao khoa -&gt; con 1 phut dao sau</span>
        [4, 3, 10, 5],   <span class="tok-comment"># B: Kieu phan loai phong van -&gt; con 18 phut dao sau</span>
        [1, 0, 8, 12],   <span class="tok-comment"># C: Ve hop bo yeu cau/so -&gt; con 19 phut nhung rui ro hong goc cao</span>
    ]
)
used_before_deep = np.sum(examples, axis=1)
t_deep_examples = np.maximum(0, t_work - used_before_deep)

print("=== PHAN A: TINH TAY PHUT CON LAI CHO DAO SAU (T_work = 40 phut) ===")
labels = [
    "A. Kieu sach giao khoa (8+10+16+5)",
    "B. Kieu phan loai phong van (4+3+10+5)",
    "C. Ve hop bo yeu cau/so (1+0+8+12)",
]
for lbl, row, used, rem in zip(labels, examples, used_before_deep, t_deep_examples):
    print(f"  {lbl:&lt;40} -&gt; da dung {used:2d}p | con T_deep = max(0, 40 - {used:2d}) = {rem:2d} phut")
print()

<span class="tok-comment"># --- Phan B: Mo phong 1.000 buoi 45 phut bang numpy (seed=42) ---</span>
rng = np.random.default_rng(42)
n_rounds = 1000
min_deep_needed = 12.0  <span class="tok-comment"># Can &gt;= 12 phut de dao sau nut that + ca hong + danh doi</span>


def simulate_strategy(req_m, est_m, hld_m, piv_m, flaw_prob):
    t_req = np.clip(rng.normal(req_m, 1.5, n_rounds), 0.5, 15.0)
    t_est = np.clip(rng.normal(est_m, 1.5, n_rounds), 0.0, 15.0)
    t_hld = np.clip(rng.normal(hld_m, 2.5, n_rounds), 5.0, 25.0)
    t_piv = np.clip(rng.normal(piv_m, 2.0, n_rounds), 2.0, 18.0)
    t_deep = np.maximum(0.0, t_work - (t_req + t_est + t_hld + t_piv))
    fatal_flaw = rng.random(n_rounds) &lt; flaw_prob
    return t_deep, fatal_flaw


deep_a, flaw_a = simulate_strategy(8.0, 9.5, 15.0, 5.0, 0.15)
deep_b, flaw_b = simulate_strategy(4.0, 3.0, 10.0, 5.0, 0.10)
deep_c, flaw_c = simulate_strategy(1.5, 0.5, 8.5, 11.5, 0.62)


def report(name, t_deep, fatal_flaw):
    enough_deep = t_deep &gt;= min_deep_needed
    strong = enough_deep &amp; (~fatal_flaw)
    flawed = enough_deep &amp; fatal_flaw
    shallow = ~enough_deep
    p_strong = float(np.mean(strong) * 100.0)
    p_flawed = float(np.mean(flawed) * 100.0)
    p_shallow = float(np.mean(shallow) * 100.0)
    avg_deep = float(np.mean(t_deep))
    bar = "#" * int(round(p_strong / 2.0))
    print(
        f"{name:&lt;28} | TB dao sau: {avg_deep:4.1f}p | Dat manh: {p_strong:5.1f}% "
        f"| Hong goc: {p_flawed:5.1f}% | Nong (&lt;12p): {p_shallow:5.1f}% | {bar}"
    )


print("=== PHAN B: MO PHONG 1.000 BUOI 45 PHUT (T_work=40p, seed=42, du lieu gia dinh) ===")
report("A. Kieu sach giao khoa", deep_a, flaw_a)
report("B. Phan loai phong van", deep_b, flaw_b)
report("C. Ve hop bo yeu cau/so", deep_c, flaw_c)</code></pre>

<div class="out">=== PHAN A: TINH TAY PHUT CON LAI CHO DAO SAU (T_work = 40 phut) ===
  A. Kieu sach giao khoa (8+10+16+5)       -&gt; da dung 39p | con T_deep = max(0, 40 - 39) =  1 phut
  B. Kieu phan loai phong van (4+3+10+5)   -&gt; da dung 22p | con T_deep = max(0, 40 - 22) = 18 phut
  C. Ve hop bo yeu cau/so (1+0+8+12)       -&gt; da dung 21p | con T_deep = max(0, 40 - 21) = 19 phut

=== PHAN B: MO PHONG 1.000 BUOI 45 PHUT (T_work=40p, seed=42, du lieu gia dinh) ===
A. Kieu sach giao khoa       | TB dao sau:  3.1p | Dat manh:   0.5% | Hong goc:   0.1% | Nong (&lt;12p):  99.4% |
B. Phan loai phong van       | TB dao sau: 17.9p | Dat manh:  84.5% | Hong goc:  10.1% | Nong (&lt;12p):   5.4% | ##########################################
C. Ve hop bo yeu cau/so      | TB dao sau: 17.4p | Dat manh:  37.8% | Hong goc:  54.6% | Nong (&lt;12p):   7.6% | ###################</div>

<p>Đọc kỹ bảng biểu đồ chữ trên (chạy thật trên máy soạn: macOS arm64, Python 3.14.6, numpy 2.5.2, cố định <code>seed=42</code>). Dưới bộ giả định này, kiểu sách giáo khoa trung bình chỉ còn <code>3,1</code> phút đào sâu và kết thúc quá nông trong <code>99,4%</code> số buổi — không phải vì ứng viên dốt, mà vì đã tiêu hết quỹ giờ vào nửa ít điểm nhất của bài toán. Kiểu vẽ hộp bỏ yêu cầu/số giữ được <code>17,4</code> phút trên giấy, nhưng dính lỗi hỏng gốc kiến trúc tới <code>54,6%</code> số buổi. Kiểu phân loại phỏng vấn khoanh yêu cầu gọn 4 phút, tính đúng 3 phút số ra quyết định, bảo vệ trọn <code>17,9</code> phút đào sâu và đạt tín hiệu mạnh ở <code>84,5%</code> số lượt mô phỏng.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi vòng phỏng vấn System Design 45 phút như một tài liệu thiết kế (design doc) đầy đủ.</strong> Liệt kê đủ mọi endpoint đăng nhập, quên mật khẩu, phân trang và hồ sơ người dùng ngốn mất 15 phút mà hầu như không đem lại điểm tín hiệu nào. Hãy chốt một câu gọn: <em>"Em xin coi phần xác thực và quản lý tài khoản là dịch vụ sẵn có ở tầng trước để ta dồn 40 phút vào điều phối tác vụ và độ an toàn của lease — đúng trọng tâm anh/chị muốn kiểm chứ ạ?"</em></p></div>

<h3>3. Người phỏng vấn lái câu chuyện: ứng biến cú bẻ lái trực tiếp mà không đơ hay cãi tay đôi</h3>
<p><strong>Liên tưởng đời thường:</strong> đọc thuộc một bài system design trên mạng giống <strong>lái xe buýt tuyến cố định</strong> — cứ dừng đúng 6 trạm có sẵn bất kể có ai lên xuống hay không. Còn vòng System Design ở big tech giống <strong>lái taxi có khách ngồi cạnh chỉ đường trực tiếp</strong>: "Đừng lên cao tốc, rẽ trái đường tắt — ôi cầu trước ngập rồi, vòng xuống phía nam." Tài xế giỏi không đứng hình và cũng không cãi rằng tờ bản đồ tối qua bảo phải đi cao tốc; họ xác nhận ngay ràng buộc mới, nhìn lại đường rồi đổi hướng mượt mà.</p>

<p>Vì sao người phỏng vấn hay bẻ lái đột ngột như vậy? Vì hầu như ứng viên nào cũng đọc cùng vài bộ sơ đồ phổ biến trên mạng. Lái câu chuyện giữa buổi là cách duy nhất để phân biệt <em>học thuộc khuôn mẫu</em> với <em>tư duy kỹ sư thật</em>. Hãy nhận diện trước 4 cú bẻ lái kinh điển:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Thu hẹp phạm vi ("Bỏ qua X, chỉ tập trung vào Y")</div><div class="lz-nsub">Họ đang cứu quỹ giờ cho bạn và kéo bạn thẳng vào cơ chế cốt lõi cần chấm. <strong>Cách đáp:</strong> cảm ơn, xác nhận cất X sang một bên và phóng to ngay vào Y.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bơm quy mô / tải ("Giờ tăng 100 lần lượt ghi")</div><div class="lz-nsub">Thiết kế 1 máy PostgreSQL của bạn ổn ở tải nhỏ — nên họ nhân đột ngột QPS ghi hoặc kích thước gói tin để xem hộp nào gãy đầu tiên và bạn có tính lại số trước khi thêm thành phần không.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Thả sự cố ("Nút này bị treo đúng 70 giây")</div><div class="lz-nsub">Họ đánh sập một worker, làm chậm mạng hoặc cho hết hạn lease để kiểm xem thiết kế của bạn có mất dữ liệu, ghi đè hỏng trạng thái hay chạy trùng việc không.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chất vấn đánh đổi ("Vì sao đặt Redis mà không để nguyên Postgres?")</div><div class="lz-nsub">Chưa chắc bạn sai! Rất hay họ chỉ muốn nghe bạn gọi đúng tên <em>cái giá</em> của lựa chọn mình vừa đưa ra (tính bền vững, giới hạn RAM, độ phức tạp vận hành) và so sánh bình tĩnh với phương án thay thế.</div></div></div>
</div>

<h4>Thực chiến trên dự án mẫu: 3 cú bẻ lái trên hệ thống Lease của TaskHub</h4>
<p>Để không lặp lại dịch vụ rút gọn link ở <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">IT Interview Prep 7.3</a> hay ba đề Rate Limiter / Thông báo / Đặt phòng LabFlow ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-3-de-mau">Bài 4.3</a>, ta luyện ứng biến ngay trên cơ chế mẫu Minh đã xây trong TaskHub<strong></strong>: agent AI nhận việc bằng <strong>lease</strong> (thuê quyền xử lý tác vụ có thời hạn), gửi <strong>heartbeat</strong> (nhịp tim báo còn sống) định kỳ, và một <strong>bộ quét (reaper) chạy mỗi 60 giây</strong> tìm lease hết hạn để gắn cờ <code>Blocked</code> rồi báo người phụ trách.</p>

<p>Hãy chạy chương trình Node.js dưới đây (<code>node chay/pvbt-4-1-neu-da-hoc-sysd/02-steering-pivot-estimator.mjs</code>) để thấy tận mắt chỉ ba câu bẻ lái ngắn từ người phỏng vấn đã làm đổi QPS ghi, băng thông và tầng lưu trữ như thế nào. Khi tải vượt quá sức một nút cơ sở dữ liệu, công cụ bên dưới sẽ nhắc thêm <strong>fencing token</strong> (thẻ rào chắn tăng đơn điệu) — con số tăng dần gắn theo từng lượt cấp lease để chặn agent cũ đã hết hạn quay lại ghi đè kết quả của agent mới (ta sẽ tự chạy kiểm chứng cơ chế này ngay ở Demo 3 bên dưới):</p>

<pre><code class="language-javascript"><span class="tok-comment">// 02-steering-pivot-estimator.mjs</span>
<span class="tok-comment">// May tinh uoc luong nang luc khi nguoi phong van be lai truc tiep.</span>
<span class="tok-comment">// Boi canh: He thong dieu phoi &amp; lease/heartbeat agent AI cua TaskHub (du an that).</span>
<span class="tok-comment">// Minh hoa chi MOT cau be lai da lam doi QPS ghi, bang thong va tang luu tru ra sao.</span>

import assert from 'node:assert/strict';

const SINGLE_PG_SAFE_WRITE_QPS = 1500;   <span class="tok-comment">// Nguong an toan bao thu cho ghi ben 1 nut PostgreSQL</span>
const CLOUDFLARE_TIMEOUT_SEC = 100;      <span class="tok-comment">// Rang buoc that cua notes.example (~100-125s -&gt; loi 524)</span>

function estimateScenario(s) {
  const heartbeatQps = s.activeAgents / s.heartbeatIntervalSec;
  const peakHeartbeatQps = heartbeatQps * s.burstFactor;
  const totalWriteQps = peakHeartbeatQps + s.taskClaimsPerSec;
  const inboundMbps = (totalWriteQps * s.payloadBytes * 8) / 1_000_000;
  const reaperScanRows = s.activeAgents;
  const needsAsyncTransport = s.maxTaskRuntimeSec &gt;= CLOUDFLARE_TIMEOUT_SEC;

  let leaseTier;
  if (totalWriteQps &lt;= SINGLE_PG_SAFE_WRITE_QPS) {
    leaseTier = 'Single PostgreSQL (indexed lease_expires_at + 60s reaper)';
  } else if (totalWriteQps &lt;= 40_000) {
    leaseTier = 'Redis TTL leases + fencing token in PostgreSQL on state commit';
  } else {
    leaseTier = 'Sharded Redis lease cluster + partitioned durable DB/event log + fencing token';
  }

  return {
    name: s.name,
    heartbeatQps: Number(heartbeatQps.toFixed(1)),
    peakHeartbeatQps: Number(peakHeartbeatQps.toFixed(1)),
    totalWriteQps: Number(totalWriteQps.toFixed(1)),
    inboundMbps: Number(inboundMbps.toFixed(2)),
    reaperScanRows,
    needsAsyncTransport,
    leaseTier,
  };
}

<span class="tok-comment">// --- 1. Tam assert kiem tra bat bien cong thuc uoc luong ---</span>
const small = estimateScenario({
  name: 'Small test',
  activeAgents: 20,
  heartbeatIntervalSec: 30,
  burstFactor: 2,
  taskClaimsPerSec: 1,
  payloadBytes: 256,
  maxTaskRuntimeSec: 30,
});
assert.equal(small.heartbeatQps, 0.7);
assert.equal(small.needsAsyncTransport, false);
assert.match(small.leaseTier, /Single PostgreSQL/);

const medium = estimateScenario({
  name: 'Medium pivot test',
  activeAgents: 50_000,
  heartbeatIntervalSec: 5,
  burstFactor: 2,
  taskClaimsPerSec: 200,
  payloadBytes: 256,
  maxTaskRuntimeSec: 180,
});
assert.equal(medium.heartbeatQps, 10_000);
assert.equal(medium.totalWriteQps, 20_200);
assert.equal(medium.needsAsyncTransport, true);
assert.match(medium.leaseTier, /Redis TTL leases/);

const huge = estimateScenario({
  name: 'Huge pivot test',
  activeAgents: 200_000,
  heartbeatIntervalSec: 5,
  burstFactor: 2,
  taskClaimsPerSec: 1000,
  payloadBytes: 256,
  maxTaskRuntimeSec: 300,
});
assert.match(huge.leaseTier, /Sharded Redis/);
console.log('OK 8/8 (Node.js Demo 2 - kiem tra cong thuc uoc luong va nguong chuyen tang)');
console.log('');

<span class="tok-comment">// --- 2. Bon moc tu hien tai qua 3 cu be lai cua nguoi phong van ---</span>
const scenarios = [
  {
    name: 'Moc 0: TaskHub hien tai (noi bo)',
    activeAgents: 20,
    heartbeatIntervalSec: 30,
    burstFactor: 2,
    taskClaimsPerSec: 2,
    payloadBytes: 256,
    maxTaskRuntimeSec: 45,
  },
  {
    name: 'Be lai 1: Tang 50.000 agent, heartbeat 5s',
    activeAgents: 50_000,
    heartbeatIntervalSec: 5,
    burstFactor: 2,
    taskClaimsPerSec: 300,
    payloadBytes: 256,
    maxTaskRuntimeSec: 45,
  },
  {
    name: 'Be lai 2: Tac vu AI chay 180s (qua nguong 524)',
    activeAgents: 50_000,
    heartbeatIntervalSec: 5,
    burstFactor: 2,
    taskClaimsPerSec: 300,
    payloadBytes: 512,
    maxTaskRuntimeSec: 180,
  },
  {
    name: 'Be lai 3: Da khu vuc 250.000 agent',
    activeAgents: 250_000,
    heartbeatIntervalSec: 5,
    burstFactor: 2,
    taskClaimsPerSec: 1_500,
    payloadBytes: 256,
    maxTaskRuntimeSec: 180,
  },
];

console.log('=== ANH HUONG CUA 3 CU BE LAI TU NGUOI PHONG VAN (TASKHUB LEASE SYSTEM) ===');
console.log('Gia dinh: 1 PostgreSQL ghi ben &lt;= 1.500 write/s; nguong cat HTTP proxy = 100s.');
console.log('');
for (const s of scenarios) {
  const r = estimateScenario(s);
  console.log(&#96;[&#36;{r.name}]&#96;);
  console.log(
    &#96;  Heartbeat TB: &#36;{r.heartbeatQps} req/s | Dinh ghi (x&#36;{s.burstFactor} + claim): &#36;{r.totalWriteQps} write/s | Bang thong vao: &#36;{r.inboundMbps} Mbps&#96;
  );
  console.log(
    &#96;  HTTP dong bo duoc khong?: &#36;{r.needsAsyncTransport ? 'KHONG (nguy co 524 -&gt; dung async/stream + webhook)' : 'CO (tac vu ngan)'}&#96;
  );
  console.log(&#96;  Kien truc phu hop: &#36;{r.leaseTier}&#96;);
  console.log('');
}</code></pre>

<div class="out">OK 8/8 (Node.js Demo 2 - kiem tra cong thuc uoc luong va nguong chuyen tang)

=== ANH HUONG CUA 3 CU BE LAI TU NGUOI PHONG VAN (TASKHUB LEASE SYSTEM) ===
Gia dinh: 1 PostgreSQL ghi ben &lt;= 1.500 write/s; nguong cat HTTP proxy = 100s.

[Moc 0: TaskHub hien tai (noi bo)]
  Heartbeat TB: 0.7 req/s | Dinh ghi (x2 + claim): 3.3 write/s | Bang thong vao: 0.01 Mbps
  HTTP dong bo duoc khong?: CO (tac vu ngan)
  Kien truc phu hop: Single PostgreSQL (indexed lease_expires_at + 60s reaper)

[Be lai 1: Tang 50.000 agent, heartbeat 5s]
  Heartbeat TB: 10000 req/s | Dinh ghi (x2 + claim): 20300 write/s | Bang thong vao: 41.57 Mbps
  HTTP dong bo duoc khong?: CO (tac vu ngan)
  Kien truc phu hop: Redis TTL leases + fencing token in PostgreSQL on state commit

[Be lai 2: Tac vu AI chay 180s (qua nguong 524)]
  Heartbeat TB: 10000 req/s | Dinh ghi (x2 + claim): 20300 write/s | Bang thong vao: 83.15 Mbps
  HTTP dong bo duoc khong?: KHONG (nguy co 524 -&gt; dung async/stream + webhook)
  Kien truc phu hop: Redis TTL leases + fencing token in PostgreSQL on state commit

[Be lai 3: Da khu vuc 250.000 agent]
  Heartbeat TB: 50000 req/s | Dinh ghi (x2 + claim): 101500 write/s | Bang thong vao: 207.87 Mbps
  HTTP dong bo duoc khong?: KHONG (nguy co 524 -&gt; dung async/stream + webhook)
  Kien truc phu hop: Sharded Redis lease cluster + partitioned durable DB/event log + fencing token</div>

<p>Thấy rõ con số tự dẫn đường thế nào chưa: ở Mốc 0 (20 agent, heartbeat 30 giây), đỉnh ghi chỉ có <code>3,3 write/s</code> — nhét Redis hay Kafka vào lúc này là thiết kế thừa thãi (over-engineering). Ngay khi người phỏng vấn bẻ sang <strong>Bẻ lái 1</strong> (50.000 agent, heartbeat 5 giây), đỉnh ghi vọt lên <code>20.300 write/s</code> (vượt xa ngưỡng giả định bảo thủ <code>1.500 lượt ghi bền/giây</code> trên 1 nút PostgreSQL). Chính phép nhân 5 giây đó chứng minh vì sao cần đẩy nhịp tim tạm thời sang khoá Redis có TTL (Time-To-Live — thời gian tự hết hạn), còn PostgreSQL chỉ giữ các lượt nhận việc và chốt kết quả bền vững! Sang <strong>Bẻ lái 2</strong> (tác vụ AI chạy 180 giây), bạn nối thẳng vào ràng buộc mẫu của <code>notes.example</code>: Cloudflare cắt request HTTP đồng bộ quá ~100–125 giây (lỗi 524), nên tác vụ dài buộc phải đi đường bất đồng bộ (async/stream hoặc gọi lại webhook). Còn ở <strong>Bẻ lái 3</strong> (<code>101.500 write/s</code>), luồng heartbeat mở rộng ngang trên <strong>cụm Redis lease phân mảnh trong RAM</strong> kết hợp CSDL bền vững/event log phân vùng — chứ không đẩy sang kho đồng thuận Raft như <code>etcd</code>, vì <code>etcd</code> tối ưu cho cấu hình hoặc bầu leader nhất quán mạnh ở tốc độ ghi thấp hơn nhiều, không dùng để gánh 100k+ heartbeat tạm thời mỗi giây.</p>

<h4>Đào sâu cú thả sự cố: xem tận mắt Zombie Agent làm hỏng dữ liệu — và chặn đứng bằng Fencing Token</h4>
<p>Ngay sau Bẻ lái 1, người phỏng vấn chấm mức Mid-Level gần như chắc chắn tung chiêu #3 (<strong>Thả sự cố</strong>): <em>"Giả sử Agent A đang cầm lease 60 giây trên <code>TASK-401</code>, bỗng bị treo 70 giây do dọn rác bộ nhớ (GC pause) hoặc đứt mạng tạm; ở giây 65 bộ quét cấp lại việc cho Agent B, Agent B làm xong và ghi kết quả mới; tới giây 70 Agent A tỉnh dậy gửi kết quả cũ lên. Chuyện gì xảy ra?"</em></p>

<p>Hãy chạy mô phỏng thật bằng Python (<code>.venv/bin/python chay/pvbt-4-1-neu-da-hoc-sysd/03-lease-fencing-demo.py</code>) so sánh cách làm nền mức New Grad (<code>NaiveTaskStore</code>) với <strong>fencing token</strong> (thẻ rào chắn tăng đơn điệu — một số nguyên tăng dần mỗi lần cấp lease mới và được tầng lưu trữ kiểm tra nguyên tử ngay lúc ghi kết quả):</p>

<pre><code class="language-python"><span class="tok-comment"># 03-lease-fencing-demo.py</span>
<span class="tok-comment"># Minh hoa khoang cach dao sau giua New Grad va Mid-Level tren he thong lease cua TaskHub:</span>
<span class="tok-comment">#   - Su co nguoi phong van tha vao: "Agent A treo 70 giay, bo quet 60s giao lai viec</span>
<span class="tok-comment">#     cho Agent B, B chot ket qua xong thi Agent A tinh day ghi de ket qua cu."</span>
<span class="tok-comment">#   - Kho ngo nghe (New Grad): chap nhan luot ghi tre cua A -&gt; GHI DE HONG DU LIEU AM THAM.</span>
<span class="tok-comment">#   - Kho co fencing token (Mid-Level): so nguyen tang don dieu duoc kiem tai tang luu tru</span>
<span class="tok-comment">#     -&gt; tu choi gon luot ghi cu cua A, giu nguyen ket qua cua B.</span>

import random
import time


class NaiveTaskStore:
    """Muc nen New Grad: theo doi chu so huu &amp; han lease, nhung khong kiem fencing token khi ghi."""

    def __init__(self):
        self.tasks = {}

    def create(self, task_id):
        self.tasks[task_id] = {
            "owner": None,
            "lease_until": 0,
            "result": None,
            "status": "OPEN",
        }

    def claim(self, task_id, agent_id, now_sec, lease_ttl=60):
        t = self.tasks[task_id]
        if t["owner"] is None or now_sec &gt;= t["lease_until"]:
            t["owner"] = agent_id
            t["lease_until"] = now_sec + lease_ttl
            t["status"] = "IN_PROGRESS"
            return True
        return False

    def commit_result(self, task_id, agent_id, payload):
        <span class="tok-comment"># Loi: tin rang agent_id tung cam lease ma khong kiem the tang don dieu</span>
        t = self.tasks[task_id]
        t["result"] = f"{agent_id}:{payload}"
        t["status"] = "DONE"
        return True


class FencedTaskStore:
    """Dao sau Mid-Level: fencing_token tang don dieu duoc kiem nguyen tu ngay luc commit."""

    def __init__(self):
        self.tasks = {}

    def create(self, task_id):
        self.tasks[task_id] = {
            "owner": None,
            "lease_until": 0,
            "fencing_token": 0,
            "last_committed_token": 0,
            "result": None,
            "status": "OPEN",
        }

    def claim(self, task_id, agent_id, now_sec, lease_ttl=60):
        t = self.tasks[task_id]
        if t["status"] == "DONE":
            return None
        if t["owner"] is None or now_sec &gt;= t["lease_until"]:
            t["fencing_token"] += 1
            t["owner"] = agent_id
            t["lease_until"] = now_sec + lease_ttl
            t["status"] = "IN_PROGRESS"
            return t["fencing_token"]
        return None

    def heartbeat(self, task_id, agent_id, token, now_sec, lease_ttl=60):
        t = self.tasks[task_id]
        if t["owner"] == agent_id and t["fencing_token"] == token and now_sec &lt; t["lease_until"]:
            t["lease_until"] = now_sec + lease_ttl
            return True
        return False

    def commit_result(self, task_id, agent_id, token, payload):
        t = self.tasks[task_id]
        <span class="tok-comment"># Tang luu tru yeu cau khop chinh xac fencing_token hien tai va chan tac vu da DONE</span>
        if token != t["fencing_token"] or t["status"] == "DONE" or token &lt;= t["last_committed_token"]:
            return False
        t["last_committed_token"] = token
        t["result"] = f"{agent_id}:{payload}"
        t["status"] = "DONE"
        return True


<span class="tok-comment"># --- Phan 1: Tai hien dung loi zombie agent (split-brain) ---</span>
print("=== PHAN 1: TAI HIEN LOI ZOMBIE AGENT (SPLIT-BRAIN SAU 60 GIAY) ===")
naive = NaiveTaskStore()
naive.create("TASK-401")
naive.claim("TASK-401", "agent-A", now_sec=0, lease_ttl=60)
naive.claim("TASK-401", "agent-B", now_sec=65, lease_ttl=60)
naive.commit_result("TASK-401", "agent-B", "ket-qua-moi-tu-B")
naive.commit_result("TASK-401", "agent-A", "ket-qua-cu-tu-A")
print(f"  NaiveTaskStore (khong fencing)  -&gt; result = {naive.tasks['TASK-401']['result']}  (GHI DE HONG!)")

fenced = FencedTaskStore()
fenced.create("TASK-401")
tok_a = fenced.claim("TASK-401", "agent-A", now_sec=0, lease_ttl=60)
tok_b = fenced.claim("TASK-401", "agent-B", now_sec=65, lease_ttl=60)
ok_b = fenced.commit_result("TASK-401", "agent-B", tok_b, "ket-qua-moi-tu-B")
ok_a = fenced.commit_result("TASK-401", "agent-A", tok_a, "ket-qua-cu-tu-A")
print(
    f"  FencedTaskStore (co fencing)    -&gt; tok_A={tok_a}, tok_B={tok_b} | "
    f"commit B={ok_b}, commit A={ok_a} | result = {fenced.tasks['TASK-401']['result']} (AN TOAN)"
)
print()

<span class="tok-comment"># --- Phan 2: Muoi hai ca bien kiem thu ---</span>
s = FencedTaskStore()
s.create("T1")
t1 = s.claim("T1", "A", now_sec=10, lease_ttl=60)
assert t1 == 1
assert s.claim("T1", "B", now_sec=20, lease_ttl=60) is None
assert s.heartbeat("T1", "A", t1, now_sec=50, lease_ttl=60) is True
assert s.claim("T1", "B", now_sec=80, lease_ttl=60) is None
assert s.heartbeat("T1", "B", t1, now_sec=80, lease_ttl=60) is False
t2 = s.claim("T1", "B", now_sec=110, lease_ttl=60)
assert t2 == 2
assert s.commit_result("T1", "A", t1, "stale") is False
assert s.commit_result("T1", "X", t2 + 1, "forged-future") is False
assert s.commit_result("T1", "B", t2, "fresh") is True
assert s.commit_result("T1", "B", t2, "duplicate-retry") is False
assert s.commit_result("T1", "X", t2 + 1, "forged-after-done") is False
assert s.claim("T1", "C", now_sec=500, lease_ttl=60) is None
print("OK 12/12 (Python Demo 3 - tat ca ca bien lease + heartbeat + fencing token deu xanh)")

<span class="tok-comment"># --- Phan 3: Mo phong 10.000 tac vu tong hop voi 15% xac suat treo zombie ---</span>
rng = random.Random(42)
n_tasks = 10_000
naive_corruptions = 0
fenced_corruptions = 0
stale_writes_blocked = 0

t0 = time.perf_counter()
n_store = NaiveTaskStore()
f_store = FencedTaskStore()
for i in range(n_tasks):
    tid = f"T-{i}"
    n_store.create(tid)
    f_store.create(tid)
    n_store.claim(tid, "A", 0, 60)
    ta = f_store.claim(tid, "A", 0, 60)
    if rng.random() &lt; 0.15:
        n_store.claim(tid, "B", 65, 60)
        tb = f_store.claim(tid, "B", 65, 60)
        n_store.commit_result(tid, "B", "v2")
        f_store.commit_result(tid, "B", tb, "v2")
        n_store.commit_result(tid, "A", "v1-stale")
        if not f_store.commit_result(tid, "A", ta, "v1-stale"):
            stale_writes_blocked += 1
        if n_store.tasks[tid]["result"] != "B:v2":
            naive_corruptions += 1
        if f_store.tasks[tid]["result"] != "B:v2":
            fenced_corruptions += 1
    else:
        n_store.commit_result(tid, "A", "v1")
        f_store.commit_result(tid, "A", ta, "v1")
elapsed_ms = (time.perf_counter() - t0) * 1000.0

print(
    f"Mo phong {n_tasks} tac vu (seed=42, 15% zombie pause) trong {elapsed_ms:.2f} ms:"
)
print(
    f"  NaiveTaskStore hong du lieu: {naive_corruptions} lan | "
    f"FencedTaskStore hong du lieu: {fenced_corruptions} lan (chan {stale_writes_blocked} luot ghi cu)"
)</code></pre>

<div class="out">=== PHAN 1: TAI HIEN LOI ZOMBIE AGENT (SPLIT-BRAIN SAU 60 GIAY) ===
  NaiveTaskStore (khong fencing)  -&gt; result = agent-A:ket-qua-cu-tu-A  (GHI DE HONG!)
  FencedTaskStore (co fencing)    -&gt; tok_A=1, tok_B=2 | commit B=True, commit A=False | result = agent-B:ket-qua-moi-tu-B (AN TOAN)

OK 12/12 (Python Demo 3 - tat ca ca bien lease + heartbeat + fencing token deu xanh)
Mo phong 10000 tac vu (seed=42, 15% zombie pause) trong 14.10 ms:
  NaiveTaskStore hong du lieu: 1521 lan | FencedTaskStore hong du lieu: 0 lan (chan 1521 luot ghi cu)</div>

<p><em>Ghi chú số đo:</em> 10.000 vòng đời tác vụ tổng hợp với tỉ lệ treo zombie 15% chạy hết <code>14,10 ms</code> trên máy soạn (macOS arm64, Python 3.14.6, một lần chạy — máy bạn sẽ khác). Mọi lần agent A treo quá hạn đều làm hỏng kết quả của <code>NaiveTaskStore</code> (<code>1.521</code> lần ghi đè hỏng), trong khi <code>FencedTaskStore</code> chặn gọn toàn bộ <code>1.521</code> lượt ghi cũ với đúng <code>0</code> lần hỏng dữ liệu.</p>

<h4>Mẫu câu đáp trực tiếp khi bị ngắt lời hoặc bẻ lái (Sai vs Đúng)</h4>
<p>Khi tiếng Anh chưa thật mượt dưới áp lực giờ, im lặng kéo dài hoặc cãi lại nghe nặng nề hơn nhiều so với một khung đáp ngắn 3 nhịp. Hãy thuộc đúng 3 bước: <strong>Xác nhận (Acknowledge) → Tính lại chỗ gãy (Recalculate) → Đổi thiết kế kèm cái giá (Adapt + Cost)</strong>:</p>

<pre><code class="language-text">[Nguoi phong van]: "Let's skip auth. Assume 50,000 agents send heartbeats every 5 seconds now."
(Tam dich: "Bo qua dang nhap. Gia su gio co 50.000 agent gui heartbeat moi 5 giay.")

SAI (Phong thu / Cung nhac):
  "Wait, I haven't finished drawing the user schema yet... Actually PostgreSQL can scale fine
   if we just add indexes and maybe Kafka?"

DUNG (Binh tinh 3 nhip):
  1. Xac nhan:  "Got it — parking auth and scaling to 50,000 agents at 5-second heartbeats."
  2. Tinh lai:  "50,000 / 5s is 10,000 writes/sec average, ~20,000 writes/sec at 2x burst.
                 Updating a PostgreSQL row 20,000 times/sec will saturate disk fsync and WAL."
  3. Doi + Gia: "Let's move ephemeral lease TTLs into Redis for fast in-memory updates,
                 and keep PostgreSQL only for durable task claims and commits with a
                 monotonic fencing token. The trade-off is Redis volatility — if Redis restarts,
                 agents re-register and the fencing token prevents stale overwrites."</code></pre>

<p><em>Chú thích nhanh hai thuật ngữ ở nhịp 2:</em> <strong>WAL (Write-Ahead Log — nhật ký ghi trước)</strong> là tệp nhật ký PostgreSQL ghi nối đuôi mọi thay đổi trước khi cập nhật bảng chính để không mất dữ liệu khi sập nguồn, còn <strong><code>fsync</code> (ép xả dữ liệu xuống đĩa)</strong> là lời gọi hệ điều hành buộc đẩy dữ liệu từ bộ đệm RAM xuống ổ đĩa vật lý — rất an toàn cho giao dịch bền vững, nhưng sẽ nghẽn cổ chai I/O nếu bị 20.000 lượt heartbeat tạm thời mỗi giây giã liên tục.</p>

<h3>4. Kỳ vọng theo cấp: New Grad khác Mid-Level (SDE II) và Senior+ ở đúng chỗ nào</h3>
<p>Các trang chuẩn bị phỏng vấn chính thức — như <a href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">Amazon SDE II Interview Prep</a>, <a href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">Meta SWE Onsite Prep</a>, <a href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">Google How We Hire</a>, <a href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">Microsoft Hiring Tips</a> và chương <a href="https://sre.google/workbook/non-abstract-design/" target="_blank" rel="noopener">NALSD của Google SRE Workbook</a> — đều nhấn mạnh độ sâu thiết kế hệ thống tăng dần theo cấp bậc. (Lưu ý: các ký hiệu rút gọn như "L3/L4" là cách gọi quen miệng ngoài cộng đồng chứ không phải tên chính thức chung cho mọi hãng; việc vòng mới ra trường có vòng System Design riêng hay không tuỳ công ty và năm tuyển, như đã phân tích ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-8-cap-bac">Bài 1.8</a>.)</p>

<p><strong>Liên tưởng đời thường:</strong> chấm System Design theo cấp giống <strong>thi lên đai võ thuật</strong>. Đai nào cũng đá cùng một đòn đá thẳng — nhưng đai vàng (New Grad) đỗ khi giữ thăng bằng và đúng động tác cơ bản; đai nâu (Mid-Level / SDE II) phải ra đòn gọn trong lúc đỡ cú phản đòn trực tiếp (cú bẻ lái và thả sự cố); còn đai đen (Senior+) phải làm chủ khoảng cách, đọc trước bẫy đối thủ và giải thích được vì sao chọn đòn đó trên đúng mặt sàn hiện tại.</p>

<p>So sánh trực tiếp <strong>cùng một đề bài</strong> ("Thiết kế hệ thống điều phối tác vụ và lease cho agent AI của TaskHub") qua ba cấp bậc:</p>

<table>
<thead>
<tr><th>Trục tín hiệu</th><th>Intern / New Grad (Entry / SDE I)</th><th>Mid-Level (SDE II / Có kinh nghiệm)</th><th>Senior+ (Senior SWE / SRE)</th></tr>
</thead>
<tbody>
<tr><td><strong>Khoanh phạm vi &amp; yêu cầu</strong></td><td>Hỏi được các chức năng lõi (nhận việc, heartbeat, hết hạn) khi có gợi ý nhẹ từ người phỏng vấn.</td><td>Tự tách gọn yêu cầu chức năng vs phi chức năng (độ trễ, độ bền, chống chạy trùng) và cắt bỏ phần thừa ngay từ đầu.</td><td>Chốt rủi ro nghiệp vụ, SLO/ngân sách lỗi, cô lập nhiều khách hàng (multi-tenant) và tiêu chí thành công đo được.</td></tr>
<tr><td><strong>Toán ước lượng</strong></td><td>Tính được QPS và dung lượng cơ bản, có thể cần người phỏng vấn nhắc chỉnh hệ số.</td><td>Tự tính đúng 2–3 con số làm đổi kiến trúc (như <code>20.300 write/s</code> vượt ngưỡng ghi đơn nút của PostgreSQL).</td><td>Gắn năng lực trực tiếp với trần phần cứng, chi phí vận hành và vùng ảnh hưởng sự cố (kiểu NALSD — <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-3-nalsd">Bài 5.3</a>).</td></tr>
<tr><td><strong>Kiến trúc tổng thể (HLD)</strong></td><td>Vẽ luồng chạy thông đầu–cuối (API → CSDL → Reaper) với endpoint và bảng cơ bản rõ ràng.</td><td>Tách mạch nóng tạm thời (Redis TTL) khỏi nguồn sự thật bền vững (PostgreSQL) và xử lý bất đồng bộ cho việc AI dài.</td><td>Thiết kế biên dịch vụ dễ tiến hoá, cơ chế giảm áp ngược (backpressure), cô lập theo cell/shard và lộ trình chuyển đổi không gián đoạn.</td></tr>
<tr><td><strong>Ứng biến bẻ lái (Steering)</strong></td><td>Bắt nhịp tốt khi người phỏng vấn chỉ thẳng vào nút thắt, dù chưa tự phát hiện trước.</td><td>Ứng biến mượt khi tải tăng đột ngột hoặc có sự cố mà không đơ; tính lại số trước khi đổi hộp.</td><td>Đọc trước các cú bẻ lái trước khi người phỏng vấn hỏi và dẫn dắt buổi nói chuyện như một buổi review thiết kế ngang hàng.</td></tr>
<tr><td><strong>Đào sâu &amp; ca hỏng</strong></td><td>Gọi tên được điểm hỏng duy nhất (SPOF), timeout và thử lại cơ bản.</td><td>Giải thích đúng cơ chế hỏng phân tán (zombie agent chia đôi trạng thái → fencing token tăng đơn điệu, commit an toàn khi chạy lại idempotent).</td><td>Xử lý chuyển vùng đa khu vực, lệch đồng hồ (clock skew), bão kết nối lại (thundering herd), cảnh báo giám sát và kịch bản chạy giảm tải.</td></tr>
<tr><td><strong>Phân tích đánh đổi</strong></td><td>Nêu được một ưu/nhược khi được hỏi ("Redis nhanh nhưng nằm trong RAM").</td><td>Chủ động đặt hai phương án thật lên bàn cân (chỉ Postgres vs Redis + Postgres) kèm lý do chọn ở đúng quy mô hiện tại.</td><td>Định lượng công sức bảo trì, gánh nặng vận hành (toil), đánh đổi nhất quán vs sẵn sàng và quyền sở hữu giữa các đội.</td></tr>
</tbody>
</table>

<h4>Tự tay chạy: công cụ Node.js tự chấm tín hiệu System Design theo cấp</h4>
<p>Sau một buổi mô phỏng 45 phút, cảm giác mơ hồ kiểu "hình như mình nói cũng ổn" thường che mất đúng lỗ hổng làm bạn bị xếp thấp cấp. Hãy chạy <code>node chay/pvbt-4-1-neu-da-hoc-sysd/04-level-rubric-evaluator.mjs</code> để thấy 6 trục tín hiệu ghép lại thành mức cấp bậc ra sao — và để ý chỉ cần <strong>một trục tụt sâu</strong> (như cứng nhắc khi bị bẻ lái hoặc bỏ qua bước hỏi yêu cầu) là cả hồ sơ bị ghìm lại dù hình vẽ tổng thể rất đẹp:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 04-level-rubric-evaluator.mjs</span>
<span class="tok-comment">// Cong cu tu cham tin hieu phong van System Design theo cap (Node.js 22+).</span>
<span class="tok-comment">// Cham 6 truc tin hieu quan sat duoc theo thang 1..4:</span>
<span class="tok-comment">//   1 = Thieu / Duoi nguong</span>
<span class="tok-comment">//   2 = Tin hieu Intern / Entry-Level (New Grad / SDE I)</span>
<span class="tok-comment">//   3 = Tin hieu Mid-Level (SDE II)</span>
<span class="tok-comment">//   4 = Tin hieu Senior+</span>
<span class="tok-comment">// Luu y: Phieu tu danh gia phuc vu hoc tap, KHONG phai cong thuc cham chinh thuc cua hang nao.</span>

import assert from 'node:assert/strict';

const AXES = [
  { key: 'scope', label: 'Khoanh pham vi &amp; hoi lam ro (Scope)' },
  { key: 'math', label: 'Uoc luong bac do lon co gia dinh (Math)' },
  { key: 'hld', label: 'Kien truc tong the mach lac (HLD)' },
  { key: 'steering', label: 'Ung bien khi nguoi phong van be lai (Steering)' },
  { key: 'deepDive', label: 'Dao sau nut that &amp; ca hong (Deep Dive)' },
  { key: 'tradeOffs', label: 'Phan tich danh doi ro rang (Trade-offs)' },
];

function evaluateProfile(profile) {
  const vals = AXES.map((a) =&gt; profile.scores[a.key]);
  const avg = vals.reduce((s, v) =&gt; s + v, 0) / vals.length;
  const minVal = Math.min(...vals);
  const weakAxes = AXES.filter((a) =&gt; profile.scores[a.key] === minVal).map((a) =&gt; a.key);

  let levelBand;
  if (avg &gt;= 3.5 &amp;&amp; minVal &gt;= 3) {
    levelBand = 'Senior+ signal (chu dong dan dat, chong hong toan cuc)';
  } else if (avg &gt;= 2.75 &amp;&amp; minVal &gt;= 2 &amp;&amp; profile.scores.deepDive &gt;= 3 &amp;&amp; profile.scores.steering &gt;= 3) {
    levelBand = 'Mid-Level / SDE II signal (du do sau dao sau + ung bien be lai)';
  } else if (avg &gt;= 2.0 &amp;&amp; minVal &gt;= 2) {
    levelBand = 'New Grad / Entry-Level (SDE I) signal (vung nen tang, can nang do sau)';
  } else {
    levelBand = 'Chua dat nguong New Grad (co lo hong nghiem trong o truc yeu nhat)';
  }

  return {
    name: profile.name,
    avg: Number(avg.toFixed(2)),
    minVal,
    weakAxes,
    levelBand,
  };
}

<span class="tok-comment">// --- 1. Sau assert kiem tra ranh gioi phan loai cap bac ---</span>
const testFail = evaluateProfile({
  name: 'Missing reqs',
  scores: { scope: 1, math: 3, hld: 3, steering: 2, deepDive: 3, tradeOffs: 2 },
});
assert.match(testFail.levelBand, /Chua dat nguong New Grad/);
assert.deepEqual(testFail.weakAxes, ['scope']);

const testNewGrad = evaluateProfile({
  name: 'Solid New Grad',
  scores: { scope: 2, math: 2, hld: 3, steering: 2, deepDive: 2, tradeOffs: 2 },
});
assert.match(testNewGrad.levelBand, /New Grad &#92;/ Entry-Level/);

const testMid = evaluateProfile({
  name: 'Solid Mid',
  scores: { scope: 3, math: 3, hld: 3, steering: 3, deepDive: 3, tradeOffs: 3 },
});
assert.match(testMid.levelBand, /Mid-Level &#92;/ SDE II/);

const testMidBlocked = evaluateProfile({
  name: 'High avg but weak steering',
  scores: { scope: 3, math: 3, hld: 4, steering: 2, deepDive: 3, tradeOffs: 3 },
});
assert.match(testMidBlocked.levelBand, /New Grad &#92;/ Entry-Level/);

const testSenior = evaluateProfile({
  name: 'Senior',
  scores: { scope: 4, math: 3, hld: 4, steering: 4, deepDive: 4, tradeOffs: 3 },
});
assert.match(testSenior.levelBand, /Senior&#92;+/);
console.log('OK 6/6 (Node.js Demo 4 - kiem tra logic xep hang tin hieu theo cap)');
console.log('');

<span class="tok-comment">// --- 2. Danh gia 3 chan dung ung vien dien hinh + 1 mau tu cham ---</span>
const candidates = [
  {
    name: 'Ung vien A: Doc thuoc kien truc (khong hoi, cung nhac khi bi be lai)',
    scores: { scope: 1, math: 2, hld: 3, steering: 1, deepDive: 2, tradeOffs: 1 },
  },
  {
    name: 'Ung vien B: New Grad vung (hoi ro, ve du, chua sau co che phan tan)',
    scores: { scope: 2, math: 2, hld: 3, steering: 2, deepDive: 2, tradeOffs: 2 },
  },
  {
    name: 'Ung vien C: Mid-Level / SDE II (uoc luong gon, be lai muot, fencing token)',
    scores: { scope: 3, math: 3, hld: 3, steering: 3, deepDive: 3, tradeOffs: 3 },
  },
  {
    name: 'Mau tu cham cua ban (sua diem 1..4 sau moi buoi mock 45 phut)',
    scores: { scope: 2, math: 3, hld: 3, steering: 2, deepDive: 2, tradeOffs: 2 },
  },
];

console.log('=== BANG CHAM TIN HIEU SYSTEM DESIGN THEO CAP (THANG 1..4) ===');
for (const c of candidates) {
  const res = evaluateProfile(c);
  console.log(&#96;* &#36;{res.name}&#96;);
  console.log(&#96;  Diem TB: &#36;{res.avg}/4.00 | Thap nhat: &#36;{res.minVal} (&#36;{res.weakAxes.join(', ')})&#96;);
  console.log(&#96;  Ket luan: &#36;{res.levelBand}&#96;);
  console.log('');
}</code></pre>

<div class="out">OK 6/6 (Node.js Demo 4 - kiem tra logic xep hang tin hieu theo cap)

=== BANG CHAM TIN HIEU SYSTEM DESIGN THEO CAP (THANG 1..4) ===
* Ung vien A: Doc thuoc kien truc (khong hoi, cung nhac khi bi be lai)
  Diem TB: 1.67/4.00 | Thap nhat: 1 (scope, steering, tradeOffs)
  Ket luan: Chua dat nguong New Grad (co lo hong nghiem trong o truc yeu nhat)

* Ung vien B: New Grad vung (hoi ro, ve du, chua sau co che phan tan)
  Diem TB: 2.17/4.00 | Thap nhat: 2 (scope, math, steering, deepDive, tradeOffs)
  Ket luan: New Grad / Entry-Level (SDE I) signal (vung nen tang, can nang do sau)

* Ung vien C: Mid-Level / SDE II (uoc luong gon, be lai muot, fencing token)
  Diem TB: 3/4.00 | Thap nhat: 3 (scope, math, hld, steering, deepDive, tradeOffs)
  Ket luan: Mid-Level / SDE II signal (du do sau dao sau + ung bien be lai)

* Mau tu cham cua ban (sua diem 1..4 sau moi buoi mock 45 phut)
  Diem TB: 2.33/4.00 | Thap nhat: 2 (scope, steering, deepDive, tradeOffs)
  Ket luan: New Grad / Entry-Level (SDE I) signal (vung nen tang, can nang do sau)</div>

<h3>5. Nếu… thì sao? Bẫy hay gặp, sự cố thật và góc kẻ xấu</h3>
<div class="callout warn">
<p><strong>Nếu người phỏng vấn cắt ngang giữa lúc bạn đang ước lượng và bảo "Cứ coi số rất lớn đi — vẽ sơ đồ luôn nhé" thì sao?</strong> Dừng tính ngay lập tức, không tỏ vẻ hụt hẫng. Cười nhẹ và chốt một câu: <em>"Dạ vâng, em sẽ thiết kế theo hướng tải ghi lớn vượt mức một nút CSDL đơn lẻ; lát nữa khi đào sâu vào lưu trữ ta có thể chốt lại con số cụ thể nếu cần."</em> Bắt tín hiệu nhanh chứng tỏ bạn biết phối hợp và tôn trọng quỹ giờ chung.</p>
<p><strong>Nếu tới phút 28 bạn mới nhận ra CSDL mình chọn ở phút 10 không chịu nổi cú bẻ lái mới thì sao?</strong> Đừng giấu hoặc cố bảo vệ cái hộp cũ. Tự chỉ thẳng điểm gãy của chính mình — <em>"Ở phút 10 chọn PostgreSQL là hợp lý cho 3 write/s, nhưng với yêu cầu mới 20.000 write/s thì nó thành nút thắt cổ chai, nên ta tách đường nóng sang Redis TTL kèm fencing token"</em> — thực ra là <strong>tín hiệu rất mạnh của mức Mid-Level</strong>.</p>
<p><strong>Nếu người phỏng vấn hỏi về công nghệ phân tán bạn chưa từng vận hành thật (như Kafka, etcd, Cassandra) thì sao?</strong> Nói thẳng mình chưa chạy nó trên production, rồi suy luận từ nguyên lý gốc: <em>"Em chưa vận hành etcd thật, nhưng em hiểu nó dùng đồng thuận Raft để giữ cấu hình và điều phối leader/lease nhất quán mạnh ở tốc độ ghi vừa phải (chứ không dùng để hứng 100k heartbeat tạm thời/giây). Ở hệ thống nhỏ hơn em đã dùng PostgreSQL và Redis cho hết hạn lease — khi cần chống chia đôi chặt cho bầu leader hay cấu hình lõi, kho đồng thuận kèm kiểm tra fencing token ngay ở tầng lưu trữ sẽ đảm bảo an toàn."</em></p>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc thuộc sơ đồ toàn từ khoá ("Kafka + Cassandra + Kubernetes") hoặc chống lại hướng lái của người phỏng vấn.</strong> Bày ra năm hệ thống phân tán ở mức tải <code>3,3 write/s</code> chứng tỏ bạn không hiểu chi phí, độ trễ và độ phức tạp hỏng hóc. Nặng không kém là phớt lờ cú bẻ lái ("ta đào sâu vào lượt ghi cũ bị trễ nhé") chỉ để cố nói cho hết phần cache bạn học thuộc tối qua. Mỗi cái hộp vẽ thêm đều phải xuất phát từ một yêu cầu, một con số hoặc một cú bẻ lái có thật.</p></div>

<h4>Sự cố thật ngoài đời &amp; góc kẻ xấu</h4>
<ul>
<li><strong>Vì sao người phỏng vấn hay thả sự cố — sự cố GitLab.com (31/01/2017) &amp; tinh thần NALSD của Google SRE:</strong> Trong bản postmortem (báo cáo phân tích sau sự cố) chính thức của GitLab.com ngày 31/01/2017, tải cao kết hợp độ trễ nhân bản (replication lag) và nhiều tuyến sao lưu bị hỏng âm thầm đã biến một thao tác nhầm thành nhiều giờ ngừng dịch vụ và mất dữ liệu. Chương <em>Non-Abstract Large System Design (NALSD)</em> trong sách SRE Workbook của Google ra đời vì cùng lý do đó: một cái hộp ghi chữ "Database" hay "Reaper" trên bảng trắng chẳng chứng minh được gì cho tới khi bạn thử nó bằng con số thật và tình huống hỏng hóc cụ thể.</li>
<li><strong>Bài học đồng thời và cô lập vùng ảnh hưởng từ chính <code>notes.example</code>:</strong> Ngày <strong>11–12/03/2026</strong>, nhiều phiên cùng bấm phát hành app desktop gây ra <strong>11 lần tăng phiên bản trong 4,5 giờ</strong> và dựng đè hai lượt lên cùng một bản — vì từ khoá <code>concurrency:</code> của GitHub Actions chỉ <em>xếp hàng (queue)</em> chứ không <em>chặn trùng (block/deduplicate)</em>. Trong phòng phỏng vấn, nói vội "đặt thêm cái hàng đợi là xong" mà không kiểm tra bản chất xếp hàng hay chống trùng sẽ vấp lỗi y hệt ngoài đời thật! Tương tự, ngày <strong>02/05/2026</strong>, chạy dev/test bằng khoá R2 thật làm rơi <strong>64 tệp rác</strong> lên bucket production và gửi hàng chục email trả về tới địa chỉ giả — nhắc ta vì sao thiết kế mức Mid-Level luôn gọi tên rõ ranh giới cô lập môi trường và bán kính ảnh hưởng (blast radius).</li>
<li><strong>Góc kẻ xấu (bẫy gian lận phỏng vấn lẫn lỗ hổng bảo mật khi bẻ lái):</strong> Thứ nhất, học vẹt "bộ đề rò rỉ" hay dùng công cụ AI ẩn màn hình sẽ sập trong chưa đầy 60 giây khi người phỏng vấn bẻ lái ("vì sao chọn heartbeat 5 giây?", "chạy tay thử trường hợp Agent A treo 70 giây?") — và nếu bị phát hiện gian lận, hậu quả thật có thể là bị đánh dấu cấm nộp đơn dài hạn hoặc vĩnh viễn tuỳ chính sách từng hãng. Hãy dùng AI trung thực lúc <em>tự luyện</em> (nhờ AI đóng vai người phỏng vấn khó tính liên tục bẻ lái), tuyệt đối không dùng trong buổi phỏng vấn thật. Thứ hai, mỗi cú bẻ lái mở rộng còn kéo theo <strong>bề mặt tấn công</strong>: nếu mở endpoint nhận heartbeat hay webhook ở quy mô lớn mà quên xác thực danh tính agent và quên kiểm tra fencing token ở phía máy chủ, một client bị chiếm quyền hoặc dính lỗi có thể giả mạo heartbeat để ôm giữ tác vụ vĩnh viễn (từ chối dịch vụ — DoS) hoặc phát lại gói kết quả cũ để ghi đè dữ liệu đã hoàn thành.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<p>Vòng System Design thường kéo dài khoảng một giờ (tài liệu SDE II của Amazon ghi mỗi buổi 55 phút, Microsoft ghi tối đa một giờ) cùng một kỹ sư senior trên bảng trắng ảo hoặc công cụ vẽ sơ đồ trực tuyến. Khác với vòng coding, vòng này không có một đáp án duy nhất và không có máy chấm xanh/đỏ. Ngay sau buổi phỏng vấn, người chấm viết phiếu nhận xét có bằng chứng cụ thể: bạn có khoanh rõ chỗ mơ hồ trước khi vẽ không, con số ước lượng có khớp với các hộp bạn chọn không, bạn phản ứng ra sao khi bị bẻ lái sang nút thắt khác, bạn xử lý ca hỏng có thực tế không, và độ sâu có khớp cấp bậc mục tiêu không. Phiếu chấm đó sau cùng được đọc cạnh vòng coding và behavioral trong buổi họp tổng hợp hoặc hội đồng tuyển dụng — và ở nhiều quy trình big tech, vòng System Design chính là tín hiệu nặng ký nhất phân định giữa mức mới ra trường (New Grad / SDE I) với mức có kinh nghiệm (Mid-Level / SDE II).</p>

<div class="note-ct"><strong>Cầu nối dự án mẫu:</strong> bạn đang nắm một lợi thế hiếm có so với sinh viên chỉ học sơ đồ trên sách. Trên <strong>TaskHub</strong>, Minh đã tự thiết kế cơ chế agent nhận việc bằng lease, heartbeat và bộ quét 60 giây; trên <strong>notes.example</strong>, Minh đã đụng trực tiếp giới hạn ~100–125 giây lỗi 524 của Cloudflare, sự cố đua phát hành 11–12/03/2026 và bài học cô lập môi trường 02/05/2026. Chuyển hoá những va chạm thật đó thành quyết định điềm tĩnh có con số trong khung 45 phút chính là thứ nâng tín hiệu của bạn từ "đọc blog" lên "đã tự vận hành hệ thống thật".</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Dưới đây là cách người phỏng vấn xoáy đúng những nội dung của bài này qua bốn cấp bậc kinh nghiệm:</p>

<ol>
<li><strong>Mức Intern / OJT — "Em có 40 phút làm việc để thiết kế hệ điều phối tác vụ TaskHub cho đội mình. Trong 3 phút đầu em chủ động cắt bỏ những phần nào khỏi phạm vi, và vì sao?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Em sẽ đặt đăng nhập người dùng, màn hình phân quyền quản trị, thanh toán và giao diện bảng biểu ra ngoài phạm vi, tập trung trọn vào tạo việc, nhận lease nguyên tử, gửi heartbeat, phát hiện hết hạn và chốt kết quả an toàn — vì 5 luồng này mang toàn bộ rủi ro đồng thời và độ tin cậy."</li>
  <li><em>Câu đào sâu "vì sao" tiếp theo:</em> "Chỉ được hỏi MỘT câu làm rõ sẽ làm đổi thiết kế lưu trữ mạnh nhất, em hỏi câu nào?" (Kiểm xem bạn có hỏi số lượng agent, chu kỳ heartbeat và mức chịu đựng chạy trùng không.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Mất 12 phút vẽ JWT đăng nhập, refresh token và bảng hồ sơ người dùng trước khi vẽ mũi tên điều phối việc đầu tiên.</li>
  </ul>
</li>
<li><strong>Mức Fresher / New Grad — "Bản đầu của em dùng một nút PostgreSQL cho heartbeat. Giờ anh bẻ lái sang 50.000 agent gửi heartbeat mỗi 5 giây. Em tính nhanh cho anh thấy chỗ nào gãy và đổi thiết kế ra sao?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "50.000 agent chia 5 giây là 10.000 lượt ghi/giây trung bình, lúc dồn gấp đôi lên ~20.000 lượt ghi/giây — vượt xa mức cập nhật dòng bền vững an toàn trên một nút PostgreSQL. Em sẽ chuyển lease TTL tần suất cao sang Redis trong RAM, còn PostgreSQL chỉ lưu lượt nhận việc và chốt kết quả bền vững."</li>
  <li><em>Câu đào sâu "vì sao" tiếp theo:</em> "Nếu Redis khởi động lại và mất sạch các khoá TTL trong RAM, hệ thống hồi phục thế nào mà không mất việc?" (Kiểm tư duy tách nguồn sự thật bền vững và cơ chế đăng ký lại êm ái.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Hô ngay "thêm Kafka và microservices!" mà chưa nhân một phép tính QPS ghi nào.</li>
  </ul>
</li>
<li><strong>Mức 1–2 năm kinh nghiệm (tiệm cận Mid-Level / SDE II) — "Lease 60 giây của Agent A hết hạn khi A treo 70 giây, Agent B nhận lại việc và làm xong, rồi A tỉnh dậy gửi kết quả lên. Vì sao chỉ kiểm <code>status == 'IN_PROGRESS'</code> vẫn hỏng, và em chặn tuyệt đối bằng cách nào?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Kiểm trạng thái trước khi ghi vẫn dính tranh chấp kiểm-rồi-ghi (check-then-act) hoặc vẫn cho phép A ghi đè trong lúc B đang giữ trạng thái <code>IN_PROGRESS</code>. Cấp một fencing token tăng đơn điệu mỗi lần giao lease mới và kiểm tra nguyên tử <code>token == current_fencing_token</code> ngay ở tầng lưu trữ khi commit sẽ chặn gọn mọi lượt ghi trễ của A."</li>
  <li><em>Câu đào sâu "vì sao" tiếp theo:</em> "Bước kiểm fencing token bắt buộc phải nằm ở đâu — trong worker agent, ở API gateway, hay trong tầng lưu trữ? Vì sao?" (Kiểm hiểu bản chất rằng chỉ tầng lưu trữ mới tuần tự hoá được lượt ghi cuối cùng.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Tin vào đồng hồ cục bộ của agent ("Agent A tự xem đã quá 60 giây chưa trước khi gửi") — sai hoàn toàn nếu cú treo xảy ra <em>sau</em> lúc kiểm và <em>trước</em> khi gói tin tới máy chủ.</li>
  </ul>
</li>
<li><strong>Mức 3+ năm kinh nghiệm — "Giờ các tác vụ gọi LLM bên ngoài chạy tới 180 giây và 250.000 agent trải khắp nhiều vùng địa lý. Em tiến hoá tầng truyền tải, phân mảnh và cô lập sự cố ra sao?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Ở 180 giây, HTTP đồng bộ sẽ đụng ngưỡng cắt proxy kiểu lỗi 524 ~100–125 giây của Cloudflare, nên phải chuyển sang giao việc bất đồng bộ kèm stream hoặc webhook có chữ ký xác thực. Ở đỉnh 100.000+ heartbeat ghi/giây, ta phân mảnh trạng thái lease theo <code>tenant_id</code>/<code>task_id</code> qua các cụm theo vùng kèm bộ quét phân vùng, tách cứng khoá/bucket giữa các môi trường và gắn cơ chế giảm áp khi agent kết nối lại đồng loạt."</li>
  <li><em>Câu đào sâu "vì sao" tiếp theo:</em> "Nếu cả một vùng bị rớt mạng và 100.000 agent cùng lúc đổ sang vùng còn sống thì chuyện gì xảy ra?" (Xoáy vào lùi dần có nhiễu ngẫu nhiên — jittered exponential backoff, kiểm soát nhập tải và giới hạn bán kính ảnh hưởng theo cell.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Coi đa vùng chỉ là "bật nhân bản CSDL hai chiều (active-active)" mà bỏ qua độ trễ xuyên vùng, chia đôi lease và bão kết nối lại.</li>
  </ul>
</li>
</ol>

<p>Học tiếp ngay sang <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-2-khung-45">Bài 4.2 (Khung 45 phút 7 bước chi tiết)</a> và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-3-de-mau">Bài 4.3 (Đề mẫu mức new grad)</a>, ôn lại bất kỳ khối xây dựng nào ở <a href="/courses/system-design">System Design thực chiến</a> hoặc <a href="/courses/system-design/learn?lessonSlug=sysd-0-9-bat-dau-hoc-xong">System Design — Bắt đầu tại đây (2/2)</a>, hoặc xem trước buổi mô phỏng 45 phút có phiếu chấm ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-2-mock-design">Bài 11.2</a> cùng lộ trình <a href="/roadmap/system-design">/roadmap/system-design</a> và <a href="/roadmap/backend">/roadmap/backend</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy mô phỏng quỹ giờ 45 phút: <code>.venv/bin/python chay/pvbt-4-1-neu-da-hoc-sysd/01-time-budget-simulator.py</code>. Thử đổi thời gian ước lượng trung bình (<code>est_m</code>) của Chiến lược B từ <code>3.0</code> lên <code>11.0</code>, chạy lại và quan sát tỉ lệ "Dat manh" tụt mạnh thế nào khi ước lượng bị kéo dài.</li>
<li>Chạy máy tính bẻ lái: <code>node chay/pvbt-4-1-neu-da-hoc-sysd/02-steering-pivot-estimator.mjs</code>. Tự thêm một kịch bản thứ 5 với <code>activeAgents: 5000</code> và <code>heartbeatIntervalSec: 10</code>, chạy lại rồi kiểm tra xem nó rơi vào tầng lưu trữ nào.</li>
<li>Chạy demo zombie agent &amp; fencing token: <code>.venv/bin/python chay/pvbt-4-1-neu-da-hoc-sysd/03-lease-fencing-demo.py</code>. Xác nhận dòng <code>OK 12/12</code> và <code>0</code> lần hỏng trên <code>FencedTaskStore</code>, sau đó đọc hàm <code>commit_result</code> và tự nói thành tiếng trong 30 giây vì sao điều kiện <code>token != t["fencing_token"] or t["status"] == "DONE"</code> chặn được cả lượt ghi cũ, token giả lẫn lượt gửi trùng.</li>
<li>Chạy <code>node chay/pvbt-4-1-neu-da-hoc-sysd/04-level-rubric-evaluator.mjs</code>, sửa bộ điểm 1..4 của hồ sơ thứ 4 ("Mau tu cham cua ban") theo đúng buổi trình bày kiến trúc gần nhất của bạn, và ghi ra đúng 1 trục yếu nhất cần nâng ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-2-khung-45">Bài 4.2</a>.</li>
</ol>
<p><strong>Đạt khi:</strong> cả bốn chương trình trong <code>chay/pvbt-4-1-neu-da-hoc-sysd/</code> chạy xanh toàn bộ assert (<code>OK 8/8</code> ở Demo 2, <code>OK 12/12</code> ở Demo 3 và <code>OK 6/6</code> ở Demo 4), bạn đã quan sát kết quả khi kéo dài <code>est_m</code> ở Demo 1, ghi lại được 1 trục yếu nhất từ Demo 4 và tự nói trôi chảy trong 30 giây câu hồi đáp 3 nhịp cho Bẻ lái 1.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Time triage (phân loại ưu tiên theo giờ)</span><span class="v">Chủ động gạt phần phụ ít rủi ro (đăng nhập, quản trị CRUD) khỏi khung 45 phút để bảo vệ 15–18 phút cho nút thắt cốt lõi.</span></div>
<div class="kv"><span class="k">Live steering (bẻ lái trực tiếp)</span><span class="v">Việc người phỏng vấn chuyển hướng giữa buổi (thu hẹp phạm vi, bơm tải, thả sự cố, chất vấn đánh đổi) để kiểm tư duy thật.</span></div>
<div class="kv"><span class="k">Decision-driving estimation (ước lượng ra quyết định)</span><span class="v">Chỉ tính đúng 2–3 con số bậc độ lớn đủ để quyết định đổi thành phần kiến trúc, không lập bảng tính dư thừa.</span></div>
<div class="kv"><span class="k">Fencing token (thẻ rào chắn tăng đơn điệu)</span><span class="v">Số nguyên tăng dần cấp kèm mỗi lượt lease mới và được tầng lưu trữ kiểm nguyên tử khi commit để chặn worker cũ ghi đè.</span></div>
<div class="kv"><span class="k">Zombie worker / Split-brain (worker sống dậy / chia đôi trạng thái)</span><span class="v">Worker bị treo quá hạn lease, việc đã được giao cho máy khác, nhưng nó tỉnh dậy muộn và cố ghi đè lên trạng thái chung.</span></div>
<div class="kv"><span class="k">NALSD (Non-Abstract Large System Design)</span><span class="v">Phương pháp thiết kế lặp có con số tài nguyên thật và kịch bản hỏng hóc trong sách SRE Workbook của Google.</span></div>
<div class="kv"><span class="k">Level calibration (chuẩn chấm theo cấp)</span><span class="v">Đánh giá cùng một đề thiết kế theo thang kỳ vọng khác nhau cho New Grad (Entry), Mid-Level (SDE II) và Senior+.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><a href="/courses/system-design">System Design thực chiến</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">IT Interview Prep 7.3</a> đã trang bị đủ các khối xây dựng — vòng phỏng vấn big tech thêm <strong>áp lực nén 45 phút</strong>, <strong>cú bẻ lái trực tiếp</strong> và <strong>chuẩn chấm theo cấp bậc</strong>.</li>
<li>Trong 40 phút làm việc thật, ôm đồm chi tiết kiểu sách giáo khoa ở đầu buổi sẽ bóp nghẹt phần đào sâu; kỷ luật <strong>phân loại ưu tiên theo giờ</strong> giúp giữ trọn 15–18 phút cho nút thắt và ca hỏng quan trọng nhất.</li>
<li>Xem các câu ngắt lời của người phỏng vấn như sự phối hợp: giữ đúng nhịp 3 bước <strong>Xác nhận → Tính lại chỗ gãy → Đổi thiết kế kèm cái giá</strong> thay vì đứng hình hay bảo thủ.</li>
<li>Để con số quyết định mọi lần đổi hộp — như trên hệ thống lease của TaskHub, <code>3,3 write/s</code> giữ nguyên trên một nút PostgreSQL, nhưng khi bị bẻ lên <code>20.300 write/s</code> thì chuyển sang Redis TTL kèm <strong>fencing token</strong> chặn tuyệt đối lỗi zombie agent.</li>
<li>Kỳ vọng nâng bậc rõ ràng theo cấp: New Grad cần mạch lạc, hỏi rõ và vững nền tảng; Mid-Level (SDE II) cần ứng biến bẻ lái mượt, đào sâu cơ chế hỏng phân tán và chủ động nêu đánh đổi; Senior+ mở rộng tới cô lập sự cố và vận hành toàn cục.</li>
<li>Tuyệt đối không học vẹt bộ đề rò rỉ hay dùng công cụ AI lén — một cú bẻ lái trực tiếp sẽ bóc trần việc đọc thuộc trong vài chục giây, còn thói quen tính số và kiểm ca hỏng mới đứng vững trong cả phòng phỏng vấn lẫn production.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — SDE II Interview Prep</span><span class="lc-sub">Tài liệu chính thức của Amazon mô tả kỳ vọng mức Mid-Level (SDE II) về thiết kế hệ thống, khả năng mở rộng, bảo trì và phân tích đánh đổi.</span></span>
</a>
<a class="link-card" href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Careers — SWE Onsite Prep</span><span class="lc-sub">Trang của Meta về buổi phỏng vấn kỹ sư phần mềm, có liên kết tới tài liệu hướng dẫn đầy đủ.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How we hire</span><span class="lc-sub">Trang chính thức giải thích phỏng vấn chuẩn hoá, phiếu đánh giá có bằng chứng và quy trình hội đồng tuyển dụng theo cấp bậc.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/non-abstract-design/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Non-Abstract Large System Design (NALSD)</span><span class="lc-sub">Chương sách chính thức miễn phí của Google SRE về thiết kế hệ thống lặp lại với con số tài nguyên thật và phân tích hỏng hóc.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">The System Design Primer (GitHub)</span><span class="lc-sub">Bộ tài liệu mã nguồn mở tổng hợp đánh đổi kiến trúc, con số độ trễ và các khối xây dựng cốt lõi để ôn trước buổi phỏng vấn.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem sự cố cơ sở dữ liệu 31/01/2017</span><span class="lc-sub">Báo cáo sự cố chính thức ngoài đời thật cho thấy vì sao người phỏng vấn xoáy vào độ trễ nhân bản, sao lưu và phục hồi thay vì chỉ vẽ luồng đẹp.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.2 — The 45-minute structure: requirements, estimates, API, data, high level, deep dive, trade-offs|||4.2 — Khung 45 phút: yêu cầu, ước lượng, API, dữ liệu, tổng thể, đào sâu, đánh đổi",
      slug: "pvbt-4-2-khung-45",
      type: "LESSON",
      isFreePreview: true,
      description: "Khung 7 bước trong 45 phút cho vòng System Design mức new grad và mid-level: phân bổ giờ có mốc chốt cứng, ước lượng có giả định nói rõ, chọn một nút thắt đào sâu và kết bằng rủi ro, đánh đổi và cải tiến.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.2 · The 45-Minute Playbook</span>
<h2>Run every 45-minute System Design round on a 7-stage clock — clear assumptions, one deep bottleneck, and an honest risk-and-trade-off close</h2>
<p class="lead">In <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-1-neu-da-hoc-sysd">Lesson 4.1</a> you saw why big-tech System Design rounds fail under time pressure and live steering. Now we turn that mindset into an exact, repeatable <strong>7-stage playbook</strong> for New Grad and Mid-Level loops: minute-by-minute checkpoints, estimation with spoken assumptions, a lean API and data model, a focused single deep dive, and a strong closing summary of risks, trade-offs, and next-step improvements.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<h3>1. From the 4-step junior frame to the 7-stage 45-minute structure</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">IT Interview Prep 7.3 — System design for juniors</a> and <a href="/courses/api-design/learn?lessonSlug=api-11-1-khung">API &amp; System Design 11.1 — Framework for API design interviews</a>: the 4-step junior sequence (requirements, rough estimates, high-level boxes, bottlenecks), the core web building blocks, walking through a URL shortener, and structuring an API-only interview. We do <strong>not</strong> repeat those basics here; instead, this lesson upgrades that 4-step habit into the full <strong>7-stage 45-minute playbook</strong> expected in regional and big-tech New Grad / Mid-Level rounds.</p></div>

<p><strong>Everyday analogy:</strong> the 4-step junior framework is like <strong>cooking a quick one-pot dinner at home</strong> — you buy ingredients, chop, cook, and serve without checking a stopwatch. The 7-stage 45-minute structure is like <strong>a timed MasterChef plating round</strong>: each station (prep, seasoning, sear, sauce, plating, final taste check) has a hard buzzer so you never spend 25 minutes chopping garnish and hand the judges a raw steak when the clock hits zero.</p>

<p>Why do big-tech and regional interviewers split the junior "High-Level Design" step into three distinct checkpoints (<strong>API</strong>, <strong>Data Model</strong>, <strong>High-Level Architecture</strong>) and split "Bottlenecks" into two distinct stages (<strong>One Deep Dive</strong> and <strong>Closing Risks, Trade-offs &amp; Improvements</strong>)? Because separating them exposes hidden mistakes early while they cost 30 seconds to fix, instead of discovering at minute 34 that your API cannot carry an idempotency key or your database schema cannot support the primary query:</p>

<table>
<thead>
<tr><th>Junior 4-Step Frame (<a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">7.3</a>)</th><th>45-Min New Grad / Mid 7-Stage Playbook</th><th>Clock Window</th><th>What the Upgrade Actually Checks</th></tr>
</thead>
<tbody>
<tr><td>1. Requirements</td><td><strong>Stage 1 — Requirements &amp; Scope</strong></td><td>Min 0–5 (5 min)</td><td>Not only what to build, but explicitly what is <em>out of scope</em> and which 2–3 non-functional constraints drive architecture.</td></tr>
<tr><td>2. Rough Estimates</td><td><strong>Stage 2 — Estimates with Stated Assumptions</strong></td><td>Min 5–9 (4 min)</td><td>Spoken assumptions, sensitivity awareness, and tying every number to a concrete architectural threshold.</td></tr>
<tr><td rowspan="3">3. High-Level Design (API + data + boxes combined)</td><td><strong>Stage 3 — Lean API Contract</strong></td><td>Min 9–14 (5 min)</td><td>Exact read/write payloads, batching, pagination, and idempotency/retry semantics before drawing boxes.</td></tr>
<tr><td><strong>Stage 4 — Data Model &amp; Storage Choice</strong></td><td>Min 14–19 (5 min)</td><td>Primary keys, partitioning keys, hot vs cold tiers, and proving the schema matches Stage 2 write/read ratios.</td></tr>
<tr><td><strong>Stage 5 — High-Level Architecture (HLD)</strong></td><td>Min 19–25 (6 min)</td><td>End-to-end write path and read path wired cleanly, finishing by minute 25 so the interviewer can steer.</td></tr>
<tr><td rowspan="2">4. Deep Dive &amp; Trade-offs (combined at the end)</td><td><strong>Stage 6 — ONE Focused Deep Dive</strong></td><td>Min 25–37 (12 min)</td><td>Going all the way down into <em>one</em> real bottleneck (queueing, deduplication, backpressure, consistency) instead of skimming five buzzwords.</td></tr>
<tr><td><strong>Stage 7 — Risks, Trade-offs &amp; Improvements</strong></td><td>Min 37–42 (5 min)</td><td>Proactively naming SPOFs, deployment/failure risks, security edges, explicit trade-offs, and next-milestone SLIs before 3 min of Q&amp;A.</td></tr>
</tbody>
</table>

<p><strong>Running case study for this entire lesson:</strong> to keep every stage concrete without repeating the URL shortener (<a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">7.3</a>), TaskHub task leases (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-1-neu-da-hoc-sysd">4.1</a>), or LabFlow room booking (saved for <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-3-de-mau">Lesson 4.3</a>), we walk all 7 stages on a fresh piece of the LabFlow capstone: <strong>LabFlow IoT Telemetry Ingestion &amp; Live Dashboard</strong> — collecting periodic temperature, humidity, and equipment-current readings from lab sensors across campuses, showing live room status, and triggering threshold alerts.</p>

<h3>2. Time allocation across 45 minutes: checkpoints and live recovery</h3>
<p>A 45-minute calendar slot is never 45 minutes of pure architecture: reserve <strong>3 minutes at the end (min 42–45)</strong> for your own questions to the interviewer, leaving <strong>42 working minutes</strong> across the 7 stages. Memorize just <strong>two hard alarm marks</strong> on your desk clock (or browser timer): <strong>Minute 25</strong> (High-Level Design MUST be complete) and <strong>Minute 37</strong> (stop the deep dive and move to Closing Risks &amp; Trade-offs).</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">S1 · Min 0–5</span><span class="lz-t">Requirements &amp; Scope</span><span class="lz-d">Lock 3 core flows, 3 non-functional goals, and explicitly cut out-of-scope features.</span></div>
<div class="lz-step"><span class="lz-k">S2 · Min 5–9</span><span class="lz-t">Stated Estimates</span><span class="lz-d">Speak assumptions aloud; compute avg/peak write QPS, bandwidth, and hot storage.</span></div>
<div class="lz-step"><span class="lz-k">S3 · Min 9–14</span><span class="lz-t">Lean API Contract</span><span class="lz-d">Write 2–3 core endpoints with payload shapes, batching, and idempotency keys.</span></div>
<div class="lz-step"><span class="lz-k">S4 · Min 14–19</span><span class="lz-t">Data &amp; Storage</span><span class="lz-d">Pick storage tiers (hot DB, cache, cold archive) and partition keys backed by S2 math.</span></div>
<div class="lz-step"><span class="lz-k">S5 · Min 19–25</span><span class="lz-t">High-Level Design</span><span class="lz-d">HARD CHECKPOINT (Min 25): trace write path and read path end-to-end, then pause for steering.</span></div>
<div class="lz-step"><span class="lz-k">S6 · Min 25–37</span><span class="lz-t">ONE Deep Dive</span><span class="lz-d">Propose 2–3 bottlenecks, pick ONE, and work through exact mechanics and edge failures.</span></div>
<div class="lz-step"><span class="lz-k">S7 · Min 37–42</span><span class="lz-t">Risks &amp; Trade-offs</span><span class="lz-d">HARD CHECKPOINT (Min 37): close with SPOFs, rollout/security risks, trade-offs, and SLIs.</span></div>
<div class="lz-step"><span class="lz-k">Q&amp;A · Min 42–45</span><span class="lz-t">Candidate Questions</span><span class="lz-d">Ask 1–2 thoughtful engineering questions about the interviewer's real system.</span></div>
</div>

<p>What if Stage 1 or Stage 2 takes 3 minutes longer than planned because the interviewer asks clarifying follow-ups? Do <strong>not</strong> steal those 3 minutes from Stage 6 (Deep Dive) or Stage 7 (Closing Risks). Trim Stage 3 (API) and Stage 4 (Data Model) by keeping only the core fields and moving secondary endpoints to a verbal summary. Run the pacing tracker and live recovery calculator below on Node.js (<code>node chay/pvbt-4-2-khung-45/01-stage-pacing-tracker.mjs</code>) to verify how mid-run cuts protect the second half of the interview:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-stage-pacing-tracker.mjs</span>
<span class="tok-comment">// 45-minute pacing tracker (7 stages + Q&amp;A) and mid-run overrun recovery planner.</span>
<span class="tok-comment">// Runs standalone on Node 22+ with zero external packages.</span>
<span class="tok-comment">// Usage: node chay/pvbt-4-2-khung-45/01-stage-pacing-tracker.mjs</span>

import assert from 'node:assert/strict';

const TOTAL_MINUTES = 45;

<span class="tok-comment">// Standard 7-stage plan (42 working minutes + 3 min closing Q&amp;A = 45 min)</span>
const STAGE_PLAN = [
  { id: 'S1', name: 'Yeu cau &amp; pham vi', targetMin: 5, minSafe: 3, maxSafe: 6 },
  { id: 'S2', name: 'Uoc luong co gia dinh', targetMin: 4, minSafe: 2, maxSafe: 5 },
  { id: 'S3', name: 'Hop dong API', targetMin: 5, minSafe: 3, maxSafe: 6 },
  { id: 'S4', name: 'Mo hinh du lieu', targetMin: 5, minSafe: 4, maxSafe: 6 },
  { id: 'S5', name: 'Thiet ke tong the (HLD)', targetMin: 6, minSafe: 5, maxSafe: 8 },
  { id: 'S6', name: 'Dao sau 1 nut that', targetMin: 12, minSafe: 10, maxSafe: 15 },
  { id: 'S7', name: 'Rui ro, danh doi &amp; cai tien', targetMin: 5, minSafe: 4, maxSafe: 6 },
  { id: 'QA', name: 'Hoi dap cuoi buoi', targetMin: 3, minSafe: 2, maxSafe: 4 },
];

function auditPacing(label, actualMinutesById) {
  let elapsedTarget = 0;
  let elapsedActual = 0;
  const checkpoints = [];

  for (const stage of STAGE_PLAN) {
    const actual = actualMinutesById[stage.id] ?? 0;
    elapsedTarget += stage.targetMin;
    elapsedActual += actual;
    const drift = elapsedActual - elapsedTarget;
    checkpoints.push({
      id: stage.id,
      name: stage.name,
      targetMin: stage.targetMin,
      actualMin: actual,
      targetMark: elapsedTarget,
      actualMark: elapsedActual,
      drift,
    });
  }

  const hldDoneMark = checkpoints.find((c) =&gt; c.id === 'S5').actualMark;
  const deepDiveMin = actualMinutesById.S6 ?? 0;
  const closingMin = actualMinutesById.S7 ?? 0;
  const totalUsed = elapsedActual;

  let verdict = 'DAT CHUAN (giu vung cua so dao sau va ket bai)';
  let recoveryAction = 'Giu nguyen nhip, chot rui ro o phut 37.';

  if (deepDiveMin &lt; 10) {
    verdict = 'NGUY HIEM (dao sau bi bop nghet duoi 10 phut)';
    recoveryAction = 'Cat bo CRUD/auth o S1-S3, dung uoc luong o 3 so chinh de S5 xong &lt;= phut 25.';
  } else if (closingMin &lt; 4) {
    verdict = 'THIEU KET (dut ganh o phut 42, khong kip noi rui ro &amp; danh doi)';
    recoveryAction = 'Dat bao thuc phut 37: dung dao sau ngay de danh tron 5 phut cho S7.';
  } else if (totalUsed &gt; TOTAL_MINUTES) {
    verdict = 'VUOT GIO (bi cat ngang truoc khi hoi dap)';
    recoveryAction = 'Rut 1-2 phut o S3/S4 bang cach chi ghi 2-3 endpoint va bang chinh.';
  }

  return { label, checkpoints, hldDoneMark, deepDiveMin, closingMin, totalUsed, verdict, recoveryAction };
}

function suggestMidRunRecovery(currentStageId, elapsedActualMin) {
  const idx = STAGE_PLAN.findIndex((s) =&gt; s.id === currentStageId);
  assert.ok(idx &gt;= 0, &#96;Stage khong hop le: &#36;{currentStageId}&#96;);
  const targetMark = STAGE_PLAN.slice(0, idx + 1).reduce((a, s) =&gt; a + s.targetMin, 0);
  const overrun = elapsedActualMin - targetMark;
  const remainingBudget = TOTAL_MINUTES - elapsedActualMin;
  const remainingStages = STAGE_PLAN.slice(idx + 1);
  const plannedRemaining = remainingStages.reduce((a, s) =&gt; a + s.targetMin, 0);

  if (overrun &lt;= 0) {
    return { overrun, remainingBudget, cuts: [], note: 'Dung tien do hoac som hon ke hoach.' };
  }

  <span class="tok-comment">// Trim S3, S4, S5 slack first to protect S6 (Deep Dive) and S7 (Closing Risks)</span>
  const cutPriority = ['S3', 'S4', 'S5', 'QA', 'S6'];
  let needToSave = overrun;
  const cuts = [];

  for (const id of cutPriority) {
    if (needToSave &lt;= 0) break;
    const st = remainingStages.find((s) =&gt; s.id === id);
    if (!st) continue;
    const slack = Math.max(0, st.targetMin - st.minSafe);
    const take = Math.min(slack, needToSave);
    if (take &gt; 0) {
      cuts.push({ id: st.id, from: st.targetMin, to: st.targetMin - take, saved: take });
      needToSave -= take;
    }
  }

  return {
    overrun,
    remainingBudget,
    plannedRemaining,
    unresolvedDeficit: needToSave,
    cuts,
    note: needToSave === 0
      ? 'Cuu duoc tien do ma khong pha vo nguong an toan cua dao sau (S6) va ket bai (S7).'
      : 'Lo gio qua sau: phai gop S3+S4 thanh ban phac nhanh de cuu S6 va S7.',
  };
}

<span class="tok-comment">// --- 1. Unit assertions ---</span>
const sumPlan = STAGE_PLAN.reduce((acc, s) =&gt; acc + s.targetMin, 0);
assert.equal(sumPlan, 45, 'Tong 7 buoc + Q&amp;A phai dung 45 phut');

const checkOk = auditPacing('Test Chuan', { S1: 5, S2: 4, S3: 5, S4: 5, S5: 6, S6: 12, S7: 5, QA: 3 });
assert.equal(checkOk.hldDoneMark, 25);
assert.equal(checkOk.totalUsed, 45);
assert.match(checkOk.verdict, /^DAT CHUAN/);

const checkNoClose = auditPacing('Test Khong Ket', { S1: 5, S2: 4, S3: 5, S4: 5, S5: 6, S6: 16, S7: 1, QA: 3 });
assert.match(checkNoClose.verdict, /^THIEU KET/);

const checkRecover = suggestMidRunRecovery('S2', 12); <span class="tok-comment">// 3 min late after S2 (target mark = 9)</span>
assert.equal(checkRecover.overrun, 3);
assert.equal(checkRecover.unresolvedDeficit, 0);

console.log('OK 6/6 (Node.js Demo 1 - kiem thu lich 45 phut va thuat toan cuu tre gio)');
console.log('');

<span class="tok-comment">// --- 2. Print standard 45-minute checkpoint map ---</span>
console.log('=== BAN DO MOC THOI GIAN CHUAN 45 PHUT (7 BUOC + Q&amp;A) ===');
let cursor = 0;
for (const s of STAGE_PLAN) {
  const start = cursor;
  cursor += s.targetMin;
  console.log(
    &#96;  &#36;{s.id.padEnd(3)} | Phut &#36;{String(start).padStart(2)} -&gt; &#36;{String(cursor).padStart(2)} &#96; +
    &#96;(&#36;{String(s.targetMin).padStart(2)}p, an toan &#36;{s.minSafe}-&#36;{s.maxSafe}p) | &#36;{s.name}&#96;
  );
}
console.log('');

<span class="tok-comment">// --- 3. Compare 3 realistic mock-interview runs ---</span>
const runs = [
  {
    label: 'Phien A - Om dom dau buoi (kieu viet tai lieu du an)',
    times: { S1: 8, S2: 7, S3: 8, S4: 7, S5: 8, S6: 5, S7: 1, QA: 1 },
  },
  {
    label: 'Phien B - Dung khung 7 buoc chuan (muc tieu New Grad / Mid)',
    times: { S1: 5, S2: 4, S3: 5, S4: 5, S5: 6, S6: 12, S7: 5, QA: 3 },
  },
  {
    label: 'Phien C - Lo 3 phut o S2 nhung chu dong cat gon S3+S4 de cuu S6+S7',
    times: { S1: 5, S2: 7, S3: 3, S4: 4, S5: 6, S6: 12, S7: 5, QA: 3 },
  },
];

console.log('=== SO SANH 3 PHIEN PHONG VAN THU 45 PHUT ===');
for (const r of runs) {
  const res = auditPacing(r.label, r.times);
  console.log(&#96;* &#36;{res.label}&#96;);
  console.log(
    &#96;  Xong HLD (S5): phut &#36;{res.hldDoneMark}/25 | Dao sau (S6): &#36;{res.deepDiveMin}p | &#96; +
    &#96;Ket rui ro (S7): &#36;{res.closingMin}p | Tong: &#36;{res.totalUsed}p&#96;
  );
  console.log(&#96;  Danh gia : &#36;{res.verdict}&#96;);
  console.log(&#96;  Hanh dong: &#36;{res.recoveryAction}&#96;);
  console.log('');
}

<span class="tok-comment">// --- 4. Mid-run recovery when S2 ends at minute 12 (+3 min drift) ---</span>
console.log('=== PHUONG AN CUU GIO KHI XONG S2 O PHUT 12 (TRE 3 PHUT SO VOI MOC 9) ===');
console.log(&#96;  Do tre: +&#36;{checkRecover.overrun} phut | Quy gio con lai: &#36;{checkRecover.remainingBudget} phut&#96;);
for (const c of checkRecover.cuts) {
  console.log(&#96;  - Rut gon &#36;{c.id}: &#36;{c.from}p -&gt; &#36;{c.to}p (tiet kiem &#36;{c.saved}p)&#96;);
}
console.log(&#96;  Ket luan: &#36;{checkRecover.note}&#96;);</code></pre>

<div class="out">OK 6/6 (Node.js Demo 1 - kiem thu lich 45 phut va thuat toan cuu tre gio)

=== BAN DO MOC THOI GIAN CHUAN 45 PHUT (7 BUOC + Q&amp;A) ===
  S1  | Phut  0 -&gt;  5 ( 5p, an toan 3-6p) | Yeu cau &amp; pham vi
  S2  | Phut  5 -&gt;  9 ( 4p, an toan 2-5p) | Uoc luong co gia dinh
  S3  | Phut  9 -&gt; 14 ( 5p, an toan 3-6p) | Hop dong API
  S4  | Phut 14 -&gt; 19 ( 5p, an toan 4-6p) | Mo hinh du lieu
  S5  | Phut 19 -&gt; 25 ( 6p, an toan 5-8p) | Thiet ke tong the (HLD)
  S6  | Phut 25 -&gt; 37 (12p, an toan 10-15p) | Dao sau 1 nut that
  S7  | Phut 37 -&gt; 42 ( 5p, an toan 4-6p) | Rui ro, danh doi &amp; cai tien
  QA  | Phut 42 -&gt; 45 ( 3p, an toan 2-4p) | Hoi dap cuoi buoi

=== SO SANH 3 PHIEN PHONG VAN THU 45 PHUT ===
* Phien A - Om dom dau buoi (kieu viet tai lieu du an)
  Xong HLD (S5): phut 38/25 | Dao sau (S6): 5p | Ket rui ro (S7): 1p | Tong: 45p
  Danh gia : NGUY HIEM (dao sau bi bop nghet duoi 10 phut)
  Hanh dong: Cat bo CRUD/auth o S1-S3, dung uoc luong o 3 so chinh de S5 xong &lt;= phut 25.

* Phien B - Dung khung 7 buoc chuan (muc tieu New Grad / Mid)
  Xong HLD (S5): phut 25/25 | Dao sau (S6): 12p | Ket rui ro (S7): 5p | Tong: 45p
  Danh gia : DAT CHUAN (giu vung cua so dao sau va ket bai)
  Hanh dong: Giu nguyen nhip, chot rui ro o phut 37.

* Phien C - Lo 3 phut o S2 nhung chu dong cat gon S3+S4 de cuu S6+S7
  Xong HLD (S5): phut 25/25 | Dao sau (S6): 12p | Ket rui ro (S7): 5p | Tong: 45p
  Danh gia : DAT CHUAN (giu vung cua so dao sau va ket bai)
  Hanh dong: Giu nguyen nhip, chot rui ro o phut 37.

=== PHUONG AN CUU GIO KHI XONG S2 O PHUT 12 (TRE 3 PHUT SO VOI MOC 9) ===
  Do tre: +3 phut | Quy gio con lai: 33 phut
  - Rut gon S3: 5p -&gt; 3p (tiet kiem 2p)
  - Rut gon S4: 5p -&gt; 4p (tiet kiem 1p)
  Ket luan: Cuu duoc tien do ma khong pha vo nguong an toan cua dao sau (S6) va ket bai (S7).</div>

<p>Notice the difference between Session A and Session C (verified on the authoring machine: macOS arm64, Node v26.8.1). Session A drifts by just 2–3 minutes in each early stage, which silently pushes HLD completion to minute 38 and crushes both the deep dive (5 min) and closing risks (1 min). Session C also slips by 3 minutes in Stage 2, yet explicitly compresses Stage 3 by 2 minutes and Stage 4 by 1 minute so HLD still closes right at minute 25 — preserving all 12 minutes of deep dive and 5 minutes of closing trade-offs.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — never glancing at the clock until the interviewer says "we have 5 minutes left."</strong> When that happens, you are mid-sentence on a database index and have zero minutes left to summarize bottlenecks, failure modes, or trade-offs. Keep a small visible timer beside your camera and announce your own transitions out loud: <em>"We are at minute 24 and our end-to-end flow is up — before I dive into burst buffering, is there another area you would prefer to explore?"</em></p></div>

<h3>3. Stages 1 &amp; 2 (Min 0–9): Requirements and estimates with stated assumptions</h3>
<h4>Stage 1 (Min 0–5): Lock requirements and say what is OUT of scope</h4>
<p>Spend 5 minutes turning a vague prompt ("Design LabFlow's IoT sensor telemetry system") into a written contract on the top-left corner of the whiteboard. Always write three short bullet lists (building on <a href="/courses/system-design/learn?lessonSlug=sysd-0-2-yeu-cau">System Design 0.2</a>):</p>
<ul>
<li><strong>Functional requirements (in scope — max 3):</strong> (1) Lab sensors push periodic readings (temperature, humidity, electrical current) reliably; (2) Staff and students view the <em>latest</em> room status plus a 24-hour trend chart; (3) System fires an alert when a reading crosses a safety threshold (e.g., lab overheating or power spike).</li>
<li><strong>Non-functional requirements (the architecture drivers):</strong> (1) Heavily <em>write-dominant</em> with synchronized 3× bursts when classes open or after a Wi-Fi reconnect; (2) Dashboard freshness within a few seconds; (3) No silent data loss on accepted batches, while duplicates from sensor retries must not distort charts.</li>
<li><strong>Explicitly out of scope (say aloud in 1 sentence):</strong> user login, room booking workflows (covered separately in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-3-de-mau">Lesson 4.3</a>), hardware firmware flashing, and billing dashboards.</li>
</ul>

<h4>Stage 2 (Min 5–9): Back-of-the-envelope estimates with explicit assumptions</h4>
<p><strong>Everyday analogy:</strong> estimating without stating your assumptions is like a contractor telling you <strong>"renovating your bedroom will cost 15 million VND"</strong> without saying whether that covers 12 m² or 40 m², ceramic tiles or marble. The instant you write the assumptions on the invoice ("assuming 30 m² and mid-range tiles → 15 million; if we switch to marble, it triples"), nobody fights your arithmetic — they simply confirm or adjust the input.</p>

<p>Follow the <strong>4-line spoken script</strong> for every number you compute in Stage 2:</p>
<ol>
<li><strong>State the assumption aloud:</strong> "Suppose LabFlow serves 50 campuses, 40 lab rooms per campus, 10 sensors per room — that gives <code>N = 20,000</code> active sensors reporting every <code>T = 5</code> seconds, with a <code>k<sub>peak</sub> = 3×</code> burst factor and <code>B = 200</code> bytes per reading."</li>
<li><strong>Calculate with clean round math:</strong>
  <ul>
  <li><em>Plain intuition:</em> total events per second equals total sensors divided by reporting interval; peak write rate multiplies average rate by the burst factor; hot storage multiplies daily event volume by event size and retention days.</li>
  <li><em>Formulas:</em> <code>QPS<sub>avg</sub> = N / T</code>, <code>QPS<sub>peak</sub> = QPS<sub>avg</sub> × k<sub>peak</sub></code>, <code>BW<sub>peak</sub> = QPS<sub>peak</sub> × B</code>, and <code>S<sub>hot</sub> = QPS<sub>avg</sub> × 86,400 × B × D<sub>hot</sub></code> (where <code>N</code> = sensor count, <code>T</code> = reporting interval in seconds, <code>k<sub>peak</sub></code> = burst multiplier, <code>B</code> = bytes per reading, <code>D<sub>hot</sub></code> = hot retention days, and <code>86,400</code> = seconds per day).</li>
  <li><em>Small hand calculation:</em> <code>QPS<sub>avg</sub> = 20,000 / 5 = 4,000 write/s</code> → <code>QPS<sub>peak</sub> = 4,000 × 3 = 12,000 write/s</code> → <code>BW<sub>peak</sub> = 12,000 × 200 B = 2.40 MB/s</code> → 1 day raw = <code>4,000 × 86,400 × 200 B = 69.12 GB/day</code> → 30 days hot = <code>69.12 × 30 = 2.07 TB</code> (before index/replica overhead). If we instead keep 7 days raw (<code>69.12 × 7 = 483.84 GB</code>) plus 30 days of 1-minute rollups at 120 B/row (<code>(20,000 / 60) × 86,400 × 120 B × 30 = 103.68 GB</code>), hot DB drops to <code>483.84 + 103.68 = 587.52 GB ≈ 587.5 GB</code>.</li>
  </ul>
</li>
<li><strong>Check sensitivity (what if one assumption flips?):</strong> "If this were a 1-campus pilot (400 sensors → 240 peak write/s, 41.5 GB hot), a single PostgreSQL node would easily suffice. At 12,000 peak write/s and 2.07 TB hot, single-row direct inserts will choke — and if we change <code>T</code> from 5 seconds to 1 second, hot storage jumps 5× to 10.37 TB."</li>
<li><strong>State the exact architectural impact:</strong> "Because bandwidth is tiny (<code>2.40 MB/s</code>) while write QPS is high (<code>12,000/s</code>) and 30-day raw storage hits <code>~2 TB</code>, our bottleneck is <strong>write amplification and table size</strong> — NOT network bandwidth. Therefore we will buffer and batch writes, partition PostgreSQL by day, serve live status from Redis, and keep only 7 days of raw data hot plus 30-day 1-minute rollups (shrinking hot DB to <code>587.5 GB</code>)."</li>
</ol>

<p>Verify every hand calculation and the 4-scenario sensitivity matrix with <code>numpy</code> (<code>.venv/bin/python chay/pvbt-4-2-khung-45/02-assumption-estimator.py</code>):</p>

<pre><code class="language-python"><span class="tok-comment"># 02-assumption-estimator.py</span>
<span class="tok-comment"># Stage 2 of the 45-min structure: back-of-the-envelope estimates with explicit assumptions</span>
<span class="tok-comment"># for LabFlow IoT Telemetry Ingestion &amp; Live Dashboard.</span>
<span class="tok-comment"># Run: .venv/bin/python chay/pvbt-4-2-khung-45/02-assumption-estimator.py</span>

import numpy as np

np.set_printoptions(precision=2, suppress=True)

SECONDS_PER_DAY = 86_400
BYTES_PER_MB = 1_000_000        <span class="tok-comment"># base-10 units for clean whiteboard arithmetic</span>
BYTES_PER_GB = 1_000_000_000
BYTES_PER_TB = 1_000_000_000_000

<span class="tok-comment"># --- Part A: Hand-verified baseline (50 campuses) ---</span>
<span class="tok-comment"># Explicit spoken assumptions:</span>
<span class="tok-comment">#   N_campuses = 50, rooms/campus = 40, sensors/room = 10 -&gt; N = 20,000 sensors</span>
<span class="tok-comment">#   Reporting interval: T = 5 seconds</span>
<span class="tok-comment">#   Burst factor: k_peak = 3 (morning start / Wi-Fi reconnect burst)</span>
<span class="tok-comment">#   Payload per reading: B = 200 bytes</span>
<span class="tok-comment">#   Hot retention: D_hot = 30 days</span>
n_sensors = 50 * 40 * 10
interval_sec = 5.0
peak_factor = 3.0
bytes_per_event = 200.0
hot_days = 30.0

qps_avg = n_sensors / interval_sec
qps_peak = qps_avg * peak_factor
ingress_mb_s = (qps_avg * bytes_per_event) / BYTES_PER_MB
ingress_peak_mb_s = (qps_peak * bytes_per_event) / BYTES_PER_MB
daily_gb = (qps_avg * SECONDS_PER_DAY * bytes_per_event) / BYTES_PER_GB
hot_30d_tb = (daily_gb * hot_days) / 1000.0

assert n_sensors == 20_000
assert abs(qps_avg - 4_000.0) &lt; 1e-9
assert abs(qps_peak - 12_000.0) &lt; 1e-9
assert abs(ingress_mb_s - 0.8) &lt; 1e-9
assert abs(daily_gb - 69.12) &lt; 1e-6
assert abs(hot_30d_tb - 2.0736) &lt; 1e-6

print("OK 6/6 (Python/numpy Demo 2 - khop tung con so tinh tay o Buoc 2)")
print()
print("=== PHAN A: TINH TAY KICH BAN CHUAN (50 TRUONG, 20.000 CAM BIEN, 5s/LAN) ===")
print(f"  Tong cam bien (N)      = 50 x 40 x 10 = {n_sensors:,}")
print(f"  Write QPS trung binh   = N / T = 20,000 / 5 = {qps_avg:,.0f} write/s")
print(f"  Write QPS dinh (3x)    = 4,000 x 3 = {qps_peak:,.0f} write/s")
print(f"  Bang thong vao TB/Dinh = {ingress_mb_s:.2f} MB/s (TB) | {ingress_peak_mb_s:.2f} MB/s (Dinh)")
print(f"  Luu tru 1 ngay (raw)   = 4,000 x 86,400 x 200 B = {daily_gb:.2f} GB/ngay")
print(f"  Luu tru nong 30 ngay   = {daily_gb:.2f} x 30 = {hot_30d_tb:.2f} TB (chua tinh index/replica)")
print()

<span class="tok-comment"># --- Part B: Vectorized sensitivity analysis with numpy ---</span>
<span class="tok-comment"># Columns: [N_sensors, interval_sec, peak_factor, bytes_per_event, hot_days]</span>
scenario_names = [
    "1. Thi diem 1 truong (400 cam bien, 5s)",
    "2. Muc tieu 50 truong (20k cam bien, 5s)",
    "3. Doi gia dinh: gui 1s/lan (20k, 1s)",
    "4. Toi uu rollup 1 phut (raw 7d + rollup 30d)",
]

params = np.array(
    [
        [400.0, 5.0, 3.0, 200.0, 30.0],
        [20_000.0, 5.0, 3.0, 200.0, 30.0],
        [20_000.0, 1.0, 3.0, 200.0, 30.0],
        [20_000.0, 5.0, 3.0, 200.0, 7.0],
    ]
)

N = params[:, 0]
T = params[:, 1]
K = params[:, 2]
B = params[:, 3]
D = params[:, 4]

vec_qps_avg = N / T
vec_qps_peak = vec_qps_avg * K
vec_bw_peak_mb_s = (vec_qps_peak * B) / BYTES_PER_MB
vec_hot_gb = (vec_qps_avg * SECONDS_PER_DAY * B * D) / BYTES_PER_GB

<span class="tok-comment"># Add 1-minute rollup table (30 days, 120 bytes/row) for Scenario 4</span>
rollup_30d_gb = ((20_000.0 / 60.0) * SECONDS_PER_DAY * 120.0 * 30.0) / BYTES_PER_GB
vec_hot_gb[3] += rollup_30d_gb


def pick_architecture(peak_qps, hot_gb):
    if peak_qps &lt;= 500 and hot_gb &lt;= 100:
        return "1 nut PostgreSQL la du (chua can queue/phan manh)"
    if peak_qps &lt;= 15_000 and hot_gb &lt;= 2_500:
        return "Queue + Batch Worker + PostgreSQL chia phan vung ngay + Redis latest"
    return "Cum Ingestion phan manh + Time-Series DB / Sharded DB + Cold R2"


print("=== PHAN B: MA TRAN DO NHAY GIA DINH (NUMPY VECTORIZED) ===")
print(f"{'Kich ban':&lt;42} | {'Peak QPS':&gt;10} | {'BW Dinh':&gt;9} | {'DB Nong':&gt;9} | Quyet dinh kien truc")
print("-" * 124)
for name, pq, bw, hgb in zip(scenario_names, vec_qps_peak, vec_bw_peak_mb_s, vec_hot_gb):
    arch = pick_architecture(pq, hgb)
    print(f"{name:&lt;42} | {pq:10,.0f} | {bw:6.2f} MB | {hgb:6.1f} GB | {arch}")

print()
print("=== BIEU DO CHU: DUNG LUONG DB NONG THEO GIA DINH (1 '#' ~ 250 GB) ===")
for name, hgb in zip(scenario_names, vec_hot_gb):
    bars = "#" * max(1, int(round(hgb / 250.0)))
    print(f"  {name:&lt;42} | {hgb:7.1f} GB | {bars}")</code></pre>

<div class="out">OK 6/6 (Python/numpy Demo 2 - khop tung con so tinh tay o Buoc 2)

=== PHAN A: TINH TAY KICH BAN CHUAN (50 TRUONG, 20.000 CAM BIEN, 5s/LAN) ===
  Tong cam bien (N)      = 50 x 40 x 10 = 20,000
  Write QPS trung binh   = N / T = 20,000 / 5 = 4,000 write/s
  Write QPS dinh (3x)    = 4,000 x 3 = 12,000 write/s
  Bang thong vao TB/Dinh = 0.80 MB/s (TB) | 2.40 MB/s (Dinh)
  Luu tru 1 ngay (raw)   = 4,000 x 86,400 x 200 B = 69.12 GB/ngay
  Luu tru nong 30 ngay   = 69.12 x 30 = 2.07 TB (chua tinh index/replica)

=== PHAN B: MA TRAN DO NHAY GIA DINH (NUMPY VECTORIZED) ===
Kich ban                                   |   Peak QPS |   BW Dinh |   DB Nong | Quyet dinh kien truc
----------------------------------------------------------------------------------------------------------------------------
1. Thi diem 1 truong (400 cam bien, 5s)    |        240 |   0.05 MB |   41.5 GB | 1 nut PostgreSQL la du (chua can queue/phan manh)
2. Muc tieu 50 truong (20k cam bien, 5s)   |     12,000 |   2.40 MB | 2073.6 GB | Queue + Batch Worker + PostgreSQL chia phan vung ngay + Redis latest
3. Doi gia dinh: gui 1s/lan (20k, 1s)      |     60,000 |  12.00 MB | 10368.0 GB | Cum Ingestion phan manh + Time-Series DB / Sharded DB + Cold R2
4. Toi uu rollup 1 phut (raw 7d + rollup 30d) |     12,000 |   2.40 MB |  587.5 GB | Queue + Batch Worker + PostgreSQL chia phan vung ngay + Redis latest

=== BIEU DO CHU: DUNG LUONG DB NONG THEO GIA DINH (1 '#' ~ 250 GB) ===
  1. Thi diem 1 truong (400 cam bien, 5s)    |    41.5 GB | #
  2. Muc tieu 50 truong (20k cam bien, 5s)   |  2073.6 GB | ########
  3. Doi gia dinh: gui 1s/lan (20k, 1s)      | 10368.0 GB | #########################################
  4. Toi uu rollup 1 phut (raw 7d + rollup 30d) |   587.5 GB | ##</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — doing silent mental math or inventing numbers without voicing assumptions.</strong> If you write "12,000 QPS" on the board without saying where it came from, the interviewer cannot tell whether you guessed or reasoned — and if you spend 8 minutes computing 5-year compressed backup sizes that never affect a single box, you burn the clock for zero signal. State the assumption in one sentence, compute in 30 seconds, and immediately point to the box that number justifies.</p></div>

<h3>4. Stages 3, 4 &amp; 5 (Min 9–25): Lean API, data model, and end-to-end high-level design</h3>
<h4>Stage 3 (Min 9–14): Write only the 2–3 core API contracts</h4>
<p>Skip CRUD boilerplate (creating campuses, editing room names, login). Write only the endpoints that carry the core traffic and failure semantics — notice how batching (<code>/batch</code>) and monotonic per-sensor sequence numbers (<code>seq</code>) already prepare for Stage 6 deduplication (illustrative contract for Stage 3 whiteboard — not executed as a server in this lesson):</p>

<pre><code class="language-text">1) Ingest sensor batch (called by campus edge gateway every 5s or on reconnect)
   POST /v1/telemetry/batch
   Headers: Authorization: Bearer &lt;scoped-gateway-token&gt;
            Idempotency-Key: &lt;gateway_id&gt;-&lt;batch_uuid&gt;
   Body:    { "campus_id": "HN-01",
              "readings": [
                { "sensor_id": "LAB04-TEMP-01", "room_id": "LAB-04",
                  "seq": 98412, "ts_ms": 1766900105000, "metric": "temp_c", "value": 24.6 }
              ] }
   202 Accepted: { "accepted": 100, "batch_id": "b_01J..." }
   429 Too Many Requests + Retry-After: 2   (triggered when ingestion buffer hits high-water mark)

2) Live room status card (read-light, sub-50ms target -&gt; served from Redis)
   GET /v1/rooms/:roomId/latest
   200 OK: { "room_id": "LAB-04", "updated_at": "...", "sensors": [ ... ] }

3) Historical chart (24h / 7d trend -&gt; served from daily-partitioned raw or 1-min rollup table)
   GET /v1/rooms/:roomId/telemetry?from=&lt;iso&gt;&amp;to=&lt;iso&gt;&amp;granularity=1m&amp;cursor=&lt;opaque&gt;
   200 OK: { "points": [ ... ], "next_cursor": "..." }</code></pre>

<h4>Stage 4 (Min 14–19): Match storage tiers and keys to Stage 2 numbers</h4>
<p>Every storage choice must tie directly back to a number you just calculated (review database trade-offs in <a href="/courses/system-design/learn?lessonSlug=sysd-3-1-csdl">System Design 3.1</a>):</p>

<table>
<thead>
<tr><th>Access Pattern</th><th>Chosen Store</th><th>Key / Partitioning</th><th>Why (Linked to Stage 2 Math)</th></tr>
</thead>
<tbody>
<tr><td>Raw sensor history (7 days hot)</td><td>PostgreSQL (daily range partitions)</td><td>PK <code>(sensor_id, seq, recorded_at)</code> partitioned by <code>recorded_at</code> day</td><td><code>69.12 GB/day</code> is painful to <code>DELETE</code> row-by-row (causes MVCC bloat); daily partitions let us <code>DROP TABLE</code> old days in milliseconds after archiving.</td></tr>
<tr><td>30-day dashboard charts</td><td>PostgreSQL 1-min rollup table</td><td><code>(room_id, metric, bucket_min)</code></td><td>Shrinks hot DB from <code>2,073.6 GB</code> to <code>587.5 GB</code> and avoids scanning millions of raw rows per chart load.</td></tr>
<tr><td>Live room status cards</td><td>Redis Hash / String</td><td><code>room:{room_id}:latest</code> (TTL 5 min)</td><td>Isolates live dashboard reads from write bursts so UI polling never contends with batch inserts.</td></tr>
<tr><td>1-year compliance archive</td><td>Object Storage (Cloudflare R2 / S3)</td><td><code>s3://telemetry/dt=YYYY-MM-DD/campus=.../part.jsonl.gz</code></td><td>Cheap durable cold storage off the primary database disk.</td></tr>
</tbody>
</table>

<p>Write one concise schema sketch showing the exact idempotency constraint and partitioning key (illustrative PostgreSQL DDL for Stage 4 whiteboard — not executed against a live DB here):</p>

<pre><code class="language-sql"><span class="tok-comment">-- Core time-partitioned telemetry table (illustrative Stage 4 whiteboard DDL)</span>
<span class="tok-keyword">CREATE TABLE</span> telemetry_raw (
  sensor_id   <span class="tok-keyword">TEXT NOT NULL</span>,
  room_id     <span class="tok-keyword">TEXT NOT NULL</span>,
  seq         <span class="tok-keyword">BIGINT NOT NULL</span>,
  recorded_at <span class="tok-keyword">TIMESTAMPTZ NOT NULL</span>,
  metric      <span class="tok-keyword">TEXT NOT NULL</span>,
  val         <span class="tok-keyword">DOUBLE PRECISION NOT NULL</span>,
  <span class="tok-keyword">PRIMARY KEY</span> (sensor_id, seq, recorded_at)  <span class="tok-comment">-- enables ON CONFLICT DO NOTHING dedup</span>
) <span class="tok-keyword">PARTITION BY RANGE</span> (recorded_at);

<span class="tok-comment">-- Supporting index for room time-range queries on each daily partition</span>
<span class="tok-keyword">CREATE INDEX</span> idx_telemetry_room_time <span class="tok-keyword">ON</span> telemetry_raw (room_id, recorded_at <span class="tok-keyword">DESC</span>);</code></pre>

<p><em>Why <code>recorded_at</code> is inside the primary key:</em> PostgreSQL requires any <code>PRIMARY KEY</code> or <code>UNIQUE</code> constraint on a partitioned table to include the partition key. Because <code>recorded_at</code> stores the sensor's original measurement timestamp (<code>ts_ms</code>) rather than server-arrival time, a retry crossing midnight (e.g., measured at 23:59:59 UTC and retried at 00:00:01 UTC) still routes to the exact same daily partition — so <code>ON CONFLICT (sensor_id, seq, recorded_at) DO NOTHING</code> still catches the duplicate cleanly.</p>

<h4>Stage 5 (Min 19–25): Wire the end-to-end High-Level Architecture — and pause at Minute 25</h4>
<p>Draw the cleanest possible boxes from client to storage and trace <strong>one write request</strong> and <strong>one read request</strong> aloud in under 6 minutes:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Edge · Sensors</span><span class="lz-v">Lab sensors push readings to a campus gateway, which groups up to 100 readings into one compressed HTTP batch with monotonic <code>seq</code> and local retry buffer.</span></div>
<div class="lz-layer"><span class="lz-k">Ingress · Gateway</span><span class="lz-v">Reverse proxy / API Gateway terminates TLS, authenticates per-gateway scoped tokens, enforces payload limits and per-campus rate limits.</span></div>
<div class="lz-layer"><span class="lz-k">Stateless Ingest API</span><span class="lz-v">Validates schema and timestamp skew (<code>±5 min</code>), checks queue high-water mark (returns <code>429 Retry-After</code> if saturated), enqueues batch, and returns <code>202 Accepted</code> immediately.</span></div>
<div class="lz-layer"><span class="lz-k">Buffer · Durable Queue</span><span class="lz-v">Message queue / log (e.g., Redis Streams or Kafka at higher scale) absorbs the <code>12,000 write/s</code> 3× burst so PostgreSQL receives steady, smooth load.</span></div>
<div class="lz-layer"><span class="lz-k">Workers · Fan-out</span><span class="lz-v"><strong>Batch DB Writer</strong> flushes 100–500 rows per transaction with <code>ON CONFLICT DO NOTHING</code> + updates Redis <code>room:{id}:latest</code>; <strong>Alert Evaluator</strong> checks safety thresholds; <strong>Rollup/Archiver</strong> writes 1-min aggregates and ships &gt;7-day partitions to R2/S3.</span></div>
<div class="lz-layer"><span class="lz-k">Read API · Dashboard</span><span class="lz-v"><code>GET /latest</code> hits Redis directly; <code>GET /telemetry</code> queries 1-min rollups or recent daily partitions without touching the write queue.</span></div>
</div>

<p><strong>The Minute-25 handoff line (memorize this):</strong> <em>"That completes the end-to-end write and read paths at minute 24. Before I go deeper, I see three interesting failure points: (1) absorbing 3× write bursts with backpressure and duplicate retries, (2) managing daily partition rollups and archive cutovers, and (3) scaling alert delivery during a campus power outage. I recommend diving into #1 first because write amplification is our primary risk — does that sound good, or would you prefer another area?"</em></p>

<h3>5. Stage 6 (Min 25–37): Picking ONE deep dive and going all the way down</h3>
<p><strong>Everyday analogy:</strong> a weak deep dive is like a doctor who spends 12 minutes <strong>lightly rubbing ice on ten tiny bruises</strong> while ignoring a blocked coronary artery. A Mid-Level deep dive is a <strong>surgeon opening the single blocked artery</strong>, clearing the clot, checking blood flow afterward, and verifying the stitches hold under pressure.</p>

<p>Use this <strong>3-question selection filter</strong> to pick the single highest-value deep dive when the interviewer says "you drive":</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Where does Stage 2 math break first?</div><div class="lz-nsub">In LabFlow Telemetry, bandwidth is tiny (<code>2.40 MB/s</code>), but <code>12,000 write/s</code> during a 3× burst breaks naive single-row PostgreSQL inserts immediately.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">What violates a core non-functional promise?</div><div class="lz-nsub">Sensors retry over flaky lab Wi-Fi; without idempotent deduplication, retries double-count spikes and trigger false safety alerts.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What separates a toy diagram from production?</div><div class="lz-nsub">Explicit backpressure (<code>429 Retry-After</code>) when the queue nears capacity — preventing an Out-Of-Memory (OOM) crash that drops <em>all</em> rooms instead of throttling cleanly.</div></div></div>
</div>

<h4>Executing the deep dive: Queue sizing math + runnable burst simulation</h4>
<p>First, show the interviewer you can size the buffer mathematically instead of guessing "a big queue":</p>
<ul>
<li><strong>Plain-language intuition:</strong> whenever events arrive faster than the worker drains them, the queue grows by the net excess rate every second. The highest pile-up occurs right at the end of the burst.</li>
<li><strong>Formula:</strong> <code>L<sub>max</sub> = max(0, (λ<sub>burst</sub> − μ<sub>drain</sub>) × t<sub>burst</sub>)</code>, where <code>λ<sub>burst</sub></code> is incoming burst rate (events/s), <code>μ<sub>drain</sub></code> is worker DB flush rate (events/s), and <code>t<sub>burst</sub></code> is burst duration (seconds).</li>
<li><strong>Small hand calculation (scaled 1:5 for fast local simulation):</strong> during a 5-second burst with <code>λ<sub>burst</sub> = 2,000 events/s</code> and batch-worker drain rate <code>μ<sub>drain</sub> = 1,400 rows/s</code>, the queue peaks at <code>L<sub>max</sub> = (2,000 − 1,400) × 5 = 3,000 events</code>. Once traffic drops back to <code>400 events/s</code>, net drain is <code>1,400 − 400 = 1,000 events/s</code>, so the backlog drains to <code>0</code> in <code>3,000 / 1,000 = 3</code> seconds!</li>
</ul>

<p>Now verify that exact equation and compare <strong>Naive Direct-Insert</strong> vs <strong>Buffered Batch + Idempotent Deduplication + Backpressure</strong> with real runnable Node.js code (<code>node chay/pvbt-4-2-khung-45/03-ingest-burst-deepdive.mjs</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-ingest-burst-deepdive.mjs</span>
<span class="tok-comment">// Stage 6 (Focused Deep Dive): LabFlow Telemetry burst absorption + duplicate retries.</span>
<span class="tok-comment">// Compares:</span>
<span class="tok-comment">//   1. Naive Direct-Insert API (single-row DB write, no dedup)</span>
<span class="tok-comment">//   2. Buffered Batch + Idempotent Dedup Worker + 429 Backpressure</span>
<span class="tok-comment">// Run: node chay/pvbt-4-2-khung-45/03-ingest-burst-deepdive.mjs</span>

import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

<span class="tok-comment">// Theoretical peak queue depth when arrival rate exceeds drain rate:</span>
<span class="tok-comment">//   L_max = max(0, (lambda_burst - mu_drain) * t_burst)</span>
function theoreticalPeakBacklog(lambdaBurst, muDrain, burstSec) {
  return Math.max(0, (lambdaBurst - muDrain) * burstSec);
}

<span class="tok-comment">// --- Design 1: Direct single-row insert (no buffer, no dedup) ---</span>
function simulateNaiveDirectInsert(events, dbSingleRowCapPerSec) {
  let accepted = 0;
  let dropped503 = 0;
  let storedRows = 0;
  let duplicateRowsStored = 0;
  const seenKeys = new Set();
  const perSecondCount = new Map();

  for (const ev of events) {
    const used = perSecondCount.get(ev.sec) ?? 0;
    if (used &gt;= dbSingleRowCapPerSec) {
      dropped503++;
      continue;
    }
    perSecondCount.set(ev.sec, used + 1);
    accepted++;
    storedRows++;
    const k = &#96;&#36;{ev.sensorId}:&#36;{ev.seq}&#96;;
    if (seenKeys.has(k)) {
      duplicateRowsStored++;
    } else {
      seenKeys.add(k);
    }
  }
  return { accepted, dropped503, storedRows, duplicateRowsStored };
}

<span class="tok-comment">// --- Design 2: Queue buffer + batch flush + (sensorId, seq) dedup + 429 backpressure ---</span>
function simulateBufferedBatchPipeline(events, opts) {
  const { maxQueueSize, batchSize, dbBatchRowsPerSec, totalSeconds } = opts;
  const eventsBySec = new Map();
  for (const ev of events) {
    if (!eventsBySec.has(ev.sec)) eventsBySec.set(ev.sec, []);
    eventsBySec.get(ev.sec).push(ev);
  }

  const queue = [];
  const dedupStore = new Set();
  let enqueued = 0;
  let rejected429 = 0;
  let dbBatchTxCount = 0;
  let uniqueRowsCommitted = 0;
  let duplicatesSkipped = 0;
  let maxQueueDepthEndOfSec = 0;

  for (let sec = 0; sec &lt; totalSeconds; sec++) {
    <span class="tok-comment">// 1. Admit incoming events with high-water-mark backpressure (429 Retry-After)</span>
    const incoming = eventsBySec.get(sec) ?? [];
    for (const ev of incoming) {
      if (queue.length &gt;= maxQueueSize) {
        rejected429++;
      } else {
        queue.push(ev);
        enqueued++;
      }
    }

    <span class="tok-comment">// 2. Drain queue in fixed-size batches within DB batch throughput budget</span>
    let budget = dbBatchRowsPerSec;
    while (queue.length &gt; 0 &amp;&amp; budget &gt; 0) {
      const take = Math.min(batchSize, queue.length, budget);
      const batch = queue.splice(0, take);
      budget -= take;
      dbBatchTxCount++;

      for (const item of batch) {
        const key = &#96;&#36;{item.sensorId}:&#36;{item.seq}&#96;;
        if (dedupStore.has(key)) {
          duplicatesSkipped++;
        } else {
          dedupStore.add(key);
          uniqueRowsCommitted++;
        }
      }
    }

    if (queue.length &gt; maxQueueDepthEndOfSec) maxQueueDepthEndOfSec = queue.length;
  }

  return {
    enqueued,
    rejected429,
    dbBatchTxCount,
    uniqueRowsCommitted,
    duplicatesSkipped,
    maxQueueDepth: maxQueueDepthEndOfSec,
    remainingInQueue: queue.length,
  };
}

<span class="tok-comment">// --- 1. Edge-case unit assertions ---</span>
assert.equal(theoreticalPeakBacklog(12000, 8000, 5), 20000);
assert.equal(theoreticalPeakBacklog(4000, 8000, 5), 0);

const dupOnly = [
  { sec: 0, sensorId: 'LAB01-S1', seq: 101 },
  { sec: 0, sensorId: 'LAB01-S1', seq: 101 },
  { sec: 1, sensorId: 'LAB01-S1', seq: 101 },
];
const naiveDup = simulateNaiveDirectInsert(dupOnly, 100);
const pipeDup = simulateBufferedBatchPipeline(dupOnly, {
  maxQueueSize: 100, batchSize: 10, dbBatchRowsPerSec: 100, totalSeconds: 3,
});
assert.equal(naiveDup.duplicateRowsStored, 2);
assert.equal(pipeDup.uniqueRowsCommitted, 1);
assert.equal(pipeDup.duplicatesSkipped, 2);

const floodEvents = Array.from({ length: 15 }, (_, i) =&gt; ({ sec: 0, sensorId: 'S', seq: i }));
const pipeFull = simulateBufferedBatchPipeline(floodEvents, {
  maxQueueSize: 10, batchSize: 5, dbBatchRowsPerSec: 5, totalSeconds: 1,
});
assert.equal(pipeFull.rejected429, 5);
assert.equal(pipeFull.enqueued, 10);

console.log('OK 7/7 (Node.js Demo 3 - kiem thu cong thuc ton dong, chong trung va backpressure 429)');
console.log('');

<span class="tok-comment">// --- 2. 10-second synthetic burst (5s burst at 2000/s + 5s normal at 400/s, 10% dup retries) ---</span>
const syntheticEvents = [];
let seqCounter = 1;
let lastRealEvent = null;
for (let sec = 0; sec &lt; 10; sec++) {
  const rate = sec &lt; 5 ? 2000 : 400;
  for (let i = 0; i &lt; rate; i++) {
    const isDup = (i % 10 === 9) &amp;&amp; lastRealEvent !== null;
    if (isDup) {
      syntheticEvents.push({ sec, sensorId: lastRealEvent.sensorId, seq: lastRealEvent.seq });
    } else {
      const ev = { sec, sensorId: &#96;LAB-&#36;{(i % 40) + 1}&#96;, seq: seqCounter++ };
      syntheticEvents.push(ev);
      lastRealEvent = ev;
    }
  }
}

const expectedPeakBacklog = theoreticalPeakBacklog(2000, 1400, 5);

const t0 = performance.now();
const resNaive = simulateNaiveDirectInsert(syntheticEvents, 800);
const resPipe = simulateBufferedBatchPipeline(syntheticEvents, {
  maxQueueSize: 5000,
  batchSize: 100,
  dbBatchRowsPerSec: 1400,
  totalSeconds: 10,
});
const elapsedMs = (performance.now() - t0).toFixed(2);

console.log(&#96;=== MO PHONG CON SOT TAI 10 GIAY (&#36;{syntheticEvents.length} su kien, 10% retry trung) ===&#96;);
console.log(&#96;  Cong thuc ly thuyet L_max = (2000 - 1400) x 5 = &#36;{expectedPeakBacklog} su kien trong hang doi&#96;);
console.log(&#96;  Thoi gian mo phong (1 lan chay tren may soan): &#36;{elapsedMs} ms&#96;);
console.log('');
console.log('1) Thiet ke 1 - Ghi thang tung ban ghi vao DB (tran 800 row/s):');
console.log(&#96;   Nhan thanh cong : &#36;{resNaive.accepted} | Bi rot 503     : &#36;{resNaive.dropped503}&#96;);
console.log(&#96;   Dong ghi DB     : &#36;{resNaive.storedRows} | Dong bi trung  : &#36;{resNaive.duplicateRowsStored}&#96;);
console.log('');
console.log('2) Thiet ke 2 - Queue + Batch 100 + Chong trung + Backpressure (tran batch 1.400 row/s):');
console.log(&#96;   Vao hang doi    : &#36;{resPipe.enqueued} | Bi chan 429    : &#36;{resPipe.rejected429}&#96;);
console.log(&#96;   Do sau hang doi : dinh &#36;{resPipe.maxQueueDepth} (khop ly thuyet &#36;{expectedPeakBacklog}) | Con ton sau 10s: &#36;{resPipe.remainingInQueue}&#96;);
console.log(&#96;   So giao dich DB : &#36;{resPipe.dbBatchTxCount} batch tx (giam ~100x so voi ghi le)&#96;);
console.log(&#96;   Dong duy nhat   : &#36;{resPipe.uniqueRowsCommitted} | Trung da loai  : &#36;{resPipe.duplicatesSkipped}&#96;);</code></pre>

<div class="out">OK 7/7 (Node.js Demo 3 - kiem thu cong thuc ton dong, chong trung va backpressure 429)

=== MO PHONG CON SOT TAI 10 GIAY (12000 su kien, 10% retry trung) ===
  Cong thuc ly thuyet L_max = (2000 - 1400) x 5 = 3000 su kien trong hang doi
  Thoi gian mo phong (1 lan chay tren may soan): 6.01 ms

1) Thiet ke 1 - Ghi thang tung ban ghi vao DB (tran 800 row/s):
   Nhan thanh cong : 6000 | Bi rot 503     : 6000
   Dong ghi DB     : 6000 | Dong bi trung  : 600

2) Thiet ke 2 - Queue + Batch 100 + Chong trung + Backpressure (tran batch 1.400 row/s):
   Vao hang doi    : 12000 | Bi chan 429    : 0
   Do sau hang doi : dinh 3000 (khop ly thuyet 3000) | Con ton sau 10s: 0
   So giao dich DB : 120 batch tx (giam ~100x so voi ghi le)
   Dong duy nhat   : 10800 | Trung da loai  : 1200</div>

<p>Read that comparison (single run on the authoring machine: macOS arm64, Node v26.8.1 — your machine's milliseconds will differ). Direct single-row inserts drop <strong>6,000 of 12,000 events</strong> with HTTP 503 and still pollute the database with <strong>600 duplicate rows</strong>. The buffered batch worker hits the exact theoretical queue peak of <strong>3,000 events</strong>, drains cleanly to <code>0</code> by second 10, cuts database transactions 100× compared to 12,000 single-row writes (down to <code>120</code> batch transactions), commits all <code>10,800</code> unique readings, and filters out all <code>1,200</code> duplicate retries.</p>

<h3>6. Stage 7 (Min 37–42): Closing strong with risks, trade-offs, and improvements</h3>
<p><strong>Everyday analogy:</strong> ending a System Design interview at minute 42 by saying "I guess that's all" is like a pilot finishing a flight plan without mentioning storm cells or fuel reserves. Stage 7 is your <strong>5-minute pre-flight safety briefing</strong>: you proactively name where the design can still fail, what trade-offs you accepted, and what you would build next if traffic grows 10×.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Move 1 · Min 37–38</span><span class="lz-t">Name SPOFs &amp; Limits</span><span class="lz-d">Point straight at the single PostgreSQL primary or queue broker and state its breaking point.</span></div>
<div class="lz-step"><span class="lz-k">Move 2 · Min 38–39</span><span class="lz-t">Rollout &amp; Failure Modes</span><span class="lz-d">Explain bad deploys, consumer lag, backup checks, and how alerts degrade safely.</span></div>
<div class="lz-step"><span class="lz-k">Move 3 · Min 39–41</span><span class="lz-t">Explicit Trade-offs</span><span class="lz-d">Name 3 decisions where you traded latency, freshness, or cost for stability.</span></div>
<div class="lz-step"><span class="lz-k">Move 4 · Min 41–42</span><span class="lz-t">Next-Scale &amp; SLIs</span><span class="lz-d">State 3 concrete metrics to monitor (p99 ingest, queue lag, drop rate) and the 10× upgrade path.</span></div>
</div>

<p>Put your <strong>trade-off table</strong> verbally (or in 4 quick rows on the board) so the interviewer sees deliberate engineering rather than dogma:</p>

<table>
<thead>
<tr><th>Design Choice</th><th>What We Gain</th><th>What We Pay (The Cost)</th><th>When We Would Flip</th></tr>
</thead>
<tbody>
<tr><td><strong>Async Queue + Batch 100</strong> instead of direct DB write</td><td>Absorbs 3× bursts, ~100× fewer DB commits, smooth disk I/O.</td><td>Adds 1–3 seconds of end-to-end dashboard delay and extra queue ops.</td><td>If a safety interlock requires synchronous sub-100ms write confirmation.</td></tr>
<tr><td><strong><code>202 Accepted</code> + Dedup</strong> instead of strict client-side exactly-once</td><td>Simple sensor firmware; retries over flaky Wi-Fi stay safe.</td><td>Requires maintaining unique key <code>(sensor_id, seq)</code> on hot partitions.</td><td>Never flip back to no-dedup; for huge scale, add a bounded Redis Bloom/set window.</td></tr>
<tr><td><strong>7-day raw + 30-day 1-min rollup</strong> vs 30-day raw</td><td>Cuts hot DB from <code>2,073.6 GB</code> to <code>587.5 GB</code> (3.5× smaller).</td><td>Charts older than 7 days lose 5-second spikes unless fetched from R2 cold archive.</td><td>If lab audits legally mandate instant 5-second query resolution for 90 days.</td></tr>
<tr><td><strong><code>429 Retry-After</code> Backpressure</strong> vs unbounded queue</td><td>Protects API &amp; queue RAM from OOM crashes; campus edge buffers locally.</td><td>Edge gateways must implement local disk/RAM ring-buffer + jittered retry.</td><td>If dumb sensors cannot retry, add an edge collector tier with durable local storage.</td></tr>
</tbody>
</table>

<h4>Real-world incidents &amp; attacker angle for Stage 7</h4>
<ul>
<li><strong>Why Stage 7 asks about rollout &amp; operational risks — sample incidents on <code>notes.example</code>:</strong> on <strong>23/01/2026</strong> and <strong>26/01/2026</strong>, two push-triggered CI deploys raced on <code>main</code>, leaving the database schema behind the new backend image (causing 500 errors) and killing the backend container with <code>Exited (137)</code> plus orphan containers — fixed by serializing deploys through a single manual script. On <strong>10/03/2026</strong>, building the backend with the wrong Dockerfile (Alpine/musl against a glibc Prisma engine) passed build, push, and container swap yet crash-looped the API into <strong>502 errors for ~7 minutes</strong> ("green build does not mean runnable image"), and earlier on <strong>22/01/2026</strong> a stale build missing <code>/api/v1/tags</code> returned 404 — leading to mandatory post-deploy smoke-tests. Mentioning <strong>schema-first migrations, serialized deploys, and smoke-test gates</strong> in Stage 7 immediately signals real production experience.</li>
<li><strong>Graceful degradation from sample operations:</strong> just as <code>notes.example</code>'s multi-provider LLM gateway falls back across providers and trips a circuit breaker (resting a failing 401/403 endpoint for 10 minutes with 30-second health probes), your Stage 7 telemetry close should explain what happens if Redis goes down (fall back to querying the latest daily partition with a short rate limit rather than crashing the whole dashboard).</li>
<li><strong>Verified recovery — GitLab.com (31/01/2017):</strong> in GitLab's official postmortem (10/02/2017), replication lag under heavy load combined with multiple silently broken backup paths turned an operator error into a prolonged outage and data loss. Never draw a "DB Replica / Backup" box in Stage 5 without noting in Stage 7 that backups must be restore-tested and lag must be alerted on.</li>
<li><strong>Attacker angle (telemetry poisoning &amp; ingestion DoS):</strong> a public <code>POST /v1/telemetry/batch</code> endpoint is a prime target. An attacker who steals one weak shared key can (1) flood forged batches to fill your queue and trigger <code>429</code> denial-of-service against legitimate labs, (2) send backdated timestamps (e.g., 2019) to crash partition routing or corrupt historical charts, or (3) push deeply nested multi-megabyte JSON payloads to exhaust Node.js JSON parsing CPU. <strong>Concrete defenses to state in Stage 7:</strong> scoped per-gateway auth tokens or mutual TLS (mTLS) so revoking one compromised box does not break other campuses, strict body-size limits (e.g., 128 KB) and schema validation at the ingress gateway, timestamp skew rejection (<code>±5 min</code>) with quarantine to a Dead-Letter Queue (DLQ), and per-gateway rate limits. And on interview integrity: never memorize leaked prompts or run hidden AI tools during live calls — use AI honestly <em>beforehand</em> to run timed mock rounds and challenge your assumptions.</li>
</ul>

<div class="callout warn">
<p><strong>What if… the interviewer says at minute 9: "Skip the API contract and jump straight to the data model"?</strong> Say <em>"Sounds great — I will just assume a batched POST ingest with a per-sensor sequence number for deduplication and two GET endpoints, and dive straight into tables and partitions."</em> You kept the critical assumption in 10 seconds and obeyed the steer smoothly.</p>
<p><strong>What if… at minute 20 you spot a 2× mistake in your Stage 2 math?</strong> Own it calmly in one sentence: <em>"Quick correction: 69 GB/day over 7 days is ~484 GB, not ~240 GB — it still stays comfortably under one daily-partitioned PostgreSQL cluster, so our architecture holds."</em> Self-correcting without panic is a strong signal.</p>
<p><strong>What if… HLD finishes at minute 30 and you only have 12 working minutes left?</strong> Never drop Stage 7 completely! Compress Stage 6 to <strong>8 focused minutes</strong> on the single biggest failure point, then still spend <strong>4 minutes (min 38–42)</strong> on SPOFs, trade-offs, and monitoring SLIs.</p>
<p><strong>What if… you list 3 deep-dive options at minute 25 and the interviewer replies "Up to you — you drive"?</strong> Do not hesitate for 20 seconds. Pick your #1 recommendation immediately: <em>"Great — I will start with burst buffering and idempotent deduplication because 12,000 peak writes/s is where a naive setup fails first."</em></p>
</div>

<h4>Score your own 45-minute mock across all 7 stages (Python + numpy)</h4>
<p>After every timed practice session, grade each stage from 1 to 4 using weighted signals (<code>.venv/bin/python chay/pvbt-4-2-khung-45/04-closing-readiness-scorer.py</code>). Note: these weights are a <em>synthetic self-coaching model</em> to show why skipping Stage 7 or under-investing in Stage 6 caps your signal — not any company's internal formula:</p>

<pre><code class="language-python"><span class="tok-comment"># 04-closing-readiness-scorer.py</span>
<span class="tok-comment"># Weighted 7-stage self-grading rubric for a 45-minute System Design mock (scale 1..4).</span>
<span class="tok-comment"># Uses numpy dot product + weakest-stage bottleneck check.</span>
<span class="tok-comment"># Note: Synthetic self-coaching rubric, NOT any company's internal scoring formula.</span>
<span class="tok-comment"># Run: .venv/bin/python chay/pvbt-4-2-khung-45/04-closing-readiness-scorer.py</span>

import numpy as np

np.set_printoptions(precision=2, suppress=True)

STAGE_LABELS = [
    "S1 Yeu cau &amp; pham vi",
    "S2 Uoc luong co gia dinh",
    "S3 Hop dong API",
    "S4 Mo hinh du lieu",
    "S5 Thiet ke tong the",
    "S6 Dao sau 1 nut that",
    "S7 Rui ro, danh doi &amp; cai tien",
]

<span class="tok-comment"># Weights sum to 1.00; Deep Dive (0.28) + Closing Risks/Trade-offs (0.16) = 44% of total signal</span>
WEIGHTS = np.array([0.12, 0.10, 0.10, 0.12, 0.12, 0.28, 0.16])
assert abs(float(np.sum(WEIGHTS)) - 1.0) &lt; 1e-9


def score_mock_run(name, scores_list):
    vec = np.array(scores_list, dtype=float)
    assert vec.shape == (7,), "Can dung 7 diem cho S1..S7"
    assert np.all((vec &gt;= 1.0) &amp; (vec &lt;= 4.0)), "Diem moi buoc nam trong 1..4"

    weighted = float(np.dot(vec, WEIGHTS))
    min_score = float(np.min(vec))
    weak_indices = np.where(vec == min_score)[0]
    weak_stages = [STAGE_LABELS[i] for i in weak_indices]

    if min_score &lt;= 1.0 or weighted &lt; 2.2:
        band = "Chua dat (co lo hong nghiem trong — can sua ngay khau yeu nhat)"
    elif weighted &gt;= 3.0 and vec[5] &gt;= 3.0 and vec[6] &gt;= 3.0 and min_score &gt;= 2.0:
        band = "Tin hieu Mid-Level / SDE II (tron 7 buoc, dao sau va ket rui ro ro)"
    else:
        band = "Tin hieu New Grad / Entry-Level (mach lac, can nang do sau S6 va ket S7)"

    return {
        "name": name,
        "weighted": weighted,
        "min_score": min_score,
        "weak_stages": weak_stages,
        "band": band,
    }


<span class="tok-comment"># --- 1. Unit assertions ---</span>
r_fail = score_mock_run("Test Fail", [3, 3, 3, 3, 3, 1, 1])
assert r_fail["band"].startswith("Chua dat")

r_ng = score_mock_run("Test NG", [3, 2, 2, 3, 3, 2, 2])
assert r_ng["band"].startswith("Tin hieu New Grad")

r_mid = score_mock_run("Test Mid", [3, 3, 3, 3, 3, 3, 3])
assert abs(r_mid["weighted"] - 3.0) &lt; 1e-9
assert r_mid["band"].startswith("Tin hieu Mid-Level")

<span class="tok-comment"># Hand check: [3, 3, 2, 3, 3, 3, 3] -&gt; 3 - 0.10*1 = 2.90</span>
r_hand = score_mock_run("Test Hand", [3, 3, 2, 3, 3, 3, 3])
assert abs(r_hand["weighted"] - 2.90) &lt; 1e-9

print("OK 6/6 (Python/numpy Demo 4 - kiem thu phieu tu cham 7 buoc co trong so)")
print()

<span class="tok-comment"># --- 2. Grade 3 sample mock runs + 1 editable learner template ---</span>
profiles = [
    (
        "Mau A - Thoi quen 4 buoc junior (bo API chi tiet, quen ket rui ro S7)",
        [3, 2, 1, 2, 3, 2, 1],
    ),
    (
        "Mau B - Ve du 6 buoc nhung chay lo gio, dut ganh o phut 42 (khong S7)",
        [3, 3, 3, 3, 3, 3, 1],
    ),
    (
        "Mau C - Tron 7 buoc (uoc luong ro gia dinh, dao sau batch/dedup, chot rui ro)",
        [3, 3, 3, 3, 3, 4, 3],
    ),
    (
        "Mau tu cham cua ban (sua 7 con so sau buoi mock 45 phut tiep theo)",
        [3, 2, 3, 3, 3, 2, 2],
    ),
]

print("=== PHIEU TU CHAM KHUNG 45 PHUT (7 BUOC, THANG 1..4, DU LIEU GIA DINH) ===")
for name, sc in profiles:
    res = score_mock_run(name, sc)
    print(f"* {res['name']}")
    print(f"  Diem 7 buoc    : {sc} -&gt; Diem co trong so = {res['weighted']:.2f}/4.00")
    print(f"  Khau yeu nhat  : {res['min_score']:.0f}/4 ({', '.join(res['weak_stages'])})")
    print(f"  Ket luan luyen : {res['band']}")
    print()</code></pre>

<div class="out">OK 6/6 (Python/numpy Demo 4 - kiem thu phieu tu cham 7 buoc co trong so)

=== PHIEU TU CHAM KHUNG 45 PHUT (7 BUOC, THANG 1..4, DU LIEU GIA DINH) ===
* Mau A - Thoi quen 4 buoc junior (bo API chi tiet, quen ket rui ro S7)
  Diem 7 buoc    : [3, 2, 1, 2, 3, 2, 1] -&gt; Diem co trong so = 1.98/4.00
  Khau yeu nhat  : 1/4 (S3 Hop dong API, S7 Rui ro, danh doi &amp; cai tien)
  Ket luan luyen : Chua dat (co lo hong nghiem trong — can sua ngay khau yeu nhat)

* Mau B - Ve du 6 buoc nhung chay lo gio, dut ganh o phut 42 (khong S7)
  Diem 7 buoc    : [3, 3, 3, 3, 3, 3, 1] -&gt; Diem co trong so = 2.68/4.00
  Khau yeu nhat  : 1/4 (S7 Rui ro, danh doi &amp; cai tien)
  Ket luan luyen : Chua dat (co lo hong nghiem trong — can sua ngay khau yeu nhat)

* Mau C - Tron 7 buoc (uoc luong ro gia dinh, dao sau batch/dedup, chot rui ro)
  Diem 7 buoc    : [3, 3, 3, 3, 3, 4, 3] -&gt; Diem co trong so = 3.28/4.00
  Khau yeu nhat  : 3/4 (S1 Yeu cau &amp; pham vi, S2 Uoc luong co gia dinh, S3 Hop dong API, S4 Mo hinh du lieu, S5 Thiet ke tong the, S7 Rui ro, danh doi &amp; cai tien)
  Ket luan luyen : Tin hieu Mid-Level / SDE II (tron 7 buoc, dao sau va ket rui ro ro)

* Mau tu cham cua ban (sua 7 con so sau buoi mock 45 phut tiep theo)
  Diem 7 buoc    : [3, 2, 3, 3, 3, 2, 2] -&gt; Diem co trong so = 2.46/4.00
  Khau yeu nhat  : 2/4 (S2 Uoc luong co gia dinh, S6 Dao sau 1 nut that, S7 Rui ro, danh doi &amp; cai tien)
  Ket luan luyen : Tin hieu New Grad / Entry-Level (mach lac, can nang do sau S6 va ket S7)</div>

<h3>How companies actually run this</h3>
<p>According to the official interview preparation pages from Amazon, Google, Meta, and Microsoft, interviewers grade a System Design round using standardized evidence written right after the call — never just a final screenshot of your diagram. What stands out in a written debrief packet is <strong>structured control of the clock</strong>: did the candidate clarify ambiguity before drawing, tie estimates to real assumptions, separate contracts from storage from architecture, go deep on the true bottleneck instead of rambling, and still leave 5 minutes to call out risks, failure modes, and monitoring? Even if you did not draw every peripheral microservice, a complete 7-stage arc with clear trade-offs reads far stronger to a hiring committee than a sprawling half-finished diagram cut off mid-sentence.</p>

<div class="note-ct"><strong>Sample-project tie-in (LabFlow &amp; <code>notes.example</code>):</strong> your capstone LabFlow IoT telemetry pipeline gives you concrete Stage 3–7 instincts (batched HTTP ingestion, Redis latest-state cache, PostgreSQL partitioning), while Minh's incidents on <code>notes.example</code> (23/01/2026 &amp; 26/01/2026 concurrent deploy races, 10/03/2026 glibc/musl 502 outage, 22/01/2026 404 smoke-test fix, and the LLM gateway circuit breaker) give you sample Stage 7 operational closing points that pure textbook candidates cannot fake.</div>

<h3>What interviewers will ask</h3>
<p>Here is how interviewers probe the 7-stage structure across four seniority levels:</p>

<ol>
<li><strong>Intern / OJT level — "You have 45 minutes to design LabFlow's sensor telemetry system. How do you split your time so you do not get stuck drawing tables?"</strong>
  <ul>
  <li><em>Short sample answer:</em> "I spend 5 minutes locking 3 core flows and cutting login/CRUD out of scope, 4 minutes on rough QPS and storage with stated assumptions, 10 minutes total on 2–3 core APIs and storage tables, 6 minutes wiring the high-level write and read paths by minute 25, then protect 12 minutes for one deep dive and 5 minutes to close with risks and trade-offs."</li>
  <li><em>Likely "why" follow-up:</em> "Why separate API and Data Model into their own checkpoints before drawing High-Level Design?" (Tests whether you see that bad payload shapes or missing idempotency keys break the boxes downstream.)</li>
  <li><em>Common mistake:</em> Spending 15 minutes detailing 12 database tables and user roles before drawing a single data flow arrow.</li>
  </ul>
</li>
<li><strong>Fresher / New Grad level — "In Stage 2 you estimated 12,000 peak writes/s and 2 TB hot storage. Which single assumption, if wrong by 5×, changes your architecture the most?"</strong>
  <ul>
  <li><em>Short sample answer:</em> "The reporting interval <code>T</code>. Dropping from 5 seconds to 1 second pushes peak writes to 60,000/s and 30-day raw storage to over 10 TB — crossing past a single PostgreSQL primary into a sharded time-series cluster plus stricter 7-day raw retention and 1-minute rollups."</li>
  <li><em>Likely "why" follow-up:</em> "And why did bandwidth (2.4 MB/s) NOT dictate your architecture here?" (Tests whether you distinguish network bottlenecks from database write-amplification / IOPS bottlenecks.)</li>
  <li><em>Common mistake:</em> Reciting QPS and storage numbers and then never mentioning them again when choosing databases or caches.</li>
  </ul>
</li>
<li><strong>1–2 years experience (Mid-Level / SDE II bar) — "At minute 25 you finished HLD and spotted three deep-dive areas: write bursts, dashboard fan-out, and cold archiving. Which ONE do you pick and how do you prove your buffer will not OOM?"</strong>
  <ul>
  <li><em>Short sample answer:</em> "I pick write bursts with idempotent deduplication because 12,000 peak writes/s is what breaks the primary DB first and flaky sensor retries corrupt metrics. I size the queue from <code>L<sub>max</sub> = (λ<sub>burst</sub> − μ<sub>drain</sub>) × t<sub>burst</sub></code>, flush in 100-row batches with <code>ON CONFLICT DO NOTHING</code> on <code>(sensor_id, seq, recorded_at)</code>, and enforce a high-water mark returning <code>429 Retry-After</code> so the API never OOMs."</li>
  <li><em>Likely "why" follow-up:</em> "What happens if the burst lasts 10 minutes instead of 5 seconds and the high-water mark stays full?" (Probes edge local buffering, priority shedding of non-critical metrics, and worker autoscaling.)</li>
  <li><em>Common mistake:</em> Saying "add Kafka so it scales infinitely" without sizing lag, batch commits, deduplication keys, or backpressure.</li>
  </ul>
</li>
<li><strong>3+ years experience — "We are at minute 37. Close your design: what are the top failure modes in production, what trade-offs did you accept, and what metrics wake up on-call?"</strong>
  <ul>
  <li><em>Short sample answer:</em> "Top risks: (1) single PostgreSQL primary SPOF and replication lag during failover; (2) bad schema or container rollout breaking ingestion — mitigated via expand-contract migrations, serialized deploys, and post-deploy smoke-tests; (3) compromised gateway key flooding fake telemetry — mitigated via per-gateway scoped tokens, body/skew checks, and DLQ quarantine. Key trade-offs: 1–3s async delay for 100× fewer DB transactions, and 7-day raw + 30-day rollups for 3.5× smaller hot DB. On-call SLIs: ingest p99, queue consumer lag age, 429/5xx ratio, and partition-drop/archive job success."</li>
  <li><em>Likely "why" follow-up:</em> "How do you verify your cold archive and DB backups actually restore before an outage hits?" (Connects directly to GitLab's 2017 postmortem lesson: automated scheduled restore drills.)</li>
  <li><em>Common mistake:</em> Stopping at "I would add Prometheus and Grafana" without naming concrete SLIs, failure modes, or trade-offs.</li>
  </ul>
</li>
</ol>

<p>Now put this 7-stage playbook to work on three full new-grad/mid problems in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-3-de-mau">Lesson 4.3 (Rate Limiter, Notification Service, LabFlow Room Booking)</a>, continue to Object-Oriented / Low-Level Design in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-4-object-design">Lesson 4.4</a>, explore deep SRE capacity sizing in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-3-nalsd">Lesson 5.3 (NALSD)</a>, or preview a full scored 45-minute mock in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-2-mock-design">Lesson 11.2</a> alongside <a href="/roadmap/system-design">/roadmap/system-design</a> and <a href="/roadmap/backend">/roadmap/backend</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/pvbt-4-2-khung-45/01-stage-pacing-tracker.mjs</code>. Then edit the call to <code>suggestMidRunRecovery('S2', 12)</code> to test finishing Stage 3 at minute <code>18</code> (<code>suggestMidRunRecovery('S3', 18)</code>) and inspect which stages must be trimmed to keep Stage 6 and Stage 7 alive.</li>
<li>Run <code>.venv/bin/python chay/pvbt-4-2-khung-45/02-assumption-estimator.py</code>. Add a 5th label to <code>scenario_names</code> and a matching 5th row to <code>params</code> for a mid-sized rollout (10 campuses = <code>4000.0</code> sensors, <code>5.0</code>s interval, <code>3.0</code> peak, <code>200.0</code> bytes, <code>30.0</code> days) and verify which architecture bucket it lands in.</li>
<li>Run <code>node chay/pvbt-4-2-khung-45/03-ingest-burst-deepdive.mjs</code>. Lower <code>maxQueueSize</code> from <code>5000</code> to <code>2000</code> and re-run to watch <code>rejected429</code> activate cleanly instead of letting the queue grow past <code>2000</code>.</li>
<li>Run <code>.venv/bin/python chay/pvbt-4-2-khung-45/04-closing-readiness-scorer.py</code>. Set a real 45-minute timer, talk through all 7 stages for a feature from your own project, update the 7 numbers in the 4th profile (<code>Mau tu cham cua ban</code>), and identify your single lowest-scoring stage to drill in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-3-de-mau">Lesson 4.3</a>.</li>
</ol>
<p><strong>Done when:</strong> all four scripts in <code>chay/pvbt-4-2-khung-45/</code> pass their assertions (<code>OK 6/6</code> and <code>OK 7/7</code>), you have verified <code>rejected429 &gt; 0</code> when lowering <code>maxQueueSize</code> to <code>2000</code> in Demo 3, and you have recorded your own 7-stage score plus weakest stage from Demo 4.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">7-Stage 45-Min Playbook</span><span class="v">Structured interview flow: Requirements, Estimates, API, Data Model, High-Level Design, One Deep Dive, and Closing Risks &amp; Trade-offs.</span></div>
<div class="kv"><span class="k">Explicit-Assumption Estimation</span><span class="v">Stating every input assumption aloud before calculating QPS/storage so architectural boundaries stay transparent and easy to pivot.</span></div>
<div class="kv"><span class="k">Hard Checkpoint (Min 25 / Min 37)</span><span class="v">Two fixed clock marks: finish High-Level Design by minute 25 and switch to Closing Risks &amp; Trade-offs by minute 37.</span></div>
<div class="kv"><span class="k">Backpressure (429 Retry-After)</span><span class="v">Refusing new writes cleanly at a queue high-water mark so the ingestion tier never OOMs during prolonged bursts.</span></div>
<div class="kv"><span class="k">Idempotent Deduplication</span><span class="v">Using a stable key like <code>(sensor_id, seq)</code> with <code>ON CONFLICT DO NOTHING</code> so sensor retries never double-store data.</span></div>
<div class="kv"><span class="k">Time Partitioning &amp; Rollup</span><span class="v">Splitting raw time-series tables by day for instant drops while storing 1-minute aggregates to shrink hot DB size.</span></div>
<div class="kv"><span class="k">Dead-Letter Queue (DLQ)</span><span class="v">Quarantine queue for malformed, out-of-window, or poison payloads so bad data never stalls healthy consumers.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The 7-stage 45-minute structure upgrades the 4-step junior habit by giving <strong>API</strong>, <strong>Data Model</strong>, <strong>One Focused Deep Dive</strong>, and <strong>Closing Risks &amp; Trade-offs</strong> their own protected windows.</li>
<li>Guard two hard clock alarms: <strong>Minute 25</strong> (High-Level Design done) and <strong>Minute 37</strong> (stop deep dive and close with risks) — if an early stage slips, trim S3/S4 slack rather than starving S6 or S7.</li>
<li>Every Stage 2 estimate follows four spoken beats: <strong>state assumption → compute simply → check sensitivity → state architectural impact</strong>, so your numbers directly justify your boxes.</li>
<li>Do not skim five shallow topics in Stage 6: use the 3-criterion filter to pick <strong>one real bottleneck</strong> and prove it with sizing math (<code>L<sub>max</sub></code>), batching, idempotent deduplication, and <code>429</code> backpressure.</li>
<li>Reserve Stage 7 (min 37–42) to close like a production engineer: call out SPOFs, rollout/migration risks, security/attacker edges, explicit trade-offs, and on-call SLIs.</li>
<li>Practice the full 45-minute arc aloud with a real timer and score all 7 stages honestly so your weakest stage gets fixed before your first big-tech loop.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — SDE II Interview Prep</span><span class="lc-sub">Official guidance on how Amazon evaluates system architecture, scalability, maintainability, and engineering trade-offs in mid-level loops.</span></span>
</a>
<a class="link-card" href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Careers — SWE Onsite Prep</span><span class="lc-sub">Meta's page about its software engineer onsite, with a link to the full interview guide.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/non-abstract-design/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Non-Abstract Large System Design (NALSD)</span><span class="lc-sub">Free official SRE chapter showing how explicit assumptions, back-of-the-envelope capacity math, and failure modes drive real designs.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Reference for declarative range partitioning, <code>ON CONFLICT DO NOTHING</code> idempotency, and indexing strategies used in Stages 4 and 6.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">The System Design Primer (GitHub)</span><span class="lc-sub">Open-source reference of trade-offs, back-of-the-envelope latency numbers, and classic architecture patterns for timed interview drills.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem of Database Outage of January 31, 2017</span><span class="lc-sub">Official real-world postmortem illustrating why Stage 7 must explicitly cover replication lag, backup verification, and recovery drills.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.2 · Khung 45 phút thực chiến</span>
<h2>Đi trọn vòng System Design 45 phút theo đồng hồ 7 bước — giả định nói rõ, đào sâu đúng một nút thắt và kết bằng rủi ro, đánh đổi</h2>
<p class="lead">Ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-1-neu-da-hoc-sysd">Bài 4.1</a> bạn đã thấy vì sao vòng System Design (thiết kế hệ thống) của big tech dễ gãy dưới áp lực thời gian và cú bẻ lái trực tiếp. Bài này biến tư duy đó thành <strong>khung 7 bước chính xác từng phút</strong> cho mức new grad (sinh viên mới ra trường) và mid-level (kỹ sư trung cấp, khoảng 1–3 năm kinh nghiệm): phân bổ giờ có mốc chốt cứng, ước lượng có giả định nói rõ thành tiếng, API và dữ liệu gọn sắc, chọn đúng một nút thắt để đào sâu, và khép lại ấn tượng bằng rủi ro, đánh đổi và cải tiến.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<h3>1. Từ khung 4 bước mức junior lên khung 7 bước trong 45 phút</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">IT Interview Prep 7.3 — System design cho junior</a> và <a href="/courses/api-design/learn?lessonSlug=api-11-1-khung">API &amp; System Design 11.1 — Khung trả lời câu hỏi phỏng vấn thiết kế API</a>: khung 4 bước nền tảng (yêu cầu, ước lượng thô, thiết kế tổng thể, đi sâu nút thắt), bảy khối xây dựng web cốt lõi, ví dụ dịch vụ rút gọn link và khung riêng cho vòng thiết kế API. Bài này <strong>không</strong> giảng lại phần nền đó mà nâng cấp thẳng lên <strong>bản 7 bước 45 phút</strong> cho vòng new grad và mid-level ở Shopee, Grab và big tech.</p></div>

<p><strong>Liên tưởng đời thường:</strong> khung 4 bước mức junior giống như <strong>nấu một nồi mì ở nhà</strong> — bạn chuẩn bị nguyên liệu, đun nước, bỏ mì, múc ra tô mà không cần bấm giờ. Khung 7 bước trong 45 phút giống như <strong>một vòng thi nấu ăn bấm giờ kiểu MasterChef</strong>: mỗi công đoạn (sơ chế, ướp, áp chảo, nước sốt, bày đĩa, nếm kiểm tra cuối) đều có chuông báo cứng, để bạn không bao giờ mải tỉa rau trang trí 25 phút rồi hết giờ vẫn bưng ra đĩa thịt sống.</p>

<p>Vì sao phỏng vấn viên big tech và công ty sản phẩm khu vực tách bước "Thiết kế tổng thể" của junior thành ba điểm chốt riêng (<strong>Hợp đồng API</strong>, <strong>Mô hình dữ liệu</strong>, <strong>Kiến trúc tổng thể — High-Level Design / HLD</strong>) và tách "Đi sâu" thành hai bước riêng (<strong>Đào sâu đúng MỘT nút thắt</strong> và <strong>Kết bằng rủi ro, đánh đổi &amp; cải tiến</strong>)? Vì tách rạch ròi giúp bạn bắt lỗi cấu trúc từ phút 12 lúc chỉ tốn 30 giây sửa, thay vì tới phút 34 mới phát hiện API không có khoá chống trùng (idempotency key) hoặc bảng dữ liệu không chạy được truy vấn chính:</p>

<table>
<thead>
<tr><th>Khung 4 bước Junior (<a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">7.3</a>)</th><th>Khung 7 bước 45 phút (New Grad / Mid)</th><th>Cửa sổ thời gian</th><th>Bản nâng cấp này thật sự kiểm gì?</th></tr>
</thead>
<tbody>
<tr><td>1. Yêu cầu</td><td><strong>Bước 1 — Yêu cầu &amp; phạm vi</strong></td><td>Phút 0–5 (5p)</td><td>Không chỉ nêu cần làm gì, mà chốt thẳng thứ gì <em>nằm ngoài phạm vi</em> và 2–3 ràng buộc phi chức năng kéo kiến trúc.</td></tr>
<tr><td>2. Ước lượng thô</td><td><strong>Bước 2 — Ước lượng có giả định nói rõ</strong></td><td>Phút 5–9 (4p)</td><td>Nói rõ giả định đầu vào, kiểm độ nhạy khi 1 giả định đổi, và gắn mỗi con số với đúng một ngưỡng kiến trúc.</td></tr>
<tr><td rowspan="3">3. Thiết kế tổng thể (gộp API + dữ liệu + hộp)</td><td><strong>Bước 3 — Hợp đồng API gọn</strong></td><td>Phút 9–14 (5p)</td><td>Hình dạng payload (nội dung dữ liệu gửi/nhận) đọc/ghi, gom lô (batching), phân trang và ngữ nghĩa chống trùng/thử lại trước khi vẽ hộp.</td></tr>
<tr><td><strong>Bước 4 — Mô hình dữ liệu &amp; chọn tầng lưu trữ</strong></td><td>Phút 14–19 (5p)</td><td>Khoá chính, khoá phân vùng (partition key), tầng nóng/lạnh và chứng minh lược đồ khớp tỉ lệ đọc/ghi ở Bước 2.</td></tr>
<tr><td><strong>Bước 5 — Kiến trúc tổng thể (HLD)</strong></td><td>Phút 19–25 (6p)</td><td>Nối thông suốt luồng ghi và luồng đọc từ đầu tới cuối, chốt xong đúng phút 25 để mời người phỏng vấn bẻ lái.</td></tr>
<tr><td rowspan="2">4. Đi sâu &amp; đánh đổi (gộp chung cuối buổi)</td><td><strong>Bước 6 — Đào sâu đúng MỘT nút thắt</strong></td><td>Phút 25–37 (12p)</td><td>Đi tới tận cơ chế bên trong của <em>một</em> chỗ gãy thật (hàng đợi, chống trùng, áp lực ngược — backpressure) thay vì lướt nông năm từ khoá.</td></tr>
<tr><td><strong>Bước 7 — Rủi ro, đánh đổi &amp; cải tiến</strong></td><td>Phút 37–42 (5p)</td><td>Chủ động gọi tên điểm hỏng duy nhất (SPOF), rủi ro deploy/sự cố, góc bảo mật, đánh đổi rõ ràng và chỉ số đo chất lượng dịch vụ (SLI — Service Level Indicator) trước 3 phút Q&amp;A (hỏi đáp cuối buổi).</td></tr>
</tbody>
</table>

<p><strong>Ví dụ xuyên suốt toàn bài:</strong> để không trùng lặp với dịch vụ rút gọn link (<a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">7.3</a>), cơ chế lease tác vụ TaskHub (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-1-neu-da-hoc-sysd">4.1</a>) hay bài đặt phòng LabFlow (dành riêng cho <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-3-de-mau">Bài 4.3</a>), ta đi trọn cả 7 bước trên một mảnh khác của đồ án LabFlow<strong></strong>: <strong>Hệ thống thu nhận dữ liệu cảm biến IoT &amp; bảng theo dõi thời gian thực (LabFlow IoT Telemetry Ingestion &amp; Live Dashboard)</strong> — thu dữ liệu nhiệt độ, độ ẩm, dòng điện từ cảm biến phòng lab ở nhiều cơ sở, hiển thị trạng thái phòng mới nhất và bắn cảnh báo vượt ngưỡng an toàn.</p>

<h3>2. Phân bổ giờ trong 45 phút: các mốc chốt cứng và cách cứu khi trễ nhịp</h3>
<p>Một lịch hẹn 45 phút không bao giờ có đủ 45 phút để vẽ: hãy luôn chừa <strong>3 phút cuối (phút 42–45)</strong> cho phần bạn đặt câu hỏi ngược lại cho người phỏng vấn, còn lại đúng <strong>42 phút làm việc</strong> chia cho 7 bước. Bạn chỉ cần thuộc lòng đúng <strong>hai mốc báo thức cứng</strong> trên đồng hồ để cạnh màn hình: <strong>Phút 25</strong> (Kiến trúc tổng thể HLD BẮT BUỘC phải xong) và <strong>Phút 37</strong> (dừng đào sâu để chuyển sang Bước 7 Kết bằng rủi ro &amp; đánh đổi).</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">S1 · Phút 0–5</span><span class="lz-t">Yêu cầu &amp; phạm vi</span><span class="lz-d">Khoá 3 luồng cốt lõi, 3 mục tiêu phi chức năng và cắt thẳng phần ngoài phạm vi.</span></div>
<div class="lz-step"><span class="lz-k">S2 · Phút 5–9</span><span class="lz-t">Ước lượng rõ giả định</span><span class="lz-d">Nói thành tiếng mọi giả định; tính QPS (Queries Per Second — số yêu cầu/giây) ghi trung bình/đỉnh, băng thông và đĩa nóng.</span></div>
<div class="lz-step"><span class="lz-k">S3 · Phút 9–14</span><span class="lz-t">Hợp đồng API gọn</span><span class="lz-d">Viết 2–3 endpoint (điểm gọi API) cốt lõi kèm payload, gom lô và khoá chống trùng (idempotency).</span></div>
<div class="lz-step"><span class="lz-k">S4 · Phút 14–19</span><span class="lz-t">Dữ liệu &amp; lưu trữ</span><span class="lz-d">Chọn tầng lưu trữ (DB nóng, cache, kho lạnh) và khoá phân vùng bám số Bước 2.</span></div>
<div class="lz-step"><span class="lz-k">S5 · Phút 19–25</span><span class="lz-t">Kiến trúc tổng thể</span><span class="lz-d">MỐC CỨNG (Phút 25): nối trọn luồng ghi và luồng đọc, rồi dừng mời bẻ lái.</span></div>
<div class="lz-step"><span class="lz-k">S6 · Phút 25–37</span><span class="lz-t">Đào sâu 1 nút thắt</span><span class="lz-d">Đề xuất 2–3 chỗ rủi ro, chọn đúng MỘT chỗ rồi đi tới tận cơ chế và ca biên.</span></div>
<div class="lz-step"><span class="lz-k">S7 · Phút 37–42</span><span class="lz-t">Rủi ro &amp; đánh đổi</span><span class="lz-d">MỐC CỨNG (Phút 37): chốt SPOF, rủi ro deploy/bảo mật, bảng đánh đổi và chỉ số SLI.</span></div>
<div class="lz-step"><span class="lz-k">Q&amp;A · Phút 42–45</span><span class="lz-t">Hỏi đáp cuối buổi</span><span class="lz-d">Hỏi 1–2 câu kỹ thuật sâu về chính hệ thống đội người phỏng vấn đang vận hành.</span></div>
</div>

<p>Nếu Bước 1 hoặc Bước 2 lố thêm 3 phút vì người phỏng vấn hỏi kỹ thì sao? Tuyệt đối <strong>không</strong> cắt 3 phút đó từ Bước 6 (Đào sâu) hay Bước 7 (Kết rủi ro). Thay vào đó, hãy rút gọn Bước 3 (API) và Bước 4 (Mô hình dữ liệu) xuống mức tối giản (chỉ viết các trường khoá chính, bỏ bớt trường phụ) để vẫn chốt HLD đúng phút 25. Chạy thử bộ theo dõi phân bổ giờ và thuật toán cứu trễ nhịp dưới đây bằng Node.js (<code>node chay/pvbt-4-2-khung-45/01-stage-pacing-tracker.mjs</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-stage-pacing-tracker.mjs</span>
<span class="tok-comment">// Bo theo doi phan bo thoi gian khung 45 phut (7 buoc + Q&amp;A) cho vong System Design.</span>
<span class="tok-comment">// Chay doc lap tren Node 22+ khong can goi ngoai.</span>
<span class="tok-comment">// Cach chay: node chay/pvbt-4-2-khung-45/01-stage-pacing-tracker.mjs</span>

import assert from 'node:assert/strict';

const TOTAL_MINUTES = 45;

<span class="tok-comment">// Khung chuan 7 buoc (42 phut lam viec + 3 phut Q&amp;A cuoi buoi = 45 phut)</span>
const STAGE_PLAN = [
  { id: 'S1', name: 'Yeu cau &amp; pham vi', targetMin: 5, minSafe: 3, maxSafe: 6 },
  { id: 'S2', name: 'Uoc luong co gia dinh', targetMin: 4, minSafe: 2, maxSafe: 5 },
  { id: 'S3', name: 'Hop dong API', targetMin: 5, minSafe: 3, maxSafe: 6 },
  { id: 'S4', name: 'Mo hinh du lieu', targetMin: 5, minSafe: 4, maxSafe: 6 },
  { id: 'S5', name: 'Thiet ke tong the (HLD)', targetMin: 6, minSafe: 5, maxSafe: 8 },
  { id: 'S6', name: 'Dao sau 1 nut that', targetMin: 12, minSafe: 10, maxSafe: 15 },
  { id: 'S7', name: 'Rui ro, danh doi &amp; cai tien', targetMin: 5, minSafe: 4, maxSafe: 6 },
  { id: 'QA', name: 'Hoi dap cuoi buoi', targetMin: 3, minSafe: 2, maxSafe: 4 },
];

function auditPacing(label, actualMinutesById) {
  let elapsedTarget = 0;
  let elapsedActual = 0;
  const checkpoints = [];

  for (const stage of STAGE_PLAN) {
    const actual = actualMinutesById[stage.id] ?? 0;
    elapsedTarget += stage.targetMin;
    elapsedActual += actual;
    const drift = elapsedActual - elapsedTarget;
    checkpoints.push({
      id: stage.id,
      name: stage.name,
      targetMin: stage.targetMin,
      actualMin: actual,
      targetMark: elapsedTarget,
      actualMark: elapsedActual,
      drift,
    });
  }

  const hldDoneMark = checkpoints.find((c) =&gt; c.id === 'S5').actualMark;
  const deepDiveMin = actualMinutesById.S6 ?? 0;
  const closingMin = actualMinutesById.S7 ?? 0;
  const totalUsed = elapsedActual;

  let verdict = 'DAT CHUAN (giu vung cua so dao sau va ket bai)';
  let recoveryAction = 'Giu nguyen nhip, chot rui ro o phut 37.';

  if (deepDiveMin &lt; 10) {
    verdict = 'NGUY HIEM (dao sau bi bop nghet duoi 10 phut)';
    recoveryAction = 'Cat bo CRUD/auth o S1-S3, dung uoc luong o 3 so chinh de S5 xong &lt;= phut 25.';
  } else if (closingMin &lt; 4) {
    verdict = 'THIEU KET (dut ganh o phut 42, khong kip noi rui ro &amp; danh doi)';
    recoveryAction = 'Dat bao thuc phut 37: dung dao sau ngay de danh tron 5 phut cho S7.';
  } else if (totalUsed &gt; TOTAL_MINUTES) {
    verdict = 'VUOT GIO (bi cat ngang truoc khi hoi dap)';
    recoveryAction = 'Rut 1-2 phut o S3/S4 bang cach chi ghi 2-3 endpoint va bang chinh.';
  }

  return { label, checkpoints, hldDoneMark, deepDiveMin, closingMin, totalUsed, verdict, recoveryAction };
}

function suggestMidRunRecovery(currentStageId, elapsedActualMin) {
  const idx = STAGE_PLAN.findIndex((s) =&gt; s.id === currentStageId);
  assert.ok(idx &gt;= 0, &#96;Stage khong hop le: &#36;{currentStageId}&#96;);
  const targetMark = STAGE_PLAN.slice(0, idx + 1).reduce((a, s) =&gt; a + s.targetMin, 0);
  const overrun = elapsedActualMin - targetMark;
  const remainingBudget = TOTAL_MINUTES - elapsedActualMin;
  const remainingStages = STAGE_PLAN.slice(idx + 1);
  const plannedRemaining = remainingStages.reduce((a, s) =&gt; a + s.targetMin, 0);

  if (overrun &lt;= 0) {
    return { overrun, remainingBudget, cuts: [], note: 'Dung tien do hoac som hon ke hoach.' };
  }

  <span class="tok-comment">// Uu tien cat thoi gian tu S3, S4, S5 truoc — bao ve toi da S6 (dao sau) va S7 (ket rui ro)</span>
  const cutPriority = ['S3', 'S4', 'S5', 'QA', 'S6'];
  let needToSave = overrun;
  const cuts = [];

  for (const id of cutPriority) {
    if (needToSave &lt;= 0) break;
    const st = remainingStages.find((s) =&gt; s.id === id);
    if (!st) continue;
    const slack = Math.max(0, st.targetMin - st.minSafe);
    const take = Math.min(slack, needToSave);
    if (take &gt; 0) {
      cuts.push({ id: st.id, from: st.targetMin, to: st.targetMin - take, saved: take });
      needToSave -= take;
    }
  }

  return {
    overrun,
    remainingBudget,
    plannedRemaining,
    unresolvedDeficit: needToSave,
    cuts,
    note: needToSave === 0
      ? 'Cuu duoc tien do ma khong pha vo nguong an toan cua dao sau (S6) va ket bai (S7).'
      : 'Lo gio qua sau: phai gop S3+S4 thanh ban phac nhanh de cuu S6 va S7.',
  };
}

<span class="tok-comment">// --- 1. Bo kiem thu (assert) ---</span>
const sumPlan = STAGE_PLAN.reduce((acc, s) =&gt; acc + s.targetMin, 0);
assert.equal(sumPlan, 45, 'Tong 7 buoc + Q&amp;A phai dung 45 phut');

const checkOk = auditPacing('Test Chuan', { S1: 5, S2: 4, S3: 5, S4: 5, S5: 6, S6: 12, S7: 5, QA: 3 });
assert.equal(checkOk.hldDoneMark, 25);
assert.equal(checkOk.totalUsed, 45);
assert.match(checkOk.verdict, /^DAT CHUAN/);

const checkNoClose = auditPacing('Test Khong Ket', { S1: 5, S2: 4, S3: 5, S4: 5, S5: 6, S6: 16, S7: 1, QA: 3 });
assert.match(checkNoClose.verdict, /^THIEU KET/);

const checkRecover = suggestMidRunRecovery('S2', 12); <span class="tok-comment">// Tre 3 phut sau S2 (moc chuan la phut 9)</span>
assert.equal(checkRecover.overrun, 3);
assert.equal(checkRecover.unresolvedDeficit, 0);

console.log('OK 6/6 (Node.js Demo 1 - kiem thu lich 45 phut va thuat toan cuu tre gio)');
console.log('');

<span class="tok-comment">// --- 2. In moc chuan 45 phut ---</span>
console.log('=== BAN DO MOC THOI GIAN CHUAN 45 PHUT (7 BUOC + Q&amp;A) ===');
let cursor = 0;
for (const s of STAGE_PLAN) {
  const start = cursor;
  cursor += s.targetMin;
  console.log(
    &#96;  &#36;{s.id.padEnd(3)} | Phut &#36;{String(start).padStart(2)} -&gt; &#36;{String(cursor).padStart(2)} &#96; +
    &#96;(&#36;{String(s.targetMin).padStart(2)}p, an toan &#36;{s.minSafe}-&#36;{s.maxSafe}p) | &#36;{s.name}&#96;
  );
}
console.log('');

<span class="tok-comment">// --- 3. So sanh 3 phien phong van thu thuc te ---</span>
const runs = [
  {
    label: 'Phien A - Om dom dau buoi (kieu viet tai lieu du an)',
    times: { S1: 8, S2: 7, S3: 8, S4: 7, S5: 8, S6: 5, S7: 1, QA: 1 },
  },
  {
    label: 'Phien B - Dung khung 7 buoc chuan (muc tieu New Grad / Mid)',
    times: { S1: 5, S2: 4, S3: 5, S4: 5, S5: 6, S6: 12, S7: 5, QA: 3 },
  },
  {
    label: 'Phien C - Lo 3 phut o S2 nhung chu dong cat gon S3+S4 de cuu S6+S7',
    times: { S1: 5, S2: 7, S3: 3, S4: 4, S5: 6, S6: 12, S7: 5, QA: 3 },
  },
];

console.log('=== SO SANH 3 PHIEN PHONG VAN THU 45 PHUT ===');
for (const r of runs) {
  const res = auditPacing(r.label, r.times);
  console.log(&#96;* &#36;{res.label}&#96;);
  console.log(
    &#96;  Xong HLD (S5): phut &#36;{res.hldDoneMark}/25 | Dao sau (S6): &#36;{res.deepDiveMin}p | &#96; +
    &#96;Ket rui ro (S7): &#36;{res.closingMin}p | Tong: &#36;{res.totalUsed}p&#96;
  );
  console.log(&#96;  Danh gia : &#36;{res.verdict}&#96;);
  console.log(&#96;  Hanh dong: &#36;{res.recoveryAction}&#96;);
  console.log('');
}

<span class="tok-comment">// --- 4. Tinh huong cuu gio truc tiep tai moc phut 12 (tre 3 phut sau S2) ---</span>
console.log('=== PHUONG AN CUU GIO KHI XONG S2 O PHUT 12 (TRE 3 PHUT SO VOI MOC 9) ===');
console.log(&#96;  Do tre: +&#36;{checkRecover.overrun} phut | Quy gio con lai: &#36;{checkRecover.remainingBudget} phut&#96;);
for (const c of checkRecover.cuts) {
  console.log(&#96;  - Rut gon &#36;{c.id}: &#36;{c.from}p -&gt; &#36;{c.to}p (tiet kiem &#36;{c.saved}p)&#96;);
}
console.log(&#96;  Ket luan: &#36;{checkRecover.note}&#96;);</code></pre>

<div class="out">OK 6/6 (Node.js Demo 1 - kiem thu lich 45 phut va thuat toan cuu tre gio)

=== BAN DO MOC THOI GIAN CHUAN 45 PHUT (7 BUOC + Q&amp;A) ===
  S1  | Phut  0 -&gt;  5 ( 5p, an toan 3-6p) | Yeu cau &amp; pham vi
  S2  | Phut  5 -&gt;  9 ( 4p, an toan 2-5p) | Uoc luong co gia dinh
  S3  | Phut  9 -&gt; 14 ( 5p, an toan 3-6p) | Hop dong API
  S4  | Phut 14 -&gt; 19 ( 5p, an toan 4-6p) | Mo hinh du lieu
  S5  | Phut 19 -&gt; 25 ( 6p, an toan 5-8p) | Thiet ke tong the (HLD)
  S6  | Phut 25 -&gt; 37 (12p, an toan 10-15p) | Dao sau 1 nut that
  S7  | Phut 37 -&gt; 42 ( 5p, an toan 4-6p) | Rui ro, danh doi &amp; cai tien
  QA  | Phut 42 -&gt; 45 ( 3p, an toan 2-4p) | Hoi dap cuoi buoi

=== SO SANH 3 PHIEN PHONG VAN THU 45 PHUT ===
* Phien A - Om dom dau buoi (kieu viet tai lieu du an)
  Xong HLD (S5): phut 38/25 | Dao sau (S6): 5p | Ket rui ro (S7): 1p | Tong: 45p
  Danh gia : NGUY HIEM (dao sau bi bop nghet duoi 10 phut)
  Hanh dong: Cat bo CRUD/auth o S1-S3, dung uoc luong o 3 so chinh de S5 xong &lt;= phut 25.

* Phien B - Dung khung 7 buoc chuan (muc tieu New Grad / Mid)
  Xong HLD (S5): phut 25/25 | Dao sau (S6): 12p | Ket rui ro (S7): 5p | Tong: 45p
  Danh gia : DAT CHUAN (giu vung cua so dao sau va ket bai)
  Hanh dong: Giu nguyen nhip, chot rui ro o phut 37.

* Phien C - Lo 3 phut o S2 nhung chu dong cat gon S3+S4 de cuu S6+S7
  Xong HLD (S5): phut 25/25 | Dao sau (S6): 12p | Ket rui ro (S7): 5p | Tong: 45p
  Danh gia : DAT CHUAN (giu vung cua so dao sau va ket bai)
  Hanh dong: Giu nguyen nhip, chot rui ro o phut 37.

=== PHUONG AN CUU GIO KHI XONG S2 O PHUT 12 (TRE 3 PHUT SO VOI MOC 9) ===
  Do tre: +3 phut | Quy gio con lai: 33 phut
  - Rut gon S3: 5p -&gt; 3p (tiet kiem 2p)
  - Rut gon S4: 5p -&gt; 4p (tiet kiem 1p)
  Ket luan: Cuu duoc tien do ma khong pha vo nguong an toan cua dao sau (S6) va ket bai (S7).</div>

<p>Nhìn sự khác biệt giữa Phiên A và Phiên C (chạy thật trên máy soạn: macOS arm64, Node v26.8.1). Phiên A chỉ lố 2–3 phút ở mỗi bước đầu, nhưng cộng dồn lại đẩy mốc xong HLD sang tận phút 38 — bóp nghẹt cả phần đào sâu (5 phút) lẫn phần kết rủi ro (1 phút). Phiên C cũng lố 3 phút ở Bước 2, nhưng chủ động rút gọn Bước 3 (5→3 phút) và Bước 4 (5→4 phút), nên HLD vẫn chốt đúng phút 25 và bảo toàn trọn vẹn 12 phút đào sâu + 5 phút kết bài.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — mải nói không nhìn đồng hồ cho tới khi người phỏng vấn nhắc "mình còn 5 phút nhé".</strong> Lúc đó bạn vẫn đang giải thích dở một chỉ mục CSDL và không còn phút nào để gọi tên nút thắt, rủi ro hay đánh đổi. Hãy đặt một đồng hồ đếm ngược ngay cạnh camera và tự báo mốc chuyển pha thành tiếng: <em>"Hiện đã tới phút 24 và luồng tổng thể đã khép kín — trước khi em đào sâu vào đệm chống dồn tải ghi, anh/chị có muốn ưu tiên soi góc nào khác không?"</em></p></div>

<h3>3. Bước 1 &amp; 2 (Phút 0–9): Chốt yêu cầu và ước lượng có giả định nói rõ</h3>
<h4>Bước 1 (Phút 0–5): Chốt yêu cầu và nói rõ phần NGOÀI phạm vi</h4>
<p>Dành tối đa 5 phút biến đề bài mơ hồ ("Hãy thiết kế hệ thống thu nhận dữ liệu cảm biến cho LabFlow") thành một thoả thuận viết gọn ở góc trên bên trái bảng trắng (xây tiếp từ <a href="/courses/system-design/learn?lessonSlug=sysd-0-2-yeu-cau">System Design 0.2</a>):</p>
<ul>
<li><strong>Yêu cầu chức năng (functional requirements — tối đa 3 luồng):</strong> (1) Cảm biến phòng lab gửi bản ghi định kỳ (nhiệt độ, độ ẩm, dòng điện) đáng tin cậy; (2) Giảng viên/sinh viên xem trạng thái phòng <em>mới nhất</em> và biểu đồ xu hướng 24 giờ; (3) Hệ thống bắn cảnh báo khi thông số vượt ngưỡng an toàn (quá nhiệt hoặc quá dòng thiết bị).</li>
<li><strong>Yêu cầu phi chức năng (non-functional requirements — thứ kéo kiến trúc):</strong> (1) Thiên về <em>ghi rất nặng (write-heavy)</em> kèm cơn sốt tải gấp 3 lần khi đầu ca học bật thiết bị hoặc Wi-Fi nối lại đồng loạt; (2) Độ tươi dữ liệu (freshness) trên bảng điều khiển trong vài giây; (3) Không âm thầm làm mất gói đã nhận (<code>202</code>), đồng thời gói cảm biến gửi lặp do thử lại (retry) không được làm sai lệch biểu đồ.</li>
<li><strong>Ngoài phạm vi (out of scope — nói rõ trong 1 câu):</strong> đăng nhập người dùng, luồng đặt phòng lab (đã tách sang đề mẫu ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-3-de-mau">Bài 4.3</a>), nạp firmware từ xa cho mạch và giao diện tính tiền.</li>
</ul>

<h4>Bước 2 (Phút 5–9): Ước lượng nhanh (back-of-the-envelope) có giả định nói rõ</h4>
<p><strong>Liên tưởng đời thường:</strong> ước lượng mà không nói giả định giống như thợ sửa nhà báo giá <strong>"sửa phòng ngủ hết 15 triệu"</strong> nhưng không ghi rõ đó là phòng 12 m² hay 40 m², lát gạch men hay đá hoa cương. Khi bạn ghi rõ giả định lên giấy ("giả sử 30 m² và gạch tầm trung → 15 triệu; nếu đổi sang đá hoa cương thì giá gấp ba"), không ai cãi phép nhân của bạn — họ chỉ xác nhận hoặc đổi đầu vào.</p>

<p>Dùng đúng <strong>kịch bản nói 4 nhịp</strong> cho mọi con số ở Bước 2:</p>
<ol>
<li><strong>Nói rõ giả định thành tiếng:</strong> "Em giả sử LabFlow chạy ở 50 cơ sở, mỗi cơ sở 40 phòng lab, mỗi phòng 10 cảm biến — tức <code>N = 20.000</code> cảm biến hoạt động, gửi mỗi <code>T = 5</code> giây, hệ số đỉnh <code>k<sub>peak</sub> = 3×</code> và mỗi bản ghi khoảng <code>B = 200</code> byte. Anh/chị thấy quy mô này ổn chưa ạ?"</li>
<li><strong>Tính bằng số tròn dễ kiểm tra:</strong>
  <ul>
  <li><em>Trực giác đời thường:</em> số lượt ghi mỗi giây bằng tổng số cảm biến chia chu kỳ gửi; tải đỉnh nhân thêm hệ số dồn tải; dung lượng lưu nóng bằng lượng ghi mỗi ngày nhân kích thước một bản ghi nhân số ngày giữ trong CSDL.</li>
  <li><em>Công thức chuẩn:</em> <code>QPS<sub>avg</sub> = N / T</code>, <code>QPS<sub>peak</sub> = QPS<sub>avg</sub> × k<sub>peak</sub></code>, <code>BW<sub>peak</sub> = QPS<sub>peak</sub> × B</code>, và <code>S<sub>hot</sub> = QPS<sub>avg</sub> × 86.400 × B × D<sub>hot</sub></code> (trong đó <code>N</code> là số cảm biến, <code>T</code> là chu kỳ gửi tính bằng giây, <code>k<sub>peak</sub></code> là hệ số đỉnh, <code>B</code> là số byte mỗi bản ghi, <code>D<sub>hot</sub></code> là số ngày giữ nóng trong CSDL, và <code>86.400</code> là số giây trong một ngày).</li>
  <li><em>Tính tay từng bước:</em> <code>QPS<sub>avg</sub> = 20.000 / 5 = 4.000 write/s</code> → <code>QPS<sub>peak</sub> = 4.000 × 3 = 12.000 write/s</code> → <code>BW<sub>peak</sub> = 12.000 × 200 B = 2,40 MB/s</code> → 1 ngày dữ liệu thô = <code>4.000 × 86.400 × 200 B = 69,12 GB/ngày</code> → giữ nóng 30 ngày = <code>69,12 × 30 = 2,07 TB</code> (chưa tính chỉ mục và bản sao). Nếu đổi sang giữ thô 7 ngày (<code>69,12 × 7 = 483,84 GB</code>) cộng thêm 30 ngày bảng gộp 1 phút cỡ 120 B/dòng (<code>(20.000 / 60) × 86.400 × 120 B × 30 = 103,68 GB</code>), tổng DB nóng giảm xuống còn <code>483,84 + 103,68 = 587,52 GB ≈ 587,5 GB</code>.</li>
  </ul>
</li>
<li><strong>Kiểm độ nhạy (nếu 1 giả định đổi thì sao?):</strong> "Nếu mới thí điểm 1 trường (400 cảm biến → đỉnh 240 write/s, 41,5 GB nóng) thì một nút PostgreSQL là thừa đủ. Lên mức 12.000 write/s đỉnh và 2,07 TB nóng thì ghi lẻ từng dòng sẽ nghẽn — còn nếu đổi chu kỳ <code>T</code> từ 5 giây xuống 1 giây, DB nóng nhảy gấp 5 lần lên 10,37 TB."</li>
<li><strong>Chốt thẳng tác động lên kiến trúc:</strong> "Băng thông mạng rất nhỏ (<code>2,40 MB/s</code>), nhưng tần suất ghi đỉnh cao (<code>12.000/s</code>) và dữ liệu thô 30 ngày phình tới <code>~2 TB</code>. Vậy nút thắt là <strong>ghi đĩa/chỉ mục và phình bảng</strong>, KHÔNG phải đường truyền mạng. Vì vậy ta sẽ đệm hàng đợi + ghi gom lô, chia phân vùng PostgreSQL theo ngày, đọc trạng thái mới nhất từ Redis, và chỉ giữ raw 7 ngày + bảng gộp 1 phút 30 ngày (kéo DB nóng xuống còn <code>587,5 GB</code>)."</li>
</ol>

<p>Kiểm chứng toàn bộ phép tính tay và ma trận độ nhạy 4 kịch bản bằng <code>numpy</code> (<code>.venv/bin/python chay/pvbt-4-2-khung-45/02-assumption-estimator.py</code>):</p>

<pre><code class="language-python"><span class="tok-comment"># 02-assumption-estimator.py</span>
<span class="tok-comment"># Buoc 2 trong khung 45 phut: uoc luong co gia dinh noi ro (explicit assumptions)</span>
<span class="tok-comment"># cho bai toan LabFlow IoT Telemetry Ingestion &amp; Live Dashboard.</span>
<span class="tok-comment"># Chay: .venv/bin/python chay/pvbt-4-2-khung-45/02-assumption-estimator.py</span>

import numpy as np

np.set_printoptions(precision=2, suppress=True)

SECONDS_PER_DAY = 86_400
BYTES_PER_MB = 1_000_000        <span class="tok-comment"># he thap phan cho uoc luong nhanh tren bang trang</span>
BYTES_PER_GB = 1_000_000_000
BYTES_PER_TB = 1_000_000_000_000

<span class="tok-comment"># --- Phan A: Kiem chung tinh tay cho kich ban chuan (50 truong) ---</span>
<span class="tok-comment"># Gia dinh noi thanh tieng:</span>
<span class="tok-comment">#   N_campuses = 50, rooms/campus = 40, sensors/room = 10 -&gt; N = 20,000 cam bien</span>
<span class="tok-comment">#   Chu ky gui: T = 5 giay/lan</span>
<span class="tok-comment">#   He so dinh (burst factor): k_peak = 3 (khi nhieu phong bat thiet bi / reconnect cung luc)</span>
<span class="tok-comment">#   Kich thuoc 1 ban ghi: B = 200 byte (sensor_id, ts, temp, humidity, current, status)</span>
<span class="tok-comment">#   Luu nong: D_hot = 30 ngay</span>
n_sensors = 50 * 40 * 10
interval_sec = 5.0
peak_factor = 3.0
bytes_per_event = 200.0
hot_days = 30.0

qps_avg = n_sensors / interval_sec
qps_peak = qps_avg * peak_factor
ingress_mb_s = (qps_avg * bytes_per_event) / BYTES_PER_MB
ingress_peak_mb_s = (qps_peak * bytes_per_event) / BYTES_PER_MB
daily_gb = (qps_avg * SECONDS_PER_DAY * bytes_per_event) / BYTES_PER_GB
hot_30d_tb = (daily_gb * hot_days) / 1000.0

assert n_sensors == 20_000
assert abs(qps_avg - 4_000.0) &lt; 1e-9
assert abs(qps_peak - 12_000.0) &lt; 1e-9
assert abs(ingress_mb_s - 0.8) &lt; 1e-9
assert abs(daily_gb - 69.12) &lt; 1e-6
assert abs(hot_30d_tb - 2.0736) &lt; 1e-6

print("OK 6/6 (Python/numpy Demo 2 - khop tung con so tinh tay o Buoc 2)")
print()
print("=== PHAN A: TINH TAY KICH BAN CHUAN (50 TRUONG, 20.000 CAM BIEN, 5s/LAN) ===")
print(f"  Tong cam bien (N)      = 50 x 40 x 10 = {n_sensors:,}")
print(f"  Write QPS trung binh   = N / T = 20,000 / 5 = {qps_avg:,.0f} write/s")
print(f"  Write QPS dinh (3x)    = 4,000 x 3 = {qps_peak:,.0f} write/s")
print(f"  Bang thong vao TB/Dinh = {ingress_mb_s:.2f} MB/s (TB) | {ingress_peak_mb_s:.2f} MB/s (Dinh)")
print(f"  Luu tru 1 ngay (raw)   = 4,000 x 86,400 x 200 B = {daily_gb:.2f} GB/ngay")
print(f"  Luu tru nong 30 ngay   = {daily_gb:.2f} x 30 = {hot_30d_tb:.2f} TB (chua tinh index/replica)")
print()

<span class="tok-comment"># --- Phan B: Phan tich do nhay voi numpy khi 1 gia dinh thay doi ---</span>
<span class="tok-comment"># Moi dong: [N_sensors, interval_sec, peak_factor, bytes_per_event, hot_days]</span>
scenario_names = [
    "1. Thi diem 1 truong (400 cam bien, 5s)",
    "2. Muc tieu 50 truong (20k cam bien, 5s)",
    "3. Doi gia dinh: gui 1s/lan (20k, 1s)",
    "4. Toi uu rollup 1 phut (raw 7d + rollup 30d)",
]

<span class="tok-comment"># Luu y: o kich ban 4, du lieu raw chi giu nong 7 ngay (sau do day sang R2/S3),</span>
<span class="tok-comment"># con bang tong hop 1 phut (60s, 120 byte/dong) giu nong 30 ngay cho dashboard</span>
params = np.array(
    [
        [400.0, 5.0, 3.0, 200.0, 30.0],
        [20_000.0, 5.0, 3.0, 200.0, 30.0],
        [20_000.0, 1.0, 3.0, 200.0, 30.0],
        [20_000.0, 5.0, 3.0, 200.0, 7.0],
    ]
)

N = params[:, 0]
T = params[:, 1]
K = params[:, 2]
B = params[:, 3]
D = params[:, 4]

vec_qps_avg = N / T
vec_qps_peak = vec_qps_avg * K
vec_bw_peak_mb_s = (vec_qps_peak * B) / BYTES_PER_MB
vec_hot_gb = (vec_qps_avg * SECONDS_PER_DAY * B * D) / BYTES_PER_GB

<span class="tok-comment"># Cong them bang rollup 1 phut (30 ngay, 120 byte/dong) rieng cho kich ban 4</span>
rollup_30d_gb = ((20_000.0 / 60.0) * SECONDS_PER_DAY * 120.0 * 30.0) / BYTES_PER_GB
vec_hot_gb[3] += rollup_30d_gb


def pick_architecture(peak_qps, hot_gb):
    if peak_qps &lt;= 500 and hot_gb &lt;= 100:
        return "1 nut PostgreSQL la du (chua can queue/phan manh)"
    if peak_qps &lt;= 15_000 and hot_gb &lt;= 2_500:
        return "Queue + Batch Worker + PostgreSQL chia phan vung ngay + Redis latest"
    return "Cum Ingestion phan manh + Time-Series DB / Sharded DB + Cold R2"


print("=== PHAN B: MA TRAN DO NHAY GIA DINH (NUMPY VECTORIZED) ===")
print(f"{'Kich ban':&lt;42} | {'Peak QPS':&gt;10} | {'BW Dinh':&gt;9} | {'DB Nong':&gt;9} | Quyet dinh kien truc")
print("-" * 124)
for name, pq, bw, hgb in zip(scenario_names, vec_qps_peak, vec_bw_peak_mb_s, vec_hot_gb):
    arch = pick_architecture(pq, hgb)
    print(f"{name:&lt;42} | {pq:10,.0f} | {bw:6.2f} MB | {hgb:6.1f} GB | {arch}")

print()
print("=== BIEU DO CHU: DUNG LUONG DB NONG THEO GIA DINH (1 '#' ~ 250 GB) ===")
for name, hgb in zip(scenario_names, vec_hot_gb):
    bars = "#" * max(1, int(round(hgb / 250.0)))
    print(f"  {name:&lt;42} | {hgb:7.1f} GB | {bars}")</code></pre>

<div class="out">OK 6/6 (Python/numpy Demo 2 - khop tung con so tinh tay o Buoc 2)

=== PHAN A: TINH TAY KICH BAN CHUAN (50 TRUONG, 20.000 CAM BIEN, 5s/LAN) ===
  Tong cam bien (N)      = 50 x 40 x 10 = 20,000
  Write QPS trung binh   = N / T = 20,000 / 5 = 4,000 write/s
  Write QPS dinh (3x)    = 4,000 x 3 = 12,000 write/s
  Bang thong vao TB/Dinh = 0.80 MB/s (TB) | 2.40 MB/s (Dinh)
  Luu tru 1 ngay (raw)   = 4,000 x 86,400 x 200 B = 69.12 GB/ngay
  Luu tru nong 30 ngay   = 69.12 x 30 = 2.07 TB (chua tinh index/replica)

=== PHAN B: MA TRAN DO NHAY GIA DINH (NUMPY VECTORIZED) ===
Kich ban                                   |   Peak QPS |   BW Dinh |   DB Nong | Quyet dinh kien truc
----------------------------------------------------------------------------------------------------------------------------
1. Thi diem 1 truong (400 cam bien, 5s)    |        240 |   0.05 MB |   41.5 GB | 1 nut PostgreSQL la du (chua can queue/phan manh)
2. Muc tieu 50 truong (20k cam bien, 5s)   |     12,000 |   2.40 MB | 2073.6 GB | Queue + Batch Worker + PostgreSQL chia phan vung ngay + Redis latest
3. Doi gia dinh: gui 1s/lan (20k, 1s)      |     60,000 |  12.00 MB | 10368.0 GB | Cum Ingestion phan manh + Time-Series DB / Sharded DB + Cold R2
4. Toi uu rollup 1 phut (raw 7d + rollup 30d) |     12,000 |   2.40 MB |  587.5 GB | Queue + Batch Worker + PostgreSQL chia phan vung ngay + Redis latest

=== BIEU DO CHU: DUNG LUONG DB NONG THEO GIA DINH (1 '#' ~ 250 GB) ===
  1. Thi diem 1 truong (400 cam bien, 5s)    |    41.5 GB | #
  2. Muc tieu 50 truong (20k cam bien, 5s)   |  2073.6 GB | ########
  3. Doi gia dinh: gui 1s/lan (20k, 1s)      | 10368.0 GB | #########################################
  4. Toi uu rollup 1 phut (raw 7d + rollup 30d) |   587.5 GB | ##</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tính nhẩm im lặng hoặc thả con số trên trời mà không nói giả định.</strong> Nếu bạn ghi "12.000 QPS" lên bảng mà không nói nó từ đâu ra, người phỏng vấn không biết bạn đoán mò hay tính có căn cứ — còn nếu bạn mất 8 phút tính hệ số nén sao lưu 5 năm mà chẳng đổi cái hộp nào trên sơ đồ, bạn đang đốt giờ vô ích. Nói rõ giả định trong một câu, tính gọn trong 30 giây, rồi trỏ ngay vào cái hộp mà con số đó quyết định.</p></div>

<h3>4. Bước 3, 4 &amp; 5 (Phút 9–25): API gọn, mô hình dữ liệu và kiến trúc tổng thể</h3>
<h4>Bước 3 (Phút 9–14): Chỉ viết 2–3 hợp đồng API cốt lõi</h4>
<p>Bỏ qua toàn bộ CRUD (Create/Read/Update/Delete — tạo/đọc/sửa/xoá cơ bản) phụ như tạo cơ sở, sửa tên phòng hay đăng nhập. Chỉ viết đúng các endpoint gánh lưu lượng chính và cơ chế tin cậy — để ý cách gom lô (<code>/batch</code>) và số thứ tự tăng dần theo cảm biến (<code>seq</code>) đã lót đường sẵn cho cơ chế chống trùng ở Bước 6 (đoạn minh hoạ hợp đồng API cho bảng trắng Bước 3 — không chạy như server thật trong bài):</p>

<pre><code class="language-text">1) Ingest sensor batch (called by campus edge gateway every 5s or on reconnect)
   POST /v1/telemetry/batch
   Headers: Authorization: Bearer &lt;scoped-gateway-token&gt;
            Idempotency-Key: &lt;gateway_id&gt;-&lt;batch_uuid&gt;
   Body:    { "campus_id": "HN-01",
              "readings": [
                { "sensor_id": "LAB04-TEMP-01", "room_id": "LAB-04",
                  "seq": 98412, "ts_ms": 1766900105000, "metric": "temp_c", "value": 24.6 }
              ] }
   202 Accepted: { "accepted": 100, "batch_id": "b_01J..." }
   429 Too Many Requests + Retry-After: 2   (triggered when ingestion buffer hits high-water mark)

2) Live room status card (read-light, sub-50ms target -&gt; served from Redis)
   GET /v1/rooms/:roomId/latest
   200 OK: { "room_id": "LAB-04", "updated_at": "...", "sensors": [ ... ] }

3) Historical chart (24h / 7d trend -&gt; served from daily-partitioned raw or 1-min rollup table)
   GET /v1/rooms/:roomId/telemetry?from=&lt;iso&gt;&amp;to=&lt;iso&gt;&amp;granularity=1m&amp;cursor=&lt;opaque&gt;
   200 OK: { "points": [ ... ], "next_cursor": "..." }</code></pre>

<h4>Bước 4 (Phút 14–19): Ghép tầng lưu trữ và khoá bảng đúng theo số Bước 2</h4>
<p>Mọi lựa chọn CSDL phải trả lời trực tiếp một con số bạn vừa tính ở Bước 2 (ôn thêm các loại CSDL ở <a href="/courses/system-design/learn?lessonSlug=sysd-3-1-csdl">System Design 3.1</a>):</p>

<table>
<thead>
<tr><th>Kiểu truy cập dữ liệu</th><th>Kho lưu trữ chọn</th><th>Khoá / Phân vùng</th><th>Vì sao (gắn số Bước 2)</th></tr>
</thead>
<tbody>
<tr><td>Lịch sử thô (giữ nóng 7 ngày)</td><td>PostgreSQL (chia phân vùng theo ngày — daily range partition)</td><td>Khoá chính <code>(sensor_id, seq, recorded_at)</code> chia vùng theo ngày <code>recorded_at</code></td><td><code>69,12 GB/ngày</code> mà xoá bằng <code>DELETE</code> từng dòng sẽ gây phình MVCC (Multi-Version Concurrency Control — cơ chế giữ nhiều phiên bản dòng của PostgreSQL) rất nặng; chia bảng theo ngày cho phép <code>DROP TABLE</code> ngày cũ trong vài mili-giây sau khi lưu kho lạnh.</td></tr>
<tr><td>Biểu đồ 30 ngày</td><td>Bảng gộp 1 phút (1-min rollup) trong PostgreSQL</td><td><code>(room_id, metric, bucket_min)</code></td><td>Giảm dung lượng DB nóng từ <code>2.073,6 GB</code> xuống <code>587,5 GB</code> và không phải quét hàng triệu dòng thô mỗi lần mở biểu đồ.</td></tr>
<tr><td>Thẻ trạng thái phòng mới nhất</td><td>Redis Hash / String</td><td><code>room:{room_id}:latest</code> (TTL 5 phút)</td><td>Tách hẳn lượt đọc dashboard ra khỏi cơn sốt ghi để giao diện không bao giờ đứng hình khi cảm biến dồn gói.</td></tr>
<tr><td>Lưu trữ lịch sử 1 năm</td><td>Object Storage (Cloudflare R2 / S3)</td><td><code>s3://telemetry/dt=YYYY-MM-DD/campus=.../part.jsonl.gz</code></td><td>Kho lưu trữ lạnh bền, rẻ, không đè nặng lên ổ đĩa chính của PostgreSQL.</td></tr>
</tbody>
</table>

<p>Viết gọn một lược đồ SQL để chứng minh ràng buộc chống trùng và khoá phân vùng (đoạn minh hoạ SQL cho bảng trắng Bước 4 — không chạy lên CSDL thật trong bài):</p>

<pre><code class="language-sql"><span class="tok-comment">-- Bang du lieu cam bien chia phan vung theo ngay (minh hoa Buoc 4 tren bang trang)</span>
<span class="tok-keyword">CREATE TABLE</span> telemetry_raw (
  sensor_id   <span class="tok-keyword">TEXT NOT NULL</span>,
  room_id     <span class="tok-keyword">TEXT NOT NULL</span>,
  seq         <span class="tok-keyword">BIGINT NOT NULL</span>,
  recorded_at <span class="tok-keyword">TIMESTAMPTZ NOT NULL</span>,
  metric      <span class="tok-keyword">TEXT NOT NULL</span>,
  val         <span class="tok-keyword">DOUBLE PRECISION NOT NULL</span>,
  <span class="tok-keyword">PRIMARY KEY</span> (sensor_id, seq, recorded_at)  <span class="tok-comment">-- ho tro ON CONFLICT DO NOTHING chong trung</span>
) <span class="tok-keyword">PARTITION BY RANGE</span> (recorded_at);

<span class="tok-comment">-- Chi muc phuc vu truy van theo phong va khoang thoi gian tren tung phan vung ngay</span>
<span class="tok-keyword">CREATE INDEX</span> idx_telemetry_room_time <span class="tok-keyword">ON</span> telemetry_raw (room_id, recorded_at <span class="tok-keyword">DESC</span>);</code></pre>

<p><em>Vì sao <code>recorded_at</code> phải nằm trong khoá chính:</em> PostgreSQL bắt buộc mọi ràng buộc <code>PRIMARY KEY</code> hoặc <code>UNIQUE</code> trên bảng chia phân vùng phải chứa cột phân vùng. Vì <code>recorded_at</code> lưu dấu thời gian đo gốc của cảm biến (<code>ts_ms</code>) chứ không phải giờ server nhận, nên một bản ghi thử lại vắt qua nửa đêm (đo lúc 23:59:59 UTC nhưng gửi lại lúc 00:00:01 UTC) vẫn rơi vào ĐÚNG phân vùng ngày cũ — nhờ đó <code>ON CONFLICT (sensor_id, seq, recorded_at) DO NOTHING</code> vẫn chặn trùng chính xác.</p>

<h4>Bước 5 (Phút 19–25): Nối thông suốt Kiến trúc tổng thể (HLD) — và dừng đúng Phút 25</h4>
<p>Vẽ các hộp gọn gàng nhất từ cảm biến tới kho lưu trữ, rồi đi thành tiếng qua <strong>một luồng ghi</strong> và <strong>một luồng đọc</strong> trong dưới 6 phút:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Biên · Cảm biến</span><span class="lz-v">Cảm biến phòng lab đẩy dữ liệu về cổng thu của cơ sở (campus edge gateway); cổng này gom tới 100 bản ghi thành một lô HTTP nén kèm số thứ tự tăng dần <code>seq</code> và bộ đệm thử lại cục bộ.</span></div>
<div class="lz-layer"><span class="lz-k">Cửa vào · Gateway</span><span class="lz-v">Reverse proxy / API Gateway kết thúc TLS, xác thực token giới hạn phạm vi theo từng cổng cơ sở, chặn gói quá dung lượng và giới hạn tần suất theo cơ sở.</span></div>
<div class="lz-layer"><span class="lz-k">Ingest API phi trạng thái</span><span class="lz-v">Kiểm schema và độ lệch đồng hồ (<code>±5 phút</code>), kiểm mực nước cao của hàng đợi (trả <code>429 Retry-After</code> nếu đầy), đẩy lô vào hàng đợi rồi trả <code>202 Accepted</code> ngay lập tức.</span></div>
<div class="lz-layer"><span class="lz-k">Đệm · Hàng đợi bền vững</span><span class="lz-v">Hàng đợi / nhật ký (Redis Streams hoặc Kafka khi lên quy mô lớn hơn) hấp thụ cơn sốt ghi 3× (<code>12.000 write/s</code>) để PostgreSQL nhận nhịp ghi đều, êm.</span></div>
<div class="lz-layer"><span class="lz-k">Worker · Xử lý nền</span><span class="lz-v"><strong>Batch DB Writer</strong> ghi gom 100–500 dòng mỗi giao dịch kèm <code>ON CONFLICT DO NOTHING</code> + cập nhật Redis <code>room:{id}:latest</code>; <strong>Alert Evaluator</strong> kiểm ngưỡng an toàn; <strong>Rollup/Archiver</strong> tổng hợp 1 phút và đẩy phân vùng quá 7 ngày sang R2/S3.</span></div>
<div class="lz-layer"><span class="lz-k">Read API · Dashboard</span><span class="lz-v"><code>GET /latest</code> đọc thẳng từ Redis; <code>GET /telemetry</code> truy vấn bảng gộp 1 phút hoặc phân vùng ngày gần nhất, hoàn toàn tách khỏi hàng đợi ghi.</span></div>
</div>

<p><strong>Câu chuyển giao ở Phút 25 (học thuộc mẫu câu này):</strong> <em>"Vậy là em đã nối xong toàn bộ luồng ghi và luồng đọc ở phút 24. Trước khi đi sâu, em thấy có ba chỗ đáng đào nhất: (1) hấp thụ cơn sốt ghi 3× kèm áp lực ngược (backpressure) và chống gói lặp, (2) quản lý bảng gộp 1 phút và đẩy phân vùng sang kho lạnh, và (3) mở rộng hệ thống bắn cảnh báo khi cả cơ sở mất điện. Em đề xuất đào sâu mục #1 trước vì ghi đỉnh là chỗ gãy đầu tiên — anh/chị thấy hợp lý hay muốn soi góc khác ạ?"</em></p>

<h3>5. Bước 6 (Phút 25–37): Chọn đúng MỘT chỗ đào sâu thay vì lướt năm chỗ nông</h3>
<p><strong>Liên tưởng đời thường:</strong> một phần đào sâu yếu giống như bác sĩ dành 12 phút <strong>chườm đá nhẹ lên mười vết bầm nhỏ</strong> mà bỏ mặc động mạch vành đang tắc. Một phần đào sâu đạt chuẩn Mid-Level giống như <strong>bác sĩ phẫu thuật mổ đúng đoạn mạch tắc duy nhất</strong>, thông cục máu đông, đo lại lưu lượng máu và kiểm mũi khâu dưới áp suất thật.</p>

<p>Dùng <strong>bộ lọc 3 câu hỏi</strong> sau để chọn đúng MỘT nút thắt giá trị nhất khi người phỏng vấn bảo "em tự chọn chỗ đào sâu đi":</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Số ở Bước 2 làm gãy chỗ nào đầu tiên?</div><div class="lz-nsub">Ở LabFlow Telemetry, băng thông rất nhỏ (<code>2,40 MB/s</code>), nhưng <code>12.000 write/s</code> khi dồn tải 3× sẽ đánh sập ngay kiểu ghi lẻ từng dòng vào PostgreSQL.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chỗ nào dễ làm vỡ cam kết phi chức năng cốt lõi?</div><div class="lz-nsub">Wi-Fi phòng lab chập chờn khiến cảm biến gửi lặp; nếu không chống trùng theo <code>(sensor_id, seq)</code>, biểu đồ sẽ sai số và bắn cảnh báo giả.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chi tiết nào tách sơ đồ đồ chơi khỏi hệ thống chạy thật?</div><div class="lz-nsub">Cơ chế áp lực ngược (backpressure: trả <code>429 Retry-After</code>) khi hàng đợi chạm ngưỡng cao — tránh kịch bản phình RAM chết OOM (Out Of Memory — hết RAM bị hệ điều hành giết tiến trình) làm sập sạch <em>mọi</em> phòng thay vì giảm tải có kiểm soát.</div></div></div>
</div>

<h4>Thực thi phần đào sâu: công thức cỡ hàng đợi + mô phỏng chạy thật</h4>
<p>Trước khi vẽ chi tiết, hãy chứng minh bạn tính được kích thước hàng đợi bằng công thức thay vì nói chung chung "cho một cái queue thật to":</p>
<ul>
<li><strong>Trực giác đời thường:</strong> khi tốc độ gói đổ vào nhanh hơn tốc độ worker xả xuống DB, hàng đợi phình thêm đúng bằng hiệu hai tốc độ mỗi giây. Đỉnh tồn đọng lớn nhất nằm ngay thời điểm kết thúc cơn sốt tải.</li>
<li><strong>Công thức chuẩn:</strong> <code>L<sub>max</sub> = max(0, (λ<sub>burst</sub> − μ<sub>drain</sub>) × t<sub>burst</sub>)</code>, trong đó <code>λ<sub>burst</sub></code> là tốc độ đến lúc sốt tải (sự kiện/giây), <code>μ<sub>drain</sub></code> là tốc độ worker xả xuống DB (dòng/giây), và <code>t<sub>burst</sub></code> là thời gian kéo dài cơn sốt (giây).</li>
<li><strong>Tính tay nhỏ (thu tỷ lệ 1:5 để mô phỏng chạy trong vài mili-giây):</strong> trong 5 giây sốt tải với <code>λ<sub>burst</sub> = 2.000 sự kiện/s</code> và tốc độ xả gom lô <code>μ<sub>drain</sub> = 1.400 dòng/s</code>, hàng đợi đạt đỉnh <code>L<sub>max</sub> = (2.000 − 1.400) × 5 = 3.000 sự kiện</code>. Khi tải hạ về bình thường <code>400 sự kiện/s</code>, tốc độ rút ròng là <code>1.400 − 400 = 1.000 sự kiện/s</code>, nên hàng đợi xả sạch về <code>0</code> sau đúng <code>3.000 / 1.000 = 3</code> giây!</li>
</ul>

<p>Chạy thật chương trình Node.js dưới đây (<code>node chay/pvbt-4-2-khung-45/03-ingest-burst-deepdive.mjs</code>) để nhìn tận mắt chênh lệch giữa <strong>Ghi thẳng từng dòng</strong> và <strong>Hàng đợi đệm + Gom lô 100 + Chống trùng + Áp lực ngược 429</strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-ingest-burst-deepdive.mjs</span>
<span class="tok-comment">// Buoc 6 (Dao sau 1 nut that): Mo phong thu nhan du lieu cam bien LabFlow</span>
<span class="tok-comment">// khi gap con sot tai (burst 3x) + cam bien gui lap (retry duplicate).</span>
<span class="tok-comment">// So sanh 2 thiet ke:</span>
<span class="tok-comment">//   1. Naive Direct-Insert API (ghi thang tung ban ghi vao DB, khong chong trung)</span>
<span class="tok-comment">//   2. Buffered Batch + Idempotent Deduplication Worker (hang doi + gom lo + chong trung + backpressure)</span>
<span class="tok-comment">// Chay: node chay/pvbt-4-2-khung-45/03-ingest-burst-deepdive.mjs</span>

import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

<span class="tok-comment">// Tinh ly thuyet do dai hang doi cuc dai khi toc do den vuot toc do xa:</span>
<span class="tok-comment">//   L_max = max(0, (lambda_burst - mu_drain) * t_burst)</span>
function theoreticalPeakBacklog(lambdaBurst, muDrain, burstSec) {
  return Math.max(0, (lambdaBurst - muDrain) * burstSec);
}

<span class="tok-comment">// --- Thiet ke 1: Ghi truc tiep tung ban ghi (khong hang doi, khong chong trung) ---</span>
function simulateNaiveDirectInsert(events, dbSingleRowCapPerSec) {
  let accepted = 0;
  let dropped503 = 0;
  let storedRows = 0;
  let duplicateRowsStored = 0;
  const seenKeys = new Set();
  const perSecondCount = new Map();

  for (const ev of events) {
    const used = perSecondCount.get(ev.sec) ?? 0;
    if (used &gt;= dbSingleRowCapPerSec) {
      dropped503++;
      continue;
    }
    perSecondCount.set(ev.sec, used + 1);
    accepted++;
    storedRows++;
    const k = &#96;&#36;{ev.sensorId}:&#36;{ev.seq}&#96;;
    if (seenKeys.has(k)) {
      duplicateRowsStored++;
    } else {
      seenKeys.add(k);
    }
  }
  return { accepted, dropped503, storedRows, duplicateRowsStored };
}

<span class="tok-comment">// --- Thiet ke 2: Hang doi dem + gom lo + chong trung theo (sensorId, seq) + backpressure ---</span>
function simulateBufferedBatchPipeline(events, opts) {
  const { maxQueueSize, batchSize, dbBatchRowsPerSec, totalSeconds } = opts;
  const eventsBySec = new Map();
  for (const ev of events) {
    if (!eventsBySec.has(ev.sec)) eventsBySec.set(ev.sec, []);
    eventsBySec.get(ev.sec).push(ev);
  }

  const queue = [];
  const dedupStore = new Set();
  let enqueued = 0;
  let rejected429 = 0;
  let dbBatchTxCount = 0;
  let uniqueRowsCommitted = 0;
  let duplicatesSkipped = 0;
  let maxQueueDepthEndOfSec = 0;

  for (let sec = 0; sec &lt; totalSeconds; sec++) {
    <span class="tok-comment">// 1. Nhan luong su kien cua giay thu sec voi backpressure (429 Retry-After)</span>
    const incoming = eventsBySec.get(sec) ?? [];
    for (const ev of incoming) {
      if (queue.length &gt;= maxQueueSize) {
        rejected429++;
      } else {
        queue.push(ev);
        enqueued++;
      }
    }

    <span class="tok-comment">// 2. Worker xa hang doi theo lo (batch flush) trong han muc ghi lo cua DB</span>
    let budget = dbBatchRowsPerSec;
    while (queue.length &gt; 0 &amp;&amp; budget &gt; 0) {
      const take = Math.min(batchSize, queue.length, budget);
      const batch = queue.splice(0, take);
      budget -= take;
      dbBatchTxCount++;

      for (const item of batch) {
        const key = &#96;&#36;{item.sensorId}:&#36;{item.seq}&#96;;
        if (dedupStore.has(key)) {
          duplicatesSkipped++;
        } else {
          dedupStore.add(key);
          uniqueRowsCommitted++;
        }
      }
    }

    if (queue.length &gt; maxQueueDepthEndOfSec) maxQueueDepthEndOfSec = queue.length;
  }

  return {
    enqueued,
    rejected429,
    dbBatchTxCount,
    uniqueRowsCommitted,
    duplicatesSkipped,
    maxQueueDepth: maxQueueDepthEndOfSec,
    remainingInQueue: queue.length,
  };
}

<span class="tok-comment">// --- 1. Bo kiem thu bien (assert) ---</span>
assert.equal(theoreticalPeakBacklog(12000, 8000, 5), 20000);
assert.equal(theoreticalPeakBacklog(4000, 8000, 5), 0);

const dupOnly = [
  { sec: 0, sensorId: 'LAB01-S1', seq: 101 },
  { sec: 0, sensorId: 'LAB01-S1', seq: 101 },
  { sec: 1, sensorId: 'LAB01-S1', seq: 101 },
];
const naiveDup = simulateNaiveDirectInsert(dupOnly, 100);
const pipeDup = simulateBufferedBatchPipeline(dupOnly, {
  maxQueueSize: 100, batchSize: 10, dbBatchRowsPerSec: 100, totalSeconds: 3,
});
assert.equal(naiveDup.duplicateRowsStored, 2);
assert.equal(pipeDup.uniqueRowsCommitted, 1);
assert.equal(pipeDup.duplicatesSkipped, 2);

const floodEvents = Array.from({ length: 15 }, (_, i) =&gt; ({ sec: 0, sensorId: 'S', seq: i }));
const pipeFull = simulateBufferedBatchPipeline(floodEvents, {
  maxQueueSize: 10, batchSize: 5, dbBatchRowsPerSec: 5, totalSeconds: 1,
});
assert.equal(pipeFull.rejected429, 5);
assert.equal(pipeFull.enqueued, 10);

console.log('OK 7/7 (Node.js Demo 3 - kiem thu cong thuc ton dong, chong trung va backpressure 429)');
console.log('');

<span class="tok-comment">// --- 2. Mo phong 10 giay co con sot tai (5s sot tai 2000/s + 5s thuong 400/s, 10% retry trung) ---</span>
const syntheticEvents = [];
let seqCounter = 1;
let lastRealEvent = null;
for (let sec = 0; sec &lt; 10; sec++) {
  const rate = sec &lt; 5 ? 2000 : 400;
  for (let i = 0; i &lt; rate; i++) {
    const isDup = (i % 10 === 9) &amp;&amp; lastRealEvent !== null;
    if (isDup) {
      syntheticEvents.push({ sec, sensorId: lastRealEvent.sensorId, seq: lastRealEvent.seq });
    } else {
      const ev = { sec, sensorId: &#96;LAB-&#36;{(i % 40) + 1}&#96;, seq: seqCounter++ };
      syntheticEvents.push(ev);
      lastRealEvent = ev;
    }
  }
}

const expectedPeakBacklog = theoreticalPeakBacklog(2000, 1400, 5);

const t0 = performance.now();
const resNaive = simulateNaiveDirectInsert(syntheticEvents, 800);
const resPipe = simulateBufferedBatchPipeline(syntheticEvents, {
  maxQueueSize: 5000,
  batchSize: 100,
  dbBatchRowsPerSec: 1400,
  totalSeconds: 10,
});
const elapsedMs = (performance.now() - t0).toFixed(2);

console.log(&#96;=== MO PHONG CON SOT TAI 10 GIAY (&#36;{syntheticEvents.length} su kien, 10% retry trung) ===&#96;);
console.log(&#96;  Cong thuc ly thuyet L_max = (2000 - 1400) x 5 = &#36;{expectedPeakBacklog} su kien trong hang doi&#96;);
console.log(&#96;  Thoi gian mo phong (1 lan chay tren may soan): &#36;{elapsedMs} ms&#96;);
console.log('');
console.log('1) Thiet ke 1 - Ghi thang tung ban ghi vao DB (tran 800 row/s):');
console.log(&#96;   Nhan thanh cong : &#36;{resNaive.accepted} | Bi rot 503     : &#36;{resNaive.dropped503}&#96;);
console.log(&#96;   Dong ghi DB     : &#36;{resNaive.storedRows} | Dong bi trung  : &#36;{resNaive.duplicateRowsStored}&#96;);
console.log('');
console.log('2) Thiet ke 2 - Queue + Batch 100 + Chong trung + Backpressure (tran batch 1.400 row/s):');
console.log(&#96;   Vao hang doi    : &#36;{resPipe.enqueued} | Bi chan 429    : &#36;{resPipe.rejected429}&#96;);
console.log(&#96;   Do sau hang doi : dinh &#36;{resPipe.maxQueueDepth} (khop ly thuyet &#36;{expectedPeakBacklog}) | Con ton sau 10s: &#36;{resPipe.remainingInQueue}&#96;);
console.log(&#96;   So giao dich DB : &#36;{resPipe.dbBatchTxCount} batch tx (giam ~100x so voi ghi le)&#96;);
console.log(&#96;   Dong duy nhat   : &#36;{resPipe.uniqueRowsCommitted} | Trung da loai  : &#36;{resPipe.duplicatesSkipped}&#96;);</code></pre>

<div class="out">OK 7/7 (Node.js Demo 3 - kiem thu cong thuc ton dong, chong trung va backpressure 429)

=== MO PHONG CON SOT TAI 10 GIAY (12000 su kien, 10% retry trung) ===
  Cong thuc ly thuyet L_max = (2000 - 1400) x 5 = 3000 su kien trong hang doi
  Thoi gian mo phong (1 lan chay tren may soan): 6.01 ms

1) Thiet ke 1 - Ghi thang tung ban ghi vao DB (tran 800 row/s):
   Nhan thanh cong : 6000 | Bi rot 503     : 6000
   Dong ghi DB     : 6000 | Dong bi trung  : 600

2) Thiet ke 2 - Queue + Batch 100 + Chong trung + Backpressure (tran batch 1.400 row/s):
   Vao hang doi    : 12000 | Bi chan 429    : 0
   Do sau hang doi : dinh 3000 (khop ly thuyet 3000) | Con ton sau 10s: 0
   So giao dich DB : 120 batch tx (giam ~100x so voi ghi le)
   Dong duy nhat   : 10800 | Trung da loai  : 1200</div>

<p>Đọc kỹ kết quả đó (một lần chạy trên máy soạn: macOS arm64, Node v26.8.1 — thời gian mili-giây trên máy bạn sẽ khác). Thiết kế ghi thẳng từng dòng làm rớt tới <strong>6.000/12.000 sự kiện</strong> bằng lỗi 503 mà vẫn ghi nhầm <strong>600 dòng trùng lặp</strong> vào CSDL. Thiết kế có hàng đợi đệm + gom lô 100 chạm đúng đỉnh lý thuyết <strong>3.000 sự kiện</strong>, xả sạch về <code>0</code> sau 10 giây, giảm đúng 100 lần số giao dịch DB so với 12.000 lượt ghi lẻ (còn <code>120</code> batch tx), ghi đủ <code>10.800</code> bản ghi duy nhất và lọc sạch <code>1.200</code> gói thử lại trùng.</p>

<h3>6. Bước 7 (Phút 37–42): Kết bằng rủi ro, đánh đổi và cải tiến tiếp theo</h3>
<p><strong>Liên tưởng đời thường:</strong> kết thúc buổi phỏng vấn ở phút 42 bằng câu "em trình bày xong rồi ạ" giống như phi công nộp kế hoạch bay mà quên báo vùng giông bão và phương án dự phòng nhiên liệu. Bước 7 chính là <strong>5 phút họp an toàn trước giờ cất cánh</strong>: bạn chủ động chỉ ra chỗ hệ thống vẫn có thể gãy, cái giá mình chấp nhận đánh đổi, và bước nâng cấp tiếp theo khi lưu lượng tăng 10 lần.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhịp 1 · Phút 37–38</span><span class="lz-t">Gọi tên SPOF &amp; giới hạn</span><span class="lz-d">Chỉ thẳng vào nút PostgreSQL chính hoặc broker hàng đợi và nêu ngưỡng gãy của nó.</span></div>
<div class="lz-step"><span class="lz-k">Nhịp 2 · Phút 38–39</span><span class="lz-t">Rủi ro vận hành &amp; deploy</span><span class="lz-d">Nói về deploy lỗi, trễ worker (consumer lag), kiểm bản sao lưu và cách hạ cấp êm.</span></div>
<div class="lz-step"><span class="lz-k">Nhịp 3 · Phút 39–41</span><span class="lz-t">Bảng đánh đổi rõ ràng</span><span class="lz-d">Gọi tên 3 quyết định nơi bạn đánh đổi độ trễ, độ tươi hoặc chi phí để lấy ổn định.</span></div>
<div class="lz-step"><span class="lz-k">Nhịp 4 · Phút 41–42</span><span class="lz-t">Cải tiến &amp; chỉ số SLI</span><span class="lz-d">Nêu 3 chỉ số giám sát trực tiếp (p99 ingest, độ trễ queue, tỉ lệ rớt) và lộ trình lên 10×.</span></div>
</div>

<p>Chốt gọn <strong>bảng đánh đổi (trade-offs)</strong> bằng lời (hoặc ghi 4 dòng ngắn lên bảng) để người phỏng vấn thấy bạn chọn có chủ đích chứ không theo trào lưu:</p>

<table>
<thead>
<tr><th>Quyết định thiết kế</th><th>Thứ ta được</th><th>Cái giá phải trả</th><th>Khi nào đổi ngược lại?</th></tr>
</thead>
<tbody>
<tr><td><strong>Hàng đợi bất đồng bộ + Gom lô 100</strong> thay vì ghi thẳng DB</td><td>Hấp thụ cơn sốt 3×, giảm ~100× giao dịch DB, ghi đĩa êm.</td><td>Thêm 1–3 giây độ trễ hiển thị và thêm tầng hàng đợi phải vận hành.</td><td>Nếu có công tắc ngắt điện khẩn cần xác nhận ghi đồng bộ dưới 100 ms.</td></tr>
<tr><td><strong><code>202 Accepted</code> + Chống trùng</strong> thay vì ép client đảm bảo gửi đúng 1 lần</td><td>Firmware cảm biến đơn giản; thử lại qua Wi-Fi chập chờn vẫn an toàn.</td><td>Phải duy trì khoá duy nhất <code>(sensor_id, seq)</code> trên các phân vùng nóng.</td><td>Không bỏ chống trùng; ở quy mô lớn hơn thì thêm lớp lọc Redis có cửa sổ thời gian.</td></tr>
<tr><td><strong>Giữ raw 7 ngày + rollup 1 phút 30 ngày</strong> thay vì raw 30 ngày</td><td>Kéo DB nóng từ <code>2.073,6 GB</code> xuống <code>587,5 GB</code> (nhỏ hơn 3,5×).</td><td>Biểu đồ quá 7 ngày không thấy xung đột biến 5 giây nếu không tải từ kho lạnh R2.</td><td>Nếu quy định kiểm toán lab bắt buộc truy vấn tức thì mức 5 giây trong 90 ngày.</td></tr>
<tr><td><strong>Áp lực ngược <code>429 Retry-After</code></strong> thay vì hàng đợi phình vô hạn</td><td>Bảo vệ RAM của API và queue khỏi chết OOM; cổng cơ sở tự đệm cục bộ.</td><td>Cổng thu ở cơ sở phải có bộ đệm vòng cục bộ và thử lại có giãn cách ngẫu nhiên.</td><td>Nếu cảm biến đời cũ không biết thử lại, đặt thêm một tầng thu biên có đĩa bền cục bộ.</td></tr>
</tbody>
</table>

<h4>Sự cố thật ngoài đời &amp; góc kẻ xấu cho Bước 7</h4>
<ul>
<li><strong>Vì sao Bước 7 luôn ăn điểm khi nhắc rủi ro deploy &amp; vận hành — sự cố mẫu của chính <code>notes.example</code>:</strong> ngày <strong>23/01/2026</strong> và <strong>26/01/2026</strong>, hai quy trình deploy tự chạy khi push lên <code>main</code> đua nhau, làm schema CSDL đi sau ảnh backend mới (feed trả lỗi 500) rồi làm container chết <code>Exited (137)</code> và sinh container mồ côi — cách sửa là bỏ deploy-khi-push, gom về một script chạy tuần tự duy nhất. Ngày <strong>10/03/2026</strong>, build ảnh backend bằng nhầm Dockerfile (nền Alpine/musl cho engine Prisma glibc) khiến build xanh, đẩy xanh, tráo xanh nhưng backend khởi động lại vô tận, <strong>API chết 502 khoảng bảy phút</strong> ("build xanh không có nghĩa là ảnh chạy được"); trước đó ngày <strong>22/01/2026</strong> một bản build dựng dở không gắn <code>/api/v1/tags</code> gây lỗi 404 — kéo theo cửa kiểm sau deploy (smoke-test). Nêu đúng ba chốt <strong>migration chạy trước theo kiểu expand-contract (thêm cột mới trước, chuyển mã sau, rồi mới xoá cột cũ), deploy tuần tự, và smoke-test chặn 404/502</strong> ở Bước 7 cho thấy bạn đã va chạm vận hành thật.</li>
<li><strong>Hạ cấp êm (graceful degradation) từ kinh nghiệm mẫu:</strong> giống cách cổng LLM nhiều nhà cung cấp của <code>notes.example</code> tự chuyển chuỗi dự phòng và bật "cầu dao" (circuit breaker — nghỉ cổng lỗi 401/403 trong 10 phút, cứ 30 giây dò lại), ở Bước 7 của LabFlow Telemetry bạn nên nói rõ: nếu Redis chết, API <code>/latest</code> tạm đọc phân vùng ngày mới nhất kèm giới hạn tần suất ngắn thay vì làm trắng trang cả dashboard.</li>
<li><strong>Kiểm chứng phục hồi — sự cố GitLab.com (31/01/2017):</strong> trong báo cáo postmortem (báo cáo phân tích sau sự cố) chính thức ngày 10/02/2017 của GitLab, độ trễ nhân bản (replication lag) dưới tải cao cộng với nhiều tuyến sao lưu hỏng âm thầm đã biến một thao tác nhầm thành nhiều giờ ngừng dịch vụ và mất dữ liệu. Đừng bao giờ vẽ cái hộp "Replica / Backup" ở Bước 5 mà quên chốt ở Bước 7 rằng bản sao lưu phải được diễn tập khôi phục định kỳ và phải có cảnh báo độ trễ nhân bản.</li>
<li><strong>Góc kẻ xấu (đầu độc dữ liệu cảm biến &amp; tấn công từ chối dịch vụ vào đường ghi):</strong> một endpoint <code>POST /v1/telemetry/batch</code> mở rộng là mục tiêu rất hấp dẫn. Kẻ xấu đánh cắp được một khoá dùng chung có thể: (1) dội gói giả để làm đầy hàng đợi, kích hoạt <code>429</code> chặn các phòng lab thật (DoS — từ chối dịch vụ), (2) gửi dấu thời gian lùi về năm 2019 để phá cơ chế định tuyến phân vùng ngày hoặc làm bẩn biểu đồ, hoặc (3) đẩy payload JSON lồng sâu nhiều megabyte để đốt sạch CPU giải mã của Node.js. <strong>Cách phòng cụ thể cần gọi tên ở Bước 7:</strong> cấp token giới hạn phạm vi hoặc mTLS (mutual TLS — xác thực chứng chỉ hai chiều) riêng cho từng cổng cơ sở (lộ một cổng thì thu hồi đúng cổng đó, không ảnh hưởng 49 cơ sở còn lại), siết trần kích thước body (vd 128 KB) và kiểm schema ngay ở cửa vào, từ chối dấu thời gian lệch quá <code>±5 phút</code> rồi cách ly gói bẩn sang hàng đợi thư chết (Dead-Letter Queue — DLQ), và đặt rate limit (giới hạn tần suất) theo từng cổng cơ sở. Về trung thực phỏng vấn: không học vẹt bộ đề rò rỉ hay dùng công cụ AI ẩn trong lúc gọi thật — hãy dùng AI trung thực lúc <em>tự luyện trước</em> để bấm giờ 7 bước và bắt bẻ giả định của chính mình.</li>
</ul>

<div class="callout warn">
<p><strong>Nếu… phút thứ 9 người phỏng vấn bảo "Bỏ qua API đi, sang thẳng mô hình dữ liệu nhé" thì sao?</strong> Trả lời gọn ngay: <em>"Dạ vâng, em chỉ giữ giả định là có endpoint POST gom lô kèm số thứ tự <code>seq</code> chống trùng và hai endpoint GET đọc trạng thái/biểu đồ, rồi đi thẳng vào bảng và phân vùng ạ."</em> Bạn giữ nguyên giả định sống còn chỉ trong 10 giây mà vẫn thuận theo cú lái.</p>
<p><strong>Nếu… tới phút 20 bạn tự phát hiện phép nhân ở Bước 2 bị lệch 2 lần thì sao?</strong> Chủ động sửa bình tĩnh trong một câu: <em>"Em xin đính chính nhanh: 69 GB/ngày nhân 7 ngày là khoảng 484 GB chứ không phải 240 GB — vẫn nằm gọn trong một cụm PostgreSQL chia phân vùng ngày nên kiến trúc giữ nguyên ạ."</em> Tự phát hiện và sửa sai không hoảng loạn là tín hiệu rất tốt.</p>
<p><strong>Nếu… HLD xong ở phút 30 và bạn chỉ còn 12 phút làm việc thì sao?</strong> Tuyệt đối không bỏ trắng Bước 7! Nén Bước 6 xuống <strong>8 phút tập trung</strong> vào đúng một chỗ gãy lớn nhất, rồi vẫn giữ trọn <strong>4 phút cuối (phút 38–42)</strong> cho SPOF, đánh đổi và chỉ số giám sát SLI.</p>
<p><strong>Nếu… phút 25 bạn nêu 3 lựa chọn đào sâu mà người phỏng vấn đáp "Tuỳ em — em dẫn đi" thì sao?</strong> Đừng ngập ngừng 20 giây. Chốt ngay lựa chọn #1 của bạn: <em>"Dạ vậy em đi sâu vào đệm chống dồn tải và chống trùng gói trước vì 12.000 write/s lúc đỉnh là chỗ bản thiết kế đơn giản gãy đầu tiên."</em></p>
</div>

<h4>Tự chấm buổi luyện 45 phút qua đủ 7 bước (Python + numpy)</h4>
<p>Sau mỗi buổi bấm giờ tự luyện, hãy chấm từng bước từ 1 đến 4 bằng bộ tính điểm có trọng số dưới đây (<code>.venv/bin/python chay/pvbt-4-2-khung-45/04-closing-readiness-scorer.py</code>). Lưu ý: các trọng số này là <em>mô hình giả định phục vụ tự luyện</em> để thấy rõ vì sao bỏ Bước 7 hoặc làm nông Bước 6 sẽ kéo tụt toàn bài — không phải công thức chấm nội bộ của công ty nào:</p>

<pre><code class="language-python"><span class="tok-comment"># 04-closing-readiness-scorer.py</span>
<span class="tok-comment"># Phieu tu cham 7 buoc cua khung 45 phut (thang 1..4 moi buoc, trong so cho tung pha).</span>
<span class="tok-comment"># Dung numpy de tinh diem tong hop va bat buoc goi ten khau yeu nhat.</span>
<span class="tok-comment"># Luu y: mo hinh gia dinh phuc vu tu luyen, KHONG phai cong thuc cham noi bo cua cong ty nao.</span>
<span class="tok-comment"># Chay: .venv/bin/python chay/pvbt-4-2-khung-45/04-closing-readiness-scorer.py</span>

import numpy as np

np.set_printoptions(precision=2, suppress=True)

STAGE_LABELS = [
    "S1 Yeu cau &amp; pham vi",
    "S2 Uoc luong co gia dinh",
    "S3 Hop dong API",
    "S4 Mo hinh du lieu",
    "S5 Thiet ke tong the",
    "S6 Dao sau 1 nut that",
    "S7 Rui ro, danh doi &amp; cai tien",
]

<span class="tok-comment"># Trong so phan anh do nang cua tung buoc trong 45 phut (tong = 1.00):</span>
<span class="tok-comment"># Dao sau (S6: 0.28) va Ket rui ro/danh doi (S7: 0.16) chiem 44% tong tin hieu</span>
WEIGHTS = np.array([0.12, 0.10, 0.10, 0.12, 0.12, 0.28, 0.16])
assert abs(float(np.sum(WEIGHTS)) - 1.0) &lt; 1e-9


def score_mock_run(name, scores_list):
    vec = np.array(scores_list, dtype=float)
    assert vec.shape == (7,), "Can dung 7 diem cho S1..S7"
    assert np.all((vec &gt;= 1.0) &amp; (vec &lt;= 4.0)), "Diem moi buoc nam trong 1..4"

    weighted = float(np.dot(vec, WEIGHTS))
    min_score = float(np.min(vec))
    weak_indices = np.where(vec == min_score)[0]
    weak_stages = [STAGE_LABELS[i] for i in weak_indices]

    if min_score &lt;= 1.0 or weighted &lt; 2.2:
        band = "Chua dat (co lo hong nghiem trong — can sua ngay khau yeu nhat)"
    elif weighted &gt;= 3.0 and vec[5] &gt;= 3.0 and vec[6] &gt;= 3.0 and min_score &gt;= 2.0:
        band = "Tin hieu Mid-Level / SDE II (tron 7 buoc, dao sau va ket rui ro ro)"
    else:
        band = "Tin hieu New Grad / Entry-Level (mach lac, can nang do sau S6 va ket S7)"

    return {
        "name": name,
        "weighted": weighted,
        "min_score": min_score,
        "weak_stages": weak_stages,
        "band": band,
    }


<span class="tok-comment"># --- 1. Kiem thu logic cham diem (assert) ---</span>
r_fail = score_mock_run("Test Fail", [3, 3, 3, 3, 3, 1, 1])
assert r_fail["band"].startswith("Chua dat")

r_ng = score_mock_run("Test NG", [3, 2, 2, 3, 3, 2, 2])
assert r_ng["band"].startswith("Tin hieu New Grad")

r_mid = score_mock_run("Test Mid", [3, 3, 3, 3, 3, 3, 3])
assert abs(r_mid["weighted"] - 3.0) &lt; 1e-9
assert r_mid["band"].startswith("Tin hieu Mid-Level")

<span class="tok-comment"># Kiem chung tinh tay: [3, 3, 2, 3, 3, 3, 3] -&gt; 3 - 0.10*1 = 2.90</span>
r_hand = score_mock_run("Test Hand", [3, 3, 2, 3, 3, 3, 3])
assert abs(r_hand["weighted"] - 2.90) &lt; 1e-9

print("OK 6/6 (Python/numpy Demo 4 - kiem thu phieu tu cham 7 buoc co trong so)")
print()

<span class="tok-comment"># --- 2. Cham 3 ban ghi am mau + 1 mau tu cham cua nguoi hoc ---</span>
profiles = [
    (
        "Mau A - Thoi quen 4 buoc junior (bo API chi tiet, quen ket rui ro S7)",
        [3, 2, 1, 2, 3, 2, 1],
    ),
    (
        "Mau B - Ve du 6 buoc nhung chay lo gio, dut ganh o phut 42 (khong S7)",
        [3, 3, 3, 3, 3, 3, 1],
    ),
    (
        "Mau C - Tron 7 buoc (uoc luong ro gia dinh, dao sau batch/dedup, chot rui ro)",
        [3, 3, 3, 3, 3, 4, 3],
    ),
    (
        "Mau tu cham cua ban (sua 7 con so sau buoi mock 45 phut tiep theo)",
        [3, 2, 3, 3, 3, 2, 2],
    ),
]

print("=== PHIEU TU CHAM KHUNG 45 PHUT (7 BUOC, THANG 1..4, DU LIEU GIA DINH) ===")
for name, sc in profiles:
    res = score_mock_run(name, sc)
    print(f"* {res['name']}")
    print(f"  Diem 7 buoc    : {sc} -&gt; Diem co trong so = {res['weighted']:.2f}/4.00")
    print(f"  Khau yeu nhat  : {res['min_score']:.0f}/4 ({', '.join(res['weak_stages'])})")
    print(f"  Ket luan luyen : {res['band']}")
    print()</code></pre>

<div class="out">OK 6/6 (Python/numpy Demo 4 - kiem thu phieu tu cham 7 buoc co trong so)

=== PHIEU TU CHAM KHUNG 45 PHUT (7 BUOC, THANG 1..4, DU LIEU GIA DINH) ===
* Mau A - Thoi quen 4 buoc junior (bo API chi tiet, quen ket rui ro S7)
  Diem 7 buoc    : [3, 2, 1, 2, 3, 2, 1] -&gt; Diem co trong so = 1.98/4.00
  Khau yeu nhat  : 1/4 (S3 Hop dong API, S7 Rui ro, danh doi &amp; cai tien)
  Ket luan luyen : Chua dat (co lo hong nghiem trong — can sua ngay khau yeu nhat)

* Mau B - Ve du 6 buoc nhung chay lo gio, dut ganh o phut 42 (khong S7)
  Diem 7 buoc    : [3, 3, 3, 3, 3, 3, 1] -&gt; Diem co trong so = 2.68/4.00
  Khau yeu nhat  : 1/4 (S7 Rui ro, danh doi &amp; cai tien)
  Ket luan luyen : Chua dat (co lo hong nghiem trong — can sua ngay khau yeu nhat)

* Mau C - Tron 7 buoc (uoc luong ro gia dinh, dao sau batch/dedup, chot rui ro)
  Diem 7 buoc    : [3, 3, 3, 3, 3, 4, 3] -&gt; Diem co trong so = 3.28/4.00
  Khau yeu nhat  : 3/4 (S1 Yeu cau &amp; pham vi, S2 Uoc luong co gia dinh, S3 Hop dong API, S4 Mo hinh du lieu, S5 Thiet ke tong the, S7 Rui ro, danh doi &amp; cai tien)
  Ket luan luyen : Tin hieu Mid-Level / SDE II (tron 7 buoc, dao sau va ket rui ro ro)

* Mau tu cham cua ban (sua 7 con so sau buoi mock 45 phut tiep theo)
  Diem 7 buoc    : [3, 2, 3, 3, 3, 2, 2] -&gt; Diem co trong so = 2.46/4.00
  Khau yeu nhat  : 2/4 (S2 Uoc luong co gia dinh, S6 Dao sau 1 nut that, S7 Rui ro, danh doi &amp; cai tien)
  Ket luan luyen : Tin hieu New Grad / Entry-Level (mach lac, can nang do sau S6 va ket S7)</div>

<h3>Ở công ty làm thế nào</h3>
<p>Theo trang hướng dẫn phỏng vấn chính thức của Amazon, Google, Meta và Microsoft, người phỏng vấn chấm vòng System Design bằng phiếu ghi chép có bằng chứng cụ thể viết ngay sau buổi gọi — không bao giờ chỉ nhìn vào ảnh chụp bảng trắng cuối giờ. Điều nổi bật nhất trong hồ sơ nộp lên buổi họp tổng hợp hay hội đồng tuyển dụng là <strong>khả năng làm chủ nhịp 45 phút</strong>: ứng viên có tự chốt phạm vi trước khi vẽ không, ước lượng có gắn giả định rõ không, có tách bạch hợp đồng API – dữ liệu – kiến trúc tổng thể không, có đào sâu đúng chỗ gãy thật thay vì lan man không, và có chừa được 5 phút cuối để gọi tên rủi ro, đánh đổi và chỉ số giám sát không? Một vòng đi trọn 7 bước gọn gàng, trung thực với cái giá phải trả luôn ghi điểm mạnh hơn rất nhiều so với một bản vẽ khổng lồ bị cắt ngang giữa câu.</p>

<div class="note-ct"><strong>Cầu nối dự án mẫu:</strong> mảnh thu nhận cảm biến IoT của <strong>LabFlow</strong> cho bạn trực giác về Bước 3–6 (gom lô HTTP, cache Redis trạng thái mới nhất, phân vùng ngày trên PostgreSQL), còn những sự cố Minh gặp trên notes.example<strong><code></code></strong> (đua deploy ngày 23/01 &amp; 26/01/2026, lỗi 502 bảy phút ngày 10/03/2026 vì sai libc, smoke-test chặn 404 ngày 22/01/2026, và cầu dao cổng LLM) chính là chất liệu Bước 7 cực đắt mà người chỉ đọc sơ đồ sách giáo khoa không thể tự bịa ra.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Dưới đây là cách người phỏng vấn kiểm tra khung 7 bước 45 phút qua bốn mức kinh nghiệm:</p>

<ol>
<li><strong>Mức Intern / OJT — "Em có 45 phút để thiết kế hệ thống thu dữ liệu cảm biến LabFlow. Em chia giờ thế nào để không bị sa lầy vào vẽ bảng CSDL?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Em dành 5 phút chốt 3 luồng chính và cắt đăng nhập/CRUD khỏi phạm vi, 4 phút ước lượng QPS và dung lượng có nói rõ giả định, 10 phút tổng cho 2–3 API cốt lõi và bảng dữ liệu chính, 6 phút nối xong kiến trúc tổng thể ở phút 25, rồi bảo vệ 12 phút đào sâu đúng một nút thắt và 5 phút kết bằng rủi ro, đánh đổi."</li>
  <li><em>Câu đào sâu "vì sao" tiếp theo:</em> "Vì sao em tách riêng Bước 3 (API) và Bước 4 (Dữ liệu) trước khi vẽ sơ đồ tổng thể?" (Kiểm xem bạn có hiểu payload sai hoặc thiếu khoá chống trùng sẽ làm hỏng cả sơ đồ hộp phía sau không.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Mất 15 phút vẽ 12 bảng CSDL và phân quyền người dùng trước khi vẽ mũi tên dữ liệu đầu tiên.</li>
  </ul>
</li>
<li><strong>Mức Fresher / New Grad — "Ở Bước 2 em ước lượng đỉnh 12.000 write/s và 2 TB dữ liệu nóng. Nếu có đúng MỘT giả định sai lệch 5 lần, giả định nào làm đổi kiến trúc mạnh nhất?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Chu kỳ gửi <code>T</code>. Nếu giảm từ 5 giây xuống 1 giây, ghi đỉnh nhảy lên 60.000 write/s và dữ liệu thô 30 ngày vọt quá 10 TB — vượt ngưỡng một cụm PostgreSQL đơn, buộc phải chuyển sang cụm ghi phân mảnh / CSDL chuỗi thời gian và siết giữ raw 7 ngày + bảng gộp 1 phút."</li>
  <li><em>Câu đào sâu "vì sao" tiếp theo:</em> "Còn vì sao băng thông (2,4 MB/s) lại KHÔNG phải yếu tố quyết định kiến trúc ở bài này?" (Kiểm khả năng phân biệt nút thắt đường truyền mạng với nút thắt khuếch đại ghi đĩa / IOPS — Input/Output Operations Per Second, số thao tác đọc/ghi đĩa mỗi giây của CSDL.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Tính xong QPS và dung lượng rồi bỏ đó, lúc chọn CSDL/cache không hề nhắc lại một con số nào.</li>
  </ul>
</li>
<li><strong>Mức 1–2 năm kinh nghiệm (tiệm cận Mid-Level / SDE II) — "Phút 25 em vẽ xong HLD và thấy 3 hướng đào sâu: cơn sốt ghi, đẩy realtime ra dashboard, và lưu trữ lạnh. Em chọn ĐÚNG MỘT hướng nào và chứng minh hàng đợi không chết OOM ra sao?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Em chọn cơn sốt ghi kèm chống trùng vì 12.000 write/s là chỗ DB gãy đầu tiên và cảm biến thử lại dễ làm sai số liệu. Em tính cỡ hàng đợi bằng <code>L<sub>max</sub> = (λ<sub>burst</sub> − μ<sub>drain</sub>) × t<sub>burst</sub></code>, ghi gom lô 100 dòng kèm <code>ON CONFLICT DO NOTHING</code> trên <code>(sensor_id, seq, recorded_at)</code>, và đặt ngưỡng cao trả <code>429 Retry-After</code> để API không bao giờ phình RAM chết OOM."</li>
  <li><em>Câu đào sâu "vì sao" tiếp theo:</em> "Nếu cơn sốt kéo dài 10 phút thay vì 5 giây và hàng đợi luôn chạm ngưỡng cao thì hệ thống phản ứng thế nào?" (Xoáy vào đệm cục bộ ở cổng biên, ưu tiên giữ chỉ số cảnh báo an toàn trước chỉ số thường, và tự động mở thêm worker.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Chỉ nói "đặt Kafka vào là chịu tải vô hạn" mà không tính độ trễ xả, kích thước lô, khoá chống trùng hay áp lực ngược.</li>
  </ul>
</li>
<li><strong>Mức 3+ năm kinh nghiệm — "Đã tới phút 37. Em kết lại bản thiết kế: rủi ro lớn nhất khi lên production là gì, em chấp nhận đánh đổi gì, và chỉ số nào sẽ gọi on-call (kỹ sư trực sự cố) dậy nửa đêm?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Ba rủi ro lớn: (1) nút PostgreSQL chính là SPOF và có thể trễ nhân bản khi chuyển dự phòng; (2) deploy sai schema hoặc sai ảnh container làm chết đường ghi — chặn bằng migration chạy trước (expand-contract), deploy tuần tự và smoke-test sau deploy; (3) lộ token cổng cơ sở gây dội gói giả — chặn bằng token riêng theo cổng, kiểm giới hạn body/lệch giờ và cách ly gói bẩn vào DLQ. Đánh đổi chính: chấp nhận trễ 1–3 giây để giảm 100× giao dịch DB, và giữ raw 7 ngày + rollup 30 ngày để giảm 3,5× dung lượng nóng. Chỉ số on-call: p99 đường ghi, tuổi trễ hàng đợi (consumer lag), tỉ lệ 429/5xx và trạng thái job đẩy kho lạnh."</li>
  <li><em>Câu đào sâu "vì sao" tiếp theo:</em> "Làm sao em chắc chắn kho lưu trữ lạnh và bản sao lưu DB khôi phục được thật trước khi sự cố xảy ra?" (Gắn thẳng bài học postmortem GitLab 2017: tự động hoá diễn tập khôi phục định kỳ.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Chỉ chốt "em gắn Prometheus và Grafana" mà không nêu chỉ số cụ thể, kịch bản hỏng hay đánh đổi nào.</li>
  </ul>
</li>
</ol>

<p>Áp dụng ngay khung 7 bước này vào ba đề mẫu kinh điển mức new grad/mid ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-3-de-mau">Bài 4.3 (Rate Limiter, Dịch vụ thông báo, Hệ đặt phòng LabFlow)</a>, đi tiếp sang Thiết kế hướng đối tượng / mức thấp ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-4-object-design">Bài 4.4</a>, học tính năng lực phần cứng sâu kiểu SRE ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-3-nalsd">Bài 5.3 (NALSD)</a>, hoặc xem trước buổi mô phỏng 45 phút trọn vẹn có chấm điểm ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-2-mock-design">Bài 11.2</a> cùng lộ trình <a href="/roadmap/system-design">/roadmap/system-design</a> và <a href="/roadmap/backend">/roadmap/backend</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/pvbt-4-2-khung-45/01-stage-pacing-tracker.mjs</code>. Thử sửa lệnh gọi <code>suggestMidRunRecovery('S2', 12)</code> thành tình huống kết thúc Bước 3 ở phút <code>18</code> (<code>suggestMidRunRecovery('S3', 18)</code>) rồi chạy lại để xem cần rút gọn những bước nào nhằm bảo vệ Bước 6 và Bước 7.</li>
<li>Chạy <code>.venv/bin/python chay/pvbt-4-2-khung-45/02-assumption-estimator.py</code>. Tự thêm nhãn thứ 5 vào danh sách <code>scenario_names</code> và dòng thứ 5 tương ứng vào mảng <code>params</code> cho quy mô 10 trường (<code>4000.0</code> cảm biến, chu kỳ <code>5.0</code>s, đỉnh <code>3.0</code>, <code>200.0</code> byte, <code>30.0</code> ngày) rồi chạy lại để kiểm tra xem nó rơi vào nhóm kiến trúc nào.</li>
<li>Chạy <code>node chay/pvbt-4-2-khung-45/03-ingest-burst-deepdive.mjs</code>. Hạ <code>maxQueueSize</code> từ <code>5000</code> xuống <code>2000</code> rồi chạy lại để tận mắt thấy <code>rejected429</code> tự bật lên chặn tải thừa thay vì để hàng đợi phình quá <code>2000</code>.</li>
<li>Chạy <code>.venv/bin/python chay/pvbt-4-2-khung-45/04-closing-readiness-scorer.py</code>. Bấm đồng hồ 45 phút thật, nói thành tiếng trọn 7 bước cho một tính năng trong dự án của bạn, sửa 7 con số trong hồ sơ thứ 4 (<code>Mau tu cham cua ban</code>), và ghi ra đúng 1 bước yếu nhất để sửa ngay ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-3-de-mau">Bài 4.3</a>.</li>
</ol>
<p><strong>Đạt khi:</strong> cả bốn chương trình trong <code>chay/pvbt-4-2-khung-45/</code> chạy xanh toàn bộ kiểm thử (<code>OK 6/6</code> và <code>OK 7/7</code>), bạn đã thấy <code>rejected429 &gt; 0</code> khi hạ <code>maxQueueSize</code> xuống <code>2000</code> ở Demo 3, và đã tự chấm xong bộ 7 điểm kèm khâu yếu nhất từ Demo 4.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">7-Stage 45-Min Playbook (khung 7 bước 45 phút)</span><span class="v">Trình tự phỏng vấn chuẩn hoá: Yêu cầu, Ước lượng, API, Dữ liệu, Tổng thể, Đào sâu 1 nút thắt, và Kết bằng rủi ro &amp; đánh đổi.</span></div>
<div class="kv"><span class="k">Explicit-Assumption Estimation (ước lượng có giả định nói rõ)</span><span class="v">Nói thành tiếng mọi giả định đầu vào trước khi tính QPS/dung lượng để ranh giới kiến trúc minh bạch và dễ đổi khi bị bẻ lái.</span></div>
<div class="kv"><span class="k">Hard Checkpoint (mốc chốt giờ cứng — Phút 25 / Phút 37)</span><span class="v">Hai mốc báo thức cố định: xong HLD chậm nhất ở phút 25 và chuyển sang chốt rủi ro/đánh đổi ở phút 37.</span></div>
<div class="kv"><span class="k">Backpressure (áp lực ngược — 429 Retry-After)</span><span class="v">Từ chối gọn gói mới khi hàng đợi chạm ngưỡng cao để tầng thu nhận không phình RAM chết OOM trong cơn sốt kéo dài.</span></div>
<div class="kv"><span class="k">Idempotent Deduplication (chống trùng bất biến)</span><span class="v">Dùng khoá ổn định như <code>(sensor_id, seq)</code> cùng <code>ON CONFLICT DO NOTHING</code> để cảm biến gửi lặp không làm trùng dữ liệu.</span></div>
<div class="kv"><span class="k">Time Partitioning &amp; Rollup (phân vùng theo ngày &amp; bảng gộp)</span><span class="v">Chia bảng dữ liệu thô theo ngày để xoá nhanh không gây phình MVCC, kết hợp bảng tổng hợp 1 phút để thu nhỏ DB nóng.</span></div>
<div class="kv"><span class="k">Dead-Letter Queue — DLQ (hàng đợi thư chết)</span><span class="v">Nơi cách ly gói lỗi định dạng, lệch giờ hoặc độc hại để chúng không làm kẹt luồng xử lý của các cảm biến sạch.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Khung 7 bước 45 phút nâng cấp thói quen 4 bước mức junior bằng cách tách riêng cửa sổ cho <strong>Hợp đồng API</strong>, <strong>Mô hình dữ liệu</strong>, <strong>Đào sâu đúng một nút thắt</strong> và <strong>Kết bằng rủi ro &amp; đánh đổi</strong>.</li>
<li>Giữ chặt hai mốc đồng hồ cứng: <strong>Phút 25</strong> (xong Kiến trúc tổng thể) và <strong>Phút 37</strong> (chuyển sang Bước 7) — nếu bước đầu bị lố giờ thì cắt bớt phần dư ở Bước 3/Bước 4 chứ không bóp nghẹt Bước 6 và Bước 7.</li>
<li>Mọi phép tính Bước 2 đi đúng bốn nhịp nói to: <strong>nêu giả định → tính số tròn → kiểm độ nhạy → chốt tác động lên kiến trúc</strong>, để con số trực tiếp quyết định các hộp bạn vẽ.</li>
<li>Ở Bước 6, đừng lướt nông năm chủ đề: dùng bộ lọc 3 tiêu chí chọn đúng <strong>một nút thắt thật</strong> và chứng minh bằng công thức tồn đọng (<code>L<sub>max</sub></code>), gom lô, chống trùng và áp lực ngược <code>429</code>.</li>
<li>Dành trọn Bước 7 (phút 37–42) để kết bài như người từng chạy production thật: gọi tên SPOF, rủi ro deploy/migration, góc kẻ xấu, bảng đánh đổi rõ ràng và chỉ số giám sát SLI.</li>
<li>Luyện nói thành tiếng trọn 45 phút với đồng hồ bấm giờ và tự chấm đủ 7 bước để vá đúng khâu yếu nhất trước vòng tuyển thật.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — SDE II Interview Prep</span><span class="lc-sub">Tài liệu chính thức của Amazon về cách chấm vòng thiết kế hệ thống mức mid-level: kiến trúc, khả năng mở rộng, bảo trì và đánh đổi kỹ thuật.</span></span>
</a>
<a class="link-card" href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Careers — SWE Onsite Prep</span><span class="lc-sub">Trang của Meta về buổi phỏng vấn kỹ sư phần mềm, có liên kết tới tài liệu hướng dẫn đầy đủ.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/non-abstract-design/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Non-Abstract Large System Design (NALSD)</span><span class="lc-sub">Chương sách chính thức miễn phí của Google SRE trình bày cách gắn giả định rõ ràng, phép tính năng lực và kịch bản hỏng hóc vào thiết kế.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Tài liệu chính thức về chia phân vùng bảng theo khoảng ngày, câu lệnh <code>ON CONFLICT DO NOTHING</code> chống trùng và đánh chỉ mục dùng ở Bước 4 và 6.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">The System Design Primer (GitHub)</span><span class="lc-sub">Tài liệu mã nguồn mở tổng hợp bảng đánh đổi, con số độ trễ và các mẫu thiết kế kinh điển để luyện khung 45 phút.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem sự cố cơ sở dữ liệu 31/01/2017</span><span class="lc-sub">Báo cáo sự cố chính thức ngoài đời thật minh hoạ vì sao Bước 7 bắt buộc phải nói tới độ trễ nhân bản, kiểm chứng sao lưu và diễn tập khôi phục.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.3 — Worked problems at new-grad level: a rate limiter, a notification service, a booking system|||4.3 — Đề mẫu mức new grad: rate limiter, dịch vụ thông báo, hệ đặt chỗ",
      slug: "pvbt-4-3-de-mau",
      type: "LESSON",
      isFreePreview: true,
      description: "Ba đề mẫu System Design kinh điển mức new grad theo khung 45 phút (Rate Limiter, Dịch vụ thông báo, Hệ đặt phòng LabFlow), kèm bố cục bảng trắng ảo 4 vùng, các chỗ hay bị hỏi xoáy, góc kẻ xấu và mô phỏng chạy thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.3 · Worked New-Grad Problems</span>
<h2>Walk through three classic New-Grad designs on a virtual whiteboard — Rate Limiter, Notification Service, and LabFlow Room Booking</h2>
<p class="lead">Knowing the 7-stage 45-minute clock from <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-2-khung-45">Lesson 4.2</a> is only half the battle; the other half is applying it fluently to the exact problem families regional and big-tech interviewers pull most often for New Grad and early Mid-Level rounds. In this lesson you will walk through <strong>three complete worked problems</strong> — a <strong>Rate Limiter</strong> (protecting <code>notes.example</code>'s AI gateway and LabFlow APIs), a <strong>Notification Service</strong> (multi-channel LabFlow alerts), and a <strong>Booking System</strong> (LabFlow lab-room booking under a 07:00 rush) — complete with a <strong>4-zone virtual whiteboard blueprint</strong>, the exact follow-up traps interviewers love to grill, and four runnable simulations.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<h3>1. The virtual whiteboard blueprint: four clean zones before drawing a single box</h3>
<p><strong>Everyday analogy:</strong> opening a blank Excalidraw or Miro board without a layout plan is like <strong>cooking a three-course meal on a messy table with no cutting board</strong> — by minute 20 your arrows cross like spaghetti, your API endpoints sit on top of your database box, and neither you nor the interviewer can follow the data flow. Dividing the canvas into <strong>four fixed zones</strong> before you type your first bullet turns your whiteboard into a readable engineering artifact.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Top-Left — Scope &amp; Stated Math (Min 0–9)</div><div class="lz-nsub">Write 3 functional requirements, 3 non-functional goals, 2 explicit out-of-scope cuts, and 3–4 back-of-the-envelope numbers (avg/peak QPS, hot storage, drain rate) in plain text — no boxes yet.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bottom-Left — Lean API &amp; Core Schema (Min 9–19)</div><div class="lz-nsub">List 2–3 core endpoints (including <code>Idempotency-Key</code> or rate-limit headers) and the 2 core tables/keys with their primary key, unique/exclusion constraint, or TTL.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Center — High-Level Architecture (Min 19–25)</div><div class="lz-nsub">Keep to <strong>6–9 boxes maximum</strong> flowing left-to-right (Client → Edge/Gateway → Services → Cache/Queue/DB). Number every arrow (<code>1</code>, <code>2</code>, <code>3</code>) so you can trace the write path and read path verbally without waving the cursor wildly.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Right — Deep-Dive Zoom Box &amp; Risk List (Min 25–42)</div><div class="lz-nsub">Draw one zoomed-in box for the bottleneck you and the interviewer choose (state machine, Lua atomic script, retry queue, or DB lock), then stack 4 short bullet lines underneath for SPOFs, failure fallback, attacker defenses, and trade-offs.</div></div></div>
</div>

<p><strong>Three practical whiteboard habits that save 5–8 minutes in online rounds:</strong> (1) never touch font colors, shadows, or pixel-perfect alignment — interviewers grade engineering clarity, not graphic design; (2) write short text labels first, then wrap boxes around them only for the Center zone; (3) narrate while typing or dragging so there are never 45 seconds of dead silence while you draw five rectangles.</p>

<h3>2. Worked Problem 1: Rate Limiter (notes.example AI Gateway &amp; LabFlow Public API)</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">System Design 5.1 — Comparing algorithms with numbers</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">5.2 — Atomic limiting in Redis with Lua</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">5.4 — Where to block (edge, gateway, app)</a>, and <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3 — Rate limiting and quotas</a>: how Token Bucket, Leaky Bucket, Fixed Window, Sliding Window Log, and Sliding Window Counter work internally, how to write a Redis Lua script, and standard HTTP headers. Here we do <strong>not</strong> re-teach those algorithms from scratch; instead we focus on <strong>how to present, calculate, and survive live grilling on a Rate Limiter in 45 minutes</strong>.</p></div>

<p><strong>Everyday analogy:</strong> a Rate Limiter is like <strong>a tollbooth plus a theme-park turnstile</strong> — the highway gate (edge proxy) stops obvious traffic floods before they enter the park, while the ride turnstile (API gateway + Redis counter) enforces exact per-visitor ticket quotas so one loud guest cannot starve everyone else or blow up your budget.</p>

<p><strong>Sample anchor from <code>notes.example</code>:</strong> on Minh's sample site, anti-spam protection for AI questions enforces per-minute, per-day, and per-IP caps — and crucially counts <strong>user questions (requests)</strong>, not internal agent tool-call loops, alongside separate soft/hard daily budget caps. Framing a Rate Limiter interview around protecting both a normal public API (LabFlow room lookup) and an expensive downstream API (an LLM gateway) immediately gives you natural, authentic trade-offs when the interviewer asks about fail-open vs fail-closed!</p>

<table>
<thead>
<tr><th>45-Min Stage</th><th>What you write &amp; say on the virtual whiteboard</th></tr>
</thead>
<tbody>
<tr><td><strong>S1 · Scope (5m)</strong></td><td>Limit per-user and per-IP requests across multiple API instances (e.g., 10 AI questions/min, 100/day; 120 LabFlow reads/min). Return <code>429 Too Many Requests</code> with <code>Retry-After</code>. Low overhead (&lt; 5 ms p99). <em>Out of scope:</em> DDoS L3/L4 scrubbing (handled at CDN/Cloudflare edge) and billing analytics.</td></tr>
<tr><td><strong>S2 · Math (4m)</strong></td><td>Assume 100,000 DAU, peak 20,000 req/s across 10 stateless API pods. Active keys in a 1-minute window ≈ 200,000 keys × ~120 bytes (key + 2 counters + Redis overhead) ≈ <strong>24 MB RAM</strong> — fits effortlessly inside a single Redis primary (with replica for failover) and needs ~20,000 simple Redis ops/s (well below a single Redis node's ceiling).</td></tr>
<tr><td><strong>S3 · API (5m)</strong></td><td>Middleware contract on every HTTP response: <code>X-RateLimit-Limit</code>, <code>X-RateLimit-Remaining</code>, <code>X-RateLimit-Reset</code>, and on rejection HTTP <code>429</code> + <code>Retry-After: &lt;seconds&gt;</code>. Rule config API: <code>GET/PUT /internal/v1/rate-rules</code> cached locally in API pods with 30-second refresh.</td></tr>
<tr><td><strong>S4 · Data (5m)</strong></td><td>Rules stored in PostgreSQL (low write volume, audited), synced to in-memory cache on pods. Live counters in <strong>Redis</strong> with key pattern <code>rl:{route_group}:{subject_id}:{window_bucket}</code> + automatic <code>EXPIRE</code> (TTL = 2 × window) so stale keys clean themselves up.</td></tr>
<tr><td><strong>S5 · HLD (6m)</strong></td><td>Client → Edge Proxy (Cloudflare / Nginx, coarse IP flood cap) → Stateless API Gateway / Express Pods → Local Rule Cache + <strong>Redis Cluster (Atomic Lua)</strong> → Upstream LabFlow / AI Gateway.</td></tr>
<tr><td><strong>S6 · Deep Dive (12m)</strong></td><td>Three sharp mechanics: (1) <strong>Boundary-burst attack</strong> (why Fixed Window leaks 2× traffic and why Sliding Window Counter or Token Bucket wins at O(1) memory); (2) <strong>Multi-pod race condition</strong> (why <code>GET</code> then <code>SET</code> overshoots under concurrency and requires a single atomic Redis Lua script); (3) <strong>Redis outage policy</strong> (fail-open for cheap public reads vs degraded local in-memory cap / fail-closed 429 for expensive LLM calls).</td></tr>
<tr><td><strong>S7 · Risks (5m)</strong></td><td>SPOF on Redis primary (add Sentinel/Cluster + fallback policy), proxy header spoofing (<code>X-Forwarded-For</code>), clock drift across pods (use Redis server time <code>TIME</code> inside Lua instead of pod clocks), and monitoring SLIs: Redis check p99 latency, 429 ratio by route, and fallback-mode activation alerts.</td></tr>
</tbody>
</table>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Edge (Cloudflare / Nginx)</span><span class="lz-v">Strips untrusted client headers, sets verified client IP, and drops crude volumetric floods before requests hit your app pods.</span></div>
<div class="lz-layer"><span class="lz-k">2. API Gateway / Middleware</span><span class="lz-v">Extracts subject key (<code>user_id</code> for auth routes, verified IP for anonymous routes) and reads cached rule config (counts user questions, not internal tool loops).</span></div>
<div class="lz-layer"><span class="lz-k">3. Redis Atomic Lua Store</span><span class="lz-v">Runs check-and-increment in one atomic step using Redis server clock, returning <code>(allowed, remaining, retry_after)</code> in &lt; 2 ms on LAN.</span></div>
<div class="lz-layer"><span class="lz-k">4. Fallback &amp; Upstream</span><span class="lz-v">If allowed → forward to LabFlow / LLM gateway; if denied → HTTP <code>429</code> + <code>Retry-After</code>; if Redis unreachable → route-specific fail-open or local strict cap.</span></div>
</div>

<p><strong>Run the live grill simulation</strong> (<code>node chay/pvbt-4-3-de-mau/01-rate-limiter-grill-sim.mjs</code>) to prove three numbers you can cite confidently on the whiteboard: (a) Fixed Window lets 20/20 requests pass in 1 second across a minute boundary (a 2× breach), Sliding Window Counter is an O(1) approximation that admits 11/20 (<code>10 × 59.5/60 = 9.92 &lt; 10</code> lets 1 boundary request through and blocks 9), and Token Bucket enforces a hard 10/20; (b) non-atomic <code>GET</code>-then-<code>SET</code> across pods overshoots quota; (c) route-aware fallback protects paid LLM routes without killing public reads.</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-rate-limiter-grill-sim.mjs</span>
<span class="tok-comment">// Simulates the top 3 Rate Limiter grill points: boundary burst, multi-pod race, and Redis fallback.</span>
<span class="tok-comment">// Usage: node chay/pvbt-4-3-de-mau/01-rate-limiter-grill-sim.mjs</span>

import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

<span class="tok-comment">// --- 1. Three rate-limiting algorithms (10 req / 60s) ---</span>
class FixedWindowLimiter {
  constructor(limit, windowSec) {
    this.limit = limit;
    this.windowSec = windowSec;
    this.counts = new Map();
  }
  allow(key, nowSec) {
    const bucket = Math.floor(nowSec / this.windowSec);
    const k = &#96;&#36;{key}:&#36;{bucket}&#96;;
    const cur = this.counts.get(k) ?? 0;
    if (cur &gt;= this.limit) return false;
    this.counts.set(k, cur + 1);
    return true;
  }
}

class SlidingWindowCounterLimiter {
  constructor(limit, windowSec) {
    this.limit = limit;
    this.windowSec = windowSec;
    this.counts = new Map();
  }
  allow(key, nowSec) {
    const curWin = Math.floor(nowSec / this.windowSec);
    const prevWin = curWin - 1;
    const elapsedRatio = (nowSec - curWin * this.windowSec) / this.windowSec;
    const prevCount = this.counts.get(&#96;&#36;{key}:&#36;{prevWin}&#96;) ?? 0;
    const curCount = this.counts.get(&#96;&#36;{key}:&#36;{curWin}&#96;) ?? 0;
    const weighted = prevCount * (1 - elapsedRatio) + curCount;
    if (weighted &gt;= this.limit) return false;
    this.counts.set(&#96;&#36;{key}:&#36;{curWin}&#96;, curCount + 1);
    return true;
  }
}

class TokenBucketLimiter {
  constructor(capacity, refillPerSec) {
    this.capacity = capacity;
    this.refillPerSec = refillPerSec;
    this.state = new Map();
  }
  allow(key, nowSec) {
    const s = this.state.get(key) ?? { tokens: this.capacity, lastSec: nowSec };
    const delta = Math.max(0, nowSec - s.lastSec);
    const tokens = Math.min(this.capacity, s.tokens + delta * this.refillPerSec);
    if (tokens &lt; 1) {
      this.state.set(key, { tokens, lastSec: nowSec });
      return false;
    }
    this.state.set(key, { tokens: tokens - 1, lastSec: nowSec });
    return true;
  }
}

<span class="tok-comment">// Boundary burst: 10 req at t=59.5s + 10 req at t=60.5s (20 req within 1 second!)</span>
const burstTimestamps = [
  ...Array.from({ length: 10 }, (_, i) =&gt; 59.5 + i * 0.01),
  ...Array.from({ length: 10 }, (_, i) =&gt; 60.5 + i * 0.01),
];

function runBoundaryBurst(limiter) {
  let allowed = 0;
  for (const ts of burstTimestamps) {
    if (limiter.allow('user-minh', ts)) allowed++;
  }
  return allowed;
}

const fwAllowed = runBoundaryBurst(new FixedWindowLimiter(10, 60));
const swAllowed = runBoundaryBurst(new SlidingWindowCounterLimiter(10, 60));
const tbAllowed = runBoundaryBurst(new TokenBucketLimiter(10, 10 / 60));

assert.equal(fwAllowed, 20); <span class="tok-comment">// Fixed Window leaks 2x across minute boundary</span>
assert.equal(swAllowed, 11); <span class="tok-comment">// O(1) approximation: 10*(59.5/60)=9.92 &lt; 10 lets 1 extra req pass</span>
assert.equal(tbAllowed, 10); <span class="tok-comment">// Token Bucket holds strict cap of 10 (1s refills 0.17 &lt; 1 token)</span>

<span class="tok-comment">// --- 2. Multi-pod race: non-atomic GET+SET vs atomic Redis Lua ---</span>
function simulateConcurrentRace(remainingQuota, concurrentReqs, atomic) {
  let quota = remainingQuota;
  let granted = 0;
  if (!atomic) {
    const batchSize = 4;
    for (let i = 0; i &lt; concurrentReqs; i += batchSize) {
      const snapshot = quota;
      const chunk = Math.min(batchSize, concurrentReqs - i);
      let chunkGranted = 0;
      for (let j = 0; j &lt; chunk; j++) {
        if (snapshot &gt; 0) {
          granted++;
          chunkGranted++;
        }
      }
      quota = Math.max(0, snapshot - chunkGranted);
    }
  } else {
    for (let i = 0; i &lt; concurrentReqs; i++) {
      if (quota &gt; 0) {
        quota--;
        granted++;
      }
    }
  }
  return { granted, overshoot: Math.max(0, granted - remainingQuota) };
}

const raceNaive = simulateConcurrentRace(5, 20, false);
const raceAtomic = simulateConcurrentRace(5, 20, true);
assert.ok(raceNaive.overshoot &gt; 0);
assert.equal(raceAtomic.granted, 5);
assert.equal(raceAtomic.overshoot, 0);

<span class="tok-comment">// --- 3. Route-aware Redis outage fallback (Fail-Open vs Fail-Closed) ---</span>
function routeFallbackPolicy(routeType, redisAlive, localMinuteCount) {
  if (redisAlive) return { action: 'USE_REDIS', status: 200 };
  if (routeType === 'PUBLIC_READ') {
    return { action: 'FAIL_OPEN (giu trai nghiem doc danh sach phong)', status: 200 };
  }
  if (localMinuteCount &lt; 2) {
    return { action: 'DEGRADED_LOCAL_CAP (tran cuc bo 2 cau/phut)', status: 200 };
  }
  return { action: 'FAIL_CLOSED_429 (bao ve ngan sach LLM)', status: 429 };
}

assert.equal(routeFallbackPolicy('PUBLIC_READ', false, 10).status, 200);
assert.equal(routeFallbackPolicy('AI_GATEWAY', false, 5).status, 429);

<span class="tok-comment">// --- 4. Throughput benchmark on 50,000 simulated requests ---</span>
const t0 = performance.now();
const benchLimiter = new SlidingWindowCounterLimiter(60, 60);
let benchAllow = 0;
let benchDeny = 0;
for (let i = 0; i &lt; 50000; i++) {
  const user = &#96;u-&#36;{i % 200}&#96;;
  const ts = (i / 50000) * 120;
  if (benchLimiter.allow(user, ts)) benchAllow++;
  else benchDeny++;
}
const elapsedMs = performance.now() - t0;
assert.equal(benchAllow + benchDeny, 50000);

console.log('OK 6/6 (Node.js Demo 1 - kiem thu Rate Limiter: boundary burst, race condition, fallback)');
console.log('');
console.log('=== 1. CU DANH BIEN 20 REQ TRONG 1 GIAY (HAN MUC 10 REQ / 60S) ===');
console.log(&#96;Fixed Window           : cho qua &#36;{fwAllowed}/20 req -&gt; BI THUNG &#36;{fwAllowed / 10}x tai ranh gioi phut&#96;);
console.log(&#96;Sliding Window Counter : cho qua &#36;{swAllowed}/20 req -&gt; xap xi O(1) (10*59.5/60=9.92 &lt; 10 nen lot 1 req, chan 9 req)&#96;);
console.log(&#96;Token Bucket           : cho qua &#36;{tbAllowed}/20 req -&gt; giu cung 10 req (1s chi nap 0.17 &lt; 1 token)&#96;);
console.log('');
console.log('=== 2. RACE CONDITION NHIEU POD (HAN MUC CON 5, 20 REQ DONG THOI) ===');
console.log(&#96;GET roi SET (khong nguyen tu) : cho qua &#36;{raceNaive.granted} req (vuot han muc +&#36;{raceNaive.overshoot})&#96;);
console.log(&#96;Redis Lua (nguyen tu)         : cho qua &#36;{raceAtomic.granted} req (vuot han muc +&#36;{raceAtomic.overshoot})&#96;);
console.log('');
console.log('=== 3. QUYET DINH KHI REDIS SAP (FAIL-OPEN VS FAIL-CLOSED) ===');
console.log(&#96;GET /v1/labs (doc cong khai)  : &#36;{routeFallbackPolicy('PUBLIC_READ', false, 10).action}&#96;);
console.log(&#96;POST /v1/ai/ask (luot 1/phut) : &#36;{routeFallbackPolicy('AI_GATEWAY', false, 0).action}&#96;);
console.log(&#96;POST /v1/ai/ask (luot 3/phut) : &#36;{routeFallbackPolicy('AI_GATEWAY', false, 2).action}&#96;);
console.log('');
console.log(&#96;Benchmark 50.000 req (Sliding Window Counter): allow=&#36;{benchAllow}, deny=&#36;{benchDeny}, thoi gian=&#36;{elapsedMs.toFixed(2)} ms (1 lan chay tren may soan)&#96;);</code></pre>

<div class="out">OK 6/6 (Node.js Demo 1 - kiem thu Rate Limiter: boundary burst, race condition, fallback)

=== 1. CU DANH BIEN 20 REQ TRONG 1 GIAY (HAN MUC 10 REQ / 60S) ===
Fixed Window           : cho qua 20/20 req -&gt; BI THUNG 2x tai ranh gioi phut
Sliding Window Counter : cho qua 11/20 req -&gt; xap xi O(1) (10*59.5/60=9.92 &lt; 10 nen lot 1 req, chan 9 req)
Token Bucket           : cho qua 10/20 req -&gt; giu cung 10 req (1s chi nap 0.17 &lt; 1 token)

=== 2. RACE CONDITION NHIEU POD (HAN MUC CON 5, 20 REQ DONG THOI) ===
GET roi SET (khong nguyen tu) : cho qua 8 req (vuot han muc +3)
Redis Lua (nguyen tu)         : cho qua 5 req (vuot han muc +0)

=== 3. QUYET DINH KHI REDIS SAP (FAIL-OPEN VS FAIL-CLOSED) ===
GET /v1/labs (doc cong khai)  : FAIL_OPEN (giu trai nghiem doc danh sach phong)
POST /v1/ai/ask (luot 1/phut) : DEGRADED_LOCAL_CAP (tran cuc bo 2 cau/phut)
POST /v1/ai/ask (luot 3/phut) : FAIL_CLOSED_429 (bao ve ngan sach LLM)

Benchmark 50.000 req (Sliding Window Counter): allow=24000, deny=26000, thoi gian=11.91 ms (1 lan chay tren may soan)</div>
<p><em>Measurement note:</em> <code>11.91 ms</code> for 50,000 in-memory checks was measured in a single run on the authoring machine (macOS arm64, Node.js v26.8.1) — your machine and real network round-trips to Redis will differ.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting which identity key you are counting and trusting raw client headers.</strong> Two classic New-Grad mistakes on Rate Limiter: (1) blindly keying on <code>req.headers['x-forwarded-for']</code> — any attacker can send a fresh random IP in that header on every request and bypass the limiter completely; always read the verified IP injected by your trusted edge proxy (e.g., Cloudflare/Nginx); (2) picking the wrong unit of work — just as <code>notes.example</code>'s AI anti-spam counts <em>user questions</em> rather than internal agent tool-call loops, clarify whether a single user action triggers 1 or N downstream calls so you do not accidentally rate-limit your own backend.</p></div>

<h3>3. Worked Problem 2: Notification Service (LabFlow Multi-Channel Alerts)</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">System Design 6.4 — Notification system: in-app, push, email, batching</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Background Jobs 2.1 — Retries and backoff</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">3.2 — Writing idempotent jobs</a>, and <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">6.2 — Transactional outbox with Postgres</a>: worker queue mechanics, provider SDKs, and outbox SQL patterns. Below is how to compress all of that into a <strong>45-minute New-Grad interview architecture</strong> with real drain math and failure defenses.</p></div>

<p><strong>Everyday analogy:</strong> a Notification Service is like <strong>a post office sorting hub</strong>. A hospital emergency telegram (OTP / booking confirmation) must never sit stuck behind 50,000 promotional newsletters (bulk email) in the same truck — you sort into <strong>separate lanes by channel and priority</strong>, stamp every letter with a unique tracking ID so a retry does not deliver three copies, and put undeliverable letters in a dead-letter bin instead of jamming the conveyor belt.</p>

<p><strong>Stated-assumption math (explain intuition → calculate by hand → verify in numpy):</strong> suppose LabFlow announces semester room-booking opening (or an urgent campus schedule change) to <code>N = 50,000</code> students inside a <code>T<sub>window</sub> = 10 s</code> fan-out burst, averaging <code>c<sub>avg</sub> = 3</code> channels per student (In-App + Push + Email, so <code>50,000</code> messages per channel and <code>150,000</code> messages total). How fast do messages enter the queue, and how long does each external provider take to drain its lane?</p>
<ul>
<li><strong>Plain-language rule:</strong> peak incoming message rate equals total recipients times average channels divided by the burst window; drain time for one channel equals its queued volume divided by that provider's maximum throughput.</li>
<li><strong>Hand calculation:</strong>
  <ul>
  <li><code>λ<sub>peak</sub> = (N × c<sub>avg</sub>) / T<sub>window</sub> = (50,000 × 3) / 10 = 15,000 msg/s</code> (<code>150,000</code> total messages split evenly as <code>50,000</code> per channel).</li>
  <li>In-App (WS/DB cap <code>r<sub>inapp</sub> = 8,000 msg/s</code>): <code>t<sub>drain,inapp</sub> = 50,000 / 8,000 = 6.25 s</code>.</li>
  <li>Push (FCM/APNs cap <code>r<sub>push</sub> = 5,000 msg/s</code>): <code>t<sub>drain,push</sub> = 50,000 / 5,000 = 10.00 s</code>.</li>
  <li>Email (SMTP provider cap <code>r<sub>email</sub> = 500 msg/s</code>): <code>t<sub>drain,email</sub> = 50,000 / 500 = 100.00 s</code>.</li>
  </ul>
</li>
<li><strong>Symbols:</strong> <code>N</code> = recipients, <code>c<sub>avg</sub></code> = channels per recipient, <code>T<sub>window</sub></code> = burst duration (s), <code>λ<sub>peak</sub></code> = peak ingress rate (msg/s), <code>Q<sub>channel</sub></code> = messages for that channel, <code>r<sub>provider</sub></code> = external provider rate cap (msg/s), <code>t<sub>drain</sub></code> = time to empty the channel queue (s).</li>
<li><strong>Architectural consequence you say aloud:</strong> "Because Email drains <strong>10× slower</strong> than Push (100 s vs 10 s), putting both in one shared queue causes <strong>Head-of-Line Blocking</strong> — urgent Push alerts stall behind slow SMTP workers. Therefore we MUST split into isolated per-channel queues (plus a High-Priority lane for OTP / safety alerts)."</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Producer + Outbox</span><span class="lz-t">Booking / Sensor Event</span><span class="lz-d">Writes event row in the same DB transaction (Transactional Outbox) with a stable <code>event_id</code> so no event vanishes if the broker blips.</span></div>
<div class="lz-step"><span class="lz-k">2. Notification Router</span><span class="lz-t">Prefs, Template &amp; Dedup</span><span class="lz-d">Checks user channel preferences, quiet hours, and Redis/DB dedup key <code>(event_id, user_id, channel)</code> before fanning out.</span></div>
<div class="lz-step"><span class="lz-k">3. Isolated Queues</span><span class="lz-t">Push / Email / In-App</span><span class="lz-d">Separate queues per channel (and Priority vs Bulk) so a slow SMTP provider never blocks Push or In-App alerts.</span></div>
<div class="lz-step"><span class="lz-k">4. Channel Workers</span><span class="lz-t">Throttle, Jitter &amp; Breaker</span><span class="lz-d">Respect provider rate caps, retry 5xx/429 with Exponential Backoff + Full Jitter, open a circuit breaker on sustained 503, and route poison jobs to a DLQ.</span></div>
<div class="lz-step"><span class="lz-k">5. Delivery &amp; Guard</span><span class="lz-t">Providers / Sandbox Sink</span><span class="lz-d">Calls FCM/APNs/SMTP in production; in dev/staging, a mandatory Sandbox Guard blocks real external recipients (preventing the 02/05/2026 email bounce incident).</span></div>
</div>

<p><strong>Run the numpy drain &amp; retry-storm simulation</strong> (<code>.venv/bin/python chay/pvbt-4-3-de-mau/02-notification-burst-math.py</code>). It verifies the exact hand math above and shows via an ASCII bar chart why naive 1-second fixed retries hammer a recovering SMTP server with 2,000 req/s synchronized waves, whereas Exponential Backoff with Full Jitter cuts peak load by <strong>2.71×</strong> (<code>2000 → 739 req/s</code>, synthetic seed 42):</p>

<pre><code class="language-python"><span class="tok-comment"># 02-notification-burst-math.py</span>
<span class="tok-comment"># Capacity math, retry-storm simulation (with jitter), and non-prod Sandbox Guard.</span>
<span class="tok-comment"># Usage: .venv/bin/python chay/pvbt-4-3-de-mau/02-notification-burst-math.py</span>

import time
import numpy as np

np.set_printoptions(precision=2, suppress=True)

<span class="tok-comment"># --- 1. Capacity estimate for semester lab-booking announcement (stated assumptions) ---</span>
N_users = 50_000
c_avg = 3.0
T_window_sec = 10.0

lambda_peak = (N_users * c_avg) / T_window_sec

channel_names = ["In-App (WS/DB)", "Push (FCM/APNs)", "Email (SMTP)"]
channel_volume = np.array([50_000.0, 50_000.0, 50_000.0])
provider_rate = np.array([8_000.0, 5_000.0, 500.0])
drain_seconds = channel_volume / provider_rate

assert abs(np.sum(channel_volume) - N_users * c_avg) &lt; 1e-9
assert abs(lambda_peak - 15_000.0) &lt; 1e-9
assert abs(drain_seconds[0] - 6.25) &lt; 1e-9
assert abs(drain_seconds[1] - 10.0) &lt; 1e-9
assert abs(drain_seconds[2] - 100.0) &lt; 1e-9

<span class="tok-comment"># --- 2. Retry storm simulation during a 6s SMTP 503 outage (seed=42) ---</span>
rng = np.random.default_rng(42)

def simulate_retry_storm(n_failed_jobs=2000, max_retries=4):
    naive_per_sec = np.zeros(30, dtype=int)
    for _ in range(n_failed_jobs):
        for attempt in range(1, max_retries + 1):
            naive_per_sec[attempt] += 1

    <span class="tok-comment"># Exponential backoff + Full Jitter: delay ~ Uniform(0, min(cap, base * 2^attempt))</span>
    jitter_per_sec = np.zeros(40, dtype=int)
    base = 2.0
    cap = 32.0
    for _ in range(n_failed_jobs):
        t = 0.0
        for attempt in range(1, max_retries + 1):
            upper = min(cap, base * (2 ** attempt))
            t += float(rng.uniform(0.0, upper))
            sec_idx = min(39, int(t))
            jitter_per_sec[sec_idx] += 1
            if sec_idx &gt;= 6:
                break

    return naive_per_sec, jitter_per_sec

t0 = time.perf_counter()
naive_load, jitter_load = simulate_retry_storm(2000, 4)
sim_ms = (time.perf_counter() - t0) * 1000.0

naive_peak = int(np.max(naive_load))
jitter_peak = int(np.max(jitter_load))
naive_total_calls = int(np.sum(naive_load))
jitter_total_calls = int(np.sum(jitter_load))

assert naive_peak == 2000
assert jitter_peak &lt; naive_peak * 0.5

<span class="tok-comment"># --- 3. Environment Sandbox Guard (lesson from notes.example 02/05/2026) ---</span>
def dispatch_email_guard(env_name, recipient, dedup_seen, event_id):
    if event_id in dedup_seen:
        return "SKIP_DUPLICATE"
    if env_name != "production" and not recipient.endswith("@sandbox.local"):
        return "BLOCKED_NON_PROD_SANDBOX"
    dedup_seen.add(event_id)
    return "SENT_OK"

seen = set()
assert dispatch_email_guard("staging", "fake-user@example.com", seen, "ev-1") == "BLOCKED_NON_PROD_SANDBOX"
assert dispatch_email_guard("production", "student@example.edu", seen, "ev-2") == "SENT_OK"
assert dispatch_email_guard("production", "student@example.edu", seen, "ev-2") == "SKIP_DUPLICATE"

print("OK 6/6 (Python/numpy Demo 2 - uoc luong thong bao, bao retry co jitter, chot hop cat)")
print()
print("=== 1. UOC LUONG NANG LUC DICH VU THONG BAO (50.000 USER x 3 KENH / 10S) ===")
print(f"Luu luong dinh dau vao : {lambda_peak:,.0f} msg/s (tong {np.sum(channel_volume):,.0f} msg)")
for name, vol, rate, sec in zip(channel_names, channel_volume, provider_rate, drain_seconds):
    print(f"  - {name:16s}: {vol:7,.0f} msg | tran provider {rate:6,.0f} msg/s -&gt; xa het sau {sec:6.2f}s")
print("  =&gt; Ket luan kien truc: PHAI tach hang doi rieng theo kenh; de chung 1 queue se khien")
print("     Email (100s) chan dung Push/In-App (10s) - day la loi Head-of-Line Blocking!")
print()
print("=== 2. BAO THU LAI (2.000 EMAIL LOI 503, SMTP SONG LAI O GIAY 6, SEED=42) ===")
print(f"Naive fixed retry (1s)         : dinh {naive_peak:4d} req/s | tong luot goi = {naive_total_calls}")
print(f"Exp Backoff + Full Jitter      : dinh {jitter_peak:4d} req/s | tong luot goi = {jitter_total_calls}")
print(f"Giam dinh tai tren SMTP        : {naive_peak / jitter_peak:.2f}x (thoi gian mo phong: {sim_ms:.2f} ms)")
print()
print("Bieu do chu: so luot retry dap vao SMTP tu giay 0..11 (moi '#' = 80 req/s)")
print("Giay | Naive Fixed Retry             | Exp Backoff + Full Jitter")
for s in range(12):
    bar_a = "#" * (naive_load[s] // 80)
    bar_b = "#" * (jitter_load[s] // 80)
    print(f" {s:2d}s | {naive_load[s]:4d} {bar_a:&lt;25s}| {jitter_load[s]:4d} {bar_b}")</code></pre>

<div class="out">OK 6/6 (Python/numpy Demo 2 - uoc luong thong bao, bao retry co jitter, chot hop cat)

=== 1. UOC LUONG NANG LUC DICH VU THONG BAO (50.000 USER x 3 KENH / 10S) ===
Luu luong dinh dau vao : 15,000 msg/s (tong 150,000 msg)
  - In-App (WS/DB)  :  50,000 msg | tran provider  8,000 msg/s -&gt; xa het sau   6.25s
  - Push (FCM/APNs) :  50,000 msg | tran provider  5,000 msg/s -&gt; xa het sau  10.00s
  - Email (SMTP)    :  50,000 msg | tran provider    500 msg/s -&gt; xa het sau 100.00s
  =&gt; Ket luan kien truc: PHAI tach hang doi rieng theo kenh; de chung 1 queue se khien
     Email (100s) chan dung Push/In-App (10s) - day la loi Head-of-Line Blocking!

=== 2. BAO THU LAI (2.000 EMAIL LOI 503, SMTP SONG LAI O GIAY 6, SEED=42) ===
Naive fixed retry (1s)         : dinh 2000 req/s | tong luot goi = 8000
Exp Backoff + Full Jitter      : dinh  739 req/s | tong luot goi = 5158
Giam dinh tai tren SMTP        : 2.71x (thoi gian mo phong: 7.14 ms)

Bieu do chu: so luot retry dap vao SMTP tu giay 0..11 (moi '#' = 80 req/s)
Giay | Naive Fixed Retry             | Exp Backoff + Full Jitter
  0s |    0                          |  556 ######
  1s | 2000 #########################|  619 #######
  2s | 2000 #########################|  622 #######
  3s | 2000 #########################|  739 #########
  4s | 2000 #########################|  289 ###
  5s |    0                          |  342 ####
  6s |    0                          |  309 ###
  7s |    0                          |  318 ###
  8s |    0                          |  284 ###
  9s |    0                          |  226 ##
 10s |    0                          |  171 ##
 11s |    0                          |   99 #</div>
<p><em>Measurement note:</em> simulated with synthetic data (<code>seed=42</code>) in <code>7.14 ms</code> on the authoring machine (macOS arm64, Python 3.14.6, numpy 2.5.2) — a single run; timing on your machine will vary.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — promising "exactly-once delivery" to an external email/push provider.</strong> In an interview, claiming your notification service guarantees "exactly-once" email delivery is an immediate red flag. Between your worker and an external SMTP/FCM server, the TCP connection can drop <em>after</em> the provider already queued the email but <em>before</em> the HTTP 200 reaches your worker. The honest answer is: <strong>at-least-once delivery with idempotent deduplication</strong> inside your own pipeline (via <code>event_id</code> + <code>notification_log</code> unique key), paired with provider idempotency headers where supported, and explicit monitoring of bounce/duplicate rates.</p></div>

<h3>4. Worked Problem 3: Booking System — LabFlow Lab-Room Booking</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">System Design 9.1 — Inventory, holds and launch spikes</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">9.2 — Preventing double-booking (constraints, locks, conditional updates)</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">9.4 — Hold → confirm with expiry and compensation</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL 11.4 — Row locks, lost updates and deadlocks</a>, <a href="/courses/redis/learn?lessonSlug=rd-7-5-khoa-phan-tan">Redis 7.5 — Distributed locks and what they cannot promise</a>, and <a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design 5.1 — Idempotency keys for POST</a>. Here we do <strong>not</strong> repeat StagePass concert ticketing; we run the full 45-minute New-Grad walkthrough on <strong>your own capstone domain: LabFlow Room Booking</strong>, where the extra twist is <strong>overlapping time intervals <code>[start_at, end_at)</code></strong> rather than fixed discrete seats.</p></div>

<p><strong>Everyday analogy:</strong> booking a lab room in LabFlow is like <strong>reserving a study room on a shared timetable using a 10-minute pencil hold before locking it in ink</strong>. If two students both look at the blank 09:00–11:00 slot at the same second and write their names down without a librarian guarding the master sheet, two classes show up to room <code>LAB-302</code> at 09:00. And if one student writes their name in pencil on 12 rooms and walks away without confirming, nobody else can use the lab unless the librarian erases unconfirmed pencil marks after 10 minutes.</p>

<table>
<thead>
<tr><th>45-Min Stage</th><th>LabFlow Room Booking — Whiteboard Script (New Grad / Early Mid)</th></tr>
</thead>
<tbody>
<tr><td><strong>S1 · Scope (5m)</strong></td><td>Students search available lab rooms by campus &amp; time window, create a temporary <strong>10-minute <code>HOLD</code></strong> on <code>(room_id, [start_at, end_at))</code>, and confirm it (after optional equipment attachment or lecturer approval). <strong>Hard invariant: zero overlapping active bookings for the same room.</strong> <em>Out of scope:</em> full IoT sensor pipeline (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-2-khung-45">Lesson 4.2</a>) and payment gateway accounting.</td></tr>
<tr><td><strong>S2 · Math (4m)</strong></td><td>Assume 50 campuses × 20 lab rooms = 1,000 rooms; 50,000 students. Average day: ~5,000 bookings/day (&lt; 0.1 write/s), <strong>but at 07:00 semester opening rush</strong> 10,000 students refresh availability (~2,000 read/s) and 500 concurrent writes/s hit hot rooms like <code>LAB-302</code>. Storage: 5,000 rows/day × 365 × 500 B ≈ <strong>0.9 GB/year</strong> — tiny storage, <strong>high contention</strong>! One primary PostgreSQL + read replicas + Redis availability cache is plenty; sharding is premature.</td></tr>
<tr><td><strong>S3 · API (5m)</strong></td><td><code>GET /v1/rooms/availability?campus=HN&amp;from=...&amp;to=...</code> (cacheable short TTL 5–10s); <code>POST /v1/bookings/holds</code> (requires <code>Idempotency-Key</code> header; returns <code>201</code> with <code>expires_at</code>, <code>409 Conflict</code> on overlap, <code>429</code> if user exceeds 2 active holds); <code>POST /v1/bookings/{id}/confirm</code> (state transition <code>HOLD → CONFIRMED</code>).</td></tr>
<tr><td><strong>S4 · Data (5m)</strong></td><td>Table <code>bookings</code> in PostgreSQL: <code>id, room_id, user_id, slot tstzrange, status, expires_at, idempotency_key</code>. Enforce <strong>zero overlap inside PostgreSQL itself</strong> with an exclusion constraint (<code>EXCLUDE USING gist</code>) over active statuses, plus <code>UNIQUE(user_id, idempotency_key)</code>.</td></tr>
<tr><td><strong>S5 · HLD (6m)</strong></td><td>Client → Edge/Rate Limiter → Booking API (Express/Node) → <strong>PostgreSQL Primary</strong> (source of truth for writes + Transactional Outbox) &amp; Read Replica / Redis (availability search) → Expiry Reclaimer Worker (marks expired holds) + Notification Service (confirmation &amp; 15-min reminder).</td></tr>
<tr><td><strong>S6 · Deep Dive (12m)</strong></td><td>(1) <strong>Why DB-level exclusion beats app-level <code>SELECT</code> + <code>INSERT</code> and beats Redis-only locks</strong> (eliminates race windows and GC/network pause split-brain); (2) <strong>Exact Expiry Edge Case</strong> (confirm arriving at 10:01 while reclaimer runs → single conditional SQL <code>UPDATE ... WHERE status='HOLD' AND expires_at &gt; now()</code> decides the winner atomically); (3) <strong>Anti-hoarding quota</strong> (max 2 active holds per user + short 10-min TTL).</td></tr>
<tr><td><strong>S7 · Risks (5m)</strong></td><td>Hot-room contention causing 409 storms (serve clear UX + short availability cache; never retry 409 blindly), PostgreSQL primary SPOF (synchronous/semi-sync standby + verified restore drills), ghost holds if reclaimer lags (never rely on the background reclaimer for correctness on either path: <code>confirmHold</code> checks <code>expires_at &gt; now()</code> atomically, and because PostgreSQL forbids non-immutable <code>now()</code> inside an <code>EXCLUDE USING gist ... WHERE (...)</code> predicate, the <code>createHold</code> transaction runs an inline cleanup for that room first — <code>UPDATE bookings SET status='EXPIRED' WHERE room_id=&#36;1 AND status='HOLD' AND expires_at &lt;= now()</code> — matching <code>expireOldHolds()</code> in Demo 3 so expired holds never cause false 409s), and SLIs: overlap count (must be 0), booking p99 latency, and hold-to-confirm conversion ratio.</td></tr>
</tbody>
</table>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Hold Request</span><span class="lz-t">POST + Idempotency-Key</span><span class="lz-d">Checks <code>(user_id, idempotency_key)</code> first so slow-network retries return the original hold instead of failing or duplicating.</span></div>
<div class="lz-step"><span class="lz-k">2. Anti-Hoard Gate</span><span class="lz-t">Max 2 Active Holds</span><span class="lz-d">Blocks bots or panicked students from locking 12 rooms simultaneously with HTTP <code>429</code>.</span></div>
<div class="lz-step"><span class="lz-k">3. Atomic DB Write</span><span class="lz-t">EXCLUDE USING gist</span><span class="lz-d">PostgreSQL enforces non-overlapping <code>tstzrange</code> for <code>room_id</code> atomically; losers get immediate HTTP <code>409 Conflict</code>.</span></div>
<div class="lz-step"><span class="lz-k">4. Two-Phase Confirm</span><span class="lz-t">HOLD → CONFIRMED / EXPIRED</span><span class="lz-d"><code>UPDATE ... WHERE status='HOLD' AND expires_at &gt; now()</code> resolves race between student confirm and TTL expiry reclaimer.</span></div>
<div class="lz-step"><span class="lz-k">5. Async Fan-Out</span><span class="lz-t">Outbox → Notification</span><span class="lz-d">Commits an outbox event in the same transaction so LabFlow sends email/push confirmation asynchronously (never blocking HTTP response).</span></div>
</div>

<p>Here is the exact PostgreSQL schema snippet you can sketch in Zone 2 of your virtual whiteboard — interviewers love seeing a real database primitive instead of vague hand-waving about "we will use a lock". <em>(This SQL snippet is not executed in this lesson — it requires a live PostgreSQL server with the <code>btree_gist</code> extension enabled; the exact same atomic interval-exclusion behavior is executed and verified in Demo 3 right below.)</em></p>

<pre><code class="language-sql"><span class="tok-comment">-- Whiteboard schema snippet for LabFlow Room Booking (PostgreSQL + btree_gist)</span>
<span class="tok-comment">-- Not executed here (requires PostgreSQL server); equivalent invariant verified in Demo 3 below.</span>
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE bookings (
  id              BIGSERIAL PRIMARY KEY,
  room_id         TEXT NOT NULL,
  user_id         TEXT NOT NULL,
  slot            TSTZRANGE NOT NULL,              <span class="tok-comment">-- half-open [start_at, end_at)</span>
  status          TEXT NOT NULL CHECK (status IN ('HOLD', 'CONFIRMED', 'EXPIRED', 'CANCELLED')),
  expires_at      TIMESTAMPTZ,
  idempotency_key TEXT NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, idempotency_key),
  EXCLUDE USING gist (
    room_id WITH =,
    slot    WITH &amp;&amp;
  ) WHERE (status IN ('HOLD', 'CONFIRMED'))
);

<span class="tok-comment">-- Inside the createHold transaction (right before INSERT):</span>
<span class="tok-comment">-- Postgres forbids now() inside EXCLUDE WHERE, so expire stale holds for this room inline</span>
<span class="tok-comment">-- (same step as expireOldHolds() in Demo 3) before inserting the new HOLD:</span>
<span class="tok-comment">-- UPDATE bookings SET status = 'EXPIRED'</span>
<span class="tok-comment">--   WHERE room_id = &#36;1 AND status = 'HOLD' AND expires_at &lt;= now();</span></code></pre>

<p><strong>Run the LabFlow 07:00 rush simulation</strong> (<code>node chay/pvbt-4-3-de-mau/03-labflow-booking-race-sim.mjs</code>) to watch 50 students simultaneously try to book overlapping slots in <code>LAB-302</code> (<code>09:00–11:00</code>, <code>10:00–12:00</code>, <code>08:30–09:30</code>): Naive check-then-insert produces <strong>5 bookings and 8 overlapping double-bookings</strong>, while the atomic exclusion + idempotency + TTL hold + anti-hoarding engine produces <strong>exact 1 booking, 49 clean 409s, 0 overlaps</strong>, safely replays idempotent retries, reclaims expired ghost holds after 10 minutes, and stops a hoarding account at 2 holds:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-labflow-booking-race-sim.mjs</span>
<span class="tok-comment">// LabFlow Room Booking simulation: overlapping intervals, race condition, idempotency, TTL hold, anti-hoarding.</span>
<span class="tok-comment">// Usage: node chay/pvbt-4-3-de-mau/03-labflow-booking-race-sim.mjs</span>

import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

function intervalsOverlap(aStart, aEnd, bStart, bEnd) {
  return aStart &lt; bEnd &amp;&amp; bStart &lt; aEnd;
}

<span class="tok-comment">// --- 1. Naive check-then-insert (no lock / no DB exclusion constraint) ---</span>
function runNaiveBookingBurst(requests) {
  const bookings = [];
  const batchSize = 5;
  for (let i = 0; i &lt; requests.length; i += batchSize) {
    const batch = requests.slice(i, i + batchSize);
    const snapshot = [...bookings];
    for (const req of batch) {
      const conflict = snapshot.some(
        (b) =&gt; b.roomId === req.roomId &amp;&amp; intervalsOverlap(b.startMin, b.endMin, req.startMin, req.endMin)
      );
      if (!conflict) {
        bookings.push({ id: &#96;B-&#36;{bookings.length + 1}&#96;, ...req, status: 'CONFIRMED' });
      }
    }
  }
  return bookings;
}

<span class="tok-comment">// --- 2. Interview-grade engine: Atomic Exclusion + Idempotency + Hold TTL + Anti-Hoarding ---</span>
class LabFlowBookingEngine {
  constructor(holdTtlMin = 10, maxActiveHoldsPerUser = 2) {
    this.holdTtlMin = holdTtlMin;
    this.maxActiveHoldsPerUser = maxActiveHoldsPerUser;
    this.bookings = [];
    this.idempotencyMap = new Map();
    this.nextId = 1;
  }

  expireOldHolds(nowMin) {
    let expired = 0;
    for (const b of this.bookings) {
      if (b.status === 'HOLD' &amp;&amp; b.expiresAtMin &lt;= nowMin) {
        b.status = 'EXPIRED';
        expired++;
      }
    }
    return expired;
  }

  createHold(req, nowMin) {
    this.expireOldHolds(nowMin);

    if (this.idempotencyMap.has(req.idempotencyKey)) {
      return { ok: true, idempotentReplay: true, booking: this.idempotencyMap.get(req.idempotencyKey) };
    }

    const userActiveHolds = this.bookings.filter(
      (b) =&gt; b.userId === req.userId &amp;&amp; b.status === 'HOLD'
    ).length;
    if (userActiveHolds &gt;= this.maxActiveHoldsPerUser) {
      return { ok: false, code: 429, reason: 'USER_HOLD_QUOTA_EXCEEDED' };
    }

    const conflict = this.bookings.some(
      (b) =&gt;
        b.roomId === req.roomId &amp;&amp;
        (b.status === 'HOLD' || b.status === 'CONFIRMED') &amp;&amp;
        intervalsOverlap(b.startMin, b.endMin, req.startMin, req.endMin)
    );
    if (conflict) {
      return { ok: false, code: 409, reason: 'SLOT_OVERLAP_CONFLICT' };
    }

    const booking = {
      id: &#96;LF-&#36;{this.nextId++}&#96;,
      roomId: req.roomId,
      userId: req.userId,
      startMin: req.startMin,
      endMin: req.endMin,
      status: 'HOLD',
      expiresAtMin: nowMin + this.holdTtlMin,
    };
    this.bookings.push(booking);
    this.idempotencyMap.set(req.idempotencyKey, booking);
    return { ok: true, idempotentReplay: false, booking };
  }

  confirmHold(bookingId, nowMin) {
    this.expireOldHolds(nowMin);
    const b = this.bookings.find((x) =&gt; x.id === bookingId);
    if (!b || b.status !== 'HOLD') {
      return { ok: false, code: 409, reason: 'HOLD_NOT_ACTIVE_OR_EXPIRED' };
    }
    b.status = 'CONFIRMED';
    return { ok: true, booking: b };
  }

  countOverlaps() {
    const active = this.bookings.filter((b) =&gt; b.status === 'HOLD' || b.status === 'CONFIRMED');
    let overlaps = 0;
    for (let i = 0; i &lt; active.length; i++) {
      for (let j = i + 1; j &lt; active.length; j++) {
        if (
          active[i].roomId === active[j].roomId &amp;&amp;
          intervalsOverlap(active[i].startMin, active[i].endMin, active[j].startMin, active[j].endMin)
        ) {
          overlaps++;
        }
      }
    }
    return overlaps;
  }
}

<span class="tok-comment">// --- 07:00 opening rush on LAB-302: 50 students clicking overlapping slots ---</span>
const burstRequests = Array.from({ length: 50 }, (_, i) =&gt; {
  const slots = [
    [540, 660], <span class="tok-comment">// 09:00-11:00</span>
    [600, 720], <span class="tok-comment">// 10:00-12:00</span>
    [510, 570], <span class="tok-comment">// 08:30-09:30</span>
  ];
  const [startMin, endMin] = slots[i % 3];
  return {
    roomId: 'LAB-302',
    userId: &#96;SV-&#36;{i + 1}&#96;,
    startMin,
    endMin,
    idempotencyKey: &#96;idem-burst-&#36;{i + 1}&#96;,
  };
});

const naiveBooked = runNaiveBookingBurst(burstRequests);
let naiveOverlaps = 0;
for (let i = 0; i &lt; naiveBooked.length; i++) {
  for (let j = i + 1; j &lt; naiveBooked.length; j++) {
    if (intervalsOverlap(naiveBooked[i].startMin, naiveBooked[i].endMin, naiveBooked[j].startMin, naiveBooked[j].endMin)) {
      naiveOverlaps++;
    }
  }
}
assert.ok(naiveOverlaps &gt; 0);

const engine = new LabFlowBookingEngine(10, 2);
let okCount = 0;
let conflict409 = 0;
for (const req of burstRequests) {
  const res = engine.createHold(req, 420);
  if (res.ok) okCount++;
  else if (res.code === 409) conflict409++;
}
assert.equal(okCount, 1);
assert.equal(conflict409, 49);
assert.equal(engine.countOverlaps(), 0);

const replay = engine.createHold(burstRequests[0], 421);
assert.equal(replay.ok, true);
assert.equal(replay.idempotentReplay, true);
assert.equal(replay.booking.id, 'LF-1');

const lateConfirm = engine.confirmHold('LF-1', 431);
assert.equal(lateConfirm.ok, false);
const reclaimed = engine.createHold(
  { roomId: 'LAB-302', userId: 'SV-99', startMin: 540, endMin: 660, idempotencyKey: 'idem-reclaim' },
  431
);
assert.equal(reclaimed.ok, true);
const confirmed = reclaimed.ok ? engine.confirmHold(reclaimed.booking.id, 432) : null;
assert.equal(confirmed?.ok, true);

const hoardEngine = new LabFlowBookingEngine(10, 2);
let hoardAllowed = 0;
let hoardBlocked429 = 0;
for (let r = 1; r &lt;= 12; r++) {
  const res = hoardEngine.createHold(
    { roomId: &#96;LAB-&#36;{100 + r}&#96;, userId: 'BOT-1', startMin: 540, endMin: 660, idempotencyKey: &#96;bot-&#36;{r}&#96; },
    420
  );
  if (res.ok) hoardAllowed++;
  else if (res.code === 429) hoardBlocked429++;
}
assert.equal(hoardAllowed, 2);
assert.equal(hoardBlocked429, 10);

const t0 = performance.now();
const stress = new LabFlowBookingEngine(10, 50);
let sOk = 0;
let s409 = 0;
for (let i = 0; i &lt; 10000; i++) {
  const room = &#96;LAB-&#36;{i % 100}&#96;;
  const slotIdx = Math.floor(i / 100) % 12;
  const start = 420 + slotIdx * 60;
  const res = stress.createHold(
    { roomId: room, userId: &#96;U-&#36;{i % 500}&#96;, startMin: start, endMin: start + 60, idempotencyKey: &#96;s-&#36;{i}&#96; },
    420
  );
  if (res.ok) sOk++;
  else s409++;
}
const stressMs = performance.now() - t0;
assert.equal(stress.countOverlaps(), 0);
assert.equal(sOk, 1200);

console.log('OK 7/7 (Node.js Demo 3 - kiem thu LabFlow dat phong: race, idempotency, TTL hold, anti-hoarding)');
console.log('');
console.log('=== 1. CU SOC 07:00: 50 SINH VIEN CUNG DAT PHONG LAB-302 (KHUNG CHONG LAN) ===');
console.log(&#96;Naive Check-then-Insert : tao &#36;{naiveBooked.length} don, so cap chong lan (double-booking) = &#36;{naiveOverlaps}&#96;);
console.log(&#96;Atomic Exclusion + Hold : tao &#36;{okCount} don, tu choi 409 = &#36;{conflict409}, so cap chong lan = &#36;{engine.countOverlaps()}&#96;);
console.log('');
console.log('=== 2. IDEMPOTENCY RETRY, GHOST HOLD TTL (10 PHUT) &amp; CHONG BOT OM PHONG ===');
console.log(&#96;Retry cung Idempotency-Key : idempotentReplay=&#36;{replay.idempotentReplay}, tra dung ma don=&#36;{replay.booking.id}&#96;);
console.log(&#96;Xac nhan sau khi qua 10p   : ok=&#36;{lateConfirm.ok} (&#36;{lateConfirm.reason ?? lateConfirm.booking.status}) -&gt; SV-99 dat lai va xac nhan=&#36;{confirmed ? confirmed.booking.status : reclaimed.reason}&#96;);
console.log(&#96;1 tai khoan om 12 phong    : cho giu=&#36;{hoardAllowed}, chan 429=&#36;{hoardBlocked429} (tran &#36;{hoardEngine.maxActiveHoldsPerUser} hold/user)&#96;);
console.log('');
console.log(&#96;Stress test 10.000 yeu cau / 100 phong: thanh cong=&#36;{sOk}, 409=&#36;{s409}, chong lan=&#36;{stress.countOverlaps()}, thoi gian=&#36;{stressMs.toFixed(2)} ms (1 lan chay tren may soan)&#96;);</code></pre>

<div class="out">OK 7/7 (Node.js Demo 3 - kiem thu LabFlow dat phong: race, idempotency, TTL hold, anti-hoarding)

=== 1. CU SOC 07:00: 50 SINH VIEN CUNG DAT PHONG LAB-302 (KHUNG CHONG LAN) ===
Naive Check-then-Insert : tao 5 don, so cap chong lan (double-booking) = 8
Atomic Exclusion + Hold : tao 1 don, tu choi 409 = 49, so cap chong lan = 0

=== 2. IDEMPOTENCY RETRY, GHOST HOLD TTL (10 PHUT) &amp; CHONG BOT OM PHONG ===
Retry cung Idempotency-Key : idempotentReplay=true, tra dung ma don=LF-1
Xac nhan sau khi qua 10p   : ok=false (HOLD_NOT_ACTIVE_OR_EXPIRED) -&gt; SV-99 dat lai va xac nhan=CONFIRMED
1 tai khoan om 12 phong    : cho giu=2, chan 429=10 (tran 2 hold/user)

Stress test 10.000 yeu cau / 100 phong: thanh cong=1200, 409=8800, chong lan=0, thoi gian=171.01 ms (1 lan chay tren may soan)</div>
<p><em>Measurement note:</em> <code>171.01 ms</code> for 10,000 in-memory booking checks was measured in a single run on the authoring machine (macOS arm64, Node.js v26.8.1) — real disk-backed PostgreSQL transactions add I/O latency.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — relying only on a Redis lock or a queue to prevent double-booking.</strong> A Redis lock can expire mid-GC pause or lose state during failover, letting two writers enter the database at once. Even queueing writes does not automatically stop duplicate state mutations: in Minh's desktop-release incident on <code>notes.example</code> (11–12/03/2026), GitHub Actions <code>concurrency:</code> only <em>queued</em> overlapping runs rather than blocking duplicate publishes, resulting in 11 version bumps in 4.5 hours and a version built twice! Always put the hard correctness invariant (<code>EXCLUDE USING gist</code> / conditional <code>UPDATE</code> / unique constraint) directly inside the primary database, and treat Redis or queues strictly as speed/smoothing layers.</p></div>

<h3>5. High-frequency grill points, "What if...?" and the attacker's angle</h3>
<p>Across all three New-Grad problems, interviewers rarely stop at your clean center diagram. They pick one arrow and push until it bends. Here is your 6-point grill map so none of those follow-ups catch you off guard:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Rate Limiter — "Your Redis cluster dies at peak traffic. Does the whole site go down?"</div><div class="lz-nsub">Split by route criticality: <strong>fail-open</strong> for cheap read routes (<code>GET /v1/labs</code>) so users still browse, and <strong>degraded local per-pod cap → fail-closed 429</strong> for expensive paid routes (<code>POST /v1/ai/ask</code>) so your LLM bill cannot spike.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Rate Limiter — "Your 10 API pods have clocks drifted by 3 seconds. Does Fixed/Sliding Window break?"</div><div class="lz-nsub">Never compute window timestamps on API pods. Call Redis's single server clock (<code>redis.call('TIME')</code>) inside the atomic Lua script so all pods agree on one monotonic clock.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Notification — "SMTP returns 503 for 5 minutes. Why don't your workers DDoS the provider?"</div><div class="lz-nsub">Isolate Email in its own queue, apply <strong>Exponential Backoff + Full Jitter</strong>, open a circuit breaker (like <code>notes.example</code>'s LLM gateway breaker that pauses a failing provider and probes periodically), and move permanently bad addresses to a DLQ.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Notification — "What stops a dev/staging test script from emailing real users?"</div><div class="lz-nsub">Enforce an environment-level <strong>Sandbox Guard</strong> inside the dispatcher itself (and separate credentials per environment) so non-production environments route to a sandbox sink by default — the exact fix after the 02/05/2026 <code>notes.example</code> incident.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">LabFlow Booking — "The student clicks Confirm at 10:01 right as the expiry job runs (or lags). Who wins, and won't an expired hold block new bookings?"</div><div class="lz-nsub">Two atomic defenses ensure correctness never depends on the background worker: (1) on confirm, PostgreSQL's row lock decides cleanly via <code>UPDATE bookings SET status='CONFIRMED' WHERE id=&#36;1 AND status='HOLD' AND expires_at &gt; now()</code> (0 rows updated → <code>409</code>); (2) on new bookings, because PostgreSQL does not allow <code>now()</code> inside <code>EXCLUDE USING gist ... WHERE (status IN ('HOLD', 'CONFIRMED'))</code>, a lagging reclaimer would leave expired holds triggering false <code>409</code> errors — so the <code>createHold</code> transaction runs an inline per-room cleanup first (<code>UPDATE bookings SET status='EXPIRED' WHERE room_id=&#36;1 AND status='HOLD' AND expires_at &lt;= now()</code>, equivalent to <code>expireOldHolds()</code> in Demo 3) right before <code>INSERT</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">LabFlow Booking — "What if a user books a room AND 3 IoT kits in one click?"</div><div class="lz-nsub">Wrap both inserts (room slot + equipment reservation rows) inside one PostgreSQL transaction with a deterministic lock order (sort <code>resource_id</code> ascending before locking) to prevent deadlocks and guarantee all-or-nothing atomicity.</div></div></div>
</div>

<h4>What if...? (Four rapid-fire scenarios to practice aloud)</h4>
<ul>
<li><strong>What if LabFlow sends the confirmation email synchronously inside <code>POST /v1/bookings/{id}/confirm</code>?</strong> If SMTP stalls or retries slowly, the HTTP request hangs — and behind Cloudflare (which cuts requests after roughly 100–125 seconds with HTTP 524, as seen on <code>notes.example</code>), the student sees a timeout error even though the booking actually succeeded in Postgres, prompting frantic duplicate clicks. Always commit booking + outbox row fast (&lt; 50 ms) and send email asynchronously.</li>
<li><strong>What if your PostgreSQL primary dies right after 500 students confirm their rooms?</strong> If you run asynchronous replication without verified failover/backup drills, recently committed bookings can be lost. Remember the official <strong>GitLab.com database outage postmortem (31 January 2017)</strong>: under heavy load and replication lag, multiple backup mechanisms turned out to be broken when needed most. State clearly in Stage 7: semi-synchronous standby for booking integrity + automated periodic restore drills.</li>
<li><strong>What if a student loses Wi-Fi right after clicking "Hold Room" and clicks again 5 seconds later?</strong> Without an <code>Idempotency-Key</code> generated by the client per booking attempt, the second click hits the exclusion constraint and fails with a confusing <code>409 Conflict</code> against <em>the student's own hold</em>! With <code>UNIQUE(user_id, idempotency_key)</code>, the retry returns HTTP 200/201 with the exact same hold ID.</li>
<li><strong>What if a campus suddenly grows 20× (10,000 rooms, 10× opening-day rush)?</strong> Because room conflicts are strictly scoped to one <code>room_id</code> (or <code>campus_id</code>), you have a clean future sharding key (<code>campus_id</code>) with zero cross-shard joins for single-room booking — mention this in one sentence during Stage 7 without over-engineering Stage 5.</li>
</ul>

<h4>The attacker's angle (how real abusers break these 3 systems — and how you block them)</h4>
<ul>
<li><strong>Rate Limiter abuse — boundary bursts &amp; header spoofing:</strong> an attacker fires a full quota at <code>:59.9s</code> and another full quota at <code>:00.1s</code> to double throughput against Fixed Window, or rotates fake <code>X-Forwarded-For</code> headers to evade IP limits. <em>Defense:</em> use Sliding Window Counter / Token Bucket in Redis Lua, strip client-supplied proxy headers at Nginx/Cloudflare, and combine per-account + per-verified-IP limits.</li>
<li><strong>Notification abuse — OTP/email bombing &amp; staging leaks:</strong> an attacker spams "forgot password" or "resend lab invite" against one victim's email/phone to flood their inbox and burn your SMS/SMTP quota (and destroy your sender reputation). <em>Defense:</em> enforce strict per-recipient cooldowns (e.g., 1 OTP/60s, max 5/day), require CAPTCHA/rate limiting on the trigger endpoint, sanitize templates against header/HTML injection, and enforce mandatory non-prod Sandbox Guards (the sample lesson from <code>notes.example</code>'s 02/05/2026 accidental test-email run that caused dozens of external bounces).</li>
<li><strong>Booking abuse — room-hoarding bots &amp; race-condition double-booking:</strong> a script opens 50 parallel connections at 07:00 to hoard every prime lab slot in <code>HOLD</code> state (denial of inventory) or exploit check-then-insert races. <em>Defense:</em> database-level <code>EXCLUDE USING gist</code> stops every race, short Hold TTL (5–10 min) reclaims abandoned holds, per-user active-hold quota (max 2 holds) stops hoarding, and rate limiting on <code>POST /bookings/holds</code> slows scripted bursts.</li>
</ul>

<p><strong>Audit your own whiteboard &amp; grill readiness</strong> by running Demo 4 (<code>.venv/bin/python chay/pvbt-4-3-de-mau/04-whiteboard-grill-audit.py</code>). It computes a hand-verifiable weighted score across 5 axes — <code>A1</code> Whiteboard 4-Zone Clarity (0.15), <code>A2</code> Architecture-Linked Math (0.15), <code>A3</code> Correctness Core (0.30), <code>A4</code> Failure &amp; Attacker Resilience (0.25), and <code>A5</code> Trade-offs (0.15) — and flags any <code>1/4</code> disqualifier immediately:</p>

<pre><code class="language-python"><span class="tok-comment"># 04-whiteboard-grill-audit.py</span>
<span class="tok-comment"># 5-axis self-audit scorer for New-Grad virtual whiteboard &amp; grill readiness (teaching model).</span>
<span class="tok-comment"># Usage: .venv/bin/python chay/pvbt-4-3-de-mau/04-whiteboard-grill-audit.py</span>

import numpy as np

AXES = [
    "A1 Bo cuc bang trang 4 vung",
    "A2 Uoc luong gan kien truc",
    "A3 Loi dung dan (atomic/dedup)",
    "A4 Chiu hoi xoay su co &amp; ke xau",
    "A5 Danh doi &amp; gioi han",
]
WEIGHTS = np.array([0.15, 0.15, 0.30, 0.25, 0.15])
assert abs(float(np.sum(WEIGHTS)) - 1.0) &lt; 1e-9

def evaluate_whiteboard(label, scores):
    arr = np.array(scores, dtype=float)
    assert arr.shape == (5,), "Need exactly 5 scores"
    assert np.all((arr &gt;= 1.0) &amp; (arr &lt;= 4.0)), "Scores must be in [1..4]"
    weighted = float(np.dot(arr, WEIGHTS))
    min_score = float(np.min(arr))
    weak_axes = [AXES[i] for i in range(5) if arr[i] == min_score]

    if min_score &lt;= 1.0:
        band = "Chua dat (co diem liet — de truot khi bi hoi xoay)"
    elif weighted &gt;= 3.20 and min_score &gt;= 3.0:
        band = "Tin hieu manh (New Grad manh / tiem can Mid-Level)"
    elif weighted &gt;= 2.50 and min_score &gt;= 2.0:
        band = "Dat muc New Grad (vung loi, can nang chieu sau khi bi hoi xoay)"
    else:
        band = "Chua vung (can luyen lai 1 de mau bam gio 45 phut)"

    return {
        "label": label,
        "scores": scores,
        "weighted": weighted,
        "min_score": min_score,
        "weak_axes": weak_axes,
        "band": band,
    }

<span class="tok-comment"># Hand-verified checks</span>
assert abs(evaluate_whiteboard("Hand1", [3, 3, 3, 3, 3])["weighted"] - 3.0) &lt; 1e-9
assert abs(evaluate_whiteboard("Hand2", [3, 3, 4, 3, 3])["weighted"] - 3.30) &lt; 1e-9
assert evaluate_whiteboard("Hand3", [4, 4, 1, 4, 4])["band"].startswith("Chua dat")
r_ng = evaluate_whiteboard("Hand4", [2, 2, 3, 3, 2])
assert abs(r_ng["weighted"] - 2.55) &lt; 1e-9
assert r_ng["band"].startswith("Dat muc New Grad")

print("OK 6/6 (Python/numpy Demo 4 - phieu tu cham bang trang ao &amp; chiu hoi xoay)")
print()

profiles = [
    ("Ho so A - Ve dep nhung khong giai quyet race condition (diem liet A3)", [4, 3, 1, 2, 2]),
    ("Ho so B - Hoc thuoc so do sach giao khoa, do khi bi hoi xoay su co", [3, 2, 3, 1, 2]),
    ("Ho so C - Chuan New Grad/Mid: bang 4 vung gon, vung loi &amp; chiu hoi xoay", [3, 3, 4, 3, 3]),
    ("Mau tu cham cua ban (sua 5 diem sau buoi ve thu LabFlow 45 phut)", [3, 2, 3, 2, 2]),
]

print("=== PHIEU TU CHAM 5 TRUC BANG TRANG &amp; HOI XOAY (THANG 1..4, GIA DINH LUYEN TAP) ===")
for name, sc in profiles:
    r = evaluate_whiteboard(name, sc)
    print(f"* {r['label']}")
    print(f"  Diem 5 truc : {sc} -&gt; Tong trong so = {r['weighted']:.2f}/4.00")
    print(f"  Khau yeu    : {r['min_score']:.0f}/4 ({', '.join(r['weak_axes'])})")
    print(f"  Ket luan    : {r['band']}")
    print()</code></pre>

<div class="out">OK 6/6 (Python/numpy Demo 4 - phieu tu cham bang trang ao &amp; chiu hoi xoay)

=== PHIEU TU CHAM 5 TRUC BANG TRANG &amp; HOI XOAY (THANG 1..4, GIA DINH LUYEN TAP) ===
* Ho so A - Ve dep nhung khong giai quyet race condition (diem liet A3)
  Diem 5 truc : [4, 3, 1, 2, 2] -&gt; Tong trong so = 2.15/4.00
  Khau yeu    : 1/4 (A3 Loi dung dan (atomic/dedup))
  Ket luan    : Chua dat (co diem liet — de truot khi bi hoi xoay)

* Ho so B - Hoc thuoc so do sach giao khoa, do khi bi hoi xoay su co
  Diem 5 truc : [3, 2, 3, 1, 2] -&gt; Tong trong so = 2.20/4.00
  Khau yeu    : 1/4 (A4 Chiu hoi xoay su co &amp; ke xau)
  Ket luan    : Chua dat (co diem liet — de truot khi bi hoi xoay)

* Ho so C - Chuan New Grad/Mid: bang 4 vung gon, vung loi &amp; chiu hoi xoay
  Diem 5 truc : [3, 3, 4, 3, 3] -&gt; Tong trong so = 3.30/4.00
  Khau yeu    : 3/4 (A1 Bo cuc bang trang 4 vung, A2 Uoc luong gan kien truc, A4 Chiu hoi xoay su co &amp; ke xau, A5 Danh doi &amp; gioi han)
  Ket luan    : Tin hieu manh (New Grad manh / tiem can Mid-Level)

* Mau tu cham cua ban (sua 5 diem sau buoi ve thu LabFlow 45 phut)
  Diem 5 truc : [3, 2, 3, 2, 2] -&gt; Tong trong so = 2.45/4.00
  Khau yeu    : 2/4 (A2 Uoc luong gan kien truc, A4 Chiu hoi xoay su co &amp; ke xau, A5 Danh doi &amp; gioi han)
  Ket luan    : Chua vung (can luyen lai 1 de mau bam gio 45 phut)</div>

<h3>How companies actually run this</h3>
<p>According to official interview-prep guides from Amazon (SDE II Interview Prep), Meta (SWE Onsite Prep), and Google's SRE Workbook (NALSD), interviewers pick well-known problems like Rate Limiter, Notification Service, or Room Booking <strong>not</strong> to check whether you memorized a diagram from a book, but to test how cleanly you reason from first principles under live questioning. Because the interviewer already knows every box in these three designs, they quickly spot memorized buzzwords ("add Kafka and shard Postgres") and immediately probe the one invariant that actually makes the system work: atomic quota updates, isolated channel queues with backoff/dedup, or database-level double-booking prevention. Clear, honest engineering beats grandiose multi-region slides every single time at New Grad and early Mid-Level.</p>

<div class="note-ct"><strong>Sample-project bridge (LabFlow &amp; <code>notes.example</code>):</strong> all three problems show up in the sample projects. Minh's <strong><code>notes.example</code></strong> AI gateway runs per-minute/per-day/per-IP question rate limits and learned the hard way on <strong>02/05/2026</strong> why email dispatchers need an automatic non-prod sandbox guard; Minh's 11–12/03/2026 desktop release race showed why queueing alone cannot prevent duplicate mutations; and your <strong>LabFlow</strong> capstone is literally Problem 3 (room &amp; equipment booking). Citing lessons you actually debugged makes your answers unmistakably authentic.</div>

<h3>What interviewers will ask</h3>
<p>Here is how interviewers probe these three classic designs across experience levels:</p>

<ol>
<li><strong>Intern / OJT level — "For LabFlow room booking, why isn't running a <code>SELECT</code> to check if the room is free and then running <code>INSERT</code> enough?"</strong>
  <ul>
  <li><em>Short sample answer:</em> "Because two concurrent requests at 07:00 can both run <code>SELECT</code> before either commits, both see an empty room, and both execute <code>INSERT</code> — causing double-booking. We enforce non-overlapping intervals atomically inside PostgreSQL using an <code>EXCLUDE USING gist</code> constraint (or row lock on the room) so the second writer immediately gets a clean <code>409 Conflict</code>."</li>
  <li><em>Next "why" follow-up:</em> "If the student retries because their Wi-Fi blipped, won't the exclusion constraint reject their own retry?" (Checks whether you pair the constraint with an <code>Idempotency-Key</code>.)</li>
  <li><em>Common mistake:</em> Saying "we will disable the submit button on the frontend" as the only defense against double-booking.</li>
  </ul>
</li>
<li><strong>Fresher / New Grad level — "In our Rate Limiter, why do you prefer Sliding Window Counter or Token Bucket over Fixed Window, and what happens if Redis goes down?"</strong>
  <ul>
  <li><em>Short sample answer:</em> "Fixed Window leaks up to 2× traffic across a minute boundary (20 requests in 1 second for a 10/min cap). Token Bucket holds a strict cap and Sliding Window Counter stays O(1) memory while eliminating the 2× spike (admitting at most ~1 approximation request). If Redis fails, we split by route risk: fail-open on cheap public reads, and fall back to a tight per-pod local cap or fail-closed 429 on expensive routes like an LLM API."</li>
  <li><em>Next "why" follow-up:</em> "Why do you run a Lua script in Redis instead of calling <code>GET</code> then <code>INCR</code> from Node.js?" (Checks multi-pod race conditions and server-clock consistency.)</li>
  <li><em>Common mistake:</em> Answering "always fail-open" or "always fail-closed" without distinguishing read-only routes from cost/security-sensitive routes.</li>
  </ul>
</li>
<li><strong>1–2 years experience (approaching Mid-Level / SDE II) — "Our Notification Service sends both urgent booking/OTP pushes and 50,000 bulk campus emails. How do you stop an SMTP slowdown from delaying push alerts and stop retries from DDoSing the email vendor?"</strong>
  <ul>
  <li><em>Short sample answer:</em> "First, isolate queues by channel and priority (High-Priority Push vs Bulk Email) because our math showed SMTP drains 10× slower than Push (100 s vs 10 s), so a single queue causes Head-of-Line Blocking. Second, use Transactional Outbox + a dedup key <code>(event_id, user_id, channel)</code>, throttle workers to the vendor cap, retry 5xx/429 with Exponential Backoff + Full Jitter (cutting retry spikes by ~2.7× in simulation), open a circuit breaker on sustained outages, and route dead jobs to a DLQ."</li>
  <li><em>Next "why" follow-up:</em> "Can you guarantee a user never receives the same email twice?" (Tests honesty about at-least-once delivery across network timeouts after the provider accepts the message.)</li>
  <li><em>Common mistake:</em> Claiming "Kafka gives us exactly-once email delivery" without realizing external SMTP calls sit outside Kafka's transaction boundary.</li>
  </ul>
</li>
<li><strong>3+ years experience — "Walk me through the worst edge cases in LabFlow Booking: a student confirms at minute 10:01 right as the hold expires, bots try to hoard all rooms at 07:00, and the campus grows 20×."</strong>
  <ul>
  <li><em>Short sample answer:</em> "For the 10:01 race, we never trust the background expiry job alone — confirmation runs an atomic conditional <code>UPDATE ... WHERE id=&#36;1 AND status='HOLD' AND expires_at &gt; now()</code> so either confirm or expiry wins cleanly, and <code>createHold</code> first runs an inline per-room cleanup (<code>UPDATE bookings SET status='EXPIRED' WHERE room_id=&#36;1 AND status='HOLD' AND expires_at &lt;= now()</code>) before <code>INSERT</code> so a lagging worker never causes false 409s against the <code>EXCLUDE</code> constraint. Against hoarding bots, we combine edge/API rate limits, short 10-minute Hold TTL, and a per-user active-hold cap (max 2). For 20× growth, room conflicts stay local to a campus, so we can shard PostgreSQL cleanly by <code>campus_id</code> while keeping read availability cached in Redis, backed by standby failover and periodic restore drills."</li>
  <li><em>Next "why" follow-up:</em> "What if a booking must reserve both a room and 3 shared IoT kits atomically across tables?" (Tests deterministic lock ordering to prevent deadlocks and single-transaction invariants.)</li>
  <li><em>Common mistake:</em> Prematurely proposing distributed two-phase commit (2PC) across microservices before proving a single PostgreSQL primary cannot handle 500 writes/s.</li>
  </ul>
</li>
</ol>

<p>Next up, move from high-level architecture into class boundaries and clean code in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-4-object-design">Lesson 4.4 (Object-Oriented &amp; Low-Level Design)</a>, put all of Chapter 4 into practice in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-5-lab">Lab 4</a>, explore SRE hardware sizing in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-3-nalsd">Lesson 5.3 (NALSD)</a>, see AI gateway design in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-6-3-llm-app-design">Lesson 6.3</a>, or test yourself on a full scored mock in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-2-mock-design">Lesson 11.2</a> alongside <a href="/roadmap/system-design">/roadmap/system-design</a> and <a href="/roadmap/backend">/roadmap/backend</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/pvbt-4-3-de-mau/01-rate-limiter-grill-sim.mjs</code> as-is first (<code>OK 6/6</code>). Then change the second burst in <code>burstTimestamps</code> from <code>60.5</code> to <code>66.5</code> (7 seconds after <code>59.5s</code>, enough time at <code>10/60 ≈ 0.167 token/s</code> to refill &gt; 1 token), and comment out or update the two fixed assertions <code>assert.equal(swAllowed, 11)</code> (→ <code>12</code>) and <code>assert.equal(tbAllowed, 10)</code> (→ <code>11</code>) before re-running so you can observe <code>TokenBucketLimiter</code> rising to <code>11/20</code> and <code>SlidingWindowCounterLimiter</code> rising to <code>12/20</code>.</li>
<li>Run <code>.venv/bin/python chay/pvbt-4-3-de-mau/02-notification-burst-math.py</code> as-is (<code>OK 6/6</code>). Then lower <code>provider_rate[2]</code> (Email SMTP cap) from <code>500.0</code> to <code>200.0</code> msg/s and comment out or update <code>assert abs(drain_seconds[2] - 100.0) &lt; 1e-9</code> (→ <code>250.0</code>) to see how far the email drain time stretches compared to Push (<code>10.00s</code>).</li>
<li>Run <code>node chay/pvbt-4-3-de-mau/03-labflow-booking-race-sim.mjs</code> as-is (<code>OK 7/7</code>). Then lower <code>maxActiveHoldsPerUser</code> in <code>hoardEngine</code> from <code>2</code> to <code>1</code> and increase <code>holdTtlMin</code> in <code>engine</code> from <code>10</code> to <code>15</code>. Because those edits intentionally change the test expectations, comment out or update the fixed assertions in Scenarios 4 &amp; 5 before re-running — <code>assert.equal(lateConfirm.ok, false)</code> (→ <code>true</code>), <code>assert.equal(reclaimed.ok, true)</code> (→ <code>false</code>), <code>assert.equal(confirmed?.ok, true)</code> (remove/skip), <code>assert.equal(hoardAllowed, 2)</code> (→ <code>1</code>), and <code>assert.equal(hoardBlocked429, 10)</code> (→ <code>11</code>) — so the script prints cleanly instead of throwing <code>AssertionError</code>, letting you observe <code>lateConfirm.ok</code> flip to <code>true</code> (<code>CONFIRMED</code>) while <code>SV-99</code> receives <code>SLOT_OVERLAP_CONFLICT</code> and <code>BOT-1</code> is capped at 1 hold.</li>
<li>Open a blank virtual whiteboard (Excalidraw or paper), set a 45-minute timer, and draw the 4 zones for <strong>LabFlow Room Booking</strong> while speaking aloud. Then edit the 4th profile in <code>chay/pvbt-4-3-de-mau/04-whiteboard-grill-audit.py</code> with your honest 5 scores and run it to see your single weakest axis.</li>
</ol>
<p><strong>Done when:</strong> all four unmodified scripts in <code>chay/pvbt-4-3-de-mau/</code> pass their assertions (<code>OK 6/6</code> and <code>OK 7/7</code>), you have verified the <code>66.5s</code> refill shift in Demo 1 and the <code>holdTtlMin = 15</code> flip in Demo 3 (with the fixed assertions updated/commented during the experiment), and you have saved a 4-zone whiteboard sketch plus your 5-axis self-audit score from Demo 4.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">4-Zone Whiteboard Blueprint</span><span class="v">Fixed canvas layout (Top-Left scope/math, Bottom-Left API/schema, Center 6–9 numbered boxes, Right deep dive/risks) that keeps 45-minute diagrams readable.</span></div>
<div class="kv"><span class="k">Boundary Burst</span><span class="v">Sending full quota just before and just after a fixed-window reset to push 2× the allowed rate in under a second.</span></div>
<div class="kv"><span class="k">Fail-Open vs Fail-Closed</span><span class="v">Whether a rate limiter allows traffic (availability first) or blocks with 429 (cost/security first) when its Redis counter store is unreachable.</span></div>
<div class="kv"><span class="k">Head-of-Line Blocking</span><span class="v">Fast messages (Push/OTP) stalling behind slow ones (bulk SMTP email) because both share a single undifferentiated queue.</span></div>
<div class="kv"><span class="k">Exponential Backoff + Full Jitter</span><span class="v">Doubling retry delay bounds with random spread across <code>[0, bound]</code> so thousands of failed workers do not hammer a recovering provider simultaneously.</span></div>
<div class="kv"><span class="k">Exclusion Constraint (EXCLUDE USING gist)</span><span class="v">PostgreSQL database constraint that atomically rejects overlapping time ranges (<code>tstzrange</code>) for the same room, preventing double-booking at the storage layer.</span></div>
<div class="kv"><span class="k">Ghost Hold &amp; TTL Reclaimer</span><span class="v">A temporary <code>HOLD</code> reservation left unconfirmed by a user or bot, automatically freed after its expiry timestamp (TTL) plus atomic <code>expires_at &gt; now()</code> confirm checks and inline per-room expiry cleanup before new inserts.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Divide every virtual whiteboard into <strong>four clean zones</strong> (Scope/Math, API/Schema, Center 6–9 numbered boxes, Right Deep-Dive/Risks) so your thinking stays legible under a 45-minute clock.</li>
<li>On a <strong>Rate Limiter</strong>, prove you understand the boundary-burst flaw of Fixed Window, use an atomic Redis Lua script with Redis server time to eliminate multi-pod races, and choose fail-open vs fail-closed per route criticality.</li>
<li>On a <strong>Notification Service</strong>, back up your queue split with drain math (Email 100 s vs Push 10 s), prevent retry storms with Exponential Backoff + Full Jitter, be honest about at-least-once + dedup, and enforce a non-prod Sandbox Guard.</li>
<li>On <strong>LabFlow Room Booking</strong>, enforce zero overlapping slots directly inside PostgreSQL (<code>EXCLUDE USING gist</code>), pair it with <code>Idempotency-Key</code> for retries, use a two-phase <code>HOLD</code> with TTL + atomic conditional confirm, and cap active holds per user against bots.</li>
<li>Never rely on queues or Redis locks alone as your sole correctness guarantee — keep hard invariants in the primary database and use Redis/queues for speed and smoothing.</li>
<li>Practice the 6 high-frequency grill questions aloud and score your whiteboard runs across the 5 axes until you have zero <code>1/4</code> weak spots.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — SDE II Interview Prep</span><span class="lc-sub">Official guidance on how Amazon evaluates system design interviews: scalability, failure handling, maintainability, and explicit trade-offs.</span></span>
</a>
<a class="link-card" href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Careers — SWE Onsite Prep</span><span class="lc-sub">Meta's page about its software engineer onsite, with a link to the full interview guide.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/non-abstract-design/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Non-Abstract Large System Design (NALSD)</span><span class="lc-sub">Free official SRE chapter on grounding architecture boxes in concrete capacity numbers, bottlenecks, and failure modes.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Official reference for range types (<code>tstzrange</code>), <code>btree_gist</code>, and <code>EXCLUDE USING gist</code> constraints used to guarantee zero overlapping bookings.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">The System Design Primer (GitHub)</span><span class="lc-sub">Well-maintained open-source reference of latency numbers, caching, queues, and worked design trade-offs for interview prep.</span></span>
</a>
<a class="link-card" href="https://www.techinterviewhandbook.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Tech Interview Handbook</span><span class="lc-sub">Structured interview prep guide covering system design communication, time management, and whiteboard best practices.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.3 · Đề mẫu mức New Grad</span>
<h2>Giải trọn ba đề System Design kinh điển trên bảng trắng ảo — Rate Limiter, Dịch vụ thông báo và Hệ đặt phòng LabFlow</h2>
<p class="lead">Thuộc khung 7 bước 45 phút ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-2-khung-45">Bài 4.2</a> mới chỉ là một nửa chặng đường; nửa còn lại là áp nó trơn tru vào đúng những nhóm đề mà các công ty khu vực và big tech hỏi nhiều nhất ở mức New Grad (sinh viên mới ra trường) và đầu Mid-Level (kỹ sư trung cấp). Trong bài này bạn sẽ đi trọn <strong>ba đề mẫu đầy đủ</strong> — <strong>Rate Limiter (bộ giới hạn tần suất)</strong> cho cổng AI của <code>notes.example</code> và API LabFlow, <strong>Dịch vụ thông báo (Notification Service)</strong> đa kênh của LabFlow, và <strong>Hệ đặt chỗ (Booking System)</strong> với bài toán đặt phòng lab LabFlow lúc 07:00 sáng — kèm <strong>bố cục bảng trắng ảo 4 vùng</strong>, những chỗ hay bị hỏi xoáy nhất và bốn chương trình mô phỏng chạy thật.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<h3>1. Bản vẽ trên bảng trắng ảo: chia 4 vùng gọn trước khi vẽ hộp đầu tiên</h3>
<p><strong>Liên tưởng đời thường:</strong> mở bảng trắng ảo (Excalidraw, Miro hay CoderPad Draw) mà vẽ bừa không chia vùng giống như <strong>nấu một mâm ba món trên bàn bừa bộn không có thớt</strong> — tới phút 20 mũi tên chằng chịt như mạng nhện, API đè lên hộp CSDL, cả bạn lẫn người phỏng vấn đều rối mắt không lần ra đường đi dữ liệu. Chỉ cần chia mặt bảng thành <strong>đúng bốn vùng cố định</strong> trước khi gõ dòng chữ đầu tiên, bản vẽ của bạn tự khắc rõ ràng như tài liệu kỹ thuật thật.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Góc trên-trái — Phạm vi &amp; Ước lượng (Phút 0–9)</div><div class="lz-nsub">Gõ chữ thường (chưa vẽ hộp): 3 yêu cầu chức năng (functional), 3 mục tiêu phi chức năng (non-functional), 2 thứ cắt khỏi phạm vi (out of scope), và 3–4 con số ước lượng có nói rõ giả định (QPS trung bình/đỉnh, dung lượng nóng, tốc độ xả).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Góc dưới-trái — Hợp đồng API &amp; Lược đồ lõi (Phút 9–19)</div><div class="lz-nsub">Liệt kê 2–3 endpoint (điểm cuối API) cốt lõi (kèm header <code>Idempotency-Key</code> — khoá chống trùng hay header giới hạn tần suất) và 2 bảng/khoá chính cùng ràng buộc duy nhất/loại trừ hoặc thời hạn sống TTL (Time To Live).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Giữa bảng — Kiến trúc tổng thể HLD (Phút 19–25)</div><div class="lz-nsub">Giữ tối đa <strong>6–9 hộp</strong> chảy từ trái sang phải (Client → Biên/Gateway → Dịch vụ → Cache/Hàng đợi/CSDL). Đánh số từng mũi tên (<code>1</code>, <code>2</code>, <code>3</code>) để bạn đọc luồng ghi và luồng đọc trơn tru mà không phải quơ chuột loạn xạ.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cột phải — Ô phóng to Đào sâu &amp; Danh sách rủi ro (Phút 25–42)</div><div class="lz-nsub">Vẽ đúng một ô phóng to cho nút thắt bạn và người phỏng vấn chọn (máy trạng thái, script Lua nguyên tử, hàng đợi thử lại, hay khoá CSDL), rồi gạch 4 dòng ngắn bên dưới cho điểm chết đơn (SPOF), phương án dự phòng, phòng thủ kẻ xấu và đánh đổi.</div></div></div>
</div>

<p><strong>Ba thói quen vẽ bảng trắng tiết kiệm 5–8 phút trong vòng trực tuyến:</strong> (1) đừng bao giờ chỉnh màu sắc, đổ bóng hay căn lề từng pixel — người phỏng vấn chấm tư duy kỹ thuật, không chấm thiết kế đồ hoạ; (2) gõ nhãn chữ ngắn trước rồi mới bọc hộp ở vùng Giữa; (3) luôn vừa gõ/kéo hộp vừa nói thành tiếng để không bao giờ để trống im lặng 45 giây chỉ vì mải vẽ năm hình chữ nhật.</p>

<h3>2. Đề mẫu 1: Rate Limiter — bảo vệ cổng AI notes.example và API LabFlow</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">System Design 5.1 — So sánh thuật toán bằng số liệu</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">5.2 — Giới hạn nguyên tử trong Redis bằng Lua</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-5-4-dat-dau">5.4 — Chặn ở đâu: biên, gateway, ứng dụng</a> và <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3 — Giới hạn tần suất và hạn mức</a>: cách hoạt động bên trong của Token Bucket (xô token), Leaky Bucket (xô rò), Fixed Window (cửa sổ cố định), Sliding Window Log/Counter (cửa sổ trượt), viết script Lua Redis và các header chuẩn. Bài này <strong>không</strong> giảng lại từng thuật toán từ đầu; ta tập trung vào <strong>cách trình bày, tính số và sống sót khi bị hỏi xoáy đề Rate Limiter trong 45 phút</strong>.</p></div>

<p><strong>Liên tưởng đời thường:</strong> Rate Limiter giống như <strong>trạm thu phí đầu cao tốc kết hợp cổng soát vé công viên</strong> — cổng ngoài cùng (proxy biên) chặn ngay đoàn xe spam ào ạt trước khi vào sân, còn cổng soát vé trò chơi (API Gateway + bộ đếm Redis) đếm chính xác hạn mức từng người để một vị khách bấm liên thanh không làm sập máy hay đốt cháy ngân sách của bạn.</p>

<p><strong>Điểm neo mẫu từ <code>notes.example</code>:</strong> trên web Minh tự vận hành, lớp chống spam cho câu hỏi AI đặt trần theo phút, theo ngày và theo IP — và đặc biệt đếm <strong>CÂU HỎI của người dùng (request)</strong> chứ không đếm số vòng gọi tool bên trong agent, đi kèm trần chi phí mềm/cứng theo ngày. Khi bạn neo bài phỏng vấn Rate Limiter vào việc bảo vệ đồng thời API đọc công khai (xem phòng LabFlow) và API tốn tiền (cổng LLM), câu chuyện đánh đổi fail-open (mở khi lỗi) vs fail-closed (đóng khi lỗi) trở nên cực kỳ tự nhiên và có sức nặng thật.</p>

<table>
<thead>
<tr><th>Bước trong 45 phút</th><th>Bạn viết và nói gì trên bảng trắng ảo</th></tr>
</thead>
<tbody>
<tr><td><strong>S1 · Phạm vi (5p)</strong></td><td>Giới hạn theo người dùng và theo IP trên nhiều máy chủ API (vd: 10 câu AI/phút, 100/ngày; 120 lượt xem phòng LabFlow/phút). Trả <code>429 Too Many Requests</code> kèm <code>Retry-After</code>. Độ trễ cộng thêm thấp (&lt; 5 ms p99). <em>Cắt khỏi phạm vi:</em> lọc DDoS tầng mạng L3/L4 (để CDN/Cloudflare xử lý ở biên) và kế toán tính tiền.</td></tr>
<tr><td><strong>S2 · Ước lượng (4p)</strong></td><td>Giả định 100.000 DAU (người dùng hoạt động ngày), đỉnh 20.000 req/s chia trên 10 pod API không trạng thái (stateless). Số khoá hoạt động trong cửa sổ 1 phút ≈ 200.000 khoá × ~120 byte (tên khoá + 2 bộ đếm + phần phụ Redis) ≈ <strong>24 MB RAM</strong> — nằm gọn trong một nút Redis chính (kèm bản sao dự phòng) và ~20.000 lệnh đơn/s vẫn dưới trần một nút Redis.</td></tr>
<tr><td><strong>S3 · API (5p)</strong></td><td>Hợp đồng middleware gắn trên mọi phản hồi HTTP: <code>X-RateLimit-Limit</code>, <code>X-RateLimit-Remaining</code>, <code>X-RateLimit-Reset</code>; khi vượt trần trả HTTP <code>429</code> + <code>Retry-After: &lt;số-giây&gt;</code>. API quản trị luật: <code>GET/PUT /internal/v1/rate-rules</code> được cache cục bộ trong RAM từng pod và làm mới mỗi 30 giây.</td></tr>
<tr><td><strong>S4 · Dữ liệu (5p)</strong></td><td>Bảng luật lưu trong PostgreSQL (ít ghi, có lịch sử sửa), đồng bộ xuống cache RAM ở pod. Bộ đếm thời gian thực nằm trong <strong>Redis</strong> với mẫu khoá <code>rl:{route_group}:{subject_id}:{window_bucket}</code> + <code>EXPIRE</code> tự động (TTL = 2 × cửa sổ) để khoá cũ tự dọn.</td></tr>
<tr><td><strong>S5 · Tổng thể (6p)</strong></td><td>Client → Proxy biên (Cloudflare / Nginx, chặn flood IP thô) → API Gateway / Express Pods không trạng thái → Cache luật cục bộ + <strong>Cụm Redis (Lua nguyên tử)</strong> → Dịch vụ đích (LabFlow / Cổng AI).</td></tr>
<tr><td><strong>S6 · Đào sâu (12p)</strong></td><td>Ba điểm sắc nhất hay bị hỏi xoáy: (1) <strong>Cú đánh biên (boundary burst)</strong> — vì sao Fixed Window thủng gấp 2 lần còn Sliding Window Counter / Token Bucket chặn gọn với bộ nhớ O(1); (2) <strong>Tranh chấp đa pod (race condition)</strong> — vì sao <code>GET</code> rồi <code>SET</code> bị vượt trần nên bắt buộc gộp vào một script Lua nguyên tử; (3) <strong>Khi Redis sập</strong> — fail-open cho API đọc rẻ vs trần cục bộ khắt khe / fail-closed 429 cho API LLM tốn tiền.</td></tr>
<tr><td><strong>S7 · Rủi ro (5p)</strong></td><td>SPOF ở Redis chính (gắn Sentinel/Cluster + chính sách dự phòng), giả mạo header <code>X-Forwarded-For</code>, lệch đồng hồ giữa các pod (dùng giờ máy chủ Redis bằng <code>TIME</code> trong Lua thay vì giờ từng pod), và chỉ số giám sát SLI (Service Level Indicator): độ trễ p99 kiểm Redis, tỉ lệ 429 theo tuyến và cảnh báo bật chế độ dự phòng.</td></tr>
</tbody>
</table>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Biên (Cloudflare / Nginx)</span><span class="lz-v">Tước bỏ header giả từ client, gắn IP thật đã xác thực và chặn sớm các đợt flood thô trước khi đụng vào pod ứng dụng.</span></div>
<div class="lz-layer"><span class="lz-k">2. API Gateway / Middleware</span><span class="lz-v">Rút khoá định danh (<code>user_id</code> cho tuyến đăng nhập, IP xác thực cho khách) và đọc luật từ cache RAM (đếm câu hỏi người dùng, không đếm vòng lặp tool nội bộ).</span></div>
<div class="lz-layer"><span class="lz-k">3. Kho Redis Lua nguyên tử</span><span class="lz-v">Chạy kiểm tra và cộng dồn trong đúng một bước nguyên tử dùng giờ máy chủ Redis, trả về <code>(allowed, remaining, retry_after)</code> dưới 2 ms trong mạng nội bộ.</span></div>
<div class="lz-layer"><span class="lz-k">4. Dự phòng &amp; Tuyến đích</span><span class="lz-v">Được phép → chuyển sang LabFlow / cổng LLM; bị chặn → HTTP <code>429</code> + <code>Retry-After</code>; mất kết nối Redis → fail-open hoặc trần cục bộ tuỳ tuyến.</span></div>
</div>

<p><strong>Chạy thử mô phỏng ba chỗ hay bị hỏi xoáy</strong> (<code>node chay/pvbt-4-3-de-mau/01-rate-limiter-grill-sim.mjs</code>) để nắm chắc ba con số sống bạn có thể giải thích rành rọt trên bảng trắng: (a) Fixed Window để lọt 20/20 request trong 1 giây qua ranh giới phút (thủng 2×), Sliding Window Counter là phép xấp xỉ O(1) nên cho lọt đúng 1 request ở biên (<code>10 × 59,5/60 = 9,92 &lt; 10</code> → lọt 11/20, chặn 9), còn Token Bucket giữ cứng 10/20; (b) đọc-rồi-ghi không nguyên tử giữa nhiều pod bị vượt trần; (c) chính sách dự phòng theo từng tuyến giúp giữ trang đọc sống mà vẫn bảo vệ ví tiền LLM.</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-rate-limiter-grill-sim.mjs</span>
<span class="tok-comment">// Mo phong 2 cho hay bi hoi xoay nhat o de Rate Limiter muc New Grad:</span>
<span class="tok-comment">// (1) Cu danh bien (boundary burst) lam Fixed Window thung 2x vs Token Bucket &amp; Sliding Window Counter</span>
<span class="tok-comment">// (2) Race condition doc-roi-ghi khong nguyen tu (non-atomic) vs cap nhat nguyen tu (Redis Lua)</span>
<span class="tok-comment">//     kem quyet dinh fail-open vs fail-closed khi Redis sap (gan voi cong AI notes.example &amp; LabFlow)</span>
<span class="tok-comment">// Chay: node chay/pvbt-4-3-de-mau/01-rate-limiter-grill-sim.mjs</span>

import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

<span class="tok-comment">// --- 1. Ba thuat toan gioi han tan suat (10 req / 60 giay) ---</span>
class FixedWindowLimiter {
  constructor(limit, windowSec) {
    this.limit = limit;
    this.windowSec = windowSec;
    this.counts = new Map();
  }
  allow(key, nowSec) {
    const bucket = Math.floor(nowSec / this.windowSec);
    const k = &#96;&#36;{key}:&#36;{bucket}&#96;;
    const cur = this.counts.get(k) ?? 0;
    if (cur &gt;= this.limit) return false;
    this.counts.set(k, cur + 1);
    return true;
  }
}

class SlidingWindowCounterLimiter {
  constructor(limit, windowSec) {
    this.limit = limit;
    this.windowSec = windowSec;
    this.counts = new Map();
  }
  allow(key, nowSec) {
    const curWin = Math.floor(nowSec / this.windowSec);
    const prevWin = curWin - 1;
    const elapsedRatio = (nowSec - curWin * this.windowSec) / this.windowSec;
    const prevCount = this.counts.get(&#96;&#36;{key}:&#36;{prevWin}&#96;) ?? 0;
    const curCount = this.counts.get(&#96;&#36;{key}:&#36;{curWin}&#96;) ?? 0;
    const weighted = prevCount * (1 - elapsedRatio) + curCount;
    if (weighted &gt;= this.limit) return false;
    this.counts.set(&#96;&#36;{key}:&#36;{curWin}&#96;, curCount + 1);
    return true;
  }
}

class TokenBucketLimiter {
  constructor(capacity, refillPerSec) {
    this.capacity = capacity;
    this.refillPerSec = refillPerSec;
    this.state = new Map();
  }
  allow(key, nowSec) {
    const s = this.state.get(key) ?? { tokens: this.capacity, lastSec: nowSec };
    const delta = Math.max(0, nowSec - s.lastSec);
    const tokens = Math.min(this.capacity, s.tokens + delta * this.refillPerSec);
    if (tokens &lt; 1) {
      this.state.set(key, { tokens, lastSec: nowSec });
      return false;
    }
    this.state.set(key, { tokens: tokens - 1, lastSec: nowSec });
    return true;
  }
}

<span class="tok-comment">// Kich ban cu danh bien: 10 req o giay 59.5 + 10 req o giay 60.5 (20 req trong 1 giay!)</span>
const burstTimestamps = [
  ...Array.from({ length: 10 }, (_, i) =&gt; 59.5 + i * 0.01),
  ...Array.from({ length: 10 }, (_, i) =&gt; 60.5 + i * 0.01),
];

function runBoundaryBurst(limiter) {
  let allowed = 0;
  for (const ts of burstTimestamps) {
    if (limiter.allow('user-minh', ts)) allowed++;
  }
  return allowed;
}

const fwAllowed = runBoundaryBurst(new FixedWindowLimiter(10, 60));
const swAllowed = runBoundaryBurst(new SlidingWindowCounterLimiter(10, 60));
const tbAllowed = runBoundaryBurst(new TokenBucketLimiter(10, 10 / 60));

assert.equal(fwAllowed, 20); <span class="tok-comment">// Fixed Window bi thung 2x o ranh gioi phut (20/10)</span>
assert.equal(swAllowed, 11); <span class="tok-comment">// Sliding Window Counter la xap xi O(1): 10*(59.5/60)=9.92 &lt; 10 -&gt; lot dung 1 req</span>
assert.equal(tbAllowed, 10); <span class="tok-comment">// Token Bucket giu cung 10 req (1 giay chi nap them 0.17 &lt; 1 token)</span>

<span class="tok-comment">// --- 2. Mo phong Race Condition nhieu pod API: GET roi SET vs Lua nguyen tu ---</span>
function simulateConcurrentRace(remainingQuota, concurrentReqs, atomic) {
  let quota = remainingQuota;
  let granted = 0;
  if (!atomic) {
    const batchSize = 4;
    for (let i = 0; i &lt; concurrentReqs; i += batchSize) {
      const snapshot = quota;
      const chunk = Math.min(batchSize, concurrentReqs - i);
      let chunkGranted = 0;
      for (let j = 0; j &lt; chunk; j++) {
        if (snapshot &gt; 0) {
          granted++;
          chunkGranted++;
        }
      }
      quota = Math.max(0, snapshot - chunkGranted);
    }
  } else {
    for (let i = 0; i &lt; concurrentReqs; i++) {
      if (quota &gt; 0) {
        quota--;
        granted++;
      }
    }
  }
  return { granted, overshoot: Math.max(0, granted - remainingQuota) };
}

const raceNaive = simulateConcurrentRace(5, 20, false);
const raceAtomic = simulateConcurrentRace(5, 20, true);
assert.ok(raceNaive.overshoot &gt; 0);
assert.equal(raceAtomic.granted, 5);
assert.equal(raceAtomic.overshoot, 0);

<span class="tok-comment">// --- 3. Chinh sach khi Redis sap (Fail-Open vs Fail-Closed + Local Cap) ---</span>
function routeFallbackPolicy(routeType, redisAlive, localMinuteCount) {
  if (redisAlive) return { action: 'USE_REDIS', status: 200 };
  if (routeType === 'PUBLIC_READ') {
    return { action: 'FAIL_OPEN (giu trai nghiem doc danh sach phong)', status: 200 };
  }
  if (localMinuteCount &lt; 2) {
    return { action: 'DEGRADED_LOCAL_CAP (tran cuc bo 2 cau/phut)', status: 200 };
  }
  return { action: 'FAIL_CLOSED_429 (bao ve ngan sach LLM)', status: 429 };
}

assert.equal(routeFallbackPolicy('PUBLIC_READ', false, 10).status, 200);
assert.equal(routeFallbackPolicy('AI_GATEWAY', false, 5).status, 429);

<span class="tok-comment">// --- 4. Do toc do xu ly tren 50.000 request mo phong ---</span>
const t0 = performance.now();
const benchLimiter = new SlidingWindowCounterLimiter(60, 60);
let benchAllow = 0;
let benchDeny = 0;
for (let i = 0; i &lt; 50000; i++) {
  const user = &#96;u-&#36;{i % 200}&#96;;
  const ts = (i / 50000) * 120;
  if (benchLimiter.allow(user, ts)) benchAllow++;
  else benchDeny++;
}
const elapsedMs = performance.now() - t0;
assert.equal(benchAllow + benchDeny, 50000);

console.log('OK 6/6 (Node.js Demo 1 - kiem thu Rate Limiter: boundary burst, race condition, fallback)');
console.log('');
console.log('=== 1. CU DANH BIEN 20 REQ TRONG 1 GIAY (HAN MUC 10 REQ / 60S) ===');
console.log(&#96;Fixed Window           : cho qua &#36;{fwAllowed}/20 req -&gt; BI THUNG &#36;{fwAllowed / 10}x tai ranh gioi phut&#96;);
console.log(&#96;Sliding Window Counter : cho qua &#36;{swAllowed}/20 req -&gt; xap xi O(1) (10*59.5/60=9.92 &lt; 10 nen lot 1 req, chan 9 req)&#96;);
console.log(&#96;Token Bucket           : cho qua &#36;{tbAllowed}/20 req -&gt; giu cung 10 req (1s chi nap 0.17 &lt; 1 token)&#96;);
console.log('');
console.log('=== 2. RACE CONDITION NHIEU POD (HAN MUC CON 5, 20 REQ DONG THOI) ===');
console.log(&#96;GET roi SET (khong nguyen tu) : cho qua &#36;{raceNaive.granted} req (vuot han muc +&#36;{raceNaive.overshoot})&#96;);
console.log(&#96;Redis Lua (nguyen tu)         : cho qua &#36;{raceAtomic.granted} req (vuot han muc +&#36;{raceAtomic.overshoot})&#96;);
console.log('');
console.log('=== 3. QUYET DINH KHI REDIS SAP (FAIL-OPEN VS FAIL-CLOSED) ===');
console.log(&#96;GET /v1/labs (doc cong khai)  : &#36;{routeFallbackPolicy('PUBLIC_READ', false, 10).action}&#96;);
console.log(&#96;POST /v1/ai/ask (luot 1/phut) : &#36;{routeFallbackPolicy('AI_GATEWAY', false, 0).action}&#96;);
console.log(&#96;POST /v1/ai/ask (luot 3/phut) : &#36;{routeFallbackPolicy('AI_GATEWAY', false, 2).action}&#96;);
console.log('');
console.log(&#96;Benchmark 50.000 req (Sliding Window Counter): allow=&#36;{benchAllow}, deny=&#36;{benchDeny}, thoi gian=&#36;{elapsedMs.toFixed(2)} ms (1 lan chay tren may soan)&#96;);</code></pre>

<div class="out">OK 6/6 (Node.js Demo 1 - kiem thu Rate Limiter: boundary burst, race condition, fallback)

=== 1. CU DANH BIEN 20 REQ TRONG 1 GIAY (HAN MUC 10 REQ / 60S) ===
Fixed Window           : cho qua 20/20 req -&gt; BI THUNG 2x tai ranh gioi phut
Sliding Window Counter : cho qua 11/20 req -&gt; xap xi O(1) (10*59.5/60=9.92 &lt; 10 nen lot 1 req, chan 9 req)
Token Bucket           : cho qua 10/20 req -&gt; giu cung 10 req (1s chi nap 0.17 &lt; 1 token)

=== 2. RACE CONDITION NHIEU POD (HAN MUC CON 5, 20 REQ DONG THOI) ===
GET roi SET (khong nguyen tu) : cho qua 8 req (vuot han muc +3)
Redis Lua (nguyen tu)         : cho qua 5 req (vuot han muc +0)

=== 3. QUYET DINH KHI REDIS SAP (FAIL-OPEN VS FAIL-CLOSED) ===
GET /v1/labs (doc cong khai)  : FAIL_OPEN (giu trai nghiem doc danh sach phong)
POST /v1/ai/ask (luot 1/phut) : DEGRADED_LOCAL_CAP (tran cuc bo 2 cau/phut)
POST /v1/ai/ask (luot 3/phut) : FAIL_CLOSED_429 (bao ve ngan sach LLM)

Benchmark 50.000 req (Sliding Window Counter): allow=24000, deny=26000, thoi gian=11.91 ms (1 lan chay tren may soan)</div>
<p><em>Ghi chú số đo:</em> <code>11.91 ms</code> cho 50.000 phép kiểm trên RAM là số đo một lần chạy trên máy soạn (macOS arm64, Node.js v26.8.1) — máy bạn và độ trễ mạng thật tới Redis sẽ khác.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chọn nhầm khoá định danh và tin header trần từ client.</strong> Hai lỗi New Grad hay mắc nhất ở đề Rate Limiter: (1) lấy thẳng <code>req.headers['x-forwarded-for']</code> làm IP — kẻ xấu chỉ việc gửi một IP ngẫu nhiên mới trong header mỗi request là đi xuyên qua bộ giới hạn; luôn đọc IP đã được proxy biên tin cậy (như Cloudflare/Nginx) xác thực; (2) chọn sai đơn vị đếm — giống cách lớp chống spam AI của <code>notes.example</code> đếm <em>câu hỏi người dùng</em> chứ không đếm số vòng gọi tool của agent, hãy hỏi rõ một hành động của người dùng sinh ra 1 hay N lời gọi bên dưới để không tự bóp cổ backend của chính mình.</p></div>

<h3>3. Đề mẫu 2: Dịch vụ thông báo — LabFlow đa kênh và bài học hộp cát email</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">System Design 6.4 — Hệ thông báo: trong app, push, email, gom lô</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Background Jobs 2.1 — Thử lại và lùi dần</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">3.2 — Viết job idempotent</a> và <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">6.2 — Transactional outbox với Postgres</a>: cơ chế hàng đợi worker, SDK nhà cung cấp và mẫu bảng outbox. Dưới đây là cách nén trọn kiến trúc ấy vào <strong>45 phút phỏng vấn mức New Grad</strong> kèm phép tính xả hàng đợi và phòng thủ sự cố.</p></div>

<p><strong>Liên tưởng đời thường:</strong> Dịch vụ thông báo giống như <strong>trung tâm phân loại bưu điện</strong>. Một bức điện khẩn (mã OTP hay xác nhận đặt phòng) không bao giờ được xếp chung xe tải với 50.000 tờ rơi quảng cáo (email hàng loạt) — bạn phải <strong>tách làn riêng theo kênh và độ ưu tiên</strong>, đóng mã vận đơn duy nhất lên mỗi phong bì để gửi lại không thành ba lá giống hệt nhau, và tách thư hỏng địa chỉ vào khay thư chết (DLQ) thay vì để nó làm kẹt cả băng chuyền.</p>

<p><strong>Ước lượng có giả định nói rõ (trực giác → tính tay từng bước → kiểm chứng numpy):</strong> giả sử LabFlow phát thông báo mở lịch đặt phòng đầu kỳ (hoặc đổi lịch đột xuất toàn trường) tới <code>N = 50.000</code> sinh viên trong cửa sổ phát <code>T<sub>window</sub> = 10 giây</code>, trung bình mỗi bạn nhận <code>c<sub>avg</sub> = 3</code> kênh (In-App + Push + Email, tức <code>50.000</code> tin mỗi kênh và tổng <code>150.000</code> tin). Lưu lượng đổ vào hàng đợi mạnh cỡ nào, và mỗi nhà cung cấp ngoài xả hết hàng đợi mất bao lâu?</p>
<ul>
<li><strong>Câu đời thường:</strong> tốc độ đổ tin đỉnh bằng tổng số người nhận nhân số kênh trung bình rồi chia cho thời gian đợt phát; thời gian xả của từng kênh bằng tổng số tin kênh đó chia cho trần tốc độ gửi của nhà cung cấp.</li>
<li><strong>Tính tay từng bước:</strong>
  <ul>
  <li><code>λ<sub>peak</sub> = (N × c<sub>avg</sub>) / T<sub>window</sub> = (50.000 × 3) / 10 = 15.000 msg/s</code> (tổng <code>150.000</code> tin chia đều <code>50.000</code> tin/kênh).</li>
  <li>In-App (trần WS/DB <code>r<sub>inapp</sub> = 8.000 msg/s</code>): <code>t<sub>drain,inapp</sub> = 50.000 / 8.000 = 6,25 giây</code>.</li>
  <li>Push (trần FCM/APNs <code>r<sub>push</sub> = 5.000 msg/s</code>): <code>t<sub>drain,push</sub> = 50.000 / 5.000 = 10,00 giây</code>.</li>
  <li>Email (trần nhà cung cấp SMTP <code>r<sub>email</sub> = 500 msg/s</code>): <code>t<sub>drain,email</sub> = 50.000 / 500 = 100,00 giây</code>.</li>
  </ul>
</li>
<li><strong>Giải nghĩa từng ký hiệu:</strong> <code>N</code> = số người nhận, <code>c<sub>avg</sub></code> = số kênh trung bình mỗi người, <code>T<sub>window</sub></code> = độ dài đợt phát (giây), <code>λ<sub>peak</sub></code> = lưu lượng đỉnh đầu vào (tin/giây), <code>Q<sub>channel</sub></code> = số tin đổ vào một kênh, <code>r<sub>provider</sub></code> = trần tốc độ nhà cung cấp (tin/giây), <code>t<sub>drain</sub></code> = thời gian xả sạch hàng đợi kênh đó (giây).</li>
<li><strong>Tác động kiến trúc bạn chốt thành tiếng:</strong> "Vì Email xả <strong>chậm gấp 10 lần</strong> Push (100 giây so với 10 giây), nếu nhét chung một hàng đợi sẽ dính lỗi <strong>Head-of-Line Blocking (tắc đầu hàng)</strong> — thông báo Push khẩn bị kẹt cứng sau đoàn worker gửi SMTP chậm chạp. Do đó BẮT BUỘC tách hàng đợi riêng cho từng kênh (cộng thêm làn Ưu tiên cao cho OTP / cảnh báo an toàn)."</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Nguồn + Outbox</span><span class="lz-t">Sự kiện Đặt phòng / Cảm biến</span><span class="lz-d">Ghi dòng sự kiện trong cùng giao dịch CSDL (Transactional Outbox) kèm <code>event_id</code> ổn định để không mất tin khi broker chập chờn.</span></div>
<div class="lz-step"><span class="lz-k">2. Bộ định tuyến</span><span class="lz-t">Tuỳ chọn, Mẫu &amp; Chống trùng</span><span class="lz-d">Kiểm cài đặt kênh của người dùng, giờ yên lặng (quiet hours), và khoá chống trùng <code>(event_id, user_id, channel)</code> trước khi đẩy đi.</span></div>
<div class="lz-step"><span class="lz-k">3. Hàng đợi tách làn</span><span class="lz-t">Push / Email / In-App</span><span class="lz-d">Mỗi kênh một hàng đợi riêng (tách làn Ưu tiên vs Hàng loạt) để lỗi SMTP không bao giờ kéo chậm Push hay thông báo trong ứng dụng.</span></div>
<div class="lz-step"><span class="lz-k">4. Worker theo kênh</span><span class="lz-t">Tiết lưu, Jitter &amp; Cầu dao</span><span class="lz-d">Giữ tốc độ dưới trần nhà cung cấp, thử lại lỗi 5xx/429 bằng Exponential Backoff + Full Jitter (lùi luỹ thừa có nhiễu ngẫu nhiên), mở cầu dao khi 503 kéo dài, đẩy tin lỗi vĩnh viễn sang DLQ.</span></div>
<div class="lz-step"><span class="lz-k">5. Gửi &amp; Hộp cát</span><span class="lz-t">Nhà cung cấp / Sandbox Guard</span><span class="lz-d">Gọi FCM/APNs/SMTP trên production; trên dev/staging bắt buộc có Chốt hộp cát chặn gửi ra địa chỉ thật ngoài đời (bài học sự cố 02/05/2026).</span></div>
</div>

<p><strong>Chạy thử mô phỏng xả hàng đợi &amp; bão thử lại bằng numpy</strong> (<code>.venv/bin/python chay/pvbt-4-3-de-mau/02-notification-burst-math.py</code>). Chương trình xác nhận đúng phép tính tay ở trên và vẽ biểu đồ chữ cho thấy thử lại cố định mỗi 1 giây đập từng cơn sóng 2.000 req/s thẳng vào máy chủ SMTP đang yếu, trong khi lùi luỹ thừa có Full Jitter hạ đỉnh tải xuống <strong>2,71 lần</strong> (<code>2000 → 739 req/s</code>, dữ liệu tổng hợp <code>seed=42</code>):</p>

<pre><code class="language-python"><span class="tok-comment"># 02-notification-burst-math.py</span>
<span class="tok-comment"># Uoc luong nang luc va mo phong bao thu lai (retry storm) cho Dich vu Thong bao (LabFlow / notes.example)</span>
<span class="tok-comment"># Chay: .venv/bin/python chay/pvbt-4-3-de-mau/02-notification-burst-math.py</span>

import time
import numpy as np

np.set_printoptions(precision=2, suppress=True)

<span class="tok-comment"># --- 1. Uoc luong nang luc cho su kien mo dang ky phong lab dau ky (gia dinh ghi ro) ---</span>
N_users = 50_000
c_avg = 3.0
T_window_sec = 10.0

lambda_peak = (N_users * c_avg) / T_window_sec

channel_names = ["In-App (WS/DB)", "Push (FCM/APNs)", "Email (SMTP)"]
channel_volume = np.array([50_000.0, 50_000.0, 50_000.0])
provider_rate = np.array([8_000.0, 5_000.0, 500.0])
drain_seconds = channel_volume / provider_rate

assert abs(np.sum(channel_volume) - N_users * c_avg) &lt; 1e-9
assert abs(lambda_peak - 15_000.0) &lt; 1e-9
assert abs(drain_seconds[0] - 6.25) &lt; 1e-9
assert abs(drain_seconds[1] - 10.0) &lt; 1e-9
assert abs(drain_seconds[2] - 100.0) &lt; 1e-9

<span class="tok-comment"># --- 2. Mo phong bao thu lai khi SMTP loi 503 trong 6 giay dau (seed=42) ---</span>
rng = np.random.default_rng(42)

def simulate_retry_storm(n_failed_jobs=2000, max_retries=4):
    naive_per_sec = np.zeros(30, dtype=int)
    for _ in range(n_failed_jobs):
        for attempt in range(1, max_retries + 1):
            naive_per_sec[attempt] += 1

    <span class="tok-comment"># Exponential backoff + Full Jitter: delay ~ Uniform(0, min(cap, base * 2^attempt))</span>
    jitter_per_sec = np.zeros(40, dtype=int)
    base = 2.0
    cap = 32.0
    for _ in range(n_failed_jobs):
        t = 0.0
        for attempt in range(1, max_retries + 1):
            upper = min(cap, base * (2 ** attempt))
            t += float(rng.uniform(0.0, upper))
            sec_idx = min(39, int(t))
            jitter_per_sec[sec_idx] += 1
            if sec_idx &gt;= 6:
                break

    return naive_per_sec, jitter_per_sec

t0 = time.perf_counter()
naive_load, jitter_load = simulate_retry_storm(2000, 4)
sim_ms = (time.perf_counter() - t0) * 1000.0

naive_peak = int(np.max(naive_load))
jitter_peak = int(np.max(jitter_load))
naive_total_calls = int(np.sum(naive_load))
jitter_total_calls = int(np.sum(jitter_load))

assert naive_peak == 2000
assert jitter_peak &lt; naive_peak * 0.5

<span class="tok-comment"># --- 3. Chot hop cat moi truong (Sandbox Guard — bai hoc su co 02/05/2026 notes.example) ---</span>
def dispatch_email_guard(env_name, recipient, dedup_seen, event_id):
    if event_id in dedup_seen:
        return "SKIP_DUPLICATE"
    if env_name != "production" and not recipient.endswith("@sandbox.local"):
        return "BLOCKED_NON_PROD_SANDBOX"
    dedup_seen.add(event_id)
    return "SENT_OK"

seen = set()
assert dispatch_email_guard("staging", "fake-user@example.com", seen, "ev-1") == "BLOCKED_NON_PROD_SANDBOX"
assert dispatch_email_guard("production", "student@example.edu", seen, "ev-2") == "SENT_OK"
assert dispatch_email_guard("production", "student@example.edu", seen, "ev-2") == "SKIP_DUPLICATE"

print("OK 6/6 (Python/numpy Demo 2 - uoc luong thong bao, bao retry co jitter, chot hop cat)")
print()
print("=== 1. UOC LUONG NANG LUC DICH VU THONG BAO (50.000 USER x 3 KENH / 10S) ===")
print(f"Luu luong dinh dau vao : {lambda_peak:,.0f} msg/s (tong {np.sum(channel_volume):,.0f} msg)")
for name, vol, rate, sec in zip(channel_names, channel_volume, provider_rate, drain_seconds):
    print(f"  - {name:16s}: {vol:7,.0f} msg | tran provider {rate:6,.0f} msg/s -&gt; xa het sau {sec:6.2f}s")
print("  =&gt; Ket luan kien truc: PHAI tach hang doi rieng theo kenh; de chung 1 queue se khien")
print("     Email (100s) chan dung Push/In-App (10s) - day la loi Head-of-Line Blocking!")
print()
print("=== 2. BAO THU LAI (2.000 EMAIL LOI 503, SMTP SONG LAI O GIAY 6, SEED=42) ===")
print(f"Naive fixed retry (1s)         : dinh {naive_peak:4d} req/s | tong luot goi = {naive_total_calls}")
print(f"Exp Backoff + Full Jitter      : dinh {jitter_peak:4d} req/s | tong luot goi = {jitter_total_calls}")
print(f"Giam dinh tai tren SMTP        : {naive_peak / jitter_peak:.2f}x (thoi gian mo phong: {sim_ms:.2f} ms)")
print()
print("Bieu do chu: so luot retry dap vao SMTP tu giay 0..11 (moi '#' = 80 req/s)")
print("Giay | Naive Fixed Retry             | Exp Backoff + Full Jitter")
for s in range(12):
    bar_a = "#" * (naive_load[s] // 80)
    bar_b = "#" * (jitter_load[s] // 80)
    print(f" {s:2d}s | {naive_load[s]:4d} {bar_a:&lt;25s}| {jitter_load[s]:4d} {bar_b}")</code></pre>

<div class="out">OK 6/6 (Python/numpy Demo 2 - uoc luong thong bao, bao retry co jitter, chot hop cat)

=== 1. UOC LUONG NANG LUC DICH VU THONG BAO (50.000 USER x 3 KENH / 10S) ===
Luu luong dinh dau vao : 15,000 msg/s (tong 150,000 msg)
  - In-App (WS/DB)  :  50,000 msg | tran provider  8,000 msg/s -&gt; xa het sau   6.25s
  - Push (FCM/APNs) :  50,000 msg | tran provider  5,000 msg/s -&gt; xa het sau  10.00s
  - Email (SMTP)    :  50,000 msg | tran provider    500 msg/s -&gt; xa het sau 100.00s
  =&gt; Ket luan kien truc: PHAI tach hang doi rieng theo kenh; de chung 1 queue se khien
     Email (100s) chan dung Push/In-App (10s) - day la loi Head-of-Line Blocking!

=== 2. BAO THU LAI (2.000 EMAIL LOI 503, SMTP SONG LAI O GIAY 6, SEED=42) ===
Naive fixed retry (1s)         : dinh 2000 req/s | tong luot goi = 8000
Exp Backoff + Full Jitter      : dinh  739 req/s | tong luot goi = 5158
Giam dinh tai tren SMTP        : 2.71x (thoi gian mo phong: 7.14 ms)

Bieu do chu: so luot retry dap vao SMTP tu giay 0..11 (moi '#' = 80 req/s)
Giay | Naive Fixed Retry             | Exp Backoff + Full Jitter
  0s |    0                          |  556 ######
  1s | 2000 #########################|  619 #######
  2s | 2000 #########################|  622 #######
  3s | 2000 #########################|  739 #########
  4s | 2000 #########################|  289 ###
  5s |    0                          |  342 ####
  6s |    0                          |  309 ###
  7s |    0                          |  318 ###
  8s |    0                          |  284 ###
  9s |    0                          |  226 ##
 10s |    0                          |  171 ##
 11s |    0                          |   99 #</div>
<p><em>Ghi chú số đo:</em> mô phỏng dữ liệu tổng hợp (<code>seed=42</code>) chạy hết <code>7.14 ms</code> trên máy soạn (macOS arm64, Python 3.14.6, numpy 2.5.2), một lần chạy — máy bạn sẽ khác.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — hứa hẹn "gửi chính xác một lần (exactly-once)" tới nhà cung cấp email/push bên ngoài.</strong> Trong phòng phỏng vấn, nói dịch vụ thông báo của mình đảm bảo gửi email "chính xác một lần tuyệt đối" là cờ đỏ ngay lập tức. Giữa worker của bạn và máy chủ SMTP/FCM bên ngoài, kết nối TCP có thể đứt <em>sau khi</em> nhà cung cấp đã nhận thư nhưng <em>trước khi</em> mã HTTP 200 quay về worker. Câu trả lời trung thực là: <strong>at-least-once delivery (gửi ít nhất một lần) kèm chống trùng bất biến (idempotent deduplication)</strong> bên trong đường ống của mình (nhờ khoá duy nhất <code>event_id</code> ở bảng <code>notification_log</code>), dùng thêm header chống trùng của nhà cung cấp nếu họ hỗ trợ, và giám sát tỉ lệ thư bị trả về/gửi lặp.</p></div>

<h3>4. Đề mẫu 3: Hệ đặt chỗ — Bài LabFlow đặt phòng lab chống đặt trùng lúc 07:00</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">System Design 9.1 — Bài toán: tồn kho, giữ chỗ và cú sốc mở bán</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">9.2 — Chống bán trùng: ràng buộc, khoá, cập nhật có điều kiện</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">9.4 — Giữ chỗ → thanh toán → xác nhận, có hết hạn và bù trừ</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL 11.4 — Khoá dòng, lost update và deadlock</a>, <a href="/courses/redis/learn?lessonSlug=rd-7-5-khoa-phan-tan">Redis 7.5 — Khoá phân tán, và điều nó không thể hứa</a> và <a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design 5.1 — Idempotency key cho POST</a>. Bài này <strong>không</strong> lặp lại bài bán vé ca nhạc StagePass; ta đi trọn 45 phút mức New Grad trên đúng <strong>đồ án của bạn: LabFlow đặt phòng lab</strong>, nơi bài toán khó hơn một bậc vì phải chống chồng lấn <strong>khoảng thời gian liên tục <code>[start_at, end_at)</code></strong> chứ không chỉ đếm ghế rời rạc.</p></div>

<p><strong>Liên tưởng đời thường:</strong> đặt phòng lab trên LabFlow giống như <strong>ghi tên giữ phòng học nhóm lên bảng lịch chung bằng bút chì trong 10 phút trước khi ký mực xác nhận</strong>. Nếu hai sinh viên cùng nhìn vào ô trống 09:00–11:00 ở cùng một giây rồi tự viết tên mình mà không có thủ thư canh sổ gốc, hai nhóm sẽ cùng kéo tới cửa phòng <code>LAB-302</code> lúc 09:00. Còn nếu một bạn ghi bút chì giữ 12 phòng rồi bỏ đi không xác nhận, cả khoa mất phòng trừ phi thủ thư tự xoá nét chì quá hạn sau 10 phút.</p>

<table>
<thead>
<tr><th>Bước trong 45 phút</th><th>Kịch bản bảng trắng cho LabFlow Đặt phòng (mức New Grad / đầu Mid)</th></tr>
</thead>
<tbody>
<tr><td><strong>S1 · Phạm vi (5p)</strong></td><td>Sinh viên tìm phòng trống theo cơ sở &amp; khung giờ, tạo <strong>phiếu giữ chỗ <code>HOLD</code> trong 10 phút</strong> trên cặp <code>(room_id, [start_at, end_at))</code>, rồi xác nhận (sau khi chọn thiết bị kèm theo hoặc giảng viên duyệt). <strong>Bất biến cứng: tuyệt đối 0 đơn đang hiệu lực bị chồng lấn giờ trên cùng một phòng.</strong> <em>Cắt khỏi phạm vi:</em> đường ống cảm biến IoT (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-2-khung-45">Bài 4.2</a>) và sổ cái thanh toán.</td></tr>
<tr><td><strong>S2 · Ước lượng (4p)</strong></td><td>Giả định 50 cơ sở × 20 phòng lab = 1.000 phòng; 50.000 sinh viên. Ngày thường: ~5.000 đơn/ngày (&lt; 0,1 write/s), <strong>nhưng đúng 07:00 sáng ngày mở đăng ký đầu kỳ</strong> có 10.000 bạn tải lại lịch trống (~2.000 read/s) và 500 lệnh ghi/s dồn vào các phòng nóng như <code>LAB-302</code>. Dung lượng: 5.000 dòng/ngày × 365 × 500 B ≈ <strong>0,9 GB/năm</strong> — đĩa cực nhỏ, <strong>tranh chấp cực cao</strong>! Một nút PostgreSQL chính + bản sao đọc + cache Redis tìm phòng là quá đủ; chia mảnh (sharding) lúc này là làm quá sớm.</td></tr>
<tr><td><strong>S3 · API (5p)</strong></td><td><code>GET /v1/rooms/availability?campus=HN&amp;from=...&amp;to=...</code> (cache TTL ngắn 5–10 giây); <code>POST /v1/bookings/holds</code> (bắt buộc header <code>Idempotency-Key</code>; trả <code>201</code> kèm <code>expires_at</code>, trả <code>409 Conflict</code> nếu trùng giờ, trả <code>429</code> nếu quá 2 phiếu giữ chỗ/người); <code>POST /v1/bookings/{id}/confirm</code> (chuyển trạng thái <code>HOLD → CONFIRMED</code>).</td></tr>
<tr><td><strong>S4 · Dữ liệu (5p)</strong></td><td>Bảng <code>bookings</code> trong PostgreSQL: <code>id, room_id, user_id, slot tstzrange, status, expires_at, idempotency_key</code>. Siết <strong>chống chồng lấn ngay trong lõi PostgreSQL</strong> bằng ràng buộc loại trừ (<code>EXCLUDE USING gist</code>) trên các trạng thái đang giữ/xác nhận, kèm <code>UNIQUE(user_id, idempotency_key)</code>.</td></tr>
<tr><td><strong>S5 · Tổng thể (6p)</strong></td><td>Client → Proxy biên/Rate Limiter → Booking API (Express/Node) → <strong>PostgreSQL chính</strong> (nguồn sự thật cho mọi lệnh ghi + Transactional Outbox) &amp; Bản sao đọc / Redis (tra cứu lịch trống) → Worker thu hồi hết hạn (Expiry Reclaimer) + Dịch vụ Thông báo (gửi xác nhận &amp; nhắc trước 15 phút).</td></tr>
<tr><td><strong>S6 · Đào sâu (12p)</strong></td><td>(1) <strong>Vì sao ràng buộc CSDL thắng đứt <code>SELECT</code>-rồi-<code>INSERT</code> và thắng khoá Redis đơn lẻ</strong> (xoá sổ cửa sổ tranh chấp và lỗi rớt khoá khi GC/mạng chập chờn); (2) <strong>Biên phút 10:01</strong> (sinh viên bấm Confirm đúng lúc job hết hạn chạy → đúng một câu SQL có điều kiện <code>UPDATE ... WHERE status='HOLD' AND expires_at &gt; now()</code> phân thắng bại nguyên tử); (3) <strong>Chống bot ôm phòng</strong> (trần tối đa 2 phiếu <code>HOLD</code>/tài khoản + TTL 10 phút).</td></tr>
<tr><td><strong>S7 · Rủi ro (5p)</strong></td><td>Bão lỗi 409 ở phòng nóng (hiện thông báo rõ trên UI + cache ngắn lịch trống; không tự retry 409 mù quáng), SPOF ở nút PostgreSQL chính (bản sao standby bán đồng bộ + diễn tập khôi phục định kỳ), phiếu giữ ma khi worker thu hồi chạy chậm (không bao giờ giao tính đúng đắn cho worker nền ở cả hai luồng: lệnh <code>confirmHold</code> kiểm <code>expires_at &gt; now()</code> nguyên tử, còn vì PostgreSQL không cho dùng hàm <code>now()</code> trong điều kiện <code>EXCLUDE USING gist ... WHERE (...)</code> nên giao dịch tạo hold cần chạy trước một câu dọn nội tuyến cho phòng đó — <code>UPDATE bookings SET status='EXPIRED' WHERE room_id=&#36;1 AND status='HOLD' AND expires_at &lt;= now()</code> — tương ứng với <code>expireOldHolds()</code> trong Demo 3 để phiếu quá hạn không từ chối oan 409), và SLI: số cặp chồng lấn (phải bằng 0), độ trễ p99 đặt phòng, tỉ lệ chuyển đổi từ <code>HOLD</code> sang <code>CONFIRMED</code>.</td></tr>
</tbody>
</table>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. Yêu cầu giữ chỗ</span><span class="lz-t">POST + Idempotency-Key</span><span class="lz-d">Kiểm <code>(user_id, idempotency_key)</code> trước để mạng chập chờn bấm gửi lại vẫn trả đúng mã phiếu cũ, không báo lỗi oan hay tạo đơn thứ hai.</span></div>
<div class="lz-step"><span class="lz-k">2. Cửa chống ôm phòng</span><span class="lz-t">Tối đa 2 phiếu HOLD</span><span class="lz-d">Chặn bot hoặc sinh viên hoảng loạn giữ liền 12 phòng cùng lúc bằng mã HTTP <code>429</code>.</span></div>
<div class="lz-step"><span class="lz-k">3. Ghi CSDL nguyên tử</span><span class="lz-t">EXCLUDE USING gist</span><span class="lz-d">PostgreSQL từ chối nguyên tử mọi khoảng <code>tstzrange</code> chồng lấn trên cùng <code>room_id</code>; người chậm chân nhận ngay <code>409 Conflict</code>.</span></div>
<div class="lz-step"><span class="lz-k">4. Xác nhận 2 pha</span><span class="lz-t">HOLD → CONFIRMED / EXPIRED</span><span class="lz-d">Câu lệnh <code>UPDATE ... WHERE status='HOLD' AND expires_at &gt; now()</code> phân xử dứt khoát cuộc đua giữa nút Xác nhận và job thu hồi hết hạn.</span></div>
<div class="lz-step"><span class="lz-k">5. Đẩy tin bất đồng bộ</span><span class="lz-t">Outbox → Thông báo</span><span class="lz-d">Ghi dòng outbox ngay trong cùng giao dịch để LabFlow gửi email/push xác nhận ở luồng nền, không bao giờ giữ treo phản hồi HTTP.</span></div>
</div>

<p>Đây là đoạn lược đồ PostgreSQL ngắn gọn bạn có thể gõ ngay vào Vùng 2 của bảng trắng ảo — người phỏng vấn cực thích thấy công cụ thật của CSDL thay vì câu nói chung chung "em sẽ dùng lock". <em>(Đoạn SQL này không chạy trong bài — cần máy chủ PostgreSQL thật có bật mở rộng <code>btree_gist</code>; hành vi chống trùng khoảng thời gian nguyên tử tương đương đã chạy và kiểm chứng bằng mã thật ở Demo 3 ngay phía dưới.)</em></p>

<pre><code class="language-sql"><span class="tok-comment">-- Luoc do bang trang cho LabFlow Dat phong (PostgreSQL + btree_gist)</span>
<span class="tok-comment">-- Khong chay trong bai (can may chu PostgreSQL); bat bien tuong duong da kiem chung o Demo 3 ben duoi.</span>
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE bookings (
  id              BIGSERIAL PRIMARY KEY,
  room_id         TEXT NOT NULL,
  user_id         TEXT NOT NULL,
  slot            TSTZRANGE NOT NULL,              <span class="tok-comment">-- nua khoang [start_at, end_at)</span>
  status          TEXT NOT NULL CHECK (status IN ('HOLD', 'CONFIRMED', 'EXPIRED', 'CANCELLED')),
  expires_at      TIMESTAMPTZ,
  idempotency_key TEXT NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, idempotency_key),
  EXCLUDE USING gist (
    room_id WITH =,
    slot    WITH &amp;&amp;
  ) WHERE (status IN ('HOLD', 'CONFIRMED'))
);

<span class="tok-comment">-- Trong giao dich createHold (chay ngay truoc INSERT):</span>
<span class="tok-comment">-- Postgres khong cho dung now() trong dieu kien EXCLUDE, nen don noi tuyen phieu qua han cua phong do</span>
<span class="tok-comment">-- (tuong ung ham expireOldHolds() trong Demo 3) truoc khi chen HOLD moi:</span>
<span class="tok-comment">-- UPDATE bookings SET status = 'EXPIRED'</span>
<span class="tok-comment">--   WHERE room_id = &#36;1 AND status = 'HOLD' AND expires_at &lt;= now();</span></code></pre>

<p><strong>Chạy thử mô phỏng cú sốc 07:00 sáng của LabFlow</strong> (<code>node chay/pvbt-4-3-de-mau/03-labflow-booking-race-sim.mjs</code>) để nhìn tận mắt 50 sinh viên cùng bấm đặt các khung giờ chồng lấn trên phòng <code>LAB-302</code> (09:00–11:00, 10:00–12:00, 08:30–09:30): cách làm ngây thơ <code>SELECT</code>-rồi-<code>INSERT</code> tạo ra <strong>5 đơn với 8 cặp đặt trùng (double-booking)</strong>, còn động cơ ràng buộc nguyên tử + idempotency + giữ chỗ có TTL + chống ôm phòng tạo <strong>đúng 1 đơn, từ chối gọn 49 mã 409, 0 cặp chồng lấn</strong>, trả lại đúng đơn <code>LF-1</code> khi retry mạng chậm, thu hồi phiếu giữ ma sau 10 phút để <code>SV-99</code> đặt được, và chặn tài khoản ôm 12 phòng ngay ở phòng thứ 3:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-labflow-booking-race-sim.mjs</span>
<span class="tok-comment">// Mo phong he dat phong LabFlow (Lab Room Booking) muc New Grad:</span>
<span class="tok-comment">// (1) Kiem tra chong lan khoang thoi gian [startMin, endMin) cua cung mot phong</span>
<span class="tok-comment">// (2) So sanh Check-then-Insert (khong khoa -&gt; double-booking) vs Rang buoc nguyen tu + Idempotency + TTL Hold</span>
<span class="tok-comment">// (3) Chong giu cho ma (ghost hold) het han sau TTL &amp; chan bot om phong (quota toi da 2 hold/user)</span>
<span class="tok-comment">// Chay: node chay/pvbt-4-3-de-mau/03-labflow-booking-race-sim.mjs</span>

import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

function intervalsOverlap(aStart, aEnd, bStart, bEnd) {
  return aStart &lt; bEnd &amp;&amp; bStart &lt; aEnd;
}

<span class="tok-comment">// --- 1. Thiet ke ngay tho: doc kiem tra truoc roi moi chen (mo phong 50 req den cung luc) ---</span>
function runNaiveBookingBurst(requests) {
  const bookings = [];
  const batchSize = 5;
  for (let i = 0; i &lt; requests.length; i += batchSize) {
    const batch = requests.slice(i, i + batchSize);
    const snapshot = [...bookings];
    for (const req of batch) {
      const conflict = snapshot.some(
        (b) =&gt; b.roomId === req.roomId &amp;&amp; intervalsOverlap(b.startMin, b.endMin, req.startMin, req.endMin)
      );
      if (!conflict) {
        bookings.push({ id: &#96;B-&#36;{bookings.length + 1}&#96;, ...req, status: 'CONFIRMED' });
      }
    }
  }
  return bookings;
}

<span class="tok-comment">// --- 2. Thiet ke chuan phong van: Rang buoc chong chong lan nguyen tu + Idempotency + Hold TTL + Quota ---</span>
class LabFlowBookingEngine {
  constructor(holdTtlMin = 10, maxActiveHoldsPerUser = 2) {
    this.holdTtlMin = holdTtlMin;
    this.maxActiveHoldsPerUser = maxActiveHoldsPerUser;
    this.bookings = [];
    this.idempotencyMap = new Map();
    this.nextId = 1;
  }

  expireOldHolds(nowMin) {
    let expired = 0;
    for (const b of this.bookings) {
      if (b.status === 'HOLD' &amp;&amp; b.expiresAtMin &lt;= nowMin) {
        b.status = 'EXPIRED';
        expired++;
      }
    }
    return expired;
  }

  createHold(req, nowMin) {
    this.expireOldHolds(nowMin);

    if (this.idempotencyMap.has(req.idempotencyKey)) {
      return { ok: true, idempotentReplay: true, booking: this.idempotencyMap.get(req.idempotencyKey) };
    }

    const userActiveHolds = this.bookings.filter(
      (b) =&gt; b.userId === req.userId &amp;&amp; b.status === 'HOLD'
    ).length;
    if (userActiveHolds &gt;= this.maxActiveHoldsPerUser) {
      return { ok: false, code: 429, reason: 'USER_HOLD_QUOTA_EXCEEDED' };
    }

    const conflict = this.bookings.some(
      (b) =&gt;
        b.roomId === req.roomId &amp;&amp;
        (b.status === 'HOLD' || b.status === 'CONFIRMED') &amp;&amp;
        intervalsOverlap(b.startMin, b.endMin, req.startMin, req.endMin)
    );
    if (conflict) {
      return { ok: false, code: 409, reason: 'SLOT_OVERLAP_CONFLICT' };
    }

    const booking = {
      id: &#96;LF-&#36;{this.nextId++}&#96;,
      roomId: req.roomId,
      userId: req.userId,
      startMin: req.startMin,
      endMin: req.endMin,
      status: 'HOLD',
      expiresAtMin: nowMin + this.holdTtlMin,
    };
    this.bookings.push(booking);
    this.idempotencyMap.set(req.idempotencyKey, booking);
    return { ok: true, idempotentReplay: false, booking };
  }

  confirmHold(bookingId, nowMin) {
    this.expireOldHolds(nowMin);
    const b = this.bookings.find((x) =&gt; x.id === bookingId);
    if (!b || b.status !== 'HOLD') {
      return { ok: false, code: 409, reason: 'HOLD_NOT_ACTIVE_OR_EXPIRED' };
    }
    b.status = 'CONFIRMED';
    return { ok: true, booking: b };
  }

  countOverlaps() {
    const active = this.bookings.filter((b) =&gt; b.status === 'HOLD' || b.status === 'CONFIRMED');
    let overlaps = 0;
    for (let i = 0; i &lt; active.length; i++) {
      for (let j = i + 1; j &lt; active.length; j++) {
        if (
          active[i].roomId === active[j].roomId &amp;&amp;
          intervalsOverlap(active[i].startMin, active[i].endMin, active[j].startMin, active[j].endMin)
        ) {
          overlaps++;
        }
      }
    }
    return overlaps;
  }
}

<span class="tok-comment">// --- Kiem thu tinh huong 07:00 mo cua dat phong LAB-302 ---</span>
const burstRequests = Array.from({ length: 50 }, (_, i) =&gt; {
  const slots = [
    [540, 660], <span class="tok-comment">// 09:00-11:00</span>
    [600, 720], <span class="tok-comment">// 10:00-12:00 (chong lan voi 09:00-11:00)</span>
    [510, 570], <span class="tok-comment">// 08:30-09:30 (chong lan voi 09:00-11:00)</span>
  ];
  const [startMin, endMin] = slots[i % 3];
  return {
    roomId: 'LAB-302',
    userId: &#96;SV-&#36;{i + 1}&#96;,
    startMin,
    endMin,
    idempotencyKey: &#96;idem-burst-&#36;{i + 1}&#96;,
  };
});

const naiveBooked = runNaiveBookingBurst(burstRequests);
let naiveOverlaps = 0;
for (let i = 0; i &lt; naiveBooked.length; i++) {
  for (let j = i + 1; j &lt; naiveBooked.length; j++) {
    if (intervalsOverlap(naiveBooked[i].startMin, naiveBooked[i].endMin, naiveBooked[j].startMin, naiveBooked[j].endMin)) {
      naiveOverlaps++;
    }
  }
}
assert.ok(naiveOverlaps &gt; 0);

const engine = new LabFlowBookingEngine(10, 2);
let okCount = 0;
let conflict409 = 0;
for (const req of burstRequests) {
  const res = engine.createHold(req, 420);
  if (res.ok) okCount++;
  else if (res.code === 409) conflict409++;
}
assert.equal(okCount, 1);
assert.equal(conflict409, 49);
assert.equal(engine.countOverlaps(), 0);

const replay = engine.createHold(burstRequests[0], 421);
assert.equal(replay.ok, true);
assert.equal(replay.idempotentReplay, true);
assert.equal(replay.booking.id, 'LF-1');

const lateConfirm = engine.confirmHold('LF-1', 431);
assert.equal(lateConfirm.ok, false);
const reclaimed = engine.createHold(
  { roomId: 'LAB-302', userId: 'SV-99', startMin: 540, endMin: 660, idempotencyKey: 'idem-reclaim' },
  431
);
assert.equal(reclaimed.ok, true);
const confirmed = reclaimed.ok ? engine.confirmHold(reclaimed.booking.id, 432) : null;
assert.equal(confirmed?.ok, true);

const hoardEngine = new LabFlowBookingEngine(10, 2);
let hoardAllowed = 0;
let hoardBlocked429 = 0;
for (let r = 1; r &lt;= 12; r++) {
  const res = hoardEngine.createHold(
    { roomId: &#96;LAB-&#36;{100 + r}&#96;, userId: 'BOT-1', startMin: 540, endMin: 660, idempotencyKey: &#96;bot-&#36;{r}&#96; },
    420
  );
  if (res.ok) hoardAllowed++;
  else if (res.code === 429) hoardBlocked429++;
}
assert.equal(hoardAllowed, 2);
assert.equal(hoardBlocked429, 10);

const t0 = performance.now();
const stress = new LabFlowBookingEngine(10, 50);
let sOk = 0;
let s409 = 0;
for (let i = 0; i &lt; 10000; i++) {
  const room = &#96;LAB-&#36;{i % 100}&#96;;
  const slotIdx = Math.floor(i / 100) % 12;
  const start = 420 + slotIdx * 60;
  const res = stress.createHold(
    { roomId: room, userId: &#96;U-&#36;{i % 500}&#96;, startMin: start, endMin: start + 60, idempotencyKey: &#96;s-&#36;{i}&#96; },
    420
  );
  if (res.ok) sOk++;
  else s409++;
}
const stressMs = performance.now() - t0;
assert.equal(stress.countOverlaps(), 0);
assert.equal(sOk, 1200);

console.log('OK 7/7 (Node.js Demo 3 - kiem thu LabFlow dat phong: race, idempotency, TTL hold, anti-hoarding)');
console.log('');
console.log('=== 1. CU SOC 07:00: 50 SINH VIEN CUNG DAT PHONG LAB-302 (KHUNG CHONG LAN) ===');
console.log(&#96;Naive Check-then-Insert : tao &#36;{naiveBooked.length} don, so cap chong lan (double-booking) = &#36;{naiveOverlaps}&#96;);
console.log(&#96;Atomic Exclusion + Hold : tao &#36;{okCount} don, tu choi 409 = &#36;{conflict409}, so cap chong lan = &#36;{engine.countOverlaps()}&#96;);
console.log('');
console.log('=== 2. IDEMPOTENCY RETRY, GHOST HOLD TTL (10 PHUT) &amp; CHONG BOT OM PHONG ===');
console.log(&#96;Retry cung Idempotency-Key : idempotentReplay=&#36;{replay.idempotentReplay}, tra dung ma don=&#36;{replay.booking.id}&#96;);
console.log(&#96;Xac nhan sau khi qua 10p   : ok=&#36;{lateConfirm.ok} (&#36;{lateConfirm.reason ?? lateConfirm.booking.status}) -&gt; SV-99 dat lai va xac nhan=&#36;{confirmed ? confirmed.booking.status : reclaimed.reason}&#96;);
console.log(&#96;1 tai khoan om 12 phong    : cho giu=&#36;{hoardAllowed}, chan 429=&#36;{hoardBlocked429} (tran &#36;{hoardEngine.maxActiveHoldsPerUser} hold/user)&#96;);
console.log('');
console.log(&#96;Stress test 10.000 yeu cau / 100 phong: thanh cong=&#36;{sOk}, 409=&#36;{s409}, chong lan=&#36;{stress.countOverlaps()}, thoi gian=&#36;{stressMs.toFixed(2)} ms (1 lan chay tren may soan)&#96;);</code></pre>

<div class="out">OK 7/7 (Node.js Demo 3 - kiem thu LabFlow dat phong: race, idempotency, TTL hold, anti-hoarding)

=== 1. CU SOC 07:00: 50 SINH VIEN CUNG DAT PHONG LAB-302 (KHUNG CHONG LAN) ===
Naive Check-then-Insert : tao 5 don, so cap chong lan (double-booking) = 8
Atomic Exclusion + Hold : tao 1 don, tu choi 409 = 49, so cap chong lan = 0

=== 2. IDEMPOTENCY RETRY, GHOST HOLD TTL (10 PHUT) &amp; CHONG BOT OM PHONG ===
Retry cung Idempotency-Key : idempotentReplay=true, tra dung ma don=LF-1
Xac nhan sau khi qua 10p   : ok=false (HOLD_NOT_ACTIVE_OR_EXPIRED) -&gt; SV-99 dat lai va xac nhan=CONFIRMED
1 tai khoan om 12 phong    : cho giu=2, chan 429=10 (tran 2 hold/user)

Stress test 10.000 yeu cau / 100 phong: thanh cong=1200, 409=8800, chong lan=0, thoi gian=171.01 ms (1 lan chay tren may soan)</div>
<p><em>Ghi chú số đo:</em> <code>171.01 ms</code> cho 10.000 yêu cầu kiểm trên RAM là số đo một lần chạy trên máy soạn (macOS arm64, Node.js v26.8.1) — giao dịch PostgreSQL ghi đĩa thật sẽ có thêm độ trễ I/O.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chỉ dựa vào khoá Redis hoặc hàng đợi để chống đặt trùng.</strong> Khoá Redis có thể hết hạn giữa lúc ứng dụng dừng GC (Garbage Collection — dọn rác bộ nhớ) hoặc mất trạng thái khi chuyển nút dự phòng, khiến hai luồng ghi cùng lọt vào CSDL. Ngay cả xếp hàng cũng không tự động chặn thao tác trùng: ngay trong sự cố phát hành app desktop của notes.example<code></code> (11–12/03/2026), cấu hình <code>concurrency:</code> của GitHub Actions chỉ <em>xếp hàng</em> chứ không chặn việc dựng trùng, dẫn tới 11 lần tăng phiên bản trong 4,5 giờ và một phiên bản bị dựng hai lượt chồng nhau! Luôn đặt bất biến đúng đắn cứng (<code>EXCLUDE USING gist</code> / <code>UPDATE</code> có điều kiện / ràng buộc duy nhất) thẳng trong CSDL chính, còn Redis và hàng đợi chỉ đóng vai trò tăng tốc và làm mượt tải.</p></div>

<h3>5. Chỗ hay bị hỏi xoáy, "Nếu… thì sao?" và Góc kẻ xấu trên cả 3 đề</h3>
<p>Trên cả ba đề mẫu mức New Grad, người phỏng vấn hiếm khi dừng ở sơ đồ đẹp vùng giữa. Họ sẽ chỉ vào đúng một mũi tên rồi xoáy cho tới khi thấy điểm gãy. Dưới đây là bản đồ 6 cú hỏi xoáy gặp nhiều nhất để bạn không bao giờ bị bất ngờ:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Rate Limiter — "Cụm Redis chết đúng giờ cao điểm. Cả web sập theo à?"</div><div class="lz-nsub">Tách theo độ nhạy của tuyến: <strong>fail-open</strong> cho tuyến đọc rẻ (<code>GET /v1/labs</code>) để sinh viên vẫn xem lịch, còn <strong>trần cục bộ nhỏ trên từng pod → fail-closed 429</strong> cho tuyến tốn tiền (<code>POST /v1/ai/ask</code>) để hoá đơn LLM không bao giờ nổ tung.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Rate Limiter — "10 pod API lệch đồng hồ nhau 3 giây. Cửa sổ đếm có hỏng không?"</div><div class="lz-nsub">Không bao giờ tính mốc thời gian cửa sổ trên pod API. Gọi thẳng đồng hồ máy chủ Redis duy nhất (<code>redis.call('TIME')</code>) ngay bên trong script Lua nguyên tử để mọi pod dùng chung một nguồn giờ.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Thông báo — "SMTP trả lỗi 503 suốt 5 phút. Làm sao worker của bạn không tự DDoS nhà cung cấp?"</div><div class="lz-nsub">Tách Email sang hàng đợi riêng, dùng <strong>Exponential Backoff + Full Jitter</strong>, bật cầu dao ngắt mạch (circuit breaker — giống cầu dao cổng LLM trên <code>notes.example</code> tạm nghỉ cổng lỗi và dò định kỳ), và chuyển thư lỗi địa chỉ vĩnh viễn sang DLQ.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Thông báo — "Cái gì chặn script test dev/staging gửi email ra khách thật?"</div><div class="lz-nsub">Cài <strong>Chốt hộp cát (Sandbox Guard)</strong> ngay trong bộ phát thư (kèm tách hoàn toàn khoá API giữa các môi trường) để môi trường không phải production mặc định chuyển thư vào hộp cát — đúng bài học rút ra sau sự cố 02/05/2026 trên <code>notes.example</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">LabFlow Đặt phòng — "Sinh viên bấm Xác nhận lúc 10:01 đúng lúc job hết hạn chạy (hoặc chạy trễ). Ai thắng, và phiếu quá hạn có chặn oan người đặt mới không?"</div><div class="lz-nsub">Hai lớp bảo vệ nguyên tử giúp tính đúng đắn không phụ thuộc vào worker nền: (1) khi xác nhận, khoá dòng PostgreSQL phân xử sạch qua <code>UPDATE bookings SET status='CONFIRMED' WHERE id=&#36;1 AND status='HOLD' AND expires_at &gt; now()</code> (0 dòng cập nhật → trả <code>409</code>); (2) khi tạo hold mới, vì PostgreSQL không cho dùng <code>now()</code> trong điều kiện <code>EXCLUDE USING gist ... WHERE (status IN ('HOLD', 'CONFIRMED'))</code>, nếu worker thu hồi chạy trễ thì phiếu <code>HOLD</code> quá hạn vẫn khiến sinh viên khác bị từ chối oan <code>409</code> — do đó giao dịch <code>createHold</code> cần chạy trước một câu dọn nội tuyến cho phòng đó (<code>UPDATE bookings SET status='EXPIRED' WHERE room_id=&#36;1 AND status='HOLD' AND expires_at &lt;= now()</code>, tương ứng với <code>expireOldHolds()</code> trong Demo 3) ngay trước lệnh <code>INSERT</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">LabFlow Đặt phòng — "Người dùng đặt 1 phòng VÀ mượn 3 bộ kit IoT trong cùng một cú bấm?"</div><div class="lz-nsub">Bọc cả hai thao tác chèn (khung phòng + dòng mượn thiết bị) trong đúng một giao dịch PostgreSQL với thứ tự khoá cố định (sắp xếp <code>resource_id</code> tăng dần trước khi khoá) để triệt tiêu deadlock (khoá chết) và đảm bảo hoặc thành công hết hoặc hoàn tác hết.</div></div></div>
</div>

<h4>Nếu… thì sao? (Bốn tình huống giả định để luyện trả lời nhanh)</h4>
<ul>
<li><strong>Nếu LabFlow gửi email xác nhận đồng bộ ngay trong <code>POST /v1/bookings/{id}/confirm</code> thì sao?</strong> Khi SMTP treo hoặc thử lại chậm, request HTTP bị giữ cứng — và sau Cloudflare (cắt request quá ~100–125 giây bằng lỗi 524, đúng như đã gặp trên <code>notes.example</code>), sinh viên thấy báo lỗi hết giờ dù đơn đã lưu xong trong Postgres, khiến họ hoảng loạn bấm đi bấm lại. Luôn chốt đơn + ghi dòng outbox thật nhanh (&lt; 50 ms) rồi gửi email ở luồng nền.</li>
<li><strong>Nếu nút PostgreSQL chính chết ngay sau khi 500 sinh viên vừa xác nhận phòng thì sao?</strong> Nếu bạn dùng nhân bản bất đồng bộ (asynchronous replication) mà không kiểm chứng khôi phục định kỳ, các đơn mới commit có nguy cơ mất sạch. Nhớ vụ <strong>postmortem sự cố CSDL của GitLab.com (31/01/2017)</strong>: dưới tải cao và trễ nhân bản, hàng loạt đường sao lưu hoá ra đã hỏng từ trước lúc cần dùng. Hãy nói thẳng ở Bước 7: bản sao standby bán đồng bộ cho dữ liệu đặt chỗ + diễn tập khôi phục tự động định kỳ.</li>
<li><strong>Nếu sinh viên rớt Wi-Fi ngay lúc bấm "Giữ phòng" rồi 5 giây sau bấm lại thì sao?</strong> Nếu không có <code>Idempotency-Key</code> do client sinh riêng cho từng lượt đặt, cú bấm thứ hai sẽ đụng chính ràng buộc loại trừ của bản thân và trả lỗi <code>409 Conflict</code> rất khó hiểu! Nhờ <code>UNIQUE(user_id, idempotency_key)</code>, lượt thử lại nhận về 200/201 kèm đúng mã phiếu giữ cũ.</li>
<li><strong>Nếu hệ thống mở rộng gấp 20 lần (10.000 phòng, cú sốc mở cửa gấp 10) thì sao?</strong> Vì xung đột lịch chỉ nằm gói gọn trong cùng một <code>room_id</code> (hay <code>campus_id</code> — mã cơ sở), bạn có sẵn khoá chia mảnh (sharding key) cực sạch là <code>campus_id</code> mà không cần nối bảng xuyên mảnh cho thao tác đặt một phòng — chỉ cần nhắc đúng 1 câu ở Bước 7, không vẽ sharding quá sớm ở Bước 5.</li>
</ul>

<h4>Góc kẻ xấu (kẻ tấn công khai thác 3 hệ thống này thế nào — và cách bạn chặn)</h4>
<ul>
<li><strong>Khai thác Rate Limiter — cú đánh biên &amp; giả mạo IP header:</strong> kẻ xấu bắn sạch hạn mức ở giây <code>:59.9</code> rồi bắn tiếp nguyên hạn mức ở giây <code>:00.1</code> để ăn gấp đôi lưu lượng qua Fixed Window, hoặc đổi ngẫu nhiên header <code>X-Forwarded-For</code> để qua mặt giới hạn IP. <em>Cách phòng:</em> dùng Sliding Window Counter / Token Bucket chạy Lua trong Redis, tước sạch header proxy từ client tại Nginx/Cloudflare, và kẹp song song hạn mức theo tài khoản lẫn theo IP đã xác thực.</li>
<li><strong>Khai thác Dịch vụ thông báo — đánh bom OTP/email &amp; rò môi trường test:</strong> kẻ xấu bấm liên tục "quên mật khẩu" hoặc "gửi lại thư mời lab" vào một địa chỉ nạn nhân để làm ngập hộp thư, đốt hạn mức SMS/SMTP và đánh sập uy tín tên miền gửi thư. <em>Cách phòng:</em> siết hạn mức theo từng người nhận (vd: 1 mã OTP/60 giây, tối đa 5 lượt/ngày), gắn CAPTCHA/rate limit ngay cửa kích hoạt, lọc đầu vào mẫu thư chống tiêm mã HTML/header, và bật bắt buộc Chốt hộp cát cho mọi môi trường không phải production (bài học mẫu từ sự cố 02/05/2026 trên <code>notes.example</code> khi một lượt chạy tự động gửi email báo cáo thật ra ngoài gây hàng chục thư bị trả về tới địa chỉ giả).</li>
<li><strong>Khai thác Hệ đặt chỗ LabFlow — bot ôm phòng &amp; đua tranh đặt trùng:</strong> script mở 50 kết nối song song lúc 07:00 để giữ sạch mọi khung giờ đẹp ở trạng thái <code>HOLD</code> (từ chối tồn kho — inventory hoarding) hoặc khai thác lỗi đọc-rồi-ghi để đặt chồng phòng. <em>Cách phòng:</em> ràng buộc <code>EXCLUDE USING gist</code> ngay trong CSDL khoá cứng mọi race condition, rút ngắn TTL giữ chỗ (5–10 phút) để tự nhả phòng bỏ dở, đặt trần phiếu giữ đang hiệu lực theo tài khoản (tối đa 2 phòng), và gắn rate limiter ngay cửa <code>POST /bookings/holds</code>.</li>
</ul>

<p><strong>Tự kiểm độ sẵn sàng bảng trắng &amp; chịu hỏi xoáy</strong> bằng cách chạy Demo 4 (<code>.venv/bin/python chay/pvbt-4-3-de-mau/04-whiteboard-grill-audit.py</code>). Chương trình tính tổng điểm có trọng số (kiểm chứng tay được) trên 5 trục — <code>A1</code> Bố cục bảng trắng 4 vùng (0,15), <code>A2</code> Ước lượng gắn kiến trúc (0,15), <code>A3</code> Lõi đúng đắn (0,30), <code>A4</code> Chịu hỏi xoáy sự cố &amp; kẻ xấu (0,25), <code>A5</code> Đánh đổi &amp; giới hạn (0,15) — và gắn cờ điểm liệt ngay nếu có bất kỳ trục nào <code>1/4</code>:</p>

<pre><code class="language-python"><span class="tok-comment"># 04-whiteboard-grill-audit.py</span>
<span class="tok-comment"># Phieu tu cham 5 truc cho ban ve bang trang ao &amp; kha nang chiu hoi xoay qua 3 de mau muc New Grad</span>
<span class="tok-comment"># Chay: .venv/bin/python chay/pvbt-4-3-de-mau/04-whiteboard-grill-audit.py</span>

import numpy as np

AXES = [
    "A1 Bo cuc bang trang 4 vung",
    "A2 Uoc luong gan kien truc",
    "A3 Loi dung dan (atomic/dedup)",
    "A4 Chiu hoi xoay su co &amp; ke xau",
    "A5 Danh doi &amp; gioi han",
]
WEIGHTS = np.array([0.15, 0.15, 0.30, 0.25, 0.15])
assert abs(float(np.sum(WEIGHTS)) - 1.0) &lt; 1e-9

def evaluate_whiteboard(label, scores):
    arr = np.array(scores, dtype=float)
    assert arr.shape == (5,), "Can dung 5 diem"
    assert np.all((arr &gt;= 1.0) &amp; (arr &lt;= 4.0)), "Diem phai trong [1..4]"
    weighted = float(np.dot(arr, WEIGHTS))
    min_score = float(np.min(arr))
    weak_axes = [AXES[i] for i in range(5) if arr[i] == min_score]

    if min_score &lt;= 1.0:
        band = "Chua dat (co diem liet — de truot khi bi hoi xoay)"
    elif weighted &gt;= 3.20 and min_score &gt;= 3.0:
        band = "Tin hieu manh (New Grad manh / tiem can Mid-Level)"
    elif weighted &gt;= 2.50 and min_score &gt;= 2.0:
        band = "Dat muc New Grad (vung loi, can nang chieu sau khi bi hoi xoay)"
    else:
        band = "Chua vung (can luyen lai 1 de mau bam gio 45 phut)"

    return {
        "label": label,
        "scores": scores,
        "weighted": weighted,
        "min_score": min_score,
        "weak_axes": weak_axes,
        "band": band,
    }

<span class="tok-comment"># Kiem chung tinh tay</span>
assert abs(evaluate_whiteboard("Hand1", [3, 3, 3, 3, 3])["weighted"] - 3.0) &lt; 1e-9
assert abs(evaluate_whiteboard("Hand2", [3, 3, 4, 3, 3])["weighted"] - 3.30) &lt; 1e-9
assert evaluate_whiteboard("Hand3", [4, 4, 1, 4, 4])["band"].startswith("Chua dat")
r_ng = evaluate_whiteboard("Hand4", [2, 2, 3, 3, 2])
assert abs(r_ng["weighted"] - 2.55) &lt; 1e-9
assert r_ng["band"].startswith("Dat muc New Grad")

print("OK 6/6 (Python/numpy Demo 4 - phieu tu cham bang trang ao &amp; chiu hoi xoay)")
print()

profiles = [
    ("Ho so A - Ve dep nhung khong giai quyet race condition (diem liet A3)", [4, 3, 1, 2, 2]),
    ("Ho so B - Hoc thuoc so do sach giao khoa, do khi bi hoi xoay su co", [3, 2, 3, 1, 2]),
    ("Ho so C - Chuan New Grad/Mid: bang 4 vung gon, vung loi &amp; chiu hoi xoay", [3, 3, 4, 3, 3]),
    ("Mau tu cham cua ban (sua 5 diem sau buoi ve thu LabFlow 45 phut)", [3, 2, 3, 2, 2]),
]

print("=== PHIEU TU CHAM 5 TRUC BANG TRANG &amp; HOI XOAY (THANG 1..4, GIA DINH LUYEN TAP) ===")
for name, sc in profiles:
    r = evaluate_whiteboard(name, sc)
    print(f"* {r['label']}")
    print(f"  Diem 5 truc : {sc} -&gt; Tong trong so = {r['weighted']:.2f}/4.00")
    print(f"  Khau yeu    : {r['min_score']:.0f}/4 ({', '.join(r['weak_axes'])})")
    print(f"  Ket luan    : {r['band']}")
    print()</code></pre>

<div class="out">OK 6/6 (Python/numpy Demo 4 - phieu tu cham bang trang ao &amp; chiu hoi xoay)

=== PHIEU TU CHAM 5 TRUC BANG TRANG &amp; HOI XOAY (THANG 1..4, GIA DINH LUYEN TAP) ===
* Ho so A - Ve dep nhung khong giai quyet race condition (diem liet A3)
  Diem 5 truc : [4, 3, 1, 2, 2] -&gt; Tong trong so = 2.15/4.00
  Khau yeu    : 1/4 (A3 Loi dung dan (atomic/dedup))
  Ket luan    : Chua dat (co diem liet — de truot khi bi hoi xoay)

* Ho so B - Hoc thuoc so do sach giao khoa, do khi bi hoi xoay su co
  Diem 5 truc : [3, 2, 3, 1, 2] -&gt; Tong trong so = 2.20/4.00
  Khau yeu    : 1/4 (A4 Chiu hoi xoay su co &amp; ke xau)
  Ket luan    : Chua dat (co diem liet — de truot khi bi hoi xoay)

* Ho so C - Chuan New Grad/Mid: bang 4 vung gon, vung loi &amp; chiu hoi xoay
  Diem 5 truc : [3, 3, 4, 3, 3] -&gt; Tong trong so = 3.30/4.00
  Khau yeu    : 3/4 (A1 Bo cuc bang trang 4 vung, A2 Uoc luong gan kien truc, A4 Chiu hoi xoay su co &amp; ke xau, A5 Danh doi &amp; gioi han)
  Ket luan    : Tin hieu manh (New Grad manh / tiem can Mid-Level)

* Mau tu cham cua ban (sua 5 diem sau buoi ve thu LabFlow 45 phut)
  Diem 5 truc : [3, 2, 3, 2, 2] -&gt; Tong trong so = 2.45/4.00
  Khau yeu    : 2/4 (A2 Uoc luong gan kien truc, A4 Chiu hoi xoay su co &amp; ke xau, A5 Danh doi &amp; gioi han)
  Ket luan    : Chua vung (can luyen lai 1 de mau bam gio 45 phut)</div>

<h3>Ở công ty làm thế nào</h3>
<p>Theo trang chuẩn bị phỏng vấn chính thức của Amazon (SDE II Interview Prep), Meta (SWE Onsite Prep) và sách SRE Workbook của Google (NALSD), người phỏng vấn chọn các đề kinh điển như Rate Limiter, Dịch vụ thông báo hay Hệ đặt phòng <strong>không phải</strong> để kiểm xem bạn có chép thuộc lòng sơ đồ trong sách hay không, mà để kiểm xem bạn có suy luận được từ nguyên lý gốc khi bị hỏi xoáy trực tiếp không. Vì người phỏng vấn đã quá quen từng hộp trong ba đề này, họ nhận ra ngay ứng viên nào đang đọc khẩu hiệu ("thêm Kafka và chia mảnh Postgres") và sẽ xoáy thẳng vào đúng một bất biến làm nên hệ thống: cập nhật hạn mức nguyên tử, tách làn hàng đợi kèm lùi thử lại và chống trùng, hay ngăn đặt trùng ở tầng CSDL. Thiết kế gọn, trung thực, vững lõi luôn ăn điểm vượt trội so với sơ đồ đa vùng hào nhoáng ở mức New Grad và đầu Mid-Level.</p>

<div class="note-ct"><strong>Cầu nối dự án mẫu:</strong> bạn đang sống ngay trong cả ba đề này! Cổng AI của <strong><code>notes.example</code></strong> giới hạn câu/phút, câu/ngày, câu/IP và đã trả giá ngày <strong>02/05/2026</strong> vì sao bộ gửi email bắt buộc có hộp cát môi trường non-prod; sự cố phát hành app desktop ngày <strong>11–12/03/2026</strong> cho thấy chỉ xếp hàng không ngăn được thao tác trùng; còn đồ án <strong>LabFlow</strong> chính là Đề 3 (đặt phòng lab &amp; mượn thiết bị). Lôi đúng bài học bạn từng tự tay gỡ lỗi ra trả lời giúp tín hiệu kỹ thuật của bạn khác hẳn ứng viên học vẹt.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Dưới đây là bốn câu hỏi xoáy điển hình trên ba đề mẫu theo từng cấp độ kinh nghiệm:</p>

<ol>
<li><strong>Mức Intern / OJT — "Ở bài LabFlow đặt phòng, tại sao chạy câu <code>SELECT</code> kiểm xem phòng có trống rồi mới chạy <code>INSERT</code> lại chưa đủ?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Vì lúc 07:00 có thể hai request chạy <code>SELECT</code> cùng lúc trước khi bên nào kịp commit, cả hai cùng thấy phòng trống rồi cùng chạy <code>INSERT</code> — gây đặt trùng (double-booking). Em khoá cứng tính không chồng lấn ngay trong PostgreSQL bằng ràng buộc <code>EXCLUDE USING gist</code> (hoặc khoá dòng theo phòng) để người chậm hơn nhận ngay mã <code>409 Conflict</code>."</li>
  <li><em>Câu đào sâu "vì sao" tiếp theo:</em> "Nếu chính sinh viên đó mất Wi-Fi rồi gửi lại yêu cầu, ràng buộc loại trừ có chặn luôn chính họ không?" (Kiểm xem bạn có kết hợp thêm <code>Idempotency-Key</code> không.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Trả lời "em sẽ vô hiệu hoá nút bấm trên frontend" như lá chắn duy nhất chống đặt trùng.</li>
  </ul>
</li>
<li><strong>Mức Fresher / New Grad — "Với Rate Limiter, tại sao em chọn Sliding Window Counter hoặc Token Bucket thay vì Fixed Window, và Redis sập thì sao?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Fixed Window bị thủng tới 2 lần lưu lượng ở ranh giới phút (20 request trong 1 giây với trần 10/phút). Token Bucket giữ trần cứng còn Sliding Window Counter giữ bộ nhớ O(1) mà xoá được cú vọt 2× (chỉ xấp xỉ lọt tối đa khoảng 1 request ở biên). Khi Redis sập, em chia theo độ nhạy tuyến: fail-open cho tuyến đọc công khai rẻ tiền, còn tuyến tốn phí như cổng LLM thì hạ về trần cục bộ chặt trên từng pod hoặc fail-closed 429."</li>
  <li><em>Câu đào sâu "vì sao" tiếp theo:</em> "Vì sao phải chạy script Lua trong Redis thay vì gọi <code>GET</code> rồi <code>INCR</code> từ Node.js?" (Kiểm race condition giữa nhiều pod và đồng bộ đồng hồ máy chủ Redis.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Chọn cứng "luôn fail-open" hoặc "luôn fail-closed" mà không phân biệt tuyến đọc rẻ với tuyến tốn tiền/bảo mật.</li>
  </ul>
</li>
<li><strong>Mức 1–2 năm kinh nghiệm (tiệm cận Mid-Level / SDE II) — "Dịch vụ thông báo vừa gửi Push OTP/xác nhận khẩn vừa gửi 50.000 email thông báo toàn trường. Làm sao tránh SMTP chậm kéo chậm Push và tránh bão retry đánh sập nhà cung cấp?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Thứ nhất, tách riêng hàng đợi theo kênh và độ ưu tiên (Push Ưu tiên vs Email Hàng loạt) vì phép tính xả cho thấy SMTP chậm gấp 10 lần Push (100 giây so với 10 giây) — gộp chung sẽ dính Head-of-Line Blocking. Thứ hai, dùng Transactional Outbox + khoá chống trùng <code>(event_id, user_id, channel)</code>, tiết lưu worker dưới trần nhà cung cấp, thử lại lỗi 5xx/429 bằng Exponential Backoff + Full Jitter (giảm đỉnh tải ~2,7× trong mô phỏng), bật cầu dao khi 503 kéo dài và chuyển tin chết vào DLQ."</li>
  <li><em>Câu đào sâu "vì sao" tiếp theo:</em> "Em có cam kết người dùng không bao giờ nhận trùng cùng một email hai lần không?" (Kiểm sự trung thực về bản chất at-least-once khi mạng đứt sau lúc nhà cung cấp đã nhận thư.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Khẳng định "dùng Kafka là gửi email chính xác một lần (exactly-once)" mà quên lời gọi SMTP bên ngoài nằm ngoài ranh giới giao dịch của Kafka.</li>
  </ul>
</li>
<li><strong>Mức 3+ năm kinh nghiệm — "Xử lý các ca biên khó nhất của LabFlow Đặt phòng: sinh viên bấm Confirm đúng phút 10:01 khi phiếu giữ hết hạn, bot ôm sạch phòng lúc 07:00, và hệ thống tăng quy mô gấp 20 lần."</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Ở biên phút 10:01, không bao giờ giao tính đúng đắn cho job quét nền — lệnh xác nhận chạy nguyên tử <code>UPDATE ... WHERE id=&#36;1 AND status='HOLD' AND expires_at &gt; now()</code> nên chỉ một trong hai bên thắng sạch, còn giao dịch <code>createHold</code> chạy trước câu dọn nội tuyến cho phòng đó (<code>UPDATE bookings SET status='EXPIRED' WHERE room_id=&#36;1 AND status='HOLD' AND expires_at &lt;= now()</code>) ngay trước <code>INSERT</code> để worker chạy trễ không gây từ chối oan 409 ở ràng buộc <code>EXCLUDE</code>. Chống bot ôm phòng bằng bộ ba: rate limiter ở cửa tạo hold, TTL giữ chỗ ngắn 10 phút, và trần tối đa 2 phiếu <code>HOLD</code>/tài khoản. Khi mở rộng 20×, tranh chấp phòng chỉ nằm trong từng cơ sở nên chia mảnh PostgreSQL rất sạch theo <code>campus_id</code>, giữ cache tìm phòng ở Redis, kèm standby bán đồng bộ và diễn tập khôi phục định kỳ."</li>
  <li><em>Câu đào sâu "vì sao" tiếp theo:</em> "Nếu một đơn cần giữ nguyên tử cả 1 phòng lẫn 3 bộ kit IoT nằm ở hai bảng khác nhau thì sao?" (Kiểm kỹ thuật sắp xếp thứ tự khoá cố định để tránh deadlock trong cùng một giao dịch.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Nhảy ngay sang giao thức cam kết hai pha phân tán (2PC) giữa các microservice trước khi chứng minh một nút PostgreSQL chính không chịu nổi 500 write/s.</li>
  </ul>
</li>
</ol>

<p>Bước tiếp theo, chuyển từ kiến trúc tổng thể xuống ranh giới lớp và mã sạch ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-4-object-design">Bài 4.4 (Thiết kế hướng đối tượng &amp; mức thấp)</a>, thực chiến trọn Chương 4 ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-5-lab">Lab 4</a>, đào sâu tính năng lực phần cứng kiểu SRE ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-3-nalsd">Bài 5.3 (NALSD)</a>, xem thiết kế cổng LLM ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-6-3-llm-app-design">Bài 6.3</a>, hoặc tự thi thử một buổi 45 phút có phiếu chấm ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-2-mock-design">Bài 11.2</a> cùng lộ trình <a href="/roadmap/system-design">/roadmap/system-design</a> và <a href="/roadmap/backend">/roadmap/backend</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy nguyên bản <code>node chay/pvbt-4-3-de-mau/01-rate-limiter-grill-sim.mjs</code> trước (<code>OK 6/6</code>). Sau đó sửa mốc burst thứ hai trong mảng <code>burstTimestamps</code> từ <code>60.5</code> sang <code>66.5</code> (cách <code>59.5s</code> đúng 7 giây để ở tốc độ nạp <code>10/60 ≈ 0,167 token/s</code> kịp nạp &gt; 1 token), đồng thời bỏ/cập nhật hai dòng <code>assert.equal(swAllowed, 11)</code> (→ <code>12</code>) và <code>assert.equal(tbAllowed, 10)</code> (→ <code>11</code>) trước khi chạy lại để quan sát <code>TokenBucketLimiter</code> tăng lên <code>11/20</code> và <code>SlidingWindowCounterLimiter</code> tăng lên <code>12/20</code>.</li>
<li>Chạy nguyên bản <code>.venv/bin/python chay/pvbt-4-3-de-mau/02-notification-burst-math.py</code> (<code>OK 6/6</code>). Sau đó hạ <code>provider_rate[2]</code> (trần SMTP Email) từ <code>500.0</code> xuống <code>200.0</code> msg/s và bỏ/cập nhật dòng <code>assert abs(drain_seconds[2] - 100.0) &lt; 1e-9</code> (→ <code>250.0</code>) rồi xem thời gian xả hàng đợi Email bị kéo giãn tới bao nhiêu giây so với Push (<code>10.00s</code>).</li>
<li>Chạy nguyên bản <code>node chay/pvbt-4-3-de-mau/03-labflow-booking-race-sim.mjs</code> (<code>OK 7/7</code>). Sau đó giảm <code>maxActiveHoldsPerUser</code> ở <code>hoardEngine</code> từ <code>2</code> xuống <code>1</code> và tăng <code>holdTtlMin</code> ở <code>engine</code> từ <code>10</code> lên <code>15</code> phút. Vì các thay đổi này cố tình làm đổi kết quả kịch bản 4 &amp; 5, hãy bỏ hoặc cập nhật các dòng assert cố định trước khi chạy lại — <code>assert.equal(lateConfirm.ok, false)</code> (→ <code>true</code>), <code>assert.equal(reclaimed.ok, true)</code> (→ <code>false</code>), <code>assert.equal(confirmed?.ok, true)</code> (bỏ), <code>assert.equal(hoardAllowed, 2)</code> (→ <code>1</code>) và <code>assert.equal(hoardBlocked429, 10)</code> (→ <code>11</code>) — để chương trình không văng <code>AssertionError</code> trước khi in và bạn thấy rõ <code>lateConfirm.ok</code> đổi sang <code>true</code> (<code>CONFIRMED</code>), <code>SV-99</code> nhận <code>SLOT_OVERLAP_CONFLICT</code>, còn <code>BOT-1</code> bị chặn ở trần 1 phiếu.</li>
<li>Mở bảng trắng ảo (Excalidraw hoặc giấy A4), bấm đồng hồ 45 phút, tự vẽ đủ 4 vùng cho bài <strong>LabFlow Đặt phòng</strong> vừa vẽ vừa nói thành tiếng. Sau đó sửa 5 con số ở hồ sơ thứ 4 trong <code>chay/pvbt-4-3-de-mau/04-whiteboard-grill-audit.py</code> theo đúng kết quả buổi thử và chạy để tìm ra trục yếu nhất cần vá.</li>
</ol>
<p><strong>Đạt khi:</strong> cả bốn chương trình nguyên bản trong <code>chay/pvbt-4-3-de-mau/</code> chạy xanh toàn bộ kiểm thử (<code>OK 6/6</code> và <code>OK 7/7</code>), bạn đã kiểm chứng được bước nhảy nạp token ở mốc <code>66.5s</code> trong Demo 1 và sự đổi chiều của <code>lateConfirm</code> khi tăng <code>holdTtlMin = 15</code> ở Demo 3 (sau khi bỏ/cập nhật các assert cố định trong kịch bản thử nghiệm), và đã có một bản vẽ 4 vùng kèm bảng tự chấm 5 trục từ Demo 4.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">4-Zone Whiteboard Blueprint (bố cục bảng trắng 4 vùng)</span><span class="v">Cách chia mặt bảng cố định (Trên-trái phạm vi/toán, Dưới-trái API/lược đồ, Giữa 6–9 hộp đánh số, Phải đào sâu/rủi ro) để bản vẽ 45 phút luôn dễ đọc.</span></div>
<div class="kv"><span class="k">Boundary Burst (cú đánh biên cửa sổ)</span><span class="v">Bắn sạch hạn mức sát cuối phút trước và sát đầu phút sau để đẩy gấp đôi lưu lượng qua thuật toán Fixed Window trong chưa đầy 1 giây.</span></div>
<div class="kv"><span class="k">Fail-Open vs Fail-Closed (mở khi lỗi vs đóng khi lỗi)</span><span class="v">Chính sách cho qua (ưu tiên khả dụng) hay chặn 429 (ưu tiên ngân sách/bảo mật) khi kho bộ đếm Redis mất kết nối.</span></div>
<div class="kv"><span class="k">Head-of-Line Blocking (tắc đầu hàng)</span><span class="v">Tin nhanh (Push/OTP) bị kẹt đứng phía sau tin chậm (Email SMTP hàng loạt) do nhét chung một hàng đợi duy nhất.</span></div>
<div class="kv"><span class="k">Exponential Backoff + Full Jitter (lùi luỹ thừa có nhiễu ngẫu nhiên)</span><span class="v">Tăng gấp đôi ngưỡng chờ thử lại kết hợp chọn ngẫu nhiên trong <code>[0, ngưỡng]</code> để hàng nghìn worker lỗi không dập cùng lúc vào nhà cung cấp đang hồi phục.</span></div>
<div class="kv"><span class="k">Exclusion Constraint — EXCLUDE USING gist (ràng buộc loại trừ)</span><span class="v">Ràng buộc ngay trong PostgreSQL tự động từ chối nguyên tử các khoảng thời gian (<code>tstzrange</code>) chồng lấn trên cùng phòng, triệt tiêu double-booking ở tầng lưu trữ.</span></div>
<div class="kv"><span class="k">Ghost Hold &amp; TTL Reclaimer (phiếu giữ ma &amp; bộ thu hồi hết hạn)</span><span class="v">Phiếu <code>HOLD</code> bị người dùng hoặc bot bỏ dở không xác nhận, được tự động giải phóng sau thời hạn TTL kết hợp kiểm <code>expires_at &gt; now()</code> nguyên tử khi xác nhận và dọn nội tuyến theo phòng trước khi chèn hold mới.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Chia sẵn mọi bảng trắng ảo thành <strong>bốn vùng cố định</strong> (Phạm vi/Toán, API/Lược đồ, Giữa 6–9 hộp đánh số mũi tên, Phải Đào sâu/Rủi ro) để giữ mạch rõ ràng trọn 45 phút.</li>
<li>Ở đề <strong>Rate Limiter</strong>, chứng minh lỗ hổng 2× của Fixed Window, dùng script Lua nguyên tử kèm giờ máy chủ Redis để xoá race condition đa pod, và chọn fail-open hay fail-closed tuỳ độ nhạy từng tuyến.</li>
<li>Ở đề <strong>Dịch vụ thông báo</strong>, dùng phép tính xả (Email 100 giây vs Push 10 giây) để biện minh cho việc tách hàng đợi theo kênh, chặn bão retry bằng Exponential Backoff + Full Jitter, trung thực về at-least-once + chống trùng, và gắn Chốt hộp cát cho môi trường non-prod.</li>
<li>Ở đề <strong>LabFlow Đặt phòng</strong>, khoá cứng bất biến không chồng lấn ngay trong PostgreSQL (<code>EXCLUDE USING gist</code>), cặp cùng <code>Idempotency-Key</code> cho retry, dùng cơ chế giữ chỗ 2 pha <code>HOLD</code> có TTL + xác nhận có điều kiện nguyên tử, và đặt trần phiếu giữ/tài khoản để chặn bot ôm phòng.</li>
<li>Đừng bao giờ coi hàng đợi hay khoá Redis đơn lẻ là lá chắn đúng đắn duy nhất — hãy đặt bất biến cứng trong CSDL chính, còn Redis và hàng đợi chỉ để tăng tốc và làm mượt tải.</li>
<li>Luyện nói to 6 câu hỏi xoáy hay gặp nhất và chấm lại bản vẽ của bạn trên 5 trục cho tới khi không còn điểm liệt <code>1/4</code> nào.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — SDE II Interview Prep</span><span class="lc-sub">Tài liệu chính thức của Amazon về cách chấm vòng thiết kế hệ thống: khả năng mở rộng, xử lý lỗi, bảo trì và đánh đổi kỹ thuật.</span></span>
</a>
<a class="link-card" href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Careers — SWE Onsite Prep</span><span class="lc-sub">Trang của Meta về buổi phỏng vấn kỹ sư phần mềm, có liên kết tới tài liệu hướng dẫn đầy đủ.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/non-abstract-design/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Non-Abstract Large System Design (NALSD)</span><span class="lc-sub">Chương sách chính thức miễn phí của Google SRE về cách gắn từng hộp kiến trúc với con số năng lực, nút thắt và kịch bản sự cố thật.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Tài liệu chính thức về kiểu khoảng thời gian (<code>tstzrange</code>), mở rộng <code>btree_gist</code> và ràng buộc <code>EXCLUDE USING gist</code> để chặn tuyệt đối đặt phòng trùng giờ.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">The System Design Primer (GitHub)</span><span class="lc-sub">Tài liệu mã nguồn mở tổng hợp số liệu độ trễ, cache, hàng đợi và các đánh đổi thiết kế kinh điển để luyện phỏng vấn.</span></span>
</a>
<a class="link-card" href="https://www.techinterviewhandbook.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🗺️</span>
  <span class="lc-body"><span class="lc-title">Tech Interview Handbook</span><span class="lc-sub">Cẩm nang luyện phỏng vấn có hệ thống về giao tiếp trong vòng System Design, quản lý thời gian và trình bày trên bảng trắng.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.4 — Object-oriented and low-level design rounds|||4.4 — Vòng thiết kế hướng đối tượng và thiết kế mức thấp",
      slug: "pvbt-4-4-object-design",
      type: "LESSON",
      isFreePreview: true,
      description: "Khung 45 phút cho vòng OOD/LLD: thiết kế lớp bãi đỗ xe, thang máy, thư viện (và LabFlow), nói nguyên lý SOLID bằng tình huống đổi yêu cầu, code khung nhanh có kiểm thử và xử lý đồng thời.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.4 · Object-Oriented &amp; Low-Level Design (OOD / LLD)</span>
<h2>Design clean, extensible classes and write a runnable skeleton in a 45-minute OOD / Low-Level Design round</h2>
<p class="lead">In <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-1-neu-da-hoc-sysd">Lesson 4.1</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-2-khung-45">Lesson 4.2</a>, and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-3-de-mau">Lesson 4.3</a>, you worked at <strong>High-Level Design (HLD)</strong> — boxes for servers, caches, queues, and databases. Many big-tech and regional loops (especially for New Grad and Mid-Level / SDE II roles at Amazon, Microsoft, Shopee, and Grab) also run a <strong>Low-Level Design (LLD) / Object-Oriented Design (OOD)</strong> round: open the hood of a single service, model clean classes and invariants, speak SOLID through requirement changes, and produce a working code skeleton inside 45 minutes.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<h3>1. How OOD / LLD differs from HLD and DSA — and the 5-step 45-minute frame</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">IT Interview Prep 4.5 — Java, OOP &amp; Spring Boot questions</a>, <a href="/courses/typescript/learn?lessonSlug=typescript-14-1-classes-access">TypeScript 14.1 — Classes &amp; access modifiers</a>, <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-5-2-dieu-kien">Legacy Code 5.2 — Replacing conditionals with polymorphism</a>, and <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-1-entity-vo">Software Architecture 7.1 — Entity and Value Object</a>: the four OOP pillars, basic class/interface syntax, refactoring <code>switch</code> chains, and entity vs value-object definitions. We do <strong>not</strong> repeat those fundamentals here; instead, this lesson teaches how to run a timed <strong>45-minute OOD / LLD interview</strong> from blank screen to verified code skeleton.</p></div>

<p><strong>Everyday analogy:</strong> High-Level Design (HLD) is <strong>city planning</strong> — deciding where power plants, highways, and water reservoirs go. A Coding/DSA round is <strong>solving a delivery route puzzle</strong> under tight latency limits. Object-Oriented / Low-Level Design (OOD / LLD) is <strong>the structural blueprint inside one house</strong> — deciding which walls are load-bearing and keeping water pipes separated from electrical conduits so remodeling the kitchen next year does not collapse the living room.</p>

<p>Candidates coming straight from Coding (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-3-7-thiet-ke-ctdl">Lesson 3.7</a>) or System Design (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-2-khung-45">Lesson 4.2</a>) often fail LLD for one simple reason: they apply the wrong grading rubric. Compare the three rounds side by side before writing a single class:</p>

<table>
<thead>
<tr><th>Dimension</th><th>Coding / DSA Round</th><th>OOD / Low-Level Design (LLD)</th><th>System Design (HLD)</th></tr>
</thead>
<tbody>
<tr><td><strong>Core question</strong></td><td>Can you pick the right algorithm &amp; data structure for optimal time/space?</td><td>Can you model a domain cleanly so next month's requirement change is painless?</td><td>Can you scale traffic, storage, and reliability across machines?</td></tr>
<tr><td><strong>Primary artifact</strong></td><td>1–2 working functions + edge-case tests</td><td>Core entities, interfaces/strategies, state invariants, and a clean runnable code skeleton</td><td>API contract, storage choices, distributed boxes, and bottleneck deep dive</td></tr>
<tr><td><strong>What earns strong signals</strong></td><td>Correctness, Big-O, clean edge handling</td><td>Clear separation of responsibilities, natural SOLID, composition over inheritance, testable invariants</td><td>Numbers with assumptions, trade-offs, failure handling across nodes</td></tr>
<tr><td><strong>Typical failure mode</strong></td><td>Off-by-one bug or brute force TLE</td><td>God class full of <code>if/else</code>, 15 empty getter/setter structs, or jumping straight to SQL tables</td><td>Buzzword salad with no numbers or deep dive</td></tr>
</tbody>
</table>

<p>A 45-minute OOD / LLD round needs its own clock (42 working minutes + 3 minutes for your questions at the end). Follow this 5-step sequence so you never spend 30 minutes drawing boxes and run out of time before writing code:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Min 0–6</span><span class="lz-t">Clarify Scope &amp; Rules</span><span class="lz-d">List actors, 3–4 core actions, and hard invariants. Explicitly drop UI, auth, and real DB unless asked.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Min 6–13</span><span class="lz-t">Entities &amp; States</span><span class="lz-d">Separate metadata from physical instances, pick enums/states, and check ownership (has-a vs is-a).</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Min 13–21</span><span class="lz-t">Interfaces &amp; Policies</span><span class="lz-d">Identify what changes often (pricing, dispatch, fines) and isolate it behind clean Strategy interfaces.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · Min 21–37</span><span class="lz-t">Runnable Code Skeleton</span><span class="lz-d">Write enums/interfaces first, then implement 1–2 core flows with injected clock/dependencies and assertions.</span></div>
<div class="lz-step"><span class="lz-k">Step 5 · Min 37–42</span><span class="lz-t">Pivots &amp; Concurrency</span><span class="lz-d">Handle the interviewer's requirement twist (new vehicle/rule, multi-threaded race, or multi-node persistence).</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Designing an Anemic Domain Model or jumping straight to SQL tables.</strong> Many backend learners open an LLD round by saying "Let's create a <code>spots</code> table with columns..." or typing 12 empty classes that only hold fields and getters/setters while one giant <code>Manager</code> class runs every <code>if/else</code>. In an OOD round, databases are persistence details you push behind a repository interface. Put state-transition rules and invariants <em>inside</em> the owning object (for example, <code>ParkingSpot.assign()</code> refuses to overwrite an occupied spot; <code>ParkingTicket.close()</code> refuses double-closing).</p></div>

<h3>2. Classic problem 1 — Parking Lot: separating inventory, allocation, and pricing</h3>
<p><strong>Everyday analogy:</strong> think of a modern shopping-mall garage. Three distinct jobs happen without tangling together: each floor's sensors track which bays are free (<strong>Inventory</strong>), an attendant or routing board decides which bay fits an incoming vehicle (<strong>Allocation Policy</strong>), and the exit booth computes the fee (<strong>Pricing Policy</strong>). If management announces "EV cars get their first hour free starting Friday," engineers swap the pricing policy at the exit booth without tearing up the concrete floors.</p>

<p>Start Step 1 (Min 0–6) by asking 4 crisp clarifying questions:</p>
<ul>
<li><strong>Vehicle &amp; spot types:</strong> Do we support motorcycles, regular cars, EVs, and trucks? Can a smaller vehicle park in a larger spot if its preferred size is full (e.g., motorcycle into compact), while larger vehicles strictly cannot fit smaller spots?</li>
<li><strong>Multi-floor &amp; gates:</strong> Multiple floors, yes; do we model multiple concurrent entry/exit gates right now or start single-threaded and discuss locking in Step 5?</li>
<li><strong>Pricing model:</strong> Flat hourly rate rounded up (<code>hours = max(1, ⌈elapsed / 60 min⌉)</code>), integer currency units (VND or cents — never binary floating point for money), and extensible for promotions?</li>
<li><strong>Hard invariants:</strong> One spot holds at most one vehicle; the same license plate cannot hold two active tickets simultaneously; a ticket can only be paid/closed once.</li>
</ul>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Facade / Coordinator</span><span class="lz-v"><code>ParkingLot</code> — acts as a <strong>Facade</strong> (a front-door wrapper that provides one simple entry point while hiding multiple underlying classes): exposes <code>park(plate, type)</code> and <code>exit(ticketId)</code>, enforces active-plate uniqueness, and coordinates strategies without hard-coding allocation or pricing math.</span></div>
<div class="lz-layer"><span class="lz-k">Pluggable Policies</span><span class="lz-v"><code>SpotAllocationStrategy</code> (e.g., <code>NearestPreferredSpotStrategy</code>) and <code>PricingStrategy</code> (e.g., <code>HourlyPricingStrategy</code>, <code>EvFirstHourFreePricingStrategy</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Domain Entities</span><span class="lz-v"><code>ParkingFloor</code> (floor inventory), <code>ParkingSpot</code> (owns <code>assign()</code> / <code>release()</code> invariant), and <code>ParkingTicket</code> (owns <code>ACTIVE → PAID</code> transition).</span></div>
<div class="lz-layer"><span class="lz-k">Injected Abstractions</span><span class="lz-v"><code>clock()</code> (testable deterministic time) and optional <code>SpotRepository</code> when moving from in-memory to PostgreSQL.</span></div>
</div>

<div class="note-ct"><strong>Sample connection to notes.example:</strong> in the sample LLM gateway, model routing is stored as a task-to-model table controlled by environment variables rather than hard-coded inside each feature module. That is the exact same Strategy / Policy separation you are pitching in a Parking Lot interview — changing routing or pricing rules without touching core orchestration code.</div>

<p><strong>Step-by-step live run (Node.js 22+):</strong> run <code>node chay/pvbt-4-4-object-design/01-parking-lot-lld.mjs</code> to see the full Parking Lot skeleton, 8 functional and edge-case assertions (including hot-swapping <code>PricingStrategy</code> at runtime and composing a Decorator strategy purely through its interface without modifying <code>ParkingLot</code>), and a 10,000-cycle micro-benchmark:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-parking-lot-lld.mjs</span>
<span class="tok-comment">// Low-level design (OOD) demo: Multi-floor Parking Lot with pluggable</span>
<span class="tok-comment">// SpotAllocationStrategy and PricingStrategy (SOLID: Single Responsibility,</span>
<span class="tok-comment">// Open/Closed, Dependency Inversion — analyzed in Section 5).</span>
<span class="tok-comment">// Usage: node chay/pvbt-4-4-object-design/01-parking-lot-lld.mjs</span>

import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

const VehicleType = Object.freeze({
  MOTORCYCLE: 'MOTORCYCLE',
  CAR: 'CAR',
  EV_CAR: 'EV_CAR',
  TRUCK: 'TRUCK',
});

const SpotType = Object.freeze({
  MOTORCYCLE: 'MOTORCYCLE',
  COMPACT: 'COMPACT',
  EV: 'EV',
  LARGE: 'LARGE',
});

<span class="tok-comment">// Compatible spot sizes in preference order for each vehicle type</span>
const COMPATIBLE_SPOTS = Object.freeze({
  [VehicleType.MOTORCYCLE]: [SpotType.MOTORCYCLE, SpotType.COMPACT, SpotType.LARGE],
  [VehicleType.CAR]: [SpotType.COMPACT, SpotType.LARGE],
  [VehicleType.EV_CAR]: [SpotType.EV, SpotType.COMPACT, SpotType.LARGE],
  [VehicleType.TRUCK]: [SpotType.LARGE],
});

class ParkingSpot {
  constructor(id, floorNumber, spotType) {
    this.id = id;
    this.floorNumber = floorNumber;
    this.spotType = spotType;
    this.occupiedByPlate = null;
  }

  isFree() {
    return this.occupiedByPlate === null;
  }

  assign(plate) {
    if (!this.isFree()) {
      throw new Error('Spot ' + this.id + ' is already occupied by ' + this.occupiedByPlate);
    }
    this.occupiedByPlate = plate;
  }

  release() {
    if (this.isFree()) {
      throw new Error('Spot ' + this.id + ' is already free');
    }
    const prev = this.occupiedByPlate;
    this.occupiedByPlate = null;
    return prev;
  }
}

class ParkingFloor {
  constructor(floorNumber, spots) {
    this.floorNumber = floorNumber;
    this.spots = spots;
  }

  findFreeSpotByType(spotType) {
    return this.spots.find((s) =&gt; s.spotType === spotType &amp;&amp; s.isFree()) ?? null;
  }
}

class ParkingTicket {
  constructor(ticketId, plate, vehicleType, spot, entryTimeMs) {
    this.ticketId = ticketId;
    this.plate = plate;
    this.vehicleType = vehicleType;
    this.spot = spot;
    this.entryTimeMs = entryTimeMs;
    this.exitTimeMs = null;
    this.feeVnd = null;
    this.status = 'ACTIVE';
  }

  close(exitTimeMs, feeVnd) {
    if (this.status !== 'ACTIVE') {
      throw new Error('Ticket ' + this.ticketId + ' is already closed');
    }
    if (exitTimeMs &lt; this.entryTimeMs) {
      throw new Error('Exit time cannot precede entry time');
    }
    this.exitTimeMs = exitTimeMs;
    this.feeVnd = feeVnd;
    this.status = 'PAID';
  }
}

<span class="tok-comment">// Strategy 1: Allocation policy (swappable without editing ParkingLot)</span>
class NearestPreferredSpotStrategy {
  allocate(floors, vehicleType) {
    const allowed = COMPATIBLE_SPOTS[vehicleType];
    if (!allowed) throw new Error('Unsupported vehicle type: ' + vehicleType);
    for (const spotType of allowed) {
      for (const floor of floors) {
        const spot = floor.findFreeSpotByType(spotType);
        if (spot) return spot;
      }
    }
    return null;
  }
}

<span class="tok-comment">// Strategy 2: Pricing policies (integer VND, ceiling hours)</span>
class HourlyPricingStrategy {
  constructor(hourlyRateByVehicle) {
    this.hourlyRateByVehicle = hourlyRateByVehicle;
  }

  calculateFeeVnd(ticket, exitTimeMs) {
    const elapsedMs = Math.max(0, exitTimeMs - ticket.entryTimeMs);
    const billableHours = Math.max(1, Math.ceil(elapsedMs / 3_600_000));
    const rate = this.hourlyRateByVehicle[ticket.vehicleType];
    if (rate === undefined) throw new Error('No rate for ' + ticket.vehicleType);
    return billableHours * rate;
  }
}

<span class="tok-comment">// Decorator-style Strategy: delegates purely via calculateFeeVnd() so it</span>
<span class="tok-comment">// composes cleanly over any other PricingStrategy without reading internals</span>
class EvFirstHourFreePricingStrategy {
  constructor(baseStrategy) {
    this.baseStrategy = baseStrategy;
  }

  calculateFeeVnd(ticket, exitTimeMs) {
    if (ticket.vehicleType !== VehicleType.EV_CAR) {
      return this.baseStrategy.calculateFeeVnd(ticket, exitTimeMs);
    }
    const elapsedMs = Math.max(0, exitTimeMs - ticket.entryTimeMs);
    if (elapsedMs &lt;= 3_600_000) return 0;
    const shiftedTicket = {
      ...ticket,
      entryTimeMs: ticket.entryTimeMs + 3_600_000,
    };
    return this.baseStrategy.calculateFeeVnd(shiftedTicket, exitTimeMs);
  }
}

<span class="tok-comment">// Facade / Coordinator (single entry point) with injected clock for deterministic tests</span>
class ParkingLot {
  constructor({ floors, allocationStrategy, pricingStrategy, clock = () =&gt; Date.now() }) {
    this.floors = floors;
    this.allocationStrategy = allocationStrategy;
    this.pricingStrategy = pricingStrategy;
    this.clock = clock;
    this.activeTickets = new Map();
    this.activePlates = new Set();
    this.seq = 0;
  }

  setPricingStrategy(newStrategy) {
    this.pricingStrategy = newStrategy;
  }

  park(plate, vehicleType) {
    if (!plate || typeof plate !== 'string') throw new Error('Invalid license plate');
    if (this.activePlates.has(plate)) {
      throw new Error('Duplicate entry: vehicle ' + plate + ' is already inside');
    }
    const spot = this.allocationStrategy.allocate(this.floors, vehicleType);
    if (!spot) {
      throw new Error('Parking full for vehicle type ' + vehicleType);
    }
    spot.assign(plate);
    this.seq += 1;
    const ticketId = 'TK-' + String(this.seq).padStart(5, '0');
    const ticket = new ParkingTicket(ticketId, plate, vehicleType, spot, this.clock());
    this.activeTickets.set(ticketId, ticket);
    this.activePlates.add(plate);
    return ticket;
  }

  exit(ticketId) {
    const ticket = this.activeTickets.get(ticketId);
    if (!ticket) {
      throw new Error('Ticket not found or already exited: ' + ticketId);
    }
    const now = this.clock();
    const feeVnd = this.pricingStrategy.calculateFeeVnd(ticket, now);
    ticket.close(now, feeVnd);
    ticket.spot.release();
    this.activeTickets.delete(ticketId);
    this.activePlates.delete(ticket.plate);
    return { ticketId: ticket.ticketId, plate: ticket.plate, spotId: ticket.spot.id, feeVnd };
  }
}</code></pre>
<div class="out">=== DEMO 01: PARKING LOT OOD/LLD ===
Exited truck ticket: TK-00004 | spot: F1-L1 | fee: 120000 VND
Exited EV (new strategy): TK-00001 | spot: F1-E1 | fee: 40000 VND
Reused EV spot after exit: F1-E1 for plate 59A-10002
Exited EV (&lt;=1h free / 1h30m over 1.5x wrapper): 0 VND / 30000 VND
OK 8/8 functional &amp; edge tests passed
Benchmark (10,000 park+exit cycles, 200 spots): 9.15 ms (single run on author machine)</div>
<p><em>Measurement note:</em> measured on the author machine (macOS arm64, Node.js v26.8.1), single run — your machine will produce a different millisecond number. Notice the architectural payoff: swapping in <code>EvFirstHourFreePricingStrategy</code> dropped the EV fee from <code>60,000 VND</code> (3 hours × 20,000) to <code>40,000 VND</code> (2 billable hours) with <strong>zero lines changed</strong> inside <code>ParkingLot</code>, <code>ParkingFloor</code>, or <code>ParkingSpot</code>.</p>

<h3>3. Classic problem 2 — Elevator System: state machine, LOOK/SCAN dispatch, and avoiding starvation</h3>
<p><strong>Everyday analogy:</strong> an elevator does <strong>not</strong> serve requests strictly in first-come-first-served (FIFO) order. If someone on floor 2 and someone on floor 20 press buttons alternately, a FIFO elevator would bounce between floors 2 and 20 all day like a ping-pong ball. Real elevators behave like <strong>a mail carrier walking down a street</strong> (the <strong>LOOK / SCAN</strong> algorithm): while moving up, pick up everyone going up along the way before reversing direction to serve downward stops.</p>

<p>In an OOD interview, the Elevator System tests whether you can model <strong>state machines</strong> cleanly and separate <strong>car movement</strong> from <strong>fleet dispatch</strong>:</p>
<ul>
<li><strong>Two kinds of requests:</strong> a <em>Hall Request</em> (external button: floor + desired direction <code>UP</code>/<code>DOWN</code>) goes to <code>ElevatorController</code> to pick the best car; a <em>Cabin Request</em> (internal button: destination floor only) goes directly to that car's stop sets.</li>
<li><strong>Car state &amp; stop sets:</strong> each <code>ElevatorCar</code> holds <code>current_floor</code>, <code>direction</code> (<code>UP</code>, <code>DOWN</code>, <code>IDLE</code>), <code>status</code> (<code>OPERATIONAL</code>, <code>MAINTENANCE</code>), plus two stop sets: <code>up_stops</code> and <code>down_stops</code>.</li>
<li><strong>Swappable dispatcher:</strong> <code>DispatchStrategy</code> (an abstract base class / interface) scores every operational car. In our LOOK/SCAN scorer, a car that is <code>IDLE</code> or already moving in the same direction toward the caller gets cost <code>|car_floor − req_floor| + 2 × pending_stops</code>; a car moving away pays an extra full-building sweep penalty <code>(max_floor − min_floor)</code>.</li>
</ul>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">HallRequest arrives (floor, direction)</div><div class="lz-nsub">External passenger presses UP or DOWN on a hallway panel.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">ElevatorController delegates to DispatchStrategy</div><div class="lz-nsub">Filters out <code>MAINTENANCE</code> cars and scores remaining cars by direction alignment, distance, and stop load.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Selected ElevatorCar inserts stop</div><div class="lz-nsub">Routes target floor into <code>up_stops</code> or <code>down_stops</code>; transitions <code>IDLE → UP/DOWN</code> if previously idle.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tick loop advances state machine</div><div class="lz-nsub">Car moves 1 floor per tick, opens door on matching stops, reverses only when current direction's stops empty, and returns to <code>IDLE</code> when both sets are empty.</div></div></div>
</div>

<p><strong>Step-by-step live run (Python 3.11+):</strong> run <code>.venv/bin/python chay/pvbt-4-4-object-design/02-elevator-system-lld.py</code>. It verifies 5 unit &amp; edge tests (maintenance car skipped, same-floor 0-tick wait, out-of-range floor rejected, clean direction reversal, all-maintenance failure) and simulates 200 synthetic hall calls (<code>random.seed(42)</code>) across 3 cars and 20 floors comparing <code>NaiveFifoDispatcher</code> vs <code>LookScanDispatcher</code>:</p>

<pre><code class="language-python"><span class="tok-comment"># 02-elevator-system-lld.py (core OOD classes &amp; DispatchStrategy)</span>
<span class="tok-comment"># Full script runs 5 unit tests + 200 synthetic hall calls (seed=42).</span>

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from enum import Enum

class Direction(Enum):
    UP = 1
    DOWN = -1
    IDLE = 0

class ElevatorStatus(Enum):
    OPERATIONAL = "OPERATIONAL"
    MAINTENANCE = "MAINTENANCE"

@dataclass(frozen=True)
class HallRequest:
    request_id: int
    floor: int
    direction: Direction
    created_tick: int

@dataclass
class ElevatorCar:
    car_id: str
    min_floor: int
    max_floor: int
    current_floor: int = 1
    direction: Direction = Direction.IDLE
    status: ElevatorStatus = ElevatorStatus.OPERATIONAL
    up_stops: set[int] = field(default_factory=set)
    down_stops: set[int] = field(default_factory=set)
    total_floors_moved: int = 0

    def is_available(self) -&gt; bool:
        return self.status == ElevatorStatus.OPERATIONAL

    def add_stop_scan(self, target_floor: int) -&gt; None:
        if not (self.min_floor &lt;= target_floor &lt;= self.max_floor):
            raise ValueError(f"Floor {target_floor} out of range")
        if target_floor == self.current_floor:
            return
        if target_floor &gt; self.current_floor:
            self.up_stops.add(target_floor)
        else:
            self.down_stops.add(target_floor)
        if self.direction == Direction.IDLE:
            self.direction = Direction.UP if target_floor &gt; self.current_floor else Direction.DOWN

class DispatchStrategy(ABC):
    @abstractmethod
    def select_car(self, cars: list[ElevatorCar], req: HallRequest) -&gt; ElevatorCar:
        ...

class LookScanDispatcher(DispatchStrategy):
    def select_car(self, cars: list[ElevatorCar], req: HallRequest) -&gt; ElevatorCar:
        available = [c for c in cars if c.is_available()]
        if not available:
            raise RuntimeError("No operational elevator available")

        def cost(car: ElevatorCar) -&gt; int:
            dist = abs(car.current_floor - req.floor)
            load_penalty = 2 * (len(car.up_stops) + len(car.down_stops))
            if car.direction == Direction.IDLE:
                return dist + load_penalty
            same_dir = car.direction == req.direction
            on_the_way = (
                (car.direction == Direction.UP and req.floor &gt;= car.current_floor)
                or (car.direction == Direction.DOWN and req.floor &lt;= car.current_floor)
            )
            if same_dir and on_the_way:
                return dist + load_penalty
            span = car.max_floor - car.min_floor
            return span + dist + load_penalty

        return min(available, key=cost)</code></pre>
<div class="out">=== DEMO 02: ELEVATOR SYSTEM OOD/LLD (3 cars, 20 floors, 200 synthetic calls, seed=42) ===
OK 5/5 unit &amp; edge tests passed
Naive FIFO  | total_floors=1270 | avg_wait=75.82 ticks | max_wait=346 ticks
LOOK/SCAN   | total_floors= 346 | avg_wait=10.78 ticks | max_wait= 37 ticks
Floor travel reduction: 924 floors (72.8% fewer floors)
Visual comparison (total floors moved):
  Naive FIFO [########################] 1270
  LOOK/SCAN  [#######.................] 346
Simulation runtime: 1.33 ms (single run on author machine, Python 3.14)</div>
<p><em>Measurement note:</em> measured on the author machine (macOS arm64, Python 3.14.6), single run on 200 synthetic requests (<code>seed=42</code>). Switching only the strategy class cut total floor travel from <code>1,270</code> down to <code>346</code> floors (72.8% fewer floors) and cut average passenger wait from <code>75.82</code> ticks to <code>10.78</code> ticks without touching the controller's public API.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Deep inheritance trees and starvation in Elevator OOD.</strong> Two mistakes sink candidates fast: (1) building a rigid hierarchy like <code>FastFreightElevator extends FreightElevator extends PassengerElevator</code> — when requirements ask for a "VIP express car that also carries heavy loads," single inheritance explodes. Use <strong>composition</strong> instead: give <code>ElevatorCar</code> a <code>capabilities</code> value object (<code>maxWeightKg</code>, <code>allowedFloors</code>, <code>requiresBadge</code>) and let <code>DispatchStrategy</code> filter by capabilities. (2) Forgetting <strong>starvation</strong>: if calls keep arriving between floors 10 and 15, could floor 1 wait forever? Explain how LOOK/SCAN bounds starvation because each sweep finishes at the extreme stop in its current direction before reversing, and mention adding an aging weight (bonus priority for requests waiting longer than a threshold) for high-rise buildings.</p></div>

<h3>4. Classic problem 3 — Library System (and LabFlow Equipment Lending): separating Catalog Item from Physical Copy</h3>
<p><strong>Everyday analogy:</strong> a <strong>Book (Catalog Title)</strong> is like <strong>an item printed on a restaurant menu</strong> ("Rare Beef Pho"), while a <strong>BookItem (Physical Copy)</strong> is like <strong>each individual bowl served to a table</strong> (with its own barcode, shelf location, and live state: <code>AVAILABLE</code>, <code>LOANED</code>, <code>RESERVED</code>, or <code>DAMAGED</code>). If you merge both into a single <code>Book</code> class, you cannot lend two copies of the same title to two students, nor can you mark one dropped copy <code>DAMAGED</code> without locking out the remaining healthy copies.</p>

<p>Notice how this classic interview problem maps <strong>1-to-1</strong> onto your own capstone project (<strong>LabFlow</strong> — lending lab equipment like oscilloscopes or Raspberry Pi kits):</p>

<table>
<thead>
<tr><th>Library Management OOD</th><th>LabFlow Equipment Lending Equivalent</th><th>Core Responsibility &amp; Invariant</th></tr>
</thead>
<tbody>
<tr><td><code>Book</code> (ISBN, title, author)</td><td><code>EquipmentModel</code> (SKU, name, specs)</td><td>Immutable catalog metadata shared across all physical units.</td></tr>
<tr><td><code>BookItem</code> (barcode, shelf, status)</td><td><code>EquipmentUnit</code> (serial/barcode, cabinet, status)</td><td>Individual physical instance; owns <code>AVAILABLE / LOANED / RESERVED / DAMAGED</code> state.</td></tr>
<tr><td><code>Member</code> (memberId, maxActiveLoans)</td><td><code>StudentAccount</code> (studentId, activeBorrowLimit)</td><td>Enforces maximum concurrent active loans (e.g., max 2–3 items).</td></tr>
<tr><td><code>Loan</code> (loanId, barcode, dueDay, fine)</td><td><code>BorrowRecord</code> (recordId, unitBarcode, dueAt)</td><td>Records exact borrowing lifecycle and late-return fee.</td></tr>
<tr><td><code>ReservationQueue</code> (keyed by <strong>ISBN</strong>)</td><td><code>WaitlistQueue</code> (keyed by <strong>EquipmentModel</strong>)</td><td>FIFO queue per catalog item — NOT per barcode — so the <em>first returned copy</em> satisfies the next waiting user.</td></tr>
<tr><td><code>FinePolicy</code> (Strategy)</td><td><code>LatePenaltyPolicy</code> (Strategy)</td><td>Pluggable penalty math (daily linear, grace period, capped fine).</td></tr>
</tbody>
</table>

<p><strong>Step-by-step live run (Node.js 22+):</strong> run <code>node chay/pvbt-4-4-object-design/03-library-lld.mjs</code> to see how separating <code>Book</code> from <code>BookItem</code> cleanly handles concurrent borrows of the same ISBN, automatic hold-on-return for a queued reservation (blocking hijack attempts), damaged-copy quarantine, and member quota enforcement:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-library-lld.mjs (core domain &amp; LibraryService excerpt)</span>
<span class="tok-comment">// Full script runs 7 invariant &amp; edge-case tests via node:assert/strict.</span>

const CopyStatus = Object.freeze({
  AVAILABLE: 'AVAILABLE',
  LOANED: 'LOANED',
  RESERVED: 'RESERVED',
  DAMAGED: 'DAMAGED',
});

class Book {
  constructor(isbn, title, author) {
    this.isbn = isbn;
    this.title = title;
    this.author = author;
  }
}

class BookItem {
  constructor(barcode, isbn, shelfCode) {
    this.barcode = barcode;
    this.isbn = isbn;
    this.shelfCode = shelfCode;
    this.status = CopyStatus.AVAILABLE;
    this.reservedForMemberId = null;
  }
}

class DailyLinearFinePolicy {
  constructor(vndPerLateDay) {
    this.vndPerLateDay = vndPerLateDay;
  }
  calculateFineVnd(dueDay, returnedDay) {
    const lateDays = Math.max(0, returnedDay - dueDay);
    return lateDays * this.vndPerLateDay;
  }
}

<span class="tok-comment">// Key transition inside LibraryService.returnCopy(barcode, currentDay, isDamaged):</span>
<span class="tok-comment">// 1. Compute fine via injected FinePolicy and close active loan.</span>
<span class="tok-comment">// 2. If damaged -&gt; mark DAMAGED so it is never lent out again.</span>
<span class="tok-comment">// 3. Else if reservationQueues.get(copy.isbn) has a waiting member -&gt;</span>
<span class="tok-comment">//    transition directly to RESERVED + reservedForMemberId (preventing hijack!).</span>
<span class="tok-comment">// 4. Otherwise -&gt; transition to AVAILABLE.</span></code></pre>
<div class="out">=== DEMO 03: LIBRARY / LABFLOW EQUIPMENT OOD/LLD ===
Return BC-001 (3 days late): fine = 15000 VND | nextStatus = RESERVED | heldFor = SV-03
Return BC-002 (damaged):     fine = 0 VND | nextStatus = DAMAGED
Notifications emitted: HOLD BC-001 (ISBN ISBN-DDIA) for SV-03
OK 7/7 invariant &amp; edge tests passed</div>

<h3>5. Speaking SOLID in an interview — prove it with requirement twists, not textbook definitions</h3>
<p><strong>Everyday analogy:</strong> if a structural engineer asks whether your bridge can carry heavier trucks and you recite "Newton's second law is F = ma," nobody trusts your bridge. Instead, you point to the deck joints and say: "Because the deck beams are decoupled from the piers, we can upgrade the beams without rebuilding the foundation." SOLID works the exact same way in interviews: <strong>never recite acronyms unprompted</strong> — show how your design absorbs a concrete requirement twist cleanly, then name the principle in one short sentence.</p>

<table>
<thead>
<tr><th>SOLID Principle</th><th>Live Interview Twist</th><th>Broken Design (Anti-pattern)</th><th>Clean OOD Fix + 15-Second Spoken Explanation</th></tr>
</thead>
<tbody>
<tr><td><strong>S — Single Responsibility</strong></td><td>"Marketing changed parking fees for weekends."</td><td><code>ParkingLot</code> tracks spots, parses timestamps, computes discounts, and prints receipts in one 400-line class.</td><td>Move fee math into <code>PricingStrategy</code>. <em>"I keep spot inventory in <code>ParkingFloor</code> and pricing in <code>PricingStrategy</code> so fee changes never risk breaking spot availability."</em></td></tr>
<tr><td><strong>O — Open / Closed</strong></td><td>"Add electric scooters and surge pricing next quarter."</td><td>Adding <code>else if (type === 'SCOOTER')</code> branches across 5 methods inside <code>ParkingLot</code>.</td><td>Add a new <code>PricingStrategy</code> class and compatibility entry. <em>"The coordinator is closed for edits on new pricing rules — we extend behavior by plugging in a new strategy class."</em></td></tr>
<tr><td><strong>L — Liskov Substitution</strong></td><td>"VIPs park for free; add <code>FreeSpot extends ParkingSpot</code>."</td><td><code>FreeSpot</code> overrides <code>calculateFee()</code> and throws <code>UnsupportedOperationException</code>, crashing callers iterating over all spots.</td><td>Keep <code>ParkingSpot</code> pure inventory and handle zero-fee via <code>PricingStrategy</code> (or split capabilities). <em>"Every subtype must honor the base contract without surprise exceptions."</em></td></tr>
<tr><td><strong>I — Interface Segregation</strong></td><td>"Only EV spots have chargers and payment kiosks."</td><td>One fat <code>SpotDevice</code> interface with <code>assign()</code>, <code>startCharging()</code>, <code>printReceipt()</code> forces motorcycle bays to implement dummy no-op methods.</td><td>Split into small interfaces: <code>Parkable</code>, <code>EvChargeable</code>, <code>ReceiptPrintable</code>. <em>"Classes only depend on the methods they actually support."</em></td></tr>
<tr><td><strong>D — Dependency Inversion</strong></td><td>"How do you unit-test late fines and notifications in 30 seconds?"</td><td><code>LibraryService</code> instantiates <code>new SendGridMailer()</code> and calls <code>Date.now()</code> directly inside <code>returnCopy()</code>.</td><td>Inject <code>clock</code>, <code>FinePolicy</code>, and <code>NotificationSender</code> interfaces via constructor. <em>"High-level rules depend on abstractions, so tests pass a fake clock and in-memory notifier with zero network."</em></td></tr>
</tbody>
</table>

<div class="note-ct"><strong>Sample incident from notes.example (02/05/2026) — a good example of the DIP in practice:</strong> during local dev/test runs, tests accidentally talked to live Cloudflare R2 production credentials (leaving 64 test files on the production bucket) and sent real report emails to fake addresses. The permanent fix was placing storage and email behind an interface so non-production environments automatically wire a local <strong>sandbox adapter</strong>. Mentioning that 20-second real lesson when explaining Dependency Inversion immediately signals production maturity.</div>

<h3>6. Writing a runnable code skeleton in 15–20 minutes — plus concurrency and attacker angles</h3>
<p>The #1 reason well-prepared candidates fail LLD is running out of time while typing boilerplate (constructors, trivial getters, empty subclasses) and ending minute 42 with zero working business logic. Follow this 18-minute coding rhythm:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Min 0–3</span><span class="lz-t">Enums &amp; Interfaces First</span><span class="lz-d">Declare states, domain errors, and 1–2 Strategy interfaces so the interviewer sees the full architecture immediately.</span></div>
<div class="lz-step"><span class="lz-k">Min 3–10</span><span class="lz-t">1 Core Flow + Invariants</span><span class="lz-d">Implement the heart (<code>park/exit</code> or <code>borrow/return</code>) with guard checks. Leave secondary branches as <code>// TODO: strategy</code>.</span></div>
<div class="lz-step"><span class="lz-k">Min 10–14</span><span class="lz-t">Inject Clock &amp; Policies</span><span class="lz-d">Pass <code>clock</code> and strategy objects via constructor so you can simulate 2 hours or 3 late days instantly.</span></div>
<div class="lz-step"><span class="lz-k">Min 14–18</span><span class="lz-t">3–4 Assertions + Concurrency</span><span class="lz-d">Write 3–4 edge tests (happy path, full/limit, duplicate call) and call out exact locking points.</span></div>
</div>

<p>Here is what your first 3 minutes look like in TypeScript (interface-first skeleton — shown for syntax reference; executable JavaScript and Python versions are verified in Demos 01–04 above):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Interface-first 3-minute TypeScript skeleton (illustrative — not executed here;</span>
<span class="tok-comment">// equivalent runnable logic is verified in Demos 01 and 03 above).</span>
type CopyStatus = 'AVAILABLE' | 'LOANED' | 'RESERVED' | 'DAMAGED';

interface FinePolicy {
  calculateFineVnd(dueDay: number, returnedDay: number): number;
}

interface NotificationSender {
  sendHoldReady(memberId: string, barcode: string, isbn: string): void;
}

interface InventoryRepository {
  findCopyByBarcode(barcode: string): BookItem | null;
  saveCopy(item: BookItem): void;
}

<span class="tok-comment">// Interviewer immediately sees clean boundaries (SRP, OCP, ISP, DIP) before you write a single loop!</span></code></pre>

<p><strong>Attacker &amp; concurrency angle — TOCTOU double-booking and state tampering:</strong> in any low-level inventory system (parking spots, library copies, LabFlow oscilloscopes), an attacker — or simply a user double-clicking on slow Wi-Fi — can fire two simultaneous requests for the last available copy. If your class checks <code>if (status === 'AVAILABLE')</code> and then updates <code>status = 'LOANED'</code> without synchronization (a <strong>TOCTOU — Time-of-Check to Time-of-Use</strong> window), both callers succeed and corrupt the invariant! The same bug happens in sample production workflows: on <strong>notes.example (11–12/03/2026)</strong>, concurrent desktop release triggers raced past an unlocked check and built two overlapping artifacts for the same version (and on <strong>23/01 &amp; 26/01/2026</strong>, racing deploy pipelines left DB schema and containers out of sync). Attackers also probe negative durations, replayed <code>exit(ticketId)</code> calls, and forged timestamps — which is why <code>ParkingTicket.close()</code> rejects <code>exitTimeMs &lt; entryTimeMs</code> and closed tickets, and why time always comes from the server's injected <code>clock</code>, never from client input.</p>

<p><strong>How to score your own 45-minute mock (simple weighted average):</strong> before jumping to code, check the math behind our 6-axis readiness rubric. Suppose a mock earns scores <code>s<sub>1</sub>…s<sub>6</sub></code> on a 1–4 scale with weights <code>w = [0.12, 0.24, 0.20, 0.20, 0.14, 0.10]</code> (synthetic teaching weights summing to 1.0, not an official company formula). The weighted score is <code>S = Σ w<sub>i</sub> · s<sub>i</sub></code>. Working by hand for a balanced New Grad mock <code>[3.0, 3.0, 3.0, 2.5, 2.5, 3.0]</code>: <code>0.12×3.0 + 0.24×3.0 + 0.20×3.0 + 0.20×2.5 + 0.14×2.5 + 0.10×3.0 = 0.36 + 0.72 + 0.60 + 0.50 + 0.35 + 0.30 = 2.83 / 4.00</code>.</p>

<p><strong>Step-by-step live run (Python 3.11+ with <code>threading</code> and <code>numpy</code>):</strong> run <code>.venv/bin/python chay/pvbt-4-4-object-design/04-lld-concurrency-and-rubric.py</code> to reproduce a live 20-thread TOCTOU double-booking bug, fix it with <code>threading.Lock</code>, and verify the exact <code>2.83</code> hand calculation in <code>numpy</code>:</p>

<pre><code class="language-python"><span class="tok-comment"># 04-lld-concurrency-and-rubric.py (core race demo + numpy rubric scorer)</span>
<span class="tok-comment"># Usage: .venv/bin/python chay/pvbt-4-4-object-design/04-lld-concurrency-and-rubric.py</span>

import threading
import time
import numpy as np

class UnsafeInventory:
    def __init__(self) -&gt; None:
        self.status = "AVAILABLE"
        self.owner: str | None = None

    def try_reserve(self, user_id: str) -&gt; bool:
        if self.status != "AVAILABLE":
            return False
        time.sleep(0.002)  <span class="tok-comment"># TOCTOU gap between check and write</span>
        self.status = "LOANED"
        self.owner = user_id
        return True

class ThreadSafeInventory:
    def __init__(self) -&gt; None:
        self._lock = threading.Lock()
        self.status = "AVAILABLE"
        self.owner: str | None = None

    def try_reserve(self, user_id: str) -&gt; bool:
        with self._lock:
            if self.status != "AVAILABLE":
                return False
            time.sleep(0.002)
            self.status = "LOANED"
            self.owner = user_id
            return True

WEIGHTS = np.array([0.12, 0.24, 0.20, 0.20, 0.14, 0.10], dtype=float)

def score_candidate(scores: list[float]) -&gt; tuple[float, str]:
    vec = np.array(scores, dtype=float)
    total = float(np.dot(WEIGHTS, vec))
    if total &gt;= 3.20 and float(vec.min()) &gt;= 2.5:
        band = "Strong Hire / Mid-Level Ready"
    elif total &gt;= 2.60 and float(vec.min()) &gt;= 2.0:
        band = "Hire / New Grad Ready"
    else:
        band = "Needs Practice (fix lowest axis first)"
    return total, band</code></pre>
<div class="out">=== DEMO 04A: TOCTOU RACE CONDITION ON 1 PHYSICAL COPY (20 CONCURRENT THREADS) ===
UnsafeInventory     -&gt; winners = 20/20 (BUG: double-booked!)
ThreadSafeInventory -&gt; winners =  1/20 (SAFE: invariant held)
Concurrency check runtime: 8.21 ms (single run on author machine, Python 3.14)

=== DEMO 04B: OOD/LLD 6-AXIS READINESS SCORER (synthetic weights) ===
Profile A (Anemic getters, no strategy)  | 1.71/4.00 [#########...........] -&gt; Needs Practice (fix lowest axis first)
Profile B (Clean OOP, ran out of time)   | 2.49/4.00 [############........] -&gt; Needs Practice (fix lowest axis first)
Profile C (Balanced New Grad target)     | 2.83/4.00 [##############......] -&gt; Hire / New Grad Ready
Profile D (Strong Mid-Level / SDE II)    | 3.43/4.00 [#################...] -&gt; Strong Hire / Mid-Level Ready
OK 4/4 concurrency &amp; rubric assertions passed (Profile C exact = 2.83)</div>
<p><em>Measurement note:</em> measured on the author machine (macOS arm64, Python 3.14.6, numpy 2.5.2), single run. Look closely at <code>UnsafeInventory</code>: all <strong>20 out of 20</strong> concurrent threads believed they won the single copy! With one <code>threading.Lock</code> guarding the check-and-mutate block, exactly <strong>1</strong> thread won. Also compare Profile B vs Profile C in the rubric: writing gorgeous OOP theory but running out of time before finishing a runnable skeleton and edge cases drops your overall readiness below New Grad Hire.</p>

<p><strong>What if...? (three rapid-fire twists interviewers throw at minute 35):</strong></p>
<ul>
<li><strong>What if the service scales to 5 backend replicas?</strong> State clearly that an in-process <code>Lock</code> only protects threads inside one process. To scale across servers while keeping your domain layer intact, swap the <code>InventoryRepository</code> implementation to PostgreSQL using conditional updates (<code>UPDATE book_items SET status = 'LOANED', version = version + 1 WHERE barcode = $1 AND status = 'AVAILABLE' AND version = $2</code>) or row locking (<code>SELECT ... FOR UPDATE SKIP LOCKED</code>) — covered in <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">System Design 9.2</a> and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-3-8-dong-thoi">Lesson 3.8</a>.</li>
<li><strong>What if you interview in JavaScript / TypeScript instead of Java?</strong> Single-threaded JS does not have CPU memory data races between synchronous lines, <strong>but</strong> async interleaving across <code>await</code> creates the exact same TOCTOU bug (<code>const spot = await repo.findFree(); /* another request runs here! */ await repo.assign(spot);</code>). Always call that out — it impresses senior Node.js interviewers immediately.</li>
<li><strong>What if the interviewer asks for a UML class diagram instead of code?</strong> Keep it lightweight and UML-compliant: draw boxes with <code>ClassName</code>, 3 key fields, and 3 key methods; use a solid line with a <strong>filled diamond</strong> (<code>◆—</code>) on the owning class side for composition (<code>has-a</code>) and a dashed line with a <strong>hollow triangle</strong> (<code>--▷</code>) for interface realization (implementation). Spend at most 15 minutes drawing so you still leave room for trade-offs and requirement twists.</li>
</ul>

<h3>How companies run this round</h3>
<p>On official hiring pages such as <a href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">Amazon's SDE II interview prep</a> (which specifically highlights <em>Logical and Maintainable Coding</em> and <em>Object-Oriented Design</em>) and <a href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">Microsoft's hiring tips</a>, companies explain why this round exists alongside DSA and HLD: day-to-day software engineering spends far more time extending an existing codebase safely than inventing novel graph algorithms. Interviewers submit structured written feedback right after the session grading concrete signals — did you clarify ambiguity first, model the right domain abstractions (like separating <code>Book</code> from <code>BookItem</code>), apply SOLID naturally without over-engineering 8 design patterns, produce clean readable code under time pressure, and spot edge cases or concurrency hazards? You do not need to memorize a single language; TypeScript, Python, and Java are widely accepted (though if applying specifically for a Java/Spring Boot backend role, writing clean typed Java or TypeScript is a clear plus).</p>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>Intern / OJT — "When should you prefer composition over inheritance?"</strong><br>
<em>Sample answer:</em> "I use inheritance only for a strict, stable <em>is-a</em> relationship where every subclass obeys the base contract (LSP). Whenever behaviors vary along independent axes — like a parking lot's allocation rules and pricing rules, or an elevator's capabilities — I compose small policy objects so adding a new combination does not cause a class explosion."<br>
<em>Follow-up "Why?":</em> "What breaks if someone builds <code>VipEvCar extends EvCar extends Car</code> and later adds <code>VipTruck</code>?" → Explain combinatorial explosion and why passing <code>pricingPolicy</code> + <code>capabilities</code> keeps classes linear instead of exponential.<br>
<em>Common mistake:</em> Repeating the slogan "composition over inheritance" without pointing to a concrete broken hierarchy.</li>

<li><strong>Fresher / New Grad — "In a Library or LabFlow lending system, why separate <code>Book</code> from <code>BookItem</code>?"</strong><br>
<em>Sample answer:</em> "<code>Book</code> holds shared catalog metadata (ISBN, title, author), whereas <code>BookItem</code> models each physical copy with its own barcode, shelf location, and lifecycle state (<code>AVAILABLE</code>, <code>LOANED</code>, <code>RESERVED</code>, <code>DAMAGED</code>). Separating them lets multiple students borrow different copies of the same title and lets us quarantine one damaged unit without blocking the rest."<br>
<em>Follow-up "Why?":</em> "Should a <code>Reservation</code> attach to a <code>Book</code> (ISBN) or to a specific <code>BookItem</code> (barcode)?" → Attach to <code>Book</code> (ISBN), so whichever copy returns first fulfills the next person in queue instead of forcing them to wait on one specific copy that might be lost or overdue.<br>
<em>Common mistake:</em> Storing <code>isBorrowed</code> directly on <code>Book</code> or binding reservations to a single barcode.</li>

<li><strong>1–2 years (SDE I–II) — "Add peak-hour surge pricing AND a 50% monthly-pass discount without editing <code>ParkingLot</code>."</strong><br>
<em>Sample answer:</em> "Keep <code>ParkingLot</code> calling <code>pricingStrategy.calculateFeeVnd(ticket, now)</code>. Compose strategies — for example, a <code>CompositePricingStrategy</code> or decorator chain where <code>HourlyPricingStrategy</code> computes the base integer amount, <code>PeakHourMultiplierStrategy</code> adjusts during peak windows, and <code>MonthlyPassDiscountStrategy</code> applies the 50% discount."<br>
<em>Follow-up "Why?":</em> "How do you avoid floating-point rounding drift and ordering ambiguity when stacking two discounts?" → Define explicit rule priority order and store money in integer smallest units (VND or cents) with explicit rounding rules (<code>Math.floor</code> / banker's rounding).<br>
<em>Common mistake:</em> Adding boolean flags like <code>isPeak</code> and <code>hasPass</code> to <code>ParkingLot.exit()</code>, violating OCP and creating untestable branches.</li>

<li><strong>3+ years (Senior-leaning) — "Your Parking Lot works in one process. Now we have 4 entry gates calling 3 backend replicas concurrently. What stays and what changes?"</strong><br>
<em>Sample answer:</em> "The domain entities and Strategy interfaces stay untouched. What changes is the persistence boundary behind <code>SpotRepository</code>: replace in-memory maps with PostgreSQL row locking (<code>SELECT ... FOR UPDATE SKIP LOCKED</code>) or optimistic concurrency control (<code>WHERE status = 'FREE' AND version = ?</code>), plus an <code>idempotencyKey</code> on gate requests so network retries never issue two tickets for one car."<br>
<em>Follow-up "Why?":</em> "What if the database commits the ticket, the backend crashes before replying, and the gate controller retries?" → With a unique <code>idempotencyKey</code> (e.g., <code>gateId + sensorEventId</code>) stored on the ticket table, the retry returns the existing ticket instead of allocating a second spot.<br>
<em>Common mistake:</em> Claiming Java <code>synchronized</code> or Python <code>threading.Lock</code> prevents double-parking across multiple servers.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run all four local demos from the workspace root to verify your environment: <code>node chay/pvbt-4-4-object-design/01-parking-lot-lld.mjs</code>, <code>.venv/bin/python chay/pvbt-4-4-object-design/02-elevator-system-lld.py</code>, <code>node chay/pvbt-4-4-object-design/03-library-lld.mjs</code>, and <code>.venv/bin/python chay/pvbt-4-4-object-design/04-lld-concurrency-and-rubric.py</code>.</li>
<li>Copy <code>01-parking-lot-lld.mjs</code> to a scratch file and implement a brand-new <code>WeekendFlatPricingStrategy</code> (flat <code>30,000 VND</code> for cars regardless of hours, regular rate for trucks) <strong>without editing a single line inside <code>ParkingLot</code></strong>. Add two <code>assert.equal</code> checks verifying both a 5-hour car stay and a 2-hour truck stay.</li>
<li>In a copy of <code>03-library-lld.mjs</code>, adapt the names to your own <strong>LabFlow</strong> capstone (<code>EquipmentModel</code>, <code>EquipmentUnit</code>, <code>LabLendingService</code>) and add a new invariant: a student with an unpaid overdue fine above <code>50,000 VND</code> is blocked from borrowing another device.</li>
<li>Set a 45-minute timer, sketch and code one problem aloud (Parking Lot or Elevator), then plug your own honest 1–4 scores into <code>score_candidate()</code> in <code>04-lld-concurrency-and-rubric.py</code> to spot your weakest axis before tackling <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-5-lab">Lesson 4.5 — Chapter 4 Lab</a>.</li>
</ol>
<p><strong>Done when:</strong> all four demo scripts print their <code>OK .../..</code> lines cleanly, your new <code>WeekendFlatPricingStrategy</code> passes both new assertions with zero edits to <code>ParkingLot</code>, and you have recorded your baseline 6-axis score (with your lowest axis identified for the Chapter 4 Lab).</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">OOD / LLD (Object-Oriented / Low-Level Design)</span><span class="v">Designing classes, interfaces, state transitions, and invariants inside one service rather than distributed server boxes.</span></div>
<div class="kv"><span class="k">SOLID Principles</span><span class="v">Five guidelines (SRP, OCP, LSP, ISP, DIP) for keeping modules cohesive, extensible, and testable under requirement changes.</span></div>
<div class="kv"><span class="k">Strategy Pattern</span><span class="v">Encapsulating an interchangeable rule (pricing, spot allocation, elevator dispatch, late fines) behind a shared interface.</span></div>
<div class="kv"><span class="k">Composition over Inheritance</span><span class="v">Building flexible behavior by combining small helper/policy objects (has-a) instead of deep subclass trees (is-a).</span></div>
<div class="kv"><span class="k">Domain Invariant</span><span class="v">A business rule that must always remain true (e.g., a spot holds at most one car; a closed ticket cannot be paid twice).</span></div>
<div class="kv"><span class="k">Anemic Domain Model</span><span class="v">Anti-pattern where classes only hold fields and getters/setters while all rules live inside one giant Manager class.</span></div>
<div class="kv"><span class="k">TOCTOU Race Condition</span><span class="v">Time-of-Check to Time-of-Use bug where two threads/requests both pass an availability check before either writes the state change.</span></div>
<div class="kv"><span class="k">LOOK / SCAN Scheduling</span><span class="v">Elevator scheduling algorithm that serves all stops in the current travel direction before reversing, cutting wasted floor travel.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><strong>Follow the 5-step 45-minute LLD clock:</strong> 6 min scope/invariants → 7 min entities/states → 8 min Strategy interfaces → 16 min runnable code skeleton + assertions → 5 min pivots/concurrency (+ 3 min Q&amp;A).</li>
<li><strong>Model the real domain, not empty structs:</strong> put invariants inside owning objects (<code>ParkingSpot.assign()</code>, <code>ParkingTicket.close()</code>) and always separate catalog metadata (<code>Book</code> / <code>EquipmentModel</code>) from physical instances (<code>BookItem</code> / <code>EquipmentUnit</code>).</li>
<li><strong>Speak SOLID through change scenarios:</strong> never recite textbook definitions — show how Strategy, small interfaces, and constructor-injected clocks/policies absorb requirement twists and enable instant unit tests.</li>
<li><strong>Write interface-first skeletons under time pressure:</strong> declare enums and policy interfaces in the first 3 minutes, implement one full core flow with injected dependencies, and verify 3–4 edge cases before finishing.</li>
<li><strong>Always address concurrency and scaling boundaries:</strong> know how in-process locks (<code>threading.Lock</code>) fix single-process TOCTOU races, why JS still has async-<code>await</code> races, and when to delegate locking to PostgreSQL (<code>FOR UPDATE SKIP LOCKED</code> / optimistic version) behind a repository interface.</li>
<li><strong>Next step:</strong> apply both HLD (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-2-khung-45">4.2</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-3-de-mau">4.3</a>) and LLD (4.4) in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-5-lab">Lesson 4.5 — Chapter 4 Lab</a>; deepen your class architecture skills in <a href="/courses/software-architecture">Software Architecture</a>, <a href="/courses/doc-code-cu-va-refactor">Legacy Code &amp; Refactoring</a>, and the <a href="/roadmap/backend">Backend</a> / <a href="/roadmap/software-architect">Software Architect</a> roadmaps.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — SDE II Interview Preparation</span><span class="lc-sub">Official guide detailing Amazon's Logical and Maintainable Coding and Object-Oriented Design expectations.</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Interview &amp; Hiring Tips</span><span class="lc-sub">Official Microsoft preparation tips on clarifying ambiguity, clean design, and communicating trade-offs aloud.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">System Design Primer (includes Object-Oriented Design section)</span><span class="lc-sub">Well-known open-source reference covering both HLD building blocks and classic OOD interview exercises.</span></span>
</a>
<a class="link-card" href="https://www.techinterviewhandbook.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Tech Interview Handbook</span><span class="lc-sub">Practical structured guide to coding, maintainability signals, and technical interview preparation.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python 3 Official Documentation (abc, dataclasses, threading)</span><span class="lc-sub">Reference for Abstract Base Classes, dataclasses, enums, and threading locks used in this lesson's Python demos.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.4 · Thiết kế hướng đối tượng &amp; mức thấp (OOD / LLD)</span>
<h2>Thiết kế lớp gọn, mở rộng được và code khung chạy ngay trong 45 phút vòng OOD / Low-Level Design</h2>
<p class="lead">Ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-1-neu-da-hoc-sysd">Bài 4.1</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-2-khung-45">Bài 4.2</a> và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-3-de-mau">Bài 4.3</a>, bạn làm việc ở tầng <strong>Thiết kế mức cao (HLD — High-Level Design)</strong> với các hộp máy chủ, cache, hàng đợi và cơ sở dữ liệu. Nhiều vòng tuyển big tech và công ty khu vực (nhất là vị trí New Grad và Mid-Level / SDE II ở Amazon, Microsoft, Shopee, Grab) còn có vòng <strong>Thiết kế mức thấp (LLD — Low-Level Design) / Thiết kế hướng đối tượng (OOD — Object-Oriented Design)</strong>: mở nắp ca-pô của <em>một</em> dịch vụ, mô hình hoá lớp và bất biến sạch sẽ, nói nguyên lý SOLID thông qua các cú đổi yêu cầu, và viết xong một khung code chạy được trong 45 phút.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<h3>1. OOD / LLD khác System Design (HLD) và Coding (DSA) ở đâu — khung 5 bước trong 45 phút</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">IT Interview Prep 4.5 — Câu hỏi Java, OOP và Spring Boot</a>, <a href="/courses/typescript/learn?lessonSlug=typescript-14-1-classes-access">TypeScript 14.1 — Class &amp; modifier truy cập</a>, <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-5-2-dieu-kien">Đọc code cũ &amp; Refactor 5.2 — Đa hình thay cho switch</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-7-1-entity-vo">Kiến trúc phần mềm 7.1 — Entity và Value Object</a>: bốn tính chất OOP cơ bản, cú pháp class/interface, khử chuỗi <code>switch</code> và định nghĩa thực thể vs đối tượng giá trị. Bài này <strong>không</strong> giảng lại phần nền đó, mà đi thẳng vào cách tác chiến trong <strong>vòng phỏng vấn OOD / LLD 45 phút</strong> từ trang trắng tới khung code chạy kiểm thử thật.</p></div>

<p><strong>Liên tưởng đời thường:</strong> Thiết kế mức cao (HLD) giống <strong>quy hoạch khu đô thị</strong> — quyết định đặt nhà máy điện, đường cao tốc và hồ chứa nước ở đâu. Vòng Coding/DSA giống <strong>giải một câu đố tìm tuyến giao hàng ngắn nhất</strong>. Còn Thiết kế mức thấp (OOD / LLD) giống <strong>bản vẽ kết cấu bên trong một ngôi nhà</strong> — tường nào chịu lực, ống nước tách riêng khỏi dây điện để sang năm bạn sửa phòng bếp mà không phải đập sập phòng khách.</p>

<p>Rất nhiều ứng viên từ vòng Coding (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-3-7-thiet-ke-ctdl">Bài 3.7</a>) hoặc System Design (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-2-khung-45">Bài 4.2</a>) sang vòng LLD bị trượt chỉ vì dùng nhầm "thước đo". Đối chiếu ba vòng cạnh nhau trước khi gõ lớp đầu tiên:</p>

<table>
<thead>
<tr><th>Tiêu chí</th><th>Vòng Coding / DSA</th><th>Vòng OOD / Low-Level Design (LLD)</th><th>Vòng System Design (HLD)</th></tr>
</thead>
<tbody>
<tr><td><strong>Câu hỏi cốt lõi</strong></td><td>Chọn thuật toán &amp; cấu trúc dữ liệu tối ưu thời gian/bộ nhớ?</td><td>Mô hình hoá nghiệp vụ sạch để tháng sau đổi yêu cầu không phải đập code cũ?</td><td>Mở rộng tải, lưu trữ và độ tin cậy qua nhiều máy chủ ra sao?</td></tr>
<tr><td><strong>Đầu ra chính</strong></td><td>1–2 hàm chạy đúng + test ca biên</td><td>Thực thể cốt lõi, giao diện chiến lược, bất biến trạng thái và khung code gọn chạy được</td><td>Hợp đồng API, chọn lưu trữ, sơ đồ phân tán và đào sâu 1 nút thắt</td></tr>
<tr><td><strong>Tín hiệu ghi điểm cao</strong></td><td>Đúng, Big-O tốt, bắt đủ ca biên</td><td>Tách trách nhiệm rõ, SOLID tự nhiên, ưu tiên hợp thành (composition), bất biến kiểm thử được</td><td>Con số có giả định, đánh đổi rõ, xử lý hỏng hóc giữa các máy</td></tr>
<tr><td><strong>Lỗi trượt phổ biến</strong></td><td>Sai chỉ số biên hoặc bị quá giờ (TLE)</td><td>Lớp "thần thánh" đầy <code>if/else</code>, vẽ 15 lớp rỗng chỉ có getter/setter, hoặc nhảy ngay vào bảng SQL</td><td>Ném tên công nghệ rời rạc, không có số liệu và không đào sâu</td></tr>
</tbody>
</table>

<p>Một vòng OOD / LLD 45 phút (42 phút làm việc + 3 phút cuối bạn đặt câu hỏi) cần đồng hồ riêng theo 5 bước dưới đây để tránh cảnh vẽ hộp hết 30 phút rồi không còn giờ viết code khung:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Phút 0–6</span><span class="lz-t">Chốt phạm vi &amp; luật cứng</span><span class="lz-d">Liệt kê tác nhân (actor), 3–4 hành động chính và bất biến. Nói rõ tạm bỏ giao diện UI, đăng nhập và DB thật trừ khi được hỏi.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Phút 6–13</span><span class="lz-t">Thực thể &amp; trạng thái</span><span class="lz-d">Tách dữ liệu danh mục với bản sao vật lý, chốt enum trạng thái và quan hệ sở hữu (has-a vs is-a).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Phút 13–21</span><span class="lz-t">Giao diện &amp; chiến lược</span><span class="lz-d">Chỉ mặt những thứ hay đổi (giá, điều phối, phạt) và tách chúng sau giao diện Strategy gọn nhẹ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Phút 21–37</span><span class="lz-t">Code khung chạy được</span><span class="lz-d">Viết enum/interface trước, cài trọn 1–2 luồng lõi có tiêm đồng hồ (clock) và chạy kiểm thử assert.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5 · Phút 37–42</span><span class="lz-t">Đỡ cú bẻ lái &amp; đồng thời</span><span class="lz-d">Xử lý yêu cầu mới phút chót (thêm loại xe/luật giảm giá, tranh chấp đa luồng hoặc lưu DB nhiều máy).</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Vẽ mô hình miền thiếu máu (Anemic Domain Model) hoặc nhảy thẳng vào tạo bảng SQL.</strong> Rất nhiều bạn quen làm backend Express/Prisma mở đầu vòng LLD bằng câu "Em tạo bảng <code>spots</code> có các cột..." hoặc gõ 12 lớp rỗng chỉ có trường dữ liệu và getter/setter, rồi dồn toàn bộ <code>if/else</code> vào một lớp <code>Manager</code> khổng lồ. Trong vòng OOD, cơ sở dữ liệu là chi tiết lưu trữ nằm sau giao diện Repository. Luật chuyển trạng thái và bất biến phải nằm <em>bên trong</em> đối tượng sở hữu nó (ví dụ <code>ParkingSpot.assign()</code> tự chặn đỗ đè; <code>ParkingTicket.close()</code> tự chặn thanh toán hai lần).</p></div>

<h3>2. Đề kinh điển 1 — Thiết kế Bãi đỗ xe (Parking Lot): tách tồn kho chỗ trống, tìm chỗ và tính phí</h3>
<p><strong>Liên tưởng đời thường:</strong> hãy nhìn một bãi đỗ xe thông minh ở trung tâm thương mại. Có ba công việc tách biệt hoàn toàn: cảm biến từng tầng biết ô nào đang trống (<strong>Tồn kho — Inventory</strong>), bảng điều phối chỉ đường xe vào ô hợp cỡ gần nhất (<strong>Chiến lược cấp chỗ — Allocation Strategy</strong>), và trạm thu phí cổng ra tính tiền theo giờ (<strong>Chiến lược tính phí — Pricing Strategy</strong>). Khi ban quản lý ra thông báo "thứ Sáu này miễn phí giờ đầu cho xe điện", họ chỉ đổi bảng giá ở cổng ra chứ không phải đục lại sàn bê tông từng tầng.</p>

<p>Mở đầu Bước 1 (Phút 0–6) bằng đúng 4 câu hỏi làm rõ ngắn gọn:</p>
<ul>
<li><strong>Loại xe và cỡ ô:</strong> Có xe máy (<code>MOTORCYCLE</code>), ô tô thường (<code>CAR</code>), xe điện (<code>EV_CAR</code>) và xe tải (<code>TRUCK</code>) không? Xe nhỏ có được tràn sang ô lớn khi ô nhỏ đầy không (vd xe máy vào ô compact), còn xe tải tuyệt đối chỉ vào ô lớn?</li>
<li><strong>Nhiều tầng &amp; nhiều cổng:</strong> Có nhiều tầng; ở phiên bản cốt lõi ta mô hình hoá một tiến trình sạch trước rồi bàn khoá đồng thời cho nhiều cổng ở Bước 5 nhé?</li>
<li><strong>Quy tắc tính tiền:</strong> Làm tròn lên theo giờ (<code>số_giờ = max(1, ⌈thời_gian_phút / 60⌉)</code>), dùng số nguyên đơn vị VND/xu (không bao giờ dùng số thực dấu phẩy động <code>float</code> cho tiền tệ), và cần dễ đổi chính sách khuyến mãi?</li>
<li><strong>Bất biến cứng (invariants):</strong> Một ô chứa tối đa một xe; một biển số không thể có hai vé đang mở cùng lúc; một vé chỉ đóng/thanh toán đúng một lần.</li>
</ul>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Điều phối (Facade)</span><span class="lz-v"><code>ParkingLot</code> — đóng vai trò <strong>Facade</strong> (lớp mặt tiền gom một điểm vào đơn giản che giấu nhiều lớp bên dưới): cung cấp <code>park(plate, type)</code> và <code>exit(ticketId)</code>, chặn biển số vào trùng, điều phối các chiến lược mà không nhúng cứng công thức tính tiền hay duyệt ô.</span></div>
<div class="lz-layer"><span class="lz-k">Chiến lược cắm rời</span><span class="lz-v"><code>SpotAllocationStrategy</code> (vd <code>NearestPreferredSpotStrategy</code>) và <code>PricingStrategy</code> (vd <code>HourlyPricingStrategy</code>, <code>EvFirstHourFreePricingStrategy</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Thực thể nghiệp vụ</span><span class="lz-v"><code>ParkingFloor</code> (tồn kho tầng), <code>ParkingSpot</code> (giữ bất biến <code>assign()</code> / <code>release()</code>) và <code>ParkingTicket</code> (giữ chuyển trạng thái <code>ACTIVE → PAID</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Phụ thuộc tiêm vào</span><span class="lz-v"><code>clock()</code> (đồng hồ kiểm soát được khi test) và <code>SpotRepository</code> khi cần chuyển từ bộ nhớ sang PostgreSQL.</span></div>
</div>

<div class="note-ct"><strong>Liên hệ dự án mẫu notes.example:</strong> ở cổng LLM của chính <code>notes.example</code>, việc chọn model đi theo bảng "việc → model" đổi bằng biến môi trường chứ không viết cứng tên model trong từng module nghiệp vụ. Đó chính là tư duy tách chiến lược (Strategy / Policy) mà bạn đang dùng cho Bãi đỗ xe: đổi chính sách mà không động vào mã điều phối lõi.</div>

<p><strong>Chạy thử từng bước (Node.js 22+):</strong> gõ <code>node chay/pvbt-4-4-object-design/01-parking-lot-lld.mjs</code> để chạy trọn khung Bãi đỗ xe, kiểm chứng 8 test chức năng + ca biên (bao gồm việc thay nóng <code>PricingStrategy</code> lúc đang chạy và ghép chồng chiến lược kiểu Decorator thuần qua giao diện mà không sửa <code>ParkingLot</code>) và đo tốc độ 10.000 lượt vào/ra:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-parking-lot-lld.mjs</span>
<span class="tok-comment">// Demo OOD/LLD: Bãi đỗ xe nhiều tầng với SpotAllocationStrategy và PricingStrategy</span>
<span class="tok-comment">// cắm rời (SOLID: Đơn trách nhiệm, Đóng/Mở, Đảo ngược phụ thuộc — phân tích ở Mục 5).</span>
<span class="tok-comment">// Chạy: node chay/pvbt-4-4-object-design/01-parking-lot-lld.mjs</span>

import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';

const VehicleType = Object.freeze({
  MOTORCYCLE: 'MOTORCYCLE',
  CAR: 'CAR',
  EV_CAR: 'EV_CAR',
  TRUCK: 'TRUCK',
});

const SpotType = Object.freeze({
  MOTORCYCLE: 'MOTORCYCLE',
  COMPACT: 'COMPACT',
  EV: 'EV',
  LARGE: 'LARGE',
});

<span class="tok-comment">// Danh sách cỡ ô hợp lệ cho từng loại xe, xếp theo thứ tự ưu tiên</span>
const COMPATIBLE_SPOTS = Object.freeze({
  [VehicleType.MOTORCYCLE]: [SpotType.MOTORCYCLE, SpotType.COMPACT, SpotType.LARGE],
  [VehicleType.CAR]: [SpotType.COMPACT, SpotType.LARGE],
  [VehicleType.EV_CAR]: [SpotType.EV, SpotType.COMPACT, SpotType.LARGE],
  [VehicleType.TRUCK]: [SpotType.LARGE],
});

class ParkingSpot {
  constructor(id, floorNumber, spotType) {
    this.id = id;
    this.floorNumber = floorNumber;
    this.spotType = spotType;
    this.occupiedByPlate = null;
  }

  isFree() {
    return this.occupiedByPlate === null;
  }

  assign(plate) {
    if (!this.isFree()) {
      throw new Error('Spot ' + this.id + ' is already occupied by ' + this.occupiedByPlate);
    }
    this.occupiedByPlate = plate;
  }

  release() {
    if (this.isFree()) {
      throw new Error('Spot ' + this.id + ' is already free');
    }
    const prev = this.occupiedByPlate;
    this.occupiedByPlate = null;
    return prev;
  }
}

class ParkingFloor {
  constructor(floorNumber, spots) {
    this.floorNumber = floorNumber;
    this.spots = spots;
  }

  findFreeSpotByType(spotType) {
    return this.spots.find((s) =&gt; s.spotType === spotType &amp;&amp; s.isFree()) ?? null;
  }
}

class ParkingTicket {
  constructor(ticketId, plate, vehicleType, spot, entryTimeMs) {
    this.ticketId = ticketId;
    this.plate = plate;
    this.vehicleType = vehicleType;
    this.spot = spot;
    this.entryTimeMs = entryTimeMs;
    this.exitTimeMs = null;
    this.feeVnd = null;
    this.status = 'ACTIVE';
  }

  close(exitTimeMs, feeVnd) {
    if (this.status !== 'ACTIVE') {
      throw new Error('Ticket ' + this.ticketId + ' is already closed');
    }
    if (exitTimeMs &lt; this.entryTimeMs) {
      throw new Error('Exit time cannot precede entry time');
    }
    this.exitTimeMs = exitTimeMs;
    this.feeVnd = feeVnd;
    this.status = 'PAID';
  }
}

<span class="tok-comment">// Chiến lược 1: Tìm ô trống (thay đổi mà không sửa ParkingLot)</span>
class NearestPreferredSpotStrategy {
  allocate(floors, vehicleType) {
    const allowed = COMPATIBLE_SPOTS[vehicleType];
    if (!allowed) throw new Error('Unsupported vehicle type: ' + vehicleType);
    for (const spotType of allowed) {
      for (const floor of floors) {
        const spot = floor.findFreeSpotByType(spotType);
        if (spot) return spot;
      }
    }
    return null;
  }
}

<span class="tok-comment">// Chiến lược 2: Tính phí (tiền nguyên VND, làm tròn lên theo giờ)</span>
class HourlyPricingStrategy {
  constructor(hourlyRateByVehicle) {
    this.hourlyRateByVehicle = hourlyRateByVehicle;
  }

  calculateFeeVnd(ticket, exitTimeMs) {
    const elapsedMs = Math.max(0, exitTimeMs - ticket.entryTimeMs);
    const billableHours = Math.max(1, Math.ceil(elapsedMs / 3_600_000));
    const rate = this.hourlyRateByVehicle[ticket.vehicleType];
    if (rate === undefined) throw new Error('No rate for ' + ticket.vehicleType);
    return billableHours * rate;
  }
}

<span class="tok-comment">// Chiến lược kiểu Decorator: uỷ quyền thuần qua calculateFeeVnd() để ghép chồng</span>
<span class="tok-comment">// lên bất kỳ PricingStrategy nào mà không đọc thuộc tính nội bộ</span>
class EvFirstHourFreePricingStrategy {
  constructor(baseStrategy) {
    this.baseStrategy = baseStrategy;
  }

  calculateFeeVnd(ticket, exitTimeMs) {
    if (ticket.vehicleType !== VehicleType.EV_CAR) {
      return this.baseStrategy.calculateFeeVnd(ticket, exitTimeMs);
    }
    const elapsedMs = Math.max(0, exitTimeMs - ticket.entryTimeMs);
    if (elapsedMs &lt;= 3_600_000) return 0;
    const shiftedTicket = {
      ...ticket,
      entryTimeMs: ticket.entryTimeMs + 3_600_000,
    };
    return this.baseStrategy.calculateFeeVnd(shiftedTicket, exitTimeMs);
  }
}

<span class="tok-comment">// Lớp mặt tiền điều phối (Facade) có tiêm clock để test tức thì không cần chờ giờ thật</span>
class ParkingLot {
  constructor({ floors, allocationStrategy, pricingStrategy, clock = () =&gt; Date.now() }) {
    this.floors = floors;
    this.allocationStrategy = allocationStrategy;
    this.pricingStrategy = pricingStrategy;
    this.clock = clock;
    this.activeTickets = new Map();
    this.activePlates = new Set();
    this.seq = 0;
  }

  setPricingStrategy(newStrategy) {
    this.pricingStrategy = newStrategy;
  }

  park(plate, vehicleType) {
    if (!plate || typeof plate !== 'string') throw new Error('Invalid license plate');
    if (this.activePlates.has(plate)) {
      throw new Error('Duplicate entry: vehicle ' + plate + ' is already inside');
    }
    const spot = this.allocationStrategy.allocate(this.floors, vehicleType);
    if (!spot) {
      throw new Error('Parking full for vehicle type ' + vehicleType);
    }
    spot.assign(plate);
    this.seq += 1;
    const ticketId = 'TK-' + String(this.seq).padStart(5, '0');
    const ticket = new ParkingTicket(ticketId, plate, vehicleType, spot, this.clock());
    this.activeTickets.set(ticketId, ticket);
    this.activePlates.add(plate);
    return ticket;
  }

  exit(ticketId) {
    const ticket = this.activeTickets.get(ticketId);
    if (!ticket) {
      throw new Error('Ticket not found or already exited: ' + ticketId);
    }
    const now = this.clock();
    const feeVnd = this.pricingStrategy.calculateFeeVnd(ticket, now);
    ticket.close(now, feeVnd);
    ticket.spot.release();
    this.activeTickets.delete(ticketId);
    this.activePlates.delete(ticket.plate);
    return { ticketId: ticket.ticketId, plate: ticket.plate, spotId: ticket.spot.id, feeVnd };
  }
}</code></pre>
<div class="out">=== DEMO 01: PARKING LOT OOD/LLD ===
Exited truck ticket: TK-00004 | spot: F1-L1 | fee: 120000 VND
Exited EV (new strategy): TK-00001 | spot: F1-E1 | fee: 40000 VND
Reused EV spot after exit: F1-E1 for plate 59A-10002
Exited EV (&lt;=1h free / 1h30m over 1.5x wrapper): 0 VND / 30000 VND
OK 8/8 functional &amp; edge tests passed
Benchmark (10,000 park+exit cycles, 200 spots): 9.15 ms (single run on author machine)</div>
<p><em>Ghi chú số đo:</em> đo trên máy soạn (macOS arm64, Node.js v26.8.1), một lần chạy — máy bạn sẽ cho ra số mili-giây khác. Điều quan trọng nhất nằm ở kiến trúc: khi đổi sang <code>EvFirstHourFreePricingStrategy</code>, phí xe điện tự giảm từ <code>60.000 VND</code> (3 giờ × 20.000) xuống còn <code>40.000 VND</code> (miễn giờ đầu) mà <strong>không sửa một dòng nào</strong> trong <code>ParkingLot</code>, <code>ParkingFloor</code> hay <code>ParkingSpot</code>.</p>

<h3>3. Đề kinh điển 2 — Hệ thống Thang máy (Elevator System): máy trạng thái, bộ lập lịch LOOK/SCAN và tránh bỏ đói</h3>
<p><strong>Liên tưởng đời thường:</strong> thang máy thật <strong>không</strong> chạy theo kiểu "ai bấm trước phục vụ trước" (FIFO). Nếu người ở tầng 2 và người ở tầng 20 bấm xen kẽ nhau, thang FIFO sẽ nảy lên xuống như quả bóng bàn cả ngày. Thang máy thật chạy như <strong>người đưa thư đi dọc một con phố</strong> (thuật toán <strong>LOOK / SCAN</strong>): đang đi lên thì ghé hết mọi khách cần đi lên ở các tầng cao hơn, hết rồi mới quay đầu đi xuống.</p>

<p>Đề Thang máy kiểm tra hai kỹ năng rất rõ: bạn có mô hình hoá được <strong>máy trạng thái (state machine)</strong> sạch không, và có tách được <strong>chuyển động của từng cabin</strong> khỏi <strong>bộ điều phối cả đội thang (dispatcher)</strong> không:</p>
<ul>
<li><strong>Hai loại yêu cầu:</strong> <em>Yêu cầu ngoài sảnh (Hall Request)</em> gồm tầng gọi + chiều muốn đi (<code>UP</code>/<code>DOWN</code>) gửi tới <code>ElevatorController</code> để chọn cabin hợp nhất; <em>Yêu cầu trong cabin (Cabin Request)</em> chỉ có tầng đích gửi thẳng vào tập điểm dừng của cabin đó.</li>
<li><strong>Trạng thái &amp; hai tập điểm dừng:</strong> mỗi <code>ElevatorCar</code> giữ <code>current_floor</code>, <code>direction</code> (<code>UP</code>, <code>DOWN</code>, <code>IDLE</code>), <code>status</code> (<code>OPERATIONAL</code>, <code>MAINTENANCE</code>) cùng hai tập <code>up_stops</code> và <code>down_stops</code>.</li>
<li><strong>Bộ điều phối thay nóng được:</strong> <code>DispatchStrategy</code> (lớp trừu tượng <code>ABC</code> / interface) chấm điểm chi phí cho từng cabin đang hoạt động. Với chiến lược LOOK/SCAN, cabin đang đứng yên (<code>IDLE</code>) hoặc đang chạy cùng chiều về phía khách có chi phí <code>|tầng_cabin − tầng_gọi| + 2 × số_điểm_dừng_đang_chờ</code>; cabin chạy ngược chiều bị cộng thêm phạt hết một lượt quét toà nhà <code>(max_floor − min_floor)</code>.</li>
</ul>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nhận HallRequest (tầng, chiều đi)</div><div class="lz-nsub">Khách ở sảnh bấm nút LÊN hoặc XUỐNG.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">ElevatorController gọi DispatchStrategy</div><div class="lz-nsub">Lọc bỏ cabin đang bảo trì (<code>MAINTENANCE</code>), chấm điểm các cabin còn lại theo chiều, khoảng cách và tải điểm dừng.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cabin được chọn nạp điểm dừng</div><div class="lz-nsub">Xếp tầng đích vào <code>up_stops</code> hoặc <code>down_stops</code>; nếu đang <code>IDLE</code> thì chuyển sang <code>UP</code> hoặc <code>DOWN</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Vòng tick thúc đẩy máy trạng thái</div><div class="lz-nsub">Mỗi nhịp dịch 1 tầng, mở cửa khi trùng điểm dừng, chỉ đảo chiều khi hết sạch điểm dừng theo chiều hiện tại và về <code>IDLE</code> khi rỗng cả hai tập.</div></div></div>
</div>

<p><strong>Chạy thử từng bước (Python 3.11+):</strong> chạy <code>.venv/bin/python chay/pvbt-4-4-object-design/02-elevator-system-lld.py</code>. Chương trình kiểm tra 5 ca biên (bỏ qua cabin bảo trì, gọi ở tầng hiện tại chờ 0 nhịp, chặn tầng ngoài phạm vi, đảo chiều mượt, báo lỗi khi mọi cabin đều bảo trì) rồi chạy mô phỏng 200 lượt gọi thang tổng hợp (<code>random.seed(42)</code>) trên 3 cabin, 20 tầng so sánh <code>NaiveFifoDispatcher</code> với <code>LookScanDispatcher</code>:</p>

<pre><code class="language-python"><span class="tok-comment"># 02-elevator-system-lld.py (trích lớp OOD lõi &amp; DispatchStrategy)</span>
<span class="tok-comment"># Bản đầy đủ chạy 5 unit test + mô phỏng 200 lượt gọi tổng hợp (seed=42).</span>

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from enum import Enum

class Direction(Enum):
    UP = 1
    DOWN = -1
    IDLE = 0

class ElevatorStatus(Enum):
    OPERATIONAL = "OPERATIONAL"
    MAINTENANCE = "MAINTENANCE"

@dataclass(frozen=True)
class HallRequest:
    request_id: int
    floor: int
    direction: Direction
    created_tick: int

@dataclass
class ElevatorCar:
    car_id: str
    min_floor: int
    max_floor: int
    current_floor: int = 1
    direction: Direction = Direction.IDLE
    status: ElevatorStatus = ElevatorStatus.OPERATIONAL
    up_stops: set[int] = field(default_factory=set)
    down_stops: set[int] = field(default_factory=set)
    total_floors_moved: int = 0

    def is_available(self) -&gt; bool:
        return self.status == ElevatorStatus.OPERATIONAL

    def add_stop_scan(self, target_floor: int) -&gt; None:
        if not (self.min_floor &lt;= target_floor &lt;= self.max_floor):
            raise ValueError(f"Floor {target_floor} out of range")
        if target_floor == self.current_floor:
            return
        if target_floor &gt; self.current_floor:
            self.up_stops.add(target_floor)
        else:
            self.down_stops.add(target_floor)
        if self.direction == Direction.IDLE:
            self.direction = Direction.UP if target_floor &gt; self.current_floor else Direction.DOWN

class DispatchStrategy(ABC):
    @abstractmethod
    def select_car(self, cars: list[ElevatorCar], req: HallRequest) -&gt; ElevatorCar:
        ...

class LookScanDispatcher(DispatchStrategy):
    def select_car(self, cars: list[ElevatorCar], req: HallRequest) -&gt; ElevatorCar:
        available = [c for c in cars if c.is_available()]
        if not available:
            raise RuntimeError("No operational elevator available")

        def cost(car: ElevatorCar) -&gt; int:
            dist = abs(car.current_floor - req.floor)
            load_penalty = 2 * (len(car.up_stops) + len(car.down_stops))
            if car.direction == Direction.IDLE:
                return dist + load_penalty
            same_dir = car.direction == req.direction
            on_the_way = (
                (car.direction == Direction.UP and req.floor &gt;= car.current_floor)
                or (car.direction == Direction.DOWN and req.floor &lt;= car.current_floor)
            )
            if same_dir and on_the_way:
                return dist + load_penalty
            span = car.max_floor - car.min_floor
            return span + dist + load_penalty

        return min(available, key=cost)</code></pre>
<div class="out">=== DEMO 02: ELEVATOR SYSTEM OOD/LLD (3 cars, 20 floors, 200 synthetic calls, seed=42) ===
OK 5/5 unit &amp; edge tests passed
Naive FIFO  | total_floors=1270 | avg_wait=75.82 ticks | max_wait=346 ticks
LOOK/SCAN   | total_floors= 346 | avg_wait=10.78 ticks | max_wait= 37 ticks
Floor travel reduction: 924 floors (72.8% fewer floors)
Visual comparison (total floors moved):
  Naive FIFO [########################] 1270
  LOOK/SCAN  [#######.................] 346
Simulation runtime: 1.33 ms (single run on author machine, Python 3.14)</div>
<p><em>Ghi chú số đo:</em> đo trên máy soạn (macOS arm64, Python 3.14.6), một lần chạy trên 200 yêu cầu tổng hợp (<code>seed=42</code>). Chỉ thay duy nhất lớp chiến lược đã giảm tổng quãng đường di chuyển từ <code>1.270</code> tầng xuống <code>346</code> tầng (tiết kiệm 72,8%) và kéo thời gian chờ trung bình từ <code>75,82</code> nhịp xuống còn <code>10,78</code> nhịp mà không đụng tới API bên ngoài của bộ điều phối.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Cây kế thừa sâu (deep inheritance) và lỗi bỏ đói (starvation) trong đề Thang máy.</strong> Hai sai lầm rất dễ mất điểm: (1) dựng cây kế thừa cứng nhắc kiểu <code>FastFreightElevator extends FreightElevator extends PassengerElevator</code> — tới lúc phỏng vấn viên bảo "thêm thang VIP vừa chạy nhanh vừa chở hàng nặng" là đơn kế thừa vỡ trận. Hãy dùng <strong>hợp thành (composition)</strong>: gắn một đối tượng <code>capabilities</code> (<code>maxWeightKg</code>, <code>allowedFloors</code>, <code>requiresBadge</code>) cho <code>ElevatorCar</code> để <code>DispatchStrategy</code> lọc theo khả năng. (2) Quên chuyện <strong>bỏ đói (starvation)</strong>: nếu khách ở tầng 10–15 cứ bấm liên tục, khách tầng 1 có phải chờ mãi không? Hãy giải thích rằng LOOK/SCAN chặn bỏ đói tự nhiên vì mỗi lượt quét đi hết điểm dừng xa nhất rồi mới quay đầu, và ở toà nhà cao tầng có thể cộng thêm trọng số lão hoá (aging) cho yêu cầu chờ quá ngưỡng.</p></div>

<h3>4. Đề kinh điển 3 — Hệ thống Thư viện (và mượn thiết bị LabFlow): tách Đầu sách (Book) khỏi Bản sao vật lý (BookItem)</h3>
<p><strong>Liên tưởng đời thường:</strong> <strong>Đầu sách (Book — Catalog Item)</strong> giống như <strong>tên món in trên thực đơn</strong> ("Phở bò tái"), còn <strong>Bản sao vật lý (BookItem — Physical Copy)</strong> giống như <strong>từng bát phở cụ thể đang đặt trên bàn</strong> (mỗi cuốn có mã vạch riêng, vị trí kệ riêng và trạng thái sống <code>AVAILABLE</code>, <code>LOANED</code>, <code>RESERVED</code> hoặc <code>DAMAGED</code>). Nếu bạn gộp cả hai thành một lớp <code>Book</code> duy nhất, bạn không thể cho 2 sinh viên mượn 2 cuốn khác nhau của cùng một tựa sách, và cũng không thể gắn cờ hỏng cho 1 cuốn mà không khoá luôn các cuốn lành còn lại.</p>

<p>Điểm cực kỳ lợi thế cho bạn là bài OOD Thư viện ánh xạ <strong>1-đổi-1</strong> sang ngay đồ án <strong>LabFlow</strong> (mượn thiết bị phòng lab như máy hiện sóng, bộ kit Raspberry Pi):</p>

<table>
<thead>
<tr><th>OOD Hệ thống Thư viện</th><th>Ánh xạ sang LabFlow (Mượn thiết bị)</th><th>Trách nhiệm cốt lõi &amp; Bất biến</th></tr>
</thead>
<tbody>
<tr><td><code>Book</code> (ISBN, tựa đề, tác giả)</td><td><code>EquipmentModel</code> (SKU, tên dòng máy, thông số)</td><td>Siêu dữ liệu danh mục bất biến dùng chung cho mọi bản sao.</td></tr>
<tr><td><code>BookItem</code> (mã vạch, kệ, trạng thái)</td><td><code>EquipmentUnit</code> (số serial/barcode, tủ, trạng thái)</td><td>Từng vật thể thật; sở hữu trạng thái <code>AVAILABLE / LOANED / RESERVED / DAMAGED</code>.</td></tr>
<tr><td><code>Member</code> (memberId, hạn mức mượn)</td><td><code>StudentAccount</code> (mã SV, giới hạn mượn cùng lúc)</td><td>Chặn vượt hạn mức đang mượn (vd tối đa 2–3 món).</td></tr>
<tr><td><code>Loan</code> (mã phiếu, barcode, hạn trả, phạt)</td><td><code>BorrowRecord</code> (mã phiếu, serial, hạn trả)</td><td>Ghi nhận trọn vòng đời một lượt mượn và tiền phạt trễ hạn.</td></tr>
<tr><td><code>ReservationQueue</code> (gắn theo <strong>ISBN</strong>)</td><td><code>WaitlistQueue</code> (gắn theo <strong>EquipmentModel</strong>)</td><td>Hàng đợi FIFO theo <em>đầu sách</em> — KHÔNG theo một mã vạch cụ thể — để cuốn nào trả về trước sẽ giữ ngay cho người đầu hàng.</td></tr>
<tr><td><code>FinePolicy</code> (Chiến lược phạt)</td><td><code>LatePenaltyPolicy</code> (Chiến lược phạt)</td><td>Công thức phạt cắm rời (tuyến tính theo ngày, có ân hạn, có mức trần).</td></tr>
</tbody>
</table>

<p><strong>Chạy thử từng bước (Node.js 22+):</strong> chạy <code>node chay/pvbt-4-4-object-design/03-library-lld.mjs</code> để tận mắt thấy việc tách <code>Book</code> và <code>BookItem</code> xử lý mượt 2 sinh viên mượn cùng ISBN, tự động chuyển bản sao vừa trả sang <code>RESERVED</code> cho người đứng đầu hàng chờ (chặn người khác nhảy vào mượn hớt tay trên), cách ly bản sao hỏng sang <code>DAMAGED</code>, và giữ chặt hạn mức mượn:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-library-lld.mjs (trích mô hình miền &amp; quy tắc LibraryService)</span>
<span class="tok-comment">// Bản đầy đủ chạy 7 test bất biến và ca biên qua node:assert/strict.</span>

const CopyStatus = Object.freeze({
  AVAILABLE: 'AVAILABLE',
  LOANED: 'LOANED',
  RESERVED: 'RESERVED',
  DAMAGED: 'DAMAGED',
});

class Book {
  constructor(isbn, title, author) {
    this.isbn = isbn;
    this.title = title;
    this.author = author;
  }
}

class BookItem {
  constructor(barcode, isbn, shelfCode) {
    this.barcode = barcode;
    this.isbn = isbn;
    this.shelfCode = shelfCode;
    this.status = CopyStatus.AVAILABLE;
    this.reservedForMemberId = null;
  }
}

class DailyLinearFinePolicy {
  constructor(vndPerLateDay) {
    this.vndPerLateDay = vndPerLateDay;
  }
  calculateFineVnd(dueDay, returnedDay) {
    const lateDays = Math.max(0, returnedDay - dueDay);
    return lateDays * this.vndPerLateDay;
  }
}

<span class="tok-comment">// Luồng chuyển trạng thái chốt hạ trong LibraryService.returnCopy(barcode, currentDay, isDamaged):</span>
<span class="tok-comment">// 1. Tính tiền phạt qua FinePolicy tiêm vào và đóng phiếu mượn hiện hành.</span>
<span class="tok-comment">// 2. Nếu sách/thiết bị hỏng -&gt; chuyển DAMAGED (cấm cho mượn tiếp).</span>
<span class="tok-comment">// 3. Nếu reservationQueues.get(copy.isbn) có người chờ -&gt;</span>
<span class="tok-comment">//    chuyển thẳng sang RESERVED + reservedForMemberId (chặn người khác mượn hớt!).</span>
<span class="tok-comment">// 4. Ngược lại -&gt; chuyển AVAILABLE.</span></code></pre>
<div class="out">=== DEMO 03: LIBRARY / LABFLOW EQUIPMENT OOD/LLD ===
Return BC-001 (3 days late): fine = 15000 VND | nextStatus = RESERVED | heldFor = SV-03
Return BC-002 (damaged):     fine = 0 VND | nextStatus = DAMAGED
Notifications emitted: HOLD BC-001 (ISBN ISBN-DDIA) for SV-03
OK 7/7 invariant &amp; edge tests passed</div>

<h3>5. Nguyên lý SOLID khi nói trong phỏng vấn — chứng minh bằng cú đổi yêu cầu, đừng đọc thuộc định nghĩa</h3>
<p><strong>Liên tưởng đời thường:</strong> nếu chủ đầu tư hỏi "cây cầu này sau này nâng tải cho xe container được không?" mà bạn đọc thuộc "Định luật II Newton là F = ma", không ai tin bạn biết thiết kế cầu. Bạn phải chỉ vào khe co giãn và nói: "Vì dầm mặt cầu tách rời khỏi mố trụ nên sau này ta thay dầm chịu tải cao hơn mà không phải đập trụ". Nguyên lý <strong>SOLID</strong> trong phỏng vấn cũng y hệt: <strong>đừng bao giờ đọc thuộc 5 chữ cái như trả bài</strong> — hãy để thiết kế của bạn hấp thụ cú đổi yêu cầu của phỏng vấn viên rồi gọi tên nguyên lý trong đúng một câu.</p>

<table>
<thead>
<tr><th>Nguyên lý SOLID</th><th>Cú bẻ lái của phỏng vấn viên</th><th>Thiết kế gãy (Anti-pattern)</th><th>Cách sửa OOD + Câu nói mẫu 15 giây</th></tr>
</thead>
<tbody>
<tr><td><strong>S — Single Responsibility</strong> (Đơn trách nhiệm)</td><td>"Phòng kinh doanh vừa đổi giá gửi xe cuối tuần."</td><td><code>ParkingLot</code> vừa quản ô trống, vừa tính tiền, vừa in hoá đơn trong 1 lớp 400 dòng.</td><td>Tách công thức giá ra <code>PricingStrategy</code>. <em>"Em giữ tồn kho chỗ trống ở <code>ParkingFloor</code> và tính tiền ở <code>PricingStrategy</code> nên đổi bảng giá không có rủi ro làm sai số chỗ trống."</em></td></tr>
<tr><td><strong>O — Open / Closed</strong> (Đóng sửa, mở rộng)</td><td>"Quý sau thêm xe điện scooter và phụ phí giờ cao điểm."</td><td>Chèn thêm nhánh <code>else if (type === 'SCOOTER')</code> rải rác ở 5 hàm trong <code>ParkingLot</code>.</td><td>Thêm lớp <code>PricingStrategy</code> mới và bảng tương thích. <em>"Lớp điều phối đóng với việc sửa mã cũ — mình mở rộng bằng cách cắm thêm lớp chiến lược mới."</em></td></tr>
<tr><td><strong>L — Liskov Substitution</strong> (Thay thế Liskov)</td><td>"Khách VIP gửi miễn phí; cho <code>FreeSpot extends ParkingSpot</code> đi."</td><td><code>FreeSpot</code> ghi đè <code>calculateFee()</code> rồi ném lỗi <code>UnsupportedOperationException</code> làm sập đoạn gọi chung mọi ô.</td><td>Giữ <code>ParkingSpot</code> thuần tồn kho, xử lý miễn phí bằng <code>PricingStrategy</code>. <em>"Mọi lớp con phải giữ đúng hợp đồng của lớp cha, không gây bất ngờ cho chỗ gọi."</em></td></tr>
<tr><td><strong>I — Interface Segregation</strong> (Phân tách giao diện)</td><td>"Chỉ ô xe điện mới có trụ sạc và máy in biên lai."</td><td>Gom <code>assign()</code>, <code>startCharging()</code>, <code>printReceipt()</code> vào một interface béo <code>SpotDevice</code> khiến ô xe máy phải cài hàm rỗng.</td><td>Tách nhỏ thành <code>Parkable</code>, <code>EvChargeable</code>, <code>ReceiptPrintable</code>. <em>"Mỗi lớp chỉ phụ thuộc đúng tập phương thức nó thật sự hỗ trợ."</em></td></tr>
<tr><td><strong>D — Dependency Inversion</strong> (Đảo ngược phụ thuộc)</td><td>"Bạn viết unit test cho tính phạt và gửi thông báo trong 30 giây kiểu gì?"</td><td><code>LibraryService</code> tự gọi <code>new SendGridMailer()</code> và <code>Date.now()</code> thẳng trong <code>returnCopy()</code>.</td><td>Tiêm <code>clock</code>, <code>FinePolicy</code> và <code>NotificationSender</code> qua constructor. <em>"Nghiệp vụ cấp cao phụ thuộc vào giao diện trừu tượng nên khi test chỉ cần truyền đồng hồ giả và notifier trong bộ nhớ."</em></td></tr>
</tbody>
</table>

<div class="note-ct"><strong>Sự cố mẫu từ notes.example (02/05/2026) — một ví dụ rõ về DIP:</strong> khi chạy dev/test trên máy cá nhân, test từng nối thẳng vào khoá Cloudflare R2 thật (để lại 64 tệp rác trên bucket production) và gửi email báo cáo thật ra địa chỉ giả. Cách sửa triệt để là đặt lớp lưu trữ và gửi email sau một giao diện chung để môi trường không phải production tự bật <strong>bộ chuyển đổi hộp cát (sandbox adapter)</strong>. Kể ví dụ thật 20 giây này khi nói về Dependency Inversion cho thấy ngay tư duy kỹ sư chạy hệ thống thật.</div>

<h3>6. Code khung trong thời gian ngắn (15–20 phút) — kỹ thuật Interface-First, đồng thời và góc kẻ xấu</h3>
<p>Lý do số 1 khiến ứng viên hiểu bài vẫn trượt vòng LLD là mất 15 phút gõ mã thừa (constructor dài dòng, getter/setter vô nghĩa, lớp con rỗng) rồi hết giờ ở phút 42 khi chưa có nổi một hàm nghiệp vụ chạy được. Hãy giữ đúng nhịp 18 phút này:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Phút 0–3</span><span class="lz-t">Chốt Enum &amp; Interface trước</span><span class="lz-d">Khai báo trạng thái, lỗi nghiệp vụ và 1–2 giao diện Strategy để phỏng vấn viên thấy ngay khung kiến trúc.</span></div>
<div class="lz-step"><span class="lz-k">Phút 3–10</span><span class="lz-t">1 luồng lõi + Bất biến</span><span class="lz-d">Cài trọn luồng trái tim (<code>park/exit</code> hoặc <code>borrow/return</code>) có kiểm tra biên. Nhánh phụ ghi rõ <code>// TODO: strategy</code>.</span></div>
<div class="lz-step"><span class="lz-k">Phút 10–14</span><span class="lz-t">Tiêm đồng hồ &amp; chính sách</span><span class="lz-d">Nhận <code>clock</code> và chiến lược qua constructor để giả lập 2 giờ gửi xe hoặc 3 ngày trễ hạn trong 1 dòng.</span></div>
<div class="lz-step"><span class="lz-k">Phút 14–18</span><span class="lz-t">3–4 Assert + Điểm khoá</span><span class="lz-d">Viết 3–4 test nhanh (luồng chuẩn, đầy chỗ/vượt hạn, gọi lặp) và chỉ rõ điểm cần khoá đồng thời.</span></div>
</div>

<p>Đây là hình dáng 3 phút đầu tiên bằng TypeScript (khung giao diện trước — đoạn này minh hoạ cú pháp, không chạy riêng; hành vi tương đương đã chạy kiểm chứng ở Demo 01 và 03 phía trên):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Khung TypeScript Interface-First viết trong 3 phút đầu (minh hoạ cú pháp —</span>
<span class="tok-comment">// mã chạy thật tương đương đã kiểm chứng ở Demo 01 và Demo 03 phía trên).</span>
type CopyStatus = 'AVAILABLE' | 'LOANED' | 'RESERVED' | 'DAMAGED';

interface FinePolicy {
  calculateFineVnd(dueDay: number, returnedDay: number): number;
}

interface NotificationSender {
  sendHoldReady(memberId: string, barcode: string, isbn: string): void;
}

interface InventoryRepository {
  findCopyByBarcode(barcode: string): BookItem | null;
  saveCopy(item: BookItem): void;
}

<span class="tok-comment">// Phỏng vấn viên nhìn thấy ngay ranh giới SRP, OCP, ISP, DIP trước khi bạn gõ dòng vòng lặp đầu tiên!</span></code></pre>

<p><strong>Góc kẻ xấu &amp; lỗi đồng thời — tranh chấp TOCTOU và gian lận trạng thái:</strong> trong mọi hệ thống tồn kho mức thấp (ô đỗ xe, cuốn sách cuối, máy hiện sóng LabFlow), kẻ xấu — hoặc đơn giản là hai người bấm cùng một phần nghìn giây — có thể gửi hai yêu cầu đồng thời cho bản sao cuối cùng. Nếu lớp của bạn kiểm tra <code>if (status === 'AVAILABLE')</code> rồi mới gán <code>status = 'LOANED'</code> mà không có khoá bảo vệ (khe hở <strong>TOCTOU — Time-of-Check to Time-of-Use</strong>: thời điểm kiểm tra khác thời điểm sử dụng), cả hai yêu cầu đều lọt qua và phá vỡ bất biến! Lỗi này xảy ra rất thật ngoài đời: trên <strong>notes.example (11–12/03/2026)</strong>, nhiều phiên làm việc bấm phát hành app desktop cùng lúc vượt qua chốt kiểm chưa khoá và dựng đè hai lượt lên cùng một phiên bản (còn ngày <strong>23/01 &amp; 26/01/2026</strong>, hai quy trình deploy chạy đua làm lệch schema CSDL và container). Kẻ xấu cũng hay thử gửi thời gian âm, gọi lặp <code>exit(ticketId)</code> để trốn phí, hoặc sửa dấu thời gian từ client — đó là lý do <code>ParkingTicket.close()</code> chặn <code>exitTimeMs &lt; entryTimeMs</code> và vé đã đóng, còn mốc giờ luôn lấy từ <code>clock</code> của máy chủ chứ tuyệt đối không tin dữ liệu client gửi lên.</p>

<p><strong>Cách tự chấm buổi luyện OOD/LLD 45 phút (trung bình có trọng số):</strong> trước khi chạy code kiểm chứng, hãy hiểu phép tính trong phiếu chấm 6 trục của ta. Giả sử buổi mock của bạn nhận 6 điểm <code>s<sub>1</sub>…s<sub>6</sub></code> trên thang 1–4 với bộ trọng số giảng dạy tổng hợp <code>w = [0,12; 0,24; 0,20; 0,20; 0,14; 0,10]</code> (tổng bằng 1,0 — đây là mô hình luyện tập, không phải công thức nội bộ của công ty nào). Điểm tổng là <code>S = Σ w<sub>i</sub> · s<sub>i</sub></code>. Tính tay cho hồ sơ New Grad cân bằng <code>[3,0; 3,0; 3,0; 2,5; 2,5; 3,0]</code>: <code>0,12×3,0 + 0,24×3,0 + 0,20×3,0 + 0,20×2,5 + 0,14×2,5 + 0,10×3,0 = 0,36 + 0,72 + 0,60 + 0,50 + 0,35 + 0,30 = 2,83 / 4,00</code>.</p>

<p><strong>Chạy thử từng bước (Python 3.11+ với <code>threading</code> và <code>numpy</code>):</strong> chạy <code>.venv/bin/python chay/pvbt-4-4-object-design/04-lld-concurrency-and-rubric.py</code> để tự tay gây ra lỗi cấp đè 20 luồng trên 1 bản sao duy nhất, sửa dứt điểm bằng <code>threading.Lock</code> và đối chiếu kết quả <code>2,83</code> bằng <code>numpy</code>:</p>

<pre><code class="language-python"><span class="tok-comment"># 04-lld-concurrency-and-rubric.py (trích demo race condition + chấm điểm numpy)</span>
<span class="tok-comment"># Chạy: .venv/bin/python chay/pvbt-4-4-object-design/04-lld-concurrency-and-rubric.py</span>

import threading
import time
import numpy as np

class UnsafeInventory:
    def __init__(self) -&gt; None:
        self.status = "AVAILABLE"
        self.owner: str | None = None

    def try_reserve(self, user_id: str) -&gt; bool:
        if self.status != "AVAILABLE":
            return False
        time.sleep(0.002)  <span class="tok-comment"># Khe hở TOCTOU giữa lúc kiểm và lúc ghi</span>
        self.status = "LOANED"
        self.owner = user_id
        return True

class ThreadSafeInventory:
    def __init__(self) -&gt; None:
        self._lock = threading.Lock()
        self.status = "AVAILABLE"
        self.owner: str | None = None

    def try_reserve(self, user_id: str) -&gt; bool:
        with self._lock:
            if self.status != "AVAILABLE":
                return False
            time.sleep(0.002)
            self.status = "LOANED"
            self.owner = user_id
            return True

WEIGHTS = np.array([0.12, 0.24, 0.20, 0.20, 0.14, 0.10], dtype=float)

def score_candidate(scores: list[float]) -&gt; tuple[float, str]:
    vec = np.array(scores, dtype=float)
    total = float(np.dot(WEIGHTS, vec))
    if total &gt;= 3.20 and float(vec.min()) &gt;= 2.5:
        band = "Strong Hire / Mid-Level Ready"
    elif total &gt;= 2.60 and float(vec.min()) &gt;= 2.0:
        band = "Hire / New Grad Ready"
    else:
        band = "Needs Practice (fix lowest axis first)"
    return total, band</code></pre>
<div class="out">=== DEMO 04A: TOCTOU RACE CONDITION ON 1 PHYSICAL COPY (20 CONCURRENT THREADS) ===
UnsafeInventory     -&gt; winners = 20/20 (BUG: double-booked!)
ThreadSafeInventory -&gt; winners =  1/20 (SAFE: invariant held)
Concurrency check runtime: 8.21 ms (single run on author machine, Python 3.14)

=== DEMO 04B: OOD/LLD 6-AXIS READINESS SCORER (synthetic weights) ===
Profile A (Anemic getters, no strategy)  | 1.71/4.00 [#########...........] -&gt; Needs Practice (fix lowest axis first)
Profile B (Clean OOP, ran out of time)   | 2.49/4.00 [############........] -&gt; Needs Practice (fix lowest axis first)
Profile C (Balanced New Grad target)     | 2.83/4.00 [##############......] -&gt; Hire / New Grad Ready
Profile D (Strong Mid-Level / SDE II)    | 3.43/4.00 [#################...] -&gt; Strong Hire / Mid-Level Ready
OK 4/4 concurrency &amp; rubric assertions passed (Profile C exact = 2.83)</div>
<p><em>Ghi chú số đo:</em> đo trên máy soạn (macOS arm64, Python 3.14.6, numpy 2.5.2), một lần chạy. Nhìn vào <code>UnsafeInventory</code>: cả <strong>20/20 luồng</strong> đều tưởng mình mượn thành công đúng 1 cuốn sách! Chỉ thêm một <code>threading.Lock</code> bọc khối kiểm-rồi-ghi, đúng <strong>1 luồng</strong> thắng. Và hãy nhìn Profile B vs Profile C trong bảng điểm: nói lý thuyết OOP rất đẹp nhưng hết giờ không kịp code khung và xử lý biên vẫn bị rớt dưới ngưỡng New Grad Hire.</p>

<p><strong>Nếu… thì sao? (3 cú bẻ lái kinh điển ở phút 35):</strong></p>
<ul>
<li><strong>Nếu hệ thống mở rộng lên 5 server backend chạy song song?</strong> Nói thẳng ranh giới: <code>Lock</code> trong bộ nhớ chỉ bảo vệ các luồng trong <em>cùng một tiến trình</em>. Khi ra nhiều máy, bạn giữ nguyên toàn bộ lớp miền và giao diện Strategy, chỉ thay bộ cài <code>InventoryRepository</code> sang PostgreSQL dùng cập nhật có điều kiện (<code>UPDATE book_items SET status = 'LOANED', version = version + 1 WHERE barcode = $1 AND status = 'AVAILABLE' AND version = $2</code>) hoặc khoá dòng (<code>SELECT ... FOR UPDATE SKIP LOCKED</code>) — xem thêm <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">System Design 9.2</a> và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-3-8-dong-thoi">Bài 3.8</a>.</li>
<li><strong>Nếu bạn phỏng vấn bằng JavaScript / TypeScript thay vì Java?</strong> JS đơn luồng không bị data race bộ nhớ CPU giữa hai dòng đồng bộ, <strong>nhưng</strong> giữa hai lệnh <code>await</code> vẫn xảy ra race condition y hệt (<code>const spot = await repo.findFree(); /* request khác chen vào đây! */ await repo.assign(spot);</code>). Chỉ ra được điểm này ngay trong phỏng vấn Node.js tạo ấn tượng rất mạnh.</li>
<li><strong>Nếu phỏng vấn viên chỉ yêu cầu vẽ sơ đồ lớp (UML) chứ không cần gõ code chạy?</strong> Dùng ký pháp tối giản chuẩn UML: mỗi hộp gồm tên lớp, 3 thuộc tính chính và 3 phương thức chính; dùng nét liền có <strong>hình thoi đặc</strong> (<code>◆—</code>) ở phía lớp sở hữu cho quan hệ hợp thành (composition / <code>has-a</code>) và nét đứt có <strong>tam giác rỗng</strong> (<code>--▷</code>) cho thực thi giao diện (interface realization). Vẽ gọn trong 15 phút để dành thời gian bàn đánh đổi và cú đổi yêu cầu.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<p>Trên các trang tuyển dụng chính thức như <a href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">hướng dẫn phỏng vấn SDE II của Amazon</a> (nhấn mạnh rõ nhóm năng lực <em>Logical and Maintainable Coding</em> — lập trình có logic, dễ bảo trì và <em>Object-Oriented Design</em>) hay <a href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">hướng dẫn phỏng vấn của Microsoft</a>, các hãng giải thích rất rõ vì sao vòng này đi song song với DSA và HLD: ngoài đời đi làm, phần lớn thời gian bạn phải thêm tính năng mới vào codebase có sẵn sao cho dễ đọc, dễ test và không làm vỡ tính năng cũ. Ngay sau buổi, phỏng vấn viên viết phiếu đánh giá độc lập theo từng tín hiệu: bạn có hỏi làm rõ trước khi nhảy vào code không, mô hình miền có tách đúng thực thể (như <code>Book</code> vs <code>BookItem</code>) không, áp dụng SOLID có tự nhiên thay vì nhồi nhét 8 design pattern vô ích không, code khung trong thời gian ngắn có gọn và tự kiểm ca biên/đồng thời không. Big tech không ép một ngôn ngữ duy nhất — TypeScript, Python hay Java đều được chấp nhận (riêng khi ứng tuyển vị trí Java/Spring Boot, viết bằng Java hoặc TypeScript có kiểu rõ ràng là lợi thế trực tiếp).</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>Intern / OJT — "Khi nào nên chọn hợp thành (Composition) thay vì kế thừa (Inheritance)?"</strong><br>
<em>Câu trả lời mẫu:</em> "Em chỉ dùng kế thừa cho quan hệ <em>là một (is-a)</em> thật sự bền vững và lớp con tuân thủ trọn hợp đồng lớp cha (LSP). Khi hành vi biến đổi độc lập theo nhiều chiều — như luật tìm chỗ và luật tính phí của bãi đỗ xe, hoặc khả năng của thang máy — em dùng hợp thành bằng các đối tượng chiến lược nhỏ để thêm tổ hợp mới không bị nổ số lớp."<br>
<em>Hỏi đào sâu "Vì sao?":</em> "Chuyện gì hỏng nếu ai đó tạo <code>VipEvCar extends EvCar extends Car</code> rồi sau này thêm <code>VipTruck</code>?" → Giải thích bùng nổ tổ hợp lớp con và cách tách <code>pricingPolicy</code> + <code>capabilities</code> giữ số lớp tăng tuyến tính.<br>
<em>Lỗi hay gặp:</em> Chỉ đọc thuộc khẩu hiệu "ưu tiên composition hơn inheritance" mà không chỉ ra được một cây kế thừa bị vỡ cụ thể.</li>

<li><strong>Fresher / New Grad — "Trong hệ Thư viện hoặc LabFlow, vì sao phải tách <code>Book</code> khỏi <code>BookItem</code>?"</strong><br>
<em>Câu trả lời mẫu:</em> "<code>Book</code> lưu siêu dữ liệu danh mục dùng chung (ISBN, tên sách, tác giả), còn <code>BookItem</code> đại diện từng bản sao vật lý có mã vạch, kệ và trạng thái riêng (<code>AVAILABLE</code>, <code>LOANED</code>, <code>RESERVED</code>, <code>DAMAGED</code>). Tách ra mới cho nhiều sinh viên mượn các bản sao khác nhau của cùng đầu sách và cách ly được cuốn bị hỏng mà không khoá cuốn khác."<br>
<em>Hỏi đào sâu "Vì sao?":</em> "Hàng chờ đặt trước (<code>Reservation</code>) nên gắn vào <code>Book</code> (ISBN) hay gắn vào một <code>BookItem</code> (barcode) cụ thể?" → Phải gắn vào <code>Book</code> (ISBN) để bất kỳ cuốn nào trả về trước đều đáp ứng ngay cho người đầu hàng, tránh bắt họ chờ đúng một cuốn có thể bị mất hoặc quá hạn lâu.<br>
<em>Lỗi hay gặp:</em> Đặt cờ <code>isBorrowed</code> ngay trên lớp <code>Book</code> hoặc khoá phiếu đặt trước vào đúng một mã vạch.</li>

<li><strong>1–2 năm kinh nghiệm (SDE I–II) — "Thêm phụ phí giờ cao điểm VÀ giảm 50% cho thẻ tháng mà KHÔNG sửa lớp <code>ParkingLot</code>."</strong><br>
<em>Câu trả lời mẫu:</em> "Giữ nguyên <code>ParkingLot</code> chỉ gọi <code>pricingStrategy.calculateFeeVnd(ticket, now)</code>. Em ghép chiến lược (Composite / Decorator): <code>HourlyPricingStrategy</code> tính giá gốc nguyên VND, <code>PeakHourMultiplierStrategy</code> nhân hệ số khung giờ cao điểm, rồi <code>MonthlyPassDiscountStrategy</code> áp mức giảm 50%."<br>
<em>Hỏi đào sâu "Vì sao?":</em> "Khi chồng hai luật giá lên nhau, bạn tránh sai số dấu phẩy động và tranh cãi thứ tự áp dụng ra sao?" → Chốt thứ tự áp dụng tường minh trong cấu hình và luôn tính tiền bằng đơn vị nguyên nhỏ nhất (VND hoặc xu) kèm quy tắc làm tròn nhất quán.<br>
<em>Lỗi hay gặp:</em> Nhét cờ <code>isPeak</code>, <code>hasPass</code> vào <code>ParkingLot.exit()</code> làm vỡ OCP và sinh ra tổ hợp nhánh khó test.</li>

<li><strong>3+ năm kinh nghiệm (hướng Senior) — "Parking Lot của bạn chạy ổn trên 1 tiến trình. Giờ có 4 cổng vào gọi song song tới 3 server backend. Cái gì giữ nguyên, cái gì phải đổi?"</strong><br>
<em>Câu trả lời mẫu:</em> "Toàn bộ thực thể miền và các giao diện Strategy giữ nguyên. Phần thay đổi nằm sau biên <code>SpotRepository</code>: đổi map trong RAM sang PostgreSQL dùng khoá dòng (<code>SELECT ... FOR UPDATE SKIP LOCKED</code>) hoặc khoá lạc quan (<code>WHERE status = 'FREE' AND version = ?</code>), cộng thêm <code>idempotencyKey</code> cho mỗi yêu cầu mở cổng để mạng lag gửi lại không cấp 2 vé cho 1 xe."<br>
<em>Hỏi đào sâu "Vì sao?":</em> "Nếu DB đã lưu vé xong nhưng backend sập trước khi trả phản hồi và cổng vào gửi lại thì sao?" → Nhờ ràng buộc duy nhất trên <code>idempotencyKey</code> (vd <code>gateId + sensorEventId</code>) ở bảng vé, lần gửi lại trả về đúng vé đã tạo thay vì chiếm thêm ô thứ hai.<br>
<em>Lỗi hay gặp:</em> Tưởng <code>synchronized</code> của Java hay <code>threading.Lock</code> của Python bảo vệ được chống đỗ đè trên nhiều server.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy đủ bốn kịch bản demo tại thư mục gốc để kiểm tra máy của bạn: <code>node chay/pvbt-4-4-object-design/01-parking-lot-lld.mjs</code>, <code>.venv/bin/python chay/pvbt-4-4-object-design/02-elevator-system-lld.py</code>, <code>node chay/pvbt-4-4-object-design/03-library-lld.mjs</code> và <code>.venv/bin/python chay/pvbt-4-4-object-design/04-lld-concurrency-and-rubric.py</code>.</li>
<li>Chép <code>01-parking-lot-lld.mjs</code> sang một tệp nháp rồi tự cài lớp chiến lược mới <code>WeekendFlatPricingStrategy</code> (ô tô đồng giá <code>30.000 VND</code> bất kể số giờ, xe tải vẫn theo giá thường) mà <strong>không sửa một dòng nào bên trong <code>ParkingLot</code></strong>. Viết thêm 2 câu <code>assert.equal</code> kiểm chứng xe ô tô gửi 5 giờ và xe tải gửi 2 giờ.</li>
<li>Trên một bản sao của <code>03-library-lld.mjs</code>, đổi tên miền sang đồ án <strong>LabFlow</strong> (<code>EquipmentModel</code>, <code>EquipmentUnit</code>, <code>LabLendingService</code>) và thêm một bất biến mới: sinh viên đang nợ tiền phạt trễ hạn quá <code>50.000 VND</code> sẽ bị từ chối mượn thêm thiết bị.</li>
<li>Bấm đồng hồ 45 phút, tự nói to và code khung một đề (Bãi đỗ xe hoặc Thang máy), rồi nhập điểm tự chấm trung thực thang 1–4 vào hàm <code>score_candidate()</code> trong <code>04-lld-concurrency-and-rubric.py</code> để tìm trục yếu nhất trước khi bước sang <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-5-lab">Bài 4.5 — Lab chương 4</a>.</li>
</ol>
<p><strong>Đạt khi:</strong> cả 4 tệp demo đều in dòng <code>OK .../..</code> xanh sạch, chiến lược <code>WeekendFlatPricingStrategy</code> bạn tự thêm vượt qua 2 assert mới mà không sửa <code>ParkingLot</code>, và bạn ghi lại được điểm 6 trục nền đầu tiên cùng 1 trục thấp nhất cần tập trung sửa ở Lab chương 4.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">OOD / LLD (Thiết kế hướng đối tượng / Thiết kế mức thấp)</span><span class="v">Thiết kế lớp, giao diện, chuyển trạng thái và bất biến bên trong một dịch vụ thay vì vẽ các hộp máy chủ phân tán.</span></div>
<div class="kv"><span class="k">SOLID Principles (Năm nguyên lý thiết kế SOLID)</span><span class="v">Năm nguyên tắc (SRP, OCP, LSP, ISP, DIP) giúp mã gắn kết, dễ mở rộng và dễ kiểm thử khi yêu cầu thay đổi.</span></div>
<div class="kv"><span class="k">Strategy Pattern (Mẫu chiến lược)</span><span class="v">Đóng gói một quy tắc hay thay đổi (tính phí, chọn ô, điều phối thang máy, phạt trễ hạn) sau một giao diện chung để thay nóng.</span></div>
<div class="kv"><span class="k">Composition over Inheritance (Ưu tiên hợp thành hơn kế thừa)</span><span class="v">Ghép các đối tượng hành vi nhỏ (has-a) thay vì dựng cây lớp con chồng chéo (is-a) dễ vỡ khi thêm tổ hợp mới.</span></div>
<div class="kv"><span class="k">Domain Invariant (Bất biến nghiệp vụ)</span><span class="v">Quy tắc bắt buộc luôn đúng ở mọi thời điểm (vd mỗi ô chứa tối đa 1 xe; vé đã thanh toán không được đóng lần hai).</span></div>
<div class="kv"><span class="k">Anemic Domain Model (Mô hình miền thiếu máu)</span><span class="v">Lỗi thiết kế khi các lớp chỉ chứa dữ liệu và getter/setter rỗng còn toàn bộ logic dồn hết vào một lớp Manager khổng lồ.</span></div>
<div class="kv"><span class="k">TOCTOU Race Condition (Tranh chấp kiểm-rồi-dùng)</span><span class="v">Lỗi đồng thời khi hai luồng/request cùng vượt qua bước kiểm tra còn hàng trước khi bên nào kịp ghi trạng thái đã lấy.</span></div>
<div class="kv"><span class="k">LOOK / SCAN Scheduling (Lập lịch quét thang máy)</span><span class="v">Thuật toán phục vụ hết các tầng theo chiều di chuyển hiện tại trước khi quay đầu, giảm mạnh quãng đường chạy thừa.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><strong>Giữ đúng đồng hồ 5 bước cho vòng LLD 45 phút:</strong> 6 phút chốt phạm vi/bất biến → 7 phút thực thể/trạng thái → 8 phút giao diện Strategy → 16 phút code khung chạy được + assert → 5 phút gỡ bẻ lái/đồng thời (+ 3 phút hỏi đáp).</li>
<li><strong>Mô hình hoá đúng thực tế nghiệp vụ:</strong> đặt luật bảo vệ bất biến ngay trong đối tượng sở hữu (<code>ParkingSpot.assign()</code>, <code>ParkingTicket.close()</code>) và luôn tách danh mục chung (<code>Book</code> / <code>EquipmentModel</code>) khỏi bản sao vật lý (<code>BookItem</code> / <code>EquipmentUnit</code>).</li>
<li><strong>Nói SOLID bằng tình huống đổi yêu cầu:</strong> không đọc thuộc sách giáo khoa — chỉ thẳng cách Strategy, giao diện nhỏ và tiêm đồng hồ/phụ thuộc giúp mở rộng không sửa mã lõi và viết test trong 30 giây.</li>
<li><strong>Code khung nhanh theo kiểu Interface-First:</strong> chốt enum và giao diện chính sách trong 3 phút đầu, cài trọn 1 luồng trái tim có tiêm phụ thuộc, rồi chạy ngay 3–4 assert ca biên thay vì mất giờ cho getter/setter.</li>
<li><strong>Luôn chốt ranh giới đồng thời và mở rộng nhiều máy:</strong> hiểu rõ <code>threading.Lock</code> chặn TOCTOU trong 1 tiến trình, JS vẫn có race condition giữa các lệnh <code>await</code>, và khi ra nhiều server thì đẩy khoá xuống tầng PostgreSQL sau giao diện Repository.</li>
<li><strong>Bước tiếp theo:</strong> ghép cả HLD (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-2-khung-45">4.2</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-3-de-mau">4.3</a>) và LLD (4.4) trong <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-5-lab">Bài 4.5 — Lab chương 4</a>; đào sâu thiết kế lớp tại khoá <a href="/courses/software-architecture">Kiến trúc phần mềm</a>, <a href="/courses/doc-code-cu-va-refactor">Đọc code cũ &amp; Refactor</a> cùng lộ trình <a href="/roadmap/backend">Backend</a> và <a href="/roadmap/software-architect">Software Architect</a>.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — Chuẩn bị phỏng vấn SDE II</span><span class="lc-sub">Trang chính thức của Amazon nêu rõ yêu cầu vòng Logical and Maintainable Coding và Object-Oriented Design.</span></span>
</a>
<a class="link-card" href="https://careers.microsoft.com/v2/global/en/hiring-tips" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Mẹo chuẩn bị phỏng vấn</span><span class="lc-sub">Tài liệu chính thức của Microsoft về làm rõ yêu cầu, thiết kế mã dễ bảo trì và trình bày đánh đổi thành tiếng.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">System Design Primer (có mục Object-Oriented Design)</span><span class="lc-sub">Kho tài liệu mã nguồn mở uy tín gồm cả thiết kế hệ thống mức cao lẫn các bài luyện thiết kế hướng đối tượng kinh điển.</span></span>
</a>
<a class="link-card" href="https://www.techinterviewhandbook.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Tech Interview Handbook</span><span class="lc-sub">Hướng dẫn có cấu trúc về tín hiệu chấm mã dễ bảo trì và chuẩn bị các vòng kỹ thuật big tech.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Python 3 (abc, dataclasses, threading)</span><span class="lc-sub">Tra cứu nhanh lớp trừu tượng ABC, dataclasses, enum và threading.Lock dùng trong các demo Python của bài.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.5 — 🧪 Lab 4: Chapter 4 System Design & OOD audit on LabFlow Smart Locker & Milestone 4|||4.5 — 🧪 Lab 4: Tổng hợp System Design & OOD trên LabFlow Smart Locker & Mốc 4",
      slug: "pvbt-4-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tổng hợp trọn Chương 4 (4.1–4.4) qua lab thực hành sửa bộ kiểm toán buổi thiết kế 45 phút và ước lượng tải đỉnh bằng NumPy, vá bốn lỗi HLD/LLD trên hệ LabFlow Smart Locker (Token Bucket phân tuyến, cấp tủ nguyên tử + Idempotency-Key + HOLD TTL, Full Jitter + hộp cát non-prod, OOD Interface-First + khoá 30 luồng) bằng Node.js/Python, và chốt Mốc dự án 4 qua cổng kiểm 7 chốt.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.5 · Lab &amp; Course Project Milestone 4</span>
<h2>Synthesize Chapter 4 System Design &amp; OOD/LLD on LabFlow Smart Locker &amp; lock in Milestone 4</h2>
<p class="lead">Reading a 45-minute framework or sketching one clean diagram on paper feels calm until an interviewer pivots the scale 50×, kills Redis mid-sentence, and asks you to code the core class thread-safely in ten minutes. In this lab you will audit and repair a broken <strong>LabFlow Smart Locker &amp; Kit Checkout</strong> system across all four Chapter 4 pillars—pacing &amp; capacity math (NumPy), HLD resilience (Node.js), OOD/LLD Interface-First concurrency (Python)—and lock in <strong>Course Project Milestone 4</strong> through an automated 7-gate validator.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design 1.1</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">5.1</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">6.4</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">9.2</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">IT Interview Prep 7.3</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">4.5</a>, <a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design 5.1</a>, and <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-4-danh-doi">Software Architecture 1.4</a>: you already know the building blocks (rate limiters, notification queues, double-booking locks, idempotency keys, OOP basics, and trade-off reasoning). This lab does not re-teach those fundamentals; it fuses all four lessons of Chapter 4 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-1-neu-da-hoc-sysd">4.1</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-2-khung-45">4.2</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-3-de-mau">4.3</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-4-object-design">4.4</a>) under interview pressure on a brand-new module of LabFlow.</p></div>

<h3>1. Context &amp; lab scenario: why isolated design skills crack when an interview combines HLD and LLD</h3>
<p>Think of a real driving test versus practicing parking alone in an empty lot. In isolation, you already know how to check requirements, calculate QPS, draw a queue, or write an interface. In a real Big-Tech or regional-tech design loop (Amazon/AWS, Google, Microsoft, Meta, Shopee, Grab), those skills are tested <em>together</em> under a ticking 45-minute clock: you must pace 7 steps, absorb a live steering pivot without freezing, defend edge failures on a virtual whiteboard, and sometimes drop straight into clean, thread-safe object-oriented code.</p>
<p>To avoid reusing any example from earlier lessons (TaskHub lease/heartbeat in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-1-neu-da-hoc-sysd">4.1</a>, IoT telemetry ingestion in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-2-khung-45">4.2</a>, room booking in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-3-de-mau">4.3</a>, or Parking Lot / Elevator / Library in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-4-object-design">4.4</a>), this lab puts you in front of a fresh, realistic module from the <strong>LabFlow</strong> capstone project: <strong>LabFlow Smart Locker &amp; IoT Kit Checkout</strong>. Students reserve an IoT hardware kit (ESP32 sensor board, Raspberry Pi lab box, or oscilloscope kit) on the mobile app, scan a QR code at a campus smart locker bank to claim a fitting compartment, unlock the door within a 3-minute hold window, receive reminders, and drop the kit back into a locker after class.</p>
<p>Your teammate built an interview self-auditor and a prototype simulation for LabFlow Smart Locker, but both have hidden flaws that would trigger an immediate <em>No-Hire</em> signal under questioning. Your mission is to run the buggy starter files, diagnose every failure with hard evidence, fix all of them, and package your own <strong>Course Project Milestone 4</strong>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pillar 4.1</span><span class="lz-t">Pacing, Pivots &amp; Level</span><span class="lz-d">Enforce hard gates (HLD done by min 26, deep dive ≥ 10m, closing ≥ 4m) and absorb a 4-minute live pivot.</span></div>
  <div class="lz-step"><span class="lz-k">Pillar 4.2</span><span class="lz-t">7-Step 45-Min &amp; Sensitivity</span><span class="lz-d">Compute peak shift-change QPS (not flat daily average), DB overhead (2.5×), and 4 sensitivity tiers.</span></div>
  <div class="lz-step"><span class="lz-k">Pillar 4.3</span><span class="lz-t">HLD Grilling Defense</span><span class="lz-d">Fix 2× rate-limit boundary leaks, fail-open/fail-closed split, atomic slot holds, idempotency, jitter, and non-prod sandbox.</span></div>
  <div class="lz-step"><span class="lz-k">Pillar 4.4</span><span class="lz-t">OOD / LLD &amp; Concurrency</span><span class="lz-d">Split KitModel vs PhysicalKitUnit, program to ABC interfaces (OCP — Open/Closed; DIP — Dependency Inversion Principle, depending on abstractions rather than concrete classes), and guard 30 racing threads with a lock.</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Edge &amp; Rate Limiter</span><span class="lz-v">Token Bucket per student/IP (stops 2× boundary bursts); Redis outage → fail-closed 503 on <code>CLAIM_SLOT</code>, fail-open with local soft cap on <code>RETURN_KIT</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">API &amp; Idempotency Layer</span><span class="lz-v">Express/TypeScript API requiring <code>Idempotency-Key</code> on <code>POST /v1/lockers/holds</code> so flaky campus Wi-Fi retries never reserve two compartments.</span></div>
  <div class="lz-layer"><span class="lz-k">Domain OOD / LLD Layer</span><span class="lz-v"><code>SmartLockerService</code> depends only on interfaces (<code>SlotAllocationStrategy</code>, <code>OverdueFeePolicy</code>, <code>NotificationGateway</code>); separates <code>KitModel</code> from <code>PhysicalKitUnit</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Atomic Storage &amp; Lanes</span><span class="lz-v">PostgreSQL <code>SELECT ... FOR UPDATE SKIP LOCKED</code> + 180s <code>HOLD</code> TTL; lane-separated Push/Email queues with Full Jitter retry + mandatory Non-Prod Sandbox Guard.</span></div>
</div>

<h3>2. Required deliverables (5 tasks to complete)</h3>
<ol>
  <li><strong>Task 1 — Fix the 45-Minute Interview &amp; Capacity Auditor (Python + NumPy):</strong> Repair <code>01-starter-design-audit.py</code> into <code>03-solution-design-audit.py</code>. Replace the naive unweighted average with weighted 6-axis scoring plus 4 fatal gates (HLD ≤ 26m, Deep Dive ≥ 10m, Closing ≥ 4m, no axis &lt; 2.0). Replace flat daily QPS with explicit-assumption shift-change peak QPS, 2.5× DB index/WAL (Write-Ahead Log) and MVCC (Multi-Version Concurrency Control) storage inflation, a 4-scenario sensitivity matrix (1 campus → 50 campuses → exam-week 10× burst → 200-campus regional peak), and a seeded 2,000-session Monte Carlo pacing check (<code>seed=42</code>).</li>
  <li><strong>Task 2 — Fix the HLD Grilling Failures on LabFlow Smart Locker (Node.js):</strong> Repair Bugs A, B, and C from <code>02-starter-smartlocker-sim.mjs</code> into <code>04-solution-smartlocker-hld.mjs</code>:
    <ul>
      <li><em>Fix A:</em> Token Bucket stopping the 2× window-edge burst (≤ 11/20 passed in 100ms instead of 20/20) plus route-aware Redis outage behavior (<code>503</code> for <code>CLAIM_SLOT</code>, <code>200</code> with local soft cap for <code>RETURN_KIT</code>).</li>
      <li><em>Fix B:</em> Atomic slot allocation + <code>Idempotency-Key</code> replay returning the same <code>holdId</code> + strict 180-second <code>HOLD</code> expiry check rejecting late confirm at <code>t = 181s</code> with <code>409</code> and releasing the compartment for the next student.</li>
      <li><em>Fix C:</em> Lane-separated Push/Email queues, mandatory non-prod sandbox guard (0 real emails sent in <code>staging</code>), and seeded Exponential Backoff + Full Jitter (<code>baseDelaySec = 4</code>) cutting retry peak from 1,000 req/s to below 400 req/s, plus <code>OK 10/10</code> assertions and a 5,000-claim benchmark.</li>
    </ul>
  </li>
  <li><strong>Task 3 — Build the Interface-First OOD / LLD Engine &amp; Concurrency Proof (Python):</strong> Repair Bug D into <code>05-solution-smartlocker-lld.py</code>. Separate <code>KitModel</code> (catalog), <code>PhysicalKitUnit</code> (serialized hardware), and <code>LockerCompartment</code> (physical door). Define ABC interfaces for allocation, overdue fee calculation, and notifications. Prove OCP by hot-swapping <code>ExamGraceFeePolicy</code> without modifying <code>SmartLockerService</code>, quarantine damaged returns as <code>DAMAGED</code>, and prove thread safety across 30 racing threads (<code>UnsafeLocker</code> double-assigns 30/30 vs <code>ThreadSafeLocker</code> strictly 1/30).</li>
  <li><strong>Task 4 — Map the In-Process Lock to Production PostgreSQL + TypeScript Contracts:</strong> Write the clean TypeScript interface signatures (Interface-First 3-minute habit) and PostgreSQL <code>SELECT ... FOR UPDATE SKIP LOCKED</code> transaction showing how your single-process lock scales safely across multiple Node.js backend pods.</li>
  <li><strong>Task 5 — Package &amp; Verify Course Project Milestone 4:</strong> Assemble your 3 System Design briefs + 1 OOD/LLD spec for your registered track (A–E) and verify it passes all 7 automated gates in <code>06-milestone4-validator.mjs</code>.</li>
</ol>

<h3>3. Starter code — run both files first to see every hidden failure</h3>
<p>Before writing a single fix, run both starter scripts on your machine so you can witness every failure with your own eyes. Notice how realistic these bugs look at a quick glance—none of them crash with a syntax error, yet every single one destroys a real design interview or production rollout.</p>
<pre><code class="language-python"># chay/pvbt-4-5-lab/01-starter-design-audit.py (INTENTIONALLY BUGGY)
import numpy as np

WEIGHTS = np.array([0.12, 0.12, 0.14, 0.16, 0.28, 0.18])


def buggy_score_session(scores, hld_done_min, deep_dive_min, closing_min):
    # BUG 1: Naive mean hides late HLD (36m), short deep dive (5m), and S7 = 1.0!
    scores_arr = np.array(scores, dtype=float)
    avg = float(np.mean(scores_arr))
    verdict = "PASS_MID" if avg &gt;= 2.8 else ("PASS_NEW_GRAD" if avg &gt;= 2.4 else "NO_HIRE")
    return {"avg": round(avg, 2), "verdict": verdict}


def buggy_estimate_locker_load(campuses, lockers_per_campus, checkouts_per_locker_day):
    # BUG 2: Uses 24-hour flat average QPS (misses 15-min shift-change spike)
    # BUG 3: Raw payload only (ignores 2.5x DB index + WAL + MVCC overhead)
    total_lockers = campuses * lockers_per_campus
    daily_events = total_lockers * checkouts_per_locker_day * 2
    avg_qps = daily_events / 86400.0
    storage_30d_gb = (daily_events * 512 * 30) / (1024 ** 3)
    return {
        "total_lockers": total_lockers,
        "daily_events": daily_events,
        "qps_reported": round(avg_qps, 2),
        "storage_30d_gb": round(storage_30d_gb, 3),
    }</code></pre>
<p>Run <code>.venv/bin/python chay/pvbt-4-5-lab/01-starter-design-audit.py</code> (real output measured on the authoring machine, macOS arm64, Python 3.14.6):</p>
<div class="out">=== STARTER AUDIT (BUGGY) — LabFlow Smart Locker 45-min Interview ===
Candidate A (HLD at 36m, S7=1.0) -&gt; naive avg=2.92 verdict=PASS_MID (WRONG: hides fatal gates!)
50-campus pivot (buggy flat avg) -&gt; lockers=10000 | events/day=240000 | qps=2.78 req/s | 30d_storage=3.433 GB (WRONG: underestimates peak burst &amp; DB overhead!)</div>

<p>Now inspect and run the Node.js starter simulation <code>02-starter-smartlocker-sim.mjs</code> exposing all four HLD + OOD bugs at once:</p>
<pre><code class="language-javascript">// chay/pvbt-4-5-lab/02-starter-smartlocker-sim.mjs (INTENTIONALLY BUGGY)
// BUG A: Fixed-window rate limiter (2x edge leak) + blind fail-closed on RETURN_KIT
class BuggyRateLimiter {
  constructor(limitPerSec) { this.limit = limitPerSec; this.buckets = new Map(); this.redisDown = false; }
  allow(userId, nowMs, routeType) {
    if (this.redisDown) return { allowed: false, code: 503, reason: 'REDIS_DOWN_BLOCK_ALL' };
    const secWindow = Math.floor(nowMs / 1000);
    const key = &#96;&#36;{userId}:&#36;{secWindow}&#96;;
    const count = (this.buckets.get(key) ?? 0) + 1;
    this.buckets.set(key, count);
    return count &gt; this.limit
      ? { allowed: false, code: 429, reason: 'FIXED_WINDOW_LIMIT' }
      : { allowed: true, code: 200, reason: 'OK' };
  }
}

// BUG B: Stale snapshot check-then-assign + no Idempotency-Key on retry
class BuggyLockerAllocator {
  constructor(slotIds) { this.slots = new Map(slotIds.map((id) =&gt; [id, { status: 'FREE', holder: null }])); }
  claimBatchConcurrently(requests) {
    const freeSnapshot = [...this.slots.entries()].filter(([, s]) =&gt; s.status === 'FREE');
    return requests.map((req) =&gt; {
      if (freeSnapshot.length === 0) return { studentId: req.studentId, ok: false, slotId: null };
      const [slotId] = freeSnapshot[0]; // All concurrent scanners grab the same slot!
      this.slots.set(slotId, { status: 'HELD', holder: req.studentId });
      return { studentId: req.studentId, ok: true, slotId };
    });
  }
  claimSingleRetry(studentId) {
    for (const [id, s] of this.slots.entries()) {
      if (s.status === 'FREE') { this.slots.set(id, { status: 'HELD', holder: studentId }); return { ok: true, slotId: id }; }
    }
    return { ok: false, slotId: null };
  }
}

// BUG C: No non-prod sandbox guard + synchronized retry storm at t=1,2,3,4
// BUG D: Hardcoded if/else fee switch that crashes on EXAM_WEEK_GRACE</code></pre>
<p>Run <code>node chay/pvbt-4-5-lab/02-starter-smartlocker-sim.mjs</code> (real output on macOS arm64, Node.js v26.8.1):</p>
<div class="out">=== STARTER SIM (BUGGY) — LabFlow Smart Locker ===
Bug A (RateLimit): passedIn100ms=20/20 (2x BOUNDARY LEAK!) | returnDuringOutage=503 (BLOCKED!)
Bug B (Allocator): LK-01 doubleAssignedTo=5/5 students | retrySlots=[LK-01, LK-02] (DUPLICATE LOCK!)
Bug C (Notif): env=staging realEmailsSent=1 (SANDBOX LEAK!) | retryPeak=1000 req/s
Bug D (OOD/OCP): Unsupported role/policy: EXAM_WEEK_GRACE (REQUIRES MODIFYING CORE!)</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Trusting flat daily QPS averages and unweighted rubric scores.</strong> Look at Candidate A above: an unweighted mean of 2.92 looks like a Mid-Level pass, even though finishing HLD at minute 36 left zero real deep dive and skipping risks earned S7 = 1.0. Likewise, dividing 240,000 daily locker events by 86,400 seconds gives a sleepy <code>2.78 req/s</code>—hiding the <code>320.0 req/s</code> shift-change burst (115× higher!) and the <code>2,666.7 req/s</code> exam-week spike. Always apply hard pacing gates and compute peak burst QPS from explicit behavioral assumptions.</p></div>

<h3>4. Three-tier hints (attempt first; unlock one tier at a time)</h3>
<p>Try repairing the files yourself before reading the reference solutions below. Follow these three tiers in order only when you get stuck:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tier 1 — Direction (where to look)</div><div class="lz-nsub">In Part 1, check the difference between 24-hour flat time (86,400s) and concentrated 15-minute campus shift windows (900s), and ask why a single fatal gate overrides a high mean. In Part 2, list what happens when requests straddle <code>t = 950ms</code> and <code>t = 1050ms</code>, when two scanners read the same free list, and when 1,000 retries pick the exact same second. In Part 3, separate the catalog description from each physical kit box and replace <code>if/else</code> branches with injected strategy objects.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tier 2 — Formulas &amp; exact contracts</div><div class="lz-nsub"><strong>Peak QPS:</strong> <code>shift_qps = (daily_events × shift_share) / 900</code>, then <code>peak_qps = shift_qps × burst_multiplier</code>. <strong>30-day DB storage:</strong> <code>(daily_events × 512 × 2.5 × 30) / 1024³</code>. <strong>Rate limiter:</strong> refill tokens continuously via <code>min(capacity, tokens + elapsedSec × refillPerSec)</code>; branch on <code>routeType === 'RETURN_KIT'</code> when <code>redisDown</code> is true. <strong>Jitter trap:</strong> if you bucket retries in whole seconds and set <code>baseDelaySec = 1</code>, attempt 0 still lands 100% of jobs on second 1—start with <code>baseDelaySec = 4</code> (or millisecond buckets) so attempt 0 spreads immediately.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tier 3 — Near-solution architecture blueprint</div><div class="lz-nsub">In <code>04-solution-smartlocker-hld.mjs</code>, call <code>reapExpired(nowMs)</code> at the top of both <code>claimSlot</code> and <code>confirmPickup</code>, store responses keyed by <code>studentId:idempotencyKey</code>, and reject any confirm at <code>nowMs &gt;= expiresAt</code> with <code>409</code>. In <code>05-solution-smartlocker-lld.py</code>, define three <code>ABC</code> classes (<code>SlotAllocationStrategy</code>, <code>OverdueFeePolicy</code>, <code>NotificationGateway</code>), pick the smallest <code>AVAILABLE</code> compartment with <code>size.value &gt;= model.required_size.value</code>, and wrap both <code>checkout_kit</code> and <code>return_kit</code> in <code>with self._lock:</code>.</div></div></div>
</div>

<h3>5. Grading rubric (10 points total)</h3>
<p>Grade your work honestly against concrete, runnable outputs—never by "feeling ready":</p>
<table>
  <thead>
    <tr><th>Criterion</th><th>Max pts</th><th>Evidence required to earn full marks</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Weighted rubric + 4 fatal gates + Monte Carlo (<code>03</code>)</strong></td><td>2.0</td><td>Candidate A flagged <code>NO_HIRE_GATE_FAIL</code> with all 4 gates listed; hand-checked weighted score <code>2.77</code> matches NumPy; Monte Carlo (<code>seed=42</code>) shows balanced pacing (HLD ~21m) passing &gt; 70% vs overbuild/skip &lt; 5%.</td></tr>
    <tr><td><strong>2. Explicit-assumption capacity &amp; 4-tier sensitivity (<code>03</code>)</strong></td><td>1.5</td><td>All 4 scenarios (1 → 50 → Exam 10× → 200 campuses) compute peak QPS, bandwidth, 2.5× DB storage, 5-min outage queue buffer, and clear architecture tier transitions.</td></tr>
    <tr><td><strong>3. HLD fixes: Token Bucket, Atomic Hold, Jitter &amp; Sandbox (<code>04</code>)</strong></td><td>2.5</td><td><code>OK 10/10</code> passes; 100ms burst capped at ≤ 11/20; Redis outage splits <code>503/200</code>; idempotent replay returns same <code>holdId</code>; 181s confirm returns <code>409</code>; staging sends <code>0</code> real emails; Full Jitter drops peak &gt; 2.5×; 5,000-claim benchmark has <code>0</code> double-assigns.</td></tr>
    <tr><td><strong>4. OOD/LLD Interface-First + 30-thread concurrency (<code>05</code>)</strong></td><td>2.0</td><td><code>OK 10/10</code> passes; <code>KitModel</code> separated from <code>PhysicalKitUnit</code>; <code>ExamGraceFeePolicy</code> hot-swapped with zero edits to <code>SmartLockerService</code>; <code>DAMAGED</code> quarantined; 30-thread race proves <code>UnsafeLocker &gt; 1</code> vs <code>ThreadSafeLocker === 1</code>.</td></tr>
    <tr><td><strong>5. Course Project Milestone 4 kit verified (<code>06</code>)</strong></td><td>2.0</td><td>Your own Milestone 4 JSON passes <code>7/7 checks passed</code> (3 distinct System Designs with 7 steps, explicit <code>[ASSUMPTION]</code> estimates, 3-beat pivots, 1 OOD/LLD spec, 4-zone whiteboard, and 45-min recording proof).</td></tr>
  </tbody>
</table>

<h3>6. What if…? &amp; The adversary angle (real incidents + defenses)</h3>
<p>In a Big-Tech design loop, the strongest signal appears in the last 10 minutes when you proactively stress-test your own design with "what if…?" scenarios and attacker thinking:</p>
<ul>
  <li><strong>What if a locker bank loses campus Wi-Fi for 5 minutes right when 200 students try to return IoT kits before class ends?</strong> If the locker kiosk requires a synchronous cloud round-trip to unlock a return door, students get stuck in a hallway queue and leave kits on the floor. Defense: cache signed offline return tokens on the local locker controller for already-checked-out serial numbers, accept the return locally into a durable outbox, and reconcile with PostgreSQL via <code>Idempotency-Key</code> when Wi-Fi returns (our S3 capacity table shows why knowing the 5-minute buffer size matters!).</li>
  <li><strong>What if the backend scales from 1 Node.js container to 4 containers behind nginx?</strong> An in-process <code>threading.Lock</code> (Python) or single-threaded JavaScript event loop no longer protects shared compartments across containers. Defense: keep the OOD domain service unchanged and move the mutual-exclusion boundary into PostgreSQL using <code>SELECT ... FOR UPDATE SKIP LOCKED</code> inside one transaction (shown in Reference Solution Part 4), or a unique partial index on active holds.</li>
  <li><strong>What if a scheduled notification job takes 140 seconds synchronously inside an HTTP endpoint behind Cloudflare?</strong> From the sample operating constraints of <code>notes.example</code>, Cloudflare drops requests exceeding ~100–125 seconds with HTTP <strong>524</strong>. Defense: return <code>202 Accepted</code> immediately, enqueue onto lane-separated Push/Email queues, and process asynchronously with idempotent consumers.</li>
  <li><strong>The adversary angle — QR scraping, locker hoarding, and staging-to-production leaks:</strong>
    <ul>
      <li><em>Locker-hoarding bot:</em> A malicious script calls <code>POST /v1/lockers/holds</code> with rotating <code>Idempotency-Key</code> values at 07:29:59 to reserve all 200 ESP32 kits for 3 minutes, locking out real students. <strong>Defense:</strong> combine per-student active-hold limits (max 1 active hold per student enforced by a DB partial unique index), per-IP/student Token Bucket rate limiting, and signed short-lived QR challenges rotating every 30 seconds at the physical locker screen.</li>
      <li><em>Sample incident #1 — <code>notes.example</code> non-prod leak (02/05/2026):</em> Running dev/test scripts locally with live credentials polluted the production R2 bucket with 64 test files and sent real automated report emails that bounced against fake addresses. <strong>Defense built into this lab:</strong> <code>SafeNotificationDispatcher</code> and <code>SandboxNotificationGateway</code> (DIP) default to a local sandbox interceptor whenever <code>env !== 'production'</code>—never rely on "remembering not to run tests against prod."</li>
      <li><em>Sample incident #2 — <code>notes.example</code> concurrent release race (11–12/03/2026) &amp; racing deploys (23/01 &amp; 26/01/2026):</em> Parallel triggers caused 11 version bumps in 4.5 hours and overlapping builds because GitHub Actions <code>concurrency:</code> only queues runs instead of rejecting duplicate releases; earlier racing deploys caused HTTP 500 schema mismatches and <code>Exited (137)</code> orphan containers. <strong>Lesson for design interviews:</strong> queuing is not deduplication—atomic state checks plus idempotency keys are mandatory.</li>
      <li><em>Real incident #3 — GitLab.com database outage (31/01/2017, official postmortem 10/02/2017):</em> Under heavy load and replication lag, an engineer accidentally wiped the wrong database directory and discovered multiple backup paths had silently failed. <strong>Lesson for Step 7 (Risks &amp; Trade-offs):</strong> never end a System Design saying "we take daily backups"—specify regular restore drills, clear primary/replica safeguards, and observable lag alerts.</li>
    </ul>
  </li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Whole-second jitter collapse and blind fail-closed outages.</strong> Two subtle traps bite candidates who memorize buzzwords without testing math: (1) If you discretize retry delays into whole seconds and set <code>baseDelaySec = 1</code>, then <code>ceil(rand() × 1)</code> equals <code>1</code> for 100% of failed jobs—producing a 1,000 req/s synchronized spike on retry #1 despite claiming "Full Jitter"! Start at <code>baseDelaySec = 4</code> (or use millisecond resolution). (2) Setting every route to fail-closed when Redis goes down sounds "safe," until you trap students trying to <em>return</em> expensive lab hardware. Always split fail-closed (create new hold / spend AI budget) from fail-open with local soft caps (return hardware / read-only non-critical status).</p></div>

<h3>How companies actually do this</h3>
<p>Official hiring documentation from Amazon (<code>sde-ii-interview-prep</code>), Meta (<code>swe-prep-onsite</code>), Google (<code>how-we-hire</code>), and the Google SRE Workbook (<em>Non-Abstract Large System Design</em>) emphasizes the same reality behind the curtain:</p>
<ul>
  <li><strong>Rubric signals beat memorized architectures:</strong> Interviewers write structured feedback right after the session across concrete dimensions—scoping ambiguity, explicit-assumption math, clean API/data boundaries, handling live pivots, deep-diving one bottleneck, and calling out failure modes. A neat drawing copied from memory collapses the moment the interviewer changes one constraint.</li>
  <li><strong>Fatal gates matter more than shining in one corner:</strong> Spending 35 minutes polishing a microservice diagram while leaving 3 minutes for bottlenecks and 0 minutes for trade-offs or failure modes produces weak or missing signals on the heaviest rubric axes—exactly what our <code>03-solution-design-audit.py</code> gate check models.</li>
  <li><strong>HLD and LLD expectations shift by level:</strong> New Grad / SDE I loops often test either scoped HLD or OOD/LLD (like our Smart Locker classes and concurrency lock) where clean boundaries, working code, and edge-case thinking shine. Mid-Level / SDE II loops expect you to drive the 45-minute clock yourself, recalculate when pivoted, and connect code-level invariants to distributed storage (like <code>SKIP LOCKED</code>, Outbox, and fail-open/fail-closed policies).</li>
  <li><strong>Blameless operational honesty is a strength:</strong> Citing lessons you lived through yourself (Minh would cite <code>notes.example</code>'s 02/05/2026 sandbox fix or 10/03/2026 glibc/musl 502 smoke-test lesson—without fabricating user counts) signals production maturity far better than textbook buzzwords.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher — "Why did you separate <code>KitModel</code> from <code>PhysicalKitUnit</code> and <code>LockerCompartment</code> instead of putting a <code>quantity</code> integer on <code>KitModel</code>?"</strong>
    <br /><em>Short sample answer:</em> "A counter only tells me 5 ESP32 kits exist, not which specific locker door holds a working unit versus one returned with a broken pin. Splitting catalog metadata from serialized physical units and physical doors lets me quarantine one <code>DAMAGED</code> unit without blocking the other 4, and enforce size-fitting rules cleanly."
    <br /><em>Follow-up "why" question:</em> "What happens if a student returns an ESP32 kit into a <code>LARGE</code> compartment instead of a <code>SMALL</code> one—how does your allocation strategy handle that?"
    <br /><em>Common mistake:</em> Keeping a single <code>stock_count</code> field and realizing mid-code that you cannot track which physical door to unlock or which borrower broke unit <code>SN-101</code>.</li>
  <li><strong>New Grad — "Your 50-campus Locker estimate gave 2.78 req/s daily average—why didn't you stop there and just use a tiny unindexed table?"</strong>
    <br /><em>Short sample answer:</em> "Campus lab usage isn't uniform across 24 hours; if 40% of checkouts cluster inside a 15-minute shift change with a 3× burst, peak load hits 320 req/s—over 100× the flat average—and exam week can push it past 2,600 req/s. Designing for the flat average would fail right when students actually need the lockers."
    <br /><em>Follow-up "why" question:</em> "Why did you multiply raw event payload by 2.5× when estimating 30-day PostgreSQL storage?"
    <br /><em>Common mistake:</em> Calculating only <code>daily_events / 86400</code> and forgetting indexes, WAL, and MVCC bloat.</li>
  <li><strong>Mid-Level (1–2 years) — "Walk me through the exact race condition if a student's pickup confirmation arrives at second 181 right as the 180-second HOLD reaper runs."</strong>
    <br /><em>Short sample answer:</em> "Both the reaper and the confirm endpoint must contend on the same row lock (or atomic conditional update <code>WHERE status = 'HELD' AND hold_id = $1 AND expires_at &gt; NOW()</code>). That way either the confirm wins atomically and transitions to <code>CHECKED_OUT</code> before expiry, or the row is already expired and returns <code>409</code>—never unlocking a door that was just re-assigned to another student."
    <br /><em>Follow-up "why" question:</em> "What if the physical locker door solenoid unlocks, but the HTTP response back to the mobile app drops on flaky Wi-Fi?"
    <br /><em>Common mistake:</em> Running an in-memory timer in one Node.js pod without a database-level conditional state guard.</li>
  <li><strong>Senior / 3+ years — "If Redis goes down during peak shift change across 200 campuses, should your Smart Locker gateway fail-open or fail-closed—and what is the blast radius of your choice?"</strong>
    <br /><em>Short sample answer:</em> "I split the policy by route risk. <code>CLAIM_SLOT</code> fails closed (<code>503</code>) or degrades to strict DB-level admission so bots cannot drain hardware inventory or overload PostgreSQL. <code>RETURN_KIT</code> fails open with a bounded per-pod local token bucket so students are never trapped holding equipment, while preserving a hard ceiling against DDoS."
    <br /><em>Follow-up "why" question:</em> "How do you prevent a retry storm from 200 locker kiosks the exact second Redis recovers?"
    <br /><em>Common mistake:</em> Giving a one-word "fail-open" or "fail-closed" answer without separating routes by business impact or bounding recovery retries with jitter.</li>
</ol>

<h3>🛠 Course Project Milestone 4 — Three Estimated System Designs + One Interface-First OOD/LLD Spec</h3>
<p>In <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-8-bat-dau-tai-day">Lesson 0.8</a>, you registered your long-term track (A, B, C, D, or E) for <strong>Your Big-Tech Application Kit</strong>. Milestone 4 builds the core System Design &amp; OOD portfolio you will later stress-test in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-2-mock-design">Lesson 11.2 (45-min System Design Mock)</a> and assemble in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-1-ho-so">Lesson 12.1</a>.</p>

<table>
  <thead>
    <tr><th>Registered Track (from Lesson 0.8)</th><th>3 System Design Briefs (with explicit estimates &amp; pivots)</th><th>1 OOD / LLD Interface-First Spec</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Track A — Backend / Fullstack New Grad</strong></td><td>(1) AI Gateway Rate Limiter (<code>notes.example</code> pattern), (2) LabFlow Multi-Channel Notification Service, (3) LabFlow Smart Locker or Room Booking</td><td>LabFlow Smart Locker &amp; Kit Checkout (or Parking Lot / Library) with 3 interfaces + concurrency lock</td></tr>
    <tr><td><strong>Track B — DevOps / SRE / Cloud</strong></td><td>(1) Zero-Downtime Container Deploy &amp; Smoke-Test Pipeline, (2) LabFlow IoT Telemetry Ingestion, (3) Rate Limiter with Edge Fail-Open/Fail-Closed</td><td>Health-Check &amp; Circuit-Breaker Controller with injectable Probe/Fallback strategies + thread-safe state transitions</td></tr>
    <tr><td><strong>Track C — AI / ML Engineer (Product)</strong></td><td>(1) Multi-Provider LLM Gateway with Cost Ceilings &amp; Circuit Breaker (<code>notes.example</code>), (2) Async AI Job &amp; Streaming Proxy (avoiding Cloudflare 524), (3) TaskHub AI Agent Lease Orchestrator</td><td>Task-to-Model Router &amp; Budget Guard with injectable Provider/TokenCounter/Fallback policies</td></tr>
    <tr><td><strong>Track D — Remote / Relocation</strong></td><td>Pick the 3 briefs matching your target role abroad (all written cleanly in English, ready for 45-min spoken walkthroughs)</td><td>1 English Interface-First LLD spec with concise spoken SOLID justification scripts</td></tr>
    <tr><td><strong>Track E — Self-Chosen</strong></td><td>Any 3 distinct systems tied to your own 2 real projects (must follow S1–S7, explicit <code>[ASSUMPTION]</code> math, and ≥ 5× pivot)</td><td>Any 1 core domain module from your own project separating catalog vs physical/instance state + ≥ 2 interfaces</td></tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gates 1–2</span><span class="lz-t">3 Briefs &amp; 7-Step Pacing</span><span class="lz-d">Valid track (A–E), ≥ 3 distinct System Designs, all 7 steps, HLD ≤ 26m, Deep Dive ≥ 10m, Closing ≥ 4m.</span></div>
  <div class="lz-step"><span class="lz-k">Gates 3–4</span><span class="lz-t">Assumptions, Pivots &amp; Guards</span><span class="lz-d">≥ 2 explicit assumptions, peak QPS ≥ avg QPS, 30d storage, ≥ 5× sensitivity, 3-beat pivot, and concrete safety guard.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 5</span><span class="lz-t">OOD / LLD Contract</span><span class="lz-d">Catalog vs physical unit split, ≥ 2 OCP/DIP interfaces, and explicit concurrency guard.</span></div>
  <div class="lz-step"><span class="lz-k">Gates 6–7</span><span class="lz-t">Proof &amp; Truthfulness</span><span class="lz-d">4-zone whiteboard export, ≥ 1 recorded 45-min mock, 6-axis score with no axis &lt; 2.0, and zero fabricated real metrics.</span></div>
</div>

<p>Run the automated 7-gate validator <code>chay/pvbt-4-5-lab/06-milestone4-validator.mjs</code> against your own Milestone 4 JSON pack:</p>
<pre><code class="language-javascript">// chay/pvbt-4-5-lab/06-milestone4-validator.mjs (excerpt of the 7-gate checks)
const VALID_TRACKS = new Set(['A', 'B', 'C', 'D', 'E']);

export function validateMilestone4(pack) {
  const issues = [];
  let passedChecks = 0;

  // Gate 1: Valid track + &gt;= 3 distinct System Design briefs
  const designs = Array.isArray(pack.systemDesigns) ? pack.systemDesigns : [];
  const distinctTitles = new Set(designs.map((d) =&gt; String(d.title ?? '').trim().toLowerCase()).filter(Boolean));
  if (!VALID_TRACKS.has(pack.track)) issues.push('Gate 1: track must be one of A, B, C, D, E');
  if (designs.length &lt; 3 || distinctTitles.size &lt; 3) issues.push(&#96;Gate 1: need &gt;= 3 distinct System Design briefs (got &#36;{distinctTitles.size})&#96;);
  else if (VALID_TRACKS.has(pack.track)) passedChecks++;

  // Gate 2: 7 steps + pacing gates (hldDoneMin &lt;= 26, deepDiveMin &gt;= 10, closingMin &gt;= 4)
  // Gate 3: Explicit assumptions + peakQps &gt;= avgQps + storage30dGb &gt; 0 + sensitivityMultiplier &gt;= 5
  // Gate 4: 3-beat steeringPivot (acknowledge/recalculate/adaptAndCost) + safetyGuard
  // Gate 5: OOD spec (catalogVsUnitSplit, &gt;= 2 interfaces, concurrencyGuard)
  // Gate 6: whiteboard4ZonesExported + recorded45MinMock + 6 rubric scores all &gt;= 2.0
  // Gate 7: assumptionsExplicitlyTagged &amp;&amp; noFabricatedUserNumbers
  return { passedChecks, totalChecks: 7, ok: passedChecks === 7 &amp;&amp; issues.length === 0, issues };
}</code></pre>
<p>Real execution output on <code>node chay/pvbt-4-5-lab/06-milestone4-validator.mjs</code> (macOS arm64, Node.js v26.8.1):</p>
<div class="out">BROKEN SAMPLE: FAIL: 19 issue(s) found (0/7 checks passed)
  - Gate 1: track must be one of A, B, C, D, E
  - Gate 1: need &gt;= 3 distinct System Design briefs (got 1)
  - Gate 2: design #1 covers 3/7 steps (need S1..S7)
  - Gate 2: design #1 HLD finished at 34m (must be &lt;= 26m)
  - Gate 2: design #1 deep dive 6m &lt; 10m
VALID SAMPLE: PASS: 7/7 checks passed — Milestone 4 kit is verified and ready for Chapter 5.</div>

<div class="callout ok"><p><strong>🎯 Milestone 4 Done when:</strong></p>
<ul>
  <li>Your repository folder <code>milestone-4-system-design/</code> holds 3 System Design markdown briefs (with 4-zone whiteboard PNG/SVG exports), 1 OOD/LLD runnable file, and 1 audio/video recording link of a timed 45-minute walkthrough.</li>
  <li>Running <code>06-milestone4-validator.mjs</code> on your own <code>milestone4-pack.json</code> prints <code>PASS: 7/7 checks passed</code>.</li>
  <li>Every hypothetical scale number is explicitly tagged <code>[ASSUMPTION]</code>, and any reference to <code>notes.example</code>, TaskHub, or LabFlow matches sample facts only.</li>
</ul>
<p><strong>Submit:</strong> Commit/tag <code>milestone-4</code> in your personal interview-prep repo, paste the repo link plus your validator output screenshot, and keep this folder ready for <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-1-neu-da-hoc-devops">Chapter 5 (DevOps &amp; SRE loops)</a> and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-2-mock-design">Lesson 11.2</a>.</p></div>

<h3>✅ Reference solutions (attempt first, read after)</h3>
<p>Read the four reference parts below <em>only after</em> you have attempted to repair the starter files on your own. Compare your math, your edge-case tests, and your interface boundaries line by line.</p>

<h4>Part 1 — Fixed 45-Minute Interview Auditor, Capacity Sensitivity &amp; Monte Carlo (Python + NumPy)</h4>
<p>Let us verify the math by hand first, then check it with NumPy:</p>
<ul>
  <li><strong>Weighted 6-axis score (Candidate A):</strong> scores <code>[3.5, 3.5, 3.5, 3.5, 2.5, 1.0]</code> with weights <code>[0.12, 0.12, 0.14, 0.16, 0.28, 0.18]</code>:
  <br /><code>S = 3.5×0.12 + 3.5×0.12 + 3.5×0.14 + 3.5×0.16 + 2.5×0.28 + 1.0×0.18 = 0.42 + 0.42 + 0.49 + 0.56 + 0.70 + 0.18 = 2.77</code>.
  <br />Even though <code>2.77 ≥ 2.60</code>, Candidate A fails all four hard gates (<code>HLD 36m &gt; 26m</code>, <code>Deep Dive 5m &lt; 10m</code>, <code>Closing 1m &lt; 4m</code>, <code>S7 = 1.0 &lt; 2.0</code>) ⇒ <code>NO_HIRE_GATE_FAIL</code>.</li>
  <li><strong>50-campus pivot capacity math (<code>S1_Pivot_50Campuses</code>):</strong>
  <br />Assume <code>50 campuses × 200 lockers = 10,000 lockers</code>; <code>12 checkouts/locker/day × 2 events = 240,000 events/day</code>; <code>40%</code> arrive in a 15-minute (<code>900s</code>) shift change; burst multiplier <code>3×</code>; <code>512 B/event</code>; DB index/WAL factor <code>2.5×</code>; 30-day retention:
  <br />• Shift QPS: <code>(240,000 × 0.40) / 900 = 96,000 / 900 = 106.7 req/s</code>.
  <br />• Peak QPS: <code>106.7 × 3 = 320.0 req/s</code> (<strong>115×</strong> higher than the flat average <code>2.78 req/s</code>!).
  <br />• 30-day storage: <code>(240,000 × 512 × 2.5 × 30) / 1024³ = 9,216,000,000 / 1,073,741,824 ≈ 8.58 GB</code>.</li>
</ul>
<pre><code class="language-python"># chay/pvbt-4-5-lab/03-solution-design-audit.py (core functions — synthetic teaching model, seed=42)
import numpy as np

AXES = ["S1_Req", "S2_Est", "S3_4_API_Data", "S5_HLD_25m", "S6_DeepDive", "S7_Risk_Tradeoff"]
WEIGHTS = np.array([0.12, 0.12, 0.14, 0.16, 0.28, 0.18], dtype=float)

def score_session_with_gates(scores, hld_done_min, deep_dive_min, closing_min):
    arr = np.array(scores, dtype=float)
    weighted = float(np.dot(arr, WEIGHTS))
    failed_gates = []
    if hld_done_min &gt; 26: failed_gates.append(f"HLD_LATE({hld_done_min}m&gt;26m)")
    if deep_dive_min &lt; 10: failed_gates.append(f"DEEP_DIVE_SHORT({deep_dive_min}m&lt;10m)")
    if closing_min &lt; 4: failed_gates.append(f"NO_CLOSING_RISKS({closing_min}m&lt;4m)")
    min_idx = int(np.argmin(arr))
    if arr[min_idx] &lt; 2.0: failed_gates.append(f"FATAL_FLOOR({AXES[min_idx]}={arr[min_idx]:.1f}&lt;2.0)")
    verdict = "NO_HIRE_GATE_FAIL" if failed_gates else ("STRONG_MID_SDE2" if weighted &gt;= 3.20 else ("PASS_NEW_GRAD" if weighted &gt;= 2.60 else "BORDERLINE_NO_HIRE"))
    return {"weighted": round(weighted, 2), "verdict": verdict, "failed_gates": failed_gates}

def estimate_locker_capacity(name, campuses, lockers_per_campus, checkouts_per_locker_day,
                             shift_share=0.40, shift_window_sec=900, burst_multiplier=3.0,
                             payload_bytes=512, db_overhead_factor=2.5, retention_days=30, outage_buffer_min=5):
    total_lockers = campuses * lockers_per_campus
    daily_events = total_lockers * checkouts_per_locker_day * 2
    shift_qps = (daily_events * shift_share) / shift_window_sec
    peak_qps = shift_qps * burst_multiplier
    peak_bw_mbps = (peak_qps * payload_bytes * 8.0) / 1_000_000.0
    storage_gb = (daily_events * payload_bytes * db_overhead_factor * retention_days) / (1024.0 ** 3)
    outage_queue_events = int(round(peak_qps * outage_buffer_min * 60))
    arch_tier = ("Single PostgreSQL + Redis" if peak_qps &lt; 500
                 else "PG Primary/Read-Replica + Redis Lua + Queue" if peak_qps &lt; 5000
                 else "Partitioned PG + Sharded Redis + Kafka/Queue")
    return {"name": name, "peak_qps": round(peak_qps, 1), "peak_bw_mbps": round(peak_bw_mbps, 2),
            "storage_gb": round(storage_gb, 2), "outage_queue_events": outage_queue_events, "arch_tier": arch_tier}</code></pre>
<p>Real output of <code>.venv/bin/python chay/pvbt-4-5-lab/03-solution-design-audit.py</code> (measured on authoring machine macOS arm64, Python 3.14.6, NumPy 2.5.2, single run—your machine's timing will differ):</p>
<div class="out">=== SOLUTION PART 1 — 45-min System Design Auditor &amp; Capacity Sensitivity ===
Candidate A -&gt; weighted=2.77 | verdict=NO_HIRE_GATE_FAIL | gates=['HLD_LATE(36m&gt;26m)', 'DEEP_DIVE_SHORT(5m&lt;10m)', 'NO_CLOSING_RISKS(1m&lt;4m)', 'FATAL_FLOOR(S7_Risk_Tradeoff=1.0&lt;2.0)']
Candidate B -&gt; weighted=2.85 | verdict=PASS_NEW_GRAD | gates=[]
Candidate C -&gt; weighted=3.4 | verdict=STRONG_MID_SDE2 | gates=[]

--- LabFlow Smart Locker Capacity Matrix (512B/event, 2.5x DB overhead, 30d) ---
S0_Base_1Campus        | flat=  0.06/s | shift=    2.1/s | peak=    6.4/s | bw= 0.03 Mbps | 30d=  0.17 GB | 5m_buf=   1920 | Single PostgreSQL + Redis
S1_Pivot_50Campuses    | flat=  2.78/s | shift=  106.7/s | peak=  320.0/s | bw= 1.31 Mbps | 30d=  8.58 GB | 5m_buf=  96000 | Single PostgreSQL + Redis
S2_ExamWeek_10xBurst   | flat=  5.56/s | shift=  266.7/s | peak= 2666.7/s | bw=10.92 Mbps | 30d= 17.17 GB | 5m_buf= 800000 | PG Primary/Read-Replica + Redis Lua + Queue
S3_Regional_200Camp    | flat= 22.22/s | shift= 1066.7/s | peak=10666.7/s | bw=43.69 Mbps | 30d= 68.66 GB | 5m_buf=3200000 | Partitioned PG + Sharded Redis + Kafka/Queue

--- Monte Carlo 2,000 Synthetic 45-min Sessions (seed=42) ---
A_Overbuild_HLD    | HLD=30.8m Deep= 5.7m Close=1.5m | Pass=  0.0% |
B_Balanced_7Step   | HLD=21.0m Deep=12.0m Close=5.0m | Pass= 74.8% | ##############################
C_Skip_Req_Risks   | HLD=16.1m Deep=20.3m Close=1.5m | Pass=  0.0% |

OK 6/6 assertions passed in 15.05 ms (macOS arm64, Python 3.14, single run)</div>

<p>Notice an insightful takeaway from the Monte Carlo output: finishing HLD around <strong>minute 21</strong> (not right on minute 25) is what leaves enough breathing room to absorb a 4-minute interviewer steering pivot while still keeping ≥ 10 minutes for Deep Dive and 5 minutes for Risks &amp; Trade-offs!</p>

<h4>Part 2 — Fixed LabFlow Smart Locker HLD Engine (Node.js)</h4>
<pre><code class="language-javascript">// chay/pvbt-4-5-lab/04-solution-smartlocker-hld.mjs (core fixes for Bugs A, B, C)
export class TokenBucketRateLimiter {
  constructor({ capacity, refillPerSec, localEmergencyCap = 30 }) {
    this.capacity = capacity; this.refillPerSec = refillPerSec; this.localEmergencyCap = localEmergencyCap;
    this.buckets = new Map(); this.localFallbackCount = new Map(); this.redisDown = false;
  }
  allow(userId, nowMs, routeType) {
    if (this.redisDown) {
      if (routeType === 'RETURN_KIT') {
        const used = (this.localFallbackCount.get(userId) ?? 0) + 1;
        this.localFallbackCount.set(userId, used);
        return used &gt; this.localEmergencyCap
          ? { allowed: false, code: 429, reason: 'LOCAL_EMERGENCY_CAP' }
          : { allowed: true, code: 200, reason: 'FAIL_OPEN_RETURN_KIT' };
      }
      return { allowed: false, code: 503, reason: 'FAIL_CLOSED_CLAIM_SLOT' };
    }
    const st = this.buckets.get(userId) ?? { tokens: this.capacity, lastMs: nowMs };
    const refilled = Math.min(this.capacity, st.tokens + Math.max(0, (nowMs - st.lastMs) / 1000) * this.refillPerSec);
    if (refilled &lt; 1) { this.buckets.set(userId, { tokens: refilled, lastMs: nowMs }); return { allowed: false, code: 429, reason: 'TOKEN_BUCKET_EMPTY' }; }
    this.buckets.set(userId, { tokens: refilled - 1, lastMs: nowMs });
    return { allowed: true, code: 200, reason: 'OK' };
  }
}

export class AtomicLockerAllocator {
  // Reaps expired HOLDs before every claim/confirm; caches Idempotency-Key responses;
  // rejects confirmPickup at nowMs &gt;= expiresAt with HTTP 409 so re-assigned doors never double-unlock.
  claimSlot({ studentId, idempotencyKey, nowMs }) {
    if (!idempotencyKey) return { ok: false, code: 400, reason: 'MISSING_IDEMPOTENCY_KEY' };
    this.reapExpired(nowMs);
    const idemLookup = &#96;&#36;{studentId}:&#36;{idempotencyKey}&#96;;
    if (this.idemStore.has(idemLookup)) return { ...this.idemStore.get(idemLookup), replayed: true };
    for (const [slotId, s] of this.slots.entries()) {
      if (s.status === 'FREE') {
        const holdId = &#96;HLD-&#36;{++this.seq}&#96;;
        s.status = 'HELD'; s.holder = studentId; s.holdId = holdId; s.expiresAt = nowMs + this.holdTtlMs;
        const resp = { ok: true, code: 201, slotId, holdId, expiresAt: s.expiresAt, replayed: false };
        this.idemStore.set(idemLookup, resp);
        return resp;
      }
    }
    return { ok: false, code: 409, reason: 'NO_FREE_LOCKER' };
  }
}</code></pre>
<p>Real output of <code>node chay/pvbt-4-5-lab/04-solution-smartlocker-hld.mjs</code> (measured on authoring machine macOS arm64, Node.js v26.8.1, single run):</p>
<div class="out">=== SOLUTION PART 2 — LabFlow Smart Locker HLD Fixes (Node.js) ===
Fix A (RateLimit): passedIn100ms=11/20 | Redis down -&gt; CLAIM=503, RETURN=200
Fix B (Allocator): raceWins=2/5 conflicts=3 | replaySlot=LK-01 | late181s=409 -&gt; reclaimedBy=SV-9(DOOR_UNLOCKED)
Fix C (Notif): env=staging realSent=0 sandboxCaptured=2 | retryPeak=341 req/s (down 2.93x from 1000, span=58s)
Benchmark (5,000 claims / 500 slots): ok=500, conflict409=4500, doubleAssigned=0 in 30.67 ms (macOS arm64, Node 26.8.1, single run)
OK 10/10 assertions passed</div>

<h4>Part 3 — Fixed Interface-First OOD / LLD Engine &amp; 30-Thread Concurrency Proof (Python)</h4>
<pre><code class="language-python"># chay/pvbt-4-5-lab/05-solution-smartlocker-lld.py (core Interface-First + Lock design)
from abc import ABC, abstractmethod
import threading

class SlotAllocationStrategy(ABC):
    @abstractmethod
    def select_compartment(self, compartments, model): pass

class OverdueFeePolicy(ABC):
    @abstractmethod
    def compute_vnd(self, overdue_hours: int) -&gt; int: pass

class NotificationGateway(ABC):
    @abstractmethod
    def send(self, recipient: str, message: str) -&gt; str: pass

class SmallestFitStrategy(SlotAllocationStrategy):
    def select_compartment(self, compartments, model):
        candidates = [
            c for c in compartments
            if c.status == CompartmentStatus.AVAILABLE
            and c.unit.model_code == model.model_code
            and c.unit.condition == "GOOD"
            and c.size.value &gt;= model.required_size.value
        ]
        return min(candidates, key=lambda c: (c.size.value, c.compartment_id)) if candidates else None

class ExamGraceFeePolicy(OverdueFeePolicy):
    # Hot-swapped policy during exam week: first 2 hours free, then 3,000 VND/hour
    def compute_vnd(self, overdue_hours: int) -&gt; int:
        return max(0, overdue_hours - 2) * 3000</code></pre>
<p>Real output of <code>.venv/bin/python chay/pvbt-4-5-lab/05-solution-smartlocker-lld.py</code> (measured on authoring machine macOS arm64, Python 3.14.6, single run):</p>
<div class="out">=== SOLUTION PART 3 — LabFlow Smart Locker OOD / LLD (Python) ===
OCP &amp; Catalog/Unit check: smallestFit=C-02-S, fallback=C-01-L | standard3h=15000 VND | examGrace3h=3000 VND (status=DAMAGED) | sandboxCaptured=5
Concurrency (30 threads -&gt; 1 slot): UnsafeLocker=30/30 winners (DOUBLE-ASSIGN!) in 4.83 ms | ThreadSafeLocker=1/30 winner (0 double-assign) in 4.83 ms (macOS arm64, Python 3.14, single run)
OK 10/10 assertions passed</div>

<h4>Part 4 — Scaling the Lock to Multi-Pod PostgreSQL &amp; TypeScript Interface-First Contract</h4>
<p class="note-ct">(The two snippets below are illustrative production blueprints and are not executed in this lesson—they target a TypeScript/Express API and a live PostgreSQL server; equivalent interface contracts and atomic slot locking ran and passed in <code>04-solution-smartlocker-hld.mjs</code> and <code>05-solution-smartlocker-lld.py</code> above.)</p>
<p><strong>Step 1 — TypeScript Interface-First contract (3-minute interview habit):</strong> Before writing route handlers or SQL queries, pin down the four domain interfaces so allocation rules, overdue fee policies, notification channels, and the multi-pod storage lock stay completely decoupled:</p>
<pre><code class="language-typescript">// Interface-First 3-minute contract for LabFlow Smart Locker (TypeScript)
export type LockerSize = 'SMALL' | 'MEDIUM' | 'LARGE';
export type CompartmentStatus = 'AVAILABLE' | 'HELD' | 'CHECKED_OUT' | 'DAMAGED';

export interface KitModel {
  readonly modelCode: string;
  readonly title: string;
  readonly requiredSize: LockerSize;
}

export interface LockerCompartment {
  readonly compartmentId: string;
  readonly size: LockerSize;
  readonly unitSerial: string;
  readonly modelCode: string;
  readonly condition: 'GOOD' | 'DAMAGED';
  status: CompartmentStatus;
}

export interface HoldResult {
  readonly holdId: string;
  readonly compartmentId: string;
  readonly unitSerial: string;
  readonly holdExpiresAt: Date;
  readonly replayed: boolean;
}

export interface SlotAllocationStrategy {
  selectCompartment(compartments: readonly LockerCompartment[], model: KitModel): LockerCompartment | null;
}

export interface OverdueFeePolicy {
  computeVnd(overdueHours: number): number;
}

export interface NotificationGateway {
  send(recipient: string, message: string): Promise&lt;string&gt;;
}

export interface LockerHoldRepository {
  claimAtomicHold(input: {
    studentId: string;
    modelCode: string;
    idempotencyKey: string;
    holdTtlSec: number;
  }): Promise&lt;HoldResult | null&gt;;
}</code></pre>
<p><strong>Step 2 — Multi-pod PostgreSQL transaction (<code>LockerHoldRepository.claimAtomicHold</code>):</strong> Always reserve or check <code>idempotency_keys</code> <em>before</em> running <code>SELECT ... FOR UPDATE</code> on <code>locker_compartments</code>. If you locked a compartment first and only ran <code>INSERT INTO idempotency_keys ... ON CONFLICT DO NOTHING</code> at the end, a client retry after the first commit would lock and leak a second compartment!</p>
<pre><code class="language-sql">-- Production PostgreSQL atomic claim across multiple Node.js/Express pods
-- Requires UNIQUE (student_id, idempotency_key) on idempotency_keys
BEGIN;

-- 1) Claim/check Idempotency-Key FIRST before touching locker_compartments
INSERT INTO idempotency_keys (student_id, idempotency_key, status)
VALUES ($1, $2, 'IN_PROGRESS')
ON CONFLICT (student_id, idempotency_key) DO NOTHING
RETURNING idempotency_key;

-- If 0 rows returned (key already exists, either committed or in-flight):
--   SELECT hold_id, compartment_id, unit_serial, hold_expires_at
--   FROM idempotency_keys
--   WHERE student_id = $1 AND idempotency_key = $2;
--   COMMIT; -- Return the saved hold_id/compartment_id (replayed=true) without locking any new compartment!

-- 2) Only when Step 1 inserted a NEW key, pick the smallest AVAILABLE (or expired HELD) compartment
SELECT c.compartment_id, c.unit_serial
FROM locker_compartments c
JOIN kit_units u ON u.serial_no = c.unit_serial
WHERE u.model_code = $3
  AND u.condition = 'GOOD'
  AND c.size_rank &gt;= $4
  AND (c.status = 'AVAILABLE' OR (c.status = 'HELD' AND c.hold_expires_at &lt;= NOW()))
ORDER BY c.size_rank ASC, c.compartment_id ASC
FOR UPDATE OF c SKIP LOCKED
LIMIT 1;
-- If 0 rows found: ROLLBACK; (releases the IN_PROGRESS key cleanly) and return HTTP 409 NO_FREE_LOCKER.

-- 3) Update the chosen compartment and finalize idempotency_keys in the SAME transaction
UPDATE locker_compartments
SET status = 'HELD', holder_id = $1, hold_id = $5, hold_expires_at = NOW() + interval '180 seconds'
WHERE compartment_id = $6;

UPDATE idempotency_keys
SET status = 'COMPLETED', hold_id = $5, compartment_id = $6, unit_serial = $7,
    hold_expires_at = NOW() + interval '180 seconds'
WHERE student_id = $1 AND idempotency_key = $2;

COMMIT;</code></pre>

<h3>🚀 Stretch challenges</h3>
<ul>
  <li><strong>Stretch 1 — Multi-kit atomic bundle checkout:</strong> Extend <code>05-solution-smartlocker-lld.py</code> so a student can check out an <code>ESP32-KIT</code> <em>and</em> a <code>MULTIMETER</code> together atomically—either both compartments lock or neither does, ordering lock acquisition by <code>compartment_id</code> to guarantee zero deadlocks.</li>
  <li><strong>Stretch 2 — Add a Sliding Window Counter comparison to <code>04-solution-smartlocker-hld.mjs</code>:</strong> Measure how many requests pass at <code>t = 950ms..1059ms</code> across Fixed Window vs Sliding Window Counter vs Token Bucket, and write a 3-sentence trade-off explanation comparing memory cost vs strictness.</li>
  <li><strong>Stretch 3 — Live 15-minute English audio pivot drill:</strong> Pick one of your 3 Milestone 4 designs, ask a friend (or set a random timer at minute 7) to shout "Scale 10× and Redis just crashed," and record yourself delivering the 3-beat pivot (Acknowledge → Recalculate → Adapt + Cost) in English without pausing more than 3 seconds.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run both starter files (<code>01-starter-design-audit.py</code> and <code>02-starter-smartlocker-sim.mjs</code>) on your machine and write down the exact 4 failure signals you observe.</li>
    <li>Open <code>03-solution-design-audit.py</code>, change <code>campuses=50</code> in <code>S1_Pivot_50Campuses</code> to <code>campuses=100</code> and <code>shift_share=0.60</code>, predict the new peak QPS by hand first, then re-run to confirm your hand calculation matches NumPy.</li>
    <li>In <code>05-solution-smartlocker-lld.py</code>, add a new <code>LargestFirstStrategy</code> (prefers the largest available fitting compartment) or <code>WeekendFlatFeePolicy</code> (e.g., flat 10,000 VND regardless of overdue hours) and add an <code>assert</code> proving it hot-swaps cleanly without modifying a single line inside <code>SmartLockerService</code>.</li>
    <li>Copy the <code>validSample</code> structure in <code>06-milestone4-validator.mjs</code> into your own <code>milestone4-pack.json</code>, replace every entry with your real Track A–E Milestone 4 designs (with <code>[ASSUMPTION]</code> tags), and run the validator.</li>
  </ol>
  <p><strong>Done when:</strong> All three reference scripts print <code>OK 6/6</code> / <code>OK 10/10</code> / <code>OK 10/10</code>, your new custom policy assertion passes with zero edits to <code>SmartLockerService</code>, and <code>06-milestone4-validator.mjs</code> outputs <code>PASS: 7/7 checks passed</code> on your own Milestone 4 pack before you move on to <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-6-quiz">Lesson 4.6 (Chapter 4 Quiz)</a> and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-1-neu-da-hoc-devops">Chapter 5 (DevOps &amp; SRE loops)</a>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Fatal interview gate</span><span class="v">A hard floor (e.g., HLD unfinished by minute 26 or zero closing risks) that triggers No-Hire even if the arithmetic average looks acceptable.</span></div>
  <div class="kv"><span class="k">Shift-change peak QPS</span><span class="v">Peak traffic concentrated inside short real-world windows (such as 15-minute class switches), often 50×–100× higher than a flat 24-hour average.</span></div>
  <div class="kv"><span class="k">Fail-open vs Fail-closed</span><span class="v">Choosing per route whether a dependency outage permits degraded traffic with a local cap (return hardware) or rejects requests with 503 (claim new hardware / spend budget).</span></div>
  <div class="kv"><span class="k">Idempotency-Key</span><span class="v">A client-generated token attached to mutating requests so network retries return the original hold/response instead of double-reserving lockers.</span></div>
  <div class="kv"><span class="k">Full Jitter backoff</span><span class="v">Randomizing retry delays across [1..cap] with an adequate base window (e.g., 4s) so thousands of failed jobs do not slam a recovering dependency in the same second.</span></div>
  <div class="kv"><span class="k">Catalog vs Physical Unit</span><span class="v">Separating abstract product metadata (KitModel) from individually serialized items (PhysicalKitUnit) and doors (LockerCompartment) so damaged units can be quarantined cleanly.</span></div>
  <div class="kv"><span class="k">SKIP LOCKED</span><span class="v">PostgreSQL row-locking clause letting concurrent backend pods skip already-locked compartments and grab the next free slot without queuing behind each other.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A strong 45-minute System Design loop requires hard pacing discipline: finishing HLD around minute 21–24 creates buffer for a live steering pivot without starving Deep Dive (≥ 10m) or Risks &amp; Trade-offs (≥ 4m).</li>
  <li>Always estimate from explicit behavioral assumptions (shift-change concentration, burst multiplier, and 2.5× DB overhead)—never trust a flat 24-hour average.</li>
  <li>Defend HLD edge failures with exact mechanisms: Token Bucket against 2× boundary bursts, route-aware fail-open/fail-closed policies, atomic holds with <code>Idempotency-Key</code> and strict TTL expiry checks, Full Jitter retry backoff, and mandatory non-prod sandbox guards.</li>
  <li>In OOD/LLD rounds, separate catalog metadata from physical instances, program to interfaces (OCP/DIP) so new policies plug in without touching core services, and prove concurrency safety both in-process (<code>Lock</code>) and across pods (<code>FOR UPDATE SKIP LOCKED</code>).</li>
  <li>Lock in Course Project Milestone 4 using the 7-gate validator (3 estimated System Designs + 1 OOD/LLD spec + 4-zone whiteboard + recorded 45-min mock) before starting <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-1-neu-da-hoc-devops">Chapter 5</a>.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon — SDE II Interview Prep (Official)</span><span class="lc-sub">Official preparation guide covering System Design, Object-Oriented Design, and how Amazon evaluates technical signals alongside Leadership Principles.</span></span>
</a>
<a class="link-card" href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Careers — Software Engineer Onsite Prep</span><span class="lc-sub">Meta's page about its software engineer onsite, with a link to the full interview guide.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How We Hire</span><span class="lc-sub">Official overview of structured rubrics, independent interviewer feedback, and Hiring Committee review.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/non-abstract-design/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Non-Abstract Large System Design (NALSD)</span><span class="lc-sub">Iterative design with real capacity math, failure-mode reasoning, and scaling transitions—bridges directly into Chapter 5.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Reference for row-level locking (FOR UPDATE SKIP LOCKED), partial unique indexes, and transactions used to enforce atomic locker allocation.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">System Design Primer (GitHub)</span><span class="lc-sub">Open-source reference for capacity estimation formulas, caching, queues, and System Design / OOD walkthroughs.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab.com — Official Postmortem of the January 31, 2017 Database Outage</span><span class="lc-sub">Real production case study demonstrating why backup verification, replication-lag alerts, and safe operational guards matter in Step 7.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.5 · Lab &amp; Mốc dự án 4</span>
<h2>Tổng hợp System Design &amp; OOD/LLD Chương 4 trên LabFlow Smart Locker &amp; chốt Mốc dự án 4</h2>
<p class="lead">Đọc khung 45 phút hay vẽ một sơ đồ đẹp trên giấy lúc nào cũng thấy êm — cho tới khi người phỏng vấn bẻ lái tăng tải gấp 50 lần, cho Redis sập giữa câu nói, rồi yêu cầu bạn viết lớp cốt lõi chạy đa luồng an toàn trong mười phút. Trong bài lab này, bạn sẽ kiểm toán và sửa một hệ thống <strong>LabFlow Smart Locker &amp; Mượn Bộ Kit IoT</strong> đang chứa đầy lỗi ẩn xuyên suốt cả bốn trụ cột của Chương 4 — giữ nhịp &amp; toán năng lực (NumPy), phòng thủ HLD (Node.js), OOD/LLD Interface-First &amp; đồng thời (Python) — rồi chốt <strong>Mốc dự án 4</strong> qua bộ kiểm tự động 7 chốt.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design 1.1</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">5.1</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">6.4</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-9-2-chong-trung">9.2</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">IT Interview Prep 7.3</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-4-5-java-oop">4.5</a>, <a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design 5.1</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-1-4-danh-doi">Software Architecture 1.4</a>: bạn đã có các viên gạch nền (giới hạn tần suất, hàng đợi thông báo, khoá chống đặt trùng, idempotency key, OOP cơ bản và lập luận đánh đổi). Bài lab này không giảng lại những nền tảng đó mà ghép cả bốn bài của Chương 4 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-1-neu-da-hoc-sysd">4.1</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-2-khung-45">4.2</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-3-de-mau">4.3</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-4-object-design">4.4</a>) vào cùng một bài toán mới hoàn toàn của LabFlow dưới áp lực phỏng vấn thật.</p></div>

<h3>1. Bối cảnh &amp; bài toán lab: vì sao luyện rời từng kỹ năng vẫn gãy khi ghép HLD với LLD trong 45 phút</h3>
<p>Hãy hình dung sự khác biệt giữa việc tập ghép xe một mình trong bãi trống với buổi thi sa hình bấm giờ có giám khảo ngồi ghế phụ. Làm riêng từng mảng, bạn đã biết hỏi yêu cầu, tính QPS, vẽ hàng đợi, hay viết một interface. Nhưng ở vòng thiết kế (design loop) thật tại Big Tech và công ty công nghệ khu vực (Amazon/AWS, Google, Microsoft, Meta, Shopee, Grab), tất cả bị kiểm tra <em>cùng lúc</em> dưới chiếc đồng hồ 45 phút: giữ nhịp 7 bước, đỡ cú bẻ lái (steering pivot — đổi đề giữa chừng) không bị đơ, bảo vệ điểm biên trên bảng trắng ảo, và nhiều khi chuyển thẳng xuống code lớp hướng đối tượng an toàn đồng thời.</p>
<p>Để không lặp lại bất kỳ ví dụ nào đã dùng ở bốn bài trước (lease/heartbeat TaskHub ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-1-neu-da-hoc-sysd">4.1</a>, thu nhận IoT Telemetry ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-2-khung-45">4.2</a>, đặt phòng lab ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-3-de-mau">4.3</a>, hay Bãi đỗ xe / Thang máy / Thư viện ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-4-object-design">4.4</a>), bài lab này mở một mảnh việc hoàn toàn mới trong đồ án <strong>LabFlow</strong>: <strong>Hệ thống Tủ Đồ Thông Minh &amp; Mượn Bộ Kit IoT (LabFlow Smart Locker &amp; Kit Checkout)</strong>. Sinh viên đăng ký mượn bộ kit phần cứng (bo mạch ESP32, hộp cảm biến Raspberry Pi, hoặc máy hiện sóng) trên app, quét mã QR tại dãy tủ thông minh trong trường để hệ thống chọn đúng ngăn tủ vừa kích thước, giữ chỗ (hold) 3 phút để mở cửa lấy kit, nhận thông báo nhắc trả, và đặt kit lại vào tủ sau buổi học.</p>
<p>Một bạn cùng nhóm đã viết sẵn bộ tự kiểm toán buổi phỏng vấn và bản mô phỏng prototype cho LabFlow Smart Locker, nhưng cả hai đều chứa các lỗi ẩn cực kỳ giống đời thực — loại lỗi chỉ cần phỏng vấn viên hỏi một câu xoáy là thành tín hiệu <em>No-Hire</em> (chưa đạt). Việc của bạn là chạy tệp khởi đầu, bắt tận tay từng lỗi bằng số đo thật, vá trọn vẹn cả bốn lớp, và đóng gói <strong>Mốc dự án 4</strong> của chính bạn.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Trụ cột 4.1</span><span class="lz-t">Nhịp giờ, Bẻ lái &amp; Cấp bậc</span><span class="lz-d">Siết chốt liệt (xong HLD ≤ phút 26, đào sâu ≥ 10p, kết bài ≥ 4p) và chừa đệm cho cú bẻ lái 4 phút.</span></div>
  <div class="lz-step"><span class="lz-k">Trụ cột 4.2</span><span class="lz-t">Khung 7 bước &amp; Độ nhạy</span><span class="lz-d">Tính QPS đỉnh giờ đổi ca (không dùng trung bình 24 giờ), nhân hệ số phình CSDL 2,5× và bảng 4 kịch bản.</span></div>
  <div class="lz-step"><span class="lz-k">Trụ cột 4.3</span><span class="lz-t">Phòng thủ hỏi xoáy HLD</span><span class="lz-d">Vá thủng biên 2× ở rate limiter, tách fail-open/fail-closed, cấp ngăn nguyên tử + Idempotency-Key + Jitter + hộp cát.</span></div>
  <div class="lz-step"><span class="lz-k">Trụ cột 4.4</span><span class="lz-t">OOD / LLD &amp; Đồng thời</span><span class="lz-d">Tách KitModel khỏi PhysicalKitUnit, lập trình theo ABC interface theo OCP (Nguyên lý Mở–Đóng) và DIP (Dependency Inversion Principle — phụ thuộc vào interface trừu tượng thay vì lớp triển khai thật), rồi khoá 30 luồng đua tranh.</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Biên &amp; Rate Limiter</span><span class="lz-v">Token Bucket (xô token) theo sinh viên/IP chặn thủng biên 2×; khi Redis sập → <code>CLAIM_SLOT</code> fail-closed 503, <code>RETURN_KIT</code> fail-open kèm trần mềm cục bộ.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng API &amp; Idempotency</span><span class="lz-v">API Express/TypeScript bắt buộc <code>Idempotency-Key</code> (khoá chống lặp) trên <code>POST /v1/lockers/holds</code> để thử lại khi Wi-Fi trường chập chờn không khoá đúp 2 ngăn.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng miền OOD / LLD</span><span class="lz-v"><code>SmartLockerService</code> chỉ phụ thuộc interface (<code>SlotAllocationStrategy</code>, <code>OverdueFeePolicy</code>, <code>NotificationGateway</code>); tách danh mục <code>KitModel</code> khỏi từng chiếc <code>PhysicalKitUnit</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Lưu trữ nguyên tử &amp; Làn gửi</span><span class="lz-v">PostgreSQL <code>SELECT ... FOR UPDATE SKIP LOCKED</code> + TTL giữ chỗ 180 giây; tách làn hàng đợi Push/Email có Full Jitter + chốt hộp cát non-prod (sandbox guard).</span></div>
</div>

<h3>2. Yêu cầu bắt buộc (5 đầu việc cần hoàn thành)</h3>
<ol>
  <li><strong>Đầu việc 1 — Sửa bộ kiểm toán 45 phút &amp; ước lượng độ nhạy (Python + NumPy):</strong> Vá <code>01-starter-design-audit.py</code> thành <code>03-solution-design-audit.py</code>. Thay trung bình cộng ngây thơ bằng điểm có trọng số 6 trục cộng 4 chốt liệt cứng (xong HLD ≤ 26p, Đào sâu ≥ 10p, Kết bài ≥ 4p, không trục nào &lt; 2,0). Thay QPS trung bình phẳng 24 giờ bằng QPS đỉnh giờ đổi ca nói rõ giả định, nhân hệ số phình 2,5× cho chỉ mục, WAL (Write-Ahead Log — nhật ký ghi trước để phục hồi sự cố) và MVCC (Multi-Version Concurrency Control — cơ chế đa phiên bản dòng của PostgreSQL), xuất ma trận 4 kịch bản (1 cơ sở → 50 cơ sở → tuần thi đỉnh 10× → 200 cơ sở cấp vùng), và chạy mô phỏng Monte Carlo 2.000 phiên (<code>seed=42</code>).</li>
  <li><strong>Đầu việc 2 — Vá các lỗ hổng hỏi xoáy HLD trên LabFlow Smart Locker (Node.js):</strong> Sửa Lỗi A, B, C từ <code>02-starter-smartlocker-sim.mjs</code> thành <code>04-solution-smartlocker-hld.mjs</code>:
    <ul>
      <li><em>Vá A:</em> Dùng Token Bucket chặn cú đánh biên 2× (≤ 11/20 lọt trong 100ms thay vì 20/20) kèm chính sách tách tuyến khi Redis mất kết nối (<code>503</code> cho <code>CLAIM_SLOT</code>, <code>200</code> có trần mềm cục bộ cho <code>RETURN_KIT</code>).</li>
      <li><em>Vá B:</em> Cấp ngăn tủ nguyên tử + phát lại theo <code>Idempotency-Key</code> trả đúng <code>holdId</code> cũ + kiểm chặt biên hết hạn <code>HOLD</code> 180 giây (xác nhận muộn ở <code>t = 181s</code> phải trả <code>409</code> và nhả ngăn cho sinh viên tiếp theo).</li>
      <li><em>Vá C:</em> Tách làn hàng đợi Push/Email, chốt hộp cát non-prod bắt buộc (<code>0</code> email thật gửi ra ở môi trường <code>staging</code>), và Exponential Backoff + Full Jitter có seed (<code>baseDelaySec = 4</code>) kéo đỉnh bão retry từ 1.000 req/s xuống dưới 400 req/s, kèm <code>OK 10/10</code> và benchmark 5.000 lượt quét.</li>
    </ul>
  </li>
  <li><strong>Đầu việc 3 — Dựng động cơ OOD / LLD Interface-First &amp; chứng minh đồng thời (Python):</strong> Vá Lỗi D thành <code>05-solution-smartlocker-lld.py</code>. Tách rạch ròi <code>KitModel</code> (danh mục), <code>PhysicalKitUnit</code> (thiết bị có số seri) và <code>LockerCompartment</code> (cánh cửa ngăn tủ). Định nghĩa 3 lớp trừu tượng ABC cho chọn ngăn, tính phí quá hạn và gửi thông báo. Chứng minh OCP (Nguyên lý Mở–Đóng) bằng cách thay nóng <code>ExamGraceFeePolicy</code> mà không sửa dòng nào trong <code>SmartLockerService</code>, cách ly bộ kit trả hỏng thành <code>DAMAGED</code>, và kiểm chứng 30 luồng đua tranh giành 1 ngăn cuối (<code>UnsafeLocker</code> cấp đè 30/30 vs <code>ThreadSafeLocker</code> đúng 1/30).</li>
  <li><strong>Đầu việc 4 — Ánh xạ khoá nội tiến trình lên PostgreSQL nhiều pod + hợp đồng TypeScript:</strong> Viết bộ chữ ký interface TypeScript gọn sạch (thói quen Interface-First 3 phút) và đoạn giao dịch PostgreSQL <code>SELECT ... FOR UPDATE SKIP LOCKED</code> giải thích vì sao khoá trong 1 tiến trình phải chuyển thành khoá dòng CSDL khi chạy nhiều container Node.js.</li>
  <li><strong>Đầu việc 5 — Đóng gói &amp; kiểm tự động Mốc dự án 4:</strong> Hoàn thiện bộ 3 bản System Design + 1 bản OOD/LLD đúng nhánh bạn đã chọn ở Mục 0 (A–E) và chạy qua đủ 7 chốt của <code>06-milestone4-validator.mjs</code>.</li>
</ol>

<h3>3. Mã khởi đầu — chạy ngay để tận mắt thấy đủ mọi lỗi ẩn</h3>
<p>Đừng vội sửa bằng mắt thường. Hãy chạy hai tệp khởi đầu trên máy bạn để nhìn thấy tận mắt từng lỗi — không tệp nào văng lỗi cú pháp, nhưng lỗi nào cũng đủ khiến một buổi phỏng vấn System Design/OOD trượt ngay lập tức.</p>
<pre><code class="language-python"># chay/pvbt-4-5-lab/01-starter-design-audit.py (CỐ Ý CHỨA LỖI)
import numpy as np

WEIGHTS = np.array([0.12, 0.12, 0.14, 0.16, 0.28, 0.18])


def buggy_score_session(scores, hld_done_min, deep_dive_min, closing_min):
    # LỖI 1: Trung bình cộng ngây thơ che mất HLD trễ phút 36, đào sâu 5p và S7 = 1.0!
    scores_arr = np.array(scores, dtype=float)
    avg = float(np.mean(scores_arr))
    verdict = "PASS_MID" if avg &gt;= 2.8 else ("PASS_NEW_GRAD" if avg &gt;= 2.4 else "NO_HIRE")
    return {"avg": round(avg, 2), "verdict": verdict}


def buggy_estimate_locker_load(campuses, lockers_per_campus, checkouts_per_locker_day):
    # LỖI 2: Chia đều 86.400 giây cả ngày (bỏ sót cú sốc giờ đổi ca 15 phút)
    # LỖI 3: Chỉ nhân payload thô (bỏ sót hệ số phình 2,5x của chỉ mục + WAL [nhật ký ghi trước để phục hồi] + MVCC [cơ chế đa phiên bản dòng của PostgreSQL])
    total_lockers = campuses * lockers_per_campus
    daily_events = total_lockers * checkouts_per_locker_day * 2
    avg_qps = daily_events / 86400.0
    storage_30d_gb = (daily_events * 512 * 30) / (1024 ** 3)
    return {
        "total_lockers": total_lockers,
        "daily_events": daily_events,
        "qps_reported": round(avg_qps, 2),
        "storage_30d_gb": round(storage_30d_gb, 3),
    }</code></pre>
<p>Chạy <code>.venv/bin/python chay/pvbt-4-5-lab/01-starter-design-audit.py</code> (output đo thật trên máy soạn macOS arm64, Python 3.14.6):</p>
<div class="out">=== STARTER AUDIT (BUGGY) — LabFlow Smart Locker 45-min Interview ===
Candidate A (HLD at 36m, S7=1.0) -&gt; naive avg=2.92 verdict=PASS_MID (WRONG: hides fatal gates!)
50-campus pivot (buggy flat avg) -&gt; lockers=10000 | events/day=240000 | qps=2.78 req/s | 30d_storage=3.433 GB (WRONG: underestimates peak burst &amp; DB overhead!)</div>

<p>Tiếp theo, mở và chạy tệp mô phỏng Node.js khởi đầu <code>02-starter-smartlocker-sim.mjs</code> phơi bày cả 4 lỗi HLD + OOD cùng lúc:</p>
<pre><code class="language-javascript">// chay/pvbt-4-5-lab/02-starter-smartlocker-sim.mjs (CỐ Ý CHỨA LỖI)
// LỖI A: Cửa sổ cố định (thủng biên 2x) + chặn cứng cả RETURN_KIT khi Redis sập
class BuggyRateLimiter {
  constructor(limitPerSec) { this.limit = limitPerSec; this.buckets = new Map(); this.redisDown = false; }
  allow(userId, nowMs, routeType) {
    if (this.redisDown) return { allowed: false, code: 503, reason: 'REDIS_DOWN_BLOCK_ALL' };
    const secWindow = Math.floor(nowMs / 1000);
    const key = &#96;&#36;{userId}:&#36;{secWindow}&#96;;
    const count = (this.buckets.get(key) ?? 0) + 1;
    this.buckets.set(key, count);
    return count &gt; this.limit
      ? { allowed: false, code: 429, reason: 'FIXED_WINDOW_LIMIT' }
      : { allowed: true, code: 200, reason: 'OK' };
  }
}

// LỖI B: Kiểm-rồi-cấp trên ảnh chụp cũ + thiếu Idempotency-Key khi thử lại
class BuggyLockerAllocator {
  constructor(slotIds) { this.slots = new Map(slotIds.map((id) =&gt; [id, { status: 'FREE', holder: null }])); }
  claimBatchConcurrently(requests) {
    const freeSnapshot = [...this.slots.entries()].filter(([, s]) =&gt; s.status === 'FREE');
    return requests.map((req) =&gt; {
      if (freeSnapshot.length === 0) return { studentId: req.studentId, ok: false, slotId: null };
      const [slotId] = freeSnapshot[0]; // Mọi lượt quét đồng thời cùng bốc đúng 1 ngăn!
      this.slots.set(slotId, { status: 'HELD', holder: req.studentId });
      return { studentId: req.studentId, ok: true, slotId };
    });
  }
  claimSingleRetry(studentId) {
    for (const [id, s] of this.slots.entries()) {
      if (s.status === 'FREE') { this.slots.set(id, { status: 'HELD', holder: studentId }); return { ok: true, slotId: id }; }
    }
    return { ok: false, slotId: null };
  }
}

// LỖI C: Thiếu hộp cát non-prod (rò email thật) + bão retry đồng loạt ở t=1,2,3,4
// LỖI D: Nhánh if/else tính phí cứng, thêm EXAM_WEEK_GRACE là gãy mã lõi</code></pre>
<p>Chạy <code>node chay/pvbt-4-5-lab/02-starter-smartlocker-sim.mjs</code> (output thật trên máy soạn macOS arm64, Node.js v26.8.1):</p>
<div class="out">=== STARTER SIM (BUGGY) — LabFlow Smart Locker ===
Bug A (RateLimit): passedIn100ms=20/20 (2x BOUNDARY LEAK!) | returnDuringOutage=503 (BLOCKED!)
Bug B (Allocator): LK-01 doubleAssignedTo=5/5 students | retrySlots=[LK-01, LK-02] (DUPLICATE LOCK!)
Bug C (Notif): env=staging realEmailsSent=1 (SANDBOX LEAK!) | retryPeak=1000 req/s
Bug D (OOD/OCP): Unsupported role/policy: EXAM_WEEK_GRACE (REQUIRES MODIFYING CORE!)</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin vào QPS trung bình 24 giờ và điểm trung bình cộng không chốt liệt.</strong> Nhìn Ứng viên A ở trên: trung bình cộng <code>2,92</code> trông như đạt mức Mid-Level, dù thực tế vẽ HLD tới phút 36 khiến gần như không còn thời gian đào sâu và bỏ trắng phần rủi ro (<code>S7 = 1,0</code>). Tương tự, lấy 240.000 sự kiện tủ/ngày chia cho 86.400 giây ra con số êm ru <code>2,78 req/s</code> — che mất hoàn toàn cú sốc đổi ca <code>320,0 req/s</code> (gấp 115 lần!) và đỉnh tuần thi <code>2.666,7 req/s</code>. Luôn gắn chốt liệt thời gian và tính tải đỉnh từ giả định hành vi nói rõ.</p></div>

<h3>4. Gợi ý 3 bậc (tự làm trước; kẹt mới mở từng bậc)</h3>
<p>Hãy tự mở hai tệp khởi đầu và tự sửa trước khi kéo xuống phần lời giải tham khảo. Nếu bí ở đâu, chỉ đọc lần lượt từng bậc dưới đây:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 1 — Hướng nghĩ (nhìn vào đâu)</div><div class="lz-nsub">Ở Phần 1, hãy so khung thời gian 24 giờ phẳng (86.400 giây) với khung đổi ca 15 phút ở trường đại học (900 giây), và tự hỏi vì sao một điểm liệt kéo rớt cả bảng điểm đẹp. Ở Phần 2, lần vết điều gì xảy ra khi 20 request kẹp quanh mốc <code>t = 950ms</code> và <code>t = 1050ms</code>, khi 5 người cùng đọc 1 ảnh chụp danh sách tủ trống, và khi 1.000 job lỗi cùng bật dậy ở giây số 1. Ở Phần 3, tách phần mô tả trên "thực đơn" khỏi từng chiếc hộp vật lý có số seri, rồi thay chuỗi <code>if/else</code> bằng chiến lược tiêm vào (dependency injection).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 2 — Công thức &amp; hợp đồng cụ thể</div><div class="lz-nsub"><strong>QPS đỉnh:</strong> <code>shift_qps = (daily_events × shift_share) / 900</code>, rồi <code>peak_qps = shift_qps × burst_multiplier</code>. <strong>Đĩa CSDL 30 ngày:</strong> <code>(daily_events × 512 × 2,5 × 30) / 1024³</code>. <strong>Rate limiter:</strong> bơm token liên tục bằng <code>min(capacity, tokens + elapsedSec × refillPerSec)</code>; khi <code>redisDown</code> bật, tách nhánh riêng cho <code>routeType === 'RETURN_KIT'</code>. <strong>Bẫy Jitter:</strong> nếu chia giỏ theo giây nguyên và đặt <code>baseDelaySec = 1</code> thì lần thử đầu tiên <code>ceil(rand() × 1)</code> vẫn luôn bằng 1 cho cả 1.000 job — hãy bắt đầu ở <code>baseDelaySec = 4</code> (hoặc chia theo mili-giây) để trải tải ngay từ lần đầu.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 3 — Khung kiến trúc sát lời giải</div><div class="lz-nsub">Trong <code>04-solution-smartlocker-hld.mjs</code>, gọi <code>reapExpired(nowMs)</code> ở đầu cả <code>claimSlot</code> lẫn <code>confirmPickup</code>, lưu phản hồi theo khoá <code>studentId:idempotencyKey</code>, và từ chối mọi xác nhận ở <code>nowMs &gt;= expiresAt</code> bằng mã <code>409</code>. Trong <code>05-solution-smartlocker-lld.py</code>, tạo 3 lớp trừu tượng <code>ABC</code> (<code>SlotAllocationStrategy</code>, <code>OverdueFeePolicy</code>, <code>NotificationGateway</code>), chọn ngăn <code>AVAILABLE</code> nhỏ nhất thoả <code>size.value &gt;= model.required_size.value</code>, và bọc cả <code>checkout_kit</code> lẫn <code>return_kit</code> trong <code>with self._lock:</code>.</div></div></div>
</div>

<h3>5. Bảng chấm điểm (Rubric — tổng 10 điểm)</h3>
<p>Tự chấm trung thực bằng đầu ra chạy thật trên máy bạn — không chấm theo "cảm giác hiểu rồi":</p>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm tối đa</th><th>Bằng chứng cụ thể để đạt trọn điểm</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Điểm trọng số + 4 chốt liệt + Monte Carlo (<code>03</code>)</strong></td><td>2,0</td><td>Ứng viên A bị gắn <code>NO_HIRE_GATE_FAIL</code> đủ 4 chốt; điểm tính tay <code>2,77</code> khớp NumPy; Monte Carlo (<code>seed=42</code>) chứng minh chiến lược cân bằng (HLD ~21p) đạt &gt; 70% so với vẽ lan man/bỏ bước &lt; 5%.</td></tr>
    <tr><td><strong>2. Ước lượng có giả định &amp; ma trận độ nhạy 4 bậc (<code>03</code>)</strong></td><td>1,5</td><td>Đủ 4 kịch bản (1 → 50 → Tuần thi 10× → 200 cơ sở) ra QPS đỉnh, băng thông, đĩa 2,5×, bộ đệm rớt mạng 5 phút và ngưỡng chuyển tầng kiến trúc rõ ràng.</td></tr>
    <tr><td><strong>3. Vá HLD: Token Bucket, Cấp tủ nguyên tử, Jitter &amp; Hộp cát (<code>04</code>)</strong></td><td>2,5</td><td><code>OK 10/10</code> xanh; cú đánh 100ms bị chặn ≤ 11/20; Redis sập tách <code>503/200</code>; phát lại idempotent trả đúng <code>holdId</code> cũ; xác nhận phút 181s trả <code>409</code>; staging gửi <code>0</code> email thật; Full Jitter giảm đỉnh &gt; 2,5×; benchmark 5.000 lượt có <code>0</code> cấp trùng.</td></tr>
    <tr><td><strong>4. OOD/LLD Interface-First + đua 30 luồng (<code>05</code>)</strong></td><td>2,0</td><td><code>OK 10/10</code> xanh; tách <code>KitModel</code> khỏi <code>PhysicalKitUnit</code>; lắp nóng <code>ExamGraceFeePolicy</code> không sửa <code>SmartLockerService</code>; cách ly <code>DAMAGED</code>; đua 30 luồng chứng minh <code>UnsafeLocker &gt; 1</code> vs <code>ThreadSafeLocker === 1</code>.</td></tr>
    <tr><td><strong>5. Kiểm tự động Mốc dự án 4 (<code>06</code>)</strong></td><td>2,0</td><td>Tệp <code>milestone4-pack.json</code> của chính bạn đạt <code>7/7 checks passed</code> (3 bản System Design có đủ 7 bước, giả định gắn nhãn <code>[ASSUMPTION]</code>, kịch bản bẻ lái 3 nhịp, 1 bản OOD/LLD, bảng trắng 4 vùng và bằng chứng ghi âm 45 phút).</td></tr>
  </tbody>
</table>

<h3>6. Nếu… thì sao? &amp; Góc kẻ xấu (sự cố thật + cách phòng)</h3>
<p>Ở 10 phút cuối buổi phỏng vấn Big Tech, điểm cộng lớn nhất đến từ việc bạn chủ động tự đặt câu hỏi "nếu… thì sao?" và lật góc nhìn kẻ xấu trước khi người phỏng vấn phải nhắc:</p>
<ul>
  <li><strong>Nếu cả dãy tủ thông minh mất Wi-Fi trường 5 phút đúng lúc 200 sinh viên xếp hàng trả bộ kit cuối giờ thì sao?</strong> Nếu màn hình tủ bắt buộc gọi được về cloud mới chịu bật chốt cửa để trả đồ, sinh viên sẽ kẹt cứng ngoài hành lang hoặc bỏ bừa thiết bị lên mặt tủ. Cách phòng: bộ điều khiển cục bộ tại tủ lưu danh sách chữ ký token trả đồ ngoại tuyến (offline signed return token) cho các số seri đang được mượn, cho phép mở ngăn cất kit và ghi nhận vào hàng đợi bền vững cục bộ (local outbox), rồi đồng bộ lại về PostgreSQL kèm <code>Idempotency-Key</code> ngay khi có mạng (bảng S3 ở Phần 1 cho thấy vì sao cần tính sẵn kích thước bộ đệm 5 phút!).</li>
  <li><strong>Nếu backend mở rộng từ 1 container Node.js lên 4 container sau nginx thì sao?</strong> Khoá nội tiến trình <code>threading.Lock</code> (Python) hay event loop đơn luồng (Node.js) không còn bảo vệ được ngăn tủ dùng chung giữa nhiều container. Cách phòng: giữ nguyên hoàn toàn tầng miền OOD, chỉ đẩy ranh giới loại trừ lẫn nhau xuống PostgreSQL bằng <code>SELECT ... FOR UPDATE SKIP LOCKED</code> trong một giao dịch (xem Phần 4 lời giải), hoặc dùng chỉ mục duy nhất có điều kiện (partial unique index).</li>
  <li><strong>Nếu tác vụ gửi thông báo chạy đồng bộ quá 140 giây bên trong một request HTTP đi qua Cloudflare thì sao?</strong> Từ rào cản vận hành của notes.example<code></code>, Cloudflare cắt đứt request quá ~100–125 giây bằng lỗi <strong>524</strong>. Cách phòng: trả ngay <code>202 Accepted</code>, đẩy việc sang hàng đợi tách làn Push/Email để worker xử lý bất đồng bộ kèm consumer idempotent.</li>
  <li><strong>Góc kẻ xấu — Bot ôm tủ, quét QR giả mạo và rò dữ liệu từ staging ra production:</strong>
    <ul>
      <li><em>Bot ôm sạch tủ lúc mở ca:</em> Kẻ phá rối chạy script gọi <code>POST /v1/lockers/holds</code> với 200 <code>Idempotency-Key</code> mới liên tiếp lúc 07:29:59 để giữ sạch 200 bộ ESP32 suốt 3 phút, khóa tay sinh viên thật. <strong>Cách phòng:</strong> ghép trần giữ chỗ đang hoạt động theo từng sinh viên (tối đa 1 <code>HOLD</code>/sinh viên ép ở tầng CSDL bằng partial unique index), Token Bucket theo cả IP lẫn tài khoản, và mã QR ký số đổi mới mỗi 30 giây ngay trên màn hình tủ vật lý.</li>
      <li><em>Sự cố mẫu #1 — <code>notes.example</code> rò hộp cát non-prod (02/05/2026):</em> Chạy dev/test ở máy cá nhân bằng khoá thật khiến 64 tệp rác lọt lên bucket R2 production và gửi email báo cáo thật gây hàng chục thư trả về tới địa chỉ giả. <strong>Cách phòng ngay trong bài lab:</strong> <code>SafeNotificationDispatcher</code> và <code>SandboxNotificationGateway</code> (áp dụng DIP — Dependency Inversion Principle, phụ thuộc vào interface trừu tượng thay vì lớp triển khai gửi email thật) mặc định chặn mọi gửi thật khi <code>env !== 'production'</code> — không bao giờ đặt cược an toàn vào trí nhớ con người.</li>
      <li><em>Sự cố mẫu #2 — <code>notes.example</code> đua phát hành (11–12/03/2026) &amp; đua deploy (23/01 &amp; 26/01/2026):</em> Nhiều phiên bấm phát hành gây 11 lần tăng phiên bản trong 4,5 giờ và dựng đè vì <code>concurrency:</code> của GitHub Actions chỉ xếp hàng chứ không chặn việc trùng; trước đó hai quy trình deploy đua nhau gây lỗi 500 lệch schema và container chết <code>Exited (137)</code>. <strong>Bài học phỏng vấn:</strong> xếp hàng không đồng nghĩa chống trùng — luôn cần chốt kiểm trạng thái nguyên tử + <code>Idempotency-Key</code>.</li>
      <li><em>Sự cố thật #3 — GitLab.com sập CSDL (31/01/2017, postmortem chính thức 10/02/2017):</em> Dưới tải cao và độ trễ nhân bản (replication lag), kỹ sư xoá nhầm thư mục CSDL và phát hiện nhiều tuyến sao lưu đã hỏng âm thầm trước đó. <strong>Bài học Bước 7 (Rủi ro &amp; Đánh đổi):</strong> đừng chốt bài bằng câu chung chung "hệ thống có backup hằng ngày" — hãy nói rõ diễn tập khôi phục định kỳ, cảnh báo độ trễ nhân bản và rào bảo vệ môi trường.</li>
    </ul>
  </li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Sập Jitter ở giây nguyên và bật fail-closed mù quáng cho mọi tuyến.</strong> Hai bẫy tinh vi rất hay hạ gục ứng viên chỉ học thuộc tên kỹ thuật mà không chạy thử: (1) Nếu bạn làm tròn độ trễ retry theo giây nguyên và đặt <code>baseDelaySec = 1</code>, thì <code>ceil(rand() × 1)</code> luôn bằng <code>1</code> với 100% job lỗi — tạo nguyên một cú đánh 1.000 req/s ở giây đầu tiên dù miệng nói "Full Jitter"! Hãy bắt đầu ở <code>baseDelaySec = 4</code> (hoặc dùng mili-giây). (2) Đặt mọi tuyến thành fail-closed khi Redis sập nghe có vẻ "chắc ăn", nhưng lại khoá luôn cửa trả đồ của sinh viên. Luôn tách rõ tuyến tạo mới / tốn tiền (fail-closed) khỏi tuyến trả thiết bị / đọc phụ (fail-open có trần mềm cục bộ).</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Tài liệu chuẩn bị phỏng vấn chính thức từ Amazon (<code>sde-ii-interview-prep</code>), Meta (<code>swe-prep-onsite</code>), Google (<code>how-we-hire</code>) và sách SRE Workbook của Google (chương <em>Non-Abstract Large System Design</em>) đều xoay quanh cùng một thực tế sau cánh gà:</p>
<ul>
  <li><strong>Tín hiệu trên phiếu chấm quan trọng hơn sơ đồ học thuộc:</strong> Ngay sau buổi phỏng vấn, kỹ sư viết nhận xét độc lập theo từng trục tín hiệu rõ ràng — biết chốt phạm vi mơ hồ, ước lượng nói rõ giả định, ranh giới API/dữ liệu sạch, phản ứng bình tĩnh trước cú bẻ lái, đào sâu đúng một nút thắt và tự gọi tên điểm hỏng. Một sơ đồ chép thuộc lòng sẽ vỡ ngay khi người phỏng vấn đổi một giả định.</li>
  <li><strong>Chốt liệt quan trọng hơn việc làm đẹp một góc:</strong> Dành 35 phút vẽ hàng chục microservice rồi chỉ còn 3 phút nói nút thắt và 0 phút cho rủi ro/đánh đổi sẽ tạo tín hiệu rỗng ở đúng những trục nặng điểm nhất — đúng cơ chế 4 chốt liệt mà <code>03-solution-design-audit.py</code> mô phỏng.</li>
  <li><strong>Kỳ vọng HLD và LLD khác nhau theo cấp bậc:</strong> Vòng New Grad / SDE I thường ưu tiên bài HLD phạm vi gọn hoặc vòng OOD/LLD (như các lớp Smart Locker và khoá đồng thời ở bài này) để xem ranh giới sạch, code chạy được và bắt ca biên. Vòng Mid-Level / SDE II kỳ vọng bạn tự làm chủ đồng hồ 45 phút, tự tính lại khi bị bẻ lái, và nối được bất biến ở tầng code với lưu trữ phân tán (<code>SKIP LOCKED</code>, Outbox, chính sách fail-open/fail-closed).</li>
  <li><strong>Trung thực về sự cố thật là điểm cộng lớn:</strong> Kể đúng bài học từ hệ thống Minh tự vận hành (như chốt hộp cát 02/05/2026 hay bài học smoke-test sau sự cố 502 glibc/musl 10/03/2026 của <code>notes.example</code> — tuyệt đối không bịa số người dùng) cho thấy tư duy vận hành thật hơn hẳn việc thuộc lòng từ khoá.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher — "Vì sao bạn tách <code>KitModel</code> khỏi <code>PhysicalKitUnit</code> và <code>LockerCompartment</code> thay vì chỉ để một cột số nguyên <code>quantity</code> trên <code>KitModel</code>?"</strong>
    <br /><em>Câu trả lời mẫu ngắn:</em> "Một con số tồn kho chỉ cho biết còn 5 bộ ESP32 chứ không cho biết cánh cửa tủ nào đang giữ bộ tốt, bộ nào vừa bị trả lại trong tình trạng gãy chân cắm. Tách danh mục khỏi bản sao vật lý có số seri và cánh cửa tủ giúp em cách ly đúng 1 chiếc <code>DAMAGED</code> mà không chặn 4 chiếc còn lại, đồng thời áp luật vừa kích thước rất sạch."
    <br /><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Nếu sinh viên trả một bộ ESP32 cỡ <code>SMALL</code> vào ngăn tủ cỡ <code>LARGE</code>, chiến lược chọn ngăn của bạn xử lý thế nào và vì sao?"
    <br /><em>Lỗi trả lời hay gặp:</em> Chỉ lưu một trường <code>stock_count</code>, tới lúc viết hàm mở cửa mới nhận ra không biết mở ngăn nào và không truy được ai làm hỏng chiếc <code>SN-101</code>.</li>
  <li><strong>New Grad — "Ước lượng 50 cơ sở cho ra trung bình 2,78 req/s — vì sao bạn không dừng ở đó và dùng một bảng chưa đánh chỉ mục là đủ?"</strong>
    <br /><em>Câu trả lời mẫu ngắn:</em> "Lưu lượng mượn kit ở trường không dàn đều 24 giờ; nếu 40% lượt dồn vào 15 phút đổi ca kèm hệ số đỉnh 3× thì tải đỉnh vọt lên 320 req/s — gấp hơn 100 lần trung bình phẳng — và tuần thi có thể vượt 2.600 req/s. Thiết kế theo trung bình phẳng sẽ sập đúng lúc sinh viên cần tủ nhất."
    <br /><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Vì sao bạn nhân dung lượng bản ghi thô với hệ số 2,5× khi tính đĩa PostgreSQL 30 ngày?"
    <br /><em>Lỗi trả lời hay gặp:</em> Chỉ chia tổng sự kiện ngày cho 86.400 giây rồi quên luôn chỉ mục B-tree, WAL và phần phình MVCC.</li>
  <li><strong>Mid-Level (1–2 năm) — "Hãy lần từng bước tranh chấp nếu yêu cầu xác nhận mở tủ của sinh viên tới ở giây 181 đúng lúc bộ dọn hết hạn <code>HOLD</code> 180 giây chạy qua."</strong>
    <br /><em>Câu trả lời mẫu ngắn:</em> "Cả bộ dọn lẫn endpoint xác nhận đều phải đi qua cùng một khoá dòng hoặc câu cập nhật có điều kiện nguyên tử <code>WHERE status = 'HELD' AND hold_id = $1 AND expires_at &gt; NOW()</code>. Nhờ vậy chỉ có đúng một trong hai thắng: hoặc xác nhận chuyển sang <code>CHECKED_OUT</code> trước hạn, hoặc bản ghi đã hết hạn và trả <code>409</code> — không bao giờ mở nhầm cánh cửa vừa được cấp cho sinh viên khác."
    <br /><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Nếu chốt điện cánh cửa tủ đã bật mở nhưng gói tin HTTP phản hồi về app bị rớt giữa chừng vì Wi-Fi yếu thì sao?"
    <br /><em>Lỗi trả lời hay gặp:</em> Chỉ dùng <code>setTimeout</code> trong RAM của một pod Node.js mà không kiểm tra điều kiện trạng thái + hạn ở tầng CSDL.</li>
  <li><strong>Senior / 3+ năm — "Nếu Redis sập đúng giờ đổi ca trên 200 cơ sở, cổng Smart Locker nên fail-open hay fail-closed — và bán kính ảnh hưởng của lựa chọn đó là gì?"</strong>
    <br /><em>Câu trả lời mẫu ngắn:</em> "Em tách chính sách theo rủi ro tuyến. <code>CLAIM_SLOT</code> chọn fail-closed (<code>503</code>) hoặc hạ xuống kiểm soát chặt ở tầng CSDL để bot không hút cạn kit và đánh sập PostgreSQL. Ngược lại, <code>RETURN_KIT</code> chọn fail-open kèm xô token cục bộ giới hạn trên từng pod để sinh viên không bị kẹt thiết bị ngoài hành lang mà vẫn có trần chống DDoS."
    <br /><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Làm sao ngăn bão kết nối lại từ 200 cụm tủ ngay giây đầu tiên Redis vừa sống dậy?"
    <br /><em>Lỗi trả lời hay gặp:</em> Trả lời cụt lủn một từ "fail-open" hoặc "fail-closed" mà không tách theo tác động nghiệp vụ và không chặn bão phục hồi bằng jitter.</li>
</ol>

<h3>🛠 Mốc dự án 4 — Bộ 3 bản System Design có ước lượng &amp; 1 bản OOD/LLD Interface-First</h3>
<p>Ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-8-bat-dau-tai-day">Bài 0.8</a>, bạn đã đăng ký một nhánh (A, B, C, D hoặc E) cho dự án xuyên suốt <strong>Bộ hồ sơ Big Tech của bạn</strong>. Mốc dự án 4 dựng xong phần lõi System Design &amp; OOD mà bạn sẽ đem đi thi thử ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-2-mock-design">Bài 11.2 (Buổi thử System Design 45 phút)</a> và lắp vào bộ hồ sơ hoàn chỉnh ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-1-ho-so">Bài 12.1</a>.</p>

<table>
  <thead>
    <tr><th>Nhánh đã đăng ký (từ Bài 0.8)</th><th>3 bản System Design (có ước lượng &amp; kịch bản bẻ lái)</th><th>1 bản OOD / LLD Interface-First</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Nhánh A — Backend / Fullstack New Grad</strong></td><td>(1) Rate Limiter cổng AI (mẫu <code>notes.example</code>), (2) Dịch vụ thông báo đa kênh LabFlow, (3) LabFlow Smart Locker hoặc Đặt phòng lab</td><td>LabFlow Smart Locker &amp; Mượn Kit (hoặc Bãi đỗ xe / Thư viện) đủ 3 interface + khoá đồng thời</td></tr>
    <tr><td><strong>Nhánh B — DevOps / SRE / Cloud</strong></td><td>(1) Pipeline Deploy Container không gián đoạn &amp; Smoke-Test, (2) Thu nhận dữ liệu cảm biến LabFlow IoT, (3) Rate Limiter tách tuyến fail-open/fail-closed</td><td>Bộ kiểm tra sức khoẻ &amp; Cầu dao (Circuit Breaker) với chiến lược Probe/Fallback tiêm vào + khoá chuyển trạng thái</td></tr>
    <tr><td><strong>Nhánh C — AI / ML Engineer (Sản phẩm)</strong></td><td>(1) Cổng LLM nhiều nhà cung cấp có trần chi phí &amp; cầu dao (<code>notes.example</code>), (2) Proxy chạy tác vụ AI bất đồng bộ/stream (tránh lỗi 524 Cloudflare), (3) Bộ điều phối lease agent AI của TaskHub</td><td>Bộ định tuyến Việc → Model &amp; Chốt ngân sách với Provider/TokenCounter/Fallback tiêm qua interface</td></tr>
    <tr><td><strong>Nhánh D — Remote / Ra nước ngoài</strong></td><td>Chọn 3 bản thiết kế khớp đúng vị trí nhắm tới ở nước ngoài (viết sạch bằng tiếng Anh để luyện nói 45 phút)</td><td>1 bản OOD/LLD Interface-First tiếng Anh kèm kịch bản nói SOLID trong 15 giây</td></tr>
    <tr><td><strong>Nhánh E — Tự chọn</strong></td><td>3 hệ thống riêng biệt gắn với 2 dự án thật của bạn (đủ S1–S7, giả định gắn nhãn <code>[ASSUMPTION]</code>, bẻ lái ≥ 5×)</td><td>1 module miền cốt lõi từ dự án của bạn tách danh mục khỏi bản thể vật lý + ≥ 2 interface</td></tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chốt 1–2</span><span class="lz-t">3 bản thiết kế &amp; Nhịp 7 bước</span><span class="lz-d">Nhánh hợp lệ (A–E), ≥ 3 System Design khác nhau, đủ S1–S7, HLD ≤ 26p, Đào sâu ≥ 10p, Kết bài ≥ 4p.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 3–4</span><span class="lz-t">Giả định, Bẻ lái &amp; Chốt an toàn</span><span class="lz-d">≥ 2 giả định nói rõ, QPS đỉnh ≥ QPS TB, đĩa 30 ngày, độ nhạy ≥ 5×, bẻ lái 3 nhịp và chốt chống trùng/hộp cát.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 5</span><span class="lz-t">Hợp đồng OOD / LLD</span><span class="lz-d">Tách danh mục khỏi bản sao vật lý, ≥ 2 interface OCP/DIP và chốt bảo vệ đồng thời rõ ràng.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 6–7</span><span class="lz-t">Bằng chứng &amp; Trung thực</span><span class="lz-d">Ảnh xuất bảng trắng 4 vùng, ≥ 1 bản ghi âm tự trình bày 45 phút, điểm 6 trục không trục nào &lt; 2,0, không bịa số thật.</span></div>
</div>

<p>Chạy bộ kiểm tự động 7 chốt <code>chay/pvbt-4-5-lab/06-milestone4-validator.mjs</code> cho tệp JSON Mốc dự án 4 của chính bạn:</p>
<pre><code class="language-javascript">// chay/pvbt-4-5-lab/06-milestone4-validator.mjs (lược trích 7 chốt kiểm tự động)
const VALID_TRACKS = new Set(['A', 'B', 'C', 'D', 'E']);

export function validateMilestone4(pack) {
  const issues = [];
  let passedChecks = 0;

  // Chốt 1: Nhánh hợp lệ + &gt;= 3 bản System Design khác nhau
  const designs = Array.isArray(pack.systemDesigns) ? pack.systemDesigns : [];
  const distinctTitles = new Set(designs.map((d) =&gt; String(d.title ?? '').trim().toLowerCase()).filter(Boolean));
  if (!VALID_TRACKS.has(pack.track)) issues.push('Gate 1: track must be one of A, B, C, D, E');
  if (designs.length &lt; 3 || distinctTitles.size &lt; 3) issues.push(&#96;Gate 1: need &gt;= 3 distinct System Design briefs (got &#36;{distinctTitles.size})&#96;);
  else if (VALID_TRACKS.has(pack.track)) passedChecks++;

  // Chốt 2: Đủ 7 bước + mốc giờ (hldDoneMin &lt;= 26, deepDiveMin &gt;= 10, closingMin &gt;= 4)
  // Chốt 3: Giả định nói rõ + peakQps &gt;= avgQps + storage30dGb &gt; 0 + sensitivityMultiplier &gt;= 5
  // Chốt 4: Kịch bản bẻ lái 3 nhịp (acknowledge/recalculate/adaptAndCost) + safetyGuard
  // Chốt 5: OOD/LLD (catalogVsUnitSplit, &gt;= 2 interfaces, concurrencyGuard)
  // Chốt 6: Bảng trắng 4 vùng + bản ghi âm 45p + 6 điểm rubric đều &gt;= 2.0
  // Chốt 7: Gắn nhãn [ASSUMPTION] cho số giả định &amp;&amp; không bịa số liệu dự án thật
  return { passedChecks, totalChecks: 7, ok: passedChecks === 7 &amp;&amp; issues.length === 0, issues };
}</code></pre>
<p>Output chạy thật của <code>node chay/pvbt-4-5-lab/06-milestone4-validator.mjs</code> (máy soạn macOS arm64, Node.js v26.8.1):</p>
<div class="out">BROKEN SAMPLE: FAIL: 19 issue(s) found (0/7 checks passed)
  - Gate 1: track must be one of A, B, C, D, E
  - Gate 1: need &gt;= 3 distinct System Design briefs (got 1)
  - Gate 2: design #1 covers 3/7 steps (need S1..S7)
  - Gate 2: design #1 HLD finished at 34m (must be &lt;= 26m)
  - Gate 2: design #1 deep dive 6m &lt; 10m
VALID SAMPLE: PASS: 7/7 checks passed — Milestone 4 kit is verified and ready for Chapter 5.</div>

<div class="callout ok"><p><strong>🎯 Mốc dự án 4 Đạt khi:</strong></p>
<ul>
  <li>Thư mục <code>milestone-4-system-design/</code> trong repo của bạn có đủ 3 bản System Design markdown (kèm ảnh xuất bảng trắng 4 vùng), 1 tệp OOD/LLD chạy được, và 1 đường dẫn bản ghi âm/quay màn hình buổi trình bày 45 phút có bấm giờ.</li>
  <li>Chạy <code>06-milestone4-validator.mjs</code> trên tệp <code>milestone4-pack.json</code> của chính bạn in ra <code>PASS: 7/7 checks passed</code>.</li>
  <li>Mọi con số quy mô giả định cho buổi phỏng vấn đều gắn nhãn <code>[ASSUMPTION]</code>, còn mọi chi tiết về dự án của bạn đều đúng sự thật, không thổi phồng.</li>
</ul>
<p><strong>Nộp bài:</strong> Commit và gắn tag <code>milestone-4</code> trong kho luyện phỏng vấn cá nhân của bạn, lưu ảnh chụp đầu ra bộ kiểm, và giữ sẵn thư mục này để dùng tiếp ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-1-neu-da-hoc-devops">Chương 5 (Vòng DevOps &amp; SRE)</a> và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-11-2-mock-design">Bài 11.2</a>.</p></div>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Chỉ đọc bốn phần lời giải dưới đây <em>sau khi</em> bạn đã tự tay sửa hai tệp khởi đầu. Đối chiếu từng phép tính, từng test biên và từng ranh giới interface của bạn với bản chuẩn.</p>

<h4>Phần 1 — Bộ kiểm toán 45 phút, Ma trận độ nhạy năng lực &amp; Monte Carlo (Python + NumPy)</h4>
<p>Tính tay từng bước trước để hiểu trực giác, rồi kiểm lại bằng NumPy cho ra đúng từng chữ số:</p>
<ul>
  <li><strong>Điểm trọng số 6 trục (Ứng viên A):</strong> điểm <code>[3,5 · 3,5 · 3,5 · 3,5 · 2,5 · 1,0]</code> với trọng số <code>[0,12 · 0,12 · 0,14 · 0,16 · 0,28 · 0,18]</code>:
  <br /><code>S = 3,5×0,12 + 3,5×0,12 + 3,5×0,14 + 3,5×0,16 + 2,5×0,28 + 1,0×0,18 = 0,42 + 0,42 + 0,49 + 0,56 + 0,70 + 0,18 = 2,77</code>.
  <br />Dù <code>2,77 ≥ 2,60</code>, Ứng viên A vi phạm cả bốn chốt liệt cứng (<code>HLD 36p &gt; 26p</code>, <code>Đào sâu 5p &lt; 10p</code>, <code>Kết bài 1p &lt; 4p</code>, <code>S7 = 1,0 &lt; 2,0</code>) ⇒ kết luận <code>NO_HIRE_GATE_FAIL</code>.</li>
  <li><strong>Toán năng lực khi bị bẻ lái 50 cơ sở (<code>S1_Pivot_50Campuses</code>):</strong>
  <br />Giả định nói rõ: <code>50 cơ sở × 200 ngăn = 10.000 ngăn</code>; <code>12 lượt mượn/ngăn/ngày × 2 sự kiện (mượn + trả) = 240.000 sự kiện/ngày</code>; <code>40%</code> dồn trong 15 phút đổi ca (<code>900 giây</code>); hệ số bùng tải ngắn <code>3×</code>; <code>512 B/sự kiện</code>; hệ số phình CSDL (chỉ mục + WAL + MVCC) <code>2,5×</code>; lưu 30 ngày:
  <br />• QPS giờ đổi ca: <code>(240.000 × 0,40) / 900 = 96.000 / 900 = 106,7 req/s</code>.
  <br />• QPS đỉnh: <code>106,7 × 3 = 320,0 req/s</code> (gấp <strong>115 lần</strong> con số trung bình phẳng <code>2,78 req/s</code>!).
  <br />• Đĩa 30 ngày: <code>(240.000 × 512 × 2,5 × 30) / 1024³ = 9.216.000.000 / 1.073.741.824 ≈ 8,58 GB</code>.</li>
</ul>
<pre><code class="language-python"># chay/pvbt-4-5-lab/03-solution-design-audit.py (hàm cốt lõi — mô hình giảng dạy giả định, seed=42)
import numpy as np

AXES = ["S1_Req", "S2_Est", "S3_4_API_Data", "S5_HLD_25m", "S6_DeepDive", "S7_Risk_Tradeoff"]
WEIGHTS = np.array([0.12, 0.12, 0.14, 0.16, 0.28, 0.18], dtype=float)

def score_session_with_gates(scores, hld_done_min, deep_dive_min, closing_min):
    arr = np.array(scores, dtype=float)
    weighted = float(np.dot(arr, WEIGHTS))
    failed_gates = []
    if hld_done_min &gt; 26: failed_gates.append(f"HLD_LATE({hld_done_min}m&gt;26m)")
    if deep_dive_min &lt; 10: failed_gates.append(f"DEEP_DIVE_SHORT({deep_dive_min}m&lt;10m)")
    if closing_min &lt; 4: failed_gates.append(f"NO_CLOSING_RISKS({closing_min}m&lt;4m)")
    min_idx = int(np.argmin(arr))
    if arr[min_idx] &lt; 2.0: failed_gates.append(f"FATAL_FLOOR({AXES[min_idx]}={arr[min_idx]:.1f}&lt;2.0)")
    verdict = "NO_HIRE_GATE_FAIL" if failed_gates else ("STRONG_MID_SDE2" if weighted &gt;= 3.20 else ("PASS_NEW_GRAD" if weighted &gt;= 2.60 else "BORDERLINE_NO_HIRE"))
    return {"weighted": round(weighted, 2), "verdict": verdict, "failed_gates": failed_gates}

def estimate_locker_capacity(name, campuses, lockers_per_campus, checkouts_per_locker_day,
                             shift_share=0.40, shift_window_sec=900, burst_multiplier=3.0,
                             payload_bytes=512, db_overhead_factor=2.5, retention_days=30, outage_buffer_min=5):
    total_lockers = campuses * lockers_per_campus
    daily_events = total_lockers * checkouts_per_locker_day * 2
    shift_qps = (daily_events * shift_share) / shift_window_sec
    peak_qps = shift_qps * burst_multiplier
    peak_bw_mbps = (peak_qps * payload_bytes * 8.0) / 1_000_000.0
    storage_gb = (daily_events * payload_bytes * db_overhead_factor * retention_days) / (1024.0 ** 3)
    outage_queue_events = int(round(peak_qps * outage_buffer_min * 60))
    arch_tier = ("Single PostgreSQL + Redis" if peak_qps &lt; 500
                 else "PG Primary/Read-Replica + Redis Lua + Queue" if peak_qps &lt; 5000
                 else "Partitioned PG + Sharded Redis + Kafka/Queue")
    return {"name": name, "peak_qps": round(peak_qps, 1), "peak_bw_mbps": round(peak_bw_mbps, 2),
            "storage_gb": round(storage_gb, 2), "outage_queue_events": outage_queue_events, "arch_tier": arch_tier}</code></pre>
<p>Output chạy thật của <code>.venv/bin/python chay/pvbt-4-5-lab/03-solution-design-audit.py</code> (đo trên máy soạn macOS arm64, Python 3.14.6, NumPy 2.5.2, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">=== SOLUTION PART 1 — 45-min System Design Auditor &amp; Capacity Sensitivity ===
Candidate A -&gt; weighted=2.77 | verdict=NO_HIRE_GATE_FAIL | gates=['HLD_LATE(36m&gt;26m)', 'DEEP_DIVE_SHORT(5m&lt;10m)', 'NO_CLOSING_RISKS(1m&lt;4m)', 'FATAL_FLOOR(S7_Risk_Tradeoff=1.0&lt;2.0)']
Candidate B -&gt; weighted=2.85 | verdict=PASS_NEW_GRAD | gates=[]
Candidate C -&gt; weighted=3.4 | verdict=STRONG_MID_SDE2 | gates=[]

--- LabFlow Smart Locker Capacity Matrix (512B/event, 2.5x DB overhead, 30d) ---
S0_Base_1Campus        | flat=  0.06/s | shift=    2.1/s | peak=    6.4/s | bw= 0.03 Mbps | 30d=  0.17 GB | 5m_buf=   1920 | Single PostgreSQL + Redis
S1_Pivot_50Campuses    | flat=  2.78/s | shift=  106.7/s | peak=  320.0/s | bw= 1.31 Mbps | 30d=  8.58 GB | 5m_buf=  96000 | Single PostgreSQL + Redis
S2_ExamWeek_10xBurst   | flat=  5.56/s | shift=  266.7/s | peak= 2666.7/s | bw=10.92 Mbps | 30d= 17.17 GB | 5m_buf= 800000 | PG Primary/Read-Replica + Redis Lua + Queue
S3_Regional_200Camp    | flat= 22.22/s | shift= 1066.7/s | peak=10666.7/s | bw=43.69 Mbps | 30d= 68.66 GB | 5m_buf=3200000 | Partitioned PG + Sharded Redis + Kafka/Queue

--- Monte Carlo 2,000 Synthetic 45-min Sessions (seed=42) ---
A_Overbuild_HLD    | HLD=30.8m Deep= 5.7m Close=1.5m | Pass=  0.0% |
B_Balanced_7Step   | HLD=21.0m Deep=12.0m Close=5.0m | Pass= 74.8% | ##############################
C_Skip_Req_Risks   | HLD=16.1m Deep=20.3m Close=1.5m | Pass=  0.0% |

OK 6/6 assertions passed in 15.05 ms (macOS arm64, Python 3.14, single run)</div>

<p>Một phát hiện rất đáng giá từ kết quả Monte Carlo: chốt xong HLD quanh <strong>phút 21</strong> (không kéo sát tới phút 25) mới đủ khoảng đệm để đỡ cú bẻ lái 4 phút của người phỏng vấn mà vẫn giữ nguyên ≥ 10 phút Đào sâu và 5 phút Rủi ro &amp; Đánh đổi!</p>

<h4>Phần 2 — Động cơ HLD LabFlow Smart Locker đã vá (Node.js)</h4>
<pre><code class="language-javascript">// chay/pvbt-4-5-lab/04-solution-smartlocker-hld.mjs (phần vá cốt lõi cho Lỗi A, B, C)
export class TokenBucketRateLimiter {
  constructor({ capacity, refillPerSec, localEmergencyCap = 30 }) {
    this.capacity = capacity; this.refillPerSec = refillPerSec; this.localEmergencyCap = localEmergencyCap;
    this.buckets = new Map(); this.localFallbackCount = new Map(); this.redisDown = false;
  }
  allow(userId, nowMs, routeType) {
    if (this.redisDown) {
      if (routeType === 'RETURN_KIT') {
        const used = (this.localFallbackCount.get(userId) ?? 0) + 1;
        this.localFallbackCount.set(userId, used);
        return used &gt; this.localEmergencyCap
          ? { allowed: false, code: 429, reason: 'LOCAL_EMERGENCY_CAP' }
          : { allowed: true, code: 200, reason: 'FAIL_OPEN_RETURN_KIT' };
      }
      return { allowed: false, code: 503, reason: 'FAIL_CLOSED_CLAIM_SLOT' };
    }
    const st = this.buckets.get(userId) ?? { tokens: this.capacity, lastMs: nowMs };
    const refilled = Math.min(this.capacity, st.tokens + Math.max(0, (nowMs - st.lastMs) / 1000) * this.refillPerSec);
    if (refilled &lt; 1) { this.buckets.set(userId, { tokens: refilled, lastMs: nowMs }); return { allowed: false, code: 429, reason: 'TOKEN_BUCKET_EMPTY' }; }
    this.buckets.set(userId, { tokens: refilled - 1, lastMs: nowMs });
    return { allowed: true, code: 200, reason: 'OK' };
  }
}

export class AtomicLockerAllocator {
  // Dọn HOLD quá hạn trước mọi thao tác; lưu phản hồi theo Idempotency-Key;
  // chặn confirmPickup khi nowMs &gt;= expiresAt bằng 409 để không mở đè cửa đã cấp cho người khác.
  claimSlot({ studentId, idempotencyKey, nowMs }) {
    if (!idempotencyKey) return { ok: false, code: 400, reason: 'MISSING_IDEMPOTENCY_KEY' };
    this.reapExpired(nowMs);
    const idemLookup = &#96;&#36;{studentId}:&#36;{idempotencyKey}&#96;;
    if (this.idemStore.has(idemLookup)) return { ...this.idemStore.get(idemLookup), replayed: true };
    for (const [slotId, s] of this.slots.entries()) {
      if (s.status === 'FREE') {
        const holdId = &#96;HLD-&#36;{++this.seq}&#96;;
        s.status = 'HELD'; s.holder = studentId; s.holdId = holdId; s.expiresAt = nowMs + this.holdTtlMs;
        const resp = { ok: true, code: 201, slotId, holdId, expiresAt: s.expiresAt, replayed: false };
        this.idemStore.set(idemLookup, resp);
        return resp;
      }
    }
    return { ok: false, code: 409, reason: 'NO_FREE_LOCKER' };
  }
}</code></pre>
<p>Output chạy thật của <code>node chay/pvbt-4-5-lab/04-solution-smartlocker-hld.mjs</code> (đo trên máy soạn macOS arm64, Node.js v26.8.1, một lần chạy):</p>
<div class="out">=== SOLUTION PART 2 — LabFlow Smart Locker HLD Fixes (Node.js) ===
Fix A (RateLimit): passedIn100ms=11/20 | Redis down -&gt; CLAIM=503, RETURN=200
Fix B (Allocator): raceWins=2/5 conflicts=3 | replaySlot=LK-01 | late181s=409 -&gt; reclaimedBy=SV-9(DOOR_UNLOCKED)
Fix C (Notif): env=staging realSent=0 sandboxCaptured=2 | retryPeak=341 req/s (down 2.93x from 1000, span=58s)
Benchmark (5,000 claims / 500 slots): ok=500, conflict409=4500, doubleAssigned=0 in 30.67 ms (macOS arm64, Node 26.8.1, single run)
OK 10/10 assertions passed</div>

<h4>Phần 3 — Động cơ OOD / LLD Interface-First &amp; Kiểm chứng 30 luồng đồng thời (Python)</h4>
<pre><code class="language-python"># chay/pvbt-4-5-lab/05-solution-smartlocker-lld.py (thiết kế Interface-First + Lock)
from abc import ABC, abstractmethod
import threading

class SlotAllocationStrategy(ABC):
    @abstractmethod
    def select_compartment(self, compartments, model): pass

class OverdueFeePolicy(ABC):
    @abstractmethod
    def compute_vnd(self, overdue_hours: int) -&gt; int: pass

class NotificationGateway(ABC):
    @abstractmethod
    def send(self, recipient: str, message: str) -&gt; str: pass

class SmallestFitStrategy(SlotAllocationStrategy):
    def select_compartment(self, compartments, model):
        candidates = [
            c for c in compartments
            if c.status == CompartmentStatus.AVAILABLE
            and c.unit.model_code == model.model_code
            and c.unit.condition == "GOOD"
            and c.size.value &gt;= model.required_size.value
        ]
        return min(candidates, key=lambda c: (c.size.value, c.compartment_id)) if candidates else None

class ExamGraceFeePolicy(OverdueFeePolicy):
    # Chính sách lắp nóng tuần thi: miễn 2 giờ đầu, sau đó 3.000 VND/giờ
    def compute_vnd(self, overdue_hours: int) -&gt; int:
        return max(0, overdue_hours - 2) * 3000</code></pre>
<p>Output chạy thật của <code>.venv/bin/python chay/pvbt-4-5-lab/05-solution-smartlocker-lld.py</code> (đo trên máy soạn macOS arm64, Python 3.14.6, một lần chạy):</p>
<div class="out">=== SOLUTION PART 3 — LabFlow Smart Locker OOD / LLD (Python) ===
OCP &amp; Catalog/Unit check: smallestFit=C-02-S, fallback=C-01-L | standard3h=15000 VND | examGrace3h=3000 VND (status=DAMAGED) | sandboxCaptured=5
Concurrency (30 threads -&gt; 1 slot): UnsafeLocker=30/30 winners (DOUBLE-ASSIGN!) in 4.83 ms | ThreadSafeLocker=1/30 winner (0 double-assign) in 4.83 ms (macOS arm64, Python 3.14, single run)
OK 10/10 assertions passed</div>

<h4>Phần 4 — Nâng cấp khoá lên PostgreSQL nhiều pod &amp; Hợp đồng TypeScript Interface-First</h4>
<p class="note-ct">(Hai đoạn mã dưới đây là bản thiết kế minh hoạ cho môi trường production và không chạy trực tiếp trong bài — cần API TypeScript/Express và máy chủ PostgreSQL đang hoạt động; hành vi hợp đồng interface và cấp ngăn nguyên tử tương đương đã chạy kiểm chứng ở <code>04-solution-smartlocker-hld.mjs</code> và <code>05-solution-smartlocker-lld.py</code> phía trên.)</p>
<p><strong>Bước 1 — Hợp đồng TypeScript Interface-First (thói quen 3 phút đầu vòng LLD):</strong> Trước khi viết route handler hay câu SQL, chốt rõ bốn interface miền để luật chọn ngăn, chính sách phí quá hạn, kênh thông báo và khoá lưu trữ đa pod tách rời hoàn toàn nhau:</p>
<pre><code class="language-typescript">// Hợp đồng TypeScript Interface-First trong 3 phút cho LabFlow Smart Locker
export type LockerSize = 'SMALL' | 'MEDIUM' | 'LARGE';
export type CompartmentStatus = 'AVAILABLE' | 'HELD' | 'CHECKED_OUT' | 'DAMAGED';

export interface KitModel {
  readonly modelCode: string;
  readonly title: string;
  readonly requiredSize: LockerSize;
}

export interface LockerCompartment {
  readonly compartmentId: string;
  readonly size: LockerSize;
  readonly unitSerial: string;
  readonly modelCode: string;
  readonly condition: 'GOOD' | 'DAMAGED';
  status: CompartmentStatus;
}

export interface HoldResult {
  readonly holdId: string;
  readonly compartmentId: string;
  readonly unitSerial: string;
  readonly holdExpiresAt: Date;
  readonly replayed: boolean;
}

export interface SlotAllocationStrategy {
  selectCompartment(compartments: readonly LockerCompartment[], model: KitModel): LockerCompartment | null;
}

export interface OverdueFeePolicy {
  computeVnd(overdueHours: number): number;
}

export interface NotificationGateway {
  send(recipient: string, message: string): Promise&lt;string&gt;;
}

export interface LockerHoldRepository {
  claimAtomicHold(input: {
    studentId: string;
    modelCode: string;
    idempotencyKey: string;
    holdTtlSec: number;
  }): Promise&lt;HoldResult | null&gt;;
}</code></pre>
<p><strong>Bước 2 — Giao dịch PostgreSQL đa pod (<code>LockerHoldRepository.claimAtomicHold</code>):</strong> Luôn kiểm tra hoặc chèn bản ghi vào <code>idempotency_keys</code> <em>trước</em> khi chạy <code>SELECT ... FOR UPDATE</code> trên <code>locker_compartments</code>. Nếu bạn khoá ngăn tủ trước rồi mới chạy <code>INSERT INTO idempotency_keys ... ON CONFLICT DO NOTHING</code> ở cuối, lượt retry dùng cùng <code>Idempotency-Key</code> sau khi giao dịch đầu đã commit sẽ khoá thêm một ngăn tủ thứ hai rồi bỏ qua xung đột — gây rò và khoá đúp ngăn!</p>
<pre><code class="language-sql">-- Giao dịch PostgreSQL cấp ngăn nguyên tử giữa nhiều pod Node.js/Express
-- Yêu cầu ràng buộc UNIQUE (student_id, idempotency_key) trên bảng idempotency_keys
BEGIN;

-- 1) Kiểm tra/giữ chỗ Idempotency-Key TRƯỚC khi đụng vào locker_compartments
INSERT INTO idempotency_keys (student_id, idempotency_key, status)
VALUES ($1, $2, 'IN_PROGRESS')
ON CONFLICT (student_id, idempotency_key) DO NOTHING
RETURNING idempotency_key;

-- Nếu trả về 0 dòng (key đã tồn tại — đã commit hoặc đang xử lý song song):
--   SELECT hold_id, compartment_id, unit_serial, hold_expires_at
--   FROM idempotency_keys
--   WHERE student_id = $1 AND idempotency_key = $2;
--   COMMIT; -- Trả lại đúng hold_id/compartment_id đã lưu (replayed=true), không khoá thêm ngăn mới!

-- 2) Chỉ khi Bước 1 chèn được key MỚI, mới chọn và khoá ngăn AVAILABLE (hoặc HELD đã hết hạn) nhỏ nhất vừa cỡ
SELECT c.compartment_id, c.unit_serial
FROM locker_compartments c
JOIN kit_units u ON u.serial_no = c.unit_serial
WHERE u.model_code = $3
  AND u.condition = 'GOOD'
  AND c.size_rank &gt;= $4
  AND (c.status = 'AVAILABLE' OR (c.status = 'HELD' AND c.hold_expires_at &lt;= NOW()))
ORDER BY c.size_rank ASC, c.compartment_id ASC
FOR UPDATE OF c SKIP LOCKED
LIMIT 1;
-- Nếu không còn ngăn trống (0 dòng): ROLLBACK; (nhả sạch key IN_PROGRESS) và trả HTTP 409 NO_FREE_LOCKER.

-- 3) Cập nhật ngăn tủ đã chọn và chốt kết quả vào idempotency_keys trong CÙNG giao dịch
UPDATE locker_compartments
SET status = 'HELD', holder_id = $1, hold_id = $5, hold_expires_at = NOW() + interval '180 seconds'
WHERE compartment_id = $6;

UPDATE idempotency_keys
SET status = 'COMPLETED', hold_id = $5, compartment_id = $6, unit_serial = $7,
    hold_expires_at = NOW() + interval '180 seconds'
WHERE student_id = $1 AND idempotency_key = $2;

COMMIT;</code></pre>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách 1 — Mượn gộp nhiều kit nguyên tử (bundle checkout):</strong> Mở rộng <code>05-solution-smartlocker-lld.py</code> để sinh viên mượn đồng thời 1 <code>ESP32-KIT</code> <em>và</em> 1 <code>MULTIMETER</code> nguyên tử — hoặc khoá được cả hai ngăn hoặc không khoá ngăn nào, sắp thứ tự khoá theo <code>compartment_id</code> để bảo đảm không bao giờ deadlock.</li>
  <li><strong>Thử thách 2 — Thêm Sliding Window Counter vào <code>04-solution-smartlocker-hld.mjs</code>:</strong> Đo trực tiếp số request lọt qua mốc <code>t = 950ms..1059ms</code> giữa Fixed Window vs Sliding Window Counter vs Token Bucket, rồi viết 3 câu đánh đổi giữa bộ nhớ và độ chặt.</li>
  <li><strong>Thử thách 3 — Diễn tập bẻ lái 15 phút bằng tiếng Anh có ghi âm:</strong> Chọn một trong 3 bản thiết kế Mốc 4 của bạn, nhờ bạn cùng học (hoặc đặt hẹn giờ ngẫu nhiên phút thứ 7) hô "Scale 10× and Redis just crashed", rồi tự ghi âm câu trả lời 3 nhịp (Acknowledge → Recalculate → Adapt + Cost) bằng tiếng Anh không ngập ngừng quá 3 giây.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy cả hai tệp khởi đầu (<code>01-starter-design-audit.py</code> và <code>02-starter-smartlocker-sim.mjs</code>) trên máy bạn và ghi lại đủ 4 tín hiệu lỗi bạn nhìn thấy.</li>
    <li>Mở <code>03-solution-design-audit.py</code>, đổi <code>campuses=50</code> ở <code>S1_Pivot_50Campuses</code> thành <code>campuses=100</code> và <code>shift_share=0.60</code>; tự tính tay QPS đỉnh mới trước rồi chạy lại script để kiểm tra số tính tay khớp NumPy.</li>
    <li>Trong <code>05-solution-smartlocker-lld.py</code>, viết thêm chiến lược <code>LargestFirstStrategy</code> (ưu tiên chọn ngăn trống lớn nhất vừa cỡ) hoặc chính sách <code>WeekendFlatFeePolicy</code> (ví dụ đồng giá 10.000 VND bất kể số giờ trễ) và thêm một dòng <code>assert</code> chứng minh lắp nóng thành công mà không sửa một dòng nào trong <code>SmartLockerService</code>.</li>
    <li>Sao chép cấu trúc <code>validSample</code> của <code>06-milestone4-validator.mjs</code> sang tệp <code>milestone4-pack.json</code> của riêng bạn, điền 3 bản System Design + 1 bản OOD/LLD đúng nhánh A–E (gắn nhãn <code>[ASSUMPTION]</code>) rồi chạy bộ kiểm.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả ba script lời giải in <code>OK 6/6</code> / <code>OK 10/10</code> / <code>OK 10/10</code>, bài kiểm tra chính sách tự viết của bạn xanh mà không đụng <code>SmartLockerService</code>, và <code>06-milestone4-validator.mjs</code> báo <code>PASS: 7/7 checks passed</code> trên hồ sơ Mốc 4 của chính bạn trước khi sang <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-6-quiz">Bài 4.6 (Kiểm tra Chương 4)</a> và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-1-neu-da-hoc-devops">Chương 5 (Vòng DevOps &amp; SRE)</a>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Fatal interview gate (Chốt liệt phỏng vấn)</span><span class="v">Ngưỡng cứng (như xong HLD sau phút 26 hoặc bỏ trắng rủi ro) đánh trượt dù điểm trung bình cộng có vẻ cao.</span></div>
  <div class="kv"><span class="k">Shift-change peak QPS (QPS đỉnh giờ đổi ca)</span><span class="v">Lưu lượng đỉnh dồn vào khung thời gian ngắn ngoài đời (như 15 phút đổi ca học), thường cao gấp 50×–100× trung bình 24 giờ.</span></div>
  <div class="kv"><span class="k">Fail-open vs Fail-closed (Mở khi lỗi vs Đóng khi lỗi)</span><span class="v">Quyết định theo từng tuyến khi thành phần phụ thuộc sập: cho đi qua có trần mềm cục bộ (trả đồ) hay chặn 503 (mượn mới / tốn ngân sách).</span></div>
  <div class="kv"><span class="k">Idempotency-Key (Khoá chống lặp)</span><span class="v">Mã định danh do client gửi kèm thao tác ghi để các lượt thử lại vì rớt mạng nhận lại đúng kết quả cũ thay vì khoá đúp hai ngăn tủ.</span></div>
  <div class="kv"><span class="k">Full Jitter backoff (Lùi cấp số nhân kèm nhiễu toàn phần)</span><span class="v">Ngẫu nhiên hoá thời gian chờ thử lại trong khoảng [1..cap] với cửa sổ nền đủ rộng (ví dụ 4 giây) để tránh bão retry đập cùng một giây.</span></div>
  <div class="kv"><span class="k">Catalog vs Physical Unit (Danh mục vs Bản sao vật lý)</span><span class="v">Tách thông tin mẫu thiết bị (KitModel) khỏi từng chiếc có số seri (PhysicalKitUnit) và cánh cửa tủ (LockerCompartment) để cách ly đồ hỏng sạch sẽ.</span></div>
  <div class="kv"><span class="k">SKIP LOCKED (Bỏ qua dòng đang khoá)</span><span class="v">Mệnh đề khoá dòng của PostgreSQL giúp nhiều pod backend song song bỏ qua ngăn tủ đang bị pod khác giữ và lấy ngay ngăn trống kế tiếp mà không xếp hàng chờ nhau.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Một buổi System Design 45 phút vững vàng bắt buộc giữ kỷ luật chốt giờ: xong HLD quanh phút 21–24 tạo khoảng đệm cho cú bẻ lái 4 phút mà không bóp nghẹt Đào sâu (≥ 10p) hay Rủi ro &amp; Đánh đổi (≥ 4p).</li>
  <li>Luôn ước lượng từ giả định hành vi nói rõ (tỷ lệ dồn giờ đổi ca, hệ số bùng tải, hệ số phình CSDL 2,5×) — không bao giờ dừng ở trung bình 24 giờ phẳng.</li>
  <li>Phòng thủ hỏi xoáy HLD bằng cơ chế cụ thể: Token Bucket chặn thủng biên 2×, tách fail-open/fail-closed theo tuyến, cấp ngăn nguyên tử kèm <code>Idempotency-Key</code> và kiểm biên hết hạn TTL, Full Jitter chống bão retry, và chốt hộp cát non-prod bắt buộc.</li>
  <li>Trong vòng OOD/LLD, tách danh mục khỏi bản sao vật lý, lập trình theo interface (OCP/DIP) để lắp nóng chính sách không sửa lõi, và chứng minh an toàn đồng thời cả trong tiến trình (<code>Lock</code>) lẫn nhiều pod (<code>FOR UPDATE SKIP LOCKED</code>).</li>
  <li>Hoàn tất và kiểm chứng Mốc dự án 4 qua 7 chốt (3 bản System Design có ước lượng + 1 bản OOD/LLD + bảng trắng 4 vùng + bản ghi âm 45 phút) trước khi bước sang <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-1-neu-da-hoc-devops">Chương 5</a> (có thể ghép thêm lộ trình <a href="/roadmap/system-design">System Design</a> và <a href="/roadmap/backend">Backend</a>).</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon — SDE II Interview Prep (Trang chính thức)</span><span class="lc-sub">Tài liệu chuẩn bị chính thức của Amazon cho System Design, Object-Oriented Design và cách chấm tín hiệu kỹ thuật kèm Leadership Principles.</span></span>
</a>
<a class="link-card" href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Careers — Software Engineer Onsite Prep</span><span class="lc-sub">Trang của Meta về buổi phỏng vấn kỹ sư phần mềm, có liên kết tới tài liệu hướng dẫn đầy đủ.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How We Hire</span><span class="lc-sub">Tổng quan chính thức về thang chấm chuẩn hoá, nhận xét độc lập của người phỏng vấn và Hội đồng tuyển dụng.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/non-abstract-design/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Non-Abstract Large System Design (NALSD)</span><span class="lc-sub">Thiết kế hệ thống lặp lại với con số năng lực thật, phân tích điểm hỏng và nâng tầng quy mô — nối thẳng sang Chương 5.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Tài liệu chính thức về khoá dòng (FOR UPDATE SKIP LOCKED), chỉ mục duy nhất có điều kiện và giao dịch cho bài cấp ngăn nguyên tử.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">System Design Primer (GitHub)</span><span class="lc-sub">Kho tài liệu mở tổng hợp công thức ước lượng năng lực, cache, hàng đợi và bài mẫu System Design / OOD.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab.com — Postmortem chính thức sự cố CSDL 31/01/2017</span><span class="lc-sub">Sự cố thực tế minh hoạ vì sao diễn tập khôi phục backup, cảnh báo trễ nhân bản và chốt an toàn vận hành bắt buộc phải có ở Bước 7.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.6 — Chapter 4 quiz|||4.6 — Kiểm tra Chương 4",
      slug: "pvbt-4-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 4: ưu tiên 45 phút và bẻ lái TaskHub kèm fencing token, thang chấm theo cấp New Grad vs Mid-Level, khung 7 bước 45 phút và ước lượng LabFlow Telemetry, đào sâu một nút thắt với hàng đợi/gom lô/429, đề mẫu Rate Limiter và Dịch vụ thông báo, LabFlow đặt phòng chống trùng, mô hình hoá OOD/LLD và code khung Interface-First kèm ranh giới đồng thời.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.6 · Chapter 4 Quiz</span>
<h2>Check whether you can run a 45-minute big-tech system design and OOD/LLD round under live steering</h2>
<p class="lead">Eight scenario-based questions covering all four teaching lessons of Chapter 4 in exact order — from 45-minute priority triage, live interviewer steering on TaskHub leases, and level rubrics (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-1-neu-da-hoc-sysd">4.1</a>), the 7-step 45-minute pacing clock, assumption-driven estimation, and single-bottleneck deep dives on LabFlow IoT telemetry (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-2-khung-45">4.2</a>), the 4-zone virtual whiteboard and three worked new-grad problems — Rate Limiter, Notification Service, and LabFlow Room Booking (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-3-de-mau">4.3</a>), to OOD/LLD domain modeling for Parking Lot, Elevator, and Library/LabFlow, speaking SOLID through requirement pivots, Interface-First coding, and concurrency boundaries (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-4-object-design">4.4</a>). Take this 12-minute check from memory — alongside <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-5-lab">Lab 4</a> — before moving to <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-1-neu-da-hoc-devops">Chapter 5</a>.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">IT Interview Prep 7.3 — System Design for Juniors</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-6-quiz">System Design 1.6 — Chapter 1 Quiz</a>, and <a href="/courses/system-design/learn?lessonSlug=sysd-9-6-quiz">System Design 9.6 — Chapter 9 Quiz</a>: the junior 4-step structure, hardware benchmarks, URL shortener basics, and general anti-double-booking concepts. This quiz does not re-test those introductory basics — it tests strictly what big-tech 45-minute interviews add in Chapter 4: live steering pivots with fencing tokens, level-calibrated rubrics, hard minute-25 and minute-37 pacing checkpoints, sensitivity math and queue-backlog calculations, 4-zone whiteboarding under grilling, non-prod safety gates, and clean OOD/LLD domain invariants under time pressure. Aim for at least <strong>7/8</strong>; revisit any linked lesson where you hesitate before advancing to Chapter 5.</p></div>

<h3>Self-check before you start</h3>
<p>Run this six-point check from memory before pressing Start — like a pilot running the pre-flight checklist before takeoff:</p>
<ul>
  <li><strong>I can triage 45 minutes and handle live steering without freezing or arguing (4.1):</strong> skip boilerplate auth/CRUD details to preserve 15–18 minutes for deep dive, use the 3-beat pivot response (Acknowledge &rarr; Recalculate &rarr; Adapt + Cost), keep a single PostgreSQL node at <code>3.3 write/s</code>, shift to Redis TTL + fencing tokens at <code>20,300 write/s</code> to block zombie-agent overwrites, and move <code>180s</code> tasks off synchronous HTTP before Cloudflare's <code>~100–125s</code> 524 cutoff.</li>
  <li><strong>I can read big-tech leveling signals accurately (4.1):</strong> explain why reciting a memorized microservice stack scores <code>1/4</code> on scope, steering, and trade-offs (on Lesson 4.1's synthetic 1–4 practice rubric, not an official company formula), and distinguish a solid New Grad / Entry-Level signal (coherent baseline, clean scope questions, clear trade-offs) from a Mid-Level / SDE II signal (smooth pivots, distributed failure mechanisms, proactive trade-offs).</li>
  <li><strong>I can hold the 7-step 45-minute clock and state assumptions aloud (4.2):</strong> finish High-Level Design (HLD) by the hard <strong>Minute 25</strong> checkpoint, transition to risks/trade-offs by <strong>Minute 37</strong>, recalculate aloud when an assumption shifts (e.g., LabFlow telemetry interval <code>5s &rarr; 1s</code> multiplies hot storage <code>5&times;</code> from <code>2.07 TB</code> to <code>10.37 TB</code>, while 7-day raw + 30-day 1-min rollup cuts the <code>5s</code>-baseline <code>2.07 TB</code> to <code>587.5 GB</code>), and compute queue backlog <code>L_max = max(0, (&lambda;_burst &minus; &mu;_drain) &times; t_burst)</code> for ONE deep-dive bottleneck.</li>
  <li><strong>I can defend Rate Limiter and Notification designs under grilling (4.3):</strong> lay out a 4-zone virtual whiteboard before drawing box one, prove Fixed Window's <code>2&times;</code> boundary burst vs Sliding Window Counter / Token Bucket, enforce multi-pod atomicity with Redis Lua + <code>redis.call('TIME')</code>, pick route-specific <code>fail-open</code> vs degraded local cap / <code>fail-closed 429</code>, isolate notification queues by channel to stop Head-of-Line Blocking (Email <code>100s</code> vs Push <code>10s</code>), calm retry storms with Exponential Backoff + Full Jitter, and require a non-prod sandbox gate.</li>
  <li><strong>I can lock down continuous-interval booking without relying on Redis alone (4.3):</strong> enforce non-overlapping <code>[start_at, end_at)</code> ranges directly in PostgreSQL via <code>EXCLUDE USING gist</code> on <code>tstzrange</code>, pair <code>Idempotency-Key</code> for Wi-Fi retries, handle the 10:01 expiration boundary with a conditional atomic <code>HOLD &rarr; CONFIRMED</code> update, send confirmation emails asynchronously, and cap active holds per user (<code>429</code>) against hoarding bots.</li>
  <li><strong>I can model OOD/LLD entities, speak SOLID via pivots, and code Interface-First (4.4):</strong> avoid Anemic Domain Models and deep inheritance trees, separate catalog (<code>Book</code> / <code>EquipmentModel</code>) from physical copy (<code>BookItem</code> / <code>EquipmentUnit</code>), use LOOK/SCAN elevator scheduling to cut travel and prevent starvation, justify OCP/DIP through concrete requirement changes (injected Strategy, Clock, and Sandbox adapters), code interfaces first in 3 minutes + core flow + edge asserts, and respect concurrency boundaries across <code>threading.Lock</code>, JS <code>await</code> gaps, and multi-server PostgreSQL repositories.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — the two mistakes learners make most often on Chapter 4 questions.</strong> First, confusing <em>architecture polish</em> with <em>invariant safety</em>: drawing Kafka, Redis locks, or a pretty 4-zone diagram while leaving check-then-insert races in booking, fixed 1-second retries in notifications, non-atomic <code>GET</code> + <code>SET</code> in rate limiters, or missing fencing tokens on expired leases. Even a single <code>1/4</code> failure on correctness or steering drops the round below bar regardless of how neat the boxes look. Second, treating OOD/LLD like either a database schema exercise (starting with SQL tables and getter/setter Anemic classes) or a textbook quiz (reciting SOLID definitions instead of showing which interface absorbs a requirement change, and forgetting that JS <code>await</code> and multi-server deployments still race). Always verify the hard invariant, the time checkpoint, and the exact failure path before picking an option.</p></div>

<h3>Chapter 4 map — what these 8 questions test</h3>
<p>The eight questions follow Lessons 4.1 through 4.4 in exact order — two deep scenario questions per lesson:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Q1 · 4.1 (Part 1)</span><span class="lz-t">45-Min Triage &amp; Live Steering</span><span class="lz-d">Priority triage vs textbook boilerplate; TaskHub pivot from <code>3.3</code> to <code>20,300 write/s</code>, <code>180s</code> 524 cutoff, and fencing tokens.</span></div>
  <div class="lz-step"><span class="lz-k">Q2 · 4.1 (Part 2)</span><span class="lz-t">Level Rubrics &amp; Signals</span><span class="lz-d">Memorized diagram vs New Grad (SDE I) vs Mid-Level (SDE II) expectations across 6 signal axes and lowest-axis gating.</span></div>
  <div class="lz-step"><span class="lz-k">Q3 · 4.2 (Part 1)</span><span class="lz-t">7-Step Clock &amp; Assumptions</span><span class="lz-d">Minute-25 HLD and Minute-37 Closing checkpoints; LabFlow telemetry math and <code>5s &rarr; 1s</code> vs rollup sensitivity.</span></div>
  <div class="lz-step"><span class="lz-k">Q4 · 4.2 (Part 2)</span><span class="lz-t">Single Bottleneck &amp; Closing</span><span class="lz-d">Backlog formula <code>L_max = 3,000</code>, Queue + Batch-100 + <code>ON CONFLICT DO NOTHING</code> + <code>429</code>, and concrete risk/trade-off wrap-up.</span></div>
  <div class="lz-step"><span class="lz-k">Q5 · 4.3 (Part 1)</span><span class="lz-t">Rate Limiter &amp; Notifications</span><span class="lz-d">Fixed Window <code>2&times;</code> burst, Redis Lua + <code>TIME</code>, route fail-open/closed, per-channel queues, Jitter, and non-prod sandbox gate.</span></div>
  <div class="lz-step"><span class="lz-k">Q6 · 4.3 (Part 2)</span><span class="lz-t">LabFlow Room Booking</span><span class="lz-d">07:00 rush race, PostgreSQL <code>EXCLUDE USING gist</code>, <code>Idempotency-Key</code>, 10:01 conditional confirm, async email, and anti-hoarding cap.</span></div>
  <div class="lz-step"><span class="lz-k">Q7 · 4.4 (Part 1)</span><span class="lz-t">OOD Domain Modeling</span><span class="lz-d">Behavior-rich entities vs Anemic models, Strategy vs deep inheritance, LOOK/SCAN vs FIFO, and <code>Book</code> vs <code>BookItem</code> separation.</span></div>
  <div class="lz-step"><span class="lz-k">Q8 · 4.4 (Part 2)</span><span class="lz-t">SOLID, Interface-First &amp; Races</span><span class="lz-d">Speaking SOLID via pivots, 3-minute Interface-First coding + DI/Clock/Sandbox, and <code>Lock</code> / JS <code>await</code> / multi-server DB boundaries.</span></div>
</div>

<p>Quick visual recap of the four Chapter 4 pillars:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Interview Reality &amp; Leveling (4.1)</span><span class="lz-v">Triage 45 minutes to protect deep dive, steer smoothly with Acknowledge &rarr; Recalculate &rarr; Adapt + Cost, and match New Grad vs Mid-Level signals.</span></div>
  <div class="lz-layer"><span class="lz-k">7-Step 45-Min Playbook (4.2)</span><span class="lz-v">Hit Minute-25 HLD and Minute-37 Closing checkpoints, state estimation assumptions aloud, drill ONE bottleneck with math, and close with risks and trade-offs.</span></div>
  <div class="lz-layer"><span class="lz-k">Worked New-Grad HLD &amp; Grilling (4.3)</span><span class="lz-v">4-zone whiteboard + hardened invariants across Rate Limiter (Lua, fail-open/closed), Notifications (channel isolation, jitter, sandbox), and LabFlow Booking (<code>EXCLUDE USING gist</code>, <code>HOLD</code> TTL).</span></div>
  <div class="lz-layer"><span class="lz-k">OOD / LLD Under the Clock (4.4)</span><span class="lz-v">Model owning entities and catalog-vs-copy splits, prove SOLID with live requirement pivots, code Interface-First with asserts, and guard single-node vs multi-node races.</span></div>
</div>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — SDE II Interview Prep (Official)</span><span class="lc-sub">Official preparation guide covering system design, object-oriented design, scalability trade-offs, and maintainable structure under interview constraints.</span></span>
</a>
<a class="link-card" href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Careers — SWE Onsite Prep (Official)</span><span class="lc-sub">Meta's page about its software engineer onsite, with a link to the full interview guide.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/non-abstract-design/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Non-Abstract Large System Design</span><span class="lc-sub">Free official chapter on backing every architecture diagram with concrete numbers, capacity limits, and iterative bottleneck removal.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">System Design Primer (GitHub)</span><span class="lc-sub">Open-source reference for system design trade-offs, estimation sheets, and worked problems to pair with your Chapter 4 drills.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.6 · Kiểm tra Chương 4</span>
<h2>Kiểm tra xem bạn đã điều khiển được vòng System Design và OOD/LLD 45 phút khi bị bẻ lái trực tiếp chưa</h2>
<p class="lead">Tám câu hỏi tình huống phủ trọn toàn bộ bốn bài dạy của Chương 4 theo đúng thứ tự — từ phân loại ưu tiên trong 45 phút, ứng biến cú bẻ lái trên hệ thống lease TaskHub và thang chấm theo cấp bậc (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-1-neu-da-hoc-sysd">Bài 4.1</a>), đồng hồ khung 7 bước 45 phút, ước lượng có giả định nói rõ và đào sâu đúng một nút thắt trên LabFlow IoT Telemetry (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-2-khung-45">Bài 4.2</a>), bố cục bảng trắng ảo 4 vùng cùng ba đề mẫu mức new grad — Rate Limiter, Dịch vụ thông báo và Hệ đặt phòng LabFlow (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-3-de-mau">Bài 4.3</a>), tới mô hình hoá miền OOD/LLD cho Bãi đỗ xe, Thang máy, Thư viện/LabFlow, nói SOLID bằng cú đổi yêu cầu, code khung Interface-First và ranh giới đồng thời (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-4-object-design">Bài 4.4</a>). Hãy tự trả lời bằng trí nhớ trong 12 phút — song hành cùng <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-4-5-lab">Lab 4</a> — trước khi bước sang <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-5-1-neu-da-hoc-devops">Chương 5</a>.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">IT Interview Prep 7.3 — System Design cho junior</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-6-quiz">System Design 1.6 — Kiểm tra Chương 1</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-9-6-quiz">System Design 9.6 — Kiểm tra Chương 9</a>: khung 4 bước mức junior, đo phần cứng nền tảng, ví dụ rút gọn link và các khái niệm chống bán trùng cơ bản. Bài kiểm tra này không hỏi lại phần nhập môn đó mà tập trung trọn vào phần riêng của vòng phỏng vấn big tech 45 phút trong Chương 4: ứng biến cú bẻ lái kèm thẻ rào chắn (fencing token), chuẩn chấm theo cấp bậc, mốc chốt giờ cứng phút 25 và phút 37, độ nhạy giả định và toán tồn đọng hàng đợi, bảng trắng 4 vùng dưới câu hỏi xoáy, chốt hộp cát non-prod và thiết kế lớp OOD/LLD giữ chắc bất biến dưới áp lực giờ. Hãy nhắm tối thiểu <strong>7/8</strong>; phân vân câu nào thì mở đúng bài đã gắn link ôn lại trước khi sang Chương 5.</p></div>

<h3>Tự kiểm trước khi làm</h3>
<p>Trước khi bấm bắt đầu, tự rà nhanh sáu gạch đầu dòng dưới đây — giống phi công rà danh sách kiểm tra buồng lái trước khi cất cánh:</p>
<ul>
  <li><strong>Tôi làm được — phân loại ưu tiên trong 45 phút và ứng biến cú bẻ lái không đơ hay cãi tay đôi (4.1):</strong> gạt chi tiết đăng nhập/CRUD phụ để giữ trọn 15–18 phút cho đào sâu, dùng khung thoại 3 nhịp (Xác nhận &rarr; Tính lại chỗ gãy &rarr; Đổi thiết kế kèm cái giá), giữ 1 nút PostgreSQL ở mức <code>3,3 write/s</code>, nâng lên Redis TTL + fencing token (thẻ rào chắn) ở <code>20.300 write/s</code> để chặn zombie agent ghi đè, và đưa tác vụ <code>180s</code> khỏi HTTP đồng bộ trước ngưỡng cắt <code>~100–125s</code> (lỗi 524) của Cloudflare.</li>
  <li><strong>Tôi làm được — đọc đúng tín hiệu theo kỳ vọng cấp bậc ở big tech (4.1):</strong> giải thích vì sao đọc thuộc sơ đồ nhiều microservice vẫn dính điểm <code>1/4</code> ở phạm vi, bẻ lái và đánh đổi (trên thang luyện tập 1–4 giả định của Bài 4.1, không phải công thức chính thức của hãng), đồng thời phân biệt rõ tín hiệu New Grad / Entry-Level (mạch lạc, hỏi phạm vi tốt, vững nền tảng) với Mid-Level / SDE II (ứng biến bẻ lái mượt, đào sâu cơ chế hỏng phân tán, chủ động nêu đánh đổi).</li>
  <li><strong>Tôi làm được — giữ đồng hồ 7 bước trong 45 phút và nói rõ giả định khi ước lượng (4.2):</strong> chốt xong Thiết kế tổng thể (HLD) đúng mốc cứng <strong>Phút 25</strong>, sang Kết bài rủi ro/đánh đổi đúng <strong>Phút 37</strong>, tính lại thành tiếng khi giả định đổi (chu kỳ LabFlow <code>5s &rarr; 1s</code> nhân <code>5&times;</code> dung lượng nóng từ <code>2,07 TB</code> lên <code>10,37 TB</code>, còn trên mốc <code>5s</code> (<code>2,07 TB</code>), giữ raw 7 ngày + rollup 1 phút 30 ngày rút xuống <code>587,5 GB</code>), và tính tồn đọng hàng đợi <code>L_max = max(0, (&lambda;_burst &minus; &mu;_drain) &times; t_burst)</code> cho ĐÚNG MỘT nút thắt đào sâu.</li>
  <li><strong>Tôi làm được — bảo vệ bản thiết kế Rate Limiter và Dịch vụ thông báo khi bị hỏi xoáy (4.3):</strong> chia sẵn 4 vùng trên bảng trắng ảo trước khi vẽ hộp đầu tiên, chứng minh lỗ hổng <code>2&times;</code> tại biên của Fixed Window so với Sliding Window Counter / Token Bucket, giữ nguyên tử đa pod bằng Redis Lua + <code>redis.call('TIME')</code>, chọn <code>fail-open</code> hay trần cục bộ / <code>fail-closed 429</code> theo tuyến, tách hàng đợi theo kênh tránh Head-of-Line Blocking (Email <code>100s</code> chặn Push <code>10s</code>), dập bão retry bằng Exponential Backoff + Full Jitter và bắt buộc có Chốt hộp cát (sandbox gate) cho non-prod.</li>
  <li><strong>Tôi làm được — khoá cứng bất biến đặt phòng khung giờ liên tục mà không tin riêng Redis (4.3):</strong> đặt ràng buộc chống chồng lấn <code>[start_at, end_at)</code> ngay trong PostgreSQL bằng <code>EXCLUDE USING gist</code> trên <code>tstzrange</code>, ghép <code>Idempotency-Key</code> cho retry lúc rớt Wi-Fi, chốt biên phút 10:01 bằng lệnh cập nhật điều kiện nguyên tử <code>HOLD &rarr; CONFIRMED</code>, đẩy gửi email ra hàng đợi bất đồng bộ và đặt trần số phiếu giữ/tài khoản (<code>429</code>) chống bot ôm phòng.</li>
  <li><strong>Tôi làm được — mô hình hoá OOD/LLD, nói SOLID qua cú đổi yêu cầu và code Interface-First (4.4):</strong> tránh Mô hình miền thiếu máu (Anemic Domain Model) và cây kế thừa sâu, tách danh mục (<code>Book</code> / <code>EquipmentModel</code>) khỏi bản sao vật lý (<code>BookItem</code> / <code>EquipmentUnit</code>), dùng bộ lập lịch thang máy LOOK/SCAN giảm di chuyển và chống bỏ đói, chứng minh OCP/DIP qua cú bẻ lái thực tế (tiêm Strategy, Clock và Sandbox adapter), code khung giao diện trước trong 3 phút + luồng chính + assert biên, và phân định đúng ranh giới đồng thời giữa <code>threading.Lock</code>, khoảng hở <code>await</code> của JS và khoá PostgreSQL khi chạy nhiều server.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — hai lỗi học viên hay chọn nhầm nhất trong bài kiểm tra Chương 4.</strong> Thứ nhất là nhầm <em>sơ đồ đẹp mắt</em> với <em>bất biến đúng đắn</em>: vẽ đủ Kafka, khoá Redis hay bảng trắng 4 vùng gọn gàng nhưng vẫn để lọt race condition check-then-insert khi đặt phòng, retry cố định mỗi 1 giây ở dịch vụ thông báo, cặp lệnh <code>GET</code> rồi <code>SET</code> không nguyên tử trong Rate Limiter, hay thiếu fencing token khi lease hết hạn. Chỉ cần dính một điểm liệt <code>1/4</code> ở lõi đúng đắn hoặc bẻ lái là cả vòng đã dưới chuẩn bất kể hộp vẽ gọn tới đâu. Thứ hai là biến vòng OOD/LLD thành bài thiết kế bảng SQL (tạo 12 lớp chỉ có getter/setter rỗng) hoặc bài trả bài thuộc lòng (đọc định nghĩa SOLID thay vì chỉ ra giao diện nào hấp thụ cú đổi yêu cầu, và tưởng nhầm <code>await</code> trong JS hay hệ nhiều server không có race condition). Hãy luôn kiểm bất biến cứng, mốc thời gian và nhánh hỏng hóc cụ thể trước khi chốt đáp án.</p></div>

<h3>Mạch Chương 4 — tám câu hỏi kiểm tra những gì</h3>
<p>Tám câu hỏi đi đúng theo thứ tự từ Bài 4.1 tới Bài 4.4 — mỗi bài dạy hai câu tình huống đào sâu:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Câu 1 · 4.1 (Phần 1)</span><span class="lz-t">Ưu tiên 45p &amp; Bẻ lái trực tiếp</span><span class="lz-d">Phân loại ưu tiên vs vẽ dàn trải; bẻ lái TaskHub từ <code>3,3</code> lên <code>20.300 write/s</code>, ngưỡng 524 <code>180s</code> và fencing token.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 2 · 4.1 (Phần 2)</span><span class="lz-t">Thang chấm &amp; Kỳ vọng theo cấp</span><span class="lz-d">Đọc thuộc sơ đồ vs New Grad (SDE I) vs Mid-Level (SDE II) trên 6 trục tín hiệu và tác động của trục thấp nhất.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 3 · 4.2 (Phần 1)</span><span class="lz-t">Đồng hồ 7 bước &amp; Giả định</span><span class="lz-d">Mốc cứng Phút 25 (HLD) và Phút 37 (Kết bài); ước lượng LabFlow Telemetry và độ nhạy <code>5s &rarr; 1s</code> vs rollup.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 4 · 4.2 (Phần 2)</span><span class="lz-t">Đào sâu 1 nút thắt &amp; Kết bài</span><span class="lz-d">Toán tồn đọng <code>L_max = 3.000</code>, Queue + Batch-100 + <code>ON CONFLICT DO NOTHING</code> + <code>429</code>, và chốt rủi ro/đánh đổi.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 5 · 4.3 (Phần 1)</span><span class="lz-t">Rate Limiter &amp; Thông báo</span><span class="lz-d">Fixed Window thủng <code>2&times;</code>, Redis Lua + <code>TIME</code>, fail-open/closed theo tuyến, tách queue theo kênh, Jitter và Chốt hộp cát.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 6 · 4.3 (Phần 2)</span><span class="lz-t">Đặt phòng LabFlow 07:00</span><span class="lz-d">Đua tranh 07:00, PostgreSQL <code>EXCLUDE USING gist</code>, <code>Idempotency-Key</code>, biên xác nhận 10:01, email bất đồng bộ và chặn bot ôm phòng.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 7 · 4.4 (Phần 1)</span><span class="lz-t">Mô hình hoá miền OOD/LLD</span><span class="lz-d">Thực thể giàu hành vi vs Anemic Model, Strategy vs kế thừa sâu, LOOK/SCAN vs FIFO, và tách <code>Book</code> khỏi <code>BookItem</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 8 · 4.4 (Phần 2)</span><span class="lz-t">SOLID, Interface-First &amp; Đồng thời</span><span class="lz-d">Nói SOLID qua cú bẻ lái, code Interface-First 3 phút + tiêm Clock/Sandbox, và ranh giới <code>Lock</code> / JS <code>await</code> / nhiều server.</span></div>
</div>

<p>Nhìn nhanh bốn trụ cột của Chương 4:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Thực tế vòng phỏng vấn &amp; Phân cấp (4.1)</span><span class="lz-v">Nén 45 phút giữ đất cho đào sâu, ứng biến bẻ lái theo 3 nhịp Xác nhận &rarr; Tính lại &rarr; Đổi kèm cái giá, và hiểu chuẩn New Grad vs Mid-Level.</span></div>
  <div class="lz-layer"><span class="lz-k">Khung 7 bước 45 phút (4.2)</span><span class="lz-v">Giữ mốc cứng Phút 25 (HLD) và Phút 37 (Kết bài), nói rõ giả định khi tính số, đào sâu ĐÚNG MỘT nút thắt có công thức và chốt bằng rủi ro/đánh đổi.</span></div>
  <div class="lz-layer"><span class="lz-k">Đề mẫu New Grad &amp; Chịu hỏi xoáy (4.3)</span><span class="lz-v">Bảng trắng 4 vùng + bất biến cứng cho Rate Limiter (Lua, fail-open/closed), Thông báo (tách kênh, jitter, hộp cát) và LabFlow Đặt phòng (<code>EXCLUDE USING gist</code>, <code>HOLD</code> TTL).</span></div>
  <div class="lz-layer"><span class="lz-k">OOD / LLD dưới áp lực giờ (4.4)</span><span class="lz-v">Mô hình hoá thực thể giữ bất biến và tách danh mục–bản sao, chứng minh SOLID bằng cú đổi yêu cầu, code Interface-First kèm assert và chốt ranh giới đồng thời 1 máy vs nhiều máy.</span></div>
</div>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire/sde-ii-interview-prep" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — SDE II Interview Prep (Trang chính thức)</span><span class="lc-sub">Hướng dẫn chuẩn bị chính thức về System Design, thiết kế hướng đối tượng (OOD), đánh đổi mở rộng và cấu trúc dễ bảo trì trong phỏng vấn.</span></span>
</a>
<a class="link-card" href="https://www.metacareers.com/swe-prep-onsite/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Meta Careers — SWE Onsite Prep (Trang chính thức)</span><span class="lc-sub">Trang của Meta về buổi phỏng vấn kỹ sư phần mềm, có liên kết tới tài liệu hướng dẫn đầy đủ.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/non-abstract-design/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Non-Abstract Large System Design</span><span class="lc-sub">Chương sách chính thức miễn phí về việc gắn mọi sơ đồ kiến trúc với con số thật, giới hạn năng lực và gỡ dần từng nút thắt.</span></span>
</a>
<a class="link-card" href="https://github.com/donnemartin/system-design-primer" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">System Design Primer (GitHub)</span><span class="lc-sub">Kho tài liệu mã nguồn mở tổng hợp các đánh đổi kiến trúc, bảng ước lượng và đề mẫu để luyện song hành cùng Chương 4.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "In a 45-minute interview on TaskHub's AI agent task-lease system (Lesson 4.1), the initial internal load is 3.3 write/s. A candidate spends 18 minutes designing login, forgot-password, pagination, and a Kafka + Cassandra stack. At minute 24, the interviewer pivots: 'Now suppose 50,000 agents send heartbeats every 5 seconds (~20,300 peak write/s), AI tasks run for 180 seconds behind Cloudflare, and a paused zombie agent wakes up after its 60-second lease expired and tries to commit stale output.' The candidate argues that 'our original spec was 3.3 write/s' and keeps a naive lease check without fencing tokens. What is the strongest engineering response?|||Trong vòng 45 phút thiết kế hệ thống lease (thuê việc) cho agent AI của TaskHub (Bài 4.1), tải nội bộ ban đầu là 3,3 write/s. Một ứng viên mất 18 phút vẽ đăng nhập, quên mật khẩu, phân trang cùng cụm Kafka + Cassandra. Tới phút 24, người phỏng vấn bẻ lái: 'Giả sử có 50.000 agent gửi heartbeat mỗi 5 giây (~20.300 write/s lúc đỉnh), tác vụ AI chạy 180 giây sau Cloudflare, và một zombie agent bị treo tỉnh dậy sau khi lease 60 giây đã hết hạn rồi cố ghi kết quả cũ.' Ứng viên cãi lại rằng 'đề ban đầu chỉ 3,3 write/s' và giữ nguyên kiểm tra lease thô không có fencing token. Cách ứng biến kỹ thuật vững nhất là gì?",
            "options": [
              "Defend the initial Kafka + Cassandra stack because over-building early automatically handles 20,300 write/s, raise Express's synchronous HTTP timeout to 300s to pass Cloudflare, and let the 60s reaper overwrite stale rows later|||Bảo vệ cụm Kafka + Cassandra từ đầu vì thiết kế dư sẵn tự chịu được 20.300 write/s, nâng timeout HTTP đồng bộ trên Express lên 300 giây để qua Cloudflare, và để bộ quét 60 giây ghi đè lại dữ liệu cũ sau",
              "Keep a single PostgreSQL node for 20,300 write/s by attaching read replicas, keep synchronous 180s HTTP calls over keep-alive connections, and stop zombie overwrites solely by sending a polite HTTP cancel from the 60s reaper|||Giữ nguyên một nút PostgreSQL cho 20.300 write/s bằng cách gắn thêm read replica, giữ kết nối HTTP đồng bộ 180 giây dạng keep-alive, và chặn zombie ghi đè chỉ bằng lệnh HTTP huỷ gửi từ bộ quét 60 giây",
              "Skip boilerplate early to protect 15-18 min of deep dive, use 1 PostgreSQL at 3.3 write/s, then Acknowledge -> Recalculate -> Adapt: Redis TTL leases + PostgreSQL fencing tokens on commit, and async/stream + webhook for 180s jobs|||Gạt phần phụ từ đầu để giữ 15-18 phút đào sâu, dùng 1 PostgreSQL ở 3,3 write/s, rồi Xác nhận -> Tính lại -> Đổi: lease bằng Redis TTL + fencing token kiểm tại PostgreSQL khi commit, và async/stream + webhook cho việc 180s",
              "Pause the whiteboard to redesign auth and pagination for 50,000 agents first, switch heartbeats to 60s polling inside PostgreSQL, and add a 2-minute client-side sleep before every commit so zombie overlaps become statistically rare|||Dừng bảng trắng thiết kế lại đăng nhập và phân trang cho 50.000 agent trước, đổi heartbeat về 60 giây trên PostgreSQL, và thêm sleep 2 phút phía client trước mỗi lần commit để giảm xác suất zombie ghi đè"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: Lesson 4.1 demonstrates all four pillars live on TaskHub: (1) priority triage skips boilerplate auth/CRUD to protect 15-18 minutes of deep dive (Demo 1 showed textbook boilerplate leaves ~3.1 min average deep dive and 0.5% strong pass); (2) numbers drive tiers — 3.3 write/s belongs on a single PostgreSQL node, whereas a pivot to 20,300 write/s exceeds single-node sustained write capacity and moves lease heartbeats to Redis TTL; (3) Cloudflare cuts synchronous requests around ~100-125s with error 524, so 180s AI jobs must become async/stream + webhook regardless of Express timeout; (4) a monotonic fencing token verified atomically in PostgreSQL on state commit is what actually blocks split-brain zombie overwrites (Demo 3: 0 corruptions vs 1,521 naive corruptions). A is the most tempting trap because candidates often think drawing Kafka + Cassandra at minute 5 'future-proofs' the interview, when it actually signals poor cost/complexity judgment and still fails Cloudflare's 524 cutoff and the zombie-agent race.|||C đúng: Bài 4.1 chứng minh chạy thật cả bốn điểm trên TaskHub: (1) phân loại ưu tiên gạt phần đăng nhập/CRUD phụ để giữ 15-18 phút đào sâu (Demo 1 cho thấy vẽ kiểu sách giáo khoa chỉ còn TB 3,1 phút đào sâu và 0,5% đạt mạnh); (2) con số quyết định kiến trúc — 3,3 write/s chỉ cần một nút PostgreSQL, còn khi bị bẻ lái lên 20.300 write/s vượt trần ghi một nút thì chuyển heartbeat lease sang Redis TTL; (3) Cloudflare cắt request đồng bộ quanh ~100-125s với lỗi 524 nên tác vụ AI 180s bắt buộc chuyển sang async/stream + webhook chứ chỉnh timeout Express không cứu được; (4) thẻ rào chắn (fencing token) tăng đơn điệu được kiểm nguyên tử trong PostgreSQL lúc commit mới chặn tuyệt đối zombie agent ghi đè (Demo 3: 0 lần hỏng vs 1.521 lần hỏng khi không có fencing). A là bẫy hấp dẫn nhất vì nhiều người tưởng vẽ sẵn Kafka + Cassandra ở phút 5 là 'nhìn xa', trong khi thực tế lại tố cáo việc đoán mò không dựa trên con số và vẫn hỏng ở lỗi 524 lẫn zombie agent."
          },
          {
            "question": "During a mock review of three candidates on the same 45-minute TaskHub design loop, you score them on Lesson 4.1's synthetic 6-axis practice rubric (Scope, Estimation Math, High-Level Design, Steering Adaptability, Deep Dive, Trade-offs; scale 1-4, not an official company formula). Candidate X recites a polished multi-region diagram from a leaked prep blog, never asks scope questions, ignores a scale pivot, and scores [1, 2, 3, 1, 2, 1]. Candidate Y asks crisp scope questions, justifies a single PostgreSQL node with clear math, adjusts cleanly when load jumps, names basic trade-offs, and scores [2, 2, 3, 2, 2, 2]. Candidate Z proactively adds fencing tokens, calculates exact thresholds on live pivots, analyzes failure modes, and scores [3, 3, 3, 3, 3, 3]. How should you read these three signal profiles against general big-tech leveling expectations?|||Khi chấm thử ba ứng viên trên cùng đề TaskHub 45 phút bằng thang luyện tập 6 trục giả định của Bài 4.1 (Phạm vi, Ước lượng, HLD, Ứng biến bẻ lái, Đào sâu, Đánh đổi; thang 1-4, không phải công thức chính thức của hãng): Ứng viên X đọc thuộc lòng sơ đồ đa vùng bóng bẩy từ blog rò rỉ, không hỏi phạm vi, phớt lờ cú bẻ lái tải và đạt [1, 2, 3, 1, 2, 1]; Ứng viên Y hỏi phạm vi gọn, dùng phép tính đơn giản bảo vệ 1 nút PostgreSQL, điều chỉnh hợp lý khi tải tăng, nêu đánh đổi cơ bản và đạt [2, 2, 3, 2, 2, 2]; Ứng viên Z chủ động thêm fencing token, tính lại ngưỡng rõ khi bị bẻ lái, phân tích ca hỏng và đạt [3, 3, 3, 3, 3, 3]. Nên đọc tín hiệu của ba hồ sơ này theo kỳ vọng chung từng cấp bậc ở big tech thế nào?",
            "options": [
              "X falls below New Grad bar because critical 1/4 gaps in scope, steering, and trade-offs sink a pretty diagram; Y matches a solid New Grad / Entry-Level signal; Z matches a Mid-Level / SDE II signal|||X dưới chuẩn New Grad vì các điểm liệt 1/4 ở phạm vi, bẻ lái và đánh đổi đánh chìm sơ đồ đẹp; Y khớp tín hiệu New Grad / Entry-Level vững; Z khớp tín hiệu Mid-Level / SDE II",
              "X passes at Mid-Level because a 3/4 High-Level Design outweighs skipping scope questions; Y fails New Grad for picking a single PostgreSQL database; Z is over-engineering for SDE II|||X đỗ mức Mid-Level vì điểm 3/4 ở HLD bù được cho việc không hỏi phạm vi; Y trượt New Grad vì chọn một nút PostgreSQL đơn; còn Z lại thiết kế quá phức tạp so với bậc SDE II",
              "All three candidates are graded on the exact same Senior+ checklist regardless of role, so only Z meets the passing threshold while both X and Y are automatically rejected for New Grad|||Cả ba ứng viên đều bị chấm theo cùng một chuẩn Senior+ bất kể vị trí ứng tuyển, nên chỉ Z qua ngưỡng đỗ còn cả X lẫn Y đều bị loại ngay cả khi thi vị trí New Grad",
              "Memorizing leaked multi-region diagrams is a strong New Grad signal as long as X draws faster and adds Kubernetes + Kafka before minute 10, putting X ahead of Y on system breadth|||Học thuộc sơ đồ đa vùng rò rỉ là tín hiệu tốt cho New Grad miễn X vẽ nhanh hơn và thêm sẵn Kubernetes + Kafka trước phút 10, giúp X được chấm cao hơn Y về độ rộng kiến thức"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: Lesson 4.1's leveling matrix and Demo 4 synthetic practice rubric evaluator illustrate two general big-tech hiring truths: (1) a neat HLD box diagram cannot compensate for 1/4 red flags on scope clarification, live steering, or trade-offs — Candidate X (avg 1.67, min 1) falls below New Grad bar because live pivots immediately expose memorized answers; (2) expectations scale by level: New Grad / Entry-Level (Candidate Y, avg 2.17, no 1/4 red flags) is expected to scope cleanly, use sound fundamentals (starting simple with one PostgreSQL node when numbers fit), and reason coherently, whereas Mid-Level / SDE II (Candidate Z, avg 3.00, min 3) must adapt smoothly under pivots, drill into distributed failure modes like zombie fencing, and proactively weigh trade-offs. B is the most tempting trap because many students mistakenly believe big tech rejects 'simple single-DB' designs even when the numbers justify them.|||A đúng: bảng kỳ vọng theo cấp và công cụ chấm luyện tập giả định Demo 4 ở Bài 4.1 minh hoạ hai nguyên lý tuyển dụng chung ở big tech: (1) sơ đồ tổng thể vẽ đẹp không thể gánh nổi các điểm liệt 1/4 ở chốt phạm vi, ứng biến bẻ lái hay đánh đổi — Ứng viên X (TB 1,67, thấp nhất 1) vẫn dưới chuẩn New Grad vì một cú bẻ lái trực tiếp sẽ bóc trần việc học thuộc lòng; (2) kỳ vọng tăng dần theo cấp: New Grad / Entry-Level (Ứng viên Y, TB 2,17, không có điểm liệt 1/4) cần hỏi phạm vi rõ, vững nền tảng (chọn 1 nút PostgreSQL khi số liệu phù hợp) và lập luận mạch lạc, còn Mid-Level / SDE II (Ứng viên Z, TB 3,00, thấp nhất 3) phải ứng biến bẻ lái mượt, đào sâu cơ chế hỏng phân tán như fencing token và chủ động nêu đánh đổi. B là bẫy hấp dẫn nhất vì nhiều sinh viên hay tưởng nhầm big tech sẽ đánh trượt thiết kế '1 CSDL đơn giản' ngay cả khi phép tính chứng minh nó vừa vặn."
          },
          {
            "question": "Using the 7-step 45-minute structure (Lesson 4.2) on LabFlow IoT Telemetry (50 campuses x 40 labs x 10 sensors = 20,000 sensors reporting a 200-byte payload every 5s, 3x peak factor), a candidate silently writes '12,000 QPS' on the board without explaining assumptions, spends 35 minutes polishing every REST field and index, finishes HLD at minute 36, and runs out of time before Deep Dive and Closing. Then the interviewer asks: 'What happens to our 30-day hot storage (currently 2.07 TB raw) if sensors report every 1s instead of 5s, and how can we shrink it without losing 30-day charts?' Which diagnosis and math are completely right?|||Áp dụng khung 7 bước 45 phút (Bài 4.2) cho bài LabFlow IoT Telemetry (50 cơ sở x 40 phòng x 10 cảm biến = 20.000 cảm biến gửi bản tin 200 byte mỗi 5 giây, hệ số đỉnh 3x), một ứng viên lẳng lặng ghi '12.000 QPS' lên bảng mà không nêu giả định, mất 35 phút trau chuốt từng trường REST và chỉ mục, mãi phút 36 mới xong HLD nên hết sạch giờ cho Đào sâu và Kết bài. Sau đó người phỏng vấn hỏi: 'Dung lượng DB nóng 30 ngày (đang là 2,07 TB raw) đổi thế nào nếu cảm biến gửi mỗi 1 giây thay vì 5 giây, và làm sao cắt gọn mà vẫn vẽ được biểu đồ 30 ngày?' Chẩn đoán và phép tính nào hoàn toàn chính xác?",
            "options": [
              "Finishing HLD at minute 36 is fine because API and schema carry 60% of the rubric; changing 5s to 1s only doubles hot storage to 4.14 TB since payloads remain 200 bytes, and daily partitions alone cut it in half|||Xong HLD ở phút 36 vẫn ổn vì API và lược đồ chiếm 60% thang chấm; đổi 5s sang 1s chỉ tăng gấp đôi DB nóng lên 4,14 TB vì gói tin vẫn 200 byte, còn phân vùng theo ngày tự giảm một nửa dung lượng",
              "Skip numeric estimates entirely because assumptions change mid-round; changing 5s to 1s keeps hot storage flat at 2.07 TB once PostgreSQL compression is on, so no retention policy or rollup tier is needed|||Bỏ hẳn bước ước lượng số vì giả định sẽ đổi giữa buổi; đổi 5s sang 1s vẫn giữ nguyên DB nóng ở 2,07 TB khi bật nén PostgreSQL, nên không cần chính sách lưu trữ hay tầng tổng hợp rollup",
              "Protect the minute-25 HLD checkpoint by skipping Step 1 (Requirements) and Step 4 (Schema) completely, then shrink 30-day storage by randomly dropping 80% of live sensor packets at the API gateway|||Giữ mốc phút 25 bằng cách bỏ hẳn Bước 1 (Yêu cầu) và Bước 4 (Lược đồ), rồi cắt dung lượng 30 ngày bằng cách vứt ngẫu nhiên 80% gói tin cảm biến ngay tại cổng API gateway",
              "Hit the hard Minute-25 HLD and Minute-37 Closing checkpoints while stating assumptions aloud; 5s -> 1s scales peak QPS and hot DB 5x (60,000 write/s, ~10.37 TB), while 7d raw + 30d 1-min rollup cuts 5s-baseline hot DB to ~587.5 GB|||Chốt cứng HLD đúng Phút 25 và sang Kết bài đúng Phút 37 kèm nói rõ giả định; đổi 5s -> 1s nhân 5x QPS và DB nóng (60.000 write/s, ~10,37 TB), còn raw 7 ngày + rollup 1 phút 30 ngày rút mốc 5s còn ~587,5 GB"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: Lesson 4.2 sets two hard alarms in a 45-minute round — finish Step 5 (HLD) by Minute 25 (preserving 12 min for Step 6 Deep Dive) and enter Step 7 (Closing risks/trade-offs) by Minute 37 (if Step 2 runs 3 min over, trim Step 3 API and Step 4 Schema instead of stealing from Step 6/7). Speaking assumptions aloud turns Step 2 into a sensitivity lever: with 20,000 sensors at 5s -> 4,000 avg / 12,000 peak write/s and 69.12 GB/day (2.07 TB over 30 days), cutting the interval 5x from 5s to 1s scales both QPS and raw storage 5x to 60,000 peak write/s and 10,368 GB (~10.37 TB), whereas keeping raw rows hot for 7 days plus 1-minute rollups for 30 days (with cold archive on R2) cuts the 5s-baseline hot DB from 2,073.6 GB to 587.5 GB (Demo 2). A is the most tempting trap because perfectionists love polishing REST payloads and indexes early, not realizing that finishing HLD at minute 36 crushes the two highest-signal stages (Deep Dive and Closing).|||D đúng: Bài 4.2 đặt hai mốc báo thức cứng trong 45 phút — chốt xong Bước 5 (HLD) đúng Phút 25 (để giữ trọn 12 phút cho Bước 6 Đào sâu) và chuyển sang Bước 7 (Kết bài rủi ro/đánh đổi) đúng Phút 37 (nếu Bước 2 lố 3 phút thì cắt gọn Bước 3 API và Bước 4 Schema chứ không ăn lẹm vào Bước 6/7). Nói rõ giả định biến Bước 2 thành đòn bẩy độ nhạy: với 20.000 cảm biến chu kỳ 5s -> 4.000 TB / 12.000 đỉnh write/s và 69,12 GB/ngày (2,07 TB cho 30 ngày), giảm chu kỳ 5 lần từ 5s xuống 1s sẽ nhân 5 lần cả QPS lẫn dung lượng lên 60.000 write/s đỉnh và 10.368 GB (~10,37 TB), còn giữ raw nóng 7 ngày cộng rollup 1 phút cho 30 ngày (lưu lạnh sang R2) giảm DB nóng mốc 5s từ 2.073,6 GB xuống còn 587,5 GB (Demo 2). A là bẫy hấp dẫn nhất vì người cầu toàn rất thích trau chuốt trường API và chỉ mục sớm mà không thấy rằng xong HLD ở phút 36 sẽ bóp nghẹt hai chặng mang nhiều tín hiệu nhất (Đào sâu và Kết bài)."
          },
          {
            "question": "In Step 6 (Deep Dive) and Step 7 (Closing) of the LabFlow IoT Telemetry design (Lesson 4.2), a 5-second reconnect storm sends lambda_burst = 2,000 events/s (with 10% duplicate retries). Direct single-row DB inserts cap at 800 row/s, whereas a Queue + Batch-100 worker drains at mu_drain = 1,400 events/s. A candidate skips queue math, keeps direct single-row writes, spends Step 6 hopping across 5 shallow topics (CDN, dark mode, CSS caching, auth JWT, email templates), and ends at minute 42 with 'That's my design, any questions?' without naming risks or trade-offs. What is the exact backlog math and the right Step 6-7 execution?|||Ở Bước 6 (Đào sâu) và Bước 7 (Kết bài) của đề LabFlow IoT Telemetry (Bài 4.2), một cơn sốt kết nối lại kéo dài 5 giây đẩy lambda_burst = 2.000 sự kiện/giây (có 10% gói retry trùng). Ghi lẻ từng dòng thẳng vào DB chỉ chịu trần 800 row/s, còn Hàng đợi đệm + Worker gom lô 100 xả được mu_drain = 1.400 sự kiện/giây. Một ứng viên bỏ qua toán hàng đợi, giữ nguyên ghi lẻ trực tiếp, dành Bước 6 nhảy lướt qua 5 chủ đề nông (CDN, dark mode, cache CSS, JWT đăng nhập, mẫu email), rồi phút 42 kết gọn 'Thiết kế của em xong rồi, anh có hỏi gì không?' mà không nêu rủi ro hay đánh đổi. Phép tính tồn đọng và cách chốt Bước 6-7 nào là chuẩn xác?",
            "options": [
              "Direct single-row writes absorb 2,000 events/s because PostgreSQL auto-batches concurrent HTTP connections, duplicate rows are harmless for sensor charts, and skipping Step 7 is fine if HLD already looks neat|||Ghi lẻ trực tiếp chịu được 2.000 sự kiện/giây vì PostgreSQL tự gom lô các kết nối HTTP song song, dòng trùng không ảnh hưởng biểu đồ cảm biến, và bỏ qua Bước 7 vẫn ổn miễn sơ đồ HLD trông gọn",
              "Drill ONE bottleneck (ingest burst): compute L_max = (2,000 - 1,400) x 5 = 3,000 queued events, use Queue + Batch-100 + ON CONFLICT DO NOTHING + 429 backpressure, then close Step 7 with failure risks, trade-offs, and rollout checks|||Đào sâu ĐÚNG MỘT nút thắt (cơn sốt ghi): tính L_max = (2.000 - 1.400) x 5 = 3.000 sự kiện tồn đỉnh, dùng Queue + Batch-100 + ON CONFLICT DO NOTHING + 429, rồi chốt Bước 7 bằng rủi ro, đánh đổi và kiểm sau deploy",
              "Compute L_max = 2,000 x 5 = 10,000 events ignoring drain rate, turn off ON CONFLICT DO NOTHING so duplicate rows help audit network retries, and avoid naming failure modes in Step 7 so your design sounds confident|||Tính L_max = 2.000 x 5 = 10.000 sự kiện bỏ qua tốc độ xả, tắt ON CONFLICT DO NOTHING để dòng trùng giúp kiểm toán retry mạng, và tránh nêu điểm yếu ở Bước 7 để bản thiết kế nghe tự tin hơn",
              "Hopping across 5 shallow topics demonstrates strong New Grad breadth, an 800 row/s DB only drops ~2% of packets over 5 seconds, and waiting silently for the interviewer to ask about risks saves time for Q&A|||Lướt nhanh 5 chủ đề nông chứng tỏ bề rộng kiến thức ở mức New Grad, DB ghi lẻ 800 row/s chỉ làm rớt ~2% gói tin trong 5 giây, và chờ người phỏng vấn tự hỏi rủi ro giúp tiết kiệm giờ cho phần Q&A"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: Lesson 4.2 proves live in Demo 3 that direct single-row writes (800 row/s cap) drop 6,000 of 12,000 events with 503 errors and still write 600 duplicate rows, whereas focusing Step 6 on ONE bottleneck computes L_max = max(0, (2,000 - 1,400) x 5) = 3,000 queued events, drains back to 0 cleanly after the burst, cuts DB transactions ~100x via Batch-100 (120 batch tx), eliminates all 1,200 duplicates via ON CONFLICT DO NOTHING, and caps overload with 429 backpressure. Demo 4 further shows skipping Step 7 (risks, trade-offs, smoke-test/backup lessons like notes.example's 22/01 & 10/03/2026 or GitLab 31/01/2017) keeps an otherwise strong session below the Mid-Level bar. C is the most tempting trap because candidates often fear that naming risks and failure modes in Step 7 'weakens' their design, when in reality big-tech interviewers treat proactive risk/trade-off analysis as a key senior-leaning signal.|||B đúng: Bài 4.2 chứng minh chạy thật ở Demo 3 rằng ghi lẻ trực tiếp (trần 800 row/s) làm rớt tới 6.000/12.000 sự kiện với lỗi 503 mà vẫn ghi lọt 600 dòng trùng, còn khi tập trung Bước 6 vào ĐÚNG MỘT nút thắt thì tính đúng L_max = max(0, (2.000 - 1.400) x 5) = 3.000 sự kiện tồn đỉnh, xả sạch về 0 sau cơn sốt, giảm ~100x số giao dịch DB nhờ Gom lô 100 (còn 120 batch tx), loại sạch 1.200 gói trùng bằng ON CONFLICT DO NOTHING và có áp lực ngược 429 khi tràn trần. Demo 4 còn cho thấy bỏ trống Bước 7 (nêu rủi ro, đánh đổi, bài học smoke-test/sao lưu như notes.example 22/01 & 10/03/2026 hay GitLab 31/01/2017) khiến cả buổi tụt dưới chuẩn Mid-Level. C là bẫy hấp dẫn nhất vì nhiều ứng viên sợ nêu điểm yếu ở Bước 7 sẽ làm bản thiết kế 'mất tự tin', trong khi thực tế phỏng vấn viên big tech coi việc chủ động chỉ ra rủi ro và đánh đổi là tín hiệu kỹ sư trưởng thành."
          },
          {
            "question": "You get grilled on two worked new-grad problems (Lesson 4.3). (1) On notes.example's AI gateway Rate Limiter (POST /v1/ai/ask, counting user questions rather than internal agent tool-call loops), a candidate uses Fixed Window with separate Redis GET then SET across multiple pods and sets fail-open when Redis dies. (2) On LabFlow's Notification Service (50,000 students x 3 channels in 10s = 15,000 msg/s peak; In-App drains in 6.25s at 8,000 msg/s, Push drains in 10s at 5,000 msg/s, while Email drains in 100s at 500 msg/s), the candidate puts In-App, Push, and Email in ONE shared queue, retries failed SMTP calls every fixed 1 second, and shares production SMTP credentials with staging. What breaks and what fixes ALL of these?|||Bạn bị hỏi xoáy trên hai đề mẫu mức new grad (Bài 4.3). (1) Ở Rate Limiter cho cổng AI notes.example (POST /v1/ai/ask, đếm câu hỏi của người dùng chứ không đếm vòng gọi tool bên trong agent), một ứng viên dùng Fixed Window với hai lệnh Redis GET rồi SET tách rời trên nhiều pod và chọn fail-open khi Redis sập. (2) Ở Dịch vụ thông báo LabFlow (50.000 sinh viên x 3 kênh trong 10 giây = 15.000 msg/s đỉnh; In-App xả 6,25 giây ở 8.000 msg/s, Push xả 10 giây ở 5.000 msg/s, còn Email xả 100 giây ở 500 msg/s), ứng viên dồn In-App, Push và Email vào MỘT hàng đợi chung, thử lại lỗi SMTP cố định mỗi 1 giây và dùng chung khoá SMTP production cho môi trường staging. Chuyện gì hỏng và bộ cách sửa nào giải quyết ĐỦ tất cả?",
            "options": [
              "Use Sliding Window Counter/Token Bucket in atomic Redis Lua + TIME with local cap / fail-closed 429 on POST /v1/ai/ask; split queues by channel, add Exp Backoff + Full Jitter, and enforce a non-prod sandbox gate|||Dùng Sliding Window Counter/Token Bucket trong Redis Lua + TIME kèm trần cục bộ / fail-closed 429 cho POST /v1/ai/ask; tách queue theo kênh, dùng Exp Backoff + Full Jitter và gắn Chốt hộp cát non-prod",
              "Keep Fixed Window with separate GET + SET over a shared TCP keep-alive pool to avoid races, fail-open on POST /v1/ai/ask, and keep one FIFO queue so Email and Push share workers fairly in 10s|||Giữ Fixed Window với GET + SET qua TCP keep-alive pool chung để tránh race, fail-open trên POST /v1/ai/ask, và giữ một hàng đợi FIFO chung để Email và Push chia đều worker trong 10 giây",
              "Enforce uniform fail-closed 429 across every route including public GET /v1/labs, keep fixed 1s retries with 'exactly-once' SMTP delivery, and share staging keys behind a weekly log audit|||Áp dụng fail-closed 429 đồng nhất cho mọi tuyến kể cả GET /v1/labs công khai, giữ thử lại cố định 1 giây kèm cam kết 'exactly-once' với SMTP, và dùng chung khoá staging kèm soát log hằng tuần",
              "Trust each Express pod's local Date.now() to remove clock drift in Fixed Window, merge In-App and Email workers to cut infrastructure cost, and prevent staging email leaks by manual team reminders|||Tin Date.now() cục bộ trên từng pod Express để hết lệch giờ ở Fixed Window, gộp worker In-App với Email để tiết kiệm máy chủ, và chặn rò email staging bằng nhắc nhở thủ công trong nhóm"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: Lesson 4.3 proves every single mechanism live: (1) Fixed Window lets 20/20 requests slip through a 10 req/60s cap at the minute boundary (2x burst) and separate GET + SET lets 8/5 concurrent requests slip across pods (+3 overshoot) — fix with Sliding Window Counter or Token Bucket inside atomic Redis Lua using server-side redis.call('TIME'), and differentiate fallback policy (fail-open on public GET /v1/labs vs degraded local cap / fail-closed 429 on budget-sensitive POST /v1/ai/ask); (2) sharing one queue lets 100s Email backlog stall 6.25s In-App and 10s Push (Head-of-Line Blocking) — isolate queues per channel, calm SMTP retry storms with Exponential Backoff + Full Jitter (Demo 2 cut peak load 2.71x from 2,000 to 739 req/s), be honest about at-least-once + dedup, and enforce an automatic non-prod sandbox gate (directly applying notes.example's sample 02/05/2026 bounced-email incident). C is the most tempting trap because 'uniform fail-closed' and 'exactly-once SMTP' sound strict and clean, but failing closed on public read endpoints unnecessarily downs the whole catalog, fixed 1s retries amplify outages, and true end-to-end exactly-once across external SMTP does not exist without idempotent/dedup design.|||A đúng: Bài 4.3 chứng minh chạy thật từng cơ chế: (1) Fixed Window để lọt 20/20 request qua trần 10 req/60s ngay biên phút (thủng 2x) và cặp lệnh GET + SET tách rời để lọt 8/5 request đa pod (vượt +3) — sửa bằng Sliding Window Counter hoặc Token Bucket chạy trong Redis Lua nguyên tử dùng giờ máy chủ redis.call('TIME'), và phân loại dự phòng theo tuyến (fail-open cho GET /v1/labs công khai vs trần cục bộ / fail-closed 429 bảo vệ ngân sách cho POST /v1/ai/ask); (2) dồn chung một hàng đợi khiến Email xả 100s làm nghẽn đứng In-App 6,25s và Push 10s (Head-of-Line Blocking) — phải tách queue theo kênh, dập bão retry SMTP bằng Exponential Backoff + Full Jitter (Demo 2 giảm đỉnh 2,71x từ 2.000 xuống 739 req/s), trung thực về at-least-once + chống trùng và khoá bằng Chốt hộp cát non-prod tự động (rút trực tiếp từ sự cố mẫu 02/05/2026 của notes.example). C là bẫy hấp dẫn nhất vì nghe 'fail-closed đồng nhất' và 'exactly-once SMTP' tưởng chặt chẽ, nhưng fail-closed cả tuyến đọc công khai sẽ tự đánh sập trang xem phòng, retry cố định 1 giây làm sập nặng thêm SMTP, còn exactly-once tuyệt đối qua SMTP ngoài không tồn tại nếu thiếu chống trùng."
          },
          {
            "question": "At 07:00 on semester opening day in LabFlow Room Booking (Lesson 4.3), 50 students submit overlapping continuous time ranges [start_at, end_at) for room LAB-302 at the exact same millisecond. A candidate proposes: (a) run SELECT COUNT(*) in Express then INSERT if 0; (b) guard it ONLY with a Redis SET NX lock and no DB constraint; (c) send the confirmation email synchronously inside POST /bookings; and (d) allow each student to hold unlimited rooms while deciding. On top of that, a student's Wi-Fi drops after clicking Book and the app retries, while another student clicks Confirm at minute 10:01 after their 10-minute HOLD expired. What architecture prevents EVERY one of these failures?|||Lúc 07:00 ngày mở đăng ký đầu kỳ của LabFlow Đặt phòng (Bài 4.3), 50 sinh viên gửi yêu cầu đặt phòng LAB-302 với khung giờ liên tục chồng lấn [start_at, end_at) vào cùng một mili-giây. Một ứng viên đề xuất: (a) chạy SELECT COUNT(*) trong Express rồi mới INSERT nếu bằng 0; (b) chỉ khoá bằng Redis SET NX mà không đặt ràng buộc ở DB; (c) gửi email xác nhận đồng bộ ngay trong POST /bookings; và (d) cho mỗi sinh viên giữ bao nhiêu phòng tuỳ thích trong lúc chọn. Thêm vào đó, Wi-Fi của một bạn rớt ngay sau khi bấm Đặt khiến app tự gửi lại, còn một bạn khác bấm Xác nhận ở phút 10:01 khi phiếu giữ chỗ HOLD 10 phút vừa hết hạn. Kiến trúc nào chặn được MỌI lỗi trên?",
            "options": [
              "Add a UNIQUE(room_id, start_at) index in PostgreSQL to block partial overlaps, keep synchronous SMTP inside the DB transaction so emails stay consistent, and raise the Redis lock TTL to 30 minutes|||Đặt chỉ mục UNIQUE(room_id, start_at) trong PostgreSQL để chặn chồng lấn một phần, giữ gửi SMTP đồng bộ trong giao dịch DB cho nhất quán, và tăng TTL khoá Redis lên 30 phút để tránh hết hạn sớm",
              "Wrap Express's SELECT COUNT(*) + INSERT inside an async FIFO queue without DB constraints, let retries create fresh HOLD rows with auto-dedup overnight, and rely on a 60s reaper to handle minute 10:01|||Bọc SELECT COUNT(*) + INSERT của Express trong hàng đợi FIFO không cần ràng buộc DB, để retry tạo dòng HOLD mới rồi dọn trùng ban đêm, và trông chờ bộ quét 60 giây xử lý biên phút 10:01",
              "Enforce tstzrange non-overlap in PostgreSQL via EXCLUDE USING gist, require Idempotency-Key for retries, confirm 10-min HOLDs via conditional atomic UPDATE, push email to outbox/queue, and cap holds/user (429)|||Khoá tstzrange không chồng lấn tại PostgreSQL bằng EXCLUDE USING gist, bắt Idempotency-Key cho retry, chốt HOLD 10p bằng UPDATE điều kiện nguyên tử, đẩy email sang outbox/queue và giới hạn hold/người (429)",
              "Use Optimistic Locking on the room row without a range check, disable client retries completely so Wi-Fi drops never duplicate bookings, and accept minute 10:01 confirms while the browser tab stays open|||Dùng Optimistic Locking trên dòng phòng không cần kiểm khoảng giờ, tắt hẳn retry phía client để rớt Wi-Fi khỏi trùng đơn, và chấp nhận xác nhận phút 10:01 miễn tab trình duyệt vẫn đang mở"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: Lesson 4.3 proves every piece on LabFlow: (1) check-then-insert double-books under the 07:00 rush (Demo 3: 5 bookings with 8 overlapping pairs), and Redis locks or plain queuing alone cannot be the sole source of truth (echoing notes.example's 11-12/03/2026 lesson that queuing does not prevent duplicate commits); (2) PostgreSQL EXCLUDE USING gist on (room_id WITH =, slot WITH &&) for active statuses enforces continuous interval non-overlap atomically (Demo 3: 1 winner and 49 HTTP 409 with 0 overlaps in the 50-student burst, plus 1,200 wins / 8,800 HTTP 409 / 0 overlaps in the 10,000-request stress test); (3) Idempotency-Key replays the original booking ID (LF-1) safely on Wi-Fi retry; (4) checking status = 'HOLD' AND expires_at > NOW() inside a single atomic UPDATE cleanly rejects minute 10:01 confirmations even if a reaper hasn't run yet; (5) async outbox/queue keeps SMTP off the HTTP path (preventing Cloudflare 524 timeouts), and a per-user active-hold cap (429) blocks hoarding bots. A is the most tempting trap because UNIQUE(room_id, start_at) looks right for fixed slots, yet fails completely on partial continuous overlaps like [08:00, 10:00) vs [09:00, 11:00) that have different start_at values.|||C đúng: Bài 4.3 chứng minh đầy đủ từng mảnh ghép trên LabFlow: (1) check-then-insert bị đặt trùng ngay dưới cú sốc 07:00 (Demo 3: tạo 5 đơn với 8 cặp chồng lấn), còn chỉ tin khoá Redis hay xếp hàng đơn lẻ không đủ làm nguồn chân lý duy nhất (khớp bài học sự cố 11-12/03/2026 của notes.example rằng xếp hàng không chặn được ghi đè trùng); (2) PostgreSQL EXCLUDE USING gist trên (room_id WITH =, slot WITH &&) cho trạng thái đang hoạt động khoá cứng bất biến không chồng lấn khoảng liên tục một cách nguyên tử (Demo 3: 1 thắng, 49 lỗi 409 và 0 chồng lấn trong cú sốc 50 sinh viên, cộng 1.200 đơn thành công / 8.800 lỗi 409 / 0 chồng lấn trong stress test 10.000 request); (3) Idempotency-Key trả lại đúng mã đơn cũ (LF-1) khi rớt Wi-Fi gửi lại; (4) kiểm tra status = 'HOLD' AND expires_at > NOW() ngay trong một lệnh UPDATE nguyên tử chặn sạch xác nhận ở phút 10:01 ngay cả khi job quét chưa chạy kịp; (5) outbox/queue bất đồng bộ tách SMTP khỏi luồng HTTP (tránh lỗi 524 của Cloudflare), và trần phiếu giữ/tài khoản (429) chặn bot ôm phòng. A là bẫy hấp dẫn nhất vì UNIQUE(room_id, start_at) nhìn có vẻ đúng cho khung giờ cố định nhưng lọt hoàn toàn các khoảng chồng lấn một phần như [08:00, 10:00) và [09:00, 11:00) vốn khác start_at."
          },
          {
            "question": "In a 45-minute OOD / Low-Level Design round (Lesson 4.4), you review three candidate drafts: (1) For Parking Lot, the candidate starts by writing CREATE TABLE SQL and 12 Anemic getter/setter classes, dumping all spot assignment and fee math into one giant ParkingManager class; (2) For Elevator System, they build FastFreightElevator extends FreightElevator extends PassengerElevator and dispatch requests strictly by FIFO; (3) For Library / LabFlow equipment lending, they create ONE Book class with a quantity integer instead of separating Book from BookItem. Which set of OOD fixes directly addresses ALL three design flaws?|||Trong vòng thiết kế hướng đối tượng OOD / LLD 45 phút (Bài 4.4), bạn rà ba bản nháp của ứng viên: (1) Đề Bãi đỗ xe, ứng viên mở đầu bằng viết CREATE TABLE SQL và 12 lớp Anemic chỉ có getter/setter, dồn toàn bộ logic gán chỗ và tính tiền vào một lớp ParkingManager khổng lồ; (2) Đề Hệ thống Thang máy, bạn ấy dựng cây kế thừa FastFreightElevator extends FreightElevator extends PassengerElevator và điều phối mọi yêu cầu thuần theo FIFO; (3) Đề Thư viện / mượn thiết bị LabFlow, bạn ấy chỉ tạo MỘT lớp Book kèm số nguyên quantity thay vì tách Book khỏi BookItem. Bộ chỉnh sửa OOD nào giải quyết trực tiếp CẢ BA lỗi thiết kế này?",
            "options": [
              "Start OOD rounds with normalized SQL tables and getter/setter DTOs so persistence stays clean, keep FIFO elevator dispatch for fairness and minimal travel, and keep quantity inside Book to avoid extra classes|||Mở đầu vòng OOD bằng bảng SQL chuẩn hoá và lớp DTO getter/setter cho rõ lưu trữ, giữ điều phối thang máy FIFO để công bằng và ít tầng chạy nhất, và giữ cột quantity trong Book để đỡ sinh thêm lớp",
              "Place invariants on owning entities (ParkingSpot.assign()) + inject Allocation/Pricing Strategies; replace deep inheritance & FIFO with composition + LOOK/SCAN scheduling; split catalog (Book) from physical copy (BookItem)|||Đặt bất biến trong thực thể sở hữu (ParkingSpot.assign()) + tiêm Strategy chọn chỗ/tính phí; thay kế thừa sâu & FIFO bằng composition + lập lịch LOOK/SCAN; tách danh mục (Book) khỏi bản sao vật lý (BookItem)",
              "Turn ParkingManager into a single static utility class for faster coding, extend the elevator tree with ExpressElevator extends FastFreightElevator, and store damaged barcodes in a comma-separated string on Book|||Biến ParkingManager thành một lớp tiện ích static duy nhất để code nhanh hơn, nối thêm ExpressElevator extends FastFreightElevator, và lưu danh sách mã vạch bản hỏng thành chuỗi phẩy ngay trên Book",
              "Use inheritance for pricing policies (EvParkingLot extends StandardParkingLot), switch elevators to random dispatch so wait times average out, and drop the Member class by storing raw student emails on BookItem|||Dùng kế thừa cho luật tính phí (EvParkingLot extends StandardParkingLot), đổi thang máy sang điều phối ngẫu nhiên để san đều thời gian chờ, và bỏ lớp Member bằng cách lưu thẳng email sinh viên lên BookItem"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: Lesson 4.4 demonstrates all three OOD principles with runnable demos: (1) instead of Anemic getter/setter bags + a God ParkingManager, owning entities enforce their own state transitions (ParkingSpot.assign(), ParkingTicket.close()) while SpotAllocationStrategy and PricingStrategy let you hot-swap EvFirstHourFreePricingStrategy without editing ParkingLot (Demo 1); (2) composition + explicit elevator state machine + LOOK/SCAN scheduling prevents deep inheritance brittleness and starvation — Demo 2 measured LOOK/SCAN cutting floor travel by 72.8% (346 vs 1,270 floors) and max wait from 346 to 37 ticks across 200 synthetic calls; (3) separating catalog (Book / EquipmentModel) from physical instance (BookItem / EquipmentUnit) cleanly supports two people borrowing the same ISBN, barcode-level DAMAGED status, per-loan late fines, and ISBN-level RESERVED hold queues on return (Demo 3). A is the most tempting trap because backend developers who use Express/Prisma daily instinctively start LLD with SQL tables and a quantity column, which breaks the moment the interviewer asks to mark one specific oscilloscope or book copy DAMAGED while another copy of the same model is RESERVED for a waiting student.|||B đúng: Bài 4.4 chứng minh cả ba nguyên lý OOD bằng demo chạy thật: (1) thay vì mô hình miền thiếu máu (Anemic) chỉ có getter/setter + lớp thần thánh ParkingManager, chính thực thể sở hữu phải bảo vệ bất biến chuyển trạng thái của mình (ParkingSpot.assign(), ParkingTicket.close()), còn SpotAllocationStrategy và PricingStrategy cho phép đổi nóng EvFirstHourFreePricingStrategy mà không sửa ParkingLot (Demo 1); (2) ghép thành phần (composition) + máy trạng thái + bộ lập lịch LOOK/SCAN tránh cây kế thừa sâu cứng nhắc và lỗi bỏ đói — Demo 2 đo LOOK/SCAN giảm 72,8% tổng số tầng chạy (346 so với 1.270 tầng) và rút chờ lâu nhất từ 346 xuống 37 nhịp trên 200 lượt gọi; (3) tách danh mục (Book / EquipmentModel) khỏi bản sao vật lý (BookItem / EquipmentUnit) xử lý gọn việc hai sinh viên mượn cùng ISBN, đánh dấu hỏng DAMAGED trên đúng mã vạch, tính phạt trễ theo lượt mượn và chuyển RESERVED theo hàng chờ ISBN khi trả (Demo 3). A là bẫy hấp dẫn nhất vì lập trình viên backend quen Express/Prisma thường theo phản xạ mở đầu vòng LLD bằng bảng SQL và cột quantity, rồi vỡ trận ngay khi phỏng vấn viên hỏi cách đánh dấu hỏng một chiếc máy hiện sóng cụ thể trong lúc chiếc khác cùng mã đang được giữ chỗ RESERVED."
          },
          {
            "question": "With 18 minutes left to write skeleton code in an OOD/LLD round (Lesson 4.4), a candidate spends 10 minutes reciting textbook SOLID definitions and typing getters/setters, hardcodes Date.now() and a real R2/SMTP client directly inside LibraryService, and when asked 'What if 20 concurrent requests try to borrow the last copy of an oscilloscope, and later we run 3 Node.js instances behind nginx?' answers: 'Node.js is single-threaded and Python has a GIL, so check-then-update cannot race in memory or across servers.' What is the right way to speak SOLID, code in 18 minutes, and guard concurrency?|||Còn 18 phút viết code khung trong vòng OOD/LLD (Bài 4.4), một ứng viên mất 10 phút đọc thuộc định nghĩa SOLID sách giáo khoa và gõ getter/setter, viết cứng Date.now() cùng client R2/SMTP thật ngay trong LibraryService, và khi bị hỏi 'Nếu 20 request đồng thời đòi mượn bản sao cuối cùng của máy hiện sóng, rồi sau này chạy 3 máy Node.js sau nginx thì sao?' liền đáp: 'Node.js đơn luồng còn Python có GIL nên check-then-update không thể có race trong bộ nhớ hay giữa các server.' Cách nói SOLID, code trong 18 phút và chốt ranh giới đồng thời nào mới đúng?",
            "options": [
              "Recite all five SOLID definitions word-for-word first to secure rubric points, write full getters/setters before interfaces, and rely on Python's GIL to keep 20-thread check-then-update atomic without a Lock|||Đọc thuộc lòng đủ năm định nghĩa SOLID trước để lấy trọn điểm rubric, viết hết getter/setter trước khi tạo giao diện, và dựa vào GIL của Python để check-then-update 20 luồng nguyên tử không cần Lock",
              "Skip Interface-First inside 18 minutes by hardcoding Date.now() and real SMTP directly inside LibraryService, then rely on Node.js async/await to guarantee zero interleaving races across await calls|||Bỏ Interface-First trong 18 phút bằng cách viết cứng Date.now() và SMTP thật trong LibraryService, rồi dựa vào async/await của Node.js để đảm bảo không có race xen kẽ qua các điểm await",
              "Show SOLID by splitting getters into five helper files, keep Date.now() hardcoded for speed, and fix multi-server races across 3 Node.js instances simply by putting a local in-memory Mutex in each Express pod|||Chứng minh SOLID bằng cách tách getter ra năm tệp phụ, giữ cứng Date.now() cho nhanh, và sửa race đa server trên 3 máy Node.js chỉ bằng cách đặt một biến Mutex cục bộ trong RAM của từng pod Express",
              "Prove SOLID via pivots (OCP Strategy, DIP Clock & Sandbox), code Interface-First (3m interfaces -> core flow -> asserts), guard Python GIL/TOCTOU with Lock, avoid check-then-act across JS await gaps, and use PostgreSQL atomic locks across servers|||Chứng minh SOLID qua đổi yêu cầu (OCP Strategy, DIP Clock & Sandbox), code Interface-First (3p giao diện -> luồng chính -> assert), chặn TOCTOU bất chấp GIL bằng Lock, tránh tách kiểm-rồi-ghi qua khoảng hở await ở JS, và dùng khoá PostgreSQL đa server"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: Lesson 4.4 verifies every single point: (1) big-tech interviewers ignore memorized SOLID definitions — prove OCP by swapping a Strategy without touching core logic and DIP by injecting Clock + Storage/Email adapters (making 30-second deterministic unit tests possible and preventing real non-prod leaks like notes.example's 02/05/2026 R2/email incident); (2) in an 18-minute coding window, spend the first 3 minutes writing enums and policy/repository interfaces (Interface-First), then one complete core flow + 3-4 edge-case asserts instead of boilerplate getters; (3) concurrency boundaries are strict — Demo 4 proved Python's GIL still lets 20/20 threads double-book UnsafeInventory while threading.Lock holds 1/20, JS still interleaves between async await steps, and once you scale to multiple servers behind nginx, in-process locks stop working so atomic locking moves behind the InventoryRepository interface into PostgreSQL (SELECT ... FOR UPDATE or conditional UPDATE) while domain logic stays untouched. C is the most tempting trap because candidates who just learned threading.Lock often forget that an in-process RAM lock protects only one server instance and fails silently across 3 load-balanced pods.|||D đúng: Bài 4.4 kiểm chứng rõ từng điểm: (1) phỏng vấn viên big tech không chấm điểm đọc thuộc định nghĩa SOLID — hãy chứng minh OCP bằng cách đổi Strategy không sửa mã lõi và DIP bằng cách tiêm Clock cùng adapter Lưu trữ/Email (viết unit test quyết định trong 30 giây và chặn rò dữ liệu non-prod như sự cố mẫu 02/05/2026 của notes.example); (2) với 18 phút code, dành 3 phút đầu chốt enum và giao diện chính sách/Repository (Interface-First), rồi cài trọn 1 luồng trái tim + 3-4 assert biên thay vì tốn giờ viết getter/setter; (3) ranh giới đồng thời rất rõ — Demo 4 chứng minh dù Python có GIL thì 20/20 luồng vẫn cấp đè ở UnsafeInventory còn threading.Lock giữ đúng 1/20, JS vẫn bị xen kẽ giữa các lệnh await bất đồng bộ, và khi chạy nhiều server sau nginx thì khoá trong RAM từng máy mất tác dụng nên phải đẩy khoá nguyên tử ra sau giao diện InventoryRepository xuống PostgreSQL (SELECT ... FOR UPDATE hoặc UPDATE có điều kiện) mà không phải viết lại tầng miền. C là bẫy hấp dẫn nhất vì nhiều bạn vừa nắm threading.Lock xong dễ quên rằng khoá trong bộ nhớ chỉ bảo vệ nội bộ 1 tiến trình và sập âm thầm khi nhân lên 3 pod sau bộ cân bằng tải."
          }
        ]
      },
    },
  ],
};
